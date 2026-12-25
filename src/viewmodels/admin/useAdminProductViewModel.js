import apiClient from '../../services/api';
import { readAll, useAdminCrud } from './useAdminCrud';

const load = async () => {
  const [products, bakeries, categories] = await Promise.all([
    readAll('/products/'),
    readAll('/bakeries/'),
    apiClient.get('/categories/', false),
  ]);
  const rows = products.map((product) => {
    const category = categories.find((c) => c.id === product.categoryId);
    return {
      ...product,
      bakery: bakeries.find((b) => b.id === product.bakeryId),
      category,
      subcategory: category?.subcategories?.find((s) => s.id === product.subcategoryId),
    };
  });
  return { rows, bakeries, categories };
};

export const useAdminProductViewModel = () => useAdminCrud({ load, path: '/products', noun: 'Product' });
