// Case File: Inspector Why has a mystery. One clue at a time. Name the culprit, or ask for another clue.
// Fewer clues means a better ending (docs/05).
import { useState } from 'preact/hooks';
import { caseFiles, type CaseFile as Case } from '../data/content';
import { makeAttempt } from '../app/actions';
import { go, useStore } from '../app/store';
import { CastSays, line } from '../ui/Cast';
import { RichText } from '../ui/RichText';
import { sound } from '../ui/sound';
import { GameShell } from './common';

export function CaseFile() {
  const store = useStore();
  const [c, setC] = useState<Case | null>(null);
  const [shown, setShown] = useState(1);
  const [naming, setNaming] = useState(false);
  const [named, setNamed] = useState<string | null>(null);

  if (!c) {
    return (
      <GameShell title="Case File">
        <h1>Case File</h1>
        {store.settings.humour !== 'off' && <CastSays id="inspector" text={line('caseIntro', store.today)} />}
        <div class="stack">
          {caseFiles.map((x) => <button key={x.id} class="btn wide" style={{ justifyContent: 'flex-start' }} onClick={() => { setC(x); setShown(1); setNaming(false); setNamed(null); }}>{x.title}</button>)}
          {!caseFiles.length && <p class="quiet">No checked cases yet.</p>}
        </div>
      </GameShell>
    );
  }

  const ok = named === c.culprit;
  async function accuse(id: string) {
    setNamed(id);
    (id === c!.culprit ? sound.pop : sound.thud)();
    await store.record(makeAttempt({ id: c!.id, skill: c!.skill, topic: c!.topic, subject: c!.subject }, { chosen: id, correct: id === c!.culprit, sure: null }, { day: store.today, source: 'game' }));
  }

  return (
    <GameShell title="Case File" loud={c.subject}>
      <h1 style={{ fontSize: '1.4rem' }}>{c.title}</h1>
      <p>{c.intro}</p>
      {c.clues.slice(0, shown).map((clue, k) => <div key={k} class="clue"><span class="small quiet">Clue {k + 1}</span><div><RichText text={clue} /></div></div>)}
      {named === null && !naming && (
        <div class="stack" style={{ marginTop: '14px' }}>
          <button class="btn main" onClick={() => setNaming(true)}>Name the culprit</button>
          {shown < c.clues.length && <button class="btn wide" onClick={() => setShown(shown + 1)}>Another clue</button>}
        </div>
      )}
      {naming && named === null && (
        <div class="stack" style={{ marginTop: '14px' }}>
          <p><b>Who did it?</b></p>
          {c.suspects.map((s) => <button key={s.id} class="opt" onClick={() => accuse(s.id)}><RichText text={s.name} /></button>)}
          <button class="linkbtn" onClick={() => setNaming(false)}>Not yet</button>
        </div>
      )}
      {named !== null && (
        <div class="stack" style={{ marginTop: '14px' }} role="status">
          <p class="title" style={{ fontSize: '1.3rem' }}>{ok ? c.endings[Math.min(shown - 1, c.endings.length - 1)] : 'Wrong suspect. They walk free, and so does the real one.'}</p>
          <p>The culprit: <b><RichText text={c.suspects.find((s) => s.id === c.culprit)!.name} /></b>. <RichText text={c.why} /></p>
          {!ok && <p class="quiet"><RichText text={c.suspects.find((s) => s.id === named)!.why} /></p>}
          <h3>Why not the others</h3>
          {c.suspects.filter((s) => s.id !== c.culprit).map((s) => <p key={s.id} class="small"><b><RichText text={s.name} /></b>: <RichText text={s.why} /></p>)}
          <button class="btn main" onClick={() => go('play')}>Done</button>
          <button class="btn quietbtn wide" onClick={() => setC(null)}>Another case</button>
        </div>
      )}
    </GameShell>
  );
}
