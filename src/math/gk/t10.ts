// Math mode M9, Kindergarten Topic 10 (split from src/math/gk.ts, audit T2: one file per Topic).
// ==== Topic 10: Compose and Decompose Numbers 11 to 19 ====
import type { CountPic, Thing } from "../../render/art-count";
import type { IntroPart, Level, Question } from "../course";
import { cap, ex, four, type GkChapter, int, make, many, pick, type Rnd, shuffled } from "./shared";
import { type Opt, pickOne } from "./t05";
import { addendBlank, onFrom } from "./t06";
import { chartPic, n9, type R9, tens, trains } from "./t09";

/** Two ten frames with `top` things on the top frame and `bottom` on the bottom one (models of 10 + k). */
const framesTB = (rnd: Rnd, t: Thing, top: number, bottom: number, anyBoxes = false): CountPic => {
  const lower: (Thing | null)[] = [...many(bottom, t), ...many(10 - bottom, null)];
  return { kind: "frame", cells: [...many(top, t), ...many(10 - top, null), ...(anyBoxes ? shuffled(rnd, lower) : lower)] };
};
/** The model of a teen number n: two ten frames (the top one full) or two trains (10 and the rest). */
const model = (rnd: Rnd, n: number, kind: "frames" | "trains"): CountPic => (kind === "frames" ? tens(rnd, pick(rnd, ["coin", "mooncake", "star"] as Thing[]), n, rnd() < 0.5, true) : trains(rnd, n, true));
const MODEL = (kind: "frames" | "trains") => (kind === "frames" ? "the full ten frame" : "the train of 10");
/** An addition sentence: "10 + 4 = 14" (make) or "14 = 10 + 4" (take apart). */
type Form = "make" | "apart";
const sent = (form: Form, a: number, b: number, c: number) => (form === "make" ? `${a} + ${b} = ${c}` : `${c} = ${a} + ${b}`);
/** "10 + 4 = ___" (with its model, or not). */
function teenSum(rnd: Rnd, level: Level, k: number, pic?: CountPic): Question {
  const n = 10 + k, opts = four(rnd, n, 8, 20);
  return make(level, `10 + ${k} = ___`, String(n), opts.filter((o) => o !== n).map((o) => [String(o), o === 10 ? `10 is only the ten. Add the ${k} too: count on from ten, ${onFrom(10, k)}.`
    : o === n - 1 ? `${o} is one too few: ten was said again as the first count. Start with the next number: count on from ten, ${onFrom(10, k)}.` : o === n + 1 ? `${o} is one too many: say one number for each of the ${k}: count on from ten, ${onFrom(10, k)}.`
    : `10 and ${k} make ${n}: ${o} is ${Math.abs(o - n)} too ${o > n ? "many" : "few"}. Count on from ten, ${onFrom(10, k)}.`]), `${n}. Ten and ${k} more make ${n}: count on from ten, ${onFrom(10, k)}.`, pic ? { pic } : {});
}
/** "14 = 10 + ___" */
function apartBlank(rnd: Rnd, level: Level, k: number, pic?: CountPic): Question {
  const n = 10 + k, opts = four(rnd, k, 0, 10);
  return make(level, `${n} = 10 + ___`, String(k), opts.filter((o) => o !== k).map((o) => [String(o), o === 10 ? `10 is the ten. Find the ones that go with it: count on from ten to ${n}.` : `10 + ${o} = ${10 + o}, not ${n}.`]),
    `${k}. ${n} is ten and ${k} more: count on from ten to ${n}, ${onFrom(10, k)}. That is ${k} ${k === 1 ? "number" : "numbers"}.`, { shuffle: true, ...(pic ? { pic } : {}) });
}
/** "___ + 4 = 14" or "14 = ___ + 4": the missing ten (1 among the answers: the 1 of 14 stands for a ten). */
function tenBlank(_rnd: Rnd, level: Level, k: number, form: Form): Question {
  const n = 10 + k;
  return make(level, form === "make" ? `___ + ${k} = ${n}` : `${n} = ___ + ${k}`, "10", [1, 9, 11].map((o) => [String(o), o === 1 ? `1 + ${k} = ${1 + k}, not ${n}. The 1 in ${n} stands for a ten: 10.` : `${o} + ${k} = ${o + k}, not ${n}.`]),
    `10. ${n} is a ten and ${k} more: ${sent(form, 10, k, n)}.`, { shuffle: true });
}
/** The ten comes second: "4 + 10 = ___", "4 + ___ = 14", "14 = 4 + ___" (gk-10.6.4: the same facts turned around). */
function tenLast(rnd: Rnd, level: Level, k: number, form: "sum" | "make" | "apart"): Question {
  const n = 10 + k, s = `${k} + 10 = ${n}`;
  if (form === "sum") return make(level, `${k} + 10 = ___`, String(n), four(rnd, n, 8, 20).filter((o) => o !== n).map((o) => [String(o), o === 10 ? `10 is only the ten. Add the ${k} too.` : `10 and ${k} make ${n}, not ${o}.`]), `${n}. The order does not matter: ${k} + 10 is the same as 10 + ${k}.`);
  return make(level, form === "make" ? `${k} + ___ = ${n}` : `${n} = ${k} + ___`, "10", [1, 9, 11].map((o) => [String(o), o === 1 ? `${k} + 1 = ${1 + k}, not ${n}. The 1 in ${n} stands for a ten: 10.` : `${k} + ${o} = ${o + k}, not ${n}.`]), `10. ${s}: ${n} is a ten and ${k} more.`, { shuffle: true });
}
/** "Which addition sentence makes 16?" / "Which addition sentence shows how to take apart 16?": one true sentence, three false. */
function teenSentence(rnd: Rnd, level: Level, k: number, form: Form): Question {
  const n = 10 + k, right = sent(form, 10, k, n);
  const cand: [number, number, number][] = [[10, k - 1, n], [10, k + 1, n], [1, k, n], [10, k, n + 1], [10, k, n - 1]];
  const wrong = shuffled(rnd, cand.filter(([, b, c]) => b >= 1 && b <= 9 && c <= 20)).slice(0, 3).map(([a, b, c]) => [sent(form, a, b, c), a === 1 ? `The 1 in ${n} stands for a ten, not 1: ${right}.` : `${a} + ${b} makes ${a + b}, not ${c}.`] as [string, string]);
  return make(level, form === "make" ? `Which addition sentence makes ${n}?` : `Which addition sentence shows how to take apart ${n}?`, right, wrong, `${right}. ${n} is a ten and ${k} more.`);
}
/** "Which addition sentence matches the model?": the model's own parts, 10 and k. */
function modelSentence(rnd: Rnd, level: Level, k: number, kind: "frames" | "trains", form: Form): Question {
  const n = 10 + k, right = sent(form, 10, k, n);
  const cand: [number, number, number][] = [[10, k + 1, n + 1], [10, k - 1, n - 1], [10, k, n + 1], [10, k, n - 1], [1, k, n]];
  const wrong = shuffled(rnd, cand.filter(([, b, c]) => b >= 1 && b <= 9 && c <= 20 && c >= 11)).slice(0, 3).map(([a, b, c]) => [sent(form, a, b, c),
    a === 1 ? `${cap(MODEL(kind))} is 10, not 1: ${right}.` : a + b !== c ? `${a} + ${b} makes ${a + b}, not ${c}.` : `${sent(form, a, b, c)} is true, but the model shows 10 and ${k}.`] as [string, string]);
  return make(level, form === "make" ? "Which addition sentence matches the model?" : "Which addition sentence shows how the model is taken apart?", right, wrong,
    `${right}. ${cap(MODEL(kind))} is 10, and ${k} more make ${n}.`, { pic: model(rnd, n, kind) });
}
/** "Which model shows 10 + 4?": two ten frames as the answers. */
function tenModelPick(rnd: Rnd, level: Level, k: number): Question {
  const t = pick(rnd, ["coin", "mooncake", "star"] as Thing[]), lab = (a: number, b: number) => `${a} and ${b}`;
  const opts: Opt[] = [{ label: lab(10, k), pic: framesTB(rnd, t, 10, k), ok: true, why: `The top ten frame is full: 10, and the other one has ${k}: 10 + ${k}.` }];
  for (const [a, b] of shuffled(rnd, [[10, k + 1], [10, k - 1], [9, k + 1], [10, k + 2], [10, k - 2], [9, k]] as [number, number][])) {
    if (opts.length === 4) break;
    if (b < 1 || b > 10 || (a === 9 && b === 10) || opts.some((o) => o.label === lab(a, b))) continue; // 9 and a full frame is also a ten and 9: never two right answers
    opts.push({ label: lab(a, b), pic: framesTB(rnd, t, a, b), ok: false, why: a === 9 ? `The top ten frame has only 9: this model shows 9 + ${b}, not 10 + ${k}.` : `This model shows 10 and ${b}: 10 + ${b}, not 10 + ${k}.` });
  }
  return pickOne(rnd, level, `Which model shows 10 + ${k}?`, opts);
}
/** "What number is ten more than the shaded number?" (the box right below it on the chart). */
export function chartTenMore(_rnd: Rnd, level: Level, s: number, to = 20): Question {
  const n = s + 10;
  return make(level, "What number is ten more than the shaded number?", String(n), [s + 1, s + 9, ...(s + 11 <= to ? [s + 11] : [s + 8])].map((o) => [String(o),
    o === s + 1 ? `${o} is one more: the next box. Ten more is the box right below the shaded one.` : `${o} is not right below ${s}. Ten more is the box right below the shaded one, in the same column.`]),
  `${n}. The shaded number is ${s}; the box right below it holds ${n}, ten more: ${s} + 10 = ${n}.`, { pic: chartPic([], [s], to), shuffle: true });
}
/** "What is ten more than 7?" / "Ten more than ___ is 17." */
function tenMoreNum(_rnd: Rnd, level: Level, s: number, find: boolean, hi = 20): Question {
  const n = s + 10;
  if (find) return make(level, `Ten more than ___ is ${n}.`, String(s), [s - 1, s + 1, n].filter((o) => o >= 0).slice(0, 3).concat(s - 1 < 0 ? [s + 2] : []).map((o) => [String(o),
    o === n ? `${n} is the number itself. Find the number that is ten less: take away the ten.` : `Ten more than ${o} is ${o + 10}, not ${n}.`]), `${s}. ${s} + 10 = ${n}: ${n} is a ten and ${s} more.`, { shuffle: true });
  return make(level, `What is ten more than ${s}?`, String(n), [s + 1, s + 9, s + 11 <= hi ? s + 11 : s + 8].map((o) => [String(o),
    o === s + 1 ? `${o} is one more than ${s}. Ten more adds a whole ten.` : `${o} is ${o - s} more than ${s}, not ten more.`]), `${n}. ${s} + 10 = ${n}: a ten and ${s} more.`, { shuffle: true });
}

/** The teen numbers of a chapter: 11 to 13, 14 to 16, or 11 to 19 (growing with the level). The ones (k) are returned. */
const ks = (rnd: Rnd, r: R9, level: Level) => n9(rnd, r, level).map((n) => n - 10) as [number, number];
const T10 = {
  make: (r: R9) => (rnd: Rnd): Question[] => {
    const [e1, e2] = ks(rnd, r, "easy"), [m1, m2] = ks(rnd, r, "medium"), [h1, h2] = ks(rnd, r, "hard");
    return [teenSum(rnd, "easy", e1, model(rnd, 10 + e1, "frames")), teenSum(rnd, "easy", e2, model(rnd, 10 + e2, "trains")), modelSentence(rnd, "medium", m1, "frames", "make"),
      { ...addendBlank(rnd, "medium", 10, 10 + m2), pic: model(rnd, 10 + m2, "frames") }, tenModelPick(rnd, "hard", h1), modelSentence(rnd, "hard", h2, "trains", "make")];
  },
  makeSentences: (rnd: Rnd): Question[] => {
    const r = { lo: 11, hi: 19 }, [e1, e2] = ks(rnd, r, "easy"), [m1, m2] = ks(rnd, r, "medium"), [h1, h2] = ks(rnd, r, "hard");
    return [teenSum(rnd, "easy", e1), teenSum(rnd, "easy", e2), addendBlank(rnd, "medium", 10, 10 + m1), tenBlank(rnd, "medium", m2, "make"), teenSentence(rnd, "hard", h1, "make"), tenBlank(rnd, "hard", h2, "make")];
  },
  apart: (r: R9) => (rnd: Rnd): Question[] => {
    const [e1, e2] = ks(rnd, r, "easy"), [m1, m2] = ks(rnd, r, "medium"), [h1, h2] = ks(rnd, r, "hard");
    return [apartBlank(rnd, "easy", e1, model(rnd, 10 + e1, "frames")), apartBlank(rnd, "easy", e2, model(rnd, 10 + e2, "trains")), modelSentence(rnd, "medium", m1, "frames", "apart"),
      { ...tenBlank(rnd, "medium", m2, "apart"), pic: model(rnd, 10 + m2, "trains") }, tenModelPick(rnd, "hard", h1), modelSentence(rnd, "hard", h2, "trains", "apart")];
  },
  apartSentences: (rnd: Rnd): Question[] => {
    const r = { lo: 11, hi: 19 }, [e1, e2] = ks(rnd, r, "easy"), [m1, m2] = ks(rnd, r, "medium"), [h1, h2] = ks(rnd, r, "hard");
    return [apartBlank(rnd, "easy", e1), apartBlank(rnd, "easy", e2), tenBlank(rnd, "medium", m1, "apart"), teenSentence(rnd, "medium", m2, "apart"), teenSentence(rnd, "hard", h1, "apart"), apartBlank(rnd, "hard", h2)];
  },
  bothModels: (rnd: Rnd): Question[] => {
    const r = { lo: 11, hi: 19 }, [e1, e2] = ks(rnd, r, "easy"), [m1, m2] = ks(rnd, r, "medium"), [h1, h2] = ks(rnd, r, "hard");
    return [teenSum(rnd, "easy", e1, model(rnd, 10 + e1, "trains")), apartBlank(rnd, "easy", e2, model(rnd, 10 + e2, "frames")), modelSentence(rnd, "medium", m1, "trains", "make"),
      modelSentence(rnd, "medium", m2, "frames", "apart"), tenModelPick(rnd, "hard", h1), modelSentence(rnd, "hard", h2, pick(rnd, ["frames", "trains"] as const), pick(rnd, ["make", "apart"] as const))];
  },
  both: (rnd: Rnd): Question[] => {
    const r = { lo: 11, hi: 19 }, [e1, e2] = ks(rnd, r, "easy"), [m1, m2] = ks(rnd, r, "medium"), [h1, h2] = ks(rnd, r, "hard");
    return [tenLast(rnd, "easy", e1, "sum"), apartBlank(rnd, "easy", e2), tenLast(rnd, "medium", m1, "make"), tenLast(rnd, "medium", m2, "apart"), teenSentence(rnd, "hard", h1, "make"), teenSentence(rnd, "hard", h2, "apart")];
  },
  tenMore: (rnd: Rnd): Question[] => [chartTenMore(rnd, "easy", int(rnd, 1, 5)), chartTenMore(rnd, "easy", int(rnd, 6, 10)), tenMoreNum(rnd, "medium", int(rnd, 1, 9), false),
    chartTenMore(rnd, "medium", int(rnd, 1, 10)), tenMoreNum(rnd, "hard", int(rnd, 1, 9), true), tenMoreNum(rnd, "hard", int(rnd, 2, 10), false)],
};
const TEENS10: IntroPart = { heading: "Teen numbers", text: "The numbers from 11 to 19 are a ten and some more. In 14, the 1 stands for one ten and the 4 for 4 more." };
const MODELS10: IntroPart = { heading: "Models", text: "On two ten frames, the full top frame is 10 and the other frame shows the more. In two cube trains, the train of 10 is the ten and the other train the more." };
const SENT10: IntroPart = { heading: "Addition sentences", text: "10 + 10 = 20 says that a ten and 10 more make 20. The same numbers taken apart: 20 = 10 + 10. To find a missing part, count on from ten." };
const exTwenty = ex("A full ten frame and another full ten frame: 10 + 10 = **20**, and taken apart, 20 = 10 + 10.");
const I10 = {
  make: [TEENS10, MODELS10, { heading: "Making a teen number", text: "Put a ten and some more together: count on from ten, one number for each thing of the more." }, SENT10, exTwenty],
  makeSentences: [TEENS10, { heading: "Making a teen number", text: "A ten and some more make a teen number: count on from ten, one number for each one of the more." }, SENT10, exTwenty],
  apart: [TEENS10, MODELS10, { heading: "Taking apart a teen number", text: "A teen number comes apart into a ten and some more. Count the more after the full ten." }, SENT10, exTwenty],
  apartSentences: [TEENS10, { heading: "Taking apart a teen number", text: "A teen number comes apart into a ten and some more: count on from ten to the number to find the more." }, SENT10, exTwenty],
  both: [TEENS10, MODELS10, SENT10, exTwenty],
  tenMore: [{ heading: "Ten more", text: "Ten more than a number is that number and a whole ten: 3 and ten more make 13. On the chart, one more is the next box, and ten more is the box right below, in the same column." }, ex("On a longer chart, ten more than 20 is right below it: **30**.")],
};

/** The chapters of Topic 10, in course order. */
export const CHAPTERS: GkChapter[] = [
  { id: "gk-10.1.1", intro: I10.make, quiz: T10.make({ lo: 11, hi: 13 }) },
  { id: "gk-10.2.1", intro: I10.make, quiz: T10.make({ lo: 14, hi: 16 }) },
  { id: "gk-10.3.1", intro: I10.make, quiz: T10.make({ lo: 11, hi: 19 }) },
  { id: "gk-10.3.2", intro: I10.makeSentences, quiz: T10.makeSentences },
  { id: "gk-10.4.1", intro: I10.apart, quiz: T10.apart({ lo: 11, hi: 13 }) },
  { id: "gk-10.5.1", intro: I10.apart, quiz: T10.apart({ lo: 14, hi: 16 }) },
  { id: "gk-10.6.1", intro: I10.apart, quiz: T10.apart({ lo: 11, hi: 19 }) },
  { id: "gk-10.6.2", intro: I10.apartSentences, quiz: T10.apartSentences },
  { id: "gk-10.6.3", intro: I10.both, quiz: T10.bothModels },
  { id: "gk-10.6.4", intro: [...I10.both.slice(0, -1), { heading: "The ten can come second", text: "The order does not matter when you add: the ten can come first or last. The number is the same." }, I10.both[I10.both.length - 1]], quiz: T10.both },
  { id: "gk-10.7.1", intro: I10.tenMore, quiz: T10.tenMore },
];
