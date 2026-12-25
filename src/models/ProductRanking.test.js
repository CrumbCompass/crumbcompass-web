import { describe, expect, it } from 'vitest';
import { buildCatalogue } from './catalogue.js';
import { areasOf, filterProducts, findKind, kindBoard, rankingPath, averageSubScores, withPositions } from './ProductRanking.js';

const catalogue = buildCatalogue({
  bakeries: [
    { id: 1, name: 'Juno', zipCode: '2100' },
    { id: 2, name: 'Hart', zipCode: '1850' },
    { id: 3, name: 'Far away', zipCode: '8000' },
  ],
  categories: [
    { id: 2, name: 'Bread', subcategories: [{ id: 7, name: 'Rye', categoryId: 2 }] },
    { id: 3, name: 'Empty', subcategories: [] },
    { id: 1, name: 'Pastries', subcategories: [{ id: 4, name: 'Tebirkes', categoryId: 1 }, { id: 5, name: 'Cardamom bun', categoryId: 1 }] },
  ],
  products: [
    { id: 10, name: 'Bun A', bakeryId: 1, categoryId: 1, subcategoryId: 5, averageRating: 9.7, reviewCount: 3 },
    { id: 11, name: 'Bun B', bakeryId: 2, categoryId: 1, subcategoryId: 5, averageRating: 8, reviewCount: 1 },
    { id: 12, name: 'Bun C', bakeryId: 3, categoryId: 1, subcategoryId: 5, averageRating: 8, reviewCount: 1 },
    { id: 13, name: 'Bun D', bakeryId: 3, categoryId: 1, subcategoryId: 5, averageRating: 7, reviewCount: 1 },
    { id: 14, name: 'Bun E', bakeryId: 2, categoryId: 1, subcategoryId: 5, averageRating: 0, reviewCount: 0 },
  ],
});
const { products, categories } = catalogue;

describe('rankings', () => {
  it('shares a position on a tie and gives none without a score', () => {
    expect(withPositions(products).map((p) => [p.id, p.position])).toEqual([[10, 1], [11, 2], [12, 2], [13, 4], [14, null]]);
  });

  it('filters by ids from the URL and by neighbourhood', () => {
    expect(filterProducts(products, { categoryId: '1', kindId: '5', area: 'frederiksberg' }).map((p) => p.id)).toEqual([11, 14]);
    expect(filterProducts(products, { categoryId: '2' })).toEqual([]);
    expect(filterProducts(products, {})).toHaveLength(5);
  });

  it('lists only neighbourhoods that have a name', () => {
    expect(areasOf(products)).toEqual([{ slug: 'frederiksberg', name: 'Frederiksberg' }, { slug: 'osterbro', name: 'Østerbro' }]);
  });

  it('finds a kind only inside its own category', () => {
    expect(findKind(categories, '1', '5').kind.name).toBe('Cardamom bun');
    expect(findKind(categories, '2', '5')).toMatchObject({ category: { name: 'Bread' }, kind: null });
    expect(findKind(categories, 'x', '5')).toEqual({ category: null, kind: null });
  });

  it('counts bakeries, not products, and leaves out empty categories', () => {
    const board = kindBoard(catalogue);
    expect(board.map((c) => c.name)).toEqual(['Pastries', 'Bread']);
    const direct = kindBoard({ categories: [{ id: 3, name: 'Cakes' }, { id: 4, name: 'Empty' }], products: [{ id: 1, name: 'Cake', categoryId: 3 }] });
    expect(direct).toMatchObject([{ name: 'Cakes', path: '/product-rankings/3', kinds: [] }]);
    expect(board[0].kinds.map((k) => [k.name, k.art, k.bakeryCount, k.top])).toEqual([['Cardamom bun', 'cardamom', 3, 9.7], ['Tebirkes', null, 0, null]]);
    expect(board[0].kinds[0].path).toBe('/product-rankings/1/5');
    expect(rankingPath()).toBe('/product-rankings');
  });
});

describe('averageSubScores', () => {
  it('leaves out sub-scores nobody gave', () => {
    const reviews = [{ overallRating: 10, tasteRating: 9, priceRating: null }, { overallRating: 9, tasteRating: 0 }];
    expect(averageSubScores(reviews)).toEqual([['Taste', 9]]);
  });

  it('is empty without reviews', () => {
    expect(averageSubScores([])).toEqual([]);
  });
});
