import { useEffect, useMemo, useState } from 'react';
import bakeryService from '../services/bakeryService';
import reviewService from '../services/reviewService';
import { BakeryReview, ReviewSummary } from '../models/Review';
import { findBakery, mapUrl, subScoresOf } from '../models/BakeryList';
import { SITE_NAME, bakeryMeta, httpUrl, staticPageMeta } from '../seo/meta';
import { neighbourhoodOf, neighbourhoodPath } from '../seo/neighbourhoods';
import { useCatalogue } from './useCatalogue';
import { keepReady, useScoresVersion } from './scoresVersion';

const FIRST_REVIEWS = 4;
const MORE_REVIEWS = 10;

const NOT_FOUND_META = {
  ...staticPageMeta('/bakery-rankings', null),
  title: `Bakery not found | ${SITE_NAME}`,
  description: `This bakery is not on ${SITE_NAME}.`,
  noindex: true,
};

const formatDate = (value) =>
  value ? new Date(value).toLocaleDateString('en-GB', { year: 'numeric', month: 'long', day: 'numeric' }) : '';

// The bakery and its products, with scores, come from the catalogue; reviews and
// sub-scores load on their own, so a failure there leaves the rest of the page up.
// status: 'loading' | 'error' | 'missing' | 'ready'. reviewStatus: 'loading' | 'error' | 'ready'.
export const useBakeryProfileViewModel = (bakeryName) => {
  const { status, catalogue, retry } = useCatalogue();
  const bakery = useMemo(() => findBakery(catalogue.bakeries, bakeryName), [catalogue, bakeryName]);
  const products = useMemo(() => catalogue.products.filter((p) => p.bakeryId === bakery?.id), [catalogue, bakery]);
  const id = bakery?.id;

  const [loaded, setLoaded] = useState({ id: null });
  const [attempt, setAttempt] = useState(0);
  const version = useScoresVersion();
  const [shown, setShown] = useState({ id: null, count: FIRST_REVIEWS });

  useEffect(() => {
    if (!id) return undefined;
    let cancelled = false;
    Promise.all([
      reviewService.getBakeryReviewsByBakery(id),
      // Optional: the reviews are worth showing without these two
      bakeryService.getBakeryStats(id).catch(() => null),
      reviewService.getBakeryReviewSummary(id).catch(() => null),
    ])
      .then(([reviews, stats, summary]) => {
        if (cancelled) return;
        setLoaded({
          id,
          status: 'ready',
          reviews: reviews.map(BakeryReview.fromApiResponse),
          subScores: subScoresOf(stats),
          summary: ReviewSummary.fromApiResponse(summary),
        });
      })
      .catch(() => {
        const failed = { id, status: 'error' };
        if (!cancelled) setLoaded((old) => (old.id === id ? keepReady(failed)(old) : failed));
      });
    return () => {
      cancelled = true;
    };
  }, [id, attempt, version]);

  // Results of the previous bakery never show on the next one
  const details = loaded.id === id ? loaded : { status: 'loading' };
  const reviews = details.reviews ?? [];
  const count = shown.id === id ? shown.count : FIRST_REVIEWS;

  const pageMeta = useMemo(() => {
    if (status !== 'ready') return null;
    return bakery ? bakeryMeta(bakery, products) : NOT_FOUND_META;
  }, [status, bakery, products]);

  const area = neighbourhoodOf(bakery?.zipCode);
  const website = httpUrl(bakery?.websiteUrl);

  return {
    status: status === 'ready' && !bakery ? 'missing' : status,
    retry,
    pageMeta,
    bakery,
    products,
    area: area.slug ? { name: area.short, path: neighbourhoodPath(area) } : null,
    website: website && { url: website, label: new URL(website).hostname.replace(/^www\./, '') },
    map: bakery && mapUrl(bakery),
    reviewStatus: details.status,
    retryReviews: () => {
      setLoaded({ id: null });
      setAttempt((n) => n + 1);
    },
    reviews: reviews.slice(0, count),
    moreReviews: Math.min(MORE_REVIEWS, Math.max(0, reviews.length - count)),
    showMoreReviews: () => setShown({ id, count: count + MORE_REVIEWS }),
    subScores: details.subScores ?? [],
    summary: details.summary,
    formatDate,
  };
};
