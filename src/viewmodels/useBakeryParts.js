import { useEffect, useState } from 'react';
import bakeryService from '../services/bakeryService';
import { useLatest } from './useLatest';

// Service, price, atmosphere and location scores: a Map by bakery id. null while loading and
// when the call fails; pages then leave these scores out, everything else still works.
export const useBakeryParts = (bakeries, enabled = true) => {
  const [parts, setParts] = useState(null);
  const start = useLatest();

  useEffect(() => {
    if (!enabled || !bakeries.length) return;
    const isLatest = start();
    bakeryService
      .getStatsOf(bakeries.map((b) => b.id))
      .then((stats) => isLatest() && setParts(new Map(stats.map((s) => [s.bakery_id, s.ratings ?? {}]))))
      .catch(() => isLatest() && setParts(null));
  }, [bakeries, enabled, start]);

  return parts;
};
