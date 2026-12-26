import { describe, expect, it } from 'vitest';
import { loginNotice } from './loginNotice';

describe('loginNotice', () => {
  it('explains why the visitor is here', () => {
    expect(loginNotice({ state: { notice: 'That link has expired.' }, search: '?session=ended' })).toBe('That link has expired.');
    expect(loginNotice({ search: '?session=ended' })).toMatch(/logged out/);
    expect(loginNotice({ search: '', accountFailed: true })).toMatch(/couldn't load your account/);
  });

  it('is silent for a visitor who chose to log in', () => {
    expect(loginNotice({ state: { reviewIntent: true }, search: '' })).toBeNull();
    expect(loginNotice({ state: null, search: '' })).toBeNull();
  });
});
