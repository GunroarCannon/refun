// Fails the build check if the built app could stop loading on older iPhones.
// The owner's iPhone 6 runs iOS 12, Safari 12 (December 2026). Safari 12 fails the modern check and starts the
// "-legacy" copy, so every legacy file must be plain enough for Safari 12 to read (ES2019 syntax at most: no ?. or ??).
// Also: no regular expression look-behind anywhere, which Safari reads only from iOS 16.4.
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { parse } from 'acorn';

const dir = 'dist/assets';
const bad = [];
const files = readdirSync(dir).filter((x) => x.endsWith('.js'));
for (const f of files) {
  const src = readFileSync(join(dir, f), 'utf8');
  for (const m of src.matchAll(/\(\?<[=!]/g)) bad.push(`${f}: regular expression look-behind near "${src.slice(Math.max(0, m.index - 40), m.index + 30)}"`);
  if (f.includes('-legacy-')) {
    try { parse(src, { ecmaVersion: 2019, sourceType: 'script' }); }
    catch (e) { bad.push(`${f}: Safari 12 cannot read this: ${e.message} near "${src.slice(Math.max(0, e.pos - 50), e.pos + 30)}"`); }
  }
}
if (!files.some((f) => /^index-legacy-.*\.js$/.test(f))) bad.push('No legacy copy of the app was built, so Safari 12 has nothing to start.');
const html = readFileSync('dist/index.html', 'utf8');
if (!html.includes('vite-legacy-entry')) bad.push('index.html does not load the legacy copy.');
if (!html.includes('boot-fail')) bad.push('index.html lost the "could not start" help.');
if (bad.length) { console.error(`The app may not load on older iPhones:\n${bad.join('\n')}`); process.exit(1); }
console.log(`Bundle check passed: ${files.filter((f) => f.includes('-legacy-')).length} legacy files readable by Safari 12, no look-behind.`);
