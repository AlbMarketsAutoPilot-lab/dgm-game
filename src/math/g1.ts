// Math mode M9: Grade 1 (docs/prompts/MathMode.md, Step M9; prompt docs/prompts/MathMode_M9_G1.md). Same method as
// Kindergarten (src/math/gk.ts, whose question makers are reused): every chapter has a generator, its pictures drawn from
// its numbers, and the tests work every answer out again. Owner, 1 Dec 2026: no audio from Grade 1 on (children read), so
// no question has `say` or `speak`; word problems use generators, like Kindergarten (fixed story sentences, only names,
// things and numbers change). Set 1 of each chapter (data/math/g1/<number>.json, written by tools/math/make-gk.mjs) is its
// generator with seed 1.
import type { IntroPart, Level, Question } from "./course";
import type { CountPic, CubeColour, Thing } from "../render/art-count";
import {
  type GkChapter, type Noun, type Opt, type Rnd, type Story, NOUN, pickOne, waySub, count, whichPic, ten, fillTen, emptyBoxes, someOf, five, anyOrder, sameSum, twoFacts, thinkAdd, numberWord, TENF, TEN,
  make, four, six, pick, int, shuffled, many, of, cap, isAre, ex, oneTrue, THINGS4, NAMES, STORY_THINGS, STORY_PICS, MINUS,
  onFrom, addQ, sumBlank, addendBlank, sentencePick, wayPick, wordsToSentence, addToStory, putTogetherStory, storyQ, storySentence, trainStory, modelPick, takeApart, train2, sumPic,
  subQ, diffBlank, partBlank, wholeBlank, sentencePickSub, takeFromStory, takeApartStory, storySub, storySentenceSub, trainStorySub, modelPickSub, awayPic, trainOff,
  partOf, pairMakes, related, howManyMore, ADD, STORY, PARTS, SUB, SUBSENT, CROSS, STORY7, FACTS, MATCH, HOWMANY, COUNT2, exAdd, exSub,
} from "./gk";

// ---- Grade 1 levels: sums easy 3 to 6, medium 5 to 8, hard 7 to 10 ----
/** Two parts (each at least 1) whose sum grows with the level; `five`: each part at most 5 (pictures of two groups). */
function lp1(rnd: Rnd, i: number, five = false): [number, number] {
  const [lo, hi] = [[3, 6], [5, 8], [7, 10]][Math.floor(i / 2)];
  for (;;) { const s = int(rnd, lo, hi), a = int(rnd, 1, s - 1), b = s - a; if (!five || (a <= 5 && b <= 5)) return [a, b]; }
}
/** A start and the number taken away (start 3 to 10 by level). */
const sk1 = (rnd: Rnd, i: number, five = false): [number, number] => { const [r, k] = lp1(rnd, i, five); return [r + k, k]; };
/** A thing of a story: from the pictures' things when the story has a picture, else any. */
const noun = (rnd: Rnd, t?: Thing): Noun => (t ? NOUN[t] : pick(rnd, STORY_THINGS));
const it = (n: number, [s, p]: Noun) => (n === 1 ? s : p);
const birds = (n: number) => `${n} ${n === 1 ? "bird" : "birds"}`;

// ==== Topic 1: Understand Addition and Subtraction (owner, 1 Dec 2026: word problems with generators, like Kindergarten) ====
/** "Add to" stories, result unknown (Grade 1 sentences; Kindergarten's too). `t`: the thing of the story's picture. */
function addStory(rnd: Rnd, a: number, b: number, t?: Thing): Story {
  const [N, M] = shuffled(rnd, NAMES), x = noun(rnd, t);
  const forms: Story[] = [
    { q: `${N} has ${of(a, x)}. ${M} gives ${N} ${b} more. How many ${x[1]} does ${N} have now?`, first: `what ${N} had`, second: `the ${b} ${M} gave` },
    { q: `There ${isAre(a)} ${of(a, x)} in a box. ${N} puts in ${b} more. How many ${x[1]} are in the box now?`, first: "what was in the box", second: `the ${b} more` },
  ];
  if (!t) forms.push({ q: `There ${isAre(a)} ${birds(a)} on a branch. ${b} more ${b === 1 ? "bird flies" : "birds fly"} to the branch. How many birds are on the branch now?`, first: "the birds on the branch", second: `the ${b} more` });
  return rnd() < 0.25 ? addToStory(rnd, a, b, t) : pick(rnd, forms);
}
/** "Put together" stories, total unknown. */
function togetherStory(rnd: Rnd, a: number, b: number): Story {
  const N = pick(rnd, NAMES), x = noun(rnd);
  return pick(rnd, [
    { q: `${N} has ${a} big ${it(a, x)} and ${b} small ${it(b, x)}. How many ${x[1]} does ${N} have in all?`, first: "the big ones", second: "the small ones" },
    { q: `${of(a, x)} ${isAre(a)} on the table and ${b} ${isAre(b)} on the shelf. How many ${x[1]} are there in all?`, first: "the ones on the table", second: "the ones on the shelf" },
    putTogetherStory(rnd, a, b),
  ]);
}
/** "Take from" stories, result unknown. */
function fromStory(rnd: Rnd, n: number, k: number, t?: Thing): Story {
  const [N, M] = shuffled(rnd, NAMES), x = noun(rnd, t);
  const forms: Story[] = [{ q: `${N} has ${of(n, x)}. ${N} loses ${k}. How many ${x[1]} does ${N} have left?`, first: `how many ${N} had`, second: `how many ${N} lost` }];
  if (!t || t === "mooncake") forms.push({ q: `${N} makes ${n} mooncakes. ${M} eats ${k}. How many mooncakes are left?`, first: `the mooncakes ${N} made`, second: `the ones ${M} ate` });
  if (!t) forms.push({ q: `There are ${birds(n)} on a branch. ${k} ${k === 1 ? "flies" : "fly"} away. How many birds are on the branch now?`, first: "how many birds there were", second: `how many flew away` });
  return rnd() < 0.25 ? takeFromStory(rnd, n, k, t) : pick(rnd, forms);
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

/** Both parts unknown: "Mei has 7 shells. Some are big and some are small. Which could be the number of big and small shells?" */
function bothQ(rnd: Rnd, level: Level, s: number): Question {
  const N = pick(rnd, NAMES), x = noun(rnd), form = int(rnd, 0, 2);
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
function cmpUnknown(rnd: Rnd, level: Level, a: number, d: number, kind: "more" | "fewer"): Question {
  const [N, M] = shuffled(rnd, NAMES), x = noun(rnd), r = kind === "more" ? a + d : a - d, opts = four(rnd, r, 0, 10);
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
  if (i % 2 === 0) { const [a, b] = lp1(rnd, i); return storyQ(rnd, level, i % 4 ? togetherStory(rnd, a, b) : addStory(rnd, a, b), a, b); }
  const [n, k] = sk1(rnd, i); return storySub(rnd, level, i === 3 ? takeApartStory(rnd, n, k) : fromStory(rnd, n, k), n, k);
};
const PAIRS4: [Thing, Thing][] = [["coin", "mooncake"], ["star", "heart"], ["mooncake", "coin"], ["heart", "star"]];
/** Two groups to compare in pictures, up to 10: a > b. */
function compareGroups(rnd: Rnd, i: number, level: Level, kind: "more" | "fewer"): Question {
  const [lo, hi] = [[3, 6], [5, 8], [7, 10]][Math.floor(i / 2)], a = int(rnd, lo, hi), b = int(rnd, Math.max(1, a - 5), a - 1), [tA, tB] = pick(rnd, PAIRS4);
  return howManyMore(rnd, level, tA, tB, a, b, kind, i < 2 ? "match" : "count", 9);
}

const T1 = {
  pictureStories: (rnd: Rnd): Question[] => six((i, level) => { const [a, b] = lp1(rnd, i, true), t = pick(rnd, STORY_PICS), st = addStory(rnd, a, b, t);
    return i % 3 === 2 ? storyQ(rnd, level, st, a, b, { pic: sumPic(t, a, b) }) : storySentence(rnd, level, st, a, b, { pic: sumPic(t, a, b) }); }),
  addTo: (rnd: Rnd): Question[] => six((i, level) => { const [a, b] = lp1(rnd, i); return storyQ(rnd, level, addStory(rnd, a, b), a, b); }),
  addCubes: (rnd: Rnd): Question[] => six((i, level) => { const [a, b] = lp1(rnd, i);
    return [() => addQ(rnd, level, "How many cubes are there in all?", a, b, "the first cubes", "the other cubes", { pic: train2(rnd, a, b) }), () => sumBlank(rnd, level, a, b, train2(rnd, a, b)),
      () => sentencePick(rnd, level, "Which addition sentence matches the cubes?", a, b, { pic: train2(rnd, a, b) }), () => sumBlank(rnd, level, a, b, train2(rnd, a, b)),
      () => sentencePick(rnd, level, "Which addition sentence matches the cubes?", a, b, { pic: train2(rnd, a, b) }), () => sumBlank(rnd, level, a, b)][i](); }),
  addTrains: (rnd: Rnd): Question[] => six((i, level) => trainStory(rnd, level, ...lp1(rnd, i), i < 4)),
  addToWrite: (rnd: Rnd): Question[] => six((i, level) => { const [a, b] = lp1(rnd, i), st = addStory(rnd, a, b); return i === 1 || i === 3 ? storyQ(rnd, level, st, a, b) : storySentence(rnd, level, st, a, b); }),
  words: (rnd: Rnd): Question[] => six((i, level) => wordsToSentence(rnd, level, ...lp1(rnd, i), (i % 2) as 0 | 1)),
  sentencePictures: (rnd: Rnd): Question[] => { const ts = shuffled(rnd, THINGS4); return six((i, level) => { const [a, b] = lp1(rnd, i, true), t = ts[i % 4];
    return i === 1 || i === 3 ? sumBlank(rnd, level, a, b, sumPic(t, a, b)) : sentencePick(rnd, level, "Which addition sentence matches the picture?", a, b, { pic: sumPic(t, a, b) }); }); },
  together: (rnd: Rnd): Question[] => six((i, level) => { const [a, b] = lp1(rnd, i); return storyQ(rnd, level, togetherStory(rnd, a, b), a, b); }),
  togetherCubes: (rnd: Rnd): Question[] => six((i, level) => { const [a, b] = lp1(rnd, i);
    return i % 3 === 0 ? addQ(rnd, level, `Put together ${of(a, NOUN.cube)} and ${of(b, NOUN.cube)}. How many cubes is that?`, a, b, `the ${a}`, `the ${b}`, { pic: train2(rnd, a, b) })
      : i % 3 === 1 ? sumBlank(rnd, level, a, b, train2(rnd, a, b)) : addQ(rnd, level, "How many cubes are there in all?", a, b, "the first cubes", "the other cubes", { pic: train2(rnd, a, b) }); }),
  togetherTrains: (rnd: Rnd): Question[] => six((i, level) => joinTrains(rnd, level, ...lp1(rnd, i), i < 4)),
  togetherWrite: (rnd: Rnd): Question[] => six((i, level) => { const [a, b] = lp1(rnd, i), st = togetherStory(rnd, a, b); return i === 1 || i === 3 ? storyQ(rnd, level, st, a, b) : storySentence(rnd, level, st, a, b); }),
  modelShows: (rnd: Rnd): Question[] => six((i, level) => { const [a, b] = lp1(rnd, i, true), [c, d] = shuffled(rnd, THINGS4);
    return sentencePick(rnd, level, "What does the model show? Choose the addition sentence.", a, b, { pic: i % 2 ? { kind: "frame", cells: [...many(a, c), ...many(b, d), ...many(10 - a - b, null)] } : sumPic(c, a, b) }); }),
  decompose: (rnd: Rnd): Question[] => six((i, level) => { const [a, b] = lp1(rnd, i), n = a + b;
    return [() => takeApart(rnd, level, a, b), () => partOf(rnd, level, n, a), () => sentencePick(rnd, level, "Which addition sentence shows how the train is taken apart?", a, b, { pic: train2(rnd, a, b) }),
      () => addendBlank(rnd, level, a, n), () => pairMakes(rnd, level, Math.max(3, n)), () => partOf(rnd, level, n, a)][i](); }),
  both: (rnd: Rnd): Question[] => six((i, level) => bothQ(rnd, level, int(rnd, ...([[4, 6], [6, 8], [8, 10]][Math.floor(i / 2)] as [number, number])))),
  makeNumber: (rnd: Rnd): Question[] => six((i, level) => { const [a, b] = lp1(rnd, i); return i % 3 === 0 ? wayPick(rnd, level, Math.max(3, a + b)) : i % 3 === 1 ? sumBlank(rnd, level, a, b) : addendBlank(rnd, level, a, a + b); }),
  subPictures: (rnd: Rnd): Question[] => { const ts = shuffled(rnd, THINGS4); return six((i, level) => { const [n, k] = sk1(rnd, i), t = ts[i % 4];
    return i < 2 || i === 4 ? subQ(rnd, level, `How many ${NOUN[t][1]} are left?`, n, k, `all the ${NOUN[t][1]}`, `the ${NOUN[t][1]} crossed out`, { pic: awayPic(t, n, k) }) : diffBlank(rnd, level, n, k, i < 5 ? awayPic(t, n, k) : undefined); }); },
  subPictureStories: (rnd: Rnd): Question[] => six((i, level) => { const [n, k] = sk1(rnd, i), t = pick(rnd, STORY_PICS), st = fromStory(rnd, n, k, t);
    return i % 3 === 2 ? storySub(rnd, level, st, n, k, { pic: awayPic(t, n, k) }) : storySentenceSub(rnd, level, st, n, k, { pic: awayPic(t, n, k) }); }),
  subTrains: (rnd: Rnd): Question[] => six((i, level) => trainStorySub(rnd, level, ...sk1(rnd, i), i < 4)),
  takeFrom: (rnd: Rnd): Question[] => six((i, level) => { const [n, k] = sk1(rnd, i); return storySub(rnd, level, fromStory(rnd, n, k), n, k); }),
  subCubes: (rnd: Rnd): Question[] => six((i, level) => { const [n, k] = sk1(rnd, i);
    return i === 0 || i === 2 ? subQ(rnd, level, "How many cubes are left in the train?", n, k, "all the cubes", "the cubes taken off", { pic: trainOff(rnd, n, k) }) : diffBlank(rnd, level, n, k, i < 5 ? trainOff(rnd, n, k) : undefined); }),
  subModel: (rnd: Rnd): Question[] => six((i, level) => { const [n, k] = sk1(rnd, i);
    return sentencePickSub(rnd, level, "What does the model show? Choose the subtraction sentence.", n, k, { pic: i % 2 ? trainOff(rnd, n, k) : awayPic(pick(rnd, THINGS4), n, k) }, "the model shows"); }),
  moreStories: (rnd: Rnd): Question[] => six((i, level) => { const [a, b] = lp1(rnd, i); return i === 5 ? cmpUnknown(rnd, level, a, b, "more") : cmpStory(rnd, level, Math.max(a, b) + (a === b ? 1 : 0), Math.min(a, b), "more"); }),
  morePictures: (rnd: Rnd): Question[] => six((i, level) => compareGroups(rnd, i, level, "more")),
  compare100: (rnd: Rnd): Question[] => [cmp100(rnd, "easy", false), cmp100(rnd, "easy", false), most100(rnd, "medium", "most", false), cmp100(rnd, "medium", true), most100(rnd, "hard", "most", true), most100(rnd, "hard", "fewest", true)],
  fewerStories: (rnd: Rnd): Question[] => six((i, level) => { const [a, b] = lp1(rnd, i); return i === 5 ? cmpUnknown(rnd, level, a + b, Math.min(a, b), "fewer") : cmpStory(rnd, level, Math.max(a, b) + (a === b ? 1 : 0), Math.min(a, b), "fewer"); }),
  moreFewerStories: (rnd: Rnd): Question[] => six((i, level) => { const [a, b] = lp1(rnd, i);
    return i === 4 ? cmpUnknown(rnd, level, Math.min(a, b), Math.max(a, b) - Math.min(a, b) || 1, "more") : i === 5 ? cmpUnknown(rnd, level, a + b, Math.min(a, b), "fewer")
      : cmpStory(rnd, level, Math.max(a, b) + (a === b ? 1 : 0), Math.min(a, b), i % 2 ? "fewer" : "more"); }),
  moreFewerPictures: (rnd: Rnd): Question[] => six((i, level) => compareGroups(rnd, i, level, i % 2 ? "fewer" : "more")),
  change: (rnd: Rnd): Question[] => six((i, level) => changeQ(rnd, level, ...lp1(rnd, i))),
  changeSentence: (rnd: Rnd): Question[] => six((i, level) => { const [a, b] = lp1(rnd, i); return i === 5 ? related(rnd, level, b, a, 1, false) : addendBlank(rnd, level, a, a + b, i < 2 ? train2(rnd, a, b) : undefined); }),
  oneUnknown: (rnd: Rnd): Question[] => six((i, level) => { const [a, b] = lp1(rnd, i);
    return i % 3 === 0 ? changeQ(rnd, level, a, b) : i % 3 === 1 ? addendStory(rnd, level, a, b) : storySub(rnd, level, takeApartStory(rnd, a + b, a), a + b, a); }),
  addSentences: (rnd: Rnd): Question[] => six((i, level) => { const [a, b] = lp1(rnd, i); return storySentence(rnd, level, i % 2 ? togetherStory(rnd, a, b) : addStory(rnd, a, b), a, b); }),
  subSentences: (rnd: Rnd): Question[] => six((i, level) => { const [n, k] = sk1(rnd, i), st = i === 4 ? takeApartStory(rnd, n, k) : fromStory(rnd, n, k);
    return i === 1 || i === 3 ? storySub(rnd, level, st, n, k) : storySentenceSub(rnd, level, st, n, k); }),
  trainShows: (rnd: Rnd): Question[] => six((i, level) => { const [n, k] = sk1(rnd, i);
    return i === 1 || i === 3 ? subQ(rnd, level, "How many cubes are left in the train?", n, k, "all the cubes", "the cubes taken off", { pic: trainOff(rnd, n, k) }) : trainShows(rnd, level, n, k); }),
  facts: (rnd: Rnd): Question[] => six((i, level) => { const [a, b] = lp1(rnd, i);
    return [() => sumBlank(rnd, level, a, b), () => diffBlank(rnd, level, a + b, b), () => related(rnd, level, a, b, 0, false), () => related(rnd, level, a, b, 1, false),
      () => wholeBlank(rnd, level, a + b, b), () => partBlank(rnd, level, a + b, b)][i](); }),
  addSubStories: (rnd: Rnd): Question[] => six((i, level) => STORY_ALL(rnd, i, level)),
  addModel: (rnd: Rnd): Question[] => six((i, level) => { let a: number, b: number; do [a, b] = lp1(rnd, i, true); while (a === 5 && b === 5); return modelPick(rnd, level, a, b, pick(rnd, THINGS4)); }),
  subModelPick: (rnd: Rnd): Question[] => six((i, level) => modelPickSub(rnd, level, ...sk1(rnd, i), pick(rnd, THINGS4))),
};

// ---- Introductions (examples use numbers past 10, or 13 and 31, which no question uses) ----
/** Grade 1's addition sentences part: its example (20 + 3 = 23) is past every Grade 1 question. */
const SENT1: IntroPart = { heading: "Addition sentences", text: "An addition sentence shows adding with numbers: 20 + 3 = 23 says that 20 and 3 make 23. The + means put together; the = means makes." };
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
  pictureStories: [STORIES1, PICSTORY, SENT1, MODEL_SENT, exAdd],
  addTo: [STORIES1, STORY, ADD(10), exAdd],
  addCubes: [ADD(10), { heading: "Cube trains", text: "A train of two colours shows two groups put together. Count the cubes of one colour, then count on with the other colour." }, SENT1, exAdd],
  addTrains: [STORY, TRAINS, ADD(10), exAdd],
  addToWrite: [STORIES1, SENT1, MODEL_SENT, exAdd],
  words: [SENT1, { heading: "Words and numbers", text: "Plus is written +, equals is written =, and each number word has its number: three is 3. \"Twenty and three make twenty-three\" is also 20 + 3 = 23." }, ex("Six plus five equals eleven: **6 + 5 = 11**.")],
  sentencePictures: [ADD(10), SENT1, MODEL_SENT, exAdd],
  together: [STORIES1, STORY, ADD(10), ex("Eight red apples and 5 green apples: count on from eight, nine, ten, eleven, twelve, thirteen. 8 + 5 = **13** apples in all.")],
  togetherCubes: [ADD(10), TRAINS, SENT1, exAdd],
  togetherTrains: [STORY, TRAINS, ex("Ana has 9 red cubes and Kai has 4 blue cubes. One train: count on from nine, ten, eleven, twelve, thirteen. **13** cubes.")],
  togetherWrite: [STORIES1, SENT1, MODEL_SENT, ex("Nine apples on a plate and 3 in a bowl: **9 + 3 = 12**.")],
  modelShows: [SENT1, { heading: "Models", text: "A model shows two groups: two groups with a + between them, or two kinds of things on a ten frame. Count each group, then find the sentence with those two numbers and their sum." }, MODEL_SENT, exAdd],
  decompose: [PARTS, SENT1, { heading: "Which pair makes it?", text: "Add each pair by counting on: the pair that ends on the number makes it." }, ex("Twelve is 10 and ___: count on from ten, eleven, twelve. That is 2 numbers, so the part is **2**.")],
  both: [BOTH, PARTS, exBoth],
  makeNumber: [{ heading: "Ways to make a number", text: "A number can be made in many ways: different pairs of numbers add up to it. Count on from the first number of a pair to see what it makes." }, PARTS, ex("Twelve: 6 + 6, 10 + 2 and 7 + 5 all make **12**.")],
  subPictures: [SUB, CROSS, SUBSENT, exSub],
  subPictureStories: [STORY7, CROSS, SUBSENT, { heading: "Matching a sentence", text: "The first number is how many there were, the number after − is how many were taken away, and the number after = is how many are left." }, exSub],
  subTrains: [STORY7, { heading: "Cube trains", text: "A cube train can show a story: the cubes set apart after the arrow are the ones taken off. Count the cubes still in the train." }, SUB, exSub],
  takeFrom: [STORIES1, STORY7, SUB, exSub],
  subCubes: [SUB, CROSS, SUBSENT, exSub],
  subModel: [SUB, CROSS, SUBSENT, { heading: "Which sentence?", text: "The first number is all the things, the number after − is how many are crossed out or taken off, and the number after = is how many are left." }, exSub],
  moreStories: [STORIES1, COMPARE, MOREFEWER, exCmp],
  morePictures: [MATCH, HOWMANY, COUNT2, exCmp],
  compare100: [TENSFIRST, TRUE_OF, exTens],
  fewerStories: [STORIES1, COMPARE, MOREFEWER, exCmp],
  moreFewerStories: [STORIES1, COMPARE, MOREFEWER, exCmp],
  moreFewerPictures: [MATCH, HOWMANY, COUNT2, exCmp],
  change: [STORIES1, CHANGE, exChange],
  changeSentence: [CHANGE, { heading: "A missing part", text: "In 20 + ___ = 24, count on from 20 until you reach 24: how many numbers you count on is the missing part. A subtraction fact gives the same numbers: 24 − 20 = 4, so 20 + 4 = 24." }, ex("12 = 9 + ___: count on from nine, ten, eleven, twelve. That is **3** numbers.")],
  oneUnknown: [STORIES1, CHANGE, { heading: "One part unknown", text: "When a story tells the whole and one part, find the other part: count on from the part to the whole, or take the part away from the whole." }, exChange],
  addSentences: [STORIES1, SENT1, MODEL_SENT, exAdd],
  subSentences: [STORIES1, STORY7, SUBSENT, exSub],
  trainShows: [SUB, { heading: "Cube trains", text: "The cubes set apart after the arrow have been taken off. The sentence starts with all the cubes, takes away the cubes set apart, and ends with the cubes left in the train." }, SUBSENT, exSub],
  facts: [FACTS, SENT1, SUBSENT, ex("8 + 4 = 12, so 12 − 4 = **8** and 12 − 8 = 4.")],
  addSubStories: [STORIES1, { heading: "Add or subtract?", text: "If things are added or put together, add. If things are taken away, given away, lost, or are the other kind, subtract." }, exAdd],
  addModel: [SENT1, { heading: "Which model matches?", text: "A picture that shows 12 + 3 has 12 things in its first group and 3 in its second group. Count both groups of every picture." }, exAdd],
  subModelPick: [SUB, CROSS, { heading: "Which model matches?", text: "A picture that shows 12 − 3 has 12 things in all, and 3 of them are crossed out." }, exSub],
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
  lineAdd: (rnd: Rnd): Question[] => six((i, level) => { const [a, b] = lp1(rnd, i); return i % 3 === 0 ? lineSentence(rnd, level, a, b, false) : i % 3 === 1 ? sumBlank(rnd, level, a, b, hopsPic(a, b)) : lineLand(rnd, level, a, b, false); }),
  countOn: (rnd: Rnd): Question[] => six((i, level) => { const [a, b] = countOnParts(rnd, i); return i % 2 ? countOnFirst(rnd, level, a, b) : countOnSay(rnd, level, a, b); }),
  facts: (rnd: Rnd): Question[] => six((i, level) => { const [a, b] = lp1(rnd, i); return i === 2 || i === 5 ? addendBlank(rnd, level, a, a + b) : sumBlank(rnd, level, a, b); }),
  doublesModels: (rnd: Rnd): Question[] => six((i, level) => { const a = dbl(rnd, i), t = pick(rnd, THINGS4);
    return [() => sumBlank(rnd, level, a, a, sumPic(t, a, a)), () => sentencePick(rnd, level, "What does the model show? Choose the addition sentence.", a, a, { pic: doubleFrame(rnd, a) }), () => doublePick(rnd, level, a),
      () => sumBlank(rnd, level, a, a, train2(rnd, a, a)), () => sentencePick(rnd, level, "Which addition sentence matches the picture?", a, a, { pic: sumPic(t, a, a) }), () => doublePick(rnd, level, a)][i](); }),
  doubles: (rnd: Rnd): Question[] => six((i, level) => { const a = dbl(rnd, i); return [() => sumBlank(rnd, level, a, a), () => doublesFact(rnd, level, a), () => sumBlank(rnd, level, a, a), () => doubleMakes(rnd, level, a), () => doublesFact(rnd, level, a), () => doubleMakes(rnd, level, a)][i](); }),
  nearDoubles: (rnd: Rnd): Question[] => six((i, level) => { const a = int(rnd, ...([[1, 2], [2, 3], [3, 4]][Math.floor(i / 2)] as [number, number])); return i % 3 === 2 ? nearFact(rnd, level, a) : nearDouble(rnd, level, a, (i % 3) as 0 | 1); }),
  fillTen: (rnd: Rnd): Question[] => [fillTen(rnd, "easy", "lantern", int(rnd, 6, 9), true), emptyBoxes(rnd, "easy", "coin", int(rnd, 6, 9)), fillTen(rnd, "medium", "mooncake", int(rnd, 3, 8), true, true),
    emptyBoxes(rnd, "medium", "star", int(rnd, 2, 7)), fillTen(rnd, "hard", "coin", int(rnd, 1, 9), false), addendBlank(rnd, "hard", int(rnd, 1, 9), 10)],
  showTen: (rnd: Rnd): Question[] => { const [e1, e2] = [int(rnd, 5, 8), int(rnd, 4, 8)], [m1, k] = [int(rnd, 6, 9), int(rnd, 1, 4)], h = int(rnd, 6, 9), five5 = int(rnd, 6, 9);
    return [count(rnd, "easy", "How many coins are on the ten frame?", NOUN.coin, e1, ten(rnd, "coin", e1), 1, 10),
      whichPic(rnd, "easy", `Which ten frame shows ${e2} stars?`, NOUN.star, e2, (n) => ten(rnd, "star", n), 1, 10, "ten frame"),
      count(rnd, "medium", "How many mooncakes are on the ten frame?", NOUN.mooncake, m1, ten(rnd, "mooncake", m1, true), 1, 10),
      sumBlank(rnd, "medium", 5, k, five(k)),
      whichPic(rnd, "hard", `Which ten frame shows ${h} coins?`, NOUN.coin, h, (n) => ten(rnd, "coin", n, true), 1, 10, "ten frame"),
      someOf(rnd, "hard", "coin", "mooncake", 5, five5 - 5)]; },
  anyOrder: (rnd: Rnd): Question[] => six((i, level) => { const [a, b] = lpDiff1(rnd, i); return i % 3 === 0 ? anyOrder(rnd, level, a, b, 0) : i % 3 === 1 ? anyOrder(rnd, level, a, b, 1) : sameSum(rnd, level, a, b); }),
  relatedAdd: (rnd: Rnd): Question[] => six((i, level) => { const [a, b] = lpDiff1(rnd, i); return i < 2 ? sumBlank(rnd, level, a, b, train2(rnd, a, b)) : i === 4 ? anyOrder(rnd, level, a, b, 1) : twoFacts(rnd, level, a, b); }),
  countOnBig: (rnd: Rnd): Question[] => six((i, level) => { const [x, y] = countOnParts(rnd, i), [a, b] = [y, x]; // the small part first
    return i === 5 ? sameSum(rnd, level, a, b) : i % 2 && a !== b ? sumBlank(rnd, level, a, b) : a < b ? countOnBig(rnd, level, a, b) : countOnFirst(rnd, level, a, b); }),
  lineSub: (rnd: Rnd): Question[] => six((i, level) => { const [n, k] = sk1(rnd, i); return i % 3 === 0 ? lineSentence(rnd, level, n, k, true) : i % 3 === 1 ? diffBlank(rnd, level, n, k, hopsPic(n, k, true)) : lineLand(rnd, level, n, k, true); }),
  back12: (rnd: Rnd): Question[] => six((i, level) => { const k = i % 2 ? 2 : 1, n = int(rnd, ...([[3, 6], [5, 8], [7, 10]][Math.floor(i / 2)] as [number, number]));
    return i < 2 ? diffBlank(rnd, level, n, k) : i < 4 ? countBack1(rnd, level, n, k) : i === 4 ? lineSentence(rnd, level, n, k, true) : diffBlank(rnd, level, n, k, hopsPic(n, k, true)); }),
  subFacts: (rnd: Rnd): Question[] => six((i, level) => { const [n, k] = sk1(rnd, i); return i === 3 ? partBlank(rnd, level, n, k) : i === 5 ? wholeBlank(rnd, level, n, k) : diffBlank(rnd, level, n, k); }),
  thinkAdd: (rnd: Rnd): Question[] => six((i, level) => { const [n, k] = sk1(rnd, i); return i % 3 === 2 ? thinkAdd(rnd, level, n, k) : related(rnd, level, n - k, k, (i % 2) as 0 | 1, i < 2); }),
  makeSub: (rnd: Rnd): Question[] => six((i, level) => { const [n, k] = sk1(rnd, i); return i % 3 === 0 ? wholeBlank(rnd, level, n, k) : i % 3 === 1 ? partBlank(rnd, level, n, k) : waySub(rnd, level, n - k); }),
  addStories: (rnd: Rnd): Question[] => six((i, level) => { const [a, b] = lp1(rnd, i); return storyQ(rnd, level, i % 2 ? togetherStory(rnd, a, b) : addStory(rnd, a, b), a, b); }),
  subStories: (rnd: Rnd): Question[] => six((i, level) => { const [n, k] = sk1(rnd, i); return storySub(rnd, level, i === 3 ? takeApartStory(rnd, n, k) : fromStory(rnd, n, k), n, k); }),
  changeStories: (rnd: Rnd): Question[] => six((i, level) => { const [a, b] = lp1(rnd, i); return i % 2 ? takeChange(rnd, level, a + b, b) : i === 4 ? addendStory(rnd, level, a, b) : changeQ(rnd, level, a, b); }),
  takeChange: (rnd: Rnd): Question[] => six((i, level) => { const [n, k] = sk1(rnd, i); return takeChange(rnd, level, n, k); }),
  make10: (rnd: Rnd): Question[] => six((i, level) => { const a = int(rnd, ...([[5, 9], [3, 8], [1, 9]][Math.floor(i / 2)] as [number, number]));
    return [() => addendBlank(rnd, level, a, 10, ten(rnd, pick(rnd, ["coin", "mooncake", "lantern"] as Thing[]), a)), () => pairMakes(rnd, level, 10), () => wayPick(rnd, level, 10),
      () => partOf(rnd, level, 10, a), () => addendBlank(rnd, level, a, 10), () => wayNot(rnd, level, 10)][i](); }),
  waysAdd: (rnd: Rnd): Question[] => six((i, level) => { const [a, b] = lp1(rnd, i), s = Math.max(4, a + b); return i % 3 === 0 ? wayPick(rnd, level, s) : i % 3 === 1 ? wayNot(rnd, level, s) : addendBlank(rnd, level, a, a + b); }),
  waysSub: (rnd: Rnd): Question[] => six((i, level) => { const [n, k] = sk1(rnd, i), r = Math.min(7, n - k); return i % 3 === 0 ? waySub(rnd, level, r) : i % 3 === 1 ? wayNotSub(rnd, level, r) : partBlank(rnd, level, n, k); }),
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
  lineAdd: [LINE_ADD, LINE_SENT, SENT1, exLine],
  countOn: [COUNTON, SENT1, ex("Count on to add 12 + 3. Start at 12 and say thirteen, fourteen, fifteen: 12 + 3 = **15**.")],
  facts: [ADD(10), COUNTON, { heading: "A missing part", text: "In 20 + ___ = 24, count on from 20 until you reach 24: how many numbers you count on is the missing part." }, exAdd],
  doublesModels: [DOUBLES, { heading: "Models", text: "A model of a double shows two groups with the same number of things: two equal rows on a ten frame, two equal groups, or a cube train of two colours with the same number of each." }, SENT1, exDouble],
  doubles: [DOUBLES, SENT1, exDouble],
  nearDoubles: [DOUBLES, NEAR, ex("6 + 7: think 6 + 6 = 12, and 1 more is **13**.")],
  fillTen: [TENF, TEN, ex("A box for 12 eggs holds 9: count on from nine to twelve, so **3** more fill it.")],
  showTen: [TENF, { heading: "Facts with 5", text: "A full top row of a ten frame is 5. The things on the bottom row are the more: 5 and the more make the number. Count on from five along the bottom row." }, ex("A full top row, a full bottom row and 2 more on another frame: 5 + 5 + 2 = **12**.")],
  anyOrder: [{ heading: "Add in any order", text: "Adding the same two numbers in the other order gives the same sum: turn a sentence around and the sum stays." }, SENT1, ex("11 + 4 = 15, and 4 + 11 = **15** too.")],
  relatedAdd: [{ heading: "Related addition facts", text: "A cube train of two colours shows two addition facts: one colour first, or the other colour first. Both make the same number." }, SENT1, ex("A train of 11 red and 2 blue: 11 + 2 = 13 and **2 + 11 = 13**.")],
  countOnBig: [COUNTON, BIGFIRST, ex("2 + 11: start at eleven and count on two, twelve, thirteen. 2 + 11 = **13**.")],
  lineSub: [LINE_SUB, LINE_SENT, SUBSENT, exLineSub],
  back12: [COUNTBACK, LINE_SUB, SUBSENT, ex("12 − 2: start at twelve and count back eleven, ten. 12 − 2 = **10**.")],
  subFacts: [SUB, SUBSENT, { heading: "A missing number", text: "When the number taken away is missing, count back from the start to what is left. When the start is missing, add what is left and what was taken away." }, exSub],
  thinkAdd: [FACTS, THINK, ex("12 − 5: think 5 + ___ = 12. Count on from five to twelve: **7**.")],
  makeSub: [SUB, { heading: "Ways to make a number", text: "A number can be made by taking away from a greater number in many ways. Count back to check each one." }, ex("22 − 2 = 20, 23 − 3 = 20 and 25 − 5 = 20: all make **20**.")],
  addStories: [STORIES1, STORY, ADD(10), exAdd],
  subStories: [STORIES1, STORY7, SUB, exSub],
  changeStories: [STORIES1, CHANGE, TAKECHANGE, exChange],
  takeChange: [STORIES1, TAKECHANGE, FACTS, ex("Kai has 15 apples, gives some away and has 11 left. 11 + 4 = 15, so Kai gave away **4**.")],
  make10: [TEN, { heading: "Pairs that make 10", text: "Ten can be made in many ways: start with one part and count on to ten to find the other part." }, NOTWAY, ex("A box for 12 eggs holds 9: count on from nine to twelve, so **3** more fill it.")],
  waysAdd: [{ heading: "Ways to make a number", text: "A number can be made in many ways: different pairs of numbers add up to it. Count on from the first number of a pair to see what it makes." }, NOTWAY, ex("Twelve: 6 + 6, 10 + 2 and 7 + 5 all make **12**.")],
  waysSub: [SUB, { heading: "Ways to make a number", text: "Different subtractions can leave the same number. Count back to check each one." }, NOTWAY, ex("22 − 2 = 20, 23 − 3 = 20 and 25 − 5 = 20: all make **20**.")],
};

// ==== Topic 3: Addition Facts to 20: Use Strategies ====
/** Two parts (2 to 10 each) whose sum grows with the level: easy 8 to 12, medium 11 to 15, hard 14 to 19. */
function lp20(rnd: Rnd, i: number): [number, number] {
  const [lo, hi] = [[8, 12], [11, 15], [14, 19]][Math.floor(i / 2)];
  for (;;) { const s = int(rnd, lo, hi), a = int(rnd, Math.max(2, s - 10), Math.min(10, s - 2)); return [a, s - a]; }
}
/** For counting on: a sum to 20 and a small second part (1 to 4). */
const countOnParts20 = (rnd: Rnd, i: number): [number, number] => { const [bLo, bHi] = [[1, 2], [2, 3], [2, 4]][Math.floor(i / 2)]; const s = int(rnd, ...([[8, 12], [11, 15], [14, 19]][Math.floor(i / 2)] as [number, number])), b = int(rnd, bLo, bHi); return [s - b, b]; };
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
function trueOne(rnd: Rnd, level: Level, i: number): Question {
  const fact = (): [string, number, boolean] => { const [x, y] = lp20(rnd, i); return rnd() < 0.5 ? [`${x} + ${y}`, x + y, true] : [`${x + y} ${MINUS} ${y}`, x, false]; };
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
  doublesModels20: (rnd: Rnd): Question[] => six((i, level) => { const a = int(rnd, ...([[3, 5], [5, 7], [7, 10]][Math.floor(i / 2)] as [number, number])), t = pick(rnd, ["coin", "mooncake", "star", "heart"] as Thing[]);
    return [() => sumBlank(rnd, level, a, a, frames20(t, a, a), 20), () => sentencePick(rnd, level, "What does the model show? Choose the addition sentence.", a, a, { pic: frames20(t, a, a) }, 20), () => doublePick20(rnd, level, a),
      () => sumBlank(rnd, level, a, a, frames20(t, a, a), 20), () => sentencePick(rnd, level, "What does the model show? Choose the addition sentence.", a, a, { pic: frames20(t, a, a) }, 20), () => doublePick20(rnd, level, a)][i](); }),
  doubles20: (rnd: Rnd): Question[] => six((i, level) => { const a = int(rnd, ...([[3, 6], [5, 8], [7, 10]][Math.floor(i / 2)] as [number, number]));
    return [() => sumBlank(rnd, level, a, a, undefined, 20), () => doublesFact(rnd, level, a, 20), () => sumBlank(rnd, level, a, a, undefined, 20), () => doubleMakes(rnd, level, a, 20), () => doublesFact(rnd, level, a, 20), () => doubleMakes(rnd, level, a, 20)][i](); }),
  doublesComplete: (rnd: Rnd): Question[] => six((i, level) => { const a = int(rnd, ...([[3, 6], [5, 8], [7, 10]][Math.floor(i / 2)] as [number, number])); return i % 2 ? doubleMakes(rnd, level, a, 20) : addendBlank(rnd, level, a, 2 * a, undefined, 20); }),
  nearDoubles20: (rnd: Rnd): Question[] => six((i, level) => { const a = int(rnd, ...([[3, 5], [5, 7], [6, 9]][Math.floor(i / 2)] as [number, number])); return i % 3 === 2 ? nearFact(rnd, level, a, 20) : nearDouble(rnd, level, a, (i % 3) as 0 | 1, 20); }),
  frames: (rnd: Rnd): Question[] => six((i, level) => { const [a, b] = m10(rnd, i), t = pick(rnd, ["coin", "mooncake", "star"] as Thing[]); return i % 2 ? make10Rest(rnd, level, a, b, true) : sumBlank(rnd, level, a, b, frames20(t, a, b), 20); }),
  make10Models: (rnd: Rnd): Question[] => six((i, level) => { const [a, b] = m10(rnd, i); return i === 1 || i === 4 ? make10First(rnd, level, a, b, true) : make10Rest(rnd, level, a, b, true); }),
  make10: (rnd: Rnd): Question[] => six((i, level) => { const [a, b] = m10(rnd, i); return i % 2 ? make10First(rnd, level, a, b, false) : make10Rest(rnd, level, a, b, false); }),
  make10Add: (rnd: Rnd): Question[] => six((i, level) => { const [a, b] = m10(rnd, i); return i % 3 === 0 ? make10Which(rnd, level, a, b) : i % 3 === 1 ? make10Rest(rnd, level, a, b, false) : sumBlank(rnd, level, a, b, undefined, 20); }),
  sortFacts: (rnd: Rnd): Question[] => six((i, level) => { const a = int(rnd, ...([[3, 6], [5, 8], [6, 9]][Math.floor(i / 2)] as [number, number])); return i % 3 === 0 ? doublesFact(rnd, level, a, 20) : i % 3 === 1 ? nearFact(rnd, level, a, 20) : wayPick(rnd, level, lp20(rnd, i).reduce((x, y) => x + y), 20); }),
  makeNumber20: (rnd: Rnd): Question[] => six((i, level) => { const [a, b] = lp20(rnd, i); return i % 3 === 0 ? wayPick(rnd, level, a + b, 20) : i % 3 === 1 ? wayNot(rnd, level, Math.min(17, a + b), 20) : addendBlank(rnd, level, a, a + b, undefined, 20); }),
  storyModels20: (rnd: Rnd): Question[] => six((i, level) => { const [a, b] = lp20(rnd, i), t = pick(rnd, STORY_PICS), st = addStory(rnd, a, b, t);
    return i === 2 || i === 5 ? storySentence(rnd, level, st, a, b, { pic: frames20(t, a, b) }, 20) : storyQ(rnd, level, st, a, b, { pic: frames20(t, a, b) }, 20); }),
  stories20: (rnd: Rnd): Question[] => six((i, level) => { const [a, b] = lp20(rnd, i); return storyQ(rnd, level, i % 2 ? togetherStory(rnd, a, b) : addStory(rnd, a, b), a, b, {}, 20); }),
  change20: (rnd: Rnd): Question[] => six((i, level) => { const [a, b] = lp20(rnd, i); return i % 3 === 0 ? changeQ(rnd, level, a, b, 20) : i % 3 === 1 ? takeChange(rnd, level, a + b, b, 20) : addendStory(rnd, level, a, b, 20); }),
  trueSentences: (rnd: Rnd): Question[] => six((i, level) => trueOne(rnd, level, i)),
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
  const n = a + b, k = b, st = i === 3 ? takeApartStory(rnd, n, k) : fromStory(rnd, n, k), right = `${n} ${MINUS} ${k} = ${n - k}`;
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
  makeSub20: (rnd: Rnd): Question[] => six((i, level) => { const [n, k] = sk20(rnd, i), r = n - k; return i % 3 === 0 ? waySub(rnd, level, r, 20) : i % 3 === 1 ? wayNotSub(rnd, level, Math.min(r, 10), 20) : partBlank(rnd, level, n, k); }),
  addSubStories20: (rnd: Rnd): Question[] => six((i, level) => { const [a, b] = lp20(rnd, i);
    return i % 2 === 0 ? storyQ(rnd, level, i % 4 ? togetherStory(rnd, a, b) : addStory(rnd, a, b), a, b, {}, 20) : storySub(rnd, level, i === 3 ? takeApartStory(rnd, a + b, b) : fromStory(rnd, a + b, b), a + b, b, {}, 20); }),
  matchStories: (rnd: Rnd): Question[] => six((i, level) => storyMatch(rnd, level, i)),
  subSentences20: (rnd: Rnd): Question[] => six((i, level) => { const [n, k] = sk20(rnd, i); return i === 1 || i === 4 ? storySub(rnd, level, fromStory(rnd, n, k), n, k, {}, 20) : storySentenceSub(rnd, level, i === 3 ? takeApartStory(rnd, n, k) : fromStory(rnd, n, k), n, k, {}, 20); }),
  subModels20: (rnd: Rnd): Question[] => six((i, level) => { const [n, k] = sk20(rnd, i), t = pick(rnd, STORY_PICS), st = fromStory(rnd, n, k, t);
    return i === 2 || i === 5 ? storySentenceSub(rnd, level, st, n, k, { pic: awayPic(t, n, k) }, 20) : storySub(rnd, level, st, n, k, { pic: awayPic(t, n, k) }, 20); }),
  subStories20: (rnd: Rnd): Question[] => six((i, level) => { const [n, k] = sk20(rnd, i); return storySub(rnd, level, i === 3 ? takeApartStory(rnd, n, k) : fromStory(rnd, n, k), n, k, {}, 20); }),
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
];
