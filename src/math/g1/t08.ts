// Math mode M9, Grade 1 Topic 8 (split from src/math/g1.ts, audit T2: one file per Topic).
// ==== Topic 8: Understand Place Value (owner, 3 Dec 2026). Kindergarten Topics 10, 11 and 15 build teen numbers as 10
// and some more, count rods and cubes and name tens; Grade 1 breaks numbers apart with the unknown anywhere, names
// numbers in words (and their common misspellings), finds the value of a digit, rounds to the nearest ten, and
// regroups a ten as 10 ones (2 tens and 14 ones is 34) ====
import { cap, ex, type GkChapter, int, NAMES, NOUN, type Opt, pick, pickOne, type Rnd, shuffled, W } from "../gk";
import type { IntroPart, Level, Question } from "../course";
import type { Thing } from "../../render/art-count";
import { bl8, byTens7, C, notTen, notWay, numQ, ones7, rods8, said7, seqOf, tens7, tensOnes8, textQ, writeNum } from "./shared";

// ---- 8-1: teen numbers ----
/** "17 is 1 ten and how many ones?" */
function teenOnes(rnd: Rnd, level: Level, n: number): Question {
  const o = n - 10;
  return numQ(level, `${n} is 1 ten and how many ones?`, o, [...shuffled(rnd, [[n, `${n} is the whole number. Take the ten away: ${n} is 10 and ${o} more.`], [1, "1 is the ten. How many ones are there besides the ten?"],
    [10, "10 is the ten itself. How many ones are there besides the ten?"]]), [o + 1, `1 ten and ${o + 1} ones make ${n + 1}, not ${n}.`], [o - 1, `1 ten and ${o - 1} ones make ${n - 1}, not ${n}.`]],
  `${o}. ${n} is 1 ten and ${ones7(o)}: 10 and ${o} more make ${n}.`);
}
/** "1 ten and 8 ones make which number?" */
function teenMake(rnd: Rnd, level: Level, o: number): Question {
  const n = 10 + o;
  return numQ(level, `1 ten and ${ones7(o)} make which number?`, n, shuffled(rnd, [[10 * o + 1, `That is ${tensOnes8(o, 1)}: the ten is written first, then the ones.`], [1 + o, `The ten is 10, not 1: 10 and ${o} make ${n}.`],
    [Number(`10${o}`), `10 and ${o} are not written side by side: 10 and ${o} more make ${n}.`], [n + 1, `That is 1 ten and ${ones7(o + 1)}.`]]),
  `${n}. 1 ten is 10; ${o} more make ${n}.`, {}, 2000);
}
/** "Group 17 ones into tens and ones. What do you get?" */
function teenGroup(rnd: Rnd, level: Level, n: number): Question {
  const o = n - 10;
  return textQ(level, `Group ${n} ones into tens and ones. What do you get?`, tensOnes8(1, o), shuffled(rnd, [[tensOnes8(o, 1), `${tensOnes8(o, 1)} is ${10 * o + 1}: the tens and the ones are swapped.`],
    [tensOnes8(1, o + 1), `${tensOnes8(1, o + 1)} is ${n + 1}, not ${n}.`], [tensOnes8(1, o - 1), `${tensOnes8(1, o - 1)} is ${n - 1}, not ${n}.`], [tensOnes8(0, o), `Ten of the ${n} ones make a ten: there is 1 ten.`]]),
  `${tensOnes8(1, o)}. Ten ones make 1 ten, and ${o} ones are left.`);
}
/** "Which is NOT a way to make 16?" */
const teenNot = (rnd: Rnd, level: Level, n: number) => { const o = n - 10;
  return notWay(rnd, level, `Which is NOT a way to make ${n}?`, tensOnes8(o, 1), `${tensOnes8(o, 1)} is ${10 * o + 1}, not ${n}.`, [[`10 + ${o}`, `10 + ${o} makes ${n}.`], [tensOnes8(1, o), `1 ten and ${ones7(o)} make ${n}.`],
    [`${n} ones`, `${n} ones make ${n}.`], [`${o} + 10`, `${o} + 10 makes ${n}.`]]); };
/** "How do you write 17 in words?" (the likely misspellings and look-alikes: oneteen, forteen, seventy). */
function wordOf(rnd: Rnd, level: Level, n: number): Question {
  const o = n % 10, bad: Record<number, string> = { 11: "oneteen", 12: "twoteen", 13: "threeteen", 14: "forteen", 15: "fiveteen", 18: "eightteen", 20: "twoty" };
  const cand: string[][] = [...(bad[n] ? [[bad[n], `"${bad[n]}" is not how ${n} is written: it is "${W(n)}".`]] : []),
    ...shuffled(rnd, [...(o >= 2 ? [[W(10 * o), `"${W(10 * o)}" is ${10 * o}, not ${n}.`]] : []), [W(o || 2), `"${W(o || 2)}" is ${o || 2}, not ${n}.`],
      [W(n === 20 ? 12 : n + 1), `"${W(n === 20 ? 12 : n + 1)}" is ${n === 20 ? 12 : n + 1}, not ${n}.`], [W(n - 1), `"${W(n - 1)}" is ${n - 1}, not ${n}.`]])];
  return textQ(level, `How do you write ${n} in words?`, W(n), cand, `${W(n)}. ${n} is written "${W(n)}".`);
}
/** "Which word names one more than seventeen?" */
function wordAfter(rnd: Rnd, level: Level, n: number): Question {
  const m = n + 1;
  return textQ(level, `Which word names one more than ${W(n)}?`, W(m), shuffled(rnd, [[W(n), `"${W(n)}" is the number itself. One more is ${m}.`], [W(n - 1), `"${W(n - 1)}" is one less, ${n - 1}.`],
    [W(10 * (m % 10 || 2)), `"${W(10 * (m % 10 || 2))}" is ${10 * (m % 10 || 2)}, not ${m}.`], [W(m + 1), `"${W(m + 1)}" is two more, ${m + 1}.`]]),
  `${W(m)}. One more than ${n} is ${m}, written "${W(m)}".`);
}
/** "Which blocks show eighteen?" (the name in words; the blocks to choose). */
function blocksWord(rnd: Rnd, level: Level, n: number): Question {
  const o = n % 10, t = Math.floor(n / 10), opts: Opt[] = [{ label: rods8(t, o), pic: bl8(t, o, 9), ok: true, why: `${cap(W(n))} is ${tensOnes8(t, o)}.` }];
  for (const [a, b] of shuffled(rnd, [[o, t], [t, o + 1], [t, o - 1], [t + 1, o], [0, o]] as [number, number][])) {
    if (opts.length === 4) break;
    if (a < 0 || b < 0 || b > 9 || a > 9 || (a === t && b === o) || opts.some((x) => x.label === rods8(a, b))) continue;
    opts.push({ label: rods8(a, b), pic: bl8(a, b, 9), ok: false, why: `These blocks show ${10 * a + b}, ${W(10 * a + b)}.` });
  }
  return pickOne(rnd, level, `Which blocks show ${W(n)}?`, opts);
}
/** "The blocks show 14. How many more cubes make 17?" */
function moreCubes(rnd: Rnd, level: Level, n: number, m: number): Question {
  const k = m - n;
  return numQ(level, `The blocks show ${n}. How many more cubes make ${m}?`, k, shuffled(rnd, [[m, `${m} is the number to make. Count on from ${n} to ${m}.`], [k + 1, `${n} and ${k + 1} more make ${m + 1}.`],
    [k - 1, `${n} and ${k - 1} more make ${m - 1}.`], [n, `${n} is what the blocks show now. Count on from ${n} to ${m}.`]]),
  `${k}. Count on from ${n}: ${said7(seqOf(n + 1, 1, k))}.`, { pic: bl8(Math.floor(n / 10), n % 10) });
}
/** "Take away the rod. What number do the cubes show?" */
function takeRod(rnd: Rnd, level: Level, n: number): Question {
  const o = n % 10;
  return numQ(level, "Take away the rod. What number do the cubes that are left show?", o, shuffled(rnd, [[n - 1, "The rod is 10 cubes, not 1."], [10, "10 is the rod you take away."], [n, `${n} is the number with the rod.`], [o + 1, `Count the single cubes: there are ${o}.`]]),
  `${o}. ${n} is 1 ten and ${ones7(o)}; take away the ten and ${o} ${o === 1 ? "is" : "are"} left.`, { pic: bl8(1, o) });
}
/** "Add 1 rod and 2 cubes to the blocks. What number do they show now?" */
function addRods(rnd: Rnd, level: Level, n: number, r: number, c: number): Question {
  const m = n + 10 * r + c, what = `${r} ${r === 1 ? "rod" : "rods"}${c ? ` and ${c} ${c === 1 ? "cube" : "cubes"}` : ""}`;
  return numQ(level, `The blocks show ${n}. Add ${what}. What number do the blocks show now?`, m, shuffled(rnd, [[n + r + c, `A rod is 10, not 1: ${n} and ${10 * r} more${c ? ` and ${c}` : ""} make ${m}.`],
    ...(c ? [[n + 10 * r, `You left out the ${c === 1 ? "cube" : "cubes"}: ${m}.`], [n + c, "You left out the rods: each rod is 10 more."]] as [number, string][] : [[n + 10 * r + 10, "That is one rod too many."], [n + 10 * r - 1, "A rod adds a whole ten: the ones stay the same."]] as [number, string][]),
    [m + 10, "That is one rod too many."]]),
  `${m}. Each rod is ten more${c ? ` and each cube one more` : ""}: ${n} and ${10 * r}${c ? ` and ${c}` : ""} more make ${m}.`, { pic: bl8(Math.floor(n / 10), n % 10) });
}

// ---- 8-2: tens ----
/** "7 tens = ___" */
function tensEq(rnd: Rnd, level: Level, t: number): Question {
  const n = 10 * t;
  return numQ(level, `${tens7(t)} = ___`, n, shuffled(rnd, [[t, `${tens7(t)} is not ${t}: each ten is 10. Count by tens: ${byTens7(t)}.`], [t + 10, `That adds 10 to ${t}. ${tens7(t)} is ${t} tens: ${byTens7(t)}.`],
    [Number(`${t}00`), `${t}00 is far too big: ${tens7(t)} is ${n}.`], [n + 10, `That is ${tens7(t + 1)}, one ten too many.`]]), `${n}. Count ${t} tens: ${byTens7(t)}.`, {}, 2000);
}
/** "50 = 3 tens + ___ tens" */
function tensSplit(rnd: Rnd, level: Level, t: number, a: number): Question {
  const n = 10 * t, b = t - a;
  return numQ(level, `${n} = ${tens7(a)} + ___ tens`, b, shuffled(rnd, [[t, `${n} is ${t} tens in all; ${a} of them are given.`], [10 * b, `The blank counts tens: ${10 * b} is ${b} tens.`], [b + 1, `${tens7(a)} and ${tens7(b + 1)} make ${n + 10}.`], [b - 1 || t + a, b - 1 ? `${tens7(a)} and ${tens7(b - 1)} make ${n - 10}.` : `${tens7(a)} and ${tens7(t + a)} make ${10 * (2 * a + b)}.`]]),
  `${b}. ${n} is ${t} tens: ${tens7(a)} and ${tens7(b)}.`);
}
/** "Which is NOT 80?" */
const tensNot = (rnd: Rnd, level: Level, t: number, a: number) => notWay(rnd, level, `Which is NOT ${10 * t}?`, `${t} ones`, `${t} ones is ${t}, not ${10 * t}.`, [[tens7(t), `${tens7(t)} is ${10 * t}.`],
  [`${10 * t} ones`, `${10 * t} ones make ${10 * t}.`], [`${tens7(a)} and ${tens7(t - a)}`, `${a} tens and ${t - a} tens make ${t} tens, ${10 * t}.`], [`${10 * a} + ${10 * (t - a)}`, `${10 * a} + ${10 * (t - a)} is ${10 * t}.`]]);
/** "Mei has 4 bags of 10 coins. Tao has 3 bags of 10 coins. How many coins do they have in all?" */
function bagsTwo(rnd: Rnd, level: Level, a: number, b: number): Question {
  const [N, M] = shuffled(rnd, NAMES), x = pick(rnd, [NOUN.coin, NOUN.star, NOUN.heart]), n = 10 * (a + b);
  return numQ(level, `${N} has ${a} bags of 10 ${x[1]}. ${M} has ${b} bags of 10 ${x[1]}. How many ${x[1]} do they have in all?`, n, shuffled(rnd, [[a + b, `${a + b} is the number of bags. Each bag is 10: ${tens7(a + b)} is ${n}.`],
    [10 * a + b, `${M}'s bags are tens too: ${tens7(a)} and ${tens7(b)} make ${tens7(a + b)}, ${n}.`], [n - 10, `That leaves out a bag: ${tens7(a + b)} is ${n}.`], [n + 10, `That is one bag too many: ${tens7(a + b)} is ${n}.`]]),
  `${n}. ${tens7(a)} and ${tens7(b)} make ${tens7(a + b)}: ${n}.`);
}
/** "Seventy is how many tens?" */
function nameTens(rnd: Rnd, level: Level, t: number): Question {
  return numQ(level, `${cap(W(10 * t))} is how many tens?`, t, shuffled(rnd, [[10 * t, `${10 * t} is the number itself. How many tens make it?`], [t + 1, `${tens7(t + 1)} is ${W(10 * t + 10)}, not ${W(10 * t)}.`], [t - 1, `${tens7(t - 1)} is ${W(10 * t - 10)}, not ${W(10 * t)}.`], [t + 10, `Count by tens up to ${W(10 * t)}: ${byTens7(t)}.`]]),
  `${t}. Count by tens: ${byTens7(t)}. ${cap(W(10 * t))} is ${tens7(t)}.`);
}
/** "Which word names 4 tens?" */
function tensWordPick(rnd: Rnd, level: Level, t: number): Question {
  const n = 10 * t;
  return textQ(level, `Which word names ${tens7(t)}?`, W(n), [...(t === 4 ? [["fourty", `"fourty" is not how 40 is written: it is "forty", with no u.`]] : []), ...shuffled(rnd, [[W(10 + t), `"${W(10 + t)}" is ${10 + t}: 1 ten and ${ones7(t)}.`], [W(t), `"${W(t)}" is ${t}: ${ones7(t)}.`],
    [W(n + 1), `"${W(n + 1)}" is ${n + 1}: ${tensOnes8(t, 1)}.`], [W(n + 10), `"${W(n + 10)}" is ${tens7(t + 1)}.`]])], `${W(n)}. ${tens7(t)} is ${n}, "${W(n)}".`);
}

// ---- 8-3 to 8-5: two-digit numbers, with and without models ----
/** "Break the number apart. How many tens and ones do the blocks show?" */
function blocksBreak(rnd: Rnd, level: Level, n: number): Question {
  const t = Math.floor(n / 10), o = n % 10;
  return textQ(level, "How many tens and ones do the blocks show?", tensOnes8(t, o), shuffled(rnd, [...(o && o !== t ? [[tensOnes8(o, t), `That swaps them: count the rods for the tens, the single cubes for the ones.`]] : []),
    [tensOnes8(t + 1, o), "Count the rods again: one rod for each ten."], [tensOnes8(t - 1, o), "Count the rods again: one rod for each ten."], [tensOnes8(t, o + 1), "Count the single cubes again."], [tensOnes8(t, o - 1), "Count the single cubes again."]].filter(([l]) => !/-/.test(l)) as string[][]),
  `${tensOnes8(t, o)}. ${t} rods are ${tens7(t)}, and ${o} single ${o === 1 ? "cube is" : "cubes are"} ${ones7(o)}: ${n}.`, { pic: bl8(t, o) });
}
/** "Which number sentence matches the blocks?" (40 + 7 = 47) */
function blocksSentence(rnd: Rnd, level: Level, n: number): Question {
  const t = Math.floor(n / 10), o = n % 10, s = (a: number, b: number) => `${a} + ${b} = ${a + b}`;
  return textQ(level, "Which number sentence matches the blocks?", s(10 * t, o), shuffled(rnd, [[s(t, o), `Each rod is 10, not 1: ${t} rods are ${10 * t}.`], ...(o > 1 && o !== t ? [[s(10 * o, t), "That swaps the rods and the cubes."]] : []),
    [s(10 * t, o + 1), `There ${o === 1 ? "is" : "are"} ${o} single ${o === 1 ? "cube" : "cubes"}, not ${o + 1}.`], [s(10 * t + 10, o), `There ${t === 1 ? "is" : "are"} ${t} ${t === 1 ? "rod" : "rods"}, not ${t + 1}.`]]),
  `${s(10 * t, o)}. ${t} rods are ${10 * t} and ${o} cubes are ${o}: ${n}.`, { pic: bl8(t, o) });
}
/** "Which model shows 6 tens and 3 ones?" */
function modelPick8(rnd: Rnd, level: Level, t: number, o: number): Question {
  const n = 10 * t + o, opts: Opt[] = [{ label: rods8(t, o), pic: bl8(t, o, 9), ok: true, why: `${t} rods are ${tens7(t)}, and ${o} cubes are ${ones7(o)}: ${n}.` }];
  for (const [a, b] of [...shuffled(rnd, [[o, t], [t + 1, o], [t - 1, o], [t, o + 1], [t, o - 1]] as [number, number][]), [t - 1, o - 1], [t, o - 2], [t - 2, o]]) {
    if (opts.length === 4) break;
    if (a < 1 || b < 0 || a > 9 || b > 9 || (a === t && b === o) || opts.some((x) => x.label === rods8(a, b))) continue;
    opts.push({ label: rods8(a, b), pic: bl8(a, b, 9), ok: false, why: `These blocks show ${tensOnes8(a, b)}: ${10 * a + b}.` });
  }
  return pickOne(rnd, level, `Which model shows ${tensOnes8(t, o)}?`, opts);
}
/** "The model shows tens and ones. What number is it?" (rows of ten and a row that is not full). */
function rowsNum(rnd: Rnd, level: Level, t: Thing, n: number): Question {
  const T = Math.floor(n / 10), o = n % 10;
  return numQ(level, "Each full row is a ten. What number does the model show?", n, shuffled(rnd, [[n - 10, "You left out a full row: count every full row as a ten."], [n + 10, "You counted a row too many."], [n + 1, `The last row has ${o}, not ${o + 1}.`],
    ...(o && o !== T ? [[10 * o + T, "That swaps the tens and the ones: the full rows are the tens."]] as [number, string][] : [])]),
  `${n}. ${T} full rows are ${10 * T}; ${o} more make ${n}.`, { pic: { kind: "tenRows", t, n } });
}
/** "How many more cubes make the next ten?" */
function nextTen8(rnd: Rnd, level: Level, n: number): Question {
  const t = Math.floor(n / 10), o = n % 10, k = 10 - o;
  return numQ(level, "How many more cubes make the next ten?", k, shuffled(rnd, [[o, `${o} is how many single cubes there are. How many more make 10 of them?`], [10 * (t + 1), `${10 * (t + 1)} is the next ten itself. How many more cubes reach it?`],
    [k + 1, `${n} and ${k + 1} more make ${n + k + 1}.`], [k - 1, `${n} and ${k - 1} more make ${n + k - 1}.`]]),
  `${k}. The blocks show ${n}; ${k} more make ${10 * (t + 1)}, the next ten.`, { pic: bl8(t, o) });
}
/** "Which ten is 47 closest to?" (with a number line from one ten to the next, a dot on the number). */
function nearTen(rnd: Rnd, level: Level, n: number, line: boolean): Question {
  const lo = n - (n % 10), hi = lo + 10, r = n % 10 > 5 ? hi : lo, other = r === hi ? lo : hi, dr = Math.abs(n - r), dother = Math.abs(n - other);
  return numQ(level, line ? `The dot is on ${n}. Which ten is ${n} closest to?` : `Which ten is ${n} closest to?`, r, shuffled(rnd, [[other, `${n} is ${dother} away from ${other}, but only ${dr} away from ${r}.`] as [number, string],
    [lo - 10, `${lo - 10} is more than ten away from ${n}.`], [hi + 10, `${hi + 10} is more than ten away from ${n}.`]]).concat([[n, `${n} is the number itself, not a ten.`]]),
  `${r}. ${n} is between ${lo} and ${hi}, and only ${dr} away from ${r}.`, line ? { pic: { kind: "line", from: lo, to: hi, labels: [lo, hi], box: -1, dot: n } } : {});
}
/** "Which number is closest to 70?" */
function closestTo(rnd: Rnd, level: Level, t: number): Question {
  const d = int(rnd, 1, 3), n = t + pick(rnd, [-d, d]), far = shuffled(rnd, [4, 5, 6, 7, 8, 9].filter((x) => x > d)).slice(0, 3);
  return numQ(level, `Which number is closest to ${t}?`, n, far.map((x, i) => { const o = t + (i % 2 ? -x : x); return [o, `${o} is ${x} away from ${t}; ${n} is only ${d} away.`]; }),
  `${n}. It is only ${d} away from ${t}.`);
}
/** "Mei has 52 coins. About how many is that, to the nearest ten?" */
function aboutTen(rnd: Rnd, level: Level, n: number): Question {
  const N = pick(rnd, NAMES), x = pick(rnd, [NOUN.coin, NOUN.star, NOUN.heart]), lo = n - (n % 10), r = n % 10 > 5 ? lo + 10 : lo, other = r === lo ? lo + 10 : lo;
  return numQ(level, `${N} has ${n} ${x[1]}. About how many is that, to the nearest ten?`, r, shuffled(rnd, [[other, `${n} is ${Math.abs(n - other)} away from ${other}, but only ${Math.abs(n - r)} away from ${r}.`] as [number, string],
    [r + 10 === other ? r - 10 : r + 10, "That ten is more than ten away."], [n, `${n} is the exact number; the nearest ten is asked.`]]), `${r}. ${n} is closest to ${r}.`);
}
/** "73 = ___ tens and 3 ones", "73 = 70 + ___", "70 + 3 = ___", "___ + 3 = 73" */
function blank8(rnd: Rnd, level: Level, n: number, form: 0 | 1 | 2 | 3): Question {
  const t = Math.floor(n / 10), o = n % 10;
  if (form === 0) return numQ(level, `${n} = ___ tens and ${ones7(o)}`, t, shuffled(rnd, [[10 * t, `The blank counts tens: ${10 * t} is ${tens7(t)}.`], [o, `${o} is the ones digit; the tens digit of ${n} is ${t}.`], [t + 1, `${tens7(t + 1)} and ${ones7(o)} is ${n + 10}.`], [t - 1, `${tens7(t - 1)} and ${ones7(o)} is ${n - 10}.`]]),
    `${t}. ${n} is ${tens7(t)} and ${ones7(o)}.`);
  if (form === 1) return numQ(level, `${n} = ${10 * t} + ___`, o, shuffled(rnd, [[t, `${t} is the tens digit. ${10 * t} and how many more make ${n}?`], [n, `${10 * t} + ${n} is far more than ${n}.`], [o + 1, `${10 * t} + ${o + 1} = ${n + 1}, not ${n}.`], [10 * o || o + 2, o ? `${10 * t} + ${10 * o} = ${10 * t + 10 * o}, not ${n}.` : `${10 * t} + ${o + 2} = ${n + 2}, not ${n}.`]]),
    `${o}. ${n} is ${10 * t} and ${o} more.`);
  if (form === 2) return numQ(level, `${10 * t} + ${o} = ___`, n, shuffled(rnd, [[t + o, `${10 * t} is ${tens7(t)}, not ${t}.`], [Number(`${10 * t}${o}`), `${10 * t} and ${o} are not written side by side: ${tens7(t)} and ${ones7(o)} is ${n}.`], [10 * o + t, `That swaps the tens and the ones.`], [n + 10, `${10 * t} + ${o} is ${tens7(t)} and ${ones7(o)}.`]]),
    `${n}. ${tens7(t)} and ${ones7(o)}: ${n}.`, {}, 2000);
  return numQ(level, `___ + ${o} = ${n}`, 10 * t, shuffled(rnd, [[t, `${t} + ${o} = ${t + o}, not ${n}: the blank is the tens, ${10 * t}.`], [n, `${n} + ${o} is more than ${n}.`], [10 * t + 10, `${10 * t + 10} + ${o} = ${n + 10}, not ${n}.`], [10 * t - 10, `${10 * t - 10} + ${o} = ${n - 10}, not ${n}.`]]),
    `${10 * t}. ${10 * t} + ${o} = ${n}: ${tens7(t)} and ${ones7(o)}.`);
}
/** "Which is the same as 4 tens and 9 ones?" */
function sameAs8(rnd: Rnd, level: Level, t: number, o: number): Question {
  const n = 10 * t + o;
  return textQ(level, `Which is the same as ${tensOnes8(t, o)}?`, `${10 * t} + ${o}`, shuffled(rnd, [[`${t} + ${o}`, `${tens7(t)} is ${10 * t}, not ${t}.`], [`${10 * o} + ${t}`, `That swaps the tens and the ones: ${10 * o + t}.`],
    [`${10 * t} + ${10 * o}`, `${o} ones are ${o}, not ${10 * o}.`], [`${10 * t + 10} + ${o}`, `That is ${tens7(t + 1)} and ${ones7(o)}.`]]), `${10 * t} + ${o}. ${tensOnes8(t, o)} is ${n}.`);
}
/** "In 47, what is the value of the 4?" */
function digitValue(rnd: Rnd, level: Level, n: number, tensDigit: boolean): Question {
  const t = Math.floor(n / 10), o = n % 10, d = tensDigit ? t : o, v = tensDigit ? 10 * t : o;
  return numQ(level, `In ${n}, what is the value of the ${d}?`, v, shuffled(rnd, tensDigit ? [[t, `The ${t} is in the tens place: it is worth ${tens7(t)}, ${10 * t}.`], [n, `${n} is the whole number; the ${t} is only its tens.`], [o, `${o} is the other digit.`], [10 * t + 10, `The ${t} is worth ${tens7(t)}.`]]
    : [[10 * o, `The ${o} is in the ones place: it is worth ${o}, not ${10 * o}.`], [n, `${n} is the whole number; the ${o} is only its ones.`], [10 * t, `${10 * t} is the value of the other digit.`], [o + 1, `The ${o} is worth ${o}.`]]),
  `${v}. In ${n}, the ${d} is in the ${tensDigit ? "tens" : "ones"} place: it is worth ${tensDigit ? `${tens7(t)}, ${10 * t}` : o}.`);
}
/** "Which number has 6 in the tens place?" / "In which number is the 3 worth 30?" */
function wherePlace(rnd: Rnd, level: Level, d: number, place: "tens" | "ones" | "worth"): Question {
  const others = shuffled(rnd, [1, 2, 3, 4, 5, 6, 7, 8, 9].filter((x) => x !== d)), tens = place !== "ones";
  const n = tens ? 10 * d + others[0] : 10 * others[0] + d;
  const wrong: [number, string][] = [[tens ? 10 * others[0] + d : 10 * d + others[0], `In ${tens ? 10 * others[0] + d : 10 * d + others[0]} the ${d} is in the ${tens ? "ones" : "tens"} place.`],
    [tens ? 10 * others[1] + d : 10 * d + others[1], `In ${tens ? 10 * others[1] + d : 10 * d + others[1]} the ${d} is in the ${tens ? "ones" : "tens"} place.`], [10 * others[2] + others[3], `${10 * others[2] + others[3]} has no ${d} at all.`]];
  const q = place === "worth" ? `In which number is the ${d} worth ${10 * d}?` : `Which number has ${d} in the ${place} place?`;
  return numQ(level, q, n, wrong, `${n}. In ${n} the ${d} is in the ${tens ? "tens" : "ones"} place${place === "worth" ? `: ${tens7(d)}, ${10 * d}` : ""}.`, { shuffle: true });
}

// ---- 8-6 and 8-7: different names for the same number, regrouping a ten ----
/** "Which is another way to make 34?" (one ten broken into 10 ones, or two). */
function otherWay(rnd: Rnd, level: Level, n: number, k: number, pic: boolean): Question {
  const t = Math.floor(n / 10), o = n % 10, v = (a: number, b: number) => 10 * a + b;
  const cand: [number, number][] = [[t - k, o], [t, o + 10 * k], [o, t], [t - 1, o + 1], [t + 1, o - 10 + 10], [t - k, o + 10 * k - 1]];
  return textQ(level, pic ? "The blocks show a number. Which is another way to make it?" : `Which is another way to make ${n}?`, tensOnes8(t - k, o + 10 * k),
    shuffled(rnd, cand.filter(([a, b]) => a >= 0 && b >= 0 && v(a, b) !== n).map(([a, b]) => [tensOnes8(a, b), `${tensOnes8(a, b)} make ${v(a, b)}, not ${n}.`])),
  `${tensOnes8(t - k, o + 10 * k)}. ${k === 1 ? "One ten is" : `${k} tens are`} broken into ${10 * k} ones: ${tensOnes8(t - k, o + 10 * k)} still make ${n}.`, pic ? { pic: bl8(t, o) } : {});
}
/** "34 = 2 tens and ___ ones" */
function wayBlank(rnd: Rnd, level: Level, n: number, k: number): Question {
  const t = Math.floor(n / 10), o = n % 10, a = o + 10 * k;
  return numQ(level, `${n} = ${tens7(t - k)} and ___ ones`, a, shuffled(rnd, [[o, `${tens7(t - k)} and ${ones7(o)} make ${10 * (t - k) + o}: the ${k === 1 ? "ten" : "tens"} taken away must come back as ones.`], [a + 1, `${tens7(t - k)} and ${a + 1} ones make ${n + 1}.`],
    [10 * k, `${10 * k} ones only replace the ${k === 1 ? "ten" : "tens"}; the ${o} ones are still there.`], [a - 10 >= 0 && a - 10 !== o ? a - 10 : a + 10, `${tens7(t - k)} and ${a - 10 >= 0 && a - 10 !== o ? a - 10 : a + 10} ones make ${10 * (t - k) + (a - 10 >= 0 && a - 10 !== o ? a - 10 : a + 10)}.`]]),
  `${a}. ${n} is ${tensOnes8(t, o)}; ${k === 1 ? "one ten becomes" : `${k} tens become`} ${10 * k} ones: ${tens7(t - k)} and ${a} ones.`);
}
/** "What number is 2 tens and 17 ones?" */
function regroupNum(rnd: Rnd, level: Level, a: number, b: number): Question {
  const n = 10 * a + b;
  return numQ(level, `What number is ${tens7(a)} and ${b} ones?`, n, shuffled(rnd, [[Number(`${a}${b}`), `${a} and ${b} are not written side by side: ${b} ones are ${tensOnes8(Math.floor(b / 10), b % 10)}.`], [a + b, `${tens7(a)} is ${10 * a}, not ${a}.`],
    [n - 10, `${b} ones are more than a ten: ${10 * a} and ${b} make ${n}.`], [n + 10, `That is one ten too many: ${10 * a} and ${b} make ${n}.`]]), `${n}. ${b} ones are ${tensOnes8(Math.floor(b / 10), b % 10)}, so there are ${tensOnes8(a + Math.floor(b / 10), b % 10)}: ${n}.`, {}, 99999);
}
/** "Which is NOT a way to make 45?" (tens broken into ones). */
const regroupNot = (rnd: Rnd, level: Level, n: number) => { const t = Math.floor(n / 10), o = n % 10, bad = o && o !== t ? [o, t] : [t - 1, o];
  return notWay(rnd, level, `Which is NOT a way to make ${n}?`, tensOnes8(bad[0], bad[1]), `${tensOnes8(bad[0], bad[1])} make ${10 * bad[0] + bad[1]}, not ${n}.`, [[tensOnes8(t, o), `${tensOnes8(t, o)} make ${n}.`],
    [tensOnes8(t - 1, o + 10), `One ten broken into 10 ones: ${tensOnes8(t - 1, o + 10)} make ${n}.`], [tensOnes8(t - 2, o + 20), `Two tens broken into 20 ones: ${tensOnes8(t - 2, o + 20)} make ${n}.`]]); };
/** "Mei has 47 coins. How many full bags of 10 can Mei fill?" / "… How many coins are left over?" */
function bagsFill(rnd: Rnd, level: Level, n: number, left: boolean): Question {
  const N = pick(rnd, NAMES), x = pick(rnd, [NOUN.coin, NOUN.star, NOUN.heart]), t = Math.floor(n / 10), o = n % 10;
  const q = `${N} has ${n} ${x[1]} and puts them in bags of 10. ${left ? `How many ${x[1]} are left over?` : "How many bags can be filled?"}`;
  return left ? numQ(level, q, o, shuffled(rnd, [[t, `${t} is the number of full bags.`], [n, `${n} is all of them; ${10 * t} go in bags.`], [o + 1, `${10 * t} go in bags, and ${n} − ${10 * t} = ${o}.`], [10 - o, `${10 - o} more would fill another bag; ${o} are left over.`]]).concat([[o - 1, `${10 * t} go in bags, and ${n} − ${10 * t} = ${o}.`]]), `${o}. ${n} is ${tensOnes8(t, o)}: ${t} full bags and ${o} left over.`)
    : numQ(level, q, t, shuffled(rnd, [[o, `${o} is how many are left over.`], [n, `${n} is how many ${x[1]} there are, not bags.`], [t + 1, `${tens7(t + 1)} would need ${10 * t + 10}.`], [10 * t, `${10 * t} ${x[1]} go in the bags: that is ${t} bags.`]]), `${t}. ${n} is ${tensOnes8(t, o)}: ${t} full bags.`);
}
/** "Mei has 3 bags of 10 coins and 14 loose coins. Mei puts 10 loose coins in a new bag. How many bags and loose coins are there now?" */
function rebag(rnd: Rnd, level: Level, a: number, b: number): Question {
  const N = pick(rnd, NAMES), x = pick(rnd, [NOUN.coin, NOUN.star, NOUN.heart]), lab = (p: number, q: number) => `${p} ${p === 1 ? "bag" : "bags"} and ${q} loose ${q === 1 ? x[0] : x[1]}`;
  return textQ(level, `${N} has ${a} bags of 10 ${x[1]} and ${b} loose ${x[1]}. ${N} puts 10 loose ${x[1]} in a new bag. How many bags and loose ${x[1]} are there now?`, lab(a + 1, b - 10),
    shuffled(rnd, [[lab(a, b - 10), "The 10 loose ones went into a new bag: one more bag."], [lab(a + 1, b), "The 10 that went into the new bag are not loose any more."], [lab(b - 10, a + 1), "That swaps the bags and the loose ones."], [lab(a + 10, b - 10), "Only one new bag was filled, not ten."]]),
  `${lab(a + 1, b - 10)}. One more bag, and ${b} − 10 = ${b - 10} loose: still ${10 * a + b} in all.`);
}

const T8 = {
  teens: (rnd: Rnd): Question[] => [teenOnes(rnd, "easy", int(rnd, 11, 15)), teenMake(rnd, "easy", int(rnd, 2, 5)), teenGroup(rnd, "medium", int(rnd, 13, 17)), teenOnes(rnd, "medium", int(rnd, 16, 19)),
    teenNot(rnd, "hard", int(rnd, 16, 19)), teenMake(rnd, "hard", int(rnd, 6, 9))],
  teenWords: (rnd: Rnd): Question[] => [writeNum(rnd, "easy", int(rnd, 12, 15)), wordOf(rnd, "easy", int(rnd, 13, 16)), wordOf(rnd, "medium", pick(rnd, [11, 12, 15, 18])), writeNum(rnd, "medium", int(rnd, 16, 19)),
    wordAfter(rnd, "hard", int(rnd, 14, 17)), wordAfter(rnd, "hard", int(rnd, 17, 19))],
  teenModels: (rnd: Rnd): Question[] => { const a = int(rnd, 11, 14), b = int(rnd, 12, 15);
    return [blocksWord(rnd, "easy", a), moreCubes(rnd, "easy", b, b + int(rnd, 2, 4)), blocksWord(rnd, "medium", int(rnd, 15, 19)), takeRod(rnd, "medium", int(rnd, 13, 19)),
      addRods(rnd, "hard", int(rnd, 11, 19), 1, 0), addRods(rnd, "hard", int(rnd, 11, 17), 1, int(rnd, 1, 2))]; },
  tensBuild: (rnd: Rnd): Question[] => { const t1 = int(rnd, 4, 6), t2 = int(rnd, 6, 9), t3 = int(rnd, 7, 9), a = int(rnd, 2, 4);
    return [tensEq(rnd, "easy", int(rnd, 3, 6)), tensEq(rnd, "easy", int(rnd, 6, 9)), tensSplit(rnd, "medium", t1, int(rnd, 1, t1 - 1)), tensNot(rnd, "medium", t2, int(rnd, 2, t2 - 2)),
      tensSplit(rnd, "hard", t3, int(rnd, 2, t3 - 2)), bagsTwo(rnd, "hard", a, int(rnd, 3, 9 - a))]; },
  tensNames: (rnd: Rnd): Question[] => [nameTens(rnd, "easy", int(rnd, 2, 5)), tensWordPick(rnd, "easy", int(rnd, 2, 5)), nameTens(rnd, "medium", int(rnd, 6, 9)), tensWordPick(rnd, "medium", int(rnd, 6, 9)),
    nameTens(rnd, "hard", int(rnd, 10, 12)), tensWordPick(rnd, "hard", pick(rnd, [4, 8, 9]))],
  withModels: (rnd: Rnd): Question[] => [blocksBreak(rnd, "easy", notTen(rnd, 21, 49)), blocksSentence(rnd, "easy", notTen(rnd, 21, 49)), blocksBreak(rnd, "medium", notTen(rnd, 51, 79)),
    blocksSentence(rnd, "medium", notTen(rnd, 51, 79)), addRods(rnd, "hard", notTen(rnd, 31, 59), int(rnd, 2, 3), int(rnd, 1, 4)), blocksSentence(rnd, "hard", notTen(rnd, 81, 99))],
  models: (rnd: Rnd): Question[] => { const t = pick(rnd, ["star", "heart", "coin"] as Thing[]);
    return [modelPick8(rnd, "easy", int(rnd, 2, 4), int(rnd, 1, 9)), rowsNum(rnd, "easy", t, notTen(rnd, 21, 49)), nextTen8(rnd, "medium", notTen(rnd, 41, 69)), modelPick8(rnd, "medium", int(rnd, 5, 7), int(rnd, 1, 9)),
      rowsNum(rnd, "hard", t, notTen(rnd, 61, 89)), modelPick8(rnd, "hard", int(rnd, 7, 9), int(rnd, 1, 9))]; },
  estimate: (rnd: Rnd): Question[] => { const nf = (lo: number, hi: number) => { for (;;) { const x = notTen(rnd, lo, hi); if (x % 10 !== 5) return x; } };
    return [nearTen(rnd, "easy", nf(21, 49), true), nearTen(rnd, "easy", nf(31, 59), true), closestTo(rnd, "medium", 10 * int(rnd, 3, 6)), nearTen(rnd, "medium", nf(51, 89), false),
      aboutTen(rnd, "hard", nf(61, 98)), closestTo(rnd, "hard", 10 * int(rnd, 7, 11))]; },
  noModels: (rnd: Rnd): Question[] => [blank8(rnd, "easy", notTen(rnd, 21, 49), 0), blank8(rnd, "easy", notTen(rnd, 21, 49), 2), blank8(rnd, "medium", notTen(rnd, 41, 79), 1), sameAs8(rnd, "medium", int(rnd, 4, 7), int(rnd, 1, 9)),
    blank8(rnd, "hard", notTen(rnd, 61, 99), 3), sameAs8(rnd, "hard", int(rnd, 7, 9), int(rnd, 1, 9))],
  digits: (rnd: Rnd): Question[] => { const n = (lo: number, hi: number) => { for (;;) { const x = notTen(rnd, lo, hi); if (Math.floor(x / 10) !== x % 10) return x; } };
    return [digitValue(rnd, "easy", n(21, 59), true), wherePlace(rnd, "easy", int(rnd, 2, 5), "tens"), digitValue(rnd, "medium", n(41, 79), false), wherePlace(rnd, "medium", int(rnd, 3, 7), "ones"),
      digitValue(rnd, "hard", n(61, 99), pick(rnd, [true, false])), wherePlace(rnd, "hard", int(rnd, 5, 9), "worth")]; },
  ways: (rnd: Rnd): Question[] => [otherWay(rnd, "easy", notTen(rnd, 21, 39), 1, true), wayBlank(rnd, "easy", notTen(rnd, 21, 39), 1), otherWay(rnd, "medium", notTen(rnd, 41, 69), 1, false),
    wayBlank(rnd, "medium", notTen(rnd, 41, 69), 1), otherWay(rnd, "hard", notTen(rnd, 51, 89), 2, false), wayBlank(rnd, "hard", notTen(rnd, 61, 89), 2)],
  regroupWays: (rnd: Rnd): Question[] => [wayBlank(rnd, "easy", notTen(rnd, 21, 39), 1), regroupNum(rnd, "easy", int(rnd, 1, 3), int(rnd, 11, 15)), regroupNot(rnd, "medium", notTen(rnd, 31, 59)),
    regroupNum(rnd, "medium", int(rnd, 3, 5), int(rnd, 12, 19)), regroupNot(rnd, "hard", notTen(rnd, 61, 89)), regroupNum(rnd, "hard", int(rnd, 4, 7), int(rnd, 21, 29))],
  regroup: (rnd: Rnd): Question[] => [bagsFill(rnd, "easy", notTen(rnd, 21, 49), false), bagsFill(rnd, "easy", notTen(rnd, 21, 49), true), rebag(rnd, "medium", int(rnd, 2, 4), int(rnd, 11, 19)),
    regroupNum(rnd, "medium", int(rnd, 2, 5), int(rnd, 11, 19)), rebag(rnd, "hard", int(rnd, 5, 8), int(rnd, 11, 19)), bagsFill(rnd, "hard", notTen(rnd, 61, 99), pick(rnd, [true, false]))],
};
const TEEN8: IntroPart = { heading: "Teen numbers", text: "A teen number is 1 ten and some ones: thirteen is 1 ten and 3 ones. Ten ones grouped together make 1 ten. Write the ten first, then the ones." };
const WORDS8: IntroPart = { heading: "Number words", text: "eleven, twelve, thirteen, fourteen, fifteen, sixteen, seventeen, eighteen, nineteen, twenty. Careful: forty has no u, and thirteen and fifteen are not threeteen and fiveteen." };
const BLOCKS8: IntroPart = { heading: "Rods and cubes", text: "A rod is a ten: 10 cubes joined together. A single cube is one. Each rod you add is ten more; each cube you add is one more." };
const TENS8: IntroPart = { heading: "Numbers made with tens", text: "Twenty is 2 tens, thirty is 3 tens, up to ninety, 9 tens. Tens can be split: 6 tens are 2 tens and 4 tens. A ten is 10 ones, so 6 ones are not 60." };
const PLACE8: IntroPart = { heading: "Tens and ones", text: "A two-digit number is tens and ones: the first digit tells the tens, the second the ones. 30 and 6 more is written 36, never 306. The 3 is worth 30; the 6 is worth 6." };
const ROUND8: IntroPart = { heading: "The nearest ten", text: "A number lies between two tens. It is closest to the ten that is fewer steps away: count the steps to the ten below and to the ten above." };
const REGROUP8: IntroPart = { heading: "Regrouping", text: "One ten can be broken into 10 ones, and 10 ones can be grouped into 1 ten. The number stays the same: 3 tens and 6 ones is 36, and so is 2 tens and 16 ones." };
const I8 = {
  teens: [TEEN8, ex("Ten ones in a bag and 2 more: 1 ten and 2 ones make **12**.")],
  teenWords: [WORDS8, TEEN8, ex("20 is written **twenty**.")],
  teenModels: [BLOCKS8, TEEN8, ex("1 rod and 2 cubes show 12; add 1 more cube: **13**.")],
  tensBuild: [TENS8, ex("10 bags of 10 are 10 tens: **100**.")],
  tensNames: [TENS8, ex("Ten is **1** ten; one hundred is 10 tens.")],
  withModels: [BLOCKS8, PLACE8, ex("2 rods and 1 cube: 20 and 1, **21**.")],
  models: [BLOCKS8, PLACE8, ex("1 rod and 9 cubes show 19; 1 more cube makes the next ten, **20**.")],
  estimate: [ROUND8, ex("12 is 2 steps from 10 and 8 steps from 20: it is closest to **10**.")],
  noModels: [PLACE8, ex("10 and 9 more: **19**.")],
  digits: [PLACE8, ex("In 11, the first 1 is worth **10** and the second 1 is worth 1.")],
  ways: [REGROUP8, ex("1 ten and 1 one is 11; so is **11** ones.")],
  regroupWays: [REGROUP8, ex("8 tens and 12 ones: 12 ones are 1 ten and 2 ones, so it is **92**.")],
  regroup: [REGROUP8, ex("100 coins in bags of 10: **10** full bags, none left over.")],
};

/** The chapters of Topic 8, in course order. */
export const CHAPTERS: GkChapter[] = [
  C("8.1.1", I8.teens, T8.teens),
  C("8.1.2", I8.teenWords, T8.teenWords),
  C("8.1.3", I8.teenModels, T8.teenModels),
  C("8.2.1", I8.tensBuild, T8.tensBuild),
  C("8.2.2", I8.tensNames, T8.tensNames),
  C("8.3.1", I8.withModels, T8.withModels),
  C("8.4.1", I8.models, T8.models),
  C("8.4.2", I8.estimate, T8.estimate),
  C("8.5.1", I8.noModels, T8.noModels),
  C("8.5.2", I8.digits, T8.digits),
  C("8.6.1", I8.ways, T8.ways),
  C("8.6.2", I8.regroupWays, T8.regroupWays),
  C("8.7.1", I8.regroup, T8.regroup),
];
