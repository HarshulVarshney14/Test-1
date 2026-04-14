// src/lib/tokenManager.ts
import axios from "axios";

export interface TokenManagerOptions {
  intervalMinutes: number;
  onRefreshFailure?: (err?: any) => void;
  onRefreshSuccess?: (newToken?: string) => void;
}

const API_BASE = process.env.REACT_APP_SERVER || "";
const REFRESH_PATH = "/api10/user/auth/refresh"; // update if your endpoint differs
const STORAGE_TOKEN = "phoenixLoginToken";
const STORAGE_LAST_ACTIVE = "rectifyAILastActiveAt";
const STORAGE_LAST_REFRESH = "rectifyAILastRefreshAt";

let intervalId: NodeJS.Timeout | null = null;
let initialized = false;
let refreshInFlight: Promise<string | null> | null = null;

/* ------------ helpers to read/write localStorage ------------ */
export function getStoredToken(): string | null {
  return localStorage.getItem(STORAGE_TOKEN);
}

/**
 * setStoredToken
 * - token: access token or null (to clear)
 * - stores token and updates last refresh/active timestamps when set
 */
export function setStoredToken(token: string | null): void {
  if (!token) {
    localStorage.removeItem(STORAGE_TOKEN);
    localStorage.removeItem(STORAGE_LAST_REFRESH);
    return;
  }
  localStorage.setItem(STORAGE_TOKEN, token);
  localStorage.setItem(STORAGE_LAST_REFRESH, String(Date.now()));
  localStorage.setItem(STORAGE_LAST_ACTIVE, String(Date.now()));
}

export function clearStoredToken(): void {
  localStorage.removeItem(STORAGE_TOKEN);
  localStorage.removeItem(STORAGE_LAST_REFRESH);
  localStorage.removeItem(STORAGE_LAST_ACTIVE);
}

/* ------------ internal refresh logic ------------ */
async function callRefreshEndpoint(): Promise<{
  access_token?: string;
  expires_in?: number;
}> {
  const token = getStoredToken();
  if (!token) {
    const e: any = new Error("no_token_available");
    e.code = "NO_TOKEN";
    throw e;
  }

  const plain = axios.create({
    baseURL: API_BASE,
    headers: { "Content-Type": "application/json" },
  });

  // If your server expects body data (e.g. email), adjust here.
  const resp = await plain.post(
    REFRESH_PATH,
    { email: localStorage.getItem("LoginEmail") },
    { headers: { Authorization: `Bearer ${token}` } }
  );
  return resp.data;
}

async function doRefresh(opts: TokenManagerOptions): Promise<string> {
  if (refreshInFlight) {
    // single-flight: return in-flight promise
    const result = await refreshInFlight;
    if (result === null) {
      throw new Error("Refresh operation did not return a valid token");
    }
    return result;
  }

  refreshInFlight = (async () => {
    try {
      console.debug("[tokenManager] refresh: calling refresh endpoint");
      const data = await callRefreshEndpoint();
      const newToken = data?.access_token;
      if (!newToken) {
        throw new Error("refresh did not return access_token");
      }
      setStoredToken(newToken);
      opts.onRefreshSuccess && opts.onRefreshSuccess(newToken);
      console.debug("[tokenManager] refresh: success");
      return newToken;
    } catch (err) {
      console.warn(
        "[tokenManager] refresh: failed",
        err && (typeof err === "object" && "message" in err ? err.message : err)
      );
      opts.onRefreshFailure && opts.onRefreshFailure(err);
      throw err;
    } finally {
      refreshInFlight = null;
    }
  })();

  const result = await refreshInFlight;
  if (result === null) {
    throw new Error("Refresh operation did not return a valid token");
  }
  return result;
}

/* ------------ periodic and resume checks ------------ */
function schedulePeriodicRefresh(opts: TokenManagerOptions): void {
  if (intervalId) {
    clearInterval(intervalId);
    intervalId = null;
  }

  const intervalMs = Math.max(1, opts.intervalMinutes) * 60 * 1000;
  intervalId = setInterval(() => {
    if (!getStoredToken()) return;
    // run refresh, swallow errors (handler is called inside doRefresh)
    void doRefresh(opts).catch(() => {});
  }, intervalMs);
}

function handleVisibilityAndFocus(opts: TokenManagerOptions): void {
  const checkAndMaybeRefresh = () => {
    const token = getStoredToken();
    if (!token) return;

    const lastActive = Number(localStorage.getItem(STORAGE_LAST_ACTIVE) || "0");
    const intervalMs = Math.max(1, opts.intervalMinutes) * 60 * 1000;
    const now = Date.now();

    if (!lastActive) {
      localStorage.setItem(STORAGE_LAST_ACTIVE, String(now));
      return;
    }

    if (now - lastActive >= intervalMs) {
      console.debug(
        "[tokenManager] user returned after idle >= interval -> refreshing now"
      );
      void doRefresh(opts).catch(() => {});
    } else {
      localStorage.setItem(STORAGE_LAST_ACTIVE, String(now));
    }
  };

  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible") checkAndMaybeRefresh();
  });

  window.addEventListener("focus", () => checkAndMaybeRefresh());
}

/* ------------ public init / stop ------------ */
/**
 * initTokenManager(options)
 *
 * - intervalMinutes: how often to proactively refresh while token exists
 * - onRefreshFailure: called when refresh fails (e.g. force logout)
 * - onRefreshSuccess: optional hook after refresh succeeds
 *
 * Idempotent: calling multiple times is safe (only first has effect).
 */
export function initTokenManager(
  userOpts?: Partial<TokenManagerOptions>
): void {
  if (initialized) {
    console.debug("[tokenManager] already initialized");
    return;
  }
  initialized = true;

  const opts: TokenManagerOptions = {
    intervalMinutes: 30,
    onRefreshFailure: (err?: any) => {
      console.warn(
        "[tokenManager] default onRefreshFailure - clearing token",
        err
      );
      clearStoredToken();
      localStorage.setItem("isNewUser", JSON.stringify(true));
    },
    onRefreshSuccess: () => {},
    ...(userOpts || {}),
  };

  schedulePeriodicRefresh(opts);
  handleVisibilityAndFocus(opts);

  // If token exists but last refresh missing, set last refresh/active to now (defensive)
  if (getStoredToken() && !localStorage.getItem(STORAGE_LAST_REFRESH)) {
    const now = Date.now();
    localStorage.setItem(STORAGE_LAST_REFRESH, String(now));
    localStorage.setItem(STORAGE_LAST_ACTIVE, String(now));
  }

  console.debug(
    "[tokenManager] initialized with intervalMinutes:",
    opts.intervalMinutes
  );
}

/** stop timers & best-effort cleanup */
export function stopTokenManager(): void {
  if (!initialized) return;
  initialized = false;
  if (intervalId) {
    clearInterval(intervalId);
    intervalId = null;
  }
  // note: event listeners are not removed to keep implementation simple
  console.debug("[tokenManager] stopped");
}
