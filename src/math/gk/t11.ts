// Math mode M9, Kindergarten Topic 11 (split from src/math/gk.ts, audit T2: one file per Topic).
// ==== Topic 11: Count Numbers to 100 ====
import type { CountPic, Thing } from "../../render/art-count";
import type { IntroPart, Level, Question } from "../course";
import { cap, counting, ex, four, type GkChapter, int, make, many, missing, next, type Noun, NOUN, type Rnd, shuffled, there, W } from "./shared";
import { nextTwo } from "./t03";
import { type Opt, pickOne } from "./t05";
import { six } from "./t06";
import { chartForward, chartMissing, chartMissing2, chartNext, chartNextTwo, chartPic, FWD } from "./t09";
import { chartTenMore } from "./t10";

/** "ten, twenty, thirty" (the first k tens). */
export const byTens = (k: number) => Array.from({ length: k }, (_, i) => W(10 * (i + 1))).join(", ");
/** How to count n by tens and then by ones: "Count the rods by tens: ten, twenty. Then count on by ones: twenty-one, twenty-two." */
const tensOnes = (n: number, what: string) => { const T = Math.floor(n / 10), O = n % 10;
  return T === 0 ? `Count by ones: ${counting(n)}.` : `Count the ${what} by tens: ${byTens(T)}.${O ? ` Then count on by ones: ${Array.from({ length: O }, (_, i) => W(10 * T + i + 1)).join(", ")}.` : ""}`; };
/** n things on full ten frames and the rest on the last frame (`anyBoxes`: the rest in any of its boxes). */
const frames30 = (rnd: Rnd, t: Thing, n: number, anyBoxes = false): CountPic => {
  const k = Math.max(1, Math.ceil(n / 10)), full = Math.floor(n / 10), rest = n - 10 * full;
  const last: (Thing | null)[] = k > full ? [...many(rest, t), ...many(10 - rest, null)] : [];
  return { kind: "frame", cells: [...many(10 * full, t), ...(anyBoxes ? shuffled(rnd, last) : last)] };
};
export const blocksOf = (n: number, slots?: number): CountPic => (slots ? { kind: "blocks", tens: Math.floor(n / 10), ones: n % 10, slots } : { kind: "blocks", tens: Math.floor(n / 10), ones: n % 10 });
const rowsOf = (t: Thing, n: number, rows?: number): CountPic => (rows ? { kind: "tenRows", t, n, rows } : { kind: "tenRows", t, n });
/** "How many … ?" past ten, counted by tens and then by ones. The wrong answers are the real slips: one ten left out or
 * one too many, one of the ones left out or counted two times, the tens and ones swapped. */
export function countTens(rnd: Rnd, level: Level, question: string, noun: Noun, n: number, pic: CountPic, what: string, [lo, hi]: [number, number]): Question {
  const T = Math.floor(n / 10), O = n % 10, rev = O * 10 + T;
  const cand: [number, string][] = [[n - 10, `You left out a ten. ${cap(tensOnes(n, what))}`], [n + 10, `That is one ten too many. ${cap(tensOnes(n, what))}`],
    [n - 1, `You left out one of the ones. ${cap(tensOnes(n, what))}`], [n + 1, `One of the ones was counted two times. ${cap(tensOnes(n, what))}`],
    [rev, `That swaps the tens and the ones: there ${T === 1 ? "is" : "are"} ${T} ${T === 1 ? "ten" : "tens"} and ${O} more, ${n}.`],
    [n - 2, `You left out two of the ones. ${cap(tensOnes(n, what))}`], [n + 2, `Two of the ones were counted two times. ${cap(tensOnes(n, what))}`]];
  const ok = cand.filter(([o], i) => o >= lo && o <= hi && o !== n && (i !== 4 || (O > 0 && T > 0 && O !== T)) && cand.findIndex(([x]) => x === o) === i);
  const wrong = [...shuffled(rnd, ok.filter((x) => cand.indexOf(x) < 5)), ...ok.filter((x) => cand.indexOf(x) >= 5)].slice(0, 3); // two-off slips only when the others run short
  return make(level, question, String(n), wrong.map(([o, t]) => [String(o), t]), `${n}. ${tensOnes(n, what)} ${there(n, noun)}`, { pic });
}
/** "How many … ?" of k whole tens (counted by tens): the answers are tens. */
export function countGroups(rnd: Rnd, level: Level, question: string, noun: Noun, k: number, pic: CountPic, what: string, hi = 10): Question {
  const n = 10 * k, opts = four(rnd, k, 1, hi).map((x) => 10 * x);
  return make(level, question, String(n), opts.filter((o) => o !== n).map((o) => [String(o), o < n ? `There ${k === 1 ? "is" : "are"} more ${what} than that. Count every one of them by tens: ${byTens(k)}.` : `There are fewer ${what} than that. Count each of them once, by tens: ${byTens(k)}.`]),
    `${n}. Count the ${what} by tens: ${byTens(k)}. ${there(n, noun)}`, { pic });
}
/** "Which blocks show 27?" */
export function whichBlocks(rnd: Rnd, level: Level, n: number, hi: number): Question {
  const lab = (x: number) => `${Math.floor(x / 10)} rods and ${x % 10} cubes`, slots = Math.floor(hi / 10);
  const opts: Opt[] = [{ label: lab(n), pic: blocksOf(n, slots), ok: true, why: `${tensOnes(n, "rods")}` }];
  for (const x of [...shuffled(rnd, [n - 10, n + 10, n - 1, n + 1, (n % 10) * 10 + Math.floor(n / 10)]), n - 2, n + 2, n - 11]) {
    if (opts.length === 4) break;
    if (x < 1 || x > hi || x === n || opts.some((o) => o.label === lab(x))) continue;
    opts.push({ label: lab(x), pic: blocksOf(x, slots), ok: false, why: `These blocks show ${x}: ${tensOnes(x, "rods").replace(/^Count/, "count")}` });
  }
  return pickOne(rnd, level, `Which blocks show ${n}?`, opts);
}
/** "Count by tens: 20, 30, 40, ___" */
export function tensNext(rnd: Rnd, level: Level, start: number, len: number, hi = 100): Question {
  const seq = Array.from({ length: len }, (_, i) => start + 10 * i), last = seq[len - 1], n = last + 10;
  const cand: [number, string][] = [[last + 1, `${last + 1} counts by ones. Counting by tens, each number is ten more: after ${last} comes ${n}.`], [last, `${last} is already in the line. The next number is ten more than ${last}.`],
    [n + 10, `You skipped a ten: right after ${last} comes ${n}.`], [last - 10 > 0 ? last - 10 : n + 20, last - 10 > 0 ? `${last - 10} is already in the line. Counting by tens goes up.` : `You skipped tens: right after ${last} comes ${n}.`]];
  const wrong = shuffled(rnd, cand.filter(([o]) => o >= 1 && o <= hi)).slice(0, 3);
  return make(level, `Count by tens: ${seq.join(", ")}, ___`, String(n), wrong.map(([o, t]) => [String(o), t]), `${n}. Counting by tens: ${byTens(n / 10).split(", ").slice(start / 10 - 1).join(", ")}.`, { shuffle: true });
}
/** "Count by tens. Which number is missing? 10, 20, ___, 40" */
export function tensMissing(rnd: Rnd, level: Level, start: number, len: number, gap: number, hi = 100): Question {
  const seq = Array.from({ length: len }, (_, i) => start + 10 * i), n = seq[gap], opts = four(rnd, n / 10, 1, hi / 10).map((x) => 10 * x);
  return make(level, `Count by tens. Which number is missing? ${seq.map((x, i) => (i === gap ? "___" : String(x))).join(", ")}`, String(n), opts.filter((o) => o !== n).map((o) => [String(o),
    seq.includes(o) ? `${o} is already in the line. Look for the ten between ${n - 10} and ${n + 10}.` : `${o} does not come between ${n - 10} and ${n + 10}. Count by tens: ${W(n - 10)}, …, ${W(n + 10)}.`]),
  `${n}. Counting by tens, ${W(n)} comes between ${W(n - 10)} and ${W(n + 10)}.`, { shuffle: true });
}
/** "Start at 20. Count forward by tens 3 times. Where do you stop?" */
export function tensForward(rnd: Rnd, level: Level, s: number, k: number, hi = 100): Question {
  const n = s + 10 * k, steps = Array.from({ length: k }, (_, i) => W(s + 10 * (i + 1))).join(", ");
  const cand: [number, string][] = [[n - 10, `You stopped one ten too early. Say one ten for each step: ${steps}.`], [n + 10, `You went one ten too far. Count forward ${k} tens only: ${steps}.`],
    [s + k, `${s + k} counts forward by ones. Count by tens: ${steps}.`], [s, `${s} is where you start. Count forward ${k} tens: ${steps}.`]];
  const wrong = shuffled(rnd, cand.filter(([o], i) => o >= 1 && o <= hi && o !== n && cand.findIndex(([x]) => x === o) === i)).slice(0, 3);
  return make(level, `Start at ${s}. Count forward by tens ${k} times. Where do you stop?`, String(n), wrong.map(([o, t]) => [String(o), t]), `${n}. Start at ${s} and count forward by tens: ${steps}.`, { shuffle: true });
}
/** "Which numbers count by tens?" */
export function tensOrder(rnd: Rnd, level: Level, start: number): Question {
  const seq = [0, 1, 2, 3].map((i) => start + 10 * i), show = (a: number[]) => a.join(", ");
  const wrong: [string, string][] = shuffled(rnd, [
    [show([seq[0], seq[2], seq[1], seq[3]]), `${seq[1]} and ${seq[2]} are swapped: ${seq[1]} comes first.`],
    [show([0, 1, 2, 3].map((i) => start + i)), "These numbers count by ones, not by tens."],
    [show([seq[0], seq[1], seq[3], seq[3] + 10]), `This skips ${seq[2]}: counting by tens, each number is ten more than the one before.`],
    [show([...seq].reverse()), "These numbers count back. Counting by tens goes up, ten more each time."],
  ] as [string, string][]).slice(0, 3);
  return make(level, "Which numbers count by tens?", show(seq), wrong, `${show(seq)}. Each number is ten more than the number before it.`);
}
/** "What number is ten less than the shaded number?" (the box right above it). */
export function chartTenLess(_rnd: Rnd, level: Level, s: number, to: number): Question {
  const n = s - 10;
  return make(level, "What number is ten less than the shaded number?", String(n), [s - 1, s - 9, s - 11 >= 1 ? s - 11 : s + 10].map((o) => [String(o),
    o === s - 1 ? `${o} is one less: the box on the left. Ten less is the box right above the shaded one.` : `${o} is not right above ${s}. Ten less is the box right above the shaded one, in the same column.`]),
  `${n}. The shaded number is ${s}; the box right above it holds ${n}, ten less.`, { pic: chartPic([], [s], to), shuffle: true });
}
/** "The shaded numbers count by tens. Which number goes in the empty box?" (a column of the chart). */
export function chartByTens(_rnd: Rnd, level: Level, s: number, to: number): Question {
  const n = s + 30;
  return make(level, "The shaded numbers count by tens. Which number goes in the empty box?", String(n), [s + 21, s + 29, s + 31 <= to ? s + 31 : s + 40].filter((o) => o <= to).concat(s + 31 > to && s + 40 > to ? [s + 20] : []).map((o) => [String(o),
    o === s + 21 ? `${o} is one more than ${s + 20}. Counting by tens, the next number is ten more: the box right below.` : o === s + 20 ? `${o} is shaded already. The empty box comes after it.` : `${o} is not ten more than ${s + 20}. Ten more is the box right below, in the same column.`]),
  `${n}. Each shaded number is ten more than the one above it: ${W(s)}, ${W(s + 10)}, ${W(s + 20)}, then ${W(n)}.`, { pic: chartPic([n], [s, s + 10, s + 20], to), shuffle: true });
}

const T11 = {
  chart: (to: 30 | 50) => (rnd: Rnd): Question[] => [chartMissing(rnd, "easy", int(rnd, 2, 19), to), chartNext(rnd, "easy", int(rnd, 11, 19), "after", to), chartMissing(rnd, "medium", int(rnd, 21, to - 1), to),
    chartNext(rnd, "medium", int(rnd, 21, to), "before", to), chartMissing2(rnd, "hard", int(rnd, 12, 19), int(rnd, 22, to - 1), to), chartNext(rnd, "hard", 10 * int(rnd, 1, to / 10 - 1), "after", to)],
  forward30: (rnd: Rnd): Question[] => [next(rnd, "easy", int(rnd, 16, 20), 3, 1, 30), next(rnd, "easy", int(rnd, 20, 24), 2, 1, 30), nextTwo(rnd, "medium", int(rnd, 20, 24), 3),
    missing(rnd, "medium", int(rnd, 18, 22), 5, int(rnd, 1, 3), 1, 30), next(rnd, "hard", int(rnd, 25, 27), 3, 1, 30), missing(rnd, "hard", int(rnd, 24, 26), 5, int(rnd, 1, 3), 1, 30)],
  frames30: (rnd: Rnd): Question[] => {
    const [a, b, c, d, e, f] = [int(rnd, 11, 15), int(rnd, 14, 19), int(rnd, 18, 23), int(rnd, 20, 25), int(rnd, 23, 29), int(rnd, 25, 30)], o: [number, number] = [1, 30];
    return [countTens(rnd, "easy", "How many lanterns are on the ten frames?", NOUN.lantern, a, frames30(rnd, "lantern", a), "full ten frames", o),
      countTens(rnd, "easy", "How many coins are on the ten frames?", NOUN.coin, b, frames30(rnd, "coin", b), "full ten frames", o),
      countTens(rnd, "medium", "How many mooncakes are on the ten frames?", NOUN.mooncake, c, frames30(rnd, "mooncake", c, true), "full ten frames", o),
      countTens(rnd, "medium", "How many stars are on the ten frames?", NOUN.star, d, frames30(rnd, "star", d, true), "full ten frames", o),
      countTens(rnd, "hard", "How many hearts are on the ten frames?", NOUN.heart, e, frames30(rnd, "heart", e, true), "full ten frames", o),
      countTens(rnd, "hard", "How many coins are on the ten frames?", NOUN.coin, f, frames30(rnd, "coin", f, true), "full ten frames", o)];
  },
  blocks: (hi: 30 | 50) => (rnd: Rnd): Question[] => {
    const T = hi / 10, o: [number, number] = [1, hi], q = "How many cubes are there?", n = (lo: number, top: number) => { for (;;) { const x = int(rnd, lo, top); if (x % 10) return x; } };
    const [a, b, c, d, e] = hi === 50 ? [n(11, 29), n(31, 39), n(31, 49), n(31, 49), n(41, 49)] : [n(11, 19), n(12, 19), n(20, 29), n(21, 29), n(20, 29)];
    const k = int(rnd, 1, T);
    return [countGroups(rnd, "easy", q, NOUN.cube, k, blocksOf(10 * k), "rods"),
      countTens(rnd, "easy", q, NOUN.cube, a, blocksOf(a), "rods", o), countTens(rnd, "medium", q, NOUN.cube, b, blocksOf(b), "rods", o), countTens(rnd, "medium", q, NOUN.cube, c, blocksOf(c), "rods", o),
      whichBlocks(rnd, "hard", d, hi), countTens(rnd, "hard", q, NOUN.cube, e, blocksOf(e), "rods", o)];
  },
  groups: (rnd: Rnd): Question[] => {
    const [a, b, c, d, e, f] = [int(rnd, 1, 3), int(rnd, 2, 3), int(rnd, 3, 6), int(rnd, 4, 7), int(rnd, 6, 10), int(rnd, 7, 10)];
    return [countGroups(rnd, "easy", "How many cubes are there?", NOUN.cube, a, blocksOf(10 * a), "rods"), countGroups(rnd, "easy", "How many coins are on the ten frames?", NOUN.coin, b, frames30(rnd, "coin", 10 * b), "full ten frames"),
      countGroups(rnd, "medium", "How many stars are there?", NOUN.star, c, rowsOf("star", 10 * c), "rows"), countGroups(rnd, "medium", "How many cubes are there?", NOUN.cube, d, blocksOf(10 * d), "rods"),
      countGroups(rnd, "hard", "How many hearts are there?", NOUN.heart, e, rowsOf("heart", 10 * e), "rows"), countGroups(rnd, "hard", "How many cubes are there?", NOUN.cube, f, blocksOf(10 * f), "rods")];
  },
  skip: (rnd: Rnd): Question[] => [tensNext(rnd, "easy", 10, 3), tensNext(rnd, "easy", 10 * int(rnd, 2, 4), 2), tensMissing(rnd, "medium", 10 * int(rnd, 1, 4), 4, int(rnd, 1, 2)),
    tensNext(rnd, "medium", 10 * int(rnd, 4, 6), 3), tensMissing(rnd, "hard", 10 * int(rnd, 1, 6), 5, int(rnd, 1, 3)), tensNext(rnd, "hard", 10 * int(rnd, 6, 7), 3)],
  forwardTens: (rnd: Rnd): Question[] => [tensForward(rnd, "easy", 10 * int(rnd, 1, 3), 2), tensForward(rnd, "easy", 10 * int(rnd, 2, 5), 2), tensForward(rnd, "medium", 10 * int(rnd, 1, 5), 3),
    chartByTens(rnd, "medium", int(rnd, 1, 10), 100), tensForward(rnd, "hard", 10 * int(rnd, 1, 4), int(rnd, 4, 5)), chartByTens(rnd, "hard", int(rnd, 21, 60), 100)],
  learnTens: (rnd: Rnd): Question[] => { const c = int(rnd, 2, 5), f = int(rnd, 5, 9);
    return [tensOrder(rnd, "easy", 10), tensNext(rnd, "easy", 10, 3), countGroups(rnd, "medium", "How many coins are there?", NOUN.coin, c, rowsOf("coin", 10 * c), "rows"),
      tensOrder(rnd, "medium", 10 * int(rnd, 2, 6)), tensMissing(rnd, "hard", 10 * int(rnd, 1, 6), 5, int(rnd, 1, 3)), countGroups(rnd, "hard", "How many cubes are there?", NOUN.cube, f, blocksOf(10 * f), "rods")]; },
  hundredChart: (rnd: Rnd): Question[] => [chartMissing(rnd, "easy", int(rnd, 21, 49), 100), chartNext(rnd, "easy", int(rnd, 30, 59), "after", 100), chartForward(rnd, "medium", int(rnd, 40, 80), 3, 100),
    chartMissing(rnd, "medium", int(rnd, 51, 99), 100), chartNextTwo(rnd, "hard", 10 * int(rnd, 3, 8) + int(rnd, 6, 7), 100), chartForward(rnd, "hard", int(rnd, 70, 96), 4, 100)],
  forward100: (rnd: Rnd): Question[] => [next(rnd, "easy", int(rnd, 40, 60), 3, 1, 100), next(rnd, "easy", 10 * int(rnd, 2, 6) + 7, 3, 1, 100), nextTwo(rnd, "medium", int(rnd, 50, 80), 3),
    missing(rnd, "medium", int(rnd, 60, 80), 5, int(rnd, 1, 3), 1, 100), next(rnd, "hard", int(rnd, 96, 97), 3, 1, 100), nextTwo(rnd, "hard", 10 * int(rnd, 3, 8) + 6, 3)],
  pictures100: (rnd: Rnd): Question[] => {
    const o: [number, number] = [1, 100], n = [int(rnd, 21, 35), int(rnd, 30, 45), int(rnd, 40, 60), int(rnd, 45, 65), int(rnd, 60, 85), int(rnd, 80, 100)], t: Thing[] = ["coin", "star", "heart", "mooncake", "coin", "star"];
    return six((i, level) => i % 3 === 1 ? countTens(rnd, level, "How many cubes are there?", NOUN.cube, n[i], blocksOf(n[i]), "rods", o) : countTens(rnd, level, `How many ${NOUN[t[i]][1]} are there?`, NOUN[t[i]], n[i], rowsOf(t[i], n[i]), "full rows", o));
  },
  sequences: (rnd: Rnd): Question[] => [missing(rnd, "easy", int(rnd, 30, 50), 5, int(rnd, 1, 3), 1, 100), tensNext(rnd, "easy", 10 * int(rnd, 1, 3), 3), missing(rnd, "medium", 10 * int(rnd, 2, 8) + 7, 5, int(rnd, 1, 3), 1, 100),
    tensMissing(rnd, "medium", 10 * int(rnd, 1, 5), 4, int(rnd, 1, 2)), next(rnd, "hard", 10 * int(rnd, 3, 8) + 7, 3, 1, 100), tensMissing(rnd, "hard", 10 * int(rnd, 2, 6), 5, int(rnd, 1, 3))],
  structure: (rnd: Rnd): Question[] => [chartTenMore(rnd, "easy", int(rnd, 11, 40), 100), chartNext(rnd, "easy", int(rnd, 21, 79), "after", 100), chartTenLess(rnd, "medium", int(rnd, 30, 90), 100),
    chartTenMore(rnd, "medium", int(rnd, 41, 89), 100), chartByTens(rnd, "hard", int(rnd, 31, 60), 100), chartTenLess(rnd, "hard", int(rnd, 12, 100), 100)],
};
const COUNT100: IntroPart = { heading: "Counting past twenty", text: "Each ten has its own name: ten, twenty, thirty, forty, fifty, sixty, seventy, eighty, ninety, one hundred. After a ten, count on with its ones, one to nine; after the nine comes the next ten." };
const TENS11: IntroPart = { heading: "Counting by tens", text: "When things are in tens (a full ten frame, a full row of ten, a rod of 10 cubes), count the tens first: ten, twenty, thirty. Then count on the ones that are left: thirty-one, thirty-two." };
export const BLOCKS: IntroPart = { heading: "Blocks", text: "A rod is 10 cubes joined together; a single cube is one. Count the rods by tens, then count on the single cubes by ones." };
export const CHART100: IntroPart = { heading: "The number chart", text: "The chart shows the numbers in rows of 10: each row starts right after a ten. Moving one box right is one more; moving one box down is ten more, and one box up is ten less. An empty box hides a number." };
const SKIP: IntroPart = { heading: "Skip-counting by tens", text: "Counting by tens, each number is ten more than the one before: the tens come one after the other, and the ones stay the same." };
const exHundred = ex("After one hundred, counting goes on: one hundred one, one hundred two. By tens: one hundred, one hundred ten, **one hundred twenty**.");
const exEggs11 = ex("Egg boxes of 10: three full boxes and 2 eggs. Count the boxes by tens, ten, twenty, thirty, then thirty-one, thirty-two: **32** eggs.");
const I11 = {
  chart: [CHART100, FWD, ex("On a chart past 100, the box after 109 holds **110**: it starts a new row.")],
  forward: [COUNT100, FWD, exHundred],
  frames: [COUNT100, TENS11, exEggs11],
  blocks: [COUNT100, BLOCKS, { heading: "Choosing blocks", text: "To choose the blocks that show a number, count each set of blocks: the rods by tens, then the cubes by ones." }, exEggs11],
  groups: [TENS11, SKIP, exEggs11],
  skip: [SKIP, { heading: "A missing ten", text: "Count by tens along the line; the missing number is ten more than the one before it." }, exHundred],
  forwardTens: [SKIP, { heading: "Counting forward by tens", text: "Start at the number and say one ten for each step: from one hundred, two tens forward are one hundred ten, one hundred twenty." }, CHART100, exHundred],
  learnTens: [SKIP, TENS11, exHundred],
  hundredChart: [CHART100, FWD, ex("On a chart past 100, the box after 109 holds **110**: it starts a new row.")],
  pictures: [COUNT100, TENS11, ex("Beads in rows of ten: four full rows and 3 more. Ten, twenty, thirty, forty, then forty-one, forty-two, forty-three: **43** beads.")],
  sequences: [COUNT100, SKIP, { heading: "Missing numbers", text: "Look at how the line counts: by ones, each number is one more; by tens, each number is ten more. The missing number fits between its neighbors." }, exHundred],
  structure: [CHART100, ex("On a chart past 100, ten more than 101 is the box right below it: **111**.")],
};

/** The chapters of Topic 11, in course order. */
export const CHAPTERS: GkChapter[] = [
  { id: "gk-11.1.1", intro: I11.chart, quiz: T11.chart(30) },
  { id: "gk-11.1.2", intro: I11.forward, quiz: T11.forward30 },
  { id: "gk-11.1.3", intro: I11.frames, quiz: T11.frames30 },
  { id: "gk-11.1.4", intro: I11.blocks, quiz: T11.blocks(30) },
  { id: "gk-11.2.1", intro: I11.chart, quiz: T11.chart(50) },
  { id: "gk-11.2.2", intro: I11.blocks, quiz: T11.blocks(50) },
  { id: "gk-11.3.1", intro: I11.groups, quiz: T11.groups },
  { id: "gk-11.3.2", intro: I11.skip, quiz: T11.skip },
  { id: "gk-11.3.3", intro: I11.forwardTens, quiz: T11.forwardTens },
  { id: "gk-11.3.4", intro: I11.learnTens, quiz: T11.learnTens },
  { id: "gk-11.4.1", intro: I11.hundredChart, quiz: T11.hundredChart },
  { id: "gk-11.4.2", intro: I11.forward, quiz: T11.forward100 },
  { id: "gk-11.4.3", intro: I11.pictures, quiz: T11.pictures100 },
  { id: "gk-11.4.4", intro: I11.sequences, quiz: T11.sequences },
  { id: "gk-11.5.1", intro: I11.structure, quiz: T11.structure },
];
