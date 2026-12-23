// A tiny, safe arithmetic evaluator for `calc` expressions and question templates.
// No eval. Supports numbers, + - * / ** ^, brackets, unary minus, named variables,
// pi, e, and a few functions. Kept free of imports so the content tools can load it.

const FUNCS: Record<string, (x: number) => number> = {
  sin: Math.sin,
  cos: Math.cos,
  tan: Math.tan,
  asin: Math.asin,
  acos: Math.acos,
  atan: Math.atan,
  sqrt: Math.sqrt,
  abs: Math.abs,
  log10: Math.log10,
  log: Math.log10,
  ln: Math.log,
  exp: Math.exp,
  radians: (d: number) => (d * Math.PI) / 180,
  degrees: (r: number) => (r * 180) / Math.PI,
};

const CONSTS: Record<string, number> = { pi: Math.PI, e: Math.E };

type Tok = { t: 'num'; v: number } | { t: 'id'; v: string } | { t: 'op'; v: string };

function tokenize(src: string): Tok[] {
  const out: Tok[] = [];
  let i = 0;
  while (i < src.length) {
    const c = src[i];
    if (c === ' ' || c === '\t') { i++; continue; }
    if (/[0-9.]/.test(c)) {
      const m = /^(\d+\.?\d*|\.\d+)([eE][-+]?\d+)?/.exec(src.slice(i));
      if (!m) throw new Error(`Bad number at ${i}`);
      out.push({ t: 'num', v: Number(m[0]) });
      i += m[0].length;
      continue;
    }
    if (/[A-Za-z_]/.test(c)) {
      const m = /^[A-Za-z_][A-Za-z0-9_]*/.exec(src.slice(i))!;
      out.push({ t: 'id', v: m[0] });
      i += m[0].length;
      continue;
    }
    if (src.startsWith('**', i)) { out.push({ t: 'op', v: '**' }); i += 2; continue; }
    if ('+-*/^(),'.includes(c)) { out.push({ t: 'op', v: c === '^' ? '**' : c }); i++; continue; }
    throw new Error(`Unexpected "${c}" at ${i}`);
  }
  return out;
}

export function evaluate(src: string, vars: Record<string, number> = {}): number {
  const toks = tokenize(src);
  let p = 0;
  const peek = () => toks[p];
  const isOp = (v: string) => { const k = toks[p]; return !!k && k.t === 'op' && k.v === v; };
  const expect = (v: string) => { if (!isOp(v)) throw new Error(`Expected "${v}"`); p++; };

  function expr(): number {
    let v = term();
    while (isOp('+') || isOp('-')) {
      const op = (toks[p++] as { v: string }).v;
      const r = term();
      v = op === '+' ? v + r : v - r;
    }
    return v;
  }
  function term(): number {
    let v = unary();
    while (isOp('*') || isOp('/')) {
      const op = (toks[p++] as { v: string }).v;
      const r = unary();
      v = op === '*' ? v * r : v / r;
    }
    return v;
  }
  function unary(): number {
    if (isOp('-')) { p++; return -unary(); }
    if (isOp('+')) { p++; return unary(); }
    return power();
  }
  function power(): number {
    const base = atom();
    if (isOp('**')) { p++; return base ** unary(); }
    return base;
  }
  function atom(): number {
    const k = peek();
    if (!k) throw new Error('Unexpected end');
    if (k.t === 'num') { p++; return k.v; }
    if (k.t === 'id') {
      p++;
      if (isOp('(')) {
        const f = FUNCS[k.v];
        if (!f) throw new Error(`Unknown function ${k.v}`);
        p++;
        const a = expr();
        expect(')');
        return f(a);
      }
      if (k.v in vars) return vars[k.v];
      if (k.v in CONSTS) return CONSTS[k.v];
      throw new Error(`Unknown name ${k.v}`);
    }
    if (isOp('(')) { p++; const v = expr(); expect(')'); return v; }
    throw new Error(`Unexpected "${k.v}"`);
  }

  const v = expr();
  if (p !== toks.length) throw new Error('Trailing input');
  return v;
}

/** Significant figures needed to write a number exactly (up to 15). */
export function sigFigs(n: number): number {
  if (!Number.isFinite(n) || n === 0) return 1;
  const s = Number(n.toPrecision(12)).toExponential().split('e')[0].replace('-', '').replace('.', '');
  return s.replace(/0+$/, '').length || 1;
}

/** Writes a number the way a question would: no long tails. */
export function formatNumber(n: number): string {
  const r = Number(n.toPrecision(10));
  return String(r);
}
