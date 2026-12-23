// First time in Safari: studying is blocked until it is installed, because progress made in the
// Safari tab does not carry over to the installed app (docs/03, docs/07 trap 1).
import { IconAddSquare, IconShare } from '../ui/icons';
import { setKV } from '../data/repo';

export function isInstalled(): boolean {
  const nav = navigator as Navigator & { standalone?: boolean };
  return nav.standalone === true || window.matchMedia?.('(display-mode: standalone)').matches;
}

export function Install({ onComputer }: { onComputer: () => void }) {
  return (
    <main class="screen bare">
      <div class="row" style={{ gap: '14px', marginTop: '10px' }}>
        <img src={`${import.meta.env.BASE_URL}icon-192.png`} width={64} height={64} alt="" style={{ borderRadius: '16px', border: '2.5px solid var(--ink)' }} />
        <h1 style={{ margin: 0 }}>Re:Fun</h1>
      </div>
      <h2>Put it on your Home Screen first</h2>
      <p>Then it works with no data and no light, and your progress stays safe. Progress made here in Safari does not carry over, so start studying from the icon.</p>
      <ol class="steps">
        <li>
          <span class="pic" aria-hidden="true">
            <svg viewBox="0 0 120 70" width="100%"><rect x="4" y="4" width="112" height="62" rx="10" fill="none" stroke="currentColor" stroke-width="2.5" /><line x1="4" y1="46" x2="116" y2="46" stroke="currentColor" stroke-width="2" /><g transform="translate(48 47) scale(0.9)"><path d="M12 3v12M8 7l4-4 4 4M6 11H5v10h14V11h-1" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" /></g><circle cx="60" cy="57" r="13" fill="none" stroke="var(--wrong)" stroke-width="2.5" /></svg>
          </span>
          <span><b>1.</b> In Safari, tap Share <span style={{ display: 'inline-block', width: '22px', verticalAlign: 'middle' }}><IconShare /></span> at the bottom of the screen (on iPad, the top).</span>
        </li>
        <li>
          <span class="pic" aria-hidden="true">
            <svg viewBox="0 0 120 70" width="100%"><rect x="4" y="8" width="112" height="22" rx="6" fill="none" stroke="currentColor" stroke-width="2" /><rect x="4" y="36" width="112" height="26" rx="6" fill="var(--loud)" stroke="currentColor" stroke-width="2.5" /><text x="10" y="53" font-size="9" font-weight="800" fill="#141414">Add to Home Screen</text><g transform="translate(94 41) scale(0.65)"><rect x="4" y="4" width="16" height="16" rx="3" fill="none" stroke="#141414" stroke-width="2.5" /><path d="M12 8v8M8 12h8" stroke="#141414" stroke-width="2.5" /></g></svg>
          </span>
          <span><b>2.</b> Scroll down and tap <b>Add to Home Screen</b> <span style={{ display: 'inline-block', width: '22px', verticalAlign: 'middle' }}><IconAddSquare /></span>. If you cannot see it, tap <b>View More</b> first.</span>
        </li>
        <li>
          <span class="pic" aria-hidden="true">
            <svg viewBox="0 0 120 70" width="100%"><rect x="4" y="4" width="112" height="62" rx="10" fill="none" stroke="currentColor" stroke-width="2.5" /><text x="84" y="22" font-size="12" font-weight="800" fill="currentColor">Add</text><circle cx="95" cy="18" r="14" fill="none" stroke="var(--wrong)" stroke-width="2.5" /><rect x="14" y="32" width="26" height="26" rx="6" fill="#FFC81E" stroke="currentColor" stroke-width="2" /><text x="18" y="50" font-size="11" font-weight="800" fill="#141414">Re:</text></svg>
          </span>
          <span><b>3.</b> Tap <b>Add</b> at the top. Then close Safari and open Re:Fun from your Home Screen.</span>
        </li>
      </ol>
      <p class="quiet small">Opening it once with data saves everything it needs. After that, no internet is needed.</p>
      <button class="linkbtn" onClick={async () => { await setKV('computerMode', true); onComputer(); }}>I am on a computer, for a mock</button>
    </main>
  );
}
