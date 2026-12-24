import { env } from './env';
import { session } from './session';

/** Error type every API call rejects with: always has a human-readable message. */
export class ApiError extends Error {
  constructor(message, { status, code, data } = {}) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
    this.data = data;
  }

  get isNetwork() {
    return !this.status;
  }
}

const FALLBACK_MESSAGES = {
  400: 'Something in the request was not right. Please check and try again.',
  401: 'Please sign in to continue.',
  403: "You don't have access to this.",
  404: "We couldn't find what you were looking for.",
  409: 'This already exists.',
  429: 'Too many attempts. Please wait a minute and try again.',
};

const UNAVAILABLE = "We can't reach our servers right now. Please try again in a moment.";
const TIMEOUT_MS = 20_000;

function toApiError(status, data) {
  const serverMessage = typeof data?.message === 'string' ? data.message : null;
  const message =
    status >= 500 ? UNAVAILABLE : serverMessage || FALLBACK_MESSAGES[status] || 'Something went wrong. Please try again.';
  return new ApiError(message, { status, code: data?.error ?? data?.code, data });
}

/** `?a=1&b=2` from an object; `undefined` and `null` are left out. */
function buildUrl(path, params) {
  const url = new URL(`${env.apiBaseUrl}${path}`, window.location.origin);
  Object.entries(params ?? {}).forEach(([key, value]) => {
    if (value !== undefined && value !== null) url.searchParams.append(key, String(value));
  });
  return url;
}

/** The caller's AbortSignal (React Query cancels stale requests) combined with a timeout. */
function withTimeout(signal, ms) {
  const controller = new AbortController();
  const abort = () => controller.abort(signal.reason);
  const timer = setTimeout(() => controller.abort(new DOMException('Request timed out', 'TimeoutError')), ms);
  if (signal?.aborted) abort();
  signal?.addEventListener('abort', abort, { once: true });
  return {
    signal: controller.signal,
    done: () => {
      clearTimeout(timer);
      signal?.removeEventListener('abort', abort);
    },
  };
}

async function readBody(response) {
  const text = await response.text();
  if (!text) return null;
  try {
    return JSON.parse(text);
  } catch {
    return { message: text };
  }
}

async function request(method, path, { body, params, signal, timeout = TIMEOUT_MS } = {}) {
  const headers = { Accept: 'application/json' };
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  const token = session.getAccessToken();
  if (token) headers.Authorization = `Bearer ${token}`;

  const timer = withTimeout(signal, timeout);
  try {
    const response = await fetch(buildUrl(path, params), {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
      credentials: 'include',
      signal: timer.signal,
    });
    return { status: response.status, ok: response.ok, data: await readBody(response) };
  } catch (error) {
    // A cancelled query is not an API failure: let React Query see the abort as-is.
    if (signal?.aborted) throw error;
    throw new ApiError(UNAVAILABLE); // offline, DNS, CORS or timeout
  } finally {
    timer.done();
  }
}

// ---- Access-token refresh -------------------------------------------------
// A single in-flight refresh is shared by every request that hit a 401 meanwhile.
let refreshing = null;

function refreshTokens() {
  refreshing ??= request('POST', '/users/auth/refresh', { body: { refreshToken: session.getRefreshToken() }, timeout: 15_000 })
    .then(({ ok, status, data }) => {
      if (!ok) throw toApiError(status, data);
      session.save({ accessToken: data.accessToken, refreshToken: data.refreshToken });
    })
    .finally(() => {
      refreshing = null;
    });
  return refreshing;
}

const isAuthEndpoint = (path) => path.includes('/users/auth/');

async function call(method, path, options = {}) {
  let res = await request(method, path, options);
  if (res.status === 401 && !isAuthEndpoint(path) && session.hasSession()) {
    try {
      await refreshTokens();
    } catch {
      session.clear();
      throw new ApiError('Your session has expired. Please sign in again.', { status: 401, code: 'SESSION_EXPIRED' });
    }
    res = await request(method, path, options);
  }
  if (!res.ok) throw toApiError(res.status, res.data);
  return res.data;
}

/** JSON API helpers. Resolve with the response body; reject with ApiError. */
export const api = {
  get: (path, { params, signal } = {}) => call('GET', path, { params, signal }),
  post: (path, body, { params, signal } = {}) => call('POST', path, { body, params, signal }),
  put: (path, body, { params, signal } = {}) => call('PUT', path, { body, params, signal }),
  delete: (path, { params, signal } = {}) => call('DELETE', path, { params, signal }),
};
