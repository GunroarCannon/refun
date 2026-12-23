// Moving her progress to a new address must lose nothing (rule A4).
import { describe, expect, it } from 'vitest';
import { decodeTransfer, encodeTransfer } from '../../src/data/transfer';
import type { Backup } from '../../src/data/backup';
import { attempt } from '../core/helpers';

const backup: Backup = {
  format: 'refun-backup', version: 1, appVersion: '0.2.0', exportedAt: 1,
  attempts: Array.from({ length: 300 }, (_, i) => attempt({ id: `t${i}`, skill: `s${i % 20}`, day: '2027-01-01', correct: i % 3 > 0 })),
  kv: [{ key: 'settings', value: { examDay: '2027-03-15' } }], mocks: [], reports: [], imports: [],
};

describe('transfer code', () => {
  it('carries every answer across, even after a trip through a chat app', async () => {
    const code = await encodeTransfer(backup);
    const pasted = `Here is my code:\n${code.replace(/(.{60})/g, '$1\n')}\n`;
    const back = await decodeTransfer(pasted);
    expect(back?.attempts).toHaveLength(300);
    expect(back).toEqual(backup);
  });
  it('is compressed', async () => {
    expect((await encodeTransfer(backup)).length).toBeLessThan(JSON.stringify(backup).length / 3);
  });
  it('refuses anything else', async () => {
    expect(await decodeTransfer('hello')).toBeNull();
    expect(await decodeTransfer('REFUN1:not-base64!!')).toBeNull();
  });
});
