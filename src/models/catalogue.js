// Everything the site can be searched and ranked by, as plain functions.
// The API returns flat lists; these join them.

import { bakeryPath, productPath, ratingOf, withBakerySlugs } from '../seo/meta.js';
import { NEIGHBOURHOODS, neighbourhoodOf, neighbourhoodPath } from '../seo/neighbourhoods.js';

// The six pastries we have pictures of, in the order the homepage shows them.
export const PASTRIES = [
  { key: 'cardamom', name: 'Cardamom bun', words: ['cardamom', 'kardemomme'] },
  { key: 'snegle', name: 'Kanelsnegl', words: ['snegl', 'cinnamon', 'kanel', 'swirl'] },
  { key: 'croissant', name: 'Croissant', words: ['croissant'] },
  { key: 'spandauer', name: 'Spandauer', words: ['spandauer'] },
  { key: 'sourdough', name: 'Sourdough', words: ['sourdough', 'surdej'] },
  { key: 'rye', name: 'Rye bread', words: ['rye', 'rugbrod'] },
];

// "Østerbro" matches "osterbro" and "oesterbro", "Århusgade" matches "aarhusgade"
export const fold = (text) =>
  String(text ?? '')
    .toLowerCase()
    .replace(/ø|oe/g, 'o')
    .replace(/æ/g, 'ae')
    .replace(/å|aa/g, 'a')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();

// Which picture fits this product or subcategory name; null when none does.
export const pastryKeyOf = (...names) => {
  const text = fold(names.filter(Boolean).join(' '));
  return PASTRIES.find((p) => p.words.some((word) => text.includes(word)))?.key ?? null;
};

// Highest score first, more reviews first on a tie, unrated last, then by name.
export const byScore = (a, b) => {
  const [x, y] = [ratingOf(a), ratingOf(b)];
  return (y.value ?? 0) - (x.value ?? 0) || y.count - x.count || String(a.name).localeCompare(String(b.name), 'da');
};

export const buildCatalogue = ({ bakeries: shops = [], products = [], categories = [] }) => {
  const bakeries = withBakerySlugs(shops);
  const bakeryById = new Map(bakeries.map((b) => [b.id, b]));
  const subById = new Map(categories.flatMap((c) => (c.subcategories ?? []).map((s) => [s.id, s])));
  const joined = products
    .map((p) => ({
      ...p,
      bakery: bakeryById.get(p.bakeryId) ?? null,
      subcategory: subById.get(p.subcategoryId) ?? null,
      // The kind decides: a "Cardamom croissant" sold as a croissant is one
      art: pastryKeyOf(subById.get(p.subcategoryId)?.name) ?? pastryKeyOf(p.name),
    }))
    .sort(byScore);
  return { bakeries: bakeries.toSorted(byScore), products: joined, categories };
};

// One entry per pictured pastry: who has it, best first, and where the full ranking lives.
export const pastryBoard = ({ products, categories }) =>
  PASTRIES.map((pastry) => {
    const subs = categories
      .flatMap((c) => (c.subcategories ?? []).map((s) => ({ ...s, categoryId: s.categoryId ?? c.id })))
      .filter((s) => pastryKeyOf(s.name) === pastry.key);
    const [sub] = subs;
    // Several kinds of croissant: only the category's ranking has them all
    const whole = subs.length > 1 && categories.find((c) => c.id === sub.categoryId);
    return {
      ...pastry,
      products: products.filter((p) => p.art === pastry.key),
      path: sub ? ['/product-rankings', sub.categoryId, !whole && sub.id].filter(Boolean).join('/') : '/product-categories',
      // What that page lists
      pathName: !sub ? 'All pastries' : whole ? `All ${whole.name.toLowerCase()}, ranked` : `All ${pastry.name.toLowerCase()} scores`,
    };
  });

export const addressOf = (bakery) =>
  [bakery?.streetName, bakery?.streetNumber].filter(Boolean).join(' ');

export const areaOf = (bakery) => neighbourhoodOf(bakery?.zipCode).short;

// The best rated product of a bakery, or null while nothing there has a score.
export const bestAt = (bakery, products) =>
  products.find((p) => p.bakeryId === bakery.id && ratingOf(p).value !== null) ?? null;

export const searchCatalogue = (query, { bakeries, products }, limit = 5) => {
  const words = fold(query).split(/\s+/).filter(Boolean);
  if (!words.length) return { bakeries: [], products: [], areas: [] };
  const has = (...parts) => {
    const text = fold(parts.filter(Boolean).join(' '));
    return words.every((word) => text.includes(word));
  };
  return {
    products: products
      // Also by its other names: "rugbrød" finds a "Rye Bread"
      .filter((p) => has(p.name, p.subcategory?.name, p.bakery?.name, areaOf(p.bakery), ...(PASTRIES.find((k) => k.key === p.art)?.words ?? [])))
      .slice(0, limit)
      .map((p) => ({ ...p, path: productPath(p.id) })),
    bakeries: bakeries
      .filter((b) => has(b.name, addressOf(b), b.zipCode, areaOf(b)))
      .slice(0, limit)
      .map((b) => ({ ...b, path: bakeryPath(b) })),
    areas: NEIGHBOURHOODS.filter((n) => has(n.name, n.postal) && bakeries.some((b) => neighbourhoodOf(b.zipCode) === n))
      .slice(0, 3)
      .map((n) => ({ ...n, path: neighbourhoodPath(n) })),
  };
};

export const reviewText = (count) => `${count} ${count === 1 ? 'review' : 'reviews'}`;
