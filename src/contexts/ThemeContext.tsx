import React, {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  useLayoutEffect,
  ReactNode,
} from "react";
import {
  ThemeProvider as MuiThemeProvider,
  createTheme,
} from "@mui/material/styles";
import CssBaseline from "@mui/material/CssBaseline";
import { getCurrentHost } from "../utils/getCurrentHost";

export type ThemeMode = "light" | "dark" | "system";

interface ThemeContextType {
  themeMode: ThemeMode;
  setThemeMode: (mode: ThemeMode) => void;
  isDark: boolean;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);
const teamsElements = [
  '[data-tid="app-layout-area--central"]',
  '[role="main"]',
  '[data-tid="side-bar"]',
  "body",
];
function isDarkFromColor(bg: string) {
  const match = bg.match(/\d+/g);
  if (!match) return false;

  const [r, g, b] = match.map(Number);

  // Perceptual brightness formula
  const brightness = r * 0.299 + g * 0.587 + b * 0.114;

  return brightness < 128; // dark if below 128
}
function isLightText(color: string) {
  const match = color.match(/\d+/g);
  if (!match) return false;

  const [r, g, b] = match.map(Number);

  // light text → dark theme
  return (r + g + b) / 3 > 200;
}
// Detect platform dark theme
function getPlatformDark(): boolean {
  const host = getCurrentHost();

  try {
    switch (host) {
      // ✅ SLACK
      case "slack": {
        const el =
          document.querySelector('[role="main"]') ||
          document.querySelector("#root") ||
          document.body;

        const styles = getComputedStyle(el);

        const textColor = styles.color;

        return isLightText(textColor); // 🔥 KEY FIX
      }

      // ✅ WHATSAPP
      case "whatsApp": {
        const el = document.querySelector("#app") || document.body;

        const bg = getComputedStyle(el).backgroundColor;
        return (
          document.body.classList.contains("dark") ||
          document.body.classList.contains("theme-dark") ||
          bg.includes("17") || // dark tones
          bg.includes("18")
        );
      }

      // ✅ MS TEAMS
      case "msTeams": {
        const el =
          document.querySelector('[data-tid="app-layout-area--central"]') ||
          document.querySelector('[role="main"]') ||
          document.body;

        const bg = getComputedStyle(el).backgroundColor;

        return isDarkFromColor(bg); // detect dark mode by background
      }

      // ✅ GOOGLE CHAT (MOST TRICKY)
      case "gChat": {
        const el =
          document.querySelector('[role="main"]') ||
          document.querySelector("[data-panel-container-id]") ||
          document.body;

        const bg = getComputedStyle(el).backgroundColor;

        // ✅ Convert RGB → brightness detection
        const match = bg.match(/\d+/g);
        if (!match) return false;

        const [r, g, b] = match.map(Number);

        // 🔥 DARK if average is low
        const brightness = (r + g + b) / 3;

        return brightness < 100; // threshold
      }

      // ✅ DEFAULT (SYSTEM)
      default:
        return window.matchMedia("(prefers-color-scheme: dark)").matches;
    }
  } catch {
    return false;
  }
}
function getTeamsDark() {
  for (const selector of teamsElements) {
    const el = document.querySelector(selector);
    if (!el) continue;
    const styles = getComputedStyle(el);
    const bg = styles.backgroundColor || styles.color;
    if (isDarkFromColor(bg)) {
      return true;
    }
  }
  return false;
}
function getInitialThemeMode(): ThemeMode {
  try {
    const saved = localStorage.getItem("rectifyThemeMode") as ThemeMode | null;
    if (saved === "light" || saved === "dark" || saved === "system") {
      return saved;
    }
  } catch (e) {
    // Ignore localStorage access errors
  }
  return "system";
}

export const ThemeProvider = ({ children }: { children: ReactNode }) => {
  const [isLoaded, setIsLoaded] = useState<boolean>(() => {
    try {
      return !(typeof chrome !== "undefined" && chrome.storage && chrome.storage.local);
    } catch {
      return true;
    }
  });
  const [themeMode, setThemeModeState] = useState<ThemeMode>(getInitialThemeMode);
  const [isDark, setIsDark] = useState<boolean>(() => {
    const mode = getInitialThemeMode();
    let dark = false;
    if (mode === "dark") dark = true;
    else if (mode === "light") dark = false;
    else dark = getPlatformDark();

    // Synchronously apply to prevent flash on mount
    if (typeof document !== 'undefined') {
      const root = document.documentElement;
      root.setAttribute("data-rectify-theme", dark ? "dark" : "light");
      root.classList.toggle("rectify-dark-theme", dark);
      root.classList.toggle("rectify-light-theme", !dark);
      applyThemeVariables(dark);
    }
    return dark;
  });
  // Load theme mode from storage
  useEffect(() => {
    const saved = localStorage.getItem("rectifyThemeMode") as ThemeMode | null;
    if (saved) setThemeModeState(saved);

    try {
      if (typeof chrome !== "undefined" && chrome.storage && chrome.storage.local) {
        chrome.storage.local.get(["rectifyThemeMode"], (res) => {
          if (chrome.runtime?.lastError) {
            setIsLoaded(true);
            return;
          }
          if (res && res.rectifyThemeMode) {
            setThemeModeState(res.rectifyThemeMode);
            let dark = false;
            if (res.rectifyThemeMode === "dark") dark = true;
            else if (res.rectifyThemeMode === "light") dark = false;
            else dark = getPlatformDark();
            setIsDark(dark);
            // ensure document gets it instantly upon async resolve
            if (typeof document !== "undefined") {
              const root = document.documentElement;
              root.setAttribute("data-rectify-theme", dark ? "dark" : "light");
              root.classList.toggle("rectify-dark-theme", dark);
              root.classList.toggle("rectify-light-theme", !dark);
              applyThemeVariables(dark);
            }
          }
          setIsLoaded(true);
        });

        const listener = (changes: any, area: string) => {
          if (area === "local" && changes.rectifyThemeMode) {
            setThemeModeState(changes.rectifyThemeMode.newValue);
          }
        };

        chrome.storage.onChanged.addListener(listener);
        return () => {
          try {
            chrome.storage.onChanged.removeListener(listener);
          } catch {}
        };
      } else {
        setIsLoaded(true);
      }
    } catch (e) {
      setIsLoaded(true);
    }
  }, []);
  useEffect(() => {
    if (themeMode !== "system") return;

    let last = getPlatformDark(); // initial value

    const checkTeamsTheme = () => {
      const dark = getTeamsDark();
      if (dark !== last) {
        last = dark;
        setIsDark(dark);
      }
    };

    const interval = setInterval(checkTeamsTheme, 500);

    const observer = new MutationObserver(checkTeamsTheme);
    observer.observe(document.body, {
      attributes: true,
      childList: true,
      subtree: true,
    });
    observer.observe(document.documentElement, {
      attributes: true,
      subtree: true,
    });

    return () => {
      clearInterval(interval);
      observer.disconnect();
    };
  }, [themeMode]);
  // Track platform theme changes in real time
  useEffect(() => {
    if (themeMode !== "system") {
      setIsDark(themeMode === "dark");
      return;
    }

    const update = () => {
      const current = getPlatformDark();
      setIsDark((prev) => (prev !== current ? current : prev));
    };

    // Polling fallback for dynamic apps like GChat/Teams/Slack
    const interval = setInterval(update, 500); // check twice per second

    // MutationObserver for DOM changes
    const observer = new MutationObserver(update);
    observer.observe(document.body, { attributes: true, subtree: true });
    observer.observe(document.body, {
      attributes: true,
      childList: true,
      subtree: true, // 🔥 REQUIRED
    });
    // System dark mode listener
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const handler = () => update();
    media.addEventListener("change", handler);

    // Initial update
    update();

    return () => {
      clearInterval(interval);
      observer.disconnect();
      media.removeEventListener("change", handler);
    };
  }, [themeMode]);

  // Apply theme variables
  useLayoutEffect(() => {
    const root = document.documentElement;
    root.setAttribute("data-rectify-theme", isDark ? "dark" : "light");
    root.classList.toggle("rectify-dark-theme", isDark);
    root.classList.toggle("rectify-light-theme", !isDark);
    applyThemeVariables(isDark);
  }, [isDark]);
  const setThemeMode = (mode: ThemeMode) => {
    setThemeModeState(mode);
    try {
      if (typeof chrome !== "undefined" && chrome.storage && chrome.storage.local) {
        chrome.storage.local.set({ rectifyThemeMode: mode });
      } else {
        localStorage.setItem("rectifyThemeMode", mode);
      }
    } catch (e) {
      localStorage.setItem("rectifyThemeMode", mode);
    }
  };
  const muiTheme = useMemo(
    () =>
      createTheme({
        palette: {
          mode: isDark ? "dark" : "light",
          primary: { main: "#4a82e1" },
          background: {
            default: isDark ? "#1a1a1a" : "#ffffff",
            paper: isDark ? "#252525" : "#ffffff",
          },
        },
        typography: { fontFamily: "'Inter', sans-serif" },
      }),
    [isDark],
  );

  if (!isLoaded) return null;

  return (
    <ThemeContext.Provider value={{ themeMode, setThemeMode, isDark }}>
      <MuiThemeProvider theme={muiTheme}>
        <CssBaseline />
        {children}
      </MuiThemeProvider>
    </ThemeContext.Provider>
  );
};

export const useThemeMode = () => {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error("Wrap inside ThemeProvider");
  return ctx;
};

export const withThemeMode = (Component: any) => (props: any) => {
  const theme = useThemeMode();
  return <Component {...props} themeContext={theme} />;
};

function applyThemeVariables(isDark: boolean) {
  const id = "rectify-theme-vars";
  let styleEl = document.getElementById(id) as HTMLStyleElement | null;
  if (!styleEl) {
    styleEl = document.createElement("style");
    styleEl.id = id;
    document.head.appendChild(styleEl);
  }

  const css = `
    ${
      isDark
        ? `
      :root, [data-rectify-theme="dark"] {
        --rectify-bg-primary: #1a1a1a;
        --rectify-bg-secondary: #252525;
        --rectify-bg-tertiary: #333333;
        --rectify-text-primary: #ffffff;
        --rectify-text-secondary: #b3b3b3;
        --rectify-text-link: #6f9be7;
        --rectify-border: #404040;
        --rectify-hover-bg: rgba(255, 255, 255, 0.08);
        --rectify-error: #ef4444;
        --rectify-error-hover: #dc2626;
        --rectify-user-msg-bg: rgba(74, 130, 225, 0.28);
      }`
        : `
      :root, [data-rectify-theme="light"] {
        --rectify-bg-primary: #ffffff;
        --rectify-bg-secondary: #f4f6f8;
        --rectify-bg-tertiary: #e9ecef;
        --rectify-text-primary: #1e293b;
        --rectify-text-secondary: #64748b;
        --rectify-text-link: #4a82e1;
        --rectify-border: #e2e8f0;
        --rectify-hover-bg: rgba(0, 0, 0, 0.04);
        --rectify-error: #ea4335;
        --rectify-error-hover: #c5221f;
        --rectify-user-msg-bg: rgba(111, 155, 231, 0.18);
      }`
    }
    * { -webkit-font-smoothing: antialiased !important; }
  `;

  if (styleEl.textContent !== css) styleEl.textContent = css;
}
