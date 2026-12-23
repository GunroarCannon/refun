// Teach the AI student: it answers only from what she taught, the same way every time.
import { describe, expect, it } from 'vitest';
import { learn, linkTip, missing, stem, studentAnswers, teachable, words } from '../../src/core/teach';
import type { Question } from '../../src/core/types';
import { practice } from '../../src/data/content';

const q: Question = {
  id: 't1', subject: 'biology', topic: 'B1', skill: 'organelles', bank: 'practice', difficulty: 2, source: 'test', status: 'checked',
  stem: 'Which organelle releases energy in a cell?', answer: 'o2',
  options: [
    { id: 'o1', text: 'Ribosome', why: '' }, { id: 'o2', text: 'Mitochondrion', why: '' },
    { id: 'o3', text: 'Nucleus', why: '' }, { id: 'o4', text: 'Vacuole', why: '' },
  ],
} as unknown as Question;

describe('the AI student', () => {
  it('matches forms of the same word', () => {
    expect(stem('cells')).toBe(stem('cell'));
    expect(stem('releases')).toBe(stem('release'));
    expect(stem('releasing')).toBe(stem('released'));
    expect(stem('studies')).toBe(stem('studied'));
    expect(words('The cells are releasing ENERGY!')).toEqual(['cell', 'releas', 'energy']);
  });

  it('knows nothing until taught, so it guesses', () => {
    const a = studentAnswers(q, learn(''), 's');
    expect(a.guessed).toBe(true);
    expect(a.because).toEqual([]);
  });

  it('answers from a sentence that links the question to an option, and quotes it', () => {
    const lesson = learn('The nucleus controls the cell. The mitochondrion releases energy by respiration.');
    const a = studentAnswers(q, lesson, 's');
    expect(a).toMatchObject({ chosen: 'o2', guessed: false });
    expect(a.quote).toContain('mitochondrion releases energy');
    expect(a.because).toContain('mitochondrion');
  });

  it('is fooled by wrong teaching, because its score is her score', () => {
    const a = studentAnswers(q, learn('The ribosome releases energy for the cell.'), 's');
    expect(a.chosen).toBe('o1');
  });

  it('gives the same answer every time', () => {
    const lesson = learn('Vacuole and nucleus are in plants.');
    expect(studentAnswers(q, lesson, 'x')).toEqual(studentAnswers(q, lesson, 'x'));
  });

  it('says which words would have helped', () => {
    expect(missing(q, learn('The nucleus controls the cell.'))).toEqual(['mitochondrion']);
  });

  it('has enough checked questions to quiz on in many topics', () => {
    const per = new Map<string, number>();
    for (const x of practice.filter(teachable)) per.set(x.topic, (per.get(x.topic) ?? 0) + 1);
    expect([...per.values()].filter((n) => n >= 4).length).toBeGreaterThan(30);
  });
});

describe('advice after a miss', () => {
  it('asks for a link when Kiki knew the word but tied it to something else', () => {
    const lesson = learn('Valves are found in many places. The ribosome releases energy in the cell.');
    const v: Question = { ...q, stem: 'Which organelle releases energy in a cell?' } as Question;
    expect(linkTip({ ...v, options: [...v.options.slice(0, 1), { id: 'o2', text: 'Mitochondrion with valves', why: '' }, ...v.options.slice(2)] } as Question, lesson)?.[1]).toBe('valves');
  });
});
