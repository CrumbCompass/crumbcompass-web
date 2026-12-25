import { useMemo, useState } from 'react';
import reviewService from '../../services/reviewService';
import { addressOf } from '../../models/catalogue';
import { readAll, useAdminCrud } from './useAdminCrud';

const PAGE = 50;
const searchIn = (review) => review.review;

// `label` tells two croissants, or two shops of one bakery, apart
export const withPlace = (items, bakeries) => {
  const nameOf = new Map(bakeries.map((b) => [b.id, b.name]));
  return items.map((item) => ({ ...item, label: [item.name, nameOf.get(item.bakeryId) ?? addressOf(item)].filter(Boolean).join(', ') }));
};

const loader = (kind) => async () => {
  const [rows, bakeries, products] = await Promise.all([
    readAll(`/reviews/${kind}`),
    readAll('/bakeries/'),
    kind === 'product' ? readAll('/products/') : [],
  ]);
  return { rows, items: withPlace(kind === 'bakery' ? bakeries : products, bakeries) };
};
const LOAD = { bakery: loader('bakery'), product: loader('product') };

// The reviews of bakeries or of products, with moderation
export const useAdminReviews = (kind) => {
  const crud = useAdminCrud({ load: LOAD[kind], path: `/reviews/${kind}`, noun: 'Review', searchIn });
  const [statusFilter, setStatusFilter] = useState('all'); // 'all' or 'pending' (held by AI moderation)
  const [shown, setShown] = useState(PAGE);

  const wanted = useMemo(
    () => crud.rows.filter((review) => statusFilter === 'all' || review.status === statusFilter),
    [crud.rows, statusFilter],
  );

  // Publish ('approve') or hide ('reject') a review
  const moderate = async (review, decision) => {
    try {
      await crud.write(
        () => reviewService.setReviewStatus(kind, review.id, decision),
        decision === 'approve' ? 'Review published.' : 'Review hidden.',
      );
    } catch (error) {
      crud.showError(`Failed to update review: ${error.message}`);
    }
  };

  return {
    ...crud,
    kind,
    items: crud.data.items ?? [],
    rows: wanted.slice(0, shown),
    hasMore: wanted.length > shown,
    showMore: () => setShown((old) => old + PAGE),
    statusFilter, setStatusFilter,
    pendingCount: crud.data.rows.filter((review) => review.status === 'pending').length,
    moderate,
  };
};
