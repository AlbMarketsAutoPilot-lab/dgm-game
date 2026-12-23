// Math mode M9, Grade 6: what several Topics share (one file per Topic, as in Grade 5). The helpers of Grade 5 are used
// again from their own files: decimals kept exact as [digits, places] (g5/t04.ts), fractions as [numerator, denominator]
// (g5/t08.ts). New here: chapter ids of Grade 6, the units of the two systems, and division with fractions.
import type { GkChapter, Rnd } from "../gk";
import type { IntroPart, Level, Question } from "../course";
import { by, C as C5, D, noBan, X } from "../g5/shared";
import { ans, chain, gcd, type R, raw, type RC, red, S } from "../g5/t08";
import { NB } from "../g5/t14";
import { shuffled } from "../gk";

export { type Cand, cm, D, form, type Gen, I, nq, Q6, re, sup, type TCand, tq, vq, who, X } from "../g5/shared";
export { add as dAdd, type DC, dd, type Dn, dq, F as dF, M as usd, md, mq, mul as dMul, nm, sh, sub as dSub, W } from "../g5/t04";
export { add as fAdd, ans, calc, chain, F as frac, gcd, grid, how, K, line, M as mixed, mul as fMul, type R, raw, type RC, red, S, SF, slips, sub as fSub, two, v as val } from "../g5/t08";
export { alt, NB } from "../g5/t14";

const C6 = (id: string, intro: GkChapter["intro"], quiz: GkChapter["quiz"]): GkChapter => ({ ...C5(id, intro, quiz), id: `g6-${id}` });
export { C6 as C };

// ---- Metric and US ----
let US = false;
/** the Metric text or number, or the US one in a US quiz */
export const u = <T>(metric: T, us: T): T => (US ? us : metric);
const usQuiz = (quiz: GkChapter["quiz"]): GkChapter["quiz"] => (rnd) => { US = true; try { return quiz(rnd); } finally { US = false; } };
const UNIT = { km: ["kilometer", "kilometers", "mile", "miles"], m: ["meter", "meters", "yard", "yards"], cm: ["centimeter", "centimeters", "inch", "inches"], kg: ["kilogram", "kilograms", "pound", "pounds"], L: ["liter", "liters", "gallon", "gallons"] } as const;
export type UnitKey = keyof typeof UNIT;
/** the name of a unit, one or many */
export const one = (k: UnitKey) => UNIT[k][US ? 2 : 0];
export const many = (k: UnitKey) => UNIT[k][US ? 3 : 1];
/** an amount with its unit, never parted at the end of a line: "3/4 kilogram", "2 1/2 kilograms", "0.8 kilograms" */
export const am = (n: string, k: UnitKey) => `${n}${NB}${/^(1|\d+\/\d+)$/.test(n) ? one(k) : many(k)}`;

/** The chapters of a Topic from its quizzes and introductions: CH plain, CU with a Metric and a US version. Every chapter
 * reads the seed with its own stride. `C`: the maker of a chapter, so that the grades above write their own ids. */
export const makers = <T extends string>(quiz: Record<T, GkChapter["quiz"]>, intro: Record<T, IntroPart[]>, C = C6) => {
  let j = 0;
  const CH = (id: string, k: T): GkChapter => { j = (j % 10) + 1; return C(id, intro[k], noBan(intro[k], by(j, quiz[k]))); };
  const CU = (id: string, k: T): GkChapter => { const c = CH(id, k); return { ...c, us: { intro: c.intro, quiz: C(id, c.intro, usQuiz(noBan(c.intro, by(j + 3, quiz[k])))).quiz } }; };
  return { CH, CU };
};

// ---- division with fractions ----
export const div = (a: R, b: R): R => [a[0] * b[1], a[1] * b[0]];
export const inv = ([t, n]: R): R => [n, t];
export const den = (r: R) => red(r)[1];
export const isWhole = (r: R) => r[0] % r[1] === 0;
/** the work: 1 1/2 ÷ 2/3 = 3/2 × 3/2 = 9/4 = 2 1/4. */
export const dWhy = (a: R, b: R) => { const x = red(a), y = red(b); return chain([`${S(x)} ${D} ${S(y)}`, `${raw(x)} ${X} ${raw(inv(y))}`, raw(div(x, y)), S(div(x, y))]); };
const mixedN = (r: R) => r[1] > 1 && r[0] > r[1];
/** the slips of a quotient a ÷ b, those of mixed numbers first */
export function dSlips(rnd: Rnd, a: R, b: R): RC[] {
  const x = red(a), y = red(b), out: RC[] = [], [w, z] = [Math.floor(x[0] / x[1]), Math.floor(y[0] / y[1])];
  if (mixedN(y)) out.push([[x[0] * (z * (y[0] % y[1]) + y[1]), x[1] * (y[0] % y[1])], `That turns only the fraction part of ${S(y)} around.`]);
  if (mixedN(x) && mixedN(y)) out.push([[w * x[1] * (y[0] % y[1]) + z * (x[0] % x[1]) * y[1], z * x[1] * (y[0] % y[1])], "That divides the whole numbers and the fractions apart from each other."]);
  if (mixedN(x)) out.push([div([x[0] % x[1], x[1]], y), `The whole number ${w} was left out.`]);
  return [...out, ...shuffled(rnd, [[[x[0] * y[0], x[1] * y[1]], `That multiplies by ${S(y)}, not by its reciprocal.`], [div(y, x), "That turns the first number around, not the second."], [[x[1] * y[1], x[0] * y[0]], "That turns both numbers around."]] as RC[])];
}
type Opt = { first?: RC[]; pre?: string; post?: string; extra?: Partial<Question> };
/** a question answered by one division a ÷ b */
export const quot = (rnd: Rnd, level: Level, q: string, a: R, b: R, o: Opt = {}) => ans(level, q, div(red(a), red(b)), [...(o.first ?? []), ...dSlips(rnd, a, b)], `${o.pre ? `${o.pre} ` : ""}${dWhy(a, b)}${o.post ? ` ${o.post}` : ""}`, o.extra);
/** no common factor */
export const prime = (a: number, b: number) => gcd(a, b) === 1;
