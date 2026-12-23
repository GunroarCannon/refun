// Milestone 1, issue 3: the samples pass, and a deliberately broken copy of each rule fails.
import { readFileSync, readdirSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
// @ts-expect-error plain JavaScript tool
import { checkQuestions, checkPassages, checkGames } from '../../tools/content-lib.mjs';

const topics = new Set<string>(JSON.parse(readFileSync('content/topics.json', 'utf8')).topics.map((t: { code: string }) => t.code));
const physics = readdirSync('content/practice/physics').flatMap((f: string) => JSON.parse(readFileSync(`content/practice/physics/${f}`, 'utf8')));
const base = physics.find((q: any) => q.id === 'phy-0001');
const clone = () => JSON.parse(JSON.stringify(base));
const run = (q: any, extra: any[] = []) => checkQuestions([{ path: 'x.json', bank: 'practice', items: [q, ...extra] }], topics) as string[];

describe('content checker', () => {
  it('passes a good question', () => expect(run(clone())).toEqual([]));

  const broken: [string, (q: any) => any, RegExp][] = [
    ['unknown topic', (q) => ({ ...q, topic: 'P99' }), /not in topics/],
    ['three options', (q) => ({ ...q, options: q.options.slice(0, 3) }), /exactly four/],
    ['two options the same', (q) => { q.options[1].text = q.options[0].text; return q; }, /same/],
    ['answer is a letter', (q) => ({ ...q, answer: 'A' }), /letter/],
    ['answer points nowhere', (q) => ({ ...q, answer: 'o9' }), /does not point/],
    ['option without why', (q) => { delete q.options[2].why; return q; }, /no why/],
    ['calc that does not run', (q) => ({ ...q, calc: { ...q.calc, expr: '0.5*2*(5' } }), /does not run/],
    ['calc that disagrees with the right option', (q) => ({ ...q, calc: { ...q.calc, expr: '0.5*2*6**2', value: 36 } }), /right option says/],
    ['all of the above', (q) => { q.options[3].text = 'All of the above'; return q; }, /banned/],
    ['emoji', (q) => ({ ...q, stem: q.stem + ' \u{1F600}' }), /emoji/],
    ['bad status', (q) => ({ ...q, status: 'final' }), /status/],
    ['wrong bank', (q) => ({ ...q, bank: 'mock' }), /bank/],
  ];
  for (const [name, mutate, msg] of broken) {
    it(`rejects ${name}`, () => {
      const errs = run(mutate(clone()));
      expect(errs.length).toBeGreaterThan(0);
      expect(errs.join('\n')).toMatch(msg);
    });
  }

  it('rejects a repeated id', () => expect(run(clone(), [clone()]).join()).toMatch(/also used/));

  it('rejects a near duplicate, above all between practice and mock', () => {
    const b = { ...clone(), id: 'phy-0999', bank: 'mock', stem: base.stem.replace('5 s', '6 s') };
    const errs = checkQuestions([{ path: 'p.json', bank: 'practice', items: [clone()] }, { path: 'm.json', bank: 'mock', items: [b] }], topics);
    expect(errs.join()).toMatch(/nearly the same/);
  });

  it('rejects a file where the right answer is the longest option too often', () => {
    const items = Array.from({ length: 10 }, (_, i) => {
      const q = clone();
      q.id = `phy-${String(5000 + i)}`;
      q.stem = `Question number ${i} about a different thing entirely ${'x'.repeat(i)} ${i * 7}`;
      q.options[0].text = '25 m exactly, as worked out';
      delete q.calc;
      return q;
    });
    expect(checkQuestions([{ path: 'x.json', bank: 'practice', items }], topics).join()).toMatch(/longest/);
  });

  it('rejects a template whose options can come out equal, or with an ugly answer', () => {
    const t = { id: 'phy-t-0001', template: true, subject: 'physics', topic: 'P3', skill: 's', bank: 'practice', difficulty: 2, status: 'draft', source: { kind: 'original' },
      vars: { a: [2, 4], t: [2] }, stem: '{a} {t}', correct: '0.5*a*t**2', wrong: ['a*t', 'a*t**2', '0.5*a*t'] };
    expect(run(t).join()).toMatch(/equal/);
    expect(run({ ...t, vars: { a: [3], t: [7] }, correct: 'a/t' }).join()).toMatch(/ugly/);
  });

  it('checks passage length and cloze blanks', () => {
    const p = { id: 'p1', kind: 'cloze', text: 'word '.repeat(100) + '[1] [2]' };
    const errs = checkPassages([p], [{ passage: 'p1', blank: 1 }]) as string[];
    expect(errs.join()).toMatch(/words/);
    expect(errs.join()).toMatch(/blank 2/);
  });

  it('checks game content', () => {
    const errs = checkGames({
      twoDoors: [{ id: 'td', status: 'draft', topic: 'P2', skill: 's', left: { label: 'a' }, right: { label: 'b' }, items: [{ text: 'x', side: 'left', why: 'w' }] }],
      putInOrder: [{ id: 'po', status: 'draft', topic: 'B6', skill: 's', steps: ['a', 'b'], why: 'w' }],
      stressTest: [{ id: 'st', status: 'draft', topic: 'E11', skill: 's', word: 'record', syllables: ['re', 'cords'], stressed: 0, why: 'w' }],
      caseFile: [{ id: 'cf', status: 'draft', topic: 'C9', skill: 's', clues: ['a', 'b'], suspects: [{ id: 'x', why: 'w' }], culprit: 'y', why: 'w' }],
    }, topics) as string[];
    const all = errs.join('\n');
    expect(all).toMatch(/six items/);
    expect(all).toMatch(/4 to 6 steps/);
    expect(all).toMatch(/do not spell/);
    expect(all).toMatch(/culprit/);
  });
});
