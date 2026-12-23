import { useMemo, useState } from 'preact/hooks';
import { rng } from '../../core/random';
import { sound } from '../../ui/sound';
import { Readout, SimShell, type SimMeta } from './common';
import { sup } from './Ph';

export const halfLifeMeta: SimMeta = {
  id: 'half-life', title: 'Half-life', topic: 'P38', subject: 'physics', skill: 'half-life-predict',
  blurb: 'Watch atoms decay, one half-life at a time.',
  predict: { q: 'A sample goes through three half-lives. What fraction of it has not decayed?', options: ['1/8', '1/6', '1/3'], answer: 0, why: 'Halve it each time: 1 \u2192 1/2 \u2192 1/4 \u2192 1/8. Dividing by the number of half-lives (1/3) or by twice it (1/6) is the usual trap.' },
};

const N = 64;
export function HalfLife() {
  const [n, setN] = useState(0);
  const [seed, setSeed] = useState(1);
  // Each atom gets a random "decay time" in half-lives, so about half go in each half-life.
  const life = useMemo(() => { const r = rng(`atoms${seed}`); return Array.from({ length: N }, () => -Math.log2(1 - r())); }, [seed]);
  const left = life.filter((x) => x > n).length;
  const curve = Array.from({ length: 41 }, (_, i) => { const h = (i / 40) * 5; return `${i ? 'L' : 'M'}${(200 + h * 26).toFixed(1)} ${(150 - 120 * 0.5 ** h).toFixed(1)}`; }).join(' ');
  return (
    <SimShell meta={halfLifeMeta} formula={<>After n half-lives, the fraction left is (1/2)<sup>n</sup>. Real atoms decay at random, so the count is close to this, not exact.</>}>
      <svg viewBox="0 0 340 170" width="100%" role="img" aria-label={`${left} of ${N} atoms left`}>
        {life.map((x, i) => {
          const alive = x > n;
          return <circle key={`${seed}-${i}`} cx={14 + (i % 8) * 21} cy={14 + Math.floor(i / 8) * 19} r="8" fill={alive ? 'var(--loud)' : 'none'} stroke={alive ? 'currentColor' : 'var(--quiet)'} stroke-width={alive ? 2.5 : 1.5} stroke-dasharray={alive ? undefined : '2 3'} class={alive ? undefined : 'decayed'} />;
        })}
        <line x1="200" y1="150" x2="334" y2="150" stroke="currentColor" stroke-width="2" />
        <line x1="200" y1="150" x2="200" y2="20" stroke="currentColor" stroke-width="2" />
        <path d={curve} fill="none" stroke="currentColor" stroke-width="2.5" />
        <circle cx={200 + n * 26} cy={150 - 120 * 0.5 ** n} r="6" fill="var(--loud)" stroke="currentColor" stroke-width="2.5" />
        <text x="267" y="166" text-anchor="middle" font-size="10" fill="currentColor">half-lives</text>
      </svg>
      <div class="row">
        <button class="btn main simctl" disabled={n >= 5} onClick={() => { setN(n + 1); sound.pop(); }}>One more half-life</button>
        <button class="btn simctl" onClick={() => { setN(0); setSeed(seed + 1); }}>Start again</button>
      </div>
      <Readout items={[['Half-lives passed', `${n}`], ['Atoms left', `${left} of ${N}`], ['Expected', `${N} \u00d7 (\u00bd)${sup(n)} = ${(N * 0.5 ** n).toFixed(1)}`]]} />
    </SimShell>
  );
}
