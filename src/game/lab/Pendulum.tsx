import { useState } from 'preact/hooks';
import { Readout, SimShell, Slider, useFrame, type SimMeta } from './common';

export const pendulumMeta: SimMeta = {
  id: 'pendulum', title: 'Pendulum', topic: 'P3', subject: 'physics', skill: 'pendulum-period-predict',
  blurb: 'Change the length and the mass. Which one matters?',
  predict: { q: 'You make a pendulum four times longer. What happens to the time for one swing?', options: ['It doubles', 'It becomes four times longer', 'It stays the same'], answer: 0, why: 'T = 2\u03c0\u221a(l/g). Four times the length gives \u221a4 = 2 times the period. The mass does not appear at all.' },
};

export function Pendulum() {
  const [l, setL] = useState(1);
  const [m, setM] = useState(1);
  const [t, setT] = useState(0);
  useFrame((secs) => setT(secs));
  const T = 2 * Math.PI * Math.sqrt(l / 10);
  const th = 0.4 * Math.cos((2 * Math.PI * t) / T);
  const L = 40 + l * 70;
  const bx = 170 + L * Math.sin(th);
  const by = 14 + L * Math.cos(th);
  return (
    <SimShell meta={pendulumMeta} formula={<>T = 2&pi;&radic;(l/g), with l in metres and g = 10 m/s<sup>2</sup>. Mass does not change the period.</>}>
      <svg viewBox="0 0 340 230" width="100%" role="img" aria-label={`Period ${T.toFixed(2)} seconds`}>
        <line x1="110" y1="14" x2="230" y2="14" stroke="currentColor" stroke-width="4" />
        <path d={`M170 14 L${(170 + L * Math.sin(0.4)).toFixed(1)} ${(14 + L * Math.cos(0.4)).toFixed(1)}`} stroke="var(--quiet)" stroke-dasharray="3 4" />
        <path d={`M170 14 L${(170 - L * Math.sin(0.4)).toFixed(1)} ${(14 + L * Math.cos(0.4)).toFixed(1)}`} stroke="var(--quiet)" stroke-dasharray="3 4" />
        <line x1="170" y1="14" x2={bx} y2={by} stroke="currentColor" stroke-width="2.5" />
        <circle cx={bx} cy={by} r={8 + m * 4} fill="var(--loud)" stroke="currentColor" stroke-width="3" />
      </svg>
      <Slider label="Length" value={l} min={0.25} max={2.25} step={0.25} unit="m" onInput={setL} />
      <Slider label="Mass of the bob" value={m} min={1} max={4} step={1} unit="kg" onInput={setM} />
      <Readout items={[['Period T', `${T.toFixed(2)} s`], ['Swings a minute', `${(60 / T).toFixed(0)}`], ['Mass changes T?', 'No']]} />
    </SimShell>
  );
}
