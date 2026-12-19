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
