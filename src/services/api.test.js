import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import apiClient from './api';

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
    expect(error.message).toBe('Request timeout or manually aborted');
    expect(error.name).toBe('AbortError');
    expect(error.cause).toBeInstanceOf(DOMException);
  });

  it('explains a network failure', async () => {
    vi.stubGlobal('fetch', () => Promise.reject(new TypeError('Failed to fetch')));

    const error = await apiClient.get('/products').catch((e) => e);

    expect(error.message).toBe('Network or CORS error. Please verify the server is running.');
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
