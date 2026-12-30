// Math mode M9, Kindergarten Topic 8 (split from src/math/gk.ts, audit T2: one file per Topic).
// ==== Topic 8: More Addition and Subtraction ====
import type { IntroPart, Level, Question } from "../course";
import type { Thing } from "../../render/art-count";
import { ex, four, type GkChapter, int, make, pick, type Rnd } from "./shared";
import { emptyBoxes, fillTen, pairMakes, partOf, ten, TENF } from "./t03";
import { ADD, addendBlank, addToStory, exAdd, I6, lp, PARTS, putTogetherStory, SENT, sentencePick, six, STORY, STORY_PICS, storyQ, sumBlank, sumPic, takeApart, train2, wayPick } from "./t06";
import { awayPic, CROSS, diffBlank, exSub, I7, MINUS, partBlank, sk, STORY7, storySub, SUB, SUBSENT, takeApartStory, takeFromStory, wholeBlank } from "./t07";

/** A split of a whole number into two parts (each at least 1). */
const splitN = (rnd: Rnd, whole: number): [number, number] => { const a = int(rnd, 1, whole - 1); return [a, whole - a]; };
/** "Take apart N" chapters: easy takes apart a cube train or says "N is a and ___"; medium completes a + ___ = N or picks the
 * sentence of a train; hard picks a way to make N. `wholes`: the numbers of the chapter. */
const takeApartN = (wholes: number[]) => (rnd: Rnd): Question[] => six((i, level) => {
  const N = wholes[i % wholes.length], [a, b] = splitN(rnd, N);
  return [() => takeApart(rnd, level, a, b), () => partOf(rnd, level, N, a), () => addendBlank(rnd, level, a, N),
    () => sentencePick(rnd, level, "Which addition sentence shows how the train is taken apart?", a, b, { pic: train2(rnd, a, b) }),
    () => wayPick(rnd, level, N), () => pairMakes(rnd, level, N)][i]();
});
/** "3 + 4 = 7, so 7 − 4 = ___" / "7 − 3 = 4, so 4 + ___ = 7" (with the cube train of the two parts). */
export function related(rnd: Rnd, level: Level, a: number, b: number, form: 0 | 1, withPic: boolean, hi = 10): Question {
  const s = a + b, opts = four(rnd, a, 0, hi);
  const question = form ? `${s} ${MINUS} ${a} = ${b}, so ${b} + ___ = ${s}` : `${a} + ${b} = ${s}, so ${s} ${MINUS} ${b} = ___`;
  return make(level, question, String(a), opts.filter((o) => o !== a).map((o) => [String(o),
    o === s ? `${s} is the whole. The parts are ${a} and ${b}.` : o === b ? `${b} is the other part. The two parts are ${a} and ${b}, and together they make ${s}.` : `${o} is not one of the parts: ${o} + ${b} = ${o + b}, not ${s}.`]),
  `${a}. ${a} and ${b} make ${s}, so ${form ? `${b} + ${a} = ${s}` : `${s} ${MINUS} ${b} = ${a}`}: the same three numbers.`, { shuffle: true, ...(withPic ? { pic: train2(rnd, a, b) } : {}) });
}
/** An addition or a subtraction (a story or a sentence) by turns. */
const mixed2 = (rnd: Rnd, i: number, level: Level, max: 5 | 10, kind: "sentence" | "story" | "picture") => {
  const add = i % 2 === 0;
  if (add) { const [a, b] = lp(rnd, i, max, kind === "picture");
    if (kind === "sentence") return sumBlank(rnd, level, a, b);
    if (kind === "story") return storyQ(rnd, level, i % 4 ? putTogetherStory(rnd, a, b) : addToStory(rnd, a, b), a, b);
    const t = pick(rnd, STORY_PICS); return storyQ(rnd, level, addToStory(rnd, a, b, t), a, b, { pic: sumPic(t, a, b) }); }
  const [n, k] = sk(rnd, i, max);
  if (kind === "sentence") return diffBlank(rnd, level, n, k);
  if (kind === "story") return storySub(rnd, level, i % 4 === 1 ? takeApartStory(rnd, n, k) : takeFromStory(rnd, n, k), n, k);
  const t = pick(rnd, STORY_PICS); return storySub(rnd, level, takeFromStory(rnd, n, k, t), n, k, { pic: awayPic(t, n, k) });
};
/** "___ + 3 = 10" and "10 = ___ + 3" / "10 = 3 + ___": the sentence of a whole turned around (Lesson 8-10). */
function turned(rnd: Rnd, level: Level, a: number, s: number, form: 0 | 1 | 2): Question {
  const b = s - a, opts = four(rnd, b, 0, 10);
  return make(level, form === 0 ? `___ + ${a} = ${s}` : form === 1 ? `${s} = ${a} + ___` : `${s} = ___ + ${a}`, String(b), opts.filter((o) => o !== b).map((o) => [String(o),
    o === s ? `${s} is the whole. Find the part that goes with ${a} to make ${s}.` : `${o} + ${a} = ${o + a}, not ${s}.`]), `${b}. ${b} + ${a} = ${s}.`, { shuffle: true });
}
const T8 = {
  apart5: takeApartN([5]),
  apartTo5: takeApartN([3, 4, 5, 4, 5, 5]),
  make5: (rnd: Rnd): Question[] => six((i, level) => { const [a, b] = lp(rnd, i, 5), pic = i < 4 ? train2(rnd, a, b) : undefined; return i % 3 === 0 ? sumBlank(rnd, level, a, b, pic) : i % 3 === 1 ? addendBlank(rnd, level, a, a + b, pic) : wayPick(rnd, level, Math.max(3, a + b)); }),
  related: (rnd: Rnd): Question[] => six((i, level) => related(rnd, level, ...lp(rnd, i), (i % 2) as 0 | 1, i < 4)),
  storiesPictures: (rnd: Rnd): Question[] => six((i, level) => mixed2(rnd, i, level, 10, "picture")),
  stories: (rnd: Rnd): Question[] => six((i, level) => mixed2(rnd, i, level, 10, "story")),
  addSub10: (rnd: Rnd): Question[] => six((i, level) => mixed2(rnd, i, level, 10, "sentence")),
  // Lesson 8-4 (numbers up to 5): the easy and medium questions show their numbers in a picture, so no chapter repeats a chapter up to 10
  addSub5: (rnd: Rnd): Question[] => six((i, level) => { const t = pick(rnd, ["coin", "mooncake"] as Thing[]);
    if (i % 2 === 0) { const [a, b] = lp(rnd, i, 5); return sumBlank(rnd, level, a, b, i < 4 ? sumPic(t, a, b) : undefined); }
    const [n, k] = sk(rnd, i, 5); return diffBlank(rnd, level, n, k, i < 4 ? awayPic(t, n, k) : undefined); }),
  add5: (rnd: Rnd): Question[] => six((i, level) => { const [a, b] = lp(rnd, i, 5); const pic = i < 4 ? sumPic(pick(rnd, ["lantern", "star"] as Thing[]), a, b) : undefined; return i % 3 === 2 ? addendBlank(rnd, level, a, a + b) : sumBlank(rnd, level, a, b, pic); }),
  sub5: (rnd: Rnd): Question[] => six((i, level) => { const [n, k] = sk(rnd, i, 5); const pic = i < 4 ? awayPic(pick(rnd, ["lantern", "star"] as Thing[]), n, k) : undefined; return i % 3 === 2 ? partBlank(rnd, level, n, k, pic) : diffBlank(rnd, level, n, k, pic); }),
  completeAdd: (max: 5 | 10) => (rnd: Rnd): Question[] => six((i, level) => { const [a, b] = lp(rnd, i, max); return i === 5 ? partOf(rnd, level, a + b, a) : addendBlank(rnd, level, i % 2 ? b : a, a + b); }),
  completeSub5: (rnd: Rnd): Question[] => six((i, level) => { const [n, k] = sk(rnd, i, 5); const pic = i < 4 ? awayPic(pick(rnd, ["coin", "heart"] as Thing[]), n, k) : undefined; return i % 2 ? wholeBlank(rnd, level, n, k, 10, pic) : partBlank(rnd, level, n, k, pic); }),
  apart67: takeApartN([6, 7]),
  apart6: takeApartN([6]),
  apart7: takeApartN([7]),
  apart89: takeApartN([8, 9]),
  apartTo9: takeApartN([5, 6, 7, 8, 9, 9]),
  apart8: takeApartN([8]),
  apart9: takeApartN([9]),
  apart10Cubes: (rnd: Rnd): Question[] => six((i, level) => { const [a, b] = splitN(rnd, 10);
    return i < 2 ? takeApart(rnd, level, a, b) : i < 4 ? sentencePick(rnd, level, "Which addition sentence shows how the train is taken apart?", a, b, { pic: train2(rnd, a, b) }) : i === 4 ? partOf(rnd, level, 10, a) : addendBlank(rnd, level, a, 10, train2(rnd, a, b)); }),
  apart10: takeApartN([10]),
  make10: (rnd: Rnd): Question[] => six((i, level) => { const [a, b] = lp(rnd, i); return i % 3 === 0 ? sumBlank(rnd, level, a, b) : i % 3 === 1 ? addendBlank(rnd, level, a, a + b) : wayPick(rnd, level, Math.max(3, a + b)); }),
  frames10: (rnd: Rnd): Question[] => six((i, level) => { const n = i < 2 ? int(rnd, 6, 9) : i < 4 ? int(rnd, 3, 8) : int(rnd, 1, 9);
    return i === 1 || i === 3 ? emptyBoxes(rnd, level, pick(rnd, ["coin", "star", "mooncake"] as Thing[]), n) : fillTen(rnd, level, pick(rnd, ["lantern", "coin", "mooncake"] as Thing[]), n, i < 4, i >= 2); }),
  models10: (rnd: Rnd): Question[] => six((i, level) => { const a = i < 2 ? int(rnd, 6, 9) : i < 4 ? int(rnd, 3, 8) : int(rnd, 1, 9);
    return addendBlank(rnd, level, a, 10, i >= 4 ? undefined : ten(rnd, pick(rnd, ["lantern", "coin", "mooncake", "star"] as Thing[]), a, i >= 2)); }),
  complete10: (rnd: Rnd): Question[] => six((i, level) => { const a = i < 2 ? int(rnd, 6, 9) : i < 4 ? int(rnd, 3, 8) : int(rnd, 1, 9); return i === 0 ? addendBlank(rnd, level, a, 10) : i === 4 ? partOf(rnd, level, 10, a) : turned(rnd, level, a, 10, ([0, 0, 1, 2, 0, 2] as const)[i]); }),
};
export const FACTS: IntroPart = { heading: "Related facts", text: "Addition and subtraction use the same three numbers: two parts and the whole. If the parts make the whole, then the whole take away one part leaves the other part." };
export const TEN: IntroPart = { heading: "Making 10", text: "Two parts that make 10 fill a ten frame: the full boxes are one part and the empty boxes are the other. To find the missing part, count on from the part you know until you reach ten." };
const exApart = ex("Twelve is 10 and 2, 9 and 3, or 6 and 6: these are **ways to take apart** twelve.");
const I8 = {
  apart: [PARTS, SENT, { heading: "Ways to make a number", text: "A number can be taken apart in many ways, and every pair of parts adds up to it again. Count on from one part to see what a pair makes." }, exApart],
  make: [ADD(10), SENT, { heading: "A missing part", text: "In 12 + ___ = 15, count on from 12 until you reach 15: how many numbers you count on is the missing part." }, ex("12 = 9 + ___: count on from nine, ten, eleven, twelve. That is **3** numbers.")],
  related: [FACTS, SENT, SUBSENT, ex("8 + 4 = 12, so 12 − 4 = **8** and 12 − 8 = 4.")],
  stories: [STORY, STORY7, { heading: "Add or subtract?", text: "If things are added or put together, add. If things are taken away, given away or are the other kind, subtract." }, exAdd],
  addSub: [ADD(10), SUB, { heading: "+ or −", text: "Look at the sign: + means put together, − means take away." }, exSub],
  complete: [SENT, SUBSENT, { heading: "A missing number", text: "Find the number that makes the sentence true: count on to find a missing part of an addition, count back to find what a subtraction leaves." }, ex("12 = 9 + ___: count on from nine to twelve, ten, eleven, twelve: **3**.")],
  ten: [TEN, SENT, TENF, ex("A box for 12 eggs holds 9: count on from nine to twelve, so **3** more fill it.")],
};

/** An introduction whose sums go up to 5, not 10. */
const to5 = (l: IntroPart[]) => l.map((p) => (p === l[0] ? ADD(5) : p));
/** The chapters of Topic 8, in course order. */
export const CHAPTERS: GkChapter[] = [
  { id: "gk-8.1.1", intro: I8.apart, quiz: T8.apart5 },
  { id: "gk-8.1.2", intro: I8.apart, quiz: T8.apartTo5 },
  { id: "gk-8.1.3", intro: to5(I8.make), quiz: T8.make5 },
  { id: "gk-8.2.1", intro: I8.related, quiz: T8.related },
  { id: "gk-8.3.1", intro: I8.stories, quiz: T8.storiesPictures },
  { id: "gk-8.3.2", intro: I8.stories, quiz: T8.stories },
  { id: "gk-8.3.3", intro: I8.addSub, quiz: T8.addSub10 },
  { id: "gk-8.4.1", intro: [...to5(I8.addSub).slice(0, 3), CROSS, exSub], quiz: T8.addSub5 },
  { id: "gk-8.4.2", intro: to5(I6.addTwo), quiz: T8.add5 },
  { id: "gk-8.4.3", intro: I7.away, quiz: T8.sub5 },
  { id: "gk-8.4.4", intro: I8.complete, quiz: T8.completeAdd(5) },
  { id: "gk-8.4.5", intro: [...I8.complete.slice(0, -1), CROSS, I8.complete[I8.complete.length - 1]], quiz: T8.completeSub5 },
  { id: "gk-8.5.1", intro: I8.apart, quiz: T8.apart67 },
  { id: "gk-8.5.2", intro: I8.apart, quiz: T8.apart6 },
  { id: "gk-8.5.3", intro: I8.apart, quiz: T8.apart7 },
  { id: "gk-8.6.1", intro: I8.apart, quiz: T8.apart89 },
  { id: "gk-8.6.2", intro: I8.apart, quiz: T8.apartTo9 },
  { id: "gk-8.6.3", intro: I8.apart, quiz: T8.apart8 },
  { id: "gk-8.6.4", intro: I8.apart, quiz: T8.apart9 },
  { id: "gk-8.7.1", intro: I8.apart, quiz: T8.apart10Cubes },
  { id: "gk-8.8.1", intro: I8.apart, quiz: T8.apart10 },
  { id: "gk-8.8.2", intro: I8.make, quiz: T8.make10 },
  { id: "gk-8.9.1", intro: I8.ten, quiz: T8.frames10 },
  { id: "gk-8.10.1", intro: I8.ten, quiz: T8.models10 },
  { id: "gk-8.10.2", intro: I8.ten, quiz: T8.complete10 },
  { id: "gk-8.10.3", intro: I8.complete, quiz: T8.completeAdd(10) },
];
