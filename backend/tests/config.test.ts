import { describe, expect, it } from 'vitest';
import { loadConfig } from '../src/config/env.js';

const env = { SUPABASE_URL: 'https://x.supabase.co', SUPABASE_ANON_KEY: 'sb_publishable_x' };
const legacyKey = (role: string) => `h.${Buffer.from(JSON.stringify({ role })).toString('base64url')}.s`;

describe('loadConfig', () => {
  it('parses frontend origins', () => {
    const config = loadConfig({ ...env, FRONTEND_URL: 'http://a.test/, http://b.test' });
    expect(config.corsOrigins).toEqual(['http://a.test', 'http://b.test']);
  });

  it('accepts a legacy anon key', () => {
    expect(() => loadConfig({ ...env, SUPABASE_ANON_KEY: legacyKey('anon') })).not.toThrow();
  });

  it.each(['sb_secret_x', legacyKey('service_role')])('refuses a key that bypasses RLS', (key) => {
    expect(() => loadConfig({ ...env, SUPABASE_ANON_KEY: key })).toThrow(/service_role/);
  });

  it('names missing variables', () => {
    expect(() => loadConfig({})).toThrow(/SUPABASE_URL.*SUPABASE_ANON_KEY/);
  });
});
