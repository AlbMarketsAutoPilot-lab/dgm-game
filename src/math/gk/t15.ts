// Math mode M9, Kindergarten Topic 15 (split from src/math/gk.ts, audit T2: one file per Topic).
// ==== Topic 15: Step Up To Grade 1 ====
import type { CountPic, Thing } from "../../render/art-count";
import type { Level, Question } from "../course";
import { cap, ex, four, type GkChapter, int, isAre, make, many, missing, next, NOUN, pick, type Rnd, shuffled, slug, W } from "./shared";
import { pairMakes, partOf } from "./t03";
import { addendBlank, addToStory, lp, NAMES, NO_VOICE, putTogetherStory, SENT, sentencePick, six, STORY, STORY_PICS, STORY_THINGS, storyQ, storySentence, sumBlank, sumPic, train2, wayPick } from "./t06";
import { awayPic, diffBlank, sk, STORY7, storySentenceSub, storySub, SUBSENT, takeApartStory, takeFromStory, waySub } from "./t07";
import { FACTS, related } from "./t08";
import { chartMissing, chartNext, FWD } from "./t09";
import { chartTenMore } from "./t10";
import { BLOCKS, blocksOf, byTens, CHART100, chartByTens, chartTenLess, countGroups, countTens, tensForward, tensMissing, tensNext, tensOrder, whichBlocks } from "./t11";

/** A ten frame with 5 coins on the top row and k mooncakes on the bottom row (facts with 5). */
export const five = (k: number, withK = true): CountPic => ({ kind: "frame", cells: [...many(5, "coin" as Thing), ...many(withK ? k : 0, "mooncake" as Thing), ...many(5 - (withK ? k : 0), null)] });
/** "3 + 5 = 5 + ___" / "If 2 + 6 = 8, then 6 + 2 = ___" (adding in any order). */
export function anyOrder(rnd: Rnd, level: Level, a: number, b: number, form: 0 | 1): Question {
  const s = a + b, ans = form ? s : a, opts = four(rnd, ans, 0, 10);
  const q = form ? `If ${a} + ${b} = ${s}, then ${b} + ${a} = ___` : `${a} + ${b} = ${b} + ___`;
  return make(level, q, String(ans), opts.filter((o) => o !== ans).map((o) => [String(o), form ? `${b} + ${a} uses the same numbers as ${a} + ${b}: the sum stays ${s}, not ${o}.` : `${b} + ${o} = ${b + o}, but ${a} + ${b} = ${s}. Turn ${a} + ${b} around: ${b} + ${a}.`]),
    `${ans}. Adding in any order gives the same sum: ${a} + ${b} = ${b} + ${a} = ${s}.`, { shuffle: true });
}
/** "Which has the same sum as 3 + 5?" (only the turned-around sentence; no other pair with that sum is offered). */
export function sameSum(rnd: Rnd, level: Level, a: number, b: number): Question {
  const s = a + b, right = `${b} + ${a}`, bad = new Set<string>();
  while (bad.size < 3) { const x = int(rnd, 1, 9), y = int(rnd, 1, 9); if (x + y !== s && x + y <= 10 && `${x} + ${y}` !== right) bad.add(`${x} + ${y}`); }
  return make(level, `Which has the same sum as ${a} + ${b}?`, right, [...bad].map((p) => { const [x, y] = p.split(" + ").map(Number); return [p, `${p} makes ${x + y}, and ${a} + ${b} makes ${s}.`]; }),
    `${right}. The same numbers in the other order: ${a} + ${b} = ${b} + ${a} = ${s}.`);
}
/** "Which two addition sentences match the cubes?" (a train of two colours). */
export function twoFacts(rnd: Rnd, level: Level, a: number, b: number): Question {
  const s = a + b, f = (x: number, y: number, z: number) => `${x} + ${y} = ${z} and ${y} + ${x} = ${z}`, right = f(a, b, s), seen = new Set([right, f(b, a, s)]), wrong: [string, string][] = [];
  for (const [x, y, z] of [...shuffled(rnd, [[a, b, s + 1], [a + 1, b, s + 1], [a, b - 1, s - 1], [a - 1, b + 1, s], [a + 1, b - 1, s], [a, b + 1, s + 1]] as [number, number, number][]),
    [a, b, s - 1], [a - 1, b, s - 1], [a - 1, b - 1, s - 2], [a, b - 2, s - 2]] as [number, number, number][]) {
    const t = f(x, y, z);
    if (wrong.length === 3 || x < 1 || y < 1 || z > 10 || seen.has(t)) continue;
    seen.add(t);
    wrong.push([t, x + y !== z ? `${x} + ${y} makes ${x + y}, not ${z}.` : `These are true, but the cubes show ${a} and ${b}, not ${x} and ${y}.`]);
  }
  return make(level, "Which two addition sentences match the cubes?", right, wrong, `${right}. The cubes show ${a} and ${b}: added in either order they make ${s}.`, { pic: train2(rnd, a, b) });
}
/** "Which subtraction sentence goes with the cubes?" (a train of two colours: the whole take away one part leaves the other). */
function subWithCubes(rnd: Rnd, level: Level, a: number, b: number): Question {
  const n = a + b, takeA = rnd() < 0.5, right = takeA ? `${n} − ${a} = ${b}` : `${n} − ${b} = ${a}`, seen = new Set([`${n} − ${a} = ${b}`, `${n} − ${b} = ${a}`]), wrong: [string, string][] = [];
  for (const [x, y, z] of [...shuffled(rnd, [[n, a, b + 1], [n + 1, a, b + 1], [n, b, a - 1], [n - 1, a, b - 1], [n, a + 1, b - 1], [n + 1, b, a + 1]] as [number, number, number][]),
    [n, a, b - 1], [n, b, a + 1], [n - 1, b, a - 1], [n - 2, a, b - 2]] as [number, number, number][]) {
    const t = `${x} − ${y} = ${z}`;
    if (wrong.length === 3 || y < 1 || z < 0 || x > 10 || seen.has(t)) continue;
    seen.add(t);
    wrong.push([t, x - y !== z ? `${x} take away ${y} leaves ${x - y}, not ${z}.` : `That is true, but the cubes show ${a} and ${b}, ${n} in all.`]);
  }
  return make(level, "Which subtraction sentence goes with the cubes?", right, wrong, `${right}. The train has ${n} cubes: ${a} and ${b}. Take one colour away and the other is left.`, { pic: train2(rnd, a, b) });
}
/** "To find 9 − 4, think 4 + ___ = 9. What is 9 − 4?" */
export function thinkAdd(rnd: Rnd, level: Level, n: number, k: number, hi = 10): Question {
  const r = n - k, opts = four(rnd, r, 0, hi);
  return make(level, `To find ${n} − ${k}, think ${k} + ___ = ${n}. What is ${n} − ${k}?`, String(r), opts.filter((o) => o !== r).map((o) => [String(o), o === n ? `${n} is the whole. Find the part that goes with ${k}.` : `${k} + ${o} = ${k + o}, not ${n}.`]),
    `${r}. ${k} + ${r} = ${n}, so ${n} − ${k} = ${r}.`, { shuffle: true });
}
/** "2 + 3 + 4 = ___" (`kind`: plain, two that make ten, or a double). */
export function three(rnd: Rnd, level: Level, kind: "plain" | "ten" | "double", hi: number): Question {
  let a: number, b: number, c: number;
  for (;;) {
    if (kind === "ten") { a = int(rnd, 1, 9); b = 10 - a; c = int(rnd, 1, Math.min(9, hi - 10)); }
    else if (kind === "double") { a = int(rnd, 1, Math.min(6, Math.floor((hi - 1) / 2))); b = a; c = int(rnd, 1, Math.min(9, hi - 2 * a)); if (c === a) continue; }
    else { a = int(rnd, 1, 6); b = int(rnd, 1, 6); c = int(rnd, 1, 6); if (a + b + c > hi) continue; }
    break;
  }
  const order = shuffled(rnd, [[a, b, c], [a, c, b], [c, a, b]])[0], s = a + b + c, opts = four(rnd, s, 0, 20);
  const how = kind === "ten" ? `${a} and ${b} make 10, then 10 and ${c} make ${s}` : kind === "double" ? `${a} and ${a} is a double: ${2 * a}, then ${2 * a} and ${c} make ${s}` : `${order[0]} and ${order[1]} make ${order[0] + order[1]}, then ${order[0] + order[1]} and ${order[2]} make ${s}`;
  return make(level, `${order[0]} + ${order[1]} + ${order[2]} = ___`, String(s), opts.filter((o) => o !== s).map((o) => [String(o), o === order[0] + order[1] ? `${o} is only the first two numbers. Add the third one too: ${how}.`
      : order.some((x) => o === s - x) ? `${o} leaves out the ${order.find((x) => o === s - x)}. Add all three numbers: ${how}.`
      : `${o} is ${Math.abs(o - s) === 1 ? "one" : Math.abs(o - s)} too ${o > s ? "many" : "few"}: check each step. ${cap(how)}, not ${o}.`]),
    `${s}. ${cap(how)}.`, { shuffle: true });
}
/** "Which two numbers make 10? 7 + 2 + 3" / "Which two numbers are a double? 5 + 2 + 5" */
export function whichTwo(rnd: Rnd, level: Level, kind: "ten" | "double"): Question {
  let a: number, b: number, c: number;
  for (;;) { a = int(rnd, 1, 9); b = kind === "ten" ? 10 - a : a; c = int(rnd, 1, 9); if (c !== a && c !== b && a + c !== 10 && b + c !== 10 && !(kind === "ten" && a === b)) break; }
  const seq = shuffled(rnd, [a, b, c]), right = `${a} and ${b}`, inSum = [`${a} and ${c}`, `${b} and ${c}`].filter((p, i, l) => p !== right && l.indexOf(p) === i);
  const outside = [`${c} and ${c}`, `${c + 1} and ${a}`, `${a} and ${a + 2}`].filter((p) => p !== right && !inSum.includes(p) && p !== `${c} and ${a}`);
  const pairs = [...inSum.map((p) => [p, true] as [string, boolean]), ...outside.map((p) => [p, false] as [string, boolean])].slice(0, 3);
  return make(level, `Which two numbers ${kind === "ten" ? "make 10" : "are a double"}? ${seq.join(" + ")}`, right, pairs.map(([p, from]) => { const [x, y] = p.split(" and ").map(Number);
    return [p, !from ? `${x} and ${y} are not two of the numbers in ${seq.join(" + ")}.` : kind === "ten" ? `${x} and ${y} make ${x + y}, not 10.` : `${x} and ${y} are not the same number: a double is a number added to itself.`]; }),
    `${right}. ${kind === "ten" ? `${a} + ${b} = 10.` : `${a} + ${a} is a double.`} Add them first, then add ${c}.`);
}
/** Three-number stories (no voice; fixed sentences, only names, things and numbers change). */
export function threeStory(rnd: Rnd, level: Level): Question {
  const [N, M, P] = shuffled(rnd, NAMES), [one, th] = pick(rnd, STORY_THINGS);
  let a: number, b: number, c: number;
  do { a = int(rnd, 1, 6); b = int(rnd, 1, 6); c = int(rnd, 1, 6); } while (a + b + c > 15);
  const it = (x: number) => (x === 1 ? one : th), s = a + b + c, opts = four(rnd, s, 0, 20);
  const q = pick(rnd, [`${N} has ${a} ${it(a)}. ${M} has ${b} ${it(b)}. ${P} has ${c} ${it(c)}. How many ${th} do they have in all?`,
    `There ${isAre(a)} ${a} red, ${b} yellow and ${c} green lanterns. How many lanterns are there in all?`]);
  return make(level, q, String(s), opts.filter((o) => o !== s).map((o) => [String(o), o === a + b ? `${o} is only the first two. Add the third group too: ${a} + ${b} + ${c} = ${s}.` : o === a + c || o === b + c ? `${o} leaves out the ${o === a + c ? b : a}. Add all three: ${a} + ${b} + ${c} = ${s}.` : `${o} is ${Math.abs(o - s) === 1 ? "one" : Math.abs(o - s)} too ${o > s ? "many" : "few"}: add again. ${a} + ${b} + ${c} = ${s}.`]),
    `${s}. ${a} + ${b} + ${c} = ${s}: ${a} and ${b} make ${a + b}, and ${a + b} and ${c} make ${s}.`, { ...NO_VOICE, shuffle: true });
}
/** "There are 4 tens and 7 ones. What number is it?" */
function tensOnesNum(rnd: Rnd, level: Level, T: number, O: number): Question {
  const n = 10 * T + O, cand = [10 * O + T, T + O, n + 10, n - 10, n + 1, n - 1].filter((x, i, a) => x >= 0 && x <= 99 && x !== n && a.indexOf(x) === i), wrong = shuffled(rnd, cand).slice(0, 3);
  return make(level, `There ${T === 1 ? "is" : "are"} ${T} ${T === 1 ? "ten" : "tens"} and ${O} ${O === 1 ? "one" : "ones"}. What number is it?`, String(n), wrong.map((o) => [String(o),
    o === 10 * O + T ? "The tens and the ones are swapped: the tens are written first." : o === T + O ? `${T} tens is ${10 * T}, not ${T}: count the tens by tens.` : `${o} has ${Math.floor(o / 10)} ${Math.floor(o / 10) === 1 ? "ten" : "tens"} and ${o % 10} ${o % 10 === 1 ? "one" : "ones"}.`]),
    `${n}. ${T} tens is ${10 * T}, and ${O} more make ${n}: the ${T} is written first, then the ${O}.`, { shuffle: true });
}
/** "Which number is forty?" / "Which word names 70?" / "What is 6 tens?" */
function tensWord(rnd: Rnd, level: Level, T: number, form: 0 | 1 | 2): Question {
  const n = 10 * T, teen = T === 1 ? 11 : 10 + T, cand = [teen, T, 11 * T, n + 10].filter((x, i, a) => x !== n && x <= 99 && a.indexOf(x) === i);
  if (form === 1) return make(level, `Which word names ${n}?`, W(n), shuffled(rnd, cand).slice(0, 3).map((x) => [W(x), `${cap(W(x))} is ${x}, not ${n}.`]), `${W(n)}. ${n} is ${T} tens: ${W(n)}.`);
  if (form === 2) return make(level, `What is ${T} tens?`, String(n), shuffled(rnd, cand).slice(0, 3).map((x) => [String(x), x === T ? `${T} tens is not ${T}: each ten is 10. Count by tens.` : `${x} is not ${T} tens. Count by tens: ${byTens(T)}.`]), `${n}. Count ${T} tens by tens: ${byTens(T)}.`, { shuffle: true });
  return make(level, `Which number is ${W(n)}?`, String(n), shuffled(rnd, cand).slice(0, 3).map((x) => [String(x), `${x} is ${W(x)}, not ${W(n)}.`]), `${n}. ${cap(W(n))} is ${T} tens: written ${n}.`, { shuffle: true });
}
/** "What number do these blocks show?" */
const blocksNum = (rnd: Rnd, level: Level, n: number): Question => { const q = countTens(rnd, level, "How many cubes are there?", NOUN.cube, n, blocksOf(n), "rods", [1, 99]);
  return { ...q, question: "What number do these blocks show?", say: slug("What number do these blocks show?") }; };
/** "What is one more than 47?" … "What is ten less than 63?" */
function oneTen(_rnd: Rnd, level: Level, n: number, step: 1 | 10, dir: "more" | "less"): Question {
  const m = dir === "more" ? n + step : n - step, other = step === 1 ? 10 : 1, cand = [dir === "more" ? n + other : n - other, dir === "more" ? n - step : n + step, n].filter((x) => x >= 0 && x <= 120 && x !== m);
  return make(level, `What is ${step === 1 ? "one" : "ten"} ${dir} than ${n}?`, String(m), cand.map((o) => [String(o), o === n ? `${n} is the number itself. ${step === 1 ? "One" : "Ten"} ${dir} is ${step === 1 ? "one step" : "a whole ten"} ${dir === "more" ? "up" : "down"}.` : Math.abs(o - n) === other ? `That is ${other === 1 ? "one" : "ten"} ${dir}, not ${step === 1 ? "one" : "ten"}.` : `That is ${step === 1 ? "one" : "ten"} ${dir === "more" ? "less" : "more"}.`]),
    `${m}. ${step === 1 ? `When we count, ${W(m)} comes right ${dir === "more" ? "after" : "before"} ${W(n)}.` : `Ten ${dir}: the tens go ${dir === "more" ? "up" : "down"} by one and the ones stay the same.`}`, { shuffle: true });
}

/** Two different parts for a level (lp, never equal: turned around they would be the same sentence). */
const lpDiff = (rnd: Rnd, i: number): [number, number] => { for (;;) { const [a, b] = lp(rnd, i); if (a !== b) return [a, b]; } };
const T15 = {
  addStories: (rnd: Rnd): Question[] => six((i, level) => { const [a, b] = lp(rnd, i, 10, i % 3 === 0), t = pick(rnd, STORY_PICS);
    return i % 3 === 0 ? storySentence(rnd, level, addToStory(rnd, a, b, t), a, b, { pic: sumPic(t, a, b) }) : i % 3 === 1 ? storySentence(rnd, level, putTogetherStory(rnd, a, b), a, b) : storyQ(rnd, level, i < 3 ? addToStory(rnd, a, b) : putTogetherStory(rnd, a, b), a, b); }),
  subStories: (rnd: Rnd): Question[] => six((i, level) => { const [n, k] = sk(rnd, i), t = pick(rnd, STORY_PICS);
    return i % 3 === 0 ? storySentenceSub(rnd, level, takeFromStory(rnd, n, k, t), n, k, { pic: awayPic(t, n, k) }) : i % 3 === 1 ? storySentenceSub(rnd, level, i < 3 ? takeFromStory(rnd, n, k) : takeApartStory(rnd, n, k), n, k) : storySub(rnd, level, takeFromStory(rnd, n, k), n, k); }),
  fives: (rnd: Rnd): Question[] => { const k = [int(rnd, 1, 2), int(rnd, 2, 3), int(rnd, 2, 4), int(rnd, 3, 4), int(rnd, 3, 5), int(rnd, 4, 5)];
    return [sumBlank(rnd, "easy", 5, k[0], five(k[0])), sumBlank(rnd, "easy", 5, k[1], five(k[1])), sentencePick(rnd, "medium", "What does the model show? Choose the addition sentence.", 5, k[2], { pic: five(k[2]) }),
      partOf(rnd, "medium", 5 + k[3], 5), addendBlank(rnd, "hard", 5, 5 + k[4], five(0, false)), diffBlank(rnd, "hard", 5 + k[5], k[5])]; },
  anyOrder: (rnd: Rnd): Question[] => six((i, level) => { const [a, b] = lpDiff(rnd, i); return i % 3 === 0 ? anyOrder(rnd, level, a, b, 0) : i % 3 === 1 ? anyOrder(rnd, level, a, b, 1) : sameSum(rnd, level, a, b); }),
  relatedAdd: (rnd: Rnd): Question[] => six((i, level) => { const [a, b] = lpDiff(rnd, i);
    return i < 2 ? sumBlank(rnd, level, a, b, train2(rnd, a, b)) : i === 4 ? anyOrder(rnd, level, a, b, 1) : twoFacts(rnd, level, a, b); }),
  thinkAdd: (rnd: Rnd): Question[] => six((i, level) => { const [n, k] = sk(rnd, i); return i % 3 === 2 ? thinkAdd(rnd, level, n, k) : related(rnd, level, n - k, k, (i % 2) as 0 | 1, false); }),
  relatedModels: (rnd: Rnd): Question[] => six((i, level) => { const [a, b] = lpDiff(rnd, i); return i % 2 ? subWithCubes(rnd, level, a, b) : related(rnd, level, a, b, (Math.floor(i / 2) % 2) as 0 | 1, true); }),
  waysAddSub: (rnd: Rnd): Question[] => six((i, level) => { const [a, b] = lp(rnd, i); return i % 3 === 0 ? wayPick(rnd, level, Math.max(3, a + b)) : i % 3 === 1 ? waySub(rnd, level, Math.max(1, a)) : pairMakes(rnd, level, Math.max(3, a + b)); }),
  three: (rnd: Rnd): Question[] => [three(rnd, "easy", "plain", 8), three(rnd, "easy", "plain", 10), three(rnd, "medium", "plain", 12), whichTwo(rnd, "medium", "ten"), three(rnd, "hard", "plain", 15), three(rnd, "hard", "double", 18)],
  threeStories: (rnd: Rnd): Question[] => six((i, level) => i === 1 || i === 4 ? three(rnd, level, "plain", i < 2 ? 10 : 15) : threeStory(rnd, level)),
  makeTen: (rnd: Rnd): Question[] => [whichTwo(rnd, "easy", "ten"), three(rnd, "easy", "ten", 13), whichTwo(rnd, "medium", "ten"), three(rnd, "medium", "ten", 16), three(rnd, "hard", "ten", 19), three(rnd, "hard", "ten", 19)],
  doubles: (rnd: Rnd): Question[] => [whichTwo(rnd, "easy", "double"), three(rnd, "easy", "double", 9), whichTwo(rnd, "medium", "double"), three(rnd, "medium", "double", 13), three(rnd, "hard", "double", 17), three(rnd, "hard", "double", 19)],
  learnTens: (rnd: Rnd): Question[] => { const k = [int(rnd, 3, 6), int(rnd, 8, 12)];
    return [tensOrder(rnd, "easy", 10 * int(rnd, 1, 5)), tensNext(rnd, "easy", 10 * int(rnd, 5, 7), 3, 120), countGroups(rnd, "medium", "How many cubes are there?", NOUN.cube, k[0], blocksOf(10 * k[0]), "rods", 12),
      tensOrder(rnd, "medium", 10 * int(rnd, 6, 8)), tensNext(rnd, "hard", 10 * int(rnd, 8, 9), 3, 120), countGroups(rnd, "hard", "How many cubes are there?", NOUN.cube, k[1], blocksOf(10 * k[1]), "rods", 12)]; },
  skip: (rnd: Rnd): Question[] => [tensNext(rnd, "easy", 10 * int(rnd, 3, 6), 3, 120), tensMissing(rnd, "easy", 10 * int(rnd, 3, 6), 4, int(rnd, 1, 2), 120), tensNext(rnd, "medium", 10 * int(rnd, 6, 8), 3, 120),
    tensMissing(rnd, "medium", 10 * int(rnd, 5, 7), 5, int(rnd, 1, 3), 120), tensNext(rnd, "hard", 10 * int(rnd, 8, 9), 3, 120), tensMissing(rnd, "hard", 10 * int(rnd, 7, 8), 5, int(rnd, 1, 3), 120)],
  countTens: (rnd: Rnd): Question[] => [tensForward(rnd, "easy", 10 * int(rnd, 3, 6), 2, 120), tensForward(rnd, "easy", 10 * int(rnd, 5, 8), 2, 120), tensForward(rnd, "medium", 10 * int(rnd, 4, 8), 3, 120),
    chartByTens(rnd, "medium", int(rnd, 1, 9), 120), tensForward(rnd, "hard", 10 * int(rnd, 5, 7), 4, 120), chartByTens(rnd, "hard", int(rnd, 41, 80), 120)],
  seqTens: (rnd: Rnd): Question[] => [tensMissing(rnd, "easy", 10 * int(rnd, 4, 7), 4, int(rnd, 1, 2), 120), tensNext(rnd, "easy", 10 * int(rnd, 4, 7), 3, 120), tensMissing(rnd, "medium", 10 * int(rnd, 6, 8), 4, int(rnd, 1, 2), 120),
    tensOrder(rnd, "medium", 10 * int(rnd, 6, 8)), tensMissing(rnd, "hard", 10 * int(rnd, 7, 8), 5, int(rnd, 1, 3), 120), tensNext(rnd, "hard", 10 * int(rnd, 8, 9), 3, 120)],
  seqOnes: (rnd: Rnd): Question[] => [missing(rnd, "easy", int(rnd, 60, 90), 5, int(rnd, 1, 3), 1, 120), next(rnd, "easy", int(rnd, 80, 95), 3, 1, 120), missing(rnd, "medium", int(rnd, 96, 104), 5, int(rnd, 1, 3), 1, 120),
    next(rnd, "medium", int(rnd, 97, 104), 3, 1, 120), missing(rnd, "hard", int(rnd, 105, 116), 5, int(rnd, 1, 3), 1, 120), next(rnd, "hard", 10 * int(rnd, 10, 11) + 7, 3, 1, 120)],
  nextNum: (rnd: Rnd): Question[] => [next(rnd, "easy", int(rnd, 70, 95), 2, 1, 120), chartNext(rnd, "easy", int(rnd, 21, 99), "after", 120), next(rnd, "medium", 10 * int(rnd, 7, 9) + 8, 2, 1, 120),
    chartMissing(rnd, "medium", int(rnd, 91, 119), 120), next(rnd, "hard", int(rnd, 99, 116), 3, 1, 120), chartNext(rnd, "hard", 10 * int(rnd, 9, 11), "after", 120)],
  tensOnes: (rnd: Rnd): Question[] => { const n = (lo: number, hi: number) => { for (;;) { const x = int(rnd, lo, hi); if (x % 10 && Math.floor(x / 10) !== x % 10) return x; } }; const a = n(12, 49), b = n(30, 99), c = n(21, 69), d = n(50, 99);
    return [countTens(rnd, "easy", "How many cubes are there?", NOUN.cube, a, blocksOf(a), "rods", [1, 99]), tensOnesNum(rnd, "easy", Math.floor(b / 10), b % 10), countTens(rnd, "medium", "How many cubes are there?", NOUN.cube, c, blocksOf(c), "rods", [1, 99]),
      tensOnesNum(rnd, "medium", Math.floor(d / 10), d % 10), countTens(rnd, "hard", "How many cubes are there?", NOUN.cube, d, blocksOf(d), "rods", [1, 99]), tensOnesNum(rnd, "hard", Math.floor(c / 10), c % 10)]; },
  tensWords: (rnd: Rnd): Question[] => six((i, level) => tensWord(rnd, level, int(rnd, i < 2 ? 2 : i < 4 ? 4 : 6, i < 2 ? 5 : 9), (i % 3) as 0 | 1 | 2)),
  pvModels: (rnd: Rnd): Question[] => { const n = (lo: number, hi: number) => { for (;;) { const x = int(rnd, lo, hi); if (x % 10 && Math.floor(x / 10) !== x % 10) return x; } };
    return [blocksNum(rnd, "easy", n(12, 39)), whichBlocks(rnd, "easy", n(21, 49), 99), blocksNum(rnd, "medium", n(40, 69)), whichBlocks(rnd, "medium", n(41, 79), 99), blocksNum(rnd, "hard", n(70, 99)), whichBlocks(rnd, "hard", n(61, 98), 99)]; },
  oneTen: (rnd: Rnd): Question[] => [oneTen(rnd, "easy", int(rnd, 21, 98), 1, "more"), oneTen(rnd, "easy", int(rnd, 11, 89), 10, "more"), oneTen(rnd, "medium", int(rnd, 22, 99), 1, "less"),
    oneTen(rnd, "medium", int(rnd, 21, 99), 10, "less"), chartTenMore(rnd, "hard", int(rnd, 31, 99), 120), chartTenLess(rnd, "hard", int(rnd, 31, 120), 120)],
};
const I15 = {
  addStories: [STORY, SENT, { heading: "Model the story", text: "Find the two groups of the story, put them together and write them with + and =: the first group, plus the second group, equals how many in all." }, ex("Twelve apples in a bowl and 3 more: **12 + 3 = 15**.")],
  subStories: [STORY7, SUBSENT, { heading: "Model the story", text: "Find how many there were at first and how many were taken away: the first number, minus the number taken away, equals how many are left." }, ex("Twelve birds and 4 fly away: **12 − 4 = 8**.")],
  fives: [{ heading: "Facts with 5", text: "A full top row of a ten frame is 5. The things on the bottom row are the more: 5 and the more make the number. Count on from five along the bottom row." }, SENT, SUBSENT, ex("A full top row and a full bottom row: 5 and 5 make **10**.")],
  anyOrder: [{ heading: "Add in any order", text: "Adding the same two numbers in the other order gives the same sum: 11 + 4 and 4 + 11 both make 15. Turn a sentence around and the sum stays." }, SENT, ex("11 + 4 = 15, and 4 + 11 = **15** too.")],
  relatedAdd: [{ heading: "Related addition facts", text: "A cube train of two colours shows two addition facts: one colour first, or the other colour first. Both make the same number." }, SENT, ex("A train of 11 red and 2 blue: 11 + 2 = 13 and **2 + 11 = 13**.")],
  thinkAdd: [FACTS, { heading: "Think addition", text: "To subtract, think of the addition: 12 − 3 is the number that goes with 3 to make 12. Count on from 3 to 12." }, ex("12 − 5: think 5 + ___ = 12. Count on from five to twelve: **7**.")],
  relatedModels: [FACTS, { heading: "Models", text: "A cube train of two colours shows the whole and its two parts. Take one colour away and the other colour is left." }, ex("11 red and 3 blue make 14: 14 − 3 = 11 and **14 − 11 = 3**.")],
  waysAddSub: [{ heading: "Ways to make a number", text: "A number can be made by adding two parts, or by taking away from a bigger number. Count on or count back to check." }, ex("Twelve: 6 + 6 and 15 − 3 both make **12**.")],
  three: [{ heading: "Adding three numbers", text: "Add two of the numbers first, then add the third to what they make. You can choose any two first: the sum stays the same." }, { heading: "Smart pairs", text: "Look for two numbers that make 10, or for a double like 11 + 11: add those first." }, ex("11 + 2 + 3: 2 and 3 make 5, and 11 and 5 make **16**.")],
  threeStories: [{ heading: "Three groups", text: "A story with three groups: add two groups first, then the third, to find how many in all." }, ex("Ten apples, 5 pears and 2 plums: 10 + 5 = 15, and 15 + 2 = **17** pieces of fruit.")],
  tens: [{ heading: "Counting by tens to 120", text: "Ten, twenty, thirty, forty, fifty, sixty, seventy, eighty, ninety, one hundred, one hundred ten, one hundred twenty: each is ten more than the one before." }, CHART100, ex("By tens after one hundred twenty: one hundred thirty, **one hundred forty**.")],
  ones: [{ heading: "Counting past 100", text: "After one hundred, counting goes on the same way: one hundred one, one hundred two, … one hundred nine, one hundred ten." }, FWD, ex("After 120 comes **121**, then 122.")],
  tensOnes: [{ heading: "Tens and ones", text: "A two-digit number is tens and ones: in 47, the 4 tells the tens (40) and the 7 tells the ones. Count the rods by tens, then the cubes by ones." }, BLOCKS, ex("A number with 12 tens and 3 ones is **123**.")],
  tensWords: [{ heading: "Tens have names", text: "Twenty is 2 tens, thirty 3 tens, forty 4 tens, fifty 5 tens, sixty 6 tens, seventy 7 tens, eighty 8 tens, ninety 9 tens. Do not mix up forty (40) with fourteen (14)." }, ex("Ten tens is **one hundred**: 100.")],
  oneTen: [{ heading: "One more, ten more", text: "One more is the next number; one less the number before. Ten more: the tens go up by one and the ones stay the same; ten less: the tens go down by one." }, CHART100, ex("Ten more than 101 is **111**; one more is 102.")],
};

/** The chapters of Topic 15, in course order. */
export const CHAPTERS: GkChapter[] = [
  { id: "gk-15.1.1", intro: I15.addStories, quiz: T15.addStories },
  { id: "gk-15.2.1", intro: I15.subStories, quiz: T15.subStories },
  { id: "gk-15.3.1", intro: I15.fives, quiz: T15.fives },
  { id: "gk-15.4.1", intro: I15.anyOrder, quiz: T15.anyOrder },
  { id: "gk-15.4.2", intro: I15.relatedAdd, quiz: T15.relatedAdd },
  { id: "gk-15.5.1", intro: I15.thinkAdd, quiz: T15.thinkAdd },
  { id: "gk-15.5.2", intro: I15.relatedModels, quiz: T15.relatedModels },
  { id: "gk-15.5.3", intro: I15.waysAddSub, quiz: T15.waysAddSub },
  { id: "gk-15.6.1", intro: I15.three, quiz: T15.three },
  { id: "gk-15.6.2", intro: I15.threeStories, quiz: T15.threeStories },
  { id: "gk-15.6.3", intro: I15.three, quiz: T15.makeTen },
  { id: "gk-15.6.4", intro: I15.three, quiz: T15.doubles },
  { id: "gk-15.7.1", intro: I15.tens, quiz: T15.learnTens },
  { id: "gk-15.7.2", intro: I15.tens, quiz: T15.skip },
  { id: "gk-15.7.3", intro: I15.tens, quiz: T15.countTens },
  { id: "gk-15.7.4", intro: I15.tens, quiz: T15.seqTens },
  { id: "gk-15.8.1", intro: I15.ones, quiz: T15.seqOnes },
  { id: "gk-15.8.2", intro: I15.ones, quiz: T15.nextNum },
  { id: "gk-15.9.1", intro: I15.tensOnes, quiz: T15.tensOnes },
  { id: "gk-15.9.2", intro: I15.tensWords, quiz: T15.tensWords },
  { id: "gk-15.9.3", intro: I15.tensOnes, quiz: T15.pvModels },
  { id: "gk-15.10.1", intro: I15.oneTen, quiz: T15.oneTen },
];
