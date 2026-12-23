// Lab: simulations to play with. Each one asks her to predict first, then she moves the sliders
// and sees whether she was right (docs/05, Slider Lab). Drawn here as SVG, so they work offline.
import type { ComponentChildren } from 'preact';
import { useEffect, useRef, useState } from 'preact/hooks';
import type { Subject } from '../../core/types';
import { makeAttempt } from '../../app/actions';
import { useStore } from '../../app/store';
import { sound } from '../../ui/sound';
import { GameShell } from '../common';

export const reduced = () => typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

/** Calls back every frame with seconds since start. Stops with Reduce Motion, after one frame. */
export function useFrame(cb: (t: number, dt: number) => void, running = true) {
  const ref = useRef(cb);
  ref.current = cb;
  useEffect(() => {
    if (!running) return;
    let id = 0;
    let start = 0;
    let last = 0;
    const loop = (ms: number) => {
      if (!start) { start = ms; last = ms; }
      ref.current((ms - start) / 1000, Math.min(0.05, (ms - last) / 1000));
      last = ms;
      if (!reduced()) id = requestAnimationFrame(loop);
    };
    id = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(id);
  }, [running]);
}

export function Slider({ label, value, min, max, step, unit, onInput, show }: { label: string; value: number; min: number; max: number; step: number; unit?: string; onInput: (v: number) => void; show?: string }) {
  return (
    <label class="slider simctl">
      <span class="spread"><span>{label}</span><b>{show ?? `${value}${unit ? ` ${unit}` : ''}`}</b></span>
      <input type="range" min={min} max={max} step={step} value={value} onInput={(e) => onInput(Number((e.target as HTMLInputElement).value))} />
    </label>
  );
}

export function Readout({ items }: { items: [string, string][] }) {
  return (
    <div class="readout">
      {items.map(([k, v]) => <div key={k}><span class="small quiet">{k}</span><b>{v}</b></div>)}
    </div>
  );
}

export interface SimMeta {
  id: string;
  title: string;
  topic: string;
  subject: Subject;
  skill: string;
  blurb: string;
  predict: { q: string; options: string[]; answer: number; why: string };
}

/** Predict, then explore. The prediction is saved like any answer, so it comes back if it was wrong. */
export function SimShell({ meta, children, formula }: { meta: SimMeta; children: ComponentChildren; formula: ComponentChildren }) {
  const store = useStore();
  const [picked, setPicked] = useState<number | null>(null);
  const right = picked === meta.predict.answer;
  async function pick(i: number) {
    setPicked(i);
    (i === meta.predict.answer ? sound.pop : sound.thud)();
    await store.record(makeAttempt({ id: `lab-${meta.id}`, skill: meta.skill, topic: meta.topic, subject: meta.subject }, { chosen: String(i), correct: i === meta.predict.answer, sure: null }, { day: store.today, source: 'game' }));
  }
  return (
    <GameShell title={meta.title} loud={meta.subject}>
      {picked === null ? (
        <div class="stack">
          <span class="tag loud">Predict first</span>
          <h1 style={{ fontSize: '1.4rem' }}>{meta.predict.q}</h1>
          <div class="options stagger">
            {meta.predict.options.map((o, i) => <button key={o} class="opt" onClick={() => pick(i)}><span class="letter" aria-hidden="true">{'ABC'[i]}</span><span>{o}</span></button>)}
          </div>
          <p class="quiet small">Then you can move the sliders and see for yourself.</p>
        </div>
      ) : (
        <div class="stack">
          <p class={`predicted ${right ? 'ok' : 'no'}`} role="status"><b>{right ? '\u2713 Your prediction was right.' : `x You said: ${meta.predict.options[picked]}.`}</b> {meta.predict.why}</p>
          <div class="simframe">{children}</div>
          <div class="formula">{formula}</div>
        </div>
      )}
    </GameShell>
  );
}
