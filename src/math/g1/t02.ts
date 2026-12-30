// Math mode M9, Grade 1 Topic 2 (split from src/math/g1.ts, audit T2: one file per Topic).
// ==== Topic 2: Fluently Add and Subtract Within 10 ====
import { ADD, ex, exAdd, exSub, FACTS, five, four, type GkChapter, int, make, many, MINUS, NOUN, of, type Opt, pick, pickOne, type Rnd, shuffled, six, STORY, STORY7, storyQ, storySub, SUB, subQ, sumPic, ten, TEN, TENF, THINGS4, train2, storySentenceSub, SUBSENT } from "../gk";
import type { IntroPart, Level, Question } from "../course";
import type { CountPic, Thing } from "../../render/art-count";
import { addendStory, addStory, apartStory, BIGFIRST, C, CHANGE, changeQ, COUNTON, countOnBig, countOnFirst, countOnSay, doubleMakes, doublesFact, EQ1, eqPick, exChange, falseOne, firstBlank, fromStory, helpAdd, JUMPS1, leftDiff, leftSum, leftWhole, LINE_SENT, lineJumps, lineLand, lineSentence, lp1, nearDouble, nearFact, NOTWAY1, relSubPick, SENT1, signs, sk1, START1, startAdd, startSub, STORIES1, takeChange, TAKECHANGE, TF1, THINK, togetherStory, trueOne, trueSides, wayNot, wayNotSub } from "./shared";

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
const TURN1: IntroPart = { heading: "Any order", text: "The same two numbers added in either order make the same sum: 20 + 3 = 3 + 20. One fact gives its related fact for free." };
const SIGNS1: IntroPart = { heading: "Which sign?", text: "Try each sign in its place and check the whole sentence: + puts together, − takes away, = says both sides are the same." };
const TENFRAME1: IntroPart = { heading: "Empty boxes", text: "A ten frame has 10 boxes; the empty boxes show how many more make 10. A full top row is 5: 5 and the bottom row make the number." };
/** A sum s with a small second part b (1 to `bMax`), for counting on. */
const countOnParts = (rnd: Rnd, i: number): [number, number] => { const [bLo, bHi] = [[1, 2], [2, 3], [2, 4]][Math.floor(i / 2)]; const s = int(rnd, ...([[3, 6], [5, 8], [7, 10]][Math.floor(i / 2)] as [number, number])), b = int(rnd, bLo, Math.min(bHi, s - 1)); return [s - b, b]; };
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
  subStories: (rnd: Rnd): Question[] => six((i, level) => { const [n, k] = sk1(rnd, i); // (the plain "take from" stories are those of 1.4.4)
    return i === 5 ? startSub(rnd, level, n, k) : i % 2 ? storySub(rnd, level, apartStory(rnd, n, k), n, k) : storySentenceSub(rnd, level, fromStory(rnd, n, k, undefined, i), n, k); }),
  changeStories: (rnd: Rnd): Question[] => six((i, level) => { const [a, b] = lp1(rnd, i); return i % 2 ? takeChange(rnd, level, a + b, b) : i === 4 ? addendStory(rnd, level, a, b) : changeQ(rnd, level, a, b); }),
  takeChange: (rnd: Rnd): Question[] => six((i, level) => { const [n, k] = sk1(rnd, i); return i === 5 ? startSub(rnd, level, n, k) : takeChange(rnd, level, n, k); }),
  make10: (rnd: Rnd): Question[] => six((i, level) => { const a = int(rnd, ...([[5, 9], [3, 8], [1, 9]][Math.floor(i / 2)] as [number, number])), t = pick(rnd, ["coin", "mooncake", "lantern"] as Thing[]);
    return [() => frameFull(rnd, level, t, 10 - a), () => leftSum(rnd, level, a, 10 - a, ten(rnd, t, a)), () => wayNot(rnd, level, 10), () => firstBlank(rnd, level, 10 - a, a), () => leftSum(rnd, level, a, 10 - a), () => wayNot(rnd, level, 10)][i](); }),
  waysAdd: (rnd: Rnd): Question[] => six((i, level) => { const [a, b] = lp1(rnd, i), s = Math.max(4, a + b); return i % 3 === 0 ? wayNot(rnd, level, s) : i % 3 === 1 ? leftSum(rnd, level, a, b) : trueSides(rnd, level, i, "+", lp1); }),
  waysSub: (rnd: Rnd): Question[] => six((i, level) => { const [n, k] = sk1(rnd, i), r = Math.min(7, n - k); return i % 3 === 0 ? wayNotSub(rnd, level, r) : i % 3 === 1 ? leftDiff(rnd, level, n, k) : trueSides(rnd, level, i, "−", lp1); }),
};

const LINE_ADD: IntroPart = { heading: "Number lines", text: "On a number line, each jump forward is one more. Put your finger on the first number and make one jump for each number you add: where you land is the sum." };
const LINE_SUB: IntroPart = { heading: "Jumping back", text: "Each jump back on a number line is one less. Start at the first number and jump back once for each number you take away: where you land is what is left." };
const DOUBLES: IntroPart = { heading: "Doubles", text: "A double adds a number to itself, like 12 + 12. Both groups have the same number of things. A doubles fact is easy to remember once you know it." };
const NEAR: IntroPart = { heading: "Doubles plus one", text: "When two numbers are next to each other, like 11 and 12, use the double of the smaller number, then add 1 more." };
const COUNTBACK: IntroPart = { heading: "Counting back", text: "To take away 1 or 2, start at the first number and count back: say the number just before it, then the one before that. The last number you say is what is left." };
const exLine = ex("Start at 12 and jump forward 3: thirteen, fourteen, fifteen. 12 + 3 = **15**.");
const exLineSub = ex("Start at 15 and jump back 2: fourteen, thirteen. 15 − 2 = **13**.");
const exDouble = ex("6 + 6 is a double: 6 and 6 make **12**.");
const I2 = {
  lineAdd: [LINE_ADD, LINE_SENT, JUMPS1, exLine],
  countOn: [COUNTON, SENT1, ex("Count on to add 12 + 3. Start at 12 and say thirteen, fourteen, fifteen: 12 + 3 = **15**.")],
  facts: [ADD(10), EQ1, TF1, SIGNS1, exAdd],
  doublesModels: [DOUBLES, { heading: "Models", text: "A model of a double shows two groups with the same number: equal rows on a ten frame, equal groups, or a train of two colors with as many of each." }, EQ1, exDouble],
  doubles: [DOUBLES, EQ1, exDouble],
  nearDoubles: [DOUBLES, NEAR, ex("6 + 7: think 6 + 6 = 12, and 1 more is **13**.")],
  fillTen: [TENF, TENFRAME1, NOTWAY1, ex("A box for 12 eggs holds 9: count on from nine to twelve, so **3** more fill it.")],
  showTen: [TENFRAME1, EQ1, ex("Two full ten frames and 3 more: 10 + 10 + 3 = **23**.")],
  anyOrder: [TURN1, TF1, ex("20 + 3 = 3 + 20: both make **23**.")],
  relatedAdd: [TURN1, { heading: "Related addition facts", text: "A train of two colors shows two related facts: one color first, or the other first. Both make the same number." }, ex("20 + 3 = 23, so **3 + 20 = 23**.")],
  countOnBig: [COUNTON, BIGFIRST, JUMPS1, ex("2 + 11: start at eleven and count on two, twelve, thirteen. 2 + 11 = **13**.")],
  lineSub: [LINE_SUB, LINE_SENT, JUMPS1, exLineSub],
  back12: [COUNTBACK, LINE_SUB, EQ1, ex("12 − 2: start at twelve and count back eleven, ten. 12 − 2 = **10**.")],
  subFacts: [SUB, EQ1, TF1, SIGNS1, exSub],
  thinkAdd: [FACTS, THINK, ex("24 − 20: think 20 + ___ = 24. 20 + 4 = 24, so 24 − 20 = **4**.")],
  makeSub: [SUB, { heading: "Ways to make a number", text: "Different subtractions can leave the same number. Count back to check each one." }, NOTWAY1, EQ1, ex("22 − 2 = 20, 23 − 3 = 20 and 25 − 5 = 20: all make **20**.")],
  addStories: [STORIES1, STORY, START1, exAdd],
  subStories: [STORIES1, STORY7, SUBSENT, START1, exSub],
  changeStories: [STORIES1, CHANGE, TAKECHANGE, exChange],
  takeChange: [STORIES1, TAKECHANGE, START1, ex("Kai has 15 apples, gives some away and has 11 left. 11 + 4 = 15, so Kai gave away **4**.")],
  make10: [TEN, TENFRAME1, NOTWAY1, ex("A box for 12 eggs holds 9: count on from nine to twelve, so **3** more fill it.")],
  waysAdd: [{ heading: "Ways to make a number", text: "A number can be made in many ways: different pairs add up to it." }, NOTWAY1, EQ1, TF1, ex("Twenty-two: 11 + 11 = 20 + 2, both make **22**.")],
  waysSub: [SUB, { heading: "Ways to make a number", text: "Different subtractions can leave the same number. Count back to check each one." }, NOTWAY1, TF1, ex("22 − 2 = 20, 23 − 3 = 20 and 25 − 5 = 20: all make **20**.")],
};

/** The chapters of Topic 2, in course order. */
export const CHAPTERS: GkChapter[] = [
  C("2.1.1", I2.lineAdd, T2.lineAdd),
  C("2.1.2", I2.countOn, T2.countOn),
  C("2.1.3", I2.facts, T2.facts),
  C("2.2.1", I2.doublesModels, T2.doublesModels),
  C("2.2.2", I2.doubles, T2.doubles),
  C("2.3.1", I2.nearDoubles, T2.nearDoubles),
  C("2.4.1", I2.fillTen, T2.fillTen),
  C("2.4.2", I2.showTen, T2.showTen),
  C("2.5.1", I2.anyOrder, T2.anyOrder),
  C("2.5.2", I2.relatedAdd, T2.relatedAdd),
  C("2.5.3", I2.countOnBig, T2.countOnBig),
  C("2.6.1", I2.lineSub, T2.lineSub),
  C("2.6.2", I2.back12, T2.back12),
  C("2.6.3", I2.subFacts, T2.subFacts),
  C("2.7.1", I2.thinkAdd, T2.thinkAdd),
  C("2.7.2", I2.makeSub, T2.makeSub),
  C("2.8.1", I2.addStories, T2.addStories),
  C("2.8.2", I2.subStories, T2.subStories),
  C("2.8.3", I2.changeStories, T2.changeStories),
  C("2.8.4", I2.takeChange, T2.takeChange),
  C("2.9.1", I2.make10, T2.make10),
  C("2.9.2", I2.waysAdd, T2.waysAdd),
  C("2.9.3", I2.waysSub, T2.waysSub),
];
