// Math mode M9, Grade 3 Topic 10
// ==== Topic 10: Multiply by Multiples of 10. Grade 2 skip-counts by tens and adds tens, and Grade 3 Topics 1 to 5 know
// the facts to 10 × 10 (10 × n among them). Topic 10 multiplies a one-digit number by a multiple of 10 from 20 to 90
// (Common Core 3.NBT.A.3, 3.OA.B.5, 3.MD.B.3): the basic fact and one zero (a fact that ends in 0 keeps its zero), counting
// by the multiple, a missing factor (the tens one or the one-digit one), one more ten in the factor; place value (the
// product as a number of tens, "which is the same", stories with equal groups of tens, the greatest product, two-step
// stories); the properties (associative: the fact times 10; commutative; distributive: the multiple split in two; which
// expression is not equal; the factors moved to new names); picture graphs whose picture stands for 20 to 90 (a row's
// value, which row, how many more, two rows together, how many pictures a row needs, the hidden key). The common
// mistakes are the wrong answers: the zero left out, one zero too many, the digits added, a group too many or too few,
// the tens of the factor taken as ones, the second part of a split not multiplied, the pictures counted instead of read
// with the key. Introductions use hundreds (300, 400, 200) where the questions use tens, and keys of 200. No new
// picture kind: pgraph. ====
import type { CountPic, Thing } from "../../render/art-count";
import { ex, type GkChapter, int, NAMES, pick, type Rnd, shuffled, six } from "../gk";
import type { IntroPart, Level, Question } from "../course";
import { numQ, textQ } from "../g1";
import { C, re, X } from "./shared";

type Gen = (rnd: Rnd, level: Level) => Question;
type Cand = [number, string];
type TCand = [string, string];
type P = [number, number];
const Q6 = (...f: Gen[]) => (rnd: Rnd): Question[] => six((i, level) => f[i](rnd, level));
const L3 = <T>(lv: Level, e: T, m: T, h: T) => (lv === "easy" ? e : lv === "medium" ? m : h);
const who = (rnd: Rnd) => pick(rnd, NAMES);
/** A number answer: the near mistakes are steps of `u` (10 for products, 1 for tens and factors), never 0 or less. */
const nqU = (level: Level, question: string, n: number, cands: Cand[], right: string, u: number, extra: Partial<Question> = {}) => {
  const how = right.replace(/^\d+\. /, ""), near = [1, -1, 2, -2, 3, -3].map((k): Cand => [n + k * u, `That is ${Math.abs(k * u)} too ${k > 0 ? "many" : "few"}. ${how}`]);
  return numQ(level, question, n, [...cands, ...near].filter(([x]) => x > 0), right, { shuffle: true, ...extra }, 1000);
};

/** A one-digit factor a and the tens digit b of the multiple 10b (a ≠ b); `z`: the fact a × b ends in 0. */
const pair = (rnd: Rnd, level: Level, z = false): P => re((): P | undefined => {
  const a = int(rnd, 2, 9), b = int(rnd, 2, 9), p = a * b;
  if (a === b || (p % 10 === 0) !== z) return undefined;
  return (z ? level !== "hard" || p >= 20 : L3(level, p <= 30, p >= 21 && p <= 56, p >= 42)) ? [a, b] : undefined;
});
const why = (a: number, b: number) => `${a} ${X} ${b} = ${a * b}, so ${a} ${X} ${10 * b} is ${a * b} tens: ${10 * a * b}.`;
/** The mistakes of a × 10b: the zero left out, one zero too many, the numbers added, a group too many or too few. */
const prodSlips = (a: number, b: number, w = why(a, b)): Cand[] => {
  const m = 10 * b, P = a * m;
  return [[a * b, `${a * b} is ${a} ${X} ${b}. ${m} is ${b} tens, so write the zero too. ${w}`], [a + m, `That adds ${a} and ${m}; multiply instead. ${w}`],
    [10 * P, `One zero too many: the product is ${a * b} tens, not ${a * b} hundreds. ${w}`], [P + m, `That is ${a + 1} ${X} ${m}: one group too many. ${w}`], [P - m, `That is ${a - 1} ${X} ${m}: one group too few. ${w}`]];
};

// ---- 10-1: patterns ----
/** "Use the fact 4 × 6 = 24. What is 4 × 60?" */
const ptFact: Gen = (rnd, level) => {
  const [a, b] = pair(rnd, level), P = 10 * a * b;
  return nqU(level, `Use the fact ${a} ${X} ${b} = ${a * b}. What is ${a} ${X} ${10 * b}?`, P, prodSlips(a, b), `${P}. ${why(a, b)}`, 10);
};
/** "Count by 30s: 30, 60, 90, … What is 7 × 30?" */
const ptCount: Gen = (rnd, level) => {
  const [a, b] = re((): P | undefined => { const [a, b] = pair(rnd, level); return a >= 4 ? [a, b] : undefined; }), m = 10 * b, P = a * m;
  const w = `Count ${a} times by ${m}: ${Array.from({ length: a }, (_, i) => m * (i + 1)).join(", ")}. So ${a} ${X} ${m} = ${P}.`;
  return nqU(level, `Count by ${m}s: ${m}, ${2 * m}, ${3 * m}, … What is ${a} ${X} ${m}?`, P, [prodSlips(a, b, w)[3], prodSlips(a, b, w)[4], prodSlips(a, b, w)[0], prodSlips(a, b, w)[1]], `${P}. ${w}`, 10);
};
/** "8 × ___ = 320. What number goes in the blank?" */
const ptMiss: Gen = (rnd, level) => {
  const [a, b] = pair(rnd, level), m = 10 * b, P = a * m, w = `${a} ${X} ${b} = ${a * b}, and ${P} is ${a * b} tens, so the blank is ${b} tens: ${m}.`;
  return nqU(level, `${a} ${X} ___ = ${P}. What number goes in the blank?`, m, [[b, `${a} ${X} ${b} is only ${a * b}. ${w}`], [m + 10, `${a} ${X} ${m + 10} = ${a * (m + 10)}. ${w}`], [m - 10, `${a} ${X} ${m - 10} = ${a * (m - 10)}. ${w}`], [100 * b, `${a} ${X} ${100 * b} would be ${a * b} hundreds. ${w}`]], `${m}. ${w}`, 10);
};
/** "6 × 40 = 240. Use it to find 6 × 50." */
const ptNext: Gen = (rnd, level) => {
  const [a, b] = re((): P | undefined => { const [a, b] = pair(rnd, level); return b <= 8 && (a * (b + 1)) % 10 !== 0 ? [a, b] : undefined; }), m = 10 * b, P = a * m, n = P + 10 * a;
  const w = `${a} ${X} ${m + 10} is one more ten in each of the ${a} groups: ${P} + ${10 * a} = ${n}.`;
  return nqU(level, `${a} ${X} ${m} = ${P}. Use it to find ${a} ${X} ${m + 10}.`, n, [[P + 10, `One more ten in each group makes ${a} more tens, not 1. ${w}`], [P + m, `That adds one more group of ${m}. ${w}`], [P + a, `${a} more tens, not ${a} more ones. ${w}`], [P + 100, `${a} more tens, not 1 more hundred. ${w}`]], `${n}. ${w}`, 10);
};
/** "What is 5 × 80?" (the fact ends in 0), the multiple first or second. */
const ptZero: Gen = (rnd, level) => {
  const [a, b] = pair(rnd, level, true), m = 10 * b, P = a * m, e = pick(rnd, [`${a} ${X} ${m}`, `${m} ${X} ${a}`]);
  const w = `${a} ${X} ${b} = ${a * b}, which ends in 0 already. ${a} ${X} ${m} is ${a * b} tens: keep that zero and write one more, ${P}.`;
  return nqU(level, `What is ${e}?`, P, [[a * b, `${a * b} is ${a} ${X} ${b}, and its zero is not the zero of the tens. ${w}`], ...prodSlips(a, b, w).slice(1)], `${P}. ${w}`, 10);
};
/** "___ × 70 = 490. What number goes in the blank?" */
const ptFirst: Gen = (rnd, level) => {
  const [a, b] = pair(rnd, level, pick(rnd, [false, false, true])), m = 10 * b, P = a * m, w = `___ ${X} ${b} tens = ${P / 10} tens, and ${a} ${X} ${b} = ${a * b}: the blank is ${a}.`;
  return nqU(level, `___ ${X} ${m} = ${P}. What number goes in the blank?`, a, [[10 * a, `${10 * a} ${X} ${m} would be ${a * b} hundreds. ${w}`], [a + 1, `${a + 1} ${X} ${m} = ${(a + 1) * m}. ${w}`], [a - 1, `${a - 1} ${X} ${m} = ${(a - 1) * m}. ${w}`], [b, `${b} ${X} ${m} = ${b * m}. ${w}`]], `${a}. ${w}`, 1);
};

// ---- 10-2: place value ----
/** "4 × 70 is 4 × 7 tens. How many tens is that?" */
const pvTens: Gen = (rnd, level) => {
  const [a, b] = pair(rnd, level), w = `${a} ${X} ${b} tens is ${a} ${X} ${b} = ${a * b} tens, which is ${10 * a * b}.`;
  return nqU(level, `${a} ${X} ${10 * b} is ${a} ${X} ${b} tens. How many tens is that?`, a * b, [[10 * a * b, `${10 * a * b} is the product; count it in tens. ${w}`], [a + b, `${a} + ${b} adds; ${a} groups of ${b} tens multiply. ${w}`], [(a - 1) * b, `That is ${a - 1} groups of ${b} tens. ${w}`], [(a + 1) * b, `That is ${a + 1} groups of ${b} tens. ${w}`]], `${a * b}. ${w}`, 1);
};
/** "Think of 30 as 3 tens. What is 7 × 30?" */
const pvProd: Gen = (rnd, level) => {
  const [a, b] = pair(rnd, level), P = 10 * a * b;
  return nqU(level, `Think of ${10 * b} as ${b} tens. What is ${a} ${X} ${10 * b}?`, P, prodSlips(a, b), `${P}. ${why(a, b)}`, 10);
};
/** "Which is the same as 8 × 60?" (48 tens) */
const pvWhich: Gen = (rnd, level) => {
  const [a, b] = pair(rnd, level), R = `${a * b} tens`, w = `${a} ${X} ${10 * b} is ${a} ${X} ${b} tens, which is ${a * b} tens: ${10 * a * b}.`;
  const c: TCand[] = shuffled(rnd, [[`${a * b} ones`, `Ones are too small: ${a * b} ones is only ${a * b}. ${w}`], [`${a + b} tens`, `${a} + ${b} adds the numbers; multiply them. ${w}`], [`${a * b} hundreds`, `Hundreds are too big: ${a * b} hundreds is ${100 * a * b}. ${w}`], [`${(a + 1) * b} tens`, `That is ${a + 1} ${X} ${b} tens: one group too many. ${w}`]] as TCand[]);
  return textQ(level, `Which is the same as ${a} ${X} ${10 * b}?`, R, c, `${R}. ${w}`);
};
type Story = (n: string, a: number, m: number) => string;
const STORY: Story[] = [
  (_, a, m) => `A box holds ${m} crayons. The art room has ${a} boxes. How many crayons are in the boxes?`,
  (_, a, m) => `Each bus takes ${m} children to the lantern show. ${a} buses go. How many children ride the buses?`,
  (n, a, m) => `A page of a sticker book holds ${m} stickers. ${n} fills ${a} pages. How many stickers are on the pages?`,
  (n, a, m) => `One string has ${m} beads. ${n} makes ${a} strings. How many beads are on the strings?`,
];
/** "A box holds 40 crayons. The art room has 7 boxes. How many crayons are in the boxes?" */
const pvStory: Gen = (rnd, level) => {
  const [a, b] = pair(rnd, level, pick(rnd, [false, true])), P = 10 * a * b;
  return nqU(level, pick(rnd, STORY)(who(rnd), a, 10 * b), P, prodSlips(a, b), `${P}. ${why(a, b)}`, 10);
};
/** "Which product is the greatest?" (four products of a one-digit number and a multiple of 10) */
const pvMost: Gen = (rnd, level) => {
  const ps = re((): P[] | undefined => { const l = Array.from({ length: 4 }, () => pair(rnd, level, pick(rnd, [false, true]))), v = l.map(([a, b]) => a * b); return new Set(v).size === 4 && Math.max(...v) - Math.min(...v) <= 30 ? l : undefined; });
  const v = ps.map(([a, b]) => 10 * a * b), top = v.indexOf(Math.max(...v)), s = (i: number) => `${ps[i][0]} ${X} ${10 * ps[i][1]}`;
  const w = `${s(top)} is ${ps[top][0] * ps[top][1]} tens: ${v[top]}, the greatest.`;
  return textQ(level, "Which product is the greatest?", s(top), ps.map((_, i) => i).filter((i) => i !== top).map((i): TCand => [s(i), `${s(i)} is ${ps[i][0] * ps[i][1]} tens: ${v[i]}. ${w}`]), `${s(top)}. ${w}`);
};
/** "Ana has 6 bags of 30 marbles and 4 bags of 20 marbles. How many marbles does Ana have?" */
const pvTwo: Gen = (rnd, level) => {
  const [a, b, c, d] = re((): number[] | undefined => { const [a, b] = pair(rnd, level), [c, d] = pair(rnd, "easy"); return b !== d && a !== c && 10 * (a * b + c * d) <= 1000 ? [a, b, c, d] : undefined; });
  const x = 10 * a * b, y = 10 * c * d, S = x + y, n = who(rnd), w = `${a} ${X} ${10 * b} = ${x} and ${c} ${X} ${10 * d} = ${y}; ${x} + ${y} = ${S}.`;
  return nqU(level, `${n} has ${a} bags of ${10 * b} marbles and ${c} bags of ${10 * d} marbles. How many marbles does ${n} have?`, S, [[x, `That is only the bags of ${10 * b}. ${w}`], [y, `That is only the bags of ${10 * d}. ${w}`], [a * b + c * d, `The zeros are left out: the products are tens. ${w}`], [(a + c) * 10 * b, `The bags of ${10 * d} hold ${10 * d}, not ${10 * b}. ${w}`]], `${S}. ${w}`, 10);
};

// ---- 10-3: properties ----
const assoc = (a: number, b: number) => `${10 * b} = ${b} ${X} 10, so ${a} ${X} ${10 * b} = (${a} ${X} ${b}) ${X} 10 = ${a * b} ${X} 10 = ${10 * a * b}.`;
/** "Which shows 6 × 40 as a basic fact times 10?" */
const prAssoc: Gen = (rnd, level) => {
  const [a, b] = pair(rnd, level), R = `(${a} ${X} ${b}) ${X} 10`, w = assoc(a, b);
  const c: TCand[] = shuffled(rnd, [[`(${a} + ${b}) ${X} 10`, `The basic fact multiplies ${a} and ${b}; it does not add them. ${w}`], [`(${a} ${X} ${b}) + 10`, `${10 * b} is ${b} times 10: multiply by 10, do not add it. ${w}`], [`${a} ${X} (${b} + 10)`, `${b} + 10 is ${b + 10}, not ${10 * b}. ${w}`], [`(${a} ${X} 10) + ${b}`, `That adds ${b}; ${a} groups of ${10 * b} need ${b} tens in each. ${w}`]] as TCand[]);
  return textQ(level, `Which shows ${a} ${X} ${10 * b} as a basic fact times 10?`, R, c, `${R}. ${w}`);
};
/** "6 × 40 = (6 × 4) × 10 = ___ × 10. What number goes in the blank?" */
const prBlank: Gen = (rnd, level) => {
  const [a, b] = pair(rnd, level), w = assoc(a, b);
  return nqU(level, `${a} ${X} ${10 * b} = (${a} ${X} ${b}) ${X} 10 = ___ ${X} 10. What number goes in the blank?`, a * b, [[10 * a * b, `${10 * a * b} is the whole product; the blank is still to be multiplied by 10. ${w}`], [a + b, `${a} + ${b} adds; the brackets hold ${a} ${X} ${b}. ${w}`], [(a + 1) * b, `That is ${a + 1} ${X} ${b}. ${w}`], [(a - 1) * b, `That is ${a - 1} ${X} ${b}. ${w}`]], `${a * b}. ${w}`, 1);
};
/** "40 × 6 = 6 × ___. What number goes in the blank?" */
const prComm: Gen = (rnd, level) => {
  const [a, b] = pair(rnd, level), m = 10 * b, w = `The order of the factors does not change the product: ${m} ${X} ${a} = ${a} ${X} ${m} = ${a * m}.`;
  return nqU(level, `${m} ${X} ${a} = ${a} ${X} ___. What number goes in the blank?`, m, [[b, `${a} ${X} ${b} is only ${a * b}; keep the factor ${m}. ${w}`], [a * m, `${a * m} is the product, not the other factor. ${w}`], [10 * a, `${a} ${X} ${10 * a} = ${10 * a * a}, not ${a * m}. ${w}`], [m + 10, `${a} ${X} ${m + 10} is ${a} tens more. ${w}`]], `${m}. ${w}`, 10);
};
/** "7 × 60 = 7 × 20 + 7 × ___. What number goes in the blank?" */
const prDist: Gen = (rnd, level) => {
  const [a, b, c] = re((): number[] | undefined => { const [a, b] = pair(rnd, level), c = int(rnd, 1, b - 1); return b >= 3 && 2 * c !== b ? [a, b, c] : undefined; });
  const m = 10 * b, x = 10 * c, y = m - x, w = `${m} = ${x} + ${y}, so ${a} ${X} ${m} = ${a} ${X} ${x} + ${a} ${X} ${y} = ${a * x} + ${a * y} = ${a * m}.`;
  return nqU(level, `${a} ${X} ${m} = ${a} ${X} ${x} + ${a} ${X} ___. What number goes in the blank?`, y, [[m, `${m} is the whole factor; ${x} of it is already there. ${w}`], [y / 10, `The part is ${y / 10} tens, which is ${y}. ${w}`], [x, `${x} is the part already there. ${w}`], [a * y, `${a * y} is ${a} ${X} ${y}; the blank is the factor. ${w}`]], `${y}. ${w}`, 10);
};
/** "Which is NOT equal to 8 × 30?" */
const prNot: Gen = (rnd, level) => {
  const [a, b] = re((): P | undefined => { const [a, b] = pair(rnd, level); return b >= 2 ? [a, b] : undefined; }), m = 10 * b, P = a * m, c = int(rnd, 1, b - 1), x = 10 * c, y = m - x;
  const no: [string, number][] = [[`(${a} ${X} ${b}) + 10`, a * b + 10], [`(${a} + ${b}) ${X} 10`, 10 * (a + b)], [`${a} ${X} ${x} + ${y}`, a * x + y], [`${a} + ${m}`, a + m]];
  const [R, rv] = pick(rnd, no.filter(([, v]) => v !== P)), wr = `${R} is ${rv}, not ${P}.`;
  const yes: TCand[] = shuffled(rnd, [`(${a} ${X} ${b}) ${X} 10`, `${m} ${X} ${a}`, `${a} ${X} ${x} + ${a} ${X} ${y}`, `${b} ${X} ${10 * a}`, `10 ${X} ${a * b}`]).map((o): TCand => [o, `${o} is ${P}, the same as ${a} ${X} ${m}. ${wr}`]);
  return textQ(level, `Which is NOT equal to ${a} ${X} ${m}?`, R, yes, `${R}. ${wr} The others are all ${P}.`);
};
/** "4 × 80 = 8 × ___" (the factors moved) or "4 × 80 = 10 × ___". */
const prMove: Gen = (rnd, level) => {
  const [a, b] = pair(rnd, level), m = 10 * b, P = a * m;
  if (pick(rnd, [false, true])) {
    const w = `${a} ${X} ${m} = ${a} ${X} ${b} ${X} 10 = ${b} ${X} ${a} ${X} 10 = ${b} ${X} ${10 * a}: both are ${P}.`;
    return nqU(level, `${a} ${X} ${m} = ${b} ${X} ___. What number goes in the blank?`, 10 * a, [[a, `${b} ${X} ${a} is only ${a * b}. ${w}`], [m, `${b} ${X} ${m} = ${b * m}, not ${P}. ${w}`], [P, `${P} is the product, not the factor. ${w}`], [10 * a + 10, `${b} ${X} ${10 * a + 10} is ${b} tens too many. ${w}`]], `${10 * a}. ${w}`, 10);
  }
  const w = `${a} ${X} ${m} = (${a} ${X} ${b}) ${X} 10 = ${a * b} ${X} 10: both are ${P}.`;
  return nqU(level, `${a} ${X} ${m} = 10 ${X} ___. What number goes in the blank?`, a * b, [[P, `${P} is the product, not the factor. ${w}`], [a + b, `${a} + ${b} adds; the factor is ${a} ${X} ${b}. ${w}`], [m, `10 ${X} ${m} = ${10 * m}, not ${P}. ${w}`], [(a + 1) * b, `That is ${a + 1} ${X} ${b}. ${w}`]], `${a * b}. ${w}`, 1);
};

// ---- 10-4: picture graphs, each picture a multiple of 10 (Grade 3's own stories) ----
type Ctx = { about: string; labels: string[]; noun: string; verb: string; at: string; t: Thing };
const CTX: Ctx[] = [
  { about: "the lanterns a shop sold each day", labels: ["Monday", "Tuesday", "Wednesday", "Thursday"], noun: "lanterns", verb: "were sold", at: "on", t: "lantern" },
  { about: "the people who rode the boat each day", labels: ["Friday", "Saturday", "Sunday", "Monday"], noun: "people", verb: "rode the boat", at: "on", t: "star" },
  { about: "the cans each class collected", labels: ["Class A", "Class B", "Class C", "Class D"], noun: "cans", verb: "were collected", at: "by", t: "star" },
  { about: "the paper cranes each team folded", labels: ["Pandas", "Tigers", "Owls", "Foxes"], noun: "paper cranes", verb: "were folded", at: "by the", t: "star" },
];
type G = { c: Ctx; key: number; p: number[]; v: number[] };
/** Four rows, 2 to 8 whole pictures each (all different), the key a multiple of 10 from 20 to 90. */
const graph = (rnd: Rnd, level: Level, ok: (g: G) => boolean = () => true): G => re((): G | undefined => {
  const c = pick(rnd, CTX), key = pick(rnd, L3(level, [20, 50], [30, 40], [60, 70, 80, 90])), p = shuffled(rnd, [2, 3, 4, 5, 6, 7, 8]).slice(0, 4), g = { c, key, p, v: p.map((x) => x * key) };
  return ok(g) ? g : undefined;
});
const gPic = (g: G, ask?: number, keyHide = false): CountPic => ({ kind: "pgraph", rows: g.c.labels.map((l, i) => [l, g.v[i]] as [string, number]), key: g.key, t: g.c.t, ...(ask === undefined ? {} : { ask }), ...(keyHide ? { keyHide } : {}) });
const lead = (g: G) => `The picture graph shows ${g.c.about}.`;
const at = (g: G, i: number) => `${g.c.at} ${g.c.labels[i]}`;
const rd = (g: G, i: number) => `The ${g.c.labels[i]} row has ${g.p[i]} pictures of ${g.key}: ${g.p[i]} ${X} ${g.key} = ${g.v[i]}.`;
/** Two different rows, the first one with more pictures. */
const two = (rnd: Rnd, g: G) => { const [i, j] = shuffled(rnd, [0, 1, 2, 3]).slice(0, 2); return g.p[i] > g.p[j] ? [i, j] : [j, i]; };
/** "How many lanterns were sold on Tuesday?" */
const pgRow: Gen = (rnd, level) => {
  const g = graph(rnd, level), i = int(rnd, 0, 3), w = rd(g, i);
  return nqU(level, `${lead(g)} How many ${g.c.noun} ${g.c.verb} ${at(g, i)}?`, g.v[i], [[g.p[i], `${g.p[i]} is the number of pictures; each one stands for ${g.key}. ${w}`], [10 * g.p[i], `Each picture stands for ${g.key}, not 10. ${w}`], [g.v[i] + g.key, `That counts one picture too many. ${w}`], [g.v[i] - g.key, `That counts one picture too few. ${w}`]], `${g.v[i]}. ${w}`, g.key, { pic: gPic(g) });
};
/** "Which row stands for 150?" */
const pgWhich: Gen = (rnd, level) => {
  const g = graph(rnd, level), i = int(rnd, 0, 3), R = g.c.labels[i];
  return textQ(level, `${lead(g)} Which row stands for ${g.v[i]}?`, R, [0, 1, 2, 3].filter((j) => j !== i).map((j): TCand => [g.c.labels[j], `${rd(g, j)} ${rd(g, i)}`]), `${R}. ${rd(g, i)}`, { pic: gPic(g) });
};
/** "How many more lanterns were sold on Monday than on Thursday?" */
const pgMore: Gen = (rnd, level) => {
  const g = graph(rnd, level), [i, j] = two(rnd, g), d = g.v[i] - g.v[j], w = `${rd(g, i)} ${rd(g, j)} ${g.v[i]} − ${g.v[j]} = ${d}.`;
  return nqU(level, `${lead(g)} How many more ${g.c.noun} ${g.c.verb} ${at(g, i)} than ${at(g, j)}?`, d, [[g.p[i] - g.p[j], `${g.p[i] - g.p[j]} is the difference in pictures; each picture is ${g.key}. ${w}`], [g.v[i], `${g.v[i]} is the ${g.c.labels[i]} row alone. ${w}`], [g.v[i] + g.v[j], `That adds the two rows; "how many more" subtracts. ${w}`]], `${d}. ${w}`, g.key, { pic: gPic(g) });
};
/** "How many cans were collected by Class A and by Class C together?" */
const pgBoth: Gen = (rnd, level) => {
  const g = graph(rnd, level), [i, j] = two(rnd, g), s = g.v[i] + g.v[j], w = `${rd(g, i)} ${rd(g, j)} ${g.v[i]} + ${g.v[j]} = ${s}.`;
  return nqU(level, `${lead(g)} How many ${g.c.noun} ${g.c.verb} ${at(g, i)} and ${at(g, j)} together?`, s, [[g.p[i] + g.p[j], `${g.p[i] + g.p[j]} is the number of pictures; each picture is ${g.key}. ${w}`], [g.v[i] - g.v[j], `That is how many more; "together" adds. ${w}`], [g.v[i], `${g.v[i]} is the ${g.c.labels[i]} row alone. ${w}`]], `${s}. ${w}`, g.key, { pic: gPic(g) });
};
/** "420 lanterns were sold on Friday. How many pictures go in the Friday row?" */
const pgPics: Gen = (rnd, level) => {
  const g = graph(rnd, level), i = int(rnd, 0, 3), l = g.c.labels[i], v = g.v[i], w = `Each picture is ${g.key}, and ${g.p[i]} ${X} ${g.key} = ${v}: ${g.p[i]} pictures.`;
  return nqU(level, `${lead(g)} ${v} ${g.c.noun} ${g.c.verb} ${at(g, i)}. How many pictures go in the ${l} row?`, g.p[i], [[v / 10, `${v / 10} is how many tens ${v} has, but each picture is ${g.key}. ${w}`], [g.p[i] + 1, `${g.p[i] + 1} pictures stand for ${v + g.key}. ${w}`], [g.p[i] - 1, `${g.p[i] - 1} pictures stand for ${v - g.key}. ${w}`]], `${g.p[i]}. ${w}`, 1, { pic: gPic(g, i) });
};
/** "Its key is hidden. The Owls row stands for 350. How many paper cranes does each picture stand for?" */
const pgKey: Gen = (rnd, level) => {
  const g = graph(rnd, level), i = int(rnd, 0, 3), l = g.c.labels[i], v = g.v[i], p = g.p[i], w = `The ${l} row has ${p} pictures, and ${p} ${X} ${g.key} = ${v}: each picture is ${g.key}.`;
  return nqU(level, `${lead(g)} Its key is hidden. The ${l} row stands for ${v}. How many ${g.c.noun} does each picture stand for?`, g.key, [[p, `${p} is the number of pictures. ${w}`], [v / 10, `${v / 10} is how many tens ${v} has. ${w}`], [v, `${v} is the whole row. ${w}`], [2 * g.key, `Then the row would stand for ${2 * v}. ${w}`]], `${g.key}. ${w}`, 10, { pic: gPic(g, undefined, true) });
};

const T10 = {
  pt: Q6(ptFact, ptCount, ptMiss, ptNext, ptZero, ptFirst),
  pv: Q6(pvTens, pvProd, pvWhich, pvStory, pvMost, pvTwo),
  pr: Q6(prAssoc, prBlank, prComm, prDist, prNot, prMove),
  pg: Q6(pgRow, pgWhich, pgMore, pgBoth, pgPics, pgKey),
};

const I = (heading: string, text: string, e: string): IntroPart[] => [{ heading, text }, ex(e)];
const T10I = {
  pt: I("Multiply by a multiple of ten", "A multiple of ten is a number of tens: ninety is 9 tens. To multiply by it, use the basic fact, then write one zero: the product is that many tens. If the fact already ends in 0, keep its zero and write one more. Counting by the multiple gives the same product. For a missing factor, find the basic fact first, then decide if the factor is ones or tens. One more ten in the factor adds one more ten to each group.", "Hundreds work the same way. 7 × 3 = 21, so 7 × 300 is 21 hundreds: 2100. 5 × 4 = 20, so 5 × 400 is 20 hundreds: 2000. 8 × ___ = 2400: 8 × 3 = 24, so the blank is 300. 4 × 400 is 4 hundreds more than 4 × 300."),
  pv: I("Multiply with place value", "Think of the multiple of ten as tens: ninety is 9 tens. Then the product is the basic fact counted in tens, and that many tens is the fact's product with one zero after it. Do not add the digits, and do not count the tens as ones or as hundreds. To compare products, count each one in tens. In a story with two kinds of groups, find each product, then add them.", "6 × 400 is 6 × 4 hundreds: 24 hundreds, which is 2400. 3 bags of 500 and 2 bags of 300: 15 hundreds and 6 hundreds, which is 21 hundreds: 2100."),
  pr: I("Use properties to multiply", "A multiple of ten is a basic fact number times 10. Associative property: group the factors another way and work out the basic fact first. Commutative property: the order of the factors does not change the product. Distributive property: split the multiple of ten into two parts, multiply each part, then add. Moving the factors gives other names for the same product. Adding where you should multiply gives a different number.", "7 × 400 = 7 × (4 × 100) = (7 × 4) × 100 = 28 × 100 = 2800. Also 400 × 7 = 2800, 7 × 300 plus 7 × 100 is 2800, and 4 × 700 = 2800."),
  pg: I("Picture graphs with keys of tens", "The key tells what one picture stands for, here a multiple of ten. To read a row, count its pictures and multiply by the key. To compare two rows, find each value and subtract. To put rows together, add their values. To find how many pictures a row needs, find how many times the key makes the number. When the key is hidden, find the number that, times the pictures, makes the row's value.", "Each picture stands for 200. A row of 7 pictures stands for 7 × 200, which is 1400. A row for 1600 needs 8 pictures, because 8 × 200 is 1600."),
};

export const CHAPTERS: GkChapter[] = [C("10.1.1", T10I.pt, T10.pt), C("10.2.1", T10I.pv, T10.pv), C("10.3.1", T10I.pr, T10.pr), C("10.4.1", T10I.pg, T10.pg)];
