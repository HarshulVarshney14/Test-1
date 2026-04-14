// auth-callback-content.js
window.addEventListener("authSuccess", (e) => {
    const creds = e.detail;
    // Send into the extension’s background script
    chrome.runtime.sendMessage({
      type: "TOKENS_RECEIVED",
      creds
    });
    // (popup will close itself via your React code)
  });