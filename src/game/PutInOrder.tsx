// Put It in Order: move 4 to 6 cards into order. It marks each link, not only the whole list (docs/05).
import { useState } from 'preact/hooks';
import { shuffle } from '../core/random';
import { putInOrder, type OrderSet } from '../data/content';
import { makeAttempt } from '../app/actions';
import { now, useStore } from '../app/store';
import { sound } from '../ui/sound';
import { GameShell } from './common';
import { go } from '../app/store';

export function PutInOrder() {
  const store = useStore();
  const [set, setSet] = useState<OrderSet | null>(null);
  const [cards, setCards] = useState<string[]>([]);
  const [checked, setChecked] = useState(false);

  if (!set) {
    return (
      <GameShell title="Put It in Order">
        <h1>Put It in Order</h1>
        <p>Processes and sequences. Untimed.</p>
        <div class="stack">
          {putInOrder.map((s) => (
            <button key={s.id} class="btn wide" style={{ justifyContent: 'flex-start' }} onClick={() => {
              let c = shuffle(s.steps, String(now()));
              if (c.every((x, k) => x === s.steps[k])) c = [...c.slice(1), c[0]];
              setSet(s); setCards(c); setChecked(false);
            }}>{s.title}</button>
          ))}
          {!putInOrder.length && <p class="quiet">No checked sets yet.</p>}
        </div>
      </GameShell>
    );
  }

  const move = (k: number, d: number) => {
    const j = k + d;
    if (j < 0 || j >= cards.length || checked) return;
    const c = [...cards];
    [c[k], c[j]] = [c[j], c[k]];
    sound.tap();
    setCards(c);
  };
  const linkOk = (k: number) => set.steps.indexOf(cards[k + 1]) === set.steps.indexOf(cards[k]) + 1;
  const allOk = cards.every((c, k) => c === set.steps[k]);
  const links = cards.length - 1;
  const goodLinks = cards.slice(0, -1).filter((_, k) => linkOk(k)).length;

  return (
    <GameShell title="Put It in Order" loud={set.subject}>
      <h1 style={{ fontSize: '1.4rem' }}>{set.title}</h1>
      <p class="quiet small">First at the top. Use the arrows to move a card.</p>
      <div class="order">
        {cards.map((c, k) => (
          <div key={c}>
            <div class="ordercard">
              <span class="t">{c}</span>
              <button aria-label={`Move "${c}" up`} onClick={() => move(k, -1)} disabled={k === 0 || checked}>{'\u2191'}</button>
              <button aria-label={`Move "${c}" down`} onClick={() => move(k, 1)} disabled={k === cards.length - 1 || checked}>{'\u2193'}</button>
            </div>
            {checked && k < cards.length - 1 && (linkOk(k) ? <div class="link-ok">{'\u2713'} this link is right</div> : <div class="link-bad">x these two do not follow</div>)}
          </div>
        ))}
      </div>
      {!checked ? (
        <button class="btn main" style={{ marginTop: '16px' }} onClick={async () => {
          setChecked(true);
          (allOk ? sound.pop : sound.thud)();
          await store.record(makeAttempt({ id: set.id, skill: set.skill, topic: set.topic, subject: set.subject }, { chosen: cards.join('|'), correct: allOk, sure: null }, { day: store.today, source: 'game' }));
        }}>Check</button>
      ) : (
        <div class="stack" style={{ marginTop: '16px' }} role="status">
          <p><b>{allOk ? 'All in order.' : `${goodLinks} of ${links} links right.`}</b></p>
          {!allOk && <ol>{set.steps.map((s) => <li key={s}>{s}</li>)}</ol>}
          <p class="quiet">{set.why}</p>
          <button class="btn main" onClick={() => go('play')}>Done</button>
          <button class="btn quietbtn wide" onClick={() => setSet(null)}>Another one</button>
        </div>
      )}
    </GameShell>
  );
}
