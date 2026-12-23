// Reading and writing her data. Every answer is saved the moment it is given.
import type { Attempt } from '../core/types';
import type { MockState } from '../core/mock';
import { db, type Report, type SavedSession } from './db';

export function newId(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) return crypto.randomUUID();
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

/** Append-only. An attempt with an id that already exists is ignored, never overwritten. */
export async function saveAttempt(a: Attempt): Promise<void> {
  await db().transaction('rw', db().attempts, async () => {
    if (!(await db().attempts.get(a.id))) await db().attempts.add(a);
  });
}

export async function saveAttempts(list: Attempt[]): Promise<number> {
  let added = 0;
  await db().transaction('rw', db().attempts, async () => {
    for (const a of list) {
      if (!(await db().attempts.get(a.id))) {
        await db().attempts.add(a);
        added++;
      }
    }
  });
  return added;
}

export function allAttempts(): Promise<Attempt[]> {
  return db().attempts.toArray();
}

export async function getKV<T>(key: string, fallback: T): Promise<T> {
  const row = await db().kv.get(key);
  return row === undefined ? fallback : (row.value as T);
}

export async function setKV(key: string, value: unknown): Promise<void> {
  await db().kv.put({ key, value });
}

export async function saveSession(s: SavedSession): Promise<void> {
  await db().sessions.put({ ...s, updatedAt: Date.now() });
}

export function getSession(id: string): Promise<SavedSession | undefined> {
  return db().sessions.get(id);
}

export async function runningSession(): Promise<SavedSession | undefined> {
  const list = await db().sessions.where('status').equals('running').toArray();
  return list.sort((a, b) => b.updatedAt - a.updatedAt)[0];
}

export async function saveMock(m: MockState): Promise<void> {
  await db().mocks.put(m);
}

export function getMock(id: string): Promise<MockState | undefined> {
  return db().mocks.get(id);
}

export function allMocks(): Promise<MockState[]> {
  return db().mocks.orderBy('startedAt').toArray();
}

export async function addReport(r: Report): Promise<void> {
  await db().reports.put(r);
}

export function allReports(): Promise<Report[]> {
  return db().reports.orderBy('at').toArray();
}

/** Remembers that a pasted result was used, so pasting it twice does nothing. Returns false if seen before. */
export async function markImported(id: string): Promise<boolean> {
  return db().transaction('rw', db().imports, async () => {
    if (await db().imports.get(id)) return false;
    await db().imports.add({ id, at: Date.now() });
    return true;
  });
}

/** Ask the phone to keep our data when storage is low (docs/07, trap 4). It may say no. */
export async function askToPersist(): Promise<boolean | null> {
  try {
    if (navigator.storage?.persist) return await navigator.storage.persist();
  } catch {
    /* not supported */
  }
  return null;
}
