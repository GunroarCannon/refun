// One question, step by step (docs/03): recall first if asked, pick, how sure, then the split.
// While she is solving: no animation, no cast, no jokes, no score (rule B5).
import { useMemo, useRef, useState } from 'preact/hooks';
import { shuffle } from '../core/random';
import type { Question } from '../core/types';
import type { Humour } from '../data/settings';
import { castById } from '../data/content';
import { RichText } from './RichText';
import { CastFace, line } from './Cast';
import { say, sound, soundOn } from './sound';
import { plainText } from '../core/markup';

/** Oral English: after answering she can hear the words in the phone's own voice. */
const ORAL = new Set(['E8', 'E9', 'E10', 'E11']);

export interface Answered {
  chosen: string;
  correct: boolean;
  sure: boolean | null;
  /** Milliseconds from seeing the options to picking one. */
  ms?: number;
}

interface Props {
  q: Question;
  seed: string;
  recallFirst?: boolean;
  askSure?: boolean;
  /** 0 worked example, 1 hint available, 2 alone. Only used for calculations. */
  fade?: 0 | 1 | 2;
  humour: Humour;
  onAnswered: (a: Answered) => void | Promise<void>;
  onNext: () => void;
  onReport?: (chosen: string | null) => void;
  nextLabel?: string;
  /** Games keep the split shorter. */
  compact?: boolean;
}

const LETTERS = ['A', 'B', 'C', 'D'];

export function QuestionView({ q, seed, recallFirst, askSure, fade = 2, humour, onAnswered, onNext, onReport, nextLabel = 'Next', compact }: Props) {
  const options = useMemo(() => (q.shuffle === false ? q.options : shuffle(q.options, `${q.id}|${seed}`)), [q.id, seed]);
  const [shown, setShown] = useState(!recallFirst);
  const [chosen, setChosen] = useState<string | null>(null);
  const [phase, setPhase] = useState<'pick' | 'sure' | 'done'>('pick');
  const [sure, setSure] = useState<boolean | null>(null);
  const [hint, setHint] = useState(false);
  const [another, setAnother] = useState(false);
  const [reported, setReported] = useState(false);
  const [hearMsg, setHearMsg] = useState('');
  const shownAt = useRef(performance.now());
  const tookMs = useRef<number | undefined>(undefined);

  const right = q.options.find((o) => o.id === q.answer)!;
  const picked = q.options.find((o) => o.id === chosen);
  const correct = chosen === q.answer;
  const isCalc = !!q.calc;

  async function finish(s: boolean | null) {
    setSure(s);
    await onAnswered({ chosen: chosen!, correct, sure: s, ms: tookMs.current });
    setPhase('done');
    (correct ? sound.pop : sound.thud)();
  }

  function choose(id: string) {
    if (phase === 'done') return;
    setChosen(id);
    tookMs.current = Math.round(performance.now() - shownAt.current);
    setPhase('sure');
  }

  // Without the sure question, answering is one tap.
  async function chooseNoSure(id: string) {
    if (phase === 'done') return;
    setChosen(id);
    const c = id === q.answer;
    setSure(null);
    await onAnswered({ chosen: id, correct: c, sure: null, ms: Math.round(performance.now() - shownAt.current) });
    setPhase('done');
    (c ? sound.pop : sound.thud)();
  }

  const castId = phase === 'done' && !correct && humour !== 'off' ? (picked?.cast && castById.has(picked.cast) ? picked.cast : sure === true ? 'sure' : null) : null;

  return (
    <div>
      {isCalc && fade === 0 && q.worked && phase !== 'done' && (
        <div class="worked">
          <div class="small quiet">Worked example</div>
          <ol>{q.worked.map((w, i) => <li key={i}><RichText text={w} /></li>)}</ol>
        </div>
      )}
      <p class="stem"><RichText text={q.stem} /></p>

      {!shown ? (
        <div class="stack">
          <p class="quiet">Try to recall the answer first.</p>
          <button class="btn wide" onClick={() => { sound.tap(); shownAt.current = performance.now(); setShown(true); }}>Show options</button>
        </div>
      ) : (
        <div class="options" role="group" aria-label="Options">
          {options.map((o, i) => {
            const isRight = phase === 'done' && o.id === q.answer;
            const isWrong = phase === 'done' && o.id === chosen && !correct;
            return (
              <button
                key={o.id}
                class={`opt${isRight ? ' is-right' : ''}${isWrong ? ' is-wrong' : ''}`}
                aria-pressed={chosen === o.id && phase !== 'done'}
                disabled={phase === 'done'}
                onClick={() => (askSure ? choose(o.id) : chooseNoSure(o.id))}
              >
                <span class="letter" aria-hidden="true">{LETTERS[i]}</span>
                <span><RichText text={o.text} /></span>
                {isRight && <span class="mark">Right</span>}
                {isWrong && <span class="mark">Your answer</span>}
              </button>
            );
          })}
        </div>
      )}

      {isCalc && fade === 1 && q.hint && phase !== 'done' && shown && (
        hint ? <p class="quiet" style={{ marginTop: '14px' }}>Hint: <RichText text={q.hint} /></p> : <button class="linkbtn" onClick={() => setHint(true)}>First step, if you want it</button>
      )}
      {isCalc && fade === 0 && !q.worked && q.hint && phase !== 'done' && shown && <p class="quiet" style={{ marginTop: '14px' }}>Hint: <RichText text={q.hint} /></p>}

      {phase === 'sure' && (
        <div class="sure">
          <p><b>How sure are you?</b></p>
          <div class="row">
            <button class="btn" onClick={() => finish(true)}>Sure</button>
            <button class="btn" onClick={() => finish(false)}>Not sure</button>
          </div>
        </div>
      )}

      {phase === 'done' && (
        <>
          <div class={`split${correct ? '' : ' two'}`} role="status">
            {!correct && picked && (
              <div class="half ink">
                <div class="verdict"><span aria-hidden="true">x</span> Your answer</div>
                <h3><RichText text={picked.text} /></h3>
                <p><RichText text={another && picked.why2 ? picked.why2 : picked.why} /></p>
                {castId && !compact && (
                  <div class="castpeek">
                    <CastFace id={castId} small />
                    <div>
                      <div class="small" style={{ opacity: 0.8 }}>{castById.get(castId)!.name}</div>
                      {humour === 'full' && <div class="speech">{line(castId, `${q.id}|${seed}`)}</div>}
                    </div>
                  </div>
                )}
              </div>
            )}
            <div class="half paperhalf">
              <div class="verdict"><span aria-hidden="true">{correct ? '\u2713' : '\u2192'}</span> {correct ? 'Right' : 'The right answer'}</div>
              <h3><RichText text={right.text} /></h3>
              <p><RichText text={right.why} /></p>
            </div>
          </div>
          <div class="row wrap" style={{ marginTop: '6px' }}>
            {ORAL.has(q.topic) && (
              <button class="linkbtn" onClick={() => {
                const ok = say(q.options.map((o) => plainText(o.text)).filter((t) => t.split(' ').length <= 3).join('. ') || plainText(right.text));
                setHearMsg(ok ? '' : soundOn() ? 'This phone has no voice for reading aloud yet. On Android, add an English voice in Settings, Text-to-speech.' : 'Sound is off. Turn it on in Settings to hear the words.');
              }}>Hear the words</button>
            )}
            {hearMsg && <span class="small quiet" role="status">{hearMsg}</span>}
            {!correct && picked?.why2 && !another && <button class="linkbtn" onClick={() => setAnother(true)}>Explain it another way</button>}
            {onReport && (reported ? <span class="small quiet">Saved. Thank you.</span> : <button class="linkbtn" onClick={() => { onReport(chosen); setReported(true); }}>This looks wrong</button>)}
          </div>
          <button class="btn main" style={{ marginTop: '10px' }} onClick={onNext} autoFocus>{nextLabel}</button>
        </>
      )}
      {phase !== 'done' && onReport && shown && (
        <div style={{ marginTop: '18px' }}>
          {reported ? <span class="small quiet">Saved. Thank you.</span> : <button class="linkbtn small" onClick={() => { onReport(null); setReported(true); }}>This looks wrong</button>}
        </div>
      )}
    </div>
  );
}
