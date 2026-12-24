import { render } from 'preact';
import '@fontsource/nunito/latin-600.css';
import '@fontsource/nunito/latin-800.css';
import '@fontsource/bricolage-grotesque/latin-800.css';
import '@fontsource/patrick-hand/latin-400.css';
import './styles.css';
import { App } from './app/App';
import { StoreProvider } from './app/store';
import { registerPWA } from './app/pwa';
import { installTapSounds } from './ui/sound';

// Keep the last error for the "Show details" page, so she can send it.
window.addEventListener('error', (e) => { try { localStorage.setItem('refun-last-error', `${new Date().toISOString()} ${e.message}`); } catch { /* full */ } });
window.addEventListener('unhandledrejection', (e) => { try { localStorage.setItem('refun-last-error', `${new Date().toISOString()} ${String(e.reason)}`); } catch { /* full */ } });

render(<StoreProvider><App /></StoreProvider>, document.getElementById('app')!);
(window as unknown as { __refunStarted?: boolean }).__refunStarted = true;
document.getElementById('boot-fail')?.remove();
document.getElementById('app')!.style.display = '';
void registerPWA();
installTapSounds();
