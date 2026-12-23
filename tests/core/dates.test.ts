import { describe, expect, it } from 'vitest';
import { addDays, daysBetween, localDay, mondayOf, weekdayIndex } from '../../src/core/dates';

describe('dates', () => {
  it('midnight uses the phone\'s local time', () => {
    // 23:30 and 00:30 local are different days, whatever UTC says.
    expect(localDay(new Date(2027, 0, 10, 23, 30))).toBe('2027-01-10');
    expect(localDay(new Date(2027, 0, 11, 0, 30))).toBe('2027-01-11');
  });
  it('adds days across months and years', () => {
    expect(addDays('2026-12-30', 3)).toBe('2027-01-02');
    expect(daysBetween('2026-12-23', '2027-03-15')).toBe(82);
  });
  it('knows Mondays', () => {
    expect(weekdayIndex('2026-12-28')).toBe(0);
    expect(mondayOf('2027-01-03')).toBe('2026-12-28');
  });
});
