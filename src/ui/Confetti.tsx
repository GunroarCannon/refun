import { useEffect, useState } from 'preact/hooks';

/** The one big celebration: paper thrown when a topic becomes Solid. Hidden with Reduce Motion. */
export function Confetti() {
  const [on, setOn] = useState(true);
  useEffect(() => { const t = setTimeout(() => setOn(false), 2000); return () => clearTimeout(t); }, []);
  if (!on) return null;
  return (
    <div class="confetti" aria-hidden="true">
      {Array.from({ length: 28 }, (_, i) => (
        <i key={i} style={{ left: `${(i * 37) % 100}%`, animationDelay: `${(i % 7) * 90}ms`, transform: `rotate(${i * 23}deg)` }} />
      ))}
    </div>
  );
}
