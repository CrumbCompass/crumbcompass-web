// The five windows on the homepage: what people come for, and who does it best.

import { areaOf, pastryBoard } from './catalogue.js';
import { bakeryPath, productPath, ratingOf } from '../seo/meta.js';

const SHOWN = 3;

const WINDOWS = [
  { key: 'bun', title: 'A cardamom bun', pastry: 'cardamom', all: 'All cardamom buns', none: 'No cardamom bun has a score yet. Where did you have a good one?' },
  { key: 'seat', title: 'A seat and a coffee', part: 'atmosphere', all: 'All bakeries by atmosphere', none: 'Nobody has scored the atmosphere yet. Where do you like to sit?' },
  { key: 'loaf', title: 'A loaf to take home', pastry: 'sourdough', all: 'All sourdough', none: 'No sourdough has a score yet. Whose loaf do you carry home?' },
  { key: 'money', title: 'More for your money', part: 'price', all: 'All bakeries by price', none: 'Nobody has scored the prices yet. Where do you get the most for them?' },
  { key: 'near', title: 'Easy to get to', part: 'location', all: 'All bakeries by location', none: 'Nobody has scored the locations yet. Which bakery is on your way?' },
];

// `parts`: Map of bakery id to { price, atmosphere, location }, or null (viewmodels/useBakeryParts).
// Each window: { key, title, none, all: { path, label }, rows: [{ id, path, name, area, value }] }
export const homeWindows = (catalogue, parts) => {
  const board = pastryBoard(catalogue);
  return WINDOWS.map(({ key, title, pastry, part, all, none }) => {
    const entry = pastry && board.find((p) => p.key === pastry);
    const rows = entry
      ? entry.products.map((p) => ({ id: p.id, path: productPath(p.id), name: p.bakery?.name ?? p.name, area: areaOf(p.bakery), value: ratingOf(p).value }))
      : catalogue.bakeries
          .map((b) => ({ id: b.id, path: bakeryPath(b.name), name: b.name, area: areaOf(b), value: parts?.get(b.id)?.[part] }))
          .toSorted((a, b) => (b.value || 0) - (a.value || 0));
    return {
      key,
      title,
      none,
      all: { path: entry ? entry.path : `/bakery-rankings?sort=${part}`, label: all },
      rows: rows.filter((r) => r.value).slice(0, SHOWN),
    };
  });
};
