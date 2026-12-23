// The Hall: blueprints, timing on real time, scoring, and "Copy result" (docs/03, docs/06).
import { shuffle } from './random';
import type { Question, Subject } from './types';
import { SUBJECTS } from './types';

export type MockKind = 'full' | 'half' | 'subject' | 'keys';

export interface Blueprint {
  kind: MockKind;
  counts: Partial<Record<Subject, number>>;
  minutes: number;
  label: string;
}

export const FULL: Blueprint = { kind: 'full', counts: { english: 60, biology: 40, chemistry: 40, physics: 40 }, minutes: 120, label: 'Full paper: 180 questions, 120 minutes' };
export const HALF: Blueprint = { kind: 'half', counts: { english: 30, biology: 20, chemistry: 20, physics: 20 }, minutes: 60, label: 'Half paper: 90 questions, 60 minutes' };
export function subjectBlueprint(s: Subject): Blueprint {
  // docs/03: one subject in 26 minutes. English has 60 questions, so it keeps the same pace: 39 minutes.
  return s === 'english'
    ? { kind: 'subject', counts: { english: 60 }, minutes: 39, label: 'Use of English: 60 questions, 39 minutes' }
    : { kind: 'subject', counts: { [s]: 40 }, minutes: 26, label: `One subject: 40 questions, 26 minutes` };
}

/** Picks questions for a blueprint: English first, then the three sciences, as in the exam. */
export function assemble(questions: Question[], bp: Blueprint, seed: string): string[] | null {
  const out: string[] = [];
  for (const s of SUBJECTS) {
    const n = bp.counts[s] ?? 0;
    if (!n) continue;
    const pool = questions.filter((q) => q.subject === s);
    if (pool.length < n) return null;
    // A full paper keeps the file's order; shorter ones take a spread.
    const chosen = bp.kind === 'full' ? pool.slice(0, n) : shuffle(pool, `${seed}|${s}`).slice(0, n);
    out.push(...chosen.map((q) => q.id));
  }
  return out;
}

export interface MockState {
  id: string;
  mockId: string;
  kind: MockKind;
  label: string;
  questionIds: string[];
  answers: Record<string, string>;
  /** Every option picked, in order, to spot right answers changed to wrong. */
  history: Record<string, string[]>;
  visited: string[];
  current: number;
  startedAt: number;
  durationMs: number;
  untimed: boolean;
  submittedAt: number | null;
  status: 'running' | 'submitted';
  /** Set when the result was pasted in from another device. */
  importedFrom?: string;
}

/** Time left on real time: closing the app does not pause it. */
export function timeLeft(m: MockState, now: number): number {
  if (m.untimed) return Infinity;
  return Math.max(0, m.startedAt + m.durationMs - now);
}

export function isOver(m: MockState, now: number): boolean {
  return m.status === 'submitted' || timeLeft(m, now) <= 0;
}

export function answer(m: MockState, qid: string, optionId: string): MockState {
  return {
    ...m,
    answers: { ...m.answers, [qid]: optionId },
    history: { ...m.history, [qid]: [...(m.history[qid] ?? []), optionId] },
  };
}

export function goTo(m: MockState, index: number): MockState {
  const i = Math.max(0, Math.min(m.questionIds.length - 1, index));
  const qid = m.questionIds[i];
  return { ...m, current: i, visited: m.visited.includes(qid) ? m.visited : [...m.visited, qid] };
}

export function formatClock(ms: number): string {
  if (!Number.isFinite(ms)) return 'Untimed';
  const s = Math.ceil(ms / 1000);
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const r = s % 60;
  return h ? `${h}:${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}` : `${m}:${String(r).padStart(2, '0')}`;
}

export type KeyAction = { kind: 'answer'; index: number } | { kind: 'next' } | { kind: 'prev' } | { kind: 'submit' } | { kind: 'return' } | { kind: 'confirm' } | null;

/** JAMB's keys: A to D answer, N next, P previous, S submit, R return, Y confirm. */
export function keyAction(key: string): KeyAction {
  const k = key.toLowerCase();
  if (['a', 'b', 'c', 'd'].includes(k)) return { kind: 'answer', index: 'abcd'.indexOf(k) };
  if (k === 'n') return { kind: 'next' };
  if (k === 'p') return { kind: 'prev' };
  if (k === 's') return { kind: 'submit' };
  if (k === 'r') return { kind: 'return' };
  if (k === 'y') return { kind: 'confirm' };
  return null;
}

export interface SubjectScore { subject: Subject; right: number; total: number }

export interface MockResult {
  bySubject: SubjectScore[];
  /** The three topics that cost the most marks. */
  costly: { topic: string; lost: number }[];
  notReached: number;
  rightToWrong: number;
  wrong: string[];
  /** Equal-weight estimate out of 400. Only for a finished, timed full paper. */
  paperEstimate: number | null;
}

export function score(m: MockState, questions: Map<string, Question>): MockResult {
  const bySubject = new Map<Subject, SubjectScore>();
  const lost = new Map<string, number>();
  const wrong: string[] = [];
  let notReached = 0;
  let rightToWrong = 0;
  for (const qid of m.questionIds) {
    const q = questions.get(qid);
    if (!q) continue;
    const row = bySubject.get(q.subject) ?? { subject: q.subject, right: 0, total: 0 };
    row.total++;
    const a = m.answers[qid];
    if (a === q.answer) row.right++;
    else {
      wrong.push(qid);
      lost.set(q.topic, (lost.get(q.topic) ?? 0) + 1);
      if (!a && !m.visited.includes(qid)) notReached++;
      if (a && (m.history[qid] ?? []).includes(q.answer)) rightToWrong++;
    }
    bySubject.set(q.subject, row);
  }
  const rows = SUBJECTS.map((s) => bySubject.get(s)).filter((r): r is SubjectScore => !!r);
  const finishedTimed = m.status === 'submitted' && !m.untimed && m.kind === 'full';
  const paperEstimate = finishedTimed ? Math.round(rows.reduce((sum, r) => sum + (r.right / r.total) * 100, 0)) : null;
  const costly = [...lost.entries()].map(([topic, n]) => ({ topic, lost: n })).sort((a, b) => b.lost - a.lost || (a.topic < b.topic ? -1 : 1)).slice(0, 3);
  return { bySubject: rows, costly, notReached, rightToWrong, wrong, paperEstimate };
}

// ---- Copy result: a mock done on a computer, pasted into the phone once. ----

const PREFIX = 'Re:Fun result';

export interface SharedResult {
  v: 1;
  id: string;
  mockId: string;
  kind: MockKind;
  label: string;
  startedAt: number;
  submittedAt: number;
  durationMs: number;
  untimed: boolean;
  questionIds: string[];
  answers: Record<string, string>;
  visited: string[];
  history: Record<string, string[]>;
}

function toBase64(s: string): string {
  const bytes = new TextEncoder().encode(s);
  let bin = '';
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin);
}
function fromBase64(s: string): string {
  const bin = atob(s);
  const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0));
  return new TextDecoder().decode(bytes);
}

export function encodeResult(m: MockState, summary: string): string {
  const shared: SharedResult = {
    v: 1, id: m.id, mockId: m.mockId, kind: m.kind, label: m.label, startedAt: m.startedAt, submittedAt: m.submittedAt ?? m.startedAt,
    durationMs: m.durationMs, untimed: m.untimed, questionIds: m.questionIds, answers: m.answers, visited: m.visited, history: m.history,
  };
  return `${PREFIX}\n${summary}\nPaste all of this into Re:Fun on your phone: Hall, Paste a result.\n${toBase64(JSON.stringify(shared))}`;
}

export function decodeResult(text: string): SharedResult | null {
  const lines = text.trim().split(/\s*\n\s*/);
  for (let i = lines.length - 1; i >= 0; i--) {
    const l = lines[i].trim();
    if (!/^[A-Za-z0-9+/=]{20,}$/.test(l)) continue;
    try {
      const d = JSON.parse(fromBase64(l));
      if (d && d.v === 1 && typeof d.id === 'string' && Array.isArray(d.questionIds) && d.answers) return d as SharedResult;
    } catch {
      /* not ours */
    }
  }
  return null;
}

export function stateFromShared(r: SharedResult): MockState {
  return {
    id: r.id, mockId: r.mockId, kind: r.kind, label: r.label, questionIds: r.questionIds, answers: r.answers, history: r.history ?? {},
    visited: r.visited ?? [], current: 0, startedAt: r.startedAt, durationMs: r.durationMs, untimed: r.untimed, submittedAt: r.submittedAt,
    status: 'submitted', importedFrom: 'paste',
  };
}
