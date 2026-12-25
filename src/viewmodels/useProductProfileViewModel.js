import { useEffect, useMemo, useState } from 'react';
import bakeryService from '../services/bakeryService';
import productService from '../services/productService';
import reviewService from '../services/reviewService';
import { pastryKeyOf } from '../models/catalogue';
import { filterProducts, findKind, averageSubScores } from '../models/ProductRanking';
import { ProductReview, ReviewSummary } from '../models/Review';
import { SITE_NAME, productMeta, ratingOf, staticPageMeta } from '../seo/meta';
import { useCatalogue } from './useCatalogue';
import { keepReady, useScoresVersion } from './scoresVersion';

const RELATED = 4;

const NOT_FOUND_META = {
  ...staticPageMeta('/product-rankings', null),
  title: `Pastry not found | ${SITE_NAME}`,
  description: `This pastry is not on ${SITE_NAME}.`,
  noindex: true,
};

const loadProduct = async (productId) => {
  const [product, reviews, summary] = await Promise.all([
    productService.getById(productId),
    reviewService.getProductReviewsByProduct(productId),
    // Optional: the page works without the AI summary
    reviewService.getProductReviewSummary(productId).catch(() => null),
  ]);
  const bakery = product.bakeryId ? await bakeryService.getById(product.bakeryId) : null;
  return {
    product: { ...product, bakery },
    reviews: reviews.map((r) => {
      const review = new ProductReview(r);
      // The review form fills in this sentence when the text is left empty
      return { ...review, review: review.review === `Review for ${product.name}` ? '' : review.review };
    }),
    summary: ReviewSummary.fromApiResponse(summary),
  };
};

const formatDate = (dateString) =>
  dateString
    ? new Date(dateString).toLocaleDateString('en-GB', { year: 'numeric', month: 'long', day: 'numeric' })
    : '';

export const useProductProfileViewModel = (productId) => {
  const [attempt, setAttempt] = useState(0);
  const [loaded, setLoaded] = useState({});
  const { catalogue } = useCatalogue();
  const version = useScoresVersion();
  const request = `${productId}/${attempt}`;

  useEffect(() => {
    let current = true;
    const finish = (result) =>
      current && setLoaded((old) => (old.request === request ? keepReady({ request, ...result })(old) : { request, ...result }));
    loadProduct(productId)
      .then((data) => finish({ status: 'ready', ...data }))
      // 422 is an id that is not a number
      .catch((error) => finish({ status: [404, 422].includes(error.status) ? 'missing' : 'error' }));
    return () => { current = false; };
  }, [productId, request, version]);

  const { status, product, reviews, summary } = loaded.request === request ? loaded : { status: 'loading' };

  // The API's average, so this page and the rankings round the same way
  const { value, count } = ratingOf(product);
  const details = useMemo(() => averageSubScores(reviews ?? []), [reviews]);
  const pageMeta = useMemo(
    () => (status === 'missing' ? NOT_FOUND_META : product && productMeta(product, product.bakery)),
    [status, product]
  );

  // Extras from the shared catalogue; the page is complete without them
  const { category, kind } = findKind(catalogue.categories, product?.categoryId, product?.subcategoryId);
  const others = product ? catalogue.products.filter((p) => p.id !== product.id) : [];
  const art = pastryKeyOf(kind?.name) ?? pastryKeyOf(product?.name);

  return {
    status,
    retry: () => setAttempt(attempt + 1),
    product,
    reviews,
    summary,
    scores: { value, count, details },
    pageMeta,
    formatDate,
    category,
    kind,
    art,
    sameBakery: others.filter((p) => product.bakeryId && p.bakeryId === product.bakeryId).slice(0, RELATED),
    sameKind: kind ? filterProducts(others, { kindId: kind.id }).filter((p) => p.bakeryId !== product.bakeryId).slice(0, RELATED) : [],
  };
};
