// Math mode M9, Grade 7: what several Topics share (one file per Topic, as in Grade 6). The helpers of Grade 6 are used again
// from their own files. New here: numbers with a sign. A number is an exact fraction R = [numerator, denominator], and the
// numerator carries the sign. It is written as an integer, a decimal, a fraction or an amount of dollars (`K`), with a true
// minus sign; after an operation a negative number stands in parentheses: 5 − (−3).
//   sg, pn     a number as text; pn puts a negative one in parentheses
//   val        the value of an expression with negative numbers and absolute values
//   sq         a question answered by a number with a sign: the sign slip is always a wrong option, and the right number
//              stands in each of the 4 places about as often
//   aS, sS, mS, qS   the slips of a sum, a difference, a product, a quotient
//   aW, sW, mW, qW   the work, written out with the rule of signs
import { type GkChapter, int, pick, type Rnd, shuffled } from "../gk";
import type { IntroPart, Level, Question } from "../course";
import { C as C6, D, dWhy, fAdd, fMul, fSub, form, gcd, div, type Gen, makers as makers6, NB, type R, type RC, red, S, slips, dSlips, type TCand, X } from "./../g6/shared";
import { dec, M, nb, Q6 as q6, tq, V } from "../g6/expr";

export { type Cand, cm, D, form, gcd, type Gen, I, NB, type R, re, type RC, S, type TCand, two, u, usd, who, X } from "../g6/shared";
export { dec, M, nb, tq } from "../g6/expr";
export { alt } from "../g6/shared";

const C = (id: string, intro: GkChapter["intro"], quiz: GkChapter["quiz"]): GkChapter => ({ ...C6(id, intro, quiz), id: `g7-${id}` });
export const makers = <T extends string>(quiz: Record<T, GkChapter["quiz"]>, intro: Record<T, IntroPart[]>) => makers6(quiz, intro, C);

// ---- texts: amounts stay beside their units, 1 has the singular, short expressions stay on one line ----
const UN = "(?:meters?|kilometers?|centimeters?|liters?|kilograms?|feet|foot|inch(?:es)?|yards?|miles?|gallons?|pounds?|degrees?|hours?|minutes?|seconds?|days?|weeks?|months?|points?|floors?|units?|dollars?)";
const GLUE = new RegExp(`(\\d) (?=${UN}\\b)`, "g");
export const tidy = (t: string) => t.replace(/(^|[^\d.,/:$][ \u00a0]|\()1([ \u00a0])(meters|kilometers|liters|kilograms|feet|yards|miles|pounds|gallons|degrees|hours|minutes|units|days|weeks|points|floors)\b/g, (_, p: string, g: string, x: string) => `${p}1${g}${x === "feet" ? "foot" : x.slice(0, -1)}`).replace(GLUE, `$1${NB}`).replace(/(\d) (\d+\/\d+)/g, `$1${NB}$2`);
export const Q6 = (...f: Gen[]) => { const g = q6(...f); return (rnd: Rnd): Question[] => g(rnd).map((q) => ({ ...q, question: tidy(q.question), answer: tidy(q.answer), right: tidy(q.right), wrong: q.wrong.map((w) => ({ ...w, option: tidy(w.option), text: tidy(w.text) })), ...(q.optionPics ? { optionPics: Object.fromEntries(Object.entries(q.optionPics).map(([k, p]) => [tidy(k), p])) } : {}) })); };

// ---- numbers with a sign ----
/** how a number is written: integer, decimal, fraction, dollars */
export type K = "i" | "d" | "f" | "m";
export const Rn = (k: number, n = 1): R => nrm([k, n]);
export const nrm = (r: R): R => { const [t, n] = red(r[1] < 0 ? [-r[0], -r[1]] : r); return [t || 0, n]; };
export const nv = (r: R) => r[0] / r[1];
export const neg = (r: R): R => nrm([-r[0], r[1]]), abs = (r: R): R => nrm([Math.abs(r[0]), Math.abs(r[1])]);
export const same = (a: R, b: R) => a[0] * b[1] === b[0] * a[1];
export const plus = (...l: R[]): R => l.reduce((a, b) => nrm(fAdd(a, b)), [0, 1]), minus = (a: R, b: R): R => nrm(fSub(a, b)), times = (...l: R[]): R => l.reduce((a, b) => nrm(fMul(a, b)), [1, 1]), over = (a: R, b: R): R => nrm(div(a, b));
/** 2 decimal places, or none for whole dollars */
const money = (a: R) => { const t = dec(a)!; return `$${t.includes(".") ? t.replace(/\.(\d)$/, ".$10") : t}`; };
export const sg = (r: R, k: K = "i"): string => { const a = abs(r); return (nrm(r)[0] < 0 ? M : "") + (k === "d" ? dec(a)! : k === "m" ? money(a) : S(a)); };
export const pn = (r: R, k: K = "i") => (nrm(r)[0] < 0 ? `(${sg(r, k)})` : sg(r, k));
/** integers as text */
export const Z = (n: number) => sg([n, 1]), P = (n: number) => pn([n, 1]);
/** a op b op c, left to right, as text: xp([a, b, c], "+−") */
export const xp = (l: R[], ops: string, k: K | K[] = "i") => nb(l.map((r, i) => { const kk = Array.isArray(k) ? k[i] : k; return i ? `${ops[i - 1]} ${pn(r, kk)}` : sg(r, kk); }).join(" "));
/** the value of an expression as a child reads it: "−3 × (4 − 7) + |−5|" */
export const val = (e: string): R => {
  let t = e.replace(/\u00a0/g, " ");
  while (t.includes("|")) t = t.replace(/\|([^|]+)\|/, (_, x: string) => `(${S(abs(V(x)))})`);
  return nrm(V(t));
};
/** an integer with a sign, |x| from lo to hi; `s` −1 or 1 sets the sign */
export const zi = (r: Rnd, lo: number, hi: number, s: number = r() < 0.5 ? -1 : 1): R => [s * int(r, lo, hi), 1];
export const sgn = (r: Rnd) => (r() < 0.5 ? -1 : 1);
/** a decimal with p places, |x| from lo to hi, its last digit not 0 */
export const df = (r: Rnd, lo: number, hi: number, p = 1, s = sgn(r)): R => { const m = 10 ** p; for (;;) { const k = int(r, Math.round(lo * m), Math.round(hi * m)); if (k % 10) return [s * k, m]; } };
/** a fraction in simplest form with whole part from lo to hi */
export const fr = (r: Rnd, dens: number[], lo = 0, hi = 0, s = sgn(r)): R => { const n = pick(r, dens); for (;;) { const t = int(r, 1, n - 1); if (gcd(t, n) === 1) return [s * (int(r, lo, hi) * n + t), n]; } };

// ---- a number as the answer ----
type Opt = { pos?: true; nosign?: true; ex?: Partial<Question>; f?: (r: R) => string; st?: number; dmax?: number };
const places = (r: R) => { const t = dec(abs(r)); return t === undefined ? 99 : (t.split(".")[1] ?? "").length; };
/** `pos`: only positive numbers make sense; `nosign`: no sign slip is added; `f`: how an option is written; `st`: the step of near numbers */
export function sq(r: Rnd, l: Level, q: string, v0: R, cands: RC[], why: string, k: K = "i", o: Opt = {}): Question {
  const v = nrm(v0), x0 = nv(v), f = o.f ?? ((x: R) => sg(x, k)), seen: number[] = [x0], pl = Math.max(1, places(v));
  const ok = (x: R) => x[1] !== 0 && Number.isFinite(nv(x)) && (k === "i" ? x[1] === 1 : k === "d" ? places(x) <= pl + 1 : k === "m" ? places(x) <= 2 : x[1] <= (o.dmax ?? 144)) && (!o.pos || x[0] > 0);
  const take = (c: RC[]) => c.flatMap(([x, t]): RC[] => { if (!x[1]) return []; const y = nrm(x); if (!ok(y) || seen.some((s) => Math.abs(s - nv(y)) < 1e-9)) return []; seen.push(nv(y)); return [[y, t]]; });
  const flip = o.pos || o.nosign || !v[0] ? [] : take([...cands.filter(([x]) => x[1] && same(nrm(x), neg(v))), [neg(v), "The number is right, but its sign is wrong."]]);
  const real = take(shuffled(r, cands)), st: R = o.st ? [o.st, 1] : k === "d" ? [1, 10 ** pl] : k === "f" ? [1, v[1]] : [1, 1];
  const more = take([1, -1, 2, -2, 3, -3].map((i): RC => [plus(v, times([i, 1], st)), `That is ${k === "m" ? money(times([Math.abs(i), 1], st)) : sg(times([Math.abs(i), 1], st), k)} too ${i > 0 ? "much" : "little"}.`]));
  // `low` of the 3 mistakes are smaller than the right number, if there are enough on both sides
  const low = !flip.length ? pick(r, [0, 1, 2, 3, 3]) : x0 < 0 ? pick(r, [0, 0, 1, 2]) : pick(r, [3, 3, 3, 2, 1]), under = flip.filter(([x]) => nv(x) < x0).length;
  const side = (c: RC[], b: boolean) => c.filter(([x]) => nv(x) < x0 === b), fill = (b: boolean, n: number) => { const c = side(real, b).slice(0, Math.max(0, n)); return c.length < n ? [...c, ...side(more, b).slice(0, b && low === 3 ? 2 : 1)] : c; };
  const best = [...flip, ...fill(true, low - under), ...fill(false, 3 - low - (flip.length - under))].slice(0, 3);
  return tq(l, q, f(v), [...best, ...[...real, ...more].filter((c) => !best.includes(c))].map(([x, t]): TCand => [f(x), t]), why, o.ex);
}
/** a question answered by an expression: options with the same value as the answer are left out */
export const eq = (l: Level, q: string, a: string, c: TCand[], why: string, ex: Partial<Question> = {}) => { const v = val(a); return tq(l, q, a, c.filter(([o]) => !same(val(o), v)), why, ex); };
/** "Which sum is positive?": one good expression and the first three others, all as given */
export const tell = (r: Rnd, l: Level, q: string, a: string, c: TCand[], why: string, ex: Partial<Question> = {}) => tq(l, q, a, shuffled(r, c), why, ex);
export const ask = (r: Rnd, e: string) => form(r, `What is ${nb(e)}?`, `Find ${nb(e)}.`, `Work out ${nb(e)}.`);
export const askMiss = (r: Rnd, e: string) => form(r, `Which number makes ${nb(e)} true?`, `Which number is missing in ${nb(e)}?`);

// ---- the rules of signs ----
const both = (a: R, b: R) => a[0] < 0 && b[0] < 0, differ = (a: R, b: R) => a[0] * b[0] < 0;
/** the work of a sum: "The signs are different: 12 − 7 = 5, and −12 is farther from 0, so the sum is −5." */
export const aW = (a: R, b: R, k: K = "i"): string => {
  const v = plus(a, b), [x, y] = [abs(a), abs(b)], [g, h] = nv(x) >= nv(y) ? [x, y] : [y, x], far = nv(x) >= nv(y) ? a : b;
  if (!a[0] || !b[0] || (!both(a, b) && !differ(a, b))) return `${sg(a, k)} + ${sg(b, k)} = ${sg(v, k)}.`;
  if (both(a, b)) return `Both numbers are negative: ${sg(x, k)} + ${sg(y, k)} = ${sg(plus(x, y), k)}, so the sum is ${sg(v, k)}.`;
  return v[0] ? `The signs are different: ${sg(g, k)} ${M} ${sg(h, k)} = ${sg(minus(g, h), k)}, and ${sg(far, k)} is farther from 0, so the sum is ${sg(v, k)}.` : `${sg(a, k)} and ${sg(b, k)} are opposites, so their sum is 0.`;
};
export const aS = (a: R, b: R, k: K = "i"): RC[] => {
  const v = plus(a, b), [x, y] = [abs(a), abs(b)], w = differ(a, b) ? plus(x, y) : minus(x, y), far = nv(x) >= nv(y) ? a : b;
  const t = differ(a, b) ? "The signs are different, so subtract the absolute values." : "The signs are the same, so add the absolute values.";
  return [[neg(v), both(a, b) ? "The sum of two negative numbers is negative." : `The sum has the sign of ${sg(far, k)}, the number farther from 0.`], [w, t], [neg(w), t]];
};
/** the work of a difference: add the opposite */
export const sW = (a: R, b: R, k: K = "i") => `Add the opposite: ${xp([a, neg(b)], "+", k)} = ${sg(minus(a, b), k)}.`;
export const sS = (a: R, b: R, k: K = "i"): RC[] => [[neg(minus(a, b)), `That is ${xp([b, a], M, k)}, the other way around.`], [plus(a, b), `That adds ${sg(b, k)}. To subtract it, add its opposite.`], [neg(plus(a, b)), "Change only the number that is subtracted into its opposite, not the first one."]];
const signs = (n: number) => (n % 2 ? "negative" : "positive");
/** the work of a product or a quotient of positive numbers */
const mw = (l: R[], k: K) => (k === "f" ? `${l.map((x) => S(x)).join(` ${X} `)} = ${S(times(...l))}` : `${l.map((x) => sg(x, k)).join(` ${X} `)} = ${sg(times(...l), k)}`);
export const rule = (n: number, w: string) => (n === 0 ? "" : n === 1 ? `One negative number makes the ${w} negative` : n === 2 ? `Two negative numbers make the ${w} positive` : `${n === 3 ? "Three" : "Four"} negative numbers make the ${w} ${signs(n)}`);
export const mW = (l: R[], k: K = "i") => { const n = l.filter((x) => x[0] < 0).length, w = mw(l.map(abs), k); return n ? `${rule(n, "product")}: ${w}${n % 2 ? `, so the product is ${sg(times(...l), k)}` : ""}.` : `${w}.`; };
/** the slips of a product of positive numbers get the sign of the product */
export const mS = (r: Rnd, l: R[], k: K = "i"): RC[] => {
  const v = times(...l), s = v[0] < 0 ? -1 : 1, n = l.filter((x) => x[0] < 0).length, A = l.map(abs), out: RC[] = [[neg(v), n % 2 ? "An odd count of negative factors makes the product negative." : "An even count of negative factors makes the product positive."]];
  const sum = plus(...l); out.push([sum, "That adds the numbers instead of multiplying them."]);
  if (k === "f") out.push(...slips(r, A).map(([x, t]): RC => [[s * x[0], x[1]], t]));
  else if (k === "i") { const [a, b] = A; out.push([times([s, 1], plus(a, [1, 1]), ...A.slice(1)), `That is ${sg(times(...A.slice(1)))} too far from 0.`], [times([s, 1], minus(a, [1, 1]), ...A.slice(1)), `That is ${sg(times(...A.slice(1)))} too near to 0.`], [times([s, 1], a, minus(b, [1, 1]), ...A.slice(2)), `That multiplies by ${sg(minus(b, [1, 1]))}, not by ${sg(b)}.`]); }
  else out.push([times(v, [10, 1]), "The decimal point is one place too far to the right."], [times(v, [1, 10]), "The decimal point is one place too far to the left."], [neg(times(v, [10, 1])), "Check the sign and the place of the decimal point."]);
  return out;
};
export const qW = (a: R, b: R, k: K = "i") => {
  const n = [a, b].filter((x) => x[0] < 0).length, v = over(a, b), w = k === "f" ? dWhy(abs(a), abs(b)).slice(0, -1) : `${sg(abs(a), k)} ${D} ${sg(abs(b), k)} = ${sg(abs(v), k)}`;
  return n ? `${rule(n, "quotient")}: ${w}${n % 2 ? `, so the quotient is ${sg(v, k)}` : ""}.` : `${w}.`;
};
export const qS = (r: Rnd, a: R, b: R, k: K = "i"): RC[] => {
  const v = over(a, b), s = v[0] < 0 ? -1 : 1, n = [a, b].filter((x) => x[0] < 0).length;
  const out: RC[] = [[neg(v), n === 1 ? "The signs are different, so the quotient is negative." : "The signs are the same, so the quotient is positive."]];
  if (k === "f") return [...out, ...dSlips(r, abs(a), abs(b)).map(([x, t]): RC => [[s * x[0], x[1]], t])];
  if (k === "i") return [...out, [times(v, [10, 1]), "That is ten times too much: check the places."], [minus(a, b), "That subtracts instead of dividing."], [plus(v, [s, 1]), `Check by multiplying: ${sg(abs(plus(v, [s, 1])))} ${X} ${sg(abs(b))} is ${sg(times(abs(plus(v, [s, 1])), abs(b)))}, not ${sg(abs(a))}.`], [minus(v, [s, 1]), `Check by multiplying: ${sg(abs(minus(v, [s, 1])))} ${X} ${sg(abs(b))} is ${sg(times(abs(minus(v, [s, 1])), abs(b)))}, not ${sg(abs(a))}.`]];
  return [...out, [times(v, [10, 1]), "The decimal point is one place too far to the right."], [times(v, [1, 10]), "The decimal point is one place too far to the left."], [neg(times(v, [10, 1])), "Check the sign and the place of the decimal point."], [times(a, b), "That multiplies instead of dividing."]];
};
/** several steps from left to right: "First −34 + 58 = 24, then 24 − 71 = −47." */
export const stepsW = (l: R[], ops: string, k: K = "i") => {
  const out: string[] = []; let v = l[0];
  l.slice(1).forEach((x, i) => { const w = ops[i] === "+" ? plus(v, x) : ops[i] === M ? minus(v, x) : ops[i] === X ? times(v, x) : over(v, x); out.push(`${xp([v, x], ops[i], k)} = ${sg(w, k)}`); v = w; });
  return out.length === 1 ? `${out[0]}.` : `First ${out.join(", then ")}.`;
};
