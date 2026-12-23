import { describe, expect, it } from 'vitest';
import { buildLookAround, buildSession, withRetry, type SessionItem } from '../../src/core/session';
import { skillStates } from '../../src/core/ladder';
import { suggestTopic } from '../../src/core/plan';
import { askSure } from '../../src/core/confidence';
import type { Question, Subject, Topic } from '../../src/core/types';
import { attempt } from './helpers';

const q = (id: string, subject: Subject, topic: string, skill: string): Question => ({
  id, subject, topic, skill, bank: 'practice', difficulty: 1, stem: id, answer: 'o1', status: 'checked',
  options: ['o1', 'o2', 'o3', 'o4'].map((o) => ({ id: o, text: `${id}${o}`, why: 'why' })),
});

const bank: Question[] = [];
for (const [s, letter] of [['physics', 'P'], ['chemistry', 'C'], ['biology', 'B'], ['english', 'E']] as [Subject, string][]) {
  for (let t = 1; t <= 4; t++) for (let i = 0; i < 12; i++) bank.push(q(`${letter}${t}-${i}`, s, `${letter}${t}`, `${letter}${t}-skill${i % 4}`));
}

describe('session builder', () => {
  it('has a warm-up of due reviews with options hidden, then the topic, then a mix', () => {
    const attempts = ['P2-skill0', 'C1-skill1', 'B3-skill2'].map((skill, i) => attempt({ skill, topic: skill.split('-')[0], questionId: `${skill.split('-')[0]}-${i}`, day: '2027-01-01', correct: false }));
    const states = skillStates(attempts, '2027-03-15');
    const s = buildSession({ id: 's1', today: '2027-01-02', topic: 'P1', questions: bank, attempts, states });
    const parts = s.items.map((i) => i.part);
    expect(parts.filter((p) => p === 'warmup')).toHaveLength(3);
    expect(s.items.filter((i) => i.part === 'warmup').every((i) => i.recallFirst)).toBe(true);
    expect(parts.filter((p) => p === 'topic').length).toBeGreaterThanOrEqual(8);
    expect(parts.filter((p) => p === 'topic').length).toBeLessThanOrEqual(12);
    expect(parts.filter((p) => p === 'mix')).toHaveLength(5);
    expect(new Set(s.items.map((i) => i.questionId)).size).toBe(s.items.length);
    // Warm-up gives a different question on the skill where one exists.
    const warm = s.items.filter((i) => i.part === 'warmup').map((i) => i.questionId);
    expect(warm.some((id) => attempts.some((a) => a.questionId === id))).toBe(false);
  });

  it('the mix comes from older topics', () => {
    const attempts = [attempt({ skill: 'C1-skill0', topic: 'C1', day: '2027-01-01', correct: true })];
    const s = buildSession({ id: 's2', today: '2027-01-02', topic: 'P1', questions: bank, attempts, states: skillStates(attempts, '2027-03-15') });
    expect(s.items.filter((i) => i.part === 'mix').some((i) => i.questionId.startsWith('C1'))).toBe(true);
  });

  it('is the same when built again with the same seed, so it can be resumed', () => {
    const a = buildSession({ id: 's3', today: '2027-01-02', topic: 'E2', questions: bank, attempts: [], states: new Map() });
    const b = buildSession({ id: 's3', today: '2027-01-02', topic: 'E2', questions: bank, attempts: [], states: new Map() });
    expect(a).toEqual(b);
  });

  it('a wrong answer comes back once at the end', () => {
    let items: SessionItem[] = [{ questionId: 'x', part: 'topic', recallFirst: false, askSure: true }];
    items = withRetry(withRetry(items, 'x'), 'x');
    expect(items.filter((i) => i.part === 'retry')).toHaveLength(1);
    expect(items[items.length - 1].askSure).toBe(false);
  });

  it('the look around takes 5 per subject', () => {
    const ids = buildLookAround(bank, 'seed');
    expect(ids).toHaveLength(20);
    for (const L of ['P', 'C', 'B', 'E']) expect(ids.filter((i) => i.startsWith(L))).toHaveLength(5);
  });

  it('asks how sure on about half of the questions', () => {
    const asked = bank.filter((x) => askSure(x.id, '2027-01-02')).length;
    expect(asked / bank.length).toBeGreaterThan(0.35);
    expect(asked / bank.length).toBeLessThan(0.65);
  });
});

describe('suggested topic', () => {
  const topics: Topic[] = ['P1', 'P2', 'C2', 'B1', 'E7'].map((code, i) => ({ code, subject: ({ P: 'physics', C: 'chemistry', B: 'biology', E: 'english' } as const)[code[0] as 'P'], title: code, mustKnow: '', trap: '', activity: '', order: i }));
  it('takes this week\'s plan, skipping topics with no questions', () => {
    expect(suggestTopic('2026-12-29', topics, (c) => (c === 'P1' ? 0 : 3), () => 'not-started', null)).toBe('P2');
  });
  it('moves on from yesterday\'s subject', () => {
    expect(suggestTopic('2026-12-29', topics, () => 3, () => 'not-started', 'physics')).toBe('C2');
  });
  it('never returns a topic with no questions', () => {
    expect(suggestTopic('2026-12-29', topics, () => 0, () => 'not-started', null)).toBeNull();
  });
});
