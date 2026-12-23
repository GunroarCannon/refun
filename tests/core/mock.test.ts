import { describe, expect, it } from 'vitest';
import { FULL, answer, assemble, decodeResult, encodeResult, goTo, keyAction, score, stateFromShared, timeLeft, type MockState } from '../../src/core/mock';
import { evaluate } from '../../src/core/expr';
import { parseMarkup } from '../../src/core/markup';
import type { Question, Subject } from '../../src/core/types';

const mk = (id: string, subject: Subject, topic: string): Question => ({
  id, subject, topic, skill: `${topic}-k`, bank: 'mock', difficulty: 1, stem: id, answer: 'o1', status: 'approved',
  options: ['o1', 'o2', 'o3', 'o4'].map((o) => ({ id: o, text: o, why: 'w' })),
});
const bank: Question[] = [];
for (const [s, n] of [['english', 60], ['biology', 40], ['chemistry', 40], ['physics', 40]] as [Subject, number][]) for (let i = 0; i < n; i++) bank.push(mk(`${s}-${i}`, s, `${s[0].toUpperCase()}${i % 5}`));

function start(): MockState {
  const ids = assemble(bank, FULL, 'm')!;
  return { id: 'r1', mockId: 'mock-01', kind: 'full', label: FULL.label, questionIds: ids, answers: {}, history: {}, visited: [ids[0]], current: 0, startedAt: 1000, durationMs: 120 * 60000, untimed: false, submittedAt: null, status: 'running' };
}

describe('mock engine', () => {
  it('assembles 60, 40, 40, 40 with English first', () => {
    const ids = assemble(bank, FULL, 'm')!;
    expect(ids).toHaveLength(180);
    expect(ids.slice(0, 60).every((i) => i.startsWith('english'))).toBe(true);
  });
  it('refuses when there are not enough questions', () => expect(assemble(bank.slice(0, 100), FULL, 'm')).toBeNull());
  it('the timer runs on real time, so closing the app does not pause it', () => {
    const m = start();
    expect(timeLeft(m, 1000 + 30 * 60000)).toBe(90 * 60000);
    expect(timeLeft(m, 1000 + 200 * 60000)).toBe(0);
  });
  it('maps JAMB keys', () => {
    expect(keyAction('C')).toEqual({ kind: 'answer', index: 2 });
    expect(keyAction('n')).toEqual({ kind: 'next' });
    expect(keyAction('S')).toEqual({ kind: 'submit' });
    expect(keyAction('y')).toEqual({ kind: 'confirm' });
    expect(keyAction('x')).toBeNull();
  });
  it('scores per subject and counts right answers changed to wrong, and questions never reached', () => {
    let m = start();
    const qs = new Map(bank.map((q) => [q.id, q]));
    m = answer(m, m.questionIds[0], 'o1');
    m = answer(m, m.questionIds[1], 'o1');
    m = answer(m, m.questionIds[1], 'o2');
    m = goTo(m, 1);
    m = { ...m, status: 'submitted', submittedAt: 5000 };
    const r = score(m, qs);
    expect(r.bySubject[0]).toEqual({ subject: 'english', right: 1, total: 60 });
    expect(r.rightToWrong).toBe(1);
    expect(r.notReached).toBe(178);
    expect(r.costly).toHaveLength(3);
    expect(r.paperEstimate).toBe(2);
  });
  it('never shows the paper estimate for an unfinished or untimed mock', () => {
    const qs = new Map(bank.map((q) => [q.id, q]));
    expect(score(start(), qs).paperEstimate).toBeNull();
    expect(score({ ...start(), status: 'submitted', untimed: true }, qs).paperEstimate).toBeNull();
  });
  it('a copied result survives the trip through WhatsApp', () => {
    let m = answer(start(), 'english-3', 'o2');
    m = { ...m, status: 'submitted', submittedAt: 9999 };
    const text = encodeResult(m, 'Use of English 0 of 60');
    const back = decodeResult(`Forwarded message\n${text}\n`)!;
    expect(back.id).toBe('r1');
    expect(stateFromShared(back).answers['english-3']).toBe('o2');
    expect(decodeResult('hello')).toBeNull();
  });
});

describe('small parsers', () => {
  it('evaluates calc expressions without eval', () => {
    expect(evaluate('0.5*2*5**2')).toBe(25);
    expect(evaluate('a*t', { a: 2, t: 3 })).toBe(6);
    expect(() => evaluate('alert(1)')).toThrow();
  });
  it('turns H~2~SO~4~ and m/s^2^ into sub and sup parts', () => {
    expect(parseMarkup('H~2~SO~4~').map((p) => p.kind)).toEqual(['text', 'sub', 'text', 'sub']);
    expect(parseMarkup('Cu^2+^')).toEqual([{ kind: 'text', text: 'Cu' }, { kind: 'sup', text: '2+' }]);
    expect(parseMarkup('**ch**emist')[0]).toEqual({ kind: 'strong', text: 'ch' });
  });
});
