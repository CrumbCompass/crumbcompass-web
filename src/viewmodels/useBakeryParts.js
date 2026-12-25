import { useEffect, useState } from 'react';
import bakeryService from '../services/bakeryService';
import { useLatest } from './useLatest';

// Service, price, atmosphere and location scores. `parts` is a Map by bakery id, or null while
// loading and when the call fails; `partsFailed` tells those two apart.
export const useBakeryParts = (bakeries) => {
  const [state, setState] = useState({ parts: null, partsFailed: false });
  const start = useLatest();

  useEffect(() => {
    if (!bakeries.length) return;
    const isLatest = start();
    bakeryService
      .getStatsOf(bakeries.map((b) => b.id))
      .then((stats) => isLatest() && setState({ parts: new Map(stats.map((s) => [s.bakery_id, s.ratings ?? {}])), partsFailed: false }))
      .catch(() => isLatest() && setState({ parts: null, partsFailed: true }));
  }, [bakeries, start]);

  return state;
};
