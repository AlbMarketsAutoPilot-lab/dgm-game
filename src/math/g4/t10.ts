// Math mode M9, Grade 4 Topic 10
// ==== Topic 10: Extend Multiplication Concepts to Fractions. Grade 3 Topic 17 writes a fraction as unit fractions added
// (3/7 is 1/7 added 3 times) and Grade 4 Topic 9 adds fractions with the same bottom number. Topic 10 goes further (Common
// Core 4.NF.B.4a-c, 4.MD.A.1, 4.MD.A.2): the sign × with a whole number and a fraction (3 × 1/5, 4 × 2/3); a fraction as a
// multiple of its unit fraction (5/6 = 5 × 1/6), its multiples counted, the missing factor or unit fraction; products
// on number lines (hops of one part, hops of several parts), on strips and circle models (groups of the same fraction),
// from a model to its equation and from an equation to its model; k × a/n = (k × a) × 1/n; products below 1, past 1
// (mixed numbers) and whole numbers; blanks in every place; true equations; products sorted (least, greatest, less than
// 1, between 1 and 2, equal to a whole, in order); units of time converted (hours, minutes, seconds, days, weeks,
// months, years), mixed units (2 hours 15 minutes) both ways, added and subtracted with renaming; word problems,
// recipes and equations for stories. Only the recipes have units of measure: a Metric version (liter, kilogram) and a US
// version (cup), each with its own numbers; time is the same in both systems. The bottom numbers are 2, 3, 4, 5, 6, 8,
// 10 and 12; the introductions use sevenths and ninths and write "times" in words, so they never answer a question;
// their times use amounts the questions never ask. The wrong answers are the slips: multiplying the bottom number too,
// adding the two numbers, one group too many or too few, a whole left out, the numbers swapped, 100 minutes in an
// hour, the wrong number of hours in a day, an hour not renamed. ====
import { ex, type GkChapter, int, type Opt, pick, pickOne, type Rnd, shuffled } from "../gk";
import type { IntroPart, Level, Question } from "../course";
import { textQ } from "../g1";
import { circleS } from "../g3/t12";
import type { CountPic, Share } from "../../render/art-count";
import type { FBar } from "../../render/art-frac";
import { C, type Cand, cm, type Gen, nqC, Q6, re, type TCand, who } from "./shared";

const I = (heading: string, text: string, e: string): IntroPart[] => [{ heading, text }, ex(e)];

// ---- the introductions never answer: no fraction written in one is in a question or an answer ----
const BAN: string[] = [];
const hit = (q: Question) => BAN.some((e) => new RegExp(`(?:^|[^\\d/])${e}(?![\\d/])`).test(`${q.question} | ${q.answer}`));
const G = (g: Gen): Gen => (rnd, level) => re(() => { const q = g(rnd, level); return hit(q) ? undefined : q; });
const Q = (...f: Gen[]) => Q6(...f.map(G));

// ---- fractions, mixed numbers and products ----
type R = [number, number];
const f = (t: number, n: number) => `${t}/${n}`;
/** t parts of n as a mixed number: "2 3/8", "3", "5/8" (never simplified: the bottom number stays n). */
const mx = (t: number, n: number) => { const w = Math.floor(t / n), r = t % n; return r ? (w ? `${w} ${r}/${n}` : `${r}/${n}`) : `${w}`; };
const T = (t: number, n: number, m: boolean) => (m ? mx(t, n) : f(t, n));
const rv = (s: string): R | undefined => {
  let m = /^(\d+) (\d+)\/(\d+)$/.exec(s);
  if (m) return +m[3] ? [+m[1] * +m[3] + +m[2], +m[3]] : undefined;
  m = /^(\d+)\/(\d+)$/.exec(s);
  if (m) return +m[2] ? [+m[1], +m[2]] : undefined;
  m = /^(\d+)$/.exec(s);
  return m ? [+m[1], 1] : undefined;
};
const sameV = (x: R, y: R) => x[0] * y[1] === y[0] * x[1];
const PT = (k: number) => `${k} ${k === 1 ? "part" : "parts"}`;
const rng = (a: number, b: number) => Array.from({ length: Math.max(0, b - a) }, (_, i) => a + i);
const two = (rnd: Rnd) => { const a = who(rnd); return [a, re(() => { const b = who(rnd); return b !== a ? b : undefined; })]; };
const P = (k: number, a: number, n: number) => `${k} × ${f(a, n)}`;
const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a);

/** A question with fraction or mixed-number answers: the slips that are numbers, none equal in size to the answer or to
 * another slip, none 0; each correction ends with the worked answer. */
function fq(level: Level, question: string, answer: string, cands: TCand[], why: string, extra: Partial<Question> = {}): Question {
  const seen: R[] = [rv(answer)!], out: TCand[] = [];
  for (const [o, t] of cands) {
    const v = rv(o);
    if (!v || v[0] <= 0 || seen.some((s) => sameV(s, v))) continue;
    seen.push(v); out.push([o, `${t} ${why}`]);
  }
  return textQ(level, question, answer, out, `${answer}. ${why}`, extra);
}
/** A question with text answers (equations, products, times): the first three different slips. */
const tq = (level: Level, question: string, answer: string, cands: TCand[], why: string, extra: Partial<Question> = {}) =>
  textQ(level, question, answer, cands.filter(([o]) => o !== answer).map(([o, t]): TCand => [o, `${t} ${why}`]), `${answer}. ${why}`, extra);
/** A number question: the slips that are whole numbers above 0, each correction ending with the worked answer. */
const nq = (level: Level, question: string, ans: number, cands: Cand[], why: string, u = 1, extra: Partial<Question> = {}) =>
  nqC(level, question, ans, cands.filter(([x], i) => x > 0 && x !== ans && cands.findIndex(([y]) => y === x) === i).map(([x, t]): Cand => [x, `${t} ${why}`]), why, u, extra);

// ---- the worked answers and the slips of k × a/n ----
const res = (t: number, n: number) => (t > n && t % n ? `, which is ${mx(t, n)}` : t >= n && t % n === 0 ? `, which is ${t / n}` : "");
const mulWhy = (k: number, a: number, n: number) => (a === 1
  ? `${P(k, 1, n)} is ${k} parts of 1/${n}: ${f(k, n)}${res(k, n)}.`
  : `${P(k, a, n)} is ${k} groups of ${f(a, n)}: ${k} groups of ${PT(a)} are ${PT(k * a)}, so ${f(k * a, n)}${res(k * a, n)}.`);
const mulSlips = (k: number, a: number, n: number, m: boolean): TCand[] => {
  const t = k * a;
  return [
    [f(t, k * n), `That multiplies the bottom number too; the parts keep their size, so the bottom number stays ${n}.`],
    ...(m && t > n && t % n ? [[f(t % n, n), "That leaves out the wholes."] as TCand] : []),
    ...(a > 1 ? [[T(k + a, n, m), `That adds ${k} and ${a}; multiply them.`] as TCand] : []),
    [T(t + a, n, m), a === 1 ? "That is one part too many." : "That is one group too many."],
    [T(t - a, n, m), a === 1 ? "That is one part too few." : "That is one group too few."],
    ...(m && t > n ? [[T(t + n, n, m), "That is one whole too many."] as TCand] : []),
    [T(t + 1, n, m), "That is one part too many."], [T(t - 1, n, m), "That is one part too few."],
    [T(t + 2, n, m), "That is two parts too many."], [T(t - 2, n, m), "That is two parts too few."],
  ];
};
type Form = "" | "m" | "w";
const FORM = (form: Form) => (form === "m" ? " Write it as a mixed number." : form === "w" ? " Write it as a whole number." : "");

/** k × a/n: unit (a = 1) or not; the product below 1 ("lt"), past 1 and not whole ("over") or a whole number ("whole").
 * `fit`: a further check (the picture's room). */
type Kind = "lt" | "over" | "whole";
function kan(rnd: Rnd, unit: boolean, kind: Kind, ns: number[], kr: [number, number], fit: (k: number, a: number, n: number) => boolean = () => true): [number, number, number] {
  return re(() => {
    const n = pick(rnd, ns), a = unit ? 1 : int(rnd, 2, Math.min(n - 1, 5)), k = int(rnd, kr[0], kr[1]), t = k * a;
    const ok = kind === "lt" ? t < n : kind === "over" ? t > n && t % n !== 0 : t >= 2 * n && t % n === 0;
    return ok && k !== a && k !== n && fit(k, a, n) ? [k, a, n] : undefined;
  });
}

// ---- pictures: number lines with hops, strips, circle models ----
const toOf = (t: number, n: number) => Math.max(1, Math.ceil(t / n));
const lineFit = (k: number, a: number, n: number) => n * toOf(k * a, n) <= 18;
const lineP = (k: number, a: number, n: number): CountPic => ({ kind: "fline", n, to: toOf(k * a, n), from: 0, hops: k, ...(a > 1 ? { step: a } : {}) });
const barsP = (k: number, a: number, n: number): CountPic => ({ kind: "fbar", bars: Array.from({ length: k }, (): FBar => ({ n, k: a })) });
const circP = (k: number, a: number, n: number): CountPic => ({ kind: "shares", plain: true, items: Array.from({ length: k }, () => ({ ...circleS(n), shade: rng(0, a) } as Share)) });
type Md = "line" | "bars" | "circles";
const MP: Record<Md, (k: number, a: number, n: number) => CountPic> = { line: lineP, bars: barsP, circles: circP };
const MW: Record<Md, string> = { line: "the number line", bars: "the strips", circles: "the circle models" };
const USE: Record<Md, string> = { line: "Use the number line.", bars: "Use the strips.", circles: "Use the circle models." };
/** the number ranges a picture can show: a line has at most 18 parts, at most 4 strips, at most 6 circles */
const NR = (md: Md, unit: boolean, kind: Kind): [number[], [number, number], (k: number, a: number, n: number) => boolean] => {
  if (md === "line") return [kind === "lt" ? (unit ? [5, 6, 8, 10, 12] : [6, 8, 10, 12]) : [2, 3, 4, 5, 6], kind === "lt" ? [2, unit ? 9 : 4] : [2, unit ? 12 : 6], lineFit];
  if (md === "bars") return [kind === "lt" ? [5, 6, 8, 10, 12] : [2, 3, 4], [2, 4], () => true];
  return [kind === "lt" ? [4, 5, 6, 8] : [2, 3, 4, 5, 6], [2, unit ? 6 : 4], () => true];
};
const kanM = (rnd: Rnd, md: Md, unit: boolean, kind: Kind) => { const [ns, kr, fit] = NR(md, unit, kind); return kan(rnd, unit, kind, ns, kr, fit); };

/** "Use the number line. What is 3 × 2/8?" (and strips, circle models, or no picture) */
const prod = (md: Md | "", unit: boolean, kind: Kind, form: Form = "", big = false): Gen => (rnd, level) => {
  const [k, a, n] = md ? kanM(rnd, md, unit, kind) : kan(rnd, unit, kind, unit ? (kind === "lt" ? [5, 6, 8, 10, 12] : [2, 3, 4, 5, 6, 8]) : (kind === "lt" ? [6, 8, 10, 12] : [3, 4, 5, 6, 8]), big ? [10, 25] : [2, kind === "lt" ? 5 : 9]);
  const m = form !== "";
  return fq(level, `${md ? `${USE[md]} ` : ""}What is ${P(k, a, n)}?${FORM(form)}`, T(k * a, n, m), mulSlips(k, a, n, m), mulWhy(k, a, n), md ? { pic: MP[md](k, a, n) } : {});
};
/** "Which equation does the number line show?" (true equations that the picture does not show are slips) */
const eqOf = (md: Md, unit: boolean, kind: Kind): Gen => (rnd, level) => {
  const [k, a, n] = kanM(rnd, md, unit, kind), t = k * a, m = kind !== "lt", E = P(k, a, n), what = md === "line" ? `${k} hops` : `${k} groups`;
  const cands: TCand[] = [
    [`${P(k + 1, a, n)} = ${T(t + a, n, m)}`, `That is true, but ${MW[md]} show${md === "line" ? "s" : ""} ${what}, not ${k + 1}.`],
    [`${E} = ${f(t, k * n)}`, `The bottom number stays ${n}: the parts keep their size.`],
    unit ? [`1 × ${f(k, n)} = ${T(k, n, m)}`, `That is true, but it is one group of ${PT(k)}; ${MW[md]} show${md === "line" ? "s" : ""} ${k} groups of 1 part.`]
      : [`${P(t, 1, n)} = ${T(t, n, m)}`, `That is true, but ${MW[md]} show${md === "line" ? "s" : ""} groups of ${PT(a)}, not of 1 part.`],
    [`${E} = ${T(t + 1, n, m)}`, "That product is one part too many."],
    ...(k > 2 ? [[`${P(k - 1, a, n)} = ${T(t - a, n, m)}`, `That is true, but ${MW[md]} show${md === "line" ? "s" : ""} ${what}, not ${k - 1}.`] as TCand] : []),
    [`${E} = ${T(t - 1, n, m)}`, "That product is one part too few."],
  ];
  return tq(level, `Which equation ${md === "line" ? "does the number line show" : `do ${MW[md]} show`}?`, `${E} = ${T(t, n, m)}`, shuffled(rnd, cands.slice(0, 4)).concat(cands.slice(4)), mulWhy(k, a, n), { pic: MP[md](k, a, n) });
};
/** "Which multiplication do the strips show?" */
const mulOf = (md: Md, unit: boolean, kind: Kind): Gen => (rnd, level) => {
  const [k, a, n] = kanM(rnd, md, unit, kind), E = P(k, a, n), g = md === "line" ? "hops" : "groups";
  return tq(level, `Which multiplication ${md === "line" ? "does the number line show" : `do ${MW[md]} show`}?`, E, [
    [P(k + 1, a, n), `There are ${k} ${g}, not ${k + 1}.`], [P(k - 1, a, n), `There are ${k} ${g}, not ${k - 1}.`],
    [P(k, a + 1, n), `Each group has ${PT(a)}, not ${PT(a + 1)}.`], ...(a > 1 ? [[P(k, a - 1, n), `Each group has ${PT(a)}, not ${PT(a - 1)}.`] as TCand] : []),
    [P(k, a, n + 1), `Each whole is cut into ${n} parts, not ${n + 1}.`],
  ].filter(([o]) => { const m = /^(\d+) × (\d+)\/(\d+)$/.exec(o)!; return +m[1] > 0 && +m[2] > 0 && +m[2] < +m[3]; }) as TCand[], `There are ${k} ${g} of ${f(a, n)}: ${E}.`, { pic: MP[md](k, a, n) });
};
/** "Which point on the number line shows 3 × 2/8?" (four letters, each at least 2 parts from the others) */
const LET = "ABCD";
const point = (unit: boolean): Gen => (rnd, level) => {
  const [k, a, n, ts] = re((): [number, number, number, number[]] | undefined => {
    const over = rnd() < 0.5, [k, a, n] = kanM(rnd, "line", unit, over ? "over" : "lt"), t = k * a, to = over ? 2 : 1;
    if (n * to > 18 || t >= n * to) return undefined;
    const others = shuffled(rnd, [t + a, t - a, k + a, t + 2, t - 2, t + 3, t - 3, a].filter((x) => x > 0 && x < n * to && x !== t));
    const ts = [t];
    for (const x of others) if (ts.length < 4 && ts.every((u) => Math.abs(u - x) >= 2)) ts.push(x);
    return ts.length === 4 ? [k, a, n, ts] : undefined;
  });
  const t = k * a, to = ts.some((x) => x > n) ? 2 : 1, sorted = [...ts].sort((x, y) => x - y), L = (x: number) => LET[sorted.indexOf(x)];
  const say = (x: number) => `Point ${L(x)} is at ${mx(x, n)}${x === a ? ", one group only" : x === t + a ? ", one group too many" : x === t - a ? ", one group too few" : x === k + a && a > 1 ? `: that adds ${k} and ${a}` : `, ${PT(Math.abs(x - t))} ${x > t ? "too far" : "too short"}`}.`;
  return tq(level, `Which point on the number line shows ${P(k, a, n)}?`, L(t), ts.slice(1).map((x): TCand => [L(x), say(x)]), `Point ${L(t)} is at ${mx(t, n)}. ${mulWhy(k, a, n)}`, { pic: { kind: "fline", n, to, pts: sorted.map((x): [number, string] => [x, L(x)]) } });
};
/** "Use the number line. ___ × 2/5 = 1 3/5. What number goes in the blank?" (the line shows the dot only) */
const lineK = (unit: boolean): Gen => (rnd, level) => {
  const [k, a, n] = kanM(rnd, "line", unit, "over"), t = k * a, why = unit ? `${mx(t, n)} is ${PT(t)} of 1/${n}: ${P(k, 1, n)} = ${mx(t, n)}.` : `${mx(t, n)} is ${PT(t)} of ${n}. Each ${f(a, n)} is ${PT(a)}, so ${t} parts are ${k} groups: ${P(k, a, n)} = ${mx(t, n)}.`;
  return nq(level, `Use the number line. ___ × ${f(a, n)} = ${mx(t, n)}. What number goes in the blank?`, k, [[t, `${t} is the number of parts, not the number of ${unit ? "unit fractions" : "groups"}.`], ...(unit ? [] : [[t - a, "That counts one group too few."] as Cand]), [Math.floor(t / n), "That is the whole number only."], [k + 1, "That is one too many."], [k - 1, "That is one too few."], [k + 2, "That is two too many."]], why, 1, { pic: { kind: "fline", n, to: toOf(t, n), dot: t } });
};
/** "k × a/n = ___ × 1/n. What number goes in the blank?" (a model, or none) */
const decomp = (md: Md | "", kind: Kind): Gen => (rnd, level) => {
  const [k, a, n] = md ? kanM(rnd, md, false, kind) : kan(rnd, false, kind, [3, 4, 5, 6, 8, 10, 12], [2, 9]), t = k * a;
  const why = `${k} groups of ${PT(a)} are ${PT(t)}: ${P(k, a, n)} = ${P(t, 1, n)} = ${f(t, n)}.`;
  return nq(level, `${md ? `${USE[md]} ` : ""}${P(k, a, n)} = ___ × 1/${n}. What number goes in the blank?`, t, [[k + a, `That adds ${k} and ${a}; multiply them.`], [k, `${k} is the number of groups, not the number of parts.`], [t + a, "That is one group too many."], [t - a, "That is one group too few."], [k * n, "That multiplies by the bottom number."]], why, 1, md ? { pic: MP[md](k, a, n) } : {});
};

// ---- 10-1: unit fractions ----
/** "5/6 = ___ × 1/6" and "2 1/3 = ___ × 1/3" */
const unitTop = (over: boolean): Gen => (rnd, level) => {
  const [t, n] = re((): number[] | undefined => { const n = pick(rnd, over ? [2, 3, 4, 5, 6, 8] : [5, 6, 8, 10, 12]), t = over ? int(rnd, n + 1, 4 * n - 1) : int(rnd, 2, n - 1); return t % n ? [t, n] : undefined; });
  const w = Math.floor(t / n), r = t % n, X = over ? mx(t, n) : f(t, n);
  const why = over ? `${w} ${w === 1 ? "whole is" : "wholes are"} ${PT(w * n)} of ${n}, and ${PT(r)} more make ${PT(t)}: ${X} = ${P(t, 1, n)}.` : `${f(t, n)} is ${PT(t)} of 1/${n}: ${f(t, n)} = ${P(t, 1, n)}.`;
  return nq(level, `${X} = ___ × 1/${n}. What number goes in the blank?`, t, over ? [[w + r, `That adds the whole number and the top number; each whole is ${PT(n)}.`], [r, "That leaves out the wholes."], [t + n, "That is one whole too many."], [t - n, "That is one whole too few."], [w * r + n, "That multiplies the wrong numbers."]] : [[n, `${n} is the bottom number; count the parts of 1/${n}.`], [n - t, "That counts the parts that are missing."], [1, "That is one part only."], [t + 1, "That is one too many."]], why);
};
/** "4 × ___ = 4/10. What is the missing fraction?" and "1 2/3 = 5 × ___" */
const unitMiss = (over: boolean): Gen => (rnd, level) => {
  const [k, n] = re((): number[] | undefined => { const n = pick(rnd, over ? [2, 3, 4, 5, 6] : [5, 6, 8, 10, 12]), k = over ? int(rnd, n + 1, 3 * n - 1) : int(rnd, 2, n - 1); return k % n && k !== n ? [k, n] : undefined; });
  const X = over ? mx(k, n) : f(k, n), q = over ? `${X} = ${k} × ___` : `${k} × ___ = ${X}`;
  const why = `${X} is ${PT(k)} of 1/${n}: ${P(k, 1, n)} = ${X}.`;
  return fq(level, `${q}. What is the missing fraction?`, f(1, n), [[f(k, n), `${f(k, n)} is the product, not the unit fraction.`], [f(1, k), "That uses the whole number as the bottom number."], [f(1, k * n), `That multiplies the bottom number by ${k}.`], [f(1, n + 1), `${k} × 1/${n + 1} is ${f(k, n + 1)}.`], ...(n > 2 ? [[f(1, n - 1), `${k} × 1/${n - 1} is ${f(k, n - 1)}.`] as TCand] : [])], why);
};
const ORD = ["", "first", "second", "third", "fourth", "fifth", "sixth", "seventh", "eighth", "ninth", "tenth", "eleventh", "twelfth"];
/** "What is the sixth multiple of 1/4?" */
const nth: Gen = (rnd, level) => {
  const [k, n] = re((): number[] | undefined => { const n = pick(rnd, [2, 3, 4, 5, 6, 8]), k = int(rnd, 3, 12); return k !== n ? [k, n] : undefined; });
  const why = `The multiples of 1/${n} are 1/${n}, 2/${n}, 3/${n}, and so on: the ${ORD[k]} is ${P(k, 1, n)} = ${f(k, n)}.`;
  return fq(level, `What is the ${ORD[k]} multiple of 1/${n}?`, f(k, n), [[f(k + 1, n), "That is the next multiple."], [f(k - 1, n), "That is the multiple before."], [f(1, k * n), `That multiplies the bottom number by ${k}.`], [f(n, k), "The top and bottom numbers are swapped."], [f(k + 2, n), "That is two multiples too far."]], why);
};
/** "___ × 1/4 = 3. What number goes in the blank?" */
const unitWhole: Gen = (rnd, level) => {
  const [w, n] = re((): number[] | undefined => { const n = pick(rnd, [2, 3, 4, 5, 6, 8, 10]), w = int(rnd, 2, 5); return w !== n ? [w, n] : undefined; });
  const why = `One whole is ${PT(n)} of 1/${n}, so ${w} wholes are ${w} × ${n} = ${w * n} parts: ${P(w * n, 1, n)} = ${w}.`;
  return nq(level, `___ × 1/${n} = ${w}. What number goes in the blank?`, w * n, [[w + n, `That adds ${w} and ${n}; each whole is ${PT(n)}.`], [n, "That makes only one whole."], [w, `${w} × 1/${n} is only ${f(w, n)}.`], [(w + 1) * n, "That is one whole too many."], [(w - 1) * n, "That is one whole too few."]], why, 1);
};
/** "Which is equal to 5/6?" (unit) or "Which is equal to 3 × 2/5?" */
const eqTo = (unit: boolean): Gen => (rnd, level) => {
  const [k, a, n] = unit ? kan(rnd, true, "lt", [5, 6, 8, 10, 12], [2, 9]) : kan(rnd, false, rnd() < 0.5 ? "lt" : "over", [3, 4, 5, 6, 8, 10], [2, 6], (k, a) => k + a !== k * a);
  const t = k * a, X = unit ? f(t, n) : P(k, a, n), v = (o: string) => { const m = /^(\d+) × (\d+)\/(\d+)$/.exec(o)!; return [+m[1] * +m[2], +m[3]] as R; };
  const cands: TCand[] = unit ? [[P(n, 1, t), `${P(n, 1, t)} is ${f(n, t)}: the numbers are swapped.`], [P(t + 1, 1, n), `${P(t + 1, 1, n)} is ${f(t + 1, n)}, one part too many.`], [P(t - 1, 1, n), `${P(t - 1, 1, n)} is ${f(t - 1, n)}, one part too few.`], [P(t, 1, n + 2), `${P(t, 1, n + 2)} is ${f(t, n + 2)}: the parts are smaller.`]]
    : [[P(k, 1, n), `That leaves out that each group is ${PT(a)}.`], [P(k + a, 1, n), `That adds ${k} and ${a}; multiply them.`], [P(t, 1, k * n), `That multiplies the bottom number too; it stays ${n}.`], [P(t + a, 1, n), "That is one group too many."], [P(t - 1, 1, n), "That is one part too few."]];
  const why = unit ? `${f(t, n)} is ${PT(t)} of 1/${n}: ${f(t, n)} = ${P(t, 1, n)}.` : `${k} groups of ${PT(a)} are ${PT(t)} of 1/${n}: ${P(k, a, n)} = ${P(t, 1, n)}.`;
  return tq(level, `Which is equal to ${X}?`, P(t, 1, n), cands.filter(([o]) => !/^0 /.test(o) && !sameV(v(o), [t, n])), why);
};
/** "Which equation is true?" (one true, three with a slip; products past 1 as mixed numbers) */
const trueEq = (unit: boolean): Gen => (rnd, level) => {
  const l = re(() => {
    const l = [0, 1, 2, 3].map((i) => kan(rnd, unit, i === 0 || rnd() < 0.5 ? "over" : "lt", [3, 4, 5, 6, 8, 10], [2, 9], (k, a) => k + a !== k * a));
    return new Set(l.map((x) => x.join())).size === 4 ? l : undefined;
  });
  const [k, a, n] = l[0], R0 = `${P(k, a, n)} = ${mx(k * a, n)}`;
  const bad = l.slice(1).map(([x, y, m], i): TCand => {
    const E = P(x, y, m), t = x * y;
    if (i === 0) return [`${E} = ${f(t, x * m)}`, `${E} = ${mx(t, m)}: the bottom number stays ${m}.`];
    if (i === 1) return y > 1 ? [`${E} = ${mx(x + y, m)}`, `${E} = ${mx(t, m)}: that adds ${x} and ${y}.`] : [`${E} = ${mx(t + 1, m)}`, `${E} = ${mx(t, m)}: one part too many.`];
    return [`${E} = ${mx(t - 1, m)}`, `${E} = ${mx(t, m)}: one part too few.`];
  });
  return tq(level, "Which equation is true?", R0, bad, mulWhy(k, a, n));
};
/** One strip with k groups of a parts in three colors (k ≤ 3): wide enough as an answer picture on a phone. */
const strip1 = (k: number, a: number, n: number): CountPic => ({ kind: "fbar", bars: [{ n, k: a, ...(k > 1 ? { k2: a } : {}), ...(k > 2 ? { k3: a } : {}) }] });
/** "Which model shows 3 × 2/8?" (one strip, each group in its own color) */
const pickModel = (unit: boolean): Gen => (rnd, level) => re(() => {
  const [k, a, n] = kan(rnd, unit, "lt", unit ? [4, 5, 6, 8] : [6, 8, 10, 12], [2, 3]);
  const opt = (x: number, y: number, m: number, why: string, ok = false): Opt => ({ label: `${x} groups of ${y} parts of ${m}`, pic: strip1(x, y, m), ok, why });
  const W: [number, number, number, string][] = [
    [k + 1, a, n, `It shows ${k + 1} groups, not ${k}.`], [k - 1, a, n, `It shows ${k - 1} ${k - 1 === 1 ? "group" : "groups"}, not ${k}.`],
    [k, a + 1, n, `Each group is ${f(a + 1, n)}, not ${f(a, n)}.`], [k, a - 1, n, `Each group is ${f(a - 1, n)}, not ${f(a, n)}.`],
    [k, a, n + 1, `The strip is cut into ${n + 1} parts, not ${n}.`], [k, a, n - 1, `The strip is cut into ${n - 1} parts, not ${n}.`],
  ];
  const wr = shuffled(rnd, W.filter(([x, y, m]) => x >= 1 && x <= 3 && y >= 1 && x * y <= m && m >= 2)).slice(0, 3).map(([x, y, m, w]) => opt(x, y, m, w));
  return wr.length === 3 ? pickOne(rnd, level, `Which model shows ${P(k, a, n)}?`, [opt(k, a, n, `It shows ${k} groups of ${PT(a)} of ${n}, each group in its own color. ${mulWhy(k, a, n)}`, true), ...wr]) : undefined;
});
/** "Use the circle models. ___ × 1/4 = 1 3/4. What number goes in the blank?" */
const modK = (md: Md, unit: boolean): Gen => (rnd, level) => {
  const [k, a, n] = kanM(rnd, md, unit, "over"), t = k * a, why = `Each model shows ${f(a, n)}, and ${mx(t, n)} is ${PT(t)}: ${unit ? `${t} parts are ${t} models` : `${t} parts are ${k} groups of ${PT(a)}`}. ${P(k, a, n)} = ${mx(t, n)}.`;
  return nq(level, `${USE[md]} ___ × ${f(a, n)} = ${mx(t, n)}. What number goes in the blank?`, k, [[Math.floor(t / n), "That is the whole number only."], ...(unit ? [] : [[t, `${t} is the number of parts, not the number of groups.`] as Cand]), [k + 1, "That is one too many."], [k - 1, "That is one too few."], [k + 2, "That is two too many."], [Math.floor(t / n) + (t % n), "That adds the whole number and the top number."]], why, 1, { pic: MP[md](k, a, n) });
};

// ---- 10-1 and 10-5: word problems (Grade 4's own story sentences; things, not units) ----
const wpU1: Gen = (rnd, level) => {
  const [k, , n] = kan(rnd, true, "lt", [5, 6, 8, 10, 12], [2, 9]), p = who(rnd);
  return fq(level, `${p} eats 1/${n} of a pan of lasagna each day. How much of the pan does ${p} eat in ${k} days?`, f(k, n), mulSlips(k, 1, n, false), mulWhy(k, 1, n));
};
const wpU2: Gen = (rnd, level) => {
  const [k, , n] = kan(rnd, true, "lt", [5, 6, 8, 10, 12], [2, 9]);
  return fq(level, `Each of ${k} friends gets 1/${n} of a cake. How much of the cake do they get in all?`, f(k, n), mulSlips(k, 1, n, false), mulWhy(k, 1, n));
};
const wpU3: Gen = (rnd, level) => {
  const [k, , n] = kan(rnd, true, "over", [2, 3, 4, 5, 6], [3, 15]), p = who(rnd);
  return fq(level, `${p}'s class uses 1/${n} of a box of chalk each day. How many boxes of chalk does the class use in ${k} days?`, mx(k, n), mulSlips(k, 1, n, true), mulWhy(k, 1, n));
};
const wpUExpr: Gen = (rnd, level) => {
  const [k, , n] = kan(rnd, true, "lt", [5, 6, 8, 10, 12], [3, 9]), p = who(rnd);
  return tq(level, `${p} walks 1/${n} of a trail each morning for ${k} mornings. Which expression shows how much of the trail ${p} walks?`, P(k, 1, n), [[`${k} + 1/${n}`, `That adds ${k}; ${p} walks 1/${n} ${k} times.`], [P(n, 1, k), "The numbers are swapped."], [P(k - 1, 1, n), `That is ${k - 1} mornings, not ${k}.`], [P(k, 1, n + 1), `Each walk is 1/${n} of the trail, not 1/${n + 1}.`]], `${k} walks of 1/${n} each: ${P(k, 1, n)} = ${f(k, n)}.`);
};
const wpUGlass: Gen = (rnd, level) => {
  const [k, , n] = kan(rnd, true, "over", [2, 3, 4, 5, 6, 8], [3, 15]), p = who(rnd), w = Math.floor(k / n), r = k % n;
  const why = `Each glass is 1/${n} of a jug. ${mx(k, n)} jugs are ${PT(k)} of 1/${n}: ${P(k, 1, n)} = ${mx(k, n)}, so ${k} glasses.`;
  return nq(level, `${p} fills glasses with juice. Each glass takes 1/${n} of a jug. ${p} uses ${mx(k, n)} jugs in all. How many glasses does ${p} fill?`, k, [[w + r, `That adds the whole number and the top number; each jug is ${PT(n)}.`], [r, "That leaves out the whole jugs."], [k + n, "That is one jug too many."], [k + 1, "That is one too many."], [k - 1, "That is one too few."]], why);
};
const wpULeft: Gen = (rnd, level) => {
  const [k, , n] = kan(rnd, true, "lt", [5, 6, 8, 10, 12], [3, 9]), p = who(rnd), L = n - k;
  const why = `${p} eats ${P(k, 1, n)} = ${f(k, n)}. The whole cake is ${f(n, n)}: ${f(n, n)} − ${f(k, n)} = ${f(L, n)}.`;
  return fq(level, `${p} eats 1/${n} of a cake each day for ${k} days. How much of the cake is left?`, f(L, n), [[f(k, n), "That is what is eaten, not what is left."], [f(n - 1, n), `That takes away only one day's 1/${n}.`], [f(L + 1, n), "That is one part too many."], [f(L - 1, n), "That is one part too few."], [f(L, 2 * n), `The bottom number stays ${n}.`]], why);
};

// ---- 10-5: word problems with a/n ----
const wpF1: Gen = (rnd, level) => {
  const [k, a, n] = kan(rnd, false, "lt", [6, 8, 10, 12], [2, 5]), p = who(rnd);
  return fq(level, `${p} uses ${f(a, n)} of a roll of tape for each box. ${p} wraps ${k} boxes. How much of the roll does ${p} use?`, f(k * a, n), mulSlips(k, a, n, false), mulWhy(k, a, n));
};
const wpF2: Gen = (rnd, level) => {
  const [k, a, n] = kan(rnd, false, "lt", [6, 8, 10, 12], [2, 5]), p = who(rnd);
  return fq(level, `${p} paints ${f(a, n)} of a fence each day. How much of the fence does ${p} paint in ${k} days?`, f(k * a, n), mulSlips(k, a, n, false), mulWhy(k, a, n));
};
const wpF3: Gen = (rnd, level) => {
  const [k, a, n] = kan(rnd, false, "over", [3, 4, 5, 6, 8], [3, 9]), p = who(rnd);
  return fq(level, `Each of the ${k} players on ${p}'s team eats ${f(a, n)} of a pizza. How many pizzas do they eat in all?`, mx(k * a, n), mulSlips(k, a, n, true), mulWhy(k, a, n));
};
const wpF4: Gen = (rnd, level) => {
  const [k, a, n] = kan(rnd, false, "over", [3, 4, 5, 6, 8], [3, 9]);
  return fq(level, `A puppy eats ${f(a, n)} of a can of food each day. How many cans of food does it eat in ${k} days?`, mx(k * a, n), mulSlips(k, a, n, true), mulWhy(k, a, n));
};
const wpFLeft: Gen = (rnd, level) => {
  const [k, a, n, W] = re((): number[] | undefined => { const [k, a, n] = kan(rnd, false, "over", [3, 4, 5, 6, 8], [3, 8]), W = Math.ceil((k * a) / n) + int(rnd, 1, 3); return [k, a, n, W]; }), p = who(rnd), t = k * a, L = W * n - t;
  const why = `${p} uses ${P(k, a, n)} = ${f(t, n)} = ${mx(t, n)} bags. ${W} − ${mx(t, n)} = ${mx(L, n)}.`;
  return fq(level, `${p} has ${W} bags of soil. ${p} uses ${f(a, n)} of a bag for each pot and fills ${k} pots. How many bags of soil are left?`, mx(L, n), [[mx(t, n), "That is what is used, not what is left."], [mx(W * n - a, n), "That takes away only one pot."], [mx(L + n, n), "That is one whole too many."], [mx(L + 1, n), "That is one part too many."], [mx(L - 1, n), "That is one part too few."], [mx(W * n + t, n), "That adds; take away what is used."]], why);
};
const wpFMore: Gen = (rnd, level) => {
  const [k, a, j, b, n] = re((): number[] | undefined => { const n = pick(rnd, [8, 10, 12]), k = int(rnd, 2, 5), a = int(rnd, 2, 4), j = int(rnd, 2, 5), b = int(rnd, 1, 3), d = k * a - j * b; return d > 0 && d < n && k * a <= 2 * n && j !== k && a !== b && j * b !== d ? [k, a, j, b, n] : undefined; }), [p, q] = two(rnd), d = k * a - j * b;
  const why = `${p} uses ${P(k, a, n)} = ${f(k * a, n)}. ${q} uses ${P(j, b, n)} = ${f(j * b, n)}. ${f(k * a, n)} − ${f(j * b, n)} = ${f(d, n)}.`;
  return fq(level, `${p} uses ${f(a, n)} of a roll of ribbon for each gift and wraps ${k} gifts. ${q} uses ${f(b, n)} of a roll for each gift and wraps ${j} gifts. How much more ribbon does ${p} use?`, f(d, n), [[f(k * a + j * b, n), "That adds; find the difference."], [f(k * a, n), `That is what ${p} uses.`], [f(j * b, n), `That is what ${q} uses.`], [f(d + 1, n), "That is one part too many."], [f(d - 1, n), "That is one part too few."]], why);
};

// ---- 10-3: sorting products (one bottom number in a question) ----
type Pr = { k: number; a: number; t: number; e: string };
const prs = (rnd: Rnd, n: number, ok: (l: number[]) => boolean): Pr[] => re(() => {
  const l = [0, 1, 2, 3].map(() => { const a = int(rnd, 1, Math.min(n - 1, 5)), k = int(rnd, 2, 9); return { k, a, t: k * a, e: P(k, a, n) }; });
  return new Set(l.map((x) => x.t)).size === 4 && new Set(l.map((x) => `${x.k}`)).size >= 3 && ok(l.map((x) => x.t)) ? l : undefined;
});
const vals = (l: Pr[], n: number) => l.map((x) => `${x.e} = ${mx(x.t, n)}`).join("; ");
const extreme = (great: boolean): Gen => (rnd, level) => {
  const n = pick(rnd, [3, 4, 5, 6, 8, 10]), l = prs(rnd, n, () => true), s = [...l].sort((x, y) => (great ? y.t - x.t : x.t - y.t));
  return tq(level, `Which fraction product is the ${great ? "greatest" : "least"}?`, s[0].e, s.slice(1).map((x): TCand => [x.e, `${x.e} is ${mx(x.t, n)}, ${great ? "less" : "more"} than ${mx(s[0].t, n)}.`]), `${vals(l, n)}. The ${great ? "greatest" : "least"} is ${mx(s[0].t, n)}.`);
};
const group = (g: "lt1" | "btw" | "whole"): Gen => (rnd, level) => {
  const n = pick(rnd, [3, 4, 5, 6, 8, 10]), w = int(rnd, 2, 4);
  const inG = (t: number) => (g === "lt1" ? t < n : g === "btw" ? t > n && t < 2 * n : t === w * n);
  const l = prs(rnd, n, (ts) => ts.filter(inG).length === 1 && (g === "whole" || ts.every((t) => t !== n && t !== 2 * n)) && inG(ts[0]));
  const Qs = g === "lt1" ? "Which product is less than 1?" : g === "btw" ? "Which product is between 1 and 2?" : `Which product is equal to ${w}?`;
  return tq(level, Qs, l[0].e, l.slice(1).map((x): TCand => [x.e, `${x.e} is ${mx(x.t, n)}${g === "whole" ? "" : x.t > n ? (g === "btw" && x.t > 2 * n ? ", more than 2" : ", more than 1") : ", less than 1"}.`]), `${l[0].e} = ${mx(l[0].t, n)}${g === "lt1" ? ", less than 1" : g === "btw" ? ", between 1 and 2" : ""}.`);
};
const order: Gen = (rnd, level) => {
  const n = pick(rnd, [3, 4, 5, 6, 8, 10]), l = prs(rnd, n, () => true).slice(0, 3), s = [...l].sort((x, y) => x.t - y.t), L = (o: Pr[]) => o.map((x) => x.e).join(", ");
  const perms = [[0, 2, 1], [1, 0, 2], [2, 1, 0], [1, 2, 0], [2, 0, 1]].map((p) => p.map((i) => s[i]));
  return tq(level, "Which list orders the products from least to greatest?", L(s), shuffled(rnd, perms).map((o): TCand => [L(o), "That list is not from least to greatest."]), `${vals(s, n)}.`);
};

// ---- 10-2: complete the equation ----
const blankWhy = (k: number, a: number, n: number) => `${k} groups of ${PT(a)} are ${PT(k * a)}: ${P(k, a, n)} = ${f(k * a, n)}${res(k * a, n)}.`;
const bTop = (md: Md): Gen => (rnd, level) => {
  const [k, a, n] = kanM(rnd, md, false, "lt"), t = k * a;
  return nq(level, `${USE[md]} ${P(k, a, n)} = ___/${n}. What number goes in the blank?`, t, [[k + a, `That adds ${k} and ${a}; multiply them.`], [a, "That is one group only."], [t + a, "That is one group too many."], [t - a, "That is one group too few."], [k * n, "That multiplies by the bottom number."]], blankWhy(k, a, n), 1, { pic: MP[md](k, a, n) });
};
const bK = (md: Md, kind: Kind): Gen => (rnd, level) => {
  const [k, a, n] = kanM(rnd, md, false, kind), t = k * a, X = T(t, n, kind !== "lt");
  return nq(level, `${USE[md]} ___ × ${f(a, n)} = ${X}. What number goes in the blank?`, k, [[t, `${t} is the number of parts, not the number of groups.`], [a, `${a} is the top number of ${f(a, n)}.`], [k + 1, "That is one group too many."], [k - 1, "That is one group too few."], [t - a, "That takes the top number away; divide."]], blankWhy(k, a, n), 1, { pic: MP[md](k, a, n) });
};
const bA = (md: Md): Gen => (rnd, level) => {
  const [k, a, n] = kanM(rnd, md, false, "lt"), t = k * a;
  return nq(level, `${USE[md]} ${k} × ___/${n} = ${f(t, n)}. What number goes in the blank?`, a, [[t, `${t} is the top number of the product, not of each group.`], [t - k, `That subtracts ${k}; divide ${t} by ${k}.`], [k, `${k} is the number of groups.`], [a + 1, "That is one part too many in each group."], [a - 1, "That is one part too few in each group."]], blankWhy(k, a, n), 1, { pic: MP[md](k, a, n) });
};
const bMix = (md: Md): Gen => (rnd, level) => {
  const [k, a, n] = kanM(rnd, md, false, "over"), t = k * a, w = Math.floor(t / n), r = t % n;
  const why = `${P(k, a, n)} = ${f(t, n)}. ${w} ${w === 1 ? "whole is" : "wholes are"} ${PT(w * n)}, and ${PT(r)} are left: ${mx(t, n)}.`;
  return nq(level, `${USE[md]} ${P(k, a, n)} = ${w} ___/${n}. What number goes in the blank?`, r, [[t, "That is all the parts; take out the wholes."], [n - r, "That counts the parts missing from the next whole."], [r + n, "That leaves one whole in the parts."], [r + 1, "That is one part too many."], [r - 1, "That is one part too few."]], why, 1, { pic: MP[md](k, a, n) });
};
const missK = (unit: boolean): Gen => (rnd, level) => {
  const [k, a, n] = kan(rnd, unit, "over", [3, 4, 5, 6, 8], [3, 9]), t = k * a;
  return nq(level, `___ × ${f(a, n)} = ${mx(t, n)}. What number goes in the blank?`, k, [[t, `${t} is the number of parts, not the number of groups.`], [Math.floor(t / n), "That is the whole number only."], [k + 1, "That is one group too many."], [k - 1, "That is one group too few."], [k + 2, "That is two groups too many."]], `${mx(t, n)} = ${f(t, n)}, which is ${PT(t)}. ${t} parts make ${k} groups of ${PT(a)}: ${P(k, a, n)} = ${mx(t, n)}.`);
};

// ---- 10-4: time ----
type TU = { big: string; small: string; f: number; slip: [number, string][] };
const HM: TU = { big: "hour", small: "minute", f: 60, slip: [[100, "There are 60 minutes in an hour, not 100."], [24, "24 is the hours in a day; an hour has 60 minutes."]] };
const MS: TU = { big: "minute", small: "second", f: 60, slip: [[100, "There are 60 seconds in a minute, not 100."], [10, "There are 60 seconds in a minute, not 10."]] };
const DH: TU = { big: "day", small: "hour", f: 24, slip: [[60, "60 is the minutes in an hour; a day has 24 hours."], [12, "12 hours is half a day; a day has 24 hours."]] };
const WD: TU = { big: "week", small: "day", f: 7, slip: [[5, "A week has 7 days, not 5."], [10, "A week has 7 days, not 10."]] };
const YM: TU = { big: "year", small: "month", f: 12, slip: [[10, "A year has 12 months, not 10."], [52, "52 is the weeks in a year; a year has 12 months."]] };
const YW: TU = { big: "year", small: "week", f: 52, slip: [[12, "12 is the months in a year; a year has 52 weeks."], [50, "A year has 52 weeks, not 50."]] };
const pl = (x: number, w: string) => `${cm(x)} ${w}${x === 1 ? "" : "s"}`;
const tt = (u: TU, a: number, b: number) => `${pl(a, u.big)} ${pl(b, u.small)}`;
const conv = (us: TU[], kr: [number, number]): Gen => (rnd, level) => {
  const u = pick(rnd, us), k = re(() => { const k = int(rnd, kr[0], kr[1]); return k !== u.f ? k : undefined; }), A = k * u.f;
  const why = `1 ${u.big} = ${u.f} ${u.small}s, so ${k} ${u.big}s are ${k} groups of ${u.f}: ${cm(A)} ${u.small}s.`;
  return nq(level, `${pl(k, u.big)} = ___ ${u.small}s. What number goes in the blank?`, A, [...u.slip.map(([x, t]): Cand => [k * x, t]), [k + u.f, `That adds ${k} and ${u.f}; multiply.`], [(k + 1) * u.f, `That is one ${u.big} too many.`], [(k - 1) * u.f, `That is one ${u.big} too few.`]], why, u.f);
};
const back = (us: TU[]): Gen => (rnd, level) => {
  const u = pick(rnd, us), k = re(() => { const k = int(rnd, 2, 9); return k !== u.f ? k : undefined; }), A = k * u.f;
  const why = `${u.f} ${u.small}s make 1 ${u.big}. ${cm(A)} ${u.small}s are ${k} groups of ${u.f}: ${pl(k, u.big)}.`;
  const cands: Cand[] = [...u.slip.flatMap(([x, t]): Cand[] => (A % x === 0 ? [[A / x, t]] : [])), [k + 1, `That is one ${u.big} too many.`], [k - 1, `That is one ${u.big} too few.`], [A - u.f, `That takes away ${u.f}; find how many groups of ${u.f}.`], [k + 2, `That is two ${u.big}s too many.`]];
  return nq(level, `${cm(A)} ${u.small}s = ___ ${u.big}s. What number goes in the blank?`, k, cands, why);
};
const longest: Gen = (rnd, level) => {
  const u = pick(rnd, [HM, MS, DH, WD, YM]), l = re(() => {
    const l = [0, 1, 2, 3].map((i) => (i % 2 ? (() => { const s = int(rnd, u.f + 1, 5 * u.f - 1); return { s: pl(s, u.small), v: s }; })() : (() => { const b = int(rnd, 2, 5); return { s: pl(b, u.big), v: b * u.f }; })()));
    const v = l.map((x) => x.v), mx2 = Math.max(...v);
    return new Set(v).size === 4 && v.filter((x) => mx2 - x < (u.f >= 24 ? 5 : 2)).length === 1 && new Set(l.map((x) => x.s)).size === 4 ? l : undefined;
  });
  const s = [...l].sort((x, y) => y.v - x.v), sm = (x: { s: string; v: number }) => (x.s.includes(u.small) ? x.s : `${x.s} = ${pl(x.v, u.small)}`);
  return tq(level, "Which time is the longest?", s[0].s, s.slice(1).map((x): TCand => [x.s, `${sm(x)}: that is shorter than ${pl(s[0].v, u.small)}.`]), `1 ${u.big} = ${u.f} ${u.small}s. ${s.map((x) => sm(x)).join("; ")}.`);
};
const mixTo = (us: TU[]): Gen => (rnd, level) => {
  const u = pick(rnd, us), a = int(rnd, 2, 9), b = int(rnd, 1, u.f - 1), A = a * u.f + b;
  const why = `${pl(a, u.big)} are ${a} groups of ${u.f}: ${cm(a * u.f)} ${u.small}s. Add ${pl(b, u.small)}: ${cm(A)} ${u.small}s.`;
  return nq(level, `${tt(u, a, b)} = ___ ${u.small}s. What number goes in the blank?`, A, [...u.slip.map(([x, t]): Cand => [a * x + b, t]), [a + b, `That adds ${a} and ${b}; first change the ${u.big}s to ${u.small}s.`], [a * u.f, `That leaves out the ${pl(b, u.small)}.`], [(a + 1) * u.f + b, `That is one ${u.big} too many.`], [a * u.f - b, `That takes the ${u.small}s away; add them.`]], why, 1);
};
const mixFrom = (us: TU[]): Gen => (rnd, level) => {
  const u = pick(rnd, us), [a, b] = re((): number[] | undefined => { const a = int(rnd, 2, 9), b = int(rnd, 1, u.f - 1); return b !== a && u.f - b !== b ? [a, b] : undefined; }), A = a * u.f + b;
  const why = `${u.f} ${u.small}s make 1 ${u.big}. ${cm(A)} is ${a} groups of ${u.f} (${cm(a * u.f)}) and ${b} more: ${tt(u, a, b)}.`;
  const h = Math.floor(A / 100), r100 = A % 100;
  const cands: TCand[] = [
    ...(u.f === 60 && h >= 1 && r100 < 60 && r100 > 0 && h !== a ? [[tt(u, h, r100), `There are 60 ${u.small}s in ${u.big === "hour" ? "an" : "a"} ${u.big}, not 100.`] as TCand] : []),
    [tt(u, a + 1, b), `That is one ${u.big} too many.`], [tt(u, a - 1, b), `That is one ${u.big} too few.`],
    [tt(u, a, u.f - b), `That is the ${u.small}s left to the next ${u.big}.`], ...(b < u.f && a < u.f ? [[tt(u, b, a), `The ${u.big}s and the ${u.small}s are swapped.`] as TCand] : []),
  ].filter(([o]) => !/^0 /.test(o)) as TCand[];
  return tq(level, `Write ${cm(A)} ${u.small}s in ${u.big}s and ${u.small}s.`, tt(u, a, b), cands, why);
};
/** adding and subtracting mixed units of time, with or without renaming */
const STEP = (u: TU) => (u.f === 60 ? 5 : 1);
const tv = (u: TU, x: number) => tt(u, Math.floor(x / u.f), x % u.f);
const okT = (u: TU, x: number) => x >= u.f && x % u.f !== 0;
function tPair(rnd: Rnd, u: TU, add: boolean, reg: boolean): [number, number] {
  return re(() => {
    const a1 = int(rnd, add ? 1 : 3, add ? 6 : 9), a2 = int(rnd, 1, add ? 5 : a1 - 1), b1 = int(rnd, 1, u.f - 1), b2 = int(rnd, 1, u.f - 1), X = a1 * u.f + b1, Y = a2 * u.f + b2;
    if (b1 === b2) return undefined;
    if (add) return (reg ? b1 + b2 > u.f : b1 + b2 < u.f) ? [X, Y] : undefined;
    return (reg ? b1 < b2 : b1 > b2) && okT(u, X - Y) ? [X, Y] : undefined;
  });
}
const tAddWhy = (u: TU, X: number, Y: number) => { const b = (X % u.f) + (Y % u.f); return `Add the ${u.big}s: ${pl(Math.floor(X / u.f) + Math.floor(Y / u.f), u.big)}. Add the ${u.small}s: ${pl(b, u.small)}${b >= u.f ? `, which is ${tv(u, b)}, so one more ${u.big}` : ""}. The sum is ${tv(u, X + Y)}.`; };
const tSubWhy = (u: TU, X: number, Y: number) => { const reg = X % u.f < Y % u.f; return `${reg ? `${pl(X % u.f, u.small)} is less than ${pl(Y % u.f, u.small)}, so rename 1 ${u.big} as ${u.f} ${u.small}s: ${tt(u, Math.floor(X / u.f) - 1, (X % u.f) + u.f)}. ` : ""}Subtract the ${u.small}s, then the ${u.big}s: ${tv(u, X - Y)}.`; };
const tAddSlips = (u: TU, X: number, Y: number): [number, string][] => { const s = X + Y, b = (X % u.f) + (Y % u.f); return [...(b > u.f ? [[s - u.f, `The ${u.small}s make one more ${u.big}: add it.`] as [number, string]] : []), [s + u.f, `That is one ${u.big} too many.`], [s - STEP(u), `That is ${pl(STEP(u), u.small)} too few.`], [s + STEP(u), `That is ${pl(STEP(u), u.small)} too many.`], [Math.abs(X - Y), "That subtracts; add."], [s - u.f, `That is one ${u.big} too few.`], [s + 2 * STEP(u), `That is ${pl(2 * STEP(u), u.small)} too many.`]]; };
const tSubSlips = (u: TU, X: number, Y: number): [number, string][] => {
  const d = X - Y, a = Math.floor(X / u.f) - Math.floor(Y / u.f), b1 = X % u.f, b2 = Y % u.f;
  return [...(b1 < b2 ? [[a * u.f + (b2 - b1), `That takes the smaller number of ${u.small}s from the larger; rename 1 ${u.big} instead.`] as [number, string], [d + u.f, `After renaming, there is one ${u.big} less.`] as [number, string]] : []),
    ...(b1 < b2 && u.f === 60 && b1 + 100 - b2 < 60 ? [[(a - 1) * u.f + b1 + 100 - b2, `1 ${u.big} is 60 ${u.small}s, not 100.`] as [number, string]] : []),
    [d + STEP(u), `That is ${pl(STEP(u), u.small)} too many.`], [d - STEP(u), `That is ${pl(STEP(u), u.small)} too few.`], [X + Y, "That adds; subtract."], [d + u.f, `That is one ${u.big} too many.`], [d - u.f, `That is one ${u.big} too few.`], [d + 2 * STEP(u), `That is ${pl(2 * STEP(u), u.small)} too many.`], [d - 2 * STEP(u), `That is ${pl(2 * STEP(u), u.small)} too few.`]];
};
const tOpts = (u: TU, ans: number, l: [number, string][]): TCand[] => l.filter(([x]) => okT(u, x) && x !== ans).map(([x, t]): TCand => [tv(u, x), t]);
const tAdd = (us: TU[], reg: boolean): Gen => (rnd, level) => {
  const u = pick(rnd, us), [X, Y] = tPair(rnd, u, true, reg);
  return tq(level, `What is ${tv(u, X)} + ${tv(u, Y)}?`, tv(u, X + Y), tOpts(u, X + Y, tAddSlips(u, X, Y)), tAddWhy(u, X, Y));
};
const tSub = (us: TU[], reg: boolean): Gen => (rnd, level) => {
  const u = pick(rnd, us), [X, Y] = tPair(rnd, u, false, reg);
  return tq(level, `What is ${tv(u, X)} − ${tv(u, Y)}?`, tv(u, X - Y), tOpts(u, X - Y, tSubSlips(u, X, Y)), tSubWhy(u, X, Y));
};
const tStory: Gen = (rnd, level) => {
  const [X, Y] = tPair(rnd, HM, false, true), [p, q] = two(rnd);
  return tq(level, `${p}'s family drives for ${tv(HM, X)} on Saturday and ${q}'s family drives for ${tv(HM, Y)}. How much longer does ${p}'s family drive?`, tv(HM, X - Y), tOpts(HM, X - Y, tSubSlips(HM, X, Y)), `Compare by subtracting. ${tSubWhy(HM, X, Y)}`);
};
const tStoryAdd: Gen = (rnd, level) => {
  const [X, Y] = tPair(rnd, HM, true, true), p = who(rnd);
  return tq(level, `${p} hikes for ${tv(HM, X)} in the morning and ${tv(HM, Y)} in the afternoon. How long does ${p} hike in all?`, tv(HM, X + Y), tOpts(HM, X + Y, tAddSlips(HM, X, Y)), tAddWhy(HM, X, Y));
};

// ---- 10-5: recipes (Metric and US, each with its own numbers; amounts in simplest form) ----
let US = false;
type Ing = { u: string; is: string[] };
const UNITS = (): Ing[] => (US ? [{ u: "cup", is: ["milk", "water", "flour", "sugar", "oats", "rice"] }] : [{ u: "liter", is: ["milk", "water", "juice", "cream"] }, { u: "kilogram", is: ["flour", "sugar", "rice", "oats"] }]);
const RN = [2, 3, 4, 8];
const simp = (t: number, n: number) => t % n === 0 || gcd(t % n, n) === 1;
const amt = (t: number, n: number, u: string) => `${mx(t, n)} ${t > n ? `${u}s` : u}`;
const ing = (rnd: Rnd) => { const g = pick(rnd, UNITS()); return { u: g.u, i: pick(rnd, g.is) }; };
/** an amount A/n (simplest form) made k times: the product below 1, past 1, with a whole number in A, renaming or not */
function rAmt(rnd: Rnd, kind: "lt" | "over" | "mix" | "mixreg"): [number, number, number] {
  return re(() => {
    const n = pick(rnd, kind === "lt" ? [4, 8] : RN), k = int(rnd, 2, kind === "over" ? 6 : 4);
    if (kind === "lt" || kind === "over") { const a = int(rnd, 1, n - 1), t = k * a; return simp(a, n) && (kind === "lt" ? t < n : t > n && t % n !== 0) && k !== a ? [k, a, n] : undefined; }
    const w = int(rnd, 1, 2), r = int(rnd, 1, n - 1), A = w * n + r;
    return simp(A, n) && (kind === "mix" ? k * r < n : k * r > n && (k * r) % n !== 0) ? [k, A, n] : undefined;
  });
}
const mixWhy = (k: number, A: number, n: number) => (A > n ? `${mx(A, n)} = ${f(A, n)}. ` : "") + `${P(k, A, n)}: ${k} groups of ${PT(A)} are ${PT(k * A)}, so ${f(k * A, n)}${res(k * A, n)}.`;
const mixSlips = (k: number, A: number, n: number): TCand[] => {
  const w = Math.floor(A / n), r = A % n, t = k * A;
  return [...(w ? [[mx(k * w * n + r, n), "That multiplies only the whole number; multiply the fraction too."] as TCand] : []), [mx(t - n, n), "That leaves out a whole."], [mx(t + n, n), "That is one whole too many."], [mx(A + k * n, n), `That adds ${k}; multiply.`], [mx(t + 1, n), "That is one part too many."], [mx(t - 1, n), "That is one part too few."], [f(t, k * n), `The bottom number stays ${n}.`]];
};
const rcMake = (kind: "lt" | "over" | "mix" | "mixreg"): Gen => (rnd, level) => {
  const [k, A, n] = rAmt(rnd, kind), { u, i } = ing(rnd), p = who(rnd), lt = kind === "lt";
  return fq(level, `A recipe uses ${amt(A, n, u)} of ${i}. ${p} makes the recipe ${k} times. How many ${u}s of ${i} does ${p} use?`, lt ? f(k * A, n) : mx(k * A, n), kind === "mix" || kind === "mixreg" ? mixSlips(k, A, n) : mulSlips(k, A, n, !lt), A > n ? mixWhy(k, A, n) : mulWhy(k, A, n));
};
const rcTimes: Gen = (rnd, level) => {
  const [k, a, n] = re((): number[] | undefined => { const [k, a, n] = rAmt(rnd, "over"); return simp(k * a, n) ? [k, a, n] : undefined; }), { u, i } = ing(rnd), p = who(rnd), t = k * a;
  const why = `${amt(t, n, u)} is ${f(t, n)}, ${PT(t)} of ${n}. Each time uses ${PT(a)}, so ${t} parts are ${k} times: ${P(k, a, n)} = ${mx(t, n)}.`;
  return nq(level, `A recipe uses ${amt(a, n, u)} of ${i}. ${p} uses ${amt(t, n, u)} of ${i} in all. How many times does ${p} make the recipe?`, k, [[t, `${t} is the number of parts, not the number of times.`], [Math.floor(t / n), "That is the whole number only."], [k + 1, "That is one time too many."], [k - 1, "That is one time too few."], [k + 2, "That is two times too many."]], why);
};
const rcLeft: Gen = (rnd, level) => {
  const [k, a, n, W] = re((): number[] | undefined => { const [k, a, n] = rAmt(rnd, "over"), W = Math.ceil((k * a) / n) + int(rnd, 1, 3); return [k, a, n, W]; }), { u, i } = ing(rnd), p = who(rnd), t = k * a, L = W * n - t;
  const why = `${P(k, a, n)} = ${f(t, n)} = ${mx(t, n)} ${u}s are used. ${W} − ${mx(t, n)} = ${mx(L, n)}.`;
  return fq(level, `${p} has ${W} ${u}s of ${i}. ${p} makes a recipe that uses ${amt(a, n, u)} of ${i}, ${k} times. How many ${u}s of ${i} are left?`, mx(L, n), [[mx(t, n), "That is what is used, not what is left."], [mx(W * n - a, n), "That takes away the recipe only once."], [mx(L + n, n), "That is one whole too many."], [mx(L + 1, n), "That is one part too many."], [mx(L - 1, n), "That is one part too few."]], why);
};

// ---- 10-5: equations for stories (n is the unknown) ----
const STORY = "Let n be the answer. Which equation fits the story?";
const eqU: Gen = (rnd, level) => {
  const [k, , d] = kan(rnd, true, "lt", [5, 6, 8, 10, 12], [3, 9]), p = who(rnd), E = `${P(k, 1, d)} = n`;
  return tq(level, `${p} eats 1/${d} of a pie each day for ${k} days. How much of the pie does ${p} eat? ${STORY}`, E, [[`${k} + 1/${d} = n`, `That adds ${k}; ${p} eats 1/${d} ${k} times.`], [`${P(d, 1, k)} = n`, "The numbers are swapped."], [`n × 1/${d} = ${k}`, `That makes ${k} the product; ${k} is the number of days.`], [`${P(k - 1, 1, d)} = n`, `That is ${k - 1} days, not ${k}.`]], `${k} days of 1/${d} each: ${E}, so n = ${f(k, d)}.`);
};
const eqAdd: Gen = (rnd, level) => {
  const [a, b, d] = re((): number[] | undefined => { const d = pick(rnd, [6, 8, 10, 12]), a = int(rnd, 2, d - 2), b = int(rnd, 1, d - 1 - a); return a !== b && b > 1 ? [a, b, d] : undefined; }), [p, q] = two(rnd), E = `${f(a, d)} + ${f(b, d)} = n`;
  return tq(level, `${p} eats ${f(a, d)} of a pizza. ${q} eats ${f(b, d)} of the same pizza. How much of the pizza do they eat in all? ${STORY}`, E, [[`${P(2, b, d)} = n`, "That multiplies; the story puts two different parts together."], [`${P(a, b, d)} = n`, `That multiplies by ${a}; add the two parts.`], ...(a > b ? [[`${f(a, d)} − ${f(b, d)} = n`, "That subtracts; the parts are put together."] as TCand] : [[`${f(b, d)} − ${f(a, d)} = n`, "That subtracts; the parts are put together."] as TCand]), [`${f(a, d)} + n = ${f(b, d)}`, `That makes ${f(b, d)} the total.`]], `Two parts put together: ${E}, so n = ${f(a + b, d)}.`);
};
const eqF: Gen = (rnd, level) => {
  const [k, a, d] = kan(rnd, false, rnd() < 0.5 ? "lt" : "over", [4, 5, 6, 8, 10], [3, 8]), E = `${P(k, a, d)} = n`;
  return tq(level, `Each of ${k} friends drinks ${f(a, d)} of a jug of juice. How much juice do they drink in all? ${STORY}`, E, [[`${k} + ${f(a, d)} = n`, `That adds ${k}; each of ${k} friends drinks ${f(a, d)}.`], [`${P(k, 1, d)} = n`, `That leaves out that each friend drinks ${PT(a)}.`], [`n × ${f(a, d)} = ${k}`, `That makes ${k} the product; ${k} is the number of friends.`], [`${P(k + 1, a, d)} = n`, `There are ${k} friends, not ${k + 1}.`]], `${k} groups of ${f(a, d)}: ${E}, so n = ${mx(k * a, d)}.`);
};
const eqTimes: Gen = (rnd, level) => {
  const [k, a, d] = kan(rnd, false, rnd() < 0.5 ? "lt" : "over", [4, 5, 6, 8, 10], [2, 6]), E = `${P(k, a, d)} = n`;
  return tq(level, `A kitten eats ${f(a, d)} of a can of food. A cat eats ${k} times as much as the kitten. How much does the cat eat? ${STORY}`, E, [[`${k} + ${f(a, d)} = n`, `That adds ${k}; ${k} times as much is a multiplication.`], [`n × ${k} = ${f(a, d)}`, `That makes the kitten eat ${k} times as much.`], [`${P(k, 1, d)} = n`, `The kitten eats ${f(a, d)}, not 1/${d}.`], [`${f(a, d)} + ${f(a, d)} = n`, "That is only 2 times as much."]], `${k} times as much as ${f(a, d)}: ${E}, so n = ${mx(k * a, d)}.`);
};
const eqMiss: Gen = (rnd, level) => {
  const [k, a, d] = kan(rnd, false, "lt", [6, 8, 10, 12], [2, 5]), p = who(rnd), t = k * a, E = `n × ${f(a, d)} = ${f(t, d)}`;
  return tq(level, `${p} pours ${f(a, d)} of a jug of water into each glass. ${p} uses ${f(t, d)} of the jug. How many glasses does ${p} fill? ${STORY}`, E, [[`${f(t, d)} × ${f(a, d)} = n`, "That multiplies the two parts; n is the number of glasses."], [`n + ${f(a, d)} = ${f(t, d)}`, "That adds; each glass is one more group."], [`n × ${f(t, d)} = ${f(a, d)}`, `That makes ${f(a, d)} the total.`], [`${f(t, d)} − ${f(a, d)} = n`, "That takes away only one glass."]], `n glasses of ${f(a, d)} make ${f(t, d)}: ${E}, so n = ${k}.`);
};
const eqTwo: Gen = (rnd, level) => {
  const [k, a, d, W] = re((): number[] | undefined => { const [k, a, d] = kan(rnd, false, "over", [3, 4, 5, 6, 8], [3, 8]), W = Math.ceil((k * a) / d) + int(rnd, 1, 3); return [k, a, d, W]; }), p = who(rnd), E = `${W} − ${P(k, a, d)} = n`;
  return tq(level, `${p} has ${W} bags of beads. ${p} uses ${f(a, d)} of a bag for each of ${k} bracelets. How many bags are left? ${STORY}`, E, [[`${W} − ${f(a, d)} = n`, "That takes away only one bracelet."], [`${W} + ${P(k, a, d)} = n`, "That adds; the beads used are taken away."], [`${P(k, a, d)} = n`, "That is what is used, not what is left."], [`${W} − ${P(k, 1, d)} = n`, `Each bracelet uses ${f(a, d)}, not 1/${d}.`]], `Take what is used, ${P(k, a, d)}, from ${W}: ${E}, so n = ${mx(W * d - k * a, d)}.`);
};

const T10 = {
  ul: Q(prod("line", true, "lt"), eqOf("line", true, "lt"), prod("line", true, "over", "m"), point(true), lineK(true), prod("line", true, "whole", "w")),
  mu: Q(unitTop(false), unitMiss(false), nth, unitTop(true), unitWhole, unitMiss(true)),
  um: Q(prod("", true, "lt"), eqTo(true), prod("", true, "over", "m"), prod("", true, "whole", "w"), trueEq(true), prod("", true, "over", "m", true)),
  ud: Q(prod("bars", true, "lt"), mulOf("circles", true, "lt"), pickModel(true), prod("circles", true, "over", "m"), eqOf("circles", true, "over"), modK("circles", true)),
  uw: Q(wpU1, wpU2, wpU3, wpUExpr, wpUGlass, wpULeft),
  fl: Q(prod("line", false, "lt"), eqOf("line", false, "lt"), prod("line", false, "over", "m"), point(false), lineK(false), decomp("line", "over")),
  fm: Q(prod("bars", false, "lt"), mulOf("bars", false, "lt"), prod("circles", false, "over", "m"), decomp("bars", "lt"), pickModel(false), eqOf("circles", false, "over")),
  fe: Q(bTop("bars"), bK("bars", "lt"), bA("bars"), decomp("circles", "over"), bMix("circles"), bK("circles", "over")),
  fs: Q(prod("", false, "lt"), eqTo(false), prod("", false, "over", "m"), missK(false), prod("", false, "whole", "w", true), trueEq(false)),
  so: Q(extreme(true), group("lt1"), group("btw"), extreme(false), order, group("whole")),
  tc: Q(conv([HM, WD], [2, 9]), conv([MS, YM], [2, 9]), conv([DH], [2, 9]), conv([YW, YM], [2, 5]), back([HM, MS, DH, WD]), longest),
  tm: Q(mixTo([HM]), mixTo([MS]), mixTo([DH, WD]), mixTo([YM, WD]), mixFrom([HM, MS]), mixFrom([DH, WD, YM])),
  ta: Q(tAdd([HM], false), tSub([HM], false), tAdd([HM, MS], true), tSub([HM, MS], true), tStoryAdd, tStory),
  wf: Q(wpF1, wpF2, wpF3, wpF4, wpFLeft, wpFMore),
  rc: Q(rcMake("lt"), rcMake("over"), rcMake("mix"), rcMake("mixreg"), rcTimes, rcLeft),
  eq: Q(eqU, eqAdd, eqF, eqTimes, eqMiss, eqTwo),
};

const T10I = {
  ul: I("Multiply unit fractions on a number line", "A unit fraction has 1 on top, like 1/7. The sign × means times: four times 1/7 means four groups of 1/7. On a number line cut into sevenths, start at 0 and make four hops of one part each: you land on 4/7. So four times 1/7 is 4/7: the top number counts the hops, and the bottom number stays 7, because the parts keep their size. Past 1, keep hopping: eleven hops of 1/7 land on 11/7, which is one whole (7/7) and 4/7 more, 1 4/7. When the hops end on a whole number, the product is that whole number: fourteen hops of 1/7 land on 2. To find how many hops, count the parts from 0 to the end.", "Six times 1/9: six hops of 1/9 land on 6/9."),
  mu: I("Multiples of unit fractions", "Every fraction is a multiple of its unit fraction: 5/7 is five times 1/7, because 5/7 is 5 parts of 1/7. The multiples of 1/7 are 1/7, 2/7, 3/7, and so on: the first multiple is one times 1/7, the fifth is five times 1/7, 5/7. To find the missing number in 5/7 = ___ × 1/7, count the parts: 5. To find the missing unit fraction, keep the bottom number and put 1 on top. A mixed number is a multiple too: 2 3/7 is 2 wholes of 7 parts and 3 parts more, 17 parts, so 2 3/7 is seventeen times 1/7. One whole is 7 parts of 1/7, so 3 wholes are 21 parts.", "4/9 is four times 1/9; 1 2/9 is eleven times 1/9."),
  um: I("Multiply unit fractions by whole numbers", "To multiply a whole number by a unit fraction, the whole number becomes the top number and the bottom number stays the same: five times 1/7 is 5/7. Do not multiply the bottom number: the parts keep their size, there are just more of them. When the top number is greater than the bottom number, the product is greater than 1: ten times 1/7 is 10/7, which is 7/7 and 3/7 more, 1 3/7. When the top number is a multiple of the bottom number, the product is a whole number: fourteen times 1/7 is 14/7, which is 2. Large whole numbers work the same way: thirty times 1/7 is 30/7, which is 4 2/7.", "Eight times 1/9 is 8/9; twenty times 1/9 is 20/9 = 2 2/9."),
  ud: I("Multiply unit fractions with models", "A model shows groups of the same fraction. Three strips, each cut into 7 equal parts with 1 part shaded, show three times 1/7: count the shaded parts, 3, and keep the bottom number, so the product is 3/7. Circle models work the same way: each circle cut into 7 parts with 1 shaded is 1/7. The number of strips or circles is the whole number, and the shaded part of each is the unit fraction. One strip can show the groups too, each in its own color. When there are more shaded parts than make a whole, write the product as a mixed number: nine circles of 1/7 show 9/7, one whole and 2/7 more, 1 2/7. To find how many circles make a mixed number, change it to parts first.", "Five strips of 1/9 show 5/9."),
  uw: I("Unit fraction word problems", "When the same unit fraction is used again and again, multiply. Mia eats 1/7 of a pie each day for 4 days: that is four groups of 1/7, so she eats 4/7 of the pie. If something happens more times than the bottom number, the product is past one whole: 1/7 of a box each day for 10 days is 10/7 boxes, which is 1 3/7 boxes. To find how many times, count the unit fractions in the total. To find what is left of one whole, subtract the product from the whole: 7/7 − 4/7 = 3/7.", "1/9 of a bag each day for 5 days is 5/9 of the bag."),
  fl: I("Multiply fractions on a number line", "A fraction times a whole number means groups of that fraction. Three times 2/7 means three groups of 2/7. On a number line cut into sevenths, start at 0 and make three hops of 2 parts each: you land on 6/7. Three groups of 2 parts are 6 parts, so three times 2/7 is 6/7: multiply the top number by the whole number, and keep the bottom number. It is also six times 1/7. Past 1, keep hopping: five hops of 3/7 are 15 parts, which is 15/7, or 2 1/7. To find the number of hops, count the parts to the end and see how many groups they make.", "Four hops of 2/9 land on 8/9."),
  fm: I("Multiply fractions with models", "Strips or circles of the same size show groups of a fraction. Three strips cut into 9 parts with 2 shaded on each show three times 2/9: 3 groups of 2 parts are 6 parts, so the product is 6/9. The number of models is the whole number; the shaded part of each is the fraction. On one strip, each group can have its own color. The same parts can be counted one at a time: three times 2/9 is six times 1/9. When the shaded parts fill more than a whole, write a mixed number: four circles of 3/7 show 12 parts of sevenths, 12/7, which is 1 5/7.", "Two strips of 4/9 show 8/9, eight times 1/9."),
  fe: I("Complete the equation", "Each number in an equation like three times 2/7 = 6/7 has a job: 3 is the number of groups, 2/7 is each group, and 6/7 is the product. To find the top number of the product, multiply the groups by the top number: three groups of 2 parts are 6 parts. To find the number of groups, see how many groups of 2 parts make 6 parts: 3. To find the top number of each group, share the parts of the product among the groups. A product can also be written in unit fractions (six times 1/7) or as a mixed number: four times 3/7 is 12/7, which is 1 whole and 5 parts, 1 5/7.", "Five times 2/9 = 10/9 = 1 1/9; it is ten times 1/9."),
  fs: I("Multiply fractions by whole numbers", "To multiply a whole number by a fraction, multiply the whole number by the top number and keep the bottom number: three times 2/7 is 6/7, because 3 groups of 2 parts are 6 parts. It is the same as six times 1/7. Do not multiply the bottom number, and do not add the two numbers. Products past 1 can be written as mixed numbers: five times 3/7 is 15/7, which is 2 1/7. A product whose top number is a multiple of the bottom number is a whole number: seven times 2/7 is 14/7, which is 2. To find a missing number of groups, change the product to parts and see how many groups fit.", "Four times 2/9 = 8/9; six times 5/9 = 30/9 = 3 3/9."),
  so: I("Sort products", "To sort products, work each one out first. With the same bottom number, compare the top numbers: three times 2/7 is 6/7 and two times 4/7 is 8/7, so two times 4/7 is greater. A product is less than 1 when its top number is less than the bottom number, between 1 and 2 when its top number is between 7 and 14 (for sevenths), and equal to a whole number when its top number is a multiple of the bottom number. To put products in order from least to greatest, start with the one with the fewest parts.", "Five times 1/9 is 5/9, less than 1; five times 3/9 is 15/9, between 1 and 2."),
  tc: I("Convert units of time", "Larger units of time are made of smaller ones: 1 hour is 60 minutes, 1 minute is 60 seconds, 1 day is 24 hours, 1 week is 7 days, 1 year is 12 months, and 1 year is 52 weeks. To change a larger unit into a smaller one, multiply: 10 hours are ten groups of 60 minutes, 600 minutes. To change a smaller unit into a larger one, find how many groups fit: 660 seconds are 11 groups of 60 seconds, 11 minutes. To compare times, change them into the same unit first: 11 weeks are 77 days, more than 70 days.", "12 days are twelve groups of 24 hours: 288 hours."),
  tm: I("Convert mixed units of time", "A time can use two units, like 10 hours 25 minutes. To write it in the smaller unit, change the larger unit and then add: 10 hours are 600 minutes, and 25 minutes more make 625 minutes. To go back, take out as many groups of the larger unit as you can: 745 seconds hold 12 groups of 60 seconds (720 seconds), with 25 seconds left, so 745 seconds are 12 minutes 25 seconds. A day is 24 hours, so 11 days 6 hours are 270 hours. A week is 7 days, and a year is 12 months.", "10 weeks 4 days: 70 days and 4 more, 74 days."),
  ta: I("Add and subtract mixed units of time", "Add the larger units and the smaller units on their own. 7 hours 40 minutes plus 6 hours 15 minutes is 13 hours 55 minutes. When the minutes make 60 or more, change 60 of them into 1 more hour: 7 hours 40 minutes plus 6 hours 35 minutes is 13 hours 75 minutes, which is 14 hours 15 minutes. To subtract, take away the smaller units first. When there are too few, rename 1 hour as 60 minutes: for 11 hours 10 minutes minus 2 hours 45 minutes, rename 11 hours 10 minutes as 10 hours 70 minutes; 70 minus 45 is 25 and 10 minus 2 is 8, so the difference is 8 hours 25 minutes. Seconds work the same way, with 60 seconds in a minute.", "12 hours 20 minutes minus 3 hours 50 minutes: 11 hours 80 minutes minus 3 hours 50 minutes is 8 hours 30 minutes."),
  wf: I("Fraction word problems", "When each person or each day uses the same fraction, multiply the fraction by the number of times. Leo uses 2/7 of a roll of tape for each box and wraps 3 boxes: three times 2/7 is 6/7 of the roll. When the product is past one whole, write it as a mixed number: 3/7 of a can each day for 5 days is 15/7 cans, 2 1/7 cans. To find what is left, subtract what is used from what there was: from 4 bags, 2 1/7 bags used leave 1 6/7 bags. To compare two people, work out each product, then subtract.", "4 gifts with 2/9 of a roll each use 8/9 of the roll."),
  rc: I("Multiply fractions and mixed numbers in recipes", "Recipes measure with liters and kilograms. Making a recipe more than once multiplies each amount. A recipe that uses 3/7 liter of milk, made 2 times, uses two times 3/7, which is 6/7 liter. Made 4 times, it uses 12/7 liters, which is 1 5/7 liters. For a mixed number, change it to a fraction first: 1 2/7 kilograms is 9/7 kilograms, so 3 times that is 27/7, which is 3 6/7 kilograms. To find how many times a recipe was made, see how many amounts fit in the total. To find what is left, subtract what was used.", "2 times 2 3/7 kilograms: 17/7 times 2 is 34/7 = 4 6/7 kilograms."),
  eq: I("Write equations for word problems", "An equation tells the story with numbers, and a letter such as n stands for the number you do not know. Equal groups of a fraction are multiplication: Ben eats 2/7 of a pie each day for 3 days, so three times 2/7 = n. Two different parts put together are addition: 2/7 plus 3/7 = n. Times as much is multiplication too: 4 times as much as 2/7 is four times 2/7 = n. When the number of groups is unknown, n is the first factor: n times 2/7 = 6/7. A story with two steps can use two signs: from 5 bags, take away three times 2/7.", "Each of 6 friends eats 1/9 of a cake: six times 1/9 = n."),
};
for (const parts_ of Object.values(T10I)) for (const p of parts_) for (const m of p.text.matchAll(/(?<![\d/])(\d+\/\d+)(?![\d/])/g)) BAN.push(m[1]);

/** The US recipes: cups, with their own numbers (the quiz starts one step later in the seed). */
const usText = (t: string) => t.replace(/\bliters and kilograms\b/g, "cups").replace(/\bliters?\b|\bkilograms?\b/g, (w) => (w.endsWith("s") ? "cups" : "cup"));
const usQuiz = (quiz: GkChapter["quiz"]): GkChapter["quiz"] => (rnd) => { rnd(); US = true; try { return quiz(rnd); } finally { US = false; } };
const CU = (id: string, intro: IntroPart[], quiz: GkChapter["quiz"]): GkChapter => ({ ...C(id, intro, quiz), us: { intro: intro.map((p) => ({ heading: usText(p.heading), text: usText(p.text) })), quiz: C(id, intro, usQuiz(quiz)).quiz } });

/** Each chapter's set 1 starts at another place of the seed, so neighboring chapters do not show the same numbers. */
const sk = (j: number, quiz: GkChapter["quiz"]): GkChapter["quiz"] => (rnd) => { for (let i = 0; i < j; i++) rnd(); return quiz(rnd); };
let J = 0;
const S = (quiz: GkChapter["quiz"]) => { J++; return sk(J * J * 5 + J, quiz); };

export const CHAPTERS: GkChapter[] = [
  C("10.1.1", T10I.ul, S(T10.ul)), C("10.1.2", T10I.mu, S(T10.mu)), C("10.1.3", T10I.um, S(T10.um)), C("10.1.4", T10I.ud, S(T10.ud)), C("10.1.5", T10I.uw, S(T10.uw)),
  C("10.2.1", T10I.fl, S(T10.fl)), C("10.2.2", T10I.fm, S(T10.fm)), C("10.2.3", T10I.fe, S(T10.fe)),
  C("10.3.1", T10I.fs, S(T10.fs)), C("10.3.2", T10I.so, S(T10.so)),
  C("10.4.1", T10I.tc, S(T10.tc)), C("10.4.2", T10I.tm, S(T10.tm)), C("10.4.3", T10I.ta, S(T10.ta)),
  C("10.5.1", T10I.wf, S(T10.wf)), CU("10.5.2", T10I.rc, S(T10.rc)), C("10.5.3", T10I.eq, S(T10.eq)),
];
