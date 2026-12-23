// Topic status in four words, never a percentage (docs/06).
import { ordered } from './ladder';
import type { Attempt } from './types';

export type TopicStatus = 'not-started' | 'shaky' | 'getting-there' | 'solid';
export const STATUS_WORDS: Record<TopicStatus, string> = {
  'not-started': 'Not started',
  shaky: 'Shaky',
  'getting-there': 'Getting there',
  solid: 'Solid',
};

export function topicStatus(attempts: Attempt[], topic: string): TopicStatus {
  const firsts = ordered(attempts).filter((a) => a.topic === topic && a.kind !== 'retry');
  if (firsts.length === 0) return 'not-started';
  if (firsts.length < 10) return 'shaky';
  const last = firsts.slice(-10);
  const right = last.filter((a) => a.correct).length;
  const days = new Set(last.map((a) => a.day)).size;
  if (right >= 8 && days >= 3) return 'solid';
  if (right >= 6) return 'getting-there';
  return 'shaky';
}

export function allStatuses(attempts: Attempt[], topics: string[]): Map<string, TopicStatus> {
  return new Map(topics.map((t) => [t, topicStatus(attempts, t)]));
}
