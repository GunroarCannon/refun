// Teach Kiki, the clueless AI student (owner, round 5). She explains a topic by talking or typing; Kiki
// sits a short quiz using only her words (src/core/teach.ts, no language model) and Kiki's score is hers.
// Learning by teaching: see About. Talking uses the browser's speech typing, which usually needs internet,
// so typing is always there and the mode works offline.
import { useEffect, useMemo, useRef, useState } from 'preact/hooks';
import { learn, linkTip, missing, studentAnswers, teachable, type StudentAnswer } from '../core/teach';
import { shuffle } from '../core/random';
import { SUBJECTS, SUBJECT_NAMES, type Question, type Subject } from '../core/types';
import { practice, topicByCode, topicsOf } from '../data/content';
import { getKV, setKV } from '../data/repo';
import { RichText } from '../ui/RichText';
import { sound } from '../ui/sound';
import { Confetti } from '../ui/Confetti';
import { GameShell } from './common';
import { go } from '../app/store';
import { IconClose } from '../ui/icons';

const QUIZ = 5;
const NEED = 8;
const LETTERS = ['A', 'B', 'C', 'D'];
type Mood = 'idle' | 'listen' | 'learned' | 'think' | 'right' | 'wrong' | 'guess';

/** Kiki: a round screen-face with an antenna. The bulb lights when it learns a word. */
export function Kiki({ mood, size = 150 }: { mood: Mood; size?: number }) {
  const mouth = {
    idle: 'M38 70 Q50 76 62 70', listen: 'M42 70 Q50 80 58 70 Q50 74 42 70', learned: 'M36 68 Q50 84 64 68',
    think: 'M42 72 L58 70', right: 'M34 66 Q50 88 66 66 Z', wrong: 'M38 76 Q50 66 62 76', guess: 'M40 72 Q45 68 50 72 T60 72',
  }[mood];
  return (
    <svg class={`kiki kiki-${mood}`} viewBox="0 0 100 100" width={size} height={size} role="img" aria-label={`Kiki looks ${mood === 'learned' ? 'pleased' : mood}`}>
      <line x1="50" y1="14" x2="50" y2="4" stroke="var(--ink)" stroke-width="3" />
      <circle class="kiki-bulb" cx="50" cy="5" r="5" stroke="var(--ink)" stroke-width="2.5" />
      <rect class="kiki-head" x="10" y="14" width="80" height="74" rx="30" stroke="var(--ink)" stroke-width="3.5" />
      <rect x="18" y="24" width="64" height="56" rx="22" fill="var(--paper)" stroke="var(--ink)" stroke-width="2.5" />
      <g class="kiki-eyes">
        <ellipse cx="38" cy="48" rx="6" ry={mood === 'right' ? 3 : 7} fill="var(--ink)" />
        <ellipse cx="62" cy="48" rx="6" ry={mood === 'right' ? 3 : 7} fill="var(--ink)" />
        {mood !== 'right' && <><circle cx="40" cy="45" r="2" fill="#fff" /><circle cx="64" cy="45" r="2" fill="#fff" /></>}
      </g>
      {(mood === 'right' || mood === 'learned') && <><circle cx="27" cy="62" r="5" fill="#ff8fa3" opacity="0.7" /><circle cx="73" cy="62" r="5" fill="#ff8fa3" opacity="0.7" /></>}
      <path d={mouth} fill={mood === 'right' ? 'var(--ink)' : 'none'} stroke="var(--ink)" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" />
      {mood === 'guess' && <path class="kiki-sweat" d="M82 30 q4 8 0 11 q-4 -3 0 -11" fill="#6ec6ff" stroke="var(--ink)" stroke-width="1.5" />}
      {mood === 'think' && <text class="kiki-q" x="80" y="20" font-size="18" font-weight="800" fill="var(--ink)">?</text>}
    </svg>
  );
}

function topicsFor(subject: Subject) {
  return topicsOf(subject).map((t) => ({ t, qs: practice.filter((q) => q.topic === t.code && teachable(q)) })).filter((x) => x.qs.length >= 4);
}

type Speech = { start(): void; stop(): void; abort(): void; continuous: boolean; interimResults: boolean; lang: string;
  onresult: ((e: any) => void) | null; onerror: ((e: any) => void) | null; onend: (() => void) | null };
function speechCtor(): (new () => Speech) | null {
  const w = window as unknown as Record<string, unknown>;
  return (w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null) as (new () => Speech) | null;
}

export function Teach() {
  const [subject, setSubject] = useState<Subject>('biology');
  const [code, setCode] = useState<string | null>(null);
  const [best, setBest] = useState<Record<string, number>>({});
  useEffect(() => { void getKV<Record<string, number>>('teachBest', {}).then(setBest); }, [code]);

  if (code) return <TeachTopic code={code} onLeave={() => setCode(null)} />;
  const list = topicsFor(subject);
  return (
    <GameShell title="Teach Kiki">
      <div class="teach-hero">
        <Kiki mood="idle" size={120} />
        <div>
          <h1 style={{ margin: 0 }}>Teach Kiki</h1>
          <p style={{ margin: '4px 0 0' }}>Kiki knows nothing. Explain a topic, by talking or typing. Then Kiki sits a quiz using only your words. <b>Kiki's score is your score.</b></p>
        </div>
      </div>
      <div class="chips" role="tablist" aria-label="Subject">
        {SUBJECTS.map((s) => <button key={s} class="chip" role="tab" aria-pressed={s === subject} onClick={() => setSubject(s)}>{SUBJECT_NAMES[s]}</button>)}
      </div>
      <div class="stack stagger" style={{ marginTop: '12px' }}>
        {list.map(({ t, qs }) => (
          <button key={t.code} class="card tapcard teach-topic" style={{ ['--loud' as string]: `var(--${t.subject})` }} onClick={() => { sound.whoosh(); setCode(t.code); }}>
            <span><b>{t.title}</b><span class="small quiet" style={{ display: 'block' }}>{Math.min(QUIZ, qs.length)} questions for Kiki</span></span>
            {best[t.code] !== undefined && <span class="teach-best" aria-label={`Best ${best[t.code]} of ${Math.min(QUIZ, qs.length)}`}>{best[t.code]}/{Math.min(QUIZ, qs.length)}</span>}
          </button>
        ))}
        {!list.length && <p class="quiet">No topics ready here yet.</p>}
      </div>
    </GameShell>
  );
}

function TeachTopic({ code, onLeave }: { code: string; onLeave: () => void }) {
  const topic = topicByCode.get(code)!;
  const [notes, setNotes] = useState('');
  const [loaded, setLoaded] = useState(false);
  const [round, setRound] = useState(0);
  const [phase, setPhase] = useState<'teach' | 'quiz' | 'end'>('teach');
  const [results, setResults] = useState<{ q: Question; a: StudentAnswer }[]>([]);
  useEffect(() => { void getKV(`teachNotes:${code}`, '').then((n) => { setNotes(n); setLoaded(true); }); }, [code]);
  useEffect(() => { if (loaded) void setKV(`teachNotes:${code}`, notes); }, [notes, loaded]);

  const qs = useMemo(() => shuffle(practice.filter((q) => q.topic === code && teachable(q)), `teach|${code}`).slice(0, QUIZ), [code]);
  const lesson = useMemo(() => learn(notes), [notes]);
  // Wait for her saved notes first, or typing could be wiped when they arrive.
  if (!loaded) return <main class="screen bare teach" aria-busy="true" />;

  return (
    <main class="screen bare teach" style={{ ['--loud' as string]: `var(--${topic.subject})` }}>
      <div class="qtop">
        <button class="quit" aria-label="Back to topics" onClick={phase === 'quiz' ? () => setPhase('teach') : onLeave}><IconClose /></button>
        <b>{topic.title}</b>
      </div>
      {phase === 'teach' && <TeachBoard notes={notes} setNotes={setNotes} hint={topic.mustKnow} round={round}
        onQuiz={() => { sound.boing(); setPhase('quiz'); setResults([]); }} total={qs.length} />}
      {phase === 'quiz' && <Quiz qs={qs} lesson={lesson} seed={`${code}|${round}`} onDone={async (r) => {
        setResults(r);
        const score = r.filter((x) => x.a.chosen === x.q.answer).length;
        const b = await getKV<Record<string, number>>('teachBest', {});
        if ((b[code] ?? -1) < score) await setKV('teachBest', { ...b, [code]: score });
        setPhase('end');
      }} />}
      {phase === 'end' && <TeachEnd results={results} lesson={lesson} onMore={() => { setRound(round + 1); setPhase('teach'); }} onLeave={onLeave} />}
    </main>
  );
}

function TeachBoard({ notes, setNotes, hint, onQuiz, total, round }: { notes: string; setNotes: (s: string) => void; hint: string; onQuiz: () => void; total: number; round: number }) {
  // A word still being typed is not learned yet, or Kiki would cheer for every letter.
  const settled = /[\s.,!?;:]$/.test(notes) || !notes ? notes : notes.replace(/\S+$/, '');
  const known = useMemo(() => learn(settled).known, [settled]);
  const [mood, setMood] = useState<Mood>('idle');
  const [listening, setListening] = useState(false);
  const [interim, setInterim] = useState('');
  const [micMsg, setMicMsg] = useState('');
  const [fresh, setFresh] = useState<string[]>([]);
  const rec = useRef<Speech | null>(null);
  const prev = useRef<Set<string>>(new Set(known.keys()));
  const moodTimer = useRef<number | undefined>(undefined);
  const Ctor = speechCtor();
  const notesRef = useRef(notes);
  notesRef.current = notes;

  // The face reacts to each new word it learns.
  useEffect(() => {
    const added = [...known.keys()].filter((k) => !prev.current.has(k));
    prev.current = new Set(known.keys());
    if (!added.length) return;
    setFresh((f) => [...f, ...added.map((k) => known.get(k)!)].slice(-6));
    setMood('learned');
    sound.pop();
    clearTimeout(moodTimer.current);
    moodTimer.current = window.setTimeout(() => setMood(listening ? 'listen' : 'idle'), 650);
  }, [known]);
  useEffect(() => () => { clearTimeout(moodTimer.current); rec.current?.abort(); }, []);

  function talk() {
    if (listening) { rec.current?.stop(); return; }
    if (!Ctor) { setMicMsg('This browser cannot turn speech into text. Typing works, and so does the microphone on your phone keyboard.'); return; }
    if (!navigator.onLine) { setMicMsg('Talking needs internet in most browsers. Typing works offline, and the microphone on your phone keyboard may too.'); return; }
    const r = new Ctor();
    r.continuous = true; r.interimResults = true; r.lang = /^en/i.test(navigator.language) ? navigator.language : 'en-GB';
    r.onresult = (e: any) => {
      let fin = ''; let mid = '';
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const t = e.results[i][0].transcript;
        if (e.results[i].isFinal) fin += t; else mid += t;
      }
      setInterim(mid);
      if (fin.trim()) {
        const cur = notesRef.current;
        const sep = cur && !/[\s\n]$/.test(cur) ? (/[.!?]$/.test(cur.trim()) ? ' ' : '. ') : '';
        setNotes(`${cur}${sep}${fin.trim().replace(/^./, (c) => c.toUpperCase())}.`);
      }
    };
    r.onerror = (e: any) => {
      setMicMsg(e.error === 'not-allowed' ? 'The microphone is blocked. Allow it in the browser settings, or type instead.'
        : e.error === 'network' ? 'Talking needs internet here. Typing works offline.'
        : e.error === 'no-speech' ? 'Kiki heard nothing. Tap Talk and try again.' : 'Talking stopped. Typing still works.');
    };
    r.onend = () => { setListening(false); setInterim(''); setMood('idle'); };
    try { r.start(); rec.current = r; setListening(true); setMood('listen'); setMicMsg(''); sound.tap(); }
    catch { setMicMsg('Talking could not start. Typing still works.'); }
  }

  const n = known.size;
  return (
    <div class="stack teach-board">
      <div class="teach-stage">
        <div class={`teach-face${listening ? ' is-listening' : ''}`}><Kiki mood={mood} /></div>
        <div class="teach-cloud" aria-live="polite">
          {n === 0 ? <span class="quiet">{round ? 'Add what Kiki missed.' : 'Kiki is all ears. Explain it like Kiki has never heard of it.'}</span>
            : fresh.map((w, i) => <span key={`${w}${i}`} class="teach-word">{w}</span>)}
        </div>
      </div>
      <p class="teach-count"><b>{n}</b> {n === 1 ? 'word' : 'words'} learned{n < NEED ? `. Kiki needs about ${NEED} before the quiz.` : '.'}</p>
      <details class="teach-hint"><summary>What the exam asks about</summary><p>{hint}</p></details>
      <label class="small quiet" for="teach-notes">Your explanation</label>
      <textarea id="teach-notes" class="teach-notes" rows={7} value={notes} placeholder="For example: The xylem carries water up from the roots..."
        onInput={(e) => setNotes((e.target as HTMLTextAreaElement).value)} />
      {interim && <p class="teach-interim">{interim}</p>}
      <div class="row">
        <button class={`btn${listening ? ' main' : ''} teach-mic`} aria-pressed={listening} onClick={talk}>
          <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3" fill="currentColor" /><path d="M6 11a6 6 0 0 0 12 0M12 17v4" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round" /></svg>
          {listening ? 'Stop talking' : 'Talk to Kiki'}
        </button>
      </div>
      {micMsg && <p class="small quiet">{micMsg}</p>}
      <div class="nextbar">
        <button class="btn main wide" disabled={n < NEED} onClick={onQuiz}>Quiz Kiki: {total} questions</button>
      </div>
    </div>
  );
}

function Quiz({ qs, lesson, seed, onDone }: { qs: Question[]; lesson: ReturnType<typeof learn>; seed: string; onDone: (r: { q: Question; a: StudentAnswer }[]) => void }) {
  const [i, setI] = useState(0);
  const [stage, setStage] = useState<'think' | 'show'>('think');
  const [done, setDone] = useState<{ q: Question; a: StudentAnswer }[]>([]);
  const q = qs[i];
  const a = useMemo(() => studentAnswers(q, lesson, seed), [q, lesson]);
  const right = a.chosen === q.answer;
  useEffect(() => {
    setStage('think');
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const t = setTimeout(() => { setStage('show'); (right ? sound.pop : sound.thud)(); }, reduce ? 0 : 1300);
    return () => clearTimeout(t);
  }, [i]);
  const mood: Mood = stage === 'think' ? 'think' : right ? 'right' : a.guessed ? 'guess' : 'wrong';
  const rightOpt = q.options.find((o) => o.id === q.answer)!;
  const miss = right ? [] : missing(q, lesson);
  const tie = right ? null : linkTip(q, lesson);
  const next = () => {
    const all = [...done, { q, a }];
    if (i + 1 >= qs.length) onDone(all);
    else { setDone(all); setI(i + 1); }
  };
  return (
    <div class="stack teach-quiz">
      <div class="progress" role="progressbar" aria-valuemin={0} aria-valuemax={qs.length} aria-valuenow={i}><i style={{ width: `${(i / qs.length) * 100}%` }} /></div>
      <div class="teach-asks">
        <Kiki mood={mood} size={88} />
        <div class="bubble"><div class="speech">{stage === 'think' ? 'Hmm. Let me think with what you taught me...' : right ? (a.guessed ? 'I guessed, and it was right! Lucky.' : 'I got it, thanks to you!') : a.guessed ? 'Nothing you said matched, so I guessed.' : 'I used your words, but they led me wrong.'}</div></div>
      </div>
      <p class="small quiet" style={{ margin: 0 }}>Question {i + 1} of {qs.length}</p>
      <div class="stem"><RichText text={q.stem} /></div>
      <div class="options" aria-label="Options">
        {q.options.map((o, k) => {
          const picked = stage === 'show' && o.id === a.chosen;
          const isRight = stage === 'show' && o.id === q.answer;
          return (
            <div key={o.id} class={`opt${isRight ? ' is-right' : ''}${picked && !right ? ' is-wrong' : ''}`}>
              <span class="letter" aria-hidden="true">{LETTERS[k]}</span>
              <span><RichText text={o.text} /></span>
              {picked && <span class="mark">Kiki</span>}
              {isRight && !picked && <span class="mark">Right</span>}
            </div>
          );
        })}
      </div>
      {stage === 'show' && (
        <div class="card teach-why">
          {a.quote ? <p style={{ marginTop: 0 }}>Kiki went with this because you said: <q>{a.quote}</q></p>
            : a.because.length ? <p style={{ marginTop: 0 }}>Kiki matched your words: {a.because.map((w) => <span key={w} class="teach-word">{w}</span>)}</p>
            : <p style={{ marginTop: 0 }}>Kiki had nothing from you to go on.</p>}
          {!right && <p><b>The answer is {rightOpt.text}.</b> {rightOpt.why}</p>}
          {miss.length > 0 && <p class="small" style={{ marginBottom: 0 }}>Teach Kiki about: {miss.map((w) => <span key={w} class="teach-word need">{w}</span>)}</p>}
          {tie && <p class="small" style={{ marginBottom: 0 }}>Kiki knew <span class="teach-word">{tie[1]}</span> but did not tie it to <span class="teach-word">{tie[0]}</span>. Say them together in one clear sentence.</p>}
        </div>
      )}
      <div class="nextbar">
        <button class="btn main wide" disabled={stage !== 'show'} onClick={next}>{i + 1 >= qs.length ? 'See the score' : 'Next question'}</button>
      </div>
    </div>
  );
}

function TeachEnd({ results, lesson, onMore, onLeave }: { results: { q: Question; a: StudentAnswer }[]; lesson: ReturnType<typeof learn>; onMore: () => void; onLeave: () => void }) {
  const score = results.filter((r) => r.a.chosen === r.q.answer).length;
  const lucky = results.filter((r) => r.a.chosen === r.q.answer && r.a.guessed).length;
  const misses = results.filter((r) => r.a.chosen !== r.q.answer);
  useEffect(() => { (score === results.length ? sound.fanfare : sound.done)(); }, []);
  const mood: Mood = score === results.length ? 'right' : score >= results.length / 2 ? 'learned' : 'guess';
  return (
    <div class="stack teach-end">
      {score === results.length && <Confetti />}
      <div class="teach-score">
        <Kiki mood={mood} size={120} />
        <div>
          <p class="kicker" style={{ margin: 0 }}>YOUR SCORE</p>
          <p class="teach-big"><b>{score}</b> of {results.length}</p>
          {lucky > 0 && <p class="small quiet" style={{ margin: 0 }}>{lucky === 1 ? 'One was a lucky guess.' : `${lucky} were lucky guesses.`}</p>}
        </div>
      </div>
      <p>{score === results.length ? 'Kiki aced it. You explained it well enough for someone who knew nothing.' : misses.length ? 'Kiki can only know what you say. Here is what would have helped.' : ''}</p>
      {misses.map(({ q }) => {
        const w = missing(q, lesson);
        const tie = linkTip(q, lesson);
        return (
          <div key={q.id} class="card">
            <b><RichText text={q.stem} /></b>
            <div>{q.options.find((o) => o.id === q.answer)!.text}</div>
            {w.length > 0 && <div class="small" style={{ marginTop: '6px' }}>Teach: {w.map((x) => <span key={x} class="teach-word need">{x}</span>)}</div>}
            {tie && <div class="small" style={{ marginTop: '6px' }}>Link: <span class="teach-word">{tie[0]}</span> and <span class="teach-word">{tie[1]}</span> in one sentence</div>}
          </div>
        );
      })}
      <div class="nextbar stack">
        {misses.length > 0 && <button class="btn main wide" onClick={onMore}>Teach Kiki more</button>}
        <button class={`btn wide${misses.length ? '' : ' main'}`} onClick={onLeave}>Pick another topic</button>
        <button class="btn quietbtn wide" onClick={() => go('play')}>Done</button>
      </div>
    </div>
  );
}
