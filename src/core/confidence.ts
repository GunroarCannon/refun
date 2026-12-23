// "How sure are you?" is asked on about half of the questions, so it does not become a reflex (docs/03).
import { hash } from './random';
import type { Day } from './types';

export function askSure(questionId: string, day: Day): boolean {
  return hash(`${questionId}|${day}`) % 2 === 0;
}
