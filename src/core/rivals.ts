// Rivals: three made-up students sitting the same exam. They get a little smarter every week,
// so she has a reason to keep up. They never mock her, and they cannot take anything from her.
import { daysBetween } from './dates';
import { hash, rng } from './random';
import type { Day, Subject } from './types';

export interface Rival {
  id: string;
  name: string;
  /** Share of questions right on day one. */
  start: number;
  /** Added each week. */
  perWeek: number;
  /** Never better than this. */
  cap: number;
  strong: Subject;
  weak: Subject;
  look: Record<string, unknown>;
  about: string;
}

/** How likely a rival is to get a question in a subject right, on a given day. */
export function accuracy(r: Rival, subject: Subject, startedOn: Day, today: Day): number {
  const weeks = Math.max(0, daysBetween(startedOn, today)) / 7;
  let a = r.start + r.perWeek * weeks;
  if (subject === r.strong) a += 0.08;
  if (subject === r.weak) a -= 0.08;
  return Math.max(0.2, Math.min(r.cap, a));
}

/** A level from 1 that goes up as the weeks pass, to show that they are getting smarter. */
export function level(r: Rival, startedOn: Day, today: Day): number {
  const a = (accuracy(r, r.strong, startedOn, today) + accuracy(r, r.weak, startedOn, today)) / 2;
  return Math.max(1, Math.round(a * 10));
}

/** Whether the rival gets this question right in this duel. The same every time it is asked. */
export function rivalAnswers(r: Rival, questionId: string, subject: Subject, duelId: string, startedOn: Day, today: Day): boolean {
  return rng(`${r.id}|${questionId}|${duelId}`)() < accuracy(r, subject, startedOn, today);
}

/** What the rival was up to today, from the week's plan. Only ever about them. */
export function rivalNews(r: Rival, plannedTopics: string[], today: Day): string | null {
  if (!plannedTopics.length) return null;
  return plannedTopics[hash(`${r.id}|${today}`) % plannedTopics.length];
}
