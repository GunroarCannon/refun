// Two Doors: one item at a time, left door or right door. Thirty seconds, or untimed (docs/05).
import { useEffect, useRef, useState } from 'preact/hooks';
import { shuffle } from '../core/random';
import { twoDoors, type TwoDoorsDeck } from '../data/content';
import { makeAttempt } from '../app/actions';
import { now, useStore } from '../app/store';
import { sound } from '../ui/sound';
import { GameEnd, GameShell, TimedChoice, type Missed } from './common';

export function TwoDoors() {
  const store = useStore();
  const [deck, setDeck] = useState<TwoDoorsDeck | null>(null);
  const [timed, setTimed] = useState<boolean | null>(null);
  const [order, setOrder] = useState<number[]>([]);
  const [i, setI] = useState(0);
  const [missed, setMissed] = useState<Missed[]>([]);
  const [feedback, setFeedback] = useState<{ ok: boolean; why: string } | null>(null);
  const [endAt, setEndAt] = useState(0);
  const [clock, setClock] = useState(now());
  const startX = useRef<number | null>(null);
  useEffect(() => { const t = setInterval(() => setClock(now()), 250); return () => clearInterval(t); }, []);

  if (!deck) {
    return (
      <GameShell title="Two Doors">
        <h1>Two Doors</h1>
        <p>Fast sorting of things that get confused. Pick a pair of doors.</p>
        <div class="stack">
          {twoDoors.map((d) => <button key={d.id} class="btn wide" style={{ justifyContent: 'flex-start' }} onClick={() => setDeck(d)}>{d.title}</button>)}
          {!twoDoors.length && <p class="quiet">No checked decks yet.</p>}
        </div>
      </GameShell>
    );
  }
  if (timed === null) {
    return <GameShell title="Two Doors" loud={deck.subject}><h1>{deck.title}</h1><TimedChoice seconds={30} label={`${deck.left.label} to the left, ${deck.right.label} to the right. Tap a door or swipe.`} onPick={(t) => { setTimed(t); setOrder(shuffle(deck.items.map((_, k) => k), String(now()))); setI(0); setMissed([]); setEndAt(now() + 30000); }} /></GameShell>;
  }
  const out = timed && clock >= endAt && !feedback;
  if (i >= order.length || out) {
    return <GameShell title="Two Doors" loud={deck.subject}><GameEnd headline={out ? `Time. ${i} sorted.` : `${order.length - missed.length} of ${order.length} through the right door.`} missed={missed} again={() => setTimed(null)} /></GameShell>;
  }
  const item = deck.items[order[i]];

  async function pickSide(side: 'left' | 'right') {
    if (feedback) return;
    const ok = side === item.side;
    sound.door();
    await store.record(makeAttempt({ id: `${deck!.id}:${item.id}`, skill: deck!.skill, topic: deck!.topic, subject: deck!.subject }, { chosen: side, correct: ok, sure: null }, { day: store.today, source: 'game' }));
    const doorName = item.side === 'left' ? deck!.left.label : deck!.right.label;
    if (!ok) setMissed((m) => [...m, { text: item.text, answer: doorName, why: item.why }]);
    setFeedback({ ok, why: `${ok ? 'Yes' : 'No'}: ${doorName}. ${item.why}` });
  }

  return (
    <GameShell title="Two Doors" loud={deck.subject}>
      <div class="spread small quiet"><span>{i + 1} of {order.length}</span>{timed && <span>{Math.max(0, Math.ceil((endAt - clock) / 1000))} s</span>}</div>
      <div class="item-big" onPointerDown={(e) => { startX.current = e.clientX; }} onPointerUp={(e) => { if (startX.current !== null && Math.abs(e.clientX - startX.current) > 60) void pickSide(e.clientX < startX.current ? 'left' : 'right'); startX.current = null; }}>{item.text}</div>
      <div class="doors">
        <button class="door" onClick={() => pickSide('left')}>{deck.left.label}</button>
        <button class="door" onClick={() => pickSide('right')}>{deck.right.label}</button>
      </div>
      {feedback && (
        <div style={{ marginTop: '14px' }} role="status">
          <p><b style={{ color: feedback.ok ? 'var(--right)' : 'var(--wrong)' }}>{feedback.ok ? '\u2713 ' : 'x '}</b>{feedback.why}</p>
          <button class="btn main" onClick={() => { setFeedback(null); setI(i + 1); }} autoFocus>Next</button>
        </div>
      )}
    </GameShell>
  );
}
