// Fails the build check if the app code uses something older iPhones cannot read at all.
// A regular expression with look-behind, such as (?<=x) or (?<!x), stops Safari before iOS 16.4 from
// loading any of the app (December 2026: Re:Fun would not open on the owner's iPhone).
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const dir = 'dist/assets';
const bad = [];
for (const f of readdirSync(dir).filter((x) => x.endsWith('.js'))) {
  const src = readFileSync(join(dir, f), 'utf8');
  for (const [name, re] of [['regular expression look-behind', /\(\?<[=!]/g]]) {
    for (const m of src.matchAll(re)) bad.push(`${f}: ${name} near "${src.slice(Math.max(0, m.index - 40), m.index + 30)}"`);
  }
}
if (bad.length) { console.error(`App code that older iPhones cannot load:\n${bad.join('\n')}`); process.exit(1); }
console.log('Bundle check passed: nothing that stops older iPhones loading the app.');
