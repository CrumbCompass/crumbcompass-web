import { describe, expect, it } from 'vitest';
import { BakeryReview, ReviewSummary, reviewSubmittedMessage } from './Review.js';
import { User } from './User.js';

describe('Review', () => {
  it('defaults to approved and prefers the flat username', () => {
    const review = new BakeryReview({ id: 1, username: 'maja', user: { username: 'old' }, serviceRating: 7 });
    expect(review.status).toBe('approved');
    expect(review.username).toBe('maja');
    expect(review.serviceRating).toBe(7);
  });

  it('falls back to the nested user, then the id, then Anonymous', () => {
    expect(new BakeryReview({ user: { username: 'nested' } }).username).toBe('nested');
    expect(new BakeryReview({ userId: 4 }).username).toBe('User 4');
    expect(new BakeryReview({}).username).toBe('Anonymous');
  });

  it('tells the reviewer when a review is held for moderation', () => {
    expect(reviewSubmittedMessage({ status: 'pending' }, 'bakery')).toMatch(/once an admin has checked it/);
    expect(reviewSubmittedMessage({ status: 'approved' }, 'bakery')).toMatch(/has been published/);
    expect(reviewSubmittedMessage(undefined, 'product')).toMatch(/has been published/);
  });

  it('keeps the sub-scores of a bakery review from the API', () => {
    expect(BakeryReview.fromApiResponse({ id: 1, serviceRating: 8 })).toMatchObject({ serviceRating: 8 });
  });

  it('builds an empty summary from a null response', () => {
    expect(ReviewSummary.fromApiResponse(null)).toEqual({ summary: null, reviewCount: 0, generatedAt: null });
  });
});

describe('User', () => {
  it('accepts snake_case and camelCase from the API', () => {
    const snake = User.fromApiResponse({ id: 1, username: 'a', is_admin: true, profile_picture: 3 });
    const camel = User.fromApiResponse({ id: 1, username: 'a', isAdmin: true, profilePicture: 3 });
    expect(snake.isAdmin).toBe(true);
    expect(camel.profilePicture).toBe(3);
    expect(snake.initials).toBe('A');
  });

  it('only sends a password when there is one', () => {
    expect(new User({ username: 'a', email: 'a@b.dk' }).toApiPayload()).not.toHaveProperty('password');
    expect(new User({ username: 'a', password: 'pw' }).toApiPayload().password).toBe('pw');
  });
});
