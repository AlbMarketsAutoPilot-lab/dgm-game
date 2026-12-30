// Math mode M9, Grade 6: numeric and algebraic expressions as texts (first used by Topic 3). An expression is written the
// way a child reads it: "3 × (4 + 2)²", "4x + 7", "1/2 n", "[20 − (3 + 5)] ÷ 4". Its value is always an exact fraction.
//   V      the value of an expression, with values for its letters
//   same   two expressions are equivalent (tried with three sets of values)
//   put    an expression with its letters replaced by numbers: "3x²" with x = 5 is "3 × 5²"
//   run    an expression without letters worked out step by step, the right way or with one real mistake, so that wrong
//          options and corrections follow from it
//   vq6, evq, aq   questions answered by a value or by an expression
import { type Rnd, shuffled } from "../gk";
import type { Level, Question } from "../course";
import { ans, type Cand, cm, D, fAdd, fMul, fSub, div, form, type Gen, NB, Q6 as q6, nq as nq0, type R, type RC, re, red, S, sup, type TCand, tq as tq0, X } from "./shared";

/** a correction never starts with a small letter: "x is multiplied too." → "Here x is multiplied too." */
const cap = <T>([o, t]: [T, string]): [T, string] => [o, /^[a-z]/.test(t) ? `Here ${t}` : t];
export const tq = (l: Level, q: string, a: string, c: TCand[], why: string, ex: Partial<Question> = {}): Question => { const x = tq0(l, q, a, c.map(cap), why, ex); return a.endsWith(".") ? { ...x, right: x.right.replace(`${a}.`, a) } : x; };
export const nq = (l: Level, q: string, n: number, c: Cand[], why: string, st = 1, ex: Partial<Question> = {}) => nq0(l, q, n, c.map(cap), why, st, ex);

/** every number past 999 in a quiz gets its commas: "16 × 72 = 1152" → "1,152" */
const commas = (t: string) => t.replace(/(?<![\d.,])\d{4,}/g, (n) => cm(Number(n)));
export const Q6 = (...f: Gen[]) => { const g = q6(...f); return (rnd: Rnd): Question[] => g(rnd).map((q) => ({ ...q, question: commas(q.question), answer: commas(q.answer), right: commas(q.right), wrong: q.wrong.map((w) => ({ ...w, option: commas(w.option), text: commas(w.text) })), ...(q.optionPics ? { optionPics: Object.fromEntries(Object.entries(q.optionPics).map(([k, p]) => [commas(k), p])) } : {}) })); };

export const M = "−";
const SUP = "⁰¹²³⁴⁵⁶⁷⁸⁹", isSup = (t: string) => SUP.includes(t[0]);
const unsup = (t: string) => Number([...t].map((c) => SUP.indexOf(c)).join(""));
/** a power as text: a fraction or a decimal as the base stands in parentheses */
export const pw = (b: number | string, k: number) => `${/[./]/.test(String(b)) ? `(${b})` : b}${sup(k)}`;
const TOK = /\d+ \d+\/\d+|\d+\/\d+|\d[\d,]*(?:\.\d+)?|[a-z]|[+−×÷/()[\]]|[⁰¹²³⁴⁵⁶⁷⁸⁹]+/g;
const tokens = (e: string): string[] => e.replace(/\u00a0/g, " ").match(TOK) ?? [];
/** "3 1/4", "0.25", "1,200" as a fraction */
export const pv = (t: string): R => {
  const f = /^(?:(\d+) )?(\d+)\/(\d+)$/.exec(t);
  if (f) return [Number(f[1] ?? 0) * Number(f[3]) + Number(f[2]), Number(f[3])];
  const [w, d = ""] = t.replace(/,/g, "").split(".");
  return red([Number(w + d), 10 ** d.length]);
};
/** a value as a decimal of at most 6 places, or undefined */
export const dec = (r: R): string | undefined => {
  const [t, n] = red(r); let p = 0;
  while (p <= 6 && (t * 10 ** p) % n) p++;
  if (p > 6) return undefined;
  const v = String(Math.round((t * 10 ** p) / n)).padStart(p + 1, "0"), w = v.slice(0, v.length - p), d = v.slice(v.length - p);
  return cm(Number(w)) + (p ? `.${d}` : "");
};
type Vars = Record<string, R>;
export function V(e: string, vars: Vars = {}): R {
  const l = tokens(e); let i = 0;
  const atom = (): R => {
    const t = l[i++];
    if (t === "(" || t === "[") { const v = sum(); i++; return v; }
    if (/^[a-z]$/.test(t)) return vars[t];
    return pv(t);
  };
  const pow = (): R => { const b = atom(); if (i < l.length && isSup(l[i])) { const k = unsup(l[i++]); let v: R = [1, 1]; for (let j = 0; j < k; j++) v = red(fMul(v, b)); return v; } return b; };
  const impl = (): R => { let v = pow(); while (i < l.length && !/^[+−×÷)\]]$/.test(l[i])) { if (l[i] === "/") { i++; v = red(div(v, pow())); } else v = red(fMul(v, pow())); } return v; };
  const prod = (): R => { let v = impl(); while (l[i] === X || l[i] === D) { const o = l[i++], w = impl(); v = red(o === X ? fMul(v, w) : div(v, w)); } return v; };
  const sum = (): R => { let v: R; if (l[i] === M) { i++; const w = prod(); v = [-w[0], w[1]]; } else v = prod(); while (l[i] === "+" || l[i] === M) { const o = l[i++], w = prod(); v = red(o === "+" ? fAdd(v, w) : fSub(v, w)); } return v; };
  return sum();
}
const TRY: R[][] = [[[7, 1], [11, 1], [13, 1], [5, 1]], [[17, 2], [3, 1], [29, 3], [19, 1]], [[1, 3], [23, 1], [2, 1], [31, 7]]];
const lettersOf = (e: string) => [...new Set(e.match(/[a-z]/g) ?? [])];
export const eqR = (a: R, b: R) => a[0] * b[1] === b[0] * a[1];
export const same = (a: string, b: string) => {
  const ls = [...new Set([...lettersOf(a), ...lettersOf(b)])].sort();
  return TRY.every((t) => { const vars = Object.fromEntries(ls.map((x, i) => [x, t[i]])); return eqR(V(a, vars), V(b, vars)); });
};
const show = (l: string[]) => l.join(" ").replace(/([([]) /g, "$1").replace(/ ([)\]])/g, "$1").replace(/ ([⁰¹²³⁴⁵⁶⁷⁸⁹])/g, "$1");
/** letters replaced by numbers, with the × that is not written between them */
export const put = (e: string, vars: Record<string, string>) => {
  const l = tokens(e), out: string[] = [];
  l.forEach((t, i) => {
    const p = l[i - 1], start = !/^[+−×÷/)\]]$/.test(t) && !isSup(t);
    if (i && start && !/^[+−×÷/([]$/.test(p)) out.push(X);
    const v = vars[t];
    out.push(v === undefined ? (t === "/" ? D : t) : /[./]/.test(v) && l[i + 1] && isSup(l[i + 1]) ? `(${v})` : v);
  });
  return show(out);
};
/** the letters with their values: "x = 5 and y = 2" */
export const given = (vars: Record<string, string>) => Object.entries(vars).map(([k, v]) => `${k}${NB}=${NB}${v.replace(/ /g, NB)}`).join(" and ");

// ---- step by step ----
type Mode = "ok" | "l2r" | "skip" | "pmul" | "late" | "add" | "dist";
const MD = X + D, AS = `+${M}`;
const STEP = /\((?:(?:\d+ )?\d+\/\d+|\d+\.\d+)\)[⁰¹²³⁴⁵⁶⁷⁸⁹]+|(?:\d+ \d+\/\d+|\d+\/\d+|\d[\d,]*(?:\.\d+)?)[⁰¹²³⁴⁵⁶⁷⁸⁹]*|[+−×÷([]|[)\]][⁰¹²³⁴⁵⁶⁷⁸⁹]*/g;
const base = (t: string) => t.replace(/[()⁰¹²³⁴⁵⁶⁷⁸⁹]/g, ""), expo = (t: string) => /[⁰¹²³⁴⁵⁶⁷⁸⁹]+$/.exec(t)?.[0] ?? "";
const isN = (t: string) => /\d/.test(t);
/** how the numbers of an expression are written: whole, decimal, fraction */
export type Kd = "w" | "d" | "f";
export const kd = (e: string): Kd => (e.includes("/") ? "f" : e.includes(".") ? "d" : "w");
export const wr = (r: R, k: Kd): string | undefined => (r[0] <= 0 ? undefined : k === "f" ? S(r) : k === "d" ? dec(r) : r[0] % r[1] ? undefined : cm(r[0] / r[1]));
export type Run = { v: R; t: string; s: string[]; l: string[]; m: R[] };
/** Every step (`s`), the line after it (`l`) and its result (`m`); undefined when a result is not above 0 or cannot be
 * written like the numbers of the expression. */
export function run(e0: string, mode: Mode = "ok"): Run | undefined {
  let e = e0.replace(/\u00a0/g, " ");
  const k = kd(e);
  if (mode === "skip") { const f = e.replace(/\(([\d ./]+)\)(?=[⁰¹²³⁴⁵⁶⁷⁸⁹])/g, "<$1>").replace(/[()[\]]/g, ""); e = f.replace(/</g, "(").replace(/>/g, ")"); }
  if (mode === "dist") e = e.replace(/\((\S+) ([+−]) (\S+)\)([⁰¹²³⁴⁵⁶⁷⁸⁹]+)/g, "($1$4 $2 $3$4)");
  if (mode !== "ok" && ((mode === "skip" || mode === "dist") && e === e0.replace(/\u00a0/g, " "))) return undefined;
  let l: string[] = e.match(STEP)!;
  const r: Run = { v: [0, 1], t: "", s: [], l: [], m: [] };
  const unwrap = () => {
    for (let c = 2; c < l.length; c++) if (/^[)\]]/.test(l[c]) && isN(l[c - 1]) && /^[([]$/.test(l[c - 2]) && !expo(l[c - 1])) {
      const x = expo(l[c]); l = [...l.slice(0, c - 2), x ? (/[./]/.test(l[c - 1]) ? `(${l[c - 1]})${x}` : `${l[c - 1]}${x}`) : l[c - 1], ...l.slice(c + 1)]; c = 1;
    }
  };
  unwrap();
  while (l.length > 1 || expo(l[0])) {
    let c = l.findIndex((t) => /^[)\]]/.test(t)), o = -1;
    if (c < 0) c = l.length; else for (o = c - 1; !/^[([]$/.test(l[o]); o--);
    const p = l.findIndex((t, j) => j > o && j < c && isN(t) && expo(t) !== "");
    let v: R, from: number, n: number, txt: string;
    if (p >= 0 && mode === "late" && p - 2 > o && l[p - 1] === X && !expo(l[p - 2])) {
      v = red(fMul(pv(l[p - 2]), pv(base(l[p])))); const w = wr(v, k); if (!w) return undefined;
      r.s.push(`${l[p - 2]} ${X} ${base(l[p])} = ${w}`); l = [...l.slice(0, p - 2), /[./]/.test(w) ? `(${w})${expo(l[p])}` : `${w}${expo(l[p])}`, ...l.slice(p + 1)]; r.l.push(show(l)); r.m.push(v); continue;
    }
    if (p >= 0) {
      const b = pv(base(l[p])), q = unsup(expo(l[p]));
      v = mode === "pmul" ? red([b[0] * q, b[1]]) : V(l[p]); from = p; n = 1; txt = mode === "pmul" ? `${base(l[p])} ${X} ${q}` : l[p];
    } else {
      const rank = mode === "l2r" ? [MD + AS] : mode === "add" ? [AS, MD] : [MD, AS]; let i = -1;
      for (const x of rank) { i = l.findIndex((t, j) => j > o && j < c && t.length === 1 && x.includes(t)); if (i >= 0) break; }
      const [a, b, op] = [pv(l[i - 1]), pv(l[i + 1]), l[i]];
      if (op === D && b[0] === 0) return undefined;
      v = red(op === "+" ? fAdd(a, b) : op === M ? fSub(a, b) : op === X ? fMul(a, b) : div(a, b)); from = i - 1; n = 3; txt = `${l[i - 1]} ${op} ${l[i + 1]}`;
    }
    const w = wr(v, k); if (!w) return undefined;
    l = [...l.slice(0, from), w, ...l.slice(from + n)]; unwrap();
    r.s.push(`${txt} = ${w}`); r.l.push(show(l)); r.m.push(v);
  }
  r.v = pv(l[0]); r.t = l[0];
  return r;
}
export const val = (e: string) => run(e)!.v;
export const vt = (e: string) => run(e)!.t;
export const how = (e: string) => { const s = run(e)!.s; return s.length === 1 ? `${s[0]}.` : `First ${s.join(", then ")}.`; };
export const SAY: Record<Exclude<Mode, "ok">, string> = {
  pmul: "An exponent counts equal factors; it is not a factor itself.",
  late: "The exponent belongs only to the number right before it.",
  skip: "Do what is inside the parentheses first.",
  dist: "Work out the sum or difference in the parentheses before the exponent.",
  l2r: "Multiply and divide before you add and subtract.",
  add: "Do not add or subtract before you multiply or divide.",
};
export const MODES = Object.keys(SAY) as (keyof typeof SAY)[];
const NOT: Record<string, [string, string]> = { "+": [M, "Add in the last step, do not subtract."], [M]: ["+", "Subtract in the last step, do not add."], [X]: ["+", "Multiply in the last step, do not add."], [D]: [X, "Divide in the last step, do not multiply."] };
/** the values that real mistakes lead to */
export function slipsOf(rnd: Rnd, e: string): RC[] {
  const ok = run(e)!, out: RC[] = shuffled(rnd, MODES.flatMap((m): RC[] => { const r = run(e, m); return r ? [[r.v, SAY[m]]] : []; }));
  const m = /^(.+) ([+−×÷]) (.+) = /.exec(ok.s[ok.s.length - 1]);
  if (m && !expo(m[1])) { const [o, t] = NOT[m[2]], x = V(`${m[1]} ${o} ${m[3]}`); out.push([x, t]); }
  if (ok.m.length > 1) out.push([ok.m[ok.m.length - 2], "That is not the end: one more step is missing."]);
  const f = /(?<![\d./⁰¹²³⁴⁵⁶⁷⁸⁹)\]] ?)(\d+(?:\.\d+)?) × (\d+(?:\.\d+)?)(?! ?[\d./⁰¹²³⁴⁵⁶⁷⁸⁹])/.exec(e.replace(/\u00a0/g, " "));
  if (f) out.push([V(e.replace(/\u00a0/g, " ").replace(f[0], `(${f[1]} + ${f[2]})`)), `Multiply ${f[1]} and ${f[2]}, do not add them.`]);
  return out;
}

// ---- questions ----
/** short expressions stay on one line */
export const nb = (e: string) => (e.length <= 26 ? e.replace(/ /g, NB) : e.replace(/(\d) (\d+\/\d+)/g, `$1${NB}$2`));
export const ask = (rnd: Rnd, e: string) => form(rnd, `Find the value of ${nb(e)}.`, `Evaluate ${nb(e)}. What do you get?`);
/** a question answered by a value, written as a whole number, a decimal or a fraction */
export function vq6(l: Level, q: string, v: R, cands: RC[], why: string, k: Kd = "w", ex: Partial<Question> = {}): Question {
  const ok = cands.filter(([r]) => r[0] > 0 && r[1] > 0 && !eqR(r, v)).map(cap);
  if (k === "w") return nq(l, q, v[0] / v[1], ok.filter(([r]) => r[0] % r[1] === 0).map(([r, t]) => [r[0] / r[1], t]), why, 1, ex);
  if (k === "f") return ans(l, q, v, ok, why, ex);
  const a = dec(v)!, p = (a.split(".")[1] ?? "").length || 1, seen: R[] = [], out: TCand[] = [];
  const near = [1, -1, 2, -2].map((i): RC => [fAdd(red(v), [i, 10 ** p]), `That is ${dec([Math.abs(i), 10 ** p])} too ${i > 0 ? "much" : "little"}.`]);
  for (const [r, t] of [...ok, ...near]) { const d = r[0] > 0 ? dec(r) : undefined; if (d && !eqR(r, v) && !seen.some((x) => eqR(x, r))) { seen.push(r); out.push([d, t]); } }
  return tq(l, q, a, out, why, ex);
}
/** the value of an expression without letters; `first`: mistakes that come before the usual ones */
export const evq = (rnd: Rnd, l: Level, q: string, e: string, first: RC[] = [], ex: Partial<Question> = {}, pre = "") => vq6(l, q, val(e), [...first, ...slipsOf(rnd, e)], pre + how(e), kd(e), ex);
/** a question answered by an expression: options with the same value as the answer are left out */
export const aq = (l: Level, q: string, a: string, cands: TCand[], why: string, ex: Partial<Question> = {}) =>
  tq(l, q, a, cands.filter(([o], i) => o !== a && !same(o, a) && cands.findIndex(([p]) => p === o) === i), why, ex);
/** numbers for the letters A to G of a pattern: tries until every step works and `ok` holds */
export const mk = (pat: string, g: Record<string, () => number | string>, ok: (r: Run, n: Record<string, number>, e: string) => boolean = () => true): string => re(() => {
  const x: Record<string, number | string> = {}; for (const k of Object.keys(g)) x[k] = g[k]();
  const e = pat.replace(/[A-G]/g, (c) => (typeof x[c] === "number" ? cm(x[c] as number) : String(x[c]))), r = run(e);
  return r && ok(r, x as Record<string, number>, e) ? e : undefined;
});

// ---- sums of terms ----
export type Tm = [number | R, string];
const rr = (c: number | R): R => (typeof c === "number" ? [c, 1] : red(c));
/** a term: 3x, x, 7, 1/2 x, 1.5x */
export const tm = (c0: number | R, v: string, d = false): string => { const c = rr(c0); return v === "" ? (d ? dec(c)! : S(c)) : c[0] === c[1] ? v : c[1] === 1 ? `${cm(c[0])}${v}` : d ? `${dec(c)}${v}` : `${S(c).replace(" ", NB)}${NB}${v}`; };
/** terms as a sum: [[4, "x"], [-7, ""]] → "4x − 7"; terms with 0 are left out */
export const po = (l: Tm[], d = false): string => l.map(([c, v]): Tm => [rr(c), v]).filter(([c]) => (c as R)[0] !== 0).map(([c, v], i) => { const [t, n] = c as R; return `${i ? (t < 0 ? ` ${M} ` : " + ") : t < 0 ? M : ""}${tm([Math.abs(t), n], v, d)}`; }).join("") || "0";
