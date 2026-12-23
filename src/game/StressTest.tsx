// Stress Test: a word in syllables. Tap the strong one. It bounces, and the phone says it (docs/05).
// The phone's voice is only a helper: the answer comes from the checked content, never from the voice.
import { useState } from 'preact/hooks';
import { shuffle } from '../core/random';
import { stressWords } from '../data/content';
import { makeAttempt } from '../app/actions';
import { now, useStore } from '../app/store';
import { say, sound } from '../ui/sound';
import { GameEnd, GameShell, type Missed } from './common';

export function StressTest() {
  const store = useStore();
  const [round, setRound] = useState(0);
  const [list] = useState(() => shuffle(stressWords, String(now())).slice(0, 8));
  const [words, setWords] = useState(list);
  const [i, setI] = useState(0);
  const [tapped, setTapped] = useState<number | null>(null);
  const [missed, setMissed] = useState<Missed[]>([]);

  if (!stressWords.length) return <GameShell title="Stress Test"><p>No checked words yet.</p></GameShell>;
  if (i >= words.length) {
    return <GameShell title="Stress Test" loud="english"><GameEnd headline={`${words.length - missed.length} of ${words.length} stressed right.`} missed={missed} again={() => { setWords(shuffle(stressWords, `${now()}${round}`).slice(0, 8)); setRound(round + 1); setI(0); setMissed([]); setTapped(null); }} /></GameShell>;
  }
  const w = words[i];
  const shown = (k: number) => (k === w.stressed ? w.syllables[k].toUpperCase() : w.syllables[k].toLowerCase());

  async function tap(k: number) {
    if (tapped !== null) return;
    setTapped(k);
    const ok = k === w.stressed;
    (ok ? sound.pop : sound.thud)();
    if (store.settings.sound) say(w.word);
    await store.record(makeAttempt({ id: w.id, skill: w.skill, topic: w.topic, subject: w.subject }, { chosen: String(k), correct: ok, sure: null }, { day: store.today, source: 'game' }));
    if (!ok) setMissed((m) => [...m, { text: w.word, answer: w.syllables.map((_, j) => shown(j)).join(''), why: w.why }]);
  }

  return (
    <GameShell title="Stress Test" loud="english">
      <p class="small quiet">{i + 1} of {words.length}. Which syllable is strong?</p>
      {w.clue && <p class="center"><b>{w.clue}</b></p>}
      <div class="syllables" role="group" aria-label={w.word}>
        {w.syllables.map((s, k) => (
          <button key={k} class={`syl${tapped !== null && k === w.stressed ? ' bounce' : ''}`} onClick={() => tap(k)} aria-label={`${s}, syllable ${k + 1}`}>
            {tapped !== null ? shown(k) : s.toLowerCase()}
          </button>
        ))}
      </div>
      {tapped !== null && (
        <div role="status" class="stack">
          <p><b style={{ color: tapped === w.stressed ? 'var(--right)' : 'var(--wrong)' }}>{tapped === w.stressed ? '\u2713 Yes.' : 'x Not that one.'}</b> {w.why}</p>
          <button class="btn main" onClick={() => { setI(i + 1); setTapped(null); }} autoFocus>Next</button>
        </div>
      )}
    </GameShell>
  );
}
