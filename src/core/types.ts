// Plain data shapes shared by core, data and screens. No screen code here.

export type Subject = 'english' | 'biology' | 'chemistry' | 'physics';
export const SUBJECTS: Subject[] = ['english', 'biology', 'chemistry', 'physics'];
export const SUBJECT_NAMES: Record<Subject, string> = {
  english: 'Use of English',
  biology: 'Biology',
  chemistry: 'Chemistry',
  physics: 'Physics',
};

/** A day in the phone's local time, written YYYY-MM-DD. */
export type Day = string;

export interface Option {
  id: string;
  text: string;
  why: string;
  /** A second way of explaining this mistake, for "Explain it another way". */
  why2?: string;
  cast?: string;
}

export interface Question {
  id: string;
  subject: Subject;
  topic: string;
  skill: string;
  bank: 'practice' | 'mock';
  difficulty: 1 | 2 | 3;
  stem: string;
  options: Option[];
  /** The id of the right option, never a letter. */
  answer: string;
  hint?: string;
  /** Steps of a worked example, for the first time she meets a calculation type. */
  worked?: string[];
  calc?: { expr: string; value: number; unit?: string };
  passage?: string;
  /** For a cloze question: which numbered gap in the passage it fills. */
  blank?: number;
  shuffle?: boolean;
  status: 'draft' | 'checked' | 'approved' | 'retired';
}

/** A reading passage for comprehension or cloze questions. Gaps are written [1], [2] and so on. */
export interface Passage { id: string; kind: 'comprehension' | 'cloze'; title: string; text: string; status: string }

export interface Topic {
  code: string;
  subject: Subject;
  title: string;
  mustKnow: string;
  trap: string;
  activity: string;
  order: number;
  examQuestions?: number;
}

export type AttemptKind = 'first' | 'retry';
export type AttemptSource = 'session' | 'lookaround' | 'mock' | 'hall-practice' | 'game' | 'import';

/** One answer to one question. Attempts are only ever added, never changed. */
export interface Attempt {
  id: string;
  questionId: string;
  skill: string;
  topic: string;
  subject: Subject;
  chosen: string | null;
  correct: boolean;
  /** true sure, false not sure, null not asked (treated as sure). */
  sure: boolean | null;
  /** Milliseconds since 1970 when it was saved. Only used for ordering. */
  at: number;
  /** The phone's local day when it was answered. */
  day: Day;
  kind: AttemptKind;
  source: AttemptSource;
  sessionId?: string;
  mockId?: string;
  /** Milliseconds from seeing the options to answering. Missing for older answers and mocks. */
  ms?: number;
}

export interface SkillState {
  skill: string;
  step: number;
  /** null: not scheduled, because the next date would be on or after exam day. */
  due: Day | null;
  /** Sure and wrong: goes to the front of the queue. */
  front: boolean;
  lastWrong: boolean;
  lastDay: Day;
}
