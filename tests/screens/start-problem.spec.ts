// If the saved progress cannot be opened, the app says so with a way out, instead of loading forever.
import { expect, test } from '@playwright/test';

test('storage that fails shows help, not an endless blank screen', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'standalone', { get: () => true });
    // Storage that never answers, the way the owner's iPhone kept loading.
    (indexedDB as unknown as { open: unknown }).open = () => Object.assign(new EventTarget(), { result: null, error: null, readyState: 'pending', onsuccess: null, onerror: null, onupgradeneeded: null, onblocked: null });
  });
  await page.goto('./');
  await expect(page.getByRole('heading', { name: 'Re:Fun is having trouble starting' })).toBeVisible({ timeout: 25000 });
  await expect(page.getByRole('button', { name: 'Try again' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Load a fresh copy' })).toBeVisible();
  await expect(page.getByText(/took more than 12 seconds/)).toBeVisible();
  await page.screenshot({ path: 'screenshots/59-trouble-starting.png' });
});
