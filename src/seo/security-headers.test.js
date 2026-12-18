import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { httpUrl } from './meta.js';

const root = new URL('../../', import.meta.url);
const vercel = JSON.parse(readFileSync(new URL('vercel.json', root), 'utf8'));
const indexHtml = readFileSync(new URL('index.html', root), 'utf8');

// Bodies of the classic inline <script> elements (no src, no type: JSON-LD is
// data and the app is a module with a src). index.html is our own file, so a
// plain scan is enough; this is not a sanitizer.
const inlineScripts = (html) => {
  const lower = html.toLowerCase();
  const bodies = [];
  for (let start = lower.indexOf('<script'); start !== -1; start = lower.indexOf('<script', start + 1)) {
    const openEnd = lower.indexOf('>', start);
    const close = lower.indexOf('</script', openEnd);
    const attrs = lower.slice(start + '<script'.length, openEnd);
    if (!attrs.includes('src=') && !attrs.includes('type=')) bodies.push(html.slice(openEnd + 1, close));
  }
  return bodies;
};

const siteHeaders = vercel.routes.find((r) => r.src === '/(.*)' && r.headers).headers;
const header = (key) => siteHeaders[key];

describe('Content-Security-Policy', () => {
  const csp = header('Content-Security-Policy');

  it('allows every inline script in index.html by its hash', () => {
    // Change the theme script in index.html and this fails: put the new hash
    // in vercel.json, or the browser blocks the script and dark mode flashes.
    const inline = inlineScripts(indexHtml);
    expect(inline.length).toBeGreaterThan(0);
    for (const body of inline) {
      const hash = createHash('sha256').update(body).digest('base64');
      expect(csp).toContain(`'sha256-${hash}'`);
    }
  });

  it('blocks plugins, base-tag hijacks and inline script without a hash', () => {
    expect(csp).toContain("object-src 'none'");
    expect(csp).toContain("base-uri 'none'");
    const scriptSrc = csp.split(';').find((d) => d.trim().startsWith('script-src'));
    expect(scriptSrc).not.toContain('unsafe-inline');
    expect(scriptSrc).not.toContain('unsafe-eval');
  });

  it('lets the page talk only to our origin and Sentry (EU) error reports', () => {
    const connectSrc = csp.split(';').find((d) => d.trim().startsWith('connect-src'));
    expect(connectSrc.trim()).toBe("connect-src 'self' https://*.ingest.de.sentry.io");
  });
});

describe('httpUrl', () => {
  it('keeps http and https links', () => {
    expect(httpUrl('https://juno.dk')).toBe('https://juno.dk/');
    expect(httpUrl(' http://example.com/a ')).toBe('http://example.com/a');
  });

  it('drops script, data and malformed links', () => {
    expect(httpUrl('javascript:alert(1)')).toBeUndefined();
    expect(httpUrl('JaVaScRiPt:alert(1)')).toBeUndefined();
    expect(httpUrl('data:text/html,<b>x</b>')).toBeUndefined();
    expect(httpUrl('example.com')).toBeUndefined();
    expect(httpUrl(null)).toBeUndefined();
  });
});
