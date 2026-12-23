// Village People, the Friday boss: they took every mark she lost this week. Each right answer takes one back.
// They cannot beat her. They can only take longer (docs/05).
import { useMemo, useState } from 'preact/hooks';
import { daysBetween } from '../core/dates';
import { questionById } from '../data/content';
import { CastFace, line } from '../ui/Cast';
import { QuestionView } from '../ui/QuestionView';
import { makeAttempt } from '../app/actions';
import { sound } from '../ui/sound';
import { useStore } from '../app/store';
import { GameEnd, GameShell, type Missed } from './common';

export function VillagePeople() {
  const store = useStore();
  const [round, setRound] = useState(0);
  const missedThisWeek = useMemo(() => {
    const ids: string[] = [];
    for (const a of [...store.attempts].sort((x, y) => y.at - x.at)) {
      if (!a.correct && a.kind === 'first' && daysBetween(a.day, store.today) < 7 && questionById.has(a.questionId) && !ids.includes(a.questionId)) ids.push(a.questionId);
    }
    return ids.slice(0, 12);
  }, [round]);
  const [queue, setQueue] = useState<string[]>(missedThisWeek);
  const [back, setBack] = useState(0);
  const [missed, setMissed] = useState<Missed[]>([]);
  const [key, setKey] = useState(0);
  const [started, setStarted] = useState(false);
  const [last, setLast] = useState<boolean | null>(null);
  const total = missedThisWeek.length;

  if (!total) {
    return (
      <GameShell title="Village People">
        <div class="vp"><CastFace id="village" /><CastFace id="village2" /></div>
        <h1 class="center">Nothing to collect</h1>
        <p class="center">No missed questions in the last seven days. Village People have nothing of yours this week.</p>
      </GameShell>
    );
  }

  if (!started) {
    return (
      <GameShell title="Village People">
        <div class="vp"><CastFace id="village" /><CastFace id="village2" /></div>
        <p class="speech center" style={{ marginTop: '12px' }}>{line('villageStart', store.today, { n: total })}</p>
        <p class="center quiet">Each right answer takes a mark back. A wrong one comes round again. No timer.</p>
        <button class="btn main" onClick={() => setStarted(true)}>Collect them</button>
      </GameShell>
    );
  }

  if (!queue.length) {
    return (
      <GameShell title="Village People">
        <GameEnd headline={line('villageHome', store.today)} missed={missed} again={() => { setRound(round + 1); setQueue(missedThisWeek); setBack(0); setMissed([]); setStarted(false); }} />
      </GameShell>
    );
  }

  const q = questionById.get(queue[0])!;
  return (
    <GameShell title="Village People" loud={q.subject} quiet>
      <p class="small quiet">Marks back: {back} of {total}</p>
      <QuestionView
        key={key}
        q={q}
        seed={`vp${key}`}
        humour={store.settings.humour}
        compact
        onAnswered={async (a) => {
          setLast(a.correct);
          await store.record(makeAttempt(q, a, { day: store.today, source: 'game' }));
          if (!a.correct) {
            const right = q.options.find((o) => o.id === q.answer)!;
            setMissed((m) => (m.some((x) => x.text === q.stem) ? m : [...m, { text: q.stem.replace(/[\^~*]/g, ''), answer: `It is ${right.text.replace(/[\^~*]/g, '')}.`, why: right.why.replace(/[\^~*]/g, '') }]));
          }
        }}
        onNext={() => {
          const [head, ...rest] = queue;
          if (last) { setBack(back + 1); setQueue(rest); sound.coin(); } else setQueue([...rest, head]);
          setLast(null);
          setKey(key + 1);
        }}
        nextLabel={last ? 'One goes home' : 'Next'}
      />
    </GameShell>
  );
}
