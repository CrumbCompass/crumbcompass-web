# crumbcompass-web

The CrumbCompass website: React 19 + Vite 8, plain CSS. Staging is hosted on Vercel; nginx in Docker is for local/compose only. Talks to `crumbcompass-backend` over `/api/v1`.

@../crumbcompass-docs/claude/WORKFLOW.md

**Public repo: nothing attack-relevant.** Never put secrets, login details (usernames, login mechanics, lockout limits, code windows), internal IDs (Supabase, Render, Vercel, Cloudflare), the alert topic, database roles or hosts, or any config that maps out how to attack production in a file, commit message, PR or issue. Secret *names* are fine, values never. Details go in the private `crumbcompass-docs`; link to them by name. Full rule: `crumbcompass-docs/claude/WORKFLOW.md`.

## Commands

- `npm ci`: install.
- `npm run dev`: http://localhost:5173. Vite forwards `/api` to the backend on `localhost:8000`, so start the backend too (see its `CLAUDE.md`).
- `npm run lint`: must report 0 errors.
- `npm run build`: must succeed.
- `npm test`: Vitest unit tests (`src/**/*.test.js`). Plain functions only (models, `src/seo/meta.js`); there are no component tests.

**Checks before a PR:** `npm run lint && npm test && npm run build` (CI runs the same). Unit tests don't cover views, so check UI changes in the browser and say in the PR what you clicked through.

CI also runs `.github/workflows/security.yml` on every PR: `npm audit` (high or critical fails), `semgrep` (code), and `gitleaks` (secrets in the whole history). `.gitleaks.toml` adds our own rules (hard-coded passwords, Supabase/Vercel/Render/Cloudflare ids, alert-topic URLs): a hit fails the PR. Move the value to a secret or repo variable; the rule is a general pattern, so never put an exact value in it. All must pass. A new advisory turns `npm audit` red without any code change: update the package, then lint, test and build.

## Layout (MVVM)

| Folder | Holds | Rule |
|---|---|---|
| `src/views/` | One component per page/route | Render only; no fetching or business logic |
| `src/viewmodels/` | `use<Page>ViewModel.js` hooks | Page state, and calls into services |
| `src/services/` | API calls per resource; `api.js` is the HTTP client (auth header, token refresh) | All paths are relative to `/api/v1` (`src/config.js`) |
| `src/models/` | Classes that map API responses | Keep field mapping here, not in views |
| `src/store/` | React contexts: user, reviews, notifications | |
| `src/components/` | Shared UI; `admin/` for admin-only | |
| `src/styles/` | Plain CSS. Tokens in `core/variables.css`; themes via `:root[data-theme]` | No CSS-in-JS, no Tailwind |

A new page is usually a view, a viewmodel, and maybe a service method.

## UI guidelines (required)

Before building or changing UI, read [`../crumbcompass-docs/UI.md`](../crumbcompass-docs/UI.md): motion rules (enter from 0.97, press scale, shake on error, transform-only animation), the micro-interactions we use and where, which scroll effects are in or out, and trust basics (button labels, alt text, contrast, keyboard). Brand colours and fonts stay as in `src/styles/core/variables.css`; the name follows `../crumbcompass-docs/BRAND.md`.

## Modern web guidance (required)

Before writing or changing HTML, CSS or client-side JS, use the `modern-web-guidance` skill: search for the pattern, retrieve the guide, follow it. List the guides you used in the PR. Skip it for config, tooling, test-only or copy-only changes.

CI also runs `legacy-scan` on every PR as a report (it does not fail the build). Fix new findings that your change introduced.

## Pitfalls

- **The backend contract is the most common source of bugs.** Before adding or changing a service call, check the route exists in `../crumbcompass-backend/app/api/v1/endpoints/`, with the same method, path and field names. If the backend must change too, link the two PRs.
- **Content-Security-Policy** (`vercel.json`) allows scripts only from our origin plus the inline theme script in `index.html` by its SHA-256 hash. Edit that script and `npm test` fails until you put the new hash (the test prints it) in `vercel.json`. No new inline scripts, `eval`, `innerHTML` or third-party script hosts; a new API or image host needs a CSP change. External links go through `httpUrl()` (`src/seo/meta.js`).
- **Error reports:** `src/monitoring.js` loads Sentry as a separate chunk after the first render, only when `VITE_SENTRY_DSN` is set (Vercel env var) and never in dev. It sends no personal data (`sendDefaultPii` off, no replay, no tracing, no console breadcrumbs). The CSP `connect-src` allows only `https://*.ingest.de.sentry.io` (Sentry's EU region) besides our origin; a DSN from another region needs a CSP change.
- **Dark mode** follows the system setting, and an inline script in `index.html` applies the saved choice before first paint. Don't move theme logic into `useEffect`; that brings back the flash.
- **Modals:** `src/components/Modal.jsx` is built on the native `<dialog>`. Reuse it; don't build new overlay divs.
- **Fonts are self-hosted** (`src/assets/fonts/`, `@font-face` in `src/styles/core/fonts.css`, Young Serif preloaded in `index.html`). Don't add Google Fonts or other font CDNs back: it's a third-party dependency and sends visitors' IP addresses to Google.
- **Images:** always set `width`/`height`. Add `loading="lazy"` below the fold and `fetchpriority="high"` on the first image of a page.
- **Forms** are real `<form onSubmit>` elements with `autocomplete` attributes. No Enter-key handlers.
- **Hosting:** after CI passes on `main`, `.github/workflows/deploy-staging.yml` builds and deploys to Vercel with the Vercel CLI (the Hobby plan can't link a private org repo). Production (`crumbcompass.dk`, a separate Vercel project) tracks the `production` branch: a release is a PR from `main` into `production` (the `Release` check refuses any other source, only Morten or Vincent merge it), and `.github/workflows/deploy-production.yml` deploys each push to `production` once all its checks pass; it rewrites the `/api` destination in `vercel.json` to the production backend at build time, so the committed file keeps pointing at staging. `.github/workflows/daily-rebuild.yml` rebuilds both once a day from the commit that is already live, so prerendered ratings stay fresh (production only while the repository variable `DAILY_REBUILD_PRODUCTION` is `on`). The build uses `vercel.json` (`routes`, not `rewrites`, because only `routes` can set a request header): it forwards `/api/*` to the staging backend on Render with a shared-secret header from the Vercel env var `ORIGIN_SECRET`, serves files, and sends every other path to `index.html`. Both Vercel projects need that variable, with the same value as the matching Render service (how and why: crumbcompass-docs `DEPLOY.md`). The `nginx.conf` + Docker setup is for local/compose only. If the backend host changes, update the rewrite.
- **SEO / prerender:** `npm run build` ends with `scripts/prerender.mjs`, which writes a static HTML file per public page (title, meta, Open Graph, JSON-LD, plain-HTML summary), one "best bakeries in <neighbourhood>" page per Copenhagen neighbourhood that has a bakery (`/bakeries-in/<slug>`, list in `src/seo/neighbourhoods.js`), plus `sitemap.xml` and `llms.txt`. Bakery and product pages need `PRERENDER_API_URL` (the backend's `/api/v1` root) at build time; without it they're skipped and the build still passes. Page metadata lives in `src/seo/meta.js` and is applied in the browser by `useDocumentMeta`; a new public page needs an entry there. Keep the `seo:start`/`seo:end` block and `data-seo` attributes in `index.html`. `llms.txt` is built by `src/seo/llms.js` (tested in `llms.test.js`): a guide for AI assistants aimed at pastry enthusiasts, Danes, Copenhageners and visitors, with bakeries grouped by neighbourhood (postcode ranges in `NEIGHBOURHOODS`). Keep its tips general: it holds no opening hours or prices.
