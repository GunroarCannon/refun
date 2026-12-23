// Teach Kiki: explain a topic, watch Kiki learn the words, then Kiki sits the quiz on them.
import { expect, test } from '@playwright/test';

test('teach Kiki a topic and see its score', async ({ page }) => {
  await page.addInitScript(() => Object.defineProperty(navigator, 'standalone', { get: () => true }));
  await page.goto('./');
  await page.getByRole('button', { name: "Let's set it up" }).click();
  await page.getByRole('button', { name: 'Next' }).click();
  await page.getByRole('button', { name: 'Next' }).click();
  await page.getByRole('button', { name: 'I eat' }).click();
  await page.getByRole('button', { name: 'Next' }).click();
  await page.getByRole('button', { name: 'Skip it for now' }).click();
  await page.getByRole('button', { name: 'Skip for now' }).click();

  await page.goto('./#/play');
  await page.getByRole('link', { name: /Teach Kiki/ }).click();
  await expect(page.getByRole('heading', { name: 'Teach Kiki' })).toBeVisible();
  await page.waitForTimeout(600);
  await page.screenshot({ path: 'screenshots/51-teach-pick.png' });

  await page.getByRole('button', { name: /^Transport/ }).click();
  const quiz = page.getByRole('button', { name: /Quiz Kiki/ });
  await expect(quiz).toBeDisabled();
  await page.locator('#teach-notes').pressSequentially('Blood leaves the heart in arteries and comes back in veins. Veins have valves. ', { delay: 5 });
  await page.locator('#teach-notes').pressSequentially('Red blood cells carry oxygen using haemoglobin. Phloem carries sugar from the leaves down to the roots. Xylem carries water up. ', { delay: 5 });
  await expect(page.locator('.teach-count b')).not.toHaveText('0');
  await page.waitForTimeout(700);
  await page.screenshot({ path: 'screenshots/52-teach-board.png' });
  await expect(quiz).toBeEnabled();
  await quiz.click();

  await expect(page.locator('.kiki-think')).toBeVisible();
  await page.waitForTimeout(650);
  await page.screenshot({ path: 'screenshots/53-teach-thinking.png' });
  await expect(page.locator('.teach-why')).toBeVisible();
  await page.waitForTimeout(500);
  await page.screenshot({ path: 'screenshots/54-teach-answer.png' });
  for (let i = 0; i < 10; i++) {
    const btn = page.getByRole('button', { name: /Next question|See the score/ });
    await expect(btn).toBeEnabled();
    const last = (await btn.textContent())?.includes('See the score');
    await btn.click();
    if (last) break;
  }
  await expect(page.getByText('YOUR SCORE')).toBeVisible();
  await page.waitForTimeout(600);
  await page.screenshot({ path: 'screenshots/55-teach-score.png' });
  // The notes are kept for the next try.
  const more = page.getByRole('button', { name: 'Teach Kiki more' });
  if (await more.isVisible()) {
    await more.click();
    await expect(page.locator('#teach-notes')).toHaveValue(/Phloem carries sugar/);
  }
});
