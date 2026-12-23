// Teach the AI student (owner, round 5). She explains a topic in her own words; the student knows only
// those words. It answers by matching: no language model, no internet, the same answer every time.
//
// How the student "thinks":
// - It keeps every content word she used (lower case, common endings cut, so "cells" and "cell" match).
// - It remembers which words she said together in one sentence.
// - For each option it scores: 1 for each option word she taught, and up to 3 more for each question word
//   she said in the same sentence as that option word (less if she says that question word everywhere).
//   Words in every option, or already in the question, count for nothing.
// - Long options do not win just by having more words: the score is divided by the square root of their length.
// - The highest score wins. A tie or nothing at all means it guesses, and says so.
import type { Question } from './types';
import { plainText } from './markup';
import { rng } from './random';

const STOP = new Set(`a about above after again against all also am an and any are as at be because been before being below
between both but by can could did do does doing down during each few for from further had has have having he her here hers
herself him himself his how i if in into is it its itself just let like many may me might more most much must my
myself no nor not now of off on once one only or other our ours ourselves out over own same say says said she should so some such
than that the their theirs them themselves then there these they this those through to too under until up upon us use used uses
using very was we were what when where which while who whom why will with would yes you your yours yourself yourselves
thing things something anything everything get gets got go goes going know okay ok um uh er erm so well right really basically
actually kind sort lot lots way ways also therefore thus hence called call calls following correct true false best
along across among within both either neither`.split(/\s+/));

/** Cut common endings so different forms of a word match. Deliberately simple and predictable. */
export function stem(w: string): string {
  const s = cut(w);
  return s.length > 4 && s.endsWith('e') ? s.slice(0, -1) : s;
}

function cut(w: string): string {
  if (w.length <= 3) return w;
  if (w.endsWith('ied') && w.length > 4) return `${w.slice(0, -3)}y`;
  if (w.endsWith('ies') && w.length > 4) return `${w.slice(0, -3)}y`;
  if (w.endsWith('sses')) return w.slice(0, -2);
  if (w.endsWith('ness') && w.length > 6) return w.slice(0, -4);
  if (w.endsWith('ing') && w.length > 5) return w.slice(0, -3);
  if (w.endsWith('ed') && w.length > 4) return w.slice(0, -2);
  if (w.endsWith('ly') && w.length > 5) return w.slice(0, -2);
  if (w.endsWith('es') && w.length > 4 && /(x|ch|sh|ss|z)es$/.test(w)) return w.slice(0, -2);
  if (w.endsWith('s') && !w.endsWith('ss') && !w.endsWith('us') && !w.endsWith('is')) return w.slice(0, -1);
  return w;
}

/** The content words of a text, as stems, in order. Numbers are kept. */
export function words(text: string): string[] {
  return plainText(text).toLowerCase().replace(/[’']/g, '').split(/[^a-z0-9.]+/)
    .map((w) => w.replace(/^\.+|\.+$/g, '')).filter((w) => w && !STOP.has(w) && (w.length > 1 || /\d/.test(w))).map(stem);
}

export interface Lesson {
  /** Every stem she taught, with the word she actually said, to show back to her. */
  known: Map<string, string>;
  /** Stem pairs she said in the same sentence. */
  together: Set<string>;
  /** Her sentences, to quote back as the reason for an answer. */
  sentences: string[];
  /** How many of her sentences use each stem: a word she says everywhere links less strongly. */
  freq: Map<string, number>;
}

const pair = (a: string, b: string) => (a < b ? `${a}|${b}` : `${b}|${a}`);

export function learn(notes: string): Lesson {
  const known = new Map<string, string>();
  const together = new Set<string>();
  const freq = new Map<string, number>();
  // No look-behind in this pattern: iPhones before iOS 16.4 cannot read it, and the whole app then fails to start.
  const sentences = notes.replace(/([.!?])\s+/g, '$1\n').split(/\n+/).map((s) => s.trim()).filter(Boolean);
  for (const s of sentences) {
    const raw = plainText(s).toLowerCase().replace(/[’']/g, '').split(/[^a-z0-9.]+/).filter(Boolean);
    const ws = words(s);
    for (const r0 of raw) { const r = r0.replace(/^\.+|\.+$/g, ''); const st = stem(r); if (r && ws.includes(st) && !known.has(st)) known.set(st, r); }
    const uniq = [...new Set(ws)];
    for (const u of uniq) freq.set(u, (freq.get(u) ?? 0) + 1);
    for (let i = 0; i < uniq.length; i++) for (let j = i + 1; j < uniq.length; j++) together.add(pair(uniq[i], uniq[j]));
  }
  return { known, together, sentences, freq };
}

export interface StudentAnswer {
  chosen: string;
  guessed: boolean;
  /** The taught words that led to the choice, as she said them. */
  because: string[];
  /** One of her sentences that links the question to the chosen option, if any. */
  quote: string | null;
  scores: Record<string, number>;
}

export function studentAnswers(q: Question, lesson: Lesson, seed: string): StudentAnswer {
  const stemWords = new Set(words(q.stem));
  const optWords = q.options.map((o) => new Set(words(o.text)));
  // A word in every option tells nothing apart.
  const shared = [...optWords[0]].filter((w) => optWords.every((s) => s.has(w)));
  const scores: Record<string, number> = {};
  const why: Record<string, string[]> = {};
  const links: Record<string, [string, string][]> = {};
  q.options.forEach((o, i) => {
    let sc = 0;
    const used: string[] = [];
    const ln: [string, string][] = [];
    for (const w of optWords[i]) {
      if (shared.includes(w) || stemWords.has(w) || !lesson.known.has(w)) continue;
      sc += 1;
      used.push(lesson.known.get(w)!);
      for (const s of stemWords) {
        if (s !== w && lesson.together.has(pair(s, w))) { sc += 3 / (lesson.freq.get(s) ?? 1); ln.push([s, w]); if (lesson.known.has(s)) used.push(lesson.known.get(s)!); }
      }
    }
    const counted = [...optWords[i]].filter((w) => !shared.includes(w) && !stemWords.has(w)).length;
    scores[o.id] = Math.round((sc / Math.sqrt(Math.max(1, counted))) * 100) / 100;
    why[o.id] = [...new Set(used)];
    links[o.id] = ln;
  });
  const best = Math.max(...Object.values(scores));
  const top = q.options.filter((o) => scores[o.id] === best).map((o) => o.id);
  const r = rng(`${seed}|${q.id}`);
  if (best === 0 || top.length > 1) {
    const pool = best === 0 ? q.options.map((o) => o.id) : top;
    const chosen = pool[Math.floor(r() * pool.length)];
    return { chosen, guessed: true, because: best === 0 ? [] : why[chosen], quote: null, scores };
  }
  const chosen = top[0];
  const ln = links[chosen][0];
  const quote = ln ? lesson.sentences.find((s) => { const w = new Set(words(s)); return w.has(ln[0]) && w.has(ln[1]); }) ?? null : null;
  return { chosen, guessed: false, because: why[chosen], quote, scores };
}

/** When Kiki knew a word of the right answer but did not tie it to the question: the pair to say together. */
export function linkTip(q: Question, lesson: Lesson): [string, string] | null {
  const right = q.options.find((o) => o.id === q.answer)!;
  const others = new Set(q.options.filter((o) => o.id !== q.answer).flatMap((o) => words(o.text)));
  const stemW = words(q.stem);
  const w = words(right.text).find((x) => !others.has(x) && !stemW.includes(x) && lesson.known.has(x));
  if (!w) return null;
  const s = stemW.find((x) => lesson.known.has(x) && !lesson.together.has(pair(x, w))) ?? stemW.find((x) => lesson.known.has(x)) ?? stemW[0];
  if (!s) return null;
  const said = (st: string) => lesson.known.get(st) ?? plainText(q.stem).toLowerCase().split(/[^a-z0-9]+/).find((r) => stem(r) === st) ?? st;
  return [said(s), lesson.known.get(w)!];
}

/** Words from the right answer, and from the question, that she never taught: what to teach next time. */
export function missing(q: Question, lesson: Lesson): string[] {
  const right = q.options.find((o) => o.id === q.answer)!;
  const others = new Set(q.options.filter((o) => o.id !== q.answer).flatMap((o) => words(o.text)));
  if (linkTip(q, lesson)) return [];
  const raw = plainText(right.text).toLowerCase().replace(/[’']/g, '').split(/[^a-z0-9.]+/).filter(Boolean);
  const out: string[] = [];
  for (const r of raw) {
    const st = stem(r.replace(/^\.+|\.+$/g, ''));
    if (!st || STOP.has(r) || others.has(st) || lesson.known.has(st) || out.includes(r)) continue;
    if (words(r).length) out.push(r);
  }
  if (!out.length) for (const r of plainText(q.stem).toLowerCase().replace(/[’']/g, '').split(/[^a-z0-9.]+/).filter(Boolean)) {
    const st = stem(r);
    if (!STOP.has(r) && words(r).length && !lesson.known.has(st) && !out.includes(r)) out.push(r);
  }
  return out.slice(0, 4);
}

/** Questions the student can be quizzed on: matching words cannot do sums, passages or word stress. */
export function teachable(q: Question): boolean {
  if (q.calc || q.passage || q.blank !== undefined) return false;
  if (q.subject === 'english') return /synonym|antonym|idiom|vocab|usage|phrasal/.test(q.skill);
  return true;
}
