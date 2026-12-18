import { describe, expect, it } from 'vitest';
import { environmentFor } from './monitoring';

describe('environmentFor', () => {
  it('labels the production domain production', () => {
    expect(environmentFor('crumbcompass.dk')).toBe('production');
    expect(environmentFor('www.crumbcompass.dk')).toBe('production');
  });

  it('labels everything else staging', () => {
    expect(environmentFor('crumbcompass-web.vercel.app')).toBe('staging');
    expect(environmentFor('crumbcompass-web-abc123.vercel.app')).toBe('staging');
  });
});
