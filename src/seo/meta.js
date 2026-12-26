// Page metadata for search engines, AI search and link previews.
//
// Plain functions with no React or DOM, so the same code runs in the browser
// (useDocumentMeta) and at build time (scripts/prerender.mjs). Each builder
// returns { title, description, path, image, imageAlt, type, noindex, jsonLd }.

import { OTHER_AREA, neighbourhoodOf, neighbourhoodPath, postcodeText } from './neighbourhoods.js';

// Brand rule: the name is written CRUMB. COMPASS (period after the B, then a space).
// CRUMB_COMPASS is only for places that allow no space or period, such as account names.
export const SITE_NAME = 'CRUMB. COMPASS';
// Other ways people write the name, so search engines connect them to the site
export const SITE_ALTERNATE_NAMES = ['CRUMB.COMPASS', 'CRUMB_COMPASS', 'Crumb Compass', 'CrumbCompass'];
export const SITE_URL = 'https://crumbcompass.dk';
export const DEFAULT_IMAGE = '/og-image.jpg';
export const DEFAULT_IMAGE_ALT = "CRUMB. COMPASS logo: Copenhagen's bakery guide";
export const DEFAULT_DESCRIPTION =
  "Copenhagen's independent bakery guide. Browse bakeries and pastries rated out of 10, so you always know what to bite into next.";

// Same slug the app's links use: lower case, whitespace to hyphens.
export const bakerySlug = (name = '') => name.toLowerCase().replace(/\s+/g, '-');
export const bakeryPath = (bakery) => `/bakery/${encodeURIComponent(bakery.slug ?? bakerySlug(bakery.name))}`;

// Two shops can have the same name. The first one added keeps /bakery/<name>, so links that
// exist stay right; a later one gets its street in the address too.
export const withBakerySlugs = (bakeries) => {
  const slugs = new Map();
  const taken = new Set();
  for (const { id, name, streetName, streetNumber } of bakeries.toSorted((a, b) => a.id - b.id)) {
    const plain = bakerySlug(name);
    const withStreet = bakerySlug([name, streetName, streetNumber].filter(Boolean).join(' '));
    const slug = [plain, withStreet].find((s) => !taken.has(s)) ?? `${withStreet}-${id}`;
    taken.add(slug);
    slugs.set(id, slug);
  }
  return bakeries.map((bakery) => ({ ...bakery, slug: slugs.get(bakery.id) }));
};
export const productPath = (id) => `/product/${encodeURIComponent(id)}`;

export const absoluteUrl = (pathOrUrl) => {
  if (!pathOrUrl) return SITE_URL;
  if (/^https?:\/\//i.test(pathOrUrl)) return pathOrUrl;
  return `${SITE_URL}${pathOrUrl.startsWith('/') ? '' : '/'}${pathOrUrl}`;
};

const withSiteName = (title) => (title ? `${title} | ${SITE_NAME}` : SITE_NAME);

// API fields come camelCase from the backend; accept snake_case too.
// A link to somewhere outside the site, or undefined. Only http(s) URLs pass, so a
// stored "javascript:" or "data:" value can never become a clickable href.
export const httpUrl = (value) => {
  if (typeof value !== 'string') return undefined;
  try {
    const url = new URL(value.trim());
    return url.protocol === 'https:' || url.protocol === 'http:' ? url.href : undefined;
  } catch {
    return undefined;
  }
};

const pick = (obj, ...keys) => {
  for (const key of keys) {
    if (obj?.[key] !== undefined && obj?.[key] !== null) return obj[key];
  }
  return undefined;
};

export const ratingOf = (item) => {
  const value = Number(pick(item, 'averageRating', 'average_rating'));
  const count = Number(pick(item, 'reviewCount', 'review_count'));
  return {
    value: Number.isFinite(value) && value > 0 ? Math.round(value * 10) / 10 : null,
    count: Number.isFinite(count) ? count : 0,
  };
};

const aggregateRating = ({ value, count }) =>
  value && count > 0
    ? {
        '@type': 'AggregateRating',
        ratingValue: value,
        reviewCount: count,
        bestRating: 10,
        worstRating: 1,
      }
    : undefined;

export const bakeryAddress = (bakery) => {
  const street = [pick(bakery, 'streetName', 'street_name'), pick(bakery, 'streetNumber', 'street_number')]
    .filter(Boolean)
    .join(' ');
  const zip = pick(bakery, 'zipCode', 'zip_code');
  return { street, zip, text: [street, zip].filter(Boolean).join(', ') };
};

const ratingSentence = ({ value, count }) =>
  value && count > 0
    ? `Rated ${value}/10 from ${count} review${count === 1 ? '' : 's'}`
    : 'Not rated yet';

// Static routes. noindex pages are private or forms: no value in search results.
const STATIC_PAGES = {
  '/': {
    title: null,
    description: DEFAULT_DESCRIPTION,
  },
  '/bakery-rankings': {
    title: 'Best bakeries in Copenhagen, ranked',
    description:
      'Every independent bakery in Copenhagen on CRUMB. COMPASS, ranked by reviewers on a 1 to 10 scale for taste, service, price and atmosphere.',
  },
  '/product-categories': {
    title: 'Pastry and bread rankings by category',
    description:
      'Find the best cinnamon swirls, croissants, sourdough and more in Copenhagen. Pick a category to see every pastry ranked out of 10.',
  },
  '/product-rankings': {
    title: 'Best pastries in Copenhagen, ranked',
    description:
      'The best-rated pastries and breads from Copenhagen bakeries, ranked by CRUMB. COMPASS reviewers on a 1 to 10 scale.',
  },
  '/privacy-policy': {
    title: 'Privacy policy',
    description: 'How CRUMB. COMPASS collects, uses and protects your data.',
  },
  '/photo-credits': { title: 'Photo credits', noindex: true },
  '/login': { title: 'Log in', noindex: true },
  '/signup': { title: 'Sign up', noindex: true },
  '/forgot-password': { title: 'Reset your password', noindex: true },
  '/reset-password': { title: 'Choose a new password', noindex: true },
  '/profile': { title: 'Your profile', noindex: true },
  '/bakery-rating': { title: 'Rate a bakery', noindex: true },
  '/product-rating': { title: 'Rate a pastry', noindex: true },
  '/admin-dashboard': { title: 'Admin', noindex: true },
};

export const INDEXABLE_STATIC_PATHS = Object.entries(STATIC_PAGES)
  .filter(([, page]) => !page.noindex)
  .map(([path]) => path);

export const STATIC_PATHS = Object.keys(STATIC_PAGES);

const organizationJsonLd = () => ({
  '@type': 'Organization',
  '@id': `${SITE_URL}/#organization`,
  name: SITE_NAME,
  alternateName: SITE_ALTERNATE_NAMES,
  url: SITE_URL,
  logo: absoluteUrl('/android-chrome-512x512.png'),
  email: 'support@crumbcompass.dk',
});

const websiteJsonLd = () => ({
  '@type': 'WebSite',
  '@id': `${SITE_URL}/#website`,
  name: SITE_NAME,
  alternateName: SITE_ALTERNATE_NAMES,
  url: SITE_URL,
  description: DEFAULT_DESCRIPTION,
  inLanguage: 'en',
  publisher: { '@id': `${SITE_URL}/#organization` },
});

// key: an entry of STATIC_PAGES. path: the canonical path, when it differs
// from the key (e.g. /product-rankings/3 uses the /product-rankings text).
export const staticPageMeta = (key, path = key) => {
  const page = STATIC_PAGES[key] || STATIC_PAGES['/'];
  return {
    title: withSiteName(page.title),
    description: page.description || DEFAULT_DESCRIPTION,
    path,
    image: DEFAULT_IMAGE,
    imageAlt: DEFAULT_IMAGE_ALT,
    type: 'website',
    noindex: Boolean(page.noindex),
    jsonLd:
      key === '/'
        ? { '@context': 'https://schema.org', '@graph': [websiteJsonLd(), organizationJsonLd()] }
        : null,
  };
};

// A bakery's best-rated products, for "what to order". Only rated ones count:
// recommending an unrated pastry would be a guess.
export const whatToOrder = (products = [], limit = 3) =>
  products
    .filter((p) => ratingOf(p).value && ratingOf(p).count > 0)
    .sort((a, b) => ratingOf(b).value - ratingOf(a).value || ratingOf(b).count - ratingOf(a).count)
    .slice(0, limit);

const breadcrumbJsonLd = (items) => ({
  '@type': 'BreadcrumbList',
  itemListElement: items.map(([name, path], index) => ({
    '@type': 'ListItem',
    position: index + 1,
    name,
    item: absoluteUrl(path),
  })),
});

// Best rated first; equal ratings put more reviews first, then by name.
export const byRating = (a, b) => {
  const ra = ratingOf(a);
  const rb = ratingOf(b);
  return (rb.value || 0) - (ra.value || 0) || rb.count - ra.count || String(a.name).localeCompare(String(b.name));
};

// /bakeries-in/<slug>: the bakeries of one neighbourhood, best rated first.
// bakeries: that neighbourhood's bakeries. updated: ISO date the list was built.
export const neighbourhoodMeta = (area, bakeries = [], updated) => {
  const path = neighbourhoodPath(area);
  const title = `Best bakeries in ${area.short}, Copenhagen`;
  const count = bakeries.length;
  const description = [
    `${count ? `${count} independent ${count === 1 ? 'bakery' : 'bakeries'}` : 'Independent bakeries'} in ${area.name}`,
    `(postcode ${postcodeText(area)}${area.postal.startsWith('København') ? ` ${area.postal}` : ''}), near ${area.landmarks},`,
    'ranked by CRUMB. COMPASS reviewers out of 10.',
  ].join(' ');
  const sorted = [...bakeries].sort(byRating);

  return {
    title: withSiteName(title),
    description,
    path,
    image: DEFAULT_IMAGE,
    imageAlt: DEFAULT_IMAGE_ALT,
    type: 'website',
    noindex: false,
    jsonLd: {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'CollectionPage',
          '@id': `${absoluteUrl(path)}#page`,
          name: title,
          url: absoluteUrl(path),
          description,
          inLanguage: 'en',
          dateModified: updated || undefined,
          isPartOf: { '@id': `${SITE_URL}/#website` },
          about: { '@type': 'Place', name: `${area.short}, Copenhagen`, address: { '@type': 'PostalAddress', addressLocality: 'Copenhagen', addressCountry: 'DK' } },
          mainEntity: {
            '@type': 'ItemList',
            itemListOrder: 'https://schema.org/ItemListOrderDescending',
            numberOfItems: sorted.length,
            itemListElement: sorted.map((bakery, index) => ({
              '@type': 'ListItem',
              position: index + 1,
              name: bakery.name,
              url: absoluteUrl(bakeryPath(bakery)),
            })),
          },
        },
        breadcrumbJsonLd([
          [SITE_NAME, '/'],
          ['Best bakeries in Copenhagen', '/bakery-rankings'],
          [area.short, path],
        ]),
      ],
    },
  };
};

// products: optional list of this bakery's products, for the menu in JSON-LD.
export const bakeryMeta = (bakery, products = []) => {
  const name = pick(bakery, 'name') || 'Bakery';
  const path = bakeryPath({ ...bakery, name });
  const rating = ratingOf(bakery);
  const address = bakeryAddress(bakery);
  const image = pick(bakery, 'imageUrl', 'image_url');
  const website = httpUrl(pick(bakery, 'websiteUrl', 'website_url'));

  const area = neighbourhoodOf(address.zip);
  const where = area === OTHER_AREA ? 'Copenhagen' : `${area.short}, Copenhagen`;
  const order = whatToOrder(products);

  const description = [
    `${name} is an independent bakery in ${where}${address.text ? ` at ${address.text}` : ''}.`,
    `${ratingSentence(rating)} on CRUMB. COMPASS.`,
    order.length ? `Top-rated here: ${order.map((p) => p.name).join(', ')}.` : '',
  ]
    .filter(Boolean)
    .join(' ');

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Bakery',
    '@id': `${absoluteUrl(path)}#bakery`,
    name,
    url: absoluteUrl(path),
    description,
    image: image ? absoluteUrl(image) : undefined,
    sameAs: website ? [website] : undefined,
    address: {
      '@type': 'PostalAddress',
      streetAddress: address.street || undefined,
      postalCode: address.zip || undefined,
      addressLocality: 'Copenhagen',
      addressCountry: 'DK',
    },
    containedInPlace:
      area === OTHER_AREA
        ? undefined
        : { '@type': 'Place', name: `${area.short}, Copenhagen`, url: absoluteUrl(neighbourhoodPath(area)) },
    aggregateRating: aggregateRating(rating),
    hasMenu: products.length
      ? {
          '@type': 'Menu',
          hasMenuItem: products.map((product) => ({
            '@type': 'MenuItem',
            name: product.name,
            url: absoluteUrl(productPath(product.id)),
          })),
        }
      : undefined,
  };

  return {
    title: withSiteName(`${name}: reviews and ratings`),
    description,
    path,
    image: image || DEFAULT_IMAGE,
    imageAlt: image ? name : DEFAULT_IMAGE_ALT,
    type: 'website',
    noindex: false,
    jsonLd,
  };
};

export const productMeta = (product, bakery) => {
  const name = pick(product, 'name') || 'Pastry';
  const id = pick(product, 'id');
  const path = productPath(id);
  const rating = ratingOf(product);
  const bakeryName = pick(bakery, 'name');
  const image = pick(product, 'imageUrl', 'image_url');
  const own = pick(product, 'description');

  const description = [
    `${name}${bakeryName ? ` from ${bakeryName}` : ''} in Copenhagen.`,
    `${ratingSentence(rating)} on CRUMB. COMPASS.`,
    own ? String(own).trim() : '',
  ]
    .filter(Boolean)
    .join(' ')
    .slice(0, 300);

  // Product with aggregateRating is valid for Google review snippets.
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    '@id': `${absoluteUrl(path)}#product`,
    name,
    url: absoluteUrl(path),
    description,
    image: image ? absoluteUrl(image) : undefined,
    brand: bakeryName ? { '@type': 'Brand', name: bakeryName } : undefined,
    aggregateRating: aggregateRating(rating),
    isRelatedTo: bakeryName
      ? { '@type': 'Bakery', name: bakeryName, url: absoluteUrl(bakeryPath(bakery)) }
      : undefined,
  };

  return {
    title: withSiteName(bakeryName ? `${name} from ${bakeryName}` : name),
    description,
    path,
    image: image || DEFAULT_IMAGE,
    imageAlt: image ? name : DEFAULT_IMAGE_ALT,
    type: 'website',
    noindex: false,
    jsonLd,
  };
};

// JSON.stringify drops undefined fields, so optional schema.org fields vanish.
// "<" is escaped so the JSON can't close the <script> it sits in.
export const serializeJsonLd = (data) => JSON.stringify(data).replace(/</g, '\\u003c');

// The <head> tags for a page, as [tagName, attributes] pairs. The browser hook
// turns them into elements; the prerender script into HTML.
export const headTags = (meta) => {
  // path null: the SPA fallback shell (index.html), served for every route
  // that has no prerendered file, so it must not claim a canonical URL.
  const url = meta.path ? absoluteUrl(meta.path) : null;
  const image = absoluteUrl(meta.image || DEFAULT_IMAGE);
  const isDefaultImage = !meta.image || meta.image === DEFAULT_IMAGE;
  const tags = [
    ['meta', { name: 'description', content: meta.description }],
    ['meta', { property: 'og:site_name', content: SITE_NAME }],
    ['meta', { property: 'og:type', content: meta.type || 'website' }],
    ['meta', { property: 'og:title', content: meta.title }],
    ['meta', { property: 'og:description', content: meta.description }],
    ['meta', { property: 'og:image', content: image }],
    ['meta', { property: 'og:image:alt', content: meta.imageAlt || DEFAULT_IMAGE_ALT }],
    ['meta', { name: 'twitter:card', content: 'summary_large_image' }],
  ];
  if (url) {
    tags.push(['link', { rel: 'canonical', href: url }]);
    tags.push(['meta', { property: 'og:url', content: url }]);
  }
  if (isDefaultImage) {
    tags.push(['meta', { property: 'og:image:width', content: '1200' }]);
    tags.push(['meta', { property: 'og:image:height', content: '630' }]);
  }
  if (meta.noindex) tags.push(['meta', { name: 'robots', content: 'noindex' }]);
  return tags;
};
