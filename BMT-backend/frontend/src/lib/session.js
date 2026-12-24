/**
 * Token storage.
 *
 * The gateway accepts either an httpOnly cookie or a Bearer token. Tokens are kept
 * in localStorage so sessions survive deployments where cookies are blocked
 * (cross-site proxies, plain-HTTP hosts). Everything touching storage lives here,
 * so moving to cookie-only sessions later is a one-file change.
 */
const ACCESS_KEY = 'bmt_access_token';
const REFRESH_KEY = 'bmt_refresh_token';
const LEGACY_KEYS = ['bmt_auth_user'];

const listeners = new Set();

export const session = {
  getAccessToken: () => localStorage.getItem(ACCESS_KEY),
  getRefreshToken: () => localStorage.getItem(REFRESH_KEY),
  hasSession: () => Boolean(localStorage.getItem(ACCESS_KEY) || localStorage.getItem(REFRESH_KEY)),

  save({ accessToken, refreshToken }) {
    if (accessToken) localStorage.setItem(ACCESS_KEY, accessToken);
    if (refreshToken) localStorage.setItem(REFRESH_KEY, refreshToken);
  },

  /** Clear tokens and notify subscribers (e.g. to reset cached user data). */
  clear() {
    [ACCESS_KEY, REFRESH_KEY, ...LEGACY_KEYS].forEach((key) => localStorage.removeItem(key));
    listeners.forEach((listener) => listener());
  },

  onClear(listener) {
    listeners.add(listener);
    return () => listeners.delete(listener);
  },
};

// Sign out of every tab when one tab signs out.
window.addEventListener('storage', (event) => {
  if (event.key === ACCESS_KEY && event.newValue === null) listeners.forEach((listener) => listener());
});
