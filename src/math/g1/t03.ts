// Math mode M9, Grade 1 Topic 3 (split from src/math/g1.ts, audit T2: one file per Topic).
// ==== Topic 3: Addition Facts to 20: Use Strategies ====
import { ADD, addendBlank, cap, ex, four, type GkChapter, int, make, MINUS, NOUN, of, type Opt, pick, pickOne, type Rnd, sentencePick, shuffled, six, STORY, STORY_PICS, storyQ, storySentence, sumBlank, TENF, wayPick, NAMES } from "../gk";
import type { IntroPart, Level, Question } from "../course";
import type { Thing } from "../../render/art-count";
import { addendStory, addStory, BIGFIRST, C, CHANGE, changeQ, COUNTON, countOnBig, countOnFirst, countOnParts20, countOnSay, doubleMakes, doublesFact, frames20, hopsPic, LINE_SENT, lineLand, lineSentence, lp20, MODEL_SENT, nearDouble, nearFact, NOTWAY, SENT1, STORIES1, takeChange, TAKECHANGE, togetherStory, wayNot } from "./shared";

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

/** A fact to 20, an addition or a subtraction: its text without the result, and the result. */
function said3(rnd: Rnd, i: number): [string, number] {
  const [a, b] = lp20(rnd, i);
  return rnd() < 0.5 ? [`${a} + ${b}`, a + b] : [`${a + b} ${MINUS} ${b}`, a];
}
const off3 = (rnd: Rnd, r: number) => (r > 2 && rnd() < 0.5 ? r - 1 : r + pick(rnd, [1, 2]));
/** "Kai says 7 + 6 = 13. Lea says 11 − 5 = 5. Who is right?" */
function whoRight(rnd: Rnd, level: Level, i: number): Question {
  const [M, N] = shuffled(rnd, NAMES), [s, r] = said3(rnd, i);
  let [t, u] = said3(rnd, i);
  while (t === s) [t, u] = said3(rnd, i);
  const [okM, okN] = pick(rnd, [[true, false], [false, true], [true, true], [false, false]]), x = okM ? r : off3(rnd, r), y = okN ? u : off3(rnd, u);
  const why = `${s} = ${r}, so ${M} is ${okM ? "right" : "wrong"}. ${t} = ${u}, so ${N} is ${okN ? "right" : "wrong"}.`, right = okM ? (okN ? "Both" : `Only ${M}`) : okN ? `Only ${N}` : "Neither";
  return make(level, `${M} says ${s} = ${x}. ${N} says ${t} = ${y}. Who is right?`, right, [`Only ${M}`, `Only ${N}`, "Both", "Neither"].filter((o) => o !== right).map((o) => [o, `Check both. ${why}`]), `${right}. ${why}`);
}
/** "Kai says 8 + 5 = 12. What should Kai change?" */
function fixIt(rnd: Rnd, level: Level, i: number): Question {
  const N = pick(rnd, NAMES), [s, r] = said3(rnd, i), x = off3(rnd, r), z = x < r ? x - 1 : x + 1, why = `${s} = ${r}, not ${x}.`;
  return make(level, `${N} says ${s} = ${x}. What should ${N} change?`, `Write ${r} for ${x}`, [[`Write ${z} for ${x}`, `That is even farther off. ${why}`], [`Write ${x < r ? r + 1 : r - 1} for ${x}`, `Count again. ${why}`], ["Nothing: it is true", `Check it. ${why}`]], `Write ${r} for ${x}. ${why}`);
}
/** "Kai says 6 + 7 is more than 5 + 9. Is Kai right?" */
function isMore(rnd: Rnd, level: Level, i: number): Question {
  const N = pick(rnd, NAMES), [a, b] = lp20(rnd, i), s = a + b;
  let [c, d] = lp20(rnd, i);
  while (c + d === s) [c, d] = lp20(rnd, i);
  const t = c + d, ok = s > t, why = `${a} + ${b} = ${s} and ${c} + ${d} = ${t}, and ${Math.max(s, t)} is more than ${Math.min(s, t)}.`, right = ok ? `Yes: ${s} is more than ${t}` : `No: ${s} is less than ${t}`;
  return make(level, `${N} says ${a} + ${b} is more than ${c} + ${d}. Is ${N} right?`, right, [[ok ? `No: ${s} is less than ${t}` : `Yes: ${s} is more than ${t}`, `Compare the two sums. ${why}`], ["No: they are the same", `Work out both sums. ${why}`], [`Yes: ${Math.max(a, b, c, d)} is the biggest number`, `Compare the sums, not single numbers. ${why}`]], `${right}. ${why}`);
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
  trueSentences: (rnd: Rnd): Question[] => six((i, level) => [whoRight, fixIt, isMore][i % 3](rnd, level, i)),
};

const LINE20: IntroPart = { heading: "Number lines to 20", text: "Each jump forward on a number line is one more. Start at the first number and jump once for each number you add: where you land is the sum." };
const DOUBLES20: IntroPart = { heading: "Doubles to 20", text: "A double adds a number to itself. On two ten frames, a double fills both frames the same way. Learn the doubles: they help with other facts." };
const MAKE10: IntroPart = { heading: "Make 10 to add", text: "Fill a ten first: find how many the first number needs to make 10, and take them from the second number. Add what is left to 10: adding to 10 is easy." };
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
  trueSentences: [{ heading: "Is that right?", text: "When someone says a number sentence, check it yourself. Add or subtract the numbers before =, and see if you get the number after =. If not, the sentence is false: write the right number after =. Check every person's sentence: one, both or neither can be right." }, { heading: "More or less?", text: "To check if one sum is more than another, work out both sums first. Then compare them." }, ex("Zoe says 25 − 8 = 16. But 25 − 8 leaves 17, so Zoe is **not** right: write 17 for 16.")],
};

/** The chapters of Topic 3, in course order. */
export const CHAPTERS: GkChapter[] = [
  C("3.1.1", I3.line20, T3.line20),
  C("3.1.2", I3.countOn20, T3.countOn20),
  C("3.1.3", I3.facts20, T3.facts20),
  C("3.2.1", I3.storySentences20, T3.storySentences20),
  C("3.3.1", I3.doublesModels20, T3.doublesModels20),
  C("3.3.2", I3.doubles20, T3.doubles20),
  C("3.3.3", I3.doublesComplete, T3.doublesComplete),
  C("3.4.1", I3.nearDoubles20, T3.nearDoubles20),
  C("3.5.1", I3.frames, T3.frames),
  C("3.5.2", I3.make10Models, T3.make10Models),
  C("3.5.3", I3.make10, T3.make10),
  C("3.6.1", I3.make10Add, T3.make10Add),
  C("3.7.1", I3.sortFacts, T3.sortFacts),
  C("3.7.2", I3.makeNumber20, T3.makeNumber20),
  C("3.8.1", I3.storyModels20, T3.storyModels20),
  C("3.8.2", I3.stories20, T3.stories20),
  C("3.9.1", I3.change20, T3.change20),
  C("3.9.2", I3.trueSentences, T3.trueSentences),
];
