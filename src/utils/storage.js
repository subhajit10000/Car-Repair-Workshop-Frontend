// Shared helpers around the auth data that LoginForm / RegisterForm already
// write to localStorage (when "remember me" is checked) or sessionStorage.
// Centralizing this here so every page/service reads the same keys the same way.

const ACCESS_TOKEN_KEY = "accessToken";
const USER_KEY = "user";
const REFRESH_TOKEN_KEY = "refreshToken";

const getAccessToken = () =>
  localStorage.getItem(ACCESS_TOKEN_KEY) ||
  sessionStorage.getItem(ACCESS_TOKEN_KEY) ||
  null;

const getCurrentUser = () => {
  const raw = localStorage.getItem(USER_KEY) || sessionStorage.getItem(USER_KEY);

  if (!raw) return null;

  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
};

const getRefreshToken = () =>
  localStorage.getItem(REFRESH_TOKEN_KEY) ||
  sessionStorage.getItem(REFRESH_TOKEN_KEY) ||
  null;

// Which storage currently holds the session ("remember me" => localStorage).
const activeStore = () =>
  localStorage.getItem(ACCESS_TOKEN_KEY) ? localStorage : sessionStorage;

// Replace the tokens in place after a silent refresh, keeping the session in
// the same storage it was already in.
const setTokens = (accessToken, refreshToken) => {
  const store = activeStore();
  if (accessToken) store.setItem(ACCESS_TOKEN_KEY, accessToken);
  if (refreshToken) store.setItem(REFRESH_TOKEN_KEY, refreshToken);
};

const isAuthenticated = () => Boolean(getAccessToken());

const clearAuth = () => {
  [localStorage, sessionStorage].forEach((store) => {
    store.removeItem(ACCESS_TOKEN_KEY);
    store.removeItem(USER_KEY);
    store.removeItem(REFRESH_TOKEN_KEY);
  });
};

// Writes a fresh login/register session. Always clears BOTH storages first:
// getAccessToken() above checks localStorage before sessionStorage, so a
// leftover token from an earlier "remember me" session (e.g. an account
// that's since been deleted, or a database that's been reseeded) would
// otherwise keep being used even after a brand new, valid login — which is
// exactly what causes a confusing "User not found" error on a later request.
const setAuthSession = (accessToken, user, persist = false, refreshToken) => {
  // Callers that only update the cached user (e.g. Profile) don't pass a
  // refresh token — keep the one we already had instead of dropping it.
  const keptRefreshToken = refreshToken ?? getRefreshToken();
  clearAuth();

  const store = persist ? localStorage : sessionStorage;

  if (accessToken) {
    store.setItem(ACCESS_TOKEN_KEY, accessToken);
  }

  if (user) {
    store.setItem(USER_KEY, JSON.stringify(user));
  }

  if (keptRefreshToken) {
    store.setItem(REFRESH_TOKEN_KEY, keptRefreshToken);
  }
};

export {
  getAccessToken,
  getRefreshToken,
  setTokens,
  getCurrentUser,
  isAuthenticated,
  clearAuth,
  setAuthSession,
};
