import { describe, expect, it } from 'vitest';
import { buildCatalogue } from './catalogue.js';
import { homeWindows } from './homeWindows.js';

const catalogue = buildCatalogue({
  bakeries: [
    { id: 1, name: 'Juno the Bakery', zipCode: '2100', averageRating: 9.6, reviewCount: 2 },
    { id: 2, name: 'Hart Bageri', zipCode: '1850', averageRating: 9, reviewCount: 5 },
  ],
  products: [
    { id: 10, name: 'Cardamom Bun', bakeryId: 2, averageRating: 8, reviewCount: 1 },
    { id: 11, name: 'Cardamom Bun', bakeryId: 1, averageRating: 9.7, reviewCount: 3 },
    { id: 12, name: 'Cardamom Bun', bakeryId: 1, averageRating: null, reviewCount: 0 },
  ],
});
const windowOf = (key, parts) => homeWindows(catalogue, parts).find((w) => w.key === key);

describe('homeWindows', () => {
  it('lists scored buns best first with a link to the bun', () => {
    expect(windowOf('bun').rows.map((r) => [r.name, r.value, r.path])).toEqual([
      ['Juno the Bakery', 9.7, '/product/11'],
      ['Hart Bageri', 8, '/product/10'],
    ]);
  });

  it('ranks bakeries by the part score, not by the overall score', () => {
    const parts = new Map([[1, { price: 7 }], [2, { price: 8.5 }]]);
    expect(windowOf('money', parts).rows.map((r) => r.name)).toEqual(['Hart Bageri', 'Juno the Bakery']);
    expect(windowOf('money', parts).all.path).toBe('/bakery-rankings?sort=price');
  });

  it('is empty while nobody scored that part, and when the scores did not load', () => {
    expect(windowOf('seat', new Map([[1, { atmosphere: 0 }]])).rows).toEqual([]);
    expect(windowOf('seat', null).rows).toEqual([]);
    expect(windowOf('loaf', null).rows).toEqual([]);
  });
});
