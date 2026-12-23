import { defineConfig, devices } from '@playwright/test';

// Screens are tested in WebKit, the engine Safari uses, at the size of the smallest supported iPhone.
// WebKit is not a real iPhone (docs/07): the phone test list still has to be done by hand.
// LOCAL_CHROMIUM lets a machine without WebKit run the same checks in Chromium.
const local = process.env.LOCAL_CHROMIUM;

export default defineConfig({
  testDir: 'tests/screens',
  timeout: 60000,
  retries: 0,
  reporter: [['list']],
  use: {
    baseURL: 'http://localhost:4173/refun/',
    ...(local
      ? { ...devices['iPhone SE (3rd gen)'], browserName: 'chromium', defaultBrowserType: 'chromium', launchOptions: { executablePath: local, args: (process.env.LOCAL_CHROMIUM_ARGS ?? '').split(' ').filter(Boolean) } }
      : devices['iPhone SE (3rd gen)']),
  },
  webServer: {
    command: 'npm run build && npx vite preview --port 4173 --strictPort',
    url: 'http://localhost:4173/refun/',
    reuseExistingServer: true,
    timeout: 120000,
  },
});
