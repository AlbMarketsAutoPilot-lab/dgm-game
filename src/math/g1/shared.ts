// Math mode M9, Grade 1: what several Topics share (split from src/math/g1.ts, audit T2).
import { addQ, cap, ex, four, type GkChapter, int, isAre, make, many, MINUS, NAMES, type Noun, NOUN, numberWord, of, onFrom, pick, type Rnd, sentencePick, sentencePickSub, shuffled, type Story, STORY_THINGS, subQ, W } from "../gk";
import type { CountPic, Thing } from "../../render/art-count";
import type { IntroPart, Level, Question } from "../course";
import type { Coin } from "../../render/art-time";

/** Why a wrong number does not fit in a subtraction. Numbers below 0 come only in Grade 5 Topic 17, so never write one here. */
export const minusWhy = (o: number, k: number, r: number): string => (k > o ? `You cannot take ${k} away from ${o}.` : `${o} ${MINUS} ${k} = ${o - k}, not ${r}.`);

// ---- Grade 1 levels: sums easy 3 to 6, medium 5 to 8, hard 7 to 10 ----
/** Two parts (each at least 1) whose sum grows with the level (easy 4 to 7, medium 6 to 9, hard 8 to 10: above Kindergarten's
 * 2 to 6, 4 to 8, 6 to 10); `five`: each part at most 5 (pictures of two groups). */
export function lp1(rnd: Rnd, i: number, five = false): [number, number] {
  const [lo, hi] = [[4, 7], [6, 9], [8, 10]][Math.floor(i / 2)];
  for (;;) { const s = int(rnd, lo, hi), a = int(rnd, 1, s - 1), b = s - a; if (!five || (a <= 5 && b <= 5)) return [a, b]; }
}
/** A start and the number taken away (start 3 to 10 by level). */
export const sk1 = (rnd: Rnd, i: number, five = false): [number, number] => { const [r, k] = lp1(rnd, i, five); return [r + k, k]; };
/** A thing of a story: from the pictures' things when the story has a picture, else any. */
export const noun = (rnd: Rnd, t?: Thing): Noun => (t ? NOUN[t] : pick(rnd, STORY_THINGS));
const it = (n: number, [s, p]: Noun) => (n === 1 ? s : p);
const birds = (n: number) => `${n} ${n === 1 ? "bird" : "birds"}`;

/** Grade 1 story sentences only (pedagogical rule 6: Grade 1 never reuses Kindergarten's story sentences). `form`: which
 * sentence (by the question's place, so a quiz mixes them; rule 8); `t`: the thing of the story's picture. */
export const formOf = <T>(rnd: Rnd, list: T[], form?: number): T => (form === undefined ? pick(rnd, list) : list[form % list.length]);
/** "Add to" stories, result unknown. */
export function addStory(rnd: Rnd, a: number, b: number, t?: Thing, form?: number): Story {
  const [N, M] = shuffled(rnd, NAMES), x = noun(rnd, t);
  const forms: Story[] = [
    { q: `${N} has ${of(a, x)}. ${M} gives ${N} ${b} more. How many ${x[1]} does ${N} have now?`, first: `what ${N} had`, second: `the ${b} ${M} gave` },
    { q: `There ${isAre(a)} ${of(a, x)} in a box. ${N} puts in ${b} more. How many ${x[1]} are in the box now?`, first: "what was in the box", second: `the ${b} more` },
  ];
  if (!t) forms.push({ q: `There ${isAre(a)} ${birds(a)} on a branch. ${b} more ${b === 1 ? "bird flies" : "birds fly"} to the branch. How many birds are on the branch now?`, first: "the birds on the branch", second: `the ${b} more` });
  return formOf(rnd, forms, form);
}
/** "Put together" stories, total unknown. */
export function togetherStory(rnd: Rnd, a: number, b: number, form?: number): Story {
  const N = pick(rnd, NAMES), x = noun(rnd);
  return formOf(rnd, [
    { q: `${N} has ${a} big ${it(a, x)} and ${b} small ${it(b, x)}. How many ${x[1]} does ${N} have in all?`, first: "the big ones", second: "the small ones" },
    { q: `${of(a, x)} ${isAre(a)} on the table and ${b} ${isAre(b)} on the shelf. How many ${x[1]} are there in all?`, first: "the ones on the table", second: "the ones on the shelf" },
    { q: `${N} hangs ${a} red ${a === 1 ? "lantern" : "lanterns"} and ${b} yellow ${b === 1 ? "lantern" : "lanterns"}. How many lanterns does ${N} hang in all?`, first: "the red ones", second: "the yellow ones" },
  ], form);
}
/** "Take from" stories, result unknown. */
export function fromStory(rnd: Rnd, n: number, k: number, t?: Thing, form?: number): Story {
  const [N, M] = shuffled(rnd, NAMES), x = noun(rnd, t);
  const forms: Story[] = [{ q: `${N} has ${of(n, x)}. ${N} loses ${k}. How many ${x[1]} does ${N} have left?`, first: `how many ${N} had`, second: `how many ${N} lost` }];
  if (!t || t === "mooncake") forms.push({ q: `${N} makes ${n} mooncakes. ${M} eats ${k}. How many mooncakes are left?`, first: `the mooncakes ${N} made`, second: `the ones ${M} ate` });
  if (!t) forms.push({ q: `There are ${birds(n)} on a branch. ${k} ${k === 1 ? "flies" : "fly"} away. How many birds are on the branch now?`, first: "how many birds there were", second: `how many flew away` });
  if (t && t !== "mooncake") forms.push({ q: `${N} has ${of(n, x)}. ${N} gives ${M} ${k} of them. How many ${x[1]} does ${N} keep?`, first: `how many ${N} had`, second: `the ${k} ${N} gave` });
  return formOf(rnd, forms, form);
}
/** "Take apart" stories, one part unknown (Grade 1 sentences). */
export function apartStory(rnd: Rnd, n: number, k: number): Story {
  const N = pick(rnd, NAMES), x = noun(rnd);
  return { q: `${N} has ${of(n, x)}: ${k} ${k === 1 ? "is" : "are"} big and the others are small. How many small ${x[1]} does ${N} have?`, first: `all ${N}'s ${x[1]}`, second: "the big ones" };
}

/** "Add to" with the change unknown: how many were added? (the start a, the end s) */
export function changeQ(rnd: Rnd, level: Level, a: number, b: number, hi = 10): Question {
  const s = a + b, [N] = shuffled(rnd, NAMES), x = noun(rnd), opts = four(rnd, b, 0, hi);
  const q = pick(rnd, [
    `${N} has ${of(a, x)}. ${N} gets some more. Now ${N} has ${s}. How many ${x[1]} did ${N} get?`,
    `There ${isAre(a)} ${of(a, x)} in a box. ${N} puts in some more. Now there are ${s}. How many ${x[1]} did ${N} put in?`,
    `There ${isAre(a)} ${birds(a)} on a branch. Some more fly to the branch. Now there are ${s} birds. How many birds flew to the branch?`,
  ]);
  const on = `count on from ${a} to ${s}: ${onFrom(a, b)}`;
  return make(level, q, String(b), opts.filter((o) => o !== b).map((o) => [String(o),
    o === s ? `${s} is how many there are at the end. To find how many were added, ${on}.` : o === a ? `${a} is how many there were at first. To find how many were added, ${on}.`
      : `${a} and ${o} make ${a + o}, not ${s}. ${cap(on)}.`]),
  `${b}. ${cap(on)}: that is ${b} ${b === 1 ? "number" : "numbers"}. ${a} + ${b} = ${s}.`, { shuffle: true });
}
/** "Put together" with one part unknown: "Mei and Tao have 9 shells in all. Mei has 4. How many shells does Tao have?" */
export function addendStory(rnd: Rnd, level: Level, a: number, b: number, hi = 10): Question {
  const s = a + b, [N, M] = shuffled(rnd, NAMES), x = noun(rnd), opts = four(rnd, b, 0, hi);
  return make(level, `${N} and ${M} have ${s} ${x[1]} in all. ${N} has ${a}. How many ${x[1]} does ${M} have?`, String(b), opts.filter((o) => o !== b).map((o) => [String(o),
    o === s ? `${s} is how many they have together. Take away ${N}'s ${a} to find ${M}'s.` : o === a ? `${a} is how many ${N} has. Find ${M}'s part: ${a} and ___ make ${s}.`
      : `${a} and ${o} make ${a + o}, not ${s}.`]),
  `${b}. ${a} and ${b} make ${s}: count on from ${a}, ${onFrom(a, b)}. ${s} ${MINUS} ${a} = ${b}.`, { shuffle: true });
}

// ---- Grade 1 forms (pedagogical rules 2 and 3: 1.OA.1 unknowns in all positions, 1.OA.7 the equal sign, 1.OA.8 the unknown
// anywhere in an equation; the up-to-10 chapters use these instead of Kindergarten's forms) ----
/** "Which number sentence matches the picture?" with the total first ("9 = 4 + 5"; the turned-around sentence is never offered). */
export function eqPick(rnd: Rnd, level: Level, question: string, a: number, b: number, pic: CountPic, op: "+" | "−", hi = 10): Question {
  const t = (z: number, x: number, y: number) => `${z} = ${x} ${op === "+" ? "+" : MINUS} ${y}`, val = (x: number, y: number) => (op === "+" ? x + y : x - y);
  const z = val(a, b), right = t(z, a, b), seen = new Set([right, op === "+" ? t(z, b, a) : t(b, a, z)]), wrong: [string, string][] = [];
  const tries: [number, number, number][] = shuffled(rnd, [[z, a, b + 1], [z, a + 1, b], [z + 1, a, b], [z - 1, a, b], [z, a, b - 1], [z, a - 1, b], [z, a + 1, b + (op === "+" ? -1 : 1)], [z + 2, a, b]]);
  for (const [w, x, y] of tries) {
    const s = t(w, x, y);
    if (wrong.length === 3 || x < 1 || y < 1 || w < 0 || x > hi || y > hi || seen.has(s) || (op === "−" && y >= x)) continue;
    seen.add(s);
    wrong.push([s, val(x, y) !== w ? `${x} ${op === "+" ? "+" : MINUS} ${y} ${op === "+" ? "makes" : "leaves"} ${val(x, y)}, not ${w}.` : `That is true, but the picture shows ${a} ${op === "+" ? "and" : "take away"} ${b}.`]);
  }
  return make(level, question, right, wrong, `${right}. The picture shows ${a} ${op === "+" ? "and" : "take away"} ${b}: ${a} ${op === "+" ? "+" : MINUS} ${b} = ${z}, and ${z} is the same as ${a} ${op === "+" ? "+" : MINUS} ${b}.`, { pic });
}
/** "6 = ___ − 3" */
export function leftWhole(rnd: Rnd, level: Level, n: number, k: number, hi = 10): Question {
  const r = n - k, opts = four(rnd, n, 0, Math.max(hi, n + 2));
  return make(level, `${r} = ___ ${MINUS} ${k}`, String(n), opts.filter((o) => o !== n).map((o) => [String(o), o < k ? `You cannot take ${k} away from ${o}.` : minusWhy(o, k, r)]),
    `${n}. ${n} ${MINUS} ${k} = ${r}: ${r} and the ${k} taken away make ${n}.`, { shuffle: true });
}
/** Start unknown (1.OA.1): "Mei had some shells. Tao gave Mei 3 more. Now Mei has 9. How many shells did Mei have at first?" */
export function startAdd(rnd: Rnd, level: Level, a: number, b: number, hi = 10): Question {
  const s = a + b, [N, M] = shuffled(rnd, NAMES), x = noun(rnd), opts = four(rnd, a, 0, hi);
  const q = rnd() < 0.5 ? `${N} had some ${x[1]}. ${M} gave ${N} ${b} more. Now ${N} has ${s}. How many ${x[1]} did ${N} have at first?`
    : `Some birds sat on a branch. ${b} more ${b === 1 ? "bird flew" : "birds flew"} to the branch. Now there are ${s} birds. How many birds were there at first?`;
  return make(level, q, String(a), opts.filter((o) => o !== a).map((o) => [String(o),
    o === s ? `${s} is how many there are now. Take away the ${b} that came: ${s} ${MINUS} ${b} = ${a}.` : o === b ? `${b} is how many came. Find how many were there before: ${s} ${MINUS} ${b} = ${a}.` : `${o} + ${b} = ${o + b}, not ${s}.`]),
  `${a}. ${a} + ${b} = ${s}, so at first there were ${s} ${MINUS} ${b} = ${a}.`, { shuffle: true });
}
/** Start unknown, take from: "Mei had some stickers. Mei gave 3 to Tao. Now Mei has 5. How many stickers did Mei have at first?" */
export function startSub(rnd: Rnd, level: Level, n: number, k: number, hi = 10): Question {
  const r = n - k, [N, M] = shuffled(rnd, NAMES), x = noun(rnd), opts = four(rnd, n, 0, Math.max(hi, n + 2));
  return make(level, `${N} had some ${x[1]}. ${N} gave ${k} to ${M}. Now ${N} has ${r}. How many ${x[1]} did ${N} have at first?`, String(n), opts.filter((o) => o !== n).map((o) => [String(o),
    o === r ? `${r} is how many ${N} has now. Add back the ${k} given away: ${r} + ${k} = ${n}.` : o === k ? `${k} is how many ${N} gave away. Add what is left: ${r} + ${k} = ${n}.` : o === r - k ? `You took away again. Add back what was given away: ${r} + ${k} = ${n}.` : minusWhy(o, k, r)]),
  `${n}. ${N} has ${r} left after giving ${k} away, so at first ${N} had ${r} + ${k} = ${n}.`, { shuffle: true });
}
/** "How many jumps forward from 4 to 9 on the number line?" (the change unknown on a number line) */
export function lineJumps(rnd: Rnd, level: Level, from: number, to: number, hi = 10): Question {
  const d = Math.abs(to - from), back = to < from, opts = four(rnd, d, 0, hi);
  return make(level, `How many jumps ${back ? "back" : "forward"} from ${from} to ${to} on the number line?`, String(d), opts.filter((o) => o !== d).map((o) => [String(o),
    o === to ? `${to} is where you land, not how many jumps.` : o === from ? `${from} is where you start, not how many jumps.` : back && o > from ? `You cannot jump back ${o} from ${from}: there are only ${from} jumps to 0.` : `From ${from}, ${o} ${o === 1 ? "jump" : "jumps"} ${back ? "back" : "forward"} land on ${back ? from - o : from + o}, not ${to}.`]),
  `${d}. From ${from}, jump ${back ? "back" : "forward"} one at a time until you reach ${to}: that is ${d} ${d === 1 ? "jump" : "jumps"}. ${back ? `${from} ${MINUS} ${d} = ${to}` : `${from} + ${d} = ${to}`}.`, { shuffle: true, pic: hopsPic(from, 0, false, hi) });
}

/** Compare stories: how many more / fewer (d = big − small), or the bigger or smaller number unknown. */
export function cmpStory(rnd: Rnd, level: Level, big: number, small: number, kind: "more" | "fewer"): Question {
  const d = big - small, [N, M] = shuffled(rnd, NAMES), x = noun(rnd), lanterns = rnd() < 0.3, opts = four(rnd, d, 0, 9);
  const lan = (n: number, c: string) => `${n} ${c} ${n === 1 ? "lantern" : "lanterns"}`;
  let q: string, bigIs: string, smallIs: string;
  if (lanterns) {
    const [p, r] = kind === "more" ? [big, small] : [small, big];
    q = `There ${isAre(p)} ${lan(p, "red")} and ${lan(r, "yellow")}. How many ${kind} red lanterns are there than yellow lanterns?`;
    [bigIs, smallIs] = kind === "more" ? ["how many red lanterns there are", "how many yellow lanterns there are"] : ["how many yellow lanterns there are", "how many red lanterns there are"];
  } else if (kind === "more") {
    q = `${N} has ${of(big, x)}. ${M} has ${of(small, x)}. How many more ${x[1]} does ${N} have than ${M}?`; [bigIs, smallIs] = [`how many ${N} has`, `how many ${M} has`];
  } else {
    q = `${N} has ${of(small, x)}. ${M} has ${of(big, x)}. How many fewer ${x[1]} does ${N} have than ${M}?`; [bigIs, smallIs] = [`how many ${M} has`, `how many ${N} has`];
  }
  const on = `count on from ${small} to ${big}: ${onFrom(small, d)}`;
  return make(level, q, String(d), opts.filter((o) => o !== d).map((o) => [String(o),
    o === big ? `${big} is ${bigIs}. To compare, ${on}.` : o === small ? `${small} is ${smallIs}. To compare, ${on}.` : o === big + small ? `You added. To compare, ${on}.` : `Not ${o}. ${cap(on)}: that is ${d} ${d === 1 ? "number" : "numbers"}.`]),
  `${d}. Match them one to one: ${d} ${d === 1 ? "is" : "are"} left over. Or ${on}. ${big} ${MINUS} ${small} = ${d}.`, { shuffle: true });
}
/** "Mei has 4 shells. Tao has 3 more shells than Mei. How many shells does Tao have?" (or 3 fewer) */
export function cmpUnknown(rnd: Rnd, level: Level, a: number, d: number, kind: "more" | "fewer", hi = 10): Question {
  const [N, M] = shuffled(rnd, NAMES), x = noun(rnd), r = kind === "more" ? a + d : a - d, opts = four(rnd, r, 0, hi);
  const how = kind === "more" ? `${M} has ${d} more than ${N}'s ${a}: ${a} + ${d} = ${r}` : `${M} has ${d} fewer than ${N}'s ${a}: ${a} ${MINUS} ${d} = ${r}`;
  return make(level, `${N} has ${of(a, x)}. ${M} has ${d} ${kind} ${it(d, x)} than ${N}. How many ${x[1]} does ${M} have?`, String(r), opts.filter((o) => o !== r).map((o) => [String(o),
    o === a ? `${a} is how many ${N} has. ${cap(how)}.` : o === d ? `${d} is how many ${kind}, not how many ${M} has. ${cap(how)}.`
      : o === (kind === "more" ? a - d : a + d) ? `${M} has ${kind}, not ${kind === "more" ? "fewer" : "more"}. ${cap(how)}.` : `Not ${o}. ${cap(how)}.`]),
  `${r}. ${cap(how)}.`, { shuffle: true });
}

/** Compare two-digit numbers: why `x` is greater than `y` (the tens first, then the ones). */
const tensOf = (n: number) => `${Math.floor(n / 10)} ${Math.floor(n / 10) === 1 ? "ten" : "tens"}`;
export function whyGreater(x: number, y: number): string {
  const [g, l] = x > y ? [x, y] : [y, x];
  return Math.floor(g / 10) !== Math.floor(l / 10) ? `${g} has ${tensOf(g)} and ${l} has ${tensOf(l)}, so ${g} is greater`
    : `${g} and ${l} both have ${tensOf(g)}, and ${g % 10} ones is more than ${l % 10}, so ${g} is greater`;
}

// ---- Introductions (examples use numbers past 10, or 13 and 31, which no question uses) ----
/** Grade 1's addition sentences part: its example (20 + 3 = 23) is past every Grade 1 question. */
export const SENT1: IntroPart = { heading: "Addition sentences", text: "An addition sentence shows adding with numbers: 20 + 3 = 23 says that 20 and 3 make 23. The + means put together; the = means makes." };
/** Grade 1 parts for the Grade 1 forms (pedagogical rules 2 and 5; examples past every question). */
export const EQ1: IntroPart = { heading: "The equal sign", text: "The = means both sides are the same. The total can come first: 23 = 20 + 3. A missing number can be in any place: find the number that makes both sides the same." };
export const START1: IntroPart = { heading: "How many at first?", text: "If a story tells what came and how many there are at the end, take away what came. If things went away, add them back to what is left." };
export const TF1: IntroPart = { heading: "True or false?", text: "A sentence is true when both sides of = are the same. Work out each side; if they differ, it is false." };
export const NOTWAY1: IntroPart = { heading: "Which is not a way?", text: "Work out each one. Every one that makes the number is a way to make it; the one that makes a different number is not." };
export const JUMPS1: IntroPart = { heading: "How many jumps?", text: "To find how many jumps from one number to another, jump one at a time and count the jumps." };
export const STORIES1: IntroPart = { heading: "Word problems", text: "Read the story and find its numbers. Ask: are things added, put together, taken away or compared? Then write a number sentence and solve it." };
export const MODEL_SENT: IntroPart = { heading: "Matching a sentence", text: "The two numbers before = must be the two groups, and the number after = must be what they make together. A sentence can be true and still not match." };
export const CHANGE: IntroPart = { heading: "How many were added?", text: "When a story tells how many there were at first and how many there are at the end, count on from the first number to the end: how many numbers you count on is how many were added." };
export const exChange = ex("Ana has 11 shells and finds some more. Now Ana has 14. Count on from eleven: twelve, thirteen, fourteen. Ana found **3**: 11 + 3 = 14.");
export const COMPARE: IntroPart = { heading: "How many more? How many fewer?", text: "To compare, match the two groups one to one, or count on from the smaller number to the greater one. How many you count on is how many more one has, and how many fewer the other has. It is the greater number minus the smaller one." };
export const MOREFEWER: IntroPart = { heading: "More than, fewer than", text: "If one has 3 more than another, add 3. If one has 3 fewer than another, take 3 away." };

/** A number line 0 to 10 with a dot on `start` and `n` jumps (forward, or back). */
export const hopsPic = (start: number, n: number, back = false, to = 10): CountPic => ({ kind: "hops", start, n, ...(back ? { back } : {}), ...(to !== 10 ? { to } : {}) });
/** "Which addition (subtraction) sentence does the number line show?" */
export const lineSentence = (rnd: Rnd, level: Level, a: number, b: number, back: boolean, hi = 10) => back
  ? sentencePickSub(rnd, level, "Which subtraction sentence does the number line show?", a, b, { pic: hopsPic(a, b, true, hi) }, "the number line shows", hi)
  : sentencePick(rnd, level, "Which addition sentence does the number line show?", a, b, { pic: hopsPic(a, b, false, hi) }, hi);
/** "Start at 4 on the number line. Jump forward 3. Where do you land?" (only the start is marked) */
export const lineLand = (rnd: Rnd, level: Level, a: number, b: number, back: boolean, hi = 10) => back
  ? subQ(rnd, level, `Start at ${a} on the number line. Jump back ${b}. Where do you land?`, a, b, "where you start", "how many jumps back", { pic: hopsPic(a, 0, false, hi), shuffle: true }, hi)
  : addQ(rnd, level, `Start at ${a} on the number line. Jump forward ${b}. Where do you land?`, a, b, "where you start", "how many jumps", { pic: hopsPic(a, 0, false, hi), shuffle: true }, hi);
const said = (a: number, k: number) => Array.from({ length: k }, (_, i) => a + i + 1);
/** "Count on to add 6 + 3. Start at 6. Which numbers do you say?" */
export function countOnSay(rnd: Rnd, level: Level, a: number, b: number): Question {
  const right = said(a, b).join(", "), cand: [string, string][] = [
    [[a, ...said(a, b - 1)].join(", "), `You said ${a} again. Start at ${a} and say only the next numbers.`],
    [said(a, b + 1).join(", "), `You counted on ${b + 1} times. Count on only ${b}.`],
    [[...said(a + 1, b)].join(", "), `You skipped ${a + 1}. Say every number after ${a}.`],
  ];
  if (b >= 2) cand.push([said(a, b - 1).join(", "), `You counted on only ${b - 1} ${b - 1 === 1 ? "time" : "times"}. Count on ${b}.`]);
  const wrong = shuffled(rnd, cand.filter(([o], i, l) => o !== right && l.findIndex(([x]) => x === o) === i)).slice(0, 3);
  return make(level, `Count on to add ${a} + ${b}. Start at ${a}. Which numbers do you say?`, right, wrong, `${right}. Start at ${a} and count on ${b}: ${said(a, b).map(numberWord).join(", ")}. ${a} + ${b} = ${a + b}.`);
}
export const countOnFirst = (rnd: Rnd, level: Level, a: number, b: number, hi = 10) => addQ(rnd, level, `Count on from ${a} to add ${a} + ${b}. What is ${a} + ${b}?`, a, b, `the ${a}`, `the ${b}`, {}, hi);
/** "To add 2 + 7, start at 7 and count on 2. What is 2 + 7?" (a < b) */
export const countOnBig = (rnd: Rnd, level: Level, a: number, b: number, hi = 10) => addQ(rnd, level, `To add ${a} + ${b}, start at ${b} and count on ${a}. What is ${a} + ${b}?`, b, a, `the ${b}`, `the ${a}`, {}, hi);
/** "Which is a doubles fact?" (true sentences; only one double) */
export function doublesFact(rnd: Rnd, level: Level, a: number, hi = 10): Question {
  const right = `${a} + ${a} = ${2 * a}`, bad = new Set<string>();
  while (bad.size < 3) { const x = int(rnd, 1, hi === 10 ? 8 : 10), y = int(rnd, 1, hi === 10 ? 9 : 10); if (x !== y && x + y <= hi && Math.abs(x + y - 2 * a) <= 3) bad.add(`${x} + ${y} = ${x + y}`); }
  return make(level, "Which is a doubles fact?", right, [...bad].map((t) => { const [x, y] = t.match(/\d+/g)!.map(Number); return [t, `${t} is true, but ${x} and ${y} are not the same number: it is not a double.`]; }),
    `${right}. ${a} is added to itself: that is a double.`);
}
/** "Which double makes 8?" */
export function doubleMakes(rnd: Rnd, level: Level, a: number, hi = 10): Question {
  const n = 2 * a, right = `${a} + ${a}`, cand: [string, string][] = (hi === 10 ? [1, 2, 3, 4, 5] : [a - 3, a - 2, a - 1, a + 1, a + 2, a + 3].filter((k) => k >= 1 && 2 * k <= hi)).filter((k) => k !== a).map((k) => [`${k} + ${k}`, `${k} + ${k} makes ${2 * k}, not ${n}.`]);
  if (a > 1) { const x = a - 1; cand.push([`${x} + ${n - x}`, `${x} + ${n - x} makes ${n}, but ${x} and ${n - x} are not the same: it is not a double.`]); }
  return make(level, `Which double makes ${n}?`, right, shuffled(rnd, cand).slice(0, 3), `${right}. ${a} and ${a} make ${n}, and ${a} added to itself is a double.`);
}
/** Doubles plus one: a and a + 1 (in either order), the sum 2a + 1. */
export function nearDouble(rnd: Rnd, level: Level, a: number, form: 0 | 1, hi = 10): Question {
  const [c, d] = rnd() < 0.5 ? [a, a + 1] : [a + 1, a], s = 2 * a + 1, opts = four(rnd, s, 0, hi);
  const q = form ? `${c} + ${d} = ___. Think of the double ${a} + ${a}.` : `${a} + ${a} = ${2 * a}, so ${c} + ${d} = ___`;
  return make(level, q, String(s), opts.filter((o) => o !== s).map((o) => [String(o),
    o === 2 * a ? `${2 * a} is the double ${a} + ${a}. ${c} + ${d} is 1 more.` : o === 2 * a + 2 ? `${o} is ${a + 1} + ${a + 1}. ${c} + ${d} is 1 less than that.` : `${a} + ${a} = ${2 * a}, and 1 more is ${s}, not ${o}.`]),
  `${s}. ${a} + ${a} = ${2 * a}, and ${c} + ${d} is 1 more: ${s}.`, { shuffle: true });
}
/** "Which is a doubles-plus-one fact?" */
export function nearFact(rnd: Rnd, level: Level, a: number, hi = 10): Question {
  const right = `${a} + ${a + 1} = ${2 * a + 1}`, cand: [string, string][] = [[`${a} + ${a} = ${2 * a}`, "That is a double, not a double plus one."], [`${a + 1} + ${a + 1} = ${2 * a + 2}`, "That is a double, not a double plus one."]];
  for (let x = hi === 10 ? 1 : Math.max(1, a - 3); x <= (hi === 10 ? 8 : a + 3); x++) for (const g of [2, 3]) if (x + x + g <= hi) cand.push([`${x} + ${x + g} = ${2 * x + g}`, `${x} and ${x + g} are ${g} apart, not next to each other: it is not a double plus one.`]);
  return make(level, "Which is a doubles-plus-one fact?", right, shuffled(rnd, cand.filter(([o]) => !o.startsWith("0") && Number(o.split(" = ")[1]) <= hi)).slice(0, 3), `${right}. ${a} + ${a} = ${2 * a}, and ${a} + ${a + 1} is 1 more.`);
}
/** "Mei has 9 shells. Mei gives some to Tao. Now Mei has 5. How many shells did Mei give away?" (take from, change unknown) */
export function takeChange(rnd: Rnd, level: Level, n: number, k: number, hi = 10): Question {
  const r = n - k, [N, M] = shuffled(rnd, NAMES), x = noun(rnd), opts = four(rnd, k, 0, hi);
  const q = pick(rnd, [`${N} has ${of(n, x)}. ${N} gives some to ${M}. Now ${N} has ${r}. How many ${x[1]} did ${N} give away?`,
    `There are ${birds(n)} on a branch. Some fly away. Now there ${isAre(r)} ${birds(r)}. How many birds flew away?`,
    `${N} has ${of(n, x)}. ${N} loses some. Now ${N} has ${r}. How many ${x[1]} did ${N} lose?`]);
  const how = `${r} and ${k} make ${n}, so ${n} ${MINUS} ${r} = ${k}`;
  return make(level, q, String(k), opts.filter((o) => o !== k).map((o) => [String(o),
    o === r ? `${r} is how many are left. Find how many were taken: ${how}.` : o === n ? `${n} is how many there were at first. ${cap(how)}.` : `${r} and ${o} make ${r + o}, not ${n}.`]),
  `${k}. ${cap(how)}: count back from ${n} to ${r}.`, { shuffle: true });
}
/** "Which is not a way to make 8?" (three ways that make it, one that does not) */
export function wayNot(rnd: Rnd, level: Level, s: number, hi = 10): Question {
  const good = shuffled(rnd, Array.from({ length: s - 1 }, (_, i) => [i + 1, s - i - 1]).filter(([x, y]) => hi === 10 || (x <= 10 && y <= 10)).map(([x, y]) => `${x} + ${y}`)).slice(0, 3);
  let right = "";
  while (!right) { const x = int(rnd, 1, hi === 10 ? 8 : 10), y = int(rnd, 1, hi === 10 ? 9 : 10); if (x + y !== s && x + y <= hi && Math.abs(x + y - s) <= 2) right = `${x} + ${y}`; }
  const [x, y] = right.split(" + ").map(Number);
  return make(level, `Which is not a way to make ${s}?`, right, good.map((p) => [p, `${p} makes ${s}: it is a way to make ${s}.`]), `${right}. ${right} makes ${x + y}, not ${s}. The others all make ${s}.`);
}
/** "Which subtraction does not make 4?" */
export function wayNotSub(rnd: Rnd, level: Level, r: number, hi = 10): Question {
  const good = shuffled(rnd, Array.from({ length: hi - r }, (_, i) => `${r + i + 1} ${MINUS} ${i + 1}`).filter((_, i) => hi === 10 || i + 1 <= 10)).slice(0, 3);
  let right = "";
  while (!right) { const x = int(rnd, 2, hi), y = int(rnd, 1, x - 1); if (x - y !== r && Math.abs(x - y - r) <= 2 && (hi === 10 || y <= 10)) right = `${x} ${MINUS} ${y}`; }
  const [x, y] = right.split(` ${MINUS} `).map(Number);
  return make(level, `Which subtraction does not make ${r}?`, right, good.map((p) => [p, `${p} leaves ${r}: it makes ${r}.`]), `${right}. ${right} leaves ${x - y}, not ${r}. The others all leave ${r}.`);
}
export const LINE_SENT: IntroPart = { heading: "Matching a sentence", text: "The dot is where you start, and the jumps tell how many you add or take away. The sentence must use those two numbers in that order." };
export const COUNTON: IntroPart = { heading: "Counting on", text: "To add, start at the first number and say the next numbers, one for each number you add. Do not say the start number again. The last number you say is the sum." };
export const BIGFIRST: IntroPart = { heading: "Start with the greater number", text: "Adding in any order gives the same sum. So start at the greater number and count on the smaller one: there is less to count." };
export const TAKECHANGE: IntroPart = { heading: "How many were taken?", text: "When a story tells how many there were at first and how many are left, find how many were taken: count back from the first number to what is left, or think addition." };
export const NOTWAY: IntroPart = { heading: "Which is not a way?", text: "Work out each one. Every one that makes the number is a way to make it; the one that makes a different number is not." };
export const THINK: IntroPart = { heading: "Think addition", text: "To subtract, think of the addition: 24 − 20 is the number that goes with 20 to make 24. Count on from 20 to 24." };

/** Two parts (2 to 9 each) whose sum grows with the level: easy 11 to 13, medium 12 to 16, hard 14 to 18 (always past 10, and
 * never 10 + a number, which Kindergarten's teen-number Topic asks; pedagogical rule 2). */
export function lp20(rnd: Rnd, i: number): [number, number] {
  const [lo, hi] = [[11, 13], [12, 16], [14, 19]][Math.floor(i / 2)];
  for (;;) { const s = int(rnd, lo, Math.min(hi, 18)), a = int(rnd, Math.max(2, s - 9), Math.min(9, s - 2)); return [a, s - a]; }
}
/** For counting on: a sum to 20 and a small second part (1 to 4). */
export const countOnParts20 = (rnd: Rnd, i: number): [number, number] => { const [bLo, bHi] = [[1, 2], [2, 3], [2, 4]][Math.floor(i / 2)]; for (;;) { const s = int(rnd, ...([[11, 13], [12, 16], [14, 19]][Math.floor(i / 2)] as [number, number])), b = int(rnd, bLo, bHi); if (s - b !== 10) return [s - b, b]; } };
/** Two ten frames, one above the other: a things on the top frame, b on the bottom one. */
export const frames20 = (t: Thing, a: number, b: number): CountPic => ({ kind: "frame", cells: [...many(a, t), ...many(10 - a, null), ...many(b, t), ...many(10 - b, null)] });
/** "Which number sentence is true?" (one true addition or subtraction to 20; three false) */
export function trueOne(rnd: Rnd, level: Level, i: number, only?: "add" | "sub", pairs: (rnd: Rnd, i: number) => [number, number] = lp20): Question {
  const fact = (): [string, number, boolean] => { const [x, y] = pairs(rnd, i), add = rnd() < 0.5; return (only ? only === "add" : add) ? [`${x} + ${y}`, x + y, true] : [`${x + y} ${MINUS} ${y}`, x, false]; };
  const [e, v, add] = fact(), right = `${e} = ${v}`, wrong: [string, string][] = [];
  while (wrong.length < 3) {
    const [f, w, plus] = fact(), off = pick(rnd, [-2, -1, 1, 2]), t = `${f} = ${w + off}`;
    if (w + off < 0 || t === right || wrong.some(([o]) => o === t)) continue;
    wrong.push([t, plus ? `${f} makes ${w}, not ${w + off}.` : `${f} leaves ${w}, not ${w + off}.`]);
  }
  return make(level, "Which number sentence is true?", right, wrong, `${right}. ${add ? `${e} makes ${v}` : `${e} leaves ${v}`}: check each sentence by adding or subtracting.`);
}
/** "Which addition fact helps you find 14 − 6?" (only k + r = n among the answers) */
export function helpAdd(rnd: Rnd, level: Level, n: number, k: number): Question {
  const r = n - k, right = rnd() < 0.5 ? `${k} + ${r} = ${n}` : `${r} + ${k} = ${n}`, cand: [string, string][] = [];
  for (let y = 1; y <= 10; y++) {
    if (y !== r && k + y <= 20) cand.push([`${k} + ${y} = ${k + y}`, `${k} + ${y} = ${k + y} uses ${k}, but it does not make ${n}.`]);
    if (y !== k && y !== r && n - y >= 1 && n - y <= 10 && n - y !== k) cand.push([`${y} + ${n - y} = ${n}`, `${y} + ${n - y} = ${n} makes ${n}, but it does not use ${k}.`]);
  }
  const near = cand.filter(([t]) => Math.abs(nums(t)[2] - n) <= 3);
  return make(level, `Which addition fact helps you find ${n} ${MINUS} ${k}?`, right, shuffled(rnd, near.length >= 3 ? near : cand).slice(0, 3),
    `${right}. ${k} and ${r} make ${n}, so ${n} ${MINUS} ${k} = ${r}.`);
}
const nums = (t: string) => (t.match(/\d+/g) ?? []).map(Number);
/** "6 + 8 = 14. Which subtraction fact is related?" */
export function relSubPick(rnd: Rnd, level: Level, a: number, b: number): Question {
  const s = a + b, [p, q] = rnd() < 0.5 ? [a, b] : [b, a], right = `${s} ${MINUS} ${q} = ${p}`, big = Math.max(a, b), small = Math.min(a, b);
  const cand: [string, string][] = shuffled(rnd, [
    [`${s} ${MINUS} ${q} = ${p + 1}`, `${s} ${MINUS} ${q} leaves ${p}, not ${p + 1}.`],
    [`${big} ${MINUS} ${small} = ${big - small}`, `That is true, but it does not use ${s}: a related fact uses ${a}, ${b} and ${s}.`],
    [`${s + 1} ${MINUS} ${q} = ${p + 1}`, `That is true, but it uses ${s + 1}, not ${s}.`],
    [`${s} ${MINUS} ${q + 1} = ${p - 1}`, `That is true, but it uses ${q + 1}, not ${q}.`],
  ] as [string, string][]).filter(([t]) => !t.includes(`${MINUS} 0 `) && !/= -/.test(t) && t !== right && t !== `${s} ${MINUS} ${p} = ${q}`);
  return make(level, `${a} + ${b} = ${s}. Which subtraction fact is related?`, right, cand.slice(0, 3), `${right}. It uses the same three numbers: ${a}, ${b} and ${s}.`);
}
export const FAMILY: IntroPart = { heading: "Fact families", text: "A fact family is the facts made with the same three numbers: two parts and the whole. Two numbers added in either order make the whole; the whole minus one part leaves the other part." };

/** "___ + 6 = 14" */
export function firstBlank(rnd: Rnd, level: Level, a: number, b: number): Question {
  const s = a + b, opts = four(rnd, a, 0, 20);
  return make(level, `___ + ${b} = ${s}`, String(a), opts.filter((o) => o !== a).map((o) => [String(o), o === s ? `${s} is the whole. Find the part that goes with ${b} to make ${s}.` : `${o} + ${b} = ${o + b}, not ${s}.`]),
    `${a}. ${a} + ${b} = ${s}: think ${s} ${MINUS} ${b} = ${a}.`, { shuffle: true });
}
/** "14 = 6 + ___" (the sum on the left: = means "is the same as") */
export function leftSum(rnd: Rnd, level: Level, a: number, b: number, pic?: CountPic): Question {
  const s = a + b, opts = four(rnd, b, 0, 20);
  return make(level, `${s} = ${a} + ___`, String(b), opts.filter((o) => o !== b).map((o) => [String(o), o === s ? `${s} is already on the left. Find the number that goes with ${a} to make ${s}.` : `${a} + ${o} = ${a + o}, not ${s}.`]),
    `${b}. ${a} + ${b} = ${s}, so ${s} = ${a} + ${b}: both sides are the same.`, { shuffle: true, ...(pic ? { pic } : {}) });
}
/** "8 = 14 − ___" */
export function leftDiff(rnd: Rnd, level: Level, n: number, k: number, pic?: CountPic): Question {
  const r = n - k, opts = four(rnd, k, 0, 20);
  return make(level, `${r} = ${n} ${MINUS} ___`, String(k), opts.filter((o) => o !== k).map((o) => [String(o), o === n ? `Taking away all ${n} leaves 0, not ${r}.` : o === r ? `${r} is what is left. Find what is taken away: ${n} ${MINUS} ${r} = ${k}.` : minusWhy(n, o, r)]),
    `${k}. ${n} ${MINUS} ${k} = ${r}, so ${r} = ${n} ${MINUS} ${k}: both sides are the same.`, { shuffle: true, ...(pic ? { pic } : {}) });
}
/** "Which number sentence is false?" (three true, one false by 1 or 2) */
export function falseOne(rnd: Rnd, level: Level, i: number, only?: "add" | "sub", pairs: (rnd: Rnd, i: number) => [number, number] = lp20): Question {
  const fact = (): [string, number, boolean] => { const [x, y] = pairs(rnd, i), add = rnd() < 0.5; return (only ? only === "add" : add) ? [`${x} + ${y}`, x + y, true] : [`${x + y} ${MINUS} ${y}`, x, false]; };
  let right = "", why = "";
  while (!right) { const [f, w, plus] = fact(), off = pick(rnd, [-2, -1, 1, 2]); if (w + off >= 0) { right = `${f} = ${w + off}`; why = `${f} ${plus ? "makes" : "leaves"} ${w}, not ${w + off}`; } }
  const wrong: [string, string][] = [];
  while (wrong.length < 3) { const [f, w, plus] = fact(), t = `${f} = ${w}`; if (t !== right && !wrong.some(([o]) => o === t)) wrong.push([t, `${t} is true: ${f} ${plus ? "makes" : "leaves"} ${w}.`]); }
  return make(level, "Which number sentence is false?", right, wrong, `${right}. ${cap(why)}, so this sentence is false.`);
}
/** "Which number sentence is true?" with a sum or difference on both sides ("7 + 2 = 4 + 5") */
export function trueSides(rnd: Rnd, level: Level, i: number, op: "+" | "−", pairs: (rnd: Rnd, i: number) => [number, number] = lp20): Question {
  const top = pairs === lp20 ? 20 : 10, side = (): [string, number] => { const [x, y] = pairs(rnd, i); return op === "+" ? [`${x} + ${y}`, x + y] : [`${x + y} ${MINUS} ${y}`, x]; };
  const other = (v: number): string => { for (;;) { const [e, w] = side(); if (w === v) return e; const d = v - w; const [x, y] = e.split(/ [+−] /).map(Number);
    const e2 = op === "+" ? `${x + d} + ${y}` : `${x + d} ${MINUS} ${y}`; if (x + d > 0 && (op === "+" ? x + d + y <= top : x + d <= top && x + d > y)) return e2; } };
  let left: string, val: number, right: string;
  for (;;) { [left, val] = side(); right = `${left} = ${other(val)}`; if (right.split(" = ")[0] !== right.split(" = ")[1]) break; }
  const wrong: [string, string][] = [];
  while (wrong.length < 3) {
    const [l, v] = side(), off = pick(rnd, [-2, -1, 1, 2]); if (v + off < 1 || v + off > top - 1) continue;
    const r = other(v + off), t = `${l} = ${r}`;
    if (t !== right && !wrong.some(([o]) => o === t)) wrong.push([t, `${l} ${op === "+" ? "makes" : "leaves"} ${v}, but ${r} ${op === "+" ? "makes" : "leaves"} ${v + off}: the two sides are not the same.`]);
  }
  return make(level, "Which number sentence is true? Look at both sides of =.", right, wrong, `${right}. Both sides ${op === "+" ? "make" : "leave"} ${val}: the = means the two sides are the same.`);
}
/** "Which signs make this true? 8 ___ 5 ___ 13" (add: "+ then ="; sub as "8 ___ 14 ___ 6": "= then −") */
export function signs(_rnd: Rnd, level: Level, a: number, b: number, sub: boolean): Question {
  const s = a + b, [x, y, z] = sub ? [a, s, b] : [a, b, s];
  const sentence = (p: string, q: string) => `${x} ${p} ${y} ${q} ${z}`, ok = (p: string, q: string) => p === "=" ? (q === "+" ? x === y + z : x === y - z) : q === "=" ? (p === "+" ? x + y === z : x - y === z) : false;
  const all: [string, string][] = [["+", "="], [MINUS, "="], ["=", "+"], ["=", MINUS]];
  const [rp, rq] = all.find(([p, q]) => ok(p, q))!;
  const lab = (p: string, q: string) => `${p} then ${q}`;
  return make(level, `Which signs make this true? ${x} ___ ${y} ___ ${z}`, lab(rp, rq), all.filter(([p, q]) => !(p === rp && q === rq)).map(([p, q]) => [lab(p, q), `${sentence(p, q)} is not true.`]),
    `${lab(rp, rq)}. ${sentence(rp, rq)} is true.`);
}
/** Three wrong numbers: the likely mistakes first (each with its correction), then numbers near the answer. Shown shuffled,
 * so the answer's place never gives it away. */
export function wrong3(rnd: Rnd, n: number, mistakes: [number, string][], why: string): [string, string][] {
  const out: [string, string][] = [], seen = new Set([n]);
  const add = (o: number, w: string) => { if (o >= 0 && !seen.has(o) && out.length < 3) { seen.add(o); out.push([String(o), w]); } };
  for (const [o, w] of mistakes) add(o, w);
  for (const o of shuffled(rnd, four(rnd, n, 0, 40))) add(o, `Not ${o}. ${why}`);
  for (let k = 1; out.length < 3; k++) add(n + k, `Not ${n + k}. ${why}`);
  return out;
}
export const S = { shuffle: true };

/** A number question: the right number and the first 3 usable mistakes (each with what went wrong), from 0 to `hi`. */
export function numQ(level: Level, question: string, n: number, cands: (number | string)[][], right: string, extra: Partial<Question> = {}, hi = 120): Question {
  const seen = new Set([n]), ok: [number, string][] = [];
  for (const [o, t] of cands as [number, string][]) { if (o < 0 || o > hi || seen.has(o)) continue; seen.add(o); ok.push([o, t]); }
  if (ok.length < 3) throw new Error(`numQ: ${question}`);
  // Mistakes keep their order (the likeliest first) on each side of the right number; only how many come from below and
  // how many from above is chosen, so that the right number is as often the smallest, the second, the third or the
  // biggest of the 4 (Math audit P1, owner, 10 Dec 2026): taking the first 3 mistakes put it in the middle, and a child
  // guessing "not the smallest, not the biggest" won. The choice comes from the question's own text and number, so the
  // same seed still gives the same quiz.
  // A question that asks "which" or what "could" be picks from numbers that may hold more right ones than the answer
  // (odd and less than 12, said when skip-counting, the digit that makes a number even, how many Ana could have): it
  // keeps its own mistakes in their order, and gets no near numbers.
  if (/\b(which|could)\b/i.test(question)) return make(level, question, String(n), ok.slice(0, 3).map(([o, t]): [string, string] => [String(o), t]), right, extra);
  let h = 2166136261; for (const c of `${question}|${n}`) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  h = Math.imul(h ^ (h >>> 15), 2246822507) >>> 0;
  const below = ok.filter(([o]) => o < n), above = ok.filter(([o]) => o > n), want = h % 4;
  // a side with too few mistakes for the chosen place gets near numbers, each correction saying how far off it is
  const how = right.replace(/^\d+\. /, "");
  for (const d of [1, 2, 10, 3]) {
    if (below.length < want && n - d >= 0 && !seen.has(n - d)) { seen.add(n - d); below.push([n - d, `That is ${d === 1 ? "one" : d} too few. ${how}`]); }
    if (above.length < 3 - want && n + d <= hi && !seen.has(n + d)) { seen.add(n + d); above.push([n + d, `That is ${d === 1 ? "one" : d} too many. ${how}`]); }
  }
  const k = Math.min(3, below.length, Math.max(3 - above.length, want));
  const wrong = [...below.slice(0, k), ...above.slice(0, 3 - k)].map(([o, t]): [string, string] => [String(o), t]);
  return make(level, question, String(n), wrong, right, extra);
}
/** A text question: the right text and the first 3 different mistakes. */
export function textQ(level: Level, question: string, answer: string, cands: string[][], right: string, extra: Partial<Question> = {}): Question {
  const seen = new Set([answer]), wrong: [string, string][] = [];
  for (const [o, t] of cands as [string, string][]) { if (wrong.length === 3) break; if (seen.has(o)) continue; seen.add(o); wrong.push([o, t]); }
  if (wrong.length < 3) throw new Error(`textQ: ${question}`);
  return make(level, question, answer, wrong, right, extra);
}
/** A number from lo to hi that is not a ten (Kindergarten counts by tens from tens only). */
export const notTen = (rnd: Rnd, lo: number, hi: number) => { for (;;) { const x = int(rnd, lo, hi); if (x % 10) return x; } };
export const seqOf = (s: number, step: number, len: number) => Array.from({ length: len }, (_, i) => s + step * i);
export const said7 = (l: number[]) => l.map(W).join(", ");
export const tens7 = (k: number) => `${k} ${k === 1 ? "ten" : "tens"}`;
export const ones7 = (k: number) => `${k} ${k === 1 ? "one" : "ones"}`;
export const byTens7 = (k: number) => seqOf(10, 10, k).map(W).join(", ");
/** "How do you write sixty-seven?" (to 120). */
export function writeNum(rnd: Rnd, level: Level, n: number): Question {
  const T = Math.floor(n / 10), O = n % 10, h = n > 100;
  const cand: [number, string][] = h ? [[Number(`100${n - 100}`), `${cap(W(n))} is not 100 and ${n - 100} written side by side: it is written ${n}.`], [Number(`10${n - 100}`), `That is too many digits: ${W(n)} has 3 digits, ${n}.`],
    [n - 100 < 10 ? 100 + 10 * (n - 100) : n + 1, `That is ${W(n - 100 < 10 ? 100 + 10 * (n - 100) : n + 1)}, not ${W(n)}.`], [n + 10 <= 120 ? n + 10 : n - 10, `That is ${W(n + 10 <= 120 ? n + 10 : n - 10)}, not ${W(n)}.`]]
    : [[100 * T + O, `${cap(W(n))} is not ${10 * T} and ${O} written side by side: ${10 * T} and ${O} make ${n}.`], ...(O && O !== T ? [[10 * O + T, `That is ${W(10 * O + T)}: the tens are written first.`]] as [number, string][] : []),
      [n + 10, `That is ${W(n + 10)}, not ${W(n)}.`], [n - 10, `That is ${W(n - 10)}, not ${W(n)}.`]];
  return numQ(level, `How do you write ${W(n)}?`, n, shuffled(rnd, cand), `${n}. ${cap(W(n))} is ${h ? `one hundred and ${n - 100} more` : `${tens7(T)} and ${ones7(O)}`}: ${n}.`, {}, 99999);
}

export const tensOnes8 = (t: number, o: number) => `${tens7(t)} and ${ones7(o)}`;
export const rods8 = (t: number, o: number) => `${t} ${t === 1 ? "rod" : "rods"} and ${o} ${o === 1 ? "cube" : "cubes"}`;
export const bl8 = (t: number, o: number, slots?: number): CountPic => (slots ? { kind: "blocks", tens: t, ones: o, slots } : { kind: "blocks", tens: t, ones: o });
/** "Which is NOT a way to make 16?": the one false way is the right answer; the others are true ways (each with why). */
export function notWay(rnd: Rnd, level: Level, question: string, answer: string, why: string, trues: string[][]): Question {
  return textQ(level, question, answer, shuffled(rnd, trues.map(([o, t]) => [o, t.length < 30 ? `${t} That is true.` : t])), `${answer}. ${why}`);
}
export const swap9 = (n: number) => 10 * (n % 10) + Math.floor(n / 10);
/** One of a fixed list (a list written `as const`). */
export const pk = <T,>(rnd: Rnd, l: readonly T[]): T => pick(rnd, [...l]);

// ---- 9-2: the hundred chart ----
export const hund9 = (mark: number[], hide: number[] = []): CountPic => ({ kind: "chart", hide, mark, to: 100 });
export const rows9 = (k: number) => `${Math.abs(k)} ${Math.abs(k) === 1 ? "row" : "rows"} ${k > 0 ? "down" : "up"}`;
export const boxes9 = (k: number) => `${Math.abs(k)} ${Math.abs(k) === 1 ? "box" : "boxes"} to the ${k > 0 ? "right" : "left"}`;

export const td = (n: number) => Math.floor(n / 10), od = (n: number) => n % 10;
/** How a sum is found: the tens, the ones (a new ten when they make 10 or more), then both. */
export function how10(a: number, b: number): string {
  const [x, y] = td(a) >= td(b) ? [a, b] : [b, a], tx = 10 * td(x), ty = 10 * td(y), o = od(x) + od(y), s = a + b;
  const stay = (k: number, w: string) => `the ${k} ${w}${k === 1 ? " stays" : "s stay"}`, ten = o === 10 ? "a new ten" : `a new ten and ${ones7(o - 10)}`;
  if (!ty) return o >= 10 ? `the ones ${od(x)} + ${y} = ${o}, ${ten}; ${tx} + ${o} = ${s}` : `the ones ${od(x)} + ${y} = ${o}, and ${stay(td(x), "ten")}: ${s}`;
  if (!o) return `${tens7(td(x))} and ${tens7(td(y))} make ${tens7(td(s))}: ${s}`;
  if (!od(x) || !od(y)) return `the tens ${tx} + ${ty} = ${tx + ty}, and ${stay(o, "one")}: ${s}`;
  return `the tens ${tx} + ${ty} = ${tx + ty}; the ones ${od(x)} + ${od(y)} = ${o}${o >= 10 ? ", a new ten" : ""}; ${tx + ty} + ${o} = ${s}`;
}
/** The likely mistakes of a sum: the new ten left out, tens added as ones, a part left out, ones added as tens. */
export function sumWrongs(a: number, b: number): [number, string][] {
  const [x, y] = td(a) >= td(b) ? [a, b] : [b, a], s = a + b, h = cap(how10(a, b)), l: [number, string][] = [];
  if (od(x) + od(y) >= 10) l.push([s - 10, `The ones make ${od(x) + od(y)}: that is a new ten. ${h}.`]);
  if (td(y)) l.push([x + td(y) + od(y), `${y} has ${tens7(td(y))}: that adds ${10 * td(y)}, not ${td(y)}. ${h}.`]);
  if (td(y) && od(y)) l.push([x + 10 * td(y), `You left out the ${ones7(od(y))} of ${y}. ${h}.`], [x + od(y), `You left out the tens of ${y}. ${h}.`]);
  if (!td(y)) l.push([x + 10 * y, `${y} is ${ones7(y)}, not ${tens7(y)}. ${h}.`]);
  return l;
}
export const near10 = (s: number, h: string): [number, string][] => [[s + 10, `That is one ten too many. ${cap(h)}.`], [s - 1, `That is one too few. ${cap(h)}.`],
  [s + 1, `That is one too many. ${cap(h)}.`], [s - 10, `That is one ten too few. ${cap(h)}.`]];
/** A sum question ("43 + 25 = ___", a picture, a story): the sum and the first 3 likely mistakes. */
export function sumQ10(rnd: Rnd, level: Level, question: string, a: number, b: number, extra: Partial<Question> = {}, more: [number, string][] = [], hi = 100): Question {
  const s = a + b, h = how10(a, b);
  return numQ(level, question, s, [...more, ...shuffled(rnd, sumWrongs(a, b)), ...shuffled(rnd, near10(s, h))], `${s}. ${cap(h)}.`, extra, hi);
}
/** Two two-digit numbers (neither a ten) with a sum from lo to hi, with or without a new ten. */
export function twoDigit10(rnd: Rnd, lo: number, hi: number, newTen: boolean): [number, number] {
  for (;;) { const a = notTen(rnd, 11, 89), b = notTen(rnd, 11, 89), s = a + b; if (s >= lo && s <= hi && (od(a) + od(b) >= 10) === newTen) return [a, b]; }
}

export const CV: Record<Coin, number> = { p: 1, n: 5, d: 10, q: 25, h: 50, u: 100 };
export const CN: Record<Coin, [string, string]> = { p: ["penny", "pennies"], n: ["nickel", "nickels"], d: ["dime", "dimes"], q: ["quarter", "quarters"], h: ["half dollar", "half dollars"], u: ["dollar coin", "dollar coins"] };
export const nC = (k: number, c: Coin) => `${k} ${k === 1 ? CN[c][0] : CN[c][1]}`;
export const ct = (n: number) => `${n}¢`;
/** "3 dimes, 1 nickel and 2 pennies" (only the coins there are). */
export function said13(k: Partial<Record<Coin, number>>): string {
  const l = (["u", "h", "q", "d", "n", "p"] as Coin[]).filter((c) => (k[c] ?? 0) > 0).map((c) => nC(k[c]!, c));
  return l.length < 2 ? l.join("") : `${l.slice(0, -1).join(", ")} and ${l[l.length - 1]}`;
}
export const worth13 = (k: Partial<Record<Coin, number>>) => (["u", "h", "q", "d", "n", "p"] as Coin[]).reduce((a, c) => a + (k[c] ?? 0) * CV[c], 0);
export const listOf13 = (k: Partial<Record<Coin, number>>): Coin[] => (["u", "h", "q", "d", "n", "p"] as Coin[]).flatMap((c) => Array<Coin>(k[c] ?? 0).fill(c));
/** How to count a group: the biggest coins first, then count on. */
export function countOn13(k: Partial<Record<Coin, number>>): string {
  const steps: string[] = []; let v = 0;
  for (const c of ["u", "h", "q", "d", "n", "p"] as Coin[]) for (let i = 0; i < (k[c] ?? 0); i++) { v += CV[c]; steps.push(String(v)); }
  return `Biggest values first, then count on: ${steps.join(", ")}.`;
}
/** A money question: the right amount and the first 3 usable mistakes, written with ¢. */
export function centsQ(level: Level, question: string, n: number, cands: [number, string][], right: string, extra: Partial<Question> = {}): Question {
  return textQ(level, question, ct(n), cands.filter(([x]) => x >= 0 && x !== n).map(([x, w]) => [ct(x), w]), right, extra);
}
/** Coin groups worth the target and near it (p, n, d only; each count at most 9). */
export function groups13(rnd: Rnd, target: number, kinds: Coin[]): { ok: Partial<Record<Coin, number>>[]; bad: Partial<Record<Coin, number>>[] } {
  const all: Partial<Record<Coin, number>>[] = [];
  const max = (c: Coin) => (c === "q" ? 3 : 9);
  const rec = (i: number, cur: Partial<Record<Coin, number>>) => { if (i === kinds.length) { if (Object.values(cur).some((v) => v! > 0)) all.push({ ...cur }); return; } for (let k = 0; k <= max(kinds[i]); k++) rec(i + 1, { ...cur, [kinds[i]]: k }); };
  rec(0, {});
  const ok = all.filter((g) => worth13(g) === target), bad = shuffled(rnd, all.filter((g) => worth13(g) !== target && Math.abs(worth13(g) - target) <= 10));
  const swap = { d: target % 10, p: Math.floor(target / 10) };
  if (kinds.join() === "d,p" && swap.d > 0 && swap.p <= 9 && worth13(swap) !== target) bad.unshift(swap);
  return { ok: shuffled(rnd, ok), bad };
}

// ---- 13-2: buying ----
export const TOYS13 = ["kite", "ball", "toy car", "book", "top", "yo-yo", "puzzle", "whistle"];
export const enough13 = (d: number) => (d > 0 ? `Yes, ${ct(d)} left` : d < 0 ? `No, ${ct(-d)} more` : "Just enough");

/** Grade 1 has no voice (owner, 1 Dec 2026): `say` and `speak` are dropped from every question here, in one place. */
/** A quiz never asks the same question twice (the same words and the same answer): a quiz that would is made again. */
const silent = (quiz: GkChapter["quiz"]): GkChapter["quiz"] => (rnd) => {
  for (;;) {
    const qs = quiz(rnd).map((q) => { const c = { ...q }; delete c.say; delete c.speak; return c; });
    if (new Set(qs.map((q) => JSON.stringify([q.question, q.answer]))).size === qs.length) return qs;
  }
};
export const C = (id: string, intro: IntroPart[], quiz: GkChapter["quiz"]): GkChapter => ({ id: `g1-${id}`, intro, quiz: silent(quiz) });
