// Which Formula? A short problem and four formulas. Pick one. No calculating (docs/05).
import { useEffect, useState } from 'preact/hooks';
import { shuffle } from '../core/random';
import { formulaQuestions } from '../data/content';
import { QuestionView } from '../ui/QuestionView';
import { makeAttempt } from '../app/actions';
import { now, useStore } from '../app/store';
import { GameEnd, GameShell, TimedChoice, type Missed } from './common';
import { plainText } from '../core/markup';

export function WhichFormula() {
  const store = useStore();
  const [timed, setTimed] = useState<boolean | null>(null);
  const [round, setRound] = useState(0);
  const [items, setItems] = useState<string[]>([]);
  const [i, setI] = useState(0);
  const [missed, setMissed] = useState<Missed[]>([]);
  const [endAt, setEndAt] = useState(0);
  const [clock, setClock] = useState(now());
  useEffect(() => { const t = setInterval(() => setClock(now()), 500); return () => clearInterval(t); }, []);

  function begin(t: boolean) {
    setItems(shuffle(formulaQuestions.map((q) => q.id), `${now()}|${round}`).slice(0, 10));
    setI(0); setMissed([]); setTimed(t); setEndAt(now() + 120000);
  }

  if (!formulaQuestions.length) return <GameShell title="Which Formula?"><p>No checked items yet.</p></GameShell>;
  if (timed === null) return <GameShell title="Which Formula?"><h1>Which Formula?</h1><TimedChoice seconds={120} label="Ten problems, mixed across topics. Pick the formula you would use. No calculating." onPick={begin} /></GameShell>;

  const out = timed && clock >= endAt;
  if (i >= items.length || out) {
    return <GameShell title="Which Formula?"><GameEnd headline={out ? `Time. ${i} of ${items.length} done.` : 'Ten done.'} missed={missed} again={() => { setRound(round + 1); setTimed(null); }} /></GameShell>;
  }
  const q = formulaQuestions.find((x) => x.id === items[i])!;
  return (
    <GameShell title="Which Formula?" loud={q.subject} quiet>
      <div class="spread small quiet"><span>{i + 1} of {items.length}</span>{timed && <span>{Math.max(0, Math.ceil((endAt - clock) / 1000))} s</span>}</div>
      <QuestionView key={`${round}-${i}`} q={q} seed={`wf${round}`} humour={store.settings.humour} compact
        onAnswered={async (a) => {
          await store.record(makeAttempt(q, a, { day: store.today, source: 'game' }));
          if (!a.correct) { const r = q.options.find((o) => o.id === q.answer)!; setMissed((m) => [...m, { text: plainText(q.stem), answer: plainText(r.text), why: plainText(r.why) }]); }
        }}
        onNext={() => setI(i + 1)} />
    </GameShell>
  );
}
