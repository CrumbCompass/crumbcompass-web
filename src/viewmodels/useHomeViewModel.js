import { useMemo, useState } from 'react';
import { bestAt, pastryBoard } from '../models/catalogue';
import { ratingOf } from '../seo/meta';
import { useCatalogue } from './useCatalogue';

export const useHomeViewModel = () => {
  const { status, catalogue, retry } = useCatalogue();
  const [chosen, setChosen] = useState(null);

  const board = useMemo(() => pastryBoard(catalogue), [catalogue]);
  const scored = (p) => p.products.some((product) => ratingOf(product).value !== null);
  // Stay on cardamom bun unless only other pastries have scores, so the headline doesn't jump after loading.
  const fallback = board.find((p) => p.key === 'cardamom' && scored(p)) ?? board.find(scored);
  const pastry = board.find((p) => p.key === (chosen ?? fallback?.key ?? 'cardamom'));

  return {
    status,
    retry,
    board,
    pastry,
    choosePastry: setChosen,
    leaders: pastry.products.filter((p) => ratingOf(p).value !== null).slice(0, 2),
    bakeries: catalogue.bakeries.slice(0, 6).map((b) => ({ ...b, best: bestAt(b, catalogue.products) })),
    bakeryCount: catalogue.bakeries.length,
    hasProducts: status !== 'ready' || catalogue.products.length > 0,
  };
};
