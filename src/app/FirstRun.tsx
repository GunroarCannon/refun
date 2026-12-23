// First time, after installing: three questions only (docs/03). No account, no email, no name.
import { useState } from 'preact/hooks';
import { daysBetween } from '../core/dates';
import { askToPersist } from '../data/repo';
import { go, useStore } from './store';
import { startLookAround } from './actions';
import { BringProgress } from '../ui/MoveProgress';

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const CUES = ['I eat', 'I get home from school', 'I bathe', 'I wash the plates', 'I finish my homework'];

export function FirstRun() {
  const store = useStore();
  const { settings } = store;
  const [step, setStep] = useState(0);
  const [bring, setBring] = useState(false);
  const [examDay, setExamDay] = useState(settings.examDay);
  const [days, setDays] = useState<number[]>(settings.studyDays);
  const [cue, setCue] = useState(settings.ifThen);

  async function finish() {
    await askToPersist();
    await store.saveSettings({ examDay, studyDays: days, ifThen: cue.trim(), firstRunDone: true });
  }

  return (
    <main class="screen bare">
      <div class="dots" aria-label={`Step ${Math.min(step + 1, 3)} of 3`}>{[0, 1, 2].map((i) => <i key={i} class={i <= step ? 'on' : ''} />)}</div>
      {step === 0 && (
        <>
          <h1>When is your exam?</h1>
          <p>Plan for 15 March, the earliest day. Change it when your slip arrives.</p>
          <label class="field"><span>Exam date</span>
            <input class="input" type="date" value={examDay} min={store.today} onInput={(e) => setExamDay((e.target as HTMLInputElement).value)} />
          </label>
          {examDay && <p class="quiet">{daysBetween(store.today, examDay)} days from today.</p>}
          <button class="btn main" disabled={!examDay} onClick={() => setStep(1)}>Next</button>
          <div class="card" style={{ marginTop: '26px' }}>
            <b>Used Re:Fun before?</b>
            <p class="small quiet" style={{ marginTop: '2px' }}>On another phone, or at another web address. Bring your progress across with a backup file or a transfer code.</p>
            {bring ? <BringProgress /> : <button class="btn wide" onClick={() => setBring(true)}>Bring my progress</button>}
          </div>
        </>
      )}
      {step === 1 && (
        <>
          <h1>Which days can you study?</h1>
          <p>Pick the days that are realistic. Rest days are part of the plan.</p>
          <div class="row wrap" style={{ margin: '16px 0' }} role="group" aria-label="Study days">
            {DAYS.map((d, i) => (
              <button key={d} class="chip" aria-pressed={days.includes(i)} onClick={() => setDays(days.includes(i) ? days.filter((x) => x !== i) : [...days, i].sort())}>{d}</button>
            ))}
          </div>
          <button class="btn main" disabled={!days.length} onClick={() => setStep(2)}>Next</button>
        </>
      )}
      {step === 2 && (
        <>
          <h1>When will you study?</h1>
          <p>Tie it to something you already do every day. Then you don't have to wait until you feel like it.</p>
          <div class="paperstack cue-card" aria-live="polite">
            <span class="kicker">Your plan</span>
            <p class="cue-line">After <span class={`cue-slot${cue.trim() ? ' filled' : ''}`}>{cue.trim() || '...'}</span>, I do one session.</p>
          </div>
          <p class="small quiet" style={{ marginTop: '22px' }}>Pick one, or write your own.</p>
          <div class="cue-chips">{CUES.map((c) => <button key={c} class="chip" aria-pressed={cue === c} onClick={() => setCue(c)}>{c}</button>)}</div>
          <label class="field"><span class="sr-only">Your own cue</span>
            <input class="input" value={CUES.includes(cue) ? '' : cue} placeholder="Write your own, such as: I finish my chores" onInput={(e) => setCue((e.target as HTMLInputElement).value)} />
          </label>
          <p class="quiet small">Put the same sentence in your phone's Reminders app too. Re:Fun cannot send reminders.</p>
          <button class="btn main" style={{ marginTop: '10px' }} disabled={!cue.trim()} onClick={async () => { await finish(); setStep(3); }}>Next</button>
        </>
      )}
      {step === 3 && (
        <>
          <h1>A look around</h1>
          <p>Twenty questions, five from each subject. This is to find out where to start. You are meant to not know some.</p>
          <p class="quiet">No score at the end. Everything you miss comes back later.</p>
          <button class="btn main" onClick={async () => go(`session/${await startLookAround(store)}`)}>Start the look around</button>
          <button class="btn quietbtn wide" onClick={async () => { await store.saveSettings({ lookAroundDone: true }); go('peep'); }}>Skip it for now</button>
        </>
      )}
    </main>
  );
}
