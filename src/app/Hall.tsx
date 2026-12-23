// Hall: mock exams with JAMB's timing and keys. Deliberately plain: no cast, no colour (docs/04).
import { useEffect, useState } from 'preact/hooks';
import { FULL, HALF, assemble, decodeResult, stateFromShared, subjectBlueprint, type Blueprint, type MockState } from '../core/mock';
import { SUBJECTS, SUBJECT_NAMES, type Question } from '../core/types';
import { loadMock, mockIds, mockTitle, practice, questionById } from '../data/content';
import { shuffle } from '../core/random';
import { allMocks, markImported, newId, saveAttempts, saveMock } from '../data/repo';
import { Tabs } from '../ui/Tabs';
import { makeAttempt } from './actions';
import { go, now, useStore } from './store';

export const PRACTICE_RUN = 'practice-run';
/** A paper drawn fresh each time from the checked practice questions. */
export const BANK = 'bank';

/** Questions for a mock id. The practice run uses checked practice questions, never a mock bank. */
export async function questionsFor(mockId: string): Promise<Map<string, Question>> {
  if (mockId === PRACTICE_RUN || mockId === BANK) return questionById;
  return new Map((await loadMock(mockId)).map((q) => [q.id, q]));
}

/** Mock answers feed the review ladder once, with ids tied to the mock, so pasting twice adds nothing. */
export async function recordMock(m: MockState, qs: Map<string, Question>, day: string, source: 'mock' | 'import' | 'hall-practice') {
  const list = m.questionIds.flatMap((qid) => {
    const q = qs.get(qid);
    const a = m.answers[qid];
    if (!q || !a) return [];
    return [makeAttempt(q, { chosen: a, correct: a === q.answer, sure: null }, { day, source, mockId: m.id, id: `${m.id}:${qid}` })];
  });
  return saveAttempts(list);
}

export function Hall() {
  const store = useStore();
  const [past, setPast] = useState<MockState[]>([]);
  const [available, setAvailable] = useState<Record<string, number>>({});
  const [titles, setTitles] = useState<Record<string, string>>({});
  const [paste, setPaste] = useState('');
  const [msg, setMsg] = useState('');
  useEffect(() => {
    allMocks().then((l) => setPast(l.filter((m) => m.status === 'submitted').reverse()));
    Promise.all(mockIds.map(async (id) => [id, (await loadMock(id)).length, await mockTitle(id)] as const)).then((rows) => {
      setAvailable(Object.fromEntries(rows.map(([id, n]) => [id, n])));
      setTitles(Object.fromEntries(rows.map(([id, , t]) => [id, t])));
    });
  }, []);

  const [worry, setWorry] = useState<null | (() => void)>(null);
  const [worryText, setWorryText] = useState('');

  /** Before a real mock: an optional two minutes to write down worries. Nothing is saved. */
  function startWithWorries(mockId: string, bp: Blueprint) {
    setWorryText('');
    setWorry(() => () => void start(mockId, bp));
  }

  async function start(mockId: string, bp: Blueprint, untimed = false) {
    const seed = newId();
    // A bank paper is shuffled first, so it takes a fresh spread each time. A numbered mock keeps its file's order.
    const qs = mockId === PRACTICE_RUN ? practice : mockId === BANK ? shuffle(practice, seed) : await loadMock(mockId);
    const ids = mockId === PRACTICE_RUN ? practiceRunIds() : assemble(qs, bp, seed);
    if (!ids || !ids.length) { setMsg('Not enough questions for that yet.'); return; }
    const m: MockState = {
      id: newId(), mockId, kind: mockId === PRACTICE_RUN ? 'keys' : bp.kind, label: mockId === PRACTICE_RUN ? 'Practice run: learn the keys' : bp.label,
      questionIds: ids, answers: {}, history: {}, visited: [ids[0]], current: 0, startedAt: now(), durationMs: (mockId === PRACTICE_RUN ? 15 : bp.minutes) * 60000,
      untimed, submittedAt: null, status: 'running',
    };
    await saveMock(m);
    go(`hall/run/${m.id}`);
  }

  async function importPasted() {
    const r = decodeResult(paste);
    if (!r) { setMsg('That does not look like a copied Re:Fun result. Paste the whole message.'); return; }
    if (!(await markImported(r.id))) { setMsg('That result is already on this phone. Nothing changed.'); return; }
    const m = stateFromShared(r);
    await saveMock(m);
    const qs = await questionsFor(m.mockId);
    await recordMock(m, qs, store.today, 'import');
    await store.reload();
    go(`hall/result/${m.id}`);
  }

  const mocksReady = mockIds.filter((id) => (available[id] ?? 0) >= 180);
  const bankReady = SUBJECTS.every((x) => practice.filter((q) => q.subject === x).length >= (FULL.counts[x] ?? 0));
  return (
    <div class="hall">
      <main class="screen">
        <h1 class="hall-title">Hall</h1>
        <p class="hall-lead">Sit a mock the way the real exam runs: 180 questions in 120 minutes. Use of English has 60, then Biology, Chemistry and Physics have 40 each.</p>
        <p class="hall-keys"><b>Keys:</b> A to D answer, N next, P previous, S submit, then Y to confirm or R to go back.</p>

        <h2 class="hall-h">Mock papers</h2>
        {mocksReady.length === 0 && <p class="hall-card">The mock papers are still loading.</p>}
        {mocksReady.map((id) => (
          <div key={id} class="hall-card stack">
            <div class="spread"><b class="hall-name">{titles[id] ?? id}</b><span class="hall-tag">New questions</span></div>
            <p class="hall-note">Questions you have not seen in practice. The 10 questions on the set novel are replaced by 10 more grammar questions until someone who has read the book writes them.</p>
            <button class="btn main" onClick={() => startWithWorries(id, FULL)}>{FULL.label}</button>
            <div class="row wrap">
              <button class="btn" onClick={() => startWithWorries(id, HALF)}>{HALF.label}</button>
              {SUBJECTS.map((s) => <button key={s} class="btn" onClick={() => start(id, subjectBlueprint(s))}>{SUBJECT_NAMES[s]} only</button>)}
            </div>
          </div>
        ))}
        {bankReady && (
          <div class="hall-card stack">
            <div class="spread"><b class="hall-name">Mixed paper</b><span class="hall-tag">Different every time</span></div>
            <p class="hall-note">Drawn from the practice questions, so you may have seen some of them before.</p>
            <button class="btn main" onClick={() => startWithWorries(BANK, FULL)}>{FULL.label}</button>
            <div class="row wrap">
              <button class="btn" onClick={() => startWithWorries(BANK, HALF)}>{HALF.label}</button>
              {SUBJECTS.map((s) => <button key={s} class="btn" onClick={() => start(BANK, subjectBlueprint(s))}>{SUBJECT_NAMES[s]} only</button>)}
            </div>
          </div>
        )}

        <h2 class="hall-h">Learn the keys</h2>
        <p>A short run with 20 practice questions on the same screen, with the same timer, grid and keys.</p>
        <button class="btn" onClick={() => start(PRACTICE_RUN, FULL)} disabled={practice.length < 4}>Start a practice run, 15 minutes</button>

        <h2 class="hall-h">Did a mock on another device?</h2>
        <p>Paste the copied result here. Each result counts once, even if you paste it twice.</p>
        <textarea class="input" rows={3} value={paste} onInput={(e) => setPaste((e.target as HTMLTextAreaElement).value)} aria-label="Pasted result" />
        <button class="btn" style={{ marginTop: '8px' }} onClick={importPasted} disabled={!paste.trim()}>Paste a result</button>
        {msg && <p role="status"><b>{msg}</b></p>}

        {past.length > 0 && (
          <>
            <h2 class="hall-h">Your results</h2>
            {past.map((m) => <a key={m.id} class="hall-card tapcard" style={{ textDecoration: 'none', display: 'block' }} href={`#/hall/result/${m.id}`}><b>{m.label}</b><div class="hall-note">{new Date(m.startedAt).toLocaleDateString('en-GB')}</div></a>)}
          </>
        )}
      </main>
      {worry && (
        <div class="dialog-back">
          <div class="dialog" role="dialog" aria-label="Before you start">
            <h2 class="hall-h" style={{ marginTop: 0 }}>Before you start</h2>
            <p>Nervous? That is your body getting ready. If it helps, write down every worry for two minutes. Nothing here is saved.</p>
            <textarea class="input" rows={5} value={worryText} onInput={(e) => setWorryText((e.target as HTMLTextAreaElement).value)} aria-label="Worries, not saved" />
            <div class="row" style={{ marginTop: '10px' }}>
              <button class="btn" onClick={() => { const go = worry; setWorry(null); setWorryText(''); go(); }}>Skip</button>
              <button class="btn main" onClick={() => { const go = worry; setWorry(null); setWorryText(''); go(); }}>Done, start</button>
            </div>
          </div>
        </div>
      )}
      <Tabs here="hall" />
    </div>
  );
}

function practiceRunIds(): string[] {
  const out: string[] = [];
  for (const s of SUBJECTS) out.push(...practice.filter((q) => q.subject === s).slice(0, 5).map((q) => q.id));
  return out;
}

