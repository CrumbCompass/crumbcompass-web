import { useEffect, useMemo, useState } from 'react';
import bakeryService from '../services/bakeryService';
import { Bakery } from '../models/Bakery';
import { DEFAULT_IMAGE, DEFAULT_IMAGE_ALT, SITE_NAME, byRating, neighbourhoodMeta, ratingOf } from '../seo/meta';
import { neighbourhoodBySlug, neighbourhoodOf, postcodeText } from '../seo/neighbourhoods';

// Page state for /bakeries-in/:slug: one neighbourhood's bakeries, best rated first.
// The API filters by one exact zip code only, so this loads the bakery list (up
// to the API's 100) and keeps the ones whose postcode falls in the neighbourhood.
export const useNeighbourhoodBakeriesViewModel = (slug) => {
  const area = neighbourhoodBySlug(slug);
  const [bakeries, setBakeries] = useState([]);
  const [loading, setLoading] = useState(Boolean(area));
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!area) return undefined;
    let cancelled = false;
    setLoading(true);
    setError(null);
    bakeryService
      .getAll()
      .then((response) => {
        if (cancelled) return;
        const list = Array.isArray(response) ? response : [];
        setBakeries(list.filter((b) => neighbourhoodOf(b.zipCode) === area).sort(byRating));
      })
      .catch(() => {
        if (!cancelled) setError('Could not load bakeries. Please try again later.');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [area]);

  const pageMeta = useMemo(() => {
    if (!area) {
      return {
        title: `Neighbourhood not found | ${SITE_NAME}`,
        description: 'This neighbourhood is not on CRUMB. COMPASS.',
        path: null,
        image: DEFAULT_IMAGE,
        imageAlt: DEFAULT_IMAGE_ALT,
        type: 'website',
        noindex: true,
        jsonLd: null,
      };
    }
    return loading ? null : neighbourhoodMeta(area, bakeries);
  }, [area, bakeries, loading]);

  const items = useMemo(
    () =>
      bakeries.map((data) => {
        const bakery = Bakery.fromApiResponse(data);
        return { bakery, rating: ratingOf(data) };
      }),
    [bakeries]
  );

  return {
    area,
    postcodes: area ? postcodeText(area) : '',
    items,
    loading,
    error,
    pageMeta,
  };
};
