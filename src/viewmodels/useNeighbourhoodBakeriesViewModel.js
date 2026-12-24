import { useMemo } from 'react';
import { areasWithBakeries, listBakeries } from '../models/BakeryList';
import { SITE_NAME, neighbourhoodMeta, staticPageMeta } from '../seo/meta';
import { neighbourhoodBySlug, postcodeText } from '../seo/neighbourhoods';
import { useCatalogue } from './useCatalogue';

const NOT_FOUND_META = {
  ...staticPageMeta('/bakery-rankings', null),
  title: `Neighbourhood not found | ${SITE_NAME}`,
  description: `This neighbourhood is not on ${SITE_NAME}.`,
  noindex: true,
};

// /bakeries-in/:slug: one neighbourhood's bakeries, best rated first. area is null for an unknown slug.
export const useNeighbourhoodBakeriesViewModel = (slug) => {
  const { status, catalogue, retry } = useCatalogue();
  const area = neighbourhoodBySlug(slug);
  const bakeries = useMemo(() => (area ? listBakeries(catalogue, { area: area.slug }) : []), [catalogue, area]);
  const otherAreas = useMemo(() => areasWithBakeries(catalogue.bakeries).filter((a) => a.slug !== slug), [catalogue, slug]);

  const pageMeta = useMemo(() => {
    if (!area) return NOT_FOUND_META;
    return status === 'loading' ? null : neighbourhoodMeta(area, bakeries);
  }, [area, bakeries, status]);

  return {
    status,
    retry,
    area,
    // "2200 København N", but not "Valby" twice
    postcode: area && [postcodeText(area), area.postal.startsWith('København') && area.postal].filter(Boolean).join(' '),
    bakeries,
    top: bakeries[0]?.best ?? null,
    otherAreas,
    pageMeta,
  };
};
