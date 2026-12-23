// Builds a session: warm-up, today's topic, mix (docs/06). Plain data in, plain data out.
import { askSure } from './confidence';
import { dueReviews } from './ladder';
import { shuffle } from './random';
import type { Attempt, Day, Question, SkillState } from './types';

export type Part = 'warmup' | 'topic' | 'mix' | 'retry';

export interface SessionItem {
  questionId: string;
  part: Part;
  /** Reviews hide the options behind "Show options" so she tries to recall first. */
  recallFirst: boolean;
  askSure: boolean;
}

export interface SessionPlan {
  id: string;
  day: Day;
  topic: string | null;
  items: SessionItem[];
}

export interface BuildInput {
  id: string;
  today: Day;
  topic: string | null;
  questions: Question[];
  attempts: Attempt[];
  states: Map<string, SkillState>;
  weight?: (skill: string) => number;
  warmup?: number;
  topicMax?: number;
  mix?: number;
}

function lastAnswered(attempts: Attempt[]): Map<string, number> {
  const m = new Map<string, number>();
  for (const a of attempts) m.set(a.questionId, Math.max(m.get(a.questionId) ?? 0, a.at));
  return m;
}

export function buildSession(input: BuildInput): SessionPlan {
  const { today, topic, questions, attempts, states } = input;
  const seen = lastAnswered(attempts);
  const used = new Set<string>();
  const freshest = (qs: Question[]) => [...qs].sort((a, b) => (seen.get(a.id) ?? 0) - (seen.get(b.id) ?? 0) || (a.id < b.id ? -1 : 1));
  const bySkill = new Map<string, Question[]>();
  for (const q of questions) bySkill.set(q.skill, [...(bySkill.get(q.skill) ?? []), q]);

  // 1. Warm-up: due reviews. A different question on the skill where one exists.
  const items: SessionItem[] = [];
  const reviews = dueReviews(states, today, { weight: input.weight, available: (s) => bySkill.has(s) }).served;
  for (const s of reviews) {
    if (items.length >= (input.warmup ?? 5)) break;
    const q = freshest((bySkill.get(s.skill) ?? []).filter((x) => !used.has(x.id)))[0];
    if (!q) continue;
    used.add(q.id);
    items.push({ questionId: q.id, part: 'warmup', recallFirst: true, askSure: askSure(q.id, today) });
  }

  // 2. Today's topic: 8 to 12 questions, the ones she has not seen first.
  if (topic) {
    const pool = freshest(questions.filter((q) => q.topic === topic && !used.has(q.id))).slice(0, input.topicMax ?? 12);
    for (const q of pool) {
      used.add(q.id);
      items.push({ questionId: q.id, part: 'topic', recallFirst: false, askSure: askSure(q.id, today) });
    }
  }

  // 3. Mix: 5 from older topics, shuffled across subjects.
  const studied = new Set(attempts.map((a) => a.topic));
  const older = questions.filter((q) => !used.has(q.id) && q.topic !== topic && studied.has(q.topic));
  const others = questions.filter((q) => !used.has(q.id) && q.topic !== topic && !studied.has(q.topic));
  const mixPool = [...shuffle(freshest(older).slice(0, 15), `${input.id}|mix`), ...shuffle(others, `${input.id}|other`)];
  const mixCount = input.mix ?? 5;
  const subjectsTaken: string[] = [];
  const mix: Question[] = [];
  // Prefer a spread of subjects.
  for (const q of mixPool) {
    if (mix.length >= mixCount) break;
    if (subjectsTaken.filter((s) => s === q.subject).length >= 2) continue;
    mix.push(q);
    subjectsTaken.push(q.subject);
  }
  for (const q of mixPool) if (mix.length < mixCount && !mix.includes(q)) mix.push(q);
  for (const q of shuffle(mix, `${input.id}|mixorder`)) {
    used.add(q.id);
    items.push({ questionId: q.id, part: 'mix', recallFirst: false, askSure: askSure(q.id, today) });
  }

  return { id: input.id, day: today, topic, items };
}

/** A wrong answer comes back once at the end of the same session. The retry never changes the step. */
export function withRetry(items: SessionItem[], questionId: string): SessionItem[] {
  if (items.some((i) => i.part === 'retry' && i.questionId === questionId)) return items;
  return [...items, { questionId, part: 'retry', recallFirst: false, askSure: false }];
}

/** The 20-question look around: 5 per subject, spread over topics. */
export function buildLookAround(questions: Question[], seed: string, perSubject = 5): string[] {
  const out: string[] = [];
  for (const subject of ['english', 'biology', 'chemistry', 'physics']) {
    const qs = shuffle(questions.filter((q) => q.subject === subject), `${seed}|${subject}`);
    const topics = new Set<string>();
    const pickd: Question[] = [];
    for (const q of qs) if (pickd.length < perSubject && !topics.has(q.topic)) { pickd.push(q); topics.add(q.topic); }
    for (const q of qs) if (pickd.length < perSubject && !pickd.includes(q)) pickd.push(q);
    out.push(...pickd.map((q) => q.id));
  }
  return out;
}

export interface SessionSummary {
  answered: number;
  right: number;
  /** Missed before, right today. */
  regained: number;
  /** Day -> number of skills due then, for "what returns and when". */
  comingBack: [Day, number][];
}

export function summarise(sessionAttempts: Attempt[], earlier: Attempt[], states: Map<string, SkillState>, today: Day): SessionSummary {
  const firsts = sessionAttempts.filter((a) => a.kind === 'first');
  const missedBefore = new Set(earlier.filter((a) => !a.correct).map((a) => a.skill));
  const regained = new Set(firsts.filter((a) => a.correct && missedBefore.has(a.skill)).map((a) => a.skill)).size;
  const skills = new Set(firsts.map((a) => a.skill));
  const counts = new Map<Day, number>();
  for (const s of skills) {
    const st = states.get(s);
    if (st?.due && st.due > today) counts.set(st.due, (counts.get(st.due) ?? 0) + 1);
  }
  return {
    answered: firsts.length,
    right: firsts.filter((a) => a.correct).length,
    regained,
    comingBack: [...counts.entries()].sort((a, b) => (a[0] < b[0] ? -1 : 1)).slice(0, 3),
  };
}
