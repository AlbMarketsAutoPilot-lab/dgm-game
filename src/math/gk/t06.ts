// Math mode M9, Kindergarten Topic 6 (split from src/math/gk.ts, audit T2: one file per Topic).
// ==== Topic 6: Understand Addition (owner, 30 Nov 2026: Kindergarten word problems have generators too) ====
import type { CountPic, CubeColor, Thing } from "../../render/art-count";
import type { IntroPart, Level, Question } from "../course";
import { cap, CUBES, ex, four, type GkChapter, int, isAre, make, many, NOUN, of, pick, type Rnd, shuffled, W } from "./shared";
import { distinct } from "../distinct";
import { pairMakes, partOf } from "./t03";
import { type Opt, pickOne } from "./t05";

export const NAMES = ["Mei", "Tao", "Ana", "Sam", "Lea", "Kai"];
/** Count on from a: "four, five, six" (the numbers said after a, up to a + b). */
export const onFrom = (a: number, b: number) => Array.from({ length: b }, (_, i) => W(a + i + 1)).join(", ");
/** Two parts for a sum up to `max` (each at least 1). */
const parts = (rnd: Rnd, lo: number, max: number): [number, number] => { const s = int(rnd, Math.max(2, lo), max), a = int(rnd, 1, s - 1); return [a, s - a]; };
/** A cube train of a cubes of one color and b of another (joined). */
export const train2 = (rnd: Rnd, a: number, b: number): CountPic => { const [c, d] = shuffled(rnd, CUBES); return { kind: "cubes", towers: [[...many(a, c), ...many(b, d)] as CubeColor[]], across: true, slots: 10 }; };
export const sumPic = (t: Thing, a: number, b: number, u: Thing = t): CountPic => ({ kind: "sum", a: many(a, t), b: many(b, u) });

/** The answer to a + b: corrections for each wrong total (only the first part, only the second, counted wrong). */
function addWrong(a: number, b: number, o: number, first: string, second: string): string {
  if (o === a) return `${a} is only ${first}. Add ${second} too: count on from ${a}, ${onFrom(a, b)}.`;
  if (o === b) return `${b} is only ${second}. Add ${first} too: count on from ${b}, ${onFrom(b, a)}.`;
  const s = a + b, on = `count on from ${a}, ${onFrom(a, b)}`, d = Math.abs(o - s), many = d === 1 ? "one" : String(d);
  if (o === Math.abs(a - b)) return `${o} is what is left when you take away. Adding makes more: ${on}.`;
  if (o === s - 1) return `${o} is one too few: ${a} was said again as the first count. Start with the next number: ${on}.`;
  if (o === s + 1) return `${o} is one too many: one number too many was said. Say one number for each of the ${b}: ${on}.`;
  return o < s ? `${o} is ${many} too few: not all ${b} were counted on. ${cap(on)}.` : `${o} is ${many} too many: stop after ${b} ${b === 1 ? "number" : "numbers"}. ${cap(on)}.`;
}
/** "How many … in all?" (or another question) whose answer is a + b. */
export function addQ(rnd: Rnd, level: Level, question: string, a: number, b: number, first: string, second: string, extra: Partial<Question> = {}, hi = 10): Question {
  const s = a + b, opts = four(rnd, s, 0, hi);
  return make(level, question, String(s), opts.filter((o) => o !== s).map((o) => [String(o), addWrong(a, b, o, first, second)]),
    `${s}. ${a} and ${b} make ${s}: count on from ${a}, ${onFrom(a, b)}.`, extra);
}
/** "3 + 2 = ___" */
export const sumBlank = (rnd: Rnd, level: Level, a: number, b: number, pic?: CountPic, hi = 10) => addQ(rnd, level, `${a} + ${b} = ___`, a, b, `the ${a}`, `the ${b}`, pic ? { pic } : {}, hi);
/** "3 + ___ = 7" */
export function addendBlank(rnd: Rnd, level: Level, a: number, s: number, pic?: CountPic, hi = 10): Question {
  const b = s - a, opts = four(rnd, b, 0, hi);
  return make(level, `${a} + ___ = ${s}`, String(b), opts.filter((o) => o !== b).map((o) => [String(o), o === s ? `${s} is the whole. Find the part that goes with ${a} to make ${s}.` : `${a} + ${o} = ${a + o}, not ${s}.`]),
    `${b}. ${a} + ${b} = ${s}: count on from ${a} to ${s}, ${onFrom(a, b)}: that is ${b} ${b === 1 ? "number" : "numbers"}.`, { shuffle: true, ...(pic ? { pic } : {}) });
}
/** "Which addition sentence matches the picture?": one true sentence with the picture's parts; the others false, or true
 * but with other parts. */
export function sentencePick(rnd: Rnd, level: Level, question: string, a: number, b: number, extra: Partial<Question> = {}, hi = 10): Question {
  const s = a + b, right = `${a} + ${b} = ${s}`, seen = new Set([right, `${b} + ${a} = ${s}`]), wrong: [string, string][] = [];
  const tries: [number, number, number][] = shuffled(rnd, [[a, b, s + 1], [a, b, s - 1], [a + 1, b, s + 1], [a, b + 1, s + 1], [a - 1, b, s - 1], [a, b - 1, s - 1], [a + 1, b, s], [a, b + 1, s], [a - 1, b + 1, s]]);
  for (const [x, y, z] of tries) {
    const t = `${x} + ${y} = ${z}`;
    if (wrong.length === 3 || x < 0 || y < 0 || z < 0 || z > hi || seen.has(t)) continue;
    seen.add(t);
    wrong.push([t, x + y !== z ? `${x} + ${y} makes ${x + y}, not ${z}.` : `${t} is true, but the picture shows ${a} and ${b}, not ${x} and ${y}.`]);
  }
  return make(level, question, right, wrong, `${right}. The picture shows ${a} and ${b}, and ${a} and ${b} make ${s}.`, extra);
}
/** "Which is a way to make 7?" ("3 + 4"; the others make other numbers). */
export function wayPick(rnd: Rnd, level: Level, s: number, hi = 10): Question {
  const a = hi === 10 ? int(rnd, 1, s - 1) : int(rnd, Math.max(1, s - 10), Math.min(10, s - 1)), right = `${a} + ${s - a}`, bad = new Set<string>();
  while (bad.size < 3) { const x = int(rnd, 1, hi === 10 ? 8 : 10), y = int(rnd, 1, hi === 10 ? 9 : 10); if (x + y !== s && x + y <= hi && (hi === 10 || Math.abs(x + y - s) <= 3)) bad.add(`${x} + ${y}`); }
  return make(level, `Which is a way to make ${s}?`, right, [...bad].map((p) => { const [x, y] = p.split(" + ").map(Number); return [p, `${p} makes ${x + y}, not ${s}.`]; }),
    `${right}. ${a} + ${s - a} = ${s}.`);
}
/** "Three plus four equals seven." → "3 + 4 = 7" */
export function wordsToSentence(rnd: Rnd, level: Level, a: number, b: number, form: 0 | 1): Question {
  const s = a + b, words = form ? `${cap(W(a))} and ${W(b)} make ${W(s)}.` : `${cap(W(a))} plus ${W(b)} equals ${W(s)}.`;
  const right = `${a} + ${b} = ${s}`;
  const cand: [string, string][] = shuffled(rnd, [
    [`${a} + ${b} = ${s + 1 <= 10 ? s + 1 : s - 1}`, `The words end with ${W(s)}: ${s}.`],
    [`${a} + ${b + 1} = ${s + 1}`, `The words say ${W(b)}, not ${W(b + 1)}.`],
    [`${a + 1} + ${b} = ${s + 1}`, `The words start with ${W(a)}, not ${W(a + 1)}.`],
    [`${a} + ${a} = ${2 * a}`, `The words say ${W(a)} and ${W(b)}, not ${W(a)} twice.`],
    [`${b} + ${b} = ${2 * b}`, `The words say ${W(a)} and ${W(b)}, not ${W(b)} twice.`],
    [`${a} + ${b - 1} = ${s - 1}`, `The words say ${W(b)}, not ${W(b - 1)}.`],
    [`${a - 1} + ${b} = ${s - 1}`, `The words start with ${W(a)}, not ${W(a - 1)}.`],
    [`${a} + ${b} = ${s - 2}`, `The words end with ${W(s)}: ${s}.`],
  ] as [string, string][]).filter(([t]) => t !== right && !t.split(/[^\d]+/).some((n) => Number(n) > 10));
  const uniq = cand.filter(([t], i) => cand.findIndex(([u]) => u === t) === i).slice(0, 3);
  return make(level, `Which addition sentence says this? ${words}`, right, uniq, `${right}. ${words.replace(/\.$/, "")}: ${a} + ${b} = ${s}.`);
}

/** Story problems (fixed sentences; only names, things and numbers change). Each returns the question and the two parts' names. */
export type Story = { q: string; first: string; second: string };
export const STORY_THINGS: [string, string][] = [["lantern", "lanterns"], ["coin", "coins"], ["mooncake", "mooncakes"], ["sticker", "stickers"], ["shell", "shells"]];
/** `t`: the thing of the story's picture (a story with a picture always tells of the things it shows). */
export function addToStory(rnd: Rnd, a: number, b: number, t?: Thing): Story {
  const n = pick(rnd, NAMES), [one, th] = t ? NOUN[t] : pick(rnd, STORY_THINGS);
  return pick(rnd, [
    { q: `${n} has ${a} ${a === 1 ? one : th}. ${n} gets ${b} more. How many ${th} does ${n} have now?`, first: `what ${n} had`, second: `the ${b} more` },
    { q: `There ${isAre(a)} ${a} ${a === 1 ? one : th} on the table. ${n} puts ${b} more on the table. How many ${th} are on the table now?`, first: "what was on the table", second: `the ${b} more` },
  ]);
}
export function putTogetherStory(rnd: Rnd, a: number, b: number): Story {
  const [n, m] = shuffled(rnd, NAMES), [one, th] = pick(rnd, STORY_THINGS), [c, d] = shuffled(rnd, ["red", "yellow", "green"]);
  return pick(rnd, [
    { q: `${n} has ${a} ${a === 1 ? one : th}. ${m} has ${b} ${b === 1 ? one : th}. How many ${th} do they have in all?`, first: `${n}'s`, second: `${m}'s` },
    { q: `There ${isAre(a)} ${a} ${c} ${a === 1 ? "lantern" : "lanterns"} and ${b} ${d} ${b === 1 ? "lantern" : "lanterns"}. How many lanterns are there in all?`, first: `the ${c} ones`, second: `the ${d} ones` },
  ]);
}
/** Word problems have no voice (owner, 30 Nov 2026: their names, things and numbers would make thousands of clips; a parent reads them). */
export const NO_VOICE = { say: undefined };
export const storyQ = (rnd: Rnd, level: Level, st: Story, a: number, b: number, extra: Partial<Question> = {}, hi = 10) => addQ(rnd, level, st.q, a, b, st.first, st.second, { ...extra, ...NO_VOICE }, hi);
/** A story and its addition sentence: "Which addition sentence matches the story?" */
export const storySentence = (rnd: Rnd, level: Level, st: Story, a: number, b: number, extra: Partial<Question> = {}, hi = 10) => {
  const q = sentencePick(rnd, level, `${st.q.replace(/ How many .*$/, "")} Which addition sentence matches the story?`, a, b, { ...extra, ...NO_VOICE }, hi);
  return { ...q, wrong: q.wrong.map((w) => ({ ...w, text: w.text.replace("the picture shows", "the story has") })), right: q.right.replace("The picture shows", "The story has") };
};
/** A cube-train story: "Tao has a train of 4 cubes. Tao adds 3 more cubes. How many cubes are in the train now?" */
export function trainStory(rnd: Rnd, level: Level, a: number, b: number, withPic: boolean): Question {
  const n = pick(rnd, NAMES);
  return addQ(rnd, level, `${n} has a train of ${of(a, NOUN.cube)}. ${n} adds ${b} more. How many cubes are in the train now?`, a, b, "the first cubes", `the ${b} more`, withPic ? { pic: train2(rnd, a, b), ...NO_VOICE } : NO_VOICE);
}
/** "Which picture shows 3 + 4?" (sum pictures; never the same parts the other way round). */
export function modelPick(rnd: Rnd, level: Level, a: number, b: number, t: Thing): Question {
  const N = NOUN[t], lab = (x: number, y: number) => `${of(x, N)} and ${of(y, N)}`;
  const opts: Opt[] = [{ label: lab(a, b), pic: sumPic(t, a, b), ok: true, why: `It shows ${a} and ${b}: ${a} + ${b}.` }];
  for (const [x, y] of shuffled(rnd, [[a + 1, b], [a, b + 1], [a - 1, b], [a, b - 1], [a + 1, b - 1], [a - 1, b + 1], [a + 2, b], [a, b + 2], [a + 1, b + 1]] as [number, number][])) {
    if (opts.length === 4) break;
    if (x < 1 || y < 1 || x > 5 || y > 5 || (x === b && y === a) || opts.some((o) => o.label === lab(x, y))) continue;
    opts.push({ label: lab(x, y), pic: sumPic(t, x, y), ok: false, why: `It shows ${x} and ${y}: that is ${x} + ${y}, not ${a} + ${b}.` });
  }
  return pickOne(rnd, level, `Which picture shows ${a} + ${b}?`, opts);
}
/** "7 cubes: 4 are red. How many are blue?" (a train taken apart in two colors). */
export function takeApart(rnd: Rnd, level: Level, a: number, b: number): Question {
  const [c, d] = ["red", "blue"] as CubeColor[], n = a + b, opts = four(rnd, b, 0, 10); // always red and blue: one voice clip per pair of numbers
  return make(level, `This train has ${n} cubes. ${a} ${isAre(a)} ${c}. How many are ${d}?`, String(b), opts.filter((o) => o !== b).map((o) => [String(o),
    o === n ? `${n} is all the cubes. Count only the ${d} ones.` : o === a ? `${a} is the ${c} cubes. Count the ${d} ones.` : `${a} and ${o} make ${a + o}, not ${n}.`]),
  `${b}. ${a} ${c} and ${b} ${d} make ${n}: ${a} + ${b} = ${n}.`, { pic: { kind: "cubes", towers: [[...many(a, c), ...many(b, d)] as CubeColor[]], across: true, slots: 10 } });
}

export const ADD = (to: number): IntroPart => ({ heading: "Adding", text: `To add, put two groups together and count them all. Start from the first group and count on: the last number you say is the sum. The sums here go up to ${to}.` });
export const SENT: IntroPart = { heading: "Addition sentences", text: "An addition sentence shows adding with numbers: 12 + 3 = 15 says that 12 and 3 make 15. The + means put together; the = means makes." };
export const STORY: IntroPart = { heading: "Stories of adding", text: "In a story, find the two groups: what there was at first and what was added, or the two groups put together. Add them to find how many in all." };
export const PARTS: IntroPart = { heading: "Taking apart", text: "A number can be taken apart into two parts. The two parts added together make the number again. To find a missing part, count on from the part you know." };
export const exAdd = ex("Six apples and five more: count on from six, seven, eight, nine, ten, eleven. 6 + 5 = **11**.");
export const LV: Level[] = ["easy", "easy", "medium", "medium", "hard", "hard"];
/** Two parts whose sum grows with the level: easy up to 6, medium 4 to 8, hard 6 to 10 (in "up to 5" chapters: 2–3, 3–4, 4–5);
 * `five`: each part at most 5 (pictures of two groups). */
export function lp(rnd: Rnd, i: number, max: 5 | 10 = 10, five = false): [number, number] {
  const [lo, hi] = max === 5 ? [[2, 3], [3, 4], [4, 5]][Math.floor(i / 2)] : [[2, 6], [4, 8], [6, 10]][Math.floor(i / 2)];
  for (;;) { const [x, y] = parts(rnd, lo, hi); if (x + y >= lo && (!five || (x <= 5 && y <= 5))) return [x, y]; }
}
/** Six questions. One whose answers clash (../distinct.ts) is made again, with new numbers. */
export const six = <T>(f: (i: number, level: Level) => T): T[] => LV.map((level, i) => {
  const ok = (x: unknown) => { const q = x as Partial<Question> | undefined; return !q?.wrong || !!q.optionPics || distinct([q.answer!, ...q.wrong.map((w) => w.option)]); };
  let q = f(i, level);
  for (let k = 0; k < 80 && !ok(q); k++) q = f(i, level);
  return q;
});
export const THINGS4: Thing[] = ["coin", "mooncake", "star", "heart"];
/** The things a story with a picture tells of (each has its picture). */
export const STORY_PICS: Thing[] = ["coin", "mooncake", "lantern"];
const T6 = {
  cubes: (max: 5 | 10) => (rnd: Rnd): Question[] => six((i, level) => {
    const [a, b] = lp(rnd, i, max);
    if (i < 2) return addQ(rnd, level, "How many cubes are there in all?", a, b, "the first cubes", "the other cubes", { pic: train2(rnd, a, b) });
    if (i === 2) return addQ(rnd, level, `Put together ${of(a, NOUN.cube)} and ${of(b, NOUN.cube)}. How many cubes is that?`, a, b, `the ${a}`, `the ${b}`, { pic: train2(rnd, a, b) });
    if (i === 3) return sumBlank(rnd, level, a, b, train2(rnd, a, b));
    return i === 4 ? sentencePick(rnd, level, "Which addition sentence matches the cubes?", a, b, { pic: train2(rnd, a, b) }) : sumBlank(rnd, level, a, b);
  }),
  trainWords: (max: 5 | 10) => (rnd: Rnd): Question[] => six((i, level) => trainStory(rnd, level, ...(lp(rnd, i, max).sort((x, y) => y - x) as [number, number]), i < 3)), // the greater number first (6.8.1: the smaller one)
  takeApart: (rnd: Rnd): Question[] => six((i, level) => {
    const [a, b] = lp(rnd, i);
    return i < 2 ? takeApart(rnd, level, a, b) : i === 2 ? partOf(rnd, level, a + b, a) : i === 3 ? addendBlank(rnd, level, a, a + b, train2(rnd, a, b)) : i === 4 ? addendBlank(rnd, level, a, a + b) : pairMakes(rnd, level, a + b);
  }),
  pictures: (rnd: Rnd): Question[] => { const ts = shuffled(rnd, THINGS4); return six((i, level) => { const [a, b] = lp(rnd, i, 10, true), t = ts[i % 4];
    return i === 2 || i === 3 || i === 4 ? sumBlank(rnd, level, a, b, sumPic(t, a, b)) : addQ(rnd, level, `How many ${NOUN[t][1]} are there in all?`, a, b, "the first group", "the second group", { pic: sumPic(t, a, b) }); }); },
  cubesAdd: (rnd: Rnd): Question[] => six((i, level) => { const [a, b] = lp(rnd, i);
    return i === 3 ? addQ(rnd, level, "How many cubes are there in all?", a, b, "the first cubes", "the other cubes", { pic: train2(rnd, a, b) }) : sumBlank(rnd, level, a, b, i < 4 ? train2(rnd, a, b) : undefined); }),
  sentencePictures: (rnd: Rnd): Question[] => { const ts = shuffled(rnd, THINGS4); return six((i, level) => { const [a, b] = lp(rnd, i, 10, true);
    return i % 3 === 1 ? sumBlank(rnd, level, a, b, sumPic(ts[i % 4], a, b)) : sentencePick(rnd, level, "Which addition sentence matches the picture?", a, b, { pic: sumPic(ts[i % 4], a, b) }); }); },
  trainSentences: (rnd: Rnd): Question[] => six((i, level) => { const [a, b] = lp(rnd, i);
    return i === 3 || i === 5 ? sumBlank(rnd, level, a, b, train2(rnd, a, b)) : sentencePick(rnd, level, "Which addition sentence matches the cubes?", a, b, { pic: train2(rnd, a, b) }); }),
  modelShows: (rnd: Rnd): Question[] => six((i, level) => { const [a, b] = lp(rnd, i, 10, true), [c, d] = shuffled(rnd, THINGS4);
    return sentencePick(rnd, level, "What does the model show? Choose the addition sentence.", a, b, { pic: i % 2 ? { kind: "frame", cells: [...many(a, c), ...many(b, d), ...many(10 - a - b, null)] } : sumPic(c, a, b) }); }),
  words: (rnd: Rnd): Question[] => six((i, level) => wordsToSentence(rnd, level, ...lp(rnd, i), (i % 2) as 0 | 1)),
  takeApartSentences: (rnd: Rnd): Question[] => six((i, level) => { const [a, b] = lp(rnd, i);
    return i === 0 || i === 3 ? sentencePick(rnd, level, "Which addition sentence shows how the train is taken apart?", a, b, { pic: train2(rnd, a, b) })
      : i === 1 ? takeApart(rnd, level, a, b) : i === 5 ? wayPick(rnd, level, a + b) : addendBlank(rnd, level, a, a + b); }),
  storyPictures: (rnd: Rnd): Question[] => six((i, level) => { const [a, b] = lp(rnd, i, 10, true), t = pick(rnd, STORY_PICS); return i % 3 === 1 ? storySentence(rnd, level, addToStory(rnd, a, b, t), a, b, { pic: sumPic(t, a, b) }) : storyQ(rnd, level, addToStory(rnd, a, b, t), a, b, { pic: sumPic(t, a, b) }); }),
  storySentencePictures: (rnd: Rnd): Question[] => six((i, level) => { const [a, b] = lp(rnd, i, 10, true), t = pick(rnd, STORY_PICS); return i % 3 === 1 ? storyQ(rnd, level, addToStory(rnd, a, b, t), a, b, { pic: sumPic(t, a, b) }) : storySentence(rnd, level, addToStory(rnd, a, b, t), a, b, { pic: sumPic(t, a, b) }); }),
  addTo: (rnd: Rnd): Question[] => six((i, level) => { const [a, b] = lp(rnd, i); return i % 3 === 1 ? storySentence(rnd, level, addToStory(rnd, a, b), a, b) : storyQ(rnd, level, addToStory(rnd, a, b), a, b); }),
  putTogether: (rnd: Rnd): Question[] => six((i, level) => { const [a, b] = lp(rnd, i); return i % 3 === 1 ? storySentence(rnd, level, putTogetherStory(rnd, a, b), a, b) : storyQ(rnd, level, putTogetherStory(rnd, a, b), a, b); }),
  ways: (rnd: Rnd): Question[] => six((i, level) => { const [a, b] = lp(rnd, i); return i % 2 ? addendBlank(rnd, level, a, a + b) : wayPick(rnd, level, Math.max(3, a + b)); }),
  differentWays: (rnd: Rnd): Question[] => six((i, level) => { const [a, b] = lp(rnd, i); return i % 3 === 0 ? pairMakes(rnd, level, Math.max(3, a + b)) : i % 3 === 1 ? wayPick(rnd, level, Math.max(3, a + b)) : addendBlank(rnd, level, a, a + b); }),
  addTwo: (rnd: Rnd): Question[] => six((i, level) => { const [a, b] = lp(rnd, i); return i % 3 === 2 ? addendBlank(rnd, level, a, a + b) : sumBlank(rnd, level, a, b); }),
  trainProblems: (rnd: Rnd): Question[] => six((i, level) => { let p = lp(rnd, i); while (p[0] === p[1]) p = lp(rnd, i); return trainStory(rnd, level, Math.min(...p), Math.max(...p), i < 4); }),
  modelWrite: (rnd: Rnd): Question[] => six((i, level) => { const [a, b] = lp(rnd, i);
    return i % 2 ? storyQ(rnd, level, putTogetherStory(rnd, a, b), a, b) : storySentence(rnd, level, i === 4 ? putTogetherStory(rnd, a, b) : addToStory(rnd, a, b), a, b); }),
  whichModel: (rnd: Rnd): Question[] => six((i, level) => { const [lo, hi] = [[1, 2], [2, 3], [3, 4]][Math.floor(i / 2)]; const [a, b, t] = [int(rnd, lo, hi), int(rnd, lo, hi), pick(rnd, THINGS4)]; return i % 3 === 1 ? sumBlank(rnd, level, a, b, sumPic(t, a, b)) : modelPick(rnd, level, a, b, t); }),
  wordProblems: (rnd: Rnd): Question[] => six((i, level) => { const [a, b] = lp(rnd, i); return storyQ(rnd, level, i % 2 ? putTogetherStory(rnd, a, b) : addToStory(rnd, a, b), a, b); }),
};
export const I6 = {
  cubes: (to: number) => [ADD(to), { heading: "Cube trains", text: "A train of two colors shows two groups put together. Count the cubes of one color, then count on with the other color." }, SENT, exAdd],
  trainWords: (to: number) => [ADD(to), STORY, { heading: "Cube trains", text: "A cube train can show a story: the first cubes are what there was, the cubes added are the more. Count them all." }, exAdd],
  takeApart: [PARTS, SENT, { heading: "Which pair makes it?", text: "Add each pair by counting on: the pair that ends on the number makes it." }, ex("Twelve is 10 and ___: count on from ten, eleven, twelve. That is 2 numbers, so the part is **2**.")],
  pictures: [ADD(10), SENT, exAdd],
  sentences: [ADD(10), SENT, { heading: "Matching a sentence", text: "The numbers in the sentence must be the two groups of the picture, and the number after = must be what they make together." }, exAdd],
  words: [SENT, { heading: "Words and numbers", text: "Plus is written +, equals is written =, and each number word has its number: three is 3. \"Twelve and three make fifteen\" is also 12 + 3 = 15." }, ex("Six plus five equals eleven: **6 + 5 = 11**.")],
  stories: [ADD(10), STORY, SENT, exAdd],
  ways: [{ heading: "Ways to make a number", text: "A number can be made in many ways: different pairs of numbers add up to it. Count on from the first number of a pair to see what it makes." }, PARTS, ex("Twelve: 6 + 6, 10 + 2 and 7 + 5 all make **12**.")],
  addTwo: [ADD(10), SENT, exAdd],
  model: [ADD(10), STORY, SENT, { heading: "Which model matches?", text: "A picture that shows 12 + 3 has 12 things in its first group and 3 in its second group." }, exAdd],
};

/** The chapters of Topic 6, in course order. */
export const CHAPTERS: GkChapter[] = [
  { id: "gk-6.1.1", intro: I6.cubes(10), quiz: T6.cubes(10) },
  { id: "gk-6.1.2", intro: I6.cubes(5), quiz: T6.cubes(5) },
  { id: "gk-6.2.1", intro: I6.trainWords(10), quiz: T6.trainWords(10) },
  { id: "gk-6.2.2", intro: I6.trainWords(5), quiz: T6.trainWords(5) },
  { id: "gk-6.3.1", intro: I6.takeApart, quiz: T6.takeApart },
  { id: "gk-6.4.1", intro: I6.pictures, quiz: T6.pictures },
  { id: "gk-6.4.2", intro: I6.pictures, quiz: T6.cubesAdd },
  { id: "gk-6.4.3", intro: I6.sentences, quiz: T6.sentencePictures },
  { id: "gk-6.4.4", intro: I6.sentences, quiz: T6.trainSentences },
  { id: "gk-6.4.5", intro: I6.sentences, quiz: T6.modelShows },
  { id: "gk-6.4.6", intro: I6.words, quiz: T6.words },
  { id: "gk-6.4.7", intro: I6.takeApart, quiz: T6.takeApartSentences },
  { id: "gk-6.5.1", intro: I6.stories, quiz: T6.storyPictures },
  { id: "gk-6.5.2", intro: I6.stories, quiz: T6.storySentencePictures },
  { id: "gk-6.5.3", intro: I6.stories, quiz: T6.addTo },
  { id: "gk-6.6.1", intro: I6.stories, quiz: T6.putTogether },
  { id: "gk-6.7.1", intro: I6.ways, quiz: T6.ways },
  { id: "gk-6.7.2", intro: I6.ways, quiz: T6.differentWays },
  { id: "gk-6.7.3", intro: I6.addTwo, quiz: T6.addTwo },
  { id: "gk-6.8.1", intro: I6.stories, quiz: T6.trainProblems },
  { id: "gk-6.8.2", intro: I6.stories, quiz: T6.modelWrite },
  { id: "gk-6.8.3", intro: I6.model, quiz: T6.whichModel },
  { id: "gk-6.8.4", intro: I6.stories, quiz: T6.wordProblems },
];
