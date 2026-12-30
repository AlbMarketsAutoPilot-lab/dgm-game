// Math mode M9, Kindergarten Topic 2 (split from src/math/gk.ts, audit T2: one file per Topic).
// ==== Topic 2: Compare Numbers 0 to 5 ====
import type { CountPic, Thing } from "../../render/art-count";
import type { IntroPart, Level, Question } from "../course";
import { cap, card, countKind, ex, four, type GkChapter, int, isAre, make, many, type Noun, NOUN, of, ONLY, pick, type Rnd, row, row10, seedOf, shuffled, two, W } from "./shared";

export const has = (n: number) => (n === 1 ? "has" : "have");
/** Two kinds to compare, as they appear in the questions. */
export const PAIRS: [Thing, Thing][] = [["coin", "mooncake"], ["star", "heart"], ["circle", "triangle"], ["square", "circle"], ["mooncake", "coin"], ["heart", "star"]];
export type Words = "more" | "greater";

/** Why: how the two groups compare (matching them in pairs, or counting them), ending in `end` (the true sentence). */
function whyGroups(A: Noun, B: Noun, a: number, b: number, how: "match" | "count", end: string): string {
  const so = `, so ${end[0].toLowerCase()}${end.slice(1)}`;
  if (how === "match") return (a === b ? `Match them in pairs: every ${A[0]} has a ${B[0]} and none is left over`
    : a > b ? `Match them in pairs: ${of(a - b, A)} ${has(a - b)} no ${B[0]}` : `Match them in pairs: ${of(b - a, B)} ${has(b - a)} no ${A[0]}`) + so;
  return `Count them: ${of(a, A)} and ${of(b, B)}. ${a === b ? `${a} is equal to ${b}` : a > b ? `${a} is greater than ${b}` : `${a} is less than ${b}`}` + so;
}

/** The sentences about two groups (A: a of them, B: b), each with whether it is true and how to say it is not. */
function groupSentences(A: Noun, B: Noun, words: Words): { text: string; ok: (a: number, b: number) => boolean; not: string }[] {
  const [, pa] = A, [, pb] = B;
  return words === "more" ? [
    { text: `There are more ${pa} than ${pb}.`, ok: (a, b) => a > b, not: `There are not more ${pa} than ${pb}` },
    { text: `There are more ${pb} than ${pa}.`, ok: (a, b) => b > a, not: `There are not more ${pb} than ${pa}` },
    { text: `There are as many ${pa} as ${pb}.`, ok: (a, b) => a === b, not: `There are not as many ${pa} as ${pb}` },
    { text: `There are fewer ${pa} than ${pb}.`, ok: (a, b) => a < b, not: `There are not fewer ${pa} than ${pb}` },
    { text: `There are fewer ${pb} than ${pa}.`, ok: (a, b) => b < a, not: `There are not fewer ${pb} than ${pa}` },
  ] : [
    { text: `The number of ${pa} is greater than the number of ${pb}.`, ok: (a, b) => a > b, not: `The number of ${pa} is not greater than the number of ${pb}` },
    { text: `The number of ${pa} is less than the number of ${pb}.`, ok: (a, b) => a < b, not: `The number of ${pa} is not less than the number of ${pb}` },
    { text: `The number of ${pa} is equal to the number of ${pb}.`, ok: (a, b) => a === b, not: `The number of ${pa} is not equal to the number of ${pb}` },
    { text: `The number of ${pb} is greater than the number of ${pa}.`, ok: (a, b) => b > a, not: `The number of ${pb} is not greater than the number of ${pa}` },
    { text: `The number of ${pb} is less than the number of ${pa}.`, ok: (a, b) => b < a, not: `The number of ${pb} is not less than the number of ${pa}` },
  ];
}

/** One true sentence and three false ones, from a list. */
export function oneTrue<T extends { ok: boolean }>(rnd: Rnd, list: T[]): [T, T[]] {
  const right = pick(rnd, list.filter((x) => x.ok)), wrong = shuffled(rnd, list.filter((x) => !x.ok)).slice(0, 3);
  return [right, wrong];
}

/** "Which sentence is true?" about two groups: lined up and matched ("match"), in two rows to count ("count"), or mixed
 * together on a card ("mixed"). */
export function sentences(rnd: Rnd, level: Level, tA: Thing, tB: Thing, a: number, b: number, how: "match" | "count" | "mixed", words: Words): Question {
  const A = NOUN[tA], B = NOUN[tB];
  const list = groupSentences(A, B, words).map((x) => ({ ...x, ok: x.ok(a, b) }));
  const [right, wrong] = oneTrue(rnd, list), why = whyGroups(A, B, a, b, how === "match" ? "match" : "count", right.text);
  const question = how === "match" ? `Match the ${A[1]} and the ${B[1]}. Which sentence is true?` : how === "count" ? `Count the ${A[1]} and the ${B[1]}. Which sentence is true?` : `Which sentence is true about the ${A[1]} and the ${B[1]}?`;
  const pic: CountPic = how === "mixed" ? card([shuffled(rnd, [...many(a, tA), ...many(b, tB)])], seedOf(rnd)) : { kind: "pair", top: many(a, tA), bottom: many(b, tB), match: how === "match" };
  return make(level, question, right.text, wrong.map((w) => [w.text, `${w.not}. ${why}`]), `${right.text} ${why}`, { pic });
}

/** "Which picture has as many / more / fewer mooncakes than there are coins?": the coins in the question's picture, 4 groups of mooncakes as the answers. */
export function comparePick(rnd: Rnd, level: Level, kind: "same" | "more" | "fewer", tA: Thing, n: number, tB: Thing, spread: boolean, hi = 5): Question {
  const A = NOUN[tA], B = NOUN[tB];
  const ks = kind === "same" ? four(rnd, n, 0, hi) : kind === "more" ? [n - 2, n - 1, n, n + 1] : [n - 1, n, n + 1, n + 2];
  const want = kind === "same" ? n : kind === "more" ? n + 1 : n - 1, label = (k: number) => of(k, B);
  const rowOf = (t: Thing, k: number) => (hi > 5 ? row10(t, k) : row(t, k));
  const picOf = (k: number): CountPic => (spread ? card([many(k, tB)], seedOf(rnd)) : rowOf(tB, k));
  const question = kind === "same" ? `Which picture has as many ${B[1]} as there are ${A[1]}?` : `Which picture has ${kind} ${B[1]} than there are ${A[1]}?`;
  const wrong = (k: number) => k === n ? `This picture has ${label(k)}, the same number as the ${A[1]}${kind === "same" ? "" : `, not ${kind}`}.`
    : k < n ? `This picture has ${label(k)}: that is fewer than ${of(n, A)}.` : `This picture has ${label(k)}: that is more than ${of(n, A)}.`;
  const right = kind === "same" ? `${label(want)}. Match them in pairs: every ${A[0]} gets a ${B[0]}, and none is left over.`
    : kind === "more" ? `${label(want)}. Match them in pairs: every ${A[0]} gets a ${B[0]}, and 1 ${B[0]} is left over, so there are more ${B[1]}.`
      : `${label(want)}. Match them in pairs: 1 ${A[0]} has no ${B[0]}, so there are fewer ${B[1]}.`;
  return make(level, question, label(want), ks.filter((k) => k !== want).map((k) => [label(k), wrong(k)]), right,
    { pic: rowOf(tA, n), optionPics: Object.fromEntries(ks.map((k) => [label(k), picOf(k)])) });
}

/** "Which number is greater than 3?" / "Which number is less than 3?" (shown shuffled: in counting order the answer would always be at one end). */
export function numPick(_rnd: Rnd, level: Level, kind: "greater" | "less", n: number): Question {
  const opts = kind === "greater" ? [n - 2, n - 1, n, n + 1] : [n - 1, n, n + 1, n + 2], m = kind === "greater" ? n + 1 : n - 1;
  return make(level, `Which number is ${kind} than ${n}?`, String(m), opts.filter((o) => o !== m).map((o) => [String(o),
    o === n ? `${o} is equal to ${n}, not ${kind}.` : o < n ? `${o} is less than ${n}: when we count, ${W(o)} comes before ${W(n)}.` : `${o} is greater than ${n}: when we count, ${W(o)} comes after ${W(n)}.`]),
  `${m}. When we count, ${W(m)} comes ${kind === "greater" ? "after" : "before"} ${W(n)}, so ${m} is ${kind} than ${n}.`, { shuffle: true });
}

/** "Which sentence about 2 and 4 is true?" */
export function numSentences(rnd: Rnd, level: Level, a: number, b: number): Question {
  if (a === b) b = a < 10 ? a + 1 : a - 1; // "3 and 3" gives fewer than 4 different sentences
  const list = [
    { text: `${a} is greater than ${b}.`, ok: a > b, not: `${a} is not greater than ${b}` },
    { text: `${a} is less than ${b}.`, ok: a < b, not: `${a} is not less than ${b}` },
    { text: `${a} is equal to ${b}.`, ok: a === b, not: `${a} is not equal to ${b}` },
    { text: `${b} is greater than ${a}.`, ok: b > a, not: `${b} is not greater than ${a}` },
    { text: `${b} is less than ${a}.`, ok: b < a, not: `${b} is not less than ${a}` },
  ];
  const [right, wrong] = oneTrue(rnd, list);
  const [lo, hi] = a < b ? [a, b] : [b, a];
  const why = a === b ? `${a} and ${b} are the same number, so they are equal.` : `When we count, ${W(lo)} comes before ${W(hi)}, so ${hi} is greater than ${lo} and ${lo} is less than ${hi}.`;
  return make(level, `Which sentence about ${a} and ${b} is true?`, right.text, wrong.map((w) => [w.text, `${w.not}. ${why}`]), `${right.text} ${why}`);
}

/** "How many more coins are there?" / "How many fewer mooncakes are there?" after matching (or counting) two groups. */
export function howManyMore(rnd: Rnd, level: Level, tA: Thing, tB: Thing, a: number, b: number, kind: "more" | "fewer", how: "match" | "count" | "mixed", hi = 4): Question {
  const A = NOUN[tA], B = NOUN[tB], d = a - b; // a > b: more A, fewer B
  const asked = kind === "more" ? A : B;
  const question = how === "match" ? `Match the ${A[1]} and the ${B[1]}. How many ${kind} ${asked[1]} are there?` : `Count the ${A[1]} and the ${B[1]}. How many ${kind} ${asked[1]} are there?`;
  const pic: CountPic = how === "mixed" ? card([shuffled(rnd, [...many(a, tA), ...many(b, tB)])], seedOf(rnd)) : { kind: "pair", top: many(a, tA), bottom: many(b, tB), match: how === "match" };
  const on = Array.from({ length: d }, (_, i) => W(b + i + 1)).join(", ");
  const why = how === "match" ? `Match them in pairs: ${of(d, A)} ${has(d)} no ${B[0]}.` : `Count them: ${of(a, A)} and ${of(b, B)}. From ${b}, count on to ${a}: ${on}. That is ${d} ${d === 1 ? "number" : "numbers"}.`;
  const opts = four(rnd, d, 0, hi);
  return make(level, question, String(d), opts.filter((o) => o !== d).map((o) => [String(o), o === 0 ? `0 would mean the same number of each. ${why}` : `Not ${o}. ${why}`]),
    `${d}. ${why} So there ${isAre(d)} ${d} ${kind} ${d === 1 ? asked[0] : asked[1]}.`, { pic });
}

/** "Is there a plate for every mooncake?" (A: a, the ones that need a partner; B: b, the partners). */
function enough(rnd: Rnd, level: Level, tA: Thing, tB: Thing, a: number, b: number, how: "match" | "count"): Question {
  const A = NOUN[tA], B = NOUN[tB], diff = b - a;
  const say = (d: number) => d === 0 ? `Yes, and no ${B[0]} is left over.` : d > 0 ? `Yes, and ${of(d, B)} ${isAre(d)} left over.` : `No: ${of(-d, A)} ${has(-d)} no ${B[0]}.`;
  const truth = (how === "match" ? "match them in pairs: " : `count them: ${of(a, A)} and ${of(b, B)}, so `)
    + (diff === 0 ? `every ${A[0]} gets a ${B[0]} and none is left over` : diff > 0 ? `every ${A[0]} gets a ${B[0]} and ${of(diff, B)} ${isAre(diff)} left over` : `${of(-diff, A)} ${has(-diff)} no ${B[0]}`);
  const others = shuffled(rnd, [-2, -1, 0, 1, 2].filter((d) => d !== diff)).slice(0, 3);
  return make(level, `Is there a ${B[0]} for every ${A[0]}?`, say(diff), others.map((d) => [say(d),
    d >= 0 && diff < 0 ? `Not every ${A[0]} has a ${B[0]}: ${truth}.` : d < 0 && diff >= 0 ? `Every ${A[0]} has a ${B[0]}: ${truth}.` : `Count again: ${truth}.`]),
  `${say(diff)} ${cap(truth)}.`, { pic: { kind: "pair", top: many(a, tA), bottom: many(b, tB), match: how === "match" } });
}

/** Two numbers from lo to hi: different, or (sometimes, when `same` allows) equal. */
export const twoNums = (rnd: Rnd, lo: number, hi: number, same = false): [number, number] => (same && rnd() < 0.35 ? ((n) => [n, n] as [number, number])(int(rnd, lo, hi)) : two(rnd, lo, hi));

/** The greater number first ("more" shows the bigger group first, "fewer" the smaller one: never the same question). */
const down = ([x, y]: [number, number]): [number, number] => (x > y ? [x, y] : [y, x]);
const up = ([x, y]: [number, number]): [number, number] => (x > y ? [y, x] : [x, y]);
const T2 = {
  same: (rnd: Rnd): Question[] => {
    const [p1, p2, p3] = shuffled(rnd, PAIRS), [a, b] = twoNums(rnd, 1, 3, true), [c, d] = twoNums(rnd, 3, 5, true), [e, f] = twoNums(rnd, 2, 5, true);
    return [comparePick(rnd, "easy", "same", p1[0], int(rnd, 1, 3), p1[1], false), sentences(rnd, "easy", ...p2, a, b, "match", "more"),
      comparePick(rnd, "medium", "same", p3[0], int(rnd, 3, 5), p3[1], false), sentences(rnd, "medium", ...p1, c, d, "match", "more"),
      comparePick(rnd, "hard", "same", p2[0], int(rnd, 2, 5), p2[1], true), sentences(rnd, "hard", ...p3, e, f, "count", "more")];
  },
  more: (rnd: Rnd): Question[] => {
    const [p1, p2, p3] = shuffled(rnd, PAIRS), [a, b] = down(two(rnd, 1, 4)), [c, d] = down(two(rnd, 2, 5)), [e, f] = down(two(rnd, 1, 5)), m = int(rnd, 2, 5), k = int(rnd, Math.max(1, m - 3), m - 1);
    return [comparePick(rnd, "easy", "more", p1[0], int(rnd, 2, 3), p1[1], false), sentences(rnd, "easy", ...p2, a, b, "match", "more"),
      comparePick(rnd, "medium", "more", p3[0], int(rnd, 3, 4), p3[1], true), sentences(rnd, "medium", ...p1, c, d, "match", "more"),
      howManyMore(rnd, "hard", ...p2, m, k, "more", "match"), sentences(rnd, "hard", ...p3, e, f, "count", "more")];
  },
  // 2.2.2 and 2.3.2 ask the same skill from its two sides, never the same question: "greater" shows the greater number
  // first (or two equal numbers), "less" the smaller number first.
  greater: (kind: "greater" | "less") => (rnd: Rnd): Question[] => {
    const G = kind === "greater", ord = ([x, y]: [number, number]): [number, number] => ((x > y) === G ? [x, y] : [y, x]);
    const [p1, p2, p3] = shuffled(rnd, PAIRS), [a, b] = ord(twoNums(rnd, 1, 3, G)), [c, d] = ord(two(rnd, 2, 4)), [e, f] = ord(twoNums(rnd, 3, 5, G)), [g, h] = ord(twoNums(rnd, 1, 5));
    return [sentences(rnd, "easy", ...p1, a, b, "match", "greater"), sentences(rnd, "easy", ...p2, c, d, "match", "greater"),
      numPick(rnd, "medium", kind, G ? int(rnd, 2, 3) : int(rnd, 1, 2)), sentences(rnd, "medium", ...p3, e, f, "match", "greater"),
      numSentences(rnd, "hard", g, h), numPick(rnd, "hard", kind, G ? int(rnd, 3, 4) : int(rnd, 2, 3))];
  },
  fewer: (rnd: Rnd): Question[] => {
    const [p1, p2, p3] = shuffled(rnd, PAIRS), [f, e] = down(two(rnd, 1, 5)), [b, a] = down(two(rnd, 1, 4)), [d, c] = down(two(rnd, 2, 5)), m = int(rnd, 2, 5), k = int(rnd, Math.max(1, m - 3), m - 1);
    return [comparePick(rnd, "easy", "fewer", p1[0], int(rnd, 2, 3), p1[1], false), sentences(rnd, "easy", ...p2, a, b, "match", "more"),
      comparePick(rnd, "medium", "fewer", p3[0], int(rnd, 2, 3), p3[1], true), sentences(rnd, "medium", ...p1, c, d, "match", "more"),
      howManyMore(rnd, "hard", ...p2, m, k, "fewer", "match"), sentences(rnd, "hard", ...p3, e, f, "count", "more")];
  },
  fewerMore: (rnd: Rnd): Question[] => {
    const [p1, p2, p3] = shuffled(rnd, PAIRS), [c, d] = two(rnd, 1, 5), [e, f] = two(rnd, 2, 5), m = int(rnd, 2, 5), k = int(rnd, Math.max(1, m - 3), m - 1), m2 = int(rnd, 2, 5), k2 = int(rnd, Math.max(1, m2 - 3), m2 - 1);
    return [comparePick(rnd, "easy", "more", p1[0], int(rnd, 2, 3), p1[1], false), comparePick(rnd, "easy", "fewer", p2[0], int(rnd, 2, 3), p2[1], false),
      sentences(rnd, "medium", ...p3, c, d, "match", "more"), sentences(rnd, "medium", ...p1, e, f, "match", "more"),
      howManyMore(rnd, "hard", ...p2, m, k, "more", "match"), howManyMore(rnd, "hard", ...p3, m2, k2, "fewer", "match")];
  },
  byCountingGLE: (rnd: Rnd): Question[] => {
    const [p1, p2, p3] = shuffled(rnd, PAIRS), [a, b] = twoNums(rnd, 1, 3, true), [c, d] = two(rnd, 2, 4), [e, f] = twoNums(rnd, 3, 5, true), [g, h] = two(rnd, 1, 5), [i, j] = twoNums(rnd, 2, 5, true), [k, l] = twoNums(rnd, 1, 5, true);
    return [sentences(rnd, "easy", ...p1, a, b, "count", "greater"), sentences(rnd, "easy", ...p2, c, d, "count", "greater"),
      sentences(rnd, "medium", ...p3, e, f, "count", "greater"), numSentences(rnd, "medium", g, h),
      sentences(rnd, "hard", ...p1, i, j, "count", "greater"), numSentences(rnd, "hard", k, l)];
  },
  byCountingFM: (rnd: Rnd): Question[] => {
    const [p1, p2, p3] = shuffled(rnd, PAIRS), [a, b] = two(rnd, 1, 4), [c, d] = two(rnd, 2, 5), m = int(rnd, 2, 5), k = int(rnd, Math.max(1, m - 3), m - 1), m2 = int(rnd, 3, 5), k2 = int(rnd, Math.max(1, m2 - 3), m2 - 1);
    return [sentences(rnd, "easy", ...p1, a, b, "count", "more"), comparePick(rnd, "easy", "more", p2[0], int(rnd, 2, 3), p2[1], true),
      comparePick(rnd, "medium", "fewer", p3[0], int(rnd, 2, 3), p3[1], true), sentences(rnd, "medium", ...p2, c, d, "count", "more"),
      howManyMore(rnd, "hard", ...p3, m, k, "more", "count"), howManyMore(rnd, "hard", ...p1, m2, k2, "fewer", "count")];
  },
  mixedGroup: (rnd: Rnd): Question[] => {
    const [p1, p2, p3] = shuffled(rnd, PAIRS), [a, b] = two(rnd, 1, 3), [c, d] = twoNums(rnd, 2, 4, true), m = int(rnd, 3, 5), k = int(rnd, Math.max(1, m - 3), m - 1), [e, f] = twoNums(rnd, 1, 5, true);
    const r = int(rnd, 2, 4), o = int(rnd, 1, 5 - r);
    return [countKind(rnd, "easy", `How many ${NOUN[p1[0]][1]} are there?`, NOUN[p1[0]], "things", r, [{ noun: NOUN[p1[1]], n: o }], card([shuffled(rnd, [...many(r, p1[0]), ...many(o, p1[1])])], seedOf(rnd)), 1, 5),
      sentences(rnd, "easy", ...p2, a, b, "mixed", "more"), sentences(rnd, "medium", ...p3, c, d, "mixed", "more"), sentences(rnd, "medium", ...p1, ...two(rnd, 1, 4), "mixed", "more"),
      howManyMore(rnd, "hard", ...p2, m, k, "more", "mixed"), sentences(rnd, "hard", ...p3, e, f, "mixed", "greater")];
  },
  numbersGLE: (rnd: Rnd): Question[] => [numSentences(rnd, "easy", ...up(two(rnd, 1, 3))), numPick(rnd, "easy", "greater", int(rnd, 2, 3)), numPick(rnd, "medium", "less", int(rnd, 1, 3)),
    numSentences(rnd, "medium", ...up(twoNums(rnd, 1, 5, true))), numSentences(rnd, "hard", ...up(two(rnd, 3, 5))), numSentences(rnd, "hard", ...up(twoNums(rnd, 0, 5, true)))],
  enough: (rnd: Rnd): Question[] => {
    const pairs: [Thing, Thing][] = [["mooncake", "plate"], ["star", "heart"], ["coin", "mooncake"]];
    // each question its own pair of things (in turn) and its own numbers: no two questions of a quiz are the same
    const order = shuffled(rnd, pairs), seen = new Set<string>();
    let k = 0;
    const e = (level: Level, lo: number, hi: number, how: "match" | "count") => {
      const p = order[k++ % order.length];
      for (;;) {
        const a = int(rnd, lo, hi), b = a + int(rnd, -2, 2);
        if (b < 1 || b > 5 || seen.has(`${p}${a}${b}`)) continue;
        seen.add(`${p}${a}${b}`);
        return enough(rnd, level, ...p, a, b, how);
      }
    };
    return [e("easy", 1, 3, "match"), e("easy", 1, 3, "match"), e("medium", 3, 5, "match"), e("medium", 2, 5, "match"), e("hard", 2, 5, "count"), e("hard", 3, 5, "count")];
  },
  fewerMoreSame: (rnd: Rnd): Question[] => {
    const [p1, p2, p3] = shuffled(rnd, PAIRS), [c, d] = twoNums(rnd, 2, 5, true), [e, f] = twoNums(rnd, 1, 5, true), [g, h] = twoNums(rnd, 2, 5, true);
    return [comparePick(rnd, "easy", "same", p1[0], int(rnd, 1, 3), p1[1], false), comparePick(rnd, "easy", "more", p2[0], int(rnd, 2, 3), p2[1], false),
      comparePick(rnd, "medium", "fewer", p3[0], int(rnd, 2, 3), p3[1], true), sentences(rnd, "medium", ...p1, c, d, "match", "more"),
      sentences(rnd, "hard", ...p2, e, f, "count", "more"), sentences(rnd, "hard", ...p3, g, h, "mixed", "more")];
  },
  twoNumbers: (rnd: Rnd): Question[] => [numSentences(rnd, "easy", ...down(two(rnd, 1, 3))), numSentences(rnd, "easy", ...down(two(rnd, 1, 4))), numSentences(rnd, "medium", ...down(two(rnd, 2, 5))),
    numSentences(rnd, "medium", ...down(twoNums(rnd, 1, 5, true))), numSentences(rnd, "hard", ...down(two(rnd, 3, 5))), numPick(rnd, "hard", pick(rnd, ["greater", "less"] as ("greater" | "less")[]), int(rnd, 2, 3))],
  greaterLess: (rnd: Rnd): Question[] => [numPick(rnd, "easy", "greater", int(rnd, 2, 3)), numPick(rnd, "easy", "less", int(rnd, 1, 2)), numSentences(rnd, "medium", ...two(rnd, 1, 5)),
    numPick(rnd, "medium", "greater", int(rnd, 3, 4)), numPick(rnd, "hard", "less", int(rnd, 2, 3)), numSentences(rnd, "hard", ...twoNums(rnd, 0, 5, true))],
};

export const MATCH: IntroPart = { heading: "Matching", text: "To compare two groups, match them in pairs, one with one. Things left over show which group has more; the other group has fewer. If nothing is left over, there are as many of one as of the other." };
export const COUNT2: IntroPart = { heading: "Counting to compare", text: "Count each group: the group with the greater number has more. The same count means the same number." };
export const GLE: IntroPart = { heading: "Greater, less, equal", text: "When we count, a number that comes later is greater, and a number that comes earlier is less. Two numbers that are the same are equal." };
export const TRUE1: IntroPart = { heading: "Which sentence is true?", text: "Check each sentence with the picture or the numbers: only one is true." };
export const HOWMANY: IntroPart = { heading: "How many more?", text: "After matching, count the things that are left over: that is how many more there are in one group, and how many fewer in the other." };
export const PICK2: IntroPart = { heading: "Choosing a picture", text: "Count the things in the question's picture, then find the picture with as many, more or fewer, as asked." };
export const exA = ex("Three apples and two birds. Match each bird with an apple: one apple is left over. So there are **more** apples than birds, and **fewer** birds than apples.");
export const exN = ex("Which is greater, 6 or 4? When we count, four comes before six, so **6** is greater than 4, and 4 is less than 6.");
const I2 = {
  same: [MATCH, PICK2, TRUE1, COUNT2, ex("Two apples and two birds: each bird gets an apple and none is left over. There are **as many** apples as birds.")],
  more: [MATCH, PICK2, TRUE1, HOWMANY, COUNT2, exA],
  greater: [MATCH, GLE, TRUE1, exN],
  less: [MATCH, { heading: "Less", text: "The group with nothing left over has the smaller number: that number is less. When we count, a number that comes earlier is less, and a number that comes later is greater." }, TRUE1,
    ex("Seven birds and nine apples: match them, and two apples are left over. When we count, seven comes before nine, so **7** is less than 9, and 9 is greater than 7.")],
  fewer: [MATCH, PICK2, TRUE1, HOWMANY, COUNT2, exA],
  fewerMore: [MATCH, PICK2, TRUE1, HOWMANY, exA],
  byCountingGLE: [COUNT2, GLE, TRUE1, exN],
  byCountingFM: [COUNT2, PICK2, TRUE1, { heading: "How many more?", text: "Count both groups. From the smaller number, count on to the greater one: how many numbers you count on is how many more." }, ex("Five apples and three birds: from three, count on four, five. That is 2 numbers, so there are **2** more apples.")],
  mixedGroup: [{ heading: "A mixed group", text: "When two kinds are mixed together, count one kind first, then the other. Each kind has its own shape. Then compare the two numbers." }, ONLY, GLE, TRUE1, { heading: "How many more?", text: "From the smaller number, count on to the greater one: how many numbers you count on is how many more." }, ex("Four apples and one bird mixed on a table: count the apples (4), then the bird (1). 4 is greater than 1, so there are **more** apples.")],
  numbersGLE: [GLE, TRUE1, exN],
  enough: [{ heading: "Are there enough?", text: "Match each thing with one partner. If every thing gets a partner, there are enough, and some partners may be left over. If a thing has no partner, there are not enough." }, COUNT2, ex("Three birds and four nests: each bird gets a nest and one nest is left over, so there are **enough** nests.")],
  fewerMoreSame: [MATCH, COUNT2, PICK2, TRUE1, ex("Two apples and three birds: match them, and one bird has no apple. There are **fewer** apples than birds.")],
  twoNumbers: [GLE, TRUE1, exN],
  greaterLess: [GLE, { heading: "Choosing a number", text: "A number greater than another comes after it when we count; a number less than another comes before it." }, TRUE1, exN],
};

/** The chapters of Topic 2, in course order. */
export const CHAPTERS: GkChapter[] = [
  { id: "gk-2.1.1", intro: I2.same, quiz: T2.same },
  { id: "gk-2.2.1", intro: I2.more, quiz: T2.more },
  { id: "gk-2.2.2", intro: I2.greater, quiz: T2.greater("greater") },
  { id: "gk-2.3.1", intro: I2.fewer, quiz: T2.fewer },
  { id: "gk-2.3.2", intro: I2.less, quiz: T2.greater("less") },
  { id: "gk-2.3.3", intro: I2.fewerMore, quiz: T2.fewerMore },
  { id: "gk-2.4.1", intro: I2.byCountingGLE, quiz: T2.byCountingGLE },
  { id: "gk-2.4.2", intro: I2.byCountingFM, quiz: T2.byCountingFM },
  { id: "gk-2.4.3", intro: I2.mixedGroup, quiz: T2.mixedGroup },
  { id: "gk-2.4.4", intro: I2.numbersGLE, quiz: T2.numbersGLE },
  { id: "gk-2.5.1", intro: I2.enough, quiz: T2.enough },
  { id: "gk-2.5.2", intro: I2.fewerMoreSame, quiz: T2.fewerMoreSame },
  { id: "gk-2.5.3", intro: I2.twoNumbers, quiz: T2.twoNumbers },
  { id: "gk-2.5.4", intro: I2.greaterLess, quiz: T2.greaterLess },
];
