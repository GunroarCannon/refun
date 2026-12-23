// Dates as plain YYYY-MM-DD strings in the phone's local time. The clock is passed in, never read here.
import type { Day } from './types';

const pad = (n: number) => String(n).padStart(2, '0');

/** The local day of a Date, using the phone's own time zone, so midnight is her midnight. */
export function localDay(d: Date): Day {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

function toUTC(day: Day): number {
  const [y, m, d] = day.split('-').map(Number);
  return Date.UTC(y, m - 1, d);
}

export function addDays(day: Day, n: number): Day {
  const t = new Date(toUTC(day) + n * 86400000);
  return `${t.getUTCFullYear()}-${pad(t.getUTCMonth() + 1)}-${pad(t.getUTCDate())}`;
}

/** Whole days from a to b (b - a). */
export function daysBetween(a: Day, b: Day): number {
  return Math.round((toUTC(b) - toUTC(a)) / 86400000);
}

/** 0 Monday ... 6 Sunday. */
export function weekdayIndex(day: Day): number {
  return (new Date(toUTC(day)).getUTCDay() + 6) % 7;
}

export function mondayOf(day: Day): Day {
  return addDays(day, -weekdayIndex(day));
}

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const WEEKDAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

export function prettyDay(day: Day, today?: Day): string {
  if (today) {
    const d = daysBetween(today, day);
    if (d === 0) return 'today';
    if (d === 1) return 'tomorrow';
    if (d > 1 && d < 7) return WEEKDAYS[weekdayIndex(day)];
  }
  const [, m, d] = day.split('-').map(Number);
  return `${d} ${MONTHS[m - 1]}`;
}

export function isDay(s: unknown): s is Day {
  return typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s);
}
