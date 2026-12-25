// Finding, sorting and grouping bakeries for the bakery pages, as plain functions.

import { bakerySlug, ratingOf } from '../seo/meta.js';
import { NEIGHBOURHOODS, neighbourhoodOf, neighbourhoodPath } from '../seo/neighbourhoods.js';
import { bestAt, byScore } from './catalogue.js';

export const BAKERY_SORTS = [
  { key: 'score', name: 'Highest score' },
  { key: 'reviews', name: 'Most reviews' },
  { key: 'name', name: 'Name' },
];

// The four things a bakery review can score besides the bakery as a whole
export const BAKERY_PARTS = [
  { key: 'price', name: 'Price' },
  { key: 'service', name: 'Service' },
  { key: 'atmosphere', name: 'Atmosphere' },
  { key: 'location', name: 'Location' },
];

// Steps of the minimum score filter
export const MIN_SCORES = [6, 6.5, 7, 7.5, 8, 8.5, 9, 9.5];

const COMPARE = {
  score: byScore,
  reviews: (a, b) => ratingOf(b).count - ratingOf(a).count || byScore(a, b),
  name: (a, b) => String(a.name).localeCompare(String(b.name), 'da'),
};

// The bakeries of one neighbourhood (all of them without a slug), each with its best rated product.
// `min` leaves out lower and missing scores. `sort` can also be one of BAKERY_PARTS; `parts` then
// holds those scores by bakery id, and each bakery gets the score it was sorted by as `part`.
export const listBakeries = ({ bakeries, products }, { area = null, sort = 'score', min = 0, parts = null } = {}) => {
  const part = BAKERY_PARTS.find((p) => p.key === sort);
  const partOf = (b) => parts?.get(b.id)?.[sort] || null;
  return bakeries
    .filter((b) => (!area || neighbourhoodOf(b.zipCode).slug === area) && (!min || (ratingOf(b).value ?? 0) >= min))
    .toSorted(part ? (a, b) => (partOf(b) ?? 0) - (partOf(a) ?? 0) || byScore(a, b) : COMPARE[sort])
    .map((b) => ({ ...b, best: bestAt(b, products), part: part && partOf(b) ? { name: part.name, value: partOf(b) } : null }));
};

// Neighbourhoods that have a bakery, with how many.
export const areasWithBakeries = (bakeries) =>
  NEIGHBOURHOODS.map((area) => ({
    slug: area.slug,
    name: area.short,
    path: neighbourhoodPath(area),
    count: bakeries.filter((b) => neighbourhoodOf(b.zipCode) === area).length,
  })).filter((area) => area.count > 0);

// By the slug in /bakery/:bakeryName; part of a name also works, for older links.
export const findBakery = (bakeries, slug) => {
  const wanted = bakerySlug(slug);
  return (
    bakeries.find((b) => bakerySlug(b.name) === wanted) ??
    bakeries.find((b) => bakerySlug(b.name).includes(wanted)) ??
    null
  );
};

// [['Service', 9.2], ...] from /bakeries/:id/stats. The API sends 0 for "nobody scored this".
export const subScoresOf = (stats) =>
  ['service', 'price', 'atmosphere', 'location']
    .map((key) => [key[0].toUpperCase() + key.slice(1), stats?.ratings?.[key]])
    .filter(([, value]) => value > 0);

export const mapUrl = ({ name, streetName, streetNumber, zipCode }) =>
  `https://www.google.com/maps/search/?${new URLSearchParams({
    api: '1',
    query: [name, [streetName, streetNumber].filter(Boolean).join(' '), [zipCode, 'København'].filter(Boolean).join(' ')]
      .filter(Boolean)
      .join(', '),
  })}`;
