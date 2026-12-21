#!/usr/bin/env node
// Runs after `vite build`. Writes a static HTML file per public page so search
// engines, AI crawlers and link previews get the page's title, description,
// Open Graph tags, JSON-LD and a plain-HTML summary without running JavaScript.
// React replaces the summary when the app loads; nothing is hydrated.
//
// Also writes one page per Copenhagen neighbourhood that has a bakery
// (/bakeries-in/<slug>, "best bakeries in Nørrebro"), dist/sitemap.xml and dist/llms.txt.
//
// Bakery and product pages need the API: set PRERENDER_API_URL to the backend's
// /api/v1 root (e.g. https://crumbcompass-api-staging.onrender.com/api/v1).
// Without it, or if the API can't be reached, only the static pages are written
// and the build still succeeds; those routes then fall back to the SPA shell.

import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  INDEXABLE_STATIC_PATHS,
  STATIC_PATHS,
  SITE_NAME,
  SITE_URL,
  absoluteUrl,
  bakeryAddress,
  bakeryMeta,
  bakeryPath,
  bakerySlug,
  headTags,
  httpUrl,
  neighbourhoodMeta,
  productMeta,
  productPath,
  ratingOf,
  serializeJsonLd,
  staticPageMeta,
  whatToOrder,
} from '../src/seo/meta.js';
import { NEIGHBOURHOODS, OTHER_AREA, neighbourhoodOf, neighbourhoodPath } from '../src/seo/neighbourhoods.js';
import { buildLlmsTxt } from '../src/seo/llms.js';

const DIST = resolve(dirname(fileURLToPath(import.meta.url)), '..', 'dist');
const API_URL = (process.env.PRERENDER_API_URL || '').replace(/\/$/, '');
const TIMEOUT_MS = 90_000; // a sleeping free Render instance can take ~1 minute to wake
const PAGE_SIZE = 100; // the API's max limit

const log = (...args) => console.log('[prerender]', ...args);

const escapeHtml = (value) =>
  String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

const renderHead = (meta) => {
  const lines = [`<title>${escapeHtml(meta.title)}</title>`];
  for (const [tag, attrs] of headTags(meta)) {
    const attrText = Object.entries(attrs)
      .map(([name, value]) => `${name}="${escapeHtml(value)}"`)
      .join(' ');
    lines.push(`<${tag} ${attrText} data-seo />`);
  }
  if (meta.jsonLd) {
    lines.push(`<script type="application/ld+json" data-seo>${serializeJsonLd(meta.jsonLd)}</script>`);
  }
  return lines.map((line) => `  ${line}`).join('\n');
};

const SEO_BLOCK = /<!-- seo:start[\s\S]*?<!-- seo:end -->/;
const ROOT = '<div id="root"></div>';

const renderPage = (template, meta, body = '') => {
  if (!SEO_BLOCK.test(template) || !template.includes(ROOT)) {
    throw new Error('index.html is missing the seo:start/seo:end block or the empty #root');
  }
  const head = `<!-- seo:start (prerendered) -->\n${renderHead(meta)}\n  <!-- seo:end -->`;
  const html = template.replace(SEO_BLOCK, () => head);
  return body ? html.replace(ROOT, () => `<div id="root">${body}</div>`) : html;
};

// "/bakery/a%20b" -> dist/bakery/a b/index.html (servers decode before the file lookup).
const fileFor = (path) => join(DIST, ...decodeURIComponent(path).split('/').filter(Boolean), 'index.html');

const write = async (path, html) => {
  const file = fileFor(path);
  await mkdir(dirname(file), { recursive: true });
  await writeFile(file, html);
};

const ratingText = (item) => {
  const { value, count } = ratingOf(item);
  return value && count > 0 ? `${value}/10 (${count} review${count === 1 ? '' : 's'})` : 'not rated yet';
};

const byRating = (a, b) => (ratingOf(b).value || 0) - (ratingOf(a).value || 0);

// ---------- API ----------

const getJson = async (path) => {
  for (let attempt = 1; attempt <= 2; attempt += 1) {
    try {
      const res = await fetch(`${API_URL}${path}`, { signal: AbortSignal.timeout(TIMEOUT_MS) });
      if (!res.ok) throw new Error(`${res.status} ${res.statusText}`);
      return await res.json();
    } catch (err) {
      if (attempt === 2) throw new Error(`GET ${path} failed: ${err.message}`, { cause: err });
      log(`GET ${path} failed (${err.message}), retrying`);
    }
  }
  return null;
};

const getAll = async (path) => {
  const items = [];
  for (let skip = 0; ; skip += PAGE_SIZE) {
    const page = await getJson(`${path}?skip=${skip}&limit=${PAGE_SIZE}`);
    const list = Array.isArray(page) ? page : [];
    items.push(...list);
    if (list.length < PAGE_SIZE) return items;
  }
};

const loadData = async () => {
  if (!API_URL) {
    log('PRERENDER_API_URL is not set: skipping bakery and product pages.');
    return { bakeries: [], products: [] };
  }
  try {
    log(`Fetching bakeries and products from ${API_URL}`);
    const bakeries = await getAll('/bakeries');
    const products = await getAll('/products');
    return { bakeries, products };
  } catch (err) {
    log(`WARNING: ${err.message}. Skipping bakery and product pages; they fall back to the SPA shell.`);
    return { bakeries: [], products: [] };
  }
};

// ---------- page bodies (plain HTML for crawlers) ----------

const bakeryListItem = (bakery) =>
  `<li><a href="${escapeHtml(bakeryPath(bakery.name))}">${escapeHtml(bakery.name)}</a>: ` +
  `${escapeHtml(ratingText(bakery))}${bakeryAddress(bakery).text ? `, ${escapeHtml(bakeryAddress(bakery).text)}` : ''}</li>`;

const productListItem = (product, bakery) =>
  `<li><a href="${escapeHtml(productPath(product.id))}">${escapeHtml(product.name)}</a>` +
  `${bakery ? ` from ${escapeHtml(bakery.name)}` : ''}: ${escapeHtml(ratingText(product))}</li>`;

const staticBody = (path, meta, { bakeries, products, bakeryById }) => {
  const heading = `<h1>${escapeHtml(meta.title.replace(` | ${SITE_NAME}`, ''))}</h1><p>${escapeHtml(meta.description)}</p>`;
  if (path === '/bakery-rankings' && bakeries.length) {
    return `<main>${heading}<ol>${[...bakeries].sort(byRating).map(bakeryListItem).join('')}</ol></main>`;
  }
  if (path === '/product-rankings' && products.length) {
    const top = [...products].sort(byRating).slice(0, 100);
    return `<main>${heading}<ol>${top.map((p) => productListItem(p, bakeryById.get(p.bakeryId))).join('')}</ol></main>`;
  }
  return '';
};

const TODAY = new Date().toISOString().slice(0, 10);

const areaLink = (area) =>
  area === OTHER_AREA ? 'Copenhagen' : `<a href="${escapeHtml(neighbourhoodPath(area))}">${escapeHtml(area.short)}</a>, Copenhagen`;

const orderText = (products) => {
  const order = whatToOrder(products);
  return order.length
    ? `What to order: ${order.map((p) => `<a href="${escapeHtml(productPath(p.id))}">${escapeHtml(p.name)}</a> (${escapeHtml(ratingText(p))})`).join(', ')}.`
    : '';
};

const bakeryBody = (bakery, products) => {
  const address = bakeryAddress(bakery).text;
  const area = neighbourhoodOf(bakeryAddress(bakery).zip);
  const website = httpUrl(bakery.websiteUrl || bakery.website_url);
  const order = orderText(products);
  return [
    '<main>',
    `<h1>${escapeHtml(bakery.name)}</h1>`,
    `<p>Independent bakery in ${areaLink(area)}${address ? `, ${escapeHtml(address)}` : ''}.</p>`,
    `<p>CRUMB. COMPASS rating: ${escapeHtml(ratingText(bakery))}.</p>`,
    order ? `<p>${order}</p>` : '',
    website ? `<p><a href="${escapeHtml(website)}" rel="noopener">Bakery website</a></p>` : '',
    products.length
      ? `<h2>Rated pastries and bread</h2><ul>${[...products].sort(byRating).map((p) => productListItem(p)).join('')}</ul>`
      : '',
    '</main>',
  ].join('');
};

// The bakeries of one neighbourhood, each with its address, rating and what to order.
const neighbourhoodBody = (area, meta, bakeries, productsByBakery) =>
  [
    '<main>',
    `<nav aria-label="Breadcrumbs"><ol><li><a href="/">${escapeHtml(SITE_NAME)}</a></li><li><a href="/bakery-rankings">Best bakeries in Copenhagen</a></li><li><a href="${escapeHtml(meta.path)}" aria-current="page">${escapeHtml(area.short)}</a></li></ol></nav>`,
    `<h1>${escapeHtml(meta.title.replace(` | ${SITE_NAME}`, ''))}</h1>`,
    `<p>${escapeHtml(meta.description)}</p>`,
    `<p>Updated ${TODAY}. Ratings come from CRUMB. COMPASS reviewers; each bakery's page has the latest reviews. Check opening hours on the bakery's own website before you go.</p>`,
    '<ol>',
    ...[...bakeries].sort(byRating).map((bakery) => {
      const address = bakeryAddress(bakery).text;
      const order = orderText(productsByBakery.get(bakery.id) || []);
      return (
        `<li><h2><a href="${escapeHtml(bakeryPath(bakery.name))}">${escapeHtml(bakery.name)}</a></h2>` +
        `<p>${address ? `${escapeHtml(address)}. ` : ''}Rating: ${escapeHtml(ratingText(bakery))}.</p>` +
        `${order ? `<p>${order}</p>` : ''}</li>`
      );
    }),
    '</ol>',
    '</main>',
  ].join('');

const productBody = (product, bakery) =>
  [
    '<main>',
    `<h1>${escapeHtml(product.name)}</h1>`,
    bakery
      ? `<p>From <a href="${escapeHtml(bakeryPath(bakery.name))}">${escapeHtml(bakery.name)}</a>, Copenhagen.</p>`
      : '',
    `<p>CRUMB. COMPASS rating: ${escapeHtml(ratingText(product))}.</p>`,
    product.description ? `<p>${escapeHtml(product.description)}</p>` : '',
    '</main>',
  ].join('');

// ---------- sitemap (llms.txt is built in src/seo/llms.js) ----------

const sitemap = (entries) =>
  [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...entries.map(({ path, lastmod }) =>
      `  <url><loc>${escapeHtml(absoluteUrl(path))}</loc>${lastmod ? `<lastmod>${escapeHtml(lastmod.slice(0, 10))}</lastmod>` : ''}</url>`
    ),
    '</urlset>',
    '',
  ].join('\n');

// ---------- main ----------

const main = async () => {
  const template = await readFile(join(DIST, 'index.html'), 'utf8');
  const data = await loadData();
  const bakeryById = new Map(data.bakeries.map((b) => [b.id, b]));
  const ctx = { ...data, bakeryById };
  const sitemapEntries = [];

  // The SPA shell: served for every route without a prerendered file, so it
  // gets the home page's text but no canonical URL (see headTags).
  await writeFile(join(DIST, 'index.html'), renderPage(template, { ...staticPageMeta('/'), path: null }));
  sitemapEntries.push({ path: '/' });

  for (const path of STATIC_PATHS.filter((p) => p !== '/')) {
    const meta = staticPageMeta(path);
    await write(path, renderPage(template, meta, staticBody(path, meta, ctx)));
    if (INDEXABLE_STATIC_PATHS.includes(path)) sitemapEntries.push({ path });
  }

  const productsByBakery = new Map();
  for (const product of data.products) {
    if (!productsByBakery.has(product.bakeryId)) productsByBakery.set(product.bakeryId, []);
    productsByBakery.get(product.bakeryId).push(product);
  }

  const seenSlugs = new Set();
  let bakeryPages = 0;
  for (const bakery of data.bakeries) {
    const slug = bakerySlug(bakery.name);
    // The app resolves a slug to the first bakery with that name; skip unsafe
    // or duplicate slugs rather than write outside dist or overwrite a page.
    if (!slug || slug.includes('/') || slug.startsWith('.') || seenSlugs.has(slug)) {
      log(`Skipping bakery ${bakery.id} (${bakery.name}): slug "${slug}" is unsafe or duplicate`);
      continue;
    }
    seenSlugs.add(slug);
    const products = productsByBakery.get(bakery.id) || [];
    const meta = bakeryMeta(bakery, products);
    await write(meta.path, renderPage(template, meta, bakeryBody(bakery, products)));
    sitemapEntries.push({ path: meta.path, lastmod: bakery.updatedAt || bakery.updated_at });
    bakeryPages += 1;
  }

  // Only neighbourhoods with at least one bakery get a page: an empty list helps nobody.
  let areaPages = 0;
  for (const area of NEIGHBOURHOODS) {
    const bakeries = data.bakeries.filter((b) => neighbourhoodOf(bakeryAddress(b).zip) === area);
    if (!bakeries.length) continue;
    const meta = neighbourhoodMeta(area, bakeries, TODAY);
    await write(meta.path, renderPage(template, meta, neighbourhoodBody(area, meta, bakeries, productsByBakery)));
    sitemapEntries.push({ path: meta.path, lastmod: TODAY });
    areaPages += 1;
  }

  for (const product of data.products) {
    const bakery = bakeryById.get(product.bakeryId);
    const meta = productMeta(product, bakery);
    await write(meta.path, renderPage(template, meta, productBody(product, bakery)));
    sitemapEntries.push({ path: meta.path, lastmod: product.updated_at || product.updatedAt });
  }

  await writeFile(join(DIST, 'sitemap.xml'), sitemap(sitemapEntries));
  await writeFile(join(DIST, 'llms.txt'), buildLlmsTxt(ctx));
  log(
    `Wrote ${STATIC_PATHS.length} static pages, ${bakeryPages} bakery pages, ${areaPages} neighbourhood pages, ` +
      `${data.products.length} product pages, ` +
      `sitemap.xml (${sitemapEntries.length} URLs) and llms.txt for ${SITE_URL}`
  );
};

main().catch((err) => {
  console.error('[prerender] failed:', err);
  process.exit(1);
});
