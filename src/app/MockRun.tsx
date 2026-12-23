// Sitting a mock. The timer runs on real time; closing the tab does not pause or lose it.
// Everything is saved after every key press. No explanations until the end.
import { useEffect, useRef, useState } from 'preact/hooks';
import { answer, formatClock, goTo, keyAction, timeLeft, type MockState } from '../core/mock';
import { SUBJECTS, SUBJECT_NAMES, type Question } from '../core/types';
import { getMock, saveMock } from '../data/repo';
import { passageById } from '../data/content';
import { Calculator } from '../ui/Calculator';
import { RichText } from '../ui/RichText';
import { PRACTICE_RUN, questionsFor, recordMock } from './Hall';
import { go, now, useStore } from './store';

const LETTERS = ['A', 'B', 'C', 'D'];

/** The passage a question belongs to, with its own gap picked out for a cloze question. */
export function PassageBox({ id, blank }: { id: string; blank?: number }) {
  const p = passageById.get(id);
  const [open, setOpen] = useState(true);
  if (!p) return null;
  return (
    <section class="passage" aria-label={p.title}>
      <div class="spread">
        <b>{p.kind === 'cloze' ? 'Cloze passage' : 'Passage'}: {p.title}</b>
        <button class="btn quietbtn" onClick={() => setOpen(!open)} aria-expanded={open}>{open ? 'Hide' : 'Show'}</button>
      </div>
      {open && (
        <div class="passage-text">
          {p.text.split(/\n\s*\n/).map((para, k) => (
            <p key={k}>{para.split(/(\[\d+\])/).map((bit, i) => {
              const m = /^\[(\d+)\]$/.exec(bit);
              if (!m) return bit;
              const here = Number(m[1]) === blank;
              return <span key={i} class={`gap${here ? ' here' : ''}`} aria-label={`gap ${m[1]}${here ? ', this question' : ''}`}>{m[1]}</span>;
            })}</p>
          ))}
        </div>
      )}
    </section>
  );
}

export function MockRun({ id }: { id: string }) {
  const store = useStore();
  const [m, setM] = useState<MockState | null>(null);
  const [qs, setQs] = useState<Map<string, Question>>(new Map());
  const [clock, setClock] = useState(now());
  const [confirm, setConfirm] = useState(false);
  const [calc, setCalc] = useState(false);
  const [grid, setGrid] = useState(false);
  const ref = useRef<MockState | null>(null);
  ref.current = m;

  useEffect(() => {
    getMock(id).then(async (x) => {
      if (!x) return;
      if (x.status === 'submitted') { go(`hall/result/${x.id}`); return; }
      setQs(await questionsFor(x.mockId));
      setM(x);
    });
    const t = setInterval(() => setClock(now()), 1000);
    return () => clearInterval(t);
  }, [id]);

  async function update(next: MockState) {
    setM(next);
    await saveMock(next);
  }

  async function submit() {
    const cur = ref.current;
    if (!cur || cur.status === 'submitted') return;
    const done: MockState = { ...cur, status: 'submitted', submittedAt: now() };
    await saveMock(done);
    await recordMock(done, qs, store.today, cur.mockId === PRACTICE_RUN ? 'hall-practice' : 'mock');
    await store.reload();
    go(`hall/result/${done.id}`);
  }

  // Time up: submit what is there.
  useEffect(() => { if (m && m.status === 'running' && timeLeft(m, clock) <= 0) void submit(); }, [clock, m]);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      const cur = ref.current;
      if (!cur || e.metaKey || e.ctrlKey || e.altKey) return;
      if ((e.target as HTMLElement)?.tagName === 'INPUT' || (e.target as HTMLElement)?.tagName === 'TEXTAREA') return;
      const act = keyAction(e.key);
      if (!act) return;
      e.preventDefault();
      if (confirmRef.current) {
        if (act.kind === 'confirm') void submit();
        if (act.kind === 'return') setConfirm(false);
        return;
      }
      const qid = cur.questionIds[cur.current];
      const q = qs.get(qid);
      if (act.kind === 'answer' && q && act.index < q.options.length) void update(answer(cur, qid, q.options[act.index].id));
      if (act.kind === 'next') void update(goTo(cur, cur.current + 1));
      if (act.kind === 'prev') void update(goTo(cur, cur.current - 1));
      if (act.kind === 'submit') setConfirm(true);
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [qs]);
  const confirmRef = useRef(false);
  confirmRef.current = confirm;

  if (!m) return <div class="hall"><main class="screen"><p>Loading.</p></main></div>;
  const qid = m.questionIds[m.current];
  const q = qs.get(qid);
  const left = timeLeft(m, clock);
  const unanswered = m.questionIds.filter((x) => !m.answers[x]).length;
  const subjectOf = (x: string) => qs.get(x)?.subject;
  const firstOf = (s: string) => m.questionIds.findIndex((x) => subjectOf(x) === s);
  const presentSubjects = SUBJECTS.filter((s) => firstOf(s) >= 0);

  return (
    <div class="hall">
      <main class="screen bare" data-quiet>
        <div class="hallbar">
          <b>{m.label}</b>
          <span class="timer" aria-label="Time left">{formatClock(left)}</span>
          <button class="btn" onClick={() => setCalc(!calc)}>Calculator</button>
        </div>
        <div class="row wrap" role="group" aria-label="Subjects" style={{ gap: '6px' }}>
          {presentSubjects.map((s) => <button key={s} class="chip" style={{ borderWidth: '1px', borderRadius: '6px' }} aria-pressed={q?.subject === s} onClick={() => update(goTo(m, firstOf(s)))}>{SUBJECT_NAMES[s]}</button>)}
          <button class="btn quietbtn" onClick={() => setGrid(!grid)}>{grid ? 'Hide numbers' : 'All numbers'}</button>
        </div>
        {grid && (
          <div class="grid" role="group" aria-label="Question numbers">
            {m.questionIds.map((x, i) => <button key={x} class={`${m.answers[x] ? 'done' : ''}${i === m.current ? ' here' : ''}`} onClick={() => { void update(goTo(m, i)); setGrid(false); }} aria-label={`Question ${i + 1}${m.answers[x] ? ', answered' : ''}`}>{i + 1}</button>)}
          </div>
        )}
        <p class="qcount">Question {m.current + 1} of {m.questionIds.length}{q ? `. ${SUBJECT_NAMES[q.subject]}` : ''}</p>
        {q && (
          <>
            {q.passage && <PassageBox key={q.passage} id={q.passage} blank={q.blank} />}
            <p class="stem"><RichText text={q.stem} /></p>
            <div class="options" role="radiogroup" aria-label="Options">
              {q.options.map((o, i) => (
                <button key={o.id} class="opt" role="radio" aria-checked={m.answers[qid] === o.id} aria-pressed={m.answers[qid] === o.id} onClick={() => update(answer(m, qid, o.id))}>
                  <span class="letter" aria-hidden="true">{LETTERS[i]}</span><span><RichText text={o.text} /></span>
                </button>
              ))}
            </div>
          </>
        )}
        <div class="spread" style={{ marginTop: '18px' }}>
          <button class="btn" onClick={() => update(goTo(m, m.current - 1))} disabled={m.current === 0}>Previous (P)</button>
          <button class="btn" onClick={() => update(goTo(m, m.current + 1))} disabled={m.current === m.questionIds.length - 1}>Next (N)</button>
        </div>
        <button class="btn main" style={{ marginTop: '14px', width: '100%' }} onClick={() => setConfirm(true)}>Submit (S)</button>
        <p class="keyhelp">A, B, C, D answer. N next, P previous, S submit, then Y to confirm or R to go back.</p>
      </main>
      {calc && <Calculator onClose={() => setCalc(false)} />}
      {confirm && (
        <div class="dialog-back">
          <div class="dialog" role="alertdialog" aria-label="Submit">
            <h2 style={{ marginTop: 0, fontFamily: 'inherit' }}>Submit now?</h2>
            <p>{unanswered ? `${unanswered} not answered. A blank scores nothing, and a guess might.` : 'Every question has an answer.'}</p>
            <div class="row">
              <button class="btn" onClick={() => setConfirm(false)}>Go back (R)</button>
              <button class="btn main" onClick={submit}>Yes, submit (Y)</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
