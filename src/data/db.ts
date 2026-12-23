// Storage. The database is named "refun" because other GitHub Pages sites by the same owner
// share the same storage area (docs/07, trap 2).
//
// Rule A4: never lose her progress. The attempts table is only ever added to.
// Any change to the stores below needs a new version() with an upgrade, and a test in tests/data.
import Dexie, { type Table } from 'dexie';
import type { Attempt } from '../core/types';
import type { MockState } from '../core/mock';
import type { SessionItem } from '../core/session';

export interface SavedSession {
  id: string;
  day: string;
  topic: string | null;
  kind: 'session' | 'lookaround' | 'village-people';
  items: SessionItem[];
  /** Index of the next item to show. */
  position: number;
  status: 'running' | 'done';
  startedAt: number;
  updatedAt: number;
  /** Encouragement panels already shown in this session (owner, round 4). */
  cheers?: ('quarter' | 'sixty')[];
}

export interface Report {
  id: string;
  questionId: string;
  chosen: string | null;
  at: number;
  note?: string;
}

export interface KV {
  key: string;
  value: unknown;
}

export interface ImportRecord {
  id: string;
  at: number;
}

export class RefunDB extends Dexie {
  attempts!: Table<Attempt, string>;
  kv!: Table<KV, string>;
  sessions!: Table<SavedSession, string>;
  mocks!: Table<MockState, string>;
  reports!: Table<Report, string>;
  imports!: Table<ImportRecord, string>;

  constructor(name = 'refun', options?: ConstructorParameters<typeof Dexie>[1]) {
    super(name, options);
    // Version 1. Keep this block unchanged forever; add version(2) below it when the layout changes.
    this.version(1).stores({
      attempts: 'id, questionId, skill, topic, day, at, source, sessionId, mockId',
      kv: 'key',
      sessions: 'id, status, startedAt',
      mocks: 'id, status, startedAt',
      reports: 'id, questionId, at',
      imports: 'id',
    });
  }
}

let instance: RefunDB | null = null;
export function db(): RefunDB {
  if (!instance) instance = new RefunDB();
  return instance;
}
/** For tests only. */
export function useDb(d: RefunDB) {
  instance = d;
}
