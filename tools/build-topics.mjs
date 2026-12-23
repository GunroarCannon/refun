// One-off helper: builds content/topics.json from the tables in docs/subjects/.
// Run it again if a subject plan changes: node tools/build-topics.mjs
import { readFileSync, writeFileSync, existsSync } from 'node:fs';

const subjects = { physics: 'P', chemistry: 'C', biology: 'B' };
const order = {
  physics: 'P1 P2 P3 P5 P6 P31 P32 P29 P28 P12 P14 P15 P16 P13 P20 P21 P22 P24 P25 P26 P38 P39 P37 P10 P11 P7 P8 P9 P4 P33 P34 P35 P36 P17 P18 P19 P23 P27 P30',
  chemistry: 'C2 C4 C3 C9 C10 C11 C17 C15 C16 C13 C14 C12 C7 C1 C5 C6 C8 C18',
  biology: 'B1 B5 B6 B7 B21 B20 B14 B13 B17 B12 B8 B10 B2 B3 B19 B18 B16 B15 B4 B9 B11 B22 B23 B24',
  english: 'E7 E5 E6 E4 E11 E12 E8 E9 E10 E1 E2 E3',
};
const clean = (s) => s.replace(/\*\*/g, '').replace(/\*/g, '').trim();

const topics = [];
for (const [subject, letter] of Object.entries(subjects)) {
  const md = readFileSync(`docs/subjects/${subject}.md`, 'utf8');
  const re = new RegExp(`^\\| (${letter}\\d+) \\| ([^|]+)\\| ([^|]+)\\| ([^|]+)\\| ([^|]+)\\|`, 'gm');
  for (const m of md.matchAll(re)) {
    topics.push({ code: m[1], subject, title: clean(m[2]), mustKnow: clean(m[3]), trap: clean(m[4]), activity: clean(m[5]) });
  }
}

// English: the parts come from the IBASS split. Summaries are ours, from docs/subjects/english.md.
const english = [
  ['E1', 'Comprehension passage', 'Read the questions first, then the passage. Four kinds of question: main idea, detail, what a word means here, what the writer implies.', 'An option that is true in real life but is not in the passage.'],
  ['E2', 'Cloze passage', 'Read it all once before filling anything. Look at the words on both sides of each gap: collocations, linking words, prepositions, words for a field such as law or banking.', 'Filling gaps one by one without reading the whole passage first.'],
  ['E3', 'The novel', 'Read the real book, a chapter a sitting. After each chapter: who, where, what changed, one surprising detail.', 'Relying on online summaries. They disagree in places.'],
  ['E4', 'Sentence interpretation', 'If he had studied, he would have passed: he did not study. She need not have come: she came, and it was unnecessary. He stopped smoking: he gave it up.', 'Taking an idiom word for word.'],
  ['E5', 'Antonyms', 'Learn words in a sentence, never as a bare list. Word parts help: bene- good, mal- bad.', 'Picking the synonym when the question wants the opposite.'],
  ['E6', 'Synonyms', 'JAMB asks for the meaning in context, so read the whole sentence.', 'Picking a word that could fit the sentence but does not mean the same.'],
  ['E7', 'Basic grammar', 'Concord, either and neither, tenses, conditionals, question tags, prepositions, phrasal verbs, pronoun case, comparison, uncountable nouns, the subjunctive, reported speech.', 'Agreeing the verb with the wrong noun: the list of names is long.'],
];
for (const [code, title, mustKnow, trap] of english) topics.push({ code, subject: 'english', title, mustKnow, trap, activity: 'Plain questions' });
{
  const md = readFileSync('docs/subjects/english.md', 'utf8');
  for (const m of md.matchAll(/^\| (E\d+) \| ([^|]+)\| ([^|]+)\| ([^|]+)\|$/gm)) {
    if (topics.some((t) => t.code === m[1])) continue;
    topics.push({ code: m[1], subject: 'english', title: clean(m[2]), mustKnow: clean(m[3]), trap: clean(m[4]), activity: Number(m[1].slice(1)) >= 11 ? 'Stress Test' : 'Plain questions' });
  }
}

const c17 = topics.find((t) => t.code === 'C17');
if (c17) c17.mustKnow = 'Alkanes CnH2n+2, substitution, cracking; alkenes CnH2n, addition, decolourise bromine water; alkynes; benzene; alkanols, their oxidation and the Lucas test; alkanals reduce Fehling\'s, alkanones do not; esters and soap; amines; sugars; proteins; addition and condensation polymers';

// English weights: the only subject with a published split (docs/01).
const weights = { E1: 5, E2: 10, E3: 10, E4: 5, E5: 5, E6: 5, E7: 10, E8: 2, E9: 2, E10: 2, E11: 2, E12: 2 };

for (const t of topics) {
  const list = order[t.subject].split(' ');
  t.order = list.indexOf(t.code);
  if (t.order < 0) throw new Error(`No study order for ${t.code}`);
  if (weights[t.code]) t.examQuestions = weights[t.code];
}
topics.sort((a, b) => a.subject.localeCompare(b.subject) || a.order - b.order);

const out = 'content/topics.json';
const previous = existsSync(out) ? JSON.parse(readFileSync(out, 'utf8')) : null;
writeFileSync(out, JSON.stringify({ syllabus: { english: '2026-12-02', biology: '2026-10-07', chemistry: '2026-10-07', physics: '2026-10-07' }, topics }, null, 2) + '\n');
console.log(`${topics.length} topics written${previous ? ' (replaced the old file)' : ''}`);
for (const s of ['english', 'biology', 'chemistry', 'physics']) console.log(s, topics.filter((t) => t.subject === s).length);
