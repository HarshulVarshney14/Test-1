// whatsapp-content.js
chrome.runtime.onMessage.addListener((msg, sender) => {
    if (msg.type === "CREDENTIALS") {
      const { accessToken, loginProvider, loginEmail } = msg.creds;
  
      // Mirror what you did before:
      localStorage.setItem("phoenixLoginToken", accessToken);
      localStorage.setItem("LoginProvider", loginProvider);
      localStorage.setItem("LoginEmail", loginEmail);
      localStorage.setItem("rectifyAILastRefreshAt", String(Date.now()))
      localStorage.setItem("rectifyAILastActiveAt", String(Date.now()))
  
      // Re-open or connect your extension UI:
      // (e.g. fire a DOM event or call your connect())
      window.dispatchEvent(new Event("ExtensionIsReady"));
    }
  });
  