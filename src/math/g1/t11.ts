// Math mode M9, Grade 1 Topic 11 (split from src/math/g1.ts, audit T2: one file per Topic).
// ==== Topic 11: Use Models and Strategies to Subtract Tens (owner, 3 Dec 2026). Kindergarten takes away within 10;
// Grade 1 Topics 1 to 5 subtract within 20, Topic 9 finds 10 less and Topic 10 adds tens. Topic 11 subtracts tens (Common
// Core 1.NBT.C.5 and 1.NBT.C.6): rods crossed out, counting back by 10 on the hundred chart, open number lines jumping
// back, counting up by tens to subtract (fact families), adding and subtracting tens, 10 less in the head, tens taken from
// any two-digit number, and stories (take away, the rest, how many more, the change or the start missing) ====
import type { CountPic } from "../../render/art-count";
import { cap, ex, type GkChapter, int, make, MINUS, NAMES, pick, type Rnd, shuffled } from "../gk";
import type { IntroPart, Level, Question } from "../course";
import { C, hund9, notTen, notWay, noun, numQ, od, ones7, pk, said7, seqOf, sumQ10, td, tens7, tensOnes8, textQ } from "./shared";
import { addendQ10, TIMES10 } from "./t10";

const less11 = (a: number, b: number): CountPic => ({ kind: "blocks", tens: td(a), ones: od(a), away: td(b) });
const back11 = (s: number, k: number): CountPic => ({ kind: "jumps", start: s, steps: Array(k).fill(-10) });
const up11 = (s: number, e: number): CountPic => ({ kind: "jumps", start: s, steps: Array((e - s) / 10).fill(10), end: true });
const sub11 = (a: number, b: number) => `${a} ${MINUS} ${b}`;
/** How tens are taken away: the tens go down, the ones stay. */
function how11(a: number, b: number): string {
  const k = td(a) - td(b), d = a - b;
  if (!od(a)) return `${tens7(td(a))} take away ${tens7(td(b))} leave ${tens7(k)}: ${d}`;
  return `take away ${tens7(td(b))}: ${10 * td(a)} ${MINUS} ${b} = ${10 * k}, and ${od(a) === 1 ? "the 1 one stays" : `the ${od(a)} ones stay`}: ${d}`;
}
/** The likely mistakes of a difference: adding, tens taken as ones, the number of tens, the ones left out, a ten too many or few. */
function diffWrongs(a: number, b: number): [number, string][] {
  const d = a - b, h = cap(how11(a, b)), l: [number, string][] = [[a + b, `That adds. Taking away makes less. ${h}.`], [a - td(b), `${b} is ${tens7(td(b))}: take away ${b}, not ${td(b)}. ${h}.`]];
  if (!od(a)) l.push([td(d), `${td(d)} is the number of tens left: ${tens7(td(d))} is ${d}.`]);
  else l.push([10 * td(d), `You left out the ${ones7(od(a))} of ${a}: they stay. ${h}.`]);
  return l;
}
const near11 = (d: number, h: string): [number, string][] => [[d + 10, `That takes away one ten too few. ${cap(h)}.`], [d - 10, `That takes away one ten too many. ${cap(h)}.`],
  [d + 1, `That is one too many. ${cap(h)}.`], [d - 1, `That is one too few. ${cap(h)}.`]];
/** A difference question ("80 − 30 = ___", a picture, a story): the difference and the first 3 likely mistakes. */
function diffQ11(rnd: Rnd, level: Level, question: string, a: number, b: number, extra: Partial<Question> = {}, more: [number, string][] = []): Question {
  const d = a - b, h = how11(a, b);
  return numQ(level, question, d, [...more, ...shuffled(rnd, diffWrongs(a, b)), ...shuffled(rnd, near11(d, h))], `${d}. ${cap(h)}.`, extra, 100);
}
/** "80 − ___ = 50": the tens taken away (each mistake checked by taking it away). */
function partQ11(rnd: Rnd, level: Level, question: string, a: number, d: number, extra: Partial<Question> = {}): Question {
  const b = a - d, no = (w: number): [number, string] => [w, w === d ? `${d} is what is left. ${a} ${MINUS} ${d} = ${b}, not ${d}.` : `${a} ${MINUS} ${w} = ${a - w}, not ${d}.`];
  return numQ(level, question, b, [d, ...shuffled(rnd, [b + 10, b - 10, td(b)]), b + 1, b - 1].filter((w) => w > 0 && w < a).map(no), `${b}. ${a} ${MINUS} ${b} = ${d}: ${how11(a, b)}. Check: ${d} + ${b} = ${a}.`, extra, 100);
}
/** "___ − 30 = 40": the start (each mistake checked by taking away). */
function startQ11(rnd: Rnd, level: Level, question: string, b: number, d: number, extra: Partial<Question> = {}): Question {
  const a = b + d, no = (w: number): [number, string] => [w, w <= b ? `${w} is too small to take ${b} away and keep ${d}. Add back: ${d} + ${b} = ${a}.` : `${w} ${MINUS} ${b} = ${w - b}, not ${d}.`];
  return numQ(level, question, a, [d, ...shuffled(rnd, [a + 10, a - 10, d + td(b)]), d - b, a + 1].filter((w) => w > 0).map(no), `${a}. Add back what was taken away: ${d} + ${b} = ${a}; and ${sub11(a, b)} = ${d}.`, extra, 100);
}
/** "Which difference is NOT 30?" (three true differences of tens and one a ten off). */
function notDiff11(rnd: Rnd, level: Level, k: number): Question {
  const T = 10 * k, tops = shuffled(rnd, Array.from({ length: 9 - k }, (_, i) => 10 * (k + 1 + i))), [x, y, z, w] = tops;
  const bad = w - T + (w - T === 10 ? 10 : pick(rnd, [10, -10]));
  return notWay(rnd, level, `Which difference is NOT ${T}?`, sub11(w, bad), `${sub11(w, bad)} = ${w - bad}, not ${T}.`,
    [x, y, z].map((a) => [sub11(a, a - T), `${tens7(td(a))} take away ${tens7(td(a) - k)} leave ${tens7(k)}, ${T}.`]));
}

// ---- 11-1: tens with models ----
/** "Count the rods that are not crossed out. What is 70 − 30?" */
const modelDiff11 = (rnd: Rnd, level: Level, a: number, b: number) => diffQ11(rnd, level, `Count the rods that are not crossed out. What is ${sub11(a, b)}?`, a, b, { pic: less11(a, b) },
  od(a) ? [] : [[td(a) - td(b), `That counts the rods: each rod is 10, so ${tens7(td(a) - td(b))} is ${a - b}.`]]);
/** "8 tens − 3 tens = ___ tens" */
function tensLess11(rnd: Rnd, level: Level, p: number, q: number): Question {
  const k = p - q, no = (w: number): [number, string] => [w, `${tens7(p)} take away ${tens7(q)} leave ${tens7(k)}, not ${w}.`];
  return numQ(level, `${tens7(p)} ${MINUS} ${tens7(q)} = ___ tens`, k, [[10 * k, `The blank counts tens: ${10 * k} is ${tens7(k)}.`] as [number, string], [p + q, `${p + q} adds the tens. Take ${tens7(q)} away.`], ...shuffled(rnd, [k + 1, k - 1].map(no))],
    `${k}. ${tens7(p)} take away ${tens7(q)} leave ${tens7(k)}, which is ${10 * k}.`);
}
/** "Which is the same as 70 − 40?" */
function sameAs11(rnd: Rnd, level: Level, p: number, q: number): Question {
  const k = p - q, why = `${tens7(p)} take away ${tens7(q)} leave ${tens7(k)}: ${10 * k}.`;
  return textQ(level, `Which is the same as ${sub11(10 * p, 10 * q)}?`, tens7(k), shuffled(rnd, [[ones7(k), `${ones7(k)} is ${k}, not ${10 * k}. ${why}`], [tens7(p + q), `That adds the tens. ${why}`],
    [tens7(k + 1), `${tens7(k + 1)} is ${10 * k + 10}. ${why}`], ...(k > 1 ? [[tens7(k - 1), `${tens7(k - 1)} is ${10 * k - 10}. ${why}`]] : [])]), `${tens7(k)}. ${why}`);
}

// ---- 11-2: counting back by 10, the hundred chart ----
/** "Count back by 10: 87, 77, 67, ___" */
function backNext11(rnd: Rnd, level: Level, s: number): Question {
  const n = s - 30, l = [s, s - 10, s - 20];
  return numQ(level, `Count back by 10: ${l.join(", ")}, ___`, n, shuffled(rnd, [[n - 1, `Counting back by 10 keeps the ones, ${od(s)}: ${l[2]} ${MINUS} 10 = ${n}.`] as [number, string],
    [n + 1, `Counting back by 10 keeps the ones, ${od(s)}: ${l[2]} ${MINUS} 10 = ${n}.`], [n - 10, `That is two steps back from ${l[2]}: take 10 once.`], [l[2] - 1, `That is 1 less. Each step is 10 less.`]]),
  `${n}. Each number is 10 less: the tens digit goes down by one and the ones stay ${od(s)}.`);
}
/** "Count back by 10: 92, 82, ___, 62, 52" */
function backMid11(rnd: Rnd, level: Level, s: number): Question {
  const n = s - 20;
  return numQ(level, `Count back by 10: ${s}, ${s - 10}, ___, ${s - 30}, ${s - 40}`, n, shuffled(rnd, [[s - 30, `${s - 30} is the number after the blank.`] as [number, string], [n - 1, `The ones stay ${od(s)}: 10 less than ${s - 10} is ${n}.`],
    [n + 1, `The ones stay ${od(s)}: 10 less than ${s - 10} is ${n}.`], [s - 11, `That is 1 less than ${s - 10}. Each step is 10 less.`]]), `${n}. 10 less than ${s - 10} is ${n}, and 10 less than ${n} is ${s - 30}.`);
}
/** "Which rule makes the pattern? 85, 75, 65, 55" */
function rule11(rnd: Rnd, level: Level, s: number): Question {
  const l = seqOf(s, -10, 4), why = `Each number is 10 less than the one before it: ${l[0]}, then ${l[1]}.`;
  return textQ(level, `Which rule makes the pattern? ${l.join(", ")}`, "Subtract 10", shuffled(rnd, [["Add 10", `The numbers go down, so something is taken away. ${why}`], ["Subtract 1", `Only the tens digit changes. ${why}`],
    ["Subtract 20", `${l[0]} ${MINUS} 20 = ${l[0] - 20}, not ${l[1]}. ${why}`], ["Add 1", `The numbers go down. ${why}`]]), `Subtract 10. ${why}`);
}
/** "Start at the shaded number. Count back by 10 three times on the hundred chart. Where do you land?" */
function chartBack11(rnd: Rnd, level: Level, s: number, k: number): Question {
  const n = s - 10 * k, how = `each step back by 10 is one row up: ${said7(seqOf(s - 10, -10, k))}`;
  return numQ(level, `Start at the shaded number. Count back by 10 ${TIMES10[k]} times on the hundred chart. Where do you land?`, n, [[s - k, `That moves ${k} boxes to the left: ${k} less. ${cap(how)}.`] as [number, string],
    [s + 10 * k, `That moves down: counting back moves up. ${cap(how)}.`], ...shuffled(rnd, [[n + 10, `That is one step too few. ${cap(how)}.`], [n - 10, `That is one step too many. ${cap(how)}.`]] as [number, string][]), [n - 1, `${cap(how)}.`]],
  `${n}. ${cap(how)}.`, { pic: hund9([s]) }, 100);
}
/** "Start at 86. Subtract 10 four times. Which number do you get?" */
function backTimes11(rnd: Rnd, level: Level, s: number, k: number): Question {
  const n = s - 10 * k, l = said7(seqOf(s - 10, -10, k));
  return numQ(level, `Start at ${s}. Subtract 10 ${TIMES10[k]} times. Which number do you get?`, n, shuffled(rnd, [[s - k, `Each time takes away 10, not 1: ${l}.`] as [number, string],
    [s - 10, `That takes away 10 only once: ${l}.`], [n + 10, `That takes away 10 only ${k === 2 ? "once" : `${TIMES10[k - 1]} times`}: ${l}.`], [n - 10, `That takes away 10 one time too many: ${l}.`]]),
  `${n}. Take away 10 ${TIMES10[k]} times: ${l}.`);
}
/** "Which list counts back by 10?" */
function whichList11(rnd: Rnd, level: Level, s: number): Question {
  const show = (l: number[]) => l.join(", "), right = seqOf(s, -10, 4);
  return textQ(level, "Which list counts back by 10?", show(right), shuffled(rnd, [[show([...right].reverse()), "That list counts up by 10: the numbers get greater."], [show(seqOf(s, -1, 4)), "That list counts back by 1: only the ones change."],
    [show([s, s - 10, s - 30, s - 40]), `${s - 20} is missing: that list skips a ten.`], [show(seqOf(s, -11, 4)), "That list takes away 11 each time: the ones change too."]]),
  `${show(right)}. Each number is 10 less: the tens digit goes down by one and the ones stay ${od(s)}.`);
}

// ---- 11-3: open number lines, jumping back ----
/** "Which subtraction sentence does the number line show?" (jumps back from s). */
function lineSentBack11(rnd: Rnd, level: Level, s: number, k: number): Question {
  const b = 10 * k, e = s - b, lab = (w: number, z = s - w) => `${sub11(s, w)} = ${z}`, said = `from ${s}, ${k} ${k === 1 ? "jump" : "jumps"} of 10 back take away ${b}: ${e}`;
  return textQ(level, "Which subtraction sentence does the number line show?", lab(b), shuffled(rnd, [[lab(k), `Each jump is 10, not 1: ${said}.`], [lab(b, e + 10), `${sub11(s, b)} is ${e}, not ${e + 10}.`],
    ...(e >= 10 ? [[lab(b + 10), `That is one jump too many: ${said}.`]] : []), ...(s + b < 100 ? [[`${s} + ${b} = ${s + b}`, `The jumps go back: that is taking away. ${cap(said)}.`]] : [])]),
  `${lab(b)}. ${cap(said)}.`, { pic: back11(s, k) });
}
/** "What is 70 − 20? Use the jumps on the number line." */
const lineDiff11 = (rnd: Rnd, level: Level, s: number, k: number) => diffQ11(rnd, level, `What is ${sub11(s, 10 * k)}? Use the jumps on the number line.`, s, 10 * k, { pic: back11(s, k) },
  [[s - k, `Each jump back is 10, not 1. ${cap(how11(s, 10 * k))}.`]]);
/** "Start at 80. Make 3 jumps of 10 back. Where do you end?" */
function lineEndBack11(rnd: Rnd, level: Level, s: number, k: number): Question {
  const e = s - 10 * k, said = `${k} ${k === 1 ? "jump" : "jumps"} of 10 back take away ${10 * k}`;
  return numQ(level, `Start at ${s}. Make ${k} ${k === 1 ? "jump" : "jumps"} of 10 back. Where do you end?`, e, [[s - k, `A jump of 10 takes away 10, not 1: ${said}.`] as [number, string],
    ...(s + 10 * k <= 100 ? [[s + 10 * k, `Jumping back takes away: ${said}.`]] as [number, string][] : []), ...shuffled(rnd, [[e + 10, `That is one jump too few: ${said}.`], [e - 10, `That is one jump too many: ${said}.`]] as [number, string][]), [e + 1, `${cap(said)}.`]],
  `${e}. From ${s}, ${said}: ${e}.`, {}, 100);
}
/** "An open number line starts at 80 and jumps back by 10 to 30. How many jumps of 10 are there?" */
function lineCountBack11(rnd: Rnd, level: Level, s: number, e: number): Question {
  const k = (s - e) / 10, no = (w: number): [number, string] => [w, `${w} ${w === 1 ? "jump" : "jumps"} of 10 back from ${s} ${w === 1 ? "lands" : "land"} on ${s - 10 * w}, not ${e}.`];
  return numQ(level, `An open number line starts at ${s} and jumps back by 10 to ${e}. How many jumps of 10 are there?`, k, [[s - e, `${s - e} is how much the jumps take away; each jump is 10.`] as [number, string], ...shuffled(rnd, [k + 1, k - 1, td(e), k + 2].filter((w) => w > 0 && s - 10 * w >= 0).map(no))],
    `${k}. Count back by tens from ${s}: ${said7(seqOf(s - 10, -10, k))}: ${k} ${k === 1 ? "jump" : "jumps"}.`);
}
/** "Tao starts at 90 on an open number line and jumps back by 10 to 40. Which subtraction sentence did Tao show?" */
function lineWhichBack11(rnd: Rnd, level: Level, s: number, e: number): Question {
  const N = pick(rnd, NAMES), b = s - e, k = b / 10, lab = (w: number) => `${sub11(s, w)} = ${s - w}`;
  return textQ(level, `${N} starts at ${s} on an open number line and jumps back by 10 to ${e}. Which subtraction sentence did ${N} show?`, lab(b), shuffled(rnd, [
    [lab(k), `${N} made ${k} jumps of 10: that takes away ${b}, not ${k}.`], ...(e >= 10 ? [[lab(b + 10), `${sub11(s, b + 10)} lands on ${e - 10}, not ${e}.`]] : []), [lab(b - 10), `${sub11(s, b - 10)} lands on ${e + 10}, not ${e}.`],
    ...(s + b <= 100 ? [[`${s} + ${b} = ${s + b}`, `Jumping back takes away: ${N} ended at ${e}.`]] : [])]),
  `${lab(b)}. ${k} jumps of 10 back take away ${b}: from ${s} to ${e}.`);
}
/** "On an open number line, Mei makes 3 jumps of 10 back and ends at 20. Where did Mei start?" */
function lineStartBack11(rnd: Rnd, level: Level, k: number, e: number): Question {
  const N = pick(rnd, NAMES), s = e + 10 * k, said = `${k} jumps of 10 back take away ${10 * k}, so the start is ${10 * k} more than ${e}`;
  return numQ(level, `On an open number line, ${N} makes ${k} jumps of 10 back and ends at ${e}. Where did ${N} start?`, s, [...(e - 10 * k >= 0 ? [[e - 10 * k, `Jumping back makes the end less than the start: ${said}.`]] as [number, string][] : []),
    [e + k, `Each jump is 10, not 1: ${said}.`], ...shuffled(rnd, [[s + 10, `That is one jump too many: ${said}.`], [s - 10, `That is one jump too few: ${said}.`]] as [number, string][]), [e, `${e} is where ${N} ended: ${said}.`]],
  `${s}. ${cap(said)}: ${e} + ${10 * k} = ${s}.`, {}, 100);
}

// ---- 11-4: think addition (count up by tens), add and subtract tens ----
/** "The jumps count up from 30 to 80. What is 80 − 30?" */
const countUp11 = (rnd: Rnd, level: Level, s: number, e: number) => diffQ11(rnd, level, `The jumps count up from ${s} to ${e}. What is ${sub11(e, s)}?`, e, s, { pic: up11(s, e) },
  [[td(e - s), `${td(e - s)} is the number of jumps; each jump is 10: ${e - s}.`]]);
/** "To find 70 − 40, think 40 + ___ = 70. Which number goes in the blank?" */
function thinkAdd11(rnd: Rnd, level: Level, a: number, b: number): Question {
  const d = a - b, no = (w: number): [number, string] => [w, `${b} + ${w} = ${b + w}, not ${a}.`];
  return numQ(level, `To find ${sub11(a, b)}, think ${b} + ___ = ${a}. Which number goes in the blank?`, d, [[a, `${a} is the total. What do you add to ${b} to make ${a}?`] as [number, string], [td(d), `${td(d)} is the number of tens: ${tens7(td(d))} is ${d}.`],
    ...shuffled(rnd, [d + 10, d - 10, a + b].map(no))], `${d}. ${b} + ${d} = ${a}, so ${sub11(a, b)} = ${d}.`, {}, 100);
}
/** "Which subtraction sentence does the number line show?" (jumps counting up from s to e, both written). */
function lineUpSent11(rnd: Rnd, level: Level, s: number, e: number): Question {
  const d = e - s, k = d / 10, lab = (x: number, y: number, z: number) => `${sub11(x, y)} = ${z}`, said = `the jumps count up ${d} from ${s} to ${e}: ${s} + ${d} = ${e}`;
  return textQ(level, "Which subtraction sentence does the number line show?", lab(e, s, d), shuffled(rnd, [[lab(e, s, k), `There are ${k} jumps, but each jump is 10: ${said}.`], [lab(e, s, d + 10), `${sub11(e, s)} is ${d}, not ${d + 10}: ${said}.`],
    [lab(e, k, e - k), `Each jump is 10, not 1: ${said}.`], ...(d > 10 ? [[lab(e, s, d - 10), `${sub11(e, s)} is ${d}, not ${d - 10}: ${said}.`]] : [])]), `${lab(e, s, d)}. ${cap(said)}.`, { pic: up11(s, e) });
}
/** "Which addition helps you find 90 − 60?" */
function relAdd11(rnd: Rnd, level: Level, a: number, b: number): Question {
  const d = a - b, lab = (x: number, y: number) => `${x} + ${y} = ${x + y}`, why = `${b} and ${d} make ${a}, so ${sub11(a, b)} = ${d}.`;
  return textQ(level, `Which addition helps you find ${sub11(a, b)}?`, lab(b, d), shuffled(rnd, [...(a + b <= 100 ? [[lab(a, b), `That adds the two numbers. ${why}`]] : []), [lab(b, d + 10), `That makes ${a + 10}, not ${a}. ${why}`],
    ...(d !== b ? [[lab(d, d), `That has no ${b} in it. ${why}`]] : []), ...(b + 10 !== a ? [[lab(b, 10), `That makes ${b + 10}, not ${a}. ${why}`]] : []),
    ...(b > 10 ? [[lab(b - 10, d), `That makes ${a - 10}, not ${a}. ${why}`]] : []), ...(d > 10 ? [[lab(b, d - 10), `That makes ${a - 10}, not ${a}. ${why}`]] : [])]), `${lab(b, d)}. ${why}`);
}
/** "Which number goes in both blanks? 70 − ___ = 30 and 30 + ___ = 70" */
function bothBlanks11(rnd: Rnd, level: Level, a: number, c: number): Question {
  const k = a - c, no = (w: number): [number, string] => [w, `${c} + ${w} = ${c + w}, not ${a}.`];
  return numQ(level, `Which number goes in both blanks? ${a} ${MINUS} ___ = ${c} and ${c} + ___ = ${a}`, k, [[a, `${a} is the whole. The blanks are the part taken away.`] as [number, string], [c, `${c} is what is left. ${a} ${MINUS} ${c} = ${k}.`],
    ...shuffled(rnd, [k + 10, k - 10, td(k)].filter((w) => w > 0).map(no))], `${k}. ${sub11(a, k)} = ${c}, and ${c} + ${k} = ${a}.`, {}, 100);
}
/** "Which number sentence is NOT true?" (three facts of one family, one a ten off). */
function notTrue11(rnd: Rnd, level: Level, a: number, b: number): Question {
  const d = a - b, facts = shuffled(rnd, [`${b} + ${d} = ${a}`, `${d} + ${b} = ${a}`, `${sub11(a, b)} = ${d}`, `${sub11(a, d)} = ${b}`]).slice(0, 3), off = pick(rnd, [10, -10]);
  const bad = pick(rnd, [`${sub11(a, b)} = ${d + off}`, `${b} + ${d + off} = ${a}`]);
  return notWay(rnd, level, "Which number sentence is NOT true?", bad, `${b}, ${d} and ${a} make a fact family: ${b} + ${d} = ${a} and ${sub11(a, b)} = ${d}.`, facts.map((f) => [f, `${f}: the three numbers make a fact family.`]));
}
/** "50 + 40 − 30 = ___" or "80 − 50 + 20 = ___" (from left to right). */
function three11(rnd: Rnd, level: Level, a: number, b: number, c: number, plusFirst: boolean): Question {
  const m = plusFirst ? a + b : a - b, r = m - (plusFirst ? c : -c), q = plusFirst ? `${a} + ${b} ${MINUS} ${c} = ___` : `${sub11(a, b)} + ${c} = ___`;
  const how = plusFirst ? `${a} + ${b} = ${m}, then ${sub11(m, c)} = ${r}` : `${sub11(a, b)} = ${m}, then ${m} + ${c} = ${r}`;
  return numQ(level, q, r, shuffled(rnd, [[a + b + c, `That adds all three. Look at the signs: ${how}.`] as [number, string], [m, `You stopped after the first step: ${how}.`],
    [r + 10, `Check each step: ${how}.`], [r - 10, `Check each step: ${how}.`], [a - b - c, `Look at the signs: ${how}.`]]), `${r}. From left to right: ${how}.`, {}, 100);
}
/** "Which has the greatest answer?" (four additions and subtractions of tens with different answers). */
function greatestMix11(rnd: Rnd, level: Level): Question {
  for (;;) {
    const l = Array.from({ length: 4 }, (_, i): [string, number] => { const x = 10 * int(rnd, 3, 9), y = 10 * int(rnd, 1, 4);
      return i % 2 && x + y <= 100 ? [`${x} + ${y}`, x + y] : [sub11(x, y), x - y]; });
    if (new Set(l.map(([, v]) => v)).size < 4 || l.every(([o]) => o.includes(MINUS)) || l.every(([o]) => o.includes("+"))) continue;
    const best = l.reduce((m, x) => (x[1] > m[1] ? x : m));
    return make(level, "Which has the greatest answer?", best[0], l.filter((x) => x !== best).map(([o, v]) => [o, `${o} = ${v}, and ${best[0]} = ${best[1]}: ${v} is less.`]),
      `${best[0]}. ${best[0]} = ${best[1]}, the greatest of the four.`, { shuffle: true });
  }
}

// ---- 11-5: 10 less ----
/** "The blocks show a number. One rod is crossed out. Which number is left?" */
function blocksLess11(rnd: Rnd, level: Level, n: number): Question {
  return numQ(level, "The blocks show a number. One rod is crossed out. Which number is left?", n - 10, shuffled(rnd, [[n - 1, "That takes away a cube: 1 less. A rod is 10."] as [number, string],
    [n, `${n} is all the blocks. Take away the crossed-out rod: 10 less.`], [n - 20, "That takes away two rods. Only one is crossed out."], [n - 11, "That takes away a rod and a cube. The cubes stay."], [n + 10, "That adds a rod. Crossed out means taken away."]]),
  `${n - 10}. The blocks show ${n}; taking away one rod is 10 less: ${n - 10}.`, { pic: { kind: "blocks", tens: td(n), ones: od(n), away: 1 } });
}
/** "In your head: what is 10 less than 64?" */
function headLess11(rnd: Rnd, level: Level, n: number): Question {
  return numQ(level, `In your head: what is 10 less than ${n}?`, n - 10, shuffled(rnd, [[n - 1, `That is 1 less. 10 less: the tens digit goes down by one and the ones stay ${od(n)}.`] as [number, string],
    [n - 11, `That is 11 less: 10 less keeps the ones, ${od(n)}.`], [n + 10, "That is 10 more: 10 less is a smaller number."], [n - 20, "That is 20 less: the tens digit goes down by one only."]]),
  `${n - 10}. The tens digit goes down by one and the ones stay ${od(n)}: ${n - 10}.`);
}
/** "What is 10 less than 7 tens and 3 ones?" */
function placeLess11(rnd: Rnd, level: Level, t: number, o: number): Question {
  const n = 10 * t + o, m = n - 10;
  return numQ(level, `What is 10 less than ${tensOnes8(t, o)}?`, m, shuffled(rnd, [[n - 1, `That is 1 less: ${tensOnes8(t, o - 1)}. 10 less is one ten fewer.`] as [number, string],
    [n, `${n} is the number itself, ${tensOnes8(t, o)}.`], [m - 10, "That is 20 less: 10 less is one ten fewer only."], [n + 10, "That is 10 more: one ten fewer is less."]]),
  `${m}. One ten fewer: ${tensOnes8(t - 1, o)}, ${m}.`);
}
/** "Mei has 58 shells. Kai has 10 fewer shells than Mei. How many shells does Kai have?" */
function fewer11(rnd: Rnd, level: Level, n: number): Question {
  const [A, K] = shuffled(rnd, NAMES), x = noun(rnd);
  return numQ(level, `${A} has ${n} ${x[1]}. ${K} has 10 fewer ${x[1]} than ${A}. How many ${x[1]} does ${K} have?`, n - 10, shuffled(rnd, [[n + 10, `Fewer means less: ${K} has 10 less than ${n}.`] as [number, string],
    [n, `${n} is how many ${A} has. ${K} has 10 fewer.`], [n - 1, "That is 1 fewer: 10 less changes the tens digit."], [n - 20, "That is 20 fewer: 10 less changes the tens digit by one."]]),
  `${n - 10}. ${K} has 10 fewer than ${n}: ${n - 10}.`);
}
/** "10 less than a number is 36. What is 20 less than the number?" */
function twentyLess11(rnd: Rnd, level: Level, m: number): Question {
  const n = m + 10, r = n - 20;
  return numQ(level, `10 less than a number is ${m}. What is 20 less than the number?`, r, shuffled(rnd, [[m, `${m} is 10 less. 20 less is 10 less again.`] as [number, string], [n, `${n} is the number itself: 10 more than ${m}.`],
    [m - 20, `That is 30 less than the number, ${n}.`], [m - 1, `20 less is 10 less than ${m}, not 1 less.`]]), `${r}. The number is ${n} (10 more than ${m}); 20 less than ${n} is ${r}.`);
}
/** "What is 10 less than 30 more than 42?" */
function moreLess11(rnd: Rnd, level: Level, n: number, j: number): Question {
  const up = n + 10 * j, r = up - 10;
  return numQ(level, `What is 10 less than ${10 * j} more than ${n}?`, r, shuffled(rnd, [[up, `${up} is ${10 * j} more than ${n}. Then take 10 away.`] as [number, string], [r - 10, `That takes 10 away twice: ${up} ${MINUS} 10 = ${r}.`],
    [r + 20, `Take 10 away from ${up}, not add it.`], [n - 10, `First ${10 * j} more than ${n}: ${up}. Then 10 less: ${r}.`]]), `${r}. ${10 * j} more than ${n} is ${up}; 10 less than ${up} is ${r}.`, {}, 100);
}

// ---- 11-6: tens from any two-digit number ----
/** "Start at the shaded number. Subtract 30 on the hundred chart. Where do you land?" */
function chartSub11(rnd: Rnd, level: Level, s: number, b: number): Question {
  const n = s - b, how = `subtracting ${b} is ${td(b)} ${td(b) === 1 ? "row" : "rows"} up`;
  return numQ(level, `Start at the shaded number. Subtract ${b} on the hundred chart. Where do you land?`, n, [[s - td(b), `Subtracting ${b} moves ${td(b)} rows up, not ${td(b)} boxes to the left.`] as [number, string],
    ...(s + b <= 100 ? [[s + b, "That moves down: subtracting moves up."]] as [number, string][] : []), ...shuffled(rnd, [[n + 10, `That is one row too few: ${how}.`], [n - 10, `That is one row too many: ${how}.`]] as [number, string][]), [n - 1, `${cap(how)}.`]],
  `${n}. From ${s}, ${how}: ${n}.`, { pic: hund9([s]) }, 100);
}
/** "Which subtraction has a difference of 44?" */
function pickDiff11(rnd: Rnd, level: Level, x: number, y: number): Question {
  const D = x - y, cands: string[][] = [];
  for (const [p, q] of shuffled(rnd, [[x, y + 10], [x, y - 10], [x + 10, y], [x - 10, y], [x, td(y)], [x + 1, y], [x - 1, y]] as [number, number][]))
    if (q >= 1 && p <= 99 && p > q && p - q !== D) cands.push([sub11(p, q), `${sub11(p, q)} = ${p - q}, not ${D}.`]);
  return textQ(level, `Which subtraction has a difference of ${D}?`, sub11(x, y), cands, `${sub11(x, y)}. ${cap(how11(x, y))}.`);
}
/** "Tao says 85 − 30 = 82. What did Tao do wrong?" */
function didWrong11(rnd: Rnd, level: Level, a: number, b: number): Question {
  const N = pick(rnd, NAMES), q = td(b), said = a - q, h = cap(how11(a, b));
  return textQ(level, `${N} says ${sub11(a, b)} = ${said}. What did ${N} do wrong?`, `Took away ${ones7(q)}, not ${tens7(q)}`, shuffled(rnd, [
    ["Nothing: the difference is right", `${sub11(a, b)} = ${a - b}, not ${said}. ${h}.`], [`Added ${b}`, `${a} + ${b} is ${a + b}, not ${said}. ${N} took away ${q}.`],
    [`Took away ${tens7(q + 1)}`, `That would make ${a - b - 10}. ${N} took away ${q}: ${a} ${MINUS} ${q} = ${said}.`]]), `Took away ${ones7(q)}, not ${tens7(q)}. ${h}.`);
}

// ---- 11-7: stories ----
type Story11 = "away" | "rest" | "compare" | "change" | "start";
function storyText11(rnd: Rnd, kind: Story11, a: number, b: number): { text: string; ask: string } {
  const [N, M] = shuffled(rnd, NAMES), x = noun(rnd), d = a - b;
  if (kind === "away") return { text: `${N} has ${a} ${x[1]}. ${N} gives ${b} to ${M}.`, ask: `How many ${x[1]} does ${N} have now?` };
  if (kind === "rest") return { text: `There are ${a} ${x[1]} in a box. ${b} are big and the rest are small.`, ask: `How many ${x[1]} are small?` };
  if (kind === "compare") return { text: `${N} has ${a} ${x[1]}. ${M} has ${b} ${x[1]}.`, ask: `How many more ${x[1]} does ${N} have than ${M}?` };
  if (kind === "change") return { text: `${N} had ${a} ${x[1]}. ${N} gave some away. Now ${N} has ${d} ${x[1]}.`, ask: `How many ${x[1]} did ${N} give away?` };
  return { text: `${N} had some ${x[1]}. ${N} gave ${b} away. Now ${N} has ${d} ${x[1]}.`, ask: `How many ${x[1]} did ${N} have at first?` };
}
/** A subtraction story to solve (a number answer). */
function story11(rnd: Rnd, level: Level, kind: Story11, a: number, b: number): Question {
  const { text, ask } = storyText11(rnd, kind, a, b), q = `${text} ${ask}`;
  if (kind === "change") return partQ11(rnd, level, q, a, a - b);
  if (kind === "start") return startQ11(rnd, level, q, b, a - b);
  const more: [number, string][] = kind === "compare" ? [[a + b, `"How many more" compares: take the smaller number from the greater one, ${sub11(a, b)}.`]]
    : kind === "rest" ? [[a + b, `The ${b} big ones are part of the ${a}: take them away.`]] : [[a + b, "Giving away makes fewer: that is taking away."]];
  return diffQ11(rnd, level, q, a, b, {}, more);
}
/** "Which number sentence matches the story?" (a blank for the missing number). */
function storySent11(rnd: Rnd, level: Level, kind: Story11, a: number, b: number): Question {
  const { text } = storyText11(rnd, kind, a, b), d = a - b;
  const [right, wrongs]: [string, string[][]] = kind === "start" ? [`___ ${MINUS} ${b} = ${d}`, [...(d > b ? [[`${sub11(d, b)} = ___`, `${d} is how many are left at the end, not at first.`]] : []),
      [`___ + ${b} = ${d}`, "Giving away is taking away, not adding."], [`___ ${MINUS} ${td(b)} = ${d}`, `${b} were given away, not ${td(b)}.`], [`___ ${MINUS} ${b} = ${d + 10}`, `At the end there are ${d}, not ${d + 10}.`],
      ...(b > d ? [[`${sub11(b, d)} = ___`, `The blank is the number at first, before ${b} were given away.`]] : [])]]
    : kind === "change" ? [`${a} ${MINUS} ___ = ${d}`, [[`${a} + ${d} = ___`, `Giving away is taking away, not adding: ${a} at first, ${d} at the end.`], [`${a} + ___ = ${d}`, "Giving away is taking away, not adding."],
      [`___ ${MINUS} ${d} = ${a}`, `${a} is the number at first: it comes first.`]]]
    : [`${sub11(a, b)} = ___`, [[`${a} + ${b} = ___`, kind === "compare" ? "How many more: take the smaller number from the greater one." : kind === "rest" ? "The big ones are part of the box: take them away." : "Giving away is taking away, not adding."],
      [`___ ${MINUS} ${b} = ${a}`, `${a} is the whole: it comes first, and the blank is what is left.`], [`${sub11(a, td(b))} = ___`, `${b} is ${tens7(td(b))}, not ${ones7(td(b))}.`]]];
  const why = { away: `${b} given away from ${a}: the blank is how many are left.`, rest: `Take the ${b} big ones from ${a}: the blank is how many are small.`, compare: `Take the smaller number from the greater one: the blank is how many more.`,
    change: `${a} at first, ${d} at the end: the blank is how many were given away.`, start: `The blank is the number at first; ${b} given away leave ${d}.` }[kind];
  return textQ(level, `${text} Which number sentence matches the story?`, right, shuffled(rnd, wrongs.filter(([o]) => o !== right)), `${right}. ${why}`);
}

const T11 = {
  subTens: (rnd: Rnd): Question[] => { const tt = (lo: number, hi: number): [number, number] => { const a = 10 * int(rnd, lo, hi); return [a, 10 * int(rnd, 1, td(a) - 1)]; };
    const p = int(rnd, 4, 8), q = int(rnd, 1, p - 1), r = int(rnd, 5, 9), [a3, b3] = tt(5, 9), [a5, b5] = tt(6, 9);
    return [modelDiff11(rnd, "easy", ...tt(4, 7)), tensLess11(rnd, "easy", p, q), sameAs11(rnd, "medium", r, int(rnd, 2, r - 1)), partQ11(rnd, "medium", `${a3} ${MINUS} ___ = ${a3 - b3}`, a3, a3 - b3),
      startQ11(rnd, "hard", `___ ${MINUS} ${b5} = ${a5 - b5}`, b5, a5 - b5), notDiff11(rnd, "hard", int(rnd, 2, 5))]; },
  backTen: (rnd: Rnd): Question[] => [backNext11(rnd, "easy", notTen(rnd, 41, 79)), chartBack11(rnd, "easy", int(rnd, 41, 89), int(rnd, 2, 3)), backMid11(rnd, "medium", notTen(rnd, 51, 99)),
    rule11(rnd, "medium", notTen(rnd, 45, 99)), backTimes11(rnd, "hard", notTen(rnd, 61, 99), int(rnd, 3, 4)), whichList11(rnd, "hard", notTen(rnd, 61, 99))],
  lineBack: (rnd: Rnd): Question[] => { const s6 = 10 * int(rnd, 7, 9), e6 = s6 - 10 * int(rnd, 3, 5), k6 = int(rnd, 3, 5), s4 = 10 * int(rnd, 6, 9);
    return [lineSentBack11(rnd, "easy", 10 * int(rnd, 5, 8), int(rnd, 2, 3)), lineDiff11(rnd, "easy", 10 * int(rnd, 5, 8), int(rnd, 2, 3)), lineEndBack11(rnd, "medium", 10 * int(rnd, 6, 9), int(rnd, 2, 4)),
      lineCountBack11(rnd, "medium", s4, s4 - 10 * int(rnd, 2, 4)), lineWhichBack11(rnd, "hard", s6, e6), lineStartBack11(rnd, "hard", k6, 10 * int(rnd, 1, 9 - k6))]; },
  lineThink: (rnd: Rnd): Question[] => { const s1 = 10 * int(rnd, 1, 4), s3 = 10 * int(rnd, 2, 5), a2 = 10 * int(rnd, 5, 8), a4 = 10 * int(rnd, 6, 9), a5 = 10 * int(rnd, 6, 9), a6 = 10 * int(rnd, 6, 9);
    const b6 = (() => { for (;;) { const b = 10 * int(rnd, 1, td(a6) - 1); if (2 * b !== a6) return b; } })();
    return [countUp11(rnd, "easy", s1, s1 + 10 * int(rnd, 2, 4)), thinkAdd11(rnd, "easy", a2, 10 * int(rnd, 1, td(a2) - 2)), lineUpSent11(rnd, "medium", s3, s3 + 10 * int(rnd, 2, 4)),
      relAdd11(rnd, "medium", a4, 10 * int(rnd, 2, td(a4) - 1)), bothBlanks11(rnd, "hard", a5, 10 * int(rnd, 1, td(a5) - 2)), notTrue11(rnd, "hard", a6, b6)]; },
  addSub: (rnd: Rnd): Question[] => { const x = 10 * int(rnd, 2, 6), y = 10 * int(rnd, 1, 9 - td(x)), a2 = 10 * int(rnd, 5, 8), b2 = 10 * int(rnd, 1, td(a2) - 1), a3 = 10 * int(rnd, 6, 9), b3 = 10 * int(rnd, 2, td(a3) - 2);
    const a4 = 10 * int(rnd, 6, 9), d4 = 10 * int(rnd, 1, td(a4) - 2), plus = rnd() < 0.5;
    const [p, q, r] = plus ? (() => { const u = 10 * int(rnd, 3, 6), v = 10 * int(rnd, 2, 9 - td(u)); return [u, v, 10 * int(rnd, 1, td(u + v) - 2)]; })()
      : (() => { const u = 10 * int(rnd, 6, 9), v = 10 * int(rnd, 1, td(u) - 2); return [u, v, 10 * int(rnd, 1, 9 - td(u - v))]; })();
    return [sumQ10(rnd, "easy", `${x} + ${y} = ___`, x, y), diffQ11(rnd, "easy", `${sub11(a2, b2)} = ___`, a2, b2), addendQ10(rnd, "medium", `${b3} + ___ = ${a3}`, b3, a3),
      partQ11(rnd, "medium", `${a4} ${MINUS} ___ = ${d4}`, a4, d4), three11(rnd, "hard", p, q, r, plus), greatestMix11(rnd, "hard")]; },
  tenLess: (rnd: Rnd): Question[] => { const n6 = notTen(rnd, 21, 59);
    return [blocksLess11(rnd, "easy", notTen(rnd, 31, 69)), headLess11(rnd, "easy", notTen(rnd, 21, 79)), placeLess11(rnd, "medium", int(rnd, 3, 8), int(rnd, 1, 9)),
      fewer11(rnd, "medium", notTen(rnd, 31, 89)), twentyLess11(rnd, "hard", notTen(rnd, 31, 79)), moreLess11(rnd, "hard", n6, int(rnd, 2, Math.min(4, 9 - td(n6))))]; },
  subMixed: (rnd: Rnd): Question[] => { const any = (lo: number, hi: number): [number, number] => { const a = notTen(rnd, lo, hi); return [a, 10 * int(rnd, 2, td(a) - 1)]; };
    const a1 = 10 * int(rnd, 5, 9), b1 = 10 * int(rnd, 1, td(a1) - 1), s2 = int(rnd, 41, 89), [a3, b3] = any(51, 89), d5 = notTen(rnd, 21, 59), b5 = 10 * int(rnd, 2, Math.min(4, 9 - td(d5)));
    return [diffQ11(rnd, "easy", `${sub11(a1, b1)} = ___`, a1, b1), chartSub11(rnd, "easy", s2, 10 * int(rnd, 2, td(s2 - 1) - 1)), diffQ11(rnd, "medium", `${sub11(a3, b3)} = ___`, a3, b3),
      pickDiff11(rnd, "medium", ...any(51, 99)), startQ11(rnd, "hard", `___ ${MINUS} ${b5} = ${d5}`, b5, d5), didWrong11(rnd, "hard", ...any(61, 99))]; },
  stories: (rnd: Rnd): Question[] => { const tt = (lo: number, hi: number): [number, number] => { const a = 10 * int(rnd, lo, hi); return [a, 10 * int(rnd, 1, td(a) - 1)]; };
    const any = (lo: number, hi: number): [number, number] => { const a = notTen(rnd, lo, hi); return [a, 10 * int(rnd, 2, td(a) - 1)]; };
    return [story11(rnd, "easy", "away", ...tt(5, 8)), story11(rnd, "easy", "rest", ...tt(5, 8)), story11(rnd, "medium", "compare", ...tt(6, 9)),
      storySent11(rnd, "medium", pk(rnd, ["away", "rest", "compare", "change", "start"] as const), ...tt(6, 9)), story11(rnd, "hard", "change", ...any(61, 99)), story11(rnd, "hard", "start", ...any(61, 99))]; },
};
const SUBTENS11: IntroPart = { heading: "Taking away tens", text: "A rod is a ten. To take away tens, cross out rods and count the rods that are left by tens. Take away tens like ones: count the tens, then say the number they make. To find a missing number, add back what was taken away." };
const BACK11: IntroPart = { heading: "Counting back by 10", text: "Each step back takes away 10: the tens digit goes down by one and the ones stay the same. On the hundred chart, one row up is 10 less. A list that counts back by 10 never skips a ten." };
const LINEBACK11: IntroPart = { heading: "Jumping back", text: "On an open number line, start at the first number and make one jump back (to the left) for each ten you take away. Where you land is the difference. To find the start, jump forward again." };
const THINK11: IntroPart = { heading: "Think addition", text: "To subtract, count up: start at the number you take away and jump by tens to the greater number. The tens you jumped are the difference. Addition and subtraction with the same three numbers make a fact family." };
const MIX11: IntroPart = { heading: "Add or subtract tens", text: "Look at the sign first: + puts tens together and − takes tens away. With three numbers, work from left to right, one step at a time." };
const LESS11: IntroPart = { heading: "10 less in your head", text: "10 less is one ten fewer: the tens digit goes down by one and the ones stay the same. 10 fewer means 10 less. 20 less is 10 less two times." };
const ANY11: IntroPart = { heading: "Tens from any number", text: "Take tens away from the tens only: the ones stay the same. On the hundred chart, move up one row for each ten. To check, add the tens back." };
const STORY11: IntroPart = { heading: "Subtraction stories", text: "Gives away, the rest and how many more mean subtracting. Find the whole and the part you know. When the start is missing, add back what was given away; the blank stands for the missing number." };
const I11 = {
  subTens: [SUBTENS11, ex("12 tens take away 5 tens leave 7 tens: 120 − 50 = **70**.")],
  backTen: [BACK11, ex("Count back by 10 from 117: 117, 107, **97**, 87.")],
  lineBack: [LINEBACK11, ex("From 110, 4 jumps of 10 back land on **70**: 110 − 40 = 70.")],
  lineThink: [THINK11, ex("To find 110 − 60, count up from 60 by tens to 110: 5 jumps, so **50**.")],
  addSub: [MIX11, ex("110 − 40 = **70**; check it: 40 and 70 make 110.")],
  tenLess: [LESS11, ex("10 less than 115 is **105**, and 20 less is **95**.")],
  subMixed: [ANY11, ex("117 − 30: take 3 tens from the 11 tens; the 7 ones stay, so **87**.")],
  stories: [STORY11, ex("Kai has 110 stamps and gives 40 away: 110 − 40 = **70** are left.")],
};

/** The chapters of Topic 11, in course order. */
export const CHAPTERS: GkChapter[] = [
  C("11.1.1", I11.subTens, T11.subTens),
  C("11.2.1", I11.backTen, T11.backTen),
  C("11.3.1", I11.lineBack, T11.lineBack),
  C("11.4.1", I11.lineThink, T11.lineThink),
  C("11.4.2", I11.addSub, T11.addSub),
  C("11.5.1", I11.tenLess, T11.tenLess),
  C("11.6.1", I11.subMixed, T11.subMixed),
  C("11.7.1", I11.stories, T11.stories),
];
