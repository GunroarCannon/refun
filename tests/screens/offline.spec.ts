// It must work with no internet after the first load (rule A3). This is a browser check, not a real iPhone:
// the phone test (installed, airplane mode, fully closed) still has to be done by hand (docs/07).
import { expect, test } from '@playwright/test';

test('opens with no internet after the first load, including the lab and the drawings', async ({ page, context }) => {
  await page.addInitScript(() => Object.defineProperty(navigator, 'standalone', { get: () => true }));
  await page.goto('./');
  await page.evaluate(async () => { await navigator.serviceWorker.ready; });
  // Wait until every file is saved.
  await expect.poll(async () => page.evaluate(async () => (await caches.keys()).length), { timeout: 20000 }).toBeGreaterThan(0);
  await page.waitForTimeout(1500);
  await context.setOffline(true);
  await page.reload();
  await expect(page.getByRole('heading', { name: 'JAMB, a little every day' })).toBeVisible();
  await page.goto('./#/hall');
  await expect(page.getByRole('heading', { name: 'JAMB, a little every day' })).toBeVisible();
  // Every file the app needs is in the offline cache, the drawing code included.
  const missing = await page.evaluate(async () => {
    const urls = [...document.querySelectorAll('script[src], link[rel=stylesheet]')].map((e) => (e as HTMLScriptElement).src || (e as HTMLLinkElement).href)
      // The older-Safari copy is kept as it is used, not ahead (decision 49); this browser never loads it.
      .filter((u) => !/-legacy-/.test(u));
    const out: string[] = [];
    for (const u of urls) if (!(await caches.match(u))) out.push(u);
    const keys = (await Promise.all((await caches.keys()).map(async (k) => (await (await caches.open(k)).keys()).map((r) => r.url)))).flat();
    if (!keys.some((k) => /\/assets\/lib-[^/]+\.js$/.test(k))) out.push('the Open Peeps drawing code');
    return out;
  });
  expect(missing).toEqual([]);
});
