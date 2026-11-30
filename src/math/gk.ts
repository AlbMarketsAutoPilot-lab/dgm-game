// Math mode M9: Kindergarten, Topic 1 "Numbers 0 to 5" (owner's list approved 30 Nov 2026; the owner asked for the whole
// Topic to be written and built without a round of approval per chapter: docs/prompts/MathMode.md, Step M9). Every
// chapter is a number chapter: its pictures are drawn from its numbers, so the tests can count every picture again and
// check every question the generators make. Chapter 1.1.1 has its own generator (gen-count-lanterns.ts).
// Set 1 of each chapter (data/math/gk/<number>.json, written by tools/math/make-gk.mjs) is its generator with seed 1.
import type { IntroPart, Level, Question } from "./course";
import type { CountPic, CubeColour, LanternColour, Thing } from "../render/art-count";

type Rnd = () => number;

/** A seeded random (mulberry32): set 1 of every chapter is its generator with seed 1. */
export const seeded = (seed: number): Rnd => () => {
  seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

export const WORD = ["zero", "one", "two", "three", "four", "five", "six"];
const cap = (s: string) => s[0].toUpperCase() + s.slice(1);
/** 3 → "one, two, three". */
const counting = (n: number) => WORD.slice(1, n + 1).join(", ");
const int = (rnd: Rnd, lo: number, hi: number) => lo + Math.floor(rnd() * (hi - lo + 1));
const pick = <T>(rnd: Rnd, list: T[]): T => list[Math.floor(rnd() * list.length)];
const shuffled = <T>(rnd: Rnd, a: T[]): T[] => {
  a = [...a];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
};
/** Two different numbers from lo to hi. */
const two = (rnd: Rnd, lo: number, hi: number): [number, number] => { const a = int(rnd, lo, hi); let b = int(rnd, lo, hi - 1); if (b >= a) b++; return [a, b]; };

/** The 4 answers: 4 numbers in a row from lo to hi that hold n (hi − lo ≥ 3). */
function four(rnd: Rnd, n: number, lo: number, hi: number): number[] {
  const starts: number[] = [];
  for (let s = Math.max(lo, n - 3); s <= Math.min(n, hi - 3); s++) starts.push(s);
  const s = pick(rnd, starts);
  return [s, s + 1, s + 2, s + 3];
}

/** A noun, singular and plural. */
type Noun = [string, string];
export const NOUN: Record<Thing | "cube", Noun> = {
  lantern: ["lantern", "lanterns"], coin: ["coin", "coins"], mooncake: ["mooncake", "mooncakes"], circle: ["circle", "circles"],
  square: ["square", "squares"], triangle: ["triangle", "triangles"], star: ["star", "stars"], heart: ["heart", "hearts"],
  "star-sticker": ["star sticker", "star stickers"], "heart-sticker": ["heart sticker", "heart stickers"], dot: ["dot", "dots"], cube: ["cube", "cubes"],
};
const of = (n: number, [s, p]: Noun) => `${n} ${n === 1 ? s : p}`;
const there = (n: number, noun: Noun) => `There ${n === 1 ? "is" : "are"} ${of(n, noun)}.`;
/** The voice clip of a sentence: "How many coins are there?" → "q-how-many-coins-are-there". */
export const slug = (text: string) => "q-" + text.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

const POINTS: Record<Level, number> = { easy: 1, medium: 3, hard: 6 };
function make(level: Level, question: string, answer: string, wrong: [string, string][], right: string, extra: Partial<Question> = {}): Question {
  return { level, points: POINTS[level], question, answer, wrong: wrong.map(([option, text]) => ({ option, text })), right, say: slug(question), ...extra };
}

/** What was wrong with counting `o` when there are `n` (things of one kind, nothing else in the picture). */
function countWrong(noun: Noun, n: number, o: number): string {
  const [s, p] = noun;
  if (n === 0) return `Look again: there are no ${p} here. No ${p} means 0.`;
  if (o === 0) return `0 means no ${p} at all, but there are ${p} here. Point to each ${s} and count.`;
  if (o < n) return n - o === 1 ? `You missed a ${s}. Point to each ${s} as you count.` : `You missed some ${p}. Point to each ${s} as you count.`;
  return o - n === 1 ? `You counted a ${s} twice. Point to each ${s} only once.` : `You counted more ${p} than there are. Point to each ${s} only once.`;
}
const countRight = (noun: Noun, n: number) => n === 0 ? `0. There are no ${noun[1]}, and no ${noun[1]} means 0.` : `${n}. Point to each ${noun[0]} once and count: ${counting(n)}. ${there(n, noun)}`;

/** "How many … ?": count the things of one kind in the picture. */
function count(rnd: Rnd, level: Level, question: string, noun: Noun, n: number, pic: CountPic, lo: number, hi: number): Question {
  const opts = four(rnd, n, lo, hi);
  return make(level, question, String(n), opts.filter((o) => o !== n).map((o) => [String(o), countWrong(noun, n, o)]), countRight(noun, n), { pic });
}

/** Count one kind among other things: `target` of `noun`, the others (of one kind `otherNoun`, or of several kinds); on two
 * rows (`rows`: how many of the target on each, top first) the mistake "only the top row" is named. */
function countKind(rnd: Rnd, level: Level, question: string, noun: Noun, allWord: string, r: number, others: { noun: Noun; n: number }[], pic: CountPic, lo: number, hi: number, rows?: [number, number], rowWord = "row"): Question {
  const total = r + others.reduce((a, o) => a + o.n, 0), [s, p] = noun;
  const one = others.length === 1 ? others[0] : null;
  const opts = four(rnd, r, lo, hi);
  return make(level, question, String(r), opts.filter((o) => o !== r).map((o) => {
    let t: string;
    if (o === total) t = `You counted all the ${allWord}. Count only the ${p}.`;
    else if (one && o === one.n && o > 0) t = `You counted the ${one.n === 1 ? one.noun[0] : one.noun[1]}. Count only the ${p}.`;
    else if (rows && o === rows[0]) t = `You counted only the top ${rowWord}. Look at both ${rowWord}s.`;
    else if (rows && o === rows[1]) t = `You counted only the bottom ${rowWord}. Look at both ${rowWord}s.`;
    else if (r === 0) t = `Look again: there are no ${p} here. No ${p} means 0.`;
    else if (o === 0) t = `0 means no ${p} at all, but there are ${p} here. Point to each ${s} and count.`;
    else if (o < r) t = r - o === 1 ? `You missed a ${s}. Point to each ${s} as you count.` : `You missed some ${p}. Point to each ${s} as you count.`;
    else if (o <= total) t = o - r === 1 ? `You counted something that is not a ${s}. Count only the ${p}.` : `You counted things that are not ${p}. Count only the ${p}.`;
    else t = `You counted more ${allWord} than there are. Point to each ${s} only once.`;
    return [String(o), t];
  }), r === 0 ? `0. There are no ${p} here, and no ${p} means 0.` : `${r}. Point to each ${s}${rows ? ` on both ${rowWord}s` : ""} once and count: ${counting(r)}. ${there(r, noun)}`, { pic });
}

/** "Which picture shows 3 coins?": 4 pictures, `picFor(k)` the picture with k of the noun. */
function whichPic(rnd: Rnd, level: Level, question: string, noun: Noun, n: number, picFor: (k: number) => CountPic, lo: number, hi: number, word = "picture", extra: Partial<Question> = {}): Question {
  if (n === 1) question = question.replace(`1 ${noun[1]}`, `1 ${noun[0]}`); // "Which picture shows 1 coin?"
  const ks = four(rnd, n, lo, hi), label = (k: number) => of(k, noun);
  const optionPics = Object.fromEntries(ks.map((k) => [label(k), picFor(k)]));
  const [, p] = noun;
  return make(level, question, label(n), ks.filter((k) => k !== n).map((k) => [label(k),
    k === 0 ? `This ${word} has no ${p}. You need ${n}.` : k < n ? `This ${word} has only ${of(k, noun)}. You need ${n}: count again.` : n === 0 ? `This ${word} has ${of(k, noun)}. You need no ${p} at all: 0.` : `This ${word} has ${of(k, noun)}. That is more than ${n}.`]),
  n === 0 ? `${label(0)}. This ${word} has no ${p}, and no ${p} means 0.` : `${label(n)}. Point to each ${noun[0]} and count: ${counting(n)}.`, { optionPics, ...extra });
}

/** "Choose the number three." */
function ident(rnd: Rnd, level: Level, n: number, lo: number, hi: number): Question {
  const opts = four(rnd, n, lo, hi);
  return make(level, `Choose the number ${WORD[n]}.`, String(n), opts.filter((o) => o !== n).map((o) => [String(o), `This is ${o}, ${WORD[o]}. Look for ${WORD[n]}: ${n}.`]),
    `${n}. This is how we write ${WORD[n]}.`);
}

/** "Listen, then choose the number that you hear." (the voice says the number) */
function hear(rnd: Rnd, level: Level, n: number, lo: number, hi: number): Question {
  const opts = four(rnd, n, lo, hi);
  return make(level, "Listen, then choose the number that you hear.", String(n), opts.filter((o) => o !== n).map((o) => [String(o), `This is ${o}, ${WORD[o]}. The voice said ${WORD[n]}.`]),
    `${n}. The voice said ${WORD[n]}, and ${WORD[n]} is written ${n}.`, { say: `n-${n}`, speak: `${cap(WORD[n])}.` });
}

/** "What number comes next? 1, 2, ___" */
function next(rnd: Rnd, level: Level, start: number, len: number, lo: number, hi: number): Question {
  const seq = Array.from({ length: len }, (_, i) => start + i), last = seq[len - 1], n = last + 1;
  const opts = four(rnd, n, lo, hi);
  return make(level, `What number comes next? ${seq.join(", ")}, ___`, String(n), opts.filter((o) => o !== n).map((o) => [String(o),
    o >= start && o <= last ? `${o} is already in the line. The next number comes after ${last}.` : o < start ? `${o} comes before the line starts. The next number comes after ${last}.` : `You skipped a number. Count on by one: the next number comes right after ${last}.`]),
  `${n}. When we count, ${WORD[n]} comes right after ${WORD[last]}.`);
}

/** "What number comes right before 4? ___, 4" */
function before(rnd: Rnd, level: Level, k: number, lo: number, hi: number): Question {
  const n = k - 1, opts = four(rnd, n, lo, hi);
  return make(level, `What number comes right before ${k}? ___, ${k}`, String(n), opts.filter((o) => o !== n).map((o) => [String(o),
    o === k ? `${k} is the number in the line. Look for the number just before it.` : o > k ? `${o} comes after ${k}, not before it.` : `${o} comes before ${k}, but not right before it. Count up to ${k}: which number do you say just before ${WORD[k]}?`]),
  `${n}. When we count, ${WORD[n]} comes right before ${WORD[k]}.`);
}

/** "Which number is missing? 1, 2, ___, 4, 5" */
function missing(rnd: Rnd, level: Level, start: number, len: number, gap: number, lo: number, hi: number): Question {
  const seq = Array.from({ length: len }, (_, i) => start + i), n = seq[gap], a = n - 1, b = n + 1;
  const shown = seq.map((x, i) => (i === gap ? "___" : String(x))).join(", ");
  const opts = four(rnd, n, lo, hi);
  return make(level, `Which number is missing? ${shown}`, String(n), opts.filter((o) => o !== n).map((o) => [String(o),
    seq.includes(o) ? `${o} is already in the line. Look for the number between ${a} and ${b}.` : `${o} does not come between ${a} and ${b}. Count: ${WORD[a]}, …, ${WORD[b]}.`]),
  `${n}. When we count, ${WORD[n]} comes between ${WORD[a]} and ${WORD[b]}.`);
}

/** "Which numbers are in counting order?": the right line and 3 wrong ones (two numbers swapped, or counting down). */
function order(rnd: Rnd, level: Level, start: number, len: number): Question {
  const seq = Array.from({ length: len }, (_, i) => start + i), show = (a: number[]) => a.join(", ");
  const wrongs: [string, string][] = [];
  for (let i = 0; i + 1 < len; i++) {
    const w = [...seq];
    [w[i], w[i + 1]] = [w[i + 1], w[i]];
    wrongs.push([show(w), `${seq[i + 1]} and ${seq[i]} are swapped: ${seq[i]} comes before ${seq[i + 1]}.`]);
  }
  wrongs.push([show([...seq].reverse()), "These numbers count down. Counting order goes up, one more each time."]);
  const chosen = shuffled(rnd, wrongs).slice(0, 3);
  return make(level, "Which numbers are in counting order?", show(seq), chosen, `${show(seq)}. Each number is one more than the number before it.`);
}

// ---- pictures ----
const card = (rows: Thing[][], scatter?: number): CountPic => (scatter === undefined ? { kind: "group", rows, bg: "card" } : { kind: "group", rows, bg: "card", scatter });
const sheet = (rows: Thing[][], scatter?: number): CountPic => (scatter === undefined ? { kind: "group", rows, bg: "sheet" } : { kind: "group", rows, bg: "sheet", scatter });
const seedOf = (rnd: Rnd) => int(rnd, 1, 999_999);
const many = <T>(n: number, t: T): T[] => Array(n).fill(t);
/** n things of a kind in one row (up to 6). */
const row = (t: Thing, n: number): CountPic => card([many(n, t)]);
/** Things mixed in any order, in one row (up to 6) or two rows. */
const mixed = (rnd: Rnd, list: Thing[], rows = 1): Thing[][] => {
  const all = shuffled(rnd, list);
  if (rows === 1) return [all];
  const top = Math.ceil(all.length / 2);
  return [all.slice(0, top), all.slice(top)];
};
const CUBES: CubeColour[] = ["red", "blue", "yellow", "green"];
const tower = (rnd: Rnd, n: number, mixedColours = false): CubeColour[] => { const c = pick(rnd, CUBES); return Array.from({ length: n }, () => (mixedColours ? pick(rnd, CUBES) : c)); };
/** A frame of 5 boxes with n things: from the left, or in any boxes. */
const frameOf = (rnd: Rnd, t: Thing, n: number, anyBoxes = false): CountPic => {
  const cells: (Thing | null)[] = [...many(n, t), ...many(5 - n, null)];
  return { kind: "frame", cells: anyBoxes ? shuffled(rnd, cells) : cells };
};
const SHAPES: Thing[] = ["circle", "square", "triangle", "star", "heart"];
const others = (t: Thing, from: Thing[]) => from.filter((x) => x !== t);

// ---- the chapters ----
export interface GkChapter {
  id: string;
  intro: IntroPart[];
  quiz: (rnd: Rnd) => Question[];
}

const COUNTING = (n: 3 | 5): IntroPart => ({ heading: "Counting", text: `To count, point to each thing once and say one number for it: ${counting(n)}. The last number you say tells how many there are. Do not skip a thing, and do not count a thing twice.` });
const ONLY: IntroPart = { heading: "Count only what is asked", text: "When different things are together, count only the kind the question asks for and skip the others. Each kind has its own shape. When things are on two rows, look at both rows." };
const PICK: IntroPart = { heading: "Choosing a picture", text: "When the question asks which picture shows a number, count the things in each picture. Choose the picture where your count ends on that number." };

/** The range of a chapter: "up to 3" (answers 1–4), "up to 5" (answers 1–5) or "0 to 5". */
type Up = 3 | 5;
const rangeOf = (up: Up): [number, number] => (up === 3 ? [1, 4] : [1, 5]);
/** Two numbers for a chapter's level: up to 3 → 1–3; up to 5 → easy 2–5, medium 3–5, hard 4–5 (two different). */
const nums = (rnd: Rnd, up: Up, level: Level): [number, number] => up === 3 ? two(rnd, 1, 3) : level === "easy" ? two(rnd, 2, 5) : level === "medium" ? two(rnd, 3, 5) : two(rnd, 4, 5);

function learn(up: Up): GkChapter["quiz"] {
  const [lo, hi] = rangeOf(up);
  return (rnd) => {
    const [e1, e2] = nums(rnd, up, "easy"), [m1] = nums(rnd, up, "medium"), [h1, h2] = nums(rnd, up, "hard");
    const st = up === 3 ? 1 : int(rnd, 1, 2), len = up === 3 ? 2 : 3;
    return [
      count(rnd, "easy", "How many coins are there?", NOUN.coin, e1, row("coin", e1), lo, hi),
      count(rnd, "easy", "How many mooncakes are there?", NOUN.mooncake, e2, row("mooncake", e2), lo, hi),
      count(rnd, "medium", "How many stars are there?", NOUN.star, m1, row("star", m1), lo, hi),
      next(rnd, "medium", st, len, lo, hi),
      count(rnd, "hard", "How many coins are there?", NOUN.coin, h1, card([many(h1, "coin")], seedOf(rnd)), lo, hi),
      whichPic(rnd, "hard", `Which picture shows ${h2} mooncakes?`, NOUN.mooncake, h2, (k) => row("mooncake", k), lo, hi),
    ];
  };
}

function withCubes(up: Up): GkChapter["quiz"] {
  const [lo, hi] = rangeOf(up);
  return (rnd) => {
    const [e1, e2] = nums(rnd, up, "easy"), [m1, m2] = nums(rnd, up, "medium"), [h1, h2] = nums(rnd, up, "hard");
    const a = int(rnd, 1, h1 - 1);
    return [
      count(rnd, "easy", "How many cubes are in the tower?", NOUN.cube, e1, { kind: "cubes", towers: [tower(rnd, e1)] }, lo, hi),
      count(rnd, "easy", "How many cubes are in the tower?", NOUN.cube, e2, { kind: "cubes", towers: [tower(rnd, e2, true)] }, lo, hi),
      whichPic(rnd, "medium", `Which tower has ${m1} cubes?`, NOUN.cube, m1, (k) => ({ kind: "cubes", towers: [tower(rnd, k)] }), lo, hi, "tower"),
      count(rnd, "medium", "How many cubes are there?", NOUN.cube, m2, { kind: "cubes", towers: [tower(rnd, m2, true)], across: true }, lo, hi),
      countKind(rnd, "hard", "How many cubes are there in all?", NOUN.cube, "cubes", h1, [], { kind: "cubes", towers: [tower(rnd, a), tower(rnd, h1 - a)] }, lo, hi),
      whichPic(rnd, "hard", `Which tower has ${h2} cubes?`, NOUN.cube, h2, (k) => ({ kind: "cubes", towers: [tower(rnd, k, true)] }), lo, hi, "tower"),
    ].map((q, i) => (i === 4 ? towersInAll(q, a, h1 - a) : q));
  };
}
/** Two towers counted together: the mistakes "only one tower" are named (in place of the generic lines). */
function towersInAll(q: Question, a: number, b: number): Question {
  return { ...q, wrong: q.wrong.map((w) => Number(w.option) === a || Number(w.option) === b ? { ...w, text: "You counted only one tower. Count the cubes of both towers together." } : w),
    right: `${a + b}. Count the cubes of both towers together: ${counting(a + b)}. There are ${a + b} cubes in all.` };
}

function onFrames(up: Up): GkChapter["quiz"] {
  const [lo, hi] = rangeOf(up);
  return (rnd) => {
    const [e1, e2] = nums(rnd, up, "easy"), [m1, m2] = nums(rnd, up, "medium"), [h2] = nums(rnd, up, "hard");
    const r = up === 3 ? int(rnd, 1, 3) : int(rnd, 2, 4), o = up === 3 ? int(rnd, 1, 4 - r) : int(rnd, 1, 5 - r);
    return [
      count(rnd, "easy", "How many lanterns are on the frame?", NOUN.lantern, e1, frameOf(rnd, "lantern", e1), lo, hi),
      count(rnd, "easy", "How many coins are on the frame?", NOUN.coin, e2, frameOf(rnd, "coin", e2), lo, hi),
      whichPic(rnd, "medium", `Which frame shows ${m1} coins?`, NOUN.coin, m1, (k) => frameOf(rnd, "coin", k), lo, hi, "frame"),
      count(rnd, "medium", "How many mooncakes are on the frame?", NOUN.mooncake, m2, frameOf(rnd, "mooncake", m2, true), lo, hi),
      countKind(rnd, "hard", "How many coins are on the frame?", NOUN.coin, "things", r, [{ noun: NOUN.mooncake, n: o }],
        { kind: "frame", cells: shuffled(rnd, [...many(r, "coin" as Thing), ...many(o, "mooncake" as Thing), ...many(5 - r - o, null)]) }, lo, hi),
      whichPic(rnd, "hard", `Which frame shows ${h2} mooncakes?`, NOUN.mooncake, h2, (k) => frameOf(rnd, "mooncake", k, true), lo, hi, "frame"),
    ];
  };
}

function stickers(up: Up): GkChapter["quiz"] {
  const [lo, hi] = rangeOf(up);
  return (rnd) => {
    const [e1, e2] = nums(rnd, up, "easy"), [m1, m2] = nums(rnd, up, "medium"), [h2] = nums(rnd, up, "hard");
    const r = up === 3 ? int(rnd, 1, 3) : int(rnd, 2, 4), o = up === 3 ? int(rnd, 1, 4 - r) : int(rnd, 1, 5 - r), k2 = up === 3 ? 1 : int(rnd, 1, 2);
    return [
      count(rnd, "easy", "How many stickers are on the sheet?", ["sticker", "stickers"], e1, sheet([many(e1, "star-sticker")]), lo, hi),
      count(rnd, "easy", "How many stickers are on the sheet?", ["sticker", "stickers"], e2, sheet([many(e2, "heart-sticker")]), lo, hi),
      whichPic(rnd, "medium", `Which sheet has ${m1} stickers?`, ["sticker", "stickers"], m1, (k) => sheet([many(k, "star-sticker")]), lo, hi, "sheet"),
      count(rnd, "medium", "How many stickers are on the sheet?", ["sticker", "stickers"], m2, sheet([many(m2, "heart-sticker")], seedOf(rnd)), lo, hi),
      countKind(rnd, "hard", "How many star stickers are on the sheet?", NOUN["star-sticker"], "stickers", r, [{ noun: NOUN["heart-sticker"], n: o }], sheet(mixed(rnd, [...many(r, "star-sticker" as Thing), ...many(o, "heart-sticker" as Thing)])), lo, hi),
      whichPic(rnd, "hard", `Which sheet has ${h2} heart stickers?`, NOUN["heart-sticker"], h2, (k) => sheet(mixed(rnd, [...many(k, "heart-sticker" as Thing), ...many(k2, "star-sticker" as Thing)])), lo, hi, "sheet"),
    ];
  };
}

function withPictures(up: Up): GkChapter["quiz"] {
  const [lo, hi] = rangeOf(up);
  return (rnd) => {
    const [e1, e2] = nums(rnd, up, "easy"), [m1, m2] = nums(rnd, up, "medium"), [h1] = nums(rnd, up, "hard");
    const o = up === 3 ? 1 : int(rnd, 1, 2), r = up === 3 ? int(rnd, 1, 3) : int(rnd, 2, 4), o2 = up === 3 ? int(rnd, 1, 4 - r) : int(rnd, 1, 5 - r);
    return [
      whichPic(rnd, "easy", `Which picture shows ${e1} coins?`, NOUN.coin, e1, (k) => row("coin", k), lo, hi),
      whichPic(rnd, "easy", `Which picture shows ${e2} mooncakes?`, NOUN.mooncake, e2, (k) => row("mooncake", k), lo, hi),
      count(rnd, "medium", "How many coins are there?", NOUN.coin, m1, card([many(m1, "coin")], seedOf(rnd)), lo, hi),
      whichPic(rnd, "medium", `Which picture shows ${m2} coins?`, NOUN.coin, m2, (k) => card([many(k, "coin")], seedOf(rnd)), lo, hi),
      whichPic(rnd, "hard", `Which picture shows ${h1} mooncakes?`, NOUN.mooncake, h1, (k) => card(mixed(rnd, [...many(k, "mooncake" as Thing), ...many(o, "coin" as Thing)])), lo, hi),
      countKind(rnd, "hard", "How many mooncakes are there?", NOUN.mooncake, "things", r, [{ noun: NOUN.coin, n: o2 }], card([...mixed(rnd, [...many(r, "mooncake" as Thing), ...many(o2, "coin" as Thing)])], seedOf(rnd)), lo, hi),
    ];
  };
}

function withShapes(up: Up): GkChapter["quiz"] {
  const [lo, hi] = rangeOf(up);
  return (rnd) => {
    const [e1, e2] = nums(rnd, up, "easy"), [m1, m2] = nums(rnd, up, "medium"), [h2] = nums(rnd, up, "hard");
    const r = up === 3 ? int(rnd, 1, 3) : int(rnd, 2, 4), rest = up === 3 ? int(rnd, 1, 4 - r) : int(rnd, 1, 5 - r);
    const otherShapes = shuffled(rnd, others("circle", SHAPES)).slice(0, rest);
    const k2 = up === 3 ? 1 : int(rnd, 1, 2), fill = shuffled(rnd, others("triangle", SHAPES)).slice(0, k2);
    return [
      count(rnd, "easy", "How many circles are there?", NOUN.circle, e1, row("circle", e1), lo, hi),
      whichPic(rnd, "easy", `Which picture shows ${e2} squares?`, NOUN.square, e2, (k) => row("square", k), lo, hi),
      count(rnd, "medium", "How many triangles are there?", NOUN.triangle, m1, card([many(m1, "triangle")], seedOf(rnd)), lo, hi),
      whichPic(rnd, "medium", `Which picture shows ${m2} stars?`, NOUN.star, m2, (k) => card([many(k, "star")], seedOf(rnd)), lo, hi),
      countKind(rnd, "hard", "How many circles are there?", NOUN.circle, "shapes", r, kinds(otherShapes), card(mixed(rnd, [...many(r, "circle" as Thing), ...otherShapes])), lo, hi),
      whichPic(rnd, "hard", `Which picture shows ${h2} triangles?`, NOUN.triangle, h2, (k) => card(mixed(rnd, [...many(k, "triangle" as Thing), ...fill])), lo, hi),
    ];
  };
}
/** The other things of a picture, by kind. */
const kinds = (list: Thing[]): { noun: Noun; n: number }[] => [...new Set(list)].map((t) => ({ noun: NOUN[t], n: list.filter((x) => x === t).length }));

function identify(up: Up | 0): GkChapter["quiz"] {
  const [lo, hi] = up === 0 ? [0, 5] : rangeOf(up);
  return (rnd) => {
    const [e1, e2] = up === 0 ? [0, int(rnd, 1, 2)] : up === 3 ? two(rnd, 1, 3) : two(rnd, 1, 3);
    const [m1, m2] = up === 3 ? two(rnd, 1, 3) : two(rnd, 3, 5), [h1, h2] = up === 0 ? [int(rnd, 0, 2), int(rnd, 3, 5)] : up === 3 ? two(rnd, 1, 3) : two(rnd, 4, 5);
    return [
      ident(rnd, "easy", e1, lo, hi), ident(rnd, "easy", e2, lo, hi), ident(rnd, "medium", m1, lo, hi), ident(rnd, "medium", m2, lo, hi),
      count(rnd, "hard", "Which number tells how many coins there are?", NOUN.coin, h1, card([many(h1, "coin")], seedOf(rnd)), lo, hi),
      count(rnd, "hard", "Which number tells how many stars there are?", NOUN.star, h2, card([many(h2, "star")], seedOf(rnd)), lo, hi),
    ];
  };
}

function hearing(up: Up | 0): GkChapter["quiz"] {
  const [lo, hi] = up === 0 ? [0, 5] : rangeOf(up);
  return (rnd) => {
    const [e1, e2] = up === 0 ? [0, int(rnd, 1, 2)] : two(rnd, 1, 3);
    const [m1, m2] = up === 3 ? two(rnd, 1, 3) : two(rnd, 3, 5), [h1, h2] = up === 0 ? [int(rnd, 0, 2), int(rnd, 3, 5)] : up === 3 ? two(rnd, 1, 3) : two(rnd, 4, 5);
    const hearPic = (level: Level, n: number, t: Thing) => whichPic(rnd, level, `Listen, then choose the picture with that many ${NOUN[t][1]}.`, NOUN[t], n, (k) => row(t, k), lo, hi, "picture", { say: `n-${n}`, speak: `${cap(WORD[n])}.` });
    return [hear(rnd, "easy", e1, lo, hi), hear(rnd, "easy", e2, lo, hi), hear(rnd, "medium", m1, lo, hi), hear(rnd, "medium", m2, lo, hi), hearPic("hard", h1, "coin"), hearPic("hard", h2, "star")]
      .map((q, i) => (i >= 4 ? { ...q, wrong: q.wrong.map((w) => ({ ...w, text: w.text.replace(/ (You need (no \w+ at all: 0|\d)(: count again)?|That is more than \d)\./, ` The voice said ${WORD[i === 4 ? h1 : h2]}.`) })) } : q));
  };
}

function countPictures(up: Up): GkChapter["quiz"] {
  const [lo, hi] = rangeOf(up);
  return (rnd) => {
    const [e1, e2] = nums(rnd, up, "easy"), [m1, m2] = nums(rnd, up, "medium");
    const r1 = up === 3 ? int(rnd, 1, 3) : int(rnd, 2, 4), o1 = up === 3 ? int(rnd, 1, 4 - r1) : int(rnd, 1, 5 - r1);
    const r2 = up === 3 ? int(rnd, 1, 3) : int(rnd, 2, 4), o2 = up === 3 ? int(rnd, 1, 4 - r2) : int(rnd, 1, 5 - r2);
    const top = Math.ceil(m2 / 2);
    return [
      count(rnd, "easy", "How many coins are there?", NOUN.coin, e1, row("coin", e1), lo, hi),
      count(rnd, "easy", "How many mooncakes are there?", NOUN.mooncake, e2, row("mooncake", e2), lo, hi),
      count(rnd, "medium", "How many coins are there?", NOUN.coin, m1, card([many(m1, "coin")], seedOf(rnd)), lo, hi),
      countKind(rnd, "medium", "How many mooncakes are there?", NOUN.mooncake, "mooncakes", m2, [], card([many(top, "mooncake"), many(m2 - top, "mooncake")]), lo, hi, m2 > 1 ? [top, m2 - top] : undefined),
      countKind(rnd, "hard", "How many coins are there?", NOUN.coin, "things", r1, [{ noun: NOUN.mooncake, n: o1 }], card(mixed(rnd, [...many(r1, "coin" as Thing), ...many(o1, "mooncake" as Thing)])), lo, hi),
      countKind(rnd, "hard", "How many mooncakes are there?", NOUN.mooncake, "things", r2, [{ noun: NOUN.coin, n: o2 }], card(mixed(rnd, [...many(r2, "mooncake" as Thing), ...many(o2, "coin" as Thing)]), seedOf(rnd)), lo, hi),
    ];
  };
}

function countShapes(up: Up, inRows: boolean): GkChapter["quiz"] {
  const [lo, hi] = rangeOf(up);
  return (rnd) => {
    const [e1, e2] = nums(rnd, up, "easy"), [m1, m2] = nums(rnd, up, "medium");
    const shape = (t: Thing, n: number, scatter: boolean): CountPic => (scatter && !inRows ? card([many(n, t)], seedOf(rnd)) : inRows && n > 2 ? card([many(Math.ceil(n / 2), t), many(n - Math.ceil(n / 2), t)]) : row(t, n));
    const kindQ = (level: Level, t: Thing) => {
      const r = up === 3 ? int(rnd, 1, 3) : int(rnd, 2, 4), rest = shuffled(rnd, others(t, SHAPES)).slice(0, up === 3 ? int(rnd, 1, 4 - r) : int(rnd, 1, 5 - r));
      const rows = inRows ? mixed(rnd, [...many(r, t), ...rest], 2) : mixed(rnd, [...many(r, t), ...rest]);
      const onTop = inRows ? rows[0].filter((x) => x === t).length : 0;
      return countKind(rnd, level, `How many ${NOUN[t][1]} are there?`, NOUN[t], "shapes", r, kinds(rest), card(rows, inRows ? undefined : seedOf(rnd)), lo, hi,
        inRows && onTop > 0 && onTop < r ? [onTop, r - onTop] : undefined);
    };
    const twoRows = (level: Level, t: Thing, n: number) => {
      const top = Math.ceil(n / 2);
      return countKind(rnd, level, `How many ${NOUN[t][1]} are there?`, NOUN[t], NOUN[t][1], n, [], card([many(top, t), many(n - top, t)]), lo, hi, n > 1 ? [top, n - top] : undefined);
    };
    const [a, b, c, d] = shuffled(rnd, SHAPES);
    return [
      count(rnd, "easy", `How many ${NOUN[a][1]} are there?`, NOUN[a], e1, row(a, e1), lo, hi),
      count(rnd, "easy", `How many ${NOUN[b][1]} are there?`, NOUN[b], e2, row(b, e2), lo, hi),
      inRows ? twoRows("medium", c, m1) : count(rnd, "medium", `How many ${NOUN[c][1]} are there?`, NOUN[c], m1, shape(c, m1, true), lo, hi),
      inRows ? twoRows("medium", d, m2) : count(rnd, "medium", `How many ${NOUN[d][1]} are there?`, NOUN[d], m2, shape(d, m2, true), lo, hi),
      kindQ("hard", a), kindQ("hard", c),
    ];
  };
}

function countOnFrames(up: Up): GkChapter["quiz"] {
  const [lo, hi] = rangeOf(up);
  return (rnd) => {
    const [e1, e2] = nums(rnd, up, "easy"), [m1, m2] = nums(rnd, up, "medium");
    const kindQ = (t: Thing, o: Thing) => {
      const r = up === 3 ? int(rnd, 1, 3) : int(rnd, 2, 4), n = up === 3 ? int(rnd, 1, 4 - r) : int(rnd, 1, 5 - r);
      return countKind(rnd, "hard", `How many ${NOUN[t][1]} are on the frame?`, NOUN[t], "things", r, [{ noun: NOUN[o], n }], { kind: "frame", cells: shuffled(rnd, [...many(r, t), ...many(n, o), ...many(5 - r - n, null)]) }, lo, hi);
    };
    return [
      count(rnd, "easy", "How many lanterns are on the frame?", NOUN.lantern, e1, frameOf(rnd, "lantern", e1), lo, hi),
      count(rnd, "easy", "How many coins are on the frame?", NOUN.coin, e2, frameOf(rnd, "coin", e2), lo, hi),
      count(rnd, "medium", "How many mooncakes are on the frame?", NOUN.mooncake, m1, frameOf(rnd, "mooncake", m1, true), lo, hi),
      count(rnd, "medium", "How many stars are on the frame?", NOUN.star, m2, frameOf(rnd, "star", m2, true), lo, hi),
      kindQ("coin", "mooncake"), kindQ("star", "heart"),
    ];
  };
}

/** Strings of lanterns up to 5 (1.4.1, like 1.1.1): count all, count one colour, count one colour on two strings. */
const LC: LanternColour[] = ["red", "yellow", "green"];
function lanternsTo5(rnd: Rnd): Question[] {
  const [lo, hi] = [1, 5], [e1, e2] = two(rnd, 3, 5), [c1, c2] = shuffled(rnd, LC), [t1, t2] = shuffled(rnd, LC), [t3, t4] = shuffled(rnd, LC);
  const strand = (level: Level, t: LanternColour, two: boolean): Question => {
    const r = two ? int(rnd, 2, 4) : int(rnd, 2, 4), o = int(rnd, 1, 5 - r), other = pick(rnd, LC.filter((c) => c !== t));
    const noun: Noun = [`${t} lantern`, `${t} lanterns`];
    if (!two) return countKind(rnd, level, `How many ${t} lanterns are there?`, noun, "lanterns", r, [{ noun: [`${other} lantern`, `${other} lanterns`], n: o }], { kind: "strings", rows: [shuffled(rnd, [...many(r, t), ...many(o, other)])] }, lo, hi);
    for (;;) {
      const all = shuffled(rnd, [...many(r, t), ...many(o, other)]), cut = int(rnd, 1, all.length - 1), rows = [all.slice(0, cut), all.slice(cut)];
      const top = rows[0].filter((c) => c === t).length;
      if (top < 1 || top >= r || rows.some((x) => x.length > 4)) continue;
      return countKind(rnd, level, `How many ${t} lanterns are there?`, noun, "lanterns", r, [{ noun: [`${other} lantern`, `${other} lanterns`], n: o }], { kind: "strings", rows }, lo, hi, [top, r - top], "string");
    }
  };
  return [
    count(rnd, "easy", "How many lanterns are there?", NOUN.lantern, e1, { kind: "strings", rows: [many(e1, c1)] }, lo, hi),
    count(rnd, "easy", "How many lanterns are there?", NOUN.lantern, e2, { kind: "strings", rows: [many(e2, c2)] }, lo, hi),
    strand("medium", t1, false), strand("medium", t2, false), strand("hard", t3, true), strand("hard", t4, true),
  ];
}

/** 1.7.1 Find zero: boxes and strings where the count may be 0. */
function findZero(rnd: Rnd): Question[] {
  const [lo, hi] = [0, 3], e1 = 0, e2 = int(rnd, 1, 3);
  const colourCount = (level: Level, r: number): Question => {
    const t = pick(rnd, LC), rest = LC.filter((c) => c !== t), o1 = int(rnd, 1, 2), o2 = int(rnd, 0, 3 - r - o1 < 0 ? 0 : 3 - r - o1);
    const list = shuffled(rnd, [...many(r, t), ...many(o1, rest[0]), ...many(o2, rest[1])]);
    const kindsOf = [{ noun: [`${rest[0]} lantern`, `${rest[0]} lanterns`] as Noun, n: o1 }, ...(o2 ? [{ noun: [`${rest[1]} lantern`, `${rest[1]} lanterns`] as Noun, n: o2 }] : [])];
    return countKind(rnd, level, `How many ${t} lanterns are there?`, [`${t} lantern`, `${t} lanterns`], "lanterns", r, kindsOf, { kind: "strings", rows: [list] }, lo, hi);
  };
  return shuffledEasy(rnd, [
    count(rnd, "easy", "How many lanterns are in the box?", NOUN.lantern, e1, { kind: "box", n: e1 }, lo, hi),
    count(rnd, "easy", "How many lanterns are in the box?", NOUN.lantern, e2, { kind: "box", n: e2 }, lo, hi),
  ]).concat([
    whichPic(rnd, "medium", "Which box has 0 lanterns?", NOUN.lantern, 0, (k) => ({ kind: "box", n: k }), lo, hi, "box"),
    whichPic(rnd, "medium", "Which frame has 0 lanterns?", NOUN.lantern, 0, (k) => frameOf(rnd, "lantern", k), lo, hi, "frame"),
    colourCount("hard", 0), colourCount("hard", int(rnd, 0, 1)),
  ]);
}
/** The two easy questions in either order (so the empty box is not always first). */
const shuffledEasy = (rnd: Rnd, qs: Question[]) => (rnd() < 0.5 ? qs : [qs[1], qs[0]]);

/** 1.8.3 Count dots, 0 to 5: dot cards (as on a die) and scattered dots. */
function countDots(rnd: Rnd): Question[] {
  const [lo, hi] = [0, 5], [e1, e2] = two(rnd, 1, 3), [m1, m2] = [0, int(rnd, 4, 5)], [h1, h2] = two(rnd, 3, 5);
  const dots = (n: number, scatter?: number): CountPic => (scatter === undefined ? { kind: "group", rows: [many(n, "dot")], bg: "dots" } : { kind: "group", rows: [many(n, "dot")], bg: "dots", scatter });
  const q = "How many dots are on the card?";
  return [
    count(rnd, "easy", q, NOUN.dot, e1, dots(e1), lo, hi), count(rnd, "easy", q, NOUN.dot, e2, dots(e2), lo, hi),
    ...shuffledEasy(rnd, [count(rnd, "medium", q, NOUN.dot, m1, dots(m1), lo, hi), count(rnd, "medium", q, NOUN.dot, m2, dots(m2), lo, hi)]),
    count(rnd, "hard", q, NOUN.dot, h1, dots(h1, seedOf(rnd)), lo, hi), count(rnd, "hard", q, NOUN.dot, h2, dots(h2, seedOf(rnd)), lo, hi),
  ];
}

/** 1.8.4 Represent numbers with pictures, 0 to 5. */
function picturesTo5(rnd: Rnd): Question[] {
  const [lo, hi] = [0, 5], [e1, e2] = two(rnd, 1, 3), [m1, m2] = two(rnd, 3, 5), h1 = 0, h2 = int(rnd, 4, 5);
  return [
    whichPic(rnd, "easy", `Which picture shows ${e1} coins?`, NOUN.coin, e1, (k) => row("coin", k), lo, hi),
    whichPic(rnd, "easy", `Which picture shows ${e2} mooncakes?`, NOUN.mooncake, e2, (k) => row("mooncake", k), lo, hi),
    whichPic(rnd, "medium", `Which picture shows ${m1} stars?`, NOUN.star, m1, (k) => card([many(k, "star")], seedOf(rnd)), lo, hi),
    whichPic(rnd, "medium", `Which picture shows ${m2} coins?`, NOUN.coin, m2, (k) => card([many(k, "coin")], seedOf(rnd)), lo, hi),
    whichPic(rnd, "hard", `Which picture shows ${h1} mooncakes?`, NOUN.mooncake, h1, (k) => card(mixed(rnd, [...many(k, "mooncake" as Thing), "coin"])), lo, hi),
    whichPic(rnd, "hard", `Which picture shows ${h2} hearts?`, NOUN.heart, h2, (k) => card(mixed(rnd, [...many(k, "heart" as Thing), "circle"]), seedOf(rnd)), lo, hi),
  ];
}

function nextNumber(rnd: Rnd): Question[] {
  const [lo, hi] = [1, 5];
  return [
    next(rnd, "easy", 1, 2, lo, hi), next(rnd, "easy", 2, 2, lo, hi),
    next(rnd, "medium", 1, 3, lo, hi), next(rnd, "medium", 3, 1, lo, hi),
    before(rnd, "hard", int(rnd, 3, 5), lo, hi), missing(rnd, "hard", 1, 5, int(rnd, 1, 3), lo, hi),
  ];
}

function inOrder(rnd: Rnd): Question[] {
  const [lo, hi] = [1, 5], [s1, s2] = two(rnd, 1, 3);
  return [
    order(rnd, "easy", s1, 3), order(rnd, "easy", s2, 3), order(rnd, "medium", int(rnd, 1, 2), 4), missing(rnd, "medium", int(rnd, 1, 2), 4, int(rnd, 1, 2), lo, hi),
    order(rnd, "hard", 1, 5), missing(rnd, "hard", 1, 5, int(rnd, 1, 3), lo, hi),
  ];
}

/** 1.10: check a count. Mei or Tao says a number; the child counts and says how many there really are. */
function claim(q: Question, who: string, said: number, noun: Noun): Question {
  const n = Number(q.answer), tooMany = said > n;
  return { ...q, question: `${who} says there ${said === 1 ? "is" : "are"} ${of(said, noun)}. Count them yourself: how many ${noun[1]} are there?`,
    say: slug(`${who} says there ${said === 1 ? "is" : "are"} ${of(said, noun)}. Count them yourself: how many ${noun[1]} are there?`),
    wrong: q.wrong.map((w) => Number(w.option) === said ? { ...w, text: `That is what ${who} says, but ${who} ${tooMany ? `counted a ${noun[0]} twice` : `missed a ${noun[0]}`}. Count them yourself.` } : w),
    right: `${q.right} ${who} was wrong: ${tooMany ? `${who} counted too many` : `${who} counted too few`}.` };
}

function checkCubes(rnd: Rnd): Question[] {
  const [lo, hi] = [1, 5], [e1, e2] = two(rnd, 3, 5), m = int(rnd, 3, 5), a = int(rnd, 1, m - 1), [h1, h2] = [int(rnd, 4, 5), int(rnd, 4, 5)];
  const b = int(rnd, 1, h2 - 1);
  const said = (n: number) => (rnd() < 0.5 && n > 1 ? n - 1 : n + 1 <= hi ? n + 1 : n - 1);
  return [
    count(rnd, "easy", "How many cubes are in the tower?", NOUN.cube, e1, { kind: "cubes", towers: [tower(rnd, e1)] }, lo, hi),
    count(rnd, "easy", "How many cubes are there?", NOUN.cube, e2, { kind: "cubes", towers: [tower(rnd, e2, true)], across: true }, lo, hi),
    towersInAll(countKind(rnd, "medium", "How many cubes are there in all?", NOUN.cube, "cubes", m, [], { kind: "cubes", towers: [tower(rnd, a), tower(rnd, m - a)] }, lo, hi), a, m - a),
    count(rnd, "medium", "How many cubes are in the tower?", NOUN.cube, int(rnd, 4, 5), { kind: "cubes", towers: [] }, lo, hi),
    claim(count(rnd, "hard", "", NOUN.cube, h1, { kind: "cubes", towers: [tower(rnd, h1, true)] }, lo, hi), "Mei", said(h1), NOUN.cube),
    claim(towersInAll(countKind(rnd, "hard", "", NOUN.cube, "cubes", h2, [], { kind: "cubes", towers: [tower(rnd, b), tower(rnd, h2 - b)] }, lo, hi), b, h2 - b), "Tao", said(h2), NOUN.cube),
  ].map((q) => (q.pic?.kind === "cubes" && !q.pic.towers.length ? { ...q, pic: { kind: "cubes" as const, towers: [tower(rnd, Number(q.answer), true)] } } : q));
}

function checkShapes(rnd: Rnd): Question[] {
  const [lo, hi] = [1, 5], [a, b, c, d] = shuffled(rnd, SHAPES);
  const [e1, e2] = two(rnd, 3, 5), r1 = int(rnd, 2, 4), r2 = int(rnd, 2, 4), h1 = int(rnd, 3, 5), h2 = int(rnd, 2, 4);
  const said = (n: number) => (rnd() < 0.5 && n > 1 ? n - 1 : n + 1 <= hi ? n + 1 : n - 1);
  const kindQ = (level: Level, t: Thing, r: number) => {
    const rest = shuffled(rnd, others(t, SHAPES)).slice(0, int(rnd, 1, 5 - r));
    return countKind(rnd, level, `How many ${NOUN[t][1]} are there?`, NOUN[t], "shapes", r, kinds(rest), card([shuffled(rnd, [...many(r, t), ...rest])], seedOf(rnd)), lo, hi);
  };
  return [
    count(rnd, "easy", `How many ${NOUN[a][1]} are there?`, NOUN[a], e1, card([many(e1, a)], seedOf(rnd)), lo, hi),
    count(rnd, "easy", `How many ${NOUN[b][1]} are there?`, NOUN[b], e2, card([many(e2, b)], seedOf(rnd)), lo, hi),
    kindQ("medium", c, r1), kindQ("medium", d, r2),
    claim(count(rnd, "hard", "", NOUN[a], h1, card([many(h1, a)], seedOf(rnd)), lo, hi), "Mei", said(h1), NOUN[a]),
    claim(kindQ("hard", b, h2), "Tao", said(h2), NOUN[b]),
  ];
}

// ---- introductions (examples count things the questions never use: apples, shells, birds, buttons) ----
const ex = (text: string): IntroPart => ({ heading: "Example", text });
const I = {
  learn: (n: Up): IntroPart[] => [COUNTING(n), { heading: "The counting numbers", text: `We always count in the same order: ${counting(n)}. Each number is one more than the number before it: after one comes two. To find the next number, go on counting one more. Things can be in a row or spread out: count each one once.` }, PICK,
    ex(n === 3 ? "Two apples sit on a plate. Point and count: one, two. There are **2** apples." : "Four shells lie on the sand. Point and count: one, two, three, four. There are **4** shells.")],
  cubes: (n: Up): IntroPart[] => [COUNTING(n), { heading: "Counting cubes", text: "Cubes can stand in a tower, one on top of the other: count them from the bottom to the top. Cubes can also lie in a row: count them from left to right. When there are two towers, count the cubes of both towers together to know how many there are in all." }, ex(n === 3 ? "A tower of buttons: one at the bottom, one on top. Count from the bottom: one, two. There are **2** buttons." : "Two piles of buttons: 2 and 2. Count them all together: one, two, three, four. There are **4** buttons in all.")],
  frames: (n: Up): IntroPart[] => [COUNTING(n), { heading: "Frames", text: "A frame has 5 boxes. Some boxes hold a thing and some are empty. Count only the boxes that hold the thing the question asks for, and skip the empty boxes." }, ONLY, PICK, ex("Five boxes: an apple, an empty box, an apple, an empty box, an empty box. Count the apples: one, two. There are **2** apples.")],
  stickers: (n: Up): IntroPart[] => [COUNTING(n), { heading: "Stickers", text: "Count each sticker on the sheet once, even when the stickers are spread out. There are star stickers and heart stickers: when the question asks for one kind, count only that kind." }, PICK, ex(n === 3 ? "A sheet with two bird stickers. Point and count: one, two. There are **2** bird stickers." : "A sheet with four bird stickers and one apple sticker. Count only the birds: one, two, three, four. There are **4** bird stickers.")],
  pictures: (n: Up): IntroPart[] => [COUNTING(n), PICK, ONLY, ex(n === 3 ? "One picture shows two birds, another shows three birds. Which shows 2 birds? Count each: the first ends on two. That is the picture with **2** birds." : "One picture shows four birds, another five. Which shows 4 birds? Count each: the first ends on four. That is the picture with **4** birds.")],
  shapes: (n: Up): IntroPart[] => [COUNTING(n), { heading: "Shapes", text: "Shapes have names: a circle is round, a square has 4 equal sides, a triangle has 3 sides, and there are stars and hearts too. When the question names a shape, count only that shape." }, PICK, ex("A row of shapes made of buttons: a round button, a square button, a round button. Count the round ones: one, two. There are **2** round buttons.")],
  identify: (n: Up | 0): IntroPart[] => [{ heading: "Numbers have names", text: n === 0 ? "Each number has a name and a way to write it: 0 is zero, 1 is one, 2 is two, 3 is three, 4 is four, 5 is five. Zero means none at all." : n === 3 ? "Each number has a name and a way to write it: 1 is one, 2 is two, 3 is three, 4 is four." : "Each number has a name and a way to write it: 1 is one, 2 is two, 3 is three, 4 is four, 5 is five." },
    { heading: "Which number tells how many", text: "Count the things in the picture. The last number you say tells how many: choose the written number with that name." }, ex("Six shells: one, two, three, four, five, six. Six is written **6**.")],
  hear: (n: Up | 0): IntroPart[] => [{ heading: "Listen", text: "Tap the speaker to hear the number, as many times as you like. Then find how that number is written." },
    { heading: "Numbers have names", text: n === 0 ? "0 is zero, 1 is one, 2 is two, 3 is three, 4 is four, 5 is five." : n === 3 ? "1 is one, 2 is two, 3 is three, 4 is four." : "1 is one, 2 is two, 3 is three, 4 is four, 5 is five." },
    { heading: "Pictures", text: "When you choose a picture, count the things in each picture: choose the one whose count ends on the number you heard." }, ex("The voice says “six”. Six is written **6**. A picture with six birds shows that many.")],
  countPictures: (n: Up): IntroPart[] => [COUNTING(n), ONLY, ex(n === 3 ? "Two apples and a bird on a table. Count the apples only: one, two. There are **2** apples." : "Four apples and a bird. Count the apples only: one, two, three, four. There are **4** apples.")],
  countShapes: (n: Up): IntroPart[] => [COUNTING(n), { heading: "Shapes", text: "A circle is round, a square has 4 equal sides, a triangle has 3 sides; there are stars and hearts too. Count only the shape the question names." }, ONLY, ex("A round button, a square button, a round button. Count the round ones: one, two. There are **2** round buttons.")],
  countRows: (): IntroPart[] => [COUNTING(5), { heading: "Rows", text: "Shapes can be in rows, one row above another. Count the first row from left to right, then go on counting the next row: do not start again at one." }, ONLY, ex("Apples in two rows: 2 on top, 2 below. Count on: one, two, three, four. There are **4** apples.")],
  countFrames: (n: Up): IntroPart[] => [COUNTING(n), { heading: "Frames", text: "A frame has 5 boxes. Count only the boxes that hold the thing the question asks for; skip the empty boxes and the boxes with other things." }, ex("Boxes with an apple, a bird, an apple. Count the apples: one, two. There are **2** apples.")],
  lanterns5: (): IntroPart[] => [COUNTING(5), { heading: "Count only what is asked", text: "If the question asks for one colour, count only the lanterns of that colour and skip the others. Each colour has its own shape. Lanterns may hang on two strings: look at both strings." },
    ex("Five shells on the sand: three white and two pink. How many white shells? Point to the white ones only: one, two, three. There are **3** white shells. All the shells together are 5.")],
  zero: (): IntroPart[] => [{ heading: "Zero", text: "When there is nothing to count, the number is zero. Zero is written 0. An empty box has 0 things in it." },
    { heading: "Finding zero", text: "Look at each box or frame: the one with nothing in it shows 0. When the question asks for one colour and there is no lantern of that colour, the answer is 0." }, ex("A basket with no apples in it: how many apples? None. There are **0** apples.")],
  dots: (): IntroPart[] => [COUNTING(5), { heading: "Dot cards", text: "Dots can be in a pattern, like on a die, or spread out. Point to each dot once. A card with no dots shows 0." }, ex("A card with buttons in a long line: one, two, three. There are **3** buttons.")],
  pictures0: (): IntroPart[] => [COUNTING(5), PICK, { heading: "Zero", text: "A picture with none of the things asked for shows 0, even when other things are in it." }, ex("Which picture shows 0 birds? The one with no birds at all, even if it has an apple.")],
  next: (): IntroPart[] => [{ heading: "Counting on", text: "When we count, each number comes right after the one before it, one more each time. To find the next number, say the line of numbers and go on one more." },
    { heading: "Before and between", text: "The number right before another is the one we say just before it. A missing number in a line is the one that fits between its neighbours." }, ex("Four, ___: count on one more, and the next number is five. Written: **5**.")],
  order: (): IntroPart[] => [{ heading: "Counting order", text: "Counting order goes up, one more each time. Check each number in a line: is it one more than the number before it? If two numbers are swapped, or the line counts down, it is not in counting order." },
    { heading: "Missing numbers", text: "When a number is missing, count along the line and find the one that fits between its neighbours." }, ex("Is 5, 4 in counting order? No: counting goes up, so 4 comes first. In order it is **4, 5**.")],
  checkCubes: (): IntroPart[] => [COUNTING(5), { heading: "Counting cubes", text: "Count a tower from the bottom to the top, and a row from left to right. Two towers together: count the cubes of both towers." },
    { heading: "Check a count", text: "When someone says how many there are, count for yourself. If your number is different, they counted a thing twice or missed one." }, ex("Ana says a pile has 3 buttons. Count yourself: one, two, three, four. There are **4** buttons: Ana missed one.")],
  checkShapes: (): IntroPart[] => [COUNTING(5), { heading: "Scattered shapes", text: "When shapes are spread out, count them in a path: go from left to right, top to bottom, so you never miss one and never count one twice. Count only the shape the question names." },
    { heading: "Check a count", text: "When someone says how many there are, count for yourself. If your number is different, they counted a shape twice or missed one." }, ex("Ana says there are 3 apples on the table. Count yourself: one, two. There are **2** apples: Ana counted one twice.")],
};

/** Every Kindergarten chapter with a generator here (1.1.1 has its own). */
export const GK: GkChapter[] = [
  { id: "gk-1.2.1", intro: I.learn(3), quiz: learn(3) },
  { id: "gk-1.2.2", intro: I.cubes(3), quiz: withCubes(3) },
  { id: "gk-1.2.3", intro: I.frames(3), quiz: onFrames(3) },
  { id: "gk-1.2.4", intro: I.stickers(3), quiz: stickers(3) },
  { id: "gk-1.2.5", intro: I.pictures(3), quiz: withPictures(3) },
  { id: "gk-1.2.6", intro: I.shapes(3), quiz: withShapes(3) },
  { id: "gk-1.3.1", intro: I.identify(3), quiz: identify(3) },
  { id: "gk-1.3.2", intro: I.hear(3), quiz: hearing(3) },
  { id: "gk-1.3.3", intro: I.countPictures(3), quiz: countPictures(3) },
  { id: "gk-1.3.4", intro: I.countShapes(3), quiz: countShapes(3, false) },
  { id: "gk-1.3.5", intro: I.countFrames(3), quiz: countOnFrames(3) },
  { id: "gk-1.4.1", intro: I.lanterns5(), quiz: lanternsTo5 },
  { id: "gk-1.5.1", intro: I.learn(5), quiz: learn(5) },
  { id: "gk-1.5.2", intro: I.cubes(5), quiz: withCubes(5) },
  { id: "gk-1.5.3", intro: I.frames(5), quiz: onFrames(5) },
  { id: "gk-1.5.4", intro: I.stickers(5), quiz: stickers(5) },
  { id: "gk-1.5.5", intro: I.pictures(5), quiz: withPictures(5) },
  { id: "gk-1.5.6", intro: I.shapes(5), quiz: withShapes(5) },
  { id: "gk-1.6.1", intro: I.identify(5), quiz: identify(5) },
  { id: "gk-1.6.2", intro: I.hear(5), quiz: hearing(5) },
  { id: "gk-1.6.3", intro: I.countPictures(5), quiz: countPictures(5) },
  { id: "gk-1.6.4", intro: I.countRows(), quiz: countShapes(5, true) },
  { id: "gk-1.6.5", intro: I.countFrames(5), quiz: countOnFrames(5) },
  { id: "gk-1.7.1", intro: I.zero(), quiz: findZero },
  { id: "gk-1.8.1", intro: I.identify(0), quiz: identify(0) },
  { id: "gk-1.8.2", intro: I.hear(0), quiz: hearing(0) },
  { id: "gk-1.8.3", intro: I.dots(), quiz: countDots },
  { id: "gk-1.8.4", intro: I.pictures0(), quiz: picturesTo5 },
  { id: "gk-1.9.1", intro: I.next(), quiz: nextNumber },
  { id: "gk-1.9.2", intro: I.order(), quiz: inOrder },
  { id: "gk-1.10.1", intro: I.checkCubes(), quiz: checkCubes },
  { id: "gk-1.10.2", intro: I.checkShapes(), quiz: checkShapes },
];
