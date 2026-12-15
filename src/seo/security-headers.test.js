import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { httpUrl } from './meta.js';

const root = new URL('../../', import.meta.url);
const vercel = JSON.parse(readFileSync(new URL('vercel.json', root), 'utf8'));
const indexHtml = readFileSync(new URL('index.html', root), 'utf8');

const siteHeaders = vercel.headers.find((h) => h.source === '/(.*)').headers;
const header = (key) => siteHeaders.find((h) => h.key === key)?.value;

describe('Content-Security-Policy', () => {
  const csp = header('Content-Security-Policy');

  it('allows every inline script in index.html by its hash', () => {
    // Change the theme script in index.html and this fails: put the new hash
    // in vercel.json, or the browser blocks the script and dark mode flashes.
    // Classic inline scripts only: JSON-LD is data and module scripts have a src.
    const inline = [...indexHtml.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script\s*>/gi)]
      .filter(([, attrs]) => !/\b(src|type)\s*=/i.test(attrs))
      .map((m) => m[2]);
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
