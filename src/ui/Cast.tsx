import { castById, cast } from '../data/content';
import { pick } from '../core/random';
import { PeepImg } from './Peep';

export function line(kind: string, seed: string, vars: Record<string, string | number> = {}): string {
  const list = cast.lines[kind] ?? [];
  if (!list.length) return '';
  return pick(list, seed).replace(/\{(\w+)\}/g, (_, k) => String(vars[k] ?? ''));
}

export function CastFace({ id, small }: { id: string; small?: boolean }) {
  const c = castById.get(id);
  if (!c) return null;
  return <PeepImg look={c.look} alt={c.name} class={small ? 'face small' : 'face'} />;
}

export function CastSays({ id, text }: { id: string; text: string }) {
  const c = castById.get(id);
  if (!c || !text) return null;
  return (
    <div class="bubble-row">
      <CastFace id={id} />
      <div class="bubble">
        <div class="small quiet">{c.name}</div>
        <div class="speech">{text}</div>
      </div>
    </div>
  );
}
