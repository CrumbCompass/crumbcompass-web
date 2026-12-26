import { describe, expect, it } from 'vitest';
import { bestAt, buildCatalogue, fold, pastryBoard, pastryKeyOf, searchCatalogue } from './catalogue.js';
import { findBakery } from './BakeryList.js';

const raw = {
  bakeries: [
    { id: 1, name: 'Juno the Bakery', zipCode: '2100', streetName: 'Århusgade', streetNumber: '48', averageRating: 9.6, reviewCount: 5 },
    { id: 2, name: 'Lille Bakery', zipCode: '1432', averageRating: null, reviewCount: 0 },
    { id: 3, name: 'Hart Bageri', zipCode: '1850', averageRating: 9.6, reviewCount: 9 },
  ],
  products: [
    { id: 10, name: 'Morning bun', bakeryId: 1, subcategoryId: 7, averageRating: 8, reviewCount: 1 },
    { id: 11, name: 'Kardemommebolle', bakeryId: 3, subcategoryId: 7, averageRating: 9, reviewCount: 1 },
    { id: 12, name: 'Tebirkes', bakeryId: 2, subcategoryId: null, averageRating: null, reviewCount: 0 },
  ],
  categories: [{ id: 1, name: 'Pastries', subcategories: [{ id: 7, name: 'Cardamom bun', categoryId: 1 }] }],
};

describe('catalogue', () => {
  const catalogue = buildCatalogue(raw);

  it('folds Danish letters', () => {
    expect(fold('Østerbro Århus Rugbrød Ærø')).toBe('osterbro arhus rugbrod aero');
  });

  it('picks a picture by name and never guesses', () => {
    expect(pastryKeyOf('Kanelsnegl')).toBe('snegle');
    expect(pastryKeyOf('Rugbrød')).toBe('rye');
    expect(pastryKeyOf('Tebirkes')).toBeNull();
  });

  it('sorts by score, then review count, unrated last', () => {
    expect(catalogue.bakeries.map((b) => b.id)).toEqual([3, 1, 2]);
  });

  it('finds a pastry through its subcategory and links to its ranking', () => {
    const cardamom = pastryBoard(catalogue).find((p) => p.key === 'cardamom');
    expect(cardamom.products.map((p) => p.id)).toEqual([11, 10]);
    expect(cardamom.path).toBe('/product-rankings/1/7');
  });

  it('lists the same products on the homepage and in the ranking it links to', () => {
    const board = (subcategories, products) =>
      pastryBoard(buildCatalogue({ products, categories: [{ id: 1, name: 'Pastries', subcategories }] }));
    const one = board(
      [{ id: 7, name: 'Cardamom bun' }, { id: 8, name: 'Croissant' }],
      [{ id: 1, name: 'Cardamom croissant', subcategoryId: 8 }],
    );
    expect(one.find((p) => p.key === 'croissant')).toMatchObject({ products: [{ id: 1 }], path: '/product-rankings/1/8' });
    expect(one.find((p) => p.key === 'cardamom').products).toEqual([]);

    const two = board([{ id: 8, name: 'Butter croissant' }, { id: 9, name: 'Almond croissant' }], []);
    expect(two.find((p) => p.key === 'croissant')).toMatchObject({ path: '/product-rankings/1', pathName: 'All pastries, ranked' });
    expect(one.find((p) => p.key === 'croissant').pathName).toBe('All croissant scores');
  });

  it('gives two shops of the same name their own address', () => {
    const { bakeries } = buildCatalogue({
      bakeries: [
        { id: 9, name: 'Hart Bageri', streetName: 'Istedgade', streetNumber: '61' },
        { id: 2, name: 'Hart Bageri', streetName: 'Gammel Kongevej', streetNumber: '109' },
        { id: 11, name: 'Hart Bageri', streetName: 'Istedgade', streetNumber: '61' },
        { id: 12, name: 'Hart  bageri' },
        { id: 1, name: 'Juno the Bakery' },
      ],
    });
    const slugOf = (id) => bakeries.find((b) => b.id === id).slug;
    expect([1, 2, 9, 11, 12].map(slugOf)).toEqual([
      'juno-the-bakery', 'hart-bageri', 'hart-bageri-istedgade-61', 'hart-bageri-istedgade-61-11', 'hart-bageri-12',
    ]);
    for (const { id, slug } of bakeries) expect(findBakery(bakeries, slug).id).toBe(id);
  });

  it('works with an empty site', () => {
    const board = pastryBoard(buildCatalogue({}));
    expect(board).toHaveLength(6);
    expect(board[0]).toMatchObject({ products: [], path: '/product-categories' });
  });

  it('never calls an unrated product the best', () => {
    expect(bestAt(raw.bakeries[1], catalogue.products)).toBeNull();
  });

  it('searches names, streets and neighbourhoods without Danish letters', () => {
    expect(searchCatalogue('arhusgade', catalogue).bakeries[0].id).toBe(1);
    expect(searchCatalogue('osterbro', catalogue).areas[0].slug).toBe('osterbro');
    expect(searchCatalogue('oesterbro', catalogue).areas[0].slug).toBe('osterbro');
    expect(searchCatalogue('Aarhusgade', catalogue).bakeries[0].id).toBe(1);
    expect(searchCatalogue('cardamom juno', catalogue).products.map((p) => p.id)).toEqual([10]);
    // By the other name of the kind, not only by the product's own
    expect(searchCatalogue('kardemomme', catalogue).products.map((p) => p.id)).toEqual([11, 10]);
    expect(searchCatalogue('  ', catalogue).bakeries).toEqual([]);
  });
});
