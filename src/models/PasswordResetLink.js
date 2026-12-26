// The password reset email links through Supabase, which sends the visitor
// back to the site with the result in the URL fragment (never sent to a server):
//   #access_token=...&refresh_token=...&expires_in=3600&type=recovery
// or, when the link is expired or used:
//   #error=access_denied&error_code=otp_expired&error_description=...
// Plain functions, no DOM, so they are unit tested.

const params = (hash = '') => new URLSearchParams(hash.startsWith('#') ? hash.slice(1) : hash);

/** True for the fragment of a successful reset link. */
export const isRecoveryHash = (hash) => {
  const p = params(hash);
  return p.get('type') === 'recovery' && !!p.get('access_token');
};

const TRY_LOGIN = ' Try logging in. If that doesn\'t work, choose "Forgot your password?" and we\'ll email you a new link.';

/**
 * What to tell a visitor who comes from any other email link, or null when the
 * fragment is not from one: { text, help }. `help` is for visitors who aren't logged in.
 */
export const emailLinkResult = (hash) => {
  const p = params(hash);
  if (p.get('error') || p.get('error_code')) {
    return {
      text: p.get('error_code') === 'otp_expired'
        ? 'That link has expired or was already used.'
        : "That link didn't work.",
      help: TRY_LOGIN,
    };
  }
  // Changing an email address sends a link to the old and to the new one
  if (/other email/i.test(p.get('message') ?? '')) {
    return { text: 'Almost done. Now open the link we sent to your other email address.', help: '' };
  }
  if (!p.get('access_token') || !p.get('type') || p.get('type') === 'recovery') return null;
  return p.get('type') === 'email_change'
    ? { text: 'Your new email address is confirmed.', help: ' Log in with it from now on.' }
    : { text: 'Your email address is confirmed.', help: ' Log in to start scoring.' };
};

/** The email in an access token (JWT payload), or '' when it can't be read. Display only. */
export const emailFromToken = (token = '') => {
  try {
    const payload = token.split('.')[1];
    if (!payload) return '';
    const base64 = payload.replace(/-/g, '+').replace(/_/g, '/');
    const json = atob(base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), '='));
    const email = JSON.parse(json).email;
    return typeof email === 'string' ? email : '';
  } catch {
    return '';
  }
};

/**
 * What the reset page needs from the fragment:
 * { accessToken, email } for a valid link, { error } for an expired or broken
 * one, or { missing: true } when the page was opened without a link.
 */
export const parseRecoveryHash = (hash) => {
  const p = params(hash);
  if (p.get('error') || p.get('error_code')) {
    return {
      error: p.get('error_code') === 'otp_expired'
        ? 'This reset link has expired or was already used. Request a new one.'
        : 'This reset link is not valid. Request a new one.',
    };
  }
  if (!isRecoveryHash(hash)) return { missing: true };
  const accessToken = p.get('access_token');
  return { accessToken, email: emailFromToken(accessToken) };
};
