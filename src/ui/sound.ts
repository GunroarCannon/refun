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

// Android Chrome starts audio late the first time: the context is made suspended, and the speaker
// takes a moment to wake. So the context is made and woken on the very first touch anywhere, with a
// silent sound, and kept awake; each sound then plays at once (owner, round 4: "it started late").
function makeContext(): AudioContext | null {
  try {
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AC) return null;
    ctx = ctx ?? new AC({ latencyHint: 'interactive' });
    return ctx;
  } catch {
    return null;
  }
}

function ac(): AudioContext | null {
  if (!enabled) return null;
  return makeContext();
}

/** Wakes audio and speech inside the first touch, which is the only time a phone allows it. */
export function unlockAudio() {
  const c = makeContext();
  if (c) {
    if (c.state !== 'running') void c.resume();
    const b = c.createBuffer(1, 1, c.sampleRate);
    const src = c.createBufferSource();
    src.buffer = b;
    src.connect(c.destination);
    src.start(0);
  }
  warmSpeech();
}

let voices: SpeechSynthesisVoice[] = [];
let speechWarm = false;
function loadVoices() {
  if ('speechSynthesis' in window) voices = speechSynthesis.getVoices();
}
/** Loads the voice list early and speaks one silent word, so the first real word is not slow. */
function warmSpeech() {
  if (speechWarm || !('speechSynthesis' in window)) return;
  speechWarm = true;
  loadVoices();
  speechSynthesis.addEventListener?.('voiceschanged', loadVoices);
  try {
    const u = new SpeechSynthesisUtterance(' ');
    u.volume = 0;
    speechSynthesis.speak(u);
  } catch { /* some browsers refuse; the real word still works */ }
}

interface Note { f: number; at?: number; ms: number; type?: OscillatorType; gain?: number; to?: number }

function play(notes: Note[]) {
  const c = ac();
  if (!c) return;
  // If the phone put audio to sleep, wake it and play straight after, not at an old time.
  if (c.state !== 'running') { void c.resume().then(() => schedule(c, notes)); return; }
  schedule(c, notes);
}

function schedule(c: AudioContext, notes: Note[]) {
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

/** Can this phone read words aloud? */
export function canSpeak(): boolean {
  return 'speechSynthesis' in window;
}

/**
 * Reads words with the phone's own voice. Prefers a voice stored on the phone (works offline),
 * then a British one. Returns false when it cannot speak, so the screen can say so.
 */
export function say(text: string): boolean {
  if (!enabled || !canSpeak()) return false;
  if (!voices.length) loadVoices();
  const english = voices.filter((v) => v.lang.toLowerCase().startsWith('en'));
  const voice = english.find((v) => v.localService && /en[-_]GB/i.test(v.lang))
    ?? english.find((v) => v.localService)
    ?? english.find((v) => /en[-_]GB/i.test(v.lang))
    ?? english[0];
  const u = new SpeechSynthesisUtterance(text);
  if (voice) u.voice = voice;
  u.lang = voice?.lang ?? 'en-GB';
  u.rate = 0.85;
  // Cancelling when nothing is playing makes Chrome on Android wait before the next word.
  if (speechSynthesis.speaking || speechSynthesis.pending) speechSynthesis.cancel();
  speechSynthesis.resume();
  speechSynthesis.speak(u);
  return true;
}

/** Every button and tappable card ticks softly when pressed, except where a screen asks for quiet. */
export function installTapSounds() {
  // Safari before iOS 13 has no pointer events, only touch events.
  const DOWN = typeof window !== 'undefined' && 'PointerEvent' in window ? 'pointerdown' : 'touchstart';
  const first = () => { unlockAudio(); document.removeEventListener(DOWN, first, true); document.removeEventListener('keydown', first, true); };
  document.addEventListener(DOWN, first, true);
  document.addEventListener('keydown', first, true);
  document.addEventListener(DOWN, (e) => {
    const el = (e.target as HTMLElement | null)?.closest?.('.btn, .chip, .tabs a, .tapcard, .swatch, .heads button, .palette button, .stop, .syl, .door, .ordercard button, .simctl');
    if (!el || el.closest('[data-quiet]') || (el as HTMLButtonElement).disabled) return;
    sound.tap();
  }, { passive: true });
}
