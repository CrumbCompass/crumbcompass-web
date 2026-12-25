import { useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { BAKERY_PARTS, BAKERY_SORTS, MIN_SCORES, areasWithBakeries, listBakeries } from '../models/BakeryList';
import { ratingOf } from '../seo/meta';
import { neighbourhoodBySlug } from '../seo/neighbourhoods';
import { useBakeryParts } from './useBakeryParts';
import { useCatalogue } from './useCatalogue';

// /bakery-rankings and the homepage. The filter and the sort live in the URL (?area=norrebro&sort=price&min=8),
// so a link shows the same list. Unknown values count as "not set".
export const useBakeryRankingsViewModel = () => {
  const { status, catalogue, retry } = useCatalogue();
  const [params, setParams] = useSearchParams();
  const area = neighbourhoodBySlug(params.get('area'));
  const sort = [...BAKERY_SORTS, ...BAKERY_PARTS].find((s) => s.key === params.get('sort'))?.key ?? 'score';
  const min = MIN_SCORES.find((score) => String(score) === params.get('min')) ?? 0;
  const parts = useBakeryParts(catalogue.bakeries);

  const setParam = (key, value) =>
    setParams(
      (current) => {
        const next = new URLSearchParams(current);
        if (value) next.set(key, value);
        else next.delete(key);
        return next;
      },
      { replace: true }
    );

  const areas = useMemo(() => areasWithBakeries(catalogue.bakeries), [catalogue]);
  const bakeries = useMemo(() => listBakeries(catalogue, { area: area?.slug, sort, min, parts }), [catalogue, area, sort, min, parts]);

  return {
    status,
    retry,
    catalogue,
    parts,
    query: params.size ? `?${params}` : '',
    bakeries,
    unrated: status === 'ready' && !catalogue.bakeries.some((b) => ratingOf(b).value),
    total: catalogue.bakeries.length,
    top: useMemo(() => listBakeries(catalogue)[0]?.best ?? null, [catalogue]),
    areas,
    area: area && { slug: area.slug, name: area.short },
    sort,
    min,
    clearFilters: () => setParams({}, { replace: true }),
    chooseMin: (score) => setParam('min', score),
    chooseArea: (slug) => setParam('area', slug),
    chooseSort: (key) => setParam('sort', key === 'score' ? null : key),
  };
};
