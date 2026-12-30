// Math mode M9, Grade 5 Topic 17
// ==== Topic 17: Step-Up to Grade 6 (Common Core 6.NS.A.1, 6.NS.C.5-8, 6.EE.A.1, 6.EE.B.5, 6.RP.A.1-3, 6.G.A.1). Topic 9
// divides with unit fractions only; here every fraction is a divisor or is divided (hops, strips, squares, what is left
// over), and reciprocals. New in the course: integers (number lines across and up, opposites, order, what they stand for),
// four quadrants with halves, powers of any base (written, worked out, a missing base or exponent), equations and the values
// of x that satisfy them, ratios (tape diagrams, tables), rates and unit rates, percents (strips, grids, beside fractions and
// decimals), and the area of parallelograms and rhombuses. 17.7.1, 17.7.2 and 17.10.2 have units: Metric and US. Introductions use numbers past the questions' ranges. ====
import { type GkChapter, int, pick, type Rnd, shuffled } from "../gk";
import type { IntroPart, Level, Question } from "../course";
import { by, C, type Cand, cm, D, d3q, D3, form, type Gen, I, nq, Q6, re, sup, type TCand, tq, vq, who, X } from "./shared";
import { ans, F, gcd, grid, line, type R, type RC, S, SF } from "./t08";
import { alt, cap, NB } from "./t14";

let US = false;
const L4 = ["A", "B", "C", "D"];
/** an integer, or a decimal, with a true minus sign: -7 → "−7" */
const Z = (n: number) => (n < 0 ? `−${-n}` : cm(n));
const un = (n: number) => `${n} ${n === 1 ? "unit" : "units"}`;
/** a fraction as it stands, not made a mixed number: [8, 3] → "8/3" */
const raw = ([t, n]: R) => (n === 1 ? `${t}` : `${t}/${n}`);
type ZC = [number, string];
/** an integer answer: its own slips, then the integers beside it */
const zq = (level: Level, q: string, n: number, cands: ZC[], why: string, ex: Partial<Question> = {}) => {
  const near: ZC[] = [[n + 1, `That is 1 more than ${Z(n)}.`], [n - 1, `That is 1 less than ${Z(n)}.`], [n + 2, `That is 2 more than ${Z(n)}.`]];
  return tq(level, q, Z(n), [...cands.filter(([x]) => Number.isInteger(x)), ...near].map(([x, t]): TCand => [Z(x), t]), why, ex);
};
/** a small whole-number answer (an exponent, a base): slips above 0 only */
const iq = (level: Level, q: string, n: number, cands: ZC[], why: string) => {
  const near: ZC[] = [[n + 1, "That is 1 more than the right number."], [n - 1, "That is 1 less than the right number."], [n + 2, "That is 2 more than the right number."], [n + 3, "That is 3 more than the right number."]];
  return tq(level, q, cm(n), [...cands, ...near].filter(([x]) => Number.isInteger(x) && x > 0).map(([x, t]): TCand => [cm(x), t]), why);
};
const sgn = (rnd: Rnd, neg = 0.5) => (rnd() < neg ? -1 : 1);

// ======================= 17.1.1: divide with models =======================
/** w ÷ k/n with a whole quotient; at most 20 parts on the line */
const HOP: [number, number, number][] = [[4, 2, 3], [2, 2, 5], [3, 3, 4], [3, 3, 5], [4, 4, 5], [2, 2, 7], [4, 2, 5], [6, 2, 3], [2, 2, 9]];
/** w ÷ k/n with a part of a hop left over */
const LEFT: [number, number, number][] = [[3, 2, 3], [2, 3, 5], [2, 3, 4], [3, 2, 5], [4, 3, 5], [3, 4, 5], [2, 3, 7], [5, 2, 3], [4, 3, 4], [5, 3, 4]];
const mHop: Gen = (rnd, level) => {
  const [w, k, n] = pick(rnd, HOP), q = (w * n) / k;
  return nq(level, form(rnd, `Each hop is ${k}/${n} long. What is ${w} ${D} ${k}/${n}?`, `The hops on the number line are ${k}/${n} long. How many hops of ${k}/${n} fit into ${w}?`), q, [[w * n, `That counts the parts of 1/${n}, not the hops.`], [w * k, `That multiplies ${w} by ${k}.`], [w + q, "That adds the whole number to the hops."]], `${q} hops of ${k}/${n} reach ${w}, so ${w} ${D} ${k}/${n} = ${q}.`, 1, line(n, w, { hops: q, step: k }));
};
const mEq: Gen = (rnd, level) => {
  const [w, k, n] = pick(rnd, HOP), q = (w * n) / k;
  return tq(level, form(rnd, "Which division does the number line show?", "The hops start at 0. Which division do they show?"), `${w} ${D} ${k}/${n}`, shuffled(rnd, [[`${k}/${n} ${D} ${w}`, "The numbers are swapped: the whole way is divided by one hop."], [`${w} ${D} 1/${n}`, `Each hop is ${k} parts long, not 1 part.`], [`${q} ${D} ${k}/${n}`, `${q} is the number of hops, not the whole way.`]] as TCand[]), `The way is ${w} long and each hop is ${k}/${n}.`, line(n, w, { hops: q, step: k }));
};
const mShare: Gen = (rnd, level) => {
  const [n, m, j] = re(() => { const n = int(rnd, 5, 11), m = int(rnd, 2, 5), j = int(rnd, 1, 4); return m * j < n && gcd(j, n) === 1 && gcd(m * j, n) === 1 ? [n, m, j] : undefined; }), k = m * j;
  return ans(level, form(rnd, `The strip is 1 whole. Its blue part is shared equally by ${m} friends. What fraction of the strip does each friend get?`, `The strip is 1 whole, and ${k}/${n} is blue. What is ${k}/${n} ${D} ${m}?`), [j, n], [[[j, n * m], `Only the number of parts is shared. Each part is still 1/${n}.`], [[k, n], "That is the whole blue part, not shared."], [[m, n], `${m} is the number of shares, not the parts in a share.`], [[1, m], "That is a share of the whole strip."], [[k - j, n], "That is what the other friends get."]] as RC[], `${k} blue parts shared by ${m} are ${k} ${D} ${m} = ${j} for each: ${j}/${n}.`, { pic: { kind: "fbar", bars: [{ n, k }] } });
};
const mGreen: Gen = (rnd, level) => {
  const [n, k, m] = re(() => { const n = int(rnd, 3, 7), k = int(rnd, 2, n - 1), m = int(rnd, 2, 5); return gcd(k, n) === 1 && gcd(k, m) === 1 ? [n, k, m] : undefined; });
  return ans(level, form(rnd, `${k}/${n} of the square is cut into ${m} equal rows. One of them is green. What is ${k}/${n} ${D} ${m}?`, `The green part is ${k}/${n} ${D} ${m}. What fraction of the whole square is green?`), [k, n * m], [[[k, n + m], "That adds the denominator and the whole number."], [[k * m, n], `That is ${m} times ${k}/${n}, not a part of it.`], [[1, n * m], "That is only one small part."], [[k, m], `That leaves out the ${n} columns.`]] as RC[], `The square has ${n} ${X} ${m} = ${n * m} small parts, and ${k} of them are green.`, grid([k, n], [1, m], { mode: "mix" }));
};
const mLeft: Gen = (rnd, level) => {
  const [w, k, n] = pick(rnd, LEFT), t = w * n, f = Math.floor(t / k), r = t % k;
  return ans(level, form(rnd, `Each hop is ${k}/${n} long. What is ${w} ${D} ${k}/${n}?`, `How many hops of ${k}/${n} fit into ${w}, counting the part of a hop at the end?`), [t, k], [[[f * n + r, n], `The rest is ${r}/${n} of a whole, but it is ${r}/${k} of a hop.`], [[f, 1], "That leaves out the part of a hop at the end."], [[f + 1, 1], "The last hop does not fit completely."]] as RC[], `${f} whole hops fit, and the rest is ${r} of the ${k} parts of a hop: ${f} ${raw([r, k])}.`, line(n, w, { hops: f, step: k }));
};
const mSize: Gen = (rnd, level) => {
  const [w, k, n] = pick(rnd, HOP), q = (w * n) / k;
  return ans(level, form(rnd, `${q} equal hops go from 0 to ${w}. How long is one hop?`, `The way from 0 to ${w} is made of ${q} equal hops. What is the length of each hop?`), [k, n], [[[n, k], "The fraction is turned around."], [[1, n], "That is one part, not one hop."], [[1, q], `That is a hop when the way is 1, not ${w}.`], [[k, q], `The denominator is the parts in one whole: ${n}.`]] as RC[], `Each whole has ${n} parts, and a hop is ${k} of them.`, line(n, w, { hops: q, step: k }));
};
const mErr: Gen = (rnd, level) => {
  const [w, k, n] = pick(rnd, HOP), a = who(rnd), q = (w * n) / k;
  return tq(level, `${a} looks at this line and says: "${w} ${D} ${k}/${n} = ${w * n}." What is the mistake?`, "Counting parts, not hops", [["Counting wholes, not hops", `The line has ${w} wholes, and ${a} says ${w * n}.`], ["Counting one hop too many", `One hop too many would be ${q + 1}.`], ["Counting hops, not parts", `Counting the hops is right: it gives ${q}.`]], `There are ${w * n} parts, but each hop is ${k} parts long: ${w * n} ${D} ${k} = ${q}.`, line(n, w, { hops: q, step: k }));
};

// ======================= 17.1.2: divide fractions and whole numbers =======================
/** w ÷ k/n = q, all whole: w = k × j, q = n × j */
const wf = (rnd: Rnd, lo: number, hi: number) => re(() => { const n = int(rnd, 3, 9), k = int(rnd, 2, n - 1), j = int(rnd, lo, hi); return gcd(k, n) === 1 ? { w: k * j, k, n, j, q: n * j } : undefined; });
const wWhy = (w: number, k: number, n: number) => `Multiply by the reciprocal: ${w} ${X} ${n}/${k} = ${(w * n) / k}.`;
const wBad = (w: number, k: number, n: number, q: number): Cand[] => [[w * n, `That multiplies by ${n}, but does not divide by ${k}.`], [(w * k) / n, `That multiplies by ${k}/${n}.`], [w * k, `That multiplies by ${k}.`], [q + w, "That adds the first number once more."], [q - n, "That is one group of fractions too few."]];
/** k/n ÷ m, already in simplest form */
const fw = (rnd: Rnd, hi: number) => re(() => { const n = int(rnd, 3, 10), k = int(rnd, 2, n - 1), m = int(rnd, 2, hi); return gcd(k, n) === 1 && gcd(k, m) === 1 ? { n, k, m } : undefined; });
const fBad = (n: number, k: number, m: number): RC[] => [[[k * m, n], `That multiplies by ${m}.`], [[k, n + m], "That adds the denominator and the whole number."], [[n * m, k], "The fraction is turned around."], [[1, n * m], `The numerator ${k} is lost.`]];
const fWhole: Gen = (rnd, level) => { const { w, k, n, q } = wf(rnd, 2, 5); return nq(level, form(rnd, `What is ${w} ${D} ${k}/${n}?`, `Find the quotient: ${w} ${D} ${k}/${n}.`), q, wBad(w, k, n, q), wWhy(w, k, n)); };
const fFrac: Gen = (rnd, level) => { const { n, k, m } = fw(rnd, 9); return ans(level, form(rnd, `What is ${k}/${n} ${D} ${m}?`, `Find the quotient: ${k}/${n} ${D} ${m}.`) + SF(rnd), [k, n * m], fBad(n, k, m), `Multiply by the reciprocal: ${k}/${n} ${X} 1/${m} = ${k}/${n * m}.`); };
const fExpr: Gen = (rnd, level) => {
  const say = (e: string) => form(rnd, `Which product has the same value as ${e}?`, `${e} can be written as a multiplication. Which one?`);
  if (rnd() < 0.5) { const { w, k, n } = wf(rnd, 2, 4); return tq(level, say(`${w} ${D} ${k}/${n}`), `${w} ${X} ${n}/${k}`, [[`${w} ${X} ${k}/${n}`, "The divisor must be turned around."], [`1/${w} ${X} ${k}/${n}`, "Turn the second number around, not the first."], [`1/${w} ${X} ${n}/${k}`, "Only the second number is turned around."]], `The reciprocal of ${k}/${n} is ${n}/${k}.`); }
  const { n, k, m } = fw(rnd, 9);
  return tq(level, say(`${k}/${n} ${D} ${m}`), `${k}/${n} ${X} 1/${m}`, [[`${k}/${n} ${X} ${m}`, "The divisor must be turned around."], [`${n}/${k} ${X} ${m}`, "Turn the second number around, not the first."], [`${n}/${k} ${X} 1/${m}`, "Only the second number is turned around."]], `The reciprocal of ${m} is 1/${m}.`);
};
const fMiss: Gen = (rnd, level) => {
  const { w, k, n, q } = wf(rnd, 2, 5), say = (e: string) => form(rnd, `${e} Which number is missing?`, `Find the missing number: ${e}`);
  if (rnd() < 0.5) return nq(level, say(`___ ${D} ${k}/${n} = ${q}.`), w, [[q * n, `That multiplies by ${n} and leaves out the ${k}.`], [q * k, `That still has to be divided by ${n}.`], [(q * n) / k, `That divides ${q} by ${k}/${n}.`], [q, "That is the quotient."]], `Multiply back: ${q} ${X} ${k}/${n} = ${w}.`);
  return ans(level, say(`${w} ${D} ___ = ${q}.`), [k, n], [[[n, k], `${w} ${D} ${n}/${k} is less than ${w}, but ${q} is more.`], [[1, n], `${w} ${D} 1/${n} = ${w * n}.`], [[k + 1, n], "The numerator is one too great."], [[1, k], `${w} ${D} 1/${k} = ${w * k}.`]] as RC[], `${w}/${q} = ${k}/${n}, and ${w} ${D} ${k}/${n} = ${q}.`);
};
const fStory: Gen = (rnd, level) => {
  const a = who(rnd);
  if (rnd() < 0.5) {
    const { w, k, n, q } = wf(rnd, 2, 5), f = `${k}/${n}`;
    return nq(level, form(rnd, `One shelf takes ${f} of a board. How many shelves can ${a} make from ${w} boards?`, `${a} fills each flower pot with ${f} of a bag of soil. How many pots do ${w} bags fill?`, `A machine uses ${f} of a roll of paper for one book. For how many books are ${w} rolls enough?`), q, wBad(w, k, n, q), `How many ${f} are in ${w}? ${wWhy(w, k, n)}`);
  }
  const { n, k, m } = fw(rnd, 8), f = `${k}/${n}`;
  return ans(level, form(rnd, `${f} of a garden is split into ${m} equal beds. What fraction of the garden is each bed?`, `${a} paints ${f} of a wall in ${m} hours, the same part each hour. What fraction of the wall is that in one hour?`, `${m} friends share ${f} of a cake equally. What fraction of the cake does each one get?`), [k, n * m], fBad(n, k, m), `${f} ${D} ${m} = ${f} ${X} 1/${m} = ${k}/${n * m}.`);
};
const fTwo: Gen = (rnd, level) => {
  const { w, k, n, q } = wf(rnd, 2, 4), a = who(rnd), f = `${k}/${n}`, p = int(rnd, 3, 9);
  return nq(level, form(rnd, `${a} has ${w} boards. Each birdhouse takes ${f} of a board and sells for $${p}. How many dollars does ${a} get for all the birdhouses?`, `A candle takes ${f} of a block of wax. ${a} uses up ${w} blocks and sells each candle for $${p}. How many dollars is that in all?`), q * p, [[q, "That is how many there are; now find the money."], [w * p, `${w} is what ${a} has at the start, not how many are made.`], [w * k * p, `That multiplies by ${k} where it should divide.`], [q + p, "Multiply the number by the price."]], `${w} ${D} ${f} = ${q}, and ${q} ${X} ${p} = ${q * p}.`, p);
};
const fErr: Gen = (rnd, level) => {
  const [k, n] = pick(rnd, [[2, 3], [3, 4], [2, 5], [3, 5], [4, 5], [5, 6], [2, 7], [3, 7], [3, 8], [5, 8]] as [number, number][]), w = k * n, a = who(rnd);
  return tq(level, `${a} writes ${w} ${D} ${k}/${n} = ${k * k}. What did ${a} do?`, `Multiplied by ${k}/${n}`, shuffled(rnd, [[`Multiplied by ${n}`, `${w} ${X} ${n} = ${w * n}.`], [`Divided by ${k}`, `${w} ${D} ${k} = ${n}.`], [`Multiplied by ${n}/${k}`, `That is the right way, and it gives ${n * n}.`]] as TCand[]), `${w} ${X} ${k}/${n} = ${k * k}, but the quotient is ${w} ${X} ${n}/${k} = ${n * n}.`);
};

// ======================= 17.1.3: reciprocals =======================
const one1 = (a: string, b: string) => `${a} ${X} ${b} = 1.`;
const cop = (rnd: Rnd, lo: number, hi: number): R => re(() => { const n = int(rnd, lo, hi), k = int(rnd, 2, n - 1); return gcd(k, n) === 1 && n - k > 1 && 2 * k !== n ? [k, n] as R : undefined; });
const rFrac: Gen = (rnd, level) => {
  const [k, n] = cop(rnd, 5, 15);
  return vq(level, form(rnd, `What is the reciprocal of ${k}/${n}?`, `Which number is the reciprocal of ${k}/${n}?`), `${n}/${k}`, shuffled(rnd, [[`${n - k}/${n}`, "That is the number to add to get 1."], [`${k}/${n}`, "That is the number itself."], [`1/${k}`, `The numerator must be ${n}.`], [`${n}/1`.replace("/1", ""), `The denominator must be ${k}.`]] as TCand[]), one1(`${k}/${n}`, `${n}/${k}`));
};
const rWhole: Gen = (rnd, level) => {
  const n = int(rnd, 4, 25);
  if (rnd() < 0.5) return vq(level, form(rnd, `What is the reciprocal of ${n}?`, `Which number is the reciprocal of the whole number ${n}?`), `1/${n}`, [[`${n}`, "That is the number itself."], [`${n - 1}/${n}`, `Multiplied by ${n}, that is ${n - 1}.`], [`1/${n + 1}`, "The denominator is one too great."]], one1(`${n}`, `1/${n}`));
  return vq(level, form(rnd, `What is the reciprocal of 1/${n}?`, `Which number is the reciprocal of the unit fraction 1/${n}?`), `${n}`, [[`1/${n}`, "That is the number itself."], [`${n - 1}/${n}`, "That is the number to add to get 1."], [`1 1/${n}`, "That adds 1."]], one1(`1/${n}`, `${n}`));
};
const rBlank: Gen = (rnd, level) => {
  const [k, n] = cop(rnd, 5, 15), up = rnd() < 0.5, [a, b] = up ? [n, k] : [k, n];
  return vq(level, form(rnd, `${a}/${b} ${X} ___ = 1. Which number is missing?`, `${a}/${b} times a number is 1. What is the number?`), `${b}/${a}`, [[`${a}/${b}`, "That is the same number again."], ...shuffled(rnd, [[`1/${b}`, `The product would be ${a}/${b * b}.`], ["1", `The product would be ${a}/${b}.`], [`1/${a}`, `The product would be 1/${b}.`]] as TCand[])], `The numerators and the denominators give ${a * b}/${a * b}, which is 1.`);
};
const rPair: Gen = (rnd, level) => {
  const [k, n] = cop(rnd, 5, 12), w = int(rnd, 3, 12), good = rnd() < 0.5 ? `${k}/${n} and ${n}/${k}` : `${w} and 1/${w}`;
  return tq(level, form(rnd, "Which two numbers are reciprocals of each other?", "Which pair of numbers has the product 1?"), good, shuffled(rnd, [[`${k}/${n} and ${n - k}/${n}`, "These two add up to 1; their product is less."], [`${w} and 1/${w + 1}`, `Their product is ${w}/${w + 1}.`], [`${n}/${k} and ${n}/${n - k}`, "Both are greater than 1, so the product is too."], [`${k}/${n} and 1/${k}`, `Their product is 1/${n}.`]] as TCand[]), "Their product is 1.");
};
const rMix: Gen = (rnd, level) => {
  const [k, n] = F(rnd, [3, 4, 5, 6, 7, 8, 9], 1), w = int(rnd, 2, 6), t = w * n + k;
  return vq(level, form(rnd, `What is the reciprocal of ${w} ${k}/${n}?`, `Which number times ${w} ${k}/${n} is 1?`), `${n}/${t}`, shuffled(rnd, [[`${w} ${n}/${k}`, "Write the mixed number as one fraction first."], [`${t}/${n}`, "That is the number itself, written as one fraction."], [`${n}/${k}`, `The whole number ${w} is lost.`], [`1/${w}`, `The fraction ${k}/${n} is lost.`]] as TCand[]), `${w} ${k}/${n} = ${t}/${n}. Turn it around.`);
};
const rDec: Gen = (rnd, level) => {
  const k = pick(rnd, [3, 7, 9, 11, 13]), h = k < 10 ? pick(rnd, [10, 100]) : 100, dec = D3((k * 1000) / h);
  return vq(level, form(rnd, `What is the reciprocal of ${dec}?`, `Which number times ${dec} is 1?`), `${h}/${k}`, shuffled(rnd, [[`${k}/${h}`, `That is ${dec} itself.`], [`${h - k}/${h}`, "That is the number to add to get 1."], [`1/${k}`, `Remember the ${h === 10 ? "tenths" : "hundredths"}.`]] as TCand[]), `${dec} = ${k}/${h}. Turn it around.`);
};
const rNot: Gen = (rnd, level) => {
  const [k, n] = cop(rnd, 5, 12), w = int(rnd, 3, 12), [a, b] = pick(rnd, [[2, 3], [3, 4], [2, 5], [4, 5], [3, 5], [4, 7]] as [number, number][]), m = S([b, a]), bad = rnd() < 0.5 ? `${k}/${n} and ${n - k}/${n}` : `${w + 1} and 1/${w}`;
  return tq(level, form(rnd, "Which two numbers are NOT reciprocals?", "Three of these pairs have the product 1. Which pair does not?"), bad, [[`${a}/${b} and ${m}`, `${m} = ${b}/${a}, so these are reciprocals.`], [`${n}/${k} and ${k}/${n}`, "One is the other turned around."], [`1/${w} and ${w}`, `${w} = ${w}/1, so these are reciprocals.`]], bad.includes("/" + n) && bad.startsWith(`${k}/`) ? "They add up to 1, but their product is not 1." : `Their product is ${w + 1}/${w}, not 1.`);
};
const rTrue: Gen = (rnd, level) => {
  const i = int(rnd, 0, 2), T = ["It is greater than 1", "It is less than 1", "It is equal to 1"], n = pick(rnd, [30, 50, 75, 90]);
  const q = [form(rnd, "A number is between 0 and 1. What is true about its reciprocal?", `Think of a fraction such as 1/${n}, less than 1. What is true about its reciprocal?`), form(rnd, "A number is greater than 1. What is true about its reciprocal?", `Think of any number greater than ${n}. What is true about its reciprocal?`), form(rnd, "What is true about the reciprocal of 1?", `What is true about the reciprocal of ${n}/${n}?`)][i];
  return tq(level, q, T[i], [...T.filter((_, j) => j !== i).map((t): TCand => [t, "Try an example and turn it around."]), ["It is equal to 0", "0 times a number is never 1."]], ["Turned around, the numerator is the greater number.", "Turned around, the denominator is the greater number.", `1 ${X} 1 = 1.`][i]);
};

// ======================= 17.2.1: integers on number lines =======================
type IP = [number, string];
const across = (pts: IP[]): Partial<Question> => ({ pic: { kind: "iline", lo: -10, hi: 10, st: 1, lab: 2, pts } });
const upr = (pts: IP[], st = 1): Partial<Question> => ({ pic: { kind: "iline", lo: -5 * st, hi: 5 * st, st, lab: 2, up: true, pts } });
const gRead: Gen = (rnd, level) => {
  const v = int(rnd, 1, 9) * sgn(rnd, 0.8);
  return zq(level, form(rnd, "Which integer does point A show?", "At which integer is point A?"), v, [[-v, "That is on the other side of 0."], v < 0 ? [v - 1, "Left of 0 the numbers go down as you go left."] : [v + 1, "That is one mark too far right."]], `Point A is ${un(Math.abs(v))} to the ${v < 0 ? "left" : "right"} of 0.`, across([[v, "A"]]));
};
const gFind: Gen = (rnd, level) => {
  const v = -int(rnd, 2, 9), l = re(() => { const a = [v, -v, v + int(rnd, 2, 4) * sgn(rnd), int(rnd, 2, 9)]; return a.every((x, i) => x && Math.abs(x) <= 10 && a.every((y, j) => i === j || Math.abs(x - y) >= 2)) ? a : undefined; }), s = shuffled(rnd, l);
  return tq(level, form(rnd, `Which point is at ${Z(v)}?`, `Which point shows the integer ${Z(v)}?`), `Point ${L4[s.indexOf(v)]}`, [-v, l[2], l[3]].map((x): TCand => [`Point ${L4[s.indexOf(x)]}`, `That point is at ${Z(x)}.`]), `Go ${un(-v)} to the left of 0.`, across(s.map((x, i): IP => [x, L4[i]])));
};
const gUp: Gen = (rnd, level) => {
  const st = pick(rnd, [2, 5, 10, 20, 25]), i = pick(rnd, [1, 3, 5]) * sgn(rnd, 0.75), v = i * st, d = v < 0 ? -1 : 1;
  return zq(level, form(rnd, "Look at the marks. Which integer does point A show?", "The marks count by more than 1. Where is point A?"), v, [[v - d * st + d, `One mark stands for ${st}, not 1.`], [-v, `Point A is ${v < 0 ? "below" : "above"} 0.`], [v - d * st, "That is one mark nearer to 0."], [v + d * st, "That is one mark farther from 0."]].filter(([x]) => x !== v) as ZC[], `Each mark is ${st}, and point A is ${Math.abs(i)} ${Math.abs(i) === 1 ? "mark" : "marks"} ${v < 0 ? "below" : "above"} 0.`, upr([[v, "A"]], st));
};
const gMove: Gen = (rnd, level) => {
  const vert = rnd() < 0.5, M = vert ? 5 : 10, [a, d] = re(() => { const a = int(rnd, 1 - M, M - 1), d = int(rnd, 4, M + 4) * sgn(rnd), b = a + d; return a * b < 0 && Math.abs(b) < M && b !== -a ? [a, d] : undefined; }), b = a + d, k = Math.abs(d);
  const w = vert ? (d > 0 ? "up" : "down") : d > 0 ? "to the right" : "to the left";
  return zq(level, form(rnd, `Point A moves ${k} units ${w}. Where does it stop?`, `Start at A and go ${k} units ${w}. Where are you?`), b, [[-b, "That is on the other side of 0."], [a - d, `That goes the other way, not ${w}.`], [d, `That starts at 0, not at ${Z(a)}.`]], `From ${Z(a)} it is ${un(Math.abs(a))} to 0, and then ${un(Math.abs(b))} more.`, vert ? upr([[a, "A"]]) : across([[a, "A"]]));
};
const gApart: Gen = (rnd, level) => {
  const vert = rnd() < 0.5, M = vert ? 5 : 9, [a, b] = re(() => { const a = -int(rnd, 2, M), b = int(rnd, 2, M); return a + b !== 0 ? [a, b] : undefined; }), l: IP[] = rnd() < 0.5 ? [[a, "A"], [b, "B"]] : [[b, "A"], [a, "B"]];
  return nq(level, form(rnd, "How many units apart are points A and B?", "What is the distance from A to B, in units?"), b - a, [[Math.abs(b + a), "The points are on different sides of 0: add their distances from 0."], [-a, `That is only the distance from ${Z(a)} to 0.`], [b, `That is only the distance from 0 to ${b}.`], [b - a + 1, "Count the spaces, not the marks."]], `It is ${-a} units from ${Z(a)} to 0 and ${b} units from 0 to ${b}: ${-a} + ${b} = ${b - a}.`, 1, vert ? upr(l) : across(l));
};
const gHalf: Gen = (rnd, level) => {
  const [a, b] = re(() => { const a = -int(rnd, 3, 10), b = int(rnd, -1, 9); return (b - a) % 2 === 0 && b - a >= 6 && b && a + b !== 0 ? [a, b] : undefined; }), m = (a + b) / 2;
  return zq(level, form(rnd, "Which integer is exactly halfway between points A and B?", "Point C lies in the middle between points A and B. At which integer is it?"), m, [[-m, "That is on the other side of 0."], [(b - a) / 2, "That is the distance from A to the middle, not the place."], [0, "0 is not equally far from both points."]], `A and B are ${b - a} units apart, so go ${(b - a) / 2} units from each.`, across([[a, "A"], [b, "B"]]));
};
const gTemp: Gen = (rnd, level) => {
  const up = rnd() < 0.5, r = int(rnd, 2, 4), h = int(rnd, 2, r === 4 ? 4 : 5), [a, b] = re(() => { const a = int(rnd, 1, 5) * (up ? -1 : 1), b = a + (up ? 1 : -1) * r * h; return a * b < 0 && Math.abs(b) <= 13 && b !== -a ? [a, b] : undefined; });
  return zq(level, `Point A is the temperature now. It ${up ? "rises" : "falls"} ${r} degrees each hour. What is it after ${h} hours?`, b, [[-b, "That is on the other side of 0."], [up ? a + r : a - r, "That is after 1 hour."], [up ? a - r * h : a + r * h, `The temperature ${up ? "rises, so go up" : "falls, so go down"}.`]], `${h} ${X} ${r} = ${h * r} degrees ${up ? "up" : "down"} from ${Z(a)}.`, upr([[a, "A"]]));
};

// ======================= 17.2.2: opposite integers =======================
const oOf: Gen = (rnd, level) => {
  const v = int(rnd, 3, 60) * sgn(rnd);
  return tq(level, form(rnd, `What is the opposite of ${Z(v)}?`, `Which integer is the opposite of ${Z(v)}?`), Z(-v), [[Z(v), "That is the number itself."], [`1/${Math.abs(v)}`, "That is a reciprocal, not an opposite."], ["0", "0 lies in the middle between two opposites."]], `Both are ${Math.abs(v)} units from 0, on different sides.`);
};
const oPic: Gen = (rnd, level) => {
  const vert = rnd() < 0.5, v = int(rnd, 1, vert ? 5 : 9) * sgn(rnd, 0.6);
  return zq(level, form(rnd, "B is the opposite of A. At which integer is B?", "Which integer is the opposite of point A?"), -v, [[v, "That is point A itself."], [0, "0 lies in the middle between two opposites."]], `Point A is at ${Z(v)}. Its opposite is as far from 0 on the other side.`, vert ? upr([[v, "A"]]) : across([[v, "A"]]));
};
const oTwice: Gen = (rnd, level) => {
  const n = int(rnd, 4, 90);
  if (rnd() < 0.5) return tq(level, form(rnd, `What is −(−${n})?`, `Which number is the same as −(−${n})?`), `${n}`, [[`−${n}`, "The first minus sign means the opposite."], ["0", "Only −0 is 0."], [`−${2 * n}`, "The numbers are not added."]], `The opposite of −${n} is ${n}.`);
  const v = n * sgn(rnd);
  return tq(level, form(rnd, `What is the opposite of the opposite of ${Z(v)}?`, `Take the opposite of ${Z(v)}, and then the opposite of that. Which number is it?`), Z(v), [[Z(-v), "That is only the first opposite."], ["0", "0 is only in the middle."], [Z(2 * v), "The number does not double."]], `The opposite is ${Z(-v)}, and its opposite is ${Z(v)} again.`);
};
const SIT: [string, string, string][] = [["goes up # floors", "# floors down", "# floors up"], ["earns # dollars", "# dollars spent", "# dollars earned"], ["wins # points", "# points lost", "# points won"], ["walks # steps forward", "# steps back", "# steps forward"]];
const oSit: Gen = (rnd, level) => {
  const [s, neg, pos] = pick(rnd, SIT), n = int(rnd, 3, 40), a = who(rnd), p = (t: string, k = n) => t.replace("#", String(k));
  return tq(level, form(rnd, `+${n} means that ${a} ${p(s)}. What does −${n} mean?`, `${a} ${p(s)} and writes +${n}. What would −${n} stand for?`), p(neg), [[p(pos), `That is +${n}.`], [p(neg, 2 * n), `That is −${2 * n}.`], [p(pos, 2 * n), `That is +${2 * n}.`]], `−${n} is the opposite of +${n}, so it goes the other way.`);
};
const oFar: Gen = (rnd, level) => {
  const n = int(rnd, 5, 48);
  if (rnd() < 0.5) return nq(level, form(rnd, `How many units is it from ${Z(-n)} to its opposite?`, `On a number line, how far is ${Z(-n)} from its opposite, in units?`), 2 * n, [[n, `That is only from ${Z(-n)} to 0.`], [2 * n + 1, "Count the spaces, not the marks."], [n + 2, "The way from 0 to the opposite is just as long."]], `It is ${n} units to 0 and ${n} units more.`);
  return zq(level, form(rnd, `An integer and its opposite are ${2 * n} units apart. Which one is the negative integer?`, `Two opposite integers are ${2 * n} units apart on a number line. Which is the one less than 0?`), -n, [[n, "That is the positive one."], [-2 * n, `Then they would be ${4 * n} units apart.`], [2 * n, "That is the distance."]], `Half of ${2 * n} is ${n}, and 0 is in the middle.`);
};
const oClue: Gen = (rnd, level) => {
  const [a, d] = re(() => { const a = -int(rnd, 4, 20), d = int(rnd, 2, 9) * sgn(rnd); return a + d ? [a, d] : undefined; }), c = a + d, k = Math.abs(d);
  return zq(level, form(rnd, `The opposite of a number is ${k} units to the ${d > 0 ? "right" : "left"} of ${Z(a)}. What is the number?`, `Go ${k} units to the ${d > 0 ? "right" : "left"} from ${Z(a)}. You are at the opposite of which number?`), -c, [[c, "That is the opposite, not the number."], [a - d, `That goes to the ${d > 0 ? "left" : "right"}.`], [d - a, `That takes the opposite of ${Z(a)} first, then moves.`]], `${k} units to the ${d > 0 ? "right" : "left"} of ${Z(a)} is ${Z(c)}. Its opposite is ${Z(-c)}.`);
};
const oTrue: Gen = (rnd, level) => {
  const n = int(rnd, 3, 60), good = pick(rnd, [["The opposite of 0 is 0", "0 is 0 units from 0, so it is its own opposite."], [`−${n} is as far from 0 as ${n}`, `Both are ${n} units from 0.`], [`The opposite of −${n} is above 0`, `It is ${n}.`]]);
  return tq(level, form(rnd, "Which statement about opposites is true?", "Which of these is true?"), good[0], shuffled(rnd, [["Every opposite is less than 0", "The opposite of a negative number is positive."], [`The opposite of ${n} is 1/${n}`, `That is the reciprocal; the opposite is −${n}.`], [`−${n} is farther from 0 than ${n}`, "Opposites are equally far from 0."], [`The opposite of −${n} is −${n}`, `The opposite is ${n}.`]] as TCand[]), good[1]);
};

// ======================= 17.2.3: compare and order integers =======================
const negs = (rnd: Rnd, k: number, hi: number) => re(() => { const l = Array.from({ length: k }, () => -int(rnd, 1, hi)); return new Set(l).size === k ? l : undefined; });
const lst = (l: number[]) => l.map(Z).join(", ");
const kTrue: Gen = (rnd, level) => {
  const [a, b] = negs(rnd, 2, 30).sort((x, y) => x - y), less = rnd() < 0.5, good = less ? `${Z(a)} < ${Z(b)}` : `${Z(b)} > ${Z(a)}`;
  return tq(level, form(rnd, "Which comparison is true?", `Compare ${Z(a)} and ${Z(b)}, and their signs. Which is true?`), good, shuffled(rnd, [[less ? `${Z(a)} > ${Z(b)}` : `${Z(b)} < ${Z(a)}`, `${Z(a)} is farther left on the number line.`], [`${Z(a)} > ${-b}`, "A negative number is always less than a positive one."], [`${-a} < ${Z(b)}`, "A positive number is always greater than a negative one."]] as TCand[]), `On the number line, ${Z(a)} is to the left of ${Z(b)}.`);
};
const kCold: Gen = (rnd, level) => {
  const low = rnd() < 0.5, l = low ? shuffled(rnd, [...negs(rnd, 2, 25), int(rnd, 1, 25), 0]) : negs(rnd, 4, 25), v = low ? Math.min(...l) : Math.max(...l);
  return zq(level, `The temperatures in four towns are ${lst(l)} degrees. Which is the ${low ? "lowest" : "highest"}?`.replace(/, ([^,]+) degrees/, ", and $1 degrees"), v, shuffled(rnd, l.filter((x) => x !== v)).map((x): ZC => [x, `${Z(x)} is ${low ? "greater" : "less"} than ${Z(v)}.`]), low ? `${Z(v)} is the farthest below 0.` : `All are below 0, and ${Z(v)} is the nearest to 0.`);
};
const kOrder: Gen = (rnd, level) => {
  const up = rnd() < 0.5, l = re(() => { const l = [...negs(rnd, 2, 20), int(rnd, 1, 20), pick(rnd, [0, int(rnd, 1, 20)])], a = l.map(Math.abs); const by = (x: number, y: number) => Math.abs(x) - Math.abs(y), n = l.filter((x) => x < 0), p = l.filter((x) => x >= 0); return new Set(a).size === 4 && Math.max(...l) > 0 && Math.max(...n.map(Math.abs)) > Math.min(...p) && lst([...l].sort(by)) !== lst([...n.sort(by), ...p.sort(by)]) ? l : undefined; });
  const s = [...l].sort((x, y) => x - y), g = up ? s : [...s].reverse(), abs = [...l].sort((x, y) => (Math.abs(x) - Math.abs(y)) * (up ? 1 : -1)), sw = up ? [s[1], s[0], s[2], s[3]] : [s[3], s[2], s[0], s[1]], mix = shuffled(rnd, l);
  return tq(level, `${form(rnd, "Order these integers", "Put these integers in order")} from ${up ? "least to greatest" : "greatest to least"}: ${lst(mix)}.`, lst(g), [[lst(sw), `${Z(s[0])} is less than ${Z(s[1])}: it is farther from 0.`], [lst(abs), "That looks only at the numbers without their signs."], [lst([...g].reverse()), `That is from ${up ? "greatest to least" : "least to greatest"}.`]], "Negative numbers come before 0 and positive numbers on the number line.");
};
const kWho: Gen = (rnd, level) => {
  const nm = shuffled(rnd, ["Mei", "Tao", "Ana", "Sam", "Lea", "Kai"]).slice(0, 4), i = int(rnd, 0, 2), l = i === 1 ? negs(rnd, 4, 40) : shuffled(rnd, [...negs(rnd, 3, 40), int(rnd, 1, 40)]), v = i === 1 ? Math.max(...l) : Math.min(...l), t = nm.map((n, j) => `${n} ${Z(l[j])}`).join(", ");
  const q = [`These are the game scores: ${t}. Who has the lowest score?`, `These are the game scores: ${t}. Who has the highest score?`, `A minus sign means a debt. In dollars: ${t}. Who owes the most?`][i];
  return tq(level, q, nm[l.indexOf(v)], shuffled(rnd, nm.filter((_, j) => l[j] !== v)).map((n): TCand => [n, `${n} has ${Z(l[nm.indexOf(n)])}.`]), i === 1 ? `${Z(v)} is the nearest to 0, so it is the greatest.` : `${Z(v)} is the least of the four numbers.`);
};
const kCount: Gen = (rnd, level) => {
  const a = -int(rnd, 3, 14), b = int(rnd, 2, 14), n = b - a - 1;
  return nq(level, form(rnd, `How many integers are greater than ${Z(a)} and less than ${b}?`, `How many integers lie between ${Z(a)} and ${b}, without these two?`), n, [[n - 1, "Count 0 too: it is an integer."], [n + 1, `Do not count both ${Z(a)} and ${b}.`], [n + 2, `${Z(a)} and ${b} do not count.`], [b - 1, "Count the negative integers too."]], `${-a - 1} negative integers, 0, and ${b - 1} positive ones: ${-a - 1} + 1 + ${b - 1} = ${n}.`);
};
const kClue: Gen = (rnd, level) => {
  const hi = -int(rnd, 3, 30), lo = hi - 3, ev = rnd() < 0.5, ok = (x: number) => (Math.abs(x) % 2 === 0) === ev, v = ok(hi - 1) ? hi - 1 : hi - 2, o = v === hi - 1 ? hi - 2 : hi - 1, e = ok(hi) ? hi : lo;
  return tq(level, form(rnd, `An integer is less than ${Z(hi)} and greater than ${Z(lo)}. It is ${ev ? "even" : "odd"}. Which integer is it?`, `Which ${ev ? "even" : "odd"} integer is greater than ${Z(lo)} and less than ${Z(hi)}?`), Z(v), [[Z(o), `It is between them, but not ${ev ? "even" : "odd"}.`], [Z(e), `${Z(e)} itself is not between them.`], [Z(-v), "That is greater than 0."]], `Only ${Z(hi - 1)} and ${Z(hi - 2)} are between them.`);
};
const kRule: Gen = (rnd, level) => {
  const a = who(rnd), [x, y] = negs(rnd, 2, 40).sort((p, r) => p - r);
  return tq(level, `${a} says: "${-x} is more than ${-y}, so ${Z(x)} is more than ${Z(y)}." What is right?`, `${Z(x)} is less than ${Z(y)}`, [[`${a} is right`, "With negative numbers the order turns around."], ["They are equal", "They are different places on the number line."], [`${Z(x)} is nearer to 0`, `${Z(x)} is ${-x} units from 0, and ${Z(y)} is ${-y}.`]], `${Z(x)} is farther to the left on the number line.`);
};

// ======================= 17.2.4: understanding integers =======================
const STAND: [string, number][] = [["# degrees below zero", -1], ["# degrees above zero", 1], ["a debt of # dollars", -1], ["a loss of # points", -1], ["a gain of # points", 1], ["# floors below the ground floor", -1], ["# steps back from the start", -1], ["# seconds before the start", -1]];
const nStand: Gen = (rnd, level) => {
  const [s, d] = pick(rnd, STAND), n = int(rnd, 2, 9), v = d * n;
  return tq(level, form(rnd, `Which integer stands for ${s.replace("#", String(n))}?`, `Which integer do you write for ${s.replace("#", String(n))}?`), Z(v), [[Z(-v), "That is the opposite situation."], ["0", "0 is where the count begins."], [`1/${n}`, "That is not an integer."]], d < 0 ? "Below, before, or less than 0 is negative." : "Above or more than 0 is positive.");
};
const nIs: Gen = (rnd, level) => {
  const k = int(rnd, 2, 40), w = int(rnd, 1, 9), f = raw(F(rnd, [3, 4, 5, 7, 8], 1)), dd = `${w}.${int(rnd, 1, 9)}`;
  if (rnd() < 0.5) return tq(level, form(rnd, "Which of these numbers is an integer?", "Integers have no fraction part. Which number is one?"), pick(rnd, [`−${k}`, "0"]), [[`−${dd}`, "It has a decimal part."], [f, "It is a fraction between 0 and 1."], [`${w} ${f}`, "It has a fraction part."]], "The integers are 0, the counting numbers, and their opposites.");
  return tq(level, form(rnd, "Which of these numbers is NOT an integer?", "Three of these numbers are integers. Which one is not?"), pick(rnd, [`−${dd}`, f, `${w} ${f}`]), shuffled(rnd, [[`−${k}`, "It is the opposite of a counting number."], ["0", "0 is an integer."], [`${k + 7}`, "Every counting number is an integer."]] as TCand[]), "An integer has no fraction or decimal part.");
};
const nMean: Gen = (rnd, level) => {
  const a = who(rnd), n = int(rnd, 2, 9), m = int(rnd, 5, 60);
  const [q, g, w] = pick(rnd, [
    [form(rnd, `The temperature is −${n} degrees. What does this mean?`, `A thermometer shows −${n} degrees. What does that tell?`), `${n} degrees below zero`, [[`${n} degrees above zero`, `That is +${n}.`], [`It fell ${n} degrees`, "The number tells the temperature, not a change."], ["Exactly zero degrees", "That is 0."]]],
    [form(rnd, `The account of ${a} shows −${m} dollars. What does this mean?`, `${a} looks at the bank account: −${m} dollars. What does that tell?`), `${a} owes ${m} dollars`, [[`${a} has ${m} dollars`, `That is +${m}.`], [`${a} has 0 dollars`, "That is 0."], [`${a} got ${m} dollars`, "Money that comes in is positive."]]],
    [form(rnd, `An elevator shows −${n}, and 0 is the ground floor. Where is it?`, `The ground floor is 0. An elevator stops at −${n}. Where is it?`), `${n} floors below the ground`, [[`${n} floors above the ground`, `That is +${n}.`], ["On the ground floor", "That is 0."], [`${n} floors below the top`, "The floors are counted from the ground floor."]]],
  ] as [string, string, TCand[]][]);
  return tq(level, q, g, w, "A negative number tells how far below 0 it is.");
};
const nChange: Gen = (rnd, level) => {
  const [a, d] = re(() => { const a = int(rnd, 2, 15) * sgn(rnd), d = -Math.sign(a) * int(rnd, 5, 28), b = a + d; return a * b < 0 && b !== -a ? [a, d] : undefined; }), k = Math.abs(d), b = a + d;
  const q = form(rnd, `The temperature is ${Z(a)} degrees. Then it ${d > 0 ? "rises" : "falls"} ${k} degrees. What is it now?`, `On a path the gate is 0. You stand at ${Z(a)} and walk ${k} steps ${d > 0 ? "forward" : "back"}. At which number are you now?`, `A game score is ${Z(a)}. Then the player ${d > 0 ? "wins" : "loses"} ${k} points. What is the score now?`);
  return zq(level, q, b, [[-b, "That is on the other side of 0."], [a - d, `That goes the wrong way: it ${d > 0 ? "gets greater" : "gets less"}.`], [d, "That leaves out the start."]], `${Math.abs(a)} of the ${k} bring it to 0, and ${Math.abs(b)} are left.`);
};
const nThree: Gen = (rnd, level) => {
  const [x, y, z] = re(() => { const x = -int(rnd, 3, 12), y = int(rnd, 2, 12), z = -int(rnd, 3, 12), s = x + y + z; return s < 0 && x + y !== 0 && s !== x ? [x, y, z] : undefined; }), a = who(rnd), s = x + y + z;
  return zq(level, form(rnd, `${a} starts a game with 0 points, loses ${-x}, wins ${y}, and then loses ${-z}. What is the final score?`, `An elevator starts at floor 0. It goes down ${-x} floors, up ${y}, and down ${-z}. At which floor is it?`), s, [[-s, "The sign is wrong: more goes down than up."], [x + y, "That leaves out the last step."], [x - y + z, `The ${y} goes up, not down.`]], `Down in all: ${-x} + ${-z} = ${-x - z}. Up: ${y}. So it is ${-s} below 0.`);
};
const nFar: Gen = (rnd, level) => {
  const l = re(() => { const l = [-int(rnd, 3, 40), -int(rnd, 3, 40), int(rnd, 3, 40), int(rnd, 3, 40)], a = l.map(Math.abs); return new Set(a).size === 4 ? l : undefined; }), far = rnd() < 0.5, f = far ? Math.max : Math.min, m = f(...l.map(Math.abs)), v = l.find((x) => Math.abs(x) === m)!;
  return zq(level, form(rnd, `Which of these integers is ${far ? "farthest from" : "nearest to"} 0?`, `Think of the number line. Which integer has the ${far ? "greatest" : "least"} distance from 0?`), v, shuffled(rnd, l.filter((x) => x !== v)).map((x): ZC => [x, `${Z(x)} is ${Math.abs(x)} units from 0.`]), `${Z(v)} is ${m} units from 0. The sign does not matter for the distance.`);
};
const nBoth: Gen = (rnd, level) => {
  const [c, d] = re(() => { const c = int(rnd, 1, 9) * sgn(rnd), d = int(rnd, 4, 15); return d > Math.abs(c) + 1 ? [c, d] : undefined; }), P = (a: number, b: number) => `${Z(a)} and ${Z(b)}`;
  return tq(level, form(rnd, `Which two integers are ${d} units from ${Z(c)}?`, `Two integers have a distance of ${d} from ${Z(c)} on the number line. Which are they?`), P(c - d, c + d), [[P(-d, d), `These are ${d} units from 0.`], [P(-c - d, d - c), `These are ${d} units from ${Z(-c)}.`], [P(c, c + d), `${Z(c)} itself is 0 units away.`]], `Go ${d} units to the left of ${Z(c)}, and ${d} units to the right.`);
};

// ======================= 17.3.1: points in four quadrants =======================
type Pt = [number, number];
const o4 = ([x, y]: Pt) => `(${Z(x)},${NB}${Z(y)})`;
const q4 = (pts: Pt[]): Partial<Question> => ({ pic: { kind: "quad4", x: 5, y: 3, pts: pts.map(([x, y], i): [number, number, string] => [x, y, L4[i]]) } });
const eq2 = (a: Pt, b: Pt) => a[0] === b[0] && a[1] === b[1];
const xy = (rnd: Rnd, neg = true): Pt => re(() => { const p: Pt = [int(rnd, 1, 5) * sgn(rnd, 0.6), int(rnd, 1, 3) * sgn(rnd, 0.6)]; return Math.abs(p[0]) !== Math.abs(p[1]) && (!neg || p[0] < 0 || p[1] < 0) ? p : undefined; });
const pq4 = (level: Level, q: string, a: Pt, cands: [Pt, string][], why: string, ex: Partial<Question> = {}) => tq(level, q, o4(a), [...cands, [[a[0] + 1, a[1]], "That is one space too far right."] as [Pt, string], [[a[0], a[1] + 1], "That is one space too far up."] as [Pt, string]].filter(([p]) => !eq2(p, a)).map(([p, t]): TCand => [o4(p), t]), why, ex);
const wayTo = ([x, y]: Pt) => `${cap(un(Math.abs(x)))} ${x < 0 ? "left" : "right"} and ${Math.abs(y)} ${y < 0 ? "down" : "up"} from (0,${NB}0).`;
const pName: Gen = (rnd, level) => {
  const p = xy(rnd), [x, y] = p;
  return pq4(level, form(rnd, "Which ordered pair names point A?", "What are the coordinates of point A?"), p, shuffled(rnd, [[[-x, y], `Point A is ${x < 0 ? "left" : "right"} of the y-axis.`], [[x, -y], `Point A is ${y < 0 ? "below" : "above"} the x-axis.`], [[y, x], "The numbers are switched: the first one goes left or right."]] as [Pt, string][]), wayTo(p), q4([p]));
};
const pFind: Gen = (rnd, level) => {
  const p = xy(rnd), all = shuffled(rnd, [p, [-p[0], p[1]], [p[0], -p[1]], [-p[0], -p[1]]] as Pt[]), k = all.indexOf(p);
  return tq(level, form(rnd, `Which point is at ${o4(p)}?`, `Which point has the coordinates ${o4(p)}?`), `Point ${L4[k]}`, all.map((r, i): TCand => [`Point ${L4[i]}`, `That point is at ${o4(r)}.`]).filter((_, i) => i !== k), wayTo(p), q4(all));
};
const QD = ["Quadrant I", "Quadrant II", "Quadrant III", "Quadrant IV"], qOf = ([x, y]: Pt) => (x > 0 ? (y > 0 ? 0 : 3) : y > 0 ? 1 : 2), QT = ["both numbers are positive", "the first is negative, the second positive", "both numbers are negative", "the first is positive, the second negative"];
const pQuad: Gen = (rnd, level) => {
  const p: Pt = [int(rnd, 2, 40) * sgn(rnd, 0.6), int(rnd, 2, 40) * sgn(rnd, 0.6)], k = qOf(p);
  return tq(level, form(rnd, `In which quadrant is the point ${o4(p)}?`, `You graph ${o4(p)}. In which quadrant does it lie?`), QD[k], shuffled(rnd, [0, 1, 2, 3].filter((i) => i !== k)).map((i): TCand => [QD[i], `In ${QD[i]}, ${QT[i]}.`]), `Go ${p[0] < 0 ? "left" : "right"}, then ${p[1] < 0 ? "down" : "up"}: ${QT[k]}.`);
};
const pRat: Gen = (rnd, level) => {
  const i = int(rnd, 0, 2), hx = i !== 1 ? 0.5 : 0, hy = i ? 0.5 : 0, sx = sgn(rnd, 0.7), sy = sgn(rnd, 0.6), x = sx * (int(rnd, 1, 4) + hx), y = sy * (int(rnd, 1, 2) + hy), p: Pt = [x, y];
  return pq4(level, form(rnd, "Point A lies between grid lines. Which ordered pair names it?", "Which ordered pair with a decimal names point A?"), p, [[[hx ? x + sx : x, hy ? y + sy : y], "It is half a space past a line, not one and a half."], ...shuffled(rnd, [[[-x, y], `Point A is ${x < 0 ? "left" : "right"} of the y-axis.`], [[x, -y], `Point A is ${y < 0 ? "below" : "above"} the x-axis.`], [[y, x], "The numbers are switched."]] as [Pt, string][])], wayTo(p), q4([p]));
};
const pFlip: Gen = (rnd, level) => {
  const p = xy(rnd, false), ax = rnd() < 0.5 ? "x" : "y", f = (a: string): Pt => (a === "x" ? [p[0], -p[1]] : [-p[0], p[1]]), a = f(ax);
  return pq4(level, form(rnd, `Point A is reflected over the ${ax}-axis, as in a mirror. Where is its image?`, `The ${ax}-axis is a mirror for point A. At which ordered pair is its image?`), a, [[f(ax === "x" ? "y" : "x"), `That is reflected over the ${ax === "x" ? "y" : "x"}-axis.`], [[-p[0], -p[1]], "Only one of the numbers changes its sign."], [p, "That is point A itself."]], `Over the ${ax}-axis, only the ${ax === "x" ? "second" : "first"} number changes its sign.`, q4([p]));
};
const pDist: Gen = (rnd, level) => {
  const half = rnd() < 0.6 ? 0.5 : 0, up = half ? false : rnd() < 0.3, M = up ? 3 : 5, [a, b] = re(() => { const a = -int(rnd, 1, M) + half, b = int(rnd, 1, M); return a < 0 && a + b !== 0 && b - a >= 4 ? [a, b] : undefined; }), c = int(rnd, 1, up ? 5 : 3) * sgn(rnd), d = b - a, pts: Pt[] = up ? [[c, a], [c, b]] : [[a, c], [b, c]];
  const q = form(rnd, "How many units is it from point A to point B?", "What is the distance from A to B, in units?"), why = `It is ${-a} from ${Z(a)} to 0 and ${b} from 0 to ${b}: ${-a} + ${b} = ${d}.`, w: Cand[] = [[Math.abs(a + b), "The points are on different sides of an axis: add the two distances."], [d + 1, "Count the spaces, not the lines."], [b, "That is only from the axis to one of the points."], [d - 1, "That is one space too few."], [-a, "That is only from the axis to one of the points."]];
  return half ? d3q(level, q, d * 1000, w.map(([v, t]): Cand => [v * 1000, t]), why, q4(pts)) : nq(level, q, d, w, why, 1, q4(pts));
};
const pRect: Gen = (rnd, level) => {
  const [x1, x2, y1, y2] = re(() => { const l = [-int(rnd, 1, 5), int(rnd, 1, 5), -int(rnd, 1, 3), int(rnd, 1, 3)]; return l[0] + l[1] && l[2] + l[3] && l[1] - l[0] >= 3 && l[3] - l[2] >= 3 ? l : undefined; });
  const all: Pt[] = [[x1, y1], [x2, y1], [x2, y2], [x1, y2]], k = int(rnd, 0, 3), a = all[k], o = [1, 2, 3].map((i) => all[(k + i) % 4]);
  return pq4(level, form(rnd, "Where is the fourth corner of the rectangle?", "Which ordered pair completes the rectangle?"), a, [[[-a[0], a[1]], "It must be in line with the other corners."], [[a[0], -a[1]], "It must be at the same height as another corner."], [[a[1], a[0]], "The numbers are switched."]], `It shares its first number with one corner, ${Z(a[0])}, and its second with another, ${Z(a[1])}.`, q4(o));
};

// ======================= 17.4.1: understanding exponents =======================
const pw = (b: number | string, k: number) => `${b}${sup(k)}`, rep = (b: number | string, k: number) => Array.from({ length: k }, () => b).join(` ${X} `);
const bk = (rnd: Rnd, bh = 12, kl = 3, kh = 6): [number, number] => re(() => { const b = int(rnd, 2, bh), k = int(rnd, kl, kh); return b !== k && b ** k !== k ** b ? [b, k] : undefined; });
const eLong: Gen = (rnd, level) => {
  const [b, k] = bk(rnd, 12, 3, 5);
  return tq(level, form(rnd, `Which is the same as ${pw(b, k)}?`, `How do you write ${pw(b, k)} without an exponent?`), rep(b, k), shuffled(rnd, [[`${b} ${X} ${k}`, `The exponent tells how many factors, not a factor.`], [rep(k, Math.min(b, 6)), "The base and the exponent are switched."], [Array(k).fill(b).join(" + "), "A power multiplies, it does not add."], [rep(b, k - 1), "One factor is missing."]] as TCand[]).filter(([o]) => o !== rep(k, Math.min(b, 6)) || k ** Math.min(b, 6) !== b ** k), `${b} is a factor ${k} times.`);
};
const eShort: Gen = (rnd, level) => {
  const [b, k] = bk(rnd, 12, 3, 6);
  return tq(level, form(rnd, `Write ${rep(b, k)} with an exponent.`, `Which power is ${rep(b, k)}?`), pw(b, k), shuffled(rnd, [[pw(k, b), "The base and the exponent are switched."], [pw(b, k - 1), "Count every factor, the first one too."], [`${b} ${X} ${k}`, `That is ${b} added ${k} times.`], [pw(b, k + 1), "That has one factor too many."]] as TCand[]), `The factor ${b} is there ${k} times.`);
};
const ePart: Gen = (rnd, level) => {
  const [b, k] = bk(rnd, 15, 3, 9);
  if (rnd() < 0.5) return tq(level, form(rnd, `What does the ${k} in ${pw(b, k)} tell you?`, `In ${pw(b, k)}, what is the small ${k} for?`), `Use ${b} as a factor ${k} times`, [[`Multiply ${b} by ${k}`, "It counts the factors; it is not a factor."], [`Use ${k} as a factor ${b} times`, "The big number is the factor."], [`Add ${b} to itself ${k} times`, "A power multiplies."]], `${k} is the exponent, and ${b} is the base.`);
  const base = rnd() < 0.5;
  return tq(level, form(rnd, `What is the ${base ? "base" : "exponent"} of ${pw(b, k)}?`, `Which number is the ${base ? "base" : "exponent"} in ${pw(b, k)}?`), `${base ? b : k}`, [[`${base ? k : b}`, `That is the ${base ? "exponent" : "base"}.`], [`${b * k}`, "The two numbers are not multiplied."], [`${b + k}`, "The two numbers are not added."]], base ? "The base is the factor that is repeated." : "The exponent is the small raised number: it counts the factors.");
};
const eMix: Gen = (rnd, level) => {
  const [a, b, i, j] = re(() => { const a = int(rnd, 2, 9), b = int(rnd, 2, 9), i = int(rnd, 2, 4), j = int(rnd, 2, 4); return a !== b && i !== j && ![[2, 4, 8], [3, 9]].some((g) => g.includes(a) && g.includes(b)) ? [a, b, i, j] : undefined; }), P2 = (x: string, y: string) => `${x} ${X} ${y}`;
  return tq(level, form(rnd, `Write with exponents: ${rep(a, i)} ${X} ${rep(b, j)}.`, `Which expression is ${rep(a, i)} ${X} ${rep(b, j)}?`), P2(pw(a, i), pw(b, j)), shuffled(rnd, [[P2(pw(a, j), pw(b, i)), "The exponents are switched."], [pw(a * b, i + j), "Different bases stay apart."], [P2(pw(a, i + j), String(b)), `${b} is a factor ${j} times.`], [P2(`${a} ${X} ${i}`, `${b} ${X} ${j}`), "The numbers of factors are exponents, not factors."]] as TCand[]), `${a} is a factor ${i} times, and ${b} is a factor ${j} times.`);
};
const eStory: Gen = (rnd, level) => {
  const k = int(rnd, 3, 4), b = re(() => { const b = int(rnd, 4, 12); return b !== k ? b : undefined; });
  const q = k === 3 ? form(rnd, `A store has ${b} shelves. Each shelf has ${b} boxes, and each box has ${b} pens. Which power is the number of pens?`, `${b} buses each carry ${b} teams, and each team has ${b} players. Which power is the number of players?`) : form(rnd, `A town has ${b} streets with ${b} houses each. Each house has ${b} rooms with ${b} lamps each. Which power is the number of lamps?`, `${b} trucks carry ${b} crates each. Each crate has ${b} boxes with ${b} cups each. Which power is the number of cups?`);
  return tq(level, q, pw(b, k), shuffled(rnd, [[pw(b, k - 1), "One of the steps is left out."], [pw(k, b), "The base and the exponent are switched."], [`${b} ${X} ${k}`, `${b} is multiplied by itself, not by ${k}.`], [pw(b, k + 1), "That is one factor too many."]] as TCand[]), `${rep(b, k)} = ${pw(b, k)}.`);
};
/** the same value, written in other ways */
const SAME: [number, number, string[]][] = [[2, 6, [pw(4, 3), pw(8, 2), `${pw(2, 3)} ${X} ${pw(2, 3)}`, `${pw(2, 5)} ${X} 2`]], [3, 4, [pw(9, 2), `${pw(3, 2)} ${X} ${pw(3, 2)}`, `${pw(3, 3)} ${X} 3`, `27 ${X} 3`]], [2, 5, [`${pw(2, 4)} ${X} 2`, `${pw(4, 2)} ${X} 2`, `${pw(2, 3)} ${X} ${pw(2, 2)}`, `8 ${X} 4`]], [5, 4, [pw(25, 2), `${pw(5, 3)} ${X} 5`, `${pw(5, 2)} ${X} ${pw(5, 2)}`]], [10, 4, [pw(100, 2), `${pw(10, 3)} ${X} 10`, `${pw(10, 2)} ${X} ${pw(10, 2)}`]], [4, 4, [pw(16, 2), `${pw(4, 3)} ${X} 4`, pw(2, 8), `${pw(4, 2)} ${X} ${pw(4, 2)}`]], [3, 6, [pw(9, 3), pw(27, 2), `${pw(3, 5)} ${X} 3`, `${pw(3, 3)} ${X} ${pw(3, 3)}`]], [6, 4, [pw(36, 2), `${pw(6, 3)} ${X} 6`, `${pw(6, 2)} ${X} ${pw(6, 2)}`]]];
const eNot: Gen = (rnd, level) => {
  const [b, k, l] = pick(rnd, SAME), bad = pick(rnd, [[`${b} ${X} ${k}`, `${b} ${X} ${k} is only ${b * k}.`], [`${pw(b, k - 1)} + ${b}`, `One more factor ${b} is multiplied, not added.`], [`${pw(b, k)} ${X} ${b}`, `That is ${pw(b, k + 1)}.`]]);
  return tq(level, form(rnd, `Which is NOT equal to ${pw(b, k)}?`, `Three of these are equal to ${pw(b, k)}. Which one is not?`), bad[0], shuffled(rnd, l).slice(0, 3).map((o): TCand => [o, `It has the same value as ${pw(b, k)}: ${cm(b ** k)}.`]), `${bad[1]}`);
};
const eMore: Gen = (rnd, level) => {
  const b = int(rnd, 3, 12), k = int(rnd, 3, 7), d = rnd() < 0.5;
  return tq(level, d ? form(rnd, `Which is the same as ${pw(b, k)} ${D} ${b}?`, `${pw(b, k)} is divided by ${b}. Which power is left?`) : form(rnd, `Which is the same as ${pw(b, k)} ${X} ${b}?`, `${pw(b, k)} is multiplied by ${b}. Which power is that?`), pw(b, d ? k - 1 : k + 1), [[pw(b, d ? k + 1 : k - 1), d ? "Dividing takes one factor away." : "Multiplying adds one factor."], d ? [pw(1, k), "Only one of the factors is divided."] : [pw(b * b, k), "Only one factor is added, the base stays."], [pw(b, k), "The number of factors changes."]], `${k} factors ${d ? "without one are" : "and one more are"} ${d ? k - 1 : k + 1} factors.`);
};

// ======================= 17.4.2: evaluate powers =======================
const pHow = (b: number, k: number) => `${pw(b, k)} = ${rep(b, k)} = ${cm(b ** k)}.`;
const pBad = (b: number, k: number): Cand[] => [[b * k, `That is ${b} ${X} ${k}.`], [k ** b, `That is ${pw(k, b)}.`], [b ** (k - 1), "One factor is missing."], [b ** (k + 1), "That has one factor too many."], [b + k, "That adds the two numbers."]];
const vPow: Gen = (rnd, level) => { const [b, k] = pick(rnd, [[3, 3], [4, 3], [5, 3], [6, 3], [2, 5], [2, 6], [2, 7], [3, 4], [7, 3], [3, 5], [4, 4], [10, 3], [10, 4]] as [number, number][]); return nq(level, form(rnd, `What is the value of ${pw(b, k)}?`, `Evaluate ${pw(b, k)}.`), b ** k, pBad(b, k), pHow(b, k), b); };
const vSq: Gen = (rnd, level) => { const b = int(rnd, 11, 25); return nq(level, form(rnd, `What is ${b} squared, or ${pw(b, 2)}?`, `Find the value of ${pw(b, 2)}.`), b * b, [[2 * b, `That is 2 ${X} ${b}.`], [(b + 1) ** 2, `That is ${pw(b + 1, 2)}.`], [(b - 1) ** 2, `That is ${pw(b - 1, 2)}.`], [b * b + b, `That is ${b} ${X} ${b + 1}.`], [b * b - b, `That is ${b} ${X} ${b - 1}.`]], `${b} ${X} ${b} = ${b * b}.`, b); };
const vFr: Gen = (rnd, level) => {
  const [a, n] = re(() => { const n = int(rnd, 3, 10), a = int(rnd, 1, n - 1); return gcd(a, n) === 1 ? [a, n] : undefined; }), k = n <= 5 ? int(rnd, 2, 3) : 2, f = `(${a}/${n})`;
  return vq(level, form(rnd, `What is the value of ${pw(f, k)}?`, `Evaluate ${pw(f, k)}.`), `${a ** k}/${n ** k}`, [[S([a, n ** k]), "The numerator is a factor every time too."], ...shuffled(rnd, [[S([a * k, n]), `That multiplies by ${k}.`], [S([a ** k, n]), "The denominator is a factor every time too."], [`${a}/${n * k}`, `Use the denominator as a factor ${k} times.`]] as TCand[]), [`${a ** k}/${n ** k + 1}`, "The denominator is one too great."], [`${a ** k + 1}/${n ** k}`, "The numerator is one too great."]], `${rep(`${a}/${n}`, k)} = ${a ** k}/${n ** k}.`);
};
const vDec: Gen = (rnd, level) => {
  const [t, k] = pick(rnd, [...[2, 3, 4, 5, 6, 7, 8, 9, 11, 12, 15].map((t): [number, number] => [t, 2]), [2, 3], [3, 3], [4, 3], [5, 3]]), v = t ** k * 10 ** (3 - k), b = D3(t * 100);
  return d3q(level, form(rnd, `What is the value of ${pw(`(${b})`, k)}?`, `Evaluate ${pw(`(${b})`, k)}.`), v, [[v * 10, "The product needs one more decimal place."], [t * 100 * k, `That is ${b} ${X} ${k}.`], [v / 10, "That has one decimal place too many."], [v * 100, "The decimal places of every factor count."], [t * 100, "That is only the base."]], `${rep(b, k)} = ${D3(v)}.`);
};
const vOps: Gen = (rnd, level) => {
  const [b, k] = pick(rnd, [[2, 3], [2, 4], [2, 5], [3, 3], [4, 2], [5, 2], [6, 2], [3, 2], [7, 2], [4, 3]] as [number, number][]), i = int(rnd, 0, 2), a = int(rnd, 2, 9), v = b ** k;
  if (i === 0) return nq(level, form(rnd, `What is the value of ${a} ${X} ${pw(b, k)}?`, `Evaluate ${a} ${X} ${pw(b, k)}.`), a * v, [[(a * b) ** k, `The exponent belongs only to the ${b}.`], [a * b * k, `${pw(b, k)} is not ${b} ${X} ${k}.`], [a + v, "That adds instead of multiplying."], [v, `Now multiply by ${a}.`]], `First the power: ${pw(b, k)} = ${v}. Then ${a} ${X} ${v} = ${a * v}.`, a);
  if (i === 1) return nq(level, form(rnd, `What is the value of ${a} + ${pw(b, k)}?`, `Evaluate ${a} + ${pw(b, k)}.`), a + v, [[(a + b) ** k, "Work out the power before you add."], [a + b * k, `${pw(b, k)} is not ${b} ${X} ${k}.`], [a * v, "That multiplies instead of adding."], [v, `Now add ${a}.`]], `First the power: ${pw(b, k)} = ${v}. Then ${a} + ${v} = ${a + v}.`);
  const c = int(rnd, 9, 12), e2 = int(rnd, 2, 7), d = c * c - e2 * e2;
  return nq(level, form(rnd, `What is the value of ${pw(c, 2)} − ${pw(e2, 2)}?`, `Evaluate ${pw(c, 2)} − ${pw(e2, 2)}.`), d, [[(c - e2) ** 2, "Work out both powers before you subtract."], [2 * c - 2 * e2, "A square is not 2 times the number."], [c * c + e2 * e2, "That adds the two squares."], [c * c, `Now subtract ${e2 * e2}.`]], `${c * c} − ${e2 * e2} = ${d}.`);
};
const POWS: [number, number][] = [[2, 3], [2, 4], [2, 5], [2, 6], [2, 7], [3, 2], [3, 3], [3, 4], [4, 3], [5, 2], [5, 3], [6, 2], [7, 2], [8, 2], [9, 2], [10, 2], [11, 2], [12, 2]];
const vMax: Gen = (rnd, level) => {
  const l = re(() => { const l = shuffled(rnd, POWS).slice(0, 4), v = l.map(([b, k]) => b ** k); return new Set(v).size === 4 && new Set(l.map((x) => x[1])).size > 1 ? l : undefined; }), max = rnd() < 0.5, val = ([b, k]: [number, number]) => b ** k, t = (max ? Math.max : Math.min)(...l.map(val)), a = l.find((x) => val(x) === t)!;
  return tq(level, form(rnd, `Which power has the ${max ? "greatest" : "least"} value?`, `Work out each power. Which one is the ${max ? "greatest" : "least"}?`), pw(...a), l.filter((x) => x !== a).map((x): TCand => [pw(...x), `${pw(...x)} = ${val(x)}.`]), `${pw(...a)} = ${t}, the ${max ? "greatest" : "least"} of the four.`);
};
const vGrow: Gen = (rnd, level) => {
  const [b, h] = pick(rnd, [[2, 4], [2, 5], [2, 6], [3, 3], [3, 4], [4, 3]] as [number, number][]), a = int(rnd, 3, 9), w = ["", "", "doubles", "triples", "gets 4 times as large"][b], n = who(rnd), v = a * b ** h;
  return nq(level, form(rnd, `There are ${a} cells in a dish. Their number ${w} every hour. How many cells are there after ${h} hours?`, `${n} posts a video. ${a} people see it on the first day, and every day after that the number ${w}. How many people see it ${h} days later?`), v, [[a * b * h, `It grows from the new number each time, not by the same amount.`], [b ** h, `Start with ${a}, not with 1.`], [v / b, "That is one step too few."], [v * b, "That is one step too many."], [a * b, "That is after 1 step only."]], `${a} ${X} ${pw(b, h)} = ${a} ${X} ${b ** h} = ${v}.`, a);
};
const vDiff: Gen = (rnd, level) => {
  const [b, k] = pick(rnd, [[2, 6], [2, 7], [2, 8], [3, 4], [3, 5], [2, 9], [4, 5]] as [number, number][]), d = b ** k - k ** b;
  return nq(level, form(rnd, `How much greater is ${pw(b, k)} than ${pw(k, b)}?`, `What is the difference between ${pw(b, k)} and ${pw(k, b)}?`), d, [[b ** k, `That is ${pw(b, k)}; now subtract ${pw(k, b)}.`], [k ** b, `That is ${pw(k, b)}.`], [b ** k + k ** b, "That adds the two powers."], [b ** (k - 1), `That is ${pw(b, k - 1)}: count the factors again.`]], `${pw(b, k)} = ${cm(b ** k)} and ${pw(k, b)} = ${k ** b}: ${cm(b ** k)} − ${k ** b} = ${d}.`);
};

// ======================= 17.4.3: missing exponent or base =======================
const EX: [number, number][] = [[2, 3], [2, 4], [2, 5], [2, 6], [2, 7], [3, 3], [3, 4], [3, 5], [4, 3], [4, 4], [5, 3], [5, 4], [6, 3], [10, 5], [10, 6], [7, 3]];
const xExp: Gen = (rnd, level) => { const [b, k] = pick(rnd, EX), v = b ** k; return iq(level, form(rnd, `${b}ⁿ = ${cm(v)}. Which number is n?`, `Which exponent makes ${b}ⁿ equal to ${cm(v)}?`), k, [[v / b, `That is ${cm(v)} ${D} ${b}.`]], `${rep(b, k)} = ${cm(v)}.`); };
const xBase: Gen = (rnd, level) => {
  const [b, k] = pick(rnd, [[3, 3], [4, 3], [5, 3], [6, 3], [7, 3], [8, 3], [9, 3], [10, 3], [2, 5], [3, 4], [5, 4], [11, 2], [12, 2], [13, 2], [14, 2], [15, 2]] as [number, number][]), v = b ** k;
  return iq(level, form(rnd, `${pw("n", k)} = ${cm(v)}. Which number is n?`, `Which base makes ${pw("n", k)} equal to ${cm(v)}?`), b, [[v / k, `That is ${cm(v)} ${D} ${k}.`], [k, "That is the exponent."]], `${rep(b, k)} = ${cm(v)}.`);
};
const xFr: Gen = (rnd, level) => {
  if (rnd() < 0.5) { const [b, k] = pick(rnd, [[2, 3], [2, 4], [2, 5], [2, 6], [3, 3], [3, 4], [5, 3], [10, 3], [10, 4], [4, 3]] as [number, number][]), v = cm(b ** k); return iq(level, form(rnd, `(1/${b})ⁿ = 1/${v}. Which number is n?`, `Which exponent makes (1/${b})ⁿ equal to 1/${v}?`), k, [[b, "That is the denominator of the base."]], `${rep(b, k)} = ${v}, so 1/${b} is a factor ${k} times.`); }
  const [a, n] = re(() => { const n = int(rnd, 3, 12), a = int(rnd, 2, n - 1); return gcd(a, n) === 1 ? [a, n] : undefined; });
  return ans(level, form(rnd, `${pw("n", 2)} = ${a * a}/${n * n}. Which number is n?`, `Which fraction times itself is ${a * a}/${n * n}?`), [a, n], [[[a * a, 2 * n * n], `That is half of ${a * a}/${n * n}.`], [[a * a, n], `The numerator must be ${a}.`], [[a, n * n], `The denominator must be ${n}.`]] as RC[], `${a} ${X} ${a} = ${a * a} and ${n} ${X} ${n} = ${n * n}.`);
};
const xTimes: Gen = (rnd, level) => {
  const [b, k] = pick(rnd, [[2, 3], [2, 4], [2, 5], [3, 3], [3, 4], [5, 2], [5, 3], [4, 3], [10, 3], [10, 4]] as [number, number][]), a = re(() => { const a = int(rnd, 2, 9); return a !== b ? a : undefined; }), v = b ** k;
  return iq(level, form(rnd, `${a} ${X} ${b}ⁿ = ${cm(a * v)}. Which number is n?`, `Which exponent makes ${a} ${X} ${b}ⁿ equal to ${cm(a * v)}?`), k, [[v, `That is the power, ${b}ⁿ, not the exponent.`], [v / b, `That is ${cm(v)} ${D} ${b}.`]], `${cm(a * v)} ${D} ${a} = ${cm(v)}, and ${cm(v)} = ${pw(b, k)}.`);
};
const TWIN: [number, number, number, number][] = [[4, 3, 2, 6], [9, 2, 3, 4], [8, 2, 2, 6], [4, 2, 2, 4], [27, 2, 3, 6], [16, 2, 2, 8], [25, 2, 5, 4], [9, 3, 3, 6], [100, 2, 10, 4], [100, 3, 10, 6], [16, 2, 4, 4], [8, 3, 2, 9], [4, 4, 2, 8], [36, 2, 6, 4], [49, 2, 7, 4]];
const xTwin: Gen = (rnd, level) => {
  const [a, i, b, k] = pick(rnd, TWIN), m = k / i;
  return iq(level, form(rnd, `${pw(a, i)} = ${b}ⁿ. Which number is n?`, `Which exponent makes ${b}ⁿ equal to ${pw(a, i)}?`), k, [[i, `The base is ${b} now, not ${a}, so the exponent changes.`], [m, `That is for one factor: ${a} = ${pw(b, m)}.`], [m + i, "The numbers of factors are multiplied here."]], `${a} = ${pw(b, m)}, and there are ${i} of them: ${i} ${X} ${m} = ${k} factors.`);
};
const xStory: Gen = (rnd, level) => {
  if (rnd() < 0.5) { const e = int(rnd, 4, 12), v = e ** 3; return iq(level, form(rnd, `A big cube is built from ${cm(v)} unit cubes. How many unit cubes long is one edge?`, `A box in the shape of a cube holds exactly ${cm(v)} sugar cubes. How many sugar cubes fit along one edge?`), e, [[e * e, "That is one layer of the cube."], [v / 3, `That is ${cm(v)} ${D} 3.`]], `${rep(e, 3)} = ${cm(v)}.`); }
  const [b, k] = pick(rnd, [[2, 5], [2, 6], [2, 7], [2, 8], [3, 4], [3, 5], [3, 6], [4, 4], [4, 5], [5, 4]] as [number, number][]), v = cm(b ** k), n = who(rnd);
  return iq(level, form(rnd, `${n} tells ${b} friends a joke. Each of them tells ${b} new friends, and so on. In which round do ${v} new people hear it?`, `Each page of ${n}'s web site links to ${b} new pages, starting from one home page. After how many clicks can you reach ${v} pages?`), k, [[b, `That is the number of new ones each time.`], [b * k, "Multiply the bases, not the base and the exponent."]], `${pw(b, k)} = ${v}, so it takes ${k} steps.`);
};

// ======================= 17.5.1: does x satisfy an equation? =======================
type Eq = { t: string; f: (x: number) => number; h: (x: number) => string };
const eAdd = (a: number): Eq => ({ t: `x + ${a}`, f: (x) => x + a, h: (x) => `${x} + ${a}` });
const eSub = (a: number): Eq => ({ t: `x − ${a}`, f: (x) => x - a, h: (x) => `${x} − ${a}` });
const eMul = (a: number): Eq => ({ t: `${a}x`, f: (x) => a * x, h: (x) => `${a} ${X} ${x}` });
const eLin = (a: number, b: number): Eq => ({ t: `${a}x ${b < 0 ? "−" : "+"} ${Math.abs(b)}`, f: (x) => a * x + b, h: (x) => `${a} ${X} ${x} ${b < 0 ? "−" : "+"} ${Math.abs(b)}` });
const oneStep = (rnd: Rnd, x: number) => pick(rnd, [() => eAdd(int(rnd, 6, 60)), () => eSub(int(rnd, 1, x - 1)), () => eMul(int(rnd, 3, 12))])();
const ask5 = (rnd: Rnd, x: string, e: string) => form(rnd, `Does x = ${x} satisfy ${e}?`, `Is x = ${x} a solution of ${e}?`);
/** yes or no, with the value of the left side: L is its value, r the right side, `bad` wrong values of the left side */
const yes = (n: string) => `Yes, both sides are ${n}`, no = (n: string) => `No, the left side is ${n}`;
const yn = (level: Level, q: string, L: string, r: string, bad: TCand[], why: string) => {
  const b = bad.filter(([v], i) => v !== L && v !== r && bad.findIndex(([w]) => w === v) === i), ok = L === r;
  return tq(level, q, ok ? yes(r) : no(L), ok ? [[no(b[0][0]), b[0][1]], [no(b[1][0]), b[1][1]], [yes(b[0][0]), `The right side is ${r}.`]] : [[yes(r), "Work out the left side again."], [no(b[0][0]), b[0][1]], [yes(L), `The right side is ${r}.`]], why);
};
const sOne: Gen = (rnd, level) => {
  const x = int(rnd, 5, 20), e = oneStep(rnd, x), L = e.f(x), r = rnd() < 0.5 ? L : re(() => { const v = L + pick(rnd, [-10, -2, -1, 1, 2, 10]); return v > 0 ? v : undefined; }), mul = !e.t.includes(" ");
  const a = Number(/\d+/.exec(e.t)![0]);
  return yn(level, ask5(rnd, `${x}`, `${e.t} = ${r}`), `${L}`, `${r}`, [mul ? [cm(Number(`${a}${x}`)), `${a}x means ${a} ${X} x.`] : e.t.includes("+") ? [`${Math.abs(x - a) || 1}`, "The sign is +, so add."] : [`${x + a}`, "The sign is −, so subtract."], [mul ? `${a + x}` : `${L + 20}`, mul ? `${a}x means ${a} ${X} x, not ${a} + x.` : "That is 20 too much."], [`${L + 5}`, "That is 5 too much."], [`${L + 6}`, "That is 6 too much."]], `${e.h(x)} = ${L}.`);
};
const sWhich: Gen = (rnd, level) => {
  const x = int(rnd, 5, 15), [g, ...w] = re(() => { const l = [0, 1, 2, 3].map(() => oneStep(rnd, x)); return new Set(l.map((e) => e.t)).size === 4 ? l : undefined; });
  return tq(level, form(rnd, `Which equation has the solution x = ${x}?`, `x = ${x} satisfies one of these equations. Which one?`), `${g.t} = ${g.f(x)}`, w.map((e): TCand => { const L = e.f(x), r = Math.max(1, L + pick(rnd, [-4, -3, 2, 3, 5, 10])), rr = r === L ? L + 2 : r; return [`${e.t} = ${rr}`, `${e.h(x)} = ${L}, not ${rr}.`]; }), `${g.h(x)} = ${g.f(x)}.`);
};
const lin = (rnd: Rnd, x: number) => re(() => { const a = int(rnd, 2, 9), b = int(rnd, 3, 30) * sgn(rnd, 0.4); return a * x + b > 0 ? { a, b, e: eLin(a, b) } : undefined; });
const sTwo: Gen = (rnd, level) => {
  const x = int(rnd, 3, 12), { a, b, e } = lin(rnd, x), L = e.f(x), r = rnd() < 0.5 ? L : L + pick(rnd, [-a, a, 1, 2, 10]), rr = r > 0 ? r : L + 1;
  const bad: TCand[] = [[`${a * x - b}`, `The sign before ${Math.abs(b)} is ${b < 0 ? "−, so subtract" : "+, so add"}.`], [`${Number(`${a}${x}`) + b}`, `${a}x means ${a} ${X} ${x}, not ${a}${x}.`], [`${a + x + Math.abs(b)}`, `${a}x means ${a} ${X} x, not ${a} + x.`], [`${a * x}`, `Do not forget the ${Math.abs(b)}.`], [`${L + a}`, `That is for x = ${x + 1}.`], [`${L + 2 * a}`, `That is for x = ${x + 2}.`]];
  return yn(level, ask5(rnd, `${x}`, `${e.t} = ${rr}`), `${L}`, `${rr}`, bad.filter(([v]) => Number(v) > 0), `${e.h(x)} = ${L}.`);
};
const sNot: Gen = (rnd, level) => {
  const x = int(rnd, 4, 12), l = re(() => { const l = [lin(rnd, x).e, oneStep(rnd, x), lin(rnd, x).e, oneStep(rnd, x)]; return new Set(l.map((e) => e.t)).size === 4 ? l : undefined; }), [g, ...w] = shuffled(rnd, l), L = g.f(x), r = L + pick(rnd, [1, 2, 3, 10]);
  return tq(level, form(rnd, `Which equation is NOT true for x = ${x}?`, `x = ${x} satisfies three of these equations. Which one does it NOT satisfy?`), `${g.t} = ${r}`, w.map((e): TCand => [`${e.t} = ${e.f(x)}`, `${e.h(x)} = ${e.f(x)}, so it is true.`]), `${g.h(x)} = ${L}, not ${r}.`);
};
const sBoth: Gen = (rnd, level) => {
  const x = int(rnd, 3, 12), a = int(rnd, 4, 9), c = int(rnd, 2, a - 2), ok = rnd() < 0.5, d = (a - c) * x + (ok ? 0 : pick(rnd, [-2, -1, 1, 2, 3])), L = a * x, R2 = c * x + d, nn = (p: number, q: number) => `No, ${p} is not equal to ${q}`;
  return tq(level, ask5(rnd, `${x}`, `${a}x = ${c}x + ${d}`), ok ? yes(`${L}`) : nn(L, R2), (ok ? [[nn(L, c * x), `On the right, add ${d} too.`], [nn(a + x, c + x + d), `${a}x means ${a} ${X} x, not ${a} + x.`], [yes(`${c * x}`), `The right side is ${c}x + ${d}, not only ${c}x.`]] : [[yes(`${L}`), "Work out the right side again."], [nn(L, c * x), `On the right, add ${d} too.`], [yes(`${R2}`), "Work out the left side again."]]) as TCand[], `Left: ${a} ${X} ${x} = ${L}. Right: ${c} ${X} ${x} + ${d} = ${R2}.`);
};
const sErr: Gen = (rnd, level) => {
  const a = int(rnd, 2, 9), x = re(() => { const x = int(rnd, 2, 9); return x !== a ? x : undefined; }), b = int(rnd, 3, 20), n = who(rnd), r = Number(`${a}${x}`) + b;
  return tq(level, `${n} says that x = ${x} satisfies ${a}x + ${b} = ${r}. What is the mistake?`, `${a}x is ${a} ${X} ${x}, not ${a}${x}`, [[`${a}x is ${a} + ${x}, not ${a}${x}`, "A number beside x is multiplied."], [`${b} must be subtracted`, "The sign is +, so adding is right."], [`${b} must be left out`, `The left side is ${a}x + ${b}.`]], `${a} ${X} ${x} + ${b} = ${a * x + b}, but ${a}${x} + ${b} = ${r}.`);
};
const sDec: Gen = (rnd, level) => {
  const x = re(() => { const x = int(rnd, 11, 79); return x % 10 ? x : undefined; }), a = int(rnd, 2, 6), b = int(rnd, 11, 69), T = (n: number) => D3(n * 100), L = a * x + b, r = rnd() < 0.5 ? L : L + pick(rnd, [-10, -5, 5, 10, 1]);
  return yn(level, ask5(rnd, T(x), `${a}x + ${T(b)} = ${T(r)}`), T(L), T(r), [[T(a * x), `Do not forget to add ${T(b)}.`], [T(a * (x + b)), `Only x is multiplied by ${a}.`], [T(x + b), `Multiply x by ${a} first.`]], `${a} ${X} ${T(x)} + ${T(b)} = ${T(L)}.`);
};

// ======================= 17.5.2: which x satisfies an equation? =======================
const wAsk = (rnd: Rnd, e: string) => form(rnd, `Which value of x satisfies ${e}?`, `Which x makes ${e} true?`, `Which number is the solution of ${e}?`);
const wAdd: Gen = (rnd, level) => {
  const x = int(rnd, 21, 180), a = int(rnd, 15, 95), b = x + a;
  return nq(level, wAsk(rnd, rnd() < 0.5 ? `x + ${a} = ${b}` : `${a} + x = ${b}`), x, shuffled(rnd, [[b + a, `Subtract ${a}, do not add it.`], [x + 10, `${x + 10} + ${a} = ${b + 10}.`], [x - 10, `${x - 10} + ${a} = ${b - 10}.`], [b, `${b} is the sum, not x.`]] as Cand[]), `${x} + ${a} = ${b}.`);
};
const wMul: Gen = (rnd, level) => {
  const a = int(rnd, 3, 12), x = int(rnd, 6, 25);
  if (rnd() < 0.5) return nq(level, wAsk(rnd, `${a}x = ${a * x}`), x, shuffled(rnd, [[a * x - a, `${a}x means ${a} ${X} x, so divide.`], [x + 1, `${a} ${X} ${x + 1} = ${a * (x + 1)}.`], [x - 1, `${a} ${X} ${x - 1} = ${a * (x - 1)}.`], [a * x + a, `${a}x means ${a} ${X} x, so divide.`]] as Cand[]), `${a} ${X} ${x} = ${a * x}.`);
  return nq(level, wAsk(rnd, `x ${D} ${a} = ${x}`), a * x, shuffled(rnd, [[x + a, `Multiply ${x} by ${a}, do not add.`], [a * x + a, `${a * x + a} ${D} ${a} = ${x + 1}.`], [a * x - a, `${a * x - a} ${D} ${a} = ${x - 1}.`], [x, `${x} is the quotient, not x.`]] as Cand[]), `${a * x} ${D} ${a} = ${x}.`);
};
const wDec: Gen = (rnd, level) => {
  const T = (n: number) => D3(n * 10), plus = rnd() < 0.5, x = re(() => { const x = int(rnd, 205, 980); return x % 10 ? x : undefined; }), a = re(() => { const a = int(rnd, 11, 90) * 10; return a !== x && (plus || a < x) && (x - a) % 10 ? a : undefined; }), b = plus ? x + a : x - a;
  return vq(level, wAsk(rnd, plus ? `x + ${T(a)} = ${T(b)}` : `x − ${T(a)} = ${T(b)}`), T(x), shuffled(rnd, [[T(plus ? b + a : Math.abs(b - a)), plus ? `Subtract ${T(a)}, do not add it.` : `Add ${T(a)}, do not subtract it.`], [T(x + 100), "That is 1 too much."], [T(x + 10), "That is 0.1 too much."], [T(x - 100), "That is 1 too little."], [T(x - 10), "That is 0.1 too little."]] as TCand[]), plus ? `${T(x)} + ${T(a)} = ${T(b)}.` : `${T(x)} − ${T(a)} = ${T(b)}.`);
};
const wFr: Gen = (rnd, level) => {
  if (rnd() < 0.5) { const [b, a] = cop(rnd, 5, 12); return ans(level, wAsk(rnd, `${a}x = ${b}`), [b, a], [[[a, b], `That is ${a} ${D} ${b}.`], [[a - b, 1], `That subtracts; divide ${b} by ${a}.`], [[1, a], `${a} ${X} 1/${a} = 1.`], [[a * b, 1], `That multiplies; divide ${b} by ${a}.`]] as RC[], `${a} ${X} ${b}/${a} = ${b}.`); }
  const [n, a, x] = re(() => { const n = int(rnd, 5, 12), a = int(rnd, 1, n - 2), x = int(rnd, 1, n - 2); return a !== x && a + x < n && gcd(x, n) === 1 && gcd(a, n) === 1 ? [n, a, x] : undefined; });
  return ans(level, wAsk(rnd, `x + ${a}/${n} = ${a + x}/${n}`), [x, n], [[[2 * a + x, n], `Subtract ${a}/${n}, do not add it.`], [[a + x, n], "That is the sum, not x."], [[x, 2 * n], "The parts stay the same size."]] as RC[], `${x}/${n} + ${a}/${n} = ${a + x}/${n}.`);
};
const wTwo: Gen = (rnd, level) => {
  const x = int(rnd, 5, 25), a = int(rnd, 3, 9), b = int(rnd, 2, 40) * sgn(rnd, 0.4), c = a * x + b, s = b < 0 ? "−" : "+", k = Math.abs(b);
  return c < 1 ? wTwo(rnd, level) : nq(level, wAsk(rnd, `${a}x ${s} ${k} = ${c}`), x, [[(c - b) - a, `That subtracts ${a}; divide by ${a}.`], [(c + b) / a, `The ${k} goes back the other way.`], ...shuffled(rnd, [[x + 1, `${a} ${X} ${x + 1} ${s} ${k} = ${c + a}.`], ...(c > a ? [[x - 1, `${a} ${X} ${x - 1} ${s} ${k} = ${c - a}.`] as Cand] : []), [x + 2, `${a} ${X} ${x + 2} ${s} ${k} = ${c + 2 * a}.`]] as Cand[])], `${a} ${X} ${x} ${s} ${k} = ${a * x} ${s} ${k} = ${c}.`);
};
const wBoth: Gen = (rnd, level) => {
  const a = int(rnd, 4, 9), c = int(rnd, 2, a - 2), x = int(rnd, 4, 15), d = (a - c) * x, t = (v: number): Cand => [v, `Left: ${a * v}. Right: ${c * v + d}.`];
  return nq(level, wAsk(rnd, `${a}x = ${c}x + ${d}`), x, [...shuffled(rnd, [t(x + 1), t(x - 1), t(x + 2)]), t(x - 2)], `Left: ${a} ${X} ${x} = ${a * x}. Right: ${c * x} + ${d} = ${a * x}.`);
};
const wStory: Gen = (rnd, level) => {
  const x = int(rnd, 6, 25), a = int(rnd, 3, 8), b = int(rnd, 4, 30), n = who(rnd), more = rnd() < 0.5, c = more ? a * x + b : a * x - Math.min(b, 2 * x), k = more ? b : Math.min(b, 2 * x);
  return nq(level, more ? form(rnd, `${n} packs ${a} boxes with x books each, and ${k} books are left over. There are ${c} books: ${a}x + ${k} = ${c}. Which x fits?`, `A bike costs $${c}. ${n} pays $${k} now and x dollars in each of ${a} months: ${a}x + ${k} = ${c}. Which x fits?`) : form(rnd, `${n} buys ${a} packs of x cards and gives ${k} cards away. ${c} cards are left: ${a}x − ${k} = ${c}. Which x fits?`, `${a} tickets cost x dollars each. With a coupon for $${k}, ${n} pays $${c}: ${a}x − ${k} = ${c}. Which x fits?`), x,
    [[c - (more ? k : -k) - a, `That subtracts ${a}; divide by ${a}.`], ...shuffled(rnd, [[x + 1, `${a} ${X} ${x + 1} is ${a * x + a}, which is too much.`], [x - 1, `${a} ${X} ${x - 1} is ${a * x - a}, which is too little.`], [x + 3, `${a} ${X} ${x + 3} is ${a * x + 3 * a}, which is too much.`]] as Cand[])], `${a} ${X} ${x} = ${a * x}, and ${a * x} ${more ? "+" : "−"} ${k} = ${c}.`);
};

// ======================= 17.9.1: percents, fractions, decimals =======================
const pc = (n: number) => `${n}%`, dc = (p: number) => D3(p * 10), sf = (p: number) => S([p, 100]);
const FD = [4, 5, 10, 20, 25, 50];
const cGrid: Gen = (rnd, level) => {
  const p = re(() => { const p = int(rnd, 6, 94); return p !== 50 && p % 10 ? p : undefined; }), ex: Partial<Question> = { pic: { kind: "dgrid", n: 100, ks: [p] } };
  return tq(level, form(rnd, "What percent of the 100 squares are blue?", "There are 100 squares. What percent are blue?"), pc(p), [[pc(100 - p), "That is the white part."], ...shuffled(rnd, [[`0.${String(p).padStart(2, "0")}%`, `0.${String(p).padStart(2, "0")} is the decimal; without the point it is the percent.`], [pc(p + 10), "Count the full columns again: each is 10%."], [pc(p > 16 ? p - 10 : p + 5), "Count the full columns again: each is 10%."]] as TCand[])], `${p} of 100 squares are blue, and percent means out of 100.`, ex);
};
const cPctDec: Gen = (rnd, level) => {
  const p = re(() => { const p = rnd() < 0.4 ? int(rnd, 2, 9) : int(rnd, 11, 98); return p; });
  if (rnd() < 0.5) return vq(level, form(rnd, `Write ${p}% as a decimal.`, `Which decimal is equal to ${p}%?`), dc(p), shuffled(rnd, [[D3(p * 100), "Divide by 100, not by 10."], [D3(p), "Divide by 100, not by 1,000."], [`${p}`, "Percent means out of 100."]] as TCand[]), `${p}% = ${p}/100 = ${dc(p)}.`);
  return tq(level, form(rnd, `Write ${dc(p)} as a percent.`, `Which percent is equal to ${dc(p)}?`), pc(p), shuffled(rnd, [[`${D3(p * 100)}%`, "Multiply by 100, not by 10."], [`${dc(p)}%`, "Multiply by 100; do not only write the sign."], [pc(p * 10), "Multiply by 100, not by 1,000."]] as TCand[]), `${dc(p)} = ${p}/100 = ${p}%.`);
};
const cFrPct: Gen = (rnd, level) => {
  const [k, n] = F(rnd, FD, 1), p = (k * 100) / n;
  return tq(level, form(rnd, `Write ${k}/${n} as a percent.`, `Which percent is equal to ${k}/${n}?`), pc(p), [...shuffled(rnd, [[pc(k), `That is ${k}/100, not ${k}/${n}.`], [pc(100 - p), "That is the rest up to 1 whole."], [pc(100 / n), `That is only 1/${n}.`], [pc(k * n), "That multiplies the numerator and the denominator."]] as TCand[]).filter(([o]) => o !== pc(p) && o.length < 5), [pc(p + 10), "That is 10% too much."], [pc(p + 5), "That is 5% too much."], [pc(p + 1), "That is 1% too much."]], `Multiply both numbers by ${100 / n}: ${k}/${n} = ${p}/100.`);
};
const cPctFr: Gen = (rnd, level) => {
  const p = re(() => { const p = int(rnd, 2, 24) * pick(rnd, [4, 5]); return p < 100 && p !== 50 && gcd(p, 100) > 3 ? p : undefined; }), g = gcd(p, 100);
  return ans(level, form(rnd, `Write ${p}% as a fraction.`, `Which fraction is equal to ${p}%?`) + SF(rnd), [p, 100], shuffled(rnd, [[[p, 1000], "Percent means out of 100, not out of 1,000."], [[1, p], `${p} is the number of hundredths.`], [[100 - p, 100], "That is the rest up to 100%."], [[p / g, 10 * Math.ceil(100 / g / 10) + 10], "Divide both numbers by the same number."]] as RC[]).filter(([[a, b]]) => gcd(a, b) > 0), `${p}% = ${p}/100. Divide both numbers by ${g}.`);
};
const cBig: Gen = (rnd, level) => {
  const i = int(rnd, 0, 2);
  if (i === 0) { const p = re(() => { const p = int(rnd, 105, 480); return p % 100 ? p : undefined; }); return vq(level, form(rnd, `Write ${p}% as a decimal.`, `Which decimal is equal to ${p}%?`), D3(p * 10), shuffled(rnd, [[D3(p * 100), "Divide by 100, not by 10."], [D3(p), "Divide by 100, not by 1,000."], [D3((p % 100) * 10), `${Math.floor(p / 100) * 100}% is ${Math.floor(p / 100)} whole.`]] as TCand[]), `${p} ${D} 100 = ${D3(p * 10)}.`); }
  if (i === 1) { const w = int(rnd, 1, 4), [k, n] = F(rnd, FD, 1), p = (k * 100) / n; return tq(level, form(rnd, `Write ${w} ${k}/${n} as a percent.`, `Which percent is equal to ${w} ${k}/${n}?`), pc(w * 100 + p), [[pc(p), `The ${w} is ${w}00%.`], [pc(w + p), `The ${w} is ${w}00%, not ${w}%.`], [pc(w * 100 + (k === p ? p + 1 : k)), `${k}/${n} is ${p}%.`], [pc(w * 100 + 100 / n), `That is only 1/${n} more.`]], `${w} = ${w}00% and ${k}/${n} = ${p}%.`); }
  const [k, n] = pick(rnd, [[1, 8], [3, 8], [5, 8], [7, 8], [1, 40], [3, 40], [7, 40], [9, 40], [11, 40], [13, 40]] as [number, number][]), p = (k * 1000) / n, o = (v: number) => `${D3(v * 100)}%`;
  return tq(level, form(rnd, `Write ${k}/${n} as a percent.`, `${k} ${D} ${n} = ${D3(p)}. Which percent is ${k}/${n}?`), o(p), shuffled(rnd, [[o(p * 10), "Multiply the decimal by 100, not by 1,000."], [`${D3(p)}%`, "That is the decimal with a percent sign."], [o(k * 10), `That is ${k}/100.`]] as TCand[]), `${k}/${n} = ${D3(p)}, and ${D3(p)} is ${o(p)}.`);
};
const cNot: Gen = (rnd, level) => {
  const p = pick(rnd, [20, 25, 40, 60, 75, 80, 15, 35, 45, 24, 36, 64]), [bad, t] = pick(rnd, [[D3(p), `That is ${D3(p * 100)}%.`], [`${100 / gcd(p, 100)}/${p / gcd(p, 100)}`, "The fraction is turned around: it is more than 1."], [`${p}/1,000`, "Percent means out of 100."]].filter(([o]) => !o.endsWith("/1")) as [string, string][]);
  return tq(level, form(rnd, `Which is NOT equal to ${p}%?`, `Three of these are equal to ${p}%. Which one is not?`), bad, [[sf(p), `${sf(p)} = ${p}/100.`], [dc(p), `${dc(p)} is ${p} hundredths.`], [`${2 * p}/200`, `Divide both numbers by 2: ${p}/100.`]], t);
};
const cMost: Gen = (rnd, level) => {
  const max = rnd() < 0.5, l = re(() => { const c = int(rnd, 25, 75), l = [0, 1, 2, 3].map(() => c + int(rnd, -12, 12)); return new Set(l).size === 4 && l.some((p) => gcd(p, 100) >= 4 && p !== 50) ? l : undefined; }), fi = l.findIndex((p) => gcd(p, 100) >= 4 && p !== 50), o = l.map((p, i) => (i === fi ? sf(p) : (i + (i > fi ? 1 : 0)) % 2 ? dc(p) : pc(p)));
  const v = (max ? Math.max : Math.min)(...l), k = l.indexOf(v);
  return tq(level, form(rnd, `Which number is the ${max ? "greatest" : "least"}?`, `Write all four as percents. Which one is the ${max ? "greatest" : "least"}?`), o[k], shuffled(rnd, [0, 1, 2, 3].filter((i) => i !== k)).map((i): TCand => [o[i], `It is ${pc(l[i])}, and the ${max ? "greatest" : "least"} is ${pc(v)}.`]), `As percents they are ${[...l].sort((a, b) => a - b).map(pc).join(", ")}.`);
};

// ======================= 17.9.2: word problems with percents =======================
const pOpts = (p: number, c: ZC[]): TCand[] => [...c, [p + 10, "That is 10% too much."] as ZC, [p + 5, "That is 5% too much."] as ZC, [Math.max(1, p - 4), "That is a little too small."] as ZC].filter(([v]) => v !== p && v > 0 && v <= 100 && Number.isInteger(v)).map(([v, t]): TCand => [pc(v), t]);
const hPart: Gen = (rnd, level) => {
  const n = pick(rnd, [20, 25, 50]), k = int(rnd, 2, n - 2), p = (k * 100) / n, a = who(rnd);
  if (2 * k === n) return hPart(rnd, level);
  return tq(level, form(rnd, `${k} of the ${n} seats on a bus are taken. What percent of the seats is that?`, `${a} answers ${k} of ${n} quiz questions correctly. What percent is that?`, `A box has ${n} pencils, and ${k} of them are red. What percent of the pencils are red?`), pc(p), pOpts(p, [[k, `That is ${k} out of 100, not out of ${n}.`], [100 - p, "That is the other part."], [n - k, "That is the number of the others."]]), `${k}/${n} = ${p}/100.`);
};
const hLeft: Gen = (rnd, level) => {
  const [k, n] = F(rnd, [4, 5, 10, 20, 25], 1), p = (k * 100) / n, a = who(rnd), f = rnd() < 0.5 ? `${k}/${n}` : dc(p);
  return tq(level, form(rnd, `${a} has read ${f} of a book. What percent of the book is left?`, `A water tank is ${f} full. What percent of the tank is empty?`, `${a} has walked ${f} of a trail. What percent of the trail is still ahead?`), pc(100 - p), pOpts(100 - p, [[p, "That is the part that is done or full."], [100 - k, `${f} is ${p}%, not ${k}%.`]]), `${f} = ${p}%, and 100% − ${p}% = ${100 - p}%.`);
};
const hFr: Gen = (rnd, level) => {
  const p = re(() => { const p = int(rnd, 2, 24) * pick(rnd, [4, 5]); return p < 100 && p !== 50 ? p : undefined; }), r = 100 - p, a = who(rnd);
  return ans(level, form(rnd, `The battery of ${a}'s phone is at ${p}%. What fraction of the battery is used up?`, `${p}% of a class likes soccer best. What fraction of the class likes something else best?`, `A farmer plants corn on ${p}% of a field. What fraction of the field is left?`) + SF(rnd), [r, 100], [[[p, 100], `That is the ${p}%, not the rest.`], ...shuffled(rnd, [[[r, 1000], "Percent means out of 100."], [[1, r], `${r} is the number of hundredths.`], [[1, p], `${p} is a number of hundredths.`]] as RC[])], `100% − ${p}% = ${r}%, and ${r}% = ${r}/100 = ${sf(r)}.`);
};
const hWho: Gen = (rnd, level) => {
  const nm = shuffled(rnd, ["Mei", "Tao", "Ana", "Sam", "Lea", "Kai"]).slice(0, 4), max = rnd() < 0.5, l = re(() => { const c = int(rnd, 25, 75), l = [pick(rnd, [20, 25, 40, 60, 75, 80, 35, 45, 55, 65, 70, 30]), c + int(rnd, -9, 9), c + int(rnd, -9, 9), pick(rnd, [24, 28, 32, 36, 44, 48, 52, 56, 64, 68, 72, 76])]; return new Set(l).size === 4 && Math.max(...l) - Math.min(...l) < 30 ? l : undefined; });
  const o = [sf(l[0]), dc(l[1]), pc(l[2]), sf(l[3])], v = (max ? Math.max : Math.min)(...l), k = l.indexOf(v), ord = shuffled(rnd, [0, 1, 2, 3]), t = ord.map((i) => `${nm[i]} ${o[i]}`).join(", ");
  return tq(level, form(rnd, `Four friends read the same book. These parts are done: ${t}. Who has read the ${max ? "most" : "least"}?`, `These are the parts of a race that four runners have finished: ${t}. Who has run the ${max ? "most" : "least"}?`), nm[k], ord.filter((i) => i !== k).map((i): TCand => [nm[i], `${nm[i]} is at ${pc(l[i])}.`]), `${o[k] === pc(v) ? "" : `${o[k]} = `}${pc(v)} is the ${max ? "greatest" : "least"} part.`);
};
const hRest: Gen = (rnd, level) => {
  const n = pick(rnd, [20, 25, 50]), [a, b] = re(() => { const a = int(rnd, 3, n / 2), b = int(rnd, 2, n / 2); return a !== b && n - a - b >= 3 ? [a, b] : undefined; }), c = n - a - b, p = (100 / n) * c;
  return tq(level, form(rnd, `In a class of ${n} students, ${a} walk to school and ${b} ride a bike. The others take the bus. What percent take the bus?`, `A shelter has ${n} animals: ${a} dogs, ${b} cats, and some rabbits. What percent of the animals are rabbits?`), pc(p), pOpts(p, [[c, `That is the number: ${c} out of ${n}, not out of 100.`], [100 - p, "That is the part of the first two groups together."], [(100 / n) * a, "That is the first group."]]), `${n} − ${a} − ${b} = ${c}, and ${c}/${n} = ${p}/100.`);
};
const hOf: Gen = (rnd, level) => {
  const [p, n] = re(() => { const p = pick(rnd, [10, 20, 25, 30, 40, 60, 70, 75, 80, 90]), n = int(rnd, 3, 24) * 20; return p !== 50 && (p * n) / 100 !== p ? [p, n] : undefined; }), t = (p * n) / 100, rest = rnd() < 0.5, v = rest ? n - t : t;
  return nq(level, rest ? form(rnd, `${p}% of the ${n} seats in a theater are taken. How many seats are free?`, `A baker sells ${p}% of ${n} rolls. How many rolls are left?`) : form(rnd, `${p}% of the ${n} students of a school play a sport. How many students is that?`, `A tree farm has ${n} trees, and ${p}% of them are pines. How many pines are there?`), v, [[n - v, rest ? "That is the part that is gone or taken." : "That is the other part."], [p, "That is the percent, not the number."], [n - p, `${p}% is not the number ${p}.`], [n / 10, "That is only 10%."]], `${p}% = ${sf(p)}, and ${sf(p)} of ${n} is ${t}.${rest ? ` ${n} − ${t} = ${n - t}.` : ""}`, 5);
};
const hMix: Gen = (rnd, level) => {
  const [p, d, k, n] = re(() => { const [k, n] = F(rnd, [4, 5, 10, 20], 1), p = (k * 100) / n, d = int(rnd, 11, 59); return p + d <= 90 && p !== d && d % 10 ? [p, d, k, n] : undefined; }), r = 100 - p - d;
  return tq(level, form(rnd, `${k}/${n} of a garden is grass and ${dc(d)} of it is flowers. The rest is a path. What percent of the garden is the path?`, `In a survey, ${k}/${n} of the people choose tea and ${dc(d)} choose milk. The others choose water. What percent choose water?`), pc(r), pOpts(r, [[p + d, "That is the first two parts together."], [100 - p, `Subtract the ${pc(d)} too.`], [100 - d, `Subtract the ${pc(p)} too.`]]), `${k}/${n} = ${p}% and ${dc(d)} = ${d}%. 100 − ${p} − ${d} = ${r}.`);
};

// ======================= 17.6.1: write a ratio =======================
/** a ratio written "3 to 5" or "3:5" */
const rs = ([a, b]: R, dots: boolean) => (dots ? `${a}:${b}` : `${a} to ${b}`);
const eqv = (p: R, q: R) => p[0] * q[1] === p[1] * q[0];
/** a ratio as the answer: no slip has the same value as the answer or as another slip */
const rq = (level: Level, q: string, r: R, cands: RC[], why: string, dots: boolean, ex: Partial<Question> = {}) => {
  const out: RC[] = [];
  for (const c of [...cands, [[r[0] + 1, r[1]], "The first number is 1 too great."], [[r[0], r[1] + 1], "The second number is 1 too great."], [[r[0] + 2, r[1]], "The first number is 2 too great."]] as RC[]) if (c[0][0] > 0 && c[0][1] > 0 && !eqv(c[0], r) && !out.some((o) => eqv(o[0], c[0]))) out.push(c);
  return tq(level, q, rs(r, dots), out.map(([x, t]): TCand => [rs(x, dots), t]), why, ex);
};
/** a whole-number answer: its own slips, then the numbers `u` beside it, all above 0 */
const nn = (level: Level, q: string, n: number, cands: ZC[], why: string, ex: Partial<Question> = {}, u = 1) =>
  tq(level, q, cm(n), [...cands, [n + u, `That is ${u} too much.`] as ZC, [n - u, `That is ${u} too little.`] as ZC, [n + 2 * u, `That is ${2 * u} too much.`] as ZC, [n + 3 * u, `That is ${3 * u} too much.`] as ZC].filter(([x]) => Number.isInteger(x) && x > 0).map(([x, t]): TCand => [cm(x), t]), why, ex);
/** two whole numbers without a common factor, from lo to hi */
const co2 = (rnd: Rnd, lo: number, hi: number): R => re(() => { const a = int(rnd, lo, hi), b = int(rnd, lo, hi); return a !== b && gcd(a, b) === 1 ? [a, b] : undefined; });
const half = (rnd: Rnd) => rnd() < 0.5;
const rPic: Gen = (rnd, level) => {
  const [s, t] = shuffled(rnd, ["star", "heart", "square", "triangle"] as const), [a, b] = re(() => { const [a, b] = co2(rnd, 2, 8); return a + b >= 7 && a + b <= 12 ? [a, b] : undefined; });
  const l = shuffled(rnd, [...Array<typeof s>(a).fill(s), ...Array<typeof s>(b).fill(t)]), w = Math.ceil((a + b) / 2);
  return rq(level, form(rnd, `What is the ratio of ${s}s to ${t}s?`, `Write the ratio of ${s}s to ${t}s.`), [a, b], [[[b, a], `That is the ratio of ${t}s to ${s}s.`], [[a, a + b], `That compares the ${s}s with all the shapes.`]], `There are ${a} ${s}s and ${b} ${t}s.`, half(rnd), { pic: { kind: "group", rows: [l.slice(0, w), l.slice(w)], bg: "card" } });
};
const rWords: Gen = (rnd, level) => {
  const [a, b] = co2(rnd, 5, 25), [q, x, y] = pick(rnd, [
    [`A bag has ${b} red marbles and ${a} blue marbles. What is the ratio of blue marbles to red marbles?`, "blue marbles", "red marbles"],
    [`There are ${b} cats and ${a} dogs in a shelter. Write the ratio of dogs to cats.`, "dogs", "cats"],
    [`A choir has ${b} boys and ${a} girls. What is the ratio of girls to boys?`, "girls", "boys"],
    [`A drawer holds ${b} spoons and ${a} forks. Write the ratio of forks to spoons.`, "forks", "spoons"]]);
  return rq(level, q, [a, b], [[[b, a], `That is the ratio of ${y} to ${x}.`], [[a, a + b], `That compares the ${x} with all of them.`], [[a + b, b], `That compares all of them with the ${y}.`]], `The ${x} come first: ${a}. The ${y} come second: ${b}.`, half(rnd));
};
const rTotal: Gen = (rnd, level) => {
  const [a, b] = co2(rnd, 4, 20), [q, x, y] = pick(rnd, [
    [`A team wins ${a} games and loses ${b}. What is the ratio of wins to all games?`, "wins", "losses"],
    [`In a park, ${a} trees are oaks and the other ${b} are pines. What is the ratio of oaks to all the trees?`, "oaks", "pines"],
    [`A shelf holds ${a} comics and ${b} novels, nothing else. Write the ratio of comics to all the books.`, "comics", "novels"]]);
  return rq(level, q, [a, a + b], [[[a, b], `That compares the ${x} with the ${y}.`], [[b, a + b], `That compares the ${y} with all.`], [[a + b, a], "The two numbers are in the wrong order."]], `All together there are ${a} + ${b} = ${a + b}.`, half(rnd));
};
const rSimp: Gen = (rnd, level) => {
  const [a, b] = co2(rnd, 2, 9), g = int(rnd, 3, 9), [q, x, y] = pick(rnd, [
    [`A parking lot has ${a * g} cars and ${b * g} vans. What is the ratio of cars to vans in simplest form?`, "cars", "vans"],
    [`A farm has ${a * g} sheep and ${b * g} goats. Write the ratio of sheep to goats in simplest form.`, "sheep", "goats"],
    [`${a * g} adults and ${b * g} children visit a museum. What is the ratio of adults to children in simplest form?`, "adults", "children"]]);
  return rq(level, q, [a, b], [[[b, a], `That is the ratio of ${y} to ${x}.`], [[a, a + b], `That compares the ${x} with all of them.`], [[a, b * g], "Only the first number is divided."], [[a * g, b], "Only the second number is divided."]], `Divide ${a * g} and ${b * g} by ${g}.`, half(rnd));
};
const rEquiv: Gen = (rnd, level) => {
  const [a, b] = co2(rnd, 2, 9), k = int(rnd, 3, 7), st = half(rnd), o = (r: R) => rs(r, st);
  if (half(rnd)) return rq(level, form(rnd, `Which ratio is equal to ${o([a, b])}?`, `Which ratio has the same value as ${o([a, b])}?`), [a * k, b * k], [[[a + k, b + k], `That adds ${k} to both numbers. Multiply both instead.`], [[b * k, a * k], "The two numbers are in the wrong order."], [[a * k, b * (k + 1)], "The two numbers are not multiplied by the same number."]], `Multiply ${a} and ${b} by ${k}.`, st);
  const w = (n: number): TCand => [o([a * n, b * n]), `Both numbers are multiplied by ${n}, so it is equal.`];
  return tq(level, form(rnd, `Which ratio is NOT equal to ${o([a, b])}?`, `Three of these are equal to ${o([a, b])}. Which one is not?`), o([a + k, b + k]), shuffled(rnd, [w(2), w(k), w(k + 2)]), `It adds ${k} to both numbers. Only multiplying keeps the ratio.`);
};
const rBack: Gen = (rnd, level) => {
  const [a, b] = co2(rnd, 2, 12), st = half(rnd), [q, x, y] = pick(rnd, [
    [`The ratio of boys to girls in a club is ${rs([a, b], st)}. What is the ratio of girls to all the children?`, "girls", "boys"],
    [`For every ${a} apples in a basket there are ${b} pears, and no other fruit. What is the ratio of pears to all the fruit?`, "pears", "apples"]]);
  return rq(level, q, [b, a + b], [[[b, a], `That compares the ${x} with the ${y}.`], [[a, a + b], `That compares the ${y} with all.`], [[a + b, b], "The two numbers are in the wrong order."]], `For ${b} ${x} there are ${a} + ${b} = ${a + b} in all.`, st);
};
const rThree: Gen = (rnd, level) => {
  const [a, b, c] = re(() => { const l = [0, 1, 2].map(() => int(rnd, 3, 14)); return new Set(l).size === 3 && gcd(l[2], l[0] + l[1]) === 1 ? l : undefined; }), [q, x] = pick(rnd, [
    [`A box has ${a} red, ${b} blue, and ${c} green pens. What is the ratio of green pens to the other pens?`, "green pens"],
    [`A band has ${a} singers, ${b} drummers, and ${c} dancers. What is the ratio of dancers to the others?`, "dancers"]]);
  return rq(level, q, [c, a + b], [[[c, a + b + c], `That compares the ${x} with all of them.`], [[a + b, c], "The two numbers are in the wrong order."], [[c, b], "That leaves out the first group."]], `The others are ${a} + ${b} = ${a + b}.`, half(rnd));
};

// ======================= 17.6.2: tape diagrams =======================
/** the two rows of a diagram and what they count */
const TAPES: [string, string, string][] = [["red", "blue", "beads"], ["mint", "fruit", "candies"], ["oak", "pine", "trees"], ["long", "short", "pencils"], ["green", "black", "tiles"]];
const tape = (rnd: Rnd, hi = 7) => { const [a, b] = co2(rnd, 2, hi), [x, y, w] = pick(rnd, TAPES), e = int(rnd, 4, 15); return { a, b, x, y, w, e, both: `${x} and ${y} ${w}` }; };
const td = (x: string, a: number, y: string, b: number, more: { vals?: (number | "?" | null)[]; all?: number } = {}): Partial<Question> => ({ pic: { kind: "tdia", rows: [[cap(x), a], [cap(y), b]], ...more } });
const box1 = (v: number, n: number) => `One box is ${v} ${D} ${n} = ${v / n}`;
const tBox: Gen = (rnd, level) => {
  const { a, b, x, y, w, e } = tape(rnd);
  return nn(level, form(rnd, `Each box stands for ${e} ${w}. How many ${y} ${w} are there?`, `One box is ${e} ${w}. How many ${w} are ${y}?`), b * e, [[a * e, `Those are the ${x} ${w}.`], [(a + b) * e, `Those are all the ${w}.`], [b + e, `Multiply ${b} boxes by ${e}; do not add.`]], `The ${y} row has ${b} boxes: ${b} ${X} ${e} = ${b * e}.`, td(x, a, y, b));
};
const tOne: Gen = (rnd, level) => {
  const { a, b, x, y, w, e } = tape(rnd);
  return nn(level, form(rnd, `There are ${a * e} ${x} ${w}. How many ${y} ${w} are there?`, `${a * e} ${w} are ${x}. How many are ${y}?`), b * e, [[(a + b) * e, `Those are all the ${w}.`], [a * e + b - a, "That adds or takes away boxes as if each one were 1."], [e, "That is only one box."]], `${box1(a * e, a)}, and ${b} ${X} ${e} = ${b * e}.`, td(x, a, y, b, { vals: [a * e, "?"] }));
};
const tTot: Gen = (rnd, level) => {
  const { a, b, x, y, w, e } = tape(rnd), T = (a + b) * e;
  return nn(level, form(rnd, `There are ${T} ${w} in all. How many of them are ${y}?`, `The diagram shows ${T} ${w}. How many ${y} ${w} are there?`), b * e, [[a * e, `Those are the ${x} ${w}.`], [T / 2, "The two rows are not equally long."], [T - b, `${b} is the number of boxes, not of ${w}.`], [e, "That is only one box."]], `${box1(T, a + b)}, and ${b} ${X} ${e} = ${b * e}.`, td(x, a, y, b, { vals: [null, "?"], all: T }));
};
const tDiff: Gen = (rnd, level) => {
  const { a, b, x, y, w, e } = re(() => { const t = tape(rnd, 8); return Math.abs(t.a - t.b) >= 2 ? t : undefined; }), k = Math.abs(a - b), d = k * e, [hi, lo, n] = a > b ? [x, y, b] : [y, x, a], all = half(rnd);
  if (all) return nn(level, `There are ${d} more ${hi} ${w} than ${lo} ${w}. How many ${w} are there in all?`, (a + b) * e, [[d * (a + b), `${d} is ${k} boxes, not one.`], [n * e, `Those are the ${lo} ${w}.`], [(n + k) * e, `Those are the ${hi} ${w}.`]], `The ${hi} row has ${k} more boxes. ${box1(d, k)}, and ${a + b} ${X} ${e} = ${(a + b) * e}.`, td(x, a, y, b));
  return nn(level, `There are ${d} more ${hi} ${w} than ${lo} ${w}. How many ${lo} ${w} are there?`, n * e, [[d * n, `${d} is ${k} boxes, not one.`], [(n + k) * e, `Those are the ${hi} ${w}.`], [e, "That is only one box."]], `The ${hi} row has ${k} more boxes. ${box1(d, k)}, and ${n} ${X} ${e} = ${n * e}.`, td(x, a, y, b));
};
const tShare: Gen = (rnd, level) => {
  const [a, b] = re(() => { const [a, b] = co2(rnd, 2, 9); return b - a >= 2 ? [a, b] : undefined; }), e = int(rnd, 4, 15), T = (a + b) * e, k = b - a, [p, q] = re(() => { const p = who(rnd), q = who(rnd); return p !== q ? [p, q] : undefined; }), w = pick(rnd, ["stickers", "marbles", "cards"]);
  return nn(level, form(rnd, `${p} and ${q} share ${T} ${w} in the ratio ${a}:${b}. How many more ${w} does ${q} get than ${p}?`, `${T} ${w} are shared between ${p} and ${q} in the ratio ${a} to ${b}. How many more does ${q} get than ${p}?`), k * e, [[b * e, `Those are all the ${w} of ${q}.`], [a * e, `Those are the ${w} of ${p}.`], [k, "That is the number of boxes in a tape diagram."], [e, "That is only one box."]], `Think of ${a} + ${b} = ${a + b} boxes. ${box1(T, a + b)}, and ${k} ${X} ${e} = ${k * e}.`);
};
const tThree: Gen = (rnd, level) => {
  const [a, b, c] = re(() => { const l = [0, 1, 2].map(() => int(rnd, 1, 6)); return new Set(l).size === 3 && gcd(gcd(l[0], l[1]), l[2]) === 1 ? l : undefined; }), e = int(rnd, 4, 12), n = a + b + c, T = n * e, w = pick(rnd, ["beads", "tiles", "buttons"]);
  return nn(level, form(rnd, `There are ${T} ${w} in all. How many are green?`, `The diagram shows ${T} ${w}. How many ${w} are green?`), c * e, [[a * e, `Those are the red ${w}.`], [b * e, `Those are the blue ${w}.`], [T / 3, "The three rows are not equally long."]], `${box1(T, n)}, and ${c} ${X} ${e} = ${c * e}.`, { pic: { kind: "tdia", rows: [["Red", a], ["Blue", b], ["Green", c]], vals: [null, null, "?"], all: T } });
};
const tAll: Gen = (rnd, level) => {
  const [a, b] = co2(rnd, 2, 9), e = int(rnd, 4, 12), x = b * e, [q, p, r] = pick(rnd, [
    [`The ratio of adults to children on a ship is ${a}:${b}. There are ${x} children. How many people are on the ship?`, "adults", "children"],
    [`The ratio of roses to tulips in a garden is ${a} to ${b}. There are ${x} tulips. How many roses and tulips are there together?`, "roses", "tulips"]]);
  return nn(level, q, (a + b) * e, [[a * e, `Those are only the ${p}.`], [x + a, `${a} is a number of boxes, not of ${p}.`], [x * (a + b), `${x} is ${b} boxes, not one.`]], `${box1(x, b)} ${r}. All ${a + b} boxes are ${a + b} ${X} ${e} = ${(a + b) * e}.`);
};

// ======================= 17.7.1: unit rates, with units =======================
const km = () => (US ? "miles" : "kilometers"), km1 = () => (US ? "mile" : "kilometer"), li = () => (US ? "gallons" : "liters"), kg = () => (US ? "pounds" : "kilograms"), kg1 = () => (US ? "pound" : "kilogram");
const usd = (c: number) => `$${c % 100 ? `${cm(Math.floor(c / 100))}.${String(c % 100).padStart(2, "0")}` : cm(c / 100)}`;
/** a money answer from cents: slips above 0 */
const cq = (level: Level, q: string, c: number, cands: ZC[], why: string) => tq(level, q, usd(c), [...cands, [c + 10, "That is 10 cents too much."] as ZC, [c - 10, "That is 10 cents too little."] as ZC, [c + 100, "That is 1 dollar too much."] as ZC, [c + 20, "That is 20 cents too much."] as ZC].filter(([x]) => Number.isInteger(x) && x > 0).map(([x, t]): TCand => [usd(x), t]), why);
const vCar = (rnd: Rnd) => (US ? int(rnd, 32, 68) : int(rnd, 52, 108));
const uSpeed: Gen = (rnd, level) => {
  const h = int(rnd, 3, 8);
  if (rnd() < 0.6) { const r = vCar(rnd), d = r * h; return nn(level, form(rnd, `A train goes ${cm(d)} ${km()} in ${h} hours at a steady speed. How many ${km()} does it go in 1 hour?`, `A car drives ${cm(d)} ${km()} in ${h} hours at a steady speed. How many ${km()} per hour is that?`), r, [[r + 10, "That is 10 too much."], [d - h, `That subtracts the ${h} hours. Divide by them.`], [d, `That is the way in ${h} hours, not in 1 hour.`]], `Divide by the hours: ${cm(d)} ${D} ${h} = ${r}.`); }
  const r = int(rnd, 12, 48), d = r * h; return nn(level, form(rnd, `A pump moves ${d} ${li()} of water in ${h} minutes. How many ${li()} per minute is that?`, `${d} ${li()} of water run through a pipe in ${h} minutes. How many ${li()} run through it in 1 minute?`), r, [[r + 10, "That is 10 too much."], [d - h, `That subtracts the ${h} minutes. Divide by them.`], [d, `That is the amount for ${h} minutes, not for 1 minute.`]], `Divide by the minutes: ${d} ${D} ${h} = ${r}.`);
};
const uPrice: Gen = (rnd, level) => {
  const n = int(rnd, 3, 9), c = re(() => { const c = int(rnd, 9, 95) * 5; return c % 100 ? c : undefined; }), t = c * n, w = pick(rnd, ["pens", "notebooks", "muffins", "tickets"]), one = w.slice(0, -1);
  return cq(level, form(rnd, `${n} ${kg()} of apples cost ${usd(t)}. What is the price per ${kg1()}?`, `${n} ${w} cost ${usd(t)}. What is the price of 1 ${one}?`, `A pack of ${n} ${w} costs ${usd(t)}. How much is that for 1 ${one}?`), c, [[t, `That is the price of all ${n}.`], [t - n * 10, `That subtracts. Divide by ${n} instead.`], [c + 10, "That is 10 cents too much."]], `Divide the price by ${n}: ${n} times ${usd(c)} is ${usd(t)}.`);
};
const uWhich: Gen = (rnd, level) => {
  const h = int(rnd, 3, 6), r = vCar(rnd), d = r * h, p = int(rnd, 12, 60), z = int(rnd, 2, 9);
  if (half(rnd)) {
    const no = (o: string, x: string): TCand => [o, `That is a rate for ${x}, not for 1.`], [yes, l]: [string, TCand[]] = pick(rnd, [
      [`${r} ${km()} in 1 hour`, [no(`$${z * 3} for ${z} pens`, `${z} pens`), no(`${p} pages in ${h} days`, `${h} days`), no(`${d} words in ${h} minutes`, `${h} minutes`)]],
      [`$${z} for 1 ticket`, [no(`${d} ${km()} in ${h} hours`, `${h} hours`), no(`${p} pages in ${z} days`, `${z} days`), no(`$${z * h} for ${h} pens`, `${h} pens`)]],
      [`${p} pages per day`, [no(`${d} ${km()} in ${h} hours`, `${h} hours`), no(`$${z * h} for ${h} tickets`, `${h} tickets`), no(`${p * z} words in ${z} minutes`, `${z} minutes`)]]]);
    return tq(level, form(rnd, "Which of these is a unit rate?", "Three of these are rates for more than 1. Which one is a unit rate?"), yes, shuffled(rnd, l), "A unit rate tells the amount for 1.");
  }
  return tq(level, form(rnd, `Which unit rate is equal to ${d} ${km()} in ${h} hours?`, `A bus drives ${d} ${km()} in ${h} hours. What is its unit rate?`), `${r} ${km()} per hour`, [[`${r} hours per ${km1()}`, `The bus does not need ${r} hours for 1 ${km1()}.`], [`${d - h} ${km()} per hour`, "Divide by the hours; do not subtract them."], [`${r + 10} ${km()} per hour`, "That is 10 too much."]], `${d} ${D} ${h} = ${r}.`);
};
const uBest: Gen = (rnd, level) => {
  const w = pick(rnd, ["pens", "eggs", "stamps", "cookies"]), one = w.slice(0, -1), l = re(() => { const ns = shuffled(rnd, [2, 3, 4, 5, 6, 8, 10]).slice(0, 4), b = int(rnd, 6, 30), cs = shuffled(rnd, [0, int(rnd, 1, 2), int(rnd, 3, 4), int(rnd, 5, 7)]).map((x) => (b + x) * 5), l = ns.map((n, i) => ({ n, c: cs[i], t: n * cs[i] })), m = l.reduce((x, y) => (x.c < y.c ? x : y)); return l.some((o) => o.t < m.t) && l.some((o) => o.n > m.n) ? l : undefined; });
  const m = l.reduce((x, y) => (x.c < y.c ? x : y)), o = (x: { n: number; t: number }) => `${x.n} for ${usd(x.t)}`;
  return tq(level, form(rnd, `Four shops sell the same ${w}. Where is the price of 1 ${one} the lowest?`, `Which is the best offer: the lowest price for 1 ${one}?`), o(m), shuffled(rnd, l.filter((x) => x !== m)).map((x): TCand => [o(x), `Here 1 ${one} costs ${usd(x.c)}.`]), `At ${o(m)}, 1 ${one} costs only ${usd(m.c)}.`);
};
const uMin: Gen = (rnd, level) => {
  const [m, d] = re(() => { const m = pick(rnd, [10, 12, 15, 20, 30]), d = int(rnd, 2, 40), r = (d * 60) / m; return r >= 24 && r <= (US ? 65 : 100) ? [m, d] : undefined; }), k = 60 / m, r = d * k, v = pick(rnd, ["bus", "train", "car"]);
  return nn(level, form(rnd, `A ${v} goes ${d} ${km()} in ${m} minutes. At this speed, how many ${km()} per hour is that?`, `In ${m} minutes a ${v} goes ${d} ${km()}. How many ${km()} does it go in 1 hour at this speed?`), r, [[d, `That is the way in ${m} minutes, not in 1 hour.`], [d * 10, "That multiplies by 10."], [r + d, `That is the way in 1 hour and ${m} minutes.`], [r - d, `That is the way in ${60 - m} minutes.`]], `1 hour is ${k} times ${m} minutes: ${d} ${X} ${k} = ${r}.`);
};
const uFlip: Gen = (rnd, level) => {
  const d = pick(rnd, [4, 6, 8, 10, 12]), q = (US ? int(rnd, 14, 23) : int(rnd, 8, 15)) / 2, t = q * d, a = who(rnd), o = (v: number) => D3(v * 1000);
  return vq(level, form(rnd, `${a} runs ${d} ${km()} in ${t} minutes. How many minutes is that per ${km1()}?`, `${a} needs ${t} minutes to run ${d} ${km()}. How many minutes does 1 ${km1()} take at that speed?`), o(q), [...shuffled(rnd, [[o(q + 1), "That is 1 minute too much."], [o(q + 0.5), "That is half a minute too much."], [o(q - 1), "That is 1 minute too little."]] as TCand[]).slice(0, 2), [o(t - d), `That subtracts the ${d} ${km()}. Divide by them.`], [o(q + 2), "That is 2 minutes too much."]], `Divide the minutes by the ${km()}: ${t} ${D} ${d} = ${o(q)}.`);
};
const uFast: Gen = (rnd, level) => {
  const nm = shuffled(rnd, ["Mei", "Tao", "Ana", "Sam", "Lea", "Kai"]).slice(0, 4), l = re(() => { const hs = shuffled(rnd, [2, 3, 4, 5, 6]).slice(0, 4), b = US ? int(rnd, 8, 12) : int(rnd, 12, 18), rs = shuffled(rnd, [0, 1, 2, 3]).map((x) => b + x), l = hs.map((h, i) => ({ h, r: rs[i], d: h * rs[i], n: nm[i] })), m = l.reduce((x, y) => (x.r > y.r ? x : y)); return l.some((o) => o.d > m.d) ? l : undefined; }), m = l.reduce((x, y) => (x.r > y.r ? x : y));
  return tq(level, `Four friends ride bikes, in ${km()}. ${l.map((x) => `${x.n}: ${x.d} in ${x.h} hours`).join(". ")}. ${form(rnd, "Who is the fastest?", "Whose speed is the greatest?")}`, m.n, l.filter((x) => x !== m).map((x): TCand => [x.n, `${x.n} rides ${x.r} ${km()} per hour.`]), `${m.n} rides ${m.r} ${km()} per hour: ${m.d} ${D} ${m.h} = ${m.r}.`);
};

// ======================= 17.7.2: word problems with rates, with units =======================
const wOn: Gen = (rnd, level) => {
  const [h, g] = co2(rnd, 2, 9);
  if (half(rnd)) { const r = vCar(rnd), d = r * h; return nn(level, form(rnd, `A car drives ${d} ${km()} in ${h} hours. At the same speed, how many ${km()} does it drive in ${g} hours?`, `In ${h} hours a train goes ${d} ${km()}. How many ${km()} does it go in ${g} hours at the same speed?`), r * g, [[r, "That is the way in 1 hour."], [d * g, `${d} is the way in ${h} hours, not in 1 hour.`], [r * (g + 1), "That is one hour too many."]], `In 1 hour it is ${d} ${D} ${h} = ${r}, and ${r} ${X} ${g} = ${r * g}.`, {}, 10); }
  const r = int(rnd, 12, 48), d = r * h; return nn(level, form(rnd, `A pump moves ${d} ${li()} of water in ${h} minutes. How many ${li()} does it move in ${g} minutes?`, `${d} ${li()} of water run into a pool in ${h} minutes. How many ${li()} run into it in ${g} minutes?`), r * g, [[r, "That is the amount for 1 minute."], [d * g, `${d} is the amount for ${h} minutes, not for 1 minute.`], [r * (g + 1), "That is one minute too many."]], `In 1 minute it is ${d} ${D} ${h} = ${r}, and ${r} ${X} ${g} = ${r * g}.`, {}, 10);
};
const wTime: Gen = (rnd, level) => {
  const [h, g] = re(() => { const h = int(rnd, 2, 6), g = int(rnd, 4, 14); return g > h + 1 ? [h, g] : undefined; }), car = half(rnd), r = car ? vCar(rnd) : int(rnd, 12, 48), d = r * h, e = r * g;
  return nn(level, car ? form(rnd, `A truck drives ${d} ${km()} in ${h} hours. How many hours does it need for ${cm(e)} ${km()} at the same speed?`, `A train needs ${h} hours for ${d} ${km()}. At the same speed, how many hours does it need for ${cm(e)} ${km()}?`) : form(rnd, `A machine fills ${d} ${li()} of juice into bottles in ${h} minutes. How many minutes does it need for ${cm(e)} ${li()}?`, `A tap fills a ${d}-${US ? "gallon" : "liter"} tank in ${h} minutes. How many minutes does it need to fill a ${cm(e)}-${US ? "gallon" : "liter"} tank?`), g, [[g - h, `That is the time after the first ${h}.`], [g + h, `The first ${h} are counted twice.`], [r, "That is the rate for 1, not the time."]], `The unit rate is ${d} ${D} ${h} = ${r}, and ${cm(e)} ${D} ${r} = ${g}.`);
};
const wCost: Gen = (rnd, level) => {
  const [n, m] = co2(rnd, 2, 9), c = re(() => { const c = int(rnd, 5, 26) * 25; return c % 100 ? c : undefined; }), w = pick(rnd, ["rice", "cheese", "nuts", "grapes"]);
  return cq(level, form(rnd, `${n} ${kg()} of ${w} cost ${usd(c * n)}. What do ${m} ${kg()} cost?`, `You pay ${usd(c * n)} for ${n} ${kg()} of ${w}. How much do you pay for ${m} ${kg()} at the same price?`), c * m, shuffled(rnd, [[c, `That is the price of 1 ${kg1()}.`], [c * (m + 1), `That is the price of ${m + 1} ${kg()}.`], [c * n + (m - n) * 100, `One ${kg1()} costs ${usd(c)}, not $1.`]] as ZC[]), `1 ${kg1()} costs ${usd(c)}, so take that ${m} times.`);
};
const wGap: Gen = (rnd, level) => {
  const [h, g] = co2(rnd, 2, 5), [r, q] = re(() => { const r = vCar(rnd), q = vCar(rnd); return r - q >= 4 && r - q <= 25 ? [r, q] : undefined; }), k = pick(rnd, [3, 4, 5, 6]), a = r * h, b = q * g;
  return nn(level, form(rnd, `Car A drives ${a} ${km()} in ${h} hours. Car B drives ${b} ${km()} in ${g} hours. How many ${km()} farther than B does A drive in ${k} hours?`, `Train A goes ${a} ${km()} in ${h} hours, and train B goes ${b} ${km()} in ${g} hours. After ${k} hours, how many ${km()} more has A gone than B?`), (r - q) * k, [[r - q, "That is the difference after 1 hour."], [Math.abs(a - b), "These two ways take different times. Find both unit rates first."], [r * k, "That is the whole way of A."]], `A goes ${r} and B goes ${q} ${km()} per hour. ${r - q} ${X} ${k} = ${(r - q) * k}.`, {}, 5);
};
const wLegs: Gen = (rnd, level) => {
  const [h, g] = co2(rnd, 2, 5), [r, q] = re(() => { const r = vCar(rnd), q = vCar(rnd); return Math.abs(r - q) >= 5 ? [r, q] : undefined; }), a = r * h, b = q * g, T = a + b;
  if (half(rnd)) return nn(level, form(rnd, `A bus drives for ${h} hours at ${r} ${km()} per hour and then for ${g} hours at ${q} ${km()} per hour. How many ${km()} is that in all?`, `A truck goes ${r} ${km()} per hour for ${h} hours, then ${q} ${km()} per hour for ${g} hours. How many ${km()} does it go in all?`), T, [[r * g + q * h, "The two times are mixed up."], [(r + q) * (h + g), "Each speed belongs only to its own time."], [a, "That is only the first part."]], `${r} ${X} ${h} = ${a} and ${q} ${X} ${g} = ${b}. Together that is ${T}.`, {}, 10);
  return nn(level, form(rnd, `A trip is ${T} ${km()} long. A bus drives ${h} hours at ${r} ${km()} per hour. How many ${km()} per hour must it drive to finish in ${g} more hours?`, `A bus must drive ${T} ${km()}. It goes ${r} ${km()} per hour for ${h} hours. At how many ${km()} per hour does it finish in ${g} more hours?`), q, [[T / (h + g), "That is for the whole trip. The first part is already done."], [r, "That is the speed of the first part."], [b, "That is the way that is left, not the speed."], [T / g, "The first part is already done. Subtract it."]], `${r} ${X} ${h} = ${a}, so ${T} − ${a} = ${b} are left, and ${b} ${D} ${g} = ${q}.`, {}, 5);
};
const wTank: Gen = (rnd, level) => {
  const a = int(rnd, 9, 30), b = int(rnd, 2, a - 5), t = int(rnd, 5, 20), s = int(rnd, 3, 12) * 10, k = (a - b) * t, V = s + k;
  return nn(level, form(rnd, `A tank for ${V} ${li()} has ${s} ${li()} in it. Each minute ${a} ${li()} run in and ${b} ${li()} run out. After how many minutes is it full?`, `${s} ${li()} are in a pool that holds ${V} ${li()}. A pipe adds ${a} ${li()} per minute, but ${b} ${li()} per minute leak out. In how many minutes is the pool full?`), t, [[V / (a - b), `The first ${s} ${li()} are already in.`], [k / a, "Some water runs out again each minute."], [k / (a + b), "The water that runs out must be subtracted."], [a - b, "That is what is added each minute."]], `${V} − ${s} = ${k} are missing, and each minute adds ${a} − ${b} = ${a - b}. ${k} ${D} ${a - b} = ${t}.`);
};
const wMeet: Gen = (rnd, level) => {
  const [r, q] = re(() => { const r = int(rnd, 9, 24), q = int(rnd, 9, 24); return r !== q ? [r, q] : undefined; }), t = int(rnd, 3, 7), T = (r + q) * t;
  return nn(level, form(rnd, `Two bikers are ${T} ${km()} apart and ride toward each other. One rides ${r}, the other ${q} ${km()} per hour. After how many hours do they meet?`, `Two boats start ${T} ${km()} apart and come toward each other at ${r} and ${q} ${km()} per hour. How many hours pass until they meet?`), t, [[T / r, "Both of them move, not only the first."], [T / q, "Both of them move, not only the second."], [2 * t, "Each hour both ways count together."]], `Each hour they come ${r} + ${q} = ${r + q} ${km()} closer, and ${T} ${D} ${r + q} = ${t}.`);
};

// ======================= 17.7.3: ratio tables =======================
const HEADS: [string, string][] = [["Red", "Blue"], ["Eggs", "Cakes"], ["Cats", "Dogs"], ["Cars", "Vans"], ["Milk", "Juice"], ["Girls", "Boys"]];
/** base ratio, headings and the columns' multipliers, in order */
const rTab = (rnd: Rnd, n: number, lo = 2, hi = 9, from = 1) => { const [a, b] = co2(rnd, lo, hi), m = shuffled(rnd, [2, 3, 4, 5, 6, 7, 8, 9]).slice(0, from === 1 ? n - 1 : n).sort((x, y) => x - y); return { a, b, hd: pick(rnd, HEADS), ms: from === 1 ? [1, ...m] : m }; };
const tb = (hd: string[], ...rows: (number | "?")[][]): Partial<Question> => ({ pic: { kind: "rtab", heads: hd, rows } });
const ASK = ["Which number is missing in the ratio table?", "Find the missing number in the ratio table."];
const kFill: Gen = (rnd, level) => {
  const { a, b, hd, ms } = rTab(rnd, 4), i = int(rnd, 2, 3), m = ms[i];
  return nn(level, form(rnd, ...ASK), b * m, [[a * m + b - a, `That keeps the difference ${Math.abs(b - a)}. A ratio multiplies.`], [b * ms[i - 1] + b, "The columns do not go on by the same step."], [b * (m + 1), "That is one time too many."]], `${a} ${X} ${m} = ${a * m}, so also ${b} ${X} ${m} = ${b * m}.`, tb(hd, ms.map((x) => a * x), ms.map((x, j) => (j === i ? "?" : b * x))));
};
const kTop: Gen = (rnd, level) => {
  const { a, b, hd, ms } = rTab(rnd, 4), i = int(rnd, 1, 3), m = ms[i];
  return nn(level, form(rnd, ...ASK, "What number belongs in the red box?"), a * m, [[b * m + a - b, `That keeps the difference ${Math.abs(b - a)}. A ratio multiplies.`], [a * (m + 1), "That is one time too many."], [a * (m - 1), "That is one time too few."]], `${b} ${X} ${m} = ${b * m}, so also ${a} ${X} ${m} = ${a * m}.`, tb(hd, ms.map((x, j) => (j === i ? "?" : a * x)), ms.map((x) => b * x)));
};
const kJump: Gen = (rnd, level) => {
  const { a, b, hd, ms } = re(() => { const t = rTab(rnd, 3, 2, 9, 2); return gcd(gcd(t.ms[0], t.ms[1]), t.ms[2]) === 1 && t.ms[2] % t.ms[0] && t.ms[2] % t.ms[1] ? t : undefined; }), m = ms[2], [p] = ms;
  return nn(level, form(rnd, ...ASK), b * m, [[b * p + (a * m - a * p), "That adds the same number to both rows. A ratio multiplies."], [b * (m - 1), "That is one time too few."], [b * (m + 1), "That is one time too many."]], `In simplest form the ratio is ${a}:${b}. ${a} ${X} ${m} = ${a * m}, so also ${b} ${X} ${m} = ${b * m}.`, tb(hd, ms.map((x) => a * x), [b * ms[0], b * ms[1], "?"]));
};
const pair2 = (x: number, y: number) => `${x} and ${y}`;
const kWrong: Gen = (rnd, level) => {
  const { a, b, hd, ms } = rTab(rnd, 4), i = int(rnd, 1, 3), y = b * ms[i] + pick(rnd, [-1, 1]) * int(rnd, 1, b - 1);
  return tq(level, form(rnd, "One column does not fit the ratio. Which one?", "There is a mistake in one column. In which one?"), pair2(a * ms[i], y), shuffled(rnd, ms.map((m, j) => [m, j]).filter(([, j]) => j !== i).map(([m]): TCand => [pair2(a * m, b * m), `This column fits the ratio ${a}:${b}.`])), `${a * ms[i]} must go with ${b * ms[i]}: both are ${ms[i]} times the first column.`, tb(hd, ms.map((x) => a * x), ms.map((x, j) => (j === i ? y : b * x))));
};
const kAdd: Gen = (rnd, level) => {
  const { a, b, hd, ms } = rTab(rnd, 3), m = re(() => { const m = int(rnd, 4, 12); return ms.includes(m) ? undefined : m; }), k = int(rnd, 1, 4), [A, B] = [a * ms[2], b * ms[2]];
  return tq(level, form(rnd, "Which column also fits this ratio table?", "Which numbers can be the next column of this ratio table?"), pair2(a * m, b * m), [[pair2(A + k, B + k), `That adds ${k} to both numbers of the last column.`], [pair2(b * m, a * m), "The two numbers are in the wrong rows."], [pair2(a * m, b * (m + 1)), "The two numbers are not multiplied by the same number."]], `Both are ${m} times the first column.`, tb(hd, ms.map((x) => a * x), ms.map((x) => b * x)));
};
const kAll: Gen = (rnd, level) => {
  const { a, b, ms } = rTab(rnd, 3), m = re(() => { const m = int(rnd, 5, 14); return ms.includes(m) ? undefined : m; }), T = (a + b) * m, w = pick(rnd, ["beads", "tiles", "flags"]);
  return nn(level, form(rnd, `The table shows red ${w} and all ${w}. The others are blue. How many are blue if there are ${T} in all?`, `All the ${w} are red or blue. How many blue ones are there if there are ${T} in all?`), b * m, [[a * m, `Those are the red ${w}.`], [T - a, `With ${T} in all, more than ${a} are red.`], [T - b, `That takes away only ${b}.`]], `${T} is ${m} times ${a + b}. In the first column ${a + b} − ${a} = ${b} are blue, and ${b} ${X} ${m} = ${b * m}.`, tb(["Red", "All"], ms.map((x) => a * x), ms.map((x) => (a + b) * x)));
};
const kMix: Gen = (rnd, level) => {
  const [a, b] = co2(rnd, 2, 9), [p, m] = re(() => { const p = int(rnd, 2, 5), m = int(rnd, 3, 9); return m > p && m % p ? [p, m] : undefined; }), q = pick(rnd, [`In a ratio table, ${a * p} red beads go with ${b * p} blue beads. How many blue beads go with ${a * m} red beads?`, `A baker uses ${a * p} eggs for ${b * p} cakes. How many cakes can the baker make with ${a * m} eggs?`, `${a * p} boxes hold ${b * p} balls. How many balls fit into ${a * m} boxes of the same kind?`]);
  return nn(level, q, b * m, [[b * p + a * (m - p), "That adds the same number to both. A ratio multiplies."], [b * (m + 1), "That is one time too many."], [b * (m - 1), "That is one time too few."]], `Divide both numbers by ${p}: ${a} go with ${b}. Then multiply both by ${m}.`);
};

// ======================= 17.8.1: what percent is shown =======================
const g100 = (...ks: number[]): Partial<Question> => ({ pic: { kind: "dgrid", n: 100, ks } });
/** slips of a percent up to 100 */
const pq = (level: Level, q: string, p: number, cands: ZC[], why: string, ex: Partial<Question> = {}) => tq(level, q, pc(p), pOpts(p, cands), why, ex);
const iStrip: Gen = (rnd, level) => {
  const n = pick(rnd, [4, 5, 10]), k = re(() => { const k = int(rnd, 1, n - 1); return 2 * k === n ? undefined : k; }), p = (100 / n) * k;
  return pq(level, form(rnd, "What percent of the strip is blue?", "The whole strip is 100%. What percent of it is blue?"), p, [[k, `${k} is the number of blue parts.`], [100 - p, "That is the white part."], [k * 10, `Each part is ${100 / n}%, not 10%.`]], `Each of the ${n} parts is ${100 / n}%, so ${k} of them are ${p}%.`, { pic: { kind: "fbar", bars: [{ n, k }] } });
};
const iWhite: Gen = (rnd, level) => {
  const b = re(() => { const b = int(rnd, 12, 88); return b % 10 && b !== 50 ? b : undefined; }), p = 100 - b;
  return pq(level, form(rnd, "What percent of the 100 squares are white?", "There are 100 squares. What percent are not blue?"), p, [[b, "That is the blue part."], [p + 10, "Count the full columns again: each is 10%."], [p - 10, "Count the full columns again: each is 10%."]], `${b} squares are blue, and 100 − ${b} = ${p}.`, g100(b));
};
const iPart: Gen = (rnd, level) => {
  const [s, t] = shuffled(rnd, ["star", "heart", "square", "triangle"] as const), n = pick(rnd, [10, 20]), k = re(() => { const k = int(rnd, 2, n - 2); return 2 * k === n ? undefined : k; }), p = (100 / n) * k, l = shuffled(rnd, [...Array<typeof s>(k).fill(s), ...Array<typeof s>(n - k).fill(t)]), w = n / (n / 10) / (n === 10 ? 2 : 1);
  return pq(level, form(rnd, `What percent of the shapes are ${s}s?`, `All these shapes are 100%. What percent of them are ${s}s?`), p, [[k, `${k} is the number of ${s}s, not the percent.`], [100 - p, `That is the percent of the ${t}s.`], [k * 10, `Each shape is ${100 / n}%, not 10%.`]], `${k} of ${n} shapes are ${s}s. Each shape is ${100 / n}%.`, { pic: { kind: "group", rows: Array.from({ length: n / w }, (_, i) => l.slice(i * w, i * w + w)), bg: "card" } });
};
const iMore: Gen = (rnd, level) => {
  const b = re(() => { const b = int(rnd, 8, 78); return b % 10 ? b : undefined; }), q = b + int(rnd, 6, Math.min(45, 98 - b));
  return nn(level, form(rnd, `How many more squares must be blue so that ${q}% are blue?`, `${q}% of the squares should be blue. How many more must be painted?`), q - b, [[q, "That counts the blue squares again."], [100 - b, "That would make all the squares blue."], [100 - q, "Those are the squares that stay white."], [b, "Those are already blue."]], `${q}% is ${q} squares, and ${q} − ${b} = ${q - b}.`, g100(b));
};
const iTwo: Gen = (rnd, level) => {
  const p = re(() => { const p = int(rnd, 6, 92); return p % 10 && p !== 50 ? p : undefined; });
  return tq(level, form(rnd, "Each big square is 100%. What percent is blue in all?", "One big square is 100%. What percent is blue altogether?"), pc(100 + p), [[pc(p), "The first big square counts too: it is 100%."], ...shuffled(rnd, [[pc(200 - p), "The second square is not that full."], [pc(110 + p), "Count the full columns again: each is 10%."], [pc(p > 12 ? 90 + p : 105 + p), "Count the squares in the second one again."]] as TCand[])], `The first is 100% and the second is ${p}%.`, g100(100, p));
};
const iEight: Gen = (rnd, level) => {
  const k = pick(rnd, [1, 3, 5, 7]), o = (v: number) => `${D3(v * 12500)}%`;
  return tq(level, form(rnd, "What percent of the strip is blue? All the parts are equal.", "The whole strip is 100%, cut into equal parts. What percent is blue?"), o(k), shuffled(rnd, [[pc(k * 10), "There are 8 parts, not 10."], [o(8 - k), "That is the white part."], [o(k === 7 ? 6 : k + 1), "Count the blue parts again."], [pc(k === 1 ? 8 : k), "That is a number of parts, not a percent."]] as TCand[]), `Each of the 8 parts is 100 ${D} 8 = 12.5 percent.`, { pic: { kind: "fbar", bars: [{ n: 8, k }] } });
};
const iGoal: Gen = (rnd, level) => {
  const [r, c, on, to] = re(() => { const r = pick(rnd, [4, 5]), c = pick(rnd, [5, 10]), n = r * c, on = int(rnd, 1, r - 2), to = int(rnd, on * c + 2, n - 1); return (to * 100) % n === 0 && n !== 40 && n !== 100 ? [r, c, on, to] : undefined; }), n = r * c, q = (100 * to) / n, k = to - on * c;
  return nn(level, form(rnd, `How many more counters must be blue so that ${q}% are blue?`, `${q}% of the counters should be blue. How many more must turn blue?`), k, [[to, "That counts the blue counters again."], [q - on * c, `${q}% is not ${q} counters.`], [n - to, "Those are the counters that stay white."]], `${q}% of ${n} is ${to}, and ${to} − ${on * c} = ${k}.`, { pic: { kind: "farr", rows: r, cols: c, on } });
};

// ======================= 17.8.2: benchmark percents with strips =======================
/** k of n equal parts as a percent; thirds as mixed numbers */
const pl = (k: number, n: number) => (n === 3 ? (k === 3 ? "100%" : `${k * 33} ${k}/3%`) : `${(100 * k) / n}%`);
const strip = (n: number, k: number, more: { part?: number | "?"; whole?: number | "?" } = {}, pct?: "?"): Partial<Question> => ({ pic: { kind: "pstrip", n, k, pct: pct ?? pl(k, n), ...more } });
/** parts of the strip: k not at the end of a strip of 10, or the labels touch */
const nk = (rnd: Rnd, ns: number[], lo = 1): [number, number] => re(() => { const n = pick(rnd, ns), k = int(rnd, lo, n - 1); return n === 10 && (k === 1 || k === 9 || k % 2 === 0) || (n > 2 && 2 * k === n) ? undefined : [n, k]; });
const sRead: Gen = (rnd, level) => {
  const [n, k] = nk(rnd, [2, 3, 3, 4, 5, 10]);
  return tq(level, form(rnd, "Which percent is missing on the strip?", "The strip is 100%. Which percent belongs in the red box?"), pl(k, n), shuffled(rnd, [[`${k * 10}%`, `The strip has ${n} parts, so a part is ${pl(1, n)}.`], [pl(n - k, n), "That is the white part."], [`${k * 20}%`, `The strip has ${n} parts, so a part is ${pl(1, n)}.`], [`${k * 25}%`, `The strip has ${n} parts, so a part is ${pl(1, n)}.`], [`${k}%`, "That is the number of blue parts."], [pl(k + 1, n), "That is one part too many."], ...(k > 1 ? [[pl(k - 1, n), "That is one part too few."]] : [])] as TCand[]).filter(([o]) => o !== pl(k, n) && parseInt(o) <= 100), `100% is cut into ${n} equal parts, and ${k} of them ${k === 1 ? "is" : "are"} blue.`, strip(n, k, {}, "?"));
};
const sPart: Gen = (rnd, level) => {
  const n = pick(rnd, [3, 4, 5]), e = int(rnd, 7, 45), W = n * e;
  return nn(level, form(rnd, `What is ${pl(1, n)} of ${W}?`, `Find ${pl(1, n)} of ${W}.`), e, [[W - e, "That is the white part."], [2 * e, "That is two parts."], [100 / n, "That is the percent, not the amount."], [W / 10, "That is 10%."], [W / 2, "That is 50%."]], `${pl(1, n)} is 1 of ${n} equal parts: ${W} ${D} ${n} = ${e}.`, strip(n, 1, { part: "?", whole: W }));
};
const sMany: Gen = (rnd, level) => {
  const [n, k] = nk(rnd, [3, 4, 5, 5, 10, 10], 2), e = int(rnd, 6, 45), W = n * e;
  return nn(level, form(rnd, `What is ${pl(k, n)} of ${W}?`, `Find ${pl(k, n)} of ${W}.`), k * e, [[e, `That is only one part, ${pl(1, n)}.`], [W - k * e, "That is the white part."], [(k + 1) * e, "That is one part too many."]], `One part is ${W} ${D} ${n} = ${e}, and ${k} ${X} ${e} = ${k * e}.`, strip(n, k, { part: "?", whole: W }));
};
const sWhole: Gen = (rnd, level) => {
  const [n, k] = nk(rnd, [3, 4, 5, 5, 10, 10], 1), e = int(rnd, 6, 40), W = n * e, v = k * e;
  return nn(level, form(rnd, `${pl(k, n)} of a number is ${v}. What is the number?`, `${v} is ${pl(k, n)} of which number?`), W, [[v * n, `${v} is the whole blue part.`], [W - v, "That is only the white part."], [W + e, "That is one part too many."], [v + 100, "Percents are not added to the number."]].filter(([x]) => k > 1 || x !== v * n) as ZC[], k === 1 ? `The strip has ${n} parts like that: ${n} ${X} ${e} = ${W}.` : `One part is ${v} ${D} ${k} = ${e}, and ${n} ${X} ${e} = ${W}.`, strip(n, k, { part: v, whole: "?" }));
};
const sStory: Gen = (rnd, level) => {
  const [n, k] = pick(rnd, [[10, 1], [10, 3], [10, 7], [10, 9], [5, 1], [5, 2], [5, 3], [5, 4], [4, 1], [4, 3], [3, 1], [3, 2]] as [number, number][]), e = int(rnd, 6, 30), W = n * e, v = k * e, p = pl(k, n);
  if (half(rnd)) return nn(level, form(rnd, `${v} students ride a bike to school. That is ${p} of all the students. How many students does the school have?`, `A runner has done ${v} laps. That is ${p} of the training. How many laps is the whole training?`), W, [[v * n, `${v} is ${k} parts, not one.`], [W - v, "That is only the rest."], [v + (100 * k) / n, "The percent is not a number of things."], [v + e, "That is one part more, not the whole."]].filter(([x]) => k > 1 || x !== v * n) as ZC[], k === 1 ? `100% is ${n} times as much: ${n} ${X} ${e} = ${W}.` : `Think of ${n} parts. One is ${v} ${D} ${k} = ${e}, and ${n} ${X} ${e} = ${W}.`);
  return nn(level, form(rnd, `A bike costs $${W}. In a sale it is ${p} off. How many dollars does it cost now?`, `A hall has ${W} chairs. ${p} of them are taken away. How many chairs are left?`), W - v, [[v, "That is what is taken off."], [W - e, `That takes off only ${pl(1, n)}.`], [e, `That is only ${pl(1, n)}.`], [W - (100 * k) / n, "The percent is not a number of things."]], `${p} of ${W} is ${v}, and ${W} − ${v} = ${W - v}.`);
};
const sOver: Gen = (rnd, level) => {
  const [n, k] = pick(rnd, [[2, 3], [4, 5], [4, 7], [5, 6], [5, 7], [5, 8], [2, 5], [4, 9]] as [number, number][]), e = int(rnd, 6, 30), W = n * e, p = pc((100 * k) / n);
  return nn(level, form(rnd, `What is ${p} of ${W}?`, `Last year a club had ${W} members. Now it has ${p} of that number. How many members does it have now?`), k * e, [[(k - n) * e, "That is only the part past 100%."], [W + (100 * k) / n - 100, "The percent is not a number of things."], [(k + 1) * e, `That is ${pc(100 / n)} too much.`]], `100% is ${W}, and ${pc(100 / n)} is ${e}. ${W} + ${(k - n) * e} = ${k * e}.`);
};
const sCmp: Gen = (rnd, level) => {
  const B: [string, number, number][] = [["10%", 1, 10], ["20%", 1, 5], ["25%", 1, 4], ["33 1/3%", 1, 3], ["40%", 2, 5], ["50%", 1, 2], ["60%", 3, 5], ["66 2/3%", 2, 3], ["75%", 3, 4], ["80%", 4, 5]];
  const [x, y, W] = re(() => { const x = pick(rnd, B), y = pick(rnd, B), W = int(rnd, 3, 20) * 60, d = (x[1] * W) / x[2] - (y[1] * W) / y[2]; return d > 0 && d <= W / 4 ? [x, y, W] : undefined; }), a = (x[1] * W) / x[2], b = (y[1] * W) / y[2];
  return nn(level, form(rnd, `How much more is ${x[0]} of ${cm(W)} than ${y[0]} of ${cm(W)}?`, `What is the difference between ${x[0]} of ${cm(W)} and ${y[0]} of ${cm(W)}?`), a - b, [[a, `That is ${x[0]} of ${cm(W)}.`], [b, `That is ${y[0]} of ${cm(W)}.`], [a + b, "That adds the two parts."]], `The parts are ${a} and ${b}: ${a} − ${b} = ${a - b}.`);
};

// ======================= 17.8.3: fractions to percents on a grid =======================
const kn = (rnd: Rnd, ns = FD): [number, number, number] => re(() => { const [k, n] = F(rnd, ns, 1), p = (100 * k) / n; return p >= 5 && p <= 95 && p !== 50 ? [k, n, p] : undefined; });
const each = (n: number) => `100 ${D} ${n} = ${100 / n}`;
const gPct: Gen = (rnd, level) => {
  const [k, n, p] = kn(rnd);
  return pq(level, form(rnd, `${k}/${n} of the grid is blue. What percent is that?`, `The grid shows ${k}/${n}. Which percent does it show?`), p, [[k, `${k} is the numerator, not the percent.`], [100 - p, "That is the white part."], [100 / n, `That is only 1/${n}.`]], `${p} of the 100 squares are blue, so ${k}/${n} = ${p}%.`, g100(p));
};
const gNum: Gen = (rnd, level) => {
  const [k, n, p] = kn(rnd);
  return nn(level, form(rnd, `You want to show ${k}/${n} on a grid of 100 squares. How many squares do you paint?`, `How many squares of a 100-square grid show the fraction ${k}/${n}?`), p, [[k, `${k} squares are only ${k}/100.`], [100 - p, "Those squares stay white."], [100 / n, `That is only 1/${n}.`]], `1/${n} of the grid is ${each(n)}, so ${k}/${n} is ${p} squares, or ${p}%.`);
};
const gFr: Gen = (rnd, level) => {
  const [, , p] = kn(rnd), g = gcd(p, 100);
  return ans(level, form(rnd, "Which fraction of the grid is blue?", "What fraction does the grid show in blue?") + SF(rnd), [p, 100], shuffled(rnd, [[[100 - p, 100], "That is the white part."], [[p, 200], "The grid has 100 squares, not 200."], [[p + 5, 100], "Count the squares in the last column again."], [[p / g, 100 / g + 1], "Divide 100 by the same number too."]] as RC[]).filter(([[a, b]]) => b % 10 === 0 || gcd(a, b) === 1), `${p}% = ${p}/100. Divide both numbers by ${g}.`, g100(p));
};
const gTwo: Gen = (rnd, level) => {
  const [a, b] = re(() => { const a = int(rnd, 10, 95), b = int(rnd, 5, 90); return a > b && (a + b) % 2 === 0 && a + b !== 100 ? [a, b] : undefined; }), p = (a + b) / 2;
  return pq(level, form(rnd, "Both grids together are 1 whole. What percent of the whole is blue?", "The whole is made of both grids. What percent of it is blue?"), p, [[a, "That looks at the first grid only."], [b, "That looks at the second grid only."], [100 - p, "That is the white part."], [a + b, `That is ${a + b} out of 200, not out of 100.`]], `${a} + ${b} = ${a + b} of 200 squares are blue. ${a + b}/200 = ${p}/100.`, g100(a, b));
};
const gHsq: Gen = (rnd, level) => {
  const [k, n] = pick(rnd, [[1, 8], [3, 8], [5, 8], [7, 8], [1, 40], [3, 40], [7, 40], [9, 40], [11, 40], [21, 40], [15, 200], [35, 200], [45, 200], [81, 200], [63, 200]] as [number, number][]), v = (1000 * 100 * k) / n, o = (x: number) => `${D3(x)}%`;
  return tq(level, form(rnd, `You paint ${k}/${n} of a grid of 100 squares. The last square is only half blue. What percent of the grid is blue?`, `${k}/${n} of a 100-square grid ends in the middle of a square. Which percent is ${k}/${n}?`), o(v), shuffled(rnd, [[o(v + 500), "The last square is only half blue."], [o(v - 500), "The half square counts too."], [o(k * 1000), `That is ${k}/100, not ${k}/${n}.`], [o(100000 - v), "That is the white part."]] as TCand[]), n === 200 ? `Divide both numbers by 2: ${k}/200 is ${D3(v)} out of 100.` : `1/${n} is 100 ${D} ${n} = ${D3(100000 / n)} squares, and ${k}/${n} is ${D3(v)} squares.`);
};
const gFill: Gen = (rnd, level) => {
  const [k, n, p, b] = re(() => { const [k, n, p] = kn(rnd), b = int(rnd, 4, 85); return p - b >= 5 && b % 10 ? [k, n, p, b] : undefined; });
  return nn(level, form(rnd, `How many more squares must be blue so that the grid shows ${k}/${n}?`, `The grid should show ${k}/${n}. How many more squares must be painted?`), p - b, [[p, "That counts the blue squares again."], [100 - p, "Those squares stay white."], [100 - b, "That would make the whole grid blue."]], `${k}/${n} is ${p} squares, and ${p} − ${b} = ${p - b}.`, g100(b));
};
const gMore: Gen = (rnd, level) => {
  const b = re(() => { const b = int(rnd, 22, 78); return b % 10 && b !== 50 ? b : undefined; }), l = re(() => { const l = [0, 1, 2, 3].map(() => kn(rnd)); return new Set(l.map((x) => x[2])).size === 4 && l.filter((x) => x[2] > b).length === 1 && l.every((x) => Math.abs(x[2] - b) < 30 && x[2] !== b) ? l : undefined; }), m = l.find((x) => x[2] > b)!, f = (x: [number, number, number]) => `${x[0]}/${x[1]}`;
  return tq(level, form(rnd, "Which fraction is greater than the blue part of the grid?", "Only one of these fractions is more than the blue part. Which one?"), f(m), l.filter((x) => x !== m).map((x): TCand => [f(x), `${f(x)} is ${x[2]}%, less than ${b}%.`]), `${f(m)} is ${m[2]}%, and ${b}% of the grid is blue.`, g100(b));
};

// ======================= 17.10.1: understanding the area of a parallelogram =======================
/** base, height and slanted side, the side a little longer than the height */
const bhs = (rnd: Rnd, lo = 6, hi = 20): [number, number, number] => re(() => { const h = int(rnd, 4, hi - 4), s = h + int(rnd, 1, 3), b = int(rnd, lo, hi); return b !== h && b !== s && Math.abs(b - s) < 14 ? [b, h, s] : undefined; });
const pr = (b: number, h: number, sd?: number, u = "", more: { ask?: "b" | "h" } = {}): Partial<Question> => ({ pic: { kind: "para", b, h, ...(sd ? { sd } : {}), ...(u ? { u } : {}), ...more } });
const leanP = (rnd: Rnd): [number, number, number] => re(() => { const b = int(rnd, 4, 8), h = int(rnd, 2, 5), k = int(rnd, 1, 3); return b !== h && b + k <= 10 && b > k ? [b, h, k] : undefined; });
const aGrid: Gen = (rnd, level) => {
  const [b, h, k] = leanP(rnd);
  return nq(level, form(rnd, "Each small square is 1 square unit. What is the area of the parallelogram, in square units?", "How many square units does the parallelogram cover? Each small square is 1."), b * h, [[b * (h + 1), "Count the height again: go straight up."], [(b + k) * h, "That adds the slanted part twice."], [b + h, "Multiply the base and the height."], [(b * h) / 2, "That is half of it."], [2 * (b + h), "That is a way around, not an area."]], `The base is ${b} and the height is ${h}: ${b} ${X} ${h} = ${b * h}.`, 1, { pic: { kind: "para", b, h, grid: k } });
};
const aCut: Gen = (rnd, level) => {
  const [b, h, k] = leanP(rnd), n = (x: number, y: number) => `${x} by ${y} units`;
  return tq(level, form(rnd, "The orange triangle moves to the dashed place on the right. Which rectangle does this make?", "Cut off the orange triangle and put it in the dashed place. What size is the new rectangle?"), n(b, h), shuffled(rnd, [[n(b + k, h), "The triangle leaves the left side when it moves."], [n(b, h + 1), "The height does not change."], [n(b - k, h), "The triangle is added again on the right."]] as TCand[]), `The base stays ${b} and the height stays ${h}. The area stays the same too.`, { pic: { kind: "para", b, h, grid: k, cut: true } });
};
const aHeight: Gen = (rnd, level) => {
  const [b, h, s] = bhs(rnd);
  return tq(level, form(rnd, "What is the height of this parallelogram?", "Which length is the height for the bottom side?"), `${h} units`, [[`${s} units`, "That is the slanted side. The height makes a right angle with the base."], [`${b} units`, "That is the base."], [`${b + s} units`, "That adds two sides."]], "The dashed line goes straight up from the base.", pr(b, h, s));
};
const aExpr: Gen = (rnd, level) => {
  const [b, h, s] = bhs(rnd);
  return tq(level, form(rnd, "Which expression gives the area?", "How do you find the area of this parallelogram?"), `${b} ${X} ${h}`, shuffled(rnd, [[`${b} ${X} ${s}`, "The slanted side is not the height."], [`${h} ${X} ${s}`, "The base is missing."], [`${b} + ${h}`, "Multiply the base and the height."], [`${b} + ${s} + ${b} + ${s}`, "That is the perimeter."]] as TCand[]), "Area = base × height, as in a rectangle.", pr(b, h, s));
};
const aSame: Gen = (rnd, level) => {
  const b = int(rnd, 6, 20), h = re(() => { const h = int(rnd, 5, 15); return h !== b ? h : undefined; }), i = int(rnd, 0, 2), T = ["They have the same area", "The rectangle has more area", "The parallelogram has more area"], d = int(rnd, 1, 3), hp = i === 0 ? h : i === 1 ? h - d : h + d;
  return tq(level, form(rnd, `A rectangle is ${b} units long and ${h} units high. A parallelogram has base ${b} units and height ${hp} units. Which is true?`, `Compare a rectangle of ${b} by ${h} units and a parallelogram with base ${b} units and height ${hp} units. Which is true?`), T[i], [...T.filter((_, j) => j !== i).map((t): TCand => [t, `Compare ${b} ${X} ${h} and ${b} ${X} ${hp}.`]), ["Nobody can know it", "Base and height are enough."]], `${b} ${X} ${h} = ${b * h} and ${b} ${X} ${hp} = ${b * hp}.`);
};
const aTimes: Gen = (rnd, level) => {
  const [b, h] = re(() => { const b = int(rnd, 5, 14), h = int(rnd, 4, 9); return b !== h ? [b, h] : undefined; }), k = int(rnd, 2, 4), w = ["", "", "twice", "3 times", "4 times"][k], hi = rnd() < 0.5;
  return nq(level, `Parallelogram A has base ${b} units and height ${h} units. Parallelogram B has the same ${hi ? "base" : "height"}, but it is ${w} as ${hi ? "high" : "long at the base"}. How many square units is the area of B?`, b * h * k, [[b * h, "That is the area of A."], [b * h * k * k, `Only one of the lengths is multiplied by ${k}.`], [b * h + k, `"${cap(w)}" means multiply.`], [b * h * (k + 1), `That is ${k + 1} times the area of A.`]], `Area of A: ${b} ${X} ${h} = ${b * h}. Then ${k} ${X} ${b * h} = ${b * h * k}.`, b);
};
const aPush: Gen = (rnd, level) => {
  const b = int(rnd, 7, 20), s = int(rnd, 6, 15), h = s - int(rnd, 1, 3), v = b * (s - h);
  return nq(level, `A frame of four sticks is a rectangle, ${b} by ${s} units. Pushed to the side, it is a parallelogram with base ${b} units, and only ${h} units high. How many square units smaller is its area?`, v, [[b * h, "That is the new area."], [b * s, "That is the area of the rectangle."], [s - h, "That is how much lower it is."], [s * (s - h), "Multiply by the base."]], `${b} ${X} ${s} = ${b * s} and ${b} ${X} ${h} = ${b * h}. ${b * s} − ${b * h} = ${v}.`);
};
const aHalf: Gen = (rnd, level) => {
  const [b, h] = re(() => { const b = int(rnd, 5, 16), h = int(rnd, 4, 14); return (b * h) % 2 === 0 && b !== h ? [b, h] : undefined; }), t = (b * h) / 2;
  return nq(level, `A diagonal cuts a parallelogram into 2 equal triangles, each with an area of ${t} square units. The base of the parallelogram is ${b} units. How many units is its height?`, h, [[t / b, "The parallelogram has the area of both triangles."], [t - b, "Divide the area by the base."], [2 * t - b, "Divide the area by the base, do not subtract."], [2 * h, "The area is doubled only once."]], `The whole area is 2 ${X} ${t} = ${2 * t}, and ${2 * t} ${D} ${b} = ${h}.`);
};

// ======================= 17.10.2: area of parallelograms and rhombuses, with units =======================
const unit = (rnd: Rnd): [string, string] => pick(rnd, US ? [["in.", "inches"], ["ft", "feet"]] : [["cm", "centimeters"], ["m", "meters"]]);
const bPic: Gen = (rnd, level) => {
  const [b, h, s] = bhs(rnd, 8, 25), [u, w] = unit(rnd);
  return nq(level, form(rnd, `What is the area of the parallelogram, in square ${w}?`, `How many square ${w} is the area of this parallelogram?`), b * h, [[b * s, "The slanted side is not the height."], [2 * (b + s), "That is the perimeter."], [h * s, "Multiply the base and the height."], [b + h, "Multiply, do not add."], [b * h + b, "The height is one too great."], [b * h - b, "The height is one too small."]], `${b} ${X} ${h} = ${b * h}.`, b, pr(b, h, s, u));
};
const bRh: Gen = (rnd, level) => {
  const s = int(rnd, 8, 30), h = s - int(rnd, 1, 4), w = unit(rnd)[1];
  return nq(level, form(rnd, `Each side of a rhombus is ${s} ${w} long, and its height is ${h} ${w}. How many square ${w} is its area?`, `A rhombus has sides of ${s} ${w} and a height of ${h} ${w}. What is its area, in square ${w}?`), s * h, [[s * s, "The area of a rhombus is side times height, not side times side."], [4 * s, "That is the perimeter."], [s * h * 2, "That is the area of two of them."], [s + h, "Multiply, do not add."], [s * h - s, "The height is one too small."]], `A rhombus is a parallelogram: ${s} ${X} ${h} = ${s * h}.`, s);
};
const bMiss: Gen = (rnd, level) => {
  const [b, h, s] = bhs(rnd, 8, 25), [u, w] = unit(rnd), ab = rnd() < 0.4, [k, v] = ab ? [h, b] : [b, h], A = b * h;
  return nq(level, form(rnd, `The area is ${A} square ${w}. How many ${w} is the ${ab ? "base" : "height"}?`, `This parallelogram covers ${A} square ${w}. What is its ${ab ? "base" : "height"}, in ${w}?`), v, [[A - k, "Divide the area, do not subtract."], [s, "That is the slanted side."], [Math.round(A / s), "Do not use the slanted side."], [v + 2, "That is 2 too many."]], `${A} ${D} ${k} = ${v}.`, 1, pr(b, h, s, u, { ask: ab ? "b" : "h" }));
};
const bDec: Gen = (rnd, level) => {
  const b = re(() => { const b = int(rnd, 25, 125); return b % 10 ? b : undefined; }), h = re(() => { const h = int(rnd, 3, 12); return h * 10 !== b ? h : undefined; }), w = unit(rnd)[1], T = (n: number) => D3(n * 100);
  return d3q(level, form(rnd, `A parallelogram has a base of ${T(b)} ${w} and a height of ${h} ${w}. What is its area, in square ${w}?`, `The base of a parallelogram is ${T(b)} ${w}, and its height is ${h} ${w}. How many square ${w} does it cover?`), b * h * 100, [[Math.floor(b / 10) * h * 1000, "The decimal part of the base counts too."], [b * h * 10, "The decimal point is one place too far left."], [b * 100 + h * 1000, "Multiply, do not add."], [b * h * 1000, "The decimal point is missing."]], `${T(b)} ${X} ${h} = ${T(b * h)}.`);
};
const bCost: Gen = (rnd, level) => {
  const [b, h, s] = bhs(rnd, 8, 20), w = US ? "feet" : "meters", u1 = US ? "foot" : "meter", c = int(rnd, 3, 9), a = who(rnd), v = b * h * c;
  return nq(level, form(rnd, `A garden is a parallelogram: base ${b} ${w}, height ${h} ${w}, slanted side ${s} ${w}. Grass costs $${c} for each square ${u1}. How many dollars does the grass cost?`, `${a} paints a wall in the shape of a parallelogram: base ${b} ${w}, height ${h} ${w}, slanted side ${s} ${w}. The paint costs $${c} for each square ${u1}. How many dollars is that?`), v, [[b * s * c, "The slanted side is not the height."], [b * h, `That is the area; each square ${u1} costs $${c}.`], [2 * (b + s) * c, "That is the cost of a fence around it."], [v + c, `That is one square ${u1} too many.`], [v - c, `That is one square ${u1} too few.`]], `${b} ${X} ${h} = ${b * h}, and ${b * h} ${X} ${c} = ${cm(v)}.`, c);
};
const bTwoH: Gen = (rnd, level) => {
  const [a, ha, b, hb] = re(() => { const a = int(rnd, 8, 24), ha = int(rnd, 4, 15), b = int(rnd, 6, 24), hb = (a * ha) / b; return Number.isInteger(hb) && hb >= 4 && a !== b && hb < a && ha < b ? [a, ha, b, hb] : undefined; }), w = unit(rnd)[1];
  return nq(level, `The sides of a parallelogram are ${a} and ${b} ${w} long. The height to the side of ${a} ${w} is ${ha} ${w}. How many ${w} is the height to the side of ${b} ${w}?`, hb, [[ha, "Each side has its own height."], [ha + a - b, "The area stays the same, not the sum."], [(b * ha) / a, "Divide the area by the other side."], [Math.abs(a - b), "Subtracting the sides does not give a height."]], `The area is ${a} ${X} ${ha} = ${a * ha}, and ${a * ha} ${D} ${b} = ${hb}.`);
};
const bPer: Gen = (rnd, level) => {
  const s = int(rnd, 8, 25), h = s - int(rnd, 1, 4), w = unit(rnd)[1], P = 4 * s;
  return nq(level, form(rnd, `The perimeter of a rhombus is ${P} ${w}, and its height is ${h} ${w}. What is its area, in square ${w}?`, `The four sides of a rhombus are ${P} ${w} long together. Its height is ${h} ${w}. How many square ${w} is its area?`), s * h, [[P * h, `One side is ${P} ${D} 4 = ${s}.`], [s * s, "Multiply the side by the height, not by itself."], [2 * s * h, "That uses two sides."], [P + h, "Find one side, then multiply."], [(s - 1) * h, "The side is one too short."]], `One side is ${P} ${D} 4 = ${s}, and ${s} ${X} ${h} = ${s * h}.`, h);
};

// ======================= chapters =======================
const T17 = {
  dm: Q6(mHop, mEq, mShare, mGreen, mLeft, alt(mSize, mErr)),
  fw: Q6(fWhole, fFrac, fExpr, fMiss, fStory, alt(fTwo, fErr)),
  rc: Q6(rFrac, rWhole, rBlank, rPair, alt(rMix, rDec), alt(rNot, rTrue)),
  gi: Q6(gRead, gFind, gUp, gMove, gApart, alt(gHalf, gTemp)),
  oi: Q6(oOf, oPic, oTwice, oSit, oFar, alt(oClue, oTrue)),
  co: Q6(kTrue, kCold, kOrder, kWho, kCount, alt(kClue, kRule)),
  ui: Q6(nStand, nIs, nMean, nChange, nThree, alt(nFar, nBoth)),
  cp: Q6(pName, pFind, pQuad, pRat, pFlip, alt(pDist, pRect)),
  ue: Q6(eLong, eShort, ePart, eMix, eStory, alt(eNot, eMore)),
  ep: Q6(vPow, vSq, vFr, vDec, vOps, alt(vMax, vGrow, vDiff)),
  mp: Q6(xExp, xBase, xFr, xTimes, xTwin, xStory),
  dx: Q6(sOne, sWhich, sTwo, sNot, sBoth, alt(sErr, sDec)),
  wx: Q6(wAdd, wMul, wDec, wFr, wTwo, alt(wBoth, wStory)),
  wr: Q6(rPic, rWords, rTotal, rSimp, rEquiv, alt(rBack, rThree)),
  td: Q6(tBox, tOne, tTot, tDiff, tShare, alt(tThree, tAll)),
  ur: Q6(uSpeed, uPrice, uWhich, uBest, uMin, alt(uFlip, uFast)),
  rw: Q6(wOn, wTime, wCost, wGap, wLegs, alt(wTank, wMeet)),
  rt: Q6(kFill, kTop, kJump, alt(kWrong, kAdd), kAll, kMix),
  pi: Q6(iStrip, iWhite, iPart, iMore, iTwo, alt(iEight, iGoal)),
  bs: Q6(sRead, sPart, sMany, sWhole, sStory, alt(sOver, sCmp)),
  fg: Q6(gPct, gNum, gFr, gTwo, gHsq, alt(gFill, gMore)),
  cv: Q6(cGrid, cPctDec, cFrPct, cPctFr, cBig, alt(cNot, cMost)),
  cw: Q6(hPart, hLeft, hFr, hWho, hRest, alt(hOf, hMix)),
  ua: Q6(aGrid, aCut, aHeight, aExpr, alt(aSame, aTimes), alt(aPush, aHalf)),
  ap: Q6(bPic, bRh, bMiss, bDec, bCost, alt(bTwoH, bPer)),
};
const intros = (): Record<keyof typeof T17, IntroPart[]> => ({
  dm: I("How many fit, or how much each", "A division can ask how many parts of one size fit into a number. On a number line, start at 0 and make equal hops until you reach the number. Then count the hops, not the small parts. If the last hop does not fit, see which part of a hop is left: compare it with one hop, not with one whole. A division can also share a fraction. If its parts can be shared, share them: their size stays the same. If not, cut the whole into rows as well. Then the parts get smaller, and you count all the small parts of the whole.", "How many times does 10/11 fit into 10? The line has 110 parts of 1/11, and each hop takes 10 of them, so 11 hops."),
  fw: I("Turn the divisor around", "To divide by a number, you can multiply by its reciprocal. The reciprocal of a fraction is the fraction turned around: the numerator and the denominator change places. The first number stays as it is. Only the second number, the divisor, is turned around. A whole number has the denominator 1, so turned around it is a unit fraction. Think about the size of the answer too. If you divide by a fraction less than 1, the quotient is greater than the first number. If you divide a fraction by a whole number, the quotient is smaller than the fraction.", "To divide 90 by 10/11, multiply 90 by 11/10: the quotient is 99. It is greater than 90."),
  rc: I("Two numbers with the product 1", "Two numbers are reciprocals if their product is 1. To find the reciprocal of a fraction, turn it around: the numerator and the denominator change places. A whole number can be written with the denominator 1, so its reciprocal is a unit fraction. Write a mixed number as one fraction first, and a decimal as a fraction with 10 or 100 below. Then turn it around. The reciprocal of a number less than 1 is greater than 1, and the other way around. Do not mix it up with the number that you add to get 1. The number 0 has no reciprocal.", "The reciprocal of 17/40 is 40/17, and the reciprocal of 95 is 1/95."),
  gi: I("Numbers on both sides of 0", "Integers are the counting numbers, 0, and the negative numbers. On a number line going across, the positive integers are to the right of 0, and the negative integers are to the left. On a number line going up, positive is above 0 and negative is below. The minus sign tells the side, and the number tells how far from 0. Look at the numbers on the line first, because one mark can stand for more than 1. When you move from one side to the other, go to 0 first and then on. The distance between two points on different sides is the sum of their distances from 0.", "From −30 go 50 units to the right: 30 of them take you to 0, and 20 more to 20."),
  oi: I("The same distance, the other side", "Two integers are opposites if they are equally far from 0, on different sides. The opposite of a positive number is negative, and the opposite of a negative number is positive. The minus sign can be read as \"the opposite of\". So a minus sign before a negative number brings you back to the positive one. 0 is its own opposite. In real life, opposites are changes that undo each other, such as up and down. The distance from a number to its opposite is two times its distance from 0.", "The opposite of −100 is 100. They are 200 units apart, with 0 in the middle."),
  co: I("Farther left means less", "On a number line, a number is less than every number to its right. So every negative integer is less than 0, and less than every positive integer. Be careful with two negative integers: the one farther from 0 is farther left, so it is less. To put integers in order from least to greatest, begin with the negative ones, the farthest from 0 first. Then write 0, and then the positive ones as you know them. A lower temperature, a lower score, or a greater debt is a number farther to the left.", "−80 is less than −50, although 80 is greater than 50."),
  ui: I("What a minus sign tells", "Integers are 0, the counting numbers, and their opposites. They have no fraction or decimal part. We use them when things go two ways from a starting point: above or below, before or after, win or lose, have or owe. 0 is the starting point. A positive integer is on one side of it, a negative integer on the other. To follow several changes, move up and down one after the other, or put all the ways down together and all the ways up together. The distance from 0 has no sign: it only tells how far.", "A diver 100 steps below the boat is at −100, and a bird 100 steps above it is at 100. Both are equally far from the boat."),
  cp: I("Four quadrants", "The two axes go on past 0, so they cut the plane into four quadrants. The first number of an ordered pair tells how far to go right, or left if it is negative. The second tells how far to go up, or down if it is negative. Quadrant I is at the top right. Then count on against the clock: II is at the top left, III at the bottom left, and IV at the bottom right. A point can also lie between the grid lines, at a decimal. If an axis is a mirror, only one number changes its sign. Two points on different sides of an axis: add their distances from it.", "The point (−50, 45) is 50 left and 45 up, in Quadrant II."),
  ue: I("A short way to multiply", `When the same factor is repeated, you can write it as a power. The factor is the big number, called the base. The small raised number is the exponent. It counts how many times the base is a factor. It is not a factor itself. So do not multiply the base by the exponent. If a product has two different factors that are repeated, write one power for each of them. One more factor makes the exponent 1 greater, and dividing by the base makes it 1 less. The same number can have several names with exponents.`, `${pw(20, 3)} means ${rep(20, 3)}. The base is 20 and the exponent is 3.`),
  ep: I("Work out the power first", "To evaluate a power, multiply the base by itself as many times as the exponent tells. Go step by step, and count the factors. The base can be a fraction: then the numerator and the denominator are both repeated. It can be a decimal: then count the decimal places of all the factors. If there are other operations, work out the power first, then multiply or divide, then add or subtract. The exponent belongs only to the number just before it. Something that doubles again and again grows as a power of 2.", `${pw(30, 3)}: 30 times 30 is 900, and 900 times 30 is 27,000.`),
  mp: I("Go backward from a power", "Sometimes you know the value of a power, but not its exponent or its base. Here a letter n stands for the missing number. If the exponent is missing, divide by the base again and again until you come to 1, and count the steps. If the base is missing, try numbers: is the value too small or too large? If there is another factor in front, divide by it first. If the two bases are different, write the greater one as a power of the smaller one, and count all the factors.", `n is missing in 20ⁿ = 8,000. Dividing by 20 gives 400, then 20, then 1. That is 3 steps, so n is 3.`),
  dx: I("Put the number in for x", "An equation says that two sides are equal. The letter x stands for a number. A number beside x is multiplied by it: 40x means 40 times x. To see if a number satisfies the equation, put it in the place of x and work out the left side. Then work out the right side. If both sides are equal, the number is a solution. If they are not, it is no solution. Multiply before you add or subtract. If x is on both sides, put the same number in both places.", "Does x = 30 satisfy 40x + 500 = 1,700? 40 times 30 is 1,200, and 500 more is 1,700. Both sides are equal, so yes."),
  wx: I("Find the solution", "The solution of an equation is the number that makes it true. You can find it in two ways. You can try the numbers: put each one in for x, and see if both sides are equal. Or you can go backward with the opposite operation: subtract what was added, add what was subtracted, divide by a number that multiplies x, and multiply by a number that divides it. If there are two steps, undo the last one first. In the end, always put your number in for x to check it. A solution can also be a fraction or a decimal.", "In 50x + 700 = 2,700, take away 700 first. Then 50x is 2,000, so x is 40."),
  wr: I("Comparing two amounts", "A ratio compares two amounts. It tells how many of one thing there are for a number of another thing. You can write it with the word to or with a colon, 5:7. The order matters: the thing that is named first gives the first number. A ratio can compare one part with another part, or one part with everything. For everything, add all the parts first. If you multiply or divide both numbers by the same number, the ratio stays equal. If you add the same number to both, it does not. For the simplest form, divide both numbers by their greatest common factor.", "With 100 lamps and 300 candles, the ratio of lamps to candles is 100:300, in simplest form 1:3."),
  td: I("Equal boxes", "A tape diagram shows a ratio with equal boxes. Each row stands for one thing, and every box in the diagram stands for the same amount. So first find out how much one box is. If you know the amount of a row, divide it by the boxes of that row. If you know the total, divide it by all the boxes together. If you know how much more one row has, divide by the extra boxes only. Then multiply by the boxes of the row you need. If a problem has no picture, draw the boxes yourself from the ratio.", "Lamps and candles are in the ratio 1:3, and there are 400 in all. That is 4 boxes, so one box is 100, and there are 300 candles."),
  ur: (([l, o]) => I("How much for 1", `A rate compares two amounts with different units, such as ${l} and hours, or dollars and pens. A unit rate tells the amount for 1: for 1 hour, for 1 pen, for 1 minute. The word per means for each one. To find a unit rate, divide the first amount by the second. Every rate has two unit rates: the ${l} for 1 hour, or the time for 1 ${o}. Read which one is asked. Unit rates help you compare: the lowest price for 1 thing is the best offer, even if another pack costs less in all. An hour has 60 minutes, so see how many times the minutes fit into it.`, `A plane flies 1,600 ${l} in 2 hours. Its unit rate is 800 ${l} per hour.`))(US ? ["miles", "mile"] : ["kilometers", "kilometer"]),
  rw: (([l, w]) => I("First the rate for 1", `In most problems with rates, the unit rate is the key. Find the amount for 1 first. Then multiply it to get the amount for more hours, minutes, or things. If the total is known and the time is asked, divide the total by the unit rate. If a trip has two parts, work out each part with its own speed and its own time, and then add. If water runs in and out, or two people move toward each other, find out what changes in 1 minute or in 1 hour altogether. At the end, ask yourself if the answer makes sense.`, `A plane flies 1,600 ${l} in 2 hours, so 800 ${l} per hour. In 10 hours it flies 8,000 ${l}. A ship pump that moves 200 ${w} per minute needs 5 minutes for 1,000 ${w}.`))(US ? ["miles", "gallons"] : ["kilometers", "liters"]),
  rt: I("Every column has the same ratio", "A ratio table has a row for each amount. All its columns show the same ratio. You get a new column if you multiply or divide both numbers of a column by the same number. You must not add the same number to both. To find a missing number, look at a column that is complete. By which number is the known amount multiplied? Multiply the other one by it too. If it does not work directly, go to the simplest form first and multiply from there. To check a column, see if it can be made from the simplest form.", "100 lamps go with 300 candles. For 700 lamps multiply both by 7: that is 2,100 candles."),
  pi: I("The whole is 100%", "Percent means out of 100. The whole picture is always 100%. If it is a big square of 100 small ones, each small square is 1%, and a full column is 10%. If a strip or a group has fewer parts, find out how much one part is: divide 100% by the number of equal parts. Then multiply by the parts you see. The part that is not colored is the rest up to 100%. If there are two whole pictures, there can be more than 100%. A percent does not have to be a whole number.", "A strip has 50 equal parts, and 1 part is blue. Each part is 2%, so 2% is blue and 98% is white."),
  bs: I("Percents you should know", "Some percents are easy, because they cut a strip into a few equal parts. 50% is one half, 25% is one fourth, 20% is one fifth, and 10% is one tenth. One third is a little more than 33%: it is exactly 33 and one third percent. The strip has two rows of numbers: percents above, amounts below. To find a percent of an amount, find one part first and take it as many times as you need. If you know the amount of some parts, divide to find one part, and then find all of them. More than 100% is more than the whole.", "One tenth of 5,000 is 500. So 10% of 5,000 is 500."),
  fg: I("Paint the fraction", "A grid of 100 squares shows fractions and percents at the same time. Each square is 1/100, and that is 1%. To show a fraction, cut the grid into as many equal groups as the denominator says, and paint as many of them as the numerator says. Count the painted squares: that is the percent. You can also multiply the numerator and the denominator by the same number until the denominator is 100. If the denominator is 200, divide both by 2. Sometimes the last square is only half painted. Then the percent ends in a half.", "1/100 is 1 square, or 1%, and 99/100 is 99 squares, or 99%."),
  cv: I("Percent means out of 100", "Fractions, decimals, and percents are three ways to write the same number. Percent means out of 100. To change a percent into a decimal, divide by 100: the point moves two places to the left. To change a decimal into a percent, multiply by 100. To change a fraction into a percent, make the denominator 100, or divide the numerator by the denominator first. To change a percent into a fraction, write it over 100 and simplify. 1 whole is 100%, so a number greater than 1 is more than 100%.", "1% = 1/100 = 0.01, and 500% is 5 wholes."),
  cw: I("Choose one way to write them", "In a story, a part of something can be a fraction, a decimal, or a percent. To compare or add such parts, write them all in the same way, for example as percents. A part of a group is a fraction: the part is above, and the whole group is below. Make the denominator 100 to get the percent. All the parts together are 100%, so you find the rest by subtracting from 100%. To find a percent of a number, write the percent as a simple fraction, and take that fraction of the number. Read again at the end: is it the part, or the rest?", "1 of 100 lamps is broken. That is 1%, so 99% of them work."),
  ua: I("From a slanted shape to a rectangle", "A parallelogram has two pairs of parallel sides. Cut off a triangle at one side with a cut straight up, and move it to the other side. You get a rectangle with the same base, the same height, and the same area. So the area of a parallelogram is base times height. The height goes straight up from the base and makes a right angle with it. It is not the slanted side: that one is longer. Two parallelograms with equal bases and equal heights have equal areas, even if one leans more than the other.", "A parallelogram with base 100 units and height 30 units covers 3,000 square units, just like a rectangle of 100 by 30 units."),
  ap: (([s, l]) => I("Base times height", "The area of a parallelogram is its base times its height. Any side can be the base. The height is the straight distance from the base to the side across from it, at a right angle. The length of the slanted side is not needed. A rhombus is a parallelogram with 4 equal sides, so its area is side times height. If you know the area and one of the two lengths, divide to find the other. A parallelogram has two different heights, one for each pair of sides, but only one area. Areas are measured in square units.", `Base 200 ${l}, height 40 ${l}: the area is 8,000 square ${s}.`))(US ? ["feet", "feet"] : ["meters", "meters"]),
});
const IM = intros(); US = true; const IU = intros(); US = false;
const usQuiz = (quiz: GkChapter["quiz"]): GkChapter["quiz"] => (rnd) => { US = true; try { return quiz(rnd); } finally { US = false; } };
let J = 0; // small strides through the seed, as in Topic 8
const CH = (id: string, k: keyof typeof T17): GkChapter => { J = (J % 10) + 1; return C(id, IM[k], by(J, T17[k])); };
const CU = (id: string, k: keyof typeof T17): GkChapter => { const c = CH(id, k); return { ...c, us: { intro: IU[k], quiz: C(id, IU[k], usQuiz(by(J + 3, T17[k]))).quiz } }; };
export const CHAPTERS: GkChapter[] = [
  CH("17.1.1", "dm"), CH("17.1.2", "fw"), CH("17.1.3", "rc"),
  CH("17.2.1", "gi"), CH("17.2.2", "oi"), CH("17.2.3", "co"), CH("17.2.4", "ui"),
  CH("17.3.1", "cp"),
  CH("17.4.1", "ue"), CH("17.4.2", "ep"), CH("17.4.3", "mp"),
  CH("17.5.1", "dx"), CH("17.5.2", "wx"),
  CH("17.6.1", "wr"), CH("17.6.2", "td"),
  CU("17.7.1", "ur"), CU("17.7.2", "rw"), CH("17.7.3", "rt"),
  CH("17.8.1", "pi"), CH("17.8.2", "bs"), CH("17.8.3", "fg"),
  CH("17.9.1", "cv"), CH("17.9.2", "cw"),
  CH("17.10.1", "ua"), CU("17.10.2", "ap"),
];
