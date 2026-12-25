// The owner's iPhone 6 runs iOS 12, Safari 12 (December 2026). Safari 12 loads modules but fails the modern
// check, so it starts the fully transpiled copy. This test makes the browser take that same path, with the
// newer built-ins that Safari 12 lacks taken away, and walks the first run, a question and Teach Kiki.
import { expect, test, type Page } from '@playwright/test';

async function asSafari12(page: Page) {
  await page.addInitScript(() => {
    const w = window as unknown as Record<string, unknown>;
    delete (String.prototype as unknown as Record<string, unknown>).matchAll;
    delete (String.prototype as unknown as Record<string, unknown>).replaceAll;
    delete (Promise as unknown as Record<string, unknown>).allSettled;
    delete (Promise as unknown as Record<string, unknown>).any;
    delete (Array.prototype as unknown as Record<string, unknown>).at;
    delete (Object as unknown as Record<string, unknown>).hasOwn;
    delete (File.prototype as unknown as Record<string, unknown>).text;
    for (const k of ['PointerEvent', 'CompressionStream', 'DecompressionStream', 'SpeechRecognition', 'webkitSpeechRecognition', 'ResizeObserver', 'structuredClone']) { try { delete w[k]; } catch { w[k] = undefined; } }
    Object.defineProperty(navigator, 'standalone', { get: () => true });
  });
  await page.route(/\/(refun\/)?(index\.html)?(#.*)?$/, async (route) => {
    if (route.request().resourceType() !== 'document') return route.fallback();
    const res = await route.fetch();
    let html = await res.text();
    html = html.replace(/<script type="module" crossorigin src="[^"]*"><\/script>/g, '').replace('window.__vite_is_modern_browser=true', '');
    await route.fulfill({ response: res, body: html, headers: { ...res.headers(), 'content-type': 'text/html' } });
  });
}

test('an iPhone 6 (Safari 12) starts the app and can study', async ({ page }) => {
  test.setTimeout(150000);
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await asSafari12(page);
  await page.goto('./');
  await expect(page.getByRole('heading', { name: 'JAMB, a little every day' })).toBeVisible({ timeout: 40000 });
  expect(await page.evaluate(() => typeof (window as unknown as { System?: unknown }).System)).toBe('object');
  await page.waitForTimeout(500);
  await page.screenshot({ path: 'screenshots/57-iphone6-welcome.png' });
  await page.getByRole('button', { name: "Let's set it up" }).click();
  await page.getByRole('button', { name: 'Next' }).click();
  await page.getByRole('button', { name: 'Next' }).click();
  await page.getByRole('button', { name: 'I eat' }).click();
  await page.getByRole('button', { name: 'Next' }).click();
  await page.getByRole('button', { name: 'Start the look around' }).click();
  await expect(page.locator('.stem')).toBeVisible();
  const show = page.getByRole('button', { name: 'Show options' });
  if (await show.isVisible()) await show.click();
  await page.locator('.opt').first().click();
  const sure = page.getByRole('button', { name: 'Sure', exact: true });
  if (await sure.isVisible({ timeout: 300 }).catch(() => false)) await sure.click();
  await expect(page.locator('.split')).toBeVisible();
  await page.screenshot({ path: 'screenshots/58-iphone6-question.png' });
  // The answer was saved and survives a reload.
  await page.reload();
  // The look around picks up where it stopped, so the saved answer and session came back.
  await expect(page.getByRole('button', { name: 'Stop for now' })).toBeVisible({ timeout: 40000 });
  await page.goto('./#/play/teach');
  await page.getByRole('button', { name: 'Skip it for now' }).click();
  await page.getByRole('button', { name: 'Skip for now' }).click({ timeout: 30000 });
  await expect(page.getByRole('heading', { name: 'Make your Peep' })).toHaveCount(0);
  await page.goto('./#/play/teach');
  await page.getByRole('button', { name: /^Transport/ }).click();
  await page.locator('#teach-notes').fill('Red blood cells carry oxygen using haemoglobin. Phloem carries sugar from the leaves to the roots. Xylem carries water.');
  await page.getByRole('button', { name: 'Talk to Kiki' }).click();
  await expect(page.getByText(/cannot turn speech into text/)).toBeVisible();
  await page.getByRole('button', { name: /Quiz Kiki/ }).click();
  await expect(page.locator('.teach-why')).toBeVisible();
  expect(errors.filter((e) => !/import\.meta\.resolve|vite/.test(e))).toEqual([]);
});
