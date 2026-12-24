import { useMemo } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import { pastryKeyOf } from '../models/catalogue';
import { areasOf, filterProducts, findKind, rankingPath, withPositions } from '../models/ProductRanking';
import { ratingOf } from '../seo/meta';
import { neighbourhoodBySlug } from '../seo/neighbourhoods';
import { useCatalogue } from './useCatalogue';

// The path picks the category and the kind, ?area= the neighbourhood, so every
// list has a link that can be shared.
export const useProductRankingsViewModel = () => {
  const { categoryId, subcategoryId: kindId } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const { status, catalogue, retry } = useCatalogue();
  const area = neighbourhoodBySlug(searchParams.get('area'));

  const { category, kind } = findKind(catalogue.categories, categoryId, kindId);
  const missing = status === 'ready' && Boolean((categoryId && !category) || (kindId && !kind));

  const inKind = useMemo(
    () => filterProducts(catalogue.products, { categoryId, kindId }),
    [catalogue, categoryId, kindId]
  );
  const listed = useMemo(() => withPositions(filterProducts(inKind, { area: area?.slug })), [inKind, area]);
  const ranked = listed.filter((p) => p.position !== null);

  const query = area ? `?area=${area.slug}` : '';
  const chips = category
    ? [
        { name: `All ${category.name.toLowerCase()}`, path: rankingPath(category.id), current: !kind },
        ...(category.subcategories ?? []).map((s) => ({ name: s.name, path: rankingPath(category.id, s.id), current: s === kind })),
      ]
    : [
        { name: 'Everything', path: rankingPath(), current: true },
        ...catalogue.categories.map((c) => ({ name: c.name, path: rankingPath(c.id), current: false })),
      ];

  const areas = areasOf(inKind);
  if (area && !areas.some((a) => a.slug === area.slug)) areas.push({ slug: area.slug, name: area.short });

  const [winner] = ranked;
  const name = kind?.name ?? category?.name ?? 'Pastries';
  const place = area?.short ?? 'Copenhagen';

  return {
    status: missing ? 'missing' : status,
    retry,
    name,
    place,
    kind,
    area,
    areas,
    setArea: (slug) => setSearchParams(slug ? { area: slug } : {}, { replace: true }),
    chips: chips.map((chip) => ({ ...chip, path: chip.path + query })),
    ranked,
    unrated: listed.filter((p) => p.position === null),
    leaders: ranked.filter((p) => p.position === 1),
    // The photo shows the kind of pastry, so the rim never names a bakery
    plate: {
      art: kind ? pastryKeyOf(kind.name) : (winner ? winner.art : 'cardamom'),
      rim: winner
        ? `${kind?.name ?? winner.name}  ✦  ${ratingOf(winner).value.toFixed(1)} out of 10  ✦  ${place}`
        : `${name}  ✦  ${place}`,
    },
  };
};
