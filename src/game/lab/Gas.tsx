import { useMemo, useRef, useState } from 'preact/hooks';
import { Readout, SimShell, Slider, useFrame, type SimMeta } from './common';

export const gasMeta: SimMeta = {
  id: 'gas', title: 'Gas in a cylinder', topic: 'P14', subject: 'physics', skill: 'gas-laws-predict',
  blurb: 'Squeeze it, heat it, and watch the pressure.',
  predict: { q: 'Halve the volume of a gas and keep its temperature the same. What happens to the pressure?', options: ['It halves', 'It doubles', 'It stays the same'], answer: 1, why: "Boyle's law: PV stays the same at fixed temperature, so half the volume means twice the pressure. The particles hit the walls twice as often." },
};

const N = 26;
export function Gas() {
  const [vol, setVol] = useState(100);
  const [tempC, setTempC] = useState(27);
  const T = tempC + 273;
  // P1V1/T1 = P2V2/T2, from 100 kPa at 100 cm3 and 300 K.
  const P = (100 * 100 * T) / (300 * vol);
  const parts = useMemo(() => Array.from({ length: N }, (_, i) => ({ x: (i * 37) % 100, y: (i * 61) % 100, a: i * 2.4 })), []);
  const pos = useRef(parts.map((p) => ({ ...p })));
  const [, tick] = useState(0);
  const width = 40 + (vol / 200) * 240;
  useFrame((_, dt) => {
    const speed = 40 * Math.sqrt(T / 300);
    for (const p of pos.current) {
      p.x += Math.cos(p.a) * speed * dt * (200 / width);
      p.y += Math.sin(p.a) * speed * dt;
      if (p.x < 0 || p.x > 100) { p.a = Math.PI - p.a; p.x = Math.max(0, Math.min(100, p.x)); }
      if (p.y < 0 || p.y > 100) { p.a = -p.a; p.y = Math.max(0, Math.min(100, p.y)); }
    }
    tick((n) => n + 1);
  });
  return (
    <SimShell meta={gasMeta} formula={<>P<sub>1</sub>V<sub>1</sub>/T<sub>1</sub> = P<sub>2</sub>V<sub>2</sub>/T<sub>2</sub>, with T in kelvin: T = &theta; + 273. Madam Units says: never Celsius.</>}>
      <svg viewBox="0 0 340 170" width="100%" role="img" aria-label={`Pressure ${P.toFixed(0)} kilopascals`}>
        <rect x="16" y="20" width="300" height="120" rx="10" fill="none" stroke="currentColor" stroke-width="2.5" />
        <rect x={16 + width} y="20" width={300 - width} height="120" fill="var(--quiet)" opacity="0.25" />
        <rect x={16 + width - 8} y="16" width="12" height="128" rx="4" fill="var(--loud)" stroke="currentColor" stroke-width="2.5" />
        <rect x={16 + width + 4} y="74" width={300 - width} height="12" fill="currentColor" />
        {pos.current.map((p, i) => <circle key={i} cx={22 + (p.x / 100) * (width - 18)} cy={26 + (p.y / 100) * 108} r="4.5" fill="var(--loud)" stroke="currentColor" stroke-width="1.5" />)}
        <text x="170" y="162" text-anchor="middle" font-size="12" fill="currentColor">Faster particles when hotter, more hits when squeezed</text>
      </svg>
      <Slider label="Volume" value={vol} min={25} max={200} step={5} unit={'cm\u00b3'} onInput={setVol} />
      <Slider label="Temperature" value={tempC} min={-73} max={327} step={10} show={`${tempC} \u00b0C = ${T} K`} onInput={setTempC} />
      <Readout items={[['Pressure', `${P.toFixed(0)} kPa`], ['P x V', `${(P * vol).toFixed(0)}`], ['V / T', `${(vol / T).toFixed(3)}`]]} />
    </SimShell>
  );
}
