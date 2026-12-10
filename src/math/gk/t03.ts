// Math mode M9, Kindergarten Topic 3 (split from src/math/gk.ts, audit T2: one file per Topic).
// ==== Topic 3: Numbers 6 to 10 ====
import type { CountPic, Thing } from "../../render/art-count";
import type { IntroPart, Level, Question } from "../course";
import { before, cap, card, claim, count, counting, countKind, countWrong, ex, four, type GkChapter, hear, ident, int, isAre, kinds, make, many, missing, next, NOUN, of, ONLY, order, others, pick, PICK, type Rnd, row10, seedOf, SHAPES, sheet, shuffled, tower, towersInAll, two, W, whichPic } from "./shared";

type Up10 = 7 | 9 | 10;
/** A ten frame (two rows of 5 boxes), filled from the top left, or in any boxes. */
export const ten = (rnd: Rnd, t: Thing, n: number, anyBoxes = false): CountPic => {
  const cells: (Thing | null)[] = [...many(n, t), ...many(10 - n, null)];
  return { kind: "frame", cells: anyBoxes ? shuffled(rnd, cells) : cells };
};
/** A train of connecting cubes lying across (room for 10). */
const train = (rnd: Rnd, n: number, mixedColours = false): CountPic => ({ kind: "cubes", towers: [tower(rnd, n, mixedColours)], across: true, slots: 10 });
const ringOf = (list: Thing[]): CountPic => ({ kind: "group", rows: [list], bg: "card", ring: true });
/** Two different numbers for a level: up to U, easy U−3…U, medium U−2…U, hard U−1…U. */
const nums3 = (rnd: Rnd, up: Up10, level: Level): [number, number] => two(rnd, up - (level === "easy" ? 3 : level === "medium" ? 2 : 1), up);
/** r of the target and the rest of another kind, r + rest ≤ up. */
export const split = (rnd: Rnd, up: Up10): [number, number] => { const r = int(rnd, 3, up - 2); return [r, int(rnd, 1, up - r)]; };

function tenFrames(up: Up10): GkChapter["quiz"] {
  return (rnd) => {
    const [e1, e2] = nums3(rnd, up, "easy"), [m1, m2] = nums3(rnd, up, "medium"), [h1, h2] = nums3(rnd, up, "hard");
    return [
      count(rnd, "easy", "How many lanterns are on the ten frame?", NOUN.lantern, e1, ten(rnd, "lantern", e1), 1, up),
      whichPic(rnd, "easy", `Which ten frame shows ${e2} coins?`, NOUN.coin, e2, (k) => ten(rnd, "coin", k), 1, up, "ten frame"),
      count(rnd, "medium", "How many coins are on the ten frame?", NOUN.coin, m1, ten(rnd, "coin", m1), 1, up),
      whichPic(rnd, "medium", `Which ten frame shows ${m2} stars?`, NOUN.star, m2, (k) => ten(rnd, "star", k, true), 1, up, "ten frame"),
      count(rnd, "hard", "How many mooncakes are on the ten frame?", NOUN.mooncake, h1, ten(rnd, "mooncake", h1, true), 1, up),
      whichPic(rnd, "hard", `Which ten frame shows ${h2} mooncakes?`, NOUN.mooncake, h2, (k) => ten(rnd, "mooncake", k, true), 1, up, "ten frame"),
    ];
  };
}

function cubes10(up: Up10, count2: boolean): GkChapter["quiz"] {
  return (rnd) => {
    const [e1, e2] = nums3(rnd, up, "easy"), [m1, m2] = nums3(rnd, up, "medium"), [h1, h2] = nums3(rnd, up, "hard");
    const a = int(rnd, Math.max(1, h1 - 5), Math.min(5, h1 - 1)), b = h1 - a;
    const said = (n: number) => (rnd() < 0.5 ? n - 1 : n + 1 <= up ? n + 1 : n - 1);
    const qs = [
      count(rnd, "easy", "How many cubes are in the train?", NOUN.cube, e1, train(rnd, e1), 1, up),
      count2 ? count(rnd, "easy", "How many cubes are in the train?", NOUN.cube, e2, train(rnd, e2, true), 1, up)
        : whichPic(rnd, "easy", `Which train has ${e2} cubes?`, NOUN.cube, e2, (k) => train(rnd, k), 1, up, "train"),
      count(rnd, "medium", "How many cubes are in the train?", NOUN.cube, m1, train(rnd, m1, true), 1, up),
      count2 ? count(rnd, "medium", "How many cubes are in the train?", NOUN.cube, m2, train(rnd, m2, true), 1, up)
        : whichPic(rnd, "medium", `Which train has ${m2} cubes?`, NOUN.cube, m2, (k) => train(rnd, k, true), 1, up, "train"),
      towersInAll(countKind(rnd, "hard", "How many cubes are there in all?", NOUN.cube, "cubes", h1, [], { kind: "cubes", towers: [tower(rnd, a), tower(rnd, b)] }, 1, up), a, b),
      count2 ? claim(count(rnd, "hard", "", NOUN.cube, h2, train(rnd, h2, true), 1, up), "Mei", said(h2), NOUN.cube)
        : count(rnd, "hard", "How many cubes are in the train?", NOUN.cube, h2, train(rnd, h2, true), 1, up),
    ];
    return qs;
  };
}

function represent(up: Up10): GkChapter["quiz"] {
  return (rnd) => {
    const [e1, e2] = nums3(rnd, up, "easy"), [m1, m2] = nums3(rnd, up, "medium"), [h1, h2] = nums3(rnd, up, "hard");
    return [
      whichPic(rnd, "easy", `Which picture shows ${e1} coins?`, NOUN.coin, e1, (k) => row10("coin", k), 1, up),
      whichPic(rnd, "easy", `Which ten frame shows ${e2} lanterns?`, NOUN.lantern, e2, (k) => ten(rnd, "lantern", k), 1, up, "ten frame"),
      whichPic(rnd, "medium", `Which train has ${m1} cubes?`, NOUN.cube, m1, (k) => train(rnd, k, true), 1, up, "train"),
      whichPic(rnd, "medium", `Which picture shows ${m2} stars?`, NOUN.star, m2, (k) => card([many(k, "star")], seedOf(rnd)), 1, up),
      whichPic(rnd, "hard", `Which picture shows ${h1} mooncakes?`, NOUN.mooncake, h1, (k) => card([shuffled(rnd, [...many(k, "mooncake" as Thing), "coin"])], seedOf(rnd)), 1, up),
      count(rnd, "hard", "Which number tells how many hearts there are?", NOUN.heart, h2, card([many(h2, "heart")], seedOf(rnd)), 1, up),
    ];
  };
}

function identify10(up: Up10): GkChapter["quiz"] {
  return (rnd) => {
    const [e1, e2] = nums3(rnd, up, "easy"), [m1, m2] = nums3(rnd, up, "medium"), [h1, h2] = nums3(rnd, up, "hard");
    return [ident(rnd, "easy", e1, 1, up), ident(rnd, "easy", e2, 1, up), ident(rnd, "medium", m1, 1, up), ident(rnd, "medium", m2, 1, up),
      count(rnd, "hard", "Which number tells how many coins there are?", NOUN.coin, h1, ten(rnd, "coin", h1), 1, up),
      count(rnd, "hard", "Which number tells how many stars there are?", NOUN.star, h2, card([many(h2, "star")], seedOf(rnd)), 1, up)];
  };
}

function hearing10(up: Up10): GkChapter["quiz"] {
  return (rnd) => {
    const [e1, e2] = nums3(rnd, up, "easy"), [m1, m2] = nums3(rnd, up, "medium"), [h1, h2] = nums3(rnd, up, "hard");
    const hearPic = (n: number, t: Thing) => {
      const q = whichPic(rnd, "hard", `Listen, then choose the picture with that many ${NOUN[t][1]}.`, NOUN[t], n, (k) => row10(t, k), 1, up, "picture", { say: `n-${n}`, speak: `${cap(W(n))}.` });
      return { ...q, wrong: q.wrong.map((w) => ({ ...w, text: w.text.replace(/ You need (no \w+ at all: 0|\d+)\./, ` The voice said ${W(n)}.`) })) };
    };
    return [hear(rnd, "easy", e1, 1, up), hear(rnd, "easy", e2, 1, up), hear(rnd, "medium", m1, 1, up), hear(rnd, "medium", m2, 1, up), hearPic(h1, "coin"), hearPic(h2, "star")];
  };
}

function countTen(up: Up10): GkChapter["quiz"] {
  return (rnd) => {
    const [e1, e2] = nums3(rnd, up, "easy"), [m1, m2] = nums3(rnd, up, "medium");
    const kindQ = (t: Thing, o: Thing) => { const [r, n] = split(rnd, up);
      return countKind(rnd, "hard", `How many ${NOUN[t][1]} are on the ten frame?`, NOUN[t], "things", r, [{ noun: NOUN[o], n }], { kind: "frame", cells: shuffled(rnd, [...many(r, t), ...many(n, o), ...many(10 - r - n, null)]) }, 1, up); };
    return [
      count(rnd, "easy", "How many lanterns are on the ten frame?", NOUN.lantern, e1, ten(rnd, "lantern", e1), 1, up),
      count(rnd, "easy", "How many coins are on the ten frame?", NOUN.coin, e2, ten(rnd, "coin", e2), 1, up),
      count(rnd, "medium", "How many mooncakes are on the ten frame?", NOUN.mooncake, m1, ten(rnd, "mooncake", m1, true), 1, up),
      count(rnd, "medium", "How many stars are on the ten frame?", NOUN.star, m2, ten(rnd, "star", m2, true), 1, up),
      kindQ("coin", "mooncake"), kindQ("star", "heart"),
    ];
  };
}

function rings(up: Up10): GkChapter["quiz"] {
  return (rnd) => {
    const [e1, e2] = nums3(rnd, up, "easy"), [m1, m2] = nums3(rnd, up, "medium"), [a, b, c, d] = shuffled(rnd, SHAPES);
    const kindQ = (t: Thing) => { const [r, n] = split(rnd, up), rest = Array.from({ length: n }, () => pick(rnd, others(t, SHAPES)));
      return countKind(rnd, "hard", `How many ${NOUN[t][1]} are in the ring?`, NOUN[t], "shapes", r, kinds(rest), ringOf(shuffled(rnd, [...many(r, t), ...rest])), 1, up); };
    return [
      count(rnd, "easy", `How many ${NOUN[a][1]} are in the ring?`, NOUN[a], e1, ringOf(many(e1, a)), 1, up),
      count(rnd, "easy", `How many ${NOUN[b][1]} are in the ring?`, NOUN[b], e2, ringOf(many(e2, b)), 1, up),
      count(rnd, "medium", `How many ${NOUN[c][1]} are in the ring?`, NOUN[c], m1, ringOf(many(m1, c)), 1, up),
      count(rnd, "medium", `How many ${NOUN[d][1]} are in the ring?`, NOUN[d], m2, ringOf(many(m2, d)), 1, up),
      kindQ(a), kindQ(c),
    ];
  };
}

function stickers10(rnd: Rnd): Question[] {
  const up = 10, [e1, e2] = nums3(rnd, up, "easy"), [m1, m2] = nums3(rnd, up, "medium"), [h2] = nums3(rnd, up, "hard"), [r, o] = split(rnd, up);
  const sheet10 = (list: Thing[]) => sheet([list.slice(0, 5), list.slice(5)]);
  return [
    count(rnd, "easy", "How many stickers are on the sheet?", ["sticker", "stickers"], e1, sheet10(many(e1, "star-sticker")), 1, up),
    whichPic(rnd, "easy", `Which sheet has ${e2} stickers?`, ["sticker", "stickers"], e2, (k) => sheet10(many(k, "heart-sticker")), 1, up, "sheet"),
    count(rnd, "medium", "How many stickers are on the sheet?", ["sticker", "stickers"], m1, sheet([many(m1, "heart-sticker")], seedOf(rnd)), 1, up),
    whichPic(rnd, "medium", `Which sheet has ${m2} stickers?`, ["sticker", "stickers"], m2, (k) => sheet([many(k, "star-sticker")], seedOf(rnd)), 1, up, "sheet"),
    countKind(rnd, "hard", "How many star stickers are on the sheet?", NOUN["star-sticker"], "stickers", r, [{ noun: NOUN["heart-sticker"], n: o }], sheet10(shuffled(rnd, [...many(r, "star-sticker" as Thing), ...many(o, "heart-sticker" as Thing)])), 1, up),
    whichPic(rnd, "hard", `Which sheet has ${h2} heart stickers?`, NOUN["heart-sticker"], h2, (k) => sheet([shuffled(rnd, [...many(k, "heart-sticker" as Thing), "star-sticker"])], seedOf(rnd)), 1, up, "sheet"),
  ];
}

function pictures10(rnd: Rnd): Question[] {
  const up = 10, [e1, e2] = nums3(rnd, up, "easy"), [m1, m2] = nums3(rnd, up, "medium"), [r1, o1] = split(rnd, up), [r2, o2] = split(rnd, up);
  return [
    count(rnd, "easy", "How many coins are there?", NOUN.coin, e1, row10("coin", e1), 1, up),
    count(rnd, "easy", "How many mooncakes are there?", NOUN.mooncake, e2, row10("mooncake", e2), 1, up),
    count(rnd, "medium", "How many coins are there?", NOUN.coin, m1, card([many(m1, "coin")], seedOf(rnd)), 1, up),
    count(rnd, "medium", "How many mooncakes are there?", NOUN.mooncake, m2, card([many(m2, "mooncake")], seedOf(rnd)), 1, up),
    countKind(rnd, "hard", "How many coins are there?", NOUN.coin, "things", r1, [{ noun: NOUN.mooncake, n: o1 }], card([shuffled(rnd, [...many(r1, "coin" as Thing), ...many(o1, "mooncake" as Thing)])], seedOf(rnd)), 1, up),
    countKind(rnd, "hard", "How many mooncakes are there?", NOUN.mooncake, "things", r2, [{ noun: NOUN.coin, n: o2 }], card([shuffled(rnd, [...many(r2, "mooncake" as Thing), ...many(o2, "coin" as Thing)])], seedOf(rnd)), 1, up),
  ];
}

/** "Count forward: 4, 5, 6, ___, ___. Which numbers come next?" (the line ends at 7 or less). */
export function nextTwo(rnd: Rnd, level: Level, start: number, len: number): Question {
  const seq = Array.from({ length: len }, (_, i) => start + i), last = seq[len - 1], a = last + 1, b = last + 2;
  const wrong: [string, string][] = shuffled(rnd, [
    [`${b}, ${a}`, `These are swapped: counting forward, ${a} comes before ${b}.`],
    [`${a}, ${b + 1}`, `You skipped ${b}: right after ${a} comes ${b}.`],
    [`${last}, ${a}`, `${last} is already in the line. The next numbers come after ${last}.`],
    [`${a}, ${a}`, `You said ${a} twice. After ${a} comes ${b}.`],
  ] as [string, string][]).slice(0, 3);
  return make(level, `Count forward: ${seq.join(", ")}, ___, ___. Which numbers come next?`, `${a}, ${b}`, wrong, `${a}, ${b}. Counting forward from ${last}: ${W(a)}, ${W(b)}.`);
}

function order10(rnd: Rnd): Question[] {
  return [order(rnd, "easy", int(rnd, 4, 8), 3), order(rnd, "easy", int(rnd, 4, 8), 3), order(rnd, "medium", int(rnd, 3, 7), 4),
    missing(rnd, "medium", int(rnd, 4, 7), 4, int(rnd, 1, 2), 1, 10), order(rnd, "hard", int(rnd, 4, 6), 5), missing(rnd, "hard", int(rnd, 5, 6), 5, int(rnd, 1, 3), 1, 10)];
}
function forward10(rnd: Rnd): Question[] {
  return [next(rnd, "easy", int(rnd, 4, 6), 3, 1, 10), next(rnd, "easy", int(rnd, 5, 7), 2, 1, 10), nextTwo(rnd, "medium", int(rnd, 3, 5), 3),
    next(rnd, "medium", int(rnd, 6, 7), 3, 1, 10), nextTwo(rnd, "hard", int(rnd, 4, 6), 2), next(rnd, "hard", int(rnd, 7, 8), 2, 1, 10)];
}
function beforeAfter10(rnd: Rnd): Question[] {
  const [a, b] = two(rnd, 6, 10), [c, d] = two(rnd, 5, 9), [e, f] = two(rnd, 6, 9);
  return [before(rnd, "easy", a, 1, 10), next(rnd, "easy", c, 1, 1, 10), missing(rnd, "medium", e - 1, 3, 1, 1, 10), before(rnd, "medium", b, 1, 10),
    missing(rnd, "hard", f - 1, 3, 1, 1, 10), next(rnd, "hard", d, 1, 1, 10)];
}
function next10(rnd: Rnd): Question[] {
  return [next(rnd, "easy", int(rnd, 5, 6), 3, 1, 10), next(rnd, "easy", int(rnd, 6, 7), 2, 1, 10), next(rnd, "medium", int(rnd, 3, 5), 4, 1, 10),
    before(rnd, "medium", int(rnd, 7, 10), 1, 10), missing(rnd, "hard", int(rnd, 5, 6), 5, int(rnd, 1, 3), 1, 10), next(rnd, "hard", 9, 1, 1, 10)];
}

/** "How many more lanterns fill the ten frame?" (n on the frame), with or without its picture. */
export function fillTen(rnd: Rnd, level: Level, t: Thing, n: number, withPic: boolean, anyBoxes = false): Question {
  const e = 10 - n, N = NOUN[t], opts = four(rnd, e, 0, 10);
  const question = withPic ? `How many more ${N[1]} fill the ten frame?` : `A ten frame has 10 boxes, and ${of(n, N)} ${isAre(n)} on it. How many more ${N[1]} fill it?`;
  return make(level, question, String(e), opts.filter((o) => o !== e).map((o) => [String(o),
    o === n ? `${n} is how many ${N[1]} are on the frame already. Count the empty boxes.` : o === 10 ? "10 is all the boxes of the ten frame. Count only the empty ones." : `${n} and ${o} make ${n + o}, not 10.`]),
  `${e}. ${n} and ${e} make 10: ${of(e, ["empty box", "empty boxes"])} ${isAre(e)} left to fill.`, withPic ? { pic: ten(rnd, t, n, anyBoxes) } : {});
}
/** "How many boxes of the ten frame are empty?" */
export function emptyBoxes(rnd: Rnd, level: Level, t: Thing, n: number): Question {
  const e = 10 - n, opts = four(rnd, e, 0, 10);
  return make(level, "How many boxes of the ten frame are empty?", String(e), opts.filter((o) => o !== e).map((o) => [String(o),
    o === n ? `${n} is how many boxes are full. Count the empty boxes.` : o > e ? `You counted too many: count only the empty boxes, once each.` : `You missed some: count every empty box, in both rows.`]),
  `${e}. ${n} boxes are full, and ${n} and ${e} make 10.`, { pic: ten(rnd, t, n, true) });
}
/** "10 is 6 and ___." / "8 is 5 and ___." */
export function partOf(rnd: Rnd, level: Level, whole: number, a: number): Question {
  const b = whole - a, opts = four(rnd, b, 0, 10), on = Array.from({ length: b }, (_, i) => W(a + i + 1)).join(", ");
  return make(level, `${whole} is ${a} and ___.`, String(b), opts.filter((o) => o !== b).map((o) => [String(o),
    o === whole ? `${whole} is the whole number. Find the part that goes with ${a}.` : `${a} and ${o} make ${a + o}, not ${whole}.`]),
  `${b}. ${a} and ${b} make ${whole}: count on from ${a}, ${on}.`, { shuffle: true });
}
/** "Which pair makes 7?" */
export function pairMakes(rnd: Rnd, level: Level, whole: number): Question {
  const a = int(rnd, 1, whole - 1), right = `${a} and ${whole - a}`;
  const bad = new Set<string>();
  while (bad.size < 3) { const x = int(rnd, 1, whole - 1), y = int(rnd, 1, 9); if (x + y !== whole && x + y <= 12) bad.add(`${x} and ${y}`); }
  return make(level, `Which pair makes ${whole}?`, right, [...bad].map((p) => { const [x, y] = p.split(" and ").map(Number); return [p, `${x} and ${y} make ${x + y}, not ${whole}.`]; }),
    `${right}. ${a} and ${whole - a} make ${whole}: count on from ${a}, ${Array.from({ length: whole - a }, (_, i) => W(a + i + 1)).join(", ")}.`);
}
/** "There are 7 things on the ten frame: 4 coins and some mooncakes. How many mooncakes are there?" */
export function someOf(rnd: Rnd, level: Level, tA: Thing, tB: Thing, a: number, b: number): Question {
  const A = NOUN[tA], B = NOUN[tB], n = a + b, opts = four(rnd, b, 0, 10);
  return make(level, `There are ${n} things on the ten frame: ${of(a, A)} and some ${B[1]}. How many ${B[1]} are there?`, String(b), opts.filter((o) => o !== b).map((o) => [String(o),
    o === n ? `${n} is all the things. Count only the ${B[1]}.` : o === a ? `${a} is the ${A[1]}. Count only the ${B[1]}.` : countWrong(B, b, o)]),
  `${b}. ${of(a, A)} and ${of(b, B)} make ${n} things.`, { pic: { kind: "frame", cells: [...many(a, tA), ...many(b, tB), ...many(10 - n, null)] } });
}

function fillTenFrame(rnd: Rnd): Question[] {
  return [fillTen(rnd, "easy", "lantern", int(rnd, 7, 9), true), emptyBoxes(rnd, "easy", "coin", int(rnd, 6, 9)), fillTen(rnd, "medium", "mooncake", int(rnd, 3, 8), true, true),
    emptyBoxes(rnd, "medium", "star", int(rnd, 2, 7)), fillTen(rnd, "hard", "lantern", int(rnd, 2, 8), false), fillTen(rnd, "hard", "coin", int(rnd, 1, 9), false)];
}
function decompose(rnd: Rnd): Question[] {
  const n1 = int(rnd, 5, 9), a1 = int(rnd, 2, n1 - 1), n2 = int(rnd, 6, 10), a2 = int(rnd, 2, n2 - 1);
  return [someOf(rnd, "easy", "coin", "mooncake", a1, n1 - a1), someOf(rnd, "easy", "star", "heart", a2, n2 - a2),
    partOf(rnd, "medium", int(rnd, 5, 8), int(rnd, 2, 4)), partOf(rnd, "medium", 10, int(rnd, 3, 8)),
    pairMakes(rnd, "hard", int(rnd, 6, 9)), pairMakes(rnd, "hard", 10)];
}

const COUNT10: IntroPart = { heading: "Counting to 10", text: "Count on past five: six, seven, eight, nine, ten. Point to each thing once; the last number you say tells how many." };
export const TENF: IntroPart = { heading: "Ten frames", text: "A ten frame has two rows of 5 boxes: 10 boxes in all. A full top row is 5, so count on from five along the bottom row. Count only the boxes that hold the thing asked for." };
const TRAIN: IntroPart = { heading: "Cube trains", text: "Count a train of cubes from left to right, one cube at a time. When there are two towers, count the cubes of both together." };
const RING: IntroPart = { heading: "Rings", text: "In a ring there is no first thing. Choose one to start, remember it, and count all the way round until you are back at it: count it only once." };
const NAMES10: IntroPart = { heading: "Numbers have names", text: "6 is six, 7 is seven, 8 is eight, 9 is nine, 10 is ten. Ten is written with two digits: a 1 and a 0." };
const LISTEN: IntroPart = { heading: "Listen", text: "Tap the speaker to hear the number, as many times as you like, then find how it is written." };
const exBirds = (n: number) => ex(`${cap(W(n))} birds on a wire: point and count, ${counting(n)}. There are **${n}** birds.`);
const I3 = {
  tenFrames: (u: Up10) => [COUNT10, TENF, PICK, exBirds(u === 7 ? 8 : 6)],
  cubes: (u: Up10) => [COUNT10, TRAIN, PICK, exBirds(u === 7 ? 8 : 6)],
  represent: (u: Up10) => [COUNT10, PICK, ONLY, exBirds(u === 7 ? 8 : 6)],
  identify: (u: Up10) => [NAMES10, { heading: "Which number tells how many", text: "Count the things. The last number you say tells how many: choose the written number with that name." }, ex(u === 10 ? "Eleven comes after ten: it is written **11**." : "Ten shells: ten is written **10**.")],
  hear: (u: Up10) => [LISTEN, NAMES10, { heading: "Pictures", text: "To choose a picture, count the things in each one: choose the one whose count ends on the number you heard." }, ex(u === 10 ? "The voice says “eleven”: eleven is written **11**." : "The voice says “ten”: ten is written **10**.")],
  countTen: (u: Up10) => [COUNT10, TENF, ONLY, exBirds(u === 7 ? 8 : 6)],
  countCubes: (u: Up10) => [COUNT10, TRAIN, { heading: "Check a count", text: "When someone says how many there are, count for yourself. If your number is different, they counted a cube twice or missed one." }, exBirds(u === 7 ? 8 : 6)],
  rings: (u: Up10) => [COUNT10, RING, ONLY, ex(`Shells in a ring: start at the top one and go round, ${counting(u === 7 ? 8 : 6)}, back at the start. There are **${u === 7 ? 8 : 6}** shells.`)],
  stickers: [COUNT10, { heading: "Stickers", text: "Count each sticker once, in rows or spread out. When the question asks for one kind, count only that kind." }, PICK, exBirds(6)],
  pictures: [COUNT10, ONLY, exBirds(6)],
  order: [{ heading: "Counting order", text: "Counting order goes up, one more each time, all the way to ten. If two numbers are swapped, or the line counts down, it is not in counting order." }, { heading: "Missing numbers", text: "Count along the line and find the number that fits between its neighbours." }, ex("Is 12, 11 in counting order? No: counting goes up, so it is **11, 12**.")],
  forward: [{ heading: "Count forward", text: "Counting forward means going on, one more each time. To find the next numbers, say the line of numbers and go on: the first number you add is one more than the last one." }, ex("Ten, eleven, ___: count forward, and the next number is **12**.")],
  beforeAfter: [{ heading: "Before, after, between", text: "The number right after another is one more; the number right before it is one less. A number between two others comes after the first and before the second." }, ex("Between eleven and thirteen comes **12**.")],
  next: [{ heading: "Counting on", text: "When we count, each number comes right after the one before it. To find the next number, say the line of numbers and go on one more. The number before is the one we say just before it." }, ex("Ten, eleven, ___: the next number is **12**.")],
  fill: [TENF, { heading: "Filling a ten frame", text: "Count the empty boxes: that is how many more fill the frame. The full boxes and the empty boxes together make 10." }, ex("A frame for 12 eggs has 9 eggs: 3 places are empty, so **3** more fill it.")],
  decompose: [{ heading: "Parts of a number", text: "A number can be split into two parts, and the two parts together make it again. To find the missing part, count on from the part you know until you reach the whole number." }, { heading: "Which pair makes it?", text: "Add each pair by counting on: the pair that ends on the number makes it." }, ex("12 is 10 and ___: count on from ten, eleven, twelve. That is 2 numbers, so 12 is 10 and **2**.")],
};

/** The chapters of Topic 3, in course order. */
export const CHAPTERS: GkChapter[] = [
  ...([7, 9] as const).flatMap((u) => {
    const l = u === 7 ? ["3.1", "3.2"] : ["3.3", "3.4"];
    return [
      { id: `gk-${l[0]}.1`, intro: I3.tenFrames(u), quiz: tenFrames(u) },
      { id: `gk-${l[0]}.2`, intro: I3.cubes(u), quiz: cubes10(u, false) },
      { id: `gk-${l[0]}.3`, intro: I3.represent(u), quiz: represent(u) },
      { id: `gk-${l[1]}.1`, intro: I3.identify(u), quiz: identify10(u) },
      { id: `gk-${l[1]}.2`, intro: I3.hear(u), quiz: hearing10(u) },
      { id: `gk-${l[1]}.3`, intro: I3.countTen(u), quiz: countTen(u) },
      { id: `gk-${l[1]}.4`, intro: I3.countCubes(u), quiz: cubes10(u, true) },
      { id: `gk-${l[1]}.5`, intro: I3.rings(u), quiz: rings(u) },
    ];
  }),
  { id: "gk-3.5.1", intro: I3.tenFrames(10), quiz: tenFrames(10) },
  { id: "gk-3.5.2", intro: I3.cubes(10), quiz: cubes10(10, false) },
  { id: "gk-3.5.3", intro: I3.stickers, quiz: stickers10 },
  { id: "gk-3.5.4", intro: I3.represent(10), quiz: represent(10) },
  { id: "gk-3.6.1", intro: I3.identify(10), quiz: identify10(10) },
  { id: "gk-3.6.2", intro: I3.hear(10), quiz: hearing10(10) },
  { id: "gk-3.6.3", intro: I3.pictures, quiz: pictures10 },
  { id: "gk-3.6.4", intro: I3.countTen(10), quiz: countTen(10) },
  { id: "gk-3.6.5", intro: I3.countCubes(10), quiz: cubes10(10, true) },
  { id: "gk-3.7.1", intro: I3.order, quiz: order10 },
  { id: "gk-3.7.2", intro: I3.forward, quiz: forward10 },
  { id: "gk-3.7.3", intro: I3.beforeAfter, quiz: beforeAfter10 },
  { id: "gk-3.7.4", intro: I3.next, quiz: next10 },
  { id: "gk-3.8.1", intro: I3.fill, quiz: fillTenFrame },
  { id: "gk-3.8.2", intro: I3.decompose, quiz: decompose },
];
