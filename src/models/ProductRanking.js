// Rankings of products, as plain functions. Input is the joined list from
// buildCatalogue (models/catalogue.js), which is already sorted best first.

import { areaOf, pastryKeyOf } from './catalogue.js';
import { ratingOf } from '../seo/meta.js';
import { neighbourhoodOf } from '../seo/neighbourhoods.js';

// Ids are numbers in the API and text in the URL
const same = (a, b) => String(a) === String(b);

export const reviewText = (count) => `${count} ${count === 1 ? 'review' : 'reviews'}`;

export const rankingPath = (categoryId, kindId) =>
  ['/product-rankings', categoryId, kindId].filter((part) => part !== undefined && part !== null).join('/');

// Position 1 is best; the same score from the same number of reviews shares a
// position. No score means no position.
export const withPositions = (products) =>
  products.reduce((ranked, product, index) => {
    const { value, count } = ratingOf(product);
    const above = ranked[index - 1];
    const tied = above && ratingOf(above).value === value && ratingOf(above).count === count;
    ranked.push({ ...product, position: value === null ? null : tied ? above.position : index + 1 });
    return ranked;
  }, []);

// The neighbourhoods these products are sold in, by name.
export const areasOf = (products) => {
  const areas = new Map();
  for (const { bakery } of products) {
    const { slug } = neighbourhoodOf(bakery?.zipCode);
    if (slug) areas.set(slug, areaOf(bakery));
  }
  return [...areas]
    .map(([slug, name]) => ({ slug, name }))
    .sort((a, b) => a.name.localeCompare(b.name, 'da'));
};

export const filterProducts = (products, { categoryId, kindId, area }) =>
  products.filter(
    (p) =>
      (!categoryId || same(p.categoryId, categoryId)) &&
      (!kindId || same(p.subcategoryId, kindId)) &&
      (!area || neighbourhoodOf(p.bakery?.zipCode).slug === area)
  );

export const findKind = (categories, categoryId, kindId) => {
  const category = categories.find((c) => same(c.id, categoryId)) ?? null;
  return { category, kind: category?.subcategories?.find((s) => same(s.id, kindId)) ?? null };
};

// Every category with its kinds: how many bakeries sell it and the top score.
// The category with the most kinds comes first, and the best scored kind in it.
export const kindBoard = ({ categories, products }) =>
  categories
    .map((category) => ({
      id: category.id,
      name: category.name,
      path: rankingPath(category.id),
      kinds: (category.subcategories ?? [])
        .map((kind) => {
          const sold = filterProducts(products, { kindId: kind.id });
          return {
            id: kind.id,
            name: kind.name,
            art: pastryKeyOf(kind.name),
            path: rankingPath(category.id, kind.id),
            bakeryCount: new Set(sold.map((p) => p.bakeryId)).size,
            top: sold.length ? ratingOf(sold[0]).value : null,
          };
        })
        .sort((a, b) => (b.top ?? 0) - (a.top ?? 0) || b.bakeryCount - a.bakeryCount || a.name.localeCompare(b.name, 'da')),
    }))
    .filter((category) => category.kinds.length > 0)
    .sort((a, b) => b.kinds.length - a.kinds.length);

const average = (values) => {
  const given = values.map(Number).filter((value) => value > 0);
  return given.length ? given.reduce((sum, value) => sum + value, 0) / given.length : null;
};

// Overall score plus the optional sub-scores; a sub-score nobody gave is left out.
export const summariseReviews = (reviews) => ({
  value: average(reviews.map((r) => r.overallRating)),
  count: reviews.length,
  details: [
    ['Taste', average(reviews.map((r) => r.tasteRating))],
    ['Price', average(reviews.map((r) => r.priceRating))],
    ['Presentation', average(reviews.map((r) => r.presentationRating))],
  ].filter(([, value]) => value !== null),
});
