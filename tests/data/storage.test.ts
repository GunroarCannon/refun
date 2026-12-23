// Her progress must never be lost (rule A4). Never skip, weaken or delete these (rule F4).
import 'fake-indexeddb/auto';
import { IDBFactory } from 'fake-indexeddb';
import { beforeEach, describe, expect, it } from 'vitest';
import { RefunDB, useDb } from '../../src/data/db';
import { allAttempts, getKV, markImported, saveAttempt, saveAttempts, setKV } from '../../src/data/repo';
import { makeBackup, parseBackup, restoreBackup } from '../../src/data/backup';
import { attempt } from '../core/helpers';

let factory: IDBFactory;
const open = () => new RefunDB('refun', { indexedDB: factory, IDBKeyRange: (globalThis as any).IDBKeyRange });

beforeEach(() => {
  factory = new IDBFactory();
  useDb(open());
});

describe('saving attempts', () => {
  it('names the database refun', () => expect(open().name).toBe('refun'));

  it('an answer is there straight away, even if the app is closed and opened again', async () => {
    await saveAttempt(attempt({ id: 'k1', skill: 's', day: '2027-01-01', correct: true }));
    const reopened = open(); // a fresh connection, as after a force-quit
    expect(await reopened.attempts.get('k1')).toBeTruthy();
  });

  it('is append-only: the same id is never overwritten', async () => {
    await saveAttempt(attempt({ id: 'k1', skill: 's', day: '2027-01-01', correct: true }));
    await saveAttempt(attempt({ id: 'k1', skill: 's', day: '2027-01-01', correct: false }));
    const all = await allAttempts();
    expect(all).toHaveLength(1);
    expect(all[0].correct).toBe(true);
  });

  it('a pasted result counts once, even if pasted twice', async () => {
    expect(await markImported('r1')).toBe(true);
    expect(await markImported('r1')).toBe(false);
    const list = [attempt({ id: 'r1:q1', skill: 's', day: '2027-01-01', correct: false })];
    expect(await saveAttempts(list)).toBe(1);
    expect(await saveAttempts(list)).toBe(0);
  });
});

describe('backup and restore', () => {
  it('survives delete, reinstall, restore', async () => {
    await saveAttempts([1, 2, 3].map((i) => attempt({ id: `b${i}`, skill: 's', day: '2027-01-01', correct: true })));
    await setKV('settings', { examDay: '2027-03-20' });
    const text = JSON.stringify(await makeBackup('0.1.0', 123));

    // Delete the app: a brand new, empty database.
    factory = new IDBFactory();
    useDb(open());
    expect(await allAttempts()).toHaveLength(0);

    const r = await restoreBackup(parseBackup(text)!);
    expect(r.attemptsAdded).toBe(3);
    expect(await allAttempts()).toHaveLength(3);
    expect(await getKV('settings', null)).toEqual({ examDay: '2027-03-20' });
  });

  it('merges and never overwrites what is already on the phone', async () => {
    await saveAttempt(attempt({ id: 'same', skill: 's', day: '2027-01-01', correct: true }));
    await setKV('settings', { examDay: '2027-03-15' });
    const backup = {
      format: 'refun-backup', version: 1, appVersion: 'x', exportedAt: 1,
      attempts: [attempt({ id: 'same', skill: 's', day: '2027-01-01', correct: false }), attempt({ id: 'new', skill: 't', day: '2027-01-02', correct: true })],
      kv: [{ key: 'settings', value: { examDay: '2099-01-01' } }], mocks: [], reports: [], imports: [],
    };
    const r = await restoreBackup(parseBackup(JSON.stringify(backup))!);
    expect(r).toMatchObject({ attemptsAdded: 1, attemptsAlreadyThere: 1 });
    expect((await allAttempts()).find((a) => a.id === 'same')!.correct).toBe(true);
    expect(await getKV('settings', null)).toEqual({ examDay: '2027-03-15' });
  });

  it('refuses a file that is not a backup', () => {
    expect(parseBackup('{"hello":1}')).toBeNull();
    expect(parseBackup('not json')).toBeNull();
  });
});

describe('upgrades', () => {
  it('data written by version 1 of the database is still there after opening with the current code', async () => {
    // Version 1 is the current layout. When version 2 is added, add a test here that writes with
    // a copy of the version 1 schema and reads with the new one.
    const v1 = new (class extends RefunDB {})('refun', { indexedDB: factory, IDBKeyRange: (globalThis as any).IDBKeyRange });
    await v1.attempts.add(attempt({ id: 'old', skill: 's', day: '2027-01-01', correct: true }));
    v1.close();
    expect(await open().attempts.get('old')).toBeTruthy();
    expect(open().verno).toBe(1);
  });
});
