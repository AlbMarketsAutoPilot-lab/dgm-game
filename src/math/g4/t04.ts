// Math mode M9, Grade 4 Topic 4
// ==== Topic 4: Use Strategies and Properties to Multiply by 2-Digit Numbers. Grade 3 Topic 17 multiplies two tens (60 ×
// 70 with facts to 9 × 9) and a two-digit number by a multiple of ten (34 × 60, with a two-part area model); Grade 4
// Topic 3 multiplies by one digit. Topic 4 goes further (Common Core 4.NBT.B.5, 4.OA.A.3, 4.NBT.A.3): tens times
// hundreds and facts that end in 0 (50 × 800 has four zeros), the missing factor, how many thousands; a two-digit
// number times tens through a one-digit product (47 × 6, then ten times as much), how many tens, the missing factor, a
// lost zero, how much greater; estimates of two-digit times two-digit by rounding both factors to tens or with
// compatible numbers (25, 50, 75), between which two products, more or less than the estimate, the best estimate;
// stories that ask "about how many", how many more, whether there are enough, and which answer is reasonable; area
// models split on both sides (which multiplication, which tops and sides, which parts, a top or a side); the four
// parts, a hidden part, the whole; box multiplication (a box, a row, a column, two boxes hidden, the wrong box);
// partial products (which four, a blank, the missing one, a lost zero); the product, a digit in a box, how much
// greater with one factor changed; one-step and multi-step stories with Grade 4's own sentences (a theater, a school
// order, an orchard, a bakery, a team, a beekeeper, a garden, buses, a library, a club, a farm stand, two stores). No
// measurement units, so no Metric and US versions. The area model (`amodel`) gained split sides (`left`). The wrong
// answers are the common slips: a zero lost or one too many, only two of the four partial products, one partial
// product left out, the zero of the tens row forgotten, the factors added, rounding the wrong way, a step left out. ====
import { ex, type GkChapter, int, pick, type Rnd } from "../gk";
import type { IntroPart, Question } from "../course";
import { numQ, textQ } from "../g1";
import type { CountPic } from "../../render/art-count";
import { type Cand, C, cm, type Gen, nqC, Q6, re, type TCand, who, X } from "./shared";

const M = "−";
const I = (heading: string, text: string, e: string): IntroPart[] => [{ heading, text }, ex(e)];
const two = (rnd: Rnd) => { const a = who(rnd); return [a, re(() => { const b = who(rnd); return b !== a ? b : undefined; })]; };
const either = (...g: Gen[]): Gen => (rnd, level) => pick(rnd, g)(rnd, level);

// ---- the introductions never answer: no question shows a sum, difference or product written in an introduction ----
const BAN: string[] = [];
const dc = (t: string) => t.replace(/(\d),(?=\d{3})/g, "$1");
const esc = (e: string) => e.replace(/[+]/g, "\\+");
const hit = (q: Question) => { const t = dc(q.question), a = dc(q.answer); return BAN.some((e) => new RegExp(`(?:^|[^\\d])${esc(e)}(?!\\d)`).test(t) || new RegExp(`^${esc(e)}(?!\\d)`).test(a)); };
const G = (g: Gen): Gen => (rnd, level) => re(() => { const q = g(rnd, level); return hit(q) ? undefined : q; });
const Q = (...f: Gen[]) => Q6(...f.map(G));

// ---- two-digit numbers and their four partial products ----
/** A two-digit number from lo to hi whose ones digit is not 0 (and not 5 with `no5`). */
const tw = (rnd: Rnd, lo: number, hi: number, no5 = false) => re(() => { const n = int(rnd, lo, hi); return n % 10 && !(no5 && n % 10 === 5) ? n : undefined; });
const tens = (n: number) => n - (n % 10), ones = (n: number) => n % 10;
/** Two different two-digit factors (a at the side, b on top), never the same pair of digits. */
const fac = (rnd: Rnd, lo: number, hi: number) => re((): [number, number] | undefined => { const a = tw(rnd, lo, hi), b = tw(rnd, lo, hi); return tens(a) !== tens(b) && ones(a) !== ones(b) && String(a) !== [...String(b)].reverse().join("") ? [a, b] : undefined; });
/** The four parts of a × b, row by row: tens × tens, tens × ones, ones × tens, ones × ones. */
const four = (a: number, b: number) => [tens(a) * tens(b), tens(a) * ones(b), ones(a) * tens(b), ones(a) * ones(b)];
const fourE = (a: number, b: number) => [[tens(a), tens(b)], [tens(a), ones(b)], [ones(a), tens(b)], [ones(a), ones(b)]];
const plus = (l: number[]) => l.map(cm).join(" + ");
const how2 = (a: number, b: number) => `${fourE(a, b).map(([x, y]) => `${x} ${X} ${y} = ${cm(x * y)}`).join(", ")}; ${plus(four(a, b))} = ${cm(a * b)}.`;
/** The slips of a × b: two parts only, one part left out, the zero of the tens row lost, tens × tens one zero short. */
const slips = (a: number, b: number, w: string): Cand[] => {
  const [p, q, r, s] = four(a, b), P = a * b;
  return ([
    [p + s, `Only two parts were added: ${cm(q)} and ${cm(r)} are missing. ${w}`],
    [P - r, `The part ${ones(a)} ${X} ${tens(b)} = ${cm(r)} was left out. ${w}`],
    [a * ones(b) + a * (tens(b) / 10), `The tens row needs its zero: ${a} ${X} ${tens(b)} = ${cm(a * tens(b))}, not ${a * (tens(b) / 10)}. ${w}`],
    [P - p + p / 10, `${tens(a)} ${X} ${tens(b)} is hundreds: ${cm(p)}, not ${cm(p / 10)}. ${w}`],
    [P - q, `The part ${tens(a)} ${X} ${ones(b)} = ${cm(q)} was left out. ${w}`],
  ] as Cand[]).filter(([x]) => x !== P && x > 0);
};
/** A Grade 4 area model of a × b: b split on top, a split at the side. */
const am2 = (a: number, b: number, o: Partial<CountPic & { kind: "amodel" }> = {}): CountPic => ({ kind: "amodel", top: [tens(b), ones(b)], side: a, left: [tens(a), ones(a)], show: four(a, b), wide: true, ...o });

// ---- 4-1: two multiples of ten ----
/** A basic fact a × b (2 to 9); `z0`: its product ends in 0 (5 × 8 = 40). */
const fact = (rnd: Rnd, z0: boolean) => re((): [number, number] | undefined => { const a = int(rnd, 2, 9), b = int(rnd, 2, 9); return a !== b && ((a * b) % 10 === 0) === z0 ? [a, b] : undefined; });
const zs = (n: number) => String(n).length - String(n).replace(/0+$/, "").length;
const th = (a: number, b: number) => `${a} ${X} ${b} = ${a * b}; ${10 * a} has one zero and ${100 * b} has two, so ${a * b} is followed by three zeros: ${cm(a * b * 1000)}.`;
/** "Use the fact 6 × 7 = 42. What is 60 × 700?" */
const mtFact: Gen = (rnd, level) => {
  const [a, b] = fact(rnd, false), P = a * b * 1000, w = th(a, b);
  return nqC(level, `Use the fact ${a} ${X} ${b} = ${a * b}. What is ${10 * a} ${X} ${100 * b}?`, P, [[P / 10, `One zero was left out: tens times hundreds are thousands. ${w}`], [P * 10, `That is one zero too many. ${w}`], [10 * a + 100 * b, `That adds ${10 * a} and ${100 * b}; multiply instead. ${w}`]], w, 1000);
};
/** "How many zeros are at the end of the product 40 × 300?" (z0: the fact ends in 0 too) */
const mtZeros = (z0: boolean): Gen => (rnd, level) => {
  const [a, b] = fact(rnd, z0), P = a * b * 1000, k = zs(P), w = z0 ? `${a} ${X} ${b} = ${a * b} has a 0 of its own, and ${10 * a} and ${100 * b} add three more: ${cm(P)} has ${k} zeros.` : `${a} ${X} ${b} = ${a * b}; ${10 * a} has one zero and ${100 * b} has two: ${cm(P)} has ${k} zeros.`;
  return numQ(level, `How many zeros are at the end of the product ${10 * a} ${X} ${100 * b}?`, k, [[k - 1, z0 ? `That leaves out the 0 of ${a * b}. ${w}` : `Count the zeros of both factors. ${w}`], [k + 1, `That is one zero too many. ${w}`], [2, `${100 * b} has two zeros, and ${10 * a} has one more. ${w}`], [k + 2, `That is two zeros too many. ${w}`]], `${k}. ${w}`, { shuffle: true }, 9);
};
/** "Find the product: 50 × 800." */
const mtProd: Gen = (rnd, level) => {
  const z0 = pick(rnd, [true, false]), [a, b] = fact(rnd, z0), P = a * b * 1000, w = z0 ? `${th(a, b)} The 0 of ${a * b} stays.` : th(a, b);
  return nqC(level, `Find the product: ${10 * a} ${X} ${100 * b}.`, P, [[P / 10, z0 ? `The 0 of ${a * b} was left out. ${w}` : `A zero was left out. ${w}`], [P * 10, `That is one zero too many. ${w}`], [P / 100, `Two zeros are missing. ${w}`]], w, 1000);
};
/** "___ × 600 = 42,000. What number goes in the blank?" (or the hundreds factor missing) */
const mtMiss: Gen = (rnd, level) => {
  const [a, b] = fact(rnd, pick(rnd, [true, false])), P = a * b * 1000;
  if (pick(rnd, [true, false])) {
    const w = `${cm(P)} is ${a * b} thousands. ${a} ${X} ${b} = ${a * b}, and tens times hundreds are thousands: the blank is ${10 * a}.`;
    return nqC(level, `___ ${X} ${100 * b} = ${cm(P)}. What number goes in the blank?`, 10 * a, [[a, `${a} ${X} ${100 * b} is only ${cm(100 * a * b)}. ${w}`], [100 * a, `${cm(100 * a)} ${X} ${100 * b} is ${cm(P * 10)}. ${w}`], [a * b, `${a * b} is the fact's product, not a factor. ${w}`]], w, 10);
  }
  const w = `${cm(P)} is ${a * b} thousands. ${a} ${X} ${b} = ${a * b}, and tens times hundreds are thousands: the blank is ${100 * b}.`;
  return nqC(level, `${10 * a} ${X} ___ = ${cm(P)}. What number goes in the blank?`, 100 * b, [[10 * b, `${10 * a} ${X} ${10 * b} is only ${cm(100 * a * b)}. ${w}`], [1000 * b, `${10 * a} ${X} ${cm(1000 * b)} is ${cm(P * 10)}. ${w}`], [b, `${10 * a} ${X} ${b} is only ${10 * a * b}. ${w}`]], w, 100);
};
/** "70 × 900 is how many thousands?" */
const mtThou: Gen = (rnd, level) => {
  const [a, b] = fact(rnd, false), w = `${a} tens ${X} ${b} hundreds = ${a * b} thousands, because a ten times a hundred is a thousand: ${cm(a * b * 1000)}.`;
  return nqC(level, `${10 * a} ${X} ${100 * b} is how many thousands?`, a * b, [[a + b, `That adds ${a} and ${b}. ${w}`], [a * b * 10, `${a * b * 10} thousands is ${cm(a * b * 10000)}. ${w}`], [a * b * 100, `${cm(a * b * 100)} thousands is far too many. ${w}`]], w, 1);
};
/** "Which product is 24,000?" */
const mtWhich: Gen = (rnd, level) => {
  const [a, b] = fact(rnd, pick(rnd, [true, false])), P = a * b * 1000, R = `${10 * a} ${X} ${100 * b}`, w = `${R} = ${cm(P)}: ${a} ${X} ${b} = ${a * b}, then three zeros.`;
  const o = (x: number, y: number): TCand => [`${cm(x)} ${X} ${cm(y)}`, `${cm(x)} ${X} ${cm(y)} = ${cm(x * y)}. ${w}`];
  const c = b === 9 ? 8 : b + 1;
  return textQ(level, `Which product is ${cm(P)}?`, R, [o(10 * a, 10 * b), o(100 * a, 100 * b), o(10 * a, 100 * c), o(a, 100 * b)].filter(([s]) => s !== R), `${R}. ${w}`);
};
const MT_STORY = [
  (a: number, m: number) => `A school buys ${a} boxes of paper with ${m} sheets in each box. How many sheets does it buy?`,
  (a: number, m: number) => `An orchard has ${a} rows with ${m} apple trees in each row. How many apple trees are there?`,
  (a: number, m: number) => `A printer makes ${a} copies of a book with ${m} pages. How many pages does it print?`,
];
const mtStory: Gen = (rnd, level) => {
  const [a, b] = fact(rnd, pick(rnd, [true, false])), P = a * b * 1000, w = th(a, b);
  return nqC(level, pick(rnd, MT_STORY)(10 * a, 100 * b), P, [[P / 10, `A zero was left out: tens times hundreds are thousands. ${w}`], [P * 10, `That is one zero too many. ${w}`], [10 * a + 100 * b, `That adds; ${10 * a} groups of ${100 * b} means multiply. ${w}`]], w, 1000);
};

// ---- 4-2: a two-digit number times a multiple of ten ----
const tm = (rnd: Rnd): [number, number] => re(() => { const n = tw(rnd, 23, 98), d = int(rnd, 3, 9); return ones(n) * d >= 10 ? [n, d] : undefined; });
const tmw = (n: number, d: number) => `${n} ${X} ${d} = ${cm(n * d)}, and ${10 * d} is ten times ${d}, so ${n} ${X} ${10 * d} is ten times as much: ${cm(10 * n * d)}.`;
/** "To find 47 × 60, first find 47 × 6 = 282. What is 47 × 60?" */
const tmAssoc: Gen = (rnd, level) => {
  const [n, d] = tm(rnd), P = 10 * n * d, w = tmw(n, d);
  return nqC(level, `To find ${n} ${X} ${10 * d}, first find ${n} ${X} ${d} = ${cm(n * d)}. What is ${n} ${X} ${10 * d}?`, P, [[n * d, `That is ${n} ${X} ${d}; ${10 * d} is ten times as much. ${w}`], [100 * n * d, `That is one zero too many. ${w}`], [tens(n) * 10 * d, `That is only ${tens(n)} ${X} ${10 * d}. ${w}`]], w, 10);
};
/** "47 × 60 is 47 × 6 tens. How many tens is that?" */
const tmTens: Gen = (rnd, level) => {
  const [n, d] = tm(rnd), w = `${n} ${X} ${d} tens is ${n * d} tens, because ${n} ${X} ${d} = ${n * d}: ${n} ${X} ${10 * d} = ${cm(10 * n * d)}.`;
  return nqC(level, `${n} ${X} ${10 * d} is ${n} ${X} ${d} tens. How many tens is that?`, n * d, [[10 * n * d, `${cm(10 * n * d)} is the product; count it in tens. ${w}`], [n + d, `That adds ${n} and ${d}. ${w}`], [tens(n) * d + ones(n), `The ${ones(n)} ones must be multiplied by ${d} too. ${w}`]], w, 1);
};
/** "___ × 40 = 1,880. What number goes in the blank?" */
const tmMiss: Gen = (rnd, level) => {
  const [n, d] = tm(rnd), P = 10 * n * d, w = `${cm(P)} is ${n * d} tens and ${10 * d} is ${d} tens: ___ ${X} ${d} = ${n * d}, and ${n} ${X} ${d} = ${n * d}, so the blank is ${n}.`;
  return nqC(level, `___ ${X} ${10 * d} = ${cm(P)}. What number goes in the blank?`, n, [[10 * n, `${10 * n} ${X} ${10 * d} is ${cm(10 * P)}. ${w}`], [n * d, `${n * d} tens is the product; the blank is a factor. ${w}`]], w, 1);
};
/** "Sam found 47 × 60 = 282. What is the right product?" (a zero lost, or the ones not multiplied) */
const tmErr: Gen = (rnd, level) => {
  const [n, d] = tm(rnd), P = 10 * n * d, w = tmw(n, d), s = who(rnd), lost = pick(rnd, [true, false]), b = lost ? n * d : tens(n) * 10 * d + ones(n);
  return nqC(level, `${s} found ${n} ${X} ${10 * d} = ${cm(b)}. What is the right product?`, P, [[b, `That is ${s}'s answer: ${lost ? "the zero of the tens was lost" : `${ones(n)} was not multiplied by ${10 * d}`}. ${w}`], [P * 10, `That is one zero too many. ${w}`], [tens(n) * 10 * d, `That is only ${tens(n)} ${X} ${10 * d}. ${w}`]], w, 10);
};
/** "How much greater is 47 × 60 than 38 × 70?" */
const tmCmp: Gen = (rnd, level) => {
  const [[n, d], [m, e]] = re((): [number, number][] | undefined => { const x = tm(rnd), y = tm(rnd); return x[0] * x[1] > y[0] * y[1] + 30 && x[1] !== y[1] ? [x, y] : undefined; });
  const A = 10 * n * d, B = 10 * m * e, w = `${n} ${X} ${10 * d} = ${cm(A)} and ${m} ${X} ${10 * e} = ${cm(B)}; ${cm(A)} ${M} ${cm(B)} = ${cm(A - B)}.`;
  return nqC(level, `How much greater is ${n} ${X} ${10 * d} than ${m} ${X} ${10 * e}?`, A - B, [[A + B, `That adds the products; subtract. ${w}`], [(A - B) / 10, `A zero was lost: both products are tens. ${w}`], [A, `That is only ${n} ${X} ${10 * d}. ${w}`]], w, 10);
};
const TM_STORY = [
  (n: number, m: number) => `Each of ${m} buses carries ${n} students to a game. How many students ride the buses?`,
  (n: number, m: number) => `A bakery packs ${n} rolls in each of ${m} crates. How many rolls does it pack?`,
  (n: number, m: number) => `A team sells ${m} boxes of ${n} cookies each. How many cookies does it sell?`,
];
const tmStory: Gen = (rnd, level) => {
  const [n, d] = tm(rnd), P = 10 * n * d, w = tmw(n, d);
  return nqC(level, pick(rnd, TM_STORY)(n, 10 * d), P, [[n * d, `A zero was lost: ${10 * d} is ${d} tens. ${w}`], [tens(n) * 10 * d, `That is only ${tens(n)} ${X} ${10 * d}. ${w}`], [tens(n) * 10 * d + ones(n), `The ${ones(n)} ones must be multiplied by ${10 * d} too. ${w}`]], w, 10);
};

// ---- 4-3: estimates ----
const r10 = (n: number) => Math.round(n / 10) * 10;
const up = (n: number) => r10(n) > n;
/** Two-digit factors for estimates: ones digit never 0 or 5, so each rounds one clear way. */
const efac = (rnd: Rnd, lo: number, hi: number) => re((): [number, number] | undefined => { const a = tw(rnd, lo, hi, true), b = tw(rnd, lo, hi, true); return a !== b && r10(a) !== r10(b) ? [a, b] : undefined; });
const ew = (a: number, b: number) => `${a} rounds to ${r10(a)} and ${b} rounds to ${r10(b)}; ${r10(a)} ${X} ${r10(b)} = ${cm(r10(a) * r10(b))}.`;
const wrongWay = (n: number) => (up(n) ? r10(n) - 10 : r10(n) + 10);
const eSlips = (a: number, b: number, w: string): Cand[] => [
  [wrongWay(a) * r10(b), `${a} was rounded the wrong way: it is nearer ${r10(a)}. ${w}`],
  [r10(a) * wrongWay(b), `${b} was rounded the wrong way: it is nearer ${r10(b)}. ${w}`],
  [(r10(a) * r10(b)) / 10, `A zero was lost: tens times tens are hundreds. ${w}`],
  [r10(a) * r10(b) * 10, `That is one zero too many. ${w}`],
];
/** "Round each factor to the nearest ten to estimate 38 × 52. What is the estimate?" */
const esRound = (lo: number, hi: number): Gen => (rnd, level) => {
  const [a, b] = efac(rnd, lo, hi), E = r10(a) * r10(b), w = ew(a, b);
  return nqC(level, `Round each factor to the nearest ten to estimate ${a} ${X} ${b}. What is the estimate?`, E, eSlips(a, b, w), w, 100);
};
/** "38 × 52 is between which two numbers?" */
const esBetween: Gen = (rnd, level) => {
  const [a, b] = efac(rnd, 21, 89), P = a * b, lo = tens(a) * tens(b), hi = (tens(a) + 10) * (tens(b) + 10), R = `${cm(lo)} and ${cm(hi)}`;
  const w = `${a} is between ${tens(a)} and ${tens(a) + 10}, and ${b} is between ${tens(b)} and ${tens(b) + 10}: ${tens(a)} ${X} ${tens(b)} = ${cm(lo)} and ${tens(a) + 10} ${X} ${tens(b) + 10} = ${cm(hi)}.`;
  const c = [[hi, (tens(a) + 20) * (tens(b) + 20)], [(tens(a) - 10) * (tens(b) - 10), lo], [lo / 10, hi / 10], [lo * 10, hi * 10]].filter(([x, y]) => x > 0 && !(x < P && P < y)).map(([x, y]): TCand => [`${cm(x)} and ${cm(y)}`, `${a} ${X} ${b} is not between ${cm(x)} and ${cm(y)}. ${w}`]);
  return textQ(level, `${a} ${X} ${b} is between which two numbers?`, R, c, `${R}. ${w}`);
};
const MORE = ["More: both factors were rounded down", "Less: both factors were rounded up", "More: both factors were rounded up", "Less: both factors were rounded down"];
/** "Kai estimates 38 × 52 as 40 × 50 = 2,000. Is the exact product more or less than 2,000?" */
const esMore: Gen = (rnd, level) => {
  const [a, b] = re((): [number, number] | undefined => { const f = efac(rnd, 21, 89); return up(f[0]) === up(f[1]) ? f : undefined; }), E = r10(a) * r10(b), u = up(a);
  const R = MORE[u ? 1 : 0], w = `${a} and ${b} were both rounded ${u ? "up" : "down"}, so ${r10(a)} ${X} ${r10(b)} = ${cm(E)} is ${u ? "more" : "less"} than the exact product.`;
  return textQ(level, `${who(rnd)} estimates ${a} ${X} ${b} as ${r10(a)} ${X} ${r10(b)} = ${cm(E)}. Is the exact product more or less than ${cm(E)}?`, R, MORE.filter((x) => x !== R).map((x): TCand => [x, `Look at which way the factors were rounded. ${w}`]), `${R}. ${w}`);
};
const C25 = [24, 26, 49, 51, 74, 76];
const c25 = (n: number) => Math.round(n / 25) * 25;
/** "Use compatible numbers to estimate 26 × 41: think 25 × 40. What is the estimate?" */
const esCompat: Gen = (rnd, level) => {
  const c = pick(rnd, C25), b = re(() => { const x = tw(rnd, 12, 89, true); return r10(x) % 20 === 0 ? x : undefined; }), E = c25(c) * r10(b);
  const w = `${c} is close to ${c25(c)} and ${b} is close to ${r10(b)}; ${c25(c)} ${X} ${r10(b)} = ${cm(E)}, an easy product: ${c25(c)} ${X} ${r10(b) / 10} = ${c25(c) * r10(b) / 10}, then one zero.`;
  return nqC(level, `Use compatible numbers to estimate ${c} ${X} ${b}: think ${c25(c)} ${X} ${r10(b)}. What is the estimate?`, E, [[r10(c) * r10(b), `That rounds ${c} to ${r10(c)}; the compatible number is ${c25(c)}. ${w}`], [E / 10, `A zero was lost. ${w}`], [E * 10, `That is one zero too many. ${w}`]], w, 50);
};
/** "Which is the best estimate for 38 × 52 by rounding to tens?" */
const esWhich: Gen = (rnd, level) => {
  const [a, b] = efac(rnd, 21, 89), R = `${r10(a)} ${X} ${r10(b)}`, w = `${a} is nearer ${r10(a)} and ${b} is nearer ${r10(b)}.`;
  const o = (x: number, y: number): TCand => [`${x} ${X} ${y}`, `${x === r10(a) ? `${y} is not the nearest ten to ${b}` : `${x} is not the nearest ten to ${a}`}. ${w}`];
  return textQ(level, `Which is the best estimate for ${a} ${X} ${b} by rounding to tens?`, R, [o(wrongWay(a), r10(b)), o(r10(a), wrongWay(b)), o(wrongWay(a), wrongWay(b))], `${R}. ${w}`);
};

const EW_STORY = [
  (a: number, b: number) => `A theater has ${a} rows with ${b} seats in each row. Round each number to the nearest ten. About how many seats are there?`,
  (a: number, b: number) => `A school orders ${a} boxes of ${b} markers. Round each number to the nearest ten. About how many markers does it order?`,
  (a: number, b: number) => `A farm picks ${b} apples from each of ${a} trees. Round each number to the nearest ten. About how many apples does it pick?`,
];
/** "A theater has 38 rows with 52 seats in each row. Round each number to the nearest ten. About how many seats are there?" */
const ewEq = (lo: number, hi: number): Gen => (rnd, level) => {
  const [a, b] = efac(rnd, lo, hi), E = r10(a) * r10(b), w = ew(a, b);
  return nqC(level, pick(rnd, EW_STORY)(a, b), E, eSlips(a, b, w), w, 100);
};
/** "A bakery bakes 38 trays of 52 muffins. Which is the best way to estimate how many muffins it bakes?" */
const ewWhich: Gen = (rnd, level) => {
  const [a, b] = efac(rnd, 21, 89), R = `${r10(a)} ${X} ${r10(b)}`, w = `${a} is nearer ${r10(a)} and ${b} is nearer ${r10(b)}.`;
  const o = (x: number, y: number): TCand => [`${x} ${X} ${y}`, `${x === r10(a) ? `${y} is not the nearest ten to ${b}` : `${x} is not the nearest ten to ${a}`}. ${w}`];
  return textQ(level, `A bakery bakes ${a} trays of ${b} muffins. Which is the best way to estimate how many muffins it bakes?`, R, [o(wrongWay(a), r10(b)), o(r10(a), wrongWay(b)), o(wrongWay(a), wrongWay(b))], `${R}. ${w}`);
};
/** "Store A sold 38 packs of 52 stickers. Store B sold 21 packs of 49 stickers. Round each number to the nearest ten. About how many more stickers did Store A sell?" */
const ewMore: Gen = (rnd, level) => {
  const [[a, b], [c, d]] = re((): [number, number][] | undefined => { const x = efac(rnd, 31, 89), y = efac(rnd, 12, 59); return r10(x[0]) * r10(x[1]) > r10(y[0]) * r10(y[1]) && x[0] * x[1] > y[0] * y[1] ? [x, y] : undefined; });
  const A = r10(a) * r10(b), B = r10(c) * r10(d), w = `${r10(a)} ${X} ${r10(b)} = ${cm(A)} and ${r10(c)} ${X} ${r10(d)} = ${cm(B)}; ${cm(A)} ${M} ${cm(B)} = ${cm(A - B)}.`;
  return nqC(level, `Store A sold ${a} packs of ${b} stickers. Store B sold ${c} packs of ${d} stickers. Round each number to the nearest ten. About how many more stickers did Store A sell?`, A - B, [[A + B, `That adds the two estimates; subtract to find how many more. ${w}`], [A, `That is only Store A's estimate. ${w}`], [(A - B) / 10, `A zero was lost. ${w}`]], w, 100);
};
/** "A club needs 2,500 balloons. It buys 38 bags of 52 balloons. Use an estimate: does it have enough balloons?" */
const ewEnough: Gen = (rnd, level) => {
  const [a, b, N] = re((): [number, number, number] | undefined => {
    const [x, y] = efac(rnd, 21, 89), E = r10(x) * r10(y), P = x * y, n = pick(rnd, [E + int(rnd, 3, 8) * 100, E - int(rnd, 3, 8) * 100]);
    return n > 0 && n % 1000 !== 0 && (E >= n) === (P >= n) && Math.abs(P - n) >= 150 && Math.abs(E - n) >= 300 ? [x, y, n] : undefined;
  });
  const E = r10(a) * r10(b), yes = E >= N, w = `${ew(a, b)} ${cm(E)} is ${yes ? "more" : "less"} than ${cm(N)}, so there are ${yes ? "" : "not "}enough.`;
  const o = (y: boolean, e: number) => `${y ? "Yes" : "No"}: about ${cm(e)} balloons`, R = o(yes, E);
  return textQ(level, `A club needs ${cm(N)} balloons. It buys ${a} bags of ${b} balloons. Use an estimate: does it have enough balloons?`, R, [[o(!yes, E), `Compare the estimate with ${cm(N)}. ${w}`], [o(!yes, E / 10), `A zero was lost: tens times tens are hundreds. ${w}`], [o(yes, E * 10), `That estimate has one zero too many. ${w}`]], `${R}. ${w}`);
};

/** An answer far from the exact product: a zero more or less, or the factors added. */
const far = (a: number, b: number) => [a * b * 10, Math.floor((a * b) / 10), a + b];
/** "A school orders 38 boxes of 52 crayons. Lea says it orders 1,976 crayons. Use an estimate: is that reasonable?" */
const erYes: Gen = (rnd, level) => {
  const [a, b] = efac(rnd, 21, 89), P = a * b, c = pick(rnd, [P, P, P * 10, Math.floor(P / 10)]), E = r10(a) * r10(b), yes = c === P;
  const o = (y: boolean, e: number) => `${y ? "Yes" : "No"}: the estimate is ${cm(e)}`, R = o(yes, E), w = `${ew(a, b)} ${cm(c)} is ${yes ? "close to" : "far from"} ${cm(E)}.`;
  return textQ(level, `A school orders ${a} boxes of ${b} crayons. ${who(rnd)} says it orders ${cm(c)} crayons. Use an estimate: is that reasonable?`, R, [[o(!yes, E), `Compare ${cm(c)} with the estimate. ${w}`], [o(yes, E / 10), `That estimate lost a zero. ${w}`], [o(!yes, E * 10), `That estimate has one zero too many. ${w}`]], `${R}. ${w}`);
};
/** "A theater has 38 rows of 52 seats. Which number of seats is reasonable?" */
const erWhich: Gen = (rnd, level) => {
  const [a, b] = efac(rnd, 21, 89), P = a * b, E = r10(a) * r10(b), w = `${ew(a, b)} Only ${cm(P)} is close to ${cm(E)}.`;
  const [x10, d10, ad] = far(a, b);
  return textQ(level, `A theater has ${a} rows of ${b} seats. Which number of seats is reasonable?`, cm(P), [[cm(x10), `${cm(x10)} is about ten times the estimate. ${w}`], [cm(d10), `${cm(d10)} is far less than the estimate. ${w}`], [cm(ad), `${ad} adds ${a} and ${b}. ${w}`]], `${cm(P)}. ${w}`);
};
/** "A team sells 38 boxes of 52 cards. Tao says it sells 1,976 cards. Mei says 19,760. Whose answer is reasonable?" */
const erWho: Gen = (rnd, level) => {
  const [a, b] = efac(rnd, 21, 89), P = a * b, E = r10(a) * r10(b), [s, t] = two(rnd), k = int(rnd, 0, 2);
  const [x, y] = k === 0 ? [P, pick(rnd, [P * 10, Math.floor(P / 10)])] : k === 1 ? [pick(rnd, [P * 10, Math.floor(P / 10)]), P] : [P * 10, Math.floor(P / 10)];
  const R = k === 0 ? `${s}'s` : k === 1 ? `${t}'s` : "Neither", w = `${ew(a, b)} ${k === 2 ? `Neither ${cm(x)} nor ${cm(y)} is close to ${cm(E)}.` : `Only ${cm(P)} is close to ${cm(E)}.`}`;
  const all = [`${s}'s`, `${t}'s`, "Both", "Neither"];
  return textQ(level, `A team sells ${a} boxes of ${b} cards. ${s} says it sells ${cm(x)} cards. ${t} says ${cm(y)}. Whose answer is reasonable?`, R, all.filter((o) => o !== R).map((o): TCand => [o, `Compare each answer with the estimate. ${w}`]), `${R}. ${w}`);
};
/** "A garden has 38 rows of 52 tulips. About how many tulips are there? Choose the most reasonable estimate." */
const erClose: Gen = (rnd, level) => {
  const [a, b] = efac(rnd, 21, 89), E = r10(a) * r10(b), w = ew(a, b);
  return nqC(level, `A garden has ${a} rows of ${b} tulips. About how many tulips are there? Choose the most reasonable estimate.`, E, [[E * 10, `That is one zero too many. ${w}`], [E / 10, `A zero was lost: tens times tens are hundreds. ${w}`], [r10(a) + r10(b), `That adds the rounded numbers. ${w}`]], w, 100);
};
/** "A farm has 38 rows of 52 plants. Ana rounds to 40 × 50 = 2,000. Is the exact number of plants more or less than 2,000?" */
const erMore: Gen = (rnd, level) => {
  const [a, b] = re((): [number, number] | undefined => { const f = efac(rnd, 21, 89); return up(f[0]) === up(f[1]) ? f : undefined; }), E = r10(a) * r10(b), u = up(a);
  const R = MORE[u ? 1 : 0], w = `${a} and ${b} were both rounded ${u ? "up" : "down"}, so ${cm(E)} is ${u ? "more" : "less"} than the exact number.`;
  return textQ(level, `A farm has ${a} rows of ${b} plants. ${who(rnd)} rounds to ${r10(a)} ${X} ${r10(b)} = ${cm(E)}. Is the exact number of plants more or less than ${cm(E)}?`, R, MORE.filter((x) => x !== R).map((x): TCand => [x, `Look at which way the numbers were rounded. ${w}`]), `${R}. ${w}`);
};

// ---- 4-4: choose the area model ----
/** "Which multiplication does this area model show?" (an area model split on both sides, nothing inside) */
const caWhich: Gen = (rnd, level) => {
  const [a, b] = fac(rnd, 12, 89), R = `${a} ${X} ${b}`, w = `The side is ${tens(a)} + ${ones(a)} = ${a} and the top is ${tens(b)} + ${ones(b)} = ${b}: ${R}.`;
  const c: TCand[] = [[`${tens(a)} ${X} ${tens(b)}`, `That is only the biggest part. ${w}`], [`${tens(a) + ones(b)} ${X} ${tens(b) + ones(a)}`, `The ones were swapped between the factors. ${w}`], [`${10 * ones(a) + tens(a) / 10} ${X} ${10 * ones(b) + tens(b) / 10}`, `The tens and ones digits were swapped. ${w}`], [`${a} + ${b}`, `An area model shows a product, not a sum. ${w}`]];
  return textQ(level, "Which multiplication does this area model show?", R, c.filter(([o]) => o !== R && o !== `${b} ${X} ${a}`), `${R}. ${w}`, { pic: am2(a, b, { blank: true }) });
};
/** "An area model for 23 × 45 splits both factors by place value. Which numbers go on top and at the side?" */
const caSplit: Gen = (rnd, level) => {
  const [a, b] = fac(rnd, 12, 89), s = (x: number, y: number, u: number, v: number) => `${x} + ${y} on top, ${u} + ${v} at the side`, R = s(tens(b), ones(b), tens(a), ones(a));
  const w = `${b} = ${tens(b)} + ${ones(b)} and ${a} = ${tens(a)} + ${ones(a)}.`;
  return textQ(level, `An area model for ${a} ${X} ${b} splits both factors by place value. Which numbers go on top and at the side?`, R, [
    [s(tens(b) / 10, ones(b), tens(a) / 10, ones(a)), `The tens digits stand for tens: ${tens(b) / 10} tens is ${tens(b)}. ${w}`],
    [s(tens(a), ones(b), tens(b), ones(a)), `The tens were swapped between the factors. ${w}`],
    [s(tens(b), ones(b), tens(a) / 10, ones(a)), `At the side, ${tens(a) / 10} tens is ${tens(a)}. ${w}`],
  ].filter(([o]) => o !== R && o !== s(tens(a), ones(a), tens(b), ones(b))), `${R}. ${w}`);
};
/** "Which sum matches this area model?" (the four parts, nothing inside) */
const caSum: Gen = (rnd, level) => {
  const [a, b] = fac(rnd, 12, 89), f = four(a, b), R = plus(f), w = `${how2(a, b)}`;
  return textQ(level, "Which sum matches this area model?", R, [
    [plus([f[0], f[3]]), `All four parts are needed. ${w}`],
    [plus([f[0] / 10, f[1], f[2], f[3]]), `${tens(a)} ${X} ${tens(b)} is hundreds: ${cm(f[0])}. ${w}`],
    [plus([f[0], f[1] / 10, f[2] / 10, f[3]]), `The middle parts are tens times ones: ${cm(f[1])} and ${cm(f[2])}. ${w}`],
  ], `${R}. ${w}`, { pic: am2(a, b, { blank: true }) });
};
/** "What number goes where the question mark is on top of the area model?" (or at its side) */
const caMiss: Gen = (rnd, level) => {
  const [a, b] = fac(rnd, 12, 89), top = pick(rnd, [true, false]), j = int(rnd, 0, 1), f = four(a, b);
  if (top) {
    const t = [tens(b), ones(b)][j], part = f[j], w = `The part under the question mark is ${cm(part)} and its row is ${tens(a)} tall: ${tens(a)} ${X} ${t} = ${cm(part)}, so the top is ${t}.`;
    return nqC(level, "What number goes where the question mark is on top of the area model?", t, [[part, `${cm(part)} is the part, not its width. ${w}`], [j ? b : tens(b) / 10, j ? `${b} is the whole top. ${w}` : `${tens(b) / 10} tens is ${tens(b)}. ${w}`], [part - tens(a), `Taking ${tens(a)} away does not find the width: think ${tens(a)} ${X} ___ = ${cm(part)}. ${w}`]], w, j ? 1 : 10, { pic: am2(a, b, { askTop: j }) });
  }
  const sd = [tens(a), ones(a)][j], part = f[2 * j], w = `The part next to the question mark is ${cm(part)} and its column is ${tens(b)} wide: ___ ${X} ${tens(b)} = ${cm(part)}, so the side is ${sd}.`;
  return nqC(level, "What number goes where the question mark is at the side of the area model?", sd, [[part, `${cm(part)} is the part, not its height. ${w}`], [j ? a : tens(a) / 10, j ? `${a} is the whole side. ${w}` : `${tens(a) / 10} tens is ${tens(a)}. ${w}`], [part - tens(b), `Taking ${tens(b)} away does not find the side: think ___ ${X} ${tens(b)} = ${cm(part)}. ${w}`]], w, j ? 1 : 10, { pic: am2(a, b, { askLeft: j }) });
};
/** "Which is equal to 23 × 45?" */
const caEq: Gen = (rnd, level) => {
  const [a, b] = fac(rnd, 12, 89), e = (l: number[][]) => l.map(([x, y]) => `(${x} ${X} ${y})`).join(" + "), F = fourE(a, b), R = e(F), w = how2(a, b);
  return textQ(level, `Which is equal to ${a} ${X} ${b}?`, R, [
    [e([F[0], F[3]]), `Only two parts: ${tens(a)} ${X} ${ones(b)} and ${ones(a)} ${X} ${tens(b)} are missing. ${w}`],
    [e([[tens(a), tens(b) / 10], F[1], [ones(a), tens(b) / 10], F[3]]), `${tens(b) / 10} is not ${tens(b)}. ${w}`],
    [`(${tens(a)} + ${tens(b)}) ${X} (${ones(a)} + ${ones(b)})`, `That puts the tens together and the ones together. ${w}`],
  ], `${R}. ${w}`);
};

// ---- 4-5: area models, box multiplication ----
/** "What is 23 × 45? Add the parts of the area model." */
const amAll = (lo: number, hi: number): Gen => (rnd, level) => {
  const [a, b] = fac(rnd, lo, hi), w = how2(a, b);
  return nqC(level, `What is ${a} ${X} ${b}? Add the parts of the area model.`, a * b, slips(a, b, w).slice(0, 2).concat(slips(a, b, w).slice(4)), w, 10, { pic: am2(a, b) });
};
/** "The area model shows 23 × 45. What product goes in the part with the question mark?" */
const amPart: Gen = (rnd, level) => {
  const [a, b] = fac(rnd, 12, 89), j = int(rnd, 0, 3), F = fourE(a, b)[j], f = four(a, b), v = f[j], show = f.map((x, i) => (i === j ? null : x));
  const w = `The part is ${F[0]} tall and ${F[1]} wide: ${F[0]} ${X} ${F[1]} = ${cm(v)}.`;
  return nqC(level, `The area model shows ${a} ${X} ${b}. What product goes in the part with the question mark?`, v, [[F[0] + F[1], `That adds ${F[0]} and ${F[1]}. ${w}`], [v * 10, `That is one zero too many. ${w}`], [v / 10, `A zero was lost. ${w}`]].filter(([x]) => Number.isInteger(x) && x !== v) as Cand[], w, v >= 100 ? 10 : 1, { pic: am2(a, b, { show }) });
};
/** "The whole area model is 1,035. What product goes in the part with the question mark?" */
const amWhole: Gen = (rnd, level) => {
  const [a, b] = fac(rnd, 31, 98), j = int(rnd, 0, 3), f = four(a, b), v = f[j], show = f.map((x, i) => (i === j ? null : x)), known = f.filter((_, i) => i !== j), P = a * b;
  const w = `The three parts shown add to ${cm(P - v)}; ${cm(P)} ${M} ${cm(P - v)} = ${cm(v)}.`;
  return nqC(level, `The whole area model is ${cm(P)}. What product goes in the part with the question mark?`, v, [[P - v, `That is the sum of the other parts. ${w}`], [P - known[0], `Take away all three parts shown, not only ${cm(known[0])}. ${w}`], [P + v, `Subtract the parts from the whole. ${w}`]], w, v >= 100 ? 10 : 1, { pic: am2(a, b, { show, side: a }) });
};

/** "This box multiplication shows 34 × 27. What number goes in the box with the question mark?" */
const bxBox: Gen = (rnd, level) => {
  const [a, b] = fac(rnd, 12, 89), j = int(rnd, 0, 3), F = fourE(a, b)[j], f = four(a, b), v = f[j], w = `The box is in the row of ${F[0]} and the column of ${F[1]}: ${F[0]} ${X} ${F[1]} = ${cm(v)}.`;
  return nqC(level, `This box multiplication shows ${a} ${X} ${b}. What number goes in the box with the question mark?`, v, [[F[0] + F[1], `In a box, multiply its row and column numbers. ${w}`], [v * 10, `That is one zero too many. ${w}`], [v / 10, `A zero was lost. ${w}`]].filter(([x]) => Number.isInteger(x) && x !== v) as Cand[], w, v >= 100 ? 10 : 1, { pic: am2(a, b, { show: f.map((x, i) => (i === j ? null : x)) }) });
};
/** "In this box multiplication for 34 × 27, what is the sum of the top row?" (or of the left column) */
const bxLine: Gen = (rnd, level) => {
  const [a, b] = fac(rnd, 12, 89), f = four(a, b), row = pick(rnd, [true, false]);
  if (row) {
    const v = f[0] + f[1], w = `The top row is ${tens(a)} ${X} ${b}: ${cm(f[0])} + ${cm(f[1])} = ${cm(v)}.`;
    return nqC(level, `In this box multiplication for ${a} ${X} ${b}, what is the sum of the top row?`, v, [[f[0], `That is only one box of the row. ${w}`], [a * b, `That is all four boxes. ${w}`], [f[0] + f[2], `That is the left column. ${w}`]], w, 10, { pic: am2(a, b) });
  }
  const v = f[0] + f[2], w = `The left column is ${tens(b)} ${X} ${a}: ${cm(f[0])} + ${cm(f[2])} = ${cm(v)}.`;
  return nqC(level, `In this box multiplication for ${a} ${X} ${b}, what is the sum of the left column?`, v, [[f[0], `That is only one box of the column. ${w}`], [a * b, `That is all four boxes. ${w}`], [f[0] + f[1], `That is the top row. ${w}`]], w, 10, { pic: am2(a, b) });
};
/** "Find the two missing boxes, then add all four. What is 34 × 27?" */
const bxTwo: Gen = (rnd, level) => {
  const [a, b] = fac(rnd, 31, 98), f = four(a, b), [i, j] = pick(rnd, [[0, 3], [1, 2], [0, 1], [2, 3]]), show = f.map((x, k) => (k === i || k === j ? null : x)), w = how2(a, b), P = a * b;
  return nqC(level, `Find the two missing boxes, then add all four. What is ${a} ${X} ${b}?`, P, [[P - f[i] - f[j], `The two missing boxes must be added too. ${w}`], ...slips(a, b, w).slice(0, 2)], w, 10, { pic: am2(a, b, { show }) });
};
/** "Ana's boxes for 34 × 27 are 600, 80, 21 and 28. Which box is wrong?" */
const bxErr: Gen = (rnd, level) => {
  const [a, b] = re((): [number, number] | undefined => { const f = fac(rnd, 12, 89), v = four(...f); return new Set([...v, v[1] / 10, v[2] / 10, v[0] / 10].map(String)).size === 7 ? f : undefined; });
  const f = four(a, b), j = int(rnd, 0, 2), bad = f.map((x, i) => (i === j ? x / 10 : x)), F = fourE(a, b)[j], s = who(rnd);
  const w = `${F[0]} ${X} ${F[1]} = ${cm(f[j])}, not ${cm(bad[j])}.`;
  return textQ(level, `${s}'s boxes for ${a} ${X} ${b} are ${bad.slice(0, 3).map(cm).join(", ")} and ${cm(bad[3])}. Which box is wrong?`, cm(bad[j]), bad.flatMap((x, i): TCand[] => (i === j ? [] : [[cm(x), `${cm(x)} = ${fourE(a, b)[i][0]} ${X} ${fourE(a, b)[i][1]} is right. ${w}`]])), `${cm(bad[j])}. ${w}`);
};

// ---- 4-6: partial products, the product, stories ----
/** The partial products in the order of the written way: ones × ones, ones × tens, tens × ones, tens × tens (b below a). */
const pOrd = (a: number, b: number) => [ones(b) * ones(a), ones(b) * tens(a), tens(b) * ones(a), tens(b) * tens(a)];
const pw = (a: number, b: number) => { const l = [[ones(b), ones(a)], [ones(b), tens(a)], [tens(b), ones(a)], [tens(b), tens(a)]]; return `${l.map(([x, y]) => `${x} ${X} ${y} = ${cm(x * y)}`).join(", ")}; ${plus(pOrd(a, b))} = ${cm(a * b)}.`; };
/** "Use partial products to find 34 × 27." */
const ppFind = (lo: number, hi: number): Gen => (rnd, level) => {
  const [a, b] = fac(rnd, lo, hi), w = pw(a, b);
  return nqC(level, `Use partial products to find ${a} ${X} ${b}.`, a * b, slips(a, b, w), w, 10);
};
/** "Which partial products give 34 × 27?" */
const ppWhich: Gen = (rnd, level) => {
  const [a, b] = fac(rnd, 12, 89), o = pOrd(a, b), R = plus(o), w = pw(a, b);
  return textQ(level, `Which partial products give ${a} ${X} ${b}?`, R, [
    [plus([o[0], o[3]]), `Only two partial products: all four are needed. ${w}`],
    [plus([o[0], o[1] / 10, o[2] / 10, o[3] / 10]), `The zeros were lost: ${ones(b)} ${X} ${tens(a)} = ${cm(o[1])}. ${w}`],
    [plus([o[0], o[1], o[2] / 10, o[3] / 10]), `The tens row lost its zeros: ${tens(b)} ${X} ${ones(a)} = ${cm(o[2])}. ${w}`],
  ], `${R}. ${w}`);
};
/** "34 × 27 = 28 + 210 + ___ + 600. What number goes in the blank?" */
const ppBlank: Gen = (rnd, level) => {
  const [a, b] = fac(rnd, 12, 89), o = pOrd(a, b), j = int(rnd, 1, 3), v = o[j], w = pw(a, b), F = [[ones(b), ones(a)], [ones(b), tens(a)], [tens(b), ones(a)], [tens(b), tens(a)]][j];
  return nqC(level, `${a} ${X} ${b} = ${o.map((x, i) => (i === j ? "___" : cm(x))).join(" + ")}. What number goes in the blank?`, v, [[v / 10, `A zero was lost: ${F[0]} ${X} ${F[1]} = ${cm(v)}. ${w}`], [v * 10, `That is one zero too many. ${w}`], [F[0] + F[1], `That adds ${F[0]} and ${F[1]}. ${w}`]].filter(([x]) => Number.isInteger(x)) as Cand[], w, 10);
};
/** "Three partial products of 34 × 27 are 28, 210 and 80. What is the missing partial product?" */
const ppMiss: Gen = (rnd, level) => {
  const [a, b] = fac(rnd, 31, 98), o = pOrd(a, b), v = o[3], w = pw(a, b), P = a * b;
  return nqC(level, `Three partial products of ${a} ${X} ${b} are ${cm(o[0])}, ${cm(o[1])} and ${cm(o[2])}. What is the missing partial product?`, v, [[v / 10, `Tens times tens are hundreds: ${tens(b)} ${X} ${tens(a)} = ${cm(v)}. ${w}`], [P, `That is the whole product. ${w}`], [P - o[0] - o[1] - o[2] + o[0], `Only the tens times the tens are missing. ${w}`]], w, 100);
};
/** "Kai found 34 × 27 with the partial products 28 + 210 + 8 + 60 = 306. What is the right product?" */
const ppErr: Gen = (rnd, level) => {
  const [a, b] = fac(rnd, 31, 98), o = pOrd(a, b), bad = [o[0], o[1], o[2] / 10, o[3] / 10], s = who(rnd), B = bad.reduce((x, y) => x + y, 0), w = pw(a, b);
  return nqC(level, `${s} found ${a} ${X} ${b} with the partial products ${plus(bad)} = ${cm(B)}. What is the right product?`, a * b, [[B, `That is ${s}'s answer: the tens row lost its zeros. ${w}`], ...slips(a, b, w).slice(0, 2)], w, 10);
};

/** "Find the product: 34 × 27." */
const muProd = (lo: number, hi: number): Gen => (rnd, level) => {
  const [a, b] = fac(rnd, lo, hi), w = how2(a, b);
  return nqC(level, `Find the product: ${a} ${X} ${b}.`, a * b, slips(a, b, w), w, 10);
};
/** "How much greater is 34 × 27 than 34 × 25?" */
const muCmp: Gen = (rnd, level) => {
  const [a, b] = fac(rnd, 21, 89), d = int(rnd, 2, 5), c = b - d;
  if (c % 10 === 0 || c < 11) return muCmp(rnd, level);
  const w = `${a} ${X} ${b} has ${d} more groups of ${a} than ${a} ${X} ${c}: ${d} ${X} ${a} = ${a * d}.`;
  return nqC(level, `How much greater is ${a} ${X} ${b} than ${a} ${X} ${c}?`, a * d, [[d, `It is ${d} more groups of ${a}, not ${d} more. ${w}`], [a * c, `That is ${a} ${X} ${c} itself. ${w}`], [a + d, `That adds ${d}; each group is ${a}. ${w}`]], w, 1);
};
/** "Sam found 34 × 27 = 306. What is the right product?" (the zero of the tens row forgotten) */
const muErr: Gen = (rnd, level) => {
  const [a, b] = fac(rnd, 21, 98), s = who(rnd), B = a * ones(b) + a * (tens(b) / 10), w = `${a} ${X} ${ones(b)} = ${cm(a * ones(b))} and ${a} ${X} ${tens(b)} = ${cm(a * tens(b))}; ${cm(a * ones(b))} + ${cm(a * tens(b))} = ${cm(a * b)}.`;
  return nqC(level, `${s} found ${a} ${X} ${b} = ${cm(B)}. What is the right product?`, a * b, [[B, `That is ${s}'s answer: the tens row needs a zero, ${a} ${X} ${tens(b)} = ${cm(a * tens(b))}. ${w}`], [a * ones(b) + a * tens(b) * 10, `The tens row has one zero, not two. ${w}`], [a * tens(b), `That is only ${a} ${X} ${tens(b)}. ${w}`]], w, 10);
};
/** "What digit goes in the box? 3□ × 27 = 918" */
const muDigit: Gen = (rnd, level) => {
  const [a, b] = fac(rnd, 21, 98), P = a * b, ta = String(a)[0], d = ones(a), box = `${ta}□`, w = `${a} ${X} ${b} = ${cm(P)}: ${ones(a)} ${X} ${ones(b)} = ${ones(a) * ones(b)} ends in ${ones(a) * ones(b) % 10}, like ${cm(P)}.`;
  const ok = (x: number) => (Number(ta) * 10 + x) * b === P;
  const c = [1, -1, 2, -2, 3, -3, 4, -4].map((k) => d + k).filter((x) => x >= 0 && x <= 9 && !ok(x));
  return textQ(level, `What digit goes in the box? ${box} ${X} ${b} = ${cm(P)}`, String(d), c.map((x): TCand => [String(x), `${ta}${x} ${X} ${b} = ${cm((Number(ta) * 10 + x) * b)}. ${w}`]), `${d}. ${w}`);
};

const WP = [
  (a: number, b: number) => `A theater has ${a} rows with ${b} seats in each row. How many seats are in the theater?`,
  (a: number, b: number) => `A beekeeper fills ${a} boxes with ${b} jars of honey in each box. How many jars are filled?`,
  (a: number, b: number) => `A team plays ${a} games and scores ${b} points in each game. How many points does it score?`,
  (a: number, b: number) => `A garden has ${a} rows of ${b} tulips. How many tulips are in the garden?`,
  (a: number, b: number) => `A bus holds ${b} students. How many students can ${a} buses hold?`,
];
/** One-step stories: equal groups and arrays. */
const wpEq = (lo: number, hi: number): Gen => (rnd, level) => {
  const [a, b] = fac(rnd, lo, hi), w = how2(a, b);
  return nqC(level, pick(rnd, WP)(a, b), a * b, [[a + b, `That adds ${a} and ${b}; equal groups mean multiply. ${w}`], ...slips(a, b, w)], w, 10);
};
/** "A small school has 36 students. A big school has 14 times as many students. How many students does the big school have?" */
const wpTimes: Gen = (rnd, level) => {
  const [a, b] = fac(rnd, 12, 59), w = `${b} times as many as ${a} is ${a} ${X} ${b}. ${how2(a, b)}`;
  return nqC(level, `A small school has ${a} students. A big school has ${b} times as many students. How many students does the big school have?`, a * b, [[a + b, `"Times as many" means multiply. ${w}`], [a * b + a, `That adds the small school too; the question asks for the big school only. ${w}`], ...slips(a, b, w)], w, 10);
};

// ---- 4-7: multi-step stories ----
/** "A school buys 24 boxes of 36 pencils and 18 boxes of 25 erasers. How many pencils and erasers does it buy?" */
const msBoth: Gen = (rnd, level) => {
  const [a, b] = fac(rnd, 12, 49), [c, d] = fac(rnd, 12, 49), A = a * b, B = c * d, w = `${a} ${X} ${b} = ${cm(A)} and ${c} ${X} ${d} = ${cm(B)}; ${cm(A)} + ${cm(B)} = ${cm(A + B)}.`;
  return nqC(level, `A school buys ${a} boxes of ${b} pencils and ${c} boxes of ${d} erasers. How many pencils and erasers does it buy?`, A + B, [[A, `That is only the pencils. ${w}`], [Math.abs(A - B), `Add the two products; the question asks how many in all. ${w}`], [(a + c) * (b + d), `Each kind must be multiplied on its own. ${w}`]], w, 10);
};
/** "A farm stand packs 32 crates of 24 apples. It sells 450 apples. How many apples are left?" */
const msLeft: Gen = (rnd, level) => {
  const [a, b] = fac(rnd, 21, 79), P = a * b, s = re(() => { const x = int(rnd, 12, Math.floor(P / 10) - 1) * 10 + int(rnd, 1, 9); return x < P - 50 ? x : undefined; }), w = `${a} ${X} ${b} = ${cm(P)}; ${cm(P)} ${M} ${cm(s)} = ${cm(P - s)}.`;
  return nqC(level, `A farm stand packs ${a} crates of ${b} apples. It sells ${cm(s)} apples. How many apples are left?`, P - s, [[P + s, `Apples that are sold are taken away: subtract. ${w}`], [P, `That leaves out the apples sold. ${w}`], [P - s - 10, `Check the subtraction: ${cm(P)} ${M} ${cm(s)}. ${w}`]], w, 10);
};
/** "Store A sold 26 packs of 48 cards. Store B sold 19 packs of 52 cards. How many more cards did Store A sell?" */
const msMore: Gen = (rnd, level) => {
  const [[a, b], [c, d]] = re((): [number, number][] | undefined => { const x = fac(rnd, 21, 89), y = fac(rnd, 12, 59); return x[0] * x[1] > y[0] * y[1] + 50 ? [x, y] : undefined; });
  const A = a * b, B = c * d, w = `${a} ${X} ${b} = ${cm(A)} and ${c} ${X} ${d} = ${cm(B)}; ${cm(A)} ${M} ${cm(B)} = ${cm(A - B)}.`;
  return nqC(level, `Store A sold ${a} packs of ${b} cards. Store B sold ${c} packs of ${d} cards. How many more cards did Store A sell?`, A - B, [[A + B, `"How many more" means subtract. ${w}`], [A, `That is only Store A's cards. ${w}`], [B, `That is only Store B's cards. ${w}`]], w, 10);
};
/** "A club has 15 teams of 12 players. Each player gets 3 tickets. How many tickets does the club give?" */
const msThree: Gen = (rnd, level) => {
  const [a, b] = fac(rnd, 12, 39), k = int(rnd, 2, 6), P = a * b * k, w = `${a} ${X} ${b} = ${cm(a * b)} players; ${cm(a * b)} ${X} ${k} = ${cm(P)} tickets.`;
  return nqC(level, `A club has ${a} teams of ${b} players. Each player gets ${k} tickets. How many tickets does the club give?`, P, [[a * b, `That is the number of players; each gets ${k} tickets. ${w}`], [a * b + k, `Each player gets ${k}: multiply, do not add. ${w}`], [a * k + b, `Find the players first: ${a} ${X} ${b}. ${w}`]], w, 10);
};
/** "A bakery bakes 36 trays of 24 rolls in the morning and 18 trays of 24 rolls in the afternoon. How many rolls does it bake?" */
const msSame: Gen = (rnd, level) => {
  const [a, b] = fac(rnd, 12, 49), c = re(() => { const x = tw(rnd, 12, 49); return x !== a && x !== b ? x : undefined; }), P = (a + c) * b, w = `${a} ${X} ${b} = ${cm(a * b)} and ${c} ${X} ${b} = ${cm(c * b)}; ${cm(a * b)} + ${cm(c * b)} = ${cm(P)}. Or ${a} + ${c} = ${a + c} trays: ${a + c} ${X} ${b} = ${cm(P)}.`;
  return nqC(level, `A bakery bakes ${a} trays of ${b} rolls in the morning and ${c} trays of ${b} rolls in the afternoon. How many rolls does it bake?`, P, [[a * b, `That is only the morning. ${w}`], [a + c + b, `Each tray has ${b} rolls: multiply. ${w}`], [(a - c > 0 ? a - c : c - a) * b, `Add the trays; do not subtract. ${w}`]], w, 10);
};
/** "A library has 23 shelves of 34 books. It gets 12 boxes of 18 more books. How many books does it have now?" */
const msNow: Gen = (rnd, level) => {
  const [a, b] = fac(rnd, 21, 59), [c, d] = fac(rnd, 12, 29), P = a * b + c * d, w = `${a} ${X} ${b} = ${cm(a * b)} and ${c} ${X} ${d} = ${cm(c * d)}; ${cm(a * b)} + ${cm(c * d)} = ${cm(P)}.`;
  return nqC(level, `A library has ${a} shelves of ${b} books. It gets ${c} boxes of ${d} more books. How many books does it have now?`, P, [[a * b, `That leaves out the new books. ${w}`], [a * b + c + d, `The new books are ${c} boxes of ${d}: multiply. ${w}`], [a * b - c * d, `The library gets more books: add. ${w}`]], w, 10);
};

const T4 = {
  mt: Q(mtFact, mtZeros(false), mtProd, mtMiss, either(mtThou, mtWhich, mtZeros(true)), mtStory),
  tm: Q(tmAssoc, tmTens, tmMiss, tmErr, tmCmp, tmStory),
  es: Q(esRound(12, 49), esWhich, esBetween, esMore, esRound(51, 94), esCompat),
  ew: Q(ewEq(12, 49), ewEq(12, 59), ewWhich, ewEq(51, 94), ewMore, ewEnough),
  er: Q(erWhich, erClose, erYes, erMore, erWho, erYes),
  ca: Q(caWhich, caSplit, caSum, caMiss, caEq, caMiss),
  am: Q(amAll(12, 39), amPart, amPart, amAll(41, 98), amWhole, amWhole),
  bx: Q(bxBox, bxBox, bxLine, bxLine, bxTwo, bxErr),
  pp: Q(ppFind(12, 39), ppWhich, ppBlank, ppFind(41, 98), ppMiss, ppErr),
  mu: Q(muProd(12, 39), muProd(21, 59), muCmp, muErr, muProd(61, 98), muDigit),
  wp: Q(wpEq(12, 29), wpEq(12, 39), wpEq(21, 59), wpTimes, wpEq(51, 98), wpTimes),
  ms: Q(msBoth, msSame, msLeft, msMore, msThree, msNow),
};

const T4I = {
  mt: I("Two multiples of ten", "A multiple of ten ends in 0. To multiply two of them, first multiply the digits in front of the zeros: a basic fact. Then write all the zeros of both factors after it. Tens times tens are hundreds, and tens times hundreds are thousands. When the fact ends in 0 itself (like five times eight), keep that zero and still write the others. To find a missing factor, think of the fact, then count the zeros.", "80 × 1,200: 8 × 12 = 96, then three zeros: 96,000. Ninety times five thousand: forty-five, then four zeros: 450,000."),
  tm: I("A two-digit number times tens", "A multiple of ten is a number of tens: sixty is 6 tens. So a two-digit number times sixty is that number times 6, made ten times as much. Multiply by the one-digit number first (regroup if you need), then write one zero. The product is that many tens. To find a missing factor, think of the tens. To compare two products, find both and subtract. Do not lose the zero, and multiply both the tens and the ones.", "93 × 70: 93 × 7 = 651, so 93 × 70 = 6,510, which is 651 tens."),
  es: I("Estimate two-digit products", "To estimate, round each factor to the nearest ten and multiply the tens: tens times tens are hundreds. A ones digit of 5 or more rounds up; less rounds down. The product is between the product of the tens below and the tens above. If both factors were rounded up, the estimate is more than the exact product; if both were rounded down, it is less. Compatible numbers like 25, 50 and 75 are also easy to multiply.", "96 × 99 is about 100 × 100 = 10,000; both were rounded up, so the exact product is less. 99 × 4 is near 100 × 4."),
  ew: I("Estimate in stories", "Find the equal groups in the story: how many groups and how many in each. Round both numbers to the nearest ten and multiply to find about how many. To compare two estimates, subtract. To decide whether there are enough, compare the estimate with the number needed. An estimate is not exact, so it answers \"about how many\".", "A stadium has 97 sections of 98 seats: about 100 × 100 = 10,000 seats, more than 9,000 people."),
  er: I("Is the answer reasonable?", "Before you trust an answer, estimate: round each factor to the nearest ten and multiply. A reasonable answer is close to the estimate. An answer about ten times bigger or ten times smaller is not reasonable: a zero was lost or added. If both numbers were rounded up, the exact answer is less than the estimate; if both were rounded down, it is more.", "A school has 96 rooms of 97 chairs. Someone says 931 chairs: the estimate is 100 × 100 = 10,000, so 931 is not reasonable."),
  ca: I("Choose the area model", "An area model for a two-digit number times a two-digit number splits both factors by place value. One factor goes on top as tens + ones, the other at the side as tens + ones. That makes four parts: tens × tens, tens × ones, ones × tens and ones × ones. The whole model is the product, and it equals the sum of the four parts. A part's width or height is the number that times the other side gives the part.", "For 96 × 97: 90 + 6 at the side, 90 + 7 on top; parts 8,100, 630, 540 and 42."),
  am: I("Use an area model", "Write the factors split into tens and ones on top and at the side. In each part, multiply its height by its width; tens times tens are hundreds. Add the four parts to find the product. If the whole is known, a missing part is the whole minus the parts you know.", "96 × 98: 90 × 90 = 8,100, 90 × 8 = 720, 6 × 90 = 540, 6 × 8 = 48; the sum is 9,408."),
  bx: I("Box multiplication", "Box multiplication is an area model drawn as a grid of boxes. Write one factor's tens and ones on top and the other's at the side. Fill each box with its row number times its column number, then add all four boxes. A row of boxes is the side number times the whole top factor; a column is the top number times the whole side factor. Check that no box lost a zero.", "97 × 96: 90 × 90 = 8,100, 90 × 6 = 540, 7 × 90 = 630, 7 × 6 = 42; the sum is 9,312."),
  pp: I("Partial products", "Write one factor below the other. Multiply each place of the bottom factor by each place of the top factor: ones by ones, ones by tens, tens by ones and tens by tens. These four partial products add up to the product. The tens of the bottom factor make tens, so their partial products end in 0. Write every zero.", "98 × 97: 7 × 8 = 56, 7 × 90 = 630, 90 × 8 = 720, 90 × 90 = 8,100; the sum is 9,506."),
  mu: I("Multiply two-digit numbers", "Multiply the top factor by the ones of the bottom factor. Then multiply it by the tens of the bottom factor: that row is tens, so it ends in a zero. Add the two rows. One more group of the top factor adds the top factor once more. For a missing digit, try digits until the product matches; the ones digits multiplied give the last digit of the product. Check with an estimate.", "99 × 96: 99 × 6 = 594 and 99 × 90 = 8,910; 594 + 8,910 = 9,504. 99 × 97 is 99 more."),
  wp: I("Multiplication stories", "Find the number of groups and the number in each group, or the rows and how many in each row. Multiply them. \"Times as many\" also means multiply. Use partial products or an area model, then check that the answer is close to an estimate.", "A stadium has 98 rows with 99 seats in each row: 98 × 99 = 9,702 seats. 9,702 is close to 100 × 100."),
  ms: I("Multi-step problems", "Some stories need two or three steps. Find what the question asks, then plan: multiply the equal groups first. Add to find how many in all; subtract to find how many are left or how many more. With two kinds of groups, multiply each, then add. Write each step and check that the answer makes sense.", "A shop has 97 boxes of 98 pins and sells 9,000: 9,506 − 9,000 = 506 left. 95 trays of 96 and 3 trays of 96 is 98 trays: 9,408."),
};
for (const parts_ of Object.values(T4I)) for (const p of parts_) for (const m of dc(p.text).matchAll(/(?=(?<!\d)(\d+ [+−×] \d+)(?!\d))/g)) BAN.push(m[1]);

export const CHAPTERS: GkChapter[] = [
  C("4.1.1", T4I.mt, T4.mt),
  C("4.2.1", T4I.tm, T4.tm),
  C("4.3.1", T4I.es, T4.es), C("4.3.2", T4I.ew, T4.ew), C("4.3.3", T4I.er, T4.er),
  C("4.4.1", T4I.ca, T4.ca),
  C("4.5.1", T4I.am, T4.am), C("4.5.2", T4I.bx, T4.bx),
  C("4.6.1", T4I.pp, T4.pp), C("4.6.2", T4I.mu, T4.mu), C("4.6.3", T4I.wp, T4.wp),
  C("4.7.1", T4I.ms, T4.ms),
];
