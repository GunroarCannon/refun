import { parseMarkup } from '../core/markup';

/** Renders ^sup^, ~sub~ and **bold** as real elements, so VoiceOver reads them. */
export function RichText({ text }: { text: string }) {
  return (
    <>
      {parseMarkup(text).map((p, i) =>
        p.kind === 'sup' ? <sup key={i}>{p.text}</sup> : p.kind === 'sub' ? <sub key={i}>{p.text}</sub> : p.kind === 'strong' ? <strong key={i}><u>{p.text}</u></strong> : <span key={i} class={/[ɪʊəɜɒʌæʃʒθðŋː]/.test(p.text) ? 'phon' : undefined}>{p.text}</span>,
      )}
    </>
  );
}
