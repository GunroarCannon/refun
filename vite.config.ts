/// <reference types="vitest/config" />
import { defineConfig } from 'vite';
import preact from '@preact/preset-vite';
import { VitePWA } from 'vite-plugin-pwa';
import legacy from '@vitejs/plugin-legacy';
import { readFileSync } from 'node:fs';

const pkg = JSON.parse(readFileSync(new URL('./package.json', import.meta.url), 'utf8'));

// The web address is chosen once and never changed (docs/00, decision 6).
// Vercel serves the site at the root. GitHub Pages serves this repository at /refun/.
// BASE_PATH overrides both.
const BASE = process.env.BASE_PATH ?? (process.env.VERCEL ? '/' : '/refun/');

export default defineConfig({
  base: BASE,
  define: {
    __APP_VERSION__: JSON.stringify(pkg.version),
  },
  plugins: [
    preact(),
    // Older iPhones (owner's iPhone 6: iOS 12, Safari 12, December 2026). The main code is lowered to what
    // Safari 12 reads, with the missing built-ins added; a fully transpiled copy loads if even that fails.
    legacy({
      targets: ['ios >= 12', 'safari >= 12'],
      modernTargets: ['ios >= 12', 'safari >= 12', 'chrome >= 80', 'firefox >= 78', 'edge >= 80'],
      modernPolyfills: true,
      renderLegacyChunks: true,
    }),
    VitePWA({
      // "prompt": a new version waits and starts the next time she opens the app,
      // never in the middle of a session or a mock (docs/07, Updates).
      registerType: 'prompt',
      injectRegister: false,
      includeAssets: ['apple-touch-icon.png'],
      manifest: {
        name: 'Re:Fun',
        short_name: 'Re:Fun',
        description: 'Offline practice for the UTME.',
        lang: 'en-GB',
        start_url: BASE,
        scope: BASE,
        display: 'standalone',
        background_color: '#FFFFFF',
        theme_color: '#FFC81E',
        icons: [
          { src: 'icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        // Everything she needs offline is saved at first open, the mock papers included,
        // so the Hall works with no data even if she has never opened it online (decision 36).
        globPatterns: ['**/*.{js,css,html,svg,png,woff2}'],
        // The older-Safari copy is not saved ahead: newer phones never use it, and it would double the first
        // download, which on slow data could stop a new version ever finishing (decision 49). Older Safari
        // keeps it as it loads, below.
        globIgnores: ['**/*-legacy-*.js', '**/polyfills-legacy-*.js'],
        maximumFileSizeToCacheInBytes: 4 * 1024 * 1024,
        navigateFallback: 'index.html',
        cleanupOutdatedCaches: true,
        // A new version takes over as soon as it has downloaded, so a broken copy can never stay stuck on a phone
        // (decision 47). The page in use is not reloaded: the new version shows the next time she opens the app.
        skipWaiting: true,
        runtimeCaching: [
          {
            urlPattern: ({ url }) => /-legacy-[^/]+\.js$/.test(url.pathname),
            handler: 'CacheFirst',
            options: { cacheName: 'refun-legacy', expiration: { maxEntries: 30 } },
          },
          {
            urlPattern: ({ url }) => /\/assets\/mock-[^/]+\.js$/.test(url.pathname),
            handler: 'CacheFirst',
            options: { cacheName: 'refun-mocks', expiration: { maxEntries: 20 } },
          },
        ],
      },
    }),
  ],
  build: {
    cssTarget: 'safari12',
  },
  test: {
    include: ['tests/core/**/*.test.ts', 'tests/data/**/*.test.ts', 'tests/tools/**/*.test.ts'],
    environment: 'node',
  },
});
