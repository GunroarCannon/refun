// Mock results, in the order of docs/06: right per subject, change from last time,
// the three topics that cost most, time. The paper estimate comes last, small, and only for a finished timed paper.
import { useEffect, useState } from 'preact/hooks';
import { encodeResult, score, type MockResult as Result, type MockState } from '../core/mock';
import { SUBJECT_NAMES, type Question } from '../core/types';
import { readyCount, topicByCode } from '../data/content';
import { allMocks, getMock } from '../data/repo';
import { RichText } from '../ui/RichText';
import { startSession } from './actions';
import { questionsFor } from './Hall';
import { go, useStore } from './store';

export function MockResult({ id }: { id: string }) {
  const store = useStore();
  const [m, setM] = useState<MockState | null>(null);
  const [r, setR] = useState<Result | null>(null);
  const [prev, setPrev] = useState<Result | null>(null);
  const [qs, setQs] = useState<Map<string, Question>>(new Map());
  const [copied, setCopied] = useState('');

  useEffect(() => {
    (async () => {
      const x = await getMock(id);
      if (!x) return;
      const q = await questionsFor(x.mockId);
      setQs(q);
      setM(x);
      setR(score(x, q));
      const earlier = (await allMocks()).filter((y) => y.status === 'submitted' && y.id !== x.id && y.kind === x.kind && y.startedAt < x.startedAt).pop();
      if (earlier) setPrev(score(earlier, await questionsFor(earlier.mockId)));
    })();
  }, [id]);

  if (!m || !r) return <div class="hall"><main class="screen"><p>Loading.</p></main></div>;
  const summary = r.bySubject.map((s) => `${SUBJECT_NAMES[s.subject]} ${s.right} of ${s.total}`).join(', ');

  async function copy() {
    const text = encodeResult(m!, summary);
    try { await navigator.clipboard.writeText(text); setCopied('Copied. Send it to yourself, then paste it in the Hall on your phone.'); }
    catch { setCopied('Copy did not work here. Select the text below and copy it.'); }
  }

  return (
    <div class="hall">
      <main class="screen">
        <h1 style={{ fontFamily: 'inherit' }}>{m.label}</h1>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <tbody>
            {r.bySubject.map((s) => {
              const p = prev?.bySubject.find((x) => x.subject === s.subject);
              const d = p ? s.right - p.right : null;
              return (
                <tr key={s.subject} style={{ borderBottom: '1px solid #ccc' }}>
                  <td style={{ padding: '10px 0' }}>{SUBJECT_NAMES[s.subject]}</td>
                  <td style={{ textAlign: 'right' }}><b>{s.right} of {s.total}</b></td>
                  <td style={{ textAlign: 'right', width: '6em', color: '#555' }}>{d === null ? '' : d === 0 ? 'same' : d > 0 ? `${d} more` : `${-d} fewer`}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {prev && <p class="small" style={{ color: '#555' }}>Compared with your last {m.kind === 'full' ? 'full paper' : 'one like this'}.</p>}

        {r.costly.length > 0 && (
          <>
            <h2 style={{ fontFamily: 'inherit' }}>Cost the most marks</h2>
            {r.costly.map((c) => {
              const t = topicByCode.get(c.topic);
              return (
                <div key={c.topic} class="spread" style={{ borderBottom: '1px solid #ddd', padding: '6px 0' }}>
                  <span>{t?.title ?? c.topic}: {c.lost} lost</span>
                  {readyCount(c.topic) > 0 && <button class="btn" onClick={async () => go(`session/${await startSession(store, c.topic)}`)}>Practise</button>}
                </div>
              );
            })}
          </>
        )}

        <h2 style={{ fontFamily: 'inherit' }}>Time</h2>
        <p>{r.notReached === 0 ? 'You reached every question.' : `${r.notReached} never reached.`} {r.rightToWrong === 0 ? 'No right answers changed to wrong.' : `${r.rightToWrong} changed from right to wrong.`}</p>

        <button class="btn main" style={{ marginTop: '8px' }} onClick={copy}>Copy result</button>
        {copied && <p role="status">{copied}</p>}

        <h2 style={{ fontFamily: 'inherit' }}>Every wrong answer</h2>
        <p class="small" style={{ color: '#555' }}>Tomorrow, name the cause of each: did not know it, wrong method, careless, ran out of time, or changed a right answer.</p>
        {r.wrong.map((qid) => {
          const q = qs.get(qid);
          if (!q) return null;
          const right = q.options.find((o) => o.id === q.answer)!;
          const picked = q.options.find((o) => o.id === m.answers[qid]);
          return (
            <div key={qid} style={{ borderTop: '1px solid #ddd', padding: '10px 0' }}>
              <p><b>{m.questionIds.indexOf(qid) + 1}.</b> <RichText text={q.stem} /></p>
              <p>{picked ? <>You said <RichText text={picked.text} />. <RichText text={picked.why} /></> : 'Not answered.'}</p>
              <p>It is <b><RichText text={right.text} /></b>. <RichText text={right.why} /></p>
            </div>
          );
        })}

        {r.paperEstimate !== null && (
          <p class="small" style={{ color: '#555', marginTop: '20px' }}>If every question counted equally, this paper would be {r.paperEstimate} of 400. JAMB does not publish its real formula, so treat this as a rough guide.</p>
        )}
        <a class="btn" href="#/hall" style={{ marginTop: '16px' }}>Back to the Hall</a>
      </main>
    </div>
  );
}
