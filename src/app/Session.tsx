// A session: warm-up, topic, mix, then a clear end (docs/03, docs/06).
// Each answer is saved before the explanation is shown. Leaving halfway loses nothing.
import { useEffect, useMemo, useState } from 'preact/hooks';
import { fadeLevel } from '../core/fading';
import { skillStates } from '../core/ladder';
import { summarise, withRetry } from '../core/session';
import { allStatuses } from '../core/status';
import { prettyDay } from '../core/dates';
import { SUBJECT_NAMES } from '../core/types';
import { questionById, topicByCode, topics } from '../data/content';
import type { SavedSession } from '../data/db';
import { addReport, getKV, getSession, newId, saveSession, setKV } from '../data/repo';
import { Ritual } from '../ui/Ritual';
import { Cheer, cheerAt } from '../ui/Cheer';
import { CastSays, line } from '../ui/Cast';
import { Confetti } from '../ui/Confetti';
import { IconClose } from '../ui/icons';
import { QuestionView } from '../ui/QuestionView';
import { CountUp } from '../ui/CountUp';
import { sound } from '../ui/sound';
import { makeAttempt, startSession } from './actions';
import { go, now, useStore } from './store';

export function Session({ id }: { id: string }) {
  const store = useStore();
  const [s, setS] = useState<SavedSession | null | undefined>(undefined);
  const [intro, setIntro] = useState<string | null>(null);
  const [ritual, setRitual] = useState(false);
  const [before] = useState(() => allStatuses(store.attempts, topics.map((t) => t.code)));
  const [earlier] = useState(() => store.attempts);

  useEffect(() => {
    getSession(id).then((x) => {
      setS(x ?? null);
      if (!x) return;
      if (x.position === 0 && x.kind === 'session' && store.settings.ritual) getKV('ritualDay', '').then((d) => setRitual(d !== store.today));
      // Coming back after a long gap mid-session: Five Minutes says hello.
      if (x.position > 0 && x.status === 'running' && now() - x.updatedAt > 30 * 60000 && store.settings.humour === 'full') setIntro('fiveMinutes');
    });
  }, [id]);

  if (s === undefined) return <main class="screen bare" />;
  if (s === null) return <main class="screen bare"><p>That session is not here.</p><a class="btn main" href="#/today">Back to Today</a></main>;

  const done = s.position >= s.items.length || s.status === 'done';
  if (done) return <SessionEnd s={s} before={before} earlier={earlier} />;

  if (ritual) {
    return (
      <main class="screen bare">
        <Ritual seed={s.id} onDone={() => { setRitual(false); void setKV('ritualDay', store.today); }} />
      </main>
    );
  }

  if (intro) {
    return (
      <main class="screen bare">
        <CastSays id="fiveminutes" text={line(intro, s.id)} />
        <p>{s.position} of {s.items.length} done. Everything you answered is saved.</p>
        <button class="btn main" onClick={() => setIntro(null)}>Carry on</button>
      </main>
    );
  }

  const item = s.items[s.position];
  const q = questionById.get(item.questionId);
  const isCalc = !!q?.calc;
  const fade = q && isCalc ? fadeLevel(store.attempts, q.skill) : 2;

  async function next() {
    const updated = { ...s!, position: s!.position + 1 };
    if (updated.position >= updated.items.length) updated.status = 'done';
    await saveSession(updated);
    setS(updated);
  }

  if (!q) {
    // A question removed from the app since this session was built: skip it quietly.
    void next();
    return <main class="screen bare" />;
  }

  const total = s.items.length;
  const cheer = cheerAt(s.position, total, s.cheers ?? []);
  if (cheer) {
    return (
      <main class="screen bare" style={{ ['--loud' as string]: `var(--${q.subject})` }}>
        <div class="qtop">
          <button class="quit" aria-label="Stop for now" onClick={() => go('today')}><IconClose /></button>
          <div class="progress" role="progressbar" aria-valuemin={0} aria-valuemax={total} aria-valuenow={s.position}><i style={{ width: `${(s.position / total) * 100}%` }} /></div>
        </div>
        <Cheer kind={cheer} seed={s.id} position={s.position} total={total} onDone={async () => {
          const updated = { ...s, cheers: [...(s.cheers ?? []), cheer, ...(cheer === 'sixty' ? ['quarter' as const] : [])] };
          await saveSession(updated);
          setS(updated);
        }} />
      </main>
    );
  }
  return (
    <main class="screen bare" data-quiet style={{ ['--loud' as string]: `var(--${q.subject})` }}>
      <div class="qtop">
        <button class="quit" aria-label="Stop for now" onClick={() => go('today')}><IconClose /></button>
        <div class="progress" role="progressbar" aria-valuemin={0} aria-valuemax={total} aria-valuenow={s.position}><i style={{ width: `${(s.position / total) * 100}%` }} /></div>
      </div>
      <p class="small quiet" style={{ margin: '0 0 6px' }}>{SUBJECT_NAMES[q.subject]}{item.part === 'retry' ? '. One more go' : ''}</p>
      <QuestionView
        key={`${s.id}-${s.position}`}
        q={q}
        seed={s.id}
        recallFirst={item.recallFirst}
        askSure={item.askSure}
        fade={fade as 0 | 1 | 2}
        humour={store.settings.humour}
        onAnswered={async (a) => {
          await store.record(makeAttempt(q, a, { day: store.today, source: s.kind === 'lookaround' ? 'lookaround' : 'session', kind: item.part === 'retry' ? 'retry' : 'first', sessionId: s.id }));
          if (!a.correct && item.part !== 'retry' && s.kind !== 'lookaround') {
            const updated = { ...s, items: withRetry(s.items, q.id) };
            await saveSession(updated);
            setS(updated);
          }
        }}
        onNext={next}
        onReport={(chosen) => addReport({ id: newId(), questionId: q.id, chosen, at: now() })}
        nextLabel={s.position + 1 >= s.items.length ? 'Finish' : 'Next'}
      />
    </main>
  );
}

function SessionEnd({ s, before, earlier }: { s: SavedSession; before: Map<string, string>; earlier: ReturnType<typeof useStore>['attempts'] }) {
  const store = useStore();
  const mine = store.attempts.filter((a) => a.sessionId === s.id);
  const states = useMemo(() => skillStates(store.attempts, store.settings.examDay), [store.attempts]);
  const sum = summarise(mine, earlier.filter((a) => a.sessionId !== s.id), states, store.today);
  const after = allStatuses(store.attempts, topics.map((t) => t.code));
  const newlySolid = [...after.entries()].filter(([code, st]) => st === 'solid' && before.get(code) !== 'solid').map(([code]) => topicByCode.get(code)!.title);

  useEffect(() => { if (s.status !== 'done') void saveSession({ ...s, status: 'done' }); (newlySolid.length ? sound.fanfare : sound.done)(); }, []);

  if (s.kind === 'lookaround') {
    return (
      <main class="screen bare">
        <h1>That was the look around</h1>
        <p>Thank you. Everything you missed is now on your list, and comes back over the next few days.</p>
        <button class="btn main" onClick={async () => { await store.saveSettings({ lookAroundDone: true }); go(store.settings.peep ? 'today' : 'peep'); }}>Next</button>
      </main>
    );
  }

  return (
    <main class="screen bare">
      {newlySolid.length > 0 && <Confetti />}
      <h1>Done</h1>
      {newlySolid.map((t) => <p key={t} class="title" style={{ fontSize: '1.4rem' }}>{line('solid', `${s.id}|${t}`, { topic: t })}</p>)}
      <p><b class="donecount"><CountUp to={sum.answered} /></b> answered.{sum.regained > 0 ? ` ${sum.regained === 1 ? 'One' : sum.regained} you missed before, right today.` : ''}</p>
      {sum.comingBack.length > 0 && (
        <p class="quiet">Coming back: {sum.comingBack.map(([d, n]) => `${n} ${prettyDay(d, store.today)}`).join(', ')}.</p>
      )}
      {store.settings.humour === 'full' && <CastSays id="bisi" text={line('sessionEnd', s.id)} />}
      <button class="btn main" style={{ marginTop: '10px' }} onClick={() => go('today')}>Done</button>
      <button class="btn quietbtn wide" onClick={async () => go(`session/${await startSession(store, null)}`)}>Another one</button>
    </main>
  );
}
