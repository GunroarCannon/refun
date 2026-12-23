import { useState } from 'preact/hooks';
import { Readout, SimShell, Slider, type SimMeta } from './common';

export const lensMeta: SimMeta = {
  id: 'lens', title: 'Converging lens', topic: 'P25', subject: 'physics', skill: 'lens-image-predict',
  blurb: 'Move the object and watch where the image forms.',
  predict: { q: 'An object stands at 2F in front of a converging lens. What is the image like?', options: ['Same size, upside down, real', 'Bigger, upright, virtual', 'Smaller, upside down, real'], answer: 0, why: 'At 2F the image forms at 2F on the other side: real, inverted, and the same size. Closer than F, it becomes virtual, upright and magnified.' },
};

const F = 10; // focal length in cm
export function Lens() {
  const [u, setU] = useState(30);
  const S = 4.2; // px per cm
  const cx = 170;
  const v = (u * F) / (u - F); // real-is-positive; negative means virtual, same side as the object
  const m = -v / u;
  const h = 24; // object height in px
  const ox = cx - u * S;
  const finite = Math.abs(u - F) > 0.01;
  const ix = finite ? cx + v * S : 9999;
  const ih = finite ? m * h : 0;
  const real = finite && v > 0;
  const top = 100 - h;
  /** The y where the line through (x1, y1) and (x2, y2) reaches x. */
  const through = (x1: number, y1: number, x2: number, y2: number, x: number) => y1 + ((y2 - y1) / (x2 - x1)) * (x - x1);
  return (
    <SimShell meta={lensMeta} formula={<>1/f = 1/u + 1/v (real is positive). Magnification m = v/u. Here f = {F} cm.</>}>
      <svg viewBox="0 0 340 180" width="100%" role="img" aria-label={finite ? `Image ${Math.abs(v).toFixed(1)} centimetres from the lens, ${real ? 'real' : 'virtual'}` : 'No image: the rays come out parallel'}>
        <defs><clipPath id="lensclip"><rect x="0" y="0" width="340" height="180" /></clipPath></defs>
        <g clip-path="url(#lensclip)">
          <line x1="0" y1="100" x2="340" y2="100" stroke="var(--quiet)" stroke-width="1.5" />
          {[-2, -1, 1, 2].map((k) => <g key={k}><line x1={cx + k * F * S} y1="96" x2={cx + k * F * S} y2="104" stroke="currentColor" stroke-width="2" /><text x={cx + k * F * S} y="118" font-size="10" text-anchor="middle" fill="currentColor">{Math.abs(k) === 2 ? '2F' : 'F'}</text></g>)}
          <path d={`M${cx} 30 Q${cx + 12} 100 ${cx} 170 Q${cx - 12} 100 ${cx} 30`} fill="var(--loud)" opacity="0.5" stroke="currentColor" stroke-width="2.5" />
          <line x1={ox} y1="100" x2={ox} y2={100 - h} stroke="currentColor" stroke-width="3.5" />
          <path d={`M${ox - 6} ${100 - h + 8} L${ox} ${100 - h} L${ox + 6} ${100 - h + 8}`} fill="none" stroke="currentColor" stroke-width="3" />
          {/* Ray 1: parallel to the axis, then through the far F. Ray 2: straight through the centre. */}
          <line x1={ox} y1={top} x2={cx} y2={top} stroke="var(--wrong)" stroke-width="2" />
          <line x1={cx} y1={top} x2={360} y2={through(cx, top, cx + F * S, 100, 360)} stroke="var(--wrong)" stroke-width="2" />
          <line x1={ox} y1={top} x2={360} y2={through(ox, top, cx, 100, 360)} stroke="var(--right)" stroke-width="2" />
          {finite && !real && <line x1={cx} y1={top} x2={ix} y2={100 - ih} stroke="var(--wrong)" stroke-width="1.5" stroke-dasharray="4 4" />}
          {finite && !real && <line x1={cx} y1={100} x2={ix} y2={100 - ih} stroke="var(--right)" stroke-width="1.5" stroke-dasharray="4 4" />}
          {finite && <line x1={ix} y1="100" x2={ix} y2={100 - ih} stroke="currentColor" stroke-width="3.5" stroke-dasharray={real ? undefined : '5 4'} opacity="0.8" />}
        </g>
      </svg>
      <Slider label="Object distance u" value={u} min={4} max={38} step={1} unit="cm" onInput={setU} />
      <Readout items={finite ? [['Image distance', `${Math.abs(v).toFixed(1)} cm ${real ? '(other side)' : '(same side)'}`], ['Size', `${Math.abs(m).toFixed(2)} x ${Math.abs(m) > 1.01 ? 'bigger' : Math.abs(m) < 0.99 ? 'smaller' : 'same size'}`], ['Kind', real ? 'real, upside down' : 'virtual, upright']] : [['At F', 'no image'], ['Rays', 'come out parallel'], ['Image', 'at infinity']]} />
    </SimShell>
  );
}
