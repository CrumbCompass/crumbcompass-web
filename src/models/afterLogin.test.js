import { describe, expect, it } from 'vitest';
import { afterLogin, safePath } from './afterLogin.js';

describe('safePath', () => {
  it('accepts a path or a router location inside the app', () => {
    expect(safePath('/bakery/juno-the-bakery')).toBe('/bakery/juno-the-bakery');
    expect(safePath({ pathname: '/admin-dashboard', search: '' })).toBe('/admin-dashboard');
  });

  it.each(['//evil.example', '/\\evil.example', '/\t/evil.example', 'https://evil.example', 'javascript:alert(1)', '', undefined, null, {}, 7])(
    'refuses %j',
    (from) => expect(safePath(from)).toBeNull(),
  );
});

describe('afterLogin', () => {
  const intent = { from: '/product/4', reviewIntent: true, reviewType: 'product', itemId: 4 };

  it('goes back to the review, for admins too', () => {
    const back = { path: '/product/4', state: { reviewIntent: true, reviewType: 'product', itemId: 4 } };
    expect(afterLogin({ isAdmin: false }, intent)).toEqual(back);
    expect(afterLogin({ isAdmin: true }, intent)).toEqual(back);
  });

  it('keeps the filters of the page', () => {
    expect(afterLogin({}, { ...intent, from: '/bakery-rankings?area=norrebro' }).path).toBe('/bakery-rankings?area=norrebro');
    expect(afterLogin({}, { ...intent, from: '/login?x=1' }).path).toBe('/');
  });

  it('opens the review on the homepage when the page is unsafe or a login page', () => {
    expect(afterLogin({}, { ...intent, from: '//evil.example' }).path).toBe('/');
    expect(afterLogin({}, { ...intent, from: '/login' }).path).toBe('/');
  });

  it('without a review: admins to the dashboard, everyone else home', () => {
    expect(afterLogin({ isAdmin: true }, null)).toEqual({ path: '/admin-dashboard', state: null });
    expect(afterLogin({ isAdmin: false }, { from: { pathname: '/admin-dashboard' } })).toEqual({ path: '/', state: null });
  });
});
