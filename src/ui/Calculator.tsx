// A simple calculator, like the one on screen in the exam.
import { useState } from 'preact/hooks';
import { evaluate, formatNumber } from '../core/expr';

const KEYS = ['7', '8', '9', '/', '4', '5', '6', '*', '1', '2', '3', '-', '0', '.', '=', '+', 'C', '(', ')', 'sqrt'];

export function Calculator({ onClose }: { onClose: () => void }) {
  const [expr, setExpr] = useState('');
  const [out, setOut] = useState('');
  function press(k: string) {
    if (k === 'C') { setExpr(''); setOut(''); return; }
    if (k === '=') {
      try { setOut(formatNumber(evaluate(expr))); } catch { setOut('Error'); }
      return;
    }
    setExpr(expr + (k === 'sqrt' ? 'sqrt(' : k));
  }
  return (
    <div class="calc" role="dialog" aria-label="Calculator" onKeyDown={(e) => e.stopPropagation()}>
      <div class="spread"><b>Calculator</b><button class="btn" style={{ minHeight: '40px', padding: '4px 10px' }} onClick={onClose}>Close</button></div>
      <div class="screenline" aria-live="polite">{expr.replace(/\*/g, '\u00d7').replace(/\//g, '\u00f7') || '0'}{out ? ` = ${out}` : ''}</div>
      <div class="keys">{KEYS.map((k) => <button key={k} onClick={() => press(k)}>{k === '*' ? '\u00d7' : k === '/' ? '\u00f7' : k === 'sqrt' ? '\u221a' : k}</button>)}</div>
    </div>
  );
}
