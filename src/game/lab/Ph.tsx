import { useState } from 'preact/hooks';
import { Readout, SimShell, Slider, type SimMeta } from './common';

export const phMeta: SimMeta = {
  id: 'ph', title: 'pH and indicators', topic: 'C9', subject: 'chemistry', skill: 'ph-predict',
  blurb: 'Dilute an acid and watch the pH and three indicators.',
  predict: { q: 'Hydrochloric acid of 0.01 mol/dm\u00b3 has pH 2. You dilute it ten times. What is the new pH?', options: ['1', '3', '20'], answer: 1, why: 'pH = \u2212log[H\u207a]. Ten times less H\u207a raises the pH by exactly 1, so it goes from 2 to 3. It becomes less acidic, not more.' },
};

// Indicator colours, as usually given in school texts.
function litmus(ph: number) { return ph < 5 ? ['#d23c3c', 'red'] : ph > 8 ? ['#3c63d2', 'blue'] : ['#8a5aa8', 'purple']; }
function methylOrange(ph: number) { return ph < 3.1 ? ['#d23c3c', 'red'] : ph > 4.4 ? ['#f0c419', 'yellow'] : ['#f08a19', 'orange']; }
function phenolphthalein(ph: number) { return ph < 8.2 ? ['#ffffff', 'colourless'] : ['#e0479e', 'pink']; }

const SUP: Record<string, string> = { '-': '\u207b', '0': '\u2070', '1': '\u00b9', '2': '\u00b2', '3': '\u00b3', '4': '\u2074', '5': '\u2075', '6': '\u2076', '7': '\u2077', '8': '\u2078', '9': '\u2079' };
export const sup = (n: number) => String(n).split('').map((c) => SUP[c] ?? c).join('');

export function Ph() {
  const [ph, setPh] = useState(2);
  const h = 10 ** -ph;
  const tubes: [string, string[]][] = [['Litmus', litmus(ph)], ['Methyl orange', methylOrange(ph)], ['Phenolphthalein', phenolphthalein(ph)]];
  return (
    <SimShell meta={phMeta} formula={<>pH = &minus;log<sub>10</sub>[H<sup>+</sup>]. pH + pOH = 14. Below 7 acidic, 7 neutral, above 7 alkaline.</>}>
      <svg viewBox="0 0 340 170" width="100%" role="img" aria-label={`pH ${ph}`}>
        {tubes.map(([name, [col, word]], i) => (
          <g key={name} transform={`translate(${30 + i * 105} 10)`}>
            <path d="M10 0 V110 a20 20 0 0 0 40 0 V0" fill="none" stroke="currentColor" stroke-width="3" />
            <path d="M12 40 V110 a18 18 0 0 0 36 0 V40 Z" fill={col} opacity="0.9" />
            <text x="30" y="150" text-anchor="middle" font-size="11" font-weight="800" fill="currentColor">{name}</text>
            <text x="30" y="164" text-anchor="middle" font-size="11" fill="currentColor">{word}</text>
          </g>
        ))}
      </svg>
      <Slider label="pH" value={ph} min={0} max={14} step={1} show={`${ph} (${ph < 7 ? 'acidic' : ph > 7 ? 'alkaline' : 'neutral'})`} onInput={setPh} />
      <Readout items={[['[H\u207a]', `10${sup(-ph)} mol/dm\u00b3`], ['pOH', `${14 - ph}`], ['Ten times weaker acid', `pH ${Math.min(14, ph + 1)}`]]} />
      <p class="small quiet">[H<sup>+</sup>] here is {h < 0.001 ? h.toExponential(0) : h} mol/dm<sup>3</sup>.</p>
    </SimShell>
  );
}
