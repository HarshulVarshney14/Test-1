import "./components/style";
import "bootstrap/dist/css/bootstrap.min.css";
import "./enjectLabel";

import { initializeExtension } from "./lib/initializeExtension";
import { IS_SUPPORTED_HOST } from "./injection/hostConfig";
import {
  applyDefaultStyles,
  applyCustomSearchIconStyles,
  setupGoogleSearchObserver,
} from "./injection/styleManager";
import { wireUpInjectionRecovery } from "./injection/injector";
import { applySlackBootstrapColorFix } from "./injection/slackBootstrapFix";

// ✅ keep external imports working
export * from "./injection/hostConfig";
export { setBubbleAndTooltip } from "./ui/bubbleUI";
export { openNewLoginWindow } from "./auth/session";
export { checkChatInclusion } from "./injection/chatInclusion";

initializeExtension();
// after initial styles apply
applySlackBootstrapColorFix();

// also re-run after SPA nav (cheap)
window.addEventListener("urlchange", () => {
  applySlackBootstrapColorFix();
});
if (IS_SUPPORTED_HOST) {
  applyDefaultStyles();
  applyCustomSearchIconStyles();
  setupGoogleSearchObserver();
  wireUpInjectionRecovery();
}
