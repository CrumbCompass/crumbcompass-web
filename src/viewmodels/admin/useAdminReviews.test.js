import { describe, expect, it, vi } from 'vitest';

vi.mock('../../services/reviewService', () => ({ default: {} }));
vi.mock('./useAdminCrud', () => ({ readAll: vi.fn(), useAdminCrud: vi.fn() }));
const { withPlace } = await import('./useAdminReviews');

describe('withPlace', () => {
  it('tells products and shops with the same name apart', () => {
    const bakeries = [
      { id: 1, name: 'Hart Bageri', streetName: 'Gammel Kongevej', streetNumber: '109' },
      { id: 2, name: 'Hart Bageri', streetName: 'Istedgade', streetNumber: '61' },
    ];
    expect(withPlace(bakeries, bakeries).map((b) => b.label)).toEqual(['Hart Bageri, Gammel Kongevej 109', 'Hart Bageri, Istedgade 61']);
    const products = [{ id: 5, name: 'Croissant', bakeryId: 1 }, { id: 6, name: 'Croissant', bakeryId: null }];
    expect(withPlace(products, bakeries).map((p) => p.label)).toEqual(['Croissant, Hart Bageri', 'Croissant']);
  });
});
