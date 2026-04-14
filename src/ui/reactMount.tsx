import React from "react";
import { setupProject } from "../project-setup";
import App from "../components/index";
import { SnackbarProvider } from "notistack";
import { GlobalStateProvider } from "../contexts/GlobalStateContext";
import { ThemeProvider } from "../contexts/ThemeContext";
import { getOrCreateSnackbarContainer } from "../utils/common";
import CloseIcon from "@mui/icons-material/Close";
import IconButton from "@mui/material/IconButton";
import {
  CheckCircle as CheckCircleIcon,
  ErrorOutline as ErrorOutlineIcon,
  InfoOutlined as InfoOutlinedIcon,
  WarningAmber as WarningAmberIcon,
} from "@mui/icons-material";
const userUrl: string = new URL(window.location.href).hostname;
const isTeams = userUrl === "teams.cloud.microsoft";
// Inject Snackbar styles into document.head so they work in Chrome extension isolated mounts
function injectSnackbarStyles() {
  const id = "rectify-snackbar-styles";
  if (document.getElementById(id)) return;
  const style = document.createElement("style");
  style.id = id;
  style.textContent = `
    .notistack-MuiContent {
      border-radius: 12px !important;
      font-family: 'Inter', sans-serif !important;
      font-size: ${isTeams ? "20px" : "15px"} !important;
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

export function InjectModalToDOM() {
  const snackbarContainer = getOrCreateSnackbarContainer();
  const notistackRef = React.createRef<SnackbarProvider>();

  setupProject({
    rootElement: (
      <React.StrictMode>
        <ThemeProvider>
          <GlobalStateProvider>
            <SnackbarProvider
              maxSnack={2}
              style={{ zIndex: 3, marginTop: "2.5rem" }}
              anchorOrigin={{ vertical: "top", horizontal: "right" }}
              domRoot={snackbarContainer}
              autoHideDuration={5000} // Changed from 50000 to better UX (5s)
              iconVariant={{
                success: (
                  <CheckCircleIcon style={{ marginRight: 8, fontSize: 20 }} />
                ),
                error: (
                  <ErrorOutlineIcon style={{ marginRight: 8, fontSize: 20 }} />
                ),
                warning: (
                  <WarningAmberIcon style={{ marginRight: 8, fontSize: 20 }} />
                ),
                info: (
                  <InfoOutlinedIcon style={{ marginRight: 8, fontSize: 20 }} />
                ),
              }}
            >
              <App />
            </SnackbarProvider>
          </GlobalStateProvider>
        </ThemeProvider>
      </React.StrictMode>
    ),
    injectExtensionTo: "#chatSuggestionExt",
    injectWebAppTo: "#AIRoot",
  });
}
