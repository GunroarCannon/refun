// First time: a welcome, then three questions only (docs/03). No account, no email, no name.
// Bold and moving on purpose (owner, round 4): layered cards, big numbers, each step sliding in.
import { useState } from 'preact/hooks';
import { addDays, daysBetween } from '../core/dates';
import { askToPersist } from '../data/repo';
import { go, useStore } from './store';
import { startLookAround } from './actions';
import { BringProgress } from '../ui/MoveProgress';
import { CastFace } from '../ui/Cast';
import { PeepImg } from '../ui/Peep';
import { rivals } from '../data/content';
import { Confetti } from '../ui/Confetti';

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const CUES = ['I eat', 'I get home from school', 'I bathe', 'I wash the plates', 'I finish my homework'];
const SUBJECT_CARDS = [
  { name: 'Use of English', cls: 'english', tilt: -9 },
  { name: 'Biology', cls: 'biology', tilt: 5 },
  { name: 'Chemistry', cls: 'chemistry', tilt: -4 },
  { name: 'Physics', cls: 'physics', tilt: 8 },
];

function StepHead({ step, onBack, tone }: { step: number; onBack: () => void; tone: string }) {
  return (
    <div class={`fr-head ${tone}`}>
      <svg class="fr-wave" viewBox="0 0 400 120" preserveAspectRatio="none" aria-hidden="true">
        <path d="M0 0H400V78C340 112 270 64 200 86C130 108 60 118 0 92Z" />
      </svg>
      <button class="fr-back" onClick={onBack} aria-label="Back">
        <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" /></svg>
      </button>
      <div class="fr-progress" aria-label={`Step ${step} of 3`}>
        {[1, 2, 3].map((i) => <i key={i} class={i < step ? 'done' : i === step ? 'on' : ''}>{i < step ? '\u2713' : i}</i>)}
      </div>
    </div>
  );
}

export function FirstRun() {
  const store = useStore();
  const { settings } = store;
  const [step, setStep] = useState(settings.firstRunDone ? 4 : 0);
  const [bring, setBring] = useState(false);
  const [examDay, setExamDay] = useState(settings.examDay);
  const [days, setDays] = useState<number[]>(settings.studyDays);
  const [cue, setCue] = useState(settings.ifThen);
  const [party, setParty] = useState(false);

  async function finish() {
    await askToPersist();
    await store.saveSettings({ examDay, studyDays: days, ifThen: cue.trim(), firstRunDone: true });
  }

  const left = examDay ? daysBetween(store.today, examDay) : 0;
  const weeks = Math.max(1, Math.round(left / 7));
  const sessions = weeks * days.length;

  return (
    <main class="screen bare firstrun">
      {party && <Confetti />}
      <div key={step} class="fr-step">
        {step === 0 && (
          <>
            <div class="fr-hero">
              <svg class="fr-blob" viewBox="0 0 400 300" preserveAspectRatio="none" aria-hidden="true">
                <path d="M0 0H400V232C352 284 284 250 214 268C140 287 72 300 0 262Z" />
              </svg>
              <div class="fr-orbit" aria-hidden="true">
                {SUBJECT_CARDS.map((c, i) => (
                  <span key={c.cls} class={`fr-sticker ${c.cls}`} style={{ '--i': i, '--tilt': `${c.tilt}deg` } as unknown as string}>{c.name}</span>
                ))}
                <div class="fr-face"><CastFace id="bisi" /></div>
                {rivals.slice(0, 3).map((r, i) => (
                  <span key={r.id} class="fr-peek" style={{ '--i': i } as unknown as string}><PeepImg look={r.look} alt="" class="face small" /></span>
                ))}
              </div>
              <div class="fr-brand">Re:Fun</div>
            </div>
            <h1 class="fr-title">JAMB, a little every day</h1>
            <p class="fr-lead">Short sessions, games and real mock papers. Everything works with no data, and nothing about you leaves this phone.</p>
            <button class="btn main fr-go" onClick={() => setStep(1)}>Let's set it up</button>
            <p class="fr-small">Three quick questions. Under a minute.</p>
            <div class="fr-bring">
              {bring ? (
                <>
                  <p class="small" style={{ margin: '0 0 8px' }}>Bring your progress from another phone or web address, with a backup file or a transfer code.</p>
                  <BringProgress />
                </>
              ) : (
                <button class="fr-pill" onClick={() => setBring(true)}>Used Re:Fun before? <b>Bring my progress</b></button>
              )}
            </div>
          </>
        )}

        {step === 1 && (
          <>
            <StepHead step={1} onBack={() => setStep(0)} tone="tone-english" />
            <h1 class="fr-title">When is your exam?</h1>
            <p>Plan for 15 March, the earliest day. Change it when your slip arrives.</p>
            <div class="fr-count-card" aria-live="polite">
              <div class="fr-bubble"><div class="fr-bignum" key={left}>{examDay ? left : '?'}</div><span class="kicker">days to go</span></div>
              <span class="fr-under">{examDay ? `About ${weeks} week${weeks === 1 ? '' : 's'}. Plenty, if you start today.` : 'Pick a date below.'}</span>
            </div>
            <label class="field"><span>Exam date</span>
              <input class="input fr-date" type="date" value={examDay} min={store.today} onInput={(e) => setExamDay((e.target as HTMLInputElement).value)} />
            </label>
            <div class="row wrap" style={{ gap: '8px' }}>
              <button class="chip" aria-pressed={examDay === '2027-03-15'} onClick={() => setExamDay('2027-03-15')}>15 March</button>
              <button class="chip" aria-pressed={examDay === addDays(store.today, 60)} onClick={() => setExamDay(addDays(store.today, 60))}>In 2 months</button>
            </div>
            <button class="btn main fr-go" disabled={!examDay || left < 0} onClick={() => setStep(2)}>Next</button>
          </>
        )}

        {step === 2 && (
          <>
            <StepHead step={2} onBack={() => setStep(1)} tone="tone-biology" />
            <h1 class="fr-title">Which days can you study?</h1>
            <p>Pick the days that are realistic. Rest days are part of the plan.</p>
            <div class="fr-week" role="group" aria-label="Study days">
              {DAYS.map((d, i) => {
                const on = days.includes(i);
                return (
                  <button key={d} class={`fr-day${on ? ' on' : ''}`} aria-pressed={on} onClick={() => setDays(on ? days.filter((x) => x !== i) : [...days, i].sort())}>
                    <span class="fr-day-name">{d}</span>
                    <span class="fr-day-mark" aria-hidden="true">{on ? 'Study' : 'Rest'}</span>
                  </button>
                );
              })}
            </div>
            <p class="fr-stat"><b class="fr-statnum" key={days.length}>{days.length}</b> days a week, about <b class="fr-statnum" key={`s${sessions}`}>{days.length ? sessions : 0}</b> sessions before the exam.</p>
            <button class="btn main fr-go" disabled={!days.length} onClick={() => setStep(3)}>Next</button>
          </>
        )}

        {step === 3 && (
          <>
            <StepHead step={3} onBack={() => setStep(2)} tone="tone-chemistry" />
            <h1 class="fr-title">When will you study?</h1>
            <p>Tie it to something you already do every day. Then you don't have to wait until you feel like it.</p>
            <div class="paperstack cue-card" aria-live="polite">
              <span class="kicker">Your plan</span>
              <p class="cue-line">After <span class={`cue-slot${cue.trim() ? ' filled' : ''}`} key={cue}>{cue.trim() || '...'}</span>, I do one session.</p>
            </div>
            <p class="small quiet" style={{ marginTop: '22px' }}>Pick one, or write your own.</p>
            <div class="cue-chips">{CUES.map((c) => <button key={c} class="chip" aria-pressed={cue === c} onClick={() => setCue(c)}>{c}</button>)}</div>
            <label class="field"><span class="sr-only">Your own cue</span>
              <input class="input" value={CUES.includes(cue) ? '' : cue} placeholder="Write your own, such as: I finish my chores" onInput={(e) => setCue((e.target as HTMLInputElement).value)} />
            </label>
            <p class="quiet small">Put the same sentence in your phone's Reminders app too. Re:Fun cannot send reminders.</p>
            <button class="btn main fr-go" disabled={!cue.trim()} onClick={async () => { await finish(); setParty(true); setStep(4); }}>Next</button>
          </>
        )}

        {step === 4 && (
          <>
            <div class="fr-hero small">
              <svg class="fr-blob" viewBox="0 0 400 300" preserveAspectRatio="none" aria-hidden="true">
                <path d="M0 0H400V222C340 276 270 238 200 258C130 278 60 290 0 250Z" />
              </svg>
              <div class="fr-five" aria-hidden="true">
                {SUBJECT_CARDS.map((c, i) => (
                  <span key={c.cls} class={`fr-ball ${c.cls}`} style={{ '--i': i } as unknown as string}>5<small>{c.name.replace('Use of ', '')}</small></span>
                ))}
              </div>
            </div>
            <h1 class="fr-title">A look around</h1>
            <p>Twenty questions, five from each subject. This is to find out where to start. You are meant to not know some.</p>
            <p class="quiet">No score at the end. Everything you miss comes back later.</p>
            <button class="btn main fr-go" onClick={async () => go(`session/${await startLookAround(store)}`)}>Start the look around</button>
            <button class="btn quietbtn wide" onClick={async () => { await store.saveSettings({ lookAroundDone: true }); go('peep'); }}>Skip it for now</button>
          </>
        )}
      </div>
    </main>
  );
}
