// Math mode M9, Grade 4 Topic 8
// ==== Topic 8: Extend Understanding of Fraction Equivalence and Ordering. Grade 3 (Topics 12, 13 and 17) knows
// fractions with bottom numbers 2, 3, 4, 6 and 8: equal fractions with strips, one model cut again, number lines of the
// same length and blanks; comparing with the same bottom or the same top number; benchmarks 0, 1/2 and 1 with those
// bottom numbers. Topic 8 goes further (Common Core 4.NF.A.1, 4.NF.A.2, with 4.OA.B.4 for the Venn diagram and 4.NF.C.5
// for tenths and hundredths): equal fractions as the same number multiplied or divided on the top and the bottom (area
// models cut again by thin lines, hundredths in a 10 × 10 square, number lines cut into more parts, past 1), missing
// numerators and denominators to 100, two blanks, patterns of equal fractions (the next, the nth, a given top or bottom
// number, not in the pattern), dividing by a common factor (the smallest top and bottom numbers), multiples sorted into
// a Venn diagram (where a number goes, the middle, a number in the wrong place, how many, the least); benchmarks with
// fifths, tenths and twelfths (greater or less than 1/2, closest to 1, to 1/2, to 0, 1/2, 1 or 1 1/2), comparing with
// 1/2 and 1 as benchmarks, missing numerators against a benchmark; comparing and ordering fractions with different
// bottom and top numbers on number lines, with models and with a common bottom number; arguments about recipes. Only
// the recipes have measurement units: a Metric version (liter, kilogram) and a US version (cup), each with its own
// numbers. The wrong answers are the slips: adding the same number to the top and the bottom, counting parts for
// pieces, the white part, the greater bottom number taken for the greater fraction, one part too many or too few. ====
import { ex, type GkChapter, int, pick, type Rnd, shuffled } from "../gk";
import type { IntroPart, Level, Question } from "../course";
import { textQ } from "../g1";
import { circleS } from "../g3/t12";
import type { CountPic, Share, VennItem } from "../../render/art-count";
import { type Cand, C, type Gen, nqC, Q6, re, type TCand, who } from "./shared";

const I = (heading: string, text: string, e: string): IntroPart[] => [{ heading, text }, ex(e)];

// ---- the introductions never answer: no fraction written in one is in a question or an answer (1/2 is a benchmark) ----
const BAN: string[] = [];
const hit = (q: Question) => BAN.some((e) => new RegExp(`(?:^|[^\\d/])${e}(?![\\d/])`).test(`${q.question} | ${q.answer}`));
const G = (g: Gen): Gen => (rnd, level) => re(() => { const q = g(rnd, level); return hit(q) ? undefined : q; });
const Q = (...f: Gen[]) => Q6(...f.map(G));

// ---- fractions ----
type Fr = [number, number];
const S = (x: Fr) => `${x[0]}/${x[1]}`;
const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a);
const cv = (x: Fr, y: Fr) => x[0] * y[1] - y[0] * x[1];
const same = (x: Fr, y: Fr) => cv(x, y) === 0;
const red = (x: Fr): Fr => { const g = gcd(x[0], x[1]); return [x[0] / g, x[1] / g]; };
const range = (a: number, b: number) => Array.from({ length: Math.max(0, b - a + 1) }, (_, i) => a + i);
/** Bottom numbers of Grade 4 (Common Core 4.NF.A). */
const DB = [3, 4, 5, 6, 8, 10, 12];
const FN: Record<number, [string, string]> = { 2: ["half", "halves"], 3: ["third", "thirds"], 4: ["fourth", "fourths"], 5: ["fifth", "fifths"], 6: ["sixth", "sixths"], 8: ["eighth", "eighths"], 9: ["ninth", "ninths"], 10: ["tenth", "tenths"], 12: ["twelfth", "twelfths"] };
const ORD = (k: number) => `${k}${k % 10 === 1 && k !== 11 ? "st" : k % 10 === 2 && k !== 12 ? "nd" : k % 10 === 3 && k !== 13 ? "rd" : "th"}`;
const LET = "ABCD";
/** "Double the top": a/b against 1/2. */
const half = (x: Fr) => `double ${x[0]} is ${2 * x[0]}, ${2 * x[0] > x[1] ? "more than" : 2 * x[0] < x[1] ? "less than" : "equal to"} ${x[1]}`;
const vsHalf = (x: Fr) => `${S(x)} is ${2 * x[0] > x[1] ? "greater than" : 2 * x[0] < x[1] ? "less than" : "equal to"} 1/2: ${half(x)}`;
/** A proper fraction (or up to `to` wholes) with a bottom number from `bs`, chosen until `ok`. */
/** Recipes (the RB list) use fractions in simplest form only: "1/2 cup", not "2/4 cup". */
const simple = (bs: number[], x: Fr) => bs !== RB || gcd(x[0], x[1]) === 1;
const fr = (rnd: Rnd, bs: number[], ok: (x: Fr) => boolean, to = 1): Fr => re(() => { const b = pick(rnd, bs), x: Fr = [int(rnd, 1, to * b - 1), b]; return x[0] % b && simple(bs, x) && ok(x) ? x : undefined; });
/** Every such fraction, or one picked from them (undefined when there is none: the question tries new numbers). */
const frAll = (bs: number[], ok: (x: Fr) => boolean, to = 1): Fr[] => bs.flatMap((b) => range(1, to * b - 1).filter((t) => t % b).map((t): Fr => [t, b])).filter((x) => simple(bs, x) && ok(x));
const fro = (rnd: Rnd, bs: number[], ok: (x: Fr) => boolean, to = 1): Fr | undefined => { const l = frAll(bs, ok, to); return l.length ? pick(rnd, l) : undefined; };
const dif = (x: Fr, y: Fr) => red([Math.abs(cv(x, y)), x[1] * y[1]]);

/** A text question: the right answer, then the first three different mistakes, each correction ending in the worked answer. */
const tq = (level: Level, question: string, answer: string, cands: TCand[], why: string, extra: Partial<Question> = {}) =>
  textQ(level, question, answer, cands.map(([o, t]): TCand => [o, `${t} ${why}`]), `${answer}. ${why}`, extra);
/** A number question: the mistakes, none the answer, none below 0. */
const nq = (level: Level, question: string, n: number, cands: Cand[], how: string, extra: Partial<Question> = {}) =>
  nqC(level, question, n, cands.filter(([x]) => x !== n && x >= 0).map(([x, t]): Cand => [x, `${t} ${how}`]), how, 1, extra);

/** "Which comparison is true?": the true sentence and three false ones. */
function cmpQ(level: Level, question: string, x: Fr, y: Fr, why: string, extra: Partial<Question> = {}): Question {
  const c = Math.sign(cv(x, y)), X = S(x), Y = S(y), r = c < 0 ? "<" : c > 0 ? ">" : "=";
  const msg: Record<string, string> = {
    "<": c === 0 ? `They are equal, so ${X} is not less.` : `${X} is greater than ${Y}, not less.`,
    ">": c === 0 ? `They are equal, so ${X} is not greater.` : `${X} is less than ${Y}, not greater.`,
    "=": `${X} and ${Y} are not the same size.`,
  };
  const cands: TCand[] = ["<", ">", "="].filter((s) => s !== r).map((s): TCand => [`${X} ${s} ${Y}`, msg[s]]);
  cands.push(c < 0 ? [`${Y} < ${X}`, `That says ${Y} is less, but ${Y} is greater.`] : c > 0 ? [`${Y} > ${X}`, `That says ${Y} is greater, but ${Y} is less.`] : [`${Y} < ${X}`, `They are equal, so ${Y} is not less.`]);
  return tq(level, question, `${X} ${r} ${Y}`, cands, why, extra);
}
/** "Which list goes from least to greatest?" (or greatest to least): fractions of different sizes. */
function orderQ(level: Level, question: string, xs: Fr[], up: boolean, why: string, extra: Partial<Question> = {}): Question {
  const s = [...xs].sort((p, q) => (up ? cv(p, q) : cv(q, p))), L = (l: Fr[]) => l.map(S).join(", ");
  const byB = [...xs].sort((p, q) => (up ? p[1] - q[1] : q[1] - p[1]));
  return tq(level, question, L(s), [
    [L([...s].reverse()), `That goes from ${up ? "greatest to least" : "least to greatest"}.`],
    [L(byB), "That orders the bottom numbers, not the sizes."],
    [L([s[1], s[0], s[2]]), `${S(s[0])} is ${up ? "less" : "greater"} than ${S(s[1])}, so it comes first.`],
    [L([s[0], s[2], s[1]]), `${S(s[1])} is ${up ? "less" : "greater"} than ${S(s[2])}, so it comes before it.`],
  ], why, extra);
}
/** The ways to say how each of three fractions compares, for the corrections of an order. */
const ordWhy = (xs: Fr[], up: boolean, how: (x: Fr) => string) => { const s = [...xs].sort((p, q) => (up ? cv(p, q) : cv(q, p))); return `${s.map(how).join("; ")}. So: ${s.map(S).join(up ? " < " : " > ")}.`; };

// ---- pictures ----
/** An area model: b equal parts (thick lines), each cut into r small pieces (thin lines), a parts shaded. */
const AM = (b: number, r: number, a: number): Share => {
  const across = b >= r;
  return { shape: "rect", w: across ? b : r, h: across ? r : b, parts: range(0, b - 1).map((i): [number, number][] => (across ? [[i, 0], [i + 1, 0], [i + 1, r], [i, r]] : [[0, i], [r, i], [r, i + 1], [0, i + 1]])), shade: range(0, a - 1), ...(r > 1 ? { grid: true } : {}) } as Share;
};
/** A rectangle 6 by 4 cut into n equal columns (or rows), k shaded. */
const RS = (n: number, k: number, rows = false): Share => ({ shape: "rect", w: 6, h: 4, parts: range(0, n - 1).map((i): [number, number][] => (rows ? [[0, (4 * i) / n], [6, (4 * i) / n], [6, (4 * (i + 1)) / n], [0, (4 * (i + 1)) / n]] : [[(6 * i) / n, 0], [(6 * (i + 1)) / n, 0], [(6 * (i + 1)) / n, 4], [(6 * i) / n, 4]])), shade: range(0, k - 1) } as Share);
const SH = (s: Share): CountPic => ({ kind: "share", s });
type FLp = { n: number; to: number; dot?: number; pts?: [number, string][] };
const FL = (p: FLp): CountPic => ({ kind: "fline", ...p });
const FLS = (ls: FLp[]): CountPic => ({ kind: "flines", ls });
const BARS = (xs: Fr[]): CountPic => ({ kind: "fbar", bars: xs.map(([k, n]) => ({ n, k })) });
/** Letters A to D at ticks, left to right. */
const lettered = (ticks: number[]) => { const ts = [...ticks].sort((p, q) => p - q); return { L: (t: number) => LET[ts.indexOf(t)], pts: ts.map((t): [number, string] => [t, LET[ts.indexOf(t)]]) }; };
/** Three wrong ticks from a list of tries: inside the line, not a whole, not the right one, none twice. */
const ticks3 = (n: number, to: number, right: number, l: [number, string][]) => {
  const out: [number, string][] = [];
  // letters at least 2 parts apart, so they stay readable on a phone
  for (const [t, m] of l) if (t > 0 && t < n * to && t % n && Math.abs(t - right) >= 2 && !out.some((o) => Math.abs(o[0] - t) < 2) && out.length < 3) out.push([t, m]);
  return out.length === 3 ? out : undefined;
};

// ---- 8-1: equivalent fractions with area models ----
const br = (rnd: Rnd, lo: number, hi: number) => re((): number[] | undefined => { const b = int(rnd, 2, 6), r = int(rnd, 2, 4); return b * r >= lo && b * r <= hi ? [b, r] : undefined; });
/** "The model shows 3/4. Thin lines cut each part into 3 equal pieces. What fraction of the whole is shaded?" */
const amCut: Gen = (rnd, level) => {
  const [b, r] = br(rnd, 4, 12), a = int(rnd, 1, b - 1), n = b * r, k = a * r;
  const w = `Each of the ${a} shaded parts has ${r} small pieces, so ${k} pieces are shaded, and the ${b} parts have ${n} pieces in all: ${a}/${b} = ${k}/${n}.`;
  return tq(level, `The model shows ${a}/${b}. Thin lines cut each part into ${r} equal pieces. What fraction of the whole is shaded?`, `${k}/${n}`, [
    [`${a}/${n}`, "The top number counts the shaded small pieces, not the parts."],
    [`${k}/${b}`, "The bottom number counts all the small pieces, not the parts."],
    [`${k}/${n - k}`, "The bottom number counts all the pieces, shaded and white."],
    [`${a + r}/${b + r}`, "Adding the same number to the top and the bottom does not keep a fraction equal."],
  ], w, { pic: SH(AM(b, r, a)) });
};
/** "Which two fractions name the shaded part?" (thick parts and thin pieces) */
const amName: Gen = (rnd, level) => {
  const [b, r] = br(rnd, 4, 12), a = int(rnd, 1, b - 1), n = b * r, k = a * r;
  const w = `The thick lines make ${b} parts, ${a} shaded: ${a}/${b}. The thin lines make ${n} small pieces, ${k} shaded: ${k}/${n}.`;
  return tq(level, "The thick lines cut the model into equal parts, and the thin lines cut it into small pieces. Which two fractions name the shaded part?", `${a}/${b} and ${k}/${n}`, [
    [`${a}/${b} and ${a}/${n}`, "The second top number must count the shaded small pieces."],
    [`${a}/${b} and ${k}/${b}`, "The second bottom number must count all the small pieces."],
    [`${b - a}/${b} and ${n - k}/${n}`, "Those name the white part."],
    [`${a}/${n} and ${k}/${b}`, "Parts go with parts, and pieces with pieces."],
  ], w, { pic: SH(AM(b, r, a)) });
};
/** "The model shows 2/5, cut into 10 small pieces. 2/5 = ___/10. What number goes in the blank?" */
const amBlank: Gen = (rnd, level) => {
  const [b, r] = br(rnd, 6, 12), a = int(rnd, 1, b - 1), n = b * r, k = a * r, how = `Each part has ${r} pieces: ${a} × ${r} = ${k} shaded pieces of ${b} × ${r} = ${n}.`;
  return nq(level, `The model shows ${a}/${b}, cut into ${n} small pieces. ${a}/${b} = ___/${n}. What number goes in the blank?`, k, [
    [a + n - b, `${b} + ${n - b} = ${n}, but adding ${n - b} to the top does not keep the fraction equal.`], [n - k, "That counts the white pieces."], [a, "That counts the shaded parts, not the small pieces."], [r, `${r} is the number of pieces in each part.`],
  ], how, { pic: SH(AM(b, r, a)) });
};
/** "Model A shows 2/3. Model B is the same size, cut into 12 equal parts. How many parts of model B must be shaded ...?" */
const amEmpty: Gen = (rnd, level) => {
  const [b, r] = br(rnd, 6, 12), a = int(rnd, 1, b - 1), n = b * r, k = a * r, how = `${n} ÷ ${b} = ${r}: each part of A is ${r} parts of B, so shade ${a} × ${r} = ${k}.`;
  return nq(level, `Model A shows ${a}/${b}. Model B is the same size, cut into ${n} equal parts. How many parts of model B must be shaded to show a fraction equal to ${a}/${b}?`, k, [
    [a, "The parts of model B are smaller, so it needs more of them."], [a + n - b, "Adding the same number to the top and the bottom does not keep a fraction equal."], [n - k, "That many parts stay white."], [b, `${b} is the number of parts of model A.`],
  ], how, { pic: { kind: "shares", items: [RS(b, a), RS(n, 0)] } });
};
/** "The square has 10 equal columns, and 7 are shaded. ... 7/10 = ___/100." */
const amHund: Gen = (rnd, level) => {
  const a = int(rnd, 1, 9), how = `Each column has 10 small squares: ${a} × 10 = ${10 * a}, so ${a}/10 = ${10 * a}/100.`;
  return nq(level, `The square has 10 equal columns, and ${a} are shaded. Thin lines cut it into 100 small squares. ${a}/10 = ___/100. What number goes in the blank?`, 10 * a, [
    [a + 90, "10 + 90 = 100, but adding 90 to the top does not keep the fraction equal: multiply both by 10."], [100 - 10 * a, "That counts the white squares."], [a, "That counts the columns, not the small squares."],
  ], how, { pic: SH(AM(10, 10, a)) });
};
/** "The model shows 3/5. Which fraction is equal to 3/5?" */
const amYes: Gen = (rnd, level) => {
  const b = int(rnd, 3, 8), a = int(rnd, 1, b - 1), k = int(rnd, 1, 4), [r, r2, r3] = shuffled(rnd, [2, 3, 4, 5, 6]);
  const w = `Cut each part into ${r} pieces: ${a} × ${r} = ${a * r} of ${b} × ${r} = ${b * r} pieces are shaded.`;
  return tq(level, `The model shows ${a}/${b}. Which fraction is equal to ${a}/${b}?`, `${a * r}/${b * r}`, shuffled(rnd, [[`${a + k}/${b + k}`, `Adding ${k} to the top and the bottom does not keep a fraction equal.`],
    [`${a * r2 + 1}/${b * r2}`, `That is one shaded piece too many.`], [`${a * r3 - 1}/${b * r3}`, `That is one shaded piece too few.`], [`${a}/${b * r}`, `The top must be multiplied by ${r} too.`]] as TCand[]), w, { pic: SH(RS(b, a)) });
};

// ---- 8-2: equivalent fractions on number lines ----
/** b, r and a for a line of n = b × r parts from 0 to `to` (a/b past 1 when `past`). */
const lineFr = (rnd: Rnd, rs: number[], past: boolean, nmax = 12) => re((): number[] | undefined => {
  const b = int(rnd, 2, 6), r = pick(rnd, rs), n = b * r, a = past ? int(rnd, b + 1, 2 * b - 1) : int(rnd, 1, b - 1);
  return n <= nmax ? [b, r, n, a, a * r] : undefined;
});
const lineWhy = (a: number, b: number, n: number, t: number) => `Each ${FN[b][0]} is ${n / b} ${FN[n][1]}, so ${a}/${b} = ${t}/${n}: ${t} parts from 0.`;
/** "Which point on the number line shows a fraction equal to 2/3?" (a line of sixths, points A to D) */
const ngPoint = (past: boolean): Gen => (rnd, level) => re(() => {
  const [b, r, n, a, t] = lineFr(rnd, [2, 3], past), to = past ? 2 : 1;
  const w3 = ticks3(n, to, t, [[a, `${a} parts of ${FN[n][1]} is ${a}/${n}: each part is 1/${n}, not 1/${b}.`], [t + 2, "Two parts too far."], [t - 2, "Two parts too short."], [t + r, `One ${FN[b][0]} too far.`], [t - r, `One ${FN[b][0]} too short.`], [t + 3, "Three parts too far."], [t - 3, "Three parts too short."], [t + 4, "Four parts too far."], [t - 4, "Four parts too short."]]);
  if (!w3) return undefined;
  const { L, pts } = lettered([t, ...w3.map((x) => x[0])]);
  return tq(level, `Which point on the number line shows a fraction equal to ${a}/${b}?`, L(t), w3.map(([x, m]): TCand => [L(x), `Point ${L(x)} is at ${x}/${n}. ${m}`]), lineWhy(a, b, n, t), { pic: FL({ n, to, pts }) });
});
/** "On a number line with each whole cut into 6 equal parts, how many parts from 0 is 2/3?" */
const ngCount = (past: boolean): Gen => (rnd, level) => {
  const [b, , n, a, t] = lineFr(rnd, [2, 3], past);
  return nq(level, `On a number line with each whole cut into ${n} equal parts, how many parts from 0 is ${a}/${b}?`, t, [
    [a, `That counts ${FN[b][1]}, but the parts are ${FN[n][1]}.`], [t + n / b, `That is one ${FN[b][0]} too far.`], [Math.abs(n * (past ? 2 : 1) - t), "That counts back from the end of the line."],
  ], lineWhy(a, b, n, t), { pic: FL({ n, to: past ? 2 : 1 }) });
};
/** "The dot on the number line is at a fraction with 4 as its bottom number. Which fraction is it?" */
const ngDot: Gen = (rnd, level) => {
  const past = rnd() < 0.5, [b, , n, a, t] = lineFr(rnd, [2, 3, 4], past);
  return tq(level, `The dot on the number line is at a fraction with ${b} as its bottom number. Which fraction is it?`, `${a}/${b}`, [
    [`${t}/${b}`, `The top number counts ${FN[b][1]}, and each ${FN[b][0]} is ${n / b} parts of the line.`],
    [`${a + 1}/${b}`, `That is one ${FN[b][0]} past the dot.`], [`${a - 1}/${b}`, `That is one ${FN[b][0]} before the dot.`],
    [`${a}/${n}`, `That is ${a} parts of the line, and its bottom number is not ${b}.`],
  ], `The dot is ${t} parts of ${FN[n][1]} from 0. ${n / b} ${FN[n][1]} make 1/${b}, so ${t}/${n} = ${a}/${b}.`, { pic: FL({ n, to: past ? 2 : 1, dot: t }) });
};
/** "The dot on the top line is at 3/4. Which point on the bottom line is at an equal fraction?" */
const ngTwo: Gen = (rnd, level) => re(() => {
  const past = rnd() < 0.5, [b, r, n, a, t] = lineFr(rnd, [2, 3, 4], past), to = past ? 2 : 1;
  const w3 = ticks3(n, to, t, [[a, `${a} parts of the bottom line is ${a}/${n}, not ${a}/${b}.`], [t + 2, "Two parts past the dot."], [t - 2, "Two parts before the dot."], [t + r, `One ${FN[b][0]} past the dot.`], [t - r, `One ${FN[b][0]} before the dot.`], [t + 3, "Three parts past the dot."], [t - 3, "Three parts before the dot."], [t + 4, "Four parts past the dot."], [t - 4, "Four parts before the dot."]]);
  if (!w3) return undefined;
  const { L, pts } = lettered([t, ...w3.map((x) => x[0])]);
  return tq(level, `The dot on the top line is at ${a}/${b}. Which point on the bottom line is at an equal fraction?`, L(t), w3.map(([x, m]): TCand => [L(x), `Point ${L(x)} is at ${x}/${n}. ${m}`]),
    `Point ${L(t)} is right under the dot: ${lineWhy(a, b, n, t)}`, { pic: FLS([{ n: b, to, dot: a }, { n, to, pts }]) });
});

/** "The dot on the top line is at 2/5. Which fraction on the bottom line is equal to 2/5?" */
const niBottom = (rs: number[], past: boolean): Gen => (rnd, level) => {
  const [b, r, n, a, t] = lineFr(rnd, rs, past), to = past ? 2 : 1;
  return tq(level, `The dot on the top line is at ${a}/${b}. Which fraction on the bottom line is equal to ${a}/${b}?`, `${t}/${n}`, [
    [`${a}/${n}`, "On the bottom line, count its own parts from 0 to the place under the dot."],
    [`${t + 1}/${n}`, "That is one part past the dot."], [`${t - 1}/${n}`, "That is one part before the dot."],
    [`${t}/${b}`, `The bottom number counts the parts in one whole of the bottom line: ${n}.`],
  ], `The bottom line has ${r} parts under each part of the top line: ${a}/${b} = ${t}/${n}.`, { pic: FLS([{ n: b, to, dot: a }, { n, to }]) });
};
/** "The two dots are at the same place. Which equation is true?" */
const niTrue: Gen = (rnd, level) => {
  const [b, , n, a, t] = lineFr(rnd, [2, 3], false);
  return tq(level, "The two dots are at the same place. Which equation is true?", `${a}/${b} = ${t}/${n}`, [
    [`${a}/${b} = ${a}/${n}`, `The bottom dot is ${t} parts from 0, not ${a}.`],
    [`${a}/${b} = ${t + 1}/${n}`, "Count the parts of the bottom line again."],
    [`${a}/${b} = ${t}/${b}`, `The bottom line is cut into ${n} parts in each whole.`],
    [`${a}/${n} = ${t}/${b}`, "The tops and bottoms are mixed up."],
  ], `The top dot is ${a} of ${b} parts and the bottom dot is ${t} of ${n} parts, at the same place.`, { pic: FLS([{ n: b, to: 1, dot: a }, { n, to: 1, dot: t }]) });
};
/** "The dot on the top line is at 2/3. Which two fractions on the other lines are equal to 2/3?" */
const niThree: Gen = (rnd, level) => {
  const b = int(rnd, 2, 4), [m1, m2] = b === 4 ? [2, 3] : pick(rnd, [[2, 3], [2, 4], [3, 4]]), a = int(rnd, 1, b - 1);
  const [n1, n2, t1, t2] = [b * m1, b * m2, a * m1, a * m2], R = `${t1}/${n1} and ${t2}/${n2}`;
  return tq(level, `The dot on the top line is at ${a}/${b}. Which two fractions on the other lines are equal to ${a}/${b}?`, R, [
    [`${a}/${n1} and ${a}/${n2}`, "The top numbers must count each line's parts up to the place under the dot."],
    [`${t1}/${n1} and ${t1}/${n2}`, "On the bottom line, count its own parts."],
    [`${t1 + 1}/${n1} and ${t2 + 1}/${n2}`, "Both are one part past the dot."],
    [`${t1}/${n2} and ${t2}/${n1}`, "Each top number goes with its own line."],
  ], `Under ${a}/${b}: ${t1} of ${n1} parts on the middle line and ${t2} of ${n2} parts on the bottom line, so ${a}/${b} = ${R.replace(" and ", " = ")}.`, { pic: FLS([{ n: b, to: 1, dot: a }, { n: n1, to: 1 }, { n: n2, to: 1 }]) });
};
/** "Use the number lines. Which fraction is equal to 2/3?" */
const niYes: Gen = (rnd, level) => {
  const b = int(rnd, 2, 3), [m1, m2] = b === 3 ? [2, 4] : pick(rnd, [[2, 4], [3, 6], [2, 6]]), to = rnd() < 0.5 ? 2 : 1, a = to === 2 ? int(rnd, b + 1, 2 * b - 1) : int(rnd, 1, b - 1);
  const [m, o] = shuffled(rnd, [m1, m2]), w = `${a * m}/${b * m} is right under the dot at ${a}/${b}.`;
  return tq(level, `Use the number lines. Which fraction is equal to ${a}/${b}?`, `${a * m}/${b * m}`, shuffled(rnd, [[`${a * m + 1}/${b * m}`, `That is one part to the right of the dot.`], [`${a * m - 1}/${b * m}`, `That is one part to the left of the dot.`], [`${a * o + 1}/${b * o}`, `That is one part to the right of the dot.`], [`${a * o - 1}/${b * o}`, `That is one part to the left of the dot.`]].filter(([x]) => !x.startsWith("0/")) as TCand[]), w, { pic: FLS([{ n: b, to, dot: a }, { n: b * m1, to }, { n: b * m2, to }]) });
};

// ---- 8-3: equal fractions by multiplying ----
/** "2/3 = ___/12. What is the missing numerator?" */
const mmTop = (bs: number[], rlo: number, rhi: number): Gen => (rnd, level) => {
  const b = pick(rnd, bs), r = int(rnd, rlo, rhi), a = int(rnd, 1, b - 1), d = b * r, k = a * r, how = `${b} × ${r} = ${d}, so multiply the top by ${r} too: ${a} × ${r} = ${k}.`;
  return nq(level, `${a}/${b} = ___/${d}. What is the missing numerator?`, k, [
    [a + d - b, `Adding ${d - b} to the top does not keep the fraction equal.`], [r, `${r} is the number you multiply by, not the numerator.`], [d - k, `That is how many ${d}ths are missing to make 1.`],
  ], how);
};
/** "3/10 = ___/100. What is the missing numerator?" */
const mm100: Gen = (rnd, level) => {
  const b = pick(rnd, [2, 4, 5, 10, 10, 20, 25]), a = int(rnd, 1, b - 1), r = 100 / b, k = a * r, how = `${b} × ${r} = 100, so multiply the top by ${r} too: ${a} × ${r} = ${k}.`;
  return nq(level, `${a}/${b} = ___/100. What is the missing numerator?`, k, [
    [a + 100 - b, `Adding ${100 - b} to the top does not keep the fraction equal.`], [r, `${r} is the number you multiply by.`], [100 - k, "That is how many hundredths are missing to make 1."],
  ], how);
};
/** "3/4 = 15/___. What is the missing denominator?" */
const mmBot = (bs: number[], rlo: number, rhi: number): Gen => (rnd, level) => {
  const b = pick(rnd, bs), r = int(rnd, rlo, rhi), a = int(rnd, 1, b - 1), d = b * r, k = a * r, how = `${a} × ${r} = ${k}, so multiply the bottom by ${r} too: ${b} × ${r} = ${d}.`;
  return nq(level, `${a}/${b} = ${k}/___. What is the missing denominator?`, d, [
    [b + k - a, `Adding ${k - a} to the bottom does not keep the fraction equal.`], [b * k, `That multiplies ${b} by ${k}; multiply by ${r}, as the top was.`], [r, `${r} is the number you multiply by.`],
  ], how);
};
/** "2/3 = ___/9 = 8/___. What numbers go in the blanks, in order?" */
const mmTwo: Gen = (rnd, level) => re(() => {
  const b = pick(rnd, [3, 4, 5, 6, 8]), a = int(rnd, 1, b - 1), [r1, r2] = shuffled(rnd, [2, 3, 4, 5, 6]).slice(0, 2), x = a * r1, y = b * r2, ans = `${x} and ${y}`;
  const w = `${b} × ${r1} = ${b * r1}, so the top is ${a} × ${r1} = ${x}; ${a} × ${r2} = ${a * r2}, so the bottom is ${b} × ${r2} = ${y}.`;
  return tq(level, `${a}/${b} = ___/${b * r1} = ${a * r2}/___. What numbers go in the blanks, in order?`, ans, [
    [`${y} and ${x}`, "In order: the first blank is a top number."], [`${a + b * r1 - b} and ${b + a * r2 - a}`, "Adding the same number to the top and the bottom does not keep a fraction equal."],
    [`${x} and ${b * r1}`, `The second blank goes with ${a * r2}: multiply ${b} by ${r2}.`], [`${a * r2} and ${b * r1}`, "Each blank uses its own multiplier."],
  ], w);
});

/** The pattern p/q, 2p/2q, 3p/3q, ... */
const base = (rnd: Rnd): Fr => re(() => { const q = pick(rnd, [2, 3, 4, 5, 6, 8, 10]), p = int(rnd, 1, q - 1); return gcd(p, q) === 1 ? [p, q] : undefined; });
const T = (x: Fr, k: number) => `${k * x[0]}/${k * x[1]}`;
const firsts = (x: Fr, n: number) => range(1, n).map((k) => T(x, k)).join(", ");
const patWhy = (x: Fr, k: number) => `Each fraction is ${S(x)} with the top and the bottom multiplied by 1, 2, 3 and so on; the ${ORD(k)} is multiplied by ${k}: ${T(x, k)}.`;
/** "The fractions 1/3, 2/6, 3/9, 4/12 are equal. What fraction comes next in the pattern?" */
const ptNext: Gen = (rnd, level) => {
  const x = base(rnd), [p, q] = x;
  return tq(level, `The fractions ${firsts(x, 4)} are equal. What fraction comes next in the pattern?`, T(x, 5), [
    [`${4 * p + 1}/${4 * q + 1}`, "Adding 1 to the top and the bottom does not keep a fraction equal."],
    [`${5 * p}/${4 * q}`, "The bottom number grows too."], [`${4 * p}/${5 * q}`, "The top number grows too."],
  ], patWhy(x, 5));
};
/** "What fraction goes in the blank? 2/5, 4/10, ___, 8/20, 10/25" */
const ptMiss: Gen = (rnd, level) => {
  const x = base(rnd), [p, q] = x;
  return tq(level, `What fraction goes in the blank? ${T(x, 1)}, ${T(x, 2)}, ___, ${T(x, 4)}, ${T(x, 5)}`, T(x, 3), [
    [`${2 * p + 1}/${2 * q + 1}`, "Adding 1 to the top and the bottom does not keep a fraction equal."],
    [`${3 * p}/${2 * q}`, "The bottom number grows too."], [`${2 * p}/${3 * q}`, "The top number grows too."],
  ], patWhy(x, 3));
};
/** "The pattern 3/4, 6/8, 9/12, ... goes on. What is the 7th fraction?" */
const ptNth: Gen = (rnd, level) => {
  const x = base(rnd), [p, q] = x, k = int(rnd, 6, 10);
  return tq(level, `The pattern ${firsts(x, 3)}, ... goes on. What is the ${ORD(k)} fraction?`, T(x, k), [
    [`${p + k - 1}/${q + k - 1}`, "The pattern does not add 1 each time; it multiplies."],
    [`${(k + 1) * p}/${k * q}`, `The top is multiplied by ${k + 1}, but the bottom by ${k}.`], [`${(k - 1) * p}/${k * q}`, `The top is multiplied by ${k - 1}, but the bottom by ${k}.`],
  ], patWhy(x, k));
};
/** "In the pattern 2/3, 4/6, 6/9, ..., which fraction has 24 as its bottom number?" */
const ptBot: Gen = (rnd, level) => {
  const x = base(rnd), [p, q] = x, k = int(rnd, 5, 12);
  return tq(level, `In the pattern ${firsts(x, 3)}, ..., which fraction has ${k * q} as its bottom number?`, T(x, k), [
    [`${k * q - q + p}/${k * q}`, `Keeping the top ${q - p} less than the bottom does not keep a fraction equal.`],
    [`${p}/${k * q}`, `The bottom was multiplied by ${k}: multiply the top by ${k} too.`], [`${k * p + 1}/${k * q}`, "That top number is one too many."], [`${(k - 1) * p}/${k * q}`, `${k * q} ÷ ${q} = ${k}: multiply the top by ${k}.`],
  ], `${k * q} ÷ ${q} = ${k}. ${patWhy(x, k)}`);
};
/** "Which fraction is in the pattern 3/5, 6/10, 9/15, ...?" */
const ptIn: Gen = (rnd, level) => {
  const x = base(rnd), [p, q] = x, [k, m, n, o] = shuffled(rnd, range(6, 12)), w = `${T(x, k)} is ${S(x)} with the top and the bottom multiplied by ${k}.`;
  return tq(level, `Which fraction is in the pattern ${firsts(x, 3)}, ...?`, T(x, k), shuffled(rnd, [[`${m * p + 1}/${m * q}`, `The top is one too many.`], [`${n * p}/${n * q + q}`, `The top is multiplied by ${n}, but the bottom by ${n + 1}.`], [`${o * p}/${o * q + 1}`, `The bottom is one too many.`], [`${p + k}/${q + k}`, `The pattern multiplies; it does not add.`]] as TCand[]), w);
};
/** "In the pattern 3/8, 6/16, 9/24, ..., which fraction has 27 as its top number?" */
const ptTop: Gen = (rnd, level) => {
  const x = base(rnd), [p, q] = x, k = int(rnd, 8, 15);
  return tq(level, `In the pattern ${firsts(x, 3)}, ..., which fraction has ${k * p} as its top number?`, T(x, k), [
    [`${k * p}/${k * p + q - p}`, `Keeping the bottom ${q - p} more than the top does not keep a fraction equal.`],
    [`${k * p}/${q}`, `The top was multiplied by ${k}: multiply the bottom by ${k} too.`], [`${k * p}/${(k + 1) * q}`, "That bottom number belongs to the next fraction."], [`${k * p}/${k * q + 1}`, "That bottom number is one too many."],
  ], `${k * p} ÷ ${p} = ${k}. ${patWhy(x, k)}`);
};

// ---- 8-4: equal fractions by dividing ----
/** c/d times g: a fraction P/Q whose top and bottom divide by g. */
const byG = (rnd: Rnd, gs: number[], dmax: number, Qmax: number) => re((): number[] | undefined => {
  const g = pick(rnd, gs), d = int(rnd, 2, dmax), c = int(rnd, 1, d - 1);
  return d * g <= Qmax ? [c, d, g, c * g, d * g] : undefined;
});
/** "Divide the top and the bottom of 12/18 by 6. Which fraction do you get?" */
const dvBy: Gen = (rnd, level) => re(() => {
  const [c, d, g, P, Q2] = byG(rnd, [2, 3, 4, 5, 6], 8, 48);
  if (P - g <= 0) return undefined;
  return tq(level, `Divide the top and the bottom of ${P}/${Q2} by ${g}. Which fraction do you get?`, `${c}/${d}`, [
    [`${c}/${Q2}`, "Divide the bottom too."], [`${P}/${d}`, "Divide the top too."], [`${P - g}/${Q2 - g}`, `That takes ${g} away; divide by ${g} instead.`], [`${d}/${c}`, "The top and the bottom are turned around."],
  ], `${P} ÷ ${g} = ${c} and ${Q2} ÷ ${g} = ${d}, so ${P}/${Q2} = ${c}/${d}.`);
});
/** "Which fraction is equal to 15/20?" */
const dvEq: Gen = (rnd, level) => re(() => {
  const [c, d, g, P, Q2] = byG(rnd, [2, 3, 4, 5], 6, 40), k = int(rnd, 1, P - 1);
  if (same([P - k, Q2 - k], [c, d])) return undefined;
  return tq(level, `Which fraction is equal to ${P}/${Q2}?`, `${c}/${d}`, [
    [`${P - k}/${Q2 - k}`, `Taking ${k} from the top and the bottom does not keep a fraction equal.`], [`${c}/${Q2}`, "Divide the bottom too."], [`${c + 1}/${d + 1}`, "Adding 1 to the top and the bottom does not keep a fraction equal."], [`${P}/${d}`, "Divide the top too."],
  ], `${P} and ${Q2} both divide by ${g}: ${P} ÷ ${g} = ${c} and ${Q2} ÷ ${g} = ${d}.`);
});
/** "24/30 = 4/___. What is the missing denominator?" (or the numerator) */
const dvMiss: Gen = (rnd, level) => {
  const [c, d, g, P, Q2] = byG(rnd, [3, 4, 5, 6, 7, 8, 9], 9, 100), how = `${P} ÷ ${g} = ${c} and ${Q2} ÷ ${g} = ${d}: divide the top and the bottom by the same number.`;
  if (rnd() < 0.5) return nq(level, `${P}/${Q2} = ${c}/___. What is the missing denominator?`, d, [[Q2 - (P - c), `Taking ${P - c} from the bottom does not keep the fraction equal.`], [g, `${g} is the number you divide by.`], [Q2 - g, `That takes ${g} away; divide instead.`]], how);
  return nq(level, `${P}/${Q2} = ___/${d}. What is the missing numerator?`, c, [[P - (Q2 - d), `Taking ${Q2 - d} from the top does not keep the fraction equal.`], [g, `${g} is the number you divide by.`], [P - g, `That takes ${g} away; divide instead.`]], how);
};
/** "By which number can you divide both the top and the bottom of 18/24?" */
const dvCommon: Gen = (rnd, level) => re(() => {
  const [, , g, P, Q2] = byG(rnd, [2, 3, 4, 5, 6, 7], 9, 60), divs = (n: number) => range(2, 12).filter((x) => n % x === 0);
  const com = divs(P).filter((x) => Q2 % x === 0), onlyP = divs(P).filter((x) => Q2 % x), onlyQ = divs(Q2).filter((x) => P % x), none = range(2, 12).filter((x) => P % x && Q2 % x);
  if (!onlyP.length || !onlyQ.length || !none.length || !com.includes(g)) return undefined;
  const ans = pick(rnd, com), [x, y, z] = [pick(rnd, onlyP), pick(rnd, onlyQ), pick(rnd, none)];
  return nq(level, `By which number can you divide both the top and the bottom of ${P}/${Q2}?`, ans, [
    [x, `${P} ÷ ${x} = ${P / x}, but ${Q2} ÷ ${x} has a remainder.`], [y, `${Q2} ÷ ${y} = ${Q2 / y}, but ${P} ÷ ${y} has a remainder.`], [z, `Neither ${P} nor ${Q2} divides by ${z} with no remainder.`],
  ], `${P} ÷ ${ans} = ${P / ans} and ${Q2} ÷ ${ans} = ${Q2 / ans}: ${ans} is a factor of both, so ${P}/${Q2} = ${P / ans}/${Q2 / ans}.`);
});
/** "Which fraction equal to 24/36 has the smallest top and bottom numbers?" */
const dvLeast: Gen = (rnd, level) => re(() => {
  const x = base(rnd), m = pick(rnd, [4, 6, 8, 9, 10, 12]), P = x[0] * m, Q2 = x[1] * m;
  if (Q2 > 100) return undefined;
  return tq(level, `Which fraction equal to ${P}/${Q2} has the smallest top and bottom numbers?`, S(x), shuffled(rnd, [[`${x[0] + 1}/${x[1] + 1}`, `It is not equal to ${P}/${Q2}.`], [`${x[0]}/${Q2}`, "Divide the bottom too."], [`${x[0]}/${x[1] + 1}`, `The bottom must be ${Q2} ÷ ${m} = ${x[1]}.`], [`${P - m}/${Q2 - m}`, `Taking ${m} away from the top and the bottom does not keep a fraction equal: divide.`]].filter(([o]) => !o.startsWith("0/")) as TCand[]),
    `${m} is the greatest number that divides both ${P} and ${Q2}: ${P} ÷ ${m} = ${x[0]} and ${Q2} ÷ ${m} = ${x[1]}, and only 1 divides both ${x[0]} and ${x[1]}.`);
});
/** "Which fraction is equal to 60/100?" */
const dvYes: Gen = (rnd, level) => re(() => {
  const x = base(rnd), m = pick(rnd, [6, 8, 10, 12, 20]), P = x[0] * m, Q2 = x[1] * m, ds = shuffled(rnd, range(2, m).filter((d) => m % d === 0));
  if (Q2 > 100 || ds.length < 3) return undefined;
  const [d, e, g] = ds, w = `Dividing the top and the bottom by ${d} gives ${P / d}/${Q2 / d}.`;
  return tq(level, `Which fraction is equal to ${P}/${Q2}?`, `${P / d}/${Q2 / d}`, shuffled(rnd, [[`${P / e + 1}/${Q2 / e}`, `Dividing by ${e} gives ${P / e}/${Q2 / e}: this top number is one too many.`], [`${P / g}/${Q2 / g + 1}`, `Dividing by ${g} gives ${P / g}/${Q2 / g}: this bottom number is one too many.`], [`${P / d}/${Q2}`, `Divide the bottom by ${d} too.`]] as TCand[]), w);
});

// ---- 8-4 also: multiples in a Venn diagram ----
type Where = VennItem["where"];
const placeOf = (x: number, a: number, b: number): Where => (x % a === 0 && x % b === 0 ? "B" : x % a === 0 ? "L" : x % b === 0 ? "R" : "O");
/** Short answers (14 letters at most), so they stand in two columns and the diagram stays large on a phone. */
const PLACE = (a: number, b: number): Record<Where, string> => ({ L: `Ring of ${a} only`, R: `Ring of ${b} only`, B: "Both rings", O: "Outside" });
const desc = (a: number, b: number, w: Where) => ({ L: `a multiple of ${a} but not of ${b}`, R: `a multiple of ${b} but not of ${a}`, B: `a multiple of both ${a} and ${b}`, O: `a multiple of neither ${a} nor ${b}` })[w];
const facts = (x: number, a: number, b: number) => [a, b].map((d) => (x % d ? `${x} ÷ ${d} has a remainder` : `${x} ÷ ${d} = ${x / d}`)).join(", and ");
const lcm = (a: number, b: number) => (a * b) / gcd(a, b);
const ringsOf = (rnd: Rnd) => re((): number[] | undefined => { const a = int(rnd, 2, 8), b = int(rnd, a + 1, 9); return b % a && lcm(a, b) <= 40 ? [a, b] : undefined; });
/** n numbers up to `hi` in each place, none in `not`. */
const numsIn = (rnd: Rnd, a: number, b: number, w: Where, n: number, lo: number, hi: number, not: number[]) => shuffled(rnd, range(lo, hi).filter((x) => placeOf(x, a, b) === w && !not.includes(x))).slice(0, n);
/** The diagram: 2 numbers in each ring alone, 1 in the middle and 2 outside, none of `not`. */
const diagram = (rnd: Rnd, a: number, b: number, not: number[], midLo = 1): VennItem[] => {
  const used = [...not], out: VennItem[] = [];
  for (const [w, k, lo] of [["L", 2, 1], ["B", 1, midLo], ["R", 2, 1], ["O", 2, 1]] as [Where, number, number][]) for (const x of numsIn(rnd, a, b, w, k, lo, 60, used)) { used.push(x); out.push({ n: x, c: 0, where: w }); }
  return out;
};
const VP = (a: number, b: number, items: VennItem[]): CountPic => ({ kind: "venn2", left: `Multiples of ${a}`, right: `Multiples of ${b}`, items });
/** "Where does 24 go in the Venn diagram?" */
const vnWhere: Gen = (rnd, level) => {
  const [a, b] = ringsOf(rnd), w = pick(rnd, ["L", "R", "B", "O"] as Where[]), x = numsIn(rnd, a, b, w, 1, 10, 60, [])[0], P = PLACE(a, b);
  return tq(level, `Where does ${x} go in the Venn diagram?`, P[w], (["L", "R", "B", "O"] as Where[]).filter((v) => v !== w).map((v): TCand => [P[v], `That place is for ${desc(a, b, v)}.`]),
    `${facts(x, a, b)}: ${x} is ${desc(a, b, w)}.`, { pic: VP(a, b, diagram(rnd, a, b, [x])) });
};
/** "Which number goes where the two rings cross?" */
const vnMiddle: Gen = (rnd, level) => {
  const [a, b] = ringsOf(rnd), [m] = numsIn(rnd, a, b, "B", 1, 1, 80, []), not = [m];
  const o = (["L", "R", "O"] as Where[]).map((w) => { const [x] = numsIn(rnd, a, b, w, 1, 10, 80, not); not.push(x); return x; });
  return nq(level, "Which number goes where the two rings cross?", m, o.map((x): Cand => [x, `${facts(x, a, b)}: ${x} is ${desc(a, b, placeOf(x, a, b))}.`]),
    `${facts(m, a, b)}: ${m} is a multiple of both, so it goes where the rings cross.`, { pic: VP(a, b, diagram(rnd, a, b, not)) });
};
/** "One number is in the wrong place. Which one?" */
const vnWrong: Gen = (rnd, level) => re(() => {
  const [a, b] = ringsOf(rnd), items = diagram(rnd, a, b, [], 1), i = int(rnd, 0, items.length - 1), from = items[i].where, to = pick(rnd, (["L", "R", "B", "O"] as Where[]).filter((w) => w !== from));
  if (items.filter((x) => x.where === to).length >= (to === "B" || to === "O" ? 2 : 3)) return undefined;
  const x = items[i].n!, moved = items.map((it, j) => (j === i ? { ...it, where: to } : it)), others = shuffled(rnd, items.filter((_, j) => j !== i)).slice(0, 3);
  return nq(level, "One number is in the wrong place. Which one?", x, others.map((it): Cand => [it.n!, `${it.n} is in the right place: it is ${desc(a, b, it.where)}.`]),
    `${facts(x, a, b)}: ${x} is ${desc(a, b, from)}, so it belongs ${{ L: `in the ring of ${a} only`, R: `in the ring of ${b} only`, B: "where the rings cross", O: "outside both rings" }[from]}.`, { pic: VP(a, b, moved) });
});
/** "How many numbers from 1 to 60 go where the two rings cross?" */
const vnCount: Gen = (rnd, level) => re(() => {
  const [a, b] = ringsOf(rnd), L = lcm(a, b), M = int(rnd, 40, 100), n = Math.floor(M / L);
  if (n < 2) return undefined;
  return nq(level, `How many numbers from 1 to ${M} go where the two rings cross?`, n, [
    [Math.floor(M / a), `That counts all the multiples of ${a}.`], [Math.floor(M / b), `That counts all the multiples of ${b}.`], [Math.floor(M / (a * b)), `${a} × ${b} = ${a * b} is a multiple of both, but not the least: ${L} is.`],
  ], `The numbers in both rings are the multiples of ${L}, the least number that ${a} and ${b} both divide: ${L} × ${n} = ${L * n} is the last one up to ${M}.`, { pic: VP(a, b, diagram(rnd, a, b, [])) });
});
/** "Which number goes in the ring for multiples of 6 only?" (numbers 50 to 100) */
const vnOnly: Gen = (rnd, level) => {
  const [a, b] = ringsOf(rnd), w = pick(rnd, ["L", "R"] as Where[]), d = w === "L" ? a : b, not: number[] = [];
  const pk = (v: Where) => { const [x] = numsIn(rnd, a, b, v, 1, 50, 100, not); not.push(x); return x; };
  const ans = pk(w), o = (["L", "R", "B", "O"] as Where[]).filter((v) => v !== w).map(pk);
  return nq(level, `Which number goes in the ring for multiples of ${d} only?`, ans, o.map((x): Cand => [x, `${facts(x, a, b)}: ${x} is ${desc(a, b, placeOf(x, a, b))}.`]),
    `${facts(ans, a, b)}: ${ans} is ${desc(a, b, w)}.`, { pic: VP(a, b, diagram(rnd, a, b, not)) });
};
/** "What is the least number that goes where the two rings cross?" */
const vnLeast: Gen = (rnd, level) => {
  const [a, b] = ringsOf(rnd), L = lcm(a, b);
  return nq(level, "What is the least number that goes where the two rings cross?", L, [
    [a * b, `${a} × ${b} = ${a * b} is a multiple of both, but not the least.`], [b, `${b} is not a multiple of ${a}.`], [2 * L, `${2 * L} is in both rings, but ${L} is less.`], [a + b, `${a} + ${b} is a sum, not a multiple.`],
  ], `Count by ${b}s until a number divides by ${a}: ${range(1, L / b).map((k) => k * b).join(", ")}. ${L} ÷ ${a} = ${L / a}.`, { pic: VP(a, b, diagram(rnd, a, b, range(1, L), 2 * L)) });
};

// ---- 8-5: benchmarks ----
/** "Which fraction is greater than 1/2?" (or less) */
/** Grade 3 asks this with bottom numbers 2 to 8; Grade 4 uses the bottom numbers it adds: fifths, tenths, twelfths. */
const G4B = [5, 10, 12];
const bmSide = (more: boolean): Gen => (rnd, level) => re(() => {
  const ans = fr(rnd, G4B, (x) => (more ? 2 * x[0] > x[1] : 2 * x[0] < x[1])), bad: Fr[] = [];
  const eq = fr(rnd, [10, 12], (x) => 2 * x[0] === x[1]);
  while (bad.length < 2) { const x = fr(rnd, G4B, (y) => (more ? 2 * y[0] < y[1] : 2 * y[0] > y[1])); if (!bad.some((y) => S(y) === S(x))) bad.push(x); }
  return tq(level, `Which fraction is ${more ? "greater" : "less"} than 1/2?`, S(ans), [[S(eq), `${vsHalf(eq)}.`], ...bad.map((x): TCand => [S(x), `${vsHalf(x)}.`])], `${vsHalf(ans)}.`);
});
/** Four fractions with different distances to m; the closest first. */
const closest = (rnd: Rnd, bs: number[], m: Fr, to = 1) => re(() => {
  const xs: Fr[] = [];
  for (let i = 0; i < 12 && xs.length < 4; i++) { const x = fr(rnd, bs, (y) => !same(y, m), to); if (!xs.some((y) => same(y, x) || same(dif(y, m), dif(x, m)))) xs.push(x); }
  if (xs.length < 4) return undefined;
  return xs.sort((p, q) => cv(dif(p, m), dif(q, m)));
});
/** "Which fraction is closest to 1?" */
const bmNear1: Gen = (rnd, level) => {
  const xs = closest(rnd, DB, [1, 1]), g = (x: Fr) => S(dif(x, [1, 1]));
  return tq(level, "Which fraction is closest to 1?", S(xs[0]), xs.slice(1).map((x): TCand => [S(x), `${S(x)} is ${g(x)} away from 1, farther than ${S(xs[0])}.`]),
    `${S(xs[0])} is only ${g(xs[0])} away from 1: the smaller the missing piece, the closer to 1.`);
};
/** "Which fraction is closest to 1/2?" */
const bmNearHalf: Gen = (rnd, level) => {
  const xs = closest(rnd, DB, [1, 2]), g = (x: Fr) => S(dif(x, [1, 2]));
  return tq(level, "Which fraction is closest to 1/2?", S(xs[0]), xs.slice(1).map((x): TCand => [S(x), `${S(x)} is ${g(x)} away from 1/2, farther than ${S(xs[0])}.`]),
    `${S(xs[0])} is only ${g(xs[0])} away from 1/2.`);
};
/** "Which benchmark is 9/10 closest to: 0, 1/2, 1 or 1 1/2?" */
const BM: [string, Fr][] = [["0", [0, 1]], ["1/2", [1, 2]], ["1", [1, 1]], ["1 1/2", [3, 2]]];
const bmBench: Gen = (rnd, level) => re(() => {
  const x = fr(rnd, DB, (y) => y[0] !== y[1], 2), ds = BM.map(([t, m]): [string, Fr] => [t, dif(x, m)]).sort((p, q) => cv(p[1], q[1]));
  if (same(ds[0][1], ds[1][1]) || ds[0][1][0] === 0) return undefined;
  return tq(level, `Which benchmark is ${S(x)} closest to: 0, 1/2, 1 or 1 1/2?`, ds[0][0], ds.slice(1).map(([t, d]): TCand => [t, `${S(x)} is ${S(d)} away from ${t}, farther than from ${ds[0][0]}.`]),
    `${S(x)} is only ${S(ds[0][1])} away from ${ds[0][0]}.`);
});
/** "Which two fractions are both between 1/2 and 1?" */
const bmTwo: Gen = (rnd, level) => re(() => {
  const inn = (y: Fr) => 2 * y[0] > y[1], i1 = fr(rnd, DB, inn), i2 = fr(rnd, DB, (y) => inn(y) && !same(y, i1)), lo = fr(rnd, DB, (y) => 2 * y[0] < y[1]);
  const eq = fr(rnd, [6, 8, 10, 12], (y) => 2 * y[0] === y[1]), b = pick(rnd, DB), over: Fr = [b + int(rnd, 1, b - 1), b];
  if (new Set([i1, i2, lo, eq, over].map(S)).size < 5) return undefined;
  return tq(level, "Which two fractions are both between 1/2 and 1?", `${S(i1)} and ${S(i2)}`, [
    [`${S(i1)} and ${S(lo)}`, `${vsHalf(lo)}.`], [`${S(eq)} and ${S(i2)}`, `${S(eq)} is equal to 1/2, not between.`], [`${S(i2)} and ${S(over)}`, `${S(over)} is greater than 1: its top number is more than its bottom number.`],
  ], `${vsHalf(i1)}, and ${vsHalf(i2)}; both tops are less than their bottoms, so both are less than 1.`);
});

/** "Use 1/2 to compare 3/8 and 7/10. Which comparison is true?" */
const bcHalf: Gen = (rnd, level) => re(() => {
  const lo = fr(rnd, DB, (y) => 2 * y[0] < y[1]), hi = fr(rnd, DB, (y) => 2 * y[0] > y[1]);
  if (lo[1] === hi[1] || lo[0] === hi[0] || (lo[1] % hi[1] && hi[1] % lo[1]) === 0) return undefined;
  const [x, y] = shuffled(rnd, [lo, hi]);
  return cmpQ(level, `Use 1/2 to compare ${S(x)} and ${S(y)}. Which comparison is true?`, x, y, `${vsHalf(lo)}, and ${vsHalf(hi)}, so ${S(lo)} < ${S(hi)}.`);
});
/** "Ana ate 2/3 of a pizza. Ben ate 3/8 of a pizza of the same size. Who ate more?" */
const bcWho: Gen = (rnd, level) => re(() => {
  const W = fr(rnd, [3, 4, 5], (y) => 2 * y[0] > y[1]), L = fr(rnd, [6, 8, 10, 12], (y) => 2 * y[0] < y[1] && y[0] > W[0] && y[1] > W[1]), [n1, n2] = shuffled(rnd, ["Ana", "Ben", "Mia", "Leo", "Sam", "Kai"]).slice(0, 2);
  const [x, y] = rnd() < 0.5 ? [W, L] : [L, W], wn = x === W ? n1 : n2, ln = x === W ? n2 : n1;
  return tq(level, `${n1} ate ${S(x)} of a pizza. ${n2} ate ${S(y)} of a pizza of the same size. Who ate more?`, `${wn}: ${S(W)} is more than 1/2 and ${S(L)} is less`, [
    [`${ln}: ${S(L)} is more than 1/2 and ${S(W)} is less`, `${vsHalf(L)}.`], [`${ln}: ${L[1]} is more than ${W[1]}`, "A greater bottom number means smaller parts, not more pizza."],
    [`They ate the same: both are near 1/2`, "One is more than 1/2 and the other is less, so they are not the same."],
  ], `${vsHalf(W)}, and ${vsHalf(L)}.`);
});
/** "Use 1 to compare 7/8 and 9/10." (each one part short of 1) */
const bcOne: Gen = (rnd, level) => re(() => {
  const [b, d] = shuffled(rnd, DB).slice(0, 2), x: Fr = [b - 1, b], y: Fr = [d - 1, d], [s, l] = b < d ? [x, y] : [y, x];
  return cmpQ(level, `Use 1 to compare ${S(x)} and ${S(y)}. Which comparison is true?`, x, y, `${S(x)} is 1/${b} away from 1 and ${S(y)} is 1/${d} away. ${S(s)} misses the bigger piece, so ${S(s)} < ${S(l)}.`);
});
/** "Use 1 to compare 5/4 and 9/10." (one past 1, one less than 1) */
const bcOver: Gen = (rnd, level) => re(() => {
  const b = pick(rnd, DB), over: Fr = [b + int(rnd, 1, b - 1), b], under = fr(rnd, DB.filter((d) => d !== b), () => true), [x, y] = shuffled(rnd, [over, under]);
  return cmpQ(level, `Use 1 to compare ${S(x)} and ${S(y)}. Which comparison is true?`, x, y, `${S(over)} is greater than 1: its top number is more than its bottom number. ${S(under)} is less than 1. So ${S(under)} < ${S(over)}.`);
});
/** "Use 1/2 and 1 to order 5/4, 3/10 and 4/6. Which list goes from least to greatest?" */
const bcOrder: Gen = (rnd, level) => re(() => {
  const lo = fr(rnd, DB, (y) => 2 * y[0] < y[1]), mid = fr(rnd, DB, (y) => 2 * y[0] > y[1]), b = pick(rnd, DB), hi: Fr = [b + int(rnd, 1, b - 1), b];
  if (new Set([lo[1], mid[1], hi[1]]).size < 3) return undefined;
  const xs = shuffled(rnd, [lo, mid, hi]);
  return orderQ(level, `Use 1/2 and 1 to order ${S(xs[0])}, ${S(xs[1])} and ${S(xs[2])}. Which list goes from least to greatest?`, xs, true, `${S(lo)} is less than 1/2; ${S(mid)} is between 1/2 and 1; ${S(hi)} is greater than 1. So ${S(lo)} < ${S(mid)} < ${S(hi)}.`);
});
/** "Which fraction is between 2/5 and 7/8?" */
const bcBetween: Gen = (rnd, level) => re(() => {
  const X = fr(rnd, DB, (y) => 2 * y[0] < y[1]), Y = fr(rnd, DB, (y) => 2 * y[0] > y[1]), inn = fro(rnd, DB, (y) => cv(y, X) > 0 && cv(y, Y) < 0 && y[1] !== X[1] && y[1] !== Y[1]);
  const lows = shuffled(rnd, frAll(DB, (y) => cv(y, X) < 0)), highs = shuffled(rnd, frAll(DB, (y) => cv(y, Y) > 0));
  const o = [lows[0], highs[0], ...lows.slice(1), ...highs.slice(1)].filter((y) => y).filter((y, i, l) => l.findIndex((z) => same(z, y)) === i).slice(0, 3);
  if (!inn || o.length < 3) return undefined;
  return tq(level, `Which fraction is between ${S(X)} and ${S(Y)}?`, S(inn), o.map((y): TCand => [S(y), cv(y, X) < 0 ? `${S(y)} is less than ${S(X)}.` : `${S(y)} is greater than ${S(Y)}.`]),
    `${vsHalf(X)} and ${vsHalf(Y)}. ${S(inn)} is greater than ${S(X)} and less than ${S(Y)}.`);
});

/** "Which top number makes ___/8 > 1/2 true?" (or < 1/2) */
const bnSide = (more: boolean): Gen => (rnd, level) => {
  const b = pick(rnd, [6, 8, 9, 10, 12]), h = b / 2, ok = (t: number) => (more ? t > h : t < h), ans = pick(rnd, range(1, b - 1).filter(ok));
  const bad = shuffled(rnd, range(1, b - 1).filter((t) => !ok(t))).slice(0, 3), sign = more ? ">" : "<";
  return nq(level, `Which top number makes ___/${b} ${sign} 1/2 true?`, ans, bad.map((t): Cand => [t, `For ${t}/${b}, ${half([t, b])}, so ${t}/${b} is not ${more ? "greater" : "less"} than 1/2.`]),
    `Half of ${b} is ${h % 1 ? `${Math.floor(h)} 1/2` : h}. For ${ans}/${b}, ${half([ans, b])}, so ${ans}/${b} ${sign} 1/2.`);
};
/** "What is the greatest top number that makes ___/9 < 1/2 true?" (or the least for > 1/2) */
const bnEdge = (more: boolean): Gen => (rnd, level) => {
  const b = pick(rnd, [9, 10, 12, 14, 15, 16, 20]), ans = more ? Math.floor(b / 2) + 1 : Math.ceil(b / 2) - 1, sign = more ? ">" : "<";
  return nq(level, `What is the ${more ? "least" : "greatest"} top number that makes ___/${b} ${sign} 1/2 true?`, ans, [
    ...(b % 2 ? [] : [[b / 2, `${b / 2}/${b} is equal to 1/2, not ${more ? "greater" : "less"}.`] as Cand]), [more ? ans + 1 : ans - 1, `${more ? ans : ans}/${b} also works, and it is ${more ? "less" : "greater"}.`], [more ? b - 1 : 1, `That works, but it is not the ${more ? "least" : "greatest"}.`],
  ], `Half of ${b} is ${b % 2 ? `${Math.floor(b / 2)} 1/2` : b / 2}. For ${ans}/${b}, ${half([ans, b])}; ${more ? ans - 1 : ans + 1}/${b} does not work.`);
};
/** "Which top number makes 1/2 < ___/10 < 1 true?" */
const bnBetween: Gen = (rnd, level) => {
  const b = pick(rnd, [10, 12, 15, 16, 20]), ans = int(rnd, Math.floor(b / 2) + 1, b - 1), lo = shuffled(rnd, range(1, Math.floor(b / 2))).slice(0, 2);
  return nq(level, `Which top number makes 1/2 < ___/${b} < 1 true?`, ans, [
    ...lo.map((t): Cand => [t, `For ${t}/${b}, ${half([t, b])}, so ${t}/${b} is not greater than 1/2.`]), [b, `${b}/${b} = 1, not less than 1.`], [b + 1, `${b + 1}/${b} is greater than 1.`],
  ], `For ${ans}/${b}, ${half([ans, b])}, so it is greater than 1/2; ${ans} is less than ${b}, so it is less than 1.`);
};
/** "How many whole numbers can go in the blank to make 1/2 < ___/12 < 1 true?" */
const bnHow: Gen = (rnd, level) => {
  const b = pick(rnd, [10, 11, 12, 13, 15, 16, 20]), lo = Math.floor(b / 2) + 1, n = b - lo;
  return nq(level, `How many whole numbers can go in the blank to make 1/2 < ___/${b} < 1 true?`, n, [
    [n + 1, b % 2 ? `${b} itself makes ${b}/${b} = 1, not less than 1.` : `${b / 2}/${b} = 1/2 is not greater than 1/2.`], [b - 1, "That counts every top number less than the bottom, even those not more than 1/2."], [lo - 1, "That counts the top numbers that are not more than 1/2."],
  ], `The top number must be more than half of ${b} and less than ${b}: ${lo} to ${b - 1}, that is ${n} numbers.`);
};

// ---- 8-6: compare and order ----
const two = (rnd: Rnd, bs: number[], to = 1, okP: (x: Fr, y: Fr) => boolean = () => true): [Fr, Fr] => re(() => {
  const x = fr(rnd, bs, () => true, to), y = fr(rnd, bs, (z) => z[1] !== x[1], to);
  return !same(x, y) && okP(x, y) ? [x, y] : undefined;
});
const lineCmp = (x: Fr, y: Fr) => `On lines of the same length, the fraction farther from 0 is greater: ${cv(x, y) > 0 ? `${S(x)} > ${S(y)}` : `${S(x)} < ${S(y)}`}.`;
/** "Point P is at 3/5 and point Q is at 7/10. Which comparison is true?" */
const gcTrue = (to: number, eqOK: boolean): Gen => (rnd, level) => {
  const [x, y] = eqOK ? re((): [Fr, Fr] | undefined => { const b = pick(rnd, [2, 3, 4, 5, 6]), r = pick(rnd, [2, 3].filter((k) => b * k <= 12)), xx = fr(rnd, [b], () => true, to), t = xx[0] * r + (rnd() < 0.5 ? 0 : pick(rnd, [1, -1])); return t > 0 && t % (b * r) ? [xx, [t, b * r]] : undefined; }) : two(rnd, DB, to, (p, q) => p[0] !== q[0] && (to === 1 || p[0] > p[1] || q[0] > q[1]));
  const [p, q] = rnd() < 0.5 ? [x, y] : [y, x];
  return cmpQ(level, `Point P is at ${S(p)} and point Q is at ${S(q)}. Which comparison is true?`, p, q, same(p, q) ? `P and Q are at the same place, so ${S(p)} = ${S(q)}.` : lineCmp(p, q), { pic: FLS([{ n: p[1], to, pts: [[p[0], "P"]] }, { n: q[1], to, pts: [[q[0], "Q"]] }]) });
};
/** Three different fractions with three different bottom numbers. */
const three = (rnd: Rnd, bs: number[], to = 1): Fr[] => re(() => {
  const xs = [fr(rnd, bs, () => true, to), fr(rnd, bs, () => true, to), fr(rnd, bs, () => true, to)];
  return xs.map(S).join(", ").length <= 14 && new Set(xs.map((x) => x[1])).size === 3 && !same(xs[0], xs[1]) && !same(xs[0], xs[2]) && !same(xs[1], xs[2]) ? xs : undefined;
});
/** "Points P, Q and R are at 2/3, 3/4 and 5/8. Which list goes from least to greatest?" */
const gcOrder = (to: number, up: boolean): Gen => (rnd, level) => {
  const xs = three(rnd, DB, to), labs = ["P", "Q", "R"];
  return orderQ(level, `Points P, Q and R are at ${S(xs[0])}, ${S(xs[1])} and ${S(xs[2])}. Which list goes from ${up ? "least to greatest" : "greatest to least"}?`, xs, up,
    `The farther a point is from 0, the greater its fraction: ${[...xs].sort((p, q) => (up ? cv(p, q) : cv(q, p))).map(S).join(up ? " < " : " > ")}.`, { pic: FLS(xs.map((x, i): FLp => ({ n: x[1], to, pts: [[x[0], labs[i]]] }))) });
};
/** "Point P is at 1/3 and point Q is at 5/6. Which fraction is between them?" */
const gcBetween: Gen = (rnd, level) => re(() => {
  const to = rnd() < 0.5 ? 2 : 1, [x, y] = two(rnd, DB, to), [lo, hi] = cv(x, y) < 0 ? [x, y] : [y, x];
  const pool: Fr[] = []; for (const d of [x[1], y[1]]) for (let t = 1; t < d * to; t++) if (t % d) pool.push([t, d]);
  const inn = shuffled(rnd, pool.filter((z) => cv(z, lo) > 0 && cv(z, hi) < 0)), out = shuffled(rnd, pool.filter((z) => cv(z, lo) < 0 || cv(z, hi) > 0)).filter((z, i, l) => l.findIndex((w) => same(w, z)) === i);
  if (!inn.length || out.length < 3) return undefined;
  return tq(level, `Point P is at ${S(x)} and point Q is at ${S(y)}. Which fraction is between them?`, S(inn[0]), out.slice(0, 3).map((z): TCand => [S(z), cv(z, lo) < 0 ? `${S(z)} is less than ${S(lo)}.` : `${S(z)} is greater than ${S(hi)}.`]),
    `${S(inn[0])} is greater than ${S(lo)} and less than ${S(hi)}.`, { pic: FLS([{ n: x[1], to, pts: [[x[0], "P"]] }, { n: y[1], to, pts: [[y[0], "Q"]] }]) });
});

const common = (x: Fr, y: Fr) => { const d = lcm(x[1], y[1]), l = [x, y].filter((z) => z[1] !== d); return `With ${d} as the bottom number: ${l.map((z) => `${S(z)} = ${(z[0] * d) / z[1]}/${d}`).join(" and ")}.`; };
/** "1/4 = 3/12; 5/12; 3/2 = 18/12" with the least common bottom number of all. */
const inD = (xs: Fr[]) => { const d = xs.reduce((m, x) => lcm(m, x[1]), 1); return (x: Fr) => (x[1] === d ? S(x) : `${S(x)} = ${(x[0] * d) / x[1]}/${d}`); };
/** "Compare 3/4 and 5/8. Which comparison is true?" (one bottom number a multiple of the other) */
const cfDen: Gen = (rnd, level) => re(() => {
  const b = int(rnd, 2, 6), r = pick(rnd, [2, 3]), d = b * r, x = fr(rnd, [b], () => true), y: Fr = [x[0] * r + pick(rnd, [1, -1, 2, -2]), d];
  if (y[0] <= 0 || y[0] >= d || d > 12) return undefined;
  const [p, q] = shuffled(rnd, [x, y]);
  return cmpQ(level, `Compare ${S(p)} and ${S(q)}. Which comparison is true?`, p, q, `${common(p, q)} ${cv(p, q) > 0 ? `${S(p)} > ${S(q)}` : `${S(p)} < ${S(q)}`}.`);
});
/** "Compare 3/5 and 3/8. Which comparison is true?" (the same top number) */
const cfNum: Gen = (rnd, level) => re(() => {
  const [b, d] = shuffled(rnd, DB).slice(0, 2), a = int(rnd, 2, Math.min(b, d) - 1);
  if (![b, d].some((n) => [5, 10, 12].includes(n))) return undefined;
  const x: Fr = [a, b], y: Fr = [a, d];
  return cmpQ(level, `Compare ${S(x)} and ${S(y)}. Which comparison is true?`, x, y, `The same top number: ${a} ${FN[Math.min(b, d)][1]} are more than ${a} ${FN[Math.max(b, d)][1]}, because the parts are bigger, so ${b < d ? `${S(x)} > ${S(y)}` : `${S(x)} < ${S(y)}`}.`);
});
/** "Which fraction is greater than 2/3?" (or less) */
const cfSide = (more: boolean): Gen => (rnd, level) => re(() => {
  const x = fr(rnd, DB, (y) => gcd(y[0], y[1]) === 1), k = pick(rnd, [2, 3]), eq: Fr = [x[0] * k, x[1] * k], ok = (y: Fr) => (more ? cv(y, x) > 0 : cv(y, x) < 0);
  const ans = fro(rnd, DB.filter((d) => d !== x[1]), ok), bad = shuffled(rnd, frAll(DB.filter((d) => d !== x[1]), (y) => !ok(y) && !same(y, x)));
  // Grade 3 compares with bottom numbers 2 to 8: here the fraction or the answer is a fifth, a tenth or a twelfth
  if (!ans || bad.length < 2 || ![x[1], ans[1]].some((d) => G4B.includes(d))) return undefined;
  return tq(level, `Which fraction is ${more ? "greater" : "less"} than ${S(x)}?`, S(ans), [[S(eq), `${S(eq)} is equal to ${S(x)}: multiply its top and bottom by ${k}.`], ...bad.slice(0, 2).map((y): TCand => [S(y), `${common(y, x)} So ${S(y)} is ${more ? "less" : "greater"} than ${S(x)}.`])],
    `${common(ans, x)} So ${S(ans)} ${more ? ">" : "<"} ${S(x)}.`);
});
/** "Compare 2/3 and 3/5. Which comparison is true?" (no bottom number a multiple of the other) */
const cfCommon: Gen = (rnd, level) => re(() => {
  const [x, y] = two(rnd, DB, 1, (p, q) => p[1] % q[1] !== 0 && q[1] % p[1] !== 0 && p[0] !== q[0] && Math.abs(cv(p, q)) <= 2);
  return cmpQ(level, `Compare ${S(x)} and ${S(y)}. Which comparison is true?`, x, y, `${common(x, y)} ${cv(x, y) > 0 ? `${S(x)} > ${S(y)}` : `${S(x)} < ${S(y)}`}.`);
});
/** "Order 3/4, 2/3 and 5/8. Which list goes from least to greatest?" */
const cfOrder: Gen = (rnd, level) => {
  const xs = three(rnd, DB);
  return orderQ(level, `Order ${S(xs[0])}, ${S(xs[1])} and ${S(xs[2])}. Which list goes from least to greatest?`, xs, true, ordWhy(xs, true, inD(xs)));
};

/** "The bars show 3/4 and 5/8. Which comparison is true?" */
const cmBars: Gen = (rnd, level) => {
  const [x, y] = two(rnd, DB, 1, (p, q) => p[0] !== q[0]);
  return cmpQ(level, `The bars show ${S(x)} and ${S(y)}. Which comparison is true?`, x, y, `The bars are the same size; the longer shaded part shows the greater fraction: ${cv(x, y) > 0 ? `${S(x)} > ${S(y)}` : `${S(x)} < ${S(y)}`}.`, { pic: BARS([x, y]) });
};
/** "The circles are the same size and show 2/3 and 5/8. Which comparison is true?" */
const cmCircles: Gen = (rnd, level) => {
  const [x, y] = two(rnd, [3, 4, 5, 6, 8], 1, (p, q) => p[0] !== q[0]);
  return cmpQ(level, `The circles are the same size and show ${S(x)} and ${S(y)}. Which comparison is true?`, x, y, `The greater shaded part shows the greater fraction: ${cv(x, y) > 0 ? `${S(x)} > ${S(y)}` : `${S(x)} < ${S(y)}`}.`,
    { pic: { kind: "shares", items: [x, y].map(([k, n], i) => ({ ...circleS(n), shade: range(0, k - 1), c: i } as Share)) } });
};
/** "Models A and B are the same size. A shows 2/3 and B shows 3/5. Which comparison is true?" */
const cmArea: Gen = (rnd, level) => {
  const [x, y] = two(rnd, [3, 4, 5, 6], 1, (p, q) => p[0] !== q[0]);
  return cmpQ(level, `Models A and B are the same size. A shows ${S(x)} and B shows ${S(y)}. Which comparison is true?`, x, y, `${common(x, y)} ${cv(x, y) > 0 ? `${S(x)} > ${S(y)}` : `${S(x)} < ${S(y)}`}.`,
    { pic: { kind: "shares", items: [RS(x[1], x[0]), { ...RS(y[1], y[0], true), c: 1 } as Share] } });
};
/** "The bars show 2/3 and 5/12. How many twelfths more is the greater fraction?" */
const cmMore: Gen = (rnd, level) => re(() => {
  const b = pick(rnd, [2, 3, 4, 5, 6]), r = pick(rnd, [2, 3].filter((k) => b * k <= 12)), d = b * r, x = fr(rnd, [b], () => true), y = fr(rnd, [d], (z) => !same(z, x)), n = Math.abs(x[0] * r - y[0]);
  if (Math.abs(x[0] - y[0]) === n || x[0] === y[0]) return undefined;
  const [p, q] = shuffled(rnd, [x, y]);
  return nq(level, `The bars show ${S(p)} and ${S(q)}. How many ${FN[d][1]} more is the greater fraction?`, n, [
    [Math.abs(x[0] - y[0]), "Make the parts the same size before you subtract the top numbers."], [x[0] * r, `That is ${S(x)} in ${FN[d][1]}, not the difference.`],
  ], `${S(x)} = ${x[0] * r}/${d}, and ${Math.max(x[0] * r, y[0])} − ${Math.min(x[0] * r, y[0])} = ${n}.`, { pic: BARS([p, q]) });
});
/** "The bars show 2/3, 3/5 and 5/8. Which list goes from least to greatest?" */
const cmOrder: Gen = (rnd, level) => {
  const xs = three(rnd, DB);
  return orderQ(level, `The bars show ${S(xs[0])}, ${S(xs[1])} and ${S(xs[2])}. Which list goes from least to greatest?`, xs, true, ordWhy(xs, true, inD(xs)), { pic: BARS(xs) });
};
/** "Ana says 3/8 > 2/3 because 8 > 3. Use the bars: is Ana right?" */
const cmClaim: Gen = (rnd, level) => re(() => {
  const [x, y] = two(rnd, DB, 1, (p, q) => p[1] > q[1] && cv(p, q) < 0), n = who(rnd);
  return tq(level, `${n} says ${S(x)} > ${S(y)} because ${x[1]} > ${y[1]}. Use the bars: is ${n} right?`, `No: ${S(x)} < ${S(y)}`, [
    [`Yes: ${S(x)} > ${S(y)}`, `The bar for ${S(x)} has the shorter shaded part.`], [`Yes: more parts make a greater fraction`, "More parts in the same whole make each part smaller."], [`No: ${S(x)} = ${S(y)}`, "The shaded parts are not the same length."],
  ], `${common(x, y)} A greater bottom number means smaller parts, so it does not make a greater fraction.`, { pic: BARS([x, y]) });
});

/** Fractions with bottom numbers that divide n, at least 2 ticks apart on the line of n parts (from 0 to `to`). */
const onLine = (rnd: Rnd, n: number, k: number, to: number): Fr[] => re(() => {
  const ds = [2, 3, 4, 5, 6, 8, 10, 12].filter((d) => n % d === 0), xs: Fr[] = [];
  for (let i = 0; i < 30 && xs.length < k; i++) { const d = pick(rnd, ds), x = red([int(rnd, 1, to * d - 1), d]); const t = (x[0] * n) / x[1]; if (x[1] > 1 && t % n && !xs.some((y) => Math.abs((y[0] * n) / y[1] - t) < 2)) xs.push(x); }
  return xs.length === k && new Set(xs.map((x) => x[1])).size > 1 && (k > 3 || xs.map(S).join(", ").length <= 14) ? xs : undefined;
});
const at = (x: Fr, n: number): [number, string] => [(x[0] * n) / x[1], S(x)];
/** "3/5, 1/2 and 7/10 are graphed on the number line. Which list goes from least to greatest?" */
const goRead: Gen = (rnd, level) => {
  const n = pick(rnd, [8, 10, 12]), xs = onLine(rnd, n, 3, 1);
  return orderQ(level, `${S(xs[0])}, ${S(xs[1])} and ${S(xs[2])} are graphed on the number line. Which list goes from least to greatest?`, xs, true, ordWhy(xs, true, (x) => `${S(x)} is ${(x[0] * n) / x[1]} parts from 0`), { pic: FL({ n, to: 1, pts: xs.map((x) => at(x, n)) }) });
};
/** "Which fraction graphed on the number line is the greatest?" */
const goMost: Gen = (rnd, level) => {
  const n = pick(rnd, [10, 12]), xs = onLine(rnd, n, 4, 1), s = [...xs].sort((p, q) => cv(q, p));
  return tq(level, "Which fraction graphed on the number line is the greatest?", S(s[0]), s.slice(1).map((x): TCand => [S(x), `${S(x)} is to the left of ${S(s[0])}.`]), `${S(s[0])} is the farthest from 0: ${(s[0][0] * n) / s[0][1]} of ${n} parts.`, { pic: FL({ n, to: 1, pts: xs.map((x) => at(x, n)) }) });
};
/** "Graph 2/3, 5/12 and 3/4 on the number line. Which list goes from least to greatest?" */
const goOrder = (to: number, up: boolean): Gen => (rnd, level) => {
  const n = pick(rnd, to === 2 ? [4, 6, 8, 10, 12] : [8, 10, 12]), xs = onLine(rnd, n, 3, to);
  return orderQ(level, `Graph ${S(xs[0])}, ${S(xs[1])} and ${S(xs[2])} on the number line. Which list goes from ${up ? "least to greatest" : "greatest to least"}?`, xs, up, ordWhy(xs, up, inD(xs)), { pic: FL({ n, to }) });
};

// ---- 8-7: recipes (Metric and US, each with its own numbers) ----
let US = false;
const UNITS = () => (US ? [{ u: "cup", is: ["milk", "water", "flour", "sugar", "oats", "rice"] }] : [{ u: "liter", is: ["milk", "water", "juice", "cream"] }, { u: "kilogram", is: ["flour", "sugar", "rice", "oats"] }]);
const unitOf = (rnd: Rnd) => pick(rnd, UNITS());
const cap = (t: string) => t[0].toUpperCase() + t.slice(1);
const RB = [2, 3, 4, 5, 6, 8, 10, 12];
/** "A recipe uses 2/3 cup of milk and 3/8 cup of sugar. Which does it use more of?" */
const rcMore: Gen = (rnd, level) => re(() => {
  const { u, is } = unitOf(rnd), [i1, i2] = shuffled(rnd, is).slice(0, 2), W = fr(rnd, RB, () => true), L = fro(rnd, RB, (y) => cv(y, W) < 0 && y[1] > W[1] && y[0] !== W[0]);
  if (!L) return undefined;
  const [x, y] = rnd() < 0.5 ? [W, L] : [L, W], [wi, li] = x === W ? [i1, i2] : [i2, i1];
  return tq(level, `A recipe uses ${S(x)} ${u} of ${i1} and ${S(y)} ${u} of ${i2}. Which does it use more of?`, `${cap(wi)}: ${S(W)} > ${S(L)}`, [
    [`${cap(li)}: ${S(L)} > ${S(W)}`, `${S(L)} is the smaller amount.`], [`${cap(li)}: ${L[1]} is more than ${W[1]}`, "A greater bottom number means smaller parts."], [`The same of each: ${S(W)} = ${S(L)}`, "The amounts are not equal."],
  ], `${common(W, L)} So ${S(W)} > ${S(L)}.`);
});
/** "Mia needs 3/4 liter of milk. She has 5/8 liter. Does Mia have enough?" */
const rcEnough: Gen = (rnd, level) => re(() => {
  const { u, is } = unitOf(rnd), i = pick(rnd, is), n = who(rnd), need = fr(rnd, RB, () => true), has = fr(rnd, RB, (y) => !same(y, need) && y[1] !== need[1]);
  const big = cv(has, need) > 0 ? has : need, small = big === has ? need : has;
  if (small[1] <= big[1]) return undefined;
  const ok = big === has, ans = ok ? `Yes: ${S(has)} > ${S(need)}` : `No: ${S(has)} < ${S(need)}`;
  return tq(level, `${n} needs ${S(need)} ${u} of ${i} for a recipe and has ${S(has)} ${u}. Does ${n} have enough?`, ans, [
    [ok ? `No: ${S(has)} < ${S(need)}` : `Yes: ${S(has)} > ${S(need)}`, "The symbol is the wrong way."], [ok ? `Yes: ${S(has)} = ${S(need)}` : `No: ${S(has)} = ${S(need)}`, "The amounts are not equal."],
    [ok ? `No: ${need[1]} is more than ${has[1]}` : `Yes: ${has[1]} is more than ${need[1]}`, "A greater bottom number means smaller parts."],
  ], `${common(has, need)} ${ok ? `${S(has)} is more than ${S(need)}, so there is enough.` : `${S(has)} is less than ${S(need)}, so there is not enough.`}`);
});
const DISH = ["bread", "muffins", "pancakes", "waffles", "cookies", "biscuits"];
/** "Four recipes need milk: bread 2/3 cup, muffins 3/4 cup, ... Which recipe uses the most milk?" */
const rcMost: Gen = (rnd, level) => re(() => {
  const { u, is } = unitOf(rnd), i = pick(rnd, is), ds = shuffled(rnd, DISH).slice(0, 4), xs = [0, 1, 2, 3].map(() => fr(rnd, RB, () => true));
  if (xs.some((x, j) => xs.some((y, k) => k > j && same(x, y)))) return undefined;
  const top = xs.reduce((m, x, j) => (cv(x, xs[m]) > 0 ? j : m), 0);
  return tq(level, `Four recipes need ${i}: ${ds.map((d, j) => `${d} ${S(xs[j])} ${u}`).join(", ").replace(/, ([^,]*)$/, " and $1")}. Which recipe uses the most ${i}?`, cap(ds[top]),
    ds.map((d, j): TCand => [cap(d), `${S(xs[j])} is less than ${S(xs[top])}.`]).filter((_, j) => j !== top), `${S(xs[top])} is the greatest: ${xs.filter((_, j) => j !== top).map((x) => `${S(xs[top])} > ${S(x)}`).join(", ")}.`);
});
/** "Leo says 3/8 cup is more than 1/2 cup because 8 is greater than 2. Is Leo right?" */
const rcClaim: Gen = (rnd, level) => re(() => {
  const { u, is } = unitOf(rnd), i = pick(rnd, is), n = who(rnd), [x, y] = two(rnd, RB, 1, (p, q) => p[1] > q[1] && cv(p, q) < 0);
  return tq(level, `${n} says ${S(x)} ${u} of ${i} is more than ${S(y)} ${u} because ${x[1]} is greater than ${y[1]}. Is ${n} right?`, `No: ${S(x)} < ${S(y)}`, [
    [`Yes: ${S(x)} > ${S(y)}`, `${S(x)} is the smaller amount.`], ["Yes: more parts make more", "More parts in the same whole make each part smaller."], [`No: ${S(x)} = ${S(y)}`, "The amounts are not equal."],
  ], `${common(x, y)} The bottom numbers alone do not tell which is more.`);
});
/** "A recipe needs more than 1/3 kilogram of flour but less than 3/4 kilogram. Which amount works?" */
const rcBetween: Gen = (rnd, level) => re(() => {
  const { u, is } = unitOf(rnd), i = pick(rnd, is), [x, y] = two(rnd, RB, 1), [lo, hi] = cv(x, y) < 0 ? [x, y] : [y, x];
  const inn = fro(rnd, RB, (z) => cv(z, lo) > 0 && cv(z, hi) < 0 && z[1] !== lo[1] && z[1] !== hi[1]);
  const out = shuffled(rnd, frAll(RB, (z) => cv(z, lo) < 0 || cv(z, hi) > 0)).filter((z, k, l) => l.findIndex((w) => same(w, z)) === k);
  if (!inn || out.length < 3) return undefined;
  return tq(level, `A recipe needs more than ${S(lo)} ${u} of ${i} but less than ${S(hi)} ${u}. Which amount works?`, `${S(inn)} ${u}`, out.slice(0, 3).map((z): TCand => [`${S(z)} ${u}`, cv(z, lo) < 0 ? `${S(z)} is less than ${S(lo)}.` : `${S(z)} is more than ${S(hi)}.`]),
    `${S(inn)} is more than ${S(lo)} and less than ${S(hi)}.`);
});
/** "A cake uses 2/3 cup of milk, 3/4 cup of sugar and 1/2 cup of oats. Which list goes from least to most?" */
const rcOrder: Gen = (rnd, level) => {
  const { u, is } = unitOf(rnd), ins = shuffled(rnd, is).slice(0, 3), xs = three(rnd, RB), v = (k: number) => xs[k], idx = [0, 1, 2].sort((p, q) => cv(v(p), v(q))), L = (l: number[]) => l.map((k) => ins[k]).join(", ");
  return tq(level, `A cake uses ${S(xs[0])} ${u} of ${ins[0]}, ${S(xs[1])} ${u} of ${ins[1]} and ${S(xs[2])} ${u} of ${ins[2]}. Which list goes from least to most?`, L(idx), [
    [L([...idx].reverse()), "That goes from most to least."], [L([idx[1], idx[0], idx[2]]), `${S(v(idx[0]))} is less than ${S(v(idx[1]))}.`], [L([idx[0], idx[2], idx[1]]), `${S(v(idx[1]))} is less than ${S(v(idx[2]))}.`],
  ], ordWhy(xs, true, inD(xs)));
};

const T8 = {
  am: Q(amCut, amName, amBlank, amEmpty, amHund, amYes),
  ng: Q(ngPoint(false), ngCount(false), ngPoint(true), ngCount(true), ngDot, ngTwo),
  ni: Q(niBottom([2, 3], false), niTrue, niThree, niBottom([2, 3], true), niYes, niBottom([3, 4], true)),
  mm: Q(mmTop([2, 3, 4, 5, 6], 2, 4), mmBot([2, 3, 4, 5, 6], 2, 4), mm100, mmBot([3, 4, 5, 6, 8, 10, 12], 3, 6), mmTwo, mmTop([3, 4, 5, 6, 8, 10, 12], 5, 12)),
  pt: Q(ptNext, ptMiss, ptNth, ptBot, ptIn, ptTop),
  dv: Q(dvBy, dvEq, dvMiss, dvCommon, dvLeast, dvYes),
  vn: Q(vnWhere, vnMiddle, vnWrong, vnCount, vnOnly, vnLeast),
  bm: Q(bmSide(true), bmSide(false), bmNear1, bmNearHalf, bmBench, bmTwo),
  bc: Q(bcHalf, bcWho, bcOne, bcOver, bcOrder, bcBetween),
  bn: Q(bnSide(true), bnSide(false), bnEdge(false), bnEdge(true), bnBetween, bnHow),
  gc: Q(gcTrue(1, false), gcTrue(1, true), gcTrue(2, false), gcOrder(1, true), gcBetween, gcOrder(2, false)),
  cf: Q(cfDen, cfNum, cfSide(true), cfSide(false), cfCommon, cfOrder),
  cm: Q(cmBars, cmCircles, cmArea, cmMore, cmOrder, cmClaim),
  go: Q(goRead, goMost, goOrder(1, true), goOrder(1, false), goOrder(2, true), goOrder(2, false)),
  rc: Q(rcMore, rcEnough, rcMost, rcClaim, rcBetween, rcOrder),
};

const T8I = {
  am: I("Equal fractions with area models", "A model cut into 7 equal parts with 3 shaded shows 3/7. Cut every part into 2 equal pieces with thin lines: now the model has 7 × 2 = 14 small pieces, and 3 × 2 = 6 of them are shaded. The shaded part is the same size, so 3/7 = 6/14. Cutting each part into the same number of pieces multiplies the top and the bottom by that number. The top number counts shaded pieces; the bottom number counts all the pieces, shaded and white. Adding the same number to the top and the bottom does not keep a fraction equal. A square of 10 columns cut into 100 small squares shows tenths as hundredths: each column is 10 small squares.", "3/7 = 9/21: each seventh cut into 3 pieces."),
  ng: I("Graph equal fractions", "On a number line, each whole is cut into equal parts. To graph 3/7 on a line cut into 14 parts in each whole, see that each seventh is 2 fourteenths: 3/7 = 6/14, so the point is 6 parts from 0. Count spaces, not ticks. A fraction greater than 1, like 9/7, is past 1: 9/7 = 18/14, 18 parts from 0. Two lines of the same length show equal fractions one over the other: a point on the bottom line right under a dot on the top line is at an equal fraction. To name a dot with another bottom number, count that line's parts to the dot.", "5/7 is 10 parts from 0 on a line of fourteenths."),
  ni: I("Equal fractions on number lines", "Number lines of the same length, one under the other, show equal fractions at the same place. If the top line is cut into 7 parts and the bottom line into 14, each part of the top line is 2 parts of the bottom line. So a dot at 4/7 on the top line is right over 8/14 on the bottom line: 4/7 = 8/14. Count the bottom line's own parts from 0 to the place under the dot; the bottom number is how many parts are in one whole of that line. With a third line cut into 21 parts, 4/7 = 8/14 = 12/21. A fraction one part away is not equal.", "11/7 = 22/14: past 1, both at the same place."),
  mm: I("Find the missing number", "To make an equal fraction, multiply the top and the bottom by the same number. 4/7 = ___/35: 7 × 5 = 35, so multiply the top by 5 too: 4 × 5 = 20, and 4/7 = 20/35. For a missing bottom number, find what the top was multiplied by: 4/7 = 28/___: 4 × 7 = 28, so 7 × 7 = 49. Never add: 4/7 and 32/35 are not equal, although 4 + 28 = 32 and 7 + 28 = 35. Tenths become hundredths when you multiply by 10, and fifths when you multiply by 20. With two blanks, find each multiplier on its own.", "6/11 = 18/33 = 30/55."),
  pt: I("Patterns of equal fractions", "Start with 2/7 and multiply its top and bottom by 1, 2, 3, 4 and so on: 2/7, 4/14, 6/21, 8/28, 10/35. Every fraction of the pattern is equal to 2/7. The 9th fraction is 2/7 multiplied by 9: 18/63. To find the fraction with a given bottom number, divide that number by the first bottom number: for 70, 70 ÷ 7 = 10, so the fraction is 20/70. To find it from a top number, divide by the first top number. A fraction is in the pattern only if one number times the first top and bottom gives both of its numbers.", "In the pattern 3/11, 6/22, 9/33: the 7th fraction is 21/77."),
  dv: I("Equal fractions by dividing", "You can also divide the top and the bottom by the same number. 14/35: both divide by 7, so 14/35 = 2/5. The number must be a factor of both: 35 divides by 5, but 14 does not, so 5 will not work. Taking the same number away from the top and the bottom does not keep a fraction equal. To find the fraction with the smallest top and bottom numbers, divide by the greatest number that divides both: 42/66, both divide by 6, so it is 7/11. A fraction is not equal if no number divides it back to the same fraction.", "21/77 = 3/11: divide both by 7."),
  vn: I("Multiples in a Venn diagram", "A Venn diagram has two rings. In the left ring go the multiples of one number, in the right ring the multiples of another. Numbers that are multiples of both go where the rings cross; numbers that are multiples of neither go outside. Test a number by dividing. With rings for 10 and 15: 20 goes in the ring of 10 only, 45 in the ring of 15 only, 30 where the rings cross, and 37 outside. The numbers where the rings cross are the multiples of the least number in both lists: for 10 and 15 it is 30 (not 10 × 15 = 150), so from 1 to 100 there are 3: 30, 60 and 90.", "Count by 15s until a number divides by 10: 15, 30. So 30 is the least."),
  bm: I("Benchmark fractions", "Benchmarks are numbers that are easy to compare with: 0, 1/2, 1 and 1 1/2. To compare with 1/2, double the top number: 4/7, double 4 is 8, more than 7, so 4/7 > 1/2; 3/7, double 3 is 6, less than 7, so 3/7 < 1/2. If the double equals the bottom number, the fraction is 1/2. A fraction is less than 1 when its top is less than its bottom. To find which fraction is closest to 1, look at the missing piece: 6/7 misses 1/7 and 10/11 misses 1/11, a smaller piece, so 10/11 is closer to 1. A fraction like 13/7 is past 1 1/2.", "5/11 is 1/22 away from 1/2 and 5/11 away from 0."),
  bc: I("Compare with benchmarks", "When one fraction is less than 1/2 and the other is greater, the one greater than 1/2 is the greater fraction: 3/7 < 1/2 < 6/11, so 3/7 < 6/11. You do not need the same bottom numbers. Near 1, compare the missing pieces: 6/7 misses 1/7 and 10/11 misses 1/11; 1/7 is the bigger piece, so 6/7 < 10/11. A fraction greater than 1 is greater than every fraction less than 1. A greater bottom number alone does not make a fraction greater. To order three fractions, sort them into less than 1/2, between 1/2 and 1, and more than 1.", "2/7 < 1/2, 9/11 is between 1/2 and 1, and 15/14 > 1: 2/7 < 9/11 < 15/14."),
  bn: I("Missing numerators", "To make ___/11 greater than 1/2, the top number must be more than half of 11, which is 5 1/2: so 6, 7, 8, 9 or 10 (and more if the fraction may be past 1). The least is 6. To make ___/14 less than 1/2, the top must be less than 7: the greatest is 6. 7/14 is equal to 1/2, so it does not count. For 1/2 < ___/11 < 1, the top must be more than 5 1/2 and less than 11: 6 to 10, that is 5 numbers. 11/11 = 1 is not less than 1.", "___/7 > 1/2: 4, 5 or 6 below 1; the least is 4."),
  gc: I("Compare on number lines", "Number lines of the same length, from 0 to 1 or to 2, can show fractions with different bottom numbers. Graph each fraction on its own line: 3/7 on a line of sevenths, 5/11 on a line of elevenths. The fraction farther from 0, more to the right, is the greater one: 5/11 is a little farther right than 3/7, so 3/7 < 5/11. Two points at the same place show equal fractions. To find a fraction between two points, look for a tick between them on either line. To order three fractions, read their points from left to right.", "On lines of sevenths and fourteenths, 3/7 and 6/14 are at the same place: 3/7 = 6/14."),
  cf: I("Compare fractions", "To compare fractions with different bottom numbers, make the bottom numbers the same. 4/7 and 9/14: 4/7 = 8/14, and 8 fourteenths is less than 9 fourteenths, so 4/7 < 9/14. When no bottom number is a multiple of the other, use a multiple of both: 3/7 and 5/11 both become seventy-sevenths, 33/77 and 35/77. With the same top numbers, the smaller bottom number makes bigger parts: 5/7 > 5/11. A fraction equal to another is not greater or less. Read the symbols: > opens toward the greater number.", "6/11 and 4/7: 42/77 < 44/77, so 6/11 < 4/7."),
  cm: I("Compare with models", "Models that are the same size compare fractions: bars of the same length, circles of the same size, or squares of the same size. Shade each fraction; the greater shaded part shows the greater fraction. A bar cut into 14 parts with 5 shaded is shorter than a bar cut into 7 parts with 3 shaded: 5/14 < 3/7. To say how much more, make the parts the same: 3/7 = 6/14, and 6 − 5 = 1, so 1 fourteenth more. More parts in the same whole make each part smaller, so a greater bottom number does not mean a greater fraction.", "Bars of 7 and 11 parts: 4/7 is longer than 5/11."),
  go: I("Order fractions on a number line", "A number line from 0 to 1 cut into 14 parts can show sevenths, halves and fourteenths: 3/7 is 6 parts from 0, 1/2 is 7 parts, and 11/14 is 11 parts. Graph each fraction by turning it into parts of the line, then read the points from left to right: 3/7 < 1/2 < 11/14. From greatest to least, read from right to left. On a line from 0 to 2, fractions past 1, like 17/14, are to the right of 1. The fraction farthest from 0 is the greatest.", "On a line of fourteenths: 5/7 is 10 parts, 9/14 is 9 parts, so 9/14 < 5/7."),
  rc: I("Compare amounts in recipes", "Recipes use fractions of a liter or a kilogram. To decide which amount is more, compare the fractions as numbers: 3/7 liter and 5/11 liter, 33/77 < 35/77, so 5/11 liter is more. To see if there is enough, the amount you have must be at least the amount you need. Give a reason for each answer: same bottom numbers, 1/2 or 1 as a benchmark, or a model. A greater bottom number alone is not a reason: 6/14 kilogram is less than 4/7 kilogram. To order three amounts, compare them two at a time.", "4/7 kilogram > 1/2 kilogram > 3/7 kilogram."),
};
for (const parts_ of Object.values(T8I)) for (const p of parts_) for (const m of p.text.matchAll(/(?<![\d/])(\d+\/\d+)(?![\d/])/g)) if (m[1] !== "1/2") BAN.push(m[1]);

/** The US recipes: cups, with their own numbers (the quiz starts one step later in the seed). */
const usText = (t: string) => t.replace(/\b(a liter or a kilogram)\b/g, "a cup").replace(/\bliters?\b|\bkilograms?\b/g, "cup");
const usQuiz = (quiz: GkChapter["quiz"]): GkChapter["quiz"] => (rnd) => { rnd(); US = true; try { return quiz(rnd); } finally { US = false; } };
const CU = (id: string, intro: IntroPart[], quiz: GkChapter["quiz"]): GkChapter => ({ ...C(id, intro, quiz), us: { intro: intro.map((p) => ({ heading: usText(p.heading), text: usText(p.text) })), quiz: C(id, intro, usQuiz(quiz)).quiz } });

export const CHAPTERS: GkChapter[] = [
  C("8.1.1", T8I.am, T8.am),
  C("8.2.1", T8I.ng, T8.ng), C("8.2.2", T8I.ni, T8.ni),
  C("8.3.1", T8I.mm, T8.mm), C("8.3.2", T8I.pt, T8.pt),
  C("8.4.1", T8I.dv, T8.dv), C("8.4.2", T8I.vn, T8.vn),
  C("8.5.1", T8I.bm, T8.bm), C("8.5.2", T8I.bc, T8.bc), C("8.5.3", T8I.bn, T8.bn),
  C("8.6.1", T8I.gc, T8.gc), C("8.6.2", T8I.cf, T8.cf), C("8.6.3", T8I.cm, T8.cm), C("8.6.4", T8I.go, T8.go),
  CU("8.7.1", T8I.rc, T8.rc),
];
