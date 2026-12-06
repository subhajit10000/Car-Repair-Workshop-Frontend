import axios from "axios";
import {
  getAccessToken,
  getRefreshToken,
  setTokens,
  clearAuth,
} from "../utils/storage.js";
import { API_URL } from "../config/env.js";

// Matches backend/app.js: App.use("/api/v1/auth", authRouter)
const BASE_URL = API_URL;
const API_BASE = `${BASE_URL}/api/v1`;

const axiosInstance = axios.create({
  baseURL: API_BASE,
  withCredentials: true,
  headers: { "Content-Type": "application/json" },
});

// LoginForm/RegisterForm store the access token in localStorage/sessionStorage
// (see utils/storage.js). Attach it as a Bearer token so protected routes
// (booking, profile, chat, etc.) authenticate — the backend's authMiddleware
// accepts either this header or an accessToken cookie.
axiosInstance.interceptors.request.use((config) => {
  const token = getAccessToken();

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

// ---------------------------------------------------------------------------
// Silent token refresh.
//
// Access tokens only live 15 minutes. Without this, every request (including
// the chat screens' 8-second polling) starts returning 401 after that and the
// chat just "stops working". On a 401 we exchange the refresh token for a new
// access token ONCE (shared by all requests that failed at the same moment),
// then replay the failed request. If refreshing fails the session is really
// over, so we clear it and send the user to /login.
// ---------------------------------------------------------------------------
const AUTH_PATHS = ["/auth/login", "/auth/register", "/auth/refresh", "/auth/verify", "/auth/resend", "/auth/forgot", "/auth/reset", "/auth/send-otp"];

let refreshPromise = null;

const refreshSession = () => {
  if (!refreshPromise) {
    // Plain axios (not axiosInstance) so this call can't trigger the interceptor again.
    refreshPromise = axios
      .post(
        `${API_BASE}/auth/refresh`,
        { refreshToken: getRefreshToken() },
        { withCredentials: true },
      )
      .then((res) => {
        const { accessToken, refreshToken } = res.data?.data || {};
        if (!accessToken) throw new Error("No access token returned");
        setTokens(accessToken, refreshToken);
        return accessToken;
      })
      .finally(() => {
        refreshPromise = null;
      });
  }
  return refreshPromise;
};

const toFriendlyError = (err) => {
  const data = err.response?.data;
  const message =
    data?.errors?.[0]?.message ||
    data?.message ||
    (err.response ? "Something went wrong. Please try again." : "Cannot reach the server. Check your connection and try again.");
  const friendly = new Error(message);
  // Keep the details callers like `error.response?.data?.message` rely on.
  friendly.response = err.response;
  friendly.status = err.response?.status;
  return friendly;
};

// Backend sends errors as { success, message } or { errors: [{ message }] }
// (see backend/middlewares/validation.middleware.js) — normalize both here
// so every caller can just do `catch (err) { setError(err.message) }`.
axiosInstance.interceptors.response.use(
  (res) => res,
  async (err) => {
    const original = err.config;
    const status = err.response?.status;
    const isAuthCall = AUTH_PATHS.some((p) => original?.url?.includes(p));

    if (status === 401 && original && !original._retried && !isAuthCall && getAccessToken()) {
      original._retried = true;
      try {
        const newToken = await refreshSession();
        original.headers.Authorization = `Bearer ${newToken}`;
        return await axiosInstance(original);
      } catch (refreshErr) {
        // Only end the session when the refresh itself was rejected; a network
        // blip during refresh shouldn't log the user out.
        if (refreshErr.response?.status === 401 || refreshErr.response?.status === 403 || refreshErr.response?.status === 404) {
          clearAuth();
          if (window.location.pathname !== "/login") {
            window.location.assign("/login");
          }
        }
        return Promise.reject(toFriendlyError(refreshErr.response ? refreshErr : err));
      }
    }

    return Promise.reject(toFriendlyError(err));
  }
);

export default axiosInstance;
