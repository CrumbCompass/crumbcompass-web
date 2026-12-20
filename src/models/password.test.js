import { describe, expect, it } from 'vitest';
import { PASSWORD_PATTERN, PASSWORD_SYMBOLS, passwordProblem } from './password';

// How a browser applies the pattern attribute: the whole value, with the v flag.
const patternAccepts = (value) => new RegExp(`^(?:${PASSWORD_PATTERN})$`, 'v').test(value);

const GOOD = ['Croissant5!', 'Kanelsnegl-2026', 'aB3"aaaa', "aB3'aaaa", 'aB3_aaaa', 'aB3\\aaaa', 'Ab1~~~~~'];
const BAD = [
  '',
  'Sh0rt!',       // too short
  'croissants',   // lowercase only
  'CROISSANT5!',  // no lowercase
  'croissant5!',  // no uppercase
  'Croissants!',  // no number
  'Croissant55',  // no symbol
  'Croissant5 ',  // a space is not one of Supabase's symbols
  'ÆØÅkage5!',    // Æ Ø Å are not A-Z, so no uppercase letter
];

describe('password rule', () => {
  it.each(GOOD)('accepts %j', (pw) => {
    expect(passwordProblem(pw)).toBeNull();
    expect(patternAccepts(pw)).toBe(true);
  });

  it.each(BAD)('refuses %j', (pw) => {
    expect(passwordProblem(pw)).toMatch(/lowercase letter, an uppercase letter, a number and a symbol/);
    expect(patternAccepts(pw)).toBe(false);
  });

  it('accepts every one of Supabase\'s symbols, in the function and the pattern', () => {
    for (const symbol of PASSWORD_SYMBOLS) {
      expect(passwordProblem(`Croissant5${symbol}`)).toBeNull();
      expect(patternAccepts(`Croissant5${symbol}`)).toBe(true);
    }
  });
});
