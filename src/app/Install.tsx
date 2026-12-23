// First time in Safari: studying is blocked until it is installed, because progress made in the
// Safari tab does not carry over to the installed app (docs/03, docs/07 trap 1).
import { setKV } from '../data/repo';

/** An iPhone or iPad, including an iPad that says it is a Mac. */
export function isIPhone(): boolean {
  const ua = navigator.userAgent;
  return /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
}

export function isInstalled(): boolean {
  const nav = navigator as Navigator & { standalone?: boolean };
  return nav.standalone === true || window.matchMedia?.('(display-mode: standalone)').matches;
}

const ink = '#141414';

/** Safari's bottom bar, with Share circled. */
function PicShare() {
  return (
    <svg viewBox="0 0 280 96" width="100%" role="img" aria-label="Safari's bottom bar with the Share button circled">
      <rect x="8" y="6" width="264" height="84" rx="18" fill="#fff" stroke={ink} stroke-width="3" />
      <rect x="30" y="18" width="220" height="24" rx="12" fill="#eee" stroke={ink} stroke-width="2" />
      <text x="140" y="35" text-anchor="middle" font-size="12" font-weight="700" fill="#555">refun</text>
      {[48, 92, 184, 228].map((x) => <rect key={x} x={x - 8} y="58" width="16" height="16" rx="4" fill="none" stroke="#999" stroke-width="2.5" />)}
      <g transform="translate(128 52)" fill="none" stroke={ink} stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
        <path d="M12 3v14M7 8l5-5 5 5" /><path d="M5 12H3v12h18V12h-2" />
      </g>
      <circle cx="140" cy="66" r="20" fill="none" stroke="#C62F36" stroke-width="3.5" stroke-dasharray="5 4" />
    </svg>
  );
}

/** The share sheet, with "Add to Home Screen" picked out. */
function PicAdd() {
  return (
    <svg viewBox="0 0 280 96" width="100%" role="img" aria-label="The share menu with Add to Home Screen picked out">
      <rect x="8" y="6" width="264" height="84" rx="18" fill="#fff" stroke={ink} stroke-width="3" />
      <rect x="22" y="16" width="236" height="20" rx="8" fill="#f1f1f1" />
      <text x="34" y="30" font-size="11" font-weight="700" fill="#777">Copy</text>
      <rect x="18" y="42" width="244" height="36" rx="10" fill="#FFC81E" stroke={ink} stroke-width="3" />
      <text x="34" y="65" font-size="14" font-weight="800" fill={ink}>Add to Home Screen</text>
      <g transform="translate(226 48)" fill="none" stroke={ink} stroke-width="2.6"><rect x="1" y="1" width="22" height="22" rx="5" /><path d="M12 6v12M6 12h12" /></g>
    </svg>
  );
}

/** The last screen, with Add circled and the new icon. */
function PicDone() {
  return (
    <svg viewBox="0 0 280 96" width="100%" role="img" aria-label="Tap Add at the top right, and the Re:Fun icon appears">
      <rect x="8" y="6" width="264" height="84" rx="18" fill="#fff" stroke={ink} stroke-width="3" />
      <text x="26" y="30" font-size="12" font-weight="700" fill="#777">Cancel</text>
      <text x="226" y="30" font-size="13" font-weight="800" fill={ink}>Add</text>
      <circle cx="239" cy="26" r="18" fill="none" stroke="#C62F36" stroke-width="3.5" stroke-dasharray="5 4" />
      <rect x="26" y="42" width="40" height="40" rx="10" fill="#FFC81E" stroke={ink} stroke-width="3" />
      <text x="33" y="68" font-size="15" font-weight="900" fill={ink}>Re:</text>
      <text x="78" y="62" font-size="14" font-weight="800" fill={ink}>Re:Fun</text>
    </svg>
  );
}

const STEPS = [
  { pic: <PicShare />, title: 'Tap Share', text: 'In Safari, the square with an arrow, at the bottom of the screen.' },
  { pic: <PicAdd />, title: 'Tap Add to Home Screen', text: 'Scroll down the list to find it. Tap Edit Actions or View More if it is hidden.' },
  { pic: <PicDone />, title: 'Tap Add', text: 'Then close Safari and open Re:Fun from its new icon.' },
];

export function Install({ onUseHere }: { onUseHere: () => void }) {
  return (
    <main class="screen bare install">
      <div class="install-hero">
        <img class="install-icon floaty" src={`${import.meta.env.BASE_URL}icon-192.png`} width={96} height={96} alt="" />
        <div>
          <div class="kicker">One minute, once</div>
          <h1 style={{ margin: '2px 0 0' }}>Put Re:Fun on your Home Screen</h1>
        </div>
      </div>
      <p class="lead">Then it opens like an app, works with no data and no light, and keeps your progress safe.</p>
      <ol class="install-steps stagger">
        {STEPS.map((s, i) => (
          <li key={i} class="card install-step">
            <span class="step-badge" aria-hidden="true">{i + 1}</span>
            <div class="step-pic">{s.pic}</div>
            <b class="step-title">{s.title}</b>
            <p class="quiet small" style={{ margin: '2px 0 0' }}>{s.text}</p>
          </li>
        ))}
      </ol>
      <div class="install-note">
        <b>Good to know.</b> Answers saved in this Safari tab stay in the tab, and the Home Screen app keeps its own. If you start here, move your progress across later with a transfer code from Settings.
      </div>
      <button class="btn wide" onClick={async () => { await setKV('useInBrowser', true); onUseHere(); }}>Use it here in Safari for now</button>
    </main>
  );
}
