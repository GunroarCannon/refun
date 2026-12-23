// Offline files and updates. A new version waits and starts the next time she opens the app,
// never in the middle of a session or a mock (docs/07).
import { useEffect, useState } from 'preact/hooks';

let state = { offlineReady: false, waiting: false };
let update: ((reload?: boolean) => Promise<void>) | null = null;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());

export async function registerPWA() {
  if (!('serviceWorker' in navigator) || import.meta.env.DEV) return;
  try {
    const { registerSW } = await import('virtual:pwa-register');
    update = registerSW({
      onOfflineReady() { state = { ...state, offlineReady: true }; localStorage.setItem('refun-offline-ready', '1'); emit(); },
      onNeedRefresh() { state = { ...state, waiting: true }; emit(); },
    });
    if (localStorage.getItem('refun-offline-ready') === '1' && navigator.serviceWorker.controller) { state = { ...state, offlineReady: true }; emit(); }
  } catch {
    /* offline support unavailable */
  }
}

export function updateState() {
  const [, force] = useState(0);
  useEffect(() => { const l = () => force((n) => n + 1); listeners.add(l); return () => { listeners.delete(l); }; }, []);
  return state;
}

export function applyUpdate() {
  void update?.(true);
}

/**
 * The one thing that needs the internet: fetching a newer version, with new questions.
 * Everything else works with no connection. Returns what happened, in words for her.
 */
export async function checkForUpdate(): Promise<string> {
  if (!navigator.onLine) return 'No internet right now. Everything still works; try again when you have data.';
  try {
    const reg = await navigator.serviceWorker?.getRegistration();
    if (!reg) return 'Updates start working after the app is opened from the Home Screen once.';
    await reg.update();
    await new Promise((r) => setTimeout(r, 1500));
    return state.waiting || reg.waiting || reg.installing ? 'A new version is downloading. It starts next time you open the app.' : 'You have the newest version.';
  } catch {
    return 'Could not check just now. Everything still works offline.';
  }
}
