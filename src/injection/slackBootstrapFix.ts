const STYLE_ID = "rectify-slack-bootstrap-color-fix";

function parseRgb(color: string): { r: number; g: number; b: number } | null {
  const m = color.match(/rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/i);
  if (!m) return null;
  return { r: Number(m[1]), g: Number(m[2]), b: Number(m[3]) };
}

function luminance({ r, g, b }: { r: number; g: number; b: number }) {
  // simple luminance; good enough for dark/light detection
  return (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
}

function upsertStyle(id: string, cssText: string) {
  const parent = document.head || document.documentElement;
  let el = document.getElementById(id) as HTMLStyleElement | null;
  if (!el) {
    el = document.createElement("style");
    el.id = id;
    el.setAttribute("data-rectify-style", "true");
    parent.appendChild(el);
  }
  if (el.innerHTML !== cssText) el.innerHTML = cssText;
}

function removeStyle(id: string) {
  const el = document.getElementById(id);
  if (el) el.remove();
}

/**
 * Fix Bootstrap leaking into Slack: Bootstrap sets body color to dark text.
 * Slack message text often inherits body color => unreadable in dark theme.
 */
export function applySlackBootstrapColorFix() {
  try {
    if (window.location.hostname !== "app.slack.com") return;

    // Slack often paints the app background on this container (if present)
    const bgEl =
      (document.querySelector("#client_body") as HTMLElement | null) ||
      (document.querySelector(".p-client") as HTMLElement | null) ||
      document.body;

    const bg = getComputedStyle(bgEl).backgroundColor;
    const rgb = parseRgb(bg);

    // If we can't read it yet (early load), retry once shortly
    if (!rgb) {
      setTimeout(() => {
        try {
          applySlackBootstrapColorFix();
        } catch {}
      }, 300);
      return;
    }

    const isDark = luminance(rgb) < 0.35;

    if (isDark) {
      // Use a light text color to counteract Bootstrap's body color.
      // Keep this minimal: only touch "body color".
      upsertStyle(
        STYLE_ID,
        `
        body {
          color: rgba(255, 255, 255, 0.92) !important;
        }
      `
      );
    } else {
      // Light theme: remove our override if present
      removeStyle(STYLE_ID);
    }
  } catch (e) {
    // never break host page
    console.warn("[Rectify] applySlackBootstrapColorFix failed", e);
  }
}
