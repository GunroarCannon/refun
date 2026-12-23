// People drawn with Open Peeps (Pablo Stanley, CC0) through @dicebear/open-peeps.
// The drawing code is loaded on first use, in its own file, so the first screen stays small.
import { useEffect, useState } from 'preact/hooks';
import type { PeepLook } from '../data/settings';

type Look = Record<string, unknown>;
let lib: Promise<{ draw: (look: Look) => string }> | null = null;
const cache = new Map<string, string>();

function load() {
  lib = lib ?? Promise.all([import('@dicebear/core'), import('@dicebear/open-peeps')]).then(([core, style]) => ({
    draw: (look: Look) => core.createAvatar(style, { seed: 'refun', facialHairProbability: 0, maskProbability: 0, accessoriesProbability: 0, scale: 82, translateY: 4, ...look } as never).toDataUri(),
  }));
  return lib;
}

export function lookFromPeep(p: PeepLook): Look {
  return {
    head: [p.head], face: [p.face], skinColor: [p.skinColor.replace('#', '')], headContrastColor: [p.headContrastColor.replace('#', '')],
    clothingColor: [p.clothingColor.replace('#', '')], ...(p.accessories ? { accessories: [p.accessories], accessoriesProbability: 100 } : {}),
  };
}

export function usePeepUri(look: Look | null): string | null {
  const key = look ? JSON.stringify(look) : '';
  const [uri, setUri] = useState<string | null>(cache.get(key) ?? null);
  useEffect(() => {
    if (!look) { setUri(null); return; }
    if (cache.has(key)) { setUri(cache.get(key)!); return; }
    let alive = true;
    load().then((l) => {
      const u = l.draw(look);
      cache.set(key, u);
      if (alive) setUri(u);
    });
    return () => { alive = false; };
  }, [key]);
  return uri;
}

export function PeepImg({ look, alt, class: cls }: { look: Look | null; alt: string; class?: string }) {
  const uri = usePeepUri(look);
  return <span class={cls ?? 'face'}>{uri ? <img src={uri} alt={alt} /> : <span class="sr-only">{alt}</span>}</span>;
}
