import { useState } from 'preact/hooks';
import { Readout, SimShell, Slider, useFrame, type SimMeta } from './common';

export const wavesMeta: SimMeta = {
  id: 'waves', title: 'Waves', topic: 'P20', subject: 'physics', skill: 'wave-equation-predict',
  blurb: 'Change the frequency and watch the wavelength.',
  predict: { q: 'A wave keeps the same speed. You double its frequency. What happens to its wavelength?', options: ['It doubles', 'It halves', 'It stays the same'], answer: 1, why: 'v = f\u03bb. If v stays fixed and f doubles, \u03bb must halve.' },
};

export function Waves() {
  const [f, setF] = useState(2);
  const [v, setV] = useState(8);
  const [amp, setAmp] = useState(30);
  const [t, setT] = useState(0);
  useFrame((secs) => setT(secs));
  const lambda = v / f;
  const S = 30; // px per metre
  const pts = Array.from({ length: 161 }, (_, i) => {
    const x = i * 2;
    const y = 85 - amp * Math.sin((2 * Math.PI * (x / S)) / lambda - 2 * Math.PI * f * t * 0.25);
    return `${i ? 'L' : 'M'}${x + 10} ${y.toFixed(1)}`;
  }).join(' ');
  const lx = 10 + Math.min(lambda * S, 300);
  return (
    <SimShell meta={wavesMeta} formula={<>v = f&lambda;. Period T = 1/f. One wavelength is one whole wave: crest to crest, not crest to trough.</>}>
      <svg viewBox="0 0 340 170" width="100%" role="img" aria-label={`Wavelength ${lambda.toFixed(2)} metres`}>
        <line x1="10" y1="85" x2="330" y2="85" stroke="var(--quiet)" stroke-dasharray="4 4" />
        <path d={pts} fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" />
        <line x1="10" y1="150" x2={lx} y2="150" stroke="currentColor" stroke-width="2.5" />
        <line x1="10" y1="143" x2="10" y2="157" stroke="currentColor" stroke-width="2.5" />
        <line x1={lx} y1="143" x2={lx} y2="157" stroke="currentColor" stroke-width="2.5" />
        <rect x={10 + (lx - 10) / 2 - 30} y="136" width="60" height="22" rx="8" fill="var(--loud)" stroke="currentColor" stroke-width="2" />
        <text x={10 + (lx - 10) / 2} y="151" text-anchor="middle" font-size="12" font-weight="800" fill="#141414">{'\u03bb'} = {lambda.toFixed(2)} m</text>
      </svg>
      <Slider label="Frequency" value={f} min={0.5} max={8} step={0.5} unit="Hz" onInput={setF} />
      <Slider label="Speed" value={v} min={2} max={16} step={1} unit="m/s" onInput={setV} />
      <Slider label="Amplitude" value={amp} min={5} max={60} step={5} show={amp > 40 ? 'Large' : amp > 20 ? 'Medium' : 'Small'} onInput={setAmp} />
      <Readout items={[['Wavelength', `${lambda.toFixed(2)} m`], ['Period', `${(1 / f).toFixed(2)} s`], ['Amplitude changes', 'loudness, not \u03bb']]} />
    </SimShell>
  );
}
