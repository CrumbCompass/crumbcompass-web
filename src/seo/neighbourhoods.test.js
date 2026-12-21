import { describe, expect, it } from 'vitest';
import { NEIGHBOURHOODS, OTHER_AREA, neighbourhoodBySlug, neighbourhoodOf, neighbourhoodPath, postcodeText } from './neighbourhoods.js';

describe('neighbourhoods', () => {
  it('gives every neighbourhood a unique, URL-safe slug', () => {
    const slugs = NEIGHBOURHOODS.map((n) => n.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
    for (const slug of slugs) expect(slug).toMatch(/^[a-z]+(-[a-z]+)*$/);
  });

  it('builds the page path and finds a neighbourhood by its slug', () => {
    expect(neighbourhoodPath(neighbourhoodOf('2200'))).toBe('/bakeries-in/norrebro');
    expect(neighbourhoodBySlug('norrebro').name).toBe('Nørrebro');
    expect(neighbourhoodBySlug('nowhere')).toBeNull();
  });

  it('has no page for postcodes outside Copenhagen', () => {
    expect(neighbourhoodOf('4000')).toBe(OTHER_AREA);
    expect(neighbourhoodPath(OTHER_AREA)).toBeNull();
  });

  it('writes a postcode range or a single postcode', () => {
    expect(postcodeText(neighbourhoodBySlug('vesterbro'))).toBe('1500-1799');
    expect(postcodeText(neighbourhoodBySlug('norrebro'))).toBe('2200');
  });
});
