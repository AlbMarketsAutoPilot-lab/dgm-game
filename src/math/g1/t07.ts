// Math mode M9, Grade 1 Topic 7 (split from src/math/g1.ts, audit T2: one file per Topic).
// ==== Topic 7: Extend the Counting Sequence (owner, 3 Dec 2026). Kindergarten Topics 11 and 15 count to 120 by ones and
// by tens from a ten; Grade 1 goes further: by tens from any number, by fives and twos, across 100 and 110, a part of the
// chart with rubbed-out numbers, open number lines, rows that are not full, 3-digit numbers written from words ====
import { cap, ex, type GkChapter, int, many, NAMES, NOUN, type Opt, pick, pickOne, type Rnd, shuffled, W } from "../gk";
import type { IntroPart, Level, Question } from "../course";
import type { CountPic, Thing } from "../../render/art-count";
import { byTens7, C, notTen, numQ, ones7, said7, seqOf, tens7, textQ, writeNum } from "./shared";

// ---- 7-1: groups of ten, skip-counting by tens from any number, by fives ----
/** "Each row has 10 stars. How many tens, and how many stars in all?" (rows of ten, or rods of 10 cubes). */
function tensAndAll(rnd: Rnd, level: Level, k: number, t: Thing | "cube"): Question {
  const n = 10 * k, x = NOUN[t], pic: CountPic = t === "cube" ? { kind: "blocks", tens: k, ones: 0 } : { kind: "tenRows", t, n };
  const what = t === "cube" ? "rod" : "row", lab = (a: number, b: number) => `${tens7(a)}, ${b}`;
  const cand: [string, string][] = shuffled(rnd, [[lab(k, k), `There are ${tens7(k)}, but each ten is 10 ${x[1]}, not 1. Count by tens: ${byTens7(k)}.`],
    [lab(k + 1, n + 10), `There ${k === 1 ? "is" : "are"} only ${k} ${what}${k === 1 ? "" : "s"}. Count each ${what} once, by tens: ${byTens7(k)}.`],
    [lab(k - 1, n - 10), `You left out a ${what}. Count every ${what} by tens: ${byTens7(k)}.`]] as [string, string][]);
  return textQ(level, `Each ${what} has 10 ${x[1]}. How many tens, and how many ${x[1]} in all?`, lab(k, n), cand, `${lab(k, n)}. Count the ${what}s by tens: ${byTens7(k)}.`, { pic });
}
/** "Mei has 11 bags. Each bag holds 10 coins. How many coins does Mei have?" */
function bagsOfTen(rnd: Rnd, level: Level, k: number): Question {
  const N = pick(rnd, NAMES), x = pick(rnd, [NOUN.coin, NOUN.star, NOUN.heart, NOUN.cube]), n = 10 * k;
  return numQ(level, `${N} has ${k} bags. Each bag holds 10 ${x[1]}. How many ${x[1]} does ${N} have?`, n, shuffled(rnd, [
    [k, `${k} is the number of bags. Each bag holds 10 ${x[1]}: count by tens.`] as [number, string], [k + 10, `That adds 10 to ${k}. There are ${k} bags of ten: count ${k} tens.`],
    [n - 10, `That is ${tens7(k - 1)}: one bag is left out. Count ${k} tens.`], [n + 10, `That is ${tens7(k + 1)}: one bag too many. Count ${k} tens.`]]),
  `${n}. ${k} bags of ten: count by tens, ${byTens7(k)}.`);
}
/** "How many tens make 110?" */
function tensMake(rnd: Rnd, level: Level, k: number): Question {
  const n = 10 * k;
  return numQ(level, `How many tens make ${n}?`, k, shuffled(rnd, [[n, `${n} is the number itself. Count by tens up to ${n} and count how many tens you say.`] as [number, string],
    [k - 1, `${tens7(k - 1)} make ${n - 10}, not ${n}.`], [k + 1, `${tens7(k + 1)} make ${n + 10}, not ${n}.`], [1, `One ten is 10, not ${n}.`]]),
  `${k}. Count by tens: ${byTens7(k)}. That is ${k} tens.`);
}
/** "Skip-count by tens: 24, 34, 44, ___" (from any number: the ones stay the same). */
function skipNext(rnd: Rnd, level: Level, s: number, step: 2 | 5 | 10, len: number): Question {
  const l = seqOf(s, step, len), last = l[len - 1], n = last + step, by = { 2: "twos", 5: "fives", 10: "tens" }[step];
  return numQ(level, `Skip-count by ${by}: ${l.join(", ")}, ___`, n, [...shuffled(rnd, [[last + 1, `${last + 1} counts on by one. Skip-counting by ${by}, each number is ${step} more: after ${last} comes ${n}.`] as [number, string],
    [n + step, `You skipped a number: right after ${last} comes ${n}.`], ...(step === 10 && last % 10 ? [[last - (last % 10) + 10, `${last - (last % 10) + 10} is the next ten, but the ones stay the same: ${last} and ten more is ${n}.`]] as [number, string][] : [])]),
  [last, `${last} is already in the line. The next number is ${step} more than ${last}.`], [n - 1, `Count ${step} more from ${last}: ${n}, not ${n - 1}.`]],
  `${n}. Each number is ${step} more than the one before: ${said7([...l.slice(-2), n])}.`);
}
/** "Skip-count by tens. Which number is missing? 37, ___, 57, 67" */
function skipMissing(rnd: Rnd, level: Level, s: number, step: 5 | 10, len: number, gap: number): Question {
  const l = seqOf(s, step, len), n = l[gap], by = step === 5 ? "fives" : "tens";
  return numQ(level, `Skip-count by ${by}. Which number is missing? ${l.map((x, i) => (i === gap ? "___" : String(x))).join(", ")}`, n, [...shuffled(rnd, [
    [n - step + 1, `${n - step + 1} is one more than ${n - step}. Skip-counting by ${by}, the missing number is ${step} more: ${n}.`] as [number, string],
    [n + step, `${n + step} comes after the gap. The missing number is ${step} more than ${n - step}.`], [n + 1, `Count ${step} more from ${n - step}: ${n}, not ${n + 1}.`]]),
  [n - 1, `Count ${step} more from ${n - step}: ${n}, not ${n - 1}.`]],
  `${n}. ${cap(W(n - step))}, ${W(n)}, ${W(n + step)}: each number is ${step} more than the one before.`);
}
/** "Start at 46. Skip-count by tens 4 times. Which number do you say last?" */
function skipTimes(rnd: Rnd, level: Level, s: number, k: number): Question {
  const n = s + 10 * k, steps = said7(seqOf(s + 10, 10, k));
  return numQ(level, `Start at ${s}. Skip-count by tens ${k} times. Which number do you say last?`, n, shuffled(rnd, [[s + k, `${s + k} counts on by ones. Each step is ten more: ${steps}.`] as [number, string],
    [n - 10, `You stopped one ten too early. Say one ten for each step: ${steps}.`], [n + 10, `You went one ten too far. Say only ${k} tens: ${steps}.`]]).concat([[n + 1, `Skip-counting by tens, the ones stay ${s % 10}: ${steps}.`]]),
  `${n}. From ${s}, ten more ${k} times: ${steps}.`);
}
/** "Count the stars by fives. How many stars are there?" (groups of 2, 5 or 10). */
function skipPic(rnd: Rnd, level: Level, t: Thing, size: 2 | 5 | 10, k: number): Question {
  const n = size * k, x = NOUN[t], by = { 2: "twos", 5: "fives", 10: "tens" }[size], says = said7(seqOf(size, size, k));
  return numQ(level, `Count the ${x[1]} by ${by}. How many ${x[1]} are there?`, n, shuffled(rnd, [[k, `${k} is the number of groups. Each group has ${size}: count by ${by}.`] as [number, string],
    [n - size, `You left out a group. Count every group: ${says}.`], [n + size, `You counted a group two times. Count each group once: ${says}.`], [n + 1, `Count by ${by}, ${size} for each group: ${says}.`]]),
  `${n}. ${k} groups of ${size}: ${says}.`, { pic: { kind: "skip", t, size, n: k } });
}
/** "Which numbers count by fives?" */
function whichCount(rnd: Rnd, level: Level, s: number, step: 2 | 5 | 10): Question {
  const l = seqOf(s, step, 4), show = (a: number[]) => a.join(", "), by = { 2: "twos", 5: "fives", 10: "tens" }[step], other = step === 10 ? 5 : 10;
  return textQ(level, `Which numbers count by ${by}?`, show(l), shuffled(rnd, [[show(seqOf(s, 1, 4)), "These numbers count by ones."] as [string, string],
    [show(seqOf(s, other, 4)), `These numbers count by ${other === 5 ? "fives" : "tens"}.`], [show([l[0], l[1], l[3], l[3] + step]), `This skips ${l[2]}: each number must be ${step} more than the one before.`],
    [show([l[0], l[2], l[1], l[3]]), `${l[1]} and ${l[2]} are swapped: ${l[1]} comes first.`]]),
  `${show(l)}. Each number is ${step} more than the one before.`);
}

// ---- 7-2: counting by ones past 100, tens and ones to 120, one more and ten more ----
/** "Count up by one. Which number comes after 109?" */
function after1(rnd: Rnd, level: Level, s: number): Question {
  const n = s + 1;
  return numQ(level, `Count up by one. Which number comes after ${s}?`, n, [...(s % 10 === 9 ? [[s - 9, `After ${s} the tens go up: ${W(s)}, then ${W(n)}. ${s - 9} goes back.`] as [number, string]] : []),
    ...shuffled(rnd, [[s + 10, `${s + 10} is ten more. Count up by one: right after ${s} comes ${n}.`] as [number, string], [s - 1, `${s - 1} comes before ${s}, not after it.`], [s + 2, `You skipped ${n}: right after ${s} comes ${n}.`]]), [s - 2, `${s - 2} comes before ${s}, not after it.`]],
  `${n}. Counting up, ${W(n)} comes right after ${W(s)}.`);
}
/** "Which number comes between 99 and 101?" */
function between1(rnd: Rnd, level: Level, n: number): Question {
  return numQ(level, `Which number comes between ${n - 1} and ${n + 1}?`, n, shuffled(rnd, [[n + 10, `${n + 10} is ten more than ${n}: it comes after ${n + 1}.`] as [number, string],
    [n - 2, `${n - 2} comes before ${n - 1}.`], [n + 2, `${n + 2} comes after ${n + 1}.`], [n - 10, `${n - 10} is ten less: it comes before ${n - 1}.`]]),
  `${n}. ${cap(W(n - 1))}, ${W(n)}, ${W(n + 1)}.`);
}
/** "What number comes 3 after 98?" */
function kAfter(rnd: Rnd, level: Level, s: number, k: number): Question {
  const n = s + k, steps = said7(seqOf(s + 1, 1, k));
  return numQ(level, `Which number comes ${k} after ${s}? Count up by ones.`, n, shuffled(rnd, [[n - 1, `You counted ${s} as a step. Start after it: ${steps}.`] as [number, string],
    [n + 1, `You went one too far. Say ${k} numbers after ${s}: ${steps}.`], [s + 10 * k <= 120 ? s + 10 * k : s - k, s + 10 * k <= 120 ? `That counts up by tens. Count up by ones: ${steps}.` : `${s - k} comes before ${s}. Count up: ${steps}.`]]).concat([[n - 2, `You stopped too early. Say ${k} numbers after ${s}: ${steps}.`]]),
  `${n}. Count up ${k} from ${s}: ${steps}.`);
}
/** "Count forward: 98, 99, ___, ___, ___. Which numbers come next?" */
function nextThree(rnd: Rnd, level: Level, s: number): Question {
  const l = seqOf(s, 1, 2), n = seqOf(s + 2, 1, 3), show = (a: number[]) => a.join(", "), first = n[0];
  return textQ(level, `Count forward: ${l.join(", ")}, ___, ___, ___. Which numbers come next?`, show(n), shuffled(rnd, [
    [show(seqOf(first, 10, 3)), "Those count by tens. Count forward by ones: one more each time."] as [string, string],
    [show([n[1], n[0], n[2]]), `${n[0]} and ${n[1]} are swapped: ${n[0]} comes first.`], [show([n[0], n[2], n[2] + 1]), `You skipped ${n[1]}: right after ${n[0]} comes ${n[1]}.`],
    ...(n.some((x) => x % 10 === 0) ? [[show(n.map((x, i) => (i >= n.findIndex((y) => y % 10 === 0) ? x - 10 : x))), "After a 9 the tens go up, not back to the same ten."] as [string, string]] : [])]),
  `${show(n)}. Counting forward from ${l[1]}: ${said7(n)}.`);
}
/** "Count forward 6 from 97. Which number do you land on?" */
function forwardFrom(rnd: Rnd, level: Level, s: number, k: number): Question {
  const n = s + k, steps = said7(seqOf(s + 1, 1, k));
  return numQ(level, `Count forward ${k} from ${s}. Which number do you land on?`, n, shuffled(rnd, [[n - 1, `You counted ${s} as a step. Start after it: ${steps}.`] as [number, string],
    [n + 1, `You went one too far. Count only ${k}: ${steps}.`], [s - k, `${s - k} counts back. Count forward: ${steps}.`]]),
  `${n}. From ${s}, count forward ${k}: ${steps}.`);
}
/** "Which list counts forward by ones?" */
function listForward(rnd: Rnd, level: Level, s: number): Question {
  const l = seqOf(s, 1, 4), show = (a: number[]) => a.join(", "), t = l.findIndex((x) => x % 10 === 0);
  const back = l.map((x, i) => (t >= 0 && i >= t ? x - 10 : x));
  return textQ(level, "Which list counts forward by ones?", show(l), [...(t > 0 ? [[show(back), `After ${l[t - 1]} the tens go up: ${l[t]} comes next.`] as [string, string]] : []),
    ...shuffled(rnd, [[show([l[0], l[1], l[1] + 10, l[1] + 20]), "After two numbers this list counts by tens."] as [string, string], [show([l[0], l[2], l[3], l[3] + 1]), `This list skips ${l[1]}.`],
      [show([l[0], l[2], l[1], l[3]]), `${l[1]} and ${l[2]} are swapped: ${l[1]} comes first.`]])],
  `${show(l)}. Each number is one more than the one before.`);
}
/** "What number do the rods and cubes show?" (10 to 12 rods). */
function blocksShow(rnd: Rnd, level: Level, n: number): Question {
  const T = Math.floor(n / 10), O = n % 10, how = `${T} rods are ${10 * T}${O ? `, and ${O} ${O === 1 ? "cube" : "cubes"} more make ${n}` : ""}`;
  return numQ(level, "What number do the rods and cubes show?", n, [...shuffled(rnd, [[n - 10, `You left out a rod. ${cap(how)}.`] as [number, string], [n + 10, `You counted a rod two times. ${cap(how)}.`],
    [n - 1, `You left out a cube. ${cap(how)}.`], [n + 1, `You counted a cube two times. ${cap(how)}.`]]), [T + O, `Each rod is 10, not 1: ${how}.`]],
  `${n}. Count the rods by tens, then the cubes by ones: ${how}.`, { pic: { kind: "blocks", tens: T, ones: O } });
}
/** "Which blocks show 116?" (10 to 12 rods: Grade 1's numbers past 100, with a short reason for each set of blocks). */
function blocksPick(rnd: Rnd, level: Level, n: number): Question {
  const lab = (x: number) => `${Math.floor(x / 10)} rods and ${x % 10} ${x % 10 === 1 ? "cube" : "cubes"}`, why = (x: number) => `${Math.floor(x / 10)} rods are ${10 * Math.floor(x / 10)}, and ${x % 10} more make ${x}.`;
  const opts: Opt[] = [{ label: lab(n), pic: { kind: "blocks", tens: Math.floor(n / 10), ones: n % 10, slots: 12 }, ok: true, why: why(n) }];
  for (const x of [...shuffled(rnd, [n - 10, n + 10, n - 1, n + 1]), n - 2, n + 2]) {
    if (opts.length === 4) break;
    if (x < 100 || x > 120 || x === n || opts.some((o) => o.label === lab(x))) continue;
    opts.push({ label: lab(x), pic: { kind: "blocks", tens: Math.floor(x / 10), ones: x % 10, slots: 12 }, ok: false, why: `These blocks show ${x}: ${why(x)}` });
  }
  return pickOne(rnd, level, `Which blocks show ${n}?`, opts);
}
/** "How many tens and ones are in 116?" */
function tensOnesIn(rnd: Rnd, level: Level, n: number): Question {
  const T = Math.floor(n / 10), O = n % 10, lab = (a: number, b: number) => `${tens7(a)} and ${ones7(b)}`;
  return textQ(level, `How many tens and ones are in ${n}?`, lab(T, O), shuffled(rnd, [
    ...(O > 0 && O !== T ? [[lab(O, T), `That swaps them: ${lab(O, T)} is ${10 * O + T}.`]] as [string, string][] : []), [lab(1, O), `${lab(1, O)} is ${10 + O}, not ${n}.`],
    [lab(T + 1, O), `${lab(T + 1, O)} is ${n + 10}, not ${n}.`], [lab(T, O + 1), `${lab(T, O + 1)} is ${n + 1}, not ${n}.`], [lab(T - 1, O), `${lab(T - 1, O)} is ${n - 10}, not ${n}.`]]),
  `${lab(T, O)}. Count by tens to ${10 * T}: that is ${tens7(T)}; then ${O} more.`);
}
/** "What number has 10 tens and 8 ones?" */
function numberOfTens(rnd: Rnd, level: Level, T: number, O: number): Question {
  const n = 10 * T + O;
  return numQ(level, `What number has ${tens7(T)} and ${ones7(O)}?`, n, shuffled(rnd, [[Number(`${10 * T}${O}`), `${10 * T} and ${O} are not written side by side: ${tens7(T)} is ${10 * T}, and ${O} more is ${n}.`] as [number, string],
    [T + O, `${tens7(T)} is ${10 * T}, not ${T}.`], [n + 10, `That is ${tens7(T + 1)} and ${ones7(O)}.`], [n - 10, `That is ${tens7(T - 1)} and ${ones7(O)}.`]]),
  `${n}. ${tens7(T)} is ${10 * T}; ${O} more make ${n}.`, {}, 2000);
}
/** "What is ten more than 96?" (across 100; the wording of Grade 1, numbers Kindergarten never uses). */
function moreLess(rnd: Rnd, level: Level, n: number, step: 1 | 10, dir: "more" | "less"): Question {
  const m = dir === "more" ? n + step : n - step, other = step === 1 ? 10 : 1, name = step === 1 ? "one" : "ten";
  return numQ(level, `Which number is ${name} ${dir} than ${n}?`, m, shuffled(rnd, [[dir === "more" ? n + other : n - other, `That is ${other === 1 ? "one" : "ten"} ${dir}, not ${name} ${dir}.`] as [number, string],
    [dir === "more" ? n - step : n + step, `That is ${name} ${dir === "more" ? "less" : "more"}.`], [n, `${n} is the number itself.`]]).concat([[m + 1, `${m + 1} is not ${name} ${dir} than ${n}: it is one step too far.`], [m - 1, `${m - 1} is not ${name} ${dir} than ${n}.`]]),
  `${m}. ${step === 1 ? `Counting up, ${W(Math.max(n, m))} comes right after ${W(Math.min(n, m))}.` : `Ten ${dir}: the tens go ${dir === "more" ? "up" : "down"} by one and the ones stay the same.`}`);
}
/** "Ten more than ___ is 113." */
function tenMoreThan(rnd: Rnd, level: Level, n: number): Question {
  const s = n - 10;
  return numQ(level, `Ten more than ___ is ${n}.`, s, shuffled(rnd, [[n - 1, `${n - 1} is one less than ${n}. Find the number that is ten less.`] as [number, string],
    [n + 10, `${n + 10} is ten more than ${n}. Find the number that is ten less.`], [s + 1, `Ten more than ${s + 1} is ${n + 1}, not ${n}.`], [s - 1, `Ten more than ${s - 1} is ${n - 1}, not ${n}.`]]),
  `${s}. Ten more than ${s} is ${n}: the tens go up by one and the ones stay the same.`);
}
/** "Start at 98. Find ten more, then one more. Which number do you get?" */
function tenThenOne(rnd: Rnd, level: Level, s: number): Question {
  const n = s + 11;
  return numQ(level, `Start at ${s}. Find ten more, then one more. Which number do you get?`, n, shuffled(rnd, [[s + 10, `${s + 10} is only ten more. Then find one more.`] as [number, string],
    [s + 1, `${s + 1} is only one more. First find ten more.`], [s + 20, `That is ten more two times. Find ten more, then one more.`], [s + 2, "That is one more two times. Find ten more, then one more."]]),
  `${n}. Ten more than ${s} is ${s + 10}; one more is ${n}.`);
}

// ---- 7-3 and 7-4: the number chart to 120, a part of it ----
const part = (from: number, hide: number[], mark: number[], ask?: number): CountPic => ({ kind: "chart", hide, mark, to: 120, from, ...(ask ? { ask } : {}) });
/** "Start at the shaded number. Count on 4. Which number do you land on?" (a part of the chart: 81 to 120). */
function chartOn(rnd: Rnd, level: Level, s: number, k: number): Question {
  const n = s + k, steps = said7(seqOf(s + 1, 1, k));
  return numQ(level, `Start at the shaded number. Count on ${k}. Which number do you land on?`, n, shuffled(rnd, [[n - 1, `You counted the shaded box as a step. Start after it: ${steps}.`] as [number, string],
    [n + 1, `You went one box too far. Count on only ${k}: ${steps}.`], [n - 10, `${n - 10} is a row too high. At the end of a row, go on at the start of the next row.`], [s + 10 * k <= 120 ? s + 10 * k : n + 10, "Counting on by ones goes along the row, not down the column."]]),
  `${n}. From ${s}, count on ${k}: ${steps}.`, { pic: part(81, [], [s]) });
}
/** "Start at the shaded number. Count on by tens 2 times. Which number do you land on?" */
function chartOnTens(rnd: Rnd, level: Level, s: number, k: number): Question {
  const n = s + 10 * k, steps = said7(seqOf(s + 10, 10, k));
  return numQ(level, `Start at the shaded number. Count on by tens ${k} times. Which number do you land on?`, n, shuffled(rnd, [[s + k, `That counts on by ones. Each ten is one box down: ${steps}.`] as [number, string],
    [n - 10, `You stopped one row too early: ${steps}.`], [n + 1, `Counting on by tens goes straight down the column: the ones stay the same.`], [n - 1, "Counting on by tens goes straight down the column: the ones stay the same."]]),
  `${n}. Each ten is the box right below: ${steps}.`, { pic: part(81, [], [s]) });
}
/** "How many do you count on from the shaded number to the box with the question mark?" */
function chartSteps(rnd: Rnd, level: Level, s: number, e: number): Question {
  const k = e - s;
  return numQ(level, "How many do you count on from the shaded number to the box with the question mark?", k, shuffled(rnd, [[k + 1, `You counted the shaded box too. Count only the steps after ${s}.`] as [number, string],
    [k - 1, `You left out a step. Count every box after ${s}, up to the question mark.`], [k + 10, "That is a row too many. Count the boxes one by one."], [e, `${e} is the number in the box, not how many steps.`]]),
  `${k}. The box with the question mark is ${e}: from ${s}, count on ${k}: ${said7(seqOf(s + 1, 1, k))}.`, { pic: part(81, [], [s], e) });
}
/** "Use the numbers you can see. Which number goes in the box with the question mark?" (most numbers rubbed out; the
 * question box in the same row, the same column or across from a written number). */
function chartGap(rnd: Rnd, level: Level, from: number, r: number, ask: number): Question {
  const to = 120, keep = new Set([r]), hide = seqOf(from, 1, to - from + 1).filter((x) => !keep.has(x) && x !== ask);
  const dr = Math.floor((ask - from) / 10) - Math.floor((r - from) / 10), dc = ((ask - from) % 10) - ((r - from) % 10);
  const mid = r + 10 * dr, rows = (k: number) => `${k} ${k === 1 ? "row" : "rows"}`, boxes = (k: number) => `${k} ${k === 1 ? "box" : "boxes"}`;
  const how = [dr ? `${rows(Math.abs(dr))} ${dr > 0 ? "down" : "up"} from ${r} is ${10 * Math.abs(dr)} ${dr > 0 ? "more" : "less"}: ${mid}` : "",
    dc ? `${boxes(Math.abs(dc))} to the ${dc > 0 ? "right" : "left"}${dr ? "" : ` of ${r}`} ${dc > 0 ? "adds" : "takes away"} ${Math.abs(dc)}: ${ask}` : ""].filter(Boolean).join("; then ");
  return numQ(level, "Use the number you can see. Which number goes in the box with the question mark?", ask, [[r, `${r} is the number you can see. The box with the question mark is another box.`]].filter(() => rnd() < 0.3).concat(shuffled(rnd, [
    ...(dr ? [[ask - 10 * dr, "That stays in the same row. Each row down is ten more."] as [number, string]] : [[ask + 10, "That is a row too low. Each row down is ten more."] as [number, string]]),
    ...(dc ? [[ask - dc, "That stays in the same column. Each box to the right is one more."] as [number, string]] : [[ask + 1, "That is one box too far to the right."] as [number, string]]),
    [ask - 10, "That is the box right above it: ten less."], [ask + 1, "That is the box on its right: one more."], [ask - 1, "That is the box on its left: one less."]]).filter(([o]) => o !== r)).concat([[ask - 2, "That is two boxes to the left."], [ask - 11, "That is the box up and to the left."]]),
  `${ask}. ${cap(how)}.`, { pic: part(from, hide, [], ask) });
}
/** "Two boxes are empty. Which numbers go in them?" (in two rows of a part of the chart). */
function chartTwo(rnd: Rnd, level: Level, from: number, a: number, b: number): Question {
  const show = (x: number, y: number) => `${x}, ${y}`, right = show(a, b);
  return textQ(level, "Two boxes are empty. Which numbers go in them?", right, shuffled(rnd, [[show(a + 1, b + 1), `Look at the number before each box: ${a - 1} and ${b - 1}.`] as [string, string],
    [show(a - 10, b), `${a - 10} is in the row above. The first box comes right after ${a - 1}.`], [show(a, b + 10), `${b + 10} is in the row below. The second box comes right after ${b - 1}.`],
    [show(a, b - 1), `${b - 1} is on the chart already. The second box comes right after it.`]]),
  `${right}. ${cap(W(a))} comes right after ${W(a - 1)}, and ${W(b)} comes right after ${W(b - 1)}.`, { pic: part(from, [a, b], []) });
}

// ---- 7-4 and 7-5: sequences counting up by 1 or 10 ----
/** "What is the rule? 87, 97, 107, 117" */
function ruleOf(rnd: Rnd, level: Level, s: number, step: 1 | 10): Question {
  const l = seqOf(s, step, 4), r = (k: number) => `count up by ${k}`, other = step === 1 ? 10 : 1;
  return textQ(level, `What is the rule? ${l.join(", ")}`, r(step), shuffled(rnd, [[r(other), `Each number is ${step} more than the one before, not ${other} more.`] as [string, string],
    [r(5), `Each number is ${step} more than the one before, not 5 more.`], [r(2), `Each number is ${step} more than the one before, not 2 more.`]]),
  `${r(step)}. ${l[0]} and ${step} more is ${l[1]}; ${l[1]} and ${step} more is ${l[2]}.`);
}
/** "Count up by 10: ___, 63, 73, 83" (the first number missing: one step back). */
function firstMissing(rnd: Rnd, level: Level, s: number, step: 1 | 10): Question {
  const l = seqOf(s, step, 4), other = step === 1 ? 10 : 1;
  return numQ(level, `Count up by ${step}: ___, ${l.slice(1).join(", ")}`, s, shuffled(rnd, [[l[1] - other, `That is ${other} less than ${l[1]}. The rule is ${step}.`] as [number, string],
    [l[1] + step, `${l[1] + step} comes after ${l[1]}. The missing number comes before it.`], [s - step, `That is ${step} less than ${s}: two steps back from ${l[1]}.`], [l[1], `${l[1]} is already in the line.`]]),
  `${s}. Count back one step: ${step} less than ${l[1]} is ${s}.`);
}
/** "Count up by 1: 104, ___, 106, ___" (two blanks). */
function twoBlanks(rnd: Rnd, level: Level, s: number, step: 1 | 10): Question {
  const l = seqOf(s, step, 4), show = (x: number, y: number) => `${x}, ${y}`, right = show(l[1], l[3]), other = step === 1 ? 10 : 1;
  return textQ(level, `Count up by ${step}: ${l[0]}, ___, ${l[2]}, ___`, right, shuffled(rnd, [[show(l[0] + other, l[2] + other), `Those are ${other} more, not ${step} more.`] as [string, string],
    [show(l[1], l[2]), `${l[2]} is already in the line. The last blank comes after it.`], [show(l[1], l[3] + step), `The last blank is ${step} more than ${l[2]}: ${l[3]}.`], [show(l[1] - 1, l[3] - 1), `Count up ${step} from ${l[0]}: ${l[1]}.`]]),
  `${right}. ${cap(said7(l))}: ${step} more each time.`);
}
/** "The numbers count up by the same step. Which numbers are missing? 58, ___, 78, ___, 98" (2 or 3 blanks; the step is
 * found from the numbers). */
function stepBlanks(rnd: Rnd, level: Level, s: number, step: 1 | 10, len: number, gaps: number[]): Question {
  const l = seqOf(s, step, len), right = gaps.map((g) => l[g]).join(", "), other = step === 1 ? 10 : 1;
  const shifted = (d: number) => gaps.map((g) => l[g] + d).join(", "), f = l.findIndex((_, i) => !gaps.includes(i));
  return textQ(level, `The numbers count up by the same step. Which numbers are missing? ${l.map((x, i) => (gaps.includes(i) ? "___" : String(x))).join(", ")}`, right, shuffled(rnd, [
    [gaps.map((g) => l[f] + (g - f) * other).join(", "), `The step is ${step}, not ${other}: look at two numbers side by side.`] as [string, string],
    [shifted(1), `Each missing number is ${step} more than the one before it.`], [shifted(-1), `Each missing number is ${step} more than the one before it.`], [shifted(step === 1 ? 2 : 10), `Count up ${step} at a time from ${l[0]}.`]]),
  `${right}. The step is ${step}: ${said7(l)}.`);
}
/** "Which list counts up by 10?" */
function listBy(rnd: Rnd, level: Level, s: number, step: 1 | 10): Question {
  const l = seqOf(s, step, 4), show = (a: number[]) => a.join(", "), other = step === 1 ? 10 : 1;
  return textQ(level, `Which list counts up by ${step}?`, show(l), shuffled(rnd, [[show(seqOf(s, other, 4)), `This list counts up by ${other}.`] as [string, string],
    [show([l[0], l[1], l[2] + 1, l[3] + 1]), `After ${l[1]} this list jumps ${step + 1}.`], [show([l[0], l[2], l[3], l[3] + step]), `This list skips ${l[1]}.`]]),
  `${show(l)}. Each number is ${step} more than the one before.`);
}

// ---- 7-5: number lines (ticks to 120, open number lines with jumps of 10 and 1) ----
/** "The number line counts by ones. Which number goes in the box?" (9 ticks, only some written). */
function lineBox(rnd: Rnd, level: Level, from: number, box: number, every: number): Question {
  const to = from + 8, labels = seqOf(from, 1, 9).filter((x) => x !== box && (x - from) % every === 0), left = labels.filter((x) => x < box).pop()!;
  const how = `count on from ${left}: ${said7(seqOf(left + 1, 1, box - left))}`;
  return numQ(level, "The number line counts by ones. Which number goes in the box?", box, shuffled(rnd, [[box + 1, `${box + 1} is one tick too far: ${how}.`] as [number, string],
    [box - 1, `${box - 1} is one tick too early: ${how}.`], [box + 10, `Each tick is one more, not ten more: ${how}.`], [box + 2, `Each tick is one more: ${how}.`]]),
  `${box}. Each tick is one more than the tick on its left: ${how}.`, { pic: { kind: "line", from, to, labels, box } });
}
/** "Start at 47. Follow the jumps. Which number goes in the box?" (an open number line). */
function jumpsEnd(rnd: Rnd, level: Level, s: number, t: number, o: number): Question {
  const n = s + 10 * t + o, steps = [...many(t, 10), ...many(o, 1)] as (1 | 10)[];
  const how = `${said7(seqOf(s + 10, 10, t))}${o ? `, then ${said7(seqOf(s + 10 * t + 1, 1, o))}` : ""}`;
  return numQ(level, `Start at ${s}. Follow the jumps. Which number goes in the box?`, n, shuffled(rnd, [[s + 10 * t, `You left out the jumps of 1: ${how}.`] as [number, string],
    [s + t + o, `A long jump is 10, not 1: ${how}.`], [s + 10 * o + t, `That swaps the jumps: ${tens7(t)} and ${o} ones, ${how}.`], [n + 10, `One jump of 10 too many: ${how}.`], [n - 1, `You left out a jump of 1: ${how}.`]]).concat([[n - 10, `You left out a jump of 10: ${how}.`], [n + 1, `One jump of 1 too many: ${how}.`]]),
  `${n}. From ${s}: ${how}.`, { pic: { kind: "jumps", start: s, steps } });
}
/** "Which jumps go from 46 to 73 on an open number line?" */
function whichJumps(rnd: Rnd, level: Level, s: number, e: number): Question {
  const d = e - s, T = Math.floor(d / 10), O = d % 10, lab = (a: number, b: number) => `${a} ${a === 1 ? "jump" : "jumps"} of 10 and ${b} ${b === 1 ? "jump" : "jumps"} of 1`;
  return textQ(level, `Which jumps go from ${s} to ${e} on an open number line?`, lab(T, O), shuffled(rnd, [
    ...(O !== T && O > 0 ? [[lab(O, T), `That swaps the jumps: it lands on ${s + 10 * O + T}.`]] as [string, string][] : []), [lab(T + 1, O), `That lands on ${e + 10}, ten past ${e}.`],
    [lab(T, O + 1), `That lands on ${e + 1}, one past ${e}.`], [lab(T - 1, O), `That lands on ${e - 10}, ten before ${e}.`]]),
  `${lab(T, O)}. From ${s}, ${tens7(T)} lands on ${s + 10 * T}, and ${O} more on ${e}.`);
}

// ---- 7-6: counting things to 120, writing numbers from their names ----
/** "Some rows are full and some are not. How many stars are there?" (rows that are not full anywhere). */
function rowsCount(rnd: Rnd, level: Level, t: Thing, counts: number[]): Question {
  const n = counts.reduce((a, k) => a + k, 0), full = counts.filter((k) => k === 10).length, rest = counts.filter((k) => k < 10), x = NOUN[t];
  const how = `${full} full ${full === 1 ? "row is" : "rows are"} ${10 * full}; ${rest.length === 1 ? `the other row has ${rest[0]}` : `the other rows have ${rest.join(" and ")}`}`;
  return numQ(level, `Some rows are full and some are not. How many ${x[1]} are there?`, n, shuffled(rnd, [[n + 10 - rest[0], `The row of ${rest[0]} is not a full ten. ${cap(how)}.`] as [number, string],
    [n - rest[rest.length - 1], `You left out the row of ${rest[rest.length - 1]}. ${cap(how)}.`], [n - 10, `You left out a full row. ${cap(how)}.`], [n + 1, `Count each one once. ${cap(how)}.`], [n - 1, `You left out one. ${cap(how)}.`]]),
  `${n}. ${cap(how)}: ${n} in all.`, { pic: { kind: "tenRows", t, n, counts } });
}
/** "Ana has 10 bags of 10 coins and 7 more coins. How many coins does Ana have?" */
function bagsAndMore(rnd: Rnd, level: Level, T: number, O: number): Question {
  const N = pick(rnd, NAMES), x = pick(rnd, [NOUN.coin, NOUN.star, NOUN.heart]), n = 10 * T + O;
  return numQ(level, `${N} has ${T} bags of 10 ${x[1]} and ${O} more ${x[1]}. How many ${x[1]} does ${N} have?`, n, shuffled(rnd, [[T + O, `Each bag is 10, not 1: ${T} bags are ${10 * T}.`] as [number, string],
    [Number(`${10 * T}${O}`), `${10 * T} and ${O} are not written side by side: ${10 * T} and ${O} more make ${n}.`], [n + 10, `That counts one bag too many: ${T} bags are ${10 * T}.`], [n - 10, `That leaves out a bag: ${T} bags are ${10 * T}.`]]),
  `${n}. ${T} bags of ten: ${10 * T}. ${O} more: ${n}.`, {}, 99999);
}

// ---- 7-7: skip-counting by twos, fives and tens: what the numbers have in common ----
/** "Lea skip-counts by fives, starting at 5. Which of these numbers will she say?" */
function willSay(rnd: Rnd, level: Level, step: 2 | 5 | 10, s: number, n: number): Question {
  const N = pick(rnd, NAMES), by = { 2: "twos", 5: "fives", 10: "tens" }[step], says = (x: number) => x >= s && (x - s) % step === 0;
  const why = step === 10 ? `counting by tens from ${s}, every number ends in ${s % 10}` : step === 5 ? `counting by fives from 5, every number ends in 5 or 0` : `counting by twos from 2, every number ends in 0, 2, 4, 6 or 8`;
  const wrong: [number, string][] = [];
  for (const d of shuffled(rnd, [-3, -2, -1, 1, 2, 3, 4, -4, 6, -6, 7, -7])) { const o = n + d; if (wrong.length < 3 && o > 0 && o <= 120 && !says(o) && !wrong.some(([x]) => x === o)) wrong.push([o, `${N} never says ${o}: ${why}.`]); }
  return numQ(level, `${N} skip-counts by ${by}, starting at ${s}: ${seqOf(s, step, 3).join(", ")}, … Which of these numbers will ${N} say?`, n, wrong, `${n}. ${cap(why)}, and ${n} does.`);
}

/** A place on the part of the chart from 71 to 120 (row 0 to 4, column 0 to 9). */
const at71 = (row: number, col: number) => 71 + 10 * row + col;
/** A written number and the question box: in the same row, the same column, or across (rows and columns apart). */
function gapPlace(rnd: Rnd, how: "row" | "column" | "across" | "across2"): [number, number] {
  for (;;) {
    const r = [int(rnd, 0, 4), int(rnd, 0, 9)], dr = how === "row" ? 0 : how === "across2" ? pick(rnd, [-2, 2]) : pick(rnd, [-1, 1]), dc = how === "column" ? 0 : pick(rnd, [-3, -2, -1, 1, 2, 3]);
    const a = [r[0] + (how === "column" ? pick(rnd, [-2, -1, 1, 2]) : dr), r[1] + dc];
    if (a[0] < 0 || a[0] > 4 || a[1] < 0 || a[1] > 9) continue;
    const x = at71(r[0], r[1]), y = at71(a[0], a[1]);
    if (how === "across2" && (x - 100) * (y - 100) >= 0) continue; // across 100
    return [x, y];
  }
}
const T7 = {
  groups: (rnd: Rnd): Question[] => [tensAndAll(rnd, "easy", int(rnd, 4, 7), pick(rnd, ["star", "heart", "coin"] as Thing[])), bagsOfTen(rnd, "easy", int(rnd, 5, 8)),
    tensAndAll(rnd, "medium", int(rnd, 8, 10), "cube"), tensMake(rnd, "medium", int(rnd, 6, 9)), bagsOfTen(rnd, "hard", int(rnd, 10, 12)), tensMake(rnd, "hard", int(rnd, 10, 12))],
  tens: (rnd: Rnd): Question[] => { const h = notTen(rnd, 52, 79);
    return [skipNext(rnd, "easy", notTen(rnd, 11, 29), 10, 3), skipMissing(rnd, "easy", notTen(rnd, 12, 39), 10, 4, int(rnd, 1, 2)), skipTimes(rnd, "medium", notTen(rnd, 21, 49), 3),
      skipNext(rnd, "medium", notTen(rnd, 41, 69), 10, 4), skipNext(rnd, "hard", notTen(rnd, 71, 79), 10, 3), skipTimes(rnd, "hard", h, int(rnd, 4, Math.min(5, Math.floor((119 - h) / 10))))]; },
  fives: (rnd: Rnd): Question[] => [skipNext(rnd, "easy", 5 * int(rnd, 1, 3), 5, 3), skipPic(rnd, "easy", pick(rnd, ["star", "coin"] as Thing[]), 5, int(rnd, 3, 5)), whichCount(rnd, "medium", 5 * int(rnd, 4, 10), 5),
    skipPic(rnd, "medium", pick(rnd, ["heart", "mooncake"] as Thing[]), 5, int(rnd, 6, 9)), skipNext(rnd, "hard", 5 * int(rnd, 16, 19), 5, 3), skipMissing(rnd, "hard", 5 * int(rnd, 17, 20), 5, 4, int(rnd, 1, 2))],
  next: (rnd: Rnd): Question[] => { const h = int(rnd, 106, 116);
    return [after1(rnd, "easy", 10 * int(rnd, 4, 8) + 9), between1(rnd, "easy", 10 * int(rnd, 6, 9)), after1(rnd, "medium", int(rnd, 60, 98)), after1(rnd, "medium", rnd() < 0.5 ? pick(rnd, [99, 109, 119]) : int(rnd, 100, 118)),
      kAfter(rnd, "hard", int(rnd, 96, 99), int(rnd, 2, 4)), kAfter(rnd, "hard", h, int(rnd, 3, Math.min(5, 120 - h)))]; },
  forward: (rnd: Rnd): Question[] => [nextThree(rnd, "easy", 10 * int(rnd, 6, 8) + int(rnd, 6, 8)), forwardFrom(rnd, "easy", int(rnd, 70, 90), int(rnd, 4, 6)), listForward(rnd, "medium", int(rnd, 97, 99)),
    nextThree(rnd, "medium", int(rnd, 96, 98)), forwardFrom(rnd, "hard", int(rnd, 96, 108), int(rnd, 5, 9)), listForward(rnd, "hard", int(rnd, 107, 109))],
  placeValue: (rnd: Rnd): Question[] => [blocksShow(rnd, "easy", 100 + int(rnd, 1, 9)), numberOfTens(rnd, "easy", 10, int(rnd, 1, 9)), tensOnesIn(rnd, "medium", 110 + int(rnd, 1, 9)),
    blocksPick(rnd, "medium", notTen(rnd, 101, 119)), blocksShow(rnd, "hard", int(rnd, 110, 120)), numberOfTens(rnd, "hard", 11, int(rnd, 1, 9))],
  oneTen: (rnd: Rnd): Question[] => [moreLess(rnd, "easy", rnd() < 0.5 ? pick(rnd, [99, 109]) : int(rnd, 100, 118), 1, "more"), moreLess(rnd, "easy", int(rnd, 91, 99), 10, "more"),
    moreLess(rnd, "medium", rnd() < 0.5 ? pick(rnd, [100, 110, 120]) : int(rnd, 101, 119), 1, "less"), moreLess(rnd, "medium", int(rnd, 101, 120), 10, "less"),
    tenMoreThan(rnd, "hard", int(rnd, 101, 120)), tenThenOne(rnd, "hard", int(rnd, 89, 109))],
  chartCount: (rnd: Rnd): Question[] => { const a = int(rnd, 85, 95), b = int(rnd, 96, 104), c = int(rnd, 97, 109);
    return [chartOn(rnd, "easy", int(rnd, 81, 85), int(rnd, 3, 4)), chartOnTens(rnd, "easy", int(rnd, 81, 95), 2), chartOn(rnd, "medium", 10 * int(rnd, 8, 9) + int(rnd, 7, 9), int(rnd, 3, 5)),
      chartSteps(rnd, "medium", a, a + int(rnd, 4, 8)), chartOn(rnd, "hard", c, int(rnd, 4, 7)), chartSteps(rnd, "hard", b, b + int(rnd, 8, Math.min(14, 120 - b)))]; },
  chartPart: (rnd: Rnd): Question[] => { const g = (how: Parameters<typeof gapPlace>[1]) => gapPlace(rnd, how), [r1, a1] = g("row"), [r2, a2] = g("column"), [r3, a3] = g("across"), [r4, a4] = g("across2");
    return [chartTwo(rnd, "easy", 71, int(rnd, 72, 79) + 10 * int(rnd, 0, 1), int(rnd, 92, 99)), chartGap(rnd, "easy", 71, r1, a1), chartGap(rnd, "medium", 71, r2, a2),
      chartTwo(rnd, "medium", 71, int(rnd, 92, 99), int(rnd, 102, 119)), chartGap(rnd, "hard", 71, r3, a3), chartGap(rnd, "hard", 71, r4, a4)]; },
  seq: (rnd: Rnd): Question[] => [ruleOf(rnd, "easy", int(rnd, 21, 60), 10), firstMissing(rnd, "easy", int(rnd, 41, 70), 1), twoBlanks(rnd, "medium", int(rnd, 97, 99), 1),
    ruleOf(rnd, "medium", int(rnd, 97, 108), 1), twoBlanks(rnd, "hard", notTen(rnd, 31, 79), 10), firstMissing(rnd, "hard", notTen(rnd, 81, 89), 10)],
  moreSeq: (rnd: Rnd): Question[] => { const two = () => pick(rnd, [[2, 4], [0, 3], [2, 3], [1, 4]]), three = () => pick(rnd, [[2, 3, 5], [2, 4, 5], [0, 3, 5], [1, 2, 5]]);
    return [stepBlanks(rnd, "easy", int(rnd, 40, 74), 1, 5, two()), listBy(rnd, "easy", notTen(rnd, 31, 69), 10), stepBlanks(rnd, "medium", notTen(rnd, 21, 59), 10, 5, two()),
      listBy(rnd, "medium", int(rnd, 97, 108), 1), stepBlanks(rnd, "hard", notTen(rnd, 51, 69), 10, 6, three()), stepBlanks(rnd, "hard", int(rnd, 98, 114), 1, 6, three())]; },
  lines: (rnd: Rnd): Question[] => { const f = int(rnd, 40, 80), g = int(rnd, 93, 99), s = int(rnd, 21, 60), h = int(rnd, 70, 95), t = h > 85 ? 2 : int(rnd, 2, 3);
    return [jumpsEnd(rnd, "easy", int(rnd, 20, 60), int(rnd, 1, 2), int(rnd, 1, 3)), lineBox(rnd, "easy", f, f + pick(rnd, [1, 2, 3, 5, 6, 7]), 4), jumpsEnd(rnd, "medium", int(rnd, 30, 60), int(rnd, 2, 3), int(rnd, 2, 4)),
      lineBox(rnd, "medium", g, g + int(rnd, 1, 7), 8), whichJumps(rnd, "hard", s, s + 10 * int(rnd, 2, 4) + int(rnd, 1, 9)), jumpsEnd(rnd, "hard", h, t, int(rnd, 1, Math.min(4, 119 - h - 10 * t)))]; },
  count100: (rnd: Rnd): Question[] => {
    const t = shuffled(rnd, ["star", "heart", "coin", "mooncake"] as Thing[]), full = (k: number) => many(k, 10) as number[];
    const at = (l: number[], x: number, i: number) => [...l.slice(0, i), x, ...l.slice(i)];
    const mid = full(int(rnd, 4, 5)), two = full(int(rnd, 5, 6)), two2 = full(int(rnd, 7, 8));
    let p = at(two, int(rnd, 2, 9), int(rnd, 0, two.length)); p = at(p, int(rnd, 2, 9), int(rnd, 0, p.length));
    let q = at(two2, int(rnd, 5, 9), int(rnd, 0, two2.length)); q = at(q, int(rnd, 5, 9), int(rnd, 0, q.length));
    return [writeNum(rnd, "easy", notTen(rnd, 21, 59)), rowsCount(rnd, "easy", t[0], [...full(int(rnd, 3, 4)), int(rnd, 3, 9)]), rowsCount(rnd, "medium", t[1], at(mid, int(rnd, 3, 9), int(rnd, 0, mid.length - 1))),
      writeNum(rnd, "medium", notTen(rnd, 61, 99)), rowsCount(rnd, "hard", t[2], p), rowsCount(rnd, "hard", t[3], q)];
  },
  count120: (rnd: Rnd): Question[] => [writeNum(rnd, "easy", int(rnd, 101, 109)), bagsAndMore(rnd, "easy", 10, int(rnd, 1, 9)), blocksShow(rnd, "medium", int(rnd, 101, 109)),
    writeNum(rnd, "medium", int(rnd, 111, 119)), bagsAndMore(rnd, "hard", 11, int(rnd, 1, 9)), blocksShow(rnd, "hard", int(rnd, 111, 120))],
  skip: (rnd: Rnd): Question[] => { const s = int(rnd, 1, 9);
    return [skipPic(rnd, "easy", pick(rnd, ["heart", "star"] as Thing[]), 2, int(rnd, 4, 7)), skipNext(rnd, "easy", 2 * int(rnd, 10, 30), 2, 3), skipPic(rnd, "medium", pick(rnd, ["coin", "mooncake"] as Thing[]), 5, int(rnd, 5, 9)),
      willSay(rnd, "medium", 5, 5, 5 * int(rnd, 8, 20)), willSay(rnd, "hard", 10, s, s + 10 * int(rnd, 5, 11)), willSay(rnd, "hard", 2, 2, 2 * int(rnd, 30, 59))]; },
};
const TENS7: IntroPart = { heading: "Groups of ten", text: "Ten ones make a ten. Count groups of ten by tens: ten, twenty, thirty … one hundred, one hundred ten, one hundred twenty. How many groups there are is how many tens." };
const SKIP7: IntroPart = { heading: "Skip-counting", text: "Skip-counting by tens can start at any number: the tens go up by one each time and the ones stay the same. Counting by fives, each number is 5 more; counting by twos, 2 more." };
const PAST100: IntroPart = { heading: "Past 100", text: "After 99 comes 100, then 101, 102 … 109, then 110. One hundred one is written 101: a 1 for the hundred, a 0 for no tens, then the ones. After each 9, the tens go up by one." };
const TO120: IntroPart = { heading: "Tens and ones to 120", text: "10 tens are 100, 11 tens are 110 and 12 tens are 120. Rods and cubes: count the rods by tens, then the cubes by ones. One more changes the ones; ten more changes the tens." };
const CHART7: IntroPart = { heading: "A part of the number chart", text: "Each row counts on by one; at the end of a row, go on at the start of the next row. One box down is ten more and one box up is ten less, so any number you can see helps you find a rubbed-out one." };
const SEQ7: IntroPart = { heading: "Sequences", text: "Find the step: look at two numbers side by side. Counting up by 1, each number is one more; by 10, ten more, and the ones stay the same. A missing number is one step more than the number before it." };
const OPEN7: IntroPart = { heading: "Open number lines", text: "An open number line shows only the numbers you need. A long jump is 10 more and a short jump is 1 more. Make the long jumps first, then the short ones." };
const LINE7: IntroPart = { heading: "Number lines", text: "Each tick is one more than the tick on its left. Count on from the nearest number you can see." };
const ROWS7: IntroPart = { heading: "Rows that are not full", text: "Count the full rows by tens. Then count on the things in the other rows one by one: a row that is not full is not a ten." };
const WRITE7: IntroPart = { heading: "Writing numbers", text: "Write the tens, then the ones: forty is 4 tens, written 40; forty and 6 more is written with a 4 and a 6, never 406. One hundred twenty is written 120." };
const PATTERN7: IntroPart = { heading: "Looking for a pattern", text: "Counting by tens from 3, every number ends in 3. Counting by fives from 5, every number ends in 5 or 0. Counting by twos from 2, every number ends in 0, 2, 4, 6 or 8." };
const exTens7 = ex("Three bags of 10 marbles: ten, twenty, **thirty** marbles.");
const exPast = ex("After 39 comes **40**: after a 9, the tens go up by one.");
const I7 = {
  groups: [TENS7, exTens7],
  tens: [SKIP7, ex("From 3, ten more is **13**: the ones stay 3.")],
  fives: [SKIP7, ex("Five fingers on each hand: 2 hands are 5, **10** fingers.")],
  next: [PAST100, exPast],
  forward: [PAST100, ex("Counting forward from 118: 119, **120**.")],
  placeValue: [TO120, ex("4 rods and 6 cubes show **46**: forty, then 6 more.")],
  oneTen: [TO120, PAST100, ex("One more than 119 is **120**; ten more than 80 is **90**.")],
  chartCount: [CHART7, ex("From 98, count on 3: 99, 100, **101**.")],
  chartPart: [CHART7, ex("On a part of the chart, 120 ends the last row; the box right above it is **110**.")],
  seq: [SEQ7, ex("2, 12, 22, 32: each number is ten more, so the rule is **count up by 10**.")],
  moreSeq: [SEQ7, ex("1, 2, ___, 4: the step is 1, so the missing number is **3**.")],
  lines: [OPEN7, LINE7, ex("From 8, one long jump and two short jumps land on **20**.")],
  count100: [ROWS7, WRITE7, ex("Two full rows and a row of 4: ten, twenty, then twenty-one … **twenty-four**.")],
  count120: [TO120, WRITE7, exTens7],
  skip: [SKIP7, PATTERN7, ex("Socks come in pairs: 3 pairs are 2, 4, **6** socks.")],
};

/** The chapters of Topic 7, in course order. */
export const CHAPTERS: GkChapter[] = [
  C("7.1.1", I7.groups, T7.groups),
  C("7.1.2", I7.tens, T7.tens),
  C("7.1.3", I7.fives, T7.fives),
  C("7.2.1", I7.next, T7.next),
  C("7.2.2", I7.forward, T7.forward),
  C("7.2.3", I7.placeValue, T7.placeValue),
  C("7.2.4", I7.oneTen, T7.oneTen),
  C("7.3.1", I7.chartCount, T7.chartCount),
  C("7.4.1", I7.chartPart, T7.chartPart),
  C("7.4.2", I7.seq, T7.seq),
  C("7.5.1", I7.moreSeq, T7.moreSeq),
  C("7.5.2", I7.lines, T7.lines),
  C("7.6.1", I7.count100, T7.count100),
  C("7.6.2", I7.count120, T7.count120),
  C("7.7.1", I7.skip, T7.skip),
];
