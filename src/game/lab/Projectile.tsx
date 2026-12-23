import { useState } from 'preact/hooks';
import { Readout, SimShell, Slider, reduced, useFrame, type SimMeta } from './common';
import { sound } from '../../ui/sound';

export const projectileMeta: SimMeta = {
  id: 'projectile', title: 'Projectiles', topic: 'P3', subject: 'physics', skill: 'projectile-range',
  blurb: 'Launch a ball. Find the angle that goes furthest.',
  predict: { q: 'Same speed every time. Which angle sends the ball furthest?', options: ['30\u00b0', '45\u00b0', '60\u00b0'], answer: 1, why: 'Range = u\u00b2 sin 2\u03b8 / g, and sin 2\u03b8 is biggest when 2\u03b8 = 90\u00b0. 30\u00b0 and 60\u00b0 land in the same place.' },
};

const G = 10;
export function Projectile() {
  const [angle, setAngle] = useState(30);
  const [speed, setSpeed] = useState(20);
  const [launch, setLaunch] = useState(0);
  const [t, setT] = useState(0);
  const rad = (angle * Math.PI) / 180;
  const T = (2 * speed * Math.sin(rad)) / G;
  const R = (speed * speed * Math.sin(2 * rad)) / G;
  const H = (speed * Math.sin(rad)) ** 2 / (2 * G);
  // 1 m = 3.4 px, so the longest range (90 m) fits the 340 px drawing.
  const S = 3.4;
  const pt = (tt: number) => [20 + speed * Math.cos(rad) * tt * S, 180 - (speed * Math.sin(rad) * tt - 0.5 * G * tt * tt) * S];
  useFrame((secs) => { const tt = Math.min(T, secs * 1.6); setT(tt); if (tt >= T) setLaunch(0); }, launch > 0);
  const path = Array.from({ length: 41 }, (_, i) => pt((T * i) / 40)).map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`).join(' ');
  const [bx, by] = launch ? pt(t) : pt(T);
  return (
    <SimShell meta={projectileMeta} formula={<>Range R = u<sup>2</sup> sin 2&theta; / g. Height H = u<sup>2</sup> sin<sup>2</sup>&theta; / 2g. Time = 2u sin &theta; / g. (g = 10 m/s<sup>2</sup>)</>}>
      <svg viewBox="0 0 340 200" width="100%" role="img" aria-label={`The ball lands ${R.toFixed(1)} metres away`}>
        <line x1="0" y1="180" x2="340" y2="180" stroke="currentColor" stroke-width="2.5" />
        {[20, 40, 60, 80].map((m) => <g key={m}><line x1={20 + m * S} y1="180" x2={20 + m * S} y2="186" stroke="currentColor" /><text x={20 + m * S} y="197" font-size="10" text-anchor="middle" fill="currentColor">{m} m</text></g>)}
        <path d={path} fill="none" stroke="var(--quiet)" stroke-width="2" stroke-dasharray="4 4" />
        <g transform={`translate(20 180) rotate(${-angle})`}><rect x="-4" y="-6" width="34" height="12" rx="4" fill="var(--loud)" stroke="currentColor" stroke-width="2.5" /></g>
        <circle cx={bx} cy={by} r="7" fill="var(--loud)" stroke="currentColor" stroke-width="2.5" />
      </svg>
      <button class="btn main simctl" onClick={() => { setT(0); setLaunch((n) => n + 1); sound.boing(); }} disabled={reduced()}>Launch</button>
      <Slider label="Angle" value={angle} min={10} max={80} step={5} unit={'\u00b0'} onInput={setAngle} />
      <Slider label="Speed" value={speed} min={10} max={30} step={1} unit="m/s" onInput={setSpeed} />
      <Readout items={[['Range', `${R.toFixed(1)} m`], ['Highest point', `${H.toFixed(1)} m`], ['Time in air', `${T.toFixed(2)} s`]]} />
    </SimShell>
  );
}
