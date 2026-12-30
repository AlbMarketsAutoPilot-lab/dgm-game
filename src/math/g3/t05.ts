// Math mode M9, Grade 3 Topic 5
// ==== Topic 5: Fluently Multiply and Divide within 100. Grade 3 Topics 1 to 4 give multiplication and division their
// meanings, every fact to 10 × 10 and the fact families. Topic 5 practices them with structure (Common Core 3.OA.C.7,
// 3.OA.D.9, 3.OA.B.5, 3.OA.A.3, 3.NBT.A.3): patterns in the multiplication table (the step of a row, even rows, turned
// cells, two rows added, a double row), 2, 4, 6, 8 and 10 by doubling and from 10; the table to find a missing factor (a
// row or a column with a question mark, between two numbers, one more group, two parts) and to check divisions; pairs
// of missing factors and numbers chosen with a second clue (in order, apart, adding up to, between); true or false with
// strategies (5 and the rest, doubles, 10 take away one group) and with structure (order, equal products, grouping,
// breaking apart, half and double); 11 by numbers up to 12; a one-digit number by a teen number with a grid split into
// 10 and the ones; strip models for multiplication and division stories, with a second step; stories with factors up to
// 10, equal-groups division stories and the division story that fits a fact; inequalities (the least and the greatest
// number that fits, how many fit, two products compared); the properties by name. Grade 3's own story sentences; the
// introductions use 11s, 12s, 13s and numbers past 100, with no sum or difference written with + or − and no result in
// bold, so no question is answered there. New pictures: `mtable`, `area`, `strip` (src/render/art-g3.ts). ====
import type { CountPic, Thing } from "../../render/art-count";
import { ex, type GkChapter, int, NAMES, pick, type Rnd, shuffled, six } from "../gk";
import type { IntroPart, Level, Question } from "../course";
import { textQ } from "../g1";
import { both } from "../both";
import { C, D, gp, M, nm, nq, PICT, re, X } from "./shared";

type Gen = (rnd: Rnd, level: Level) => Question;
/** Things that can be packed and shared (no dots). */
const TS = (rnd: Rnd) => pick(rnd, PICT.filter((t) => t !== "dot"));
const P = (t: Thing) => nm(t, 2);
const who = (rnd: Rnd) => pick(rnd, NAMES);
const two = (rnd: Rnd) => shuffled(rnd, NAMES).slice(0, 2);
const other = (rnd: Rnd, lo: number, hi: number, not: number[] = []) => re(() => { const x = int(rnd, lo, hi); return not.includes(x) ? undefined : x; });
const E = (a: number, b: number) => `${a} ${X} ${b}`;
const V = (a: number, b: number) => `${a} ${D} ${b}`;
const run = (a: number, k: number) => Array.from({ length: k }, (_, i) => a + i);
const Q6 = (...f: Gen[]) => (rnd: Rnd): Question[] => six((i, level) => f[i](rnd, level));
/** The candidates whose texts differ from each other and from the answer. */
const firstDiff = (answer: string, l: [string, string][]) => { const seen = new Set([answer]); return l.filter(([o]) => (seen.has(o) ? false : (seen.add(o), true))); };

const tab = (rows: number[], cols: number[], ask?: [number, number]): CountPic => ({ kind: "mtable", rows, cols, ...(ask ? { ask } : {}) });
const grid = (a: number, t: number, inner: (number | "?" | null)[]): CountPic => ({ kind: "area", rows: a, parts: [10, t - 10], top: [10, t - 10], side: a, inner });
const strip = (k: number, size: number | "?", total: number | "?"): CountPic => ({ kind: "strip", k, size, total });

/** "True or false? 42 ÷ 6 = 8": answered "True" or "False, it is 7" (the question text made from the number said). */
function tfSay(rnd: Rnd, level: Level, text: (said: number) => string, e: string, val: number, near: number[], why: string, extra: Partial<Question> = {}): Question {
  const bad = shuffled(rnd, [...new Set(near.filter((x) => x !== val && x > 0))]), ok = rnd() < 0.5, said = ok ? val : bad[0];
  const R = ok ? "True" : `False, it is ${val}`, rest = bad.filter((x) => x !== said);
  const cands: [string, string][] = ok ? rest.map((x) => [`False, it is ${x}`, `${e} = ${val}: it is true. ${why}`]) : [["True", `${e} is not ${said}. ${why}`], ...rest.map((x): [string, string] => [`False, it is ${x}`, `It is false, but ${e} is not ${x}. ${why}`])];
  return textQ(level, text(said), R, cands, `${R}. ${why}`, extra);
}
/** "True or false? 8 × 7 = 8 × 5 + 8 × 2": answered "True: both are 56" or "False: 56 and 42" (the two sides' values). */
function tfBoth(level: Level, l: string, a: number, r: string, b: number, k: number, why: string): Question {
  const R = a === b ? `True: both are ${a}` : `False: ${a} and ${b}`;
  const cands: [string, string][] = a === b
    ? [[`False: ${a} and ${a + k}`, `The right side is ${b} too. ${why}`], [`True: both are ${a + k}`, `It is true, but both are ${a}. ${why}`], [`False: ${a} and ${a - k}`, `The right side is ${b} too. ${why}`], [`True: both are ${a - k}`, `It is true, but both are ${a}. ${why}`]]
    : [[`True: both are ${a}`, `The right side is ${b}, not ${a}. ${why}`], [`True: both are ${b}`, `The left side is ${a}, not ${b}. ${why}`], [`False: ${a} and ${b + k}`, `It is false, but the right side is ${b}. ${why}`], [`False: ${a + k} and ${b}`, `It is false, but the left side is ${a}. ${why}`]];
  const sane = ([o]: [string, string]) => !o.includes("-") && !/\b0$/.test(o) && !/^False: (\d+) and \1$/.test(o);
  return textQ(level, `True or false? ${l} = ${r}`, R, firstDiff(R, cands.filter(sane)), `${R}. ${why}`);
}

// ---- 5-1: patterns in the multiplication table ----
/** "Look at the row for 7 in the table. What number goes where the question mark is?" */
function tpCell(rnd: Rnd, level: Level): Question {
  const a = int(rnd, 3, 9), c0 = int(rnd, 1, 6), j = int(rnd, 1, 4), c = c0 + j, s = a * c, why = `Each product in the row for ${a} is ${a} more than the one before: ${E(a, c - 1)} = ${a * (c - 1)}, and ${E(a, c)} = ${s}.`;
  return nq(level, `Look at the row for ${a} in the table. What number goes where the question mark is?`, s, [[s + a, `That is ${E(a, c + 1)}. ${why}`], [s - a, `That is ${E(a, c - 1)}. ${why}`], [a + c, `Multiply ${a} by ${c}; do not add. ${why}`], [s + 1, `The row goes up by ${a}, not by 1. ${why}`]], `${s}. ${why}`, { pic: tab([a], run(c0, 5), [0, j]) });
}
/** "In the row for 6, how much greater is each product than the one before it?" */
function tpStep(rnd: Rnd, level: Level): Question {
  const a = int(rnd, 3, 9), c0 = int(rnd, 2, 6), why = `In the row for ${a}, the next column has one more group of ${a}: ${E(a, c0)} = ${a * c0} and ${E(a, c0 + 1)} = ${a * (c0 + 1)}, ${a} more.`;
  return nq(level, `In the row for ${a} of the table, how much greater is each product than the one before it?`, a, [[1, `The columns go up by 1; the products go up by ${a}. ${why}`], [2 * a, `That is two columns on. ${why}`], [a * c0, `${a * c0} is a product, not the step. ${why}`], [a + 1, `${why}`], [a - 1, `${why}`]], `${a}. ${why}`, { pic: tab([a], run(c0, 5)) });
}
/** "Which row of the multiplication table has only even products?" (or products that take turns: odd, even, odd) */
function tpEven(rnd: Rnd, level: Level): Question {
  const even = rnd() < 0.5, ev = shuffled(rnd, [2, 4, 6, 8, 10]), od = shuffled(rnd, [3, 5, 7, 9]), [r, w] = even ? [ev[0], od.slice(0, 3)] : [od[0], ev.slice(0, 3)];
  const q = even ? "Which row of the multiplication table has only even products?" : "In which row of the multiplication table do the products take turns: odd, even, odd, even?";
  const why = even ? `An even factor always makes an even product: ${E(r, 3)} = ${r * 3}, ${E(r, 5)} = ${r * 5}.` : `An odd number times an odd number is odd, times an even number is even: ${E(r, 1)} = ${r}, ${E(r, 2)} = ${2 * r}, ${E(r, 3)} = ${3 * r}.`;
  return textQ(level, q, `The row for ${r}`, w.map((x): [string, string] => [`The row for ${x}`, even ? `${E(x, 3)} = ${3 * x} is odd. ${why}` : `${x} is even, so every product in its row is even: ${E(x, 3)} = ${3 * x}. ${why}`]), `The row for ${r}. ${why}`);
}
/** "The row for 4 and the column for 9 meet at 36. Which other row and column meet at 36?" */
function tpTurn(rnd: Rnd, level: Level): Question {
  const a = int(rnd, 3, 9), b = other(rnd, 3, 10, [a]), p = a * b, R = `Row ${b}, column ${a}`, why = `Turning the factors keeps the product: ${E(b, a)} = ${E(a, b)} = ${p}.`;
  const w = [[a, b + 1], [b, a + 1], [a + 1, b], [b - 1, a], [b, a - 1]].filter(([x, y]) => x * y !== p && y >= 1 && x <= 10 && y <= 10).map(([x, y]): [string, string] => [`Row ${x}, column ${y}`, `${E(x, y)} = ${x * y}, not ${p}. ${why}`]);
  return textQ(level, `The row for ${a} and the column for ${b} meet at ${p}. Which other row and column meet at ${p}?`, R, firstDiff(R, w), `${R}. ${why}`);
}
/** "Add the row for 3 and the row for 5 column by column. Which row of the table do the sums make?" */
function tpAdd(rnd: Rnd, level: Level): Question {
  const [a, b] = re(() => { const a = int(rnd, 2, 6), b = int(rnd, 2, 8); return a < b && a + b <= 10 ? [a, b] : undefined; }), c0 = int(rnd, 2, 6), s = a + b, why = `In each column, ${a} groups and ${b} groups make ${s} groups: ${E(a, c0)} = ${a * c0} and ${E(b, c0)} = ${b * c0} make ${E(s, c0)} = ${s * c0}.`;
  const w = [[a * b, `Add the groups; do not multiply ${a} by ${b}. ${why}`], [b - a, `Add the rows; do not take one away. ${why}`], [s + 1, why], [s - 1, why]] as [number, string][];
  return nq(level, `Add the row for ${a} and the row for ${b} column by column. Which row of the table do the sums make?`, s, w.filter(([x]) => x !== s && x > 0 && x !== a && x !== b), `${s}. ${why}`, { pic: tab([a, b], run(c0, 4)) });
}
/** "Each product in the row for 8 is double the product in another row. Which row?" */
function tpDouble(rnd: Rnd, level: Level): Question {
  const n = int(rnd, 2, 5), d = 2 * n, c = int(rnd, 3, 9), why = `${E(n, c)} = ${n * c} and ${E(d, c)} = ${d * c}, double: ${d} is double ${n}, so the row for ${d} is double the row for ${n}.`;
  const w = [[d - 2, `${E(d - 2, c)} = ${(d - 2) * c}; double it is ${2 * (d - 2) * c}, not ${d * c}. ${why}`], [n + 1, `${E(n + 1, c)} = ${(n + 1) * c}; double it is ${2 * (n + 1) * c}. ${why}`], [n - 1, `${E(n - 1, c)} = ${(n - 1) * c}; double it is ${2 * (n - 1) * c}. ${why}`], [d + 2, `The other row is smaller. ${why}`]] as [number, string][];
  return nq(level, `Each product in the row for ${d} is double the product in another row of the table. Which row?`, n, w.filter(([x]) => x > 0), `${n}. ${why}`);
}

// ---- 5-1: multiply by 2, 4, 6, 8 and 10 ----
/** "2 × 7 = 14. Double it to find 4 × 7. What is 4 × 7?" */
function mDbl(rnd: Rnd, level: Level): Question {
  const b = int(rnd, 3, 10), s = 4 * b, why = `4 × ${b} is double 2 × ${b}: ${2 * b} and ${2 * b} make ${s}.`;
  return nq(level, `${E(2, b)} = ${2 * b}. Double it to find ${E(4, b)}. What is ${E(4, b)}?`, s, [[2 * b + 2, `Double the product; do not add 2. ${why}`], [3 * b, `That is ${E(3, b)}. ${why}`], [5 * b, `That is ${E(5, b)}. ${why}`], [b + 4, `Multiply; do not add. ${why}`]], `${s}. ${why}`);
}
/** "10 × 7 = 70. Take away 2 groups of 7 to find 8 × 7. What is 8 × 7?" */
function mTen(rnd: Rnd, level: Level): Question {
  const b = int(rnd, 3, 9), s = 8 * b, why = `8 groups of ${b} are 2 groups fewer than 10 groups: ${10 * b} take away ${2 * b} is ${s}.`;
  return nq(level, `${E(10, b)} = ${10 * b}. Take away 2 groups of ${b} to find ${E(8, b)}. What is ${E(8, b)}?`, s, [[10 * b - 2, `Take away 2 groups of ${b}, not 2. ${why}`], [9 * b, `That takes away only one group. ${why}`], [7 * b, `That takes away 3 groups. ${why}`], [10 * b - 8, `Take away 2 groups of ${b}, not 8. ${why}`]], `${s}. ${why}`);
}
/** "2 × 9 = 18. Double it, then double again, to find 8 × 9. What is 8 × 9?" */
function mDbl3(rnd: Rnd, level: Level): Question {
  const b = int(rnd, 6, 10), s = 8 * b, why = `2 × ${b} = ${2 * b}; doubled, 4 × ${b} = ${4 * b}; doubled again, 8 × ${b} = ${s}.`;
  return nq(level, `${E(2, b)} = ${2 * b}. Double it, then double again, to find ${E(8, b)}. What is ${E(8, b)}?`, s, [[4 * b, `That is one doubling: ${E(4, b)}. ${why}`], [6 * b, `That is ${E(6, b)}. ${why}`], [2 * b + 4, `Double the product; do not add. ${why}`], [9 * b, `That is ${E(9, b)}. ${why}`]], `${s}. ${why}`);
}
/** "Which shows a way to find 6 × 8?" (two equal halves of the even factor) */
function mHalf(rnd: Rnd, level: Level): Question {
  const f = pick(rnd, [4, 6, 8]), h = f / 2, b = int(rnd, 3, 10), R = `${E(h, b)} + ${E(h, b)}`, why = `${f} groups of ${b} are ${h} groups and ${h} groups: ${R} = ${f * b}.`;
  return textQ(level, `Which shows a way to find ${E(f, b)}?`, R, [[`${E(h, b)} + ${h}`, `Add ${h} groups of ${b}, not ${h}. ${why}`], [`${E(h - 1, b)} + ${E(h, b)}`, `That is only ${f - 1} groups. ${why}`], [`${E(f - 1, b)} + 1`, `Add one more group of ${b}, not 1. ${why}`]], `${R}. ${why}`);
}
/** "Lea has 4 boxes of 7 crayons and 6 more boxes of 7 crayons. How many crayons does Lea have?" */
function mBoxes(rnd: Rnd, level: Level): Question {
  const w = who(rnd), [p, q] = shuffled(rnd, pick(rnd, [[2, 4], [2, 6], [2, 8], [4, 6]])), b = int(rnd, 3, 9), s = (p + q) * b, why = `${p} boxes and ${q} boxes are ${p + q} boxes: ${E(p + q, b)} = ${s}.`;
  return nq(level, `${w} has ${p} boxes of ${b} crayons and ${q} more boxes of ${b} crayons. How many crayons does ${w} have?`, s, [[p * b + q, `Add ${q} boxes of ${b}, not ${q}. ${why}`], [p * b, `Add the other boxes too. ${why}`], [p + q + b, `Multiply the boxes by ${b}. ${why}`], [s - b, `That is ${p + q - 1} boxes. ${why}`]], `${s}. ${why}`);
}
/** "How much greater is 8 × 7 than 4 × 7?" */
function mMore(rnd: Rnd, level: Level): Question {
  const [f1, f2] = re(() => { const x = pick(rnd, [4, 6, 8, 10]), y = pick(rnd, [2, 4, 6, 8]); return x > y ? [x, y] : undefined; }), b = int(rnd, 6, 10), r = (f1 - f2) * b, why = `${f1} groups of ${b} are ${f1 - f2} groups more than ${f2} groups: ${E(f1 - f2, b)} = ${r}.`;
  return nq(level, `How much greater is ${E(f1, b)} than ${E(f2, b)}?`, r, [[f1 - f2, `That counts the groups; each group is ${b}. ${why}`], [f1 * b, `Take away ${E(f2, b)} too. ${why}`], [r + b, `That is ${f1 - f2 + 1} groups. ${why}`], [r - b, `That is ${f1 - f2 - 1} groups. ${why}`]], `${r}. ${why}`);
}

// ---- 5-2: the table for a missing factor ----
/** A row of the table with a question mark for its factor: "Which number is that row for?" */
function mfRow(rnd: Rnd, level: Level): Question {
  const a = int(rnd, 3, 9), c0 = int(rnd, 2, 7), why = `${E(a, c0)} = ${a * c0} and ${E(a, c0 + 1)} = ${a * (c0 + 1)}: the products go up by ${a}, so the row is for ${a}.`;
  const w = [[a + 1, `The row for ${a + 1} has ${(a + 1) * c0} under ${c0}. ${why}`], [a - 1, `The row for ${a - 1} has ${(a - 1) * c0} under ${c0}. ${why}`], [c0, `${c0} is a column. ${why}`], [a + 2, `The row for ${a + 2} has ${(a + 2) * c0} under ${c0}. ${why}`]] as [number, string][];
  return nq(level, "The products of one row of the table are shown. Which number is that row for?", a, w.filter(([x]) => x !== a && x > 1), `${a}. ${why}`, { pic: tab([a], run(c0, 4), [0, -1]) });
}
/** A column of the table with a question mark for its factor. */
function mfCol(rnd: Rnd, level: Level): Question {
  const c = int(rnd, 3, 9), r0 = int(rnd, 2, 7), why = `${E(r0, c)} = ${r0 * c} and ${E(r0 + 1, c)} = ${(r0 + 1) * c}: down the column the products go up by ${c}, so the column is for ${c}.`;
  const w = [[c + 1, `The column for ${c + 1} has ${r0 * (c + 1)} in the row for ${r0}. ${why}`], [c - 1, `The column for ${c - 1} has ${r0 * (c - 1)} in the row for ${r0}. ${why}`], [r0, `${r0} is a row. ${why}`], [c + 2, `The column for ${c + 2} has ${r0 * (c + 2)} in the row for ${r0}. ${why}`]] as [number, string][];
  return nq(level, "The products of one column of the table are shown. Which number is that column for?", c, w.filter(([x]) => x !== c && x > 1), `${c}. ${why}`, { pic: tab(run(r0, 2), [1, c], [-1, 1]) });
}
/** "In the multiplication table, 63 is in the row for 9. Which column is it in?" */
function mfWhere(rnd: Rnd, level: Level): Question {
  const a = int(rnd, 6, 9), b = other(rnd, 3, 10, [a]), p = a * b, why = `${E(a, b)} = ${p}, so ${p} is in the column for ${b}.`;
  const w = [[b + 1, `The column for ${b + 1} has ${a * (b + 1)}. ${why}`], [b - 1, `The column for ${b - 1} has ${a * (b - 1)}. ${why}`], [p - a, `Divide ${p} by ${a}; do not take ${a} away. ${why}`], [a, `${a} is the row. ${why}`]] as [number, string][];
  return nq(level, `In the multiplication table, ${p} is in the row for ${a}. Which column is it in?`, b, w.filter(([x]) => x !== b && x > 0), `${b}. ${why}`);
}
/** "Find the missing factor: ___ × 7 = 5 × 7 + 7" */
function mfMore(rnd: Rnd, level: Level): Question {
  const a = int(rnd, 3, 8), b = int(rnd, 3, 9), why = `${E(a, b)} and one more ${b} is ${a + 1} groups of ${b}: ${E(a + 1, b)} = ${(a + 1) * b}.`;
  return nq(level, `Find the missing factor: ___ ${X} ${b} = ${E(a, b)} + ${b}`, a + 1, [[a, `One more group of ${b} makes one more group. ${why}`], [a + b, `Count groups of ${b}. ${why}`], [a + 2, `That is ${a + 2} groups. ${why}`], [b + 1, `${b} is the size of each group. ${why}`]], `${a + 1}. ${why}`);
}
/** "Which missing factor makes 6 × ___ greater than 40 and less than 45?" */
function mfBetween(rnd: Rnd, level: Level): Question {
  const a = int(rnd, 4, 9), x = int(rnd, 3, 9), lo = a * (x - 1) + int(rnd, 1, a - 1), hi = a * x + int(rnd, 1, a - 1), why = `${E(a, x)} = ${a * x}, which is greater than ${lo} and less than ${hi}.`;
  return nq(level, `Which missing factor makes ${a} ${X} ___ greater than ${lo} and less than ${hi}?`, x, [[x - 1, `${E(a, x - 1)} = ${a * (x - 1)} is not greater than ${lo}. ${why}`], [x + 1, `${E(a, x + 1)} = ${a * (x + 1)} is not less than ${hi}. ${why}`], [x + 2, `${E(a, x + 2)} = ${a * (x + 2)} is not less than ${hi}. ${why}`]], `${x}. ${why}`);
}
/** "Find the missing factor: 4 × 3 + 4 × 5 = 4 × ___" */
function mfDist(rnd: Rnd, level: Level): Question {
  const a = int(rnd, 3, 9), [b, c] = re(() => { const b = int(rnd, 2, 7), c = int(rnd, 2, 7); return b !== c && b + c <= 10 ? [b, c] : undefined; }), r = b + c, why = `${a} groups of ${b} and ${a} groups of ${c} are ${a} groups of ${r}: ${E(a, b)} + ${E(a, c)} = ${E(a, r)} = ${a * r}.`;
  return nq(level, `Find the missing factor: ${E(a, b)} + ${E(a, c)} = ${a} ${X} ___`, r, [[b * c, `Add ${b} and ${c}; do not multiply them. ${why}`], [a + b + c, `${a} is already a factor. ${why}`], [r + 1, why], [r - 1, why]], `${r}. ${why}`);
}

// ---- 5-2: division true or false with the table ----
/** How to read (d × q) ÷ d in the table. */
const inTab = (d: number, q: number) => `In the row for ${d}, ${d * q} is under ${q}: ${V(d * q, d)} = ${q}.`;
/** "Use the table. True or false? 42 ÷ 6 = 8" */
function dtTab(rnd: Rnd, level: Level): Question {
  const d = int(rnd, 3, 9), q0 = int(rnd, 2, 6), j = int(rnd, 0, 4), q = q0 + j, s = d * q;
  return tfSay(rnd, level, (x) => `Use the table. True or false? ${V(s, d)} = ${x}`, V(s, d), q, [q + 1, q - 1, q + 2, d], inTab(d, q), { pic: tab([d], run(q0, 5)) });
}
/** "True or false? 56 ÷ 8 = 6, because 8 × 6 = 56." */
function dtWhy(rnd: Rnd, level: Level): Question {
  const d = int(rnd, 3, 9), q = other(rnd, 3, 10, [d]), s = d * q, why = `${E(d, q)} = ${s}, so ${V(s, d)} = ${q}.`;
  return tfSay(rnd, level, (x) => `True or false? ${V(s, d)} = ${x}, because ${E(d, x)} = ${s}.`, V(s, d), q, [q + 1, q - 1, q + 2, q - 2], why);
}
/** "Use the table. Which division fact is true?" */
function dtWhich(rnd: Rnd, level: Level): Question {
  const d = int(rnd, 3, 9), q0 = int(rnd, 2, 6), cols = run(q0, 4), [q, ...rest] = shuffled(rnd, cols), R = `${V(d * q, d)} = ${q}`;
  const w = rest.map((c): [string, string] => { const x = rnd() < 0.5 ? c + 1 : c - 1; return [`${V(d * c, d)} = ${x}`, `In the row for ${d}, ${d * c} is under ${c}, not ${x}. ${inTab(d, q)}`]; });
  return textQ(level, "Use the table. Which division fact is true?", R, w, `${R}. ${inTab(d, q)}`, { pic: tab([d], cols) });
}
/** "True or false? 36 ÷ 4 = 45 ÷ 5" */
function dtSides(rnd: Rnd, level: Level): Question {
  const [d1, d2] = shuffled(rnd, [3, 4, 5, 6, 7, 8, 9]), q = int(rnd, 3, 9), q2 = rnd() < 0.5 ? q : q + pick(rnd, [-1, 1]), l = V(d1 * q, d1), r = V(d2 * q2, d2);
  return tfBoth(level, l, q, r, q2, 2, `${l} = ${q} and ${r} = ${q2}.`);
}
/** "True or false? 24 ÷ 4 + 35 ÷ 5 = 13" */
function dtSum(rnd: Rnd, level: Level): Question {
  const [d1, d2] = shuffled(rnd, [3, 4, 5, 6, 7, 8, 9]), q1 = int(rnd, 3, 9), q2 = int(rnd, 3, 9), e = `${V(d1 * q1, d1)} + ${V(d2 * q2, d2)}`, v = q1 + q2;
  return tfSay(rnd, level, (x) => `True or false? ${e} = ${x}`, e, v, [v + 1, v - 1, v + 2, v - 2], `${V(d1 * q1, d1)} = ${q1} and ${V(d2 * q2, d2)} = ${q2}; ${q1} and ${q2} make ${v}.`);
}
/** "True or false? 72 ÷ 8 − 30 ÷ 6 = 4" */
function dtDiff(rnd: Rnd, level: Level): Question {
  const [d1, d2] = shuffled(rnd, [3, 4, 5, 6, 7, 8, 9]), [q1, q2] = re(() => { const x = int(rnd, 5, 10), y = int(rnd, 2, 8); return x > y + 1 ? [x, y] : undefined; }), e = `${V(d1 * q1, d1)} ${M} ${V(d2 * q2, d2)}`, v = q1 - q2;
  return tfSay(rnd, level, (x) => `True or false? ${e} = ${x}`, e, v, [v + 1, v - 1, v + 2, q1 + q2], `${V(d1 * q1, d1)} = ${q1} and ${V(d2 * q2, d2)} = ${q2}; ${q1} take away ${q2} is ${v}.`);
}

// ---- 5-2: select the missing factors and numbers ----
const and = (x: number, y: number) => `${x} and ${y}`;
/** "Which factors fill the blanks? ___ × ___ = 35" */
function sfPair(rnd: Rnd, level: Level): Question {
  const a = int(rnd, 2, 8), b = other(rnd, a + 1, 10), p = a * b, R = and(a, b), why = `${E(a, b)} = ${p}.`;
  const w = [[a, b + 1], [a + 1, b], [a - 1, b + 1], [a + 1, b + 1], [a, b - 1], [a - 1, b], [a + 1, b - 1]].filter(([x, y]) => x >= 2 && y <= 10 && x * y !== p).map(([x, y]): [string, string] => [and(x, y), `${E(x, y)} = ${x * y}, not ${p}. ${why}`]);
  return textQ(level, `Which factors fill the blanks? ___ ${X} ___ = ${p}`, R, firstDiff(R, w), `${R}. ${why}`);
}
/** "___ × 4 = 28 and 7 × ___ = 63. Which numbers fill the blanks, in order?" */
function sfTwo(rnd: Rnd, level: Level): Question {
  const [x, b1] = [int(rnd, 3, 9), int(rnd, 2, 9)], a2 = int(rnd, 2, 9), y = other(rnd, 3, 9, [x]), R = and(x, y), why = `${E(x, b1)} = ${x * b1} and ${E(a2, y)} = ${a2 * y}.`;
  const w: [string, string][] = [[and(y, x), `Keep the order: the first blank is in the first fact. ${why}`], [and(x, y + 1), `${E(a2, y + 1)} = ${a2 * (y + 1)}. ${why}`], [and(x - 1, y), `${E(x - 1, b1)} = ${(x - 1) * b1}. ${why}`], [and(x + 1, y), `${E(x + 1, b1)} = ${(x + 1) * b1}. ${why}`]];
  return textQ(level, `___ ${X} ${b1} = ${x * b1} and ${a2} ${X} ___ = ${a2 * y}. Which numbers fill the blanks, in order?`, R, firstDiff(R, w), `${R}. ${why}`);
}
/** Factor pairs of p with both factors from 2 to 10, the smaller first. */
const pairs = (p: number) => run(2, 9).filter((x) => p % x === 0 && p / x >= x && p / x <= 10).map((x) => [x, p / x]);
/** "___ × ___ = 36, and the two factors are 5 apart. Which are they?" */
function sfApart(rnd: Rnd, level: Level): Question {
  const [a, b] = re(() => { const a = int(rnd, 2, 8), b = int(rnd, a + 2, 10); return [a, b]; }), p = a * b, d = b - a, R = and(a, b), why = `${E(a, b)} = ${p}, and ${b} is ${d} more than ${a}.`;
  const w: [string, string][] = [[and(a - 1, b - 1), `${E(a - 1, b - 1)} = ${(a - 1) * (b - 1)}. ${why}`], [and(a + 1, b + 1), `${E(a + 1, b + 1)} = ${(a + 1) * (b + 1)}. ${why}`], ...pairs(p).filter(([x]) => x !== a).map(([x, y]): [string, string] => [and(x, y), `${x} and ${y} are ${y - x} apart, not ${d}. ${why}`]), [and(a, b + 1), `${E(a, b + 1)} = ${a * (b + 1)}. ${why}`], [and(a + 1, b), `${E(a + 1, b)} = ${(a + 1) * b}. ${why}`]];
  return textQ(level, `___ ${X} ___ = ${p}, and the two factors are ${d} apart. Which are they?`, R, firstDiff(R, w.filter(([o]) => !/^0 /.test(o))), `${R}. ${why}`);
}
/** "___ × ___ = 48, and the two factors add up to 14. Which are they?" */
function sfSum(rnd: Rnd, level: Level): Question {
  const [a, b] = re(() => { const a = int(rnd, 2, 7), b = int(rnd, a + 2, 10); return [a, b]; }), p = a * b, s = a + b, R = and(a, b), why = `${E(a, b)} = ${p}, and ${a} and ${b} add up to ${s}.`;
  const w: [string, string][] = [[and(a - 1, b + 1), `${E(a - 1, b + 1)} = ${(a - 1) * (b + 1)}. ${why}`], [and(a + 1, b - 1), `${E(a + 1, b - 1)} = ${(a + 1) * (b - 1)}. ${why}`], ...pairs(p).filter(([x]) => x !== a).map(([x, y]): [string, string] => [and(x, y), `${x} and ${y} add up to ${x + y}, not ${s}. ${why}`]), [and(a, b - 1), `${a} and ${b - 1} add up to ${s - 1}. ${why}`], [and(a + 1, b), `${a + 1} and ${b} add up to ${s + 1}. ${why}`]];
  return textQ(level, `___ ${X} ___ = ${p}, and the two factors add up to ${s}. Which are they?`, R, firstDiff(R, w.filter(([o]) => !/^1 /.test(o))), `${R}. ${why}`);
}
/** "___ × 6 = 48 and ___ × 8 = 48. Which numbers fill the blanks, in order?" */
function sfSwap(rnd: Rnd, level: Level): Question {
  const a = int(rnd, 3, 9), b = other(rnd, 4, 10, [a]), p = a * b, R = and(b, a), why = `${E(b, a)} = ${p} and ${E(a, b)} = ${p}: the blanks are ${b} and ${a}.`;
  return textQ(level, `___ ${X} ${a} = ${p} and ___ ${X} ${b} = ${p}. Which numbers fill the blanks, in order?`, R, firstDiff(R, [[and(a, b), `Keep the order: ${E(a, a)} = ${a * a}. ${why}`], [and(b, b), `${E(b, b)} = ${b * b}. ${why}`], [and(b + 1, a), `${E(b + 1, a)} = ${(b + 1) * a}. ${why}`], [and(b, a + 1), `${E(a + 1, b)} = ${(a + 1) * b}. ${why}`]]), `${R}. ${why}`);
}
/** "4 × ___ + 4 × ___ = 4 × 9. Which pair can fill the blanks?" */
function sfDist(rnd: Rnd, level: Level): Question {
  const a = int(rnd, 3, 9), n = int(rnd, 6, 10), x = int(rnd, 2, n - 2), R = and(x, n - x), why = `${a} groups of ${x} and ${a} groups of ${n - x} are ${a} groups of ${n}: ${x} and ${n - x} add up to ${n}.`;
  const w = [[x, n - x + 1], [x + 1, n - x + 1], [x - 1, n - x - 1], [x, n], [x + 2, n - x]].filter(([p, q]) => p >= 1 && q >= 1 && p + q !== n).map(([p, q]): [string, string] => [and(p, q), `${p} and ${q} add up to ${p + q}, not ${n}. ${why}`]);
  return textQ(level, `${a} ${X} ___ + ${a} ${X} ___ = ${E(a, n)}. Which pair can fill the blanks?`, R, firstDiff(R, w), `${R}. ${why}`);
}
/** "56 ÷ ___ = ___. Which numbers can fill the blanks?" */
function snPair(rnd: Rnd, level: Level): Question {
  const d = int(rnd, 3, 9), q = other(rnd, 3, 9, [d]), s = d * q, R = and(d, q), why = `${E(d, q)} = ${s}, so ${V(s, d)} = ${q}.`;
  const w = [[d, q + 1], [d + 1, q], [d - 1, q], [d, q - 1], [d + 1, q - 1]].filter(([x, y]) => x * y !== s).map(([x, y]): [string, string] => [and(x, y), `${V(s, x)} is not ${y}: ${E(x, y)} = ${x * y}. ${why}`]);
  return textQ(level, `${s} ${D} ___ = ___. Which numbers can fill the blanks?`, R, firstDiff(R, w), `${R}. ${why}`);
}
/** "___ ÷ 4 = 6 and 15 ÷ ___ = 3. Which numbers fill the blanks, in order?" */
function snTwo(rnd: Rnd, level: Level): Question {
  const d = int(rnd, 2, 5), q = int(rnd, 3, 9), d2 = int(rnd, 2, 5), q2 = other(rnd, 3, 9, [d2]), s = d * q, R = and(s, d2), why = `${E(d, q)} = ${s}, so ${V(s, d)} = ${q}; ${E(d2, q2)} = ${d2 * q2}, so ${V(d2 * q2, d2)} = ${q2}.`;
  return textQ(level, `___ ${D} ${d} = ${q} and ${d2 * q2} ${D} ___ = ${q2}. Which numbers fill the blanks, in order?`, R, firstDiff(R, [[and(d + q, d2), `Multiply ${d} by ${q}; do not add. ${why}`], [and(s, q2), `${V(d2 * q2, q2)} = ${d2}, not ${q2}. ${why}`], [and(s + d, d2), `${V(s + d, d)} = ${q + 1}. ${why}`], [and(s - d, d2), `${V(s - d, d)} = ${q - 1}. ${why}`]]), `${R}. ${why}`);
}
/** "Which numbers complete both facts, in order? 54 ÷ ___ = 9 and 54 ÷ ___ = 6" */
function snOrder(rnd: Rnd, level: Level): Question {
  const a = int(rnd, 3, 9), b = other(rnd, 3, 9, [a]), s = a * b, R = and(b, a), why = `${V(s, b)} = ${a} and ${V(s, a)} = ${b}: the fact family of ${a}, ${b} and ${s}.`;
  return textQ(level, `Which numbers complete both facts, in order? ${s} ${D} ___ = ${a} and ${s} ${D} ___ = ${b}`, R, firstDiff(R, [[and(a, b), `Keep the order: ${V(s, a)} = ${b}, not ${a}. ${why}`], [and(b, b), `${V(s, b)} = ${a}, so the second blank is not ${b}. ${why}`], [and(b + 1, a), `${E(b + 1, a)} = ${(b + 1) * a}. ${why}`], [and(b, a + 1), `${E(a + 1, b)} = ${(a + 1) * b}. ${why}`]]), `${R}. ${why}`);
}
/** "___ ÷ 8 = ___. The number divided is between 40 and 50. Which numbers fill the blanks?" */
function snRange(rnd: Rnd, level: Level): Question {
  const d = int(rnd, 4, 9), q = int(rnd, 3, 9), s = d * q, lo = s - int(rnd, 1, d - 1), hi = s + int(rnd, 1, d - 1), R = and(s, q), why = `${s} is the only number between ${lo} and ${hi} in the row for ${d}: ${V(s, d)} = ${q}.`;
  return textQ(level, `___ ${D} ${d} = ___. The number divided is between ${lo} and ${hi}. Which numbers fill the blanks?`, R, firstDiff(R, [[and(s, q + 1), `${V(s, d)} is ${q}, not ${q + 1}. ${why}`], [and(s - d, q - 1), `${s - d} is not between ${lo} and ${hi}. ${why}`], [and(s + d, q + 1), `${s + d} is not between ${lo} and ${hi}. ${why}`], [and(s + 1, q), `${V(s + 1, d)} is not ${q}. ${why}`]]), `${R}. ${why}`);
}
/** "___ ÷ ___ = 7, and the two numbers add up to 48. Which are they?" */
function snSum(rnd: Rnd, level: Level): Question {
  const d = int(rnd, 3, 9), q = other(rnd, 3, 9, [d]), s = d * q, t = s + d, R = and(s, d), why = `${V(s, d)} = ${q}, and ${s} and ${d} add up to ${t}.`;
  const w: [string, string][] = [[and(s - d, d + d), `${V(s - d, 2 * d)} is not ${q}. ${why}`], [and((d + 1) * q, d + 1), `${(d + 1) * q} and ${d + 1} add up to ${(d + 1) * (q + 1)}. ${why}`], [and((d - 1) * q, d - 1), `${(d - 1) * q} and ${d - 1} add up to ${(d - 1) * (q + 1)}. ${why}`], [and(t - q, q), `${V(t - q, q)} is not ${q}. ${why}`]];
  return textQ(level, `___ ${D} ___ = ${q}, and the two numbers add up to ${t}. Which are they?`, R, firstDiff(R, w.filter(([o]) => { const [x, y] = o.split(" and ").map(Number); return y > 0 && !(x === y * q && x + y === t); })), `${R}. ${why}`);
}
/** "63 ÷ ___ = 9 and ___ ÷ 8 = 7. Which numbers fill the blanks, in order?" */
function snHard(rnd: Rnd, level: Level): Question {
  const d1 = int(rnd, 6, 10), q1 = other(rnd, 3, 10, [d1]), d2 = int(rnd, 6, 10), q2 = int(rnd, 3, 10), s1 = d1 * q1, s2 = d2 * q2, R = and(d1, s2), why = `${V(s1, d1)} = ${q1} and ${V(s2, d2)} = ${q2}, because ${E(d1, q1)} = ${s1} and ${E(d2, q2)} = ${s2}.`;
  return textQ(level, `${s1} ${D} ___ = ${q1} and ___ ${D} ${d2} = ${q2}. Which numbers fill the blanks, in order?`, R, firstDiff(R, [[and(q1, s2), `${V(s1, q1)} = ${d1}, not ${q1}. ${why}`], [and(d1, d2 + q2), `Multiply ${d2} by ${q2}; do not add. ${why}`], [and(d1, s2 + d2), `${V(s2 + d2, d2)} = ${q2 + 1}. ${why}`], [and(d1 + 1, s2), `${E(d1 + 1, q1)} = ${(d1 + 1) * q1}. ${why}`]]), `${R}. ${why}`);
}

// ---- 5-3: strategies, true or false ----
/** "True or false? 7 × 8 = 54" */
const tsFact = (A: number[], B: number[]): Gen => (rnd, level) => {
  const a = pick(rnd, A), b = pick(rnd, B.filter((x) => x !== a)), s = a * b, e = E(a, b);
  return tfSay(rnd, level, (x) => `True or false? ${e} = ${x}`, e, s, [s + a, s - a, s + b, s - b, s + 1, s - 2], `${e} = ${s}: ${a} groups of ${b}.`);
};
/** "True or false? 7 × 8 = 7 × 5 + 7 × 3" (5 and the rest) */
function tsFive(rnd: Rnd, level: Level): Question {
  const a = int(rnd, 3, 9), b = int(rnd, 6, 9), s = a * b, ok = rnd() < 0.5, slip = rnd() < 0.5, r = ok ? `${E(a, 5)} + ${E(a, b - 5)}` : slip ? `${E(a, 5)} + ${b - 5}` : `${E(a, 5)} + ${E(a, b - 4)}`, v = ok ? s : slip ? 5 * a + b - 5 : a * (b + 1);
  return tfBoth(level, E(a, b), s, r, v, a, `${b} is 5 and ${b - 5}: ${E(a, 5)} = ${5 * a} and ${E(a, b - 5)} = ${a * (b - 5)}; together ${s}.`);
}
/** "True or false? 8 × 7 = 4 × 7 + 4 × 7" (doubles) */
function tsDouble(rnd: Rnd, level: Level): Question {
  const h = pick(rnd, [2, 3, 4]), f = 2 * h, b = other(rnd, 3, 9, [h, f]), s = f * b, ok = rnd() < 0.5, slip = rnd() < 0.5, r = ok ? `${E(h, b)} + ${E(h, b)}` : slip ? `${E(h, b)} + ${h}` : `${E(h, b)} + ${b}`, v = ok ? s : slip ? h * b + h : h * b + b;
  return tfBoth(level, E(f, b), s, r, v, b, `${f} × ${b} is double ${h} × ${b}: ${h * b} and ${h * b} make ${s}.`);
}
/** "True or false? 9 × 6 = 10 × 6 − 6" (10 take away one group) */
function tsNine(rnd: Rnd, level: Level): Question {
  const b = int(rnd, 3, 8), s = 9 * b, ok = rnd() < 0.5, slip = rnd() < 0.5, r = ok ? `${E(10, b)} ${M} ${b}` : slip ? `${E(10, b)} ${M} 9` : `${E(10, b)} ${M} 1`, v = ok ? s : slip ? 10 * b - 9 : 10 * b - 1;
  return tfBoth(level, E(9, b), s, r, v, b, `9 groups of ${b} are 10 groups take away one group: ${10 * b} take away ${b} is ${s}.`);
}
/** "True or false? 7 × 6 = 7 × 5 + 7" (one more group) */
function tsOne(rnd: Rnd, level: Level): Question {
  const a = int(rnd, 6, 9), b = other(rnd, 4, 9, [a]), s = a * b, ok = rnd() < 0.5, r = `${E(a, b - 1)} + ${ok ? a : b}`, v = ok ? s : a * (b - 1) + b;
  return tfBoth(level, E(a, b), s, r, v, a, `${a} × ${b} is ${a} × ${b - 1} and one more ${a}: ${a * (b - 1)} and ${a} make ${s}.`);
}

// ---- 5-3: 11 by numbers up to 12 ----
const why11 = (n: number) => `11 × ${n} is 10 × ${n} and one more ${n}: ${10 * n} and ${n} make ${11 * n}.`;
/** "Multiply: 11 × 4 = ___" */
function eMul(rnd: Rnd, level: Level): Question {
  const n = int(rnd, 2, 9), s = 11 * n, e = rnd() < 0.5 ? E(11, n) : E(n, 11);
  return nq(level, `Multiply: ${e} = ___`, s, [[10 * n, `That is 10 × ${n}. ${why11(n)}`], [s + 11, `That is 11 × ${n + 1}. ${why11(n)}`], [s - 11, `That is 11 × ${n - 1}. ${why11(n)}`], [11 + n, `Multiply; do not add. ${why11(n)}`]], `${s}. ${why11(n)}`);
}
/** "Use 10 × 7 = 70 to find 11 × 7." */
function eTen(rnd: Rnd, level: Level): Question {
  const n = int(rnd, 3, 9), s = 11 * n;
  return nq(level, `${E(10, n)} = ${10 * n}. Use it to find ${E(11, n)}. What is ${E(11, n)}?`, s, [[10 * n + 1, `Add one more ${n}, not 1. ${why11(n)}`], [10 * n + 10, `Add one more ${n}, not 10. ${why11(n)}`], [10 * n + 11, `Add one more ${n}, not 11. ${why11(n)}`], [12 * n, `That is 12 × ${n}. ${why11(n)}`]], `${s}. ${why11(n)}`);
}
/** "What is 11 × 12?" */
function eBig(rnd: Rnd, level: Level): Question {
  const n = int(rnd, 10, 12), s = 11 * n, e = rnd() < 0.5 ? E(11, n) : E(n, 11);
  return nq(level, `What is ${e}?`, s, [[10 * n, `That is 10 × ${n}. ${why11(n)}`], [10 * n + 11, `Add one more ${n}, not 11. ${why11(n)}`], [s - 11, `That is 11 × ${n - 1}. ${why11(n)}`], [s + 11, `That is 11 × ${n + 1}. ${why11(n)}`]], `${s}. ${why11(n)}`);
}
/** "Find the missing number: 11 × ___ = 99" */
function eMiss(rnd: Rnd, level: Level): Question {
  const n = int(rnd, 4, 12), s = 11 * n, left = rnd() < 0.5, why = `${E(11, n)} = ${s}.`;
  return nq(level, `Find the missing number: ${left ? `___ ${X} 11` : `11 ${X} ___`} = ${s}`, n, [[11, `11 is the factor you know. ${why}`], [n + 1, `11 × ${n + 1} = ${s + 11}. ${why}`], [n - 1, `11 × ${n - 1} = ${s - 11}. ${why}`], [s - 11, `Divide ${s} by 11; do not take 11 away. ${why}`]], `${n}. ${why}`);
}
/** "How much greater is 11 × 12 than 11 × 9?" */
function eMore(rnd: Rnd, level: Level): Question {
  const a = int(rnd, 9, 12), b = int(rnd, 3, a - 2), r = 11 * (a - b), why = `${a} groups of 11 are ${a - b} groups more than ${b} groups: ${E(a - b, 11)} = ${r}.`;
  return nq(level, `How much greater is ${E(11, a)} than ${E(11, b)}?`, r, [[a - b, `That counts the groups; each group is 11. ${why}`], [r + 11, `That is ${a - b + 1} groups. ${why}`], [r - 11, `That is ${a - b - 1} groups. ${why}`], [11 * a, `Take away ${E(11, b)} too. ${why}`]], `${r}. ${why}`);
}
/** "Each of 8 teams has 11 players. Then 5 more players come. How many players are there now?" */
function eTeams(rnd: Rnd, level: Level): Question {
  const n = int(rnd, 6, 12), m = int(rnd, 2, 9), s = 11 * n + m, why = `${E(n, 11)} = ${11 * n} players, and ${m} more make ${s}.`;
  return nq(level, `Each of ${n} teams has 11 players. Then ${m} more players come. How many players are there now?`, s, [[11 * n, `Add the ${m} more players too. ${why}`], [11 * (n + 1), `${m} players are not a whole team. ${why}`], [11 + n + m, `Multiply the teams by 11. ${why}`], [10 * n + m, `Each team has 11, not 10. ${why}`]], `${s}. ${why}`);
}

// ---- 5-3: teen numbers with grids ----
const whyG = (a: number, t: number) => `Split ${t} into 10 and ${t - 10}: ${E(a, 10)} = ${10 * a} and ${E(a, t - 10)} = ${a * (t - 10)}; ${10 * a} and ${a * (t - 10)} make ${a * t}.`;
const gCands = (a: number, t: number): [number, string][] => [[10 * a + t - 10, `Multiply the ${t - 10} ones by ${a} too. ${whyG(a, t)}`], [a * (t - 10), `That is only the small part. ${whyG(a, t)}`], [a * t + 10, whyG(a, t)], [a * t - 10, whyG(a, t)], [10 * a, `Add the small part too. ${whyG(a, t)}`]];
/** "The grid shows 4 × 13 split into 4 × 10 and 4 × 3. What is 4 × 13?" (the parts' products shown) */
function gShown(rnd: Rnd, level: Level): Question {
  const a = int(rnd, 2, 5), t = int(rnd, 13, 15);
  return nq(level, `The grid shows ${E(a, t)} split into ${E(a, 10)} and ${E(a, t - 10)}. What is ${E(a, t)}?`, a * t, gCands(a, t), `${a * t}. ${whyG(a, t)}`, { pic: grid(a, t, [10 * a, a * (t - 10)]) });
}
/** "The grid shows 7 × 13. What is the product of its small part?" */
function gSmall(rnd: Rnd, level: Level): Question {
  const a = int(rnd, 3, 6), t = int(rnd, 13, 16), o = t - 10, why = `The small part has ${a} rows of ${o}: ${E(a, o)} = ${a * o}.`;
  return nq(level, `The grid shows ${E(a, t)}. What is the product of its small part?`, a * o, [[a + o, `Multiply ${a} by ${o}; do not add. ${why}`], [10 * a, `That is the big part. ${why}`], [a * t, `That is the whole grid. ${why}`], [a * o + a, `That is ${a} rows of ${o + 1}. ${why}`]], `${a * o}. ${why}`, { pic: grid(a, t, [10 * a, "?"]) });
}
/** "Use the grid to find 8 × 16." */
function gFind(rnd: Rnd, level: Level): Question {
  const a = int(rnd, 6, 9), t = int(rnd, 13, 19);
  return nq(level, `Use the grid to find ${E(a, t)}.`, a * t, gCands(a, t), `${a * t}. ${whyG(a, t)}`, { pic: grid(a, t, [null, null]) });
}
/** "Which shows how to split 9 × 17 in a grid?" */
function gSplit(rnd: Rnd, level: Level): Question {
  const a = int(rnd, 4, 9), t = int(rnd, 13, 19), o = t - 10, R = `${E(a, 10)} + ${E(a, o)}`;
  return textQ(level, `Which shows how to split ${E(a, t)} in a grid?`, R, [[`${E(a, 10)} + ${o}`, `Multiply the ${o} ones by ${a} too. ${whyG(a, t)}`], [`${E(a, 1)} + ${E(a, o)}`, `The 1 of ${t} is 1 ten: 10. ${whyG(a, t)}`], [`${E(a, o)} + 10`, `Multiply the ten by ${a} too. ${whyG(a, t)}`]], `${R}. ${whyG(a, t)}`);
}
/** "A box holds 15 crayons. How many crayons are in 7 boxes?" */
function gStory(rnd: Rnd, level: Level): Question {
  const a = int(rnd, 6, 9), t = int(rnd, 13, 19);
  return nq(level, `A box holds ${t} crayons. How many crayons are in ${a} boxes? Use the grid.`, a * t, gCands(a, t), `${a * t}. ${whyG(a, t)}`, { pic: grid(a, t, [null, null]) });
}
/** "A grid has 6 rows and 84 squares. It is split into 10 columns and some more columns. How many more columns are there?" */
function gCols(rnd: Rnd, level: Level): Question {
  const a = int(rnd, 4, 9), t = int(rnd, 13, 19), o = t - 10, s = a * t, why = `${E(a, 10)} = ${10 * a} squares are in the 10 columns; ${s} take away ${10 * a} leaves ${a * o}, and ${V(a * o, a)} = ${o} more columns.`;
  return nq(level, `A grid has ${a} rows and ${s} squares. It is split into 10 columns and some more columns. How many more columns are there?`, o, [[t, `${t} is all the columns. ${why}`], [a * o, `${a * o} is the squares in the small part. ${why}`], [o + 1, why], [o - 1, why]], `${o}. ${why}`);
}

// ---- 5-4: strip models ----
/** "Lea has 4 bags with 6 apples in each. How many apples does Lea have? Use the strip model." */
function smBags(rnd: Rnd, level: Level): Question {
  const w = who(rnd), k = int(rnd, 3, 5), n = other(rnd, 3, 9, [k]), s = k * n, why = `${k} parts of ${n}: ${E(k, n)} = ${s}.`;
  return nq(level, `${w} has ${k} bags with ${n} apples in each. How many apples does ${w} have? Use the strip model.`, s, [[k + n, `Multiply; do not add. ${why}`], [s - n, `That is ${k - 1} bags. ${why}`], [s + n, `That is ${k + 1} bags. ${why}`], [n, `${n} is one bag. ${why}`]], `${s}. ${why}`, { pic: strip(k, n, "?") });
}
/** "Which equation matches the strip model?" (multiplication or division) */
const sEq = (div: boolean): Gen => (rnd, level) => {
  const k = int(rnd, 3, 6), n = other(rnd, 3, 9, [k]), s = k * n;
  if (!div) {
    const R = `${E(k, n)} = ?`, why = `${k} equal parts of ${n}, the whole unknown: ${R}.`;
    return textQ(level, "Which equation matches the strip model?", R, [[`${k} + ${n} = ?`, `The parts are equal: multiply. ${why}`], [`${E(k, k)} = ?`, `Each part is ${n}. ${why}`], [`${V(n, k)} = ?`, `The whole is unknown: multiply. ${why}`]], `${R}. ${why}`, { pic: strip(k, n, "?") });
  }
  const R = `${V(s, k)} = ?`, why = `The whole ${s} in ${k} equal parts, each part unknown: ${R}.`;
  return textQ(level, "Which equation matches the strip model?", R, [[`${E(s, k)} = ?`, `The whole is known: divide it. ${why}`], [`${s} ${M} ${k} = ?`, `Share the whole; do not take ${k} away. ${why}`], [`${V(k, s)} = ?`, `Start with the whole, ${s}. ${why}`]], `${R}. ${why}`, { pic: strip(k, "?", s) });
};
/** "A bus has 8 rows with 5 seats in each row. How many seats are on the bus?" */
function smBus(rnd: Rnd, level: Level): Question {
  const k = int(rnd, 6, 9), n = other(rnd, 3, 8, [k]), s = k * n, why = `${k} parts of ${n}: ${E(k, n)} = ${s}.`;
  return nq(level, `A bus has ${k} rows with ${n} seats in each row. How many seats are on the bus?`, s, [[k + n, `Multiply; do not add. ${why}`], [s - n, `That is ${k - 1} rows. ${why}`], [s + n, `That is ${k + 1} rows. ${why}`], [s - k, why]], `${s}. ${why}`, { pic: strip(k, n, "?") });
}
/** "Kai buys 6 packs of 8 pens and gives away 5 pens. How many pens are left?" */
function smLeft(rnd: Rnd, level: Level): Question {
  const w = who(rnd), k = int(rnd, 4, 8), n = other(rnd, 4, 9, [k]), g = int(rnd, 2, n - 1), s = k * n - g, why = `${E(k, n)} = ${k * n} pens; ${k * n} take away ${g} is ${s}.`;
  return nq(level, `${w} buys ${k} packs of ${n} pens and gives away ${g} pens. How many pens are left?`, s, [[k * n, `Take away the ${g} pens too. ${why}`], [k * n + g, `The pens are given away: take them away. ${why}`], [(k - 1) * n, `${g} pens are not a whole pack. ${why}`], [k + n - g, `Multiply first. ${why}`]], `${s}. ${why}`, { pic: strip(k, n, "?") });
}
/** "Ana reads 8 pages each day for 7 days, then 5 more pages. How many pages does Ana read?" */
function smMore(rnd: Rnd, level: Level): Question {
  const w = who(rnd), k = int(rnd, 6, 9), n = other(rnd, 6, 10, [k]), m = int(rnd, 3, 9), s = k * n + m, why = `${E(k, n)} = ${k * n} pages, and ${m} more make ${s}.`;
  return nq(level, `${w} reads ${n} pages each day for ${k} days, then ${m} more pages. How many pages does ${w} read?`, s, [[k * n, `Add the ${m} more pages too. ${why}`], [(k + 1) * n, `${m} pages are not one more day. ${why}`], [k + n + m, `Multiply first. ${why}`], [s + n, why]], `${s}. ${why}`, { pic: strip(k, n, "?") });
}
/** "Tickets cost 9 dollars each. Sam buys 7 tickets and pays with a 100-dollar bill. How much change does Sam get?" */
function smChange(rnd: Rnd, level: Level): Question {
  const w = who(rnd), [k, n] = re(() => { const k = int(rnd, 4, 9), n = int(rnd, 6, 10); return k !== n && k * n >= 40 && k * n <= 95 ? [k, n] : undefined; }), c = 100 - k * n, why = `${E(k, n)} = ${k * n} dollars; 100 take away ${k * n} is ${c}.`;
  return nq(level, `Tickets cost ${n} dollars each. ${w} buys ${k} tickets and pays with a 100-dollar bill. How much change does ${w} get?`, c, [[k * n, `${k * n} dollars is the cost. ${why}`], [c + n, `That is the change for ${k - 1} tickets. ${why}`], [c - n, `That is the change for ${k + 1} tickets. ${why}`], [100 - k - n, `Multiply first. ${why}`]], `${c}. ${why}`, { pic: strip(k, n, "?") });
}
/** "45 stickers are shared equally by 5 friends. How many stickers does each friend get? Use the strip model." */
function sdShare(rnd: Rnd, level: Level): Question {
  const k = int(rnd, 3, 5), q = other(rnd, 3, 9, [k]), s = k * q, why = `${s} in ${k} equal parts: ${V(s, k)} = ${q}, because ${E(k, q)} = ${s}.`;
  return nq(level, `${s} stickers are shared equally by ${k} friends. How many stickers does each friend get? Use the strip model.`, q, [[k, `${k} is the number of friends. ${why}`], [s - k, `Share; do not take ${k} away. ${why}`], [q + 1, `${k} parts of ${q + 1} make ${k * (q + 1)}. ${why}`], [q - 1, `${k} parts of ${q - 1} make ${k * (q - 1)}. ${why}`]], `${q}. ${why}`, { pic: strip(k, "?", s) });
}
/** "A ribbon 56 inches long is cut into 8 equal pieces. How long is each piece?" */
function sdRibbon(rnd: Rnd, level: Level): Question {
  const k = int(rnd, 6, 9), q = other(rnd, 3, 10, [k]), s = k * q, why = `${s} in ${k} equal parts: ${V(s, k)} = ${q}, because ${E(k, q)} = ${s}.`;
  return nq(level, `A ribbon ${s} inches long is cut into ${k} equal pieces. How many inches long is each piece?`, q, [[k, `${k} is the number of pieces. ${why}`], [s - k, `Divide; do not take ${k} away. ${why}`], [q + 1, `${k} pieces of ${q + 1} are ${k * (q + 1)} inches. ${why}`], [q - 1, `${k} pieces of ${q - 1} are ${k * (q - 1)} inches. ${why}`]], `${q}. ${why}`, { pic: strip(k, "?", s) });
}
/** "A board 48 inches long is cut into pieces 6 inches long. How many pieces are there?" */
function sdBoard(rnd: Rnd, level: Level): Question {
  const n = int(rnd, 3, 9), q = other(rnd, 4, 10, [n]), s = n * q, why = `How many parts of ${n} make ${s}? ${E(q, n)} = ${s}, so ${V(s, n)} = ${q} pieces.`;
  return nq(level, `A board ${s} inches long is cut into pieces ${n} inches long. How many pieces are there?`, q, [[n, `${n} is the length of each piece. ${why}`], [s - n, `Divide; do not take ${n} away. ${why}`], [q + 1, `${q + 1} pieces are ${(q + 1) * n} inches. ${why}`], [q - 1, `${q - 1} pieces are ${(q - 1) * n} inches. ${why}`]], `${q}. ${why}`);
}
/** "56 pens are packed equally in 8 boxes. How many pens are in 3 of the boxes?" */
function sdSome(rnd: Rnd, level: Level): Question {
  const k = int(rnd, 4, 9), q = other(rnd, 3, 10, [k]), j = int(rnd, 2, k - 1), s = k * q, r = j * q, why = `${V(s, k)} = ${q} pens in each box; ${E(j, q)} = ${r}.`;
  return nq(level, `${s} pens are packed equally in ${k} boxes. How many pens are in ${j} of the boxes?`, r, [[q, `That is one box. ${why}`], [s - j, `Find one box first. ${why}`], [r + q, `That is ${j + 1} boxes. ${why}`], [r - q, `That is ${j - 1} boxes. ${why}`]], `${r}. ${why}`, { pic: strip(k, "?", s) });
}
/** "6 friends share the cost of a 54-dollar gift equally. Mei has 4 dollars. How much more does Mei need?" */
function sdGift(rnd: Rnd, level: Level): Question {
  const w = who(rnd), k = int(rnd, 3, 9), q = other(rnd, 5, 10, [k]), h = int(rnd, 1, q - 2), s = k * q, r = q - h, why = `${V(s, k)} = ${q} dollars for each friend; ${q} take away ${h} is ${r}.`;
  return nq(level, `${k} friends share the cost of a ${s}-dollar gift equally. ${w} has ${h} dollars. How many more dollars does ${w} need?`, r, [[q, `${q} dollars is each share; ${w} has ${h} already. ${why}`], [s - h, `Find one share first. ${why}`], [q + h, `Take away what ${w} has. ${why}`], [r + 1, why]], `${r}. ${why}`, { pic: strip(k, "?", s) });
}

// ---- 5-4: stories with factors up to 10 ----
const std = (s: number, k: number, n: number, what: string, why: string): [number, string][] => [[k + n, `Multiply; do not add. ${why}`], [s - n, `That is ${k - 1} ${what}. ${why}`], [s + n, `That is ${k + 1} ${what}. ${why}`], [s - k, why]];
/** "There are 4 vans. Each van carries 6 children. How many children are in the vans?" */
function wpVans(rnd: Rnd, level: Level): Question {
  const k = int(rnd, 3, 6), n = other(rnd, 3, 7, [k]), s = k * n, why = `${k} vans of ${n}: ${E(k, n)} = ${s}.`;
  return nq(level, `There are ${k} vans. Each van carries ${n} children. How many children are in the vans?`, s, std(s, k, n, "vans", why), `${s}. ${why}`);
}
/** "A garden has 5 rows of 7 plants. How many plants are in the garden?" */
function wpGarden(rnd: Rnd, level: Level): Question {
  const r = int(rnd, 3, 7), c = other(rnd, 3, 7, [r]), s = r * c, why = `${r} rows of ${c}: ${E(r, c)} = ${s}.`;
  return nq(level, `A garden has ${r} rows of ${c} plants. How many plants are in the garden?`, s, std(s, r, c, "rows", why), `${s}. ${why}`);
}
/** "Kai buys 7 books. Each book costs 8 dollars. How many dollars does Kai pay?" */
function wpBooks(rnd: Rnd, level: Level): Question {
  const w = who(rnd), k = int(rnd, 6, 10), n = other(rnd, 6, 10, [k]), s = k * n, why = `${k} books at ${n} dollars: ${E(k, n)} = ${s}.`;
  return nq(level, `${w} buys ${k} books. Each book costs ${n} dollars. How many dollars does ${w} pay?`, s, std(s, k, n, "books", why), `${s}. ${why}`);
}
/** "Ana has 8 packs of 6 cards. Sam has 5 packs of 6 cards. How many more cards does Ana have?" */
function wpMore(rnd: Rnd, level: Level): Question {
  const [p, q] = two(rnd), n = int(rnd, 3, 9), k1 = int(rnd, 5, 10), k2 = int(rnd, 2, k1 - 2), r = (k1 - k2) * n, why = `${p} has ${k1 - k2} packs more: ${E(k1 - k2, n)} = ${r}.`;
  return nq(level, `${p} has ${k1} packs of ${n} cards. ${q} has ${k2} packs of ${n} cards. How many more cards does ${p} have?`, r, [[k1 - k2, `That counts the packs; each pack has ${n}. ${why}`], [k1 * n, `Take away ${q}'s cards too. ${why}`], [r + n, `That is ${k1 - k2 + 1} packs. ${why}`], [r - n, `That is ${k1 - k2 - 1} packs. ${why}`]], `${r}. ${why}`);
}
/** "Mei has 9 boxes of 6 cookies and gives away 4 boxes. How many cookies are left?" */
function wpLeft(rnd: Rnd, level: Level): Question {
  const w = who(rnd), k = int(rnd, 6, 10), n = other(rnd, 4, 10, [k]), g = int(rnd, 2, k - 2), r = (k - g) * n, why = `${k - g} boxes are left: ${E(k - g, n)} = ${r}.`;
  return nq(level, `${w} has ${k} boxes of ${n} cookies and gives away ${g} boxes. How many cookies are left?`, r, [[k * n - g, `${g} boxes are given away, not ${g} cookies. ${why}`], [g * n, `That is the cookies given away. ${why}`], [k * n, `Take away the boxes given away. ${why}`], [r + n, `That is ${k - g + 1} boxes. ${why}`]], `${r}. ${why}`);
}
/** "A room has 6 tables with 4 chairs each and 3 tables with 6 chairs each. How many chairs are there?" */
function wpTwo(rnd: Rnd, level: Level): Question {
  const [k1, n1, k2, n2] = re(() => { const a = int(rnd, 3, 9), b = int(rnd, 3, 8), c = int(rnd, 2, 7), d = int(rnd, 3, 10); return b !== d && a !== b && c !== d ? [a, b, c, d] : undefined; }), s = k1 * n1 + k2 * n2, why = `${E(k1, n1)} = ${k1 * n1} and ${E(k2, n2)} = ${k2 * n2}; ${k1 * n1} and ${k2 * n2} make ${s}.`;
  return nq(level, `A room has ${k1} tables with ${n1} chairs each and ${k2} tables with ${n2} chairs each. How many chairs are there?`, s, [[k1 * n1, `Add the other tables' chairs too. ${why}`], [k2 * n2, `Add the other tables' chairs too. ${why}`], [(k1 + k2) * n1, `The tables do not all have ${n1} chairs. ${why}`], [s + 10, why]], `${s}. ${why}`, {}, 200);
}

// ---- 5-5: equal groups, division stories ----
/** "48 stars go equally on the 6 trays. How many stars go on each tray?" (empty trays) */
function egTrays(rnd: Rnd, level: Level): Question {
  const t = TS(rnd), k = int(rnd, 3, 6), q = other(rnd, 4, 9, [k]), s = k * q, why = `${s} in ${k} equal groups: ${V(s, k)} = ${q}, because ${E(k, q)} = ${s}.`;
  return nq(level, `${s} ${P(t)} go equally on the ${k} trays. How many ${P(t)} go on each tray?`, q, [[k, `${k} is the number of trays. ${why}`], [s - k, `Share; do not take ${k} away. ${why}`], [q + 1, `${k} trays of ${q + 1} hold ${k * (q + 1)}. ${why}`], [q - 1, `${k} trays of ${q - 1} hold ${k * (q - 1)}. ${why}`]], `${q}. ${why}`, { pic: gp(t, k, 0) });
}
/** "Tao packs 42 hearts into bags of 7. How many bags does Tao fill?" */
function egBags(rnd: Rnd, level: Level): Question {
  const w = who(rnd), t = TS(rnd), n = int(rnd, 3, 9), q = other(rnd, 3, 9, [n]), s = n * q, why = `Groups of ${n}: ${E(q, n)} = ${s}, so ${V(s, n)} = ${q} bags.`;
  return nq(level, `${w} packs ${s} ${P(t)} into bags of ${n}. How many bags does ${w} fill?`, q, [[n, `${n} is the number in each bag. ${why}`], [s - n, `Divide; do not take ${n} away. ${why}`], [q + 1, `${q + 1} bags hold ${(q + 1) * n}. ${why}`], [q - 1, `${q - 1} bags hold ${(q - 1) * n}. ${why}`]], `${q}. ${why}`);
}
/** "36 coins are shared equally on 4 plates. Which equation shows the story?" */
function egEq(rnd: Rnd, level: Level): Question {
  const t = TS(rnd), k = int(rnd, 3, 9), q = other(rnd, 3, 9, [k]), s = k * q, R = `${V(s, k)} = ?`, why = `A total shared in ${k} equal groups: divide. ${R}, and ? is ${q}.`;
  return textQ(level, `${s} ${P(t)} are shared equally on ${k} plates. Which equation shows the story?`, R, [[`${E(s, k)} = ?`, `The total is shared: divide. ${why}`], [`${s} ${M} ${k} = ?`, `Share; do not take ${k} away. ${why}`], [`${s} + ${k} = ?`, `Share; do not add. ${why}`]], `${R}. ${why}`);
}
/** "Which story can be solved with 42 ÷ 6?" */
function egStory(rnd: Rnd, level: Level): Question {
  const d = int(rnd, 3, 9), q = other(rnd, 3, 9, [d]), s = d * q, R = `${s} pens are shared equally in ${d} cups. How many pens are in each cup?`, why = `${V(s, d)} shares ${s} into ${d} equal groups: ${q} pens in each cup.`;
  return textQ(level, `Which story can be solved with ${V(s, d)}?`, R, [[`${d} cups have ${s} pens in each cup. How many pens are there in all?`, `That story multiplies ${d} by ${s}. ${why}`], [`${s} pens are in a cup and ${d} pens are taken out. How many pens are left?`, `That story takes away. ${why}`], [`${s} pens are in a cup and ${d} more pens are put in. How many pens are there?`, `That story adds. ${why}`]], `${R} ${why}`);
}
/** "Sam has 20 red beads and 28 blue beads and makes 6 necklaces with the same number of beads on each, using all the beads. How many beads are on each necklace?" */
function egBeads(rnd: Rnd, level: Level): Question {
  const w = who(rnd), k = int(rnd, 3, 9), q = other(rnd, 4, 10, [k]), s = k * q, a = int(rnd, 5, s - 5), b = s - a, why = `${a} and ${b} make ${s} beads; ${V(s, k)} = ${q}.`;
  return nq(level, `${w} has ${a} red beads and ${b} blue beads. ${w} makes ${k} necklaces with the same number of beads on each, using all the beads. How many beads are on each necklace?`, q, [[s, `Share the ${s} beads on ${k} necklaces. ${why}`], [k, `${k} is the number of necklaces. ${why}`], [q + 1, `${k} necklaces of ${q + 1} use ${k * (q + 1)}. ${why}`], [q - 1, `${k} necklaces of ${q - 1} use ${k * (q - 1)}. ${why}`]], `${q}. ${why}`);
}
/** "48 children play in teams of 6. Each team gets 3 balls. How many balls are needed?" */
function egBalls(rnd: Rnd, level: Level): Question {
  const n = int(rnd, 3, 9), k = other(rnd, 3, 9, [n]), m = int(rnd, 2, 5), s = n * k, r = k * m, why = `${V(s, n)} = ${k} teams; ${E(k, m)} = ${r} balls.`;
  return nq(level, `${s} children play in teams of ${n}. Each team gets ${m} balls. How many balls are needed?`, r, [[k, `${k} is the number of teams. ${why}`], [n * m, `There are ${k} teams, not ${n}. ${why}`], [r + m, `That is ${k + 1} teams. ${why}`], [r - m, `That is ${k - 1} teams. ${why}`]], `${r}. ${why}`);
}

// ---- 5-6: structure, true or false ----
/** "True or false? 6 × 8 = 8 × 6" (or 8 × 5) */
function ssOrder(rnd: Rnd, level: Level): Question {
  const a = int(rnd, 3, 10), b = other(rnd, 3, 10, [a]), ok = rnd() < 0.5, c = ok ? a : other(rnd, a - 1, a + 1, [a]), why = `Turning the factors keeps the product: ${E(b, a)} = ${E(a, b)} = ${a * b}.${c === a ? "" : ` ${E(b, c)} = ${b * c}.`}`;
  return tfBoth(level, E(a, b), a * b, E(b, c), b * c, b, why);
}
/** "True or false? 4 × 6 = 3 × 8" (equal products) */
function ssEqual(rnd: Rnd, level: Level): Question {
  const [[a, b], [c, d]] = shuffled(rnd, pick(rnd, [[[2, 6], [3, 4]], [[2, 9], [3, 6]], [[3, 8], [4, 6]], [[2, 10], [4, 5]], [[3, 10], [5, 6]], [[4, 10], [5, 8]], [[2, 8], [4, 4]], [[4, 9], [6, 6]], [[3, 6], [2, 9]]])), ok = rnd() < 0.5, d2 = ok ? d : d + 1;
  return tfBoth(level, E(a, b), a * b, E(c, d2), c * d2, c, `${E(a, b)} = ${a * b} and ${E(c, d2)} = ${c * d2}.`);
}
/** "True or false? 2 × 3 × 7 = 6 × 7" (grouping) */
function ssGroup(rnd: Rnd, level: Level): Question {
  const a = int(rnd, 2, 3), b = int(rnd, 3, 5), c = int(rnd, 3, 9), ok = rnd() < 0.5, f = ok ? a * b : a + b, why = `Group ${a} × ${b} first: ${a * b}, and ${E(a * b, c)} = ${a * b * c}.`;
  return tfBoth(level, `${a} ${X} ${b} ${X} ${c}`, a * b * c, E(f, c), f * c, c, why);
}
/** "True or false? 4 × 9 = 4 × 5 + 4 × 4" (breaking apart) or "... + 4" */
function ssBreak(rnd: Rnd, level: Level): Question {
  const a = int(rnd, 3, 9), [b, c] = re(() => { const b = int(rnd, 2, 7), c = int(rnd, 2, 6); return b + c <= 10 && b !== c ? [b, c] : undefined; }), n = b + c, ok = rnd() < 0.5, r = ok ? `${E(a, b)} + ${E(a, c)}` : `${E(a, b)} + ${c}`, v = ok ? a * n : a * b + c;
  return tfBoth(level, E(a, n), a * n, r, v, a, `${n} is ${b} and ${c}: ${E(a, b)} = ${a * b} and ${E(a, c)} = ${a * c}; together ${a * n}.`);
}
/** "True or false? 8 × 9 − 8 × 4 = 8 × 5" (taking apart) */
function ssTake(rnd: Rnd, level: Level): Question {
  const a = int(rnd, 3, 9), b = int(rnd, 6, 10), c = int(rnd, 2, b - 3), ok = rnd() < 0.5, f = ok ? b - c : b - c + 1, l = `${E(a, b)} ${M} ${E(a, c)}`;
  return tfBoth(level, l, a * (b - c), E(a, f), a * f, a, `${a} groups of ${b} take away ${a} groups of ${c} leaves ${a} groups of ${b - c}: ${a * b} take away ${a * c} is ${a * (b - c)}.`);
}
/** "True or false? 6 × 4 = 3 × 8" (half one factor, double the other) */
function ssHalf(rnd: Rnd, level: Level): Question {
  const x = pick(rnd, [4, 6, 8, 10]), y = int(rnd, 3, 5), ok = rnd() < 0.5, g = ok ? 2 * y : y + 2, why = `Half of ${x} is ${x / 2} and double ${y} is ${2 * y}: ${E(x / 2, 2 * y)} = ${E(x, y)} = ${x * y}.`;
  return tfBoth(level, E(x, y), x * y, E(x / 2, g), (x / 2) * g, x / 2, why);
}

// ---- 5-6: inequalities ----
/** "Which comparison is true? Work out each product." (a product and a number) */
function iqWhich(rnd: Rnd, level: Level): Question {
  const st = re(() => {
    const l = [0, 1, 2, 3].map((i) => { const a = int(rnd, 3, 9), b = int(rnd, 3, 9), d = int(rnd, 1, 5) * (rnd() < 0.5 ? 1 : -1), n = a * b + d, gt = (i === 0) === (a * b > n); return { s: `${E(a, b)} ${gt ? ">" : "<"} ${n}`, a, b, n }; });
    return new Set(l.map((o) => o.s)).size === 4 ? l : undefined;
  });
  const tell = (o: (typeof st)[0]) => `${E(o.a, o.b)} = ${o.a * o.b}, and ${o.a * o.b} ${o.a * o.b > o.n ? ">" : "<"} ${o.n}.`;
  return textQ(level, "Which comparison is true? Work out each product.", st[0].s, st.slice(1).map((o): [string, string] => [o.s, `It is false: ${tell(o)}`]), `${st[0].s}. ${tell(st[0])}`);
}
/** "What is the greatest number that makes ___ × 6 < 40 true?" */
function iqGreatest(rnd: Rnd, level: Level): Question {
  const a = int(rnd, 3, 9), x = int(rnd, 3, 9), n = a * x + int(rnd, 1, a), why = `${E(x, a)} = ${x * a} < ${n}, but ${E(x + 1, a)} = ${(x + 1) * a} is not less than ${n}.`;
  return nq(level, `What is the greatest number that makes ___ ${X} ${a} < ${n} true?`, x, [[x + 1, `${E(x + 1, a)} = ${(x + 1) * a} is not less than ${n}. ${why}`], [x - 1, `It is true, but ${x} is greater and true too. ${why}`], [x + 2, `${E(x + 2, a)} = ${(x + 2) * a} is not less than ${n}. ${why}`], [x - 2, `It is true, but ${x} is greater. ${why}`]], `${x}. ${why}`);
}
/** "What is the least number that makes 7 × ___ > 30 true?" */
function iqLeast(rnd: Rnd, level: Level): Question {
  const a = int(rnd, 3, 9), x = int(rnd, 3, 9), n = a * (x - 1) + int(rnd, 0, a - 1), why = `${E(a, x - 1)} = ${a * (x - 1)} is not greater than ${n}, but ${E(a, x)} = ${a * x} is.`;
  return nq(level, `What is the least number that makes ${a} ${X} ___ > ${n} true?`, x, [[x - 1, `${E(a, x - 1)} = ${a * (x - 1)} is not greater than ${n}. ${why}`], [x + 1, `It is true, but ${x} is less and true too. ${why}`], [x - 2, `${E(a, x - 2)} = ${a * (x - 2)} is not greater than ${n}. ${why}`], [x + 2, `It is true, but ${x} is less. ${why}`]], `${x}. ${why}`);
}
/** "How many numbers from 1 to 10 make 7 × ___ < 50 true?" */
function iqCount(rnd: Rnd, level: Level): Question {
  const a = int(rnd, 4, 9), x = int(rnd, 3, 9), n = a * x + int(rnd, 1, a), why = `1 to ${x} work: ${E(a, x)} = ${a * x} < ${n}, but ${E(a, x + 1)} = ${a * (x + 1)} is not. That is ${x} numbers.`;
  return nq(level, `How many numbers from 1 to 10 make ${a} ${X} ___ < ${n} true?`, x, [[x + 1, why], [x - 1, `${x} works too: ${E(a, x)} = ${a * x}. ${why}`], [10 - x, `That counts the numbers that do not work. ${why}`], [x + 2, why]], `${x}. ${why}`);
}
/** "What is the least number that makes 4 × ___ > 6 × 5 true?" */
function iqTwo(rnd: Rnd, level: Level): Question {
  const [a, b, c, x] = re(() => { const a = int(rnd, 3, 9), b = int(rnd, 3, 9), c = int(rnd, 3, 9), x = Math.floor((b * c) / a) + 1; return x >= 3 && x <= 10 && a !== b && a !== c ? [a, b, c, x] : undefined; }), p = b * c, why = `${E(b, c)} = ${p}. ${E(a, x - 1)} = ${a * (x - 1)} is not greater, but ${E(a, x)} = ${a * x} is.`;
  return nq(level, `What is the least number that makes ${a} ${X} ___ > ${E(b, c)} true?`, x, [[x - 1, `${E(a, x - 1)} = ${a * (x - 1)} is not greater than ${p}. ${why}`], [x + 1, `It is true, but ${x} is less and true too. ${why}`], [c, `${E(a, c)} = ${a * c}. ${why}`], [x + 2, `It is true, but ${x} is less. ${why}`]], `${x}. ${why}`);
}
/** "How much greater is 8 × 7 than 9 × 6?" */
function iqDiff(rnd: Rnd, level: Level): Question {
  const [a, b, c, d] = re(() => { const a = int(rnd, 3, 9), b = int(rnd, 3, 9), c = int(rnd, 3, 9), d = int(rnd, 3, 9); const r = a * b - c * d; return r >= 2 && r <= 12 && a !== c && a !== d ? [a, b, c, d] : undefined; }), r = a * b - c * d, why = `${E(a, b)} = ${a * b} and ${E(c, d)} = ${c * d}; ${a * b} take away ${c * d} is ${r}.`;
  return nq(level, `How much greater is ${E(a, b)} than ${E(c, d)}?`, r, [[a * b, `Take away ${E(c, d)} too. ${why}`], [r + 1, why], [r - 1, why], [r + 2, why]], `${r}. ${why}`);
}

// ---- 5-6: properties ----
/** "7 × 9 = 63. What is 9 × 7?" */
function ppOrder(rnd: Rnd, level: Level): Question {
  const a = int(rnd, 6, 10), b = other(rnd, 6, 10, [a]), p = a * b, why = `Turning the factors keeps the product: ${E(b, a)} = ${p}.`;
  return nq(level, `${E(a, b)} = ${p}. What is ${E(b, a)}?`, p, [[p - a, `${E(b - 1, a)} = ${p - a}. ${why}`], [p + a, `${E(b + 1, a)} = ${p + a}. ${why}`], [p - b, `${E(a - 1, b)} = ${p - b}. ${why}`], [a + b, `Multiply; do not add. ${why}`]], `${p}. ${why}`);
}
/** "What is 6 × 1 × 8?" */
function ppOne(rnd: Rnd, level: Level): Question {
  const a = int(rnd, 3, 9), b = other(rnd, 3, 9, [a]), p = a * b, why = `Times 1 keeps the number: ${E(a, 1)} = ${a}, and ${E(a, b)} = ${p}.`;
  return nq(level, `What is ${a} ${X} 1 ${X} ${b}?`, p, [[a * (b + 1), `1 is not one more group. ${why}`], [a + 1 + b, `Multiply; do not add. ${why}`], [(a + 1) * b, `1 is not one more group. ${why}`], [p + 1, `Times 1 adds nothing. ${why}`]], `${p}. ${why}`);
}
/** "Group the 2 and the 5 first. What is 2 × 7 × 5?" */
function ppTen(rnd: Rnd, level: Level): Question {
  const y = int(rnd, 3, 9), [x, z] = shuffled(rnd, [2, 5]), r = 10 * y, why = `2 × 5 = 10, and ${E(10, y)} = ${r}.`;
  return nq(level, `Group the 2 and the 5 first. What is ${x} ${X} ${y} ${X} ${z}?`, r, [[10 + y, `Multiply 10 by ${y}; do not add. ${why}`], [2 * y, `Multiply by 5 too. ${why}`], [5 * y, `Multiply by 2 too. ${why}`], [r + 10, why]], `${r}. ${why}`);
}
/** "Find the missing number: 6 × 9 = 6 × 4 + 6 × ___" */
function ppMiss(rnd: Rnd, level: Level): Question {
  const a = int(rnd, 3, 9), b = int(rnd, 6, 10), c = int(rnd, 2, b - 2), r = b - c, why = `${b} is ${c} and ${r}: ${E(a, b)} = ${E(a, c)} + ${E(a, r)}.`;
  return nq(level, `Find the missing number: ${E(a, b)} = ${E(a, c)} + ${a} ${X} ___`, r, [[b + c, `The two parts make ${b}. ${why}`], [b, `${b} is the whole factor. ${why}`], [r + 1, why], [r - 1, why]], `${r}. ${why}`);
}
const PROPS = ["The commutative property", "The associative property", "The distributive property", "The identity property", "The zero property"];
/** "Which property does this show? 4 × (2 × 8) = (4 × 2) × 8" */
function ppName(rnd: Rnd, level: Level): Question {
  const k = int(rnd, 0, 4), a = int(rnd, 3, 9), b = other(rnd, 2, 9, [a]), c = other(rnd, 2, 6, [a, b]);
  const s = [`${E(a, b)} = ${E(b, a)}`, `${a} ${X} (${E(b, c)}) = (${E(a, b)}) ${X} ${c}`, `${a} ${X} ${b + c} = ${E(a, b)} + ${E(a, c)}`, `${E(a, 1)} = ${a}`, `${E(a, 0)} = 0`][k];
  const why = ["turning the factors keeps the product", "grouping the factors another way keeps the product", "a factor is broken apart into two parts", "times 1 keeps the number", "times 0 makes 0"][k];
  const R = PROPS[k];
  return textQ(level, `Which property does this show? ${s}`, R, shuffled(rnd, PROPS.filter((p) => p !== R)).map((p): [string, string] => [p, `Here ${why}: that is ${R.toLowerCase()}.`]), `${R}: ${why}.`);
}
/** "What is 7 × 6 + 7 × 4?" (the other factors make 10) */
function ppSum(rnd: Rnd, level: Level): Question {
  const a = int(rnd, 3, 9), b = int(rnd, 2, 8), c = 10 - b, r = 10 * a, why = `${b} and ${c} make 10: ${E(a, b)} + ${E(a, c)} = ${E(a, 10)} = ${r}.`;
  return nq(level, `What is ${E(a, b)} + ${E(a, c)}? Use the properties.`, r, [[a * b + c, `Multiply ${c} by ${a} too. ${why}`], [a + 10, `Multiply ${a} by 10; do not add. ${why}`], [r + a, `That is ${a} × 11. ${why}`], [r - a, `That is ${a} × 9. ${why}`]], `${r}. ${why}`);
}

const T5 = {
  pat: Q6(tpCell, tpStep, tpEven, tpTurn, tpAdd, tpDouble),
  ev: Q6(mDbl, mTen, mDbl3, mHalf, mBoxes, mMore),
  mf: Q6(mfRow, mfCol, mfWhere, mfMore, mfBetween, mfDist),
  dtf: Q6(dtTab, dtWhy, dtWhich, dtSides, dtSum, dtDiff),
  sf: Q6(sfPair, sfTwo, sfApart, sfSum, sfSwap, sfDist),
  sn: Q6(snPair, snTwo, snOrder, snRange, snSum, snHard),
  tfs: Q6(tsFact([6, 7, 8, 9], [6, 7, 8, 9]), tsFact([6, 7, 8, 9], [2, 3, 4, 5]), tsFive, tsDouble, tsNine, tsOne),
  e11: Q6(eMul, eTen, eBig, eMiss, eMore, eTeams),
  grid: Q6(gShown, gSmall, gFind, gSplit, gStory, gCols),
  smul: Q6(smBags, sEq(false), smBus, smLeft, smMore, smChange),
  sdiv: Q6(sdShare, sEq(true), sdRibbon, sdBoard, sdSome, sdGift),
  wp: Q6(wpVans, wpGarden, wpBooks, wpMore, wpLeft, wpTwo),
  eg: Q6(egTrays, egBags, egEq, egStory, egBeads, egBalls),
  ss: Q6(ssOrder, ssEqual, ssGroup, ssBreak, ssTake, ssHalf),
  iq: Q6(iqWhich, iqGreatest, iqLeast, iqCount, iqTwo, iqDiff),
  pp: Q6(ppOrder, ppOne, ppTen, ppMiss, ppName, ppSum),
};

// ---- Topic 5 introductions (11s, 12s, 13s and numbers past 100: never a question's numbers; no + or − between numbers) ----
const PATI: IntroPart = { heading: "Patterns in the multiplication table", text: "The row for a number lists its products: each product is that number more than the one before. Turning the factors keeps the product, so the row for 4 and the column for 4 hold the same numbers. A row for an even number has only even products; a row for an odd number takes turns, odd and even. Two rows added column by column make the row of their sum, and the row for a double number is double the row for its half." };
const EVI: IntroPart = { heading: "Multiplying by 2, 4, 6, 8 and 10", text: "Products of 2, 4, 6, 8 and 10 are always even. 4 × a number is double 2 × the number, and 8 × the number is double again. 6 × a number is double 3 × the number. 10 × a number has a 0 after it, and 8 × the number is 2 groups fewer. Boxes of the same size can be put together: count the boxes, then multiply." };
const MFI: IntroPart = { heading: "Missing factors in the table", text: "To find a missing factor, go along the row of the factor you know to the product, then up to the top of its column: that is the missing factor. A row with a question mark: see how much its products grow. One more group of a number makes one more factor. Two parts with the same factor make one product: the other factors add up. For a product between two numbers, try the factors around them." };
const DTI: IntroPart = { heading: "Checking divisions with the table", text: "To check a division, find the row of the divisor, go along it to the dividend, then up: the top number is the quotient. A reason with a multiplication must use the same three numbers. In a longer sentence, work out each division first, then add, take away or compare." };
const SFI: IntroPart = { heading: "Choosing missing factors", text: "Some products have more than one pair of factors. To choose a pair, check its product, then the other clue: how far apart the two factors are, or what they add up to. With two sentences, fill the blanks in order: the first number goes in the first sentence. Two parts with the same factor make one product when the other factors add up to the whole." };
const SNI: IntroPart = { heading: "Choosing missing numbers", text: "In ___ ÷ ___ = ___, the first number is the dividend, then the divisor, then the quotient: divisor × quotient = dividend. Check each pair in order; swapped numbers can make a false fact. When the dividend lies between two numbers, find the number of the divisor's row there. When the dividend and divisor add up to a number, try the divisors one by one." };
const TSI: IntroPart = { heading: "Checking facts with a strategy", text: "Use a fact you know to check another: 6 groups are 5 groups and one more; 8 groups are 4 groups doubled; 9 groups are 10 groups take away one group; a number is 5 and the rest. A sentence is true when both sides are worth the same, so work out each side." };
const E11I: IntroPart = { heading: "Multiplying by 11", text: "11 × a number is 10 × the number and one more group of the number. For a number from 1 to 9, the product writes its digit twice. Each product in the row for 11 is 11 more than the one before. To find how much greater one product of 11 is than another, count the groups of 11 between them." };
const GRI: IntroPart = { heading: "Teen numbers with a grid", text: "To multiply a one-digit number by a teen number, draw a grid: a row for each of the one-digit number, a column for each of the teen number. Split the columns into 10 and the ones. Multiply each part, then put the two products together. The 10 part is easy: the one-digit number with a 0 after it." };
const SMI: IntroPart = { heading: "Strip models for multiplication", text: "A strip model shows equal groups as equal parts of one strip: the number in each part is the size of a group, the number of parts is the number of groups, and the whole on top is the total. When the whole is the question mark, multiply. A second step uses the total: take away what is given or spent, or add what comes more." };
const SDI: IntroPart = { heading: "Strip models for division", text: "When the whole is known and each part is a question mark, divide the whole by the number of parts. When the size of each part is known, divide the whole by the size to find the number of parts. For two steps, find one part first, then use it for some of the parts or for what is still needed." };
const WPI: IntroPart = { heading: "Multiplication stories", text: "Find the number of groups and the size of each group, then multiply. Rows of an array and prices work the same way. To compare two amounts made of the same size, compare the numbers of groups first. When some groups are given away, find the groups left. When there are two kinds of groups, find each product, then put them together." };
const EGI: IntroPart = { heading: "Division stories with equal groups", text: "A total shared equally into groups: total ÷ number of groups = the size of each group. A total made into groups of a size: total ÷ size = the number of groups. A division story names the total and asks how many in each group or how many groups. With two kinds of things, put them together first." };
const SSI: IntroPart = { heading: "Look for structure", text: "Look at how a sentence is built before you work it out. Turning the factors keeps the product. Factors can be grouped in any order. A factor can be broken apart into two parts, or taken apart with a subtraction. Halving one factor and doubling the other keeps the product. Then work out both sides." };
const IQI: IntroPart = { heading: "Inequalities", text: "> means greater than and < means less than. To check a sentence, work out the product and compare. To find the least number that makes a × ___ greater than a number, try the factors in order: the first one that works is the least. For the greatest number that makes it less, the last one that works is the greatest. To compare two products, work out both." };
const PPI: IntroPart = { heading: "Properties of multiplication", text: "Commutative property: a × b = b × a. Associative property: (a × b) × c = a × (b × c), so group a 2 and a 5 first to make 10. Distributive property: a factor broken apart into two parts gives two products to put together. Identity property: a × 1 = a. Zero property: a × 0 = 0." };

const T5I = {
  pat: [PATI, ex("The row for 12 goes 12, 24, 36, 48, each 12 more. The row for 11 and the row for 12 added make the row for 23. The row for 24 is double the row for 12.")],
  ev: [EVI, ex("12 × 2 = 24, so 12 × 4 = 48 and 12 × 8 = 96. 12 × 10 = 120, and 2 groups of 12 fewer is 12 × 8 = 96.")],
  mf: [MFI, ex("___ × 12 = 144: 144 is in the column for 12 and the row for 12. 11 × ___ = 132: 12. 13 × 11 and 13 × 12 make 13 × 23.")],
  dtf: [DTI, ex("132 ÷ 11 = 12 is true: in the row for 11, 132 is under 12. 144 ÷ 12 = 11 is false: it is 12.")],
  sf: [SFI, ex("___ × ___ = 132, factors 1 apart: 11 and 12. ___ × ___ = 144, factors that add up to 25: 9 and 16.")],
  sn: [SNI, ex("132 ÷ ___ = ___: 11 and 12, or 12 and 11. ___ ÷ 11 = ___ with the dividend between 125 and 135: 132 and 12.")],
  tfs: [TSI, ex("12 × 9 is 12 × 10 take away 12: 108, true. 12 × 8 is 12 × 4 doubled: 96. 12 × 6 is 12 × 5 and one more 12: 72.")],
  e11: [E11I, ex("11 × 13 is 10 × 13 and one more 13: 130 and 13 make 143. 11 × 14 is 11 more: 154. 11 × 15 is 165.")],
  grid: [GRI, ex("12 × 13: split 13 into 10 and 3. 12 × 10 = 120 and 12 × 3 = 36; 120 and 36 make 156.")],
  smul: [SMI, ex("12 parts of 11: 12 × 11 = 132. If 12 of them are used, 120 are left.")],
  sdiv: [SDI, ex("144 in 12 equal parts: 144 ÷ 12 = 12 in each. 11 of the parts hold 11 × 12 = 132.")],
  wp: [WPI, ex("11 vans with 12 children each: 132 children. 13 packs of 11 against 11 packs of 11: 2 packs more, 22 cards.")],
  eg: [EGI, ex("132 buns on 11 trays: 132 ÷ 11 = 12 on each. 144 seeds in rows of 12: 12 rows.")],
  ss: [SSI, ex("12 × 11 = 11 × 12 is true. 2 × 6 × 11 = 12 × 11 is true. 12 × 15 = 6 × 30 is true: half and double.")],
  iq: [IQI, ex("12 × ___ > 130: 12 × 11 = 132, so 11 is the least. 12 × ___ < 130: 12 × 10 = 120, so 10 is the greatest.")],
  pp: [PPI, ex("11 × 12 = 132, so 12 × 11 = 132. 2 × 13 × 5 = 10 × 13 = 130. 12 × 7 and 12 × 3 make 12 × 10 = 120.")],
};

export const CHAPTERS: GkChapter[] = [
  C("5.1.1", T5I.pat, T5.pat),
  C("5.1.2", T5I.ev, T5.ev),
  C("5.2.1", T5I.mf, T5.mf),
  C("5.2.2", T5I.dtf, T5.dtf),
  C("5.2.3", T5I.sf, T5.sf),
  C("5.2.4", T5I.sn, T5.sn),
  C("5.3.1", T5I.tfs, T5.tfs),
  C("5.3.2", T5I.e11, T5.e11),
  C("5.3.3", T5I.grid, T5.grid),
  C("5.4.1", T5I.smul, T5.smul),
  both(C("5.4.2", T5I.sdiv, T5.sdiv), "us"),
  C("5.4.3", T5I.wp, T5.wp),
  C("5.5.1", T5I.eg, T5.eg),
  C("5.6.1", T5I.ss, T5.ss),
  C("5.6.2", T5I.iq, T5.iq),
  C("5.6.3", T5I.pp, T5.pp),
];
