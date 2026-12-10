// Math mode M9: Grade 1 (docs/prompts/MathMode.md, Step M9; prompt docs/prompts/MathMode_M9_G1.md). Same method as
// Kindergarten (src/math/gk.ts, whose question makers are reused): every chapter has a generator, its pictures drawn from
// its numbers, and the tests work every answer out again. Owner, 1 Dec 2026: no audio from Grade 1 on (children read), so
// no question has `say` or `speak`; word problems use generators, like Kindergarten (fixed story sentences, only names,
// things and numbers change). Set 1 of each chapter (data/math/g1/<number>.json, written by tools/math/make-gk.mjs) is its
// generator with seed 1.
import type { IntroPart, Level, Question } from "./course";
import type { CountPic, CubeColour, ObjectKind, SceneItem, Share, ShareLook, SolidKind, Thing, VennItem } from "../render/art-count";
import type { HThing, LenThing } from "../render/art-measure";
import type { Coin } from "../render/art-time";
import {
  type GkChapter, type Noun, type Opt, type Rnd, type Story, NOUN, W, WORD, pickOne, ten, five, thinkAdd, numberWord, TENF, TEN,
  make, four, six, pick, int, shuffled, many, of, cap, isAre, ex, oneTrue, THINGS4, NAMES, STORY_THINGS, STORY_PICS, MINUS,
  onFrom, addQ, sumBlank, addendBlank, sentencePick, wayPick, storyQ, storySentence, train2, sumPic,
  subQ, diffBlank, partBlank, wholeBlank, sentencePickSub, storySub, storySentenceSub, awayPic, trainOff,
  related, card, seedOf, ADD, STORY, PARTS, SUB, SUBSENT, CROSS, STORY7, FACTS, MATCH, exAdd, exSub,
} from "./gk";

// ---- Grade 1 levels: sums easy 3 to 6, medium 5 to 8, hard 7 to 10 ----
/** Two parts (each at least 1) whose sum grows with the level (easy 4 to 7, medium 6 to 9, hard 8 to 10: above Kindergarten's
 * 2 to 6, 4 to 8, 6 to 10); `five`: each part at most 5 (pictures of two groups). */
function lp1(rnd: Rnd, i: number, five = false): [number, number] {
  const [lo, hi] = [[4, 7], [6, 9], [8, 10]][Math.floor(i / 2)];
  for (;;) { const s = int(rnd, lo, hi), a = int(rnd, 1, s - 1), b = s - a; if (!five || (a <= 5 && b <= 5)) return [a, b]; }
}
/** A start and the number taken away (start 3 to 10 by level). */
const sk1 = (rnd: Rnd, i: number, five = false): [number, number] => { const [r, k] = lp1(rnd, i, five); return [r + k, k]; };
/** A thing of a story: from the pictures' things when the story has a picture, else any. */
const noun = (rnd: Rnd, t?: Thing): Noun => (t ? NOUN[t] : pick(rnd, STORY_THINGS));
const it = (n: number, [s, p]: Noun) => (n === 1 ? s : p);
const birds = (n: number) => `${n} ${n === 1 ? "bird" : "birds"}`;

// ==== Topic 1: Understand Addition and Subtraction (owner, 1 Dec 2026: word problems with generators, like Kindergarten) ====
/** Grade 1 story sentences only (pedagogical rule 6: Grade 1 never reuses Kindergarten's story sentences). `form`: which
 * sentence (by the question's place, so a quiz mixes them; rule 8); `t`: the thing of the story's picture. */
const formOf = <T>(rnd: Rnd, list: T[], form?: number): T => (form === undefined ? pick(rnd, list) : list[form % list.length]);
/** "Add to" stories, result unknown. */
function addStory(rnd: Rnd, a: number, b: number, t?: Thing, form?: number): Story {
  const [N, M] = shuffled(rnd, NAMES), x = noun(rnd, t);
  const forms: Story[] = [
    { q: `${N} has ${of(a, x)}. ${M} gives ${N} ${b} more. How many ${x[1]} does ${N} have now?`, first: `what ${N} had`, second: `the ${b} ${M} gave` },
    { q: `There ${isAre(a)} ${of(a, x)} in a box. ${N} puts in ${b} more. How many ${x[1]} are in the box now?`, first: "what was in the box", second: `the ${b} more` },
  ];
  if (!t) forms.push({ q: `There ${isAre(a)} ${birds(a)} on a branch. ${b} more ${b === 1 ? "bird flies" : "birds fly"} to the branch. How many birds are on the branch now?`, first: "the birds on the branch", second: `the ${b} more` });
  return formOf(rnd, forms, form);
}
/** "Put together" stories, total unknown. */
function togetherStory(rnd: Rnd, a: number, b: number, form?: number): Story {
  const N = pick(rnd, NAMES), x = noun(rnd);
  return formOf(rnd, [
    { q: `${N} has ${a} big ${it(a, x)} and ${b} small ${it(b, x)}. How many ${x[1]} does ${N} have in all?`, first: "the big ones", second: "the small ones" },
    { q: `${of(a, x)} ${isAre(a)} on the table and ${b} ${isAre(b)} on the shelf. How many ${x[1]} are there in all?`, first: "the ones on the table", second: "the ones on the shelf" },
    { q: `${N} hangs ${a} red ${a === 1 ? "lantern" : "lanterns"} and ${b} yellow ${b === 1 ? "lantern" : "lanterns"}. How many lanterns does ${N} hang in all?`, first: "the red ones", second: "the yellow ones" },
  ], form);
}
/** "Take from" stories, result unknown. */
function fromStory(rnd: Rnd, n: number, k: number, t?: Thing, form?: number): Story {
  const [N, M] = shuffled(rnd, NAMES), x = noun(rnd, t);
  const forms: Story[] = [{ q: `${N} has ${of(n, x)}. ${N} loses ${k}. How many ${x[1]} does ${N} have left?`, first: `how many ${N} had`, second: `how many ${N} lost` }];
  if (!t || t === "mooncake") forms.push({ q: `${N} makes ${n} mooncakes. ${M} eats ${k}. How many mooncakes are left?`, first: `the mooncakes ${N} made`, second: `the ones ${M} ate` });
  if (!t) forms.push({ q: `There are ${birds(n)} on a branch. ${k} ${k === 1 ? "flies" : "fly"} away. How many birds are on the branch now?`, first: "how many birds there were", second: `how many flew away` });
  if (t && t !== "mooncake") forms.push({ q: `${N} has ${of(n, x)}. ${N} gives ${M} ${k} of them. How many ${x[1]} does ${N} keep?`, first: `how many ${N} had`, second: `the ${k} ${N} gave` });
  return formOf(rnd, forms, form);
}
/** "Take apart" stories, one part unknown (Grade 1 sentences). */
function apartStory(rnd: Rnd, n: number, k: number): Story {
  const N = pick(rnd, NAMES), x = noun(rnd);
  return { q: `${N} has ${of(n, x)}: ${k} ${k === 1 ? "is" : "are"} big and the others are small. How many small ${x[1]} does ${N} have?`, first: `all ${N}'s ${x[1]}`, second: "the big ones" };
}
/** A cube-train story of two children's cubes put together (red and blue, as the picture shows them). */
function joinTrains(rnd: Rnd, level: Level, a: number, b: number, withPic: boolean): Question {
  const [N, M] = shuffled(rnd, NAMES);
  const pic: CountPic = { kind: "cubes", towers: [[...many(a, "red"), ...many(b, "blue")] as CubeColour[]], across: true, slots: 10 };
  return addQ(rnd, level, `${N} has ${of(a, ["red cube", "red cubes"])}. ${M} has ${of(b, ["blue cube", "blue cubes"])}. They join them into one train. How many cubes are in the train?`, a, b,
    `${N}'s red cubes`, `${M}'s blue cubes`, withPic ? { pic } : {});
}

/** "Add to" with the change unknown: how many were added? (the start a, the end s) */
function changeQ(rnd: Rnd, level: Level, a: number, b: number, hi = 10): Question {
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
function addendStory(rnd: Rnd, level: Level, a: number, b: number, hi = 10): Question {
  const s = a + b, [N, M] = shuffled(rnd, NAMES), x = noun(rnd), opts = four(rnd, b, 0, hi);
  return make(level, `${N} and ${M} have ${s} ${x[1]} in all. ${N} has ${a}. How many ${x[1]} does ${M} have?`, String(b), opts.filter((o) => o !== b).map((o) => [String(o),
    o === s ? `${s} is how many they have together. Take away ${N}'s ${a} to find ${M}'s.` : o === a ? `${a} is how many ${N} has. Find ${M}'s part: ${a} and ___ make ${s}.`
      : `${a} and ${o} make ${a + o}, not ${s}.`]),
  `${b}. ${a} and ${b} make ${s}: count on from ${a}, ${onFrom(a, b)}. ${s} ${MINUS} ${a} = ${b}.`, { shuffle: true });
}

// ---- Grade 1 forms (pedagogical rules 2 and 3: 1.OA.1 unknowns in all positions, 1.OA.7 the equal sign, 1.OA.8 the unknown
// anywhere in an equation; the up-to-10 chapters use these instead of Kindergarten's forms) ----
/** "Which number sentence matches the picture?" with the total first ("9 = 4 + 5"; the turned-around sentence is never offered). */
function eqPick(rnd: Rnd, level: Level, question: string, a: number, b: number, pic: CountPic, op: "+" | "−", hi = 10): Question {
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
function leftWhole(rnd: Rnd, level: Level, n: number, k: number, hi = 10): Question {
  const r = n - k, opts = four(rnd, n, 0, Math.max(hi, n + 2));
  return make(level, `${r} = ___ ${MINUS} ${k}`, String(n), opts.filter((o) => o !== n).map((o) => [String(o), o < k ? `You cannot take ${k} away from ${o}.` : `${o} ${MINUS} ${k} = ${o - k}, not ${r}.`]),
    `${n}. ${n} ${MINUS} ${k} = ${r}: ${r} and the ${k} taken away make ${n}.`, { shuffle: true });
}
/** Start unknown (1.OA.1): "Mei had some shells. Tao gave Mei 3 more. Now Mei has 9. How many shells did Mei have at first?" */
function startAdd(rnd: Rnd, level: Level, a: number, b: number, hi = 10): Question {
  const s = a + b, [N, M] = shuffled(rnd, NAMES), x = noun(rnd), opts = four(rnd, a, 0, hi);
  const q = rnd() < 0.5 ? `${N} had some ${x[1]}. ${M} gave ${N} ${b} more. Now ${N} has ${s}. How many ${x[1]} did ${N} have at first?`
    : `Some birds sat on a branch. ${b} more ${b === 1 ? "bird flew" : "birds flew"} to the branch. Now there are ${s} birds. How many birds were there at first?`;
  return make(level, q, String(a), opts.filter((o) => o !== a).map((o) => [String(o),
    o === s ? `${s} is how many there are now. Take away the ${b} that came: ${s} ${MINUS} ${b} = ${a}.` : o === b ? `${b} is how many came. Find how many were there before: ${s} ${MINUS} ${b} = ${a}.` : `${o} + ${b} = ${o + b}, not ${s}.`]),
  `${a}. ${a} + ${b} = ${s}, so at first there were ${s} ${MINUS} ${b} = ${a}.`, { shuffle: true });
}
/** Start unknown, take from: "Mei had some stickers. Mei gave 3 to Tao. Now Mei has 5. How many stickers did Mei have at first?" */
function startSub(rnd: Rnd, level: Level, n: number, k: number, hi = 10): Question {
  const r = n - k, [N, M] = shuffled(rnd, NAMES), x = noun(rnd), opts = four(rnd, n, 0, Math.max(hi, n + 2));
  return make(level, `${N} had some ${x[1]}. ${N} gave ${k} to ${M}. Now ${N} has ${r}. How many ${x[1]} did ${N} have at first?`, String(n), opts.filter((o) => o !== n).map((o) => [String(o),
    o === r ? `${r} is how many ${N} has now. Add back the ${k} given away: ${r} + ${k} = ${n}.` : o === k ? `${k} is how many ${N} gave away. Add what is left: ${r} + ${k} = ${n}.` : o === r - k ? `You took away again. Add back what was given away: ${r} + ${k} = ${n}.` : `${o} ${MINUS} ${k} = ${o - k}, not ${r}.`]),
  `${n}. ${N} has ${r} left after giving ${k} away, so at first ${N} had ${r} + ${k} = ${n}.`, { shuffle: true });
}
/** The change unknown told as a story: "… Which number sentence matches the story?" ("4 + ___ = 9") */
function changeSentence(rnd: Rnd, level: Level, a: number, b: number): Question {
  const s = a + b, N = pick(rnd, NAMES), x = noun(rnd), right = `${a} + ___ = ${s}`;
  return make(level, `${N} has ${of(a, x)}. ${N} gets some more. Now ${N} has ${s}. Which number sentence matches the story?`, right, [
    [`${a} + ${s} = ___`, `The story does not add ${a} and ${s}: ${s} is how many ${N} has at the end.`],
    [`${s} + ___ = ${a}`, `${N} starts with ${a}, not ${s}.`],
    [`${a} ${MINUS} ___ = ${s}`, `${N} gets more: add, do not take away.`],
  ], `${right}. ${N} starts with ${a}, gets some more (the missing number), and ends with ${s}.`);
}
/** A cube train with the change unknown: "Mei's train has 4 cubes. Mei adds some cubes. Now the train has 9 cubes. How many cubes did Mei add?" */
function trainChange(rnd: Rnd, level: Level, a: number, b: number, withPic: boolean): Question {
  const s = a + b, N = pick(rnd, NAMES), opts = four(rnd, b, 0, 10);
  return make(level, `${N}'s train has ${of(a, NOUN.cube)}. ${N} adds some cubes. Now the train has ${s} cubes. How many cubes did ${N} add?`, String(b), opts.filter((o) => o !== b).map((o) => [String(o),
    o === s ? `${s} is the whole train now. Count only the cubes added: ${s} ${MINUS} ${a} = ${b}.` : o === a ? `${a} is how many cubes the train had. Count on from ${a} to ${s}.` : `${a} + ${o} = ${a + o}, not ${s}.`]),
  `${b}. From ${a}, count on to ${s}: ${onFrom(a, b)}. ${a} + ${b} = ${s}.`, { shuffle: true, ...(withPic ? { pic: train2(rnd, a, b) } : {}) });
}
/** "Tao's train has 9 cubes. Tao takes some off. Now the train has 5 cubes. How many cubes did Tao take off?" */
function trainTakeChange(rnd: Rnd, level: Level, n: number, k: number, withPic: boolean): Question {
  const r = n - k, N = pick(rnd, NAMES), opts = four(rnd, k, 0, 10);
  return make(level, `${N}'s train has ${n} cubes. ${N} takes some off. Now the train has ${of(r, NOUN.cube)}. How many cubes did ${N} take off?`, String(k), opts.filter((o) => o !== k).map((o) => [String(o),
    o === r ? `${r} is how many cubes are left. Find how many came off: ${n} ${MINUS} ${r} = ${k}.` : o === n ? `${n} is the whole train before. Find how many came off: ${n} ${MINUS} ${r} = ${k}.` : `${n} ${MINUS} ${o} = ${n - o}, not ${r}.`]),
  `${k}. ${r} and ${k} make ${n}, so ${n} ${MINUS} ${r} = ${k}.`, { shuffle: true, ...(withPic ? { pic: trainOff(rnd, n, k) } : {}) });
}
/** "Mei's train has 4 cubes. Mei snaps on 3 more cubes. How many cubes long is the train now?" */
function trainAdd(rnd: Rnd, level: Level, a: number, b: number, withPic: boolean): Question {
  const N = pick(rnd, NAMES);
  return addQ(rnd, level, `${N}'s train has ${of(a, NOUN.cube)}. ${N} snaps on ${b} more ${b === 1 ? "cube" : "cubes"}. How many cubes long is the train now?`, a, b, "the train at first", `the ${b} more`, withPic ? { pic: train2(rnd, a, b) } : {});
}
/** "Tao's train has 9 cubes. Tao snaps off 4. How many cubes long is the train now?" */
function trainSub(rnd: Rnd, level: Level, n: number, k: number, withPic: boolean): Question {
  const N = pick(rnd, NAMES);
  return subQ(rnd, level, `${N}'s train has ${n} cubes. ${N} snaps off ${k}. How many cubes long is the train now?`, n, k, "the whole train before", "the cubes snapped off", withPic ? { pic: trainOff(rnd, n, k) } : {});
}
/** "How many jumps forward from 4 to 9 on the number line?" (the change unknown on a number line) */
function lineJumps(rnd: Rnd, level: Level, from: number, to: number, hi = 10): Question {
  const d = Math.abs(to - from), back = to < from, opts = four(rnd, d, 0, hi);
  return make(level, `How many jumps ${back ? "back" : "forward"} from ${from} to ${to} on the number line?`, String(d), opts.filter((o) => o !== d).map((o) => [String(o),
    o === to ? `${to} is where you land, not how many jumps.` : o === from ? `${from} is where you start, not how many jumps.` : `From ${from}, ${o} ${o === 1 ? "jump" : "jumps"} ${back ? "back" : "forward"} land on ${back ? from - o : from + o}, not ${to}.`]),
  `${d}. From ${from}, jump ${back ? "back" : "forward"} one at a time until you reach ${to}: that is ${d} ${d === 1 ? "jump" : "jumps"}. ${back ? `${from} ${MINUS} ${d} = ${to}` : `${from} + ${d} = ${to}`}.`, { shuffle: true, pic: hopsPic(from, 0, false, hi) });
}
/** "Which addition fact is related to 4 + 5 = 9?" (its turned-around fact) */
function relAddPick(rnd: Rnd, level: Level, a: number, b: number): Question {
  const s = a + b, right = `${b} + ${a} = ${s}`;
  const cand: [string, string][] = shuffled(rnd, [[`${s} + ${a} = ${s + a}`, `That is true, but it adds ${s}: a related fact uses ${a}, ${b} and ${s} the same way.`], [`${b} + ${b} = ${2 * b}`, `That is true, but it does not use ${a} and ${s}.`],
    [`${b} + ${a} = ${s + 1}`, `${b} + ${a} makes ${s}, not ${s + 1}.`], [`${a} + ${a} = ${2 * a}`, `That is true, but it does not use ${b} and ${s}.`]] as [string, string][]);
  return make(level, `${a} + ${b} = ${s}. Which addition fact is related?`, right, cand.slice(0, 3), `${right}. The same numbers in the other order make the same sum.`);
}
/** "Which number sentence is true? Look at both sides of =." with the turned-around sentence as the true one ("4 + 6 = 6 + 4"). */
function turnPick(rnd: Rnd, level: Level, a: number, b: number): Question {
  const s = a + b, right = `${a} + ${b} = ${b} + ${a}`, wrong: [string, string][] = [];
  for (const [x, y] of shuffled(rnd, [[b, a + 1], [b + 1, a], [b, a - 1], [b - 1, a], [a, b + 1], [b + 2, a], [b, a + 2], [a, b - 1]] as [number, number][])) {
    if (wrong.length === 3 || x < 1 || y < 1 || x + y === s || wrong.some(([o]) => o === `${a} + ${b} = ${x} + ${y}`)) continue;
    wrong.push([`${a} + ${b} = ${x} + ${y}`, `${a} + ${b} makes ${s}, but ${x} + ${y} makes ${x + y}: the two sides are not the same.`]);
  }
  return make(level, "Which number sentence is true? Look at both sides of =.", right, wrong, `${right}. The same two numbers in the other order: both sides make ${s}.`);
}
/** "___ + 4 = 4 + 6" (adding in any order, with the unknown first) */
function turnFirst(rnd: Rnd, level: Level, a: number, b: number): Question {
  const opts = four(rnd, b, 0, 10);
  return make(level, `___ + ${a} = ${a} + ${b}`, String(b), opts.filter((o) => o !== b).map((o) => [String(o), `${o} + ${a} = ${o + a}, but ${a} + ${b} = ${a + b}.`]),
    `${b}. ${b} + ${a} and ${a} + ${b} use the same numbers, so both make ${a + b}.`, { shuffle: true });
}
/** "What number makes both true? 9 − 4 = ___ and 4 + ___ = 9" (think addition) */
function thinkBoth(rnd: Rnd, level: Level, n: number, k: number, hi = 10): Question {
  const r = n - k, opts = four(rnd, r, 0, hi);
  return make(level, `What number makes both true? ${n} ${MINUS} ${k} = ___ and ${k} + ___ = ${n}`, String(r), opts.filter((o) => o !== r).map((o) => [String(o), o === n ? `${n} is the whole. The same missing part goes in both sentences.` : `${k} + ${o} = ${k + o}, not ${n}.`]),
    `${r}. ${k} + ${r} = ${n}, so ${n} ${MINUS} ${k} = ${r}: one number fits both.`, { shuffle: true });
}
/** "Which number sentence tells how many more stars there are than hearts?" (a > b, the two rows to compare) */
function compareSentence(_rnd: Rnd, level: Level, tA: Thing, tB: Thing, a: number, b: number): Question {
  const d = a - b, A = NOUN[tA], B = NOUN[tB], right = `${a} ${MINUS} ${b} = ${d}`;
  const cand: [string, string][] = [[`${a} + ${b} = ${a + b}`, "That adds the two groups. To compare, find the difference: subtract."], [`${a} ${MINUS} ${b} = ${d + 1}`, `${a} ${MINUS} ${b} leaves ${d}, not ${d + 1}.`],
    d > 1 ? [`${a} ${MINUS} ${b} = ${d - 1}`, `${a} ${MINUS} ${b} leaves ${d}, not ${d - 1}.`] : [`${a + 1} ${MINUS} ${b} = ${d + 1}`, `There are ${a} ${A[1]}, not ${a + 1}.`]];
  return make(level, `Which number sentence tells how many more ${A[1]} there are than ${B[1]}?`, right, cand, `${right}. ${of(a, A)} and ${of(b, B)}: ${a} ${MINUS} ${b} = ${d} more ${d === 1 ? A[0] : A[1]}.`,
    { pic: { kind: "pair", top: many(a, tA), bottom: many(b, tB), match: false } });
}
/** "How many more hearts are needed to have as many hearts as stars?" (equalize, a > b) */
function equalize(rnd: Rnd, level: Level, tA: Thing, tB: Thing, a: number, b: number): Question {
  const d = a - b, A = NOUN[tA], B = NOUN[tB], opts = four(rnd, d, 0, 10);
  return make(level, `How many more ${B[1]} are needed to have as many ${B[1]} as ${A[1]}?`, String(d), opts.filter((o) => o !== d).map((o) => [String(o),
    o === a ? `${a} is how many ${A[1]} there are. Find how many ${B[1]} are missing: ${a} ${MINUS} ${b} = ${d}.` : o === b ? `${b} is how many ${B[1]} there are now. Find how many are missing: ${a} ${MINUS} ${b} = ${d}.` : `${b} + ${o} = ${b + o}, not ${a}.`]),
  `${d}. ${b} + ${d} = ${a}: with ${d} more there are as many ${B[1]} as ${A[1]}.`, { shuffle: true, pic: { kind: "pair", top: many(a, tA), bottom: many(b, tB), match: true } });
}
/** "Which ten frame needs 3 more to be full?" (picture answers: ten frames of one kind) */
function frameFull(rnd: Rnd, level: Level, t: Thing, e: number): Question {
  const n = 10 - e, N = NOUN[t], lab = (k: number) => `a ten frame with ${of(k, N)}`;
  const ks = shuffled(rnd, [n - 2, n - 1, n + 1, n + 2, n - 3].filter((k) => k >= 1 && k <= 10)).slice(0, 3);
  return pickOne(rnd, level, `Which ten frame needs ${e} more to be full?`, [n, ...ks].map((k) => ({ label: lab(k), pic: { kind: "frame", cells: [...many(k, t), ...many(10 - k, null)] } as CountPic, ok: k === n,
    why: k === n ? `It has ${k}, and ${k} + ${e} = 10.` : `It has ${k}: it needs ${10 - k} more, not ${e}.` })));
}
/** "Which ten frame shows 5 + 3?" (a full top row of coins and mooncakes below) */
function fivePick(rnd: Rnd, level: Level, k: number): Question {
  const lab = (x: number) => `5 coins and ${of(x, NOUN.mooncake)}`, ks = shuffled(rnd, [k - 1, k + 1, k - 2, k + 2, k + 3, k - 3].filter((x) => x >= 1 && x <= 5)).slice(0, 3);
  return pickOne(rnd, level, `Which ten frame shows 5 + ${k}?`, [k, ...ks].map((x) => ({ label: lab(x), pic: five(x), ok: x === k, why: x === k ? `A full row of 5 and ${k} more: 5 + ${k} = ${5 + k}.` : `It shows 5 + ${x}, not 5 + ${k}.` })));
}
/** "Which number sentence says this? Nine is the same as four plus five." / "Four plus what number makes nine?" */
function wordsEq(rnd: Rnd, level: Level, a: number, b: number, form: 0 | 1): Question {
  const s = a + b;
  if (form) {
    const words = `${cap(W(a))} plus what number makes ${W(s)}?`, right = `${a} + ___ = ${s}`;
    return make(level, `Which number sentence says this? ${words}`, right, [[`${a} + ${s} = ___`, `The words ask what goes with ${W(a)} to make ${W(s)}, not ${W(a)} plus ${W(s)}.`],
      [`${s} + ___ = ${a}`, `The words start with ${W(a)}, not ${W(s)}.`], [`${a} ${MINUS} ___ = ${s}`, "The words say plus: use +."]], `${right}. ${words.replace(/\?$/, "")}: ${right}.`);
  }
  const words = `${cap(W(s))} is the same as ${W(a)} plus ${W(b)}.`, right = `${s} = ${a} + ${b}`;
  const cand: [string, string][] = shuffled(rnd, [[`${s} = ${a} + ${b + 1}`, `The words say ${W(b)}, not ${W(b + 1)}.`], [`${s + 1} = ${a} + ${b}`, `The words start with ${W(s)}, not ${W(s + 1)}.`],
    [`${s} = ${a + 1} + ${b}`, `The words say ${W(a)}, not ${W(a + 1)}.`], [`${s} = ${a} ${MINUS} ${b}`, "The words say plus: use +."]] as [string, string][]);
  return make(level, `Which number sentence says this? ${words}`, right, cand.slice(0, 3), `${right}. ${words.replace(/\.$/, "")}: ${right}.`);
}
/** "Which model shows 4 + 5 = 9?" (all four answers the same kind of model: number lines, ten frames, cube trains or two groups) */
function modelsMatch(rnd: Rnd, level: Level, a: number, b: number, kind: 0 | 1 | 2 | 3): Question {
  const [c, d] = shuffled(rnd, THINGS4), t = pick(rnd, THINGS4);
  const model = (x: number, y: number): [string, CountPic] => [
    [`a number line: from ${x}, ${y} ${y === 1 ? "jump" : "jumps"}`, hopsPic(x, y)],
    [`a ten frame: ${x} and ${y}`, { kind: "frame", cells: [...many(x, c), ...many(y, d), ...many(10 - x - y, null)] }],
    [`a cube train: ${x} and ${y}`, { kind: "cubes", towers: [[...many(x, "red"), ...many(y, "blue")] as CubeColour[]], across: true, slots: 10 }],
    [`two groups: ${x} and ${y}`, sumPic(t, x, y)],
  ][kind] as [string, CountPic];
  const opts: Opt[] = [{ label: model(a, b)[0], pic: model(a, b)[1], ok: true, why: `It shows ${a} and ${b}: ${a} + ${b} = ${a + b}.` }];
  for (const [x, y] of shuffled(rnd, [[a + 1, b], [a, b + 1], [a - 1, b], [a, b - 1], [a + 1, b - 1], [a - 1, b + 1], [a + 2, b], [a, b + 2], [a - 1, b - 1], [a - 2, b], [a, b - 2]] as [number, number][])) {
    if (opts.length === 4) break;
    if (x < 1 || y < 1 || x + y > 10 || (kind === 3 && (x > 5 || y > 5)) || (x === b && y === a) || opts.some((o) => o.label === model(x, y)[0])) continue;
    opts.push({ label: model(x, y)[0], pic: model(x, y)[1], ok: false, why: `It shows ${x} and ${y}: ${x} + ${y}, not ${a} + ${b}.` });
  }
  return pickOne(rnd, level, `Which model shows ${a} + ${b} = ${a + b}?`, opts);
}
/** "Which model shows 9 − 4 = 5?" (number lines back, things crossed out or cube trains) */
function modelsMatchSub(rnd: Rnd, level: Level, n: number, k: number, kind: 0 | 1 | 2): Question {
  const t = pick(rnd, THINGS4), colour = pick(rnd, ["red", "blue", "yellow", "green"] as CubeColour[]);
  const model = (x: number, y: number): [string, CountPic] => [
    [`a number line: from ${x}, ${y} ${y === 1 ? "jump" : "jumps"} back`, hopsPic(x, y, true)],
    [`${of(x, NOUN[t])} with ${y} crossed out`, awayPic(t, x, y)],
    [`a train of ${x} cubes with ${y} taken off`, { kind: "trainAway", n: x, k: y, colour } as CountPic],
  ][kind] as [string, CountPic];
  const opts: Opt[] = [{ label: model(n, k)[0], pic: model(n, k)[1], ok: true, why: `It shows ${n} take away ${k}: ${n} ${MINUS} ${k} = ${n - k}.` }];
  for (const [x, y] of shuffled(rnd, [[n + 1, k], [n, k + 1], [n - 1, k], [n, k - 1], [n, n - k], [n + 1, k + 1], [n - 1, k - 1], [n + 2, k], [n - 2, k], [n, k - 2]] as [number, number][])) {
    if (opts.length === 4) break;
    if (y < 1 || y >= x || x > 10 || opts.some((o) => o.label === model(x, y)[0])) continue;
    opts.push({ label: model(x, y)[0], pic: model(x, y)[1], ok: false, why: `It shows ${x} take away ${y}: ${x} ${MINUS} ${y}, not ${n} ${MINUS} ${k}.` });
  }
  return pickOne(rnd, level, `Which model shows ${n} ${MINUS} ${k} = ${n - k}?`, opts);
}

/** Both parts unknown: "Mei has 7 shells. Some are big and some are small. Which could be the number of big and small shells?" */
function bothQ(rnd: Rnd, level: Level, s: number, which?: number): Question {
  const N = pick(rnd, NAMES), x = noun(rnd), drawn = int(rnd, 0, 2), form = which ?? drawn;
  const q = [`${N} has ${s} ${x[1]}. Some are big and some are small. Which could be the number of big and small ${x[1]}?`,
    `${N} puts ${s} ${x[1]} into two boxes. Each box gets at least 1. Which could be how many go in each box?`,
    `There are ${s} lanterns on two strings. Each string has at least 1. Which could be how many are on each string?`][form];
  const lab = (p: number, r: number) => (form === 0 ? `${p} big and ${r} small` : `${p} and ${r}`);
  const a = int(rnd, 1, s - 1), right = lab(a, s - a), bad = new Map<string, number>();
  while (bad.size < 3) { const p = int(rnd, 1, 9), r = int(rnd, 1, 9); if (p + r !== s && Math.abs(p + r - s) <= 3 && !bad.has(lab(p, r))) bad.set(lab(p, r), p + r); }
  return make(level, q, right, [...bad].map(([l, v]) => [l, `${l.replace(/ big| small/g, "").replace(" and ", " + ")} = ${v}, not ${s}. The two parts must make ${s}.`]),
    `${right}. ${a} + ${s - a} = ${s}. Other pairs that make ${s} could be right too, but this is the only one here.`);
}

/** Compare stories: how many more / fewer (d = big − small), or the bigger or smaller number unknown. */
function cmpStory(rnd: Rnd, level: Level, big: number, small: number, kind: "more" | "fewer"): Question {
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
function cmpUnknown(rnd: Rnd, level: Level, a: number, d: number, kind: "more" | "fewer", hi = 10): Question {
  const [N, M] = shuffled(rnd, NAMES), x = noun(rnd), r = kind === "more" ? a + d : a - d, opts = four(rnd, r, 0, hi);
  const how = kind === "more" ? `${M} has ${d} more than ${N}'s ${a}: ${a} + ${d} = ${r}` : `${M} has ${d} fewer than ${N}'s ${a}: ${a} ${MINUS} ${d} = ${r}`;
  return make(level, `${N} has ${of(a, x)}. ${M} has ${d} ${kind} ${it(d, x)} than ${N}. How many ${x[1]} does ${M} have?`, String(r), opts.filter((o) => o !== r).map((o) => [String(o),
    o === a ? `${a} is how many ${N} has. ${cap(how)}.` : o === d ? `${d} is how many ${kind}, not how many ${M} has. ${cap(how)}.`
      : o === (kind === "more" ? a - d : a + d) ? `${M} has ${kind}, not ${kind === "more" ? "fewer" : "more"}. ${cap(how)}.` : `Not ${o}. ${cap(how)}.`]),
  `${r}. ${cap(how)}.`, { shuffle: true });
}

/** Compare two-digit numbers: why `x` is greater than `y` (the tens first, then the ones). */
const tensOf = (n: number) => `${Math.floor(n / 10)} ${Math.floor(n / 10) === 1 ? "ten" : "tens"}`;
function whyGreater(x: number, y: number): string {
  const [g, l] = x > y ? [x, y] : [y, x];
  return Math.floor(g / 10) !== Math.floor(l / 10) ? `${g} has ${tensOf(g)} and ${l} has ${tensOf(l)}, so ${g} is greater`
    : `${g} and ${l} both have ${tensOf(g)}, and ${g % 10} ones is more than ${l % 10}, so ${g} is greater`;
}
/** Two-digit numbers for comparing (13 and 31 are the introduction's example; never used here). */
function num2(rnd: Rnd, lo: number, hi: number, not: number[]): number {
  for (;;) { const n = int(rnd, lo, hi); if (n !== 13 && n !== 31 && !not.includes(n)) return n; }
}
/** "Mei has 46 stickers. Tao has 64 stickers. Which sentence is true?" */
function cmp100(rnd: Rnd, level: Level, sameTens: boolean): Question {
  const [N, M] = shuffled(rnd, NAMES), x = noun(rnd);
  let a: number, b: number;
  for (;;) {
    a = num2(rnd, 11, 98, []);
    b = sameTens ? 10 * Math.floor(a / 10) + int(rnd, 0, 9) : rnd() < 0.4 && a % 10 !== 0 ? 10 * (a % 10) + Math.floor(a / 10) : num2(rnd, 11, 98, [a]);
    if (b !== a && b >= 10 && b <= 99 && b !== 13 && b !== 31) break;
  }
  const list = [
    { text: `${N} has more ${x[1]} than ${M}.`, ok: a > b }, { text: `${N} has fewer ${x[1]} than ${M}.`, ok: a < b },
    { text: `${M} has more ${x[1]} than ${N}.`, ok: b > a }, { text: `${M} has fewer ${x[1]} than ${N}.`, ok: b < a },
    { text: `${N} and ${M} have the same number of ${x[1]}.`, ok: false },
  ];
  const [right, wrong] = oneTrue(rnd, list), why = `${whyGreater(a, b)}.`;
  return make(level, `${N} has ${a} ${x[1]}. ${M} has ${b} ${x[1]}. Which sentence is true?`, right.text, wrong.map((w) => [w.text, `Not true: ${N} has ${a} and ${M} has ${b}. ${cap(why)}`]), `${right.text} ${cap(why)}`);
}
/** "Four friends count shells. … Who has the most shells?" (or the fewest) */
function most100(rnd: Rnd, level: Level, kind: "most" | "fewest", close: boolean): Question {
  const names = shuffled(rnd, NAMES).slice(0, 4), x = noun(rnd), ns: number[] = [];
  const add = (n: number) => { if (n >= 10 && n <= 99 && n !== 13 && n !== 31 && !ns.includes(n)) ns.push(n); };
  if (close) { // the two numbers that decide have the same tens; the other two are clearly below (most) or above (fewest)
    const t = kind === "most" ? int(rnd, 3, 9) : int(rnd, 1, 7);
    while (ns.length < 2) add(10 * t + int(rnd, 0, 9));
    while (ns.length < 4) add(kind === "most" ? int(rnd, 10, 10 * t - 1) : int(rnd, 10 * t + 10, 99));
  } else { // one number and its digits the other way round (46 and 64), and two more
    let a: number;
    do a = int(rnd, 12, 98); while (a % 10 === 0 || a % 10 === Math.floor(a / 10) || a === 13 || a === 31);
    add(a); add(10 * (a % 10) + Math.floor(a / 10));
    while (ns.length < 4) add(int(rnd, 10, 99));
  }
  const order = shuffled(rnd, [0, 1, 2, 3]), vs = order.map((j) => ns[j]);
  const w = kind === "most" ? vs.indexOf(Math.max(...vs)) : vs.indexOf(Math.min(...vs)), W0 = names[w], wn = vs[w];
  const list = `${names[0]} has ${vs[0]}, ${names[1]} has ${vs[1]}, ${names[2]} has ${vs[2]} and ${names[3]} has ${vs[3]}`;
  return make(level, `Four friends count ${x[1]}. ${list}. Who has the ${kind} ${x[1]}?`, W0, names.filter((_, i) => i !== w).map((n) => { const v = vs[names.indexOf(n)];
    return [n, `${n} has ${v}, and ${W0} has ${wn}: ${whyGreater(v, wn)}.`]; }),
  `${W0}. ${W0} has ${wn}. Compare the tens first, then the ones: ${wn} is the ${kind === "most" ? "greatest" : "least"} of the four numbers.`);
}
/** "What does the cube train show? Choose the subtraction sentence." */
const trainShows = (rnd: Rnd, level: Level, n: number, k: number) =>
  sentencePickSub(rnd, level, "What does the cube train show? Choose the subtraction sentence.", n, k, { pic: trainOff(rnd, n, k) }, "the cube train shows");

const STORY_ALL = (rnd: Rnd, i: number, level: Level): Question => {
  if (i % 2 === 0) { const [a, b] = lp1(rnd, i); return storyQ(rnd, level, i % 4 ? togetherStory(rnd, a, b, i) : addStory(rnd, a, b, undefined, i), a, b); }
  const [n, k] = sk1(rnd, i); return storySub(rnd, level, i === 3 ? apartStory(rnd, n, k) : fromStory(rnd, n, k), n, k);
};
const PAIRS4: [Thing, Thing][] = [["coin", "mooncake"], ["star", "heart"], ["mooncake", "coin"], ["heart", "star"]];

const T1 = {
  pictureStories: (rnd: Rnd): Question[] => six((i, level) => { const [a, b] = lp1(rnd, i, true), t = pick(rnd, STORY_PICS), st = addStory(rnd, a, b, t, i);
    return i % 3 === 2 ? storyQ(rnd, level, st, a, b, { pic: sumPic(t, a, b) }) : i === 4 ? eqPick(rnd, level, "Which number sentence matches the picture?", a, b, sumPic(t, a, b), "+") : storySentence(rnd, level, st, a, b, { pic: sumPic(t, a, b) }); }),
  addTo: (rnd: Rnd): Question[] => six((i, level) => { const [a, b] = lp1(rnd, i); return storyQ(rnd, level, addStory(rnd, a, b, undefined, i), a, b); }),
  addCubes: (rnd: Rnd): Question[] => six((i, level) => { const [a, b] = lp1(rnd, i);
    return [() => trainAdd(rnd, level, a, b, true), () => eqPick(rnd, level, "Which number sentence matches the cubes?", a, b, train2(rnd, a, b), "+"), () => trainChange(rnd, level, a, b, true),
      () => eqPick(rnd, level, "Which number sentence matches the cubes?", a, b, train2(rnd, a, b), "+"), () => trainChange(rnd, level, a, b, false), () => trainAdd(rnd, level, a, b, false)][i](); }),
  addTrains: (rnd: Rnd): Question[] => six((i, level) => { const [a, b] = lp1(rnd, i); return i % 2 ? trainChange(rnd, level, a, b, i < 4) : trainAdd(rnd, level, a, b, i < 4); }),
  addToWrite: (rnd: Rnd): Question[] => six((i, level) => { const [a, b] = lp1(rnd, i); return i % 3 === 2 ? changeSentence(rnd, level, a, b) : i % 3 === 1 ? storyQ(rnd, level, addStory(rnd, a, b, undefined, i), a, b) : storySentence(rnd, level, addStory(rnd, a, b, undefined, i), a, b); }),
  words: (rnd: Rnd): Question[] => six((i, level) => wordsEq(rnd, level, ...lp1(rnd, i), (i % 2) as 0 | 1)),
  sentencePictures: (rnd: Rnd): Question[] => { const ts = shuffled(rnd, THINGS4); return six((i, level) => { const [a, b] = lp1(rnd, i, true), t = ts[i % 4];
    return i === 1 || i === 4 ? leftSum(rnd, level, a, b, sumPic(t, a, b)) : eqPick(rnd, level, "Which number sentence matches the picture?", a, b, sumPic(t, a, b), "+"); }); },
  together: (rnd: Rnd): Question[] => six((i, level) => { const [a, b] = lp1(rnd, i); return i === 5 ? addendStory(rnd, level, a, b) : storyQ(rnd, level, togetherStory(rnd, a, b, i), a, b); }),
  togetherCubes: (rnd: Rnd): Question[] => six((i, level) => { const [a, b] = lp1(rnd, i);
    return i % 3 === 0 ? joinTrains(rnd, level, a, b, i < 3) : i % 3 === 1 ? eqPick(rnd, level, "Which number sentence matches the cubes?", a, b, train2(rnd, a, b), "+") : addendStory(rnd, level, a, b); }),
  togetherTrains: (rnd: Rnd): Question[] => six((i, level) => { const [a, b] = lp1(rnd, i); return i % 2 ? trainChange(rnd, level, a, b, i < 4) : joinTrains(rnd, level, a, b, i < 4); }),
  togetherWrite: (rnd: Rnd): Question[] => six((i, level) => { const [a, b] = lp1(rnd, i); return i === 5 ? addendStory(rnd, level, a, b) : i % 2 ? storyQ(rnd, level, togetherStory(rnd, a, b, i), a, b) : storySentence(rnd, level, togetherStory(rnd, a, b, i), a, b); }),
  modelShows: (rnd: Rnd): Question[] => six((i, level) => { const [a, b] = lp1(rnd, i, true), [c, d] = shuffled(rnd, THINGS4);
    return i >= 4 ? modelsMatch(rnd, level, a, b, (i % 2 ? 0 : 1) as 0 | 1) : eqPick(rnd, level, "Which number sentence does the model show?", a, b, i % 2 ? { kind: "frame", cells: [...many(a, c), ...many(b, d), ...many(10 - a - b, null)] } : sumPic(c, a, b), "+"); }),
  decompose: (rnd: Rnd): Question[] => six((i, level) => { const [a, b] = lp1(rnd, i), n = a + b;
    return [() => leftSum(rnd, level, a, b), () => firstBlank(rnd, level, a, b), () => bothQ(rnd, level, n), () => leftSum(rnd, level, a, b), () => wayNot(rnd, level, Math.max(4, n)), () => trueSides(rnd, level, i, "+", lp1)][i](); }),
  both: (rnd: Rnd): Question[] => six((i, level) => bothQ(rnd, level, int(rnd, ...([[5, 7], [7, 9], [9, 10]][Math.floor(i / 2)] as [number, number])), i % 3)),
  makeNumber: (rnd: Rnd): Question[] => six((i, level) => { const [a, b] = lp1(rnd, i); return [() => wayNot(rnd, level, Math.max(4, a + b)), () => leftSum(rnd, level, a, b), () => firstBlank(rnd, level, a, b),
    () => wayNot(rnd, level, Math.max(4, a + b)), () => trueSides(rnd, level, i, "+", lp1), () => leftSum(rnd, level, a, b)][i](); }),
  subPictures: (rnd: Rnd): Question[] => { const ts = shuffled(rnd, THINGS4); return six((i, level) => { const [n, k] = sk1(rnd, i), t = ts[i % 4];
    return i === 4 ? modelsMatchSub(rnd, level, n, k, 1) : i % 2 ? leftDiff(rnd, level, n, k, awayPic(t, n, k)) : eqPick(rnd, level, "Which number sentence matches the picture?", n, k, awayPic(t, n, k), "−"); }); },
  subPictureStories: (rnd: Rnd): Question[] => six((i, level) => { const [n, k] = sk1(rnd, i), t = pick(rnd, STORY_PICS), st = fromStory(rnd, n, k, t, i);
    return i % 3 === 2 ? storySub(rnd, level, st, n, k, { pic: awayPic(t, n, k) }) : storySentenceSub(rnd, level, st, n, k, { pic: awayPic(t, n, k) }); }),
  subTrains: (rnd: Rnd): Question[] => six((i, level) => { const [n, k] = sk1(rnd, i); return i % 2 ? trainTakeChange(rnd, level, n, k, i < 4) : trainSub(rnd, level, n, k, i < 4); }),
  takeFrom: (rnd: Rnd): Question[] => six((i, level) => { const [n, k] = sk1(rnd, i); return storySub(rnd, level, fromStory(rnd, n, k, undefined, i), n, k); }),
  subCubes: (rnd: Rnd): Question[] => six((i, level) => { const [n, k] = sk1(rnd, i);
    return [() => trainSub(rnd, level, n, k, true), () => eqPick(rnd, level, "Which number sentence matches the cubes?", n, k, trainOff(rnd, n, k), "−"), () => trainTakeChange(rnd, level, n, k, true),
      () => leftDiff(rnd, level, n, k, trainOff(rnd, n, k)), () => trainTakeChange(rnd, level, n, k, false), () => leftDiff(rnd, level, n, k)][i](); }),
  subModel: (rnd: Rnd): Question[] => six((i, level) => { const [n, k] = sk1(rnd, i);
    return i >= 4 ? modelsMatchSub(rnd, level, n, k, (i % 2 ? 0 : 2) as 0 | 2) : eqPick(rnd, level, "Which number sentence does the model show?", n, k, i % 2 ? trainOff(rnd, n, k) : awayPic(pick(rnd, THINGS4), n, k), "−"); }),
  moreStories: (rnd: Rnd): Question[] => six((i, level) => { const [a, b] = lp1(rnd, i); return i === 5 ? cmpUnknown(rnd, level, a, b, "more") : cmpStory(rnd, level, Math.max(a, b) + (a === b ? 1 : 0), Math.min(a, b), "more"); }),
  morePictures: (rnd: Rnd): Question[] => six((i, level) => { const [lo, hi] = [[4, 7], [6, 9], [8, 10]][Math.floor(i / 2)], a = int(rnd, lo, hi), b = int(rnd, Math.max(1, a - 5), a - 1), [tA, tB] = pick(rnd, PAIRS4);
    return i % 2 ? equalize(rnd, level, tA, tB, a, b) : compareSentence(rnd, level, tA, tB, a, b); }),
  compare100: (rnd: Rnd): Question[] => [cmp100(rnd, "easy", false), cmp100(rnd, "easy", false), most100(rnd, "medium", "most", false), cmp100(rnd, "medium", true), most100(rnd, "hard", "most", true), most100(rnd, "hard", "fewest", true)],
  fewerStories: (rnd: Rnd): Question[] => six((i, level) => { const [a, b] = lp1(rnd, i); return i === 5 ? cmpUnknown(rnd, level, a + b, Math.min(a, b), "fewer") : cmpStory(rnd, level, Math.max(a, b) + (a === b ? 1 : 0), Math.min(a, b), "fewer"); }),
  moreFewerStories: (rnd: Rnd): Question[] => six((i, level) => { const [a, b] = lp1(rnd, i);
    return i === 4 ? cmpUnknown(rnd, level, Math.min(a, b), Math.max(a, b) - Math.min(a, b) || 1, "more") : i === 5 ? cmpUnknown(rnd, level, a + b, Math.min(a, b), "fewer")
      : cmpStory(rnd, level, Math.max(a, b) + (a === b ? 1 : 0), Math.min(a, b), i % 2 ? "fewer" : "more"); }),
  moreFewerPictures: (rnd: Rnd): Question[] => six((i, level) => { const [lo, hi] = [[4, 7], [6, 9], [8, 10]][Math.floor(i / 2)], a = int(rnd, lo, hi), b = int(rnd, Math.max(1, a - 5), a - 1), [tA, tB] = pick(rnd, PAIRS4);
    return i % 2 ? equalize(rnd, level, tA, tB, a, b) : compareSentence(rnd, level, tA, tB, a, b); }),
  change: (rnd: Rnd): Question[] => six((i, level) => { const [a, b] = lp1(rnd, i); return i === 5 ? startAdd(rnd, level, a, b) : changeQ(rnd, level, a, b); }),
  changeSentence: (rnd: Rnd): Question[] => six((i, level) => { const [a, b] = lp1(rnd, i); return [() => leftSum(rnd, level, a, b), () => lineJumps(rnd, level, a, a + b), () => changeSentence(rnd, level, a, b),
    () => leftSum(rnd, level, a, b), () => lineJumps(rnd, level, a, a + b), () => changeSentence(rnd, level, a, b)][i](); }),
  oneUnknown: (rnd: Rnd): Question[] => six((i, level) => { const [a, b] = lp1(rnd, i);
    return i % 3 === 0 ? changeQ(rnd, level, a, b) : i % 3 === 1 ? addendStory(rnd, level, a, b) : startAdd(rnd, level, a, b); }),
  addSentences: (rnd: Rnd): Question[] => six((i, level) => { const [a, b] = lp1(rnd, i); return i === 5 ? changeSentence(rnd, level, a, b) : storySentence(rnd, level, i % 2 ? togetherStory(rnd, a, b, i) : addStory(rnd, a, b, undefined, i), a, b); }),
  subSentences: (rnd: Rnd): Question[] => six((i, level) => { const [n, k] = sk1(rnd, i), st = i === 4 ? apartStory(rnd, n, k) : fromStory(rnd, n, k, undefined, i);
    return i === 1 || i === 3 ? storySub(rnd, level, st, n, k) : storySentenceSub(rnd, level, st, n, k); }),
  trainShows: (rnd: Rnd): Question[] => six((i, level) => { const [n, k] = sk1(rnd, i); return i === 1 || i === 3 ? trainTakeChange(rnd, level, n, k, i === 1) : trainShows(rnd, level, n, k); }),
  facts: (rnd: Rnd): Question[] => six((i, level) => { const [a, b] = lp1(rnd, i);
    return [() => leftSum(rnd, level, a, b), () => leftDiff(rnd, level, a + b, b), () => firstBlank(rnd, level, a, b), () => leftWhole(rnd, level, a + b, b),
      () => trueOne(rnd, level, i, undefined, lp1), () => falseOne(rnd, level, i, undefined, lp1)][i](); }),
  addSubStories: (rnd: Rnd): Question[] => six((i, level) => { if (i === 5) { const [n, k] = sk1(rnd, i); return startSub(rnd, level, n, k); } if (i === 4) { const [a, b] = lp1(rnd, i); return startAdd(rnd, level, a, b); } return STORY_ALL(rnd, i, level); }),
  addModel: (rnd: Rnd): Question[] => six((i, level) => { const [a, b] = lp1(rnd, i, true); return i % 3 === 1 ? eqPick(rnd, level, "Which number sentence does the model show?", a, b, hopsPic(a, b), "+") : modelsMatch(rnd, level, a, b, (i % 4) as 0 | 1 | 2 | 3); }),
  subModelPick: (rnd: Rnd): Question[] => six((i, level) => { const [n, k] = sk1(rnd, i); return i % 3 === 1 ? eqPick(rnd, level, "Which number sentence does the model show?", n, k, hopsPic(n, k, true), "−") : modelsMatchSub(rnd, level, n, k, (i % 3) as 0 | 1 | 2); }),
};

// ---- Introductions (examples use numbers past 10, or 13 and 31, which no question uses) ----
/** Grade 1's addition sentences part: its example (20 + 3 = 23) is past every Grade 1 question. */
const SENT1: IntroPart = { heading: "Addition sentences", text: "An addition sentence shows adding with numbers: 20 + 3 = 23 says that 20 and 3 make 23. The + means put together; the = means makes." };
/** Grade 1 parts for the Grade 1 forms (pedagogical rules 2 and 5; examples past every question). */
const EQ1: IntroPart = { heading: "The equal sign", text: "The = means both sides are the same. The total can come first: 23 = 20 + 3. A missing number can be in any place: find the number that makes both sides the same." };
const START1: IntroPart = { heading: "How many at first?", text: "If a story tells what came and how many there are at the end, take away what came. If things went away, add them back to what is left." };
const MODELS1: IntroPart = { heading: "Models", text: "A model shows a sentence: a number line (start at the dot, one jump for each number added), a ten frame or cube train (one colour for each part), or two groups. Its two parts are the sentence's numbers, in the same order." };
const MODELSSUB1: IntroPart = { heading: "Models", text: "A model of taking away: a number line (start at the dot and jump back), things crossed out, or cubes taken off a train. It starts with the first number and takes away the second." };
const CUBES1: IntroPart = { heading: "Cube trains", text: "One colour shows what there was, the other what was added. If you know the whole train, count on from the first part to the end: that is how many were added." };
const TAKEN1: IntroPart = { heading: "How many came off?", text: "If you know the whole train and how many cubes are left, count on from what is left to the whole: that is how many came off." };
const ONEPART: IntroPart = { heading: "One part unknown", text: "If a story tells the whole and one part, find the other part: count on from the part to the whole." };
const SOMEMORE: IntroPart = { heading: "Some more", text: "If a story says \"some more\", that number is missing: write ___ for it, as in 20 + ___ = 23." };
const TURN1: IntroPart = { heading: "Any order", text: "The same two numbers added in either order make the same sum: 20 + 3 = 3 + 20. One fact gives its related fact for free." };
const TF1: IntroPart = { heading: "True or false?", text: "A sentence is true when both sides of = are the same. Work out each side; if they differ, it is false." };
const NOTWAY1: IntroPart = { heading: "Which is not a way?", text: "Work out each one. Every one that makes the number is a way to make it; the one that makes a different number is not." };
const SIGNS1: IntroPart = { heading: "Which sign?", text: "Try each sign in its place and check the whole sentence: + puts together, − takes away, = says both sides are the same." };
const JUMPS1: IntroPart = { heading: "How many jumps?", text: "To find how many jumps from one number to another, jump one at a time and count the jumps." };
const COMPAREPIC: IntroPart = { heading: "Comparing", text: "Things with no partner show how many more one row has: the bigger number minus the smaller. To have as many, add that many to the smaller row." };
const TENFRAME1: IntroPart = { heading: "Ten frames", text: "A ten frame has 10 boxes; the empty boxes show how many more make 10. A full top row is 5: 5 and the bottom row make the number." };
const WORDSEQ1: IntroPart = { heading: "Words and numbers", text: "Plus is +; equals and \"is the same as\" are =. \"Twenty-three is the same as twenty plus three\" is 23 = 20 + 3; \"Twenty plus what number makes twenty-three?\" is 20 + ___ = 23." };
const exCubes = ex("A train of 20 red cubes and some blue cubes has 23 cubes: count on from twenty, so there are **3** blue cubes.");
const STORIES1: IntroPart = { heading: "Word problems", text: "Read the story and find its numbers. Ask: are things added, put together, taken away or compared? Then write a number sentence and solve it." };
const PICSTORY: IntroPart = { heading: "Stories with pictures", text: "The picture shows the story: the first group is what there was, the second group is what was added. Count on from the first group." };
const TRAINS: IntroPart = { heading: "Cube trains", text: "A cube train can show a story: one colour for each group. Join the two groups into one train and count all the cubes." };
const MODEL_SENT: IntroPart = { heading: "Matching a sentence", text: "The two numbers before = must be the two groups, and the number after = must be what they make together. A sentence can be true and still not match." };
const CHANGE: IntroPart = { heading: "How many were added?", text: "When a story tells how many there were at first and how many there are at the end, count on from the first number to the end: how many numbers you count on is how many were added." };
const exChange = ex("Ana has 11 shells and finds some more. Now Ana has 14. Count on from eleven: twelve, thirteen, fourteen. Ana found **3**: 11 + 3 = 14.");
const BOTH: IntroPart = { heading: "Both parts unknown", text: "A number can be made of two parts in many ways. When a story tells only the whole, any two numbers that add up to it could be right: add each pair to check it." };
const exBoth = ex("Twelve apples in two bags: 6 and 6, 10 and 2, or 7 and 5. Each pair makes **12**, so each could be right.");
const COMPARE: IntroPart = { heading: "How many more? How many fewer?", text: "To compare, match the two groups one to one, or count on from the smaller number to the greater one. How many you count on is how many more one has, and how many fewer the other has. It is the greater number minus the smaller one." };
const MOREFEWER: IntroPart = { heading: "More than, fewer than", text: "If one has 3 more than another, add 3. If one has 3 fewer than another, take 3 away." };
const exCmp = ex("Ana has 15 apples and Kai has 11. Count on from eleven: twelve, thirteen, fourteen, fifteen. Ana has **4** more apples, and Kai has 4 fewer: 15 − 11 = 4.");
const TENSFIRST: IntroPart = { heading: "Comparing numbers to 100", text: "Look at the tens first: the number with more tens is greater. If the tens are the same, look at the ones. Two numbers can use the same digits and still be different: the digit on the left tells the tens." };
const exTens = ex("31 and 13 use the same digits. 31 has 3 tens and 13 has 1 ten, so **31** is greater and 13 is less.");
const TRUE_OF: IntroPart = { heading: "Who has more?", text: "The one with the greater number has more; the one with the smaller number has fewer. To find who has the most, find the greatest number; for the fewest, the smallest." };
const I1 = {
  pictureStories: [STORIES1, PICSTORY, SENT1, EQ1, exAdd],
  addTo: [STORIES1, STORY, ADD(10), exAdd],
  addCubes: [CUBES1, EQ1, exCubes],
  addTrains: [STORY, CUBES1, exCubes],
  addToWrite: [STORIES1, SENT1, SOMEMORE, exAdd],
  words: [SENT1, WORDSEQ1, ex("Twenty-four is the same as twenty plus four: **24 = 20 + 4**.")],
  sentencePictures: [SENT1, EQ1, MODEL_SENT, exAdd],
  together: [STORIES1, STORY, ONEPART, ex("Eight red apples and 15 green apples: count on from fifteen. 8 + 15 = **23** apples in all.")],
  togetherCubes: [TRAINS, CUBES1, EQ1, exCubes],
  togetherTrains: [STORY, TRAINS, CUBES1, exCubes],
  togetherWrite: [STORIES1, SENT1, ONEPART, ex("Twenty apples on a plate and 3 in a bowl: **20 + 3 = 23**.")],
  modelShows: [SENT1, EQ1, MODELS1, exAdd],
  decompose: [PARTS, EQ1, BOTH, NOTWAY1, ex("23 = 20 + ___: count on from twenty to twenty-three: **3**.")],
  both: [BOTH, PARTS, exBoth],
  makeNumber: [{ heading: "Ways to make a number", text: "A number can be made in many ways: different pairs add up to it." }, NOTWAY1, EQ1, TF1, ex("Twenty-four: 20 + 4 = 12 + 12, both make **24**.")],
  subPictures: [SUB, CROSS, EQ1, MODELSSUB1, exSub],
  subPictureStories: [STORY7, CROSS, SUBSENT, { heading: "Matching a sentence", text: "The first number is how many there were, the number after − is how many were taken away, and the number after = is how many are left." }, exSub],
  subTrains: [STORY7, TAKEN1, SUB, exSub],
  takeFrom: [STORIES1, STORY7, SUB, exSub],
  subCubes: [SUB, EQ1, TAKEN1, exSub],
  subModel: [SUB, CROSS, EQ1, MODELSSUB1, exSub],
  moreStories: [STORIES1, COMPARE, MOREFEWER, exCmp],
  morePictures: [MATCH, COMPAREPIC, exCmp],
  compare100: [TENSFIRST, TRUE_OF, exTens],
  fewerStories: [STORIES1, COMPARE, MOREFEWER, exCmp],
  moreFewerStories: [STORIES1, COMPARE, MOREFEWER, exCmp],
  moreFewerPictures: [MATCH, COMPAREPIC, exCmp],
  change: [STORIES1, CHANGE, START1, exChange],
  changeSentence: [CHANGE, EQ1, JUMPS1, SOMEMORE, ex("23 = 20 + ___: count on from twenty: **3**.")],
  oneUnknown: [STORIES1, CHANGE, ONEPART, START1, exChange],
  addSentences: [STORIES1, SENT1, MODEL_SENT, SOMEMORE, exAdd],
  subSentences: [STORIES1, STORY7, SUBSENT, exSub],
  trainShows: [SUB, { heading: "Cube trains", text: "The cubes after the arrow were taken off. The sentence starts with all the cubes, takes away the cubes set apart, and ends with the cubes left." }, TAKEN1, exSub],
  facts: [FACTS, EQ1, TF1, ex("20 + 4 = 24, so 24 − 4 = **20**.")],
  addSubStories: [STORIES1, { heading: "Add or subtract?", text: "If things are added or put together, add. If things are taken away, given away, lost, or are the other kind, subtract." }, START1, exAdd],
  addModel: [SENT1, MODELS1, exAdd],
  subModelPick: [SUB, MODELSSUB1, exSub],
};

// ==== Topic 2: Fluently Add and Subtract Within 10 ====
/** A number line 0 to 10 with a dot on `start` and `n` jumps (forward, or back). */
const hopsPic = (start: number, n: number, back = false, to = 10): CountPic => ({ kind: "hops", start, n, ...(back ? { back } : {}), ...(to !== 10 ? { to } : {}) });
/** "Which addition (subtraction) sentence does the number line show?" */
const lineSentence = (rnd: Rnd, level: Level, a: number, b: number, back: boolean, hi = 10) => back
  ? sentencePickSub(rnd, level, "Which subtraction sentence does the number line show?", a, b, { pic: hopsPic(a, b, true, hi) }, "the number line shows", hi)
  : sentencePick(rnd, level, "Which addition sentence does the number line show?", a, b, { pic: hopsPic(a, b, false, hi) }, hi);
/** "Start at 4 on the number line. Jump forward 3. Where do you land?" (only the start is marked) */
const lineLand = (rnd: Rnd, level: Level, a: number, b: number, back: boolean, hi = 10) => back
  ? subQ(rnd, level, `Start at ${a} on the number line. Jump back ${b}. Where do you land?`, a, b, "where you start", "how many jumps back", { pic: hopsPic(a, 0, false, hi), shuffle: true }, hi)
  : addQ(rnd, level, `Start at ${a} on the number line. Jump forward ${b}. Where do you land?`, a, b, "where you start", "how many jumps", { pic: hopsPic(a, 0, false, hi), shuffle: true }, hi);
/** A sum s with a small second part b (1 to `bMax`), for counting on. */
const countOnParts = (rnd: Rnd, i: number): [number, number] => { const [bLo, bHi] = [[1, 2], [2, 3], [2, 4]][Math.floor(i / 2)]; const s = int(rnd, ...([[3, 6], [5, 8], [7, 10]][Math.floor(i / 2)] as [number, number])), b = int(rnd, bLo, Math.min(bHi, s - 1)); return [s - b, b]; };
const said = (a: number, k: number) => Array.from({ length: k }, (_, i) => a + i + 1);
/** "Count on to add 6 + 3. Start at 6. Which numbers do you say?" */
function countOnSay(rnd: Rnd, level: Level, a: number, b: number): Question {
  const right = said(a, b).join(", "), cand: [string, string][] = [
    [[a, ...said(a, b - 1)].join(", "), `You said ${a} again. Start at ${a} and say only the next numbers.`],
    [said(a, b + 1).join(", "), `You counted on ${b + 1} times. Count on only ${b}.`],
    [[...said(a + 1, b)].join(", "), `You skipped ${a + 1}. Say every number after ${a}.`],
  ];
  if (b >= 2) cand.push([said(a, b - 1).join(", "), `You counted on only ${b - 1} ${b - 1 === 1 ? "time" : "times"}. Count on ${b}.`]);
  const wrong = shuffled(rnd, cand.filter(([o], i, l) => o !== right && l.findIndex(([x]) => x === o) === i)).slice(0, 3);
  return make(level, `Count on to add ${a} + ${b}. Start at ${a}. Which numbers do you say?`, right, wrong, `${right}. Start at ${a} and count on ${b}: ${said(a, b).map(numberWord).join(", ")}. ${a} + ${b} = ${a + b}.`);
}
const countOnFirst = (rnd: Rnd, level: Level, a: number, b: number, hi = 10) => addQ(rnd, level, `Count on from ${a} to add ${a} + ${b}. What is ${a} + ${b}?`, a, b, `the ${a}`, `the ${b}`, {}, hi);
/** "To add 2 + 7, start at 7 and count on 2. What is 2 + 7?" (a < b) */
const countOnBig = (rnd: Rnd, level: Level, a: number, b: number, hi = 10) => addQ(rnd, level, `To add ${a} + ${b}, start at ${b} and count on ${a}. What is ${a} + ${b}?`, b, a, `the ${b}`, `the ${a}`, {}, hi);
/** "Start at 8. Count back 2. Where do you stop?" */
const countBack1 = (rnd: Rnd, level: Level, n: number, k: number) => subQ(rnd, level, `Start at ${n}. Count back ${k}. Where do you stop?`, n, k, "where you start", "how many you count back", { shuffle: true });

/** Doubles: a from 1 to 5, by level. */
const dbl = (rnd: Rnd, i: number) => int(rnd, ...([[1, 3], [2, 4], [4, 5]][Math.floor(i / 2)] as [number, number]));
/** A ten frame with a things on the top row and a on the bottom row (two kinds: a double). */
const doubleFrame = (rnd: Rnd, a: number): CountPic => { const [c, d] = shuffled(rnd, THINGS4); return { kind: "frame", cells: [...many(a, c), ...many(5 - a, null), ...many(a, d), ...many(5 - a, null)] }; };
/** "Which picture shows a double?" */
function doublePick(rnd: Rnd, level: Level, a: number): Question {
  const t = pick(rnd, THINGS4), N = NOUN[t], lab = (x: number, y: number) => `${of(x, N)} and ${of(y, N)}`;
  const opts: Opt[] = [{ label: lab(a, a), pic: sumPic(t, a, a), ok: true, why: `It shows ${a} and ${a}: the same number twice, ${a} + ${a}.` }];
  for (const [x, y] of shuffled(rnd, [[a, a + 1], [a + 1, a], [a - 1, a], [a, a - 1], [a + 1, a - 1], [a - 1, a + 1], [a + 2, a], [a, a - 2], [a - 2, a], [a, a + 2]] as [number, number][])) {
    if (opts.length === 4) break;
    if (x < 1 || y < 1 || x > 5 || y > 5 || opts.some((o) => o.label === lab(x, y))) continue;
    opts.push({ label: lab(x, y), pic: sumPic(t, x, y), ok: false, why: `It shows ${x} and ${y}: not the same number, so it is not a double.` });
  }
  return pickOne(rnd, level, "Which picture shows a double?", opts);
}
/** "Which is a doubles fact?" (true sentences; only one double) */
function doublesFact(rnd: Rnd, level: Level, a: number, hi = 10): Question {
  const right = `${a} + ${a} = ${2 * a}`, bad = new Set<string>();
  while (bad.size < 3) { const x = int(rnd, 1, hi === 10 ? 8 : 10), y = int(rnd, 1, hi === 10 ? 9 : 10); if (x !== y && x + y <= hi && Math.abs(x + y - 2 * a) <= 3) bad.add(`${x} + ${y} = ${x + y}`); }
  return make(level, "Which is a doubles fact?", right, [...bad].map((t) => { const [x, y] = t.match(/\d+/g)!.map(Number); return [t, `${t} is true, but ${x} and ${y} are not the same number: it is not a double.`]; }),
    `${right}. ${a} is added to itself: that is a double.`);
}
/** "Which double makes 8?" */
function doubleMakes(rnd: Rnd, level: Level, a: number, hi = 10): Question {
  const n = 2 * a, right = `${a} + ${a}`, cand: [string, string][] = (hi === 10 ? [1, 2, 3, 4, 5] : [a - 3, a - 2, a - 1, a + 1, a + 2, a + 3].filter((k) => k >= 1 && 2 * k <= hi)).filter((k) => k !== a).map((k) => [`${k} + ${k}`, `${k} + ${k} makes ${2 * k}, not ${n}.`]);
  if (a > 1) { const x = a - 1; cand.push([`${x} + ${n - x}`, `${x} + ${n - x} makes ${n}, but ${x} and ${n - x} are not the same: it is not a double.`]); }
  return make(level, `Which double makes ${n}?`, right, shuffled(rnd, cand).slice(0, 3), `${right}. ${a} and ${a} make ${n}, and ${a} added to itself is a double.`);
}
/** Doubles plus one: a and a + 1 (in either order), the sum 2a + 1. */
function nearDouble(rnd: Rnd, level: Level, a: number, form: 0 | 1, hi = 10): Question {
  const [c, d] = rnd() < 0.5 ? [a, a + 1] : [a + 1, a], s = 2 * a + 1, opts = four(rnd, s, 0, hi);
  const q = form ? `${c} + ${d} = ___. Think of the double ${a} + ${a}.` : `${a} + ${a} = ${2 * a}, so ${c} + ${d} = ___`;
  return make(level, q, String(s), opts.filter((o) => o !== s).map((o) => [String(o),
    o === 2 * a ? `${2 * a} is the double ${a} + ${a}. ${c} + ${d} is 1 more.` : o === 2 * a + 2 ? `${o} is ${a + 1} + ${a + 1}. ${c} + ${d} is 1 less than that.` : `${a} + ${a} = ${2 * a}, and 1 more is ${s}, not ${o}.`]),
  `${s}. ${a} + ${a} = ${2 * a}, and ${c} + ${d} is 1 more: ${s}.`, { shuffle: true });
}
/** "Which is a doubles-plus-one fact?" */
function nearFact(rnd: Rnd, level: Level, a: number, hi = 10): Question {
  const right = `${a} + ${a + 1} = ${2 * a + 1}`, cand: [string, string][] = [[`${a} + ${a} = ${2 * a}`, "That is a double, not a double plus one."], [`${a + 1} + ${a + 1} = ${2 * a + 2}`, "That is a double, not a double plus one."]];
  for (let x = hi === 10 ? 1 : Math.max(1, a - 3); x <= (hi === 10 ? 8 : a + 3); x++) for (const g of [2, 3]) if (x + x + g <= hi) cand.push([`${x} + ${x + g} = ${2 * x + g}`, `${x} and ${x + g} are ${g} apart, not next to each other: it is not a double plus one.`]);
  return make(level, "Which is a doubles-plus-one fact?", right, shuffled(rnd, cand.filter(([o]) => !o.startsWith("0") && Number(o.split(" = ")[1]) <= hi)).slice(0, 3), `${right}. ${a} + ${a} = ${2 * a}, and ${a} + ${a + 1} is 1 more.`);
}
/** "Mei has 9 shells. Mei gives some to Tao. Now Mei has 5. How many shells did Mei give away?" (take from, change unknown) */
function takeChange(rnd: Rnd, level: Level, n: number, k: number, hi = 10): Question {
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
function wayNot(rnd: Rnd, level: Level, s: number, hi = 10): Question {
  const good = shuffled(rnd, Array.from({ length: s - 1 }, (_, i) => [i + 1, s - i - 1]).filter(([x, y]) => hi === 10 || (x <= 10 && y <= 10)).map(([x, y]) => `${x} + ${y}`)).slice(0, 3);
  let right = "";
  while (!right) { const x = int(rnd, 1, hi === 10 ? 8 : 10), y = int(rnd, 1, hi === 10 ? 9 : 10); if (x + y !== s && x + y <= hi && Math.abs(x + y - s) <= 2) right = `${x} + ${y}`; }
  const [x, y] = right.split(" + ").map(Number);
  return make(level, `Which is not a way to make ${s}?`, right, good.map((p) => [p, `${p} makes ${s}: it is a way to make ${s}.`]), `${right}. ${right} makes ${x + y}, not ${s}. The others all make ${s}.`);
}
/** "Which subtraction does not make 4?" */
function wayNotSub(rnd: Rnd, level: Level, r: number, hi = 10): Question {
  const good = shuffled(rnd, Array.from({ length: hi - r }, (_, i) => `${r + i + 1} ${MINUS} ${i + 1}`).filter((_, i) => hi === 10 || i + 1 <= 10)).slice(0, 3);
  let right = "";
  while (!right) { const x = int(rnd, 2, hi), y = int(rnd, 1, x - 1); if (x - y !== r && Math.abs(x - y - r) <= 2 && (hi === 10 || y <= 10)) right = `${x} ${MINUS} ${y}`; }
  const [x, y] = right.split(` ${MINUS} `).map(Number);
  return make(level, `Which subtraction does not make ${r}?`, right, good.map((p) => [p, `${p} leaves ${r}: it makes ${r}.`]), `${right}. ${right} leaves ${x - y}, not ${r}. The others all leave ${r}.`);
}
const lpDiff1 = (rnd: Rnd, i: number): [number, number] => { for (;;) { const [a, b] = lp1(rnd, i); if (a !== b) return [a, b]; } };

const T2 = {
  lineAdd: (rnd: Rnd): Question[] => six((i, level) => { const [a, b] = lp1(rnd, i); return i % 3 === 0 ? lineSentence(rnd, level, a, b, false) : i % 3 === 1 ? lineJumps(rnd, level, a, a + b) : lineLand(rnd, level, a, b, false); }),
  countOn: (rnd: Rnd): Question[] => six((i, level) => { const [a, b] = countOnParts(rnd, i); return i % 2 ? countOnFirst(rnd, level, a, b) : countOnSay(rnd, level, a, b); }),
  facts: (rnd: Rnd): Question[] => six((i, level) => { const [a, b] = lp1(rnd, i);
    return [() => firstBlank(rnd, level, a, b), () => leftSum(rnd, level, a, b), () => trueOne(rnd, level, i, "add", lp1), () => firstBlank(rnd, level, a, b), () => falseOne(rnd, level, i, "add", lp1), () => signs(rnd, level, a, b, false)][i](); }),
  doublesModels: (rnd: Rnd): Question[] => six((i, level) => { const a = dbl(rnd, i), t = pick(rnd, THINGS4);
    return [() => eqPick(rnd, level, "Which doubles fact does the model show?", a, a, sumPic(t, a, a), "+"), () => eqPick(rnd, level, "Which doubles fact does the model show?", a, a, doubleFrame(rnd, a), "+"), () => doublePick(rnd, level, a),
      () => leftSum(rnd, level, a, a, train2(rnd, a, a)), () => eqPick(rnd, level, "Which doubles fact does the model show?", a, a, train2(rnd, a, a), "+"), () => doublePick(rnd, level, a)][i](); }),
  doubles: (rnd: Rnd): Question[] => six((i, level) => { const a = dbl(rnd, i); return [() => leftSum(rnd, level, a, a), () => doublesFact(rnd, level, a), () => leftSum(rnd, level, a, a), () => doubleMakes(rnd, level, a), () => doublesFact(rnd, level, a), () => doubleMakes(rnd, level, a)][i](); }),
  nearDoubles: (rnd: Rnd): Question[] => six((i, level) => { const a = int(rnd, ...([[1, 2], [2, 3], [3, 4]][Math.floor(i / 2)] as [number, number])); return i % 3 === 2 ? nearFact(rnd, level, a) : nearDouble(rnd, level, a, (i % 3) as 0 | 1); }),
  fillTen: (rnd: Rnd): Question[] => six((i, level) => { const e = int(rnd, ...([[1, 3], [3, 6], [4, 8]][Math.floor(i / 2)] as [number, number])), n = 10 - e, t = pick(rnd, ["coin", "mooncake", "lantern"] as Thing[]);
    return [() => frameFull(rnd, level, t, e), () => leftSum(rnd, level, n, e, ten(rnd, t, n)), () => frameFull(rnd, level, t, e), () => leftSum(rnd, level, n, e, ten(rnd, t, n, true)), () => firstBlank(rnd, level, e, n), () => wayNot(rnd, level, 10)][i](); }),
  showTen: (rnd: Rnd): Question[] => six((i, level) => { const k = int(rnd, ...([[1, 3], [2, 4], [3, 5]][Math.floor(i / 2)] as [number, number]));
    return [() => fivePick(rnd, level, k), () => eqPick(rnd, level, "Which number sentence matches the ten frame?", 5, k, five(k), "+"), () => leftSum(rnd, level, 5, k, five(k)),
      () => fivePick(rnd, level, k), () => eqPick(rnd, level, "Which number sentence matches the ten frame?", 5, k, five(k), "+"), () => leftSum(rnd, level, 5, k)][i](); }),
  anyOrder: (rnd: Rnd): Question[] => six((i, level) => { const [a, b] = lpDiff1(rnd, i); return i % 3 === 0 ? turnPick(rnd, level, a, b) : i % 3 === 1 ? turnFirst(rnd, level, a, b) : relAddPick(rnd, level, a, b); }),
  relatedAdd: (rnd: Rnd): Question[] => six((i, level) => { const [a, b] = lpDiff1(rnd, i);
    return [() => relAddPick(rnd, level, a, b), () => eqPick(rnd, level, "Which number sentence matches the cubes?", a, b, train2(rnd, a, b), "+"), () => relAddPick(rnd, level, a, b), () => turnPick(rnd, level, a, b), () => relAddPick(rnd, level, a, b), () => turnFirst(rnd, level, a, b)][i](); }),
  countOnBig: (rnd: Rnd): Question[] => six((i, level) => { const [x, y] = countOnParts(rnd, i), [a, b] = [y, x]; // the small part first
    return i % 3 === 1 ? countOnSay(rnd, level, b, a) : i % 3 === 2 ? lineJumps(rnd, level, b, a + b) : a < b ? countOnBig(rnd, level, a, b) : countOnFirst(rnd, level, a, b); }),
  lineSub: (rnd: Rnd): Question[] => six((i, level) => { const [n, k] = sk1(rnd, i); return i % 3 === 0 ? lineSentence(rnd, level, n, k, true) : i % 3 === 1 ? lineJumps(rnd, level, n, n - k) : lineLand(rnd, level, n, k, true); }),
  back12: (rnd: Rnd): Question[] => six((i, level) => { const k = i % 2 ? 2 : 1, n = int(rnd, ...([[4, 7], [6, 9], [8, 10]][Math.floor(i / 2)] as [number, number]));
    return i < 2 ? countBack1(rnd, level, n, k) : i < 4 ? leftDiff(rnd, level, n, k) : i === 4 ? lineSentence(rnd, level, n, k, true) : lineLand(rnd, level, n, k, true); }),
  subFacts: (rnd: Rnd): Question[] => six((i, level) => { const [n, k] = sk1(rnd, i);
    return [() => leftDiff(rnd, level, n, k), () => leftWhole(rnd, level, n, k), () => trueOne(rnd, level, i, "sub", lp1), () => leftDiff(rnd, level, n, k), () => falseOne(rnd, level, i, "sub", lp1), () => signs(rnd, level, n - k, k, true)][i](); }),
  thinkAdd: (rnd: Rnd): Question[] => six((i, level) => { const [n, k] = sk1(rnd, i); return i % 3 === 0 ? helpAdd(rnd, level, n, k) : i % 3 === 1 ? relSubPick(rnd, level, n - k, k) : thinkBoth(rnd, level, n, k); }),
  makeSub: (rnd: Rnd): Question[] => six((i, level) => { const [n, k] = sk1(rnd, i); return [() => wayNotSub(rnd, level, Math.min(7, n - k)), () => leftDiff(rnd, level, n, k), () => leftWhole(rnd, level, n, k),
    () => wayNotSub(rnd, level, Math.min(7, n - k)), () => leftWhole(rnd, level, n, k), () => trueSides(rnd, level, i, "−", lp1)][i](); }),
  addStories: (rnd: Rnd): Question[] => six((i, level) => { const [a, b] = lp1(rnd, i); return i === 5 ? startAdd(rnd, level, a, b) : storyQ(rnd, level, i % 2 ? togetherStory(rnd, a, b, i) : addStory(rnd, a, b, undefined, i), a, b); }),
  subStories: (rnd: Rnd): Question[] => six((i, level) => { const [n, k] = sk1(rnd, i); return i === 5 ? startSub(rnd, level, n, k) : storySub(rnd, level, i === 3 ? apartStory(rnd, n, k) : fromStory(rnd, n, k, undefined, i), n, k); }),
  changeStories: (rnd: Rnd): Question[] => six((i, level) => { const [a, b] = lp1(rnd, i); return i % 2 ? takeChange(rnd, level, a + b, b) : i === 4 ? addendStory(rnd, level, a, b) : changeQ(rnd, level, a, b); }),
  takeChange: (rnd: Rnd): Question[] => six((i, level) => { const [n, k] = sk1(rnd, i); return i === 5 ? startSub(rnd, level, n, k) : takeChange(rnd, level, n, k); }),
  make10: (rnd: Rnd): Question[] => six((i, level) => { const a = int(rnd, ...([[5, 9], [3, 8], [1, 9]][Math.floor(i / 2)] as [number, number])), t = pick(rnd, ["coin", "mooncake", "lantern"] as Thing[]);
    return [() => frameFull(rnd, level, t, 10 - a), () => leftSum(rnd, level, a, 10 - a, ten(rnd, t, a)), () => wayNot(rnd, level, 10), () => firstBlank(rnd, level, 10 - a, a), () => leftSum(rnd, level, a, 10 - a), () => wayNot(rnd, level, 10)][i](); }),
  waysAdd: (rnd: Rnd): Question[] => six((i, level) => { const [a, b] = lp1(rnd, i), s = Math.max(4, a + b); return i % 3 === 0 ? wayNot(rnd, level, s) : i % 3 === 1 ? leftSum(rnd, level, a, b) : trueSides(rnd, level, i, "+", lp1); }),
  waysSub: (rnd: Rnd): Question[] => six((i, level) => { const [n, k] = sk1(rnd, i), r = Math.min(7, n - k); return i % 3 === 0 ? wayNotSub(rnd, level, r) : i % 3 === 1 ? leftDiff(rnd, level, n, k) : trueSides(rnd, level, i, "−", lp1); }),
};

const LINE_ADD: IntroPart = { heading: "Number lines", text: "On a number line, each jump forward is one more. Put your finger on the first number and make one jump for each number you add: where you land is the sum." };
const LINE_SUB: IntroPart = { heading: "Jumping back", text: "Each jump back on a number line is one less. Start at the first number and jump back once for each number you take away: where you land is what is left." };
const LINE_SENT: IntroPart = { heading: "Matching a sentence", text: "The dot is where you start, and the jumps tell how many you add or take away. The sentence must use those two numbers in that order." };
const COUNTON: IntroPart = { heading: "Counting on", text: "To add, start at the first number and say the next numbers, one for each number you add. Do not say the start number again. The last number you say is the sum." };
const BIGFIRST: IntroPart = { heading: "Start with the greater number", text: "Adding in any order gives the same sum. So start at the greater number and count on the smaller one: there is less to count." };
const DOUBLES: IntroPart = { heading: "Doubles", text: "A double adds a number to itself, like 12 + 12. Both groups have the same number of things. A doubles fact is easy to remember once you know it." };
const NEAR: IntroPart = { heading: "Doubles plus one", text: "When two numbers are next to each other, like 11 and 12, use the double of the smaller number, then add 1 more." };
const COUNTBACK: IntroPart = { heading: "Counting back", text: "To take away 1 or 2, start at the first number and count back: say the number just before it, then the one before that. The last number you say is what is left." };
const TAKECHANGE: IntroPart = { heading: "How many were taken?", text: "When a story tells how many there were at first and how many are left, find how many were taken: count back from the first number to what is left, or think addition." };
const NOTWAY: IntroPart = { heading: "Which is not a way?", text: "Work out each one. Every one that makes the number is a way to make it; the one that makes a different number is not." };
const THINK: IntroPart = { heading: "Think addition", text: "To subtract, think of the addition: 24 − 20 is the number that goes with 20 to make 24. Count on from 20 to 24." };
const exLine = ex("Start at 12 and jump forward 3: thirteen, fourteen, fifteen. 12 + 3 = **15**.");
const exLineSub = ex("Start at 15 and jump back 2: fourteen, thirteen. 15 − 2 = **13**.");
const exDouble = ex("6 + 6 is a double: 6 and 6 make **12**.");
const I2 = {
  lineAdd: [LINE_ADD, LINE_SENT, JUMPS1, exLine],
  countOn: [COUNTON, SENT1, ex("Count on to add 12 + 3. Start at 12 and say thirteen, fourteen, fifteen: 12 + 3 = **15**.")],
  facts: [ADD(10), EQ1, TF1, SIGNS1, exAdd],
  doublesModels: [DOUBLES, { heading: "Models", text: "A model of a double shows two groups with the same number: equal rows on a ten frame, equal groups, or a train of two colours with as many of each." }, EQ1, exDouble],
  doubles: [DOUBLES, EQ1, exDouble],
  nearDoubles: [DOUBLES, NEAR, ex("6 + 7: think 6 + 6 = 12, and 1 more is **13**.")],
  fillTen: [TENF, TENFRAME1, NOTWAY1, ex("A box for 12 eggs holds 9: count on from nine to twelve, so **3** more fill it.")],
  showTen: [TENFRAME1, EQ1, ex("Two full ten frames and 3 more: 10 + 10 + 3 = **23**.")],
  anyOrder: [TURN1, TF1, ex("20 + 3 = 3 + 20: both make **23**.")],
  relatedAdd: [TURN1, { heading: "Related addition facts", text: "A train of two colours shows two related facts: one colour first, or the other first. Both make the same number." }, ex("20 + 3 = 23, so **3 + 20 = 23**.")],
  countOnBig: [COUNTON, BIGFIRST, JUMPS1, ex("2 + 11: start at eleven and count on two, twelve, thirteen. 2 + 11 = **13**.")],
  lineSub: [LINE_SUB, LINE_SENT, JUMPS1, exLineSub],
  back12: [COUNTBACK, LINE_SUB, EQ1, ex("12 − 2: start at twelve and count back eleven, ten. 12 − 2 = **10**.")],
  subFacts: [SUB, EQ1, TF1, SIGNS1, exSub],
  thinkAdd: [FACTS, THINK, ex("24 − 20: think 20 + ___ = 24. 20 + 4 = 24, so 24 − 20 = **4**.")],
  makeSub: [SUB, { heading: "Ways to make a number", text: "Different subtractions can leave the same number. Count back to check each one." }, NOTWAY1, EQ1, ex("22 − 2 = 20, 23 − 3 = 20 and 25 − 5 = 20: all make **20**.")],
  addStories: [STORIES1, STORY, START1, exAdd],
  subStories: [STORIES1, STORY7, START1, exSub],
  changeStories: [STORIES1, CHANGE, TAKECHANGE, exChange],
  takeChange: [STORIES1, TAKECHANGE, START1, ex("Kai has 15 apples, gives some away and has 11 left. 11 + 4 = 15, so Kai gave away **4**.")],
  make10: [TEN, TENFRAME1, NOTWAY1, ex("A box for 12 eggs holds 9: count on from nine to twelve, so **3** more fill it.")],
  waysAdd: [{ heading: "Ways to make a number", text: "A number can be made in many ways: different pairs add up to it." }, NOTWAY1, EQ1, TF1, ex("Twenty-two: 11 + 11 = 20 + 2, both make **22**.")],
  waysSub: [SUB, { heading: "Ways to make a number", text: "Different subtractions can leave the same number. Count back to check each one." }, NOTWAY1, TF1, ex("22 − 2 = 20, 23 − 3 = 20 and 25 − 5 = 20: all make **20**.")],
};

// ==== Topic 3: Addition Facts to 20: Use Strategies ====
/** Two parts (2 to 9 each) whose sum grows with the level: easy 11 to 13, medium 12 to 16, hard 14 to 18 (always past 10, and
 * never 10 + a number, which Kindergarten's teen-number Topic asks; pedagogical rule 2). */
function lp20(rnd: Rnd, i: number): [number, number] {
  const [lo, hi] = [[11, 13], [12, 16], [14, 19]][Math.floor(i / 2)];
  for (;;) { const s = int(rnd, lo, Math.min(hi, 18)), a = int(rnd, Math.max(2, s - 9), Math.min(9, s - 2)); return [a, s - a]; }
}
/** For counting on: a sum to 20 and a small second part (1 to 4). */
const countOnParts20 = (rnd: Rnd, i: number): [number, number] => { const [bLo, bHi] = [[1, 2], [2, 3], [2, 4]][Math.floor(i / 2)]; for (;;) { const s = int(rnd, ...([[11, 13], [12, 16], [14, 19]][Math.floor(i / 2)] as [number, number])), b = int(rnd, bLo, bHi); if (s - b !== 10) return [s - b, b]; } };
/** Two ten frames, one above the other: a things on the top frame, b on the bottom one. */
const frames20 = (t: Thing, a: number, b: number): CountPic => ({ kind: "frame", cells: [...many(a, t), ...many(10 - a, null), ...many(b, t), ...many(10 - b, null)] });
/** Make 10 to add: a from 6 to 9 and b with a + b from 11 to 18 (b at most 9). */
function m10(rnd: Rnd, i: number): [number, number] {
  const [lo, hi] = [[11, 13], [12, 15], [14, 18]][Math.floor(i / 2)];
  for (;;) { const a = int(rnd, 6, 9), s = int(rnd, lo, hi), b = s - a; if (b >= 2 && b <= 9 && b > 10 - a) return [a, b]; }
}
/** "Which picture shows a double?" with two ten frames (doubles to 10 + 10). */
function doublePick20(rnd: Rnd, level: Level, a: number): Question {
  const t = pick(rnd, ["coin", "mooncake", "star"] as Thing[]), N = NOUN[t], lab = (x: number, y: number) => `${of(x, N)} and ${of(y, N)}`;
  const opts: Opt[] = [{ label: lab(a, a), pic: frames20(t, a, a), ok: true, why: `It shows ${a} and ${a}: the same number twice, ${a} + ${a}.` }];
  for (const [x, y] of shuffled(rnd, [[a, a + 1], [a + 1, a], [a - 1, a], [a, a - 1], [a + 1, a - 1], [a - 1, a + 1], [a + 2, a], [a, a - 2], [a - 2, a], [a, a + 2]] as [number, number][])) {
    if (opts.length === 4) break;
    if (x < 1 || y < 1 || x > 10 || y > 10 || opts.some((o) => o.label === lab(x, y))) continue;
    opts.push({ label: lab(x, y), pic: frames20(t, x, y), ok: false, why: `It shows ${x} and ${y}: not the same number, so it is not a double.` });
  }
  return pickOne(rnd, level, "Which picture shows a double?", opts);
}
/** "8 + 5 = 10 + ___" (with the two ten frames: "Move 2 coins to fill the top ten frame.") */
function make10Rest(rnd: Rnd, level: Level, a: number, b: number, withPic: boolean): Question {
  const k = 10 - a, r = b - k, t = pick(rnd, ["coin", "mooncake", "star"] as Thing[]), N = NOUN[t], opts = four(rnd, r, 0, 10);
  const q = withPic ? `Move ${of(k, N)} to fill the top ten frame. ${a} + ${b} = 10 + ___` : `${a} + ${b} = 10 + ___`;
  const how = `${a} + ${k} = 10, and ${b} ${MINUS} ${k} = ${r} ${r === 1 ? "is" : "are"} left`;
  return make(level, q, String(r), opts.filter((o) => o !== r).map((o) => [String(o),
    o === b ? `${b} is all of the second number, but ${k} of it went to make 10. ${cap(how)}.` : o === k ? `${k} is the part that makes 10. ${cap(how)}.` : `10 + ${o} = ${10 + o}, but ${a} + ${b} = ${a + b}. ${cap(how)}.`]),
  `${r}. ${cap(how)}: ${a} + ${b} = 10 + ${r} = ${a + b}.`, { shuffle: true, ...(withPic ? { pic: frames20(t, a, b) } : {}) });
}
/** "To add 8 + 5, first make 10: 8 + ___ = 10." */
function make10First(rnd: Rnd, level: Level, a: number, b: number, withPic: boolean): Question {
  const k = 10 - a, opts = four(rnd, k, 0, 10);
  return make(level, `To add ${a} + ${b}, first make 10. ${a} + ___ = 10`, String(k), opts.filter((o) => o !== k).map((o) => [String(o),
    o === b ? `${b} is the whole second number. Take only what fills the ten: ${a} + ${k} = 10.` : `${a} + ${o} = ${a + o}, not 10.`]),
  `${k}. ${a} + ${k} = 10: count on from ${a} to ten. Then add the ${b - k} that ${b - k === 1 ? "is" : "are"} left.`, { shuffle: true, ...(withPic ? { pic: frames20(pick(rnd, ["coin", "mooncake", "star"] as Thing[]), a, b) } : {}) });
}
/** "Which shows how to make 10 to add 8 + 5?" (10 + 3; only one has the same sum) */
function make10Which(_rnd: Rnd, level: Level, a: number, b: number): Question {
  const k = 10 - a, r = b - k, right = `10 + ${r}`, cand = [r + 1, r - 1, r + 2, b, k, r - 2].filter((x, i, l) => x >= 0 && x !== r && l.indexOf(x) === i).slice(0, 3);
  return make(level, `Which shows how to make 10 to add ${a} + ${b}?`, right, cand.map((x) => [`10 + ${x}`, `10 + ${x} = ${10 + x}, but ${a} + ${b} = ${a + b}.`]),
    `${right}. ${a} + ${k} = 10, and ${b} ${MINUS} ${k} = ${r} more: 10 + ${r} = ${a + b}.`);
}
/** "Which number sentence is true?" (one true addition or subtraction to 20; three false) */
function trueOne(rnd: Rnd, level: Level, i: number, only?: "add" | "sub", pairs: (rnd: Rnd, i: number) => [number, number] = lp20): Question {
  const fact = (): [string, number, boolean] => { const [x, y] = pairs(rnd, i), add = rnd() < 0.5; return (only ? only === "add" : add) ? [`${x} + ${y}`, x + y, true] : [`${x + y} ${MINUS} ${y}`, x, false]; };
  const [e, v, add] = fact(), right = `${e} = ${v}`, wrong: [string, string][] = [];
  while (wrong.length < 3) {
    const [f, w, plus] = fact(), off = pick(rnd, [-2, -1, 1, 2]), t = `${f} = ${w + off}`;
    if (w + off < 0 || t === right || wrong.some(([o]) => o === t)) continue;
    wrong.push([t, plus ? `${f} makes ${w}, not ${w + off}.` : `${f} leaves ${w}, not ${w + off}.`]);
  }
  return make(level, "Which number sentence is true?", right, wrong, `${right}. ${add ? `${e} makes ${v}` : `${e} leaves ${v}`}: check each sentence by adding or subtracting.`);
}

const T3 = {
  line20: (rnd: Rnd): Question[] => six((i, level) => { const [a, b] = countOnParts20(rnd, i); return i % 3 === 0 ? lineSentence(rnd, level, a, b, false, 20) : i % 3 === 1 ? sumBlank(rnd, level, a, b, hopsPic(a, b, false, 20), 20) : lineLand(rnd, level, a, b, false, 20); }),
  countOn20: (rnd: Rnd): Question[] => six((i, level) => { const [a, b] = countOnParts20(rnd, i); return i % 3 === 0 ? countOnSay(rnd, level, a, b) : i % 3 === 1 ? countOnFirst(rnd, level, a, b, 20) : countOnBig(rnd, level, b, a, 20); }),
  facts20: (rnd: Rnd): Question[] => six((i, level) => { const [a, b] = lp20(rnd, i); return i === 2 || i === 5 ? addendBlank(rnd, level, a, a + b, undefined, 20) : sumBlank(rnd, level, a, b, undefined, 20); }),
  storySentences20: (rnd: Rnd): Question[] => six((i, level) => { const [a, b] = lp20(rnd, i); return i === 1 || i === 4 ? storyQ(rnd, level, togetherStory(rnd, a, b), a, b, {}, 20) : storySentence(rnd, level, i % 2 ? togetherStory(rnd, a, b) : addStory(rnd, a, b), a, b, {}, 20); }),
  doublesModels20: (rnd: Rnd): Question[] => six((i, level) => { const a = int(rnd, ...([[6, 7], [7, 8], [8, 10]][Math.floor(i / 2)] as [number, number])), t = pick(rnd, ["coin", "mooncake", "star", "heart"] as Thing[]);
    return [() => sumBlank(rnd, level, a, a, frames20(t, a, a), 20), () => sentencePick(rnd, level, "What does the model show? Choose the addition sentence.", a, a, { pic: frames20(t, a, a) }, 20), () => doublePick20(rnd, level, a),
      () => sumBlank(rnd, level, a, a, frames20(t, a, a), 20), () => sentencePick(rnd, level, "What does the model show? Choose the addition sentence.", a, a, { pic: frames20(t, a, a) }, 20), () => doublePick20(rnd, level, a)][i](); }),
  doubles20: (rnd: Rnd): Question[] => six((i, level) => { const a = int(rnd, ...([[6, 7], [7, 8], [8, 10]][Math.floor(i / 2)] as [number, number]));
    return [() => sumBlank(rnd, level, a, a, undefined, 20), () => doublesFact(rnd, level, a, 20), () => sumBlank(rnd, level, a, a, undefined, 20), () => doubleMakes(rnd, level, a, 20), () => doublesFact(rnd, level, a, 20), () => doubleMakes(rnd, level, a, 20)][i](); }),
  doublesComplete: (rnd: Rnd): Question[] => six((i, level) => { const a = int(rnd, ...([[6, 7], [7, 8], [8, 10]][Math.floor(i / 2)] as [number, number])); return i % 2 ? doubleMakes(rnd, level, a, 20) : addendBlank(rnd, level, a, 2 * a, undefined, 20); }),
  nearDoubles20: (rnd: Rnd): Question[] => six((i, level) => { const a = int(rnd, ...([[5, 6], [6, 8], [7, 9]][Math.floor(i / 2)] as [number, number])); return i % 3 === 2 ? nearFact(rnd, level, a, 20) : nearDouble(rnd, level, a, (i % 3) as 0 | 1, 20); }),
  frames: (rnd: Rnd): Question[] => six((i, level) => { const [a, b] = m10(rnd, i), t = pick(rnd, ["coin", "mooncake", "star"] as Thing[]); return i % 2 ? make10Rest(rnd, level, a, b, true) : sumBlank(rnd, level, a, b, frames20(t, a, b), 20); }),
  make10Models: (rnd: Rnd): Question[] => six((i, level) => { const [a, b] = m10(rnd, i); return i < 2 ? make10First(rnd, level, a, b, true) : i < 4 ? make10Rest(rnd, level, a, b, true) : i === 4 ? make10Which(rnd, level, a, b) : make10Rest(rnd, level, a, b, false); }),
  make10: (rnd: Rnd): Question[] => six((i, level) => { const [a, b] = m10(rnd, i); return i < 2 ? make10First(rnd, level, a, b, false) : i < 4 ? make10Rest(rnd, level, a, b, false) : i === 4 ? make10Which(rnd, level, a, b) : sumBlank(rnd, level, a, b, undefined, 20); }),
  make10Add: (rnd: Rnd): Question[] => six((i, level) => { const [a, b] = m10(rnd, i); return i % 3 === 0 ? make10Which(rnd, level, a, b) : i % 3 === 1 ? make10Rest(rnd, level, a, b, false) : sumBlank(rnd, level, a, b, undefined, 20); }),
  sortFacts: (rnd: Rnd): Question[] => six((i, level) => { const a = int(rnd, ...([[6, 7], [7, 8], [8, 9]][Math.floor(i / 2)] as [number, number])); return i % 3 === 0 ? doublesFact(rnd, level, a, 20) : i % 3 === 1 ? nearFact(rnd, level, a, 20) : wayPick(rnd, level, lp20(rnd, i).reduce((x, y) => x + y), 20); }),
  makeNumber20: (rnd: Rnd): Question[] => six((i, level) => { const [a, b] = lp20(rnd, i); return i % 3 === 0 ? wayPick(rnd, level, a + b, 20) : i % 3 === 1 ? wayNot(rnd, level, Math.min(17, a + b), 20) : addendBlank(rnd, level, a, a + b, undefined, 20); }),
  storyModels20: (rnd: Rnd): Question[] => six((i, level) => { const [a, b] = lp20(rnd, i), t = pick(rnd, STORY_PICS), st = addStory(rnd, a, b, t);
    return i === 2 || i === 5 ? storySentence(rnd, level, st, a, b, { pic: frames20(t, a, b) }, 20) : storyQ(rnd, level, st, a, b, { pic: frames20(t, a, b) }, 20); }),
  stories20: (rnd: Rnd): Question[] => six((i, level) => { const [a, b] = lp20(rnd, i); return storyQ(rnd, level, i % 2 ? togetherStory(rnd, a, b) : addStory(rnd, a, b), a, b, {}, 20); }),
  change20: (rnd: Rnd): Question[] => six((i, level) => { const [a, b] = lp20(rnd, i); return i % 3 === 0 ? changeQ(rnd, level, a, b, 20) : i % 3 === 1 ? takeChange(rnd, level, a + b, b, 20) : addendStory(rnd, level, a, b, 20); }),
  trueSentences: (rnd: Rnd): Question[] => six((i, level) => i % 3 === 0 ? trueOne(rnd, level, i) : i % 3 === 1 ? falseOne(rnd, level, i) : trueSides(rnd, level, i, i % 2 ? "−" : "+")),
};

const LINE20: IntroPart = { heading: "Number lines to 20", text: "Each jump forward on a number line is one more. Start at the first number and jump once for each number you add: where you land is the sum." };
const DOUBLES20: IntroPart = { heading: "Doubles to 20", text: "A double adds a number to itself. On two ten frames, a double fills both frames the same way. Learn the doubles: they help with other facts." };
const MAKE10: IntroPart = { heading: "Make 10 to add", text: "Fill a ten first: find how many the first number needs to make 10, and take them from the second number. Add what is left to 10: adding to 10 is easy." };
const TRUE20: IntroPart = { heading: "Which sentence is true?", text: "Check each sentence: add or subtract the numbers before =, and see if you get the number after =. Only one sentence is true." };
const STRATEGIES: IntroPart = { heading: "Kinds of facts", text: "A doubles fact adds a number to itself, like 11 + 11. A doubles-plus-one fact adds two numbers next to each other, like 11 + 12. A way to make a number is any pair that adds up to it." };
const ex20 = ex("Twenty-one plus three: start at twenty-one and count on twenty-two, twenty-three, twenty-four. 21 + 3 = **24**.");
const exMake10 = ex("9 + 12: 9 + 1 = 10, and 11 are left. 10 + 11 = **21**.");
const I3 = {
  line20: [LINE20, LINE_SENT, SENT1, ex20],
  countOn20: [COUNTON, BIGFIRST, ex20],
  facts20: [ADD(20), COUNTON, { heading: "A missing part", text: "In 12 + ___ = 21, count on from 12 until you reach 21: how many numbers you count on is the missing part." }, ex20],
  storySentences20: [STORIES1, SENT1, MODEL_SENT, ex("Eleven apples in a bowl and 9 more on the table: **11 + 9 = 20**.")],
  doublesModels20: [DOUBLES20, { heading: "Models", text: "Two ten frames, one above the other: a double has the same number on each frame. Count one frame, then count on with the other." }, SENT1, ex("11 + 11 is a double: **22**.")],
  doubles20: [DOUBLES20, SENT1, ex("11 + 11 is a double: **22**.")],
  doublesComplete: [DOUBLES20, { heading: "Complete the sentence", text: "In a doubles sentence like ___ + ___ = 22, both missing numbers are the same: find the number that, added to itself, makes the sum." }, ex("11 + ___ = 22: 11 + 11 = 22, so the missing number is **11**.")],
  nearDoubles20: [DOUBLES20, { heading: "Doubles plus one", text: "When two numbers are next to each other, like 11 and 12, use the double of the smaller number, then add 1 more." }, ex("11 + 12: think 11 + 11 = 22, and 1 more is **23**.")],
  frames: [TENF, MAKE10, exMake10],
  make10Models: [MAKE10, { heading: "With ten frames", text: "Move things from the bottom frame to fill the top frame. The full top frame is 10; count what is left on the bottom." }, exMake10],
  make10: [MAKE10, exMake10],
  make10Add: [MAKE10, { heading: "Which way?", text: "Only one way of making 10 has the same sum as the sentence: 10 and what is left after the ten is full." }, exMake10],
  sortFacts: [STRATEGIES, NOTWAY, ex("13 + 13 is a doubles fact, 13 + 14 is a doubles-plus-one fact, and 20 + 6 is a way to make **26**.")],
  makeNumber20: [{ heading: "Ways to make a number", text: "A number can be made in many ways: different pairs of numbers add up to it. Add each pair to see what it makes." }, NOTWAY, ex("Twenty-two: 11 + 11, 12 + 10 and 20 + 2 all make **22**.")],
  storyModels20: [STORIES1, { heading: "Models", text: "Two ten frames show a story: the first group on the top frame, the second on the bottom one. Count the full frame as 10, then count on." }, ADD(20), ex20],
  stories20: [STORIES1, STORY, ADD(20), ex20],
  change20: [STORIES1, CHANGE, TAKECHANGE, ex("Ana has 14 shells and finds some more. Now Ana has 21. Count on from fourteen to twenty-one: Ana found **7**.")],
  trueSentences: [TRUE20, SENT1, SUBSENT, ex("Is 25 − 8 = 16 true? 25 − 8 leaves 17, so it is **not** true: 25 − 8 = 17 is the true one.")],
};

// ==== Topic 4: Subtraction Facts to 20: Use Strategies ====
/** A start (11 to 19 by level) and a number taken away (2 to 10), what is left at least 1. */
const sk20 = (rnd: Rnd, i: number): [number, number] => { const [a, b] = lp20(rnd, i); return [a + b, b]; };
/** For counting back on a number line: a start to 20 and a small number taken away (1 to 4). */
const back20 = (rnd: Rnd, i: number): [number, number] => { const [a, b] = countOnParts20(rnd, i); return [a + b, b]; };
/** Make 10 to subtract: a teen number n and k that takes it past 10 (n − k below 10). */
function m10s(rnd: Rnd, i: number): [number, number] {
  const [lo, hi] = [[11, 13], [12, 15], [14, 18]][Math.floor(i / 2)];
  for (;;) { const n = int(rnd, lo, hi), k = int(rnd, n - 9, 9); if (k > n - 10 && k <= 9 && n - k >= 1) return [n, k]; }
}
/** The ten frames of a teen number: a full top frame and the rest on the bottom one. */
const teen = (rnd: Rnd, n: number): CountPic => frames20(pick(rnd, ["coin", "mooncake", "star"] as Thing[]), 10, n - 10);
/** "To find 14 − 6, first take away ___ to get to 10." */
function sub10First(rnd: Rnd, level: Level, n: number, k: number, withPic: boolean): Question {
  const f = n - 10, opts = four(rnd, f, 0, 10);
  return make(level, `To find ${n} ${MINUS} ${k}, first take away ___ to get to 10.`, String(f), opts.filter((o) => o !== f).map((o) => [String(o),
    o === k ? `${k} is all you take away. First take away only what gets you to 10: ${n} ${MINUS} ${f} = 10.` : `${n} ${MINUS} ${o} = ${n - o}, not 10.`]),
  `${f}. ${n} ${MINUS} ${f} = 10: the ones of ${n} go, and the full ten is left. Then take away the other ${k - f}.`, { shuffle: true, ...(withPic ? { pic: teen(rnd, n) } : {}) });
}
/** "14 − 4 = 10, so 14 − 6 = 10 − ___" */
function sub10Then(rnd: Rnd, level: Level, n: number, k: number, withPic: boolean): Question {
  const f = n - 10, rest = k - f, opts = four(rnd, rest, 0, 10);
  return make(level, `${n} ${MINUS} ${f} = 10, so ${n} ${MINUS} ${k} = 10 ${MINUS} ___`, String(rest), opts.filter((o) => o !== rest).map((o) => [String(o),
    o === k ? `${k} is all you take away, but ${f} of it is already gone: ${k} ${MINUS} ${f} = ${rest} are still to take away.` : o === f ? `${f} is already taken away to get to 10. Take away the rest: ${k} ${MINUS} ${f} = ${rest}.`
      : `10 ${MINUS} ${o} = ${10 - o}, but ${n} ${MINUS} ${k} = ${n - k}.`]),
  `${rest}. Take away ${f} to get to 10, then the other ${rest}: ${n} ${MINUS} ${k} = 10 ${MINUS} ${rest} = ${n - k}.`, { shuffle: true, ...(withPic ? { pic: teen(rnd, n) } : {}) });
}
/** "14 − 6 = ___. Take away 4 to get to 10, then take away the rest." */
const sub10Steps = (rnd: Rnd, level: Level, n: number, k: number) => subQ(rnd, level, `${n} ${MINUS} ${k} = ___. Take away ${n - 10} to get to 10, then take away the rest.`, n, k, "the number you start with", "the number you take away", { shuffle: true }, 20);
/** Count on to subtract: "To find 13 − 8, count on from 8 to 13." (form 1: through 10, in two steps) */
function countOnSub(rnd: Rnd, level: Level, n: number, k: number, form: 0 | 1): Question {
  const r = n - k, opts = four(rnd, r, 0, 10);
  const q = form ? `From ${k} to 10 is ${10 - k}, and from 10 to ${n} is ${n - 10}. So ${n} ${MINUS} ${k} = ___` : `To find ${n} ${MINUS} ${k}, count on from ${k} to ${n}. What is ${n} ${MINUS} ${k}?`;
  return make(level, q, String(r), opts.filter((o) => o !== r).map((o) => [String(o),
    form && (o === 10 - k || o === n - 10) ? `${o} is only one part of the counting on. Add both parts: ${10 - k} + ${n - 10} = ${r}.` : o === n ? `${n} is where you stop counting. Count how many numbers you count on.` : o === k ? `${k} is where you start counting. Count how many numbers you count on to ${n}.`
      : `${k} + ${o} = ${k + o}, not ${n}.`]),
  `${r}. ${form ? `${10 - k} + ${n - 10} = ${r}` : `From ${k}, count on to ${n}: ${onFrom(k, r)}. That is ${r} ${r === 1 ? "number" : "numbers"}`}, so ${n} ${MINUS} ${k} = ${r}.`, { shuffle: true });
}
/** A true fact that does not use the numbers {a, b, s} (for fact families): an addition or a subtraction near them. */
function otherFact(rnd: Rnd, a: number, b: number, s: number, seen: Set<string>): string {
  for (;;) {
    const x = int(rnd, 2, 10), y = int(rnd, 2, 10), z = x + y, f = rnd() < 0.5 ? `${x} + ${y} = ${z}` : `${z} ${MINUS} ${y} = ${x}`;
    if (z > 20 || Math.abs(z - s) > 3 || x === y || [x, y, z].sort((p, q) => p - q).join() === [a, b, s].sort((p, q) => p - q).join() || seen.has(f)) continue;
    seen.add(f); return f;
  }
}
const familyOf = (a: number, b: number) => { const s = a + b; return [`${a} + ${b} = ${s}`, `${b} + ${a} = ${s}`, `${s} ${MINUS} ${a} = ${b}`, `${s} ${MINUS} ${b} = ${a}`]; };
/** "Which fact is in the fact family of 6, 8 and 14?" (a ≠ b) */
function familyIn(rnd: Rnd, level: Level, a: number, b: number): Question {
  const s = a + b, right = pick(rnd, familyOf(a, b)), seen = new Set(familyOf(a, b)), wrong = [0, 1, 2].map(() => otherFact(rnd, a, b, s, seen));
  return make(level, `Which fact is in the fact family of ${a}, ${b} and ${s}?`, right, wrong.map((f) => [f, `${f} is true, but it does not use ${a}, ${b} and ${s}.`]),
    `${right}. It uses ${a}, ${b} and ${s}. The family: ${familyOf(a, b).join(", ")}.`);
}
/** "Which fact is not in the fact family of 6, 8 and 14?" */
function familyNot(rnd: Rnd, level: Level, a: number, b: number): Question {
  const s = a + b, wrong = shuffled(rnd, familyOf(a, b)).slice(0, 3), right = otherFact(rnd, a, b, s, new Set(familyOf(a, b)));
  return make(level, `Which fact is not in the fact family of ${a}, ${b} and ${s}?`, right, wrong.map((f) => [f, `${f} is in the fact family: it uses ${a}, ${b} and ${s}.`]),
    `${right}. It is true, but it does not use ${a}, ${b} and ${s}.`);
}
/** "Which addition fact helps you find 14 − 6?" (only k + r = n among the answers) */
function helpAdd(rnd: Rnd, level: Level, n: number, k: number): Question {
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
function relSubPick(rnd: Rnd, level: Level, a: number, b: number): Question {
  const s = a + b, [p, q] = rnd() < 0.5 ? [a, b] : [b, a], right = `${s} ${MINUS} ${q} = ${p}`, big = Math.max(a, b), small = Math.min(a, b);
  const cand: [string, string][] = shuffled(rnd, [
    [`${s} ${MINUS} ${q} = ${p + 1}`, `${s} ${MINUS} ${q} leaves ${p}, not ${p + 1}.`],
    [`${big} ${MINUS} ${small} = ${big - small}`, `That is true, but it does not use ${s}: a related fact uses ${a}, ${b} and ${s}.`],
    [`${s + 1} ${MINUS} ${q} = ${p + 1}`, `That is true, but it uses ${s + 1}, not ${s}.`],
    [`${s} ${MINUS} ${q + 1} = ${p - 1}`, `That is true, but it uses ${q + 1}, not ${q}.`],
  ] as [string, string][]).filter(([t]) => !t.includes(`${MINUS} 0 `) && !/= -/.test(t) && t !== right && t !== `${s} ${MINUS} ${p} = ${q}`);
  return make(level, `${a} + ${b} = ${s}. Which subtraction fact is related?`, right, cand.slice(0, 3), `${right}. It uses the same three numbers: ${a}, ${b} and ${s}.`);
}
/** "… Which number sentence matches the story?" (an addition or a take-away story to 20) */
function storyMatch(rnd: Rnd, level: Level, i: number): Question {
  const add = i % 2 === 0, [a, b] = lp20(rnd, i);
  if (add) {
    const st = i % 4 ? togetherStory(rnd, a, b) : addStory(rnd, a, b), s = a + b, right = `${a} + ${b} = ${s}`, [g, l] = a >= b ? [a, b] : [b, a];
    const wrong: [string, string][] = shuffled(rnd, [[`${g} ${MINUS} ${l} = ${g - l}`, "The story puts things together: add, do not take away."], [`${a} + ${b} = ${s + 1}`, `${a} + ${b} makes ${s}, not ${s + 1}.`],
      [`${a} + ${b} = ${s - 1}`, `${a} + ${b} makes ${s}, not ${s - 1}.`], [`${a + 1} + ${b} = ${s + 1}`, `The story has ${a} and ${b}, not ${a + 1} and ${b}.`]] as [string, string][]).filter(([t]) => !t.includes(`${MINUS} 0 `)).slice(0, 3);
    return make(level, `${st.q.replace(/ How many .*$/, "")} Which number sentence matches the story?`, right, wrong, `${right}. The story puts ${a} and ${b} together.`);
  }
  const n = a + b, k = b, st = i === 3 ? apartStory(rnd, n, k) : fromStory(rnd, n, k), right = `${n} ${MINUS} ${k} = ${n - k}`;
  const wrong: [string, string][] = shuffled(rnd, [[`${n} + ${k} = ${n + k}`, "The story takes things away: subtract, do not add."], [`${n} ${MINUS} ${k} = ${n - k + 1}`, `${n} ${MINUS} ${k} leaves ${n - k}, not ${n - k + 1}.`],
    [`${n} ${MINUS} ${k} = ${n - k - 1}`, `${n} ${MINUS} ${k} leaves ${n - k}, not ${n - k - 1}.`], [`${n} ${MINUS} ${k + 1} = ${n - k - 1}`, `The story takes away ${k}, not ${k + 1}.`]] as [string, string][]).filter(([t]) => !/= 0$|= -/.test(t)).slice(0, 3);
  return make(level, `${st.q.replace(/ How many .*$/, "")} Which number sentence matches the story?`, right, wrong, `${right}. The story starts with ${n} and takes away ${k}.`);
}

const T4 = {
  lineSub20: (rnd: Rnd): Question[] => six((i, level) => { const [n, k] = back20(rnd, i); return i % 3 === 0 ? lineSentence(rnd, level, n, k, true, 20) : i % 3 === 1 ? diffBlank(rnd, level, n, k, hopsPic(n, k, true, 20), 20) : lineLand(rnd, level, n, k, true, 20); }),
  framesSub: (rnd: Rnd): Question[] => six((i, level) => { const [n, k] = m10s(rnd, i); return i % 3 === 0 ? diffBlank(rnd, level, n, k, teen(rnd, n), 20) : i % 3 === 1 ? sub10First(rnd, level, n, k, true) : sub10Then(rnd, level, n, k, true); }),
  useTen: (rnd: Rnd): Question[] => six((i, level) => { const [n, k] = m10s(rnd, i); return [() => sub10First(rnd, level, n, k, false), () => sub10Then(rnd, level, n, k, false), () => sub10Steps(rnd, level, n, k),
    () => sub10Then(rnd, level, n, k, false), () => sub10Steps(rnd, level, n, k), () => diffBlank(rnd, level, n, k, undefined, 20)][i](); }),
  countOnTen: (rnd: Rnd): Question[] => six((i, level) => { const [n, k] = m10s(rnd, i); return i % 3 === 2 ? thinkAdd(rnd, level, n, k, 20) : countOnSub(rnd, level, n, k, (1 - (i % 3)) as 0 | 1); }),
  countOnTeen: (rnd: Rnd): Question[] => six((i, level) => { const [n, k] = m10s(rnd, i); return i % 2 ? diffBlank(rnd, level, n, k, undefined, 20) : countOnSub(rnd, level, n, k, 0); }),
  framesSub2: (rnd: Rnd): Question[] => six((i, level) => { const [n, k] = m10s(rnd, i); return i % 2 ? sub10Then(rnd, level, n, k, true) : diffBlank(rnd, level, n, k, teen(rnd, n), 20); }),
  family: (rnd: Rnd): Question[] => six((i, level) => { const [a, b] = lpDiff20(rnd, i); return i % 3 === 0 ? familyIn(rnd, level, a, b) : i % 3 === 1 ? familyNot(rnd, level, a, b) : related(rnd, level, a, b, (i % 2) as 0 | 1, false, 20); }),
  relatedAdd20: (rnd: Rnd): Question[] => six((i, level) => { const [a, b] = lpDiff20(rnd, i); return i % 2 ? helpAdd(rnd, level, a + b, b) : related(rnd, level, a, b, 1, false, 20); }),
  relatedSub20: (rnd: Rnd): Question[] => six((i, level) => { const [a, b] = lpDiff20(rnd, i); return i % 2 ? relSubPick(rnd, level, a, b) : related(rnd, level, a, b, 0, false, 20); }),
  thinkAdd20: (rnd: Rnd): Question[] => six((i, level) => { const [n, k] = sk20(rnd, i); return i % 3 === 1 ? helpAdd(rnd, level, n, k) : thinkAdd(rnd, level, n, k, 20); }),
  useAdd20: (rnd: Rnd): Question[] => six((i, level) => { const [n, k] = sk20(rnd, i); return i % 3 === 0 ? thinkAdd(rnd, level, n, k, 20) : i % 3 === 1 ? helpAdd(rnd, level, n, k) : related(rnd, level, n - k, k, 0, false, 20); }),
  relate20: (rnd: Rnd): Question[] => six((i, level) => { const [a, b] = lpDiff20(rnd, i); return i % 3 === 2 ? familyIn(rnd, level, a, b) : related(rnd, level, a, b, (i % 3) as 0 | 1, false, 20); }),
  subFacts20: (rnd: Rnd): Question[] => six((i, level) => { const [n, k] = sk20(rnd, i); return i === 3 ? partBlank(rnd, level, n, k) : i === 5 ? wholeBlank(rnd, level, n, k, 20) : diffBlank(rnd, level, n, k, undefined, 20); }),
  makeSub20: (rnd: Rnd): Question[] => six((i, level) => { const [n, k] = sk20(rnd, i), r = n - k; return [() => wayNotSub(rnd, level, Math.min(r, 10), 20), () => leftDiff(rnd, level, n, k), () => leftWhole(rnd, level, n, k, 20),
    () => wayNotSub(rnd, level, Math.min(r, 10), 20), () => trueSides(rnd, level, i, "−"), () => leftWhole(rnd, level, n, k, 20)][i](); }),
  addSubStories20: (rnd: Rnd): Question[] => six((i, level) => { const [a, b] = lp20(rnd, i);
    return i % 2 === 0 ? storyQ(rnd, level, i % 4 ? togetherStory(rnd, a, b) : addStory(rnd, a, b), a, b, {}, 20) : storySub(rnd, level, i === 3 ? apartStory(rnd, a + b, b) : fromStory(rnd, a + b, b), a + b, b, {}, 20); }),
  matchStories: (rnd: Rnd): Question[] => six((i, level) => storyMatch(rnd, level, i)),
  subSentences20: (rnd: Rnd): Question[] => six((i, level) => { const [n, k] = sk20(rnd, i); return i === 1 || i === 4 ? storySub(rnd, level, fromStory(rnd, n, k), n, k, {}, 20) : storySentenceSub(rnd, level, i === 3 ? apartStory(rnd, n, k) : fromStory(rnd, n, k), n, k, {}, 20); }),
  subModels20: (rnd: Rnd): Question[] => six((i, level) => { const [n, k] = sk20(rnd, i), t = pick(rnd, STORY_PICS), st = fromStory(rnd, n, k, t);
    return i === 2 || i === 5 ? storySentenceSub(rnd, level, st, n, k, { pic: awayPic(t, n, k) }, 20) : storySub(rnd, level, st, n, k, { pic: awayPic(t, n, k) }, 20); }),
  subStories20: (rnd: Rnd): Question[] => six((i, level) => { const [n, k] = sk20(rnd, i); return storySub(rnd, level, i === 3 ? apartStory(rnd, n, k) : fromStory(rnd, n, k), n, k, {}, 20); }),
};
/** Two different parts to 20 (fact families with four different facts). */
const lpDiff20 = (rnd: Rnd, i: number): [number, number] => { for (;;) { const [a, b] = lp20(rnd, i); if (a !== b) return [a, b]; } };

const LINESUB20: IntroPart = { heading: "Counting back on a number line", text: "Each jump back is one less. Start at the first number and jump back once for each number you take away: where you land is what is left." };
const SUB10: IntroPart = { heading: "Make 10 to subtract", text: "To take away past ten, first take away the ones that get you down to 10. Then take the rest away from 10: taking away from 10 is easy." };
const COUNTONSUB: IntroPart = { heading: "Count on to subtract", text: "To subtract, you can count on from the number you take away up to the first number: how many you count on is the answer. Counting on to 10 first, then past 10, helps." };
const FAMILY: IntroPart = { heading: "Fact families", text: "A fact family is the facts made with the same three numbers: two parts and the whole. Two numbers added in either order make the whole; the whole minus one part leaves the other part." };
const TEENF: IntroPart = { heading: "Ten frames", text: "A full ten frame is 10. A teen number fills one ten frame and some of the next. Take away the ones on the second frame first, then take the rest from the full frame." };
const exSub10 = ex("23 − 5: take away 3 to get to 20, then 2 more: 20 − 2 = **18**.");
const exFamily = ex("The fact family of 11, 12 and 23: 11 + 12 = 23, 12 + 11 = 23, 23 − 11 = 12 and **23 − 12 = 11**.");
const exSub20 = ex("Twenty-four take away three: count back twenty-three, twenty-two, twenty-one. 24 − 3 = **21**.");
const I4 = {
  lineSub20: [LINESUB20, LINE_SENT, SUBSENT, exSub20],
  framesSub: [TEENF, SUB10, exSub10],
  useTen: [SUB10, SUBSENT, exSub10],
  countOnTen: [COUNTONSUB, THINK, ex("21 − 7: from 7 to 10 is 3, and from 10 to 21 is 11. 3 + 11 = **14**.")],
  countOnTeen: [COUNTONSUB, ex("21 − 18: count on from eighteen: nineteen, twenty, twenty-one. That is **3**.")],
  framesSub2: [TEENF, SUB10, exSub10],
  family: [FAMILY, exFamily],
  relatedAdd20: [FAMILY, { heading: "Related addition facts", text: "To subtract, find the addition fact with the same numbers: the number you take away, plus the missing number, makes the first number." }, exFamily],
  relatedSub20: [FAMILY, { heading: "Related subtraction facts", text: "An addition fact gives two subtraction facts: the whole minus one part leaves the other part." }, exFamily],
  thinkAdd20: [THINK, FAMILY, ex("23 − 11: think 11 + ___ = 23. 11 + 12 = 23, so 23 − 11 = **12**.")],
  useAdd20: [THINK, FAMILY, ex("23 − 11: think 11 + ___ = 23. 11 + 12 = 23, so 23 − 11 = **12**.")],
  relate20: [FAMILY, SENT1, SUBSENT, exFamily],
  subFacts20: [SUB, SUB10, { heading: "A missing number", text: "When the number taken away is missing, count back from the start to what is left. When the start is missing, add what is left and what was taken away." }, exSub20],
  makeSub20: [{ heading: "Ways to make a number", text: "Different subtractions can leave the same number. Count back or think addition to check each one." }, NOTWAY, ex("21 − 1, 22 − 2 and 25 − 5 all leave **20**.")],
  addSubStories20: [STORIES1, { heading: "Add or subtract?", text: "If things are added or put together, add. If things are taken away, given away, lost, or are the other kind, subtract." }, exSub20],
  matchStories: [STORIES1, { heading: "Matching a sentence", text: "A story that puts things together matches an addition sentence; a story that takes things away matches a subtraction sentence. The numbers must be the story's numbers, and the sentence must be true." }, exSub20],
  subSentences20: [STORIES1, STORY7, SUBSENT, exSub20],
  subModels20: [STORIES1, STORY7, CROSS, exSub20],
  subStories20: [STORIES1, STORY7, SUB, exSub20],
};

// ==== Topic 5: Work with Addition and Subtraction Equations ====
/** "___ + 6 = 14" */
function firstBlank(rnd: Rnd, level: Level, a: number, b: number): Question {
  const s = a + b, opts = four(rnd, a, 0, 20);
  return make(level, `___ + ${b} = ${s}`, String(a), opts.filter((o) => o !== a).map((o) => [String(o), o === s ? `${s} is the whole. Find the part that goes with ${b} to make ${s}.` : `${o} + ${b} = ${o + b}, not ${s}.`]),
    `${a}. ${a} + ${b} = ${s}: think ${s} ${MINUS} ${b} = ${a}.`, { shuffle: true });
}
/** "14 = 6 + ___" (the sum on the left: = means "is the same as") */
function leftSum(rnd: Rnd, level: Level, a: number, b: number, pic?: CountPic): Question {
  const s = a + b, opts = four(rnd, b, 0, 20);
  return make(level, `${s} = ${a} + ___`, String(b), opts.filter((o) => o !== b).map((o) => [String(o), o === s ? `${s} is already on the left. Find the number that goes with ${a} to make ${s}.` : `${a} + ${o} = ${a + o}, not ${s}.`]),
    `${b}. ${a} + ${b} = ${s}, so ${s} = ${a} + ${b}: both sides are the same.`, { shuffle: true, ...(pic ? { pic } : {}) });
}
/** "8 = 14 − ___" */
function leftDiff(rnd: Rnd, level: Level, n: number, k: number, pic?: CountPic): Question {
  const r = n - k, opts = four(rnd, k, 0, 20);
  return make(level, `${r} = ${n} ${MINUS} ___`, String(k), opts.filter((o) => o !== k).map((o) => [String(o), o === n ? `Taking away all ${n} leaves 0, not ${r}.` : o === r ? `${r} is what is left. Find what is taken away: ${n} ${MINUS} ${r} = ${k}.` : `${n} ${MINUS} ${o} = ${n - o}, not ${r}.`]),
    `${k}. ${n} ${MINUS} ${k} = ${r}, so ${r} = ${n} ${MINUS} ${k}: both sides are the same.`, { shuffle: true, ...(pic ? { pic } : {}) });
}
/** "Which number sentence is false?" (three true, one false by 1 or 2) */
function falseOne(rnd: Rnd, level: Level, i: number, only?: "add" | "sub", pairs: (rnd: Rnd, i: number) => [number, number] = lp20): Question {
  const fact = (): [string, number, boolean] => { const [x, y] = pairs(rnd, i), add = rnd() < 0.5; return (only ? only === "add" : add) ? [`${x} + ${y}`, x + y, true] : [`${x + y} ${MINUS} ${y}`, x, false]; };
  let right = "", why = "";
  while (!right) { const [f, w, plus] = fact(), off = pick(rnd, [-2, -1, 1, 2]); if (w + off >= 0) { right = `${f} = ${w + off}`; why = `${f} ${plus ? "makes" : "leaves"} ${w}, not ${w + off}`; } }
  const wrong: [string, string][] = [];
  while (wrong.length < 3) { const [f, w, plus] = fact(), t = `${f} = ${w}`; if (t !== right && !wrong.some(([o]) => o === t)) wrong.push([t, `${t} is true: ${f} ${plus ? "makes" : "leaves"} ${w}.`]); }
  return make(level, "Which number sentence is false?", right, wrong, `${right}. ${cap(why)}, so this sentence is false.`);
}
/** "Which number sentence is true?" with a sum or difference on both sides ("7 + 2 = 4 + 5") */
function trueSides(rnd: Rnd, level: Level, i: number, op: "+" | "−", pairs: (rnd: Rnd, i: number) => [number, number] = lp20): Question {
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
function signs(_rnd: Rnd, level: Level, a: number, b: number, sub: boolean): Question {
  const s = a + b, [x, y, z] = sub ? [a, s, b] : [a, b, s];
  const sentence = (p: string, q: string) => `${x} ${p} ${y} ${q} ${z}`, ok = (p: string, q: string) => p === "=" ? (q === "+" ? x === y + z : x === y - z) : q === "=" ? (p === "+" ? x + y === z : x - y === z) : false;
  const all: [string, string][] = [["+", "="], [MINUS, "="], ["=", "+"], ["=", MINUS]];
  const [rp, rq] = all.find(([p, q]) => ok(p, q))!;
  const lab = (p: string, q: string) => `${p} then ${q}`;
  return make(level, `Which signs make this true? ${x} ___ ${y} ___ ${z}`, lab(rp, rq), all.filter(([p, q]) => !(p === rp && q === rq)).map(([p, q]) => [lab(p, q), `${sentence(p, q)} is not true.`]),
    `${lab(rp, rq)}. ${sentence(rp, rq)} is true.`);
}

/** Three numbers, the Grade 1 forms (1.OA.2, 1.OA.3; Kindergarten's Step Up Topic already asks "2 + 3 + 4 = ___"):
 * the middle number unknown, grouping to make 10 or a double first, and which sum is the same. */
function threeParts(rnd: Rnd, i: number, kind: "ten" | "double" | "plain"): [number, number, number] {
  const [lo, hi] = [[11, 14], [13, 17], [15, 20]][Math.floor(i / 2)];
  for (;;) {
    let a: number, b: number, c: number;
    if (kind === "ten") { a = int(rnd, 1, 9); c = 10 - a; b = int(rnd, 1, 9); }
    else if (kind === "double") { a = int(rnd, 2, 8); c = a; b = int(rnd, 1, 9); }
    else { a = int(rnd, 2, 9); b = int(rnd, 2, 9); c = int(rnd, 2, 9); }
    const s = a + b + c;
    if (s >= lo && s <= hi && b !== a && b !== c && (kind !== "ten" || (a !== c && a + b !== 10 && b + c !== 10))) return [a, b, c];
  }
}
/** "4 + ___ + 6 = 15" */
function threeMissing(rnd: Rnd, level: Level, a: number, b: number, c: number): Question {
  const s = a + b + c, opts = four(rnd, b, 0, 20);
  return make(level, `${a} + ___ + ${c} = ${s}`, String(b), opts.filter((o) => o !== b).map((o) => [String(o), o === s ? `${s} is the whole. Find the number that goes with ${a} and ${c}.` : `${a} + ${o} + ${c} = ${a + o + c}, not ${s}.`]),
    `${b}. ${a} and ${c} make ${a + c}, and ${a + c} + ${b} = ${s}.`, { shuffle: true });
}
/** "7 + 5 + 3 = 10 + ___" (make 10 with two of them first) / "6 + 4 + 6 = 12 + ___" (the double first) */
function threeGroup(rnd: Rnd, level: Level, a: number, b: number, c: number): Question {
  const first = a + c, s = a + b + c, opts = four(rnd, b, 0, 20);
  return make(level, `${a} + ${b} + ${c} = ${first} + ___`, String(b), opts.filter((o) => o !== b).map((o) => [String(o),
    o === a || o === c ? `${a} and ${c} are already in the ${first}. The number left is ${b}.` : `${first} + ${o} = ${first + o}, but ${a} + ${b} + ${c} = ${s}.`]),
  `${b}. ${a} and ${c} make ${first}${first === 10 ? " (a ten)" : a === c ? " (a double)" : ""}; the number left is ${b}: ${first} + ${b} = ${s}.`, { shuffle: true });
}
/** "Which is the same as 7 + 6 + 3?" (only one "10 + …" or "double + …" has the same sum) */
function threeSame(_rnd: Rnd, level: Level, a: number, b: number, c: number): Question {
  const first = a + c, s = a + b + c, right = `${first} + ${b}`;
  const cand = [a, c, b + 1, b - 1, b + 2].filter((x, i, l) => x >= 1 && x !== b && l.indexOf(x) === i).slice(0, 3);
  return make(level, `Which is the same as ${a} + ${b} + ${c}?`, right, cand.map((x) => [`${first} + ${x}`, `${first} + ${x} = ${first + x}, but ${a} + ${b} + ${c} = ${s}.`]),
    `${right}. ${a} + ${c} = ${first}, and the number left is ${b}: both make ${s}.`);
}
/** Three-addend stories, Grade 1 sentences (sums 11 to 20). */
function threeStory1(rnd: Rnd, level: Level, i: number): Question {
  const [a, b, c] = threeParts(rnd, i, i < 2 ? "ten" : i < 4 ? "double" : "plain"), s = a + b + c, [N, M, P] = shuffled(rnd, NAMES), x = noun(rnd), opts = four(rnd, s, 0, 20);
  if (i === 5) {
    const q = `${N} has ${s} ${x[1]}: ${a} are big, ${b} are small and the rest are tiny. How many tiny ${x[1]} does ${N} have?`;
    return make(level, q, String(c), four(rnd, c, 0, 20).filter((o) => o !== c).map((o) => [String(o), o === s ? `${s} is all of them. Take away the big and the small ones.` : `${a} + ${b} + ${o} = ${a + b + o}, not ${s}.`]),
      `${c}. ${a} + ${b} = ${a + b}, and ${s} ${MINUS} ${a + b} = ${c}.`, { shuffle: true });
  }
  const q = formOf(rnd, [`${N} picks ${of(a, x)}, ${M} picks ${b} and ${P} picks ${c}. How many ${x[1]} do they pick in all?`,
    `A string has ${a} red lanterns, ${b} yellow lanterns and ${c} green lanterns. How many lanterns are on the string?`], i);
  return make(level, q, String(s), opts.filter((o) => o !== s).map((o) => [String(o), o === a + b ? `${o} is only the first two. Add the third too: ${a} + ${b} + ${c} = ${s}.` : o === a + c || o === b + c ? `${o} leaves out the ${o === a + c ? b : a}. Add all three: ${a} + ${b} + ${c} = ${s}.` : `${o} is ${Math.abs(o - s) === 1 ? "one" : Math.abs(o - s)} too ${o > s ? "many" : "few"}: add again. ${a} + ${b} + ${c} = ${s}.`]),
    `${s}. ${a === c ? `${a} + ${c} is a double, ${a + c}` : a + c === 10 ? `${a} + ${c} make 10` : `${a} + ${b} = ${a + b}`}; then add the third: ${s}.`, { shuffle: true });
}
/** "Which number sentence uses the right signs for 8, 5 and 13?" (one true sentence of four) */
function signSentence(rnd: Rnd, level: Level, a: number, b: number): Question {
  const s = a + b, right = `${a} + ${b} = ${s}`;
  const cand: [string, string][] = shuffled(rnd, [[`${a} ${MINUS} ${b} = ${s}`, `${a} ${MINUS} ${b} does not make ${s}.`], [`${s} + ${b} = ${a}`, `${s} + ${b} makes ${s + b}, not ${a}.`],
    [`${b} = ${a} + ${s}`, `${a} + ${s} makes ${a + s}, not ${b}.`], [`${s} = ${a} ${MINUS} ${b}`, `${a} ${MINUS} ${b} does not make ${s}.`]] as [string, string][]);
  return make(level, `Which number sentence uses the right signs for ${a}, ${b} and ${s}?`, right, cand.slice(0, 3), `${right}. ${a} and ${b} make ${s}.`);
}

/** Lesson 5-3 "Make True Equations" (owner's image of 2 Dec 2026): an operation on both sides of =. */
type Side = { text: (x: string) => string; val: (x: number) => number };
const plusS = (a: number): Side => ({ text: (x) => `${a} + ${x}`, val: (x) => a + x });
const minusS = (n: number): Side => ({ text: (x) => `${n} ${MINUS} ${x}`, val: (x) => n - x });
/** The value both sides make, by level (always past 10, like the rest of Topic 5). */
const v20 = (rnd: Rnd, i: number) => int(rnd, ...([[11, 13], [12, 16], [14, 18]][Math.floor(i / 2)] as [number, number])); // at most 18: two parts up to 9, never 10 + a number
/** "Which number makes both sides the same? 8 + 7 = 9 + ___" (forms: + and +, − and −, + and −, − and +, the blank first). */
function balance(rnd: Rnd, level: Level, i: number, form: number): Question {
  for (;;) {
    const v = v20(rnd, i);
    let left: string, side: Side, ans: number, copy: number;
    if (form === 0) { const a = int(rnd, v - 9, 9), c = int(rnd, v - 9, 9); if (a < 2 || c < 2 || a === c || v - a === c) continue; left = `${a} + ${v - a}`; side = plusS(c); ans = v - c; copy = v - a; }
    else if (form === 1) { const k = int(rnd, 1, 20 - v), m = int(rnd, v + 1, 20); if (m === v + k) continue; left = `${v + k} ${MINUS} ${k}`; side = minusS(m); ans = m - v; copy = k; }
    else if (form === 2) { const a = int(rnd, Math.max(2, v - 9), 9), m = int(rnd, v + 1, 20); left = `${a} + ${v - a}`; side = minusS(m); ans = m - v; copy = v - a; }
    else if (form === 3) { const k = int(rnd, 1, 20 - v), c = int(rnd, 2, v - 2); left = `${v + k} ${MINUS} ${k}`; side = plusS(c); ans = v - c; copy = k; }
    else { const d = int(rnd, 1, 20 - v), b = int(rnd, 2, v - 2); left = `${v + d} ${MINUS} ${d}`; side = { text: (x) => `${x} + ${b}`, val: (x) => x + b }; ans = v - b; copy = d; }
    if (ans < 1 || copy === ans) continue;
    const blank = side.text("___"), first = form === 4, eq = first ? `${blank} = ${left}` : `${left} = ${blank}`;
    const why = `${left} makes ${v}, and ${side.text(String(ans))} makes ${v} too.`;
    const wrongs = wrong3(rnd, ans, [[v, `${v} is what each side makes. With ${v}: ${side.text(String(v))} makes ${side.val(v)}, not ${v}.`],
      [copy, `${copy} only copies a number of the other side. With ${copy}: ${side.text(String(copy))} makes ${side.val(copy)}, not ${v}.`]].filter(([o]) => side.val(o as number) !== v) as [number, string][], `${cap(why)}`)
      .map(([o, w]) => [o, /^Not /.test(w) ? `With ${o}: ${side.text(o)} makes ${side.val(Number(o))}, not ${v}. ${why}` : w] as [string, string]);
    return make(level, `Which number makes both sides the same? ${eq}`, String(ans), wrongs, `${ans}. ${why}`, S);
  }
}
/** "Which makes the equation true? 6 + 8 = ___" (the answers are additions or subtractions; one makes the same number). */
function completeEq(rnd: Rnd, level: Level, i: number, given: "+" | "−", want: "+" | "−" | "mixed"): Question {
  const v = v20(rnd, i), a = int(rnd, Math.max(2, v - 9), 9), k = int(rnd, 1, 20 - v), giv = given === "+" ? `${a} + ${v - a}` : `${v + k} ${MINUS} ${k}`;
  const expr = (val: number, op: "+" | "−"): string | null => {
    if (op === "+") { if (val > 18) return null; const x = int(rnd, Math.max(1, val - 9), Math.min(9, val - 1)); return `${x} + ${val - x}`; }
    const t = int(rnd, 1, 20 - val); return val + t <= 20 ? `${val + t} ${MINUS} ${t}` : null;
  };
  const opOf = () => (want === "mixed" ? pick(rnd, ["+", "−"] as const) : want);
  let right: string | null = null;
  while (!right || right === giv || right === `${v - a} + ${a}`) right = expr(v, opOf());
  const wrong: [string, string][] = [];
  while (wrong.length < 3) {
    const off = pick(rnd, [-2, -1, 1, 2]), e = expr(v + off, opOf());
    if (v + off < 2 || v + off > 20) continue;
    const same = (x: string, y: string) => x === y || (x.includes("+") && x.split(" + ").reverse().join(" + ") === y); // a turn-around is the same answer
    if (!e || same(e, right) || wrong.some(([o]) => same(o, e))) continue;
    wrong.push([e, `${e} makes ${v + off}, but ${giv} makes ${v}.`]);
  }
  const q = pick(rnd, [0, 1]) && level !== "easy" ? `___ = ${giv}` : `${giv} = ___`;
  return make(level, `Which makes the equation true? ${q}`, right, wrong, `${right}. It makes ${v}, and ${giv} makes ${v} too: both sides are the same.`);
}

const T5 = {
  complete: (rnd: Rnd): Question[] => six((i, level) => { const [a, b] = lp20(rnd, i);
    return [() => addendBlank(rnd, level, a, a + b, undefined, 20), () => partBlank(rnd, level, a + b, b), () => firstBlank(rnd, level, a, b), () => wholeBlank(rnd, level, a + b, b, 20), () => leftSum(rnd, level, a, b), () => leftDiff(rnd, level, a + b, b)][i](); }),
  completeAdd: (rnd: Rnd): Question[] => six((i, level) => { const [a, b] = lp20(rnd, i); return i % 3 === 0 ? addendBlank(rnd, level, a, a + b, undefined, 20) : i % 3 === 1 ? firstBlank(rnd, level, a, b) : leftSum(rnd, level, a, b); }),
  completeSub: (rnd: Rnd): Question[] => six((i, level) => { const [a, b] = lp20(rnd, i); return i % 3 === 0 ? partBlank(rnd, level, a + b, b) : i % 3 === 1 ? wholeBlank(rnd, level, a + b, b, 20) : leftDiff(rnd, level, a + b, b); }),
  trueFalse: (rnd: Rnd): Question[] => six((i, level) => i % 3 === 0 ? falseOne(rnd, level, i) : i % 3 === 1 ? trueOne(rnd, level, i) : trueSides(rnd, level, i, i % 2 ? "−" : "+")),
  trueAdd: (rnd: Rnd): Question[] => six((i, level) => i % 3 === 2 ? trueSides(rnd, level, i, "+") : i % 3 === 1 ? falseOne(rnd, level, i, "add") : trueOne(rnd, level, i, "add")),
  trueSub: (rnd: Rnd): Question[] => six((i, level) => i % 3 === 2 ? trueSides(rnd, level, i, "−") : i % 3 === 1 ? falseOne(rnd, level, i, "sub") : trueOne(rnd, level, i, "sub")),
  threeDoubles: (rnd: Rnd): Question[] => six((i, level) => { const [a, b, c] = threeParts(rnd, i, "double"); return i % 3 === 0 ? threeGroup(rnd, level, a, b, c) : i % 3 === 1 ? threeSame(rnd, level, a, b, c) : threeMissing(rnd, level, a, b, c); }),
  threeTen: (rnd: Rnd): Question[] => six((i, level) => { const [a, b, c] = threeParts(rnd, i, "ten"); return i % 3 === 0 ? threeGroup(rnd, level, a, b, c) : i % 3 === 1 ? threeSame(rnd, level, a, b, c) : threeMissing(rnd, level, a, b, c); }),
  threeAdd: (rnd: Rnd): Question[] => six((i, level) => { const [a, b, c] = threeParts(rnd, i, i % 3 === 0 ? "ten" : i % 3 === 1 ? "double" : "plain"); return i % 2 ? threeMissing(rnd, level, a, b, c) : i % 3 === 2 ? threeMissing(rnd, level, a, b, c) : threeGroup(rnd, level, a, b, c); }),
  threeStories: (rnd: Rnd): Question[] => six((i, level) => threeStory1(rnd, level, i)),
  storyModels: (rnd: Rnd): Question[] => six((i, level) => { const [a, b] = lp20(rnd, i), t = pick(rnd, STORY_PICS);
    return i % 2 === 0 ? storyQ(rnd, level, addStory(rnd, a, b, t, i), a, b, { pic: frames20(t, a, b) }, 20) : storySub(rnd, level, fromStory(rnd, a + b, b, t, i), a + b, b, { pic: awayPic(t, a + b, b) }, 20); }),
  stories: (rnd: Rnd): Question[] => six((i, level) => { const [a, b] = lp20(rnd, i);
    return i % 3 === 0 ? storyQ(rnd, level, i ? togetherStory(rnd, a, b) : addStory(rnd, a, b), a, b, {}, 20) : i % 3 === 1 ? storySub(rnd, level, i === 4 ? apartStory(rnd, a + b, b) : fromStory(rnd, a + b, b), a + b, b, {}, 20) : i === 2 ? changeQ(rnd, level, a, b, 20) : takeChange(rnd, level, a + b, b, 20); }),
  compare1: (rnd: Rnd): Question[] => six((i, level) => { const big = int(rnd, ...([[8, 12], [11, 15], [14, 20]][Math.floor(i / 2)] as [number, number])), small = big - int(rnd, 2, Math.min(9, big - 1)); return cmpStory(rnd, level, big, small, i % 2 ? "fewer" : "more"); }),
  compare2: (rnd: Rnd): Question[] => six((i, level) => { const a = int(rnd, ...([[5, 9], [8, 12], [10, 15]][Math.floor(i / 2)] as [number, number])), d = int(rnd, 2, 5); return i % 2 ? cmpUnknown(rnd, level, a, Math.min(d, a - 1), "fewer", 20) : cmpUnknown(rnd, level, a, d, "more", 20); }),
  signs: (rnd: Rnd): Question[] => six((i, level) => { const [a, b] = lp20(rnd, i); return i % 3 === 2 ? signSentence(rnd, level, a, b) : signs(rnd, level, a, b, i % 2 === 1); }),
  balance: (rnd: Rnd): Question[] => six((i, level) => balance(rnd, level, i, [0, 1, 0, 2, 3, 4][i])),
  completeEq: (rnd: Rnd): Question[] => six((i, level) => [() => completeEq(rnd, level, i, "+", "+"), () => completeEq(rnd, level, i, "−", "−"), () => completeEq(rnd, level, i, "+", "mixed"),
    () => completeEq(rnd, level, i, "−", "+"), () => completeEq(rnd, level, i, "+", "−"), () => completeEq(rnd, level, i, "−", "mixed")][i]()),
};

const EQUALS: IntroPart = { heading: "The equal sign", text: "The = means the two sides are the same. The missing number can be anywhere: before =, after =, first or second. Ask: what number makes both sides the same?" };
const TRUEFALSE: IntroPart = { heading: "True or false?", text: "A number sentence is true when both sides of = are the same. Work out each side; if the two sides are different, the sentence is false." };
const THREE: IntroPart = { heading: "Adding three numbers", text: "Add two of the numbers first, then add the third to what they make. You can choose any two first: look for a double or for two numbers that make 10." };
const SIGNS: IntroPart = { heading: "Which sign?", text: "Try each sign in its place and check the whole sentence. + puts together, − takes away, and = says the two sides are the same." };
const exEq = ex("___ + 20 = 23: 3 + 20 = 23, so the missing number is **3**. And 23 = 20 + **3** too.");
const I5 = {
  complete: [EQUALS, FAMILY, exEq],
  completeAdd: [EQUALS, { heading: "A missing part", text: "To find a missing part of an addition, count on from the part you know to the whole, or take the part you know away from the whole." }, exEq],
  completeSub: [EQUALS, { heading: "A missing number", text: "When the number taken away is missing, count back from the start to what is left. When the start is missing, add what is left and what was taken away." }, ex("21 = 24 − ___: 24 − 3 = 21, so the missing number is **3**.")],
  trueFalse: [TRUEFALSE, EQUALS, ex("Is 20 + 3 = 21 + 2 true? 20 + 3 makes 23 and 21 + 2 makes 23: **true**.")],
  trueAdd: [TRUEFALSE, ex("Is 20 + 3 = 21 + 2 true? 20 + 3 makes 23 and 21 + 2 makes 23: **true**.")],
  trueSub: [TRUEFALSE, ex("Is 25 − 3 = 24 − 1 true? 25 − 3 leaves 22, but 24 − 1 leaves 23: **false**.")],
  balance: [EQUALS, { heading: "Balance", text: "The = is like a balance: both sides must make the same number. Work out the side with no blank first. Then find the number that makes the other side the same: count on, or count back." }, ex("21 + 4 = 20 + ___: 21 + 4 makes 25, and 20 + **5** makes 25 too. Not 25: 20 + 25 is far more.")],
  completeEq: [EQUALS, { heading: "Many ways to show a number", text: "A number can be shown in many ways: 25 is 20 + 5, 22 + 3 and 27 − 2. To complete the equation, work out what the given side makes, then choose the addition or subtraction that makes the same." }, ex("21 + 4 = ___: 26 − 1 makes **25**, so it completes it; 22 + 4 makes 26, so it does not.")],
  threeDoubles: [THREE, { heading: "Use a double", text: "When two of the numbers are the same, add that double first, then the number left: 15 + 4 + 15 = 30 + 4." }, EQ1, ex("15 + 4 + 15: 15 + 15 = 30, and 30 + 4 = **34**.")],
  threeTen: [THREE, { heading: "Make 10", text: "When two of the numbers make 10, add them first, then the number left: adding to 10 is easy." }, EQ1, ex("16 + 7 + 4: 16 + 4 = 20, and 20 + 7 = **27**.")],
  threeAdd: [THREE, EQ1, { heading: "A missing number", text: "In 20 + ___ + 1 = 24, add the numbers you know first (21), then count on to the total: 3." }, ex("11 + 2 + 13: 11 + 2 = 13, and 13 + 13 = **26**.")],
  threeStories: [STORIES1, { heading: "Three groups", text: "A story with three groups: add two groups first, then the third. If the story tells the whole, take the groups you know away from it." }, ex("Ten apples, 9 pears and 5 plums: 10 + 9 = 19, and 19 + 5 = **24** pieces of fruit.")],
  storyModels: [STORIES1, { heading: "Models", text: "Two ten frames show things put together; things crossed out show things taken away. Count the full frame as 10, then count on or back." }, ex("Twenty-four take away three: count back twenty-three, twenty-two, twenty-one. 24 − 3 = **21**.")],
  stories: [STORIES1, { heading: "Add or subtract?", text: "If things are added or put together, add. If things are taken away, given away, lost, or are the other kind, subtract. If the story asks how many were added or taken, find the missing part." }, ex("Ana has 21 shells and finds some more. Now Ana has 24: Ana found **3**.")],
  compare1: [STORIES1, COMPARE, ex("Ana has 25 apples and Kai has 21. Count on from twenty-one: twenty-two, twenty-three, twenty-four, twenty-five. Ana has **4** more; Kai has 4 fewer.")],
  compare2: [STORIES1, MOREFEWER, ex("Ana has 21 apples. Kai has 3 more than Ana: 21 + 3 = **24**. Lea has 3 fewer than Ana: 21 − 3 = 18.")],
  signs: [SIGNS, TRUEFALSE, ex("21 ___ 3 ___ 24: 21 + 3 = 24 is true, so the signs are **+ then =**.")],
};

// ==== Topic 6: Represent and Interpret Data (Common Core 1.MD.C.4: data in up to three kinds; how many in each kind, in
// all, how many more or fewer). Above Kindergarten's two-row picture graph (gk-5.3.2, gk-5.4.1): three kinds, tally marks
// in bundles of 5, a table of numbers, totals to 20, two-step questions and clues ("2 fewer than", "the rest"). ====
type Data = [Thing, number][];
const VOTE: Thing[] = ["lantern", "coin", "mooncake", "star", "heart"];
const pl = (t: Thing) => NOUN[t][1];
const an1 = (t: Thing) => (/^[aeiou]/.test(NOUN[t][0]) ? `an ${NOUN[t][0]}` : `a ${NOUN[t][0]}`);
/** Three kinds and their counts, all different (so "the most" has one answer), growing with the level: easy 2 to 6,
 * medium 3 to 8, hard 4 to 10; in all at most 20 (Grade 1 adds within 20). */
function data3(rnd: Rnd, i: number): Data {
  const [lo, hi] = [[2, 6], [3, 8], [4, 10]][Math.floor(i / 2)];
  for (;;) {
    const ks = shuffled(rnd, VOTE).slice(0, 3), ns = ks.map(() => int(rnd, lo, hi));
    if (new Set(ns).size === 3 && ns[0] + ns[1] + ns[2] <= 20) return ks.map((t, j) => [t, ns[j]] as [Thing, number]);
  }
}
const total = (d: Data) => d.reduce((a, [, n]) => a + n, 0);
const listOf = (d: Data) => `${of(d[0][1], NOUN[d[0][0]])}, ${of(d[1][1], NOUN[d[1][0]])} and ${of(d[2][1], NOUN[d[2][0]])}`;
const chose = (d: Data) => `${d[0][1]} chose ${pl(d[0][0])}, ${d[1][1]} chose ${pl(d[1][0])} and ${d[2][1]} chose ${pl(d[2][0])}`;
type How = "tally" | "graph" | "table";
const CHART: Record<How, string> = { tally: "tally chart", graph: "picture graph", table: "table" };
const chart = (d: Data, how: How, hide?: number): CountPic =>
  how === "graph" ? { kind: "graph", rows: d } : how === "table" ? { kind: "tally", rows: d, numbers: true } : hide === undefined ? { kind: "tally", rows: d } : { kind: "tally", rows: d, hide };
const lead = (how: How) => `The ${CHART[how]} shows which thing each child chose.`;
/** Three wrong numbers: the likely mistakes first (each with its correction), then numbers near the answer. Shown shuffled,
 * so the answer's place never gives it away. */
function wrong3(rnd: Rnd, n: number, mistakes: [number, string][], why: string): [string, string][] {
  const out: [string, string][] = [], seen = new Set([n]);
  const add = (o: number, w: string) => { if (o >= 0 && !seen.has(o) && out.length < 3) { seen.add(o); out.push([String(o), w]); } };
  for (const [o, w] of mistakes) add(o, w);
  for (const o of shuffled(rnd, four(rnd, n, 0, 40))) add(o, `Not ${o}. ${why}`);
  for (let k = 1; out.length < 3; k++) add(n + k, `Not ${n + k}. ${why}`);
  return out;
}
const S = { shuffle: true };

// -- reading a chart --
/** "How many children chose coins?" */
function howMany(rnd: Rnd, level: Level, d: Data, how: How, r: number): Question {
  const [t, n] = d[r], why = how === "tally" ? `In the row that starts with ${an1(t)}, count 5 for each bundle, then on by ones: ${n}.` : `In the row that starts with ${an1(t)}, count the pictures: ${n}.`;
  const others: [number, string][] = d.filter((_, j) => j !== r).map(([u, m]) => [m, `${m} chose ${pl(u)}. ${why}`]);
  const slip: [number, string] = how === "tally" && n >= 5 ? [n - 1, `The mark across a bundle counts too: each bundle is 5. ${why}`] : [n + 1, `Count each one once. ${why}`];
  return make(level, `${lead(how)} How many children chose ${pl(t)}?`, String(n), wrong3(rnd, n, [...others, slip], why), `${n}. ${why}`, { pic: chart(d, how), ...S });
}
/** "How many children are there in all?" */
function allQ(rnd: Rnd, level: Level, d: Data, how: How): Question {
  const s = total(d), why = `Add all three rows: ${d[0][1]} + ${d[1][1]} + ${d[2][1]} = ${s}.`;
  return make(level, `${lead(how)} How many children are there in all?`, String(s),
    wrong3(rnd, s, shuffled(rnd, d.map(([t, n]) => [s - n, `${s - n} leaves out the ${pl(t)}. ${why}`] as [number, string])), why), `${s}. ${why}`, { pic: chart(d, how), ...S });
}
/** "How many children chose lanterns or coins?" */
function orQ(rnd: Rnd, level: Level, d: Data, how: How): Question {
  const [x, y] = shuffled(rnd, [0, 1, 2]).slice(0, 2), [A, a] = d[x], [B, b] = d[y], n = a + b, why = `Add the two rows: ${a} + ${b} = ${n}.`;
  return make(level, `${lead(how)} How many children chose ${pl(A)} or ${pl(B)}?`, String(n),
    wrong3(rnd, n, [[a, `${a} is only the ${pl(A)}. ${why}`], [b, `${b} is only the ${pl(B)}. ${why}`], [total(d), `${total(d)} is all three rows. ${why}`]], why), `${n}. ${why}`, { pic: chart(d, how), ...S });
}
/** Two rows, the bigger first. */
const bigSmall = (rnd: Rnd, d: Data): [Thing, number, Thing, number] => { const [x, y] = shuffled(rnd, [0, 1, 2]).slice(0, 2), [p, q] = d[x][1] > d[y][1] ? [d[x], d[y]] : [d[y], d[x]]; return [p[0], p[1], q[0], q[1]]; };
/** "How many more children chose stars than hearts?" / "How many fewer children chose hearts than stars?" */
function moreFewerQ(rnd: Rnd, level: Level, d: Data, how: How, kind: "more" | "fewer"): Question {
  const [A, a, B, b] = bigSmall(rnd, d), n = a - b, why = `${a} chose ${pl(A)} and ${b} chose ${pl(B)}: ${a} − ${b} = ${n}.`;
  const q = kind === "more" ? `How many more children chose ${pl(A)} than ${pl(B)}?` : `How many fewer children chose ${pl(B)} than ${pl(A)}?`;
  return make(level, `${lead(how)} ${q}`, String(n), wrong3(rnd, n, shuffled(rnd, [[a, `${a} is all the ${pl(A)}. ${why}`], [b, `${b} is all the ${pl(B)}. ${why}`], [a + b, `${a + b} adds the rows; compare them instead. ${why}`]] as [number, string][]), why), `${n}. ${why}`, { pic: chart(d, how), ...S });
}
/** "How many children did not choose coins?" */
function notQ(rnd: Rnd, level: Level, d: Data, how: How): Question {
  const r = int(rnd, 0, 2), [A, a] = d[r], rest = d.filter((_, j) => j !== r), n = total(d) - a, why = `The children who did not choose ${pl(A)} chose the other two: ${rest[0][1]} + ${rest[1][1]} = ${n}.`;
  return make(level, `${lead(how)} How many children did not choose ${pl(A)}?`, String(n),
    wrong3(rnd, n, [[a, `${a} children did choose ${pl(A)}. ${why}`], [total(d), `${total(d)} is all the children. ${why}`], [rest[0][1], `${rest[0][1]} is only the ${pl(rest[0][0])}. ${why}`]], why), `${n}. ${why}`, { pic: chart(d, how), ...S });
}
/** "Which did the most (fewest) children choose?" */
function mostQ(_rnd: Rnd, level: Level, d: Data, how: How, kind: "most" | "fewest"): Question {
  const best = [...d].sort((x, y) => (kind === "most" ? y[1] - x[1] : x[1] - y[1]))[0], why = `${cap(chose(d))}: the ${kind} is ${best[1]}, the ${pl(best[0])}.`;
  return make(level, `${lead(how)} Which did the ${kind} children choose?`, cap(pl(best[0])),
    [...d.filter((x) => x !== best).map(([t, n]) => [cap(pl(t)), `${n} chose ${pl(t)}. ${why}`] as [string, string]), ["All the same", `The rows are not the same. ${why}`]], `${cap(pl(best[0]))}. ${why}`, { pic: chart(d, how) });
}
/** "How many more children would have to choose hearts to make as many as stars?" */
function equalQ(rnd: Rnd, level: Level, d: Data, how: How): Question {
  const [A, a, B, b] = bigSmall(rnd, d), n = a - b, why = `${pl(B)} need to grow from ${b} to ${a}: count on from ${b} to ${a}, that is ${n}.`;
  return make(level, `${lead(how)} How many more children would have to choose ${pl(B)} to make as many as ${pl(A)}?`, String(n),
    wrong3(rnd, n, [[a, `${a} is all the ${pl(A)}. ${cap(why)}`], [b, `${b} is the ${pl(B)} now. ${cap(why)}`], [a + b, `${a + b} adds the rows. ${cap(why)}`]], cap(why)), `${n}. ${cap(why)}`, { pic: chart(d, how), ...S });
}
/** "Then 3 more children choose hearts. Which do the most children choose now?" (two steps: add, then compare) */
function thenQ(rnd: Rnd, level: Level, d: Data, how: How): Question {
  const top = Math.max(...d.map(([, n]) => n));
  for (;;) {
    const r = int(rnd, 0, 2), [C, c] = d[r];
    if (c === top) continue;
    const k = rnd() < 0.5 ? top - c + int(rnd, 1, 2) : int(rnd, 1, top - c - 1);
    if (k < 1 || k > 6 || d.some(([, n], j) => j !== r && n === c + k)) continue;
    const now = d.map(([t, n], j) => [t, j === r ? n + k : n] as [Thing, number]), best = [...now].sort((x, y) => y[1] - x[1])[0];
    const why = `${pl(C)} grow to ${c} + ${k} = ${c + k}. Now ${chose(now)}: the most is ${pl(best[0])}.`;
    return make(level, `${lead(how)} Then ${k} more ${k === 1 ? "child chooses" : "children choose"} ${pl(C)}. Which do the most children choose now?`, cap(pl(best[0])),
      [...now.filter((x) => x !== best).map(([t, n]) => [cap(pl(t)), `${cap(pl(t))} have ${n} now. ${cap(why)}`] as [string, string]), ["All the same", `The rows are not the same. ${cap(why)}`]], `${cap(pl(best[0]))}. ${cap(why)}`, { pic: chart(d, how) });
  }
}
/** "How many more children chose lanterns and coins together than stars?" (two steps) */
function togetherMoreQ(rnd: Rnd, level: Level, d: Data, how: How): Question {
  const ok = [0, 1, 2].filter((r) => total(d) - d[r][1] > d[r][1]), r = ok[int(rnd, 0, ok.length - 1)], [C, c] = d[r], [[A, a], [B, b]] = d.filter((_, j) => j !== r), n = a + b - c;
  const why = `First add: ${a} + ${b} = ${a + b}. Then compare: ${a + b} − ${c} = ${n}.`;
  return make(level, `${lead(how)} How many more children chose ${pl(A)} and ${pl(B)} together than ${pl(C)}?`, String(n),
    wrong3(rnd, n, [[a + b, `${a + b} is the two rows together. ${why}`], [c, `${c} is the ${pl(C)}. ${why}`], [Math.abs(a - b), `That compares ${pl(A)} and ${pl(B)}. ${why}`]], why), `${n}. ${why}`, { pic: chart(d, how), ...S });
}
/** "16 children chose in all. The marks for coins are rubbed out. How many children chose coins?" (tally chart, one row hidden) */
function hiddenQ(rnd: Rnd, level: Level, d: Data): Question {
  const r = int(rnd, 0, 2), [H, h] = d[r], s = total(d), [x, y] = d.filter((_, j) => j !== r).map(([, n]) => n), why = `The rows you see make ${x} + ${y} = ${x + y}; from ${x + y} count on to ${s}: ${h}.`;
  return make(level, `${lead("tally")} ${s} children chose in all, but the marks for ${pl(H)} are rubbed out. How many children chose ${pl(H)}?`, String(h),
    wrong3(rnd, h, [[x + y, `${x + y} is the two rows you see. ${why}`], [s, `${s} is all the children. ${why}`], [s - x, `${s - x} takes away only one row; take away both. ${why}`]], why), `${h}. ${why}`, { pic: chart(d, "tally", r), ...S });
}
/** "Which sentence about the tally chart is true?" (one true sentence of four) */
function trueQ(rnd: Rnd, level: Level, d: Data, how: How): Question {
  const [A, a, B, b] = bigSmall(rnd, d), n = a - b, [X, Y] = shuffled(rnd, d.map(([t]) => t)), s = total(d), why = `${cap(chose(d))}.`;
  const kids = (k: number) => `${k} more ${k === 1 ? "child" : "children"}`, right = `${kids(n)} chose ${pl(A)} than ${pl(B)}.`;
  return make(level, `Which sentence about the ${CHART[how]} is true?`, right, shuffled(rnd, [
    [`${kids(n)} chose ${pl(B)} than ${pl(A)}.`, `Fewer chose ${pl(B)} than ${pl(A)}. ${why}`],
    [`${kids(n + 1)} chose ${pl(A)} than ${pl(B)}.`, `${a} − ${b} = ${n}, not ${n + 1}. ${why}`],
    [`The same number of children chose ${pl(X)} and ${pl(Y)}.`, `No two rows are the same. ${why}`],
    [`${s + 1} children chose in all.`, `${d[0][1]} + ${d[1][1]} + ${d[2][1]} = ${s}. ${why}`],
  ] as [string, string][]).slice(0, 3), `${right} ${a} − ${b} = ${n}.`, { pic: chart(d, how) });
}

// -- making and matching charts (picture answers) --
/** Data near the right data (one row off by 1 or 2, or two rows swapped): the charts of the wrong answers. */
function nearData(rnd: Rnd, d: Data, extra: Data[] = []): Data[] {
  const c: Data[] = [...extra];
  for (const r of [0, 1, 2]) for (const k of [1, -1, 2, -2]) c.push(d.map(([t, n], j) => [t, j === r ? n + k : n] as [Thing, number]));
  for (const [x, y] of [[0, 1], [1, 2], [0, 2]]) c.push(d.map(([t], j) => [t, j === x ? d[y][1] : j === y ? d[x][1] : d[j][1]] as [Thing, number]));
  return [...extra, ...shuffled(rnd, c.slice(extra.length))].filter((e) => e.every(([, n]) => n >= 1 && n <= 12));
}
/** Four charts, one showing the data; each wrong one says where it is off. */
function chartPick(rnd: Rnd, level: Level, question: string, d: Data, how: How, check: string, extra: Partial<Question>, near: Data[] = []): Question {
  const opts: Opt[] = [{ label: listOf(d), pic: chart(d, how), ok: true, why: `Every row matches. ${check}` }];
  for (const e of nearData(rnd, d, near)) {
    if (opts.length === 4) break;
    const r = e.findIndex(([, n], j) => n !== d[j][1]);
    if (r < 0 || opts.some((o) => o.label === listOf(e))) continue;
    opts.push({ label: listOf(e), pic: chart(e, how), ok: false, why: `This ${CHART[how]} shows ${of(e[r][1], NOUN[e[r][0]])}, but there should be ${of(d[r][1], NOUN[d[r][0]])}. ${check}` });
  }
  return pickOne(rnd, level, question, opts, extra);
}
const cardOf = (rnd: Rnd, d: Data): CountPic => card([shuffled(rnd, d.flatMap(([t, n]) => many(n, t)))], seedOf(rnd));
/** "Which tally marks show 8?" */
function tallyOfN(rnd: Rnd, level: Level, n: number): Question {
  const t = pick(rnd, VOTE), b = Math.floor(n / 5), r = n % 5;
  const why = b === 0 ? `${n} marks, no bundle.` : `${b === 1 ? "One bundle is" : `${b} bundles are`} ${5 * b}${r ? `, and ${r} more ${r === 1 ? "mark makes" : "marks make"} ${n}` : ""}.`;
  const opts: Opt[] = [{ label: String(n), pic: { kind: "tally", rows: [[t, n]] }, ok: true, why }];
  for (const k of shuffled(rnd, [n - 1, n + 1, n + 5, n - 5, n + 2, n - 2])) {
    if (opts.length === 4) break;
    if (k >= 1 && k <= 15) opts.push({ label: String(k), pic: { kind: "tally", rows: [[t, k]] }, ok: false, why: `These marks show ${k}. For ${n}: ${why[0].toLowerCase()}${why.slice(1)}` });
  }
  return pickOne(rnd, level, `Which tally marks show ${n}?`, opts, S);
}
const tallyFromCard = (rnd: Rnd, level: Level, d: Data) => chartPick(rnd, level, "Which tally chart shows the things on the card?", d, "tally", "Count each kind on the card.", { pic: cardOf(rnd, d) });
/** "Make a picture graph of the things on the card. How many pictures go in the coin row?" (a card above four graph answers
 * would leave the graphs too small to count on a phone: the card asks for one row instead) */
function rowFromCard(rnd: Rnd, level: Level, d: Data): Question {
  const r = int(rnd, 0, 2), [t, n] = d[r], why = `Count the ${pl(t)} on the card: ${n}. The ${NOUN[t][0]} row gets one picture for each.`;
  return make(level, `Make a picture graph of the things on the card. How many pictures go in the ${NOUN[t][0]} row?`, String(n),
    wrong3(rnd, n, [...d.filter((_, j) => j !== r).map(([u, m]) => [m, `${m} is the ${pl(u)}. ${why}`] as [number, string]), [total(d), `${total(d)} is every thing on the card. ${why}`]], why), `${n}. ${why}`, { pic: cardOf(rnd, d), ...S });
}
const fromWords = (rnd: Rnd, level: Level, d: Data, how: How) =>
  chartPick(rnd, level, `${pick(rnd, NAMES)} asked the class which thing each child likes best: ${chose(d)}. Which ${CHART[how]} is correct?`, d, how, "Read the numbers in the question again.", {});
/** "Which picture graph shows the same data as the tally chart?" (and the other ways round) */
const sameData = (rnd: Rnd, level: Level, d: Data, from: How, to: How) =>
  chartPick(rnd, level, to === "table" ? `Which table shows the same numbers as the ${CHART[from]}?` : `Which ${CHART[to]} shows the same data as the ${CHART[from]}?`, d, to, `Compare each row with the ${CHART[from]}.`, { pic: chart(d, from) });
/** Clues: "7 children chose lanterns. 2 fewer chose coins than lanterns. …" (the wrong answers include the clue read the wrong way round) */
function fromClues(rnd: Rnd, level: Level, d: Data, steps: 1 | 2): Question {
  const [[A, a], [B, b], [C, c]] = d, rel = (x: number, y: number, X: Thing, Y: Thing) => `${Math.abs(x - y)} ${x > y ? "more" : "fewer"} chose ${pl(X)} than ${pl(Y)}.`;
  const flip = (x: number, base: number) => base - (x - base);
  const q = steps === 1 ? `${a} children chose ${pl(A)} and ${c} chose ${pl(C)}. ${rel(b, a, B, A)} Which picture graph is correct?`
    : `${a} children chose ${pl(A)}. ${rel(b, a, B, A)} ${rel(c, b, C, B)} Which picture graph is correct?`;
  const near: Data[] = [[[A, a], [B, flip(b, a)], [C, c]], steps === 2 ? [[A, a], [B, b], [C, flip(c, b)]] : [[A, a], [B, b + 1], [C, c]]];
  const step = (x: number, base: number, X: Thing) => `${cap(pl(X))}: ${base} ${x > base ? "+" : "−"} ${Math.abs(x - base)} = ${x}.`;
  return chartPick(rnd, level, q, d, "graph", steps === 1 ? step(b, a, B) : `${step(b, a, B)} ${step(c, b, C)}`, {}, near);
}
/** "18 children chose in all: 7 chose lanterns and 5 chose coins; the rest chose stars. Which picture graph is correct?" */
function fromRest(rnd: Rnd, level: Level, d: Data): Question {
  const [[A, a], [B, b], [C, c]] = d, s = total(d);
  const near: Data[] = [[[A, a], [B, b], [C, c + 1]]];
  if (a + b !== c && a + b <= 12) near.unshift([[A, a], [B, b], [C, a + b]]); // the rest read as the two rows added
  return chartPick(rnd, level, `${s} children chose in all: ${a} chose ${pl(A)} and ${b} chose ${pl(B)}; the rest chose ${pl(C)}. Which picture graph is correct?`, d, "graph",
    `${cap(pl(C))}: ${s} − ${a} − ${b} = ${c}.`, {}, near);
}

const T6 = {
  whichTally: (rnd: Rnd): Question[] => six((i, level) => [() => tallyOfN(rnd, level, int(rnd, 3, 9)), () => tallyFromCard(rnd, level, data3(rnd, i)), () => tallyOfN(rnd, level, int(rnd, 10, 15)),
    () => fromWords(rnd, level, data3(rnd, i), "tally"), () => tallyFromCard(rnd, level, data3(rnd, i)), () => fromWords(rnd, level, data3(rnd, i), "tally")][i]()),
  tallyRead: (rnd: Rnd): Question[] => six((i, level) => { const d = data3(rnd, i);
    return [() => howMany(rnd, level, d, "tally", int(rnd, 0, 2)), () => howMany(rnd, level, d, "tally", int(rnd, 0, 2)), () => orQ(rnd, level, d, "tally"), () => allQ(rnd, level, d, "tally"),
      () => moreFewerQ(rnd, level, d, "tally", "more"), () => moreFewerQ(rnd, level, d, "tally", "fewer")][i](); }),
  makeGraph: (rnd: Rnd): Question[] => six((i, level) => { const d = data3(rnd, i); return i % 2 ? fromWords(rnd, level, d, "graph") : rowFromCard(rnd, level, d); }),
  ways: (rnd: Rnd): Question[] => six((i, level) => { const d = data3(rnd, i);
    // picture graphs as the question, never as the answers under a chart (they would be too small to count on a phone)
    return [() => sameData(rnd, level, d, "tally", "table"), () => sameData(rnd, level, d, "graph", "tally"), () => sameData(rnd, level, d, "graph", "table"), () => sameData(rnd, level, d, "tally", "table"),
      () => sameData(rnd, level, d, "graph", "tally"), () => sameData(rnd, level, d, "graph", "table")][i](); }),
  whichGraph: (rnd: Rnd): Question[] => six((i, level) => { const d = data3(rnd, i);
    return [() => fromWords(rnd, level, d, "graph"), () => fromClues(rnd, level, d, 1), () => fromClues(rnd, level, d, 1), () => fromRest(rnd, level, d), () => fromClues(rnd, level, d, 2), () => fromRest(rnd, level, d)][i](); }),
  graphRead: (rnd: Rnd): Question[] => six((i, level) => { const d = data3(rnd, i);
    return [() => howMany(rnd, level, d, "graph", int(rnd, 0, 2)), () => mostQ(rnd, level, d, "graph", "most"), () => allQ(rnd, level, d, "graph"), () => moreFewerQ(rnd, level, d, "graph", "more"),
      () => moreFewerQ(rnd, level, d, "graph", "fewer"), () => notQ(rnd, level, d, "graph")][i](); }),
  graphRead2: (rnd: Rnd): Question[] => six((i, level) => { const d = data3(rnd, i);
    return [() => orQ(rnd, level, d, "graph"), () => mostQ(rnd, level, d, "graph", "fewest"), () => trueQ(rnd, level, d, "graph"), () => equalQ(rnd, level, d, "graph"),
      () => thenQ(rnd, level, d, "graph"), () => togetherMoreQ(rnd, level, d, "graph")][i](); }),
  tallySolve: (rnd: Rnd): Question[] => six((i, level) => { const d = data3(rnd, i);
    return [() => allQ(rnd, level, d, "tally"), () => hiddenQ(rnd, level, d), () => notQ(rnd, level, d, "tally"), () => trueQ(rnd, level, d, "tally"),
      () => togetherMoreQ(rnd, level, d, "tally"), () => hiddenQ(rnd, level, d)][i](); }),
};

const TALLY: IntroPart = { heading: "Tally marks", text: "A tally chart has one row for each kind, with its picture at the start. Each mark is one. Four marks stand up and the fifth goes across them: that bundle is 5. Count 5 for each bundle, then on by ones." };
const PGRAPH: IntroPart = { heading: "Picture graphs", text: "A picture graph has one row for each kind: the picture at the start tells the kind, and each picture in the row is one. The rows line up, so the longest row is the most and the shortest is the fewest." };
const ASK: IntroPart = { heading: "Questions about data", text: "How many chose one kind: read its row. In all: add the three rows. How many more or fewer: take the smaller row from the bigger one. Did not choose a kind, or chose one of two kinds: add those rows." };
const MAKE: IntroPart = { heading: "Making a chart", text: "Sort the things by kind and count each kind. Then make one mark or one picture for each, in that kind's row. Check every row: it must show the number you counted." };
const WAYS: IntroPart = { heading: "Different ways", text: "The same data can be shown with tally marks, with pictures in a graph, or with numbers in a table. Two of them match when every kind has the same number in both." };
const CLUES: IntroPart = { heading: "Clues", text: "\"3 more than\" means add 3; \"3 fewer than\" means take 3 away. \"The rest\" means the total take away the rows you know. Work out each row, then find the graph with those numbers." };
const TWO: IntroPart = { heading: "Two steps", text: "Some questions need two steps. First add two rows, or add the new ones to a row; then compare. If a row is missing, take the rows you see away from the total." };
const exTally = ex("Shells: two bundles and 3 marks. Count 5, 10, then 11, 12, **13** shells.");
const exData = ex("13 children chose apples, 11 chose pears and 6 chose plums. In all 13 + 11 + 6 = **30**; 13 − 11 = 2 more chose apples than pears.");
const I6 = {
  whichTally: [TALLY, MAKE, exTally],
  tallyRead: [TALLY, ASK, exData],
  makeGraph: [PGRAPH, MAKE, ex("Shells, birds and apples on a card: count 13 shells, 11 birds and 6 apples. The shell row gets **13** pictures, the bird row 11 and the apple row 6.")],
  ways: [WAYS, TALLY, PGRAPH, ex("A tally chart with two bundles and 3 marks for shells, a graph with 13 shell pictures and a table with **13** for shells all match.")],
  whichGraph: [PGRAPH, CLUES, ex("11 chose pears, and 2 fewer chose plums than pears: 11 − 2 = **9** plums. 30 in all with 13 apples and 11 pears: the rest is 6.")],
  graphRead: [PGRAPH, ASK, exData],
  graphRead2: [PGRAPH, ASK, TWO, ex("13 apples, 11 pears, 6 plums. Apples and plums together: 13 + 6 = 19, which is **8** more than the pears.")],
  tallySolve: [TALLY, ASK, TWO, ex("30 children in all: apples 13 and pears 11 make 24, so **6** chose plums.")],
};

// ==== Topic 7: Extend the Counting Sequence (owner, 3 Dec 2026). Kindergarten Topics 11 and 15 count to 120 by ones and
// by tens from a ten; Grade 1 goes further: by tens from any number, by fives and twos, across 100 and 110, a part of the
// chart with rubbed-out numbers, open number lines, rows that are not full, 3-digit numbers written from words ====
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
const notTen = (rnd: Rnd, lo: number, hi: number) => { for (;;) { const x = int(rnd, lo, hi); if (x % 10) return x; } };
const seqOf = (s: number, step: number, len: number) => Array.from({ length: len }, (_, i) => s + step * i);
const said7 = (l: number[]) => l.map(W).join(", ");
const tens7 = (k: number) => `${k} ${k === 1 ? "ten" : "tens"}`;
const ones7 = (k: number) => `${k} ${k === 1 ? "one" : "ones"}`;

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
const byTens7 = (k: number) => seqOf(10, 10, k).map(W).join(", ");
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
/** "How do you write sixty-seven?" (to 120). */
function writeNum(rnd: Rnd, level: Level, n: number): Question {
  const T = Math.floor(n / 10), O = n % 10, h = n > 100;
  const cand: [number, string][] = h ? [[Number(`100${n - 100}`), `${cap(W(n))} is not 100 and ${n - 100} written side by side: it is written ${n}.`], [Number(`10${n - 100}`), `That is too many digits: ${W(n)} has 3 digits, ${n}.`],
    [n - 100 < 10 ? 100 + 10 * (n - 100) : n + 1, `That is ${W(n - 100 < 10 ? 100 + 10 * (n - 100) : n + 1)}, not ${W(n)}.`], [n + 10 <= 120 ? n + 10 : n - 10, `That is ${W(n + 10 <= 120 ? n + 10 : n - 10)}, not ${W(n)}.`]]
    : [[100 * T + O, `${cap(W(n))} is not ${10 * T} and ${O} written side by side: ${10 * T} and ${O} make ${n}.`], ...(O && O !== T ? [[10 * O + T, `That is ${W(10 * O + T)}: the tens are written first.`]] as [number, string][] : []),
      [n + 10, `That is ${W(n + 10)}, not ${W(n)}.`], [n - 10, `That is ${W(n - 10)}, not ${W(n)}.`]];
  return numQ(level, `How do you write ${W(n)}?`, n, shuffled(rnd, cand), `${n}. ${cap(W(n))} is ${h ? `one hundred and ${n - 100} more` : `${tens7(T)} and ${ones7(O)}`}: ${n}.`, {}, 99999);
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

// ==== Topic 8: Understand Place Value (owner, 3 Dec 2026). Kindergarten Topics 10, 11 and 15 build teen numbers as 10
// and some more, count rods and cubes and name tens; Grade 1 breaks numbers apart with the unknown anywhere, names
// numbers in words (and their common misspellings), finds the value of a digit, rounds to the nearest ten, and
// regroups a ten as 10 ones (2 tens and 14 ones is 34) ====
const tensOnes8 = (t: number, o: number) => `${tens7(t)} and ${ones7(o)}`;
const rods8 = (t: number, o: number) => `${t} ${t === 1 ? "rod" : "rods"} and ${o} ${o === 1 ? "cube" : "cubes"}`;
const bl8 = (t: number, o: number, slots?: number): CountPic => (slots ? { kind: "blocks", tens: t, ones: o, slots } : { kind: "blocks", tens: t, ones: o });
/** "Which is NOT a way to make 16?": the one false way is the right answer; the others are true ways (each with why). */
function notWay(rnd: Rnd, level: Level, question: string, answer: string, why: string, trues: string[][]): Question {
  return textQ(level, question, answer, shuffled(rnd, trues.map(([o, t]) => [o, t.length < 30 ? `${t} That is true.` : t])), `${answer}. ${why}`);
}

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

// ==== Topic 9: Compare Two-Digit Numbers (owner, 3 Dec 2026). Kindergarten compares numbers to 10; Grade 1 Topic 1
// compares two-digit numbers in stories ("Which sentence is true?", "Who has the most?") and Topic 7 finds one or ten more
// and less past 100. Topic 9 goes on with Common Core 1.NBT.B.3 and 1.NBT.C.5: the tens first, then the ones; the words
// greater than, less than, equal to; the symbols >, < and = (also with blocks); one and ten more or less with the unknown
// anywhere; the hundred chart (moves, columns, patterns); "could have" and "between" stories; order; clues ====
const rel9 = (x: number, y: number) => (x > y ? "greater than" : x < y ? "less than" : "equal to");
const sym9 = (x: number, y: number) => (x > y ? ">" : x < y ? "<" : "=");
const swap9 = (n: number) => 10 * (n % 10) + Math.floor(n / 10);
/** Why a comparison is not true (or is): the tens first, then the ones. */
const cmpWhy9 = (x: number, y: number) => cap(whyGreater(x, y));
/** One of a fixed list (a list written `as const`). */
const pk = <T,>(rnd: Rnd, l: readonly T[]): T => pick(rnd, [...l]);

// ---- 9-1: one or ten more or less ----
/** "36 + 10 = ___" / "62 − 10 = ___" (the tens digit changes; the ones stay the same). */
function tenSentence9(rnd: Rnd, level: Level, n: number, up: boolean): Question {
  const m = up ? n + 10 : n - 10, d = up ? "more" : "less";
  return numQ(level, up ? `${n} + 10 = ___` : `${n} ${MINUS} 10 = ___`, m, shuffled(rnd, [
    [up ? n + 1 : n - 1, `That is 1 ${d}. 10 ${d}: the tens digit goes ${up ? "up" : "down"} by one and the ones stay ${n % 10}.`] as [number, string],
    [up ? n - 10 : n + 10, `That is 10 ${up ? "less" : "more"}. ${up ? "Adding 10 makes a number greater" : "Taking away 10 makes a number less"}.`],
    [up ? n + 20 : n - 20, `That is 20 ${d}: the tens digit changes by one only.`],
    [up ? m + 1 : m - 1, `The ones stay the same: ${n} has ${ones7(n % 10)}, and so has ${m}.`]]),
  `${m}. ${n} is ${tensOnes8(Math.floor(n / 10), n % 10)}; 10 ${d} is ${tensOnes8(Math.floor(m / 10), m % 10)}: ${m}.`);
}
/** "10 more than ___ is 63." / "1 less than ___ is 40." (the start unknown). */
function startUnknown9(rnd: Rnd, level: Level, n: number, step: 1 | 10, dir: "more" | "less"): Question {
  const sg = dir === "more" ? 1 : -1, s = n - sg * step, back = dir === "more" ? "less" : "more", val = (x: number) => x + sg * step;
  const no = (x: number, hint: string) => [x, `${step} ${dir} than ${x} is ${val(x)}, not ${n}. ${hint}`] as [number, string];
  return numQ(level, `${step} ${dir} than ___ is ${n}.`, s, shuffled(rnd, [no(n + sg * step, `Go back: find ${step} ${back} than ${n}.`), no(n - sg * (step === 1 ? 10 : 1), `Go back ${step}, not ${step === 1 ? 10 : 1}.`),
    no(n, "The blank is the number you start from."), no(s - sg * step, `Go back only ${step} from ${n}.`)]),
  `${s}. ${step} ${dir} than ${s} is ${n}${step === 10 ? `: the tens go ${dir === "more" ? "up" : "down"} by one and the ones stay the same` : ""}.`);
}
/** "What are 1 more and 10 more than 57?" (answers like "58 and 67"). */
function pair9(rnd: Rnd, level: Level, n: number, dir: "more" | "less"): Question {
  const sg = dir === "more" ? 1 : -1, a = n + sg, b = n + 10 * sg, lab = (x: number, y: number) => `${x} and ${y}`, other = dir === "more" ? "less" : "more";
  return textQ(level, `What are 1 ${dir} and 10 ${dir} than ${n}?`, lab(a, b), shuffled(rnd, [
    [lab(b, a), `That swaps them: 1 ${dir} changes the ones, 10 ${dir} changes the tens.`],
    [lab(n - sg, n - 10 * sg), `Those are 1 ${other} and 10 ${other} than ${n}.`],
    [lab(a, b + sg), `${b + sg} is 11 ${dir} than ${n}: 10 ${dir} keeps the ones the same.`],
    [lab(n + 2 * sg, n + 20 * sg), `Those are 2 ${dir} and 20 ${dir} than ${n}.`]]),
  `${lab(a, b)}. 1 ${dir} than ${n} is ${a}; 10 ${dir} than ${n} is ${b}: the tens go ${dir === "more" ? "up" : "down"} by one.`);
}
/** "Mei has 52 coins. Tao has 10 fewer coins than Mei. How many coins does Tao have?" */
function tenStory9(rnd: Rnd, level: Level, n: number, dir: "more" | "fewer"): Question {
  const [N, M] = shuffled(rnd, NAMES), x = noun(rnd), up = dir === "more", m = up ? n + 10 : n - 10;
  return numQ(level, `${N} has ${n} ${x[1]}. ${M} has 10 ${dir} ${x[1]} than ${N}. How many ${x[1]} does ${M} have?`, m, shuffled(rnd, [
    [up ? n - 10 : n + 10, `That is 10 ${up ? "fewer" : "more"}. ${M} has 10 ${dir} than ${N}.`] as [number, string], [up ? n + 1 : n - 1, `That is 1 ${dir}, not 10 ${dir}.`],
    [n, `${n} is how many ${N} has. ${M} has 10 ${dir}.`], [up ? n + 20 : n - 20, `That is 20 ${dir}: 10 ${dir} changes the tens digit by one.`]]),
  `${m}. 10 ${dir} than ${n}: the tens go ${up ? "up" : "down"} by one and the ones stay ${n % 10}.`);
}
/** "Start at 60. Find 10 less, then 1 less. Which number do you get?" */
function chain9(rnd: Rnd, level: Level, s: number, d1: "more" | "less", d2: "more" | "less"): Question {
  const s1 = d1 === "more" ? 10 : -10, s2 = d2 === "more" ? 1 : -1, a = s + s1, n = a + s2;
  return numQ(level, `Start at ${s}. Find 10 ${d1}, then 1 ${d2}. Which number do you get?`, n, shuffled(rnd, [[a, `${a} is only 10 ${d1}. Then find 1 ${d2}.`] as [number, string],
    [s + s2, `That is only 1 ${d2}. First find 10 ${d1}.`], [a - s2, `After 10 ${d1}, find 1 ${d2}, not 1 ${d2 === "more" ? "less" : "more"}.`], [s - s1 + s2, `First find 10 ${d1}, not 10 ${d1 === "more" ? "less" : "more"}.`]]),
  `${n}. 10 ${d1} than ${s} is ${a}; 1 ${d2} than ${a} is ${n}.`);
}

// ---- 9-2: the hundred chart ----
const hund9 = (mark: number[], hide: number[] = []): CountPic => ({ kind: "chart", hide, mark, to: 100 });
/** Row (0 to 9) and column (0 to 9) of a number on the hundred chart. */
const rc9 = (n: number) => [Math.floor((n - 1) / 10), (n - 1) % 10];
const rows9 = (k: number) => `${Math.abs(k)} ${Math.abs(k) === 1 ? "row" : "rows"} ${k > 0 ? "down" : "up"}`;
const boxes9 = (k: number) => `${Math.abs(k)} ${Math.abs(k) === 1 ? "box" : "boxes"} to the ${k > 0 ? "right" : "left"}`;
/** "Start at the shaded number. Move 2 rows down and 1 box to the right. Where do you land?" */
function move9(rnd: Rnd, level: Level, s: number, dr: number, dc: number): Question {
  const a = s + 10 * dr, n = a + dc;
  const how = `${rows9(dr)} is ${10 * Math.abs(dr)} ${dr > 0 ? "more" : "less"}: ${a}; ${boxes9(dc)} ${dc > 0 ? "adds" : "takes away"} ${Math.abs(dc)}: ${n}`;
  return numQ(level, `Start at the shaded number. Move ${rows9(dr)} and ${boxes9(dc)}. Where do you land?`, n, [...shuffled(rnd, [
    [s + dr + 10 * dc, "That swaps the rows and the boxes. Each row down is 10 more; each box to the right is 1 more."] as [number, string],
    [a, `You left out the ${Math.abs(dc) === 1 ? "box" : "boxes"}. ${cap(how)}.`], [s + dc, `You left out the rows. ${cap(how)}.`], [a - dc, `That goes to the ${dc > 0 ? "left" : "right"}, not to the ${dc > 0 ? "right" : "left"}.`]]),
  [n + 10, `That is one row too far. ${cap(how)}.`], [n - 10, `That is one row too few. ${cap(how)}.`]], `${n}. ${cap(how)}.`, { pic: hund9([s]) }, 100);
}
/** "On the hundred chart, which number is in the same column as 27?" */
function column9(rnd: Rnd, level: Level, n: number, ans: number): Question {
  const d = n % 10, end = `the numbers of a column all end in ${d}`;
  return numQ(level, `On the hundred chart, which number is in the same column as ${n}?`, ans, [...(d && d !== Math.floor(n / 10) ? [[swap9(n), `${swap9(n)} has the digits of ${n} the other way round. ${cap(end)}.`]] as [number, string][] : []),
    ...shuffled(rnd, [[n + 1, `${n + 1} is in the next column: one box to the right is 1 more.`] as [number, string], [n - 1, `${n - 1} is in the column on the left: 1 less.`],
      [n + 11, `${n + 11} is one row down and one box to the right. ${cap(end)}.`], [n + 9, `${n + 9} is one row down and one box to the left. ${cap(end)}.`]])],
  `${ans}. Down a column each number is 10 more than the one above it, so ${end}.`, { shuffle: true }, 100);
}
/** "Three boxes in one column are empty. Which numbers go in them?" */
function colEmpty9(rnd: Rnd, level: Level, a: number): Question {
  const l = [a, a + 10, a + 20], show = (x: number[]) => x.join(", ");
  return textQ(level, "Three boxes in one column are empty. Which numbers go in them?", show(l), shuffled(rnd, [
    [show([a, a + 1, a + 2]), "Those count by ones. Down a column, each box is 10 more than the box above it."],
    [show(l.map((x) => x + 10)), `Those are one row too low. The first empty box is right below ${a - 10}.`],
    [show(l.map((x) => x + 1)), `Those are in the next column. The first empty box is right below ${a - 10}.`],
    [show(l.map((x) => x - 1)), `Those are in the column on the left. The first empty box is right below ${a - 10}.`]]),
  `${show(l)}. The box above the first empty box holds ${a - 10}; each box down is 10 more.`, { pic: hund9([], l) });
}
/** "The shaded numbers make a pattern. Which number comes next in the pattern?" (along a slant: 11 or 9 more each time). */
function slant9(rnd: Rnd, level: Level, s: number, step: 9 | 11): Question {
  const l = [s, s + step, s + 2 * step], last = l[2], n = last + step, side = step === 11 ? "right" : "left";
  return numQ(level, "The shaded numbers make a pattern. Which number comes next in the pattern?", n, shuffled(rnd, [
    [last + 10, `${last + 10} is straight down. The pattern also moves one box to the ${side} each time.`] as [number, string],
    [last + (step === 11 ? 1 : -1), `${last + (step === 11 ? 1 : -1)} is one box to the ${side} only. The pattern also goes one row down each time.`],
    [last + (step === 11 ? 9 : 11), `That goes down and to the ${side === "right" ? "left" : "right"}. The pattern goes down and to the ${side}.`],
    [n + 10, `That skips a row. Each shaded number is only one row below the one before it.`]]),
  `${n}. Each shaded number is one row down (10 more) and one box to the ${side} (1 ${step === 11 ? "more" : "less"}): ${step} more each time.`, { pic: hund9(l) }, 100);
}
/** A start on the hundred chart and a move that stays on it. */
function moveOn9(rnd: Rnd, rows: number[], cols: number[]): [number, number, number] {
  for (;;) {
    const s = int(rnd, 1, 99), [r, c] = rc9(s), dr = pick(rnd, rows), dc = pick(rnd, cols);
    if (r + dr >= 0 && r + dr <= 9 && c + dc >= 0 && c + dc <= 9) return [s, dr, dc];
  }
}

// ---- 9-3: compare with place value and with words ----
/** "Which number is the greatest? 46, 64, 49, 94" (four numbers: different tens, two with the same tens, digits swapped). */
function extreme9(rnd: Rnd, level: Level, how: 0 | 1 | 2, kind: "greatest" | "least"): Question {
  for (;;) {
    let ns: number[];
    if (how === 0) ns = shuffled(rnd, [1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 4).map((t) => 10 * t + int(rnd, 0, 9));
    else if (how === 1) { const ts = shuffled(rnd, [2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 3), [o1, o2] = shuffled(rnd, [0, 1, 2, 3, 4, 5, 6, 7, 8, 9]); ns = [10 * ts[0] + o1, 10 * ts[0] + o2, 10 * ts[1] + int(rnd, 0, 9), 10 * ts[2] + int(rnd, 0, 9)]; }
    else { const [x, y, z] = shuffled(rnd, [1, 2, 3, 4, 5, 6, 7, 8, 9]); ns = [10 * x + y, 10 * y + x, 10 * x + z, 10 * z + x]; }
    const best = kind === "greatest" ? Math.max(...ns) : Math.min(...ns), bt = Math.floor(best / 10), same = ns.filter((x) => Math.floor(x / 10) === bt).length;
    if (new Set(ns).size !== 4 || (how === 1 && same !== 2)) continue;
    ns = shuffled(rnd, ns);
    return make(level, `Which number is the ${kind}? ${ns.join(", ")}`, String(best), ns.filter((x) => x !== best).map((x) => [String(x), `${cmpWhy9(x, best)}.`]),
      `${best}. Compare the tens first, then the ones: ${best} is the ${kind} of the four.`, { shuffle: true });
  }
}
/** The numbers between a and b: one right, the others outside (a or b themselves, below a, above b, digits swapped). */
function inside9(rnd: Rnd, level: Level, question: string, a: number, b: number, extra: Partial<Question> = {}): Question {
  const n = int(rnd, a + 1, b - 1), no = (x: number): [number, string] => [x, x === a || x === b ? `${x} is not ${x === a ? "greater" : "less"} than ${x}: it is the same number.`
    : x < a ? `${x} is less than ${a}. ${cmpWhy9(a, x)}.` : `${x} is greater than ${b}. ${cmpWhy9(x, b)}.`];
  const cands = [...(swap9(n) >= 10 && (swap9(n) <= a || swap9(n) >= b) ? [swap9(n)] : []), ...shuffled(rnd, [a, b, a - int(rnd, 1, 3), b + int(rnd, 1, 3)]), a - 10, b + 10, a - 1, b + 1].filter((x) => x >= 10 && x <= 99);
  return numQ(level, question, n, cands.map(no), `${n}. ${n} is greater than ${a} and less than ${b}.`, { shuffle: true, ...extra }, 99);
}
/** "Which digit makes this true? 6___ is greater than 64." (the blank in the ones or in the tens; with symbols too). */
function digit9(rnd: Rnd, level: Level, n: number, place: "ones" | "tens", rel: "greater" | "less", sym = false): Question {
  const t = Math.floor(n / 10), o = n % 10, val = (d: number) => (place === "ones" ? 10 * t + d : 10 * d + o), eq = place === "ones" ? o : t;
  const digits = place === "ones" ? [0, 1, 2, 3, 4, 5, 6, 7, 8, 9] : [1, 2, 3, 4, 5, 6, 7, 8, 9], ok = (d: number) => (rel === "greater" ? val(d) > n : val(d) < n);
  const right = pick(rnd, digits.filter(ok)), wrong = [eq, ...shuffled(rnd, digits.filter((d) => !ok(d) && d !== eq))].slice(0, 3);
  const lhs = place === "ones" ? `${t}___` : `___${o}`, says = sym ? `${lhs} ${rel === "greater" ? ">" : "<"} ${n}` : `${lhs} is ${rel} than ${n}.`;
  return make(level, `Which digit makes this true? ${says}`, String(right), wrong.map((d) => [String(d), d === eq ? `${val(d)} is equal to ${n}, not ${rel} than it.` : `${val(d)} is ${rel === "greater" ? "less" : "greater"} than ${n}. ${cmpWhy9(val(d), n)}.`]),
    `${right}. ${val(right)} is ${rel} than ${n}. ${cmpWhy9(val(right), n)}.`, { shuffle: true });
}
/** "Which number makes the sentence true? 47 is less than ___." (or with a symbol: "47 < ___"). */
function blank9(rnd: Rnd, level: Level, n: number, rel: "greater" | "less", close: boolean, sym = false): Question {
  // "n is less than ___": the blank is greater than n; "n is greater than ___": the blank is less than n
  const up = rel === "less", k = close ? int(rnd, 1, 5) : int(rnd, 8, Math.min(25, up ? 99 - n : n - 10)), r = up ? n + k : n - k;
  const no = (x: number): [number, string] => [x, x === n ? `${n} is equal to ${n}, not ${rel} than it.` : `${n} is not ${rel} than ${x}. ${cmpWhy9(n, x)}.`];
  const bad = [...(swap9(n) !== n && (up ? swap9(n) < n : swap9(n) > n) && swap9(n) >= 10 ? [swap9(n)] : []), n, ...(close ? [up ? n - 1 : n + 1, up ? n - int(rnd, 2, 4) : n + int(rnd, 2, 4)] : [up ? n - 10 : n + 10, up ? n - int(rnd, 11, 20) : n + int(rnd, 11, 20)]), up ? n - 2 : n + 2, up ? n - 3 : n + 3];
  return numQ(level, sym ? `Which number makes it true? ${n} ${up ? "<" : ">"} ___` : `Which number makes the sentence true? ${n} is ${rel} than ___.`, r, bad.filter((x) => x >= 10 && x <= 99).map(no),
    `${r}. ${n} is ${rel} than ${r}. ${cmpWhy9(n, r)}.`, { shuffle: true }, 99);
}
/** "Which makes the sentence true? 36 is equal to ___." (tens and ones) */
function equal9(rnd: Rnd, level: Level, n: number): Question {
  const t = Math.floor(n / 10), o = n % 10;
  return textQ(level, `Which makes the sentence true? ${n} is equal to ___.`, tensOnes8(t, o), shuffled(rnd, [
    ...(o !== t ? [[tensOnes8(o, t), `${tensOnes8(o, t)} is ${10 * o + t}: the tens and the ones are swapped.`]] : []), [tensOnes8(t, o + 1), `${tensOnes8(t, o + 1)} is ${n + 1}, not ${n}.`],
    [tensOnes8(t + 1, o), `${tensOnes8(t + 1, o)} is ${n + 10}, not ${n}.`], [`${n} tens`, `${n} tens is far more than ${n}: ${n} is ${tensOnes8(t, o)}.`]] as string[][]),
  `${tensOnes8(t, o)}. ${tensOnes8(t, o)} is ${n}, the same number: equal.`);
}
/** "Which words make the sentence true? 58 ___ 85." */
function words9(rnd: Rnd, level: Level, a: number, b: number): Question {
  const right = `is ${rel9(a, b)}`, fourth = a - b === 10 ? "is 10 less than" : "is 10 more than";
  const why = (p: string) => p === fourth ? `${fourth === "is 10 more than" ? `10 more than ${b} is ${b + 10}` : `10 less than ${b} is ${b - 10}`}, not ${a}.` : `${a} is not ${p.slice(3)} ${b}. ${cmpWhy9(a, b)}.`;
  return textQ(level, `Which words make the sentence true? ${a} ___ ${b}.`, right, shuffled(rnd, ["is greater than", "is less than", "is equal to", fourth].filter((p) => p !== right).map((p) => [p, why(p)])),
    `${right}. ${cmpWhy9(a, b)}.`);
}
/** "Which of these sentences is true?" (four sentences about two-digit numbers; the false ones are the usual slips). */
function trueOf9(rnd: Rnd, level: Level, hard: boolean): Question {
  for (;;) {
    const [x, y, z, w] = shuffled(rnd, [1, 2, 3, 4, 5, 6, 7, 8, 9]), t = int(rnd, 1, 8);
    const p = 10 * Math.min(x, y) + Math.max(x, y), q = swap9(p); // p < q, digits swapped
    const lo = 10 * t + int(rnd, 6, 9), hi = 10 * (t + 1) + int(rnd, 0, 3); // more ones, fewer tens
    const a = hard ? 10 * z + int(rnd, 0, 4) : 10 * z + int(rnd, 0, 9), b = hard ? a + int(rnd, 1, 5) : 10 * w + int(rnd, 0, 9);
    const right = pick(rnd, [`${a} is ${rel9(a, b)} ${b}.`, `${b} is ${rel9(b, a)} ${a}.`]);
    const wrong: [string, string][] = shuffled(rnd, [[`${p} is greater than ${q}.`, `Not true: ${whyGreater(p, q)}.`], [`${p} is equal to ${q}.`, `Not true: ${p} and ${q} have the same digits, but ${whyGreater(p, q)}.`],
      [`${lo} is greater than ${hi}.`, `Not true: compare the tens first. ${cmpWhy9(lo, hi)}.`], [`${hi} is less than ${lo}.`, `Not true: compare the tens first. ${cmpWhy9(lo, hi)}.`],
      [`${a} is ${rel9(b, a)} ${b}.`, `Not true: ${whyGreater(a, b)}.`]] as [string, string][]).slice(0, 3);
    const all = [right, ...wrong.map(([s]) => s)];
    if (a === b || b > 99 || new Set([a, b, p, q, lo, hi]).size < 6 || new Set(all).size !== 4) continue;
    return make(level, "Which of these sentences is true?", right, wrong, `${right} ${cmpWhy9(a, b)}.`);
  }
}

// ---- 9-4: compare with the symbols >, < and =, also with blocks ----
/** "Which comparison is true?" ("47 < 74", "47 > 74", "74 < 47", "47 = 74"). */
function symTrue9(rnd: Rnd, level: Level, a: number, b: number, question = "Which comparison is true?", extra: Partial<Question> = {}, pre = ""): Question {
  const right = pick(rnd, [`${a} ${sym9(a, b)} ${b}`, `${b} ${sym9(b, a)} ${a}`]), word = { ">": "is greater than", "<": "is less than", "=": "is equal to" } as Record<string, string>;
  const falses = [[a, b], [b, a]].flatMap(([x, y]) => [">", "<"].filter((s) => s !== sym9(x, y)).map((s) => [x, s, y] as [number, string, number]));
  const wrong = [...falses, pick(rnd, [[a, "=", b], [b, "=", a]] as [number, string, number][])].map(([x, s, y]) => [`${x} ${s} ${y}`, `Not true: ${x} ${s} ${y} says ${x} ${word[s]} ${y}. ${cmpWhy9(x, y)}.`] as [string, string]);
  return make(level, question, right, shuffled(rnd, wrong).slice(0, 3), `${right}. ${pre}${cmpWhy9(a, b)}. The open side of > or < faces the greater number.`, extra);
}
/** "What does 58 > 49 mean?" / "Which shows: sixty-two is less than seventy?" */
function symRead9(rnd: Rnd, level: Level, a: number, b: number, toWords: boolean): Question {
  const s = sym9(a, b), r = rel9(a, b), o = s === ">" ? "<" : ">", ro = rel9(b, a);
  if (toWords) return textQ(level, `What does ${a} ${s} ${b} mean?`, `${a} is ${r} ${b}.`, shuffled(rnd, [[`${a} is ${ro} ${b}.`, `${s} means "${r}", not "${ro}".`], [`${b} is ${r} ${a}.`, `The sentence starts with ${a}, not ${b}: ${a} is ${r} ${b}.`],
    [`${a} is equal to ${b}.`, `= means "equal to"; ${s} means "${r}".`]]), `${a} is ${r} ${b}. ${s} means "${r}"; the open side faces the greater number.`);
  return textQ(level, `Which shows: ${W(a)} is ${r} ${W(b)}?`, `${a} ${s} ${b}`, shuffled(rnd, [[`${a} ${o} ${b}`, `${o} means "${ro}", not "${r}".`], [`${b} ${s} ${a}`, `That starts with ${b}: it says ${b} is ${r} ${a}.`],
    [`${a} = ${b}`, `= means "equal to", not "${r}".`]]), `${a} ${s} ${b}. ${s} means "${r}"; the open side faces the greater number.`);
}
const b29 = (a: number, b: number): CountPic => ({ kind: "blocks2", a: [Math.floor(a / 10), a % 10], b: [Math.floor(b / 10), b % 10] });
/** "Count the blocks on each side. Which comparison is true?" (two sets of blocks side by side). */
const modelTrue9 = (rnd: Rnd, level: Level, a: number, b: number) => symTrue9(rnd, level, a, b, "Count the blocks on each side. Which comparison is true?", { pic: b29(a, b) },
  `On the left, ${rods8(Math.floor(a / 10), a % 10)}: ${a}. On the right, ${rods8(Math.floor(b / 10), b % 10)}: ${b}. `);
/** "Which blocks make this true? ___ > 46" (picture answers). */
function modelPick9(rnd: Rnd, level: Level, n: number, s: ">" | "<" | "=", close: boolean): Question {
  const ok = (x: number) => (s === ">" ? x > n : s === "<" ? x < n : x === n), lab = (x: number) => rods8(Math.floor(x / 10), x % 10), v = (x: number) => x >= 10 && x <= 99;
  const r = s === "=" ? n : s === ">" ? n + (close ? int(rnd, 1, 3) : 10 * int(rnd, 1, 2) + int(rnd, -2, 2)) : n - (close ? int(rnd, 1, 3) : 10 * int(rnd, 1, 2) + int(rnd, -2, 2));
  const word = { ">": "greater than", "<": "less than", "=": "equal to" }[s];
  const opts: Opt[] = [{ label: lab(r), pic: bl8(Math.floor(r / 10), r % 10, 9), ok: true, why: `These blocks show ${r}, and ${r} is ${word} ${n}.` }];
  for (const x of [...(swap9(n) !== n ? [swap9(n)] : []), ...shuffled(rnd, [n, n + 1, n - 1, n + 10, n - 10, n + 2, n - 2, n + 11, n - 11])]) {
    if (opts.length === 4) break;
    if (!v(x) || ok(x) || opts.some((o) => o.label === lab(x))) continue;
    opts.push({ label: lab(x), pic: bl8(Math.floor(x / 10), x % 10, 9), ok: false, why: `These blocks show ${x}${x === n ? `, equal to ${n}` : `. ${cmpWhy9(x, n)}`}.` });
  }
  return pickOne(rnd, level, `Which blocks make this true? ___ ${s} ${n}`, opts);
}

// ---- 9-5: comparison stories and putting numbers in order ----
/** "Mei has 63 coins. Tao has fewer coins than Mei. How many coins could Tao have?" */
function could9(rnd: Rnd, level: Level, n: number, rel: "more" | "fewer"): Question {
  const [N, M] = shuffled(rnd, NAMES), x = noun(rnd), up = rel === "more", r = up ? n + int(rnd, 1, 9) : n - int(rnd, 1, 9);
  const no = (y: number): [number, string] => [y, y === n ? `${n} is as many as ${N} has, not ${rel}.` : `${y} is ${up ? "less" : "greater"} than ${n}: ${M} would have ${up ? "fewer" : "more"} than ${N}.`];
  const bad = [...((up ? swap9(n) < n : swap9(n) > n) && swap9(n) >= 10 ? [swap9(n)] : []), n, ...shuffled(rnd, [up ? n - int(rnd, 1, 4) : n + int(rnd, 1, 4), up ? n - 10 : n + 10, up ? n - int(rnd, 11, 19) : n + int(rnd, 11, 19)]), up ? n - 5 : n + 5];
  return numQ(level, `${N} has ${n} ${x[1]}. ${M} has ${rel} ${x[1]} than ${N}. How many ${x[1]} could ${M} have?`, r, bad.filter((y) => y >= 10 && y <= 99).map(no),
    `${r}. ${r} is ${up ? "greater" : "less"} than ${n}, so ${M} would have ${rel} than ${N}.`, { shuffle: true }, 99);
}
/** "Tao has more shells than Mei but fewer than Ana. Mei has 38 shells and Ana has 45. How many shells could Tao have?" */
function betweenStory9(rnd: Rnd, level: Level, a: number, b: number): Question {
  const [N, M, A] = shuffled(rnd, NAMES), x = noun(rnd);
  return inside9(rnd, level, `${M} has more ${x[1]} than ${N} but fewer than ${A}. ${N} has ${a} ${x[1]} and ${A} has ${b}. How many ${x[1]} could ${M} have?`, a, b);
}
/** "The dot shows Mei's score. Tao scored more points than Mei. What could Tao's score be?" (a number line from a ten to the next). */
function lineStory9(rnd: Rnd, level: Level, m: number, rel: "more" | "fewer"): Question {
  const [N, M] = shuffled(rnd, NAMES), lo = m - (m % 10), up = rel === "more", r = up ? m + int(rnd, 1, 8) : m - int(rnd, 1, 8);
  const no = (y: number): [number, string] => [y, y === m ? `${m} is ${N}'s score: the dot is on ${m}.` : `${y} is ${up ? "less" : "greater"} than ${m}: on a number line it is to the ${up ? "left" : "right"} of the dot.`];
  const bad = [m, ...shuffled(rnd, [up ? m - 1 : m + 1, up ? m - int(rnd, 2, 5) : m + int(rnd, 2, 5), up ? m - 10 : m + 10]), up ? m - 6 : m + 6];
  return numQ(level, `The dot shows ${N}'s score. ${M} scored ${rel} points than ${N}. What could ${M}'s score be?`, r, bad.filter((y) => y >= 10 && y <= 99).map(no),
    `${r}. The dot is on ${m}. ${r} is ${up ? "greater" : "less"} than ${m}: ${up ? "right" : "left"} of the dot.`, { shuffle: true, pic: { kind: "line", from: lo, to: lo + 10, labels: [lo, lo + 5, lo + 10], box: -1, dot: m } }, 99);
}
/** "Mei has 47 coins. Tao has 10 more than Mei. Ana has 55 and Sam has 39. Who has the most coins?" */
function tenMost9(rnd: Rnd, level: Level, kind: "most" | "fewest"): Question {
  const [N, M, A, S] = shuffled(rnd, NAMES), x = noun(rnd), up = kind === "most", b = up ? int(rnd, 25, 75) : int(rnd, 35, 85), d = up ? b + 10 : b - 10;
  const beyond = rnd() < 0.5, c = beyond ? (up ? d + int(rnd, 1, 5) : d - int(rnd, 1, 5)) : (up ? b + int(rnd, 1, 9) : b - int(rnd, 1, 9)), s = up ? b - int(rnd, 3, 15) : b + int(rnd, 3, 9);
  const has: [string, number][] = [[N, b], [M, d], [A, c], [S, s]], [win, w] = has.reduce((p, q) => (up ? (q[1] > p[1] ? q : p) : (q[1] < p[1] ? q : p)));
  const told = (n: string, v: number) => (n === M ? `${M} has 10 ${up ? "more" : "fewer"} than ${b}: ${v}` : `${n} has ${v}`);
  return make(level, `${N} has ${b} ${x[1]}. ${M} has 10 ${up ? "more" : "fewer"} than ${N}. ${A} has ${c} and ${S} has ${s}. Who has the ${kind} ${x[1]}?`, win,
    has.filter(([n]) => n !== win).map(([n, v]) => [n, `${told(n, v)}, and ${told(win, w)}. ${cmpWhy9(v, w)}.`]), `${win}. ${told(win, w)}: the ${up ? "greatest" : "least"} number of the four.`);
}
/** "Which list is in order from least to greatest?" */
function orderList9(rnd: Rnd, level: Level, ns: number[], dir: "up" | "down"): Question {
  const show = (l: number[]) => l.join(", "), by = (f: (x: number) => number) => [...ns].sort((p, q) => (dir === "up" ? f(p) - f(q) : f(q) - f(p))), r = by((x) => x);
  const sw = (i: number) => { const l = [...r]; [l[i], l[i + 1]] = [l[i + 1], l[i]]; return [show(l), `${l[i]} and ${l[i + 1]} are in the wrong order. ${cmpWhy9(l[i], l[i + 1])}.`]; };
  const words = dir === "up" ? "least to greatest" : "greatest to least";
  return textQ(level, `Which list is in order from ${words}?`, show(r), [[show(by((x) => 10 * (x % 10) + Math.floor(x / 10))), "That puts the ones in order. Compare the tens first, then the ones."], ...shuffled(rnd, [
    [show([...r].reverse()), `That is from ${dir === "up" ? "greatest to least" : "least to greatest"}.`], sw(0), sw(1), sw(2)])],
  `${show(r)}. Compare the tens first, then the ones: from ${words}.`);
}
/** "Put 72, 27, 70 and 77 in order from least to greatest. Which number comes second?" */
function nth9(_rnd: Rnd, level: Level, ns: number[], k: 1 | 2): Question {
  const r = [...ns].sort((p, q) => p - q), th = ["first", "second", "third", "fourth"];
  return make(level, `Put ${ns.slice(0, 3).join(", ")} and ${ns[3]} in order from least to greatest. Which number comes ${th[k]}?`, String(r[k]),
    r.filter((_, i) => i !== k).map((x) => [String(x), `In order: ${r.join(", ")}. ${x} comes ${th[r.indexOf(x)]}, not ${th[k]}.`]), `${r[k]}. In order from least to greatest: ${r.join(", ")}.`, { shuffle: true });
}
/** "These numbers are in order from least to greatest: 34, 41, ___, 67. Which number can go in the blank?" */
function fitIn9(rnd: Rnd, level: Level, l: number[], gap: number, dir: "up" | "down"): Question {
  const shown = l.map((x, i) => (i === gap ? "___" : String(x))).join(", "), [a, b] = [l[gap - 1], l[gap + 1]].sort((p, q) => p - q);
  return inside9(rnd, level, `These numbers are in order from ${dir === "up" ? "least to greatest" : "greatest to least"}: ${shown}. Which number can go in the blank?`, a, b);
}
/** Four different two-digit numbers in order, with room in the gap. */
function list9(rnd: Rnd, lo: number, hi: number, gap: number, room: [number, number]): number[] {
  for (;;) {
    const l = Array.from({ length: 4 }, () => int(rnd, lo, hi)).sort((p, q) => p - q), w = l[gap + 1] - l[gap - 1];
    if (new Set(l).size === 4 && w >= room[0] && w <= room[1]) return l;
  }
}
/** Four numbers to put in order: different tens, some with the same tens, or digits swapped. */
function ord9(rnd: Rnd, how: 0 | 1 | 2): number[] {
  for (;;) {
    const [x, y, z, w] = shuffled(rnd, [1, 2, 3, 4, 5, 6, 7, 8, 9]);
    const ns = how === 0 ? [x, y, z, w].map((t) => 10 * t + int(rnd, 0, 9)) : how === 1 ? [10 * x + int(rnd, 0, 9), 10 * x + int(rnd, 0, 9), 10 * y + int(rnd, 0, 9), 10 * z + int(rnd, 0, 9)] : [10 * x + y, 10 * y + x, 10 * x + z, 10 * x + w];
    if (new Set(ns).size === 4 && new Set(ns.map((n) => 10 * (n % 10) + Math.floor(n / 10))).size === 4) return shuffled(rnd, ns);
  }
}

// ---- 9-6: guess the number from clues ----
type Clue = { text: string; ok: (x: number) => boolean; no: (x: number) => string; yes: string };
const range9 = (a: number, b: number): Clue => ({ text: `I am greater than ${a} and less than ${b}.`, ok: (x) => x > a && x < b, no: (x) => (x <= a ? `${x} is not greater than ${a}` : `${x} is not less than ${b}`), yes: `it is greater than ${a} and less than ${b}` });
const onesC9 = (d: number): Clue => ({ text: `I have ${ones7(d)}.`, ok: (x) => x % 10 === d, no: (x) => `${x} has ${ones7(x % 10)}, not ${d}`, yes: `it has ${ones7(d)}` });
const tensC9 = (d: number): Clue => ({ text: `I have ${tens7(d)}.`, ok: (x) => Math.floor(x / 10) === d, no: (x) => `${x} has ${tens7(Math.floor(x / 10))}, not ${d}`, yes: `it has ${tens7(d)}` });
const moreC9 = (k: number): Clue => ({ text: `My ones digit is ${k} more than my tens digit.`, ok: (x) => x % 10 === Math.floor(x / 10) + k, no: (x) => `in ${x}, the ones digit is not ${k} more than the tens digit`, yes: `its ones digit is ${k} more than its tens digit` });
const sameC9: Clue = { text: "My two digits are the same.", ok: (x) => x % 10 === Math.floor(x / 10), no: (x) => `the two digits of ${x} are not the same`, yes: "its two digits are the same" };
/** "Guess my number. I am greater than 40 and less than 50. I have 6 ones. What number am I?" The clues fit one number
 * only; the wrong answers fit every clue but one (the mistake of using only some clues). Null when the clues do not work. */
function guess9(rnd: Rnd, level: Level, n: number, clues: Clue[]): Question | null {
  const all = Array.from({ length: 90 }, (_, i) => i + 10), fits = all.filter((x) => clues.every((c) => c.ok(x)));
  if (fits.length !== 1 || fits[0] !== n) return null;
  const near = shuffled(rnd, all.filter((x) => clues.filter((c) => !c.ok(x)).length === 1)).sort((p, q) => Math.abs(p - n) - Math.abs(q - n)), wrong: [number, Clue][] = [];
  for (const c of shuffled(rnd, clues)) { const x = near.find((y) => !c.ok(y) && !wrong.some(([z]) => z === y)); if (x !== undefined) wrong.push([x, c]); }
  for (const x of near) { if (wrong.length >= 3) break; if (!wrong.some(([z]) => z === x)) wrong.push([x, clues.find((c) => !c.ok(x))!]); }
  if (wrong.length < 3) return null;
  return make(level, `Guess my number. ${clues.map((c) => c.text).join(" ")} What number am I?`, String(n), wrong.slice(0, 3).map(([x, c]) => [String(x), `${x} does not fit every clue: ${c.no(x)}.`]),
    `${n}. ${n} fits every clue: ${clues.map((c) => c.yes).join("; ")}.`, { shuffle: true });
}
/** A guess question of one form, tried until its clues fit one number and give three near misses. */
function guessOf9(rnd: Rnd, level: Level, form: 0 | 1 | 2 | 3 | 4 | 5): Question {
  for (;;) {
    let n: number, clues: Clue[];
    if (form === 0) { const t = int(rnd, 2, 8), o = int(rnd, 1, 9); n = 10 * t + o; clues = [range9(10 * t, 10 * t + 10), onesC9(o)]; }
    else if (form === 1) { const t = int(rnd, 2, 9), o = int(rnd, 1, 8); n = 10 * t + o; clues = [tensC9(t), range9(n - 1, n + 1)]; }
    else if (form === 2) { const k = int(rnd, 1, 5), t = int(rnd, 1, 9 - k); n = 10 * t + t + k; clues = [tensC9(t), moreC9(k)]; }
    else if (form === 3) { const t = int(rnd, 2, 8); n = 11 * t; clues = [sameC9, range9(n - int(rnd, 1, 8), n + int(rnd, 1, 8))]; }
    else if (form === 4) { n = notTen(rnd, 22, 88); clues = [range9(n - int(rnd, 2, 9), n + int(rnd, 2, 9)), onesC9(n % 10)]; }
    else { const k = int(rnd, 1, 4), t = int(rnd, 1, 9 - k); n = 11 * t + k; clues = [moreC9(k), range9(n - int(rnd, 3, 9), n + int(rnd, 3, 9))]; }
    if (clues.some((c) => (c.text.match(/\d+/g) ?? []).some((d) => Number(d) < 0 || Number(d) > 99))) continue;
    const q = guess9(rnd, level, n, clues);
    if (q) return q;
  }
}

const T9 = {
  oneTen: (rnd: Rnd): Question[] => { const t = int(rnd, 3, 7), end = pick(rnd, [0, 9]), up = pk(rnd, ["more", "less"] as const);
    return [tenSentence9(rnd, "easy", notTen(rnd, 21, 59), true), tenStory9(rnd, "easy", notTen(rnd, 21, 58), "more"), tenSentence9(rnd, "medium", notTen(rnd, 41, 89), false),
      startUnknown9(rnd, "medium", notTen(rnd, 31, 89), 10, up), chain9(rnd, "hard", 10 * t + end, pk(rnd, ["more", "less"] as const), end ? "more" : "less"),
      pair9(rnd, "hard", 10 * int(rnd, 3, 7) + (end ? 0 : 9), end ? "less" : "more")]; },
  chart: (rnd: Rnd): Question[] => { const e = moveOn9(rnd, [1, -1], [1, -1]), m = moveOn9(rnd, [2, -2], [2, -2, 3, -3]), h = moveOn9(rnd, [3, -3, 4, -4], [2, -2, 3, -3, 4, -4]);
    const n = int(rnd, 11, 89), r = rc9(n)[0], step = pk(rnd, [9, 11] as const), [sr, sc] = [int(rnd, 0, 6), step === 11 ? int(rnd, 0, 6) : int(rnd, 3, 9)];
    const r2 = pick(rnd, [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].filter((x) => x !== r));
    return [move9(rnd, "easy", ...e), column9(rnd, "easy", n, n + 10 * (r2 - r)), colEmpty9(rnd, "medium", 10 * int(rnd, 1, 6) + int(rnd, 2, 9)),
      move9(rnd, "medium", ...m), slant9(rnd, "hard", 10 * sr + sc + 1, step), move9(rnd, "hard", ...h)]; },
  placeCmp: (rnd: Rnd): Question[] => { const a = int(rnd, 21, 80), b = a + int(rnd, 8, 15), dg = (lo: number, hi: number) => { for (;;) { const x = int(rnd, lo, hi); if (x % 10 >= 2 && x % 10 <= 7) return x; } };
    return [extreme9(rnd, "easy", 0, "greatest"), inside9(rnd, "easy", `Which number is greater than ${a} but less than ${b}?`, a, b), extreme9(rnd, "medium", 1, pk(rnd, ["greatest", "least"] as const)),
      digit9(rnd, "medium", dg(21, 89), "ones", pk(rnd, ["greater", "less"] as const)), extreme9(rnd, "hard", 2, pk(rnd, ["greatest", "least"] as const)), digit9(rnd, "hard", 10 * int(rnd, 3, 7) + int(rnd, 0, 9), "tens", pk(rnd, ["greater", "less"] as const))]; },
  words: (rnd: Rnd): Question[] => { const t = int(rnd, 2, 8), a = 10 * t + int(rnd, 0, 9), b = 10 * pick(rnd, [1, 2, 3, 4, 5, 6, 7, 8, 9].filter((x) => x !== t)) + int(rnd, 0, 9);
    return [blank9(rnd, "easy", notTen(rnd, 31, 69), "less", false), equal9(rnd, "easy", 10 * int(rnd, 2, 8) + int(rnd, 1, 8)), blank9(rnd, "medium", notTen(rnd, 21, 89), "greater", true),
      words9(rnd, "medium", ...(shuffled(rnd, [a, b]) as [number, number])), trueOf9(rnd, "hard", true), words9(rnd, "hard", ...(shuffled(rnd, [a, Math.floor(a / 10) * 10 + ((a % 10) + int(rnd, 1, 9)) % 10]) as [number, number]))]; },
  symbols: (rnd: Rnd): Question[] => { const t = int(rnd, 2, 8), a = 10 * t + int(rnd, 0, 9), b = 10 * pick(rnd, [1, 2, 3, 4, 5, 6, 7, 8, 9].filter((x) => x !== t)) + int(rnd, 0, 9);
    const m = 10 * int(rnd, 2, 8) + int(rnd, 1, 7), x = int(rnd, 21, 85), z = x + int(rnd, 3, 6), y = 10 * int(rnd, 3, 7) + int(rnd, 3, 7);
    return [symRead9(rnd, "easy", a, b, true), blank9(rnd, "easy", notTen(rnd, 31, 79), "greater", false, true), symTrue9(rnd, "medium", ...(shuffled(rnd, [m, rnd() < 0.5 && swap9(m) !== m ? swap9(m) : m + int(rnd, 1, 2)]) as [number, number])),
      symRead9(rnd, "medium", ...(shuffled(rnd, [x, x + int(rnd, 5, 14)]) as [number, number]), false), inside9(rnd, "hard", `Which number makes both true? ___ > ${x} and ___ < ${z}`, x, z),
      digit9(rnd, "hard", y, pk(rnd, ["ones", "tens"] as const), pk(rnd, ["greater", "less"] as const), true)]; },
  models: (rnd: Rnd): Question[] => { const [p, q] = shuffled(rnd, [1, 2, 3, 4, 5, 6, 7]), t = int(rnd, 2, 7), o = int(rnd, 0, 8), u = int(rnd, 2, 6);
    return [modelTrue9(rnd, "easy", 10 * p + int(rnd, 0, 9), 10 * q + int(rnd, 0, 9)), modelPick9(rnd, "easy", 10 * int(rnd, 2, 5) + int(rnd, 1, 8), ">", false),
      modelTrue9(rnd, "medium", ...(shuffled(rnd, [10 * t + o, 10 * t + int(rnd, o + 1, 9)]) as [number, number])), modelPick9(rnd, "medium", 10 * int(rnd, 4, 7) + int(rnd, 1, 8), "<", false),
      modelTrue9(rnd, "hard", ...(shuffled(rnd, [10 * u + int(rnd, 7, 9), 10 * (u + 1) + int(rnd, 0, 2)]) as [number, number])), modelPick9(rnd, "hard", 10 * int(rnd, 3, 8) + int(rnd, 1, 8), pk(rnd, [">", "<", "="] as const), true)]; },
  stories: (rnd: Rnd): Question[] => { const a = int(rnd, 21, 70), c = notTen(rnd, 22, 87), m = (() => { for (;;) { const v = notTen(rnd, 21, 88); if (v % 10 !== 5) return v; } })();
    return [could9(rnd, "easy", notTen(rnd, 31, 89), "fewer"), could9(rnd, "easy", notTen(rnd, 21, 79), "more"), betweenStory9(rnd, "medium", a, a + int(rnd, 6, 14)),
      lineStory9(rnd, "medium", m, pk(rnd, ["more", "fewer"] as const)), tenMost9(rnd, "hard", pk(rnd, ["most", "fewest"] as const)), betweenStory9(rnd, "hard", c - int(rnd, 1, 2), c + int(rnd, 1, 2))]; },
  order: (rnd: Rnd): Question[] => { const g1 = int(rnd, 1, 2), g2 = int(rnd, 1, 2);
    return [orderList9(rnd, "easy", ord9(rnd, 0), "up"), fitIn9(rnd, "easy", list9(rnd, 12, 95, g1, [12, 40]), g1, "up"), orderList9(rnd, "medium", ord9(rnd, 1), "down"),
      nth9(rnd, "medium", ord9(rnd, 1), pk(rnd, [1, 2] as const)), orderList9(rnd, "hard", ord9(rnd, 2), pk(rnd, ["up", "down"] as const)),
      fitIn9(rnd, "hard", list9(rnd, 12, 95, g2, [3, 6]).reverse(), 3 - g2, "down")]; },
  guess: (rnd: Rnd): Question[] => [guessOf9(rnd, "easy", 0), guessOf9(rnd, "easy", 1), guessOf9(rnd, "medium", 2), guessOf9(rnd, "medium", 3), guessOf9(rnd, "hard", 4), guessOf9(rnd, "hard", 5)],
};
const ONETEN9: IntroPart = { heading: "1 more, 1 less, 10 more, 10 less", text: "1 more or 1 less changes the ones. 10 more or 10 less changes the tens, and the ones stay the same. After a 9, 1 more makes the next ten; from a ten, 1 less ends in 9. When the start is missing, go back the other way." };
const CHART9: IntroPart = { heading: "The hundred chart", text: "Along a row each box is 1 more than the box on its left. Down a column each box is 10 more than the box above it, so all the numbers of a column end in the same digit. One row down and one box to the right is 11 more; one row down and one box to the left is 9 more." };
const CMP9: IntroPart = { heading: "Compare the tens first", text: "The number with more tens is greater, even when the other has more ones. When the tens are the same, the number with more ones is greater. A number with the same digits the other way round is not equal." };
const WORDS9: IntroPart = { heading: "Greater than, less than, equal to", text: "Read from left to right: the first number is greater than, less than or equal to the second. If a number is greater than another, the other is less than it." };
const SYM9: IntroPart = { heading: "The symbols >, < and =", text: "> means is greater than; < means is less than; = means is equal to. The open side always faces the greater number. Read from left to right." };
const BLOCKS9: IntroPart = { heading: "Comparing blocks", text: "Count the rods for the tens and the single cubes for the ones. More blocks in all does not mean greater: the side with more rods is greater." };
const STORY9: IntroPart = { heading: "Comparing in stories", text: "More means a greater number; fewer means a smaller number. \"Could have\" means many numbers work: choose the one that fits. More than one number but fewer than another means between them. On a number line, greater numbers are to the right." };
const ORDER9: IntroPart = { heading: "Putting numbers in order", text: "From least to greatest: start with the number with the fewest tens; for the same tens, the fewer ones first. From greatest to least, the other way. Each number must fit between its neighbours." };
const GUESS9: IntroPart = { heading: "Clues", text: "A clue tells something about the number: how many tens or ones, or what it is greater or less than. The number must fit every clue, not only one. Check each answer with each clue." };
const I9 = {
  oneTen: [ONETEN9, ex("1 less than 100 is **99**, and 10 less than 100 is **90**.")],
  chart: [CHART9, ex("From 5, one row down is **15**, and two rows down is **25**.")],
  placeCmp: [CMP9, ex("80 and 8: 80 has 8 tens and 8 has 0 tens, so **80** is greater.")],
  words: [CMP9, WORDS9, ex("100 is greater than 99, so 99 is **less than** 100.")],
  symbols: [SYM9, CMP9, ex("100 > 9 means 100 is greater than 9; 9 **<** 100.")],
  models: [SYM9, BLOCKS9, ex("10 rods and 9 rods: 100 **>** 90.")],
  stories: [STORY9, ex("Lea has 100 beads and Kai has fewer. Kai could have **99**, but not 100 or 101.")],
  order: [ORDER9, CMP9, ex("From least to greatest: **9, 90, 100**.")],
  guess: [GUESS9, ex("I am greater than 100 and less than 102: I am **101**.")],
};

// ==== Topic 10: Use Models and Strategies to Add Tens (owner, 3 Dec 2026). Kindergarten adds within 10; Grade 1 Topics
// 2 to 5 add within 20, Topic 8 adds rods to blocks and Topic 9 finds 10 more or less. Topic 10 adds within 100 (Common
// Core 1.NBT.C.4 and 1.NBT.C.5; the owner's list goes on to two two-digit numbers): tens and tens, 10 more in the head,
// moves on the hundred chart, open number lines, blocks with a plus sign (10 cubes make a new rod), breaking a number
// apart to make a ten, place value, missing numbers and digits, "what did Tao forget?", stories and their sentences ====
const td = (n: number) => Math.floor(n / 10), od = (n: number) => n % 10;
const plus10 = (a: number, b: number): CountPic => ({ kind: "blocks2", a: [td(a), od(a)], b: [td(b), od(b)], op: "+" });
/** How a sum is found: the tens, the ones (a new ten when they make 10 or more), then both. */
function how10(a: number, b: number): string {
  const [x, y] = td(a) >= td(b) ? [a, b] : [b, a], tx = 10 * td(x), ty = 10 * td(y), o = od(x) + od(y), s = a + b;
  const stay = (k: number, w: string) => `the ${k} ${w}${k === 1 ? " stays" : "s stay"}`, ten = o === 10 ? "a new ten" : `a new ten and ${ones7(o - 10)}`;
  if (!ty) return o >= 10 ? `the ones ${od(x)} + ${y} = ${o}, ${ten}; ${tx} + ${o} = ${s}` : `the ones ${od(x)} + ${y} = ${o}, and ${stay(td(x), "ten")}: ${s}`;
  if (!o) return `${tens7(td(x))} and ${tens7(td(y))} make ${tens7(td(s))}: ${s}`;
  if (!od(x) || !od(y)) return `the tens ${tx} + ${ty} = ${tx + ty}, and ${stay(o, "one")}: ${s}`;
  return `the tens ${tx} + ${ty} = ${tx + ty}; the ones ${od(x)} + ${od(y)} = ${o}${o >= 10 ? ", a new ten" : ""}; ${tx + ty} + ${o} = ${s}`;
}
/** The likely mistakes of a sum: the new ten left out, tens added as ones, a part left out, ones added as tens. */
function sumWrongs(a: number, b: number): [number, string][] {
  const [x, y] = td(a) >= td(b) ? [a, b] : [b, a], s = a + b, h = cap(how10(a, b)), l: [number, string][] = [];
  if (od(x) + od(y) >= 10) l.push([s - 10, `The ones make ${od(x) + od(y)}: that is a new ten. ${h}.`]);
  if (td(y)) l.push([x + td(y) + od(y), `${y} has ${tens7(td(y))}: that adds ${10 * td(y)}, not ${td(y)}. ${h}.`]);
  if (td(y) && od(y)) l.push([x + 10 * td(y), `You left out the ${ones7(od(y))} of ${y}. ${h}.`], [x + od(y), `You left out the tens of ${y}. ${h}.`]);
  if (!td(y)) l.push([x + 10 * y, `${y} is ${ones7(y)}, not ${tens7(y)}. ${h}.`]);
  return l;
}
const near10 = (s: number, h: string): [number, string][] => [[s + 10, `That is one ten too many. ${cap(h)}.`], [s - 1, `That is one too few. ${cap(h)}.`],
  [s + 1, `That is one too many. ${cap(h)}.`], [s - 10, `That is one ten too few. ${cap(h)}.`]];
/** A sum question ("43 + 25 = ___", a picture, a story): the sum and the first 3 likely mistakes. */
function sumQ10(rnd: Rnd, level: Level, question: string, a: number, b: number, extra: Partial<Question> = {}, more: [number, string][] = [], hi = 100): Question {
  const s = a + b, h = how10(a, b);
  return numQ(level, question, s, [...more, ...shuffled(rnd, sumWrongs(a, b)), ...shuffled(rnd, near10(s, h))], `${s}. ${cap(h)}.`, extra, hi);
}
/** "43 + ___ = 68": what is added (each mistake checked by adding it). */
function addendQ10(rnd: Rnd, level: Level, question: string, a: number, s: number, extra: Partial<Question> = {}, more: number[] = []): Question {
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
/** Two two-digit numbers (neither a ten) with a sum from lo to hi, with or without a new ten. */
function twoDigit10(rnd: Rnd, lo: number, hi: number, newTen: boolean): [number, number] {
  for (;;) { const a = notTen(rnd, 11, 89), b = notTen(rnd, 11, 89), s = a + b; if (s >= lo && s <= hi && (od(a) + od(b) >= 10) === newTen) return [a, b]; }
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
/** "Which sum is NOT 70?" */
function notSum10(rnd: Rnd, level: Level, k: number): Question {
  const [p1, p2, p3, p4] = shuffled(rnd, Array.from({ length: k - 1 }, (_, i) => i + 1)), T = 10 * k, d = k - p4 === 1 ? 10 : pick(rnd, [10, -10]), bad = `${10 * p4} + ${10 * (k - p4) + d}`;
  return notWay(rnd, level, `Which sum is NOT ${T}?`, bad, `${bad} = ${T + d}, not ${T}.`, [p1, p2, p3].map((p) => [`${10 * p} + ${10 * (k - p)}`, `${tens7(p)} and ${tens7(k - p)} make ${tens7(k)}, ${T}.`]));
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
const TIMES10: Record<number, string> = { 2: "two", 3: "three", 4: "four" };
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
  cands.push(...shuffled(rnd, [[lab(a, b + 1), `Count the blocks on the right again: they show ${b}.`], [lab(a + 1, b), `Count the blocks on the left again: they show ${a}.`],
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
  const f = 10 - od(a), lab = (p: number) => `${a} + ${p} + ${b - p}`, cands: string[][] = [];
  for (const p of shuffled(rnd, Array.from({ length: b - 1 }, (_, i) => i + 1))) if (p !== f) cands.push([lab(p), `${a} + ${p} = ${a + p}, not a ten: add ${f} first to make ${a + f}.`]);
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
      sameAs10(rnd, "medium", int(rnd, 2, 6), int(rnd, 1, 3)), startQ10(rnd, "hard", `___ + ${10 * w} = ${10 * (v + w)}`, 10 * w, 10 * (v + w), {}, [v]), notSum10(rnd, "hard", z + 4)]; },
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

// ==== Topic 11: Use Models and Strategies to Subtract Tens (owner, 3 Dec 2026). Kindergarten takes away within 10;
// Grade 1 Topics 1 to 5 subtract within 20, Topic 9 finds 10 less and Topic 10 adds tens. Topic 11 subtracts tens (Common
// Core 1.NBT.C.5 and 1.NBT.C.6): rods crossed out, counting back by 10 on the hundred chart, open number lines jumping
// back, counting up by tens to subtract (fact families), adding and subtracting tens, 10 less in the head, tens taken from
// any two-digit number, and stories (take away, the rest, how many more, the change or the start missing) ====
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

// ==== Topic 12: Measure Lengths (owner, 3 Dec 2026: measurement with generators, like Kindergarten). Kindergarten Topic
// 14 finds the longest, shortest, tallest of four things, the one longer than another, and counts clips or cubes to 8.
// Grade 1 (Common Core 1.MD.A.1 and 1.MD.A.2): how many are longer or shorter, the one between two others, ordering
// A, B and C both ways, the second or third longest (also when they do not start together or one stands on a box), comparing through a third thing (and when you cannot
// tell), lengths in units to 20 (gaps make the number too small, overlaps too big; a bigger unit fits fewer times),
// how many units longer, trains and towers too short, two things end to end, a thing on a box, and choosing a tool ====
const LTH12: LenThing[] = ["pencil", "crayon", "ribbon", "chopstick", "paintbrush"];
const HTH12: HThing[] = ["candle", "bottle", "tree", "lamp", "vase"];
type Way12 = "long" | "tall";
const more12 = (w: Way12) => (w === "long" ? "longer" : "taller");
const kind12 = (w: Way12) => (w === "long" ? "length" : "height");
/** k different sizes from lo to hi, at least `gap` apart. */
function sizes12(rnd: Rnd, k: number, lo: number, hi: number, gap: number): number[] {
  for (;;) { const l = shuffled(rnd, Array.from({ length: hi - lo + 1 }, (_, i) => lo + i)).slice(0, k), s = [...l].sort((a, b) => a - b); if (s.every((x, i) => i === 0 || x - s[i - 1] >= gap)) return l; }
}
const rank12 = (l: number[]) => l.map((_, i) => i).sort((a, b) => l[a] - l[b]).join();
/** k things lying (from one start line, or not: `trap`) or standing (on the ground, or one on a box: `trap`); with a trap
 * the far end (or the highest top) does not give the right order; `labels`: the things named A, B, C, D in the picture. */
function scene12(rnd: Rnd, way: Way12, k: number, trap: boolean, labels = false, ok: (size: number[], ends: number[]) => boolean = (s, e) => rank12(e) !== rank12(s)): { names: string[]; size: number[]; pic: CountPic; how: string } {
  for (;;) {
    if (way === "long") {
      const ts = shuffled(rnd, LTH12).slice(0, k), lens = sizes12(rnd, k, 3, 10, trap ? 2 : 1), offs = lens.map((l) => (trap ? int(rnd, 0, 11 - l) : 0));
      if (trap && !ok(lens, lens.map((l, i) => l + offs[i]))) continue;
      return { names: ts, size: lens, pic: { kind: "lengths", items: ts.map((t, i) => ({ t, len: lens[i], off: offs[i] })), ...(labels ? { labels } : {}) },
        how: trap ? "They do not start at the same place: compare each one from its own start to its own end." : "They all start at the line: look where each one ends." };
    }
    const ts = shuffled(rnd, HTH12).slice(0, k), hs = sizes12(rnd, k, 3, 10, trap ? 2 : 1), lifts = hs.map(() => 0);
    if (trap) {
      const j = pick(rnd, hs.map((_, i) => i).filter((i) => hs[i] < Math.max(...hs) && hs[i] <= 9)); if (j === undefined) continue;
      lifts[j] = int(rnd, 2, Math.min(4, 11 - hs[j])); if (!ok(hs, hs.map((h, i) => h + lifts[i]))) continue;
    }
    return { names: ts, size: hs, pic: { kind: "heights", items: ts.map((t, i) => ({ t, h: hs[i], lift: lifts[i] })), ...(labels ? { labels } : {}) },
      how: trap ? "One stands on a box: measure each from its own bottom to its own top, not the box." : "They all stand on the ground: look where each one ends at the top." };
  }
}

// ---- 12-1: compare and order (Kindergarten finds the longest, the shortest, and the one thing longer than another) ----
/** "How many are longer than the crayon?" (four things: 0 to 3 of the others; with a trap the ends give another number). */
function countThan12(rnd: Rnd, level: Level, way: Way12, longer: boolean, trap: boolean): Question {
  const m = more12(way), w = longer ? m : "shorter", x = int(rnd, 0, 3);
  const than = (s: number[]) => s.filter((v, i) => i !== x && (longer ? v > s[x] : v < s[x])).length;
  const { names: n, size: s, pic, how } = scene12(rnd, way, 4, trap, false, (sz, e) => than(sz) !== than(e));
  const r = than(s), list = n.filter((_, i) => i !== x && (longer ? s[i] > s[x] : s[i] < s[x])).map((t) => `the ${t}`);
  const said = r === 0 ? `None of the others is ${w} than the ${n[x]}.` : `${cap(list.join(" and "))} ${r === 1 ? "is" : "are"} ${w} than the ${n[x]}.`;
  return numQ(level, `How many are ${w} than the ${n[x]}?`, r, [0, 1, 2, 3].filter((v) => v !== r).map((v) => [v, `${said} ${how}`]), `${r}. ${said} ${how}`, { pic });
}
/** "Which is longer than the crayon and shorter than the ribbon?" (four things: the one between them). */
function between12(rnd: Rnd, level: Level, way: Way12, trap: boolean): Question {
  const m = more12(way), { names: n, size: s, pic, how } = scene12(rnd, way, 4, trap), o = [0, 1, 2, 3].sort((a, b) => s[a] - s[b]), i = int(rnd, 0, 1);
  const [lo, mid, hi] = [o[i], o[i + 1], o[i + 2]], other = o[i === 0 ? 3 : 0];
  return textQ(level, `Which is ${m} than the ${n[lo]} and shorter than the ${n[hi]}?`, `the ${n[mid]}`, [[`the ${n[lo]}`, `That is the ${n[lo]} itself: find one ${m} than it and shorter than the ${n[hi]}.`],
    [`the ${n[hi]}`, `That is the ${n[hi]} itself: find one ${m} than the ${n[lo]} and shorter than the ${n[hi]}.`],
    [`the ${n[other]}`, `The ${n[other]} is ${s[other] > s[hi] ? `${m} than the ${n[hi]}` : `shorter than the ${n[lo]}`}. ${how}`]], `the ${n[mid]}. It is between the ${n[lo]} and the ${n[hi]}. ${how}`, { pic });
}
/** "Put A, B and C in order from the shortest to the longest." (answers like "B, A, C"). */
function order12(rnd: Rnd, level: Level, way: Way12, up: boolean, trap: boolean): Question {
  const { names: n, size: s, pic, how } = scene12(rnd, way, 3, trap, true), m = more12(way), big = way === "long" ? "longest" : "tallest", L = LETTERS;
  const o = [0, 1, 2].sort((a, b) => (up ? s[a] - s[b] : s[b] - s[a])), lab = (l: number[]) => l.map((i) => L[i]).join(", ");
  const perms = [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]].map((p) => p.map((i) => o[i])).filter((p) => lab(p) !== lab(o));
  const why = (p: number[]) => { const k = [0, 1].find((i) => (up ? s[p[i]] > s[p[i + 1]] : s[p[i]] < s[p[i + 1]]))!; return `${L[p[k]]} comes before ${L[p[k + 1]]} there, but the ${n[p[k]]} is ${s[p[k]] > s[p[k + 1]] ? m : "shorter"} than the ${n[p[k + 1]]}. ${how}`; };
  return textQ(level, `Put A, B and C in order from the ${up ? `shortest to the ${big}` : `${big} to the shortest`}.`, lab(o), shuffled(rnd, perms.map((p) => [lab(p), why(p)])),
    `${lab(o)}: the ${o.map((i) => n[i]).join(", the ")}. ${how}`, { pic });
}
/** The letters the picture writes under or beside the things (art-measure LETTERS). */
const LETTERS = ["A", "B", "C", "D"];
const RANK12 = ["", "second", "third"];
/** "Which is the second longest?" (four things). */
function nth12(rnd: Rnd, level: Level, way: Way12, r: 1 | 2, trap: boolean): Question {
  const { names: n, size: s, pic, how } = scene12(rnd, way, 4, trap), big = way === "long" ? "longest" : "tallest", o = [0, 1, 2, 3].sort((a, b) => s[b] - s[a]);
  const place = (i: number) => { const k = o.indexOf(i); return k === 0 ? `the ${big}` : k === 3 ? "the shortest" : `the ${RANK12[k]} ${big}`; };
  return textQ(level, `Which is the ${RANK12[r]} ${big}?`, `the ${n[o[r]]}`, o.filter((i) => i !== o[r]).map((i) => [`the ${n[i]}`, `The ${n[i]} is ${place(i)}. ${how}`]),
    `the ${n[o[r]]}. In order from the ${big}: ${o.map((i) => n[i]).join(", ")}. ${how}`, { pic });
}
/** "How many cubes longer is the ribbon than the crayon?" (two things measured with the same unit). */
function unitsDiff12(rnd: Rnd, level: Level, unit: "clip" | "cube", longer: boolean, lo: number): Question {
  const [x, y] = shuffled(rnd, LTH12), [a, b] = (() => { for (;;) { const p = int(rnd, lo, 11), q = int(rnd, 2, p - 2); if (p - q >= 2) return [p, q]; } })(), u = unit === "clip" ? "paper clips" : "cubes", d = a - b;
  const [P, Q] = longer ? [x, y] : [y, x], items = shuffled(rnd, [{ t: x, n: a }, { t: y, n: b }]);
  const q = longer ? `How many ${u} longer is the ${P} than the ${Q}?` : `How many ${u} shorter is the ${P} than the ${Q}?`;
  return numQ(level, q, d, shuffled(rnd, [[a, `${a} is the length of the ${x}. Take away the ${b} ${u} of the ${y}.`] as [number, string], [b, `${b} is the length of the ${y}. Find the difference: ${a} ${MINUS} ${b}.`],
    [a + b, `That adds the two lengths. Find the difference: ${a} ${MINUS} ${b}.`], [d + 1, `Count again: the ${x} is ${a} ${u} and the ${y} is ${b}.`], [d - 1, `Count again: the ${x} is ${a} ${u} and the ${y} is ${b}.`]]),
  `${d}. The ${x} is ${a} ${u} long and the ${y} is ${b}: ${a} ${MINUS} ${b} = ${d}.`, { pic: { kind: "measure2", items, unit } });
}

// ---- 12-2: comparing through a third thing ----
const LONG12 = ["rope", "belt", "scarf", "string", "hose", "ribbon", "stick", "rug"], TALL12 = ["fence", "door", "shelf", "lamp", "tree", "pole", "wall", "box"];
const SAME12 = "the same";
/** Two sentences about three things, then "Which is longer, the rope or the scarf?" (or "the longest"), or that you cannot tell. */
function third12(rnd: Rnd, level: Level, way: Way12, form: "pair" | "most" | "unknown"): Question {
  const [A, B, C] = shuffled(rnd, way === "long" ? LONG12 : TALL12), m = more12(way);
  const says = (x: string, y: string) => (rnd() < 0.5 ? `The ${x} is ${m} than the ${y}.` : `The ${y} is shorter than the ${x}.`);
  const same = `They are ${SAME12} ${kind12(way)}`, cant = "You cannot tell";
  if (form === "unknown") {
    const text = `${says(A, B)} ${says(C, B)}`, ask = rnd() < 0.5 ? m : "shorter", [p, q] = shuffled(rnd, [A, C]);
    return textQ(level, `${text} Which is ${ask}, the ${p} or the ${q}?`, cant, [[`the ${p}`, `Both are ${m} than the ${B}: that does not tell which of them is ${ask}.`], [`the ${q}`, `Both are ${m} than the ${B}: that does not tell which of them is ${ask}.`],
      [same, `Nothing says they are the same: both are only ${m} than the ${B}.`]], `${cant}. The ${A} and the ${C} are both ${m} than the ${B}, but nothing compares the ${A} with the ${C}.`);
  }
  const text = shuffled(rnd, [says(A, B), says(B, C)]).join(" "), chain = `the ${A} is ${m} than the ${B}, and the ${B} is ${m} than the ${C}`;
  if (form === "most") {
    const big = way === "long" ? "longest" : "tallest", ask = rnd() < 0.5 ? big : "shortest", r = ask === big ? A : C;
    return textQ(level, `${text} Which is the ${ask}?`, `the ${r}`, [...[A, B, C].filter((x) => x !== r).map((x) => [`the ${x}`, `In order: ${chain}. The ${x} is not the ${ask}.`]), [cant, `You can tell: ${chain}.`]],
      `the ${r}. In order: ${chain}.`);
  }
  const ask = rnd() < 0.5 ? m : "shorter", r = ask === m ? A : C, [p, q] = shuffled(rnd, [A, C]);
  return textQ(level, `${text} Which is ${ask}, the ${p} or the ${q}?`, `the ${r}`, [[`the ${r === A ? C : A}`, `${cap(chain)}: the ${A} is ${m} than the ${C}.`], [same, `The ${A} is ${m} than the ${B}, and the ${B} is ${m} than the ${C}: they are not the same.`],
    [cant, `You can tell through the ${B}: ${chain}.`]], `the ${r}. ${cap(chain)}, so the ${A} is ${m} than the ${C}.`);
}
const ROOM12 = ["table", "rug", "desk", "bed", "bench", "shelf"];
/** "A string is as long as the table. The string is shorter than the rug. Which is longer, the table or the rug?" */
function asLong12(rnd: Rnd, level: Level): Question {
  const [T, R] = shuffled(rnd, ROOM12), longerThan = rnd() < 0.5, r = longerThan ? T : R, [p, q] = shuffled(rnd, [T, R]), cant = "You cannot tell", same = `They are ${SAME12} length`;
  const text = `A string is as long as the ${T}. The string is ${longerThan ? "longer" : "shorter"} than the ${R}.`, why = `The ${T} is as long as the string, and the string is ${longerThan ? "longer" : "shorter"} than the ${R}`;
  return textQ(level, `${text} Which is longer, the ${p} or the ${q}?`, `the ${r}`, [[`the ${r === T ? R : T}`, `${why}: so the ${r} is longer.`], [same, `Only the ${T} and the string are the same length. ${why}.`],
    [cant, `You can tell with the string: ${why.charAt(0).toLowerCase()}${why.slice(1)}.`]], `the ${r}. ${why}, so the ${r} is longer.`);
}
/** "Kai is taller than Mei. Sam is shorter than Mei. Who is the shortest?" */
function who12(rnd: Rnd, level: Level): Question {
  const [A, B, C] = shuffled(rnd, NAMES), says = (x: string, y: string) => (rnd() < 0.5 ? `${x} is taller than ${y}.` : `${y} is shorter than ${x}.`), ask = rnd() < 0.5 ? "tallest" : "shortest";
  const r = ask === "tallest" ? A : C, chain = `${A} is taller than ${B}, and ${B} is taller than ${C}`;
  return textQ(level, `${shuffled(rnd, [says(A, B), says(B, C)]).join(" ")} Who is the ${ask}?`, r, [...[A, B, C].filter((x) => x !== r).map((x) => [x, `In order: ${chain}. ${x} is not the ${ask}.`]), ["You cannot tell", `You can tell: ${chain}.`]],
    `${r}. ${cap(chain)}.`);
}

// ---- 12-3: units, cube trains and towers ----
/** "The paper clips lie end to end under it. How long is the pencil?" (count the units in the picture). */
function count12(rnd: Rnd, level: Level, unit: "clip" | "cube", lying: boolean, n: number): Question {
  const t = lying ? pick(rnd, LTH12) : pick(rnd, HTH12), u = unit === "clip" ? "paper clips" : "cubes";
  const q = lying ? (unit === "clip" ? `The paper clips lie end to end under the ${t}. How many paper clips long is it?` : `Count the cubes in the train. How many cubes long is the ${t}?`) : `Count the cubes in the tower. How many cubes tall is the ${t}?`;
  return numQ(level, q, n, shuffled(rnd, [[n + 1, `Count again: point to each one once. The ${t} is ${n} ${u} ${lying ? "long" : "tall"}.`] as [number, string], [n - 1, `Count again: point to each one once, up to the end. The ${t} is ${n} ${u} ${lying ? "long" : "tall"}.`],
    [n + 2, `Count again: point to each one once. The ${t} is ${n} ${u} ${lying ? "long" : "tall"}.`], [n - 2, `Count again, up to the end of the ${t}: ${n} ${u}.`]]), `${n}. Count each one once: ${n} ${u}.`, { pic: { kind: "measure", t, n, unit, layout: "ok" } });
}
/** "The cube train is too short. How many more cubes make it as long as the ribbon?" (a tower: as tall as). */
function tooShort12(rnd: Rnd, level: Level, lying: boolean, n: number, k: number): Question {
  const t = lying ? pick(rnd, LTH12) : pick(rnd, HTH12), d = n - k, w = lying ? "long" : "tall";
  return numQ(level, `The ${t} is ${n} cubes ${w}. The cube ${lying ? "train" : "tower"} is too short. How many more cubes make it as ${w} as the ${t}?`, d, shuffled(rnd, [[k, `${k} is how many cubes there are now. The ${t} is ${n} cubes ${w}: ${n} ${MINUS} ${k}.`] as [number, string],
    [n, `${n} is the whole ${t}. ${k} cubes are there already: ${n} ${MINUS} ${k} = ${d}.`], [d + 1, `The ${t} is ${n} cubes ${w} and there are ${k}: ${d} more.`], [d - 1, `The ${t} is ${n} cubes ${w} and there are ${k}: ${d} more.`]]),
  `${d}. The ${t} is ${n} cubes ${w}; ${k} are there, so ${d} more: ${k} + ${d} = ${n}.`, { pic: { kind: "measure", t, n, unit: "cube", layout: "ok", upto: k } });
}
/** "The pencil is 9 cubes long. The crayon is 3 cubes shorter. How many cubes long is the crayon?" */
function by12(rnd: Rnd, level: Level, way: Way12, a: number, k: number, shorter: boolean): Question {
  const [x, y] = shuffled(rnd, way === "long" ? LTH12 : HTH12), w = way === "long" ? "long" : "tall", r = shorter ? a - k : a + k;
  return numQ(level, `The ${x} is ${a} cubes ${w}. The ${y} is ${k} cubes ${shorter ? "shorter" : more12(way)}. How many cubes ${w} is the ${y}?`, r, shuffled(rnd, [[shorter ? a + k : a - k, `${shorter ? "Shorter means fewer cubes" : `${cap(more12(way))} means more cubes`}: ${a} ${shorter ? MINUS : "+"} ${k}.`] as [number, string],
    [a, `${a} is the ${x}. The ${y} is ${k} cubes ${shorter ? "shorter" : more12(way)}.`], [k, `${k} is the difference. The ${y} is ${a} ${shorter ? MINUS : "+"} ${k}.`], [r + 1, `Work it out again: ${a} ${shorter ? MINUS : "+"} ${k} = ${r}.`]]),
  `${r}. ${a} ${shorter ? MINUS : "+"} ${k} = ${r}.`, {}, 30);
}
/** "A crayon 7 cubes long and a pencil 6 cubes long lie end to end. How long a cube train do you need?" */
function endToEnd12(rnd: Rnd, level: Level, a: number, b: number): Question {
  const [x, y] = shuffled(rnd, LTH12), s = a + b;
  return numQ(level, `A ${x} ${a} cubes long and a ${y} ${b} cubes long lie end to end. How many cubes long is the train you need?`, s, shuffled(rnd, [[a, `That is only the ${x}. End to end, add both: ${a} + ${b}.`] as [number, string],
    [Math.abs(a - b), `That is the difference. End to end, add both: ${a} + ${b}.`], [s + 1, `Work it out again: ${a} + ${b} = ${s}.`], [s - 1, `Work it out again: ${a} + ${b} = ${s}.`]]), `${s}. End to end the lengths add up: ${a} + ${b} = ${s}.`, {}, 30);
}
/** "A vase 7 cubes tall stands on a box 4 cubes tall. How many cubes is it from the ground to the top of the vase?" / the other way. */
function onBox12(rnd: Rnd, level: Level, h: number, b: number, back: boolean): Question {
  const t = pick(rnd, HTH12), top = h + b;
  if (back) return numQ(level, `A ${t} stands on a box ${b} cubes tall. The top of the ${t} is ${top} cubes above the ground. How many cubes tall is the ${t}?`, h, shuffled(rnd, [[top, `${top} counts the box too. Take the box away: ${top} ${MINUS} ${b}.`] as [number, string],
    [top + b, `Take the box away, do not add it: ${top} ${MINUS} ${b}.`], [h + 1, `Work it out again: ${top} ${MINUS} ${b} = ${h}.`], [h - 1, `Work it out again: ${top} ${MINUS} ${b} = ${h}.`]]), `${h}. The box is ${b} cubes, so the ${t} is ${top} ${MINUS} ${b} = ${h} cubes tall.`, {}, 30);
  return numQ(level, `A ${t} ${h} cubes tall stands on a box ${b} cubes tall. How many cubes is it from the ground to the top of the ${t}?`, top, shuffled(rnd, [[h, `That is the ${t} alone. Add the box: ${h} + ${b}.`] as [number, string],
    [Math.abs(h - b), `That is the difference. From the ground, add the box and the ${t}: ${h} + ${b}.`], [top + 1, `Work it out again: ${h} + ${b} = ${top}.`], [top - 1, `Work it out again: ${h} + ${b} = ${top}.`]]), `${top}. The box and the ${t}: ${b} + ${h} = ${top}.`, {}, 30);
}
/** "The rug is 16 shoes long. The mat is 9 shoes long. How many shoes longer is the rug than the mat?" */
function shoes12(rnd: Rnd, level: Level, a: number, b: number): Question {
  const [x, y] = shuffled(rnd, ROOM12), d = a - b;
  return numQ(level, `The ${x} is ${a} shoes long. The ${y} is ${b} shoes long. How many shoes longer is the ${x} than the ${y}?`, d, shuffled(rnd, [[a + b, `That adds. How much longer is a difference: ${a} ${MINUS} ${b}.`] as [number, string],
    [b, `${b} is the ${y}, the shorter one. ${a} ${MINUS} ${b} = ${d}.`], [d + 1, `Work it out again: ${a} ${MINUS} ${b} = ${d}.`], [d - 1, `Work it out again: ${a} ${MINUS} ${b} = ${d}.`]]), `${d}. ${a} ${MINUS} ${b} = ${d}.`, {}, 40);
}
/** "A ribbon is 17 cubes long. Kai cuts off 8 cubes. How long is the ribbon now?" */
function cut12(rnd: Rnd, level: Level, a: number, b: number): Question {
  const N = pick(rnd, NAMES), d = a - b;
  return numQ(level, `A ribbon is ${a} cubes long. ${N} cuts off a piece ${b} cubes long. How many cubes long is the ribbon now?`, d, shuffled(rnd, [[a + b, `Cutting off makes it shorter: ${a} ${MINUS} ${b}.`] as [number, string],
    [b, `${b} is the piece cut off. What is left: ${a} ${MINUS} ${b}.`], [d + 1, `Work it out again: ${a} ${MINUS} ${b} = ${d}.`], [d - 1, `Work it out again: ${a} ${MINUS} ${b} = ${d}.`]]), `${d}. ${a} ${MINUS} ${b} = ${d}.`, {}, 40);
}
/** "Kai measures the ribbon with paper clips but leaves gaps between them. Is Kai's number too big or too small?" */
function gaps12(rnd: Rnd, level: Level, gap: boolean): Question {
  const N = pick(rnd, NAMES), t = pick(rnd, LTH12), right = gap ? "Too small" : "Too big";
  const why = gap ? "With gaps, fewer clips reach from one end to the other, so the number is too small." : "Overlapping clips cover less each, so more of them are counted: the number is too big.";
  return textQ(level, `${N} measures the ${t} with paper clips, but ${gap ? "leaves gaps between them" : "lets them overlap"}. Is ${N}'s number too big or too small?`, right,
    [[gap ? "Too big" : "Too small", why], ["Just right", `Units must lie end to end: ${gap ? "no gaps" : "no overlaps"}. ${why}`], ["It changes nothing", why]], `${right}. ${why}`);
}
/** "Kai measured the desk with paper clips and left gaps: 12 clips. Which could be the right number?" */
function gapsGuess12(rnd: Rnd, level: Level, n: number, gap: boolean): Question {
  const N = pick(rnd, NAMES), t = pick(rnd, ROOM12), r = gap ? n + int(rnd, 2, 3) : n - int(rnd, 2, 3), others = gap ? [n, n - 2, n - 3] : [n, n + 2, n + 3];
  const why = gap ? `Gaps make the number too small: the right number is more than ${n}.` : `Overlaps make the number too big: the right number is less than ${n}.`;
  return numQ(level, `${N} measured the ${t} with paper clips and ${gap ? "left gaps between them" : "let them overlap"}: ${n} clips. Which could be the right number of clips?`, r,
    others.map((o) => [o, o === n ? `${n} is ${N}'s number. ${why}` : why]), `${r}. ${why}`, {}, 30);
}
/** "Mei measures the desk with paper clips. Kai measures the same desk with pencils. Who counts more?" */
function unitSize12(rnd: Rnd, level: Level, more: boolean): Question {
  const [A, K] = shuffled(rnd, NAMES), t = pick(rnd, ROOM12), r = more ? A : K, why = "A paper clip is shorter than a pencil, so more paper clips fit along it; fewer pencils fit.";
  return textQ(level, `${A} measures the ${t} with paper clips. ${K} measures the same ${t} with pencils. Who counts ${more ? "more" : "fewer"}?`, r, [[more ? K : A, why], ["They count the same", `The units are not the same size. ${why}`],
    ["You cannot tell", `You can tell from the units. ${why}`]], `${r}. ${why}`);
}
/** "Kai walks heel to toe along the rug: 9 steps. Mei does the same: 7 steps. Whose feet are longer?" */
function feet12(rnd: Rnd, level: Level, a: number, b: number): Question {
  const [A, M] = shuffled(rnd, NAMES), t = pick(rnd, ROOM12), why = `${M} needs fewer steps for the same ${t}, so each of ${M}'s steps is longer.`;
  return textQ(level, `${A} walks heel to toe along the ${t}: ${a} steps. ${M} walks heel to toe along the same ${t}: ${b} steps. Whose feet are longer?`, `${M}'s`, [[`${A}'s`, `${A} needs more steps: ${A}'s feet are shorter. ${why}`],
    ["They are the same", `The numbers are not the same: ${a} and ${b}. ${why}`], ["You cannot tell", `You can tell from the numbers. ${why}`]], `${M}'s. ${why}`);
}

// ---- 12-4: tools ----
/** "Which can you use to measure how long the ribbon is?" */
function tool12(rnd: Rnd, level: Level, lying: boolean): Question {
  const t = lying ? pick(rnd, LTH12) : pick(rnd, HTH12), r = lying ? "paper clips" : "cubes";
  return textQ(level, `Which can you use to measure how ${lying ? "long" : "tall"} the ${t} is?`, r, shuffled(rnd, [["a balance scale", "A balance scale tells which is heavier, not how long."], ["a cup of water", "A cup tells how much a container holds."],
    ["a clock", "A clock tells the time."]]), `${r}. Lay them end to end along the ${t} and count them.`);
}
/** "How do you measure how long the pencil is with cubes?" */
function how12(rnd: Rnd, level: Level, lying: boolean): Question {
  const t = lying ? pick(rnd, LTH12) : pick(rnd, HTH12), r = lying ? "End to end, from one end to the other" : "Stacked from the bottom to the top";
  return textQ(level, `How do you measure how ${lying ? "long" : "tall"} the ${t} is with cubes?`, r, shuffled(rnd, [["With gaps between the cubes", "Gaps make the number too small: no gaps."], ["Starting in the middle", "Start at one end, or the number is too small."],
    ["With the cubes on top of each other in a pile", "Cubes in a pile do not reach along it: line them up along it."], [lying ? "Stacked from the bottom to the top" : "End to end along the ground", lying ? "It lies flat: lay the cubes along it." : "It stands up: stack the cubes beside it."]]),
  `${r}. No gaps, no overlaps, from one end to the other.`);
}

const T12 = {
  compare: (rnd: Rnd): Question[] => [countThan12(rnd, "easy", "long", true, false), countThan12(rnd, "easy", "tall", false, false), countThan12(rnd, "medium", "long", rnd() < 0.5, true),
    between12(rnd, "medium", "tall", false), between12(rnd, "hard", pk(rnd, ["long", "tall"] as const), true), unitsDiff12(rnd, "hard", "cube", rnd() < 0.5, 8)],
  order: (rnd: Rnd): Question[] => [order12(rnd, "easy", "long", true, false), order12(rnd, "easy", "tall", false, false), order12(rnd, "medium", "long", false, true), nth12(rnd, "medium", "long", 1, false),
    order12(rnd, "hard", "tall", rnd() < 0.5, true), nth12(rnd, "hard", "tall", pk(rnd, [1, 2] as const), true)],
  indirect: (rnd: Rnd): Question[] => [third12(rnd, "easy", "long", "pair"), third12(rnd, "easy", "tall", "pair"), third12(rnd, "medium", pk(rnd, ["long", "tall"] as const), "most"), asLong12(rnd, "medium"),
    third12(rnd, "hard", pk(rnd, ["long", "tall"] as const), "unknown"), who12(rnd, "hard")],
  objects: (rnd: Rnd): Question[] => [count12(rnd, "easy", "clip", true, int(rnd, 9, 11)), unitsDiff12(rnd, "easy", "clip", true, 6), gaps12(rnd, "medium", true), unitsDiff12(rnd, "medium", "clip", false, 8),
    unitSize12(rnd, "hard", rnd() < 0.5), shoes12(rnd, "hard", int(rnd, 13, 19), int(rnd, 6, 11))],
  trainsLong: (rnd: Rnd): Question[] => { const n = int(rnd, 8, 11), a = int(rnd, 8, 12), b = int(rnd, 6, 9);
    return [count12(rnd, "easy", "cube", true, int(rnd, 9, 11)), tooShort12(rnd, "easy", true, n, int(rnd, 3, n - 2)), unitsDiff12(rnd, "medium", "cube", false, 7), by12(rnd, "medium", "long", int(rnd, 8, 11), int(rnd, 2, 5), true),
      endToEnd12(rnd, "hard", a, b), by12(rnd, "hard", "long", int(rnd, 8, 12), int(rnd, 4, 7), false)]; },
  trainsTall: (rnd: Rnd): Question[] => { const n = int(rnd, 8, 11);
    return [count12(rnd, "easy", "cube", false, int(rnd, 9, 11)), tooShort12(rnd, "easy", false, n, int(rnd, 3, n - 2)), by12(rnd, "medium", "tall", int(rnd, 9, 12), int(rnd, 2, 5), true),
      by12(rnd, "medium", "tall", int(rnd, 7, 10), int(rnd, 3, 6), false), onBox12(rnd, "hard", int(rnd, 7, 12), int(rnd, 3, 6), false), onBox12(rnd, "hard", int(rnd, 7, 12), int(rnd, 3, 6), true)]; },
  tools: (rnd: Rnd): Question[] => { const a = int(rnd, 9, 14);
    return [tool12(rnd, "easy", rnd() < 0.5), how12(rnd, "easy", rnd() < 0.5), unitSize12(rnd, "medium", rnd() < 0.5), feet12(rnd, "medium", a, a - int(rnd, 2, 4)),
      gapsGuess12(rnd, "hard", int(rnd, 10, 16), rnd() < 0.5), cut12(rnd, "hard", int(rnd, 14, 20), int(rnd, 5, 9))]; },
};
const CMP12: IntroPart = { heading: "Comparing lengths and heights", text: "Compare from the same start: things lying side by side from one line, or standing on the same ground. If they do not start together, or one stands on a box, compare each one from its own start to its own end. Longer and shorter go together: if the rope is longer than the belt, the belt is shorter than the rope." };
const ORDER12: IntroPart = { heading: "Putting in order", text: "Find the longest (or tallest) and the shortest first; the other one goes in the middle. From the shortest to the longest is the other way round from the longest to the shortest." };
const THIRD12: IntroPart = { heading: "Comparing through a third thing", text: "If the rope is longer than the belt and the belt is longer than the scarf, the rope is longer than the scarf. A thing as long as a string is just as long as the string. If two things are both longer than the same thing, you cannot tell which of them is longer." };
const UNITS12: IntroPart = { heading: "Measuring with units", text: "Lay the units end to end, from one end to the other, with no gaps and no overlaps, and count them. Gaps make the number too small; overlaps make it too big. A bigger unit fits fewer times. To find how much longer, subtract the two measures in the same unit." };
const TRAIN12: IntroPart = { heading: "Cube trains", text: "Build a train of cubes as long as the thing and count the cubes. If the train is too short, count how many cubes are missing. Two things end to end: add their lengths. Shorter by some cubes: subtract; longer: add." };
const TOWER12: IntroPart = { heading: "Cube towers", text: "Stack cubes beside the thing from the ground to its top, and count them. A thing on a box: from the ground to its top, add the box; to find the thing alone, take the box away." };
const TOOLS12: IntroPart = { heading: "Choosing a tool", text: "Cubes, paper clips and steps measure length or height. A balance scale tells which is heavier, a cup how much a container holds, a clock the time. Lay units end to end. A bigger unit fits fewer times, so a bigger step gives a smaller number." };
const I12 = {
  compare: [CMP12, ex("A bus is longer than a car, so the car is **shorter** than the bus.")],
  order: [ORDER12, ex("A giraffe, a horse and a dog: from the tallest, **giraffe, horse, dog**.")],
  indirect: [THIRD12, ex("The bridge is longer than the boat, and the boat is longer than the car: the bridge is **longer** than the car.")],
  objects: [UNITS12, ex("A hall is 25 steps long and a room 18 steps: the hall is **7** steps longer.")],
  trainsLong: [TRAIN12, ex("A bench 24 cubes long and a stool 9 cubes long end to end: **33** cubes.")],
  trainsTall: [TOWER12, ex("A plant 15 cubes tall on a table 21 cubes tall: **36** cubes from the floor.")],
  tools: [TOOLS12, ex("A hall is 30 shoes long for Kai and 25 for Mei: Mei's shoes are **longer**.")],
};

// ==== Topic 13: Time and Money (owner, 3 Dec 2026: generators, as for measurement). Kindergarten has no coins and no
// clocks. Grade 1 (Common Core 1.MD.B.3, and the coins of the owner's list): the names and values of the penny, nickel,
// dime and quarter, counting groups of coins to 99¢ (dimes by tens, nickels by fives, then pennies, also out of order),
// coins that make the same amount, buying (enough or not, change, the dimes still needed), the hour and the minute
// hand, telling and writing time to the hour and the half hour on clock faces and digital clocks, times of everyday
// events, an hour or half an hour later or earlier, comparing clocks, clues and time patterns ====
const CV: Record<Coin, number> = { p: 1, n: 5, d: 10, q: 25, h: 50, u: 100 };
const CN: Record<Coin, [string, string]> = { p: ["penny", "pennies"], n: ["nickel", "nickels"], d: ["dime", "dimes"], q: ["quarter", "quarters"], h: ["half dollar", "half dollars"], u: ["dollar coin", "dollar coins"] };
const nC = (k: number, c: Coin) => `${k} ${k === 1 ? CN[c][0] : CN[c][1]}`;
const ct = (n: number) => `${n}¢`;
/** "3 dimes, 1 nickel and 2 pennies" (only the coins there are). */
function said13(k: Partial<Record<Coin, number>>): string {
  const l = (["u", "h", "q", "d", "n", "p"] as Coin[]).filter((c) => (k[c] ?? 0) > 0).map((c) => nC(k[c]!, c));
  return l.length < 2 ? l.join("") : `${l.slice(0, -1).join(", ")} and ${l[l.length - 1]}`;
}
const worth13 = (k: Partial<Record<Coin, number>>) => (["u", "h", "q", "d", "n", "p"] as Coin[]).reduce((a, c) => a + (k[c] ?? 0) * CV[c], 0);
const listOf13 = (k: Partial<Record<Coin, number>>): Coin[] => (["u", "h", "q", "d", "n", "p"] as Coin[]).flatMap((c) => Array<Coin>(k[c] ?? 0).fill(c));
/** How to count a group: the biggest coins first, then count on. */
function countOn13(k: Partial<Record<Coin, number>>): string {
  const steps: string[] = []; let v = 0;
  for (const c of ["u", "h", "q", "d", "n", "p"] as Coin[]) for (let i = 0; i < (k[c] ?? 0); i++) { v += CV[c]; steps.push(String(v)); }
  return `Biggest values first, then count on: ${steps.join(", ")}.`;
}
/** A money question: the right amount and the first 3 usable mistakes, written with ¢. */
function centsQ(level: Level, question: string, n: number, cands: [number, string][], right: string, extra: Partial<Question> = {}): Question {
  return textQ(level, question, ct(n), cands.filter(([x]) => x >= 0 && x !== n).map(([x, w]) => [ct(x), w]), right, extra);
}

// ---- 13-1: names and values ----
const COINS13: Coin[] = ["p", "n", "d", "q"];
/** "What is this coin called?" (one coin in the picture). */
function coinName13(rnd: Rnd, level: Level): Question {
  const c = pick(rnd, COINS13), nm = (x: Coin) => `a ${CN[x][0]}`;
  return textQ(level, "What is this coin called?", nm(c), COINS13.filter((x) => x !== c).map((x) => [nm(x), `A ${CN[x][0]} is worth ${ct(CV[x])}. This coin is worth ${ct(CV[c])}: it is a ${CN[c][0]}.`]),
    `${nm(c)}. A ${CN[c][0]} is worth ${ct(CV[c])}.`, { pic: { kind: "coins", list: [c] } });
}
/** "How many cents is a nickel worth?" */
function coinValue13(rnd: Rnd, level: Level): Question {
  const c = pick(rnd, COINS13);
  return centsQ(level, `How many cents is a ${CN[c][0]} worth?`, CV[c], COINS13.filter((x) => x !== c).map((x) => [CV[x], `${ct(CV[x])} is a ${CN[x][0]}. A ${CN[c][0]} is worth ${ct(CV[c])}.`]), `${ct(CV[c])}. A ${CN[c][0]} is worth ${CV[c]} ${CV[c] === 1 ? "cent" : "cents"}.`);
}
/** "Which is worth more, a nickel or a dime?" (the bigger coin is not always worth more). */
function coinMore13(rnd: Rnd, level: Level): Question {
  const [a, b] = shuffled(rnd, pick(rnd, [["n", "d"], ["p", "d"], ["p", "n"], ["d", "q"], ["n", "q"]] as [Coin, Coin][])), more = CV[a] > CV[b] ? a : b, less = more === a ? b : a;
  const size = more === "d" ? ` The dime is smaller, but it is worth more.` : "";
  return textQ(level, `Which is worth more, a ${CN[a][0]} or a ${CN[b][0]}?`, `the ${CN[more][0]}`, [[`the ${CN[less][0]}`, `A ${CN[less][0]} is worth ${ct(CV[less])} and a ${CN[more][0]} ${ct(CV[more])}.${size}`],
    ["They are worth the same", `${ct(CV[a])} and ${ct(CV[b])} are not the same.`], ["You cannot tell", `You can tell from their values: ${ct(CV[a])} and ${ct(CV[b])}.`]], `the ${CN[more][0]}. ${cap(CN[more][0])}: ${ct(CV[more])}; ${CN[less][0]}: ${ct(CV[less])}.${size}`);
}
/** "How many pennies make a dime?" */
function coinMake13(rnd: Rnd, level: Level): Question {
  const [s, b] = pick(rnd, [["p", "n"], ["p", "d"], ["n", "d"], ["n", "q"], ["p", "q"]] as [Coin, Coin][]), k = CV[b] / CV[s];
  const by = `Count by ${CV[s]}s up to ${CV[b]}: ${seqOf(CV[s], CV[s], k).join(", ")}.`;
  return numQ(level, `How many ${CN[s][1]} make a ${CN[b][0]}?`, k, [[CV[b], `${CV[b]} is the value of the ${CN[b][0]}, in cents. ${by}`], [CV[s], `${CV[s]} is the value of one ${CN[s][0]}. ${by}`],
    [k + 1, by], [k - 1, by], [1, `One ${CN[s][0]} is only ${ct(CV[s])}. ${by}`]], `${k}. ${by}`, {}, 30);
}
/** Coin groups worth the target and near it (p, n, d only; each count at most 9). */
function groups13(rnd: Rnd, target: number, kinds: Coin[]): { ok: Partial<Record<Coin, number>>[]; bad: Partial<Record<Coin, number>>[] } {
  const all: Partial<Record<Coin, number>>[] = [];
  const max = (c: Coin) => (c === "q" ? 3 : 9);
  const rec = (i: number, cur: Partial<Record<Coin, number>>) => { if (i === kinds.length) { if (Object.values(cur).some((v) => v! > 0)) all.push({ ...cur }); return; } for (let k = 0; k <= max(kinds[i]); k++) rec(i + 1, { ...cur, [kinds[i]]: k }); };
  rec(0, {});
  const ok = all.filter((g) => worth13(g) === target), bad = shuffled(rnd, all.filter((g) => worth13(g) !== target && Math.abs(worth13(g) - target) <= 10));
  const swap = { d: target % 10, p: Math.floor(target / 10) };
  if (kinds.join() === "d,p" && swap.d > 0 && swap.p <= 9 && worth13(swap) !== target) bad.unshift(swap);
  return { ok: shuffled(rnd, ok), bad };
}
/** "Which coins are worth the same as a quarter?" */
function coinSame13(rnd: Rnd, level: Level): Question {
  const c = pick(rnd, ["d", "q"] as Coin[]), { ok, bad } = groups13(rnd, CV[c], c === "d" ? ["n", "p"] : ["d", "n"]);
  const r = ok.find((g) => Object.values(g).filter((v) => v! > 0).length > (c === "q" ? 1 : 0))!;
  return textQ(level, `Which coins are worth the same as a ${CN[c][0]}?`, said13(r), bad.slice(0, 6).map((g) => [said13(g), `${said13(g)} make ${ct(worth13(g))}, not ${ct(CV[c])}. ${countOn13(g)}`]),
    `${said13(r)}. ${countOn13(r)} A ${CN[c][0]} is worth ${ct(CV[c])} too.`);
}
/** "Kai has 1 dime. Mei has 3 nickels. Who has more money?" */
function coinWho13(rnd: Rnd, level: Level): Question {
  for (;;) {
    const [A, B] = shuffled(rnd, NAMES), [ca, cb] = shuffled(rnd, pick(rnd, [["d", "n"], ["d", "p"], ["n", "p"], ["q", "d"]] as [Coin, Coin][]));
    const ka = int(rnd, 1, 4), kb = int(rnd, 1, 9), va = ka * CV[ca], vb = kb * CV[cb];
    if (va === vb || ka === kb || (ka > kb) === (va > vb) || Math.max(va, vb) > 50) continue;
    const r = va > vb ? A : B, why = `${A}: ${nC(ka, ca)} = ${ct(va)}. ${B}: ${nC(kb, cb)} = ${ct(vb)}.`;
    return textQ(level, `${A} has ${nC(ka, ca)}. ${B} has ${nC(kb, cb)}. Who has more money?`, r, [[r === A ? B : A, `More coins is not always more money. ${why}`], ["They have the same", `${ct(va)} and ${ct(vb)} are not the same. ${why}`],
      ["You cannot tell", `You can tell from the values of the coins. ${why}`]], `${r}. ${why}`);
  }
}

// ---- 13-2: groups of coins ----
/** A group of coins: k of each kind (in `kinds`), worth at most `max`. */
function group13(rnd: Rnd, kinds: Coin[], lo: number, max: number): Partial<Record<Coin, number>> {
  for (;;) {
    const g: Partial<Record<Coin, number>> = {};
    for (const c of kinds) g[c] = int(rnd, 1, c === "d" ? 7 : c === "n" ? (kinds.length === 1 ? 9 : 5) : 9);
    if (worth13(g) >= lo && worth13(g) <= max && listOf13(g).length <= 12) return g;
  }
}
/** "How much money is this?" (the coins in the picture: biggest first, or `mixed` up). */
function coinCount13(rnd: Rnd, level: Level, kinds: Coin[], mixed: boolean, lo: number, max: number): Question {
  const g = group13(rnd, kinds, lo, max), v = worth13(g), list = mixed ? shuffled(rnd, listOf13(g)) : listOf13(g), n = list.length, cnt = countOn13(g);
  const cands: [number, string][] = [[n, `${n} is how many coins there are. Each coin has its own value. ${cnt}`], [v + 10, `Count again. ${cnt}`], [v - 10, `Count again. ${cnt}`], [v + 1, `Count again. ${cnt}`], [v - 1, `Count again. ${cnt}`]];
  if (g.n) cands.unshift([v + 5 * g.n!, `A nickel is worth 5¢, not 10¢. ${cnt}`]);
  if (g.d && g.p) cands.unshift([(g.p ?? 0) * 10 + (g.d ?? 0), `The dimes are the tens and the pennies the ones. ${cnt}`]);
  return centsQ(level, "How much money is this?", v, cands, `${ct(v)}. ${cnt}`, { pic: { kind: "coins", list } });
}
/** "4 dimes and 7 pennies: how many cents is that?" */
function coinWords13(rnd: Rnd, level: Level, kinds: Coin[], lo: number, max: number): Question {
  const g = group13(rnd, kinds, lo, max), v = worth13(g), cnt = countOn13(g), n = listOf13(g).length;
  return centsQ(level, `${cap(said13(g))}: how many cents is that?`, v, [[n, `${n} is how many coins there are. ${cnt}`], [(g.p ?? 0) * 10 + (g.d ?? 0) + 5 * (g.n ?? 0), `The dimes are the tens and the pennies the ones. ${cnt}`],
    [v + 10, `Count again. ${cnt}`], [v - 1, `Count again. ${cnt}`], [v + 1, `Count again. ${cnt}`]], `${ct(v)}. ${cnt}`);
}
/** "Which coins make 63¢?" */
function coinWhich13(rnd: Rnd, level: Level, kinds: Coin[], lo: number, max: number): Question {
  const v = worth13(group13(rnd, kinds, lo, max)), { ok, bad } = groups13(rnd, v, kinds), size = (g: Partial<Record<Coin, number>>) => listOf13(g).length;
  const r = [...ok].sort((a, b) => size(a) - size(b)).find((g) => kinds.every((c) => (g[c] ?? 0) > 0)) ?? ok[0];
  return textQ(level, `Which coins make ${ct(v)}?`, said13(r), bad.filter((g) => Math.abs(size(g) - size(r)) <= 2).slice(0, 8).map((g) => [said13(g), `${said13(g)} make ${ct(worth13(g))}. ${countOn13(g)}`]), `${said13(r)}. ${countOn13(r)}`);
}
/** "Kai has 3 dimes. How many more dimes make 70¢?" or "Kai has 46¢ in dimes and pennies, with 4 dimes. How many pennies?" */
function coinMore13b(rnd: Rnd, level: Level, pennies: boolean): Question {
  const N = pick(rnd, NAMES);
  if (pennies) {
    const d = int(rnd, 2, 8), p = int(rnd, 2, 9), v = 10 * d + p;
    return numQ(level, `${N} has ${ct(v)} in dimes and pennies. There are ${d} dimes. How many pennies are there?`, p, [[d, `${d} is the number of dimes. ${d} dimes make ${10 * d}¢; the pennies make the rest.`], [v - d, `Take away the value of the dimes, ${10 * d}¢, not ${d}.`],
      [p + 1, `${d} dimes make ${10 * d}¢: count on to ${v}.`], [p - 1, `${d} dimes make ${10 * d}¢: count on to ${v}.`]], `${p}. ${d} dimes make ${10 * d}¢, and ${p} pennies make it ${ct(v)}.`);
  }
  const d = int(rnd, 2, 5), t = int(rnd, d + 2, 9);
  return numQ(level, `${N} has ${d} dimes. How many more dimes make ${ct(10 * t)}?`, t - d, [[t, `${ct(10 * t)} is ${t} dimes, but ${N} has ${d} already: ${t} ${MINUS} ${d}.`], [10 * (t - d), `That is how many cents more. Each dime is 10¢: ${10 * (t - d)}¢ is ${t - d} dimes.`],
    [t - d + 1, `Count on by tens from ${10 * d} to ${10 * t}.`], [t - d - 1, `Count on by tens from ${10 * d} to ${10 * t}.`]], `${t - d}. Count on by tens from ${10 * d}: ${seqOf(10 * d + 10, 10, t - d).join(", ")}.`, {}, 99);
}

// ---- 13-2: buying ----
const TOYS13 = ["kite", "ball", "toy car", "book", "top", "yo-yo", "puzzle", "whistle"];
const enough13 = (d: number) => (d > 0 ? `Yes, ${ct(d)} left` : d < 0 ? `No, ${ct(-d)} more` : "Just enough");
/** "A ball costs 36¢. Do you have enough money?" (the coins in the picture; `big`: the difference is tens). */
function enough13q(rnd: Rnd, level: Level, big: boolean): Question {
  for (;;) {
    const g = group13(rnd, ["d", "p"], 12, 99), have = worth13(g), diff = big ? pick(rnd, [-30, -20, -10, 10, 20, 30]) : pick(rnd, [-8, -6, -5, -4, -3, -2, 2, 3, 4, 5, 6, 8]), cost = have - diff;
    if (cost < 10 || cost > 99) continue;
    const t = pick(rnd, TOYS13), cnt = countOn13(g), why = `You have ${ct(have)}. ${cnt}`;
    const cands = [[enough13(-diff), `${why} ${have > cost ? `${ct(have)} is more than ${ct(cost)}` : `${ct(have)} is less than ${ct(cost)}`}.`], [enough13(0), `${why} That is not ${ct(cost)}.`],
      [enough13(diff > 0 ? diff + 10 : diff - 10), `${why} Count on from ${ct(Math.min(have, cost))} to ${ct(Math.max(have, cost))}.`], [enough13(diff > 0 ? diff - 10 : diff + 10), `${why} Count on from ${ct(Math.min(have, cost))} to ${ct(Math.max(have, cost))}.`]];
    return textQ(level, `A ${t} costs ${ct(cost)}. Do you have enough money?`, enough13(diff), cands, `${enough13(diff)}. ${why} ${diff > 0 ? `${ct(cost)} + ${ct(diff)} = ${ct(have)}` : `${ct(have)} + ${ct(-diff)} = ${ct(cost)}`}.`, { pic: { kind: "coins", list: listOf13(g) } });
  }
}
/** "You have 4 dimes and 6 pennies. Which can you buy?" */
function buy13(rnd: Rnd, level: Level): Question {
  const g = group13(rnd, ["d", "p"], 30, 79), have = worth13(g), [a, b, c, d] = shuffled(rnd, TOYS13);
  const ok = have - int(rnd, 1, 8), no = shuffled(rnd, [have + int(rnd, 1, 4), have + 10, have + int(rnd, 11, 19)]);
  return textQ(level, `You have ${said13(g)}. Which can you buy?`, `a ${a} for ${ct(ok)}`, [[`a ${b} for ${ct(no[0])}`, `You have ${ct(have)}: ${ct(no[0])} is more.`], [`a ${c} for ${ct(no[1])}`, `You have ${ct(have)}: ${ct(no[1])} is more.`], [`a ${d} for ${ct(no[2])}`, `You have ${ct(have)}: ${ct(no[2])} is more.`]],
    `a ${a} for ${ct(ok)}. You have ${ct(have)}: ${countOn13(g)}`);
}
/** "You have 5 dimes and 4 pennies. A kite costs 74¢. How many more dimes do you need?" */
function dimesNeed13(rnd: Rnd, level: Level): Question {
  const d = int(rnd, 2, 6), p = int(rnd, 1, 9), k = int(rnd, 2, 3), have = 10 * d + p, cost = have + 10 * k, t = pick(rnd, TOYS13);
  return numQ(level, `You have ${d} dimes and ${nC(p, "p")}. A ${t} costs ${ct(cost)}. How many more dimes do you need?`, k, [[10 * k, `${10 * k} is the cents you need. Each dime is 10¢.`], [d + k, `${d + k} dimes is the whole price: you have ${d} already.`],
    [k + 1, `Count on by tens from ${ct(have)}: ${seqOf(have + 10, 10, k).join(", ")}.`], [k - 1, `Count on by tens from ${ct(have)}: ${seqOf(have + 10, 10, k).join(", ")}.`]], `${k}. You have ${ct(have)}; count on by tens: ${seqOf(have + 10, 10, k).join(", ")}.`, {}, 99);
}
/** "You have 6 dimes and 8 pennies. You buy a ball for 63¢. How much money is left?" */
function left13(rnd: Rnd, level: Level): Question {
  const d = int(rnd, 3, 8), p = int(rnd, 4, 9), have = 10 * d + p, cost = 10 * d + int(rnd, 1, p - 1), l = have - cost, t = pick(rnd, TOYS13);
  return centsQ(level, `You have ${d} dimes and ${nC(p, "p")}. You buy a ${t} for ${ct(cost)}. How much money is left?`, l, [[l + 10, `You spend all ${d} dimes: only pennies are left. ${ct(have)} ${MINUS} ${ct(cost)}.`], [cost, `${ct(cost)} is the price. What is left: ${ct(have)} ${MINUS} ${ct(cost)}.`],
    [p, `${p} pennies is before you pay. ${ct(have)} ${MINUS} ${ct(cost)}.`], [l + 1, `Count on from ${ct(cost)} to ${ct(have)}.`], [l - 1, `Count on from ${ct(cost)} to ${ct(have)}.`]], `${ct(l)}. Count on from ${ct(cost)} to ${ct(have)}: ${l} more.`);
}

// ---- clocks ----
const nx13 = (h: number) => (h % 12) + 1, pv13 = (h: number) => ((h + 10) % 12) + 1;
const dg13 = (h: number, m: number) => `${h}:${m ? "30" : "00"}`;
const oc13 = (h: number) => `${h} o'clock`;
const wd13 = (h: number, m: number) => (m ? `half past ${W(h)}` : `${W(h)} o'clock`);
const ck13 = (h: number, m: number, quarter = false): CountPic => ({ kind: "clock", hour: h + m / 60, minute: m, ...(quarter ? { nums: "quarter" as const } : {}) });
const dp13 = (h: number, m: number): CountPic => ({ kind: "digital", h, m });
/** Half an hour later (k = 1) or earlier (k = −1), or an hour (k = ±2). */
function add13(h: number, m: number, k: number): [number, number] {
  let t = (h % 12) * 2 + m / 30 + k; t = ((t % 24) + 24) % 24;
  const hh = Math.floor(t / 2); return [hh === 0 ? 12 : hh, (t % 2) * 30];
}
const HOW13 = "The short hand shows the hour; the long hand shows the minutes: at the 12 it is o'clock, at the 6 it is half past.";
const HALF13 = "At half past, the short hand is halfway between two numbers: the hour is the number it has passed.";
/** "Which clock shows 7:30?" (picture answers): the right clock, a clock an hour off, half an hour off, and a trap. */
function pickClock13(rnd: Rnd, level: Level, h: number, m: number, say: string, quarter: boolean, digital = false): Question {
  const pic = (a: number, b: number) => (digital ? dp13(a, b) : ck13(a, b, quarter)), opt: [string, CountPic, string][] = [];
  const near = shuffled(rnd, [add13(h, m, 2), add13(h, m, -2), add13(h, m, m ? -1 : 1), add13(h, m, m ? 1 : -1)]);
  if (!digital && m === 30) opt.push([`short hand on the ${h}`, { kind: "clock", hour: h, minute: 30, ...(quarter ? { nums: "quarter" as const } : {}) }, `The long hand is right, but at half past ${W(h)} the short hand is halfway between ${h} and ${nx13(h)}.`]);
  if (!digital && m === 0 && h !== 12) opt.push([`hands swapped`, { kind: "clock", hour: 12, minute: h * 5, ...(quarter ? { nums: "quarter" as const } : {}) }, `There the short hand is at 12 and the long hand at ${h}: the hands are swapped. ${HOW13}`]);
  for (const [a, b] of near) opt.push([dg13(a, b), pic(a, b), `That shows ${dg13(a, b)}, ${wd13(a, b)}. ${digital ? "" : HOW13}`.trim()]);
  const wrong = opt.slice(0, 3), right = dg13(h, m);
  return make(level, say, right, wrong.map(([o, , w]) => [o, w]), `${right}. ${digital ? `It reads ${wd13(h, m)}.` : m ? `The long hand is at the 6 and the short hand between ${h} and ${nx13(h)}.` : `The long hand is at the 12 and the short hand at the ${h}.`}`,
    { optionPics: Object.fromEntries([[right, pic(h, m)], ...wrong.map(([o, p]) => [o, p])]), shuffle: true });
}
/** "What time is it?" with a clock face; the answer written as `form`: "7 o'clock", "seven o'clock" or "7:00". */
function readClock13(rnd: Rnd, level: Level, h: number, m: number, form: "oc" | "word" | "digit", quarter: boolean, q = "What time is it?"): Question {
  const f = (a: number, b: number) => (form === "digit" ? dg13(a, b) : form === "word" ? wd13(a, b) : b ? `half past ${a}` : oc13(a)), r = f(h, m);
  const cands: string[][] = [], hourOff = shuffled(rnd, [pv13(h), nx13(h)]);
  if (m === 0 && h !== 12) cands.push([f(12, 0), `12 is where the long hand points. The short hand shows the hour: ${h}.`]);
  if (m === 30) cands.push([f(nx13(h), 30), `The short hand has not reached ${nx13(h)} yet. ${HALF13}`], [f(h, 0), `The long hand is at the 6, not the 12: it is half past.`]);
  if (m === 0) cands.push([f(h, 30), `The long hand is at the 12, not the 6: it is o'clock.`]);
  if (form === "digit" && m === 0 && h !== 12) cands.push([`${h}:12`, `The long hand at the 12 means :00 minutes.`]);
  if (form === "digit" && m === 30) cands.push([`${h}:06`, `The long hand at the 6 means 30 minutes: ${h}:30.`]);
  for (const x of hourOff) cands.push([f(x, m), `The short hand points ${m ? `past ${h}` : `at ${h}`}, not ${x}. ${HOW13}`]);
  return textQ(level, q, r, cands, `${r}. ${m ? `The long hand is at the 6, and the short hand has passed the ${h}.` : `The long hand is at the 12, and the short hand at the ${h}.`}`, { pic: ck13(h, m, quarter) });
}
const hour13 = (rnd: Rnd) => int(rnd, 1, 12);

// ---- 13-3: the two hands ----
/** "Which hand shows the hour?" / "At 3 o'clock, which hand points to the 12?" */
function hands13(rnd: Rnd, level: Level): Question {
  const h = int(rnd, 1, 11), long = rnd() < 0.5;
  const q = long ? `At ${oc13(h)}, which hand points to the 12?` : `At ${oc13(h)}, which hand points to the ${h}?`, r = long ? "the long hand" : "the short hand";
  return textQ(level, q, r, [[long ? "the short hand" : "the long hand", HOW13], ["both hands", `The hands point to different numbers at ${oc13(h)}. ${HOW13}`], ["no hand", `One hand points there. ${HOW13}`]], `${r}. ${HOW13}`);
}
/** "The long hand is missing. The clock shows 5 o'clock. Where does the long hand point?" (and the short hand). */
function missingHand13(rnd: Rnd, level: Level, hide: "hour" | "minute", m: number): Question {
  const h = int(rnd, 1, 11), [nm, other] = hide === "minute" ? ["long", "short"] : ["short", "long"], t = m ? `half past ${h}` : oc13(h);
  const r = hide === "minute" ? (m ? "to the 6" : "to the 12") : m ? `between ${h} and ${nx13(h)}` : `to the ${h}`;
  const cands: string[][] = hide === "minute"
    ? [[`to the ${h}`, `The ${other} hand shows the hour. At ${t}, the long hand points ${r}.`], [m ? "to the 12" : "to the 6", `At ${m ? "o'clock" : "half past"} the long hand points ${m ? "to the 12" : "to the 6"}. At ${t}, ${r}.`], [`to the ${nx13(h)}`, HOW13], [`to the ${m ? 9 : 3}`, HOW13]]
    : [[m ? `between ${pv13(h)} and ${h}` : `to the ${nx13(h)}`, m ? `${HALF13} At ${t}, ${r}.` : `The short hand points to the hour: at ${t}, ${r}.`], [m ? `to the ${h}` : "to the 12", m ? `${HALF13}` : `The long hand points to the 12. The short hand shows the hour: ${h}.`], [m ? `to the ${nx13(h)}` : `to the ${pv13(h)}`, `${HOW13} At ${t}, ${r}.`], ["to the 6", `${HOW13} At ${t}, ${r}.`]];
  return textQ(level, `The ${nm} hand is missing. The clock shows ${t}. Where does the ${nm} hand point?`, r, cands, `${r}. ${hide === "minute" ? HOW13 : m ? HALF13 : `The short hand shows the hour: ${h}.`}`,
    { pic: { kind: "clock", hour: h + m / 60, minute: m, hide } });
}
/** "The short hand points to 8 and the long hand points to 12. What time is it?" */
function handsSaid13(rnd: Rnd, level: Level): Question {
  const h = int(rnd, 1, 11), r = oc13(h);
  return textQ(level, `The short hand points to ${h} and the long hand points to 12. What time is it?`, r, [[oc13(12), `12 is where the long hand points. The short hand shows the hour.`], [`half past ${h}`, `At half past, the long hand points to 6, not 12.`],
    [oc13(nx13(h)), `The short hand points to ${h}: it is ${r}.`], [oc13(pv13(h)), `The short hand points to ${h}: it is ${r}.`]], `${r}. The short hand shows the hour.`);
}

// ---- 13-3: everyday events ----
const EV13: [string, number, string][] = [["eat breakfast", 7, "in the morning"], ["go to school", 8, "in the morning"], ["eat lunch", 12, "in the middle of the day"], ["come home from school", 3, "in the afternoon"], ["eat dinner", 6, "in the evening"], ["go to bed", 8, "at night"]];
const evT = (e: [string, number, string]) => `${oc13(e[1])} ${e[2]}`;
/** "What do you most likely do at 7 o'clock in the morning?" */
function evWhat13(rnd: Rnd, level: Level): Question {
  const [e, ...o] = shuffled(rnd, EV13).filter((x, i, l) => i === 0 || evT(x) !== evT(l[0]));
  return textQ(level, `What do you most likely do at ${evT(e)}?`, e[0], o.map((x) => [x[0], `Most children ${x[0]} at about ${evT(x)}.`]), `${e[0]}. Most children ${e[0]} at about ${evT(e)}.`);
}
/** "When do most children eat breakfast?" */
function evWhen13(rnd: Rnd, level: Level): Question {
  const e = pick(rnd, EV13), other = e[2] === "in the morning" ? "in the evening" : e[2] === "in the middle of the day" ? "at night" : "in the morning";
  const cands = [[`${oc13(e[1])} ${other}`, `${cap(other)} is not the time to ${e[0]}: most children ${e[0]} ${e[2]}.`], ...shuffled(rnd, EV13.filter((x) => evT(x) !== evT(e))).map((x) => [evT(x), `That is when most children ${x[0]}.`])];
  return textQ(level, `When do most children ${e[0]}?`, evT(e), cands, `${evT(e)}.`);
}
/** "Sam eats dinner at the time on the clock. What time is it?" */
function evClock13(rnd: Rnd, level: Level): Question {
  const e = pick(rnd, EV13), N = pick(rnd, NAMES), what = e[0].replace("eat ", "eats ").replace("go to ", "goes to ").replace("come home", "comes home");
  return readClock13(rnd, level, e[1], 0, "word", false, `${N} ${what} at the time on the clock. What time is it?`);
}
/** "What does Kai do first in the day?" (three events and their times) / "Which happens between …?" */
function evOrder13(rnd: Rnd, level: Level, between: boolean): Question {
  const N = pick(rnd, NAMES);
  if (between) {
    const i = int(rnd, 0, 3), [a, mid, c] = [EV13[i], EV13[i + 1], EV13[i + 2]], at = (x: [string, number, string]) => `${x[0]} at ${evT(x)}`;
    return textQ(level, `${N} does these in a day: ${at(a)}, and ${at(c)}. What does ${N} most likely do in between?`, mid[0], shuffled(rnd, EV13.filter((_, j) => j < i || j > i + 2)).map((x) => [x[0], `Most children ${x[0]} at about ${evT(x)}: that is not between ${evT(a)} and ${evT(c)}.`]),
      `${mid[0]}. Most children ${mid[0]} at about ${evT(mid)}, between ${evT(a)} and ${evT(c)}.`);
  }
  const l = shuffled(rnd, [0, 2, 4, 5].map((i) => EV13[i])).slice(0, 3), byDay = [...l].sort((a, b) => EV13.indexOf(a) - EV13.indexOf(b));
  const ask = rnd() < 0.5 ? "first" : "last", r = ask === "first" ? byDay[0] : byDay[2];
  return textQ(level, `${N} does these: ${l.map((x) => `${x[0]} at ${evT(x)}`).join("; ")}. What does ${N} do ${ask} in the day?`, r[0], [...l.filter((x) => x !== r).map((x) => [x[0], `The day goes: ${byDay.map((y) => y[0]).join(", ")}.`]), ["all at the same time", `The times are not the same: ${l.map((x) => evT(x)).join(", ")}.`]],
    `${r[0]}. The day goes: ${byDay.map((y) => `${y[0]} (${evT(y)})`).join(", ")}.`);
}

// ---- later, earlier and patterns ----
/** "The clock shows 11 o'clock. What time will it be 1 hour later?" (or half an hour; earlier). */
function later13(rnd: Rnd, level: Level, h: number, m: number, k: number, form: "word" | "digit", withPic: boolean): Question {
  const [a, b] = add13(h, m, k), f = form === "digit" ? dg13 : wd13, how = Math.abs(k) === 2 ? "1 hour" : "half an hour", dir = k > 0 ? "later" : "earlier";
  void rnd;
  const ask = `What time ${k > 0 ? "will it be" : "was it"} ${how} ${k > 0 ? "later" : "before"}?`, q = withPic ? `Look at the clock. ${ask}` : `It is ${f(h, m)}. ${ask}`;
  void dir;
  const back = add13(h, m, -k), other = add13(h, m, k > 0 ? 3 - Math.abs(k) : Math.abs(k) - 3), more = add13(h, m, 2 * k);
  return textQ(level, q, f(a, b), [[f(back[0], back[1]), `That is ${how} the other way. ${cap(how)} ${k > 0 ? "later" : "earlier"}: ${f(a, b)}.`], [f(other[0], other[1]), `${Math.abs(k) === 2 ? "1 hour: the short hand moves on one number, and the long hand goes all the way round." : "Half an hour: the long hand goes halfway round."}`],
    [f(more[0], more[1]), `That is twice as much. ${cap(how)} ${k > 0 ? "later" : "earlier"}: ${f(a, b)}.`], [f(h, m), `That is the time now. ${cap(how)} ${k > 0 ? "later" : "earlier"}: ${f(a, b)}.`]], `${f(a, b)}. ${cap(how)} ${k > 0 ? "after" : "before"} ${f(h, m)}.`, withPic ? { pic: ck13(h, m) } : {});
}
/** "Which is the same time as 8 o'clock?" / "half past 8"? */
function same13(rnd: Rnd, level: Level, m: number): Question {
  const h = int(rnd, 1, 12), w = m ? `half past ${h}` : oc13(h), r = dg13(h, m);
  const cands = m ? [[`${h}:06`, "Half past means 30 minutes: the long hand at the 6 is :30."], [`${nx13(h)}:30`, `Half past ${h} is after ${h}:00 and before ${nx13(h)}:00.`], [`${h}:00`, `${h}:00 is ${oc13(h)}. Half past adds 30 minutes.`], [`${h}:50`, "Half past means 30 minutes."]]
    : [[`${h}:12`, `${oc13(h)} means 0 minutes: ${h}:00.`], [`12:${String(h).padStart(2, "0")}`, `The hour comes first: ${h}:00.`], [`${nx13(h)}:00`, `That is ${oc13(nx13(h))}.`], [`${h}:30`, `${h}:30 is half past ${h}.`]];
  return textQ(level, `Which is the same time as ${w}?`, r, shuffled(rnd, cands), `${r}. ${m ? "Half past means 30 minutes after the hour." : "O'clock means 0 minutes after the hour."}`);
}
/** "1:00, 2:00, 3:00, ___" (a step of an hour or half an hour, forward or back; `gap`: the missing time in the middle). */
function pattern13(rnd: Rnd, level: Level, step: number, gap: boolean, words = false): Question {
  const h0 = int(rnd, 1, 12), m0 = rnd() < 0.5 ? 30 : 0, l = [0, 1, 2, 3].map((i) => add13(h0, m0, step * i)), f = words ? wd13 : dg13, at = gap ? 2 : 3;
  const shown = l.map(([a, b], i) => (i === at ? "___" : f(a, b))).join(", "), [rh, rm] = l[at];
  const how = `Each time is ${Math.abs(step) === 2 ? "1 hour" : "half an hour"} ${step > 0 ? "later" : "earlier"} than the one before.`;
  const w1 = add13(rh, rm, step), w2 = add13(rh, rm, -step), w3 = add13(rh, rm, step > 0 ? 3 - Math.abs(step) : Math.abs(step) - 3);
  const cands = [[f(w1[0], w1[1]), how], [f(w2[0], w2[1]), how], [f(w3[0], w3[1]), how]];
  if (!words && rh === 1 && rm === 0 && step > 0) cands.unshift(["13:00", "After 12 o'clock comes 1 o'clock."]);
  return textQ(level, `What time is missing? ${shown}`, f(rh, rm), cands, `${f(rh, rm)}. ${how}`);
}
/** "The short hand is between 7 and 8. The long hand points to the 6. What time is it?" / "It is after 5:00 and before 6:00 …" */
function clue13(rnd: Rnd, level: Level, after: boolean): Question {
  const h = int(rnd, 1, 12), r = dg13(h, 30);
  const q = after ? `It is after ${dg13(h, 0)} and before ${dg13(nx13(h), 0)}. The long hand points to the 6. What time is it?` : `The short hand is between ${h} and ${nx13(h)}. The long hand points to the 6. What time is it?`;
  return textQ(level, q, r, [[dg13(nx13(h), 30), `${HALF13} It has passed ${h}, not ${nx13(h)}.`], [dg13(h, 0), "The long hand at the 6 means half past, not o'clock."], [dg13(pv13(h), 30), `${HALF13} The short hand has passed ${h}.`], [`${h}:06`, "The long hand at the 6 means 30 minutes."]],
    `${r}. ${HALF13}`);
}
/** "Kai's clock shows 3:30. Mei's clock shows 4:00. How much later is Mei's clock?" */
function howMuch13(rnd: Rnd, level: Level, story: boolean): Question {
  const [A, B] = shuffled(rnd, NAMES), h = int(rnd, 1, 11), m = pick(rnd, [0, 30]), k = pick(rnd, [1, 2]), [h2, m2] = add13(h, m, k), r = k === 2 ? "1 hour" : "half an hour";
  const q = story ? `${A} starts reading at ${dg13(h, m)} and stops at ${dg13(h2, m2)}. How long does ${A} read?` : `${A}'s clock shows ${dg13(h, m)}. ${B}'s clock shows ${dg13(h2, m2)}. How much later is ${B}'s clock?`;
  return textQ(level, q, r, [[k === 2 ? "half an hour" : "1 hour", `From ${dg13(h, m)} to ${dg13(h2, m2)} the long hand goes ${k === 2 ? "all the way round" : "halfway round"}.`], ["30 hours", "30 is the minutes: 30 minutes is half an hour."], ["2 hours", `From ${dg13(h, m)} to ${dg13(h2, m2)} is ${r}.`]],
    `${r}. From ${dg13(h, m)} to ${dg13(h2, m2)}: the long hand goes ${k === 2 ? "all the way round once" : "halfway round"}.`);
}
/** "The class starts at 9:00. Mei gets there at 8:30. Is Mei early or late?" */
function early13(rnd: Rnd, level: Level): Question {
  const N = pick(rnd, NAMES), h = int(rnd, 2, 11), m = pick(rnd, [0, 30]), k = pick(rnd, [-2, -1, 1, 2]), [h2, m2] = add13(h, m, k), by = Math.abs(k) === 2 ? "1 hour" : "half an hour", ev = pick(rnd, ["The class", "The movie", "The game", "The party"]);
  const r = `${k < 0 ? "early" : "late"} by ${by}`, wrongBy = Math.abs(k) === 2 ? "half an hour" : "1 hour";
  return textQ(level, `${ev} starts at ${dg13(h, m)}. ${N} gets there at ${dg13(h2, m2)}. Is ${N} early or late?`, r, [[`${k < 0 ? "late" : "early"} by ${by}`, `${dg13(h2, m2)} is ${k < 0 ? "before" : "after"} ${dg13(h, m)}.`], [`${k < 0 ? "early" : "late"} by ${wrongBy}`, `From ${k < 0 ? dg13(h2, m2) : dg13(h, m)} to ${k < 0 ? dg13(h, m) : dg13(h2, m2)} is ${by}.`],
    ["on time", `${dg13(h2, m2)} is not ${dg13(h, m)}.`]], `${r}. ${dg13(h2, m2)} is ${by} ${k < 0 ? "before" : "after"} ${dg13(h, m)}.`);
}
/** "The movie starts at 4:00. It lasts 1 hour. When does it end?" */
function ends13(rnd: Rnd, level: Level): Question {
  const h = int(rnd, 1, 11), m = pick(rnd, [0, 30]), k = pick(rnd, [1, 2]), [h2, m2] = add13(h, m, k), how = k === 2 ? "1 hour" : "half an hour", ev = pick(rnd, ["movie", "game", "party", "class"]);
  const w1 = add13(h, m, 3 - k), w2 = add13(h, m, -k);
  return textQ(level, `The ${ev} starts at ${dg13(h, m)}. It lasts ${how}. When does it end?`, dg13(h2, m2), [[dg13(w1[0], w1[1]), `It lasts ${how}, not ${k === 2 ? "half an hour" : "1 hour"}.`], [dg13(w2[0], w2[1]), `It ends ${how} later, not earlier.`], [dg13(h, m), `That is when it starts. It ends ${how} later.`]],
    `${dg13(h2, m2)}. ${cap(how)} after ${dg13(h, m)}.`);
}
/** "Which clock shows the latest time?" (picture answers). */
function latest13(rnd: Rnd, level: Level, half: boolean): Question {
  const start = int(rnd, 1, 8), steps = shuffled(rnd, half ? [0, 1, 2, 3, 4, 5] : [0, 2, 4, 6]).slice(0, 4), ts = steps.map((k) => add13(start, 0, k)), late = rnd() < 0.5;
  const order = [...ts].sort((a, b) => (a[0] % 12) * 2 + a[1] / 30 - ((b[0] % 12) * 2 + b[1] / 30)), r = late ? order[3] : order[0];
  const nm = (t: number[]) => dg13(t[0], t[1]);
  return make(level, `Which clock shows the ${late ? "latest" : "earliest"} time?`, nm(r), ts.filter((t) => t !== r).map((t) => [nm(t), `That shows ${nm(t)}. In order: ${order.map(nm).join(", ")}.`]),
    `${nm(r)}. In order: ${order.map(nm).join(", ")}.`, { optionPics: Object.fromEntries(ts.map((t) => [nm(t), ck13(t[0], t[1])])), shuffle: true });
}
/** "Which digital clock shows the same time?" (a clock face in the question, digital clocks to pick; or the other way). */
function match13(rnd: Rnd, level: Level, h: number, m: number, faceAsked: boolean, quarter: boolean): Question {
  return faceAsked
    ? { ...pickClock13(rnd, level, h, m, "Which digital clock shows the same time as this clock?", false, true), pic: ck13(h, m, quarter) }
    : { ...pickClock13(rnd, level, h, m, "Which clock shows the same time as this digital clock?", quarter), pic: dp13(h, m) };
}
/** "What time does this digital clock show?" (words). */
function readDigital13(rnd: Rnd, level: Level, h: number, m: number): Question {
  const r = wd13(h, m);
  return textQ(level, "What time does this digital clock show?", r, shuffled(rnd, [[wd13(h, 30 - m), m ? ":30 means half past." : ":00 means o'clock."], [wd13(nx13(h), m), `The hour is the number before the dots: ${h}.`], [wd13(pv13(h), m), `The hour is the number before the dots: ${h}.`],
    ...(m ? [[`thirty past ${W(nx13(h))}`, `The hour is ${h}: half past ${W(h)}.`]] : [])]), `${r}. The number before the dots is the hour; ${m ? ":30 is half past" : ":00 is o'clock"}.`, { pic: dp13(h, m) });
}
const hm13 = (rnd: Rnd, half: boolean): [number, number] => [hour13(rnd), half ? 30 : 0];
/** "Which clock shows 7 o'clock?" (the time said as `form`). */
const pc13 = (rnd: Rnd, level: Level, h: number, m: number, quarter: boolean, form: "oc" | "word" | "digit") =>
  pickClock13(rnd, level, h, m, `Which clock shows ${form === "digit" ? dg13(h, m) : form === "word" ? wd13(h, m) : m ? `half past ${h}` : oc13(h)}?`, quarter);

const T13 = {
  coins: (rnd: Rnd): Question[] => [coinName13(rnd, "easy"), coinValue13(rnd, "easy"), coinMore13(rnd, "medium"), coinMake13(rnd, "medium"), coinSame13(rnd, "hard"), coinWho13(rnd, "hard")],
  pennyDime: (rnd: Rnd): Question[] => [coinCount13(rnd, "easy", ["d", "p"], false, 12, 49), coinCount13(rnd, "easy", ["d", "p"], false, 21, 59), coinCount13(rnd, "medium", ["d", "p"], true, 30, 79),
    coinWords13(rnd, "medium", ["d", "p"], 30, 89), coinWhich13(rnd, "hard", ["d", "p"], 40, 99), coinMore13b(rnd, "hard", rnd() < 0.5)],
  nickels: (rnd: Rnd): Question[] => [coinCount13(rnd, "easy", ["n"], false, 15, 45), coinCount13(rnd, "easy", ["d", "n"], false, 20, 60), coinCount13(rnd, "medium", ["d", "n", "p"], false, 25, 80),
    coinWords13(rnd, "medium", ["d", "n", "p"], 25, 80), coinCount13(rnd, "hard", ["d", "n", "p"], true, 40, 99), coinWhich13(rnd, "hard", ["d", "n", "p"], 30, 70)],
  buy: (rnd: Rnd): Question[] => [enough13q(rnd, "easy", true), enough13q(rnd, "easy", true), enough13q(rnd, "medium", false), buy13(rnd, "medium"), dimesNeed13(rnd, "hard"), left13(rnd, "hard")],
  hands: (rnd: Rnd): Question[] => [readClock13(rnd, "easy", int(rnd, 1, 11), 0, "oc", false), hands13(rnd, "easy"), missingHand13(rnd, "medium", "minute", 0), missingHand13(rnd, "medium", "hour", 0),
    pc13(rnd, "hard", int(rnd, 1, 11), 0, false, "oc"), handsSaid13(rnd, "hard")],
  events: (rnd: Rnd): Question[] => [evWhat13(rnd, "easy"), evWhen13(rnd, "easy"), evClock13(rnd, "medium"), evOrder13(rnd, "medium", false), evOrder13(rnd, "hard", true), later13(rnd, "hard", int(rnd, 1, 12), 0, 2, "word", false)],
  hourWords: (rnd: Rnd): Question[] => [readClock13(rnd, "easy", int(rnd, 1, 11), 0, "word", false), pc13(rnd, "easy", int(rnd, 1, 11), 0, false, "word"), readClock13(rnd, "medium", int(rnd, 1, 12), 0, "word", true),
    pc13(rnd, "medium", int(rnd, 1, 11), 0, true, "word"), later13(rnd, "hard", hour13(rnd), 0, 2, "word", true), later13(rnd, "hard", hour13(rnd), 0, -2, "word", true)],
  hourWrite: (rnd: Rnd): Question[] => [readClock13(rnd, "easy", int(rnd, 1, 11), 0, "digit", false, "What time is it? Write it."), readClock13(rnd, "easy", int(rnd, 1, 11), 0, "digit", false, "What time is it? Write it."), same13(rnd, "medium", 0),
    readClock13(rnd, "medium", int(rnd, 1, 12), 0, "digit", true, "What time is it? Write it."), later13(rnd, "hard", hour13(rnd), 0, 2, "digit", true), handsSaid13(rnd, "hard")],
  hourMatch: (rnd: Rnd): Question[] => { const t = () => [int(rnd, 1, 11), 0] as [number, number];
    return [pc13(rnd, "easy", ...t(), false, "digit"), pc13(rnd, "easy", ...t(), false, "digit"), pc13(rnd, "medium", ...t(), true, "digit"), readClock13(rnd, "medium", int(rnd, 1, 12), 0, "digit", true, "What time is it? Write it."),
      later13(rnd, "hard", hour13(rnd), 0, 2, "digit", false), later13(rnd, "hard", hour13(rnd), 0, -2, "digit", false)]; },
  hourDigital: (rnd: Rnd): Question[] => [match13(rnd, "easy", int(rnd, 1, 11), 0, false, false), match13(rnd, "easy", int(rnd, 1, 11), 0, true, false), readDigital13(rnd, "medium", hour13(rnd), 0),
    match13(rnd, "medium", int(rnd, 1, 11), 0, false, true), match13(rnd, "hard", int(rnd, 1, 12), 0, true, true), same13(rnd, "hard", 0)],
  halfWrite: (rnd: Rnd): Question[] => [readClock13(rnd, "easy", hour13(rnd), 30, "digit", false, "What time is it? Write it."), readClock13(rnd, "easy", hour13(rnd), 30, "digit", false, "What time is it? Write it."), same13(rnd, "medium", 30),
    missingHand13(rnd, "medium", "minute", 30), missingHand13(rnd, "hard", "hour", 30), readClock13(rnd, "hard", hour13(rnd), 30, "digit", true, "What time is it? Write it.")],
  halfDigital: (rnd: Rnd): Question[] => [match13(rnd, "easy", ...hm13(rnd, true), false, false), match13(rnd, "easy", ...hm13(rnd, true), true, false), readDigital13(rnd, "medium", hour13(rnd), 30),
    match13(rnd, "medium", ...hm13(rnd, rnd() < 0.5), false, false), match13(rnd, "hard", ...hm13(rnd, true), false, true), match13(rnd, "hard", ...hm13(rnd, true), true, true)],
  timeStories: (rnd: Rnd): Question[] => [ends13(rnd, "easy"), ends13(rnd, "easy"), howMuch13(rnd, "medium", true), early13(rnd, "medium"), early13(rnd, "hard"), howMuch13(rnd, "hard", false)],
  halfWords: (rnd: Rnd): Question[] => [readClock13(rnd, "easy", hour13(rnd), 30, "word", false), pc13(rnd, "easy", hour13(rnd), 30, false, "word"), readClock13(rnd, "medium", hour13(rnd), 30, "word", true),
    pc13(rnd, "medium", hour13(rnd), 30, true, "word"), later13(rnd, "hard", hour13(rnd), 30, 1, "word", true), later13(rnd, "hard", hour13(rnd), 0, -1, "word", true)],
  digitalWords: (rnd: Rnd): Question[] => [readDigital13(rnd, "easy", hour13(rnd), 30), readDigital13(rnd, "easy", hour13(rnd), 0), match13(rnd, "medium", ...hm13(rnd, true), true, false), same13(rnd, "medium", 30),
    pattern13(rnd, "hard", 1, false), later13(rnd, "hard", hour13(rnd), 30, -1, "digit", false)],
  halfMatch: (rnd: Rnd): Question[] => [pc13(rnd, "easy", hour13(rnd), 30, false, "digit"), pc13(rnd, "easy", hour13(rnd), 30, false, "oc"), pc13(rnd, "medium", hour13(rnd), 30, true, "digit"), readClock13(rnd, "medium", hour13(rnd), 30, "oc", true),
    clue13(rnd, "hard", false), later13(rnd, "hard", hour13(rnd), 30, 1, "digit", true)],
  compare: (rnd: Rnd): Question[] => [latest13(rnd, "easy", false), latest13(rnd, "easy", false), latest13(rnd, "medium", true), clue13(rnd, "medium", false), clue13(rnd, "hard", true), howMuch13(rnd, "hard", false)],
  patterns: (rnd: Rnd): Question[] => [pattern13(rnd, "easy", 2, false), pattern13(rnd, "easy", 1, false), pattern13(rnd, "medium", -2, false), pattern13(rnd, "medium", 2, true), pattern13(rnd, "hard", -1, true), pattern13(rnd, "hard", 1, false, true)],
};
const COINS13I: IntroPart = { heading: "Coins", text: "A penny is worth 1 cent (1¢), a nickel 5¢, a dime 10¢ and a quarter 25¢. The size does not tell the value: the dime is the smallest silver coin, but it is worth more than a nickel or a penny." };
const COUNT13: IntroPart = { heading: "Counting coins", text: "Put the coins with the biggest values first. Count the dimes by tens, then the nickels by fives, then the pennies by ones, and write ¢ after the number. Dimes are like tens and pennies like ones." };
const BUY13: IntroPart = { heading: "Buying", text: "Count your money first. If it is more than the price, you can buy and some is left; if it is less, you need more. Count on from the smaller amount to the bigger one to find how much." };
const HANDS13: IntroPart = { heading: "The two hands", text: "The short hand shows the hour. The long hand shows the minutes. When the long hand points to the 12, it is o'clock: the hour is the number the short hand points to." };
const DAY13: IntroPart = { heading: "Times in a day", text: "The same hour comes twice a day: in the morning or afternoon, and in the evening or night. Breakfast is in the morning, dinner in the evening, and bed at night." };
const WRITE13: IntroPart = { heading: "Writing the time", text: "Write the hour, two dots, then the minutes: o'clock is :00 and half past is :30. A digital clock shows the time this way. One hour later, the short hand moves on one number and the long hand goes all the way round." };
const HALF13I: IntroPart = { heading: "Half past", text: "Half an hour after o'clock, the long hand points to the 6 and the short hand is halfway to the next number. Half past is written :30. Read the hour from the number the short hand has passed." };
const STORY13: IntroPart = { heading: "Time stories", text: "From o'clock to half past is half an hour; from one o'clock to the next is 1 hour. Later means after, earlier means before. Before the start time you are early; after it, late." };
const PATTERN13: IntroPart = { heading: "Comparing times and patterns", text: "A later time is further on in the day. In a pattern, find how much each time moves on: 1 hour or half an hour. After 12 o'clock comes 1 o'clock." };
const I13 = {
  coins: [COINS13I, ex("A quarter and a dime together are worth **35¢**.")],
  pennyDime: [COUNT13, ex("A quarter and 2 dimes: 25, 35, 45. That is **45¢**.")],
  nickels: [COUNT13, ex("A quarter, 2 nickels and a penny: 25, 30, 35, 36. That is **36¢**.")],
  buy: [BUY13, ex("You have a quarter and 2 nickels (35¢). A pen costs 40¢: you need **5¢** more.")],
  hands: [HANDS13, ex("At midnight both hands point **up**, to the 12.")],
  events: [DAY13, ex("At 9 o'clock in the evening most children are **asleep**.")],
  hourWords: [HANDS13, WRITE13, ex("The short hand at 2 and the long hand at the 12: **two o'clock**.")],
  hourWrite: [HANDS13, WRITE13, ex("Ten o'clock is written **10:00**.")],
  hourMatch: [HANDS13, WRITE13, ex("The short hand at 10 and the long hand at the 12 shows **10:00**.")],
  hourDigital: [HANDS13, WRITE13, ex("A digital clock showing 11:00 and a clock face with the short hand at the 11 show the **same** time.")],
  halfWrite: [HALF13I, ex("The short hand between 10 and 11, the long hand at the 6: **10:30**.")],
  halfDigital: [HALF13I, WRITE13, ex("A digital clock showing 10:30: the clock face has the long hand at the **6**.")],
  timeStories: [STORY13, ex("A walk from 10:00 to 10:30 takes **half an hour**.")],
  halfWords: [HALF13I, ex("10:30 is said **half past ten**.")],
  digitalWords: [HALF13I, WRITE13, ex("A digital clock showing 10:00 says **ten o'clock**.")],
  halfMatch: [HALF13I, ex("At half past ten the short hand is between **10 and 11**.")],
  compare: [PATTERN13, HALF13I, ex("10:30 is **later** than 10:00 and earlier than 11:00.")],
  patterns: [PATTERN13, ex("11:00, 11:30, 12:00, **12:30**.")],
};

// ==== Topic 14: Reason with Shapes and Their Attributes (owner, 3 Dec 2026, at Topic 12: generators, like Kindergarten).
// Kindergarten Topics 12 and 13 name the shapes, count the sides, corners and faces of the usual ones and put 2 to 6
// pieces together. Grade 1 reasons: any shape drawn on dot paper (long, thin, turned, with a corner pushed in), what
// makes a shape a triangle and what never does (its colour, size, turn), open and closed, sorting rules and the shape
// that does not belong, square corners and equal sides counted on the dots, shapes built from pieces that are built from
// pieces, solid shapes compared with numbers (how many more edges), turned solids, towers of solids and Venn diagrams ====
type Pt14 = [number, number];
type S14 = { pts: Pt14[]; open?: boolean; curve?: boolean; hi?: number };
const COL14 = ["blue", "green", "orange", "yellow", "pink", "purple"];
const a14 = (w: string) => (/^[aeiou]/.test(w) ? `an ${w}` : `a ${w}`);
const pl14 = (w: string) => (w === "rhombus" ? "rhombuses" : w === "dice" ? "dice" : `${w}s`);
/** Closed shapes on the grid (x to the right, y down), corner by corner. */
const SH14: Pt14[][] = [
  [[0, 0], [0, 3], [3, 3]], [[0, 0], [0, 2], [4, 2]], [[2, 0], [0, 3], [4, 3]], [[1, 0], [0, 3], [4, 3]], [[0, 0], [4, 1], [1, 3]], [[0, 0], [3, 1], [0, 3]], [[2, 0], [4, 2], [0, 2]], [[0, 0], [0, 3], [4, 3]], [[3, 0], [4, 3], [0, 2]],
  [[0, 0], [2, 0], [2, 2], [0, 2]], [[0, 0], [3, 0], [3, 3], [0, 3]], [[1, 0], [2, 1], [1, 2], [0, 1]], [[2, 0], [3, 2], [1, 3], [0, 1]],
  [[0, 0], [3, 0], [3, 2], [0, 2]], [[0, 0], [4, 0], [4, 2], [0, 2]], [[0, 0], [4, 0], [4, 1], [0, 1]], [[0, 0], [2, 0], [2, 3], [0, 3]], [[1, 0], [3, 2], [2, 3], [0, 1]],
  [[0, 1], [2, 0], [4, 1], [2, 2]], [[1, 0], [2, 2], [1, 4], [0, 2]], [[1, 0], [3, 0], [4, 2], [0, 2]], [[0, 0], [2, 0], [4, 2], [0, 2]], [[0, 0], [3, 0], [3, 2], [1, 2]],
  [[1, 0], [4, 0], [3, 2], [0, 2]], [[2, 0], [3, 1], [2, 4], [1, 1]], [[0, 0], [3, 1], [4, 3], [1, 3]], [[0, 0], [3, 0], [2, 2], [0, 3]],
  [[2, 0], [4, 2], [4, 4], [0, 4], [0, 2]], [[0, 0], [3, 0], [3, 3], [1, 3], [0, 2]], [[2, 0], [4, 1], [3, 3], [1, 3], [0, 1]], [[1, 0], [3, 0], [4, 2], [2, 3], [0, 2]], [[0, 0], [4, 0], [4, 3], [2, 1], [0, 3]], [[0, 1], [2, 0], [4, 1], [3, 3], [1, 3]],
  [[1, 0], [3, 0], [4, 1], [3, 2], [1, 2], [0, 1]], [[1, 0], [3, 0], [4, 2], [3, 4], [1, 4], [0, 2]], [[0, 0], [2, 0], [2, 2], [4, 2], [4, 4], [0, 4]], [[0, 0], [3, 0], [4, 2], [3, 4], [0, 4], [1, 2]], [[0, 1], [2, 0], [4, 1], [4, 3], [2, 4], [0, 3]], [[0, 0], [2, 0], [3, 1], [3, 3], [1, 3], [0, 2]],
  [[1, 0], [3, 0], [4, 1], [4, 3], [2, 4], [0, 3], [0, 1]], [[0, 1], [2, 1], [2, 0], [4, 2], [2, 4], [2, 3], [0, 3]],
  [[1, 0], [3, 0], [4, 1], [4, 3], [3, 4], [1, 4], [0, 3], [0, 1]], [[0, 0], [4, 0], [4, 1], [3, 1], [3, 3], [1, 3], [1, 1], [0, 1]], [[1, 0], [2, 0], [3, 1], [3, 2], [2, 3], [1, 3], [0, 2], [0, 1]],
];
/** Open shapes: straight lines whose two ends do not meet. */
const OPEN14: Pt14[][] = [[[1, 3], [0, 3], [2, 0], [4, 3], [3, 3]], [[0, 3], [2, 0], [4, 3]], [[0, 1], [0, 0], [3, 0], [3, 3], [0, 3], [0, 2]], [[0, 2], [0, 0], [4, 0], [4, 2]], [[2, 0], [4, 2], [4, 4], [0, 4], [0, 2]],
  [[0, 2], [1, 0], [2, 2], [3, 0], [4, 2]], [[1, 0], [3, 0], [4, 1], [3, 2], [1, 2], [0, 1]], [[0, 0], [0, 3], [3, 3]], [[0, 0], [3, 0], [3, 3], [0, 3]]];
/** Curved shapes, closed or open. */
const CURVE14: S14[] = [{ pts: [[0, 2], [2, 0], [4, 2], [2, 4]], curve: true }, { pts: [[0, 1], [2, 0], [4, 1], [3, 3], [1, 3]], curve: true }, { pts: [[0, 3], [1, 1], [3, 0], [5, 1], [6, 3]], curve: true, open: true },
  { pts: [[0, 0], [0, 2], [2, 4], [4, 2], [4, 0]], curve: true, open: true }, { pts: [[4, 0], [1, 0], [0, 2], [1, 4], [4, 4]], curve: true, open: true }];
const sub14 = (a: Pt14, b: Pt14): Pt14 => [b[0] - a[0], b[1] - a[1]];
const crs14 = (u: Pt14, v: Pt14) => u[0] * v[1] - u[1] * v[0];
const dot14 = (u: Pt14, v: Pt14) => u[0] * v[0] + u[1] * v[1];
/** The corners where a shape really turns (a point in the middle of a straight side is no corner); open: both ends kept. */
function corners14(p: Pt14[], open = false): Pt14[] {
  const n = p.length, keep: Pt14[] = [];
  for (let i = 0; i < n; i++) {
    if (open && (i === 0 || i === n - 1)) { keep.push(p[i]); continue; }
    const u = sub14(p[(i - 1 + n) % n], p[i]), v = sub14(p[i], p[(i + 1) % n]);
    if (crs14(u, v) !== 0 || dot14(u, v) < 0) keep.push(p[i]);
  }
  return keep;
}
const sides14 = (p: Pt14[]) => corners14(p).length;
const lens14 = (p: Pt14[]) => { const q = corners14(p); return q.map((a, i) => { const d = sub14(a, q[(i + 1) % q.length]); return d[0] ** 2 + d[1] ** 2; }); };
const area14 = (p: Pt14[]) => p.reduce((s, a, i) => s + crs14(a, p[(i + 1) % p.length]), 0);
const turns14 = (p: Pt14[]) => { const q = corners14(p); return q.map((b, i) => [sub14(q[(i - 1 + q.length) % q.length], b), sub14(b, q[(i + 1) % q.length])] as [Pt14, Pt14]); };
/** Square corners: corners that turn outward at a square, like the corner of a page. */
const sq14 = (p: Pt14[]) => { const A = Math.sign(area14(p)); return turns14(p).filter(([u, v]) => dot14(u, v) === 0 && Math.sign(crs14(u, v)) === A).length; };
const equal14 = (p: Pt14[]) => new Set(lens14(p)).size === 1;
const convex14 = (p: Pt14[]) => new Set(turns14(p).map(([u, v]) => Math.sign(crs14(u, v)))).size === 1;
const NSIDES14: Record<string, number> = { triangle: 3, square: 4, rectangle: 4, pentagon: 5, hexagon: 6, octagon: 8 };
/** The name of a closed shape, if it has one here (a 4-sided shape that is not a rectangle has none). */
const name14 = (p: Pt14[]): string | null => { const n = sides14(p); if (n === 4) return sq14(p) === 4 ? (equal14(p) ? "square" : "rectangle") : null; return ({ 3: "triangle", 5: "pentagon", 6: "hexagon", 8: "octagon" } as Record<number, string>)[n] ?? null; };
const PS14 = (ns: number[]) => SH14.filter((p) => ns.includes(sides14(p)));
/** The same shape turned, flipped or both (k from 0 to 7), moved back to the corner of the grid. */
const turn14 = (p: Pt14[], k: number): Pt14[] => {
  const q = p.map(([x, y]) => { let [a, b] = [x, y]; if (k & 1) [a, b] = [b, -a]; if (k & 2) [a, b] = [-a, -b]; if (k & 4) a = -a; return [a, b] as Pt14; });
  const mx = Math.min(...q.map((v) => v[0])), my = Math.min(...q.map((v) => v[1]));
  return q.map(([x, y]) => [x - mx + 0, y - my + 0] as Pt14);
};
const any14 = (rnd: Rnd, pool: Pt14[][]) => turn14(pick(rnd, pool), int(rnd, 0, 7));
const geo14 = (s: S14, c: number): CountPic => ({ kind: "geo", shape: { ...s, c } });
const many14 = (rnd: Rnd, items: S14[], letters = false): CountPic => { const cs = shuffled(rnd, [0, 1, 2, 3, 4, 5]); return { kind: "geoMany", items: items.map((s, i) => ({ ...s, c: cs[i % 6] })), ...(letters ? { letters: true, grid: true } : {}) }; };
const sqSay14 = (k: number) => (k ? `${k} square ${k === 1 ? "corner" : "corners"}` : "no square corner");
/** A question whose answers are 4 shapes on dot paper (each of its own colour). */
function pickShape14(rnd: Rnd, level: Level, question: string, right: S14, why: string, wrongs: [S14, string][], extra: Partial<Question> = {}): Question {
  const cs = shuffled(rnd, [0, 1, 2, 3, 4, 5]), ws = wrongs.slice(0, 3);
  if (ws.length < 3) throw new Error(`pickShape14: ${question}`);
  const opt = (s: S14, i: number, ok: boolean, w: string): Opt => ({ label: `the ${COL14[cs[i]]} shape`, pic: geo14(s, cs[i]), ok, why: w });
  return pickOne(rnd, level, question, [opt(right, 0, true, why), ...ws.map(([s, w], i) => opt(s, i + 1, false, w))], extra);
}
/** Different shapes from a pool, each turned. */
const some14 = (rnd: Rnd, pool: Pt14[][], n: number) => shuffled(rnd, pool).slice(0, n).map((p) => turn14(p, int(rnd, 0, 7)));

// ---- 14-1: attributes, comparing, sides and vertices, open and closed, sorting ----
const EVERY14: Record<string, [string, [string, string][]]> = {
  triangle: ["It has 3 straight sides and 3 vertices.", [["It has a square corner.", "Some triangles have a square corner, but many have none."], ["Its point is at the top.", "A triangle can be turned any way: its point can be at the bottom or at the side."],
    ["Its 3 sides are the same length.", "Some triangles have 3 equal sides, but many do not."], ["It is small.", "A triangle can be big or small: its size does not make it a triangle."]]],
  square: ["It has 4 equal sides and 4 square corners.", [["It sits flat on one side.", "Turned onto a corner, a square is still a square."], ["It is red.", "A square can be any colour: colour never makes a shape."],
    ["It is longer than it is tall.", "A square is as long as it is tall: its 4 sides are equal."], ["It has 4 sides and no square corners.", "Every square has 4 square corners."]]],
  rectangle: ["It has 4 straight sides and 4 square corners.", [["It is longer than it is tall.", "A rectangle can stand up tall, and a square is a rectangle too."], ["Its 4 sides are all the same length.", "Only some rectangles, the squares, have 4 equal sides."],
    ["It has 2 square corners.", "Every rectangle has 4 square corners, not 2."], ["It is blue.", "A rectangle can be any colour: colour never makes a shape."]]],
  hexagon: ["It has 6 straight sides and 6 vertices.", [["Its 6 sides are all the same length.", "Some hexagons have sides of different lengths: they are still hexagons."], ["It looks like a honeycomb cell.", "Many hexagons look different: every closed shape with 6 straight sides is a hexagon."],
    ["It has 6 square corners.", "No hexagon has 6 square corners: some have a few, many have none."], ["It is yellow.", "A hexagon can be any colour: colour never makes a shape."]]],
};
/** "Which is true about every triangle?" (what makes the shape, against colour, size, turn and what only some have). */
function every14(rnd: Rnd, level: Level, fam: string): Question {
  const [r, w] = EVERY14[fam];
  return make(level, `Which is true about every ${fam}?`, r, shuffled(rnd, w).slice(0, 3), `${r} That is what makes a shape ${a14(fam)}.`);
}
/** "Kai turns this shape around and paints it green. What shape is it now?" (turning, flipping, painting, growing never change it). */
function same14(rnd: Rnd, level: Level, name: string): Question {
  const p = any14(rnd, SH14.filter((q) => name14(q) === name)), c = int(rnd, 0, 5), N = pick(rnd, NAMES), n = NSIDES14[name];
  const q = pick(rnd, [`${N} turns this shape around and paints it ${COL14[(c + int(rnd, 1, 5)) % 6]}. What shape is it now?`, `${N} draws this shape again, twice as big. What shape is it now?`, `${N} flips this shape over. What shape is it now?`]);
  const cands: string[][] = [];
  if (name === "square") cands.push(["a diamond", "Turned onto a corner it looks like a diamond, but it still has 4 equal sides and 4 square corners: a square."]);
  if (name === "rectangle") cands.push(["a square", "Its sides are not all the same length, so it is not a square, and turning never changes that."]);
  for (const o of shuffled(rnd, Object.keys(NSIDES14))) if (o !== name && !(name === "square" && o === "rectangle")) cands.push([a14(o), `Turning, flipping, painting or growing never changes a shape: it still has ${n} sides, so it is not ${a14(o)}.`]);
  return textQ(level, q, a14(name), cands, `${a14(name)}. A shape stays the same shape when it is turned, flipped, painted or made bigger.`, { pic: geo14({ pts: p }, c) });
}
type Fact14 = { text: string; has: (p: Pt14[]) => boolean; say: (p: Pt14[]) => string };
const facts14 = (w: "sides" | "vertices"): Fact14[] => [...[3, 4, 5, 6, 7, 8].map((n): Fact14 => ({ text: `${n} ${w}`, has: (p) => sides14(p) === n, say: (p) => `${sides14(p)} ${w}` })),
  { text: "equal sides", has: equal14, say: (p) => (equal14(p) ? "all its sides the same length" : "sides that are not all the same length") }];
/** "Shapes A and B both have ___." */
function both14(rnd: Rnd, level: Level, pool: Pt14[][], w: "sides" | "vertices"): Question {
  for (;;) {
    const [a, b] = some14(rnd, pool, 2), fs = facts14(w), yes = fs.filter((f) => f.has(a) && f.has(b)), no = shuffled(rnd, fs.filter((f) => !(f.has(a) && f.has(b))));
    if (!yes.length) continue;
    no.sort((x, y) => Number(y.has(a) || y.has(b)) - Number(x.has(a) || x.has(b)));
    const r = pick(rnd, yes);
    return make(level, "Shapes A and B both have ___.", r.text, no.slice(0, 3).map((f) => [f.text, `Shape A has ${f.say(a)} and shape B has ${f.say(b)}: they do not both have ${f.text}.`]),
      `${r.text}. Shape A has ${r.say(a)}, and shape B has ${r.say(b)}.`, { pic: many14(rnd, [{ pts: a }, { pts: b }], true) });
  }
}
/** "Only shape A has ___." */
function only14(rnd: Rnd, level: Level, pool: Pt14[][], w: "sides" | "vertices"): Question {
  for (;;) {
    const [a, b] = some14(rnd, pool, 2), X = pick(rnd, ["A", "B"]), [me, other, Y] = X === "A" ? [a, b, "B"] : [b, a, "A"], fs = facts14(w);
    const yes = fs.filter((f) => f.has(me) && !f.has(other)), no = shuffled(rnd, fs.filter((f) => !(f.has(me) && !f.has(other))));
    if (!yes.length) continue;
    no.sort((x, y) => Number(y.has(me) || y.has(other)) - Number(x.has(me) || x.has(other)));
    const r = pick(rnd, yes);
    return make(level, `Only shape ${X} has ___.`, r.text, no.slice(0, 3).map((f) => [f.text, f.has(me) ? `Shape ${Y} has ${f.text} too, so not only shape ${X}.` : `Shape ${X} does not have ${f.text}: it has ${f.say(me)}.`]),
      `${r.text}. Shape ${X} has ${r.say(me)}; shape ${Y} has ${r.say(other)}.`, { pic: many14(rnd, [{ pts: a }, { pts: b }], true) });
  }
}
/** "How many more vertices does shape B have than shape A?" */
function moreSV14(rnd: Rnd, level: Level, poolA: Pt14[][], poolB: Pt14[][], w: "sides" | "vertices"): Question {
  const a = any14(rnd, poolA), b = any14(rnd, poolB), sa = sides14(a), sb = sides14(b), d = sb - sa;
  return numQ(level, `How many more ${w} does shape B have than shape A?`, d, [[sb, `${sb} is how many ${w} shape B has; take away the ${sa} of shape A.`], [sa, `${sa} is how many ${w} shape A has; compare it with the ${sb} of shape B.`],
    [d + 1, `Count again: shape B has ${sb} ${w} and shape A has ${sa}.`], [d - 1, `Count again: shape B has ${sb} ${w} and shape A has ${sa}.`], [sa + sb, "That is both shapes together; the question asks how many more."]],
  `${d}. Shape B has ${sb} ${w} and shape A has ${sa}: ${d} more.`, { pic: many14(rnd, [{ pts: a }, { pts: b }], true) });
}
/** "Count the sides of this shape." */
function cnt14(rnd: Rnd, level: Level, ns: number[], what: "sides" | "vertices"): Question {
  const p = any14(rnd, PS14(ns)), n = sides14(p), one = what === "sides" ? "side" : "vertex";
  return numQ(level, `Count the ${what} of this shape.`, n, shuffled(rnd, [[n + 1, `${n + 1} counts one ${one} twice: mark where you start, and stop when you are back there.`], [n - 1, `${n - 1} misses one: touch each ${one} once as you go around.`],
    [n + 2, `Count again, touching each ${one} once as you go around the shape.`], [n - 2, `Count again, touching each ${one} once as you go around the shape.`]]),
  `${n}. ${what === "sides" ? `Going around, there are ${n} straight sides.` : `There are ${n} vertices, the corners where two sides meet.`}`, { pic: geo14({ pts: p }, int(rnd, 0, 5)) });
}
/** "How many sides and vertices does this shape have in all?" */
function total14(rnd: Rnd, level: Level, ns: number[]): Question {
  const p = any14(rnd, PS14(ns)), n = sides14(p);
  return numQ(level, "How many sides and vertices does this shape have in all?", 2 * n, [[n, `${n} is only the sides, or only the vertices: add both, ${n} and ${n} more.`], [2 * n + 1, `Count again: the shape has ${n} sides and ${n} vertices.`],
    [2 * n - 1, `Count again: the shape has ${n} sides and ${n} vertices.`], [2 * n + 2, `Count again: the shape has ${n} sides and ${n} vertices.`]],
  `${2 * n}. ${n} sides and ${n} vertices: a closed shape has as many vertices as sides.`, { pic: geo14({ pts: p }, int(rnd, 0, 5)) });
}
/** "Which of these shapes has 6 vertices?" */
function pickN14(rnd: Rnd, level: Level, n: number, what: "sides" | "vertices"): Question {
  const ws = some14(rnd, SH14.filter((p) => sides14(p) !== n && Math.abs(sides14(p) - n) <= 2), 3).map((p): [S14, string] => [{ pts: p }, `It has ${sides14(p)} ${what}, not ${n}.`]);
  return pickShape14(rnd, level, `Which of these shapes has ${n} ${what}?`, { pts: any14(rnd, PS14([n])) }, `It has ${n} ${what}.`, ws);
}
const OPENS14: S14[] = [...OPEN14.map((p) => ({ pts: p, open: true })), ...CURVE14.filter((s) => s.open)];
const CLOSEDS14: S14[] = [...SH14.map((p) => ({ pts: p })), ...CURVE14.filter((s) => !s.open)];
const tS14 = (rnd: Rnd, s: S14): S14 => ({ ...s, pts: turn14(s.pts, int(rnd, 0, 7)) });
const OPENWHY = "Its two ends do not meet: there is a gap, so it is open.", CLOSEDWHY = "Its lines meet all the way around, with no gap: it is closed.";
/** "Which shape is closed?" / "Which shape is open?" */
function pickOC14(rnd: Rnd, level: Level, want: "closed" | "open"): Question {
  const [mine, others] = want === "closed" ? [CLOSEDS14, OPENS14] : [OPENS14, CLOSEDS14];
  return pickShape14(rnd, level, `Which shape is ${want}?`, tS14(rnd, pick(rnd, mine)), want === "closed" ? CLOSEDWHY : OPENWHY, shuffled(rnd, others).slice(0, 3).map((s): [S14, string] => [tS14(rnd, s), want === "closed" ? OPENWHY : CLOSEDWHY]));
}
/** "How many of these shapes are closed?" */
function cntOC14(rnd: Rnd, level: Level, n: number, want: "closed" | "open"): Question {
  const k = int(rnd, 2, n - 2), [mine, others] = want === "closed" ? [CLOSEDS14, OPENS14] : [OPENS14, CLOSEDS14], other = want === "closed" ? "open" : "closed";
  const items = shuffled(rnd, [...shuffled(rnd, mine).slice(0, k), ...shuffled(rnd, others).slice(0, n - k)].map((s) => tS14(rnd, s)));
  return numQ(level, `How many of these shapes are ${want}?`, k, [[n - k, `${n - k} are the ${other} ones. ${want === "closed" ? "A closed shape has no gap." : "An open shape has a gap: its ends do not meet."}`], [n, `${n} counts every shape; some are ${other}.`],
    [k + 1, `Look again for a gap in each shape: ${want === "closed" ? "a shape with a gap is open." : "a shape with no gap is closed."}`], [k - 1, `Look again for a gap in each shape: ${want === "closed" ? "a shape with a gap is open." : "a shape with no gap is closed."}`]],
  `${k}. ${want === "closed" ? `${k} shapes have no gap; the other ${n - k} are open.` : `${k} shapes have a gap; the other ${n - k} are closed.`}`, { pic: many14(rnd, items) });
}
/** The shape an open shape makes once its two ends are joined with a straight line. */
const joined14 = (p: Pt14[]) => corners14(p);
const segs14 = (p: Pt14[]) => corners14(p, true).length - 1;
/** "Why is this shape not a triangle?" (it is open). */
function whyOpen14(rnd: Rnd, level: Level): Question {
  const p = turn14(pick(rnd, OPEN14.filter((q) => ["triangle", "square", "rectangle"].includes(name14(joined14(q)) ?? ""))), int(rnd, 0, 7)), name = name14(joined14(p))!, c = int(rnd, 0, 5);
  return textQ(level, `Why is this shape not ${a14(name)}?`, "It is open", shuffled(rnd, [["It is turned", `Turning never changes a shape: a turned ${name} is still ${a14(name)}.`], [`It is ${COL14[c]}`, `Colour never changes what shape it is: ${a14(name)} can be any colour.`],
    ["It is small", `Size never changes a shape: a small ${name} is still ${a14(name)}.`], ["It is big", `Size never changes a shape: a big ${name} is still ${a14(name)}.`]]),
  `It is open. Its ends do not meet; ${a14(name)} is closed: all its sides meet.`, { pic: geo14({ pts: p, open: true }, c) });
}
/** "Join the two ends with one straight line. How many sides will the shape have?" */
function join14(rnd: Rnd, level: Level): Question {
  const p = turn14(pick(rnd, OPEN14), int(rnd, 0, 7)), n = sides14(joined14(p)), k = segs14(p), why = "Join the ends, then count the sides of the closed shape: a straight line made of two pieces is one side.";
  return numQ(level, "Join the two ends with one straight line. How many sides will the shape have?", n, [[k, why], [k + 1, why], [n + 1, why], [n - 1, why], [k - 1, why]],
    `${n}. Once the ends are joined the shape is closed, with ${n} sides${n < k + 1 ? ": the new line goes on straight from a side that is already there" : ": the new line is one more side"}.`, { pic: geo14({ pts: p, open: true }, int(rnd, 0, 5)) });
}
/** The sorting rules: a number of sides, or all sides the same length. */
const RULES14: Fact14[] = facts14("sides").filter((f) => !/^[78] /.test(f.text));
/** "What is the sorting rule for these shapes?" */
function rule14(rnd: Rnd, level: Level, rules: string[]): Question {
  for (;;) {
    const want = pick(rnd, rules), r = RULES14.find((f) => f.text === want)!, pool = SH14.filter(r.has);
    if (pool.length < 4) continue;
    const items = some14(rnd, pool, 4), no = shuffled(rnd, RULES14.filter((f) => !items.every(f.has)));
    if (no.length < 3) continue;
    return make(level, "What is the sorting rule for these shapes?", r.text, no.slice(0, 3).map((f) => [f.text, `Not every shape has ${f.text}: ${f.text === "equal sides" ? "some have sides of different lengths" : "count the sides of each one"}.`]),
      `${r.text}. Every shape in the group has ${r.text}.`, { pic: many14(rnd, items.map((p) => ({ pts: p }))) });
  }
}
/** "This group is for shapes with 5 sides. Which shape belongs in it?" */
function belong14(rnd: Rnd, level: Level, rule: string): Question {
  const r = RULES14.find((f) => f.text === rule)!, why = (p: Pt14[]) => (rule === "equal sides" ? "Its sides are not all the same length: count the dots along each side." : `It has ${sides14(p)} sides, not ${rule.split(" ")[0]}.`);
  return pickShape14(rnd, level, `This group is for shapes with ${rule}. Which shape belongs in it?`, { pts: any14(rnd, SH14.filter(r.has)) }, `It has ${rule}${rule === "equal sides" ? ": all its sides are the same length" : ""}.`,
    some14(rnd, SH14.filter((p) => !r.has(p) && (rule !== "equal sides" || sides14(p) === 4)), 3).map((p): [S14, string] => [{ pts: p }, why(p)]));
}
/** "Which shape does not belong with the others?" (the other three share a rule; no other three do). */
function odd14(rnd: Rnd, level: Level): Question {
  for (;;) {
    const r = pick(rnd, RULES14.filter((f) => f.text !== "equal sides")), three = some14(rnd, SH14.filter(r.has), 3), odd = any14(rnd, SH14.filter((p) => !r.has(p) && Math.abs(sides14(p) - sides14(three[0])) <= 2));
    const i = int(rnd, 0, 3), items = [...three.slice(0, i), odd, ...three.slice(i)];
    const shared = (j: number) => RULES14.some((f) => items.filter((_, k) => k !== j).every(f.has));
    if ([0, 1, 2, 3].some((j) => j !== i && shared(j))) continue;
    const L = LETTERS14[i];
    return make(level, "Which shape does not belong with the others?", L, [0, 1, 2, 3].filter((j) => j !== i).map((j) => [LETTERS14[j], `Shape ${LETTERS14[j]} has ${r.text}, like two of the others: find the shape that is different.`]),
      `${L}. The other shapes all have ${r.text}; shape ${L} has ${sides14(odd)} sides.`, { pic: many14(rnd, items.map((p) => ({ pts: p })), true) });
  }
}
const LETTERS14 = ["A", "B", "C", "D"];

// ---- 14-2: square corners, equal sides, naming and explaining, selecting, squares and rectangles ----
const CONVEX14 = SH14.filter(convex14);
/** "Count the square corners in this shape." */
function cntSq14(rnd: Rnd, level: Level, ks: number[]): Question {
  const p = any14(rnd, CONVEX14.filter((q) => ks.includes(sq14(q)))), k = sq14(p), n = sides14(p);
  return numQ(level, "Count the square corners in this shape.", k, shuffled(rnd, [[n, `${n} counts every vertex; only the corners like the corner of a page are square corners.`], [k + 1, "One of those corners is wider or narrower than the corner of a page: check each one."],
    [k - 1, "One square corner is missed: check every corner with the corner of a page."], [k + 2, "Check every corner with the corner of a page: only some are square corners."]]),
  `${k}. ${k ? `${sqSay14(k)} fit the corner of a page exactly.` : "None of its corners fits the corner of a page exactly."}`, { pic: geo14({ pts: p }, int(rnd, 0, 5)) });
}
/** "Which shape has exactly 2 square corners?" */
function exactSq14(rnd: Rnd, level: Level, n: number): Question {
  return pickShape14(rnd, level, `Which shape has exactly ${sqSay14(n)}?`, { pts: any14(rnd, CONVEX14.filter((p) => sq14(p) === n)) }, `It has ${sqSay14(n)}.`,
    some14(rnd, CONVEX14.filter((p) => sq14(p) !== n), 3).map((p): [S14, string] => [{ pts: p }, `It has ${sqSay14(sq14(p))}, not ${n}.`]));
}
/** "How many square corners do shapes A and B have in all?" */
function sumSq14(rnd: Rnd, level: Level): Question {
  const [a, b] = some14(rnd, CONVEX14.filter((p) => sq14(p) > 0), 2), x = sq14(a), y = sq14(b), t = x + y;
  return numQ(level, "How many square corners do shapes A and B have in all?", t, [[x, `${x} is only shape A's; add shape B's ${y}.`], [y, `${y} is only shape B's; add shape A's ${x}.`], [sides14(a) + sides14(b), "That counts every vertex: only some are square corners."],
    [t + 1, "Check each corner with the corner of a page, in both shapes."], [t - 1, "Check each corner with the corner of a page, in both shapes."]],
  `${t}. Shape A has ${sqSay14(x)} and shape B has ${sqSay14(y)}.`, { pic: many14(rnd, [{ pts: a }, { pts: b }], true) });
}
/** "Which of these shapes has no square corner at all?" */
function noSq14(rnd: Rnd, level: Level): Question {
  return pickShape14(rnd, level, "Which of these shapes has no square corner at all?", { pts: any14(rnd, CONVEX14.filter((p) => sq14(p) === 0 && sides14(p) >= 4)) }, "None of its corners fits the corner of a page.",
    some14(rnd, CONVEX14.filter((p) => sq14(p) > 0), 3).map((p): [S14, string] => [{ pts: p }, `It has ${sqSay14(sq14(p))}.`]));
}
/** "Which shape has 4 sides that are all the same length?" */
function eqPick14(rnd: Rnd, level: Level): Question {
  return pickShape14(rnd, level, "Which shape has 4 sides that are all the same length?", { pts: any14(rnd, PS14([4]).filter(equal14)) }, "All 4 sides are the same length: count the dots along each one.",
    some14(rnd, SH14.filter((p) => sides14(p) <= 5 && !equal14(p)), 3).map((p): [S14, string] => [{ pts: p }, sides14(p) === 4 ? "Its sides are not all the same length: count the dots along each side." : `It has ${sides14(p)} sides, not 4.`]));
}
/** "A shape has 4 sides, all 3 units long, and 4 square corners. What shape is it?" */
function riddleSq14(rnd: Rnd, level: Level): Question {
  const n = int(rnd, 2, 6);
  return textQ(level, `A shape has 4 sides, all ${n} units long, and 4 square corners. What shape is it?`, "a square", shuffled(rnd, [["a diamond", "A diamond has 4 equal sides too, but no square corners."], ["a trapezoid", "A trapezoid's 4 sides are not all the same length."],
    ["a triangle", "A triangle has 3 sides, not 4."], ["a pentagon", "A pentagon has 5 sides, not 4."]]), "a square. 4 equal sides and 4 square corners make a square.");
}
/** "A shape has 4 sides, 5, 2, 5 and 2 units long, and 4 square corners. What shape is it?" */
function riddleRect14(rnd: Rnd, level: Level): Question {
  const a = int(rnd, 3, 7), b = int(rnd, 1, a - 1);
  return textQ(level, `A shape has 4 sides, ${a}, ${b}, ${a} and ${b} units long, and 4 square corners. What shape is it?`, "a rectangle", [["a square", `A square's 4 sides are all the same length; ${a} and ${b} are not.`], ...shuffled(rnd, [["a diamond", "A diamond has no square corners."],
    ["a triangle", "A triangle has 3 sides, not 4."], ["a hexagon", "A hexagon has 6 sides, not 4."]])], `a rectangle. 4 sides and 4 square corners make a rectangle; its sides are not all equal, so it is not a square.`);
}
/** "How many other sides are as long as the red side?" */
function eqRed14(rnd: Rnd, level: Level, ns: number[]): Question {
  const p = any14(rnd, PS14(ns).filter((q) => q.length === sides14(q))), hi = int(rnd, 0, p.length - 1), L = lens14(p), k = L.filter((x, i) => i !== hi && x === L[hi]).length, n = L.length;
  const why = "Count the dots along each side and compare with the red side.";
  return numQ(level, "How many other sides are as long as the red side?", k, [[k + 1, `${k + 1} counts the red side too; the question asks for the other sides.`], [n - 1, `Not all of them: ${why}`], [k - 1, why], [k + 2, why], [k + 3, why], [n, `${n} counts every side, the red one too: ${why}`]],
    `${k}. ${k ? `${k} other ${k === 1 ? "side is" : "sides are"} exactly as long as the red side.` : "No other side is exactly as long as the red side."}`, { pic: geo14({ pts: p, hi }, int(rnd, 0, 5)) });
}
const twoTwo14 = (p: Pt14[]) => { const L = lens14(p); return L.length === 4 && new Set(L).size === 2 && L.filter((x) => x === L[0]).length === 2; };
/** "Which shape has 2 long sides and 2 short sides?" */
function twoTwoQ14(rnd: Rnd, level: Level): Question {
  return pickShape14(rnd, level, "Which shape has 2 long sides and 2 short sides?", { pts: any14(rnd, SH14.filter(twoTwo14)) }, "2 sides are long and 2 sides are short: count the dots along each side.",
    some14(rnd, SH14.filter((p) => sides14(p) <= 4 && !twoTwo14(p)), 3).map((p): [S14, string] => [{ pts: p }, sides14(p) !== 4 ? `It has ${sides14(p)} sides, not 4.` : equal14(p) ? "All 4 of its sides are the same length." : "Its sides are not 2 long and 2 short: count the dots along each side."]));
}
const FAKE14 = (c: number): string[][] => [[`It is ${COL14[c]}`, "Colour never makes a shape: any shape can be any colour."], ["It is big", "Size never makes a shape: a small one is the same shape."], ["It is turned", "Turning never changes a shape: count its sides."]];
/** "Why is this shape a hexagon?" */
function whyIs14(rnd: Rnd, level: Level, name: string): Question {
  const p = any14(rnd, SH14.filter((q) => name14(q) === name)), n = NSIDES14[name], c = int(rnd, 0, 5), m = pick(rnd, [n - 1, n + 1]);
  return textQ(level, `Why is this shape ${a14(name)}?`, `It has ${n} sides`, shuffled(rnd, [...FAKE14(c), [`It has ${m} sides`, `Count again: it has ${n} sides, not ${m}.`]]),
    `It has ${n} sides. Any closed shape with ${n} straight sides is ${a14(name)}, whatever its colour, size or turn.`, { pic: geo14({ pts: p }, c) });
}
/** "Tao says this shape is a square. Why is Tao wrong?" (it is open; its sides are not equal; it has 7 sides). */
function whyNot14(rnd: Rnd, level: Level, kind: "open" | "unequal" | "count"): Question {
  const N = pick(rnd, NAMES), c = int(rnd, 0, 5);
  let s: S14, claim: string, r: string, why: string;
  if (kind === "open") { s = { pts: turn14(pick(rnd, OPEN14.filter((q) => ["triangle", "square", "rectangle"].includes(name14(joined14(q)) ?? ""))), int(rnd, 0, 7)), open: true }; claim = name14(joined14(s.pts))!; r = "It is open"; why = `Its ends do not meet, and ${a14(claim)} is closed.`; }
  else if (kind === "unequal") { s = { pts: any14(rnd, SH14.filter((q) => name14(q) === "rectangle")) }; claim = "square"; r = "Unequal sides"; why = "Its 4 sides are not all the same length, and a square's are."; }
  else { s = { pts: any14(rnd, PS14([5, 7])) }; claim = "hexagon"; r = `It has ${sides14(s.pts)} sides`; why = "A hexagon has 6 sides."; }
  const cands = [...FAKE14(c), ...(kind === "open" ? [] : [["It is open", "It is closed: all its sides meet."]]), ...(kind === "unequal" ? [] : [["Unequal sides", `Sides of different lengths are fine for ${a14(claim)}: that is not why.`]]),
    [`It has ${NSIDES14[claim]} sides`, `It does not: count its sides again.`]].filter((x) => x[0] !== r);
  return textQ(level, `${N} says this shape is ${a14(claim)}. Why is ${N} wrong?`, r, shuffled(rnd, cands), `${r}. ${why}`, { pic: geo14(s, c) });
}
/** "Which of these is a hexagon?" */
function selName14(rnd: Rnd, level: Level, name: string): Question {
  const n = NSIDES14[name], ws: [S14, string][] = some14(rnd, SH14.filter((p) => sides14(p) !== n && Math.abs(sides14(p) - n) <= 2), 3).map((p) => [{ pts: p }, `It has ${sides14(p)} sides: ${a14(name)} has ${n}.`]);
  if (name === "triangle") ws.splice(int(rnd, 0, 2), 1, [{ pts: turn14(pick(rnd, OPEN14.filter((q) => segs14(q) <= 3 && name14(joined14(q)) === "triangle")), int(rnd, 0, 7)), open: true }, "Its ends do not meet: it is open, and a triangle is closed."]);
  return pickShape14(rnd, level, `Which of these is ${a14(name)}?`, { pts: any14(rnd, SH14.filter((p) => name14(p) === name)) }, `It is closed, with ${n} straight sides: ${a14(name)}, even if it looks long or turned.`, ws);
}
/** "How many of these shapes are hexagons?" (a square counts as a rectangle too). */
function cntName14(rnd: Rnd, level: Level, name: string, n: number): Question {
  const is = (p: Pt14[]) => name14(p) === name || (name === "rectangle" && name14(p) === "square"), k = int(rnd, 2, n - 2), near = (p: Pt14[]) => Math.abs(sides14(p) - NSIDES14[name]) <= 2;
  const items = shuffled(rnd, [...some14(rnd, SH14.filter(is), k), ...some14(rnd, SH14.filter((p) => !is(p) && near(p)), n - k)]);
  const sqs = name === "rectangle" ? items.filter((p) => name14(p) === "square").length : 0;
  const cands: (number | string)[][] = [...(sqs ? [[k - sqs, "Squares are rectangles too: count them as well."]] : []), [n - k, `${n - k} are the other shapes.`], [n, `${n} counts every shape; check each one.`], [k + 1, "Check each shape again: count its sides and look at its corners."], [k - 1, "Check each shape again: count its sides and look at its corners."]];
  return numQ(level, `How many of these shapes are ${pl14(name)}?${name === "rectangle" ? " Squares count too." : ""}`, k, cands, `${k}. ${name === "rectangle" ? "Each one has 4 sides and 4 square corners." : `Each one is closed, with ${NSIDES14[name]} sides${name === "square" ? " all the same length, and 4 square corners" : ""}.`}`, { pic: many14(rnd, items.map((p) => ({ pts: p }))) });
}
/** "Is every square a rectangle?" */
function everySq14(rnd: Rnd, level: Level): Question {
  return rnd() < 0.5
    ? make(level, "Is every square a rectangle?", "Yes, always.", [["No, never.", "A square has 4 sides and 4 square corners: everything a rectangle has."], ["Only big squares.", "Size never matters: every square has 4 sides and 4 square corners."], ["Only if it is turned.", "Turning never changes a shape: every square is a rectangle."]],
      "Yes, always. A rectangle has 4 sides and 4 square corners, and so does every square: a square is a special rectangle.")
    : make(level, "Is every rectangle a square?", "No, only some are.", [["Yes, always.", "A long rectangle has 2 long and 2 short sides: it is not a square."], ["No, never.", "A rectangle with 4 equal sides is a square."], ["Only big ones.", "Size never matters: only the rectangles with 4 equal sides are squares."]],
      "No, only some are. Only the rectangles with 4 equal sides are squares.");
}
/** "Which of these is a square?" (`tilted`: the square stands on a corner, among diamonds and rectangles). */
function selSq14(rnd: Rnd, level: Level, tilted: boolean): Question {
  const sq = SH14.filter((p) => name14(p) === "square" && (p[0][1] !== 0 || p[1][1] !== 0) === tilted);
  return pickShape14(rnd, level, "Which of these is a square?", { pts: any14(rnd, sq) }, "4 equal sides and 4 square corners: a square, even standing on a corner.",
    some14(rnd, PS14([4]).filter((p) => name14(p) !== "square"), 3).map((p): [S14, string] => [{ pts: p }, sq14(p) !== 4 ? "Its corners are not square corners." : "Its sides are not all the same length: it is a rectangle, not a square."]));
}
/** "Which shape is a rectangle but not a square?" */
function selRect14(rnd: Rnd, level: Level): Question {
  const ws = [...some14(rnd, SH14.filter((p) => name14(p) === "square"), 1), ...some14(rnd, PS14([4]).filter((p) => sq14(p) < 4), 2)].map((p): [S14, string] => [{ pts: p }, name14(p) === "square" ? "It is a square: its 4 sides are equal." : "Its corners are not all square corners: it is not a rectangle."]);
  return pickShape14(rnd, level, "Which shape is a rectangle but not a square?", { pts: any14(rnd, SH14.filter((p) => name14(p) === "rectangle")) }, "4 square corners, and 2 sides longer than the other 2: a rectangle that is not a square.", shuffled(rnd, ws));
}
// ---- 14-3: building a shape from what it has ----
/** Riddles: what a shape has, and the shape. */
const RIDDLE14: Record<"easy" | "medium" | "hard", [string, string, string[][]][]> = {
  easy: [["I have 3 sides and 3 vertices.", "a triangle", [["a square", "A square has 4 sides."], ["a hexagon", "A hexagon has 6 sides."], ["a pentagon", "A pentagon has 5 sides."]]],
    ["I have 6 sides and 6 vertices.", "a hexagon", [["a pentagon", "A pentagon has 5 sides."], ["an octagon", "An octagon has 8 sides."], ["a triangle", "A triangle has 3 sides."]]],
    ["I have 5 sides and 5 vertices.", "a pentagon", [["a hexagon", "A hexagon has 6 sides."], ["a square", "A square has 4 sides."], ["a triangle", "A triangle has 3 sides."]]]],
  medium: [["I have 4 square corners, and my sides are not all the same length.", "a rectangle", [["a square", "A square's 4 sides are all the same length."], ["a diamond", "A diamond has no square corners."], ["a trapezoid", "A trapezoid does not have 4 square corners."]]],
    ["I have 4 equal sides and 4 square corners.", "a square", [["a diamond", "A diamond has 4 equal sides, but no square corners."], ["a trapezoid", "A trapezoid's sides are not all equal."], ["a pentagon", "A pentagon has 5 sides."]]],
    ["I have 4 equal sides, but no square corners.", "a diamond", [["a square", "A square has 4 square corners."], ["a rectangle", "A rectangle has 4 square corners."], ["a triangle", "A triangle has 3 sides."]]]],
  hard: [["I have 2 more sides than a square.", "a hexagon", [["a pentagon", "A pentagon has 1 more side than a square, not 2."], ["an octagon", "An octagon has 4 more sides than a square."], ["a triangle", "A triangle has fewer sides than a square."]]],
    ["I have 1 more side than a square.", "a pentagon", [["a hexagon", "A hexagon has 2 more sides than a square."], ["a triangle", "A triangle has 1 fewer side than a square."], ["an octagon", "An octagon has 4 more sides than a square."]]],
    ["I have 3 fewer sides than a hexagon.", "a triangle", [["a square", "A square has 2 fewer sides than a hexagon."], ["a pentagon", "A pentagon has 1 fewer side than a hexagon."], ["an octagon", "An octagon has more sides than a hexagon."]]],
    ["I have twice as many sides as a square.", "an octagon", [["a hexagon", "A hexagon has 6 sides: 2 more than a square, not twice as many."], ["a pentagon", "A pentagon has 5 sides."], ["a triangle", "A triangle has 3 sides."]]]],
};
function riddle14(rnd: Rnd, level: Level): Question {
  const [t, r, w] = pick(rnd, RIDDLE14[level]);
  return textQ(level, `${t} What shape am I?`, r, shuffled(rnd, w), `${r}. ${t.replace(/^I have/, "It has").replace(/\bmy\b/, "its")}`);
}
/** "Kai draws a shape with 5 sides and 2 square corners. Which shape did Kai draw?" */
function drawPick14(rnd: Rnd, level: Level, ns: number[]): Question {
  const N = pick(rnd, NAMES), p = any14(rnd, CONVEX14.filter((q) => ns.includes(sides14(q)))), n = sides14(p), k = sq14(p);
  const ws = some14(rnd, CONVEX14.filter((q) => (sides14(q) === n) !== (sq14(q) === k) && Math.abs(sides14(q) - n) <= 2), 3).map((q): [S14, string] => [{ pts: q }, `It has ${sides14(q)} sides and ${sqSay14(sq14(q))}.`]);
  return pickShape14(rnd, level, `${N} draws a shape with ${n} sides and ${sqSay14(k)}. Which shape did ${N} draw?`, { pts: p }, `It has ${n} sides and ${sqSay14(k)}.`, ws);
}
/** "Kai makes a square and a triangle with straws, one straw for each side. How many straws does Kai use?" */
function strawsBoth14(rnd: Rnd, level: Level): Question {
  const N = pick(rnd, NAMES), [f, g] = shuffled(rnd, ["triangle", "square", "rectangle", "pentagon", "hexagon"]).slice(0, 2), x = NSIDES14[f], y = NSIDES14[g], t = x + y;
  return numQ(level, `${N} makes ${a14(f)} and ${a14(g)} with straws, one straw for each side. How many straws does ${N} use?`, t, [[x, `${x} is only the ${f}; add the ${y} straws of the ${g}.`], [y, `${y} is only the ${g}; add the ${x} straws of the ${f}.`],
    [t + 1, `${a14(f)} has ${x} sides and ${a14(g)} has ${y}.`.replace(/^./, (c) => c.toUpperCase())], [t - 1, `${a14(f)} has ${x} sides and ${a14(g)} has ${y}.`.replace(/^./, (c) => c.toUpperCase())]],
  `${t}. ${x} straws for the ${f} and ${y} for the ${g}.`);
}
/** "Kai has 14 straws and makes a hexagon, one straw for each side. How many straws are left?" */
function strawsLeft14(rnd: Rnd, level: Level): Question {
  const N = pick(rnd, NAMES), f = pick(rnd, ["pentagon", "hexagon", "octagon"]), n = NSIDES14[f], t = int(rnd, n + 3, 20);
  return numQ(level, `${N} has ${t} straws and makes ${a14(f)}, one straw for each side. How many straws are left?`, t - n, [[n, `${n} straws make the ${f}; the question asks how many are left.`], [t - n + 1, `${a14(f)} has ${n} sides: take ${n} away from ${t}.`.replace(/^./, (c) => c.toUpperCase())],
    [t - n - 1, `${a14(f)} has ${n} sides: take ${n} away from ${t}.`.replace(/^./, (c) => c.toUpperCase())], [t, `${t} is all the straws; ${n} of them make the ${f}.`]], `${t - n}. ${a14(f)} has ${n} sides, so ${n} of the ${t} straws are used.`.replace(/^(\d+)\. a/, "$1. A"));
}

// ---- 14-4 and 14-5: shapes made of pieces ----
type Piece14 = { name: string; pts?: Pt14[]; arc?: [number, number, number, number, number] };
const r4 = (x: number) => Math.round(x * 1e4) / 1e4 + 0;
/** A point of the pattern blocks' grid of triangles (every side 1). */
const L14 = (i: number, j: number): Pt14 => [r4(i + j / 2), r4((-j * Math.sqrt(3)) / 2)];
const P14 = (name: string, ...pts: Pt14[]): Piece14 => ({ name, pts });
const SQ14 = (x: number, y: number, s = 1) => P14("square", [x, y], [x + s, y], [x + s, y + s], [x, y + s]);
const ARC14 = (name: string, a0: number, a1: number): Piece14 => ({ name, arc: [0, 0, 1.5, a0, a1] });
const HV = [L14(1, 0), L14(2, 0), L14(2, 1), L14(1, 2), L14(0, 2), L14(0, 1)], HC = L14(1, 1);
/** Shapes built from pieces: the shape, and its pieces where they lie. */
const B14: Record<string, { target: string; pieces: Piece14[] }> = {
  sq2tri: { target: "square", pieces: [P14("triangle", [0, 0], [2, 0], [0, 2]), P14("triangle", [2, 0], [2, 2], [0, 2])] },
  sq4tri: { target: "square", pieces: [P14("triangle", [0, 0], [2, 0], [1, 1]), P14("triangle", [2, 0], [2, 2], [1, 1]), P14("triangle", [2, 2], [0, 2], [1, 1]), P14("triangle", [0, 2], [0, 0], [1, 1])] },
  sq4sq: { target: "square", pieces: [SQ14(0, 0), SQ14(1, 0), SQ14(0, 1), SQ14(1, 1)] },
  sq2rect: { target: "square", pieces: [P14("rectangle", [0, 0], [1, 0], [1, 2], [0, 2]), P14("rectangle", [1, 0], [2, 0], [2, 2], [1, 2])] },
  rect2sq: { target: "rectangle", pieces: [SQ14(0, 0), SQ14(1, 0)] },
  rect3sq: { target: "rectangle", pieces: [SQ14(0, 0), SQ14(1, 0), SQ14(2, 0)] },
  rect2tri: { target: "rectangle", pieces: [P14("triangle", [0, 0], [3, 0], [0, 2]), P14("triangle", [3, 0], [3, 2], [0, 2])] },
  tri2tri: { target: "triangle", pieces: [P14("triangle", [0, 2], [2, 2], [2, 0]), P14("triangle", [2, 2], [4, 2], [2, 0])] },
  trapSqTri: { target: "trapezoid", pieces: [SQ14(0, 0, 2), P14("triangle", [2, 0], [4, 2], [2, 2])] },
  trap3: { target: "trapezoid", pieces: [P14("triangle", [0, 2], [2, 0], [2, 2]), SQ14(2, 0, 2), P14("triangle", [4, 0], [6, 2], [4, 2])] },
  rect2bigsq: { target: "rectangle", pieces: [SQ14(0, 0, 2), SQ14(2, 0, 2)] },
  circ2half: { target: "circle", pieces: [ARC14("half circle", 180, 360), ARC14("half circle", 0, 180)] },
  circ4q: { target: "circle", pieces: [ARC14("quarter circle", 0, 90), ARC14("quarter circle", 90, 180), ARC14("quarter circle", 180, 270), ARC14("quarter circle", 270, 360)] },
  half2q: { target: "half circle", pieces: [ARC14("quarter circle", 180, 270), ARC14("quarter circle", 270, 360)] },
  rh2tri: { target: "rhombus", pieces: [P14("triangle", L14(0, 0), L14(1, 0), L14(0, 1)), P14("triangle", L14(1, 0), L14(1, 1), L14(0, 1))] },
  trap3tri: { target: "trapezoid", pieces: [P14("triangle", L14(0, 0), L14(1, 0), L14(0, 1)), P14("triangle", L14(1, 0), L14(1, 1), L14(0, 1)), P14("triangle", L14(1, 0), L14(2, 0), L14(1, 1))] },
  trapRhTri: { target: "trapezoid", pieces: [P14("rhombus", L14(0, 0), L14(1, 0), L14(1, 1), L14(0, 1)), P14("triangle", L14(1, 0), L14(2, 0), L14(1, 1))] },
  bigTri4: { target: "triangle", pieces: [P14("triangle", L14(0, 0), L14(1, 0), L14(0, 1)), P14("triangle", L14(1, 0), L14(2, 0), L14(1, 1)), P14("triangle", L14(0, 1), L14(1, 1), L14(0, 2)), P14("triangle", L14(1, 0), L14(1, 1), L14(0, 1))] },
  hex6tri: { target: "hexagon", pieces: HV.map((v, i) => P14("triangle", HC, v, HV[(i + 1) % 6])) },
  hex2trap: { target: "hexagon", pieces: [P14("trapezoid", HV[5], HV[0], HV[1], HV[2]), P14("trapezoid", HV[5], HV[2], HV[3], HV[4])] },
  hex3rh: { target: "hexagon", pieces: [0, 2, 4].map((k) => P14("rhombus", HC, HV[k], HV[k + 1], HV[(k + 2) % 6])) },
  hexTRT: { target: "hexagon", pieces: [P14("trapezoid", HV[5], HV[0], HV[1], HV[2]), P14("rhombus", HV[5], HC, HV[3], HV[4]), P14("triangle", HC, HV[2], HV[3])] },
};
const tilesPic14 = (id: string, x: { apart?: boolean; gap?: number } = {}): CountPic => ({ kind: "tiles", pieces: B14[id].pieces, ...x });
const PIECES14 = ["triangle", "square", "rectangle", "rhombus", "trapezoid", "half circle", "quarter circle"];
const PDESC14: Record<string, string> = { triangle: "3 straight sides", square: "4 equal sides and 4 square corners", rectangle: "4 sides and 4 square corners, 2 long and 2 short", rhombus: "4 equal sides and no square corners",
  trapezoid: "4 sides, a long one and a short one facing each other", "half circle": "a curved side and a straight side", "quarter circle": "a curved side and a square corner" };
const kinds14 = (id: string) => [...new Set(B14[id].pieces.map((p) => p.name))];
const count14 = (id: string, name: string) => B14[id].pieces.filter((p) => p.name === name).length;
/** "Count the pieces. How many triangles fill this trapezoid?" */
function cntPieces14(rnd: Rnd, level: Level, id: string): Question {
  const name = pick(rnd, kinds14(id)), n = count14(id, name), all = B14[id].pieces.length, t = B14[id].target, why = `Point to each ${name} once as you count.`;
  return numQ(level, `Count the pieces. How many ${pl14(name)} fill this ${t}?`, n, [...(all !== n ? [[all, `${all} counts every piece; only ${n} of them are ${pl14(name)}.`]] : []), [n + 1, why], [n - 1, why], [n + 2, why]],
    `${n}. ${n} ${n === 1 ? name : pl14(name)} fill the ${t}.`, { pic: tilesPic14(id) });
}
/** "Which pieces make this shape?" (pieces all of one kind). */
function whichPieces14(rnd: Rnd, level: Level, id: string): Question {
  const name = B14[id].pieces[0].name, n = B14[id].pieces.length, say = (k: number, w: string) => `${k} ${k === 1 ? w : pl14(w)}`, others = shuffled(rnd, PIECES14.filter((w) => w !== name));
  return textQ(level, "Which pieces make this shape?", say(n, name), [[say(n + 1, name), `Count the pieces again: there are ${n}.`], [say(n, others[0]), `These pieces have ${PDESC14[name]}: they are ${pl14(name)}.`],
    [say(n - 1, name), `Count the pieces again: there are ${n}.`], [say(n, others[1]), `These pieces have ${PDESC14[name]}: they are ${pl14(name)}.`]], `${say(n, name)}. Together they make ${a14(B14[id].target)}.`, { pic: tilesPic14(id) });
}
/** "Which piece fills the gap?" */
function gap14(rnd: Rnd, level: Level, id: string): Question {
  const gap = int(rnd, 0, B14[id].pieces.length - 1), name = B14[id].pieces[gap].name, why = `The gap has ${PDESC14[name]}: ${a14(name)} fits.`;
  return textQ(level, "Which piece fills the gap?", a14(name), shuffled(rnd, PIECES14.filter((w) => w !== name)).map((w) => [a14(w), why]), `${a14(name)}. The gap has ${PDESC14[name]}.`, { pic: tilesPic14(id, { gap }) });
}
/** The shapes the pieces of a build can never make (all of them used). */
const CANT14: Record<string, string[]> = { circ2half: ["square", "triangle", "rectangle", "hexagon"], circ4q: ["triangle", "hexagon", "rectangle", "square"], half2q: ["circle", "square", "triangle", "hexagon"],
  rect2sq: ["square", "triangle", "hexagon", "circle"], sq2rect: ["triangle", "circle", "pentagon", "hexagon"], rh2tri: ["hexagon", "square", "trapezoid", "circle"], trap3tri: ["hexagon", "rhombus", "square", "circle"],
  hex6tri: ["square", "circle", "trapezoid", "pentagon"], hex2trap: ["triangle", "square", "circle", "pentagon"], sq4tri: ["hexagon", "circle", "pentagon", "trapezoid"], tri2tri: ["hexagon", "circle", "pentagon", "rhombus"] };
/** "Kai has these pieces. Which shape can Kai make with all of them?" */
function canMake14(rnd: Rnd, level: Level, id: string): Question {
  const N = pick(rnd, NAMES), t = B14[id].target, ps = B14[id].pieces, n = ps.length, w = `${n} ${pl14(ps[0].name)}`;
  return textQ(level, `${N} has these pieces. Which shape can ${N} make with all of them?`, a14(t), shuffled(rnd, CANT14[id]).map((x) => [a14(x), `${cap(w)} cannot make ${a14(x)}: ${PDESC14[x] ? `it has ${PDESC14[x]}` : `try fitting them in your mind`}.`]),
    `${a14(t)}. Fitted together, the ${w} make ${a14(t)}.`, { pic: tilesPic14(id, { apart: true }) });
}
/** Pattern blocks: how many small triangles each one covers. */
const PB14: Record<string, number> = { triangle: 1, rhombus: 2, trapezoid: 3, hexagon: 6 };
/** "Which pattern blocks can make a hexagon?" */
function whichMake14(rnd: Rnd, level: Level, t: "rhombus" | "trapezoid" | "hexagon"): Question {
  const T = PB14[t], combos: [number, string][] = [[2, "triangle"], [3, "triangle"], [4, "triangle"], [6, "triangle"], [2, "rhombus"], [3, "rhombus"], [2, "trapezoid"], [1, "rhombus"], [1, "trapezoid"]];
  const say = ([k, w]: [number, string]) => `${k} ${k === 1 ? w : pl14(w)}`, right = pick(rnd, combos.filter(([k, w]) => k * PB14[w] === T && w !== t)), ws = shuffled(rnd, combos.filter(([k, w]) => k * PB14[w] !== T));
  return textQ(level, `Which pattern blocks can make ${a14(t)}?`, say(right), ws.map((c) => [say(c), `${cap(say(c))} cover ${c[0] * PB14[c[1]]} small triangles; ${a14(t)} covers ${T}.`.replace(/^1 (\w+) cover /, "1 $1 covers ")]),
    `${say(right)}. ${a14(t).replace(/^./, (c) => c.toUpperCase())} covers ${T} small triangles, and so do ${say(right)}.`);
}
/** "Each trapezoid is made of 3 triangles. How many triangles make this hexagon?" */
function twoStep14(_rnd: Rnd, level: Level, id: string): Question {
  const tri = id === "rect2bigsq" || id === "sq2rect" ? "small squares" : "triangles", per: Record<string, number> = id === "rect2bigsq" ? { square: 4 } : id === "sq2rect" ? { rectangle: 2 } : { rhombus: 2, trapezoid: 3, triangle: 1 };
  const big = kinds14(id).filter((w) => per[w] > 1), t = B14[id].target, n = B14[id].pieces.reduce((a, p) => a + per[p.name], 0), pieces = B14[id].pieces.length;
  const said = big.map((w, i) => (i === 0 ? `Each ${w} is made of ${per[w]} ${tri}` : `each ${w} of ${per[w]}`)).join(" and ");
  return numQ(level, `${said}. How many ${tri} make this ${t}?`, n, [[pieces, `${pieces} is the number of pieces; each one is made of smaller ${tri}.`], [n + 1, `Add the ${tri} of each piece.`], [n - 1, `Add the ${tri} of each piece.`], [n + 2, `Add the ${tri} of each piece.`]],
    `${n}. ${B14[id].pieces.map((p) => per[p.name]).join(" and ")} make ${n} ${tri}.`.replace(/^(\d+)\. (\d+) make/, "$1. $2 make"), { pic: tilesPic14(id) });
}
/** "2 half circles make 1 circle. How many half circles make 3 circles?" */
function circles14(rnd: Rnd, level: Level, k: 2 | 4): Question {
  const m = int(rnd, 2, k === 2 ? 4 : 3), w = k === 2 ? "half circles" : "quarter circles", t = k * m;
  return numQ(level, `${k} ${w} make 1 circle. How many ${w} make ${m} circles?`, t, [[m, `${m} is the number of circles; each needs ${k} ${w}.`], [k + m, `Each circle needs ${k} ${w}: add ${k} for each of the ${m} circles.`], [t + 1, `Count ${k} for each circle.`], [t - 1, `Count ${k} for each circle.`]],
    `${t}. ${Array.from({ length: m }, () => k).join(", ")}: ${k} for each of the ${m} circles.`);
}

// ---- 14-6 to 14-9: solid shapes ----
const SNAME14: Record<SolidKind, string> = { sphere: "sphere", cube: "cube", cone: "cone", cylinder: "cylinder", box: "rectangular prism", pyramid: "pyramid" };
/** Flat faces, vertices, edges (vertices and edges only asked for the shapes with straight edges). */
const VEF14: Record<SolidKind, [number, number, number]> = { sphere: [0, 0, 0], cube: [6, 8, 12], box: [6, 8, 12], pyramid: [5, 5, 8], cylinder: [2, 0, 0], cone: [1, 0, 0] };
/** What can be seen of a cube, a box and a pyramid in their pictures: faces, vertices, edges. */
const SEEN14: Record<string, [number, number, number]> = { cube: [3, 7, 9], box: [3, 7, 9], pyramid: [2, 4, 5] };
const W3 = ["faces", "vertices", "edges"] as const;
/** "Count the edges of this solid shape." */
function cntVEF14(rnd: Rnd, level: Level, s: SolidKind, what: (typeof W3)[number]): Question {
  const i = W3.indexOf(what), n = VEF14[s][i], seen = SEEN14[s][i], one = what === "faces" ? "face" : what === "vertices" ? "vertex" : "edge";
  return numQ(level, `Count the ${what} of this solid shape.`, n, [[seen, `${seen} counts only the ${what} you can see: some are at the back.`], [n + 1, `Count again, the hidden ${what} too; count each ${one} once.`], [n - 1, `Count again, the hidden ${what} too; count each ${one} once.`], [n + 2, `Count again, the hidden ${what} too; count each ${one} once.`]],
    `${n}. ${a14(SNAME14[s]).replace(/^./, (c) => c.toUpperCase())} has ${n} ${what}, some of them at the back.`, { pic: { kind: "solid", s, c: int(rnd, 0, 5) } });
}
/** "How many faces and vertices does this solid shape have in all?" */
function sumFV14(rnd: Rnd, level: Level, s: SolidKind): Question {
  const [f, v] = VEF14[s], t = f + v;
  return numQ(level, "How many faces and vertices does this solid shape have in all?", t, [[f, `${f} is only the faces; add the ${v} vertices.`], [v, `${v} is only the vertices; add the ${f} faces.`], [t + 1, `It has ${f} faces and ${v} vertices.`], [t - 1, `It has ${f} faces and ${v} vertices.`]],
    `${t}. ${f} faces and ${v} vertices.`, { pic: { kind: "solid", s, c: int(rnd, 0, 5) } });
}
/** "How many flat faces do a cube and a cylinder have in all?" */
function sumTwo14(rnd: Rnd, level: Level, what: "flat faces" | "edges" | "vertices", pool: SolidKind[]): Question {
  const [a, b] = shuffled(rnd, pool).slice(0, 2), i = what === "flat faces" ? 0 : what === "vertices" ? 1 : 2, x = VEF14[a][i], y = VEF14[b][i], t = x + y;
  return numQ(level, `How many ${what} do ${a14(SNAME14[a])} and ${a14(SNAME14[b])} have in all?`, t, [[x, `${x} is only the ${SNAME14[a]}'s; add the ${y} of the ${SNAME14[b]}.`], [y, `${y} is only the ${SNAME14[b]}'s; add the ${x} of the ${SNAME14[a]}.`],
    [t + 1, `${a14(SNAME14[a])} has ${x} and ${a14(SNAME14[b])} has ${y}.`.replace(/^./, (c) => c.toUpperCase())], [t - 1, `${a14(SNAME14[a])} has ${x} and ${a14(SNAME14[b])} has ${y}.`.replace(/^./, (c) => c.toUpperCase())]],
  `${t}. The ${SNAME14[a]} has ${x} ${what} and the ${SNAME14[b]} has ${y}.`);
}
/** "How many more vertices does a cube have than a pyramid?" (`two`: 2 of the first shape). */
function moreVEF14(_rnd: Rnd, level: Level, what: "flat faces" | "edges" | "vertices", a: SolidKind, b: SolidKind, two = false): Question {
  const i = what === "flat faces" ? 0 : what === "vertices" ? 1 : 2, x = VEF14[a][i] * (two ? 2 : 1), y = VEF14[b][i], d = x - y, A = two ? `2 ${pl14(SNAME14[a])}` : a14(SNAME14[a]);
  return numQ(level, `How many more ${what} ${two ? "do" : "does"} ${A} have than ${a14(SNAME14[b])}?`, d, [[x, `${x} is all of ${two ? "the 2 shapes'" : `the ${SNAME14[a]}'s`}; take away the ${y} of the ${SNAME14[b]}.`], [y, `${y} is the ${SNAME14[b]}'s; compare it with ${x}.`],
    [d + 1, `Compare ${x} and ${y} again.`], [d - 1, `Compare ${x} and ${y} again.`], [x + y, "That is both together; the question asks how many more."]], `${d}. ${A.replace(/^a/, "A")} ${two ? "have" : "has"} ${x} ${what} and ${a14(SNAME14[b])} has ${y}.`);
}
/** "Which has more flat faces: a cylinder or a cone?" */
function whichMore14(_rnd: Rnd, level: Level, what: "flat faces" | "edges" | "vertices", a: SolidKind, b: SolidKind): Question {
  const i = what === "flat faces" ? 0 : what === "vertices" ? 1 : 2, x = VEF14[a][i], y = VEF14[b][i], [A, B] = [SNAME14[a], SNAME14[b]];
  const r = x === y ? "the same number" : x > y ? `the ${A}` : `the ${B}`, facts = `The ${A} has ${x} ${what} and the ${B} has ${y}.`;
  const opts = [`the ${A}`, `the ${B}`, "the same number", "neither has any"].filter((o) => o !== r);
  return make(level, `Which has more ${what}: ${a14(A)} or ${a14(B)}?`, r, opts.map((o) => [o, facts]), `${r}. ${facts}`);
}
/** "Which solid shape has the same number of faces as a cube?" */
function sameAs14(rnd: Rnd, level: Level): Question {
  const [a, b] = shuffled(rnd, ["cube", "box"] as SolidKind[]), what = pick(rnd, ["faces", "vertices", "edges"] as const), i = W3.indexOf(what), n = VEF14[a][i];
  return textQ(level, `Which solid shape has the same number of ${what} as ${a14(SNAME14[a])}?`, a14(SNAME14[b]), shuffled(rnd, ["pyramid", "cylinder", "cone", "sphere"] as SolidKind[]).map((s) => [a14(SNAME14[s]), `${a14(SNAME14[s]).replace(/^./, (c) => c.toUpperCase())} has ${VEF14[s][i]} ${what}${what === "faces" && (s === "cylinder" || s === "cone") ? " that are flat" : ""}, not ${n}.`]),
    `${a14(SNAME14[b])}. Both have ${n} ${what}.`);
}
/** A solid as a picture: upright, or turned (`t`). */
const solidPic14 = (s: SolidKind, c: number, turned = false): CountPic => (turned && (s === "cylinder" || s === "cone" || s === "box") ? { kind: "turned", t: s, c } : { kind: "solid", s, c });
const SDESC14: Record<SolidKind, string> = { sphere: "no flat faces: it is round all over", cube: "6 flat faces, all squares", cone: "1 flat face, a circle, and a point", cylinder: "2 flat faces, both circles, and a curved side", box: "6 flat faces, some of them long rectangles", pyramid: "a square face at the bottom and 4 triangle faces meeting at a point" };
/** "Name this solid shape." (upright, or turned on its side or upside down). */
function nameT14(rnd: Rnd, level: Level, s: SolidKind, turned: boolean): Question {
  const ws = shuffled(rnd, (Object.keys(SNAME14) as SolidKind[]).filter((x) => x !== s && !(s === "cube" && x === "box") && !(s === "box" && x === "cube")));
  return textQ(level, "Name this solid shape.", SNAME14[s], ws.map((x) => [SNAME14[x], `It is not ${a14(SNAME14[x])}: it has ${SDESC14[s]}${turned ? ", even turned" : ""}.`]), `${SNAME14[s]}. It has ${SDESC14[s]}${turned ? "; turning it never changes that" : ""}.`, { pic: solidPic14(s, int(rnd, 0, 5), turned) });
}
const RID3: Record<SolidKind, string> = { cylinder: "2 flat faces that are circles, and I can roll", sphere: "no flat faces, and I roll every way", cone: "1 flat face, a circle, and a point", pyramid: "a square face at the bottom and 4 triangle faces", cube: "6 flat faces, and they are all squares", box: "6 flat faces, and some of them are long rectangles" };
/** "I have 2 flat faces that are circles, and I can roll. What solid shape am I?" */
function riddle3_14(rnd: Rnd, level: Level, s: SolidKind): Question {
  const ws = shuffled(rnd, (Object.keys(SNAME14) as SolidKind[]).filter((x) => x !== s && !(s === "cube" && x === "box") && !(s === "box" && x === "cube")));
  return textQ(level, `I have ${RID3[s]}. What solid shape am I?`, a14(SNAME14[s]), ws.map((x) => [a14(SNAME14[x]), `${a14(SNAME14[x]).replace(/^./, (c) => c.toUpperCase())} has ${SDESC14[x]}.`]), `${a14(SNAME14[s])}. It has ${SDESC14[s]}.`);
}
/** "Which of these is a cylinder?" (solids, some turned). */
function selSolid14(rnd: Rnd, level: Level, s: SolidKind, turned: boolean): Question {
  const cs = shuffled(rnd, [0, 1, 2, 3, 4, 5]), ws = shuffled(rnd, (Object.keys(SNAME14) as SolidKind[]).filter((x) => x !== s && !(s === "cube" && x === "box") && !(s === "box" && x === "cube"))).slice(0, 3);
  const opt = (x: SolidKind, i: number): Opt => ({ label: `the ${COL14[cs[i]]} shape`, pic: solidPic14(x, cs[i], turned && rnd() < 0.7), ok: x === s, why: x === s ? `It has ${SDESC14[s]}: ${a14(SNAME14[s])}, however it is turned.` : `It is ${a14(SNAME14[x])}: it has ${SDESC14[x]}.` });
  return pickOne(rnd, level, `Which of these is ${a14(SNAME14[s])}?`, [opt(s, 0), ...ws.map((x, i) => opt(x, i + 1))]);
}
/** Things from the real world and their solid shapes. */
const THING14: Partial<Record<ObjectKind, [string, SolidKind]>> = { ball: ["ball", "sphere"], orange: ["orange", "sphere"], die: ["dice", "cube"], gift: ["gift", "cube"], book: ["book", "box"], cereal: ["cereal box", "box"],
  can: ["can", "cylinder"], candle: ["candle", "cylinder"], drum: ["drum", "cylinder"], partyhat: ["party hat", "cone"], trafficcone: ["traffic cone", "cone"] };
const THINGS14 = Object.keys(THING14) as ObjectKind[];
const ROLL14 = (s: SolidKind) => s === "sphere" || s === "cylinder" || s === "cone", STACK14 = (s: SolidKind) => s === "cube" || s === "box" || s === "cylinder";
/** A shelf of 2 rows: `k` items that are `is`, the rest not. */
function shelf14(rnd: Rnd, pool: (SolidKind | ObjectKind)[], is: (x: SolidKind | ObjectKind) => boolean, cols: number, k: number): CountPic {
  const yes = pool.filter(is), no = pool.filter((x) => !is(x)), items = shuffled(rnd, [...Array.from({ length: k }, () => pick(rnd, yes)), ...Array.from({ length: 2 * cols - k }, () => pick(rnd, no))]);
  return { kind: "shelf", rows: [items.slice(0, cols), items.slice(cols)] as SceneItem[][] };
}
const shapeOf14 = (x: SolidKind | ObjectKind): SolidKind => (x in SNAME14 ? (x as SolidKind) : THING14[x as ObjectKind]![1]);
/** "How many cylinders are on the shelf?" / "How many things on the shelf can roll?" */
function cntShelf14(rnd: Rnd, level: Level, things: boolean, q: "shape" | "roll" | "stack", cols: number): Question {
  const pool: (SolidKind | ObjectKind)[] = things ? THINGS14 : (Object.keys(SNAME14) as SolidKind[]), s = pick(rnd, ["sphere", "cube", "cylinder", "cone", "box"] as SolidKind[]);
  const is = (x: SolidKind | ObjectKind) => (q === "roll" ? ROLL14(shapeOf14(x)) : q === "stack" ? STACK14(shapeOf14(x)) : shapeOf14(x) === s), k = int(rnd, 2, Math.min(5, 2 * cols - 2)), n = 2 * cols;
  const question = q === "roll" ? "How many things on the shelf can roll?" : q === "stack" ? "How many things on the shelf can be stacked?" : things ? `How many things on the shelf have the shape of ${a14(SNAME14[s])}?` : `How many ${pl14(SNAME14[s])} are on the shelf?`;
  const how = q === "roll" ? "Spheres, cylinders and cones roll." : q === "stack" ? "Cubes, rectangular prisms and cylinders can be stacked." : `Look for ${SDESC14[s]}.`;
  return numQ(level, question, k, [[n - k, `${n - k} are the other ${things ? "things" : "shapes"}. ${how}`], [k + 1, `Check each one again. ${how}`], [k - 1, `Check each one again. ${how}`], [n, `${n} counts everything on the shelf. ${how}`]],
    `${k}. ${how}`, { pic: shelf14(rnd, pool, is, cols, k) });
}
/** "Kai traces every flat face of a solid shape and gets 2 circles. Which solid shape is it?" */
const TRACED14: Partial<Record<SolidKind, string>> = { cylinder: "2 circles", cube: "6 squares", pyramid: "1 square and 4 triangles", cone: "1 circle", box: "6 rectangles, some long and thin" };
function traced14(rnd: Rnd, level: Level, s: SolidKind): Question {
  const N = pick(rnd, NAMES), ws = shuffled(rnd, (Object.keys(SNAME14) as SolidKind[]).filter((x) => x !== s && !(s === "cube" && x === "box") && !(s === "box" && x === "cube")));
  return textQ(level, `${N} traces every flat face of a solid shape and gets ${TRACED14[s]}. Which solid shape is it?`, a14(SNAME14[s]), ws.map((x) => [a14(SNAME14[x]), `${a14(SNAME14[x]).replace(/^./, (c) => c.toUpperCase())} has ${SDESC14[x]}.`]), `${a14(SNAME14[s])}. It has ${SDESC14[s]}.`);
}
/** "How many of the flat faces of a pyramid are triangles?" */
function faceKind14(_rnd: Rnd, level: Level, s: "pyramid" | "cube" | "cylinder"): Question {
  const [w, n, all] = s === "pyramid" ? ["triangles", 4, 5] : s === "cube" ? ["squares", 6, 6] : ["circles", 2, 2];
  return numQ(level, `How many of the flat faces of ${a14(s)} are ${w}?`, n, [...(all !== n ? [[all, `${all} counts every face; the one at the bottom is a square.`]] : []), [n - 1, `Think of the faces at the back too: ${a14(s)} has ${SDESC14[s]}.`], [n + 1, `${cap(a14(s))} has ${SDESC14[s]}.`], [n + 2, `${cap(a14(s))} has ${SDESC14[s]}.`], [1, `Think of the faces at the back too: ${a14(s)} has ${SDESC14[s]}.`]],
    `${n}. ${cap(a14(s))} has ${SDESC14[s]}.`);
}
/** "Which flat shape is a face of both a cube and a pyramid?" / "… of a pyramid but not of a cube?" */
function faceOf14(rnd: Rnd, level: Level, mode: "both" | "but not"): Question {
  const [q, r, ws] = mode === "both"
    ? pick(rnd, [["Which flat shape is a face of both a cube and a pyramid?", "a square", [["a triangle", "A cube has no triangle faces."], ["a circle", "Neither has a circle face."], ["a hexagon", "Neither has a hexagon face."]]],
      ["Which flat shape is a face of both a cylinder and a cone?", "a circle", [["a square", "A cylinder and a cone have no square faces."], ["a triangle", "A cone looks like a triangle from the side, but its only flat face is a circle."], ["a hexagon", "Neither has a hexagon face."]]]] as [string, string, string[][]][])
    : pick(rnd, [["Which flat shape is a face of a pyramid but not of a cube?", "a triangle", [["a square", "Both have square faces: the pyramid's bottom is a square."], ["a circle", "Neither has a circle face."], ["a hexagon", "Neither has a hexagon face."]]],
      ["Which flat shape is a face of a cylinder but not of a pyramid?", "a circle", [["a square", "The pyramid has a square face, and a cylinder has none."], ["a triangle", "Triangles are faces of the pyramid, not of the cylinder."], ["a hexagon", "Neither has a hexagon face."]]]] as [string, string, string[][]][]);
  return textQ(level, q, r, shuffled(rnd, ws), `${r}. ${q.includes("cylinder and a cone") ? "A cylinder has 2 circle faces and a cone has 1." : q.includes("cube and a pyramid") ? "A cube's faces are squares, and a pyramid stands on a square." : q.includes("pyramid but") ? "A pyramid has 4 triangle faces; a cube has only squares." : "A cylinder has 2 circle faces; a pyramid has a square and triangles."}`);
}
const EVERY3_14: Partial<Record<SolidKind, [string, string[][]]>> = {
  sphere: ["It has no flat faces and no vertices.", [["It is a ball you can bounce.", "A marble or an orange is a sphere too: what makes a sphere is its shape."], ["It is as big as an orange.", "A sphere can be any size."], ["It has 1 flat face.", "A sphere has no flat face at all."], ["It is red.", "A sphere can be any colour."]]],
  cube: ["It has 6 flat faces that are squares.", [["It has dots on its faces.", "Only a dice has dots: a cube is any shape with 6 square faces."], ["It is small enough to hold.", "A cube can be any size."], ["It has 6 rectangle faces, some long.", "A cube's faces are all squares, the same size."], ["It is blue.", "A cube can be any colour."]]],
  cylinder: ["It has 2 flat faces that are circles.", [["It stands up on one end.", "A cylinder can lie on its side and is still a cylinder."], ["It is taller than it is wide.", "A cylinder can be short and wide, like a coin."], ["It has 1 flat face.", "A cylinder has 2 flat faces, one at each end."], ["It is green.", "A cylinder can be any colour."]]],
  cone: ["It has 1 flat face, a circle, and a point.", [["Its point is at the top.", "Turned over, its point is at the bottom: it is still a cone."], ["It holds ice cream.", "A party hat and a traffic cone are cones too."], ["It has 2 flat faces.", "A cone has only 1 flat face."], ["It is orange.", "A cone can be any colour."]]],
  box: ["It has 6 flat faces, 8 vertices and 12 edges.", [["It is long and flat, like a book.", "A rectangular prism can stand tall, like a cereal box."], ["All its faces are the same size.", "Some faces of a rectangular prism are long, some short."], ["It has 5 flat faces.", "A rectangular prism has 6 flat faces."], ["It is yellow.", "A rectangular prism can be any colour."]]],
  pyramid: ["It has a square face and 4 triangle faces.", [["Its point is at the top.", "Turned over, it is still a pyramid."], ["It is as big as a house.", "A pyramid can be any size."], ["It has 4 flat faces.", "A pyramid has 5 flat faces: 4 triangles and a square."], ["It is pink.", "A pyramid can be any colour."]]],
};
/** "Which is true about every cylinder?" */
function every3_14(rnd: Rnd, level: Level, s: SolidKind): Question {
  const [r, w] = EVERY3_14[s]!;
  return textQ(level, `Which is true about every ${SNAME14[s]}?`, r, shuffled(rnd, w), `${r} That is what makes a shape ${a14(SNAME14[s])}.`);
}
/** "Which solid shape can be stacked but cannot roll?" */
function rollStack14(rnd: Rnd, level: Level, mode: "stack" | "roll" | "neither"): Question {
  const q = mode === "stack" ? "Which solid shape can be stacked but cannot roll?" : mode === "roll" ? "Which solid shape can roll but cannot be stacked?" : "Which solid shape can neither roll nor be stacked?";
  const ok = (s: SolidKind) => (mode === "stack" ? STACK14(s) && !ROLL14(s) : mode === "roll" ? ROLL14(s) && !STACK14(s) : !ROLL14(s) && !STACK14(s));
  const r = pick(rnd, (Object.keys(SNAME14) as SolidKind[]).filter(ok)), say = (s: SolidKind) => `${a14(SNAME14[s]).replace(/^./, (c) => c.toUpperCase())} ${ROLL14(s) ? "can roll" : "cannot roll"} and ${STACK14(s) ? "can be stacked" : "cannot be stacked"}.`;
  return textQ(level, q, a14(SNAME14[r]), shuffled(rnd, (Object.keys(SNAME14) as SolidKind[]).filter((s) => !ok(s))).map((s) => [a14(SNAME14[s]), say(s)]), `${a14(SNAME14[r])}. ${say(r)}`);
}
const TDESC14: Partial<Record<SolidKind, string>> = { sphere: "no flat faces", cylinder: "2 flat faces that are circles", cube: "6 flat faces", box: "6 flat faces", cone: "1 flat face and a point" };
/** "Which thing has 2 flat faces that are circles?" */
function thingAttr14(rnd: Rnd, level: Level, s: "sphere" | "cylinder" | "box" | "cone"): Question {
  const has = (o: ObjectKind) => TDESC14[THING14[o]![1]] === TDESC14[s], ws = shuffled(rnd, THINGS14.filter((o) => !has(o)));
  const uniq = ws.filter((o, i) => ws.findIndex((x) => THING14[x]![1] === THING14[o]![1]) === i).slice(0, 3), r = pick(rnd, THINGS14.filter(has));
  const opt = (o: ObjectKind, ok: boolean): Opt => ({ label: `the ${THING14[o]![0]}`, pic: { kind: "object", o }, ok, why: `The ${THING14[o]![0]} is shaped like ${a14(SNAME14[THING14[o]![1]])}: ${SDESC14[THING14[o]![1]]}.` });
  return pickOne(rnd, level, `Which thing has ${TDESC14[s]}?`, [opt(r, true), ...uniq.map((o) => opt(o, false))]);
}
/** "Which thing has the same solid shape as a drum?" */
function thingSame14(rnd: Rnd, level: Level, s: SolidKind): Question {
  const [me, r] = shuffled(rnd, THINGS14.filter((o) => THING14[o]![1] === s)), ws = shuffled(rnd, THINGS14.filter((o) => THING14[o]![1] !== s));
  const uniq = ws.filter((o, i) => ws.findIndex((x) => THING14[x]![1] === THING14[o]![1]) === i).slice(0, 3), m = THING14[me]![0];
  const opt = (o: ObjectKind, ok: boolean): Opt => ({ label: `the ${THING14[o]![0]}`, pic: { kind: "object", o }, ok, why: ok ? `Both are shaped like ${a14(SNAME14[s])}.` : `The ${THING14[o]![0]} is shaped like ${a14(SNAME14[THING14[o]![1]])}; ${a14(m)} is shaped like ${a14(SNAME14[s])}.` });
  return pickOne(rnd, level, `Which thing has the same solid shape as ${a14(m)}?`, [opt(r, true), ...uniq.map((o) => opt(o, false))]);
}
/** "Kai needs a thing that can roll and can be stacked. Which thing?" */
function want14(rnd: Rnd, level: Level, mode: "both" | "stack" | "roll"): Question {
  const N = pick(rnd, NAMES), ok = (s: SolidKind) => (mode === "both" ? ROLL14(s) && STACK14(s) : mode === "stack" ? STACK14(s) && !ROLL14(s) : ROLL14(s) && !STACK14(s));
  const need = mode === "both" ? "can roll and can be stacked" : mode === "stack" ? "can be stacked but cannot roll" : "can roll but cannot be stacked";
  const ws = shuffled(rnd, THINGS14.filter((o) => !ok(THING14[o]![1]))), uniq = ws.filter((o, i) => ws.findIndex((x) => THING14[x]![1] === THING14[o]![1]) === i).slice(0, 3);
  const opt = (o: ObjectKind, yes: boolean): Opt => { const s = THING14[o]![1]; return { label: `the ${THING14[o]![0]}`, pic: { kind: "object", o }, ok: yes, why: `The ${THING14[o]![0]} is shaped like ${a14(SNAME14[s])}: it ${ROLL14(s) ? "can roll" : "cannot roll"} and ${STACK14(s) ? "can be stacked" : "cannot be stacked"}.` }; };
  return pickOne(rnd, level, `${N} needs a thing that ${need}. Which thing?`, [opt(pick(rnd, THINGS14.filter((o) => ok(THING14[o]![1]))), true), ...uniq.map((o) => opt(o, false))]);
}
/** "How many flat faces do the book and the can have in all?" (the things on a shelf). */
function facesThings14(rnd: Rnd, level: Level, k: 2 | 3): Question {
  const os = shuffled(rnd, THINGS14).filter((o, i, a) => a.findIndex((x) => THING14[x]![1] === THING14[o]![1]) === i).slice(0, k), f = os.map((o) => VEF14[THING14[o]![1]][0]), t = f.reduce((a, b) => a + b, 0);
  const said = os.map((o) => `the ${THING14[o]![0]}`), list = said.length === 2 ? said.join(" and ") : `${said.slice(0, -1).join(", ")} and ${said[said.length - 1]}`, why = os.map((o, i) => `the ${THING14[o]![0]} ${f[i]}`).join(", ");
  return numQ(level, `How many flat faces do ${list} have in all?`, t, [[t + 1, `Count each thing's flat faces: ${why}.`], [t - 1, `Count each thing's flat faces: ${why}.`], [t + 2, `Count each thing's flat faces: ${why}.`], [f[0], `${f[0]} is only ${said[0]}; add the others.`]],
    `${t}. Flat faces: ${why}.`, { pic: { kind: "shelf", rows: [os as SceneItem[]] } });
}
/** "This shape is made of a cylinder and one more solid shape. Which one?" */
const STACKS14: SolidKind[][] = [["cylinder", "cone"], ["cube", "pyramid"], ["box", "cylinder"], ["cylinder", "sphere"], ["box", "cube"], ["cube", "cone"], ["box", "cube", "pyramid"], ["cube", "cylinder", "cone"], ["box", "cylinder", "sphere"], ["cylinder", "cube", "pyramid"]];
function other14(rnd: Rnd, level: Level, n: 2 | 3): Question {
  const items = pick(rnd, STACKS14.filter((s) => s.length === n)), i = int(rnd, 0, n - 1), known = items.filter((_, j) => j !== i).map((s) => a14(SNAME14[s])), r = SNAME14[items[i]];
  const ws = shuffled(rnd, (Object.keys(SNAME14) as SolidKind[]).filter((s) => !items.includes(s) && !(items[i] === "cube" && s === "box") && !(items[i] === "box" && s === "cube")));
  return textQ(level, `This shape is made of ${known.join(" and ")}${n === 3 ? "," : ""} and one more solid shape. Which one?`, a14(r), [...ws.map((s) => [a14(SNAME14[s]), `There is no ${SNAME14[s]} in it: look for the shape with ${SDESC14[items[i]]}.`]), ...items.filter((s) => s !== items[i]).map((s) => [a14(SNAME14[s]), `The ${SNAME14[s]} is already named: look for the other shape, with ${SDESC14[items[i]]}.`])], `${a14(r)}. It has ${SDESC14[items[i]]}.`, { pic: { kind: "stack", items } });
}
/** "How many solid shapes make this tower?" */
function cntStack14(rnd: Rnd, level: Level, n: number): Question {
  const items = Array.from({ length: n }, (_, j) => (j === n - 1 ? pick(rnd, ["cone", "pyramid", "sphere", "cube"] as SolidKind[]) : pick(rnd, ["cube", "box", "cylinder"] as SolidKind[])));
  return numQ(level, "How many solid shapes make this tower?", n, [[n + 1, "Count each solid shape once, from the bottom up."], [n - 1, "Count each solid shape once, from the bottom up."], [n + 2, "Count each solid shape once, from the bottom up."]], `${n}. From the bottom up: ${items.map((s) => SNAME14[s]).join(", ")}.`, { pic: { kind: "stack", items } });
}
/** "What solid shape do these 2 cubes make together?" */
function sideBy14(rnd: Rnd, level: Level): Question {
  const n = int(rnd, 2, 3);
  return textQ(level, `What solid shape do these ${n} cubes make together?`, "a rectangular prism", shuffled(rnd, [["a cube", `Side by side they are ${n} times as long as they are tall: not a cube.`], ["a pyramid", "There is no point at the top: its faces are rectangles and squares."], ["a cylinder", "There are no circle faces and nothing curved."], ["a cone", "There is no point and no circle face."]]),
    `a rectangular prism. Together they have 6 flat faces, some long rectangles.`, { pic: { kind: "stack", items: Array.from({ length: n }, () => "cube" as SolidKind), side: true } });
}
/** Small cubes built into a rectangular prism: x across, y back, z up. */
const BUILD14: [number, number, number][][] = [[[0, 0, 0], [1, 0, 0], [0, 0, 1], [1, 0, 1]], [[0, 0, 0], [1, 0, 0], [2, 0, 0], [0, 1, 0], [1, 1, 0], [2, 1, 0]], [[0, 0, 0], [1, 0, 0], [2, 0, 0], [0, 0, 1], [1, 0, 1], [2, 0, 1]],
  [[0, 0, 0], [1, 0, 0], [0, 1, 0], [1, 1, 0]], [[0, 0, 0], [1, 0, 0], [2, 0, 0], [3, 0, 0], [0, 1, 0], [1, 1, 0], [2, 1, 0], [3, 1, 0]]];
const BIG14: [number, number, number][] = [0, 1].flatMap((x) => [0, 1].flatMap((y) => [0, 1].map((z) => [x, y, z] as [number, number, number])));
/** "How many small cubes make this rectangular prism?" (`hidden`: the big cube of 8, one at the back out of sight). */
function buildCnt14(rnd: Rnd, level: Level, hidden: boolean): Question {
  const cells = hidden ? BIG14 : pick(rnd, BUILD14), n = cells.length, why = "Count row by row, and the cubes at the back too.";
  return numQ(level, hidden ? "How many small cubes make this big cube? One is hidden at the back." : "How many small cubes make this rectangular prism?", n, [...(hidden ? [[7, "7 are the cubes you can see; one more is hidden at the back, under the top."]] : []), [n + 1, why], [n - 1, why], [n + 2, why]],
    `${n}. ${hidden ? "2 rows of 2 at the bottom and 2 rows of 2 on top." : "Count each row: every cube once."}`, { pic: { kind: "build", cells } });
}
/** "Kai puts 2 shapes like this one together. How many small cubes are there in all?" */
function buildDouble14(rnd: Rnd, level: Level): Question {
  const cells = pick(rnd, BUILD14.filter((c) => c.length <= 6)), n = cells.length, N = pick(rnd, NAMES);
  return numQ(level, `${N} puts 2 shapes like this one together. How many small cubes are there in all?`, 2 * n, [[n, `${n} is one shape; there are 2 of them.`], [2 * n + 1, `Each shape has ${n} cubes: add ${n} and ${n}.`], [2 * n - 1, `Each shape has ${n} cubes: add ${n} and ${n}.`], [n + 2, `Each shape has ${n} cubes: add ${n} and ${n}.`]],
    `${2 * n}. Each shape has ${n} small cubes, and there are 2 shapes.`, { pic: { kind: "build", cells } });
}
/** "Kai builds 2 towers of 4 cubes each and puts them side by side. How many cubes are in the new shape?" */
function towers14(rnd: Rnd, level: Level, k: number, lo: number, hi: number): Question {
  const n = int(rnd, lo, hi), N = pick(rnd, NAMES), t = k * n;
  return numQ(level, `${N} builds ${k} towers of ${n} cubes each and puts them side by side. How many cubes are in the new shape?`, t, [[n, `${n} is one tower; there are ${k}.`], [k + n, `Each tower has ${n} cubes: add ${n} for each of the ${k} towers.`], [t + 1, `Add ${n} for each tower.`], [t - 1, `Add ${n} for each tower.`]],
    `${t}. ${Array.from({ length: k }, () => n).join(" and ")}: ${t} cubes.`.replace(/^(\d+)\. (\d+) and/, "$1. $2 and"));
}
/** "How many flat faces do the solid shapes of this tower have in all?" */
function facesTower14(rnd: Rnd, level: Level, n: 2 | 3): Question {
  const items = pick(rnd, STACKS14.filter((s) => s.length === n)), f = items.map((s) => VEF14[s][0]), t = f.reduce((a, b) => a + b, 0), why = items.map((s, i) => `${a14(SNAME14[s])} ${f[i]}`).join(", ");
  return numQ(level, "How many flat faces do the solid shapes of this tower have in all?", t, [[t + 1, `Add the flat faces of each shape: ${why}.`], [t - 1, `Add the flat faces of each shape: ${why}.`], [n, `${n} is the number of shapes; add their flat faces.`], [t + 2, `Add the flat faces of each shape: ${why}.`]],
    `${t}. ${why}.`.replace(/^(\d+)\. a/, "$1. A"), { pic: { kind: "stack", items } });
}
/** Venn diagrams: two rings, each thing where it belongs. */
type Ring14 = { label: string; has: (p: Pt14[]) => boolean };
const RINGS14: Record<string, Ring14> = { "4 sides": { label: "4 sides", has: (p) => sides14(p) === 4 }, "3 sides": { label: "3 sides", has: (p) => sides14(p) === 3 },
  "equal sides": { label: "equal sides", has: equal14 }, "a square corner": { label: "a square corner", has: (p) => sq14(p) > 0 } };
const PAIRS14: [string, string][] = [["4 sides", "a square corner"], ["3 sides", "a square corner"], ["equal sides", "a square corner"]];
function venn14(rnd: Rnd, level: Level, solids: boolean, ask: "both" | "label" | "only" | "outside"): Question {
  const [ln, rn] = solids ? ["can roll", "can stack"] : pick(rnd, PAIRS14), maxs: Record<string, number> = { L: 3, B: 2, R: 3, O: 4 };
  const n: Record<string, number> = { L: int(rnd, 1, 3), B: int(rnd, 1, 2), R: int(rnd, 1, 3), O: ask === "outside" ? int(rnd, 1, 4) : int(rnd, 0, 2) };
  const items: VennItem[] = [], cs = () => int(rnd, 0, 5);
  for (const w of ["L", "B", "R", "O"] as const) {
    const inL = w === "L" || w === "B", inR = w === "R" || w === "B";
    if (solids) { const pool = (Object.keys(SNAME14) as SolidKind[]).filter((s) => ROLL14(s) === inL && STACK14(s) === inR); for (let i = 0; i < Math.min(n[w], maxs[w]); i++) items.push({ s: pick(rnd, pool), c: cs(), where: w }); }
    else { const pool = CONVEX14.filter((p) => RINGS14[ln].has(p) === inL && RINGS14[rn].has(p) === inR); for (const p of some14(rnd, pool, Math.min(n[w], pool.length))) { const c = cs(); items.push({ shape: { pts: p, c }, c, where: w }); } }
  }
  const c = (w: string) => items.filter((x) => x.where === w).length, L = c("L"), B = c("B"), R = c("R"), O = c("O"), all = items.length;
  const pic: CountPic = { kind: "venn2", left: ln, right: rn, items }, lab = pick(rnd, [ln, rn]), inLab = lab === ln ? L + B : R + B;
  const labQ = solids ? `How many shapes ${lab}?` : `How many shapes have ${lab}?`;
  if (ask === "both") return numQ(level, "How many shapes are in both rings?", B, [[L + B, `${L + B} is the whole left ring; only the middle part is in both.`], [R + B, `${R + B} is the whole right ring; only the middle part is in both.`], [B + 1, "Count only the shapes where the rings cross."], [L + R, "Those are in one ring only; count the middle part."], [B + 2, "Count only the shapes where the rings cross."], [B - 1, "Count only the shapes where the rings cross."]], `${B}. ${B} ${B === 1 ? "shape is" : "shapes are"} in the middle, where the rings cross.`, { pic });
  if (ask === "label") return numQ(level, labQ, inLab, [[lab === ln ? L : R, `The shapes in the middle are in this ring too: count them as well.`], [all, `${all} counts every shape; some are not in this ring.`], [inLab + 1, "Count every shape inside this ring, the middle part too."], [B, "That is only the middle part; count the whole ring."], [inLab - 1, "Count every shape inside this ring, the middle part too."], [inLab + 2, "Count every shape inside this ring, the middle part too."]], `${inLab}. All the shapes inside the "${lab}" ring, the middle part too.`, { pic });
  if (ask === "only") return numQ(level, "How many shapes are in only one ring?", L + R, [[L + R + B, "The shapes in the middle are in both rings: leave them out."], [L, `${L} is only the left ring; add the right one.`], [R, `${R} is only the right ring; add the left one.`], [L + R + 1, "Count the shapes in one ring only, left and right, not the middle."], [L + R - 1, "Count the shapes in one ring only, left and right, not the middle."], [L + R + 2, "Count the shapes in one ring only, left and right, not the middle."], [B, "Those are in both rings; count the ones in one ring only."]], `${L + R}. ${L} only in the left ring and ${R} only in the right ring.`, { pic });
  return numQ(level, "How many shapes are outside both rings?", O, [[O + 1, "Count only the shapes that are in no ring."], [O - 1, "Count only the shapes that are in no ring."], [all - O, `${all - O} are the shapes inside the rings.`], [B, "Those are in both rings; count the ones in no ring."], [O + 2, "Count only the shapes that are in no ring."]], `${O}. They fit neither ring.`, { pic });
}

const T14 = {
  attributes: (rnd: Rnd): Question[] => [every14(rnd, "easy", "triangle"), same14(rnd, "easy", pick(rnd, ["triangle", "square"])), every14(rnd, "medium", pick(rnd, ["square", "rectangle"])), same14(rnd, "medium", pick(rnd, ["rectangle", "pentagon"])),
    every14(rnd, "hard", "hexagon"), same14(rnd, "hard", pick(rnd, ["hexagon", "octagon"]))],
  compare: (rnd: Rnd): Question[] => [both14(rnd, "easy", PS14([3, 4]).filter(convex14), "sides"), moreSV14(rnd, "easy", PS14([3]), PS14([4, 5]), "sides"), only14(rnd, "medium", PS14([3, 4, 5]), pick(rnd, ["sides", "vertices"] as const)),
    moreSV14(rnd, "medium", PS14([3, 4]), PS14([6]), "vertices"), both14(rnd, "hard", SH14, "vertices"), moreSV14(rnd, "hard", PS14([3, 4]), PS14([7, 8]), "sides")],
  count: (rnd: Rnd): Question[] => [cnt14(rnd, "easy", [3, 4], "sides"), cnt14(rnd, "easy", [4, 5], "vertices"), pickN14(rnd, "medium", pick(rnd, [5, 6]), "vertices"), cnt14(rnd, "medium", [6, 7], "sides"), total14(rnd, "hard", [6, 7, 8]), pickN14(rnd, "hard", pick(rnd, [7, 8]), "sides")],
  open: (rnd: Rnd): Question[] => [pickOC14(rnd, "easy", "closed"), pickOC14(rnd, "easy", "open"), cntOC14(rnd, "medium", int(rnd, 5, 6), "closed"), whyOpen14(rnd, "medium"), cntOC14(rnd, "hard", int(rnd, 7, 8), "open"), join14(rnd, "hard")],
  sort: (rnd: Rnd): Question[] => [belong14(rnd, "easy", pick(rnd, ["3 sides", "4 sides"])), rule14(rnd, "easy", ["3 sides", "4 sides"]), belong14(rnd, "medium", pick(rnd, ["5 sides", "6 sides", "equal sides"])), rule14(rnd, "medium", ["4 sides", "5 sides", "6 sides", "equal sides"]), odd14(rnd, "hard"), odd14(rnd, "hard")],
  sqCorners: (rnd: Rnd): Question[] => [cntSq14(rnd, "easy", [0, 1, 4]), exactSq14(rnd, "easy", 1), cntSq14(rnd, "medium", [2, 3]), exactSq14(rnd, "medium", pick(rnd, [2, 3])), sumSq14(rnd, "hard"), noSq14(rnd, "hard")],
  equal: (rnd: Rnd): Question[] => [eqPick14(rnd, "easy"), riddleSq14(rnd, "easy"), eqRed14(rnd, "medium", [3, 4]), riddleRect14(rnd, "medium"), eqRed14(rnd, "hard", [6, 8]), twoTwoQ14(rnd, "hard")],
  explain: (rnd: Rnd): Question[] => [whyIs14(rnd, "easy", "triangle"), whyNot14(rnd, "easy", "open"), whyIs14(rnd, "medium", pick(rnd, ["pentagon", "hexagon"])), whyNot14(rnd, "medium", "unequal"), whyNot14(rnd, "hard", "count"), whyIs14(rnd, "hard", "octagon")],
  select: (rnd: Rnd): Question[] => [selName14(rnd, "easy", "triangle"), cntName14(rnd, "easy", "triangle", 5), selName14(rnd, "medium", "hexagon"), cntName14(rnd, "medium", "hexagon", 6), selName14(rnd, "hard", pick(rnd, ["pentagon", "octagon"])), cntName14(rnd, "hard", "pentagon", 8)],
  squares: (rnd: Rnd): Question[] => [everySq14(rnd, "easy"), selSq14(rnd, "easy", false), cntName14(rnd, "medium", "square", 6), selRect14(rnd, "medium"), cntName14(rnd, "hard", "rectangle", 8), selSq14(rnd, "hard", true)],
  name: (rnd: Rnd): Question[] => [riddle14(rnd, "easy"), drawPick14(rnd, "easy", [3, 4]), strawsBoth14(rnd, "medium"), riddle14(rnd, "medium"), drawPick14(rnd, "hard", [5, 6]), strawsLeft14(rnd, "hard")],
  compose: (rnd: Rnd): Question[] => [cntPieces14(rnd, "easy", pick(rnd, ["sq4sq", "rect3sq", "rh2tri", "rect2sq"])), whichPieces14(rnd, "easy", pick(rnd, ["sq2tri", "rect2sq", "circ2half", "rh2tri"])), gap14(rnd, "medium", pick(rnd, ["sq4tri", "trap3", "trapSqTri", "rect3sq", "sq2rect"])),
    cntPieces14(rnd, "medium", pick(rnd, ["trap3tri", "bigTri4", "sq4tri", "trap3"])), whichPieces14(rnd, "hard", pick(rnd, ["hex3rh", "hex2trap", "circ4q", "bigTri4"])), gap14(rnd, "hard", pick(rnd, ["hexTRT", "trapRhTri", "circ4q", "hex3rh"]))],
  composeWhich: (rnd: Rnd): Question[] => [canMake14(rnd, "easy", pick(rnd, ["circ2half", "rect2sq"])), whichMake14(rnd, "easy", "rhombus"), canMake14(rnd, "medium", pick(rnd, ["trap3tri", "sq2rect", "half2q", "tri2tri"])), whichMake14(rnd, "medium", "trapezoid"),
    canMake14(rnd, "hard", pick(rnd, ["hex6tri", "hex2trap", "circ4q", "sq4tri"])), whichMake14(rnd, "hard", "hexagon")],
  composeNew: (rnd: Rnd): Question[] => [twoStep14(rnd, "easy", "sq2rect"), circles14(rnd, "easy", 2), twoStep14(rnd, "medium", pick(rnd, ["hex2trap", "hex3rh"])), gap14(rnd, "medium", "hex6tri"), twoStep14(rnd, "hard", pick(rnd, ["rect2bigsq", "hexTRT", "trapRhTri"])), circles14(rnd, "hard", 4)],
  vef: (rnd: Rnd): Question[] => [cntVEF14(rnd, "easy", pick(rnd, ["box", "pyramid"] as SolidKind[]), "faces"), cntVEF14(rnd, "easy", pick(rnd, ["box", "pyramid", "cube"] as SolidKind[]), "vertices"), cntVEF14(rnd, "medium", pick(rnd, ["box", "pyramid"] as SolidKind[]), "edges"),
    sumFV14(rnd, "medium", pick(rnd, ["cube", "box", "pyramid"] as SolidKind[])), sumTwo14(rnd, "hard", "flat faces", ["cube", "box", "pyramid", "cylinder", "cone"]), sumTwo14(rnd, "hard", pick(rnd, ["edges", "vertices"] as const), ["cube", "box", "pyramid"])],
  vefCompare: (rnd: Rnd): Question[] => [whichMore14(rnd, "easy", "flat faces", ...(pick(rnd, [["cylinder", "cone"], ["cone", "cylinder"], ["cube", "box"], ["cube", "cylinder"]]) as [SolidKind, SolidKind])), sameAs14(rnd, "easy"),
    moreVEF14(rnd, "medium", "vertices", pick(rnd, ["cube", "box"] as SolidKind[]), "pyramid"), whichMore14(rnd, "medium", "edges", ...(shuffled(rnd, ["pyramid", pick(rnd, ["cube", "box"])]) as [SolidKind, SolidKind])),
    moreVEF14(rnd, "hard", "flat faces", pick(rnd, ["cube", "box", "pyramid"] as SolidKind[]), pick(rnd, ["cylinder", "cone"] as SolidKind[])), moreVEF14(rnd, "hard", pick(rnd, ["edges", "vertices"] as const), pick(rnd, ["cube", "box"] as SolidKind[]), "pyramid", true)],
  name3: (rnd: Rnd): Question[] => [nameT14(rnd, "easy", pick(rnd, ["box", "pyramid"] as SolidKind[]), false), riddle3_14(rnd, "easy", pick(rnd, ["cylinder", "sphere"] as SolidKind[])), nameT14(rnd, "medium", pick(rnd, ["cylinder", "cone"] as SolidKind[]), true),
    riddle3_14(rnd, "medium", pick(rnd, ["cone", "pyramid"] as SolidKind[])), nameT14(rnd, "hard", "box", true), riddle3_14(rnd, "hard", pick(rnd, ["cube", "box"] as SolidKind[]))],
  select3: (rnd: Rnd): Question[] => [selSolid14(rnd, "easy", pick(rnd, ["cube", "cylinder"] as SolidKind[]), false), cntShelf14(rnd, "easy", false, "shape", 3), selSolid14(rnd, "medium", pick(rnd, ["cylinder", "cone"] as SolidKind[]), true),
    cntShelf14(rnd, "medium", false, "shape", 4), selSolid14(rnd, "hard", "box", true), cntShelf14(rnd, "hard", true, "shape", 4)],
  faces3: (rnd: Rnd): Question[] => [traced14(rnd, "easy", pick(rnd, ["cylinder", "cube"] as SolidKind[])), faceKind14(rnd, "easy", pick(rnd, ["cube", "cylinder"] as const)), faceOf14(rnd, "medium", "both"), traced14(rnd, "medium", pick(rnd, ["cone", "pyramid"] as SolidKind[])),
    faceOf14(rnd, "hard", "but not"), pick(rnd, [() => traced14(rnd, "hard", "box"), () => faceKind14(rnd, "hard", "pyramid")])()],
  attr3: (rnd: Rnd): Question[] => [every3_14(rnd, "easy", pick(rnd, ["sphere", "cube"] as SolidKind[])), rollStack14(rnd, "easy", "stack"), every3_14(rnd, "medium", pick(rnd, ["cylinder", "cone"] as SolidKind[])), rollStack14(rnd, "medium", "roll"),
    every3_14(rnd, "hard", pick(rnd, ["box", "pyramid"] as SolidKind[])), rollStack14(rnd, "hard", "neither")],
  world3: (rnd: Rnd): Question[] => [thingAttr14(rnd, "easy", pick(rnd, ["sphere", "cylinder"] as const)), thingSame14(rnd, "easy", pick(rnd, ["cylinder", "sphere"] as SolidKind[])), thingAttr14(rnd, "medium", "box"), thingSame14(rnd, "medium", pick(rnd, ["box", "cone"] as SolidKind[])),
    thingAttr14(rnd, "hard", "cone"), cntShelf14(rnd, "hard", true, "roll", 4)],
  compose3: (rnd: Rnd): Question[] => [other14(rnd, "easy", 2), cntStack14(rnd, "easy", int(rnd, 2, 3)), sideBy14(rnd, "medium"), buildCnt14(rnd, "medium", false), other14(rnd, "hard", 3), buildCnt14(rnd, "hard", true)],
  bigger3: (rnd: Rnd): Question[] => [towers14(rnd, "easy", 2, 2, 3), buildDouble14(rnd, "easy"), facesTower14(rnd, "medium", 2), towers14(rnd, "medium", 2, 4, 6), facesTower14(rnd, "hard", 3), towers14(rnd, "hard", 3, 3, 5)],
  venn: (rnd: Rnd): Question[] => [venn14(rnd, "easy", false, "both"), venn14(rnd, "easy", false, "label"), venn14(rnd, "medium", false, "only"), venn14(rnd, "medium", false, "outside"), venn14(rnd, "hard", true, "label"), venn14(rnd, "hard", true, "only")],
  world3b: (rnd: Rnd): Question[] => [want14(rnd, "easy", "both"), cntShelf14(rnd, "easy", true, "roll", 3), facesThings14(rnd, "medium", 2), want14(rnd, "medium", pick(rnd, ["stack", "roll"] as const)), cntShelf14(rnd, "hard", true, "stack", 4), facesThings14(rnd, "hard", 3)],
};

const DEF14: IntroPart = { heading: "What makes a shape", text: "A shape is named by its sides and corners: a triangle has 3 straight sides, a pentagon 5, a hexagon 6, an octagon 8. A square has 4 equal sides and 4 square corners; a rectangle has 4 sides and 4 square corners. Colour, size and turning never change a shape." };
const DOTS14: IntroPart = { heading: "Dot paper", text: "The shapes are drawn on dots. A side goes from one corner to the next; a vertex is a corner where two sides meet. A closed shape has as many vertices as sides. Count each one once: mark where you start." };
const SQC14: IntroPart = { heading: "Square corners", text: "A square corner fits the corner of a page exactly. Some corners are wider, some narrower: they are not square corners. A corner pushed inward does not count." };
const PIECE14: IntroPart = { heading: "Pieces", text: "Small shapes put together make a bigger shape. Look at its outside edge to name it. Pattern blocks all have sides of the same length: 2 triangles make a rhombus (a diamond), 3 triangles a trapezoid, 6 triangles a hexagon." };
const SOL14: IntroPart = { heading: "Solid shapes", text: "A cube has 6 square faces. A rectangular prism, like a book or a cereal box, has 6 faces, some long rectangles. A pyramid has a square face and 4 triangle faces. A cylinder has 2 circle faces, a cone 1 circle face and a point, a sphere no flat face." };
const VEF14I: IntroPart = { heading: "Faces, edges, vertices", text: "A face is a flat side. An edge is where two faces meet. A vertex is a corner where edges meet. A cube and a rectangular prism have 6 faces, 12 edges and 8 vertices; a pyramid 5 faces, 8 edges and 5 vertices. Some are at the back: count them too." };
const RS14: IntroPart = { heading: "Roll and stack", text: "A shape with a curved side can roll: a sphere, a cylinder, a cone. A shape with flat faces top and bottom can be stacked: a cube, a rectangular prism, a cylinder. A pyramid does neither." };
const I14 = {
  attributes: [DEF14, { heading: "Every one, or only some", text: "What is true about every triangle is what makes it a triangle: 3 straight sides and 3 vertices. Some triangles have a square corner or equal sides, but not all of them. Turned, flipped, painted or made bigger, a shape keeps its name." }, ex("A stop sign turned upside down still has 8 sides: it is still **an octagon**.")],
  compare: [DOTS14, { heading: "Alike and different", text: "To compare two shapes, count the sides or vertices of each and check whether all the sides are the same length (equal sides). Both have it when it is true for each one; only one has it when the other does not. How many more: take the smaller number away from the bigger." }, ex("A stop sign has 8 sides and a yield sign 3: the stop sign has **5** more.")],
  count: [DOTS14, { heading: "Odd shapes", text: "A shape can be long, thin, turned, or have a corner pushed in: count it all the same. Sides and vertices in all: add the two numbers, which are the same." }, ex("A star has 10 sides and 10 vertices: **20** in all.")],
  open: [{ heading: "Open and closed", text: "A closed shape has no gap: its lines meet all the way around. An open shape has a gap: two ends do not meet. A triangle, a square or any named shape is always closed. Joining the two ends with a straight line closes the shape; if that line goes on straight from a side, it makes that side longer, not a new side." }, ex("A fence with the gate open is **open**; with the gate shut it is closed.")],
  sort: [DOTS14, { heading: "Sorting rules", text: "A sorting rule says what every shape of a group has: 3 sides, 4 sides, 5 sides, 6 sides, or equal sides (all its sides the same length). To find the shape that does not belong, find what the other three share." }, ex("A ball, an orange and a marble are round; a book **does not belong**.")],
  sqCorners: [SQC14, DOTS14, ex("A sheet of paper has **4** square corners; a slice of pizza has none.")],
  equal: [{ heading: "Equal sides", text: "Sides are equal when they are the same length. On dot paper, count the spaces between the dots along each side; a slanted side is compared with other slanted sides. A unit is one space. A square: 4 equal sides and 4 square corners. A rectangle: 4 square corners, its sides 2 long and 2 short (or all equal: a square). A diamond: 4 equal sides, no square corner." }, ex("A door is a long rectangle: **2 long sides and 2 short sides**.")],
  explain: [DEF14, { heading: "A good reason", text: "To explain a shape's name, say what makes it: the number of sides, closed, equal sides, square corners. Colour, size or turning is never a reason. A shape is not a square when it is open, has another number of sides, or its sides are not equal." }, ex("This is a triangle **because it is closed with 3 straight sides**, not because it is red.")],
  select: [DEF14, { heading: "Odd-looking shapes", text: "A hexagon does not have to look like a honeycomb cell: any closed shape with 6 straight sides is a hexagon, even long or with a corner pushed in. An open shape is not a triangle or any named shape." }, ex("A nut with 6 sides and a long 6-sided sign are both **hexagons**.")],
  squares: [{ heading: "Squares are rectangles", text: "A rectangle has 4 sides and 4 square corners. A square has that too, and its 4 sides are equal: every square is a rectangle, but only some rectangles are squares. A square standing on a corner is still a square; a diamond is not, its corners are not square corners." }, ex("A chess board is a square, so it is **a rectangle too**.")],
  name: [DEF14, { heading: "Riddles and straws", text: "A riddle tells what a shape has: find the shape that has all of it. A triangle has 3 sides, so a shape with 1 more side has 4. Each straw makes one side: count the sides of each shape to know the straws." }, ex("A shape with twice as many sides as a triangle has 6: **a hexagon**.")],
  compose: [PIECE14, { heading: "A gap", text: "When a piece is missing, look at the gap: its sides and corners tell which piece fills it. A half circle has a curved side and a straight side; a quarter circle a curved side and a square corner." }, ex("Two slices of toast cut corner to corner are **2 triangles**.")],
  composeWhich: [PIECE14, { heading: "Which shape can you make", text: "Fit the pieces together in your mind. 2 squares side by side make a rectangle, 2 half circles a circle, 4 quarter circles a circle, 2 trapezoids a hexagon. Pattern blocks fit when they cover the same number of small triangles: a rhombus covers 2, a trapezoid 3, a hexagon 6." }, ex("Two triangle sandwiches put back together make **a square** sandwich.")],
  composeNew: [PIECE14, { heading: "Pieces made of pieces", text: "A shape made of pieces can be made again from smaller pieces: add the small pieces of each part. 2 half circles make a circle, so each circle needs 2; 4 quarter circles make a circle, so each needs 4." }, ex("2 pizzas cut in 4 slices each: **8** slices.")],
  vef: [SOL14, VEF14I, ex("A shoe box has 6 faces and 8 vertices: **14** in all.")],
  vefCompare: [VEF14I, { heading: "Comparing", text: "A cylinder has 2 flat faces and a cone 1; a sphere has none. To find how many more, take the smaller number from the bigger. A cube and a rectangular prism have the same numbers." }, ex("A dice has 6 faces and a can 2 flat faces: the dice has **4** more.")],
  name3: [SOL14, { heading: "Turned", text: "A cylinder lying on its side is still a cylinder; a cone with its point down is still a cone; a rectangular prism standing on its end is still a rectangular prism. Name a solid by its faces, not by how it stands." }, ex("An ice cream cone has its point down, and it is still **a cone**.")],
  select3: [SOL14, { heading: "Find them all", text: "Look at each solid's faces: two circles is a cylinder, one circle and a point is a cone, all squares is a cube. Turned or of another colour, it is the same shape. Things around us have these shapes too." }, ex("A can lying down is **a cylinder**.")],
  faces3: [SOL14, { heading: "Tracing faces", text: "Trace each flat face of a solid on paper: a cube gives 6 squares, a cylinder 2 circles, a cone 1 circle, a pyramid 1 square and 4 triangles, a rectangular prism 6 rectangles." }, ex("A tent shaped like a pyramid traced gives **1 square and 4 triangles**.")],
  attr3: [SOL14, RS14, { heading: "Every one", text: "What is true of every cylinder is what makes it one: 2 circle faces. Its colour, size or how it stands can change." }],
  world3: [SOL14, { heading: "Things around us", text: "A ball and an orange are spheres; a dice and a gift box are cubes; a book and a cereal box are rectangular prisms; a can, a candle and a drum are cylinders; a party hat and a traffic cone are cones." }, RS14],
  compose3: [SOL14, { heading: "Building with solids", text: "Solid shapes put together make new shapes: a cone on a cylinder makes a rocket, a pyramid on a cube a house. Cubes side by side make a rectangular prism. Count the small cubes row by row; a cube hidden at the back counts too." }, ex("A snowman is 2 spheres, one on the other: **2** solid shapes.")],
  bigger3: [SOL14, { heading: "Bigger shapes", text: "Towers of cubes put side by side make a bigger rectangular prism: add the cubes of each tower. Two shapes alike have twice the cubes. The flat faces of a tower: add the flat faces of each shape." }, ex("3 towers of 2 cubes: 2, 4, 6, so **6** cubes.")],
  venn: [{ heading: "Two rings", text: "Each ring holds the shapes that have its label. Where the rings cross, the shapes have both. A shape in no ring has neither. The shapes with a label are all inside its ring, the middle part too; only one ring leaves out the middle." }, SQC14, RS14],
  world3b: [{ heading: "Things around us", text: "A ball and an orange are spheres; a dice and a gift box are cubes; a book and a cereal box are rectangular prisms; a can, a candle and a drum are cylinders; a party hat and a traffic cone are cones." }, RS14, { heading: "Flat faces", text: "A cube or a rectangular prism has 6 flat faces, a cylinder 2, a cone 1, a sphere none: add them for several things." }],
};

/** Shared with Grade 2 Topic 13 (shapes), which reasons further with the same shapes and solids. */
export { SH14, OPEN14, CURVE14, COL14, corners14, sides14, lens14, sq14, equal14, convex14, turn14, turns14, VEF14, SNAME14, SDESC14 };

// ==== Topic 15: Equal Shares of Circles and Rectangles (owner, 3 Dec 2026). Kindergarten has no equal shares. Grade 1
// (Common Core 1.G.A.3): circles and rectangles cut into 2 or 4 parts, equal or not; halves, fourths and quarters; the
// whole as 2 halves or 4 fourths; more equal parts make smaller parts; halves and fourths of one shape cut in different
// ways are the same size, whatever their shape; sharing stories modelled with the parts ====
type Pt15 = [number, number];
/** Equal halves or fourths, unequal parts (2 or 4), equal thirds, or a half and two fourths (3 parts). */
type K15 = "halves" | "fourths" | "uneq2" | "uneq4" | "thirds" | "mix";
type F15 = "square" | "wide" | "tall" | "circle";
const SIZE15: Record<Exclude<F15, "circle">, [number, number]> = { square: [4, 4], wide: [8, 4], tall: [4, 8] };
/** Strips side by side (`across`) or one under the other, each a share of the whole (the shares add up to 1). */
const strips15 = (w: number, h: number, fr: number[], across: boolean): Pt15[][] => {
  let a = 0;
  return fr.map((f) => { const b = a + f, p: Pt15[] = across ? [[a * w, 0], [b * w, 0], [b * w, h], [a * w, h]] : [[0, a * h], [w, a * h], [w, b * h], [0, b * h]]; a = b; return p; });
};
const grid15 = (w: number, h: number, fx: number, fy: number): Pt15[][] => { const x = fx * w, y = fy * h; return [[[0, 0], [x, 0], [x, y], [0, y]], [[x, 0], [w, 0], [w, y], [x, y]], [[0, y], [x, y], [x, h], [0, h]], [[x, y], [w, y], [w, h], [x, h]]]; };
const diag15 = (w: number, h: number, k: number): Pt15[][] => (k ? [[[w, 0], [w, h], [0, h]], [[0, 0], [w, 0], [0, h]]] : [[[0, 0], [w, 0], [w, h]], [[0, 0], [w, h], [0, h]]]);
const cross15 = (w: number): Pt15[][] => { const c = w / 2; return [[[0, 0], [w, 0], [c, c]], [[w, 0], [w, w], [c, c]], [[w, w], [0, w], [c, c]], [[0, w], [0, 0], [c, c]]]; };
/** A cut from a corner to the middle of the far long side (never close to the diagonal): a triangle and the rest (1 fourth
 * and 3 fourths, not equal). */
const corner15 = (w: number, h: number, k: number): Pt15[][] => (h > w
  ? (k ? [[[w, 0], [0, 0], [0, h / 2]], [[w, 0], [w, h], [0, h], [0, h / 2]]] : [[[0, 0], [w, 0], [w, h / 2]], [[0, 0], [w, h / 2], [w, h], [0, h]]])
  : (k ? [[[w, 0], [w, h], [w / 2, h]], [[0, 0], [w, 0], [w / 2, h], [0, h]]] : [[[0, 0], [w / 2, h], [0, h]], [[0, 0], [w, 0], [w, h], [w / 2, h]]]));
/** A half, and the other half cut into halves again. */
const mix15 = (w: number, h: number, across: boolean): Pt15[][] => (across ? [[[0, 0], [w / 2, 0], [w / 2, h], [0, h]], [[w / 2, 0], [w, 0], [w, h / 2], [w / 2, h / 2]], [[w / 2, h / 2], [w, h / 2], [w, h], [w / 2, h]]]
  : [[[0, 0], [w, 0], [w, h / 2], [0, h / 2]], [[0, h / 2], [w / 2, h / 2], [w / 2, h], [0, h]], [[w / 2, h / 2], [w, h / 2], [w, h], [w / 2, h]]]);
/** Every way here to cut a rectangle of that form into that kind of parts. */
function ways15(form: Exclude<F15, "circle">, k: K15): Pt15[][][] {
  const [w, h] = SIZE15[form], q = [0.25, 0.25, 0.25, 0.25];
  const list: Record<K15, Pt15[][][]> = {
    halves: [strips15(w, h, [0.5, 0.5], true), strips15(w, h, [0.5, 0.5], false), diag15(w, h, 0), diag15(w, h, 1)],
    fourths: [strips15(w, h, q, true), strips15(w, h, q, false), grid15(w, h, 0.5, 0.5), ...(form === "square" ? [cross15(w)] : [])],
    uneq2: [strips15(w, h, [0.25, 0.75], true), strips15(w, h, [0.75, 0.25], false), strips15(w, h, [0.375, 0.625], form !== "tall"), corner15(w, h, 0), corner15(w, h, 1)],
    uneq4: [strips15(w, h, [0.125, 0.25, 0.25, 0.375], form !== "tall"), strips15(w, h, [0.25, 0.125, 0.375, 0.25], form === "tall"), grid15(w, h, 0.25, 0.5), grid15(w, h, 0.5, 0.25), grid15(w, h, 0.3, 0.65)],
    thirds: [strips15(w, h, [1 / 3, 1 / 3, 1 / 3], form !== "tall")],
    mix: [mix15(w, h, true), mix15(w, h, false)],
  };
  return list[k];
}
/** The parts of a circle cut from its centre (the sizes of the parts in degrees). */
const SPANS15: Record<K15, number[][]> = { halves: [[180, 180]], fourths: [[90, 90, 90, 90]], uneq2: [[120, 240], [100, 260], [140, 220]], uneq4: [[60, 120, 90, 90], [45, 135, 45, 135], [70, 110, 70, 110], [50, 100, 90, 120]], thirds: [[120, 120, 120]], mix: [[180, 90, 90]] };
const arcs15 = (a0: number, sp: number[]): [number, number][] => { let a = a0; return sp.map((x) => { const r: [number, number] = [a, a + x]; a += x; return r; }); };
const key15 = (s: Share) => JSON.stringify(s.parts);
/** n different shares of kind k on that form (a rectangle cut in different ways, a circle turned differently). */
function cuts15(rnd: Rnd, k: K15, form: F15, n: number, not: Share[] = []): Share[] {
  const seen = new Set(not.map(key15)), out: Share[] = [];
  const all: Share[] = form === "circle" ? shuffled(rnd, SPANS15[k]).flatMap((sp) => shuffled(rnd, [0, 30, 45, 60, 90, 120, 135]).map((a0) => ({ shape: "circle" as const, parts: arcs15(a0, sp) })))
    : shuffled(rnd, ways15(form, k)).map((parts) => ({ shape: "rect" as const, w: SIZE15[form][0], h: SIZE15[form][1], parts }));
  for (const s of all) { if (out.length === n) break; if (seen.has(key15(s))) continue; seen.add(key15(s)); out.push(s); }
  if (out.length < n) throw new Error(`cuts15: ${k} ${form} ${n}`);
  return out;
}
const cut15 = (rnd: Rnd, k: K15, form: F15) => cuts15(rnd, k, form, 1)[0];
/** A form that can be cut into that kind of parts. */
const formFor15 = (rnd: Rnd, k: K15, forms: F15[] = ["square", "wide", "tall", "circle"]) => pick(rnd, forms.filter((f) => f === "circle" || ways15(f, k).length));
const share15 = (s: Share, extra: Partial<Share> = {}): CountPic => ({ kind: "share", s: { ...s, ...extra } as Share });
/** Food for a form: a pizza or a pie is round, toast square, a cake long. */
const FOOD15: Record<F15, [ShareLook, string][]> = { circle: [["pizza", "pizza"], ["pie", "pie"]], square: [["toast", "slice of toast"]], wide: [["cake", "cake"]], tall: [["plain", "shape"]] };
const OF15: Record<K15, string> = { halves: "2 equal parts", fourths: "4 equal parts", thirds: "3 equal parts", uneq2: "Not equal", uneq4: "Not equal", mix: "Not equal" };
const NPARTS15: Record<K15, number> = { halves: 2, fourths: 4, thirds: 3, uneq2: 2, uneq4: 4, mix: 3 };
const isEq15 = (k: K15) => k === "halves" || k === "fourths" || k === "thirds";
const COL15 = ["blue", "green", "orange", "yellow", "pink", "purple"];
/** A question whose answers are 4 shares (each of its own colour). */
function pickShare15(rnd: Rnd, level: Level, question: string, right: Share, why: string, wrongs: [Share, string][], extra: Partial<Question> = {}): Question {
  const cs = shuffled(rnd, [0, 1, 2, 3, 4, 5]);
  const opt = (s: Share, i: number, ok: boolean, w: string): Opt => ({ label: `the ${COL15[cs[i]]} shape`, pic: share15(s, { c: cs[i] }), ok, why: w });
  return pickOne(rnd, level, question, [opt(right, 0, true, why), ...wrongs.slice(0, 3).map(([s, w], i) => opt(s, i + 1, false, w))], extra);
}
const whyK15 = (k: K15, want: number) => (k === "uneq2" || k === "uneq4" ? `Its ${NPARTS15[k]} parts are not the same size: they are not equal parts.` : k === "mix" ? "Its 3 parts are not the same size: one is bigger than the other two."
  : NPARTS15[k] === want ? `Its ${want} parts are all the same size.` : `It has ${NPARTS15[k]} equal parts, not ${want}.`);

// ---- 15-1: equal parts ----
/** "How many equal parts is this pizza cut into?" (2, 3 or 4 equal parts, or parts that are not equal). */
function howEqual15(rnd: Rnd, level: Level, ks: K15[], food = false): Question {
  const k = pick(rnd, ks), form = formFor15(rnd, k), s = cut15(rnd, k, form), [look, noun] = food ? pick(rnd, FOOD15[form]) : (["plain", "shape"] as [ShareLook, string]), ans = OF15[k], n = NPARTS15[k];
  const why = (o: string) => (o === "Not equal" ? `The ${n} parts are all the same size, so they are equal parts.` : !isEq15(k) ? `There are ${n} parts, but they are not the same size: they are not equal parts.` : `Count the parts: there are ${n}, not ${o.slice(0, 1)}.`);
  return textQ(level, `How many equal parts is this ${noun} cut into?`, ans, ["2 equal parts", "3 equal parts", "4 equal parts", "Not equal"].filter((o) => o !== ans).map((o) => [o, why(o)]),
    isEq15(k) ? `${ans}. The ${n} parts are all the same size.` : `Not equal. Its ${n} parts are not all the same size.`, { pic: share15(s, { look }) });
}
/** "Which shape is cut into 2 equal parts?" (hard: the wrong ones have the same number of parts, or a half and two fourths). */
function pickEqual15(rnd: Rnd, level: Level, n: 2 | 4, hard: boolean, named = false): Question {
  const k: K15 = n === 2 ? "halves" : "fourths", un: K15 = n === 2 ? "uneq2" : "uneq4", other: K15 = n === 2 ? "fourths" : "halves";
  const ks: K15[] = hard ? [un, un, "mix"] : [un, other, "thirds"], right = cut15(rnd, k, formFor15(rnd, k));
  const ws = ks.map((x) => [cut15(rnd, x, formFor15(rnd, x)), whyK15(x, n)] as [Share, string]);
  const what = named ? (n === 2 ? "halves" : "fourths") : `${n} equal parts`;
  return pickShare15(rnd, level, `Which shape is cut into ${what}?`, right, `Its ${n} parts are all the same size${named ? `: they are ${what}` : ""}.`, ws);
}
/** "Which shape is NOT cut into equal parts?" */
function pickNot15(rnd: Rnd, level: Level, ks: K15[]): Question {
  const k = pick(rnd, ks), right = cut15(rnd, k, formFor15(rnd, k));
  const ws = shuffled(rnd, ["halves", "fourths", "thirds", pick(rnd, ["halves", "fourths"])] as K15[]).slice(0, 3).map((x) => [cut15(rnd, x, formFor15(rnd, x)), `Its ${NPARTS15[x]} parts are all the same size: they are equal parts.`] as [Share, string]);
  return pickShare15(rnd, level, "Which shape is NOT cut into equal parts?", right, whyK15(k, 0), ws);
}
/** "This shape is cut into 2 equal parts. Then each part is cut into 2 equal parts. How many equal parts are there now?" */
function again15(rnd: Rnd, level: Level, n: 2 | 4): Question {
  const k: K15 = n === 2 ? "halves" : "fourths", form = formFor15(rnd, k), m = 2 * n;
  return numQ(level, `This shape is cut into ${n} equal parts. Then each part is cut into 2 equal parts. How many equal parts are there now?`, m,
    [[n + 1, `Each of the ${n} parts is cut, not only one: each becomes 2.`], [n, `${n} is before the new cuts; each part became 2.`], [m + 2, `Each of the ${n} parts becomes 2: ${n} times 2 is ${m}.`], [n + 2, `Each of the ${n} parts becomes 2: count them 2 at a time.`], [m - 1, `Each of the ${n} parts becomes 2: count them 2 at a time.`]],
    `${m}. Each of the ${n} parts becomes 2 parts: ${Array.from({ length: n }, (_, i) => 2 * (i + 1)).join(", ")}.`, { pic: share15(cut15(rnd, k, form)) });
}

// ---- 15-2: halves and fourths, what the shaded part is called, making them ----
const PARTN15 = ["one half", "one fourth", "the whole", "Parts unequal"];
/** "What part of the shape is shaded?" (one half, one fourth, the whole, or no name: the parts are not equal). */
function whatShaded15(rnd: Rnd, level: Level, cases: ("half" | "fourth" | "whole" | "uneq")[]): Question {
  const c = pick(rnd, cases), k: K15 = c === "half" ? "halves" : c === "fourth" ? "fourths" : c === "whole" ? pick(rnd, ["halves", "fourths"] as K15[]) : pick(rnd, ["uneq2", "uneq4"] as K15[]);
  const s = cut15(rnd, k, formFor15(rnd, k)), n = NPARTS15[k], shade = c === "whole" ? Array.from({ length: n }, (_, i) => i) : [int(rnd, 0, n - 1)];
  const ans = { half: "one half", fourth: "one fourth", whole: "the whole", uneq: "Parts unequal" }[c];
  const why = (o: string) => (o === "Parts unequal" ? `The ${n} parts are all the same size, so the shaded part has a name.` : c === "uneq" ? `The parts are not the same size, so the shaded part is not ${o === "the whole" ? "the whole" : o}.`
    : o === "the whole" ? `Only ${shade.length} of the ${n} parts ${shade.length === 1 ? "is" : "are"} shaded, not all of them.` : c === "whole" ? `Every part is shaded: that is the whole shape, not ${o}.`
    : o === "one half" ? `The shape has ${n} equal parts: each one is a fourth, not a half.` : `The shape has ${n} equal parts: each one is a half, not a fourth.`);
  return textQ(level, "What part of the shape is shaded?", ans, PARTN15.filter((o) => o !== ans).map((o) => [o, why(o)]),
    c === "uneq" ? `Parts unequal. The ${n} parts are not the same size, so the shaded part is not a half or a fourth.` : c === "whole" ? `the whole. All ${n} equal parts are shaded.` : `${ans}. ${n === 2 ? "2" : "4"} equal parts, 1 shaded: ${ans}.`,
    { pic: share15(s, { shade }) });
}
/** "Which shape has one half shaded?" */
function pickShaded15(rnd: Rnd, level: Level, what: "one half" | "one fourth"): Question {
  const n = what === "one half" ? 2 : 4, k: K15 = n === 2 ? "halves" : "fourths", one = (x: K15, sh?: number[]) => ({ ...cut15(rnd, x, formFor15(rnd, x)), shade: sh ?? [int(rnd, 0, NPARTS15[x] - 1)] });
  const ws: [Share, string][] = n === 2
    ? [[one("fourths"), "It has 4 equal parts: 1 shaded is one fourth, not one half."], [one("uneq2"), "Its 2 parts are not the same size: the shaded part is not a half."], [one("halves", [0, 1]), "Both halves are shaded: that is the whole shape."]]
    : [[one("halves"), "It has 2 equal parts: 1 shaded is one half, not one fourth."], [one("uneq4"), "Its 4 parts are not the same size: the shaded part is not a fourth."], [one("fourths", [0, 2]), "2 of the 4 equal parts are shaded: 2 fourths, not one."]];
  return pickShare15(rnd, level, `Which shape has ${what} shaded?`, one(k), `${n} equal parts, 1 shaded: ${what}.`, shuffled(rnd, ws));
}
const THINGS15 = ["pizza", "pie", "cake", "sandwich"];
const pl15 = (t: string) => (t === "sandwich" ? "sandwiches" : `${t}s`);
/** "Leo eats one half of a pizza. Mia eats one fourth of a pizza of the same size. Who eats more?" */
function bigger15(rnd: Rnd, level: Level, ask: "more" | "less"): Question {
  const [A, B] = shuffled(rnd, NAMES), t = pick(rnd, THINGS15), [ha, hb] = pick(rnd, [["half", "fourth"], ["fourth", "half"]]), win = (ask === "more") === (ha === "half") ? A : B;
  return textQ(level, `${A} eats one ${ha} of a ${t}. ${B} eats one ${hb} of a ${t} of the same size. Who eats ${ask}?`, win,
    [[win === A ? B : A, `A ${t} cut into 4 equal parts has smaller parts than one cut into 2: one fourth is ${ask === "more" ? "less" : "more"} than one half.`], ["They eat the same", "One half and one fourth are not the same size: a half is bigger."], ["You cannot tell", `The ${pl15(t)} are the same size, so you can tell: one half is bigger than one fourth.`]],
    `${win}. One half is bigger than one fourth of the same ${t}: 2 equal parts are bigger than 4.`);
}
/** "Is the shaded part one half of the shape?" / "one fourth" */
function isPart15(rnd: Rnd, level: Level, n: 2 | 4, forms?: F15[]): Question {
  const opts = n === 2 ? ["Yes", "No, unequal", "No, a fourth", "No, the whole"] : ["Yes", "No, unequal", "No, a half", "No, 2 fourths"], ans = pick(rnd, [opts[0], ...opts]);
  const k: K15 = ans === "Yes" ? (n === 2 ? "halves" : "fourths") : ans === "No, unequal" ? (n === 2 ? "uneq2" : "uneq4") : ans === "No, a fourth" ? "fourths" : ans === "No, a half" ? "halves" : n === 2 ? "halves" : "fourths";
  const s = cut15(rnd, k, formFor15(rnd, k, forms)), m = NPARTS15[k], i = int(rnd, 0, m - 1), shade = ans === "No, the whole" ? [0, 1] : ans === "No, 2 fourths" ? [i, (i + 1) % 4] : [i];
  const w = n === 2 ? "one half" : "one fourth";
  const why: Record<string, string> = { Yes: `The shape has ${n} equal parts and 1 is shaded: that is ${w}.`, "No, unequal": "The parts are not the same size, so the shaded part has no such name.",
    "No, a fourth": "The shape has 4 equal parts: 1 shaded is one fourth.", "No, a half": "The shape has 2 equal parts: 1 shaded is one half.", "No, the whole": "Both halves are shaded: that is the whole shape.", "No, 2 fourths": "2 of the 4 equal parts are shaded: 2 fourths." };
  const wrong = (o: string) => (o === "Yes" ? `It is not ${w}. ${why[ans]}` : ans === "Yes" ? `It is ${w}: ${n} equal parts, 1 shaded.` : why[ans]);
  return textQ(level, `Is the shaded part ${w} of the shape?`, ans, opts.filter((o) => o !== ans).map((o) => [o, wrong(o)]), `${ans}. ${why[ans]}`, { pic: share15(s, { shade }) });
}
/** "How many fourths of a cake make the whole cake?" */
function cntWhole15(rnd: Rnd, level: Level, n: 2 | 4): Question {
  const t = pick(rnd, THINGS15), w = n === 2 ? "halves" : "fourths";
  return numQ(level, `How many ${w} of a ${t} make the whole ${t}?`, n, [[1, `One ${w === "halves" ? "half" : "fourth"} is only one part of the ${t}.`], [n === 2 ? 4 : 2, n === 2 ? "4 fourths make a whole; halves are bigger, so 2 of them do." : "2 halves make a whole; fourths are smaller, so it takes 4."], [3, `${n} equal parts make the whole: ${w === "halves" ? "2 halves" : "4 fourths"}.`], [n + 2, `${n} equal parts make the whole: ${w === "halves" ? "2 halves" : "4 fourths"}.`]],
    `${n}. A whole cut into ${n} equal parts is ${n} ${w}.`);
}
const PAIRS15 = ["A and B", "A and C", "A and D", "B and C", "B and D", "C and D"];
/** "Which two shapes are cut into halves?" (4 shapes, all with the same number of parts, 2 of them equal). */
function whichPair15(rnd: Rnd, level: Level, n: 2 | 4): Question {
  const k: K15 = n === 2 ? "halves" : "fourths", un: K15 = n === 2 ? "uneq2" : "uneq4", fs = shuffled(rnd, ["square", "wide", "tall", "circle"] as F15[]);
  const eq = shuffled(rnd, [true, true, false, false]), items = eq.map((e, i) => ({ ...cut15(rnd, e ? k : un, formFor15(rnd, e ? k : un, [fs[i]])), c: i + int(rnd, 0, 1) * 2 }));
  const ans = `${"ABCD"[eq.indexOf(true)]} and ${"ABCD"[eq.lastIndexOf(true)]}`, w = n === 2 ? "halves" : "fourths";
  const why = (o: string) => { const bad = o.split(" and ").filter((l) => !eq["ABCD".indexOf(l)]); return `${bad.join(" and ")} ${bad.length === 1 ? "is" : "are"} not cut into ${w}: the parts are not the same size.`; };
  return textQ(level, `Which two shapes are cut into ${w}?`, ans, shuffled(rnd, PAIRS15.filter((o) => o !== ans)).map((o) => [o, why(o)]), `${ans}. Their ${n} parts are all the same size.`, { pic: { kind: "shares", items } });
}
/** "Squares A and B are the same size. Both are cut into halves. Which halves are bigger?" (the same size, whatever their shape). */
function sameSize15(rnd: Rnd, level: Level, n: 2 | 4): Question {
  const w = n === 2 ? "halves" : "fourths", sq = (parts: Pt15[][]): Share => ({ shape: "rect", w: 4, h: 4, parts });
  // halves: rectangles and triangles; fourths: two different ways (strips, small squares, triangles)
  const [A, B] = shuffled(rnd, n === 2 ? [sq(strips15(4, 4, [0.5, 0.5], rnd() < 0.5)), sq(diag15(4, 4, int(rnd, 0, 1)))] : cuts15(rnd, "fourths", "square", 2));
  return textQ(level, `Squares A and B are the same size. Both are cut into ${w}. Which ${w} are bigger?`, "Same size",
    [["Those in A", `Each part of A is one ${n === 2 ? "half" : "fourth"} of the square, and so is each part of B: they are the same size.`], ["Those in B", `Each part of B is one ${n === 2 ? "half" : "fourth"} of the square, and so is each part of A: they are the same size.`], [`Not ${w}`, `Both squares have ${n} equal parts: they are ${w}.`]],
    `Same size. ${cap(w)} of the same square are the same size, whatever their shape.`, { pic: { kind: "shares", items: [{ ...A, c: 0 }, { ...B, c: 2 }] } });
}
/** "How many of these shapes are cut into halves?" */
function cntMany15(rnd: Rnd, level: Level, n: 2 | 4, total: number, sameForm?: Exclude<F15, "circle">): Question {
  const k: K15 = n === 2 ? "halves" : "fourths", un: K15 = n === 2 ? "uneq2" : "uneq4", w = n === 2 ? "halves" : "fourths";
  const yes = int(rnd, 1, total - 2), kinds = shuffled(rnd, [...Array(yes).fill(k), ...Array(total - yes).fill(pick(rnd, [un, un, n === 2 ? "fourths" : "halves", "thirds"]))]) as K15[];
  let items: Share[];
  if (sameForm) { const eqs = cuts15(rnd, k, sameForm, Math.min(yes, ways15(sameForm, k).length)); const uns = cuts15(rnd, un, sameForm, total - eqs.length); items = shuffled(rnd, [...eqs, ...uns]); }
  else items = kinds.map((x) => cut15(rnd, x, formFor15(rnd, x)));
  items = items.map((s, i) => ({ ...s, c: i % 6 }));
  const m = items.filter((s) => { const L = s.parts.length; return L === n && eq15(s); }).length, unequal = items.filter((s) => s.parts.length === n && !eq15(s)).length;
  return numQ(level, `How many of these ${sameForm ? "squares" : "shapes"} are cut into ${w}?`, m, [[m + unequal, `Some have ${n} parts that are not the same size: they are not ${w}.`], [items.length, `Not every shape is cut into ${w}: look for ${n} equal parts.`], [m + 1, `Count only the shapes with ${n} parts all the same size.`], [m - 1, `Count only the shapes with ${n} parts all the same size.`], [m + 2, `Count only the shapes with ${n} parts all the same size.`]],
    `${m}. Only ${m === 1 ? "one has" : `${m} have`} ${n} parts all the same size.`, { pic: { kind: "shares", items } });
}
/** The sizes of the parts of a share (a rectangle's by its area, a circle's by its angle). */
const sizes15 = (s: Share) => (s.shape === "circle" ? s.parts.map(([a, b]) => b - a) : s.parts.map((p) => Math.abs(p.reduce((t, a, i) => t + a[0] * p[(i + 1) % p.length][1] - a[1] * p[(i + 1) % p.length][0], 0)) / 2));
const eq15 = (s: Share) => { const z = sizes15(s); return z.every((x) => Math.abs(x - z[0]) < 1e-9); };
/** "Each square is cut in a different way. Which one is cut into halves?" (the same shape, only the cut changes). */
function cutPick15(rnd: Rnd, level: Level, n: 2 | 4, form: F15): Question {
  const k: K15 = n === 2 ? "halves" : "fourths", un: K15 = n === 2 ? "uneq2" : "uneq4", right = cut15(rnd, k, form), ws = cuts15(rnd, un, form, 3);
  const noun = form === "circle" ? "circle" : form === "square" ? "square" : "rectangle", w = n === 2 ? "halves" : "fourths";
  return pickShare15(rnd, level, `Each ${noun} is cut in a different way. Which one is cut into ${w}?`, right, `Its ${n} parts are all the same size: ${w}.`, ws.map((s) => [s, `Its ${n} parts are not the same size, so they are not ${w}.`]));
}
/** "How many straight cuts through the middle make fourths of a pizza?" */
function cutsCount15(rnd: Rnd, level: Level, n: 2 | 4): Question {
  const t = pick(rnd, ["pizza", "pie"]), w = n === 2 ? "halves" : "fourths", m = n === 2 ? 1 : 2;
  return numQ(level, `How many straight cuts through the middle make ${w} of a round ${t}?`, m, [[n, `Each cut through the middle goes all the way across and makes 2 edges: ${m} ${m === 1 ? "cut makes" : "cuts make"} ${n} parts.`], [m + 1, `${m + 1} cuts through the middle make ${2 * m + 2} parts, not ${n}.`], [n + 1, `Each cut through the middle goes all the way across: ${m} ${m === 1 ? "cut is" : "cuts are"} enough.`], [0, `With no cut the ${t} is still whole.`]],
    `${m}. ${m === 1 ? "One cut across the middle makes 2 halves." : "One cut across the middle, then one more across it at a square corner: 4 fourths."}`);
}
const RIGHT15 = (n: number) => [`Yes, ${n} equal`, "No, unequal", "No, triangles", "No, 3 parts"];
/** "Mia says this shape is cut into fourths. Is she right?" (triangles can be halves or fourths too). */
function isRight15(rnd: Rnd, level: Level, n: 2 | 4): Question {
  const N = pick(rnd, NAMES), w = n === 2 ? "halves" : "fourths", opts = RIGHT15(n), ans = pick(rnd, [opts[0], opts[0], opts[1], opts[3]]);
  let s: Share;
  if (ans === opts[0]) s = pick(rnd, [() => ({ shape: "rect", w: 4, h: 4, parts: n === 2 ? diag15(4, 4, int(rnd, 0, 1)) : cross15(4) } as Share), () => cut15(rnd, n === 2 ? "halves" : "fourths", formFor15(rnd, n === 2 ? "halves" : "fourths"))])();
  else s = cut15(rnd, ans === opts[1] ? (n === 2 ? "uneq2" : "uneq4") : "mix", formFor15(rnd, ans === opts[1] ? (n === 2 ? "uneq2" : "uneq4") : "mix"));
  const why: Record<string, string> = { [opts[0]]: `The ${n} parts are all the same size: they are ${w}, whatever their shape.`, "No, unequal": `The parts are not the same size, so they are not ${w}.`, "No, triangles": `Triangles can be ${w} too: what counts is that the parts are the same size.`, "No, 3 parts": `There are 3 parts, and they are not the same size: not ${w}.` };
  const wrong = (o: string) => (o === "No, triangles" ? why[o] : o === opts[0] ? `Look at the sizes: ${why[ans].charAt(0).toLowerCase()}${why[ans].slice(1)}` : `Count and compare the parts: ${why[ans].charAt(0).toLowerCase()}${why[ans].slice(1)}`);
  return textQ(level, `${N} says this shape is cut into ${w}. Is ${N} right?`, ans, opts.filter((o) => o !== ans).map((o) => [o, wrong(o)]), `${ans}. ${why[ans]}`, { pic: share15(s) });
}
/** "Ana cuts a rectangle into halves, then cuts one half into halves again. How many of the parts are fourths?" */
function mixQ15(rnd: Rnd, level: Level): Question {
  const N = pick(rnd, NAMES), form = pick(rnd, ["square", "wide", "circle"] as F15[]), s = cut15(rnd, "mix", form), t = form === "circle" ? "pizza" : form === "square" ? "square" : "rectangle";
  return numQ(level, `${N} cuts a ${t} into halves, then cuts one half into halves again. How many of the parts are fourths of the ${t}?`, 2,
    [[3, "There are 3 parts, but the big one is still a half, not a fourth."], [1, "Both small parts are fourths: half of a half is a fourth."], [4, "Only one half was cut again: the other is still one half."], [0, "Half of a half is a fourth: the 2 small parts are fourths."]],
    `2. The half that was cut again makes 2 fourths; the other part is still a half.`, { pic: share15(s) });
}
/** "Leo cuts a square into halves, then cuts each half into halves. What does he get?" */
function halveHalves15(rnd: Rnd, level: Level): Question {
  const N = pick(rnd, NAMES), t = pick(rnd, ["square", "circle", "rectangle", "pizza"]);
  return textQ(level, `${N} cuts a ${t} into halves, then cuts each half into halves. What does ${N} get?`, "4 fourths",
    [["2 halves", "Each half was cut again, so there are more than 2 parts."], ["3 parts", "Both halves were cut, not only one: 2 and 2 make 4 parts."], ["4 halves", "4 equal parts of a whole are fourths, not halves."]],
    `4 fourths. Each half becomes 2 equal parts: 4 equal parts of the ${t}, fourths.`);
}

// ---- 15-3: halves and fourths, more parts are smaller, different ways ----
/** "These two cakes are the same size. Which cake has more parts?" / smaller parts / bigger parts. */
function twoCakes15(rnd: Rnd, level: Level, ask: "more parts" | "smaller parts" | "bigger parts"): Question {
  const form = pick(rnd, ["circle", "wide"] as F15[]), [look, t] = pick(rnd, FOOD15[form]), h = { ...cut15(rnd, "halves", form), look }, f = { ...cut15(rnd, "fourths", form), look }, hFirst = rnd() < 0.5;
  const items = hFirst ? [h, f] : [f, h], fourthL = hFirst ? "B" : "A", halfL = hFirst ? "A" : "B", ans = ask === "bigger parts" ? `${t} ${halfL}` : `${t} ${fourthL}`;
  const other = ans.endsWith("A") ? `${t} B` : `${t} A`;
  return textQ(level, `These two ${pl15(t)} are the same size. Which ${t} has ${ask}?`, ans,
    [[other, ask === "more parts" ? `${other} has 2 parts and ${ans} has 4.` : ask === "smaller parts" ? `${other} is cut into halves: they are bigger than fourths.` : `${other} is cut into fourths: they are smaller than halves.`], ["the same", "One is cut into 2 equal parts, the other into 4: they are not the same."], ["Cannot tell", `The ${pl15(t)} are the same size, so you can compare their parts.`]],
    `${ans}. ${ask === "more parts" ? "4 equal parts are more than 2." : ask === "smaller parts" ? "The more equal parts a whole is cut into, the smaller each part: fourths are smaller than halves." : "Halves are bigger than fourths of the same whole."}`,
    { pic: { kind: "shares", items } });
}
/** "Kai cuts 3 pizzas into fourths. How many fourths are there?" */
function wholes15(rnd: Rnd, level: Level, n: 2 | 4, k: number): Question {
  const N = pick(rnd, NAMES), t = pick(rnd, THINGS15), w = n === 2 ? "halves" : "fourths", m = n * k;
  return numQ(level, `${N} cuts ${k} ${pl15(t)} into ${w}. How many ${w} are there?`, m, [[n, `${n} is for one ${t}; there are ${k}.`], [k, `${k} is the number of ${pl15(t)}; each one makes ${n} ${w}.`], [m + n, `Each ${t} makes ${n}: count ${n} for each of the ${k}.`], [m - 1, `Each ${t} makes ${n}: count ${n} for each of the ${k}.`], [n + k, `Do not add ${n} and ${k}: each of the ${k} ${pl15(t)} makes ${n} ${w}.`]],
    `${m}. Each ${t} makes ${n} ${w}: ${Array.from({ length: k }, (_, i) => n * (i + 1)).join(", ")}.`);
}
/** "The more equal parts you cut a shape into, the ___ each part is." */
function rule15(rnd: Rnd, level: Level): Question {
  const t = pick(rnd, ["shape", "pizza", "cake"]), fewer = rnd() < 0.5;
  const ans = fewer ? "bigger" : "smaller";
  return textQ(level, `The ${fewer ? "fewer" : "more"} equal parts you cut a ${t} into, the ___ each part is.`, ans,
    [[fewer ? "smaller" : "bigger", fewer ? "Halves are bigger than fourths of the same whole: fewer parts, bigger parts." : "Fourths are smaller than halves of the same whole: more parts, smaller parts."], ["the same", "Cut into more equal parts, each part gets smaller."], ["You cannot tell", "For the same whole you can tell: 4 equal parts are smaller than 2."]],
    `${ans}. ${fewer ? "2 equal parts of a whole are bigger than 4." : "4 equal parts of a whole are smaller than 2."}`);
}
/** "Here are 4 ways to cut a square. Which one does NOT make halves?" (3 right ways and one with unequal parts). */
function waysNot15(rnd: Rnd, level: Level, n: 2 | 4, form: Exclude<F15, "circle">): Question {
  const k: K15 = n === 2 ? "halves" : "fourths", un: K15 = n === 2 ? "uneq2" : "uneq4", ok = cuts15(rnd, k, form, 3), bad = cut15(rnd, un, form), w = n === 2 ? "halves" : "fourths";
  return pickShare15(rnd, level, `Here are 4 ways to cut a ${form === "square" ? "square" : "rectangle"}. Which one does NOT make ${w}?`, bad, `Its ${n} parts are not the same size, so they are not ${w}.`,
    ok.map((s) => [s, `Its ${n} parts are all the same size: this way makes ${w} too.`]));
}

// ---- 15-4: sharing stories ----
/** "4 friends share a pizza equally. What part does each friend get?" */
function share15Q(rnd: Rnd, level: Level, n: 2 | 4): Question {
  const t = pick(rnd, THINGS15), ans = n === 2 ? "one half" : "one fourth";
  return textQ(level, `${n} friends share a ${t} equally. What part of the ${t} does each friend get?`, ans,
    [[n === 2 ? "one fourth" : "one half", n === 2 ? "Shared by 2, the whole is cut into 2 equal parts: halves." : "Shared by 4, the whole is cut into 4 equal parts: fourths."], ["the whole", `The ${t} is shared: each gets one part, not the whole.`], ["two halves", "Two halves make the whole; each friend gets one part."]],
    `${ans}. ${n} friends, ${n} equal parts: each gets one ${n === 2 ? "half" : "fourth"}.`);
}
/** "Sam shares a sandwich equally with 3 friends. Into how many equal parts must Sam cut it?" */
function needCut15(rnd: Rnd, level: Level, friends: 1 | 3): Question {
  const N = pick(rnd, NAMES), t = pick(rnd, THINGS15), m = friends + 1;
  return numQ(level, `${N} shares a ${t} equally with ${friends} ${friends === 1 ? "friend" : "friends"}. Into how many equal parts must ${N} cut it?`, m,
    [[friends, `${N} eats some too: ${friends} ${friends === 1 ? "friend" : "friends"} and ${N} make ${m}.`], [m + 1, `Count the people: ${friends} and ${N} make ${m}, one part each.`], [m + 2, `Count the people: ${friends} and ${N} make ${m}, one part each.`], [2 * m, `One part for each person: ${m} parts.`]],
    `${m}. ${friends} ${friends === 1 ? "friend" : "friends"} and ${N}: ${m} people, ${m === 2 ? "2 halves" : "4 fourths"}.`);
}
/** "Mia cuts a pizza into fourths and eats 1 part. How many fourths are left?" (the eaten part drawn dashed). */
function leftParts15(rnd: Rnd, level: Level, eaten: number): Question {
  const N = pick(rnd, NAMES), form = pick(rnd, ["circle", "square", "wide"] as F15[]), [look, t] = pick(rnd, FOOD15[form]), s = cut15(rnd, "fourths", form), gone = shuffled(rnd, [0, 1, 2, 3]).slice(0, eaten), m = 4 - eaten;
  return numQ(level, `${N} cuts a ${t} into fourths and eats ${eaten} ${eaten === 1 ? "part" : "parts"}. How many fourths are left?`, m,
    [[eaten, `${eaten} ${eaten === 1 ? "is" : "are"} eaten; count the parts still there.`], [4, "4 is the whole; some parts are eaten."], [m + 1, `4 fourths take away ${eaten}: ${m}.`], [m - 1, `4 fourths take away ${eaten}: ${m}.`], [2, "Count the parts still there."]],
    `${m}. 4 fourths, ${eaten} eaten: ${m} ${m === 1 ? "fourth is" : "fourths are"} left.`, { pic: share15(s, { look, gone }) });
}
/** "A pizza is cut into fourths. Leo eats 1 fourth and Ana eats 2 fourths. What part of the pizza is left?" */
function whatLeft15(rnd: Rnd, level: Level): Question {
  const [A, B] = shuffled(rnd, NAMES), t = pick(rnd, THINGS15), [a, b] = pick(rnd, [[1, 2], [2, 1], [1, 3], [3, 1], [2, 2]]), left = 4 - a - b;
  const ans = left === 0 ? "nothing" : left === 1 ? "one fourth" : "one half";
  const fr = (x: number) => `${x} ${x === 1 ? "fourth" : "fourths"}`;
  return textQ(level, `A ${t} is cut into fourths. ${A} eats ${fr(a)} and ${B} eats ${fr(b)}. What part of the ${t} is left?`, ans,
    [["one fourth", `${fr(a)} and ${fr(b)} are ${fr(a + b)} eaten, so ${fr(left)} ${left === 1 ? "is" : "are"} left.`], ["one half", `${fr(a + b)} are eaten, so ${left ? fr(left) : "nothing"} ${left === 1 ? "is" : "are"} left.`], ["nothing", `Count the fourths eaten: ${a + b} of 4, so ${fr(left)} ${left === 1 ? "is" : "are"} left.`], ["the whole", `Some was eaten: ${fr(a + b)}.`]],
    `${ans}. ${fr(a + b)} eaten of 4: ${left === 0 ? "nothing is left" : left === 1 ? "1 fourth is left" : "2 fourths are left, one half of it"}.`);
}
/** "Kai has 2 sandwiches cut into halves. 3 children each eat a half. How many halves are left?" */
function sandwiches15(rnd: Rnd, level: Level): Question {
  const N = pick(rnd, NAMES), t = pick(rnd, THINGS15), n = pick(rnd, [2, 4]), k = int(rnd, 2, 3), w = n === 2 ? "halves" : "fourths", all = n * k, e = int(rnd, 2, all - 2), m = all - e;
  return numQ(level, `${N} has ${k} ${pl15(t)}, each cut into ${w}. ${e} children each eat one part. How many ${w} are left?`, m,
    [[all, `${all} is all the ${w}; ${e} were eaten.`], [k * n - k, `Each ${t} makes ${n} ${w}: ${all} in all, then take away the ${e} eaten.`], [m + 1, `${all} ${w} take away ${e}: ${m}.`], [m - 1, `${all} ${w} take away ${e}: ${m}.`], [e, `${e} were eaten; count the ${w} left.`]],
    `${m}. ${k} ${pl15(t)} make ${all} ${w}; ${e} eaten, ${m} left.`);
}

const T15 = {
  equalParts: (rnd: Rnd): Question[] => [howEqual15(rnd, "easy", ["halves", "uneq2"], true), pickEqual15(rnd, "easy", 2, false), howEqual15(rnd, "medium", ["fourths", "uneq4", "thirds"]), pickNot15(rnd, "medium", ["uneq2", "uneq4"]),
    pickEqual15(rnd, "hard", 4, true), again15(rnd, "hard", pick(rnd, [2, 4]))],
  identify: (rnd: Rnd): Question[] => [whatShaded15(rnd, "easy", ["half", "fourth"]), pickShaded15(rnd, "easy", "one half"), whatShaded15(rnd, "medium", ["fourth", "uneq", "whole"]), pickShaded15(rnd, "medium", "one fourth"),
    bigger15(rnd, "hard", "more"), bigger15(rnd, "hard", "less")],
  halves: (rnd: Rnd): Question[] => [isPart15(rnd, "easy", 2, ["square", "wide"]), cntWhole15(rnd, "easy", 2), whichPair15(rnd, "medium", 2), isPart15(rnd, "medium", 2, ["circle", "tall", "square"]), sameSize15(rnd, "hard", 2), cntMany15(rnd, "hard", 2, 6)],
  fourths: (rnd: Rnd): Question[] => [isPart15(rnd, "easy", 4, ["square", "wide"]), cntWhole15(rnd, "easy", 4), whichPair15(rnd, "medium", 4), isPart15(rnd, "medium", 4, ["circle", "tall", "square"]), sameSize15(rnd, "hard", 4), cntMany15(rnd, "hard", 4, 6)],
  makeHalves: (rnd: Rnd): Question[] => [cutPick15(rnd, "easy", 2, pick(rnd, ["square", "wide"])), cutsCount15(rnd, "easy", 2), cutPick15(rnd, "medium", 2, "circle"), isRight15(rnd, "medium", 2), mixQ15(rnd, "hard"), cutPick15(rnd, "hard", 2, "tall")],
  makeFourths: (rnd: Rnd): Question[] => [cutPick15(rnd, "easy", 4, "square"), cutsCount15(rnd, "easy", 4), halveHalves15(rnd, "medium"), cutPick15(rnd, "medium", 4, "circle"), isRight15(rnd, "hard", 4), cutPick15(rnd, "hard", 4, pick(rnd, ["wide", "tall"]))],
  makeHF: (rnd: Rnd): Question[] => [pickEqual15(rnd, "easy", 2, false, true), twoCakes15(rnd, "easy", "more parts"), pickEqual15(rnd, "medium", 4, false, true), twoCakes15(rnd, "medium", pick(rnd, ["smaller parts", "bigger parts"])), wholes15(rnd, "hard", pick(rnd, [2, 4]), int(rnd, 2, 3)), rule15(rnd, "hard")],
  differentWays: (rnd: Rnd): Question[] => [waysNot15(rnd, "easy", 2, "square"), cntMany15(rnd, "easy", 2, 4, "square"), waysNot15(rnd, "medium", 4, "square"), cntMany15(rnd, "medium", 4, 5, "square"), sameSize15(rnd, "hard", 4), waysNot15(rnd, "hard", 4, pick(rnd, ["wide", "tall"]))],
  stories: (rnd: Rnd): Question[] => [share15Q(rnd, "easy", 2), leftParts15(rnd, "easy", 1), share15Q(rnd, "medium", 4), needCut15(rnd, "medium", pick(rnd, [1, 3])), whatLeft15(rnd, "hard"), sandwiches15(rnd, "hard")],
};

const EQ15: IntroPart = { heading: "Equal parts", text: "Equal parts are all the same size. A shape cut into 2 equal parts is cut into halves; into 4 equal parts, fourths (also called quarters). Parts of different sizes are not halves or fourths, even when there are 2 or 4 of them." };
const WHOLE15: IntroPart = { heading: "The whole", text: "2 halves make the whole shape; 4 fourths make the whole shape. The more equal parts a shape is cut into, the smaller each part: a fourth is smaller than a half of the same shape." };
const WAYS15: IntroPart = { heading: "Different ways", text: "A square can be cut into halves straight down, straight across, or from corner to corner. The parts can be rectangles or triangles: what counts is that they are the same size." };
const I15 = {
  equalParts: [EQ15, { heading: "Look and compare", text: "To check equal parts, compare the sizes of the parts: the lines must cut the shape through the middle the same way. A cut that is off to one side makes a bigger part and a smaller part. Cutting each equal part into 2 equal parts again doubles the number of parts." }, ex("A window with 4 panes all the same size has **4 equal parts**.")],
  identify: [EQ15, { heading: "Naming the shaded part", text: "Count the equal parts, then the shaded parts. 2 equal parts, 1 shaded: one half. 4 equal parts, 1 shaded: one fourth. All shaded: the whole. If the parts are not equal, the shaded part is not a half or a fourth." }, WHOLE15],
  halves: [EQ15, { heading: "Halves", text: "A half is one of 2 equal parts. Halves can be rectangles, triangles or half circles: a cut corner to corner makes halves of a square too. Two halves of the same shape are always the same size." }, ex("A sandwich cut corner to corner gives **2 halves**, two triangles.")],
  fourths: [EQ15, { heading: "Fourths", text: "A fourth, or quarter, is one of 4 equal parts. Fourths can be 4 strips, 4 small squares, 4 triangles meeting in the middle, or 4 quarter circles. Fourths of the same shape are all the same size, whatever their shape." }, ex("A chocolate bar in 4 pieces all alike is cut into **fourths**.")],
  makeHalves: [EQ15, { heading: "Making halves", text: "To make halves, cut once through the middle: straight down, straight across, or corner to corner. A cut off to one side gives a big part and a small part. Cutting one half again gives a half and two fourths: the parts are not all equal." }, WAYS15],
  makeFourths: [EQ15, { heading: "Making fourths", text: "To make fourths, cut the shape into halves, then cut each half into halves. A circle needs two cuts through the middle that cross at a square corner. A rectangle can also be cut into 4 strips of the same width." }, ex("A pancake cut across, then across again the other way, makes **4 quarters**.")],
  makeHF: [EQ15, WHOLE15, ex("3 waffles each cut into halves: 2, 4, 6, so **6** halves.")],
  differentWays: [EQ15, WAYS15, { heading: "Same size", text: "Fourths of a square can be strips, small squares or triangles. Each is still one fourth of the same square, so they are all the same size." }],
  stories: [EQ15, { heading: "Sharing", text: "To share equally, cut the whole into one part for each person: 2 people, halves; 4 people, fourths. Count yourself too when you share with friends. For what is left, count the parts not eaten." }, ex("2 brothers share a melon: each gets **one half**.")],
};

// ==== Topic 16: Step Up to Grade 2 (owner, 3 Dec 2026; generators, as for Topics 12 to 15). Kindergarten has none of it,
// and each lesson goes past the Grade 1 Topic it continues: even and odd numbers (pairs, doubles, the ones digit, number
// lines, the next even or odd number); arrays added by rows and by columns; adding with a new ten on the hundred chart
// (Topic 10 never crosses a row there) and breaking apart a two-digit number to add; subtracting two-digit numbers, with
// and without a ten broken apart (Topic 11 takes away tens only), and breaking apart to subtract; all six coins, counting
// with quarters (Topic 13 counts dimes, nickels and pennies), equal groups, stories and buying; hundreds, three-digit
// numbers with blocks, digits, expanded form and words to 1,000 ====
/** One of the given words, typed. */
const pk16 = <T extends string>(rnd: Rnd, ...l: T[]): T => pick(rnd, l);
const par16 = (n: number) => (n % 2 ? "odd" : "even");
const pr16 = (k: number) => `${k} ${k === 1 ? "pair" : "pairs"}`;
/** "Even: 7 pairs, none left over" / "Odd: 7 pairs and 1 left over". */
const pairsLab16 = (n: number) => `${cap(par16(n))}: ${pr16(Math.floor(n / 2))}${n % 2 ? " and 1 left over" : ", none left over"}`;
const pairsWhy16 = (n: number) => `${n} makes ${pr16(Math.floor(n / 2))}${n % 2 ? " and 1 left over, so it is odd" : " with none left over, so it is even"}`;
/** Why a number is even or odd: as a double (to 20), or from its ones digit. */
const parWhy16 = (n: number) => (n <= 20 ? `${n} = ${Math.floor(n / 2)} + ${Math.floor(n / 2)}${n % 2 ? " + 1, so it is odd" : ", so it is even"}` : `${n} ends in ${od(n)}, so it is ${par16(n)}`);
const SHAPES16: Thing[] = ["circle", "square", "triangle", "star", "heart"];
const shapesPic16 = (rnd: Rnd, t: Thing, n: number, scatter: boolean): CountPic => (scatter ? card([many(n, t)], seedOf(rnd)) : { kind: "pair", top: many(Math.ceil(n / 2), t), bottom: many(Math.floor(n / 2), t), match: true });

// ---- 16-1: even and odd ----
/** "Pair up the triangles. Is the number of triangles even or odd?" (`scatter`: spread out, else already in pairs). */
function pairsQ16(rnd: Rnd, level: Level, n: number, scatter: boolean): Question {
  const t = pick(rnd, SHAPES16), x = NOUN[t];
  return textQ(level, `Pair up the ${x[1]}. Is the number of ${x[1]} even or odd?`, pairsLab16(n), shuffled(rnd, [n + 1, n - 1, n - 2, n + 2]).filter((k) => k >= 2)
    .map((k) => [pairsLab16(k), `That would be ${k} ${x[1]}, but there are ${n}: ${pairsWhy16(n)}.`]), `${pairsLab16(n)}. ${cap(pairsWhy16(n))}.`, { pic: shapesPic16(rnd, t, n, scatter) });
}
/** "How many pairs can you make with these stars?" */
function pairsCount16(rnd: Rnd, level: Level, n: number, scatter: boolean): Question {
  const t = pick(rnd, SHAPES16), x = NOUN[t], k = Math.floor(n / 2), why = cap(pairsWhy16(n));
  return numQ(level, `How many pairs can you make with these ${x[1]}?`, k, [[n, `${n} is how many ${x[1]} there are. A pair is 2. ${why}.`], ...shuffled(rnd, [[k + 1, `${k + 1} pairs need ${2 * k + 2} ${x[1]}. ${why}.`], [k - 1, `There are more ${x[1]}. ${why}.`],
    [2, `2 ${x[1]} make one pair. ${why}.`], [k + 2, `${k + 2} pairs need ${2 * k + 4} ${x[1]}. ${why}.`]] as [number, string][])], `${k}. ${why}.`, { pic: shapesPic16(rnd, t, n, scatter) });
}
/** "Ana has these hearts. Ana gets 1 more. Is the number of hearts even or odd now?" */
function oneMore16(rnd: Rnd, level: Level, n: number): Question {
  const t = pick(rnd, SHAPES16), x = NOUN[t], N = pick(rnd, NAMES), m = n + 1;
  return textQ(level, `${N} has these ${x[1]}. ${N} gets 1 more. Is the number of ${x[1]} even or odd now?`, pairsLab16(m), [[pairsLab16(n), `That is before ${N} gets 1 more: now there are ${m}.`],
    ...shuffled(rnd, [m + 1, m - 2, m + 2].map((k) => [pairsLab16(k), `That would be ${k} ${x[1]}. ${N} has ${n} and 1 more: ${pairsWhy16(m)}.`]))], `${pairsLab16(m)}. ${n} and 1 more is ${m}: ${pairsWhy16(m)}.`, { pic: card([many(n, t)], seedOf(rnd)) });
}
/** "Even: 7 + 7" (a double) or "Odd: 7 + 7 + 1" (a double and 1 more). */
const dblLab16 = (n: number) => `${cap(par16(n))}: ${Math.floor(n / 2)} + ${Math.floor(n / 2)}${n % 2 ? " + 1" : ""}`;
/** "Is 13 even or odd?" (answers as doubles). */
function dblQ16(rnd: Rnd, level: Level, n: number): Question {
  return textQ(level, `Is ${n} even or odd?`, dblLab16(n), shuffled(rnd, [n + 1, n - 1, n + 2, n - 2]).filter((k) => k >= 2).map((k) => [dblLab16(k), `${dblLab16(k).slice(dblLab16(k).indexOf(" ") + 1)} is ${k}, not ${n}. ${cap(parWhy16(n))}.`]),
    `${dblLab16(n)}. ${cap(parWhy16(n))}.`);
}
/** "Which number is even?" (one of four). */
function whichNum16(rnd: Rnd, level: Level, lo: number, hi: number, want: "even" | "odd"): Question {
  const all = shuffled(rnd, Array.from({ length: hi - lo + 1 }, (_, i) => lo + i)), r = all.find((k) => par16(k) === want)!, ws = all.filter((k) => par16(k) !== want).slice(0, 3);
  return make(level, `Which number is ${want}?`, String(r), ws.map((k) => [String(k), `${cap(parWhy16(k))}.`]), `${r}. ${cap(parWhy16(r))}.`, { shuffle: true });
}
/** "Which list has only odd numbers?" (three numbers in each list). */
function onlyList16(rnd: Rnd, level: Level, want: "even" | "odd", lo: number, hi: number): Question {
  const nums = (p: string) => shuffled(rnd, Array.from({ length: hi - lo + 1 }, (_, i) => lo + i).filter((k) => par16(k) === p)), lab = (l: number[]) => [...l].sort((a, b) => a - b).join(", ");
  const good = nums(want).slice(0, 3), bad = nums(want === "even" ? "odd" : "even"), ws: string[][] = [];
  for (let i = 0; ws.length < 3; i++) { const l = [...good]; l[i % 3] = bad[i]; ws.push([lab(l), `${cap(parWhy16(bad[i]))}: this list has an ${par16(bad[i])} number.`]); }
  return textQ(level, `Which list has only ${want} numbers?`, lab(good), ws, `${lab(good)}. ${good.map((k) => cap(parWhy16(k))).join(". ")}.`);
}
/** "How many even numbers are there from 11 to 19?" */
function countPar16(rnd: Rnd, level: Level, want: "even" | "odd", a: number, b: number): Question {
  const l = Array.from({ length: b - a + 1 }, (_, i) => a + i), k = l.filter((x) => par16(x) === want).length, them = l.filter((x) => par16(x) === want).join(", ");
  return numQ(level, `How many ${want} numbers are there from ${a} to ${b}?`, k, [[l.length - k, `That is how many ${want === "even" ? "odd" : "even"} numbers there are. The ${want} ones: ${them}.`],
    [l.length, `${l.length} is all the numbers from ${a} to ${b}. Only the ${want} ones: ${them}.`], ...shuffled(rnd, [[k + 1, `Count again: ${them}.`], [k - 1, `Count again: ${them}.`]] as [number, string][]), [k + 2, `Count again: ${them}.`]],
  `${k}. The ${want} numbers are ${them}.`);
}
/** "Look at the ones digit. Is 46 even or odd?" (answers like "Even: it ends in 6"). */
function ends16(rnd: Rnd, level: Level, n: number): Question {
  const lab = (p: string, d: number) => `${cap(p)}: it ends in ${d}`, o = od(n), t = td(n), why = `${n} ends in ${o}, so it is ${par16(n)}`, other = par16(n + 1);
  const cands: string[][] = [[lab(other, o), `${o} is ${par16(o)}: numbers that end in ${o} are ${par16(o)}.`], ...(t !== o ? [[lab(par16(t), t), `${t} is the tens digit: ${why}.`]] : []),
    ...shuffled(rnd, [[lab(other, od(n + 1)), `${n} ends in ${o}, not ${od(n + 1)}: it is ${par16(n)}.`], [lab(other, od(n + 3)), `${n} ends in ${o}, not ${od(n + 3)}: it is ${par16(n)}.`]])];
  return textQ(level, `Look at the ones digit. Is ${n} even or odd?`, lab(par16(n), o), cands, `${lab(par16(n), o)}. ${cap(why)}: only the ones digit tells.`);
}
/** "What is the greatest even number less than 70?" */
function greatest16(_rnd: Rnd, level: Level, t: number, want: "even" | "odd"): Question {
  const r = par16(t - 1) === want ? t - 1 : t - 2;
  return numQ(level, `What is the greatest ${want} number less than ${t}?`, r, [[t, `${t} is not less than ${t}.`], ...(r === t - 2 ? [[t - 1, `${t - 1} is less than ${t}, but it is ${par16(t - 1)}.`]] as [number, string][] : []),
    [r - 2, `${r - 2} is ${want}, but ${r} is ${want} too and greater.`], [t + 1, `${t + 1} is greater than ${t}.`], [r + 2, `${r + 2} is greater than ${t}.`]], `${r}. ${cap(parWhy16(r))}, and it is the last ${want} number before ${t}.`);
}
/** "Which sum is even?" (two two-digit numbers in each sum). */
function sumPar16(rnd: Rnd, level: Level, want: "even" | "odd"): Question {
  for (;;) {
    const l = Array.from({ length: 4 }, () => [int(rnd, 11, 59), int(rnd, 11, 39)]), ok = l.filter(([a, b]) => par16(a + b) === want);
    if (ok.length !== 1 || new Set(l.map(([a, b]) => `${a} + ${b}`)).size !== 4) continue;
    const [a, b] = ok[0], lab = ([x, y]: number[]) => `${x} + ${y}`;
    return make(level, `Which sum is ${want}?`, lab(ok[0]), l.filter((p) => p !== ok[0]).map((p) => [lab(p), `${lab(p)} = ${p[0] + p[1]}, which is ${par16(p[0] + p[1])}.`]),
      `${lab(ok[0])}. ${a} + ${b} = ${a + b}, which ends in ${od(a + b)}: it is ${want}.`, { shuffle: true });
  }
}
/** "Which number goes in the box, and is it even or odd?" (`labels`: "all" but the box, "some" every other, or the "ends"). */
function lineBox16(rnd: Rnd, level: Level, from: number, labels: "all" | "some" | "ends"): Question {
  const to = from + 10, x = int(rnd, from + 1, to - 1), lab = (k: number) => `${k}, ${par16(k)}`;
  const ls = Array.from({ length: 11 }, (_, i) => from + i).filter((k) => k !== x && (labels === "all" || (labels === "some" ? (k - from) % 2 === 0 : k === from || k === to)));
  const how = labels === "all" ? `the box is between ${x - 1} and ${x + 1}` : `count the ticks from ${from}: the box is ${x - from} more`;
  return textQ(level, "Which number goes in the box, and is it even or odd?", lab(x), [[`${x}, ${par16(x + 1)}`, `${cap(parWhy16(x))}.`], ...shuffled(rnd, [[lab(x + 1), `That is the tick after the box: ${how}.`], [lab(x - 1), `That is the tick before the box: ${how}.`], [lab(x + 2), `Count the ticks again: ${how}.`]])],
    `${lab(x)}. ${cap(how)}: ${x}. ${cap(parWhy16(x))}.`, { pic: { kind: "line", from, to, labels: ls, box: x } });
}
/** "How many odd numbers are on this number line?" (every number written). */
function lineCount16(rnd: Rnd, level: Level, from: number, want: "even" | "odd"): Question {
  const to = from + int(rnd, 7, 11), l = Array.from({ length: to - from + 1 }, (_, i) => from + i), them = l.filter((k) => par16(k) === want), k = them.length;
  return numQ(level, `How many ${want} numbers are on this number line?`, k, [[l.length - k, `That is how many ${want === "even" ? "odd" : "even"} numbers there are. The ${want} ones: ${them.join(", ")}.`],
    [l.length, `${l.length} is every number on the line. Only the ${want} ones: ${them.join(", ")}.`], ...shuffled(rnd, [[k + 1, `Count again: ${them.join(", ")}.`], [k - 1, `Count again: ${them.join(", ")}.`]] as [number, string][]), [k + 2, `Count again: ${them.join(", ")}.`]],
  `${k}. The ${want} numbers are ${them.join(", ")}.`, { pic: { kind: "line", from, to, labels: l, box: from - 1 } });
}
/** "Start at the dot. Jump on by 2 three times. Where do you land, and is it even or odd?" */
function lineJump16(rnd: Rnd, level: Level, from: number): Question {
  const s = int(rnd, from, from + 3), k = 3, e = s + 2 * k, to = from + 10, lab = (n: number) => `${n}, ${par16(n)}`, said = seqOf(s + 2, 2, k).join(", ");
  return textQ(level, "Start at the dot. Jump on by 2 three times. Where do you land, and is it even or odd?", lab(e), [[`${e}, ${par16(e + 1)}`, `Jumps of 2 keep a number ${par16(s)}: ${s} is ${par16(s)}, so ${e} is ${par16(e)}.`],
    ...shuffled(rnd, [[lab(s + 3), `That is jumps of 1. Jumps of 2: ${said}.`], [lab(e + 2), `That is 4 jumps of 2. Three: ${said}.`], [lab(e - 2), `That is 2 jumps of 2. Three: ${said}.`]])],
  `${lab(e)}. From ${s}: ${said}. Jumps of 2 keep the number ${par16(s)}.`, { pic: { kind: "line", from, to, labels: Array.from({ length: 11 }, (_, i) => from + i), box: from - 1, dot: s } });
}
/** "Which even number comes just after 38?" (or just before). */
function nextPar16(_rnd: Rnd, level: Level, n: number, want: "even" | "odd", dir: "after" | "before"): Question {
  const d = dir === "after" ? 1 : -1, r = par16(n + d) === want ? n + d : n + 2 * d, ws: [number, string][] = [];
  if (r === n + 2 * d) ws.push([n + d, `${n + d} comes just ${dir} ${n}, but it is ${par16(n + d)}.`]);
  ws.push([n, `The question asks for a number ${dir} ${n}.`], [r + 2 * d, `${r + 2 * d} is ${want}, but ${r} comes ${dir === "after" ? "before" : "after"} it, nearer ${n}.`], [r + d, `${r + d} is ${par16(r + d)}, not ${want}.`], [n - d, `${n - d} comes ${dir === "after" ? "before" : "after"} ${n}.`]);
  return numQ(level, `Which ${want} number comes just ${dir} ${n}?`, r, ws, `${r}. ${cap(parWhy16(r))}, and it is the first ${want} number ${dir} ${n}.`);
}
/** "Which odd number is between 46 and 49?" */
function between16(rnd: Rnd, level: Level, a: number, want: "even" | "odd"): Question {
  const b = a + 3, r = par16(a + 1) === want ? a + 1 : a + 2, o = r === a + 1 ? a + 2 : a + 1, end = par16(a) === want ? a : b;
  return numQ(level, `Which ${want} number is between ${a} and ${b}?`, r, [[o, `${o} is between them, but it is ${par16(o)}.`], [end, `${end} is ${want}, but it is an end, not between ${a} and ${b}.`],
    ...shuffled(rnd, [[end === a ? b : a, `${end === a ? b : a} is an end, and it is ${par16(end === a ? b : a)}.`], [b + 1, `${b + 1} is not between ${a} and ${b}.`], [a - 1, `${a - 1} is not between ${a} and ${b}.`]] as [number, string][])],
  `${r}. Between ${a} and ${b} come ${a + 1} and ${a + 2}; ${parWhy16(r)}.`);
}
/** "What are the next two even numbers after 46?" */
function nextTwo16(rnd: Rnd, level: Level, n: number, want: "even" | "odd"): Question {
  const f = par16(n + 1) === want ? n + 1 : n + 2, lab = (a: number, b: number) => `${a}, ${b}`;
  return textQ(level, `What are the next two ${want} numbers after ${n}?`, lab(f, f + 2), [[lab(n + 1, n + 2), `Those are the next two numbers, but one of them is ${par16(f === n + 1 ? n + 2 : n + 1)}.`],
    ...shuffled(rnd, [[lab(f + 1, f + 3), `Those numbers are ${par16(f + 1)}, not ${want}.`], [lab(f + 2, f + 4), `${f} is ${want} and comes first.`], [lab(f - 2, f), `${f - 2} is not after ${n}.`]])],
  `${lab(f, f + 2)}. Count on by twos from the first ${want} number after ${n}: ${f}, ${f + 2}.`);
}
/** "Count back by twos: 71, 69, 67, ___" */
function backSeq16(rnd: Rnd, level: Level, a: number): Question {
  const r = a - 6;
  return numQ(level, `Count back by twos: ${a}, ${a - 2}, ${a - 4}, ___`, r, [[a - 5, `That counts back by 1. Each number is 2 less: ${a - 4} − 2 = ${r}.`], [a - 2, `That counts forward. Back by twos: ${a - 4} − 2 = ${r}.`],
    ...shuffled(rnd, [[a - 8, `That skips one. ${a - 4} − 2 = ${r}.`], [a - 14, `That counts back by 10. ${a - 4} − 2 = ${r}.`]] as [number, string][])], `${r}. ${a - 4} − 2 = ${r}; every number is ${par16(a)}, like ${a}.`);
}

// ---- 16-2: arrays ----
const ARR16: Thing[] = ["star", "heart", "coin", "mooncake", "circle", "square"];
const rep16 = (k: number, times: number) => `${Array(times).fill(k).join(" + ")} = ${k * times}`;
const arr16 = (t: Thing, r: number, c: number): CountPic => card(Array.from({ length: r }, () => many(c, t)));
/** "Which addition sentence adds the rows of this array?" (or the columns). */
function arrSent16(rnd: Rnd, level: Level, r: number, c: number, by: "rows" | "columns"): Question {
  const t = pick(rnd, ARR16), [k, times] = by === "rows" ? [c, r] : [r, c], what = by === "rows" ? `${r} rows of ${c}` : `${c} columns of ${r}`, cands: string[][] = [];
  if (r !== c) cands.push([rep16(times, k), `That adds the ${by === "rows" ? "columns" : "rows"}. Here: ${what}.`]);
  cands.push(...shuffled(rnd, [[rep16(k, times + 1), `That is one ${by.slice(0, -1)} too many: ${what}.`], ...(times > 2 ? [[rep16(k, times - 1), `That leaves out a ${by.slice(0, -1)}: ${what}.`]] : []),
    [rep16(k + 1, times), `Each ${by.slice(0, -1)} has ${k}, not ${k + 1}: ${what}.`], ...(k > 2 ? [[rep16(k - 1, times), `Each ${by.slice(0, -1)} has ${k}, not ${k - 1}: ${what}.`]] : [])]));
  return textQ(level, `Which addition sentence adds the ${by} of this array?`, rep16(k, times), cands, `${rep16(k, times)}. There are ${what}: add ${k} ${W(times)} times.`, { pic: arr16(t, r, c) });
}
/** "How many hearts are in this array?" */
function arrTotal16(rnd: Rnd, level: Level, r: number, c: number): Question {
  const t = pick(rnd, ARR16), x = NOUN[t], n = r * c, how = `${r} rows of ${c}: ${rep16(c, r)}`;
  return numQ(level, `How many ${x[1]} are in this array?`, n, shuffled(rnd, [[r + c, `${r} + ${c} adds one row and one column. ${cap(how)}.`] as [number, string], [n - c, `You left out a row. ${cap(how)}.`], [n + c, `That is one row too many. ${cap(how)}.`],
    [n + 1, `Count again. ${cap(how)}.`], [n - 1, `Count again. ${cap(how)}.`]]), `${n}. ${cap(how)}.`, { pic: arr16(t, r, c) });
}
/** "An array has 3 rows with 5 stars in each row. Which addition sentence tells how many stars there are?" */
function arrMake16(rnd: Rnd, level: Level, r: number, c: number): Question {
  const x = NOUN[pick(rnd, ARR16)], cands: string[][] = [[`${r} + ${c} = ${r + c}`, `That adds one row and one column. Add ${c} for each of the ${r} rows.`]];
  cands.push(...shuffled(rnd, [[rep16(c, r + 1), `That is ${r + 1} rows. There are ${r}.`], [rep16(c + 1, r), `Each row has ${c}, not ${c + 1}.`], ...(r > 2 ? [[rep16(c, r - 1), `That is ${r - 1} rows. There are ${r}.`]] : [])]));
  return textQ(level, `An array has ${r} rows with ${c} ${x[1]} in each row. Which addition sentence tells how many ${x[1]} there are?`, rep16(c, r), cands, `${rep16(c, r)}. Add ${c} once for each of the ${r} rows.`);
}
/** "Kai puts 15 shells in 3 equal rows. How many shells are in each row?" */
function arrStory16(rnd: Rnd, level: Level, r: number, c: number): Question {
  const N = pick(rnd, NAMES), x = NOUN[pick(rnd, ARR16)], n = r * c, no = (w: number): [number, string] => [w, `${r} rows of ${w} make ${rep16(w, r)}, not ${n}.`];
  return numQ(level, `${N} puts ${n} ${x[1]} in ${r} equal rows. How many ${x[1]} are in each row?`, c, [[r, `${r} is the number of rows. ${rep16(c, r)}.`] as [number, string], [n - r, `Find the number for each row: ${rep16(c, r)}.`], ...shuffled(rnd, [c + 1, c - 1, c + 2].map(no))],
    `${c}. ${rep16(c, r)}: ${r} rows of ${c}.`);
}

// ---- 16-3 and 16-4: adding with a new ten ----
/** "Add 47 + 36 on the hundred chart. First go down 3 rows from 47. Which number are you on?" */
function chartMid16(rnd: Rnd, level: Level, a: number, b: number): Question {
  const t = td(b), m = a + 10 * t;
  return numQ(level, `Add ${a} + ${b} on the hundred chart. First go down ${t} ${t === 1 ? "row" : "rows"} from ${a}. Which number are you on?`, m, [[a + b, `${a + b} is the end, after the boxes too. After the rows only: ${a} + ${10 * t}.`],
    [a + t, `Each row down is 10 more, not 1: ${a} + ${10 * t}.`], ...shuffled(rnd, [[m + 10, `That is one row too many: ${a} + ${10 * t} = ${m}.`], [m - 10, `That is one row too few: ${a} + ${10 * t} = ${m}.`]] as [number, string][])],
  `${m}. ${t} ${t === 1 ? "row" : "rows"} down is ${10 * t} more: ${a} + ${10 * t} = ${m}. Then ${od(b)} boxes on reach ${a + b}.`, { pic: hund9([a]) }, 100);
}
/** "To add 19 on the hundred chart, go down 2 rows and 1 box to the left. What is 47 + 19?" */
function chartNine16(rnd: Rnd, level: Level, a: number, b: number): Question {
  const k = td(b) + 1, s = a + b, how = `${k} ${k === 1 ? "row" : "rows"} down is ${10 * k} more, and 1 box to the left is 1 less: ${a} + ${10 * k} − 1 = ${s}`;
  return numQ(level, `To add ${b} on the hundred chart, go down ${k} ${k === 1 ? "row" : "rows"} and 1 box to the left. What is ${a} + ${b}?`, s, [[s + 2, `That goes 1 box to the right. ${cap(how)}.`], [a + 10 * k, `You left out the box to the left. ${cap(how)}.`],
    ...shuffled(rnd, [[s - 10, `That is one row too few. ${cap(how)}.`], [s + 10, `That is one row too many. ${cap(how)}.`], [s - 1, `That is 2 boxes to the left. ${cap(how)}.`]] as [number, string][])], `${s}. ${cap(how)}.`, { pic: hund9([a]) }, 100);
}
/** "Add 47 + 36 on the hundred chart. Where do you land?" (a new ten: the boxes go on to the next row). */
const chartSum16 = (rnd: Rnd, level: Level, a: number, b: number) => sumQ10(rnd, level, `Add ${a} + ${b} on the hundred chart. Where do you land?`, a, b, { pic: hund9([a]) },
  [[a + 10 * td(b) + od(b) - 10, `At the end of a row, go on at the start of the next row: the ones make a new ten. ${cap(how10(a, b))}.`]]);
/** "Which addition makes a new ten from the ones?" */
function whichNew16(rnd: Rnd, level: Level): Question {
  for (;;) {
    const [a, b] = twoDigit10(rnd, 40, 99, true), ws = Array.from({ length: 3 }, () => twoDigit10(rnd, 40, 99, false)), lab = ([x, y]: number[]) => `${x} + ${y}`;
    if (new Set([lab([a, b]), ...ws.map(lab)]).size !== 4) continue;
    return make(level, "Which addition makes a new ten from the ones?", lab([a, b]), ws.map(([x, y]) => [lab([x, y]), `The ones ${od(x)} + ${od(y)} = ${od(x) + od(y)}: less than 10, no new ten.`]),
      `${lab([a, b])}. The ones ${od(a)} + ${od(b)} = ${od(a) + od(b)}: 10 or more, so they make a new ten.`, { shuffle: true });
  }
}
/** "Mei reads 38 pages on Monday and 45 pages on Tuesday. How many pages does Mei read in all?" */
function story16Add(rnd: Rnd, level: Level, a: number, b: number): Question {
  const N = pick(rnd, NAMES), q = pick(rnd, [`${N} reads ${a} pages on Monday and ${b} pages on Tuesday. How many pages does ${N} read in all?`,
    `${N} has ${a} red beads and ${b} blue beads. How many beads does ${N} have in all?`, `${N} walks ${a} steps, then ${b} more steps. How many steps does ${N} walk in all?`]);
  return sumQ10(rnd, level, q, a, b);
}
/** "47 + 36 = 47 + 30 + ___" (break apart the second number into tens and ones). */
function brkTens16(rnd: Rnd, level: Level, a: number, b: number): Question {
  const t = 10 * td(b), o = od(b), no = (w: number): [number, string] => [w, `${t} and ${w} make ${t + w}, not ${b}: ${b} is ${t} and ${o}.`];
  return numQ(level, `${a} + ${b} = ${a} + ${t} + ___`, o, [[b, `You already added the ${t} of ${b}: only its ones are left.`] as [number, string], [td(b), `${td(b)} is the tens digit: ${b} is ${t} and ${o}.`], ...shuffled(rnd, [o + 1, o - 1, o + 10].map(no))],
    `${o}. ${b} is ${t} and ${o}: ${a} + ${t} = ${a + t}, then ${a + t} + ${o} = ${a + b}.`);
}
/** "Which shows 36 broken apart into tens and ones to add 47 + 36?" */
function brkWhich16(rnd: Rnd, level: Level, a: number, b: number): Question {
  const t = 10 * td(b), o = od(b), lab = (x: number, y: number) => `${a} + ${x} + ${y}`, cands: string[][] = [[lab(td(b), o), `${td(b)} is the tens digit; the tens of ${b} are ${t}.`]];
  if (o !== td(b)) cands.push([lab(10 * o, td(b)), `That swaps the tens and the ones: ${b} is ${t} and ${o}.`]);
  cands.push(...shuffled(rnd, [[lab(t, o + 1), `${t} and ${o + 1} make ${b + 1}, not ${b}.`], [lab(t + 10, o), `${t + 10} and ${o} make ${b + 10}, not ${b}.`]]));
  return textQ(level, `Which shows ${b} broken apart into tens and ones to add ${a} + ${b}?`, lab(t, o), cands, `${lab(t, o)}. ${b} is ${t} and ${o}: ${a} + ${t} = ${a + t}, and ${a + t} + ${o} = ${a + b}.`);
}
/** "47 + 36: first add 30 to 47. Which number do you get?" */
function brkMid16(rnd: Rnd, level: Level, a: number, b: number): Question {
  const t = 10 * td(b), m = a + t;
  return numQ(level, `${a} + ${b}: first add ${t} to ${a}. Which number do you get?`, m, [[a + td(b), `${t} is ${tens7(td(b))}, not ${td(b)}: ${a} + ${t}.`], [a + b, `${a + b} is after the ones too. First only ${a} + ${t}.`],
    ...shuffled(rnd, [[m + 10, `${a} + ${t} is ${m}, not ${m + 10}.`], [m - 10, `${a} + ${t} is ${m}, not ${m - 10}.`], [m + 1, `${a} + ${t} is ${m}: the ones stay ${od(a)}.`]] as [number, string][])], `${m}. ${a} + ${t} = ${m}; then ${m} + ${od(b)} = ${a + b}.`);
}
/** "Which number goes in both blanks? 47 + 30 = ___ and ___ + 6 = 83" */
function brkBoth16(rnd: Rnd, level: Level, a: number, b: number): Question {
  const t = 10 * td(b), m = a + t, s = a + b;
  return numQ(level, `Which number goes in both blanks? ${a} + ${t} = ___ and ___ + ${od(b)} = ${s}`, m, [[s, `${s} is the sum at the end: ${a} + ${t} is ${m}.`], [a + td(b), `${t} is ${tens7(td(b))}: ${a} + ${t} = ${m}.`],
    ...shuffled(rnd, [[m + 10, `${a} + ${t} is ${m}, not ${m + 10}.`], [m - 10, `${a} + ${t} is ${m}, not ${m - 10}.`], [m + 1, `${a} + ${t} is ${m}, not ${m + 1}.`]] as [number, string][])], `${m}. ${a} + ${t} = ${m}, and ${m} + ${od(b)} = ${s}.`);
}
/** "Break apart 36 into tens and ones. What is 47 + 36?" */
const brkSum16 = (rnd: Rnd, level: Level, a: number, b: number) => sumQ10(rnd, level, `Break apart ${b} into tens and ones. What is ${a} + ${b}?`, a, b, {}, [[a + 10 * td(b), `${a + 10 * td(b)} is after adding the tens. Then add the ${od(b)} ones.`]]);
/** "58 + 27 = 58 + 2 + ___" (break apart a two-digit number to make the next ten). */
function brkTen16(rnd: Rnd, level: Level, a: number, b: number): Question {
  const f = 10 - od(a), k = b - f, no = (w: number): [number, string] => [w, `${f} and ${w} make ${f + w}, not ${b}.`];
  return numQ(level, `${a} + ${b} = ${a} + ${f} + ___`, k, [[b, `You already added ${f} of the ${b}: ${b} is ${f} and ${k}.`] as [number, string], [b + f, `Take ${f} away from ${b}, do not add it: ${b} is ${f} and ${k}.`], ...shuffled(rnd, [k + 1, k - 1, k + 10].map(no))],
    `${k}. ${b} is ${f} and ${k}: ${a} + ${f} = ${a + f}, the next ten, then ${a + f} + ${k} = ${a + b}.`);
}

// ---- 16-5 and 16-6: subtracting ----
/** How a difference is found: tens and ones, a ten broken apart when the ones are too few, or a ten reached first. */
function howSub16(a: number, b: number): string {
  const d = a - b;
  if (b < 10) return od(a) >= b ? `the ones ${od(a)} − ${b} = ${od(a) - b}, and the tens stay: ${d}` : `take away ${od(a)} to reach ${a - od(a)}, then ${b - od(a)} more: ${d}`;
  if (od(a) >= od(b)) return `the tens ${10 * td(a)} − ${10 * td(b)} = ${10 * (td(a) - td(b))}, the ones ${od(a)} − ${od(b)} = ${od(a) - od(b)}: ${d}`;
  return `break a ten: ${a} is ${tens7(td(a) - 1)} and ${od(a) + 10} ones; ${od(a) + 10} − ${od(b)} = ${ones7(od(a) + 10 - od(b))}, and ${td(a) - 1} − ${td(b)} = ${tens7(td(a) - 1 - td(b))}: ${d}`;
}
/** The likely mistakes of a difference. */
function subWrongs16(a: number, b: number): [number, string][] {
  const d = a - b, h = cap(howSub16(a, b)), l: [number, string][] = [];
  if (od(a) < od(b)) l.push([10 * (td(a) - td(b)) + od(b) - od(a), `${od(b)} − ${od(a)} takes the ones the wrong way round: ${a} has too few ones, so break a ten. ${h}.`], [d + 10, `The ten you broke apart comes out of the tens. ${h}.`]);
  if (td(b)) l.push([a - 10 * td(b), `You left out the ones of ${b}. ${h}.`], [a - od(b), `You left out the tens of ${b}. ${h}.`]);
  else l.push([a - 10 * b, `${b} is ${ones7(b)}, not ${tens7(b)}. ${h}.`]);
  l.push([a + b, `That adds ${b}: take it away. ${h}.`]);
  return l;
}
const nearSub16 = (d: number, h: string): [number, string][] => [[d + 1, `That is one too many. ${cap(h)}.`], [d - 1, `That is one too few. ${cap(h)}.`], [d - 10, `That is one ten too few. ${cap(h)}.`], [d + 10, `That is one ten too many. ${cap(h)}.`]];
/** A difference question ("72 − 35 = ___", a picture, a story). */
function subQ16(rnd: Rnd, level: Level, question: string, a: number, b: number, extra: Partial<Question> = {}, more: [number, string][] = []): Question {
  const d = a - b, h = howSub16(a, b);
  return numQ(level, question, d, [...more, ...shuffled(rnd, subWrongs16(a, b)), ...shuffled(rnd, nearSub16(d, h))], `${d}. ${cap(h)}.`, extra, 100);
}
/** a − b: b two-digit (one-digit with `one`, at least `minB`), a ten broken apart or not (`reg`), a from lo to hi; with a
 * one-digit b and a ten broken apart, a is not a ten (its ones are taken away first). */
function subPair16(rnd: Rnd, lo: number, hi: number, one: boolean, reg: boolean, minB = 2): [number, number] {
  for (;;) {
    const a = int(rnd, lo, hi), b = one ? int(rnd, minB, 9) : notTen(rnd, 11, 89);
    if (b < a && (od(a) < od(b)) === reg && a - b >= (one ? 10 : 5) && !(one && reg && od(a) === 0)) return [a, b];
  }
}
/** "Subtract 72 − 35 on the hundred chart. First go up 3 rows from 72. Which number are you on?" */
function chartUp16(rnd: Rnd, level: Level, a: number, b: number): Question {
  const t = td(b), m = a - 10 * t;
  return numQ(level, `Subtract ${a} − ${b} on the hundred chart. First go up ${t} ${t === 1 ? "row" : "rows"} from ${a}. Which number are you on?`, m, [[a - b, `${a - b} is the end, after the boxes too. After the rows only: ${a} − ${10 * t}.`],
    [a - t, `Each row up is 10 less, not 1: ${a} − ${10 * t}.`], ...shuffled(rnd, [[m - 10, `That is one row too many: ${a} − ${10 * t} = ${m}.`], [m + 10, `That is one row too few: ${a} − ${10 * t} = ${m}.`]] as [number, string][])],
  `${m}. ${t} ${t === 1 ? "row" : "rows"} up is ${10 * t} less: ${a} − ${10 * t} = ${m}. Then ${od(b)} boxes back reach ${a - b}.`, { pic: hund9([a]) }, 100);
}
/** "To subtract 19 on the hundred chart, go up 2 rows and 1 box to the right. What is 63 − 19?" */
function chartSubNine16(rnd: Rnd, level: Level, a: number, b: number): Question {
  const k = td(b) + 1, d = a - b, how = `${k} ${k === 1 ? "row" : "rows"} up is ${10 * k} less, and 1 box to the right is 1 more: ${a} − ${10 * k} + 1 = ${d}`;
  return numQ(level, `To subtract ${b} on the hundred chart, go up ${k} ${k === 1 ? "row" : "rows"} and 1 box to the right. What is ${a} − ${b}?`, d, [[d - 2, `That goes 1 box to the left. ${cap(how)}.`], [a - 10 * k, `You left out the box to the right. ${cap(how)}.`],
    ...shuffled(rnd, [[d + 10, `That is one row too few. ${cap(how)}.`], [d - 10, `That is one row too many. ${cap(how)}.`], [d + 1, `That is 2 boxes to the right. ${cap(how)}.`]] as [number, string][])], `${d}. ${cap(how)}.`, { pic: hund9([a]) }, 100);
}
/** "Which subtraction needs a ten broken apart?" */
function whichBreak16(rnd: Rnd, level: Level, one: boolean): Question {
  for (;;) {
    const [a, b] = subPair16(rnd, 31, 99, one, true), ws = Array.from({ length: 3 }, () => subPair16(rnd, 31, 99, one, false)), lab = ([x, y]: number[]) => `${x} − ${y}`;
    if (new Set([lab([a, b]), ...ws.map(lab)]).size !== 4) continue;
    return make(level, "Which subtraction needs a ten broken apart?", lab([a, b]), ws.map(([x, y]) => [lab([x, y]), `${x} has ${ones7(od(x))}: enough to take away ${ones7(od(y))}.`]),
      `${lab([a, b])}. ${a} has ${ones7(od(a))}: too few to take away ${ones7(od(b))}, so break a ten.`, { shuffle: true });
  }
}
/** "Tao has 72 stickers. Tao gives 35 to Mei. How many stickers does Tao have left?" */
function storySub16(rnd: Rnd, level: Level, a: number, b: number): Question {
  const [N, M] = shuffled(rnd, NAMES), q = pick(rnd, [`${N} has ${a} stickers. ${N} gives ${b} to ${M}. How many stickers does ${N} have left?`, `A book has ${a} pages. ${N} has read ${b} pages. How many pages are left to read?`,
    `There are ${a} seats on a train. ${b} of them are taken. How many seats are free?`]);
  return subQ16(rnd, level, q, a, b);
}
/** "Mei has 78 shells. Kai has 45 shells. How many more shells does Mei have than Kai?" */
function compare16(rnd: Rnd, level: Level, a: number, b: number): Question {
  const [N, M] = shuffled(rnd, NAMES);
  return subQ16(rnd, level, `${N} has ${a} shells. ${M} has ${b} shells. How many more shells does ${N} have than ${M}?`, a, b);
}
/** "To find 68 − 23, take away the tens first: 60 − 20 = ___" */
function tensFirst16(rnd: Rnd, level: Level, a: number, b: number): Question {
  const x = 10 * td(a), y = 10 * td(b), r = x - y;
  return numQ(level, `To find ${a} − ${b}, take away the tens first: ${x} − ${y} = ___`, r, [[td(a) - td(b), `${td(a) - td(b)} is the number of tens: ${tens7(td(a) - td(b))} is ${r}.`], [a - b, `${a - b} is the whole difference. First take away only the tens.`],
    ...shuffled(rnd, [[r + 10, `${x} − ${y} is ${r}, not ${r + 10}.`], [r - 10, `${x} − ${y} is ${r}, not ${r - 10}.`], [x + y, `That adds the tens. ${x} − ${y} = ${r}.`]] as [number, string][])], `${r}. ${tens7(td(a))} take away ${tens7(td(b))} is ${tens7(td(a) - td(b))}: ${r}. Then take away the ones.`);
}
/** "Which subtraction has a difference of 45?" */
function whichDiff16(rnd: Rnd, level: Level, a: number, b: number): Question {
  const d = a - b, lab = (x: number, y: number) => `${x} − ${y}`, cands: string[][] = [];
  for (const [x, y] of shuffled(rnd, [[a, b + 1], [a, b - 1], [a + 1, b], [a - 1, b], [a + 10, b], [a, b + 10], [a, b - 10], [a - 10, b]] as [number, number][]))
    if (y >= 1 && x > y && x - y !== d && (y < 10) === (b < 10) && x <= 99) cands.push([lab(x, y), `${lab(x, y)} = ${x - y}, not ${d}.`]);
  return textQ(level, `Which subtraction has a difference of ${d}?`, lab(a, b), cands, `${lab(a, b)}. ${cap(howSub16(a, b))}.`);
}
/** "68 − ___ = 45" (what is taken away; each mistake checked by subtracting it). */
function missSub16(rnd: Rnd, level: Level, a: number, b: number): Question {
  const d = a - b, no = (w: number): [number, string] => [w, `${a} − ${w} = ${a - w}, not ${d}.${w === d ? ` ${d} is what is left; the blank is what is taken away.` : ""}`];
  return numQ(level, `${a} − ___ = ${d}`, b, [d, ...shuffled(rnd, [b + 1, b - 1, b + 10, b - 10]), a + d, b + 2].filter((w) => w >= 0 && w < a).map(no), `${b}. ${a} − ${b} = ${d}: ${howSub16(a, b)}.`);
}
/** "___ − 34 = 52" (the start: add back what was taken away). */
function missStart16(rnd: Rnd, level: Level, a: number, b: number): Question {
  const d = a - b, no = (w: number): [number, string] => [w, `${w} − ${b} = ${w - b}, not ${d}.${w === d - b ? " Add, do not take away: the start is more than what is left." : ""}`];
  return numQ(level, `___ − ${b} = ${d}`, a, [d - b, ...shuffled(rnd, [a + 10, a - 10, a + 1, a - 1]), a + 2].filter((w) => w > b).map(no), `${a}. Add back what was taken away: ${d} + ${b} = ${a}.`);
}
/** "43 − 7 = 43 − 3 − ___" */
function brkS1_16(rnd: Rnd, level: Level, a: number, b: number): Question {
  const f = od(a), k = b - f, no = (w: number): [number, string] => [w, `${f} and ${w} make ${f + w}, not ${b}.`];
  return numQ(level, `${a} − ${b} = ${a} − ${f} − ___`, k, [[b, `You already took away ${f} of the ${b}: ${k} are left to take away.`] as [number, string], ...shuffled(rnd, [k + 1, k - 1, f, 10 - k].map(no))],
    `${k}. ${b} is ${f} and ${k}: ${a} − ${f} = ${a - f}, then ${a - f} − ${k} = ${a - b}.`);
}
/** "Subtract 43 − 7 by getting to a ten. What do you take away from 43 first?" */
function brkSFirst16(rnd: Rnd, level: Level, a: number, b: number): Question {
  const f = od(a), no = (w: number): [number, string] => [w, `${a} − ${w} = ${a - w}, not a ten. Take away the ones of ${a} first.`];
  return numQ(level, `Subtract ${a} − ${b} by getting to a ten. What do you take away from ${a} first?`, f, [[b, `Taking away all ${b} goes past the ten ${a - f}. First take away ${f}.`] as [number, string], ...shuffled(rnd, [f + 1, f - 1, b - f, 10 - f].filter((w) => w !== f).map(no))],
    `${f}. ${a} − ${f} = ${a - f}, a ten; then take away the ${b - f} left.`);
}
/** "Which shows 43 − 7 broken apart to get to a ten?" */
function brkSWhich16(rnd: Rnd, level: Level, a: number, b: number): Question {
  const f = od(a), lab = (p: number) => `${a} − ${p} − ${b - p}`, cands: string[][] = [];
  for (const p of shuffled(rnd, Array.from({ length: b - 1 }, (_, i) => i + 1))) if (p !== f) cands.push([lab(p), `${a} − ${p} = ${a - p}, not a ten: take away ${f} first to reach ${a - f}.`]);
  return textQ(level, `Which shows ${a} − ${b} broken apart to get to a ten?`, lab(f), cands, `${lab(f)}. ${a} − ${f} = ${a - f}, a ten; then ${a - f} − ${b - f} = ${a - b}.`);
}
/** "Which number goes in both blanks? 43 − 3 = ___ and ___ − 4 = 36" */
function brkSBoth16(rnd: Rnd, level: Level, a: number, b: number): Question {
  const f = od(a), m = a - f, k = b - f;
  return numQ(level, `Which number goes in both blanks? ${a} − ${f} = ___ and ___ − ${k} = ${a - b}`, m, [[a - b, `${a - b} is what is left at the end: ${a} − ${f} is ${m}.`], ...shuffled(rnd, [[m + 1, `${a} − ${f} is ${m}, not ${m + 1}.`], [m - 1, `${a} − ${f} is ${m}, not ${m - 1}.`],
    [m - 10, `${a} − ${f} is ${m}: taking away ${f} does not take away a ten.`], [m + 10, `${a} − ${f} is ${m}, not ${m + 10}.`]] as [number, string][])], `${m}. ${a} − ${f} = ${m}, and ${m} − ${k} = ${a - b}.`);
}
/** "Break apart 7 to get to a ten. What is 43 − 7?" */
const brkSDiff16 = (rnd: Rnd, level: Level, a: number, b: number) => subQ16(rnd, level, `Break apart ${b} to get to a ten. What is ${a} − ${b}?`, a, b, {}, [[a - od(a), `${a - od(a)} is the ten you reach first. Then take away the rest of ${b}.`]]);
/** "54 − 6 = 50 − ___" (both sides the same). */
function balance16(rnd: Rnd, level: Level, a: number, b: number): Question {
  const m = 10 * td(a), d = a - b, c = m - d, no = (w: number): [number, string] => [w, `${m} − ${w} = ${m - w}, but ${a} − ${b} = ${d}.`];
  return numQ(level, `${a} − ${b} = ${m} − ___`, c, [[b, `${m} − ${b} = ${m - b}, but ${a} − ${b} = ${d}: both sides must be the same.`] as [number, string], [d, `${d} is ${a} − ${b}. The blank makes ${m} − ___ equal ${d}.`], ...shuffled(rnd, [c + 1, c - 1, od(a)].map(no))],
    `${c}. ${a} − ${b} = ${d}, and ${m} − ${c} = ${d} too.`);
}
/** "Which subtraction sentence is true?" */
function whichTrue16(rnd: Rnd, level: Level, a: number, b: number): Question {
  const d = a - b, lab = (z: number) => `${a} − ${b} = ${z}`, ws = [...new Set([...subWrongs16(a, b).map(([w]) => w), d + 1, d - 1, d + 10])].filter((w) => w >= 0 && w !== d);
  return textQ(level, "Which subtraction sentence is true?", lab(d), shuffled(rnd, ws).map((w) => [lab(w), `${a} − ${b} is ${d}, not ${w}.`]), `${lab(d)}. ${cap(howSub16(a, b))}.`);
}
/** "What is 52 − 7? Use the jumps back on the number line." */
const lineBack16 = (rnd: Rnd, level: Level, a: number, b: number) => subQ16(rnd, level, `What is ${a} − ${b}? Use the jumps back on the number line.`, a, b, { pic: { kind: "jumps", start: a, steps: Array(b).fill(-1) } });
/** "To take 7 from 52, break a ten: 52 is 4 tens and ___ ones." */
function breakTen16(rnd: Rnd, level: Level, a: number, b: number): Question {
  const o = od(a) + 10, no = (w: number): [number, string] => [w, `${tens7(td(a) - 1)} and ${w} ones make ${10 * (td(a) - 1) + w}, not ${a}.`];
  return numQ(level, `To take ${b} from ${a}, break a ten: ${a} is ${td(a) - 1} tens and ___ ones.`, o, [[od(a), `${od(a)} ones are there before the ten is broken. The broken ten adds 10 ones: ${od(a)} + 10.`] as [number, string], [10, `The ten gives 10 ones, and ${od(a)} ones are there already.`], ...shuffled(rnd, [o + 1, o - 1].map(no)), [a, `${a} is the whole number. Ones only: ${od(a)} + 10.`]],
    `${o}. One ten of ${a} is broken into 10 ones: ${od(a)} + 10 = ${o} ones, and ${tens7(td(a) - 1)} are left. Now ${o} − ${b} = ${o - b}.`);
}

// ---- 16-7: coins ----
const ALLC16: Coin[] = ["p", "n", "d", "q", "h", "u"];
const aC16 = (c: Coin) => `a ${CN[c][0]}`;
/** The sizes of the coins as drawn (the dime is the smallest). */
const SIZE16: Record<Coin, number> = { d: 19, p: 21, n: 23, q: 26, u: 27, h: 28.5 };
/** "Which coin is this?" (a quarter, a half dollar or a dollar coin in the picture). */
function coinIs16(rnd: Rnd, level: Level): Question {
  const c = pick(rnd, ["q", "h", "u"] as Coin[]);
  return textQ(level, "Which coin is this?", aC16(c), shuffled(rnd, ALLC16.filter((x) => x !== c)).map((x) => [aC16(x), `${cap(aC16(x))} is worth ${ct(CV[x])}. This coin shows ${c === "u" ? "$1" : ct(CV[c])}: it is ${aC16(c)}.`]),
    `${aC16(c)}. ${cap(aC16(c))} is worth ${ct(CV[c])}${c === "u" ? ", one dollar ($1)" : ""}.`, { pic: { kind: "coins", list: [c] } });
}
/** "How many cents is a half dollar worth?" */
function coinWorth16(rnd: Rnd, level: Level): Question {
  const c = pick(rnd, ["h", "u"] as Coin[]);
  return centsQ(level, `How many cents is ${aC16(c)} worth?`, CV[c], shuffled(rnd, ALLC16.filter((x) => x !== c)).map((x): [number, string] => [CV[x], `${ct(CV[x])} is ${aC16(x)}. ${cap(aC16(c))} is worth ${ct(CV[c])}.`]),
    `${ct(CV[c])}. ${c === "h" ? "A half dollar is half of a dollar: 50¢, the same as 2 quarters." : "A dollar coin is one dollar: 100¢, the same as 4 quarters."}`);
}
/** "How many quarters make a dollar coin?" */
function coinsMake16(rnd: Rnd, level: Level): Question {
  const [s, b] = pick(rnd, [["q", "h"], ["h", "u"], ["q", "u"], ["d", "u"], ["d", "h"], ["n", "h"]] as [Coin, Coin][]), k = CV[b] / CV[s];
  const by = `Count by ${CV[s]}s up to ${CV[b]}: ${seqOf(CV[s], CV[s], k).join(", ")}.`;
  return numQ(level, `How many ${CN[s][1]} make ${aC16(b)}?`, k, [[CV[b], `${CV[b]} is the value of ${aC16(b)}, in cents. ${by}`], [CV[s], `${CV[s]} is the value of one ${CN[s][0]}. ${by}`], [k + 1, by], [k - 1, by], [k + 2, by]], `${k}. ${by}`, {}, 120);
}
/** "Which list goes from the least value to the greatest?" (four coin names). */
function orderCoins16(rnd: Rnd, level: Level): Question {
  const four = shuffled(rnd, ALLC16).slice(0, 4).sort((x, y) => CV[x] - CV[y]), lab = (l: Coin[]) => l.map((c) => CN[c][0]).join(", ");
  const bySize = [...four].sort((x, y) => SIZE16[x] - SIZE16[y]);
  const vals = (l: Coin[]) => l.map((c) => ct(CV[c])).join(", ");
  const cands: string[][] = [[lab([...four].reverse()), `That goes from the greatest to the least: ${vals([...four].reverse())}.`]];
  if (lab(bySize) !== lab(four)) cands.push([lab(bySize), `That goes by size, not by value: ${vals(bySize)}.`]);
  cands.push(...shuffled(rnd, [[lab([four[1], four[0], four[2], four[3]]), `The values go ${vals([four[1], four[0], four[2], four[3]])}: not least to greatest.`], [lab([four[0], four[2], four[1], four[3]]), `The values go ${vals([four[0], four[2], four[1], four[3]])}: not least to greatest.`],
    [lab([four[0], four[1], four[3], four[2]]), `The values go ${vals([four[0], four[1], four[3], four[2]])}: not least to greatest.`]]));
  return textQ(level, "Which list goes from the least value to the greatest?", lab(four), cands, `${lab(four)}. The values: ${vals(four)}.`);
}
/** "Which two coins together are worth 75¢?" */
function twoCoins16(rnd: Rnd, level: Level): Question {
  const pairs = [["n", "d"], ["n", "q"], ["n", "h"], ["d", "q"], ["d", "h"], ["q", "h"]] as [Coin, Coin][], lab = ([x, y]: [Coin, Coin]) => `${aC16(y)} and ${aC16(x)}`, v = (p: [Coin, Coin]) => CV[p[0]] + CV[p[1]];
  const r = pick(rnd, pairs);
  return textQ(level, `Which two coins together are worth ${ct(v(r))}?`, lab(r), shuffled(rnd, pairs.filter((p) => p !== r)).map((p) => [lab(p), `${cap(lab(p))} are worth ${ct(CV[p[1]])} + ${ct(CV[p[0]])} = ${ct(v(p))}.`]),
    `${lab(r)}. ${ct(CV[r[1]])} + ${ct(CV[r[0]])} = ${ct(v(r))}.`);
}
/** "Which coin is worth the same as 5 dimes?" */
function sameAs16(rnd: Rnd, level: Level): Question {
  const [k, s, b] = pick(rnd, [[5, "d", "h"], [2, "q", "h"], [4, "q", "u"], [10, "d", "u"], [2, "h", "u"], [10, "n", "h"]] as [number, Coin, Coin][]), v = k * CV[s];
  return textQ(level, `Which coin is worth the same as ${nC(k, s)}?`, aC16(b), shuffled(rnd, ALLC16.filter((x) => x !== b && x !== s)).map((x) => [aC16(x), `${cap(aC16(x))} is worth ${ct(CV[x])}, and ${nC(k, s)} make ${ct(v)}.`]),
    `${aC16(b)}. ${nC(k, s)} make ${ct(v)}, and ${aC16(b)} is worth ${ct(CV[b])}.`);
}
/** A group of coins with a quarter or more: kinds in `kinds`, worth lo to hi, at most 10 coins. */
function group16(rnd: Rnd, kinds: Coin[], lo: number, hi: number): Partial<Record<Coin, number>> {
  for (;;) {
    const g: Partial<Record<Coin, number>> = {};
    for (const c of kinds) g[c] = int(rnd, 1, c === "q" ? 3 : c === "d" ? 4 : c === "n" ? 3 : 6);
    if (worth13(g) >= lo && worth13(g) <= hi && listOf13(g).length <= 10) return g;
  }
}
/** The likely mistakes of counting a group of coins. */
function coinWrongs16(g: Partial<Record<Coin, number>>): [number, string][] {
  const v = worth13(g), n = listOf13(g).length, cnt = countOn13(g), l: [number, string][] = [[n, `${n} is how many coins there are. Each coin has its own value. ${cnt}`]];
  if (g.q) l.push([v - 5 * g.q, `A quarter is worth 25¢, not 20¢. ${cnt}`], [v - 15 * g.q, `A quarter is worth 25¢, not 10¢. ${cnt}`]);
  if (g.n) l.push([v + 5 * g.n, `A nickel is worth 5¢, not 10¢. ${cnt}`]);
  l.push([v + 10, `Count again. ${cnt}`], [v - 1, `Count again. ${cnt}`], [v + 1, `Count again. ${cnt}`], [v - 10, `Count again. ${cnt}`]);
  return l;
}
/** "Count the coins. How many cents are there in all?" (biggest first, or `mixed` up). */
function countQ16(rnd: Rnd, level: Level, kinds: Coin[], mixed: boolean, lo: number, hi: number): Question {
  const g = group16(rnd, kinds, lo, hi), v = worth13(g), list = mixed ? shuffled(rnd, listOf13(g)) : listOf13(g);
  return centsQ(level, "Count the coins. How many cents are there in all?", v, coinWrongs16(g), `${ct(v)}. ${countOn13(g)}`, { pic: { kind: "coins", list } });
}
/** "Sam has 2 quarters, 1 dime and 3 pennies. How much money does Sam have?" */
function wordsQ16(rnd: Rnd, level: Level, kinds: Coin[], lo: number, hi: number): Question {
  const g = group16(rnd, kinds, lo, hi), v = worth13(g), N = pick(rnd, NAMES);
  return centsQ(level, `${N} has ${said13(g)}. How much money does ${N} have?`, v, coinWrongs16(g), `${ct(v)}. ${countOn13(g)}`);
}
/** "Ana has these coins. How many more cents make 100¢?" */
function toDollar16(rnd: Rnd, level: Level, kinds: Coin[]): Question {
  const g = group16(rnd, kinds, 40, 95), v = worth13(g), r = 100 - v, N = pick(rnd, NAMES), how = `${N} has ${ct(v)}: count on from ${v} to 100.`;
  return centsQ(level, `${N} has these coins. How many more cents make 100¢?`, r, [[v, `${ct(v)} is how much ${N} has. ${how}`], ...shuffled(rnd, [[r + 10, how], [r - 10, how], [r + 5, how], [r - 5, how]] as [number, string][])], `${ct(r)}. ${how} ${v} + ${r} = 100.`,
    { pic: { kind: "coins", list: listOf13(g) } });
}
/** "How many nickels are worth the same as 3 dimes?" */
function nickelsFor16(rnd: Rnd, level: Level, from: "d" | "q"): Question {
  const k = int(rnd, 2, from === "q" ? 3 : 6), [s, v] = from === "q" ? pick(rnd, [["n", 5], ["p", 1]] as [Coin, number][]) : (["n", 5] as [Coin, number]), total = k * CV[from], r = total / v;
  const by = `${nC(k, from)} make ${ct(total)}; count by ${v}s up to ${total}.`;
  return numQ(level, `How many ${CN[s][1]} are worth the same as ${nC(k, from)}?`, r, [[k, `${k} ${CN[s][1]} make ${ct(k * v)}. ${by}`], [total, `${total} is the value in cents. ${by}`], ...shuffled(rnd, [[r + 1, by], [r - 1, by], [r + 2, by]] as [number, string][])], `${r}. ${by}`, {}, 120);
}
/** "Which group of coins is worth the same as 1 quarter and 1 dime?" */
function eqGroup16(rnd: Rnd, level: Level, lo: number, hi: number): Question {
  for (;;) {
    const g = group16(rnd, pick(rnd, [["q", "d"], ["q", "n"]] as Coin[][]), lo, hi), v = worth13(g), { ok, bad } = groups13(rnd, v, ["d", "n"]), size = (x: Partial<Record<Coin, number>>) => listOf13(x).length;
    const r = ok.filter((x) => (x.d ?? 0) > 0 && (x.n ?? 0) > 0).sort((x, y) => size(x) - size(y))[0];
    if (!r) continue;
    const ws = bad.filter((x) => Math.abs(size(x) - size(r)) <= 2 && (x.d ?? 0) > 0).slice(0, 6);
    if (ws.length < 3) continue;
    return textQ(level, `Which group of coins is worth the same as ${said13(g)}?`, said13(r), ws.map((x) => [said13(x), `${cap(said13(x))} make ${ct(worth13(x))}, but ${said13(g)} make ${ct(v)}.`]), `${said13(r)}. Both make ${ct(v)}: ${countOn13(r)}`);
  }
}
/** "Mei has 2 quarters. Tao has 5 dimes. Who has more money?" (sometimes the same). */
function whoMore16(rnd: Rnd, level: Level): Question {
  for (;;) {
    const [A, B] = shuffled(rnd, NAMES), ga = group16(rnd, ["q"], 25, 75), gb = group16(rnd, pick(rnd, [["d"], ["d", "n"], ["n"]] as Coin[][]), 10, 80), va = worth13(ga), vb = worth13(gb);
    if (Math.abs(va - vb) > 15 || listOf13(gb).length <= listOf13(ga).length) continue;
    const [x, y] = rnd() < 0.5 ? [[A, ga, va], [B, gb, vb]] as const : [[A, gb, vb], [B, ga, va]] as const, why = `${x[0]}: ${said13(x[1])} = ${ct(x[2])}. ${y[0]}: ${said13(y[1])} = ${ct(y[2])}.`;
    const r = x[2] === y[2] ? "They have the same" : x[2] > y[2] ? x[0] : y[0];
    return textQ(level, `${x[0]} has ${said13(x[1])}. ${y[0]} has ${said13(y[1])}. Who has more money?`, r, [[x[0], why], [y[0], why], ["They have the same", why], ["You cannot tell", `You can tell from the values of the coins. ${why}`]].filter(([o]) => o !== r),
      `${r}. ${why}`);
  }
}
/** "Which group is NOT worth 50¢?" */
function notSame16(rnd: Rnd, level: Level): Question {
  for (;;) {
    const v = pick(rnd, [30, 35, 40, 45, 50, 55, 60, 75]), { ok } = groups13(rnd, v, ["q", "d", "n"]), near = groups13(rnd, v + pick(rnd, [-5, 5, 10, -10]), ["q", "d", "n"]).ok;
    const good = ok.filter((x) => listOf13(x).length <= 8).slice(0, 3), bad = near.find((x) => listOf13(x).length <= 8);
    if (good.length < 3 || !bad || new Set([...good, bad].map(said13)).size !== 4) continue;
    return textQ(level, `Which group is NOT worth ${ct(v)}?`, said13(bad), good.map((x) => [said13(x), `${cap(said13(x))} make ${ct(v)}. ${countOn13(x)}`]), `${said13(bad)}. ${cap(said13(bad))} make ${ct(worth13(bad))}. ${countOn13(bad)}`);
  }
}
/** Money stories. */
type Mw16 = "left" | "both" | "need" | "moreThan" | "spend" | "compare";
function money16(rnd: Rnd, level: Level, kind: Mw16): Question {
  const [N, M] = shuffled(rnd, NAMES), [t1, t2] = shuffled(rnd, TOYS13);
  if (kind === "both") { const [a, b] = twoDigit10(rnd, 50, 99, level !== "easy"); return centsAdd16(rnd, level, `A ${t1} costs ${ct(a)} and a ${t2} costs ${ct(b)}. How much do both cost?`, a, b); }
  if (kind === "moreThan") { const [a, b] = twoDigit10(rnd, 40, 99, level !== "easy"); return centsAdd16(rnd, level, `${N} has ${ct(a)}. ${M} has ${ct(b)} more than ${N}. How much money does ${M} have?`, a, b); }
  if (kind === "need") { const [a, b] = subPair16(rnd, 40, 99, false, level === "hard" || rnd() < 0.5); return centsSub16(rnd, level, `${N} wants a ${t1} for ${ct(a)}. ${N} has ${ct(b)}. How much more money does ${N} need?`, a, b); }
  if (kind === "compare") { const [a, b] = subPair16(rnd, 40, 99, false, true); return centsSub16(rnd, level, `${N} has ${ct(a)} and ${M} has ${ct(b)}. How much more money does ${N} have than ${M}?`, a, b); }
  if (kind === "spend") { const k = int(rnd, 2, 3), a = 25 * k, b = notTen(rnd, 11, a - 6); return centsSub16(rnd, level, `${N} has ${nC(k, "q")}. ${N} spends ${ct(b)}. How much money is left?`, a, b); }
  const g = group16(rnd, ["q", "d"], 45, 95), a = worth13(g), b = notTen(rnd, 11, a - 6);
  return centsSub16(rnd, level, `${N} has ${said13(g)}. ${N} buys a ${t1} for ${ct(b)}. How much money is left?`, a, b);
}
/** A sum of money: the likely mistakes of the sum, written with ¢. */
const centsAdd16 = (rnd: Rnd, level: Level, q: string, a: number, b: number) => centsQ(level, q, a + b, [...shuffled(rnd, sumWrongs(a, b)), ...shuffled(rnd, near10(a + b, how10(a, b))), [a, "That is only one of the amounts: add both."]], `${ct(a + b)}. ${cap(how10(a, b))}.`);
/** A difference of money: the likely mistakes of the difference, written with ¢. */
const centsSub16 = (rnd: Rnd, level: Level, q: string, a: number, b: number) => centsQ(level, q, a - b, [...shuffled(rnd, subWrongs16(a, b)), ...shuffled(rnd, nearSub16(a - b, howSub16(a, b)))], `${ct(a - b)}. ${cap(howSub16(a, b))}.`);
/** "You have these coins. Can you buy a kite for 47¢?" (answers like "Yes, 3¢ left"). */
function enough16(rnd: Rnd, level: Level, big: boolean, words: boolean): Question {
  for (;;) {
    const g = group16(rnd, ["q", "d", "n", "p"].filter((c) => c === "q" || rnd() < 0.6) as Coin[], 30, 95), have = worth13(g), diff = big ? pick(rnd, [-20, -10, 10, 20]) : pick(rnd, [-7, -5, -4, -3, -2, 0, 2, 3, 4, 5, 7]), cost = have - diff;
    if (cost < 15 || cost > 99) continue;
    const t = pick(rnd, TOYS13), N = pick(rnd, NAMES), cnt = countOn13(g), why = `${words ? `${N} has` : "You have"} ${ct(have)}. ${cnt}`;
    const cands = [[enough13(-diff), `${why} ${have > cost ? `${ct(have)} is more than ${ct(cost)}` : have < cost ? `${ct(have)} is less than ${ct(cost)}` : "That is the price"}.`], ...(diff ? [[enough13(0), `${why} That is not ${ct(cost)}.`]] : []),
      ...shuffled(rnd, [diff + 10, diff - 10, diff + 5, diff - 5].filter((x) => x).map((x) => [enough13(x), `${why} Count on from ${ct(Math.min(have, cost))} to ${ct(Math.max(have, cost))}.`]))];
    const right = `${enough13(diff)}. ${why} ${diff > 0 ? `${ct(cost)} + ${ct(diff)} = ${ct(have)}` : diff < 0 ? `${ct(have)} + ${ct(-diff)} = ${ct(cost)}` : `${ct(have)} is the price`}.`;
    return words ? textQ(level, `${N} has ${said13(g)}. A ${t} costs ${ct(cost)}. Does ${N} have enough money?`, enough13(diff), cands, right)
      : textQ(level, `You have these coins. Can you buy a ${t} for ${ct(cost)}?`, enough13(diff), cands, right, { pic: { kind: "coins", list: listOf13(g) } });
  }
}
/** "A kite costs 45¢, a ball 38¢, a top 25¢ and a puzzle 52¢. You have 3 quarters. Which two can you buy together?" */
function twoBuy16(rnd: Rnd, level: Level): Question {
  for (;;) {
    const ts = shuffled(rnd, TOYS13).slice(0, 4), ps = ts.map(() => int(rnd, 15, 55)), k = int(rnd, 2, 3), have = 25 * k;
    const all: [number, number][] = [[0, 1], [0, 2], [0, 3], [1, 2], [1, 3], [2, 3]], sum = ([i, j]: [number, number]) => ps[i] + ps[j];
    const ok = all.filter((p) => sum(p) <= have), no = all.filter((p) => sum(p) > have);
    if (ok.length !== 1 || no.length < 3 || new Set(ps).size !== 4) continue;
    const lab = ([i, j]: [number, number]) => `the ${ts[i]} and the ${ts[j]}`;
    return textQ(level, `A ${ts[0]} costs ${ct(ps[0])}, a ${ts[1]} ${ct(ps[1])}, a ${ts[2]} ${ct(ps[2])} and a ${ts[3]} ${ct(ps[3])}. You have ${nC(k, "q")}. Which two can you buy together?`, lab(ok[0]),
      no.map((p) => [lab(p), `${ct(ps[p[0]])} + ${ct(ps[p[1]])} = ${ct(sum(p))}: more than your ${ct(have)}.`]), `${lab(ok[0])}. ${ct(ps[ok[0][0]])} + ${ct(ps[ok[0][1]])} = ${ct(sum(ok[0]))}, and you have ${ct(have)}.`);
  }
}
/** "Kai has 85¢. Kai buys a ball for 38¢. Is there enough left for a top for 45¢?" */
function thenEnough16(rnd: Rnd, level: Level): Question {
  for (;;) {
    const N = pick(rnd, NAMES), [t1, t2] = shuffled(rnd, TOYS13), h = int(rnd, 60, 99), a = notTen(rnd, 15, 50), diff = pick(rnd, [-6, -4, -3, -2, 0, 2, 3, 4, 6]), b = h - a - diff;
    if (b < 10 || a === b) continue;
    const left = h - a, why = `${ct(h)} − ${ct(a)} = ${ct(left)} left.`;
    return textQ(level, `${N} has ${ct(h)}. ${N} buys a ${t1} for ${ct(a)}. Is there enough left for a ${t2} for ${ct(b)}?`, enough13(diff), [[enough13(-diff), `${why} ${left > b ? `${ct(left)} is more than ${ct(b)}` : left < b ? `${ct(left)} is less than ${ct(b)}` : "That is the price"}.`],
      ...(diff ? [[enough13(0), `${why} That is not ${ct(b)}.`]] : []), ...shuffled(rnd, [diff + 10, diff - 10, diff + 5].filter((x) => x).map((x) => [enough13(x), `${why} Compare it with ${ct(b)}.`]))],
    `${enough13(diff)}. ${why} ${diff > 0 ? `${ct(left)} − ${ct(b)} = ${ct(diff)}` : diff < 0 ? `${ct(b)} − ${ct(left)} = ${ct(-diff)} more` : `${ct(left)} is just the price`}.`);
  }
}

// ---- 16-8 to 16-10: hundreds ----
const place16 = (n: number, tall = false): CountPic => ({ kind: "place", h: Math.floor(n / 100), t: td(n % 100), o: od(n), ...(tall ? { tall } : {}) });
const hd16 = (n: number) => Math.floor(n / 100);
const hs16 = (k: number) => `${k} ${k === 1 ? "hundred" : "hundreds"}`;
const hto16 = (h: number, t: number, o: number) => `${hs16(h)}, ${tens7(t)} and ${ones7(o)}`;
/** A three-digit number: the hundreds from lo to hi; `zero`: the tens or the ones are 0; `distinct`: three different digits. */
function three16(rnd: Rnd, lo: number, hi: number, zero = false, distinct = false): number {
  for (;;) {
    const h = int(rnd, lo, hi), t = zero ? (rnd() < 0.5 ? 0 : int(rnd, 1, 9)) : int(rnd, 1, 9), o = zero && t ? 0 : int(rnd, 1, 9), n = 100 * h + 10 * t + o;
    if ((!distinct || new Set(String(n)).size === 3) && (!zero || t === 0 || o === 0)) return n;
  }
}
/** "Count by hundreds: 300, 400, 500, ___" (or back, or from any number). */
function byH16(rnd: Rnd, level: Level, s: number, step: 100 | -100): Question {
  const r = s + 3 * step, l = [s, s + step, s + 2 * step];
  return numQ(level, `Count ${step > 0 ? "" : "back "}by hundreds: ${l.join(", ")}, ___`, r, [[s + 2 * step + step / 10, `That ${step > 0 ? "adds" : "takes away"} 10. By hundreds: ${s + 2 * step} ${step > 0 ? "+" : "−"} 100 = ${r}.`], [s + 2 * step + Math.sign(step), `That counts by 1. ${s + 2 * step} ${step > 0 ? "+" : "−"} 100 = ${r}.`],
    ...shuffled(rnd, [[r + step, `That skips one. ${s + 2 * step} ${step > 0 ? "+" : "−"} 100 = ${r}.`], [s + step, `${s + step} is already in the list.`]] as [number, string][])], `${r}. Each number is 100 ${step > 0 ? "more" : "less"}: only the hundreds digit changes.`, {}, 1000);
}
/** "Count the flats. Each flat is 100. How many is that?" */
function flats16(rnd: Rnd, level: Level, h: number): Question {
  return numQ(level, "Count the flats. Each flat is 100. How many is that?", 100 * h, [[h, `${h} is how many flats there are. Each is 100: count by hundreds.`], [10 * h, `Each flat is 100, not 10: count by hundreds.`], ...shuffled(rnd, [[100 * (h + 1), "Count the flats again."], [100 * (h - 1), "Count the flats again."]] as [number, string][])],
    `${100 * h}. Count by hundreds: ${seqOf(100, 100, h).join(", ")}.`, { pic: place16(100 * h) }, 1000);
}
/** "How many hundreds are in 700?" */
function hundredsIn16(rnd: Rnd, level: Level, h: number): Question {
  return numQ(level, `How many hundreds are in ${100 * h}?`, h, [[10 * h, `${10 * h} is how many tens. 10 tens make 1 hundred: ${100 * h} is ${hs16(h)}.`], [100 * h, `${100 * h} is the number. Count by hundreds to it.`], ...shuffled(rnd, [[h + 1, `${hs16(h + 1)} is ${100 * (h + 1)}.`], [h - 1, `${hs16(h - 1)} is ${100 * (h - 1)}.`]] as [number, string][])],
    `${h}. Count by hundreds: ${seqOf(100, 100, h).join(", ")}: ${hs16(h)}.`, {}, 1000);
}
/** "10 tens make 1 hundred. How many tens make 400?" (or 340). */
function tensIn16(rnd: Rnd, level: Level, n: number): Question {
  const k = n / 10;
  return numQ(level, `10 tens make 1 hundred. How many tens make ${n}?`, k, [[hd16(n), `That is the number of hundreds. Each hundred is 10 tens: ${hd16(n)} hundreds is ${10 * hd16(n)} tens${n % 100 ? `, and ${tens7(td(n % 100))} more` : ""}.`], [n, `${n} is the number. How many tens is it?`],
    ...shuffled(rnd, [k + 10, k - 10, k + 1].map((w): [number, string] => [w, `${w} tens make ${10 * w}, not ${n}.`]))], `${k}. ${hs16(hd16(n))} is ${10 * hd16(n)} tens${n % 100 ? `, and ${tens7(td(n % 100))} more make ${k}` : ""}: ${k} tens is ${n}.`, {}, 1000);
}
/** "Which number is missing? 300, 400, ___, 600" */
function missH16(rnd: Rnd, level: Level, s: number): Question {
  const r = s + 200;
  return numQ(level, `Which number is missing? ${s}, ${s + 100}, ___, ${s + 300}`, r, [[s + 110, "That adds 10. Count by hundreds."], [s + 201, "Count by hundreds: only the hundreds digit changes."], ...shuffled(rnd, [[s + 400, "That comes after the last number."], [s + 250, "Count by hundreds."]] as [number, string][])],
    `${r}. ${s + 100} + 100 = ${r}, and ${r} + 100 = ${s + 300}.`, {}, 1000);
}
/** The likely mistakes of a three-digit number: digits swapped, a zero left out or written apart, 10 or 100 off. */
function threeWrongs16(n: number): [number, string][] {
  const h = hd16(n), t = td(n % 100), o = od(n), l: [number, string][] = [];
  if (o !== t) l.push([100 * h + 10 * o + t, `That swaps the tens and the ones: ${hto16(h, t, o)}.`]);
  if (t === 0) l.push([10 * h + o, `The 0 tens must be written: ${hto16(h, t, o)} is ${n}.`], [1000 * h + o, `${100 * h} and ${o} are not written side by side: they make ${n}.`]);
  if (o === 0 && t) l.push([10 * h + t, `The 0 ones must be written: ${hto16(h, t, o)} is ${n}.`], [1000 * h + 10 * t, `${100 * h} and ${10 * t} are not written side by side: they make ${n}.`]);
  if (h !== t && t) l.push([100 * t + 10 * h + o, `That swaps the hundreds and the tens: ${hto16(h, t, o)}.`]);
  l.push([n + 10, `That is one ten too many: ${hto16(h, t, o)}.`], [n - 100, `That is one hundred too few: ${hto16(h, t, o)}.`], [n + 100, `That is one hundred too many: ${hto16(h, t, o)}.`], [n - 10, `That is one ten too few: ${hto16(h, t, o)}.`]);
  return l;
}
/** "4 hundreds, 2 tens and 7 ones make which number?" (`mixed`: the parts said out of order). */
function fromParts16(rnd: Rnd, level: Level, n: number, mixed: boolean): Question {
  const h = hd16(n), t = td(n % 100), o = od(n), parts = [hs16(h), tens7(t), ones7(o)], said = mixed ? shuffled(rnd, [[2, 0, 1], [1, 2, 0], [2, 1, 0], [1, 0, 2]])[0].map((i) => parts[i]) : parts;
  return numQ(level, `${said[0]}, ${said[1]} and ${said[2]} make which number?`.replace(/^./, (x) => x.toUpperCase()), n, [...(mixed && o !== h ? [[100 * o + 10 * t + h, `Write the hundreds first, then the tens, then the ones, whatever order they are said in.`]] as [number, string][] : []), ...threeWrongs16(n)],
    `${n}. ${cap(hto16(h, t, o))}: ${100 * h} + ${10 * t} + ${o}.`, {}, 9999);
}
/** "How many hundreds, tens and ones are in 528?" */
function toParts16(rnd: Rnd, level: Level, n: number): Question {
  const h = hd16(n), t = td(n % 100), o = od(n), cands: string[][] = [];
  for (const [x, y, z] of shuffled(rnd, [[h, o, t], [o, t, h], [t, h, o], [h, t + 1, o], [h + 1, t, o], [h, t, o + 1], [h - 1, t, o], [h, t - 1, o], [h, t, o - 1]] as [number, number, number][]))
    if (x >= 1 && x <= 9 && y >= 0 && z >= 0 && y <= 9 && z <= 9 && 100 * x + 10 * y + z !== n) cands.push([hto16(x, y, z), `That makes ${100 * x + 10 * y + z}. In ${n} the digits are ${h} hundreds, ${t} tens and ${o} ones.`]);
  return textQ(level, `How many hundreds, tens and ones are in ${n}?`, hto16(h, t, o), cands, `${hto16(h, t, o)}. The first digit is the hundreds, the next the tens, the last the ones.`);
}
/** "What number do the blocks show?" */
const modelNum16 = (rnd: Rnd, level: Level, n: number) => numQ(level, "What number do the blocks show?", n, [[hd16(n) + td(n % 100) + od(n), `That counts every block as 1. A flat is 100 and a rod is 10.`] as [number, string], ...shuffled(rnd, threeWrongs16(n))],
  `${n}. ${hs16(hd16(n))} (flats), ${tens7(td(n % 100))} (rods) and ${ones7(od(n))} (cubes): ${n}.`, { pic: place16(n) }, 9999);
/** "Which blocks show 243?" */
function modelPick16(rnd: Rnd, level: Level, n: number): Question {
  const h = hd16(n), t = td(n % 100), o = od(n), lab = (x: number, y: number, z: number) => `${x} ${x === 1 ? "flat" : "flats"}, ${y} ${y === 1 ? "rod" : "rods"}, ${z} ${z === 1 ? "cube" : "cubes"}`;
  const opts: Opt[] = [{ label: lab(h, t, o), pic: place16(n, true), ok: true, why: `${hs16(h)}, ${tens7(t)} and ${ones7(o)}: ${n}.` }];
  for (const [x, y, z] of shuffled(rnd, [[h, o, t], [t, h, o], [o, t, h], [h, t + 1, o], [h + 1, t, o], [h, t, o + 1], [h - 1, t, o]] as [number, number, number][])) {
    if (opts.length === 4) break;
    if (x < 1 || y > 9 || z > 9 || x > 5 || 100 * x + 10 * y + z === n || opts.some((p) => p.label === lab(x, y, z))) continue;
    opts.push({ label: lab(x, y, z), pic: place16(100 * x + 10 * y + z, true), ok: false, why: `These blocks show ${100 * x + 10 * y + z}, not ${n}.` });
  }
  return pickOne(rnd, level, `Which blocks show ${n}?`, opts);
}
/** "Add 1 more rod to these blocks. Which number do they show now?" (or 1 more flat). */
function modelAdd16(_rnd: Rnd, level: Level, n: number, what: "rod" | "flat"): Question {
  const k = what === "rod" ? 10 : 100, r = n + k;
  return numQ(level, `Add 1 more ${what} to these blocks. Which number do they show now?`, r, [[n, `${n} is before you add the ${what}.`], [n + 1, `A ${what} is ${k}, not 1.`], [n + (k === 10 ? 100 : 10), `A ${what} is ${k}, not ${k === 10 ? 100 : 10}.`], [r + k, `Only 1 more ${what}: ${n} + ${k}.`]],
    `${r}. The blocks show ${n}; 1 more ${what} is ${k} more: ${r}.${what === "rod" && td(n % 100) === 9 ? " 10 rods make a new hundred." : ""}`, { pic: place16(n) }, 9999);
}
/** "How many tens are in 340?" (all the tens, the hundreds too). */
const tensAll16 = (rnd: Rnd, level: Level, n: number) => tensIn16(rnd, level, n);
/** "What is the value of the 4 in 547?" (`first`: a digit that is there twice: "the first 3 in 353"). */
function valueOf16(_rnd: Rnd, level: Level, n: number, place: "h" | "t" | "o", first = false): Question {
  const s = String(n), i = { h: 0, t: 1, o: 2 }[place], dg = Number(s[i]), v = dg * [100, 10, 1][i], nm = ["hundreds", "tens", "ones"][i];
  const ws: [number, string][] = [[dg, `${dg} is the digit. In the ${nm} place it is worth ${v}.`], ...[100, 10, 1].filter((m) => m * dg !== v).map((m): [number, string] => [m * dg, `The ${dg} is in the ${nm} place: it is worth ${v}.`]), [n, `${n} is the whole number. The ${dg} alone is worth ${v}.`]];
  return numQ(level, `What is the value of the ${first ? "first " : ""}${dg} in ${n}?`, v, ws, `${v}. The ${first ? "first " : ""}${dg} is in the ${nm} place: ${dg} ${nm} is ${v}.`, {}, 9999);
}
/** "Which digit is in the tens place of 382?" */
function placeOf16(rnd: Rnd, level: Level, n: number, place: "h" | "t" | "o"): Question {
  const s = String(n), i = { h: 0, t: 1, o: 2 }[place], dg = Number(s[i]), nm = ["hundreds", "tens", "ones"][i], others = [0, 1, 2].filter((j) => j !== i);
  return numQ(level, `Which digit is in the ${nm} place of ${n}?`, dg, [...others.map((j): [number, string] => [Number(s[j]), `${s[j]} is in the ${["hundreds", "tens", "ones"][j]} place.`]), ...shuffled(rnd, [[dg * [100, 10, 1][i], `That is the value of the digit. The digit itself is ${dg}.`], [(dg + 1) % 10, `Look again: the ${nm} place of ${n} holds ${dg}.`], [(dg + 9) % 10, `Look again: the ${nm} place of ${n} holds ${dg}.`]] as [number, string][]), [(dg + 3) % 10, `Look again: the ${nm} place of ${n} holds ${dg}.`], [(dg + 5) % 10, `Look again: the ${nm} place of ${n} holds ${dg}.`]],
    `${dg}. ${n}: ${s[0]} in the hundreds place, ${s[1]} in the tens place, ${s[2]} in the ones place.`, {}, 999);
}
/** "In which number does the 6 have a value of 60?" */
function whichHas16(rnd: Rnd, level: Level, dg: number, place: "h" | "t" | "o"): Question {
  const i = { h: 0, t: 1, o: 2 }[place], v = dg * [100, 10, 1][i], nm = (j: number) => ["hundreds", "tens", "ones"][j];
  const with_ = (j: number) => { for (;;) { const d = [int(rnd, 1, 9), int(rnd, 0, 9), int(rnd, 0, 9)]; d[j] = dg; const s = d.join(""); if (s.split("").filter((x) => x === String(dg)).length === 1) return Number(s); } };
  const r = with_(i), ws = [0, 1, 2].filter((j) => j !== i), opts: number[] = [];
  for (let k = 0; opts.length < 3; k++) { const x = with_(ws[k % 2]); if (x !== r && !opts.includes(x)) opts.push(x); }
  return make(level, `In which number does the ${dg} have a value of ${v}?`, String(r), opts.map((x) => { const j = String(x).indexOf(String(dg)); return [String(x), `In ${x} the ${dg} is in the ${nm(j)} place: it is worth ${dg * [100, 10, 1][j]}.`] as [string, string]; }),
    `${r}. The ${dg} is in the ${nm(i)} place: ${v}.`, { shuffle: true });
}
/** Expanded form: "500 + 60 + 2" (no part for a 0 digit). */
const expd16 = (n: number) => [100 * hd16(n), 10 * td(n % 100), od(n)].filter((x) => x).join(" + ");
/** "500 + 60 + 2 = ___" (`order`: the parts in another order). */
function toStd16(rnd: Rnd, level: Level, n: number, order = false): Question {
  const parts = [100 * hd16(n), 10 * td(n % 100), od(n)].filter((x) => x), e = order ? (parts.length === 3 ? [parts[2], parts[0], parts[1]] : [parts[1], parts[0]]).join(" + ") : parts.join(" + ");
  return numQ(level, `${e} = ___`, n, [[hd16(n) + td(n % 100) + od(n), `${e} is not ${hd16(n)} + ${td(n % 100)} + ${od(n)}: each part has its own place.`] as [number, string], ...shuffled(rnd, threeWrongs16(n))], `${n}. ${expd16(n)} is ${hto16(hd16(n), td(n % 100), od(n))}: ${n}.`, {}, 9999);
}
/** "Which is 562 in expanded form?" */
function toExp16(rnd: Rnd, level: Level, n: number): Question {
  const h = hd16(n), t = td(n % 100), o = od(n), e = (x: number, y: number, z: number) => [x, y, z].filter((v) => v).join(" + "), cands: string[][] = [];
  cands.push([[h, t, o].join(" + "), `Those are the digits. Each digit is worth its place: ${expd16(n)}.`]);
  if (t && o) cands.push([e(100 * h, t, o), `The ${t} is in the tens place: it is worth ${10 * t}.`]);
  if (o !== t) cands.push([e(100 * h, 10 * o, t), `That swaps the tens and the ones: ${expd16(n)}.`]);
  if (t && o) cands.push([e(100 * h, 10 * t, 10 * o), `The ${o} is in the ones place: it is worth ${o}.`]);
  cands.push([e(10 * h, 10 * t, o), `The ${h} is in the hundreds place: it is worth ${100 * h}.`], [e(100 * h, 100 * t, o), `The ${t} is in the tens place: it is worth ${10 * t}.`]);
  return textQ(level, `Which is ${n} in expanded form?`, expd16(n), shuffled(rnd, cands), `${expd16(n)}. ${cap(hto16(h, t, o))}.`);
}
/** "562 = 500 + ___ + 2" */
function missExp16(rnd: Rnd, level: Level, n: number): Question {
  const h = hd16(n), t = td(n % 100), o = od(n), v = 10 * t;
  return numQ(level, `${n} = ${100 * h} + ___ + ${o}`, v, [[t, `The ${t} is in the tens place: it is worth ${v}.`], [100 * t, `The ${t} is in the tens place, not the hundreds: ${v}.`], ...shuffled(rnd, [[v + 10, `That makes ${n + 10}, not ${n}.`], [v - 10, `That makes ${n - 10}, not ${n}.`]] as [number, string][]), [n - 100 * h, `${n - 100 * h} is the tens and the ones together; the ${o} is already there.`]],
    `${v}. ${100 * h} + ${v} + ${o} = ${n}.`, {}, 999);
}
/** Number words to 1,000: "four hundred six". */
const words16 = (n: number) => (n === 1000 ? "one thousand" : `${WORD[hd16(n)]} hundred${n % 100 ? ` ${W(n % 100)}` : ""}`);
/** "How do you write four hundred six with digits?" */
function writeDig16(_rnd: Rnd, level: Level, n: number): Question {
  if (n === 1000) return numQ(level, "How do you write one thousand with digits?", 1000, [[100, "100 is one hundred. Ten hundreds make one thousand: 1000."], [10000, "That has too many zeros: one thousand is 1000, ten hundreds."], [1001, "1001 is one thousand one."], [900, "900 is nine hundred. One more hundred makes 1000."]], "1000. Ten hundreds make one thousand: 1000.", {}, 99999);
  const w = (x: number): [number, string] => [x, x >= 1000 ? `${cap(words16(n))} is not ${100 * hd16(n)} and ${n % 100} written side by side: ${n}.` : x < 100 ? `That is ${W(x)}: ${words16(n)} has ${hs16(hd16(n))}, so it has 3 digits.` : `That is ${words16(x)}, not ${words16(n)}.`];
  const r = n % 100, side = Number(`${100 * hd16(n)}${r}`), ws = [...(r && r < 10 ? [side, 10 * hd16(n) + r, 100 * hd16(n) + 10 * r] : r % 10 === 0 ? [side, 10 * hd16(n) + td(r), 100 * hd16(n) + td(r)] : [side, 100 * hd16(n) + 10 * od(r) + td(r)]), n + 10 < 1000 ? n + 10 : n - 10, n - 100, n + 1];
  return numQ(level, `How do you write ${words16(n)} with digits?`, n, ws.filter((x) => x !== n && x > 0).map(w), `${n}. ${cap(hto16(hd16(n), td(r), od(r)))}.`, {}, 99999);
}
/** "Which words name 572?" */
function writeWords16(_rnd: Rnd, level: Level, n: number): Question {
  const h = hd16(n), r = n % 100, t = td(r), o = od(r), cands: number[] = [];
  if (r >= 13 && r <= 19) cands.push(100 * h + 10 * o);
  if (t >= 2 && o === 0 && t <= 9) cands.push(100 * h + 10 + t);
  if (o && t && o !== t) cands.push(100 * h + 10 * o + t);
  if (r && r < 10) cands.push(100 * h + 10 * r);
  cands.push(100 * (h % 9 + 1) + r, n + 10 > 999 ? n - 20 : n + 10, n + 1, n - 1, n - 100);
  return textQ(level, `Which words name ${n}?`, words16(n), cands.filter((x) => x !== n && x < 1000 && x >= 100).map((x) => [words16(x), `${cap(words16(x))} is ${x}, not ${n}.`]), `${words16(n)}. ${cap(hto16(h, t, o))}.`);
}

const T16 = {
  evenShapes: (rnd: Rnd): Question[] => [pairsQ16(rnd, "easy", int(rnd, 4, 11), false), pairsCount16(rnd, "easy", int(rnd, 6, 12), false), pairsQ16(rnd, "medium", int(rnd, 9, 16), true), oneMore16(rnd, "medium", int(rnd, 8, 15)),
    pairsQ16(rnd, "hard", int(rnd, 13, 20), true), pairsCount16(rnd, "hard", int(rnd, 13, 20), true)],
  even20: (rnd: Rnd): Question[] => [dblQ16(rnd, "easy", int(rnd, 4, 12)), whichNum16(rnd, "easy", 2, 12, pk16(rnd, "even", "odd")), dblQ16(rnd, "medium", int(rnd, 13, 20)), whichNum16(rnd, "medium", 11, 20, pk16(rnd, "even", "odd")),
    onlyList16(rnd, "hard", pk16(rnd, "even", "odd"), 1, 20), countPar16(rnd, "hard", pk16(rnd, "even", "odd"), ...((a) => [a, a + int(rnd, 5, 8)] as [number, number])(int(rnd, 3, 11)))],
  even100: (rnd: Rnd): Question[] => [ends16(rnd, "easy", int(rnd, 21, 59)), whichNum16(rnd, "easy", 21, 59, pk16(rnd, "even", "odd")), ends16(rnd, "medium", int(rnd, 60, 99)), greatest16(rnd, "medium", int(rnd, 31, 99), pk16(rnd, "even", "odd")),
    sumPar16(rnd, "hard", pk16(rnd, "even", "odd")), countPar16(rnd, "hard", pk16(rnd, "even", "odd"), ...((a) => [a, a + int(rnd, 6, 10)] as [number, number])(int(rnd, 41, 85)))],
  evenLine: (rnd: Rnd): Question[] => [lineBox16(rnd, "easy", int(rnd, 0, 10), "all"), lineBox16(rnd, "easy", int(rnd, 10, 20), "all"), lineCount16(rnd, "medium", int(rnd, 20, 50), pk16(rnd, "even", "odd")), lineJump16(rnd, "medium", int(rnd, 20, 50)),
    lineBox16(rnd, "hard", int(rnd, 50, 89), pk16(rnd, "some", "ends")), lineCount16(rnd, "hard", int(rnd, 50, 88), pk16(rnd, "even", "odd"))],
  evenNext: (rnd: Rnd): Question[] => [nextPar16(rnd, "easy", int(rnd, 3, 18), pk16(rnd, "even", "odd"), "after"), nextPar16(rnd, "easy", int(rnd, 4, 19), pk16(rnd, "even", "odd"), "before"), between16(rnd, "medium", int(rnd, 20, 60), pk16(rnd, "even", "odd")),
    nextPar16(rnd, "medium", int(rnd, 21, 97), pk16(rnd, "even", "odd"), pk16(rnd, "after", "before")), nextTwo16(rnd, "hard", int(rnd, 30, 94), pk16(rnd, "even", "odd")), backSeq16(rnd, "hard", int(rnd, 40, 99))],
  arrays: (rnd: Rnd): Question[] => [arrSent16(rnd, "easy", int(rnd, 2, 3), int(rnd, 3, 5), "rows"), arrTotal16(rnd, "easy", int(rnd, 2, 3), int(rnd, 2, 4)), arrSent16(rnd, "medium", int(rnd, 3, 4), int(rnd, 3, 5), "columns"), arrMake16(rnd, "medium", int(rnd, 3, 5), int(rnd, 2, 5)),
    arrTotal16(rnd, "hard", int(rnd, 4, 5), int(rnd, 4, 5)), arrStory16(rnd, "hard", int(rnd, 2, 5), int(rnd, 3, 5))],
  chartAdd: (rnd: Rnd): Question[] => [chartMid16(rnd, "easy", ...twoDigit10(rnd, 40, 70, true)), chartNine16(rnd, "easy", notTen(rnd, 12, 80), 9), chartSum16(rnd, "medium", ...twoDigit10(rnd, 50, 80, true)),
    chartNine16(rnd, "medium", notTen(rnd, 12, 60), pick(rnd, [19, 29])), whichNew16(rnd, "hard"), story16Add(rnd, "hard", ...twoDigit10(rnd, 70, 100, true))],
  breakAdd: (rnd: Rnd): Question[] => [brkTens16(rnd, "easy", ...twoDigit10(rnd, 40, 70, false)), brkWhich16(rnd, "easy", ...twoDigit10(rnd, 40, 70, false)), brkMid16(rnd, "medium", ...twoDigit10(rnd, 50, 90, true)), brkBoth16(rnd, "medium", ...twoDigit10(rnd, 50, 90, true)),
    brkSum16(rnd, "hard", ...twoDigit10(rnd, 60, 100, true)), brkTen16(rnd, "hard", ...twoDigit10(rnd, 60, 100, true))],
  chartSub: (rnd: Rnd): Question[] => [chartUp16(rnd, "easy", ...subPair16(rnd, 40, 79, false, true)), chartSubNine16(rnd, "easy", notTen(rnd, 21, 79), 9), subQ16(rnd, "medium", ...((p) => [`Use the hundred chart: ${p[0]} − ${p[1]} = ___`, p[0], p[1], { pic: hund9([p[0]]) }] as const)(subPair16(rnd, 50, 99, false, true))),
    chartSubNine16(rnd, "medium", notTen(rnd, 41, 99), pick(rnd, [19, 29])), whichBreak16(rnd, "hard", false), storySub16(rnd, "hard", ...subPair16(rnd, 60, 99, false, true))],
  subOne: (rnd: Rnd): Question[] => [subQ16(rnd, "easy", ...((p) => [`${p[0]} − ${p[1]} = ___`, p[0], p[1]] as const)(subPair16(rnd, 21, 59, true, false))), missSub16(rnd, "easy", ...subPair16(rnd, 21, 59, true, false)), whichDiff16(rnd, "medium", ...subPair16(rnd, 40, 89, true, false)),
    subQ16(rnd, "medium", ...((p) => [`${p[0]} − ${p[1]} = ___`, p[0], p[1]] as const)(subPair16(rnd, 60, 99, true, false))), missStart16(rnd, "hard", ...subPair16(rnd, 60, 99, true, false)), storySub16(rnd, "hard", ...subPair16(rnd, 60, 99, true, false))],
  subTwo: (rnd: Rnd): Question[] => [subQ16(rnd, "easy", ...((p) => [`${p[0]} − ${p[1]} = ___`, p[0], p[1]] as const)(subPair16(rnd, 30, 69, false, false))), tensFirst16(rnd, "easy", ...subPair16(rnd, 30, 69, false, false)), missSub16(rnd, "medium", ...subPair16(rnd, 40, 89, false, false)),
    whichDiff16(rnd, "medium", ...subPair16(rnd, 40, 89, false, false)), compare16(rnd, "hard", ...subPair16(rnd, 60, 99, false, false)), missStart16(rnd, "hard", ...subPair16(rnd, 60, 99, false, false))],
  breakSub: (rnd: Rnd): Question[] => [brkS1_16(rnd, "easy", ...subPair16(rnd, 21, 49, true, true)), brkSFirst16(rnd, "easy", ...subPair16(rnd, 21, 49, true, true)), brkSWhich16(rnd, "medium", ...subPair16(rnd, 30, 79, true, true, 5)), brkSBoth16(rnd, "medium", ...subPair16(rnd, 30, 79, true, true)),
    brkSDiff16(rnd, "hard", ...subPair16(rnd, 50, 99, true, true)), brkS1_16(rnd, "hard", ...subPair16(rnd, 50, 99, true, true))],
  completeSub: (rnd: Rnd): Question[] => [missSub16(rnd, "easy", ...subPair16(rnd, 21, 59, true, rnd() < 0.5)), missStart16(rnd, "easy", ...subPair16(rnd, 21, 59, true, false)), subQ16(rnd, "medium", ...((p) => [`${p[0]} − ${p[1]} = ___`, p[0], p[1]] as const)(subPair16(rnd, 40, 89, true, true))),
    whichTrue16(rnd, "medium", ...subPair16(rnd, 40, 89, true, rnd() < 0.5)), balance16(rnd, "hard", ...subPair16(rnd, 50, 99, true, true)), missStart16(rnd, "hard", ...subPair16(rnd, 60, 99, true, true))],
  subOneReg: (rnd: Rnd): Question[] => [subQ16(rnd, "easy", ...((p) => [`${p[0]} − ${p[1]} = ___`, p[0], p[1]] as const)(subPair16(rnd, 21, 49, true, true))), breakTen16(rnd, "easy", ...subPair16(rnd, 21, 59, true, true)), lineBack16(rnd, "medium", ...subPair16(rnd, 30, 79, true, true)),
    whichBreak16(rnd, "medium", true), storySub16(rnd, "hard", ...subPair16(rnd, 50, 99, true, true)), subQ16(rnd, "hard", ...((p) => [`${p[0]} − ${p[1]} = ___`, p[0], p[1]] as const)(subPair16(rnd, 60, 99, true, true)))],
  coinsAll: (rnd: Rnd): Question[] => [coinIs16(rnd, "easy"), coinWorth16(rnd, "easy"), coinsMake16(rnd, "medium"), orderCoins16(rnd, "medium"), twoCoins16(rnd, "hard"), sameAs16(rnd, "hard")],
  countCoins: (rnd: Rnd): Question[] => [countQ16(rnd, "easy", ["q", "p"], false, 26, 60), countQ16(rnd, "easy", ["q", "n"], false, 30, 90), countQ16(rnd, "medium", ["q", "d", "p"], true, 40, 99), wordsQ16(rnd, "medium", ["q", "d", "n"], 40, 99),
    countQ16(rnd, "hard", ["q", "d", "n", "p"], true, 60, 99), toDollar16(rnd, "hard", ["q", "d", "n"])],
  coinsSame: (rnd: Rnd): Question[] => [nickelsFor16(rnd, "easy", "d"), eqGroup16(rnd, "easy", 30, 50), nickelsFor16(rnd, "medium", "q"), whoMore16(rnd, "medium"), eqGroup16(rnd, "hard", 55, 90), notSame16(rnd, "hard")],
  moneyStories: (rnd: Rnd): Question[] => [money16(rnd, "easy", "both"), money16(rnd, "easy", "moreThan"), money16(rnd, "medium", "need"), money16(rnd, "medium", "left"), money16(rnd, "hard", "spend"), money16(rnd, "hard", "compare")],
  enough: (rnd: Rnd): Question[] => [enough16(rnd, "easy", true, false), enough16(rnd, "easy", true, false), enough16(rnd, "medium", false, false), enough16(rnd, "medium", false, true), twoBuy16(rnd, "hard"), thenEnough16(rnd, "hard")],
  hundreds: (rnd: Rnd): Question[] => [missH16(rnd, "easy", 100 * int(rnd, 1, 6)), flats16(rnd, "easy", int(rnd, 2, 9)), byH16(rnd, "medium", 100 * int(rnd, 4, 9), -100), hundredsIn16(rnd, "medium", int(rnd, 2, 9)),
    byH16(rnd, "hard", notTen(rnd, 11, 99) + 100 * int(rnd, 0, 3), 100), tensIn16(rnd, "hard", 100 * int(rnd, 2, 9))],
  convert: (rnd: Rnd): Question[] => [fromParts16(rnd, "easy", three16(rnd, 1, 5), false), toParts16(rnd, "easy", three16(rnd, 1, 9, false, true)), fromParts16(rnd, "medium", three16(rnd, 2, 9, true), false), fromParts16(rnd, "medium", three16(rnd, 2, 9), true),
    tensAll16(rnd, "hard", 10 * notTen(rnd, 21, 99)), fromParts16(rnd, "hard", three16(rnd, 2, 9, true), true)],
  models: (rnd: Rnd): Question[] => [modelNum16(rnd, "easy", three16(rnd, 1, 3)), modelNum16(rnd, "easy", three16(rnd, 1, 3, true)), modelPick16(rnd, "medium", three16(rnd, 1, 4, false, true)), modelAdd16(rnd, "medium", three16(rnd, 1, 5), pk16(rnd, "rod", "flat")),
    modelNum16(rnd, "hard", three16(rnd, 4, 8, rnd() < 0.5)), modelAdd16(rnd, "hard", 100 * int(rnd, 1, 6) + 90 + int(rnd, 0, 9), "rod")],
  digitValue: (rnd: Rnd): Question[] => [valueOf16(rnd, "easy", three16(rnd, 1, 9, false, true), pk16(rnd, "t", "o")), placeOf16(rnd, "easy", three16(rnd, 1, 9, false, true), pk16(rnd, "t", "o")), valueOf16(rnd, "medium", three16(rnd, 2, 9, false, true), "h"),
    whichHas16(rnd, "medium", int(rnd, 1, 9), pk16(rnd, "h", "t")), ((x, y) => valueOf16(rnd, "hard", 100 * x + 10 * y + x, "h", true))(int(rnd, 2, 9), int(rnd, 0, 9)), whichHas16(rnd, "hard", int(rnd, 1, 9), pk16(rnd, "t", "o"))],
  expanded: (rnd: Rnd): Question[] => [toStd16(rnd, "easy", three16(rnd, 2, 9)), toExp16(rnd, "easy", three16(rnd, 2, 9, false, true)), missExp16(rnd, "medium", three16(rnd, 2, 9)), toExp16(rnd, "medium", three16(rnd, 2, 9, true)),
    toStd16(rnd, "hard", three16(rnd, 2, 9, rnd() < 0.5), true), toStd16(rnd, "hard", three16(rnd, 2, 9, true))],
  words: (rnd: Rnd): Question[] => [writeDig16(rnd, "easy", three16(rnd, 1, 9)), writeWords16(rnd, "easy", three16(rnd, 1, 9)), writeDig16(rnd, "medium", 100 * int(rnd, 1, 9) + int(rnd, 1, 9)), writeWords16(rnd, "medium", 100 * int(rnd, 1, 9) + int(rnd, 13, 19)),
    writeDig16(rnd, "hard", rnd() < 0.25 ? 1000 : 100 * int(rnd, 1, 9) + 10 * int(rnd, 2, 9)), writeWords16(rnd, "hard", 100 * int(rnd, 1, 9) + pick(rnd, [int(rnd, 1, 9), 10 * int(rnd, 2, 9)]))],
};

const EO16: IntroPart = { heading: "Even and odd", text: "Pair things up. If every thing has a partner, the number is even; if one is left over, it is odd. Even numbers are doubles, like 9 + 9 = 18; odd numbers are a double and 1 more, like 9 + 9 + 1 = 19." };
const ONES16: IntroPart = { heading: "Look at the ones digit", text: "A number is even when its ones digit is 0, 2, 4, 6 or 8, and odd when it is 1, 3, 5, 7 or 9. The tens digit does not matter. Even and odd numbers take turns: after an even number comes an odd one." };
const ARR16I: IntroPart = { heading: "Arrays", text: "An array has equal rows and equal columns. Add the number in a row once for each row, or the number in a column once for each column. Both ways give the same total: 2 rows of 6 make 6 + 6 = 12, and the 6 columns of 2 make 12 too." };
const CH16: IntroPart = { heading: "Adding on the hundred chart", text: "Each row down is 10 more and each box to the right is 1 more. At the end of a row, go on at the start of the next row: that is a new ten. To add 9, go down 1 row and back 1 box; to add 19, down 2 rows and back 1." };
const BRK16: IntroPart = { heading: "Break apart to add", text: "Break the second number into tens and ones. Add the tens first, then the ones. Or break it to make the next ten: take from it what the first number needs to reach the ten, then add the rest." };
const CHS16: IntroPart = { heading: "Subtracting on the hundred chart", text: "Each row up is 10 less and each box to the left is 1 less. Past the start of a row, go on at the end of the row above. To take away 9, go up 1 row and 1 box to the right; to take away 19, up 2 rows and 1 to the right." };
const SUB16: IntroPart = { heading: "Tens and ones", text: "Take away the tens from the tens and the ones from the ones. If there are too few ones, break a ten into 10 ones first. To check, add back what you took away: you get the number you started with." };
const BRKS16: IntroPart = { heading: "Break apart to subtract", text: "Take away the ones of the first number to reach a ten, then take away the rest. Both sides of = must be the same amount: 111 − 6 = 105 and 110 − 5 = 105." };
const COIN16: IntroPart = { heading: "All the coins", text: "Penny 1¢, nickel 5¢, dime 10¢, quarter 25¢, half dollar 50¢, dollar coin 100¢ ($1). 2 quarters make a half dollar and 4 quarters make a dollar. Count the biggest coins first, then count on." };
const MON16: IntroPart = { heading: "Money problems", text: "Both together, or more than: add. What is left, how much more you need, or how much more one has: subtract. To buy, your money must be the price or more; what is over is left." };
const HUND16: IntroPart = { heading: "Hundreds", text: "10 ones make a ten and 10 tens make a hundred. A flat of blocks is 100, a rod is 10 and a cube is 1. Counting by hundreds changes only the hundreds digit. 10 hundreds make one thousand, 1000." };
const PV16: IntroPart = { heading: "Three digits", text: "In a three-digit number, the first digit tells the hundreds, the next the tens and the last the ones. A 0 holds a place: 4 hundreds and 6 ones is written with a 0 tens. A digit is worth more the further left it is." };
const I16 = {
  evenShapes: [EO16, { heading: "Pairs", text: "Things already in pairs show it at once: is one left without a partner? Spread out, circle two at a time, or count them and look at the number. One more changes even to odd and odd to even." }, ex("11 buttons make 5 pairs and 1 left over: **odd**.")],
  even20: [EO16, { heading: "Lists and counts", text: "To find the even or odd numbers in a list, check each number. To count the even numbers from one number to another, say them all, then count only the even ones." }, ex("From 21 to 25: 22 and 24 are even, so **2** even numbers.")],
  even100: [ONES16, { heading: "Greatest and sums", text: "The greatest even number less than a number is the first even one counting back. Odd + odd and even + even make an even sum; odd + even makes an odd sum." }, ex("135 ends in 5: it is **odd**.")],
  evenLine: [ONES16, { heading: "On a number line", text: "Read the numbers on each side of a box to find its number. Count the ticks from a number you know. Jumps of 2 keep a number even or odd: they land on every other number." }, ex("From 101 to 105 the odd numbers are 101, 103 and 105: **3**.")],
  evenNext: [ONES16, { heading: "Before and after", text: "The next even number after an odd one is 1 more; after an even one, 2 more. Even numbers count by twos: 2, 4, 6. Odd numbers count by twos too: 1, 3, 5. Counting back by twos keeps them even or odd." }, ex("The odd number just before 120 is **119**.")],
  arrays: [ARR16I, { heading: "How many in each row", text: "When a number of things is put in equal rows, find the number for each row that adds up to the total, once for every row." }, ex("6 rows of 2 shells: **12** shells.")],
  chartAdd: [CH16, { heading: "A new ten", text: "When the ones make 10 or more, the boxes go past the end of a row. Look at the ones to know: 10 or more means a new ten. Go down the rows for the tens first, then across for the ones." }, ex("From 108, 2 boxes on reach **110**.")],
  breakAdd: [BRK16, { heading: "Both ways", text: "Adding the tens first: add the tens of the second number, then its ones. Making a ten: if the first number has 8 ones, take 2 from the second number to reach the next ten." }, ex("Make a ten with 118: take **2** from the second number.")],
  chartSub: [CHS16, SUB16, ex("From 110, 1 box back reaches **109**.")],
  subOne: [{ heading: "Taking away ones", text: "When you take away a one-digit number and the ones are enough, only the ones digit changes: the tens stay. A missing number can be found by adding back or by taking away." }, SUB16, ex("115 take away 3 ones is **112**: the tens stay.")],
  subTwo: [SUB16, { heading: "More than", text: "How many more one has than another is the difference: take the smaller number from the bigger one. A blank at the start is found by adding back what was taken away." }, ex("119 take away 7 tens and 6 ones is **43**.")],
  breakSub: [BRKS16, { heading: "Getting to a ten", text: "Break the number you take away into two parts: the ones of the first number, then the rest. Taking away the ones of the first number lands on a ten." }, ex("From 112, take away 2 first to reach **110**.")],
  completeSub: [SUB16, BRKS16, ex("A blank before − 7 that leaves 110: add back 7 to find **117**.")],
  subOneReg: [SUB16, { heading: "Breaking a ten", text: "When the ones are too few, one ten becomes 10 ones: 4 tens and 2 ones is also 3 tens and 12 ones. On a number line, count back one jump at a time." }, ex("114 is also 10 tens and **14** ones.")],
  coinsAll: [COIN16, { heading: "Order and pairs", text: "A bigger coin is not always worth more: the dime is small but worth 10¢. Put coins in order by their values. Two coins together are worth their values added." }, ex("A dollar coin and a dime are worth **110¢**.")],
  countCoins: [COIN16, { heading: "Counting on", text: "Count quarters by 25s: 25, 50, 75. Then count on the dimes by tens, the nickels by fives and the pennies by ones. To find how much more makes 100¢, count on from what you have to 100." }, ex("4 quarters and 1 dime: 25, 50, 75, 100, **110¢**.")],
  coinsSame: [COIN16, { heading: "Equal amounts", text: "Different coins can be worth the same: 1 quarter is 5 nickels, 1 dime is 2 nickels. Count each group's value, then compare. More coins is not always more money." }, ex("A dollar coin and 10 dimes are both **100¢**: the same.")],
  moneyStories: [MON16, { heading: "Cents", text: "Write ¢ after an amount of cents. Add or subtract the cents like other numbers, tens and ones, breaking a ten or making a new ten when you need to." }, ex("Pay 105¢ from 110¢: **5¢** is left.")],
  enough: [MON16, { heading: "Enough or not", text: "Count your coins first. If you have more than the price, you can buy it and some is left. If you have less, you need more. To buy two things, add their prices first." }, ex("You have 110¢ and a toy costs 108¢: yes, **2¢** left.")],
  hundreds: [HUND16, { heading: "Counting by hundreds", text: "Count by hundreds: 100, 200, 300. Back by hundreds: 300, 200, 100. From any number, add 100 each time: only the hundreds digit goes up." }, ex("Count by hundreds from 101: 101, 201, **301**.")],
  convert: [HUND16, PV16, ex("1 hundred, 3 tens and 5 ones make **135**.")],
  models: [HUND16, { heading: "Reading blocks", text: "Count the flats by hundreds, the rods by tens and the cubes by ones. 1 more rod is 10 more; 1 more flat is 100 more. 10 rods make a new flat." }, ex("1 flat, 3 rods and 5 cubes show **135**.")],
  digitValue: [PV16, { heading: "The value of a digit", text: "A digit's value is the digit times its place: in the hundreds place a 4 is worth 400, in the tens place 40, in the ones place 4. The same digit can be worth different amounts in one number." }, ex("In 151 the first 1 is worth **100** and the last 1 is worth 1.")],
  expanded: [PV16, { heading: "Expanded form", text: "Expanded form writes each digit with its value: 135 is 100 + 30 + 5. A 0 digit has no part. In any order the parts make the same number." }, ex("100 + 30 + 5 = **135**.")],
  words: [PV16, { heading: "Number words", text: "Say the hundreds, then the rest: one hundred thirty-five. A 0 tens is not said: one hundred five is 105. Teens end in -teen, tens end in -ty. Ten hundreds make one thousand: 1000." }, ex("One hundred fifteen is **115**.")],
};

/** Grade 1 has no voice (owner, 1 Dec 2026): `say` and `speak` are dropped from every question here, in one place. */
/** A quiz never asks the same question twice (the same words and the same answer): a quiz that would is made again. */
const silent = (quiz: GkChapter["quiz"]): GkChapter["quiz"] => (rnd) => {
  for (;;) {
    const qs = quiz(rnd).map((q) => { const c = { ...q }; delete c.say; delete c.speak; return c; });
    if (new Set(qs.map((q) => JSON.stringify([q.question, q.answer]))).size === qs.length) return qs;
  }
};
const C = (id: string, intro: IntroPart[], quiz: GkChapter["quiz"]): GkChapter => ({ id: `g1-${id}`, intro, quiz: silent(quiz) });

/** Every Grade 1 chapter. */
export const G1: GkChapter[] = [
  C("1.1.1", I1.pictureStories, T1.pictureStories), C("1.1.2", I1.addTo, T1.addTo), C("1.1.3", I1.addCubes, T1.addCubes), C("1.1.4", I1.addTrains, T1.addTrains),
  C("1.1.5", I1.addToWrite, T1.addToWrite), C("1.1.6", I1.words, T1.words),
  C("1.2.1", I1.sentencePictures, T1.sentencePictures), C("1.2.2", I1.together, T1.together), C("1.2.3", I1.togetherCubes, T1.togetherCubes), C("1.2.4", I1.togetherTrains, T1.togetherTrains),
  C("1.2.5", I1.togetherWrite, T1.togetherWrite), C("1.2.6", I1.modelShows, T1.modelShows),
  C("1.3.1", I1.decompose, T1.decompose), C("1.3.2", I1.both, T1.both), C("1.3.3", I1.makeNumber, T1.makeNumber),
  C("1.4.1", I1.subPictures, T1.subPictures), C("1.4.2", I1.subPictureStories, T1.subPictureStories), C("1.4.3", I1.subTrains, T1.subTrains), C("1.4.4", I1.takeFrom, T1.takeFrom),
  C("1.4.5", I1.subCubes, T1.subCubes), C("1.4.6", I1.subModel, T1.subModel),
  C("1.5.1", I1.moreStories, T1.moreStories), C("1.5.2", I1.morePictures, T1.morePictures), C("1.5.3", I1.compare100, T1.compare100),
  C("1.6.1", I1.fewerStories, T1.fewerStories), C("1.6.2", I1.moreFewerStories, T1.moreFewerStories), C("1.6.3", I1.moreFewerPictures, T1.moreFewerPictures),
  C("1.7.1", I1.change, T1.change), C("1.7.2", I1.changeSentence, T1.changeSentence),
  C("1.8.1", I1.oneUnknown, T1.oneUnknown), C("1.8.2", I1.addSentences, T1.addSentences), C("1.8.3", I1.subSentences, T1.subSentences), C("1.8.4", I1.trainShows, T1.trainShows),
  C("1.8.5", I1.facts, T1.facts),
  C("1.9.1", I1.addSubStories, T1.addSubStories), C("1.9.2", I1.addModel, T1.addModel), C("1.9.3", I1.subModelPick, T1.subModelPick),
  C("2.1.1", I2.lineAdd, T2.lineAdd), C("2.1.2", I2.countOn, T2.countOn), C("2.1.3", I2.facts, T2.facts),
  C("2.2.1", I2.doublesModels, T2.doublesModels), C("2.2.2", I2.doubles, T2.doubles), C("2.3.1", I2.nearDoubles, T2.nearDoubles),
  C("2.4.1", I2.fillTen, T2.fillTen), C("2.4.2", I2.showTen, T2.showTen),
  C("2.5.1", I2.anyOrder, T2.anyOrder), C("2.5.2", I2.relatedAdd, T2.relatedAdd), C("2.5.3", I2.countOnBig, T2.countOnBig),
  C("2.6.1", I2.lineSub, T2.lineSub), C("2.6.2", I2.back12, T2.back12), C("2.6.3", I2.subFacts, T2.subFacts),
  C("2.7.1", I2.thinkAdd, T2.thinkAdd), C("2.7.2", I2.makeSub, T2.makeSub),
  C("2.8.1", I2.addStories, T2.addStories), C("2.8.2", I2.subStories, T2.subStories), C("2.8.3", I2.changeStories, T2.changeStories), C("2.8.4", I2.takeChange, T2.takeChange),
  C("2.9.1", I2.make10, T2.make10), C("2.9.2", I2.waysAdd, T2.waysAdd), C("2.9.3", I2.waysSub, T2.waysSub),
  C("3.1.1", I3.line20, T3.line20), C("3.1.2", I3.countOn20, T3.countOn20), C("3.1.3", I3.facts20, T3.facts20),
  C("3.2.1", I3.storySentences20, T3.storySentences20),
  C("3.3.1", I3.doublesModels20, T3.doublesModels20), C("3.3.2", I3.doubles20, T3.doubles20), C("3.3.3", I3.doublesComplete, T3.doublesComplete),
  C("3.4.1", I3.nearDoubles20, T3.nearDoubles20),
  C("3.5.1", I3.frames, T3.frames), C("3.5.2", I3.make10Models, T3.make10Models), C("3.5.3", I3.make10, T3.make10),
  C("3.6.1", I3.make10Add, T3.make10Add),
  C("3.7.1", I3.sortFacts, T3.sortFacts), C("3.7.2", I3.makeNumber20, T3.makeNumber20),
  C("3.8.1", I3.storyModels20, T3.storyModels20), C("3.8.2", I3.stories20, T3.stories20),
  C("3.9.1", I3.change20, T3.change20), C("3.9.2", I3.trueSentences, T3.trueSentences),
  C("4.1.1", I4.lineSub20, T4.lineSub20), C("4.2.1", I4.framesSub, T4.framesSub), C("4.2.2", I4.useTen, T4.useTen),
  C("4.3.1", I4.countOnTen, T4.countOnTen), C("4.3.2", I4.countOnTeen, T4.countOnTeen), C("4.3.3", I4.framesSub2, T4.framesSub2),
  C("4.4.1", I4.family, T4.family), C("4.4.2", I4.relatedAdd20, T4.relatedAdd20), C("4.4.3", I4.relatedSub20, T4.relatedSub20),
  C("4.5.1", I4.thinkAdd20, T4.thinkAdd20), C("4.6.1", I4.useAdd20, T4.useAdd20), C("4.6.2", I4.relate20, T4.relate20),
  C("4.7.1", I4.subFacts20, T4.subFacts20), C("4.7.2", I4.makeSub20, T4.makeSub20),
  C("4.8.1", I4.addSubStories20, T4.addSubStories20),
  C("4.9.1", I4.matchStories, T4.matchStories), C("4.9.2", I4.subSentences20, T4.subSentences20), C("4.9.3", I4.subModels20, T4.subModels20), C("4.9.4", I4.subStories20, T4.subStories20),
  C("5.1.1", I5.complete, T5.complete), C("5.1.2", I5.completeAdd, T5.completeAdd), C("5.1.3", I5.completeSub, T5.completeSub),
  C("5.2.1", I5.trueFalse, T5.trueFalse), C("5.2.2", I5.trueAdd, T5.trueAdd), C("5.2.3", I5.trueSub, T5.trueSub),
  C("5.3.1", I5.balance, T5.balance), C("5.3.2", I5.completeEq, T5.completeEq),
  C("5.4.1", I5.threeDoubles, T5.threeDoubles), C("5.4.2", I5.threeTen, T5.threeTen), C("5.4.3", I5.threeAdd, T5.threeAdd),
  C("5.5.1", I5.threeStories, T5.threeStories),
  C("5.6.1", I5.storyModels, T5.storyModels), C("5.6.2", I5.stories, T5.stories), C("5.6.3", I5.compare1, T5.compare1), C("5.6.4", I5.compare2, T5.compare2),
  C("5.7.1", I5.signs, T5.signs),
  C("6.1.1", I6.whichTally, T6.whichTally), C("6.1.2", I6.tallyRead, T6.tallyRead), C("6.2.1", I6.makeGraph, T6.makeGraph), C("6.2.2", I6.ways, T6.ways),
  C("6.3.1", I6.whichGraph, T6.whichGraph), C("6.3.2", I6.graphRead, T6.graphRead), C("6.4.1", I6.graphRead2, T6.graphRead2), C("6.5.1", I6.tallySolve, T6.tallySolve),
  C("7.1.1", I7.groups, T7.groups), C("7.1.2", I7.tens, T7.tens), C("7.1.3", I7.fives, T7.fives),
  C("7.2.1", I7.next, T7.next), C("7.2.2", I7.forward, T7.forward), C("7.2.3", I7.placeValue, T7.placeValue), C("7.2.4", I7.oneTen, T7.oneTen),
  C("7.3.1", I7.chartCount, T7.chartCount), C("7.4.1", I7.chartPart, T7.chartPart), C("7.4.2", I7.seq, T7.seq),
  C("7.5.1", I7.moreSeq, T7.moreSeq), C("7.5.2", I7.lines, T7.lines), C("7.6.1", I7.count100, T7.count100), C("7.6.2", I7.count120, T7.count120),
  C("7.7.1", I7.skip, T7.skip),
  C("8.1.1", I8.teens, T8.teens), C("8.1.2", I8.teenWords, T8.teenWords), C("8.1.3", I8.teenModels, T8.teenModels),
  C("8.2.1", I8.tensBuild, T8.tensBuild), C("8.2.2", I8.tensNames, T8.tensNames), C("8.3.1", I8.withModels, T8.withModels),
  C("8.4.1", I8.models, T8.models), C("8.4.2", I8.estimate, T8.estimate), C("8.5.1", I8.noModels, T8.noModels), C("8.5.2", I8.digits, T8.digits),
  C("8.6.1", I8.ways, T8.ways), C("8.6.2", I8.regroupWays, T8.regroupWays), C("8.7.1", I8.regroup, T8.regroup),
  C("9.1.1", I9.oneTen, T9.oneTen), C("9.2.1", I9.chart, T9.chart), C("9.3.1", I9.placeCmp, T9.placeCmp), C("9.3.2", I9.words, T9.words),
  C("9.4.1", I9.symbols, T9.symbols), C("9.4.2", I9.models, T9.models), C("9.5.1", I9.stories, T9.stories), C("9.5.2", I9.order, T9.order),
  C("9.6.1", I9.guess, T9.guess),
  C("10.1.1", I10.addTens, T10.addTens), C("10.2.1", I10.tenMore, T10.tenMore),
  C("10.3.1", I10.chartOnes, T10.chartOnes), C("10.3.2", I10.chart2, T10.chart2), C("10.3.3", I10.addOne, T10.addOne), C("10.3.4", I10.addTen, T10.addTen),
  C("10.4.1", I10.line20, T10.line20), C("10.4.2", I10.line10, T10.line10), C("10.5.1", I10.modelOne, T10.modelOne), C("10.5.2", I10.modelTen, T10.modelTen),
  C("10.6.1", I10.modelRegroup, T10.modelRegroup), C("10.6.2", I10.breakApart, T10.breakApart), C("10.6.3", I10.addOneNew, T10.addOneNew),
  C("10.6.4", I10.oneStories, T10.oneStories), C("10.6.5", I10.oneSentences, T10.oneSentences),
  C("10.7.1", I10.models2, T10.models2), C("10.7.2", I10.place2, T10.place2), C("10.7.3", I10.models2New, T10.models2New), C("10.7.4", I10.place2New, T10.place2New),
  C("10.7.5", I10.sum40, T10.sum40), C("10.7.6", I10.sum40New, T10.sum40New), C("10.8.1", I10.sum100, T10.sum100), C("10.8.2", I10.sum100New, T10.sum100New),
  C("10.9.1", I10.stories2, T10.stories2),
  C("11.1.1", I11.subTens, T11.subTens),
  C("11.2.1", I11.backTen, T11.backTen),
  C("11.3.1", I11.lineBack, T11.lineBack),
  C("11.4.1", I11.lineThink, T11.lineThink), C("11.4.2", I11.addSub, T11.addSub),
  C("11.5.1", I11.tenLess, T11.tenLess),
  C("11.6.1", I11.subMixed, T11.subMixed),
  C("11.7.1", I11.stories, T11.stories),
  C("12.1.1", I12.compare, T12.compare),
  C("12.1.2", I12.order, T12.order),
  C("12.2.1", I12.indirect, T12.indirect),
  C("12.3.1", I12.objects, T12.objects),
  C("12.3.2", I12.trainsLong, T12.trainsLong),
  C("12.3.3", I12.trainsTall, T12.trainsTall),
  C("12.4.1", I12.tools, T12.tools),
  C("13.1.1", I13.coins, T13.coins),
  C("13.2.1", I13.pennyDime, T13.pennyDime),
  C("13.2.2", I13.nickels, T13.nickels),
  C("13.2.3", I13.buy, T13.buy),
  C("13.3.1", I13.hands, T13.hands),
  C("13.3.2", I13.events, T13.events),
  C("13.4.1", I13.hourWords, T13.hourWords),
  C("13.4.2", I13.hourWrite, T13.hourWrite),
  C("13.4.3", I13.hourMatch, T13.hourMatch),
  C("13.4.4", I13.hourDigital, T13.hourDigital),
  C("13.5.1", I13.halfWrite, T13.halfWrite),
  C("13.5.2", I13.halfDigital, T13.halfDigital),
  C("13.5.3", I13.timeStories, T13.timeStories),
  C("13.5.4", I13.halfWords, T13.halfWords),
  C("13.5.5", I13.digitalWords, T13.digitalWords),
  C("13.5.6", I13.halfMatch, T13.halfMatch),
  C("13.6.1", I13.compare, T13.compare),
  C("13.6.2", I13.patterns, T13.patterns),
  C("14.1.1", I14.attributes, T14.attributes),
  C("14.1.2", I14.compare, T14.compare),
  C("14.1.3", I14.count, T14.count),
  C("14.1.4", I14.open, T14.open),
  C("14.1.5", I14.sort, T14.sort),
  C("14.2.1", I14.sqCorners, T14.sqCorners),
  C("14.2.2", I14.equal, T14.equal),
  C("14.2.3", I14.explain, T14.explain),
  C("14.2.4", I14.select, T14.select),
  C("14.2.5", I14.squares, T14.squares),
  C("14.3.1", I14.name, T14.name),
  C("14.4.1", I14.compose, T14.compose),
  C("14.4.2", I14.composeWhich, T14.composeWhich),
  C("14.5.1", I14.composeNew, T14.composeNew),
  C("14.6.1", I14.vef, T14.vef),
  C("14.6.2", I14.vefCompare, T14.vefCompare),
  C("14.7.1", I14.name3, T14.name3),
  C("14.7.2", I14.select3, T14.select3),
  C("14.7.3", I14.faces3, T14.faces3),
  C("14.7.4", I14.attr3, T14.attr3),
  C("14.7.5", I14.world3, T14.world3),
  C("14.8.1", I14.compose3, T14.compose3),
  C("14.8.2", I14.bigger3, T14.bigger3),
  C("14.9.1", I14.venn, T14.venn),
  C("14.9.2", I14.world3b, T14.world3b),
  C("15.1.1", I15.equalParts, T15.equalParts),
  C("15.2.1", I15.identify, T15.identify), C("15.2.2", I15.halves, T15.halves), C("15.2.3", I15.fourths, T15.fourths), C("15.2.4", I15.makeHalves, T15.makeHalves), C("15.2.5", I15.makeFourths, T15.makeFourths),
  C("15.3.1", I15.makeHF, T15.makeHF), C("15.3.2", I15.differentWays, T15.differentWays),
  C("15.4.1", I15.stories, T15.stories),
  C("16.1.1", I16.evenShapes, T16.evenShapes), C("16.1.2", I16.even20, T16.even20), C("16.1.3", I16.even100, T16.even100), C("16.1.4", I16.evenLine, T16.evenLine), C("16.1.5", I16.evenNext, T16.evenNext),
  C("16.2.1", I16.arrays, T16.arrays), C("16.3.1", I16.chartAdd, T16.chartAdd), C("16.4.1", I16.breakAdd, T16.breakAdd),
  C("16.5.1", I16.chartSub, T16.chartSub), C("16.5.2", I16.subOne, T16.subOne), C("16.5.3", I16.subTwo, T16.subTwo),
  C("16.6.1", I16.breakSub, T16.breakSub), C("16.6.2", I16.completeSub, T16.completeSub), C("16.6.3", I16.subOneReg, T16.subOneReg),
  C("16.7.1", I16.coinsAll, T16.coinsAll), C("16.7.2", I16.countCoins, T16.countCoins), C("16.7.3", I16.coinsSame, T16.coinsSame), C("16.7.4", I16.moneyStories, T16.moneyStories), C("16.7.5", I16.enough, T16.enough),
  C("16.8.1", I16.hundreds, T16.hundreds), C("16.9.1", I16.convert, T16.convert), C("16.9.2", I16.models, T16.models), C("16.9.3", I16.digitValue, T16.digitValue),
  C("16.10.1", I16.expanded, T16.expanded), C("16.10.2", I16.words, T16.words),
];
