// The ready ritual: twenty seconds before the first session of the day. Two slow breaths and one line.
// It is an open placebo: it says what it is. See the About page for why, and how sure we are.
import { useEffect, useState } from 'preact/hooks';
import { pick } from '../core/random';

const LINES = [
  'Butterflies mean your body is getting ready. Use the energy.',
  'You have done hard things before. This is one more.',
  'Twenty minutes of real effort. That is all today asks.',
  'Hard questions are where the learning happens.',
  'Slow is fine. Read every word.',
];

export function Ritual({ seed, onDone }: { seed: string; onDone: () => void }) {
  const [secs, setSecs] = useState(0);
  useEffect(() => { const t = setInterval(() => setSecs((s) => s + 1), 1000); return () => clearInterval(t); }, []);
  // Two breaths: in for 4, out for 6.
  const inBreath = secs % 10 < 4;
  const done = secs >= 20;
  return (
    <div class="ritual">
      <span class="tag loud">Ready ritual</span>
      <div class={`breath ${inBreath ? 'in' : 'out'}`} aria-hidden="true"><span /></div>
      <p class="title center" style={{ fontSize: '1.5rem', margin: '0' }} aria-live="polite">{done ? 'Ready.' : inBreath ? 'Breathe in' : 'Breathe out, slowly'}</p>
      <p class="center speech" style={{ fontSize: '1.3rem' }}>{pick(LINES, seed)}</p>
      <button class="btn main" onClick={onDone}>{done ? 'Start' : 'Start now'}</button>
      <p class="small quiet center">This is an open placebo: a ritual that works on expectation, and tells you so. Why it is here: Settings, About, How Re:Fun helps.</p>
    </div>
  );
}
