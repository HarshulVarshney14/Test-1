import React, {
  useState,
  useCallback,
  useRef,
  forwardRef,
  useImperativeHandle,
} from "react";
import Tooltip from "@mui/material/Tooltip";
import IconButton from "@mui/material/IconButton";
import EditIcon from "@mui/icons-material/Edit";
import CircularProgress from "@mui/material/CircularProgress";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import ErrorOutlineIcon from "@mui/icons-material/ErrorOutline";
import { getFromLocalStorage } from "../../../../src/utils/common";

// ═══════════════════════════════════════════════════════════════
// PersonalizedPencil — ✏️ Persona-voice reply button
//
// Streaming SSE version. Exposes triggerGenerate(pretext) via
// forwardRef so the parent (ChatSuggestion) can call it directly
// from tone-selection chips without requiring the user to click
// the pencil separately.
// ═══════════════════════════════════════════════════════════════

export type PencilHandle = {
  /** Called from parent chip/input — triggers streaming with optional pretext and named intent */
  triggerGenerate: (
    pretext: string,
    intent?: string,
    refinementInstruction?: string,
    currentDraftText?: string,
    originalKeywords?: string[],
  ) => void;
};

type PencilState = "idle" | "streaming" | "success" | "error";
type WarningType = "verify_data" | null;

interface PersonalizedPencilProps {
  personaId: string | null;
  personaName?: string; // adapter folder name = personaId
  userId?: string; // phoenixUserId — matches adapter folder on disk
  chatId?: string | null;
  conversationPartnerName?: string;
  currentUserName?: string;
  userGender?: "male" | "female" | "other"; // for gender-aware Hinglish grammar in responses
  insertResponseIntoInputField: (response: string) => void;
  disabled?: boolean;
  onStreamingStart?: () => void;
  onStreamingComplete?: (success: boolean) => void;
}

function levenshteinDistance(a: string, b: string): number {
  const m: number[][] = [];
  for (let i = 0; i <= a.length; i++) m[i] = [i];
  for (let j = 0; j <= b.length; j++) m[0][j] = j;
  for (let i = 1; i <= a.length; i++)
    for (let j = 1; j <= b.length; j++) {
      const c = a[i - 1] === b[j - 1] ? 0 : 1;
      m[i][j] = Math.min(m[i - 1][j] + 1, m[i][j - 1] + 1, m[i - 1][j - 1] + c);
    }
  return m[a.length][b.length];
}

export function getInputBoxContent(): string {
  const sel = [
    'div[role="textbox"][contenteditable="true"].editable',
    'div[role="textbox"]',
    'div[contenteditable="true"][data-tab="10"]',
    'div[role="textbox"][contenteditable="true"]',
  ];
  for (const s of sel) {
    const el = document.querySelector<HTMLElement>(s);
    if (el) return el.textContent || "";
  }
  const ta = document.querySelector<HTMLTextAreaElement>(
    "textarea[aria-label]",
  );
  return ta?.value || "";
}

function observeSendButton(onSend: () => void): () => void {
  const sendBtn = document.querySelector<HTMLElement>(
    'button[aria-label="Send message"], button[data-tooltip="Send"], span[data-icon="send"]',
  );
  const onKey = (e: KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) setTimeout(onSend, 100);
  };
  if (sendBtn) sendBtn.addEventListener("click", onSend, { once: true });
  document.addEventListener("keydown", onKey);
  return () => {
    if (sendBtn) sendBtn.removeEventListener("click", onSend);
    document.removeEventListener("keydown", onKey);
  };
}

const PersonalizedPencil = forwardRef<PencilHandle, PersonalizedPencilProps>(
  (
    {
      personaId,
      personaName,
      userId: userIdProp,
      chatId,
      conversationPartnerName,
      currentUserName,
      userGender,
      insertResponseIntoInputField,
      disabled = false,
      onStreamingStart,
      onStreamingComplete,
    },
    ref,
  ) => {
    const [state, setState] = useState<PencilState>("idle");
    const [errorMsg, setErrorMsg] = useState("");
    const [warning, setWarning] = useState<{
      type: WarningType;
      message: string;
    } | null>(null);
    const abortRef = useRef<AbortController | null>(null);
    const injectedTextRef = useRef<string>("");
    const cleanupRef = useRef<(() => void) | null>(null);

    // ── Core streaming function (called from chips or direct pencil click) ──
    const streamGenerate = useCallback(
      async (
        pretext: string,
        intent?: string,
        refinementInstruction?: string,
        currentDraftText?: string,
        originalKeywords?: string[],
      ) => {
        // If no persona, still proceed — backend will use the base model as fallback
        if (state === "streaming") return;

        setState("streaming");
        onStreamingStart?.();
        setErrorMsg("");

        const token = getFromLocalStorage("phoenixLoginToken");
        const email = getFromLocalStorage("LoginEmail");
        const userId =
          userIdProp ||
          getFromLocalStorage("phoenixUserId") ||
          localStorage.getItem("phoenixUserId") ||
          email;

        const trimmedPretext = pretext.trim();
        // Pretext is sent to the AI server as tone context — do NOT insert it
        // into the GChat input box (user only wants the AI-generated reply, not the label text)

        const abort = new AbortController();
        abortRef.current = abort;
        let accumulated = ""; // always start empty — AI generates the full reply

        try {
          const response = await fetch(
            `${process.env.REACT_APP_SERVER}/api7/generatePersonalizedReplyStream`,
            {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${token}`,
              },
              body: JSON.stringify({
                userId,
                personaId,
                personaName: personaName || undefined,
                chatId,
                domain: window.location.host,
                email,
                isExternal: true,
                currentUserName: currentUserName || undefined,
                conversationPartnerName,
                platform: window.location.hostname,
                pretext: trimmedPretext || undefined,
                intent: intent || undefined, // named intent: 'disagree', 'affirm', etc.
                userGender: userGender || undefined,
                refinementInstruction,
                currentDraftText,
                originalKeywords: originalKeywords || undefined,
              }),
              signal: abort.signal,
            },
          );

          if (!response.ok || !response.body)
            throw new Error(`Server error: ${response.status}`);

          const reader = response.body.getReader();
          const decoder = new TextDecoder();
          let buf = "";

          while (true) {
            const { done, value } = await reader.read();
            if (done) break;
            buf += decoder.decode(value, { stream: true });
            const lines = buf.split("\n");
            buf = lines.pop() ?? "";
            let eventType = "";
            for (const line of lines) {
              if (line.startsWith("event: ")) eventType = line.slice(7).trim();
              else if (line.startsWith("data: ")) {
                try {
                  const parsed = JSON.parse(line.slice(6));
                  if (eventType === "token" && parsed.token) {
                    accumulated += parsed.token;
                    insertResponseIntoInputField(accumulated);
                    setWarning(null); // clear any stale warning while streaming
                  } else if (eventType === "warning") {
                    setWarning({
                      type: parsed.type || "verify_data",
                      message: parsed.message,
                    });
                  } else if (eventType === "error") {
                    const errorData = {
                      message: parsed.message || "Stream error",
                      isPersonaLoading: parsed.isPersonaLoading || false,
                    };
                    // Tag the error so outer catch can differentiate
                    const err = new Error(errorData.message);
                    (err as any).isPersonaLoading = errorData.isPersonaLoading;
                    throw err;
                  }
                } catch {
                  /* malformed SSE */
                }
              }
            }
          }

          injectedTextRef.current = accumulated;
          setState("success");
          onStreamingComplete?.(true);

          if (cleanupRef.current) cleanupRef.current();
          cleanupRef.current = observeSendButton(() => {
            const finalText = getInputBoxContent();
            const original = injectedTextRef.current;
            if (!finalText || !original) return;
            const editRatio =
              levenshteinDistance(original, finalText) /
              Math.max(original.length, 1);
            if (editRatio > 0.2) {
              fetch(
                `${process.env.REACT_APP_SERVER}/api9/captureEditFeedback`,
                {
                  method: "POST",
                  headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`,
                  },
                  body: JSON.stringify({
                    userId,
                    personaId,
                    originalReply: original,
                    userSentReply: finalText,
                    chatId,
                    domain: window.location.host,
                  }),
                },
              ).catch(() => {
                /* non-critical */
              });
            }
            injectedTextRef.current = "";
            cleanupRef.current = null;
          });

          setTimeout(() => setState("idle"), 5000);
        } catch (err: any) {
          if (err.name === "AbortError") {
            setState("idle");
            onStreamingComplete?.(false);
            return;
          }
          setErrorMsg(err.message || "Failed");
          setState("error");
          onStreamingComplete?.(false);
          // Give persona-loading errors slightly more time so user can read the retry hint
          const clearDelay = (err as any).isPersonaLoading ? 8000 : 5000;
          setTimeout(() => setState("idle"), clearDelay);
        }
      },
      [
        personaId,
        personaName,
        chatId,
        conversationPartnerName,
        currentUserName,
        insertResponseIntoInputField,
        userIdProp,
        state,
      ],
    );

    // ── Expose triggerGenerate to parent via ref ──
    useImperativeHandle(ref, () => ({
      triggerGenerate: (
        pretext: string,
        intent?: string,
        refinementInstruction?: string,
        currentDraftText?: string,
        originalKeywords?: string[],
      ) => {
        streamGenerate(
          pretext,
          intent,
          refinementInstruction,
          currentDraftText,
          originalKeywords,
        );
      },
    }));

    const isDisabled = disabled || state === "streaming";
    const tooltipText = {
      idle: personaId
        ? "✏️ Click to reply in your voice"
        : "✏️ Click to reply with AI",
      streaming: "Generating…",
      success: "Done! Edit & send 📩",
      error: errorMsg || "Error",
    }[state];

    // ── Fixed tooltip: no display:contents wrapper (causes tooltip to anchor at 0,0) ──
    return (
      <div
        style={{
          position: "relative",
          display: "inline-flex",
          flexDirection: "column",
          alignItems: "center",
        }}
      >
        {/* ⚠️ Verify badge — shown above the button, never touches input box */}
        {warning && (
          <div
            onClick={() => setWarning(null)}
            title="Click to dismiss"
            style={{
              position: "absolute",
              bottom: "calc(100% + 6px)",
              left: "50%",
              transform: "translateX(-50%)",
              backgroundColor: "#f59e0b",
              color: "var(--rectify-text-primary, #1a1a1a)",
              fontSize: "10px",
              fontWeight: 600,
              padding: "3px 8px",
              borderRadius: "6px",
              whiteSpace: "nowrap",
              cursor: "pointer",
              boxShadow: "0 2px 8px rgba(0,0,0,0.4)",
              zIndex: 9999,
              animation: "fadeIn 0.2s ease",
            }}
          >
            ⚠️ Verify before sending
          </div>
        )}
        <Tooltip title={tooltipText} placement="top" arrow>
          <IconButton
            id="personalized-pencil-btn"
            onClick={(e) => {
              e.stopPropagation();
              setWarning(null);
              if (!isDisabled) streamGenerate(""); // direct click = no pretext
            }}
            disabled={isDisabled}
            size="small"
            sx={{
              color:
                state === "success"
                  ? "#4ade80"
                  : state === "error"
                    ? "#f87171"
                    : "#fff",
              padding: "4px",
              transition: "all 0.2s ease",
              "&:hover": {
                backgroundColor: "rgba(255,255,255,0.18)",
                transform: "scale(1.1)",
              },
            }}
          >
            {state === "streaming" ? (
              <CircularProgress size={16} sx={{ color: "#fff" }} />
            ) : state === "success" ? (
              <CheckCircleIcon fontSize="small" />
            ) : state === "error" ? (
              <ErrorOutlineIcon fontSize="small" />
            ) : (
              <EditIcon fontSize="small" />
            )}
          </IconButton>
        </Tooltip>
      </div>
    );
  },
);

PersonalizedPencil.displayName = "PersonalizedPencil";
export default PersonalizedPencil;
