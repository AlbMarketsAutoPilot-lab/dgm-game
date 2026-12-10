// Math mode M9, Kindergarten Topic 9 (split from src/math/gk.ts, audit T2: one file per Topic).
// ==== Topic 9: Count Numbers to 20 ====
import type { IntroPart, Level, Question } from "../course";
import type { CountPic, Thing } from "../../render/art-count";
import { before, cap, card, claim, count, countKind, CUBES, ex, four, type GkChapter, ident, int, make, many, missing, next, type Noun, NOUN, ONLY, pick, type Rnd, shuffled, there, two, W, whichPic } from "./shared";
import { nextTwo, partOf, ten } from "./t03";
import { down } from "./t04";
import { onFrom, six } from "./t06";

/** A chapter's numbers: from lo to hi. */
export type R9 = { lo: number; hi: number };
/** Two different numbers of a chapter for a level: easy the lower part, medium the middle, hard the top. */
export function n9(rnd: Rnd, r: R9, level: Level): [number, number] {
  const span = r.hi - r.lo;
  if (span <= 1) return shuffled(rnd, [r.lo, r.hi]) as [number, number];
  const [a, b] = level === "easy" ? [r.lo, r.lo + Math.ceil(span / 2)] : level === "medium" ? [r.lo + Math.floor(span / 4), r.hi - Math.floor(span / 4)] : [r.hi - Math.ceil(span / 2), r.hi];
  return two(rnd, a, b);
}
/** The answers of a chapter: a little below and above its numbers (0 to 20). */
const opt9 = (r: R9): [number, number] => [Math.max(0, r.lo - 2), Math.min(20, r.hi + 2)];
/** Two ten frames: the top frame filled first, then the bottom one (`anyBoxes`: the things past ten in any of its boxes);
 * up to 10, one ten frame (`two`: two anyway, so the pictures of one question are the same size). */
export const tens = (rnd: Rnd, t: Thing, n: number, anyBoxes = false, two = n > 10): CountPic => {
  if (!two) return ten(rnd, t, n);
  const top = Math.min(n, 10), rest = Math.max(0, n - 10), bottom: (Thing | null)[] = [...many(rest, t), ...many(10 - rest, null)];
  return { kind: "frame", cells: [...many(top, t), ...many(10 - top, null), ...(anyBoxes ? shuffled(rnd, bottom) : bottom)] };
};
/** Things in rows of 5: four rows (the pictures of one question are the same size), or (`fit`) only the rows needed. */
const rows20 = (t: Thing, n: number, fit = false): CountPic => card(Array.from({ length: fit ? Math.max(1, Math.ceil(n / 5)) : 4 }, (_, r) => many(Math.max(0, Math.min(5, n - 5 * r)), t)));
/** Things of two kinds mixed, in rows of 5. */
const mixedRows = (rnd: Rnd, list: Thing[]): CountPic => { const all = shuffled(rnd, list); return card(Array.from({ length: Math.max(2, Math.ceil(all.length / 5)) }, (_, r) => all.slice(5 * r, 5 * r + 5))); };
/** Two trains of cubes, one above the other: 10 and the rest (up to 10: one train; `both`: two rows anyway, so the pictures of one question are the same size). */
export const trains = (rnd: Rnd, n: number, both = false): CountPic => { const [c, d] = shuffled(rnd, CUBES); return { kind: "cubes", towers: n > 10 || both ? [many(Math.min(n, 10), c), many(Math.max(0, n - 10), d)] : [many(n, c)], across: true, slots: 10 }; };
/** A dot card: as on a die up to 6, else in rows of 5. */
const dots20 = (n: number): CountPic => (n <= 6 ? { kind: "group", rows: [many(n, "dot")], bg: "dots" } : { kind: "group", rows: Array.from({ length: Math.max(2, Math.ceil(n / 5)) }, (_, r) => many(Math.max(0, Math.min(5, n - 5 * r)), "dot")), bg: "dots" });
type Arr = "frames" | "rows" | "trains";
/** Where the first ten is, and where the rest. */
const TEN10: Record<Arr, [string, string, string]> = { frames: ["the full ten frame", "the other ten frame", "has"], rows: ["the first two rows", "the other rows", "make"], trains: ["the first train", "the second train", "has"] };
const tenFirst = (arr: Arr, n: number) => { const [first, , verb] = TEN10[arr]; return `${cap(first)} ${verb} 10. Count on: ${onFrom(10, n - 10)}.`; };

/** "How many … ?" up to 20: past ten, the right answer counts on from the full ten, and 10 alone is named as a mistake. */
function count20(rnd: Rnd, level: Level, question: string, noun: Noun, n: number, pic: CountPic, arr: Arr, [lo, hi]: [number, number]): Question {
  if (pic.kind === "frame" && pic.cells.length === 10) question = question.replace("on the ten frames", "on the ten frame"); // up to 10: one ten frame
  const q = count(rnd, level, question, noun, n, pic, lo, hi);
  if (n <= 10) return q;
  const [first, rest] = TEN10[arr];
  return { ...q, wrong: q.wrong.map((w) => (Number(w.option) === 10 ? { ...w, text: `10 is only ${first}. Count on with ${rest} too.` } : w)), right: `${n}. ${tenFirst(arr, n)} ${there(n, noun)}` };
}
/** "Which picture shows 14 coins?" up to 20: the right answer counts on from the full ten. */
function pick20(rnd: Rnd, level: Level, noun: Noun, n: number, picFor: (k: number, big: boolean) => CountPic, arr: Arr, [lo, hi]: [number, number]): Question {
  const q = whichPic(rnd, level, `Which picture shows ${n} ${noun[1]}?`, noun, n, (k) => picFor(k, n >= 8), lo, hi); // answers past 10 are possible from 8 on
  return n <= 10 ? q : { ...q, right: `${q.answer}. ${tenFirst(arr, n)}` };
}
/** "14 is 10 and ___." with the two ten frames. */
const tenAnd = (rnd: Rnd, level: Level, t: Thing, n: number, anyBoxes: boolean): Question => ({ ...partOf(rnd, level, n, 10), pic: tens(rnd, t, n, anyBoxes) });
/** Count one kind on two ten frames: the top frame full of it, the bottom frame mixed with another kind. */
function kindTens(rnd: Rnd, level: Level, t: Thing, u: Thing, n: number, [lo, hi]: [number, number]): Question {
  n = Math.min(n, 19);
  const o = int(rnd, 1, Math.min(4, 20 - n)), bottom = shuffled(rnd, [...many(n - 10, t), ...many(o, u), ...many(20 - n - o, null)] as (Thing | null)[]);
  const q = countKind(rnd, level, `How many ${NOUN[t][1]} are on the ten frames?`, NOUN[t], "things", n, [{ noun: NOUN[u], n: o }], { kind: "frame", cells: [...many(10, t), ...bottom] }, lo, hi);
  return { ...q, right: `${n}. The full ten frame has 10 ${NOUN[t][1]}. Count on with the ${NOUN[t][1]} of the other ten frame: ${onFrom(10, n - 10)}. ${there(n, NOUN[t])}` };
}
/** Count one kind among another, in rows of 5. */
function kindRows(rnd: Rnd, level: Level, t: Thing, u: Thing, n: number, [lo, hi]: [number, number]): Question {
  n = Math.min(n, 19);
  const o = int(rnd, 1, Math.min(4, 20 - n));
  return countKind(rnd, level, `How many ${NOUN[t][1]} are there?`, NOUN[t], "things", n, [{ noun: NOUN[u], n: o }], mixedRows(rnd, [...many(n, t), ...many(o, u)]), lo, hi);
}
/** "Choose the number sixteen." (13 to 19), with the digits the wrong way round among the answers (61). */
function identTeen(rnd: Rnd, level: Level, n: number): Question {
  const rev = Number(`${n % 10}1`), near = shuffled(rnd, [n - 2, n - 1, n + 1, n + 2].filter((x) => x <= 20)).slice(0, 2);
  return make(level, `Choose the number ${W(n)}.`, String(n), [rev, ...near].map((o) => [String(o), o === rev
    ? `This is ${o}: its digits are the wrong way round. ${cap(W(n))} is written with the 1 first, then the ${n - 10}: ${n}.` : `This is ${o}, ${W(o)}. Look for ${W(n)}: ${n}.`]),
  `${n}. This is how we write ${W(n)}: ten and ${n - 10} more, the 1 first, then the ${n - 10}.`, { shuffle: true });
}

/** The number chart (1 to 20). */
export const chartPic = (hide: number[], mark: number[] = [], to = 20): CountPic => (to === 20 ? { kind: "chart", hide, mark } : { kind: "chart", hide, mark, to });
/** Where a number sits in its row of the chart (to 20: the words of Topic 9). */
const rowNote = (n: number, to: number, after: boolean) => (to === 20 ? (n === 11 ? (after ? ": it starts the second row" : "") : "") : after && n % 10 === 1 && n > 1 ? ": it starts the next row" : "");
export function chartMissing(rnd: Rnd, level: Level, n: number, to = 20): Question {
  const opts = four(rnd, n, 1, to);
  return make(level, "Which number is missing from the chart?", String(n), opts.filter((o) => o !== n).map((o) => [String(o),
    `${o} is on the chart already. The empty box comes right after ${n - 1}${n < to ? ` and right before ${n + 1}` : ""}.`]),
  `${n}. When we count, ${W(n)} comes right after ${W(n - 1)}${rowNote(n, to, true)}.`, { pic: chartPic([n], [], to) });
}
export function chartMissing2(rnd: Rnd, level: Level, a: number, b: number, to = 20): Question {
  const right = `${a}, ${b}`, seen = new Set([right]), wrong: [string, string][] = [];
  for (const [x, y] of shuffled(rnd, [[a - 1, b], [a + 1, b], [a, b - 1], [a, b + 1], [a + 1, b + 1], [a - 1, b - 1]] as [number, number][])) {
    const t = `${x}, ${y}`;
    if (wrong.length === 3 || x < 1 || y > to || x >= y || seen.has(t)) continue;
    seen.add(t);
    const shown = x !== a ? x : y;
    wrong.push([t, `${shown} is on the chart already. One empty box comes right after ${a - 1}, the other right after ${b - 1}.`]);
  }
  return make(level, "Which numbers are missing from the chart?", right, wrong, `${right}. ${cap(W(a))} comes right after ${W(a - 1)}, and ${W(b)} comes right after ${W(b - 1)}.`, { pic: chartPic([a, b], [], to) });
}
export function chartNext(rnd: Rnd, level: Level, s: number, dir: "after" | "before", to = 20): Question {
  const n = dir === "after" ? s + 1 : s - 1, opts = four(rnd, n, 1, to);
  return make(level, `What number comes right ${dir} the shaded number?`, String(n), opts.filter((o) => o !== n).map((o) => [String(o),
    o === s ? `${s} is the shaded number itself. Look at the box right ${dir} it.` : `${o} is not right ${dir} ${s}. Count one step ${dir === "after" ? "on" : "back"} from ${s}.`]),
  `${n}. The shaded number is ${s}, and when we count, ${W(n)} comes right ${dir} ${W(s)}${to === 20 ? (s === 10 && dir === "after" ? ": it starts the second row" : s === 11 && dir === "before" ? ": it ends the first row" : "")
    : s % 10 === 0 && dir === "after" ? ": it starts the next row" : s % 10 === 1 && dir === "before" ? ": it ends the row above" : ""}.`, { pic: chartPic([], [s], to) });
}
export function chartForward(rnd: Rnd, level: Level, s: number, k: number, to = 20): Question {
  const n = s + k, opts = four(rnd, n, 1, to);
  return make(level, `Start at the shaded number. Count forward ${k} more. Where do you stop?`, String(n), opts.filter((o) => o !== n).map((o) => [String(o),
    o === s ? `${s} is where you start. Count forward ${k} more: ${onFrom(s, k)}.` : o < n ? `You stopped too early. Say one number for each step: ${onFrom(s, k)}.` : `You went too far. Count forward only ${k}: ${onFrom(s, k)}.`]),
  `${n}. Start at ${s} and count forward ${k}: ${onFrom(s, k)}.`, { pic: chartPic([], [s], to) });
}
export function chartNextTwo(rnd: Rnd, level: Level, s: number, to = 20): Question {
  const a = s + 3, b = s + 4;
  const wrong = shuffled(rnd, [[`${b}, ${a}`, `These are swapped: counting forward, ${a} comes first, then ${b}.`], [`${a}, ${b + 1}`, `You skipped ${b}: right after ${a} comes ${b}.`],
    [`${s + 2}, ${a}`, `${s + 2} is shaded already. The empty boxes come after it.`], [`${a}, ${a}`, `You said ${a} twice. After ${a} comes ${b}.`]] as [string, string][]).slice(0, 3);
  return make(level, "The shaded numbers count forward. Which numbers go in the two empty boxes?", `${a}, ${b}`, wrong, `${a}, ${b}. Counting forward from ${s + 2}: ${W(a)}, ${W(b)}.`, { pic: chartPic([a, b], [s, s + 1, s + 2], to) });
}
/** The number line: an empty box between written numbers, right before them or right after them, or (sparse) with only
 * every fourth number written and the box two ticks from them, so the ticks must be counted. */
function lineQ(rnd: Rnd, level: Level, kind: "between" | "before" | "after" | "sparse", box: number): Question {
  let from: number;
  if (kind === "before") from = box;
  else if (kind === "after") from = box - 8;
  else if (kind === "sparse") from = box - pick(rnd, [2, 6].filter((o) => box - o >= 0 && box - o <= 12)); // two ticks from the nearest written numbers
  else from = Math.min(12, Math.max(0, box - int(rnd, 2, 6)));
  const to = from + 8, all = Array.from({ length: 9 }, (_, i) => from + i);
  const labels = all.filter((x) => x !== box && (kind !== "sparse" || (x - from) % 4 === 0));
  const left = labels.filter((x) => x < box).pop(), opts = four(rnd, box, 0, 20);
  const how = left !== undefined ? `count on from ${left}: ${onFrom(left, box - left)}` : `${W(box)} comes right before ${W(box + 1)}`;
  return make(level, "Which number goes in the empty box on the number line?", String(box), opts.filter((o) => o !== box).map((o) => [String(o),
    `${o} comes ${o < box ? "before" : "after"} the box. Each tick is one more than the tick on its left: ${how}.`]),
  `${box}. Each tick is one more than the tick on its left: ${how}.`, { pic: { kind: "line", from, to, labels, box } });
}

const T9 = {
  countWrite: (r: R9) => (rnd: Rnd): Question[] => {
    const o = opt9(r), [e1] = n9(rnd, r, "easy"), [e2] = n9(rnd, r, "easy"), [m1, m2] = n9(rnd, r, "medium"), [h1, h2] = n9(rnd, r, "hard");
    return [count20(rnd, "easy", "How many coins are on the ten frames?", NOUN.coin, e1, tens(rnd, "coin", e1), "frames", o), ident(rnd, "easy", e2, ...o),
      count20(rnd, "medium", "How many stars are there?", NOUN.star, m1, rows20("star", m1, true), "rows", o), pick20(rnd, "medium", NOUN.mooncake, m2, (k, big) => tens(rnd, "mooncake", k, true, big), "frames", o),
      count20(rnd, "hard", "How many cubes are there?", NOUN.cube, h1, trains(rnd, h1), "trains", o), tenAnd(rnd, "hard", "lantern", h2, true)];
  },
  frames: (r: R9) => (rnd: Rnd): Question[] => {
    const o = opt9(r), [e1, e2] = n9(rnd, r, "easy"), [m1, m2] = n9(rnd, r, "medium"), [h1, h2] = n9(rnd, r, "hard");
    return [count20(rnd, "easy", "How many lanterns are on the ten frames?", NOUN.lantern, e1, tens(rnd, "lantern", e1), "frames", o),
      count20(rnd, "easy", "How many coins are on the ten frames?", NOUN.coin, e2, tens(rnd, "coin", e2), "frames", o),
      count20(rnd, "medium", "How many mooncakes are on the ten frames?", NOUN.mooncake, m1, tens(rnd, "mooncake", m1, true), "frames", o),
      count20(rnd, "medium", "How many stars are on the ten frames?", NOUN.star, m2, tens(rnd, "star", m2, true), "frames", o),
      kindTens(rnd, "hard", "coin", "mooncake", Math.max(11, h1), o), count20(rnd, "hard", "How many hearts are on the ten frames?", NOUN.heart, h2, tens(rnd, "heart", h2, true), "frames", o)];
  },
  show: (r: R9) => (rnd: Rnd): Question[] => {
    const o = opt9(r), [e1, e2] = n9(rnd, r, "easy"), [m1, m2] = n9(rnd, r, "medium"), [h1, h2] = n9(rnd, r, "hard");
    return [pick20(rnd, "easy", NOUN.coin, e1, (k, big) => tens(rnd, "coin", k, false, big), "frames", o), pick20(rnd, "easy", NOUN.lantern, e2, (k, big) => tens(rnd, "lantern", k, false, big), "frames", o),
      pick20(rnd, "medium", NOUN.mooncake, m1, (k, big) => tens(rnd, "mooncake", k, true, big), "frames", o),
      m2 > 10 ? tenAnd(rnd, "medium", "coin", m2, false) : count20(rnd, "medium", "How many coins are on the ten frames?", NOUN.coin, m2, tens(rnd, "coin", m2), "frames", o),
      pick20(rnd, "hard", NOUN.star, h1, (k, big) => tens(rnd, "star", k, true, big), "frames", o), tenAnd(rnd, "hard", "mooncake", Math.max(11, h2), true)];
  },
  pictures: (r: R9) => (rnd: Rnd): Question[] => {
    const o = opt9(r), [e1, e2] = n9(rnd, r, "easy"), [m1, m2] = n9(rnd, r, "medium"), [h1, h2] = n9(rnd, r, "hard");
    return [count20(rnd, "easy", "How many coins are there?", NOUN.coin, e1, rows20("coin", e1, true), "rows", o), count20(rnd, "easy", "How many mooncakes are there?", NOUN.mooncake, e2, rows20("mooncake", e2, true), "rows", o),
      count20(rnd, "medium", "How many cubes are there?", NOUN.cube, m1, trains(rnd, m1), "trains", o), kindRows(rnd, "medium", "star", "heart", m2, o),
      count20(rnd, "hard", "How many hearts are there?", NOUN.heart, h1, rows20("heart", h1, true), "rows", o), count20(rnd, "hard", "How many cubes are there?", NOUN.cube, h2, trains(rnd, h2), "trains", o)];
  },
  represent: (r: R9) => (rnd: Rnd): Question[] => {
    const o = opt9(r), [e1, e2] = n9(rnd, r, "easy"), [m1, m2] = n9(rnd, r, "medium"), [h1, h2] = n9(rnd, r, "hard");
    return [pick20(rnd, "easy", NOUN.coin, e1, (k, big) => rows20("coin", k, !big), "rows", o), pick20(rnd, "easy", NOUN.cube, e2, (k, big) => trains(rnd, k, big), "trains", o),
      pick20(rnd, "medium", NOUN.mooncake, m1, (k, big) => tens(rnd, "mooncake", k, true, big), "frames", o),
      count20(rnd, "medium", "Which number tells how many coins there are?", NOUN.coin, m2, tens(rnd, "coin", m2, true), "frames", o),
      pick20(rnd, "hard", NOUN.star, h1, (k, big) => rows20("star", k, !big), "rows", o), count20(rnd, "hard", "Which number tells how many cubes there are?", NOUN.cube, h2, trains(rnd, h2), "trains", o)];
  },
  identify: (rnd: Rnd): Question[] => {
    const [e1, e2] = two(rnd, 11, 14), [m1, m2] = two(rnd, 14, 17), h = int(rnd, 16, 20);
    return [ident(rnd, "easy", e1, 1, 20), ident(rnd, "easy", e2, 1, 20), ident(rnd, "medium", m1, 1, 20),
      count20(rnd, "medium", "Which number tells how many coins there are?", NOUN.coin, m2, tens(rnd, "coin", m2), "frames", [1, 20]),
      identTeen(rnd, "hard", int(rnd, 13, 19)), count20(rnd, "hard", "Which number tells how many stars there are?", NOUN.star, h, rows20("star", h, true), "rows", [1, 20])];
  },
  dots: (rnd: Rnd): Question[] => {
    const q = "How many dots are on the card?", o: [number, number] = [0, 20];
    const n = [int(rnd, 0, 3), int(rnd, 4, 6), int(rnd, 7, 10), int(rnd, 11, 13), int(rnd, 14, 17), int(rnd, 18, 20)];
    return six((i, level) => count20(rnd, level, q, NOUN.dot, n[i], dots20(n[i]), "rows", o));
  },
  chart: (rnd: Rnd): Question[] => [chartMissing(rnd, "easy", int(rnd, 2, 10)), chartNext(rnd, "easy", int(rnd, 1, 9), "after"), chartMissing(rnd, "medium", int(rnd, 11, 19)),
    chartNext(rnd, "medium", int(rnd, 12, 20), "before"), chartMissing2(rnd, "hard", int(rnd, 2, 9), int(rnd, 12, 19)), chartNext(rnd, "hard", rnd() < 0.4 ? 10 : int(rnd, 11, 19), "after")],
  chartForward: (rnd: Rnd): Question[] => [chartForward(rnd, "easy", int(rnd, 1, 8), 2), chartForward(rnd, "easy", int(rnd, 6, 12), 2), chartForward(rnd, "medium", int(rnd, 8, 15), 3),
    chartNextTwo(rnd, "medium", int(rnd, 3, 8)), chartForward(rnd, "hard", int(rnd, 11, 16), 4), chartNextTwo(rnd, "hard", int(rnd, 9, 15))],
  forward: (rnd: Rnd): Question[] => [next(rnd, "easy", int(rnd, 10, 13), 3, 1, 20), next(rnd, "easy", int(rnd, 11, 14), 2, 1, 20), nextTwo(rnd, "medium", int(rnd, 11, 14), 3),
    next(rnd, "medium", int(rnd, 14, 16), 3, 1, 20), nextTwo(rnd, "hard", int(rnd, 14, 16), 2), next(rnd, "hard", int(rnd, 17, 19), 1, 1, 20)],
  nextNumber: (rnd: Rnd): Question[] => [next(rnd, "easy", int(rnd, 10, 12), 1, 1, 20), next(rnd, "easy", int(rnd, 8, 10), 4, 1, 20), next(rnd, "medium", int(rnd, 13, 15), 2, 1, 20),
    before(rnd, "medium", int(rnd, 12, 16), 1, 20), next(rnd, "hard", int(rnd, 15, 17), 3, 1, 20), before(rnd, "hard", int(rnd, 17, 20), 1, 20)],
  sequence: (rnd: Rnd): Question[] => [missing(rnd, "easy", int(rnd, 8, 12), 5, int(rnd, 1, 3), 0, 20), missing(rnd, "easy", int(rnd, 11, 14), 4, int(rnd, 1, 2), 0, 20), nextTwo(rnd, "medium", int(rnd, 12, 15), 3),
    down(rnd, "medium", int(rnd, 13, 16), 3, 20), missing(rnd, "hard", int(rnd, 14, 16), 5, int(rnd, 1, 3), 0, 20), down(rnd, "hard", int(rnd, 17, 20), 4, 20)],
  howMany: (rnd: Rnd): Question[] => {
    const said = (n: number) => (rnd() < 0.5 || n === 20 ? n - 1 : n + 1), [a, b, c, h1, h2] = [int(rnd, 8, 12), int(rnd, 10, 14), int(rnd, 12, 16), int(rnd, 15, 19), int(rnd, 16, 20)];
    return [count20(rnd, "easy", "How many coins are there?", NOUN.coin, a, rows20("coin", a, true), "rows", [1, 20]),
      count20(rnd, "easy", "How many mooncakes are on the ten frames?", NOUN.mooncake, b, tens(rnd, "mooncake", b), "frames", [1, 20]),
      count20(rnd, "medium", "How many cubes are there?", NOUN.cube, c, trains(rnd, c), "trains", [1, 20]), kindRows(rnd, "medium", "star", "heart", int(rnd, 11, 15), [1, 20]),
      claim(count20(rnd, "hard", "", NOUN.coin, h1, tens(rnd, "coin", h1, true), "frames", [1, 20]), "Mei", said(h1), NOUN.coin),
      claim(count20(rnd, "hard", "", NOUN.star, h2, rows20("star", h2, true), "rows", [1, 20]), "Tao", said(h2), NOUN.star)];
  },
  line: (rnd: Rnd): Question[] => [lineQ(rnd, "easy", "between", int(rnd, 3, 10)), lineQ(rnd, "easy", "after", int(rnd, 8, 12)), lineQ(rnd, "medium", "before", int(rnd, 6, 12)),
    lineQ(rnd, "medium", "between", int(rnd, 10, 18)), lineQ(rnd, "hard", "sparse", int(rnd, 5, 12)), lineQ(rnd, "hard", "sparse", int(rnd, 12, 18))],
  beforeAfter: (rnd: Rnd): Question[] => [before(rnd, "easy", int(rnd, 11, 14), 1, 20), next(rnd, "easy", int(rnd, 10, 13), 1, 1, 20), missing(rnd, "medium", int(rnd, 12, 15), 3, 1, 1, 20),
    before(rnd, "medium", int(rnd, 15, 18), 1, 20), missing(rnd, "hard", int(rnd, 16, 18), 3, 1, 1, 20), next(rnd, "hard", int(rnd, 17, 19), 1, 1, 20)],
};

const COUNT20: IntroPart = { heading: "Counting to 20", text: "After ten, counting goes on: eleven, twelve, thirteen, fourteen, fifteen, sixteen, seventeen, eighteen, nineteen, twenty. Point to each thing once; the last number you say tells how many." };
const TEENS: IntroPart = { heading: "Ten and some more", text: "The numbers from eleven to nineteen are ten and some more. They are written with a 1 first, for the ten; the second digit tells how many more. Twenty is two tens: 20." };
const TENS2: IntroPart = { heading: "Two ten frames", text: "Two ten frames hold 20. When the first frame is full, that is 10: count on from ten along the second frame. Count only the boxes that hold the thing asked for." };
const ROWS5: IntroPart = { heading: "Rows and trains", text: "Things in rows of 5: two full rows make 10, so count on from ten along the next rows. A full train of cubes is 10: count on along the second train." };
const FULL10: IntroPart = { heading: "A full ten", text: "A full ten frame, two full rows of 5 or a full train of cubes is 10: count on from ten with the rest." };
const PICK20: IntroPart = { heading: "Choosing a picture", text: "Count the things in each picture, starting from the full ten. Choose the picture where your count ends on the number asked." };
const CHART: IntroPart = { heading: "The number chart", text: "The chart shows 1 to 20 in two rows: the first row ends at 10, and the second row goes on from 11 to 20. Each number is one more than the number on its left. An empty box hides a number: count along the chart to find it." };
export const FWD: IntroPart = { heading: "Counting forward", text: "To count forward, say one number for each step, one more each time. At the end of a row of the chart, go on at the start of the next row. To count back, say one less each time." };
const LINE: IntroPart = { heading: "The number line", text: "On a number line each tick is one more than the tick on its left. A number right before another is just on its left, a number right after it just on its right, and a number between two others in the middle. When some numbers are not written, count along the ticks from a number you know." };
const BAF: IntroPart = { heading: "Before, after, between", text: "The number right after another is one more; the number right before it is one less. A number between two others comes after the first and before the second." };
const exEggs = ex("A box of 10 eggs is full, and 3 more eggs lie beside it. Count on from ten: eleven, twelve, thirteen. There are **13** eggs.");
const exWrite = ex("Twenty-three is two tens and 3 more: it is written **23**, the 2 first, then the 3.");
const I9 = {
  countWrite: [COUNT20, TEENS, FULL10, PICK20, exEggs],
  frames: [COUNT20, TENS2, { heading: "Count only what is asked", text: "When two kinds share the frames, count only the kind the question asks for. Each kind has its own shape." }, exEggs],
  show: [TENS2, TEENS, PICK20, { heading: "Ten and ___", text: "A full ten frame is 10. The things on the other frame are the more: count them to find what goes with 10." }, exEggs],
  pictures: [COUNT20, ROWS5, ONLY, ex("Buttons in rows of 5: two full rows are 10, and 2 more: eleven, twelve. There are **12** buttons.")],
  represent: [COUNT20, TENS2, ROWS5, PICK20, exEggs],
  identify: [{ heading: "Numbers have names", text: "11 is eleven, 12 twelve, 13 thirteen, 14 fourteen, 15 fifteen, 16 sixteen, 17 seventeen, 18 eighteen, 19 nineteen, 20 twenty." }, TEENS, { heading: "Which number tells how many", text: "Count the things, starting from the full ten. The last number you say tells how many: choose the written number with that name." }, exWrite],
  dots: [COUNT20, { heading: "Dot cards", text: "Dots can be in a pattern, as on a die, or in rows of 5: two full rows make 10, so count on from ten. A card with no dots shows 0." }, ex("Buttons in rows of 5: two full rows and 1 more. Count on from ten: eleven. There are **11** buttons.")],
  chart: [CHART, { heading: "Right before, right after", text: "The number right after another is the next box: one more. At the end of the first row, go on at the start of the second row. The number right before is the box on its left." }, ex("On a chart that goes past 20, the box after 20 starts a new row and holds **21**.")],
  chartForward: [CHART, FWD, ex("Start at 21 and count forward 3: twenty-two, twenty-three, twenty-four. You stop at **24**.")],
  forward: [COUNT20, FWD, ex("Twenty, twenty-one, ___: count forward, and the next number is **22**.")],
  nextNumber: [COUNT20, FWD, BAF, ex("Count up: twenty, twenty-one, twenty-two. Right after 21 comes **22**, and right before 21 comes 20.")],
  sequence: [{ heading: "Sequences", text: "In a counting line each number is one more than the one before. Counting back, each number is one less. Find a missing number by counting along the line." }, FWD, ex("Twenty-four, twenty-three, twenty-two, ___: counting back, the next number is **21**.")],
  howMany: [COUNT20, FULL10, ONLY, { heading: "Check a count", text: "When someone says how many there are, count for yourself. If your number is different, they counted a thing twice or missed one." }, ex("Ana says a tray holds 14 eggs. Count yourself: ten in the full rows, then eleven, twelve, thirteen. There are **13** eggs: Ana counted one twice.")],
  line: [LINE, ex("A number line from 20 to 26: the box between 22 and 24 holds **23**.")],
  beforeAfter: [BAF, COUNT20, ex("Right after 21 comes **22**; right before 21 comes 20; between 21 and 23 comes 22.")],
};

/** The chapters of Topic 9, in course order. */
export const CHAPTERS: GkChapter[] = [
  { id: "gk-9.1.1", intro: I9.countWrite, quiz: T9.countWrite({ lo: 11, hi: 12 }) },
  { id: "gk-9.2.1", intro: I9.frames, quiz: T9.frames({ lo: 11, hi: 15 }) },
  { id: "gk-9.2.2", intro: I9.show, quiz: T9.show({ lo: 11, hi: 15 }) },
  { id: "gk-9.2.3", intro: I9.pictures, quiz: T9.pictures({ lo: 5, hi: 15 }) },
  { id: "gk-9.2.4", intro: I9.represent, quiz: T9.represent({ lo: 11, hi: 15 }) },
  { id: "gk-9.3.1", intro: I9.countWrite, quiz: T9.countWrite({ lo: 16, hi: 17 }) },
  { id: "gk-9.4.1", intro: I9.frames, quiz: T9.frames({ lo: 16, hi: 20 }) },
  { id: "gk-9.4.2", intro: I9.show, quiz: T9.show({ lo: 16, hi: 20 }) },
  { id: "gk-9.4.3", intro: I9.pictures, quiz: T9.pictures({ lo: 16, hi: 20 }) },
  { id: "gk-9.4.4", intro: I9.represent, quiz: T9.represent({ lo: 16, hi: 20 }) },
  { id: "gk-9.4.5", intro: I9.identify, quiz: T9.identify },
  { id: "gk-9.4.6", intro: I9.pictures, quiz: T9.pictures({ lo: 6, hi: 20 }) },
  { id: "gk-9.4.7", intro: I9.frames, quiz: T9.frames({ lo: 6, hi: 20 }) },
  { id: "gk-9.4.8", intro: I9.show, quiz: T9.show({ lo: 6, hi: 20 }) },
  { id: "gk-9.4.9", intro: I9.dots, quiz: T9.dots },
  { id: "gk-9.5.1", intro: I9.chart, quiz: T9.chart },
  { id: "gk-9.5.2", intro: I9.chartForward, quiz: T9.chartForward },
  { id: "gk-9.5.3", intro: I9.forward, quiz: T9.forward },
  { id: "gk-9.5.4", intro: I9.nextNumber, quiz: T9.nextNumber },
  { id: "gk-9.5.5", intro: I9.sequence, quiz: T9.sequence },
  { id: "gk-9.6.1", intro: I9.howMany, quiz: T9.howMany },
  { id: "gk-9.7.1", intro: I9.line, quiz: T9.line },
  { id: "gk-9.7.2", intro: I9.beforeAfter, quiz: T9.beforeAfter },
];
