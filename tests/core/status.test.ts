import { describe, expect, it } from 'vitest';
import { topicStatus } from '../../src/core/status';
import { fadeLevel } from '../../src/core/fading';
import { attempt } from './helpers';

const days = ['2027-01-01', '2027-01-02', '2027-01-03', '2027-01-04'];
const run = (rights: boolean[], spread = 3) => rights.map((c, i) => attempt({ skill: `s${i}`, topic: 'T', day: days[i % spread], correct: c }));

describe('topic status', () => {
  it('not started with no attempts', () => expect(topicStatus([], 'T')).toBe('not-started'));
  it('shaky with fewer than 10 answers', () => expect(topicStatus(run(Array(9).fill(true)), 'T')).toBe('shaky'));
  it('shaky with fewer than 6 of 10 right', () => expect(topicStatus(run([...Array(5).fill(true), ...Array(5).fill(false)]), 'T')).toBe('shaky'));
  it('getting there with 6 or 7 right', () => expect(topicStatus(run([...Array(7).fill(true), ...Array(3).fill(false)]), 'T')).toBe('getting-there'));
  it('getting there with 8 right from fewer than 3 days', () => expect(topicStatus(run(Array(10).fill(true), 2), 'T')).toBe('getting-there'));
  it('solid with 8 right from 3 days', () => expect(topicStatus(run([...Array(8).fill(true), false, false]), 'T')).toBe('solid'));
  it('ignores the same-session retry', () => {
    const list = run([...Array(8).fill(true), false, false]);
    list.push(attempt({ skill: 'r', topic: 'T', day: days[0], correct: false, kind: 'retry', at: 1e9 }));
    expect(topicStatus(list, 'T')).toBe('solid');
  });
  it('can slip back from solid', () => {
    const list = run([...Array(8).fill(true), false, false]);
    for (let i = 0; i < 4; i++) list.push(attempt({ skill: 'x', topic: 'T', day: `2027-01-1${i}`, correct: false, at: 1e9 + i }));
    expect(topicStatus(list, 'T')).not.toBe('solid');
  });
});

describe('fading worked examples', () => {
  const a = (c: boolean, d: string) => attempt({ skill: 'calc', day: d, correct: c });
  it('starts with the full worked example', () => expect(fadeLevel([], 'calc')).toBe(0));
  it('one right in a row gives the hint level', () => expect(fadeLevel([a(true, '2027-01-01')], 'calc')).toBe(1));
  it('two right in a row gives the question alone', () => expect(fadeLevel([a(true, '2027-01-01'), a(true, '2027-01-02')], 'calc')).toBe(2));
  it('two wrong in a row goes back one level', () =>
    expect(fadeLevel([a(true, '2027-01-01'), a(true, '2027-01-02'), a(false, '2027-01-03'), a(false, '2027-01-04')], 'calc')).toBe(1));
});
