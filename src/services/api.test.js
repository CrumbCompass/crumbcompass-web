import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import apiClient, { OUR_SIDE, TOO_SLOW, UNREACHABLE, isTimeout } from './api';

// The client reads tokens from localStorage; Vitest runs in Node, which has none.
beforeEach(() => {
  vi.stubGlobal('localStorage', { getItem: () => null, setItem: () => {}, removeItem: () => {} });
  vi.spyOn(console, 'error').mockImplementation(() => {});
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('ApiClient errors', () => {
  it('turns a timeout (read-only DOMException) into a readable error', async () => {
    // A timed-out fetch rejects with a DOMException, whose message can't be set.
    vi.stubGlobal('fetch', () => Promise.reject(new DOMException('The operation was aborted.', 'AbortError')));

    const error = await apiClient.get('/bakeries').catch((e) => e);

    expect(error).toBeInstanceOf(Error);
    expect(error.message).toBe(TOO_SLOW);
    expect(isTimeout(error)).toBe(true);
    expect(error.temporary).toBe(true);
    expect(error.cause).toBeInstanceOf(DOMException);
  });

  // Chrome, Firefox and Safari
  it.each(['Failed to fetch', 'NetworkError when attempting to fetch resource.', 'Load failed'])('explains a network failure (%s)', async (words) => {
    vi.stubGlobal('fetch', () => Promise.reject(new TypeError(words)));

    const error = await apiClient.get('/products').catch((e) => e);

    expect(error.message).toBe(UNREACHABLE);
    expect(isTimeout(error)).toBe(false);
  });

  const answer = (body, init) => vi.stubGlobal('fetch', async () => new Response(body, init));
  const json = { 'content-type': 'application/json' };

  it("never shows a server's error page or crash details", async () => {
    answer('<html><h1>502 Bad Gateway</h1></html>', { status: 502 });
    expect(await apiClient.get('/a').catch((e) => e)).toMatchObject({ message: OUR_SIDE, status: 502, temporary: true });

    answer('{"detail":"Internal Server Error"}', { status: 500, headers: json });
    expect((await apiClient.get('/b').catch((e) => e)).message).toBe(OUR_SIDE);

    answer('<html>signed out of the proxy</html>', { headers: json });
    expect((await apiClient.get('/c').catch((e) => e)).message).toBe(OUR_SIDE);

    answer('<html>not here</html>', { status: 404 });
    expect((await apiClient.get('/d').catch((e) => e)).message).not.toContain('<');
  });

  it("shows what the API says about the visitor's own input", async () => {
    answer('{"detail":"Username already taken"}', { status: 409, headers: json });
    expect(await apiClient.get('/a').catch((e) => e)).toMatchObject({ message: 'Username already taken', temporary: false });
  });

  it('says how long to wait after too many tries', async () => {
    answer('{}', { status: 429, headers: { ...json, 'retry-after': '100' } });
    expect((await apiClient.get('/a').catch((e) => e)).message).toBe('That was too many tries. Wait 2 minutes and try again.');
    answer('{}', { status: 429, headers: json });
    expect((await apiClient.get('/a').catch((e) => e)).message).toBe('That was too many tries. Wait a while and try again.');
  });
});

describe('ApiClient cache', () => {
  it('does not keep an answer that was asked for before the cache was cleared', async () => {
    const answers = [];
    const fetch = vi.fn(() => new Promise((resolve) => {
      answers.push((body) => resolve(new Response(JSON.stringify(body), { headers: { 'content-type': 'application/json' } })));
    }));
    vi.stubGlobal('fetch', fetch);

    const old = apiClient.get('/bakeries/');
    apiClient.clearCache();
    answers[0](['old score']);
    await old;

    const fresh = apiClient.get('/bakeries/');
    expect(fetch).toHaveBeenCalledTimes(2);
    answers[1](['new score']);
    expect(await fresh).toEqual(['new score']);
    expect(await apiClient.get('/bakeries/')).toEqual(['new score']);
    expect(fetch).toHaveBeenCalledTimes(2);
  });
});

describe('ApiClient answers', () => {
  it('takes the empty answer to a delete as success', async () => {
    vi.stubGlobal('fetch', async () => new Response(null, { status: 204, headers: { 'content-type': 'application/json' } }));

    expect(await apiClient.delete('/reviews/bakery/1')).toBeNull();
  });
});

describe('ApiClient login', () => {
  const setup = (refresh) => {
    const store = { access_token: 'old', refresh_token: 'renew' };
    vi.stubGlobal('localStorage', {
      getItem: (key) => store[key] ?? null,
      setItem: (key, value) => { store[key] = value; },
      removeItem: (key) => { delete store[key]; },
    });
    const location = { href: '/profile' };
    vi.stubGlobal('window', { location });
    vi.stubGlobal('fetch', async (url) => (url.includes('/auth/refresh') ? refresh() : new Response('{}', { status: 401 })));
    return { store, location };
  };

  it('keeps the login when renewing it gets no answer', async () => {
    const { store, location } = setup(() => { throw new TypeError('Failed to fetch'); });
    const error = await apiClient.get('/users/1').catch((e) => e);
    expect(error.message).toBe(UNREACHABLE);
    expect(store.access_token).toBe('old');
    expect(location.href).toBe('/profile');
  });

  it('says so when the login has ended', async () => {
    const { store, location } = setup(() => new Response('{}', { status: 401 }));
    await apiClient.get('/users/1').catch((e) => e);
    expect(store).toEqual({});
    expect(location.href).toBe('/login?session=ended');
  });
});

describe('ApiClient waiting', () => {
  it('tells when a request takes long, and when it is over', async () => {
    vi.useFakeTimers();
    let finish;
    vi.stubGlobal('fetch', () => new Promise((resolve) => { finish = resolve; }));
    const listener = vi.fn();
    const stop = apiClient.onSlowChange(listener);

    const request = apiClient.get('/users/1');
    vi.advanceTimersByTime(5900);
    expect(apiClient.isSlow()).toBe(false);
    vi.advanceTimersByTime(200);
    expect(apiClient.isSlow()).toBe(true);
    finish(new Response(null, { status: 204 }));
    await request;
    expect(apiClient.isSlow()).toBe(false);
    expect(listener).toHaveBeenCalledTimes(2);

    stop();
    vi.useRealTimers();
  });
});
