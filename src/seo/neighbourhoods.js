// Copenhagen neighbourhoods: the names people search with ("best bakery in
// Nørrebro"), their postcodes, and landmarks a visitor knows. Used for the
// /bakeries-in/<slug> pages, bakery pages and llms.txt.
//
// Plain data and functions with no imports, so meta.js and llms.js can both use it.

// Ranges are inclusive and checked in order (Christianshavn sits inside the
// København K range, so it comes first). `short` is the name in page titles.
export const NEIGHBOURHOODS = [
  { slug: 'christianshavn', from: 1400, to: 1448, name: 'Christianshavn', short: 'Christianshavn', postal: 'København K', landmarks: 'Christiania, Church of Our Saviour, Refshaleøen' },
  { slug: 'indre-by', from: 1000, to: 1499, name: 'Indre By (city centre)', short: 'Indre By', postal: 'København K', landmarks: 'Strøget, Nyhavn, the Round Tower, the Latin Quarter' },
  { slug: 'vesterbro', from: 1500, to: 1799, name: 'Vesterbro', short: 'Vesterbro', postal: 'København V', landmarks: 'Tivoli Gardens, Central Station, the Meatpacking District' },
  { slug: 'frederiksberg', from: 1800, to: 2000, name: 'Frederiksberg', short: 'Frederiksberg', postal: 'Frederiksberg', landmarks: 'Frederiksberg Gardens, Copenhagen Zoo' },
  { slug: 'osterbro', from: 2100, to: 2100, name: 'Østerbro', short: 'Østerbro', postal: 'København Ø', landmarks: 'The Little Mermaid, Fælledparken, Kastellet' },
  { slug: 'nordhavn', from: 2150, to: 2150, name: 'Nordhavn', short: 'Nordhavn', postal: 'Nordhavn', landmarks: 'the harbour district north of Østerbro' },
  { slug: 'norrebro', from: 2200, to: 2200, name: 'Nørrebro', short: 'Nørrebro', postal: 'København N', landmarks: 'Jægersborggade, Assistens Cemetery, the Lakes' },
  { slug: 'amager', from: 2300, to: 2300, name: 'Amager', short: 'Amager', postal: 'København S', landmarks: 'Islands Brygge, Amager Beach Park' },
  { slug: 'nordvest', from: 2400, to: 2400, name: 'Nordvest', short: 'Nordvest', postal: 'København NV', landmarks: 'Bispebjerg, Nordvestkvarteret' },
  { slug: 'sydhavn', from: 2450, to: 2450, name: 'Sydhavn', short: 'Sydhavn', postal: 'København SV', landmarks: 'the South Harbour' },
  { slug: 'valby', from: 2500, to: 2500, name: 'Valby', short: 'Valby', postal: 'Valby', landmarks: 'Carlsberg City, Søndermarken' },
  { slug: 'bronshoj-vanlose', from: 2700, to: 2720, name: 'Brønshøj and Vanløse', short: 'Brønshøj and Vanløse', postal: 'Brønshøj / Vanløse', landmarks: 'the western suburbs' },
  { slug: 'kastrup', from: 2770, to: 2770, name: 'Kastrup', short: 'Kastrup', postal: 'Kastrup', landmarks: 'Copenhagen Airport' },
  { slug: 'hellerup-charlottenlund', from: 2900, to: 2930, name: 'Hellerup and Charlottenlund', short: 'Hellerup and Charlottenlund', postal: 'Hellerup / Charlottenlund', landmarks: 'the northern coast road' },
];

// Everything outside the ranges above. Has no page of its own.
export const OTHER_AREA = { slug: null, name: 'Greater Copenhagen and the rest of Denmark', short: '', postal: '', landmarks: '' };

export const neighbourhoodOf = (zip) => {
  const code = Number.parseInt(String(zip ?? '').trim(), 10);
  if (!Number.isFinite(code)) return OTHER_AREA;
  return NEIGHBOURHOODS.find((n) => code >= n.from && code <= n.to) || OTHER_AREA;
};

export const neighbourhoodBySlug = (slug) => NEIGHBOURHOODS.find((n) => n.slug === slug) || null;

export const neighbourhoodPath = (n) => (n?.slug ? `/bakeries-in/${n.slug}` : null);

export const postcodeText = (n) => (n.from === n.to ? String(n.from) : `${n.from}-${n.to}`);
