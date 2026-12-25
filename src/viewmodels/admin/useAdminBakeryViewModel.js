import { readAll, useAdminCrud } from './useAdminCrud';

const load = async () => ({ rows: await readAll('/bakeries/') });

export const useAdminBakeryViewModel = () => useAdminCrud({ load, path: '/bakeries', noun: 'Bakery' });
