import { useRef, useState } from 'preact/hooks';
import { Readout, SimShell, Slider, useFrame, type SimMeta } from './common';

export const circuitMeta: SimMeta = {
  id: 'circuit', title: 'Cell and lamp', topic: 'P31', subject: 'physics', skill: 'internal-resistance-predict',
  blurb: 'Change the resistance and watch the current and the lamp.',
  predict: { q: 'A cell has some internal resistance. You make the outside resistor bigger. What happens to the voltage across the cell\u2019s terminals?', options: ['It goes up', 'It goes down', 'It stays at the e.m.f.'], answer: 0, why: 'Less current flows, so less voltage is lost inside the cell (Ir). The terminal voltage V = E \u2212 Ir rises towards E.' },
};

export function Circuit() {
  const [E, setE] = useState(6);
  const [R, setR] = useState(4);
  const [r, setr] = useState(1);
  const I = E / (R + r);
  const V = E - I * r;
  const P = I * I * R;
  const phase = useRef(0);
  const [, tick] = useState(0);
  useFrame((_, dt) => { phase.current = (phase.current + dt * I * 30) % 38; tick((n) => n + 1); });
  const glow = Math.min(1, P / 9);
  const dots = Array.from({ length: 20 }, (_, i) => (i * 38 + phase.current) % 760);
  // The loop: a rectangle 40..300 by 30..150, perimeter 2 * (260 + 120) = 760.
  const at = (d: number) => {
    d = d % 760;
    if (d < 260) return [40 + d, 30];
    if (d < 380) return [300, 30 + (d - 260)];
    if (d < 640) return [300 - (d - 380), 150];
    return [40, 150 - (d - 640)];
  };
  return (
    <SimShell meta={circuitMeta} formula={<>E = I(R + r). Terminal voltage V = IR = E &minus; Ir. Power in the lamp P = I<sup>2</sup>R.</>}>
      <svg viewBox="0 0 340 180" width="100%" role="img" aria-label={`Current ${I.toFixed(2)} amps`}>
        <rect x="40" y="30" width="260" height="120" rx="12" fill="none" stroke="currentColor" stroke-width="3" />
        {dots.map((d, i) => { const [x, y] = at(d); return <circle key={i} cx={x} cy={y} r="3" fill="var(--loud)" stroke="currentColor" stroke-width="1" />; })}
        <rect x="20" y="62" width="40" height="56" fill="var(--paper)" stroke="none" />
        <line x1="28" y1="78" x2="52" y2="78" stroke="currentColor" stroke-width="4" />
        <line x1="34" y1="90" x2="46" y2="90" stroke="currentColor" stroke-width="4" />
        <text x="70" y="94" font-size="12" fill="currentColor">E = {E} V, r = {r} {'\u03a9'}</text>
        <circle cx="300" cy="90" r={30} fill="var(--loud)" opacity={glow * 0.6} />
        <circle cx="300" cy="90" r="16" fill="var(--paper)" stroke="currentColor" stroke-width="3" />
        <path d="M290 80 L310 100 M310 80 L290 100" stroke="currentColor" stroke-width="2.5" />
        <rect x="140" y="140" width="60" height="20" rx="3" fill="var(--paper)" stroke="currentColor" stroke-width="3" />
        <text x="170" y="175" text-anchor="middle" font-size="12" fill="currentColor">R = {R} {'\u03a9'}</text>
      </svg>
      <Slider label="e.m.f. E" value={E} min={1.5} max={12} step={1.5} unit="V" onInput={setE} />
      <Slider label="Outside resistor R" value={R} min={1} max={20} step={1} unit={'\u03a9'} onInput={setR} />
      <Slider label="Internal resistance r" value={r} min={0} max={4} step={0.5} unit={'\u03a9'} onInput={setr} />
      <Readout items={[['Current I', `${I.toFixed(2)} A`], ['Terminal voltage', `${V.toFixed(2)} V`], ['Lost inside', `${(I * r).toFixed(2)} V`]]} />
    </SimShell>
  );
}
