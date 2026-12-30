// Math mode M9, Grade 8: what several Topics share (one file per Topic, as in Grade 7). The helpers of Grade 7 (numbers with a
// sign) are used again from their own file. New here: powers with negative exponents, roots, decimals with a bar over the
// digits that repeat, numbers in scientific notation, all as text the quiz screen draws (src/ui/quiz.ts, `roots`):
//   pw     a power: 5⁻³, (−2)⁴, (3/4)⁻²
//   rt, cb a root: √45, √(9/16), ∛(−27); the parentheses are not seen, the bar takes their place
//   rep    a decimal with a bar: rep("0.5", "83") is 0.5 and 83 repeating (a combining line after each digit that repeats)
//   dx     a fraction as such a decimal, by long division
//   N      the value of any such text as a number, letters too (each has its own value): for wrong options that would be right
//   vp     a question answered by a text; options with the value of the answer or of each other are left out
//   SN     a number d × 10^e, exact; `sci` writes it in scientific notation, `std` in standard form, `scq` asks for it
import { clash, differing } from "../distinct";
import { type GkChapter, pick, type Rnd, shuffled } from "../gk";
import type { IntroPart, Level, Question } from "../course";
import { C as C6, makers as makers6 } from "../g6/shared";
import { F, isInt, type NC, nu as nu6 } from "../g6/t05";
import { gcd, M, NB, tq, type TCand, X } from "../g7/shared";

export { ask, cm, D, dec, form, fr, gcd, type Gen, I, M, minus, nb, NB, neg, nrm, nv, over, plus, Q6, type R, type RC, re, S, sg, sq, type TCand, times, tq, u, who, X, zi } from "../g7/shared";
export { red } from "../g6/shared";
export { opts, pickQ, retry, some } from "../g7/t02";
export { F, half, isInt, type NC } from "../g6/t05";

/** A number as the answer, as in Grade 6; for a whole number the right one stands in each of the 4 places equally often,
 * whatever the mistakes are (near numbers fill the side that has too few). */
export const nu: typeof nu6 = (r, l, q, v, cands, why, o = {}) => {
  if (!isInt(v) || o.m || o.f || o.d || o.p) return nu6(r, l, q, v, cands, why, o);
  const st = v >= 60 ? 10 : 1, seen = new Set([v]), take = (c: NC[]) => c.filter(([x]) => isInt(x) && x > 0 && x < v * 1100 && !seen.has(x) && !!seen.add(x));
  const real = take(shuffled(r, cands)), more = take([1, -1, 2, -2, 3, -3].map((k): NC => [v + k * st, `That is ${F(Math.abs(k) * st)} too ${k > 0 ? "much" : "little"}.`]));
  const side = (b: boolean, k: number) => [...real, ...more].filter(([x]) => x < v === b).slice(0, k), low = side(true, pick(r, [0, 1, 2, 3])), best = [...low, ...side(false, 3 - low.length)];
  return tq(l, q, F(v), [...best, ...side(true, 6).filter((c) => !best.includes(c))].map(([x, t]): TCand => [F(x), t]), why, o.ex);
};

const C = (id: string, intro: GkChapter["intro"], quiz: GkChapter["quiz"]): GkChapter => ({ ...C6(id, intro, quiz), id: `g8-${id}` });
export const makers = <T extends string>(quiz: Record<T, GkChapter["quiz"]>, intro: Record<T, IntroPart[]>) => makers6(quiz, intro, C);

// ---- texts ----
const UP = "⁰¹²³⁴⁵⁶⁷⁸⁹";
/** an exponent, also a negative one: −3 → "⁻³" */
export const ex = (k: number) => (k < 0 ? "⁻" : "") + [...String(Math.abs(k))].map((c) => UP[Number(c)]).join("");
/** a power; a negative number, a fraction, a decimal or an expression as the base stands in parentheses */
export const pw = (b: number | string, k: number) => { const t = typeof b === "number" ? (b < 0 ? `${M}${-b}` : String(b)) : b; return `${/^(\d+|[a-z])$/.test(t) ? t : `(${t})`}${ex(k)}`; };
/** the same, and just the base for the exponent 1 */
export const p1 = (b: number | string, k: number) => (k === 1 ? pw(b, 1).slice(0, -1) : pw(b, k));
const under = (x: number | string) => { const t = String(x).replace("-", M); return /^(\d[\d.,]*|[a-z])$/.test(t) ? t : `(${t})`; };
export const rt = (x: number | string) => `√${under(x)}`, cb = (x: number | string) => `∛${under(x)}`;
const LINE = "\u0305";
export const rep = (before: string, r: string) => before + [...r].map((c) => c + LINE).join("");
/** t/n by long division: whole part, digits before the repeating ones, repeating digits ("" when it ends) */
export const long = (t: number, n: number) => {
  const w = Math.floor(t / n), at = new Map<number, number>(); let q = t % n, d = "";
  while (q && !at.has(q)) { at.set(q, d.length); q *= 10; d += Math.floor(q / n); q %= n; }
  const k = q ? at.get(q)! : d.length; return { w, pre: d.slice(0, k), r: d.slice(k) };
};
export const dx = (t: number, n: number) => { const { w, pre, r } = long(t, n); return rep(`${w}${pre || r ? "." : ""}${pre}`, r); };

// ---- the value of a text ----
const TOK = new RegExp(`\\d+ \\d+/\\d+|\\d[\\d,]*(?:\\.\\d*?(?:\\d${LINE})+|\\.\\d+)?|[⁻⁰¹²³⁴⁵⁶⁷⁸⁹]+|[a-zπ√∛()+−×÷/]`, "g");
const letter = (c: string) => 1.37 + ((c.charCodeAt(0) * 7) % 26) * 0.113;
const one = (t: string): number => {
  const f = /^(\d+) (\d+)\/(\d+)$/.exec(t); if (f) return Number(f[1]) + Number(f[2]) / Number(f[3]);
  if (!t.includes(LINE)) return Number(t.replace(/,/g, ""));
  const [w, d] = t.split("."), i = d.indexOf(LINE) - 1, r = d.slice(i).replaceAll(LINE, "");
  return Number(w) + (Number(d.slice(0, i) || 0) + Number(r) / (10 ** r.length - 1)) / 10 ** i;
};
const known = new Map<string, number>();
/** NaN for a text that is no expression */
export function N(e0: string): number {
  const old = known.get(e0); if (old !== undefined) return old;
  const e = e0.replace(/\u00a0/g, " ").replace(/([\d.]+)E(−?)(\d+)/g, (_, m: string, s: string, k: string) => `${m} × 10${s ? "⁻" : ""}${[...k].map((c) => UP[Number(c)]).join("")}`);
  const l = e.match(TOK) ?? []; let i = 0, bad = l.join("").replace(/ /g, "") !== e.replace(/ /g, "");
  const pow = (): number => {
    const t = l[i++]; let v: number;
    if (t === "(") { v = sum(); if (l[i++] !== ")") bad = true; }
    else if (t === "√") v = Math.sqrt(pow0()); else if (t === "∛") v = Math.cbrt(pow0());
    else if (t === "π") v = Math.PI; else if (t && /^[a-z]$/.test(t)) v = letter(t); else if (t && /^\d/.test(t)) v = one(t); else { bad = true; return NaN; }
    if (l[i] && /^[⁻⁰-⁹¹²³]/.test(l[i])) { const s = l[i++], k = Number([...s.replace("⁻", "")].map((c) => UP.indexOf(c)).join("")); v = v ** (s[0] === "⁻" ? -k : k); }
    return v;
  };
  /** what stands under a root: one number, letter or group, without an exponent after it */
  const pow0 = (): number => { const t = l[i]; if (t === "(") { i++; const v = sum(); if (l[i++] !== ")") bad = true; return v; } i++; return t && /^[a-z]$/.test(t) ? letter(t) : t && /^\d/.test(t) ? one(t) : ((bad = true), NaN); };
  const near = (): number => { let v = pow(); while (i < l.length && !/^[+−×÷)]$/.test(l[i])) { if (l[i] === "/") { i++; v /= pow(); } else v *= pow(); } return v; };
  const prod = (): number => { let v = near(); while (l[i] === "×" || l[i] === "÷") { const o = l[i++], w = near(); v = o === "×" ? v * w : v / w; } return v; };
  const sum = (): number => { let v: number; if (l[i] === M) { i++; v = -prod(); } else v = prod(); while (l[i] === "+" || l[i] === M) { const o = l[i++], w = prod(); v = o === "+" ? v + w : v - w; } return v; };
  const v = l.length ? sum() : NaN, out = bad || i < l.length ? NaN : v; if (known.size > 20000) known.clear(); known.set(e0, out); return out;
}
export const eqN = (a: number, b: number) => a === b || Math.abs(a - b) <= 1e-9 * Math.max(Math.abs(a), Math.abs(b));
/** A text as the answer. Mistakes with the value of the answer (or of a mistake before them) are left out; undefined when
 * fewer than 3 are left (`retry` then takes other numbers). `keep`: the first mistakes, always shown if they are wrong. */
export const vp = (r: Rnd, l: Level, q: string, a: string, c: TCand[], why: string, x: Partial<Question> = {}, keep = 0): Question | undefined => {
  const vals = [N(a)], texts = [a], out: TCand[] = [];
  for (const [o, t] of [...c.slice(0, keep), ...shuffled(r, c.slice(keep))]) { const v = N(o); if (texts.some((x) => clash(x, o)) || (!Number.isNaN(v) && vals.some((w) => eqN(v, w)))) continue; vals.push(v); texts.push(o); out.push([o, t]); }
  return out.length < 3 ? undefined : tq(l, q, a, out.slice(0, 3), why, x);
};

// ---- scientific notation ----
/** d × 10^e, d a whole number */
export type SN = [number, number];
export const norm = ([d, e]: SN): SN => { while (d && d % 10 === 0) { d /= 10; e++; } return [Math.round(d), e]; };
const digits = (d: number) => String(Math.abs(d));
/** the exponent in scientific notation */
export const expo = (n: SN) => { const [d, e] = norm(n); return digits(d).length - 1 + e; };
const comma = (t: string) => t.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
/** standard form: 5,200,000 or 0.0000052 */
export const std = (n: SN): string => {
  const [d, e] = norm(n), t = digits(d); if (e >= 0) return comma(t + "0".repeat(e));
  const p = t.padStart(1 - e, "0"); return `${comma(p.slice(0, p.length + e))}.${p.slice(p.length + e)}`;
};
/** m × 10^k with any first factor */
export const ten = (m: string, k: number) => `${m}${NB}${X}${NB}10${ex(k)}`;
/** the first factor, at least 1 and less than 10 */
export const first = (n: SN) => { const [d] = norm(n), t = digits(d); return t.length > 1 ? `${t[0]}.${t.slice(1)}` : t; };
export const sci = (n: SN) => ten(first(n), expo(n));
/** the same value with the exponent k: 52.4 × 10⁶ */
export const at = (n: SN, k: number) => ten(std([norm(n)[0], norm(n)[1] - k]), k);
/** the number a calculator shows: 5.2E6 */
export const eTxt = (n: SN) => `${first(n)}E${expo(n) < 0 ? M : ""}${Math.abs(expo(n))}`;
export const pow10 = (n: SN, k: number): SN => [n[0], n[1] + k];
const line = (a: SN, b: SN): [number, number, number] => { const e = Math.min(a[1], b[1]); return [a[0] * 10 ** (a[1] - e), b[0] * 10 ** (b[1] - e), e]; };
export const sAdd = (a: SN, b: SN): SN => { const [x, y, e] = line(a, b); return norm([x + y, e]); };
export const sSub = (a: SN, b: SN): SN => { const [x, y, e] = line(a, b); return norm([x - y, e]); };
export const sMul = (a: SN, b: SN): SN => norm([a[0] * b[0], a[1] + b[1]]);
/** undefined when the quotient has more than 4 digits */
export const sDiv = (a0: SN, b0: SN): SN | undefined => { const a = norm(a0), b = norm(b0), g = gcd(a[0], b[0]); let t = a[0] / g, e = a[1] - b[1]; const n = b[0] / g; for (let i = 0; i < 4 && t % n; i++) { t *= 10; e--; } return t % n || digits(t / n).length > 4 ? undefined : norm([t / n, e]); };
export const sNum = (n: SN) => Number(`${n[0]}e${n[1]}`);
/** A number in scientific notation as the answer. `c`: wrong numbers; `x`: wrong texts (also the right value in a wrong
 * form, only when the question asks for scientific notation). */
export const scq = (r: Rnd, l: Level, q: string, a: SN, c: [SN | undefined, string][], why: string, x: TCand[] = [], px: Partial<Question> = {}): Question | undefined => {
  const vals = [sNum(a)], out: TCand[] = [];
  for (const [n, t] of c) if (n && n[0] > 0 && !vals.some((v) => eqN(v, sNum(n)))) { vals.push(sNum(n)); out.push([sci(n), t]); }
  const all = [...out, ...x.filter(([o], i) => o !== sci(a) && !out.some(([p]) => p === o) && x.findIndex(([p]) => p === o) === i)]; if (all.length < 3) return undefined;
  return tq(l, q, sci(a), pickMix(r, differing(sci(a), shuffled(r, all), ([o]) => o)), why, px);
};
/** three of the mistakes; exponents both too small and too great come up equally often */
const pickMix = (r: Rnd, c: TCand[]) => { const s = shuffled(r, c); return s.length < 4 || r() < 0.5 ? s.slice(0, 3) : [pick(r, s.slice(0, 2)), ...s.slice(2, 4)].slice(0, 3); };
