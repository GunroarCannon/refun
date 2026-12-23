import type { Attempt } from '../../src/core/types';

let n = 0;
export function attempt(p: Partial<Attempt> & { skill: string; day: string; correct: boolean }): Attempt {
  n++;
  return {
    id: p.id ?? `a${String(n).padStart(5, '0')}`,
    questionId: p.questionId ?? `q-${p.skill}`,
    topic: p.topic ?? 'P3',
    subject: p.subject ?? 'physics',
    chosen: p.chosen ?? null,
    sure: p.sure === undefined ? true : p.sure,
    at: p.at ?? n,
    kind: p.kind ?? 'first',
    source: p.source ?? 'session',
    ...p,
  } as Attempt;
}
