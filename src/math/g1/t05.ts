// Math mode M9, Grade 1 Topic 5 (split from src/math/g1.ts, audit T2: one file per Topic).
// ==== Topic 5: Work with Addition and Subtraction Equations ====
import { addendBlank, awayPic, cap, ex, four, type GkChapter, int, make, MINUS, NAMES, of, partBlank, pick, type Rnd, shuffled, six, STORY_PICS, storyQ, storySub, wholeBlank } from "../gk";
import type { IntroPart, Level, Question } from "../course";
import { addStory, apartStory, C, changeQ, cmpStory, cmpUnknown, COMPARE, EQ1, falseOne, FAMILY, firstBlank, formOf, frames20, fromStory, leftDiff, leftSum, lp20, MOREFEWER, noun, S, signs, STORIES1, takeChange, togetherStory, trueOne, trueSides, wrong3 } from "./shared";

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

/** The chapters of Topic 5, in course order. */
export const CHAPTERS: GkChapter[] = [
  C("5.1.1", I5.complete, T5.complete),
  C("5.1.2", I5.completeAdd, T5.completeAdd),
  C("5.1.3", I5.completeSub, T5.completeSub),
  C("5.2.1", I5.trueFalse, T5.trueFalse),
  C("5.2.2", I5.trueAdd, T5.trueAdd),
  C("5.2.3", I5.trueSub, T5.trueSub),
  C("5.3.1", I5.balance, T5.balance),
  C("5.3.2", I5.completeEq, T5.completeEq),
  C("5.4.1", I5.threeDoubles, T5.threeDoubles),
  C("5.4.2", I5.threeTen, T5.threeTen),
  C("5.4.3", I5.threeAdd, T5.threeAdd),
  C("5.5.1", I5.threeStories, T5.threeStories),
  C("5.6.1", I5.storyModels, T5.storyModels),
  C("5.6.2", I5.stories, T5.stories),
  C("5.6.3", I5.compare1, T5.compare1),
  C("5.6.4", I5.compare2, T5.compare2),
  C("5.7.1", I5.signs, T5.signs),
];
