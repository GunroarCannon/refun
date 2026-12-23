// A walk from the link to the first question and through every main screen, at 375 px wide.
// It saves screenshots to screenshots/ for review on a phone (docs/12, "for screens").
import { expect, test, type Page } from '@playwright/test';

/** Saves a screenshot, and checks nothing is wider than the phone. */
async function shot(page: Page, name: string) {
  await page.screenshot({ path: `screenshots/${name}.png`, fullPage: false });
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), `${name} is wider than the screen`).toBe(true);
}

async function installed(page: Page) {
  await page.addInitScript(() => Object.defineProperty(navigator, 'standalone', { get: () => true }));
}

/** Starts today's session, through the ready ritual if it shows. */
async function startToday(page: Page, shotName?: string) {
  await page.getByRole('button', { name: 'Start', exact: true }).click();
  const ritual = page.getByRole('button', { name: 'Start now' });
  await Promise.race([ritual.waitFor(), page.locator('.stem').waitFor()]);
  if (await ritual.isVisible()) {
    if (shotName) { await page.waitForTimeout(2500); await shot(page, shotName); }
    await ritual.click();
  }
  await expect(page.locator('.stem')).toBeVisible();
}

/** Closes the encouragement panel if it shows before the next question, with a screenshot the first time each kind shows. */
const cheerShots = new Set<string>();
async function passCheer(page: Page) {
  const go = page.getByRole('button', { name: 'Next question' });
  // The last answer's explanation leaves first, so the old question is not mistaken for the next one.
  await page.locator('.split').waitFor({ state: 'detached', timeout: 5000 }).catch(() => {});
  await Promise.race([go.waitFor(), page.locator('.stem').waitFor()]);
  if (await go.isVisible()) {
    const kind = (await page.locator('.cheer').getAttribute('class'))?.includes('sixty') ? 'sixty' : 'quarter';
    if (!cheerShots.has(kind)) { cheerShots.add(kind); await page.waitForTimeout(1300); await shot(page, kind === 'quarter' ? '49-cheer-quarter' : '50-cheer-sixty'); }
    await go.click();
  }
}

/** Answers whatever question is showing: the first option, then Sure if asked, then Next. */
async function answerOne(page: Page, pick = 0) {
  await passCheer(page);
  const show = page.getByRole('button', { name: 'Show options' });
  if (await show.isVisible()) await show.click();
  await page.locator('.opt').nth(pick).click();
  const sure = page.getByRole('button', { name: 'Sure', exact: true });
  if (await sure.isVisible({ timeout: 300 }).catch(() => false)) await sure.click();
  await expect(page.locator('.split')).toBeVisible();
}

async function firstRun(page: Page, answerAll = true) {
  await page.goto('./');
  await page.getByRole('button', { name: "Let's set it up" }).click();
  await expect(page.getByRole('heading', { name: 'When is your exam?' })).toBeVisible();
  await page.getByRole('button', { name: 'Next' }).click();
  await page.getByRole('button', { name: 'Next' }).click();
  await page.getByRole('button', { name: 'I eat' }).click();
  await page.getByRole('button', { name: 'Next' }).click();
  await page.getByRole('button', { name: 'Start the look around' }).click();
  for (let i = 0; i < 20; i++) {
    await answerOne(page, answerAll ? (i % 3 === 0 ? 1 : 0) : 0);
    await page.locator('.btn.main').click();
  }
  await expect(page.getByRole('heading', { name: 'That was the look around' })).toBeVisible();
  await page.getByRole('button', { name: 'Next' }).click();
}

test('a backup moves to a fresh copy with a transfer code', async ({ page, browser }) => {
  await installed(page);
  await firstRun(page);
  await page.getByRole('button', { name: 'Skip for now' }).click();
  await page.goto('./#/details');
  await expect(page.locator('pre')).toContainText('Answers saved');
  const saved = (await page.locator('pre').textContent())!.match(/Answers saved: (\d+)/)![1];
  // Make the code the way the app does, through the page.
  await page.goto('./#/settings');
  await page.evaluate(() => { (navigator as any).share = undefined; Object.defineProperty(navigator, 'clipboard', { value: { writeText: (t: string) => { (window as any).__copied = t; return Promise.resolve(); } } }); });
  await page.getByRole('button', { name: 'Share a transfer code' }).click();
  await expect(page.getByText('Transfer code ready')).toBeVisible();
  const transfer = await page.evaluate(() => (window as any).__copied as string);
  expect(transfer.startsWith('REFUN')).toBe(true);

  // A brand new copy, as at a new web address.
  const fresh = await browser.newContext({ ...test.info().project.use });
  const p2 = await fresh.newPage();
  await installed(p2);
  await p2.goto('./');
  await p2.getByRole('button', { name: 'Bring my progress' }).click();
  await p2.waitForTimeout(400);
  await shot(p2, '40-bring-progress');
  await p2.getByLabel('Transfer code').fill(transfer);
  await p2.getByRole('button', { name: 'Bring it in' }).click();
  // Her settings came across too, so the first-run questions are skipped.
  await expect(p2.getByRole('heading', { name: 'JAMB, a little every day' })).toBeHidden();
  await p2.goto('./#/details');
  await expect(p2.locator('pre')).toContainText(`Answers saved: ${saved}`);
  await fresh.close();
});

test('an iPhone in Safari: the picture guide first, then it can carry on in the tab', async ({ page }) => {
  await page.goto('./');
  await expect(page.getByRole('heading', { name: 'Put Re:Fun on your Home Screen' })).toBeVisible();
  await page.waitForTimeout(700);
  await shot(page, '01-install-guide');
  await page.getByRole('button', { name: 'Use it here in Safari for now' }).click();
  await expect(page.getByRole('heading', { name: 'JAMB, a little every day' })).toBeVisible();
  // It remembers, so a reload does not send her back to the guide.
  await page.reload();
  await expect(page.getByRole('heading', { name: 'JAMB, a little every day' })).toBeVisible();
});

test('from the link to the first question, then every main screen', async ({ page }) => {
  await installed(page);
  await page.goto('./');
  await expect(page.getByRole('heading', { name: 'JAMB, a little every day' })).toBeVisible();
  await page.waitForTimeout(1600);
  await shot(page, '02-welcome');
  await page.getByRole('button', { name: "Let's set it up" }).click();
  await expect(page.getByRole('heading', { name: 'When is your exam?' })).toBeVisible();
  await page.waitForTimeout(900);
  await shot(page, '41-first-run-exam-date');
  await page.getByRole('button', { name: 'Next' }).click();
  await expect(page.getByRole('heading', { name: 'Which days can you study?' })).toBeVisible();
  await page.waitForTimeout(900);
  await shot(page, '42-first-run-days');
  await page.getByRole('button', { name: 'Next' }).click();
  await page.getByRole('button', { name: 'I eat' }).click();
  await page.waitForTimeout(500);
  await shot(page, '03-first-run-cue');
  await page.getByRole('button', { name: 'Next' }).click();
  await expect(page.getByRole('heading', { name: 'A look around' })).toBeVisible();
  await page.waitForTimeout(2200);
  await shot(page, '43-look-around');
  await page.getByRole('button', { name: 'Start the look around' }).click();
  await expect(page.locator('.stem')).toBeVisible();
  await shot(page, '04-question');
  for (let i = 0; i < 20; i++) {
    await answerOne(page, i % 3 === 0 ? 1 : 0);
    if (i === 0) await shot(page, '05-split-wrong');
    await page.locator('.btn.main').click();
  }
  await page.getByRole('button', { name: 'Next' }).click();

  // Her Peep.
  await expect(page.getByRole('heading', { name: 'Make your Peep' })).toBeVisible();
  await page.waitForTimeout(800);
  await shot(page, '06-peep');
  await page.getByRole('button', { name: 'Save' }).click();

  // Today.
  await expect(page.getByRole('button', { name: 'Start' })).toBeVisible();
  await page.waitForTimeout(500);
  await shot(page, '07-today');

  // A session: the ready ritual, a warm-up with options hidden first, then the split.
  await startToday(page, '36-ready-ritual');
  await shot(page, '08-session-question');
  await answerOne(page, 0);
  await page.waitForTimeout(400);
  await shot(page, '09-session-split');

  // Force-quit straight after an answer: it is still there.
  await page.goto('./#/details');
  await expect(page.locator('pre')).toContainText('Answers saved: 21');
  await page.reload();
  await expect(page.locator('pre')).toContainText('Answers saved: 21');

  await page.goto('./#/topics/physics');
  await shot(page, '10-topics');
  await page.goto('./#/topic/P3');
  await shot(page, '11-topic-page');
  await page.goto('./#/play');
  await page.waitForTimeout(700);
  await shot(page, '12-play');
  await page.goto('./#/settings');
  await shot(page, '13-settings');
  await page.goto('./#/hall');
  await expect(page.getByText('Mock 1', { exact: true })).toBeVisible();
  await shot(page, '14-hall');
  await page.goto('./#/about');
  await page.waitForTimeout(700);
  await shot(page, '37-about');
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight * 0.62));
  await page.waitForTimeout(300);
  await shot(page, '38-about-placebo');
  await page.goto('./#/settings');
  await page.locator('#backup').scrollIntoViewIfNeeded();
  await page.evaluate(() => window.scrollBy(0, -20));
  await page.waitForTimeout(500);
  await shot(page, '39-settings-backup');
});

test('the Hall: a practice run with the keyboard only, and a result to copy', async ({ page }) => {
  await installed(page);
  await firstRun(page);
  await page.getByRole('button', { name: 'Skip for now' }).click();
  await page.goto('./#/hall');
  await page.getByRole('button', { name: /Start a practice run/ }).click();
  await expect(page.locator('.timer')).toBeVisible();
  await page.keyboard.press('b');
  await page.keyboard.press('n');
  await page.keyboard.press('a');
  await shot(page, '15-hall-run');
  await page.getByRole('button', { name: 'Calculator' }).click();
  await shot(page, '16-hall-calculator');
  await page.getByRole('button', { name: 'Close' }).click();
  await page.keyboard.press('s');
  await expect(page.getByRole('alertdialog')).toBeVisible();
  await page.keyboard.press('r');
  await expect(page.getByRole('alertdialog')).toBeHidden();
  await page.keyboard.press('s');
  await page.keyboard.press('y');
  await expect(page.getByRole('button', { name: 'Copy result' })).toBeVisible();
  await shot(page, '17-hall-result');
});

test('games open and end with the why', async ({ page }) => {
  await installed(page);
  await firstRun(page);
  await page.getByRole('button', { name: 'Skip for now' }).click();
  await page.goto('./#/play/two-doors');
  await page.locator('.btn.wide').first().click();
  await page.getByRole('button', { name: 'Untimed' }).click();
  await page.locator('.door').first().click();
  await shot(page, '18-two-doors');
  await page.goto('./#/play/stress-test');
  await page.locator('.syl').first().click();
  await shot(page, '19-stress-test');
  await page.goto('./#/play/case-file');
  await page.locator('.btn.wide').first().click();
  await page.getByRole('button', { name: 'Another clue' }).click();
  await shot(page, '20-case-file');
  await page.goto('./#/play/put-in-order');
  await page.locator('.btn.wide').first().click();
  await shot(page, '21-put-in-order');
  await page.goto('./#/play/which-formula');
  await page.getByRole('button', { name: 'Untimed' }).click();
  await shot(page, '22-which-formula');
  await page.goto('./#/play/village-people');
  await page.waitForTimeout(600);
  await shot(page, '23-village-people');
  await page.getByRole('button', { name: 'Collect them' }).click();
  await answerOne(page, 0);
  await page.locator('.btn.main').click();
});

test('rivals and the lab', async ({ page }) => {
  await installed(page);
  await firstRun(page);
  await page.getByRole('button', { name: 'Skip for now' }).click();
  await page.goto('./#/play/duel');
  await page.waitForTimeout(600);
  await shot(page, '25-rivals');
  await page.locator('.rivalcard').first().click();
  await answerOne(page, 0);
  await shot(page, '26-duel');
  for (const [id, n] of [['projectile', '27'], ['gas', '28'], ['waves', '29'], ['circuit', '30'], ['pendulum', '31'], ['lens', '32'], ['half-life', '33'], ['ph', '34']]) {
    await page.goto(`./#/play/lab/${id}`);
    await page.locator('.opt').first().click();
    await expect(page.locator('.simframe')).toBeVisible();
    await page.waitForTimeout(900);
    await shot(page, `${n}-lab-${id}`);
  }
  await page.goto('./#/today');
  await page.waitForTimeout(900);
  await shot(page, '35-today-with-rivals');
});

test('larger text and dark mode still fit', async ({ page }) => {
  await installed(page);
  await firstRun(page);
  await page.getByRole('button', { name: 'Skip for now' }).click();
  await page.goto('./#/settings');
  await page.getByRole('button', { name: 'Larger' }).click();
  await page.getByRole('button', { name: 'On', exact: true }).first().click();
  await page.goto('./#/today');
  await startToday(page);
  await answerOne(page, 1);
  await shot(page, '24-large-text-dark');
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
  expect(overflow).toBe(false);
});

test('a full mock paper: passages for comprehension and cloze, readable in dark mode', async ({ page }) => {
  await installed(page);
  await firstRun(page);
  await page.getByRole('button', { name: 'Skip for now' }).click();
  await page.goto('./#/settings');
  await page.getByRole('button', { name: 'On', exact: true }).first().click();
  await page.goto('./#/hall');
  await expect(page.getByText('Mock 1', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: /Full paper/ }).first().click();
  await page.getByRole('button', { name: 'Skip' }).click();
  await expect(page.locator('.timer')).toBeVisible();
  await expect(page.locator('.qcount')).toContainText('Question 1 of 180');
  await expect(page.locator('.passage')).toBeVisible();
  // Every text in the Hall is dark on light, even with the app in dark mode.
  const pale = await page.evaluate(() => {
    const bad: string[] = [];
    for (const el of document.querySelectorAll('.hall *')) {
      const c = getComputedStyle(el as Element).color.match(/\d+/g)?.map(Number);
      if (c && c.length >= 3 && (el as HTMLElement).innerText?.trim() && c[0] > 140 && c[1] > 140 && c[2] > 140 && !(el as Element).closest('.btn.main, .done, .grid, [aria-pressed="true"]')) bad.push((el as HTMLElement).className || el.tagName);
    }
    return bad;
  });
  expect(pale, 'pale text in the Hall').toEqual([]);
  await shot(page, '44-mock-comprehension');
  for (let i = 0; i < 5; i++) await page.keyboard.press('n');
  await expect(page.locator('.passage .gap.here')).toBeVisible();
  await shot(page, '45-mock-cloze');
  await page.keyboard.press('n');
  await page.getByRole('button', { name: 'Biology' }).click();
  await expect(page.locator('.qcount')).toContainText('Question 61 of 180. Biology');
  await shot(page, '46-mock-biology');
});
