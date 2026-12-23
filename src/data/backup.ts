// Backup and restore (docs/07). A restore merges and never overwrites: duplicates are ignored by id.
import type { Attempt } from '../core/types';
import type { MockState } from '../core/mock';
import { db, type KV, type Report, type ImportRecord } from './db';

export const BACKUP_FORMAT = 'refun-backup';

export interface Backup {
  format: typeof BACKUP_FORMAT;
  version: 1;
  appVersion: string;
  exportedAt: number;
  attempts: Attempt[];
  kv: KV[];
  mocks: MockState[];
  reports: Report[];
  imports: ImportRecord[];
}

export async function makeBackup(appVersion: string, now: number): Promise<Backup> {
  const d = db();
  return {
    format: BACKUP_FORMAT,
    version: 1,
    appVersion,
    exportedAt: now,
    attempts: await d.attempts.toArray(),
    kv: await d.kv.toArray(),
    mocks: await d.mocks.toArray(),
    reports: await d.reports.toArray(),
    imports: await d.imports.toArray(),
  };
}

export function parseBackup(text: string): Backup | null {
  try {
    const b = JSON.parse(text);
    if (b && b.format === BACKUP_FORMAT && b.version === 1 && Array.isArray(b.attempts)) {
      return { kv: [], mocks: [], reports: [], imports: [], ...b } as Backup;
    }
  } catch {
    /* not a backup */
  }
  return null;
}

export interface RestoreResult {
  attemptsAdded: number;
  attemptsAlreadyThere: number;
  mocksAdded: number;
  settingsAdded: number;
}

/** Merge a backup into what is on the phone. Nothing already there is changed or removed. */
export async function restoreBackup(b: Backup): Promise<RestoreResult> {
  const d = db();
  const r: RestoreResult = { attemptsAdded: 0, attemptsAlreadyThere: 0, mocksAdded: 0, settingsAdded: 0 };
  await d.transaction('rw', [d.attempts, d.kv, d.mocks, d.reports, d.imports], async () => {
    for (const a of b.attempts) {
      if (await d.attempts.get(a.id)) r.attemptsAlreadyThere++;
      else { await d.attempts.add(a); r.attemptsAdded++; }
    }
    for (const k of b.kv) if (!(await d.kv.get(k.key))) { await d.kv.add(k); r.settingsAdded++; }
    for (const m of b.mocks) if (!(await d.mocks.get(m.id))) { await d.mocks.add(m); r.mocksAdded++; }
    for (const x of b.reports) if (!(await d.reports.get(x.id))) await d.reports.add(x);
    for (const x of b.imports) if (!(await d.imports.get(x.id))) await d.imports.add(x);
  });
  return r;
}

export function backupFileName(day: string): string {
  return `refun-${day}.refun-backup.json`;
}
