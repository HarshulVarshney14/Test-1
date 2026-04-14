import React from "react";
import ReactDOM from "react-dom/client";
import EditLabels from "./components/EditLabels";
import { SnackbarProvider } from "notistack";
import {
  CheckCircle as CheckCircleIcon,
  ErrorOutline as ErrorOutlineIcon,
  InfoOutlined as InfoOutlinedIcon,
  WarningAmber as WarningAmberIcon,
} from "@mui/icons-material";
import { getOrCreateSnackbarContainer } from "./utils/common";
import CloseIcon from "@mui/icons-material/Close";
import IconButton from "@mui/material/IconButton";

import { ThemeProvider } from "./contexts/ThemeContext";

// Reuse the head-injected styles from reactMount (shared id prevents duplicates)
function injectSnackbarStyles() {
  const id = "rectify-snackbar-styles";
  if (document.getElementById(id)) return;
  const style = document.createElement("style");
  style.id = id;
  style.textContent = `
    .notistack-MuiContent {
      border-radius: 12px !important;
      font-family: 'Inter', sans-serif !important;
      font-size: 0.9rem !important;
      font-weight: 500 !important;
      box-shadow: 0 4px 20px rgba(0,0,0,0.15) !important;
      padding: 10px 16px !important;
      color: #ffffff !important;
      min-width: 240px !important;
      display: flex !important;
      align-items: center !important;
    }
    .notistack-MuiContent-success { background-color: #22c55e !important; }
    .notistack-MuiContent-error   { background-color: #ef4444 !important; }
    .notistack-MuiContent-warning { background-color: #f59e0b !important; }
    .notistack-MuiContent-info    { background-color: #3b82f6 !important; }
  `;
  document.head.appendChild(style);
}
injectSnackbarStyles();

function getCurrentChatId(): string | null {
  const activeChatElement = document.querySelector(
    '[data-soft-view-current="true"]',
  );
  return activeChatElement?.getAttribute("data-soft-view-id") || null;
}

// Waits until a selector exists in DOM, then runs callback
function waitForElement(selector: string, callback: (el: Element) => void) {
  const el = document.querySelector(selector);
  if (el) return callback(el);

  const observer = new MutationObserver(() => {
    const found = document.querySelector(selector);
    if (found) {
      observer.disconnect();
      callback(found);
    }
  });

  observer.observe(document.body, { childList: true, subtree: true });
}

// Injects React component into container
function injectLabel(container: Element) {
  const snackbarContainer = getOrCreateSnackbarContainer();
  const notistackRef = React.createRef<SnackbarProvider>();

  // Prevent duplicates
  if (container.querySelector(".label-title-label")) return;

  const div = document.createElement("div");
  div.className = "label-title-label";
  container.prepend(div);
  const root = ReactDOM.createRoot(div);
  root.render(
    <ThemeProvider>
      <SnackbarProvider
        maxSnack={1}
        anchorOrigin={{ vertical: "top", horizontal: "right" }}
        domRoot={snackbarContainer}
        autoHideDuration={5000}
        style={{ marginTop: "2rem" }}
        iconVariant={{
          success: <CheckCircleIcon style={{ marginRight: 8, fontSize: 20 }} />,
          error: <ErrorOutlineIcon style={{ marginRight: 8, fontSize: 20 }} />,
          warning: (
            <WarningAmberIcon style={{ marginRight: 8, fontSize: 20 }} />
          ),
          info: <InfoOutlinedIcon style={{ marginRight: 8, fontSize: 20 }} />,
        }}
      >
        <EditLabels getCurrentChatId={getCurrentChatId} />
      </SnackbarProvider>
    </ThemeProvider>,
  );
}

// Observe SPA DOM changes
function observeChatHeader() {
  const observer = new MutationObserver(() => {
    const container = document.querySelector(".wYx9me");
    if (container) injectLabel(container);
  });

  observer.observe(document.body, { childList: true, subtree: true });
}

// Initial setup
window.addEventListener("load", () => {
  waitForElement(".wYx9me", injectLabel);
  observeChatHeader();
});
