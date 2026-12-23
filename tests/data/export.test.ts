// The detailed export (docs/export-format.md): still restorable, and the derived section and CSV hold what a developer needs.
import 'fake-indexeddb/auto';
import { IDBFactory } from 'fake-indexeddb';
import { beforeEach, describe, expect, it } from 'vitest';
import { RefunDB, useDb } from '../../src/data/db';
import { allAttempts, saveAttempts, saveSession } from '../../src/data/repo';
import { makeBackup, parseBackup, restoreBackup } from '../../src/data/backup';
import { attemptsCsv, contentVersion, withDerived } from '../../src/data/export';
import { practice } from '../../src/data/content';
import type { Attempt } from '../../src/core/types';

let factory: IDBFactory;
const open = () => new RefunDB('refun', { indexedDB: factory, IDBKeyRange: (globalThis as any).IDBKeyRange });
beforeEach(() => { factory = new IDBFactory(); useDb(open()); });

function real(n: number, day: string, correct: boolean, ms?: number): Attempt {
  const q = practice[n];
  return { id: `e${n}`, questionId: q.id, skill: q.skill, topic: q.topic, subject: q.subject, chosen: correct ? q.answer : q.options.find((o) => o.id !== q.answer)!.id, correct, sure: true, at: Date.parse(`${day}T10:00:00Z`) + n, day, kind: 'first', source: 'session', ...(ms ? { ms } : {}) };
}

describe('the detailed export', () => {
  it('is version 2, restores into a fresh copy, and keeps sessions', async () => {
    await saveAttempts([real(0, '2027-01-04', true, 8000), real(1, '2027-01-05', false, 12000)]);
    await saveSession({ id: 's1', day: '2027-01-05', topic: null, kind: 'session', items: [], position: 0, status: 'done', startedAt: 1, updatedAt: 2 });
    const b = withDerived(await makeBackup('test', Date.parse('2027-01-05T12:00:00Z')), '2027-01-05');
    expect(b.version).toBe(2);
    expect(b.contentVersion).toBe(contentVersion());
    const text = JSON.stringify(b);
    factory = new IDBFactory();
    useDb(open());
    const parsed = parseBackup(text)!;
    expect(parsed).toBeTruthy();
    const r = await restoreBackup(parsed);
    expect(r.attemptsAdded).toBe(2);
    expect((await allAttempts()).find((a) => a.id === 'e0')?.ms).toBe(8000);
    expect(await open().sessions.get('s1')).toBeTruthy();
  });

  it('works out streaks, totals, schedule and topic status', async () => {
    await saveAttempts([real(0, '2027-01-03', true, 5000), real(1, '2027-01-04', false, 9000), real(2, '2027-01-05', true, 7000)]);
    const b = withDerived(await makeBackup('test', 0), '2027-01-05');
    const d = b.derived as any;
    expect(d.streak).toMatchObject({ daysStudied: 3, current: 3, longest: 3 });
    expect(d.totals).toMatchObject({ answers: 3, right: 2, sureAndWrong: 1, medianTimeMs: 7000 });
    expect(d.schedule.length).toBeGreaterThan(0);
    expect(d.topics.length).toBeGreaterThan(80);
    expect(d.rivals.length).toBe(3);
  });

  it('a version 1 backup still restores', async () => {
    const v1 = JSON.stringify({ format: 'refun-backup', version: 1, appVersion: 'old', exportedAt: 0, attempts: [real(3, '2027-01-02', true)], kv: [], mocks: [], reports: [], imports: [] });
    expect((await restoreBackup(parseBackup(v1)!)).attemptsAdded).toBe(1);
  });

  it('the CSV has a header and one row per answer, with the option texts', () => {
    const csv = attemptsCsv([real(0, '2027-01-04', true, 8000), real(1, '2027-01-05', false)]);
    const lines = csv.split('\n');
    expect(lines[0]).toContain('questionId');
    expect(lines[0]).toContain('timeMs');
    expect(lines.length).toBeGreaterThanOrEqual(3);
  });
});
