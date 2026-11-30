import axios from "axios";

import { API_BASE_URL } from "@/shared/config/api";

const requester = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: false,
});

const getAccessToken = () => localStorage.getItem("access_token");

export const setAccessToken = (token: string | null) => {
  if (token) localStorage.setItem("access_token", token);
  else localStorage.removeItem("access_token");
};

const getRefreshToken = () => localStorage.getItem("refresh_token");

export const setRefreshToken = (token: string | null) => {
  if (token) localStorage.setItem("refresh_token", token);
  else localStorage.removeItem("refresh_token");
};

// Plain axios instance (no interceptors) for refresh token calls
const plain = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: false,
});

let isRefreshing = false;
let refreshSubscribers: Array<(token: string | null) => void> = [];

function subscribeTokenRefresh(cb: (token: string | null) => void) {
  refreshSubscribers.push(cb);
}

/** Resolves (token) or rejects (null) every request queued during a refresh. */
function onRefreshed(token: string | null) {
  refreshSubscribers.forEach((cb) => cb(token));
  refreshSubscribers = [];
}

const AUTH_ROUTE = "/auth";

/** Session is dead: wipe it and send the user to the login page once. */
function forceLogout() {
  setAccessToken(null);
  setRefreshToken(null);
  localStorage.removeItem("user_role");

  const publicPaths = ["/", AUTH_ROUTE];

  if (!publicPaths.includes(window.location.pathname)) {
    window.location.href = AUTH_ROUTE;
  }
}

requester.interceptors.request.use((config) => {
  const token = getAccessToken();

  if (token) {
    (config.headers as any).Authorization = `Bearer ${token}`;
  }

  return config;
});

requester.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error?.config;

    if (!originalRequest) return Promise.reject(error);

    const status = error?.response?.status;

    // If 401 and we haven't already retried this request
    if (status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      // Prevent multiple refresh calls
      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          subscribeTokenRefresh((newToken) => {
            if (!newToken) return reject(error);
            // retry the original request with new token
            (originalRequest.headers as any).Authorization =
              `Bearer ${newToken}`;
            resolve(requester(originalRequest));
          });
        });
      }

      const refresh = getRefreshToken();

      if (!refresh) {
        // No refresh token — nothing to retry with.
        forceLogout();

        return Promise.reject(error);
      }

      isRefreshing = true;

      try {
        const refreshResp = await plain.post(`/accounts/refresh/`, {
          refresh,
        });

        const newAccess: string | null =
          refreshResp?.data?.access ?? refreshResp?.data?.token ?? null;
        const newRefresh: string | null = refreshResp?.data?.refresh ?? null;

        if (!newAccess) throw new Error("Refresh response has no access token");

        setAccessToken(newAccess);
        if (newRefresh) setRefreshToken(newRefresh);

        isRefreshing = false;
        onRefreshed(newAccess);

        (originalRequest.headers as any).Authorization = `Bearer ${newAccess}`;

        return requester(originalRequest);
      } catch (refreshError) {
        isRefreshing = false;
        // Reject everything that was waiting for the refresh — otherwise
        // those requests hang forever and their spinners never stop.
        onRefreshed(null);
        forceLogout();

        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  },
);

export { requester };

/**
 * Axios instance without auth interceptors — for public endpoints
 * (landing forms etc.) where we must NOT send a Bearer token even if
 * a staff session happens to be open in another tab.
 */
export { plain as publicRequester };

export { getAccessToken, getRefreshToken };
