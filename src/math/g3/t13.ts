// Math mode M9, Grade 3 Topic 13
// ==== Topic 13: Fraction Equivalence and Comparison. Grade 2 names halves to eighths of shapes; Grade 3 Topic 12 writes
// k/n for models, bars and points on number lines, and compares two bars with the same top number. Topic 13 goes
// further (Common Core 3.NF.A.3a-d): equal fractions as the same size (strips, two area models, one model cut again by
// thin lines, number lines one under the other), found and checked (a blank top or bottom number, from small parts to
// big ones, two blanks, past 1); comparing fractions with the same bottom number (more parts of the same size) and the
// same top number (bigger parts), unit fractions, order of three or four; benchmarks 0, 1/2 and 1; number lines of the
// same length (graph, compare, order, past 1); whole numbers as fractions (n/n = 1, 3 = 6/2 = 3/1, wholes of models);
// reasons for a comparison and recipes. The wrong answers are the common mistakes: the same top number kept, the same
// number added to the top and the bottom, the bigger bottom number taken as the bigger fraction, the ticks counted
// instead of the spaces, the white part, the sign turned the wrong way, fractions ordered by their bottom numbers.
// Denominators 2, 3, 4, 6 and 8 (3.NF); the introductions use fifths and tenths. ====
import { ex, type GkChapter, int, NAMES, type Opt, pick, pickOne, type Rnd, shuffled, six } from "../gk";
import type { IntroPart, Level, Question } from "../course";
import { C, re } from "./shared";
import { both, sys } from "../both";
import type { CountPic, Share } from "../../render/art-count";
import type { FBar, FLine } from "../../render/art-frac";
import { BCOL, type Cand, circleS, DEN, f, FN, FOODS, type Gen, nq, pickB, pickS, SP, stripsS, type TCand, tq, who } from "./t12";

type Fr = [number, number];
const Q6 = (...g: Gen[]) => (rnd: Rnd): Question[] => six((i, level) => g[i](rnd, level));
const S = ([k, n]: Fr) => f(k, n);
/** Above 0 when x is the greater fraction. */
const cmpv = (x: Fr, y: Fr) => x[0] * y[1] - y[0] * x[1];
const same = (x: Fr, y: Fr) => cmpv(x, y) === 0;
const range = (a: number, b: number) => Array.from({ length: Math.max(0, b - a + 1) }, (_, i) => a + i);
const PROPER: Fr[] = DEN.flatMap((n) => range(1, n - 1).map((k): Fr => [k, n]));
/** Equal fractions a/b = c/d with b < d. */
const EQ: [Fr, Fr][] = PROPER.flatMap((x) => PROPER.filter((y) => y[1] > x[1] && same(x, y)).map((y): [Fr, Fr] => [x, y]));
/** Equal fractions where each 1/b part is cut into the same number of 1/d parts (d a multiple of b). */
const EQM = EQ.filter(([x, y]) => y[1] % x[1] === 0);
const HALF: Fr[] = [[1, 2], [2, 4], [3, 6], [4, 8]];
const nm3 = (rnd: Rnd) => shuffled(rnd, NAMES).slice(0, 3);
const pl = (n: number) => FN[n][1];
const sp = (k: number, w = "space") => `${k} ${w}${k === 1 ? "" : "s"}`;
const lst = (l: Fr[]) => l.map(S).join(", ");
const bar = (n: number, k: number, lab = true): FBar => ({ n, k, ...(lab ? { lab: true } : {}) });
const BB = (...bars: FBar[]): CountPic => ({ kind: "fbar", bars });
const LN = (...ls: FLine[]): CountPic => ({ kind: "flines", ls });
const FL1 = (p: FLine): CountPic => ({ kind: "fline", ...p });
const L4 = "ABCD";
/** Four lettered ticks on a line of T ticks: the one asked for and three others (the given likely mistakes first). */
const ptsOf = (rnd: Rnd, k: number, T: number, likely: number[]): [number, string][] => {
  const ts = [k]; for (const t of [...likely, ...shuffled(rnd, range(0, T))]) if (ts.length < 4 && t >= 0 && t <= T && !ts.includes(t)) ts.push(t);
  return [...ts].sort((a, b) => a - b).map((t, i) => [t, L4[i]]);
};
const ptName = (P: [number, string][], t: number) => `Point ${P.find(([x]) => x === t)![1]}`;
const atText = (t: number, n: number) => (t === 0 ? "0" : f(t, n));

// ---- models ----
type Form = "strips" | "down" | "circle";
const formOf = (rnd: Rnd): Form => pick(rnd, ["strips", "down", "circle"] as Form[]);
const mdl = (form: Form, n: number, k: number, c = 0): Share => ({ ...(form === "circle" ? circleS(n) : stripsS(n, form === "strips")), shade: range(0, k - 1), c } as Share);
const two = (form: Form, x: Fr, y: Fr): CountPic => ({ kind: "shares", items: [mdl(form, x[1], x[0], 0), mdl(form, y[1], y[0], 1)] });
/** One rectangle cut into b equal parts by thick lines, each part cut into r small squares by thin lines; a parts shaded. */
function grid1(b: number, r: number, a: number, across: boolean, thin = true): Share {
  const parts = range(0, b - 1).map((i): [number, number][] => (across ? [[i, 0], [i + 1, 0], [i + 1, r], [i, r]] : [[0, i], [r, i], [r, i + 1], [0, i + 1]]));
  return { shape: "rect", w: across ? b : r, h: across ? r : b, parts, shade: range(0, a - 1), ...(thin ? { grid: true } : {}) } as Share;
}

// ---- questions every Lesson uses ----
/** "Which comparison is true?": the true sentence and three false ones. */
function cmpQ(level: Level, question: string, x: Fr, y: Fr, why: string, extra: Partial<Question> = {}): Question {
  const c = cmpv(x, y), X = S(x), Y = S(y);
  if (c === 0) return tq(level, question, `${X} = ${Y}`, [[`${X} > ${Y}`, `They are the same size, so neither is greater. ${why}`], [`${X} < ${Y}`, `They are the same size, so neither is less. ${why}`], [`${X} = ${f(x[0], y[1])}`, `Keeping the top number does not keep a fraction equal. ${why}`], [`${X} = ${f(y[0], x[1])}`, `Keeping the bottom number does not keep a fraction equal. ${why}`]], why, extra);
  const lt = c < 0;
  return tq(level, question, lt ? `${X} < ${Y}` : `${X} > ${Y}`, [[lt ? `${X} > ${Y}` : `${X} < ${Y}`, `The sign points the wrong way. ${why}`], [`${X} = ${Y}`, `They are not the same size. ${why}`], [lt ? `${Y} < ${X}` : `${Y} > ${X}`, `That says ${lt ? Y : X} is the ${lt ? "less" : "greater"} one. ${why}`]], why, extra);
}
/** "Who …?" in a story: the greater one named with a true sentence; the other named, the same, and the sign turned. */
function whoQ(level: Level, question: string, A: string, x: Fr, B: string, y: Fr, verb: string, why: string, sameText = "They are the same", extra: Partial<Question> = {}): Question {
  const [P, p, Q, q] = cmpv(x, y) > 0 ? [A, x, B, y] : [B, y, A, x], V = verb ? ` ${verb}` : "";
  return tq(level, question, `${P}${V}: ${S(p)} > ${S(q)}`, [[`${Q}${V}: ${S(q)} > ${S(p)}`, `${S(q)} is the less one. ${why}`], [`${sameText}: ${S(p)} = ${S(q)}`, `They are not the same size. ${why}`], [`${P}${V}: ${S(p)} < ${S(q)}`, `The sign points the wrong way. ${why}`]], why, extra);
}
/** "Order …": the right list; the list turned round, ordered by bottom numbers, and two neighbors swapped. */
function ordQ(level: Level, question: string, xs: Fr[], up: boolean, why: string, extra: Partial<Question> = {}): Question {
  const r = [...xs].sort((a, b) => (up ? cmpv(a, b) : cmpv(b, a))), sw = (i: number) => r.map((x, j) => (j === i ? r[i + 1] : j === i + 1 ? r[i] : x));
  const byBottom = [...xs].sort((a, b) => (up ? a[1] - b[1] || a[0] - b[0] : b[1] - a[1] || b[0] - a[0]));
  return tq(level, question, lst(r), [[lst([...r].reverse()), `That is from ${up ? "greatest to least" : "least to greatest"}. ${why}`], [lst(byBottom), `A bigger bottom number does not make a bigger fraction. ${why}`], [lst(sw(0)), `Check the first two. ${why}`], [lst(sw(r.length - 2)), `Check the last two. ${why}`], [lst([r[1], r[0], ...r.slice(2).reverse()]), why]], why, extra);
}
/** "Which fraction is greatest (least)?" with fractions as answers. */
function mostQ(level: Level, question: string, xs: Fr[], great: boolean, why: (x: Fr) => string, extra: Partial<Question> = {}): Question {
  const r = [...xs].sort((a, b) => (great ? cmpv(b, a) : cmpv(a, b)));
  return tq(level, question, S(r[0]), r.slice(1).map((x): TCand => [S(x), why(x)]), why(r[0]), extra);
}
/** "x and y" options: two blanks or two equal fractions. */
const pairS = (a: string | number, b: string | number) => `${a} and ${b}`;
/** Distinct fractions of distinct values. */
const distinct = (l: Fr[]) => l.every((x, i) => l.findIndex((y) => same(x, y)) === i);

const whyEq = (x: Fr, y: Fr) => `${S(x)} and ${S(y)} are the same size: ${y[1] % x[1] === 0 ? `each 1/${x[1]} is ${y[1] / x[1]} parts of 1/${y[1]}, so ${x[0]} of them ${x[0] === 1 ? "is" : "are"} ${y[0]} parts of 1/${y[1]}` : `they end at the same place`}.`;
const eqC = (x: Fr, y: Fr, why: string): TCand[] => ([[f(x[0], y[1]), `Keeping the top number does not keep the size: 1/${y[1]} parts are ${y[1] > x[1] ? "smaller" : "bigger"}. ${why}`], [f(y[1] - y[0], y[1]), `That is the white part. ${why}`], [f(x[0] + y[1] - x[1], y[1]), `Adding the same number to the top and the bottom changes the size. ${why}`], [f(y[0] + 1, y[1]), `One part too many. ${why}`], [f(y[0] - 1, y[1]), `One part too few. ${why}`], [f(y[0], x[1]), `The bottom number counts all ${y[1]} parts. ${why}`], [f(y[0] + 2, y[1]), `Two parts too many. ${why}`], [f(y[0], y[1] + 1), `Count the parts, not the lines between them. ${why}`]] as TCand[]).filter(([o]) => { const [k, n] = o.split("/").map(Number); return k > 0 && k < n; });

// ---- 13-1: equivalent fractions with models ----
const fsRead: Gen = (rnd, level) => {
  const [x, y] = pick(rnd, EQ), why = whyEq(x, y);
  return tq(level, `The strips are the same length, and their shaded parts are the same length. The top strip shows ${S(x)}. What fraction does the bottom strip show?`, S(y), eqC(x, y, why), why, { pic: BB(bar(x[1], x[0]), bar(y[1], y[0])) });
};
const fsHow: Gen = (rnd, level) => {
  const [x, y] = pick(rnd, EQ), why = `${why0(x, y)} Count the 1/${y[1]} parts under the shaded part: ${y[0]}.`;
  return nq(level, `The top strip shows ${S(x)}. How many 1/${y[1]} parts of the bottom strip are as long as the shaded part?`, y[0], [[x[0], `${x[0]} is the top number of ${S(x)}; the 1/${y[1]} parts are smaller, so you need more. ${why}`], [y[1], `That is the whole bottom strip. ${why}`], [y[1] - y[0], `That is the part not under the shaded part. ${why}`]], `${y[0]}. ${why}`, { pic: BB(bar(x[1], x[0]), bar(y[1], 0)) });
};
const why0 = (x: Fr, y: Fr) => `The strips are the same length, so ${S(x)} = ${S(y)}.`;
const fsPick: Gen = (rnd, level) => {
  const [x, y] = pick(rnd, EQ.filter(([, b]) => b[1] >= 6)), why = whyEq(x, y), d = y[1];
  return pickB(rnd, level, `Which strip shows a fraction equivalent to ${S(x)}?`, [d, y[0]], `It shows ${S(y)}. ${why}`, ([[[d, x[0]], `It shows ${f(x[0], d)}: the same top number, but 1/${d} parts are smaller.`], [[d, y[0] + 1], `It shows ${f(y[0] + 1, d)}: one part too many.`], [[d, y[0] - 1], `It shows ${f(y[0] - 1, d)}: one part too few.`], [[d, d - y[0]], `It shows ${f(d - y[0], d)}, the size of the white part.`], [[d, y[0] + 2], `It shows ${f(y[0] + 2, d)}: two parts too many.`]] as [[number, number], string][]).filter(([[n, k]]) => k > 0 && k < n && !same([k, n], x)));
};
const fsDen: Gen = (rnd, level) => {
  const [x, y] = pick(rnd, EQ.filter(([a, b]) => b[1] >= 6 && b[0] !== a[1])), why = `${why0(x, y)} The bottom strip has ${y[1]} equal parts, so the bottom number is ${y[1]}.`;
  return nq(level, `Use the strips: ${S(x)} = ${y[0]}/___. What number goes in the blank?`, y[1], [[x[1], `${x[1]} is the bottom number of ${S(x)}; the bottom strip has more parts. ${why}`], [y[0], `${y[0]} counts the shaded parts only. ${why}`], [y[1] + 1, `Count the parts, not the lines. ${why}`]], `${y[1]}. ${why}`, { pic: BB(bar(x[1], x[0]), bar(y[1], y[0])) });
};
/** Two fractions equal to one of the halves family, by their bottom numbers. */
function halves2(rnd: Rnd): [Fr, Fr, Fr] { const b = pick(rnd, HALF), [p, q] = shuffled(rnd, HALF.filter((x) => x !== b && x[1] > 2)); const [u, v] = [p, q].sort((s, t) => s[1] - t[1]); return [b, u, v]; }
/** Options for "which two fractions" questions: the right pair and pairs with one mistake each. */
function pairQ(level: Level, question: string, base: Fr, u: Fr, v: Fr, why: string, extra: Partial<Question> = {}): Question {
  const alts = (x: Fr): Fr[] => [x, [base[0], x[1]], [x[0] + 1, x[1]], [x[0] - 1, x[1]]].filter((y, i, l) => y[0] > 0 && y[0] < y[1] && l.findIndex((z) => z[0] === y[0]) === i) as Fr[];
  const ws: TCand[] = [];
  for (const a of alts(u)) for (const b of alts(v)) {
    if (a === u && b === v) continue;
    const bad = [a, b].filter((y) => !same(y, base)).map(S);
    ws.push([pairS(S(a), S(b)), `${bad.join(" and ")} ${bad.length === 1 ? "is" : "are"} not equivalent to ${S(base)}. ${why}`]);
  }
  ws.sort((p, q) => p[1].indexOf(" and ") - q[1].indexOf(" and "));
  return tq(level, question, pairS(S(u), S(v)), ws, why, extra);
}
const fsPair: Gen = (rnd, level) => {
  const [b, u, v] = halves2(rnd), why = `Each of ${S(u)} and ${S(v)} is half of its strip, like ${S(b)}.`;
  return pairQ(level, `The three strips are the same length. Which two fractions are both equivalent to ${S(b)}?`, b, u, v, why, { pic: BB(bar(b[1], b[0]), bar(u[1], 0), bar(v[1], 0)) });
};
const fsSays: Gen = (rnd, level) => {
  const [x, y] = pick(rnd, EQ.filter(([a, b]) => b[0] !== a[0] && b[1] >= 4)), nm = who(rnd), why = whyEq(x, y), d = y[1];
  const ws = [y[0] + 1, y[0] - 1, d - x[0]].filter((t, i, a) => t > 0 && t < d && t !== y[0] && t !== x[0] && a.indexOf(t) === i);
  return tq(level, `${nm} says ${S(x)} = ${f(x[0], d)} because the top numbers are the same. Use the strips. What is right?`, `No: ${S(x)} = ${S(y)}`, [[`Yes: ${S(x)} = ${f(x[0], d)}`, `The same top number does not make equal fractions: 1/${d} parts are smaller. ${why}`], ...ws.map((t): TCand => [`No: ${S(x)} = ${f(t, d)}`, `${f(t, d)} ends at another place on the strip. ${why}`]), [`No: ${S(x)} = ${f(x[0], x[1] + 1)}`, `That changes the size too. ${why}`]], why, { pic: BB(bar(x[1], x[0]), bar(d, 0)) });
};

const atRead: Gen = (rnd, level) => {
  const [x, y] = pick(rnd, EQ), why = `The same amount of the same whole is shaded, so ${S(x)} = ${S(y)}: model B has ${y[0]} of ${y[1]} equal parts shaded.`;
  return tq(level, `Models A and B are the same size, and the same amount of each is shaded. Model A shows ${S(x)}. What fraction does model B show?`, S(y), eqC(x, y, why), why, { pic: two(formOf(rnd), x, y) });
};
const atHow: Gen = (rnd, level) => {
  const [x, y] = pick(rnd, EQ), why = `Shade parts of B until they cover as much as the shaded part of A: ${y[0]} parts, so ${S(x)} = ${S(y)}.`;
  return nq(level, `Models A and B are the same size. Model A shows ${S(x)}. How many parts of model B must be shaded to show the same amount?`, y[0], [[x[0], `${x[0]} parts of B are smaller than ${x[0]} parts of A. ${why}`], [y[1], `That is all of model B. ${why}`], [y[1] - y[0], `That is the part left white. ${why}`]], `${y[0]}. ${why}`, { pic: two(formOf(rnd), x, [0, y[1]]) });
};
const atPick: Gen = (rnd, level) => {
  const [x, y] = pick(rnd, EQ.filter(([, b]) => b[1] >= 6)), fm = formOf(rnd), d = y[1], why = whyEq(x, y), M = (k: number) => mdl(fm, d, k);
  const ws: [number, string][] = [[x[0], `It shows ${f(x[0], d)}: the same top number, but its parts are smaller.`], [y[0] + 1, `It shows ${f(y[0] + 1, d)}: one part too many.`], [y[0] - 1, `It shows ${f(y[0] - 1, d)}: one part too few.`], [d - y[0], `It shows ${f(d - y[0], d)}, the size of the white part.`], [y[0] + 2, `It shows ${f(y[0] + 2, d)}: two parts too many.`]];
  return pickS(rnd, level, `Which model shows a fraction equivalent to ${S(x)}?`, M(y[0]), `It shows ${S(y)}. ${why}`, ws.filter(([k], i) => k > 0 && k < d && !same([k, d], x) && ws.findIndex(([j]) => j === k) === i).map(([k, w]): [Share, string] => [M(k), w]));
};
const atTrue: Gen = (rnd, level) => {
  const [x, y] = pick(rnd, EQ), why = `Both models are the same size and have the same amount shaded.`;
  return cmpQ(level, `Model A shows ${S(x)} and model B shows ${S(y)}. Which comparison is true?`, x, y, why, { pic: two(formOf(rnd), x, y) });
};
const atFour: Gen = (rnd, level) => {
  return re(() => {
    const [x, y] = pick(rnd, EQ.filter(([, b]) => b[1] >= 4)), cands = shuffled(rnd, [[x[0], y[1]], [x[1] - x[0], x[1]], [y[1] - y[0], y[1]], [y[0] + 1, y[1]], [x[0] + 1, x[1]], [y[0] - 1, y[1]]] as Fr[]);
    const ds: Fr[] = []; for (const c of cands) if (c[0] > 0 && c[0] < c[1] && distinct([x, ...ds, c]) && ds.length < 2) ds.push(c);
    if (ds.length < 2) return undefined;
    const items = shuffled(rnd, [x, y, ...ds]), fm = formOf(rnd), L = (fr: Fr) => "ABCD"[items.indexOf(fr)], [p, q] = [L(x), L(y)].sort();
    const pairs = ["A and B", "A and C", "A and D", "B and C", "B and D", "C and D"].filter((s) => s !== pairS(p, q));
    const val = (l: string) => S(items["ABCD".indexOf(l)]);
    return tq(level, `Which two models show equivalent fractions?`, pairS(p, q), shuffled(rnd, pairs).map((s): TCand => { const [a, , b] = s.split(" "); return [s, `Model ${a} shows ${val(a)} and model ${b} shows ${val(b)}: not the same size.`]; }), `Model ${p} shows ${val(p)} and model ${q} shows ${val(q)}: the same amount of the same whole.`, { pic: { kind: "shares", items: items.map((fr, i) => mdl(fm, fr[1], fr[0], i)) } });
  });
};
const atCut: Gen = (rnd, level) => {
  const [x, y] = pick(rnd, EQM), m = y[1] / x[1], nm = who(rnd), why = `Each of the ${x[1]} parts becomes ${m} pieces: ${x[1]} × ${m} = ${y[1]} pieces in all, and the ${x[0]} shaded parts become ${x[0]} × ${m} = ${y[0]} pieces. The shaded amount does not change.`;
  return tq(level, `${nm} shades ${S(x)} of this rectangle. Then ${nm} cuts every part into ${m} equal pieces. What fraction of the rectangle is shaded now?`, S(y), [[f(x[0], y[1]), `The shaded parts were cut too. ${why}`], [f(y[0], x[1]), `There are more pieces in all now. ${why}`], [f(x[0] + m, y[1]), why], ...eqC(x, y, why)], why, { pic: SP(mdl("down", x[1], x[0])) });
};

const om = (rnd: Rnd, pool = EQM) => { const [x, y] = pick(rnd, pool); return { x, y, r: y[1] / x[1], s: grid1(x[1], y[1] / x[1], x[0], rnd() < 0.5) }; };
const omRead: Gen = (rnd, level) => {
  const { x, y, s } = om(rnd), why = `${x[0]} of the ${x[1]} big parts ${x[0] === 1 ? "is" : "are"} shaded: ${S(x)}. That is ${y[0]} of the ${y[1]} small squares: ${S(y)}.`;
  return tq(level, `Thick lines cut this rectangle into equal parts, and thin lines cut each part into small squares. Which two fractions name the shaded part?`, pairS(S(x), S(y)), [[pairS(S(x), f(x[0], y[1])), `Count the shaded small squares: ${y[0]}. ${why}`], [pairS(S(x), f(y[0] + 1, y[1])), `One square too many. ${why}`], [pairS(f(x[1] - x[0], x[1]), f(y[1] - y[0], y[1])), `That is the white part. ${why}`], [pairS(f(y[0], x[1]), S(y)), `The big parts: ${x[0]} of ${x[1]}. ${why}`]], why, { pic: SP(s) });
};
const omSq: Gen = (rnd, level) => {
  const { x, y, s } = om(rnd), why = `${y[0]} of the ${y[1]} small squares are shaded: ${S(y)}, the same size as ${S(x)}.`;
  return tq(level, `The shaded part is ${S(x)} of the rectangle. What fraction of the small squares is shaded?`, S(y), eqC(x, y, why), why, { pic: SP(s) });
};
const omEach: Gen = (rnd, level) => {
  const { x, y, r, s } = om(rnd), why = `${y[1]} small squares in ${x[1]} equal parts: each part has ${r}. That is why ${x[0]} parts are ${y[0]} squares.`;
  return nq(level, `The model shows ${S(x)} = ${S(y)}. How many small squares are in each of the ${x[1]} parts?`, r, [[y[1], `That is every square of the rectangle. ${why}`], [y[0], `That is the shaded squares. ${why}`], [x[1], `That is the number of parts. ${why}`]], `${r}. ${why}`, { pic: SP(s) });
};
const omTrue: Gen = (rnd, level) => {
  const { x, y, s } = om(rnd), why = `The shaded part is ${x[0]} of ${x[1]} parts and ${y[0]} of ${y[1]} small squares.`, X = S(x);
  const ws = ([[x[0], y[1], "Keeping the top number does not keep the size."], [y[0] - 1, y[1], "One square too few."], [y[0] + 1, y[1], "One square too many."], [y[1] - y[0], y[1], "That is the white part."], [y[0], y[1] + 1, "Count the squares, not the lines."]] as [number, number, string][]).filter(([k, n]) => k > 0 && k < n && !same([k, n], x));
  return tq(level, `Which number sentence is true for the shaded part of this model?`, `${X} = ${S(y)}`, ws.map(([k, n, w]): TCand => [`${X} = ${f(k, n)}`, `${w} ${why}`]), why, { pic: SP(s) });
};
const omWhite: Gen = (rnd, level) => {
  const { x, y, s } = om(rnd, EQM.filter(([, b]) => b[1] >= 6)), wx: Fr = [x[1] - x[0], x[1]], wy: Fr = [y[1] - y[0], y[1]], why = `${wx[0]} of the ${x[1]} parts ${wx[0] === 1 ? "is" : "are"} white: ${S(wx)}. That is ${wy[0]} of the ${y[1]} small squares: ${S(wy)}.`;
  return tq(level, `Which two fractions name the part that is NOT shaded?`, pairS(S(wx), S(wy)), [[pairS(S(x), S(y)), `That is the shaded part. ${why}`], [pairS(S(wx), f(wx[0], y[1])), `Count the white small squares: ${wy[0]}. ${why}`], [pairS(S(wx), f(wy[0] + 1, y[1])), `One square too many. ${why}`], [pairS(S(wx), f(wy[0] - 1, y[1])), `One square too few. ${why}`]].filter(([o]) => !/(^| )0\//.test(o)) as TCand[], why, { pic: SP(s) });
};
const omMore: Gen = (rnd, level) => {
  const { x, y, r, s } = om(rnd, EQM.filter(([a]) => a[0] + 1 < a[1])), nm = who(rnd), x2: Fr = [x[0] + 1, x[1]], y2: Fr = [y[0] + r, y[1]], why = `${r} small squares make 1 part, so ${nm} shades 1 more part: ${S(x2)}, and ${y[0]} + ${r} = ${y2[0]} small squares: ${S(y2)}.`;
  return tq(level, `${nm} shades the ${r} small squares of one more part of this model. Which two fractions name the shaded part now?`, pairS(S(x2), S(y2)), [[pairS(S(x), S(y2)), `The shaded parts went up too. ${why}`], [pairS(f(x[0] + r, x[1]), S(y2)), `Only 1 more part is shaded. ${why}`], [pairS(S(x2), f(y[0] + 1, y[1])), `${r} more squares are shaded, not 1. ${why}`], [pairS(S(x2), S(y)), `The small squares went up too. ${why}`], [pairS(f(x[0] + r, x[1]), f(y[0] + 1, y[1])), why]].filter(([o]) => o.split(" and ").every((t) => { const [k, n] = t.split("/").map(Number); return k < n; })) as TCand[], why, { pic: SP(s) });
};

const idWhich: Gen = (rnd, level) => {
  const [x, y] = pick(rnd, EQM.filter(([a, b]) => b[1] === 2 * a[1])), why = whyEq(x, y);
  return tq(level, `Which fraction is equivalent to ${S(x)}?`, S(y), eqC(x, y, why), why);
};
const idPair: Gen = (rnd, level) => {
  const [x, y] = pick(rnd, EQ), why = whyEq(x, y), X = S(x);
  const more = [...range(1, y[1] - 1).filter((k) => k !== y[0]).map((k): Fr => [k, y[1]]), ...shuffled(rnd, PROPER.filter((z) => z[1] !== x[1] && z[1] !== y[1]))].map((z): TCand => [S(z), `${S(z)} is not the same size as ${X}. ${why}`]);
  return tq(level, `Which pair of fractions is equivalent?`, pairS(X, S(y)), [...eqC(x, y, why), ...more].filter(([o]) => !same([Number(o.split("/")[0]), Number(o.split("/")[1])], x)).map(([o, w]): TCand => [pairS(X, o), w]), why);
};
const idDown: Gen = (rnd, level) => {
  const [x, y] = pick(rnd, EQ.filter(([a, b]) => b[0] !== a[0] && a[1] >= 3)), why = `${whyEq(x, y)} So ${S(y)} is ${S(x)}.`, b = x[1];
  return tq(level, `Which fraction is equivalent to ${S(y)}?`, S(x), [[f(y[0], b), `Keeping the top number does not keep the size: 1/${b} parts are bigger. ${why}`], [f(x[0] + 1, b), `One part too many. ${why}`], [f(x[0] - 1, b), `One part too few. ${why}`], [f(b - x[0], b), `That is the rest of the whole. ${why}`], [f(x[0], y[1]), `The bottom number must be ${b}: parts of 1/${b}. ${why}`], [f(x[0], y[1] + 1), why]], why);
};
const idHalf: Gen = (rnd, level) => {
  const [b, x] = shuffled(rnd, HALF), why = `${x[0]} is half of ${x[1]}, so ${S(x)} is half of the whole, like ${S(b)}.`;
  const no = shuffled(rnd, [3, 4, 6, 8].flatMap((n) => Array.from({ length: n - 1 }, (_, i) => [i + 1, n]).filter(([k]) => 2 * k !== n)));
  return tq(level, `Which fraction is equivalent to ${S(b)}?`, S(x), no.map(([k, n]): TCand => [f(k, n), `${f(k, n)} is not half of the whole: ${k} is not half of ${n}. ${why}`]), why);
};
const idThree: Gen = (rnd, level) => {
  const l = shuffled(rnd, HALF).slice(0, 3).sort((a, b) => a[1] - b[1]), why = `Each fraction is half of the whole: its top number is half of its bottom number.`;
  const ch = (i: number, k: number) => lst(l.map((x, j) => (j === i ? [k, x[1]] : x)));
  return tq(level, `Which list shows three fractions that are all equivalent?`, lst(l), [[ch(2, l[2][0] - 1), `${f(l[2][0] - 1, l[2][1])} is not half. ${why}`], [ch(1, l[0][0]), `Keeping the top number does not keep the size. ${why}`], [ch(2, l[2][0] + 1), `${f(l[2][0] + 1, l[2][1])} is more than half. ${why}`], [ch(1, l[1][0] - 1), `${f(l[1][0] - 1, l[1][1])} is less than half. ${why}`]].filter(([o]) => !/(^| )0\//.test(o)) as TCand[], why);
};
const idSays: Gen = (rnd, level) => {
  const nm = who(rnd), [x, y] = pick(rnd, EQ.filter(([a, b]) => a[0] !== b[0]));
  if (rnd() < 0.5) {
    const why = whyEq(x, y);
    return tq(level, `${nm} says ${S(x)} and ${S(y)} are equivalent. Is ${nm} right?`, `Yes: they are the same size`, [[`No: the top numbers are different`, `Different numbers can name the same size. ${why}`], [`No: ${S(y)} has more parts`, `Its parts are smaller, so it is the same size. ${why}`], [`Yes: ${y[0]} is more than ${x[0]}`, `More parts do not make equal fractions; the size does. ${why}`]], why);
  }
  const z: Fr = [x[0], y[1]], why = `1/${y[1]} parts are smaller than 1/${x[1]} parts, so ${x[0]} of them make less: ${S(x)} = ${S(y)}.`;
  return tq(level, `${nm} says ${S(x)} and ${S(z)} are equivalent. Is ${nm} right?`, `No: ${S(z)} is less than ${S(x)}`, [[`Yes: the top numbers are the same`, `The same top number does not make equal fractions. ${why}`], [`Yes: they are the same size`, `They are not the same size. ${why}`], [`No: ${S(z)} is more than ${S(x)}`, `Its parts are smaller, so it is less. ${why}`]], why);
};

const ofBlank: Gen = (rnd, level) => {
  const { x, y, s } = om(rnd), why = `Count the shaded small squares: ${y[0]} of ${y[1]}. So ${S(x)} = ${S(y)}.`;
  return nq(level, `Use the model: ${S(x)} = ___/${y[1]}. What number goes in the blank?`, y[0], [[x[0], `${x[0]} counts the big parts, not the small squares. ${why}`], [y[1], `That is all the small squares. ${why}`], [y[1] - y[0], `That is the white squares. ${why}`], [x[0] + y[1] - x[1], `Adding the same number to the top and the bottom changes the size. ${why}`]], `${y[0]}. ${why}`, { pic: SP(s) });
};
const ofDen: Gen = (rnd, level) => {
  const { x, y, s } = om(rnd), why = `The rectangle has ${y[1]} small squares in all. So ${S(x)} = ${S(y)}.`;
  return nq(level, `Use the model: ${S(x)} = ${y[0]}/___. What number goes in the blank?`, y[1], [[x[1], `${x[1]} counts the big parts. ${why}`], [y[0], `That is the shaded squares only. ${why}`], [y[1] - y[0], `That is the white squares only. ${why}`]], `${y[1]}. ${why}`, { pic: SP(s) });
};
const ofCutN: Gen = (rnd, level) => {
  const [x, y] = pick(rnd, EQM), r = y[1] / x[1], nm = who(rnd), why = `Each shaded part becomes ${r} pieces: ${x[0]} × ${r} = ${y[0]} shaded pieces.`;
  return nq(level, `${nm} cuts each part of this model into ${r} equal pieces. How many of the pieces are shaded then?`, y[0], [[x[0], `The shaded parts are cut too. ${why}`], [x[0] + r, `Each of the ${x[0]} parts gives ${r} pieces: multiply. ${why}`], [y[1], `That is all the pieces. ${why}`], [y[1] - y[0], `That is the white pieces. ${why}`]], `${y[0]}. ${why}`, { pic: SP(grid1(x[1], r, x[0], rnd() < 0.5, false)) });
};
const ofCutF: Gen = (rnd, level) => {
  const [x, y] = pick(rnd, EQM), r = y[1] / x[1], nm = who(rnd), why = `${x[1]} parts × ${r} = ${y[1]} pieces, ${x[0]} × ${r} = ${y[0]} of them shaded: ${S(y)} = ${S(x)}.`;
  return tq(level, `${nm} cuts each part of this model into ${r} equal pieces. Which fraction names the shaded part then?`, S(y), [[f(x[0], y[1]), `The shaded parts are cut too. ${why}`], [f(y[0], x[1]), `There are ${y[1]} pieces in all now. ${why}`], ...eqC(x, y, why)], why, { pic: SP(grid1(x[1], r, x[0], rnd() < 0.5, false)) });
};
const ofBack: Gen = (rnd, level) => {
  const { x, y, s } = om(rnd, EQM.filter(([a]) => a[1] >= 3)), why = `${x[0]} of the ${x[1]} parts ${x[0] === 1 ? "is" : "are"} shaded, so ${S(y)} = ${S(x)}.`, b = x[1];
  return tq(level, `This model shows ${S(y)}. The thick lines cut it into ${b} equal parts. Which fraction with ${b} as its bottom number is equal to ${S(y)}?`, S(x), [[f(y[0], b), `${y[0]} counts small squares, not parts. ${why}`], [f(x[0] + 1, b), `One part too many. ${why}`], [f(x[0] - 1, b), `One part too few. ${why}`], [f(b - x[0], b), `That is the white part. ${why}`], [f(x[0], y[1]), `The bottom number counts the big parts: ${b}. ${why}`], [f(y[1] - y[0], y[1]), `That is the white squares. ${why}`]], why, { pic: SP(s) });
};
const ofWhite: Gen = (rnd, level) => {
  const { x, y, s } = om(rnd), w = y[1] - y[0], why = `${w} of the ${y[1]} small squares are white, so ${f(x[1] - x[0], x[1])} = ${f(w, y[1])}.`;
  return nq(level, `Use the model: the part NOT shaded is ${f(x[1] - x[0], x[1])} = ___/${y[1]}. What number goes in the blank?`, w, [[y[0], `That is the shaded squares. ${why}`], [x[1] - x[0], `That counts big parts, not small squares. ${why}`], [y[1], `That is all the squares. ${why}`]], `${w}. ${why}`, { pic: SP(s) });
};

// ---- 13-2: equivalent fractions on number lines ----
const dotLines = (x: Fr, y: Fr, top: Partial<FLine> = {}, bot: Partial<FLine> = {}, to = 1) => LN({ n: x[1], to, ...top }, { n: y[1], to, ...bot });
const lineWhy = (x: Fr, y: Fr) => `The lines are the same length. ${S(x)} is ${sp(x[0])} of 1/${x[1]} from 0, the same place as ${sp(y[0])} of 1/${y[1]}: ${S(x)} = ${S(y)}.`;
const lineC = (x: Fr, y: Fr, why: string): TCand[] => [[f(x[0], y[1]), `Count the spaces of the bottom line. ${why}`], [f(y[0], y[1] + 1), `Count the spaces, not the ticks. ${why}`], [f(y[1] - y[0], y[1]), `Count from 0, not back from 1. ${why}`], [f(y[0] + 1, y[1]), `0 is not a space; count the spaces. ${why}`], [f(y[0] - 1, y[1]), why]];
const nlDot: Gen = (rnd, level) => {
  const [x, y] = pick(rnd, EQ), why = lineWhy(x, y);
  return tq(level, `The red dots on the two number lines are at the same place. The top dot is at ${S(x)}. What fraction is at the bottom dot?`, S(y), lineC(x, y, why), why, { pic: dotLines(x, y, { dot: x[0] }, { dot: y[0] }) });
};
const nlPt: Gen = (rnd, level) => {
  const [x, y] = pick(rnd, EQ.filter(([, b]) => b[1] >= 4)), P = ptsOf(rnd, y[0], y[1], [x[0], y[0] + 1, y[0] - 1, y[1] - y[0]]), why = lineWhy(x, y);
  return tq(level, `Which point on the bottom line is at the same place as ${S(x)}?`, ptName(P, y[0]), P.filter(([t]) => t !== y[0]).map(([t, l]): TCand => [`Point ${l}`, `Point ${l} is at ${atText(t, y[1])}. ${why}`]), why, { pic: dotLines(x, y, { dot: x[0], labs: [x[0]] }, { pts: P }) });
};
const nlWhich: Gen = (rnd, level) => {
  const [x, y] = pick(rnd, EQ.filter(([, b]) => b[1] >= 4)), why = lineWhy(x, y);
  return tq(level, `Use the number lines. Which fraction is equivalent to ${S(x)}?`, S(y), eqC(x, y, why), why, { pic: dotLines(x, y, { labs: [x[0]] }) });
};
const nlSays: Gen = (rnd, level) => {
  const [x, y] = pick(rnd, EQ.filter(([, b]) => b[1] >= 4)), nm = who(rnd), t = pick(rnd, [y[0], y[0], x[0], y[0] + 1, y[0] - 1].filter((k) => k > 0 && k < y[1])), z: Fr = [t, y[1]];
  const q = `${nm} says the two red dots show equivalent fractions: ${S(x)} and ${S(z)}. Is ${nm} right?`, pic = dotLines(x, z, { dot: x[0] }, { dot: t });
  if (t === y[0]) { const why = lineWhy(x, y); return tq(level, q, `Yes: the dots are at the same place`, [[`No: ${S(x)} is greater`, `The dots are at the same place. ${why}`], [`No: ${S(z)} is greater`, `The dots are at the same place. ${why}`], [`No: the bottom numbers are different`, `Different bottom numbers can name the same place. ${why}`]], why, { pic }); }
  const gt = t > y[0], why = `The bottom dot is ${gt ? "to the right of" : "to the left of"} the top dot, so ${S(z)} ${gt ? ">" : "<"} ${S(x)}. ${S(x)} = ${S(y)}.`;
  return tq(level, q, `No: ${S(z)} is ${gt ? "greater" : "less"}`, [[`Yes: the dots are at the same place`, `They are not at the same place. ${why}`], [`No: ${S(z)} is ${gt ? "less" : "greater"}`, `Look which dot is farther to the right. ${why}`], [`Yes: the top numbers are the same`, `The same top number does not make equal fractions. ${why}`], [`Yes: ${S(z)} is close to ${S(x)}`, `Close is not the same place. ${why}`]].filter(([o]) => !(o.startsWith("Yes: the top") && t !== x[0])) as TCand[], why, { pic });
};
const nlThree: Gen = (rnd, level) => {
  const [b, u, v] = halves2(rnd), why = `${S(u)} and ${S(v)} are halfway from 0 to 1, at the same place as ${S(b)}.`;
  return pairQ(level, `The three number lines are the same length. Which fractions on the other lines are at the same place as ${S(b)}?`, b, u, v, why, { pic: LN({ n: b[1], to: 1, dot: b[0] }, { n: u[1], to: 1 }, { n: v[1], to: 1 }) });
};
const nlTwo: Gen = (rnd, level) => {
  const b = pick(rnd, [2, 3, 4]), a = int(rnd, b + 1, 2 * b - 1), x: Fr = [a, b], y: Fr = [2 * a, 2 * b], why = `Each 1/${b} of the top line is 2 spaces of 1/${2 * b} below it, so ${S(x)} = ${S(y)}.`;
  return tq(level, `These number lines go from 0 to 2. The top dot is at ${S(x)}. What fraction is at the bottom dot?`, S(y), [[f(a, 2 * b), `Count the spaces of the bottom line. ${why}`], [f(2 * a - 2 * b, 2 * b), `Count from 0, not from 1. ${why}`], [f(2 * a, 4 * b), `The bottom number counts the parts of ONE whole: ${2 * b}. ${why}`], [f(2 * a + 1, 2 * b), why]], why, { pic: dotLines(x, y, { dot: a }, { dot: 2 * a }, 2) });
};

const nfBlank: Gen = (rnd, level) => {
  const [x, y] = pick(rnd, EQ), why = lineWhy(x, y);
  return nq(level, `Use the number lines: ${S(x)} = ___/${y[1]}. What number goes in the blank?`, y[0], [[x[0], `Count the spaces of the bottom line. ${why}`], [y[1], `That is all the spaces to 1. ${why}`], [y[0] + 1, `Count the spaces, not the ticks. ${why}`], [x[0] + y[1] - x[1], `Adding the same number to the top and the bottom changes the size. ${why}`]], `${y[0]}. ${why}`, { pic: dotLines(x, y, { dot: x[0], labs: [x[0]] }, { ask: y[0] }) });
};
const nfBox: Gen = (rnd, level) => {
  const [x, y] = pick(rnd, EQ), why = lineWhy(x, y);
  return tq(level, `The box on the bottom line is under ${S(x)}. What fraction goes in the box?`, S(y), lineC(x, y, why), why, { pic: dotLines(x, y, { labs: [x[0]], dot: x[0] }, { ask: y[0] }) });
};
const nfDen: Gen = (rnd, level) => {
  const [x, y] = pick(rnd, EQ.filter(([a, b]) => b[0] !== a[1])), why = `The bottom line is cut into ${y[1]} equal spaces from 0 to 1, so ${S(x)} = ${S(y)}.`;
  return nq(level, `Use the number lines: ${S(x)} = ${y[0]}/___. What number goes in the blank?`, y[1], [[x[1], `That is the top line's bottom number. ${why}`], [y[0], `That counts the spaces to the dot only. ${why}`], [y[1] + 1, `Count the spaces, not the ticks. ${why}`]], `${y[1]}. ${why}`, { pic: dotLines(x, y, { dot: x[0], labs: [x[0]] }, { dot: y[0] }) });
};
const nfDown: Gen = (rnd, level) => {
  const [x, y] = pick(rnd, EQ.filter(([a, b]) => a[0] !== b[0])), why = `${S(y)} is at the same place as ${sp(x[0])} of 1/${x[1]}: ${S(y)} = ${S(x)}.`;
  return nq(level, `Use the number lines: ${S(y)} = ___/${x[1]}. What number goes in the blank?`, x[0], [[y[0], `Count the spaces of the bottom line. ${why}`], [x[1], `That is all the spaces to 1. ${why}`], [x[1] - x[0], `Count from 0, not back from 1. ${why}`]], `${x[0]}. ${why}`, { pic: dotLines(y, x, { dot: y[0], labs: [y[0]] }, { ask: x[0] }) });
};
const nfPast: Gen = (rnd, level) => {
  const b = pick(rnd, [2, 3, 4]), a = int(rnd, b + 1, 2 * b - 1), why = `Each 1/${b} is 2 spaces of 1/${2 * b}: ${a} × 2 = ${2 * a}, so ${f(a, b)} = ${f(2 * a, 2 * b)}.`;
  return nq(level, `Use the number lines: ${f(a, b)} = ___/${2 * b}. What number goes in the blank?`, 2 * a, [[a, `Count the spaces of the bottom line. ${why}`], [2 * a - 2 * b, `Count from 0, not from 1. ${why}`], [2 * b, `That is the spaces to 1 only. ${why}`], [2 * a + 1, `Count the spaces, not the ticks. ${why}`]], `${2 * a}. ${why}`, { pic: dotLines([a, b], [2 * a, 2 * b], { dot: a, labs: [a] }, { ask: 2 * a }, 2) });
};
/** "1/2 = ___/4 = ___/8": two blanks. */
function twoBlanks(level: Level, question: string, b: Fr, u: Fr, v: Fr, why: string, extra: Partial<Question> = {}): Question {
  const ws: TCand[] = ([[b[0], b[0], "Keeping the top number does not keep the size."], [v[0], u[0], "The numbers are swapped."], [u[0], v[0] + 1, `${f(v[0] + 1, v[1])} is one part too many.`], [u[0] - 1, v[0] - 1, "Each is one part too few."], [u[0] + 1, v[0], `${f(u[0] + 1, u[1])} is one part too many.`]] as [number, number, string][])
    .filter(([p, q]) => p > 0 && q > 0 && !(p === u[0] && q === v[0])).map(([p, q, w]): TCand => [pairS(p, q), `${w} ${why}`]);
  return tq(level, question, pairS(u[0], v[0]), ws, why, extra);
}
const nfTwo: Gen = (rnd, level) => {
  const [b, u, v] = halves2(rnd), why = `Each fraction is halfway from 0 to 1: ${S(u)} and ${S(v)} are at the same place as ${S(b)}.`;
  return twoBlanks(level, `Use the number lines: ${S(b)} = ___/${u[1]} = ___/${v[1]}. Which numbers go in the blanks?`, b, u, v, why, { pic: LN({ n: b[1], to: 1, dot: b[0], labs: [b[0]] }, { n: u[1], to: 1 }, { n: v[1], to: 1 }) });
};

const ngPt: Gen = (rnd, level) => {
  const [x, y] = pick(rnd, EQ.filter(([, b]) => b[1] >= 4)), nm = who(rnd), P = ptsOf(rnd, y[0], y[1], [x[0], y[0] + 1, y[1] - y[0], y[0] - 1]), why = lineWhy(x, y);
  return tq(level, `${nm} graphed ${S(x)} on the top line. Which point should ${nm} mark on the bottom line for an equivalent fraction?`, ptName(P, y[0]), P.filter(([t]) => t !== y[0]).map(([t, l]): TCand => [`Point ${l}`, `Point ${l} is at ${atText(t, y[1])}. ${why}`]), why, { pic: dotLines(x, y, { dot: x[0], labs: [x[0]] }, { pts: P }) });
};
const ngHops: Gen = (rnd, level) => {
  const [x, y] = pick(rnd, EQ), nm = who(rnd), why = lineWhy(x, y);
  return nq(level, `${nm} hops from 0 along the bottom line to the place of ${S(x)}. How many hops of 1/${y[1]} does ${nm} make?`, y[0], [[x[0], `Hops of 1/${y[1]} are ${y[1] > x[1] ? "shorter" : "longer"} than 1/${x[1]}. ${why}`], [y[1], `That is all the way to 1. ${why}`], [y[0] + 1, `Count the hops, not the ticks. ${why}`]], `${y[0]}. ${why}`, { pic: dotLines(x, y, { dot: x[0], labs: [x[0]] }) });
};
const ngOne: Gen = (rnd, level) => {
  const [x, y] = pick(rnd, EQ.filter(([, b]) => b[1] >= 4)), nm = who(rnd), P = ptsOf(rnd, y[0], y[1], [x[0], y[0] + 1, y[1] - y[0], y[0] - 1]), why = `This line is cut into ${pl(y[1])}. ${whyEq(x, y)}`;
  return tq(level, `${nm} wants to graph a fraction equivalent to ${S(x)} on this number line. Which point should ${nm} mark?`, ptName(P, y[0]), P.filter(([t]) => t !== y[0]).map(([t, l]): TCand => [`Point ${l}`, `Point ${l} is at ${atText(t, y[1])}. ${why}`]), why, { pic: FL1({ n: y[1], to: 1, pts: P }) });
};
const ngWrong: Gen = (rnd, level) => re(() => {
  const [x, y] = pick(rnd, EQ.filter(([, b]) => b[1] >= 4)), D: [string, number][] = [["Kept the same top number", x[0]], ["Went one space too far", y[0] + 1], ["Counted back from 1", y[1] - y[0]], ["Nothing: the dot is right", y[0]]];
  if (new Set(D.map(([, t]) => t)).size < 4 || D.some(([, t]) => t <= 0 || t >= y[1])) return undefined;
  const nm = who(rnd), [w, t] = pick(rnd, D), why = lineWhy(x, y);
  return tq(level, `${nm} graphs a fraction equivalent to ${S(x)} on the bottom line. What did ${nm} do?`, w, D.filter(([o]) => o !== w).map(([o, u]): TCand => [o, `The dot is at ${f(t, y[1])}, ${u === y[0] ? "not at the right place" : `not at ${f(u, y[1])}`}. ${why}`]), `The dot is at ${f(t, y[1])}. ${why}`, { pic: dotLines(x, y, { dot: x[0], labs: [x[0]] }, { dot: t }) });
});
const ngTwo: Gen = (rnd, level) => {
  const b = pick(rnd, [2, 3, 4]), a = int(rnd, b + 1, 2 * b - 1), d = 2 * b, T = 2 * d, nm = who(rnd), P = ptsOf(rnd, 2 * a, T, [a, 2 * a + 1, 2 * a - 1, 2 * a - d]), why = `This line is cut into ${pl(d)}: ${f(a, b)} = ${f(2 * a, d)}, ${2 * a} spaces from 0.`;
  return tq(level, `${nm} wants to graph a fraction equivalent to ${f(a, b)} on this number line from 0 to 2. Which point should ${nm} mark?`, ptName(P, 2 * a), P.filter(([t]) => t !== 2 * a).map(([t, l]): TCand => [`Point ${l}`, `Point ${l} is ${sp(t)} of 1/${d} from 0. ${why}`]), why, { pic: FL1({ n: d, to: 2, pts: P }) });
};
const ngSee: Gen = (rnd, level) => {
  const [x, y] = pick(rnd, EQ), nm = who(rnd), why = whyEq(x, y);
  return tq(level, `${nm} graphs ${S(x)} and ${S(y)} on the same number line from 0 to 1. What does ${nm} see?`, `The two points are at the same place`, [[`The point of ${S(y)} is to the right of ${S(x)}`, `${S(y)} has more parts, but they are smaller. ${why}`], [`The point of ${S(y)} is to the left of ${S(x)}`, `${S(y)} is not less. ${why}`], [`The two points are 1 space apart`, `They are not apart at all. ${why}`]], why);
};

const feBlank: Gen = (rnd, level) => {
  const [x, y] = pick(rnd, EQM.filter(([a, b]) => b[1] === 2 * a[1])), why = `Each 1/${x[1]} is 2 parts of 1/${y[1]}: ${x[0]} × 2 = ${y[0]}.`;
  return nq(level, `${S(x)} = ___/${y[1]}. What number goes in the blank?`, y[0], [[x[0], `Keeping the top number does not keep the size. ${why}`], [x[0] + y[1] - x[1], `Adding the same number to the top and the bottom changes the size. ${why}`], [y[1], `That is the whole. ${why}`]], `${y[0]}. ${why}`);
};
const feUp: Gen = (rnd, level) => {
  const [x, y] = pick(rnd, EQM.filter(([a, b]) => b[1] === 2 * a[1])), why = `2 parts of 1/${y[1]} make 1/${x[1]}: ${y[0]} ÷ 2 = ${x[0]}.`;
  return nq(level, `___/${x[1]} = ${S(y)}. What number goes in the blank?`, x[0], [[y[0], `Keeping the top number does not keep the size. ${why}`], [y[0] - (y[1] - x[1]), `Taking the same number from the top and the bottom changes the size. ${why}`], [x[1], `That is the whole. ${why}`]], `${x[0]}. ${why}`);
};
const feDen: Gen = (rnd, level) => {
  const [x, y] = pick(rnd, EQ.filter(([a, b]) => b[0] !== a[1] && b[0] !== a[0])), why = `${S(x)} = ${S(y)}: ${sp(y[0], "part")} of 1/${y[1]} ${y[0] === 1 ? "is" : "are"} as much as ${sp(x[0], "part")} of 1/${x[1]}.`;
  return nq(level, `${S(x)} = ${y[0]}/___. What number goes in the blank?`, y[1], [[x[1], `Keeping the bottom number does not keep the size. ${why}`], [x[1] + y[0] - x[0], `Adding the same number to the top and the bottom changes the size. ${why}`], [y[0], why]], `${y[1]}. ${why}`);
};
const feStory: Gen = (rnd, level) => {
  const [x, y] = pick(rnd, EQ), [a, b] = nm3(rnd), food = pick(rnd, FOODS), why = `The ${food}s are the same size, so ${b} eats ${S(y)} = ${S(x)}: ${y[0]} pieces.`;
  return nq(level, `${a} eats ${S(x)} of a ${food}. ${b} eats the same amount of a ${food} of the same size, cut into ${y[1]} equal pieces. How many pieces does ${b} eat?`, y[0], [[x[0], `The pieces are a different size, so the number changes. ${why}`], [y[1], `That is the whole ${food}. ${why}`], [y[1] - y[0], `That is what is left. ${why}`]], `${y[0]}. ${why}`);
};
const feTwo: Gen = (rnd, level) => {
  const [b, u, v] = halves2(rnd), why = `Each fraction is half of the whole: half of ${u[1]} is ${u[0]}, half of ${v[1]} is ${v[0]}.`;
  return twoBlanks(level, `${S(b)} = ___/${u[1]} = ___/${v[1]}. Which numbers go in the blanks?`, b, u, v, why);
};
const feTop: Gen = (rnd, level) => {
  const [x, y] = pick(rnd, EQ.filter(([a, b]) => b[0] !== a[0])), why = `${S(y)} = ${S(x)}: ${sp(y[0], "part")} of 1/${y[1]} are as much as ${sp(x[0], "part")} of 1/${x[1]}.`;
  return tq(level, `Which fraction is equivalent to ${S(x)} and has ${y[0]} as its top number?`, S(y), [[f(y[0], x[1]), `Keeping the bottom number does not keep the size. ${why}`], [f(y[0], x[1] + y[0] - x[0]), `Adding the same number to the top and the bottom changes the size. ${why}`], [f(y[0], y[1] + 1), why], [f(y[0], y[1] - 1), why]], why);
};

// ---- 13-3 and 13-4: same bottom number, same top number ----
const sameDen = (rnd: Rnd, n0 = 4, gap = 1): [Fr, Fr] => re(() => { const n = pick(rnd, DEN.filter((d) => d >= n0)), a = int(rnd, 1, n - 1), b = int(rnd, 1, n - 1); return Math.abs(a - b) >= gap ? [[a, n], [b, n]] as [Fr, Fr] : undefined; });
const sameNum = (rnd: Rnd): [Fr, Fr] => re(() => { const k = pick(rnd, [1, 2, 3]), [a, b] = shuffled(rnd, DEN.filter((d) => d > k)); return a && b ? [[k, a], [k, b]] as [Fr, Fr] : undefined; });
const denWhy = (x: Fr, y: Fr) => { const [p, q] = cmpv(x, y) > 0 ? [x, y] : [y, x]; return `The parts are the same size (1/${x[1]}), and ${p[0]} parts are more than ${q[0]}: ${S(p)} > ${S(q)}.`; };
const numWhy = (x: Fr, y: Fr) => { const [p, q] = cmpv(x, y) > 0 ? [x, y] : [y, x]; return `Both have ${sp(x[0], "part")}, and 1/${p[1]} parts are bigger than 1/${q[1]} parts: ${S(p)} > ${S(q)}.`; };
const anyWhy = (x: Fr, y: Fr) => (x[1] === y[1] ? denWhy(x, y) : x[0] === y[0] ? numWhy(x, y) : `${S(x)} ${cmpv(x, y) > 0 ? ">" : "<"} ${S(y)}.`);

const cmBars: Gen = (rnd, level) => {
  const [x, y] = sameDen(rnd);
  return cmpQ(level, `The top bar shows ${S(x)} and the bottom bar shows ${S(y)}. Which comparison is true?`, x, y, denWhy(x, y), { pic: BB(bar(x[1], x[0], false), bar(y[1], y[0], false)) });
};
const cmPick: Gen = (rnd, level) => {
  const n = pick(rnd, [6, 8]), more = rnd() < 0.5, k = more ? int(rnd, 3, n - 2) : int(rnd, 2, n - 3), fm = formOf(rnd), right = more ? int(rnd, k + 1, n - 1) : int(rnd, 1, k - 1);
  const ws = (more ? [k, k - 1, k - 2] : [k, k + 1, k + 2]).map((j): [Share, string] => [mdl(fm, n, j), j === k ? `It shows ${f(k, n)}: the same, not ${more ? "more" : "less"}.` : `It shows ${f(j, n)}: ${j} parts are ${more ? "fewer" : "more"} than ${k}.`]);
  return pickS(rnd, level, `Which model shows a fraction ${more ? "greater" : "less"} than ${f(k, n)}?`, mdl(fm, n, right), `It shows ${f(right, n)}: parts of the same size, and ${right} ${more ? ">" : "<"} ${k}.`, ws);
};
const cmMore: Gen = (rnd, level) => {
  const [x, y] = sameDen(rnd, 4, 2), [p, q] = cmpv(x, y) > 0 ? [x, y] : [y, x], why = `${p[0]} − ${q[0]} = ${p[0] - q[0]}: then both bars have ${p[0]} parts of 1/${p[1]}.`, top = p === x;
  return nq(level, `The bars are the same length. How many more parts of 1/${p[1]} must be shaded on the ${top ? "bottom" : "top"} bar to make it equal to the ${top ? "top" : "bottom"} bar?`, p[0] - q[0], [[p[0], `That is the ${top ? "top" : "bottom"} bar's shaded parts. ${why}`], [p[1] - q[0], `That would fill the whole bar. ${why}`], [p[0] + q[0], `Subtract, do not add. ${why}`]], `${p[0] - q[0]}. ${why}`, { pic: BB(bar(x[1], x[0]), bar(y[1], y[0])) });
};
const cmReason: Gen = (rnd, level) => {
  const [x, y] = sameDen(rnd), [p, q] = cmpv(x, y) > 0 ? [x, y] : [y, x], why = denWhy(x, y);
  return tq(level, `Why is ${S(p)} greater than ${S(q)}?`, `The parts are the same size, and ${p[0]} > ${q[0]}`, [[`The parts of ${S(p)} are bigger`, `Both are cut into ${pl(p[1])}: the parts are the same size. ${why}`], [`${S(p)} has more parts in the whole`, `Both wholes have ${p[1]} parts. ${why}`], [`The bottom numbers are the same, so they are equal`, `The same bottom number means parts of the same size, not the same fraction. ${why}`]], why, { pic: BB(bar(p[1], p[0]), bar(q[1], q[0])) });
};
const cmBetween: Gen = (rnd, level) => {
  const n = pick(rnd, [6, 8]), a = int(rnd, 1, n - 4), b = int(rnd, a + 2, n - 1), m = int(rnd, a + 1, b - 1), why = `${f(m, n)} is between: ${a} < ${m} < ${b}, and the parts are the same size.`;
  return pickB(rnd, level, `Which bar shows a fraction between ${f(a, n)} and ${f(b, n)}?`, [n, m], why, [[[n, a], `It shows ${f(a, n)}, an end, not between.`], [[n, b], `It shows ${f(b, n)}, an end, not between.`], [[n, b + 1], `It shows ${f(b + 1, n)}, more than ${f(b, n)}.`], [[n, a - 1], `It shows ${f(a - 1, n)}, less than ${f(a, n)}.`]]);
};
const cmPaint: Gen = (rnd, level) => {
  const [x, y] = sameDen(rnd), [a, b] = nm3(rnd), why = denWhy(x, y);
  return whoQ(level, `${a} paints ${S(x)} of a fence. ${b} paints ${S(y)} of a fence of the same size. Who paints more?`, a, x, b, y, "paints more", why);
};

const cdTrue: Gen = (rnd, level) => { const [x, y] = sameDen(rnd, 3); return cmpQ(level, `Which comparison is true?`, x, y, denWhy(x, y)); };
const cdPast = (great: boolean): Gen => (rnd, level) => {
  const n = pick(rnd, [6, 8]), k = great ? int(rnd, 3, n - 2) : int(rnd, 2, n - 3), r = great ? int(rnd, k + 1, n - 1) : int(rnd, 1, k - 1), ws = great ? [k, k - 1, k - 2] : [k, k + 1, k + 2];
  return tq(level, `Which fraction is ${great ? "greater" : "less"} than ${f(k, n)}?`, f(r, n), ws.map((j): TCand => [f(j, n), j === k ? `That is the same fraction, not ${great ? "greater" : "less"}. The parts are the same size: compare the top numbers.` : `${j} ${great ? "<" : ">"} ${k}: it is ${great ? "less" : "greater"}. The parts are the same size: compare the top numbers.`]), `${r} ${great ? ">" : "<"} ${k}, and the parts are the same size.`);
};
const cdCould: Gen = (rnd, level) => {
  const n = pick(rnd, [6, 8]), k = int(rnd, 3, n - 2), r = int(rnd, k + 1, n - 1), why = `The parts are the same size, so the top number must be more than ${k}.`;
  return nq(level, `___/${n} > ${f(k, n)}. Which number could go in the blank?`, r, [[k, `${f(k, n)} is equal, not greater. ${why}`], [k - 1, `${f(k - 1, n)} is less. ${why}`], [k - 2, `${f(k - 2, n)} is less. ${why}`]], `${r}. ${why}`);
};
const cdRead: Gen = (rnd, level) => { const [x, y] = sameDen(rnd), [a, b] = nm3(rnd); return whoQ(level, `${a} reads ${S(x)} of a book. ${b} reads ${S(y)} of the same book. Who reads more?`, a, x, b, y, "reads more", denWhy(x, y)); };
/** "Which comparison is NOT true?": three true sentences and one false. */
function notQ(level: Level, pairs: [Fr, Fr][], bad: [Fr, Fr], why: (x: Fr, y: Fr) => string): Question {
  const sent = ([x, y]: [Fr, Fr], t: boolean) => { const c = cmpv(x, y), r = c === 0 ? "=" : c > 0 ? ">" : "<", w = c === 0 ? ">" : r === ">" ? "<" : ">"; return `${S(x)} ${t ? r : w} ${S(y)}`; };
  return tq(level, `Which comparison is NOT true?`, sent(bad, false), pairs.map((p): TCand => [sent(p, true), `It is true. ${why(p[0], p[1])}`]), `It is false. ${why(bad[0], bad[1])}`);
}
const cdNot: Gen = (rnd, level) => re(() => {
  const ps = [sameDen(rnd), sameDen(rnd), sameDen(rnd), sameDen(rnd)];
  return new Set(ps.map((p) => lst(p))).size === 4 ? notQ(level, ps.slice(1), ps[0], denWhy) : undefined;
});
const cdMid: Gen = (rnd, level) => {
  const n = pick(rnd, [6, 8]), a = int(rnd, 1, n - 3), why = `The parts are the same size: the top number must be between ${a} and ${a + 2}.`;
  return nq(level, `${f(a, n)} < ___/${n} < ${f(a + 2, n)}. Which number could go in the blank?`, a + 1, [[a, `${f(a, n)} is not more than itself. ${why}`], [a + 2, `${f(a + 2, n)} is not less than itself. ${why}`], [a + 3, `That is past ${f(a + 2, n)}. ${why}`]], `${a + 1}. ${why}`);
};

const clTwo: Gen = (rnd, level) => {
  const [x, y] = sameDen(rnd), why = `${S(x)} is ${sp(x[0])} from 0 and ${S(y)} is ${sp(y[0])}: farther right is greater.`;
  return cmpQ(level, `Point A is at ${S(x)} and point B is at ${S(y)}. Which comparison is true?`, x, y, why, { pic: FL1({ n: x[1], to: 1, pts: [[x[0], "A"], [y[0], "B"]].sort((p, q) => (p[0] as number) - (q[0] as number)) as [number, string][] }) });
};
const clSide = (great: boolean): Gen => (rnd, level) => {
  const n = pick(rnd, [6, 8]), k = great ? int(rnd, 3, n - 2) : int(rnd, 1, n - 3), right = great ? int(rnd, k + 1, n - 1) : int(rnd, 0, k - 1);
  const ws = shuffled(rnd, great ? range(0, k - 1) : range(k + 1, n)).slice(0, 3), P = [right, ...ws].sort((a, b) => a - b).map((t, i): [number, string] => [t, L4[i]]);
  const why = `Farther right on the number line is greater: ${atText(right, n)} ${great ? ">" : "<"} ${f(k, n)}.`;
  return tq(level, `The red dot is at ${f(k, n)}. Which point shows a fraction ${great ? "greater" : "less"} than ${f(k, n)}?`, ptName(P, right), P.filter(([t]) => t !== right).map(([t, l]): TCand => [`Point ${l}`, `Point ${l} is at ${atText(t, n)}, to the ${great ? "left" : "right"} of the dot. ${why}`]), why, { pic: FL1({ n, to: 1, dot: k, pts: P }) });
};
const clGraph: Gen = (rnd, level) => { const [x, y] = sameDen(rnd), nm = who(rnd); return cmpQ(level, `${nm} graphs ${S(x)} and ${S(y)} on this number line. Which comparison is true?`, x, y, `${S(cmpv(x, y) > 0 ? x : y)} is farther from 0. ${denWhy(x, y)}`, { pic: FL1({ n: x[1], to: 1 }) }); };
const clFar: Gen = (rnd, level) => {
  const n = pick(rnd, [6, 8]), ks = shuffled(rnd, range(1, n - 1)).slice(0, 4), xs = ks.map((k): Fr => [k, n]), top = Math.max(...ks);
  return mostQ(level, `Which of these fractions would be farthest from 0 on this number line?`, xs, true, (x) => (x[0] === top ? `${S(x)} is ${sp(top)} from 0, the most.` : `${S(x)} is ${sp(x[0])} from 0; ${f(top, n)} is ${top}.`), { pic: FL1({ n, to: 1 }) });
};
const clBetween: Gen = (rnd, level) => {
  const n = pick(rnd, [6, 8]), a = int(rnd, 1, n - 4), b = int(rnd, a + 2, n - 1), m = int(rnd, a + 1, b - 1), P = ptsOf(rnd, m, n, [a, b, a - 1, b + 1].filter((t) => t >= 0 && t <= n)), why = `Between means right of ${f(a, n)} and left of ${f(b, n)}: ${f(m, n)}.`;
  return tq(level, `Which point is between ${f(a, n)} and ${f(b, n)}?`, ptName(P, m), P.filter(([t]) => t !== m).map(([t, l]): TCand => [`Point ${l}`, `Point ${l} is at ${atText(t, n)}. ${why}`]), why, { pic: FL1({ n, to: 1, pts: P }) });
};
const clSpaces: Gen = (rnd, level) => {
  const [x, y] = sameDen(rnd, 6, 2), [p, q] = cmpv(x, y) > 0 ? [x, y] : [y, x], nm = who(rnd), d = p[0] - q[0], why = `From ${S(q)} to ${S(p)} is ${p[0]} − ${q[0]} = ${d} spaces.`;
  return nq(level, `${nm} graphs ${S(q)} and ${S(p)} on this number line. How many spaces of 1/${p[1]} is ${S(p)} to the right of ${S(q)}?`, d, [[p[0], `${p[0]} spaces is from 0. ${why}`], [d + 1, `Count the spaces, not the ticks. ${why}`], [p[0] + q[0], `Subtract, do not add. ${why}`]], `${d}. ${why}`, { pic: FL1({ n: p[1], to: 1 }) });
};

const threeDen = (rnd: Rnd, m = 3): Fr[] => { const n = pick(rnd, [6, 8]); return shuffled(rnd, range(1, n - 1)).slice(0, m).map((k): Fr => [k, n]); };
const olUp: Gen = (rnd, level) => { const xs = threeDen(rnd); return ordQ(level, `Order from least to greatest: ${lst(xs)}.`, xs, true, `The parts are the same size: order the top numbers.`); };
const olDown: Gen = (rnd, level) => { const xs = threeDen(rnd); return ordQ(level, `Order from greatest to least: ${lst(xs)}.`, xs, false, `The parts are the same size: order the top numbers.`); };
const olSecond: Gen = (rnd, level) => {
  const xs = threeDen(rnd, 4), r = [...xs].sort(cmpv), why = `From least to greatest: ${lst(r)}.`;
  return tq(level, `Order ${lst(xs)} from least to greatest. Which fraction comes second?`, S(r[1]), [[S(r[2]), `That is third. ${why}`], [S(r[0]), `That is first. ${why}`], [S(r[3]), `That is last. ${why}`]], why);
};
const olFour: Gen = (rnd, level) => { const xs = threeDen(rnd, 4); return ordQ(level, `Order from least to greatest: ${lst(xs)}.`, xs, true, `The parts are the same size: order the top numbers.`); };
const olModels: Gen = (rnd, level) => {
  const xs = threeDen(rnd, 4), fm = formOf(rnd), r = [...xs].sort(cmpv), L = (x: Fr) => "ABCD"[xs.indexOf(x)], ans = r.map(L).join(", "), why = `A shows ${S(xs[0])}, B ${S(xs[1])}, C ${S(xs[2])}, D ${S(xs[3])}: least to greatest is ${ans}.`;
  const perm = (l: Fr[]) => l.map(L).join(", ");
  return tq(level, `The models are the same size. Order their shaded parts from least to greatest.`, ans, [[perm([...r].reverse()), `That is from greatest to least. ${why}`], [perm([r[1], r[0], r[2], r[3]]), `Check the first two. ${why}`], [perm([r[0], r[1], r[3], r[2]]), `Check the last two. ${why}`], ["A, B, C, D", `That is just the letters in order. ${why}`]], why, { pic: { kind: "shares", items: xs.map((x, i) => mdl(fm, x[1], x[0], i)) } });
};
/** Three children and their fractions: who in order. */
function kidsOrder(rnd: Rnd, level: Level, xs: Fr[], verb: string, what: string, why: string): Question {
  const ns = nm3(rnd), r = [...xs].map((x, i) => [x, ns[i]] as [Fr, string]).sort((a, b) => cmpv(a[0], b[0])), L = (l: [Fr, string][]) => l.map(([, n]) => n).join(", ");
  return tq(level, `${ns[0]} ${verb} ${S(xs[0])} ${what}, ${ns[1]} ${verb} ${S(xs[1])} ${what} and ${ns[2]} ${verb} ${S(xs[2])} ${what}. Which list orders them from least to most?`, L(r), [[L([...r].reverse()), `That is from most to least. ${why}`], [L([r[1], r[0], r[2]]), `Check the first two. ${why}`], [L([r[0], r[2], r[1]]), `Check the last two. ${why}`], [L([r[2], r[0], r[1]]), why]], why);
}
const olKids: Gen = (rnd, level) => { const xs = threeDen(rnd); return kidsOrder(rnd, level, xs, "runs", "of a mile", `The parts are the same size: ${lst([...xs].sort(cmpv))} from least to most.`); };

const nmBars: Gen = (rnd, level) => { const [x, y] = sameNum(rnd); return cmpQ(level, `The top bar shows ${S(x)} and the bottom bar shows ${S(y)}. Which comparison is true?`, x, y, numWhy(x, y), { pic: BB(bar(x[1], x[0]), bar(y[1], y[0])) }); };
const nmPick = (less: boolean): Gen => (rnd, level) => re(() => {
  const k = pick(rnd, [1, 2, 3]), n = pick(rnd, DEN.filter((d) => d > k)), fm = formOf(rnd), rights = DEN.filter((d) => d > k && (less ? d > n : d < n));
  if (!rights.length) return undefined;
  const m = pick(rnd, rights), ws = ([[mdl(fm, n, k), `It shows ${f(k, n)}: the same, not ${less ? "less" : "greater"}.`], ...DEN.filter((d) => d > k && d !== n && d !== m && (less ? d < n : d > n)).map((d): [Share, string] => [mdl(fm, d, k), `It shows ${f(k, d)}: 1/${d} parts are ${less ? "bigger" : "smaller"}, so it is ${less ? "greater" : "less"}.`]), ...(k + 1 < n ? [[mdl(fm, n, less ? k + 1 : k - 1), `It shows ${f(less ? k + 1 : k - 1, n)}: ${less ? "more" : "fewer"} parts of the same size.`] as [Share, string]] : [])] as [Share, string][]).filter(([s]) => (s.shade?.length ?? 0) > 0);
  if (ws.length < 3) return undefined;
  return pickS(rnd, level, `Which model shows a fraction ${less ? "less" : "greater"} than ${f(k, n)}?`, mdl(fm, m, k), `It shows ${f(k, m)}: ${sp(k, "part")} too, and 1/${m} parts are ${less ? "smaller" : "bigger"}.`, ws);
});
const nmReason: Gen = (rnd, level) => {
  const [x, y] = sameNum(rnd), [p, q] = cmpv(x, y) > 0 ? [x, y] : [y, x], why = numWhy(x, y);
  return tq(level, `Why is ${S(p)} greater than ${S(q)}?`, `Both have ${sp(p[0], "part")} shaded, and 1/${p[1]} parts are bigger`, [[`Both have ${sp(p[0], "part")} shaded, and 1/${q[1]} parts are bigger`, `More parts in a whole make each part smaller. ${why}`], [`${S(p)} has more parts shaded`, `Both have ${sp(p[0], "part")} shaded. ${why}`], [`${q[1]} is greater than ${p[1]}`, `A greater bottom number makes smaller parts. ${why}`]], why, { pic: BB(bar(p[1], p[0]), bar(q[1], q[0])) });
};
const nmModels: Gen = (rnd, level) => { const [x, y] = sameNum(rnd); return cmpQ(level, `Models A and B are the same size. Model A shows ${S(x)} and model B shows ${S(y)}. Which comparison is true?`, x, y, numWhy(x, y), { pic: two(pick(rnd, ["circle", "strips"] as Form[]), x, y) }); };
const nmThree: Gen = (rnd, level) => {
  const k = pick(rnd, [1, 2]), ds = shuffled(rnd, DEN.filter((d) => d > k)).slice(0, 3), xs = ds.map((d): Fr => [k, d]), fm = pick(rnd, ["circle", "strips"] as Form[]), m = Math.min(...ds), L = "ABC"[ds.indexOf(m)], why = `Each has ${sp(k, "part")} shaded; model ${L} is cut into the fewest parts, so its parts are the biggest: ${f(k, m)}.`;
  return tq(level, `Models A, B and C are the same size. Which model shows the greatest fraction?`, `Model ${L}`, [...["A", "B", "C"].filter((l) => l !== L).map((l): TCand => [`Model ${l}`, `Model ${l} shows ${S(xs["ABC".indexOf(l)])}: its parts are smaller. ${why}`]), [`They are all the same`, `The same number of parts does not make the same size. ${why}`]], why, { pic: { kind: "shares", items: xs.map((x, i) => mdl(fm, x[1], x[0], i)) } });
};
const nmRibbon: Gen = (rnd, level) => { const [x, y] = sameNum(rnd), [a, b] = nm3(rnd); return whoQ(level, `${a} uses ${S(x)} of a ribbon. ${b} uses ${S(y)} of a ribbon of the same length. Who uses more?`, a, x, b, y, "uses more", numWhy(x, y)); };

const cnTrue: Gen = (rnd, level) => { const [x, y] = sameNum(rnd); return cmpQ(level, `Compare ${S(x)} and ${S(y)}. Which is true?`, x, y, numWhy(x, y)); };
const cnPast = (great: boolean): Gen => (rnd, level) => re(() => {
  const k = pick(rnd, [1, 2, 3]), n = pick(rnd, DEN.filter((d) => d > k)), oks = DEN.filter((d) => d > k && (great ? d < n : d > n));
  if (!oks.length) return undefined;
  const m = pick(rnd, oks), ws: TCand[] = DEN.filter((d) => d > k && d !== n && (great ? d > n : d < n)).map((d): TCand => [f(k, d), `1/${d} parts are ${great ? "smaller" : "bigger"} than 1/${n} parts, so ${f(k, d)} is ${great ? "less" : "greater"}.`]);
  if (2 * n <= 8) ws.push([f(2 * k, 2 * n), `${f(2 * k, 2 * n)} = ${f(k, n)}: equal, not ${great ? "greater" : "less"}.`]);
  const j = great ? k - 1 : k + 1; if (j > 0 && j < n) ws.push([f(j, n), `${f(j, n)} has ${great ? "fewer" : "more"} parts of the same size: it is ${great ? "less" : "greater"}.`]);
  if (ws.length < 3) return undefined;
  return tq(level, `Which fraction is ${great ? "greater" : "less"} than ${f(k, n)}?`, f(k, m), shuffled(rnd, ws), `Both have ${sp(k, "part")}, and 1/${m} parts are ${great ? "bigger" : "smaller"} than 1/${n} parts.`);
});
const cnCould: Gen = (rnd, level) => {
  const n = pick(rnd, [3, 4]), k = n === 3 ? 1 : pick(rnd, [1, 2]), m = pick(rnd, DEN.filter((d) => d > k && d < n)), hi = DEN.filter((d) => d > n), why = `The top numbers are the same: the bigger the parts, the greater the fraction, so the bottom number must be less than ${n}.`;
  return nq(level, `${k}/___ > ${f(k, n)}. Which number could go in the blank?`, m, [[n, `${f(k, n)} is equal, not greater. ${why}`], [hi[0], `${f(k, hi[0])} has smaller parts: it is less. ${why}`], [hi[1], `${f(k, hi[1])} has smaller parts: it is less. ${why}`]], `${m}. ${why}`);
};
const cnPizza: Gen = (rnd, level) => { const [x, y] = sameNum(rnd), [a, b] = nm3(rnd); return whoQ(level, `${a} eats ${S(x)} of a pizza. ${b} eats ${S(y)} of a pizza of the same size. Who eats more?`, a, x, b, y, "eats more", numWhy(x, y)); };
const cnNot: Gen = (rnd, level) => re(() => { const ps = [sameNum(rnd), sameNum(rnd), sameNum(rnd), sameNum(rnd)]; return new Set(ps.map((p) => lst(p))).size === 4 ? notQ(level, ps.slice(1), ps[0], numWhy) : undefined; });
const cnSays: Gen = (rnd, level) => {
  const [x, y] = sameNum(rnd), [p, q] = cmpv(x, y) > 0 ? [x, y] : [y, x], nm = who(rnd), why = numWhy(x, y);
  return tq(level, `${nm} writes ${S(p)} < ${S(q)} because ${p[1]} < ${q[1]}. Is ${nm} right?`, `No: 1/${p[1]} parts are bigger, so ${S(p)} > ${S(q)}`, [[`Yes: ${p[1]} is less than ${q[1]}`, `A smaller bottom number makes bigger parts. ${why}`], [`No: the top numbers are the same, so they are equal`, `The same number of parts of different sizes are not equal. ${why}`], [`Yes: 1/${p[1]} parts are smaller`, `1/${p[1]} parts are bigger. ${why}`]], why);
};

const UNIT = DEN.map((n): Fr => [1, n]);
const unitWhy = (x: Fr, y: Fr) => numWhy(x, y).replace("Both have 1 part, and", "The more parts in a whole, the smaller each part:");
const cuTrue: Gen = (rnd, level) => { const [x, y] = shuffled(rnd, UNIT); return cmpQ(level, `Which comparison is true?`, x, y, unitWhy(x, y)); };
const cuMost = (great: boolean): Gen => (rnd, level) => {
  const xs = shuffled(rnd, UNIT).slice(0, 4), m = great ? Math.min(...xs.map((x) => x[1])) : Math.max(...xs.map((x) => x[1]));
  return mostQ(level, `Which unit fraction is the ${great ? "greatest" : "least"}: ${lst(xs)}?`, xs, great, (x) => (x[1] === m ? `${S(x)}: a whole cut into ${m} parts has the ${great ? "biggest" : "smallest"} parts.` : `${S(x)} is not the ${great ? "greatest" : "least"}: the fewer parts in a whole, the bigger each part. 1/${m} is.`));
};
const cuCould: Gen = (rnd, level) => {
  const n = pick(rnd, [4, 6]), m = pick(rnd, DEN.filter((d) => d > n)), why = `The more parts in a whole, the smaller each part: the bottom number must be more than ${n}.`, lo = DEN.filter((d) => d < n).reverse();
  return nq(level, `1/___ < ${f(1, n)}. Which number could go in the blank?`, m, [[n, `${f(1, n)} is equal, not less. ${why}`], [lo[0], `${f(1, lo[0])} has bigger parts: it is greater. ${why}`], [lo[1], `${f(1, lo[1])} has bigger parts: it is greater. ${why}`]], `${m}. ${why}`);
};
const cuOrder: Gen = (rnd, level) => { const xs = shuffled(rnd, UNIT).slice(0, 4); return ordQ(level, `Order from least to greatest: ${lst(xs)}.`, xs, true, `The more parts in a whole, the smaller each part: least to greatest, the bottom numbers go down.`); };
const cuShare: Gen = (rnd, level) => {
  const [a, b] = shuffled(rnd, [2, 3, 4, 6, 8]), A = `In the group of ${a}`, B = `In the group of ${b}`, x: Fr = [1, a], y: Fr = [1, b];
  return whoQ(level, `${a} friends share one pizza equally. ${b} friends share another pizza of the same size equally. In which group does each friend get more?`, A, x, B, y, "each gets more", `Fewer friends sharing means bigger shares: ${a < b ? `1/${a} > 1/${b}` : `1/${b} > 1/${a}`}.`, "It is the same");
};

const nnDots: Gen = (rnd, level) => { const [x, y] = sameNum(rnd); return cmpQ(level, `The top dot is at ${S(x)} and the bottom dot is at ${S(y)}. Which comparison is true?`, x, y, `The lines are the same length: the dot farther right is greater. ${numWhy(x, y)}`, { pic: dotLines(x, y, { dot: x[0] }, { dot: y[0] }) }); };
const nnWhich: Gen = (rnd, level) => {
  const [x, y] = sameNum(rnd), p = cmpv(x, y) > 0 ? x : y, q = p === x ? y : x, why = `The lines are the same length and the dot at ${S(p)} is farther right. ${numWhy(x, y)}`;
  return tq(level, `The top dot is at ${S(x)} and the bottom dot is at ${S(y)}. Which fraction is greater?`, S(p), [[S(q), `Its dot is farther left. ${why}`], [`They are equal`, `The dots are not at the same place. ${why}`], [`You cannot tell`, `The lines are the same length, so you can tell. ${why}`]], why, { pic: dotLines(x, y, { dot: x[0] }, { dot: y[0] }) });
};
const nnGraph: Gen = (rnd, level) => { const [x, y] = sameNum(rnd), nm = who(rnd); return cmpQ(level, `${nm} graphs ${S(x)} on the top line and ${S(y)} on the bottom line. Which comparison is true?`, x, y, numWhy(x, y), { pic: dotLines(x, y) }); };
const nnClose: Gen = (rnd, level) => {
  const k = pick(rnd, [1, 2]), ds = shuffled(rnd, DEN.filter((d) => d > k)).slice(0, 3).sort((a, b) => a - b), m = Math.max(...ds), why = `Each dot is ${sp(k)} from 0; the spaces of 1/${m} are the shortest, so ${f(k, m)} is closest to 0.`;
  return tq(level, `Each line has a dot ${sp(k)} from 0. Which dot is closest to 0?`, `The dot on the line of ${pl(m)}`, [...ds.filter((d) => d !== m).map((d): TCand => [`The dot on the line of ${pl(d)}`, `1/${d} spaces are longer. ${why}`]), [`They are all at the same place`, `The spaces are not the same size. ${why}`]], why, { pic: LN(...ds.map((d): FLine => ({ n: d, to: 1, dot: k }))) });
};
const nnPast: Gen = (rnd, level) => re(() => {
  const [a, b] = shuffled(rnd, [2, 3, 4]), k = int(rnd, Math.max(a, b) + 1, 2 * Math.min(a, b) - 1);
  if (k <= Math.max(a, b) || k >= 2 * Math.min(a, b)) return undefined;
  const x: Fr = [k, a], y: Fr = [k, b];
  return cmpQ(level, `These number lines go from 0 to 2. The top dot is at ${S(x)} and the bottom dot is at ${S(y)}. Which comparison is true?`, x, y, `The dot farther right is greater. ${numWhy(x, y)}`, { pic: dotLines(x, y, { dot: k }, { dot: k }, 2) });
});
const nnFar: Gen = (rnd, level) => {
  const [x, y] = sameNum(rnd), [p, q] = cmpv(x, y) > 0 ? [x, y] : [y, x], nm = who(rnd), why = numWhy(x, y);
  return tq(level, `${nm} graphs ${S(x)} and ${S(y)} on two number lines of the same length. Which is farther from 0, and why?`, `${S(p)}: spaces of 1/${p[1]} are longer`, [[`${S(q)}: ${q[1]} is greater than ${p[1]}`, `A greater bottom number makes shorter spaces. ${why}`], [`They are at the same place: the tops are the same`, `The spaces are not the same length. ${why}`], [`${S(q)}: spaces of 1/${q[1]} are longer`, `Spaces of 1/${q[1]} are shorter. ${why}`]], why);
};

const threeNum = (rnd: Rnd, m = 3): Fr[] => { const k = pick(rnd, [1, 2, 3]); return shuffled(rnd, DEN.filter((d) => d > k)).slice(0, m).map((d): Fr => [k, d]); };
const sameTopWhy = `The top numbers are the same: the bigger the parts (the smaller the bottom number), the greater the fraction.`;
const onUp: Gen = (rnd, level) => { const xs = threeNum(rnd); return ordQ(level, `Order from least to greatest: ${lst(xs)}.`, xs, true, sameTopWhy); };
const onDown: Gen = (rnd, level) => { const xs = threeNum(rnd); return ordQ(level, `Order from greatest to least: ${lst(xs)}.`, xs, false, sameTopWhy); };
const onMost: Gen = (rnd, level) => { const k = 2, xs = shuffled(rnd, DEN.filter((d) => d > k)).slice(0, 4).map((d): Fr => [k, d]), m = Math.min(...xs.map((x) => x[1])); return mostQ(level, `Which is the greatest: ${lst(xs)}?`, xs, true, (x) => (x[1] === m ? `${S(x)}: the same number of parts, and 1/${m} parts are the biggest.` : `1/${x[1]} parts are smaller than 1/${m} parts. ${sameTopWhy}`)); };
const onFour: Gen = (rnd, level) => { const k = pick(rnd, [1, 2]), xs = shuffled(rnd, DEN.filter((d) => d > k)).slice(0, 4).map((d): Fr => [k, d]); return ordQ(level, `Order from least to greatest: ${lst(xs)}.`, xs, true, sameTopWhy); };
const onModels: Gen = (rnd, level) => {
  const k = pick(rnd, [1, 2]), xs = shuffled(rnd, DEN.filter((d) => d > k)).slice(0, 4).map((d): Fr => [k, d]), fm = pick(rnd, ["circle", "strips"] as Form[]), r = [...xs].sort(cmpv), L = (x: Fr) => "ABCD"[xs.indexOf(x)], ans = r.map(L).join(", "), why = `Each has ${sp(k, "part")} shaded: the more parts a model is cut into, the less is shaded. Least to greatest: ${ans}.`, perm = (l: Fr[]) => l.map(L).join(", ");
  return tq(level, `The models are the same size. Order their shaded parts from least to greatest.`, ans, [[perm([...r].reverse()), `That is from greatest to least. ${why}`], [perm([r[1], r[0], r[2], r[3]]), `Check the first two. ${why}`], [perm([r[0], r[1], r[3], r[2]]), `Check the last two. ${why}`], ["A, B, C, D", `That is just the letters in order. ${why}`]], why, { pic: { kind: "shares", items: xs.map((x, i) => mdl(fm, x[1], x[0], i)) } });
};
const onKids: Gen = (rnd, level) => { const xs = threeNum(rnd); return kidsOrder(rnd, level, xs, "walks", "of a mile", sameTopWhy); };

// ---- 13-5: compare fractions, benchmarks ----
const cfDen: Gen = (rnd, level) => { const [x, y] = sameDen(rnd, 3); return cmpQ(level, `Compare ${S(x)} and ${S(y)}. Which is true?`, x, y, denWhy(x, y)); };
const cfNum: Gen = (rnd, level) => { const [x, y] = sameNum(rnd); return cmpQ(level, `Which comparison is true?`, x, y, numWhy(x, y)); };
const cfEq: Gen = (rnd, level) => { const [x, y] = pick(rnd, EQ); return cmpQ(level, `Compare ${S(x)} and ${S(y)}. Which is true?`, x, y, whyEq(x, y)); };
const STRAT = ["The top numbers: the parts are the same size", "The size of the parts: the top numbers are the same", "Only the bottom numbers: the greater one wins", "Nothing: the fractions are equal"];
const cfLook: Gen = (rnd, level) => {
  const den = rnd() < 0.5, [x, y] = den ? sameDen(rnd, 3) : sameNum(rnd), ans = STRAT[den ? 0 : 1], why = den ? denWhy(x, y) : numWhy(x, y);
  return tq(level, `To compare ${S(x)} and ${S(y)}, what should you look at?`, ans, STRAT.filter((s) => s !== ans).map((s): TCand => [s, `${s.startsWith("Only") ? "A greater bottom number makes smaller parts. " : s.startsWith("Nothing") ? "They are not equal. " : den ? "The parts are the same size here. " : "The top numbers are the same here. "}${why}`]), why);
};
const cfNot: Gen = (rnd, level) => re(() => {
  const ps: [Fr, Fr][] = shuffled(rnd, [sameDen(rnd), sameNum(rnd), pick(rnd, EQ), rnd() < 0.5 ? sameDen(rnd) : sameNum(rnd)]);
  return new Set(ps.map((p) => lst(p))).size === 4 ? notQ(level, ps.slice(1), ps[0], (x, y) => (same(x, y) ? whyEq(x, y) : anyWhy(x, y))) : undefined;
});
const cfJuice: Gen = (rnd, level) => { const [x, y] = rnd() < 0.5 ? sameDen(rnd) : sameNum(rnd), [a, b] = nm3(rnd); return whoQ(level, `${a} drinks ${S(x)} of a bottle of juice. ${b} drinks ${S(y)} of a bottle of the same size. Who drinks more?`, a, x, b, y, "drinks more", anyWhy(x, y)); };

/** A fraction below 1/2 and one above 1/2, with different tops and bottoms. */
const benchPair = (rnd: Rnd): [Fr, Fr] => re(() => { const x = pick(rnd, PROPER), y = pick(rnd, PROPER); return 2 * x[0] < x[1] && 2 * y[0] > y[1] && x[0] !== y[0] && x[1] !== y[1] ? [x, y] as [Fr, Fr] : undefined; });
const halfWord = (x: Fr) => (2 * x[0] < x[1] ? "less than 1/2" : 2 * x[0] > x[1] ? "more than 1/2" : "equal to 1/2");
const halfOf = (n: number) => (n % 2 ? `${(n - 1) / 2} and a half` : `${n / 2}`);
const halfWhy = (x: Fr) => `Half of ${x[1]} parts is ${halfOf(x[1])}; ${x[0]} is ${2 * x[0] < x[1] ? "less" : 2 * x[0] > x[1] ? "more" : "the same"}: ${S(x)} is ${halfWord(x)}.`;
const HALFOPT = ["Less than 1/2", "Equal to 1/2", "Greater than 1/2", "Greater than 1"];
const bmHalf: Gen = (rnd, level) => {
  const x = pick(rnd, PROPER), a = HALFOPT[2 * x[0] < x[1] ? 0 : 2 * x[0] === x[1] ? 1 : 2], why = halfWhy(x);
  return tq(level, `Is ${S(x)} less than, equal to or greater than 1/2?`, a, HALFOPT.filter((o) => o !== a).map((o): TCand => [o, `${o === "Greater than 1" ? `${x[0]} is less than ${x[1]}: it is less than 1. ` : ""}${why}`]), why);
};
const bmSide = (great: boolean): Gen => (rnd, level) => re(() => {
  const r = pick(rnd, PROPER.filter((x) => (great ? 2 * x[0] > x[1] : 2 * x[0] < x[1]))), ws = shuffled(rnd, PROPER.filter((x) => (great ? 2 * x[0] <= x[1] : 2 * x[0] >= x[1]))).slice(0, 3);
  if (!distinct([r, ...ws])) return undefined;
  return tq(level, `Which fraction is ${great ? "greater" : "less"} than 1/2?`, S(r), ws.map((x): TCand => [S(x), halfWhy(x)]), halfWhy(r));
});
const bmCmp: Gen = (rnd, level) => { const [x, y] = shuffled(rnd, benchPair(rnd)), why = `${S(cmpv(x, y) < 0 ? x : y)} is less than 1/2 and ${S(cmpv(x, y) < 0 ? y : x)} is more than 1/2.`; return cmpQ(level, `Use 1/2 to compare ${S(x)} and ${S(y)}. Which is true?`, x, y, why); };
const bmOne: Gen = (rnd, level) => re(() => {
  const x = pick(rnd, PROPER), n = pick(rnd, [2, 3, 4, 6, 8]), y: Fr = [n + int(rnd, 1, Math.max(1, n - 1)), n];
  if (x[1] === y[1] || x[0] === y[0]) return undefined;
  const [p, q] = shuffled(rnd, [x, y]);
  return cmpQ(level, `Use 1 to compare ${S(p)} and ${S(q)}. Which is true?`, p, q, `${S(x)} is less than 1 (${x[0]} < ${x[1]}) and ${S(y)} is more than 1 (${y[0]} > ${y[1]}).`);
});
const bmMid: Gen = (rnd, level) => re(() => {
  const r = pick(rnd, PROPER.filter((x) => 2 * x[0] > x[1])), lo = pick(rnd, PROPER.filter((x) => 2 * x[0] < x[1])), eq = pick(rnd, HALF), n = pick(rnd, [2, 3, 4, 6, 8]), big: Fr = rnd() < 0.5 ? [n, n] : [n + 1, n];
  if (!distinct([r, lo, eq, big])) return undefined;
  const why = `Between 1/2 and 1 means more than half and less than the whole: ${S(r)}.`;
  return tq(level, `Which fraction is between 1/2 and 1?`, S(r), [[S(lo), `${S(lo)} is less than 1/2. ${why}`], [S(eq), `${S(eq)} is equal to 1/2. ${why}`], [S(big), `${S(big)} is ${big[0] === big[1] ? "equal to 1" : "more than 1"}. ${why}`]], why);
});

/** The nearest of 0, 1/2 and 1 (no ties: not 1/4, 3/4, 1/2). */
const near = (x: Fr) => { const v = x[0] / x[1]; return v < 0.25 ? 0 : v > 0.75 ? 2 : 1; };
const NOTIE = PROPER.filter((x) => 4 * x[0] !== x[1] && 4 * x[0] !== 3 * x[1] && 2 * x[0] !== x[1]);
const CLOSE = ["Closer to 0", "Closer to 1/2", "Closer to 1", "Equal to 1/2"];
const closeWhy = (x: Fr) => { const d = [x[0], Math.abs(2 * x[0] - x[1]) / 2, x[1] - x[0]], u = (t: number) => `${t} ${t === 1 ? FN[x[1]][0] : pl(x[1])}`; return `${S(x)} is ${u(d[0])} from 0, ${u(d[1])} from 1/2 and ${u(d[2])} from 1.`; };
const bfClose: Gen = (rnd, level) => {
  const x = pick(rnd, NOTIE.filter((y) => y[1] % 2 === 0)), a = CLOSE[near(x)], why = closeWhy(x);
  return tq(level, `Is ${S(x)} closer to 0, to 1/2 or to 1?`, a, CLOSE.filter((o) => o !== a).map((o): TCand => [o, `${o === "Equal to 1/2" ? `Half of ${x[1]} is ${x[1] / 2}, not ${x[0]}. ` : ""}${why}`]), why);
};
/** Closest to 1: fractions one part short of 1 (the smallest part is closest); closest to 0: unit fractions. */
const bfMost = (to1: boolean): Gen => (rnd, level) => {
  const ds = shuffled(rnd, DEN).slice(0, 4), xs = ds.map((d): Fr => (to1 ? [d - 1, d] : [1, d])), m = Math.max(...ds), t = to1 ? 1 : 0;
  return mostQ(level, `Which fraction is closest to ${t}: ${lst(xs)}?`, xs, to1, (x) => (x[1] === m ? `${S(x)} is only 1/${m} from ${t}, the smallest part.` : `${S(x)} is 1/${x[1]} from ${t}; 1/${m} is a smaller part, so ${f(to1 ? m - 1 : 1, m)} is closer.`));
};
const bfLine: Gen = (rnd, level) => {
  const x = pick(rnd, NOTIE.filter((y) => y[1] % 2 === 0)), a = CLOSE[near(x)], why = closeWhy(x);
  return tq(level, `The red dot is at ${S(x)}. Is it closer to 0, to 1/2 or to 1?`, a, CLOSE.filter((o) => o !== a).map((o): TCand => [o, why]), why, { pic: FL1({ n: x[1], to: 1, dot: x[0] }) });
};
const bfSays: Gen = (rnd, level) => {
  const x = pick(rnd, NOTIE.filter((y) => y[1] % 2 === 0)), nm = who(rnd), says = pick(rnd, [0, 1, 2]), W = ["0", "1/2", "1"], why = closeWhy(x), k = near(x);
  const right = k === says ? `Yes: it is nearest to ${W[k]}` : `No: it is nearest to ${W[k]}`;
  const opts: TCand[] = [0, 1, 2].filter((j) => j !== k).map((j): TCand => [j === says ? `Yes: it is nearest to ${W[j]}` : `No: it is nearest to ${W[j]}`, why]);
  return tq(level, `${nm} says ${S(x)} is nearest to ${W[says]}. Is ${nm} right?`, right, [...opts, [`No: it is exactly 1/2`, `Half of ${x[1]} is ${x[1] / 2}, not ${x[0]}. ${why}`]], why);
};
const ABOUT = ["About none: close to 0", "About half: close to 1/2", "About all: close to 1", "Exactly half"];
const bfLeft: Gen = (rnd, level) => {
  const x = pick(rnd, NOTIE.filter((y) => y[1] % 2 === 0)), nm = who(rnd), food = pick(rnd, FOODS), a = ABOUT[near(x)], why = closeWhy(x);
  return tq(level, `${nm} has ${S(x)} of a ${food} left. About how much of the ${food} is left?`, a, ABOUT.filter((o) => o !== a).map((o): TCand => [o, `${o === "Exactly half" ? `Half of ${x[1]} is ${x[1] / 2}, not ${x[0]}. ` : ""}${why}`]), why);
};

// ---- 13-6: compare on number lines ----
/** Two fractions with different bottom numbers and different values (top numbers different too). */
const unlike = (rnd: Rnd, to = 1): [Fr, Fr] => re(() => {
  const a = pick(rnd, DEN), b = pick(rnd, DEN), x: Fr = [int(rnd, 1, a * to - 1), a], y: Fr = [int(rnd, 1, b * to - 1), b];
  return a !== b && x[0] !== y[0] && !same(x, y) && x[0] % a && y[0] % b && Math.abs(x[0] / a - y[0] / b) >= 0.1 ? [x, y] as [Fr, Fr] : undefined;
});
const posWhy = (x: Fr, y: Fr) => { const [p, q] = cmpv(x, y) > 0 ? [x, y] : [y, x]; return `The lines are the same length, and ${S(p)} is farther right than ${S(q)}: ${S(p)} > ${S(q)}.`; };
const ulDots: Gen = (rnd, level) => { const [x, y] = unlike(rnd); return cmpQ(level, `The top dot is at ${S(x)} and the bottom dot is at ${S(y)}. Which comparison is true?`, x, y, posWhy(x, y), { pic: dotLines(x, y, { dot: x[0] }, { dot: y[0] }) }); };
const DOTS = ["The top dot", "The bottom dot", "They are at the same place", "You cannot tell: the lines are cut differently"];
const ulWhich: Gen = (rnd, level) => {
  const [x, y] = unlike(rnd), a = DOTS[cmpv(x, y) > 0 ? 0 : 1], why = posWhy(x, y);
  return tq(level, `Which red dot shows the greater fraction?`, a, DOTS.filter((o) => o !== a).map((o): TCand => [o, `${o.startsWith("You") ? "The lines are the same length, so you can tell. " : o.startsWith("They") ? "The dots are not one over the other. " : "Look which dot is farther right. "}${why}`]), `The dots are at ${S(x)} (top) and ${S(y)} (bottom). ${why}`, { pic: dotLines(x, y, { dot: x[0] }, { dot: y[0] }) });
};
const ulGraph: Gen = (rnd, level) => { const [x, y] = unlike(rnd), nm = who(rnd); return cmpQ(level, `${nm} graphs ${S(x)} on the top line and ${S(y)} on the bottom line. Which comparison is true?`, x, y, posWhy(x, y), { pic: dotLines(x, y) }); };
const ulEq: Gen = (rnd, level) => { const [x, y] = shuffled(rnd, pick(rnd, EQ)); return cmpQ(level, `The top dot is at ${S(x)} and the bottom dot is at ${S(y)}. Which comparison is true?`, x, y, `The dots are one over the other: ${S(x)} = ${S(y)}.`, { pic: dotLines(x, y, { dot: x[0] }, { dot: y[0] }) }); };
const ulTwo: Gen = (rnd, level) => re(() => {
  const [x, y] = unlike(rnd, 2);
  if (x[0] <= x[1] && y[0] <= y[1]) return undefined;
  return cmpQ(level, `These number lines go from 0 to 2. The top dot is at ${S(x)} and the bottom dot is at ${S(y)}. Which comparison is true?`, x, y, posWhy(x, y), { pic: dotLines(x, y, { dot: x[0] }, { dot: y[0] }, 2) });
});
const ulRight: Gen = (rnd, level) => { const [x, y] = unlike(rnd), [p, q] = cmpv(x, y) > 0 ? [x, y] : [y, x]; return cmpQ(level, `On two number lines of the same length, ${S(p)} is to the right of ${S(q)}. Which comparison is true?`, q, p, `Farther right is greater: ${S(p)} > ${S(q)}.`); };

const gcSide = (great: boolean): Gen => (rnd, level) => re(() => {
  const x = pick(rnd, PROPER.filter((z) => z[1] <= 4)), n = pick(rnd, [6, 8].filter((d) => d !== x[1])), oks = range(1, n - 1).filter((t) => (great ? t * x[1] > x[0] * n : t * x[1] < x[0] * n)), bads = range(1, n - 1).filter((t) => !oks.includes(t));
  if (!oks.length || bads.length < 3) return undefined;
  const r = pick(rnd, oks), P = [r, ...shuffled(rnd, bads).slice(0, 3)].sort((a, b) => a - b).map((t, i): [number, string] => [t, L4[i]]), why = `The lines are the same length: ${great ? "greater is farther right than" : "less is farther left than"} the top dot at ${S(x)}. ${ptName(P, r)} is at ${f(r, n)}.`;
  return tq(level, `Which point on the bottom line shows a fraction ${great ? "greater" : "less"} than the top dot?`, ptName(P, r), P.filter(([t]) => t !== r).map(([t, l]): TCand => [`Point ${l}`, `Point ${l} is at ${f(t, n)}, ${t * x[1] === x[0] * n ? "the same place" : great ? "to the left" : "to the right"}. ${why}`]), why, { pic: LN({ n: x[1], to: 1, dot: x[0], labs: [x[0]] }, { n, to: 1, pts: P }) });
});
const gcRead: Gen = (rnd, level) => { const [x, y] = unlike(rnd); return cmpQ(level, `Point A is on the top line and point B is on the bottom line. Which comparison is true for the fractions at A and B?`, x, y, `A is at ${S(x)} and B is at ${S(y)}. ${posWhy(x, y)}`, { pic: dotLines(x, y, { pts: [[x[0], "A"]] }, { pts: [[y[0], "B"]] }) }); };
const gcOne: Gen = (rnd, level) => {
  const [x, y] = unlike(rnd), nm = who(rnd), d1 = (z: Fr) => z[1] - z[0], c = d1(x) * y[1] - d1(y) * x[1], p = c < 0 ? x : y, q = p === x ? y : x, why = `${S(p)} is ${sp(d1(p), "part")} of 1/${p[1]} from 1; ${S(q)} is ${sp(d1(q), "part")} of 1/${q[1]}. ${posWhy(x, y)}`;
  if (c === 0) return gcOne(rnd, level);
  return tq(level, `${nm} graphs ${S(x)} on the top line and ${S(y)} on the bottom line. Which is closer to 1?`, S(p), [[S(q), `Its point is farther from 1. ${why}`], [`They are the same distance`, `They are not at the same place. ${why}`], [`You cannot tell`, `The lines are the same length, so you can tell. ${why}`]], why, { pic: dotLines(x, y) });
};
const gcTwo: Gen = (rnd, level) => re(() => {
  const [x, y] = unlike(rnd, 2);
  if (x[0] <= x[1] && y[0] <= y[1]) return undefined;
  return cmpQ(level, `These number lines go from 0 to 2. Point A is on the top line and point B is on the bottom line. Which comparison is true for the fractions at A and B?`, x, y, `A is at ${S(x)} and B is at ${S(y)}. ${posWhy(x, y)}`, { pic: dotLines(x, y, { pts: [[x[0], "A"]] }, { pts: [[y[0], "B"]] }, 2) });
});
const gcThree: Gen = (rnd, level) => re(() => {
  const ds = shuffled(rnd, DEN).slice(0, 3), xs = ds.map((d): Fr => [int(rnd, 1, d - 1), d]);
  if (!distinct(xs)) return undefined;
  const r = [...xs].sort((a, b) => cmpv(b, a))[0], W = ["The top dot", "The middle dot", "The bottom dot"], a = W[xs.indexOf(r)], why = `The dots are at ${lst(xs)}, top to bottom. The lines are the same length: ${S(r)} is farthest right.`;
  return tq(level, `Which dot shows the greatest fraction?`, a, [...W.filter((w) => w !== a).map((w): TCand => [w, `Another dot is farther right. ${why}`]), [`They are all at the same place`, `They are not one over the other. ${why}`]], why, { pic: LN(...xs.map((x): FLine => ({ n: x[1], to: 1, dot: x[0] }))) });
});

/** "3/4 = 6/8" (or just "5/8" when it is already in the line's parts). */
const inN = (x: Fr, n: number) => (x[1] === n ? S(x) : `${S(x)} = ${f((x[0] * n) / x[1], n)}`);
/** Three or four fractions of halves, fourths and eighths (or halves, thirds and sixths), different values. */
const family = (rnd: Rnd, m: number, to = 1): [Fr[], number] => re(() => {
  const n = pick(rnd, [6, 8]), ds = n === 8 ? [2, 4, 8] : [2, 3, 6], xs = range(1, m).map((): Fr => { const d = pick(rnd, ds); return [int(rnd, 1, d * to - 1), d]; });
  return distinct(xs) && new Set(xs.map((x) => x[1])).size >= 2 && xs.every((x) => x[0] % x[1]) ? [xs, n] as [Fr[], number] : undefined;
});
const goOrd = (up: boolean): Gen => (rnd, level) => { const [xs, n] = family(rnd, 3), nm = who(rnd), r = [...xs].sort((a, b) => (up ? cmpv(a, b) : cmpv(b, a))); return ordQ(level, `${nm} graphs ${lst(xs)} on this number line. Which list orders them from ${up ? "least to greatest" : "greatest to least"}?`, xs, up, `In ${pl(n)}: ${r.map((x) => f((x[0] * n) / x[1], n)).join(", ")}.`, { pic: FL1({ n, to: 1 }) }); };
const goRight: Gen = (rnd, level) => { const [xs, n] = family(rnd, 4), r = [...xs].sort((a, b) => cmpv(b, a))[0]; return mostQ(level, `${lst(xs)} are graphed on this number line. Which one is farthest to the right?`, xs, true, (x) => `${inN(x, n)}${same(x, r) ? ", the greatest." : `; ${inN(r, n)} is farther right.`}`, { pic: FL1({ n, to: 1 }) }); };
const goFour: Gen = (rnd, level) => { const [xs, n] = family(rnd, 4), r = [...xs].sort(cmpv); return ordQ(level, `Graph ${lst(xs)} on this number line. Which list orders them from least to greatest?`, xs, true, `In ${pl(n)}: ${r.map((x) => f((x[0] * n) / x[1], n)).join(", ")}.`, { pic: FL1({ n, to: 1 }) }); };
const goPast: Gen = (rnd, level) => re(() => { const [xs, n] = family(rnd, 3, 2), r = [...xs].sort(cmpv); return xs.some((x) => x[0] > x[1]) ? ordQ(level, `Graph ${lst(xs)} on this number line from 0 to 2. Which list orders them from least to greatest?`, xs, true, `In ${pl(n)}: ${r.map((x) => f((x[0] * n) / x[1], n)).join(", ")}.`, { pic: FL1({ n, to: 2 }) }) : undefined; });
const goBetween: Gen = (rnd, level) => re(() => {
  const [[x, y], n] = family(rnd, 2), [p, q] = cmpv(x, y) < 0 ? [x, y] : [y, x], a = (p[0] * n) / p[1], b = (q[0] * n) / q[1];
  if (b - a < 2) return undefined;
  const m = int(rnd, a + 1, b - 1), P = ptsOf(rnd, m, n, [a, b, a - 1, b + 1].filter((t) => t >= 0 && t <= n)), why = `${inN(p, n)} and ${inN(q, n)}: between them is ${f(m, n)}.`;
  return tq(level, `Which point is between ${S(p)} and ${S(q)}?`, ptName(P, m), P.filter(([t]) => t !== m).map(([t, l]): TCand => [`Point ${l}`, `Point ${l} is at ${atText(t, n)}. ${why}`]), why, { pic: FL1({ n, to: 1, pts: P }) });
});

// ---- 13-7: whole numbers and fractions ----
const w1Pt: Gen = (rnd, level) => {
  const n = pick(rnd, [3, 4, 6]), P = ptsOf(rnd, n, 2 * n, [n - 1, n + 1, 1, 2 * n]), why = `${f(n, n)} is ${n} spaces of 1/${n} from 0: all of the first whole, at 1.`;
  return tq(level, `Which point shows ${f(n, n)}?`, ptName(P, n), P.filter(([t]) => t !== n).map(([t, l]): TCand => [`Point ${l}`, `Point ${l} is ${sp(t)} from 0. ${why}`]), why, { pic: FL1({ n, to: 2, pts: P }) });
};
const w1Name: Gen = (rnd, level) => {
  const n = pick(rnd, DEN), why = `From 0 to 1 is ${n} spaces of 1/${n}: 1 = ${f(n, n)}.`;
  return tq(level, `The red dot is at 1. Which fraction names it on this number line?`, f(n, n), [[f(1, n), `That is one space. ${why}`], [f(n + 1, n), `Count the spaces, not the ticks. ${why}`], [f(n - 1, n), `That is one space short of 1. ${why}`], [f(n, 1), `The numbers are swapped. ${why}`]], why, { pic: FL1({ n, to: 1, dot: n }) });
};
const w1Hops: Gen = (rnd, level) => {
  const n = pick(rnd, DEN), why = `1 = ${f(n, n)}: ${n} hops of 1/${n}.`;
  return nq(level, `How many hops of 1/${n} from 0 reach 1?`, n, [[n + 1, `Count the hops, not the ticks. ${why}`], [1, `1 hop of 1/${n} reaches 1/${n}. ${why}`], [2 * n, `That reaches 2. ${why}`], [n - 1, `That stops one hop short. ${why}`]], `${n}. ${why}`, { pic: FL1({ n, to: 1 }) });
};
const w1Which: Gen = (rnd, level) => {
  const n = pick(rnd, DEN), why = `${f(n, n)}: all ${n} parts of the whole make 1.`;
  return tq(level, `Use the number line. Which fraction is equal to 1?`, f(n, n), [[f(1, n), `That is one part. ${why}`], [f(n - 1, n), `One part is missing. ${why}`], [f(n + 1, n), `That is past 1. ${why}`], [f(n, 1), `${f(n, 1)} is ${n}. ${why}`]], why, { pic: FL1({ n, to: 1, labs: [1] }) });
};
const w1Lines: Gen = (rnd, level) => {
  const ds = shuffled(rnd, DEN).slice(0, 3).sort((a, b) => a - b), nm = who(rnd), L = (g: (d: number) => string) => ds.map(g).join(", "), why = `On each line, 1 is all of its spaces: ${L((d) => f(d, d))}.`;
  return tq(level, `${nm} writes a fraction at 1 on each number line, top to bottom. Which fractions does ${nm} write?`, L((d) => f(d, d)), [[L((d) => f(1, d)), `That is the first tick after 0. ${why}`], [L((d) => f(d, 1)), `The numbers are swapped. ${why}`], [L((d) => f(d + 1, d)), `Count the spaces, not the ticks. ${why}`], [L((d) => f(d - 1, d)), `One space short. ${why}`]], why, { pic: LN(...ds.map((d): FLine => ({ n: d, to: 1 }))) });
};
const w1Says: Gen = (rnd, level) => {
  const n = pick(rnd, [3, 4, 6, 8]), nm = who(rnd), why = `There are ${n + 1} ticks but ${n} spaces from 0 to 1: 1 = ${f(n, n)}.`;
  return tq(level, `${nm} says ${f(n + 1, n)} is at 1, because there are ${n + 1} ticks from 0 to 1. Which fraction is at 1?`, f(n, n), [[f(n + 1, n), `Count the spaces, not the ticks. ${why}`], [f(n + 1, n + 1), `The bottom number counts the spaces. ${why}`], [f(1, n), `That is one space. ${why}`], [f(n - 1, n), `One space short. ${why}`]], why, { pic: FL1({ n, to: 1 }) });
};

const wn = (rnd: Rnd) => { const n = pick(rnd, DEN), w = int(rnd, 2, n <= 3 ? 5 : 4); return [w, n]; };
const wnBlank: Gen = (rnd, level) => {
  const [w, n] = wn(rnd), why = `Each whole is ${n} parts of 1/${n}: ${w} × ${n} = ${w * n}.`;
  return nq(level, `${w} = ___/${n}. What number goes in the blank?`, w * n, [[w, `That is ${f(w, n)}, less than 1. ${why}`], [w + n, `Multiply, do not add. ${why}`], [(w + 1) * n, `That is ${w + 1} wholes. ${why}`], [(w - 1) * n, `That is ${w - 1} wholes. ${why}`]], `${w * n}. ${why}`);
};
const wnVal: Gen = (rnd, level) => {
  const [w, n] = wn(rnd), why = `${n} parts of 1/${n} make 1 whole: ${w * n} ÷ ${n} = ${w}.`;
  return nq(level, `${f(w * n, n)} is equal to which whole number?`, w, [[n, `That is the parts in one whole. ${why}`], [w * n, `That counts parts, not wholes. ${why}`], [w + 1, why], [w - 1, why]], `${w}. ${why}`);
};
const wnWhich: Gen = (rnd, level) => {
  const [w, n] = wn(rnd), one = rnd() < 0.4, a = one ? f(w, 1) : f(w * n, n), why = one ? `${f(w, 1)} is ${w} wholes of 1 part each.` : `${w} wholes of ${n} parts: ${w * n} parts of 1/${n}.`;
  return tq(level, `Which fraction is equal to ${w}?`, a, [[f(w, n), `That is ${w} parts of 1/${n}, less than 1. ${why}`], [f(n, w), `That is not ${w} wholes. ${why}`], [f(w * n - 1, n), `One part short. ${why}`], [f(w + n, n), `Multiply, do not add. ${why}`], [f(1, w), `That is a part, not ${w} wholes. ${why}`]], why);
};
const wnCut: Gen = (rnd, level) => {
  const [w, n] = wn(rnd), nm = who(rnd), food = pick(rnd, FOODS), why = `${w} ${food}s × ${n} pieces = ${w * n} ${pl(n)}: ${w} = ${f(w * n, n)}.`;
  return nq(level, `${nm} cuts ${w} ${food}s into ${pl(n)}. How many ${pl(n)} are there in all?`, w * n, [[n, `That is one ${food}. ${why}`], [w + n, `Multiply, do not add. ${why}`], [(w + 1) * n, `That is ${w + 1} ${food}s. ${why}`], [(w - 1) * n, `That is ${w - 1} ${food}s. ${why}`]], `${w * n}. ${why}`);
};
const wnNot: Gen = (rnd, level) => re(() => {
  const ps = shuffled(rnd, DEN).slice(0, 3).map((n, i): Fr => [i === 2 ? int(rnd, 2, 5) : int(rnd, 2, 4) * n, i === 2 ? 1 : n]), n = pick(rnd, DEN), k = int(rnd, n + 1, 3 * n - 1);
  if (k % n === 0) return undefined;
  const why = `${f(k, n)} is ${Math.floor(k / n)} wholes and ${k % n} more ${k % n === 1 ? "part" : "parts"}: not a whole number.`;
  return tq(level, `Which fraction is NOT equal to a whole number?`, f(k, n), ps.map((x): TCand => [S(x), `${S(x)} = ${x[0] / x[1]}, a whole number. ${why}`]), why);
});
const wnTrue: Gen = (rnd, level) => {
  const [w, n] = wn(rnd), why = `${w} wholes are ${w} × ${n} = ${w * n} parts of 1/${n}.`;
  return tq(level, `Which number sentence is true?`, `${w} = ${f(w * n, n)}`, ([[`${w} = ${f(w, n)}`, `${f(w, n)} is ${w} parts, not ${w} wholes. ${why}`], [`${w} = ${f(n, w)}`, `The numbers do not match. ${why}`], [`${w} = ${f(w + n, n)}`, `Multiply, do not add. ${why}`], [`${w} = ${f(w * n + 1, n)}`, `One part too many. ${why}`], [`${w} = ${f(w * n - 1, n)}`, `One part too few. ${why}`]] as TCand[]).filter(([o]) => { const [k, d] = o.split(" = ")[1].split("/").map(Number); return k !== w * d; }), why);
};

const wholeBars = (n: number, w: number, extra = 0): CountPic => ({ kind: "fbar", bars: range(1, w).map((): FBar => ({ n, k: n })).concat(extra ? [{ n, k: extra }] : []) });
const wmName: Gen = (rnd, level) => {
  const n = pick(rnd, [2, 3, 4, 6]), w = int(rnd, 2, 3), why = `${w} wholes of ${n} parts: ${w * n} parts of 1/${n}, so ${f(w * n, n)} = ${w}.`;
  return tq(level, `Each bar is 1 whole. Which fraction names all the shaded parts?`, f(w * n, n), [[f(w, n), `${w} counts the bars, not the parts. ${why}`], [f(n, n), `That is one bar. ${why}`], [f(w * n, w * n), `The bottom number counts the parts of ONE whole: ${n}. ${why}`], [f(w * n + 1, n), why]], why, { pic: wholeBars(n, w) });
};
const wmWhole: Gen = (rnd, level) => {
  const n = pick(rnd, [2, 3, 4, 6]), w = int(rnd, 2, 3), why = `Each full bar is 1 whole: ${w} bars, so ${f(w * n, n)} = ${w}.`;
  return nq(level, `Each bar is 1 whole. What whole number do the shaded parts show?`, w, [[w * n, `That counts parts, not wholes. ${why}`], [n, `That is the parts of one bar. ${why}`], [w + 1, why], [w - 1, why]].filter(([x]) => x !== w) as Cand[], `${w}. ${why}`, { pic: wholeBars(n, w) });
};
const wmPick: Gen = (rnd, level) => {
  const n = pick(rnd, [2, 3, 4]), w = int(rnd, 2, 3), cs = shuffled(rnd, [0, 1, 2, 3]), why = `${f(w * n, n)} is ${w * n} parts of 1/${n}: ${w} whole bars.`;
  const O = (bars: FBar[], i: number, ok: boolean, t: string): Opt => ({ label: `the ${BCOL[cs[i]]} model`, pic: { kind: "fbar", bars, c: cs[i] }, ok, why: t });
  const full = (m: number) => range(1, m).map((): FBar => ({ n, k: n }));
  return pickOne(rnd, level, `Each bar is 1 whole. Which model shows ${f(w * n, n)}?`, [O(full(w), 0, true, why), O([...full(w - 1), { n, k: n - 1 }], 1, false, `It shows ${f(w * n - 1, n)}: one part is white.`), O(full(w + 1), 2, false, `It shows ${f((w + 1) * n, n)} = ${w + 1}.`), O([{ n, k: w }], 3, false, `It shows ${f(w, n)}: ${w} parts, not ${w} wholes.`)]);
};
const wmTwoNames: Gen = (rnd, level) => {
  const n = pick(rnd, [2, 3, 4]), w = int(rnd, 2, 3), why = `${w} whole circles: ${w} = ${f(w, 1)} = ${f(w * n, n)}.`;
  return tq(level, `Each circle is 1 whole. Which two fractions both name the shaded part?`, pairS(f(w, 1), f(w * n, n)), [[pairS(f(1, w), f(w * n, n)), `${f(1, w)} is less than 1. ${why}`], [pairS(f(w, 1), f(n, w * n)), `The numbers are swapped. ${why}`], [pairS(f(w, n), f(w * n, n)), `${f(w, n)} is ${w} parts, not ${w} wholes. ${why}`]], why, { pic: { kind: "shares", items: range(0, w - 1).map((i) => ({ ...circleS(n), shade: range(0, n - 1), c: i } as Share)) } });
};
const wmSays: Gen = (rnd, level) => {
  const n = pick(rnd, [2, 3, 4]), w = int(rnd, 2, 3), nm = who(rnd), why = `Each bar is 1 whole of ${n} parts: ${w * n} parts of 1/${n} = ${f(w * n, n)} = ${w}.`;
  return tq(level, `Each bar is 1 whole. ${nm} says the model shows ${f(w * n, w * n)}. Is ${nm} right?`, `No: it shows ${f(w * n, n)} = ${w}`, [[`Yes: ${w * n} of ${w * n} parts are shaded`, `The bottom number counts the parts of ONE whole. ${why}`], [`No: it shows ${f(w, n)}`, `That counts bars, not parts. ${why}`], [`No: it shows ${f(n, n)} = 1`, `There is more than one bar. ${why}`]], why, { pic: wholeBars(n, w) });
};
const wmMore: Gen = (rnd, level) => {
  const n = pick(rnd, [2, 3, 4]), w = int(rnd, 2, 3), nm = who(rnd), why = `${n} more parts of 1/${n} make one more whole: ${w * n} + ${n} = ${(w + 1) * n} parts, ${f((w + 1) * n, n)} = ${w + 1}.`;
  return tq(level, `Each bar is 1 whole. ${nm} shades ${n} more parts of 1/${n} on a new bar. Which fraction names all the shaded parts now?`, f((w + 1) * n, n), [[f(w * n + 1, n), `${n} more parts, not 1. ${why}`], [f(w + 1, n), `That counts bars, not parts. ${why}`], [f((w + 1) * n, (w + 1) * n), `The bottom number counts the parts of ONE whole. ${why}`], [f(w * n, n), `That is before the new bar. ${why}`]], why, { pic: wholeBars(n, w) });
};

// ---- 13-8: arguments and recipes ----
const juWho: Gen = (rnd, level) => {
  const den = rnd() < 0.5, [x, y] = den ? sameDen(rnd) : sameNum(rnd), [a, b] = nm3(rnd), [p, q] = cmpv(x, y) > 0 ? [x, y] : [y, x], why = den ? denWhy(x, y) : numWhy(x, y);
  const R = den ? `the parts are the same size, and ${p[0]} > ${q[0]}` : `1/${p[1]} parts are bigger than 1/${q[1]} parts`, Bad = den ? `the parts of ${S(p)} are bigger than the others` : `${p[0]} parts are shaded in each of them`;
  return tq(level, `${a} says ${S(p)} > ${S(q)}. ${b} says ${S(p)} < ${S(q)}. Who is right, and why?`, `${a}: ${R}`, [[`${b}: ${den ? `the parts of ${S(q)} are bigger than the others` : `1/${q[1]} parts are bigger than 1/${p[1]} parts`}`, `${b} is not right. ${why}`], [`Neither: the two fractions are equal`, `They are not equal. ${why}`], [`${a}: ${Bad}`, `${a} is right, but not for that reason. ${why}`]], why);
};
const juReason: Gen = (rnd, level) => {
  const den = rnd() < 0.5, [x, y] = den ? sameDen(rnd) : sameNum(rnd), [p, q] = cmpv(x, y) > 0 ? [x, y] : [y, x], why = den ? denWhy(x, y) : numWhy(x, y);
  const opts = den ? [`The parts are the same size, and ${p[0]} > ${q[0]}`, `The parts of ${S(p)} are bigger`, `${S(p)} has more parts in the whole`, `${S(q)} has smaller parts`] : [`1/${p[1]} parts are bigger than 1/${q[1]} parts`, `${q[1]} is greater than ${p[1]}`, `${S(p)} has more parts shaded`, `1/${q[1]} parts are bigger than 1/${p[1]} parts`];
  return tq(level, `Which reason shows that ${S(p)} > ${S(q)}?`, opts[0], opts.slice(1).map((o): TCand => [o, `That is not true here. ${why}`]), why);
};
const juBench: Gen = (rnd, level) => {
  const [x, y] = benchPair(rnd), why = `${halfWhy(x)} ${halfWhy(y)}`;
  return tq(level, `Which reason shows that ${S(x)} < ${S(y)}?`, `${S(x)} is less than 1/2 and ${S(y)} is more than 1/2`, [[`${S(x)} is more than 1/2 and ${S(y)} is less than 1/2`, `That is turned round. ${why}`], [`Both are less than 1/2`, `${S(y)} is more than 1/2. ${why}`], [`${S(x)} and ${S(y)} are equal`, `They are not equal. ${why}`]], why);
};
const juFair: Gen = (rnd, level) => {
  const [x, y] = sameNum(rnd), nm = who(rnd), why = `Fractions can be compared only when they are parts of the same whole: the strips must be the same length.`;
  return tq(level, `${nm} shows ${S(x)} on a long strip and ${S(y)} on a short strip to compare them. What is wrong?`, `The wholes must be the same size`, [[`The top numbers must be different`, `Fractions with the same top number can be compared. ${why}`], [`Strips cannot show fractions`, `Strips can show fractions. ${why}`], [`Nothing: any strips will do`, `A longer whole makes longer parts. ${why}`]], why);
};
const juEq: Gen = (rnd, level) => {
  const [x, y] = pick(rnd, EQ.filter(([a, b]) => b[0] !== a[0])), nm = who(rnd), why = whyEq(x, y);
  return tq(level, `${nm} says ${S(y)} > ${S(x)} because ${y[0]} > ${x[0]} and ${y[1]} > ${x[1]}. Is ${nm} right?`, `No: they are equal, ${S(x)} = ${S(y)}`, [[`Yes: both numbers of ${S(y)} are greater`, `Bigger numbers do not make a bigger fraction. ${why}`], [`No: ${S(x)} is greater than ${S(y)}`, `They are the same size. ${why}`], [`Yes: 1/${y[1]} parts are bigger`, `1/${y[1]} parts are smaller. ${why}`]], why);
};
const juOne: Gen = (rnd, level) => re(() => {
  const x = pick(rnd, PROPER), n = pick(rnd, [2, 3, 4, 6]), y: Fr = [n + int(rnd, 1, Math.max(1, n - 1)), n], nm = who(rnd);
  if (x[1] === y[1] || x[0] === y[0]) return undefined;
  const why = `${S(x)} is less than 1 (${x[0]} < ${x[1]}); ${S(y)} is more than 1 (${y[0]} > ${y[1]}).`;
  return tq(level, `${nm} says ${S(x)} < ${S(y)}. Which reason shows ${nm} is right?`, `${S(x)} is less than 1 and ${S(y)} is more than 1`, [[`${S(x)} is more than 1 and ${S(y)} is less than 1`, `That is turned round. ${why}`], [`Both are less than 1`, `${S(y)} is more than 1. ${why}`], [`${S(x)} and ${S(y)} are equal`, `They are not equal. ${why}`]], why);
});

// Metric and US (owner, 11 Dec 2026): the Metric version measures liquids in fractions of a liter with a jug; the US
// version keeps cups and scoops.
const ING = () => sys(["milk", "water", "juice", "cream", "broth", "yogurt"], ["flour", "sugar", "milk", "water", "oats", "rice"]);
const CUP = () => sys("liter", "cup"), SCOOP = () => sys("jug", "scoop");
const rcTwo = (den: boolean): Gen => (rnd, level) => {
  const [x, y] = den ? sameDen(rnd) : sameNum(rnd), [a, b] = shuffled(rnd, ING()), why = den ? denWhy(x, y) : numWhy(x, y);
  return whoQ(level, `A recipe needs ${S(x)} ${CUP()} of ${a} and ${S(y)} ${CUP()} of ${b}. Which is true?`, `More ${a}`, x, `More ${b}`, y, "", why, "The same of each");
};
const rcScoop: Gen = (rnd, level) => {
  const [x, y] = pick(rnd, EQ.filter(([a, b]) => b[0] !== a[0])), nm = who(rnd), g = pick(rnd, ING()), why = `${S(x)} = ${S(y)}: ${sp(y[0], SCOOP())} of 1/${y[1]} ${CUP()}.`;
  return nq(level, `A recipe needs ${S(x)} ${CUP()} of ${g}. ${nm} has only a 1/${y[1]} ${CUP()} ${SCOOP()}. How many full ${SCOOP()}s does ${nm} need?`, y[0], [[x[0], `1/${y[1]} ${CUP()} is a different size from 1/${x[1]} ${CUP()}. ${why}`], [y[1], `That is a whole ${CUP()}. ${why}`], [y[1] - y[0], why]], `${y[0]}. ${why}`);
};
const CUPS = () => [`Less than 1/2 ${CUP()}`, `Exactly 1/2 ${CUP()}`, `More than 1/2 ${CUP()}`, `More than 1 ${CUP()}`];
const rcHalf: Gen = (rnd, level) => {
  const x = pick(rnd, PROPER), g = pick(rnd, ING()), a = CUPS()[2 * x[0] < x[1] ? 0 : 2 * x[0] === x[1] ? 1 : 2], why = halfWhy(x);
  return tq(level, `A recipe needs ${S(x)} ${CUP()} of ${g}. Is that more or less than 1/2 ${CUP()}?`, a, CUPS().filter((o) => o !== a).map((o): TCand => [o, `${o === "More than 1 ${CUP()}" ? `${x[0]} < ${x[1]}: less than 1 ${CUP()}. ` : ""}${why}`]), why);
};
const rcMost: Gen = (rnd, level) => {
  const xs = rnd() < 0.5 ? threeDen(rnd) : threeNum(rnd), gs = shuffled(rnd, ING()).slice(0, 3), i = xs.indexOf([...xs].sort((a, b) => cmpv(b, a))[0]), why = xs[0][1] === xs[1][1] ? `The parts are the same size: ${S(xs[i])} has the most.` : `${sameTopWhy} ${S(xs[i])} is the greatest.`;
  const cap = (g: string) => g[0].toUpperCase() + g.slice(1);
  return tq(level, `A recipe needs ${S(xs[0])} ${CUP()} of ${gs[0]}, ${S(xs[1])} ${CUP()} of ${gs[1]} and ${S(xs[2])} ${CUP()} of ${gs[2]}. Which does it need the most of?`, cap(gs[i]), [...gs.filter((_, j) => j !== i).map((g): TCand => [cap(g), `${S(xs[gs.indexOf(g)])} is less than ${S(xs[i])}. ${why}`]), [`The same of each`, `The amounts are not equal. ${why}`]], why);
};
const rcCheck: Gen = (rnd, level) => {
  const nm = who(rnd), g = pick(rnd, ING()), kind = pick(rnd, [0, 1, 2]), [x, y] = kind === 0 ? shuffled(rnd, pick(rnd, EQ)) : kind === 1 ? sameDen(rnd) : sameNum(rnd), c = cmpv(y, x), why = same(x, y) ? whyEq(x, y) : anyWhy(x, y);
  const R = ["It is just right", "It is too much", "It is too little"], a = R[c === 0 ? 0 : c > 0 ? 1 : 2];
  return tq(level, `A recipe needs ${S(x)} ${CUP()} of ${g}. ${nm} uses ${S(y)} ${CUP()}. Which is true?`, `${a}: ${S(y)} ${c === 0 ? "=" : c > 0 ? ">" : "<"} ${S(x)}`, [...[0, 1, 2].filter((j) => R[j] !== a).map((j): TCand => [`${R[j]}: ${S(y)} ${j === 0 ? "=" : j === 1 ? ">" : "<"} ${S(x)}`, `That sentence is not true. ${why}`]), [`It is too much: ${S(y)} > 1`, `${S(y)} is less than 1. ${why}`]], why);
};

const T13 = {
  fs: Q6(fsRead, fsHow, fsPick, fsDen, fsPair, fsSays),
  at: Q6(atRead, atHow, atPick, atTrue, atFour, atCut),
  om: Q6(omRead, omSq, omEach, omTrue, omWhite, omMore),
  id: Q6(idWhich, idPair, idDown, idHalf, idThree, idSays),
  of: Q6(ofBlank, ofDen, ofCutN, ofCutF, ofBack, ofWhite),
  nl: Q6(nlDot, nlPt, nlWhich, nlSays, nlThree, nlTwo),
  nf: Q6(nfBlank, nfBox, nfDen, nfDown, nfPast, nfTwo),
  ng: Q6(ngPt, ngHops, ngOne, ngWrong, ngTwo, ngSee),
  fe: Q6(feBlank, feUp, feDen, feStory, feTwo, feTop),
  cm: Q6(cmBars, cmPick, cmMore, cmReason, cmBetween, cmPaint),
  cd: Q6(cdTrue, cdPast(true), cdCould, cdRead, cdNot, cdMid),
  cl: Q6(clTwo, clSide(true), clGraph, clFar, clBetween, clSpaces),
  ol: Q6(olUp, olDown, olSecond, olFour, olModels, olKids),
  nm: Q6(nmBars, nmPick(true), nmReason, nmModels, nmThree, nmRibbon),
  cn: Q6(cnTrue, cnPast(true), cnCould, cnPizza, cnNot, cnSays),
  cu: Q6(cuTrue, cuMost(true), cuMost(false), cuCould, cuOrder, cuShare),
  nn: Q6(nnDots, nnWhich, nnGraph, nnClose, nnPast, nnFar),
  on: Q6(onUp, onDown, onMost, onFour, onModels, onKids),
  cf: Q6(cfDen, cfNum, cfEq, cfLook, cfNot, cfJuice),
  bm: Q6(bmHalf, bmSide(true), bmCmp, bmSide(false), bmOne, bmMid),
  bf: Q6(bfClose, bfMost(true), bfMost(false), bfLine, bfSays, bfLeft),
  ul: Q6(ulDots, ulWhich, ulGraph, ulEq, ulTwo, ulRight),
  gc: Q6(gcSide(true), gcSide(false), gcRead, gcOne, gcTwo, gcThree),
  go: Q6(goOrd(true), goOrd(false), goRight, goFour, goPast, goBetween),
  w1: Q6(w1Pt, w1Name, w1Hops, w1Which, w1Lines, w1Says),
  wn: Q6(wnBlank, wnVal, wnWhich, wnCut, wnNot, wnTrue),
  wm: Q6(wmName, wmWhole, wmPick, wmTwoNames, wmSays, wmMore),
  ju: Q6(juWho, juReason, juBench, juFair, juEq, juOne),
  rc: Q6(rcTwo(true), rcTwo(false), rcScoop, rcHalf, rcMost, rcCheck),
};

const I = (heading: string, text: string, e: string): IntroPart[] => [{ heading, text }, ex(e)];
const T13I = {
  fs: I("Equivalent fractions with strips", "Equivalent fractions are the same size. Put fraction strips of the same length one under the other. If the shaded part of one strip ends exactly where the shaded part of the other ends, the fractions are equivalent. Count the parts of each strip: the bottom number. Count its shaded parts: the top number. The same top number is NOT enough: smaller parts make less.", "A strip of fifths with 2 shaded ends where 4 tenths end: **2/5 = 4/10**. But 2/10 is shorter than 2/5."),
  at: I("Equivalent fractions with two models", "Draw two models of the same size. Shade the first fraction on one. On the other, shade parts until the same amount is shaded. Count the parts and the shaded parts of the second model: that fraction is equivalent. If each part of a model is cut into 2 equal pieces, there are twice as many pieces, twice as many shaded, and the shaded amount does not change.", "Model A: 3 of 5 parts shaded. Model B, the same size in 10 parts: 6 shaded covers the same amount. **3/5 = 6/10**."),
  om: I("Equivalent fractions in one model", "Thick lines cut a model into equal parts; thin lines cut each part into the same number of small squares. The shaded part has two names: the parts shaded out of all the parts, and the small squares shaded out of all the small squares. Both name the same amount, so they are equivalent. The white part also has two names.", "5 parts, each cut into 2 small squares: 10 squares. 2 parts shaded are 4 small squares: **2/5 = 4/10**, and the white part is 3/5 = 6/10."),
  id: I("Identify equivalent fractions", "Two fractions are equivalent when they name the same amount of the same whole. Picture them: if each part of one is cut into equal pieces, the fraction gets more parts and more shaded parts, but the same size. Watch out: keeping the top number, or adding the same number to the top and the bottom, does NOT give an equivalent fraction.", "1/5 = 2/10, because each fifth is 2 tenths. **3/5 = 6/10**. But 3/5 is not 3/10, and 3/5 is not 4/6."),
  of: I("Find equivalent fractions with one model", "Use the thin lines: count all the small squares for the bottom number and the shaded small squares for the top number. If a model has no thin lines, imagine cutting each part into the same number of pieces: multiply the parts and the shaded parts by that number. To go back, count the big parts.", "2/5 of a model, each part cut into 2: 5 × 2 = 10 pieces, 2 × 2 = 4 shaded. **2/5 = 4/10**."),
  nl: I("Equivalent fractions on number lines", "Draw number lines of the same length, one under the other, from 0 to 1. Cut each into its own number of equal spaces. Fractions at the same place, one over the other, are equivalent. Count spaces, not ticks, from 0. Past 1, the lines go on the same way.", "A line of fifths and a line of tenths: 2/5 is 2 spaces, right over 4 spaces of tenths. **2/5 = 4/10**."),
  nf: I("Find equivalent fractions with number lines", "Find the first fraction on the top line. Look straight down to the other line and count its spaces from 0: that is the missing top number. For a missing bottom number, count all the spaces from 0 to 1 on that line. Two lines under one fraction give two blanks at once.", "Fifths over tenths: 3/5 is over the tick 6 spaces from 0, and the tenths line has 10 spaces to 1: **3/5 = 6/10**."),
  ng: I("Graph equivalent fractions", "To graph a fraction equivalent to another, find where the first fraction is. On a line cut into more parts, the same place is more spaces from 0. Count the spaces from 0 to that place and mark it. Common slips: keeping the same top number, going one space too far, or counting back from 1.", "To graph a fraction equal to 4/5 on a line of tenths: 4/5 is 8 spaces of 1/10 from 0. **Mark 8/10**."),
  fe: I("Find equivalent fractions", "Think of each part cut into equal pieces. If every fifth is cut into 2 tenths, the top number and the bottom number are both multiplied by 2. Going back, 2 tenths make 1 fifth. Never just add the same number to the top and the bottom: that changes the size.", "4/5 = ___/10: each fifth is 2 tenths, 4 × 2 = 8, so **4/5 = 8/10**. And 4/5 is NOT 9/10."),
  cm: I("Compare with models: same bottom number", "Use models of the same size, cut into the same number of equal parts. The parts are then the same size, so the model with more parts shaded shows the greater fraction. Compare the top numbers. Write > (greater than), < (less than) or = (equal to); the open side faces the greater number.", "Two bars in fifths: 4 shaded and 2 shaded. **4/5 > 2/5**, and 2/5 < 4/5."),
  cd: I("Compare: same bottom number", "When the bottom numbers are the same, the wholes are cut into parts of the same size. Then the fraction with the greater top number is greater, because it has more parts. Equal top numbers mean equal fractions.", "7/10 and 3/10: tenths are the same size, and 7 > 3, so **7/10 > 3/10**. 3/10 < 7/10."),
  cl: I("Compare on a number line: same bottom number", "On a number line from 0 to 1 cut into equal spaces, a fraction is that many spaces from 0. The farther right a point is, the greater the fraction. With the same bottom number, count the spaces: more spaces is greater.", "A line of tenths: 6/10 is 6 spaces from 0 and 9/10 is 9 spaces, farther right: **9/10 > 6/10**."),
  ol: I("Order fractions: same bottom number", "With the same bottom number, all the parts are the same size. Order the fractions by their top numbers. Least to greatest: the smallest top number first. Greatest to least: the biggest first. Check each pair of neighbors.", "3/10, 9/10, 1/10 from least to greatest: **1/10, 3/10, 9/10**."),
  nm: I("Compare with models: same top number", "Use models of the same size. When the top numbers are the same, the same number of parts is shaded. Compare the size of the parts: a whole cut into fewer parts has bigger parts. So the fraction with the smaller bottom number is greater.", "2/5 and 2/10 on bars of the same length: fifths are bigger than tenths, so **2/5 > 2/10**."),
  cn: I("Compare: same top number", "With the same top number, both fractions have the same number of parts. The more parts a whole is cut into, the smaller each part. So the smaller bottom number gives the greater fraction. A greater bottom number does NOT make a greater fraction.", "3/5 and 3/10: fifths are bigger parts, so **3/5 > 3/10**, and 3/10 < 3/5."),
  cu: I("Compare unit fractions", "A unit fraction has 1 as its top number: one part of a whole. The more equal parts a whole is cut into, the smaller each part. So among unit fractions, the one with the smallest bottom number is the greatest, and the one with the biggest bottom number is the least.", "1/5 and 1/10: a whole cut into 5 has bigger parts than one cut into 10. **1/5 > 1/10**."),
  nn: I("Same top number on number lines", "Use number lines of the same length. Graph each fraction: the same number of spaces from 0, but the spaces are not the same length. The line cut into fewer parts has longer spaces, so its point is farther right: that fraction is greater. Past 1 it works the same way.", "On a line of fifths and a line of tenths, 3 spaces from 0: 3/5 is farther right. **3/5 > 3/10**."),
  on: I("Order fractions: same top number", "With the same top number, the fraction with the smallest bottom number has the biggest parts, so it is the greatest. The one with the biggest bottom number is the least. To order from least to greatest, put the bottom numbers from biggest to smallest.", "2/5, 2/10, 2/7 from least to greatest: **2/10, 2/7, 2/5**."),
  cf: I("Compare fractions", "First look at the fractions. Same bottom number: the parts are the same size, compare the top numbers. Same top number: the same number of parts, compare the size of the parts (the smaller bottom number has bigger parts). Equivalent fractions are equal: write =.", "7/10 and 4/10: same parts, 7 > 4. 1/5 and 1/10: fifths are bigger. **2/5 = 4/10**."),
  bm: I("Compare with benchmarks", "A benchmark is a number you know well, like 1/2 or 1. A fraction is less than 1/2 when its top number is less than half its bottom number, and more than 1/2 when it is more. It is more than 1 when its top number is more than its bottom number. If one fraction is below 1/2 and the other above, the one above is greater.", "2/10 is less than 1/2 (2 < 5) and 4/5 is more (4 > 2 and a half): **2/10 < 4/5**."),
  bf: I("Benchmark fractions", "0, 1/2 and 1 are benchmark fractions. To tell which one a fraction is closest to, count how many parts it is from 0, from 1/2 and from 1. Fractions near 0 have a small top number; near 1, the top number is close to the bottom number; near 1/2, the top number is close to half the bottom number.", "9/10 is 9 tenths from 0, 4 from 1/2 and 1 from 1: **9/10 is closest to 1**. 1/10 is closest to 0."),
  ul: I("Compare on number lines", "Use number lines of the same length from 0, each cut into its own number of equal spaces. Graph each fraction by counting spaces from 0. The point farther right shows the greater fraction; points one over the other are equal. Past 1, keep counting the spaces.", "On a line of fifths and a line of tenths: 3/5 is farther right than 4/10, so **3/5 > 4/10**."),
  gc: I("Graph and compare", "Graph a fraction by counting its spaces from 0 on its own line. To find a fraction greater than a point, look to the right of it; less, to the left. Lines of the same length can be compared even when they are cut into different parts.", "Fifths over tenths: 2/5 is over 4/10. Points to the right of it, like **7/10**, are greater."),
  go: I("Graph and order", "Graph all the fractions on one line cut into the smallest parts that fit them all: for halves, fourths and eighths use eighths; for halves, thirds and sixths use sixths. Then read the points from left to right: that is least to greatest.", "1/2, 3/10 and 4/5 on a line of tenths: 5/10, 3/10 and 8/10. Least to greatest: **3/10, 1/2, 4/5**."),
  w1: I("Fractions equal to 1", "From 0 to 1, a number line cut into n equal spaces has n spaces. So 1 is n/n: all the parts of the whole. Count the spaces, not the ticks: there is one more tick than spaces.", "A line of fifths: 1 is 5 spaces from 0, so **1 = 5/5**. A line of tenths: 1 = 10/10."),
  wn: I("Fractions equal to whole numbers", "Each whole is cut into the same number of parts. 2 wholes cut into fifths are 2 × 5 = 10 fifths. A whole number can also be written over 1: 2 = 2/1. A fraction is a whole number when its top number is a multiple of its bottom number.", "**3 = 15/5**, because 3 wholes are 3 × 5 = 15 fifths. And 20/10 = 2. But 7/5 is not a whole number."),
  wm: I("Whole numbers with models", "When each model is 1 whole, count the whole models: that is the whole number. Count all the shaded parts for the top number, and the parts of ONE whole for the bottom number. Each whole model can also be written as 1/1, so 2 whole models are 2/1.", "2 whole bars, each cut into fifths: 10 fifths, **10/5 = 2 = 2/1**."),
  ju: I("Compare and justify", "Say why a comparison is true. Same bottom number: the parts are the same size, so more parts is more. Same top number: the smaller bottom number has bigger parts. Use 1/2 or 1 when one fraction is below and the other above. Compare only parts of wholes of the same size.", "4/5 > 4/10 because fifths are bigger than tenths. 3/10 < 4/5 because **3/10 is less than 1/2** and 4/5 is more."),
  rc: I("Fractions in recipes", "Recipes use fractions of a cup. To tell which ingredient is more, compare the fractions: same bottom number, compare tops; same top number, the smaller bottom number is more; use 1/2 as a benchmark; equivalent amounts are the same. A 1/n cup scoop filled k times holds k/n cup.", "A recipe needs 4/5 cup of milk: with a 1/10 cup scoop that is **8 scoops**, since 4/5 = 8/10."),
  rcM: I("Fractions in recipes", "Recipes use fractions of a liter. To tell which ingredient is more, compare the fractions: same bottom number, compare tops; same top number, the smaller bottom number is more; use 1/2 as a benchmark; equivalent amounts are the same. A 1/n liter jug filled k times holds k/n liter.", "A recipe needs 4/5 liter of milk: with a 1/10 liter jug that is **8 jugs**, since 4/5 = 8/10."),
};

export const CHAPTERS: GkChapter[] = [
  C("13.1.1", T13I.fs, T13.fs), C("13.1.2", T13I.at, T13.at), C("13.1.3", T13I.om, T13.om), C("13.1.4", T13I.id, T13.id), C("13.1.5", T13I.of, T13.of),
  C("13.2.1", T13I.nl, T13.nl), C("13.2.2", T13I.nf, T13.nf), C("13.2.3", T13I.ng, T13.ng), C("13.2.4", T13I.fe, T13.fe),
  C("13.3.1", T13I.cm, T13.cm), C("13.3.2", T13I.cd, T13.cd), C("13.3.3", T13I.cl, T13.cl), both(C("13.3.4", T13I.ol, T13.ol), "us"),
  C("13.4.1", T13I.nm, T13.nm), C("13.4.2", T13I.cn, T13.cn), C("13.4.3", T13I.cu, T13.cu), C("13.4.4", T13I.nn, T13.nn), both(C("13.4.5", T13I.on, T13.on), "us"),
  C("13.5.1", T13I.cf, T13.cf), C("13.5.2", T13I.bm, T13.bm), C("13.5.3", T13I.bf, T13.bf),
  C("13.6.1", T13I.ul, T13.ul), C("13.6.2", T13I.gc, T13.gc), C("13.6.3", T13I.go, T13.go),
  C("13.7.1", T13I.w1, T13.w1), C("13.7.2", T13I.wn, T13.wn), C("13.7.3", T13I.wm, T13.wm),
  C("13.8.1", T13I.ju, T13.ju), both(C("13.8.2", T13I.rcM, T13.rc), "metric", T13I.rc),
];
