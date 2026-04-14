import type { CompleteIdExtractorConfig } from "./types";

function parseRegexString(regexLike: string): RegExp | null {
  try {
    const raw = regexLike?.trim();
    if (!raw) return null;

    // supports "/.../flags" or plain "..."
    if (raw.startsWith("/") && raw.lastIndexOf("/") > 0) {
      const last = raw.lastIndexOf("/");
      const pattern = raw.slice(1, last);
      const flags = raw.slice(last + 1);
      return new RegExp(pattern, flags);
    }
    return new RegExp(raw);
  } catch {
    return null;
  }
}

export function getWhatsAppOpenChatId(
  cfg: CompleteIdExtractorConfig
): string | null {
  const selectors = cfg.whatsapp.dataIdSelectors;
  const attr = cfg.whatsapp.dataIdAttribute;
  const re = parseRegexString(cfg.whatsapp.jidRegex);
  if (!re) return null;

  // Important: querySelector may pick the wrong [data-id]. Iterate all matches.
  for (const selector of selectors) {
    const nodes = Array.from(
      document.querySelectorAll(selector)
    ) as HTMLElement[];
    for (const el of nodes) {
      const raw = el.getAttribute(attr) || "";
      if (!raw) continue;
      const m = raw.match(re);
      if (m?.[1]) return m[1];
    }
  }

  console.warn(
    "[id-extractor][whatsapp] No matching openChatId found via selectors:",
    selectors
  );
  return null;
}
