// Math mode M9, Grade 3 Topic 17
// ==== Topic 17: Step Up to Grade 4. Grade 3 already multiplies a one-digit number by a multiple of 10 within 1000
// (Topic 10), divides within 100 with no remainder (Topics 4, 5), knows fractions as numbers, equal fractions and
// comparing (Topics 12, 13) and right angles in shapes (Topic 15). Topic 17 steps into Grade 4 (Common Core 4.NBT.A.1,
// 4.NBT.B.5, 4.NBT.B.6, 4.OA.A.3, 4.NF.B.3, 4.G.A.1, 4.G.A.2, 4.MD.C.5): a digit is worth 10 times as much one place to
// the left; a one-digit number times a multiple of 100 or 1000; a multiple of 10 times a multiple of 10; a two-digit
// number times a multiple of 10 split by place value (an area model); division with a remainder and what the remainder
// means in a story (one more group, only full groups, the ones left over, how many more fill the last group); adding
// fractions with the same bottom number on strips; a fraction as a sum of unit fractions, and split many ways (with a
// mixed number); points, lines, line segments, rays and angles named by letters; acute, right, obtuse and straight
// angles; an angle as a part of a full turn of 360 degrees; parallel, perpendicular and intersecting lines. The common
// mistakes are the wrong answers: a zero left out or one too many, the digits added, only one part of a split
// multiplied, a remainder as big as the divisor, the remainder forgotten or misread, the bottom numbers added, the
// endpoint letter not first, the vertex letter not in the middle, one part of a turn taken for the whole. Introductions
// use numbers past the questions' ranges (3-digit divisions, ten thousands, sevenths and ninths, ninths of a turn).
// No measurement units (angles are in degrees only). New picture kinds lines, turn, amodel (src/render/art-lines.ts),
// and fbar's second colour (k2). ====
import type { CountPic } from "../../render/art-count";
import type { LFig, LPt } from "../../render/art-lines";
import { ex, type GkChapter, int, NAMES, pick, type Rnd, shuffled, six } from "../gk";
import type { IntroPart, Level, Question } from "../course";
import { numQ, textQ } from "../g1";
import { C, D, re, X } from "./shared";

type Gen = (rnd: Rnd, level: Level) => Question;
type Cand = [number, string];
type TCand = [string, string];
const Q6 = (...f: Gen[]) => (rnd: Rnd): Question[] => six((i, level) => f[i](rnd, level));
const who = (rnd: Rnd) => pick(rnd, NAMES);
const two = (rnd: Rnd) => { const a = who(rnd); return [a, re(() => { const b = who(rnd); return b !== a ? b : undefined; })]; };
/** A number answer: the near mistakes are steps of `u`, never 0 or less. */
const nqU = (level: Level, question: string, n: number, cands: Cand[], right: string, u: number, extra: Partial<Question> = {}) => {
  const how = right.replace(/^\d+\. /, ""), near = [1, -1, 2, -2, 3, -3].map((k): Cand => [n + k * u, `That is ${Math.abs(k * u)} too ${k > 0 ? "many" : "few"}. ${how}`]);
  return numQ(level, question, n, [...cands, ...near].filter(([x]) => x > 0 && Number.isInteger(x)), right, { shuffle: true, ...extra }, 100000);
};
const f = (k: number, n: number) => `${k}/${n}`;
/** "1 part", "3 parts", "1 more part". */
const pt = (k: number, more = "") => `${k} ${more}${k === 1 ? "part" : "parts"}`;
const units = (k: number, n: number) => Array.from({ length: k }, () => f(1, n)).join(" + ");

// ---- 17-1: place value relationships ----
const PLACE = ["ones", "tens", "hundreds", "thousands"];
/** "What is 10 times as much as 70?" (easy: tens; hard: 3 digits with a zero inside) */
const pvTimes = (hard: boolean): Gen => (rnd, level) => {
  const N = hard ? 100 * int(rnd, 1, 9) + int(rnd, 1, 9) : 10 * int(rnd, 2, 9), P = 10 * N;
  const w = `10 times as much moves each digit one place to the left and puts a 0 in the ones place: ${N} becomes ${P}.`;
  const c: Cand[] = [[100 * N, `That is 100 times as much: the digits moved two places. ${w}`], [N + 10, `That adds 10. ${w}`]];
  if (hard) c.unshift([Number(String(N).replace(/0/, "") + "00"), `Each digit moves one place, so the 0 stays between them. ${w}`]);
  else c.push([N / 10, `That is a tenth as much: the digits moved to the right. ${w}`]);
  return nqU(level, `What is 10 times as much as ${N}?`, P, c, `${P}. ${w}`, hard ? 10 : N);
};
/** "400 is 10 times as much as what number?" */
const pvOf: Gen = (rnd, level) => {
  const d = int(rnd, 2, 9), N = 100 * d, n = 10 * d, w = `10 times as much as ${n} is ${N}: ${d} tens become ${d} hundreds. So the number is ${n}.`;
  return nqU(level, `${N} is 10 times as much as what number?`, n, [[10 * N, `${10 * N} is 10 times as much as ${N}, not a tenth of it. ${w}`], [d, `${d} is a hundredth of ${N}. ${w}`], [N - 10, `That takes 10 away. ${w}`]], `${n}. ${w}`, 10);
};
const times = (k: number) => (k === 0 ? "The same" : `${10 ** k} times`);
/** "In 3770, the first 7 is worth how many times as much as the second 7?" (the same digit in two places next to each other) */
const pvSame: Gen = (rnd, level) => {
  const s = re(() => {
    const d = int(rnd, 1, 9), p = int(rnd, 1, 3), ds = [0, 0, 0, 0].map(() => int(rnd, 0, 9));
    ds[3 - p] = d; ds[4 - p] = d;
    if (ds[0] === 0 || ds.filter((x) => x === d).length !== 2) return undefined;
    return { d, p, s: ds.join("") };
  });
  const v = (k: number) => s.d * 10 ** k, w = `The first ${s.d} is in the ${PLACE[s.p]} place: ${v(s.p)}. The second is in the ${PLACE[s.p - 1]} place: ${v(s.p - 1)}. One place to the left is worth 10 times as much.`;
  return textQ(level, `In ${s.s}, the first ${s.d} is worth how many times as much as the second ${s.d}?`, times(1), [[times(2), `100 times is for two places apart; these are next to each other. ${w}`], [times(0), `The same digit is worth more in a place further left. ${w}`], [times(3), `1000 times is for three places apart. ${w}`]], `${times(1)}. ${w}`);
};
/** "The 6 in 6215 is worth how many times as much as the 6 in 2165?" */
const pvTwo: Gen = (rnd, level) => {
  const mk = (d: number, p: number) => re(() => { const ds = [int(rnd, 1, 9), int(rnd, 0, 9), int(rnd, 0, 9), int(rnd, 0, 9)]; ds[3 - p] = d; return ds.filter((x) => x === d).length === 1 ? ds.join("") : undefined; });
  const d = int(rnd, 1, 9), gap = pick(rnd, [1, 2, 2]), p = int(rnd, gap, 3), a = mk(d, p), b = mk(d, p - gap);
  const w = `In ${a} the ${d} is in the ${PLACE[p]} place: ${d * 10 ** p}. In ${b} it is in the ${PLACE[p - gap]} place: ${d * 10 ** (p - gap)}. ${gap} place${gap > 1 ? "s" : ""} to the left is worth ${10 ** gap} times as much.`;
  const c: TCand[] = [1, 2, 3, 0].filter((k) => k !== gap).map((k): TCand => [times(k), k === 0 ? `The same digit is worth more in a place further left. ${w}` : `${times(k)} as much is for ${k} place${k > 1 ? "s" : ""} apart. ${w}`]);
  return textQ(level, `The ${d} in ${a} is worth how many times as much as the ${d} in ${b}?`, times(gap), c, `${times(gap)}. ${w}`);
};
/** "How many tens are in 3400?" */
const pvHow: Gen = (rnd, level) => {
  const tens = pick(rnd, [true, false]), N = tens ? 10 * int(rnd, 101, 999) : 100 * int(rnd, 11, 99), u = tens ? 10 : 100, n = N / u, U = tens ? "tens" : "hundreds";
  const w = `${N} is ${n} ${U}: ${n} ${X} ${u} = ${N}.`;
  return nqU(level, `How many ${U} are in ${N}?`, n, [[Math.floor(N / u) % 10, `${Math.floor(N / u) % 10} is only the ${U} digit; count all the ${U}, the ones in the bigger places too. ${w}`], [tens ? Math.floor(N / 100) : Math.floor(N / 1000), `That counts the ${tens ? "hundreds" : "thousands"}. ${w}`], [N, `${N} counts ones. ${w}`]], `${n}. ${w}`, 1);
};

// ---- 17-2: patterns with multiples of 10 and 100 ----
const ab = (rnd: Rnd, zero?: boolean) => re((): [number, number] | undefined => { const a = int(rnd, 2, 9), b = int(rnd, 2, 9); return a !== b && (zero === undefined || ((a * b) % 10 === 0) === zero) ? [a, b] : undefined; });
const hund = (a: number, b: number) => `${a} ${X} ${b} = ${a * b}, so ${a} ${X} ${100 * b} is ${a * b} hundreds: ${100 * a * b}.`;
const hSlips = (a: number, b: number, w: string): Cand[] => [[10 * a * b, `That is ${a * b} tens; ${100 * b} is ${b} hundreds, so the product is ${a * b} hundreds. ${w}`], [1000 * a * b, `One zero too many: that is ${a * b} thousands. ${w}`], [a + 100 * b, `That adds ${a} and ${100 * b}; multiply instead. ${w}`]];
/** "Find the pattern: 6 × 7 = 42, 6 × 70 = 420, 6 × 700 = ___." */
const mpPat: Gen = (rnd, level) => {
  const [a, b] = ab(rnd, false), P = 100 * a * b, w = `Each time the factor is 10 times as much, so is the product: ${a * b}, ${10 * a * b}, ${P}.`;
  return nqU(level, `Find the pattern: ${a} ${X} ${b} = ${a * b}, ${a} ${X} ${10 * b} = ${10 * a * b}, ${a} ${X} ${100 * b} = ___. What number goes in the blank?`, P, hSlips(a, b, w), `${P}. ${w}`, 100);
};
/** "What is 8 × 500?" */
const mpProd: Gen = (rnd, level) => {
  const [a, b] = ab(rnd, pick(rnd, [false, true])), P = 100 * a * b, w = hund(a, b);
  return nqU(level, `What is ${a} ${X} ${100 * b}?`, P, hSlips(a, b, w), `${P}. ${w}`, 100);
};
/** "___ × 600 = 4800. What number goes in the blank?" */
const mpFirst: Gen = (rnd, level) => {
  const [a, b] = ab(rnd), m = 100 * b, P = a * m, w = `___ ${X} ${b} hundreds = ${a * b} hundreds, and ${a} ${X} ${b} = ${a * b}: the blank is ${a}.`;
  return nqU(level, `___ ${X} ${m} = ${P}. What number goes in the blank?`, a, [[10 * a, `${10 * a} ${X} ${m} = ${10 * P}. ${w}`], [b, `${b} ${X} ${m} = ${b * m}. ${w}`], [a + 1, `${a + 1} ${X} ${m} = ${(a + 1) * m}. ${w}`], [a - 1, `${a - 1} ${X} ${m} = ${(a - 1) * m}. ${w}`]], `${a}. ${w}`, 1);
};
/** "7 × ___ = 3500. What number goes in the blank?" */
const mpSecond: Gen = (rnd, level) => {
  const [a, b] = ab(rnd), m = 100 * b, P = a * m, w = `${a} ${X} ${b} = ${a * b}, and ${P} is ${a * b} hundreds, so the blank is ${b} hundreds: ${m}.`;
  return nqU(level, `${a} ${X} ___ = ${P}. What number goes in the blank?`, m, [[b, `${a} ${X} ${b} is only ${a * b}. ${w}`], [10 * b, `${a} ${X} ${10 * b} is only ${10 * a * b}. ${w}`], [1000 * b, `${a} ${X} ${1000 * b} is ${1000 * a * b}. ${w}`]], `${m}. ${w}`, 100);
};
const zeros = (n: number) => { let z = 0; while (n % 10 === 0) { n /= 10; z++; } return z; };
/** "How many zeros are at the end of 5 × 4000?" */
const mpZeros: Gen = (rnd, level) => {
  const [a, b] = ab(rnd, pick(rnd, [true, true, false])), m = 1000 * b, P = a * m, Z = zeros(P);
  const w = `${a} ${X} ${b} = ${a * b}, so ${a} ${X} ${m} is ${a * b} thousands: ${P}, with ${Z} zeros at the end.`;
  const c: Cand[] = [[Z + 3, `That counts the zeros of ${m} twice. ${w}`], [3, `3 are the zeros of ${m}, but ${a} ${X} ${b} = ${a * b} ${Z > 3 ? "ends in 0 too" : "adds none"}. ${w}`], [Z + 1, `${Z + 1} is one zero too many. ${w}`], [Z - 1, `${Z - 1} is one zero too few. ${w}`], [2, `Thousands have 3 zeros. ${w}`]];
  return nqU(level, `How many zeros are at the end of ${a} ${X} ${m}?`, Z, c, `${Z}. ${w}`, 1);
};
type Story = (n: string, a: number, m: number) => string;
const MP_STORY: Story[] = [
  (_, a, m) => `A train carries ${m} people on each trip. It makes ${a} trips. How many people does it carry in all?`,
  (n, a, m) => `A shop sells boxes of ${m} paper cranes. ${n} buys ${a} boxes. How many paper cranes does ${n} buy?`,
  (_, a, m) => `Each lantern string has ${m} lanterns. The festival hangs ${a} strings. How many lanterns hang in all?`,
];
const mpStory: Gen = (rnd, level) => {
  const [a, b] = ab(rnd), P = 100 * a * b, w = hund(a, b);
  return nqU(level, pick(rnd, MP_STORY)(who(rnd), a, 100 * b), P, [...hSlips(a, b, w), [P + 100 * b, `That is ${a + 1} groups: one too many. ${w}`]], `${P}. ${w}`, 100);
};

// ---- 17-3: two multiples of ten ----
const tt = (a: number, b: number) => `${a} tens ${X} ${b} tens = ${a} ${X} ${b} hundreds = ${a * b} hundreds, so ${10 * a} ${X} ${10 * b} = ${100 * a * b}.`;
const tSlips = (a: number, b: number, w: string): Cand[] => [[10 * a * b, `One zero left out: tens times tens make hundreds, so write two zeros. ${w}`], [1000 * a * b, `One zero too many: the product is ${a * b} hundreds. ${w}`], [10 * (a + b), `That adds ${10 * a} and ${10 * b}; multiply instead. ${w}`]];
const tpair = (rnd: Rnd, lv: "small" | "big" | "zero") => re((): [number, number] | undefined => {
  const a = int(rnd, 2, 9), b = int(rnd, 2, 9), p = a * b;
  if (a === b) return undefined;
  return lv === "zero" ? (p % 10 === 0 ? [a, b] : undefined) : p % 10 !== 0 && (lv === "small" ? p <= 30 : p >= 32) ? [a, b] : undefined;
});
/** "What is 20 × 40?" (hard: the fact ends in 0) */
const mtProd = (lv: "small" | "zero"): Gen => (rnd, level) => {
  const [a, b] = tpair(rnd, lv), P = 100 * a * b, w = lv === "zero" ? `${a} ${X} ${b} = ${a * b}, which ends in 0 already. ${tt(a, b)} Keep that zero and write two more.` : tt(a, b);
  return nqU(level, `What is ${10 * a} ${X} ${10 * b}?`, P, tSlips(a, b, w), `${P}. ${w}`, 100);
};
/** "30 × 50 is 3 tens × 5 tens. How many hundreds is that?" */
const mtHund: Gen = (rnd, level) => {
  const [a, b] = tpair(rnd, "small"), w = `A ten times a ten is a hundred, so ${a} tens ${X} ${b} tens is ${a} ${X} ${b} = ${a * b} hundreds.`;
  return nqU(level, `${10 * a} ${X} ${10 * b} is ${a} tens ${X} ${b} tens. How many hundreds is that?`, a * b, [[100 * a * b, `${100 * a * b} is the product; count it in hundreds. ${w}`], [a + b, `${a} + ${b} adds; multiply. ${w}`], [10 * a * b, `Tens times tens are hundreds, not tens. ${w}`]], `${a * b}. ${w}`, 1);
};
/** "Use the fact 6 × 8 = 48. What is 60 × 80?" */
const mtFact: Gen = (rnd, level) => {
  const [a, b] = tpair(rnd, "big"), P = 100 * a * b, w = tt(a, b);
  return nqU(level, `Use the fact ${a} ${X} ${b} = ${a * b}. What is ${10 * a} ${X} ${10 * b}?`, P, tSlips(a, b, w), `${P}. ${w}`, 100);
};
/** "___ × 70 = 2800. What number goes in the blank?" */
const mtBlank: Gen = (rnd, level) => {
  const [a, b] = tpair(rnd, pick(rnd, ["big", "zero"])), P = 100 * a * b, w = `${P} is ${a * b} hundreds, and ${a} ${X} ${b} = ${a * b}: ${a} tens ${X} ${b} tens. The blank is ${10 * a}.`;
  return nqU(level, `___ ${X} ${10 * b} = ${P}. What number goes in the blank?`, 10 * a, [[a, `${a} ${X} ${10 * b} is only ${10 * a * b}. ${w}`], [100 * a, `${100 * a} ${X} ${10 * b} is ${1000 * a * b}. ${w}`]], `${10 * a}. ${w}`, 10);
};
const MT_STORY: Story[] = [
  (_, a, m) => `A theater has ${a} rows with ${m} seats in each row. How many seats are there?`,
  (_, a, m) => `A box holds ${m} crayons. A school orders ${a} boxes. How many crayons does the school order?`,
  (n, a, m) => `${n} folds ${m} paper stars each day for ${a} days. How many paper stars does ${n} fold?`,
];
const mtStory: Gen = (rnd, level) => {
  const [a, b] = tpair(rnd, pick(rnd, ["big", "zero"])), P = 100 * a * b, w = tt(a, b);
  return nqU(level, pick(rnd, MT_STORY)(who(rnd), 10 * a, 10 * b), P, tSlips(a, b, w), `${P}. ${w}`, 100);
};

// ---- 17-4: a two-digit number times a multiple of ten ----
const tn = (rnd: Rnd, n0: number, n1: number, b0: number, b1: number) => re((): [number, number] | undefined => { const n = int(rnd, n0, n1), b = int(rnd, b0, b1); return n % 10 ? [n, 10 * b] : undefined; });
const split = (n: number, m: number) => { const t = n - (n % 10), o = n % 10; return `${n} = ${t} + ${o}. ${t} ${X} ${m} = ${t * m} and ${o} ${X} ${m} = ${o * m}; together ${t * m + o * m}.`; };
const nSlips = (n: number, m: number, w: string): Cand[] => { const t = n - (n % 10), o = n % 10; return [[t * m, `That is only ${t} ${X} ${m}, the tens part. ${w}`], [o * m, `That is only ${o} ${X} ${m}, the ones part. ${w}`], [(n * m) / 10, `A zero is left out: ${m} is ${m / 10} tens. ${w}`], [t * m + o, `The ${o} ones were added, not multiplied by ${m}. ${w}`]]; };
/** "What is 12 × 30?" (hard: larger numbers) */
const tmProd = (big: boolean): Gen => (rnd, level) => {
  const [n, m] = big ? tn(rnd, 31, 99, 2, 9) : tn(rnd, 11, 29, 2, 4), P = n * m, w = split(n, m);
  return nqU(level, `What is ${n} ${X} ${m}?`, P, nSlips(n, m, w), `${P}. ${w}`, 10);
};
/** "To find 23 × 40, add 20 × 40 = 800 and 3 × 40 = ___. What number goes in the blank?" */
const tmPart: Gen = (rnd, level) => {
  const [n, m] = tn(rnd, 21, 99, 2, 9), t = n - (n % 10), o = n % 10, w = `${o} ${X} ${m / 10} = ${o * m / 10}, so ${o} ${X} ${m} is ${o * m / 10} tens: ${o * m}.`;
  return nqU(level, `To find ${n} ${X} ${m}, add ${t} ${X} ${m} = ${t * m} and ${o} ${X} ${m} = ___. What number goes in the blank?`, o * m, [[(o * m) / 10, `A zero is left out: ${m} is ${m / 10} tens. ${w}`], [o + m, `That adds ${o} and ${m}. ${w}`], [10 * o * m, `One zero too many. ${w}`]], `${o * m}. ${w}`, 10);
};
/** "The area model splits 34 × 60 into two parts. What is 34 × 60?" */
const tmModel: Gen = (rnd, level) => {
  const [n, m] = tn(rnd, 21, 79, 3, 9), t = n - (n % 10), o = n % 10, P = n * m, w = `The two parts are ${t * m} and ${o * m}, so ${n} ${X} ${m} = ${t * m} + ${o * m} = ${P}.`;
  const pic: CountPic = { kind: "amodel", top: [t, o], side: m, show: [t * m, o * m] };
  return nqU(level, `The area model splits ${n} ${X} ${m} into two parts. What is ${n} ${X} ${m}?`, P, [[t * m, `That is only the bigger part. ${w}`], [o * m, `That is only the smaller part. ${w}`], [t * m + o, `The ${o} is the width of a part; its part is ${o * m}. ${w}`]], `${P}. ${w}`, 10, { pic });
};
/** "Which is equal to 56 × 70?" */
const tmWhich: Gen = (rnd, level) => {
  const [n, m] = tn(rnd, 21, 99, 2, 9), t = n - (n % 10), o = n % 10, R = `(${t} ${X} ${m}) + (${o} ${X} ${m})`, w = `Split ${n} into ${t} and ${o}, and multiply each part by ${m}: ${t * m} + ${o * m} = ${n * m}.`;
  return textQ(level, `Which is equal to ${n} ${X} ${m}?`, R, [[`(${t} ${X} ${m}) + ${o}`, `The ${o} ones must be multiplied by ${m} too. ${w}`], [`(${t} ${X} ${m / 10}) + (${o} ${X} ${m / 10})`, `${m / 10} is not ${m}: this is ${n} ${X} ${m / 10}. ${w}`], [`(${t / 10} ${X} ${m}) + (${o} ${X} ${m})`, `${t / 10} is not ${t}: ${n} has ${t / 10} tens. ${w}`]], `${R}. ${w}`);
};
const TM_STORY: Story[] = [
  (_, n, m) => `A school orders ${n} boxes of pencils. Each box holds ${m} pencils. How many pencils does the school order?`,
  (_, n, m) => `A farmer plants ${n} rows of rice with ${m} plants in each row. How many plants are there?`,
  (s, n, m) => `${s} saves ${m} coins each week for ${n} weeks. How many coins does ${s} save?`,
];
const tmStory: Gen = (rnd, level) => {
  const [n, m] = tn(rnd, 21, 99, 2, 9), P = n * m, w = split(n, m);
  return nqU(level, pick(rnd, TM_STORY)(who(rnd), n, m), P, nSlips(n, m, w), `${P}. ${w}`, 10);
};

// ---- 17-5: division with remainders ----
type Dv = { N: number; d: number; q: number; r: number };
const dv = (rnd: Rnd, lo: number, hi: number, d0 = 3, d1 = 9): Dv => re(() => { const d = int(rnd, d0, d1), q = int(rnd, 2, 12), r = int(rnd, 1, d - 1), N = q * d + r; return N >= lo && N <= hi && N >= 10 ? { N, d, q, r } : undefined; });
const R = (q: number, r: number) => `${q} R ${r}`;
const dvWhy = ({ N, d, q, r }: Dv) => `${q} ${X} ${d} = ${q * d}, and ${q + 1} ${X} ${d} = ${(q + 1) * d} is more than ${N}. ${N} ${"−"} ${q * d} = ${r} is left: ${R(q, r)}.`;
/** "What is 17 ÷ 5?" */
const dvDiv = (lo: number, hi: number): Gen => (rnd, level) => {
  const v = dv(rnd, lo, hi), { N, d, q, r } = v, w = dvWhy(v);
  const c: TCand[] = [[R(q - 1, r + d), `The remainder ${r + d} is not less than ${d}: one more group of ${d} fits. ${w}`], [R(q, d - r), `${d - r} more would make another group; the remainder is what is left. ${w}`], [R(q, r + 1), `${q} ${X} ${d} = ${q * d}, and ${N} ${"−"} ${q * d} is ${r}. ${w}`], [R(q + 1, r), `${q + 1} groups of ${d} make ${(q + 1) * d}, more than ${N}. ${w}`]];
  return textQ(level, `What is ${N} ${D} ${d}?`, R(q, r), c.filter(([o]) => !o.startsWith("0 ")), `${R(q, r)}. ${w}`);
};
/** "What is the remainder when 29 is divided by 4?" */
const dvRem: Gen = (rnd, level) => {
  const v = dv(rnd, 20, 60), { N, d, q, r } = v, w = dvWhy(v);
  return nqU(level, `What is the remainder when ${N} is divided by ${d}?`, r, [[q, `${q} is how many groups of ${d}; the remainder is what is left. ${w}`], [r + d, `A remainder of ${r + d} is not less than ${d}: one more group fits. ${w}`], [d - r, `${d - r} more would make another group. ${w}`]], `${r}. ${w}`, 1);
};
/** "37 ÷ 6 = 6 R 1. Which multiplication checks it?" */
const dvCheck: Gen = (rnd, level) => {
  const { N, d, q, r } = dv(rnd, 30, 99), R0 = `${d} ${X} ${q} + ${r} = ${N}`, w = `Multiply the quotient by the divisor, then add the remainder: ${d} ${X} ${q} = ${q * d}, and ${q * d} + ${r} = ${N}.`;
  const c: TCand[] = [[`${d} ${X} ${q} = ${N}`, `${d} ${X} ${q} is ${q * d}: the remainder must be added. ${w}`], [`${d} ${X} ${q + r} = ${N}`, `The remainder is added after multiplying, not to the quotient. ${w}`],
    d + q + r === N ? [`${d} ${X} ${q - 1} + ${r} = ${N}`, `That is one group too few. ${w}`] : [`${d} + ${q} + ${r} = ${N}`, `Groups of ${d} are found by multiplying. ${w}`]];
  return textQ(level, `${N} ${D} ${d} = ${R(q, r)}. Which multiplication checks it?`, R0, c, `${R0}. ${w}`);
};
/** "___ ÷ 6 = 7 R 4. What number goes in the blank?" */
const dvBlank: Gen = (rnd, level) => {
  const { N, d, q, r } = dv(rnd, 30, 99), w = `${q} groups of ${d} are ${q * d}, and ${r} more are left: ${q * d} + ${r} = ${N}.`;
  return nqU(level, `___ ${D} ${d} = ${R(q, r)}. What number goes in the blank?`, N, [[q * d, `${q * d} ${D} ${d} = ${q} with nothing left: add the remainder. ${w}`], [q * d - r, `The remainder is added, not taken away. ${w}`], [(q + 1) * d + r, `That is ${q + 1} groups of ${d} and ${r} more. ${w}`]], `${N}. ${w}`, 1);
};
/** "Which division has a remainder of 3?" */
const dvWhich: Gen = (rnd, level) => {
  const t = int(rnd, 1, 4), right = re(() => { const v = dv(rnd, 20, 99, t + 2); return v.r === t ? v : undefined; });
  const wr = (rs: Set<number>) => re(() => { const d = int(rnd, 3, 9), N = int(rnd, 20, 99); return N % d !== t && !rs.has(N) ? { N, d } : undefined; });
  const seen = new Set([right.N]), ws = [0, 1, 2].map(() => { const x = wr(seen); seen.add(x.N); return x; });
  const s = (x: { N: number; d: number }) => `${x.N} ${D} ${x.d}`, w = `${s(right)} = ${R(right.q, t)}.`;
  return textQ(level, `Which division has a remainder of ${t}?`, s(right), ws.map((x): TCand => [s(x), `${s(x)} = ${Math.floor(x.N / x.d)}${x.N % x.d ? ` R ${x.N % x.d}` : ""}: its remainder is ${x.N % x.d}, not ${t}. ${w}`]), `${s(right)}. ${w}`);
};

// ---- 17-5: what the remainder means in a story ----
const UP: ((N: number, d: number, n: string) => string)[] = [
  (N, d) => `${N} children go on a trip. Each van holds ${d} children. How many vans are needed to take all the children?`,
  (N, d) => `A baker has ${N} buns. Each box holds ${d} buns. How many boxes does the baker need to pack all the buns?`,
  (N, d) => `${N} people wait for the boat. The boat takes ${d} people on each trip. How many trips does the boat make to take everyone?`,
];
const DOWN: ((N: number, d: number, n: string) => string)[] = [
  (N, d, n) => `${n} has ${N} stickers and puts ${d} stickers on each page. How many pages are full?`,
  (N, d, n) => `${n} has ${N} beads. Each bracelet needs ${d} beads. How many bracelets can ${n} make?`,
  (N, d) => `${N} lanterns are hung in rows of ${d}. How many full rows are there?`,
];
const LEFT: ((N: number, d: number, n: string) => string)[] = [
  (N, d, n) => `${n} shares ${N} marbles equally among ${d} friends, as many as possible each. How many marbles are left over?`,
  (N, d) => `${N} cards are dealt equally to ${d} players, as many as possible each. How many cards are left over?`,
];
/** One more group: everyone needs a place. */
const wpUp = (lo: number, hi: number): Gen => (rnd, level) => {
  const v = dv(rnd, lo, hi), { N, d, q, r } = v, w = `${N} ${D} ${d} = ${R(q, r)}: ${q} groups of ${d} and ${r} left over. The ${r} left over need one more, so ${q + 1}.`;
  return nqU(level, pick(rnd, UP)(N, d, who(rnd)), q + 1, [[q, `${q} leaves ${r} behind. ${w}`], [r, `${r} is how many are left over. ${w}`], [q + 2, `One too many. ${w}`]], `${q + 1}. ${w}`, 1);
};
/** Only full groups count. */
const wpDown: Gen = (rnd, level) => {
  const v = dv(rnd, 20, 60), { N, d, q, r } = v, w = `${N} ${D} ${d} = ${R(q, r)}: ${q} full groups of ${d}; the ${r} left over are not enough for another.`;
  return nqU(level, pick(rnd, DOWN)(N, d, who(rnd)), q, [[q + 1, `The last one would have only ${r}: it is not full. ${w}`], [r, `${r} is how many are left over. ${w}`], [q - 1, `One too few. ${w}`]], `${q}. ${w}`, 1);
};
/** The remainder itself. */
const wpLeft: Gen = (rnd, level) => {
  const v = dv(rnd, 30, 80), { N, d, q, r } = v, w = `${N} ${D} ${d} = ${R(q, r)}: each gets ${q}, and ${r} are left over.`;
  return nqU(level, pick(rnd, LEFT)(N, d, who(rnd)), r, [[q, `${q} is how many each one gets. ${w}`], [d - r, `${d - r} more would give each one more. ${w}`], [r + 1, `${q} ${X} ${d} = ${q * d}, and ${N} ${"−"} ${q * d} = ${r}. ${w}`], [d, `${d} is how many share. ${w}`]], `${r}. ${w}`, 1);
};
/** How many more fill the last group. */
const wpMore: Gen = (rnd, level) => {
  const v = re(() => { const x = dv(rnd, 30, 99, 5, 9); return x.d - x.r !== x.r ? x : undefined; }), { N, d, q, r } = v, w = `${N} ${D} ${d} = ${R(q, r)}: ${q} full vans, and ${r} ${r === 1 ? "child" : "children"} in the last van. It holds ${d}, so ${d} ${"−"} ${r} = ${d - r} more could ride.`;
  return nqU(level, `${N} children go on a trip. Each van holds ${d} children. The vans are filled one by one. How many more children could ride in the last van?`, d - r, [[r, `${r} children are in the last van. ${w}`], [q, `${q} is how many full vans there are. ${w}`], [d, `${d} is all the seats of a van. ${w}`]], `${d - r}. ${w}`, 1);
};
/** Two steps: one more group, then its cost. */
const wpCost: Gen = (rnd, level) => {
  const v = dv(rnd, 20, 50, 3, 6), { N, d, q, r } = v, c = int(rnd, 3, 9), P = (q + 1) * c, w = `${N} ${D} ${d} = ${R(q, r)}, so ${q + 1} boats are needed for everyone. ${q + 1} ${X} ${c} = ${P}.`;
  return nqU(level, `${N} children go rowing. Each boat holds ${d} children. Each boat costs ${c} dollars. How many dollars do the boats cost?`, P, [[q * c, `${q} boats leave ${r} children behind. ${w}`], [(q + 1) + c, `Multiply the boats by the cost of each. ${w}`], [(q + 2) * c, `That pays for one boat too many. ${w}`]], `${P}. ${w}`, c);
};

// ---- 17-6: adding fractions on strips ----
const DEN = [3, 4, 5, 6, 8, 10, 12];
const fSlips = (a: number, b: number, n: number, w: string): TCand[] => [[f(a + b, 2 * n), `Only the top numbers are added: the parts stay ${n}ths of the same whole. ${w}`], [f(Math.abs(a - b), n), `That subtracts; add the parts. ${w}`], [f(a + b + 1, n), `That is one part too many. ${w}`], [f(a * b, n), `That multiplies; add the parts. ${w}`]];
const addW = (a: number, b: number, n: number) => `${pt(a)} and ${pt(b, "more ")} of the same size are ${pt(a + b)}: ${f(a + b, n)}.`;
/** "The bar shows 2/6 and 3/6 more. What is 2/6 + 3/6?" */
const afBar: Gen = (rnd, level) => {
  const [a, b, n] = re((): number[] | undefined => { const n = pick(rnd, DEN), a = int(rnd, 1, n - 2), b = int(rnd, 1, n - 1 - a); return a !== b ? [a, b, n] : undefined; }), w = addW(a, b, n);
  return textQ(level, `The bar shows ${f(a, n)} and ${f(b, n)} more. What is ${f(a, n)} + ${f(b, n)}?`, f(a + b, n), fSlips(a, b, n, w).filter(([o]) => !o.startsWith("0/")), `${f(a + b, n)}. ${w}`, { pic: { kind: "fbar", bars: [{ n, k: a, k2: b }] } });
};
/** "What is 1/5 + 1/5 + 1/5?" */
const afUnits: Gen = (rnd, level) => {
  const n = pick(rnd, DEN), k = int(rnd, 2, Math.min(4, n - 1)), w = `${k} parts of ${f(1, n)} are ${f(k, n)}.`;
  return textQ(level, `What is ${units(k, n)}?`, f(k, n), [[f(k, k * n), `Only the top numbers are added: each part is still ${f(1, n)}. ${w}`], [f(1, n), `That is one part; there are ${k}. ${w}`], [f(k + 1, n), `That is one part too many. ${w}`]], `${f(k, n)}. ${w}`);
};
/** "3/8 + ___ = 7/8. What fraction goes in the blank?" */
const afMiss: Gen = (rnd, level) => {
  const n = pick(rnd, DEN), s = int(rnd, 3, n - 1), a = int(rnd, 1, s - 1), w = `${s} parts take away ${a} parts leave ${s - a} parts: ${f(a, n)} + ${f(s - a, n)} = ${f(s, n)}.`;
  return textQ(level, `${f(a, n)} + ___ = ${f(s, n)}. What fraction goes in the blank?`, f(s - a, n), [[f(s + a, n), `That adds; find the part that is missing. ${w}`], [f(s, n), `${f(s, n)} is the sum. ${w}`], [f(s - a, 2 * n), `The parts keep their size: ${n}ths. ${w}`], [f(s - a + 1, n), `That is one part too many. ${w}`]].filter(([o]) => o !== f(s - a, n) && o !== f(a, n)), `${f(s - a, n)}. ${w}`);
};
/** "Which sum makes one whole?" */
const afWhole: Gen = (rnd, level) => {
  const n = pick(rnd, DEN.filter((x) => x >= 5)), a = int(rnd, 1, n - 3), s = (x: number, y: number) => `${f(x, n)} + ${f(y, n)}`, R0 = s(a, n - a), w = `One whole is ${f(n, n)}: ${pt(a)} and ${pt(n - a)} make ${pt(n)}.`;
  return textQ(level, "Which sum makes one whole?", R0, [[s(a, n - a - 1), `${a} + ${n - a - 1} is ${n - 1} parts: one less than a whole. ${w}`], [s(a, n - a + 1), `${a} + ${n - a + 1} is ${n + 1} parts: more than a whole. ${w}`], [s(a + 1, n - a + 1), `That is ${n + 2} parts: more than a whole. ${w}`]], `${R0}. ${w}`);
};
const AF_STORY: ((n: string, a: string, b: string) => string)[] = [
  (n, a, b) => `${n} paints ${a} of a fence in the morning and ${b} of it in the afternoon. How much of the fence has ${n} painted?`,
  (_, a, b) => `A class reads ${a} of a book on Monday and ${b} of it on Tuesday. How much of the book has the class read?`,
  (n, a, b) => `${n} fills ${a} of a jar with red beads and ${b} of it with blue beads. How much of the jar is full?`,
];
const afStory: Gen = (rnd, level) => {
  const [a, b, n] = re((): number[] | undefined => { const n = pick(rnd, DEN.filter((x) => x >= 5)), a = int(rnd, 1, n - 2), b = int(rnd, 1, n - 1 - a); return a !== b ? [a, b, n] : undefined; }), w = addW(a, b, n);
  return textQ(level, pick(rnd, AF_STORY)(who(rnd), f(a, n), f(b, n)), f(a + b, n), fSlips(a, b, n, w).filter(([o]) => !o.startsWith("0/")), `${f(a + b, n)}. ${w}`);
};
/** "A pizza is cut into 8 equal slices. Ana eats 2/8 of it and Ben eats 3/8 of it. How much of the pizza is left?" */
const afLeft: Gen = (rnd, level) => {
  const [a, b, n] = re((): number[] | undefined => { const n = pick(rnd, [6, 8, 10, 12]), a = int(rnd, 1, n - 3), b = int(rnd, 1, n - 2 - a); return a !== b ? [a, b, n] : undefined; }), [p, q] = two(rnd), L = n - a - b;
  const w = `They eat ${f(a + b, n)}. The whole pizza is ${f(n, n)}, so ${f(L, n)} is left.`;
  return textQ(level, `A pizza is cut into ${n} equal slices. ${p} eats ${f(a, n)} of it and ${q} eats ${f(b, n)} of it. How much of the pizza is left?`, f(L, n), [[f(a + b, n), `${f(a + b, n)} is what they eat. ${w}`], [f(n - a, n), `${q} ate some too. ${w}`], [f(L, 2 * n), `The slices are ${n}ths of the pizza. ${w}`], [f(L + 1, n), `That is one slice too many. ${w}`], [f(a, n), `That is only what ${p} eats. ${w}`], [f(b, n), `That is only what ${q} eats. ${w}`]].filter(([o]) => o !== f(L, n)), `${f(L, n)}. ${w}`);
};

// ---- 17-7: unit fractions ----
/** "Which sum of unit fractions is equal to 3/5?" */
const ufWhich: Gen = (rnd, level) => {
  const n = pick(rnd, DEN), k = int(rnd, 2, Math.min(4, n - 1)), w = `${f(k, n)} is ${k} parts of ${f(1, n)}: ${units(k, n)}.`;
  return textQ(level, `Which sum of unit fractions is equal to ${f(k, n)}?`, units(k, n), [[units(k - 1, n), `That is only ${k - 1} parts: ${f(k - 1, n)}. ${w}`], [units(k + 1, n), `That is ${k + 1} parts: ${f(k + 1, n)}. ${w}`], [`${f(k, n)} + ${f(1, n)}`, `That is ${f(k + 1, n)}, and ${f(k, n)} is not a unit fraction. ${w}`]], `${units(k, n)}. ${w}`);
};
/** "How many 1/8 are in 5/8?" */
const ufHow: Gen = (rnd, level) => {
  const n = pick(rnd, DEN), k = int(rnd, 2, n - 1), w = `${f(k, n)} is ${k} parts, each ${f(1, n)}.`;
  return nqU(level, `How many ${f(1, n)} are in ${f(k, n)}?`, k, [[n, `${n} is how many parts make the whole. ${w}`], [k + 1, `One too many. ${w}`], [k - 1, `One too few. ${w}`]], `${k}. ${w}`, 1);
};
/** "The shaded part is made of unit fractions. Which sum shows it?" (a bar with each part labelled) */
const ufBar: Gen = (rnd, level) => {
  const n = pick(rnd, [3, 4, 5, 6, 8]), k = int(rnd, 2, Math.min(3, n - 1)), w = `${k} parts are shaded, each ${f(1, n)}: ${units(k, n)} = ${f(k, n)}.`;
  return textQ(level, "The shaded part is made of unit fractions. Which sum shows it?", units(k, n), [[units(k + 1, n), `That counts one part too many. ${w}`], [units(k, k), `Each part is ${f(1, n)}: the bar is cut into ${n}. ${w}`], [units(n - k, n), `That counts the parts that are not shaded. ${w}`], [units(k - 1, n), `That counts one part too few. ${w}`]].filter(([o]) => o !== units(k, n) && o !== ""), `${units(k, n)}. ${w}`, { pic: { kind: "fbar", bars: [{ n, k, lab: true }] } });
};
/** "Which unit fraction is added again and again to make 5/12?" */
const ufUnit: Gen = (rnd, level) => {
  const n = pick(rnd, DEN.filter((x) => x >= 5)), k = re(() => { const k = int(rnd, 2, n - 1); return k !== n - 1 || n > 5 ? k : undefined; }), w = `${f(k, n)} is ${k} parts of size ${f(1, n)}: ${f(1, n)} added ${k} times.`;
  return textQ(level, `Which unit fraction is added again and again to make ${f(k, n)}?`, f(1, n), [[f(1, k), `The top number counts the parts; their size is 1 over the bottom number. ${w}`], [f(k, n), `${f(k, n)} is the whole sum, and it is not a unit fraction. ${w}`], [f(1, n + 1), `A unit fraction of ${f(k, n)} has the same bottom number, ${n}. ${w}`]], `${f(1, n)}. ${w}`);
};
/** "1/3 + 1/3 + 1/3 + 1/3 is more than one whole. What fraction is it?" */
const ufMore: Gen = (rnd, level) => {
  const n = pick(rnd, [2, 3, 4, 5, 6]), k = n + int(rnd, 1, 3), w = `${k} parts of ${f(1, n)} are ${f(k, n)}: ${f(n, n)} is one whole, and ${k - n} more.`;
  return textQ(level, `${units(k, n)} is more than one whole. What fraction is it?`, f(k, n), [[f(k, k * n), `Only the top numbers are added: each part stays ${f(1, n)}. ${w}`], [f(n, k), `The top and bottom numbers are swapped: that is less than one whole. ${w}`], [f(k - n, n), `That leaves out the whole. ${w}`]], `${f(k, n)}. ${w}`);
};
/** "A pizza has 8 equal slices. Ana, Ben and Mia each eat 1 slice. What fraction of the pizza do they eat together?" */
const ufStory: Gen = (rnd, level) => {
  const n = pick(rnd, [6, 8, 10, 12]), k = int(rnd, 2, 4), ns = shuffled(rnd, NAMES).slice(0, k), list = ns.length === 2 ? ns.join(" and ") : `${ns.slice(0, -1).join(", ")} and ${ns[k - 1]}`;
  const w = `Each slice is ${f(1, n)}: ${units(k, n)} = ${f(k, n)}.`;
  return textQ(level, `A pizza has ${n} equal slices. ${list} each eat 1 slice. What fraction of the pizza do they eat together?`, f(k, n), [[f(k, k * n), `Only the top numbers are added: each slice stays ${f(1, n)}. ${w}`], [f(1, n), `That is one slice; there are ${k}. ${w}`], [f(n - k, n), `That is what is left. ${w}`], [f(k + 1, n), `That is one slice too many. ${w}`], [f(k - 1, n), `That is one slice too few. ${w}`]].filter(([o]) => o !== f(k, n)), `${f(k, n)}. ${w}`);
};

// ---- 17-7: decompose many ways ----
const sumOf = (...ks: number[]) => (n: number) => ks.map((k) => f(k, n)).join(" + ");
/** "5/8 = 2/8 + ___. What fraction goes in the blank?" */
const dmBlank: Gen = (rnd, level) => {
  const n = pick(rnd, DEN.filter((x) => x >= 5)), k = int(rnd, 3, n - 1), a = int(rnd, 1, k - 1), w = `${pt(k)} are ${pt(a)} and ${pt(k - a, "more ")}: ${f(a, n)} + ${f(k - a, n)}.`;
  return textQ(level, `${f(k, n)} = ${f(a, n)} + ___. What fraction goes in the blank?`, f(k - a, n), [[f(k + a, n), `That adds; find the part that is missing. ${w}`], [f(k, n), `${f(k, n)} is the whole fraction. ${w}`], [f(k - a + 1, n), `That is one part too many. ${w}`], [f(k - a - 1, n), `That is one part too few. ${w}`], [f(k - a, 2 * n), `The parts stay ${n}ths. ${w}`]].filter(([o]) => o !== f(k - a, n) && o !== f(a, n) && !o.startsWith("0/")), `${f(k - a, n)}. ${w}`);
};
/** "Which is another way to write 4/6?" */
const dmOther: Gen = (rnd, level) => {
  const n = pick(rnd, DEN.filter((x) => x >= 5)), k = int(rnd, 3, n - 1), a = int(rnd, 1, k - 1), R0 = sumOf(a, k - a)(n), w = `${pt(a)} and ${pt(k - a)} are ${pt(k)}: ${R0} = ${f(k, n)}.`;
  const c: TCand[] = [[sumOf(a, k - a + 1)(n), `That is ${k + 1} parts. ${w}`], [sumOf(a, k - a - 1)(n), `That is ${k - 1} parts. ${w}`], [sumOf(a + 1, k - a)(n), `That is ${k + 1} parts. ${w}`], [`${f(a, k)} + ${f(k - a, k)}`, `The bottom number tells the size of the parts: it stays ${n}. ${w}`]];
  return textQ(level, `Which is another way to write ${f(k, n)}?`, R0, c.filter(([o]) => !/(^|\s)0\//.test(o)), `${R0}. ${w}`);
};
/** "Which way of writing 7/10 is NOT correct?" */
const dmNot: Gen = (rnd, level) => {
  const n = pick(rnd, [6, 8, 10, 12]), k = int(rnd, 5, n - 1), a = int(rnd, 1, k - 2), bad = sumOf(a, k - a + 1)(n);
  const ok = shuffled(rnd, [sumOf(1, k - 1)(n), sumOf(2, k - 2)(n), sumOf(1, 1, k - 2)(n), sumOf(3, k - 3)(n)].filter((o, i, l) => l.indexOf(o) === i && !/(^|\s)0\//.test(o) && o !== bad)).slice(0, 3);
  const w = `${bad} is ${k + 1} parts, not ${k}. The others each make ${k} parts.`;
  return textQ(level, `Which way of writing ${f(k, n)} is NOT correct?`, bad, ok.map((o): TCand => [o, `${o} is ${k} parts: it is ${f(k, n)}. ${w}`]), `${bad}. ${w}`);
};
/** "7/8 = ___/8 + 2/8 + 1/8. What number goes in the blank?" */
const dmThree: Gen = (rnd, level) => {
  const [n, k, b, c] = re((): number[] | undefined => { const n = pick(rnd, [6, 8, 10, 12]), k = int(rnd, 5, n - 1), b = int(rnd, 1, 3), c = int(rnd, 1, 2); return k - b - c >= 1 ? [n, k, b, c] : undefined; }), x = k - b - c, w = `${pt(k)} are ${b} + ${c} = ${pt(b + c)} and ${x} more: ${x}.`;
  return nqU(level, `${f(k, n)} = ___/${n} + ${f(b, n)} + ${f(c, n)}. What number goes in the blank?`, x, [[k, `${k} is the whole top number. ${w}`], [k - b, `${f(c, n)} must be taken away too. ${w}`], [k + b + c, `That adds; find the part that is missing. ${w}`]], `${x}. ${w}`, 1);
};
/** "1 2/4 = 4/4 + ___" or "Which fraction is equal to 1 2/4?" */
const dmMixed: Gen = (rnd, level) => {
  const n = pick(rnd, [3, 4, 5, 6, 8]), a = int(rnd, 1, n - 1), M = `1 ${f(a, n)}`;
  if (pick(rnd, [true, false])) {
    const w = `1 whole is ${f(n, n)}, so ${M} = ${f(n, n)} + ${f(a, n)}.`;
    return textQ(level, `${M} = ${f(n, n)} + ___. What fraction goes in the blank?`, f(a, n), [[f(n + a, n), `${f(n + a, n)} is all of ${M}. ${w}`], [f(a + 1, n), `The 1 is the whole, ${f(n, n)}, already written. ${w}`], [f(n - a, n), `That subtracts. ${w}`], [f(a, 2 * n), `The parts stay ${n}ths. ${w}`]].filter(([o]) => o !== f(a, n) && !o.startsWith("0/")), `${f(a, n)}. ${w}`);
  }
  const w = `1 whole is ${f(n, n)}, and ${a} more is ${n} + ${a} = ${n + a} parts: ${f(n + a, n)}.`;
  return textQ(level, `Which fraction is equal to ${M}?`, f(n + a, n), [[f(a + 1, n), `The whole is ${n} parts, not 1 part. ${w}`], [f(a, n), `That leaves out the whole. ${w}`], [f(n + a, 2 * n), `The parts stay ${n}ths. ${w}`]], `${f(n + a, n)}. ${w}`);
};
/** "Ana has 7/8 of a cake. She gives 3/8 to Ben and some to Mia. Ana keeps 2/8. How much does Mia get?" */
const dmStory: Gen = (rnd, level) => {
  const [n, k, b, c] = re((): number[] | undefined => { const n = pick(rnd, [6, 8, 10, 12]), k = int(rnd, 5, n - 1), b = int(rnd, 1, 3), c = int(rnd, 1, 2); return k - b - c >= 1 ? [n, k, b, c] : undefined; }), x = k - b - c, [p, q] = two(rnd), r = re(() => { const r = who(rnd); return r !== p && r !== q ? r : undefined; });
  const w = `${f(k, n)} = ${f(b, n)} + ___ + ${f(c, n)}: ${pt(b)} and ${pt(c)} are ${pt(b + c)}, so ${r} gets ${pt(x)}, ${f(x, n)}.`;
  return textQ(level, `${p} has ${f(k, n)} of a cake. ${p} gives ${f(b, n)} to ${q} and some to ${r}, and keeps ${f(c, n)}. How much of the cake does ${r} get?`, f(x, n), [[f(k - b, n), `${p} keeps ${f(c, n)} too: take it away as well. ${w}`], [f(k - c, n), `${q}'s ${f(b, n)} must be taken away too. ${w}`], [f(k + b + c, n), `That adds; find the part that is missing. ${w}`], [f(x + 1, n), `That is one part too many. ${w}`], [f(b + c, n), `That is what ${q} gets and ${p} keeps. ${w}`], [f(x - 1, n), `That is one part too few. ${w}`], [f(x, 2 * n), `The parts stay ${n}ths. ${w}`]].filter(([o]) => o !== f(x, n) && !o.startsWith("0/")), `${f(x, n)}. ${w}`);
};

// ---- 17-8: points, lines, rays and angles ----
const LET = "ABCDEFGHJKLMNTUVWXYZ".split("");
const letters = (rnd: Rnd, k: number) => shuffled(rnd, LET).slice(0, k);
const NAMEOF: Record<LFig["t"], string> = { point: "a point", line: "a line", ray: "a ray", segment: "a line segment", angle: "an angle" };
const ABOUT: Record<LFig["t"], string> = {
  point: "A point is one exact place, shown by a dot.", line: "A line goes on forever both ways: an arrow at each end, no endpoints.",
  ray: "A ray has one endpoint and goes on forever one way: one arrow.", segment: "A line segment has two endpoints and no arrows.",
  angle: "An angle is two rays with the same endpoint, its vertex.",
};
const rot = (o: LPt, r: number, deg: number): LPt => [o[0] + r * Math.cos((deg * Math.PI) / 180), o[1] - r * Math.sin((deg * Math.PI) / 180)];
/** A figure of kind t with its letters, drawn a little slanted. */
function fig(rnd: Rnd, t: LFig["t"]): LFig {
  const ns = letters(rnd, 3);
  if (t === "angle") { const V: LPt = [int(rnd, 120, 170), int(rnd, 100, 118)], d0 = int(rnd, -10, 10), d1 = d0 + pick(rnd, [int(rnd, 35, 70), int(rnd, 110, 145)]); return { t, p: [rot(V, 85, d1), V, rot(V, 115, d0)], names: ns }; }
  const a: LPt = [int(rnd, 70, 100), int(rnd, 80, 110)], b: LPt = [int(rnd, 200, 230), int(rnd, 40, 70)];
  return { t, p: [a, b], names: ns.slice(0, 2) };
}
const fp = (figs: LFig[], rt?: [number, number, number]): CountPic => ({ kind: "lines", figs, ...(rt ? { rt } : {}) });
/** "What is this figure called?" */
const glWhat: Gen = (rnd, level) => {
  const t = pick(rnd, ["line", "ray", "segment", "angle"] as LFig["t"][]), g = fig(rnd, t), R0 = NAMEOF[t];
  const c = shuffled(rnd, (Object.keys(NAMEOF) as LFig["t"][]).filter((x) => x !== t && x !== "point")).concat(["point"]).map((x): TCand => [NAMEOF[x], `${ABOUT[x]} ${ABOUT[t]}`]);
  return textQ(level, "What is this figure called?", R0, c, `${R0}. ${ABOUT[t]}`, { pic: fp([g]) });
};
const DEF: [LFig["t"], string][] = [["ray", "has one endpoint and goes on forever in one direction"], ["segment", "has two endpoints"], ["line", "goes on forever in both directions and has no endpoints"], ["angle", "is made of two rays with the same endpoint"], ["point", "is one exact place and has no length"]];
/** "Which figure has two endpoints?" */
const glDef: Gen = (rnd, level) => {
  const [t, d] = pick(rnd, DEF), R0 = NAMEOF[t];
  return textQ(level, `Which figure ${d}?`, R0, shuffled(rnd, DEF.filter(([x]) => x !== t)).map(([x]): TCand => [NAMEOF[x], `${ABOUT[x]} ${ABOUT[t]}`]), `${R0}. ${ABOUT[t]}`);
};
/** "Which name fits this figure?" (a ray starts with its endpoint) */
const glName: Gen = (rnd, level) => {
  const t = pick(rnd, ["line", "ray", "segment"] as LFig["t"][]), g = fig(rnd, t), [A, B] = g.names, name = { line: "line", ray: "ray", segment: "segment" }[t as "line"];
  const R0 = `${name} ${A}${B}`, w = t === "ray" ? `A ray is named by its endpoint first: ${A}, then a point it goes through: ${B}.` : `${ABOUT[t]} It is named by two of its points: ${R0}.`;
  const all: TCand[] = [[`ray ${B}${A}`, `Ray ${B}${A} would start at ${B}. ${w}`], [`line ${A}${B}`, `A line has arrows at both ends. ${w}`], [`segment ${A}${B}`, `A line segment has no arrows. ${w}`], [`ray ${A}${B}`, `A ray has one arrow only. ${w}`]];
  return textQ(level, "Which name fits this figure?", R0, all.filter(([o]) => o !== R0 && !(t !== "ray" && o === `${name} ${B}${A}`)), `${R0}. ${w}`, { pic: fp([g]) });
};
/** "Which name fits this angle?" (the vertex in the middle) */
const glAngle: Gen = (rnd, level) => {
  const g = fig(rnd, "angle"), [A, B, Cn] = g.names, R0 = pick(rnd, [`angle ${A}${B}${Cn}`, `angle ${Cn}${B}${A}`]), w = `The vertex ${B} is where the two rays meet; it is the middle letter: angle ${A}${B}${Cn} or angle ${Cn}${B}${A}.`;
  return textQ(level, "Which name fits this angle?", R0, [[`angle ${B}${A}${Cn}`, `${A} is not the vertex. ${w}`], [`angle ${A}${Cn}${B}`, `${Cn} is not the vertex. ${w}`], [`angle ${B}${Cn}${A}`, `The vertex must be in the middle. ${w}`]], `${R0}. ${w}`, { pic: fp([g]) });
};
/** "A drawing has 3 rays, 2 line segments and 1 line. How many endpoints are there in all?" */
const glEnds: Gen = (rnd, level) => {
  const r = int(rnd, 2, 5), s = int(rnd, 2, 5), l = int(rnd, 0, 2), E = r + 2 * s, wl = l ? `, and ${l} line${l > 1 ? "s have" : " has"} none` : "";
  const w = `Each ray has 1 endpoint and each line segment has 2${wl}: ${r} + ${2 * s} = ${E}.`;
  return nqU(level, `A drawing has ${r} rays${l ? `, ${s} line segments and ${l} line${l > 1 ? "s" : ""}` : ` and ${s} line segments`}. How many endpoints are there in all?`, E, [[r + s, `A line segment has 2 endpoints, not 1. ${w}`], [2 * r + 2 * s, `A ray has 1 endpoint, not 2. ${w}`], [2 * r + s, `Rays have 1 endpoint and line segments 2, not the other way round. ${w}`], [E + 2 * l, `Lines have no endpoints. ${w}`]], `${E}. ${w}`, 1);
};
/** "Angle KLM is made of two rays. Which two?" */
const glRays: Gen = (rnd, level) => {
  const [A, B, Cn] = letters(rnd, 3), R0 = `ray ${B}${A} and ray ${B}${Cn}`, w = `Both rays start at the vertex ${B}, so each name starts with ${B}: ray ${B}${A} and ray ${B}${Cn}.`;
  return textQ(level, `Angle ${A}${B}${Cn} is made of two rays. Which two?`, R0, [[`ray ${A}${B} and ray ${Cn}${B}`, `Those rays start at ${A} and ${Cn}, not at the vertex. ${w}`], [`ray ${B}${A} and ray ${A}${Cn}`, `Ray ${A}${Cn} does not start at the vertex ${B}. ${w}`], [`ray ${A}${B} and ray ${B}${Cn}`, `Ray ${A}${B} starts at ${A}, not at the vertex. ${w}`]], `${R0}. ${w}`);
};

// ---- 17-8: acute, right, obtuse ----
type Kind = "acute" | "right" | "obtuse" | "straight";
const KINDS: Kind[] = ["acute", "right", "obtuse", "straight"];
const kindOf = (d: number): Kind => (d < 90 ? "acute" : d === 90 ? "right" : d < 180 ? "obtuse" : "straight");
const KW: Record<Kind, string> = { acute: "An acute angle is less than a right angle: less than 90°.", right: "A right angle is a square corner: exactly 90°.", obtuse: "An obtuse angle is more than a right angle and less than a straight angle: between 90° and 180°.", straight: "A straight angle is a straight line: 180°." };
const kq = (level: Level, question: string, k: Kind, extra: Partial<Question> = {}, why = "") => textQ(level, question, k, KINDS.filter((x) => x !== k).map((x): TCand => [x, `${why}${KW[k]}`]), `${k}. ${why}${KW[k]}`, extra);
const degOf = (rnd: Rnd, k: Kind) => (k === "acute" ? 5 * int(rnd, 2, 17) : k === "obtuse" ? 5 * int(rnd, 19, 35) : k === "right" ? 90 : 180);
/** "What kind of angle is this?" (a picture) */
const akPic: Gen = (rnd, level) => {
  const k = pick(rnd, ["acute", "right", "obtuse"] as Kind[]), d = k === "acute" ? 5 * int(rnd, 5, 13) : k === "obtuse" ? 5 * int(rnd, 23, 32) : 90, V: LPt = [175, 120], ns = letters(rnd, 3);
  const g: LFig = { t: "angle", p: [rot(V, 88, d), V, [285, 120]], names: ns };
  return kq(level, "What kind of angle is this?", k, { pic: fp([g], k === "right" ? [V[0], V[1], 0] : undefined) }, k === "right" ? "The small square marks a square corner. " : `Compare it with a square corner. `);
};
/** "An angle measures 130°. What kind of angle is it?" */
const akDeg: Gen = (rnd, level) => {
  const k = pick(rnd, KINDS), d = degOf(rnd, k);
  return kq(level, `An angle measures ${d}°. What kind of angle is it?`, k, {}, `${d}° is ${d < 90 ? "less than 90°" : d === 90 ? "exactly 90°" : d < 180 ? "between 90° and 180°" : "exactly 180°"}. `);
};
/** "Which angle is obtuse?" (four measures, one of each kind) */
const akWhich: Gen = (rnd, level) => {
  const k = pick(rnd, ["acute", "obtuse"] as Kind[]), ms = KINDS.map((x) => [x, degOf(rnd, x)] as [Kind, number]), R0 = `${ms.find(([x]) => x === k)![1]}°`;
  return textQ(level, `Which angle is ${k}?`, R0, ms.filter(([x]) => x !== k).map(([x, d]): TCand => [`${d}°`, `${d}° is ${x === "acute" || x === "obtuse" ? "an " : "a "}${x} angle. ${KW[k]}`]), `${R0}. ${KW[k]}`);
};
const clockKind = (h: number) => kindOf(30 * Math.min(h, 12 - h));
/** "At 4 o'clock, what kind of angle do the hands of a clock make?" */
const akClock: Gen = (rnd, level) => {
  const h = int(rnd, 1, 11), k = clockKind(h), sp = Math.min(h, 12 - h);
  return kq(level, `At ${h} o'clock, what kind of angle do the hands of a clock make?`, k, {}, `The hands are ${sp} hour space${sp > 1 ? "s" : ""} apart, and each space is 30°: ${30 * sp}°. `);
};
/** "A ray splits an angle into angles of 40° and 30°. What kind of angle is the whole angle?" */
const akSum: Gen = (rnd, level) => {
  const k = pick(rnd, KINDS), d = k === "acute" ? 5 * int(rnd, 8, 17) : degOf(rnd, k), x = 5 * int(rnd, 2, d / 5 - 2), y = d - x;
  return kq(level, `A ray splits an angle into two angles of ${x}° and ${y}°. What kind of angle is the whole angle?`, k, {}, `The whole angle is ${x}° + ${y}° = ${d}°. `);
};
/** "At which time do the hands of a clock make an obtuse angle?" */
const akWhen: Gen = (rnd, level) => {
  const k = pick(rnd, ["acute", "obtuse", "right"] as Kind[]), hs: Record<Kind, number[]> = { acute: [1, 2, 10, 11], right: [3, 9], obtuse: [4, 5, 7, 8], straight: [6] };
  const at = (x: Kind) => `${pick(rnd, hs[x])} o'clock`, R0 = at(k), w = `Each hour space is 30°. At ${R0} the hands make ${(k === "acute" || k === "obtuse") ? "an" : "a"} ${k} angle. ${KW[k]}`;
  return textQ(level, `At which time do the hands of a clock make ${k === "acute" || k === "obtuse" ? "an" : "a"} ${k} angle?`, R0, KINDS.filter((x) => x !== k).map((x): TCand => [at(x), `At that time the hands make ${x === "acute" || x === "obtuse" ? "an" : "a"} ${x} angle. ${w}`]), `${R0}. ${w}`);
};

// ---- 17-9: angles as parts of a turn ----
const PARTS = [2, 3, 4, 5, 6, 8, 10, 12];
/** "A circle is cut into 8 equal parts. How many degrees is the angle of 1 part?" */
const faOne: Gen = (rnd, level) => {
  const n = pick(rnd, PARTS.filter((x) => x <= 6)), D1 = 360 / n, w = `A full turn is 360°. ${n} equal parts: 360 ${D} ${n} = ${D1}° each.`;
  return nqU(level, `A circle is cut into ${n} equal parts. How many degrees is the angle of 1 part?`, D1, [[n, `${n} is the number of parts. ${w}`], [360, `360° is the full turn. ${w}`], [180 / n, `That is half of one part. ${w}`]], `${D1}. ${w}`, 5, { pic: { kind: "turn", n, k: 1 } });
};
/** "An angle turns through 1/6 of a full circle. How many degrees is it?" */
const faUnit: Gen = (rnd, level) => {
  const n = pick(rnd, [3, 4, 6, 8, 10, 12]), D1 = 360 / n, w = `A full circle is 360°, and ${f(1, n)} of it is 360 ${D} ${n} = ${D1}°.`;
  return nqU(level, `An angle turns through ${f(1, n)} of a full circle. How many degrees is it?`, D1, [[n, `${n} is the bottom number. ${w}`], [180 / n, `That uses 180° for the full circle; a full turn is 360°. ${w}`], [360 - D1, `That is the rest of the circle. ${w}`]], `${D1}. ${w}`, 5);
};
/** "The circle is cut into 8 equal parts. The angle turns through 3 of them. How many degrees is the angle?" */
const faPic: Gen = (rnd, level) => {
  const n = pick(rnd, [4, 5, 6, 8, 10, 12]), k = int(rnd, 2, n - 1), D1 = 360 / n, A = k * D1, w = `Each part is 360 ${D} ${n} = ${D1}°, and ${k} parts are ${k} ${X} ${D1} = ${A}°.`;
  return nqU(level, `The circle is cut into ${n} equal parts. The angle turns through ${k} of them. How many degrees is the angle?`, A, [[D1, `${D1}° is one part. ${w}`], [360 - A, `That is the part that is not shaded. ${w}`], [k * n, `Each part is ${D1}°, not ${n}°. ${w}`]], `${A}. ${w}`, D1, { pic: { kind: "turn", n, k } });
};
/** "An angle of 60° turns through what fraction of a full circle?" */
const faFrac: Gen = (rnd, level) => {
  const n = pick(rnd, [3, 4, 6, 8, 10, 12]), A = 360 / n, w = `A full circle is 360°, and 360 ${D} ${A} = ${n}: ${A}° is ${f(1, n)} of the circle.`;
  return textQ(level, `An angle of ${A}° turns through what fraction of a full circle?`, f(1, n), [[f(1, A), `There are 360° in a full circle, not ${A} parts. ${w}`], [f(1, n / 2 === Math.floor(n / 2) ? n / 2 : 2 * n), n % 2 === 0 ? `${f(1, n / 2)} uses 180° for the full circle; a full turn is 360°. ${w}` : `That is half of ${f(1, n)}. ${w}`], [f(1, 2 * n), `That is half of ${f(1, n)}. ${w}`], [f(1, n + 1), `${n + 1} angles of ${A}° would be more than 360°. ${w}`]], `${f(1, n)}. ${w}`);
};
/** "An angle turns through 5/12 of a full circle. How many degrees is it?" (hard: a story) */
const FA_STORY: ((k: string) => string)[] = [
  (k) => `A fan blade turns through ${k} of a full turn. How many degrees does it turn?`,
  (k) => `A skater spins ${k} of a full turn. How many degrees does the skater spin?`,
  (k) => `The hand of a dial moves ${k} of the way around. How many degrees does it turn?`,
];
const faMany = (story: boolean): Gen => (rnd, level) => {
  const n = pick(rnd, [3, 4, 5, 6, 8, 10, 12]), k = re(() => { const k = int(rnd, 2, n - 1); return k === 2 && n === 4 ? undefined : k; }), D1 = 360 / n, A = k * D1, w = `${f(1, n)} of a full turn is 360 ${D} ${n} = ${D1}°, and ${f(k, n)} is ${k} ${X} ${D1} = ${A}°.`;
  const q = story ? pick(rnd, FA_STORY)(f(k, n)) : `An angle turns through ${f(k, n)} of a full circle. How many degrees is it?`;
  return nqU(level, q, A, [[D1, `${D1}° is only ${f(1, n)} of the turn. ${w}`], [360 - A, `That is the rest of the turn. ${w}`], [k * n, `${f(1, n)} of the turn is ${D1}°, not ${n}°. ${w}`]], `${A}. ${w}`, D1);
};

// ---- 17-10: parallel, perpendicular and intersecting lines ----
type Rel = "parallel" | "perpendicular" | "intersecting";
const RW: Record<Rel, string> = { parallel: "Parallel lines never meet: they go the same way, always the same distance apart.", perpendicular: "Perpendicular lines meet at a right angle.", intersecting: "Intersecting lines cross at one point; when they do not make a right angle, intersecting is the best word." };
const dir = (deg: number): LPt => [Math.cos((deg * Math.PI) / 180), -Math.sin((deg * Math.PI) / 180)];
const on = (c: LPt, deg: number, t: number): LPt => { const [dx, dy] = dir(deg); return [Math.round(c[0] + dx * t), Math.round(c[1] + dy * t)]; };
/** Two lines in relation `r`, named by four letters. */
function pairPic(rnd: Rnd, r: Rel): { pic: CountPic; names: string[] } {
  const ns = letters(rnd, 4), th = int(rnd, -12, 12);
  if (r === "parallel") { const c1: LPt = [160, 52], c2: LPt = [160, 108]; return { names: ns, pic: fp([{ t: "line", p: [on(c1, th, -90), on(c1, th, 90)], names: ns.slice(0, 2) }, { t: "line", p: [on(c2, th, -90), on(c2, th, 90)], names: ns.slice(2) }]) }; }
  const c: LPt = [160, 78], ph = r === "perpendicular" ? 90 : pick(rnd, [int(rnd, 35, 60), int(rnd, 120, 145)]);
  return { names: ns, pic: fp([{ t: "line", p: [on(c, th, -100), on(c, th, 100)], names: ns.slice(0, 2) }, { t: "line", p: [on(c, th + ph, -36), on(c, th + ph, 36)], names: ns.slice(2) }], r === "perpendicular" ? [c[0], c[1], -th] : undefined) };
}
const relQ = (level: Level, question: string, r: Rel, extra: Partial<Question> = {}, why = "") =>
  textQ(level, question, r, [...(["parallel", "perpendicular", "intersecting"] as Rel[]).filter((x) => x !== r).map((x): TCand => [x, `${why}${RW[r]}`]), ["rays", `Rays have an endpoint. ${why}${RW[r]}`]], `${r}. ${why}${RW[r]}`, extra);
/** "Which word describes lines AB and CD best?" (a picture) */
const lnPic: Gen = (rnd, level) => {
  const r = pick(rnd, ["parallel", "perpendicular", "intersecting"] as Rel[]), { pic, names } = pairPic(rnd, r);
  return relQ(level, `Which word describes line ${names[0]}${names[1]} and line ${names[2]}${names[3]} best?`, r, { pic }, r === "perpendicular" ? "The small square marks a right angle. " : "");
};
const LDEF: [Rel, string][] = [["parallel", "never meet and are always the same distance apart"], ["perpendicular", "meet at a right angle"], ["intersecting", "cross at one point, but not at a right angle"]];
/** "What are lines called that meet at a right angle?" */
const lnDef: Gen = (rnd, level) => { const [r, d] = pick(rnd, LDEF); return relQ(level, `What are lines called that ${d}?`, r); };
const SHAPES: [string, number, number][] = [["square", 2, 4], ["rectangle", 2, 4], ["trapezoid", 1, -1], ["rhombus", 2, -1], ["parallelogram", 2, -1], ["right triangle", 0, 1]];
/** "How many pairs of parallel sides does a trapezoid have?" */
const lnShape: Gen = (rnd, level) => {
  const perp = pick(rnd, [true, false]), [s, par, pp] = pick(rnd, SHAPES.filter((x) => (perp ? x[2] >= 0 : x[1] > 0))), n = perp ? pp : par;
  const w = perp ? `A ${s} has ${n} corner${n > 1 ? "s" : ""} with a right angle, and each is a pair of perpendicular sides: ${n}.` : `In a ${s}, ${n === 1 ? "only one pair" : `${n} pairs`} of opposite sides never meet: ${n}.`;
  return nqU(level, `How many pairs of ${perp ? "perpendicular" : "parallel"} sides does a ${s} have?`, n, [[perp ? par : (pp > 0 ? pp : n + 2), perp ? `That counts parallel sides; perpendicular sides meet at a right angle. ${w}` : `That counts sides that meet at a right angle. ${w}`], [n + 1, `One pair too many. ${w}`], [n - 1, `One pair too few. ${w}`], [n + 2, `Two pairs too many. ${w}`], [perp ? 2 * n : 4, `A ${s} has 4 sides, but that is not the number of pairs. ${w}`]].filter(([x]) => (x as number) >= 0 && x !== n) as Cand[], `${n}. ${w}`, 1);
};
/** "Which capital letter has a pair of parallel lines?" */
const lnLetter: Gen = (rnd, level) => {
  const perp = pick(rnd, [true, false]), R0 = perp ? pick(rnd, ["T", "L"]) : pick(rnd, ["H", "N", "Z"]), bad = shuffled(rnd, perp ? ["V", "N", "Z", "A"] : ["T", "L", "V", "A"]).slice(0, 3);
  const w = perp ? `In ${R0} two lines meet at a right angle: they are perpendicular.` : `In ${R0} two lines go the same way and never meet: they are parallel.`;
  return textQ(level, `Which capital letter has ${perp ? "perpendicular lines" : "a pair of parallel lines"}?`, R0, bad.map((b): TCand => [b, `${b} has no ${perp ? "lines that meet at a right angle" : "lines that go the same way"}. ${w}`]), `${R0}. ${w}`);
};
/** "Which two lines are parallel?" (three lines in a picture) */
const lnThree: Gen = (rnd, level) => {
  const ns = letters(rnd, 6), th = int(rnd, -10, 10), ph = pick(rnd, [int(rnd, 55, 75), int(rnd, 105, 125)]), c1: LPt = [160, 44], c2: LPt = [160, 106], c3: LPt = [160, 75];
  const geoms: LPt[][] = [[on(c1, th, -110), on(c1, th, 110)], [on(c2, th, -110), on(c2, th, 110)], [on(c3, th + ph, -16), on(c3, th + ph, 16)]];
  const order = shuffled(rnd, [0, 1, 2]), names = [0, 1, 2].map((i) => ns[2 * i] + ns[2 * i + 1]), figs: LFig[] = order.map((g, i) => ({ t: "line", p: geoms[g], names: [ns[2 * i], ns[2 * i + 1]] }));
  const par = [0, 1, 2].filter((i) => order[i] !== 2), R0 = `${names[par[0]]} and ${names[par[1]]}`, cross = names[[0, 1, 2].find((i) => order[i] === 2)!], w = `Lines ${R0} go the same way and never meet. Line ${cross} crosses both.`;
  const pairs = [[0, 1], [0, 2], [1, 2]].map(([i, j]) => `${names[i]} and ${names[j]}`).filter((o) => o !== R0);
  return textQ(level, "Which two lines are parallel?", R0, [...pairs.map((o): TCand => [o, `Line ${cross} crosses the other two. ${w}`]), ["No two of them", `Two of them never meet. ${w}`]], `${R0}. ${w}`, { pic: { kind: "lines", figs } });
};
const THINGS: [string, Rel][] = [["the two rails of a train track", "parallel"], ["the lines on a page of a notebook", "parallel"], ["the top edge and the side edge of a book cover", "perpendicular"], ["the two lines of a plus sign", "perpendicular"], ["the two blades of open scissors", "intersecting"], ["the two strokes of the letter X", "intersecting"]];
/** "Which word best describes the two rails of a train track?" */
const lnThing: Gen = (rnd, level) => { const [t, r] = pick(rnd, THINGS); return relQ(level, `Which word best describes ${t}?`, r); };

const T17 = {
  pv: Q6(pvTimes(false), pvOf, pvSame, pvHow, pvTwo, pvTimes(true)),
  mp: Q6(mpPat, mpProd, mpFirst, mpSecond, mpZeros, mpStory),
  mt: Q6(mtProd("small"), mtHund, mtFact, mtBlank, mtProd("zero"), mtStory),
  tm: Q6(tmProd(false), tmPart, tmModel, tmProd(true), tmWhich, tmStory),
  dv: Q6(dvDiv(10, 40), dvRem, dvCheck, dvDiv(50, 99), dvBlank, dvWhich),
  wp: Q6(wpUp(12, 40), wpDown, wpLeft, wpUp(41, 99), wpMore, wpCost),
  af: Q6(afBar, afUnits, afMiss, afWhole, afStory, afLeft),
  uf: Q6(ufWhich, ufHow, ufBar, ufUnit, ufMore, ufStory),
  dm: Q6(dmBlank, dmOther, dmNot, dmThree, dmMixed, dmStory),
  gl: Q6(glWhat, glDef, glName, glAngle, glEnds, glRays),
  ak: Q6(akPic, akDeg, akWhich, akClock, akSum, akWhen),
  fa: Q6(faOne, faUnit, faPic, faFrac, faMany(false), faMany(true)),
  ln: Q6(lnPic, lnDef, lnShape, lnLetter, lnThree, lnThing),
};

const I = (heading: string, text: string, e: string): IntroPart[] => [{ heading, text }, ex(e)];
const T17I = {
  pv: I("A place is worth 10 times the place to its right", "Each place is worth 10 times as much as the place to its right: 10 ones make a ten, 10 tens make a hundred, 10 hundreds make a thousand. So the same digit is worth 10 times as much one place to the left, and 100 times as much two places to the left. To find 10 times as much as a number, move each digit one place to the left and write a 0 in the ones place. To count the tens in a number, read all the digits from the tens place to the left.", "In 55000 the first 5 is worth 50000 and the second 5000: 10 times as much. 10 times as much as 6007 is 60070. 48000 is 4800 tens."),
  mp: I("Multiply by a multiple of 100", "A multiple of 100 is a number of hundreds: 700 is 7 hundreds. To multiply by it, use the basic fact, then the product is that many hundreds: write two zeros after it. If the fact already ends in 0, keep its zero and write two more. Each time a factor becomes 10 times as much, so does the product. A multiple of 1000 works the same way with three zeros. For a missing factor, find the basic fact first.", "4 × 30000: 4 × 3 = 12, so it is 12 ten thousands: 120000. 5 × 60000 = 300000, because 5 × 6 = 30 already ends in 0."),
  mt: I("Multiply two multiples of ten", "A ten times a ten is a hundred. So 2 tens times 3 tens is 2 × 3 = 6 hundreds. To multiply two multiples of ten, multiply the tens digits, then write two zeros. If that fact ends in 0, keep its zero too. Do not add the numbers, and do not write only one zero. For a missing factor, find the basic fact, then remember it is tens.", "300 × 40: 3 hundreds times 4 tens is 12 thousands, 12000. 700 × 50 = 35000, because 7 × 5 = 35 and there are three zeros."),
  tm: I("Multiply a two-digit number by tens", "Split the two-digit number into tens and ones. Multiply each part by the multiple of ten, then add the two products. An area model shows it: a rectangle cut into a tens part and a ones part, each as tall as the multiple of ten. Do not forget to multiply the ones part, and do not leave out a zero.", "123 × 30: 100 × 30 = 3000, 20 × 30 = 600 and 3 × 30 = 90. Together 3690. 215 × 20 is 4000 and 200 and 100: 4300."),
  dv: I("Divide with a remainder", "To divide, find how many equal groups fit. Find the biggest multiple of the divisor that is not more than the number: that gives the quotient. What is left is the remainder, written with R. The remainder is always less than the divisor; if it is not, one more group fits. To check, multiply the quotient by the divisor and add the remainder: you get the number back.", "125 ÷ 4: 31 groups of 4 are 124, and 1 is left: 31 R 1. Check: 4 times 31 is 124, and 1 more is 125. 203 ÷ 10 = 20 R 3."),
  wp: I("What the remainder means", "In a story, divide first, then think about the remainder. If everyone or everything must fit, one more group is needed: add 1 to the quotient. If only full groups count, the quotient is the answer. If the question asks what is left, the remainder is the answer. To fill the last group, take the remainder away from the size of a group.", "103 people, 10 in each boat: 103 ÷ 10 = 10 R 3. All the people need 11 boats. 10 boats are full. 3 people are left over, and 7 more could ride in the last boat."),
  af: I("Add fractions with the same bottom number", "On a strip, the bottom number tells how many equal parts make the whole, and the top number how many parts there are. To add fractions with the same bottom number, add the top numbers: the parts keep their size, so the bottom number stays. One whole is all the parts, like 7/7. What is left is the whole take away the parts used.", "Two sevenths and four sevenths are six sevenths: 6/7. Three ninths and five ninths are 8/9, and 1/9 is left of the whole."),
  uf: I("Fractions are sums of unit fractions", "A unit fraction has 1 on top: 1/7 is one part of 7 equal parts. Every fraction is made of unit fractions: 3/7 is three parts of 1/7, so 3/7 = 1/7 added 3 times. To find the unit fraction, keep the bottom number and put 1 on top. Adding more parts than make a whole gives a fraction bigger than one whole.", "4/9 is 1/9 added 4 times. 11/9 is 1/9 added 11 times: one whole, 9/9, and 2/9 more."),
  dm: I("Split a fraction many ways", "A fraction can be split into parts in many ways: keep the bottom number, and make the top numbers add up to the fraction's top number. To find a missing part, take the known parts away from the top number. A whole number and a fraction, like 1 and 2/9, is one whole, 9/9, and 2/9 more: 11/9.", "6/7 is 1/7 and 5/7, or 2/7 and 4/7, or 3/7 and 3/7, or 1/7 and 1/7 and 4/7. 8/9 with 5/9 known leaves 3/9."),
  gl: I("Points, lines, rays and angles", "A point is one exact place, named by a capital letter. A line goes on forever in both directions: arrows at both ends. A line segment is part of a line with two endpoints. A ray has one endpoint and goes on forever one way: name it by its endpoint first. An angle is two rays with the same endpoint, the vertex: name it with the vertex letter in the middle.", "Ray PQ starts at P and goes through Q. Line segment RS has endpoints R and S. Angle PSR has its vertex at S and is made of ray SP and ray SR."),
  ak: I("Acute, right, obtuse and straight angles", "Angles are measured in degrees (°). A right angle is a square corner: 90°. An acute angle is smaller than a right angle, and an obtuse angle is bigger than a right angle but smaller than a straight line. A straight angle is a straight line: 180°. On a clock, each hour space between the hands is 30°. When a ray splits an angle, the two parts add up to the whole.", "An 89° angle is acute, a 91° angle is obtuse. Two angles of 50° and 41° make 91°: obtuse."),
  fa: I("An angle is a part of a full turn", "A full turn around a circle is 360°. Cut the circle into equal parts, and each part's angle is 360 divided by the number of parts. An angle that turns through some of the parts is that many parts' degrees. An angle that turns through a fraction of the circle is that fraction of 360°: find one part first, then multiply.", "A circle cut into 9 equal parts: each is 40°, and 4 parts are 160°. A turn of 7/20 of a circle: 1/20 is 18°, so 7/20 is 126°."),
  ln: I("Parallel, perpendicular and intersecting lines", "Parallel lines go the same way and never meet, always the same distance apart. Intersecting lines cross at one point. Perpendicular lines are intersecting lines that meet at a right angle, marked with a small square. Choose the word that says the most: perpendicular when there is a right angle, intersecting when they cross another way.", "In the letter F, the two short arms are parallel, and each meets the long side at a right angle: perpendicular. The hands of a clock at 20 past 1 cross like intersecting lines."),
};

export const CHAPTERS: GkChapter[] = [
  C("17.1.1", T17I.pv, T17.pv), C("17.2.1", T17I.mp, T17.mp), C("17.3.1", T17I.mt, T17.mt), C("17.4.1", T17I.tm, T17.tm),
  C("17.5.1", T17I.dv, T17.dv), C("17.5.2", T17I.wp, T17.wp), C("17.6.1", T17I.af, T17.af), C("17.7.1", T17I.uf, T17.uf),
  C("17.7.2", T17I.dm, T17.dm), C("17.8.1", T17I.gl, T17.gl), C("17.8.2", T17I.ak, T17.ak), C("17.9.1", T17I.fa, T17.fa),
  C("17.10.1", T17I.ln, T17.ln),
];
