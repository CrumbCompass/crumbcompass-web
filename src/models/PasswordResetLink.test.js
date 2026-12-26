import { describe, expect, it } from 'vitest';
import { emailLinkResult, emailFromToken, isRecoveryHash, parseRecoveryHash } from './PasswordResetLink.js';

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

describe('emailLinkResult', () => {
  it('explains a link that expired, was used or is broken, and what to do next', () => {
    const used = emailLinkResult('#error=access_denied&error_code=otp_expired&error_description=Email+link+is+invalid+or+has+expired');
    expect(used.text).toMatch(/expired or was already used/);
    expect(used.help).toMatch(/Try logging in/);
    expect(emailLinkResult('#error=server_error').text).toMatch(/didn't work/);
  });

  it('confirms an email address', () => {
    expect(emailLinkResult(`#access_token=${TOKEN}&type=signup`).text).toMatch(/is confirmed/);
    expect(emailLinkResult(`#access_token=${TOKEN}&type=email_change`).text).toMatch(/new email address is confirmed/);
    expect(emailLinkResult('#message=Confirmation+link+accepted.+Please+proceed+to+confirm+link+sent+to+the+other+email').text).toMatch(/other email/);
  });

  it('leaves reset links and ordinary fragments alone', () => {
    expect(emailLinkResult(`#access_token=${TOKEN}&type=recovery`)).toBeNull();
    expect(emailLinkResult('#main-content')).toBeNull();
    expect(emailLinkResult('')).toBeNull();
  });
});
