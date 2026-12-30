// Math mode M9, Grade 3 Topic 2
// ==== Topic 2: Multiplication Facts: Use Patterns. Grades 1 and 2 skip-count by 2s, 5s, 10s and 100s and find even and
// odd numbers; Grade 2 Topic 16 and Grade 3 Topic 1 write × as equal groups, arrays and jumps. Topic 2 learns the facts
// of 0, 1, 2, 5, 9 and 10 through their patterns (Common Core 3.OA.C.7, 3.OA.D.9, 3.OA.B.5, 3.OA.A.3-4, 3.OA.D.8): doubles
// and even products, 5s as half of 10s and minutes on a clock, 9s as 10s take away one group (digits that add up to 9, the
// swapped-digit mistake), 10s with a 0 after the number, the zero and identity properties with numbers up to 99, the
// missing factor on either side, which number can or cannot be a product, skip-counting to the nth number, counting back
// and past 100, the numbers said by 2s and by 5s, coins (nickels, dimes, pennies), change from 50 or 100 dollars, two
// kinds of packs, comparing amounts, and equations with ? that model a story (Lesson 2-6, one factor at most 5, as Topic
// 1's Lesson 1-6). Grade 3's own story sentences; the introductions use 11s, 12s and numbers past 100, so no question is
// answered there. ====
import type { Thing } from "../../render/art-count";
import { ex, type GkChapter, int, NAMES, pick, type Rnd, shuffled, six } from "../gk";
import type { IntroPart, Level, Question } from "../course";
import { textQ } from "../g1";
import { arr, C, gp, M, nm, nq, PICT, re, skip, X } from "./shared";

const T = (rnd: Rnd) => pick(rnd, PICT);
const P = (t: Thing) => nm(t, 2);
const who = (rnd: Rnd) => pick(rnd, NAMES);
const two = (rnd: Rnd) => shuffled(rnd, NAMES).slice(0, 2);
/** A number from lo to hi that is none of `not`. */
const other = (rnd: Rnd, lo: number, hi: number, not: number[] = []) => re(() => { const x = int(rnd, lo, hi); return not.includes(x) ? undefined : x; });
/** 63 → 36: a product with its digits swapped. */
const swap = (s: number) => Number(String(s).split("").reverse().join(""));

// ---- shared forms ----
/** "Find the missing factor: ___ × 9 = 63" (the blank first) or "9 × ___ = 63". */
function blankF(rnd: Rnd, level: Level, f: number, lo = 4, hi = 10, left = rnd() < 0.5): Question {
  const k = other(rnd, lo, hi, [f]), p = f * k, eq = left ? `___ ${X} ${f} = ${p}` : `${f} ${X} ___ = ${p}`;
  const why = f === 1 ? `Any number times 1 is that number: ${left ? `${k} ${X} 1` : `1 ${X} ${k}`} = ${k}.` : `Count by ${f}s to ${p}: ${skip(f, k)}. That is ${k} groups of ${f}, so ${left ? `${k} ${X} ${f}` : `${f} ${X} ${k}`} = ${p}.`;
  return nq(level, `Find the missing factor: ${eq}`, k, [[p, `${p} is the product; the blank is a factor. ${why}`], [p - f, `Do not take ${f} away from ${p}. ${why}`], [f, `${f} is the factor you know. ${why}`], [k + 1, why], [k - 1, why]], `${k}. ${why}`);
}
/** "Which number can be 2 × a number from 1 to 10?" (f = 2: even; f = 5: ends in 0 or 5). */
function canBe(rnd: Rnd, level: Level, f: 2 | 5): Question {
  const k = int(rnd, 4, 10), s = f * k, rule = f === 2 ? "Every product of 2 is even: it ends in 0, 2, 4, 6 or 8." : "Every product of 5 ends in 0 or 5.";
  const bad = shuffled(rnd, f === 2 ? [s - 3, s - 1, s + 1, s + 3] : [s - 3, s - 1, s + 2, s + 4]).slice(0, 3);
  return nq(level, `Which number can be ${f} ${X} a number from 1 to 10?`, s, bad.map((b): [number, string] => [b, `${b} ends in ${b % 10}. ${rule} ${f} ${X} ${k} = ${s}.`]), `${s}. ${rule} ${f} ${X} ${k} = ${s}.`);
}
/** "Find the product: 7 × 9" (or 9 × 7), with the mistakes of that factor. */
function prod(rnd: Rnd, level: Level, f: number, lo = 3, hi = 10): Question {
  const m = other(rnd, lo, hi, [f]), s = f * m, first = rnd() < 0.5, e = first ? `${f} ${X} ${m}` : `${m} ${X} ${f}`;
  const why = f === 9 ? `10 ${X} ${m} = ${10 * m}, take away one ${m}: ${10 * m} ${M} ${m} = ${s}.` : f === 10 ? `Write ${m} with a 0 after it: ${s}.` : f === 5 ? `Half of 10 ${X} ${m} = ${10 * m} is ${s}.` : f === 2 ? `The double of ${m}: ${m} + ${m} = ${s}.` : `${f} ${X} ${m} = ${s}.`;
  const c: [number, string][] = [[f + m, `${X} is not +. ${why}`], [s - f, `That is one ${f} too few. ${why}`], [s + f, `That is one ${f} too many. ${why}`]];
  if (f === 9 && s % 10 && swap(s) !== s) c.unshift([swap(s), `The digits are swapped: ${swap(s)} is 9 ${X} ${swap(s) / 9}. ${why}`]);
  if (f === 10) c.unshift([m, `Do not forget the 0. ${why}`]);
  return nq(level, `Find the product: ${e}`, s, c, `${s}. ${why}`);
}

// ---- 2-1: 2 as a factor ----
/** "There are 7 trays with 2 stars on each. What is 7 × 2?" */
function f2Pic(rnd: Rnd, level: Level): Question {
  const t = T(rnd), k = int(rnd, 6, 10), s = 2 * k, why = `${k} trays of 2: count by 2s, ${skip(2, k)}. ${k} ${X} 2 = ${s}.`;
  return nq(level, `There are ${k} trays with 2 ${P(t)} on each. What is ${k} ${X} 2?`, s, [[k + 2, `${X} is not +. ${why}`], [s - 2, `One tray was missed. ${why}`], [s + 2, `There are ${k} trays, not ${k + 1}. ${why}`], [k, `That counts the trays only. ${why}`]], `${s}. ${why}`, { pic: gp(t, k, 2) });
}
/** "What is 2 × 8? Think of the double of 8." */
function f2Double(rnd: Rnd, level: Level): Question {
  const n = int(rnd, 6, 10), s = 2 * n, why = `2 ${X} ${n} is 2 groups of ${n}, the double of ${n}: ${n} + ${n} = ${s}.`;
  return nq(level, `What is 2 ${X} ${n}? Think of the double of ${n}.`, s, [[n + 2, `${X} is not +: double ${n}. ${why}`], [s - 1, `${s - 1} is odd, and a product of 2 is even. ${why}`], [s + 2, `That is the double of ${n + 1}. ${why}`], [s - 2, `That is the double of ${n - 1}. ${why}`]], `${s}. ${why}`);
}
/** "Socks come in pairs. Kai has 8 pairs of socks. How many socks does Kai have?" */
function f2Socks(rnd: Rnd, level: Level): Question {
  const w = who(rnd), n = int(rnd, 6, 10), s = 2 * n, why = `A pair is 2: ${n} pairs are ${n} ${X} 2 = ${s} (${skip(2, n)}).`;
  return nq(level, `Socks come in pairs. ${w} has ${n} pairs of socks. How many socks does ${w} have?`, s, [[n, `${n} is the number of pairs. ${why}`], [n + 2, `${X} is not +. ${why}`], [s + 2, `That is ${n + 1} pairs. ${why}`], [s - 2, `That is ${n - 1} pairs. ${why}`]], `${s}. ${why}`);
}
/** "A bike has 2 wheels. There are 9 bikes in the yard, and 3 of them ride away. How many wheels are still in the yard?" */
function f2Bikes(rnd: Rnd, level: Level): Question {
  const k = int(rnd, 6, 10), j = int(rnd, 2, 4), r = 2 * (k - j), why = `${k} ${M} ${j} = ${k - j} bikes stay, with 2 wheels each: ${k - j} ${X} 2 = ${r}.`;
  return nq(level, `A bike has 2 wheels. There are ${k} bikes in the yard, and ${j} of them ride away. How many wheels are still in the yard?`, r, [[2 * k, `That is before the ${j} bikes ride away. ${why}`], [2 * k - j, `Each bike that goes takes 2 wheels, not 1. ${why}`], [k - j, `That counts the bikes, not the wheels. ${why}`], [r + 2, `That is one bike too many. ${why}`]], `${r}. ${why}`);
}

// ---- 2-1: 5 as a factor ----
/** "The array has 5 rows of 8 hearts. What is 5 × 8?" */
function f5Arr(rnd: Rnd, level: Level): Question {
  const t = T(rnd), k = int(rnd, 6, 10), s = 5 * k, why = `5 rows of ${k}: ${skip(k, 5)}. 5 ${X} ${k} = ${s}.`;
  return nq(level, `The array has 5 rows of ${k} ${P(t)}. What is 5 ${X} ${k}?`, s, [[5 + k, `${X} is not +. ${why}`], [4 * k, `A row was missed. ${why}`], [6 * k, `There are 5 rows, not 6. ${why}`], [s - 5, `Count the rows, then count by ${k}s. ${why}`]], `${s}. ${why}`, { pic: arr(t, 5, k) });
}
/** "On a clock, the minute hand takes 5 minutes to go from one number to the next. How many minutes does it take from the 12 to the 7?" */
function f5Clock(rnd: Rnd, level: Level): Question {
  const k = int(rnd, 3, 10), s = 5 * k, why = `From the 12 to the ${k} is ${k} steps of 5 minutes: ${k} ${X} 5 = ${s} (${skip(5, k)}).`;
  return nq(level, `On a clock, the minute hand takes 5 minutes to go from one number to the next. How many minutes does it take from the 12 to the ${k}?`, s, [[k, `Each step is 5 minutes, not 1. ${why}`], [s - 5, `That stops one number early. ${why}`], [s + 5, `That goes one number too far. ${why}`], [k + 5, `${X} is not +. ${why}`]], `${s}. ${why}`);
}
/** "Use 10 × 7 = 70 to find 5 × 7." */
function f5Half(rnd: Rnd, level: Level): Question {
  const k = int(rnd, 3, 10), s = 5 * k, why = `5 is half of 10, so 5 ${X} ${k} is half of 10 ${X} ${k}: half of ${10 * k} is ${s}.`;
  return nq(level, `Use 10 ${X} ${k} = ${10 * k} to find 5 ${X} ${k}.`, s, [[10 * k, `That is 10 ${X} ${k}. ${why}`], [10 * k - 5, `Take half; do not take away 5. ${why}`], [s + 5, `That is 5 ${X} ${k + 1}. ${why}`], [k + 5, `${X} is not +. ${why}`]], `${s}. ${why}`);
}
/** "A nickel is 5 cents. Lea has 9 nickels and spends 4 of them. How many cents does Lea have left?" */
function f5Nickels(rnd: Rnd, level: Level): Question {
  const w = who(rnd), k = int(rnd, 6, 10), j = int(rnd, 2, 4), r = 5 * (k - j), why = `${k} ${M} ${j} = ${k - j} nickels are left: ${k - j} ${X} 5 = ${r} cents.`;
  return nq(level, `A nickel is 5 cents. ${w} has ${k} nickels and spends ${j} of them. How many cents does ${w} have left?`, r, [[5 * k, `That is before ${w} spends ${j} nickels. ${why}`], [k - j, `That counts the nickels, not the cents. ${why}`], [5 * k - j, `Each nickel spent is 5 cents, not 1. ${why}`], [r + 5, `That is one nickel too many. ${why}`]], `${r}. ${why}`);
}

// ---- 2-1: skip-counting ----
/** "Skip-count by 5s: 35, 40, 45, ___. What number comes next?" */
function skNext(rnd: Rnd, level: Level): Question {
  const f = pick(rnd, [2, 5]), a = f * int(rnd, 6, 18), s = a + 3 * f, why = `Each number is ${f} more than the one before: ${a + 2 * f} and ${f} more is ${s}.`;
  return nq(level, `Skip-count by ${f}s: ${a}, ${a + f}, ${a + 2 * f}, ___. What number comes next?`, s, [[a + 2 * f + 1, `Count on by ${f}s, not by 1. ${why}`], [a + 4 * f, `That skips a number. ${why}`], [a + 2 * f + 10, `Count on by ${f}s, not by 10. ${why}`]], `${s}. ${why}`);
}
/** "Count by 5s, starting at 5. What is the 8th number you say?" */
function skNth(rnd: Rnd, level: Level): Question {
  const f = pick(rnd, [2, 5, 10]), k = int(rnd, 5, 10), s = f * k, why = `The ${k}th number is ${k} groups of ${f}: ${skip(f, k)}. ${k} ${X} ${f} = ${s}.`;
  return nq(level, `Count by ${f}s, starting at ${f}. What is the ${k}th number you say?`, s, [[s - f, `That is the ${k - 1}th number. ${why}`], [s + f, `That is the ${k + 1}th number. ${why}`], [f + k, `${X} is not +. ${why}`], [k, `${k} tells which number; count by ${f}s. ${why}`]], `${s}. ${why}`);
}
/** "What number is missing? 140, 150, ___, 170" (past 100 too). */
function skMissing(rnd: Rnd, level: Level): Question {
  const f = pick(rnd, [2, 5, 10]), a = f * int(rnd, f === 10 ? 8 : 15, f === 2 ? 60 : f === 5 ? 30 : 15), s = a + 2 * f, why = `Count by ${f}s: ${a}, ${a + f}, ${s}, ${a + 3 * f}. ${a + f} and ${f} more is ${s}.`;
  return nq(level, `What number is missing? ${a}, ${a + f}, ___, ${a + 3 * f}`, s, [[a + f + 1, `Count on by ${f}s, not by 1. ${why}`], [a + 3 * f + f, `That is the number after ${a + 3 * f}. ${why}`], [s + (f === 10 ? 5 : 10), `The numbers go up by ${f}. ${why}`]], `${s}. ${why}`);
}
/** "Count back by 5s: 85, 80, 75, ___. What number comes next?" */
function skBack(rnd: Rnd, level: Level): Question {
  const f = pick(rnd, [2, 5, 10]), s = f * int(rnd, f === 10 ? 8 : 12, f === 2 ? 50 : f === 5 ? 30 : 18), r = s - 3 * f, why = `Counting back takes ${f} away each time: ${s - 2 * f} and ${f} less is ${r}.`;
  return nq(level, `Count back by ${f}s: ${s}, ${s - f}, ${s - 2 * f}, ___. What number comes next?`, r, [[s - 2 * f - 1, `Count back by ${f}s, not by 1. ${why}`], [s - 4 * f, `That skips a number. ${why}`], [s - 2 * f + f, `That counts up again. ${why}`]], `${r}. ${why}`);
}
/** "Which number do you say when you count by 2s from 0, and also when you count by 5s from 0?" */
function skBoth(rnd: Rnd, level: Level): Question {
  const j = int(rnd, 2, 9), s = 10 * j, bad = shuffled(rnd, [s - 5, s + 5, s - 2, s + 2, s + 4]).slice(0, 3);
  const why = (b: number) => b % 2 ? `${b} is odd, so counting by 2s skips it.` : `${b} does not end in 0 or 5, so counting by 5s skips it.`;
  return nq(level, "Which number do you say when you count by 2s from 0, and also when you count by 5s from 0?", s, bad.map((b): [number, string] => [b, `${why(b)} Numbers said in both counts are tens.`]), `${s}. It is even and ends in 0: by 2s and by 5s you both say ${s}.`);
}
/** "Start at 125 and count on by 5s. Say 6 more numbers. What is the last number you say?" */
function skPast(rnd: Rnd, level: Level): Question {
  const f = pick(rnd, [2, 5, 10]), k = int(rnd, 4, 7), a = f * int(rnd, Math.ceil(101 / f), Math.floor((200 - k * f) / f)), s = a + k * f;
  const why = `${k} more numbers add ${k} groups of ${f}: ${k} ${X} ${f} = ${k * f}, and ${a} and ${k * f} more is ${s}.`;
  return nq(level, `Start at ${a} and count on by ${f}s. Say ${k} more numbers. What is the last number you say?`, s, [[s - f, `That is ${k - 1} more numbers. ${why}`], [s + f, `That is ${k + 1} more numbers. ${why}`], [a + k, `Count on by ${f}s, not by 1. ${why}`], [k * f, `Start at ${a}, not at 0. ${why}`]], `${s}. ${why}`, {}, 230);
}

// ---- 2-2: 9 as a factor ----
/** "The array has 4 rows of 9 coins. What is 4 × 9?" */
function f9Arr(rnd: Rnd, level: Level): Question {
  const t = T(rnd), k = int(rnd, 3, 6), s = 9 * k, why = `${k} rows of 9: ${skip(9, k)}. ${k} ${X} 9 = ${s}.`;
  return nq(level, `The array has ${k} rows of 9 ${P(t)}. What is ${k} ${X} 9?`, s, [[k + 9, `${X} is not +. ${why}`], [s - 9, `A row was missed. ${why}`], [s + 9, `There are ${k} rows. ${why}`], [10 * k, `Each row has 9, not 10. ${why}`]], `${s}. ${why}`, { pic: arr(t, k, 9) });
}
/** "10 × 7 = 70. 9 × 7 is one group of 7 less. What is 9 × 7?" */
function f9Ten(rnd: Rnd, level: Level): Question {
  const k = int(rnd, 4, 9), s = 9 * k, why = `9 groups of ${k} are 10 groups take away one group: ${10 * k} ${M} ${k} = ${s}.`;
  return nq(level, `10 ${X} ${k} = ${10 * k}. 9 ${X} ${k} is one group of ${k} less. What is 9 ${X} ${k}?`, s, [[10 * k - 1, `Take away one group of ${k}, not 1. ${why}`], [10 * k, `That is 10 ${X} ${k}. ${why}`], [10 * k - 10, `Take away ${k}, not 10. ${why}`], [s - 9, `That is 9 ${X} ${k - 1}. ${why}`]], `${s}. ${why}`);
}
/** "Tickets cost 9 dollars each. Sam buys 6 tickets and pays with 100 dollars. How many dollars does Sam get back?" */
function f9Change(rnd: Rnd, level: Level): Question {
  const w = who(rnd), k = int(rnd, 3, 10), c = 9 * k, r = 100 - c, why = `The tickets cost ${k} ${X} 9 = ${c} dollars. ${100} ${M} ${c} = ${r}.`;
  return nq(level, `Tickets cost 9 dollars each. ${w} buys ${k} tickets and pays with 100 dollars. How many dollars does ${w} get back?`, r, [[c, `That is what the tickets cost. ${why}`], [r - 9, `That is ${k + 1} tickets. ${why}`], [r + 9, `That is ${k - 1} tickets. ${why}`], [100 - 9 - k, `Multiply first: ${k} tickets at 9 dollars. ${why}`]], `${r}. ${why}`);
}
/** "Which 9s fact is true?" */
function f9True(rnd: Rnd, level: Level): Question {
  const [k, a, b, c] = re(() => { const l = shuffled(rnd, [3, 4, 5, 6, 7, 8, 9]).slice(0, 4); return swap(9 * l[1]) !== 9 * l[1] ? l : undefined; });
  const R = `9 ${X} ${k} = ${9 * k}`, why = `9 ${X} ${k} is 10 ${X} ${k} take away ${k}: ${10 * k} ${M} ${k} = ${9 * k}.`;
  return textQ(level, "Which 9s fact is true?", R, [[`9 ${X} ${a} = ${swap(9 * a)}`, `9 ${X} ${a} = ${9 * a}: the digits are swapped. ${why}`], [`9 ${X} ${b} = ${10 * b - 1}`, `9 ${X} ${b} = ${9 * b}: take away ${b}, not 1. ${why}`], [`9 ${X} ${c} = ${9 * c + 9}`, `9 ${X} ${c} = ${9 * c}; ${9 * c + 9} is 9 ${X} ${c + 1}. ${why}`]], `${R}. ${why}`);
}

// ---- 2-3: 0 and 1 with equal groups ----
/** "Each tray has 1 star. Which multiplication sentence tells how many stars there are?" */
function z1Sent(rnd: Rnd, level: Level): Question {
  const t = T(rnd), k = int(rnd, 3, 8), R = `${k} ${X} 1 = ${k}`, why = `${k} trays with 1 on each: ${k} groups of 1 are ${k}.`;
  return textQ(level, `Each tray has 1 ${nm(t, 1)}. Which multiplication sentence tells how many ${P(t)} there are?`, R, [[`${k} ${X} 1 = ${k + 1}`, `Times 1 does not add 1. ${why}`], [`1 ${X} 1 = 1`, `There are ${k} trays, not 1. ${why}`], [`${k} ${X} 0 = 0`, `Each tray has 1, not 0. ${why}`]], `${R}. ${why}`, { pic: gp(t, k, 1) });
}
/** "The trays are empty. Which multiplication sentence tells how many stars are on them?" */
function z0Sent(rnd: Rnd, level: Level): Question {
  const t = T(rnd), k = int(rnd, 3, 8), R = `${k} ${X} 0 = 0`, why = `${k} trays with 0 on each: ${k} groups of nothing are 0.`;
  return textQ(level, `The trays are empty. Which multiplication sentence tells how many ${P(t)} are on them?`, R, [[`${k} ${X} 0 = ${k}`, `The trays are not things on the trays. ${why}`], [`${k} ${X} 1 = ${k}`, `No tray has 1 on it. ${why}`], [`1 ${X} 0 = 0`, `There are ${k} trays, not 1. ${why}`]], `${R}. ${why}`, { pic: gp(t, k, 0) });
}
/** "There is 1 tray with 7 hearts. What is 1 × 7?" */
function z1One(rnd: Rnd, level: Level): Question {
  const t = T(rnd), n = int(rnd, 6, 9), why = `1 group of ${n} is ${n}: 1 ${X} ${n} = ${n}.`;
  return nq(level, `There is 1 tray with ${n} ${P(t)}. What is 1 ${X} ${n}?`, n, [[1, `There is 1 tray, with ${n} on it. ${why}`], [n + 1, `Times 1 does not add 1. ${why}`], [0, `That would be an empty tray. ${why}`], [n - 1, why]], `${n}. ${why}`, { pic: gp(t, 1, n) });
}
/** "8 children each have 1 kite. Which multiplication tells how many kites there are?" */
function z1Kids(rnd: Rnd, level: Level): Question {
  const k = int(rnd, 3, 10), R = `${k} ${X} 1`, why = `${k} children, 1 kite each: ${k} groups of 1, ${k} ${X} 1 = ${k}.`;
  return textQ(level, `${k} children each have 1 kite. Which multiplication tells how many kites there are?`, R, [[`${k} ${X} 0`, `Each child has 1 kite, not 0. ${why}`], [`1 ${X} 1`, `There are ${k} children. ${why}`], [`${k} + 1`, `Equal groups: multiply, do not add. ${why}`]], `${R}. ${why}`);
}
/** "Some trays hold 1 coin and some are empty. Which number sentence tells how many coins there are?" */
function z01Mix(rnd: Rnd, level: Level): Question {
  const t = T(rnd), a = int(rnd, 3, 5), b = other(rnd, 2, 4, [a]), R = `${a} ${X} 1 + ${b} ${X} 0 = ${a}`, why = `${a} trays of 1 make ${a}; ${b} empty trays add 0.`;
  return textQ(level, `Some trays hold 1 ${nm(t, 1)} and some are empty. Which number sentence tells how many ${P(t)} there are?`, R, [[`${a} ${X} 1 + ${b} ${X} 0 = ${a + b}`, `Empty trays hold 0. ${why}`], [`${b} ${X} 1 + ${a} ${X} 0 = ${b}`, `There are ${a} trays with 1, not ${b}. ${why}`], [`${a + b} ${X} 1 = ${a + b}`, `Not every tray has 1. ${why}`]], `${R}. ${why}`, { pic: { kind: "groups", t, sizes: [...Array(a).fill(1), ...Array(b).fill(0)] } });
}
/** "Mei has 7 boxes. 4 boxes hold 1 ball each, and the other boxes are empty. How many balls are in the boxes?" */
function z01Boxes(rnd: Rnd, level: Level): Question {
  const w = who(rnd), j = int(rnd, 2, 6), e = other(rnd, 2, 4, [j]), k = j + e, why = `${j} boxes of 1: ${j} ${X} 1 = ${j}. ${e} empty boxes: ${e} ${X} 0 = 0. ${j} in all.`;
  return nq(level, `${w} has ${k} boxes. ${j} boxes hold 1 ball each, and the other boxes are empty. How many balls are in the boxes?`, j, [[k, `The empty boxes hold 0 balls. ${why}`], [e, `${e} is the number of empty boxes. ${why}`], [j + 1, why], [j - 1, why]], `${j}. ${why}`);
}

// ---- 2-3: multiplying by 0 or 1 ----
/** "What is the product of 47 and 1?" */
function p1Val(rnd: Rnd, level: Level): Question {
  const n = int(rnd, 11, 99), why = `Any number times 1 is that number: ${n} ${X} 1 = ${n}.`;
  return nq(level, `What is the product of ${n} and 1?`, n, [[n + 1, `Times 1 does not add 1. ${why}`], [1, `1 group of ${n} is ${n}, not 1. ${why}`], [0, `That is ${n} ${X} 0. ${why}`], [n - 1, `Times 1 does not take 1 away. ${why}`]], `${n}. ${why}`);
}
/** "Which product is 0?" */
function p0Which(rnd: Rnd, level: Level): Question {
  const n = int(rnd, 11, 99), R = `${n} ${X} 0`, why = `Any number times 0 is 0: ${n} ${X} 0 = 0.`;
  return textQ(level, "Which product is 0?", R, [[`${n} ${X} 1`, `${n} ${X} 1 = ${n}: times 1 keeps the number. ${why}`], [`${n} ${X} 2`, `${n} ${X} 2 = ${2 * n}: times 2 is the double. ${why}`], [`${n} ${X} 10`, `${n} ${X} 10 = ${10 * n}: times 10 puts a 0 after the number. ${why}`]], `${R}. ${why}`);
}
/** "Find the missing factor: ___ × 1 = 58", "1 × ___ = 58" or "58 × ___ = 0" */
function p01Blank(rnd: Rnd, level: Level): Question {
  const n = int(rnd, 11, 99), f = int(rnd, 0, 2);
  if (f < 2) {
    const eq = f ? `1 ${X} ___ = ${n}` : `___ ${X} 1 = ${n}`, why = `Any number times 1 is that number: the blank is ${n}.`;
    return nq(level, `Find the missing factor: ${eq}`, n, [[n - 1, `Times 1 does not add 1. ${why}`], [1, `1 ${X} 1 = 1, not ${n}. ${why}`], [n + 1, `Times 1 does not take 1 away. ${why}`]], `${n}. ${why}`);
  }
  const why = `Only times 0 makes 0: ${n} ${X} 0 = 0.`;
  return nq(level, `Find the missing factor: ${n} ${X} ___ = 0`, 0, [[1, `${n} ${X} 1 = ${n}, not 0. ${why}`], [n, `${n} ${X} ${n} is not 0. ${why}`], [2, `${n} ${X} 2 = ${2 * n}, not 0. ${why}`]], `0. ${why}`);
}
/** "Which number sentence is true?" (0 and 1) */
function p01True(rnd: Rnd, level: Level): Question {
  const [a, b, c, d] = shuffled(rnd, [12, 15, 23, 34, 41, 56, 67, 78, 89, 93]).slice(0, 4);
  const forms: [string, string, string][] = [
    [`${a} ${X} 0 = 0`, `${a} ${X} 0 = ${a}`, `Times 0 is 0, not the number.`],
    [`${b} ${X} 1 = ${b}`, `${b} ${X} 1 = 1`, `Times 1 keeps the number.`],
    [`0 ${X} ${c} = 0`, `0 ${X} ${c} = ${c}`, `0 groups of anything are 0.`],
    [`1 ${X} ${d} = ${d}`, `1 ${X} ${d} = ${d + 1}`, `1 group of ${d} is ${d}.`]];
  const i = int(rnd, 0, 3), R = forms[i][0];
  return textQ(level, "Which number sentence is true?", R, forms.filter((_, j) => j !== i).map(([, f, w]): [string, string] => [f, `${w} ${R} is true.`]), `${R}. Times 0 is always 0; times 1 keeps the number.`);
}
/** "What is 37 × 1 + 52 × 0?" */
function p01Sum(rnd: Rnd, level: Level): Question {
  const a = int(rnd, 11, 60), b = other(rnd, 11, 60, [a]), first = rnd() < 0.5, e = first ? `${a} ${X} 1 + ${b} ${X} 0` : `${b} ${X} 0 + ${a} ${X} 1`, why = `${a} ${X} 1 = ${a} and ${b} ${X} 0 = 0: ${a} and 0 more is ${a}.`;
  return nq(level, `What is ${e}?`, a, [[a + b, `${b} ${X} 0 is 0, not ${b}. ${why}`], [b, `${a} ${X} 1 is ${a}, and ${b} ${X} 0 is 0. ${why}`], [a + 1, `${a} ${X} 1 does not add 1. ${why}`], [0, `Only ${b} ${X} 0 is 0. ${why}`]], `${a}. ${why}`);
}
/** "Ana says 36 × 0 = 36. Sam says 36 × 0 = 0. Who is right?" */
function p01Who(rnd: Rnd, level: Level): Question {
  const [p, q] = two(rnd), n = int(rnd, 11, 99), one = rnd() < 0.5, good = one ? `${n} ${X} 1 = ${n}` : `${n} ${X} 0 = 0`, bad = one ? `${n} ${X} 1 = 1` : `${n} ${X} 0 = ${n}`;
  const pFirst = rnd() < 0.5, [first, second] = pFirst ? [bad, good] : [good, bad], right = pFirst ? q : p, wrongP = pFirst ? p : q;
  const why = one ? `Times 1 keeps the number: ${good}.` : `Times 0 is always 0: ${good}.`;
  return textQ(level, `${p} says ${first}. ${q} says ${second}. Who is right?`, right, [[wrongP, `${wrongP} says ${bad}, which is not true. ${why}`], ["Both", `Only one of them can be right. ${why}`], ["Neither", `One of them is right. ${why}`]], `${right}. ${why}`);
}

// ---- 2-3: complete the sentence ----
/** "Which words complete the sentence? 64 × 1 = 64: any number times 1 is ___." */
function cs1Words(rnd: Rnd, level: Level): Question {
  const n = int(rnd, 11, 99), why = `${n} ${X} 1 = ${n}: times 1, the number stays the same.`;
  return textQ(level, `Which words complete the sentence? ${n} ${X} 1 = ${n}, so any number times 1 is ___.`, "the same number", [["0", `Times 0 gives 0, not times 1. ${why}`], ["1", `${n} ${X} 1 is ${n}, not 1. ${why}`], ["1 more than the number", `Times 1 does not add 1. ${why}`]], `the same number. ${why}`);
}
/** "Which words complete the sentence? 64 × 0 = 0, so any number times 0 is ___." */
function cs0Words(rnd: Rnd, level: Level): Question {
  const n = int(rnd, 11, 99), why = `${n} ${X} 0 = 0: groups of nothing hold nothing.`;
  return textQ(level, `Which words complete the sentence? ${n} ${X} 0 = 0, so any number times 0 is ___.`, "0", [["the same number", `That is times 1. ${why}`], ["1", `${n} ${X} 0 is 0, not 1. ${why}`], ["1 less than the number", `Times 0 does not take 1 away. ${why}`]], `0. ${why}`);
}
/** "Complete the sentence: 38 × 1 = ___", "1 × 38 = ___", "38 × ___ = 38" or "___ × 38 = 0" */
function csFill(rnd: Rnd, level: Level): Question {
  const n = int(rnd, 11, 99), f = int(rnd, 0, 3);
  const [eq, ans, why] = ([[`${n} ${X} 1 = ___`, n, `Times 1 keeps the number: ${n} ${X} 1 = ${n}.`], [`1 ${X} ${n} = ___`, n, `1 group of ${n} is ${n}: 1 ${X} ${n} = ${n}.`],
    [`${n} ${X} ___ = ${n}`, 1, `Only times 1 keeps the number: ${n} ${X} 1 = ${n}.`], [`___ ${X} ${n} = 0`, 0, `Only 0 groups make 0: 0 ${X} ${n} = 0.`]] as [string, number, string][])[f];
  const no = (o: number): [number, string] => [o, `${eq.replace("___", String(o))} is not true. ${why}`];
  const c = ans === n ? [no(1), no(0), no(n + 1), no(n - 1)] : ans === 1 ? [no(0), no(n), no(2)] : [no(1), no(n), no(2)];
  return nq(level, `Complete the sentence: ${eq}`, ans, c, `${ans}. ${why}`);
}
/** "Kai has 6 boxes with 1 marble in each. Complete the sentence: 6 × 1 = ___ marbles." */
function cs1Story(rnd: Rnd, level: Level): Question {
  const w = who(rnd), k = int(rnd, 3, 10), why = `${k} boxes with 1 marble each: ${k} groups of 1 are ${k} marbles.`;
  return nq(level, `${w} has ${k} boxes with 1 marble in each. Complete the sentence: ${k} ${X} 1 = ___ marbles.`, k, [[1, `Each box has 1, but there are ${k} boxes. ${why}`], [k + 1, `Times 1 does not add 1. ${why}`], [0, `The boxes are not empty. ${why}`], [k - 1, why]], `${k}. ${why}`);
}
/** "Tao has 5 empty jars and 7 jars with 1 cookie in each. Complete the sentence: the empty jars hold 5 × 0 = ___ cookies, and the other jars hold 7 × 1 = ___ cookies." */
function csTwo(rnd: Rnd, level: Level): Question {
  const w = who(rnd), a = int(rnd, 3, 9), b = other(rnd, 3, 9, [a]), R = `0 and ${b}`, why = `${a} groups of 0 are 0; ${b} groups of 1 are ${b}.`;
  return textQ(level, `${w} has ${a} empty jars and ${b} jars with 1 cookie in each. Complete the sentence: the empty jars hold ${a} ${X} 0 = ___ cookies, and the other jars hold ${b} ${X} 1 = ___ cookies.`, R,
    [[`${a} and ${b}`, `Empty jars hold 0 cookies, not ${a}. ${why}`], [`0 and 1`, `${b} jars hold 1 each: ${b} cookies, not 1. ${why}`], [`${b} and 0`, `The empty jars hold 0, and the others hold ${b}. ${why}`]], `${R}. ${why}`);
}
/** "Complete the sentence: 8 × 0 = 0 because ___." (or 8 × 1 = 8) */
function csWhy(rnd: Rnd, level: Level): Question {
  const n = int(rnd, 3, 10), one = rnd() < 0.5, g0 = `${n} groups of 0 have nothing in them`, g1 = `${n} groups of 1 make ${n}`;
  if (one) return textQ(level, `Complete the sentence: ${n} ${X} 1 = ${n} because ___.`, g1, [[g0, `That tells why ${n} ${X} 0 = 0. Times 1 means groups of 1.`], [`1 is added to ${n}`, `That makes ${n + 1}. ${n} ${X} 1 means ${n} groups of 1.`], [`1 is taken away from ${n}`, `That makes ${n - 1}. ${n} ${X} 1 means ${n} groups of 1.`]], `${g1}. ${n} ${X} 1 is ${n} groups of 1.`);
  return textQ(level, `Complete the sentence: ${n} ${X} 0 = 0 because ___.`, g0, [[g1, `That tells why ${n} ${X} 1 = ${n}. Times 0 means groups of 0.`], [`0 is taken away from ${n}`, `That leaves ${n}, not 0. ${n} ${X} 0 means ${n} groups of 0.`], [`0 is added to ${n}`, `That makes ${n}, not 0. ${n} ${X} 0 means ${n} groups of 0.`]], `${g0}. ${n} ${X} 0 is ${n} groups of 0.`);
}

// ---- 2-4: 10 as a factor ----
/** "The array has 4 rows of 10 dots. What is 4 × 10?" */
function f10Arr(rnd: Rnd, level: Level): Question {
  const t = T(rnd), k = int(rnd, 3, 6), s = 10 * k, why = `${k} rows of 10: ${skip(10, k)}. ${k} ${X} 10 = ${s}.`;
  return nq(level, `The array has ${k} rows of 10 ${P(t)}. What is ${k} ${X} 10?`, s, [[k + 10, `${X} is not +. ${why}`], [s - 10, `A row was missed. ${why}`], [s + 10, `There are ${k} rows. ${why}`], [k, `Do not forget the 0. ${why}`]], `${s}. ${why}`, { pic: arr(t, k, 10) });
}
/** "Crayons come in boxes of 10. Mei buys 7 boxes. How many crayons does Mei buy?" */
function f10Box(rnd: Rnd, level: Level): Question {
  const w = who(rnd), k = int(rnd, 4, 10), s = 10 * k, why = `${k} boxes of 10: ${k} ${X} 10 = ${s}.`;
  return nq(level, `Crayons come in boxes of 10. ${w} buys ${k} boxes. How many crayons does ${w} buy?`, s, [[k + 10, `Equal boxes: multiply, do not add. ${why}`], [k, `${k} is the number of boxes. ${why}`], [s + 10, `That is ${k + 1} boxes. ${why}`], [s - 10, `That is ${k - 1} boxes. ${why}`]], `${s}. ${why}`);
}
/** "A dime is 10 cents and a penny is 1 cent. Sam has 6 dimes and 4 pennies. How many cents does Sam have?" */
function f10Dimes(rnd: Rnd, level: Level): Question {
  const w = who(rnd), k = int(rnd, 3, 9), j = other(rnd, 2, 9, [k]), s = 10 * k + j, why = `${k} dimes: ${k} ${X} 10 = ${10 * k} cents. ${j} pennies: ${j} cents. ${10 * k} + ${j} = ${s}.`;
  return nq(level, `A dime is 10 cents and a penny is 1 cent. ${w} has ${k} dimes and ${j} pennies. How many cents does ${w} have?`, s, [[10 * k, `The pennies count too. ${why}`], [k + j, `Count cents, not coins. ${why}`], [10 * j + k, `The dimes and the pennies are swapped. ${why}`], [s + 10, `There are ${k} dimes. ${why}`]], `${s}. ${why}`);
}
/** "How much more is 10 × 7 than 9 × 7?" */
function f10More(rnd: Rnd, level: Level): Question {
  const k = int(rnd, 3, 8), why = `10 ${X} ${k} is 10 groups of ${k}, 9 ${X} ${k} is 9 groups: one group of ${k} more. ${10 * k} ${M} ${9 * k} = ${k}.`;
  return nq(level, `How much more is 10 ${X} ${k} than 9 ${X} ${k}?`, k, [[1, `One group more is ${k} more, not 1. ${why}`], [10, `10 is a factor. ${why}`], [9, `9 is a factor. ${why}`], [10 * k, `That is 10 ${X} ${k} itself. ${why}`]], `${k}. ${why}`);
}

// ---- 2-4: missing factors for 1, 2, 5, 9 and 10 ----
const F5 = [1, 2, 5, 9, 10];
/** "Ana has 35 cents in nickels. A nickel is 5 cents. How many nickels does Ana have?" (a story for each factor) */
function mfCoins(rnd: Rnd, level: Level): Question {
  const w = who(rnd), f = pick(rnd, F5), m = other(rnd, 3, 10, [f]), p = f * m;
  const q = f === 1 ? `${w} has ${p} cents in pennies. A penny is 1 cent. How many pennies does ${w} have?` : f === 2 ? `${w} has ${p} socks. Socks come in pairs of 2. How many pairs does ${w} have?`
    : f === 5 ? `${w} has ${p} cents in nickels. A nickel is 5 cents. How many nickels does ${w} have?` : f === 9 ? `${p} players make teams of 9. How many teams are there?` : `${w} has ${p} cents in dimes. A dime is 10 cents. How many dimes does ${w} have?`;
  const why = `___ ${X} ${f} = ${p}: count by ${f}s to ${p}, ${skip(f, m)}. That is ${m}.`;
  return nq(level, q, m, [[p - f, `Make groups of ${f}; do not take ${f} away. ${why}`], [f, `${f} is the size of each group. ${why}`], [p, `${p} is the total. ${why}`], [m + 1, why], [m - 1, why]], `${m}. ${why}`);
}
/** "Which has 7 as its missing factor?" */
function mfWhich(rnd: Rnd, level: Level): Question {
  const fs = shuffled(rnd, [2, 5, 9, 10]), m = int(rnd, 3, 10), E = (f: number, x: number) => `${f} ${X} ___ = ${f * x}`;
  const others = shuffled(rnd, [m - 2, m - 1, m + 1, m + 2].filter((x) => x >= 2 && x <= 12)).slice(0, 3);
  return textQ(level, `Which has ${m} as its missing factor?`, E(fs[0], m), others.map((x, i): [string, string] => [E(fs[i + 1], x), `There the missing factor is ${x}: ${fs[i + 1]} ${X} ${x} = ${fs[i + 1] * x}.`]), `${E(fs[0], m)}. ${fs[0]} ${X} ${m} = ${fs[0] * m}.`);
}
/** "The same number goes in both blanks. What is it? 5 × ___ = 40 and ___ × 9 = 72" */
function mfBoth(rnd: Rnd, level: Level): Question {
  const [f, g] = shuffled(rnd, [2, 5, 9, 10]).slice(0, 2), m = other(rnd, 3, 10, [f, g]), why = `${f} ${X} ${m} = ${f * m} and ${m} ${X} ${g} = ${g * m}.`;
  return nq(level, `The same number goes in both blanks. What is it? ${f} ${X} ___ = ${f * m} and ___ ${X} ${g} = ${g * m}`, m, [[f * m, `That is a product, not a factor. ${why}`], [f, `${f} is a factor you know. ${why}`], [g, `${g} is a factor you know. ${why}`], [m + 1, why], [m - 1, why]], `${m}. ${why}`);
}
/** "Find the missing factor in 9 × ___ = 54. Then multiply it by 5. What number do you get?" */
function mfThen(rnd: Rnd, level: Level): Question {
  const f = pick(rnd, [2, 5, 9, 10]), g = pick(rnd, [2, 5, 10].filter((x) => x !== f)), m = other(rnd, 3, 10, [f, g]), r = m * g, why = `${f} ${X} ${m} = ${f * m}, so the missing factor is ${m}. Then ${m} ${X} ${g} = ${r}.`;
  return nq(level, `Find the missing factor in ${f} ${X} ___ = ${f * m}. Then multiply it by ${g}. What number do you get?`, r, [[m, `That is the missing factor; now multiply it by ${g}. ${why}`], [m + g, `Multiply by ${g}; do not add. ${why}`], [r + g, `The missing factor is ${m}, not ${m + 1}. ${why}`], [r - g, `The missing factor is ${m}, not ${m - 1}. ${why}`]], `${r}. ${why}`);
}

// ---- 2-5: facts for 0, 1, 2, 5, 9 and 10 ----
/** "6 × 9 = 54. Which fact has the same product?" */
function mxComm(rnd: Rnd, level: Level): Question {
  const f = pick(rnd, [2, 5, 9, 10]), m = other(rnd, 3, 10, [f]), p = f * m, R = `${m} ${X} ${f}`, why = `The order of the factors does not change the product: ${m} ${X} ${f} = ${p} too.`;
  return textQ(level, `${f} ${X} ${m} = ${p}. Which fact has the same product?`, R, [[`${m} + ${f}`, `${m} + ${f} = ${m + f}. ${why}`], [`${m} ${X} ${f - 1}`, `${m} ${X} ${f - 1} = ${m * (f - 1)}. ${why}`], [`${m + 1} ${X} ${f}`, `${m + 1} ${X} ${f} = ${(m + 1) * f}. ${why}`]], `${R}. ${why}`);
}
/** "Which number is NOT a product of 9 and a number from 0 to 10?" */
function mxNot(rnd: Rnd, level: Level): Question {
  const f = pick(rnd, [2, 5, 9, 10]), j = int(rnd, 3, 8), bad = f * j + (f === 2 ? 1 : f === 10 ? 5 : int(rnd, 1, f - 1)), ok = shuffled(rnd, [f * (j - 2), f * (j - 1), f * (j + 1), f * (j + 2)]).slice(0, 3);
  return nq(level, `Which number is NOT a product of ${f} and a number from 0 to 10?`, bad, ok.map((o): [number, string] => [o, `${o} is ${f} ${X} ${o / f}. Count by ${f}s: ${bad} is skipped.`]), `${bad}. Counting by ${f}s says ${f * j} and ${f * (j + 1)}, but not ${bad}.`);
}
/** "Which product is the greatest?" */
function mxMost(rnd: Rnd, level: Level): Question {
  const l = re(() => { const l = [0, 1, 2, 3].map((): [number, number] => [pick(rnd, [0, 1, 2, 5, 9, 10]), int(rnd, 3, 10)]); const v = l.map(([a, b]) => a * b); const o = [...v].sort((x, y) => x - y); return new Set(v).size === 4 && o[3] >= 20 && o[3] - o[2] <= 10 ? l : undefined; });
  const v = l.map(([a, b]) => a * b), top = v.indexOf(Math.max(...v)), E = ([a, b]: [number, number]) => `${a} ${X} ${b}`;
  return textQ(level, "Which product is the greatest?", E(l[top]), l.filter((_, i) => i !== top).map((x) => [E(x), `${E(x)} = ${x[0] * x[1]}, less than ${E(l[top])} = ${v[top]}. Work out each product, then compare.`]), `${E(l[top])}. ${l.map((x) => `${E(x)} = ${x[0] * x[1]}`).join(", ")}.`);
}
/** "What is 9 × 4 + 5 × 3?" */
function mxTwo(rnd: Rnd, level: Level): Question {
  const [f, g] = shuffled(rnd, [0, 1, 2, 5, 9, 10]).slice(0, 2), m = int(rnd, 3, 10), n = other(rnd, 3, 10, [m]), s = f * m + g * n, why = `Multiply first: ${f} ${X} ${m} = ${f * m} and ${g} ${X} ${n} = ${g * n}. Then ${f * m} + ${g * n} = ${s}.`;
  return nq(level, `What is ${f} ${X} ${m} + ${g} ${X} ${n}?`, s, [[f * m, `Add the second product too. ${why}`], [g * n, `Add the first product too. ${why}`], [f + m + g + n, `${X} is not +. ${why}`], [f * m + g + n, `Multiply ${g} ${X} ${n} first. ${why}`]], `${s}. ${why}`);
}
/** "Which number sentence is true?" (the facts and their common mistakes) */
function mxTrue(rnd: Rnd, level: Level): Question {
  const a = int(rnd, 6, 9), [b, c, d] = shuffled(rnd, [3, 4, 6, 7, 8].filter((x) => x !== a)).slice(0, 3), f = pick(rnd, [2, 5, 9, 10].filter((x) => x !== a)), R = `${f} ${X} ${a} = ${f * a}`;
  const bad: [string, string][] = shuffled(rnd, [
    [`9 ${X} ${b} = ${swap(9 * b)}`, `9 ${X} ${b} = ${9 * b}: the digits are swapped.`], [`0 ${X} ${c} = ${c}`, `0 groups of ${c} are 0.`], [`1 ${X} ${d} = ${d + 1}`, `1 ${X} ${d} = ${d}: times 1 keeps the number.`],
    [`10 ${X} ${b} = ${b}`, `10 ${X} ${b} = ${10 * b}: do not forget the 0.`], [`5 ${X} ${c} = ${5 * c + 5}`, `5 ${X} ${c} = ${5 * c}; ${5 * c + 5} is 5 ${X} ${c + 1}.`], [`2 ${X} ${d} = ${d + 2}`, `2 ${X} ${d} = ${2 * d}, the double of ${d}.`]] as [string, string][]);
  return textQ(level, "Which number sentence is true?", R, bad.filter(([o]) => o !== R).map(([o, w]): [string, string] => [o, `${w} ${R} is true.`]), `${R}. Check each fact with its pattern.`);
}

// ---- 2-5: stories with 1, 2, 5, 9 and 10 ----
const things = (f: number) => (f === 1 ? "lunch boxes" : f === 2 ? "mittens" : f === 5 ? "points" : f === 9 ? "muffins" : "markers");
/** The story of m groups of f (f from 1, 2, 5, 9, 10). */
function story(w: string, f: number, m: number): string {
  return f === 1 ? `Each child in ${w}'s group has 1 lunch box. There are ${m} children.` : f === 2 ? `A pair of mittens is 2 mittens. ${w} has ${m} pairs.`
    : f === 5 ? `A star has 5 points. ${w} draws ${m} stars.` : f === 9 ? `A tray holds 9 muffins. ${w} bakes ${m} full trays.` : `A pack holds 10 markers. ${w} buys ${m} packs.`;
}
/** "A star has 5 points. Mei draws 7 stars. How many points are there in all?" */
function wpAll(rnd: Rnd, level: Level): Question {
  const w = who(rnd), f = pick(rnd, F5), m = other(rnd, 3, 10, [f]), s = f * m, why = `${m} groups of ${f}: ${m} ${X} ${f} = ${s}.`;
  return nq(level, `${story(w, f, m)} How many ${things(f)} are there in all?`, s, [[f + m, `Equal groups: multiply, do not add. ${why}`], [s - f, `That is ${m - 1} groups. ${why}`], [s + f, `That is ${m + 1} groups. ${why}`], [m, `${m} is the number of groups. ${why}`]], `${s}. ${why}`);
}
/** "A tray holds 9 muffins. Kai bakes 6 full trays. Which multiplication finds how many muffins there are?" */
function wpWhich(rnd: Rnd, level: Level): Question {
  const w = who(rnd), f = pick(rnd, [2, 5, 9, 10]), m = other(rnd, 3, 10, [f]), R = `${m} ${X} ${f}`, why = `${m} groups of ${f}: ${m} ${X} ${f} = ${m * f}.`;
  return textQ(level, `${story(w, f, m)} Which multiplication finds how many ${things(f)} there are?`, R, [[`${m} + ${f}`, `Equal groups: multiply, do not add. ${why}`], [`${m + 1} ${X} ${f}`, `There are ${m} groups, not ${m + 1}. ${why}`], [`${m} ${X} ${m}`, `Each group has ${f}, not ${m}. ${why}`], [`${m} ${X} ${f + 1}`, `Each group has ${f}. ${why}`]], `${R}. ${why}`);
}
/** "Tao bakes 63 muffins on trays of 9. How many trays does Tao fill?" (the missing factor in a story) */
function wpGroups(rnd: Rnd, level: Level): Question {
  const w = who(rnd), f = pick(rnd, [2, 5, 9, 10]), m = other(rnd, 3, 10, [f]), p = f * m;
  const q = f === 2 ? `${w} has ${p} mittens. How many pairs of mittens is that?` : f === 5 ? `${w} draws stars with 5 points each, ${p} points in all. How many stars does ${w} draw?`
    : f === 9 ? `${w} bakes ${p} muffins on trays of 9. How many trays does ${w} fill?` : `${w} buys ${p} markers in packs of 10. How many packs does ${w} buy?`;
  const why = `___ ${X} ${f} = ${p}: ${m} ${X} ${f} = ${p}, so ${m}.`;
  return nq(level, q, m, [[p - f, `Make groups of ${f}; do not take ${f} away. ${why}`], [f, `${f} is the size of each group. ${why}`], [p, `${p} is the total. ${why}`], [m + 1, why], [m - 1, why]], `${m}. ${why}`);
}
/** "Lea has 50 dollars and buys 4 books for 9 dollars each. How many dollars are left?" */
function wpLeft(rnd: Rnd, level: Level): Question {
  const w = who(rnd), [f, m, B] = re(() => { const f = pick(rnd, [2, 5, 9, 10]), m = other(rnd, 3, 10, [f]), B = pick(rnd, [50, 100]); return f * m < B - 2 ? [f, m, B] : undefined; }), c = f * m, r = B - c, why = `${m} books cost ${m} ${X} ${f} = ${c} dollars. ${B} ${M} ${c} = ${r}.`;
  return nq(level, `${w} has ${B} dollars and buys ${m} books for ${f} dollars each. How many dollars are left?`, r, [[c, `That is what the books cost. ${why}`], [B - f - m, `Multiply first: ${m} books at ${f} dollars. ${why}`], [r - f, `That is ${m + 1} books. ${why}`], [r + f, `That is ${m - 1} books. ${why}`]], `${r}. ${why}`);
}
/** "Sam buys 3 packs of 10 pens and 4 packs of 5 pens. How many pens does Sam buy?" */
function wpTwoKinds(rnd: Rnd, level: Level): Question {
  const w = who(rnd), [f, g] = shuffled(rnd, [2, 5, 9, 10]).slice(0, 2), [a, b] = re(() => { const a = int(rnd, 2, 6), b = int(rnd, 2, 6); return a !== b && a * f + b * g <= 100 ? [a, b] : undefined; }), s = a * f + b * g;
  const why = `${a} ${X} ${f} = ${a * f} and ${b} ${X} ${g} = ${b * g}. ${a * f} + ${b * g} = ${s}.`;
  return nq(level, `${w} buys ${a} packs of ${f} pens and ${b} packs of ${g} pens. How many pens does ${w} buy?`, s, [[(a + b) * f, `Not every pack has ${f}. ${why}`], [(a + b) * g, `Not every pack has ${g}. ${why}`], [a * f + b, `The ${b} packs hold ${g} each, not 1. ${why}`], [a + b + f + g, `Multiply first, then add. ${why}`]], `${s}. ${why}`);
}
/** "Ana has 7 dimes. Kai has 6 nickels. How many more cents does Ana have than Kai?" */
function wpMore(rnd: Rnd, level: Level): Question {
  const [p, q] = two(rnd), [a, b] = re(() => { const a = int(rnd, 3, 9), b = int(rnd, 2, 9); return 10 * a - 5 * b >= 5 && a !== b ? [a, b] : undefined; }), d = 10 * a - 5 * b;
  const why = `${p}: ${a} ${X} 10 = ${10 * a} cents. ${q}: ${b} ${X} 5 = ${5 * b} cents. ${10 * a} ${M} ${5 * b} = ${d}.`;
  return nq(level, `${p} has ${a} dimes. ${q} has ${b} nickels. How many more cents does ${p} have than ${q}?`, d, [[10 * a + 5 * b, `Compare; do not add. ${why}`], [10 * a, `That is only ${p}'s cents. ${why}`], [5 * (a - b), `A dime is 10 cents and a nickel 5. ${why}`], [Math.abs(a - b), `Compare cents, not coins. ${why}`]], `${d}. ${why}`);
}

// ---- 2-6: modeling stories, one factor at most 5 ----
/** f from 2 to 5 and m from 6 to 10. */
const f5 = (rnd: Rnd): [number, number] => [int(rnd, 2, 5), int(rnd, 6, 10)];
/** "Mei puts 8 marbles in each of 4 bags. Which equation models the story?" */
function mmModel(rnd: Rnd, level: Level): Question {
  const w = who(rnd), [k, n] = f5(rnd), R = `${k} ${X} ${n} = ?`, why = `${k} bags with ${n} in each: ${k} groups of ${n}, and the total is what you look for.`;
  return textQ(level, `${w} puts ${n} marbles in each of ${k} bags. Which equation models the story?`, R, [[`${k} + ${n} = ?`, `Equal groups: multiply, do not add. ${why}`], [`${n} ${M} ${k} = ?`, `Nothing is taken away. ${why}`], [`${k} ${X} ? = ${n}`, `${n} is in each bag, not the total. ${why}`]], `${R}. ${why}`);
}
/** "4 trays hold 7 mooncakes each. Use the picture as a model. How many mooncakes are there?" */
function mmPic(rnd: Rnd, level: Level): Question {
  const t = T(rnd), [k, n] = f5(rnd), s = k * n, why = `${k} trays of ${n}: ${k} ${X} ${n} = ${s} (${skip(n, k)}).`;
  return nq(level, `${k} trays hold ${n} ${P(t)} each. Use the picture as a model. How many ${P(t)} are there?`, s, [[k + n, `Equal groups: multiply, do not add. ${why}`], [s - n, `One tray was missed. ${why}`], [s + n, `There are ${k} trays. ${why}`], [k * (n - 1), `Each tray holds ${n}. ${why}`]], `${s}. ${why}`, { pic: gp(t, k, n) });
}
/** "A class sets out 4 rows of 9 chairs. Which number sentence models it and tells how many chairs there are?" */
function mmRows(rnd: Rnd, level: Level): Question {
  const [r, c] = f5(rnd), s = r * c, R = `${r} ${X} ${c} = ${s}`, why = `${r} rows of ${c}: ${r} ${X} ${c} = ${s} (${skip(c, r)}).`;
  return textQ(level, `A class sets out ${r} rows of ${c} chairs. Which number sentence models it and tells how many chairs there are?`, R, [[`${r} + ${c} = ${r + c}`, `Equal rows: multiply, do not add. ${why}`], [`${r} ${X} ${c} = ${s + c}`, `${r} ${X} ${c} is ${s}, not ${s + c}. ${why}`], [`${r} ${X} ${c + 1} = ${r * (c + 1)}`, `Each row has ${c}, not ${c + 1}. ${why}`]], `${R}. ${why}`);
}
/** "Kai has 32 stickers and puts them in 4 equal rows. Which equation models how many stickers go in each row?" */
function mmUnknown(rnd: Rnd, level: Level): Question {
  const w = who(rnd), [k, n] = f5(rnd), p = k * n, R = `${k} ${X} ? = ${p}`, why = `${k} rows of an unknown size make ${p}: ${k} ${X} ? = ${p}, and ? is ${n}.`;
  return textQ(level, `${w} has ${p} stickers and puts them in ${k} equal rows. Which equation models how many stickers go in each row?`, R, [[`${p} ${X} ${k} = ?`, `${p} is the total; it is not multiplied. ${why}`], [`${k} + ? = ${p}`, `Equal rows: multiply, do not add. ${why}`], [`? ${M} ${k} = ${p}`, `Nothing is taken away. ${why}`]], `${R}. ${why}`);
}
/** "Tao has 4 bags with 8 marbles in each. Tao gives 5 marbles to a friend. How many marbles does Tao have now?" */
function mmGive(rnd: Rnd, level: Level): Question {
  const w = who(rnd), [k, n] = f5(rnd), j = other(rnd, 3, 9, [k, n]), s = k * n, r = s - j, why = `${k} ${X} ${n} = ${s} marbles. ${s} ${M} ${j} = ${r}.`;
  return nq(level, `${w} has ${k} bags with ${n} marbles in each. ${w} gives ${j} marbles to a friend. How many marbles does ${w} have now?`, r, [[s, `That is before ${w} gives ${j} away. ${why}`], [s + j, `${w} gives marbles away: take them away. ${why}`], [(k - 1) * n, `${j} marbles go, not a whole bag. ${why}`], [k + n - j, `Multiply first: ${k} bags of ${n}. ${why}`]], `${r}. ${why}`);
}
/** "Ana reads 6 pages a day for 3 days. Sam reads 8 pages a day for 4 days. How many pages do they read in all?" */
function mmTwo(rnd: Rnd, level: Level): Question {
  const [p, q] = two(rnd), [a, n, b, m] = re(() => { const [a, n] = f5(rnd), [b, m] = f5(rnd); return a !== b && n !== m && a * n + b * m <= 100 ? [a, n, b, m] : undefined; }), s = a * n + b * m;
  const why = `${p}: ${a} ${X} ${n} = ${a * n}. ${q}: ${b} ${X} ${m} = ${b * m}. ${a * n} + ${b * m} = ${s}.`;
  return nq(level, `${p} reads ${n} pages a day for ${a} days. ${q} reads ${m} pages a day for ${b} days. How many pages do they read in all?`, s, [[a * n, `That is only ${p}'s pages. ${why}`], [(a + b) * n, `${q} reads ${m} pages a day, not ${n}. ${why}`], [a * n + b, `${q} reads ${m} pages each day, not 1. ${why}`], [a + n + b + m, `Multiply first, then add. ${why}`]], `${s}. ${why}`);
}

/** Six questions: slot i of each chapter, easy, easy, medium, medium, hard, hard. */
const Q6 = (...f: ((rnd: Rnd, level: Level) => Question)[]) => (rnd: Rnd): Question[] => six((i, level) => f[i](rnd, level));
const T2 = {
  // 2-1
  x2: Q6(f2Pic, f2Double, (r, l) => blankF(r, l, 2, 6, 10), (r, l) => canBe(r, l, 2), f2Socks, f2Bikes),
  x5: Q6(f5Arr, f5Clock, f5Half, (r, l) => canBe(r, l, 5), (r, l) => blankF(r, l, 5, 6, 10), f5Nickels),
  skip: Q6(skNext, skNth, skMissing, skBack, skBoth, skPast),
  // 2-2
  x9: Q6(f9Arr, f9Ten, (r, l) => prod(r, l, 9, 3, 9), (r, l) => blankF(r, l, 9), f9Change, f9True),
  // 2-3
  z1G: Q6(z1Sent, z0Sent, z1One, z1Kids, z01Mix, z01Boxes),
  z1: Q6(p1Val, p0Which, p01Blank, p01True, p01Sum, p01Who),
  z1S: Q6(cs1Words, cs0Words, csFill, cs1Story, csTwo, csWhy),
  // 2-4
  x10: Q6(f10Arr, (r, l) => prod(r, l, 10, 4, 9), (r, l) => blankF(r, l, 10), f10Box, f10Dimes, f10More),
  miss: Q6((r, l) => blankF(r, l, pick(r, F5), 3, 10, false), (r, l) => blankF(r, l, pick(r, F5), 3, 10, true), mfCoins, mfWhich, mfBoth, mfThen),
  // 2-5
  mix: Q6((r, l) => prod(r, l, pick(r, [2, 5, 9, 10])), mxComm, mxNot, mxMost, mxTwo, mxTrue),
  wp: Q6(wpAll, wpWhich, wpGroups, wpLeft, wpTwoKinds, wpMore),
  // 2-6
  model: Q6(mmModel, mmPic, mmRows, mmUnknown, mmGive, mmTwo),
};

// ---- Topic 2 introductions (11s, 12s and numbers past 100: never a question's numbers) ----
const X2I: IntroPart = { heading: "2 as a factor", text: "2 × a number is 2 groups of that number: its double. Count by 2s, or add the number to itself. Every product of 2 is even: it ends in 0, 2, 4, 6 or 8. A missing factor: count by 2s up to the product and count how many 2s you said. In stories, look for pairs: 2 socks, 2 wheels. Two steps: find how many are left first, then double it." };
const X5I: IntroPart = { heading: "5 as a factor", text: "5 × a number: count by 5s. Every product of 5 ends in 0 or 5. 5 is half of 10, so 5 × a number is half of 10 × that number. On a clock, the minute hand moves 5 minutes from one number to the next. A missing factor: count by 5s up to the product. A nickel is 5 cents: find how many nickels are left, then count their cents." };
const SKI: IntroPart = { heading: "Skip-counting", text: "Skip-counting adds the same number each time: by 2s, by 5s, by 10s. Counting back takes the same number away each time. A missing number is one step after the number before it. Counting by a number from that number, the 6th number you say is 6 × the number. The numbers you say both by 2s and by 5s are the tens. Past 100 it works the same way." };
const X9I: IntroPart = { heading: "9 as a factor", text: "9 × a number is one group less than 10 × that number: find 10 × the number, then take the number away. In a 9s product up to 9 × 10, the two digits add up to 9, and the tens digit is one less than the other factor. Do not swap the digits. A missing factor: count by 9s. Money: find the cost first, then take it away from what was paid." };
const Z1GI: IntroPart = { heading: "Groups of 1 and of 0", text: "Groups with 1 thing in each: the number of groups × 1 is the number of groups. Empty groups hold 0: any number of groups × 0 = 0. 1 group of a number is that number. Some groups with 1 and some empty: only the groups with 1 count, and the empty ones add 0." };
const Z1I: IntroPart = { heading: "Multiplying by 0 and 1", text: "Any number times 1 is that number. Any number times 0 is 0. The order does not matter: 1 × a number and 0 × a number work the same way. Do not mix them up with adding: a number plus 0 is the number, but a number × 0 is 0. In a longer expression, multiply first, then add. To check who is right, use these two rules." };
const Z1SI: IntroPart = { heading: "Completing sentences with 0 and 1", text: "A number times 1 is the same number: groups of 1 thing hold as many things as there are groups. A number times 0 is 0: groups with nothing in them hold nothing. To complete a sentence, try which number makes it true. A blank in a story is a number of things. Give the reason with groups: groups of 1, or groups of 0." };
const X10I: IntroPart = { heading: "10 as a factor", text: "10 × a number: count by 10s, or write the number with a 0 after it. A dime is 10 cents and a penny is 1 cent: find the cents of the dimes, then add the pennies. Do not mix up dimes and pennies. 10 × a number is one group of that number more than 9 × the number." };
const MFI: IntroPart = { heading: "Missing factors", text: "A missing factor is the number of groups or the size of each group. Count by the factor you know up to the product, and count how many times you counted. With 1, the missing factor is the product. Coins and pairs: count by what each one is worth. The same factor in two facts: find it in one, check it in the other. Then use it as a factor in a new fact." };
const MXI: IntroPart = { heading: "Facts for 0, 1, 2, 5, 9 and 10", text: "Times 0 is 0; times 1 keeps the number; times 2 doubles; times 5 ends in 0 or 5; times 9 is times 10 take away one group; times 10 puts a 0 after the number. Changing the order of the factors does not change the product. A number that counting by a factor skips is not its product. Work out each product to compare. In a longer expression, multiply first, then add." };
const WPI: IntroPart = { heading: "Fact stories", text: "Find the number of groups and the size of each group, then multiply. If the total is known, a factor is missing: count by the group size. Money left is the money you had take away what you spent. Two kinds of packs: find each, then add. How many more: find each amount, then subtract." };
const MMI: IntroPart = { heading: "Modeling with math", text: "A model shows a story: a picture of groups, an array, or an equation. Write ? for what you look for. Equal groups and the total missing: groups × size = ?. The total known: groups × ? = total. Two steps: model the first step, then use its answer in the second." };

const T2I = {
  x2: [X2I, ex("2 × 12 is the double of 12: **24**. ___ × 2 = 26: count by 2s to 26, **13 twos**. 15 bikes and 4 ride away: 11 bikes, **22 wheels**.")],
  x5: [X5I, ex("5 × 12: 10 × 12 is 120, and half of it is **60**. From the 12 around to the 12 again: 12 steps of 5 minutes, **60 minutes**. 14 nickels and 3 spent: 11 nickels, **55 cents**.")],
  skip: [SKI, ex("By 5s from 5, the 12th number is **12 × 5 = 60**. Count back by 10s: 230, 220, 210, then 200. From 196, by 2s 4 more numbers: 198, 200, 202, **204**.")],
  x9: [X9I, ex("9 × 12 is 10 × 12 take away 12: 120 and 12 less, **108**. 11 tickets at 9 dollars cost 99 dollars; paid with 100 dollars, **1 dollar back**.")],
  z1G: [Z1GI, ex("15 boxes with 1 ball in each: **15 × 1 = 15**. 15 empty boxes: **15 × 0 = 0**. 1 box of 12 balls: 1 × 12 = 12.")],
  z1: [Z1I, ex("**1 × 250 = 250** and **250 × 0 = 0**. 250 × 1 and 120 × 0 together make **250**.")],
  z1S: [Z1SI, ex("300 × 1 is **300**, because 300 groups of 1 make 300. 300 × 0 is **zero**, because 300 groups of 0 hold nothing.")],
  x10: [X10I, ex("**10 × 12 = 120**. 13 dimes and 4 pennies: 130 cents and 4 more, **134 cents**. 10 × 12 is 12 more than 9 × 12.")],
  miss: [MFI, ex("___ × 9 = 108: count by 9s to 108, **12 nines**. 10 × ___ = 130: **13**. 13 × 2 is then 26.")],
  mix: [MXI, ex("2 × 12 = 24 and 12 × 2 = 24. 9 × 12 and 0 × 12 together make **108 in all**. **12 × 10 = 120**.")],
  wp: [WPI, ex("11 packs of 10 markers: **110 markers**. 120 dollars and 11 books at 10 dollars: 110 spent, **10 dollars left**.")],
  model: [MMI, ex("3 bags of 12 marbles: 3 × 12 = ?, **36 marbles**. 3 rows hold 36: 3 × ? = 36, **12 in each row**. 2 days of 11 pages and 3 days of 12 pages: 22 and 36, **58 pages**.")],
};

export const CHAPTERS: GkChapter[] = [
  C("2.1.1", T2I.x2, T2.x2),
  C("2.1.2", T2I.x5, T2.x5),
  C("2.1.3", T2I.skip, T2.skip),
  C("2.2.1", T2I.x9, T2.x9),
  C("2.3.1", T2I.z1G, T2.z1G),
  C("2.3.2", T2I.z1, T2.z1),
  C("2.3.3", T2I.z1S, T2.z1S),
  C("2.4.1", T2I.x10, T2.x10),
  C("2.4.2", T2I.miss, T2.miss),
  C("2.5.1", T2I.mix, T2.mix),
  C("2.5.2", T2I.wp, T2.wp),
  C("2.6.1", T2I.model, T2.model),
];
