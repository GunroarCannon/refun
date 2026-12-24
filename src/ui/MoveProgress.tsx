// Saving and bringing back her progress. Storage belongs to the web address, so if the address,
// the phone or the app ever changes, a backup file or a transfer code is how her progress moves.
// Restoring merges and never overwrites (docs/07).
import { useState } from 'preact/hooks';
import { localDay } from '../core/dates';
import { backupFileName, makeBackup, parseBackup, restoreBackup, type Backup } from '../data/backup';
import { attemptsCsv, withDerived } from '../data/export';
import { setKV } from '../data/repo';
import { decodeTransfer, encodeTransfer } from '../data/transfer';
import { now, useStore } from '../app/store';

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

export async function saveBackupFile(): Promise<string> {
  try {
    const b = withDerived(await makeBackup(__APP_VERSION__, now()), localDay(new Date(now())));
    const r = await shareFile(backupFileName(localDay(new Date(now()))), JSON.stringify(b, null, 2));
    if (r === 'cancelled') return 'The backup was not saved.';
    await setKV('lastBackup', now());
    return 'Backup ready. Keep it in Files, or send it to yourself.';
  } catch {
    return 'The backup was not saved. Your phone may be out of space. Free some up and try again.';
  }
}

export function SaveProgress() {
  const [msg, setMsg] = useState('');
  async function copyCode() {
    try {
      const code = await encodeTransfer(await makeBackup(__APP_VERSION__, now()));
      const nav = navigator as Navigator & { canShare?: (d: unknown) => boolean };
      if (nav.share) { try { await nav.share({ text: code }); } catch { await navigator.clipboard?.writeText(code); } }
      else await navigator.clipboard?.writeText(code);
      await setKV('lastBackup', now());
      setMsg('Transfer code ready. Send it to yourself, for example in WhatsApp. Paste it into Re:Fun at the new address.');
    } catch {
      setMsg('Could not make the code. Try "Save a backup file" instead.');
    }
  }
  return (
    <div class="stack">
      <button class="btn main" onClick={async () => setMsg(await saveBackupFile())}>Save a backup file</button>
      <button class="btn wide" onClick={copyCode}>Share a transfer code</button>
      <button class="btn quietbtn wide" onClick={async () => {
        const b = await makeBackup(__APP_VERSION__, now());
        const r = await shareFile(`refun-answers-${localDay(new Date(now()))}.csv`, attemptsCsv(b.attempts), 'text/csv');
        setMsg(r === 'cancelled' ? 'The spreadsheet was not saved.' : 'Spreadsheet of every answer ready. It opens in Excel, Sheets or Numbers.');
      }}>Save answers as a spreadsheet (CSV)</button>
      {msg && <p role="status"><b>{msg}</b></p>}
    </div>
  );
}

/** Bring progress in, from a backup file or a pasted transfer code. */
export function BringProgress({ onDone }: { onDone?: () => void }) {
  const store = useStore();
  const [code, setCode] = useState('');
  const [msg, setMsg] = useState('');
  async function apply(b: Backup | null) {
    if (!b) { setMsg('That is not a Re:Fun backup or transfer code. Paste the whole thing.'); return; }
    const r = await restoreBackup(b);
    await store.reload();
    setMsg(`Brought across: ${r.attemptsAdded} answers${r.attemptsAlreadyThere ? `, ${r.attemptsAlreadyThere} already here` : ''}. Nothing was overwritten.`);
    onDone?.();
  }
  return (
    <div class="stack">
      <label class="btn wide">
        Choose a backup file
        <input type="file" accept=".json,application/json" class="sr-only" onChange={async (e) => { const f = (e.target as HTMLInputElement).files?.[0]; if (f) await apply(parseBackup(await readText(f))); }} />
      </label>
      <textarea class="input" rows={3} placeholder="Or paste a transfer code here" value={code} onInput={(e) => setCode((e.target as HTMLTextAreaElement).value)} aria-label="Transfer code" />
      <button class="btn wide" disabled={!code.trim()} onClick={async () => apply(await decodeTransfer(code))}>Bring it in</button>
      {msg && <p role="status"><b>{msg}</b></p>}
    </div>
  );
}

/** File.text() is missing before iOS 14, so read the file the older way. */
function readText(f: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(String(r.result ?? ''));
    r.onerror = () => reject(r.error);
    r.readAsText(f);
  });
}
