// Math mode M9, Grade 4 Topic 11
// ==== Topic 11: Represent and Interpret Data on Line Plots. Grade 2 Topic 15 reads line plots of whole lengths; Grade 3
// Topic 12 reads line plots in halves and fourths of an inch (how many at a length, a rubbed-out column, how many
// longer, the longest minus the shortest). Topic 11 goes further (Common Core 4.MD.B.4): line plots in eighths (the marks
// labeled in simplest form, 2/8 as 1/4), lengths and weights; reading them (how many at, more than, between, the most
// common, the difference of the extremes); multi-step problems with fractions (a column's total, two columns, totals
// compared, each one cut or grown, how much less than a whole number, the 2 longest, two groups compared); making line
// plots from data lists (X's over a mark, a rubbed-out column, how far apart the marks can be, how many marks, the
// tallest column, a missing X); reading a plot made from a list, new data added; critiquing reasoning (a claim checked:
// "more than" counted with the mark itself, marks counted for spaces, one of a column added, the longest taken for the
// most common, an X over the wrong mark). Every chapter has units: a Metric version (meters, kilograms) and a US version
// (inches, pounds), each with its own numbers. The introductions use whole numbers from 6 on, which no line plot reaches,
// and no mixed number of an introduction is an answer. ====
import { ex, type GkChapter, int, pick, type Rnd, shuffled } from "../gk";
import type { IntroPart, Level, Question } from "../course";
import { textQ } from "../g1";
import type { CountPic } from "../../render/art-count";
import { mixedText } from "../../render/art-frac";
import { C, type Cand, type Gen, nqC, Q6, re, type TCand, who } from "./shared";

const I = (heading: string, text: string, e: string): IntroPart[] => [{ heading, text }, ex(e)];

// ---- what is measured: Metric (meters, kilograms) or US (inches, pounds), each with its own whole numbers ----
let US = false;
type Ctx = { th: string; one: string; w: string; u: string; wt: boolean; lo: number; hi: number };
const L_ = (th: string, one: string, lo: number, hi: number, wt: boolean): Ctx => ({ th, one, lo, hi, wt, ...(US ? (wt ? { w: "pounds", u: "pound" } : { w: "inches", u: "inch" }) : wt ? { w: "kilograms", u: "kilogram" } : { w: "meters", u: "meter" }) });
const CTX = (): Ctx[] => (US
  ? [L_("shells", "shell", 1, 2, false), L_("beetles", "beetle", 1, 1, false), L_("leaves", "leaf", 2, 3, false), L_("feathers", "feather", 2, 4, false), L_("puppies", "puppy", 2, 4, true), L_("kittens", "kitten", 1, 2, true), L_("pumpkins", "pumpkin", 3, 4, true)]
  : [L_("ribbons", "ribbon", 1, 2, false), L_("ropes", "rope", 2, 3, false), L_("boards", "board", 1, 3, false), L_("puppies", "puppy", 1, 3, true), L_("kittens", "kitten", 1, 1, true), L_("pumpkins", "pumpkin", 2, 4, true)]);
const ctx = (rnd: Rnd) => pick(rnd, CTX());

// ---- amounts are counted in eighths: t = 13 is 1 5/8 ----
const V = (t: number) => mixedText(t, 8);
/** "1 5/8" → 13 */
const e8 = (s: string) => { const m = /^(?:(\d+) )?(\d+)\/(\d+)$/.exec(s); return m ? +(m[1] ?? 0) * 8 + (+m[2] * 8) / +m[3] : +s * 8; };
const amt = (c: Ctx, t: number) => `${V(t)} ${t <= 8 ? c.u : c.w}`;
const of = (c: Ctx) => (c.wt ? "weights" : "lengths");
const what = (c: Ctx) => (c.wt ? "weight" : "length");
const hiW = (c: Ctx) => (c.wt ? "heaviest" : "longest"), loW = (c: Ctx) => (c.wt ? "lightest" : "shortest");
const moreW = (c: Ctx) => (c.wt ? "heavier" : "longer");
const verb = (c: Ctx) => (c.wt ? "weighs" : "measures");
/** "weigh 1 3/8 kilograms", "are 1 3/8 meters long" (n things: one takes "weighs", "is") */
const eqP = (c: Ctx, t: number, n = 2) => (c.wt ? `${n === 1 ? "weighs" : "weigh"} ${amt(c, t)}` : `${n === 1 ? "is" : "are"} ${amt(c, t)} long`);
const gtP = (c: Ctx, t: number, n = 2) => (c.wt ? `${n === 1 ? "weighs" : "weigh"} more than ${amt(c, t)}` : `${n === 1 ? "is" : "are"} longer than ${amt(c, t)}`);
const ltP = (c: Ctx, t: number, n = 2) => (c.wt ? `${n === 1 ? "weighs" : "weigh"} less than ${amt(c, t)}` : `${n === 1 ? "is" : "are"} shorter than ${amt(c, t)}`);
const btwP = (c: Ctx, a: number, b: number) => (c.wt ? `weigh more than ${amt(c, a)} but less than ${amt(c, b)}` : `are longer than ${amt(c, a)} but shorter than ${amt(c, b)}`);
const noun = (c: Ctx, n: number) => `${n} ${n === 1 ? c.one : c.th}`;

// ---- a line plot in eighths from a whole number W to W + 1: xs[i] X's over W + i/8 ----
type Plot = { from: number; xs: number[] };
const GT1 = (P: Plot, i: number, t: number) => i >= 1 && i <= 7 && P.xs[i] > 0 && cntGt(P, t) > 0;
const TWO = (P: Plot, i: number) => P.xs[i] >= 2;
const NZ = (P: Plot, i: number) => P.xs[i] > 0;
const sum = (a: number[]) => a.reduce((x, y) => x + y, 0);
const tOf = (P: Plot, i: number) => P.from + i;
const onT = (P: Plot) => P.xs.flatMap((k, i) => Array.from({ length: k }, () => tOf(P, i)));
const hiT = (P: Plot) => Math.max(...onT(P)), loT = (P: Plot) => Math.min(...onT(P));
const cntGt = (P: Plot, t: number) => onT(P).filter((x) => x > t).length, cntLt = (P: Plot, t: number) => onT(P).filter((x) => x < t).length;
const modeI = (P: Plot) => { const m = Math.max(...P.xs); return P.xs.filter((x) => x === m).length === 1 ? P.xs.indexOf(m) : -1; };
function plotOf(rnd: Rnd, c: Ctx, lo = 8, hi = 16, ok: (P: Plot) => boolean = () => true): Plot {
  return re(() => {
    const W = int(rnd, c.lo, c.hi), xs = Array.from({ length: 9 }, () => (rnd() < 0.3 ? 0 : int(rnd, 1, 4))), n = sum(xs);
    const P = { from: W * 8, xs };
    return n >= lo && n <= hi && xs.filter((x) => x > 0).length >= 5 && ok(P) ? P : undefined;
  });
}
/** A plot with few X's (2 to 4 columns, 3 to 6 X's), for totals of every X. */
function fewOf(rnd: Rnd, c: Ctx): Plot {
  return re(() => {
    const W = int(rnd, c.lo, c.hi), xs = Array.from({ length: 9 }, () => (rnd() < 0.65 ? 0 : int(rnd, 1, 2))), n = sum(xs), k = xs.filter((x) => x > 0).length;
    return n >= 3 && n <= 6 && k >= 2 && k <= 4 ? { from: W * 8, xs } : undefined;
  });
}
/** the marks i where f holds; a plot is drawn only when one exists, so no retry can hang */
const idx = (P: Plot, f: (i: number, t: number) => boolean) => P.xs.map((_, i) => i).filter((i) => f(i, tOf(P, i)));
const has = (f: (P: Plot, i: number, t: number) => boolean) => (P: Plot) => idx(P, (i, t) => f(P, i, t)).length > 0;
const at = (rnd: Rnd, P: Plot, f: (P: Plot, i: number, t: number) => boolean) => pick(rnd, idx(P, (i, t) => f(P, i, t)));
const pic = (c: Ctx, P: Plot, miss?: number): CountPic => ({ kind: "flplot", q: 8, from: P.from, to: P.from + 8, xs: P.xs, w: c.w, of: of(c), ...(miss !== undefined ? { miss } : {}) });
const listOf = (rnd: Rnd, P: Plot) => shuffled(rnd, onT(P).map(V)).join(", ");
const PL = (c: Ctx, p: string) => `The line plot shows the ${of(c)} of ${p}'s ${c.th}.`;
const LS = (c: Ctx, p: string, P: Plot, list: string) => `${p} ${verb(c)} ${sum(P.xs)} ${c.th}, in ${c.w}: ${list}.`;
const MK = "Make a line plot of the data.";

// ---- answers: counts (numbers) and amounts (fractions with a unit), the slips first, near slips after ----
const nq = (level: Level, question: string, ans: number, cands: Cand[], why: string, extra: Partial<Question> = {}) =>
  nqC(level, question, ans, cands.filter(([x], i) => x > 0 && x !== ans && cands.findIndex(([y]) => y === x) === i).map(([x, t]): Cand => [x, `${t} ${why}`]), why, 1, extra);
/** An amount question: the question names its unit (or ends "…, in kilograms?") and the options are numbers only (short options keep two
 * columns and the picture large on a phone). */
function aq(level: Level, c: Ctx, question: string, ans: number, cands: [number, string][], why: string, extra: Partial<Question> = {}): Question {
  const near: [number, string][] = [1, -1, 2, -2, 8, -8].map((k) => [ans + k, `That is ${amt(c, Math.abs(k))} too ${k > 0 ? "much" : "little"}.`]);
  const seen = new Set([ans]), out: TCand[] = [];
  for (const [x, t] of [...cands, ...near]) { if (x <= 0 || seen.has(x)) continue; seen.add(x); out.push([V(x), `${t} ${why}`]); }
  return textQ(level, (new RegExp(`\\b(${c.w}|${c.u})\\b`).test(question) ? question : question.replace(/\?$/, `, in ${c.w}?`)), V(ans), out, `${amt(c, ans)}. ${why}`, extra);
}
const tq = (level: Level, question: string, answer: string, cands: TCand[], why: string, extra: Partial<Question> = {}) =>
  textQ(level, question, answer, cands.filter(([o]) => o !== answer).map(([o, t]): TCand => [o, `${t} ${why}`]), `${answer}. ${why}`, extra);
const plus = (ts: number[]) => ts.map(V).join(" + ");
const tot = (ts: number[]) => (ts.length === 1 ? V(ts[0]) : `${plus(ts)} = ${V(sum(ts))}`);
const times = (k: number, t: number) => `${k} × ${V(t)} = ${V(k * t)}`;

// ---- 11-1: read line plots ----
const cnt: Gen = (rnd, level) => {
  const c = ctx(rnd), p = who(rnd), P = plotOf(rnd, c), i = at(rnd, P, NZ), k = P.xs[i], t = tOf(P, i);
  const why = `Count the X's over ${V(t)}: ${k}.`;
  return nq(level, `${PL(c, p)} How many ${c.th} ${eqP(c, t)}?`, k, [...[i - 1, i + 1].filter((j) => j >= 0 && j <= 8).map((j): Cand => [P.xs[j], "That is the column next to it."]), [sum(P.xs), "That is every X on the plot."]], why, { pic: pic(c, P) });
};
const all: Gen = (rnd, level) => {
  const c = ctx(rnd), p = who(rnd), P = plotOf(rnd, c), n = sum(P.xs), cols = P.xs.filter((x) => x > 0);
  const why = `Each X is one ${c.one}: ${cols.join(" + ")} = ${n}.`;
  return nq(level, `${PL(c, p)} How many ${c.th} did ${p} ${c.wt ? "weigh" : "measure"}?`, n, [[cols.length, "That counts the columns, not the X's."], [9, "That counts the marks."], [Math.max(...cols), "That is the tallest column only."]], why, { pic: pic(c, P) });
};
const gt: Gen = (rnd, level) => {
  const c = ctx(rnd), p = who(rnd), P = plotOf(rnd, c, 8, 16, has(GT1)), i = at(rnd, P, GT1), t = tOf(P, i), up = cntGt(P, t);
  const why = `Count only the X's to the right of ${V(t)}: ${up}.`;
  return nq(level, `${PL(c, p)} How many ${c.th} ${gtP(c, t)}?`, up, [[up + P.xs[i], `The X's over ${V(t)} are not more than it.`], [cntLt(P, t), "Those are less, on the left."], [sum(P.xs), "That is every X."]], why, { pic: pic(c, P) });
};
function mostCands(c: Ctx, P: Plot, m: number): [number, string][] {
  const t = tOf(P, m), second = P.xs.map((k, j) => [k, j]).filter(([, j]) => j !== m).sort((a, b) => b[0] - a[0])[0][1];
  return [[hiT(P), `That is the ${hiW(c)}, not the most common.`], [loT(P), `That is the ${loW(c)}, not the most common.`], [tOf(P, second), "That column is shorter."], ...[t - 1, t + 1].filter((x) => x >= P.from && x <= P.from + 8).map((x): [number, string] => [x, "That mark has fewer X's."])];
}
const most: Gen = (rnd, level) => {
  const c = ctx(rnd), p = who(rnd), P = plotOf(rnd, c, 8, 16, (P) => modeI(P) >= 0), m = modeI(P), t = tOf(P, m);
  return aq(level, c, `${PL(c, p)} Which ${what(c)} is the most common?`, t, mostCands(c, P, m), `The tallest column, ${P.xs[m]} X's, is over ${V(t)}.`, { pic: pic(c, P) });
};
function diffCands(c: Ctx, H: number, L: number): [number, string][] {
  return [[H - L + 1, "That counts the marks; count the spaces between them."], [H, `That is the ${hiW(c)} itself.`], [H + L, "That adds them; subtract."], [H - L - 1, "That is one eighth too little."]];
}
const diffWhy = (H: number, L: number) => `${V(H)} − ${V(L)} = ${V(H - L)}.`;
const diff: Gen = (rnd, level) => {
  const c = ctx(rnd), p = who(rnd), P = plotOf(rnd, c), H = hiT(P), L = loT(P);
  return aq(level, c, `${PL(c, p)} How much ${moreW(c)} is the ${hiW(c)} ${c.one} than the ${loW(c)} one?`, H - L, diffCands(c, H, L), diffWhy(H, L), { pic: pic(c, P) });
};
const pairs = (P: Plot) => idx(P, (a) => a <= 5).flatMap((a) => idx(P, (b) => b >= a + 3).map((b) => [a, b])).filter(([a, b]) => P.xs[a] && P.xs[b] && sum(P.xs.slice(a + 1, b)));
const btw: Gen = (rnd, level) => {
  const c = ctx(rnd), p = who(rnd), P = plotOf(rnd, c, 8, 16, (P) => pairs(P).length > 0), [a, b] = pick(rnd, pairs(P));
  const k = sum(P.xs.slice(a + 1, b)), why = `Count the X's between ${V(tOf(P, a))} and ${V(tOf(P, b))}, not over them: ${k}.`;
  return nq(level, `${PL(c, p)} How many ${c.th} ${btwP(c, tOf(P, a), tOf(P, b))}?`, k, [[k + P.xs[a] + P.xs[b], "That counts the X's over both ends too."], [k + P.xs[b], `That counts the X's over ${V(tOf(P, b))} too.`], [k + P.xs[a], `That counts the X's over ${V(tOf(P, a))} too.`]], why, { pic: pic(c, P) });
};

// ---- 11-1, 11-4: multi-step problems ----
const colTot: Gen = (rnd, level) => {
  const c = ctx(rnd), p = who(rnd), P = plotOf(rnd, c, 8, 16, has(TWO)), i = at(rnd, P, TWO), k = P.xs[i], t = tOf(P, i);
  return aq(level, c, `${PL(c, p)} What is the total ${what(c)} of the ${c.th} that ${eqP(c, t)}?`, k * t, [[t, `That is one ${c.one} only; there are ${k}.`], [(k - 1) * t, "That leaves out one of them."], [(k + 1) * t, "That is one too many."]], `${k} ${c.th} of ${V(t)}: ${times(k, t)}.`, { pic: pic(c, P) });
};
const hiLo: Gen = (rnd, level) => {
  const c = ctx(rnd), p = who(rnd), P = plotOf(rnd, c), H = hiT(P), L = loT(P);
  return aq(level, c, `${PL(c, p)} What is the total ${what(c)} of the ${hiW(c)} ${c.one} and the ${loW(c)} ${c.one}?`, H + L, [[H - L, "That subtracts; add them."], [H, `That is the ${hiW(c)} one only.`], [H + L - 8, "That leaves out a whole: 8/8 is 1."]], `${V(H)} + ${V(L)} = ${V(H + L)}.`, { pic: pic(c, P) });
};
const two3 = (P: Plot) => idx(P, (i) => P.xs[i] > 0).flatMap((i) => idx(P, (j) => j > i && P.xs[j] > 0 && P.xs[i] + P.xs[j] >= 3).map((j) => [i, j]));
const twoCol: Gen = (rnd, level) => {
  const c = ctx(rnd), p = who(rnd), P = plotOf(rnd, c, 8, 16, (P) => two3(P).length > 0), [i, j] = pick(rnd, two3(P));
  const a = tOf(P, i), b = tOf(P, j), ka = P.xs[i], kb = P.xs[j], T = ka * a + kb * b;
  const q = c.wt ? `weigh ${amt(c, a)} or ${amt(c, b)}` : `are ${amt(c, a)} or ${amt(c, b)} long`;
  return aq(level, c, `${PL(c, p)} What is the total ${what(c)} of the ${c.th} that ${q}?`, T, [[a + b, "That adds one of each; add every X."], [ka * a, `That leaves out the ${c.th} of ${V(b)}.`], [kb * b, `That leaves out the ${c.th} of ${V(a)}.`]], `${times(ka, a)} and ${times(kb, b)}; ${V(ka * a)} + ${V(kb * b)} = ${V(T)}.`, { pic: pic(c, P) });
};
/** two columns of 2 X's or more, the first total the greater */
const colPairs = (P: Plot) => idx(P, (i) => P.xs[i] >= 2).flatMap((i) => idx(P, (j) => j !== i && P.xs[j] >= 2 && P.xs[i] * tOf(P, i) > P.xs[j] * tOf(P, j)).map((j) => [i, j]));
const colDiffQ = (rnd: Rnd, level: Level, c: Ctx, P: Plot, head: string, extra: Partial<Question>) => {
  const [i, j] = pick(rnd, colPairs(P));
  const a = tOf(P, i), b = tOf(P, j), A = P.xs[i] * a, B = P.xs[j] * b;
  return aq(level, c, `${head} How much ${moreW(c)} are all the ${c.th} of ${amt(c, a)} together than all the ${c.th} of ${amt(c, b)} together?`, A - B, [[A, "That is the first total only."], [A + B, "That adds the totals; subtract."], [Math.abs(a - b), "That compares one of each; use every X."]], `${times(P.xs[i], a)} and ${times(P.xs[j], b)}; ${V(A)} − ${V(B)} = ${V(A - B)}.`, extra);
};
const colDiff: Gen = (rnd, level) => { const c = ctx(rnd), p = who(rnd), P = plotOf(rnd, c, 8, 16, (P) => colPairs(P).length > 0); return colDiffQ(rnd, level, c, P, PL(c, p), { pic: pic(c, P) }); };
const side = (up: boolean) => (P: Plot, i: number, t: number) => { const k = up ? cntGt(P, t) : cntLt(P, t); return i >= 1 && i <= 7 && P.xs[i] > 0 && k >= 2 && k <= 3; };
/** the total of the X's under (or over) a mark: 2 or 3 X's */
const sideQ = (rnd: Rnd, level: Level, c: Ctx, P: Plot, up: boolean, head: string, extra: Partial<Question>) => {
  const i = at(rnd, P, side(up)), t = tOf(P, i);
  const ts = onT(P).filter((x) => (up ? x > t : x < t)), T = sum(ts), atT = P.xs[i] * t;
  return aq(level, c, `${head} What is the total ${what(c)} of the ${c.th} that ${up ? gtP(c, t) : ltP(c, t)}?`, T, [[T + atT, `The ${c.th} of ${V(t)} are not ${up ? "more" : "less"} than ${V(t)}.`], [up ? Math.max(...ts) : Math.min(...ts), `That is one ${c.one}; there are ${ts.length}.`], [T - 8, "That leaves out a whole: 8/8 is 1."]], `${ts.length} ${c.th}: ${plus(ts)} = ${V(T)}.`, extra);
};
const ltTot: Gen = (rnd, level) => { const c = ctx(rnd), p = who(rnd), P = plotOf(rnd, c, 8, 16, has(side(false))); return sideQ(rnd, level, c, P, false, PL(c, p), { pic: pic(c, P) }); };
const gtTot: Gen = (rnd, level) => { const c = ctx(rnd), p = who(rnd), P = plotOf(rnd, c, 8, 16, has(side(true))); return sideQ(rnd, level, c, P, true, PL(c, p), { pic: pic(c, P) }); };
const change: Gen = (rnd, level) => {
  const c = ctx(rnd), p = who(rnd), P = plotOf(rnd, c, 8, 16, has(TWO)), i = at(rnd, P, TWO), k = P.xs[i], t = tOf(P, i), a = int(rnd, 1, 3), n = c.wt ? t + a : t - a;
  const q = c.wt ? `Each ${c.one} that weighs ${amt(c, t)} gains ${amt(c, a)}. What do those ${c.th} weigh in all now?` : `${p} cuts ${amt(c, a)} off each ${c.one} that is ${amt(c, t)} long. What is the total length of those ${c.th} now?`;
  return aq(level, c, `${PL(c, p)} ${q}`, k * n, [[k * t, `That leaves out the ${amt(c, a)} of each one.`], [k * t + (c.wt ? a : -a), "That changes only one of them."], [k * (c.wt ? t - a : t + a), c.wt ? "Each one gains; add." : "Each one is cut; take away."], [n, `That is one ${c.one}; there are ${k}.`]], `Each is ${V(t)} ${c.wt ? "+" : "−"} ${V(a)} = ${V(n)}; ${times(k, n)}.`, { pic: pic(c, P) });
};
const need: Gen = (rnd, level) => {
  const c = ctx(rnd), p = who(rnd), P = plotOf(rnd, c, 8, 16, has(TWO)), i = at(rnd, P, TWO), k = P.xs[i], t = tOf(P, i), T = k * t, W = Math.ceil(T / 8) + int(rnd, 1, 2);
  return aq(level, c, `${PL(c, p)} How much less than ${W} ${c.w} is the total ${what(c)} of the ${c.th} that ${eqP(c, t)}?`, W * 8 - T, [[T, "That is the total itself; subtract it."], [W * 8 - t, `That takes away one ${c.one} only.`], [W * 8 - T + 8, "That is a whole too much."]], `${times(k, t)}; ${W} − ${V(T)} = ${V(W * 8 - T)}.`, { pic: pic(c, P) });
};
const top2: Gen = (rnd, level) => {
  const c = ctx(rnd), p = who(rnd), P = plotOf(rnd, c), s = onT(P).sort((a, b) => b - a), T = s[0] + s[1];
  return aq(level, c, `${PL(c, p)} What is the total ${what(c)} of the 2 ${hiW(c)} ${c.th}?`, T, [[2 * s[0], `That counts the ${hiW(c)} one twice.`], [s[0] + loT(P), `That adds the ${loW(c)} one.`], [s[0], `That is the ${hiW(c)} one only.`], [s[0] + s[2], "That skips one X."]], `The 2 X's farthest right: ${V(s[0])} + ${V(s[1])} = ${V(T)}.`, { pic: pic(c, P) });
};
const allTot: Gen = (rnd, level) => {
  const c = ctx(rnd), p = who(rnd), P = fewOf(rnd, c), ts = onT(P), T = sum(ts), cols = [...new Set(ts)];
  return aq(level, c, `${PL(c, p)} What is the total ${what(c)} of all the ${c.th}?`, T, [[sum(cols), "That adds each mark once; add every X."], [T - Math.min(...ts), "That leaves out one X."], [T - 8, "That leaves out a whole: 8/8 is 1."]], `${plus(ts)} = ${V(T)}.`, { pic: pic(c, P) });
};
const OVERH = (P: Plot, i: number, t: number) => P.xs[i] >= 2 && P.xs[i] * t > hiT(P);
const grpHi: Gen = (rnd, level) => {
  const c = ctx(rnd), p = who(rnd), P = plotOf(rnd, c, 8, 16, has(OVERH)), H = hiT(P), i = at(rnd, P, OVERH), k = P.xs[i], t = tOf(P, i);
  return aq(level, c, `${PL(c, p)} How much ${moreW(c)} are all the ${c.th} of ${amt(c, t)} together than the ${hiW(c)} ${c.one}?`, k * t - H, [[k * t, "That is the total only; subtract."], [H - t, `That compares one ${c.one} of ${V(t)}.`], [k * t + H, "That adds; subtract."]], `${times(k, t)}; ${V(k * t)} − ${V(H)} = ${V(k * t - H)}.`, { pic: pic(c, P) });
};
const pileAB = (P: Plot) => [1, 2, 3, 4].flatMap((a) => [4, 5, 6, 7].map((b) => [a, b])).filter(([a, b]) => {
  const A = onT(P).filter((x) => x > tOf(P, b)), B = onT(P).filter((x) => x < tOf(P, a));
  return P.xs[a] > 0 && P.xs[b] > 0 && A.length >= 1 && A.length <= 3 && B.length >= 1 && B.length <= 3 && sum(A) !== sum(B);
});
const piles: Gen = (rnd, level) => {
  const c = ctx(rnd), p = who(rnd), P = plotOf(rnd, c, 8, 16, (P) => pileAB(P).length > 0), [a, b] = pick(rnd, pileAB(P));
  const ta = tOf(P, a), tb = tOf(P, b), A = onT(P).filter((x) => x > tb), B = onT(P).filter((x) => x < ta), D = Math.abs(sum(A) - sum(B));
  return aq(level, c, `${PL(c, p)} What is the difference between the total ${what(c)} of the ${c.th} that ${gtP(c, tb)} and the total ${what(c)} of the ${c.th} that ${ltP(c, ta)}?`, D, [[sum(A) + sum(B), "That adds the totals; subtract."], [Math.max(...A) - Math.min(...B), "That compares one of each group."], [Math.max(sum(A), sum(B)), "That is one total only."]], `The longer or heavier ones: ${tot(A)}. The others: ${tot(B)}. The difference is ${V(D)}.`, { pic: pic(c, P) });
};

// ---- 11-2: make line plots from data ----
const xOver: Gen = (rnd, level) => {
  const c = ctx(rnd), p = who(rnd), P = plotOf(rnd, c, 8, 11), i = at(rnd, P, NZ), t = tOf(P, i), k = P.xs[i];
  return nq(level, `${LS(c, p, P, listOf(rnd, P))} In a line plot of the data, how many X's go over ${V(t)}?`, k, [[sum(P.xs), "That is every value in the list."], ...[i - 1, i + 1].filter((j) => j >= 0 && j <= 8).map((j): Cand => [P.xs[j], `That is how many are ${V(tOf(P, j))}.`])], `One X for each ${V(t)} in the list: ${k}.`);
};
const missCol: Gen = (rnd, level) => {
  const c = ctx(rnd), p = who(rnd), P = plotOf(rnd, c, 6, 8), i = at(rnd, P, NZ), t = tOf(P, i), k = P.xs[i], n = sum(P.xs);
  return nq(level, `${p} plotted these ${of(c)}, in ${c.w}: ${listOf(rnd, P)}. How many X's go over ${V(t)}?`, k, [[n - k, "That is the other X's."], [n, "That is the whole list."]], `The list has ${k} of ${V(t)}.`, { pic: pic(c, P, tOf(P, i)) });
};
const STEP = [1, 2, 4, 8];
const stepName = (s: number) => ({ 1: "eighths", 2: "fourths", 4: "halves", 8: "whole numbers" })[s as 1 | 2 | 4 | 8];
const scale: Gen = (rnd, level) => {
  const c = ctx(rnd), p = who(rnd), s = pick(rnd, [1, 2, 4]);
  const W = int(rnd, c.lo, c.hi), P2 = re(() => { const xs = Array.from({ length: 9 }, (_, i) => (i % s === 0 && rnd() < 0.8 ? int(rnd, 1, 3) : 0)); const Q = { from: W * 8, xs }; return sum(xs) >= 6 && sum(xs) <= 10 && xs.some((x, i) => x && i % (2 * s) === s) ? Q : undefined; });
  const odd = onT(P2).find((t) => (t - P2.from) % (2 * s) === s)!;
  const cands = STEP.filter((x) => x !== s).map((x): TCand => [V(x), x < s ? `Every value fits, but the marks can be farther apart: the data is in ${stepName(s)}.` : `${V(odd)} would fall between two marks.`]);
  return tq(level, `${LS(c, p, P2, listOf(rnd, P2))} ${p} wants a line plot with every value on a mark and the marks as far apart as they can be. How far apart should the marks be, in ${c.w}?`, V(s), cands, `The data is in ${stepName(s)}, such as ${V(odd)}: a mark every ${amt(c, s)}.`);
};
const marks: Gen = (rnd, level) => {
  const c = ctx(rnd), p = who(rnd), P = plotOf(rnd, c, 8, 11, (P) => hiT(P) - loT(P) >= 4), H = hiT(P), L = loT(P), n = H - L + 1;
  return nq(level, `${LS(c, p, P, listOf(rnd, P))} A line plot with a mark every 1/8 ${c.u} goes from the ${loW(c)} to the ${hiW(c)} ${what(c)}. How many marks does it have?`, n, [[n - 1, "That counts the spaces; there is one more mark than spaces."], [sum(P.xs), "That counts the values, not the marks."], [new Set(onT(P)).size, "That counts only the marks with X's."]], `From ${V(L)} to ${V(H)} is ${H - L} eighths: ${H - L} spaces, so ${n} marks.`);
};
const tall: Gen = (rnd, level) => {
  const c = ctx(rnd), p = who(rnd), P = plotOf(rnd, c, 8, 11, (P) => modeI(P) >= 0), m = modeI(P), t = tOf(P, m);
  return aq(level, c, `${LS(c, p, P, listOf(rnd, P))} Which ${what(c)} will have the tallest column of X's?`, t, mostCands(c, P, m), `${V(t)} is in the list ${P.xs[m]} times, more than any other.`);
};
const missX: Gen = (rnd, level) => {
  const c = ctx(rnd), p = who(rnd), P = plotOf(rnd, c, 6, 8), i = at(rnd, P, NZ), t = tOf(P, i);
  const Q: Plot = { from: P.from, xs: P.xs.map((x, j) => (j === i ? x - 1 : x)) };
  const others = [...new Set(onT(P))].filter((x) => x !== t).map((x): [number, string] => [x, `The plot has every ${V(x)} of the list.`]);
  return aq(level, c, `${p} plotted all but one of these ${of(c)}: ${listOf(rnd, P)}. Which ${what(c)} is missing?`, t, shuffled(rnd, others), `The list has ${P.xs[i]} of ${V(t)}, but the plot has ${P.xs[i] - 1}.`, { pic: pic(c, Q) });
};

// ---- 11-3: make a line plot, then read it ----
const gtL: Gen = (rnd, level) => {
  const c = ctx(rnd), p = who(rnd), P = plotOf(rnd, c, 8, 11, has(GT1)), i = at(rnd, P, GT1), t = tOf(P, i), up = cntGt(P, t);
  return nq(level, `${LS(c, p, P, listOf(rnd, P))} ${MK} How many ${c.th} ${gtP(c, t)}?`, up, [[up + P.xs[i], `The values of ${V(t)} are not more than it.`], [cntLt(P, t), "Those are less."], [sum(P.xs), "That is every value."]], `The X's to the right of ${V(t)}: ${up}.`);
};
const diffL: Gen = (rnd, level) => {
  const c = ctx(rnd), p = who(rnd), P = plotOf(rnd, c, 8, 11), H = hiT(P), L = loT(P);
  return aq(level, c, `${LS(c, p, P, listOf(rnd, P))} ${MK} How much ${moreW(c)} is the ${hiW(c)} ${c.one} than the ${loW(c)} one?`, H - L, diffCands(c, H, L), diffWhy(H, L));
};
const tallTot: Gen = (rnd, level) => {
  const c = ctx(rnd), p = who(rnd), P = plotOf(rnd, c, 8, 11, (P) => modeI(P) >= 0 && P.xs[modeI(P)] >= 2), m = modeI(P), k = P.xs[m], t = tOf(P, m);
  return aq(level, c, `${LS(c, p, P, listOf(rnd, P))} ${MK} What is the total ${what(c)} of the ${c.th} in the tallest column?`, k * t, [[t, `That is one ${c.one}; the column has ${k}.`], [(k - 1) * t, "That leaves out one of them."], [(k + 1) * t, "That is one too many."], [k * hiT(P), `That uses the ${hiW(c)} ${what(c)}, not the tallest column.`]], `The tallest column has ${k} X's over ${V(t)}: ${times(k, t)}.`);
};
const MID = (P: Plot, i: number, t: number) => i >= 2 && i <= 6 && P.xs[i] > 0 && cntGt(P, t) > 0;
const addNew: Gen = (rnd, level) => {
  const c = ctx(rnd), p = who(rnd), P = plotOf(rnd, c, 8, 16, has(MID)), i = at(rnd, P, MID), t = tOf(P, i);
  const a = tOf(P, int(rnd, i + 1, 8)), b = tOf(P, int(rnd, 0, i)), up = cntGt(P, t), nw = [a, b].filter((x) => x > t).length;
  return nq(level, `${PL(c, p)} ${p} ${c.wt ? "weighs" : "measures"} 2 more ${c.th}: ${amt(c, a)} and ${amt(c, b)}. How many ${c.th} ${gtP(c, t)} now?`, up + nw, [[up, "Count the new ones too."], [up + 2, `Only ${V(a)} is more than ${V(t)}.`], [up + nw + P.xs[i], `The ${c.th} of ${V(t)} are not more than it.`]], `${up} on the plot and ${nw} new: ${up + nw}.`, { pic: pic(c, P) });
};
const ltTotL: Gen = (rnd, level) => { const c = ctx(rnd), p = who(rnd), P = plotOf(rnd, c, 8, 11, has(side(false))); return sideQ(rnd, level, c, P, false, `${LS(c, p, P, listOf(rnd, P))} ${MK}`, {}); };
const colDiffL: Gen = (rnd, level) => { const c = ctx(rnd), p = who(rnd), P = plotOf(rnd, c, 8, 11, (P) => colPairs(P).length > 0); return colDiffQ(rnd, level, c, P, `${LS(c, p, P, listOf(rnd, P))} ${MK}`, {}); };

// ---- 11-4: critique reasoning (is the claim right?) ----
const YES = "Yes";
const no = (x: string) => `No, it is ${x}`;
/** a claim: right about a third of the time; else one of the slips. Options: "Yes" and "No, it is …" with other values */
function claim(rnd: Rnd, level: Level, name: string, question: (said: string) => string, right: string, slips: [string, string][], why: string, extra: Partial<Question> = {}): Question {
  slips = slips.filter(([x], j) => x !== right && slips.findIndex(([y]) => y === x) === j);
  const ok = rnd() < 0.34, said = ok ? right : slips[0][0], q = question(said);
  if (ok) return tq(level, q, YES, slips.map(([x, t]): TCand => [no(x), `${t}`]), `The claim is right: ${why}`, extra);
  const others = slips.filter(([x]) => x !== said).map(([x, t]): TCand => [no(x), t]);
  return tq(level, q, no(right), [[YES, `${name} is not right: ${slips[0][1][0].toLowerCase()}${slips[0][1].slice(1)}`], ...others], why, extra);
}
const CG = (P: Plot, i: number, t: number) => i >= 1 && i <= 6 && P.xs[i] > 0 && cntGt(P, t) >= 2 && cntLt(P, t) > 0;
const cGtQ = (rnd: Rnd, level: Level, c: Ctx, P: Plot, head: string, extra: Partial<Question>) => {
  const q = re(() => { const q = who(rnd); return head.includes(q) ? undefined : q; }), i = at(rnd, P, CG), t = tOf(P, i), up = cntGt(P, t);
  const slips = shuffled<[string, string]>(rnd, [[String(up + P.xs[i]), `That counts the X's over ${V(t)} too.`], [String(cntLt(P, t)), "That counts the X's on the left."], [String(up - 1), "That leaves out one X."]]).concat([[String(up + 1), "That counts one X too many."], [String(up + 2), "That counts two X's too many."]]);
  return claim(rnd, level, q, (s) => `${head} ${q} says ${noun(c, +s)} ${gtP(c, t, +s)}. Is ${q} right?`, String(up), slips, `${up} X's are to the right of ${V(t)}.`, extra);
};
const cGt: Gen = (rnd, level) => { const c = ctx(rnd), p = who(rnd), P = plotOf(rnd, c, 8, 16, has(CG)); return cGtQ(rnd, level, c, P, PL(c, p), { pic: pic(c, P) }); };
const cGtL: Gen = (rnd, level) => { const c = ctx(rnd), p = who(rnd), P = plotOf(rnd, c, 8, 11, has(CG)); return cGtQ(rnd, level, c, P, `${LS(c, p, P, listOf(rnd, P))} ${p} makes a line plot.`, {}); };
const cDiff: Gen = (rnd, level) => {
  const c = ctx(rnd), p = who(rnd), q = re(() => { const q = who(rnd); return q !== p ? q : undefined; }), P = plotOf(rnd, c, 8, 16, (P) => hiT(P) - loT(P) >= 3), H = hiT(P), L = loT(P), D = H - L;
  const slips = shuffled<[string, string]>(rnd, [[V(D + 1), "That counts the marks; count the spaces."], [V(H + L), "That adds them."], [V(D - 1), "That leaves out one eighth."]]);
  return claim(rnd, level, q, (s) => `${PL(c, p)} ${q} says the ${hiW(c)} ${c.one} is ${amt(c, e8(s))} ${moreW(c)} than the ${loW(c)} one. Is ${q} right?`, V(D), slips, diffWhy(H, L), { pic: pic(c, P) });
};
const cTot: Gen = (rnd, level) => {
  const c = ctx(rnd), p = who(rnd), q = re(() => { const q = who(rnd); return q !== p ? q : undefined; }), P = plotOf(rnd, c, 8, 16, has(TWO)), i = at(rnd, P, TWO), k = P.xs[i], t = tOf(P, i);
  const slips = shuffled<[string, string]>(rnd, [[V(t), `That is one ${c.one}; there are ${k}.`], [V((k + 1) * t), "That is one too many."], [V((k - 1) * t), "That leaves out one."]]).concat([[V(k * t + 1), "That is 1/8 too much."], [V(k * t - 1), "That is 1/8 too little."]]);
  return claim(rnd, level, q, (s) => `${PL(c, p)} ${q} says the ${c.th} that ${eqP(c, t)} ${c.wt ? "weigh" : "measure"} ${amt(c, e8(s))} in all. Is ${q} right?`, V(k * t), slips, `${times(k, t)}.`, { pic: pic(c, P) });
};
const cMode: Gen = (rnd, level) => {
  const c = ctx(rnd), p = who(rnd), q = re(() => { const q = who(rnd); return q !== p ? q : undefined; }), P = plotOf(rnd, c, 8, 11, (P) => modeI(P) >= 0 && modeI(P) !== 8 && hiT(P) !== tOf(P, modeI(P))), m = modeI(P), t = tOf(P, m);
  const second = P.xs.map((k, j) => [k, j]).filter(([k, j]) => j !== m && k > 0 && tOf(P, j) !== hiT(P)).sort((a, b) => b[0] - a[0])[0];
  const slips = shuffled<[string, string]>(rnd, [[V(hiT(P)), `That is the ${hiW(c)}, not the most common.`], ...(second ? [[V(tOf(P, second[1])), "That column is shorter."] as [string, string]] : []), [V(loT(P)), `That is the ${loW(c)}, not the most common.`]]).concat([[V(t + 1), "That mark has fewer X's."], [V(t - 1), "That mark has fewer X's."]]);
  return claim(rnd, level, q, (s) => `${LS(c, p, P, listOf(rnd, P))} ${q} says the most common ${what(c)} is ${amt(c, e8(s))}. Is ${q} right?`, V(t), slips, `${V(t)} is in the list ${P.xs[m]} times, more than any other.`);
};
const cPlot: Gen = (rnd, level) => {
  const c = ctx(rnd), p = who(rnd), P = plotOf(rnd, c, 6, 8), [i, j] = re(() => { const i = int(rnd, 0, 8), j = i + pick(rnd, [-1, 1]); return P.xs[i] && j >= 0 && j <= 8 ? [i, j] : undefined; }), t = tOf(P, i);
  const Q: Plot = { from: P.from, xs: P.xs.map((x, k) => (k === i ? x - 1 : k === j ? x + 1 : x)) };
  const others = shuffled(rnd, [...new Set(onT(P))].filter((x) => x !== t && x !== tOf(P, j)).map((x): [number, string] => [x, `The plot has every ${V(x)} of the list.`]));
  return aq(level, c, `${p} plotted these ${of(c)}: ${listOf(rnd, P)}. One X is on the wrong mark. Which ${what(c)} is it?`, t, [[tOf(P, j), `That mark has one X too many: it belongs over ${V(t)}.`], ...others], `The list has ${P.xs[i]} of ${V(t)}, but the plot has ${P.xs[i] - 1}; the X is over ${V(tOf(P, j))}.`, { pic: pic(c, Q) });
};

const T11 = {
  ip: Q6(cnt, all, gt, most, diff, btw),
  im: Q6(colTot, hiLo, twoCol, colDiff, ltTot, change),
  mk: Q6(xOver, missCol, scale, marks, tall, missX),
  ci: Q6(gtL, diffL, tallTot, addNew, ltTotL, colDiffL),
  cr: Q6(cGt, cGtL, cTot, cDiff, cMode, cPlot),
  m2: Q6(need, top2, allTot, grpHi, piles, gtTot),
};

// ---- the introductions: Metric (ribbons in meters) and US (shells in inches); whole numbers from 6 on ----
type IL = { th: string; one: string; u: string; w: string };
const intros = (L: IL) => ({
  ip: I("Read line plots", `A line plot shows data on a number line: each X is one ${L.one}, over its length. The marks go up by 1/8 ${L.u}, and each is named in simplest form: 6 2/8 is 6 1/4, 6 4/8 is 6 1/2. To find how many ${L.th} have a length, count the X's over its mark; count every X to find how many were measured. "Longer than 6 1/4" counts only the X's to the right of 6 1/4, not over it, and "between" leaves out both ends. The tallest column is the most common length. The longest ${L.one} is the X farthest right, the shortest the X farthest left: subtract, 7 − 6 3/8 = 5/8 ${L.u}.`, `3 X's over 6 5/8 mean 3 ${L.th} are 6 5/8 ${L.w} long.`),
  im: I("Multi-step problems with line plots", `Read the line plot first, then add, subtract or multiply. A column's total is its length times its X's: 3 X's over 6 3/8 make 3 × 6 3/8 = 18 9/8 = 19 1/8 ${L.w}. To add lengths, add the wholes and the eighths, and rename 8/8 as 1: 6 5/8 + 6 7/8 = 12 12/8 = 13 1/2. To compare two totals, find each one, then subtract the smaller from the larger. If each ${L.one} is cut or grows, change each one first, then add. "Shorter than" adds only the X's to the left of the mark.`, `2 ${L.th} of 6 1/8 and 1 of 6 5/8: 6 1/8 + 6 1/8 + 6 5/8 = 18 7/8 ${L.w}.`),
  mk: I("Make line plots", `To make a line plot, draw a number line from the least value of the data to the greatest. Choose marks that every value lands on: data in eighths needs a mark every 1/8 ${L.u}; only fourths and halves, every 1/4 ${L.u}; only halves, every 1/2 ${L.u}. From 6 1/4 to 7 with a mark every 1/8 there are 6 spaces, so 7 marks: always one more mark than spaces. Then put one X over the mark of each value: 6 1/2 goes over 6 4/8. The X's and the values in the list must be the same number.`, `Data 6 3/8, 6 1/2, 6 3/8: 2 X's over 6 3/8 and 1 X over 6 1/2.`),
  ci: I("Make a line plot, then use it", `Put an X for each value of the list over its mark, then read the plot. The tallest column is the most common length; its total is its length times its X's. "Longer than" counts the X's to the right of a mark, "shorter than" the X's to its left. The longest minus the shortest shows how far apart the data is: 7 5/8 − 6 3/8 = 1 2/8 = 1 1/4 ${L.w}. To compare two columns, find each column's total, then subtract. When new data comes, add its X's and read the plot again.`, `List 6 1/8, 6 1/2, 6 1/2: the tallest column, 6 1/2, has 2 X's, 13 ${L.w} in all.`),
  cr: I("Check someone's reasoning", `When someone gives an answer from a line plot, work it out yourself before you agree. Common mistakes: counting the X's over the mark itself when the question says "more than"; counting marks instead of spaces for a difference (from 6 1/8 to 6 5/8 there are 5 marks but 4 eighths); adding one ${L.one} of a column instead of all of them; taking the longest length for the most common one; an X over the wrong mark, found by counting each value of the list again. If the claim is right, say "Yes"; if not, give the right answer.`, `"6 1/8 to 6 5/8 is 5/8 ${L.u}" is wrong: it is 4 eighths.`),
  m2: I("More multi-step problems", `Some questions need three steps: read the plot, find the totals, then compare. To find how much less than a whole number a total is, subtract: 24 − 19 1/8 = 4 7/8 ${L.w}. To compare a column's total with the longest ${L.one}, find the total first. To compare two groups, add the lengths in each group, then subtract the smaller total from the larger one. The 2 longest ${L.th} are the 2 X's farthest right: they can be in the same column. To add every X, add the X's of each column.`, `6 1/8, 6 1/8 and 6 7/8 make 19 1/8 ${L.w} in all.`),
});
const IM = intros({ th: "ribbons", one: "ribbon", u: "meter", w: "meters" }), IU = intros({ th: "shells", one: "shell", u: "inch", w: "inches" });

/** No mixed number of an introduction is an answer (the introductions use wholes from 6 on). */
const BAN = new Set<string>();
for (const parts of [...Object.values(IM), ...Object.values(IU)]) for (const p of parts) for (const m of p.text.matchAll(/(?<![\d/])(\d+ \d+\/\d+)(?![\d/])/g)) BAN.add(m[1]);
const banned = (q: Question) => [...BAN].some((b) => q.answer === b || q.answer.startsWith(`${b} `) || q.answer.endsWith(` ${b}`));
const noBan = (quiz: GkChapter["quiz"]): GkChapter["quiz"] => (rnd) => re(() => { const qs = quiz(rnd); return qs.some(banned) ? undefined : qs; });

/** Each chapter, and each US version, reads the seed with its own stride (every j-th number), so neither neighboring
 * chapters nor the two systems show the same numbers; the US version uses inches and pounds. */
const by = (j: number, quiz: GkChapter["quiz"]): GkChapter["quiz"] => (rnd) => quiz(() => { for (let i = 1; i < j; i++) rnd(); return rnd(); });
const usQuiz = (quiz: GkChapter["quiz"]): GkChapter["quiz"] => (rnd) => { US = true; try { return quiz(rnd); } finally { US = false; } };
let J = 0;
const CU = (id: string, k: keyof typeof T11): GkChapter => {
  J++;
  return { ...C(id, IM[k], noBan(by(J, T11[k]))), us: { intro: IU[k], quiz: C(id, IU[k], usQuiz(noBan(by(J + 6, T11[k])))).quiz } };
};

export const CHAPTERS: GkChapter[] = [
  CU("11.1.1", "ip"), CU("11.1.2", "im"),
  CU("11.2.1", "mk"),
  CU("11.3.1", "ci"),
  CU("11.4.1", "cr"), CU("11.4.2", "m2"),
];
