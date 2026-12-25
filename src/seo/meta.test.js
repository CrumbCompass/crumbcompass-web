import { describe, expect, it } from 'vitest';
import {
  DEFAULT_IMAGE,
  INDEXABLE_STATIC_PATHS,
  SITE_URL,
  absoluteUrl,
  bakeryMeta,
  bakeryPath,
  headTags,
  neighbourhoodMeta,
  productMeta,
  ratingOf,
  serializeJsonLd,
  staticPageMeta,
  whatToOrder,
} from './meta.js';
import { neighbourhoodBySlug } from './neighbourhoods.js';

const tagContent = (tags, key, value) =>
  tags.find(([, attrs]) => attrs[key] === value)?.[1];

describe('paths and URLs', () => {
  it('slugs bakery names the same way the app links do', () => {
    expect(bakeryPath({ name: 'Juno the Bakery' })).toBe('/bakery/juno-the-bakery');
  });

  it('encodes characters that would break the path', () => {
    expect(bakeryPath({ name: 'Brød & Co?' })).toBe('/bakery/br%C3%B8d-%26-co%3F');
  });

  it('makes relative paths absolute and leaves full URLs alone', () => {
    expect(absoluteUrl('/x')).toBe(`${SITE_URL}/x`);
    expect(absoluteUrl('x')).toBe(`${SITE_URL}/x`);
    expect(absoluteUrl('https://cdn.example.com/a.jpg')).toBe('https://cdn.example.com/a.jpg');
    expect(absoluteUrl('')).toBe(SITE_URL);
  });
});

describe('ratingOf', () => {
  it('rounds to one decimal and accepts snake_case', () => {
    expect(ratingOf({ average_rating: 8.46, review_count: 3 })).toEqual({ value: 8.5, count: 3 });
  });

  it('treats a missing or zero rating as unrated', () => {
    expect(ratingOf({})).toEqual({ value: null, count: 0 });
    expect(ratingOf({ averageRating: 0, reviewCount: 0 })).toEqual({ value: null, count: 0 });
  });
});

describe('page metadata', () => {
  it('marks private and form pages noindex', () => {
    expect(staticPageMeta('/login').noindex).toBe(true);
    expect(staticPageMeta('/admin-dashboard').noindex).toBe(true);
    expect(INDEXABLE_STATIC_PATHS).not.toContain('/profile');
    expect(INDEXABLE_STATIC_PATHS).toContain('/');
  });

  it('falls back to the home page text for unknown keys', () => {
    expect(staticPageMeta('/nope').title).toBe(staticPageMeta('/').title);
  });

  it('builds bakery JSON-LD with a rating only when there are reviews', () => {
    const rated = bakeryMeta({ name: 'Juno', averageRating: 9, reviewCount: 2, zipCode: '2100' });
    expect(rated.jsonLd['@type']).toBe('Bakery');
    expect(rated.jsonLd.aggregateRating).toMatchObject({ ratingValue: 9, reviewCount: 2, bestRating: 10 });
    expect(rated.description).toContain('Rated 9/10 from 2 reviews');

    const unrated = bakeryMeta({ name: 'Juno' });
    expect(unrated.jsonLd.aggregateRating).toBeUndefined();
    expect(unrated.description).toContain('Not rated yet');
  });

  it('caps product descriptions at 300 characters', () => {
    const meta = productMeta({ id: 1, name: 'Croissant', description: 'x'.repeat(1000) }, { name: 'Juno' });
    expect(meta.description.length).toBeLessThanOrEqual(300);
    expect(meta.title).toContain('Croissant from Juno');
  });
});

describe('serializeJsonLd', () => {
  it('escapes "<" so data cannot close the surrounding <script>', () => {
    const out = serializeJsonLd({ name: '</script><script>alert(1)</script>' });
    expect(out).not.toContain('<');
    expect(JSON.parse(out).name).toBe('</script><script>alert(1)</script>');
  });
});

describe('headTags', () => {
  it('adds canonical and og:url only when the page has a path', () => {
    const withPath = headTags(staticPageMeta('/bakery-rankings'));
    expect(tagContent(withPath, 'rel', 'canonical').href).toBe(`${SITE_URL}/bakery-rankings`);

    const shell = headTags({ ...staticPageMeta('/'), path: null });
    expect(tagContent(shell, 'rel', 'canonical')).toBeUndefined();
    expect(tagContent(shell, 'property', 'og:url')).toBeUndefined();
  });

  it('gives the default image its size and noindex pages a robots tag', () => {
    const tags = headTags({ ...staticPageMeta('/login'), image: DEFAULT_IMAGE });
    expect(tagContent(tags, 'property', 'og:image:width').content).toBe('1200');
    expect(tagContent(tags, 'name', 'robots').content).toBe('noindex');
  });
});

describe('neighbourhood pages', () => {
  const area = neighbourhoodBySlug('norrebro');
  const list = [
    { id: 1, name: 'Low Bakery', zipCode: '2200', averageRating: 6, reviewCount: 2 },
    { id: 2, name: 'Top Bakery', zipCode: '2200', averageRating: 9, reviewCount: 3 },
  ];
  const meta = neighbourhoodMeta(area, list, '2026-12-21');

  it('targets "best bakeries in <neighbourhood>" searches', () => {
    expect(meta.title).toBe('Best bakeries in Nørrebro, Copenhagen | CRUMB. COMPASS');
    expect(meta.path).toBe('/bakeries-in/norrebro');
    expect(meta.description).toMatch(/2 independent bakeries in Nørrebro \(postcode 2200 København N\)/);
    expect(meta.noindex).toBe(false);
  });

  it('lists the bakeries best first in an ItemList, with breadcrumbs and a date', () => {
    const [page, crumbs] = meta.jsonLd['@graph'];
    expect(page['@type']).toBe('CollectionPage');
    expect(page.dateModified).toBe('2026-12-21');
    expect(page.mainEntity.itemListElement.map((i) => i.name)).toEqual(['Top Bakery', 'Low Bakery']);
    expect(crumbs['@type']).toBe('BreadcrumbList');
    expect(crumbs.itemListElement.at(-1).item).toBe(`${SITE_URL}/bakeries-in/norrebro`);
  });
});

describe('bakery pages name the neighbourhood and what to order', () => {
  const bakery = { name: 'Juno', zipCode: '2100', streetName: 'Århusgade', streetNumber: '48' };
  const products = [
    { id: 1, name: 'Kardemommebolle', averageRating: 9.5, reviewCount: 4 },
    { id: 2, name: 'Unrated bun', averageRating: 0, reviewCount: 0 },
  ];
  const meta = bakeryMeta(bakery, products);

  it('puts the neighbourhood and the top-rated products in the description', () => {
    expect(meta.description).toMatch(/independent bakery in Østerbro, Copenhagen at Århusgade 48, 2100/);
    expect(meta.description).toMatch(/Top-rated here: Kardemommebolle\./);
    expect(meta.description).not.toMatch(/Unrated bun/);
  });

  it('links the bakery to its neighbourhood page in JSON-LD', () => {
    expect(meta.jsonLd.containedInPlace.url).toBe(`${SITE_URL}/bakeries-in/osterbro`);
  });

  it('recommends only rated products, best first', () => {
    expect(whatToOrder(products).map((p) => p.name)).toEqual(['Kardemommebolle']);
  });
});
