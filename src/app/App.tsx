import { useEffect, useState } from 'preact/hooks';
import { getKV } from '../data/repo';
import { CaseFile } from '../game/CaseFile';
import { PutInOrder } from '../game/PutInOrder';
import { StressTest } from '../game/StressTest';
import { TwoDoors } from '../game/TwoDoors';
import { VillagePeople } from '../game/VillagePeople';
import { WhichFormula } from '../game/WhichFormula';
import { Duel } from '../game/Duel';
import { Teach } from '../game/Teach';
import { SIMS } from '../game/lab';
import { setSound } from '../ui/sound';
import { FirstRun } from './FirstRun';
import { Hall } from './Hall';
import { Home } from './Home';
import { Install, isInstalled, isIPhone } from './Install';
import { MockResult } from './MockResult';
import { MockRun } from './MockRun';
import { PeepEditor } from './PeepEditor';
import { Play } from './Play';
import { Session } from './Session';
import { Details, Settings } from './Settings';
import { About } from './About';
import { Topics, TopicPage } from './Topics';
import { useRoute, useStore } from './store';

export function App() {
  const store = useStore();
  const route = useRoute();
  // In a browser tab: an iPhone sees the Home Screen guide first, with a way to carry on here.
  // Anything else goes straight in, so a laptop works too (docs/00, decision 37).
  const [inBrowser, setInBrowser] = useState<boolean | null>(null);
  useEffect(() => { getKV('useInBrowser', false).then((v) => setInBrowser(v || !isIPhone())); }, []);
  useEffect(() => { setSound(store.settings.sound); }, [store.settings.sound]);

  if (!store.ready || inBrowser === null) return <main class="screen bare" aria-busy="true" />;

  if (!isInstalled() && !inBrowser) return <Install onUseHere={() => setInBrowser(true)} />;

  const [head, a] = route;
  if (head === 'details') return <Details />;
  if (head === 'about') return <About />;
  if (!store.settings.firstRunDone) return <FirstRun />;
  if (head === 'session' && a) return <Session id={a} />;
  if (!store.settings.lookAroundDone) return <FirstRun />;
  switch (head) {
    case 'topics': return <Topics subject={a} />;
    case 'topic': return <TopicPage code={a} />;
    case 'play':
      switch (a) {
        case 'village-people': return <VillagePeople />;
        case 'which-formula': return <WhichFormula />;
        case 'two-doors': return <TwoDoors />;
        case 'put-in-order': return <PutInOrder />;
        case 'stress-test': return <StressTest />;
        case 'case-file': return <CaseFile />;
        case 'duel': return <Duel />;
        case 'teach': return <Teach />;
        case 'lab': { const sim = SIMS.find((x) => x.meta.id === route[2]); return sim ? <sim.View /> : <Play />; }
        default: return <Play />;
      }
    case 'hall':
      if (a === 'run') return <MockRun id={route[2]} />;
      if (a === 'result') return <MockResult id={route[2]} />;
      return <Hall />;
    case 'settings': return <Settings />;
    case 'peep': return <PeepEditor />;
    default: return <Home />;
  }
}
