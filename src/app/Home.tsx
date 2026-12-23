// Today: one suggested session, ready to start (docs/03, docs/04 Home).
import { CountUp } from '../ui/CountUp';
import { useEffect, useState } from 'preact/hooks';
import { addDays, daysBetween, mondayOf, prettyDay } from '../core/dates';
import { dueReviews } from '../core/ladder';
import { plannedThisWeek, suggestTopic } from '../core/plan';
import { hash } from '../core/random';
import { rivalNews } from '../core/rivals';
import { topicStatus } from '../core/status';
import { SUBJECT_NAMES } from '../core/types';
import { practice, readyCount, rivals, skillWeight, topicByCode, topics } from '../data/content';
import type { SavedSession } from '../data/db';
import { getKV, runningSession, setKV } from '../data/repo';
import { CastSays, line } from '../ui/Cast';
import { saveBackupFile } from '../ui/MoveProgress';
import { IconSettings } from '../ui/icons';
import { PeepImg, lookFromPeep } from '../ui/Peep';
import { Tabs } from '../ui/Tabs';
import { startSession } from './actions';
import { go, now, useStore } from './store';

const WEEK = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];

export function Home() {
  const store = useStore();
  const { settings, attempts, today, states } = store;
  const [running, setRunning] = useState<SavedSession | undefined>();
  const [sleepShown, setSleepShown] = useState<string>('');
  const [lastBackup, setLastBackup] = useState<number | null>(null);
  const [backupMsg, setBackupMsg] = useState('');
  useEffect(() => { runningSession().then(setRunning); getKV('sleepNudge', '').then(setSleepShown); getKV<number | null>('lastBackup', null).then(setLastBackup); }, []);

  const left = daysBetween(today, settings.examDay);
  const studied = new Set(attempts.map((a) => a.day));
  const monday = mondayOf(today);
  const lastDay = [...studied].filter((d) => d < today).sort().pop();
  const gap = lastDay ? daysBetween(lastDay, today) : 0;

  const lastSubject = attempts.length ? attempts.reduce((a, b) => (b.at > a.at ? b : a)).subject : null;
  const topic = suggestTopic(today, topics, readyCount, (c) => topicStatus(attempts, c), lastSubject);
  const t = topic ? topicByCode.get(topic) : null;
  const skillsWithQuestions = new Set(practice.map((q) => q.skill));
  const reviews = dueReviews(states, today, { weight: skillWeight, available: (s) => skillsWithQuestions.has(s) }).served.length;
  const fresh = topic ? Math.min(12, readyCount(topic)) : 0;

  // Late at night the app suggests sleep once, then leaves her alone (rule C5).
  const hour = new Date(now()).getHours();
  const late = hour >= 23 || hour < 4;
  const showSleep = late && sleepShown !== today;
  useEffect(() => { if (showSleep) void setKV('sleepNudge', today); }, [showSleep]);

  const weekday = (new Date(now()).getDay() + 6) % 7;
  const rival = rivals.length ? rivals[hash(today) % rivals.length] : null;
  const newsTopic = rival ? rivalNews(rival, plannedThisWeek(today).filter((c) => topicByCode.has(c)), today) : null;
  const news = rival ? (newsTopic ? line('rivalNews', today, { name: rival.name, topic: topicByCode.get(newsTopic)!.title }) : `${rival.name} is revising. They get a bit smarter every week.`) : '';
  const humour = settings.humour;
  const bisiLine = showSleep ? line('sleep', today) : gap >= 3 ? line('backAfterGap', today) : line('home', today);

  return (
    <>
      <main class="screen">
        <div class="spread">
          <div>
            <div class="big-number"><CountUp to={left > 0 ? left : 0} /></div>
            <div class="kicker">{left === 1 ? 'DAY TO THE EXAM' : 'DAYS TO THE EXAM'}</div>
          </div>
          <div class="row">
            {settings.peep && <PeepImg look={lookFromPeep(settings.peep)} alt="Your Peep" class="face small" />}
            <a class="btn quietbtn" href="#/settings" aria-label="Settings" style={{ textDecoration: 'none' }}><IconSettings /></a>
          </div>
        </div>

        {humour === 'full' ? <CastSays id="bisi" text={bisiLine} /> : showSleep ? <p class="quiet">{line('sleep', today)}</p> : <div style={{ height: '16px' }} />}

        {running && (
          <a class="card tapcard" href={`#/session/${running.id}`} style={{ textDecoration: 'none', marginBottom: '14px' }}>
            <div class="small quiet">Carry on where you stopped</div>
            <b>{running.kind === 'lookaround' ? 'The look around' : running.topic ? topicByCode.get(running.topic)?.title : 'Your session'}: {Math.min(running.position, running.items.length)} of {running.items.length} done</b>
          </a>
        )}

        <section class="stack" aria-label="Today">
          <h2 style={{ marginTop: '6px' }}>Today</h2>
          {weekday === 4 && attempts.some((a) => !a.correct && daysBetween(a.day, today) < 7) && (
            <a class="card tapcard" href="#/play/village-people" style={{ textDecoration: 'none' }}>
              <b>Friday: Village People</b>
              <div class="quiet small">This week's missed questions, as a boss round.</div>
            </a>
          )}
          {weekday === 5 && (
            <a class="card tapcard" href="#/hall" style={{ textDecoration: 'none' }}>
              <b>Saturday: mock in the Hall</b>
              <div class="quiet small">On a computer if you can. Then look through every wrong answer tomorrow.</div>
            </a>
          )}
          <div class="paperstack today-card" style={{ ['--loud' as string]: t ? `var(--${t.subject})` : 'var(--app)' }}>
            <span class="tag loud">{t ? SUBJECT_NAMES[t.subject] : 'Today'}</span>
            <div class="title" style={{ fontSize: '1.7rem', margin: '10px 0 4px' }}>{t ? t.title : reviews ? 'Reviews' : 'Pick a topic'}</div>
            <div class="today-parts">
              {reviews ? <span><b>{Math.min(5, reviews)}</b> to remember</span> : null}
              {fresh ? <span><b>{fresh}</b> on the topic</span> : null}
              <span><b>5</b> mixed</span>
            </div>
            <button class="btn main" style={{ marginTop: '14px' }} onClick={async () => go(`session/${await startSession(store, topic)}`)} disabled={!practice.length}>Start</button>
          </div>
          <a class="btn quietbtn wide" href="#/topics">Pick something else</a>
          {settings.ifThen && <p class="quiet small center">After {settings.ifThen}, one session.</p>}
        </section>

        {rivals.length > 0 && (
          <a class="card tapcard rivals-strip" href="#/play/duel" style={{ textDecoration: 'none' }}>
            <span class="row" style={{ gap: 0 }}>{rivals.map((r, i) => <span key={r.id} style={{ marginLeft: i ? '-12px' : 0 }}><PeepImg look={r.look} alt={r.name} class="face small" /></span>)}</span>
            <span style={{ flex: 1, minWidth: 0 }}>
              <span class="kicker">YOUR RIVALS</span>
              <span style={{ display: 'block' }}>{news}</span>
            </span>
            <span class="tag">Duel</span>
          </a>
        )}

        {attempts.length >= 20 && (lastBackup === null || now() - lastBackup > 7 * 86400000) && (
          <div class="card" style={{ marginTop: '18px' }}>
            <b>Save a backup</b>
            <p class="small quiet" style={{ marginTop: '2px' }}>It keeps your progress safe if the phone, the app or its web address ever changes. {lastBackup ? 'The last one was over a week ago.' : 'You have not saved one yet.'}</p>
            <button class="btn wide" onClick={async () => { const m = await saveBackupFile(); setBackupMsg(m); setLastBackup(await getKV<number | null>('lastBackup', null)); }}>Save a backup file</button>
            {backupMsg && <p role="status" class="small"><b>{backupMsg}</b></p>}
          </div>
        )}

        <h2>This week</h2>
        <div class="week" aria-label="Days studied this week">
          {WEEK.map((d, i) => {
            const day = addDays(monday, i);
            return (
              <div key={i}>
                <div class="d">{d}</div>
                <div class={`m${studied.has(day) ? ' on' : ''}${day === today ? ' today' : ''}`} aria-label={`${prettyDay(day)}${studied.has(day) ? ', studied' : ''}`}>{studied.has(day) ? <b aria-hidden="true">x</b> : null}</div>
              </div>
            );
          })}
        </div>
        <p class="quiet small" style={{ marginTop: '10px' }}>{studied.size === 1 ? '1 day studied so far.' : `${studied.size} days studied so far.`}</p>
      </main>
      <Tabs here="today" />
    </>
  );
}
