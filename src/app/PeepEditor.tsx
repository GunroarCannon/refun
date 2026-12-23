// Her own Peep: hair or head covering, face, glasses, and colours (docs/04). Only a drawing, kept on the phone.
import { useMemo, useState } from 'preact/hooks';
import { shuffle } from '../core/random';
import type { PeepLook } from '../data/settings';
import { PeepImg, lookFromPeep } from '../ui/Peep';
import { go, useStore } from './store';

// Styles that read well at phone size. Left out: hats, grey styles for older people, the half-shaved and one-sided ones.
const HEADS = 'bantuKnots cornrows cornrows2 afro longAfro twists twists2 dreads1 dreads2 buns bun bun2 hijab turban longCurly medium1 medium2 medium3 mediumBangs mediumBangs3 mediumStraight bangs bangs2 longBangs short1 short2 short3 short5 shaved1 shaved2 flatTop flatTopLong pomp mohawk noHair1'.split(' ');
const FACES = ['smile', 'calm', 'cheeky', 'smileBig', 'cute', 'driven', 'explaining', 'serious', 'solemn', 'awe', 'smileTeethGap', 'eyesClosed'];
// A wide range of real skin tones, with no "default" one.
const SKIN = ['#3b2219', '#4f2d1f', '#694d3d', '#7a4a2b', '#8d5524', '#ae5d29', '#c68642', '#d08b5b', '#e0ac69', '#edb98a', '#f1c27d', '#ffdbb4'];
const HAIR = ['#2c1b18', '#4a312c', '#724133', '#a55728', '#b58143', '#d6b370', '#c93305', '#e8e1e1', '#f59797', '#ecdcbf'];
const CLOTHES = ['#e78276', '#ffcf77', '#fdea6b', '#78e185', '#9ddadb', '#8fa7df', '#e279c7', '#141414'];
const GLASSES: (string | null)[] = [null, 'glasses', 'glasses2', 'glasses3', 'glasses4', 'sunglasses'];

export function PeepEditor() {
  const store = useStore();
  const start = useMemo<PeepLook>(() => store.settings.peep ?? {
    head: shuffle(['bantuKnots', 'cornrows', 'afro', 'twists', 'hijab', 'buns'], String(Math.random()))[0],
    face: 'smile', skinColor: shuffle(SKIN, String(Math.random()))[0], headContrastColor: '#2c1b18', clothingColor: '#ffcf77', accessories: null,
  }, []);
  const [p, setP] = useState<PeepLook>(start);
  const [tab, setTab] = useState<'hair' | 'face' | 'colours'>('hair');
  const set = (patch: Partial<PeepLook>) => setP({ ...p, ...patch });
  const firstTime = !store.settings.peep;

  return (
    <main class="screen bare">
      <h1>{firstTime ? 'Make your Peep' : 'Your Peep'}</h1>
      <p class="quiet">A drawing of you, or anyone you like. It is kept on this phone only.</p>
      <PeepImg look={lookFromPeep(p)} alt="Your Peep" class="peepbig" />
      <div class="subjects" role="group" aria-label="Change" style={{ gridTemplateColumns: 'repeat(3, 1fr)', marginTop: '16px' }}>
        {(['hair', 'face', 'colours'] as const).map((k) => <button key={k} class="chip" aria-pressed={tab === k} onClick={() => setTab(k)}>{k === 'hair' ? 'Hair' : k === 'face' ? 'Face' : 'Colours'}</button>)}
      </div>
      {tab === 'hair' && (
        <div class="heads" role="group" aria-label="Hair or head covering">
          {HEADS.map((h) => (
            <button key={h} aria-pressed={p.head === h} aria-label={h} onClick={() => set({ head: h })}>
              <PeepImg look={lookFromPeep({ ...p, head: h })} alt="" class="" />
            </button>
          ))}
        </div>
      )}
      {tab === 'face' && (
        <>
          <div class="heads" role="group" aria-label="Face">
            {FACES.map((f) => (
              <button key={f} aria-pressed={p.face === f} aria-label={f} onClick={() => set({ face: f })}>
                <PeepImg look={lookFromPeep({ ...p, face: f })} alt="" class="" />
              </button>
            ))}
          </div>
          <h3>Glasses</h3>
          <div class="heads" role="group" aria-label="Glasses">
            {GLASSES.map((g) => (
              <button key={String(g)} aria-pressed={p.accessories === g} aria-label={g ?? 'none'} onClick={() => set({ accessories: g })}>
                <PeepImg look={lookFromPeep({ ...p, accessories: g })} alt="" class="" />
              </button>
            ))}
          </div>
        </>
      )}
      {tab === 'colours' && (
        <>
          <h3>Skin</h3>
          <div class="swatches" role="group" aria-label="Skin">{SKIN.map((c) => <button key={c} class="swatch" style={{ background: c }} aria-pressed={p.skinColor === c} aria-label={`Skin ${c}`} onClick={() => set({ skinColor: c })} />)}</div>
          <h3>Hair</h3>
          <div class="swatches" role="group" aria-label="Hair colour">{HAIR.map((c) => <button key={c} class="swatch" style={{ background: c }} aria-pressed={p.headContrastColor === c} aria-label={`Hair ${c}`} onClick={() => set({ headContrastColor: c })} />)}</div>
          <h3>Clothes</h3>
          <div class="swatches" role="group" aria-label="Clothes">{CLOTHES.map((c) => <button key={c} class="swatch" style={{ background: c }} aria-pressed={p.clothingColor === c} aria-label={`Clothes ${c}`} onClick={() => set({ clothingColor: c })} />)}</div>
        </>
      )}
      <button class="btn main" style={{ marginTop: '20px' }} onClick={async () => { await store.saveSettings({ peep: p }); go(firstTime ? 'today' : 'settings'); }}>Save</button>
      <button class="btn quietbtn wide" onClick={() => go(firstTime ? 'today' : 'settings')}>{firstTime ? 'Skip for now' : 'Cancel'}</button>
    </main>
  );
}
