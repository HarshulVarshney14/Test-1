// bootstrap.ts (replace previous initializeExtension)
import { openNewLoginWindow } from "..";
import { initApiClient } from "./apiClient";
import { initTokenManager } from "./tokenManager";

function handleRefreshFailure() {
  // clear tokens and open login window
  localStorage.removeItem("phoenixLoginToken");
  localStorage.setItem("isNewUser", JSON.stringify(true));
  openNewLoginWindow();
}

/** safe check if current window is top frame */
function isTopFrame(): boolean {
  try {
    return window.top === window.self;
  } catch (e) {
    return false;
  }
}

/** Ensure init runs once PER FRAME (idempotent for each frame) */
function ensureInitPerFrame(initFn: () => void) {
  try {
    const FLAG = "__phoenix_frame_initialized_v1";
    if ((window as any)[FLAG]) {
      console.debug("[injector] already initialized in this frame - skipping");
      return;
    }
    (window as any)[FLAG] = true;
    initFn();
  } catch (err) {
    // fallback - try best-effort
    try {
      (window as any)["__phoenix_frame_init_fallback"] = true;
      initFn();
    } catch (inner) {
      console.warn("[injector] per-frame init failed", inner);
    }
  }
}

/** Ensure token-manager init only runs in top window once */
function ensureTopFrameInit(initFn: () => void) {
  try {
    const topWindow: any = window.top;
    const FLAG = "__phoenix_top_initialized_v1";
    if (topWindow[FLAG]) {
      console.debug("[injector] Rectify top already initialized - skipping");
      return;
    }
    topWindow[FLAG] = true;
    initFn();
  } catch (err) {
    // If we can't access top (cross-origin), fall back to per-frame top check
    if (isTopFrame()) {
      const FLAG_LOCAL = "__phoenix_top_initialized_local";
      if ((window as any)[FLAG_LOCAL]) {
        console.debug(
          "[injector] Rectify top (local) already initialized - skipping"
        );
        return;
      }
      (window as any)[FLAG_LOCAL] = true;
      initFn();
    } else {
      console.warn(
        "[injector] cannot set top-frame flag (cross-origin) and not topFrame - skipping top init"
      );
    }
  }
}

/** Main initialization: API client in every frame, token manager only in top frame. */
export function initializeExtension() {
  // 1) Always ensure API client is initialized in this frame (so interceptors attach headers)
  ensureInitPerFrame(() => {
    initApiClient(handleRefreshFailure);
    console.debug(
      "[injector] api client initialized in frame:",
      window.location.href
    );
  });

  // 2) Only initialize token manager in the top frame
  if (isTopFrame()) {
    ensureTopFrameInit(() => {
      initTokenManager({
        intervalMinutes: 30,
        onRefreshFailure: (err) => {
          localStorage.removeItem("phoenixLoginToken");
          localStorage.setItem("isNewUser", JSON.stringify(true));
          openNewLoginWindow && openNewLoginWindow();
        },
        onRefreshSuccess: () => {
          console.debug("[injector] token refreshed (top frame)");
        },
      });
      console.debug("[injector] token manager initialized in top frame");
    });
  } else {
    console.debug(
      "[injector] running inside an iframe - token manager not started here"
    );
  }
}
