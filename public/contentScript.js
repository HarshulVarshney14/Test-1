// contentScript.js (optimized + lint-safe)

(() => {
  if (window.__RECTIFY_URLCHANGE_LISTENER_INSTALLED) return;
  window.__RECTIFY_URLCHANGE_LISTENER_INSTALLED = true;

  const URLCHANGE_EVENT = "urlchange";
  let lastHref = window.location.href;

  // Collapse multiple triggers into one dispatch per microtask
  let scheduled = false;
  const scheduleUrlChange = () => {
    if (scheduled) return;
    scheduled = true;

    const run = () => {
      scheduled = false;
      const href = window.location.href;
      if (href === lastHref) return;
      lastHref = href;
      window.dispatchEvent(new Event(URLCHANGE_EVENT));
    };

    if (typeof queueMicrotask === "function") queueMicrotask(run);
    else
      Promise.resolve()
        .then(run)
        .catch(() => setTimeout(run, 0));
  };

  // ✅ Avoid ESLint "Unexpected use of 'history'"
  const winHistory = window["history"];

  try {
    const originalPushState = winHistory.pushState;
    const originalReplaceState = winHistory.replaceState;

    if (typeof originalPushState === "function") {
      winHistory.pushState = function (...args) {
        const result = originalPushState.apply(this, args);
        scheduleUrlChange();
        return result;
      };
    }

    if (typeof originalReplaceState === "function") {
      winHistory.replaceState = function (...args) {
        const result = originalReplaceState.apply(this, args);
        scheduleUrlChange();
        return result;
      };
    }
  } catch (err) {
    console.warn(
      "[Rectify] history patch failed; polling fallback still active",
      err
    );
  }

  const onPopState = () => scheduleUrlChange();

  const onHashChange = () => {
    try {
      window.postMessage(
        { type: "HASH_UPDATE", hash: window.location.hash },
        "*"
      );
    } catch {}
    scheduleUrlChange();
  };

  window.addEventListener("popstate", onPopState);
  window.addEventListener("hashchange", onHashChange);

  // Lightweight polling fallback (replaces MutationObserver time-bomb)
  const POLL_INTERVAL_MS = 1000;
  let pollTimer = null;

  const pollHref = () => {
    const href = window.location.href;
    if (href !== lastHref) {
      lastHref = href;
      window.dispatchEvent(new Event(URLCHANGE_EVENT));
    }
  };

  const startPoll = () => {
    if (pollTimer) return;
    pollTimer = setInterval(pollHref, POLL_INTERVAL_MS);
  };

  const stopPoll = () => {
    if (!pollTimer) return;
    clearInterval(pollTimer);
    pollTimer = null;
  };

  const onVisibilityChange = () => {
    if (document.hidden) stopPoll();
    else startPoll();
  };

  document.addEventListener("visibilitychange", onVisibilityChange);
  startPoll();

  window.addEventListener(
    "beforeunload",
    () => {
      stopPoll();
      window.removeEventListener("popstate", onPopState);
      window.removeEventListener("hashchange", onHashChange);
      document.removeEventListener("visibilitychange", onVisibilityChange);
    },
    { once: true }
  );
})();
