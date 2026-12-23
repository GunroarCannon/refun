// Sounds, made on the phone with Web Audio, so there is nothing to download and they work offline.
// Soft and short. Never on the question screen before she answers (docs/04). The app is complete with sound off.
let ctx: AudioContext | null = null;
let enabled = true;

export function setSound(on: boolean) {
  enabled = on;
}
export function soundOn() {
  return enabled;
}

function ac(): AudioContext | null {
  if (!enabled) return null;
  try {
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AC) return null;
    ctx = ctx ?? new AC();
    if (ctx.state === 'suspended') void ctx.resume();
    return ctx;
  } catch {
    return null;
  }
}

interface Note { f: number; at?: number; ms: number; type?: OscillatorType; gain?: number; to?: number }

function play(notes: Note[]) {
  const c = ac();
  if (!c) return;
  const t0 = c.currentTime + 0.005;
  for (const n of notes) {
    const o = c.createOscillator();
    const g = c.createGain();
    const start = t0 + (n.at ?? 0) / 1000;
    const end = start + n.ms / 1000;
    o.type = n.type ?? 'sine';
    o.frequency.setValueAtTime(n.f, start);
    if (n.to) o.frequency.exponentialRampToValueAtTime(n.to, end);
    g.gain.setValueAtTime(0.0001, start);
    g.gain.exponentialRampToValueAtTime(n.gain ?? 0.08, start + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, end);
    o.connect(g).connect(c.destination);
    o.start(start);
    o.stop(end + 0.02);
  }
}

function noise(ms: number, gain = 0.05, from = 1200, to = 300) {
  const c = ac();
  if (!c) return;
  const len = Math.floor((c.sampleRate * ms) / 1000);
  const buf = c.createBuffer(1, len, c.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = c.createBufferSource();
  src.buffer = buf;
  const f = c.createBiquadFilter();
  f.type = 'bandpass';
  f.frequency.setValueAtTime(from, c.currentTime);
  f.frequency.exponentialRampToValueAtTime(to, c.currentTime + ms / 1000);
  const g = c.createGain();
  g.gain.value = gain;
  src.connect(f).connect(g).connect(c.destination);
  src.start();
}

export const sound = {
  /** A button press. */
  tap: () => play([{ f: 700, ms: 45, gain: 0.04, type: 'triangle' }]),
  /** Right: two notes going up. */
  pop: () => play([{ f: 660, ms: 110, gain: 0.07 }, { f: 990, at: 70, ms: 160, gain: 0.07 }]),
  /** Wrong: a soft low thud, never harsh. */
  thud: () => play([{ f: 150, ms: 200, type: 'triangle', gain: 0.12, to: 90 }]),
  /** Something springy. */
  boing: () => play([{ f: 260, ms: 260, type: 'sine', gain: 0.07, to: 520 }]),
  /** A screen or card sliding in. */
  whoosh: () => noise(180, 0.035, 2400, 500),
  /** Village People hand a mark back. */
  coin: () => play([{ f: 988, ms: 70, type: 'square', gain: 0.025 }, { f: 1319, at: 60, ms: 160, type: 'square', gain: 0.025 }]),
  /** Two Doors: a door swings. */
  door: () => { noise(120, 0.03, 900, 200); play([{ f: 220, ms: 120, type: 'triangle', gain: 0.05, to: 160 }]); },
  /** The end of a session or a game. */
  done: () => play([{ f: 523, ms: 140 }, { f: 659, at: 110, ms: 140 }, { f: 784, at: 220, ms: 260 }]),
  /** A topic becomes Solid, or a rival is beaten: the one big moment. */
  fanfare: () => play([{ f: 523, ms: 120, type: 'triangle' }, { f: 659, at: 100, ms: 120, type: 'triangle' }, { f: 784, at: 200, ms: 120, type: 'triangle' }, { f: 1047, at: 300, ms: 420, type: 'triangle', gain: 0.09 }]),
  /** The last seconds of a timed game. */
  tick: () => play([{ f: 1200, ms: 30, type: 'square', gain: 0.02 }]),
};

/** Reads words with the phone's own voice (it works offline on iPhone). Prefers a British voice. */
export function say(text: string) {
  if (!enabled || !('speechSynthesis' in window)) return;
  const voices = speechSynthesis.getVoices();
  const voice = voices.find((v) => v.lang === 'en-GB') ?? voices.find((v) => v.lang.startsWith('en'));
  const u = new SpeechSynthesisUtterance(text);
  if (voice) u.voice = voice;
  u.lang = voice?.lang ?? 'en-GB';
  u.rate = 0.85;
  speechSynthesis.cancel();
  speechSynthesis.speak(u);
}

/** Every button and tappable card ticks softly when pressed, except where a screen asks for quiet. */
export function installTapSounds() {
  document.addEventListener('pointerdown', (e) => {
    const el = (e.target as HTMLElement | null)?.closest?.('.btn, .chip, .tabs a, .tapcard, .swatch, .heads button, .palette button, .stop, .syl, .door, .ordercard button, .simctl');
    if (!el || el.closest('[data-quiet]') || (el as HTMLButtonElement).disabled) return;
    sound.tap();
  }, { passive: true });
}
