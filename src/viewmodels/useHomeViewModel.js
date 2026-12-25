import { useMemo } from 'react';
import { homeWindows } from '../models/homeWindows';
import { useBakeryRankingsViewModel } from './useBakeryRankingsViewModel';

// The homepage has the same bakery list as /bakery-rankings, with the filters in the URL.
export const useHomeViewModel = () => {
  const list = useBakeryRankingsViewModel();
  const { status, catalogue, parts } = list;
  return {
    list,
    windows: useMemo(() => homeWindows(catalogue, parts), [catalogue, parts]),
    hasProducts: status !== 'ready' || catalogue.products.length > 0,
  };
};
