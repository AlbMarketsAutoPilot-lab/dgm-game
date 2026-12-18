// Math mode M9, Grade 5 Topic 2
// ==== Topic 2: Use Models and Strategies to Add and Subtract Decimals. Grade 4 Topic 17 adds and subtracts decimals to
// hundredths with decimal squares (past one whole) and with the points lined up (a missing addend, two steps). Topic 2
// is Common Core 5.NBT.B.7 (with 5.NBT.A.4 for estimates): properties of addition with three and four decimals
// (Commutative and Associative, pairs that make wholes, whole numbers and decimals mixed, checking a sum), compensation
// (adding and subtracting, keeping a sum or a difference the same), estimates by rounding to wholes and tenths and with
// benchmarks (quarters, halves), models of up to three wholes (regrouping hundredths and tenths, how much more to shade
// or to cross out, regrouping a whole or a tenth before subtracting, a third number), adding and subtracting to
// thousandths and in the hundreds, decimals with a given sum or difference (pairs, triples, the closest), missing
// numbers and digits in addition and subtraction sentences, both sides equal, mixed addition and subtraction with
// parentheses, which mistake (points not lined up, no regrouping, the smaller digit from the larger), and word problems
// with money, scores, race times, and (2.6.1) distance, weight and liquid volume in Metric and US units. Introductions
// write the operations in words; no decimal of an introduction is an answer. The wrong answers are the slips named.
import { type GkChapter, int, pick, type Rnd, shuffled } from "../gk";
import type { IntroPart, Level, Question } from "../course";
import type { CountPic } from "../../render/art-count";
import { by, C, type Cand, D3, d3q, Dp, form, type Gen, I, noBan, nq, Q6, re, type TCand, tq, vq, who } from "./shared";

let US = false;
/** places after the point of a number kept in thousandths */
const pl = (v: number) => (v % 1000 === 0 ? 0 : v % 100 === 0 ? 1 : v % 10 === 0 ? 2 : 3);
/** a decimal in thousandths with p places (its last digit not 0), its whole part lo to hi */
const dv = (rnd: Rnd, lo0: number, hi0: number, p: number) => re(() => { const lo = Math.ceil(lo0), hi = Math.max(lo, Math.floor(hi0)), u = 10 ** (3 - p), v = int(rnd, lo * 10 ** p, (hi + 1) * 10 ** p - 1) * u; return v > 0 && (!p || (v / u) % 10 !== 0) ? v : undefined; });
const $ = (v: number) => `$${Dp(v, 2)}`;
const dig = (v: number, i: number) => Math.floor(v / 10 ** i) % 10;
const each = (a: number, b: number, f: (x: number, y: number) => number) => { let t = 0; for (let i = 0; i < 7; i++) t += f(dig(a, i), dig(b, i)) * 10 ** i; return t; };
/** each place added without regrouping */
const noCarry = (a: number, b: number) => each(a, b, (x, y) => (x + y) % 10);
/** the smaller digit taken from the larger in each place */
const absDig = (a: number, b: number) => each(a, b, (x, y) => Math.abs(x - y));
/** the points not lined up: the number with fewer places slid to the right */
const slid = (a: number, b: number): [number, number] => { const pa = pl(a), pb = pl(b); return pa >= pb ? [a, b / 10 ** (pa - pb)] : [a / 10 ** (pb - pa), b]; };
const misAdd = (a: number, b: number) => { const [x, y] = slid(a, b); return x + y; };
const misSub = (a: number, b: number) => { const [x, y] = slid(a, b); return x - y; };
const two = (rnd: Rnd) => re(() => { const a = who(rnd), b = who(rnd); return a !== b ? [a, b] : undefined; });
/** the partner of a: its part after the point and a's make one whole (whole part lo to hi) */
const partner = (rnd: Rnd, a: number, lo: number, hi: number) => int(rnd, lo, hi) * 1000 + 1000 - (a % 1000);
/** a number just below a whole: [W − e, W, e], e from 1 to 9 in the last of p places */
const below = (rnd: Rnd, lo: number, hi: number, p: number) => { const W = int(rnd, lo, hi) * 1000, e = int(rnd, 1, 9) * 10 ** (3 - p); return [W - e, W, e]; };
const near = (s: number): Cand[] => [[s + 100, "That is 0.1 too much: check the tenths."], [s - 100, "That is 0.1 too little: check the tenths."], [s + 1000, "That is 1 too much: check the ones."], [s - 10, "That is 0.01 too little: check the hundredths."]];
const slipsAdd = (a: number, b: number): Cand[] => [[misAdd(a, b), "That lines up the last digits, not the decimal points."], [noCarry(a, b), "That forgets to regroup: 10 in one place make 1 in the place to its left."]];
const slipsSub = (a: number, b: number): Cand[] => [[misSub(a, b), "That lines up the last digits, not the decimal points."], [absDig(a, b), "That takes the smaller digit from the larger one in each place instead of regrouping."]];
/** money: the answer and the slips in thousandths, written in dollars and cents */
const mq = (level: Level, question: string, ans: number, cands: Cand[], why: string, extra: Partial<Question> = {}) =>
  vq(level, question, $(ans), cands.filter(([v]) => v > 0 && v % 10 === 0).map(([v, t]): TCand => [$(v), t]), why, extra);
const pairs = <T>(l: T[]) => l.flatMap((x, i) => l.slice(i + 1).map((y): [T, T] => [x, y]));
const lab = ([u, v]: number[]) => `${D3(u)} and ${D3(v)}`;
const list = (l: number[]) => l.map(D3).join(", ");
/** four numbers, exactly one pair meets the target T by f (a sum or a difference); the options are pairs */
function pairQ(rnd: Rnd, level: Level, question: string, l: number[], f: (u: number, v: number) => number, sym: string, T: number): Question | undefined {
  const ps = pairs(l), good = ps.filter(([u, v]) => f(u, v) === T);
  if (good.length !== 1) return undefined;
  const ex = ([u, v]: number[]) => (sym === "+" ? `${D3(u)} + ${D3(v)}` : `${D3(Math.max(u, v))} − ${D3(Math.min(u, v))}`);
  return tq(level, question, lab(good[0]), shuffled(rnd, ps.filter((p) => p !== good[0])).map((p): TCand => [lab(p), `${ex(p)} = ${D3(f(p[0], p[1]))}, not ${D3(T)}.`]), `${ex(good[0])} = ${D3(T)}.`);
}
/** the closest pair to T by f: one pair is nearest by a clear margin */
function closeQ(rnd: Rnd, level: Level, question: string, l: number[], f: (u: number, v: number) => number, sym: string, T: number): Question | undefined {
  const ps = pairs(l).map((p) => ({ p, d: Math.abs(f(p[0], p[1]) - T) })).sort((a, b) => a.d - b.d);
  if (ps[0].d === 0 || ps[1].d < ps[0].d + 20) return undefined;
  const ex = ([u, v]: number[]) => (sym === "+" ? `${D3(u)} + ${D3(v)}` : `${D3(Math.max(u, v))} − ${D3(Math.min(u, v))}`);
  return tq(level, question, lab(ps[0].p), shuffled(rnd, ps.slice(1)).map(({ p, d }): TCand => [lab(p), `${ex(p)} = ${D3(f(p[0], p[1]))}, which is ${D3(d)} away from ${D3(T)}.`]), `${ex(ps[0].p)} = ${D3(f(ps[0].p[0], ps[0].p[1]))}, only ${D3(ps[0].d)} away from ${D3(T)}.`);
}
/** A box for one digit of a number: the options are digits from both sides of it (rule 11); f(o) is the sentence with o. */
function digQ(rnd: Rnd, level: Level, question: (box: string) => string, x: number, i: number, f: (o: number) => string): Question {
  const d = dig(x, i), lo = Math.max(0, d - 6), hi = Math.min(3, d), r = int(rnd, lo, hi), p = pl(x), s = Dp(x, p);
  const at = s.length - 1 - (i - (3 - p)), box = s.slice(0, at) + "□" + s.slice(at + 1);
  const os = [...Array(r)].map((_, k) => d - 1 - k).concat([...Array(3 - r)].map((_, k) => d + 1 + k));
  return tq(level, question(box), String(d), os.map((o): TCand => [String(o), `With ${o}, ${f(o)} is not true.`]), `With ${d}: ${f(d)}.`);
}
const H = (h: number) => D3(10 * h);
/** decimal squares (Grade 4 Topic 12): blue a hundredths, then orange b after it */
const addPic = (a: number, b: number): CountPic => {
  const n = Math.ceil((a + b) / 100), ks: number[] = [], k2: number[] = [];
  for (let i = 0; i < n; i++) { const x = Math.min(100, Math.max(0, a - 100 * i)); ks.push(x); k2.push(Math.min(100, Math.max(0, a + b - 100 * i)) - x); }
  return { kind: "dgrid", n: 100, ks, k2 };
};
/** a hundredths shaded on n squares (at least enough for it) */
const shadePic = (a: number, n = Math.ceil(a / 100)): CountPic => ({ kind: "dgrid", n: 100, ks: [...Array(n)].map((_, i) => Math.min(100, Math.max(0, a - 100 * i))) });
/** a hundredths shaded, the last b of them crossed out */
const subPic = (a: number, b: number): CountPic => {
  const ks = (shadePic(a) as { ks: number[] }).ks, x = ks.map(() => 0);
  let r = b;
  for (let i = ks.length - 1; i >= 0 && r > 0; i--) { x[i] = Math.min(ks[i], r); r -= x[i]; }
  return { kind: "dgrid", n: 100, ks, x };
};
const wth = (w: number, t: number, h: number) => `${w} ${w === 1 ? "whole" : "wholes"}, ${t} ${t === 1 ? "tenth" : "tenths"} and ${h} ${h === 1 ? "hundredth" : "hundredths"}`;

// ======================= 2.1.1 use properties to add three decimals =======================
const apSum: Gen = (rnd, level) => {
  const a = dv(rnd, 1, 8, 2), c = partner(rnd, a, 0, 6), b = dv(rnd, 1, 9, 1), s = a + b + c, e = `${D3(a)} + ${D3(b)} + ${D3(c)}`;
  return d3q(level, form(rnd, `Use properties to add: ${e}.`, `What is ${e}? Add the two numbers that make a whole number first.`), s, [
    [s - 1000, `That forgets the 1 whole made when ${D3(a)} and ${D3(c)} are added.`], [s - b + b / 10, `That reads ${D3(b)} as ${D3(b / 10)}: line up the points.`], [a + c, `That leaves out ${D3(b)}.`], ...near(s)],
  `${D3(a)} + ${D3(c)} = ${D3(a + c)}, a whole number; then ${D3(a + c)} + ${D3(b)} = ${D3(s)}.`);
};
const apPair: Gen = (rnd, level) => re(() => {
  const x = dv(rnd, 0, 2, 2), y = partner(rnd, x, 0, 2), l = shuffled(rnd, [x, y, dv(rnd, 0, 2, 2), dv(rnd, 0, 2, 2)]);
  if (new Set(l).size < 4) return undefined;
  const ps = pairs(l), good = ps.filter(([u, v]) => (u + v) % 1000 === 0);
  if (good.length !== 1) return undefined;
  return tq(level, form(rnd, `Which two numbers have a sum that is a whole number? ${list(l)}`, `To add ${l.map(D3).join(" + ")} in your head, which two numbers would you add first to make a whole number?`), lab(good[0]),
    shuffled(rnd, ps.filter((p) => p !== good[0])).map(([u, v]): TCand => [lab([u, v]), `${D3(u)} + ${D3(v)} = ${D3(u + v)}, which is not a whole number.`]),
    `${D3(x)} + ${D3(y)} = ${D3(x + y)}: the parts after the point make 1 whole.`);
});
const PROPS = ["Commutative Property of Addition", "Associative Property of Addition", "Identity Property of Addition", "Distributive Property"];
const PWHY = ["That property changes the order of the addends.", "That property changes only the grouping.", "That property adds 0.", "That property multiplies a sum."];
const apProp: Gen = (rnd, level) => {
  const [a, b, c] = [dv(rnd, 0, 9, 2), dv(rnd, 0, 9, 1), dv(rnd, 0, 9, 3)].map(D3), k = int(rnd, 0, 3), ans = k === 0 ? 1 : 0;
  const eq = [`(${a} + ${b}) + ${c} = ${a} + (${b} + ${c})`, `${a} + (${b} + ${c}) = ${a} + (${c} + ${b})`, `(${a} + ${b}) + ${c} = ${c} + (${a} + ${b})`, `${a} + ${b} + ${c} = ${b} + ${a} + ${c}`][k];
  return tq(level, form(rnd, `Which property does this equation show? ${eq}`, `Which property of addition is shown? ${eq}`), PROPS[ans], [0, 1, 2, 3].filter((i) => i !== ans).map((i): TCand => [PROPS[i], PWHY[i]]),
    ans ? "The numbers stay in the same order; only the parentheses move." : "The order of the addends changes.");
};
const apMissing: Gen = (rnd, level) => {
  const [a, b, c] = re(() => { const l = shuffled(rnd, [dv(rnd, 0, 9, 2), dv(rnd, 0, 9, 2), dv(rnd, 0, 9, 1)]); return new Set([...l, l[0] + l[1], l[1] + l[2], l[0] + l[2]]).size === 6 ? l : undefined; });
  const [A, B, Cc] = [a, b, c].map(D3), eq = pick(rnd, [`(${A} + ___) + ${Cc} = ${A} + (${B} + ${Cc})`, `${A} + ${B} + ${Cc} = ${Cc} + ${A} + ___`, `(${A} + ${B}) + ${Cc} = ${A} + (___ + ${Cc})`]);
  return d3q(level, form(rnd, `What number makes this equation true? ${eq}`, `Which number goes in the blank? ${eq}`), b, [
    [a, `That is ${A}, which is already on both sides.`], [c, `That is ${Cc}, which is already on both sides.`], [b + c, "That adds two numbers; the blank holds one number."], [a + b, "That adds two numbers; the blank holds one number."]],
  `Both sides must have the same three numbers, ${A}, ${B} and ${Cc}: the blank is ${B}.`);
};
const apFour: Gen = (rnd, level) => {
  const a = dv(rnd, 1, 6, 3), c = partner(rnd, a, 0, 5), b = dv(rnd, 1, 9, 2), d = partner(rnd, b, 0, 5), s = a + b + c + d, e = `${D3(a)} + ${D3(b)} + ${D3(c)} + ${D3(d)}`;
  return d3q(level, form(rnd, `Use properties to find ${e}.`, `What is ${e}? Look for pairs that make whole numbers.`), s, [
    [s - 1000, "That forgets the 1 whole made by one of the pairs."], [s - 2000, "That forgets the wholes made by both pairs."], [a + c, "That adds only one pair."], [s + 1000, "That counts one whole too many."]],
  `${D3(a)} + ${D3(c)} = ${D3(a + c)} and ${D3(b)} + ${D3(d)} = ${D3(b + d)}; ${D3(a + c)} + ${D3(b + d)} = ${D3(s)}.`);
};
const apStory: Gen = (rnd, level) => {
  const N = who(rnd), k = int(rnd, 0, 2);
  if (k === 0) {
    const a = dv(rnd, 2, 9, 2), c = partner(rnd, a, 0, 4), b = dv(rnd, 1, 9, 2), s = a + b + c;
    return mq(level, `${N} buys a book for ${$(a)}, a pen for ${$(b)} and a card for ${$(c)}. How much does ${N} spend in all?`, s, [
      [s - 1000, "That forgets the dollar made by the cents of the book and the card."], [a + c, "That leaves out the pen."], [s + 1000, "That is $1 too much."], [s - 100, "That is 10 cents too little."]],
    `${$(a)} + ${$(c)} = ${$(a + c)}, then ${$(a + c)} + ${$(b)} = ${$(s)}.`);
  }
  const [lo, p] = k === 1 ? [10, 2] : [8, 3], a = dv(rnd, lo, lo + 1, p), c = partner(rnd, a, lo - 1, lo), b = dv(rnd, lo, lo + 1, 2), s = a + b + c;
  const q = k === 1 ? `In a relay, three runners ran their laps in ${D3(a)}, ${D3(b)} and ${D3(c)} seconds. What was the team's total time in seconds?` : `${N}'s scores on three events were ${D3(a)}, ${D3(b)} and ${D3(c)}. What is ${N}'s total score?`;
  return d3q(level, q, s, [[s - 1000, `That forgets the 1 whole made by ${D3(a)} and ${D3(c)}.`], [a + c, `That leaves out ${D3(b)}.`], [s + 1000, "That counts one whole too many."], ...near(s)],
    `${D3(a)} + ${D3(c)} = ${D3(a + c)}, then ${D3(a + c)} + ${D3(b)} = ${D3(s)}.`);
};

// ======================= 2.1.2 use compensation to add and subtract =======================
const cpStep: Gen = (rnd, level) => {
  const N = who(rnd);
  if (rnd() < 0.5) {
    const [a, W, e] = below(rnd, 2, 9, 2), b = dv(rnd, 1, 9, 2), E = D3(e), E10 = D3(10 * e);
    return tq(level, `To add ${D3(a)} + ${D3(b)}, ${N} adds ${E} to ${D3(a)} to make ${D3(W)}. What must ${N} do to ${D3(b)} to keep the sum the same?`, `Subtract ${E}`, [
      [`Add ${E}`, `That adds ${E} twice, so the sum grows by ${D3(2 * e)}.`], [`Subtract ${E10}`, `That takes away ${E10}, not the ${E} that was added.`], [`Add ${E10}`, "That makes the sum bigger."]],
    `${E} was added to ${D3(a)}, so take ${E} from ${D3(b)}: ${D3(W)} + ${D3(b - e)} = ${D3(a + b)}.`);
  }
  const [b, W, e] = below(rnd, 2, 6, 2), a = dv(rnd, W / 1000 + 1, W / 1000 + 9, 2), E = D3(e), E10 = D3(10 * e);
  return tq(level, `To find ${D3(a)} − ${D3(b)}, ${N} adds ${E} to ${D3(b)} to make ${D3(W)}. What must ${N} do to ${D3(a)} to keep the difference the same?`, `Add ${E}`, [
    [`Subtract ${E}`, `That makes the difference ${D3(2 * e)} too small.`], [`Add ${E10}`, `That adds ${E10}, not the ${E} that was added.`], [`Subtract ${E10}`, "That makes the difference smaller."]],
  `Add ${E} to both numbers: ${D3(a + e)} − ${D3(W)} = ${D3(a - b)}.`);
};
const cpSum: Gen = (rnd, level) => {
  const [a, W, e] = below(rnd, 2, 9, 2), b = dv(rnd, 1, 9, pick(rnd, [1, 2])), s = a + b;
  return d3q(level, form(rnd, `Use compensation to add: ${D3(a)} + ${D3(b)}.`, `What is ${D3(a)} + ${D3(b)}? Make ${D3(a)} a whole number first.`), s, [
    [W + b, `That adds ${D3(e)} to ${D3(a)} but never takes it back.`], [W + b + e, `That adds ${D3(e)} again instead of taking it away.`], [W + b - 10 * e, `That takes away ${D3(10 * e)}, not ${D3(e)}.`], ...near(s)],
  `${D3(a)} + ${D3(e)} = ${D3(W)}; ${D3(W)} + ${D3(b)} = ${D3(W + b)}; take back ${D3(e)}: ${D3(s)}.`);
};
const cpSub: Gen = (rnd, level) => {
  const [b, W, e] = below(rnd, 2, 6, 2), a = dv(rnd, W / 1000 + 1, W / 1000 + 9, pick(rnd, [1, 2])), d = a - b;
  return d3q(level, form(rnd, `Use compensation to subtract: ${D3(a)} − ${D3(b)}.`, `What is ${D3(a)} − ${D3(b)}? Subtract ${D3(W)} first.`), d, [
    [a - W, `That subtracts ${D3(W)} but forgets to add back ${D3(e)}.`], [a - W - e, `That takes away ${D3(e)} again; ${D3(W)} is ${D3(e)} too much, so add ${D3(e)} back.`], [a - W + 10 * e, `That adds back ${D3(10 * e)}, not ${D3(e)}.`], ...near(d)],
  `${D3(a)} − ${D3(W)} = ${D3(a - W)}; ${D3(W)} is ${D3(e)} more than ${D3(b)}, so add it back: ${D3(d)}.`);
};
const cpSame: Gen = (rnd, level) => {
  const [b, W, e] = below(rnd, 2, 6, pick(rnd, [2, 3])), a = dv(rnd, W / 1000 + 1, W / 1000 + 9, 2), x = a + e, eq = `${D3(a)} − ${D3(b)} = ___ − ${D3(W)}`;
  return d3q(level, form(rnd, `Add the same amount to both numbers: ${eq}. What number goes in the blank?`, `${D3(b)} is close to ${D3(W)}. Which number makes this true? ${eq}`), x, [
    [a - e, `That subtracts ${D3(e)} from ${D3(a)}; ${D3(e)} was added to ${D3(b)}, so add it to ${D3(a)} too.`], [a, `That adds ${D3(e)} only to ${D3(b)}: the difference changes.`], [a + 10 * e, `That adds ${D3(10 * e)}, not ${D3(e)}.`], [a + 2 * e, `That adds ${D3(e)} twice.`]],
  `${D3(b)} + ${D3(e)} = ${D3(W)}, so add ${D3(e)} to ${D3(a)} too: ${D3(x)} − ${D3(W)} = ${D3(a - b)}.`);
};
const cpWhich: Gen = (rnd, level) => {
  const p = pick(rnd, [2, 3]);
  if (rnd() < 0.5) {
    const [a, W, e] = below(rnd, 3, 9, p), b = dv(rnd, 2, 9, 2), f = (x: number) => `${D3(W)} + ${D3(x)}`;
    return tq(level, `Which has the same value as ${D3(a)} + ${D3(b)}?`, f(b - e), [[f(b + e), `That adds ${D3(e)} to both numbers.`], [f(b), `That adds ${D3(e)} and never takes it back.`], [f(b - 10 * e), `That takes away ${D3(10 * e)}, not ${D3(e)}.`]],
      `${D3(a)} + ${D3(e)} = ${D3(W)}, so take ${D3(e)} from ${D3(b)}: ${f(b - e)} = ${D3(a + b)}.`);
  }
  const [b, W, e] = below(rnd, 2, 6, p), a = dv(rnd, W / 1000 + 1, W / 1000 + 9, 2), f = (x: number) => `${D3(x)} − ${D3(W)}`;
  return tq(level, `Which has the same value as ${D3(a)} − ${D3(b)}?`, f(a + e), [[f(a - e), `That takes ${D3(e)} away; add it to both numbers instead.`], [f(a), `That adds ${D3(e)} to ${D3(b)} only.`], [f(a + 10 * e), `That adds ${D3(10 * e)}, not ${D3(e)}.`]],
    `Add ${D3(e)} to both numbers: ${f(a + e)} = ${D3(a - b)}.`);
};
const cpStory: Gen = (rnd, level) => {
  const N = who(rnd), [b, W, e] = below(rnd, 3, 15, 2), a = dv(rnd, W / 1000 + 2, W / 1000 + 20, 2), d = a - b;
  const q = form(rnd, `${N} has ${$(a)} and spends ${$(b)} on a book. How much money is left?`, `${N} pays for a ${$(b)} game with ${$(a)}. How much change does ${N} get?`, `A coat costs ${$(a)}. ${N} has saved ${$(b)}. How much more does ${N} need?`);
  return mq(level, q, d, [[a - W, `That subtracts ${$(W)} but forgets to add back ${$(e)}.`], [a - W - e, `That takes ${$(e)} away again instead of adding it back.`], [a + b, "That adds; this asks for a difference, so subtract."], ...near(d)],
    `${$(a)} − ${$(W)} = ${$(a - W)}; ${$(W)} is ${$(e)} more than ${$(b)}, so add it back: ${$(d)}.`);
};

// ======================= 2.1.3 add using properties =======================
const prTrue: Gen = (rnd, level) => {
  const [a, b, c] = [dv(rnd, 1, 9, 2), dv(rnd, 1, 9, 1), dv(rnd, 1, 9, 3)], [A, B, Cc] = [a, b, c].map(D3);
  const ok = rnd() < 0.5 ? `${A} + ${B} = ${B} + ${A}` : `(${A} + ${B}) + ${Cc} = ${A} + (${B} + ${Cc})`;
  return tq(level, form(rnd, "Which equation is true?", "Which of these equations is true?"), ok, shuffled(rnd, [
    [`${A} − ${B} = ${B} − ${A}`, "Subtraction has no Commutative Property: the two sides are not equal."], [`${A} + ${B} = ${A} + ${D3(b / 10)}`, `${B} and ${D3(b / 10)} are not equal: the point moved.`],
    [`(${A} + ${B}) + ${Cc} = ${A} + (${B} − ${Cc})`, `The right side subtracts ${Cc} instead of adding it.`], [`${A} + ${B} + ${Cc} = ${A} + ${Cc}`, `The right side leaves out ${B}.`]] as TCand[]),
  "Changing the order or the grouping of addends keeps the sum the same.");
};
const prSame: Gen = (rnd, level) => {
  const [a, b, c] = re(() => { const l = [dv(rnd, 2, 9, 2), dv(rnd, 0, 1, 1), dv(rnd, 1, 9, 3)]; return new Set(l).size === 3 ? l : undefined; }), [A, B, Cc] = [a, b, c].map(D3);
  const ok = pick(rnd, [`${Cc} + (${A} + ${B})`, `${B} + (${Cc} + ${A})`]);
  return tq(level, form(rnd, `Which has the same value as ${A} + ${B} + ${Cc}?`, `Which expression is equal to ${A} + ${B} + ${Cc}?`), ok, shuffled(rnd, [
    [`${Cc} + (${A} − ${B})`, `That subtracts ${B} instead of adding it.`], [`${A} + ${Cc}`, `That leaves out ${B}.`], [`${Cc} + ${A} + ${D3(b * 10)}`, `${D3(b * 10)} is not ${B}: the point moved.`], [`(${A} + ${B}) − ${Cc}`, `That subtracts ${Cc}.`]] as TCand[]),
  "Changing the order or the grouping of addends keeps the sum the same.");
};
const prGroup: Gen = (rnd, level) => {
  const [a, b, c, d] = re(() => { const a = dv(rnd, 0, 5, 2), c = partner(rnd, a, 0, 5), b = dv(rnd, 1, 6, 1), d = partner(rnd, b, 0, 5); return new Set([a, b, c, d]).size === 4 ? [a, b, c, d] : undefined; });
  const [A, B, Cc, Dd] = [a, b, c, d].map(D3), eq = `${A} + ${B} + ${Cc} + ${Dd} = (${A} + ___) + (${B} + ${Dd})`;
  return d3q(level, form(rnd, `Group the numbers to make whole numbers. Which number goes in the blank? ${eq}`, `What number makes this equation true? ${eq}`), c, [
    [b, `${B} is already in the second pair.`], [d, `${Dd} is already in the second pair.`], [a, `${A} is already in the first pair.`], [c + 1000, `That is 1 too much: ${A} + ${D3(c + 1000)} is not on the left side.`]],
  `The left side has ${A}, ${B}, ${Cc} and ${Dd}; the blank is the one not yet on the right: ${Cc}. ${A} + ${Cc} = ${D3(a + c)}.`);
};
const prMixed: Gen = (rnd, level) => {
  const w1 = int(rnd, 11, 49) * 1000, w2 = int(rnd, 2, 9) * 1000, a = dv(rnd, 1, 9, 1), b = partner(rnd, a, 0, 5), s = w1 + w2 + a + b, e = `${D3(w1)} + ${D3(a)} + ${D3(w2)} + ${D3(b)}`;
  return d3q(level, form(rnd, `What is ${e}?`, `Use properties to add: ${e}.`), s, [
    [s - 1000, `That forgets the 1 whole made by ${D3(a)} and ${D3(b)}.`], [w1 + w2, `That adds only the whole numbers ${D3(w1)} and ${D3(w2)}.`], [s - w2 + w2 / 10, `That reads ${D3(w2)} as ${D3(w2 / 10)}.`], ...near(s)],
  `${D3(w1)} + ${D3(w2)} = ${D3(w1 + w2)} and ${D3(a)} + ${D3(b)} = ${D3(a + b)}; ${D3(w1 + w2)} + ${D3(a + b)} = ${D3(s)}.`);
};
const prError: Gen = (rnd, level) => {
  const N = who(rnd), a = dv(rnd, 1, 8, 2), c = partner(rnd, a, 0, 5), b = dv(rnd, 1, 9, 1), s = a + b + c, k = rnd() < 0.5, K = k ? s - 1000 : s - b + b / 10;
  return d3q(level, `${N} found ${D3(a)} + ${D3(b)} + ${D3(c)} = ${D3(K)}. What is the correct sum?`, s, [
    [K, k ? `That is ${N}'s sum: it forgets the 1 whole made by ${D3(a)} and ${D3(c)}.` : `That is ${N}'s sum: it reads ${D3(b)} as ${D3(b / 10)}.`], [a + c, `That leaves out ${D3(b)}.`], [s + 1000, "That is 1 too much."], ...near(s)],
  `${D3(a)} + ${D3(c)} = ${D3(a + c)}, then ${D3(a + c)} + ${D3(b)} = ${D3(s)}.`);
};
const prStory: Gen = (rnd, level) => {
  const N = who(rnd), k = rnd() < 0.5, lo = k ? 8 : 50, a = dv(rnd, lo, lo + 1, 2), c = partner(rnd, a, lo - 1, lo), b = dv(rnd, lo, lo + 1, 3), d = partner(rnd, b, lo - 1, lo), s = a + b + c + d;
  const q = k ? `${N}'s four dives scored ${D3(a)}, ${D3(b)}, ${D3(c)} and ${D3(d)} points. What is ${N}'s total score?` : `${N} swam four laps in ${D3(a)}, ${D3(b)}, ${D3(c)} and ${D3(d)} seconds. What was the total time in seconds?`;
  return d3q(level, q, s, [[s - 1000, "That forgets the 1 whole made by one of the pairs."], [s - 2000, "That forgets the wholes made by both pairs."], [a + b + c, `That leaves out ${D3(d)}.`], [s + 1000, "That counts one whole too many."]],
    `${D3(a)} + ${D3(c)} = ${D3(a + c)} and ${D3(b)} + ${D3(d)} = ${D3(b + d)}; ${D3(a + c)} + ${D3(b + d)} = ${D3(s)}.`);
};

// ======================= 2.2.1 estimate sums and differences by rounding =======================
const rd = (v: number, p: number) => { const u = 10 ** (3 - p); return Math.round(v / u) * u; };
const PN = ["whole number", "tenth", "hundredth"];
/** an estimate: each number rounded to p places, then added (+1) or subtracted (−1) as ops say */
function estQ(rnd: Rnd, level: Level, question: string, nums: number[], ops: number[], p: number): Question {
  const u = 10 ** (3 - p), f = (g: (v: number) => number) => nums.reduce((t, v, i) => t + (i ? ops[i - 1] : 1) * g(v), 0);
  const e = f((v) => rd(v, p)), exact = f((v) => v), sy = (i: number) => (ops[i - 1] > 0 ? "+" : "−");
  return d3q(level, question, e, [[exact, "That is the exact answer, not an estimate: round first."], ...shuffled(rnd, [
    [f((v) => Math.floor(v / u) * u), "That drops the digits instead of rounding."], [f((v) => Math.ceil(v / u) * u), "That rounds every number up."], [e + u, "That rounds one number the wrong way."], [e - u, "That rounds one number the wrong way."]] as Cand[]), [e + 2 * u, "That rounds two numbers the wrong way."], [e - 2 * u, "That rounds two numbers the wrong way."]],
  `Rounded to the nearest ${PN[p]}: ${nums.map((v, i) => `${i ? ` ${sy(i)} ` : ""}${D3(rd(v, p))}`).join("")} = ${D3(e)}.`);
}
/** a number whose digit after place p is not 0, 4 or 5 (no near-ties) */
const rv = (rnd: Rnd, lo: number, hi: number, places: number, p: number) => re(() => { const v = dv(rnd, lo, hi, places), d = dig(v, 2 - p); return [0, 4, 5].includes(d) ? undefined : v; });

const erWhole: Gen = (rnd, level) => re(() => {
  const a = rv(rnd, 2, 40, 2, 0), b = rv(rnd, 2, 40, pick(rnd, [1, 2]), 0);
  if ((a + b) % 1000 === 0) return undefined;
  return estQ(rnd, level, form(rnd, `Round each number to the nearest whole number, then add: ${D3(a)} + ${D3(b)}. What is the estimate?`, `Estimate ${D3(a)} + ${D3(b)} by rounding each number to the nearest whole number.`), [a, b], [1], 0);
});
const erTenth: Gen = (rnd, level) => re(() => {
  const a = rv(rnd, 6, 20, 3, 1), b = rv(rnd, 1, 5, 3, 1);
  if ((a - b) % 100 === 0) return undefined;
  return estQ(rnd, level, form(rnd, `Round each number to the nearest tenth, then subtract: ${D3(a)} − ${D3(b)}. What is the estimate?`, `Estimate ${D3(a)} − ${D3(b)} by rounding each number to the nearest tenth.`), [a, b], [-1], 1);
});
const erDiff: Gen = (rnd, level) => re(() => {
  const a = rv(rnd, 120, 480, 2, 0), b = rv(rnd, 20, 99, pick(rnd, [1, 2]), 0);
  if ((a - b) % 1000 === 0) return undefined;
  return estQ(rnd, level, form(rnd, `Round to the nearest whole number to estimate ${D3(a)} − ${D3(b)}.`, `About how much is ${D3(a)} − ${D3(b)}? Round each number to the nearest whole number.`), [a, b], [-1], 0);
});
const erThree: Gen = (rnd, level) => re(() => {
  const l = [rv(rnd, 2, 30, 2, 0), rv(rnd, 2, 30, 1, 0), rv(rnd, 2, 30, 3, 0)];
  if (l.reduce((s, v) => s + v, 0) % 1000 === 0) return undefined;
  return estQ(rnd, level, form(rnd, `Round each number to the nearest whole number to estimate ${l.map(D3).join(" + ")}.`, `About how much is ${l.map(D3).join(" + ")}? Round each number to the nearest whole number.`), l, [1, 1], 0);
});
const erCheck: Gen = (rnd, level) => re(() => {
  const N = who(rnd), add = rnd() < 0.5, a = rv(rnd, 12, 60, 2, 0), b = rv(rnd, 3, 9, 1, 0), ok = rnd() < 0.5;
  const exact = add ? a + b : a - b, K = ok ? exact : add ? misAdd(a, b) : misSub(a, b), E = add ? rd(a, 0) + rd(b, 0) : rd(a, 0) - rd(b, 0);
  if (!ok && Math.abs(K - E) < 3000) return undefined;
  const say = (y: boolean, x: number) => (y ? `Yes, it is close to ${D3(x)}` : `No, it should be about ${D3(x)}`);
  return tq(level, `${N} found ${D3(a)} ${add ? "+" : "−"} ${D3(b)} = ${D3(K)}. Round each number to the nearest whole number. Is ${N}'s answer reasonable?`, say(ok, E), [
    [say(!ok, E), ok ? `${D3(K)} is close to the estimate ${D3(E)}, so it is reasonable.` : `${D3(K)} is far from the estimate ${D3(E)}: the points were not lined up.`],
    [say(ok, E + 1000), "That estimate rounds one number the wrong way."], [say(ok, E - 1000), "That estimate rounds one number the wrong way."]],
  `${D3(rd(a, 0))} ${add ? "+" : "−"} ${D3(rd(b, 0))} = ${D3(E)}, and ${D3(K)} is ${ok ? "close to it" : "far from it"}.`);
});
const erStory: Gen = (rnd, level) => re(() => {
  const N = who(rnd), r = (v: number) => rd(v, 0), w = (v: number) => `$${D3(v)}`;
  const a = rv(rnd, 5, 25, 2, 0), b = rv(rnd, 5, 25, 2, 0);
  if (rnd() < 0.5) {
    const c = rv(rnd, 3, 15, 2, 0), e = r(a) + r(b) + r(c), ex = a + b + c, t = [a, b, c].reduce((s, v) => s + Math.floor(v / 1000) * 1000, 0);
    if (ex % 1000 === 0) return undefined;
    return vq(level, `${N} buys a game for ${$(a)}, a book for ${$(b)} and a puzzle for ${$(c)}. Round each price to the nearest dollar. About how much does ${N} spend?`, w(e), [
      [$(ex), "That is the exact cost, not an estimate: round each price first."], [w(t), "That drops the cents instead of rounding."], [w(e + 1000), "That rounds one price the wrong way."], [w(e - 1000), "That rounds one price the wrong way."]],
    `${w(r(a))} + ${w(r(b))} + ${w(r(c))} = ${w(e)}.`);
  }
  const T = pick(rnd, [50, 60, 80, 100]) * 1000, e = T - r(a) - r(b), ex = T - a - b;
  if (ex <= 0 || ex % 1000 === 0) return undefined;
  return vq(level, `${N} has ${w(T)} and buys a jacket for ${$(a)} and shoes for ${$(b)}. Round each price to the nearest dollar. About how much money is left?`, w(e), [
    [$(ex), "That is the exact amount, not an estimate: round each price first."], [w(r(a) + r(b)), "That is about how much is spent, not how much is left."], [w(e + 1000), "That rounds one price the wrong way."], [w(e - 1000), "That rounds one price the wrong way."]],
  `${w(T)} − ${w(r(a))} − ${w(r(b))} = ${w(e)}.`);
});

// ======================= 2.2.2 estimate with benchmarks =======================
const bm = (v: number) => Math.round(v / 250) * 250;
/** a number at most 0.04 from a benchmark (a whole, a quarter, a half, three quarters), not on it */
const nb = (rnd: Rnd, lo: number, hi: number, p: number) => re(() => { const b = int(rnd, lo * 4, hi * 4 + 3) * 250, off = (p === 2 ? int(rnd, 1, 4) * 10 : int(rnd, 3, 40)) * (rnd() < 0.5 ? 1 : -1), v = b + off; return v > 0 && pl(v) === p ? v : undefined; });
function benchQ(rnd: Rnd, level: Level, question: string, nums: number[], ops: number[]): Question | undefined {
  const f = (g: (v: number) => number) => nums.reduce((t, v, i) => t + (i ? ops[i - 1] : 1) * g(v), 0), e = f(bm), ex = f((v) => v), sy = (i: number) => (ops[i - 1] > 0 ? "+" : "−");
  if (ex === e || e <= 0) return undefined;
  return d3q(level, question, e, [[ex, "That is the exact answer, not an estimate."], [f((v) => rd(v, 0)), "That rounds to whole numbers; benchmarks also use quarters and halves."], ...shuffled(rnd, [[e + 250, "That uses a benchmark one quarter off."], [e - 250, "That uses a benchmark one quarter off."]] as Cand[]), [e + 500, "That uses benchmarks two quarters off."], [e - 500, "That uses benchmarks two quarters off."]],
    `With benchmarks: ${nums.map((v, i) => `${i ? ` ${sy(i)} ` : ""}${D3(bm(v))}`).join("")} = ${D3(e)}.`);
}
const ebNear: Gen = (rnd, level) => re(() => {
  const a = nb(rnd, 0, 9, pick(rnd, [2, 3])), b = bm(a);
  if (b < 250) return undefined;
  return d3q(level, form(rnd, `What is the closest benchmark to ${D3(a)}? Use whole numbers and the quarters, halves and three quarters between them.`, `Which benchmark is ${D3(a)} closest to? Benchmarks are whole numbers and the quarters, halves and three quarters between them.`), b, [
    [rd(a, 1), "That rounds to the nearest tenth, not to a benchmark."], [rd(a, 0), "That is the nearest whole number; a quarter or a half is closer."], ...shuffled(rnd, [[b + 250, "That is one quarter too far up."], [b - 250, "That is one quarter too far down."]] as Cand[]), [b + 500, "That is a half too far up."], [b - 500, "That is a half too far down."], [b + 750, "That is three quarters too far up."]],
  `${D3(a)} is only ${D3(Math.abs(a - b))} from ${D3(b)}.`);
});
const ebSum: Gen = (rnd, level) => re(() => { const a = nb(rnd, 0, 6, 2), b = nb(rnd, 0, 6, 2); return benchQ(rnd, level, form(rnd, `Use benchmarks to estimate ${D3(a)} + ${D3(b)}.`, `Estimate ${D3(a)} + ${D3(b)} with benchmarks.`), [a, b], [1]); });
const ebDiff: Gen = (rnd, level) => re(() => { const a = nb(rnd, 5, 12, pick(rnd, [2, 3])), b = nb(rnd, 1, 4, pick(rnd, [2, 3])); return benchQ(rnd, level, form(rnd, `Use benchmarks to estimate ${D3(a)} − ${D3(b)}.`, `Estimate ${D3(a)} − ${D3(b)} with benchmarks.`), [a, b], [-1]); });
const ebThree: Gen = (rnd, level) => re(() => { const l = [nb(rnd, 0, 9, 2), nb(rnd, 0, 9, 3), nb(rnd, 0, 9, 2)]; return benchQ(rnd, level, form(rnd, `Use benchmarks to estimate ${l.map(D3).join(" + ")}.`, `Estimate ${l.map(D3).join(" + ")} with benchmarks.`), l, [1, 1]); });
const ebWhich: Gen = (rnd, level) => re(() => {
  const T = int(rnd, 8, 24) * 250, mk = (t: number) => re(() => { const bx = int(rnd, 1, t / 250 - 1) * 250, off = () => int(rnd, 1, 4) * 10 * (rnd() < 0.5 ? 1 : -1); return [bx + off(), t - bx + off()]; });
  const ok = mk(T), ex = ([x, y]: number[]) => `${D3(x)} + ${D3(y)}`;
  const bad = shuffled(rnd, [-500, -250, 250, 500]).slice(0, 3).map((d) => mk(T + d));
  if (new Set([ok, ...bad].map(ex)).size < 4) return undefined;
  return tq(level, form(rnd, `Which sum is about ${D3(T)}? Use benchmarks.`, `Use benchmarks. Which sum is closest to ${D3(T)}?`), ex(ok), bad.map((p): TCand => [ex(p), `With benchmarks it is about ${D3(bm(p[0]))} + ${D3(bm(p[1]))} = ${D3(bm(p[0]) + bm(p[1]))}.`]),
    `${ex(ok)} is about ${D3(bm(ok[0]))} + ${D3(bm(ok[1]))} = ${D3(T)}.`);
});
const ebStory: Gen = (rnd, level) => re(() => {
  const N = who(rnd), a = nb(rnd, 1, 9, 2), b = nb(rnd, 2, 9, 2), m = (v: number) => `$${Dp(v, 2)}`;
  if (rnd() < 0.5) {
    const e = bm(a) + bm(b), ex = a + b;
    if (ex === e) return undefined;
    return vq(level, `${N} buys juice for ${$(a)} and a sandwich for ${$(b)}. Use benchmarks to estimate the total cost.`, m(e), [[m(ex), "That is the exact cost, not an estimate."], [m(rd(a, 0) + rd(b, 0)), "That rounds to whole dollars; benchmarks also use quarters and halves."], [m(e + 250), "That uses a benchmark one quarter off."], [m(e - 250), "That uses a benchmark one quarter off."]],
      `${m(bm(a))} + ${m(bm(b))} = ${m(e)}.`);
  }
  const T = int(rnd, 12, 30) * 1000, e = T - bm(a), ex = T - a;
  return vq(level, `${N} has $${D3(T)} and spends ${$(a)} on lunch. Use benchmarks to estimate how much is left.`, m(e), [[m(ex), "That is the exact amount, not an estimate."], [m(T - rd(a, 0)), "That rounds to whole dollars; benchmarks also use quarters and halves."], [m(e + 250), "That uses a benchmark one quarter off."], [m(e - 250), "That uses a benchmark one quarter off."]],
    `$${D3(T)} − ${m(bm(a))} = ${m(e)}.`);
});

// ======================= 2.3.1 add with blocks (decimal squares, in hundredths) =======================
const abPair = (rnd: Rnd, alo: number, ahi: number, max: number) => re(() => { const a = int(rnd, alo, ahi), b = int(rnd, 21, 98); return a % 10 && b % 10 && a % 10 + b % 10 >= 10 && a + b <= max ? [a, b] : undefined; });
const abRead: Gen = (rnd, level) => {
  const [a, b] = abPair(rnd, 101, 199, 295), s = a + b;
  return d3q(level, form(rnd, "Each square is one whole. What sum does the model show, blue plus orange?", "Each square is one whole. The orange part is added to the blue part. What is the sum?"), 10 * s, [
    [10 * a, "That is only the blue part."], [10 * b, "That is only the orange part."], [10 * (s - 100), "That leaves out one whole square."], [10 * (s + 10), "That counts one strip too many."], [10 * (s - 10), "That counts one strip too few."]],
  `Blue ${H(a)} + orange ${H(b)} = ${H(s)}.`, { pic: addPic(a, b) });
};
const abEq: Gen = (rnd, level) => {
  const [a, b] = abPair(rnd, 111, 250, 300), f = (x: number, y: number) => `${H(x)} + ${H(y)}`;
  return tq(level, form(rnd, "Which addition does the model show? Each square is one whole.", "Each square is one whole. Which addition matches the blue and orange parts?"), f(a, b), shuffled(rnd, [
    [f(a - 100, b), "That leaves out one whole blue square."], [f(a, b + 10), "That counts one orange strip too many."], [f(a - 10, b), "That counts one blue strip too few."], [f(a, b - 10), "That counts one orange strip too few."]] as TCand[]),
  `The blue part is ${H(a)} and the orange part is ${H(b)}.`, { pic: addPic(a, b) });
};
const abMore: Gen = (rnd, level) => {
  const [a, T] = re(() => { const a = int(rnd, 35, 180), T = int(rnd, a + 25, 295); return T % 10 && a % 10 && (T - a) % 10 ? [a, T] : undefined; }), d = T - a;
  return nq(level, form(rnd, `Each square is one whole. How many more small squares must be shaded to show ${H(T)}?`, `Each square is one whole. How many more hundredths must be shaded to make ${H(T)}?`), d, [
    [T, `That is all of ${H(T)} in small squares; ${H(a)} is already shaded.`], [d + 10, "That is one strip too many."], [d - 10, "That is one strip too few."], [d + 100, "That is one whole square too many."]],
  `${H(T)} is ${T} hundredths and ${a} are shaded: ${T} − ${a} = ${d} more.`, 1, { pic: shadePic(a, Math.ceil(T / 100)) });
};
const abRegroup: Gen = (rnd, level) => {
  const w = int(rnd, 1, 4), t = int(rnd, 10, 19), h = int(rnd, 11, 19), v = 100 * w + 10 * t + h, s = wth(w, t, h);
  return d3q(level, form(rnd, `A sum has ${s}. What number is it?`, `After adding, a model shows ${s}. Regroup. What is the sum?`), 10 * v, [
    [10 * (v - 100), "That leaves out the whole made from 10 tenths."], [10 * (v - 10), "That leaves out the tenth made from 10 hundredths."], [10 * (v - 110), "That leaves out both regroupings."], ...near(10 * v)],
  `${t} tenths = ${H(10 * t)} and ${h} hundredths = ${H(h)}; ${w} + ${H(10 * t)} + ${H(h)} = ${H(v)}.`);
};
const abThree: Gen = (rnd, level) => {
  const [a, b] = abPair(rnd, 101, 170, 260), c = re(() => { const c = int(rnd, 105, 240); return c % 10 ? c : undefined; }), s = a + b + c;
  return d3q(level, form(rnd, `The model shows ${H(a)} + ${H(b)}. Then ${H(c)} more is added. What is the total?`, `Each square is one whole. Add ${H(c)} to the sum the model shows. What is the total?`), 10 * s, [
    [10 * (a + b), `That leaves out ${H(c)}.`], [10 * (a + c), "That leaves out the orange part."], [10 * (s - 100), "That leaves out one whole."], ...near(10 * s)],
  `${H(a)} + ${H(b)} = ${H(a + b)}, then ${H(a + b)} + ${H(c)} = ${H(s)}.`, { pic: addPic(a, b) });
};
const abStory: Gen = (rnd, level) => {
  const [N, M] = two(rnd), [a, b] = abPair(rnd, 101, 199, 295), s = a + b;
  const q = form(rnd, `Each square is $1. ${N} has the blue amount and ${M} has the orange amount. How much money do they have together?`, `Each square is $1. ${N} saved the blue amount in May and the orange amount in June. How much did ${N} save in all?`);
  return mq(level, q, 10 * s, [[10 * a, "That is only the blue amount."], [10 * (s - 100), "That leaves out one whole dollar."], [10 * (s + 10), "That is 10 cents too much."], [10 * (s - 10), "That is 10 cents too little."]],
    `${$(10 * a)} + ${$(10 * b)} = ${$(10 * s)}.`, { pic: addPic(a, b) });
};

// ======================= 2.3.2 subtract with blocks =======================
const sbPair = (rnd: Rnd) => re(() => { const a = int(rnd, 121, 290), b = int(rnd, 25, 95); return a % 10 && b % 10 > a % 10 && a - b !== b ? [a, b] : undefined; });
const sbRead: Gen = (rnd, level) => {
  const [a, b] = sbPair(rnd), d = a - b;
  return d3q(level, form(rnd, "Each square is one whole. The crossed-out part is taken away. What difference does the model show?", "Each square is one whole. What is left after the crossed-out part is taken away?"), 10 * d, [
    [10 * (a + b), "That adds the crossed-out part."], [10 * b, "That is the crossed-out part, not what is left."], [10 * a, "That is all of the shaded part."], ...near(10 * d)],
  `${H(a)} is shaded and ${H(b)} is crossed out: ${H(a)} − ${H(b)} = ${H(d)}.`, { pic: subPic(a, b) });
};
const sbEq: Gen = (rnd, level) => {
  const [a, b] = sbPair(rnd), f = (x: number, y: number) => `${H(x)} − ${H(y)}`;
  return tq(level, form(rnd, "Which subtraction does the model show? Each square is one whole.", "Each square is one whole. Which subtraction matches the model?"), f(a, b), shuffled(rnd, [
    [f(a, a - b), "That takes away the part that is left."], [`${H(a)} + ${H(b)}`, "That adds the crossed-out part."], [f(a - 100, b), "That leaves out one whole square."], [f(a, b + 10), "That counts one crossed-out strip too many."]] as TCand[]),
  `${H(a)} is shaded and ${H(b)} is crossed out.`, { pic: subPic(a, b) });
};
const sbRegroup: Gen = (rnd, level) => {
  const w = int(rnd, 2, 9), t = int(rnd, 0, 9), A = H(100 * w + 10 * t);
  const [ok, c]: [string, TCand[]] = t ? [wth(w, t - 1, 10), [[wth(w, t, 10), "That adds 10 hundredths but keeps every tenth: it is 0.1 too much."], [wth(w - 1, t - 1, 10), "That also takes away a whole."], [wth(w, t - 1, 1), "One tenth is 10 hundredths, not 1 hundredth."]]]
    : [wth(w - 1, 9, 10), [[wth(w, 9, 10), "That keeps the whole that was regrouped: it is 1 too much."], [wth(w - 1, 10, 10), "That is 0.1 too much: 1 whole is 9 tenths and 10 hundredths."], [wth(w - 1, 9, 1), "One tenth is 10 hundredths, not 1 hundredth."]]];
  return tq(level, form(rnd, `To take hundredths away from ${A}, you regroup. Which names the same number as ${A}?`, `Which is the same as ${A}, regrouped to subtract hundredths?`), ok, c, t ? `Regroup 1 tenth as 10 hundredths: ${ok} is ${A}.` : `Regroup 1 whole as 9 tenths and 10 hundredths: ${ok} is ${A}.`);
};
const sbCross: Gen = (rnd, level) => {
  const [a, c] = re(() => { const a = int(rnd, 121, 290), c = int(rnd, 15, a - 25); return a % 10 && c % 10 && (a - c) % 10 && a - c !== c ? [a, c] : undefined; }), d = a - c;
  return nq(level, form(rnd, `Each square is one whole. How many small squares must be crossed out to leave ${H(c)}?`, `Each square is one whole. How many hundredths must be taken away so that ${H(c)} is left?`), d, [
    [c, "That is what is left, not what is crossed out."], [d + 10, "That is one strip too many."], [d - 10, "That is one strip too few."], [d + 100, "That is one whole square too many."]],
  `${H(a)} is ${a} hundredths: ${a} − ${c} = ${d} must be crossed out.`, 1, { pic: shadePic(a) });
};
const sbTwo: Gen = (rnd, level) => {
  const [a, b] = sbPair(rnd), c = re(() => { const c = int(rnd, 11, a - b - 10); return c % 10 && c !== b ? c : undefined; }), r = a - b - c;
  return d3q(level, form(rnd, `The model shows ${H(a)} − ${H(b)}. Then ${H(c)} more is taken away. What is left?`, `Each square is one whole. After the crossed-out part, ${H(c)} more is taken away. What is left?`), 10 * r, [
    [10 * (a - b), `That leaves out the ${H(c)} taken away.`], [10 * (a - b + c), `That adds ${H(c)} instead of taking it away.`], [10 * (a - c), "That leaves out the crossed-out part."], ...near(10 * r)],
  `${H(a)} − ${H(b)} = ${H(a - b)}, then ${H(a - b)} − ${H(c)} = ${H(r)}.`, { pic: subPic(a, b) });
};
const sbStory: Gen = (rnd, level) => {
  const N = who(rnd), [a, b] = sbPair(rnd), d = a - b;
  const q = form(rnd, `Each square is $1. ${N} had the shaded amount and spent the crossed-out part. How much does ${N} have left?`, "Each square is $1. The shaded part is the price of a game, and the crossed-out part is the discount. What is the sale price?");
  return mq(level, q, 10 * d, [[10 * (a + b), "That adds the crossed-out part."], [10 * b, "That is the crossed-out part."], ...near(10 * d)], `${$(10 * a)} − ${$(10 * b)} = ${$(10 * d)}.`, { pic: subPic(a, b) });
};

// ======================= 2.4.1 add decimal numbers =======================
const adTh: Gen = (rnd, level) => {
  const [a, b] = re(() => { const a = dv(rnd, 1, 20, 3), b = dv(rnd, 1, 20, pick(rnd, [1, 2])); return noCarry(a, b) !== a + b ? [a, b] : undefined; }), s = a + b, [x, y] = rnd() < 0.5 ? [a, b] : [b, a];
  return d3q(level, form(rnd, `What is ${D3(x)} + ${D3(y)}?`, `Add: ${D3(x)} + ${D3(y)}.`), s, [...slipsAdd(a, b), ...near(s)], `Write ${D3(b)} as ${Dp(b, 3)} and line up the points: ${Dp(a, 3)} + ${Dp(b, 3)} = ${D3(s)}.`);
};
const adWhole: Gen = (rnd, level) => {
  const W = int(rnd, 10, 60) * 1000, b = dv(rnd, 1, 9, pick(rnd, [2, 3])), s = W + b, [x, y] = rnd() < 0.5 ? [W, b] : [b, W];
  return d3q(level, form(rnd, `What is ${D3(x)} + ${D3(y)}?`, `Add: ${D3(x)} + ${D3(y)}.`), s, [
    [misAdd(W, b), `That puts ${D3(W)} after the point: a whole number's point is after its ones.`], [W / 10 + b, `That reads ${D3(W)} as ${D3(W / 10)}.`], ...near(s)],
  `${D3(W)} is ${Dp(W, pl(b))}; line up the points: ${Dp(W, pl(b))} + ${D3(b)} = ${D3(s)}.`);
};
const adThree: Gen = (rnd, level) => {
  const l = re(() => { const l = shuffled(rnd, [dv(rnd, 1, 30, 1), dv(rnd, 1, 30, 2), dv(rnd, 1, 30, 3)]); return noCarry(noCarry(l[0], l[1]), l[2]) !== l[0] + l[1] + l[2] ? l : undefined; });
  const s = l[0] + l[1] + l[2], mis = l.reduce((t, v) => t + v / 10 ** (3 - pl(v)), 0);
  return d3q(level, form(rnd, `What is ${l.map(D3).join(" + ")}?`, `Add: ${l.map(D3).join(" + ")}.`), s, [[mis, "That lines up the last digits, not the decimal points."], [noCarry(noCarry(l[0], l[1]), l[2]), "That forgets to regroup."], ...near(s)],
    `Line up the points: ${l.map((v) => Dp(v, 3)).join(" + ")} = ${D3(s)}.`);
};
const adBig: Gen = (rnd, level) => {
  const [a, b] = re(() => { const a = dv(rnd, 100, 499, 2), b = dv(rnd, 100, 399, 3); return noCarry(a, b) !== a + b ? [a, b] : undefined; }), s = a + b;
  return d3q(level, form(rnd, `What is ${D3(a)} + ${D3(b)}?`, `Add: ${D3(a)} + ${D3(b)}.`), s, [...slipsAdd(a, b), ...near(s)], `Line up the points: ${Dp(a, 3)} + ${D3(b)} = ${D3(s)}.`);
};
const MA = (N: string) => [`${N} did not line up the decimal points`, `${N} did not regroup`, `${N} subtracted instead of adding`, `${N} made no mistake`];
const adMistake: Gen = (rnd, level) => {
  const N = who(rnd), [a, b] = re(() => { const a = dv(rnd, 2, 30, pick(rnd, [2, 3])), b = dv(rnd, 1, 9, 1); return new Set([a + b, misAdd(a, b), noCarry(a, b), Math.abs(a - b)]).size === 4 ? [a, b] : undefined; });
  const k = rnd() < 0.5, K = k ? noCarry(a, b) : misAdd(a, b), s = a + b, L = MA(N);
  return tq(level, `${N} added ${D3(a)} + ${D3(b)} and got ${D3(K)}. What mistake did ${N} make?`, L[k ? 1 : 0], [
    k ? [L[0], `With the points not lined up the sum would be ${D3(misAdd(a, b))}.`] : [L[1], `Without regrouping the sum would be ${D3(noCarry(a, b))}.`],
    [L[2], `${D3(Math.max(a, b))} − ${D3(Math.min(a, b))} = ${D3(Math.abs(a - b))}, not ${D3(K)}.`], [L[3], `${D3(a)} + ${D3(b)} = ${D3(s)}, not ${D3(K)}.`]],
  k ? `Without regrouping each place gives ${D3(K)}; regrouping gives ${D3(s)}.` : `${N} lined up the last digits and got ${D3(K)}; with the points lined up the sum is ${D3(s)}.`);
};
const adStory: Gen = (rnd, level) => {
  const N = who(rnd), k = int(rnd, 0, 2);
  const [a, b] = k === 0 ? [dv(rnd, 8, 8, 3), dv(rnd, 0, 0, 2)] : k === 1 ? [dv(rnd, 30, 45, 2), dv(rnd, 1, 4, 3)] : [dv(rnd, 1, 9, 2), dv(rnd, 1, 5, 2)];
  const q = [`${N} scored ${D3(a)} on the beam and ${D3(b)} more than that on the floor. What is ${N}'s total for the two events?`,
    `${N} swam the first lap in ${D3(a)} seconds and the second lap in ${D3(b)} seconds more than the first. What was the total time for both laps?`,
    `A pen costs ${$(a)}. A notebook costs ${$(b)} more than the pen. How much do the pen and the notebook cost in all?`][k], s = 2 * a + b;
  const c: Cand[] = [[a + b, "That is only the second number; add both."], [2 * a, `That leaves out the extra ${k === 2 ? $(b) : D3(b)}.`], [2 * a + 2 * b, `That adds ${k === 2 ? $(b) : D3(b)} twice.`], ...near(s)], why = `The second is ${D3(a)} + ${D3(b)} = ${D3(a + b)}; both: ${D3(a)} + ${D3(a + b)} = ${D3(s)}.`;
  return k === 2 ? mq(level, q, s, c, `The notebook costs ${$(a)} + ${$(b)} = ${$(a + b)}; both: ${$(a)} + ${$(a + b)} = ${$(s)}.`) : d3q(level, q, s, c, why);
};

// ======================= 2.4.2 choose decimals with a particular sum =======================
const csPair: Gen = (rnd, level) => re(() => {
  const T = dv(rnd, 4, 9, 1), x = dv(rnd, 1, T / 1000 - 2, 2), y = T - x, l = shuffled(rnd, [x, y, y + pick(rnd, [100, -100]), x + pick(rnd, [10, -10, 1000])]);
  if (l.some((v) => v <= 0) || new Set(l).size < 4) return undefined;
  return pairQ(rnd, level, form(rnd, `Which two numbers have a sum of ${D3(T)}? ${list(l)}`, `Pick the two numbers that add up to ${D3(T)}: ${list(l)}`), l, (u, v) => u + v, "+", T);
});
const csMake: Gen = (rnd, level) => {
  const [a, T] = re(() => { const a = dv(rnd, 1, 8, pick(rnd, [2, 3])), T = dv(rnd, a / 1000 + 2, 15, 1); return absDig(T, a) !== T - a ? [a, T] : undefined; }), d = T - a;
  return d3q(level, form(rnd, `Which number can you add to ${D3(a)} to get ${D3(T)}?`, `What number added to ${D3(a)} makes ${D3(T)}?`), d, [[T + a, "That adds; find the missing part by subtracting."], ...slipsSub(T, a), ...near(d)], `${D3(T)} − ${D3(a)} = ${D3(d)}, and ${D3(a)} + ${D3(d)} = ${D3(T)}.`);
};
const csPair3: Gen = (rnd, level) => re(() => {
  const T = int(rnd, 3, 9) * 1000, x = dv(rnd, 0, T / 1000 - 2, 3), y = T - x, l = shuffled(rnd, [x, y, y + pick(rnd, [10, -10, 100]), x + pick(rnd, [100, -100, 1])]);
  if (l.some((v) => v <= 0) || new Set(l).size < 4) return undefined;
  return pairQ(rnd, level, form(rnd, `Which two numbers have a sum of exactly ${D3(T)}? ${list(l)}`, `Which two numbers add up to exactly ${D3(T)}? ${list(l)}`), l, (u, v) => u + v, "+", T);
});
const csThree: Gen = (rnd, level) => re(() => {
  const T = int(rnd, 6, 12) * 1000, x = dv(rnd, 1, 3, 2), y = dv(rnd, 1, 3, 1), z = T - x - y, l = shuffled(rnd, [x, y, z, dv(rnd, 1, 4, 2), dv(rnd, 1, 4, 2)]);
  if (z <= 0 || new Set(l).size < 5) return undefined;
  const tr = l.flatMap((u, i) => l.slice(i + 1).flatMap((v, j) => l.slice(i + j + 2).map((w) => [u, v, w]))), good = tr.filter((t) => t[0] + t[1] + t[2] === T);
  if (good.length !== 1) return undefined;
  const lb = (t: number[]) => `${D3(t[0])}, ${D3(t[1])} and ${D3(t[2])}`;
  return tq(level, form(rnd, `Which three numbers have a sum of ${D3(T)}? ${list(l)}`, `Pick three numbers that add up to ${D3(T)}: ${list(l)}`), lb(good[0]),
    shuffled(rnd, tr.filter((t) => t !== good[0])).map((t): TCand => [lb(t), `${t.map(D3).join(" + ")} = ${D3(t[0] + t[1] + t[2])}, not ${D3(T)}.`]), `${good[0].map(D3).join(" + ")} = ${D3(T)}.`);
});
const csNeed: Gen = (rnd, level) => {
  const N = who(rnd), T = int(rnd, 10, 40) * 1000, a = dv(rnd, 2, T / 3000, 2), b = dv(rnd, 2, T / 3000, 2), d = T - a - b;
  return mq(level, `${N} wants to buy three things for exactly ${$(T)} in all. Two of them cost ${$(a)} and ${$(b)}. How much must the third one cost?`, d, [
    [T - a, `That takes away only ${$(a)}.`], [a + b, "That is the cost of the two things, not the third."], [T - a + b, `That adds ${$(b)} instead of taking it away.`], ...near(d)],
  `${$(T)} − ${$(a)} − ${$(b)} = ${$(d)}.`);
};
const csClose: Gen = (rnd, level) => re(() => {
  const T = dv(rnd, 4, 9, 1), x = dv(rnd, 1, T / 1000 - 2, 3), y = T + int(rnd, 1, 9) * (rnd() < 0.5 ? 1 : -1) - x, l = shuffled(rnd, [x, y, dv(rnd, 1, 4, 3), dv(rnd, 1, 4, 3)]);
  if (l.some((v) => v <= 0) || new Set(l).size < 4) return undefined;
  return closeQ(rnd, level, form(rnd, `Which two numbers have the sum closest to ${D3(T)}? ${list(l)}`, `Which pair has a sum nearest to ${D3(T)}? ${list(l)}`), l, (u, v) => u + v, "+", T);
});

// ======================= 2.4.3 complete the addition sentence =======================
const caAddend: Gen = (rnd, level) => {
  const [a, S] = re(() => { const a = dv(rnd, 1, 9, pick(rnd, [2, 3])), S = dv(rnd, a / 1000 + 2, 20, pick(rnd, [1, 2])); return absDig(S, a) !== S - a && pl(a) !== pl(S) ? [a, S] : undefined; }), d = S - a, eq = `${D3(a)} + ___ = ${D3(S)}`;
  return d3q(level, form(rnd, `What number makes this true? ${eq}`, `Complete the addition sentence: ${eq}`), d, [[S + a, "That adds; the blank is a part, so subtract."], ...slipsSub(S, a), ...near(d)], `${D3(S)} − ${D3(a)} = ${D3(d)}.`);
};
const caFirst: Gen = (rnd, level) => {
  const [b, S] = re(() => { const b = dv(rnd, 1, 9, pick(rnd, [1, 3])), S = dv(rnd, b / 1000 + 2, 25, 2); return absDig(S, b) !== S - b && pl(b) !== pl(S) ? [b, S] : undefined; }), d = S - b, eq = `___ + ${D3(b)} = ${D3(S)}`;
  return d3q(level, form(rnd, `What number makes this true? ${eq}`, `Complete the addition sentence: ${eq}`), d, [[S + b, "That adds; the blank is a part, so subtract."], ...slipsSub(S, b), ...near(d)], `${D3(S)} − ${D3(b)} = ${D3(d)}.`);
};
const caDigit: Gen = (rnd, level) => {
  const [a, b] = re(() => { const a = dv(rnd, 1, 20, 3), b = dv(rnd, 1, 20, 2); return noCarry(a, b) !== a + b ? [a, b] : undefined; }), s = a + b, i = int(rnd, 0, 2);
  return digQ(rnd, level, (box) => form(rnd, `Which digit goes in the box? ${box} + ${D3(b)} = ${D3(s)}`, `What digit makes this true? ${box} + ${D3(b)} = ${D3(s)}`), a, i, (o) => `${Dp(a + (o - dig(a, i)) * 10 ** i, 3)} + ${D3(b)} = ${D3(s + (o - dig(a, i)) * 10 ** i)}`);
};
const caThree: Gen = (rnd, level) => {
  const a = dv(rnd, 1, 9, 2), c = dv(rnd, 1, 9, 1), S = dv(rnd, (a + c) / 1000 + 2, 30, 3), d = S - a - c, eq = `${D3(a)} + ___ + ${D3(c)} = ${D3(S)}`;
  return d3q(level, form(rnd, `What number makes this true? ${eq}`, `Complete the addition sentence: ${eq}`), d, [[S - a, `That takes away only ${D3(a)}.`], [S - c, `That takes away only ${D3(c)}.`], [S - a + c, `That adds ${D3(c)} instead of taking it away.`], ...near(d)],
    `${D3(a)} + ${D3(c)} = ${D3(a + c)}, and ${D3(S)} − ${D3(a + c)} = ${D3(d)}.`);
};
const caEq: Gen = (rnd, level) => {
  const a = dv(rnd, 2, 12, 2), b = dv(rnd, 2, 12, 3), c = dv(rnd, 1, 3, 1), d = a + b - c, eq = `${D3(a)} + ${D3(b)} = ___ + ${D3(c)}`;
  return d3q(level, form(rnd, `What number makes both sides equal? ${eq}`, `The two sums are equal. What number goes in the blank? ${eq}`), d, [[a + b + c, `That adds ${D3(c)}; take it away.`], [a + b, "That is the sum on the left side, not the missing number."], [b - c > 0 ? b - c : a - c, `That leaves out ${b - c > 0 ? D3(a) : D3(b)}.`], ...near(d)],
    `${D3(a)} + ${D3(b)} = ${D3(a + b)}, and ${D3(a + b)} − ${D3(c)} = ${D3(d)}.`);
};
const caStory: Gen = (rnd, level) => {
  const N = who(rnd), T = int(rnd, 25, 60) * 1000, a = dv(rnd, 5, T / 3000, 2), b = dv(rnd, 3, T / 3000, 2), d = T - a - b;
  return mq(level, `${N} needs ${$(T)} for a concert ticket. ${N} has ${$(a)} and earns ${$(b)}. Complete the sentence to find how much more ${N} needs: ${$(a)} + ${$(b)} + ___ = ${$(T)}`, d, [
    [T - a, `That takes away only ${$(a)}.`], [a + b, `That is what ${N} has now, not what is still needed.`], [T - a + b, `That adds ${$(b)} instead of taking it away.`], ...near(d)],
  `${$(a)} + ${$(b)} = ${$(a + b)}, and ${$(T)} − ${$(a + b)} = ${$(d)}.`);
};

// ======================= 2.5.1 subtract decimal numbers =======================
const sdTh: Gen = (rnd, level) => {
  const [a, b] = re(() => { const a = dv(rnd, 5, 25, pick(rnd, [1, 2])), b = dv(rnd, 1, a / 1000 - 1, 3); return absDig(a, b) !== a - b ? [a, b] : undefined; }), d = a - b;
  return d3q(level, form(rnd, `What is ${D3(a)} − ${D3(b)}?`, `Subtract: ${D3(a)} − ${D3(b)}.`), d, [...slipsSub(a, b), [a + b, "That adds instead of subtracting."], ...near(d)], `Write ${D3(a)} as ${Dp(a, 3)} and line up the points: ${Dp(a, 3)} − ${D3(b)} = ${D3(d)}.`);
};
const sdWhole: Gen = (rnd, level) => {
  const W = int(rnd, 10, 50) * 1000, b = dv(rnd, 1, 9, pick(rnd, [2, 3])), d = W - b;
  return d3q(level, form(rnd, `Find the difference: ${D3(W)} − ${D3(b)}.`, `Subtract the decimal from the whole number: ${D3(W)} − ${D3(b)}.`), d, [[absDig(W, b), `That takes each digit of ${D3(b)} from a 0 the wrong way; regroup a whole first.`], [d - 1000, "That regroups one whole too many."], ...near(d)],
    `${D3(W)} is ${Dp(W, pl(b))}; regroup and line up the points: ${Dp(W, pl(b))} − ${D3(b)} = ${D3(d)}.`);
};
const sdBig: Gen = (rnd, level) => {
  const [a, b] = re(() => { const a = dv(rnd, 300, 900, pick(rnd, [1, 2])), b = dv(rnd, 100, a / 1000 - 50, 3); return absDig(a, b) !== a - b ? [a, b] : undefined; }), d = a - b;
  return d3q(level, form(rnd, `What is ${D3(a)} − ${D3(b)}?`, `Subtract: ${D3(a)} − ${D3(b)}.`), d, [...slipsSub(a, b), ...near(d)], `Line up the points: ${Dp(a, 3)} − ${D3(b)} = ${D3(d)}.`);
};
const sdTwo: Gen = (rnd, level) => {
  const a = dv(rnd, 15, 40, 1), b = dv(rnd, 2, 6, 2), c = dv(rnd, 1, 6, 3), d = a - b - c;
  return d3q(level, form(rnd, `What is ${D3(a)} − ${D3(b)} − ${D3(c)}?`, `Subtract: ${D3(a)} − ${D3(b)} − ${D3(c)}.`), d, [[a - b + c, `That adds ${D3(c)} instead of taking it away.`], [a - b, `That leaves out ${D3(c)}.`], [a - c, `That leaves out ${D3(b)}.`], ...near(d)],
    `${D3(a)} − ${D3(b)} = ${D3(a - b)}, then ${D3(a - b)} − ${D3(c)} = ${D3(d)}.`);
};
const MS = (N: string) => [`${N} did not line up the decimal points`, `${N} took the smaller digit from the larger one in each place`, `${N} added instead of subtracting`, `${N} made no mistake`];
const sdMistake: Gen = (rnd, level) => {
  const N = who(rnd), [a, b] = re(() => { const a = dv(rnd, 6, 30, 1), b = dv(rnd, 1, 5, pick(rnd, [2, 3])), m = misSub(a, b); return m > 0 && new Set([a - b, m, absDig(a, b), a + b]).size === 4 ? [a, b] : undefined; });
  const k = rnd() < 0.5, K = k ? absDig(a, b) : misSub(a, b), L = MS(N);
  return tq(level, `${N} subtracted ${D3(a)} − ${D3(b)} and got ${D3(K)}. What mistake did ${N} make?`, L[k ? 1 : 0], [
    k ? [L[0], `With the points not lined up the difference would be ${D3(misSub(a, b))}.`] : [L[1], `Taking the smaller digit from the larger would give ${D3(absDig(a, b))}.`],
    [L[2], `${D3(a)} + ${D3(b)} = ${D3(a + b)}, not ${D3(K)}.`], [L[3], `${D3(a)} − ${D3(b)} = ${D3(a - b)}, not ${D3(K)}.`]],
  k ? `${N} did not regroup and got ${D3(K)}; regrouping gives ${D3(a - b)}.` : `${N} lined up the last digits and got ${D3(K)}; with the points lined up the difference is ${D3(a - b)}.`);
};
const sdStory: Gen = (rnd, level) => {
  const N = who(rnd), T = pick(rnd, [20, 50]) * 1000, a = dv(rnd, 2, T / 3000, 2), b = dv(rnd, 1, T / 4000, 2), d = T - a - b;
  const q = form(rnd, `${N} pays for a ${$(a)} book and a ${$(b)} pen with a ${$(T)} bill. How much change does ${N} get?`, `${N} had ${$(T)}, spent ${$(a)} on lunch and ${$(b)} on a bus ticket. How much money is left?`);
  return mq(level, q, d, [[T - a, `That takes away only ${$(a)}.`], [a + b, "That is the cost, not what is left."], [T - a + b, `That adds ${$(b)} instead of taking it away.`], ...near(d)], `${$(a)} + ${$(b)} = ${$(a + b)}; ${$(T)} − ${$(a + b)} = ${$(d)}.`);
};

// ======================= 2.5.2 choose decimals with a particular difference =======================
const df = (u: number, v: number) => Math.abs(u - v);
const cdPair: Gen = (rnd, level) => re(() => {
  const x = dv(rnd, 3, 9, 2), D = dv(rnd, 0, 2, 2), y = x - D, l = shuffled(rnd, [x, y, y + pick(rnd, [100, -100]), x + pick(rnd, [10, 1000])]);
  if (l.some((v) => v <= 0) || new Set(l).size < 4) return undefined;
  return pairQ(rnd, level, form(rnd, `Which two numbers have a difference of ${D3(D)}? ${list(l)}`, `Pick the two numbers whose difference is ${D3(D)}: ${list(l)}`), l, df, "−", D);
});
const cdMake: Gen = (rnd, level) => {
  const [a, D] = re(() => { const a = dv(rnd, 4, 15, pick(rnd, [1, 2])), D = dv(rnd, 1, 3, 3); return absDig(a, D) !== a - D ? [a, D] : undefined; }), d = a - D;
  return d3q(level, form(rnd, `Which number is ${D3(D)} less than ${D3(a)}?`, `${D3(a)} minus which number is ${D3(D)}?`), d, [[a + D, "That adds; subtract to find it."], ...slipsSub(a, D), ...near(d)], `${D3(a)} − ${D3(D)} = ${D3(d)}.`);
};
const cdPair3: Gen = (rnd, level) => re(() => {
  const x = dv(rnd, 3, 9, 3), D = dv(rnd, 1, 2, pick(rnd, [0, 2])), y = x - D, l = shuffled(rnd, [x, y, y + pick(rnd, [10, -10, 100]), x + pick(rnd, [1, 100])]);
  if (l.some((v) => v <= 0) || new Set(l).size < 4) return undefined;
  return pairQ(rnd, level, form(rnd, `Which two numbers have a difference of exactly ${D3(D)}? ${list(l)}`, `Which two numbers differ by exactly ${D3(D)}? ${list(l)}`), l, df, "−", D);
});
const cdMore: Gen = (rnd, level) => {
  const [a, D] = re(() => { const a = dv(rnd, 2, 15, pick(rnd, [1, 3])), D = dv(rnd, 1, 4, 2); return noCarry(a, D) !== a + D ? [a, D] : undefined; }), s = a + D;
  return d3q(level, form(rnd, `Which number is ${D3(D)} greater than ${D3(a)}?`, `What number is ${D3(D)} more than ${D3(a)}?`), s, [[a - D, "That subtracts; greater means add."], ...slipsAdd(a, D), ...near(s)], `${D3(a)} + ${D3(D)} = ${D3(s)}.`);
};
const cdClose: Gen = (rnd, level) => re(() => {
  const D = dv(rnd, 1, 3, 1), x = dv(rnd, 4, 9, 3), y = x - D + int(rnd, 1, 9) * (rnd() < 0.5 ? 1 : -1), l = shuffled(rnd, [x, y, dv(rnd, 1, 9, 3), dv(rnd, 1, 9, 3)]);
  if (l.some((v) => v <= 0) || new Set(l).size < 4) return undefined;
  return closeQ(rnd, level, form(rnd, `Which two numbers have the difference closest to ${D3(D)}? ${list(l)}`, `Which pair has a difference nearest to ${D3(D)}? ${list(l)}`), l, df, "−", D);
});
const cdCould: Gen = (rnd, level) => {
  const [N, M] = two(rnd), k = rnd() < 0.5, a = dv(rnd, k ? 11 : 8, k ? 15 : 9, 2), D = dv(rnd, 0, 0, pick(rnd, [1, 2])), up = rnd() < 0.5 || a - D < 1000, ok = up ? a + D : a - D, sg = up ? 1 : -1;
  const q = k ? `${N} ran a race in ${D3(a)} seconds. ${M}'s time was ${D3(D)} seconds different. Which could be ${M}'s time?` : `${N}'s score was ${D3(a)}. ${M}'s score was ${D3(D)} points different. Which could be ${M}'s score?`;
  return vq(level, q, D3(ok), [[D3(a + sg * 10 * D), `That is ${D3(10 * D)} different, not ${D3(D)}.`], [D3(a + sg * (D + 100)), `That is ${D3(D + 100)} different.`], [D3(a - sg * (D + 10)), `That is ${D3(D + 10)} different.`], [D3(a + sg * D / 10), `That is ${D3(D / 10)} different.`]],
    `${D3(ok)} is ${D3(D)} ${up ? "more" : "less"} than ${D3(a)}.`);
};

// ======================= 2.5.3 complete the subtraction sentence =======================
const ssPart: Gen = (rnd, level) => {
  const [a, c] = re(() => { const a = dv(rnd, 5, 25, pick(rnd, [1, 2])), c = dv(rnd, 1, a / 1000 - 2, 3); return absDig(a, c) !== a - c ? [a, c] : undefined; }), d = a - c, eq = `${D3(a)} − ___ = ${D3(c)}`;
  return d3q(level, form(rnd, `What number makes this true? ${eq}`, `Complete the subtraction sentence: ${eq}`), d, [[a + c, "That adds; the blank is the part taken away, so subtract."], ...slipsSub(a, c), ...near(d)], `${D3(a)} − ${D3(c)} = ${D3(d)}, and ${D3(a)} − ${D3(d)} = ${D3(c)}.`);
};
const ssWhole: Gen = (rnd, level) => {
  const [b, c] = re(() => { const b = dv(rnd, 2, 15, pick(rnd, [1, 3])), c = dv(rnd, 1, 15, 2); return noCarry(b, c) !== b + c && b !== c ? [b, c] : undefined; }), s = b + c, eq = `___ − ${D3(b)} = ${D3(c)}`;
  return d3q(level, form(rnd, `What number makes this true? ${eq}`, `Complete the subtraction sentence: ${eq}`), s, [[Math.abs(b - c), "That subtracts; the blank is the whole, so add the two parts."], ...slipsAdd(b, c), ...near(s)], `${D3(b)} + ${D3(c)} = ${D3(s)}, and ${D3(s)} − ${D3(b)} = ${D3(c)}.`);
};
const ssDigit: Gen = (rnd, level) => {
  const [a, b] = re(() => { const a = dv(rnd, 6, 30, 2), b = dv(rnd, 1, 5, 3); return absDig(a, b) !== a - b ? [a, b] : undefined; }), d = a - b, i = int(rnd, 0, 2);
  return digQ(rnd, level, (box) => form(rnd, `Which digit goes in the box? ${D3(a)} − ${box} = ${D3(d)}`, `What digit makes this true? ${D3(a)} − ${box} = ${D3(d)}`), b, i, (o) => `${D3(a)} − ${Dp(b + (o - dig(b, i)) * 10 ** i, 3)} = ${D3(d - (o - dig(b, i)) * 10 ** i)}`);
};
const ssEq: Gen = (rnd, level) => {
  const a = dv(rnd, 8, 20, 2), b = dv(rnd, 2, 7, 3), c = dv(rnd, 1, 5, 1), x = a - b + c, eq = `${D3(a)} − ${D3(b)} = ___ − ${D3(c)}`;
  return d3q(level, form(rnd, `What number makes both sides equal? ${eq}`, `The two differences are equal. What number goes in the blank? ${eq}`), x, [[a - b - c, `That subtracts ${D3(c)}; the blank is ${D3(c)} more than ${D3(a - b)}.`], [a - b, "That is the difference on the left side, not the missing number."], [a + c, `That leaves out ${D3(b)}.`], ...near(x)],
    `${D3(a)} − ${D3(b)} = ${D3(a - b)}, and ${D3(a - b)} + ${D3(c)} = ${D3(x)}.`);
};
const ssMix: Gen = (rnd, level) => {
  const a = dv(rnd, 12, 30, 1), b = dv(rnd, 1, 5, 2), c = dv(rnd, 1, 5, 3), x = a - b - c, eq = `${D3(a)} − ___ = ${D3(b)} + ${D3(c)}`;
  return d3q(level, form(rnd, `What number makes this true? ${eq}`, `Complete the sentence: ${eq}`), x, [[b + c, "That is the right side, not the missing number."], [a - b + c, `That adds ${D3(c)} instead of taking it away.`], [a - b, `That leaves out ${D3(c)}.`], ...near(x)],
    `${D3(b)} + ${D3(c)} = ${D3(b + c)}, and ${D3(a)} − ${D3(b + c)} = ${D3(x)}.`);
};
const ssStory: Gen = (rnd, level) => {
  const N = who(rnd), a = dv(rnd, 20, 60, 2), c = dv(rnd, 2, a / 2000, 2), d = a - c, thing = pick(rnd, ["a book", "a kite", "a ball", "a puzzle"]);
  return mq(level, `${N} had ${$(a)}. After buying ${thing}, ${N} has ${$(c)} left. Complete the sentence to find the price: ${$(a)} − ___ = ${$(c)}`, d, [
    [a + c, "That adds; the price is the part taken away, so subtract."], [absDig(a, c), "That takes the smaller digit from the larger one in each place."], ...near(d)],
  `${$(a)} − ${$(c)} = ${$(d)}.`);
};

// ======================= 2.5.4 add and subtract decimal numbers =======================
const asPM: Gen = (rnd, level) => {
  const a = dv(rnd, 12, 20, 2), b = dv(rnd, 1, 9, 1), c = dv(rnd, 1, 9, 3), x = a + b - c, e = `${D3(a)} + ${D3(b)} − ${D3(c)}`;
  return d3q(level, form(rnd, `What is ${e}?`, `Find the value: ${e}.`), x, [[a + b + c, `That adds ${D3(c)} instead of taking it away.`], [a + b, `That leaves out ${D3(c)}.`], [a - b - c, `That takes ${D3(b)} away instead of adding it.`], ...near(x)],
    `Left to right: ${D3(a)} + ${D3(b)} = ${D3(a + b)}, then ${D3(a + b)} − ${D3(c)} = ${D3(x)}.`);
};
const asMP: Gen = (rnd, level) => {
  const a = dv(rnd, 8, 20, 1), b = dv(rnd, 2, 7, 2), c = dv(rnd, 1, 9, 3), x = a - b + c, e = `${D3(a)} − ${D3(b)} + ${D3(c)}`;
  return d3q(level, form(rnd, `What is ${e}?`, `Find the value: ${e}.`), x, [[a - b - c, `That subtracts ${D3(c)} too: work from left to right.`], [a - b, `That leaves out ${D3(c)}.`], [a + b + c, `That adds ${D3(b)} instead of taking it away.`], ...near(x)],
    `Left to right: ${D3(a)} − ${D3(b)} = ${D3(a - b)}, then ${D3(a - b)} + ${D3(c)} = ${D3(x)}.`);
};
const asParen: Gen = (rnd, level) => {
  const a = dv(rnd, 14, 30, 1), b = dv(rnd, 2, 6, 2), c = dv(rnd, 1, 5, 3), x = a - (b + c), e = `${D3(a)} − (${D3(b)} + ${D3(c)})`;
  return d3q(level, form(rnd, `What is ${e}?`, `Find the value: ${e}.`), x, [[a - b + c, `That adds ${D3(c)}; the parentheses mean ${D3(b)} and ${D3(c)} are both taken away.`], [a - b, `That leaves out ${D3(c)}.`], [b + c, "That is only the part in parentheses."], ...near(x)],
    `Parentheses first: ${D3(b)} + ${D3(c)} = ${D3(b + c)}, then ${D3(a)} − ${D3(b + c)} = ${D3(x)}.`);
};
const asFour: Gen = (rnd, level) => {
  const a = dv(rnd, 16, 30, 2), b = dv(rnd, 1, 9, 3), c = dv(rnd, 1, 6, 1), d = dv(rnd, 1, 6, 2), x = a + b - c - d, e = `${D3(a)} + ${D3(b)} − ${D3(c)} − ${D3(d)}`;
  return d3q(level, form(rnd, `What is ${e}?`, `Find the value: ${e}.`), x, [[a + b - c + d, `That adds ${D3(d)} instead of taking it away.`], [a + b - c, `That leaves out ${D3(d)}.`], [a - b - c - d, `That takes ${D3(b)} away instead of adding it.`], ...near(x)],
    `${D3(a)} + ${D3(b)} = ${D3(a + b)}; ${D3(a + b)} − ${D3(c)} = ${D3(a + b - c)}; ${D3(a + b - c)} − ${D3(d)} = ${D3(x)}.`);
};
const asWhich: Gen = (rnd, level) => {
  const a = dv(rnd, 14, 30, 2), b = dv(rnd, 2, 6, 1), c = dv(rnd, 1, 5, 3), T = a - b + c, [A, B, Cc] = [a, b, c].map(D3);
  return tq(level, form(rnd, `Which expression has a value of ${D3(T)}?`, `Which expression is equal to ${D3(T)}?`), `${A} − ${B} + ${Cc}`, shuffled(rnd, [
    [`${A} − (${B} + ${Cc})`, `That is ${D3(a - b - c)}: the parentheses take ${Cc} away too.`], [`${A} + ${B} − ${Cc}`, `That is ${D3(a + b - c)}.`], [`${A} − ${B} − ${Cc}`, `That is ${D3(a - b - c)}.`]] as TCand[]),
  `${A} − ${B} = ${D3(a - b)}, and ${D3(a - b)} + ${Cc} = ${D3(T)}.`);
};
const asStory: Gen = (rnd, level) => {
  const N = who(rnd), a = dv(rnd, 10, 40, 2), b = dv(rnd, 5, 20, 2), c = dv(rnd, 3, 9, 2), x = a + b - c;
  const q = form(rnd, `${N} had ${$(a)}, earned ${$(b)} and then spent ${$(c)}. How much money does ${N} have now?`, `A class fund had ${$(a)}. The class spent ${$(c)} on paint and then raised ${$(b)} at a bake sale. How much is in the fund now?`);
  return mq(level, q, x, [[a + b + c, `That adds the ${$(c)} spent.`], [a - b - c, `That takes away the ${$(b)} earned.`], [a + b, `That leaves out the ${$(c)} spent.`], ...near(x)], `${$(a)} + ${$(b)} − ${$(c)} = ${$(x)}.`);
};

// ======================= 2.6.1 word problems (Metric and US) =======================
const UN = () => (US ? { d: "miles", m: "pounds", l: "gallons" } : { d: "kilometers", m: "kilograms", l: "liters" });
const wpTotal: Gen = (rnd, level) => {
  const u = UN(), N = who(rnd), [a, b] = re(() => { const a = dv(rnd, 2, 25, pick(rnd, [1, 2])), b = dv(rnd, 1, 25, 3); return noCarry(a, b) !== a + b ? [a, b] : undefined; }), s = a + b;
  const q = form(rnd, `${N} biked ${D3(a)} ${u.d} on Saturday and ${D3(b)} ${u.d} on Sunday. How far did ${N} bike in all?`, `A bag of apples weighs ${D3(a)} ${u.m} and a bag of pears weighs ${D3(b)} ${u.m}. What is the total weight?`, `A pot holds ${D3(a)} ${u.l} of soup and a jug holds ${D3(b)} ${u.l} of juice. How much liquid is that in all?`);
  return d3q(level, q, s, [...slipsAdd(a, b), [Math.abs(a - b), "That subtracts; in all means add."], ...near(s)], `${D3(a)} + ${D3(b)} = ${D3(s)}.`);
};
const wpLeft: Gen = (rnd, level) => {
  const u = UN(), N = who(rnd), [a, b] = re(() => { const a = dv(rnd, 10, 40, pick(rnd, [1, 2])), b = dv(rnd, 2, 9, 3); return absDig(a, b) !== a - b ? [a, b] : undefined; }), d = a - b;
  const q = form(rnd, `A tank had ${D3(a)} ${u.l} of water. ${N} used ${D3(b)} ${u.l}. How much water is left?`, `${N} has ${D3(a)} ${u.m} of flour and uses ${D3(b)} ${u.m} for bread. How much flour is left?`, `A trail is ${D3(a)} ${u.d} long. ${N} has hiked ${D3(b)} ${u.d}. How far does ${N} still have to go?`);
  return d3q(level, q, d, [...slipsSub(a, b), [a + b, "That adds; what is left is a difference."], ...near(d)], `${D3(a)} − ${D3(b)} = ${D3(d)}.`);
};
const wpCompare: Gen = (rnd, level) => {
  const u = UN(), [N, M] = two(rnd), [a, b] = re(() => { const a = dv(rnd, 5, 20, pick(rnd, [1, 3])), b = dv(rnd, 2, a / 1000 - 1, 2); return absDig(a, b) !== a - b ? [a, b] : undefined; }), d = a - b;
  const q = form(rnd, `${N}'s backpack weighs ${D3(a)} ${u.m}. ${M}'s backpack weighs ${D3(b)} ${u.m}. How much heavier is ${N}'s backpack?`, `${N} ran ${D3(a)} ${u.d} and ${M} ran ${D3(b)} ${u.d}. How much farther did ${N} run?`, `A red bucket holds ${D3(a)} ${u.l} and a blue bucket holds ${D3(b)} ${u.l}. How much more does the red bucket hold?`);
  return d3q(level, q, d, [...slipsSub(a, b), [a + b, "That adds; comparing means subtract."], ...near(d)], `${D3(a)} − ${D3(b)} = ${D3(d)}.`);
};
const wpTwoStep: Gen = (rnd, level) => {
  const u = UN(), N = who(rnd), a = dv(rnd, 2, 12, 2), b = dv(rnd, 0, 3, 3), s = 2 * a + b;
  const q = form(rnd, `${N} ran ${D3(a)} ${u.d} on Monday and ${D3(b)} ${u.d} more than that on Tuesday. How far did ${N} run on both days?`, `A small box weighs ${D3(a)} ${u.m}. A big box weighs ${D3(b)} ${u.m} more than the small box. What do the two boxes weigh in all?`);
  return d3q(level, q, s, [[a + b, "That is only the second amount; add both."], [2 * a, `That leaves out the extra ${D3(b)}.`], [2 * a + 2 * b, `That adds ${D3(b)} twice.`], ...near(s)], `The second is ${D3(a)} + ${D3(b)} = ${D3(a + b)}; both: ${D3(a)} + ${D3(a + b)} = ${D3(s)}.`);
};
const wpThree: Gen = (rnd, level) => {
  const u = UN(), a = dv(rnd, 30, 80, 1), b = dv(rnd, 5, 20, 2), c = dv(rnd, 2, 15, 3), x = a - b + c;
  const q = form(rnd, `A tank holds ${D3(a)} ${u.l} of water. ${D3(b)} ${u.l} leak out, then ${D3(c)} ${u.l} are added. How much water is in the tank now?`, `A cart carries ${D3(a)} ${u.m} of sand. It drops off ${D3(b)} ${u.m} and then picks up ${D3(c)} ${u.m}. How much sand does the cart carry now?`);
  return d3q(level, q, x, [[a - b - c, `That takes away the ${D3(c)} added.`], [a + b + c, `That adds the ${D3(b)} taken away.`], [a - b, `That leaves out the ${D3(c)} added.`], ...near(x)], `${D3(a)} − ${D3(b)} = ${D3(a - b)}, then ${D3(a - b)} + ${D3(c)} = ${D3(x)}.`);
};
const wpModel: Gen = (rnd, level) => {
  const u = UN(), [N, M] = two(rnd), a = dv(rnd, 2, 9, 2), b = dv(rnd, 2, 9, 1), c = dv(rnd, 3, (a + b) / 1000 - 1, 3), x = a + b - c;
  const q = form(rnd, `${N} walked ${D3(a)} ${u.d} in the morning and ${D3(b)} ${u.d} in the afternoon. ${M} walked ${D3(c)} ${u.d} in all. How much farther did ${N} walk than ${M}?`, `Two bags of rice weigh ${D3(a)} ${u.m} and ${D3(b)} ${u.m}. A bag of beans weighs ${D3(c)} ${u.m}. How much more do the two bags of rice weigh than the beans?`);
  return d3q(level, q, x, [[a + b, "That is only the first total; then subtract."], [a + b + c, `That adds ${D3(c)} instead of taking it away.`], [Math.abs(a - c) || b, "That leaves out one of the first two amounts."], ...near(x)], `${D3(a)} + ${D3(b)} = ${D3(a + b)}, then ${D3(a + b)} − ${D3(c)} = ${D3(x)}.`);
};

const T2 = {
  ap: Q6(apSum, apPair, apProp, apMissing, apFour, apStory),
  cp: Q6(cpStep, cpSum, cpSub, cpSame, cpWhich, cpStory),
  pr: Q6(prTrue, prSame, prGroup, prMixed, prError, prStory),
  er: Q6(erWhole, erTenth, erDiff, erThree, erCheck, erStory),
  eb: Q6(ebNear, ebSum, ebDiff, ebThree, ebWhich, ebStory),
  ab: Q6(abRead, abEq, abMore, abRegroup, abThree, abStory),
  sb: Q6(sbRead, sbEq, sbRegroup, sbCross, sbTwo, sbStory),
  ad: Q6(adTh, adWhole, adThree, adBig, adMistake, adStory),
  cs: Q6(csPair, csMake, csPair3, csThree, csNeed, csClose),
  ca: Q6(caAddend, caFirst, caDigit, caThree, caEq, caStory),
  sd: Q6(sdTh, sdWhole, sdBig, sdTwo, sdMistake, sdStory),
  cd: Q6(cdPair, cdMake, cdPair3, cdMore, cdClose, cdCould),
  ss: Q6(ssPart, ssWhole, ssDigit, ssEq, ssMix, ssStory),
  as: Q6(asPM, asMP, asParen, asFour, asWhich, asStory),
  wp: Q6(wpTotal, wpLeft, wpCompare, wpTwoStep, wpThree, wpModel),
};


// ---- the introductions: operations in words, their own numbers; none of their decimals is an answer ----
const wpIntro = (u: { m: string; l: string }) => I("Model with math", `To solve a word problem, decide what is added and what is subtracted, then write an equation. Parts put together are added: in all, total, both. Taking away and comparing are subtracting: left, still to go, how much farther or heavier. Some problems have two steps. If a bag weighs 2.4 ${u.m} and another weighs 0.75 ${u.m} more than it, the second weighs 3.15 ${u.m}, and both weigh 5.55 ${u.m}. When one total is compared with another amount, find the total first, then subtract. Line up the points, and estimate to check that the answer makes sense.`, `A tank has 46.5 ${u.l}; 8.75 ${u.l} leak out and 12.3 ${u.l} are added: 46.5 minus 8.75 plus 12.3 is 50.05 ${u.l}.`);
const IM: Record<keyof typeof T2, IntroPart[]> = {
  ap: I("Add three decimals with properties", "The Commutative Property says you can add numbers in any order: it changes the order of the addends. The Associative Property says you can group them in any way: it moves only the parentheses. The sum stays the same. Use them to add in your head: look for two numbers whose parts after the point make a whole number, add those first, then add the rest. For 6.37 plus 4.8 plus 2.63, add 6.37 and 2.63 first: 37 and 63 hundredths make 1 whole, so the pair makes 9, and 9 plus 4.8 is 13.8. With four numbers, make two pairs. A missing number in such an equation is the one not yet on its side.", "1.785 plus 3.6 plus 0.215: 1.785 and 0.215 make 2, and 2 plus 3.6 is 5.6."),
  cp: I("Compensation", "Compensation makes one number easy, then fixes the answer. To add 5.96 plus 3.47, add 0.04 to 5.96 to make 6, and take 0.04 from 3.47: 6 plus 3.43 is 9.43. The sum stays the same because what you add to one number you take from the other. To subtract, add the same amount to both numbers: the difference stays the same, so 8.25 minus 3.97 is 8.28 minus 4, which is 4.28. Or subtract 4, then add back the 0.03 you took away too many. Money works the same way: $9.98 is 2 cents less than $10.", "12.6 minus 4.995: subtract 5 to get 7.6, then add back 0.005: 7.605."),
  pr: I("Properties of addition", "Properties let you change the order and the grouping of addends without changing the sum. Commutative: 2.4 plus 5.17 is the same as 5.17 plus 2.4. Associative: the parentheses can move, so 2.4 plus (5.17 plus 1.6) is (2.4 plus 5.17) plus 1.6. Subtraction has neither property: 5.17 minus 2.4 is not 2.4 minus 5.17. Moving the point changes a number: 2.4 is not 0.24. To add a long list, find the pairs that make whole numbers: 14 plus 2.3 plus 6 plus 0.7 is 20 plus 3, which is 23. Check another person's sum by finding it yourself.", "0.875 plus 2.6 plus 0.125 plus 1.4 is 1 plus 4, which is 5."),
  er: I("Estimate by rounding", "An estimate tells about how much a sum or a difference is. Round each number first, then add or subtract the rounded numbers. To the nearest whole number, look at the tenths: 5 or more rounds up. To the nearest tenth, look at the hundredths. 46.72 plus 18.39 is about 47 plus 18, which is 65. 9.468 minus 3.734 is about 9.5 minus 3.7, which is 5.8. An estimate checks an answer: if an exact answer is far from it, look for a mistake, such as points not lined up. For prices, round to the nearest dollar.", "$24.39 plus $5.81 is about $24 plus $6, which is $30."),
  eb: I("Estimate with benchmarks", "Benchmarks are easy numbers: whole numbers, and the quarter, half and three quarters between them (0.25, 0.5 and 0.75 past a whole). Replace each number with the benchmark it is closest to, then add or subtract. 4.27 is close to 4.25 and 1.74 is close to 1.75, so 4.27 plus 1.74 is about 6. 7.52 minus 2.23 is about 7.5 minus 2.25, which is 5.25. A benchmark can be closer than the nearest whole number or tenth: 3.26 rounds to 3.3, but its benchmark is 3.25. The exact answer is not the estimate.", "0.48 plus 0.77 plus 2.02 is about 0.5 plus 0.75 plus 2, which is 3.25."),
  ab: I("Add with blocks", "In these models each square is one whole, each strip is a tenth and each small square is a hundredth. The blue part is the first number and the orange part is the number added. Count whole squares, then strips, then small squares. Ten small squares make one strip, and ten strips make one whole: regroup them. 1 whole, 13 tenths and 16 hundredths is 1 plus 1.3 plus 0.16, which is 2.46. To find how much more to shade, count up from what is shaded to the number you want. Each square can also stand for $1.", "1.56 blue plus 0.78 orange is 2.34: 14 hundredths make 1 tenth and 4 hundredths."),
  sb: I("Subtract with blocks", "The shaded squares show the first number. The crossed-out part is taken away, and what is shaded but not crossed out is the difference. When there are not enough hundredths, regroup: 1 tenth is 10 hundredths, and 1 whole is 10 tenths. So 4.3 is also 4 wholes, 2 tenths and 10 hundredths, and 6 is 5 wholes, 9 tenths and 10 hundredths. To find how much to cross out, subtract what should be left from what is shaded. Each square can also stand for $1.", "2.15 minus 0.68: regroup, and 1.47 is left."),
  ad: I("Add decimals", "Line up the decimal points, so that each place is under the same place. Write zeros at the end so both numbers have the same places: 7.6 is 7.600. A whole number has its point after the ones: 45 is 45.000. Add from the right, and regroup when a place makes 10 or more. 7.6 plus 12.847 is 20.447. Two mistakes to avoid: lining up the last digits instead of the points, and forgetting to regroup. When one amount is more than another, find it first, then add both.", "Line up the points: 316.08 plus 287.956 is 604.036."),
  cs: I("Find a sum", "To find two numbers with a given sum, add the pairs and compare with the target. Look at the last places first: 2.46 and 3.84 end in 6 and 4, which make 10 hundredths, and their sum is 6.3. To find the number that adds to another to make a target, subtract: 9.2 minus 3.66 is 5.54. For three numbers, pick two, then find the third. For a price, take each known price from the total. The closest sum is the one with the smallest distance from the target.", "Which pair makes 8? 2.375 and 5.625, because 375 and 625 thousandths make a whole."),
  ca: I("Complete addition sentences", "A blank in an addition sentence is a missing part. To find it, subtract the known part from the sum: in 4.18 plus a blank equals 9.5, the blank is 9.5 minus 4.18, which is 5.32. With three parts, subtract both known parts. When both sides are sums, they are equal: find the left sum, then subtract the known number on the right. For a missing digit, try a digit and add to check.", "2.7 plus 0.65 equals a blank plus 1.2: the left side is 3.35, so the blank is 2.15."),
  sd: I("Subtract decimals", "Line up the decimal points and write zeros at the end so both numbers have the same places: 9 is 9.000. Subtract from the right. When a digit on top is smaller, regroup 1 from the place to its left. 9 minus 2.375 is 6.625. Two mistakes to avoid: lining up the last digits, and taking the smaller digit from the larger in each place. To subtract two numbers, subtract one, then the other. Check by adding the difference to the number you took away.", "504.2 minus 168.75: line up the points, 504.20 minus 168.75 is 335.45."),
  cd: I("Find a difference", "The difference of two numbers is the greater minus the smaller. To find two numbers with a given difference, subtract pairs and compare. A number 1.25 less than 6.4 is 6.4 minus 1.25, which is 5.15; 1.25 greater is 6.4 plus 1.25, which is 7.65. When two numbers differ by an amount, either one can be the greater: a time 0.4 seconds different from 12.3 seconds is 11.9 or 12.7 seconds. The closest difference has the smallest distance from the target.", "4.625 and 2.5 have a difference of 2.125."),
  ss: I("Complete subtraction sentences", "In a subtraction sentence the first number is the whole, the number taken away is a part, and the difference is the other part. If the whole is missing, add the two parts: a blank minus 2.6 equals 4.75 means the blank is 7.35. If the part taken away is missing, subtract the difference from the whole: 8.1 minus a blank equals 3.45 means the blank is 4.65. When the other side is a sum or a difference, work it out first. For a missing digit, try a digit and check.", "9.2 minus a blank equals 1.5 plus 2.25: the right side is 3.75, so the blank is 5.45."),
  as: I("Add and subtract", "With only adding and subtracting, work from left to right: 7.5 minus 2.25 plus 1.6 is 5.25 plus 1.6, which is 6.85. Do not add 2.25 and 1.6 first: that subtracts 1.6 too. Parentheses come first: 7.5 minus (2.25 plus 1.6) is 7.5 minus 3.85, which is 3.65. Line up the points at every step. In a story, money earned or raised is added and money spent is subtracted.", "10.4 plus 3.75 minus 6.08 is 14.15 minus 6.08, which is 8.07."),
  wp: wpIntro({ m: "kilograms", l: "liters" }),
};
const IU = wpIntro({ m: "pounds", l: "gallons" });

let J = 30;
const CH = (id: string, k: keyof typeof T2): GkChapter => { J++; return C(id, IM[k], noBan(IM[k], by(J, T2[k]))); };
const usQuiz = (quiz: GkChapter["quiz"]): GkChapter["quiz"] => (rnd) => { US = true; try { return quiz(rnd); } finally { US = false; } };
const CU = (id: string, k: keyof typeof T2): GkChapter => { J++; return { ...C(id, IM[k], noBan(IM[k], by(J, T2[k]))), us: { intro: IU, quiz: C(id, IU, usQuiz(noBan(IU, by(J + 3, T2[k])))).quiz } }; };

export const CHAPTERS: GkChapter[] = [
  CH("2.1.1", "ap"), CH("2.1.2", "cp"), CH("2.1.3", "pr"),
  CH("2.2.1", "er"), CH("2.2.2", "eb"),
  CH("2.3.1", "ab"), CH("2.3.2", "sb"),
  CH("2.4.1", "ad"), CH("2.4.2", "cs"), CH("2.4.3", "ca"),
  CH("2.5.1", "sd"), CH("2.5.2", "cd"), CH("2.5.3", "ss"), CH("2.5.4", "as"),
  CU("2.6.1", "wp"),
];
