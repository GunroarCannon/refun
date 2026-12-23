// The automatic checks from docs/09. Pure functions, so tests can feed them broken copies.
import { evaluate, sigFigs } from '../src/core/expr.ts';

export const SUBJECTS = ['english', 'biology', 'chemistry', 'physics'];
export const STATUSES = ['draft', 'checked', 'approved', 'retired'];
const EMOJI = /\p{Extended_Pictographic}/u;
const BANNED = /\b(all|none|both|neither) of the (above|options)\b|\boption [a-d]\b|\b(a|b|c|d) and (a|b|c|d) only\b/i;

const words = (s) => s.toLowerCase().replace(/[^a-z0-9 ]+/g, ' ').split(/\s+/).filter(Boolean);
function similarity(a, b) {
  const A = new Set(words(a));
  const B = new Set(words(b));
  if (!A.size || !B.size) return 0;
  let both = 0;
  for (const w of A) if (B.has(w)) both++;
  return both / (A.size + B.size - both);
}
function firstNumber(text) {
  const f = /(-?\d+(?:\.\d+)?)\s*\/\s*(\d+(?:\.\d+)?)/.exec(text);
  if (f) return Number(f[1]) / Number(f[2]);
  const m = /-?\d+(?:\.\d+)?(?:\s*[x×]\s*10\^?(-?\d+)\^?)?/.exec(text.replace(/,/g, ''));
  if (!m) return null;
  let v = Number(m[0].split(/\s*[x×]/)[0]);
  if (m[1]) v *= 10 ** Number(m[1]);
  return v;
}
const close = (a, b) => Math.abs(a - b) <= Math.max(1e-9, Math.abs(b) * 0.01);

function allText(q) {
  const out = [q.stem ?? '', q.hint ?? '', q.explain2 ?? ''];
  for (const o of q.options ?? []) out.push(o.text ?? '', o.why ?? '', o.why2 ?? '');
  for (const w of q.worked ?? []) out.push(w);
  return out.join('\n');
}

function combos(vars) {
  let list = [{}];
  for (const [k, values] of Object.entries(vars)) {
    const next = [];
    for (const c of list) for (const v of values) next.push({ ...c, [k]: v });
    list = next;
  }
  return list;
}

/**
 * files: [{ path, bank: 'practice' | 'mock' | 'game', items: Question[] }]
 * topics: Set of topic codes. passages: Map id -> passage. Returns a list of error strings.
 */
export function checkQuestions(files, topics, passages = new Map()) {
  const errors = [];
  const seen = new Map();
  const all = [];
  const err = (path, id, msg) => errors.push(`${path} ${id ?? '?'}: ${msg}`);

  for (const file of files) {
    if (!Array.isArray(file.items)) { err(file.path, null, 'file must hold a list of questions'); continue; }
    let longest = 0;
    let counted = 0;
    for (const q of file.items) {
      const id = q?.id;
      if (typeof id !== 'string' || !/^[a-z]{2,4}(-t)?-\d{4}$|^[a-z]{2,4}-[a-z0-9-]+$/.test(id)) { err(file.path, id, 'missing or badly formed id'); continue; }
      if (seen.has(id)) err(file.path, id, `id also used in ${seen.get(id)}`);
      seen.set(id, file.path);
      if (!STATUSES.includes(q.status)) err(file.path, id, `status must be one of ${STATUSES.join(', ')}`);
      if (!SUBJECTS.includes(q.subject)) err(file.path, id, 'unknown subject');
      if (!topics.has(q.topic)) err(file.path, id, `topic ${q.topic} is not in topics.json`);
      if (typeof q.skill !== 'string' || !q.skill) err(file.path, id, 'missing skill');
      const wantBank = file.bank === 'game' ? 'practice' : file.bank;
      if (q.bank !== wantBank) err(file.path, id, `bank must be "${wantBank}" in this folder`);
      if (![1, 2, 3].includes(q.difficulty)) err(file.path, id, 'difficulty must be 1, 2 or 3');
      if (!q.source || !q.source.kind) err(file.path, id, 'missing source');
      if (EMOJI.test(JSON.stringify(q))) err(file.path, id, 'contains an emoji');

      if (q.template) { checkTemplate(q, file.path, err); all.push({ q, path: file.path }); continue; }

      if (typeof q.stem !== 'string' || !q.stem.trim()) err(file.path, id, 'missing stem');
      const opts = Array.isArray(q.options) ? q.options : [];
      if (opts.length !== 4) err(file.path, id, 'needs exactly four options');
      // Case matters: word-stress options differ only in capitals.
      const texts = opts.map((o) => (o.text ?? '').trim());
      if (new Set(texts).size !== texts.length) err(file.path, id, 'two options are the same');
      if (new Set(opts.map((o) => o.id)).size !== opts.length) err(file.path, id, 'two options share an id');
      for (const o of opts) {
        if (!o.id || !o.text) err(file.path, id, 'an option is missing its id or text');
        if (!o.why || !String(o.why).trim()) err(file.path, id, `option ${o.id} has no why`);
        if (BANNED.test(o.text ?? '')) err(file.path, id, `option ${o.id} uses a banned phrase`);
      }
      if (/^[A-Da-d]$/.test(String(q.answer))) err(file.path, id, 'answer must be an option id, never a letter');
      const right = opts.find((o) => o.id === q.answer);
      if (!right) err(file.path, id, 'answer does not point to an option');
      if (q.passage && !passages.has(q.passage)) err(file.path, id, `passage ${q.passage} not found`);

      if (q.calc) {
        try {
          const v = evaluate(q.calc.expr);
          if (!close(v, q.calc.value)) err(file.path, id, `calc gives ${v}, but value says ${q.calc.value}`);
          const shown = right ? firstNumber(right.text) : null;
          if (shown === null) err(file.path, id, 'the right option has no number to compare with calc');
          else if (!close(shown, q.calc.value)) err(file.path, id, `right option says ${shown}, calc says ${q.calc.value}`);
          for (const o of opts) {
            if (o === right) continue;
            const n = firstNumber(o.text);
            if (n !== null && right && firstNumber(right.text) !== null && close(n, q.calc.value) && o.text.trim() !== right.text.trim()) {
              // Same number in another option is fine only when the units differ.
              if (o.text.replace(/[-\d.\s]/g, '') === right.text.replace(/[-\d.\s]/g, '')) err(file.path, id, `option ${o.id} has the same value as the answer`);
            }
          }
        } catch (e) {
          err(file.path, id, `calc does not run: ${e.message}`);
        }
      }

      if (right && opts.length === 4) {
        counted++;
        const len = (o) => o.text.length;
        if (opts.every((o) => o === right || len(right) > len(o))) longest++;
      }
      all.push({ q, path: file.path });
    }
    if (counted >= 5 && longest / counted > 0.4) err(file.path, null, `the right answer is the longest option in ${longest} of ${counted} questions (limit 4 in 10)`);
  }

  // Near duplicates, above all between practice and mock.
  for (let i = 0; i < all.length; i++) {
    for (let j = i + 1; j < all.length; j++) {
      const a = all[i].q;
      const b = all[j].q;
      if (!a.stem || !b.stem) continue;
      // Cloze gaps share one stem by design; the passage is what differs.
      if (a.blank && b.blank) continue;
      const s = similarity(a.stem, b.stem);
      const limit = a.bank !== b.bank ? 0.7 : 0.85;
      if (s >= limit) err(all[j].path, b.id, `nearly the same as ${a.id} (${Math.round(s * 100)}% of words shared)`);
    }
  }
  return errors;
}

function checkTemplate(q, path, err) {
  const id = q.id;
  if (!q.vars || !q.correct || !Array.isArray(q.wrong) || q.wrong.length !== 3) { err(path, id, 'a template needs vars, correct and three wrong'); return; }
  for (const c of combos(q.vars)) {
    let values;
    try {
      values = [q.correct, ...q.wrong].map((x) => evaluate(x, c));
    } catch (e) {
      err(path, id, `template does not run: ${e.message}`);
      return;
    }
    const rounded = values.map((v) => Number(v.toPrecision(6)));
    if (new Set(rounded).size !== 4) { err(path, id, `two options come out equal for ${JSON.stringify(c)}`); return; }
    if (sigFigs(values[0]) > 3) { err(path, id, `ugly answer ${values[0]} for ${JSON.stringify(c)}`); return; }
  }
}

export function checkPassages(passages, questions) {
  const errors = [];
  for (const p of passages) {
    const n = (p.text ?? '').split(/\s+/).filter(Boolean).length;
    if (n < 180 || n > 220) errors.push(`passage ${p.id}: ${n} words, must be 180 to 220`);
    if (p.kind === 'cloze') {
      const blanks = [...(p.text ?? '').matchAll(/\[(\d+)\]/g)].map((m) => Number(m[1]));
      for (const b of blanks) {
        const qs = questions.filter((q) => q.passage === p.id && q.blank === b);
        if (qs.length !== 1) errors.push(`passage ${p.id}: blank ${b} needs exactly one question, found ${qs.length}`);
      }
    }
  }
  return errors;
}

/** Checks for the content of the games that are not plain questions. */
export function checkGames(games, topics) {
  const errors = [];
  const seen = new Set();
  const e = (id, msg) => errors.push(`games ${id ?? '?'}: ${msg}`);
  const base = (x) => {
    if (!x.id) { e(null, 'missing id'); return false; }
    if (seen.has(x.id)) e(x.id, 'id used twice');
    seen.add(x.id);
    if (!STATUSES.includes(x.status)) e(x.id, 'bad status');
    if (!topics.has(x.topic)) e(x.id, `topic ${x.topic} is not in topics.json`);
    if (!x.skill) e(x.id, 'missing skill');
    if (EMOJI.test(JSON.stringify(x))) e(x.id, 'contains an emoji');
    return true;
  };
  for (const d of games.twoDoors ?? []) {
    if (!base(d)) continue;
    if (!d.left || !d.right) e(d.id, 'needs a left and a right door');
    if (!Array.isArray(d.items) || d.items.length < 6) e(d.id, 'needs at least six items');
    const sides = new Set();
    for (const it of d.items ?? []) {
      if (!['left', 'right'].includes(it.side)) e(d.id, `item "${it.text}" has no side`);
      if (!it.why) e(d.id, `item "${it.text}" has no why`);
      sides.add(it.side);
    }
    if (sides.size < 2) e(d.id, 'every item goes through the same door');
  }
  for (const s of games.putInOrder ?? []) {
    if (!base(s)) continue;
    if (!Array.isArray(s.steps) || s.steps.length < 4 || s.steps.length > 6) e(s.id, 'needs 4 to 6 steps');
    if (new Set(s.steps ?? []).size !== (s.steps ?? []).length) e(s.id, 'two steps are the same');
    if (!s.why) e(s.id, 'missing why');
  }
  for (const w of games.stressTest ?? []) {
    if (!base(w)) continue;
    if (!Array.isArray(w.syllables) || w.syllables.length < 2) e(w.id, 'needs at least two syllables');
    else if (w.syllables.join('').toLowerCase() !== String(w.word).toLowerCase()) e(w.id, `syllables do not spell ${w.word}`);
    if (!(w.stressed >= 0 && w.stressed < (w.syllables ?? []).length)) e(w.id, 'stressed syllable out of range');
    if (!w.why) e(w.id, 'missing why');
  }
  for (const c of games.caseFile ?? []) {
    if (!base(c)) continue;
    if (!Array.isArray(c.clues) || c.clues.length < 2) e(c.id, 'needs at least two clues');
    if (!Array.isArray(c.suspects) || c.suspects.length < 3) e(c.id, 'needs at least three suspects');
    if (!(c.suspects ?? []).some((s) => s.id === c.culprit)) e(c.id, 'culprit is not a suspect');
    for (const s of c.suspects ?? []) if (!s.why) e(c.id, `suspect ${s.id} has no why`);
    if (!c.why) e(c.id, 'missing why');
  }
  return errors;
}
