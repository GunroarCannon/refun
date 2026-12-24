// Opens the live site three times in WebKit (the last two served by the service worker, as on a phone that
// has opened it before) and records everything that could keep it loading: errors, failed requests, slow
// steps, what the screen shows. The log and screenshots are kept as a CI download.
import { expect, test } from '@playwright/test';
import { writeFileSync, mkdirSync } from 'node:fs';

for (const homeScreen of [false, true]) test(`the live site starts, first visit and repeat visits${homeScreen ? ', opened from the Home Screen' : ''}`, async ({ page }, info) => {
  if (homeScreen) await page.addInitScript(() => Object.defineProperty(navigator, 'standalone', { get: () => true }));
  const log: string[] = [];
  const t0 = Date.now();
  const at = () => `${((Date.now() - t0) / 1000).toFixed(1)}s`;
  page.on('console', (m) => log.push(`${at()} console.${m.type()}: ${m.text()}`));
  page.on('pageerror', (e) => log.push(`${at()} PAGE ERROR: ${e.message}`));
  page.on('requestfailed', (r) => log.push(`${at()} REQUEST FAILED: ${r.url()} ${r.failure()?.errorText}`));
  page.on('response', (r) => { if (r.status() >= 300) log.push(`${at()} HTTP ${r.status()}: ${r.url()}`); });
  mkdirSync('test-results/live', { recursive: true });
  const name = `${info.project.name}${homeScreen ? '-homescreen' : ''}`;
  const state = async () => page.evaluate(async () => ({
    url: location.href,
    started: (window as unknown as { __refunStarted?: boolean }).__refunStarted === true,
    appChildren: document.getElementById('app')?.children.length ?? -1,
    bootFail: !!document.getElementById('boot-fail') && !(document.getElementById('boot-fail') as HTMLElement).hidden,
    heading: document.querySelector('h1')?.textContent ?? null,
    busy: !!document.querySelector('[aria-busy="true"]'),
    sw: navigator.serviceWorker?.controller ? 'controlled' : 'not controlled',
    regs: navigator.serviceWorker ? (await navigator.serviceWorker.getRegistrations()).map((r) => ({ active: r.active?.state, waiting: !!r.waiting, installing: !!r.installing })) : null,
    legacy: typeof (window as unknown as { System?: unknown }).System === 'object',
    modern: (window as unknown as { __vite_is_modern_browser?: boolean }).__vite_is_modern_browser === true,
    lastError: localStorage.getItem('refun-last-error'),
    text: document.body.innerText.slice(0, 300),
  }));
  let ok = true;
  for (let visit = 1; visit <= 3; visit++) {
    log.push(`${at()} --- visit ${visit}`);
    if (visit === 1) await page.goto('./'); else await page.reload();
    const shown = await page.locator('h1').first().waitFor({ timeout: 25000 }).then(() => true, () => false);
    await page.waitForTimeout(visit === 1 ? 8000 : 2000); // first visit: let the service worker install
    const s = await state();
    log.push(`${at()} state ${JSON.stringify(s)}`);
    await page.screenshot({ path: `test-results/live/${name}-visit${visit}.png` });
    if (!shown || s.busy || !s.started) ok = false;
  }
  writeFileSync(`test-results/live/${name}.log`, log.join('\n'));
  console.log(log.join('\n'));
  expect(ok, 'the app showed a screen on every visit').toBe(true);
});
