import { useMemo, useState } from 'react';
import { bestAt, pastryBoard } from '../models/catalogue';
import { ratingOf } from '../seo/meta';
import { useCatalogue } from './useCatalogue';

export const useHomeViewModel = () => {
  const { status, catalogue, retry } = useCatalogue();
  const [chosen, setChosen] = useState(null);

  const board = useMemo(() => pastryBoard(catalogue), [catalogue]);
  // Open on the pastry with the highest score; cardamom bun while there are none.
  const top = catalogue.products.find((p) => p.art && ratingOf(p).value !== null);
  const pastry = board.find((p) => p.key === (chosen ?? top?.art ?? 'cardamom'));

  return {
    status,
    retry,
    board,
    pastry,
    choosePastry: setChosen,
    leaders: pastry.products.filter((p) => ratingOf(p).value !== null).slice(0, 2),
    bakeries: catalogue.bakeries.slice(0, 6).map((b) => ({ ...b, best: bestAt(b, catalogue.products) })),
    bakeryCount: catalogue.bakeries.length,
  };
};
