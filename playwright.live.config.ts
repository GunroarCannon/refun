import { defineConfig, devices } from '@playwright/test';

// The live site, in WebKit at iPhone size: what the owner's iPhone gets from Vercel, service worker and all.
// Run in CI by .github/workflows/live.yml. LIVE_URL overrides the address.
export default defineConfig({
  testDir: 'tests/live',
  timeout: 120000,
  retries: 0,
  reporter: [['list']],
  use: { baseURL: process.env.LIVE_URL ?? 'https://refun-app.vercel.app/' },
  projects: [
    { name: 'live-iphone-se', use: devices['iPhone SE (3rd gen)'] },
    { name: 'live-iphone-15', use: devices['iPhone 15 Pro'] },
  ],
});
