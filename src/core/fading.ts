// Fading worked examples for calculation types (docs/06, rule B6).
import { countingAttempts } from './ladder';
import type { Attempt } from './types';

/** 0: worked example first. 1: hint available. 2: the question alone. */
export type FadeLevel = 0 | 1 | 2;

export function fadeLevel(attempts: Attempt[], skill: string): FadeLevel {
  let level = 0;
  let right = 0;
  let wrong = 0;
  for (const a of countingAttempts(attempts)) {
    if (a.skill !== skill) continue;
    if (a.correct) {
      wrong = 0;
      right++;
      level = Math.max(level, Math.min(2, right));
    } else {
      right = 0;
      wrong++;
      if (wrong === 2) {
        level = Math.max(0, level - 1);
        wrong = 0;
      }
    }
  }
  return level as FadeLevel;
}
