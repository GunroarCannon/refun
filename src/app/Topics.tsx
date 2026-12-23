// Topics: a winding road through each subject, one stop per syllabus topic (docs/04).
// Every stop is open from day one.
import { useState } from 'preact/hooks';
import { STATUS_WORDS, topicStatus } from '../core/status';
import { SUBJECTS, SUBJECT_NAMES, type Subject } from '../core/types';
import { readyCount, topicByCode, topicsOf } from '../data/content';
import { IconBack } from '../ui/icons';
import { PeepImg, lookFromPeep } from '../ui/Peep';
import { Tabs } from '../ui/Tabs';
import { startSession } from './actions';
import { go, useStore } from './store';

const SHORT: Record<Subject, string> = { english: 'English', biology: 'Biology', chemistry: 'Chemistry', physics: 'Physics' };

export function Topics({ subject }: { subject?: string }) {
  const store = useStore();
  const [sub, setSub] = useState<Subject>((SUBJECTS as string[]).includes(subject ?? '') ? (subject as Subject) : 'physics');
  const list = topicsOf(sub);
  const latest = [...store.attempts].filter((a) => a.subject === sub).sort((a, b) => b.at - a.at)[0]?.topic;
  return (
    <>
      <main class="screen" style={{ ['--loud' as string]: `var(--${sub})` }}>
        <h1>Topics</h1>
        <div class="subjects" role="group" aria-label="Subject">
          {SUBJECTS.map((s) => (
            <button key={s} class="chip" style={{ ['--loud' as string]: `var(--${s})` }} aria-pressed={s === sub} onClick={() => { setSub(s); history.replaceState(null, '', `#/topics/${s}`); }}>{SHORT[s]}</button>
          ))}
        </div>
        <p class="quiet small">{SUBJECT_NAMES[sub]}. In the order we suggest studying them. Pick any.</p>
        <div class="road">
          {list.map((t, i) => {
            const st = topicStatus(store.attempts, t.code);
            const n = readyCount(t.code);
            return (
              <div key={t.code} style={{ paddingLeft: `${[0, 34, 62, 34][i % 4]}px` }}>
                <button class="stop" onClick={() => go(`topic/${t.code}`)}>
                  <span class={`dot ${st}`} aria-hidden="true">{t.code}</span>
                  <span class="label">
                    <b>{t.title}</b>
                    <span class="small quiet">{STATUS_WORDS[st]}{n ? `. ${n} ready` : '. Questions coming'}</span>
                  </span>
                  {latest === t.code && store.settings.peep && <PeepImg look={lookFromPeep(store.settings.peep)} alt="You are here" class="face small" />}
                </button>
              </div>
            );
          })}
        </div>
      </main>
      <Tabs here="topics" />
    </>
  );
}

export function TopicPage({ code }: { code: string }) {
  const store = useStore();
  const t = topicByCode.get(code);
  if (!t) return <main class="screen"><p>No such topic.</p><a href="#/topics">Back</a></main>;
  const st = topicStatus(store.attempts, code);
  const n = readyCount(code);
  return (
    <>
      <main class="screen" style={{ ['--loud' as string]: `var(--${t.subject})` }}>
        <a class="btn quietbtn" href={`#/topics/${t.subject}`} style={{ paddingLeft: 0 }}><IconBack /> {SUBJECT_NAMES[t.subject]}</a>
        <p class="small quiet" style={{ margin: 0 }}>{t.code}</p>
        <h1>{t.title}</h1>
        <p><span class="chip" aria-pressed="true" style={{ minHeight: '36px' }}>{STATUS_WORDS[st]}</span>{st === 'shaky' && store.attempts.some((a) => a.topic === code) ? <span class="quiet small"> Worth a revisit.</span> : null}</p>
        <h2>The idea</h2>
        <p>{t.mustKnow}</p>
        <h2>The usual trap</h2>
        <p>{t.trap}</p>
        {t.examQuestions ? <p class="quiet small">{t.examQuestions} questions in the English paper.</p> : null}
        <div style={{ marginTop: '20px' }}>
          {n > 0 ? (
            <button class="btn main" onClick={async () => go(`session/${await startSession(store, code)}`)}>Practise this: {n} {n === 1 ? 'question' : 'questions'} ready</button>
          ) : (
            <p class="card quiet">No checked questions for this topic yet. They are added once they pass the checks in docs/09.</p>
          )}
        </div>
        <p class="quiet small" style={{ marginTop: '14px' }}>Summaries are written for Re:Fun from the current JAMB syllabus. Check anything surprising in your textbook.</p>
      </main>
      <Tabs here="topics" />
    </>
  );
}
