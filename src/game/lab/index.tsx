import { Circuit, circuitMeta } from './Circuit';
import { Gas, gasMeta } from './Gas';
import { HalfLife, halfLifeMeta } from './HalfLife';
import { Lens, lensMeta } from './Lens';
import { Pendulum, pendulumMeta } from './Pendulum';
import { Ph, phMeta } from './Ph';
import { Projectile, projectileMeta } from './Projectile';
import { Waves, wavesMeta } from './Waves';
import type { SimMeta } from './common';

export const SIMS: { meta: SimMeta; View: () => preact.JSX.Element }[] = [
  { meta: projectileMeta, View: Projectile },
  { meta: gasMeta, View: Gas },
  { meta: wavesMeta, View: Waves },
  { meta: circuitMeta, View: Circuit },
  { meta: pendulumMeta, View: Pendulum },
  { meta: lensMeta, View: Lens },
  { meta: halfLifeMeta, View: HalfLife },
  { meta: phMeta, View: Ph },
];
