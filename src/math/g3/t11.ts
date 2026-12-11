// Math mode M9, Grade 3 Topic 11
// ==== Topic 11: Use Operations with Whole Numbers to Solve Problems. Grade 2 solves two-step stories to 100; Grade 3
// Topic 8 does two-step + and − stories to 100 with a letter for the unknown, and Topics 1 to 4 one- and two-step × and ÷
// stories of one kind (groups and some more). Topic 11 goes further (Common Core 3.OA.D.8, 3.OA.A.3, 3.OA.A.4,
// 3.NBT.A.2): two-step + and − stories within 1,000 (take and take, add and take, "fewer" then the total, a total
// compared, a goal, the start unknown after two changes); two-step × and ÷ stories (multiply then divide, divide then
// multiply, multiply twice, divide twice, "times as many" then share, the cost of one ticket first); equations with a
// letter for × and ÷ stories (which equation, what n stands for, n found, two steps with brackets); two-step stories
// with all four operations and their equations (× before + and −, brackets, the start unknown, n in the middle); and
// reasonable answers (an estimate with hundreds, which answer is reasonable, yes or no, what a child did wrong). The
// common mistakes are the wrong answers: one step only, adding instead of subtracting, the change undone the wrong way,
// brackets left out, the groups and the size swapped, the numbers added instead of multiplied. Grade 3's own story
// sentences; the introductions use numbers past 1,000 and 11s and 12s. No picture. ====
import { ex, type GkChapter, int, NAMES, pick, type Rnd, shuffled, six } from "../gk";
import type { IntroPart, Level, Question } from "../course";
import { numQ, textQ } from "../g1";
import { C, D, M, re, X } from "./shared";

type Gen = (rnd: Rnd, level: Level) => Question;
type Cand = [number, string];
type TCand = [string, string];
const Q6 = (...f: Gen[]) => (rnd: Rnd): Question[] => six((i, level) => f[i](rnd, level));
const L3 = <T>(lv: Level, e: T, m: T, h: T) => (lv === "easy" ? e : lv === "medium" ? m : h);
const who = (rnd: Rnd) => pick(rnd, NAMES);
const two = (rnd: Rnd) => shuffled(rnd, NAMES).slice(0, 2);
/** A number answer within 1,000 (mistakes of 0 or less dropped; numQ adds near numbers where a side is short). */
const nq = (level: Level, question: string, n: number, cands: Cand[], right: string) => {
  const how = right.replace(/^\d+\. /, ""), near = [1, -1, 2, -2].map((d): Cand => [n + d, `${d > 0 ? "Too many" : "Too few"} by ${Math.abs(d)}. ${how}`]);
  return numQ(level, question, n, [...cands, ...near].filter(([x]) => x > 0), right, { shuffle: true }, 1000);
};
/** Different numbers, none equal to n. */
const uniq = (n: number, l: Cand[]) => l.filter(([x], i) => x !== n && l.findIndex(([y]) => y === x) === i);
/** A three-digit number from lo to hi that is not a ten. */
const n3 = (rnd: Rnd, lo: number, hi: number) => re(() => { const x = int(rnd, lo, hi); return x % 10 ? x : undefined; });
const r100 = (x: number) => Math.round(x / 100) * 100;
/** An equation question: exactly one option is true when n is the story's answer. */
const val = (s: string): number => Function(`return (${s.replace(/×/g, "*").replace(/÷/g, "/").replace(/−/g, "-")})`)() as number;
const holds = (eq: string, n: number) => { const [l, r] = eq.replace(/\bn\b/g, String(n)).split(" = "); return Math.abs(val(l) - val(r)) < 1e-9; };
const eqQ = (level: Level, question: string, n: number, R: string, wrong: TCand[], why: string) =>
  textQ(level, question, R, wrong.filter(([o]) => !holds(o, n)), `${R}. ${why}`);

// ---- 11-1: two-step + and − within 1,000 ----
/** "A bakery baked 645 buns. It sold 218 in the morning and 176 in the afternoon. How many buns are left?" */
const asTake: Gen = (rnd, level) => {
  const top = L3(level, 600, 800, 990), [a, b, c] = re(() => { const a = n3(rnd, 350, top), b = n3(rnd, 101, 299), c = n3(rnd, 101, 299); return b !== c && a - b - c >= 40 ? [a, b, c] : undefined; }), n = a - b - c;
  const why = `Step 1: ${a} ${M} ${b} = ${a - b}. Step 2: ${a - b} ${M} ${c} = ${n}.`;
  return nq(level, `A bakery baked ${a} buns. It sold ${b} in the morning and ${c} in the afternoon. How many buns are left?`, n, [[a - b, `${a - b} is step 1 only: take away the afternoon too. ${why}`], [b + c, `${b + c} buns were sold; take them away from ${a}. ${why}`], [a - b + c, `Both sales take away. ${why}`]], `${n}. ${why}`);
};
/** "A library had 412 books. It bought 175 more, then lent out 238. How many books are in the library now?" */
const asAddTake: Gen = (rnd, level) => {
  const top = L3(level, 650, 850, 990), [a, b, c] = re(() => { const a = n3(rnd, 201, 599), b = n3(rnd, 101, 399), c = n3(rnd, 101, 399); return b !== c && a + b <= top && a + b - c >= 40 ? [a, b, c] : undefined; }), n = a + b - c;
  const why = `Step 1: ${a} + ${b} = ${a + b}. Step 2: ${a + b} ${M} ${c} = ${n}.`;
  return nq(level, `A library had ${a} books. It bought ${b} more, then lent out ${c}. How many books are in the library now?`, n, [[a + b, `${a + b} is step 1 only: take away the books lent out. ${why}`], [a + b + c, `Books lent out leave the library: subtract them. ${why}`], [a - b - c, `Books bought are added. ${why}`], [a - b + c, `Add the books bought and take away the books lent out. ${why}`]], `${n}. ${why}`);
};
/** "Ana's team scored 346 points. Sam's team scored 128 fewer points. How many points did the two teams score in all?" */
const asFewer: Gen = (rnd, level) => {
  const [n1, n2] = two(rnd), fewer = rnd() < 0.5;
  const [a, b] = re(() => { const a = n3(rnd, 201, 499), b = n3(rnd, 101, 199), o = fewer ? a - b : a + b; return o > 60 && a + o <= 990 ? [a, b] : undefined; });
  const o = fewer ? a - b : a + b, n = a + o, why = `Step 1: ${n2}'s team scored ${a} ${fewer ? M : "+"} ${b} = ${o}. Step 2: ${a} + ${o} = ${n}.`;
  return nq(level, `${n1}'s team scored ${a} points. ${n2}'s team scored ${b} ${fewer ? "fewer" : "more"} points. How many points did the two teams score in all?`, n, [[o, `${o} is ${n2}'s team only. ${why}`], [fewer ? 2 * a + b : 2 * a - b, `${fewer ? "Fewer means subtract" : "More means add"}. ${why}`], [2 * a, `${n2}'s team did not score ${a}. ${why}`], [a + b, `${a} + ${b} is not a team's score. ${why}`]], `${n}. ${why}`);
};
/** "Mei read 235 pages in May and 189 pages in June. Leo read 712 pages. How many more pages did Leo read than Mei?" */
const asMore: Gen = (rnd, level) => {
  const [n1, n2] = two(rnd), [a, b, c] = re(() => { const a = n3(rnd, 121, 399), b = n3(rnd, 121, 399), c = n3(rnd, 301, 990); return a !== b && c - a - b >= 40 ? [a, b, c] : undefined; }), n = c - a - b;
  const why = `Step 1: ${n1} read ${a} + ${b} = ${a + b}. Step 2: ${c} ${M} ${a + b} = ${n}.`;
  return nq(level, `${n1} read ${a} pages in May and ${b} pages in June. ${n2} read ${c} pages. How many more pages did ${n2} read than ${n1}?`, n, [[a + b, `${a + b} is ${n1}'s pages: step 1 only. ${why}`], [c - a, `Take away June's pages too. ${why}`], [c - b, `Take away May's pages too. ${why}`], [c - a + b, `Both months are ${n1}'s: take both away. ${why}`]], `${n}. ${why}`);
};
/** "A school wants to collect 900 cans. Class A collected 268 cans and Class B collected 347 cans. How many more cans do they need?" */
const asGoal: Gen = (rnd, level) => {
  const [G, a, b] = re(() => { const G = 100 * int(rnd, 6, 10), a = n3(rnd, 121, 499), b = n3(rnd, 121, 499); return a !== b && G - a - b >= 40 ? [G, a, b] : undefined; }), n = G - a - b;
  const why = `Step 1: ${a} + ${b} = ${a + b} cans so far. Step 2: ${G} ${M} ${a + b} = ${n}.`;
  return nq(level, `A school wants to collect ${G} cans. Class A collected ${a} cans and Class B collected ${b} cans. How many more cans do they need?`, n, [[a + b, `${a + b} cans are collected so far: step 1 only. ${why}`], [G - a, `Take away Class B's cans too. ${why}`], [G - b, `Take away Class A's cans too. ${why}`], [G - a + b, `Both classes' cans count: take both away. ${why}`]], `${n}. ${why}`);
};
/** "A farm had some eggs. It sold 215 eggs, then its hens laid 160 more. Now it has 530 eggs. How many eggs did the farm have at first?" */
const asStart: Gen = (rnd, level) => {
  const [b, c, s] = re(() => { const b = n3(rnd, 101, 399), c = n3(rnd, 101, 399), s = n3(rnd, 201, 799), n = s - c + b; return b !== c && s > c && n <= 990 && s - c - b > 0 ? [b, c, s] : undefined; }), n = s - c + b;
  const why = `Work back: undo the hens, ${s} ${M} ${c} = ${s - c}; undo the sale, ${s - c} + ${b} = ${n}.`;
  return nq(level, `A farm had some eggs. It sold ${b} eggs, then its hens laid ${c} more. Now it has ${s} eggs. How many eggs did the farm have at first?`, n, [[s + c - b, `Work back the other way: take away the eggs laid, add back the eggs sold. ${why}`], [s - c, `${s - c} undoes the hens only; add back the eggs sold. ${why}`], [s + b + c, `The eggs laid are taken away when you work back. ${why}`], [s - c - b, `The eggs sold are added back when you work back. ${why}`]], `${n}. ${why}`);
};

// ---- 11-2: two-step × and ÷ (within 100) ----
/** a × b = P, then P ÷ c: a, b, c from 2 to 9, all different, P at most 100, the quotient at least 2. */
const mulDiv = (rnd: Rnd) => re(() => { const a = int(rnd, 2, 9), b = int(rnd, 2, 9), c = int(rnd, 2, 9), P = a * b; return new Set([a, b, c]).size === 3 && P <= 100 && P % c === 0 && P >= 24 && P / c >= 2 && P / c !== a && P / c !== b ? [a, b, c] : undefined; });
/** "A baker makes 6 trays of 8 rolls. The rolls go into bags of 4. How many bags are filled?" */
const mdBags: Gen = (rnd, level) => {
  const [a, b, c] = mulDiv(rnd), P = a * b, n = P / c, why = `Step 1: ${a} ${X} ${b} = ${P} rolls. Step 2: ${P} ${D} ${c} = ${n} bags.`;
  return nq(level, `A baker makes ${a} trays of ${b} rolls. The rolls go into bags of ${c}. How many bags are filled?`, n, [[P, `${P} is the rolls: step 1 only. ${why}`], [P * c, `Bags of ${c} divide; do not multiply. ${why}`], [P - c, `Bags of ${c} divide; do not subtract. ${why}`]], `${n}. ${why}`);
};
/** "Kai has 42 beads and makes 7 strings with the same number of beads on each. How many beads are on 3 of the strings?" */
const mdPart: Gen = (rnd, level) => {
  const nm = who(rnd), [k, e, j] = re(() => { const k = int(rnd, 3, 9), e = int(rnd, 3, 10), j = int(rnd, 2, k - 1); return k * e <= 100 && j !== e && j * e !== k ? [k, e, j] : undefined; }), T = k * e, n = j * e;
  const why = `Step 1: ${T} ${D} ${k} = ${e} beads on each string. Step 2: ${j} ${X} ${e} = ${n}.`;
  return nq(level, `${nm} has ${T} beads and makes ${k} strings with the same number of beads on each. How many beads are on ${j} of the strings?`, n, [[e, `${e} is one string: step 1 only. ${why}`], [T - n, `${T - n} beads are on the other strings. ${why}`], [T, `${T} is all ${k} strings. ${why}`]], `${n}. ${why}`);
};
/** "A shelf has 3 rows of 4 jars. Each jar holds 5 cookies. How many cookies are on the shelf?" */
const mdTwice: Gen = (rnd, level) => {
  const [r, c, e] = re(() => { const r = int(rnd, 2, 5), c = int(rnd, 2, 6), e = int(rnd, 2, 9); return new Set([r, c, e]).size === 3 && r * c * e <= 100 && r * c * e >= 24 ? [r, c, e] : undefined; }), J = r * c, n = J * e;
  const why = `Step 1: ${r} ${X} ${c} = ${J} jars. Step 2: ${J} ${X} ${e} = ${n} cookies.`;
  return nq(level, `A shelf has ${r} rows of ${c} jars. Each jar holds ${e} cookies. How many cookies are on the shelf?`, n, [[J, `${J} is the jars: step 1 only. ${why}`], [c * e, `${c * e} is one row's cookies. ${why}`], [J + e, `Each jar holds ${e}: multiply, do not add. ${why}`], [r + c + e, `Rows, jars and cookies multiply. ${why}`]], `${n}. ${why}`);
};
/** "72 crayons are packed equally into 2 boxes. The crayons of one box go into cups of 4. How many cups does one box fill?" */
const mdDivDiv: Gen = (rnd, level) => {
  const [a, c, q] = re(() => { const a = int(rnd, 2, 4), c = int(rnd, 2, 9), q = int(rnd, 2, 9); return new Set([a, c, q]).size === 3 && a * c * q <= 100 ? [a, c, q] : undefined; }), e = c * q, T = a * e;
  const why = `Step 1: ${T} ${D} ${a} = ${e} crayons in one box. Step 2: ${e} ${D} ${c} = ${q} cups.`;
  return nq(level, `${T} crayons are packed equally into ${a} boxes. The crayons of one box go into cups of ${c}. How many cups does one box fill?`, q, [[e, `${e} is the crayons in one box: step 1 only. ${why}`], [T / c, `${T / c} cups hold all ${a} boxes; the question asks for one box. ${why}`], [e - c, `Cups of ${c} divide; do not subtract. ${why}`]], `${q}. ${why}`);
};
/** "Ana has 6 stickers. Sam has 4 times as many stickers. Sam puts them in 3 equal rows. How many stickers are in each row?" */
const mdTimes: Gen = (rnd, level) => {
  const [n1, n2] = two(rnd), [a, k, g] = re(() => { const a = int(rnd, 3, 9), k = int(rnd, 2, 9), g = int(rnd, 2, 9); return new Set([a, k, g]).size === 3 && a * k <= 100 && (a * k) % g === 0 && a * k / g !== a ? [a, k, g] : undefined; }), P = a * k, n = P / g;
  const why = `Step 1: ${n2} has ${a} ${X} ${k} = ${P}. Step 2: ${P} ${D} ${g} = ${n} in each row.`;
  return nq(level, `${n1} has ${a} stickers. ${n2} has ${k} times as many stickers. ${n2} puts them in ${g} equal rows. How many stickers are in each row?`, n, [[P, `${P} is all of ${n2}'s stickers: step 1 only. ${why}`], [a + k, `"${k} times as many" multiplies. ${why}`], [P - g, `Equal rows divide; do not subtract. ${why}`]], `${n}. ${why}`);
};
/** "4 tickets cost 36 dollars. How many dollars do 7 tickets cost?" */
const mdCost: Gen = (rnd, level) => {
  const [k, p, j] = re(() => { const k = int(rnd, 2, 9), p = int(rnd, 3, 10), j = int(rnd, 2, 9); return new Set([k, p, j]).size === 3 && k * p <= 100 && j * p <= 100 && k * p >= 24 && j * p >= 24 ? [k, p, j] : undefined; }), T = k * p, n = j * p;
  const why = `Step 1: one ticket costs ${T} ${D} ${k} = ${p} dollars. Step 2: ${j} ${X} ${p} = ${n}.`;
  return nq(level, `${k} tickets cost ${T} dollars. How many dollars do ${j} tickets cost?`, n, [[p, `${p} dollars is one ticket: step 1 only. ${why}`], [T + j, `Find the cost of one ticket, then multiply. ${why}`], [j * T, `${T} dollars is ${k} tickets, not one. ${why}`], [T, `${T} dollars is ${k} tickets. ${why}`]], `${n}. ${why}`);
};

// ---- 11-2: equations for × and ÷ stories ----
/** "48 apples are put in bags of 6. Which equation finds n, the number of bags?" */
const meBags: Gen = (rnd, level) => {
  const [e, b] = re(() => { const e = int(rnd, 3, 9), b = int(rnd, 3, 9); return e !== b && e * b <= 100 ? [e, b] : undefined; }), T = e * b, R = `${T} ${D} ${e} = n`, why = `The apples are split into bags of ${e}: ${T} ${D} ${e} = ${b} bags.`;
  return eqQ(level, `${T} apples are put in bags of ${e}. Which equation finds n, the number of bags?`, b, R, [[`${T} ${X} ${e} = n`, `Splitting into bags divides. ${why}`], [`n ${D} ${e} = ${T}`, `${T} is the apples in all, not a quotient. ${why}`], [`${e} ${X} ${T} = n`, `Splitting into bags divides. ${why}`]], why);
};
/** "Some boxes hold 9 crayons each. There are 63 crayons in all. n is the number of boxes. Which equation shows the story?" */
const meGroups: Gen = (rnd, level) => {
  const [e, b] = re(() => { const e = int(rnd, 3, 9), b = int(rnd, 3, 9); return e !== b && e * b <= 100 ? [e, b] : undefined; }), T = e * b, R = `n ${X} ${e} = ${T}`, why = `n boxes of ${e} make ${T}: n ${X} ${e} = ${T}, and n is ${b}.`;
  return eqQ(level, `Some boxes hold ${e} crayons each. There are ${T} crayons in all. n is the number of boxes. Which equation shows the story?`, b, R, [[`n ${D} ${e} = ${T}`, `Boxes of ${e} put together multiply. ${why}`], [`${T} ${X} ${e} = n`, `${T} is the crayons in all already. ${why}`], [`n ${X} ${T} = ${e}`, `${e} is the crayons in one box, not the total. ${why}`]], why);
};
/** "7 vans carry 56 children, the same number in each van. In 7 × n = 56, what is n?" */
const meSolve: Gen = (rnd, level) => {
  const [k, e] = re(() => { const k = int(rnd, 3, 9), e = int(rnd, 3, 10); return k !== e && k * e <= 100 ? [k, e] : undefined; }), T = k * e, why = `${k} ${X} ${e} = ${T}, so n is ${e}: ${T} ${D} ${k} = ${e} children in each van.`;
  return nq(level, `${k} vans carry ${T} children, the same number in each van. In ${k} ${X} n = ${T}, what is n?`, e, [[T, `${T} is the children in all. ${why}`], [T - k, `The unknown n is a factor: divide, do not subtract. ${why}`], [k, `${k} is the number of vans. ${why}`]], `${e}. ${why}`);
};
const MEAN = [
  { s: (k: number, T: number) => `${k} vans carry ${T} children, the same number in each van.`, each: "The children in each van", all: "The children in all", groups: "The number of vans", odd: "The vans for each child" },
  { s: (k: number, T: number) => `${k} shelves hold ${T} books, the same number on each shelf.`, each: "The books on each shelf", all: "The books in all", groups: "The number of shelves", odd: "The shelves for each book" },
];
/** "7 vans carry 56 children, the same number in each van. Lin writes 7 × n = 56. What does n stand for?" */
const meMean: Gen = (rnd, level) => {
  const nm = who(rnd), S = pick(rnd, MEAN), [k, e] = re(() => { const k = int(rnd, 3, 9), e = int(rnd, 3, 10); return k !== e && k * e <= 100 ? [k, e] : undefined; }), T = k * e, f = int(rnd, 0, 2);
  const [eq, R] = f === 0 ? [`${k} ${X} n = ${T}`, S.each] : f === 1 ? [`n ${X} ${e} = ${T}`, S.groups] : [`n ${D} ${k} = ${e}`, S.all];
  const nv = f === 0 ? e : f === 1 ? k : T, why = `In ${eq}, n is ${nv}: ${R.toLowerCase()}.`;
  const w: TCand[] = [S.each, S.groups, S.all, S.odd].filter((o) => o !== R).map((o): TCand => [o, `${o === S.odd ? "Nothing in the story is that." : "That number is given in the story."} ${why}`]);
  return textQ(level, `${S.s(k, T)} ${nm} writes ${eq}. What does n stand for?`, R, w, `${R}. ${why}`);
};
/** "3 boxes hold 8 pens each. The pens are shared equally by 4 children. Which equation finds n, the pens each child gets?" */
const meTwo: Gen = (rnd, level) => {
  const [a, b, c] = mulDiv(rnd), n = a * b / c, R = `(${a} ${X} ${b}) ${D} ${c} = n`, why = `Step 1 in brackets: ${a} ${X} ${b} = ${a * b} pens. Step 2: ${a * b} ${D} ${c} = ${n}.`;
  return eqQ(level, `${a} boxes hold ${b} pens each. The pens are shared equally by ${c} children. Which equation finds n, the pens each child gets?`, n, R, [[`(${a} ${X} ${b}) ${X} ${c} = n`, `Sharing divides. ${why}`], [`(${a} ${X} ${c}) ${D} ${b} = n`, `The boxes and the pens in each box make step 1. ${why}`], [`n ${X} ${a} ${X} ${b} = ${c}`, `${c} is the children, not the pens. ${why}`], [`(${a} ${D} ${b}) ${X} ${c} = n`, `Step 1 multiplies the boxes by the pens in each. ${why}`]], why);
};
/** "Ana has 54 cards in 6 equal piles. Sam has 3 times as many cards as one pile. In (54 ÷ 6) × 3 = n, what is n?" */
const meTwoN: Gen = (rnd, level) => {
  const [n1, n2] = two(rnd), [g, e, k] = re(() => { const g = int(rnd, 3, 9), e = int(rnd, 3, 9), k = int(rnd, 2, 9); return new Set([g, e, k]).size === 3 && g * e <= 100 && e * k <= 100 ? [g, e, k] : undefined; }), T = g * e, n = e * k;
  const why = `Step 1: ${T} ${D} ${g} = ${e} cards in one pile. Step 2: ${e} ${X} ${k} = ${n}.`;
  return nq(level, `${n1} has ${T} cards in ${g} equal piles. ${n2} has ${k} times as many cards as one pile. In (${T} ${D} ${g}) ${X} ${k} = n, what is n?`, n, [[e, `${e} is one pile: step 1 only. ${why}`], [e + k, `"${k} times as many" multiplies. ${why}`], [T * k, `Divide first: the brackets come first. ${why}`]], `${n}. ${why}`);
};

// ---- 11-3: two-step stories, all operations ----
type Mix = { text: string; ask: string; what: string; n: number; why: string; c: Cand[]; R: string; w: TCand[] };
/** [0] boxes and more, [1] packs and given away, [2] children and adults in vans, [3] shared then more each, [4] broken then cartons, [5] times as many together. */
function mix(rnd: Rnd, kind: number): Mix {
  const nm = who(rnd), [n1, n2] = two(rnd);
  if (kind === 0) {
    const [a, b, c] = re(() => { const a = int(rnd, 3, 9), b = int(rnd, 3, 10), c = int(rnd, 11, 39); return a !== b && a * b <= 100 && c % 10 ? [a, b, c] : undefined; }), n = a * b + c, why = `Step 1: ${a} ${X} ${b} = ${a * b}. Step 2: ${a * b} + ${c} = ${n}.`;
    return { text: `A shop has ${a} boxes of ${b} lanterns and ${c} more lanterns on a shelf.`, ask: "How many lanterns does the shop have?", what: "the lanterns the shop has", n, why, c: [[a * b, `${a * b} is the boxes only: add the shelf too. ${why}`], [a + b + c, `${a} boxes of ${b} multiply. ${why}`], [a * b - c, `The lanterns on the shelf are added. ${why}`], [a * (b + c), `Only the boxes hold ${b} each. ${why}`]],
      R: `${a} ${X} ${b} + ${c} = n`, w: [[`${a} + ${b} + ${c} = n`, `Boxes of ${b} multiply. ${why}`], [`${a} ${X} ${b} ${M} ${c} = n`, `The lanterns on the shelf are added. ${why}`], [`${a} ${X} (${b} + ${c}) = n`, `Only the boxes hold ${b} each. ${why}`]] };
  }
  if (kind === 1) {
    const [a, b, c] = re(() => { const a = int(rnd, 3, 9), b = int(rnd, 4, 10), c = int(rnd, 2, 19); return a !== b && a * b <= 100 && a * b - c >= 5 && c !== a && c !== b ? [a, b, c] : undefined; }), n = a * b - c, why = `Step 1: ${a} ${X} ${b} = ${a * b}. Step 2: ${a * b} ${M} ${c} = ${n}.`;
    return { text: `${nm} buys ${a} packs of ${b} stickers and gives ${c} stickers away.`, ask: `How many stickers does ${nm} have now?`, what: `the stickers ${nm} has now`, n, why, c: [[a * b, `${a * b} is step 1 only. ${why}`], [a * b + c, `Giving away subtracts. ${why}`], [a * (b - c), `${c} stickers in all are given away, not ${c} from each pack. ${why}`], [a + b - c, `${a} packs of ${b} multiply. ${why}`]],
      R: `${a} ${X} ${b} ${M} ${c} = n`, w: [[`${a} ${X} ${b} + ${c} = n`, `Giving away subtracts. ${why}`], [`${a} + ${b} ${M} ${c} = n`, `Packs of ${b} multiply. ${why}`], [`${a} ${X} (${b} ${M} ${c}) = n`, `${c} stickers in all are given away. ${why}`]] };
  }
  if (kind === 2) {
    const [c, d, v] = re(() => { const v = int(rnd, 4, 9), q = int(rnd, 3, 9), d = int(rnd, 3, 12), c = v * q - d; return c > d && c % 10 && v !== q ? [c, d, v] : undefined; }), P = c + d, n = P / v, why = `Step 1: ${c} + ${d} = ${P} people. Step 2: ${P} ${D} ${v} = ${n} vans.`;
    return { text: `${c} children and ${d} adults go on a trip. Each van holds ${v} people, and every van is full.`, ask: "How many vans go on the trip?", what: "the number of vans", n, why, c: [[P, `${P} is the people: step 1 only. ${why}`], [P - v, `Vans of ${v} divide; do not subtract. ${why}`], [c - d, `The adults ride too: add them. ${why}`]],
      R: `(${c} + ${d}) ${D} ${v} = n`, w: [[`${c} + ${d} ${D} ${v} = n`, `Without brackets only the adults would be divided. ${why}`], [`(${c} + ${d}) ${X} ${v} = n`, `Vans of ${v} divide. ${why}`], [`${c} + ${d} ${M} ${v} = n`, `Vans of ${v} divide. ${why}`]] };
  }
  if (kind === 3) {
    const [g, e, k] = re(() => { const g = int(rnd, 3, 9), e = int(rnd, 3, 10), k = int(rnd, 2, 9); return new Set([g, e, k]).size === 3 && g * e <= 100 ? [g, e, k] : undefined; }), T = g * e, n = e + k, why = `Step 1: ${T} ${D} ${g} = ${e} each. Step 2: ${e} + ${k} = ${n}.`;
    return { text: `${T} pencils are shared equally by ${g} children. Then the teacher gives each child ${k} more pencils.`, ask: "How many pencils does each child have now?", what: "the pencils each child has now", n, why, c: [[e, `${e} is step 1 only. ${why}`], [T + k, `Share the ${T} pencils first. ${why}`], [e * k, `${k} more pencils are added. ${why}`]],
      R: `${T} ${D} ${g} + ${k} = n`, w: [[`${T} ${D} (${g} + ${k}) = n`, `Share among ${g} children, then add. ${why}`], [`${T} ${X} ${g} + ${k} = n`, `Sharing divides. ${why}`], [`${T} ${D} ${g} ${M} ${k} = n`, `The teacher gives more: add. ${why}`]] };
  }
  if (kind === 4) {
    const [T, b, e] = re(() => { const e = int(rnd, 4, 9), q = int(rnd, 3, 10), b = int(rnd, 3, 15), T = e * q + b; return T <= 100 && b !== e && b !== q ? [T, b, e] : undefined; }), r = T - b, n = r / e, why = `Step 1: ${T} ${M} ${b} = ${r} eggs. Step 2: ${r} ${D} ${e} = ${n} cartons.`;
    return { text: `A farm collects ${T} eggs. ${b} eggs are broken. The other eggs go into cartons of ${e}.`, ask: "How many cartons are filled?", what: "the number of cartons", n, why, c: [[r, `${r} is the eggs: step 1 only. ${why}`], [r - e, `Cartons of ${e} divide. ${why}`], [n + b, `Take the broken eggs away before you divide. ${why}`]],
      R: `(${T} ${M} ${b}) ${D} ${e} = n`, w: [[`${T} ${M} ${b} ${D} ${e} = n`, `Without brackets only the broken eggs would be divided. ${why}`], [`(${T} + ${b}) ${D} ${e} = n`, `Broken eggs are taken away. ${why}`], [`(${T} ${M} ${b}) ${X} ${e} = n`, `Cartons of ${e} divide. ${why}`]] };
  }
  const [a, k] = re(() => { const a = int(rnd, 3, 12), k = int(rnd, 2, 9); return a !== k && a * k <= 100 ? [a, k] : undefined; }), P = a * k, n = a + P, why = `Step 1: ${n2} has ${a} ${X} ${k} = ${P}. Step 2: ${a} + ${P} = ${n}.`;
  return { text: `${n1} has ${a} cards. ${n2} has ${k} times as many cards as ${n1}.`, ask: "How many cards do they have together?", what: "the cards they have together", n, why, c: [[P, `${P} is ${n2}'s cards only. ${why}`], [a + k, `"${k} times as many" multiplies. ${why}`], [P - a, `"Together" adds. ${why}`]],
    R: `${a} + ${a} ${X} ${k} = n`, w: [[`${a} + ${a} + ${k} = n`, `"${k} times as many" multiplies. ${why}`], [`${a} ${X} ${k} ${M} ${a} = n`, `"Together" adds. ${why}`], [`(${a} + ${a}) ${X} ${k} = n`, `Only ${n2} has ${k} times as many. ${why}`]] };
}
const mxQ = (kind: number): Gen => (rnd, level) => { const w = mix(rnd, kind); return nq(level, `${w.text} ${w.ask}`, w.n, w.c, `${w.n}. ${w.why}`); };
/** "… Which equation finds n?" */
const qeEq = (kind: number): Gen => (rnd, level) => { const w = mix(rnd, kind); return eqQ(level, `${w.text} Which equation finds n, ${w.what}?`, w.n, w.R, w.w, w.why); };
/** "Mei had some stickers. Mei bought 3 packs of 6 stickers and now has 50. Which equation finds n, the stickers Mei had at first?" */
const startAB = (rnd: Rnd) => re(() => { const a = int(rnd, 2, 9), b = int(rnd, 3, 10), s = int(rnd, 31, 99); return a !== b && a * b < s - 10 && s % 10 && a + b !== a * b ? [a, b, s] : undefined; });
const qeStart: Gen = (rnd, level) => {
  const nm = who(rnd), [a, b, s] = startAB(rnd), n = s - a * b, R = `n + ${a} ${X} ${b} = ${s}`, why = `n plus the ${a} packs of ${b} makes ${s}: n + ${a} ${X} ${b} = ${s}, and n is ${s} ${M} ${a * b} = ${n}.`;
  return eqQ(level, `${nm} had some stickers. ${nm} bought ${a} packs of ${b} stickers and now has ${s}. Which equation finds n, the stickers ${nm} had at first?`, n, R, [[`n ${M} ${a} ${X} ${b} = ${s}`, `Buying adds stickers. ${why}`], [`n + ${a} + ${b} = ${s}`, `${a} packs of ${b} multiply. ${why}`], [`${s} + ${a} ${X} ${b} = n`, `${s} is what ${nm} has now, after buying. ${why}`]], why);
};
/** "Mei had some stickers. … In n + 3 × 6 = 50, what is n?" */
const qeStartN: Gen = (rnd, level) => {
  const nm = who(rnd), [a, b, s] = startAB(rnd), n = s - a * b, why = `${a} ${X} ${b} = ${a * b}, so n + ${a * b} = ${s}: n is ${s} ${M} ${a * b} = ${n}.`;
  return nq(level, `${nm} had some stickers. ${nm} bought ${a} packs of ${b} stickers and now has ${s}. In n + ${a} ${X} ${b} = ${s}, what is n?`, n, [[s + a * b, `Work back: take the bought stickers away. ${why}`], [s - a - b, `${a} packs of ${b} multiply. ${why}`], [a * b, `${a * b} is the stickers bought. ${why}`]], `${n}. ${why}`);
};
/** "Tao had 8 bags of 9 marbles and gave some away. Now Tao has 45. In 8 × 9 − n = 45, what is n?" */
const qeMid: Gen = (rnd, level) => {
  const nm = who(rnd), [a, b, r] = re(() => { const a = int(rnd, 3, 9), b = int(rnd, 4, 10), r = int(rnd, 11, 89); return a !== b && a * b <= 100 && a * b - r >= 6 && r % 10 ? [a, b, r] : undefined; }), P = a * b, n = P - r;
  const why = `${a} ${X} ${b} = ${P}, so ${P} ${M} n = ${r}: n is ${P} ${M} ${r} = ${n}.`;
  return nq(level, `${nm} had ${a} bags of ${b} marbles and gave some away. Now ${nm} has ${r}. In ${a} ${X} ${b} ${M} n = ${r}, what is n?`, n, [[P, `${P} is all the marbles. ${why}`], [r, `${r} is what is left. ${why}`], [P + r, `Find what was taken away: subtract. ${why}`], [a + b, `${a} bags of ${b} multiply. ${why}`]], `${n}. ${why}`);
};
/** "Each box had 9 cupcakes. 3 cupcakes were eaten from each box. There are 7 boxes. Which equation finds n, the cupcakes left?" */
const qeParen: Gen = (rnd, level) => {
  const [e, t, k] = re(() => { const e = int(rnd, 5, 10), t = int(rnd, 2, e - 2), k = int(rnd, 3, 9); return new Set([e, t, k]).size === 3 && e * k <= 100 && e * k >= 30 ? [e, t, k] : undefined; }), n = (e - t) * k, R = `(${e} ${M} ${t}) ${X} ${k} = n`, why = `Step 1 in brackets: ${e} ${M} ${t} = ${e - t} left in each box. Step 2: ${e - t} ${X} ${k} = ${n}.`;
  return eqQ(level, `Each box had ${e} cupcakes. ${t} cupcakes were eaten from each box. There are ${k} boxes. Which equation finds n, the cupcakes left?`, n, R, [[`${e} ${M} ${t} ${X} ${k} = n`, `Without brackets ${t} ${X} ${k} is done first. ${why}`], [`${e} ${X} ${k} ${M} ${t} = n`, `${t} were eaten from each box, not ${t} in all. ${why}`], [`(${e} + ${t}) ${X} ${k} = n`, `Eaten cupcakes are taken away. ${why}`]], why);
};

// ---- 11-4: reasonable answers ----
const est = (a: number, b: number, c: number, s1: 1 | -1, s2: 1 | -1) => r100(a) + s1 * r100(b) + s2 * r100(c);
const ew = (a: number, b: number, c: number, s1: string, s2: string, E: number) => `Estimate with hundreds: ${r100(a)} ${s1} ${r100(b)} ${s2} ${r100(c)} = ${E}.`;
/** Two-step + and − stories for estimates: [0] a shop's cups, [1] a train's people. */
const RS = [
  { s: (a: number, b: number, c: number) => `A shop had ${a} cups. It got ${b} more cups and sold ${c}.`, ask: "How many cups does the shop have now?", what: "the cups it has now", s1: 1 as const, s2: -1 as const },
  { s: (a: number, b: number, c: number) => `A train had ${a} people on it. At a station ${b} people got off and ${c} people got on.`, ask: "How many people are on the train now?", what: "the people on the train now", s1: -1 as const, s2: 1 as const },
];
const rsNums = (rnd: Rnd, k: number) => re(() => {
  const a = n3(rnd, 301, 699), b = n3(rnd, 151, 349), c = n3(rnd, 151, 349), n = a + RS[k].s1 * b + RS[k].s2 * c, E = est(a, b, c, RS[k].s1, RS[k].s2);
  return b !== c && n >= 150 && n <= 850 && E >= 300 && E <= 700 && Math.abs(b - c) >= 40 ? [a, b, c] : undefined;
});
const sg = (s: number) => (s > 0 ? "+" : M);
/** "A shop had 512 cups. It got 289 more cups and sold 246. Estimate with hundreds. Which answer is reasonable for the cups it has now?" */
const rsWhich: Gen = (rnd, level) => {
  const k = int(rnd, 0, 1), S = RS[k], [a, b, c] = rsNums(rnd, k), n = a + S.s1 * b + S.s2 * c, E = est(a, b, c, S.s1, S.s2), why = `${ew(a, b, c, sg(S.s1), sg(S.s2), E)} ${n} is close to ${E}.`;
  const cands: Cand[] = ([[a + S.s1 * b, "That does only the first step."], [a + b + c, "That adds all three numbers."], [a - b - c, "That subtracts both numbers."], [a + S.s1 * b - S.s2 * c, "The second step goes the wrong way."]] as Cand[])
    .filter(([x]) => x > 0 && x <= 1000 && Math.abs(x - E) >= 200).map(([x, t]): Cand => [x, `${x} is far from the estimate. ${t} ${why}`]);
  if (uniq(n, cands).length < 3) return rsWhich(rnd, level);
  return numQ(level, `${S.s(a, b, c)} Estimate with hundreds. Which answer is reasonable for ${S.what}?`, n, uniq(n, cands).slice(0, 3), `${n}. ${why}`, { shuffle: true }, 1000);
};
/** "A train had 645 people on it. … Ana says 812. Estimate with hundreds. Is 812 reasonable?" */
const rsYes: Gen = (rnd, level) => {
  const k = int(rnd, 0, 1), S = RS[k], nm = who(rnd), [a, b, c] = rsNums(rnd, k), n = a + S.s1 * b + S.s2 * c, E = est(a, b, c, S.s1, S.s2), ok = rnd() < 0.5;
  const A = ok ? n : re(() => { const x = n + pick(rnd, [200, -200, 300, -300, 400, -400]) + int(rnd, -9, 9); return x > 0 && x <= 990 && x % 10 && Math.abs(x - E) >= 200 ? x : undefined; });
  const E2 = E + pick(rnd, [100, -100]), R = `${ok ? "Yes" : "No"}: the estimate is ${E}`, why = `${ew(a, b, c, sg(S.s1), sg(S.s2), E)} ${A} is ${ok ? "close to" : "far from"} ${E}.`;
  const w: TCand[] = [[`${ok ? "No" : "Yes"}: the estimate is ${E}`, `${A} is ${ok ? "close to" : "far from"} the estimate. ${why}`], [`Yes: the estimate is ${E2}`, `Round each number to the nearest hundred again. ${why}`], [`No: the estimate is ${E2}`, `Round each number to the nearest hundred again. ${why}`]];
  return textQ(level, `${S.s(a, b, c)} ${S.ask} ${nm} says ${A}. Estimate with hundreds. Is ${A} reasonable?`, R, w, `${R}. ${why}`);
};
/** "A shop had 512 cups. … About how many cups does the shop have now? Round each number to the nearest hundred." */
const rsEst: Gen = (rnd, level) => {
  const k = int(rnd, 0, 1), S = RS[k], [a, b, c] = rsNums(rnd, k), n = a + S.s1 * b + S.s2 * c, E = est(a, b, c, S.s1, S.s2), why = ew(a, b, c, sg(S.s1), sg(S.s2), E);
  const near = [100, -100, 200, -200].map((d): Cand => [E + d, `That is ${Math.abs(d)} too ${d > 0 ? "many" : "few"}. ${why}`]);
  return numQ(level, `${S.s(a, b, c)} About ${S.ask.slice(0, 1).toLowerCase()}${S.ask.slice(1)} Round each number to the nearest hundred.`, E, ([[r100(a) + S.s1 * r100(b), `That is only the first step. ${why}`], [r100(a) + r100(b) + r100(c), `That adds all three. ${why}`], ...near] as Cand[]).filter(([x]) => x > 0 && x !== n && x % 100 === 0) as Cand[], `${E}. ${why}`, { shuffle: true }, 1000);
};
/** What a child did: the four ways the answer can come out. */
type Crit = { text: string; ask: string; outs: [string, number][]; why: string };
function crit(rnd: Rnd, mixed: boolean): Crit {
  if (!mixed) {
    const [a, b, c] = re(() => { const a = n3(rnd, 201, 499), b = n3(rnd, 101, 399), c = n3(rnd, 101, 399); return b !== c && a + b + c <= 990 && a - b - c > 0 ? [a, b, c] : undefined; }), n = a + b - c;
    return { text: `A cinema had ${a} tickets. It printed ${b} more, then sold ${c}.`, ask: "How many tickets does the cinema have now?", why: `Step 1: ${a} + ${b} = ${a + b}. Step 2: ${a + b} ${M} ${c} = ${n}.`,
      outs: [["Nothing: the answer is right", n], ["Did only the first step", a + b], ["Added the tickets sold", a + b + c], ["Took away the tickets printed", a - b - c]] };
  }
  const [a, b, c] = re(() => { const a = int(rnd, 3, 9), b = int(rnd, 4, 10), c = int(rnd, 2, b - 1); return a !== b && a * b <= 100 && a + b > c && c !== a && a * (b - c) !== a * b - c ? [a, b, c] : undefined; }), n = a * b - c;
  return { text: `A gift shop had ${a} boxes of ${b} candles and sold ${c} candles.`, ask: "How many candles are left?", why: `Step 1: ${a} ${X} ${b} = ${a * b}. Step 2: ${a * b} ${M} ${c} = ${n}.`,
    outs: [["Nothing: the answer is right", n], ["Did only the first step", a * b], ["Added the candles sold", a * b + c], ["Took the sold candles from each box", a * (b - c)], ["Added the boxes instead of multiplying", a + b - c]] };
}
/** "A cinema had 412 tickets. It printed 175 more, then sold 238. Kai says 825 tickets are left now. What did Kai do?" */
const rsCrit = (mixed: boolean): Gen => (rnd, level) => {
  const nm = who(rnd), w = crit(rnd, mixed), outs = mixed ? w.outs.slice(1) : w.outs;
  if (new Set(outs.map(([, v]) => v)).size !== outs.length || outs.some(([, v]) => v <= 0)) return rsCrit(mixed)(rnd, level);
  const [R, A] = pick(rnd, outs), opts = shuffled(rnd, outs.filter(([o]) => o !== R)).slice(0, 3);
  const why = `${w.why} ${A === w.outs[0][1] ? `${A} is right.` : `${nm}'s ${A}: ${R.toLowerCase()}.`}`;
  return textQ(level, `${w.text} ${w.ask} ${nm} says ${A}. What did ${nm} do?`, R, opts.map(([o, v]): TCand => [o, `That gives ${v}, not ${A}. ${why}`]), `${R}. ${why}`);
};
/** "A store has 6 boxes of 70 cups and sells 245 cups. Which answer is reasonable for the cups left?" */
const rsMix: Gen = (rnd, level) => {
  const [a, m, c] = re(() => { const a = int(rnd, 4, 9), m = 10 * int(rnd, 4, 9), c = n3(rnd, 121, 399), P = a * m; return a !== m / 10 && P <= 900 && P - c >= 150 ? [a, m, c] : undefined; }), P = a * m, n = P - c, E = P - r100(c);
  const why = `${a} ${X} ${m} = ${P} cups, and ${c} is about ${r100(c)}: about ${P} ${M} ${r100(c)} = ${E}. ${n} is close to ${E}.`;
  const cands = ([[P, "That does only the first step."], [P + c, "That adds the cups sold."], [a + m + c, "That adds instead of multiplying."], [a + m, "That adds the boxes and the cups."], [10 * P - c, "That writes one zero too many."]] as Cand[])
    .filter(([x]) => x > 0 && x <= 1000 && Math.abs(x - E) >= 150).map(([x, t]): Cand => [x, `${x} is far from the estimate. ${t} ${why}`]);
  if (uniq(n, cands).length < 3) return rsMix(rnd, level);
  return numQ(level, `A store has ${a} boxes of ${m} cups and sells ${c} cups. Which answer is reasonable for the cups left?`, n, uniq(n, cands).slice(0, 3), `${n}. ${why}`, { shuffle: true }, 1000);
};

const T11 = {
  as: Q6(asTake, asAddTake, asFewer, asMore, asGoal, asStart),
  md: Q6(mdBags, mdPart, mdTwice, mdDivDiv, mdTimes, mdCost),
  me: Q6(meBags, meGroups, meSolve, meMean, meTwo, meTwoN),
  mx: Q6(mxQ(0), mxQ(1), mxQ(2), mxQ(3), mxQ(4), mxQ(5)),
  qe: Q6(qeEq(0), qeEq(2), qeStart, qeStartN, qeMid, qeParen),
  rs: Q6(rsWhich, rsYes, rsEst, rsCrit(false), rsMix, rsCrit(true)),
};

const I = (heading: string, text: string, e: string): IntroPart[] => [{ heading, text }, ex(e)];
const T11I = {
  as: I("Two-step problems: add and subtract", "A two-step problem needs two operations. Read the whole story and plan both steps first. Got more, bought, laid or got on: add. Sold, lent, gave away or got off: subtract. For \"fewer than\" or \"more than\", find the second amount first, then put both together. To compare with a total, or to reach a goal, find the total first, then subtract. When the start is missing, work back: undo each change, the last one first.", "A shop had 1250 cups, got 1380 more and sold 940: 2630 after step 1, 1690 after step 2. A goal of 5000 cans with 2400 and 1300 collected: 3700 so far, so 1300 more are needed."),
  md: I("Two-step problems: multiply and divide", "Equal groups put together: multiply. A whole shared equally, or split into groups of a size: divide. In two steps, the answer of step 1 is a number in step 2. Rows of jars with cookies in each jar: multiply twice. \"Times as many\": multiply. To find the cost of some tickets, find the cost of one ticket first.", "12 trays of 11 buns make 132 buns; in bags of 12 they fill 11 bags. 144 cards in 12 equal piles is 12 in each pile, so 11 piles hold 132 cards."),
  me: I("Equations for multiplying and dividing", "An equation can tell a story. A letter such as n stands for the unknown number, in any place. Groups × size = the whole. The whole ÷ the groups = the size; the whole ÷ the size = the groups. Put the number in place of n to check: the equation must be true. With two steps, write step 1 in brackets: it is done first.", "11 bags of 12 apples: 11 × 12 = n, so n is 132. 144 pens in boxes of 12: n × 12 = 144, so n is 12 boxes. 2 boxes of 12 pens for 3 children: (2 × 12) ÷ 3 = n, so n is 8."),
  mx: I("Two-step problems: all operations", "Plan both steps. Equal groups and some more: multiply, then add. Equal groups and some given away: multiply, then subtract. Two groups put together and shared: add, then divide. Shared, then more for each: divide, then add. Some broken or used first: subtract, then divide. \"Times as many\" and \"together\": multiply, then add.", "12 boxes of 11 pens and 20 more pens: 132 pens, then 152. 130 children and 14 adults in full buses of 12: 144 people, so 12 buses."),
  qe: I("Equations for any story", "Write the steps as the story tells them, with n for the unknown. × and ÷ come before + and −, so 12 × 11 + 13 means 132 + 13. Brackets come first: (120 + 24) ÷ 12 adds before it divides. n can be at the start, in the middle or at the end. To find it, work out what you can, then undo the step around n.", "n + 5 × 12 = 150 means n + 60 = 150, so n is 90. 11 × 12 − n = 100 means 132 − n = 100, so n is 32."),
  rs: I("Reasonable answers", "An answer is reasonable when it is close to an estimate. Round each number to the nearest hundred and do both steps with the rounded numbers. An answer far from the estimate shows a mistake: only one step done, adding instead of subtracting, a step the wrong way. Work the steps again to find what went wrong.", "A shop had 1470 cups, got 1210 and sold 690: about 1500, plus 1200, minus 700, which is 2000. An answer of 1990 is reasonable; 3370 is not: it added the cups sold."),
};

export const CHAPTERS: GkChapter[] = [C("11.1.1", T11I.as, T11.as), C("11.2.1", T11I.md, T11.md), C("11.2.2", T11I.me, T11.me), C("11.3.1", T11I.mx, T11.mx), C("11.3.2", T11I.qe, T11.qe), C("11.4.1", T11I.rs, T11.rs)];
