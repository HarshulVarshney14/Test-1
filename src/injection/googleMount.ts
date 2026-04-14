import { GOOGLE_CHAT_INPUT_SELECTOR } from "./hostConfig";

function isVisible(el: HTMLElement) {
  const style = getComputedStyle(el);
  if (style.display === "none" || style.visibility === "hidden") return false;
  const rect = el.getBoundingClientRect();
  return (
    rect.width > 40 &&
    rect.height > 10 &&
    rect.bottom > 0 &&
    rect.top < window.innerHeight
  );
}

/**
 * Google Chat often has multiple matches for GOOGLE_CHAT_INPUT_SELECTOR.
 * We pick the visible one closest to the bottom (compose area).
 */
export function findGoogleChatMountNode(): HTMLElement | null {
  const all = Array.from(
    document.querySelectorAll(GOOGLE_CHAT_INPUT_SELECTOR)
  ) as HTMLElement[];
  if (!all.length) return null;

  const visible = all.filter(isVisible);
  const candidates = visible.length ? visible : all;

  // Prefer the one closest to the bottom of the viewport
  candidates.sort(
    (a, b) => b.getBoundingClientRect().top - a.getBoundingClientRect().top
  );
  return candidates[0] || null;
}
