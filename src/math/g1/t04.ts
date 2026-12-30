// Math mode M9, Grade 1 Topic 4 (split from src/math/g1.ts, audit T2: one file per Topic).
// ==== Topic 4: Subtraction Facts to 20: Use Strategies ====
import { awayPic, CROSS, diffBlank, ex, four, type GkChapter, int, make, MINUS, onFrom, partBlank, pick, related, type Rnd, shuffled, six, STORY_PICS, STORY7, storyQ, storySentenceSub, storySub, SUB, subQ, SUBSENT, thinkAdd, wholeBlank, NAMES } from "../gk";
import type { CountPic, Thing } from "../../render/art-count";
import type { IntroPart, Level, Question } from "../course";
import { addStory, apartStory, C, countOnParts20, FAMILY, frames20, fromStory, helpAdd, hopsPic, leftDiff, leftWhole, LINE_SENT, lineLand, lineSentence, lp20, NOTWAY, relSubPick, SENT1, STORIES1, THINK, togetherStory, trueSides, wayNotSub } from "./shared";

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

/** "8 plus a number makes 14. Which subtraction finds the number?" */
function findPart(rnd: Rnd, level: Level, n: number, k: number): Question {
  const r = n - k, why = `The whole is ${n} and the part you know is ${k}: ${n} ${MINUS} ${k} = ${r}, and ${k} + ${r} = ${n}.`;
  return make(level, `${k} plus a number makes ${n}. Which subtraction finds the number?`, `${n} ${MINUS} ${k}`, shuffled(rnd, [
    ...(r !== k ? [[`${n} ${MINUS} ${r}`, `${n} ${MINUS} ${r} = ${k}: that is the part you know. ${why}`]] : [[`${n} ${MINUS} ${k + 1}`, `${k + 1} is not the part you know. ${why}`]]),
    [`${n + 1} ${MINUS} ${k}`, `The whole is ${n}, not ${n + 1}. ${why}`], [`${n - 1} ${MINUS} ${k}`, `The whole is ${n}, not ${n - 1}. ${why}`]] as [string, string][]), `${n} ${MINUS} ${k}. ${why}`);
}
/** "Kai has 14 coins in two bags. 8 are in the first bag. How many are in the second bag?" */
function twoBags(rnd: Rnd, level: Level, n: number, k: number): Question {
  const r = n - k, N = pick(rnd, NAMES), x = pick(rnd, ["coins", "marbles", "shells", "beads"]), why = `${k} and ${r} make ${n}, so ${n} ${MINUS} ${k} = ${r}.`;
  return make(level, `${N} has ${n} ${x} in two bags. ${k} are in the first bag. How many are in the second bag?`, String(r), four(rnd, r, 1, 20).filter((o) => o !== r).map((o) => [String(o), o === k ? `That is the first bag. ${why}` : `${k} and ${o} make ${k + o}, not ${n}. ${why}`]), `${r}. ${why}`, { shuffle: true });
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
  useAdd20: (rnd: Rnd): Question[] => six((i, level) => { const [n, k] = sk20(rnd, i); return i % 3 === 0 ? findPart(rnd, level, n, k) : i % 3 === 1 ? twoBags(rnd, level, n, k) : related(rnd, level, n - k, k, 0, false, 20); }),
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
  useAdd20: [{ heading: "Adding tells about subtracting", text: "If you know that two parts make a whole, you know two subtractions: the whole minus one part leaves the other part. So a missing part is the whole minus the part you know. You can also start with the part you know and find what goes with it to make the whole." }, ex("A tray has 25 cups, and 13 are full. 13 and 12 make 25, so 25 − 13 = 12: **12 cups** are empty.")],
  relate20: [FAMILY, SENT1, SUBSENT, exFamily],
  subFacts20: [SUB, SUB10, { heading: "A missing number", text: "When the number taken away is missing, count back from the start to what is left. When the start is missing, add what is left and what was taken away." }, exSub20],
  makeSub20: [{ heading: "Ways to make a number", text: "Different subtractions can leave the same number. Count back or think addition to check each one." }, NOTWAY, ex("21 − 1, 22 − 2 and 25 − 5 all leave **20**.")],
  addSubStories20: [STORIES1, { heading: "Add or subtract?", text: "If things are added or put together, add. If things are taken away, given away, lost, or are the other kind, subtract." }, exSub20],
  matchStories: [STORIES1, { heading: "Matching a sentence", text: "A story that puts things together matches an addition sentence; a story that takes things away matches a subtraction sentence. The numbers must be the story's numbers, and the sentence must be true." }, exSub20],
  subSentences20: [STORIES1, STORY7, SUBSENT, exSub20],
  subModels20: [STORIES1, STORY7, CROSS, exSub20],
  subStories20: [STORIES1, STORY7, SUB, exSub20],
};

/** The chapters of Topic 4, in course order. */
export const CHAPTERS: GkChapter[] = [
  C("4.1.1", I4.lineSub20, T4.lineSub20),
  C("4.2.1", I4.framesSub, T4.framesSub),
  C("4.2.2", I4.useTen, T4.useTen),
  C("4.3.1", I4.countOnTen, T4.countOnTen),
  C("4.3.2", I4.countOnTeen, T4.countOnTeen),
  C("4.3.3", I4.framesSub2, T4.framesSub2),
  C("4.4.1", I4.family, T4.family),
  C("4.4.2", I4.relatedAdd20, T4.relatedAdd20),
  C("4.4.3", I4.relatedSub20, T4.relatedSub20),
  C("4.5.1", I4.thinkAdd20, T4.thinkAdd20),
  C("4.6.1", I4.useAdd20, T4.useAdd20),
  C("4.6.2", I4.relate20, T4.relate20),
  C("4.7.1", I4.subFacts20, T4.subFacts20),
  C("4.7.2", I4.makeSub20, T4.makeSub20),
  C("4.8.1", I4.addSubStories20, T4.addSubStories20),
  C("4.9.1", I4.matchStories, T4.matchStories),
  C("4.9.2", I4.subSentences20, T4.subSentences20),
  C("4.9.3", I4.subModels20, T4.subModels20),
  C("4.9.4", I4.subStories20, T4.subStories20),
];
