let heartbeatTimer: number | null = null;
const HEARTBEAT_INTERVAL_MS = 5000;

function isExtensionAlive() {
  try {
    return Boolean(chrome?.runtime?.id);
  } catch {
    return false;
  }
}

export function startInjectHeartbeat(selector: string) {
  if (heartbeatTimer) return;
  if (!isExtensionAlive()) return;

  try {
    chrome.runtime.sendMessage({ type: "KEEPALIVE_INJECT", selector }, () => {
      if (chrome.runtime.lastError) return;
    });
  } catch {
    return;
  }

  heartbeatTimer = window.setInterval(() => {
    if (!isExtensionAlive()) {
      stopInjectHeartbeat();
      return;
    }

    try {
      chrome.runtime.sendMessage({ type: "KEEPALIVE_INJECT", selector }, () => {
        if (chrome.runtime.lastError) return;
      });
    } catch {
      stopInjectHeartbeat();
    }
  }, HEARTBEAT_INTERVAL_MS);
}

export function stopInjectHeartbeat() {
  if (heartbeatTimer) {
    clearInterval(heartbeatTimer);
    heartbeatTimer = null;
  }
}

// lifecycle cleanup
window.addEventListener("beforeunload", stopInjectHeartbeat);
window.addEventListener("pagehide", stopInjectHeartbeat);
