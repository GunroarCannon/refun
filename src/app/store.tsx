// App state: settings and the attempt list, loaded once and kept in memory.
// Every change is written to storage first, then shown.
import { createContext } from 'preact';
import { useContext, useEffect, useMemo, useState } from 'preact/hooks';
import type { ComponentChildren } from 'preact';
import { localDay } from '../core/dates';
import { skillStates } from '../core/ladder';
import type { Attempt, SkillState } from '../core/types';
import { allAttempts, getKV, saveAttempt, setKV } from '../data/repo';
import { DEFAULT_SETTINGS, PALETTES, type Settings } from '../data/settings';

export interface Store {
  ready: boolean;
  /** Why the saved progress could not be opened, if it could not. The app then shows help instead of a blank screen. */
  failed: string | null;
  settings: Settings;
  attempts: Attempt[];
  states: Map<string, SkillState>;
  today: string;
  saveSettings: (patch: Partial<Settings>) => Promise<void>;
  record: (a: Attempt) => Promise<void>;
  reload: () => Promise<void>;
}

const Ctx = createContext<Store | null>(null);

export function useStore(): Store {
  const s = useContext(Ctx);
  if (!s) throw new Error('Store missing');
  return s;
}

/** The current time. The only place screens read the clock; core never does. */
export function now(): number {
  return Date.now();
}
export function todayDay(): string {
  return localDay(new Date(now()));
}

/** The day she started: rivals count their weeks from here. */
export function startedOn(attempts: Attempt[], today: string): string {
  return attempts.reduce((m, a) => (a.day < m ? a.day : m), today);
}

export function applyLook(s: Settings) {
  const root = document.documentElement;
  const p = PALETTES.find((x) => x.id === s.palette) ?? PALETTES[0];
  root.style.setProperty('--app', p.colours.app);
  root.style.setProperty('--english', p.colours.english);
  root.style.setProperty('--biology', p.colours.biology);
  root.style.setProperty('--chemistry', p.colours.chemistry);
  root.style.setProperty('--physics', p.colours.physics);
  root.dataset.text = s.textSize;
  const dark = s.theme === 'dark' || (s.theme === 'auto' && window.matchMedia?.('(prefers-color-scheme: dark)').matches);
  root.dataset.theme = dark ? 'dark' : 'light';
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', dark ? '#17171b' : '#ffffff');
}

export function StoreProvider({ children }: { children: ComponentChildren }) {
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState<string | null>(null);
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS);
  const [attempts, setAttempts] = useState<Attempt[]>([]);
  const [today, setToday] = useState(todayDay());

  async function reload() {
    const s = { ...DEFAULT_SETTINGS, ...(await getKV<Partial<Settings>>('settings', {})) };
    setSettings(s);
    applyLook(s);
    setAttempts(await allAttempts());
    setToday(todayDay());
  }

  useEffect(() => {
    // Never wait forever: if storage does not answer, say so (an iPhone that kept loading, December 2026).
    let settled = false;
    const slow = setTimeout(() => { if (!settled) setFailed('Opening the saved progress took more than 12 seconds.'); }, 12000);
    reload().then(() => { settled = true; clearTimeout(slow); setFailed(null); setReady(true); (window as unknown as { __refunReady?: boolean }).__refunReady = true; },
      (e: unknown) => { settled = true; clearTimeout(slow); const m = e instanceof Error ? `${e.name}: ${e.message}` : String(e); try { localStorage.setItem('refun-last-error', `${new Date().toISOString()} ${m}`); } catch { /* full */ } setFailed(m); });
    const tick = () => setToday(todayDay());
    const t = setInterval(tick, 60000);
    document.addEventListener('visibilitychange', tick);
    const mq = window.matchMedia?.('(prefers-color-scheme: dark)');
    const onScheme = () => setSettings((s) => (applyLook(s), s));
    mq?.addEventListener?.('change', onScheme);
    return () => { clearInterval(t); document.removeEventListener('visibilitychange', tick); mq?.removeEventListener?.('change', onScheme); };
  }, []);

  const states = useMemo(() => skillStates(attempts, settings.examDay), [attempts, settings.examDay]);

  const store: Store = {
    ready,
    failed,
    settings,
    attempts,
    states,
    today,
    async saveSettings(patch) {
      const next = { ...settings, ...patch };
      await setKV('settings', next);
      setSettings(next);
      applyLook(next);
    },
    async record(a) {
      await saveAttempt(a); // saved at once, before anything is shown
      setAttempts((list) => (list.some((x) => x.id === a.id) ? list : [...list, a]));
    },
    reload,
  };
  return <Ctx.Provider value={store}>{children}</Ctx.Provider>;
}

// ---- Routing: hash based, so GitHub Pages needs no server rules. ----
export function useRoute(): string[] {
  const read = () => (location.hash.replace(/^#\/?/, '') || 'today').split('/').map(decodeURIComponent);
  const [route, setRoute] = useState(read());
  useEffect(() => {
    const on = () => { setRoute(read()); window.scrollTo(0, 0); };
    window.addEventListener('hashchange', on);
    return () => window.removeEventListener('hashchange', on);
  }, []);
  return route;
}
export function go(path: string) {
  location.hash = `#/${path}`;
}
