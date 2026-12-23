// The tests that must always pass (docs/06). Never skip, weaken or delete these (rule F4).
import { describe, expect, it } from 'vitest';
import { addDays, daysBetween } from '../../src/core/dates';
import { dueReviews, nextDue, skillStates } from '../../src/core/ladder';
import { attempt } from './helpers';

const EXAM = '2027-03-15';

/** Walks a skill up to a given step with right, sure answers on the days it falls due. */
function climbTo(step: number, start = '2027-01-01') {
  const list = [];
  let day = start;
  for (let i = 0; i < step; i++) {
    list.push(attempt({ skill: 's', day, correct: true, sure: true }));
    const st = skillStates(list, EXAM).get('s')!;
    day = st.due!;
  }
  return { list, day };
}

describe('review ladder', () => {
  it('a new skill answered right and sure moves to step 1', () => {
    const s = skillStates([attempt({ skill: 's', day: '2027-01-01', correct: true, sure: true })], EXAM).get('s')!;
    expect(s.step).toBe(1);
    expect(s.due).toBe('2027-01-04');
  });

  it('sure and wrong on step 3 goes to step 0, due tomorrow, at the front of the queue', () => {
    const { list, day } = climbTo(3);
    expect(skillStates(list, EXAM).get('s')!.step).toBe(3);
    list.push(attempt({ skill: 's', day, correct: false, sure: true }));
    const s = skillStates(list, EXAM).get('s')!;
    expect(s.step).toBe(0);
    expect(s.due).toBe(addDays(day, 1));
    expect(s.front).toBe(true);
    // And it is served before an older ordinary review.
    const other = attempt({ skill: 'old', day: '2027-01-01', correct: true, sure: false });
    const states = skillStates([...list, other], EXAM);
    expect(dueReviews(states, addDays(day, 1)).served[0].skill).toBe('s');
  });

  it('not sure and right on step 2 stays on step 2', () => {
    const { list, day } = climbTo(2);
    list.push(attempt({ skill: 's', day, correct: true, sure: false }));
    expect(skillStates(list, EXAM).get('s')!.step).toBe(2);
  });

  it('not sure and wrong goes back to 0 but not to the front', () => {
    const { list, day } = climbTo(2);
    list.push(attempt({ skill: 's', day, correct: false, sure: false }));
    const s = skillStates(list, EXAM).get('s')!;
    expect(s.step).toBe(0);
    expect(s.front).toBe(false);
  });

  it('not asked how sure counts as sure', () => {
    const s = skillStates([attempt({ skill: 's', day: '2027-01-01', correct: true, sure: null })], EXAM).get('s')!;
    expect(s.step).toBe(1);
  });

  it('with 20 days left, no gap is longer than 4 days', () => {
    const day = addDays(EXAM, -20);
    for (let step = 0; step <= 4; step++) {
      const due = nextDue(day, step, EXAM);
      expect(due).not.toBeNull();
      expect(daysBetween(day, due!)).toBeLessThanOrEqual(4);
    }
  });

  it('matches the squeeze table', () => {
    for (const [left, longest] of [[82, 16], [40, 8], [20, 4], [7, 1]]) {
      const day = addDays(EXAM, -left);
      expect(daysBetween(day, nextDue(day, 4, EXAM)!)).toBe(longest);
    }
  });

  it('nothing is ever due on or after exam day', () => {
    for (let left = 0; left <= 90; left++) {
      const day = addDays(EXAM, -left);
      for (let step = 0; step <= 4; step++) {
        const due = nextDue(day, step, EXAM);
        if (due !== null) expect(due < EXAM).toBe(true);
      }
    }
    const s = skillStates([attempt({ skill: 's', day: addDays(EXAM, -1), correct: false })], EXAM).get('s')!;
    expect(s.due).toBeNull();
  });

  it('answering the same skill five times in a day moves it one step at most', () => {
    const list = Array.from({ length: 5 }, () => attempt({ skill: 's', day: '2027-01-01', correct: true, sure: true }));
    expect(skillStates(list, EXAM).get('s')!.step).toBe(1);
  });

  it('the same-session retry never changes the step', () => {
    const list = [
      attempt({ skill: 's', day: '2027-01-01', correct: false, sure: true }),
      attempt({ skill: 's', day: '2027-01-01', correct: true, sure: true, kind: 'retry' }),
    ];
    expect(skillStates(list, EXAM).get('s')!.step).toBe(0);
  });

  it('60 due reviews: 40 are served, 20 move to tomorrow, none is lost', () => {
    const list = Array.from({ length: 60 }, (_, i) => attempt({ skill: `s${i}`, day: '2027-01-01', correct: false, sure: i % 2 === 0 }));
    const states = skillStates(list, EXAM);
    const pick = dueReviews(states, '2027-01-02');
    expect(pick.served).toHaveLength(40);
    expect(pick.deferred).toHaveLength(20);
    const all = new Set([...pick.served, ...pick.deferred].map((s) => s.skill));
    expect(all.size).toBe(60);
    // Sure and wrong come first.
    expect(pick.served.slice(0, 30).every((s) => s.front)).toBe(true);
    // Tomorrow the deferred ones are still due.
    expect(dueReviews(states, '2027-01-03').served.length + dueReviews(states, '2027-01-03').deferred.length).toBe(60);
  });

  it('changing the exam date recalculates due dates and deletes nothing', () => {
    const list = [attempt({ skill: 'a', day: '2027-01-01', correct: true }), attempt({ skill: 'b', day: '2027-01-01', correct: false })];
    const before = skillStates(list, EXAM);
    const after = skillStates(list, '2027-01-06');
    expect([...after.keys()].sort()).toEqual([...before.keys()].sort());
    expect(after.get('a')!.due).toBe('2027-01-02');
    expect(before.get('a')!.due).toBe('2027-01-04');
    expect(list).toHaveLength(2);
  });

  it('a phone clock moved backwards never deletes or duplicates an attempt', () => {
    const list = [
      attempt({ id: 'x1', skill: 's', day: '2027-01-05', at: 5000, correct: true }),
      attempt({ id: 'x2', skill: 's', day: '2027-01-03', at: 3000, correct: false }), // clock went back
      attempt({ id: 'x3', skill: 't', day: '2027-01-03', at: 3000, correct: true }),
    ];
    const copy = [...list];
    const states = skillStates(list, EXAM);
    expect(list).toEqual(copy);
    expect(states.size).toBe(2);
    // Same result whatever order they are read in.
    expect(skillStates([...list].reverse(), EXAM)).toEqual(states);
  });

  it('a right answer to a skill that is not due yet changes nothing; a wrong one sends it back', () => {
    const list = [attempt({ skill: 's', day: '2027-01-01', correct: true })];
    list.push(attempt({ skill: 's', day: '2027-01-02', correct: true }));
    expect(skillStates(list, EXAM).get('s')).toMatchObject({ step: 1, due: '2027-01-04' });
    list.push(attempt({ skill: 's', day: '2027-01-03', correct: false, sure: false }));
    expect(skillStates(list, EXAM).get('s')).toMatchObject({ step: 0, due: '2027-01-04' });
  });
});
