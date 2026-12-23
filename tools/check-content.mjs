// Runs every automatic check in docs/09 over content/. Exit code 1 on any failure.
import { readFileSync, readdirSync, existsSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { checkQuestions, checkPassages, checkGames } from './content-lib.mjs';

const root = new URL('../content/', import.meta.url).pathname;
const readJson = (p) => {
  try { return JSON.parse(readFileSync(p, 'utf8')); } catch (e) { console.error(`${p}: not valid JSON (${e.message})`); process.exit(1); }
};
const walk = (dir) => (existsSync(dir) ? readdirSync(dir).flatMap((f) => { const p = join(dir, f); return statSync(p).isDirectory() ? walk(p) : p.endsWith('.json') ? [p] : []; }) : []);

const topics = new Set(readJson(join(root, 'topics.json')).topics.map((t) => t.code));
const passageFiles = walk(join(root, 'passages'));
const passages = new Map(passageFiles.map((p) => { const x = readJson(p); return [x.id, x]; }));

const files = [
  ...walk(join(root, 'practice')).map((p) => ({ path: p, bank: 'practice', items: readJson(p) })),
  ...walk(join(root, 'mock')).map((p) => ({ path: p, bank: 'mock', items: readJson(p).questions ?? readJson(p) })),
];
const wfPath = join(root, 'games', 'which-formula.json');
if (existsSync(wfPath)) files.push({ path: wfPath, bank: 'game', items: readJson(wfPath) });

const games = {
  twoDoors: existsSync(join(root, 'games', 'two-doors.json')) ? readJson(join(root, 'games', 'two-doors.json')) : [],
  putInOrder: existsSync(join(root, 'games', 'put-in-order.json')) ? readJson(join(root, 'games', 'put-in-order.json')) : [],
  stressTest: existsSync(join(root, 'games', 'stress-test.json')) ? readJson(join(root, 'games', 'stress-test.json')) : [],
  caseFile: existsSync(join(root, 'games', 'case-file.json')) ? readJson(join(root, 'games', 'case-file.json')) : [],
};

const cast = readJson(join(root, 'cast.json'));
const errors = [
  ...checkQuestions(files, topics, passages),
  ...checkPassages([...passages.values()], files.flatMap((f) => f.items)),
  ...checkGames(games, topics),
  ...(/\p{Extended_Pictographic}/u.test(JSON.stringify(cast)) ? ['cast.json: contains an emoji'] : []),
];

const qs = files.flatMap((f) => f.items);
const by = (s) => qs.filter((q) => q.status === s).length;
console.log(`${qs.length} questions: ${by('approved')} approved, ${by('checked')} checked, ${by('draft')} draft, ${by('retired')} retired.`);
console.log(`Games: ${games.twoDoors.length} Two Doors decks, ${games.putInOrder.length} orders, ${games.stressTest.length} stress words, ${games.caseFile.length} cases.`);
if (errors.length) {
  console.error(`\n${errors.length} problem(s):`);
  for (const e of errors) console.error(`- ${e.replace(root, 'content/')}`);
  process.exit(1);
}
console.log('All content checks passed.');
