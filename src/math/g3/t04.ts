// Math mode M9, Grade 3 Topic 4
// ==== Topic 4: Use Multiplication to Divide: Division Facts. Grade 2 Topic 16 shares things up to 8 × 8; Grade 3 Topic 1
// gives division its meanings (sharing, groups of, arrays, repeated subtraction, number lines) and Topic 3 learns the harder
// multiplication facts. Topic 4 uses the facts to divide (Common Core 3.OA.A.2-4, 3.OA.B.5-6, 3.OA.C.7, 3.OA.D.8-9): fact
// families with arrays and trays (the multiplication that helps, the division with the same numbers, the turned array,
// trays shared again), factors up to 12, the family with only two facts, the number that fits both blanks, a mistaken
// reason put right; dividing by each number from 1 to 10 with its strategy (half, half of half, think of the
// multiplication, take away the 0), its own story, the next fact from a known one, two quotients added, a two-step share;
// true or false (one fact, the false fact, both sides, > and <, the fact family) and sorting by the quotient (a quotient,
// less than, more than, odd, the least, how many); the words sum, difference, product, quotient, factor, addend, dividend
// and divisor; even and odd numbers past 100 (sums and differences, three addends, how many even numbers) and in
// products (odd × odd, the rule for a factor, a row of the table, sums of products); 0 and 1 in division (n ÷ n, n ÷ 1,
// 0 ÷ n, the division that cannot be done) with numbers up to 99; mixed facts, missing numbers in every place, both sides
// worked out, and one- and two-step stories. Grade 3's own story sentences; the introductions use 11s, 12s, 13s and
// numbers past 1000, with no result in bold, so no question is answered there. ====
import type { Thing } from "../../render/art-count";
import { ex, type GkChapter, int, NAMES, pick, type Rnd, shuffled, six } from "../gk";
import type { IntroPart, Level, Question } from "../course";
import { textQ } from "../g1";
import { arr, C, D, gp, M, nm, nq, PICT, re, X } from "./shared";

type Gen = (rnd: Rnd, level: Level) => Question;
const T = (rnd: Rnd) => pick(rnd, PICT);
const P = (t: Thing) => nm(t, 2);
const who = (rnd: Rnd) => pick(rnd, NAMES);
const two = (rnd: Rnd) => shuffled(rnd, NAMES).slice(0, 2);
const other = (rnd: Rnd, lo: number, hi: number, not: number[] = []) => re(() => { const x = int(rnd, lo, hi); return not.includes(x) ? undefined : x; });
const E = (a: number, b: number) => `${a} ${X} ${b}`;
const V = (a: number, b: number) => `${a} ${D} ${b}`;
/** Divisors: Lesson 4-3's facts (2, 3, 4, 5, 10), Lesson 4-4's (6, 7, 8, 9), all of them, and facts up to 5. */
const F = [2, 3, 4, 5, 10], G = [6, 7, 8, 9], A = [2, 3, 4, 5, 6, 7, 8, 9, 10], U5 = [2, 3, 4, 5];

/** How to find (d × q) ÷ d. */
function how(d: number, q: number): string {
  const s = d * q;
  if (d === 1) return `Dividing by 1 keeps the number: ${V(s, 1)} = ${s}.`;
  if (d === 2) return `${V(s, 2)} is half of ${s}: ${q} and ${q} make ${s}.`;
  if (d === 4) return `Half of ${s} is ${s / 2}, and half of ${s / 2} is ${q}.`;
  if (d === 10) return `${E(10, q)} = ${s}: take away the 0 of ${s}, and ${V(s, 10)} = ${q}.`;
  return `Think ${E(d, q)} = ${s}, so ${V(s, d)} = ${q}.`;
}
/** A division fact of S with a quotient from lo to hi. */
const dq = (rnd: Rnd, S: number[], lo: number, hi: number) => { const d = pick(rnd, S), q = int(rnd, lo, hi); return { d, q, s: d * q, e: V(d * q, d) }; };
/** A division fact of S with the quotient q (another divisor each time it can). */
const withQ = (rnd: Rnd, S: number[], q: number) => { const d = pick(rnd, S); return { d, q, s: d * q, e: V(d * q, d) }; };
/** n facts whose texts all differ (undefined to try again). */
const differ = <T extends { e: string }>(l: T[]) => (new Set(l.map((x) => x.e)).size === l.length ? l : undefined);

// ---- 4-1: relate multiplication and division ----
/** "The array shows 4 × 7 = 28. What is 28 ÷ 4?" */
function arDiv(rnd: Rnd, level: Level): Question {
  const t = T(rnd), r = int(rnd, 2, 6), c = other(rnd, 3, 8, [r]), s = r * c, why = `${r} rows of ${c} make ${s}, so ${s} in ${r} equal rows is ${c} in each row: ${V(s, r)} = ${c}.`;
  return nq(level, `The array shows ${E(r, c)} = ${s}. What is ${V(s, r)}?`, c, [[r, `${r} is the number of rows. ${why}`], [s - r, `Do not take ${r} away from ${s}. ${why}`], [s, `${s} is all the ${P(t)}. ${why}`], [c + 1, `${E(r, c + 1)} = ${r * (c + 1)}. ${why}`]], `${c}. ${why}`, { pic: arr(t, r, c) });
}
/** "The array has 42 hearts in 6 equal rows. Which multiplication fact helps you find 42 ÷ 6?" */
function arFact(rnd: Rnd, level: Level): Question {
  const t = T(rnd), r = int(rnd, 3, 7), c = other(rnd, 3, 8, [r]), s = r * c, R = `${E(r, c)} = ${s}`, why = `${R}: ${r} rows of ${c}. So ${V(s, r)} = ${c}.`;
  return textQ(level, `The array has ${s} ${P(t)} in ${r} equal rows. Which multiplication fact helps you find ${V(s, r)}?`, R, [[`${E(r, c + 1)} = ${r * (c + 1)}`, `That product is ${r * (c + 1)}, not ${s}. ${why}`], [`${s} ${M} ${r} = ${s - r}`, `Use a multiplication fact. ${why}`], [`${r} + ${s - r} = ${s}`, `Use a multiplication fact. ${why}`]], `${R}. ${why}`, { pic: arr(t, r, c) });
}
/** "The array shows 5 × 8 = 40. Which division fact uses the same three numbers?" */
function arSame(rnd: Rnd, level: Level): Question {
  const t = T(rnd), r = int(rnd, 3, 7), c = other(rnd, 4, 9, [r]), s = r * c, by = rnd() < 0.5, [d, q] = by ? [r, c] : [c, r], R = `${V(s, d)} = ${q}`, why = `${E(r, c)} = ${s}, so ${V(s, r)} = ${c} and ${V(s, c)} = ${r}.`;
  return textQ(level, `The array shows ${E(r, c)} = ${s}. Which division fact uses the same three numbers?`, R, [[`${V(s, d)} = ${q + 1}`, `${E(d, q + 1)} is ${d * (q + 1)}, not ${s}. ${why}`], [`${V(q, d)} = ${s}`, `Start with the whole, ${s}. ${why}`], [`${s} ${M} ${d} = ${s - d}`, `That is a subtraction. ${why}`]], `${R}. ${why}`, { pic: arr(t, r, c) });
}
/** "The array has 6 rows and 48 stars. 6 × ___ = 48. How many stars are in each row?" */
function arRow(rnd: Rnd, level: Level): Question {
  const t = T(rnd), r = int(rnd, 4, 7), c = other(rnd, 5, 9, [r]), s = r * c, why = `${E(r, c)} = ${s}, so ${V(s, r)} = ${c} in each row.`;
  return nq(level, `The array has ${r} rows and ${s} ${P(t)}. ${r} ${X} ___ = ${s}. How many ${P(t)} are in each row?`, c, [[r, `${r} is the number of rows. ${why}`], [s - r, `Do not take ${r} away from ${s}. ${why}`], [c - 1, `${E(r, c - 1)} = ${r * (c - 1)}. ${why}`], [c + 1, `${E(r, c + 1)} = ${r * (c + 1)}. ${why}`]], `${c}. ${why}`, { pic: arr(t, r, c) });
}
/** "Lea makes an array of 7 rows of 8 cubes. Kai uses the same cubes to make 8 equal rows. How many cubes are in each of Kai's rows?" */
function arTurn(rnd: Rnd, level: Level): Question {
  const [p, k] = two(rnd), r = int(rnd, 6, 9), c = other(rnd, 6, 10, [r]), s = r * c, why = `${p} has ${E(r, c)} = ${s} cubes, and ${V(s, c)} = ${r}: ${c} rows of ${r}.`;
  return nq(level, `${p} makes an array of ${r} rows of ${c} cubes. ${k} uses the same cubes to make ${c} equal rows. How many cubes are in each of ${k}'s rows?`, r, [[c, `${c} is the number of ${k}'s rows. ${why}`], [s - c, `Do not take ${c} away from ${s}. ${why}`], [r + 1, `${E(c, r + 1)} = ${c * (r + 1)}, not ${s}. ${why}`], [r - 1, `${E(c, r - 1)} = ${c * (r - 1)}, not ${s}. ${why}`]], `${r}. ${why}`);
}
/** "An array has 8 columns and 56 stars. How many rows does it have?" */
function arCols(rnd: Rnd, level: Level): Question {
  const t = T(rnd), r = int(rnd, 6, 10), c = other(rnd, 6, 10, [r]), s = r * c, why = `Each row has one ${nm(t, 1)} in each column, so ${c} in each row. ___ ${X} ${c} = ${s}: ${V(s, c)} = ${r} rows.`;
  return nq(level, `An array has ${c} columns and ${s} ${P(t)}. How many rows does it have?`, r, [[c, `${c} is the number of columns. ${why}`], [s - c, `Do not take ${c} away from ${s}. ${why}`], [r + 1, `${r + 1} rows of ${c} are ${(r + 1) * c}. ${why}`], [r - 1, `${r - 1} rows of ${c} are ${(r - 1) * c}. ${why}`]], `${r}. ${why}`);
}

/** One factor 11 or 12, the other from 2 to 10, in either order. */
const big = (rnd: Rnd): [number, number] => { const x = pick(rnd, [11, 12]), y = int(rnd, 3, 10); return rnd() < 0.5 ? [x, y] : [y, x]; };
/** "11 × 7 = 77. What is 77 ÷ 11?" */
function rlDiv(rnd: Rnd, level: Level): Question {
  const [a, b] = big(rnd), s = a * b, why = `${E(a, b)} = ${s}, so ${V(s, a)} = ${b}.`;
  return nq(level, `${E(a, b)} = ${s}. What is ${V(s, a)}?`, b, [[a, `${a} is the number you divide by. ${why}`], [s - a, `Do not take ${a} away from ${s}. ${why}`], [b + 1, `${E(a, b + 1)} = ${a * (b + 1)}. ${why}`], [b - 1, `${E(a, b - 1)} = ${a * (b - 1)}. ${why}`]], `${b}. ${why}`, {}, 160);
}
/** "96 ÷ 8 = 12. Which multiplication fact goes with it?" */
function rlMul(rnd: Rnd, level: Level): Question {
  const [a, b] = big(rnd), s = a * b, R = `${E(a, b)} = ${s}`, why = `${V(s, a)} = ${b} because ${R}.`;
  return textQ(level, `${V(s, a)} = ${b}. Which multiplication fact goes with it?`, R, [[`${E(s, a)} = ${b}`, `${E(s, a)} is ${s * a}. ${why}`], [`${E(a, b + 1)} = ${a * (b + 1)}`, `That fact has ${a * (b + 1)}, not ${s}. ${why}`], [`${a} + ${b} = ${s}`, `${a} + ${b} is ${a + b}. ${why}`]], `${R}. ${why}`);
}
/** "Which fact is NOT in the fact family of 9, 12 and 108?" */
function rlNot(rnd: Rnd, level: Level): Question {
  const [a, b] = big(rnd), s = a * b, R = `${V(s, b)} = ${b}`, fam = [`${E(a, b)} = ${s}`, `${E(b, a)} = ${s}`, `${V(s, a)} = ${b}`, `${V(s, b)} = ${a}`], why = `The family is ${fam.join(", ")}.`;
  return textQ(level, `Which fact is NOT in the fact family of ${Math.min(a, b)}, ${Math.max(a, b)} and ${s}?`, R, shuffled(rnd, fam).map((f): [string, string] => [f, `${f} is true: it is in the family. ${R} is false.`]), `${R}. It is false: ${V(s, b)} = ${a}. ${why}`);
}
/** "___ × 12 = 84. What is 84 ÷ 12?" */
function rlMiss(rnd: Rnd, level: Level): Question {
  const [a, b] = big(rnd), s = a * b, why = `${E(a, b)} = ${s}, so the blank is ${a} and ${V(s, b)} = ${a}.`;
  return nq(level, `___ ${X} ${b} = ${s}. What is ${V(s, b)}?`, a, [[b, `${b} is the number you divide by. ${why}`], [s - b, `Do not take ${b} away from ${s}. ${why}`], [a + 1, `${E(a + 1, b)} = ${(a + 1) * b}. ${why}`], [a - 1, `${E(a - 1, b)} = ${(a - 1) * b}. ${why}`]], `${a}. ${why}`, {}, 160);
}
/** "You know 12 × 7 = 84. What is 84 ÷ 12 + 84 ÷ 7?" */
function rlTwo(rnd: Rnd, level: Level): Question {
  const [a, b] = big(rnd), s = a * b, r = a + b, why = `${V(s, a)} = ${b} and ${V(s, b)} = ${a}. ${b} + ${a} = ${r}.`;
  return nq(level, `You know ${E(a, b)} = ${s}. What is ${V(s, a)} + ${V(s, b)}?`, r, [[s, `Divide ${s}; the two quotients are ${b} and ${a}. ${why}`], [a, `Add the other quotient too. ${why}`], [b, `Add the other quotient too. ${why}`], [r + 2, `${a} + ${b} is ${r}. ${why}`]], `${r}. ${why}`, {}, 160);
}
/** "A box holds 12 eggs. A farm packs 96 eggs into full boxes. How many boxes does it fill?" */
function rlStory(rnd: Rnd, level: Level): Question {
  const egg = rnd() < 0.5, n = egg ? 12 : 11, k = int(rnd, 4, 10), s = n * k, why = `___ ${X} ${n} = ${s}: ${E(k, n)} = ${s}, so ${V(s, n)} = ${k}.`;
  const q = egg ? `A box holds 12 eggs. A farm packs ${s} eggs into full boxes. How many boxes does it fill?` : `A soccer team has 11 players. ${s} players make full teams. How many teams are there?`;
  return nq(level, q, k, [[n, `${n} is the number in each ${egg ? "box" : "team"}. ${why}`], [s - n, `Do not take ${n} away from ${s}. ${why}`], [k + 1, `${k + 1} ${egg ? "boxes" : "teams"} hold ${(k + 1) * n}. ${why}`], [k - 1, `${k - 1} ${egg ? "boxes" : "teams"} hold ${(k - 1) * n}. ${why}`]], `${k}. ${why}`, {}, 160);
}

/** "Complete the fact family: 7 × 8 = 56, 8 × 7 = 56, 56 ÷ 7 = 8, 56 ÷ ___ = 7" */
function rFam(rnd: Rnd, level: Level): Question {
  const a = int(rnd, 3, 9), b = other(rnd, 4, 10, [a]), s = a * b, why = `The family of ${a}, ${b} and ${s} has ${V(s, a)} = ${b} and ${V(s, b)} = ${a}.`;
  return nq(level, `Complete the fact family: ${E(a, b)} = ${s}, ${E(b, a)} = ${s}, ${V(s, a)} = ${b}, ${s} ${D} ___ = ${a}`, b, [[a, `${V(s, a)} is ${b}, not ${a}. ${why}`], [s - a, `Use the numbers of the family. ${why}`], [b + 1, `${E(a, b + 1)} = ${a * (b + 1)}. ${why}`], [b - 1, `${E(a, b - 1)} = ${a * (b - 1)}. ${why}`]], `${b}. ${why}`);
}
/** "Which division fact is in the same fact family as 6 × 9 = 54?" */
function rWhich(rnd: Rnd, level: Level): Question {
  const a = int(rnd, 3, 9), b = other(rnd, 4, 10, [a]), s = a * b, R = `${V(s, a)} = ${b}`, why = `${E(a, b)} = ${s}, so ${R}.`;
  return textQ(level, `Which division fact is in the same fact family as ${E(a, b)} = ${s}?`, R, [[`${V(s, a)} = ${b + 1}`, `${E(a, b + 1)} is ${a * (b + 1)}. ${why}`], [`${V(b, a)} = ${s}`, `Start with the whole, ${s}. ${why}`], [`${V(s - a, a)} = ${b - 1}`, `That fact is true, but ${s - a} is not in this family. ${why}`]], `${R}. ${why}`);
}
/** "Which numbers make a fact family with only two facts?" */
function rTwoOnly(rnd: Rnd, level: Level): Question {
  const n = int(rnd, 3, 10), R = `${n}, ${n} and ${n * n}`, why = `${E(n, n)} = ${n * n} and ${V(n * n, n)} = ${n}: turning the factors gives the same fact again.`;
  const w = re(() => differ([0, 1, 2].map(() => { const a = int(rnd, 2, 9), b = other(rnd, a + 1, 10); return { e: `${a}, ${b} and ${a * b}`, a, b }; })));
  return textQ(level, "Which numbers make a fact family with only two facts?", R, w.map((x): [string, string] => [x.e, `${x.a} and ${x.b} are different, so there are 4 facts: ${E(x.a, x.b)}, ${E(x.b, x.a)}, ${V(x.a * x.b, x.a)}, ${V(x.a * x.b, x.b)}. ${why}`]), `${R}. ${why}`);
}
/** "Which multiplication fact helps you find 63 ÷ 9?" */
function rHelp(rnd: Rnd, level: Level): Question {
  const d = int(rnd, 3, 9), q = other(rnd, 4, 10, [d]), s = d * q, R = `${E(d, q)} = ${s}`, why = `${R}, so ${V(s, d)} = ${q}.`;
  return textQ(level, `Which multiplication fact helps you find ${V(s, d)}?`, R, [[`${E(d, q - 1)} = ${s - d}`, `That product is ${s - d}, not ${s}. ${why}`], [`${s} ${M} ${d} = ${s - d}`, `Use a multiplication fact. ${why}`], [`${d} + ${s - d} = ${s}`, `Use a multiplication fact. ${why}`]], `${R}. ${why}`);
}
/** "What number goes in both blanks? 48 ÷ ___ = 6 and ___ × 6 = 48" */
function rBoth(rnd: Rnd, level: Level): Question {
  const d = int(rnd, 4, 9), q = other(rnd, 4, 10, [d]), s = d * q, why = `${E(d, q)} = ${s}, so ${V(s, d)} = ${q}: ${d} fits both blanks.`;
  return nq(level, `What number goes in both blanks? ${s} ${D} ___ = ${q} and ___ ${X} ${q} = ${s}`, d, [[q, `${q} is already given. ${why}`], [s - q, `Do not take ${q} away from ${s}. ${why}`], [d + 1, `${E(d + 1, q)} = ${(d + 1) * q}. ${why}`], [d - 1, `${E(d - 1, q)} = ${(d - 1) * q}. ${why}`]], `${d}. ${why}`);
}
/** "Kai says 42 ÷ 6 = 8, because 6 × 8 = 42. The multiplication is wrong. What is 42 ÷ 6?" */
function rErr(rnd: Rnd, level: Level): Question {
  const w = who(rnd), d = int(rnd, 6, 9), q = other(rnd, 5, 9, [d]), s = d * q, x = rnd() < 0.5 ? q + 1 : q - 1, why = `${E(d, x)} is ${d * x}, not ${s}. ${E(d, q)} = ${s}, so ${V(s, d)} = ${q}.`;
  return nq(level, `${w} says ${V(s, d)} = ${x}, because ${E(d, x)} = ${s}. The multiplication is wrong. What is ${V(s, d)}?`, q, [[x, `That is ${w}'s mistake. ${why}`], [d, `${d} is the number you divide by. ${why}`], [s - d, `Do not take ${d} away from ${s}. ${why}`], [2 * q - x, `${E(d, 2 * q - x)} = ${d * (2 * q - x)}. ${why}`]], `${q}. ${why}`);
}

/** "5 trays hold 6 stars each: 5 × 6 = 30. What is 30 ÷ 5?" */
function grDiv(rnd: Rnd, level: Level): Question {
  const t = T(rnd), k = int(rnd, 2, 5), n = other(rnd, 3, 8, [k]), s = k * n, why = `${s} shared on ${k} trays is ${n} on each tray: ${V(s, k)} = ${n}.`;
  return nq(level, `${k} trays hold ${n} ${P(t)} each: ${E(k, n)} = ${s}. What is ${V(s, k)}?`, n, [[k, `${k} is the number of trays. ${why}`], [s - k, `Do not take ${k} away from ${s}. ${why}`], [s, `${s} is all the ${P(t)}. ${why}`], [n + 1, `${E(k, n + 1)} = ${k * (n + 1)}. ${why}`]], `${n}. ${why}`, { pic: gp(t, k, n) });
}
/** "30 stars are put in groups of 6. Think ___ × 6 = 30. How many groups are there?" */
function grHow(rnd: Rnd, level: Level): Question {
  const t = T(rnd), n = int(rnd, 3, 9), k = other(rnd, 3, 9, [n]), s = k * n, why = `${E(k, n)} = ${s}, so ${V(s, n)} = ${k} groups.`;
  return nq(level, `${s} ${P(t)} are put in groups of ${n}. Think ___ ${X} ${n} = ${s}. How many groups are there?`, k, [[n, `${n} is the number in each group. ${why}`], [s - n, `Do not take ${n} away from ${s}. ${why}`], [k + 1, `${k + 1} groups of ${n} are ${(k + 1) * n}. ${why}`], [k - 1, `${k - 1} groups of ${n} are ${(k - 1) * n}. ${why}`]], `${k}. ${why}`);
}
/** "There are 6 trays with 4 coins on each. All the coins are shared equally on 4 trays. How many coins are on each tray now?" */
function grSwap(rnd: Rnd, level: Level): Question {
  const t = T(rnd), k = int(rnd, 3, 6), n = other(rnd, 3, 9, [k]), s = k * n, why = `There are ${E(k, n)} = ${s} ${P(t)}, and ${V(s, n)} = ${k}.`;
  return nq(level, `There are ${k} trays with ${n} ${P(t)} on each. All the ${P(t)} are shared equally on ${n} trays. How many ${P(t)} are on each tray now?`, k, [[n, `${n} is the number of trays now. ${why}`], [s - n, `Do not take ${n} away from ${s}. ${why}`], [k + 1, `${n} trays of ${k + 1} are ${n * (k + 1)}. ${why}`], [k - 1, `${n} trays of ${k - 1} are ${n * (k - 1)}. ${why}`]], `${k}. ${why}`, { pic: gp(t, k, n) });
}
/** "7 groups of ___ make 56. What is 56 ÷ 7?" */
function grMiss(rnd: Rnd, level: Level): Question {
  const k = int(rnd, 4, 9), n = other(rnd, 4, 10, [k]), s = k * n, why = `${k} groups of ${n} make ${s}: ${E(k, n)} = ${s}, so ${V(s, k)} = ${n}.`;
  return nq(level, `${k} groups of ___ make ${s}. What is ${V(s, k)}?`, n, [[k, `${k} is the number of groups. ${why}`], [s - k, `Do not take ${k} away from ${s}. ${why}`], [n + 1, `${k} groups of ${n + 1} make ${k * (n + 1)}. ${why}`], [n - 1, `${k} groups of ${n - 1} make ${k * (n - 1)}. ${why}`]], `${n}. ${why}`);
}
/** "42 hearts are on trays, 6 on each tray. One tray is taken away. How many trays are left?" */
function grLess(rnd: Rnd, level: Level): Question {
  const t = T(rnd), n = int(rnd, 6, 9), k = other(rnd, 5, 10, [n]), s = k * n, why = `${V(s, n)} = ${k} trays, and ${k} ${M} 1 = ${k - 1}.`;
  return nq(level, `${s} ${P(t)} are on trays, ${n} on each tray. One tray is taken away. How many trays are left?`, k - 1, [[k, `Take away the one tray. ${why}`], [n - 1, `${n} is the number on each tray. ${why}`], [s - n, `That counts the ${P(t)} left, not the trays. ${why}`], [k + 1, `Take away one tray; do not add one. ${why}`]], `${k - 1}. ${why}`);
}
/** "Kai puts 42 stars in groups of 6. Lea puts 42 stars into 6 equal groups. How many stars are in each of Lea's groups?" */
function grBoth(rnd: Rnd, level: Level): Question {
  const [p, k] = two(rnd), t = T(rnd), d = int(rnd, 6, 9), q = other(rnd, 5, 10, [d]), s = d * q, why = `${V(s, d)} = ${q}: ${p} makes ${q} groups, and each of ${k}'s groups has ${q}.`;
  return nq(level, `${p} puts ${s} ${P(t)} in groups of ${d}. ${k} puts ${s} ${P(t)} into ${d} equal groups. How many ${P(t)} are in each of ${k}'s groups?`, q, [[d, `${d} is the size of ${p}'s groups. ${why}`], [s - d, `Do not take ${d} away from ${s}. ${why}`], [q + 1, `${d} groups of ${q + 1} are ${d * (q + 1)}. ${why}`], [q - 1, `${d} groups of ${q - 1} are ${d * (q - 1)}. ${why}`]], `${q}. ${why}`);
}

// ---- 4-2 to 4-4, 4-6: divide by one number ----
/** "Divide: 24 ÷ 4 = ___" */
const dvFact = (d: number): Gen => (rnd, level) => {
  const q = other(rnd, 2, 7, [d]), s = d * q, why = how(d, q);
  return nq(level, `Divide: ${V(s, d)} = ___`, q, [[s - d, `Do not take ${d} away from ${s}: find how many ${d}s make ${s}. ${why}`], [d, `${d} is the number you divide by. ${why}`], [q + 1, `${E(d, q + 1)} = ${d * (q + 1)}. ${why}`], [q - 1, `${E(d, q - 1)} = ${d * (q - 1)}. ${why}`]], `${q}. ${why}`);
};
/** "Think: 4 × ___ = 28. What is 28 ÷ 4?" */
const dvThink = (d: number): Gen => (rnd, level) => {
  const q = other(rnd, 3, 10, [d]), s = d * q, why = how(d, q);
  return nq(level, `Think: ${d} ${X} ___ = ${s}. What is ${V(s, d)}?`, q, [[s, `${s} is the product; the blank is a factor. ${why}`], [s - d, `Do not take ${d} away from ${s}. ${why}`], [q + 1, `${E(d, q + 1)} = ${d * (q + 1)}. ${why}`], [q - 1, `${E(d, q - 1)} = ${d * (q - 1)}. ${why}`]], `${q}. ${why}`);
};
/** One story per divisor: [question for s, what is counted]. */
const CTX: Record<number, (s: number) => [string, string]> = {
  1: (s) => [`Each vase holds 1 flower. How many vases do ${s} flowers fill?`, "vases"],
  2: (s) => [`Socks come in pairs of 2. How many pairs do ${s} socks make?`, "pairs"],
  3: (s) => [`A tricycle has 3 wheels. The tricycles in a park have ${s} wheels in all. How many tricycles are there?`, "tricycles"],
  4: (s) => [`A car has 4 wheels. The cars in a lot have ${s} wheels in all. How many cars are there?`, "cars"],
  5: (s) => [`A star has 5 points. The stars on a card have ${s} points in all. How many stars are on the card?`, "stars"],
  6: (s) => [`A box holds 6 eggs. How many boxes do ${s} eggs fill?`, "boxes"],
  7: (s) => [`A week has 7 days. How many weeks are in ${s} days?`, "weeks"],
  8: (s) => [`A spider has 8 legs. The spiders in a web have ${s} legs in all. How many spiders are there?`, "spiders"],
  9: (s) => [`A baseball team has 9 players. How many teams do ${s} players make?`, "teams"],
  10: (s) => [`A dime is worth 10 cents. How many dimes make ${s} cents?`, "dimes"],
};
const dvCtx = (d: number): Gen => (rnd, level) => {
  const q = other(rnd, 3, 10, [d]), s = d * q, [Q, what] = CTX[d](s), why = how(d, q);
  return nq(level, Q, q, [[s, `${s} is all of them; find the number of ${what}. ${why}`], [s - d, `Do not take ${d} away from ${s}. ${why}`], [d, `${d} is the number in each one. ${why}`], [q + 1, `${q + 1} ${what} have ${d * (q + 1)}. ${why}`], [q - 1, `${q - 1} ${what} have ${d * (q - 1)}. ${why}`]], `${q}. ${why}`);
};
/** "You know 42 ÷ 7 = 6. What is 49 ÷ 7?" (one group more or less) */
const dvNext = (d: number): Gen => (rnd, level) => {
  const q = other(rnd, 3, 9, [d]), s = d * q, up = rnd() < 0.5, n = up ? q + 1 : q - 1, s2 = d * n, why = `${s2} is one ${d} ${up ? "more" : "less"} than ${s}, so the quotient is one ${up ? "more" : "less"}: ${V(s2, d)} = ${n}.`;
  return nq(level, `You know ${V(s, d)} = ${q}. What is ${V(s2, d)}?`, n, [[q, `That is ${V(s, d)}, the fact you know. ${why}`], [up ? q + d : q - d, `The quotient changes by 1, not by ${d}. ${why}`], [up ? q - 1 : q + 1, `${s2} is ${up ? "more" : "less"} than ${s}, so the quotient is ${up ? "more" : "less"}. ${why}`], [up ? q + 2 : q - 2, `${E(d, up ? q + 2 : q - 2)} = ${d * (up ? q + 2 : q - 2)}. ${why}`]], `${n}. ${why}`);
};
/** "56 cards are shared equally among 7 children. Then each child gives 2 cards to a friend. How many cards does each child have now?" */
const dvLeft = (d: number): Gen => (rnd, level) => {
  const q = other(rnd, 5, 10, [d]), k = other(rnd, 2, q - 2, [d]), s = d * q, why = `${V(s, d)} = ${q} cards each, and ${q} ${M} ${k} = ${q - k}.`;
  return nq(level, `${s} cards are shared equally among ${d} children. Then each child gives ${k} cards to a friend. How many cards does each child have now?`, q - k, [[q, `Take away the ${k} cards given. ${why}`], [q + k, `The cards are given away; do not add them. ${why}`], [d - k, `${d} is the number of children. ${why}`], [q - k - 1, why]], `${q - k}. ${why}`, {}, 120);
};
/** "What is 35 ÷ 7 + 21 ÷ 7?" (the quotients make at most 10) */
const dvSum = (d: number): Gen => (rnd, level) => {
  const [a, b] = re(() => { const a = int(rnd, 2, 7), b = int(rnd, 2, 7); return a !== b && a + b <= 10 ? [a, b] : undefined; }), s1 = d * a, s2 = d * b, r = a + b, why = `${V(s1, d)} = ${a} and ${V(s2, d)} = ${b}. ${a} + ${b} = ${r}.`;
  return nq(level, `What is ${V(s1, d)} + ${V(s2, d)}?`, r, [[a, `Add the second quotient too. ${why}`], [b, `Add the first quotient too. ${why}`], [s1 + s2, `${s1} + ${s2} must be divided by ${d} too. ${why}`], [r + 2, why]], `${r}. ${why}`);
};
/** "Find the missing number: ___ ÷ 1 = 7" */
function d1Whole(rnd: Rnd, level: Level): Question {
  const q = int(rnd, 3, 10), why = `Dividing by 1 keeps the number: ${V(q, 1)} = ${q}.`;
  return nq(level, `Find the missing number: ___ ${D} 1 = ${q}`, q, [[1, `${V(1, 1)} = 1. ${why}`], [q - 1, `${V(q - 1, 1)} = ${q - 1}. ${why}`], [q + 1, `${V(q + 1, 1)} = ${q + 1}. ${why}`]], `${q}. ${why}`);
}
/** "What is 9 ÷ 1 − 6 ÷ 6?" */
function d1Mix(rnd: Rnd, level: Level): Question {
  const a = int(rnd, 4, 10), b = other(rnd, 2, 9, [a]), r = a - 1, why = `${V(a, 1)} = ${a} and ${V(b, b)} = 1. ${a} ${M} 1 = ${r}.`;
  return nq(level, `What is ${V(a, 1)} ${M} ${V(b, b)}?`, r, [[a, `${V(b, b)} is 1, so take away 1. ${why}`], [a - b, `${V(b, b)} is 1, not ${b}. ${why}`], [a + 1, `Take away 1; do not add it. ${why}`]], `${r}. ${why}`);
}

// ---- true or false ----
/** "True or false? 28 ÷ 4 = 6" (or a product): answered "True" or "False, it is 7". */
function tfSay(rnd: Rnd, level: Level, e: string, val: number, near: number[], why: string): Question {
  const bad = shuffled(rnd, [...new Set(near.filter((x) => x !== val && x > 0))]), ok = rnd() < 0.5, said = ok ? val : bad[0];
  const R = ok ? "True" : `False, it is ${val}`, rest = bad.filter((x) => x !== said);
  const cands: [string, string][] = ok ? rest.map((x) => [`False, it is ${x}`, `${e} = ${val}: it is true. ${why}`]) : [["True", `${e} is not ${said}. ${why}`], ...rest.map((x): [string, string] => [`False, it is ${x}`, `It is false, but ${e} is not ${x}. ${why}`])];
  return textQ(level, `True or false? ${e} = ${said}`, R, cands, `${R}. ${why}`);
}
const tfDiv = (S: number[], lo: number, hi: number): Gen => (rnd, level) => {
  const { d, q, s, e } = re(() => { const x = dq(rnd, S, lo, hi); return x.q !== x.d ? x : undefined; });
  return tfSay(rnd, level, e, q, [q + 1, q - 1, q + 2, d, s - d], how(d, q));
};
const tfMul = (S: number[], lo: number, hi: number): Gen => (rnd, level) => {
  const { d, q, s } = re(() => { const x = dq(rnd, S, lo, hi); return x.q !== x.d ? x : undefined; }), e = rnd() < 0.5 ? E(d, q) : E(q, d);
  return tfSay(rnd, level, e, s, [s + d, s - d, s + q, s - q, d + q], `${E(d, q)} = ${s}: ${d} groups of ${q}.`);
};
/** A fact as text with its value and a false copy: a division, or a product when mul. */
const anyFact = (rnd: Rnd, S: number[], lo: number, hi: number, mul: boolean) => {
  const { d, q, s } = dq(rnd, S, lo, hi);
  return mul && rnd() < 0.5 ? { e: `${E(d, q)} = ${s}`, bad: `${E(d, q)} = ${s + (rnd() < 0.5 ? d : -d)}` } : { e: `${V(s, d)} = ${q}`, bad: `${V(s, d)} = ${q + (q > 1 && rnd() < 0.5 ? -1 : 1)}` };
};
/** "Three of these facts are true. Which fact is false?" */
const tfFalse = (S: number[], lo: number, hi: number, mul: boolean): Gen => (rnd, level) => {
  const l = re(() => differ([0, 1, 2, 3].map(() => anyFact(rnd, S, lo, hi, mul)))), R = l[0].bad, fix = l[0].e;
  return textQ(level, "Three of these facts are true. Which fact is false?", R, l.slice(1).map((f): [string, string] => [f.e, `${f.e} is true. ${R} is false: ${fix}.`]), `${R}. It is false: ${fix}.`);
};
/** "Which number sentence is true? Work out both sides." (24 ÷ 4 = 18 ÷ 3) */
const tfEqual = (S: number[], lo: number, hi: number): Gen => (rnd, level) => {
  const [d1, d2] = shuffled(rnd, S).slice(0, 2), q = int(rnd, lo + 1, hi), R = `${V(d1 * q, d1)} = ${V(d2 * q, d2)}`;
  const w = [q + 1, q - 1, q + 2].map((x): [string, string] => [`${V(d1 * q, d1)} = ${V(d2 * x, d2)}`, `${V(d1 * q, d1)} = ${q}, but the other side is ${x}. ${R}: both are ${q}.`]);
  return textQ(level, "Which number sentence is true? Work out both sides.", R, w, `${R}. Both are ${q}.`);
};
/** "Which comparison is true?" (two quotients, > or <) */
const tfCmp = (S: number[], lo: number, hi: number): Gen => (rnd, level) => {
  const l = re(() => {
    const ps = [0, 1, 2, 3].map(() => [dq(rnd, S, lo, hi), dq(rnd, S, lo, hi)]);
    if (ps.some(([x, y]) => x.q === y.q || Math.abs(x.q - y.q) > 3) || new Set(ps.flatMap((p) => p.map((x) => x.e))).size < 7) return undefined;
    return ps.map(([x, y], i) => ({ s: `${x.e} ${(i === 0) === (x.q > y.q) ? ">" : "<"} ${y.e}`, x, y }));
  });
  const tell = (o: (typeof l)[0]) => `${o.x.e} = ${o.x.q} and ${o.y.e} = ${o.y.q}, so ${o.x.q} ${o.x.q > o.y.q ? ">" : "<"} ${o.y.q}.`;
  return textQ(level, "Which comparison is true?", l[0].s, l.slice(1).map((o): [string, string] => [o.s, `It is false: ${tell(o)}`]), `${l[0].s}. ${tell(l[0])}`);
};
/** "Which number sentence is true? Think of the fact family." (54 ÷ 9 = 6) */
const tfFam = (S: number[], lo: number, hi: number): Gen => (rnd, level) => {
  const { d, q, s } = re(() => { const x = dq(rnd, S, lo, hi); return x.q !== x.d && x.q > 1 ? x : undefined; }), R = `${V(s, q)} = ${d}`, why = `${E(d, q)} = ${s}, so ${V(s, d)} = ${q} and ${R}.`;
  return textQ(level, "Which number sentence is true? Think of the fact family.", R, [[`${V(s, d)} = ${q + 1}`, `${E(d, q + 1)} is ${d * (q + 1)}. ${why}`], [`${V(q, d)} = ${s}`, `Start with the whole, ${s}. ${why}`], [`${E(s, d)} = ${q}`, `${E(s, d)} is ${s * d}. ${why}`]], `${R}. ${why}`);
};

// ---- sorting by the quotient ----
/** 'Which fact belongs in the box "Quotient is 6"?' */
const srtIs = (S: number[]): Gen => (rnd, level) => {
  const q = int(rnd, 3, 8), [r, ...w] = re(() => differ([withQ(rnd, S, q), withQ(rnd, S, q + 1), withQ(rnd, S, q - 1), withQ(rnd, S, pick(rnd, [q + 2, q - 2]))]));
  return textQ(level, `Which fact belongs in the box "Quotient is ${q}"?`, r.e, w.map((x): [string, string] => [x.e, `${x.e} = ${x.q}, not ${q}. ${r.e} = ${q}.`]), `${r.e}. ${r.e} = ${q}.`);
};
/** 'Which fact belongs in the box "Quotient less than 5"?' */
const srtLess = (S: number[]): Gen => (rnd, level) => {
  const t = int(rnd, 4, 7), [r, ...w] = re(() => differ([withQ(rnd, S, int(rnd, 2, t - 1)), ...[0, 1, 2].map(() => withQ(rnd, S, int(rnd, t, Math.min(10, t + 3))))]));
  return textQ(level, `Which fact belongs in the box "Quotient less than ${t}"?`, r.e, w.map((x): [string, string] => [x.e, `${x.e} = ${x.q}, not less than ${t}. ${r.e} = ${r.q}.`]), `${r.e}. ${r.e} = ${r.q}, less than ${t}.`);
};
/** 'Three facts belong in the box "Quotient more than 5". Which fact does not?' */
const srtNot = (S: number[]): Gen => (rnd, level) => {
  const t = int(rnd, 4, 7), [r, ...w] = re(() => differ([withQ(rnd, S, int(rnd, t - 1, t)), ...[0, 1, 2].map(() => withQ(rnd, S, int(rnd, t + 1, Math.min(10, t + 4))))]));
  return textQ(level, `Three facts belong in the box "Quotient more than ${t}". Which fact does not?`, r.e, w.map((x): [string, string] => [x.e, `${x.e} = ${x.q}, more than ${t}: it belongs. ${r.e} = ${r.q}, ${r.q === t ? "not more than" : "less than"} ${t}.`]), `${r.e}. ${r.e} = ${r.q}, ${r.q === t ? "not more than" : "less than"} ${t}.`);
};
/** 'Which fact belongs in the box "Odd quotient"?' */
const srtOdd = (S: number[]): Gen => (rnd, level) => {
  const [r, ...w] = re(() => differ([withQ(rnd, S, pick(rnd, [3, 5, 7, 9])), ...[0, 1, 2].map(() => withQ(rnd, S, pick(rnd, [2, 4, 6, 8, 10])))]));
  return textQ(level, 'Which fact belongs in the box "Odd quotient"?', r.e, w.map((x): [string, string] => [x.e, `${x.e} = ${x.q}, an even number. ${r.e} = ${r.q}.`]), `${r.e}. ${r.e} = ${r.q}, an odd number.`);
};
/** "Put the facts in order from the least quotient to the greatest. Which fact comes first?" */
const srtFirst = (S: number[]): Gen => (rnd, level) => {
  const l = re(() => { const l = differ([0, 1, 2, 3].map(() => dq(rnd, S, 2, 10))); return l && new Set(l.map((x) => x.q)).size === 4 && Math.max(...l.map((x) => x.q)) - Math.min(...l.map((x) => x.q)) <= 5 ? l.sort((x, y) => x.q - y.q) : undefined; });
  const all = l.map((x) => `${x.e} = ${x.q}`).join(", ");
  return textQ(level, "Put the facts in order from the least quotient to the greatest. Which fact comes first?", l[0].e, l.slice(1).map((x): [string, string] => [x.e, `${x.e} = ${x.q}, more than ${l[0].q}. Work out each quotient: ${all}.`]), `${l[0].e}. ${all}.`);
};
/** "How many of these facts have a quotient of 6? 36 ÷ 6, 42 ÷ 7, 35 ÷ 5, 30 ÷ 5, 48 ÷ 6, 28 ÷ 4" */
const srtCount = (S: number[]): Gen => (rnd, level) => {
  const [q, list, c] = re(() => {
    const q = int(rnd, 3, 9), c = int(rnd, 2, Math.min(4, S.length)), yes = shuffled(rnd, S).slice(0, c).map((d) => ({ e: V(d * q, d), q })), no = [0, 1, 2, 3].slice(0, 6 - c).map(() => withQ(rnd, S, other(rnd, Math.max(2, q - 3), Math.min(10, q + 3), [q])));
    const l = differ([...yes, ...no]);
    return l ? [q, shuffled(rnd, l), c] as const : undefined;
  });
  const why = `${list.filter((x) => x.q === q).map((x) => x.e).join(", ")}: ${c} facts have a quotient of ${q}.`;
  return nq(level, `How many of these facts have a quotient of ${q}? ${list.map((x) => x.e).join(", ")}`, c, [[6 - c, `That counts the facts that do not. ${why}`], [c + 1, `One fact too many. ${why}`], [c - 1, `One fact was missed. ${why}`], [6, `Not every fact has a quotient of ${q}. ${why}`]], `${c}. ${why}`);
};

// ---- 4-2: the words ----
const RES: Record<string, [string, (a: number, b: number) => number]> = { "+": ["the sum", (a, b) => a + b], [M]: ["the difference", (a, b) => a - b], [X]: ["the product", (a, b) => a * b], [D]: ["the quotient", (a, b) => a / b] };
/** An addition, subtraction, multiplication or division with its numbers. */
function sent(rnd: Rnd, op: string): [number, number, number] {
  if (op === "+") { const a = int(rnd, 21, 68), b = int(rnd, 12, 29); return [a, b, a + b]; }
  if (op === M) { const a = int(rnd, 41, 98), b = int(rnd, 12, 29); return [a, b, a - b]; }
  const a = int(rnd, 3, 9), b = other(rnd, 4, 10, [a]);
  return op === X ? [a, b, a * b] : [a * b, a, b];
}
/** "In 42 ÷ 6 = 7, what is 7 called?" */
function tmName(rnd: Rnd, level: Level): Question {
  const op = pick(rnd, Object.keys(RES)), [a, b, c] = sent(rnd, op), name = RES[op][0], s = `${a} ${op} ${b} = ${c}`;
  const why = `The answer of + is the sum, of ${M} the difference, of ${X} the product and of ${D} the quotient.`;
  return textQ(level, `In ${s}, what is ${c} called?`, name, Object.values(RES).filter(([n]) => n !== name).map(([n]): [string, string] => [n, `${c} is the answer of ${op === "+" ? "an addition" : op === M ? "a subtraction" : op === X ? "a multiplication" : "a division"}. ${why}`]), `${name}. ${why}`);
}
/** "In 56 ÷ 7 = 8, what is 56 called?" */
function tmPart(rnd: Rnd, level: Level): Question {
  const op = pick(rnd, ["+", X, D, D]), [a, b, c] = sent(rnd, op), s = `${a} ${op} ${b} = ${c}`, i = int(rnd, 0, 1), n = [a, b][i];
  const [R, w, why] = op === "+" ? ["an addend", ["the sum", "a factor", "the difference"], `In ${s}, ${a} and ${b} are addends and ${c} is the sum.`]
    : op === X ? ["a factor", ["the product", "an addend", "the divisor"], `In ${s}, ${a} and ${b} are factors and ${c} is the product.`]
    : [i ? "the divisor" : "the dividend", [i ? "the dividend" : "the divisor", "the quotient", "the product"], `In ${s}, ${a} is the dividend, ${b} the divisor and ${c} the quotient.`];
  return textQ(level, `In ${s}, what is ${n} called?`, R, w.map((x): [string, string] => [x, why]), `${R}. ${why}`);
}
/** "What is the product of 6 and 8?" */
function tmProd(rnd: Rnd, level: Level): Question {
  const a = int(rnd, 3, 9), b = other(rnd, 4, 10, [a]), p = a * b, why = `The product is the answer of ${X}: ${E(a, b)} = ${p}.`;
  return nq(level, `What is the product of ${a} and ${b}?`, p, [[a + b, `${a + b} is the sum. ${why}`], [b - a > 0 ? b - a : a - b, `That is the difference. ${why}`], [p - a, `${E(a, b - 1)} = ${p - a}. ${why}`], [p + a, `${E(a, b + 1)} = ${p + a}. ${why}`]], `${p}. ${why}`);
}
/** "What is the quotient of 54 and 9?" */
function tmQuot(rnd: Rnd, level: Level): Question {
  const d = int(rnd, 3, 9), q = other(rnd, 4, 10, [d]), s = d * q, why = `The quotient is the answer of ${D}: ${V(s, d)} = ${q}.`;
  return nq(level, `What is the quotient of ${s} and ${d}?`, q, [[s - d, `${s - d} is the difference. ${why}`], [s + d, `${s + d} is the sum. ${why}`], [d, `${d} is the divisor. ${why}`], [q + 1, `${E(d, q + 1)} = ${d * (q + 1)}. ${why}`]], `${q}. ${why}`);
}
/** "Two numbers have a sum of 13 and a product of 42. What is their difference?" */
function tmSP(rnd: Rnd, level: Level): Question {
  const a = int(rnd, 2, 8), b = other(rnd, a + 2, 10), r = b - a, why = `The numbers are ${a} and ${b}: ${a} + ${b} = ${a + b} and ${E(a, b)} = ${a * b}. ${b} ${M} ${a} = ${r}.`;
  return nq(level, `Two numbers have a sum of ${a + b} and a product of ${a * b}. What is their difference?`, r, [[a * b - (a + b), `Find the two numbers first. ${why}`], [a, `${a} is one of the numbers. ${why}`], [b, `${b} is one of the numbers. ${why}`], [r + 1, why]], `${r}. ${why}`);
}
/** "What is the difference between the product of 6 and 7 and the quotient of 48 and 8?" */
function tmMix(rnd: Rnd, level: Level): Question {
  const a = int(rnd, 4, 9), b = other(rnd, 4, 9, [a]), d = int(rnd, 3, 9), q = other(rnd, 3, 9, [d]), s = d * q, r = a * b - q, why = `The product is ${E(a, b)} = ${a * b}, the quotient ${V(s, d)} = ${q}. ${a * b} ${M} ${q} = ${r}.`;
  return nq(level, `What is the difference between the product of ${a} and ${b} and the quotient of ${s} and ${d}?`, r, [[a * b + q, `The difference: take away; do not add. ${why}`], [a * b - s, `Divide ${s} by ${d} first. ${why}`], [a + b - q, `The product of ${a} and ${b} is ${a * b}. ${why}`], [a * b, `Take away the quotient. ${why}`]], `${r}. ${why}`);
}

// ---- 4-5: even and odd ----
const isEven = (n: number) => n % 2 === 0;
const eo = (n: number) => (isEven(n) ? "even" : "odd");
/** "Which number is even?" or "Which number is odd?" (numbers past 100) */
const eoWhich = (even: boolean): Gen => (rnd, level) => {
  const n = re(() => { const n = int(rnd, 102, 988); return isEven(n) === even ? n : undefined; }), w = shuffled(rnd, [-11, -9, -3, -1, 1, 3, 9, 11]).slice(0, 3).map((x) => n + x);
  const why = `A number is even when its ones digit is 0, 2, 4, 6 or 8. ${n} ends in ${n % 10}, so it is ${eo(n)}.`;
  return nq(level, `Which number is ${even ? "even" : "odd"}?`, n, w.map((x): [number, string] => [x, `${x} ends in ${x % 10}, so it is ${eo(x)}. ${why}`]), `${n}. ${why}`, {}, 1000);
};
/** Two numbers past 20 whose sum (or difference) is even or odd. */
const pairOf = (rnd: Rnd, even: boolean): [number, number] => re(() => { const a = int(rnd, 231, 789), b = int(rnd, 101, 219); return a > b && isEven(a + b) === even ? [a, b] : undefined; });
/** "Which sum is odd?" */
function eoSum(rnd: Rnd, level: Level): Question {
  const [a, b] = pairOf(rnd, false), R = `${a} + ${b}`, rule = "Even + even and odd + odd are even; even + odd is odd.";
  const w = re(() => { const l = [0, 1, 2].map(() => pairOf(rnd, true)).map(([x, y]) => `${x} + ${y}`); return new Set(l).size === 3 ? l : undefined; });
  return textQ(level, "Which sum is odd?", R, w.map((x): [string, string] => { const [p, q] = x.split(" + ").map(Number); return [x, `${p} is ${eo(p)} and ${q} is ${eo(q)}, so the sum is even. ${rule}`]; }), `${R}. ${a} is ${eo(a)} and ${b} is ${eo(b)}. ${rule}`);
}
/** "Which difference is even?" */
function eoDiff(rnd: Rnd, level: Level): Question {
  const [a, b] = pairOf(rnd, true), R = `${a} ${M} ${b}`, rule = "A difference is even when both numbers are even or both are odd.";
  const w = re(() => { const l = [0, 1, 2].map(() => pairOf(rnd, false)).map(([x, y]) => `${x} ${M} ${y}`); return new Set(l).size === 3 ? l : undefined; });
  return textQ(level, "Which difference is even?", R, w.map((x): [string, string] => { const [p, q] = x.split(` ${M} `).map(Number); return [x, `${p} is ${eo(p)} and ${q} is ${eo(q)}, so the difference is odd. ${rule}`]; }), `${R}. ${a} and ${b} are both ${eo(a)}. ${rule}`);
}
/** "Which sum of three numbers is even?" */
function eoThree(rnd: Rnd, level: Level): Question {
  const three = (even: boolean) => re(() => { const l = [int(rnd, 21, 399), int(rnd, 21, 399), int(rnd, 21, 399)]; return isEven(l[0] + l[1] + l[2]) === even && new Set(l).size === 3 ? l : undefined; });
  const r = three(true), R = r.join(" + "), odd = (l: number[]) => l.filter((x) => !isEven(x)).length, rule = "Count the odd numbers: an even count of odd numbers makes an even sum.";
  const w = re(() => { const l = [0, 1, 2].map(() => three(false)); return new Set(l.map((x) => x.join())).size === 3 ? l : undefined; });
  return textQ(level, "Which sum of three numbers is even?", R, w.map((x): [string, string] => [x.join(" + "), `It has ${odd(x)} odd ${odd(x) === 1 ? "number" : "numbers"}, so the sum is odd. ${rule}`]), `${R}. It has ${odd(r)} odd ${odd(r) === 1 ? "number" : "numbers"}. ${rule}`);
}
/** "How many even numbers are there from 341 to 356?" */
function eoCount(rnd: Rnd, level: Level): Question {
  const a = int(rnd, 121, 880), b = a + int(rnd, 7, 14), c = Array.from({ length: b - a + 1 }, (_, i) => a + i).filter(isEven).length, all = b - a + 1;
  const why = `Even numbers come every other number. From ${a} to ${b} there are ${all} numbers, and ${c} of them are even: the first is ${isEven(a) ? a : a + 1} and the last is ${isEven(b) ? b : b - 1}.`;
  return nq(level, `How many even numbers are there from ${a} to ${b}?`, c, [[all, `That counts all the numbers. ${why}`], [all - c, `That counts the odd numbers. ${why}`], [b - a, `${b} ${M} ${a} is how far apart they are. ${why}`], [c + 1, why]], `${c}. ${why}`);
}

/** A fact a × b (a, b from 2 to 10) whose product is even or odd. */
const prodOf = (rnd: Rnd, odd: boolean): [number, number] => (odd ? [pick(rnd, [3, 5, 7, 9]), pick(rnd, [3, 5, 7, 9])] : re(() => { const a = int(rnd, 2, 10), b = int(rnd, 2, 10); return isEven(a * b) ? [a, b] as [number, number] : undefined; }));
const PRULE = `A product is odd only when both factors are odd; an even factor makes it even.`;
/** "Which product is odd?" or "Which product is even?" */
const epWhich = (odd: boolean): Gen => (rnd, level) => {
  const l = re(() => { const l = [prodOf(rnd, odd), prodOf(rnd, !odd), prodOf(rnd, !odd), prodOf(rnd, !odd)].map(([a, b]) => ({ e: E(a, b), v: a * b })); return differ(l); });
  return textQ(level, `Which product is ${odd ? "odd" : "even"}? Look at the factors.`, l[0].e, l.slice(1).map((x): [string, string] => [x.e, `${x.e} = ${x.v}, an ${eo(x.v)} number. ${PRULE}`]), `${l[0].e}. ${l[0].e} = ${l[0].v}. ${PRULE}`);
};
const RULES = ["Always even", "Always odd", "Even or odd, the same as the other factor", "The opposite of the other factor"];
/** "Is 6 × a number even or odd?" */
function epRule(rnd: Rnd, level: Level): Question {
  const f = int(rnd, 2, 9), R = isEven(f) ? RULES[0] : RULES[2], why = isEven(f) ? `${f} is even: ${f} times any number is ${f} groups made of pairs, always even. ${E(f, 3)} = ${3 * f}.` : `${f} is odd: ${E(f, 2)} = ${2 * f} is even, ${E(f, 3)} = ${3 * f} is odd. ${PRULE}`;
  return textQ(level, `Is ${f} ${X} a number even or odd?`, R, RULES.filter((x) => x !== R).map((x): [string, string] => [x, why]), `${R}. ${why}`);
}
/** "How many of these products are odd? 3 × 5, 4 × 7, …" */
function epCount(rnd: Rnd, level: Level): Question {
  const c = int(rnd, 1, 4), l = re(() => differ(shuffled(rnd, [...Array.from({ length: c }, () => prodOf(rnd, true)), ...Array.from({ length: 6 - c }, () => prodOf(rnd, false))]).map(([a, b]) => ({ e: E(a, b), v: a * b }))));
  const why = `${l.filter((x) => !isEven(x.v)).map((x) => x.e).join(", ")}: odd ${X} odd. The others have an even factor.`;
  return nq(level, `How many of these products are odd? ${l.map((x) => x.e).join(", ")}`, c, [[6 - c, `That counts the even products. ${why}`], [c + 1, `One too many. ${why}`], [c - 1, `One was missed. ${why}`], [c + 2, why]], `${c}. ${why}`);
}
/** "In the row for 7 of a multiplication table, how many products from 7 × 3 to 7 × 9 are odd?" */
function epRow(rnd: Rnd, level: Level): Question {
  const f = pick(rnd, [3, 5, 7, 9]), a = int(rnd, 1, 5), b = a + int(rnd, 3, 5), c = Array.from({ length: b - a + 1 }, (_, i) => a + i).filter((x) => !isEven(x)).length, all = b - a + 1;
  const why = `${f} is odd, so ${f} ${X} an odd number is odd and ${f} ${X} an even number is even. From ${a} to ${b}, ${c} of the ${all} numbers are odd.`;
  return nq(level, `In the row for ${f} of a multiplication table, how many products from ${E(f, a)} to ${E(f, b)} are odd?`, c, [[all, `Not every product is odd. ${why}`], [all - c, `That counts the even products. ${why}`], [c + 1, why], [c - 1, why]], `${c}. ${why}`);
}
/** "Which is odd? 6 × 7 + 3 × 5, …" (sums of two products) */
function epSum(rnd: Rnd, level: Level): Question {
  const one = (odd: boolean) => re(() => { const x = prodOf(rnd, rnd() < 0.5), y = prodOf(rnd, rnd() < 0.5), v = x[0] * x[1] + y[0] * y[1]; return isEven(v) !== odd ? { e: `${E(x[0], x[1])} + ${E(y[0], y[1])}`, v, x, y } : undefined; });
  const l = re(() => differ([one(true), one(false), one(false), one(false)])), tell = (o: (typeof l)[0]) => `${E(o.x[0], o.x[1])} is ${eo(o.x[0] * o.x[1])} and ${E(o.y[0], o.y[1])} is ${eo(o.y[0] * o.y[1])}`;
  return textQ(level, "Which sum is odd? Look at each product first.", l[0].e, l.slice(1).map((o): [string, string] => [o.e, `${tell(o)}, so the sum is even. ${PRULE}`]), `${l[0].e}. ${tell(l[0])}: even + odd is odd.`);
}

// ---- 4-6: 0 and 1 ----
/** "Which division sentence is true?" (n ÷ n, n ÷ 1, 0 ÷ n) */
function z1True(rnd: Rnd, level: Level): Question {
  const n = int(rnd, 3, 10), ok = [`${V(n, n)} = 1`, `${V(n, 1)} = ${n}`, `${V(0, n)} = 0`], no = [`${V(n, n)} = 0`, `${V(n, 1)} = 1`, `${V(0, n)} = ${n}`, `${V(n, n)} = ${n}`];
  const why = `${V(n, n)} = 1, ${V(n, 1)} = ${n} and ${V(0, n)} = 0.`, R = pick(rnd, ok);
  return textQ(level, "Which division sentence is true?", R, shuffled(rnd, no).map((x): [string, string] => [x, `It is false. ${why}`]), `${R}. ${why}`);
}
/** "Find the missing number: ___ ÷ 7 = 1" */
function z1Blank(rnd: Rnd, level: Level): Question {
  const n = int(rnd, 3, 10), why = `A number divided by itself is 1: ${V(n, n)} = 1.`;
  return nq(level, `Find the missing number: ___ ${D} ${n} = 1`, n, [[1, `${V(1, n)} is not 1. ${why}`], [n - 1, `${n - 1} is less than ${n}. ${why}`], [n + 1, `${n + 1} is more than ${n}. ${why}`]], `${n}. ${why}`);
}
/** "Which division cannot be done?" */
function z1Cant(rnd: Rnd, level: Level): Question {
  const n = int(rnd, 3, 10), R = V(n, 0), why = `No number of groups of 0 makes ${n}, so ${R} cannot be done.`;
  return textQ(level, "Which division cannot be done?", R, [[V(0, n), `${V(0, n)} = 0: 0 shared ${n} ways is 0. ${why}`], [V(n, n), `${V(n, n)} = 1. ${why}`], [V(n, 1), `${V(n, 1)} = ${n}. ${why}`]], `${R}. ${why}`);
}
/** "Kai has 8 cards and gives 1 card to each friend until none are left. How many friends get a card?" */
function z1Each(rnd: Rnd, level: Level): Question {
  const w = who(rnd), n = int(rnd, 4, 10), why = `${V(n, 1)} = ${n}: groups of 1 make as many groups as there are cards.`;
  return nq(level, `${w} has ${n} cards and gives 1 card to each friend until none are left. How many friends get a card?`, n, [[1, `Each friend gets 1; count the friends. ${why}`], [n - 1, `${w} gives all ${n} cards. ${why}`], [n + 1, `There are only ${n} cards. ${why}`]], `${n}. ${why}`);
}
/** "What is 7 ÷ 7 + 6 ÷ 1?" */
function z1Sum(rnd: Rnd, level: Level): Question {
  const n = int(rnd, 3, 10), m = other(rnd, 3, 9, [n]), r = 1 + m, why = `${V(n, n)} = 1 and ${V(m, 1)} = ${m}. 1 + ${m} = ${r}.`;
  return nq(level, `What is ${V(n, n)} + ${V(m, 1)}?`, r, [[m, `${V(n, n)} is 1, not 0. ${why}`], [n + m, `${V(n, n)} is 1, not ${n}. ${why}`], [2, `${V(m, 1)} is ${m}, not 1. ${why}`]], `${r}. ${why}`);
}
/** "What is 0 ÷ 5 + 8 ÷ 8 + 6 ÷ 1?" */
function z1Three(rnd: Rnd, level: Level): Question {
  const n = int(rnd, 3, 9), m = other(rnd, 3, 9, [n]), k = other(rnd, 3, 9, [n, m]), r = 1 + k, why = `${V(0, n)} = 0, ${V(m, m)} = 1 and ${V(k, 1)} = ${k}. 0 + 1 + ${k} = ${r}.`;
  return nq(level, `What is ${V(0, n)} + ${V(m, m)} + ${V(k, 1)}?`, r, [[k, `${V(m, m)} is 1, not 0. ${why}`], [n + 1 + k, `${V(0, n)} is 0, not ${n}. ${why}`], [r + m - 1, `${V(m, m)} is 1, not ${m}. ${why}`]], `${r}. ${why}`);
}
/** "What is 47 ÷ 1?" */
function zoBig(rnd: Rnd, level: Level): Question {
  const s = int(rnd, 11, 99), why = `Dividing by 1 keeps the number: ${s} groups of 1 make ${s}.`;
  return nq(level, `What is ${V(s, 1)}?`, s, [[1, `${V(s, s)} is 1, but ${V(s, 1)} is not. ${why}`], [s - 1, `Do not take 1 away. ${why}`], [s + 1, `Do not add 1. ${why}`]], `${s}. ${why}`);
}
/** "Which is equal to 1?" / "Which is equal to 0?" */
const zoEq = (one: boolean): Gen => (rnd, level) => {
  const n = int(rnd, 12, 99), l: [string, number][] = [[V(n, n), 1], [E(n, 0), 0], [V(0, n), 0], [V(n, 1), n], [E(1, n), n], [E(n, 2), 2 * n]];
  const R = one ? l[0][0] : pick(rnd, [l[1][0], l[2][0]]), want = one ? 1 : 0, w = shuffled(rnd, l.filter(([, v]) => v !== want));
  const why = `${V(n, n)} = 1, ${E(n, 0)} = 0, ${V(0, n)} = 0, ${V(n, 1)} = ${n}, ${E(1, n)} = ${n}, ${E(n, 2)} = ${2 * n}.`;
  return textQ(level, `Which is equal to ${want}?`, R, w.map(([e, v]): [string, string] => [e, `${e} = ${v}. ${why}`]), `${R}. ${why}`);
};
/** "Find the missing number: ___ × 1 = 63 ÷ 1" */
function zoBlank(rnd: Rnd, level: Level): Question {
  const s = int(rnd, 12, 99), why = `${V(s, 1)} = ${s}, and ${E(s, 1)} = ${s} too.`;
  return nq(level, `Find the missing number: ___ ${X} 1 = ${V(s, 1)}`, s, [[1, `${E(1, 1)} is 1, not ${s}. ${why}`], [s - 1, `${E(s - 1, 1)} = ${s - 1}. ${why}`], [s + 1, `${E(s + 1, 1)} = ${s + 1}. ${why}`]], `${s}. ${why}`);
}
/** "What is 45 ÷ 45 + 45 × 0 + 45 ÷ 1?" */
function zoMix(rnd: Rnd, level: Level): Question {
  const s = int(rnd, 12, 60), r = s + 1, why = `${V(s, s)} = 1, ${E(s, 0)} = 0 and ${V(s, 1)} = ${s}. 1 + 0 + ${s} = ${r}.`;
  return nq(level, `What is ${V(s, s)} + ${E(s, 0)} + ${V(s, 1)}?`, r, [[s, `${V(s, s)} is 1. ${why}`], [2 * s + 1, `${E(s, 0)} is 0, not ${s}. ${why}`], [2, `${V(s, 1)} is ${s}, not 1. ${why}`]], `${r}. ${why}`, {}, 200);
}
/** "Three of these facts are true. Which fact is false?" (with 0 and 1) */
function zoFalse(rnd: Rnd, level: Level): Question {
  const n = int(rnd, 11, 99), ok = shuffled(rnd, [`${V(0, n)} = 0`, `${V(n, n)} = 1`, `${V(n, 1)} = ${n}`, `${E(n, 0)} = 0`, `${E(1, n)} = ${n}`]).slice(0, 3);
  const R = pick(rnd, [`${V(n, 1)} = 1`, `${V(0, n)} = ${n}`, `${V(n, n)} = 0`, `${E(n, 0)} = ${n}`]), why = `${V(n, n)} = 1, ${V(n, 1)} = ${n}, ${V(0, n)} = 0 and ${E(n, 0)} = 0.`;
  return textQ(level, "Three of these facts are true. Which fact is false?", R, ok.map((x): [string, string] => [x, `${x} is true. ${why}`]), `${R}. ${why}`);
}

// ---- 4-7: practice ----
/** "Divide: 63 ÷ 9 = ___" (any divisor) */
function pDiv(rnd: Rnd, level: Level): Question {
  const { d, q, s } = re(() => { const x = dq(rnd, A, 2, 10); return x.q !== x.d ? x : undefined; });
  return nq(level, `Divide: ${V(s, d)} = ___`, q, [[s - d, `Do not take ${d} away from ${s}. ${how(d, q)}`], [d, `${d} is the number you divide by. ${how(d, q)}`], [q + 1, `${E(d, q + 1)} = ${d * (q + 1)}. ${how(d, q)}`], [q - 1, `${E(d, q - 1)} = ${d * (q - 1)}. ${how(d, q)}`]], `${q}. ${how(d, q)}`);
}
/** "Find the missing number: 56 ÷ ___ = 8" */
function pDivisor(rnd: Rnd, level: Level): Question {
  const d = int(rnd, 3, 10), q = other(rnd, 3, 10, [d]), s = d * q, why = `${E(d, q)} = ${s}, so ${V(s, d)} = ${q}.`;
  return nq(level, `Find the missing number: ${s} ${D} ___ = ${q}`, d, [[q, `${q} is the quotient. ${why}`], [s - q, `Do not take ${q} away from ${s}. ${why}`], [d + 1, `${V(s, d + 1)} is not ${q}: ${E(d + 1, q)} = ${(d + 1) * q}. ${why}`], [d - 1, `${E(d - 1, q)} = ${(d - 1) * q}. ${why}`]], `${d}. ${why}`);
}
/** "Find the missing number: ___ ÷ 8 = 7" */
function pDividend(rnd: Rnd, level: Level): Question {
  const d = int(rnd, 3, 10), q = other(rnd, 3, 10, [d]), s = d * q, why = `The missing number is ${q} groups of ${d}: ${E(q, d)} = ${s}, and ${V(s, d)} = ${q}.`;
  return nq(level, `Find the missing number: ___ ${D} ${d} = ${q}`, s, [[d + q, `Multiply ${q} by ${d}; do not add. ${why}`], [s - d, `${V(s - d, d)} = ${q - 1}. ${why}`], [s + d, `${V(s + d, d)} = ${q + 1}. ${why}`], [q, `${q} is the quotient. ${why}`]], `${s}. ${why}`, {}, 120);
}
/** "Which division has a quotient of 7?" */
function pWhich(rnd: Rnd, level: Level): Question {
  const q = int(rnd, 3, 9), d = int(rnd, 3, 10), s = d * q, R = V(s, d), w = [V(s - d, d), V(s + d, d), q !== d ? V(s, q) : V(d * (q + 2), d)];
  return textQ(level, `Which division has a quotient of ${q}?`, R, w.map((x): [string, string] => [x, `${x} is not ${q}. ${how(d, q)}`]), `${R}. ${how(d, q)}`);
}
/** "What is 72 ÷ 9 + 56 ÷ 8?" (two divisors) */
function pSum(rnd: Rnd, level: Level): Question {
  const x = dq(rnd, A, 2, 9), y = re(() => { const y = dq(rnd, A, 2, 9); return y.d !== x.d ? y : undefined; }), r = x.q + y.q, why = `${x.e} = ${x.q} and ${y.e} = ${y.q}. ${x.q} + ${y.q} = ${r}.`;
  return nq(level, `What is ${x.e} + ${y.e}?`, r, [[x.q, `Add the second quotient too. ${why}`], [y.q, `Add the first quotient too. ${why}`], [r + 1, why], [r - 1, why]], `${r}. ${why}`);
}
/** "How much greater is 63 ÷ 7 than 48 ÷ 8?" */
function pMore(rnd: Rnd, level: Level): Question {
  const [x, y] = re(() => { const x = dq(rnd, A, 4, 10), y = dq(rnd, A, 2, 8); return x.q > y.q + 1 && x.d !== y.d ? [x, y] : undefined; }), r = x.q - y.q, why = `${x.e} = ${x.q} and ${y.e} = ${y.q}. ${x.q} ${M} ${y.q} = ${r}.`;
  return nq(level, `How much greater is ${x.e} than ${y.e}?`, r, [[x.q + y.q, `Compare; do not add. ${why}`], [x.q, `Take away ${y.e} too. ${why}`], [x.s - y.s, `Divide first, then compare. ${why}`], [r + 1, why]], `${r}. ${why}`);
}

/** "A pack has 6 juice boxes. How many juice boxes are in 7 packs?" */
function wpMul(rnd: Rnd, level: Level): Question {
  const n = int(rnd, 3, 9), k = other(rnd, 3, 10, [n]), s = k * n, why = `${k} packs of ${n}: ${E(k, n)} = ${s}.`;
  return nq(level, `A pack has ${n} juice boxes. How many juice boxes are in ${k} packs?`, s, [[k + n, `${X} is not +. ${why}`], [s - n, `That is ${k - 1} packs. ${why}`], [s + n, `That is ${k + 1} packs. ${why}`], [k, `${k} is the number of packs. ${why}`]], `${s}. ${why}`);
}
/** "56 chairs are put in 8 equal rows. How many chairs are in each row?" */
function wpDiv(rnd: Rnd, level: Level): Question {
  const d = int(rnd, 3, 9), q = other(rnd, 4, 10, [d]), s = d * q, why = how(d, q);
  return nq(level, `${s} chairs are put in ${d} equal rows. How many chairs are in each row?`, q, [[d, `${d} is the number of rows. ${why}`], [s - d, `Do not take ${d} away from ${s}. ${why}`], [q + 1, `${d} rows of ${q + 1} are ${d * (q + 1)}. ${why}`], [q - 1, `${d} rows of ${q - 1} are ${d * (q - 1)}. ${why}`]], `${q}. ${why}`);
}
/** "Tao has 45 cards and puts 5 cards on each page. How many pages does Tao fill?" */
function wpMeas(rnd: Rnd, level: Level): Question {
  const w = who(rnd), d = int(rnd, 4, 9), q = other(rnd, 4, 10, [d]), s = d * q, why = how(d, q);
  return nq(level, `${w} has ${s} cards and puts ${d} cards on each page. How many pages does ${w} fill?`, q, [[d, `${d} is the cards on each page. ${why}`], [s - d, `Do not take ${d} away from ${s}. ${why}`], [q + 1, `${q + 1} pages hold ${d * (q + 1)}. ${why}`], [q - 1, `${q - 1} pages hold ${d * (q - 1)}. ${why}`]], `${q}. ${why}`);
}
/** "48 pencils go in boxes of 6. Which shows how many boxes there are?" */
function wpOp(rnd: Rnd, level: Level): Question {
  const d = int(rnd, 3, 9), q = other(rnd, 4, 10, [d]), s = d * q, R = V(s, d), why = `Boxes of ${d}: how many ${d}s make ${s}? ${R} = ${q} boxes.`;
  return textQ(level, `${s} pencils go in boxes of ${d}. Which shows how many boxes there are?`, R, [[E(s, d), `Multiplying makes more than ${s}. ${why}`], [`${s} ${M} ${d}`, `That takes away only one box. ${why}`], [`${s} + ${d}`, `Adding makes more pencils. ${why}`]], `${R}. ${why}`);
}
/** "A teacher buys 4 boxes of 9 markers and shares them equally among 6 tables. How many markers does each table get?" */
function wpTwo(rnd: Rnd, level: Level): Question {
  const [a, b, d] = re(() => { const a = int(rnd, 2, 6), b = int(rnd, 4, 10), d = int(rnd, 3, 9); const p = a * b; return a !== b && d !== a && d !== b && p % d === 0 && p / d >= 3 && p / d <= 10 && p / d !== a && p / d !== b ? [a, b, d] : undefined; }), p = a * b, q = p / d, why = `${E(a, b)} = ${p} markers, and ${V(p, d)} = ${q}.`;
  return nq(level, `A teacher buys ${a} boxes of ${b} markers and shares them equally among ${d} tables. How many markers does each table get?`, q, [[p, `Share the ${p} markers among the tables. ${why}`], [b, `Share all the markers, not one box. ${why}`], [p - d, `Do not take ${d} away. ${why}`], [q + 1, `${d} tables of ${q + 1} need ${d * (q + 1)}. ${why}`], [q - 1, `${d} tables of ${q - 1} use only ${d * (q - 1)}. ${why}`]], `${q}. ${why}`);
}
/** "Kai has 48 stickers in rows of 8 and 30 stickers in rows of 6. How many rows are there in all?" */
function wpRows(rnd: Rnd, level: Level): Question {
  const w = who(rnd), [x, y] = re(() => { const x = dq(rnd, A, 3, 9), y = dq(rnd, A, 3, 9); return x.d !== y.d && x.q + y.q <= 15 ? [x, y] : undefined; }), r = x.q + y.q, why = `${x.e} = ${x.q} rows and ${y.e} = ${y.q} rows. ${x.q} + ${y.q} = ${r}.`;
  return nq(level, `${w} has ${x.s} stickers in rows of ${x.d} and ${y.s} stickers in rows of ${y.d}. How many rows are there in all?`, r, [[x.q, `Add the other rows too. ${why}`], [y.q, `Add the other rows too. ${why}`], [x.d + y.d, `${x.d} and ${y.d} are the stickers in each row. ${why}`], [r + 1, why]], `${r}. ${why}`);
}

// ---- 4-8: missing numbers ----
/** "Find the missing number: ___ × 7 = 42" */
function mnMul(rnd: Rnd, level: Level): Question {
  const b = int(rnd, 3, 10), a = other(rnd, 3, 10, [b]), s = a * b, why = `${E(a, b)} = ${s}.`;
  return nq(level, `Find the missing number: ___ ${X} ${b} = ${s}`, a, [[s, `${s} is the product; the blank is a factor. ${why}`], [s - b, `Do not take ${b} away from ${s}. ${why}`], [b, `${b} is the factor you know. ${why}`], [a + 1, `${E(a + 1, b)} = ${(a + 1) * b}. ${why}`], [a - 1, `${E(a - 1, b)} = ${(a - 1) * b}. ${why}`]], `${a}. ${why}`);
}
/** "Find the missing number: 8 = 56 ÷ ___" (the quotient first) */
function mnDivisor(rnd: Rnd, level: Level): Question {
  const d = int(rnd, 3, 10), q = other(rnd, 3, 10, [d]), s = d * q, why = `${E(d, q)} = ${s}, so ${V(s, d)} = ${q}.`;
  return nq(level, `Find the missing number: ${q} = ${s} ${D} ___`, d, [[q, `${q} is the quotient. ${why}`], [s - q, `Do not take ${q} away from ${s}. ${why}`], [d + 1, `${E(d + 1, q)} = ${(d + 1) * q}. ${why}`], [d - 1, `${E(d - 1, q)} = ${(d - 1) * q}. ${why}`]], `${d}. ${why}`);
}
/** "Find the missing number: 7 = ___ ÷ 8" (the quotient first) */
function mnDividend(rnd: Rnd, level: Level): Question {
  const d = int(rnd, 3, 10), q = other(rnd, 3, 10, [d]), s = d * q, why = `${q} groups of ${d}: ${E(q, d)} = ${s}, and ${V(s, d)} = ${q}.`;
  return nq(level, `Find the missing number: ${q} = ___ ${D} ${d}`, s, [[d + q, `Multiply ${q} by ${d}; do not add. ${why}`], [s - d, `${V(s - d, d)} = ${q - 1}. ${why}`], [s + d, `${V(s + d, d)} = ${q + 1}. ${why}`], [q, `${q} is the quotient. ${why}`]], `${s}. ${why}`, {}, 120);
}
/** "Find the missing number: 36 ÷ 4 = ___ × 3" */
function mnSides(rnd: Rnd, level: Level): Question {
  const [x, c, d] = re(() => { const x = int(rnd, 2, 5), c = int(rnd, 2, 5), d = int(rnd, 3, 9); return x !== c && x * c <= 10 && d !== x * c ? [x, c, d] : undefined; }), q = x * c, s = d * q, why = `${V(s, d)} = ${q}, and ${E(x, c)} = ${q}.`;
  return nq(level, `Find the missing number: ${V(s, d)} = ___ ${X} ${c}`, x, [[q, `${q} is ${V(s, d)}; the blank is a factor. ${why}`], [q - c, `That adds to ${q}; multiply. ${why}`], [x + 1, `${E(x + 1, c)} = ${(x + 1) * c}. ${why}`], [c, `${E(c, c)} = ${c * c}. ${why}`]], `${x}. ${why}`);
}
/** "Find the missing number: ___ ÷ 6 = 42 ÷ 7" */
function mnDivDiv(rnd: Rnd, level: Level): Question {
  const q = int(rnd, 3, 9), d1 = int(rnd, 3, 9), d2 = other(rnd, 3, 9, [d1]), s = d1 * q, why = `${V(d2 * q, d2)} = ${q}, and ${V(s, d1)} = ${q} too: ${E(d1, q)} = ${s}.`;
  return nq(level, `Find the missing number: ___ ${D} ${d1} = ${V(d2 * q, d2)}`, s, [[q, `${q} is the quotient. ${why}`], [d2 * q, `${d2 * q} divided by ${d1} is not ${q}. ${why}`], [s + d1, `${V(s + d1, d1)} = ${q + 1}. ${why}`], [s - d1, `${V(s - d1, d1)} = ${q - 1}. ${why}`]], `${s}. ${why}`, {}, 120);
}
/** "Find the missing number: 8 × ___ = 50 + 22" */
function mnPlus(rnd: Rnd, level: Level): Question {
  const a = int(rnd, 4, 9), x = other(rnd, 4, 10, [a]), s = a * x, p = int(rnd, Math.ceil(s / 2), s - 3), r = s - p, why = `${p} + ${r} = ${s}, and ${E(a, x)} = ${s}.`;
  return nq(level, `Find the missing number: ${a} ${X} ___ = ${p} + ${r}`, x, [[s, `${s} is ${p} + ${r}; the blank is a factor. ${why}`], [x + 1, `${E(a, x + 1)} = ${a * (x + 1)}. ${why}`], [x - 1, `${E(a, x - 1)} = ${a * (x - 1)}. ${why}`], [a, `${a} is the factor you know. ${why}`]], `${x}. ${why}`);
}

// ---- 4-9: stories with a missing factor ----
/** "Kai has some bags with 6 apples in each, 42 apples in all. How many bags does Kai have?" */
function msGroups(rnd: Rnd, level: Level): Question {
  const w = who(rnd), n = int(rnd, 3, 9), k = other(rnd, 3, 10, [n]), s = k * n, why = `___ ${X} ${n} = ${s}: ${E(k, n)} = ${s}, so ${k} bags.`;
  return nq(level, `${w} has some bags with ${n} apples in each, ${s} apples in all. How many bags does ${w} have?`, k, [[n, `${n} is the apples in each bag. ${why}`], [s - n, `Do not take ${n} away from ${s}. ${why}`], [k + 1, `${k + 1} bags hold ${(k + 1) * n}. ${why}`], [k - 1, `${k - 1} bags hold ${(k - 1) * n}. ${why}`]], `${k}. ${why}`);
}
/** "Ana puts the same number of beads on 7 strings and uses 56 beads. How many beads are on each string?" */
function msSize(rnd: Rnd, level: Level): Question {
  const w = who(rnd), k = int(rnd, 3, 9), n = other(rnd, 3, 10, [k]), s = k * n, why = `${k} ${X} ___ = ${s}: ${E(k, n)} = ${s}, so ${n} beads.`;
  return nq(level, `${w} puts the same number of beads on ${k} strings and uses ${s} beads. How many beads are on each string?`, n, [[k, `${k} is the number of strings. ${why}`], [s - k, `Do not take ${k} away from ${s}. ${why}`], [n + 1, `${k} strings of ${n + 1} use ${k * (n + 1)}. ${why}`], [n - 1, `${k} strings of ${n - 1} use ${k * (n - 1)}. ${why}`]], `${n}. ${why}`);
}
/** "A shelf has 9 rows with the same number of books in each row, 63 books in all. Which equation shows the story?" */
function msEq(rnd: Rnd, level: Level): Question {
  const r = int(rnd, 3, 9), c = other(rnd, 4, 10, [r]), s = r * c, R = `${r} ${X} ? = ${s}`, why = `${r} rows of an unknown number make ${s}: ${R}. The number is ${c}.`;
  return textQ(level, `A shelf has ${r} rows with the same number of books in each row, ${s} books in all. Which equation shows the story?`, R, [[`${r} + ? = ${s}`, `The rows are equal groups: multiply. ${why}`], [`${s} ${X} ${r} = ?`, `${s} is the total; it is not multiplied. ${why}`], [`? ${D} ${r} = ${s}`, `${s} is the total, not a quotient. ${why}`]], `${R}. ${why}`);
}
/** "Pens cost 4 dollars each. Kai pays 36 dollars for some pens. How many pens does Kai buy?" */
function msPrice(rnd: Rnd, level: Level): Question {
  const w = who(rnd), n = int(rnd, 3, 9), k = other(rnd, 3, 10, [n]), s = k * n, why = `___ ${X} ${n} = ${s}: ${E(k, n)} = ${s}, so ${k} pens.`;
  return nq(level, `Pens cost ${n} dollars each. ${w} pays ${s} dollars for some pens. How many pens does ${w} buy?`, k, [[n, `${n} is the price of one pen. ${why}`], [s - n, `Do not take ${n} away from ${s}. ${why}`], [k + 1, `${k + 1} pens cost ${(k + 1) * n}. ${why}`], [k - 1, `${k - 1} pens cost ${(k - 1) * n}. ${why}`]], `${k}. ${why}`);
}
/** "Lea has 3 pens. Lea buys some packs of 5 pens and now has 38 pens. How many packs does Lea buy?" */
function msHave(rnd: Rnd, level: Level): Question {
  const w = who(rnd), n = int(rnd, 3, 9), k = other(rnd, 3, 10, [n]), h = other(rnd, 2, 9, [n, k]), t = h + n * k, why = `${t} ${M} ${h} = ${n * k} pens in the packs. ${E(k, n)} = ${n * k}, so ${k} packs.`;
  return nq(level, `${w} has ${h} pens. ${w} buys some packs of ${n} pens and now has ${t} pens. How many packs does ${w} buy?`, k, [[n * k, `${n * k} is the pens in the packs, not the packs. ${why}`], [k + 1, `${k + 1} packs hold ${(k + 1) * n}. ${why}`], [k - 1, `${k - 1} packs hold ${(k - 1) * n}. ${why}`], [h, `${h} is the pens ${w} had. ${why}`]], `${k}. ${why}`);
}
/** "Kai fills 6 baskets with 8 apples each. Mei has the same number of apples in bags of 6. How many bags does Mei fill?" */
function msSame(rnd: Rnd, level: Level): Question {
  const [p, k] = two(rnd), [a, b, c] = re(() => { const a = int(rnd, 3, 9), b = int(rnd, 3, 10), c = int(rnd, 3, 9); return a !== b && c !== a && c !== b && (a * b) % c === 0 && a * b / c <= 10 && a * b / c !== a && a * b / c !== b ? [a, b, c] : undefined; }), s = a * b, x = s / c;
  const why = `${p} has ${E(a, b)} = ${s} apples. ___ ${X} ${c} = ${s}: ${E(x, c)} = ${s}, so ${x} bags.`;
  return nq(level, `${p} fills ${a} baskets with ${b} apples each. ${k} has the same number of apples in bags of ${c}. How many bags does ${k} fill?`, x, [[a, `${a} is ${p}'s baskets. ${why}`], [s, `${s} is the apples, not the bags. ${why}`], [x + 1, `${x + 1} bags hold ${(x + 1) * c}. ${why}`], [x - 1, `${x - 1} bags hold ${(x - 1) * c}. ${why}`]], `${x}. ${why}`);
}

/** Six questions: slot i of each chapter, easy, easy, medium, medium, hard, hard. */
const Q6 = (...f: Gen[]) => (rnd: Rnd): Question[] => six((i, level) => f[i](rnd, level));
const dv = (d: number) => Q6(dvFact(d), dvThink(d), dvCtx(d), dvNext(d), dvLeft(d), dvSum(d));
const tf = (S: number[], lo: number, hi: number, mul: boolean) => Q6(tfDiv(S, lo, hi), mul ? tfMul(S, lo, hi) : tfDiv(S, lo + 1, hi), tfFalse(S, lo, hi, mul), tfEqual(S, lo, hi), tfCmp(S, lo, hi), tfFam(S, lo, hi));
const sort = (S: number[]) => Q6(srtIs(S), srtLess(S), srtNot(S), srtOdd(S), srtFirst(S), srtCount(S));
const T4 = {
  // 4-1
  arr: Q6(arDiv, arFact, arSame, arRow, arTurn, arCols),
  f12: Q6(rlDiv, rlMul, rlNot, rlMiss, rlTwo, rlStory),
  rel: Q6(rFam, rWhich, rTwoOnly, rHelp, rBoth, rErr),
  grp: Q6(grDiv, grHow, grSwap, grMiss, grLess, grBoth),
  // 4-2
  d2: dv(2), d3: dv(3), d4: dv(4), d5: dv(5), tf5: tf(U5, 2, 5, true),
  words: Q6(tmName, tmProd, tmPart, tmQuot, tmSP, tmMix),
  // 4-3
  d6: dv(6), d7: dv(7), tfF: tf(F, 2, 10, false), sF: sort(F), d10: dv(10),
  // 4-4
  d8: dv(8), d9: dv(9), tfG: tf(G, 2, 10, false), sG: sort(G),
  // 4-5
  eo: Q6(eoWhich(true), eoWhich(false), eoSum, eoDiff, eoThree, eoCount),
  eoP: Q6(epWhich(true), epWhich(false), epRule, epCount, epRow, epSum),
  // 4-6
  z1: Q6(z1True, z1Blank, z1Cant, z1Each, z1Sum, z1Three),
  d1: Q6(dvFact(1), dvThink(1), dvCtx(1), d1Whole, dvSum(1), d1Mix),
  zo: Q6(zoBig, zoEq(true), zoEq(false), zoBlank, zoMix, zoFalse),
  // 4-7
  pr: Q6(pDiv, pDivisor, pDividend, pWhich, pSum, pMore),
  wp: Q6(wpMul, wpDiv, wpMeas, wpOp, wpTwo, wpRows),
  tfA: tf(A, 2, 10, true),
  // 4-8, 4-9
  mn: Q6(mnMul, mnDivisor, mnDividend, mnSides, mnDivDiv, mnPlus),
  ms: Q6(msGroups, msSize, msEq, msPrice, msHave, msSame),
};

// ---- Topic 4 introductions (11s, 12s, 13s and numbers past 1000: never a question's numbers) ----
const REL: IntroPart = { heading: "Multiplication and division", text: "Multiplication and division are related: they use the same three numbers. An array of 11 rows of 12 shows 11 × 12 = 132, so 132 ÷ 11 = 12 and 132 ÷ 12 = 11. To divide, think of the multiplication with the missing factor. Turning an array makes the rows the columns; the number of things stays the same. A fact family has two multiplications and two divisions, or only one of each when both factors are the same." };
const DIVI = (d: number, tip: string): IntroPart => ({ heading: `Dividing by ${d}`, text: `${tip} One more group of ${d} makes the quotient one more. When things are shared and then some are given away, divide first, then take away. Two quotients with the same divisor can be added: the groups add up.` });
const TFI: IntroPart = { heading: "True or false", text: "A number sentence is true when both sides are worth the same. Work out each side. If it is false, say the right answer. Two different divisions can have the same quotient. > means greater than and < means less than. A fact family helps: if a × b = c, then c ÷ a = b and c ÷ b = a." };
const SRI: IntroPart = { heading: "Sorting division facts", text: "To sort a division fact into a box, find its quotient first, then read the box: a quotient, less than, more than, or odd. A quotient is odd when it ends in 1, 3, 5, 7 or 9. To put facts in order, compare their quotients. To count the facts with one quotient, check each fact." };
const WORDS: IntroPart = { heading: "Words for the four operations", text: "The answer of an addition is the sum, and the numbers added are addends. The answer of a subtraction is the difference. In a multiplication, the numbers are factors and the answer is the product. In a division, the number divided is the dividend, the number you divide by is the divisor, and the answer is the quotient." };
const EOI: IntroPart = { heading: "Even and odd numbers", text: "A number is even when its ones digit is 0, 2, 4, 6 or 8, and odd when it is 1, 3, 5, 7 or 9, however big the number is. Even plus even and odd plus odd are even; even plus odd is odd. The same holds for a difference. For three numbers, count the odd ones: an even count makes an even sum. Even and odd numbers take turns." };
const EPI: IntroPart = { heading: "Even and odd products", text: "A product is odd only when both factors are odd. If one factor is even, the product is even. So an even number times any number is even, and an odd number times a number is even or odd like that number. In a row of the multiplication table for an odd number, the products take turns: odd, even, odd. For a sum of products, find whether each product is even or odd first." };
const Z1I: IntroPart = { heading: "Dividing with 0 and 1", text: "A number divided by itself is 1: 13 things in 13 groups is 1 in each. A number divided by 1 is the same number. 0 divided by a number is 0: nothing to share. You cannot divide by 0: no number of groups of 0 makes 13. Times 0 makes 0 and times 1 keeps the number." };
const PRI: IntroPart = { heading: "Division facts", text: "To divide, think of the multiplication: how many groups of the divisor make the dividend? A missing divisor or dividend comes from the same fact. To add or compare two divisions, find each quotient first." };
const WPI: IntroPart = { heading: "Multiplication and division stories", text: "Equal groups put together: multiply. A total shared into equal groups, or split into groups of a size: divide. Find what is known: the number of groups, the size of each group, or the total. In two-step stories, do one step, then use its answer for the next." };
const MNI: IntroPart = { heading: "Missing numbers", text: "A missing number can be a factor, a divisor or a dividend. Use the fact family: if ___ ÷ 13 = 2, then 13 × 2 is the missing number. When both sides have numbers, work out the side you know first, then find the number that makes the other side the same." };
const MSI: IntroPart = { heading: "Stories with a missing factor", text: "When a story gives the total and the size of each group, the number of groups is missing: ? × size = total. When it gives the total and the number of groups, the size is missing. Write the equation with ? for the unknown. If some things were there first, take them away before you divide." };

const T4I = {
  arr: [REL, ex("An array of 13 rows of 11 shows 13 × 11 = 143, so 143 ÷ 13 = 11 and 143 ÷ 11 = 13. An array with 11 columns has 11 in each row.")],
  f12: [REL, ex("13 × 12 = 156, so 156 ÷ 13 = 12 and 156 ÷ 12 = 13. The fact family of 12, 13 and 156 has 4 facts. A crate holds 13 melons: 156 melons fill 12 crates.")],
  rel: [REL, ex("The fact family of 11, 13 and 143: 11 × 13, 13 × 11, 143 ÷ 11 = 13 and 143 ÷ 13 = 11. 13, 13 and 169 make a family of two facts.")],
  grp: [REL, ex("12 trays of 13 buns: 12 × 13 = 156, so 156 ÷ 12 = 13. Groups of 13 from 156 make 12 groups; 156 in 13 groups is 12 in each.")],
  d2: [DIVI(2, "Dividing by 2 is finding half. Pairs of 2: count the pairs."), ex("26 ÷ 2 is half of 26: 13. 28 ÷ 2 is one more: 14. 13 pairs of socks are 26 socks.")],
  d3: [DIVI(3, "To divide by 3, think of the 3s fact: 3 × ___ = the number."), ex("39 ÷ 3: 3 × 13 = 39, so 13. 42 ÷ 3 is one more: 14. 13 tricycles have 39 wheels.")],
  d4: [DIVI(4, "To divide by 4, find half, then half again, or think 4 × ___."), ex("52 ÷ 4: half of 52 is 26, half of 26 is 13. 13 cars have 52 wheels.")],
  d5: [DIVI(5, "To divide by 5, count by 5s or think 5 × ___ = the number."), ex("65 ÷ 5: 5 × 13 = 65, so 13. 70 ÷ 5 is one more: 14.")],
  tf5: [TFI, ex("13 × 3 = 39 is true. 39 ÷ 3 = 12 is false: 39 ÷ 3 = 13. 52 ÷ 4 = 26 ÷ 2 is true: both are 13.")],
  words: [WORDS, ex("In 143 ÷ 11 = 13, 143 is the dividend, 11 the divisor and 13 the quotient. The product of 11 and 13 is 143. Two numbers with a sum of 24 and a product of 143 are 11 and 13.")],
  d6: [DIVI(6, "To divide by 6, think 6 × ___, or divide by 3 and then by 2. A box of eggs holds 6."), ex("78 ÷ 6: 6 × 13 = 78, so 13. 84 ÷ 6 is one more: 14.")],
  d7: [DIVI(7, "To divide by 7, think 7 × ___ = the number. A week has 7 days."), ex("91 ÷ 7: 7 × 13 = 91, so 91 days are 13 weeks. 98 ÷ 7 is one more: 14.")],
  tfF: [TFI, ex("130 ÷ 10 = 13 is true. 65 ÷ 5 = 12 is false: 65 ÷ 5 = 13. 52 ÷ 4 > 36 ÷ 3 is true, because 13 > 12.")],
  sF: [SRI, ex("65 ÷ 5 and 39 ÷ 3 belong in the box \"Quotient is 13\". 130 ÷ 10 = 13 is odd; 120 ÷ 10 = 12 is even.")],
  d10: [DIVI(10, "To divide a number of tens by 10, take away its 0: 10 × ___ = the number. A dime is 10 cents."), ex("130 ÷ 10 = 13: 10 × 13 = 130. 140 ÷ 10 is one more: 14. 130 cents make 13 dimes.")],
  d8: [DIVI(8, "To divide by 8, think 8 × ___, or find half three times. A spider has 8 legs."), ex("104 ÷ 8: 8 × 13 = 104, so 13 spiders have 104 legs. 112 ÷ 8 is one more: 14.")],
  d9: [DIVI(9, "To divide by 9, think 9 × ___ = the number. A baseball team has 9 players."), ex("117 ÷ 9: 9 × 13 = 117, so 13 teams. 126 ÷ 9 is one more: 14.")],
  tfG: [TFI, ex("117 ÷ 9 = 13 is true. 104 ÷ 8 = 12 is false: 104 ÷ 8 = 13. 91 ÷ 7 > 72 ÷ 6 is true, because 13 > 12.")],
  sG: [SRI, ex("78 ÷ 6, 91 ÷ 7 and 117 ÷ 9 belong in the box \"Quotient is 13\". 104 ÷ 8 = 13 is odd.")],
  eo: [EOI, ex("4316 ends in 6, so it is even; 2135 is odd. 2135 plus 1248 is odd plus even: odd. From 1201 to 1210, 5 numbers are even.")],
  eoP: [EPI, ex("13 × 11 is odd × odd: 143, odd. 12 × 13 has an even factor: 156, even. 13 × 13 plus 12 × 11 is odd plus even: odd.")],
  z1: [Z1I, ex("13 ÷ 13 = 1, 13 ÷ 1 = 13 and 0 ÷ 13 = 0. 13 ÷ 0 cannot be done.")],
  d1: [Z1I, ex("13 ÷ 1 = 13: 13 groups of 1. 1 × 13 = 13, so 13 ÷ 1 = 13. 13 ÷ 13 = 1.")],
  zo: [Z1I, ex("135 ÷ 1 = 135, 135 ÷ 135 = 1, 0 ÷ 135 = 0 and 135 × 0 = 0. 135 ÷ 1 = 1 is false.")],
  pr: [PRI, ex("143 ÷ 11 = 13 because 11 × 13 = 143. 143 ÷ ___ = 13: the missing divisor is 11. ___ ÷ 11 = 13: the dividend is 143.")],
  wp: [WPI, ex("13 packs of 12 cups are 156 cups. 156 cups shared by 13 tables: 12 each. 12 boxes of 13 shared by 4: 156 ÷ 4.")],
  tfA: [TFI, ex("13 × 12 = 156 is true. 156 ÷ 12 = 12 is false: 156 ÷ 12 = 13. 143 ÷ 11 < 168 ÷ 12 is true, because 13 < 14.")],
  mn: [MNI, ex("___ × 13 = 143: 11 × 13 = 143, so 11. 156 ÷ ___ = 13: 12. ___ ÷ 12 = 13: 156. 156 ÷ 12 = ___ × 13: 1.")],
  ms: [MSI, ex("Bags of 13 marbles, 143 marbles in all: ? × 13 = 143, so 11 bags. 12 strings with 156 beads: 12 × ? = 156, so 13 beads.")],
};

export const CHAPTERS: GkChapter[] = [
  C("4.1.1", T4I.arr, T4.arr),
  C("4.1.2", T4I.f12, T4.f12),
  C("4.1.3", T4I.rel, T4.rel),
  C("4.1.4", T4I.grp, T4.grp),
  C("4.2.1", T4I.d2, T4.d2),
  C("4.2.2", T4I.d3, T4.d3),
  C("4.2.3", T4I.d4, T4.d4),
  C("4.2.4", T4I.d5, T4.d5),
  C("4.2.5", T4I.tf5, T4.tf5),
  C("4.2.6", T4I.words, T4.words),
  C("4.3.1", T4I.d6, T4.d6),
  C("4.3.2", T4I.d7, T4.d7),
  C("4.3.3", T4I.tfF, T4.tfF),
  C("4.3.4", T4I.sF, T4.sF),
  C("4.3.5", T4I.d10, T4.d10),
  C("4.4.1", T4I.d8, T4.d8),
  C("4.4.2", T4I.d9, T4.d9),
  C("4.4.3", T4I.tfG, T4.tfG),
  C("4.4.4", T4I.sG, T4.sG),
  C("4.5.1", T4I.eo, T4.eo),
  C("4.5.2", T4I.eoP, T4.eoP),
  C("4.6.1", T4I.z1, T4.z1),
  C("4.6.2", T4I.d1, T4.d1),
  C("4.6.3", T4I.zo, T4.zo),
  C("4.7.1", T4I.pr, T4.pr),
  C("4.7.2", T4I.wp, T4.wp),
  C("4.7.3", T4I.tfA, T4.tfA),
  C("4.8.1", T4I.mn, T4.mn),
  C("4.9.1", T4I.ms, T4.ms),
];
