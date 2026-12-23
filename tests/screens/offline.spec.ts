// It must work with no internet after the first load (rule A3). This is a browser check, not a real iPhone:
// the phone test (installed, airplane mode, fully closed) still has to be done by hand (docs/07).
import { expect, test } from '@playwright/test';

test('opens with no internet after the first load', async ({ page, context, browserName }) => {
  test.skip(browserName === 'webkit' && !!process.env.CI && !process.env.SW_IN_WEBKIT, 'Playwright WebKit on Linux may not run service workers; set SW_IN_WEBKIT=1 to try');
  await page.addInitScript(() => Object.defineProperty(navigator, 'standalone', { get: () => true }));
  await page.goto('./');
  await page.evaluate(async () => { await navigator.serviceWorker.ready; });
  // Wait until every file is saved.
  await expect.poll(async () => page.evaluate(async () => (await caches.keys()).length), { timeout: 20000 }).toBeGreaterThan(0);
  await page.waitForTimeout(1500);
  await context.setOffline(true);
  await page.reload();
  await expect(page.getByRole('heading', { name: 'When is your exam?' })).toBeVisible();
  await page.goto('./#/hall');
  await expect(page.getByRole('heading', { name: 'When is your exam?' })).toBeVisible();
});
