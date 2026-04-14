import { encryptData, decryptData } from "./encryption";

//For tooltip Text:Click here to login
export const BoxStyles = {
  position: "relative",
  backgroundColor: "#4a82e1",
  borderRadius: "8px",
  padding: "12px 16px",
  fontSize: "1rem",
  fontWeight: "bold",
  color: "var(--rectify-text-primary, #fff)",
  width: "180px",
  cursor: "pointer",
  textAlign: "center",
};

export const SvgStyle = {
  position: "relative",
  transform: "rotate(180deg)",
  transformOrigin: "top left",
};

// snackbarUtils: used to place snackbar at the top
export function getOrCreateSnackbarContainer(): HTMLDivElement {
  let snackbarContainer = document.getElementById(
    "phoenix-snackbar-container"
  ) as HTMLDivElement;

  if (!snackbarContainer) {
    snackbarContainer = document.createElement("div");
    snackbarContainer.id = "phoenix-snackbar-container";
    snackbarContainer.style.position = "fixed";
    snackbarContainer.style.zIndex = "999999";
    snackbarContainer.style.pointerEvents = "none";
    snackbarContainer.style.marginTop = "0px";
    document.body.appendChild(snackbarContainer);
  }

  return snackbarContainer;
}

export function isGrammarCheckEnabled(): boolean {
  return localStorage.getItem("grammarCheckEnabled") === "true";
}

export function isTranslateEnabled(): boolean {
  return localStorage.getItem("translateEnabled") === "true";
}

export function saveToLocalStorage(key: string, value: string): void {
  try {
    localStorage.setItem(key, value);
  } catch (e) {
    console.warn("Failed to save to localStorage", e);
  }
}

export function getFromLocalStorage(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch (e) {
    console.warn("Failed to get from localStorage", e);
    // localStorage.removeItem(key);
    return null;
  }
}

export function saveToLocalStorageEncrypted(key: string, value: string): void {
  try {
    const encryptedValue = encryptData(value);
    if (encryptedValue) localStorage.setItem(key, encryptedValue);
  } catch (e) {
    console.warn("Failed to save to localStorage", e);
  }
}

export function getFromLocalStorageEncrypted(key: string): string | null {
  try {
    const encryptedValue = localStorage.getItem(key);
    if (!encryptedValue) return null;

    const decrypted = decryptData(encryptedValue);

    if (!decrypted) {
      console.warn(`Invalid encrypted data for key: ${key}, clearing...`);
      localStorage.removeItem(key);
      return null;
    }

    return decrypted;
  } catch (e) {
    console.warn("Failed to get from localStorage", e);
    localStorage.removeItem(key);
    return null;
  }
}
export function removeFromLocalStorage(key: string): void {
  try {
    localStorage.removeItem(key);
  } catch (e) {
    console.warn("Failed to remove from localStorage", e);
  }
}

export const extractErrorMessage = (data: any) => {
  if (!data) return "Something went wrong!";
  let msg = data.uiMessage || data.message || "Something went wrong!";
  if (typeof msg === "string") {
    const trimmed = msg.trim(); // Only attempt JSON parsing if it looks like JSON
    if (trimmed.startsWith("{") || trimmed.startsWith("[")) {
      try {
        const parsed = JSON.parse(trimmed);
        if (parsed?.error) {
          msg = parsed.error;
        }
      } catch (e) {
        console.error("JSON parse failed:", e);
      }
    }
  } else if (msg?.error) {
    msg = msg.error;
  }
  return msg;
};
const RTL_LANGUAGES = new Set([
  "arabic",
  "hebrew",
  "urdu",
  "persian",
  "sindhi",
  "pashto",
  "kashmiri",
  "kurdish",
  "uyghur",
  "dhivehi",
]);
export const isRTL = (lang: string) => {
  if (!lang) return false;
  return RTL_LANGUAGES.has(lang.trim().toLowerCase());
};
export const isRTLText = (text) => {
  const rtlRegex = /[\u0591-\u07FF\uFB1D-\uFDFD\uFE70-\uFEFC]/;
  return rtlRegex.test(text);
};
