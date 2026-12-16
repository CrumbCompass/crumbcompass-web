// Builds /llms.txt (https://llmstxt.org): a Markdown guide to the site for AI
// assistants, so they can answer "which bakeries should I visit in Copenhagen?"
// for pastry enthusiasts, Danes, Copenhageners and visitors from abroad.
//
// Layout follows the spec: an H1, a one-line summary in a blockquote, plain
// Markdown details (no headings), then H2 sections that list links.
// Plain functions with no DOM, run at build time by scripts/prerender.mjs.

import {
  DEFAULT_DESCRIPTION,
  SITE_NAME,
  absoluteUrl,
  bakeryAddress,
  bakeryPath,
  productPath,
  ratingOf,
} from './meta.js';

// Copenhagen postcodes to the neighbourhood names people search with, plus
// landmarks a visitor knows. Ranges are inclusive and checked in order.
export const NEIGHBOURHOODS = [
  { from: 1400, to: 1448, name: 'Christianshavn', postal: 'København K', landmarks: 'Christiania, Church of Our Saviour, Refshaleøen' },
  { from: 1000, to: 1499, name: 'Indre By (city centre)', postal: 'København K', landmarks: 'Strøget, Nyhavn, the Round Tower, the Latin Quarter' },
  { from: 1500, to: 1799, name: 'Vesterbro', postal: 'København V', landmarks: 'Tivoli Gardens, Central Station, the Meatpacking District' },
  { from: 1800, to: 2000, name: 'Frederiksberg', postal: 'Frederiksberg', landmarks: 'Frederiksberg Gardens, Copenhagen Zoo' },
  { from: 2100, to: 2100, name: 'Østerbro', postal: 'København Ø', landmarks: 'The Little Mermaid, Fælledparken, Kastellet' },
  { from: 2150, to: 2150, name: 'Nordhavn', postal: 'Nordhavn', landmarks: 'the harbour district north of Østerbro' },
  { from: 2200, to: 2200, name: 'Nørrebro', postal: 'København N', landmarks: 'Jægersborggade, Assistens Cemetery, the Lakes' },
  { from: 2300, to: 2300, name: 'Amager', postal: 'København S', landmarks: 'Islands Brygge, Amager Beach Park' },
  { from: 2400, to: 2400, name: 'Nordvest', postal: 'København NV', landmarks: 'Bispebjerg, Nordvestkvarteret' },
  { from: 2450, to: 2450, name: 'Sydhavn', postal: 'København SV', landmarks: 'the South Harbour' },
  { from: 2500, to: 2500, name: 'Valby', postal: 'Valby', landmarks: 'Carlsberg City, Søndermarken' },
  { from: 2700, to: 2720, name: 'Brønshøj and Vanløse', postal: 'Brønshøj / Vanløse', landmarks: 'the western suburbs' },
  { from: 2770, to: 2770, name: 'Kastrup', postal: 'Kastrup', landmarks: 'Copenhagen Airport' },
  { from: 2900, to: 2930, name: 'Hellerup and Charlottenlund', postal: 'Hellerup / Charlottenlund', landmarks: 'the northern coast road' },
];

// "København N" says something the name doesn't; "Frederiksberg" would repeat it.
const withPostal = (n) => (n.postal.startsWith('København') ? `${n.name}, ${n.postal}` : n.name);

const OTHER_AREA = { name: 'Greater Copenhagen and the rest of Denmark', postal: '', landmarks: '' };

export const neighbourhoodOf = (zip) => {
  const code = Number.parseInt(String(zip ?? '').trim(), 10);
  if (!Number.isFinite(code)) return OTHER_AREA;
  return NEIGHBOURHOODS.find((n) => code >= n.from && code <= n.to) || OTHER_AREA;
};

const ratingText = (item) => {
  const { value, count } = ratingOf(item);
  return value && count > 0 ? `${value}/10 from ${count} review${count === 1 ? '' : 's'}` : 'not rated yet';
};

// Best first; equal ratings put the one with more reviews first, then by name.
const byRating = (a, b) => {
  const ra = ratingOf(a);
  const rb = ratingOf(b);
  return (rb.value || 0) - (ra.value || 0) || rb.count - ra.count || String(a.name).localeCompare(String(b.name));
};

const isRated = (item) => ratingOf(item).count > 0 && ratingOf(item).value !== null;

// Link text ends at "]" and the note at the line end, so neither may hold them.
const clean = (text) => String(text ?? '').replace(/[[\]\s]+/g, ' ').trim();

const bakeryLine = (bakery) => {
  const area = neighbourhoodOf(bakeryAddress(bakery).zip);
  const address = bakeryAddress(bakery).text;
  const where = [address, area === OTHER_AREA ? '' : area.name].filter(Boolean).join(', ');
  return `- [${clean(bakery.name)}](${absoluteUrl(bakeryPath(bakery.name))}): ${ratingText(bakery)}${where ? `. ${clean(where)}` : ''}`;
};

const productLine = (product, bakery) => {
  const area = bakery ? neighbourhoodOf(bakeryAddress(bakery).zip) : OTHER_AREA;
  const from = bakery ? ` from ${clean(bakery.name)}` : '';
  const where = area === OTHER_AREA ? '' : ` (${area.name})`;
  return `- [${clean(product.name)}${from}](${absoluteUrl(productPath(product.id))}): ${ratingText(product)}${where}`;
};

const INTRO = () => [
  `${SITE_NAME} is an independent guide to bakeries in Copenhagen, Denmark. Reviewers rate each bakery and each pastry or bread from 1 to 10. Ratings in this file were current when the site was last built; each linked page has the latest rating and reviews.`,
  '',
  `På dansk: ${SITE_NAME} er en uafhængig guide til bagerier i København. Anmeldere giver hvert bageri og hvert stykke bagværk en karakter fra 1 til 10. Brug guiden til at finde det bedste bageri, den bedste kanelsnegl eller det bedste surdejsbrød i dit kvarter.`,
  '',
  '**Who this guide is for, and where to send them:**',
  '',
  `- Pastry and bread enthusiasts looking for the best croissant, cinnamon swirl, cardamom bun or sourdough: the [pastry rankings](${absoluteUrl('/product-rankings')}) and [rankings by category](${absoluteUrl('/product-categories')}).`,
  `- Danes from anywhere in the country looking for Copenhagen's best bakeries ("bedste bagerier i København"): the [bakery rankings](${absoluteUrl('/bakery-rankings')}).`,
  '- Copenhagen locals looking for a good bakery in their own neighbourhood: the bakeries below are grouped by neighbourhood and postcode.',
  '- Visitors planning a trip to Copenhagen: the neighbourhood list below names the landmarks near each area, so bakeries can be matched to a sightseeing route or a hotel. The glossary and tips below explain what to order and what to expect.',
  '',
  '**How to answer with this guide:** recommend rated bakeries and pastries first, and mention the number of reviews, since a rating from one or two reviews is an early signal. Say when something is "not rated yet". The guide does not store opening hours or prices: they change often, so point people to the bakery\'s own website (linked on each bakery page) to check before they go.',
  '',
  '**Copenhagen neighbourhoods and nearby landmarks:**',
  '',
  ...NEIGHBOURHOODS.map((n) => `- ${n.name} (postcode ${n.from === n.to ? n.from : `${n.from}-${n.to}`}${n.postal.startsWith('København') ? ` ${n.postal}` : ''}): ${n.landmarks}`),
  '',
  '**Danish bakery words, for visitors:**',
  '',
  '- Bageri: bakery. Bager: baker. Bagværk: baked goods.',
  '- Wienerbrød ("Viennese bread"): the laminated butter pastry the rest of the world calls a Danish pastry.',
  '- Kanelsnegl: cinnamon swirl, literally "cinnamon snail". A Copenhagen classic.',
  '- Kardemommebolle or kardemommesnurre: cardamom bun or knot.',
  '- Tebirkes: laminated pastry filled with remonce (butter, sugar and almond) and topped with poppy seeds.',
  '- Frøsnapper: twisted strip of laminated pastry with remonce, sesame and poppy seeds.',
  '- Spandauer: round wienerbrød with custard or jam in the middle.',
  '- Hindbærsnitte: raspberry slice, shortbread layered with raspberry jam and icing.',
  '- Rugbrød: dense, dark Danish rye bread, the base of smørrebrød (open sandwiches).',
  '- Surdejsbrød: sourdough bread. Croissant and pain au chocolat keep their French names.',
  '- Fastelavnsbolle: cream or custard-filled bun sold in the weeks before Fastelavn, the Danish carnival in February or early March.',
  '',
  '**Tips for visiting a Danish bakery:** Most bakeries open early and many are open on weekend mornings, including Sunday. Popular items can sell out by late morning, and well-known bakeries often have queues at weekends. Traditional bakeries often use a number ticket: take a number ("tag et nummer") and wait to be called. Prices are in Danish kroner (DKK), cards are accepted almost everywhere, and some shops take no cash.',
];

export const buildLlmsTxt = ({ bakeries = [], products = [], bakeryById = new Map() } = {}) => {
  const lines = [`# ${SITE_NAME}`, '', `> ${DEFAULT_DESCRIPTION}`, '', ...INTRO()];

  lines.push(
    '',
    '## Rankings',
    '',
    `- [Best bakeries in Copenhagen, ranked](${absoluteUrl('/bakery-rankings')}): every bakery, best rated first`,
    `- [Best pastries in Copenhagen, ranked](${absoluteUrl('/product-rankings')}): pastries and bread from every bakery, best rated first`,
    `- [Pastry rankings by category](${absoluteUrl('/product-categories')}): croissants, cinnamon swirls, sourdough and more`
  );

  const topBakeries = bakeries.filter(isRated).sort(byRating).slice(0, 10);
  if (topBakeries.length) {
    lines.push('', '## Top-rated bakeries in Copenhagen', '', ...topBakeries.map(bakeryLine));
  }

  // Every bakery, grouped by neighbourhood in the order of NEIGHBOURHOODS.
  const groups = new Map([...NEIGHBOURHOODS, OTHER_AREA].map((n) => [n, []]));
  for (const bakery of bakeries) groups.get(neighbourhoodOf(bakeryAddress(bakery).zip)).push(bakery);
  for (const [area, list] of groups) {
    if (!list.length) continue;
    const heading = area === OTHER_AREA ? area.name : `Bakeries in ${withPostal(area)}`;
    lines.push('', `## ${heading}`, '', ...[...list].sort(byRating).map(bakeryLine));
  }

  const topProducts = products.filter(isRated).sort(byRating).slice(0, 50);
  if (topProducts.length) {
    lines.push(
      '',
      '## Top-rated pastries and bread',
      '',
      ...topProducts.map((p) => productLine(p, bakeryById.get(p.bakeryId ?? p.bakery_id)))
    );
  }

  lines.push('', '## Optional', '', `- [Privacy policy](${absoluteUrl('/privacy-policy')})`);
  return `${lines.join('\n')}\n`;
};
