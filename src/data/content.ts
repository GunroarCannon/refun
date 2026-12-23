// Content bundled into the app. Only checked and approved questions reach her (rule A5).
import topicsFile from '../../content/topics.json';
import castFile from '../../content/cast.json';
import type { Passage, Question, Subject, Topic } from '../core/types';
import type { Rival } from '../core/rivals';

const SHOWN = new Set(['checked', 'approved']);

const practiceFiles = import.meta.glob<Question[]>('../../content/practice/**/*.json', { eager: true, import: 'default' });
const gameQuestionFiles = import.meta.glob<Question[]>('../../content/games/which-formula.json', { eager: true, import: 'default' });
const gameFiles = import.meta.glob<unknown[]>(['../../content/games/*.json', '!../../content/games/which-formula.json'], { eager: true, import: 'default' });
/** Mocks are separate chunks, saved the first time each is opened. */
const mockFiles = import.meta.glob<{ id?: string; title?: string; questions: Question[] }>('../../content/mock/*.json', { import: 'default' });

export const topics: Topic[] = (topicsFile as { topics: Topic[] }).topics;
export const topicByCode = new Map(topics.map((t) => [t.code, t]));
export const practice: Question[] = Object.values(practiceFiles).flat().filter((q) => SHOWN.has(q.status) && q.bank === 'practice');
export const formulaQuestions: Question[] = Object.values(gameQuestionFiles).flat().filter((q) => SHOWN.has(q.status));
export const allPractice: Question[] = [...practice, ...formulaQuestions];
export const questionById = new Map<string, Question>(allPractice.map((q) => [q.id, q]));

export function readyCount(topic: string): number {
  return practice.filter((q) => q.topic === topic).length;
}
export function topicsOf(subject: Subject): Topic[] {
  return topics.filter((t) => t.subject === subject).sort((a, b) => a.order - b.order);
}

/** English weights are the only published ones (docs/06, too many reviews). */
export function skillWeight(skill: string): number {
  const q = practice.find((x) => x.skill === skill);
  return (q && topicByCode.get(q.topic)?.examQuestions) || 0;
}

function gameFile<T>(name: string): T[] {
  const entry = Object.entries(gameFiles).find(([p]) => p.endsWith(`/${name}.json`));
  return ((entry?.[1] ?? []) as (T & { status: string })[]).filter((x) => SHOWN.has(x.status));
}

export interface TwoDoorsDeck { id: string; topic: string; subject: Subject; skill: string; title: string; left: { label: string }; right: { label: string }; items: { id: string; text: string; side: 'left' | 'right'; why: string }[]; status: string }
export interface OrderSet { id: string; topic: string; subject: Subject; skill: string; title: string; steps: string[]; why: string; status: string }
export interface StressWord { id: string; topic: string; subject: Subject; skill: string; word: string; clue?: string; syllables: string[]; stressed: number; why: string; status: string }
export interface CaseFile { id: string; topic: string; subject: Subject; skill: string; title: string; intro: string; clues: string[]; suspects: { id: string; name: string; why: string }[]; culprit: string; why: string; endings: string[]; status: string }

export const twoDoors = gameFile<TwoDoorsDeck>('two-doors');
export const putInOrder = gameFile<OrderSet>('put-in-order');
export const stressWords = gameFile<StressWord>('stress-test');
export const caseFiles = gameFile<CaseFile>('case-file');

export interface CastCharacter { id: string; name: string; is: string; look: Record<string, unknown> }
export const cast = castFile as unknown as { characters: CastCharacter[]; lines: Record<string, string[]>; rivals: Rival[] };
export const rivals: Rival[] = cast.rivals ?? [];
export const castById = new Map(cast.characters.map((c) => [c.id, c]));

const passageFiles = import.meta.glob<Passage>('../../content/passages/*.json', { eager: true, import: 'default' });
export const passageById = new Map<string, Passage>(Object.values(passageFiles).filter((p) => SHOWN.has(p.status)).map((p) => [p.id, p]));

export const mockIds: string[] = Object.keys(mockFiles).map((p) => p.split('/').pop()!.replace('.json', '')).sort();
export async function loadMock(id: string): Promise<Question[]> {
  const entry = Object.entries(mockFiles).find(([p]) => p.endsWith(`/${id}.json`));
  if (!entry) return [];
  const file = await entry[1]();
  // Mocks use checked or approved questions (docs/00, decision 36: the owner asked for mocks now,
  // so the blind-checked questions count without waiting for a person's approval).
  return (file.questions ?? []).filter((q) => SHOWN.has(q.status) && q.bank === 'mock');
}
export async function mockTitle(id: string): Promise<string> {
  const entry = Object.entries(mockFiles).find(([p]) => p.endsWith(`/${id}.json`));
  return (entry && (await entry[1]()).title) || id.replace('mock-', 'Mock ').replace(/ 0(\d)/, ' $1');
}
