// src/lib/apiClient.ts
import axios, { AxiosInstance, AxiosRequestConfig, AxiosResponse,InternalAxiosRequestConfig } from "axios";

const API_BASE = process.env.REACT_APP_SERVER || "";
const REFRESH_PATH = "/api10/user/auth/refresh";
const REFRESH_FULL_URL = `${API_BASE}${REFRESH_PATH}`;

function getStoredToken(): string | null {
  const token = localStorage.getItem("phoenixLoginToken");
  if (!token || token === "null") return null;
  return token;
}
function setStoredToken(token: string | null): void {
  if (token) localStorage.setItem("phoenixLoginToken", token);
  else localStorage.removeItem("phoenixLoginToken");
}

const api: AxiosInstance = axios.create({
  baseURL: API_BASE,
  headers: { "Content-Type": "application/json" },
});

// queue for requests while refreshing
let isRefreshing = false;
let subscribers: Array<(token: string) => void> = [];

function subscribe(cb: (token: string) => void) {
  subscribers.push(cb);
}
function onRefreshed(token: string) {
  subscribers.forEach((cb) => cb(token));
  subscribers = [];
}

/**
 * Performs refresh. Throws if refresh can't proceed or fails.
 * - If there's no stored token, throws { code: "NO_TOKEN" }.
 */
async function refreshAccessToken(): Promise<string> {
  const currentToken = getStoredToken();
  if (!currentToken) {
    const e: any = new Error("No token available for refresh.");
    e.code = "NO_TOKEN";
    throw e;
  }

  try {
    // use plain axios to avoid interceptors
    const plain = axios.create({
      baseURL: API_BASE,
      headers: { "Content-Type": "application/json" },
    });
    const resp = await plain.post(REFRESH_PATH, {
      email: localStorage.getItem("LoginEmail"),
    });
    const newToken = resp.data?.access_token;
    if (!newToken) {
      const e: any = new Error(
        "Refresh succeeded but no access_token returned"
      );
      e.code = "NO_NEW_TOKEN";
      throw e;
    }
    setStoredToken(newToken);
    return newToken;
  } catch (err: any) {
    // bubble up error (inspect err.response on caller side if you want)
    console.error(
      "refreshAccessToken error:",
      err.response?.data || err.message || err
    );
    throw err;
  }
}

/**
 * Initialize interceptors. Must be called once at app startup with a failure handler.
 */
export function initApiClient(onRefreshFailure: () => void) {
  // request interceptor - attach token if present
  api.interceptors.request.use(
    (config: InternalAxiosRequestConfig) => {
      const token = getStoredToken();
  
      if (token) {
        config.headers.set("Authorization", `Bearer ${token}`);
      }
  
      return config;
    }
  );

  // response interceptor - handle 401 by attempting refresh once
  api.interceptors.response.use(
    (resp) => resp,
    async (error) => {
      const originalRequest = error.config as AxiosRequestConfig & {
        _retry?: boolean;
      };

      // if no originalRequest, just reject
      if (!originalRequest) return Promise.reject(error);

      // Don't try to refresh if this was the refresh request itself
      const isRefreshRequest =
        (originalRequest.url &&
          `${originalRequest.baseURL || ""}${originalRequest.url}` ===
            REFRESH_FULL_URL) ||
        originalRequest.url === REFRESH_PATH;

      if (isRefreshRequest) {
        // refresh endpoint failed -> force re-login (we still want interactive behavior for the refresh itself)
        onRefreshFailure();
        return Promise.reject(error);
      }

      const status = error?.response?.status;

      // Helper: check if original request explicitly allowed interactive login
      const headersAny = (originalRequest.headers || {}) as any;
      const allowInteractive =
        headersAny["X-Allow-Interactive-Login"] === "true" ||
        headersAny["X-Allow-Interactive-Login"] === "1";

      // Only handle 401 and only once per request
      if (status === 401 && !originalRequest._retry) {
        originalRequest._retry = true;

        // If no token at all, do not attempt refresh; go straight to failure handler
        const currentToken = getStoredToken();
        if (!currentToken) {
          // Only call interactive failure handler if request explicitly allowed it
          if (allowInteractive) onRefreshFailure();
          return Promise.reject(error);
        }

        // If already refreshing, queue this request until it completes
        if (isRefreshing) {
          return new Promise((resolve, reject) => {
            subscribe((token: string) => {
              originalRequest.headers = {
                ...(originalRequest.headers || {}),
                Authorization: `Bearer ${token}`,
              };
              resolve(api(originalRequest));
            });
          });
        }

        // otherwise, start refresh
        isRefreshing = true;
        try {
          const newToken = await refreshAccessToken();
          onRefreshed(newToken);
          isRefreshing = false;

          // retry the original request with new token
          originalRequest.headers = {
            ...(originalRequest.headers || {}),
            Authorization: `Bearer ${newToken}`,
          };
          return api(originalRequest);
        } catch (refreshErr) {
          isRefreshing = false;
          subscribers = []; // clear queue
          // Only call interactive failure handler if original request allowed it.
          if (allowInteractive) {
            onRefreshFailure();
          }
          return Promise.reject(refreshErr);
        }
      }

      // Not a 401 or already retried: reject as usual
      return Promise.reject(error);
    }
  );
}

export default api;
