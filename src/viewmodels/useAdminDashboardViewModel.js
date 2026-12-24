import { useCallback, useEffect, useState } from 'react';
import { useUser } from '../store/UserContext';
import { readAll } from './admin/useAdminCrud';

const formatDate = (value) =>
  new Date(value).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });

// Counts and the five newest reviews for the first admin page
export const useAdminHomeViewModel = () => {
  const [state, setState] = useState({ status: 'loading' }); // loading | ready | error

  const load = useCallback(async () => {
    try {
      const [bakeries, products, bakeryReviews, productReviews, users] = await Promise.all(
        ['/bakeries/', '/products/', '/reviews/bakery', '/reviews/product', '/users'].map(readAll),
      );
      const nameIn = (items, id) => items.find((item) => item.id === id)?.name ?? 'Unknown';
      const recent = [
        ...bakeryReviews.map((r) => ({ key: `b${r.id}`, time: r.created_at, score: r.overallRating, name: nameIn(bakeries, r.bakeryId), by: r.username })),
        ...productReviews.map((r) => ({ key: `p${r.id}`, time: r.created_at, score: r.overallRating, name: nameIn(products, r.productId), by: r.username })),
      ]
        .sort((a, b) => new Date(b.time) - new Date(a.time))
        .slice(0, 5)
        .map((r) => ({ ...r, time: formatDate(r.time) }));
      const held = (reviews) => reviews.filter((r) => r.status === 'pending').length;
      setState({
        status: 'ready',
        counts: [
          { label: 'Bakeries', value: bakeries.length, to: 'bakeries' },
          { label: 'Products', value: products.length, to: 'products' },
          { label: 'Bakery reviews', value: bakeryReviews.length, held: held(bakeryReviews), to: 'bakery-reviews' },
          { label: 'Product reviews', value: productReviews.length, held: held(productReviews), to: 'product-reviews' },
          { label: 'Users', value: users.length, to: 'users' },
        ],
        recent,
      });
    } catch {
      setState({ status: 'error' });
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  return { ...state, retry: () => { setState({ status: 'loading' }); load(); } };
};

export const useAdminDashboardViewModel = () => {
  const { currentUser, isLoading, logout } = useUser();
  return { currentUser, isLoading, logout };
};
