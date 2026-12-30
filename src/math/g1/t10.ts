// Math mode M9, Grade 1 Topic 10 (split from src/math/g1.ts, audit T2: one file per Topic).
// ==== Topic 10: Use Models and Strategies to Add Tens (owner, 3 Dec 2026). Kindergarten adds within 10; Grade 1 Topics
// 2 to 5 add within 20, Topic 8 adds rods to blocks and Topic 9 finds 10 more or less. Topic 10 adds within 100 (Common
// Core 1.NBT.C.4 and 1.NBT.C.5; the owner's list goes on to two two-digit numbers): tens and tens, 10 more in the head,
// moves on the hundred chart, open number lines, blocks with a plus sign (10 cubes make a new rod), breaking a number
// apart to make a ten, place value, missing numbers and digits, "what did Tao forget?", stories and their sentences ====
import { offWays } from "../distinct";
import type { CountPic } from "../../render/art-count";
import { cap, ex, type GkChapter, int, make, MINUS, NAMES, type Opt, pick, pickOne, type Rnd, shuffled } from "../gk";
import type { IntroPart, Level, Question } from "../course";
import { bl8, boxes9, C, how10, hund9, notTen, noun, numQ, od, ones7, pk, rods8, rows9, said7, seqOf, sumQ10, swap9, td, tens7, tensOnes8, textQ, twoDigit10 } from "./shared";

const plus10 = (a: number, b: number): CountPic => ({ kind: "blocks2", a: [td(a), od(a)], b: [td(b), od(b)], op: "+" });
/** "43 + ___ = 68": what is added (each mistake checked by adding it). */
export function addendQ10(rnd: Rnd, level: Level, question: string, a: number, s: number, extra: Partial<Question> = {}, more: number[] = []): Question {
  const k = s - a, no = (w: number): [number, string] => [w, `${a} + ${w} = ${a + w}, not ${s}.${w === s ? ` ${s} is the total; the blank is what you add to ${a}.` : ""}`];
  const slip = od(s) < od(a) ? [10 * (td(s) - td(a)) + od(a) - od(s)] : [];
  return numQ(level, question, k, [...more, ...slip, ...shuffled(rnd, [k + 10, k - 10, k + 1, k - 1]), s, k + 2].map(no), `${k}. ${a} + ${k} = ${s}: ${how10(a, k)}.`, extra, 100);
}
/** "___ + 25 = 68": the start (each mistake checked by adding). */
function startQ10(rnd: Rnd, level: Level, question: string, b: number, s: number, extra: Partial<Question> = {}, more: number[] = []): Question {
  const k = s - b, no = (w: number): [number, string] => [w, `${w} + ${b} = ${w + b}, not ${s}.${w === s ? ` ${s} is the total; the blank is the number you start with.` : ""}`];
  const slip = od(s) < od(b) ? [10 * (td(s) - td(b)) + od(b) - od(s)] : [];
  return numQ(level, question, k, [...more, ...slip, ...shuffled(rnd, [k + 10, k - 10, k + 1, k - 1]), s, s + b, k + 2].map(no), `${k}. ${k} + ${b} = ${s}: ${how10(k, b)}.`, extra, 100);
}
/** "Which digit is missing? 4___ + 28 = 75" (the ones digit of the first number). */
function digitQ10(rnd: Rnd, level: Level, a: number, b: number): Question {
  const d = od(a), s = a + b, no = (w: number): [number, string] => [w, `${td(a)}${w} + ${b} = ${10 * td(a) + w + b}, not ${s}.`];
  return numQ(level, `Which digit is missing? ${td(a)}___ + ${b} = ${s}`, d, [...shuffled(rnd, [d + 1, d - 1, od(s), od(b)]), d + 2, d - 2, d + 3, d - 3].map(no), `${d}. ${a} + ${b} = ${s}: ${how10(a, b)}.`, {}, 9);
}
/** "Which addition has a sum of 68?" (the other additions are near: one ten or one more or less, digits swapped). */
function pickSum10(rnd: Rnd, level: Level, x: number, y: number): Question {
  const T = x + y, lab = (p: number, q: number) => `${p} + ${q}`, cands: string[][] = [];
  for (const [p, q] of shuffled(rnd, [[x, y + 1], [x, y - 1], [x + 1, y], [x - 1, y], [x + 10, y], [x - 10, y], [x, y + 10], [x, y - 10], [swap9(x), y], [x, swap9(y)]] as [number, number][]))
    if (p >= 1 && q >= 1 && p + q !== T && p + q <= 100 && !(q < 10 && y >= 10) && !(p < 10 && x >= 10)) cands.push([lab(p, q), `${p} + ${q} = ${p + q}, not ${T}.`]);
  return textQ(level, `Which addition has a sum of ${T}?`, lab(x, y), cands, `${lab(x, y)}. ${cap(how10(x, y))}.`);
}
/** "How many tens and ones make 38 + 45?" (answers like "8 tens and 3 ones"). */
function tensOnesQ10(rnd: Rnd, level: Level, question: string, a: number, b: number, extra: Partial<Question> = {}): Question {
  const s = a + b, t = td(s), o = od(s), h = how10(a, b), lab = (p: number, q: number) => tensOnes8(p, q), cands: string[][] = [];
  if (od(a) + od(b) >= 10) cands.push([lab(t - 1, o), `That is ${s - 10}: the ones make a new ten. ${cap(h)}.`]);
  for (const [p, q] of shuffled(rnd, [[t + 1, o], [t, o + 1], [t, o - 1], ...(o ? [[o, t]] : []), [t - 1, o]] as [number, number][]))
    if (p >= 1 && q >= 0 && q <= 9 && 10 * p + q !== s) cands.push([lab(p, q), `That is ${10 * p + q}, not ${s}. ${cap(h)}.`]);
  return textQ(level, question, lab(t, o), cands, `${lab(t, o)}. ${cap(h)}.`, extra);
}
/** "Tao says 38 + 45 = 73. What did Tao forget?" (the new ten). */
function forgot10(rnd: Rnd, level: Level, a: number, b: number): Question {
  const N = pick(rnd, NAMES), s = a + b, said = s - 10, h = cap(how10(a, b));
  return textQ(level, `${N} says ${a} + ${b} = ${said}. What did ${N} forget?`, "The new ten from the ones", shuffled(rnd, [
    ["Nothing: the sum is right", `${a} + ${b} = ${s}, not ${said}. ${h}.`],
    [`The ones of ${b}`, `${N}'s sum ends in ${od(said)}, and so does ${s}: the ones were added. The new ten is missing.`],
    [`The tens of ${a}`, `${said} has ${tens7(td(said))}: ${N} counted the tens of ${a}${td(b) ? ` and of ${b}` : ""}. The new ten is missing.`]]),
  `The new ten from the ones. ${h}.`);
}
/** "Which sum is the greatest?" (four additions with different sums). */
function greatestSum10(_rnd: Rnd, level: Level, pairs: [number, number][]): Question {
  const sum = ([p, q]: [number, number]) => p + q, best = pairs.reduce((m, x) => (sum(x) > sum(m) ? x : m)), lab = ([p, q]: [number, number]) => `${p} + ${q}`;
  return make(level, "Which sum is the greatest?", lab(best), pairs.filter((x) => x !== best).map((x) => [lab(x), `${lab(x)} = ${sum(x)}, and ${lab(best)} = ${sum(best)}: ${sum(x)} is less.`]),
    `${lab(best)}. ${lab(best)} = ${sum(best)}, the greatest of the four sums.`, { shuffle: true });
}
/** Four additions with different sums: with or without a new ten, sums from lo to hi. */
function fourSums10(rnd: Rnd, lo: number, hi: number, newTen: boolean): [number, number][] {
  for (;;) {
    const l = Array.from({ length: 4 }, () => twoDigit10(rnd, lo, hi, newTen));
    if (new Set(l.map(([p, q]) => p + q)).size === 4) return l;
  }
}
/** A two-digit number (ones 1 to 9) from lo to hi and a one-digit number from 2 to 9, with or without a new ten. */
function oneDigit10(rnd: Rnd, lo: number, hi: number, newTen: boolean): [number, number] {
  for (;;) { const a = notTen(rnd, lo, hi), b = int(rnd, 2, 9); if ((od(a) + b >= 10) === newTen && a + b <= 99) return [a, b]; }
}
/** A two-digit number (not a ten) and a ten from 10 to 60, with a sum from lo to hi. */
function withTen10(rnd: Rnd, lo: number, hi: number): [number, number] {
  for (;;) { const a = notTen(rnd, 11, 89), b = 10 * int(rnd, 1, 6); if (a + b >= lo && a + b <= hi) return [a, b]; }
}

// ---- 10-1 and 10-2: tens, and 10 more ----
/** "3 tens + 4 tens = ___ tens" */
function tensTens10(rnd: Rnd, level: Level, p: number, q: number): Question {
  const k = p + q, no = (w: number): [number, string] => [w, `${tens7(p)} and ${tens7(q)} make ${tens7(k)}, not ${w}.`];
  return numQ(level, `${tens7(p)} + ${tens7(q)} = ___ tens`, k, [[10 * k, `The blank counts tens: ${10 * k} is ${tens7(k)}.`] as [number, string], ...shuffled(rnd, [k + 1, k - 1, p * q, k + 2].map(no))],
    `${k}. ${tens7(p)} and ${tens7(q)} make ${tens7(k)}, which is ${10 * k}.`);
}
/** "Which is the same as 60 + 30?" */
function sameAs10(rnd: Rnd, level: Level, p: number, q: number): Question {
  const k = p + q;
  return textQ(level, `Which is the same as ${10 * p} + ${10 * q}?`, tens7(k), shuffled(rnd, [[ones7(k), `${ones7(k)} is ${k}, not ${10 * k}.`],
    [tensOnes8(p, q), `That is ${10 * p + q}: ${10 * q} is ${tens7(q)}, not ${ones7(q)}.`], [tens7(k + 1), `${tens7(k + 1)} is ${10 * k + 10}: ${tens7(p)} and ${tens7(q)} make ${tens7(k)}.`],
    [tens7(k - 1), `${tens7(k - 1)} is ${10 * k - 10}: ${tens7(p)} and ${tens7(q)} make ${tens7(k)}.`]]), `${tens7(k)}. ${tens7(p)} and ${tens7(q)} make ${tens7(k)}: ${10 * k}.`);
}
/** "Which sum is 70?" */
function isSum10(rnd: Rnd, level: Level, k: number): Question {
  const T = 10 * k, ways = shuffled(rnd, Array.from({ length: k - 1 }, (_, i) => `${10 * i + 10} + ${T - 10 * i - 10}`));
  return textQ(level, `Which sum is ${T}?`, ways[0], offWays(rnd, ways, (w, v) => `${w} = ${v}, not ${T}.`, 100), `${ways[0]}. ${ways[0]} = ${T}.`);
}
/** "The blocks show a number. Which number is 10 more?" */
function blocksTen10(rnd: Rnd, level: Level, n: number): Question {
  return numQ(level, "The blocks show a number. Which number is 10 more?", n + 10, shuffled(rnd, [[n + 1, "That is 1 more: one more cube. 10 more is one more rod."] as [number, string],
    [n, `${n} is the number the blocks show. 10 more is one more rod.`], [n + 20, "That is 20 more: two more rods. 10 more is one more rod."], [n - 10, "That is 10 less: one rod fewer."], [n + 11, "That is one rod and one cube more: 10 more keeps the cubes."]]),
  `${n + 10}. The blocks show ${n}; one more rod is 10 more: ${n + 10}.`, { pic: bl8(td(n), od(n)) });
}
/** "In your head: what is 10 more than 52?" */
function headTen10(rnd: Rnd, level: Level, n: number): Question {
  return numQ(level, `In your head: what is 10 more than ${n}?`, n + 10, shuffled(rnd, [[n + 1, `That is 1 more. 10 more: the tens digit goes up by one and the ones stay ${od(n)}.`] as [number, string],
    [n + 11, `That is 11 more: 10 more keeps the ones, ${od(n)}.`], [n - 10, "That is 10 less: 10 more is a greater number."], [n + 20, "That is 20 more: the tens digit goes up by one only."]]),
  `${n + 10}. The tens digit goes up by one and the ones stay ${od(n)}: ${n + 10}.`);
}
/** "What is 10 more than 6 tens and 4 ones?" */
function placeTen10(rnd: Rnd, level: Level, t: number, o: number): Question {
  const n = 10 * t + o, m = n + 10;
  return numQ(level, `What is 10 more than ${tensOnes8(t, o)}?`, m, shuffled(rnd, [[n + 1, `That is 1 more: ${tensOnes8(t, o + 1)}. 10 more is one more ten.`] as [number, string],
    [n, `${n} is the number itself, ${tensOnes8(t, o)}.`], [m + 10, "That is 20 more: 10 more is one more ten only."], [10 * o + t + 10, `The tens come first: ${tensOnes8(t, o)} is ${n}.`]]),
  `${m}. One more ten: ${tensOnes8(t + 1, o)}, ${m}.`);
}
/** "Ana has 10 more beads than Kai. Ana has 73 beads. How many beads does Kai have?" */
function tenBack10(rnd: Rnd, level: Level, n: number): Question {
  const [A, K] = shuffled(rnd, NAMES), x = noun(rnd);
  return numQ(level, `${A} has 10 more ${x[1]} than ${K}. ${A} has ${n} ${x[1]}. How many ${x[1]} does ${K} have?`, n - 10, shuffled(rnd, [[n + 10, `${A} has more, so ${K} has fewer: 10 less than ${n}.`] as [number, string],
    [n, `${n} is how many ${A} has. ${K} has 10 fewer.`], [n - 1, "That is 1 less: 10 less changes the tens digit."], [n - 20, "That is 20 less: 10 less changes the tens digit by one."]]),
  `${n - 10}. ${A} has 10 more, so ${K} has 10 less than ${n}: ${n - 10}.`);
}
export const TIMES10: Record<number, string> = { 2: "two", 3: "three", 4: "four" };
/** "Start at 27. Add 10 three times. Which number do you get?" */
function tenTimes10(rnd: Rnd, level: Level, s: number, k: number): Question {
  const n = s + 10 * k, l = said7(seqOf(s + 10, 10, k));
  return numQ(level, `Start at ${s}. Add 10 ${TIMES10[k]} times. Which number do you get?`, n, shuffled(rnd, [[s + k, `Each time adds 10, not 1: ${l}.`] as [number, string],
    [s + 10, `That adds 10 only once: ${l}.`], [n - 10, `That adds 10 only ${k === 2 ? "once" : `${TIMES10[k - 1]} times`}: ${l}.`], [n + 10, `That adds 10 one time too many: ${l}.`]]),
  `${n}. Add 10 ${TIMES10[k]} times: ${l}.`);
}

// ---- 10-3: the hundred chart ----
/** "2 rows down, 3 boxes right" (adding on the hundred chart). */
const move10 = (b: number) => [td(b) ? `${td(b)} ${td(b) === 1 ? "row" : "rows"} down` : "", od(b) ? `${od(b)} ${od(b) === 1 ? "box" : "boxes"} right` : ""].filter(Boolean).join(", ");
/** "Start at the shaded number. Add 23 on the hundred chart. Where do you land?" */
function chartAdd10(rnd: Rnd, level: Level, s: number, b: number): Question {
  const n = s + b, how = `adding ${b} is ${move10(b)}`, cands: [number, string][] = [];
  if (!td(b)) cands.push([s + 10 * b, `Adding ${b} moves ${b} boxes to the right, not ${b} rows down.`], [s - b, "That goes to the left: adding moves to the right."]);
  else if (!od(b)) cands.push([s + td(b), `Adding ${b} moves ${td(b)} rows down, not ${td(b)} boxes to the right.`], [s - b, "That goes up: adding tens moves down."]);
  else cands.push([s + 10 * od(b) + td(b), `That swaps the rows and the boxes: ${how}.`], [s + 10 * td(b), `You left out the boxes: ${how}.`], [s + od(b), `You left out the rows: ${how}.`]);
  return numQ(level, `Start at the shaded number. Add ${b} on the hundred chart. Where do you land?`, n, [...shuffled(rnd, cands), ...shuffled(rnd, [[n + 1, `Count the boxes again: ${how}.`], [n - 1, `Count the boxes again: ${how}.`],
    [n + 10, `That is one row too far: ${how}.`], [n - 10, `That is one row too few: ${how}.`]] as [number, string][])].filter(([w]) => w >= 1), `${n}. From ${s}, ${how}: ${n}.`, { pic: hund9([s]) }, 100);
}
/** "On the hundred chart, which move adds 23?" (answers like "2 rows down, 3 boxes right"). */
function chartHow10(rnd: Rnd, level: Level, b: number): Question {
  const t = td(b), o = od(b), cands: string[][] = [];
  if (!o) cands.push([`${t} ${t === 1 ? "box" : "boxes"} right`, `That adds ${t}, not ${b}.`], [`${t} ${t === 1 ? "row" : "rows"} up`, `Moving up takes away ${b}.`], [`${t} ${t === 1 ? "box" : "boxes"} left`, `Moving left takes away ${t}.`]);
  else if (!t) cands.push([`${o} ${o === 1 ? "row" : "rows"} down`, `That adds ${10 * o}, not ${b}.`], [`${o} ${o === 1 ? "box" : "boxes"} left`, `Moving left takes away ${o}.`], [`${o} ${o === 1 ? "row" : "rows"} up`, `Moving up takes away ${10 * o}.`]);
  else cands.push(...shuffled(rnd, [...(o !== t ? [[move10(10 * o + t), `That adds ${10 * o + t}: the rows are the tens and the boxes are the ones.`]] : []), [move10(b + 10), `That adds ${b + 10}: one row too many.`],
    ...(o < 9 ? [[move10(b + 1), `That adds ${b + 1}: one box too many.`]] : []), [`${t} ${t === 1 ? "row" : "rows"} down, ${o} ${o === 1 ? "box" : "boxes"} left`, `Moving left takes away ones: that adds ${10 * t - o}.`],
    [`${t} ${t === 1 ? "row" : "rows"} up, ${o} ${o === 1 ? "box" : "boxes"} right`, `Moving up takes away tens: that is not adding ${b}.`]]));
  return textQ(level, `On the hundred chart, which move adds ${b}?`, move10(b), shuffled(rnd, cands), `${move10(b)}. Each row down is 10 more and each box to the right is 1 more: ${b} is ${t ? tens7(t) : ""}${t && o ? " and " : ""}${o ? ones7(o) : ""}.`);
}
/** "Which addition takes you from the shaded number to the box with the question mark?" / "Which number do you add …?" */
function chartAsk10(rnd: Rnd, level: Level, s: number, b: number, form: "which" | "number"): Question {
  const n = s + b, pic: CountPic = { kind: "chart", hide: [], mark: [s], to: 100, ask: n }, how = `the box is ${move10(b)} from ${s}: ${b} more`;
  const ws: [number, string][] = [...(td(b) && od(b) && od(b) !== td(b) ? [[10 * od(b) + td(b), `That swaps the tens and the ones: ${how}.`]] as [number, string][] : []),
    ...(!od(b) ? [[td(b), `Each row down is 10, not 1: ${how}.`]] as [number, string][] : []), ...(!td(b) ? [[10 * od(b), `Each box to the right is 1, not 10: ${how}.`]] as [number, string][] : []),
    ...shuffled(rnd, [[b + 10, `That is one row too many: ${how}.`], [b - 10, `That is one row too few: ${how}.`], [b + 1, `That is one box too many: ${how}.`], [b - 1, `That is one box too few: ${how}.`]] as [number, string][])]
    .filter(([w]) => w >= 1 && s + w <= 100);
  if (form === "number")
    return numQ(level, "Which number do you add to go from the shaded number to the box with the question mark?", b, [[n, `${n} is the number in the box. How much more than ${s} is it?`] as [number, string], ...ws], `${b}. ${cap(how)}.`, { pic }, 100);
  return textQ(level, "Which addition takes you from the shaded number to the box with the question mark?", `${s} + ${b}`, ws.map(([w, t]) => [`${s} + ${w}`, t]), `${s} + ${b}. ${cap(how)}.`, { pic });
}
/** "Use the hundred chart: ___ + 30 = 86. Which number goes in the blank?" (the total shaded; move back). */
const chartStart10 = (rnd: Rnd, level: Level, b: number, s: number) =>
  startQ10(rnd, level, `Use the hundred chart: ___ + ${b} = ${s}. Which number goes in the blank?`, b, s, { pic: hund9([s]) }, !td(b) ? [s - 10 * b] : !od(b) ? [s - td(b)] : [s - 10 * od(b) - td(b)]);
/** "Use the hundred chart: 46 + 32 = ___" */
const chartSum10 = (rnd: Rnd, level: Level, a: number, b: number) => sumQ10(rnd, level, `Use the hundred chart: ${a} + ${b} = ___`, a, b, { pic: hund9([a]) });
/** "Start at the shaded number. Move 3 rows down and 4 boxes to the right. Which addition did you do?" */
function chartMoveAdd10(rnd: Rnd, level: Level, s: number, b: number): Question {
  const t = td(b), o = od(b), lab = (w: number) => `${s} + ${w}`;
  return textQ(level, `Start at the shaded number. Move ${rows9(t)} and ${boxes9(o)}. Which addition did you do?`, lab(b), shuffled(rnd, [
    ...(o !== t ? [[lab(10 * o + t), `That swaps them: rows down are tens and boxes to the right are ones. You added ${b}.`]] : []),
    [lab(t + o), `Each row down is 10, not 1: you added ${tens7(t)} and ${ones7(o)}, ${b}.`], [lab(10 * t), `You left out the boxes: you added ${b}.`], [lab(o), `You left out the rows: you added ${b}.`]]),
  `${lab(b)}. ${rows9(t)} is ${10 * t} more and ${boxes9(o)} is ${o} more: ${b} more.`, { pic: hund9([s]) });
}
/** A start on the hundred chart for adding b without a new ten (ones moves stay in the row). */
function chartStart(rnd: Rnd, b: number, lo: number, hi: number): number {
  for (;;) { const s = int(rnd, lo, hi); if (s + b <= 99 && (!od(b) || (od(s) >= 1 && od(s) + od(b) <= 9))) return s; }
}

// ---- 10-4: open number lines ----
const jumpsOf = (k: number, o: number): (1 | 10)[] => [...Array(k).fill(10), ...Array(o).fill(1)];
const jumpWords = (k: number, o: number) => [k ? `${k} ${k === 1 ? "jump" : "jumps"} of 10` : "", o ? `${o} ${o === 1 ? "jump" : "jumps"} of 1` : ""].filter(Boolean).join(" and ");
/** "Which addition sentence does the number line show?" */
function lineSent10(rnd: Rnd, level: Level, s: number, k: number, o: number): Question {
  const b = 10 * k + o, e = s + b, lab = (w: number, z = s + w) => `${s} + ${w} = ${z}`, said = `from ${s}, ${jumpWords(k, o)} add ${b}: ${e}`, cands: string[][] = [];
  if (k + o !== b) cands.push([lab(k + o), `Each long jump is 10, not 1: ${said}.`]);
  if (k && o) cands.push([lab(10 * k), `You left out the jumps of 1: ${said}.`], [lab(o), `You left out the ${k === 1 ? "jump" : "jumps"} of 10: ${said}.`]);
  cands.push(...shuffled(rnd, [[lab(b + 10), `That is one jump of 10 too many: ${said}.`], [lab(b, e + 10), `${s} + ${b} is ${e}, not ${e + 10}.`], [lab(b, e - 1), `${s} + ${b} is ${e}, not ${e - 1}.`]]));
  return textQ(level, "Which addition sentence does the number line show?", lab(b), cands, `${lab(b)}. ${cap(said)}.`, { pic: { kind: "jumps", start: s, steps: jumpsOf(k, o) } });
}
/** "What is 6 + 13? Use the jumps on the number line." */
const lineSum10 = (rnd: Rnd, level: Level, s: number, k: number, o: number) => sumQ10(rnd, level, `What is ${s} + ${10 * k + o}? Use the jumps on the number line.`, s, 10 * k + o,
  { pic: { kind: "jumps", start: s, steps: jumpsOf(k, o) } }, k + o !== 10 * k + o ? [[s + k + o, `Each long jump is 10, not 1. ${cap(how10(s, 10 * k + o))}.`]] : [], o ? 20 : 100);
/** "How do you add 14 on an open number line?" (answers like "1 jump of 10 and 4 of 1"). */
function lineHow10(rnd: Rnd, level: Level, b: number): Question {
  const lab = (k: number, o: number) => `${k} ${k === 1 ? "jump" : "jumps"} of 10${o ? ` and ${o} of 1` : ""}`, o = od(b), t = td(b), cands: string[][] = [];
  for (const [k, z] of shuffled(rnd, [[o, t], [t, o + 1], [t, o - 1], [t + 1, o], [b, 0]] as [number, number][]))
    if (k >= 1 && z >= 0 && 10 * k + z !== b) cands.push([lab(k, z), `That adds ${10 * k + z}, not ${b}.`]);
  return textQ(level, `How do you add ${b} on an open number line?`, lab(t, o), cands, `${lab(t, o)}. ${b} is ${tens7(t)} and ${ones7(o)}: a long jump for each ten, a short jump for each one.`);
}
/** "Start at 7. Make 1 jump of 10 and 2 jumps of 1. Where do you end?" (no picture). */
function lineEnd10(rnd: Rnd, level: Level, s: number, k: number, o: number): Question {
  const e = s + 10 * k + o, said = `${jumpWords(k, o)} add ${10 * k + o}`;
  return numQ(level, `Start at ${s}. Make ${jumpWords(k, o)}. Where do you end?`, e, [...(o ? [[s + 10 * k, `You left out the jumps of 1: ${said}.`]] as [number, string][] : []),
    [s + k + o, `A jump of 10 adds 10, not 1: ${said}.`], ...shuffled(rnd, [[e + 10, `That is one jump of 10 too many: ${said}.`], [e - 10, `That is one jump of 10 too few: ${said}.`], [e + 1, `That is one jump of 1 too many: ${said}.`]] as [number, string][])],
  `${e}. From ${s}, ${said}: ${e}.`, {}, 100);
}
/** "On an open number line, you start at 5 and end at 18. You make 1 jump of 10. How many jumps of 1 do you make?" */
function lineOnes10(rnd: Rnd, level: Level, s: number, e: number): Question {
  const k = e - s - 10, no = (w: number): [number, string] => [w, `1 jump of 10 and ${w} ${w === 1 ? "jump" : "jumps"} of 1 go from ${s} to ${s + 10 + w}, not ${e}.`];
  return numQ(level, `On an open number line, you start at ${s} and end at ${e}. You make 1 jump of 10. How many jumps of 1 do you make?`, k, [e - s, ...shuffled(rnd, [k + 1, k - 1, e - 10, 10]), k + 2].map(no),
    `${k}. From ${s}, 1 jump of 10 reaches ${s + 10}; ${k} ${k === 1 ? "jump" : "jumps"} of 1 more reach ${e}.`);
}
/** "Tao adds 6 + 13 on an open number line with the jump of 10 first. Where is Tao after the jump of 10?" */
function lineMid10(rnd: Rnd, level: Level, s: number, b: number): Question {
  const N = pick(rnd, NAMES), m = s + 10;
  return numQ(level, `${N} adds ${s} + ${b} on an open number line with the jump of 10 first. Where is ${N} after the jump of 10?`, m, shuffled(rnd, [[s + b, `${s + b} is the end, after all the jumps. The jump of 10 comes first: ${s} + 10.`] as [number, string],
    [s + od(b), `That is after the jumps of 1. The jump of 10 comes first: ${s} + 10.`], [10, `${N} starts at ${s}, not at 0: ${s} + 10 = ${m}.`], [s + 1, "That is a jump of 1. A jump of 10 is 10 more."], [m + 1, `One jump of 10 from ${s} reaches ${m}.`]]),
  `${m}. ${N} starts at ${s}; the jump of 10 reaches ${m}, then the jumps of 1 reach ${s + b}.`);
}
/** "How many jumps of 10 add 40 on an open number line?" */
function lineTensHow10(rnd: Rnd, level: Level, k: number): Question {
  const no = (w: number): [number, string] => [w, `${w} ${w === 1 ? "jump of 10 adds" : "jumps of 10 add"} ${10 * w}, not ${10 * k}.`];
  return numQ(level, `How many jumps of 10 add ${10 * k} on an open number line?`, k, [[10 * k, `${10 * k} is the number to add. Each jump adds 10: count by tens to ${10 * k}.`] as [number, string], ...shuffled(rnd, [k + 1, k - 1, 1, k + 2].map(no))],
    `${k}. ${10 * k} is ${tens7(k)}: one jump for each ten.`);
}
/** "An open number line starts at 27 and ends at 77. It has only jumps of 10. How many jumps of 10 are there?" */
function lineTens10(rnd: Rnd, level: Level, s: number, e: number): Question {
  const k = (e - s) / 10, no = (w: number): [number, string] => [w, `${w} ${w === 1 ? "jump of 10 from" : "jumps of 10 from"} ${s} ${w === 1 ? "reaches" : "reach"} ${s + 10 * w}, not ${e}.`];
  return numQ(level, `An open number line starts at ${s} and ends at ${e}. It has only jumps of 10. How many jumps of 10 are there?`, k, [[e - s, `${e - s} is how much the jumps add; each jump adds 10.`] as [number, string], ...shuffled(rnd, [k + 1, k - 1, td(e), k + 2].map(no))],
    `${k}. Count by tens from ${s}: ${said7(seqOf(s + 10, 10, k))}: ${k} ${k === 1 ? "jump" : "jumps"}.`);
}
/** "Tao starts at 46 on an open number line and makes jumps of 10 to reach 86. Which addition sentence did Tao show?" */
function lineWhich10(rnd: Rnd, level: Level, s: number, e: number): Question {
  const N = pick(rnd, NAMES), b = e - s, k = b / 10, lab = (w: number) => `${s} + ${w} = ${s + w}`;
  return textQ(level, `${N} starts at ${s} on an open number line and makes jumps of 10 to reach ${e}. Which addition sentence did ${N} show?`, lab(b), shuffled(rnd, [
    [lab(k), `${N} made ${k} jumps of 10: that adds ${b}, not ${k}.`], [lab(b + 10), `${s} + ${b + 10} ends at ${e + 10}, not ${e}.`], [lab(b - 10), `${s} + ${b - 10} ends at ${e - 10}, not ${e}.`]]),
  `${lab(b)}. ${k} jumps of 10 add ${b}: from ${s} to ${e}.`);
}

// ---- 10-5, 10-6 and 10-7: blocks ----
/** "Count the blocks. What is the sum?" */
const modelSum10 = (rnd: Rnd, level: Level, a: number, b: number) => sumQ10(rnd, level, "Count the blocks. What is the sum?", a, b, { pic: plus10(a, b) });
/** "Which addition do the blocks show?" */
function modelWhich10(rnd: Rnd, level: Level, a: number, b: number): Question {
  const lab = (p: number, q: number) => `${p} + ${q}`, cands: string[][] = [];
  if (swap9(a) !== a && od(a)) cands.push([lab(swap9(a), b), `The rods are tens and the cubes are ones: the blocks on the left show ${a}.`]);
  if (b < 10) cands.push([lab(a, 10 * b), `The cubes on the right are ones: they show ${b}, not ${10 * b}.`]);
  else if (!od(b)) cands.push([lab(a, td(b)), `Each rod on the right is 10: they show ${b}, not ${td(b)}.`]);
  else if (swap9(b) !== b) cands.push([lab(a, swap9(b)), `The rods are tens and the cubes are ones: the blocks on the right show ${b}.`]);
  cands.push(...shuffled(rnd, [[lab(a, b + 1), `Count the blocks on the right again: they show ${b}.`], [lab(a + 2, b), `Count the blocks on the left again: they show ${a}.`],
    [lab(a + 10, b), `Count the rods on the left again: they show ${a}.`]]));
  return textQ(level, "Which addition do the blocks show?", lab(a, b), cands, `${lab(a, b)}. The left blocks show ${a} and the right blocks show ${b}.`, { pic: plus10(a, b) });
}
/** "Which blocks show the sum of 52 and 6?" (the blocks of the sum to choose). */
const lab10 = (n: number) => (od(n) ? rods8(td(n), od(n)) : `${td(n)} ${td(n) === 1 ? "rod" : "rods"}`);
function modelPick10(rnd: Rnd, level: Level, a: number, b: number): Question {
  const s = a + b, h = cap(how10(a, b)), opts: Opt[] = [{ label: lab10(s), pic: bl8(td(s), od(s), 9), ok: true, why: `These blocks show ${s}. ${h}.` }];
  const near = [...(od(a) + od(b) >= 10 ? [s - 10] : []), ...(b < 10 ? [a + 10 * b] : []), ...shuffled(rnd, [s + 10, s - 10, s + 1, s - 1, a, s + 11])];
  for (const x of near) {
    if (opts.length === 4) break;
    if (x < 10 || x > 99 || x === s || opts.some((o) => o.label === lab10(x))) continue;
    opts.push({ label: lab10(x), pic: bl8(td(x), od(x), 9), ok: false, why: `These blocks show ${x}, not ${s}. ${h}.` });
  }
  return pickOne(rnd, level, `Which blocks show the sum of ${a} and ${b}?`, opts);
}
/** "How many of the cubes on the right make a ten with the cubes on the left?" */
function modelFill10(rnd: Rnd, level: Level, a: number, b: number): Question {
  const o = od(a), k = 10 - o, no = (w: number): [number, string] => [w, `${o} cubes and ${w} more make ${o + w}, not 10.`];
  return numQ(level, "How many of the cubes on the right make a ten with the cubes on the left?", k, [[b, `That is all the cubes on the right: only some of them fill the ten. ${o} and ${k} make 10.`] as [number, string],
    [o, `${o} is how many single cubes are on the left. They need ${k} more to make 10.`], ...shuffled(rnd, [k + 1, k - 1, 10].map(no))], `${k}. ${o} cubes and ${k} more make 10: a new rod.`, { pic: plus10(a, b) });
}
/** "Make a ten from 10 cubes. How many rods are there then?" */
function modelRods10(rnd: Rnd, level: Level, a: number, b: number): Question {
  const s = a + b, t = td(s), was = td(a) + td(b);
  const left = `${od(s)} ${od(s) === 1 ? "cube" : "cubes"}`;
  return numQ(level, "Make a ten from 10 cubes. How many rods are there then?", t, shuffled(rnd, [[was, `You left out the new rod: ${od(a) + od(b)} cubes make 1 new rod and ${left}.`] as [number, string],
    [t + 1, `Only 10 of the ${od(a) + od(b)} cubes make a new rod: ${was} rods and 1 new rod.`], [od(s), `${od(s)} is how many cubes are left. Count the rods: ${was} and 1 new rod.`], [s, `${s} is the sum. Count the rods: ${was} and 1 new rod.`]]),
  `${t}. ${was} rods and 1 new rod make ${t}${od(s) ? `; ${left} ${od(s) === 1 ? "is" : "are"} left` : ""}: ${s}.`, { pic: plus10(a, b) });
}

/** "Count the blocks. How many tens and ones are there in all?" */
const modelTO10 = (rnd: Rnd, level: Level, a: number, b: number, question = "Count the blocks. How many tens and ones are there in all?") =>
  tensOnesQ10(rnd, level, question, a, b, { pic: plus10(a, b) });
/** "To add 43 + 25, add the tens first: 40 + 20 = ___" */
function tensFirst10(rnd: Rnd, level: Level, a: number, b: number): Question {
  const k = td(a) + td(b), t = 10 * k, e = `${10 * td(a)} + ${10 * td(b)}`;
  return numQ(level, `To add ${a} + ${b}, add the tens first: ${e} = ___`, t, shuffled(rnd, [[k, `${k} is the number of tens: ${tens7(k)} is ${t}.`] as [number, string],
    [a + b, `${a + b} is the whole sum. First add only the tens.`], [t + 10, `${e} is ${t}, not ${t + 10}.`], [t - 10, `${e} is ${t}, not ${t - 10}.`]]),
  `${t}. ${tens7(td(a))} and ${tens7(td(b))} make ${tens7(k)}: ${t}. Then add the ones.`);
}
/** "Add 38 + 45. The ones make 13: a new ten. How many tens are there in all?" */
function newTens10(rnd: Rnd, level: Level, a: number, b: number): Question {
  const o = od(a) + od(b), t = td(a + b), was = td(a) + td(b);
  return numQ(level, `Add ${a} + ${b}. The ones make ${o}: a new ten. How many tens are there in all?`, t, shuffled(rnd, [[was, `You left out the new ten: ${tens7(was)} and 1 new ten.`] as [number, string],
    [t + 1, `There is only one new ten: ${tens7(was)} and 1 new ten make ${tens7(t)}.`], [o, `${o} is what the ones make. Count the tens: ${tens7(was)} and 1 new ten.`], [a + b, `${a + b} is the sum. Count the tens: ${tens7(was)} and 1 new ten.`]]),
  `${t}. ${tens7(td(a))} and ${tens7(td(b))} make ${tens7(was)}, and the new ten makes ${tens7(t)}.`);
}

// ---- 10-6: break apart to make a ten ----
/** "38 + 5 = 38 + 2 + ___" */
function brk1(rnd: Rnd, level: Level, a: number, b: number): Question {
  const f = 10 - od(a), k = b - f, no = (w: number): [number, string] => [w, `${f} and ${w} make ${f + w}, not ${b}.`];
  return numQ(level, `${a} + ${b} = ${a} + ${f} + ___`, k, [[b, `You already added ${f}: ${b} is ${f} and ${k}.`] as [number, string], ...shuffled(rnd, [k + 1, k - 1, f, 10].map(no))],
    `${k}. ${b} is ${f} and ${k}: ${a} + ${f} = ${a + f}, then ${a + f} + ${k} = ${a + b}.`);
}
/** "Add 47 + 6 by making a ten. What do you add to 47 first?" */
function brkFirst(rnd: Rnd, level: Level, a: number, b: number): Question {
  const f = 10 - od(a), ten = a + f, no = (w: number): [number, string] => [w, `${a} + ${w} = ${a + w}, not the next ten, ${ten}.`];
  return numQ(level, `Add ${a} + ${b} by making a ten. What do you add to ${a} first?`, f, [...shuffled(rnd, [b, od(a), f + 1, f - 1]), 10].map(no), `${f}. ${a} + ${f} = ${ten}, the next ten; then add the ${b - f} left.`);
}
/** "Which shows 56 + 7 broken apart to make a ten?" */
function brkWhich(rnd: Rnd, level: Level, a: number, b: number): Question {
  const f = 10 - od(a), lab = (p: number, q = b - p) => `${a} + ${p} + ${q}`, cands: string[][] = shuffled(rnd, [[f, b], [f + 1, b - f], [f, b - f - 1], [f + 1, b - f + 1], [f, b - f + 1]].filter(([, q]) => q > 0))
    .map(([p, q]) => [lab(p, q), p === f ? `${a} + ${f} = ${a + f} is a ten, but ${f} and ${q} make ${f + q}, not ${b}.` : `${a} + ${p} = ${a + p}, not a ten: add ${f} first to make ${a + f}.`]);
  return textQ(level, `Which shows ${a} + ${b} broken apart to make a ten?`, lab(f), cands, `${lab(f)}. ${a} + ${f} = ${a + f}, a ten; then ${a + f} + ${b - f} = ${a + b}.`);
}
/** "Break apart 6 to make a ten. What is 47 + 6?" */
const brkSum = (rnd: Rnd, level: Level, a: number, b: number) => sumQ10(rnd, level, `Break apart ${b} to make a ten. What is ${a} + ${b}?`, a, b, {}, [[a + 10 - od(a), `${a + 10 - od(a)} is the ten you make first. Then add the rest of ${b}.`]]);
/** "68 + 7: first add 2 to make 70. How many more do you add then?" */
function brkRest(rnd: Rnd, level: Level, a: number, b: number): Question {
  const f = 10 - od(a), k = b - f, no = (w: number): [number, string] => [w, `${f} and ${w} make ${f + w}, not ${b}: ${b} is ${f} and ${k}.`];
  return numQ(level, `${a} + ${b}: first add ${f} to make ${a + f}. How many more do you add then?`, k, [[b, `You already added ${f} of the ${b}: ${k} are left.`] as [number, string], ...shuffled(rnd, [f, k + 1, k - 1, 10 - k].map(no))],
    `${k}. ${b} is ${f} and ${k}: ${a + f} + ${k} = ${a + b}.`);
}
/** "Which number goes in both blanks? 58 + 2 = ___ and ___ + 5 = 65" */
function brkBoth(rnd: Rnd, level: Level, a: number, b: number): Question {
  const f = 10 - od(a), m = a + f, k = b - f;
  return numQ(level, `Which number goes in both blanks? ${a} + ${f} = ___ and ___ + ${k} = ${a + b}`, m, shuffled(rnd, [[a + b, `${a + b} is the sum at the end: ${a} + ${f} is ${m}.`] as [number, string],
    [m + 1, `${a} + ${f} is ${m}, not ${m + 1}.`], [m - 1, `${a} + ${f} is ${m}, not ${m - 1}.`], [m + 10, `${a} + ${f} is ${m}: adding ${f} does not add a ten.`], [m - 10, `${a} + ${f} is ${m}, the next ten after ${a}.`]]),
  `${m}. ${a} + ${f} = ${m}, and ${m} + ${k} = ${a + b}.`);
}

// ---- 10-6 and 10-9: stories ----
type Story10 = "addTo" | "together" | "more" | "start" | "change" | "three";
/** The words of a story (statements only) and its numbers: the two known numbers, the total and what is missing. */
function storyText10(rnd: Rnd, kind: Story10, a: number, b: number, c = 0): { text: string; ask: string } {
  const [N, M, A] = shuffled(rnd, NAMES), x = noun(rnd), s = a + b;
  if (kind === "addTo") return { text: `${N} has ${a} ${x[1]}. ${N} gets ${b} more.`, ask: `How many ${x[1]} does ${N} have now?` };
  if (kind === "together") return { text: `${N} has ${a} ${x[1]} in a box and ${b} ${x[1]} in a bag.`, ask: `How many ${x[1]} does ${N} have in all?` };
  if (kind === "more") return { text: `${M} has ${b} more ${x[1]} than ${N}. ${N} has ${a} ${x[1]}.`, ask: `How many ${x[1]} does ${M} have?` };
  if (kind === "start") return { text: `${N} had some ${x[1]}. ${N} got ${b} more. Now ${N} has ${s} ${x[1]}.`, ask: `How many ${x[1]} did ${N} have at first?` };
  if (kind === "change") return { text: `${N} has ${a} ${x[1]}. ${N} gets some more. Now ${N} has ${s} ${x[1]}.`, ask: `How many ${x[1]} did ${N} get?` };
  return { text: `${N} has ${a} ${x[1]}, ${M} has ${b} and ${A} has ${c}.`, ask: `How many ${x[1]} do they have in all?` };
}
/** A story to solve (a number answer). */
function story10(rnd: Rnd, level: Level, kind: Story10, a: number, b: number, c = 0): Question {
  const { text, ask } = storyText10(rnd, kind, a, b, c), q = `${text} ${ask}`, s = a + b;
  if (kind === "start") return startQ10(rnd, level, q, b, s, {}, [s + b]);
  if (kind === "change") return addendQ10(rnd, level, q, a, s);
  if (kind === "three") return numQ(level, q, s + c, shuffled(rnd, [[s, `You left out the ${c}: add all three numbers.`] as [number, string], [a + c, `You left out the ${b}: add all three numbers.`],
    [s + c + 10, `That is one ten too many: ${a} + ${b} = ${s}, and ${s} + ${c} = ${s + c}.`], [s + c - 10, `That is one ten too few: ${a} + ${b} = ${s}, and ${s} + ${c} = ${s + c}.`]]),
  `${s + c}. ${a} + ${b} = ${s}, and ${s} + ${c} = ${s + c}.`, {}, 100);
  return sumQ10(rnd, level, q, a, b, {}, kind === "more" && a > b ? [[a - b, `${a - b} is ${a} ${MINUS} ${b}: that takes away. "More than" means adding: ${a} + ${b}.`]] : []);
}
/** "Which addition sentence matches the story?" (with a blank for the missing number). */
function storySent10(rnd: Rnd, level: Level, kind: Exclude<Story10, "three">, a: number, b: number): Question {
  const { text } = storyText10(rnd, kind, a, b), s = a + b;
  const [right, wrongs]: [string, string[][]] = kind === "start" ? [`___ + ${b} = ${s}`, [[`${s} + ${b} = ___`, `${s} is how many there are at the end, not at first.`], [`___ ${MINUS} ${b} = ${s}`, `${b} more came: that is adding, not taking away.`],
    [`___ + ${s} = ${b}`, `The total, ${s}, comes after the =; the blank is the number at first.`]]]
    : kind === "change" ? [`${a} + ___ = ${s}`, [[`${a} + ${s} = ___`, `${s} is the total at the end; the blank is how many more.`], [`${s} + ___ = ${a}`, `The total, ${s}, comes after the =.`],
      [`${a} ${MINUS} ___ = ${s}`, "Some more came: that is adding, not taking away."]]]
    : [`${a} + ${b} = ___`, [[`${a} ${MINUS} ${b} = ___`, kind === "more" ? "The other one has more: that is adding." : "Putting together is adding, not taking away."], [`${a} + ___ = ${b}`, `${b} is a part, not the total; the total is the blank.`],
      ...(b < 10 ? [[`${a} + ${10 * b} = ___`, `${b} is ${ones7(b)}, not ${tens7(b)}.`]] : [[`${a} + ${swap9(b)} = ___`, `The story says ${b}, not ${swap9(b)}.`]]), [`${a + 10} + ${b} = ___`, `The story says ${a}, not ${a + 10}.`]]];
  const why = { addTo: "Getting more is adding; the blank is how many there are now.", together: "Putting together is adding; the blank is how many in all.",
    more: "More than means adding to the smaller number; the blank is the greater number.", start: `The blank is the number at first; ${b} more make ${s}.`, change: `The blank is how many more; ${a} and the blank make ${s}.` }[kind];
  return textQ(level, `${text} Which addition sentence matches the story?`, right, shuffled(rnd, wrongs.filter(([o]) => o !== right)), `${right}. ${why}`);
}

const T10 = {
  addTens: (rnd: Rnd): Question[] => { const [p, q] = (() => { for (;;) { const x = int(rnd, 2, 5), y = int(rnd, 1, 4); if (x + y <= 7) return [x, y]; } })(), r = int(rnd, 2, 6), u = int(rnd, 2, 9 - r);
    const v = int(rnd, 2, 7), w = int(rnd, 1, 10 - v), z = int(rnd, 3, 6);
    return [sumQ10(rnd, "easy", `Count the rods. What is ${10 * p} + ${10 * q}?`, 10 * p, 10 * q, { pic: plus10(10 * p, 10 * q) }, [[p + q, `${p + q} is the number of tens: ${tens7(p + q)} is ${10 * (p + q)}.`]]),
      tensTens10(rnd, "easy", int(rnd, 2, 6), int(rnd, 1, 3)), addendQ10(rnd, "medium", `${10 * r} + ___ = ${10 * (r + u)}`, 10 * r, 10 * (r + u), {}, [u]),
      sameAs10(rnd, "medium", int(rnd, 2, 6), int(rnd, 1, 3)), startQ10(rnd, "hard", `___ + ${10 * w} = ${10 * (v + w)}`, 10 * w, 10 * (v + w), {}, [v]), isSum10(rnd, "hard", z + 4)]; },
  tenMore: (rnd: Rnd): Question[] => [blocksTen10(rnd, "easy", notTen(rnd, 21, 69)), headTen10(rnd, "easy", notTen(rnd, 21, 79)), placeTen10(rnd, "medium", int(rnd, 3, 8), int(rnd, 1, 9)),
    story10(rnd, "medium", "addTo", notTen(rnd, 31, 79), 10), tenBack10(rnd, "hard", notTen(rnd, 41, 99)), tenTimes10(rnd, "hard", notTen(rnd, 12, 49), int(rnd, 2, 4))],
  chartOnes: (rnd: Rnd): Question[] => { const k = int(rnd, 2, 6), t = int(rnd, 2, 5), b1 = pick(rnd, [int(rnd, 2, 5), 10 * int(rnd, 2, 5)]), b2 = pick(rnd, [int(rnd, 2, 6), 10 * int(rnd, 2, 4)]), b3 = 10 * int(rnd, 2, 5);
    return [chartAdd10(rnd, "easy", chartStart(rnd, k, 11, 69), k), chartAdd10(rnd, "easy", chartStart(rnd, 10 * t, 11, 59), 10 * t), chartHow10(rnd, "medium", b1),
      chartAsk10(rnd, "medium", chartStart(rnd, b2, 11, 79), b2, "which"), chartStart10(rnd, "hard", b3, chartStart(rnd, b3, 21, 79) + b3), chartAsk10(rnd, "hard", chartStart(rnd, b3, 31, 89), b3, "number")]; },
  chart2: (rnd: Rnd): Question[] => { const b = () => 10 * int(rnd, 1, 4) + int(rnd, 1, 5), [b1, b2, b3, b4, b5, b6] = [b(), b(), b(), b(), b(), b()];
    return [chartAdd10(rnd, "easy", chartStart(rnd, b1, 11, 49), b1), chartHow10(rnd, "easy", b2), chartAsk10(rnd, "medium", chartStart(rnd, b3, 11, 59), b3, "number"),
      chartSum10(rnd, "medium", chartStart(rnd, b4, 21, 59), b4), chartMoveAdd10(rnd, "hard", chartStart(rnd, b5, 21, 69), b5), chartStart10(rnd, "hard", b6, chartStart(rnd, b6, 21, 69) + b6)]; },
  addOne: (rnd: Rnd): Question[] => { const [a1, b1] = oneDigit10(rnd, 21, 59, false), [a2, b2] = oneDigit10(rnd, 21, 69, false), [a3, b3] = oneDigit10(rnd, 31, 79, false), [a4, b4] = oneDigit10(rnd, 31, 89, false);
    const [a5, b5] = oneDigit10(rnd, 41, 89, false), [a6, b6] = oneDigit10(rnd, 41, 89, false);
    return [sumQ10(rnd, "easy", `${a1} + ${b1} = ___`, a1, b1), sumQ10(rnd, "easy", `${b2} + ${a2} = ___`, b2, a2), addendQ10(rnd, "medium", `${a3} + ___ = ${a3 + b3}`, a3, a3 + b3),
      pickSum10(rnd, "medium", a4, b4), startQ10(rnd, "hard", `___ + ${b5} = ${a5 + b5}`, b5, a5 + b5), digitQ10(rnd, "hard", a6, b6)]; },
  addTen: (rnd: Rnd): Question[] => { const [a1, b1] = withTen10(rnd, 30, 79), [a2, b2] = withTen10(rnd, 30, 89), [a3, b3] = withTen10(rnd, 40, 99), [a4, b4] = withTen10(rnd, 40, 99);
    const [a5, b5] = withTen10(rnd, 50, 99), [a6, b6] = withTen10(rnd, 50, 99);
    return [sumQ10(rnd, "easy", `${a1} + ${b1} = ___`, a1, b1), sumQ10(rnd, "easy", `${b2} + ${a2} = ___`, b2, a2), addendQ10(rnd, "medium", `${a3} + ___ = ${a3 + b3}`, a3, a3 + b3, {}, [td(b3)]),
      pickSum10(rnd, "medium", a4, b4), startQ10(rnd, "hard", `___ + ${b5} = ${a5 + b5}`, b5, a5 + b5), sumQ10(rnd, "hard", `What is ${tens7(td(b6))} more than ${a6}?`, a6, b6, {}, [[a6 + td(b6), `That is ${td(b6)} more: each ten is 10. ${cap(how10(a6, b6))}.`]])]; },
  line20: (rnd: Rnd): Question[] => { const sk = () => { const s = int(rnd, 2, 8); return [s, int(rnd, 1, 10 - s)]; }, [s1, k1] = sk(), [s2, k2] = sk(), [s3, k3] = sk(), [s4, k4] = sk(), [s5, k5] = sk();
    return [lineSent10(rnd, "easy", s1, 1, k1), lineSum10(rnd, "easy", s2, 1, k2), lineHow10(rnd, "medium", 10 + int(rnd, 1, 8)), lineEnd10(rnd, "medium", s3, 1, k3),
      lineOnes10(rnd, "hard", s4, s4 + 10 + k4), lineMid10(rnd, "hard", s5, 10 + k5)]; },
  line10: (rnd: Rnd): Question[] => { const sk = (lo: number, hi: number, kmax: number) => { for (;;) { const s = notTen(rnd, lo, hi), k = int(rnd, 2, kmax); if (s + 10 * k <= 99) return [s, k]; } };
    const [s1, k1] = sk(11, 49, 3), [s2, k2] = sk(11, 59, 4), [s3, k3] = sk(21, 59, 4), [s4, k4] = sk(21, 59, 5), [s5, k5] = sk(21, 69, 6);
    return [lineSent10(rnd, "easy", s1, k1, 0), lineSum10(rnd, "easy", s2, k2, 0), lineTensHow10(rnd, "medium", int(rnd, 2, 6)), lineEnd10(rnd, "medium", s3, k3, 0),
      lineTens10(rnd, "hard", s4, s4 + 10 * k4), lineWhich10(rnd, "hard", s5, s5 + 10 * k5)]; },
  modelOne: (rnd: Rnd): Question[] => { const ab = (lo: number, hi: number) => oneDigit10(rnd, lo, hi, false);
    return [modelSum10(rnd, "easy", ...ab(21, 49)), modelWhich10(rnd, "easy", ...ab(21, 49)), modelPick10(rnd, "medium", ...ab(31, 59)), modelTO10(rnd, "medium", ...ab(31, 59)),
      modelSum10(rnd, "hard", ...ab(51, 79)), modelPick10(rnd, "hard", ...ab(51, 79))]; },
  modelTen: (rnd: Rnd): Question[] => { const ab = (lo: number, hi: number): [number, number] => { const [a, b] = withTen10(rnd, lo, hi); return td(a) + td(b) <= 8 ? (rnd() < 0.5 ? [a, b] : [b, a]) : ab(lo, hi); };
    return [modelSum10(rnd, "easy", ...ab(30, 59)), modelWhich10(rnd, "easy", ...ab(30, 59)), modelPick10(rnd, "medium", ...ab(40, 79)), modelTO10(rnd, "medium", ...ab(40, 79)),
      modelSum10(rnd, "hard", ...ab(60, 89)), modelWhich10(rnd, "hard", ...ab(60, 89))]; },
  modelRegroup: (rnd: Rnd): Question[] => { const ab = (lo: number, hi: number) => oneDigit10(rnd, lo, hi, true);
    return [modelSum10(rnd, "easy", ...ab(13, 49)), modelFill10(rnd, "easy", ...ab(13, 49)), modelTO10(rnd, "medium", ...ab(23, 59), "Make a ten from 10 cubes. How many tens and ones are there then?"),
      modelPick10(rnd, "medium", ...ab(23, 59)), modelRods10(rnd, "hard", ...ab(33, 69)), modelSum10(rnd, "hard", ...ab(43, 79))]; },
  breakApart: (rnd: Rnd): Question[] => { const ab = (lo: number, hi: number) => { for (;;) { const [a, b] = oneDigit10(rnd, lo, hi, true); if (b >= 5 && b > 10 - od(a)) return [a, b] as [number, number]; } };
    return [brk1(rnd, "easy", ...ab(12, 49)), brkFirst(rnd, "easy", ...ab(12, 49)), brkWhich(rnd, "medium", ...ab(22, 69)), brkSum(rnd, "medium", ...ab(22, 69)), brkRest(rnd, "hard", ...ab(32, 89)), brkBoth(rnd, "hard", ...ab(32, 89))]; },
  addOneNew: (rnd: Rnd): Question[] => { const ab = (lo: number, hi: number) => oneDigit10(rnd, lo, hi, true), [a3, b3] = ab(23, 69), [a5, b5] = ab(33, 89), [a6, b6] = ab(41, 89), [a1, b1] = ab(13, 49), [a2, b2] = ab(13, 59);
    return [sumQ10(rnd, "easy", `${a1} + ${b1} = ___`, a1, b1), sumQ10(rnd, "easy", `${b2} + ${a2} = ___`, b2, a2), addendQ10(rnd, "medium", `${a3} + ___ = ${a3 + b3}`, a3, a3 + b3),
      pickSum10(rnd, "medium", ...ab(23, 69)), digitQ10(rnd, "hard", a5, b5), startQ10(rnd, "hard", `___ + ${b6} = ${a6 + b6}`, b6, a6 + b6)]; },
  oneStories: (rnd: Rnd): Question[] => { const ab = (lo: number, hi: number, n: boolean) => oneDigit10(rnd, lo, hi, n);
    return [story10(rnd, "easy", "addTo", ...ab(21, 59, false)), story10(rnd, "easy", "together", ...ab(21, 59, true)), story10(rnd, "medium", "more", ...ab(31, 79, true)),
      story10(rnd, "medium", "addTo", ...ab(31, 79, true)), story10(rnd, "hard", "start", ...ab(41, 89, true)), story10(rnd, "hard", "change", ...ab(41, 89, rnd() < 0.7))]; },
  oneSentences: (rnd: Rnd): Question[] => { const ab = (lo: number, hi: number) => oneDigit10(rnd, lo, hi, rnd() < 0.5);
    return [storySent10(rnd, "easy", "addTo", ...ab(21, 59)), storySent10(rnd, "easy", "together", ...ab(21, 59)), storySent10(rnd, "medium", "more", ...ab(31, 79)),
      storySent10(rnd, "medium", "addTo", ...ab(31, 89)), storySent10(rnd, "hard", "start", ...ab(41, 89)), storySent10(rnd, "hard", "change", ...ab(41, 89))]; },
  models2: (rnd: Rnd): Question[] => { const ab = (lo: number, hi: number) => twoDigit10(rnd, lo, hi, false);
    return [modelSum10(rnd, "easy", ...ab(25, 49)), modelWhich10(rnd, "easy", ...ab(25, 49)), modelTO10(rnd, "medium", ...ab(35, 69)), modelPick10(rnd, "medium", ...ab(35, 69)),
      modelSum10(rnd, "hard", ...ab(55, 79)), modelPick10(rnd, "hard", ...ab(55, 79))]; },
  place2: (rnd: Rnd): Question[] => { const ab = (lo: number, hi: number) => twoDigit10(rnd, lo, hi, false), [a1, b1] = ab(35, 69), [a2, b2] = ab(35, 69), [a4, b4] = ab(45, 89), [a5, b5] = ab(45, 89);
    return [tensFirst10(rnd, "easy", a1, b1), sumQ10(rnd, "easy", `${a2} + ${b2} = ___`, a2, b2), tensOnesQ10(rnd, "medium", `How many tens and ones make ${a4} + ${b4}?`, a4, b4),
      startQ10(rnd, "medium", `___ + ${b5} = ${a5 + b5}`, b5, a5 + b5), digitQ10(rnd, "hard", ...ab(55, 99)), pickSum10(rnd, "hard", ...ab(55, 99))]; },
  models2New: (rnd: Rnd): Question[] => { const ab = (lo: number, hi: number) => twoDigit10(rnd, lo, hi, true);
    return [modelSum10(rnd, "easy", ...ab(30, 59)), modelTO10(rnd, "easy", ...ab(30, 59), "Make a ten from 10 cubes. How many tens and ones are there then?"), modelPick10(rnd, "medium", ...ab(40, 79)),
      modelRods10(rnd, "medium", ...ab(40, 79)), modelWhich10(rnd, "hard", ...ab(50, 89)), modelSum10(rnd, "hard", ...ab(60, 89))]; },
  place2New: (rnd: Rnd): Question[] => { const ab = (lo: number, hi: number) => twoDigit10(rnd, lo, hi, true), [a2, b2] = ab(40, 79), [a3, b3] = ab(50, 89);
    return [newTens10(rnd, "easy", ...ab(40, 79)), sumQ10(rnd, "easy", `${a2} + ${b2} = ___`, a2, b2), tensOnesQ10(rnd, "medium", `How many tens and ones make ${a3} + ${b3}?`, a3, b3),
      forgot10(rnd, "medium", ...ab(50, 89)), digitQ10(rnd, "hard", ...ab(60, 99)), pickSum10(rnd, "hard", ...ab(60, 99))]; },
  sum40: (rnd: Rnd): Question[] => { const ab = () => twoDigit10(rnd, 23, 39, false), [a1, b1] = ab(), [a2, b2] = ab(), [a3, b3] = ab(), [a5, b5] = ab();
    return [sumQ10(rnd, "easy", `${a1} + ${b1} = ___`, a1, b1), tensOnesQ10(rnd, "easy", `How many tens and ones make ${a2} + ${b2}?`, a2, b2), addendQ10(rnd, "medium", `${a3} + ___ = ${a3 + b3}`, a3, a3 + b3),
      pickSum10(rnd, "medium", ...ab()), startQ10(rnd, "hard", `___ + ${b5} = ${a5 + b5}`, b5, a5 + b5), digitQ10(rnd, "hard", ...ab())]; },
  sum40New: (rnd: Rnd): Question[] => { const ab = () => twoDigit10(rnd, 30, 40, true), [a1, b1] = ab(), [a2, b2] = twoDigit10(rnd, 40, 40, true), [a6, b6] = ab();
    return [sumQ10(rnd, "easy", `${a1} + ${b1} = ___`, a1, b1), sumQ10(rnd, "easy", `${a2} + ${b2} = ___`, a2, b2), pickSum10(rnd, "medium", ...ab()), forgot10(rnd, "medium", ...ab()),
      digitQ10(rnd, "hard", ...ab()), addendQ10(rnd, "hard", `${a6} + ___ = ${a6 + b6}`, a6, a6 + b6)]; },
  sum100: (rnd: Rnd): Question[] => { const ab = (lo: number, hi: number) => twoDigit10(rnd, lo, hi, false), [a1, b1] = ab(45, 79), [a3, b3] = ab(55, 99), [a6, b6] = ab(65, 99);
    return [sumQ10(rnd, "easy", `${a1} + ${b1} = ___`, a1, b1), pickSum10(rnd, "easy", ...ab(45, 79)), startQ10(rnd, "medium", `___ + ${b3} = ${a3 + b3}`, b3, a3 + b3),
      greatestSum10(rnd, "medium", fourSums10(rnd, 45, 99, false)), digitQ10(rnd, "hard", ...ab(65, 99)), addendQ10(rnd, "hard", `${a6} + ___ = ${a6 + b6}`, a6, a6 + b6)]; },
  sum100New: (rnd: Rnd): Question[] => { const ab = (lo: number, hi: number) => twoDigit10(rnd, lo, hi, true), [a1, b1] = ab(50, 99), [a2, b2] = ab(100, 100), a6 = notTen(rnd, 21, 79);
    return [sumQ10(rnd, "easy", `${a1} + ${b1} = ___`, a1, b1), sumQ10(rnd, "easy", `${a2} + ${b2} = ___`, a2, b2), pickSum10(rnd, "medium", ...ab(50, 99)),
      greatestSum10(rnd, "medium", fourSums10(rnd, 50, 100, true)), forgot10(rnd, "hard", ...ab(70, 99)), addendQ10(rnd, "hard", `${a6} + ___ = 100`, a6, 100)]; },
  stories2: (rnd: Rnd): Question[] => { const ab = (lo: number, hi: number, n: boolean) => twoDigit10(rnd, lo, hi, n), [a4, b4] = ab(35, 79, rnd() < 0.5);
    return [story10(rnd, "easy", "addTo", ...ab(35, 69, false)), story10(rnd, "easy", "together", ...ab(35, 69, false)), story10(rnd, "medium", "more", ...ab(45, 89, true)),
      story10(rnd, "medium", "three", a4, b4, 10 * int(rnd, 1, 2)), story10(rnd, "hard", "start", ...ab(55, 99, rnd() < 0.7)),
      storySent10(rnd, "hard", pk(rnd, ["more", "change", "start"] as const), ...ab(55, 99, true))]; },
};
const TENS10: IntroPart = { heading: "Adding tens", text: "A ten is 10, not 1. Add tens like ones: count the tens, then say the number they make. To find a missing number of tens, count on by tens from the first number to the total." };
const TENMORE10: IntroPart = { heading: "10 more in your head", text: "10 more is one more ten: the tens digit goes up by one and the ones stay the same. Adding 10 three times is 30 more. If one number is 10 more than another, the other is 10 less." };
const CHART10: IntroPart = { heading: "Adding on the hundred chart", text: "Each box to the right is 1 more; each row down is 10 more. To add ones, move right; to add tens, move down; to add a number with tens and ones, do both. To find a missing start, move back: up for the tens, left for the ones." };
const LINE10: IntroPart = { heading: "Open number lines", text: "Start at the first number. A long jump adds 10 and a short jump adds 1: add up the jumps to know how much is added. To add a number like 24, make 2 jumps of 10 and 4 jumps of 1." };
const BLOCKS10: IntroPart = { heading: "Adding with blocks", text: "Rods are tens and cubes are ones. Put both sets together: count all the rods by tens, then count on all the single cubes. Adding cubes changes the ones; adding rods changes the tens." };
const NEWTEN10: IntroPart = { heading: "A new ten", text: "When the ones make 10 or more, 10 of them make a new ten (10 cubes make a new rod). Count the tens again with the new ten, then the ones that are left. Forgetting the new ten makes the sum 10 too small." };
const BREAK10: IntroPart = { heading: "Break apart to make a ten", text: "Break the number you add into two parts: the first part takes you to the next ten, then add the rest. The two parts together must make the number you add." };
const PLACE10: IntroPart = { heading: "Adding with place value", text: "Add the tens, then the ones, then put them together. If the ones make 10 or more, add that new ten to the tens. To find a missing number or digit, try an answer and check the sum." };
const STORY10: IntroPart = { heading: "Addition stories", text: "Gets more, in all, together and more than mean adding. Find the numbers you know and what you must find. When the start or the change is missing, the blank stands for it, and the total still comes after the =." };
const I10 = {
  addTens: [TENS10, ex("6 tens and 5 tens make 11 tens, **110**; and 110 is 4 tens more than 70.")],
  tenMore: [TENMORE10, ex("10 more than 105 is **115**; 30 more than 85 is **115** too.")],
  chartOnes: [CHART10, ex("From 1, move 9 boxes right to add 9: **10**. From 9, move 9 rows down to add 90: **99**.")],
  chart2: [CHART10, ex("From 1, move 9 rows down and 9 boxes right to add 99: **100**.")],
  addOne: [PLACE10, ex("110 and 5 more: the ones make 5 and the tens stay, so **115**.")],
  addTen: [PLACE10, TENS10, ex("A ten and 105: 105 + 10 = **115**.")],
  line20: [LINE10, ex("From 9, 1 jump of 10 reaches 19, then 2 jumps of 1 reach **21**: 9 + 12 = 21.")],
  line10: [LINE10, ex("From 75, 3 jumps of 10 reach **105**: 75 + 30 = 105.")],
  modelOne: [BLOCKS10, ex("10 rods and 3 cubes, and 4 more cubes: 10 rods and 7 cubes, **107**.")],
  modelTen: [BLOCKS10, ex("9 rods and 6 cubes, and 2 more rods: 11 rods and 6 cubes, **116**.")],
  modelRegroup: [BLOCKS10, NEWTEN10, ex("9 rods and 6 cubes, and 7 more cubes: 13 cubes make a new rod and 3 cubes, so **103**.")],
  breakApart: [BREAK10, ex("96 + 7: break 7 into 4 and 3; 96 + 4 = 100, then 100 + 3 = **103**.")],
  addOneNew: [PLACE10, NEWTEN10, ex("97 + 6: the ones make 13, a new ten; 90 + 13 = **103**.")],
  oneStories: [STORY10, ex("Kai has 98 stamps and gets 5 more: 98 + 5 = **103**.")],
  oneSentences: [STORY10, ex("Kai had some stamps, got 5 more and now has 103: ___ + 5 = 103, and the blank is **98**.")],
  models2: [BLOCKS10, ex("6 rods and 3 cubes, and 5 rods and 4 cubes: 11 rods and 7 cubes, **117**.")],
  place2: [PLACE10, ex("64 + 53: the tens make 110 and the ones make 7, so **117**.")],
  models2New: [BLOCKS10, NEWTEN10, ex("6 rods and 8 cubes, and 4 rods and 5 cubes: 13 cubes make a new rod, so 11 rods and 3 cubes, **113**.")],
  place2New: [PLACE10, NEWTEN10, ex("57 + 48: the ones make 15, a new ten and 5 ones; the tens make 90 and the new ten, 100; so **105**.")],
  sum40: [PLACE10, ex("41 + 37: the tens make 70 and the ones make 8, so **78**.")],
  sum40New: [PLACE10, NEWTEN10, ex("46 + 37: the ones make 13, a new ten; the tens make 70 and the new ten, 80; so **83**.")],
  sum100: [PLACE10, ex("71 + 35: the tens make 100 and the ones make 6, so **106**.")],
  sum100New: [PLACE10, NEWTEN10, ex("67 + 49: the ones make 16, a new ten; the tens make 100 and the new ten, 110; so **116**.")],
  stories2: [STORY10, ex("Kai has 75 stamps and gets 41 more: 75 + 41 = **116**.")],
};

/** The chapters of Topic 10, in course order. */
export const CHAPTERS: GkChapter[] = [
  C("10.1.1", I10.addTens, T10.addTens),
  C("10.2.1", I10.tenMore, T10.tenMore),
  C("10.3.1", I10.chartOnes, T10.chartOnes),
  C("10.3.2", I10.chart2, T10.chart2),
  C("10.3.3", I10.addOne, T10.addOne),
  C("10.3.4", I10.addTen, T10.addTen),
  C("10.4.1", I10.line20, T10.line20),
  C("10.4.2", I10.line10, T10.line10),
  C("10.5.1", I10.modelOne, T10.modelOne),
  C("10.5.2", I10.modelTen, T10.modelTen),
  C("10.6.1", I10.modelRegroup, T10.modelRegroup),
  C("10.6.2", I10.breakApart, T10.breakApart),
  C("10.6.3", I10.addOneNew, T10.addOneNew),
  C("10.6.4", I10.oneStories, T10.oneStories),
  C("10.6.5", I10.oneSentences, T10.oneSentences),
  C("10.7.1", I10.models2, T10.models2),
  C("10.7.2", I10.place2, T10.place2),
  C("10.7.3", I10.models2New, T10.models2New),
  C("10.7.4", I10.place2New, T10.place2New),
  C("10.7.5", I10.sum40, T10.sum40),
  C("10.7.6", I10.sum40New, T10.sum40New),
  C("10.8.1", I10.sum100, T10.sum100),
  C("10.8.2", I10.sum100New, T10.sum100New),
  C("10.9.1", I10.stories2, T10.stories2),
];
