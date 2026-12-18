// Error reports to Sentry (STATUS I-5). Off unless VITE_SENTRY_DSN is set at
// build time (a Vercel env var), and never in `npm run dev`.
//
// The SDK is a separate chunk loaded after the first render, so it costs the
// page nothing up front; errors thrown before it arrives are not reported.
// Privacy: no IP address, user, cookies or request bodies (sendDefaultPii off),
// no session replay, no performance tracing, and console output is not sent.
// Any Sentry-protocol server works with the same DSN setting (e.g. a
// self-hosted GlitchTip), so this is not tied to sentry.io.

const dsn = import.meta.env.VITE_SENTRY_DSN;

export function environmentFor(hostname) {
  if (hostname === 'crumbcompass.dk' || hostname === 'www.crumbcompass.dk') return 'production';
  return 'staging';
}

export function startErrorMonitoring() {
  if (!dsn || !import.meta.env.PROD) return;
  import('@sentry/react')
    .then((Sentry) => {
      Sentry.init({
        dsn,
        environment: environmentFor(window.location.hostname),
        sendDefaultPii: false,
        tracesSampleRate: 0,
        beforeBreadcrumb: (crumb) => (crumb.category === 'console' ? null : crumb),
      });
    })
    .catch(() => {
      // Blocked by an ad blocker or offline: the site works without it.
    });
}
