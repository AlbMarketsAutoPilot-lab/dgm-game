// Math mode M9, Grade 1 Topic 1 (split from src/math/g1.ts, audit T2: one file per Topic).
// ==== Topic 1: Understand Addition and Subtraction (owner, 1 Dec 2026: word problems with generators, like Kindergarten) ====
import { ADD, addQ, awayPic, cap, CROSS, ex, exAdd, exSub, FACTS, four, type GkChapter, int, make, many, MATCH, MINUS, NAMES, NOUN, of, oneTrue, onFrom, type Opt, PARTS, pick, pickOne, type Rnd, sentencePickSub, shuffled, six, STORY, STORY_PICS, STORY7, storyQ, storySentence, storySentenceSub, storySub, SUB, subQ, SUBSENT, sumPic, THINGS4, train2, trainOff, W } from "../gk";
import type { IntroPart, Level, Question } from "../course";
import type { CountPic, CubeColor, Thing } from "../../render/art-count";
import { addendStory, addStory, apartStory, C, CHANGE, changeQ, cmpStory, cmpUnknown, COMPARE, EQ1, eqPick, exChange, falseOne, firstBlank, fromStory, hopsPic, JUMPS1, leftDiff, leftSum, leftWhole, lineJumps, lp1, MODEL_SENT, MOREFEWER, NOTWAY1, noun, SENT1, sk1, START1, startAdd, startSub, STORIES1, TF1, togetherStory, trueOne, trueSides, wayNot, whyGreater, minusWhy } from "./shared";

/** A cube-train story of two children's cubes put together (red and blue, as the picture shows them). */
function joinTrains(rnd: Rnd, level: Level, a: number, b: number, withPic: boolean): Question {
  const [N, M] = shuffled(rnd, NAMES);
  const pic: CountPic = { kind: "cubes", towers: [[...many(a, "red"), ...many(b, "blue")] as CubeColor[]], across: true, slots: 10 };
  return addQ(rnd, level, `${N} has ${of(a, ["red cube", "red cubes"])}. ${M} has ${of(b, ["blue cube", "blue cubes"])}. They join them into one train. How many cubes are in the train?`, a, b,
    `${N}'s red cubes`, `${M}'s blue cubes`, withPic ? { pic } : {});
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
    o === r ? `${r} is how many cubes are left. Find how many came off: ${n} ${MINUS} ${r} = ${k}.` : o === n ? `${n} is the whole train before. Find how many came off: ${n} ${MINUS} ${r} = ${k}.` : minusWhy(n, o, r)]),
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
/** Two groups in a picture, one row under the other, the smaller one first. */
const twoRows = (tA: Thing, tB: Thing, a: number, b: number): Partial<Question> => ({ pic: { kind: "pair", top: many(b, tB), bottom: many(a, tA), match: false } });
/** "How many fewer hearts are there than stars?" (a stars, b hearts, a > b) */
function fewerQ(rnd: Rnd, level: Level, tA: Thing, tB: Thing, a: number, b: number): Question {
  const d = a - b, A = NOUN[tA], B = NOUN[tB], opts = four(rnd, d, 0, 10), why = `${of(a, A)} and ${of(b, B)}: ${a} ${MINUS} ${b} = ${d}.`;
  return make(level, `How many fewer ${B[1]} are there than ${A[1]}?`, String(d), opts.filter((o) => o !== d).map((o) => [String(o), o === b ? `${b} is how many ${B[1]} there are. ${why}` : o === a ? `${a} is how many ${A[1]} there are. ${why}` : `Count both rows again. ${why}`]), `${d}. ${why}`, { shuffle: true, ...twoRows(tA, tB, a, b) });
}
/** "How many stars must go away to leave as many stars as hearts?" */
function takeToMatch(rnd: Rnd, level: Level, tA: Thing, tB: Thing, a: number, b: number): Question {
  const d = a - b, A = NOUN[tA], B = NOUN[tB], opts = four(rnd, d, 0, 10), why = `There are ${a} ${A[1]}. To leave ${b}, take away ${d}: ${a} ${MINUS} ${d} = ${b}.`;
  return make(level, `How many ${A[1]} must go away to leave as many ${A[1]} as ${B[1]}?`, String(d), opts.filter((o) => o !== d).map((o) => [String(o), o === a ? `Then no ${A[1]} are left. ${why}` : o > a ? `There are only ${a} ${A[1]}. ${why}` : `${a} ${MINUS} ${o} = ${a - o}, not ${b}. ${why}`]), `${d}. ${why}`, { shuffle: true, ...twoRows(tA, tB, a, b) });
}
/** "Which sentence is true?" (more or fewer, and how many) */
function trueCompare(rnd: Rnd, level: Level, tA: Thing, tB: Thing, a: number, b: number): Question {
  const d = a - b, A = NOUN[tA], B = NOUN[tB], more = rnd() < 0.5, say = (n: number, w: string, X: (typeof NOUN)[Thing], Y: (typeof NOUN)[Thing]) => `${n} ${w} ${X[n === 1 ? 0 : 1]} than ${Y[1]}`, why = `${of(a, A)} and ${of(b, B)}: ${a} ${MINUS} ${b} = ${d}.`;
  const r = more ? say(d, "more", A, B) : say(d, "fewer", B, A);
  return make(level, "Which one is true?", r, [[more ? say(d, "fewer", A, B) : say(d, "more", B, A), `There are more ${A[1]}, not fewer. ${why}`], [more ? say(d + 1, "more", A, B) : say(d + 1, "fewer", B, A), `The word is right, the number is not. ${why}`], [more ? say(b, "fewer", B, A) === say(d, "fewer", B, A) ? say(d + 2, "fewer", B, A) : say(b, "fewer", B, A) : say(b, "more", A, B) === say(d, "more", A, B) ? say(d + 2, "more", A, B) : say(b, "more", A, B), `${b} is how many ${B[1]} there are, not how many more or fewer. ${why}`]], `${r}. ${why}`, twoRows(tA, tB, a, b));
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
    [`a cube train: ${x} and ${y}`, { kind: "cubes", towers: [[...many(x, "red"), ...many(y, "blue")] as CubeColor[]], across: true, slots: 10 }],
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
  const t = pick(rnd, THINGS4), color = pick(rnd, ["red", "blue", "yellow", "green"] as CubeColor[]);
  const model = (x: number, y: number): [string, CountPic] => [
    [`a number line: from ${x}, ${y} ${y === 1 ? "jump" : "jumps"} back`, hopsPic(x, y, true)],
    [`${of(x, NOUN[t])} with ${y} crossed out`, awayPic(t, x, y)],
    [`a train of ${x} cubes with ${y} taken off`, { kind: "trainAway", n: x, k: y, color } as CountPic],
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
    // never the train stories of 1.4.3 again
    return i % 2 ? leftDiff(rnd, level, n, k, i < 5 ? trainOff(rnd, n, k) : undefined) : eqPick(rnd, level, "Which number sentence matches the cubes?", n, k, trainOff(rnd, n, k), "−"); }),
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
    return i % 3 === 0 ? fewerQ(rnd, level, tA, tB, a, b) : i % 3 === 1 ? takeToMatch(rnd, level, tA, tB, a, b) : trueCompare(rnd, level, tA, tB, a, b); }),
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
const MODELS1: IntroPart = { heading: "Models", text: "A model shows a sentence: a number line (start at the dot, one jump for each number added), a ten frame or cube train (one color for each part), or two groups. Its two parts are the sentence's numbers, in the same order." };
const MODELSSUB1: IntroPart = { heading: "Models", text: "A model of taking away: a number line (start at the dot and jump back), things crossed out, or cubes taken off a train. It starts with the first number and takes away the second." };
const CUBES1: IntroPart = { heading: "The colors of a train", text: "One color shows what there was, the other what was added. If you know the whole train, count on from the first part to the end: that is how many were added." };
const TAKEN1: IntroPart = { heading: "How many came off?", text: "If you know the whole train and how many cubes are left, count on from what is left to the whole: that is how many came off." };
const ONEPART: IntroPart = { heading: "One part unknown", text: "If a story tells the whole and one part, find the other part: count on from the part to the whole." };
const SOMEMORE: IntroPart = { heading: "Some more", text: "If a story says \"some more\", that number is missing: write ___ for it, as in 20 + ___ = 23." };
const COMPAREPIC: IntroPart = { heading: "Comparing", text: "Things with no partner show how many more one row has: the bigger number minus the smaller. To have as many, add that many to the smaller row." };
const WORDSEQ1: IntroPart = { heading: "Words and numbers", text: "Plus is +; equals and \"is the same as\" are =. \"Twenty-three is the same as twenty plus three\" is 23 = 20 + 3; \"Twenty plus what number makes twenty-three?\" is 20 + ___ = 23." };
const exCubes = ex("A train of 20 red cubes and some blue cubes has 23 cubes: count on from twenty, so there are **3** blue cubes.");
const PICSTORY: IntroPart = { heading: "Stories with pictures", text: "The picture shows the story: the first group is what there was, the second group is what was added. Count on from the first group." };
const TRAINS: IntroPart = { heading: "Cube trains", text: "A cube train can show a story: one color for each group. Join the two groups into one train and count all the cubes." };
const BOTH: IntroPart = { heading: "Both parts unknown", text: "A number can be made of two parts in many ways. When a story tells only the whole, any two numbers that add up to it could be right: add each pair to check it." };
const exBoth = ex("Twelve apples in two bags: 6 and 6, 10 and 2, or 7 and 5. Each pair makes **12**, so each could be right.");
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
  subCubes: [SUB, EQ1, ex("A train of 13 cubes loses 3 cubes, and 10 are left: **10 = 13 − 3**. In 10 = 13 − ___, the missing number is 3.")],
  subModel: [SUB, CROSS, EQ1, MODELSSUB1, exSub],
  moreStories: [STORIES1, COMPARE, MOREFEWER, exCmp],
  morePictures: [MATCH, COMPAREPIC, exCmp],
  compare100: [TENSFIRST, TRUE_OF, exTens],
  fewerStories: [STORIES1, COMPARE, MOREFEWER, exCmp],
  moreFewerStories: [STORIES1, COMPARE, MOREFEWER, exCmp],
  moreFewerPictures: [{ heading: "More or fewer?", text: "Look at both rows. The row with things left over has more, and the other row has fewer. The same number tells both: how many more, and how many fewer. Take the smaller number away from the bigger one to find it." },
    { heading: "Making both the same", text: "Take away the things that are left over, and both rows have the same number." }, ex("Ana has 16 apples and Kai has 12 pears: 16 − 12 = 4. There are **4 more apples** than pears, and 4 fewer pears than apples. Take 4 apples away, and there are 12 of each.")],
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

/** The chapters of Topic 1, in course order. */
export const CHAPTERS: GkChapter[] = [
  C("1.1.1", I1.pictureStories, T1.pictureStories),
  C("1.1.2", I1.addTo, T1.addTo),
  C("1.1.3", I1.addCubes, T1.addCubes),
  C("1.1.4", I1.addTrains, T1.addTrains),
  C("1.1.5", I1.addToWrite, T1.addToWrite),
  C("1.1.6", I1.words, T1.words),
  C("1.2.1", I1.sentencePictures, T1.sentencePictures),
  C("1.2.2", I1.together, T1.together),
  C("1.2.3", I1.togetherCubes, T1.togetherCubes),
  C("1.2.4", I1.togetherTrains, T1.togetherTrains),
  C("1.2.5", I1.togetherWrite, T1.togetherWrite),
  C("1.2.6", I1.modelShows, T1.modelShows),
  C("1.3.1", I1.decompose, T1.decompose),
  C("1.3.2", I1.both, T1.both),
  C("1.3.3", I1.makeNumber, T1.makeNumber),
  C("1.4.1", I1.subPictures, T1.subPictures),
  C("1.4.2", I1.subPictureStories, T1.subPictureStories),
  C("1.4.3", I1.subTrains, T1.subTrains),
  C("1.4.4", I1.takeFrom, T1.takeFrom),
  C("1.4.5", I1.subCubes, T1.subCubes),
  C("1.4.6", I1.subModel, T1.subModel),
  C("1.5.1", I1.moreStories, T1.moreStories),
  C("1.5.2", I1.morePictures, T1.morePictures),
  C("1.5.3", I1.compare100, T1.compare100),
  C("1.6.1", I1.fewerStories, T1.fewerStories),
  C("1.6.2", I1.moreFewerStories, T1.moreFewerStories),
  C("1.6.3", I1.moreFewerPictures, T1.moreFewerPictures),
  C("1.7.1", I1.change, T1.change),
  C("1.7.2", I1.changeSentence, T1.changeSentence),
  C("1.8.1", I1.oneUnknown, T1.oneUnknown),
  C("1.8.2", I1.addSentences, T1.addSentences),
  C("1.8.3", I1.subSentences, T1.subSentences),
  C("1.8.4", I1.trainShows, T1.trainShows),
  C("1.8.5", I1.facts, T1.facts),
  C("1.9.1", I1.addSubStories, T1.addSubStories),
  C("1.9.2", I1.addModel, T1.addModel),
  C("1.9.3", I1.subModelPick, T1.subModelPick),
];
