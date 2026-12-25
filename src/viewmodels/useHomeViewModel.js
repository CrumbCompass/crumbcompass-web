import { useMemo } from 'react';
import { bestAt, pastryBoard } from '../models/catalogue';
import { ratingOf } from '../seo/meta';
import { useCatalogue } from './useCatalogue';

export const useHomeViewModel = () => {
  const { status, catalogue, retry } = useCatalogue();

  const board = useMemo(
    () => pastryBoard(catalogue).map((p) => ({ ...p, leaders: p.products.filter((product) => ratingOf(product).value !== null).slice(0, 2) })),
    [catalogue]
  );
  // The cardamom bun is open at first, unless only other pastries have scores
  const pastry = [board.find((p) => p.key === 'cardamom'), ...board].find((p) => p.leaders.length > 0)?.key ?? 'cardamom';

  return {
    status,
    retry,
    board,
    pastry,
    bakeries: catalogue.bakeries.slice(0, 6).map((b) => ({ ...b, best: bestAt(b, catalogue.products) })),
    bakeryCount: catalogue.bakeries.length,
    isRated: catalogue.bakeries.some((b) => ratingOf(b).value !== null),
    hasProducts: status !== 'ready' || catalogue.products.length > 0,
  };
};
