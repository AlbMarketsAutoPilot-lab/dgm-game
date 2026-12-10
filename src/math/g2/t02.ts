// Math mode M9, Grade 2 Topic 2 (split from src/math/g2.ts, audit T2: one file per Topic).
// ==== Topic 2: Work with Equal Groups. Grade 1 Topic 16 already finds even and odd numbers to 100 (in pairs, by a double,
// by the ones digit, on a number line, just before or after) and writes the addition sentence of an array's rows or
// columns, its total and the number in each row. Grade 2 goes further (Common Core 2.OA.C.3, 2.OA.C.4, with reasoning):
// two kinds of shapes, equations for a picture's number as a double, claims to judge, sums that must come out even or
// odd and the rules behind them, jumps counted, the second or third even or odd number, place-value clues; arrays chosen
// from their addition, read both ways, with an error to explain, rows hidden under a card, a row added, two arrays
// compared, and stories with two steps ====
import type { CountPic, Thing } from "../../render/art-count";
import { cap, ex, type GkChapter, int, many, NAMES, pick, type Rnd, shuffled, six } from "../gk";
import type { IntroPart, Level, Question } from "../course";
import { numQ, textQ } from "../g1";
import { C, eqQ, M, nm, open } from "./shared";

const par = (n: number) => (n % 2 ? "odd" : "even");
type Par = "even" | "odd";
const other = (p: Par): Par => (p === "even" ? "odd" : "even");
const SHAPES: Thing[] = ["circle", "square", "triangle", "star", "heart"];
const ARRT: Thing[] = ["star", "heart", "coin", "mooncake", "circle", "square", "triangle", "dot"];
const prs = (k: number) => `${k} ${k === 1 ? "pair" : "pairs"}`;
/** "7 pairs and none left over, so 14 is even" / "6 pairs and 1 left over, so 13 is odd". */
const paired = (n: number) => (n % 2 ? `${prs((n - 1) / 2)} and 1 left over, so ${n} is odd` : `${prs(n / 2)} and none left over, so ${n} is even`);
/** Why a number is even or odd by its ones digit. */
const onesWhy = (n: number) => `${n} is ${par(n)}: its ones digit, ${n % 10}, is ${par(n % 10)}`;
const why = (n: number) => (n > 20 ? onesWhy(n) : `${n} is ${par(n)}: ${paired(n).replace(/, so .*/, "")}`);
/** "7 + 7" or "7 + 7 + 1": a number as a double, or a double and 1 more. */
const dbl2 = (n: number) => `${Math.floor(n / 2)} + ${Math.floor(n / 2)}${n % 2 ? " + 1" : ""}`;
/** Things scattered on a card. */
const scat = (rnd: Rnd, ts: Thing[]): CountPic => ({ kind: "group", rows: [shuffled(rnd, ts)], bg: "card", scatter: int(rnd, 1, 9999) });
const pairsPic = (t: Thing, n: number): CountPic => ({ kind: "pairs", t, n });
/** A number from lo to hi of the kind `p`. */
const ofPar = (rnd: Rnd, p: Par, lo: number, hi: number) => { for (;;) { const x = int(rnd, lo, hi); if (par(x) === p) return x; } };
const pk = (rnd: Rnd): Par => pick(rnd, ["even", "odd"] as Par[]);

// ---- 2-1: shapes ----
/** "How many triangles are there, and is that number even or odd?" (scattered). */
function countPar(rnd: Rnd, level: Level, t: Thing, n: number): Question {
  const pl = nm(t, 2), o = (x: number) => `${x}, ${par(x)}`;
  const wrong = [[`${n}, ${par(n + 1)}`, `${n} is not ${par(n + 1)}: ${paired(n)}.`], ...shuffled(rnd, [n + 1, n - 1, n + 2].map((x) => [o(x), `Count again: there are ${n} ${pl}, not ${x}.`]))];
  return textQ(level, `How many ${pl} are there, and is that number even or odd?`, o(n), wrong, `${o(n)}. ${paired(n)}.`, { pic: scat(rnd, many(n, t)) });
}
/** "Can the stars be put in pairs with none left over?" */
function canPair(rnd: Rnd, level: Level, t: Thing, n: number, pic: CountPic): Question {
  const pl = nm(t, 2), o = (x: number) => (x % 2 ? `No: ${prs((x - 1) / 2)} and 1 left over` : `Yes: ${prs(x / 2)}`);
  const wrong = shuffled(rnd, [n - 1, n + 1, n - 2, n + 2]).map((x) => [o(x), `That would be ${x} ${pl}. Count again: there are ${n}.`]);
  return textQ(level, `Can the ${pl} be put in pairs with none left over?`, o(n), wrong, `${o(n)}. There are ${n} ${pl}: ${paired(n)}.`, { pic });
}
/** "Which equation shows how many stars there are as a double, or a double and 1 more?" */
function picDouble(rnd: Rnd, level: Level, t: Thing, n: number, pic: CountPic): Question {
  const pl = nm(t, 2), h = Math.floor(n / 2), e = (x: number) => `${dbl2(x)} = ${x}`;
  return textQ(level, `Which equation shows how many ${pl} there are as a double, or a double and 1 more?`, e(n), [
    ...(n % 2 ? [[`${h} + ${h + 1} = ${n}`, `${h} + ${h + 1} is true, but ${h} and ${h + 1} are not a double. ${n} = ${dbl2(n)}.`]] : [[`${h - 1} + ${h + 1} = ${n}`, `${h - 1} + ${h + 1} is true, but ${h - 1} and ${h + 1} are not a double. ${n} = ${dbl2(n)}.`]]),
    ...shuffled(rnd, [[e(n + 1), `That would be ${n + 1} ${pl}. Count again: there are ${n}.`], [e(n - 1), `That would be ${n - 1} ${pl}. Count again: there are ${n}.`], [`${dbl2(n)} = ${n + 1}`, `${dbl2(n)} = ${n}, not ${n + 1}.`]])],
  `${e(n)}. There are ${n} ${pl}: ${paired(n)}.`, { pic });
}
/** "Count each kind of shape. Which kind has an even number?" (two kinds scattered). */
function kindPar(rnd: Rnd, level: Level, want: Par, a: number, b: number): Question {
  const [t, u] = shuffled(rnd, SHAPES).slice(0, 2), A = `Only the ${nm(t, 2)}`, B = `Only the ${nm(u, 2)}`;
  const ok = [par(a) === want, par(b) === want], right = ok[0] && ok[1] ? "Both" : ok[0] ? A : ok[1] ? B : "Neither";
  const say = `There are ${a} ${nm(t, 2)}, ${par(a)}, and ${b} ${nm(u, 2)}, ${par(b)}`;
  return textQ(level, `Count each kind of shape. Which kind has an ${want} number?`, right, [A, B, "Both", "Neither"].map((x) => [x, `${say}.`]), `${right}. ${say}.`, { pic: scat(rnd, [...many(a, t), ...many(b, u)]) });
}
/** "How many shapes are there in all, and is that number even or odd?" (two kinds scattered). */
function allPar(rnd: Rnd, level: Level, a: number, b: number): Question {
  const [t, u] = shuffled(rnd, SHAPES).slice(0, 2), n = a + b, o = (x: number) => `${x}, ${par(x)}`, say = `${a} ${nm(t, 2)} and ${b} ${nm(u, 2)} make ${a} + ${b} = ${n}`;
  return textQ(level, "How many shapes are there in all, and is that number even or odd?", o(n), [[`${n}, ${par(n + 1)}`, `${say}: ${paired(n)}.`], ...shuffled(rnd, [[o(a), `That counts only the ${nm(t, 2)}. ${say}.`], [o(b), `That counts only the ${nm(u, 2)}. ${say}.`], [o(n + 1), `${say}, not ${n + 1}.`]])],
    `${o(n)}. ${say}: ${paired(n)}.`, { pic: scat(rnd, [...many(a, t), ...many(b, u)]) });
}

// ---- 2-1: numbers to 20 ----
/** "Which two numbers are both even?" (to 100 the wrong pairs look right by their tens digit). */
function bothPar(rnd: Rnd, level: Level, want: Par, lo: number, hi: number): Question {
  const big = hi > 20;
  const two = (p: Par, q: Par) => { for (;;) { const a = ofPar(rnd, p, lo, hi), b = ofPar(rnd, q, lo, hi); if (a !== b && (!big || Math.floor(a / 10) !== Math.floor(b / 10))) return a < b ? [a, b] : [b, a]; } };
  const s = (x: number[]) => `${x[0]} and ${x[1]}`, [a, b] = two(want, want);
  const bad = (x: number[]) => { const o = x.filter((v) => par(v) !== want); return o.length === 2 ? `Both are ${other(want)}: ${why(o[0])}, and ${o[1]} too.` : `${why(o[0])}.`; };
  const cands = [two(want, other(want)), two(other(want), want), two(other(want), other(want)), two(want, other(want)), two(other(want), want), two(other(want), other(want))].map((x) => [s(x), bad(x)]);
  return textQ(level, `Which two numbers are both ${want}?`, s([a, b]), cands, `${s([a, b])}. ${why(a)}, and ${b} is ${want} too.`);
}
/** Six or seven different numbers from lo to hi, at least two even and two odd, in order. */
function listOf(rnd: Rnd, k: number, lo: number, hi: number): number[] {
  for (;;) { const l = [...new Set(Array.from({ length: k }, () => int(rnd, lo, hi)))].sort((x, y) => x - y); const e = l.filter((x) => x % 2 === 0).length; if (l.length === k && e >= 2 && k - e >= 2) return l; }
}
/** "Pick all the even numbers from 23, 36, 41, 58, 64, 77. Which list is right?" */
function selectPar(rnd: Rnd, level: Level, want: Par, k: number, lo: number, hi: number): Question {
  const l = listOf(rnd, k, lo, hi), r = l.filter((x) => par(x) === want), not = l.filter((x) => par(x) !== want), s = (x: number[]) => [...x].sort((p, q) => p - q).join(", ");
  const tens = l.filter((x) => par(Math.floor(x / 10)) === want);
  const cands = shuffled(rnd, [...r.map((x) => [s(r.filter((y) => y !== x)), `${x} is ${want} too: ${why(x).replace(/^\d+ is \w+: /, "")}.`]), ...not.map((x) => [s([...r, x]), `${why(x)}.`])]);
  if (hi > 20 && tens.length) cands.unshift([s(tens), `This picks the numbers by their tens digit. Only the ones digit tells: ${s(r)} end in ${want} digits.`]);
  return textQ(level, `Pick all the ${want} numbers from ${l.join(", ")}. Which list is right?`, s(r), cands, `${s(r)}. ${hi > 20 ? `Their ones digits are ${want}.` : `Each is ${want}; the others have ${want === "even" ? "1 left over in pairs" : "none left over in pairs"}.`}`);
}
/** "Which number is even and greater than 12?" */
function parAnd(rnd: Rnd, level: Level, want: Par, more: boolean, k: number): Question {
  const side = (x: number) => (more ? x > k : x < k), w = more ? "greater" : "less";
  const pickIn = (p: Par, inside: boolean) => { for (;;) { const x = int(rnd, Math.max(1, k - 6), Math.min(20, k + 6)); if (x !== k && par(x) === p && side(x) === inside) return x; } };
  const r = pickIn(want, true);
  const cands = [[pickIn(other(want), true), (x: number) => `${x} is ${w} than ${k}, but it is ${other(want)}.`], [pickIn(want, false), (x: number) => `${x} is ${want}, but it is not ${w} than ${k}.`], [pickIn(other(want), false), (x: number) => `${x} is ${other(want)}, and it is not ${w} than ${k}.`]] as [number, (x: number) => string][];
  for (let j = 0; j < 4; j++) cands.push([pickIn(other(want), j % 2 === 0), (x) => `${why(x)}.`]);
  return numQ(level, `Which number is ${want} and ${w} than ${k}?`, r, cands.map(([x, f]) => [x, f(x)]), `${r}. It is ${want}, and it is ${w} than ${k}.`);
}
/** "Mei says 15 is even. Is Mei right?" (answers: a verdict and the number as a double, or a double and 1 more). */
function claimPar(rnd: Rnd, level: Level, n: number): Question {
  const who = pick(rnd, NAMES), said = pk(rnd), ok = said === par(n), v = (b: boolean) => (b ? "Yes" : "No"), h = Math.floor(n / 2), plus = n % 2 ? " + 1" : "";
  const e = `${n} = ${dbl2(n)}`;
  return textQ(level, `${who} says ${n} is ${said}. Is ${who} right?`, `${v(ok)}: ${e}`, shuffled(rnd, [
    [`${v(!ok)}: ${e}`, `${e} shows that ${n} is ${par(n)}, so ${who} is ${ok ? "right" : "wrong"}.`],
    [`${v(ok)}: ${n} = ${h + 1} + ${h + 1}${plus}`, `${h + 1} + ${h + 1}${plus} = ${n + 2}, not ${n}.`],
    [`${v(!ok)}: ${n} = ${h - 1} + ${h - 1}${plus}`, `${h - 1} + ${h - 1}${plus} = ${n - 2}, not ${n}.`],
  ]), `${v(ok)}: ${e}. ${n} is ${par(n)}, so ${who} is ${ok ? "right" : "wrong"}.`);
}
/** "I am an even number between 13 and 17. I am not 14. What number am I?" */
function riddle(rnd: Rnd, level: Level, want: Par, a: number): Question {
  if (par(a) === want) a++;
  const b = a + 4, [x, r] = shuffled(rnd, [a + 1, a + 3]), out = pick(rnd, [a, b]);
  return numQ(level, `I am an ${want} number between ${a} and ${b}. I am not ${x}. What number am I?`, r, shuffled(rnd, [[x, `It says: I am not ${x}.`], [a + 2, `${a + 2} is between them, but it is ${other(want)}.`], [out, `${out} is not between ${a} and ${b}, and it is ${other(want)}.`]]), `${r}. Between ${a} and ${b} the ${want} numbers are ${a + 1} and ${a + 3}, and it is not ${x}.`);
}
/** "How many odd numbers are between 6 and 17?" (the two ends left out). */
function countBetween(rnd: Rnd, level: Level, want: Par, a: number, b: number): Question {
  const l = Array.from({ length: b - a - 1 }, (_, j) => a + 1 + j).filter((x) => par(x) === want), c = l.length, ends = [a, b].filter((x) => par(x) === want);
  return numQ(level, `How many ${want} numbers are between ${a} and ${b}?`, c, shuffled(rnd, [
    ...(ends.length ? [[c + ends.length, `Between leaves out ${ends.join(" and ")}: they are ${l.join(", ")}.`]] : []),
    [c + 1, `Too many: they are ${l.join(", ")}.`], [c - 1, `One is missing: they are ${l.join(", ")}.`], [b - a - 1, `That counts every number between ${a} and ${b}. Count only the ${want} ones.`], [c + 2, `Too many: they are ${l.join(", ")}.`]]),
  `${c}. They are ${l.join(", ")}.`);
}

// ---- 2-1: equal numbers, sums that are even or odd ----
/** "Which sum of two equal numbers makes 14?" */
function equalSum(rnd: Rnd, level: Level, n: number): Question {
  const h = n / 2;
  return textQ(level, `Which sum of two equal numbers makes ${n}?`, `${h} + ${h}`, [[`${h - 1} + ${h + 1}`, `${h - 1} + ${h + 1} makes ${n}, but ${h - 1} and ${h + 1} are not equal.`], ...shuffled(rnd, [
    [`${h + 1} + ${h + 1}`, `${h + 1} + ${h + 1} = ${n + 2}, not ${n}.`], [`${h - 1} + ${h - 1}`, `${h - 1} + ${h - 1} = ${n - 2}, not ${n}.`], [`${n} + ${n}`, `${n} + ${n} = ${2 * n}: that doubles ${n}.`]])], `${h} + ${h}. ${h} + ${h} = ${n}: ${n} is even.`);
}
const BEADS = ["beads", "shells", "buttons", "stickers", "cubes"];
/** "Mei puts 12 shells in two equal rows. How many shells are in each row?" */
function twoRows(rnd: Rnd, level: Level, n: number): Question {
  const who = pick(rnd, NAMES), w = pick(rnd, BEADS), h = n / 2;
  return numQ(level, `${who} puts ${n} ${w} in two equal rows. How many ${w} are in each row?`, h, shuffled(rnd, [h - 1, h + 1, h - 2, h + 2]).map((x) => [x, `Two rows of ${x} make ${x} + ${x} = ${2 * x}, not ${n}.`]), `${h}. ${h} + ${h} = ${n}.`);
}
/** "Kai has 7 red beads and 9 blue beads. Kai puts all of them in two equal rows. How many beads are in each row?" */
function twoColours(rnd: Rnd, level: Level, a: number, b: number): Question {
  const who = pick(rnd, NAMES), w = pick(rnd, BEADS), n = a + b, h = n / 2;
  return numQ(level, `${who} has ${a} red ${w} and ${b} blue ${w}. ${who} puts all of them in two equal rows. How many ${w} are in each row?`, h, shuffled(rnd, [
    [n, `${n} is all of them: ${a} + ${b} = ${n}. Two equal rows: ${h} + ${h}.`], [h + 1, `Two rows of ${h + 1} make ${2 * h + 2}, not ${n}.`], [h - 1, `Two rows of ${h - 1} make ${2 * h - 2}, not ${n}.`], [a, `${a} is only the red ${w}. In all ${a} + ${b} = ${n}: ${h} + ${h}.`]]), `${h}. ${a} + ${b} = ${n}, and ${n} = ${h} + ${h}.`);
}
/** "Which shows that 15 is odd: a double and 1 more?" */
function doublePlus1(rnd: Rnd, level: Level, n: number): Question {
  const h = (n - 1) / 2;
  return textQ(level, `Which shows that ${n} is odd: a double and 1 more?`, `${h} + ${h} + 1`, shuffled(rnd, [
    [`${h} + ${h}`, `${h} + ${h} = ${n - 1}: that is the double without 1 more.`], [`${h + 1} + ${h + 1} + 1`, `${h + 1} + ${h + 1} + 1 = ${n + 2}, not ${n}.`], [`${h - 1} + ${h - 1} + 1`, `${h - 1} + ${h - 1} + 1 = ${n - 2}, not ${n}.`]]), `${h} + ${h} + 1. ${h} + ${h} = ${n - 1}, and 1 more makes ${n}.`);
}
/** "7 + ___ makes an even number. Which number can go in the blank?" (one option does). */
function blankPar(rnd: Rnd, level: Level, a: number, want: Par): Question {
  const ok = shuffled(rnd, [1, 2, 3, 4, 5, 6, 7, 8, 9].filter((x) => par(a + x) === want && x !== a)), no = shuffled(rnd, [1, 2, 3, 4, 5, 6, 7, 8, 9].filter((x) => par(a + x) !== want && x !== a));
  return numQ(level, `${a} + ___ makes an ${want} number. Which number can go in the blank?`, ok[0], no.map((x) => [x, `${a} + ${x} = ${a + x}, which is ${par(a + x)}.`]), `${ok[0]}. ${a} + ${ok[0]} = ${a + ok[0]}, which is ${want}: ${par(a)} and ${par(ok[0])} make ${want}.`, {}, 9);
}
const RULES: [string, number, string][] = [["two odd numbers", 2, "3 + 5 = 8"], ["two even numbers", 0, "4 + 6 = 10"], ["an odd number and an even number", 1, "3 + 4 = 7"], ["three odd numbers", 3, "1 + 3 + 5 = 9"]];
/** "Kai adds two odd numbers. Is the sum even or odd?" (`odds`: how many of the numbers are odd). */
function ruleQ(rnd: Rnd, level: Level, j: number): Question {
  const who = pick(rnd, NAMES), [what, odds, egs] = RULES[j], r = `Always ${odds % 2 ? "odd" : "even"}`, why_ = odds % 2 ? "one number is left over after the odd numbers pair up their extra ones" : odds ? "the 1 left over of each odd number make a pair" : "every number makes pairs with none left over";
  return textQ(level, `${who} adds ${what}. Is the sum even or odd?`, r, ["Always even", "Always odd", "Sometimes even and sometimes odd", "Even only when the numbers are equal"].map((x) => [x, `It is always the same: ${egs}. ${cap(why_)}.`]), `${r}: ${why_}. For example ${egs}.`);
}

// ---- 2-1, also: jumps of 2 on a number line ----
/** "The jumps of 2 start at 0. Where does the last jump land, and is that number even or odd?" (or go back). */
function jumps2(rnd: Rnd, level: Level, start: number, k: number, back = false): Question {
  const d = back ? -2 : 2, e = start + d * k, o = (x: number) => `${x}, ${par(x)}`;
  return textQ(level, `The jumps of 2 ${back ? "go back" : "start at"} ${back ? "from " : ""}${start}. Where does the last jump land, and is that number even or odd?`, o(e), [[`${e}, ${par(e + 1)}`, `Jumps of 2 from an ${par(start)} number land on ${par(start)} numbers: ${e} is ${par(e)}.`], ...shuffled(rnd, [
    [o(e - d), `That is one jump short: there are ${k} jumps of 2.`], [o(start + (back ? -k : k)), `Each jump is 2, not 1: ${k} jumps of 2 from ${start} land on ${e}.`]])], `${o(e)}. ${Array.from({ length: k + 1 }, (_, j) => start + d * j).join(", ")}: ${par(start)} numbers all the way.`, { pic: open(start, many(k, d)) });
}
/** "Jumps of 2 go from 5 to 15. How many jumps are there?" */
function jumpCount(rnd: Rnd, level: Level, a: number, k: number): Question {
  const b = a + 2 * k, l = Array.from({ length: k + 1 }, (_, j) => a + 2 * j).join(", ");
  return numQ(level, `Jumps of 2 go from ${a} to ${b}. How many jumps are there?`, k, shuffled(rnd, [[2 * k, `${b} − ${a} = ${2 * k} is how far it is; each jump is 2: ${l}.`], [k + 1, `That counts the numbers ${l}, with the start. Count the jumps between them.`], [k - 1, `One jump is missing: ${l}.`], [k + 2, `Too many: ${l}.`]]), `${k}. ${l}: ${k} jumps of 2.`);
}
/** "Start at 16 and jump back 2 at a time. Which number will you land on?" */
function landOn(rnd: Rnd, level: Level, s: number, back: boolean, j: number): Question {
  const r = back ? s - 2 * j : s + 2 * j, way = back ? " back" : "";
  const cands = shuffled(rnd, [r - 1, r + 1, r - 3, r + 3, r + 5, r - 5]).filter((x) => (back ? x >= 0 && x < s : x > s && x <= 20)).map((x) => [x, `${x} is ${par(x)}: jumps of 2 from ${s} land only on ${par(s)} numbers.`]);
  return numQ(level, `Start at ${s} and jump${way} 2 at a time. Which number will you land on?`, r, cands, `${r}. ${Array.from({ length: j + 1 }, (_, k) => (back ? s - 2 * k : s + 2 * k)).join(", ")}: jumps of 2 land on ${par(s)} numbers.`);
}

// ---- 2-2: to 100 ----
/** "Which digit makes 5___ an even number?" */
function digitPar(rnd: Rnd, level: Level, want: Par, t: number): Question {
  const r = pick(rnd, want === "even" ? [0, 2, 4, 6, 8] : [1, 3, 5, 7, 9]), ds = shuffled(rnd, want === "even" ? [1, 3, 5, 7, 9] : [0, 2, 4, 6, 8]);
  return numQ(level, `Which digit makes ${t}___ an ${want} number?`, r, ds.map((d) => [d, `${t}${d} ends in ${d}, which is ${other(want)}: ${t}${d} is ${other(want)}.`]), `${r}. ${t}${r} ends in ${r}, so it is ${want}.`, {}, 9);
}
/** "Kai says 58 is odd because 5 is odd. Is Kai right?" (the tens digit never tells; the ones digit does). */
function claimTens(rnd: Rnd, level: Level): Question {
  const who = pick(rnd, NAMES), byOnes = rnd() < 0.5;
  let n: number; do n = int(rnd, 21, 98); while (par(Math.floor(n / 10)) === par(n));
  const t = Math.floor(n / 10), o = n % 10, d = byOnes ? o : t, said = par(d), ok = said === par(n), v = (b: boolean) => (b ? "Yes" : "No");
  const R = (b: boolean, x: number) => `${v(b)}: ${n} ends in ${x}, which is ${par(x)}`;
  return textQ(level, `${who} says ${n} is ${said} because ${d} is ${said}. Is ${who} right?`, R(ok, o), shuffled(rnd, [
    [R(!ok, o), `${n} ends in ${o}, so it is ${par(n)}: ${who} is ${ok ? "right" : "wrong"}.`], [R(!ok, t), `${n} ends in ${o}, not ${t}: ${t} is the tens digit.`], [R(ok, t), `${n} ends in ${o}, not ${t}: ${t} is the tens digit.`]]),
  `${R(ok, o)}. Only the ones digit tells: ${n} is ${par(n)}${byOnes ? "" : `, whatever its tens digit is`}.`);
}
/** "List with only even numbers" (three numbers past 40; a wrong list has one number 1 away). */
function onlyPar(rnd: Rnd, level: Level, want: Par, lo: number, hi: number): Question {
  let l: number[];
  do l = [ofPar(rnd, want, lo, hi), ofPar(rnd, want, lo, hi), ofPar(rnd, want, lo, hi)].sort((x, y) => x - y); while (new Set(l).size < 3);
  const cands = shuffled(rnd, [0, 1, 2].flatMap((j) => [1, -1].map((d) => { const y = l.map((v, k) => (k === j ? v + d : v)); return { y, x: y[j] }; })))
    .filter(({ y }) => new Set(y).size === 3).map(({ y, x }) => [y.join(", "), `${why(x)}, so this list is not only ${want} numbers.`]);
  return textQ(level, `Which list has only ${want} numbers?`, l.join(", "), cands, `${l.join(", ")}. Their ones digits, ${l.map((v) => v % 10).join(", ")}, are all ${want}.`);
}
/** "What is the greatest even number with 4 tens?" */
function extremeTens(rnd: Rnd, level: Level, want: Par, t: number, greatest: boolean): Question {
  const lo = 10 * t, hi = lo + 9, r = greatest ? (par(hi) === want ? hi : hi - 1) : par(lo) === want ? lo : lo + 1, w = greatest ? "greatest" : "least";
  const end = greatest ? (r === hi ? hi - 1 : hi) : r === lo ? lo + 1 : lo, far = greatest ? (par(lo) === want ? lo : lo + 1) : par(hi) === want ? hi : hi - 1, next = greatest ? hi + 1 : lo - 1;
  return numQ(level, `What is the ${w} ${want} number with ${t} tens?`, r, shuffled(rnd, [[end, `${end} has ${t} tens, but it is ${other(want)}.`], [far, `${far} is ${want} with ${t} tens, but it is the ${greatest ? "least" : "greatest"} one.`], [next, `${next} has ${Math.floor(next / 10)} tens, not ${t}.`], [greatest ? r - 2 : r + 2, `${greatest ? r - 2 : r + 2} is ${want}, but ${r} is ${greatest ? "greater" : "less"}.`]]),
    `${r}. The numbers with ${t} tens go from ${lo} to ${hi}; the ${w} ${want} one is ${r}.`);
}
/** "A number has 8 tens. Its ones digit is odd and less than 3. What is the number?" */
function onesRiddle(rnd: Rnd, level: Level): Question {
  const [want, w, k, d, near] = pick(rnd, [["odd", "less", 3, 1, 3], ["odd", "greater", 7, 9, 7], ["even", "less", 2, 0, 2], ["even", "greater", 6, 8, 6]] as [Par, string, number, number, number][]);
  let t: number; do t = int(rnd, 2, 9); while (t === d);
  const r = 10 * t + d, flip = d === 9 ? 8 : d === 0 ? 1 : d + 1, swap = 10 * d + t;
  return numQ(level, `A number has ${t} tens. Its ones digit is ${want} and ${w} than ${k}. What is the number?`, r, [[10 * t + flip, `Its ones digit, ${flip}, is ${other(want)}.`], [10 * t + near, `Its ones digit, ${near}, is not ${w} than ${k}.`], [swap, swap < 10 ? `${swap} has no tens; the number has ${t} tens.` : `${swap} has ${d} tens and ${t} ones: the tens and ones are swapped.`]], `${r}. ${t} tens, and the only ${want} digit ${w} than ${k} is ${d}.`);
}
/** "Which of these is an even number?" ("7 tens and 6 ones"; the wrong ones have a tens digit that looks right). */
function tensOnes(rnd: Rnd, level: Level, want: Par): Question {
  const tens = (p: Par) => ofPar(rnd, p, 2, 9), ones = (p: Par) => pick(rnd, p === "even" ? [0, 2, 4, 6, 8] : [1, 3, 5, 7, 9]);
  const s = (t: number, o: number) => `${t} tens and ${o} ${o === 1 ? "one" : "ones"}`, t = tens(other(want)), o = ones(want);
  const cands = Array.from({ length: 12 }, () => [tens(want), ones(other(want))]).map(([x, y]) => [s(x, y), `That is ${10 * x + y}: its ones digit, ${y}, is ${other(want)}.`]);
  return textQ(level, `Which of these is an ${want} number?`, s(t, o), cands, `${s(t, o)}. That is ${10 * t + o}: its ones digit, ${o}, is ${want}.`);
}
/** "How many of these numbers are even: 12, 37, 50, 68, 81, 94, 25?" */
function howManyPar(rnd: Rnd, level: Level, want: Par, k: number, lo: number, hi: number): Question {
  const l = shuffled(rnd, listOf(rnd, k, lo, hi)), r = l.filter((x) => par(x) === want), c = r.length;
  return numQ(level, `How many of these numbers are ${want}: ${l.join(", ")}?`, c, [[k - c, `That counts the ${other(want)} numbers. The ${want} ones are ${r.join(", ")}.`], [c + 1, `Too many: the ${want} ones are ${r.join(", ")}.`], [c - 1, `One is missing: the ${want} ones are ${r.join(", ")}.`], [c + 2, `Too many: the ${want} ones are ${r.join(", ")}.`], [k, `Not all of them: the ${want} ones are ${r.join(", ")}.`]], `${c}. The ${want} ones are ${r.join(", ")}.`);
}

// ---- 2-2, also: even or odd numbers before and after ----
const ORD = ["", "first", "second", "third", "fourth", "fifth", "sixth"];
/** "What is the third even number after 46?" (or before). */
function kthPar(rnd: Rnd, level: Level, want: Par, n: number, k: number, before: boolean): Question {
  const d = before ? -1 : 1, first = par(n + d) === want ? n + d : n + 2 * d, l = Array.from({ length: k + 1 }, (_, j) => first + 2 * d * j), r = l[k - 1], w = before ? "before" : "after";
  return numQ(level, `What is the ${ORD[k]} ${want} number ${w} ${n}?`, r, shuffled(rnd, [[l[k - 2], `That is the ${ORD[k - 1]}: ${l.slice(0, k).join(", ")}.`], [l[k], `That is the ${ORD[k + 1]}: ${l.slice(0, k).join(", ")}.`], [n + d * k, `That counts by 1s. The ${want} numbers ${w} ${n}: ${l.slice(0, k).join(", ")}.`], [r + d, `${r + d} is ${par(r + d)}: ${l.slice(0, k).join(", ")}.`]]),
    `${r}. The ${want} numbers ${w} ${n}: ${l.slice(0, k).join(", ")}.`);
}
/** "Which even numbers come just before and just after 57?" */
function aroundPar(rnd: Rnd, level: Level, want: Par, n: number): Question {
  const s = (a: number, b: number) => `${a} and ${b}`, same = par(n) === want, g = same ? 2 : 1, [a, b] = [n - g, n + g];
  const cands = shuffled(rnd, same
    ? [[s(n - 1, n + 1), `${n - 1} and ${n + 1} are ${other(want)}.`], [s(n - 4, n + 2), `${n - 2} comes just before ${n}, not ${n - 4}.`], [s(n - 2, n + 4), `${n + 2} comes just after ${n}, not ${n + 4}.`], [s(n, n + 2), `${n} is the number itself.`]]
    : [[s(n - 2, n + 2), `${n - 2} and ${n + 2} are ${other(want)}, like ${n}.`], [s(n - 3, n + 1), `${n - 1} comes just before ${n}, not ${n - 3}.`], [s(n - 1, n + 3), `${n + 1} comes just after ${n}, not ${n + 3}.`]]);
  return textQ(level, `Which ${want} numbers come just before and just after ${n}?`, s(a, b), cands, `${s(a, b)}. ${a}, ${n}, ${b}${same ? `: ${want} numbers are 2 apart` : ""}.`);
}
/** "Kai counts the odd numbers from 81: 81, 83 and so on. What is the fifth number Kai says?" */
function countSay(rnd: Rnd, level: Level, want: Par, s: number, k: number): Question {
  const who = pick(rnd, NAMES), r = s + 2 * (k - 1), l = Array.from({ length: k }, (_, j) => s + 2 * j);
  return numQ(level, `${who} counts the ${want} numbers from ${s}: ${s}, ${s + 2} and so on. What is the ${ORD[k]} number ${who} says?`, r, [[r - 2, `That is the ${ORD[k - 1]} number: ${l.join(", ")}.`], [r + 2, `That is one more: ${l.join(", ")}. The ${ORD[k]} is ${r}.`], [s + k - 1, `That counts by 1s. Count by 2s: ${l.join(", ")}.`], [r + 1, `${r + 1} is ${par(r + 1)}: ${l.join(", ")}.`]], `${r}. ${l.join(", ")}.`);
}

// ---- 2-3 to 2-5: arrays ----
const rep = (a: number, k: number) => many(k, a).join(" + ");
const arr = (t: Thing, rows: number, cols: number, cover = 0): CountPic => ({ kind: "array", t, rows, cols, ...(cover ? { cover } : {}) });
/** Rows and columns with rows from r0 to r1, columns from c0 to c1, rows × columns from t0 to t1 (`diff`: not square). */
function dims(rnd: Rnd, [r0, r1]: [number, number], [c0, c1]: [number, number], [t0, t1]: [number, number], diff = false): [number, number] {
  for (;;) { const r = int(rnd, r0, r1), c = int(rnd, c0, c1); if (r * c >= t0 && r * c <= t1 && (!diff || r !== c)) return [r, c]; }
}
const rowsEq = (r: number, c: number) => `${rep(c, r)} = ${r * c}`, colsEq = (r: number, c: number) => `${rep(r, c)} = ${r * c}`;
const rowsOfS = (x: number, y: number) => `${x} rows of ${y}`;
/** "How many rows are there, and how many are in each row?" */
function rowsOf(rnd: Rnd, level: Level, r: number, c: number): Question {
  const o = rowsOfS;
  const cands = shuffled(rnd, [[o(c, r), `There are ${r} rows going across, with ${c} in each row.`], [o(r + 1, c), `Count the rows again: there are ${r}.`], [o(r, c + 1), `Count one row again: it has ${c}.`], [o(r - 1, c), `Count the rows again: there are ${r}.`], [o(r, c - 1), `Count one row again: it has ${c}.`]]).filter(([x]) => !/^1 rows|of 1$/.test(x));
  return textQ(level, "How many rows are there, and how many are in each row?", o(r, c), cands, `${o(r, c)}. Each row goes across and has ${c}.`, { pic: arr(pick(rnd, ARRT), r, c) });
}
/** "Each row is one number. Which array shows 4 + 4?" (or each column; picture answers, never the same array turned,
 * which shows it the other way). */
function whichArr(rnd: Rnd, level: Level, r: number, c: number, cols = false): Question {
  const t = pick(rnd, ARRT), o = rowsOfS, pics: Record<string, CountPic> = { [o(r, c)]: arr(t, r, c) }, show = (x: number, y: number) => (cols ? rep(x, y) : rep(y, x)), by = cols ? "column" : "row";
  const wrong = [...shuffled(rnd, [[r, c + 1], [r, c - 1], [r + 1, c], [r - 1, c]]), ...shuffled(rnd, [[r + 1, c + 1], [r - 1, c - 1], [r + 1, c - 1], [r - 1, c + 1]])]
    .filter(([x, y]) => x >= 2 && y >= 2 && x <= 5 && y <= 5 && !(x === c && y === r)).slice(0, 3)
    .map(([x, y]) => { pics[o(x, y)] = arr(t, x, y); return [o(x, y), `Its ${by}s show ${show(x, y)}, not ${show(r, c)}.`]; });
  return textQ(level, `Each ${by} is one number. Which array shows ${show(r, c)}?`, o(r, c), wrong, `${o(r, c)}. ${cols ? `${c} columns with ${r} in each` : `${r} rows with ${c} in each`}: ${show(r, c)}.`, { optionPics: pics });
}
/** "Kai says the array shows 4 + 3. What did Kai do wrong?" */
const ERRS = ["Kai added the rows and the number in a row", "Kai left out a row", "Kai added one row too many", "Kai counted one too many in each row"];
const errClaim = (j: number, r: number, c: number) => [`${c} + ${r}`, r > 2 ? rep(c, r - 1) : "", rep(c, r + 1), rep(c + 1, r)][j];
function errArr(rnd: Rnd, level: Level, r: number, c: number): Question {
  const who = pick(rnd, NAMES), claims = [0, 1, 2, 3].map((j) => errClaim(j, r, c)), ok = [0, 1, 2, 3].filter((j) => claims[j] && claims.indexOf(claims[j]) === claims.lastIndexOf(claims[j]) && claims[j] !== rep(c, r) && claims[j] !== rep(r, c));
  const j = pick(rnd, ok), E = ERRS.map((e) => e.replace("Kai", who));
  return textQ(level, `${who} says the array shows ${claims[j]}. What did ${who} do wrong?`, E[j], E.filter((_, k) => k !== j).map((e) => [e, `The array has ${rowsOfS(r, c)}: ${rep(c, r)}. ${claims[j]} ${j === 0 ? "adds the rows to the number in a row" : j === 1 ? `has ${r - 1} rows` : j === 2 ? `has ${r + 1} rows` : `has ${c + 1} in each row`}.`]),
    `${E[j]}. The array has ${rowsOfS(r, c)}: ${rep(c, r)} = ${r * c}.`, { pic: arr(pick(rnd, ARRT), r, c) });
}
/** "Each row has the same number. A card covers 2 rows. How many stars are there in all?" (or the addition sentence). */
function coverArr(rnd: Rnd, level: Level, r: number, c: number, h: number, sentence: boolean): Question {
  const t = pick(rnd, ARRT), pl = nm(t, 2), n = r * c, pre = `Each row has the same number. A card covers ${h} ${h === 1 ? "row" : "rows"}.`, pic = arr(t, r, c, h), seen = r - h;
  if (!sentence) return numQ(level, `${pre} How many ${pl} are there in all?`, n, shuffled(rnd, [[seen * c, `That counts only the rows you can see: ${h} more ${h === 1 ? "is" : "are"} under the card.`], [n + c, `There are ${seen} + ${h} = ${r} rows, not ${r + 1}.`], [n - 1, `${rep(c, r)} = ${n}, not ${n - 1}.`], [n + 1, `${rep(c, r)} = ${n}, not ${n + 1}.`]]), `${n}. ${seen} rows + ${h} under the card = ${r} rows of ${c}: ${rep(c, r)} = ${n}.`, { pic });
  return textQ(level, `${pre} Which addition sentence shows how many ${pl} there are in all?`, rowsEq(r, c), shuffled(rnd, [[rowsEq(seen, c), `That adds only the rows you can see: ${h} more ${h === 1 ? "is" : "are"} under the card.`], [rowsEq(r + 1, c), `There are ${seen} + ${h} = ${r} rows, not ${r + 1}.`], [`${rep(c, r)} = ${n + 1}`, `${rep(c, r)} = ${n}, not ${n + 1}.`], [`${rep(c, seen)} + ${h} = ${seen * c + h}`, `${h} more ${h === 1 ? "row" : "rows"}, not ${h} more ${pl}: add ${c} for each row.`]]),
    `${rowsEq(r, c)}. ${seen} rows + ${h} under the card = ${r} rows of ${c}.`, { pic });
}
/** "Then 1 more row is added. Which addition sentence shows how many stars there are now?" */
function addRow(rnd: Rnd, level: Level, r: number, c: number): Question {
  const t = pick(rnd, ARRT), pl = nm(t, 2);
  return textQ(level, `Then 1 more row is added to the array. Which addition sentence shows how many ${pl} there are now?`, rowsEq(r + 1, c), shuffled(rnd, [[rowsEq(r, c), "That is before the new row came."], [`${rep(c, r)} + 1 = ${r * c + 1}`, `1 more row, not 1 more ${nm(t, 1)}: the new row has ${c}.`], [rowsEq(r, c + 1), `That adds 1 to each row. The new row is one more ${c}.`], [rowsEq(r + 2, c), `That is 2 more rows. Only 1 came: ${r + 1} rows.`]]),
    `${rowsEq(r + 1, c)}. ${r} rows and 1 more make ${r + 1} rows of ${c}.`, { pic: arr(t, r, c) });
}
/** "Mei has 3 rows of 4 stickers. Kai has 2 rows of 5 stickers. Who has more stickers, and how many more?" (more rows or
 * longer rows is not always more). */
function compareArr(rnd: Rnd, level: Level, [r0, r1]: [number, number], [c0, c1]: [number, number], max: number): Question {
  const [A, B] = shuffled(rnd, NAMES).slice(0, 2), w = pick(rnd, BEADS);
  for (;;) {
    const r = int(rnd, r0, r1), c = int(rnd, c0, c1), s = int(rnd, r0, r1), d = int(rnd, c0, c1), n = r * c, m = s * d;
    if (n === m || n > max || m > max || ((r - s) * (n - m) >= 0 && (c - d) * (n - m) >= 0)) continue;
    const [win, lose] = n > m ? [A, B] : [B, A], g = Math.abs(n - m), say = `${A} has ${rep(c, r)} = ${n}, ${B} has ${rep(d, s)} = ${m}`;
    return textQ(level, `${A} has ${rowsOfS(r, c)} ${w}. ${B} has ${rowsOfS(s, d)} ${w}. Who has more ${w}, and how many more?`, `${win}, ${g} more`, shuffled(rnd, [
      [`${lose}, ${g} more`, `${say}. More rows or longer rows is not always more.`], [`${win}, ${g + 1} more`, `${say}: ${Math.max(n, m)} − ${Math.min(n, m)} = ${g}.`], ...(g > 1 ? [[`${win}, ${g - 1} more`, `${say}: ${Math.max(n, m)} − ${Math.min(n, m)} = ${g}.`]] : []), ["They have the same", `${say}: not the same.`]]),
    `${win}, ${g} more. ${say}, and ${Math.max(n, m)} − ${Math.min(n, m)} = ${g}.`);
  }
}
/** "Add the rows of the array. 4 + 4 + ___ = 12" (a missing row), or "___ = 3 + 3 + 3" (the total first). */
function blankArr(rnd: Rnd, level: Level, r: number, c: number, first: boolean): Question {
  const n = r * c, pic = arr(pick(rnd, ARRT), r, c);
  if (first) return eqQ(rnd, level, `___ = ${rep(c, r)}`, [[n - c, "That leaves out a row."], [r + c, "That adds the rows to the number in a row."]], `${r} rows of ${c}.`, "Add the rows of the array.", { pic });
  return eqQ(rnd, level, `${rep(c, r - 1)} + ___ = ${n}`, [[n, "That is the total, not one row."], [r, "That is the number of rows, not the number in a row."]], `Each row has ${c}.`, "Add the rows of the array.", { pic });
}
/** "Which addition sentence does NOT match the array?" (rows and columns both match; the array is not square). */
function notArr(rnd: Rnd, level: Level, r: number, c: number): Question {
  const n = r * c, ok = shuffled(rnd, [[rowsEq(r, c), "It matches: it adds the rows."], [colsEq(r, c), "It matches: it adds the columns."], [`${n} = ${rep(c, r)}`, "It matches: it adds the rows, with the total first."], [`${n} = ${rep(r, c)}`, "It matches: it adds the columns, with the total first."]]);
  const [right, why_] = pick(rnd, [[`${c} + ${r} = ${c + r}`, "It adds the number of rows and the number in a row, not the things in the array."], [`${rep(c, r + 1)} = ${c * (r + 1)}`, `It adds ${r + 1} rows, but the array has ${r}.`], [`${rep(r, c + 1)} = ${r * (c + 1)}`, `It adds ${c + 1} columns, but the array has ${c}.`]]);
  return textQ(level, "Which addition sentence does NOT match the array?", right, ok, `${right}. ${why_}`, { pic: arr(pick(rnd, ARRT), r, c) });
}
/** "Kai writes 4 + 3 = 7 for the array. Which addition sentence is right?" (the columns' sentence is never an answer). */
function fixSent(rnd: Rnd, level: Level, r: number, c: number): Question {
  const who = pick(rnd, NAMES), n = r * c, bad = shuffled(rnd, [[`${c} + ${r} = ${c + r}`, "adds the number of rows and the number in a row"], [`${rep(c, r)} = ${n + 1}`, "is not true"], [rowsEq(r + 1, c), `adds ${r + 1} rows`]]), [kai, how] = bad[0];
  return textQ(level, `${who} writes ${kai} for the array. Which addition sentence is right?`, rowsEq(r, c), [[kai, `That is ${who}'s sentence: it ${how}.`], ...bad.slice(1).map(([o, h]) => [o, `It ${h}. The array has ${rowsOfS(r, c)}.`]), [rowsEq(r, c + 1), `Each row has ${c}, not ${c + 1}.`]],
    `${rowsEq(r, c)}. The array has ${rowsOfS(r, c)}.`, { pic: arr(pick(rnd, ARRT), r, c) });
}
/** "Add the rows: 3 + 3 = 6. Which addition sentence adds the columns?" (or the other way). */
function otherWay(rnd: Rnd, level: Level, r: number, c: number, fromCols: boolean): Question {
  const given = fromCols ? colsEq(r, c) : rowsEq(r, c), right = fromCols ? rowsEq(r, c) : colsEq(r, c), [a, k] = fromCols ? [c, r] : [r, c], by = fromCols ? "row" : "column";
  const cands = shuffled(rnd, [[given, `That adds the ${fromCols ? "columns" : "rows"} again. Add the ${by}s: ${right}.`], [`${rep(a, k + 1)} = ${a * (k + 1)}`, `That is one ${by} too many: there are ${k} ${by}s.`], ...(k > 2 ? [[`${rep(a, k - 1)} = ${a * (k - 1)}`, `That is one ${by} too few: there are ${k} ${by}s.`]] : []), [`${rep(a, k)} = ${r * c + 1}`, `${rep(a, k)} = ${r * c}, not ${r * c + 1}.`]]);
  return textQ(level, `Add the ${fromCols ? "columns" : "rows"}: ${given}. Which addition sentence adds the ${by}s?`, right, cands, `${right}. ${k} ${by}s of ${a}: the same total, ${r * c}.`, { pic: arr(pick(rnd, ARRT), r, c) });
}
/** "Which two addition sentences both match the array?" */
function twoWays(rnd: Rnd, level: Level, r: number, c: number): Question {
  const n = r * c, R = rowsEq(r, c), K = colsEq(r, c), s = (x: string, y: string) => `${x} and ${y}`;
  const cands = shuffled(rnd, [[s(R, `${rep(r, c + 1)} = ${r * (c + 1)}`), `The second one adds ${c + 1} columns, but there are ${c}.`], [s(`${rep(c, r + 1)} = ${c * (r + 1)}`, K), `The first one adds ${r + 1} rows, but there are ${r}.`], [s(R, `${c} + ${r} = ${c + r}`), "The second one adds the number of rows and the number in a row."], [s(`${rep(c, r)} = ${n + 1}`, K), `The first one is not true: ${rep(c, r)} = ${n}.`]]);
  return textQ(level, "Which two addition sentences both match the array?", s(R, K), cands, `${s(R, K)}. The rows and the columns give the same total, ${n}.`, { pic: arr(pick(rnd, ARRT), r, c) });
}
/** "Which array has rows that make 4 + 4 and columns that make 2 + 2 + 2 + 2?" (picture answers). */
function bothArr(rnd: Rnd, level: Level, r: number, c: number): Question {
  const t = pick(rnd, ARRT), o = rowsOfS, pics: Record<string, CountPic> = { [o(r, c)]: arr(t, r, c) };
  const wrong = [[c, r], ...shuffled(rnd, [[r, c + 1], [r, c - 1], [r + 1, c], [r - 1, c]])].filter(([x, y]) => x >= 2 && y >= 2 && x <= 5 && y <= 5 && !(x === r && y === c)).slice(0, 3)
    .map(([x, y]) => { pics[o(x, y)] = arr(t, x, y); return [o(x, y), `Its rows make ${rep(y, x)} and its columns make ${rep(x, y)}.`]; });
  return textQ(level, `Which array has rows that make ${rep(c, r)} and columns that make ${rep(r, c)}?`, o(r, c), wrong, `${o(r, c)}. ${r} rows of ${c}, and ${c} columns of ${r}.`, { optionPics: pics });
}
/** "An array has 3 rows of 4. Which addition sentence adds its columns?" */
function colsNoPic(rnd: Rnd, level: Level, r: number, c: number): Question {
  return textQ(level, `An array has ${r} rows of ${c}. Which addition sentence adds its columns?`, colsEq(r, c), shuffled(rnd, [[rowsEq(r, c), "That adds the rows. Each column has one thing from each row."], [`${rep(r, r)} = ${r * r}`, `There are ${c} columns, one for each thing in a row, not ${r}.`], [`${rep(c, c)} = ${c * c}`, `Each column has ${r}, one from each row, not ${c}.`], [`${rep(r, c)} = ${r * c + 1}`, `${rep(r, c)} = ${r * c}, not ${r * c + 1}.`]]), `${colsEq(r, c)}. ${c} columns, each with one thing from each of the ${r} rows.`);
}
/** "An array has 5 rows and 20 stars in all. Which addition sentence adds its rows?" */
function rowsFromTotal(rnd: Rnd, level: Level, r: number, c: number): Question {
  const t = pick(rnd, ARRT), n = r * c;
  return textQ(level, `An array has ${r} rows and ${n} ${nm(t, 2)} in all. Which addition sentence adds its rows?`, rowsEq(r, c), shuffled(rnd, [[colsEq(r, c), `That adds the columns: it has ${c} numbers, but there are ${r} rows.`], [`${rep(c, r - 1)} = ${c * (r - 1)}`, `That adds ${r - 1} rows, and ${c * (r - 1)} is not ${n}.`], [`${rep(c + 1, r)} = ${(c + 1) * r}`, `That makes ${(c + 1) * r}, not ${n}: each row has ${c}.`], [`${rep(r, r)} = ${r * r}`, `That makes ${r * r}, not ${n}: each row has ${c}.`]].filter(([x]) => x !== rowsEq(r, c))), `${rowsEq(r, c)}. ${r} rows of ${c} make ${n}.`);
}

// ---- 2-4: stories with arrays ----
const ROWS_OF = ["chairs", "flower pots", "desks", "cupcakes", "lanterns", "kites", "apples"];
/** "Mei puts chairs in 4 rows. Each row has 5 chairs. How many chairs are there in all?" */
function storyTotal(rnd: Rnd, level: Level, r: number, c: number): Question {
  const who = pick(rnd, NAMES), w = pick(rnd, ROWS_OF), n = r * c;
  return numQ(level, `${who} puts ${w} in ${r} rows. Each row has ${c} ${w}. How many ${w} are there in all?`, n, shuffled(rnd, [[r + c, `That adds the number of rows and the number in a row. Add ${r} rows of ${c}: ${rep(c, r)}.`], [n - c, `That leaves out a row: ${rep(c, r)} = ${n}.`], [n + c, `That adds a row too many: ${rep(c, r)} = ${n}.`], [n + 1, `${rep(c, r)} = ${n}, not ${n + 1}.`]]), `${n}. ${rep(c, r)} = ${n}.`);
}
/** "Kai puts 20 chairs in rows of 5. How many rows does Kai make?" */
function rowsStory(rnd: Rnd, level: Level, r: number, c: number): Question {
  const who = pick(rnd, NAMES), w = pick(rnd, ROWS_OF), n = r * c;
  return numQ(level, `${who} puts ${n} ${w} in rows of ${c}. How many rows does ${who} make?`, r, [...(c !== r ? [[c, `${c} is the number in each row. ${rep(c, r)} = ${n}: ${r} rows.`]] : []), ...shuffled(rnd, [r + 1, r - 1, r + 2, r - 2, r + 3]).filter((x) => x >= 2).map((x) => [x, `${x} rows of ${c} make ${rep(c, x)} = ${x * c}, not ${n}.`])], `${r}. ${rep(c, r)} = ${n}.`);
}
/** "There are 4 rows of 5 chairs. Mei takes away 3 chairs. How many chairs are left?" (or brings more). */
function changeStory(rnd: Rnd, level: Level, r: number, c: number, k: number, more: boolean): Question {
  const who = pick(rnd, NAMES), w = pick(rnd, ROWS_OF), n = r * c, m = more ? n + k : n - k, sign = more ? "+" : M;
  return numQ(level, `There are ${r} rows of ${c} ${w}. ${who} ${more ? "brings" : "takes away"} ${k} ${more ? "more " : ""}${w}. How many ${w} are ${more ? "there now" : "left"}?`, m, shuffled(rnd, [
    [n, `${n} were in the rows. Then ${k} ${more ? "more came" : "were taken"}: ${n} ${sign} ${k} = ${m}.`], [more ? n - k : n + k, `${more ? "More came: add" : "Some were taken: take away"} ${k}. ${n} ${sign} ${k} = ${m}.`], [r + c + (more ? k : -k), `${r} rows of ${c} is ${rep(c, r)} = ${n}, not ${r} + ${c}.`], [m + 1, `${n} ${sign} ${k} = ${m}, not ${m + 1}.`], [m - 1, `${n} ${sign} ${k} = ${m}, not ${m - 1}.`]]),
  `${m}. ${rep(c, r)} = ${n}, and ${n} ${sign} ${k} = ${m}.`);
}
/** "Mei has 2 rows of 5 stickers and 3 rows of 4 stickers. How many stickers does Mei have in all?" */
function twoArrStory(rnd: Rnd, level: Level, [r, c]: [number, number], [s, d]: [number, number]): Question {
  const who = pick(rnd, NAMES), w = pick(rnd, BEADS), n = r * c, m = s * d, t = n + m;
  return numQ(level, `${who} has ${rowsOfS(r, c)} ${w} and ${rowsOfS(s, d)} ${w}. How many ${w} does ${who} have in all?`, t, shuffled(rnd, [[n, `That is only the ${rowsOfS(r, c)}. Add the ${rowsOfS(s, d)}: ${m} more.`], [m, `That is only the ${rowsOfS(s, d)}. Add the ${rowsOfS(r, c)}: ${n} more.`], [r + c + s + d, "That adds the rows and the numbers in a row. Add each array first."], [t + 1, `${n} + ${m} = ${t}, not ${t + 1}.`], [t - 1, `${n} + ${m} = ${t}, not ${t - 1}.`]]),
    `${t}. ${rep(c, r)} = ${n}, ${rep(d, s)} = ${m}, and ${n} + ${m} = ${t}.`);
}
/** "There are 3 rows of 4 chairs and 2 more chairs. Which addition sentence shows how many chairs there are?" */
function storySent(rnd: Rnd, level: Level, r: number, c: number, k: number): Question {
  const w = pick(rnd, ROWS_OF), n = r * c, t = n + k;
  return textQ(level, `There are ${rowsOfS(r, c)} ${w} and ${k} more ${w}. Which addition sentence shows how many ${w} there are?`, `${rep(c, r)} + ${k} = ${t}`, shuffled(rnd, [[rowsEq(r, c), `That leaves out the ${k} more.`], [`${rep(c, r + 1)} = ${c * (r + 1)}`, `The ${k} more are not a row of ${c}: add ${k}.`], [`${r} + ${c} + ${k} = ${r + c + k}`, `That adds the number of rows and the number in a row. ${rowsOfS(r, c)} is ${rep(c, r)}.`], [`${rep(c, r)} + ${k} = ${t + 1}`, `${rep(c, r)} + ${k} = ${t}, not ${t + 1}.`]]),
    `${rep(c, r)} + ${k} = ${t}. ${rowsOfS(r, c)} and ${k} more.`);
}

const T2 = {
  shapesPar: (rnd: Rnd): Question[] => six((i, level) => {
    const t = pick(rnd, SHAPES);
    switch (i) {
      case 0: { const n = int(rnd, 8, 13); return canPair(rnd, level, t, n, pairsPic(t, n)); }
      case 1: { const n = int(rnd, 8, 13); return picDouble(rnd, level, t, n, pairsPic(t, n)); }
      case 2: return countPar(rnd, level, t, int(rnd, 11, 16));
      case 3: { const n = int(rnd, 11, 16); return picDouble(rnd, level, t, n, scat(rnd, many(n, t))); }
      case 4: { const a = int(rnd, 5, 11), b = int(rnd, 5, Math.min(11, 20 - a)); return kindPar(rnd, level, pk(rnd), a, b); }
      default: { const a = int(rnd, 5, 11), b = int(rnd, 5, Math.min(11, 20 - a)); return allPar(rnd, level, a, b); }
    }
  }),
  numbersPar: (rnd: Rnd): Question[] => six((i, level) => {
    switch (i) {
      case 0: return bothPar(rnd, level, pk(rnd), 2, 20);
      case 1: return selectPar(rnd, level, pk(rnd), 6, 1, 20);
      case 2: return parAnd(rnd, level, pk(rnd), rnd() < 0.5, int(rnd, 9, 14));
      case 3: return claimPar(rnd, level, int(rnd, 11, 19));
      case 4: return riddle(rnd, level, pk(rnd), int(rnd, 8, 15));
      default: { const a = int(rnd, 2, 9); return countBetween(rnd, level, pk(rnd), a, a + int(rnd, 8, 11)); }
    }
  }),
  sumsPar: (rnd: Rnd): Question[] => six((i, level) => {
    switch (i) {
      case 0: return equalSum(rnd, level, 2 * int(rnd, 4, 7));
      case 1: return twoRows(rnd, level, 2 * int(rnd, 3, 6));
      case 2: return doublePlus1(rnd, level, 2 * int(rnd, 5, 8) + 1);
      case 3: return blankPar(rnd, level, int(rnd, 3, 9), pk(rnd));
      case 4: { for (;;) { const a = int(rnd, 5, 11), b = int(rnd, 5, 11); if (a !== b && (a + b) % 2 === 0 && a + b <= 20) return twoColours(rnd, level, a, b); } }
      default: return ruleQ(rnd, level, int(rnd, 0, 3));
    }
  }),
  linePar: (rnd: Rnd): Question[] => six((i, level) => {
    switch (i) {
      case 0: return jumps2(rnd, level, int(rnd, 0, 4), int(rnd, 3, 4));
      case 1: return jumps2(rnd, level, int(rnd, 13, 20), int(rnd, 3, 4), true);
      case 2: return jumpCount(rnd, level, int(rnd, 0, 6), int(rnd, 3, 5));
      case 3: return landOn(rnd, level, int(rnd, 14, 20), true, int(rnd, 2, 4));
      case 4: return landOn(rnd, level, int(rnd, 1, 7), false, int(rnd, 4, 6));
      default: return jumpCount(rnd, level, int(rnd, 1, 5), int(rnd, 6, 7));
    }
  }),
  par100: (rnd: Rnd): Question[] => six((i, level) => {
    switch (i) {
      case 0: return digitPar(rnd, level, pk(rnd), int(rnd, 2, 9));
      case 1: return claimTens(rnd, level);
      case 2: return onlyPar(rnd, level, pk(rnd), 40, 99);
      case 3: return extremeTens(rnd, level, pk(rnd), int(rnd, 2, 8), rnd() < 0.5);
      case 4: return onesRiddle(rnd, level);
      default: return tensOnes(rnd, level, pk(rnd));
    }
  }),
  select100: (rnd: Rnd): Question[] => six((i, level) => {
    switch (i) {
      case 0: return bothPar(rnd, level, "even", 21, 69);
      case 1: return bothPar(rnd, level, "odd", 21, 69);
      case 2: return selectPar(rnd, level, "even", 6, 20, 79);
      case 3: return selectPar(rnd, level, "odd", 6, 20, 79);
      case 4: return howManyPar(rnd, level, pk(rnd), 7, 10, 99);
      default: return selectPar(rnd, level, pk(rnd), 7, 40, 100);
    }
  }),
  beforeAfter: (rnd: Rnd): Question[] => six((i, level) => {
    switch (i) {
      case 0: return kthPar(rnd, level, pk(rnd), int(rnd, 10, 45), 2, false);
      case 1: return kthPar(rnd, level, pk(rnd), int(rnd, 15, 50), 2, true);
      case 2: return kthPar(rnd, level, pk(rnd), 10 * int(rnd, 4, 8) + int(rnd, 5, 9), 3, false);
      case 3: return kthPar(rnd, level, pk(rnd), 10 * int(rnd, 5, 9) + int(rnd, 0, 3), 3, true);
      case 4: return aroundPar(rnd, level, pk(rnd), int(rnd, 50, 97));
      default: { const k = int(rnd, 4, 6), want = pk(rnd); return countSay(rnd, level, want, ofPar(rnd, want, 41, 100 - 2 * k), k); }
    }
  }),
  arrAdd10: (rnd: Rnd): Question[] => six((i, level) => {
    switch (i) {
      case 0: { const [r, c] = dims(rnd, [2, 3], [2, 4], [6, 10]); return whichArr(rnd, level, r, c); }
      case 1: { const [r, c] = dims(rnd, [2, 5], [2, 5], [6, 10]); return rowsOf(rnd, level, r, c); }
      case 2: { const [r, c] = dims(rnd, [2, 5], [2, 4], [6, 10]); return errArr(rnd, level, r, c); }
      case 3: { const [r, c] = dims(rnd, [2, 3], [2, 4], [6, 10]); return whichArr(rnd, level, r, c, true); }
      case 4: { const [r, c] = dims(rnd, [3, 5], [2, 3], [6, 10]); return coverArr(rnd, level, r, c, int(rnd, 1, r - 2), false); }
      default: return compareArr(rnd, level, [2, 5], [2, 5], 10);
    }
  }),
  arrSent10: (rnd: Rnd): Question[] => six((i, level) => {
    switch (i) {
      case 0: { const [r, c] = dims(rnd, [2, 3], [2, 4], [6, 10], true); return blankArr(rnd, level, r, c, false); }
      case 1: { const [r, c] = dims(rnd, [2, 4], [2, 4], [6, 10]); return blankArr(rnd, level, r, c, true); }
      case 2: { const [r, c] = dims(rnd, [2, 5], [2, 5], [6, 10], true); return notArr(rnd, level, r, c); }
      case 3: { const [r, c] = dims(rnd, [2, 4], [2, 4], [6, 10]); return fixSent(rnd, level, r, c); }
      case 4: { const [r, c] = dims(rnd, [3, 5], [2, 3], [6, 10]); return coverArr(rnd, level, r, c, int(rnd, 1, r - 2), true); }
      default: { const [r, c] = dims(rnd, [2, 4], [2, 3], [6, 9]); return addRow(rnd, level, r, c); }
    }
  }),
  arrTwoWays: (rnd: Rnd): Question[] => six((i, level) => {
    switch (i) {
      case 0: return otherWay(rnd, level, 2, int(rnd, 3, 5), false);
      case 1: { const [r, c] = dims(rnd, [3, 4], [2, 3], [6, 10], true); return otherWay(rnd, level, r, c, true); }
      case 2: { const [r, c] = dims(rnd, [2, 4], [2, 4], [6, 12], true); return bothArr(rnd, level, r, c); }
      case 3: { const [r, c] = dims(rnd, [2, 3], [2, 5], [6, 10], true); return twoWays(rnd, level, r, c); }
      case 4: { const [r, c] = dims(rnd, [3, 4], [2, 4], [8, 12], true); return colsNoPic(rnd, level, r, c); }
      default: { const [r, c] = dims(rnd, [3, 4], [3, 5], [12, 15], true); return twoWays(rnd, level, r, c); }
    }
  }),
  arrAdd25: (rnd: Rnd): Question[] => six((i, level) => {
    switch (i) {
      case 0: { const [r, c] = dims(rnd, [2, 3], [3, 5], [9, 15]); return whichArr(rnd, level, r, c); }
      case 1: { const [r, c] = dims(rnd, [3, 4], [3, 5], [9, 20]); return rowsOf(rnd, level, r, c); }
      case 2: { const [r, c] = dims(rnd, [3, 5], [3, 5], [12, 25]); return errArr(rnd, level, r, c); }
      case 3: { const [r, c] = dims(rnd, [3, 4], [3, 4], [9, 16]); return whichArr(rnd, level, r, c, true); }
      case 4: { const [r, c] = dims(rnd, [4, 5], [3, 5], [12, 25]); return coverArr(rnd, level, r, c, int(rnd, 1, 2), false); }
      default: return compareArr(rnd, level, [2, 5], [3, 5], 25);
    }
  }),
  arrStories: (rnd: Rnd): Question[] => six((i, level) => {
    switch (i) {
      case 0: { const [r, c] = dims(rnd, [2, 3], [3, 5], [6, 15]); return storyTotal(rnd, level, r, c); }
      case 1: { const [r, c] = dims(rnd, [2, 3], [2, 5], [6, 15]); return rowsStory(rnd, level, r, c); }
      case 2: { const [r, c] = dims(rnd, [3, 4], [3, 5], [12, 20]); return changeStory(rnd, level, r, c, int(rnd, 2, 5), false); }
      case 3: return compareArr(rnd, level, [2, 5], [2, 5], 20);
      case 4: { const [r, c] = dims(rnd, [3, 5], [3, 5], [12, 20]); return changeStory(rnd, level, r, c, int(rnd, 2, 5), true); }
      default: return twoArrStory(rnd, level, dims(rnd, [2, 3], [3, 5], [6, 15]), dims(rnd, [2, 4], [2, 4], [4, 12]));
    }
  }),
  arrModel: (rnd: Rnd): Question[] => six((i, level) => {
    switch (i) {
      case 0: { const [r, c] = dims(rnd, [2, 3], [3, 5], [9, 15]); return fixSent(rnd, level, r, c); }
      case 1: { const [r, c] = dims(rnd, [3, 4], [3, 5], [12, 20], true); return blankArr(rnd, level, r, c, false); }
      case 2: { const [r, c] = dims(rnd, [3, 5], [3, 5], [12, 20], true); return notArr(rnd, level, r, c); }
      case 3: { const [r, c] = dims(rnd, [3, 4], [3, 5], [12, 20]); return storySent(rnd, level, r, c, int(rnd, 2, 4)); }
      case 4: { const [r, c] = dims(rnd, [4, 5], [3, 5], [12, 25], true); return twoWays(rnd, level, r, c); }
      default: { const [r, c] = dims(rnd, [4, 5], [3, 5], [15, 25], true); return rowsFromTotal(rnd, level, r, c); }
    }
  }),
};

// ---- Topic 2 introductions (examples past every question: numbers above the questions', or other numbers) ----
const EVENODD: IntroPart = { heading: "Even and odd", text: "Put the things in pairs. If none is left over, the number is even: it is a double, like 6 and 6. If 1 is left over, it is odd: a double and 1 more." };
const TURNS: IntroPart = { heading: "Even and odd numbers", text: "Even numbers: 0, 2, 4, 6, 8, 10, 12 and so on. Odd numbers are the ones between them. Even and odd numbers take turns, so even numbers are 2 apart, and odd numbers too." };
const CLUES: IntroPart = { heading: "Clues", text: "Check every clue. Between two numbers leaves out those two numbers. Greater than and less than leave out the number itself." };
const ONES: IntroPart = { heading: "The ones digit", text: "Only the ones digit tells. 0, 2, 4, 6 or 8 means even; 1, 3, 5, 7 or 9 means odd. The tens digit never tells: 30 is even and 31 is odd." };
const EQUAL: IntroPart = { heading: "Two equal numbers", text: "An even number is the sum of two equal numbers. An odd number is two equal numbers and 1 more. Two equal rows hold an even number." };
const SUMS: IntroPart = { heading: "Even and odd sums", text: "Even and even make even. Odd and odd make even too: the two left over make a pair. Even and odd make odd. Three odd numbers make odd: one is left over again." };
const JUMP2: IntroPart = { heading: "Jumps of 2", text: "Jumps of 2, forward or back, from an even number land on even numbers; from an odd number, on odd numbers. Each jump is 2: count the jumps, not the numbers you land on." };
const NEXT: IntroPart = { heading: "Before and after", text: "After an even number, the next even number is 2 more and the next odd number 1 more; after an odd number, the next odd number is 2 more. Then keep counting by 2s. Going back works the same way." };
const ARRAY: IntroPart = { heading: "Arrays", text: "An array has rows going across and columns going down. Each row has the same number. Add that number once for each row to find the total; never add the rows to the number in a row." };
const BOTHWAYS: IntroPart = { heading: "Rows and columns", text: "Add the rows: one number for each row. Add the columns: one number for each column, as many as there are things in a row. Both ways give the same total." };
const HIDDEN: IntroPart = { heading: "Hidden and new rows", text: "A row under a card still counts: every row has the same number. A new row adds one more of that number, not 1." };
const ASTORY: IntroPart = { heading: "Arrays in stories", text: "Find how many rows and how many in each row; add that number once for each row. Then add what comes or take away what goes. To compare, find each total first: more rows is not always more." };

const T2I = {
  shapesPar: [EVENODD, { heading: "Two kinds", text: "Count each kind on its own and think of its pairs. For all the shapes, add the two numbers first." }, ex("24 shells: 12 pairs, none left over: 24 = **12 + 12**, even. 25 shells: 25 = **12 + 12 + 1**, odd.")],
  numbersPar: [TURNS, CLUES, ex("Between 21 and 26 the even numbers are 22 and 24: there are **2**. 23 = 11 + 11 + 1, so 23 is **odd**.")],
  sumsPar: [EQUAL, SUMS, ex("22 = 11 + 11 is **even**. 23 = 11 + 11 + 1 is **odd**. 21 + 23 = 44 is even.")],
  linePar: [JUMP2, TURNS, ex("Jumps of 2 from 31: 33, 35, 37, all **odd**. From 31 to 37 is **3** jumps.")],
  par100: [ONES, CLUES, ex("158 ends in 8: **even**. The greatest odd number with 12 tens is **129**.")],
  select100: [ONES, { heading: "Pick them all", text: "Check the numbers one by one: only the ones digit says even or odd. Count only the numbers that fit, and pick every one of them." }, ex("In 112, 135 and 146 the even ones are **112** and **146**.")],
  beforeAfter: [NEXT, TURNS, ex("The second odd number after 130 is **133**: 131, 133. The even numbers just before and after 141 are **140** and **142**.")],
  arrAdd10: [ARRAY, HIDDEN, ex("3 rows of 7 stars: 7 + 7 + 7 = **21**. With one more row under a card: **28**.")],
  arrSent10: [ARRAY, HIDDEN, { heading: "Addition sentences", text: "Add the number in a row once for each row, then = and the total. The total can be written first too." }, ex("3 rows of 7: 7 + 7 + 7 = **21**, or 21 = 7 + 7 + 7.")],
  arrTwoWays: [BOTHWAYS, ex("2 rows of 7: the rows give 7 + 7 = **14**; the 7 columns of 2 give 14 too.")],
  arrAdd25: [ARRAY, HIDDEN, ex("4 rows of 7 hearts: 7 + 7 + 7 + 7 = **28**. 3 rows of 9 is 27: fewer, though it has longer rows.")],
  arrStories: [ASTORY, ex("Mei puts 21 chairs in rows of 7: 7, 14, 21 is **3** rows. Then 2 more come: **23**.")],
  arrModel: [ARRAY, BOTHWAYS, ASTORY, ex("3 rows of 7 and 2 more: 7 + 7 + 7 + 2 = **23**.")],
};

/** The chapters of Topic 2, in course order. */
export const CHAPTERS: GkChapter[] = [
  C("2.1.1", T2I.shapesPar, T2.shapesPar),
  C("2.1.2", T2I.numbersPar, T2.numbersPar),
  C("2.1.3", T2I.sumsPar, T2.sumsPar),
  C("2.1.4", T2I.linePar, T2.linePar),
  C("2.2.1", T2I.par100, T2.par100),
  C("2.2.2", T2I.select100, T2.select100),
  C("2.2.3", T2I.beforeAfter, T2.beforeAfter),
  C("2.3.1", T2I.arrAdd10, T2.arrAdd10),
  C("2.3.2", T2I.arrSent10, T2.arrSent10),
  C("2.3.3", T2I.arrTwoWays, T2.arrTwoWays),
  C("2.4.1", T2I.arrAdd25, T2.arrAdd25),
  C("2.4.2", T2I.arrStories, T2.arrStories),
  C("2.5.1", T2I.arrModel, T2.arrModel),
];
