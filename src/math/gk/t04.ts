// Math mode M9, Kindergarten Topic 4 (split from src/math/gk.ts, audit T2: one file per Topic).
// ==== Topic 4: Compare Numbers 0 to 10 ====
import type { IntroPart, Level, Question } from "../course";
import type { CountPic, Thing } from "../../render/art-count";
import { card, countKind, ex, four, type GkChapter, int, isAre, make, many, missing, NOUN, of, pick, PICK, type Rnd, row10, seedOf, shuffled, two, W } from "./shared";
import { comparePick, COUNT2, exA, exN, GLE, HOWMANY, howManyMore, MATCH, numPick, numSentences, PAIRS, PICK2, sentences, TRUE1, twoNums } from "./t02";
import { nextTwo, split, ten } from "./t03";

/** Two different numbers from lo to hi whose difference is at most `most`. */
export const close = (rnd: Rnd, lo: number, hi: number, most = 4): [number, number] => { for (;;) { const [a, b] = two(rnd, lo, hi); if (Math.abs(a - b) <= most) return [a, b]; } };
/** A bigger and a smaller number for "how many more": a − b from 1 to 4. */
export const moreLess = (rnd: Rnd, lo: number, hi: number): [number, number] => { const a = int(rnd, lo + 1, hi), b = int(rnd, Math.max(lo, a - 4), a - 1); return [a, b]; };

/** "Count the coins. Which number is greater than / less than / equal to the number of coins?" */
function countThen(rnd: Rnd, level: Level, kind: "greater" | "less" | "equal", t: Thing, n: number, pic: CountPic): Question {
  const N = NOUN[t], opts = kind === "greater" ? [n - 2, n - 1, n, n + 1] : kind === "less" ? [n - 1, n, n + 1, n + 2] : four(rnd, n, 0, 10);
  const m = kind === "greater" ? n + 1 : kind === "less" ? n - 1 : n, rel = kind === "equal" ? "equal to" : `${kind} than`;
  return make(level, `Count the ${N[1]}. Which number is ${rel} the number of ${N[1]}?`, String(m), opts.filter((o) => o !== m).map((o) => [String(o),
    o === n ? `There are ${n} ${N[1]}, and ${o} is equal to ${n}, not ${kind === "equal" ? "different" : kind}.`
      : o < n ? `There ${isAre(n)} ${of(n, N)}, and ${o} is less than ${n}${kind === "less" ? ", but it is not the one asked: count again" : ""}.` : `There ${isAre(n)} ${of(n, N)}, and ${o} is greater than ${n}${kind === "greater" ? ", but it is not the one asked: count again" : ""}.`]),
  `${m}. There ${isAre(n)} ${of(n, N)}${kind === "equal" ? `, and ${m} is equal to ${n}` : `, and when we count, ${W(m)} comes ${kind === "greater" ? "after" : "before"} ${W(n)}`}.`, { pic, shuffle: true });
}

/** "Count back: 9, 8, 7, ___. What number comes next?" */
export function down(rnd: Rnd, level: Level, start: number, len: number, hi = 10): Question {
  const seq = Array.from({ length: len }, (_, i) => start - i), last = seq[len - 1], n = last - 1, opts = four(rnd, n, 0, hi);
  return make(level, `Count back: ${seq.join(", ")}, ___. What number comes next?`, String(n), opts.filter((o) => o !== n).map((o) => [String(o),
    seq.includes(o) ? `${o} is already in the line. Counting back, each number is one less.` : o > last ? `${o} counts up. This line counts back, one less each time.` : `You skipped a number. One less than ${last} is the next one.`]),
  `${n}. Counting back, ${W(n)} comes right after ${W(last)}: it is one less.`, { shuffle: true });
}

/** One more / one less with a picture (things in rows of 5, or a ten frame): "There are 6 coins. One more coin comes. How many coins are there now?" */
function oneMorePic(rnd: Rnd, level: Level, kind: "more" | "less", t: Thing, n: number, frame: boolean): Question {
  const N = NOUN[t], m = kind === "more" ? n + 1 : n - 1, opts = four(rnd, m, 0, 10);
  const where = frame ? " on the ten frame" : "";
  const question = kind === "more" ? `There ${isAre(n)} ${of(n, N)}${where}. One more ${N[0]} comes. How many ${N[1]} are there now?` : `There ${isAre(n)} ${of(n, N)}${where}. One ${N[0]} goes away. How many ${N[1]} are there now?`;
  return make(level, question, String(m), opts.filter((o) => o !== m).map((o) => [String(o),
    o === n ? `${n} is how many there are now, before the change. ${kind === "more" ? "One more comes: count on one." : "One goes away: count back one."}`
      : kind === "more" && o === n - 1 ? `${o} is one less. One more is the next number after ${n}.` : kind === "less" && o === n + 1 ? `${o} is one more. One less is the number just before ${n}.` : `One ${kind} than ${n} is only one step away from ${n}, not ${Math.abs(o - n)}.`]),
  `${m}. One ${kind} than ${n} is ${m}: ${kind === "more" ? `count on from ${W(n)}, ${W(m)}` : `count back from ${W(n)}, ${W(m)}`}.`, { pic: frame ? ten(rnd, t, n) : row10(t, n) });
}

/** "Which picture shows one more coin than this one?" (the question's picture: n; the answers: n−1 to n+2 or n−2 to n+1). */
function oneMoreWhich(rnd: Rnd, level: Level, kind: "more" | "less", t: Thing, n: number, frame: boolean): Question {
  const N = NOUN[t], m = kind === "more" ? n + 1 : n - 1, ks = four(rnd, m, 0, 10);
  const word = frame ? "ten frame" : "picture", picOf = (k: number): CountPic => (frame ? ten(rnd, t, k) : row10(t, k)), label = (k: number) => of(k, N);
  const question = `Which ${word} shows one ${kind === "more" ? "more" : "fewer"} ${N[0]} than this one?`;
  return make(level, question, label(m), ks.filter((k) => k !== m).map((k) => [label(k),
    k === n ? `This ${word} has ${label(k)}, the same as the question's ${word}.` : `This ${word} has ${label(k)}: that is ${Math.abs(k - n)} ${k > n ? "more" : "fewer"} than ${n}, not one ${kind === "more" ? "more" : "fewer"}.`]),
  `${label(m)}. ${n} and one ${kind === "more" ? "more" : "fewer"} is ${m}: ${kind === "more" ? "count on" : "count back"} one.`, { pic: picOf(n), optionPics: Object.fromEntries(ks.map((k) => [label(k), picOf(k)])) });
}

/** "What is one more than 6?" / "What is one less than 6?" */
function oneMoreNum(rnd: Rnd, level: Level, kind: "more" | "less", n: number): Question {
  const m = kind === "more" ? n + 1 : n - 1, opts = four(rnd, m, 0, 10);
  return make(level, `What is one ${kind} than ${n}?`, String(m), opts.filter((o) => o !== m).map((o) => [String(o),
    o === n ? `${n} is the number itself. One ${kind} is one step ${kind === "more" ? "after" : "before"} it.` : `${o} is ${Math.abs(o - n)} ${o > n ? "more" : "less"} than ${n}, not one ${kind}.`]),
  `${m}. When we count, ${W(m)} comes right ${kind === "more" ? "after" : "before"} ${W(n)}.`, { shuffle: true });
}
/** "One more than ___ is 7." */
function oneMoreFind(rnd: Rnd, level: Level, kind: "more" | "less", m: number): Question {
  const n = kind === "more" ? m - 1 : m + 1, opts = four(rnd, n, 0, 10);
  return make(level, `One ${kind} than ___ is ${m}.`, String(n), opts.filter((o) => o !== n).map((o) => [String(o),
    `One ${kind} than ${o} is ${kind === "more" ? o + 1 : o - 1}, not ${m}.`]),
  `${n}. One ${kind} than ${n} is ${m}: ${W(m)} comes right ${kind === "more" ? "after" : "before"} ${W(n)}.`, { shuffle: true });
}

const T4 = {
  matching: (rnd: Rnd): Question[] => {
    const [p1, p2, p3] = shuffled(rnd, PAIRS), [a, b] = close(rnd, 3, 8), [c, d] = close(rnd, 5, 10), [m1, k1] = moreLess(rnd, 3, 10), [m2, k2] = moreLess(rnd, 4, 10);
    return [comparePick(rnd, "easy", "more", p1[0], int(rnd, 3, 6), p1[1], false, 10), comparePick(rnd, "easy", "fewer", p2[0], int(rnd, 3, 6), p2[1], false, 10),
      sentences(rnd, "medium", ...p3, a, b, "match", "more"), sentences(rnd, "medium", ...p1, c, d, "match", "more"),
      howManyMore(rnd, "hard", ...p2, m1, k1, "more", "match"), howManyMore(rnd, "hard", ...p3, m2, k2, "fewer", "match")];
  },
  counting: (rnd: Rnd): Question[] => {
    const [p1, p2, p3] = shuffled(rnd, PAIRS), [a, b] = close(rnd, 3, 8), [c, d] = close(rnd, 5, 10), [m1, k1] = moreLess(rnd, 4, 10), [e, f] = close(rnd, 4, 10);
    return [sentences(rnd, "easy", ...p1, a, b, "count", "more"), comparePick(rnd, "easy", "more", p2[0], int(rnd, 3, 7), p2[1], true, 10),
      comparePick(rnd, "medium", "fewer", p3[0], int(rnd, 3, 8), p3[1], true, 10), sentences(rnd, "medium", ...p2, c, d, "count", "more"),
      howManyMore(rnd, "hard", ...p3, m1, k1, "more", "count"), sentences(rnd, "hard", ...p1, e, f, "count", "greater")];
  },
  gle: (rnd: Rnd): Question[] => {
    const [p1, p2, p3] = shuffled(rnd, PAIRS);
    return [sentences(rnd, "easy", ...p1, ...twoNums(rnd, 3, 7, true), "count", "greater"), sentences(rnd, "easy", ...p2, ...close(rnd, 4, 8), "count", "greater"),
      sentences(rnd, "medium", ...p3, ...twoNums(rnd, 5, 10, true), "count", "greater"), numSentences(rnd, "medium", ...two(rnd, 3, 10)),
      sentences(rnd, "hard", ...p1, ...twoNums(rnd, 6, 10, true), "count", "greater"), numSentences(rnd, "hard", ...two(rnd, 5, 10))];
  },
  mixed: (rnd: Rnd): Question[] => {
    const [p1, p2, p3] = shuffled(rnd, PAIRS), [r, o] = split(rnd, 10), [m, k] = moreLess(rnd, 3, 7);
    return [countKind(rnd, "easy", `How many ${NOUN[p1[0]][1]} are there?`, NOUN[p1[0]], "things", r, [{ noun: NOUN[p1[1]], n: o }], card([shuffled(rnd, [...many(r, p1[0]), ...many(o, p1[1])])], seedOf(rnd)), 1, 10),
      sentences(rnd, "easy", ...p2, ...close(rnd, 2, 6), "mixed", "more"), sentences(rnd, "medium", ...p3, ...twoNums(rnd, 3, 7, true), "mixed", "more"),
      sentences(rnd, "medium", ...p1, ...close(rnd, 3, 7), "mixed", "more"), howManyMore(rnd, "hard", ...p2, m, k, "more", "mixed"),
      sentences(rnd, "hard", ...p3, ...twoNums(rnd, 3, 7, true), "mixed", "greater")];
  },
  twoNumbers: (rnd: Rnd): Question[] => [numSentences(rnd, "easy", ...two(rnd, 1, 6)), numSentences(rnd, "easy", ...two(rnd, 3, 8)), numSentences(rnd, "medium", ...two(rnd, 5, 10)),
    numSentences(rnd, "medium", ...two(rnd, 2, 10)), numSentences(rnd, "hard", ...close(rnd, 6, 10, 2)), numPick(rnd, "hard", pick(rnd, ["greater", "less"] as ("greater" | "less")[]), int(rnd, 6, 8))],
  sequence: (rnd: Rnd): Question[] => [missing(rnd, "easy", int(rnd, 1, 6), 5, int(rnd, 1, 3), 0, 10), missing(rnd, "easy", int(rnd, 3, 7), 4, int(rnd, 1, 2), 0, 10),
    nextTwo(rnd, "medium", int(rnd, 3, 5), 3), down(rnd, "medium", int(rnd, 6, 10), 3), missing(rnd, "hard", int(rnd, 5, 6), 5, int(rnd, 1, 3), 0, 10), down(rnd, "hard", int(rnd, 7, 10), 4)],
  countThen: (rnd: Rnd): Question[] => {
    const [a, b, c, d, e, f] = [int(rnd, 3, 8), int(rnd, 3, 8), int(rnd, 4, 9), int(rnd, 4, 9), int(rnd, 5, 9), int(rnd, 4, 9)];
    return [countThen(rnd, "easy", "equal", "coin", a, row10("coin", a)), countThen(rnd, "easy", "greater", "mooncake", b, row10("mooncake", b)),
      countThen(rnd, "medium", "less", "star", c, row10("star", c)), countThen(rnd, "medium", "greater", "heart", d, card([many(d, "heart")], seedOf(rnd))),
      countThen(rnd, "hard", "less", "coin", e, card([many(e, "coin")], seedOf(rnd))), countThen(rnd, "hard", pick(rnd, ["greater", "less"] as const), "lantern", f, ten(rnd, "lantern", f, true))];
  },
  greaterLess: (rnd: Rnd): Question[] => [numPick(rnd, "easy", "greater", int(rnd, 3, 6)), numPick(rnd, "easy", "less", int(rnd, 2, 6)), numPick(rnd, "medium", "greater", int(rnd, 5, 9)),
    numPick(rnd, "medium", "less", int(rnd, 4, 8)), numSentences(rnd, "hard", ...close(rnd, 4, 10, 2)), numSentences(rnd, "hard", ...two(rnd, 0, 10))],
  oneMorePictures: (rnd: Rnd): Question[] => {
    const [a, b] = two(rnd, 2, 6), [c, d] = two(rnd, 5, 9);
    return [oneMorePic(rnd, "easy", "more", "coin", a, false), oneMorePic(rnd, "easy", "more", "mooncake", b, false), oneMoreWhich(rnd, "medium", "more", "star", c, false),
      oneMorePic(rnd, "medium", "more", "heart", c, false), oneMoreWhich(rnd, "hard", "more", "coin", d, false), oneMorePic(rnd, "hard", "more", "star", int(rnd, 7, 9), false)];
  },
  oneMoreFrames: (rnd: Rnd): Question[] => {
    const [a, b] = two(rnd, 2, 6), [c, d] = two(rnd, 5, 9);
    return [oneMorePic(rnd, "easy", "more", "lantern", a, true), oneMorePic(rnd, "easy", "more", "coin", b, true), oneMoreWhich(rnd, "medium", "more", "lantern", c, true),
      oneMorePic(rnd, "medium", "more", "mooncake", c, true), oneMoreWhich(rnd, "hard", "more", "coin", d, true), oneMorePic(rnd, "hard", "more", "star", int(rnd, 7, 9), true)];
  },
  oneMore: (rnd: Rnd): Question[] => {
    const [a, b] = two(rnd, 1, 5), [c, d] = two(rnd, 4, 9);
    return [oneMoreNum(rnd, "easy", "more", a), oneMoreNum(rnd, "easy", "more", b), oneMoreNum(rnd, "medium", "more", c), oneMoreNum(rnd, "medium", "more", d),
      oneMoreFind(rnd, "hard", "more", int(rnd, 3, 7)), oneMoreFind(rnd, "hard", "more", int(rnd, 8, 10))];
  },
  oneLessPictures: (rnd: Rnd): Question[] => {
    const [a, b] = two(rnd, 3, 7), [c, d] = two(rnd, 5, 10);
    return [oneMorePic(rnd, "easy", "less", "coin", a, false), oneMorePic(rnd, "easy", "less", "mooncake", b, false), oneMoreWhich(rnd, "medium", "less", "star", c, false),
      oneMorePic(rnd, "medium", "less", "heart", c, false), oneMoreWhich(rnd, "hard", "less", "coin", d, false), oneMorePic(rnd, "hard", "less", "star", int(rnd, 8, 10), false)];
  },
  oneLessFrames: (rnd: Rnd): Question[] => {
    const [a, b] = two(rnd, 3, 7), [c, d] = two(rnd, 5, 10);
    return [oneMorePic(rnd, "easy", "less", "lantern", a, true), oneMorePic(rnd, "easy", "less", "coin", b, true), oneMoreWhich(rnd, "medium", "less", "lantern", c, true),
      oneMorePic(rnd, "medium", "less", "mooncake", c, true), oneMoreWhich(rnd, "hard", "less", "coin", d, true), oneMorePic(rnd, "hard", "less", "star", int(rnd, 8, 10), true)];
  },
};

const MORE1: IntroPart = { heading: "One more, one less", text: "One more is the next number when we count: count on one step. One less is the number just before: count back one step." };
const exM = ex("Eleven birds, and one more comes: count on from eleven, twelve. There are **12** birds.");
const I4 = {
  matching: [MATCH, PICK2, TRUE1, HOWMANY, exA],
  counting: [COUNT2, GLE, PICK2, TRUE1, { heading: "How many more?", text: "From the smaller number, count on to the greater one: how many numbers you count on is how many more." }, exA],
  gle: [COUNT2, GLE, TRUE1, exN],
  mixed: [{ heading: "A mixed group", text: "When two kinds are mixed together, count one kind first, then the other. Each kind has its own shape. Then compare the two numbers." }, GLE, TRUE1, { heading: "How many more?", text: "From the smaller number, count on to the greater one: how many numbers you count on is how many more." }, ex("Four apples and one bird mixed on a table: 4 is greater than 1, so there are **more** apples.")],
  twoNumbers: [GLE, TRUE1, ex("Which is greater, 12 or 11? When we count, eleven comes before twelve, so **12** is greater.")],
  sequence: [{ heading: "Sequences", text: "In a counting line each number is one more than the one before. Counting back, each number is one less. Find the missing number by counting along the line." }, ex("Fourteen, thirteen, twelve, ___: counting back, the next number is **11**.")],
  countThen: [{ heading: "Count first", text: "Count the things in the picture. Then compare: a greater number comes after it when we count, a smaller number comes before it, and an equal number is the same." }, ex("Twelve birds: 13 is greater than 12, 11 is less, and **12** is equal.")],
  greaterLess: [GLE, { heading: "Choosing a number", text: "A number greater than another comes after it when we count; a number less than another comes before it." }, TRUE1, ex("Which is greater than 11? **12**, because twelve comes after eleven.")],
  oneMore: [MORE1, { heading: "Pictures and frames", text: "Count the things, then think of one more coming (or one going away). On a ten frame, one more fills the next empty box." }, PICK, exM],
  oneMoreNum: [MORE1, { heading: "Finding the number", text: "If one more than a number is 7, the number is the one just before 7." }, exM],
  oneLess: [MORE1, { heading: "Pictures and frames", text: "Count the things, then think of one going away. On a ten frame, one less empties the last full box." }, PICK, ex("Twelve birds, and one flies away: count back from twelve, eleven. There are **11** birds.")],
};

/** The chapters of Topic 4, in course order. */
export const CHAPTERS: GkChapter[] = [
  { id: "gk-4.1.1", intro: I4.matching, quiz: T4.matching },
  { id: "gk-4.2.1", intro: I4.counting, quiz: T4.counting },
  { id: "gk-4.3.1", intro: I4.gle, quiz: T4.gle },
  { id: "gk-4.3.2", intro: I4.mixed, quiz: T4.mixed },
  { id: "gk-4.4.1", intro: I4.twoNumbers, quiz: T4.twoNumbers },
  { id: "gk-4.4.2", intro: I4.sequence, quiz: T4.sequence },
  { id: "gk-4.4.3", intro: I4.countThen, quiz: T4.countThen },
  { id: "gk-4.4.4", intro: I4.greaterLess, quiz: T4.greaterLess },
  { id: "gk-4.5.1", intro: I4.oneMore, quiz: T4.oneMorePictures },
  { id: "gk-4.5.2", intro: I4.oneMore, quiz: T4.oneMoreFrames },
  { id: "gk-4.5.3", intro: I4.oneMoreNum, quiz: T4.oneMore },
  { id: "gk-4.5.4", intro: I4.oneLess, quiz: T4.oneLessPictures },
  { id: "gk-4.5.5", intro: I4.oneLess, quiz: T4.oneLessFrames },
];
