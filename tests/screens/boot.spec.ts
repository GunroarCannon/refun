// If the app code cannot start, the page says so and offers a fresh copy, instead of staying blank.
import { expect, test } from '@playwright/test';

test('a broken app file shows the "could not start" help, not a blank page', async ({ page }) => {
  await page.route(/\/assets\/index-[^/]*\.js$/, (r) => r.fulfill({ contentType: 'text/javascript', body: 'export const x = }{;' }));
  await page.goto('./');
  await expect(page.getByRole('heading', { name: 'Re:Fun could not start' })).toBeVisible({ timeout: 15000 });
  await expect(page.getByText('Your progress is safe.')).toBeInViewport();
  await expect(page.getByRole('button', { name: 'Load a fresh copy' })).toBeInViewport();
  await page.screenshot({ path: 'screenshots/56-could-not-start.png' });
});

test('a normal start hides the help', async ({ page }) => {
  await page.goto('./');
  await expect(page.getByRole('heading', { name: 'JAMB, a little every day' }).or(page.getByRole('heading', { name: /Home Screen/ }))).toBeVisible();
  await expect(page.locator('#boot-fail')).toHaveCount(0);
});
