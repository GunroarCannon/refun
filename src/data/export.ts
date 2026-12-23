// The detailed export (owner, round 4): the raw lists that a restore needs, plus a `derived` section
// worked out from them, so a developer can use the file without running the app. docs/export-format.md
// documents every field. Nothing here is ever read back in: a restore uses only the raw lists.
import { skillStates } from '../core/ladder';
import { allStatuses } from '../core/status';
import { score, type MockState } from '../core/mock';
import { accuracy, level } from '../core/rivals';
import { SUBJECTS, type Attempt } from '../core/types';
import { addDays, daysBetween } from '../core/dates';
import { allPractice, questionById, rivals, topicByCode, topics } from './content';
import { DEFAULT_SETTINGS, type Settings } from './settings';
import type { Backup } from './backup';

/** A short fingerprint of the question bank, so an export says which content it was made with. */
export function contentVersion(): string {
  let h = 0;
  for (const q of allPractice) for (const c of q.id + q.answer + q.status) h = (Math.imul(h, 31) + c.charCodeAt(0)) | 0;
  return `${allPractice.length}q-${(h >>> 0).toString(16)}`;
}

function optionText(qid: string, oid: string | null): string | null {
  if (!oid) return null;
  return questionById.get(qid)?.options.find((o) => o.id === oid)?.text ?? null;
}

/** One row per answer, with everything a spreadsheet or a script wants. */
export function attemptRows(attempts: Attempt[]) {
  return [...attempts].sort((a, b) => a.at - b.at).map((a) => {
    const q = questionById.get(a.questionId);
    return {
      id: a.id,
      at: new Date(a.at).toISOString(),
      day: a.day,
      subject: a.subject,
      topic: a.topic,
      topicTitle: topicByCode.get(a.topic)?.title ?? null,
      skill: a.skill,
      questionId: a.questionId,
      chosen: a.chosen,
      chosenText: optionText(a.questionId, a.chosen),
      answer: q?.answer ?? null,
      answerText: q ? optionText(a.questionId, q.answer) : null,
      correct: a.correct,
      sure: a.sure,
      timeMs: a.ms ?? null,
      kind: a.kind,
      source: a.source,
      sessionId: a.sessionId ?? null,
      mockId: a.mockId ?? null,
    };
  });
}

function streaks(days: string[], today: string) {
  const set = [...new Set(days)].sort();
  let longest = 0;
  let run = 0;
  let prev: string | null = null;
  for (const d of set) {
    run = prev && daysBetween(prev, d) === 1 ? run + 1 : 1;
    longest = Math.max(longest, run);
    prev = d;
  }
  // The current run counts back from today, or from yesterday if today is not done yet.
  let current = 0;
  const has = new Set(set);
  let d: string | null = has.has(today) ? today : set.length ? set[set.length - 1] : null;
  if (d && daysBetween(d, today) <= 1) {
    while (d && has.has(d)) {
      current++;
      d = addDays(d, -1);
    }
  }
  return { daysStudied: set.length, current, longest, firstDay: set[0] ?? null, lastDay: set[set.length - 1] ?? null };
}

export function derive(b: Backup, today: string) {
  const attempts = b.attempts;
  const settingsKv = b.kv.find((k) => k.key === 'settings')?.value as Partial<Settings> | undefined;
  const settings = { ...DEFAULT_SETTINGS, ...(settingsKv ?? {}) };
  const states = skillStates(attempts, settings.examDay);
  const status = allStatuses(attempts, topics.map((t) => t.code));
  const startedOn = attempts.reduce((m, a) => (a.day < m ? a.day : m), today);

  const bySubject = SUBJECTS.map((s) => {
    const mine = attempts.filter((a) => a.subject === s && a.kind === 'first');
    const right = mine.filter((a) => a.correct).length;
    return { subject: s, answered: mine.length, right, accuracy: mine.length ? Math.round((right / mine.length) * 1000) / 1000 : null };
  });

  const mocks = (b.mocks as MockState[]).filter((m) => m.status === 'submitted').map((m) => {
    const r = score(m, questionById);
    return {
      id: m.id, mockId: m.mockId, kind: m.kind, label: m.label,
      startedAt: new Date(m.startedAt).toISOString(),
      submittedAt: m.submittedAt ? new Date(m.submittedAt).toISOString() : null,
      minutesUsed: m.submittedAt ? Math.round((m.submittedAt - m.startedAt) / 60000) : null,
      bySubject: r.bySubject, costlyTopics: r.costly, notReached: r.notReached,
      rightChangedToWrong: r.rightToWrong, paperEstimateOutOf400: r.paperEstimate,
      // Bank and numbered mocks whose questions are not in this app version score only what is known.
    };
  });

  return {
    note: 'Worked out from the raw lists when the file was made. Read-only: a restore ignores this section.',
    today,
    examDay: settings.examDay,
    daysToExam: daysBetween(today, settings.examDay),
    streak: streaks(attempts.map((a) => a.day), today),
    totals: {
      answers: attempts.length,
      firstTries: attempts.filter((a) => a.kind === 'first').length,
      retries: attempts.filter((a) => a.kind === 'retry').length,
      right: attempts.filter((a) => a.correct).length,
      sureAndWrong: attempts.filter((a) => a.sure === true && !a.correct).length,
      medianTimeMs: (() => { const t = attempts.map((a) => a.ms).filter((x): x is number => typeof x === 'number').sort((x, y) => x - y); return t.length ? t[Math.floor(t.length / 2)] : null; })(),
    },
    bySubject,
    topics: topics.map((t) => ({ code: t.code, subject: t.subject, title: t.title, status: status.get(t.code) ?? 'not-started' })),
    schedule: [...states.values()].map((s) => ({ skill: s.skill, step: s.step, due: s.due, front: s.front, lastWrong: s.lastWrong, lastDay: s.lastDay })),
    mocks,
    rivals: rivals.map((r) => ({
      id: r.id, name: r.name, level: level(r, startedOn, today),
      accuracy: Object.fromEntries(SUBJECTS.map((s) => [s, Math.round(accuracy(r, s, startedOn, today) * 1000) / 1000])),
      duels: new Set(attempts.filter((a) => a.source === 'game' && a.sessionId?.startsWith(`duel-${r.id}-`)).map((a) => a.sessionId)).size,
    })),
    settings,
  };
}

export function withDerived(b: Backup, today: string): Backup {
  return { ...b, contentVersion: contentVersion(), derived: derive(b, today) };
}

/** The answers as a CSV, for a spreadsheet. */
export function attemptsCsv(attempts: Attempt[]): string {
  const rows = attemptRows(attempts);
  const cols = Object.keys(rows[0] ?? { id: '' }) as (keyof (typeof rows)[number])[];
  const cell = (v: unknown) => {
    const t = v === null || v === undefined ? '' : String(v);
    return /[",\n]/.test(t) ? `"${t.replace(/"/g, '""')}"` : t;
  };
  return [cols.join(','), ...rows.map((r) => cols.map((c) => cell(r[c])).join(','))].join('\n');
}
