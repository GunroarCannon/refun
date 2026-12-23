import { useEffect } from 'preact/hooks';
import { sound } from '../ui/sound';
import type { ComponentChildren } from 'preact';
import { IconClose } from '../ui/icons';
import { go } from '../app/store';

export interface Missed { text: string; answer: string; why: string }

export function GameShell({ title, children, loud = 'app', quiet }: { title: string; children: ComponentChildren; loud?: string; quiet?: boolean }) {
  return (
    <main class="screen bare" data-quiet={quiet ? '' : undefined} style={{ ['--loud' as string]: `var(--${loud})` }}>
      <div class="qtop">
        <button class="quit" aria-label="Leave the game" onClick={() => go('play')}><IconClose /></button>
        <b>{title}</b>
      </div>
      {children}
    </main>
  );
}

/** Every game ends with the why for anything missed (docs/05). */
export function GameEnd({ headline, missed, again }: { headline: string; missed: Missed[]; again: () => void }) {
  useEffect(() => { sound.done(); }, []);
  return (
    <div class="stack">
      <h1>{headline}</h1>
      {missed.length > 0 ? (
        <>
          <h2>The ones that got away</h2>
          {missed.map((m, i) => (
            <div key={i} class="card">
              <b>{m.text}</b>
              <div>{m.answer}</div>
              <div class="quiet">{m.why}</div>
            </div>
          ))}
        </>
      ) : <p>Nothing missed.</p>}
      <button class="btn main" onClick={() => go('play')}>Done</button>
      <button class="btn quietbtn wide" onClick={again}>Play again</button>
    </div>
  );
}

export function TimedChoice({ seconds, label, onPick }: { seconds: number; label: string; onPick: (timed: boolean) => void }) {
  return (
    <div class="stack">
      <p>{label}</p>
      <button class="btn main" onClick={() => onPick(true)}>Against the clock: {seconds >= 60 ? `${seconds / 60} minutes` : `${seconds} seconds`}</button>
      <button class="btn wide" onClick={() => onPick(false)}>Untimed</button>
    </div>
  );
}
