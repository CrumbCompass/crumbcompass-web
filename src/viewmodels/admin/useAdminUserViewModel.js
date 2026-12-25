import { readAll, useAdminCrud } from './useAdminCrud';

const load = async () => ({ rows: await readAll('/users') });
const searchIn = (user) => user.username;

export const useAdminUserViewModel = () => useAdminCrud({ load, path: '/users', noun: 'User', searchIn });
