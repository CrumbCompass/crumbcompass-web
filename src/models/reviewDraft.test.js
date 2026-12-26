import { describe, expect, it } from 'vitest';
import { afterLogin } from './afterLogin.js';
import { clearDraft, draftIntent, hasDraft, readDraft, saveDraft } from './reviewDraft.js';

const memory = () => {
  const map = new Map();
  return { getItem: (k) => map.get(k) ?? null, setItem: (k, v) => map.set(k, v), removeItem: (k) => map.delete(k) };
};
const draft = { userId: 7, from: '/product/4', kind: 'product', itemId: 4, score: 9, subScores: { tasteRating: 8 }, comment: 'Worth the queue.' };

describe('reviewDraft', () => {
  it('gives the draft back to the same person only', () => {
    const storage = memory();
    saveDraft(draft, storage);
    expect(readDraft(7, storage)).toEqual(draft);
    expect(readDraft(8, storage)).toBeNull();
    expect(readDraft(undefined, storage)).toBeNull();
    expect(hasDraft(storage)).toBe(true);
    clearDraft(storage);
    expect(hasDraft(storage)).toBe(false);
    expect(readDraft(7, storage)).toBeNull();
  });

  it('survives a browser without storage, and broken content', () => {
    const blocked = { getItem: () => { throw new Error('blocked'); }, setItem: () => { throw new Error('blocked'); } };
    expect(() => saveDraft(draft, blocked)).not.toThrow();
    expect(readDraft(7, blocked)).toBeNull();
    expect(readDraft(7, { getItem: () => '{' })).toBeNull();
  });

  it('opens the form again after logging in', () => {
    expect(afterLogin({ id: 7 }, draftIntent(draft))).toEqual({
      path: '/product/4',
      state: { reviewIntent: true, reviewType: 'product', itemId: 4 },
    });
    expect(draftIntent(null)).toBeNull();
  });
});
