const TELEMETRY_MEASUREMENT_ID = "G-LJXBVND1C4";
const TELEMETRY_API_SECRET = "5Y89QPHUSqKhJuPwZA7a2g";
const WEBSITE_EXTENSION_REMOVE_FEEDBACK_FORM_URL =
  "https://www.rectifychat.com/main/extension-remove-feedback-form.html";
/* eslint-disable no-restricted-globals */
const isDebug = false;

self.addEventListener("install", () => {
  if (isDebug) {
    console.log("Service Worker Installed");
  }
});

self.addEventListener("activate", () => {
  if (isDebug) {
    console.log("Service Worker Activated");
  }
});
chrome.runtime.setUninstallURL(WEBSITE_EXTENSION_REMOVE_FEEDBACK_FORM_URL);

// background.js — deterministic claim manager (replace previous injectClaims logic)
const injectClaims = new Map(); // key: `${tabId}:${selector}` -> { frameId, expiryTimerId, ts }
const CLAIM_TIMEOUT_MS = 30_000;

function claimKey(tabId, selector) {
  return `${tabId}:${selector}`;
}

function setClaim(tabId, selector, frameId) {
  const key = claimKey(tabId, selector);
  const existing = injectClaims.get(key);
  if (existing && existing.expiryTimerId) clearTimeout(existing.expiryTimerId);

  const expiryTimerId = setTimeout(() => {
    injectClaims.delete(key);
  }, CLAIM_TIMEOUT_MS);

  injectClaims.set(key, { frameId, expiryTimerId, ts: Date.now() });
}

function releaseClaim(tabId, selector, frameId) {
  const key = claimKey(tabId, selector);
  const rec = injectClaims.get(key);
  if (!rec) return;
  // allow release only by owner or if no frameId provided
  if (!frameId || rec.frameId === frameId) {
    if (rec.expiryTimerId) clearTimeout(rec.expiryTimerId);
    injectClaims.delete(key);
  }
}
// public/background.js

// background.js

const DEFAULT_ID_EXTRACTOR_CONFIG_URL =
  "https://phoenix-local.lalitech.com/cdn/static/rectify-id-extractor-config.json";

let idExtractorConfigUrl = DEFAULT_ID_EXTRACTOR_CONFIG_URL;

// Load persisted URL on SW start
chrome.storage?.local?.get?.(["ID_EXTRACTOR_CONFIG_URL"], (res) => {
  if (res && typeof res.ID_EXTRACTOR_CONFIG_URL === "string") {
    idExtractorConfigUrl = res.ID_EXTRACTOR_CONFIG_URL;
  }
});

async function fetchIdExtractorConfig() {
  const url = `${idExtractorConfigUrl}?t=${Date.now()}`;
  const res = await fetch(url, { cache: "no-store", credentials: "include" });

  if (!res.ok) {
    throw new Error(`Config fetch failed: ${res.status} ${res.statusText}`);
  }

  // Prefer text so we can support both:
  // 1) pure JSON
  // 2) JS wrapper like: window.__RECTIFY_ID_EXTRACTOR_CONFIG__ = {...};
  const text = await res.text();

  let parsed;
  try {
    parsed = JSON.parse(text);
  } catch (_) {
    // Try to extract {...} from a JS assignment
    const m = text.match(/=\s*(\{[\s\S]*\})\s*;?\s*$/);
    if (!m)
      throw new Error(
        "Config is not valid JSON and no JS object assignment found.",
      );
    parsed = JSON.parse(m[1]);
  }
  return parsed;
}

chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  // allow content script to set URL from env
  if (msg?.type === "SET_ID_EXTRACTOR_CONFIG_URL") {
    if (typeof msg.url === "string" && msg.url.startsWith("http")) {
      idExtractorConfigUrl = msg.url;

      // persist for future SW restarts
      chrome.storage?.local?.set?.({ ID_EXTRACTOR_CONFIG_URL: msg.url });

      // bust cache so next read uses new URL
      idExtractorCache = null;
      idExtractorCacheAt = 0;

      sendResponse({ ok: true });
    } else {
      sendResponse({ ok: false, error: "Invalid URL" });
    }
    return true;
  }

  if (msg?.type !== "GET_ID_EXTRACTOR_CONFIG") return;

  (async () => {
    try {
      const config = await fetchIdExtractorConfig();
      sendResponse({ ok: true, config });
    } catch (e) {
      sendResponse({ ok: false, error: String(e?.message || e) });
    }
  })();

  return true;
});

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  const tabId = sender?.tab?.id;
  const frameId = sender?.frameId;
  if (!tabId || typeof frameId === "undefined") return;
  let idDibug = false;
  if (message.type === "REQUEST_INJECT") {
    const key = claimKey(tabId, message.selector);
    const rec = injectClaims.get(key);
    const caller = `tab=${tabId} frame=${frameId} href=${
      sender.url || "unknown"
    }`;

    if (!rec) {
      // no owner => grant to this frame
      setClaim(tabId, message.selector, frameId);
      console.log(
        idDibug
          ? `[bg] GRANTED claim selector=${message.selector} ${caller}`
          : "",
      );
      sendResponse({ granted: true });
    } else if (rec.frameId === frameId) {
      // already owned by same frame => renew and grant
      setClaim(tabId, message.selector, frameId);
      console.log(
        idDibug
          ? `[bg] RENEWED claim selector=${message.selector} ${caller}`
          : "",
      );
      sendResponse({ granted: true });
    } else {
      // owned by another frame => deny
      console.log(
        idDibug
          ? `[bg] DENIED claim selector=${message.selector} ${caller} owner=${rec.frameId}`
          : "",
      );
      sendResponse({ granted: false });
    }
    return; // sync response
  }

  if (message.type === "KEEPALIVE_INJECT") {
    const key = claimKey(tabId, message.selector);
    const rec = injectClaims.get(key);
    if (rec && rec.frameId === frameId) {
      setClaim(tabId, message.selector, frameId); // refresh
      // we do not send a response
    }
    return;
  }

  if (message.type === "RELEASE_INJECT") {
    releaseClaim(tabId, message.selector, frameId);
    return;
  }
});

// Cleanup claims if tab removed or loaded
chrome.tabs.onRemoved.addListener((tabId) => {
  for (const key of Array.from(injectClaims.keys())) {
    if (key.startsWith(`${tabId}:`)) injectClaims.delete(key);
  }
});
chrome.tabs.onUpdated.addListener((tabId, changeInfo) => {
  if (changeInfo.status === "loading") {
    for (const key of Array.from(injectClaims.keys())) {
      if (key.startsWith(`${tabId}:`)) injectClaims.delete(key);
    }
  }
});

// Function to send events to Google Analytics
async function sendAnalyticsEvent(eventName, eventData) {
  const url = `https://www.google-analytics.com/mp/collect?measurement_id=${TELEMETRY_MEASUREMENT_ID}&api_secret=${TELEMETRY_API_SECRET}`;

  const payload = {
    client_id: "chrome_extension",
    events: [{ name: eventName, params: eventData }],
  };

  try {
    const response = await fetch(url, {
      method: "POST",
      body: JSON.stringify(payload),
      headers: { "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error("Analytics Error:", error);
  }
}

// Listen for messages from popup.js
// eslint-disable-next-line no-undef
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === "track_event") {
    sendAnalyticsEvent(message.eventName, {
      category: message.category,
      label: message.label,
      email: message.email || "anonymous",
    });
    sendResponse({ status: "success" });
  }
  if (message.type === "TOKENS_RECEIVED") {
    chrome.tabs.query({ url: "https://teams.cloud.microsoft/*" }, (tabs) => {
      if (tabs.length > 0) {
        chrome.tabs.sendMessage(tabs[0].id, {
          type: "CREDENTIALS",
          creds: message.creds,
        });
      }
    });
    chrome.tabs.query({ url: "https://mail.google.com/*" }, (tabs) => {
      if (tabs.length > 0) {
        chrome.tabs.sendMessage(tabs[0].id, {
          type: "CREDENTIALS",
          creds: message.creds,
        });
      }
    });
    chrome.tabs.query({ url: "https://chat.google.com/*" }, (tabs) => {
      if (tabs.length > 0) {
        chrome.tabs.sendMessage(tabs[0].id, {
          type: "CREDENTIALS",
          creds: message.creds,
        });
      }
    });
    chrome.tabs.query({ url: "https://web.whatsapp.com/*" }, (tabs) => {
      if (tabs.length > 0) {
        chrome.tabs.sendMessage(tabs[0].id, {
          type: "CREDENTIALS",
          creds: message.creds,
        });
      }
    });
    chrome.tabs.query({ url: "https://app.slack.com/*" }, (tabs) => {
      if (tabs.length > 0) {
        chrome.tabs.sendMessage(tabs[0].id, {
          type: "CREDENTIALS",
          creds: message.creds,
        });
      }
    });
  }
});
