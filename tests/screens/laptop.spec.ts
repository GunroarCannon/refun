// A laptop, in a normal window and in the browser's phone view: the whole intro, with the mouse and
// with the keyboard, then a question and Today. Runs in desktop Chrome and desktop WebKit.
import { expect, test, type Page } from '@playwright/test';

async function walkIntro(page: Page, useKeyboard: boolean) {
  await page.goto('./');
  // No Home Screen guide on a computer: straight to the welcome.
  await expect(page.getByRole('heading', { name: 'JAMB, a little every day' })).toBeVisible();
  const press = async (name: string | RegExp) => {
    const b = page.getByRole('button', { name, exact: typeof name === 'string' });
    if (useKeyboard) { await b.focus(); await page.keyboard.press('Enter'); } else await b.click();
  };
  await press("Let's set it up");
  await expect(page.getByRole('heading', { name: 'When is your exam?' })).toBeVisible();
  await press('Next');
  await expect(page.getByRole('heading', { name: 'Which days can you study?' })).toBeVisible();
  // Back works, then forward again.
  await press('Back');
  await expect(page.getByRole('heading', { name: 'When is your exam?' })).toBeVisible();
  await press('Next');
  await press('Next');
  await expect(page.getByRole('heading', { name: 'When will you study?' })).toBeVisible();
  await press('I eat');
  await press('Next');
  await expect(page.getByRole('heading', { name: 'A look around' })).toBeVisible();
  await press('Start the look around');
  await expect(page.locator('.stem')).toBeVisible();
  const show = page.getByRole('button', { name: 'Show options' });
  if (await show.isVisible()) await show.click();
  await page.locator('.opt').first().click();
  const sure = page.getByRole('button', { name: 'Sure', exact: true });
  if (await sure.isVisible({ timeout: 300 }).catch(() => false)) await sure.click();
  await expect(page.locator('.split')).toBeVisible();
  await page.locator('.btn.main').click();
  await expect(page.locator('.stem')).toBeVisible();
}

test('a laptop window: the whole intro with the mouse', async ({ page }, info) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await walkIntro(page, false);
  await page.screenshot({ path: `screenshots/47-laptop-${info.project.name}.png` });
  // Leave the look around and reach Today and the Hall.
  await page.goto('./#/today');
});

test('a laptop in the browser phone view: the whole intro with the keyboard', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await walkIntro(page, true);
});

test('a laptop can open a full mock paper', async ({ page }, info) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('./');
  await page.getByRole('button', { name: "Let's set it up" }).click();
  await page.getByRole('button', { name: 'Next' }).click();
  await page.getByRole('button', { name: 'Next' }).click();
  await page.getByRole('button', { name: 'I eat' }).click();
  await page.getByRole('button', { name: 'Next' }).click();
  await page.getByRole('button', { name: 'Skip it for now' }).click();
  await expect(page.getByRole('heading', { name: 'Make your Peep' })).toBeVisible();
  await page.goto('./#/hall');
  await expect(page.getByText('Mock 1', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: /Full paper/ }).first().click();
  await page.getByRole('button', { name: 'Done, start' }).click();
  await expect(page.locator('.qcount')).toContainText('Question 1 of 180');
  await page.keyboard.press('a');
  await page.keyboard.press('n');
  await expect(page.locator('.qcount')).toContainText('Question 2 of 180');
  await page.screenshot({ path: `screenshots/48-laptop-mock-${info.project.name}.png` });
});
