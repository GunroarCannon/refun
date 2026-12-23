// A number that ticks up to its value when it first shows, with a small overshoot. Plain number with Reduce Motion.
import { useEffect, useState } from 'preact/hooks';

export function CountUp({ to, ms = 700 }: { to: number; ms?: number }) {
  const reduce = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const [n, setN] = useState(reduce ? to : 0);
  useEffect(() => {
    if (reduce || to <= 0) { setN(to); return; }
    let raf = 0;
    const start = performance.now();
    const tick = (t: number) => {
      const p = Math.min(1, (t - start) / ms);
      // Ease out with a little spring at the end.
      const e = 1 - Math.pow(1 - p, 3);
      setN(Math.round(to * e));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [to]);
  return <span class="countup">{n}</span>;
}
