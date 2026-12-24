import { useMemo, useState } from 'react';
import reviewService from '../../services/reviewService';
import { readAll, useAdminCrud } from './useAdminCrud';

const PAGE = 50;
const searchIn = (review) => review.review;

const loader = (kind) => async () => {
  const [rows, items] = await Promise.all([
    readAll(`/reviews/${kind}`),
    readAll(kind === 'bakery' ? '/bakeries/' : '/products/'),
  ]);
  return { rows, items };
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
