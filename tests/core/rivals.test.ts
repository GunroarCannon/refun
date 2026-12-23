import { describe, expect, it } from 'vitest';
import { accuracy, level, rivalAnswers, type Rival } from '../../src/core/rivals';

const r: Rival = { id: 'tobi', name: 'Tobi', start: 0.45, perWeek: 0.04, cap: 0.88, strong: 'physics', weak: 'english', look: {}, about: '' };

describe('rivals', () => {
  it('get smarter as the weeks pass', () => {
    expect(accuracy(r, 'biology', '2026-12-23', '2027-01-20')).toBeGreaterThan(accuracy(r, 'biology', '2026-12-23', '2026-12-23'));
    expect(level(r, '2026-12-23', '2027-02-20')).toBeGreaterThan(level(r, '2026-12-23', '2026-12-23'));
  });
  it('never pass their limit', () => {
    expect(accuracy(r, 'physics', '2026-12-23', '2028-01-01')).toBeLessThanOrEqual(0.88);
  });
  it('are stronger in one subject than another', () => {
    expect(accuracy(r, 'physics', '2026-12-23', '2027-01-01')).toBeGreaterThan(accuracy(r, 'english', '2026-12-23', '2027-01-01'));
  });
  it('answer the same way every time a duel is shown', () => {
    const a = rivalAnswers(r, 'phy-0001', 'physics', 'd1', '2026-12-23', '2027-01-01');
    for (let i = 0; i < 5; i++) expect(rivalAnswers(r, 'phy-0001', 'physics', 'd1', '2026-12-23', '2027-01-01')).toBe(a);
  });
  it('get about the right share right', () => {
    let right = 0;
    for (let i = 0; i < 2000; i++) if (rivalAnswers(r, `q${i}`, 'biology', 'd', '2026-12-23', '2026-12-23')) right++;
    expect(right / 2000).toBeGreaterThan(0.4);
    expect(right / 2000).toBeLessThan(0.5);
  });
});
