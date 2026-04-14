import {
  IS_SUPPORTED_HOST,
  IS_GOOGLE,
  REACT_APP_WHATSAPP_HOST,
  getSelectorForHost,
  WHATSAPP_TOOLBAR_SELECTOR_NEW,
  WHATSAPP_TOOLBAR_SELECTOR_OLD,
} from "./hostConfig";

import {
  applyCustomSearchIconStyles,
  applyDefaultStyles,
} from "./styleManager";
import { startInjectHeartbeat, stopInjectHeartbeat } from "./heartbeat";
import { findWhatsAppToolbar } from "./whatsappToolbar";
import {
  addPersonalisedStyling,
  createBubble,
  createMainIcon,
  createNudge,
  createTooltip,
} from "../ui/bubbleUI";
import { InjectModalToDOM } from "../ui/reactMount";
import { loginAndSuggestionModel } from "../auth/session";
import { checkChatInclusionIfNeeded } from "./chatInclusion";
import { findGoogleChatMountNode } from "./googleMount";

const ENSURE_CHECK_INTERVAL_MS = 2000;
let ensurePollTimer: ReturnType<typeof setInterval> | null = null;

let injectInProgress = false;
let claimGranted = false;
let claimSelector: string | null = null;

function startEnsurePoller() {
  if (ensurePollTimer) return;
  ensurePollTimer = setInterval(() => {
    if (
      !window.__RECTIFY_INJECTED &&
      !document.getElementById("native-ai-icon")
    ) {
      ensureIconPresent();
    }
  }, ENSURE_CHECK_INTERVAL_MS);
}

function stopEnsurePoller() {
  if (!ensurePollTimer) return;
  clearInterval(ensurePollTimer);
  ensurePollTimer = null;
}

async function ensureIconPresent() {
  try {
    const host = window.location.hostname;
    const selector = getSelectorForHost(host);
    if (!selector) return;

    const iconExistsNow = !!document.getElementById("native-ai-icon");
    if (window.__RECTIFY_INJECTED && !iconExistsNow) {
      window.__RECTIFY_INJECTED = false;
      document.documentElement.removeAttribute("data-rectify-injected");
    }

    if (window.__RECTIFY_INJECTED || iconExistsNow) {
      startInjectHeartbeat(selector);
      return;
    }

    let inputDiv: HTMLElement | null = null;

    if (REACT_APP_WHATSAPP_HOST && host === REACT_APP_WHATSAPP_HOST) {
      inputDiv =
        findWhatsAppToolbar() ||
        (document.getElementsByClassName(
          WHATSAPP_TOOLBAR_SELECTOR_NEW
        )[0] as HTMLElement) ||
        (document.getElementsByClassName(
          WHATSAPP_TOOLBAR_SELECTOR_OLD
        )[0] as HTMLElement) ||
        null;
    } else if (IS_GOOGLE) {
      // ✅ more robust mount for Google Chat/Gmail
      inputDiv = findGoogleChatMountNode();
    } else {
      inputDiv = document.querySelector(selector) as HTMLElement | null;
    }

    if (!inputDiv) return;

    applyDefaultStyles();
    applyCustomSearchIconStyles();
    injectIcon();
  } catch (err) {
    console.error("ensureIconPresent error", err);
  }
}

/**
 * ✅ Important perf fix:
 * Do nothing on DOM mutations when icon exists.
 * Prevents timer churn on Slack/WhatsApp.
 */
function startIconMutationObserver() {
  let scheduled = 0;

  const scheduleEnsure = () => {
    if (scheduled) return;
    scheduled = window.setTimeout(() => {
      scheduled = 0;
      if (!document.getElementById("native-ai-icon")) {
        if (window.__RECTIFY_INJECTED) {
          window.__RECTIFY_INJECTED = false;
          document.documentElement.removeAttribute("data-rectify-injected");
        }
        ensureIconPresent();
      }
    }, 150);
  };

  const mo = new MutationObserver(() => {
    if (document.getElementById("native-ai-icon")) return;
    scheduleEnsure();
  });

  mo.observe(document.documentElement || document, {
    childList: true,
    subtree: true,
  });

  const cleanup = () => mo.disconnect();
  window.addEventListener("pagehide", cleanup, { once: true });
  window.addEventListener("beforeunload", cleanup, { once: true });
}

export function wireUpInjectionRecovery() {
  if (!IS_SUPPORTED_HOST) return;

  applyDefaultStyles();
  applyCustomSearchIconStyles();

  [500, 1000, 3000].forEach((d) => setTimeout(() => ensureIconPresent(), d));

  window.addEventListener("urlchange", () => {
    [300, 800, 2000].forEach((d) => setTimeout(() => ensureIconPresent(), d));
  });

  startIconMutationObserver();

  setTimeout(() => {
    if (
      !window.__RECTIFY_INJECTED &&
      !document.getElementById("native-ai-icon")
    ) {
      startEnsurePoller();
    }
  }, 5000);

  window.addEventListener("pagehide", () => {
    stopEnsurePoller();
    stopInjectHeartbeat();
  });
}

// Actual injection (claim + inject)
async function injectIcon() {
  if (!IS_SUPPORTED_HOST) return;
  if (injectInProgress) return;

  try {
    applyDefaultStyles();
    applyCustomSearchIconStyles();

    const host = window.location.hostname;
    const selector = getSelectorForHost(host);
    if (!selector) return;

    let toolbarEl: HTMLElement | null = null;

    if (REACT_APP_WHATSAPP_HOST && host === REACT_APP_WHATSAPP_HOST) {
      toolbarEl =
        findWhatsAppToolbar() ||
        (document.getElementsByClassName(
          WHATSAPP_TOOLBAR_SELECTOR_NEW
        )[0] as HTMLElement) ||
        (document.getElementsByClassName(
          WHATSAPP_TOOLBAR_SELECTOR_OLD
        )[0] as HTMLElement) ||
        null;
    } else if (IS_GOOGLE) {
      // ✅ use robust node finder for Google
      toolbarEl = findGoogleChatMountNode();
    } else {
      toolbarEl = document.querySelector(selector) as HTMLElement | null;
    }

    if (!toolbarEl) return;

    if (
      window.__RECTIFY_INJECTED ||
      document.getElementById("native-ai-icon")
    ) {
      window.__RECTIFY_INJECTED = true;
      document.documentElement.setAttribute("data-rectify-injected", "true");
      startInjectHeartbeat(selector);
      stopEnsurePoller();
      return;
    }

    const doInjection = async (mountEl: HTMLElement) => {
      const editBtn = document.createElement("button");
      editBtn.innerText = "";
      editBtn.style.color = "#4a82e1";
      editBtn.style.fontSize = "18px";
      editBtn.style.padding = "2px";
      editBtn.style.border = "none";
      editBtn.style.background = "transparent";
      editBtn.style.cursor = "pointer";
      editBtn.style.display = "flex";
      editBtn.style.alignItems = "center";
      editBtn.style.justifyContent = "center";
      editBtn.id = "spell_check";
      editBtn.style.position = "absolute";
      editBtn.style.right = "0px";
      editBtn.style.left = "20px";
      editBtn.style.top = "2px";
      editBtn.style.rotate = "0deg";

      const editTooltip = document.createElement("span");
      editTooltip.innerText = "Correct All";
      editTooltip.style.position = "absolute";
      editTooltip.style.bottom = "125%";
      editTooltip.style.left = "50%";
      editTooltip.style.transform = "translateX(-50%)";
      editTooltip.style.backgroundColor = "black";
      editTooltip.style.color = "white";
      editTooltip.style.padding = "2px 6px";
      editTooltip.style.borderRadius = "4px";
      editTooltip.style.fontSize = "12px";
      editTooltip.style.whiteSpace = "nowrap";
      editTooltip.style.visibility = "hidden";
      editTooltip.style.opacity = "0";
      editTooltip.style.transition = "opacity 0.2s ease";
      editTooltip.style.pointerEvents = "none";
      editTooltip.style.rotate = "0deg";
      editTooltip.style.zIndex = "1000";

      editBtn.appendChild(editTooltip);
      editBtn.addEventListener("mouseenter", () => {
        editTooltip.style.visibility = "visible";
        editTooltip.style.opacity = "1";
      });
      editBtn.addEventListener("mouseleave", () => {
        editTooltip.style.visibility = "hidden";
        editTooltip.style.opacity = "0";
      });

      const chatSuggAIModal = document.createElement("div");
      chatSuggAIModal.setAttribute("id", "chatSuggestionExt");
      chatSuggAIModal.style.display = "none";
      mountEl.prepend(chatSuggAIModal);

      const parentDiv = document.createElement("div");
      parentDiv.style.position = "relative";

      addPersonalisedStyling(parentDiv, host);

      if (REACT_APP_WHATSAPP_HOST && host === REACT_APP_WHATSAPP_HOST) {
        parentDiv.style.zIndex = "1000";
      }

      const icon = createMainIcon();
      const bubble = createBubble();
      addPersonalisedStyling(parentDiv, host, bubble);

      const nudge = createNudge();
      const bubbleTooltip = createTooltip();

      bubble.addEventListener("mouseenter", () => {
        bubbleTooltip.style.visibility = "visible";
        bubbleTooltip.style.opacity = "1";
      });
      bubble.addEventListener("mouseleave", () => {
        bubbleTooltip.style.visibility = "hidden";
        bubbleTooltip.style.opacity = "0";
      });
      bubble.appendChild(bubbleTooltip);

      parentDiv.appendChild(icon);
      parentDiv.appendChild(bubble);
      parentDiv.appendChild(nudge);
      parentDiv.appendChild(editBtn);

      const isGoogleHost = window.location.hostname.includes("google.com");

      if (isGoogleHost) {
        // match original styling / placement for Google Chat / Gmail
        parentDiv.style.alignItems = "center";
        parentDiv.style.marginLeft = "8px";
        parentDiv.style.zIndex = "1000";
        parentDiv.style.marginTop = "20px";

        const toolbarContainer = mountEl.parentElement?.parentElement;
        if (toolbarContainer && mountEl.parentElement) {
          toolbarContainer.insertBefore(parentDiv, mountEl.parentElement);
        } else {
          mountEl.prepend(parentDiv);
        }
      } else {
        mountEl.prepend(parentDiv);
      }

      InjectModalToDOM();

      icon.addEventListener("click", () => {
        loginAndSuggestionModel(false, true);
      });

      loginAndSuggestionModel(true, false);

      window.__RECTIFY_INJECTED = true;
      document.documentElement.setAttribute("data-rectify-injected", "true");
      stopEnsurePoller();

      await checkChatInclusionIfNeeded();

      const release = () => {
        stopInjectHeartbeat();
        if (claimSelector)
          chrome.runtime.sendMessage({
            type: "RELEASE_INJECT",
            selector: claimSelector,
          });
        claimGranted = false;
        claimSelector = null;
      };

      window.addEventListener("pagehide", release, { once: true });
      window.addEventListener("beforeunload", release, { once: true });
    };

    if (claimGranted && claimSelector === selector) {
      startInjectHeartbeat(selector);
      await doInjection(toolbarEl);
      return;
    }

    injectInProgress = true;

    const watchdog = window.setTimeout(() => {
      injectInProgress = false;
    }, 4000);

    chrome.runtime.sendMessage(
      { type: "REQUEST_INJECT", selector },
      async (resp: any) => {
        try {
          if (resp && resp.granted) {
            claimGranted = true;
            claimSelector = selector;
            startInjectHeartbeat(selector);

            // re-find mount el after grant
            let currentEl: HTMLElement | null = null;

            if (REACT_APP_WHATSAPP_HOST && host === REACT_APP_WHATSAPP_HOST) {
              currentEl =
                findWhatsAppToolbar() ||
                (document.getElementsByClassName(
                  WHATSAPP_TOOLBAR_SELECTOR_NEW
                )[0] as HTMLElement) ||
                (document.getElementsByClassName(
                  WHATSAPP_TOOLBAR_SELECTOR_OLD
                )[0] as HTMLElement) ||
                null;
            } else if (IS_GOOGLE) {
              currentEl = findGoogleChatMountNode();
            } else {
              currentEl = document.querySelector(
                selector
              ) as HTMLElement | null;
            }

            if (!currentEl) {
              setTimeout(() => ensureIconPresent(), 400);
              return;
            }

            if (document.getElementById("native-ai-icon")) {
              window.__RECTIFY_INJECTED = true;
              document.documentElement.setAttribute(
                "data-rectify-injected",
                "true"
              );
              stopEnsurePoller();
              return;
            }

            await doInjection(currentEl);
          }
        } catch (err) {
          console.error("[injector] error during grant injection", err);
        } finally {
          clearTimeout(watchdog);
          injectInProgress = false;
        }
      }
    );
  } catch (err) {
    console.error("Error in injectIcon:", err);
    injectInProgress = false;
  }
}
