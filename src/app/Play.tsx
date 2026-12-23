// Play: rivals, the lab and the games. Everything here uses the same skills and review rules,
// so playing counts as studying.
import { caseFiles, formulaQuestions, putInOrder, rivals, stressWords, twoDoors } from '../data/content';
import { SIMS } from '../game/lab';
import { PeepImg } from '../ui/Peep';
import { Kiki } from '../game/Teach';
import { Tabs } from '../ui/Tabs';

const GAMES = [
  { path: 'village-people', glyph: 'VP', name: 'Village People', trains: 'Your missed questions from this week, as a boss round.', ready: true },
  { path: 'which-formula', glyph: 'f(x)', name: 'Which Formula?', trains: 'Choosing the method, the hard part of a calculation.', ready: formulaQuestions.length > 0 },
  { path: 'case-file', glyph: '?', name: 'Case File', trains: 'Using several facts together to solve a mystery.', ready: caseFiles.length > 0 },
  { path: 'stress-test', glyph: 'Ab', name: 'Stress Test', trains: 'Word stress, for the oral English questions.', ready: stressWords.length > 0 },
  { path: 'put-in-order', glyph: '123', name: 'Put It in Order', trains: 'Processes and sequences.', ready: putInOrder.length > 0 },
  { path: 'two-doors', glyph: 'L R', name: 'Two Doors', trains: 'Fast sorting of things that get confused.', ready: twoDoors.length > 0 },
];

/** Small drawings for the lab cards. */
const MINI: Record<string, preact.JSX.Element> = {
  projectile: <path d="M8 44 Q50 -6 92 44" fill="none" stroke="#141414" stroke-width="3" stroke-dasharray="5 4" />,
  gas: <g fill="none" stroke="#141414" stroke-width="3"><rect x="14" y="12" width="64" height="32" rx="4" /><line x1="58" y1="12" x2="58" y2="44" /><circle cx="26" cy="22" r="3" /><circle cx="40" cy="34" r="3" /><circle cx="34" cy="20" r="3" /></g>,
  waves: <path d="M6 28 Q18 8 30 28 T54 28 T78 28 T102 28" fill="none" stroke="#141414" stroke-width="3" />,
  circuit: <g fill="none" stroke="#141414" stroke-width="3"><rect x="16" y="10" width="68" height="36" rx="4" /><circle cx="84" cy="28" r="8" fill="#fff" /></g>,
  pendulum: <g stroke="#141414" stroke-width="3"><line x1="30" y1="6" x2="70" y2="6" /><line x1="50" y1="6" x2="64" y2="40" /><circle cx="64" cy="42" r="7" fill="#fff" /></g>,
  lens: <g fill="none" stroke="#141414" stroke-width="3"><line x1="6" y1="30" x2="94" y2="30" /><path d="M50 6 Q60 30 50 52 Q40 30 50 6" fill="#fff" /></g>,
  'half-life': <g stroke="#141414" stroke-width="2.5">{[0, 1, 2, 3, 4, 5].map((i) => <circle key={i} cx={20 + i * 12} cy={22 + (i % 2) * 12} r="5" fill={i < 3 ? '#fff' : 'none'} stroke-dasharray={i < 3 ? undefined : '2 2'} />)}</g>,
  ph: <g fill="none" stroke="#141414" stroke-width="3">{[0, 1, 2].map((i) => <path key={i} d={`M${24 + i * 22} 8 V40 a6 6 0 0 0 12 0 V8`} fill="#fff" />)}</g>,
};

export function Play() {
  return (
    <>
      <main class="screen">
        <h1>Play</h1>
        <p class="quiet">Everything here counts as study, works offline and with sound off.</p>

        <h2>Rivals</h2>
        <a class="card tapcard rivalcard" href="#/play/duel" style={{ textDecoration: 'none' }}>
          <span class="row" style={{ gap: '0' }}>{rivals.map((r, i) => <span key={r.id} style={{ marginLeft: i ? '-14px' : 0 }}><PeepImg look={r.look} alt={r.name} class="face small" /></span>)}</span>
          <span class="rival-text"><b>Duel a rival</b><span class="small quiet" style={{ display: 'block' }}>Ten questions each. They get smarter every week.</span></span>
        </a>

        <h2>Teach</h2>
        <a class="card tapcard teachcard" href="#/play/teach" style={{ textDecoration: 'none' }}>
          <span class="teachcard-face" aria-hidden="true"><Kiki mood="idle" size={64} /></span>
          <span class="rival-text"><b>Teach Kiki</b><span class="small quiet" style={{ display: 'block' }}>Kiki knows nothing. Explain a topic by talking or typing, then Kiki sits a quiz on your words. Its score is your score.</span></span>
        </a>

        <h2>Lab</h2>
        <div class="labgrid stagger">
          {SIMS.map(({ meta }) => (
            <a key={meta.id} class="card tapcard labcard" href={`#/play/lab/${meta.id}`} style={{ textDecoration: 'none', ['--loud' as string]: `var(--${meta.subject})` }}>
              <span class="mini" aria-hidden="true"><svg viewBox="0 0 100 52">{MINI[meta.id]}</svg></span>
              <b>{meta.title}</b>
              <span class="small quiet">{meta.blurb}</span>
            </a>
          ))}
        </div>

        <h2>Games</h2>
        <div class="stack stagger">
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
