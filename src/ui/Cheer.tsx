// The encouragement panel: shown between questions at a quarter and at 60% of a session (owner, round 4).
// Bisi and the rivals cheer. One tap anywhere closes it. Never inside a timed mock, which stays like the real exam.
import { useEffect } from 'preact/hooks';
import { pick } from '../core/random';
import { rivals } from '../data/content';
import { CastFace, line } from './Cast';
import { PeepImg } from './Peep';
import { sound } from './sound';

export type CheerKind = 'quarter' | 'sixty';

/** Which cheer, if any, belongs before question `position` of `total`. Only sessions of 8 or more. */
export function cheerAt(position: number, total: number, shown: CheerKind[]): CheerKind | null {
  // A wrong answer can add a retry, so the total can grow: check "at or past", once each.
  if (total < 8 || position <= 0 || position >= total) return null;
  if (position >= Math.round(total * 0.6)) return shown.includes('sixty') ? null : 'sixty';
  if (position >= Math.round(total * 0.25)) return shown.includes('quarter') ? null : 'quarter';
  return null;
}

export function Cheer({ kind, seed, position, total, onDone }: { kind: CheerKind; seed: string; position: number; total: number; onDone: () => void }) {
  const pct = Math.round((position / total) * 100);
  const rival = rivals.length ? pick(rivals, `${seed}|${kind}`) : null;
  useEffect(() => {
    sound.boing();
    const t = setTimeout(() => sound.pop(), 380);
    return () => clearTimeout(t);
  }, []);
  const r = 46;
  const circ = 2 * Math.PI * r;
  return (
    <div class={`cheer cheer-${kind}`} role="dialog" aria-label={kind === 'quarter' ? 'A quarter done' : '60 per cent done'} onClick={onDone}>
      <div class="cheer-burst" aria-hidden="true">{Array.from({ length: 12 }, (_, i) => <i key={i} style={{ '--a': `${i * 30}deg`, '--d': `${(i % 4) * 60}ms` } as unknown as string} />)}</div>
      <div class="cheer-card" onClick={(e) => e.stopPropagation()}>
        <div class="cheer-ring" aria-hidden="true">
          <svg viewBox="0 0 110 110" width="132" height="132">
            <circle cx="55" cy="55" r={r} fill="none" stroke="currentColor" stroke-opacity="0.15" stroke-width="12" />
            <circle class="cheer-arc" cx="55" cy="55" r={r} fill="none" stroke="var(--loud)" stroke-width="12" stroke-linecap="round"
              stroke-dasharray={`${circ}`} style={{ '--from': `${circ}`, '--to': `${circ * (1 - position / total)}` } as unknown as string} transform="rotate(-90 55 55)" />
          </svg>
          <span class="cheer-pct">{pct}%</span>
        </div>
        <h2 class="cheer-title">{kind === 'quarter' ? 'A quarter done!' : 'Past halfway!'}</h2>
        <div class="cheer-cast">
          <div class="cheer-face main"><CastFace id="bisi" /></div>
          <p class="cheer-line">{line(kind === 'quarter' ? 'quarterWay' : 'sixtyWay', seed)}</p>
        </div>
        {rival && (
          <div class="cheer-rival">
            <PeepImg look={rival.look} alt={rival.name} class="face small" />
            <span class="bubble small-bubble">{line('rivalCheer', `${seed}|${kind}|r`, { name: rival.name })}</span>
          </div>
        )}
        <button class="btn main cheer-go" onClick={onDone} autoFocus>Keep going</button>
      </div>
    </div>
  );
}
