// The password rule for every new password (sign-up, reset, admin create). It is the
// live Supabase project's setting, and the backend checks the same rule
// (crumbcompass-backend app/utils/validators.py; crumbcompass-docs LOCK-IN.md).
// Change all three together. Supabase counts only these ASCII characters, so a
// Danish "Æ" is not an uppercase letter here.
export const PASSWORD_MIN_LENGTH = 8;
export const PASSWORD_SYMBOLS = "!@#$%^&*()_+-=[]{};'\\:\"|<>?,./`~";

// Shown above the field, in this order.
export const PASSWORD_RULES = [
  `At least ${PASSWORD_MIN_LENGTH} characters`,
  'A lowercase letter (a-z)',
  'An uppercase letter (A-Z)',
  'A number (0-9)',
  `A symbol, such as ! ? # or -`,
];

export const PASSWORD_RULE_MESSAGE =
  `Your password needs at least ${PASSWORD_MIN_LENGTH} characters, with a lowercase letter, ` +
  'an uppercase letter, a number and a symbol.';

/** Why a new password breaks the rule, or null if it is fine. */
export function passwordProblem(password) {
  const value = password || '';
  const ok =
    value.length >= PASSWORD_MIN_LENGTH &&
    /[a-z]/.test(value) &&
    /[A-Z]/.test(value) &&
    /[0-9]/.test(value) &&
    [...value].some((c) => PASSWORD_SYMBOLS.includes(c));
  return ok ? null : PASSWORD_RULE_MESSAGE;
}

// The same rule for the input's `pattern` attribute, so the browser checks it before
// submit too. Browsers compile `pattern` with the `v` flag, where these characters
// must be escaped inside a [class]; ' " and _ must not be.
const V_CLASS_ESCAPES = new Set('&-!#%,:;<=>@`~^$\\.*+?()[]{}|/');
const symbolClass = [...PASSWORD_SYMBOLS].map((c) => (V_CLASS_ESCAPES.has(c) ? `\\${c}` : c)).join('');
export const PASSWORD_PATTERN =
  `(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9])(?=.*[${symbolClass}]).{${PASSWORD_MIN_LENGTH},}`;
