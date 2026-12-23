// The small markup from docs/08: ^sup^, ~sub~, **underlined or bold**. Parsed to plain parts,
// so screens can render real <sub> and <sup> that VoiceOver reads.
export type Part = { kind: 'text' | 'sup' | 'sub' | 'strong'; text: string };

export function parseMarkup(src: string): Part[] {
  const out: Part[] = [];
  const re = /\^([^^]+)\^|~([^~]+)~|\*\*([^*]+)\*\*/g;
  let last = 0;
  for (const m of src.matchAll(re)) {
    if (m.index! > last) out.push({ kind: 'text', text: src.slice(last, m.index) });
    if (m[1] !== undefined) out.push({ kind: 'sup', text: m[1] });
    else if (m[2] !== undefined) out.push({ kind: 'sub', text: m[2] });
    else out.push({ kind: 'strong', text: m[3] });
    last = m.index! + m[0].length;
  }
  if (last < src.length) out.push({ kind: 'text', text: src.slice(last) });
  return out;
}

/** Plain text, for sharing and for the blind printout. */
export function plainText(src: string): string {
  return parseMarkup(src).map((p) => p.text).join('');
}
