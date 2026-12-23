// Prints questions with no answers, explanations, hints or calc, for the blind check (docs/09).
// Options are shuffled and lettered, so the answer cannot be guessed from its position.
// Usage: node tools/print-blind.mjs <file or folder> [--map path/to/map.json] [--seed n] [--only-draft]
// The map (letter -> option id) goes to a separate file that the solver must not see.
import { readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const args = process.argv.slice(2);
const target = args.find((a) => !a.startsWith('--'));
const mapPath = args.includes('--map') ? args[args.indexOf('--map') + 1] : null;
const onlyDraft = args.includes('--only-draft');
const seed = args.includes('--seed') ? Number(args[args.indexOf('--seed') + 1]) : 7;
if (!target) { console.error('Usage: node tools/print-blind.mjs <file or folder> [--map map.json]'); process.exit(1); }

const walk = (p) => (statSync(p).isDirectory() ? readdirSync(p).sort().flatMap((f) => walk(join(p, f))) : p.endsWith('.json') ? [p] : []);
let s = seed;
const rand = () => ((s = (s * 1103515245 + 12345) % 2147483648) / 2147483648);
const plain = (t) => t.replace(/\^([^^]+)\^/g, '^$1').replace(/~([^~]+)~/g, '_$1');

const map = {};
let n = 0;
for (const file of walk(target)) {
  const data = JSON.parse(readFileSync(file, 'utf8'));
  const items = Array.isArray(data) ? data : data.questions ?? [];
  for (const q of items) {
    if (!q.options) continue;
    if (onlyDraft && q.status !== 'draft') continue;
    const opts = [...q.options];
    if (q.shuffle !== false) for (let i = opts.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [opts[i], opts[j]] = [opts[j], opts[i]]; }
    map[q.id] = {};
    console.log(`${++n}. [${q.id}] ${plain(q.stem)}`);
    opts.forEach((o, i) => { const L = 'ABCD'[i]; map[q.id][L] = o.id; console.log(`   ${L}. ${plain(o.text)}`); });
    console.log('');
  }
}
if (mapPath) writeFileSync(mapPath, JSON.stringify(map, null, 2));
