// Compares a blind solver's answers with the key (docs/09, step 4).
// Usage: node tools/compare-blind.mjs <content file or folder> <map.json> <answers.json>
// answers.json: { "phy-0001": { "answer": "B", "defensible": [] }, ... }
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

const [target, mapPath, answersPath] = process.argv.slice(2);
const walk = (p) => (statSync(p).isDirectory() ? readdirSync(p).flatMap((f) => walk(join(p, f))) : p.endsWith('.json') ? [p] : []);
const key = {};
for (const f of walk(target)) {
  const d = JSON.parse(readFileSync(f, 'utf8'));
  for (const q of Array.isArray(d) ? d : d.questions ?? []) if (q.options) key[q.id] = q.answer;
}
const map = JSON.parse(readFileSync(mapPath, 'utf8'));
const answers = JSON.parse(readFileSync(answersPath, 'utf8'));
const agree = [];
const problems = [];
for (const id of Object.keys(map)) {
  const a = answers[id];
  if (!a) { problems.push(`${id}: not answered`); continue; }
  const picked = map[id][a.answer];
  if (picked !== key[id]) problems.push(`${id}: solver chose ${picked}, key says ${key[id]}`);
  else if (a.defensible && a.defensible.length) problems.push(`${id}: agrees, but solver says ${a.defensible.join(', ')} could also be defended`);
  else agree.push(id);
}
console.log(JSON.stringify({ agree, problems }, null, 2));
