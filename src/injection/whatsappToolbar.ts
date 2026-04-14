import {
  WHATSAPP_TOOLBAR_SELECTOR_NEW,
  WHATSAPP_TOOLBAR_SELECTOR_OLD,
} from "./hostConfig";

function rect(el: Element) {
  return (el as HTMLElement).getBoundingClientRect();
}

function isInBottomHalf(el: Element) {
  const r = rect(el);
  return r.bottom > window.innerHeight * 0.55;
}

function isProbablySearch(el: HTMLElement) {
  const aria = (el.getAttribute("aria-label") || "").toLowerCase();
  const title = (el.getAttribute("title") || "").toLowerCase();
  return (
    aria.includes("search") ||
    title.includes("search") ||
    aria.includes("meta ai") ||
    title.includes("meta ai") ||
    !!el.closest('[role="search"]') ||
    !!el.closest('[data-testid*="search"]')
  );
}

function pickBestComposerInput(): HTMLElement | null {
  // 1) Strong, composer-specific selectors first (avoid generic contenteditable)
  const preferredSelectors = [
    // footer-based (most reliable)
    'footer div[role="textbox"][contenteditable="true"][data-lexical-editor="true"]',
    'footer div[contenteditable="true"][data-tab="10"]',
    'footer div[role="textbox"][contenteditable="true"][aria-label*="message"]',

    // compose box testid variants
    '[data-testid="conversation-compose-box-input"]',
    '[data-testid="conversation-compose-box"] div[role="textbox"][contenteditable="true"]',
    '[data-testid="compose-box"] div[role="textbox"][contenteditable="true"]',
  ];

  for (const sel of preferredSelectors) {
    const el = document.querySelector(sel) as HTMLElement | null;
    if (!el) continue;
    if (isProbablySearch(el)) continue;
    // if it has a layout, ensure it's not the top search
    if (el.isConnected && isInBottomHalf(el)) return el;
    // sometimes early load rect is 0; allow footer hits anyway
    if (el.closest("footer")) return el;
  }

  // 2) Fallback: score all role=textbox contenteditables and pick the most "composer-like"
  const candidates = Array.from(
    document.querySelectorAll<HTMLElement>(
      'div[role="textbox"][contenteditable="true"], div[contenteditable="true"][data-tab]'
    )
  ).filter((el) => !isProbablySearch(el));

  if (!candidates.length) return null;

  const scored = candidates
    .map((el) => {
      const r = el.getBoundingClientRect();
      const aria = (el.getAttribute("aria-label") || "").toLowerCase();
      const tab = el.getAttribute("data-tab") || "";
      const inFooter = !!el.closest("footer");
      const lexical = el.getAttribute("data-lexical-editor") === "true";

      let score = 0;
      if (inFooter) score += 12;
      if (tab === "10") score += 10;
      if (lexical) score += 4;
      if (aria.includes("message")) score += 4;

      // geometry heuristics
      if (r.bottom > window.innerHeight * 0.6) score += 6;
      if (r.width > window.innerWidth * 0.25) score += 2;

      // penalize top inputs (search)
      if (r.top < window.innerHeight * 0.35) score -= 8;

      return { el, score };
    })
    .sort((a, b) => b.score - a.score);

  return scored[0]?.score > 0 ? scored[0].el : null;
}

function hasComposerButtons(container: HTMLElement) {
  return !!container.querySelector(
    [
      '[data-testid="send"]',
      '[data-testid="compose-btn-send"]',
      '[aria-label*="Send"]',
      '[aria-label*="Attach"]',
      '[aria-label*="Emoji"]',
      "span[data-icon]",
      "button",
      "svg",
    ].join(",")
  );
}

function tryKnownToolbarClasses(): HTMLElement | null {
  const byNew = (WHATSAPP_TOOLBAR_SELECTOR_NEW &&
    (document.getElementsByClassName(WHATSAPP_TOOLBAR_SELECTOR_NEW)[0] as
      | HTMLElement
      | undefined)) as HTMLElement | undefined;

  if (byNew && !isProbablySearch(byNew) && isInBottomHalf(byNew)) return byNew;

  const byOld = (WHATSAPP_TOOLBAR_SELECTOR_OLD &&
    (document.getElementsByClassName(WHATSAPP_TOOLBAR_SELECTOR_OLD)[0] as
      | HTMLElement
      | undefined)) as HTMLElement | undefined;

  if (byOld && !isProbablySearch(byOld) && isInBottomHalf(byOld)) return byOld;

  return null;
}

// ✅ robust helper to find WhatsApp toolbar/node to attach icon to
export function findWhatsAppToolbar(): HTMLElement | null {
  try {
    // Prefer known toolbar containers if they still match (fast + stable for your extension)
    const known = tryKnownToolbarClasses();
    if (known) return known;

    // Otherwise derive from the actual composer input (not the search bar)
    const input = pickBestComposerInput();
    if (!input) return null;

    const footer = input.closest("footer") as HTMLElement | null;

    // Walk up from input, but constrain to the composer/footer area so we never jump to search UI
    let el: HTMLElement | null = input;
    for (let depth = 0; depth < 10 && el; depth++) {
      const inComposerRegion = footer
        ? footer.contains(el) || el === footer
        : !!el.closest("footer") || isInBottomHalf(el);

      if (inComposerRegion && hasComposerButtons(el)) return el;

      if (footer && el === footer) break;
      el = el.parentElement;
    }

    // If nothing matched, footer is still safer than a random parent
    if (footer) return footer;

    // fallback: parent of input (still better than search)
    return input.parentElement as HTMLElement | null;
  } catch (err) {
    console.warn("[injector][whatsapp] findWhatsAppToolbar error", err);
    return null;
  }
}
