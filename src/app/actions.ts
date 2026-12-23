// Starting sessions and building attempts. Screens call these; the rules live in core/.
import { buildLookAround, buildSession } from '../core/session';
import type { Attempt, AttemptSource, Question } from '../core/types';
import { practice, skillWeight } from '../data/content';
import type { SavedSession } from '../data/db';
import { newId, saveSession } from '../data/repo';
import type { Answered } from '../ui/QuestionView';
import { now, type Store } from './store';

export function makeAttempt(q: { id: string; skill: string; topic: string; subject: Question['subject'] }, a: Answered, opts: { day: string; source: AttemptSource; kind?: 'first' | 'retry'; sessionId?: string; mockId?: string; id?: string }): Attempt {
  return {
    id: opts.id ?? newId(),
    questionId: q.id,
    skill: q.skill,
    topic: q.topic,
    subject: q.subject,
    chosen: a.chosen,
    correct: a.correct,
    sure: a.sure,
    at: now(),
    day: opts.day,
    kind: opts.kind ?? 'first',
    source: opts.source,
    sessionId: opts.sessionId,
    mockId: opts.mockId,
    ...(typeof a.ms === 'number' ? { ms: a.ms } : {}),
  };
}

export async function startSession(store: Store, topic: string | null): Promise<string> {
  const id = newId();
  const plan = buildSession({ id, today: store.today, topic, questions: practice, attempts: store.attempts, states: store.states, weight: skillWeight });
  const s: SavedSession = { id, day: store.today, topic, kind: 'session', items: plan.items, position: 0, status: 'running', startedAt: now(), updatedAt: now() };
  await saveSession(s);
  return id;
}

export async function startLookAround(store: Store): Promise<string> {
  const id = newId();
  const items = buildLookAround(practice, id).map((questionId) => ({ questionId, part: 'topic' as const, recallFirst: false, askSure: false }));
  await saveSession({ id, day: store.today, topic: null, kind: 'lookaround', items, position: 0, status: 'running', startedAt: now(), updatedAt: now() });
  return id;
}
