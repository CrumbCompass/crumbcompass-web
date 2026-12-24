import { describe, expect, it } from 'vitest';
import { areasWithBakeries, findBakery, listBakeries, mapUrl, subScoresOf } from './BakeryList.js';

const catalogue = {
  bakeries: [
    { id: 1, name: 'Juno the Bakery', zipCode: '2100', averageRating: 9.6, reviewCount: 2 },
    { id: 2, name: 'Andersen & Maillard', zipCode: '2200', averageRating: 9, reviewCount: 5 },
    { id: 3, name: 'Lille Bakery', zipCode: '1432', averageRating: null, reviewCount: 0 },
    { id: 4, name: 'Outside', zipCode: '8000', averageRating: 0, reviewCount: 0 },
  ],
  products: [{ id: 10, name: 'Croissant', bakeryId: 2, averageRating: 8, reviewCount: 1 }],
};
const names = (options) => listBakeries(catalogue, options).map((b) => b.name);

describe('BakeryList', () => {
  it('ranks by score with unrated bakeries last', () => {
    expect(names()).toEqual(['Juno the Bakery', 'Andersen & Maillard', 'Lille Bakery', 'Outside']);
  });

  it('sorts by reviews and by name, and filters by neighbourhood', () => {
    expect(names({ sort: 'reviews' })[0]).toBe('Andersen & Maillard');
    expect(names({ sort: 'name' })).toEqual(['Andersen & Maillard', 'Juno the Bakery', 'Lille Bakery', 'Outside']);
    expect(names({ area: 'norrebro' })).toEqual(['Andersen & Maillard']);
    expect(names({ area: 'valby' })).toEqual([]);
  });

  it('adds the best rated product, or null', () => {
    expect(listBakeries(catalogue).map((b) => b.best?.name ?? null)).toEqual([null, 'Croissant', null, null]);
  });

  it('lists only neighbourhoods that have a bakery', () => {
    expect(areasWithBakeries(catalogue.bakeries).map((a) => [a.name, a.count, a.path])).toEqual([
      ['Christianshavn', 1, '/bakeries-in/christianshavn'],
      ['Østerbro', 1, '/bakeries-in/osterbro'],
      ['Nørrebro', 1, '/bakeries-in/norrebro'],
    ]);
  });

  it('finds a bakery by slug, then by part of the name', () => {
    expect(findBakery(catalogue.bakeries, 'andersen-&-maillard').id).toBe(2);
    expect(findBakery(catalogue.bakeries, 'Juno').id).toBe(1);
    expect(findBakery(catalogue.bakeries, 'nowhere')).toBeNull();
  });

  it('drops sub-scores nobody gave', () => {
    expect(subScoresOf({ ratings: { overall: 9, service: 9.2, price: 0, atmosphere: null } })).toEqual([['Service', 9.2]]);
    expect(subScoresOf(null)).toEqual([]);
  });

  it('builds a map link that survives special characters', () => {
    const query = new URL(mapUrl({ ...catalogue.bakeries[1], streetName: 'Nørrebrogade', streetNumber: '62' })).searchParams.get('query');
    expect(query).toBe('Andersen & Maillard, Nørrebrogade 62, 2200 København');
  });
});
