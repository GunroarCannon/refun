// Today's suggested topic, from the week-by-week plan in docs/10. She can always pick another.
import { mondayOf } from './dates';
import type { TopicStatus } from './status';
import type { Day, Subject, Topic } from './types';

/** Week starting Monday -> topics planned that week, in docs/10's order. */
export const WEEKS: [Day, string[]][] = [
  ['2026-12-21', []],
  ['2026-12-28', ['P1', 'P2', 'P3', 'C2', 'B1', 'B5', 'E7', 'E11']],
  ['2027-01-04', ['P5', 'P6', 'P7', 'P8', 'C4', 'B6', 'B7', 'E7', 'E8']],
  ['2027-01-11', ['P12', 'P13', 'P14', 'P15', 'C3', 'C5', 'B21', 'B20', 'E7', 'E9']],
  ['2027-01-18', ['P31', 'P32', 'P30', 'C9', 'C7', 'B8', 'B12', 'E7', 'E10']],
  ['2027-01-25', ['P16', 'P17', 'P18', 'P19', 'P28', 'P29', 'C10', 'C11', 'B10', 'B11', 'E7', 'E12']],
  ['2027-02-01', ['P20', 'P21', 'P22', 'P23', 'C17', 'B2', 'B3', 'B4', 'E7', 'E2']],
  ['2027-02-08', ['P24', 'P25', 'P26', 'P27', 'P9', 'P10', 'P11', 'C17', 'C15', 'B13', 'B14', 'B17', 'E7', 'E2']],
  ['2027-02-15', ['P33', 'P34', 'P35', 'P36', 'P4', 'P37', 'P38', 'P39', 'C16', 'C12', 'C13', 'C14', 'C1', 'C6', 'C8', 'C18', 'B9', 'B15', 'B16', 'B18', 'B19', 'B22', 'B23', 'B24', 'E7']],
];

export function plannedThisWeek(today: Day): string[] {
  const monday = mondayOf(today);
  let found: string[] = [];
  for (const [start, codes] of WEEKS) if (start <= monday) found = codes;
  return found;
}

/**
 * The suggestion: the first topic planned this week that has questions ready and is not Solid,
 * taking a different subject from yesterday's where possible. Otherwise the first unstarted topic
 * with questions, in study order. Never locked.
 */
export function suggestTopic(
  today: Day,
  topics: Topic[],
  ready: (code: string) => number,
  status: (code: string) => TopicStatus,
  lastSubject: Subject | null,
): string | null {
  const known = new Set(topics.map((t) => t.code));
  const planned = plannedThisWeek(today).filter((c) => known.has(c) && ready(c) > 0 && status(c) !== 'solid');
  const bySubject = (codes: string[]) => [...codes.filter((c) => topics.find((t) => t.code === c)?.subject !== lastSubject), ...codes];
  if (planned.length) return bySubject(planned)[0];
  const sorted = [...topics].sort((a, b) => a.order - b.order);
  const fresh = sorted.filter((t) => ready(t.code) > 0 && status(t.code) === 'not-started').map((t) => t.code);
  if (fresh.length) return bySubject(fresh)[0];
  const notSolid = sorted.filter((t) => ready(t.code) > 0 && status(t.code) !== 'solid').map((t) => t.code);
  return bySubject(notSolid)[0] ?? null;
}
