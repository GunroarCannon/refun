// Settings: exam date, her Peep, colours, text size, sound, humour, backup and restore (docs/03).
import { useEffect, useState } from 'preact/hooks';
import { localDay } from '../core/dates';
import { plainText } from '../core/markup';
import { backupFileName, makeBackup, parseBackup, restoreBackup } from '../data/backup';
import { questionById } from '../data/content';
import type { Report } from '../data/db';
import { allReports } from '../data/repo';
import { PALETTES, type Humour, type TextSize, type Theme } from '../data/settings';
import { IconBack } from '../ui/icons';
import { PeepImg, lookFromPeep } from '../ui/Peep';
import { setSound } from '../ui/sound';
import { now, useStore } from './store';
import { updateState, applyUpdate, checkForUpdate } from './pwa';

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export async function shareFile(name: string, text: string, type = 'application/json'): Promise<'shared' | 'downloaded' | 'cancelled'> {
  const file = new File([text], name, { type });
  const nav = navigator as Navigator & { canShare?: (d: unknown) => boolean };
  if (nav.share && nav.canShare?.({ files: [file] })) {
    try { await nav.share({ files: [file], title: name }); return 'shared'; } catch { return 'cancelled'; }
  }
  const url = URL.createObjectURL(file);
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 5000);
  return 'downloaded';
}

export function Settings() {
  const store = useStore();
  const { settings } = store;
  const [msg, setMsg] = useState('');
  const [upMsg, setUpMsg] = useState('');
  const [reports, setReports] = useState<Report[]>([]);
  const upd = updateState();
  useEffect(() => { allReports().then(setReports); }, []);

  async function backup() {
    try {
      const b = await makeBackup(__APP_VERSION__, now());
      const r = await shareFile(backupFileName(localDay(new Date(now()))), JSON.stringify(b));
      setMsg(r === 'cancelled' ? 'The backup was not saved.' : 'Backup ready. Keep it in Files, or send it to yourself.');
    } catch {
      setMsg('The backup was not saved. Your phone may be out of space. Free some up and try again.');
    }
  }

  async function restore(file: File) {
    const b = parseBackup(await file.text());
    if (!b) { setMsg('That file is not a Re:Fun backup.'); return; }
    const r = await restoreBackup(b);
    await store.reload();
    setMsg(`Restored. ${r.attemptsAdded} answers added, ${r.attemptsAlreadyThere} were already here. Nothing was overwritten.`);
  }

  async function shareReports() {
    const text = ['Re:Fun: questions that look wrong', ...reports.map((r) => {
      const q = questionById.get(r.questionId);
      const chosen = q?.options.find((o) => o.id === r.chosen);
      return `- ${r.questionId}: ${q ? plainText(q.stem) : ''}${chosen ? ` (picked: ${plainText(chosen.text)})` : ''}`;
    })].join('\n');
    const nav = navigator as Navigator;
    if (nav.share) { try { await nav.share({ text }); } catch { /* cancelled */ } }
    else { await navigator.clipboard?.writeText(text); setMsg('Copied.'); }
  }

  return (
    <main class="screen bare">
      <a class="btn quietbtn" href="#/today" style={{ paddingLeft: 0 }}><IconBack /> Today</a>
      <h1>Settings</h1>

      <h2>Exam</h2>
      <label class="field"><span>Exam date</span>
        <input class="input" type="date" value={settings.examDay} onChange={(e) => { const v = (e.target as HTMLInputElement).value; if (v) void store.saveSettings({ examDay: v }); }} />
      </label>
      <p class="quiet small">Changing it moves every review to fit. Nothing is deleted.</p>
      <div class="row wrap" role="group" aria-label="Study days">
        {DAYS.map((d, i) => <button key={d} class="chip" aria-pressed={settings.studyDays.includes(i)} onClick={() => store.saveSettings({ studyDays: settings.studyDays.includes(i) ? settings.studyDays.filter((x) => x !== i) : [...settings.studyDays, i].sort() })}>{d}</button>)}
      </div>
      <label class="field"><span>After ___, I will do one session.</span>
        <input class="input" value={settings.ifThen} onChange={(e) => store.saveSettings({ ifThen: (e.target as HTMLInputElement).value })} />
      </label>

      <h2>Your Peep</h2>
      <a class="card tapcard row" href="#/peep" style={{ textDecoration: 'none' }}>
        {settings.peep ? <PeepImg look={lookFromPeep(settings.peep)} alt="Your Peep" /> : <span class="face" />}
        <b>{settings.peep ? 'Change your Peep' : 'Make your Peep'}</b>
      </a>

      <h2>Colours</h2>
      <div class="palette" role="group" aria-label="Palette">
        {PALETTES.map((p) => (
          <button key={p.id} aria-pressed={settings.palette === p.id} onClick={() => store.saveSettings({ palette: p.id })}>
            {p.name}
            <span class="dots" aria-hidden="true">{Object.values(p.colours).map((c) => <i key={c} style={{ background: c }} />)}</span>
          </button>
        ))}
      </div>
      <h3>Dark mode</h3>
      <Choice<Theme> value={settings.theme} options={[['auto', 'Like the phone'], ['light', 'Off'], ['dark', 'On']]} onChange={(theme) => store.saveSettings({ theme })} />

      <h2>Reading and sound</h2>
      <h3>Text size</h3>
      <Choice<TextSize> value={settings.textSize} options={[['normal', 'Normal'], ['large', 'Large'], ['larger', 'Larger']]} onChange={(textSize) => store.saveSettings({ textSize })} />
      <h3>Sound</h3>
      <Choice<string> value={settings.sound ? 'on' : 'off'} options={[['on', 'On'], ['off', 'Off']]} onChange={(v) => { setSound(v === 'on'); void store.saveSettings({ sound: v === 'on' }); }} />
      <h3>Humour</h3>
      <Choice<Humour> value={settings.humour} options={[['full', 'Full'], ['little', 'A little'], ['off', 'Off']]} onChange={(humour) => store.saveSettings({ humour })} />

      <h2>Backup</h2>
      <p>Your progress lives only on this phone. Deleting the icon can delete it, so save a backup every week.</p>
      <button class="btn main" onClick={backup}>Save a backup</button>
      <label class="btn wide" style={{ marginTop: '10px' }}>
        Restore from a backup
        <input type="file" accept=".json,application/json" class="sr-only" onChange={(e) => { const f = (e.target as HTMLInputElement).files?.[0]; if (f) void restore(f); }} />
      </label>
      {msg && <p role="status" style={{ marginTop: '10px' }}><b>{msg}</b></p>}

      <h2>Questions that look wrong</h2>
      {reports.length ? (
        <>
          <p>{reports.length === 1 ? 'One question' : `${reports.length} questions`} saved. Share the list so they can be checked.</p>
          <button class="btn wide" onClick={shareReports}>Share the list</button>
        </>
      ) : <p class="quiet">None yet. Tap "This looks wrong" on any question.</p>}

      <h2>About</h2>
      <p>Re:Fun version {__APP_VERSION__}.{upd.waiting ? ' A new version is ready. It starts next time you open the app.' : ''}</p>
      {upd.waiting && <button class="btn wide" onClick={applyUpdate}>Start the new version now</button>}
      <p class="quiet small">{upd.offlineReady ? 'Ready to use offline. Lessons, questions, games, the lab and mocks all work with no data.' : 'Saving files for offline use. Keep it open with data for a moment.'}</p>
      <p class="small">With data on, Re:Fun can fetch new questions and fixes. Nothing about you is sent.</p>
      <button class="btn wide" onClick={async () => setUpMsg(await checkForUpdate())}>Check for new questions</button>
      {upMsg && <p role="status"><b>{upMsg}</b></p>}
      <p class="quiet small">People drawn with Open Peeps by Pablo Stanley (CC0). Fonts: Bricolage Grotesque, Nunito and Patrick Hand (SIL Open Font License).</p>
      <a class="btn quietbtn" href="#/details">Show details</a>
    </main>
  );
}

function Choice<T extends string>({ value, options, onChange }: { value: T; options: [T, string][]; onChange: (v: T) => void }) {
  return (
    <div class="row wrap" role="group">
      {options.map(([v, label]) => <button key={v} class="chip" aria-pressed={value === v} onClick={() => onChange(v)}>{label}</button>)}
    </div>
  );
}

export function Details() {
  const store = useStore();
  const upd = updateState();
  const [info, setInfo] = useState('');
  useEffect(() => {
    (async () => {
      const est = await navigator.storage?.estimate?.().catch(() => null);
      const persisted = await navigator.storage?.persisted?.().catch(() => null);
      const lastError = localStorage.getItem('refun-last-error') ?? 'none';
      setInfo([
        `Version: ${__APP_VERSION__}`,
        `Today: ${store.today}`,
        `Exam: ${store.settings.examDay}`,
        `Answers saved: ${store.attempts.length}`,
        `Storage used: ${est?.usage != null ? `${Math.round(est.usage / 1024)} KB` : 'unknown'}`,
        `Kept when storage is low: ${persisted == null ? 'unknown' : persisted ? 'yes' : 'no'}`,
        `Installed: ${(navigator as Navigator & { standalone?: boolean }).standalone ? 'yes' : 'no'}`,
        `Offline ready: ${upd.offlineReady ? 'yes' : 'no'}`,
        `Screen: ${window.innerWidth} x ${window.innerHeight}`,
        `Browser: ${navigator.userAgent}`,
        `Last error: ${lastError}`,
      ].join('\n'));
    })();
  }, []);
  return (
    <main class="screen bare">
      <a class="btn quietbtn" href="#/settings" style={{ paddingLeft: 0 }}><IconBack /> Settings</a>
      <h1>Details</h1>
      <pre style={{ whiteSpace: 'pre-wrap', fontSize: '0.85rem' }}>{info}</pre>
      <button class="btn wide" onClick={() => navigator.clipboard?.writeText(info)}>Copy as text</button>
    </main>
  );
}
