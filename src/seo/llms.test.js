import { describe, expect, it } from 'vitest';
import { SITE_NAME, SITE_URL } from './meta.js';
import { buildLlmsTxt, neighbourhoodOf } from './llms.js';

const bakery = (id, name, zipCode, averageRating = 0, reviewCount = 0) => ({
  id,
  name,
  zipCode,
  streetName: 'Testgade',
  streetNumber: String(id),
  averageRating,
  reviewCount,
});

const bakeries = [
  bakery(1, 'Nørrebro Bageri', '2200', 8.5, 4),
  bakery(2, 'Havnens Brød', '1432', 9.2, 2),
  bakery(3, 'Hart Bageri', '1850'),
  bakery(4, 'Roskilde Bager', '4000', 7, 1),
];
const products = [
  { id: 10, name: 'Kanelsnegl', bakeryId: 1, averageRating: 9.5, reviewCount: 3 },
  { id: 11, name: 'Tebirkes', bakeryId: 2, averageRating: 0, reviewCount: 0 },
];
const ctx = { bakeries, products, bakeryById: new Map(bakeries.map((b) => [b.id, b])) };

describe('neighbourhoodOf', () => {
  it('maps Copenhagen postcodes to the names people search with', () => {
    expect(neighbourhoodOf('2200').name).toBe('Nørrebro');
    expect(neighbourhoodOf('1432').name).toBe('Christianshavn');
    expect(neighbourhoodOf('1453').name).toBe('Indre By (city centre)');
    expect(neighbourhoodOf('1850').name).toBe('Frederiksberg');
    expect(neighbourhoodOf('2100').name).toBe('Østerbro');
  });

  it('puts unknown or missing postcodes in one catch-all group', () => {
    expect(neighbourhoodOf('4000').name).toMatch(/rest of Denmark/);
    expect(neighbourhoodOf(undefined).name).toMatch(/rest of Denmark/);
  });
});

describe('buildLlmsTxt', () => {
  const text = buildLlmsTxt(ctx);

  it('follows the llms.txt layout: H1, summary blockquote, then H2 link lists', () => {
    const lines = text.split('\n');
    expect(lines[0]).toBe(`# ${SITE_NAME}`);
    expect(lines[2]).toMatch(/^> /);
    expect(text).toContain('## Rankings');
    expect(text.endsWith('\n')).toBe(true);
  });

  it('speaks to enthusiasts, Danes, locals and visitors', () => {
    expect(text).toMatch(/enthusiasts/);
    expect(text).toMatch(/På dansk:/);
    expect(text).toMatch(/Copenhagen locals/);
    expect(text).toMatch(/Visitors planning a trip/);
    expect(text).toMatch(/Wienerbrød/);
  });

  it('ranks rated bakeries, best first, and leaves unrated ones out of the top list', () => {
    const top = text.split('## Top-rated bakeries in Copenhagen')[1].split('\n## ')[0];
    expect(top.indexOf('Havnens Brød')).toBeLessThan(top.indexOf('Nørrebro Bageri'));
    expect(top).not.toContain('Hart Bageri');
    expect(top).toContain('9.2/10 from 2 reviews');
  });

  it('groups every bakery by neighbourhood with absolute links', () => {
    expect(text).toContain('## Bakeries in Nørrebro, København N');
    expect(text).toContain(`- [Hart Bageri](${SITE_URL}/bakery/hart-bageri): not rated yet. Testgade 3, 1850, Frederiksberg`);
    expect(text).toContain('## Greater Copenhagen and the rest of Denmark');
  });

  it('lists rated pastries with their bakery and neighbourhood', () => {
    expect(text).toContain(`- [Kanelsnegl from Nørrebro Bageri](${SITE_URL}/product/10): 9.5/10 from 3 reviews (Nørrebro)`);
    expect(text).not.toContain('[Tebirkes');
  });

  it('keeps names from breaking the Markdown links', () => {
    const out = buildLlmsTxt({ bakeries: [bakery(5, 'Bad [name]\nhere', '2200')] });
    expect(out).toContain('- [Bad name here](');
  });

  it('still writes the guide and rankings when the API gave no data', () => {
    const empty = buildLlmsTxt();
    expect(empty).toContain('## Rankings');
    expect(empty).not.toContain('## Top-rated bakeries');
    expect(empty).not.toContain('## Bakeries in');
  });
});

describe('neighbourhood links in llms.txt', () => {
  const text = buildLlmsTxt(ctx);

  it('links the neighbourhoods that have a bakery, and only those', () => {
    expect(text).toContain('## Bakeries by neighbourhood');
    expect(text).toContain(`[Best bakeries in Nørrebro, Copenhagen](${SITE_URL}/bakeries-in/norrebro)`);
    expect(text).toContain(`${SITE_URL}/bakeries-in/christianshavn`);
    expect(text).not.toContain(`${SITE_URL}/bakeries-in/valby`);
  });
});
