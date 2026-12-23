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
