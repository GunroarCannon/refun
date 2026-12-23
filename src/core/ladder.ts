// The review ladder in docs/06, worked out again from the list of attempts each time.
// Nothing here is stored, so it can never drift from what she actually answered.
import { addDays, daysBetween } from './dates';
import type { Attempt, Day, SkillState } from './types';

export const GAPS = [1, 3, 7, 14, 28];
export const MAX_REVIEWS = 40;

/** Next due date after an answer on `day`, squeezed towards the exam. null: do not schedule. */
export function nextDue(day: Day, step: number, examDay: Day): Day | null {
  const gap = GAPS[Math.min(Math.max(step, 0), 4)];
  const daysLeft = daysBetween(day, examDay);
  const cap = Math.max(1, Math.round(daysLeft * 0.2));
  const due = addDays(day, Math.min(gap, cap));
  return daysBetween(due, examDay) <= 0 ? null : due;
}

/** Attempts in the order they happened. Ties broken by id so the result never depends on the clock alone. */
export function ordered(attempts: Attempt[]): Attempt[] {
  return [...attempts].sort((a, b) => (a.day < b.day ? -1 : a.day > b.day ? 1 : a.at - b.at || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0)));
}

/** Only first answers count: the same-session retry never does, and only the first answer to a skill each day. */
export function countingAttempts(attempts: Attempt[]): Attempt[] {
  const seen = new Set<string>();
  const out: Attempt[] = [];
  for (const a of ordered(attempts)) {
    if (a.kind === 'retry') continue;
    const k = `${a.skill}|${a.day}`;
    if (seen.has(k)) continue;
    seen.add(k);
    out.push(a);
  }
  return out;
}

/**
 * Applies the ladder table to every skill.
 * - A new skill starts on step 0.
 * - A due or new skill: right and sure up one, right and not sure stay, wrong back to 0.
 * - Wrong and sure also goes to the front of the queue.
 * - A skill that is not due yet: a right answer changes nothing; a wrong one still sends it back to 0,
 *   because what she misses must come back (rule B3).
 * The exam date passed in is used for every answer, so changing it recalculates everything and deletes nothing.
 */
export function skillStates(attempts: Attempt[], examDay: Day): Map<string, SkillState> {
  const states = new Map<string, SkillState>();
  for (const a of countingAttempts(attempts)) {
    const prev = states.get(a.skill);
    const sure = a.sure !== false;
    const isDue = !prev || (prev.due !== null && prev.due <= a.day);
    let step = prev?.step ?? 0;
    let front = prev?.front ?? false;
    if (!a.correct) {
      step = 0;
      front = sure;
    } else if (isDue) {
      if (sure) step = prev ? Math.min(4, step + 1) : 1;
      front = false;
    } else {
      // Right, but not due: keep the plan as it was.
      states.set(a.skill, { ...prev!, lastWrong: false, lastDay: a.day });
      continue;
    }
    states.set(a.skill, { skill: a.skill, step, due: nextDue(a.day, step, examDay), front, lastWrong: !a.correct, lastDay: a.day });
  }
  return states;
}

export interface ReviewPick {
  served: SkillState[];
  /** Due today but over the limit: they wait until tomorrow, quietly. Nothing is lost. */
  deferred: SkillState[];
}

/**
 * Today's reviews, at most 40, in the order of docs/06:
 * sure and wrong, other wrong, longest overdue, then topics worth more on the exam.
 */
export function dueReviews(
  states: Map<string, SkillState>,
  today: Day,
  opts: { limit?: number; weight?: (skill: string) => number; available?: (skill: string) => boolean } = {},
): ReviewPick {
  const limit = opts.limit ?? MAX_REVIEWS;
  const weight = opts.weight ?? (() => 0);
  const due = [...states.values()].filter((s) => s.due !== null && s.due <= today && (opts.available ? opts.available(s.skill) : true));
  const rank = (s: SkillState) => (s.front ? 0 : s.lastWrong ? 1 : 2);
  due.sort((a, b) => rank(a) - rank(b) || (a.due! < b.due! ? -1 : a.due! > b.due! ? 1 : 0) || weight(b.skill) - weight(a.skill) || (a.skill < b.skill ? -1 : 1));
  return { served: due.slice(0, limit), deferred: due.slice(limit) };
}
