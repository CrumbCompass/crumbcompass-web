import { describe, expect, it } from 'vitest';
import { reviewErrors, reviewPayload } from './reviewForm.js';

describe('review form', () => {
  it('needs a score and more than spaces as text', () => {
    expect(Object.keys(reviewErrors({ score: null, comment: '  \n ' }))).toEqual(['score', 'comment']);
    expect(reviewErrors({ score: 8, comment: 'Crisp.' })).toEqual({});
  });

  it('leaves out scores that are not set and trims the text', () => {
    expect(
      reviewPayload({ kind: 'bakery', item: { id: 3 }, score: 9, subScores: { serviceRating: 7, priceRating: null }, comment: ' Warm. ' }),
    ).toEqual({ bakeryId: 3, overallRating: 9, serviceRating: 7, review: 'Warm.' });
  });

  it('never sends a sub-score of the other kind, or invented text', () => {
    expect(
      reviewPayload({ kind: 'product', item: { id: 4 }, score: 1, subScores: { serviceRating: 7, tasteRating: 2 }, comment: ' ' }),
    ).toEqual({ productId: 4, overallRating: 1, tasteRating: 2 });
  });
});
