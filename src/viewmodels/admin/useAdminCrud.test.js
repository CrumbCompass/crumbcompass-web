import { expect, test, vi } from 'vitest';
import apiClient from '../../services/api';
import { readAll } from './useAdminCrud';

vi.mock('../../services/api', () => ({ default: { get: vi.fn() } }));
vi.mock('../../store/NotificationContext', () => ({ useNotification: vi.fn() }));

test('readAll keeps asking until a page is not full', async () => {
  const full = Array.from({ length: 100 }, (_, id) => ({ id }));
  apiClient.get.mockResolvedValueOnce(full).mockResolvedValueOnce([{ id: 100 }]);

  expect(await readAll('/users')).toHaveLength(101);
  expect(apiClient.get.mock.calls.map(([path]) => path)).toEqual([
    '/users?skip=0&limit=100',
    '/users?skip=100&limit=100',
  ]);
});
