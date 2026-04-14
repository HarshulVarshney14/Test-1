import {
  isTranslateEnabled,
  isGrammarCheckEnabled,
} from "../../src/utils/common";

/** ✅ edits-only object returned in mode=edits */
export interface GrammarEdit {
  originalWord: string;
  correctedWord: string;
  errorType: string;
}

export interface GrammarEditsResponse {
  mode: "edits";
  edits: GrammarEdit[];
  window?: { start: number; end: number };
  usage?: any; // ✅ local
}

export interface GrammarFullResponse {
  mode: "full";
  correctedText: string;
  usage?: any; // ✅ local
}

/** (kept for compatibility with your existing exports) */
interface LanguageToolError {
  offset: number;
  length: number;
  message: string;
  shortMessage: string;
  replacements: Array<{ value: string }>;
  rule: {
    id: string;
    category: { id: string; name: string };
  };
  type: {
    typeName: string;
  };
}
interface CustomApiError {
  original?: string;
  replacements?: string;
  startOffset: number;
  endOffset: number;
}
interface CustomApiResponse {
  errors: CustomApiError[];
}

class LanguageToolService {
  BASE_URL: any = process.env.REACT_APP_SERVER;
  private apiUrl = `${this.BASE_URL}/api7/grammarChecker`;
  private currentLanguage = "auto";

  private get isActive(): boolean {
    return isTranslateEnabled() || isGrammarCheckEnabled();
  }

  private readonly MAX_TEXT_LENGTH_LIVE = 2000;
  private readonly MAX_TEXT_LENGTH_FULL = 6000;

  // Separate controllers for "edits" and "full"
  private ongoingRequests: Map<"edits" | "full", AbortController> = new Map();

  showLoader(editButton: HTMLElement) {
    editButton.innerHTML = `
      <svg
        width="14"
        height="14"
        viewBox="0 0 38 38"
        xmlns="http://www.w3.org/2000/svg"
        stroke="#4a82e1"
      >
        <g fill="none" fill-rule="evenodd">
          <g transform="translate(1 1)" stroke-width="2">
            <circle stroke-opacity=".3" cx="18" cy="18" r="18" />
            <path d="M36 18c0-9.94-8.06-18-18-18">
              <animateTransform
                attributeName="transform"
                type="rotate"
                from="0 18 18"
                to="360 18 18"
                dur="0.9s"
                repeatCount="indefinite"
              />
            </path>
          </g>
        </g>
      </svg>
    `;
    editButton.style.display = "flex";
    editButton.style.alignItems = "center";
    editButton.style.justifyContent = "center";
  }

  private abortOngoing(kind: "edits" | "full") {
    const existing = this.ongoingRequests.get(kind);
    if (existing) {
      try {
        existing.abort();
      } catch {
        /* ignore */
      } finally {
        this.ongoingRequests.delete(kind);
      }
    }
  }

  /** ✅ Continuous checks: cheap/default model + edits only */
  async checkText(text: string): Promise<GrammarEditsResponse> {
    if (!text || text.trim().length === 0) {
      return { mode: "edits", edits: [] };
    }
    if (!this.isActive) {
      return { mode: "edits", edits: [] };
    }

    const truncatedText =
      text.length > this.MAX_TEXT_LENGTH_LIVE
        ? text.substring(0, this.MAX_TEXT_LENGTH_LIVE)
        : text;

    const editButton = document.getElementById("spell_check") as HTMLElement;

    // Abort previous live check
    this.abortOngoing("edits");
    const controller = new AbortController();
    this.ongoingRequests.set("edits", controller);

    try {
      if (editButton) this.showLoader(editButton);

      const params = new URLSearchParams();
      params.append("text", truncatedText);
      params.append("language", this.currentLanguage);
      params.append("enabledOnly", "false");
      params.append("disabledRules", "WHITESPACE_RULE");

      // ✅ required params
      params.append("aiModel", "default");
      params.append("mode", "edits");

      const response = await fetch(this.apiUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
          Accept: "application/json",
          Authorization: `Bearer ${localStorage.getItem("phoenixLoginToken")}`,
        },
        body: params.toString(),
        signal: controller.signal,
      });

      // cleanup controller
      if (this.ongoingRequests.get("edits") === controller) {
        this.ongoingRequests.delete("edits");
      }

      if (!response.ok) {
        const errorText = await response.text();
        console.error(
          `GrammarChecker (edits) API error: ${response.status} - ${errorText}`
        );
        return { mode: "edits", edits: [] };
      }

      const data: any = await response.json();
      if (data?.mode === "edits" && Array.isArray(data?.edits)) {
        return data as GrammarEditsResponse;
      }

      // fallback safe
      return { mode: "edits", edits: [] };
    } finally {
      if (this.ongoingRequests.get("edits") === controller) {
        this.ongoingRequests.delete("edits");
      }
    }
  }

  /** ✅ Pencil click: advanced model + full rewrite */
  async improveText(text: string): Promise<GrammarFullResponse> {
    if (!text || text.trim().length === 0) {
      return { mode: "full", correctedText: "" };
    }

    const truncatedText =
      text.length > this.MAX_TEXT_LENGTH_FULL
        ? text.substring(0, this.MAX_TEXT_LENGTH_FULL)
        : text;

    const editButton = document.getElementById("spell_check") as HTMLElement;

    // Abort previous full rewrite
    this.abortOngoing("full");
    const controller = new AbortController();
    this.ongoingRequests.set("full", controller);

    try {
      if (editButton) this.showLoader(editButton);

      const params = new URLSearchParams();
      params.append("text", truncatedText);
      params.append("language", this.currentLanguage);
      params.append("enabledOnly", "false");
      params.append("disabledRules", "WHITESPACE_RULE");

      // ✅ required params
      params.append("aiModel", "advanced");
      params.append("mode", "full");

      const response = await fetch(this.apiUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
          Accept: "application/json",
          Authorization: `Bearer ${localStorage.getItem("phoenixLoginToken")}`,
        },
        body: params.toString(),
        signal: controller.signal,
      });

      if (this.ongoingRequests.get("full") === controller) {
        this.ongoingRequests.delete("full");
      }

      if (!response.ok) {
        const errorText = await response.text();
        console.error(
          `GrammarChecker (full) API error: ${response.status} - ${errorText}`
        );
        return { mode: "full", correctedText: "" };
      }

      const data: any = await response.json();
      if (data?.mode === "full" && typeof data?.correctedText === "string") {
        return data as GrammarFullResponse;
      }

      return { mode: "full", correctedText: "" };
    } finally {
      if (this.ongoingRequests.get("full") === controller) {
        this.ongoingRequests.delete("full");
      }
    }
  }

  setLanguage(language: string) {
    // keep your supported language mapping (unchanged)
    this.currentLanguage = language || "auto";
  }

  getCurrentLanguage(): string {
    return this.currentLanguage;
  }
}

export default new LanguageToolService();
export type { LanguageToolError, CustomApiResponse };
