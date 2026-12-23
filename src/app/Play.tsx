// Play: the six games. Each one uses the same skills and review rules, so playing counts as studying.
import { caseFiles, formulaQuestions, putInOrder, stressWords, twoDoors } from '../data/content';
import { Tabs } from '../ui/Tabs';

const GAMES = [
  { path: 'village-people', glyph: 'VP', name: 'Village People', trains: 'Your missed questions from this week, as a boss round.', ready: true },
  { path: 'which-formula', glyph: 'f(x)', name: 'Which Formula?', trains: 'Choosing the method, the hard part of a calculation.', ready: formulaQuestions.length > 0 },
  { path: 'case-file', glyph: '?', name: 'Case File', trains: 'Using several facts together to solve a mystery.', ready: caseFiles.length > 0 },
  { path: 'stress-test', glyph: 'Ab', name: 'Stress Test', trains: 'Word stress, for the oral English questions.', ready: stressWords.length > 0 },
  { path: 'put-in-order', glyph: '123', name: 'Put It in Order', trains: 'Processes and sequences.', ready: putInOrder.length > 0 },
  { path: 'two-doors', glyph: 'L R', name: 'Two Doors', trains: 'Fast sorting of things that get confused.', ready: twoDoors.length > 0 },
];

export function Play() {
  return (
    <>
      <main class="screen">
        <h1>Play</h1>
        <p class="quiet">Each game is under three minutes, works offline and with sound off, and counts as study.</p>
        <div class="stack">
          {GAMES.map((g) => (
            <a key={g.path} class="card tapcard gamecard" href={g.ready ? `#/play/${g.path}` : undefined} aria-disabled={!g.ready} style={{ textDecoration: 'none', opacity: g.ready ? 1 : 0.5 }}>
              <span class="glyph" aria-hidden="true">{g.glyph}</span>
              <span><b>{g.name}</b><span class="small quiet" style={{ display: 'block' }}>{g.ready ? g.trains : 'Waiting for checked content.'}</span></span>
            </a>
          ))}
        </div>
      </main>
      <Tabs here="play" />
    </>
  );
}
