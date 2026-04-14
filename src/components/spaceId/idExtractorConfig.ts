import { DEFAULT_ID_EXTRACTOR_CONFIG } from "./defaultConfig";
import type { CompleteIdExtractorConfig, IdExtractorConfig } from "./types";

const LS_KEY = "rectify:idExtractorConfig";
const LS_TS_KEY = "rectify:idExtractorConfig:ts";

const MAX_AGE_MS = 1 * 60 * 1000; // 1 min
const BG_TIMEOUT_MS = 2000;

let inMemoryConfig: CompleteIdExtractorConfig | null = null;
let inFlight: Promise<CompleteIdExtractorConfig> | null = null;

function now() {
  return Date.now();
}

function safeParseJson<T>(raw: string): T | null {
  try {
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

function mergeConfig(
  base: CompleteIdExtractorConfig,
  incoming?: IdExtractorConfig | null
): CompleteIdExtractorConfig {
  const inc = incoming || {};
  const waSelectors = inc.whatsapp?.dataIdSelectors?.length
    ? inc.whatsapp.dataIdSelectors
    : base.whatsapp.dataIdSelectors;

  const waAttr = inc.whatsapp?.dataIdAttribute || base.whatsapp.dataIdAttribute;
  const waRegex = inc.whatsapp?.jidRegex || base.whatsapp.jidRegex;

  // Teams: support both channelAvatarSelector and legacy channelImgSelector
  const teamsSelector =
    inc.teams?.channelAvatarSelector ||
    inc.teams?.channelImgSelector ||
    base.teams.channelAvatarSelector;

  const teamsIndex =
    typeof inc.teams?.channelAvatarSrcIndex === "number"
      ? inc.teams.channelAvatarSrcIndex
      : typeof inc.teams?.channelSrcIndex === "number"
      ? inc.teams.channelSrcIndex
      : base.teams.channelAvatarSrcIndex;

  const teamsStrategies = inc.teams?.activeChatStrategies?.length
    ? inc.teams.activeChatStrategies
    : base.teams.activeChatStrategies;

  const teamsRegex =
    inc.teams?.channelAvatarSrcRegex ||
    inc.teams?.channelSrcRegex ||
    base.teams.channelAvatarSrcRegex;

  // Google Chat
  const googleChatStrategies = inc.googleChat?.activeChatStrategies?.length
    ? inc.googleChat.activeChatStrategies
    : base.googleChat.activeChatStrategies;

  return {
    version: typeof inc.version === "number" ? inc.version : base.version,
    whatsapp: {
      dataIdSelectors: waSelectors,
      dataIdAttribute: waAttr,
      jidRegex: waRegex,
    },
    teams: {
      channelAvatarSelector: teamsSelector,
      channelAvatarSrcIndex: teamsIndex,
      activeChatStrategies: teamsStrategies,
      channelAvatarSrcRegex: teamsRegex,
    },
    googleChat: {
      activeChatStrategies: googleChatStrategies,
    },
  };
}

function loadFromLocalStorage(): CompleteIdExtractorConfig | null {
  try {
    const raw = localStorage.getItem(LS_KEY);
    const tsRaw = localStorage.getItem(LS_TS_KEY);
    if (!raw || !tsRaw) return null;

    const ts = Number(tsRaw);
    if (!Number.isFinite(ts)) return null;

    if (now() - ts > MAX_AGE_MS) return null;

    const parsed = safeParseJson<IdExtractorConfig>(raw);
    if (!parsed) return null;

    return mergeConfig(DEFAULT_ID_EXTRACTOR_CONFIG, parsed);
  } catch {
    return null;
  }
}

function saveToLocalStorage(cfg: CompleteIdExtractorConfig) {
  try {
    // store as IdExtractorConfig shape to stay compatible
    const toStore: IdExtractorConfig = {
      version: cfg.version,
      whatsapp: {
        dataIdSelectors: cfg.whatsapp.dataIdSelectors,
        dataIdAttribute: cfg.whatsapp.dataIdAttribute,
        jidRegex: cfg.whatsapp.jidRegex,
      },
      teams: {
        channelAvatarSelector: cfg.teams.channelAvatarSelector,
        channelAvatarSrcIndex: cfg.teams.channelAvatarSrcIndex,
        channelAvatarSrcRegex: cfg.teams.channelAvatarSrcRegex,
        activeChatStrategies: cfg.teams.activeChatStrategies,
      },
      googleChat: {
        activeChatStrategies: cfg.googleChat.activeChatStrategies,
      },
    };

    localStorage.setItem(LS_KEY, JSON.stringify(toStore));
    localStorage.setItem(LS_TS_KEY, String(now()));
  } catch {
    // ignore
  }
}

async function fetchViaBackground(): Promise<IdExtractorConfig | null> {
  const chromeAny = (globalThis as any).chrome;
  if (!chromeAny?.runtime?.sendMessage) return null;

  return await new Promise<IdExtractorConfig | null>((resolve) => {
    const timer = window.setTimeout(() => resolve(null), BG_TIMEOUT_MS);

    chromeAny.runtime.sendMessage(
      { type: "GET_ID_EXTRACTOR_CONFIG" },
      (resp: any) => {
        window.clearTimeout(timer);

        if (chromeAny.runtime?.lastError) {
          console.warn(
            "[id-extractor] BG lastError:",
            chromeAny.runtime.lastError.message
          );
          resolve(null);
          return;
        }

        if (resp?.ok && resp.config && typeof resp.config === "object") {
          resolve(resp.config as IdExtractorConfig);
          return;
        }

        resolve(null);
      }
    );
  });
}

export function warmUpIdExtractorConfig(): void {
  void getIdExtractorConfig();

  const url = process.env.REACT_APP_ID_EXTRACTOR_CONFIG_URL;
  chrome.runtime.sendMessage({ type: "SET_ID_EXTRACTOR_CONFIG_URL", url });
}

export async function getIdExtractorConfig(opts?: {
  forceRefresh?: boolean;
}): Promise<CompleteIdExtractorConfig> {
  const force = !!opts?.forceRefresh;

  if (!force && inMemoryConfig) return inMemoryConfig;

  if (!force) {
    const cached = loadFromLocalStorage();
    if (cached) {
      inMemoryConfig = cached;
      return cached;
    }
  }

  if (inFlight) return inFlight;

  inFlight = (async () => {
    try {
      const remote = await fetchViaBackground();
      const merged = mergeConfig(DEFAULT_ID_EXTRACTOR_CONFIG, remote);
      inMemoryConfig = merged;
      saveToLocalStorage(merged);
      return merged;
    } catch {
      // IMPORTANT: even on failure, save defaults so you can *see* the keys exist
      inMemoryConfig = DEFAULT_ID_EXTRACTOR_CONFIG;
      saveToLocalStorage(DEFAULT_ID_EXTRACTOR_CONFIG);
      return DEFAULT_ID_EXTRACTOR_CONFIG;
    } finally {
      inFlight = null;
    }
  })();

  return inFlight;
}

export function clearIdExtractorConfigCache(): void {
  inMemoryConfig = null;
  inFlight = null;
  try {
    localStorage.removeItem(LS_KEY);
    localStorage.removeItem(LS_TS_KEY);
  } catch {
    // ignore
  }
}
