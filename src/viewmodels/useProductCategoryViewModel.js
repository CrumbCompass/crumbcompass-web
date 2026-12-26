import { useMemo } from 'react';
import { kindBoard } from '../models/ProductRanking';
import { useCatalogue } from './useCatalogue';

export const useProductCategoryViewModel = () => {
  const { status, catalogue, retry } = useCatalogue();
  const categories = useMemo(() => kindBoard(catalogue), [catalogue]);

  return { status, retry, categories, hasProducts: catalogue.products.length > 0 };
};
