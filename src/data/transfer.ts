// A transfer code: the whole backup as text, so her progress can move to a new address or a new phone
// with no internet, by pasting it (for example into a WhatsApp chat with herself, then back).
// Compressed where the phone can (iOS 16.4 and newer), plain otherwise.
import { parseBackup, type Backup } from './backup';

const GZ = 'REFUN1:';
const PLAIN = 'REFUN0:';

function toB64(bytes: Uint8Array): string {
  let s = '';
  for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(s);
}
function fromB64(s: string): Uint8Array {
  const bin = atob(s);
  return Uint8Array.from(bin, (c) => c.charCodeAt(0));
}
async function pipe(bytes: Uint8Array, stream: CompressionStream | DecompressionStream): Promise<Uint8Array> {
  const out = new Response(new Blob([bytes as BlobPart]).stream().pipeThrough(stream));
  return new Uint8Array(await out.arrayBuffer());
}

export async function encodeTransfer(b: Backup): Promise<string> {
  const raw = new TextEncoder().encode(JSON.stringify(b));
  if (typeof CompressionStream !== 'undefined') return GZ + toB64(await pipe(raw, new CompressionStream('gzip')));
  return PLAIN + toB64(raw);
}

export async function decodeTransfer(text: string): Promise<Backup | null> {
  const t = text.replace(/\s+/g, '');
  const i = Math.max(t.indexOf(GZ), t.indexOf(PLAIN));
  if (i < 0) return null;
  try {
    const body = t.slice(i + 7);
    const bytes = fromB64(body);
    const raw = t.startsWith(GZ, i) ? await pipe(bytes, new DecompressionStream('gzip')) : bytes;
    return parseBackup(new TextDecoder().decode(raw));
  } catch {
    return null;
  }
}
