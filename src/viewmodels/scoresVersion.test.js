import { expect, test, vi } from 'vitest';
import apiClient from '../services/api';
import { keepReady, scoresChanged } from './scoresVersion';

vi.mock('../services/api', () => ({ default: { clearCache: vi.fn() } }));

test('a change empties the cache, so the reload gets new scores', () => {
  scoresChanged();
  expect(apiClient.clearCache).toHaveBeenCalledOnce();
});

test('a failed background reload keeps the loaded page', () => {
  const page = { status: 'ready', reviews: [1] };
  expect(keepReady({ status: 'error' })(page)).toBe(page);
  expect(keepReady({ status: 'error' })({ status: 'loading' })).toEqual({ status: 'error' });
  expect(keepReady({ status: 'ready', reviews: [1, 2] })(page).reviews).toHaveLength(2);
});
