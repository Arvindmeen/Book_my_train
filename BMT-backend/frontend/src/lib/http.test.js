import { beforeEach, describe, expect, it, vi } from 'vitest';
import { jsonResponse } from '@/test/render';
import { ApiError, api } from './http';
import { session } from './session';

const fetchMock = vi.fn();
const lastUrl = () => new URL(fetchMock.mock.calls.at(-1)[0]);
const lastInit = () => fetchMock.mock.calls.at(-1)[1];

beforeEach(() => {
  fetchMock.mockReset();
  vi.stubGlobal('fetch', fetchMock);
});

describe('api', () => {
  it('sends JSON with the access token and query params (skipping empty ones)', async () => {
    session.save({ accessToken: 'tok', refreshToken: 'ref' });
    fetchMock.mockResolvedValue(jsonResponse(200, { ok: true }));

    await expect(api.post('/bookings/bookings', { a: 1 }, { params: { page: 2, status: undefined, q: null } })).resolves.toEqual({ ok: true });

    expect(lastUrl().pathname).toBe('/api/bookings/bookings');
    expect(lastUrl().search).toBe('?page=2');
    expect(lastInit()).toMatchObject({ method: 'POST', body: '{"a":1}', credentials: 'include' });
    expect(lastInit().headers).toMatchObject({ Authorization: 'Bearer tok', 'Content-Type': 'application/json' });
  });

  it('uses the server message for client errors, a friendly one for server errors', async () => {
    fetchMock.mockResolvedValueOnce(jsonResponse(409, { message: 'Seat already taken', code: 'SEAT_TAKEN' }));
    await expect(api.get('/x')).rejects.toMatchObject({ status: 409, message: 'Seat already taken', code: 'SEAT_TAKEN' });

    fetchMock.mockResolvedValueOnce(jsonResponse(503, { message: 'upstream connect error' }));
    await expect(api.get('/x')).rejects.toMatchObject({ status: 503, message: expect.stringMatching(/can't reach our servers/) });

    fetchMock.mockResolvedValueOnce(jsonResponse(404, null));
    await expect(api.get('/x')).rejects.toMatchObject({ message: "We couldn't find what you were looking for." });
  });

  it('reports network failures as an ApiError without a status', async () => {
    fetchMock.mockRejectedValueOnce(new TypeError('Failed to fetch'));
    const error = await api.get('/x').catch((e) => e);
    expect(error).toBeInstanceOf(ApiError);
    expect(error.isNetwork).toBe(true);
  });

  it('lets a cancelled request reject as an abort, not an API error', async () => {
    fetchMock.mockImplementation(
      (_url, { signal }) => new Promise((_, reject) => signal.addEventListener('abort', () => reject(new DOMException('Aborted', 'AbortError')))),
    );
    const controller = new AbortController();
    const pending = api.get('/x', { signal: controller.signal });
    controller.abort();
    const error = await pending.catch((e) => e);
    expect(error.name).toBe('AbortError');
    expect(error).not.toBeInstanceOf(ApiError);
  });
});

describe('token refresh', () => {
  it('refreshes once for concurrent 401s, then retries each request', async () => {
    session.save({ accessToken: 'expired', refreshToken: 'ref' });
    fetchMock.mockImplementation(async (url, init) => {
      const path = new URL(url).pathname;
      if (path.endsWith('/users/auth/refresh')) return jsonResponse(200, { accessToken: 'fresh', refreshToken: 'ref2' });
      return init.headers.Authorization === 'Bearer fresh' ? jsonResponse(200, { path }) : jsonResponse(401, { message: 'expired' });
    });

    const results = await Promise.all([api.get('/a'), api.get('/b'), api.get('/c')]);

    expect(results.map((r) => r.path)).toEqual(['/api/a', '/api/b', '/api/c']);
    const refreshCalls = fetchMock.mock.calls.filter(([url]) => String(url).includes('/users/auth/refresh'));
    expect(refreshCalls).toHaveLength(1);
    expect(JSON.parse(refreshCalls[0][1].body)).toEqual({ refreshToken: 'ref' });
    expect(session.getAccessToken()).toBe('fresh');
  });

  it('signs out when the refresh token is rejected', async () => {
    session.save({ accessToken: 'expired', refreshToken: 'revoked' });
    fetchMock.mockResolvedValue(jsonResponse(401, { message: 'nope' }));

    await expect(api.get('/a')).rejects.toMatchObject({ status: 401, code: 'SESSION_EXPIRED' });
    expect(session.hasSession()).toBe(false);
  });

  it('never tries to refresh for the auth endpoints themselves', async () => {
    session.save({ accessToken: 'x', refreshToken: 'y' });
    fetchMock.mockResolvedValue(jsonResponse(401, { message: 'Wrong password' }));

    await expect(api.post('/users/auth/login', {})).rejects.toMatchObject({ message: 'Wrong password' });
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });
});
