import { describe, expect, it } from 'vitest';
import { emailFromToken, isRecoveryHash, parseRecoveryHash } from './PasswordResetLink.js';

const b64url = (obj) => btoa(JSON.stringify(obj)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const token = (claims) => `${b64url({ alg: 'ES256' })}.${b64url(claims)}.signature`;
const TOKEN = token({ sub: 'uuid', email: 'maja.l@example.dk', amr: [{ method: 'otp' }] });

describe('PasswordResetLink', () => {
  it('recognises a reset link fragment', () => {
    expect(isRecoveryHash(`#access_token=${TOKEN}&refresh_token=r&type=recovery`)).toBe(true);
    expect(isRecoveryHash(`#access_token=${TOKEN}&type=signup`)).toBe(false);
    expect(isRecoveryHash('#type=recovery')).toBe(false);
    expect(isRecoveryHash('')).toBe(false);
  });

  it('reads the token and the email from a valid link', () => {
    expect(parseRecoveryHash(`#access_token=${TOKEN}&expires_in=3600&type=recovery`)).toEqual({
      accessToken: TOKEN,
      email: 'maja.l@example.dk',
    });
  });

  it('explains an expired link', () => {
    const r = parseRecoveryHash('#error=access_denied&error_code=otp_expired&error_description=Email+link+is+invalid+or+has+expired');
    expect(r.error).toMatch(/expired/);
  });

  it('reports a page opened without a link', () => {
    expect(parseRecoveryHash('')).toEqual({ missing: true });
  });

  it('never throws on a broken token', () => {
    expect(emailFromToken('not-a-jwt')).toBe('');
    expect(emailFromToken('a.%%%.c')).toBe('');
    expect(emailFromToken()).toBe('');
  });
});
