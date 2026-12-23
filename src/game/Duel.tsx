// Duel: ten mixed questions against one of the rivals. They answer too, and they get smarter every week.
// Her answers count as study, like everywhere else.
import { useMemo, useState } from 'preact/hooks';
import { plainText } from '../core/markup';
import { shuffle } from '../core/random';
import { level, rivalAnswers, type Rival } from '../core/rivals';
import { practice, rivals, topicByCode } from '../data/content';
import { newId } from '../data/repo';
import { makeAttempt } from '../app/actions';
import { go, startedOn, useStore } from '../app/store';
import { line } from '../ui/Cast';
import { PeepImg } from '../ui/Peep';
import { QuestionView } from '../ui/QuestionView';
import { sound } from '../ui/sound';
import { Confetti } from '../ui/Confetti';
import { GameShell } from './common';

export function RivalCard({ r, onPick }: { r: Rival; onPick?: () => void }) {
  const store = useStore();
  const lv = level(r, startedOn(store.attempts, store.today), store.today);
  return (
    <button class="card tapcard rivalcard" onClick={onPick}>
      <PeepImg look={r.look} alt={r.name} class="face small" />
      <span class="rival-text"><b>{r.name}</b><span class="small quiet" style={{ display: 'block' }}>{r.about}</span></span>
      <span class="level" aria-label={`Level ${lv}`}><small>Level</small>{lv}</span>
    </button>
  );
}

export function Duel() {
  const store = useStore();
  const [rival, setRival] = useState<Rival | null>(null);
  const [duelId, setDuelId] = useState(newId());
  const [i, setI] = useState(0);
  const [mine, setMine] = useState<boolean[]>([]);
  const [theirs, setTheirs] = useState<boolean[]>([]);
  const [shown, setShown] = useState(false);
  const since = startedOn(store.attempts, store.today);
  const qs = useMemo(() => {
    const bySubject = ['english', 'biology', 'chemistry', 'physics'].map((s) => shuffle(practice.filter((q) => q.subject === s), `${duelId}|${s}`));
    const out = [];
    for (let k = 0; out.length < 10 && k < 10; k++) for (const list of bySubject) if (list[k] && out.length < 10) out.push(list[k]);
    return shuffle(out, duelId);
  }, [duelId]);

  if (!rival) {
    return (
      <GameShell title="Duel">
        <h1>Pick a rival</h1>
        <p>Ten mixed questions each. They have been studying too, and they get a little smarter every week.</p>
        <div class="stack stagger">{rivals.map((r) => <RivalCard key={r.id} r={r} onPick={() => { setRival(r); sound.whoosh(); }} />)}</div>
      </GameShell>
    );
  }

  const me = mine.filter(Boolean).length;
  const them = theirs.filter(Boolean).length;

  if (i >= qs.length) {
    const won = me > them;
    const draw = me === them;
    const lostTopics = qs.filter((_, k) => !mine[k]).map((q) => topicByCode.get(q.topic)?.title ?? q.topic);
    return (
      <GameShell title="Duel">
        {won && <Confetti />}
        <div class="duel-score">
          <div><span class="kicker">You</span><div class="score-big">{me}</div></div>
          <div class="vs">vs</div>
          <div><span class="kicker">{rival.name}</span><div class="score-big">{them}</div></div>
        </div>
        <div class="bubble-row" style={{ justifyContent: 'center' }}>
          <PeepImg look={rival.look} alt={rival.name} />
          <div class="bubble"><div class="speech">{line(won ? 'rivalWin' : draw ? 'rivalDraw' : 'rivalLose', duelId, { topic: lostTopics[0] ?? 'that' })}</div></div>
        </div>
        <button class="btn main" onClick={() => go('play')}>Done</button>
        <button class="btn quietbtn wide" onClick={() => { setDuelId(newId()); setI(0); setMine([]); setTheirs([]); }}>Rematch</button>
      </GameShell>
    );
  }

  const q = qs[i];
  return (
    <GameShell title={`Duel with ${rival.name}`} loud={q.subject} quiet>
      <div class="duel-bar" aria-label={`You ${me}, ${rival.name} ${them}`}>
        <span>You <b>{me}</b></span>
        <span class="small quiet">{i + 1} of {qs.length}</span>
        <span>{rival.name} <b>{them}</b></span>
      </div>
      <QuestionView key={`${duelId}-${i}`} q={q} seed={duelId} humour={store.settings.humour} compact
        onAnswered={async (a) => {
          await store.record(makeAttempt(q, a, { day: store.today, source: 'game', sessionId: `duel-${rival.id}-${duelId}` }));
          setMine((m) => [...m, a.correct]);
          setTheirs((t) => [...t, rivalAnswers(rival, q.id, q.subject, duelId, since, store.today)]);
          setShown(true);
        }}
        onNext={() => { setShown(false); setI(i + 1); if (i + 1 >= qs.length) (me > them ? sound.fanfare : sound.done)(); }}
      />
      {shown && <p class="small center" style={{ marginTop: '10px' }} role="status">{rival.name} {theirs[i] ? 'got this one right.' : `missed this one: ${plainText(q.options.find((o) => o.id !== q.answer)!.text)}.`}</p>}
    </GameShell>
  );
}
