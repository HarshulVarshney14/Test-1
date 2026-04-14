import type { CompleteIdExtractorConfig, TeamsChatIdStrategy } from "./types";

function normalizeRegexString(r: string): RegExp {
  const trimmed = r.trim();
  if (trimmed.startsWith("/") && trimmed.lastIndexOf("/") > 0) {
    const last = trimmed.lastIndexOf("/");
    const body = trimmed.slice(1, last);
    const flags = trimmed.slice(last + 1);
    return new RegExp(body, flags || undefined);
  }
  return new RegExp(trimmed);
}

function runRegexFirstGroup(
  regexStr: string,
  text: string,
  decode?: boolean
): string | null {
  try {
    const re = normalizeRegexString(regexStr);
    const target = decode ? decodeURIComponent(text) : text;
    const m = target.match(re);
    return m?.[1] ?? null;
  } catch {
    return null;
  }
}

function runTeamsStrategy(s: TeamsChatIdStrategy): string | null {
  switch (s.type) {
    case "selector-id-prefix": {
      const el = document.querySelector(s.selector) as HTMLElement | null;
      const id = el?.id || "";
      if (!id) return null;
      return s.prefixToRemove ? id.replace(s.prefixToRemove, "") : id;
    }

    case "selector-attr-prefix": {
      const el = document.querySelector(s.selector) as HTMLElement | null;
      const v = el?.getAttribute(s.attr) || "";
      if (!v) return null;
      return s.prefixToRemove ? v.replace(s.prefixToRemove, "") : v;
    }

    case "pathname-regex": {
      return runRegexFirstGroup(s.regex, window.location.pathname, s.decode);
    }

    case "hash-regex": {
      return runRegexFirstGroup(s.regex, window.location.hash, s.decode);
    }

    case "selected-attr": {
      const el = document.querySelector(s.selector) as HTMLElement | null;
      return el?.getAttribute(s.attr) ?? null;
    }

    case "canvas-closest-regex": {
      const canvas = document.querySelector(
        s.canvasSelector
      ) as HTMLElement | null;
      const parent = canvas?.closest(s.closestSelector) as HTMLElement | null;
      const id = parent?.id || "";
      if (!id) return null;
      return runRegexFirstGroup(s.regex, id, s.decode);
    }

    default:
      return null;
  }
}

export function getTeamsActiveChatIdFromDom(
  cfg: CompleteIdExtractorConfig
): string | null {
  for (const s of cfg.teams.activeChatStrategies) {
    const out = runTeamsStrategy(s);
    if (out) return out;
  }
  return null;
}

function getTeamsChannelIdFromDom(cfg: CompleteIdExtractorConfig): string {
  const img = document.querySelector(
    cfg.teams.channelAvatarSelector
  ) as HTMLImageElement | null;
  const src = img?.getAttribute("src") || "";
  if (!src) return "N/A";

  // Preferred: regex
  if (cfg.teams.channelAvatarSrcRegex) {
    const out = runRegexFirstGroup(cfg.teams.channelAvatarSrcRegex, src);
    if (out) return out;
  }

  // Fallback: split/index
  const parts = src.split("/");
  const idx = cfg.teams.channelAvatarSrcIndex;

  if (parts.length > idx && parts[idx])
    return parts[idx].split("?")[0] || "N/A";
  return "N/A";
}

export function getTeamsIds(
  cfg: CompleteIdExtractorConfig,
  fallbackGetActiveChatId: () => string,
  fallbackGetChannelId?: () => string
): { openChatId: string; teamsId: string } {
  const domOpenChatId = getTeamsActiveChatIdFromDom(cfg);
  const openChatId = domOpenChatId ?? fallbackGetActiveChatId();

  let teamsId = getTeamsChannelIdFromDom(cfg);

  if (teamsId === "N/A" && fallbackGetChannelId) {
    console.warn(
      "[id-extractor][teams] channel selector failed, using fallback. selector=",
      cfg.teams.channelAvatarSelector
    );
    teamsId = fallbackGetChannelId();
  }

  if (!domOpenChatId) {
    console.warn(
      "[id-extractor][teams] active chat id strategies failed; using fallback"
    );
  }

  return { openChatId, teamsId };
}
