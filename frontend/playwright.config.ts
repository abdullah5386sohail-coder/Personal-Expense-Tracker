import { defineConfig, devices } from '@playwright/test';

// Uses the installed Microsoft Edge, so no browser download is needed.
const channel = 'msedge';
const OUT = 'node_modules/.e2e-dist'; // never overwrites the real dist/

export default defineConfig({
  testDir: 'e2e',
  fullyParallel: true,
  use: { baseURL: 'http://localhost:4173', channel, screenshot: 'only-on-failure' },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Edge'], channel } },
    { name: 'mobile', use: { ...devices['Pixel 7'], channel }, testMatch: /(transactions|responsive)\.spec\.ts/ },
  ],
  webServer: [
    {
      // The real backend with a local stand-in for Supabase (see e2e/stack.ts).
      command: 'node --import ../backend/node_modules/tsx/dist/loader.mjs e2e/stack.ts',
      url: 'http://localhost:4010/api/health',
    },
    {
      command: `npx vite build --outDir ${OUT} --emptyOutDir && npx vite preview --outDir ${OUT} --port 4173 --strictPort`,
      url: 'http://localhost:4173',
      env: {
        VITE_API_BASE_URL: 'http://localhost:4010',
        VITE_SUPABASE_URL: 'http://localhost:4011',
        VITE_SUPABASE_ANON_KEY: 'anon-key',
      },
    },
  ],
});
