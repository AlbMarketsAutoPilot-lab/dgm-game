// Math mode M9: Kindergarten, Topic 1 "Numbers 0 to 5" (owner's list approved 30 Nov 2026; the owner asked for the whole
// Topic to be written and built without a round of approval per chapter: docs/prompts/MathMode.md, Step M9). Every
// chapter is a number chapter: its pictures are drawn from its numbers, so the tests can count every picture again and
// check every question the generators make. Chapter 1.1.1 has its own generator (gen-count-lanterns.ts).
// Set 1 of each chapter (data/math/gk/<number>.json, written by tools/math/make-gk.mjs) is its generator with seed 1.
import type { IntroPart, Level, Question } from "./course";
import type { CompId, Container, CountPic, CubeColour, FlatKind, HThing, Layout, LenThing, WeighThing, LanternColour, ObjectKind as AnyObject, SceneItem, SolidKind, Thing } from "../render/art-count";
/** Kindergarten's things (the Grade 1 things of Topic 14, a book, a cereal box, a drum and a traffic cone, are not used here). */
type ObjectKind = Exclude<AnyObject, "book" | "cereal" | "drum" | "trafficcone">;

type Rnd = () => number;

/** A seeded random (mulberry32): set 1 of every chapter is its generator with seed 1. */
export const seeded = (seed: number): Rnd => () => {
  seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

export const WORD = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve", "thirteen", "fourteen",
  "fifteen", "sixteen", "seventeen", "eighteen", "nineteen", "twenty"];
const TENS_W = ["", "ten", "twenty", "thirty", "forty", "fifty", "sixty", "seventy", "eighty", "ninety", "one hundred"];
/** A number's name up to 120: "seven", "fourteen", "thirty", "forty-two", "one hundred", "one hundred twelve". */
export const W = (n: number): string => (n > 100 ? `one hundred ${W(n - 100)}` : n <= 20 ? WORD[n] : n % 10 === 0 ? TENS_W[n / 10] : `${TENS_W[Math.floor(n / 10)]}-${WORD[n % 10]}`);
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
  "star-sticker": ["star sticker", "star stickers"], "heart-sticker": ["heart sticker", "heart stickers"], dot: ["dot", "dots"], cube: ["cube", "cubes"], plate: ["plate", "plates"],
  button2: ["button with 2 holes", "buttons with 2 holes"], button4: ["button with 4 holes", "buttons with 4 holes"],
};
const of = (n: number, [s, p]: Noun) => `${n} ${n === 1 ? s : p}`;
const there = (n: number, noun: Noun) => `There ${n === 1 ? "is" : "are"} ${of(n, noun)}.`;
/** The voice clip of a sentence: "How many coins are there?" → "q-how-many-coins-are-there". */
export const slug = (text: string) => "q-" + text.toLowerCase().replace(/\+/g, " plus ").replace(/−/g, " minus ").replace(/=/g, " equals ").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

const POINTS: Record<Level, number> = { easy: 1, medium: 3, hard: 6 };
function make(level: Level, question: string, answer: string, wrong: [string, string][], right: string, extra: Partial<Question> = {}): Question {
  const q: Question = { level, points: POINTS[level], question, answer, wrong: wrong.map(([option, text]) => ({ option, text })), right, say: slug(question), ...extra };
  if (q.say === undefined || !voiced(q)) delete q.say;
  return q;
}
/** Which questions have voice (owner, 1 Dec 2026): picture questions and the numbers to hear keep it; questions written
 * as number sentences (with +, −, =, a blank, or numbers and no picture) do not. */
export const voiced = (q: Question) => !!q.speak || (!/[+−=]|___/.test(q.question) && (!/\d/.test(q.question) || !!q.pic || !!q.optionPics));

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
    k === 0 ? `This ${word} has no ${p}. You need ${n}.` : n === 0 ? `This ${word} has ${of(k, noun)}. You need no ${p} at all: 0.`
      : k < n ? `This ${word} has only ${of(k, noun)}. ${k === n - 1 ? `Maybe one ${noun[0]} was counted twice: touch each ${noun[0]} once.` : `Maybe a number was skipped: say the numbers in order, one for each ${noun[0]}.`} You need ${n}.`
      : `This ${word} has ${of(k, noun)}. ${k === n + 1 ? `Maybe one ${noun[0]} was skipped: touch each ${noun[0]} as you count.` : `Maybe some ${p} were skipped: touch each ${noun[0]} as you count.`} You need ${n}.`]),
  n === 0 ? `${label(0)}. This ${word} has no ${p}, and no ${p} means 0.` : `${label(n)}. Point to each ${noun[0]} and count: ${counting(n)}.`, { optionPics, ...extra });
}

/** "Choose the number three." */
function ident(rnd: Rnd, level: Level, n: number, lo: number, hi: number): Question {
  const opts = four(rnd, n, lo, hi);
  return make(level, `Choose the number ${W(n)}.`, String(n), opts.filter((o) => o !== n).map((o) => [String(o), `This is ${o}, ${W(o)}. Look for ${W(n)}: ${n}.`]),
    `${n}. This is how we write ${W(n)}.`);
}

/** "Listen, then choose the number that you hear." (the voice says the number) */
function hear(rnd: Rnd, level: Level, n: number, lo: number, hi: number): Question {
  const opts = four(rnd, n, lo, hi);
  return make(level, "Listen, then choose the number that you hear.", String(n), opts.filter((o) => o !== n).map((o) => [String(o), `This is ${o}, ${W(o)}. The voice said ${W(n)}.`]),
    `${n}. The voice said ${W(n)}, and ${W(n)} is written ${n}.`, { say: `n-${n}`, speak: `${cap(W(n))}.` });
}

/** "What number comes next? 1, 2, ___" */
function next(rnd: Rnd, level: Level, start: number, len: number, lo: number, hi: number): Question {
  const seq = Array.from({ length: len }, (_, i) => start + i), last = seq[len - 1], n = last + 1;
  const opts = four(rnd, n, lo, hi);
  return make(level, `What number comes next? ${seq.join(", ")}, ___`, String(n), opts.filter((o) => o !== n).map((o) => [String(o),
    o >= start && o <= last ? `${o} is already in the line. The next number comes after ${last}.` : o < start ? `${o} comes before the line starts. The next number comes after ${last}.` : `You skipped ${o - last === 2 ? "a number" : `${W(o - last - 1)} numbers`}. Count on by one: the next number comes right after ${last}.`]),
  `${n}. When we count, ${W(n)} comes right after ${W(last)}.`);
}

/** "What number comes right before 4? ___, 4" */
function before(rnd: Rnd, level: Level, k: number, lo: number, hi: number): Question {
  const n = k - 1, opts = four(rnd, n, lo, hi);
  return make(level, `What number comes right before ${k}? ___, ${k}`, String(n), opts.filter((o) => o !== n).map((o) => [String(o),
    o === k ? `${k} is the number in the line. Look for the number just before it.` : o > k ? `${o} comes after ${k}, not before it.` : `${o} comes ${W(k - o)} numbers before ${k}, not right before it. Count up to ${k}: which number do you say just before ${W(k)}?`]),
  `${n}. When we count, ${W(n)} comes right before ${W(k)}.`);
}

/** "Which number is missing? 1, 2, ___, 4, 5" */
function missing(rnd: Rnd, level: Level, start: number, len: number, gap: number, lo: number, hi: number): Question {
  const seq = Array.from({ length: len }, (_, i) => start + i), n = seq[gap], a = n - 1, b = n + 1;
  const shown = seq.map((x, i) => (i === gap ? "___" : String(x))).join(", ");
  const opts = four(rnd, n, lo, hi);
  return make(level, `Which number is missing? ${shown}`, String(n), opts.filter((o) => o !== n).map((o) => [String(o),
    seq.includes(o) ? `${o} is already in the line. Look for the number between ${a} and ${b}.` : `${o} does not come between ${a} and ${b}. Count: ${W(a)}, …, ${W(b)}.`]),
  `${n}. When we count, ${W(n)} comes between ${W(a)} and ${W(b)}.`);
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
    const hearPic = (level: Level, n: number, t: Thing) => whichPic(rnd, level, `Listen, then choose the picture with that many ${NOUN[t][1]}.`, NOUN[t], n, (k) => row(t, k), lo, hi, "picture", { say: `n-${n}`, speak: `${cap(W(n))}.` });
    return [hear(rnd, "easy", e1, lo, hi), hear(rnd, "easy", e2, lo, hi), hear(rnd, "medium", m1, lo, hi), hear(rnd, "medium", m2, lo, hi), hearPic("hard", h1, "coin"), hearPic("hard", h2, "star")]
      .map((q, i) => (i >= 4 ? { ...q, wrong: q.wrong.map((w) => ({ ...w, text: w.text.replace(/ You need (no \w+ at all: 0|\d+)\./, ` The voice said ${W(i === 4 ? h1 : h2)}.`) })) } : q));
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

// ==== Topic 2: Compare Numbers 0 to 5 ====
const has = (n: number) => (n === 1 ? "has" : "have");
const isAre = (n: number) => (n === 1 ? "is" : "are");
/** Two kinds to compare, as they appear in the questions. */
const PAIRS: [Thing, Thing][] = [["coin", "mooncake"], ["star", "heart"], ["circle", "triangle"], ["square", "circle"], ["mooncake", "coin"], ["heart", "star"]];
type Words = "more" | "greater";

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
function oneTrue<T extends { ok: boolean }>(rnd: Rnd, list: T[]): [T, T[]] {
  const right = pick(rnd, list.filter((x) => x.ok)), wrong = shuffled(rnd, list.filter((x) => !x.ok)).slice(0, 3);
  return [right, wrong];
}

/** "Which sentence is true?" about two groups: lined up and matched ("match"), in two rows to count ("count"), or mixed
 * together on a card ("mixed"). */
function sentences(rnd: Rnd, level: Level, tA: Thing, tB: Thing, a: number, b: number, how: "match" | "count" | "mixed", words: Words): Question {
  const A = NOUN[tA], B = NOUN[tB];
  const list = groupSentences(A, B, words).map((x) => ({ ...x, ok: x.ok(a, b) }));
  const [right, wrong] = oneTrue(rnd, list), why = whyGroups(A, B, a, b, how === "match" ? "match" : "count", right.text);
  const question = how === "match" ? `Match the ${A[1]} and the ${B[1]}. Which sentence is true?` : how === "count" ? `Count the ${A[1]} and the ${B[1]}. Which sentence is true?` : `Which sentence is true about the ${A[1]} and the ${B[1]}?`;
  const pic: CountPic = how === "mixed" ? card([shuffled(rnd, [...many(a, tA), ...many(b, tB)])], seedOf(rnd)) : { kind: "pair", top: many(a, tA), bottom: many(b, tB), match: how === "match" };
  return make(level, question, right.text, wrong.map((w) => [w.text, `${w.not}. ${why}`]), `${right.text} ${why}`, { pic });
}

/** "Which picture has as many / more / fewer mooncakes than there are coins?": the coins in the question's picture, 4 groups of mooncakes as the answers. */
function comparePick(rnd: Rnd, level: Level, kind: "same" | "more" | "fewer", tA: Thing, n: number, tB: Thing, spread: boolean, hi = 5): Question {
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
function numPick(_rnd: Rnd, level: Level, kind: "greater" | "less", n: number): Question {
  const opts = kind === "greater" ? [n - 2, n - 1, n, n + 1] : [n - 1, n, n + 1, n + 2], m = kind === "greater" ? n + 1 : n - 1;
  return make(level, `Which number is ${kind} than ${n}?`, String(m), opts.filter((o) => o !== m).map((o) => [String(o),
    o === n ? `${o} is equal to ${n}, not ${kind}.` : o < n ? `${o} is less than ${n}: when we count, ${W(o)} comes before ${W(n)}.` : `${o} is greater than ${n}: when we count, ${W(o)} comes after ${W(n)}.`]),
  `${m}. When we count, ${W(m)} comes ${kind === "greater" ? "after" : "before"} ${W(n)}, so ${m} is ${kind} than ${n}.`, { shuffle: true });
}

/** "Which sentence about 2 and 4 is true?" */
function numSentences(rnd: Rnd, level: Level, a: number, b: number): Question {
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
function howManyMore(rnd: Rnd, level: Level, tA: Thing, tB: Thing, a: number, b: number, kind: "more" | "fewer", how: "match" | "count" | "mixed", hi = 4): Question {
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
const twoNums = (rnd: Rnd, lo: number, hi: number, same = false): [number, number] => (same && rnd() < 0.35 ? ((n) => [n, n] as [number, number])(int(rnd, lo, hi)) : two(rnd, lo, hi));

const T2 = {
  same: (rnd: Rnd): Question[] => {
    const [p1, p2, p3] = shuffled(rnd, PAIRS), [a, b] = twoNums(rnd, 1, 3, true), [c, d] = twoNums(rnd, 3, 5, true), [e, f] = twoNums(rnd, 2, 5, true);
    return [comparePick(rnd, "easy", "same", p1[0], int(rnd, 1, 3), p1[1], false), sentences(rnd, "easy", ...p2, a, b, "match", "more"),
      comparePick(rnd, "medium", "same", p3[0], int(rnd, 3, 5), p3[1], false), sentences(rnd, "medium", ...p1, c, d, "match", "more"),
      comparePick(rnd, "hard", "same", p2[0], int(rnd, 2, 5), p2[1], true), sentences(rnd, "hard", ...p3, e, f, "count", "more")];
  },
  more: (rnd: Rnd): Question[] => {
    const [p1, p2, p3] = shuffled(rnd, PAIRS), [a, b] = two(rnd, 1, 4), [c, d] = two(rnd, 2, 5), [e, f] = two(rnd, 1, 5), m = int(rnd, 2, 5), k = int(rnd, Math.max(1, m - 3), m - 1);
    return [comparePick(rnd, "easy", "more", p1[0], int(rnd, 2, 3), p1[1], false), sentences(rnd, "easy", ...p2, a, b, "match", "more"),
      comparePick(rnd, "medium", "more", p3[0], int(rnd, 3, 4), p3[1], true), sentences(rnd, "medium", ...p1, c, d, "match", "more"),
      howManyMore(rnd, "hard", ...p2, m, k, "more", "match"), sentences(rnd, "hard", ...p3, e, f, "count", "more")];
  },
  greater: (kind: "greater" | "less") => (rnd: Rnd): Question[] => {
    const [p1, p2, p3] = shuffled(rnd, PAIRS), [a, b] = twoNums(rnd, 1, 3, true), [c, d] = two(rnd, 2, 4), [e, f] = twoNums(rnd, 3, 5, true), [g, h] = twoNums(rnd, 1, 5, true);
    return [sentences(rnd, "easy", ...p1, a, b, "match", "greater"), sentences(rnd, "easy", ...p2, c, d, "match", "greater"),
      numPick(rnd, "medium", kind, kind === "greater" ? int(rnd, 2, 3) : int(rnd, 1, 2)), sentences(rnd, "medium", ...p3, e, f, "match", "greater"),
      numSentences(rnd, "hard", g, h), numPick(rnd, "hard", kind, kind === "greater" ? int(rnd, 3, 4) : int(rnd, 2, 3))];
  },
  fewer: (rnd: Rnd): Question[] => {
    const [p1, p2, p3] = shuffled(rnd, PAIRS), [a, b] = two(rnd, 1, 4), [c, d] = two(rnd, 2, 5), [e, f] = two(rnd, 1, 5), m = int(rnd, 2, 5), k = int(rnd, Math.max(1, m - 3), m - 1);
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
  numbersGLE: (rnd: Rnd): Question[] => [numSentences(rnd, "easy", ...two(rnd, 1, 3)), numPick(rnd, "easy", "greater", int(rnd, 2, 3)), numPick(rnd, "medium", "less", int(rnd, 1, 3)),
    numSentences(rnd, "medium", ...twoNums(rnd, 1, 5, true)), numSentences(rnd, "hard", ...two(rnd, 3, 5)), numSentences(rnd, "hard", ...twoNums(rnd, 0, 5, true))],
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
  twoNumbers: (rnd: Rnd): Question[] => [numSentences(rnd, "easy", ...two(rnd, 1, 3)), numSentences(rnd, "easy", ...two(rnd, 1, 4)), numSentences(rnd, "medium", ...two(rnd, 2, 5)),
    numSentences(rnd, "medium", ...twoNums(rnd, 1, 5, true)), numSentences(rnd, "hard", ...two(rnd, 3, 5)), numPick(rnd, "hard", pick(rnd, ["greater", "less"] as ("greater" | "less")[]), int(rnd, 2, 3))],
  greaterLess: (rnd: Rnd): Question[] => [numPick(rnd, "easy", "greater", int(rnd, 2, 3)), numPick(rnd, "easy", "less", int(rnd, 1, 2)), numSentences(rnd, "medium", ...two(rnd, 1, 5)),
    numPick(rnd, "medium", "greater", int(rnd, 3, 4)), numPick(rnd, "hard", "less", int(rnd, 2, 3)), numSentences(rnd, "hard", ...twoNums(rnd, 0, 5, true))],
};

const MATCH: IntroPart = { heading: "Matching", text: "To compare two groups, match them in pairs, one with one. Things left over show which group has more; the other group has fewer. If nothing is left over, there are as many of one as of the other." };
const COUNT2: IntroPart = { heading: "Counting to compare", text: "You can also count each group: the group with the greater number has more. The same count means the same number." };
const GLE: IntroPart = { heading: "Greater, less, equal", text: "When we count, a number that comes later is greater, and a number that comes earlier is less. Two numbers that are the same are equal." };
const TRUE1: IntroPart = { heading: "Which sentence is true?", text: "Check each sentence with the picture or the numbers: only one is true." };
const HOWMANY: IntroPart = { heading: "How many more?", text: "After matching, count the things that are left over: that is how many more there are in one group, and how many fewer in the other." };
const PICK2: IntroPart = { heading: "Choosing a picture", text: "Count the things in the question's picture, then find the picture with as many, more or fewer, as asked." };
const exA = ex("Three apples and two birds. Match each bird with an apple: one apple is left over. So there are **more** apples than birds, and **fewer** birds than apples.");
const exN = ex("Which is greater, 6 or 4? When we count, four comes before six, so **6** is greater than 4, and 4 is less than 6.");
const I2 = {
  same: [MATCH, PICK2, TRUE1, COUNT2, ex("Two apples and two birds: each bird gets an apple and none is left over. There are **as many** apples as birds.")],
  more: [MATCH, PICK2, TRUE1, HOWMANY, COUNT2, exA],
  greater: [MATCH, GLE, TRUE1, exN],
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

// ==== Topic 3: Numbers 6 to 10 ====
type Up10 = 7 | 9 | 10;
/** Things in rows of 5 (always two rows, so pictures of 1 to 10 things are the same size). */
const row10 = (t: Thing, n: number): CountPic => card([many(Math.min(n, 5), t), many(Math.max(n - 5, 0), t)]);
/** A ten frame (two rows of 5 boxes), filled from the top left, or in any boxes. */
const ten = (rnd: Rnd, t: Thing, n: number, anyBoxes = false): CountPic => {
  const cells: (Thing | null)[] = [...many(n, t), ...many(10 - n, null)];
  return { kind: "frame", cells: anyBoxes ? shuffled(rnd, cells) : cells };
};
/** A train of connecting cubes lying across (room for 10). */
const train = (rnd: Rnd, n: number, mixedColours = false): CountPic => ({ kind: "cubes", towers: [tower(rnd, n, mixedColours)], across: true, slots: 10 });
const ringOf = (list: Thing[]): CountPic => ({ kind: "group", rows: [list], bg: "card", ring: true });
/** Two different numbers for a level: up to U, easy U−3…U, medium U−2…U, hard U−1…U. */
const nums3 = (rnd: Rnd, up: Up10, level: Level): [number, number] => two(rnd, up - (level === "easy" ? 3 : level === "medium" ? 2 : 1), up);
/** r of the target and the rest of another kind, r + rest ≤ up. */
const split = (rnd: Rnd, up: Up10): [number, number] => { const r = int(rnd, 3, up - 2); return [r, int(rnd, 1, up - r)]; };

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
function nextTwo(rnd: Rnd, level: Level, start: number, len: number): Question {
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
function fillTen(rnd: Rnd, level: Level, t: Thing, n: number, withPic: boolean, anyBoxes = false): Question {
  const e = 10 - n, N = NOUN[t], opts = four(rnd, e, 0, 10);
  const question = withPic ? `How many more ${N[1]} fill the ten frame?` : `A ten frame has 10 boxes, and ${of(n, N)} ${isAre(n)} on it. How many more ${N[1]} fill it?`;
  return make(level, question, String(e), opts.filter((o) => o !== e).map((o) => [String(o),
    o === n ? `${n} is how many ${N[1]} are on the frame already. Count the empty boxes.` : o === 10 ? "10 is all the boxes of the ten frame. Count only the empty ones." : `${n} and ${o} make ${n + o}, not 10.`]),
  `${e}. ${n} and ${e} make 10: ${of(e, ["empty box", "empty boxes"])} ${isAre(e)} left to fill.`, withPic ? { pic: ten(rnd, t, n, anyBoxes) } : {});
}
/** "How many boxes of the ten frame are empty?" */
function emptyBoxes(rnd: Rnd, level: Level, t: Thing, n: number): Question {
  const e = 10 - n, opts = four(rnd, e, 0, 10);
  return make(level, "How many boxes of the ten frame are empty?", String(e), opts.filter((o) => o !== e).map((o) => [String(o),
    o === n ? `${n} is how many boxes are full. Count the empty boxes.` : o > e ? `You counted too many: count only the empty boxes, once each.` : `You missed some: count every empty box, in both rows.`]),
  `${e}. ${n} boxes are full, and ${n} and ${e} make 10.`, { pic: ten(rnd, t, n, true) });
}
/** "10 is 6 and ___." / "8 is 5 and ___." */
function partOf(rnd: Rnd, level: Level, whole: number, a: number): Question {
  const b = whole - a, opts = four(rnd, b, 0, 10), on = Array.from({ length: b }, (_, i) => W(a + i + 1)).join(", ");
  return make(level, `${whole} is ${a} and ___.`, String(b), opts.filter((o) => o !== b).map((o) => [String(o),
    o === whole ? `${whole} is the whole number. Find the part that goes with ${a}.` : `${a} and ${o} make ${a + o}, not ${whole}.`]),
  `${b}. ${a} and ${b} make ${whole}: count on from ${a}, ${on}.`, { shuffle: true });
}
/** "Which pair makes 7?" */
function pairMakes(rnd: Rnd, level: Level, whole: number): Question {
  const a = int(rnd, 1, whole - 1), right = `${a} and ${whole - a}`;
  const bad = new Set<string>();
  while (bad.size < 3) { const x = int(rnd, 1, whole - 1), y = int(rnd, 1, 9); if (x + y !== whole && x + y <= 12) bad.add(`${x} and ${y}`); }
  return make(level, `Which pair makes ${whole}?`, right, [...bad].map((p) => { const [x, y] = p.split(" and ").map(Number); return [p, `${x} and ${y} make ${x + y}, not ${whole}.`]; }),
    `${right}. ${a} and ${whole - a} make ${whole}: count on from ${a}, ${Array.from({ length: whole - a }, (_, i) => W(a + i + 1)).join(", ")}.`);
}
/** "There are 7 things on the ten frame: 4 coins and some mooncakes. How many mooncakes are there?" */
function someOf(rnd: Rnd, level: Level, tA: Thing, tB: Thing, a: number, b: number): Question {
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
const TENF: IntroPart = { heading: "Ten frames", text: "A ten frame has two rows of 5 boxes: 10 boxes in all. A full top row is 5, so count on from five along the bottom row. Count only the boxes that hold the thing asked for." };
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

// ==== Topic 4: Compare Numbers 0 to 10 ====
/** Two different numbers from lo to hi whose difference is at most `most`. */
const close = (rnd: Rnd, lo: number, hi: number, most = 4): [number, number] => { for (;;) { const [a, b] = two(rnd, lo, hi); if (Math.abs(a - b) <= most) return [a, b]; } };
/** A bigger and a smaller number for "how many more": a − b from 1 to 4. */
const moreLess = (rnd: Rnd, lo: number, hi: number): [number, number] => { const a = int(rnd, lo + 1, hi), b = int(rnd, Math.max(lo, a - 4), a - 1); return [a, b]; };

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
function down(rnd: Rnd, level: Level, start: number, len: number, hi = 10): Question {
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
  countThen: [{ heading: "Count first", text: "Count the things in the picture. Then compare: a greater number comes after it when we count, a less number comes before it, and an equal number is the same." }, ex("Twelve birds: 13 is greater than 12, 11 is less, and **12** is equal.")],
  greaterLess: [GLE, { heading: "Choosing a number", text: "A number greater than another comes after it when we count; a number less than another comes before it." }, TRUE1, ex("Which is greater than 11? **12**, because twelve comes after eleven.")],
  oneMore: [MORE1, { heading: "Pictures and frames", text: "Count the things, then think of one more coming (or one going away). On a ten frame, one more fills the next empty box." }, PICK, exM],
  oneMoreNum: [MORE1, { heading: "Finding the number", text: "If one more than a number is 7, the number is the one just before 7." }, exM],
  oneLess: [MORE1, { heading: "Pictures and frames", text: "Count the things, then think of one going away. On a ten frame, one less empties the last full box." }, PICK, ex("Twelve birds, and one flies away: count back from twelve, eleven. There are **11** birds.")],
};

// ==== Topic 5: Classify and Count Data ====
type Opt = { label: string; pic: CountPic; ok: boolean; why: string };
/** A question whose 4 answers are pictures: one right (`ok`), each with what is wrong with it or why it is right. */
function pickOne(rnd: Rnd, level: Level, question: string, opts: Opt[], extra: Partial<Question> = {}): Question {
  const right = opts.find((o) => o.ok)!, wrong = shuffled(rnd, opts.filter((o) => !o.ok)).slice(0, 3);
  if (wrong.length !== 3 || new Set(opts.map((o) => o.label)).size !== opts.length) throw new Error(`pickOne: ${question}`);
  return make(level, question, right.label, wrong.map((w) => [w.label, w.why]), `${right.label}. ${right.why}`, { optionPics: Object.fromEntries([right, ...wrong].map((o) => [o.label, o.pic])), ...extra });
}
const an = (s: string) => (/^[aeiou]/.test(s) ? `an ${s}` : `a ${s}`);
const lanternOne = (c: LanternColour): CountPic => ({ kind: "strings", rows: [[c]] });
/** "a, b and c" */
const listing = (xs: string[]) => (xs.length < 2 ? xs.join("") : `${xs.slice(0, -1).join(", ")} and ${xs[xs.length - 1]}`);
/** A line of lanterns where every colour is together (sorted), and different mixed orders of the same lanterns. */
const sortedLine = (cs: LanternColour[], ns: number[]) => cs.flatMap((c, i) => many(ns[i], c) as LanternColour[]);
const isSorted = (line: string[]) => line.every((c, i) => i === 0 || c === line[i - 1] || !line.slice(0, i).includes(c));

/** "Which lantern belongs with these lanterns?" (the question's string: lanterns of one colour). */
function belongsColour(rnd: Rnd, level: Level): Question {
  const [c, d, e] = shuffled(rnd, LC), n = int(rnd, 2, 4);
  const opt = (x: LanternColour): Opt => ({ label: an(`${x} lantern`), pic: lanternOne(x), ok: x === c, why: x === c ? `Like all the lanterns on the string, it is ${c}.` : `It is ${x}, and the lanterns on the string are ${c}. Look at the colour.` });
  return pickOne(rnd, level, "Which lantern belongs with these lanterns?", [opt(c), opt(d), opt(e), { label: "a coin", pic: { kind: "one", t: "coin" }, ok: false, why: `A coin is not a lantern, and it is not ${c}.` }], { pic: { kind: "strings", rows: [many(n, c)] } });
}

/** "Which string is sorted by colour?" (each colour together on one string; the others mixed). */
function sortedString(rnd: Rnd, level: Level, colours: 2 | 3): Question {
  // enough lanterns that three different mixed orders exist: 2 colours, 2–3 of each; 3 colours, 1–2 of each and at least one 2
  const cs = shuffled(rnd, LC).slice(0, colours), ns = cs.map(() => (colours === 2 ? int(rnd, 2, 3) : int(rnd, 1, 2)));
  if (colours === 3 && !ns.includes(2)) ns[int(rnd, 0, 2)] = 2;
  const good = sortedLine(cs, ns), opts: Opt[] = [{ label: good.join(", "), pic: { kind: "strings", rows: [good] }, ok: true, why: `Each colour is together: ${listing(cs.map((c) => `the ${c} lanterns`))}.` }];
  for (let k = 0; opts.length < 4 && k < 200; k++) {
    const mix = shuffled(rnd, good);
    if (isSorted(mix) || opts.some((o) => o.label === mix.join(", "))) continue;
    opts.push({ label: mix.join(", "), pic: { kind: "strings", rows: [mix] }, ok: false, why: "The colours are mixed on this string. Sorted by colour means each colour is together." });
  }
  return pickOne(rnd, level, "Which string is sorted by colour?", opts);
}

/** "Sort the lanterns by colour. How many groups are there?" / "Sort the things. How many groups are there?" */
function groupsCount(rnd: Rnd, level: Level, pic: CountPic, names: string[], what: string): Question {
  const k = names.length, opts = four(rnd, k, 1, 5);
  return make(level, what === "lanterns" ? "Sort the lanterns by colour. How many groups are there?" : "Sort the things. How many groups are there?", String(k),
    opts.filter((o) => o !== k).map((o) => [String(o), `There ${isAre(k)} ${k} ${what === "lanterns" ? (k === 1 ? "colour" : "colours") : (k === 1 ? "kind" : "kinds")} here: ${listing(names)}. Each makes one group, so not ${o}.`]),
    `${k}. ${cap(listing(names))}: one group for each ${what === "lanterns" ? "colour" : "kind"}.`, { pic });
}

/** "Which one is the same as this one?" (by kind; or, `bySize`, the same shape and size). */
function sameAs(rnd: Rnd, level: Level, bySize: boolean): Question {
  const kinds: Thing[] = ["coin", "mooncake", "star", "heart", "circle", "square", "triangle"];
  const [t, u, v, w] = shuffled(rnd, kinds), big = rnd() < 0.5;
  const name = (x: Thing, b: boolean) => (bySize ? an(`${b ? "big" : "small"} ${NOUN[x][0]}`) : an(NOUN[x][0]));
  const opts: Opt[] = bySize
    ? [{ t, b: big }, { t, b: !big }, { t: u, b: big }, { t: v, b: !big }].map(({ t: x, b }) => ({ label: name(x, b), pic: { kind: "one", t: x, big: b }, ok: x === t && b === big,
      why: x === t && b === big ? `It is ${name(t, big).slice(2)}, like this one: the same shape and the same size.` : x === t ? `It is the same shape, but ${b ? "big" : "small"}: this one is ${big ? "big" : "small"}.` : `It is ${an(NOUN[x][0])}: a different shape.` }))
    : [t, u, v, w].map((x) => ({ label: name(x, true), pic: { kind: "one", t: x }, ok: x === t, why: x === t ? `It is ${an(NOUN[t][0])}, like this one.` : `It is ${an(NOUN[x][0])}, and this one is ${an(NOUN[t][0])}.` }));
  return pickOne(rnd, level, bySize ? "Which one is the same shape and size as this one?" : "Which one is the same as this one?", opts, { pic: { kind: "one", t, big: bySize ? big : true } });
}

/** "Which group has things that are all the same?" / "Which group has one thing that is different?" */
function sameGroups(rnd: Rnd, level: Level, want: "same" | "different", n: number): Question {
  const kinds: Thing[] = shuffled(rnd, ["coin", "mooncake", "star", "heart", "circle", "square"]);
  const say = (list: Thing[]) => { const a = list[0], k = list.filter((x) => x === a).length, b = list.find((x) => x !== a); return b ? `${of(k, NOUN[a])} and ${of(n - k, NOUN[b])}` : of(n, NOUN[a]); };
  const opts: Opt[] = kinds.slice(0, 4).map((t, i) => {
    const odd = want === "same" ? i !== 0 : i === 0;
    const list: Thing[] = odd ? shuffled(rnd, [...many(n - 1, t), kinds[(i + 4) % 6]]) : many(n, t);
    const label = say(list), ok = i === 0;
    return { label, pic: card([list]), ok, why: odd ? (ok ? `One thing is different: ${an(NOUN[list.find((x) => x !== t) ?? t][0])} among the ${NOUN[t][1]}.` : `One thing here is different from the others.`)
      : (ok ? `All the things are ${NOUN[t][1]}: they are all the same.` : `All the things here are the same: none is different.`) };
  });
  // put the label in a canonical order (the most common kind first)
  return pickOne(rnd, level, want === "same" ? "Which group has things that are all the same?" : "Which group has one thing that is different?", opts.map((o) => {
    const p = o.pic as { rows: Thing[][] }, list = p.rows[0], t = [...list].sort((a, b) => list.filter((x) => x === b).length - list.filter((x) => x === a).length)[0], b = list.find((x) => x !== t);
    return { ...o, label: b ? `${of(n - 1, NOUN[t])} and 1 ${NOUN[b][0]}` : of(n, NOUN[t]) };
  }));
}

/** "Which one belongs with the coins?" (A group of one kind; answers: one thing each). */
function belongsKind(rnd: Rnd, level: Level, t: Thing, from: Thing[], hint: string, question: string): Question {
  const others3 = shuffled(rnd, from.filter((x) => x !== t)).slice(0, 3);
  const opts: Opt[] = [t, ...others3].map((x) => ({ label: an(NOUN[x][0]), pic: { kind: "one", t: x }, ok: x === t, why: x === t ? `It is ${an(NOUN[t][0])}, like all the others.` : `It is ${an(NOUN[x][0])}, not ${an(NOUN[t][0])}. ${hint}` }));
  return pickOne(rnd, level, question, opts, { pic: card([many(int(rnd, 3, 4), t)]) });
}

/** "Which picture is sorted into two groups?": the top row one kind, the bottom row the other kind. */
function sortedRows(rnd: Rnd, level: Level, tA: Thing, tB: Thing, question: string): Question {
  const a = int(rnd, 2, 4), b = int(rnd, 2, 4), all = [...many(a, tA), ...many(b, tB)] as Thing[];
  const say = (row: Thing[]) => listing([tA, tB].filter((t) => row.includes(t)).map((t) => of(row.filter((x) => x === t).length, NOUN[t])));
  const opts: Opt[] = [{ label: `Top: ${say(many(a, tA))}. Bottom: ${say(many(b, tB))}.`, pic: { kind: "pair", top: many(a, tA), bottom: many(b, tB), match: false }, ok: true, why: `The ${NOUN[tA][1]} are together on top and the ${NOUN[tB][1]} together below: two groups.` }];
  for (let k = 0; opts.length < 4 && k < 300; k++) {
    const mix = shuffled(rnd, all), cut = int(rnd, 1, all.length - 1), top = mix.slice(0, cut), bottom = mix.slice(cut);
    if (new Set(top).size === 1 && new Set(bottom).size === 1) continue;
    const label = `Top: ${say(top)}. Bottom: ${say(bottom)}.`;
    if (opts.some((o) => o.label === label)) continue;
    opts.push({ label, pic: { kind: "pair", top, bottom, match: false }, ok: false, why: "The two kinds are mixed in a row: they are not sorted into two groups." });
  }
  return pickOne(rnd, level, question, opts);
}

/** "Which group has the most?" / "… the fewest?" (three kinds mixed on a card, each a different number). */
function mostFewest(rnd: Rnd, level: Level, which: "most" | "fewest"): Question {
  const ks = shuffled(rnd, ["coin", "mooncake", "star", "heart", "circle"] as Thing[]).slice(0, 3), ns = shuffled(rnd, [int(rnd, 1, 2), int(rnd, 3, 4), int(rnd, 5, 6)]);
  const best = which === "most" ? Math.max(...ns) : Math.min(...ns), bi = ns.indexOf(best);
  const count = ks.map((t, i) => of(ns[i], NOUN[t])).join(", ");
  const opts = ks.map((t, i) => [`the ${NOUN[t][1]}`, i === bi ? "" : `There ${isAre(ns[i])} ${of(ns[i], NOUN[t])}, but the ${NOUN[ks[bi]][1]} are ${which === "most" ? "more" : "fewer"}. Count each group: ${count}.`] as [string, string]);
  const right = opts[bi][0];
  return make(level, `Sort the things. Which group has the ${which}?`, right, [...opts.filter((_, i) => i !== bi), ["they all have the same number", `The groups are not the same: ${count}.`]],
    `${right}. Count each group: ${count}. ${best} is the ${which === "most" ? "greatest" : "least"} number.`, { pic: card([shuffled(rnd, ks.flatMap((t, i) => many(ns[i], t)))], seedOf(rnd)) });
}

/** The Venn diagram: stars in the left ring, big shapes in the right ring, big stars in both. */
const VENN_Q: Record<string, [string, (c: Record<string, number>) => number, string, string]> = {
  left: ["How many shapes are in the left ring?", (c) => c.left + c.both, "The left ring holds every star, small and big: count all the shapes inside it", "all the shapes in the left ring"],
  right: ["How many shapes are in the right ring?", (c) => c.right + c.both, "The right ring holds every big shape: count all the shapes inside it", "all the shapes in the right ring"],
  both: ["How many shapes are in both rings?", (c) => c.both, "Both rings hold the shapes in the middle, where the rings meet: the big stars", "the shapes in both rings"],
  out: ["How many shapes are outside the rings?", (c) => c.out, "Outside the rings are the small shapes that are not stars", "the shapes outside the rings"],
  leftOnly: ["How many shapes are only in the left ring?", (c) => c.left, "Only in the left ring are the small stars, not where the rings meet", "the shapes only in the left ring"],
  rightOnly: ["How many shapes are only in the right ring?", (c) => c.right, "Only in the right ring are the big shapes that are not stars", "the shapes only in the right ring"],
};
function vennQ(rnd: Rnd, level: Level, which: keyof typeof VENN_Q): Question {
  const c: Record<string, number> = { left: int(rnd, 0, 3), both: int(rnd, 1, 3), right: int(rnd, 0, 3), out: int(rnd, 0, 3) };
  if (which === "out" && c.out === 0) c.out = int(rnd, 1, 3);
  const others4: Thing[] = ["circle", "square", "heart", "triangle"];
  const items = shuffled(rnd, [...Array.from({ length: c.left }, () => ({ t: "star" as Thing, big: false })), ...Array.from({ length: c.both }, () => ({ t: "star" as Thing, big: true })),
    ...Array.from({ length: c.right }, () => ({ t: pick(rnd, others4), big: true })), ...Array.from({ length: c.out }, () => ({ t: pick(rnd, others4), big: false }))]);
  const [q, f, why] = VENN_Q[which], n = f(c), opts = four(rnd, n, 0, 9);
  return make(level, `The left ring is for stars. The right ring is for big shapes. ${q}`, String(n), opts.filter((o) => o !== n).map((o) => {
    const other = Object.entries(VENN_Q).find(([k, v]) => k !== which && v[1](c) === o);
    return [String(o), other ? `${o} is ${other[1][3]}. ${why}.` : `Count again. ${why}.`];
  }), `${n}. ${why}: there ${isAre(n)} ${n}.`, { pic: { kind: "venn", items } });
}

/** Picture graph questions: count a row, compare the rows, how many more. */
const graphOf = (rows: [Thing, number][]): CountPic => ({ kind: "graph", rows });
function graphCount(rnd: Rnd, level: Level, tA: Thing, tB: Thing, a: number, b: number, which: 0 | 1): Question {
  const t = which ? tB : tA, n = which ? b : a, opts = four(rnd, n, 0, 9);
  return make(level, `Look at the picture graph. How many ${NOUN[t][1]} are there?`, String(n), opts.filter((o) => o !== n).map((o) => [String(o),
    o === (which ? a : b) ? `${o} is the other row. Find the row that starts with ${an(NOUN[t][0])}.` : countWrong(NOUN[t], n, o)]),
  `${n}. In the row that starts with ${an(NOUN[t][0])}, count the pictures: ${counting(n)}.`, { pic: graphOf([[tA, a], [tB, b]]) });
}
function graphSentences(rnd: Rnd, level: Level, tA: Thing, tB: Thing, a: number, b: number, words: Words): Question {
  const q = sentences(rnd, level, tA, tB, a, b, "count", words);
  return { ...q, question: "Look at the picture graph. Which sentence is true?", say: slug("Look at the picture graph. Which sentence is true?"), pic: graphOf([[tA, a], [tB, b]]),
    wrong: q.wrong.map((w) => ({ ...w, text: w.text.replace("Count them:", "In the graph:") })), right: q.right.replace("Count them:", "In the graph:") };
}
function graphMore(rnd: Rnd, level: Level, tA: Thing, tB: Thing, a: number, b: number, kind: "more" | "fewer"): Question {
  const A = NOUN[tA], B = NOUN[tB], d = Math.abs(a - b), big = a > b ? A : B, small = a > b ? B : A, asked = kind === "more" ? big : small, than = kind === "more" ? small : big;
  const opts = four(rnd, d, 0, 6), why = `The two rows line up: ${of(d, big)} in the ${big[0]} row ${has(d)} nothing below or above ${d === 1 ? "it" : "them"}.`;
  return make(level, `Look at the picture graph. How many ${kind} ${asked[1]} are there than ${than[1]}?`, String(d), opts.filter((o) => o !== d).map((o) => [String(o),
    o === Math.max(a, b) ? `${o} is all the ${big[1]}. ${why}` : o === Math.min(a, b) ? `${o} is all the ${small[1]}. ${why}` : `Not ${o}. ${why}`]),
  `${d}. ${why}`, { pic: graphOf([[tA, a], [tB, b]]) });
}
/** "Which picture graph shows these things?" (the things mixed on a card; answers: four graphs). */
function rightGraph(rnd: Rnd, level: Level, tA: Thing, tB: Thing, a: number, b: number, near: boolean): Question {
  const A = NOUN[tA], B = NOUN[tB], say = (x: number, y: number) => `${of(x, A)} and ${of(y, B)}`;
  const cand: [number, number][] = near ? [[a + 1, b], [a, b - 1], [a - 1, b], [a, b + 1], [b, a]] : [[b, a], [a + 2, b], [a, b - 2], [a - 1, b + 1], [a + 1, b - 1]];
  const opts: Opt[] = [{ label: say(a, b), pic: graphOf([[tA, a], [tB, b]]), ok: true, why: `Count each kind on the card: ${say(a, b)}. Each row of this graph shows the same number.` }];
  for (const [x, y] of shuffled(rnd, cand)) {
    if (opts.length === 4) break;
    if (x < 1 || y < 1 || x > 8 || y > 8 || opts.some((o) => o.label === say(x, y))) continue;
    opts.push({ label: say(x, y), pic: graphOf([[tA, x], [tB, y]]), ok: false, why: `This graph shows ${say(x, y)}, but the card has ${say(a, b)}.` });
  }
  return pickOne(rnd, level, "Which picture graph shows these things?", opts, { pic: card([shuffled(rnd, [...many(a, tA), ...many(b, tB)])], seedOf(rnd)) });
}

const SHAPES5: Thing[] = ["coin", "mooncake", "star", "heart", "circle", "square"];
const T5 = {
  colour: (rnd: Rnd): Question[] => {
    const [t1, , t3] = shuffled(rnd, LC), r = int(rnd, 2, 4), o = int(rnd, 1, 6 - r), other = pick(rnd, LC.filter((c) => c !== t1));
    const cs = shuffled(rnd, LC).slice(0, int(rnd, 2, 3)), line = shuffled(rnd, cs.flatMap((c) => many(int(rnd, 1, 2), c) as LanternColour[]));
    const r2 = int(rnd, 2, 4), o2 = int(rnd, 1, 2), otherC = pick(rnd, LC.filter((c) => c !== t3));
    let rows: LanternColour[][];
    do { const all = shuffled(rnd, [...many(r2, t3), ...many(o2, otherC)] as LanternColour[]), cut = int(rnd, 1, all.length - 1); rows = [all.slice(0, cut), all.slice(cut)]; }
    while (!rows.every((x) => x.length <= 4) || rows[0].filter((c) => c === t3).length < 1 || rows[1].filter((c) => c === t3).length < 1);
    const top = rows[0].filter((c) => c === t3).length;
    return [belongsColour(rnd, "easy"),
      countKind(rnd, "easy", `How many ${t1} lanterns are there?`, [`${t1} lantern`, `${t1} lanterns`], "lanterns", r, [{ noun: [`${other} lantern`, `${other} lanterns`], n: o }], { kind: "strings", rows: [shuffled(rnd, [...many(r, t1), ...many(o, other)] as LanternColour[])] }, 1, 6),
      sortedString(rnd, "medium", 2), groupsCount(rnd, "medium", { kind: "strings", rows: [line] }, LC.filter((c) => cs.includes(c)), "lanterns"),
      countKind(rnd, "hard", `How many ${t3} lanterns are there?`, [`${t3} lantern`, `${t3} lanterns`], "lanterns", r2, [{ noun: [`${otherC} lantern`, `${otherC} lanterns`], n: o2 }], { kind: "strings", rows }, 1, 6, [top, r2 - top], "string"),
      sortedString(rnd, "hard", 3)];
  },
  same: (rnd: Rnd): Question[] => [sameAs(rnd, "easy", false), sameAs(rnd, "easy", false), sameGroups(rnd, "medium", "same", 3), sameGroups(rnd, "medium", "different", 3),
    sameAs(rnd, "hard", true), sameGroups(rnd, "hard", "different", 4)],
  twoGroups: (rnd: Rnd): Question[] => {
    const [p1, p2, p3] = shuffled(rnd, PAIRS), [r, o] = [int(rnd, 2, 5), int(rnd, 1, 4)], [m, k] = moreLess(rnd, 2, 7);
    return [countKind(rnd, "easy", `Sort the things into ${NOUN[p1[0]][1]} and ${NOUN[p1[1]][1]}. How many ${NOUN[p1[0]][1]} are there?`, NOUN[p1[0]], "things", r, [{ noun: NOUN[p1[1]], n: o }], card([shuffled(rnd, [...many(r, p1[0]), ...many(o, p1[1])])], seedOf(rnd)), 1, 9),
      belongsKind(rnd, "easy", p2[0], SHAPES5, "Look at its shape.", `Which one belongs with the ${NOUN[p2[0]][1]}?`),
      sentences(rnd, "medium", ...p3, ...close(rnd, 2, 6), "mixed", "more"), sortedRows(rnd, "medium", ...p1, "Which picture is sorted into two groups?"),
      howManyMore(rnd, "hard", ...p2, m, k, "more", "mixed"), sentences(rnd, "hard", ...p3, ...twoNums(rnd, 2, 6, true), "mixed", "greater")];
  },
  buttons: (rnd: Rnd): Question[] => {
    const [r, o] = [int(rnd, 2, 5), int(rnd, 1, 4)], [r2, o2] = [int(rnd, 2, 5), int(rnd, 1, 4)], [m, k] = moreLess(rnd, 2, 7);
    const mix = (x: number, y: number) => card([shuffled(rnd, [...many(x, "button4"), ...many(y, "button2")] as Thing[])], seedOf(rnd));
    return [countKind(rnd, "easy", "How many buttons with 4 holes are there?", NOUN.button4, "buttons", r, [{ noun: NOUN.button2, n: o }], mix(r, o), 1, 9),
      belongsKind(rnd, "easy", pick(rnd, ["button2", "button4"] as Thing[]), ["button2", "button4", "coin", "mooncake"], "Count its holes.", "Which button belongs with these buttons?"),
      sentences(rnd, "medium", "button2", "button4", ...close(rnd, 2, 6), "mixed", "more"),
      countKind(rnd, "medium", "How many buttons with 2 holes are there?", NOUN.button2, "buttons", r2, [{ noun: NOUN.button4, n: o2 }], mix(o2, r2), 1, 9),
      howManyMore(rnd, "hard", "button4", "button2", m, k, "more", "mixed"), sortedRows(rnd, "hard", "button2", "button4", "Which picture is sorted by holes?")];
  },
  sortCount: (rnd: Rnd): Question[] => {
    const ks = shuffled(rnd, SHAPES5).slice(0, 3) as Thing[], ns = ks.map(() => int(rnd, 1, 4)), pic = card([shuffled(rnd, ks.flatMap((t, i) => many(ns[i], t)))], seedOf(rnd));
    const k2 = shuffled(rnd, SHAPES5).slice(0, int(rnd, 2, 3)) as Thing[], pic2 = card([shuffled(rnd, k2.flatMap((t) => many(int(rnd, 1, 3), t)))], seedOf(rnd));
    const [p1] = shuffled(rnd, PAIRS), [m, k] = moreLess(rnd, 2, 6);
    const kindQ = (i: number, level: Level) => countKind(rnd, level, `Sort the things. How many ${NOUN[ks[i]][1]} are there?`, NOUN[ks[i]], "things", ns[i], ks.filter((_, j) => j !== i).map((t, j) => ({ noun: NOUN[t], n: ns.filter((_, x) => x !== i)[j] })), pic, 1, 9);
    return [kindQ(0, "easy"), kindQ(1, "easy"), groupsCount(rnd, "medium", pic2, k2.map((t) => NOUN[t][1]), "things"), mostFewest(rnd, "medium", "most"),
      mostFewest(rnd, "hard", "fewest"), howManyMore(rnd, "hard", ...p1, m, k, "more", "mixed")];
  },
  venn: (rnd: Rnd): Question[] => [vennQ(rnd, "easy", "left"), vennQ(rnd, "easy", "right"), vennQ(rnd, "medium", "both"), vennQ(rnd, "medium", "out"), vennQ(rnd, "hard", "leftOnly"), vennQ(rnd, "hard", "rightOnly")],
  compare: (rnd: Rnd): Question[] => {
    const [p1, p2, p3] = shuffled(rnd, PAIRS), [m, k] = moreLess(rnd, 2, 7), [r, o] = [int(rnd, 2, 5), int(rnd, 1, 4)];
    return [countKind(rnd, "easy", `How many ${NOUN[p1[0]][1]} are there?`, NOUN[p1[0]], "things", r, [{ noun: NOUN[p1[1]], n: o }], card([shuffled(rnd, [...many(r, p1[0]), ...many(o, p1[1])])], seedOf(rnd)), 1, 9),
      sentences(rnd, "easy", ...p2, ...close(rnd, 1, 5), "mixed", "more"), mostFewest(rnd, "medium", "most"), sentences(rnd, "medium", ...p3, ...twoNums(rnd, 2, 6, true), "mixed", "greater"),
      howManyMore(rnd, "hard", ...p1, m, k, "more", "mixed"), mostFewest(rnd, "hard", "fewest")];
  },
  graph: (rnd: Rnd): Question[] => {
    const [p1, p2, p3] = shuffled(rnd, PAIRS), [a, b] = two(rnd, 1, 7), [c, d] = twoNums(rnd, 2, 7, true), [e, f] = close(rnd, 1, 8), [g, h] = close(rnd, 1, 8);
    return [graphCount(rnd, "easy", ...p1, a, b, 0), graphCount(rnd, "easy", ...p1, a, b, 1), graphSentences(rnd, "medium", ...p2, c, d, "more"), graphSentences(rnd, "medium", ...p3, ...two(rnd, 2, 8), "greater"),
      graphMore(rnd, "hard", ...p2, e, f, "more"), graphMore(rnd, "hard", ...p3, g, h, "fewer")];
  },
  rightGraph: (rnd: Rnd): Question[] => {
    const ps = shuffled(rnd, PAIRS);
    return [rightGraph(rnd, "easy", ...ps[0], int(rnd, 2, 4), int(rnd, 2, 4), false), rightGraph(rnd, "easy", ...ps[1], int(rnd, 2, 5), int(rnd, 2, 5), false),
      rightGraph(rnd, "medium", ...ps[2], int(rnd, 2, 6), int(rnd, 2, 6), true), rightGraph(rnd, "medium", ...ps[3], int(rnd, 3, 6), int(rnd, 2, 6), true),
      rightGraph(rnd, "hard", ...ps[4], int(rnd, 3, 7), int(rnd, 3, 7), true), rightGraph(rnd, "hard", ...ps[5], int(rnd, 4, 7), int(rnd, 4, 7), true)];
  },
};

const SORT: IntroPart = { heading: "Sorting", text: "To sort, put things that are alike in the same group: the same colour, the same kind, the same size, or the same number of holes. Each group holds only one kind." };
const I5 = {
  colour: [SORT, { heading: "Sorted by colour", text: "A line is sorted by colour when each colour is together. Each colour makes one group. Lanterns of each colour also have their own shape." }, ex("Shells in a line: white, white, pink, pink. The white shells are together and the pink shells are together, so they are **sorted**.")],
  same: [{ heading: "Same and different", text: "Things are the same when they have the same kind, shape and size. A group is all the same when no thing in it is different. Look at the kind, then at the size." }, ex("Two apples and a bird: the bird is **different**.")],
  twoGroups: [SORT, { heading: "Two groups", text: "Two kinds mixed together sort into two groups. Count each group, then compare them." }, MATCH, ex("Apples and birds: put the apples in one group and the birds in another. That is **2** groups.")],
  buttons: [SORT, { heading: "Buttons", text: "Buttons can have 2 holes or 4 holes. Count the holes of each button to know its group. Its colour does not matter here." }, ex("A shirt button with 4 holes goes in the group of buttons with **4** holes.")],
  sortCount: [SORT, { heading: "Count each group", text: "After sorting, count each group. The group with the greatest number has the most; the group with the least number has the fewest." }, ex("Shells: 2 white, 5 pink, 3 grey. The pink shells are the **most**.")],
  venn: [{ heading: "Two rings", text: "The left ring is for stars, and the right ring is for big shapes. A big star belongs to both, so it sits where the rings meet. Shapes that are neither stay outside." }, { heading: "Counting in rings", text: "Everything inside a ring belongs to it, the middle too. \"Only in the left ring\" leaves out the middle." }, ex("A small apple is not big: it stays **outside** a ring for big things.")],
  compare: [SORT, { heading: "Compare the groups", text: "Count each group. A greater number means more; a less number means fewer. The greatest is the most, the least is the fewest." }, ex("4 apples and 2 birds: there are **more** apples.")],
  graph: [{ heading: "Picture graphs", text: "A picture graph has one row for each kind: the picture at the start of the row tells the kind. Count the pictures in a row to know how many." }, { heading: "Comparing rows", text: "The pictures line up in columns. The row that goes further has more; the pictures with nothing beside them in the other row show how many more." }, ex("A row of 4 apples and a row of 2 birds: the apple row goes further, so there are **2** more apples.")],
  rightGraph: [{ heading: "Checking a graph", text: "Count each kind of thing on the card. A picture graph is right when each of its rows shows the same number as you counted for that kind." }, ex("3 apples and 2 birds: the right graph has **3** in the apple row and 2 in the bird row.")],
};

// ==== Topic 6: Understand Addition (owner, 30 Nov 2026: Kindergarten word problems have generators too) ====
const NAMES = ["Mei", "Tao", "Ana", "Sam", "Lea", "Kai"];
/** Count on from a: "four, five, six" (the numbers said after a, up to a + b). */
const onFrom = (a: number, b: number) => Array.from({ length: b }, (_, i) => W(a + i + 1)).join(", ");
/** Two parts for a sum up to `max` (each at least 1). */
const parts = (rnd: Rnd, lo: number, max: number): [number, number] => { const s = int(rnd, Math.max(2, lo), max), a = int(rnd, 1, s - 1); return [a, s - a]; };
/** A cube train of a cubes of one colour and b of another (joined). */
const train2 = (rnd: Rnd, a: number, b: number): CountPic => { const [c, d] = shuffled(rnd, CUBES); return { kind: "cubes", towers: [[...many(a, c), ...many(b, d)] as CubeColour[]], across: true, slots: 10 }; };
const sumPic = (t: Thing, a: number, b: number, u: Thing = t): CountPic => ({ kind: "sum", a: many(a, t), b: many(b, u) });

/** The answer to a + b: corrections for each wrong total (only the first part, only the second, counted wrong). */
function addWrong(a: number, b: number, o: number, first: string, second: string): string {
  if (o === a) return `${a} is only ${first}. Add ${second} too: count on from ${a}, ${onFrom(a, b)}.`;
  if (o === b) return `${b} is only ${second}. Add ${first} too: count on from ${b}, ${onFrom(b, a)}.`;
  const s = a + b, on = `count on from ${a}, ${onFrom(a, b)}`, d = Math.abs(o - s), many = d === 1 ? "one" : String(d);
  if (o === Math.abs(a - b)) return `${o} is what is left when you take away. Adding makes more: ${on}.`;
  if (o === s - 1) return `${o} is one too few: ${a} was said again as the first count. Start with the next number: ${on}.`;
  if (o === s + 1) return `${o} is one too many: one number too many was said. Say one number for each of the ${b}: ${on}.`;
  return o < s ? `${o} is ${many} too few: not all ${b} were counted on. ${cap(on)}.` : `${o} is ${many} too many: stop after ${b} ${b === 1 ? "number" : "numbers"}. ${cap(on)}.`;
}
/** "How many … in all?" (or another question) whose answer is a + b. */
function addQ(rnd: Rnd, level: Level, question: string, a: number, b: number, first: string, second: string, extra: Partial<Question> = {}, hi = 10): Question {
  const s = a + b, opts = four(rnd, s, 0, hi);
  return make(level, question, String(s), opts.filter((o) => o !== s).map((o) => [String(o), addWrong(a, b, o, first, second)]),
    `${s}. ${a} and ${b} make ${s}: count on from ${a}, ${onFrom(a, b)}.`, extra);
}
/** "3 + 2 = ___" */
const sumBlank = (rnd: Rnd, level: Level, a: number, b: number, pic?: CountPic, hi = 10) => addQ(rnd, level, `${a} + ${b} = ___`, a, b, `the ${a}`, `the ${b}`, pic ? { pic } : {}, hi);
/** "3 + ___ = 7" */
function addendBlank(rnd: Rnd, level: Level, a: number, s: number, pic?: CountPic, hi = 10): Question {
  const b = s - a, opts = four(rnd, b, 0, hi);
  return make(level, `${a} + ___ = ${s}`, String(b), opts.filter((o) => o !== b).map((o) => [String(o), o === s ? `${s} is the whole. Find the part that goes with ${a} to make ${s}.` : `${a} + ${o} = ${a + o}, not ${s}.`]),
    `${b}. ${a} + ${b} = ${s}: count on from ${a} to ${s}, ${onFrom(a, b)}: that is ${b} ${b === 1 ? "number" : "numbers"}.`, { shuffle: true, ...(pic ? { pic } : {}) });
}
/** "Which addition sentence matches the picture?": one true sentence with the picture's parts; the others false, or true
 * but with other parts. */
function sentencePick(rnd: Rnd, level: Level, question: string, a: number, b: number, extra: Partial<Question> = {}, hi = 10): Question {
  const s = a + b, right = `${a} + ${b} = ${s}`, seen = new Set([right, `${b} + ${a} = ${s}`]), wrong: [string, string][] = [];
  const tries: [number, number, number][] = shuffled(rnd, [[a, b, s + 1], [a, b, s - 1], [a + 1, b, s + 1], [a, b + 1, s + 1], [a - 1, b, s - 1], [a, b - 1, s - 1], [a + 1, b, s], [a, b + 1, s], [a - 1, b + 1, s]]);
  for (const [x, y, z] of tries) {
    const t = `${x} + ${y} = ${z}`;
    if (wrong.length === 3 || x < 0 || y < 0 || z < 0 || z > hi || seen.has(t)) continue;
    seen.add(t);
    wrong.push([t, x + y !== z ? `${x} + ${y} makes ${x + y}, not ${z}.` : `${t} is true, but the picture shows ${a} and ${b}, not ${x} and ${y}.`]);
  }
  return make(level, question, right, wrong, `${right}. The picture shows ${a} and ${b}, and ${a} and ${b} make ${s}.`, extra);
}
/** "Which is a way to make 7?" ("3 + 4"; the others make other numbers). */
function wayPick(rnd: Rnd, level: Level, s: number, hi = 10): Question {
  const a = hi === 10 ? int(rnd, 1, s - 1) : int(rnd, Math.max(1, s - 10), Math.min(10, s - 1)), right = `${a} + ${s - a}`, bad = new Set<string>();
  while (bad.size < 3) { const x = int(rnd, 1, hi === 10 ? 8 : 10), y = int(rnd, 1, hi === 10 ? 9 : 10); if (x + y !== s && x + y <= hi && (hi === 10 || Math.abs(x + y - s) <= 3)) bad.add(`${x} + ${y}`); }
  return make(level, `Which is a way to make ${s}?`, right, [...bad].map((p) => { const [x, y] = p.split(" + ").map(Number); return [p, `${p} makes ${x + y}, not ${s}.`]; }),
    `${right}. ${a} + ${s - a} = ${s}.`);
}
/** "Three plus four equals seven." → "3 + 4 = 7" */
function wordsToSentence(rnd: Rnd, level: Level, a: number, b: number, form: 0 | 1): Question {
  const s = a + b, words = form ? `${cap(W(a))} and ${W(b)} make ${W(s)}.` : `${cap(W(a))} plus ${W(b)} equals ${W(s)}.`;
  const right = `${a} + ${b} = ${s}`;
  const cand: [string, string][] = shuffled(rnd, [
    [`${a} + ${b} = ${s + 1 <= 10 ? s + 1 : s - 1}`, `The words end with ${W(s)}: ${s}.`],
    [`${a} + ${b + 1} = ${s + 1}`, `The words say ${W(b)}, not ${W(b + 1)}.`],
    [`${a + 1} + ${b} = ${s + 1}`, `The words start with ${W(a)}, not ${W(a + 1)}.`],
    [`${a} + ${a} = ${2 * a}`, `The words say ${W(a)} and ${W(b)}, not ${W(a)} twice.`],
    [`${b} + ${b} = ${2 * b}`, `The words say ${W(a)} and ${W(b)}, not ${W(b)} twice.`],
    [`${a} + ${b - 1} = ${s - 1}`, `The words say ${W(b)}, not ${W(b - 1)}.`],
    [`${a - 1} + ${b} = ${s - 1}`, `The words start with ${W(a)}, not ${W(a - 1)}.`],
    [`${a} + ${b} = ${s - 2}`, `The words end with ${W(s)}: ${s}.`],
  ] as [string, string][]).filter(([t]) => t !== right && !t.split(/[^\d]+/).some((n) => Number(n) > 10));
  const uniq = cand.filter(([t], i) => cand.findIndex(([u]) => u === t) === i).slice(0, 3);
  return make(level, `Which addition sentence says this? ${words}`, right, uniq, `${right}. ${words.replace(/\.$/, "")}: ${a} + ${b} = ${s}.`);
}

/** Story problems (fixed sentences; only names, things and numbers change). Each returns the question and the two parts' names. */
type Story = { q: string; first: string; second: string };
const STORY_THINGS: [string, string][] = [["lantern", "lanterns"], ["coin", "coins"], ["mooncake", "mooncakes"], ["sticker", "stickers"], ["shell", "shells"]];
/** `t`: the thing of the story's picture (a story with a picture always tells of the things it shows). */
function addToStory(rnd: Rnd, a: number, b: number, t?: Thing): Story {
  const n = pick(rnd, NAMES), [one, th] = t ? NOUN[t] : pick(rnd, STORY_THINGS);
  return pick(rnd, [
    { q: `${n} has ${a} ${a === 1 ? one : th}. ${n} gets ${b} more. How many ${th} does ${n} have now?`, first: `what ${n} had`, second: `the ${b} more` },
    { q: `There ${isAre(a)} ${a} ${a === 1 ? one : th} on the table. ${n} puts ${b} more on the table. How many ${th} are on the table now?`, first: "what was on the table", second: `the ${b} more` },
  ]);
}
function putTogetherStory(rnd: Rnd, a: number, b: number): Story {
  const [n, m] = shuffled(rnd, NAMES), [one, th] = pick(rnd, STORY_THINGS), [c, d] = shuffled(rnd, ["red", "yellow", "green"]);
  return pick(rnd, [
    { q: `${n} has ${a} ${a === 1 ? one : th}. ${m} has ${b} ${b === 1 ? one : th}. How many ${th} do they have in all?`, first: `${n}'s`, second: `${m}'s` },
    { q: `There ${isAre(a)} ${a} ${c} ${a === 1 ? "lantern" : "lanterns"} and ${b} ${d} ${b === 1 ? "lantern" : "lanterns"}. How many lanterns are there in all?`, first: `the ${c} ones`, second: `the ${d} ones` },
  ]);
}
/** Word problems have no voice (owner, 30 Nov 2026: their names, things and numbers would make thousands of clips; a parent reads them). */
const NO_VOICE = { say: undefined };
const storyQ = (rnd: Rnd, level: Level, st: Story, a: number, b: number, extra: Partial<Question> = {}, hi = 10) => addQ(rnd, level, st.q, a, b, st.first, st.second, { ...extra, ...NO_VOICE }, hi);
/** A story and its addition sentence: "Which addition sentence matches the story?" */
const storySentence = (rnd: Rnd, level: Level, st: Story, a: number, b: number, extra: Partial<Question> = {}, hi = 10) => {
  const q = sentencePick(rnd, level, `${st.q.replace(/ How many .*$/, "")} Which addition sentence matches the story?`, a, b, { ...extra, ...NO_VOICE }, hi);
  return { ...q, wrong: q.wrong.map((w) => ({ ...w, text: w.text.replace("the picture shows", "the story has") })), right: q.right.replace("The picture shows", "The story has") };
};
/** A cube-train story: "Tao has a train of 4 cubes. Tao adds 3 more cubes. How many cubes are in the train now?" */
function trainStory(rnd: Rnd, level: Level, a: number, b: number, withPic: boolean): Question {
  const n = pick(rnd, NAMES);
  return addQ(rnd, level, `${n} has a train of ${of(a, NOUN.cube)}. ${n} adds ${b} more. How many cubes are in the train now?`, a, b, "the first cubes", `the ${b} more`, withPic ? { pic: train2(rnd, a, b), ...NO_VOICE } : NO_VOICE);
}
/** "Which picture shows 3 + 4?" (sum pictures; never the same parts the other way round). */
function modelPick(rnd: Rnd, level: Level, a: number, b: number, t: Thing): Question {
  const N = NOUN[t], lab = (x: number, y: number) => `${of(x, N)} and ${of(y, N)}`;
  const opts: Opt[] = [{ label: lab(a, b), pic: sumPic(t, a, b), ok: true, why: `It shows ${a} and ${b}: ${a} + ${b}.` }];
  for (const [x, y] of shuffled(rnd, [[a + 1, b], [a, b + 1], [a - 1, b], [a, b - 1], [a + 1, b - 1], [a - 1, b + 1], [a + 2, b], [a, b + 2], [a + 1, b + 1]] as [number, number][])) {
    if (opts.length === 4) break;
    if (x < 1 || y < 1 || x > 5 || y > 5 || (x === b && y === a) || opts.some((o) => o.label === lab(x, y))) continue;
    opts.push({ label: lab(x, y), pic: sumPic(t, x, y), ok: false, why: `It shows ${x} and ${y}: that is ${x} + ${y}, not ${a} + ${b}.` });
  }
  return pickOne(rnd, level, `Which picture shows ${a} + ${b}?`, opts);
}
/** "7 cubes: 4 are red. How many are blue?" (a train taken apart in two colours). */
function takeApart(rnd: Rnd, level: Level, a: number, b: number): Question {
  const [c, d] = ["red", "blue"] as CubeColour[], n = a + b, opts = four(rnd, b, 0, 10); // always red and blue: one voice clip per pair of numbers
  return make(level, `This train has ${n} cubes. ${a} ${isAre(a)} ${c}. How many are ${d}?`, String(b), opts.filter((o) => o !== b).map((o) => [String(o),
    o === n ? `${n} is all the cubes. Count only the ${d} ones.` : o === a ? `${a} is the ${c} cubes. Count the ${d} ones.` : `${a} and ${o} make ${a + o}, not ${n}.`]),
  `${b}. ${a} ${c} and ${b} ${d} make ${n}: ${a} + ${b} = ${n}.`, { pic: { kind: "cubes", towers: [[...many(a, c), ...many(b, d)] as CubeColour[]], across: true, slots: 10 } });
}

const ADD = (to: number): IntroPart => ({ heading: "Adding", text: `To add, put two groups together and count them all. Start from the first group and count on: the last number you say is the sum. The sums here go up to ${to}.` });
const SENT: IntroPart = { heading: "Addition sentences", text: "An addition sentence shows adding with numbers: 12 + 3 = 15 says that 12 and 3 make 15. The + means put together; the = means makes." };
const STORY: IntroPart = { heading: "Word problems", text: "In a story, find the two groups: what there was at first and what was added, or the two groups put together. Add them to find how many in all." };
const PARTS: IntroPart = { heading: "Taking apart", text: "A number can be taken apart into two parts. The two parts added together make the number again. To find a missing part, count on from the part you know." };
const exAdd = ex("Six apples and five more: count on from six, seven, eight, nine, ten, eleven. 6 + 5 = **11**.");
const LV: Level[] = ["easy", "easy", "medium", "medium", "hard", "hard"];
/** Two parts whose sum grows with the level: easy up to 6, medium 4 to 8, hard 6 to 10 (in "up to 5" chapters: 2–3, 3–4, 4–5);
 * `five`: each part at most 5 (pictures of two groups). */
function lp(rnd: Rnd, i: number, max: 5 | 10 = 10, five = false): [number, number] {
  const [lo, hi] = max === 5 ? [[2, 3], [3, 4], [4, 5]][Math.floor(i / 2)] : [[2, 6], [4, 8], [6, 10]][Math.floor(i / 2)];
  for (;;) { const [x, y] = parts(rnd, lo, hi); if (x + y >= lo && (!five || (x <= 5 && y <= 5))) return [x, y]; }
}
const six = <T>(f: (i: number, level: Level) => T): T[] => LV.map((level, i) => f(i, level));
const THINGS4: Thing[] = ["coin", "mooncake", "star", "heart"];
/** The things a story with a picture tells of (each has its picture). */
const STORY_PICS: Thing[] = ["coin", "mooncake", "lantern"];
const T6 = {
  cubes: (max: 5 | 10) => (rnd: Rnd): Question[] => six((i, level) => {
    const [a, b] = lp(rnd, i, max);
    if (i < 2) return addQ(rnd, level, "How many cubes are there in all?", a, b, "the first cubes", "the other cubes", { pic: train2(rnd, a, b) });
    if (i === 2) return addQ(rnd, level, `Put together ${of(a, NOUN.cube)} and ${of(b, NOUN.cube)}. How many cubes is that?`, a, b, `the ${a}`, `the ${b}`, { pic: train2(rnd, a, b) });
    if (i === 3) return sumBlank(rnd, level, a, b, train2(rnd, a, b));
    return i === 4 ? sentencePick(rnd, level, "Which addition sentence matches the cubes?", a, b, { pic: train2(rnd, a, b) }) : sumBlank(rnd, level, a, b);
  }),
  trainWords: (max: 5 | 10) => (rnd: Rnd): Question[] => six((i, level) => trainStory(rnd, level, ...lp(rnd, i, max), i < 3)),
  takeApart: (rnd: Rnd): Question[] => six((i, level) => {
    const [a, b] = lp(rnd, i);
    return i < 2 ? takeApart(rnd, level, a, b) : i === 2 ? partOf(rnd, level, a + b, a) : i === 3 ? addendBlank(rnd, level, a, a + b, train2(rnd, a, b)) : i === 4 ? addendBlank(rnd, level, a, a + b) : pairMakes(rnd, level, a + b);
  }),
  pictures: (rnd: Rnd): Question[] => { const ts = shuffled(rnd, THINGS4); return six((i, level) => { const [a, b] = lp(rnd, i, 10, true), t = ts[i % 4];
    return i === 2 || i === 3 || i === 4 ? sumBlank(rnd, level, a, b, sumPic(t, a, b)) : addQ(rnd, level, `How many ${NOUN[t][1]} are there in all?`, a, b, "the first group", "the second group", { pic: sumPic(t, a, b) }); }); },
  cubesAdd: (rnd: Rnd): Question[] => six((i, level) => { const [a, b] = lp(rnd, i);
    return i === 3 ? addQ(rnd, level, "How many cubes are there in all?", a, b, "the first cubes", "the other cubes", { pic: train2(rnd, a, b) }) : sumBlank(rnd, level, a, b, i < 4 ? train2(rnd, a, b) : undefined); }),
  sentencePictures: (rnd: Rnd): Question[] => { const ts = shuffled(rnd, THINGS4); return six((i, level) => { const [a, b] = lp(rnd, i, 10, true);
    return i % 3 === 1 ? sumBlank(rnd, level, a, b, sumPic(ts[i % 4], a, b)) : sentencePick(rnd, level, "Which addition sentence matches the picture?", a, b, { pic: sumPic(ts[i % 4], a, b) }); }); },
  trainSentences: (rnd: Rnd): Question[] => six((i, level) => { const [a, b] = lp(rnd, i);
    return i === 3 || i === 5 ? sumBlank(rnd, level, a, b, train2(rnd, a, b)) : sentencePick(rnd, level, "Which addition sentence matches the cubes?", a, b, { pic: train2(rnd, a, b) }); }),
  modelShows: (rnd: Rnd): Question[] => six((i, level) => { const [a, b] = lp(rnd, i, 10, true), [c, d] = shuffled(rnd, THINGS4);
    return sentencePick(rnd, level, "What does the model show? Choose the addition sentence.", a, b, { pic: i % 2 ? { kind: "frame", cells: [...many(a, c), ...many(b, d), ...many(10 - a - b, null)] } : sumPic(c, a, b) }); }),
  words: (rnd: Rnd): Question[] => six((i, level) => wordsToSentence(rnd, level, ...lp(rnd, i), (i % 2) as 0 | 1)),
  takeApartSentences: (rnd: Rnd): Question[] => six((i, level) => { const [a, b] = lp(rnd, i);
    return i === 0 || i === 3 ? sentencePick(rnd, level, "Which addition sentence shows how the train is taken apart?", a, b, { pic: train2(rnd, a, b) })
      : i === 1 ? takeApart(rnd, level, a, b) : i === 5 ? wayPick(rnd, level, a + b) : addendBlank(rnd, level, a, a + b); }),
  storyPictures: (rnd: Rnd): Question[] => six((i, level) => { const [a, b] = lp(rnd, i, 10, true), t = pick(rnd, STORY_PICS); return i % 3 === 1 ? storySentence(rnd, level, addToStory(rnd, a, b, t), a, b, { pic: sumPic(t, a, b) }) : storyQ(rnd, level, addToStory(rnd, a, b, t), a, b, { pic: sumPic(t, a, b) }); }),
  storySentencePictures: (rnd: Rnd): Question[] => six((i, level) => { const [a, b] = lp(rnd, i, 10, true), t = pick(rnd, STORY_PICS); return i % 3 === 1 ? storyQ(rnd, level, addToStory(rnd, a, b, t), a, b, { pic: sumPic(t, a, b) }) : storySentence(rnd, level, addToStory(rnd, a, b, t), a, b, { pic: sumPic(t, a, b) }); }),
  addTo: (rnd: Rnd): Question[] => six((i, level) => { const [a, b] = lp(rnd, i); return i % 3 === 1 ? storySentence(rnd, level, addToStory(rnd, a, b), a, b) : storyQ(rnd, level, addToStory(rnd, a, b), a, b); }),
  putTogether: (rnd: Rnd): Question[] => six((i, level) => { const [a, b] = lp(rnd, i); return i % 3 === 1 ? storySentence(rnd, level, putTogetherStory(rnd, a, b), a, b) : storyQ(rnd, level, putTogetherStory(rnd, a, b), a, b); }),
  ways: (rnd: Rnd): Question[] => six((i, level) => { const [a, b] = lp(rnd, i); return i % 2 ? addendBlank(rnd, level, a, a + b) : wayPick(rnd, level, Math.max(3, a + b)); }),
  differentWays: (rnd: Rnd): Question[] => six((i, level) => { const [a, b] = lp(rnd, i); return i % 3 === 0 ? pairMakes(rnd, level, Math.max(3, a + b)) : i % 3 === 1 ? wayPick(rnd, level, Math.max(3, a + b)) : addendBlank(rnd, level, a, a + b); }),
  addTwo: (rnd: Rnd): Question[] => six((i, level) => { const [a, b] = lp(rnd, i); return i % 3 === 2 ? addendBlank(rnd, level, a, a + b) : sumBlank(rnd, level, a, b); }),
  trainProblems: (rnd: Rnd): Question[] => six((i, level) => trainStory(rnd, level, ...lp(rnd, i), i < 4)),
  modelWrite: (rnd: Rnd): Question[] => six((i, level) => { const [a, b] = lp(rnd, i);
    return i % 2 ? storyQ(rnd, level, putTogetherStory(rnd, a, b), a, b) : storySentence(rnd, level, i === 4 ? putTogetherStory(rnd, a, b) : addToStory(rnd, a, b), a, b); }),
  whichModel: (rnd: Rnd): Question[] => six((i, level) => { const [lo, hi] = [[1, 2], [2, 3], [3, 4]][Math.floor(i / 2)]; const [a, b, t] = [int(rnd, lo, hi), int(rnd, lo, hi), pick(rnd, THINGS4)]; return i % 3 === 1 ? sumBlank(rnd, level, a, b, sumPic(t, a, b)) : modelPick(rnd, level, a, b, t); }),
  wordProblems: (rnd: Rnd): Question[] => six((i, level) => { const [a, b] = lp(rnd, i); return storyQ(rnd, level, i % 2 ? putTogetherStory(rnd, a, b) : addToStory(rnd, a, b), a, b); }),
};
const I6 = {
  cubes: (to: number) => [ADD(to), { heading: "Cube trains", text: "A train of two colours shows two groups put together. Count the cubes of one colour, then count on with the other colour." }, SENT, exAdd],
  trainWords: (to: number) => [ADD(to), STORY, { heading: "Cube trains", text: "A cube train can show a story: the first cubes are what there was, the cubes added are the more. Count them all." }, exAdd],
  takeApart: [PARTS, SENT, { heading: "Which pair makes it?", text: "Add each pair by counting on: the pair that ends on the number makes it." }, ex("Twelve is 10 and ___: count on from ten, eleven, twelve. That is 2 numbers, so the part is **2**.")],
  pictures: [ADD(10), SENT, exAdd],
  sentences: [ADD(10), SENT, { heading: "Matching a sentence", text: "The numbers in the sentence must be the two groups of the picture, and the number after = must be what they make together." }, exAdd],
  words: [SENT, { heading: "Words and numbers", text: "Plus is written +, equals is written =, and each number word has its number: three is 3. \"Twelve and three make fifteen\" is also 12 + 3 = 15." }, ex("Six plus five equals eleven: **6 + 5 = 11**.")],
  stories: [ADD(10), STORY, SENT, exAdd],
  ways: [{ heading: "Ways to make a number", text: "A number can be made in many ways: different pairs of numbers add up to it. Count on from the first number of a pair to see what it makes." }, PARTS, ex("Twelve: 6 + 6, 10 + 2 and 7 + 5 all make **12**.")],
  addTwo: [ADD(10), SENT, exAdd],
  model: [ADD(10), STORY, SENT, { heading: "Which model matches?", text: "A picture that shows 12 + 3 has 12 things in its first group and 3 in its second group." }, exAdd],
};

// ==== Topic 7: Understand Subtraction ====
const MINUS = "−";
const awayPic = (t: Thing, n: number, k: number): CountPic => ({ kind: "away", t, n, k });
const trainOff = (rnd: Rnd, n: number, k: number): CountPic => ({ kind: "trainAway", n, k, colour: pick(rnd, CUBES) });
/** Count back from n, k steps: "six, five, four". */
const countBack = (n: number, k: number) => Array.from({ length: k }, (_, i) => W(n - i - 1)).join(", ");
/** n take away k: the answer and a correction for each wrong one. `wholeIs` / `awayIs` name n and k in the question's words. */
function subQ(rnd: Rnd, level: Level, question: string, n: number, k: number, wholeIs: string, awayIs: string, extra: Partial<Question> = {}, hi = 10): Question {
  const r = n - k, opts = four(rnd, r, 0, hi), back = `count back from ${n}, ${countBack(n, k)}`;
  return make(level, question, String(r), opts.filter((o) => o !== r).map((o) => [String(o),
    o === n ? `${n} is ${wholeIs}. Take away ${k}: ${back}.` : o === k ? `${k} is ${awayIs}. Find how many are left: ${back}.`
      : o === n + k ? `You added. Taking away leaves fewer: ${back}.` : o === r + 1 ? `${o} is one too many: ${n} was said as the first count. Start with the number before it: ${back}.`
      : o === r - 1 ? `${o} is one too few: one number too many was said. Say one number for each of the ${k}: ${back}.`
      : `${n} take away ${k} leaves ${r}, not ${o}: that is ${Math.abs(o - r)} too ${o > r ? "many" : "few"}. Say one number for each of the ${k}: ${back}.`]),
  `${r}. ${n} take away ${k} leaves ${r}: ${back}.`, extra);
}
/** "7 − 3 = ___" */
const diffBlank = (rnd: Rnd, level: Level, n: number, k: number, pic?: CountPic, hi = 10) =>
  subQ(rnd, level, `${n} ${MINUS} ${k} = ___`, n, k, "the number you start with", "the number you take away", pic ? { pic } : {}, hi);
/** "7 − ___ = 4" */
function partBlank(rnd: Rnd, level: Level, n: number, k: number): Question {
  const r = n - k, opts = four(rnd, k, 0, Math.max(n, 3));
  return make(level, `${n} ${MINUS} ___ = ${r}`, String(k), opts.filter((o) => o !== k).map((o) => [String(o),
    o > n ? `There are only ${n}: you cannot take away ${o}.` : o === n ? `Taking away all ${n} leaves 0, not ${r}.` : `${n} ${MINUS} ${o} = ${n - o}, not ${r}.`]),
  `${k}. ${n} ${MINUS} ${k} = ${r}: count back from ${n} to ${r}, ${countBack(n, k)}: that is ${k} ${k === 1 ? "number" : "numbers"}.`, { shuffle: true });
}
/** "___ − 3 = 4" */
function wholeBlank(rnd: Rnd, level: Level, n: number, k: number, hi = 10): Question {
  const r = n - k, opts = four(rnd, n, 0, hi);
  return make(level, `___ ${MINUS} ${k} = ${r}`, String(n), opts.filter((o) => o !== n).map((o) => [String(o),
    o < k ? `You cannot take away ${k} from ${o}.` : `${o} ${MINUS} ${k} = ${o - k}, not ${r}.`]),
  `${n}. ${n} ${MINUS} ${k} = ${r}, because ${r} and ${k} make ${n}.`, { shuffle: true });
}
/** "Which subtraction sentence matches …?": one true sentence with the picture's (or story's) n and k. */
function sentencePickSub(rnd: Rnd, level: Level, question: string, n: number, k: number, extra: Partial<Question> = {}, shows = "the picture shows", hi = 10): Question {
  const r = n - k, right = `${n} ${MINUS} ${k} = ${r}`, seen = new Set([right]), wrong: [string, string][] = [];
  const tries: [number, number, number][] = shuffled(rnd, [[n, k, r + 1], [n, k, r - 1], [n + 1, k, r + 1], [n, k + 1, r - 1], [n - 1, k, r - 1], [n, k - 1, r + 1], [n + 1, k, r], [n, k + 1, r], [n, r, k], [n - 1, k - 1, r]]);
  for (const [x, y, z] of tries) {
    const t = `${x} ${MINUS} ${y} = ${z}`;
    if (wrong.length === 3 || y < 1 || z < 0 || y > x || x > hi || seen.has(t)) continue;
    seen.add(t);
    wrong.push([t, x - y !== z ? `${x} take away ${y} leaves ${x - y}, not ${z}.` : `${t} is true, but ${shows} ${n} take away ${k}.`]);
  }
  return make(level, question, right, wrong, `${right}. ${cap(shows)} ${n} take away ${k}, and that leaves ${r}.`, extra);
}
/** "Which subtraction makes 4?" */
function waySub(rnd: Rnd, level: Level, r: number, hi = 10): Question {
  const n = int(rnd, r + 1, hi), right = `${n} ${MINUS} ${n - r}`, bad = new Set<string>();
  while (bad.size < 3) { const x = int(rnd, 2, hi), y = int(rnd, 1, x - 1); if (x - y !== r && (hi === 10 || Math.abs(x - y - r) <= 3)) bad.add(`${x} ${MINUS} ${y}`); }
  return make(level, `Which subtraction makes ${r}?`, right, [...bad].map((p) => { const [x, y] = p.split(` ${MINUS} `).map(Number); return [p, `${p} leaves ${x - y}, not ${r}.`]; }),
    `${right}. ${n} take away ${n - r} leaves ${r}.`);
}
/** "Seven minus three equals four." → "7 − 3 = 4" */
function wordsToSub(rnd: Rnd, level: Level, n: number, k: number, form: 0 | 1): Question {
  const r = n - k, words = form ? `${cap(W(n))} take away ${W(k)} is ${W(r)}.` : `${cap(W(n))} minus ${W(k)} equals ${W(r)}.`;
  const right = `${n} ${MINUS} ${k} = ${r}`, S = (x: number, y: number, z: number) => `${x} ${MINUS} ${y} = ${z}`;
  const cand: [string, string][] = shuffled(rnd, [
    [S(n, k, r + 1), `The words end with ${W(r)}: ${r}.`], [S(n, k, r - 1), `The words end with ${W(r)}: ${r}.`],
    [S(n, k + 1, r - 1), `The words take away ${W(k)}, not ${W(k + 1)}.`], [S(n, k - 1, r + 1), `The words take away ${W(k)}, not ${W(k - 1)}.`],
    [S(n + 1, k, r + 1), `The words start with ${W(n)}, not ${W(n + 1)}.`], [S(n - 1, k, r - 1), `The words start with ${W(n)}, not ${W(n - 1)}.`],
    [`${r} + ${k} = ${n}`, "That is an addition sentence. The words take away: use the minus sign."],
  ] as [string, string][]).filter(([t]) => t !== right && !(t.match(/\d+/g) ?? []).some((x) => Number(x) > 10) && !/(^|\s)-|−\s0\s/.test(t) && !/= -/.test(t));
  const valid = cand.filter(([t]) => { const [x, y, z] = (t.match(/\d+/g) ?? []).map(Number); return t.includes("+") || (y >= 1 && y <= x && z >= 0); });
  return make(level, `Which subtraction sentence says this? ${words}`, right, valid.filter(([t], i) => valid.findIndex(([u]) => u === t) === i).slice(0, 3), `${right}. ${words.replace(/\.$/, "")}: ${right}.`);
}
/** "There are 8 lanterns. 3 are red. How many are yellow?" (two colours on two strings; always red and yellow: one voice clip per pair of numbers). */
function apartLanterns(rnd: Rnd, level: Level, n: number, k: number): Question {
  const r = n - k, all = shuffled(rnd, [...many(k, "red"), ...many(r, "yellow")] as LanternColour[]), rows = n > 5 ? [all.slice(0, Math.ceil(n / 2)), all.slice(Math.ceil(n / 2))] : [all];
  const opts = four(rnd, r, 0, 10);
  return make(level, `There are ${n} lanterns. ${k} ${isAre(k)} red. How many are yellow?`, String(r), opts.filter((o) => o !== r).map((o) => [String(o),
    o === n ? `${n} is all the lanterns. Count only the yellow ones.` : o === k ? `${k} ${isAre(k)} the red ${k === 1 ? "one" : "ones"}. Count the yellow ones.` : `${k} and ${o} make ${k + o}, not ${n}.`]),
  `${r}. ${k} red and ${r} yellow make ${n}: ${n} ${MINUS} ${k} = ${r}.`, { pic: { kind: "strings", rows } });
}
/** Take-from and take-apart stories (no voice; a story with a picture tells of the things it shows). */
function takeFromStory(rnd: Rnd, n: number, k: number, t?: Thing): Story {
  const [N, M] = shuffled(rnd, NAMES), [one, th] = t ? NOUN[t] : pick(rnd, STORY_THINGS), it = (x: number) => (x === 1 ? one : th);
  const forms: Story[] = [
    { q: `${N} has ${n} ${it(n)}. ${N} gives ${k} to ${M}. How many ${th} does ${N} have now?`, first: `how many ${N} had`, second: `how many ${N} gave away` },
    { q: `There are ${n} ${th} on the table. ${N} takes ${k}. How many ${th} are on the table now?`, first: "how many were on the table", second: `how many ${N} took` },
  ];
  if (!t || t === "lantern") forms.push({ q: `There are ${n} lanterns on a string. ${k} ${k === 1 ? "blows" : "blow"} away in the wind. How many lanterns are on the string now?`, first: "how many there were", second: "how many blew away" });
  return pick(rnd, t && t !== "lantern" ? forms.slice(0, 2) : t === "lantern" ? forms.slice(1) : forms);
}
function takeApartStory(rnd: Rnd, n: number, k: number): Story {
  const N = pick(rnd, NAMES), [, th] = pick(rnd, STORY_THINGS);
  return pick(rnd, [
    { q: `There are ${n} lanterns. ${k} ${isAre(k)} red and the rest are yellow. How many are yellow?`, first: "all the lanterns", second: "the red ones" },
    { q: `${N} has ${n} ${th}. ${k} ${isAre(k)} big and the rest are small. How many are small?`, first: `all ${N}'s ${th}`, second: "the big ones" },
  ]);
}
const storySub = (rnd: Rnd, level: Level, st: Story, n: number, k: number, extra: Partial<Question> = {}, hi = 10) => subQ(rnd, level, st.q, n, k, st.first, st.second, { ...extra, ...NO_VOICE }, hi);
const storySentenceSub = (rnd: Rnd, level: Level, st: Story, n: number, k: number, extra: Partial<Question> = {}, hi = 10) =>
  sentencePickSub(rnd, level, `${st.q.replace(/ How many .*$/, "")} Which subtraction sentence matches the story?`, n, k, { ...extra, ...NO_VOICE }, "the story has", hi);
function trainStorySub(rnd: Rnd, level: Level, n: number, k: number, withPic: boolean): Question {
  const N = pick(rnd, NAMES);
  return subQ(rnd, level, `${N} has a train of ${n} cubes. ${N} takes off ${k}. How many cubes are in the train now?`, n, k, "the cubes the train had", "the cubes taken off", withPic ? { pic: trainOff(rnd, n, k), ...NO_VOICE } : NO_VOICE);
}
/** "Which picture shows 7 − 3?" (things with some crossed out). */
function modelPickSub(rnd: Rnd, level: Level, n: number, k: number, t: Thing): Question {
  const lab = (x: number, y: number) => `${of(x, NOUN[t])} with ${y} crossed out`;
  const opts: Opt[] = [{ label: lab(n, k), pic: awayPic(t, n, k), ok: true, why: `It shows ${n} with ${k} crossed out: ${n} ${MINUS} ${k}.` }];
  for (const [x, y] of shuffled(rnd, [[n + 1, k], [n, k + 1], [n - 1, k], [n, k - 1], [n, n - k], [n + 1, k + 1], [n - 1, k - 1], [n + 2, k]] as [number, number][])) {
    if (opts.length === 4) break;
    if (y < 1 || y >= x || x > 10 || opts.some((o) => o.label === lab(x, y))) continue;
    opts.push({ label: lab(x, y), pic: awayPic(t, x, y), ok: false, why: `It shows ${x} with ${y} crossed out: ${x} ${MINUS} ${y}, not ${n} ${MINUS} ${k}.` });
  }
  return pickOne(rnd, level, `Which picture shows ${n} ${MINUS} ${k}?`, opts);
}

/** Two numbers to take away: n (5 to 10 by level, or 2 to 5) and k (1 to n − 1). */
const sk = (rnd: Rnd, i: number, max: 5 | 10 = 10): [number, number] => { const [r, k] = lp(rnd, i, max); return [r + k, k]; };
const T7 = {
  lanternsAway: (rnd: Rnd): Question[] => six((i, level) => { const [n, k] = sk(rnd, i, 5);
    return i < 3 ? subQ(rnd, level, "How many lanterns are left?", n, k, "all the lanterns", "the lanterns crossed out", { pic: awayPic("lantern", n, k) })
      : i === 3 ? diffBlank(rnd, level, n, k, awayPic("lantern", n, k)) : i === 4 ? sentencePickSub(rnd, level, "Which subtraction sentence matches the picture?", n, k, { pic: awayPic("lantern", n, k) }) : diffBlank(rnd, level, n, k); }),
  lanternsApart: (rnd: Rnd): Question[] => six((i, level) => { const [n, k] = sk(rnd, i); return i < 3 ? apartLanterns(rnd, level, n, k) : i === 3 ? partOf(rnd, level, n, k) : i === 4 ? partBlank(rnd, level, n, k) : apartLanterns(rnd, level, n, k); }),
  cubesAway: (max: 5 | 10) => (rnd: Rnd): Question[] => six((i, level) => { const [n, k] = sk(rnd, i, max);
    return i < 2 ? subQ(rnd, level, "How many cubes are left in the train?", n, k, "all the cubes", "the cubes taken off", { pic: trainOff(rnd, n, k) })
      : i < 4 ? diffBlank(rnd, level, n, k, trainOff(rnd, n, k)) : i === 4 ? sentencePickSub(rnd, level, "Which subtraction sentence matches the cubes?", n, k, { pic: trainOff(rnd, n, k) }, "the cubes show") : diffBlank(rnd, level, n, k); }),
  apartWays: (rnd: Rnd): Question[] => six((i, level) => { const [n, k] = sk(rnd, i);
    return i < 2 ? takeApart(rnd, level, n - k, k) : i === 2 || i === 5 ? partBlank(rnd, level, n, k) : i === 3 ? partOf(rnd, level, n, k) : waySub(rnd, level, n - k); }),
  pictures: (rnd: Rnd): Question[] => { const ts = shuffled(rnd, THINGS4); return six((i, level) => { const [n, k] = sk(rnd, i), t = ts[i % 4];
    return i < 2 ? subQ(rnd, level, `How many ${NOUN[t][1]} are left?`, n, k, `all the ${NOUN[t][1]}`, `the ${NOUN[t][1]} crossed out`, { pic: awayPic(t, n, k) }) : diffBlank(rnd, level, n, k, i < 5 ? awayPic(t, n, k) : undefined); }); },
  cubes: (rnd: Rnd): Question[] => six((i, level) => { const [n, k] = sk(rnd, i); return i === 2 ? subQ(rnd, level, "How many cubes are left in the train?", n, k, "all the cubes", "the cubes taken off", { pic: trainOff(rnd, n, k) }) : diffBlank(rnd, level, n, k, i < 5 ? trainOff(rnd, n, k) : undefined); }),
  sentencePictures: (rnd: Rnd): Question[] => { const ts = shuffled(rnd, THINGS4); return six((i, level) => { const [n, k] = sk(rnd, i); return i % 3 === 1 ? diffBlank(rnd, level, n, k, awayPic(ts[i % 4], n, k)) : sentencePickSub(rnd, level, "Which subtraction sentence matches the picture?", n, k, { pic: awayPic(ts[i % 4], n, k) }); }); },
  modelShows: (rnd: Rnd): Question[] => six((i, level) => { const [n, k] = sk(rnd, i);
    return sentencePickSub(rnd, level, "What does the model show? Choose the subtraction sentence.", n, k, { pic: i % 2 ? trainOff(rnd, n, k) : awayPic(pick(rnd, THINGS4), n, k) }, "the model shows"); }),
  words: (rnd: Rnd): Question[] => six((i, level) => wordsToSub(rnd, level, ...sk(rnd, i), (i % 2) as 0 | 1)),
  storyPictures: (rnd: Rnd): Question[] => six((i, level) => { const [n, k] = sk(rnd, i), t = pick(rnd, STORY_PICS); return i % 3 === 1 ? storySentenceSub(rnd, level, takeFromStory(rnd, n, k, t), n, k, { pic: awayPic(t, n, k) }) : storySub(rnd, level, takeFromStory(rnd, n, k, t), n, k, { pic: awayPic(t, n, k) }); }),
  trainProblems: (rnd: Rnd): Question[] => six((i, level) => trainStorySub(rnd, level, ...sk(rnd, i), i < 4)),
  takeFrom: (rnd: Rnd): Question[] => six((i, level) => { const [n, k] = sk(rnd, i); return i % 3 === 1 ? storySentenceSub(rnd, level, takeFromStory(rnd, n, k), n, k) : storySub(rnd, level, takeFromStory(rnd, n, k), n, k); }),
  storySentencePictures: (rnd: Rnd): Question[] => six((i, level) => { const [n, k] = sk(rnd, i), t = pick(rnd, STORY_PICS); return i % 3 === 1 ? storySub(rnd, level, takeFromStory(rnd, n, k, t), n, k, { pic: awayPic(t, n, k) }) : storySentenceSub(rnd, level, takeFromStory(rnd, n, k, t), n, k, { pic: awayPic(t, n, k) }); }),
  takeApart: (rnd: Rnd): Question[] => six((i, level) => { const [n, k] = sk(rnd, i); return i % 3 === 1 ? storySentenceSub(rnd, level, takeApartStory(rnd, n, k), n, k) : storySub(rnd, level, takeApartStory(rnd, n, k), n, k); }),
  complete: (rnd: Rnd): Question[] => six((i, level) => { const [n, k] = sk(rnd, i); return i % 3 === 0 ? diffBlank(rnd, level, n, k) : i % 3 === 1 ? partBlank(rnd, level, n, k) : wholeBlank(rnd, level, n, k); }),
  ways: (rnd: Rnd): Question[] => six((i, level) => { const [n, k] = sk(rnd, i); return i % 2 ? partBlank(rnd, level, n, k) : waySub(rnd, level, n - k); }),
  make: (rnd: Rnd): Question[] => six((i, level) => { const [n, k] = sk(rnd, i); return i % 3 === 0 ? wholeBlank(rnd, level, n, k) : i % 3 === 1 ? waySub(rnd, level, n - k) : partBlank(rnd, level, n, k); }),
  subtract: (rnd: Rnd): Question[] => six((i, level) => { const [n, k] = sk(rnd, i); return i % 3 === 2 ? partBlank(rnd, level, n, k) : diffBlank(rnd, level, n, k); }),
  modelWrite: (rnd: Rnd): Question[] => six((i, level) => { const [n, k] = sk(rnd, i), st = i < 3 ? takeFromStory(rnd, n, k) : takeApartStory(rnd, n, k); return i % 2 ? storySub(rnd, level, st, n, k) : storySentenceSub(rnd, level, st, n, k); }),
  fromApart: (rnd: Rnd): Question[] => six((i, level) => { const [n, k] = sk(rnd, i); return storySub(rnd, level, i % 2 ? takeApartStory(rnd, n, k) : takeFromStory(rnd, n, k), n, k); }),
  whichModel: (rnd: Rnd): Question[] => six((i, level) => { const [n, k] = sk(rnd, i), t = pick(rnd, THINGS4); return i % 3 === 1 ? diffBlank(rnd, level, n, k, awayPic(t, n, k)) : modelPickSub(rnd, level, n, k, t); }),
};
const SUB: IntroPart = { heading: "Taking away", text: "To subtract, start with all the things and take some away. Count back from the number you start with, once for each thing taken away: the last number you say is how many are left." };
const SUBSENT: IntroPart = { heading: "Subtraction sentences", text: "A subtraction sentence shows taking away with numbers: the − means take away, and the = means leaves. A sentence that adds uses + instead." };
const CROSS: IntroPart = { heading: "In the pictures", text: "A thing crossed out with an X has been taken away. Cubes set apart after the arrow have been taken off the train." };
const APART: IntroPart = { heading: "Taking apart", text: "When a group has two kinds, take away the kind you know: what is left is the other kind." };
const STORY7: IntroPart = { heading: "Word problems", text: "In a story, find how many there were at first and how many were taken away or given away. Take them away to find how many are left. When a group has two kinds, take away the kind you know." };
const exSub = ex("Twelve birds sit on a wire and 3 fly away: count back from twelve, eleven, ten, nine. 12 − 3 = **9**.");
const I7 = {
  away: [SUB, CROSS, SUBSENT, exSub],
  apart: [APART, SUB, { heading: "Parts of a number", text: "The two kinds together make the whole group: a number is two parts put together." }, ex("Twelve apples, 5 are red and the rest are green: 12 − 5 = **7** are green.")],
  sentences: [SUB, CROSS, SUBSENT, { heading: "Matching a sentence", text: "The first number is how many there were, the number after − is how many were taken away, and the number after = is how many are left." }, exSub],
  words: [SUBSENT, { heading: "Words and numbers", text: "Minus and take away are written −, equals is written =, and each number word has its number: seven is 7." }, ex("Twelve minus three equals nine: **12 − 3 = 9**.")],
  stories: [STORY7, SUB, SUBSENT, exSub],
  complete: [SUB, SUBSENT, { heading: "A missing number", text: "When the number taken away is missing, count back from the start to what is left. When the start is missing, add what is left and what was taken away." }, ex("12 − ___ = 9: count back from twelve to nine, eleven, ten, nine. That is **3** numbers.")],
  model: [SUB, CROSS, { heading: "Which model matches?", text: "A picture that shows 12 − 3 has 12 things, and 3 of them are crossed out." }, exSub],
};

// ==== Topic 8: More Addition and Subtraction ====
/** A split of a whole number into two parts (each at least 1). */
const splitN = (rnd: Rnd, whole: number): [number, number] => { const a = int(rnd, 1, whole - 1); return [a, whole - a]; };
/** "Take apart N" chapters: easy takes apart a cube train or says "N is a and ___"; medium completes a + ___ = N or picks the
 * sentence of a train; hard picks a way to make N. `wholes`: the numbers of the chapter. */
const takeApartN = (wholes: number[]) => (rnd: Rnd): Question[] => six((i, level) => {
  const N = wholes[i % wholes.length], [a, b] = splitN(rnd, N);
  return [() => takeApart(rnd, level, a, b), () => partOf(rnd, level, N, a), () => addendBlank(rnd, level, a, N),
    () => sentencePick(rnd, level, "Which addition sentence shows how the train is taken apart?", a, b, { pic: train2(rnd, a, b) }),
    () => wayPick(rnd, level, N), () => pairMakes(rnd, level, N)][i]();
});
/** "3 + 4 = 7, so 7 − 4 = ___" / "7 − 3 = 4, so 4 + ___ = 7" (with the cube train of the two parts). */
function related(rnd: Rnd, level: Level, a: number, b: number, form: 0 | 1, withPic: boolean, hi = 10): Question {
  const s = a + b, opts = four(rnd, a, 0, hi);
  const question = form ? `${s} ${MINUS} ${a} = ${b}, so ${b} + ___ = ${s}` : `${a} + ${b} = ${s}, so ${s} ${MINUS} ${b} = ___`;
  return make(level, question, String(a), opts.filter((o) => o !== a).map((o) => [String(o),
    o === s ? `${s} is the whole. The parts are ${a} and ${b}.` : o === b ? `${b} is the other part. The two parts are ${a} and ${b}, and together they make ${s}.` : `${o} is not one of the parts: ${o} + ${b} = ${o + b}, not ${s}.`]),
  `${a}. ${a} and ${b} make ${s}, so ${form ? `${b} + ${a} = ${s}` : `${s} ${MINUS} ${b} = ${a}`}: the same three numbers.`, { shuffle: true, ...(withPic ? { pic: train2(rnd, a, b) } : {}) });
}
/** An addition or a subtraction (a story or a sentence) by turns. */
const mixed2 = (rnd: Rnd, i: number, level: Level, max: 5 | 10, kind: "sentence" | "story" | "picture") => {
  const add = i % 2 === 0;
  if (add) { const [a, b] = lp(rnd, i, max, kind === "picture");
    if (kind === "sentence") return sumBlank(rnd, level, a, b);
    if (kind === "story") return storyQ(rnd, level, i % 4 ? putTogetherStory(rnd, a, b) : addToStory(rnd, a, b), a, b);
    const t = pick(rnd, STORY_PICS); return storyQ(rnd, level, addToStory(rnd, a, b, t), a, b, { pic: sumPic(t, a, b) }); }
  const [n, k] = sk(rnd, i, max);
  if (kind === "sentence") return diffBlank(rnd, level, n, k);
  if (kind === "story") return storySub(rnd, level, i % 4 === 1 ? takeApartStory(rnd, n, k) : takeFromStory(rnd, n, k), n, k);
  const t = pick(rnd, STORY_PICS); return storySub(rnd, level, takeFromStory(rnd, n, k, t), n, k, { pic: awayPic(t, n, k) });
};
const T8 = {
  apart5: takeApartN([5]),
  apartTo5: takeApartN([3, 4, 5, 4, 5, 5]),
  make5: (rnd: Rnd): Question[] => six((i, level) => { const [a, b] = lp(rnd, i, 5); return i % 3 === 0 ? sumBlank(rnd, level, a, b) : i % 3 === 1 ? addendBlank(rnd, level, a, a + b) : wayPick(rnd, level, Math.max(3, a + b)); }),
  related: (rnd: Rnd): Question[] => six((i, level) => related(rnd, level, ...lp(rnd, i), (i % 2) as 0 | 1, i < 4)),
  storiesPictures: (rnd: Rnd): Question[] => six((i, level) => mixed2(rnd, i, level, 10, "picture")),
  stories: (rnd: Rnd): Question[] => six((i, level) => mixed2(rnd, i, level, 10, "story")),
  addSub10: (rnd: Rnd): Question[] => six((i, level) => mixed2(rnd, i, level, 10, "sentence")),
  addSub5: (rnd: Rnd): Question[] => six((i, level) => mixed2(rnd, i, level, 5, "sentence")),
  add5: (rnd: Rnd): Question[] => six((i, level) => { const [a, b] = lp(rnd, i, 5); return i % 3 === 2 ? addendBlank(rnd, level, a, a + b) : sumBlank(rnd, level, a, b); }),
  sub5: (rnd: Rnd): Question[] => six((i, level) => { const [n, k] = sk(rnd, i, 5); return i % 3 === 2 ? partBlank(rnd, level, n, k) : diffBlank(rnd, level, n, k); }),
  completeAdd: (max: 5 | 10) => (rnd: Rnd): Question[] => six((i, level) => { const [a, b] = lp(rnd, i, max); return i === 5 ? partOf(rnd, level, a + b, a) : addendBlank(rnd, level, i % 2 ? b : a, a + b); }),
  completeSub5: (rnd: Rnd): Question[] => six((i, level) => { const [n, k] = sk(rnd, i, 5); return i % 2 ? wholeBlank(rnd, level, n, k) : partBlank(rnd, level, n, k); }),
  apart67: takeApartN([6, 7]),
  apart6: takeApartN([6]),
  apart7: takeApartN([7]),
  apart89: takeApartN([8, 9]),
  apartTo9: takeApartN([5, 6, 7, 8, 9, 9]),
  apart8: takeApartN([8]),
  apart9: takeApartN([9]),
  apart10Cubes: (rnd: Rnd): Question[] => six((i, level) => { const [a, b] = splitN(rnd, 10);
    return i < 2 ? takeApart(rnd, level, a, b) : i < 4 ? sentencePick(rnd, level, "Which addition sentence shows how the train is taken apart?", a, b, { pic: train2(rnd, a, b) }) : i === 4 ? partOf(rnd, level, 10, a) : addendBlank(rnd, level, a, 10, train2(rnd, a, b)); }),
  apart10: takeApartN([10]),
  make10: (rnd: Rnd): Question[] => six((i, level) => { const [a, b] = lp(rnd, i); return i % 3 === 0 ? sumBlank(rnd, level, a, b) : i % 3 === 1 ? addendBlank(rnd, level, a, a + b) : wayPick(rnd, level, Math.max(3, a + b)); }),
  frames10: (rnd: Rnd): Question[] => six((i, level) => { const n = i < 2 ? int(rnd, 6, 9) : i < 4 ? int(rnd, 3, 8) : int(rnd, 1, 9);
    return i === 1 || i === 3 ? emptyBoxes(rnd, level, pick(rnd, ["coin", "star", "mooncake"] as Thing[]), n) : fillTen(rnd, level, pick(rnd, ["lantern", "coin", "mooncake"] as Thing[]), n, i < 4, i >= 2); }),
  models10: (rnd: Rnd): Question[] => six((i, level) => { const a = i < 2 ? int(rnd, 6, 9) : i < 4 ? int(rnd, 3, 8) : int(rnd, 1, 9);
    return addendBlank(rnd, level, a, 10, i >= 4 ? undefined : ten(rnd, pick(rnd, ["lantern", "coin", "mooncake", "star"] as Thing[]), a, i >= 2)); }),
  complete10: (rnd: Rnd): Question[] => six((i, level) => { const a = i < 2 ? int(rnd, 6, 9) : i < 4 ? int(rnd, 3, 8) : int(rnd, 1, 9); return i >= 4 ? partOf(rnd, level, 10, a) : addendBlank(rnd, level, a, 10); }),
};
const FACTS: IntroPart = { heading: "Related facts", text: "Addition and subtraction use the same three numbers: two parts and the whole. If the parts make the whole, then the whole take away one part leaves the other part." };
const TEN: IntroPart = { heading: "Making 10", text: "Two parts that make 10 fill a ten frame: the full boxes are one part and the empty boxes are the other. To find the missing part, count on from the part you know until you reach ten." };
const exApart = ex("Twelve is 10 and 2, 9 and 3, or 6 and 6: these are **ways to take apart** twelve.");
const I8 = {
  apart: [PARTS, SENT, { heading: "Ways to make a number", text: "A number can be taken apart in many ways, and every pair of parts adds up to it again. Count on from one part to see what a pair makes." }, exApart],
  make: [ADD(10), SENT, { heading: "A missing part", text: "In 12 + ___ = 15, count on from 12 until you reach 15: how many numbers you count on is the missing part." }, ex("12 = 9 + ___: count on from nine, ten, eleven, twelve. That is **3** numbers.")],
  related: [FACTS, SENT, SUBSENT, ex("8 + 4 = 12, so 12 − 4 = **8** and 12 − 8 = 4.")],
  stories: [STORY, STORY7, { heading: "Add or subtract?", text: "If things are added or put together, add. If things are taken away, given away or are the other kind, subtract." }, exAdd],
  addSub: [ADD(10), SUB, { heading: "+ or −", text: "Look at the sign: + means put together, − means take away." }, exSub],
  complete: [SENT, SUBSENT, { heading: "A missing number", text: "Find the number that makes the sentence true: count on to find a missing part of an addition, count back to find what a subtraction leaves." }, ex("12 = 9 + ___: count on from nine to twelve, ten, eleven, twelve: **3**.")],
  ten: [TEN, SENT, TENF, ex("A box for 12 eggs holds 9: count on from nine to twelve, so **3** more fill it.")],
};

// ==== Topic 9: Count Numbers to 20 ====
/** A chapter's numbers: from lo to hi. */
type R9 = { lo: number; hi: number };
/** Two different numbers of a chapter for a level: easy the lower part, medium the middle, hard the top. */
function n9(rnd: Rnd, r: R9, level: Level): [number, number] {
  const span = r.hi - r.lo;
  if (span <= 1) return shuffled(rnd, [r.lo, r.hi]) as [number, number];
  const [a, b] = level === "easy" ? [r.lo, r.lo + Math.ceil(span / 2)] : level === "medium" ? [r.lo + Math.floor(span / 4), r.hi - Math.floor(span / 4)] : [r.hi - Math.ceil(span / 2), r.hi];
  return two(rnd, a, b);
}
/** The answers of a chapter: a little below and above its numbers (0 to 20). */
const opt9 = (r: R9): [number, number] => [Math.max(0, r.lo - 2), Math.min(20, r.hi + 2)];
/** Two ten frames: the top frame filled first, then the bottom one (`anyBoxes`: the things past ten in any of its boxes);
 * up to 10, one ten frame (`two`: two anyway, so the pictures of one question are the same size). */
const tens = (rnd: Rnd, t: Thing, n: number, anyBoxes = false, two = n > 10): CountPic => {
  if (!two) return ten(rnd, t, n);
  const top = Math.min(n, 10), rest = Math.max(0, n - 10), bottom: (Thing | null)[] = [...many(rest, t), ...many(10 - rest, null)];
  return { kind: "frame", cells: [...many(top, t), ...many(10 - top, null), ...(anyBoxes ? shuffled(rnd, bottom) : bottom)] };
};
/** Things in rows of 5: four rows (the pictures of one question are the same size), or (`fit`) only the rows needed. */
const rows20 = (t: Thing, n: number, fit = false): CountPic => card(Array.from({ length: fit ? Math.max(1, Math.ceil(n / 5)) : 4 }, (_, r) => many(Math.max(0, Math.min(5, n - 5 * r)), t)));
/** Things of two kinds mixed, in rows of 5. */
const mixedRows = (rnd: Rnd, list: Thing[]): CountPic => { const all = shuffled(rnd, list); return card(Array.from({ length: Math.max(2, Math.ceil(all.length / 5)) }, (_, r) => all.slice(5 * r, 5 * r + 5))); };
/** Two trains of cubes, one above the other: 10 and the rest (up to 10: one train; `both`: two rows anyway, so the pictures of one question are the same size). */
const trains = (rnd: Rnd, n: number, both = false): CountPic => { const [c, d] = shuffled(rnd, CUBES); return { kind: "cubes", towers: n > 10 || both ? [many(Math.min(n, 10), c), many(Math.max(0, n - 10), d)] : [many(n, c)], across: true, slots: 10 }; };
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
const chartPic = (hide: number[], mark: number[] = [], to = 20): CountPic => (to === 20 ? { kind: "chart", hide, mark } : { kind: "chart", hide, mark, to });
/** Where a number sits in its row of the chart (to 20: the words of Topic 9). */
const rowNote = (n: number, to: number, after: boolean) => (to === 20 ? (n === 11 ? (after ? ": it starts the second row" : "") : "") : after && n % 10 === 1 && n > 1 ? ": it starts the next row" : "");
function chartMissing(rnd: Rnd, level: Level, n: number, to = 20): Question {
  const opts = four(rnd, n, 1, to);
  return make(level, "Which number is missing from the chart?", String(n), opts.filter((o) => o !== n).map((o) => [String(o),
    `${o} is on the chart already. The empty box comes right after ${n - 1}${n < to ? ` and right before ${n + 1}` : ""}.`]),
  `${n}. When we count, ${W(n)} comes right after ${W(n - 1)}${rowNote(n, to, true)}.`, { pic: chartPic([n], [], to) });
}
function chartMissing2(rnd: Rnd, level: Level, a: number, b: number, to = 20): Question {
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
function chartNext(rnd: Rnd, level: Level, s: number, dir: "after" | "before", to = 20): Question {
  const n = dir === "after" ? s + 1 : s - 1, opts = four(rnd, n, 1, to);
  return make(level, `What number comes right ${dir} the shaded number?`, String(n), opts.filter((o) => o !== n).map((o) => [String(o),
    o === s ? `${s} is the shaded number itself. Look at the box right ${dir} it.` : `${o} is not right ${dir} ${s}. Count one step ${dir === "after" ? "on" : "back"} from ${s}.`]),
  `${n}. The shaded number is ${s}, and when we count, ${W(n)} comes right ${dir} ${W(s)}${to === 20 ? (s === 10 && dir === "after" ? ": it starts the second row" : s === 11 && dir === "before" ? ": it ends the first row" : "")
    : s % 10 === 0 && dir === "after" ? ": it starts the next row" : s % 10 === 1 && dir === "before" ? ": it ends the row above" : ""}.`, { pic: chartPic([], [s], to) });
}
function chartForward(rnd: Rnd, level: Level, s: number, k: number, to = 20): Question {
  const n = s + k, opts = four(rnd, n, 1, to);
  return make(level, `Start at the shaded number. Count forward ${k} more. Where do you stop?`, String(n), opts.filter((o) => o !== n).map((o) => [String(o),
    o === s ? `${s} is where you start. Count forward ${k} more: ${onFrom(s, k)}.` : o < n ? `You stopped too early. Say one number for each step: ${onFrom(s, k)}.` : `You went too far. Count forward only ${k}: ${onFrom(s, k)}.`]),
  `${n}. Start at ${s} and count forward ${k}: ${onFrom(s, k)}.`, { pic: chartPic([], [s], to) });
}
function chartNextTwo(rnd: Rnd, level: Level, s: number, to = 20): Question {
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
const FWD: IntroPart = { heading: "Counting forward", text: "To count forward, say one number for each step, one more each time. At the end of a row of the chart, go on at the start of the next row. To count back, say one less each time." };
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

// ==== Topic 10: Compose and Decompose Numbers 11 to 19 ====
/** Two ten frames with `top` things on the top frame and `bottom` on the bottom one (models of 10 + k). */
const framesTB = (rnd: Rnd, t: Thing, top: number, bottom: number, anyBoxes = false): CountPic => {
  const lower: (Thing | null)[] = [...many(bottom, t), ...many(10 - bottom, null)];
  return { kind: "frame", cells: [...many(top, t), ...many(10 - top, null), ...(anyBoxes ? shuffled(rnd, lower) : lower)] };
};
/** The model of a teen number n: two ten frames (the top one full) or two trains (10 and the rest). */
const model = (rnd: Rnd, n: number, kind: "frames" | "trains"): CountPic => (kind === "frames" ? tens(rnd, pick(rnd, ["coin", "mooncake", "star"] as Thing[]), n, rnd() < 0.5, true) : trains(rnd, n, true));
const MODEL = (kind: "frames" | "trains") => (kind === "frames" ? "the full ten frame" : "the train of 10");
/** An addition sentence: "10 + 4 = 14" (make) or "14 = 10 + 4" (take apart). */
type Form = "make" | "apart";
const sent = (form: Form, a: number, b: number, c: number) => (form === "make" ? `${a} + ${b} = ${c}` : `${c} = ${a} + ${b}`);
/** "10 + 4 = ___" (with its model, or not). */
function teenSum(rnd: Rnd, level: Level, k: number, pic?: CountPic): Question {
  const n = 10 + k, opts = four(rnd, n, 8, 20);
  return make(level, `10 + ${k} = ___`, String(n), opts.filter((o) => o !== n).map((o) => [String(o), o === 10 ? `10 is only the ten. Add the ${k} too: count on from ten, ${onFrom(10, k)}.`
    : o === n - 1 ? `${o} is one too few: ten was said again as the first count. Start with the next number: count on from ten, ${onFrom(10, k)}.` : o === n + 1 ? `${o} is one too many: say one number for each of the ${k}: count on from ten, ${onFrom(10, k)}.`
    : `10 and ${k} make ${n}: ${o} is ${Math.abs(o - n)} too ${o > n ? "many" : "few"}. Count on from ten, ${onFrom(10, k)}.`]), `${n}. Ten and ${k} more make ${n}: count on from ten, ${onFrom(10, k)}.`, pic ? { pic } : {});
}
/** "14 = 10 + ___" */
function apartBlank(rnd: Rnd, level: Level, k: number, pic?: CountPic): Question {
  const n = 10 + k, opts = four(rnd, k, 0, 10);
  return make(level, `${n} = 10 + ___`, String(k), opts.filter((o) => o !== k).map((o) => [String(o), o === 10 ? `10 is the ten. Find the ones that go with it: count on from ten to ${n}.` : `10 + ${o} = ${10 + o}, not ${n}.`]),
    `${k}. ${n} is ten and ${k} more: count on from ten to ${n}, ${onFrom(10, k)}. That is ${k} ${k === 1 ? "number" : "numbers"}.`, { shuffle: true, ...(pic ? { pic } : {}) });
}
/** "___ + 4 = 14" or "14 = ___ + 4": the missing ten (1 among the answers: the 1 of 14 stands for a ten). */
function tenBlank(_rnd: Rnd, level: Level, k: number, form: Form): Question {
  const n = 10 + k;
  return make(level, form === "make" ? `___ + ${k} = ${n}` : `${n} = ___ + ${k}`, "10", [1, 9, 11].map((o) => [String(o), o === 1 ? `1 + ${k} = ${1 + k}, not ${n}. The 1 in ${n} stands for a ten: 10.` : `${o} + ${k} = ${o + k}, not ${n}.`]),
    `10. ${n} is a ten and ${k} more: ${sent(form, 10, k, n)}.`, { shuffle: true });
}
/** "Which addition sentence makes 16?" / "Which addition sentence shows how to take apart 16?": one true sentence, three false. */
function teenSentence(rnd: Rnd, level: Level, k: number, form: Form): Question {
  const n = 10 + k, right = sent(form, 10, k, n);
  const cand: [number, number, number][] = [[10, k - 1, n], [10, k + 1, n], [1, k, n], [10, k, n + 1], [10, k, n - 1]];
  const wrong = shuffled(rnd, cand.filter(([, b, c]) => b >= 1 && b <= 9 && c <= 20)).slice(0, 3).map(([a, b, c]) => [sent(form, a, b, c), a === 1 ? `The 1 in ${n} stands for a ten, not 1: ${right}.` : `${a} + ${b} makes ${a + b}, not ${c}.`] as [string, string]);
  return make(level, form === "make" ? `Which addition sentence makes ${n}?` : `Which addition sentence shows how to take apart ${n}?`, right, wrong, `${right}. ${n} is a ten and ${k} more.`);
}
/** "Which addition sentence matches the model?": the model's own parts, 10 and k. */
function modelSentence(rnd: Rnd, level: Level, k: number, kind: "frames" | "trains", form: Form): Question {
  const n = 10 + k, right = sent(form, 10, k, n);
  const cand: [number, number, number][] = [[10, k + 1, n + 1], [10, k - 1, n - 1], [10, k, n + 1], [10, k, n - 1], [1, k, n]];
  const wrong = shuffled(rnd, cand.filter(([, b, c]) => b >= 1 && b <= 9 && c <= 20 && c >= 11)).slice(0, 3).map(([a, b, c]) => [sent(form, a, b, c),
    a === 1 ? `${cap(MODEL(kind))} is 10, not 1: ${right}.` : a + b !== c ? `${a} + ${b} makes ${a + b}, not ${c}.` : `${sent(form, a, b, c)} is true, but the model shows 10 and ${k}.`] as [string, string]);
  return make(level, form === "make" ? "Which addition sentence matches the model?" : "Which addition sentence shows how the model is taken apart?", right, wrong,
    `${right}. ${cap(MODEL(kind))} is 10, and ${k} more make ${n}.`, { pic: model(rnd, n, kind) });
}
/** "Which model shows 10 + 4?": two ten frames as the answers. */
function tenModelPick(rnd: Rnd, level: Level, k: number): Question {
  const t = pick(rnd, ["coin", "mooncake", "star"] as Thing[]), lab = (a: number, b: number) => `${a} and ${b}`;
  const opts: Opt[] = [{ label: lab(10, k), pic: framesTB(rnd, t, 10, k), ok: true, why: `The top ten frame is full: 10, and the other one has ${k}: 10 + ${k}.` }];
  for (const [a, b] of shuffled(rnd, [[10, k + 1], [10, k - 1], [9, k + 1], [10, k + 2], [10, k - 2], [9, k]] as [number, number][])) {
    if (opts.length === 4) break;
    if (b < 1 || b > 10 || (a === 9 && b === 10) || opts.some((o) => o.label === lab(a, b))) continue; // 9 and a full frame is also a ten and 9: never two right answers
    opts.push({ label: lab(a, b), pic: framesTB(rnd, t, a, b), ok: false, why: a === 9 ? `The top ten frame has only 9: this model shows 9 + ${b}, not 10 + ${k}.` : `This model shows 10 and ${b}: 10 + ${b}, not 10 + ${k}.` });
  }
  return pickOne(rnd, level, `Which model shows 10 + ${k}?`, opts);
}
/** "What number is ten more than the shaded number?" (the box right below it on the chart). */
function chartTenMore(_rnd: Rnd, level: Level, s: number, to = 20): Question {
  const n = s + 10;
  return make(level, "What number is ten more than the shaded number?", String(n), [s + 1, s + 9, ...(s + 11 <= to ? [s + 11] : [s + 8])].map((o) => [String(o),
    o === s + 1 ? `${o} is one more: the next box. Ten more is the box right below the shaded one.` : `${o} is not right below ${s}. Ten more is the box right below the shaded one, in the same column.`]),
  `${n}. The shaded number is ${s}; the box right below it holds ${n}, ten more: ${s} + 10 = ${n}.`, { pic: chartPic([], [s], to), shuffle: true });
}
/** "What is ten more than 7?" / "Ten more than ___ is 17." */
function tenMoreNum(_rnd: Rnd, level: Level, s: number, find: boolean, hi = 20): Question {
  const n = s + 10;
  if (find) return make(level, `Ten more than ___ is ${n}.`, String(s), [s - 1, s + 1, n].filter((o) => o >= 0).slice(0, 3).concat(s - 1 < 0 ? [s + 2] : []).map((o) => [String(o),
    o === n ? `${n} is the number itself. Find the number that is ten less: take away the ten.` : `Ten more than ${o} is ${o + 10}, not ${n}.`]), `${s}. ${s} + 10 = ${n}: ${n} is a ten and ${s} more.`, { shuffle: true });
  return make(level, `What is ten more than ${s}?`, String(n), [s + 1, s + 9, s + 11 <= hi ? s + 11 : s + 8].map((o) => [String(o),
    o === s + 1 ? `${o} is one more than ${s}. Ten more adds a whole ten.` : `${o} is ${o - s} more than ${s}, not ten more.`]), `${n}. ${s} + 10 = ${n}: a ten and ${s} more.`, { shuffle: true });
}

/** The teen numbers of a chapter: 11 to 13, 14 to 16, or 11 to 19 (growing with the level). The ones (k) are returned. */
const ks = (rnd: Rnd, r: R9, level: Level) => n9(rnd, r, level).map((n) => n - 10) as [number, number];
const T10 = {
  make: (r: R9) => (rnd: Rnd): Question[] => {
    const [e1, e2] = ks(rnd, r, "easy"), [m1, m2] = ks(rnd, r, "medium"), [h1, h2] = ks(rnd, r, "hard");
    return [teenSum(rnd, "easy", e1, model(rnd, 10 + e1, "frames")), teenSum(rnd, "easy", e2, model(rnd, 10 + e2, "trains")), modelSentence(rnd, "medium", m1, "frames", "make"),
      { ...addendBlank(rnd, "medium", 10, 10 + m2), pic: model(rnd, 10 + m2, "frames") }, tenModelPick(rnd, "hard", h1), modelSentence(rnd, "hard", h2, "trains", "make")];
  },
  makeSentences: (rnd: Rnd): Question[] => {
    const r = { lo: 11, hi: 19 }, [e1, e2] = ks(rnd, r, "easy"), [m1, m2] = ks(rnd, r, "medium"), [h1, h2] = ks(rnd, r, "hard");
    return [teenSum(rnd, "easy", e1), teenSum(rnd, "easy", e2), addendBlank(rnd, "medium", 10, 10 + m1), tenBlank(rnd, "medium", m2, "make"), teenSentence(rnd, "hard", h1, "make"), tenBlank(rnd, "hard", h2, "make")];
  },
  apart: (r: R9) => (rnd: Rnd): Question[] => {
    const [e1, e2] = ks(rnd, r, "easy"), [m1, m2] = ks(rnd, r, "medium"), [h1, h2] = ks(rnd, r, "hard");
    return [apartBlank(rnd, "easy", e1, model(rnd, 10 + e1, "frames")), apartBlank(rnd, "easy", e2, model(rnd, 10 + e2, "trains")), modelSentence(rnd, "medium", m1, "frames", "apart"),
      { ...tenBlank(rnd, "medium", m2, "apart"), pic: model(rnd, 10 + m2, "trains") }, tenModelPick(rnd, "hard", h1), modelSentence(rnd, "hard", h2, "trains", "apart")];
  },
  apartSentences: (rnd: Rnd): Question[] => {
    const r = { lo: 11, hi: 19 }, [e1, e2] = ks(rnd, r, "easy"), [m1, m2] = ks(rnd, r, "medium"), [h1, h2] = ks(rnd, r, "hard");
    return [apartBlank(rnd, "easy", e1), apartBlank(rnd, "easy", e2), tenBlank(rnd, "medium", m1, "apart"), teenSentence(rnd, "medium", m2, "apart"), teenSentence(rnd, "hard", h1, "apart"), apartBlank(rnd, "hard", h2)];
  },
  bothModels: (rnd: Rnd): Question[] => {
    const r = { lo: 11, hi: 19 }, [e1, e2] = ks(rnd, r, "easy"), [m1, m2] = ks(rnd, r, "medium"), [h1, h2] = ks(rnd, r, "hard");
    return [teenSum(rnd, "easy", e1, model(rnd, 10 + e1, "trains")), apartBlank(rnd, "easy", e2, model(rnd, 10 + e2, "frames")), modelSentence(rnd, "medium", m1, "trains", "make"),
      modelSentence(rnd, "medium", m2, "frames", "apart"), tenModelPick(rnd, "hard", h1), modelSentence(rnd, "hard", h2, pick(rnd, ["frames", "trains"] as const), pick(rnd, ["make", "apart"] as const))];
  },
  both: (rnd: Rnd): Question[] => {
    const r = { lo: 11, hi: 19 }, [e1, e2] = ks(rnd, r, "easy"), [m1, m2] = ks(rnd, r, "medium"), [h1, h2] = ks(rnd, r, "hard");
    return [teenSum(rnd, "easy", e1), apartBlank(rnd, "easy", e2), addendBlank(rnd, "medium", 10, 10 + m1), tenBlank(rnd, "medium", m2, "apart"), teenSentence(rnd, "hard", h1, "make"), teenSentence(rnd, "hard", h2, "apart")];
  },
  tenMore: (rnd: Rnd): Question[] => [chartTenMore(rnd, "easy", int(rnd, 1, 5)), chartTenMore(rnd, "easy", int(rnd, 6, 10)), tenMoreNum(rnd, "medium", int(rnd, 1, 9), false),
    chartTenMore(rnd, "medium", int(rnd, 1, 10)), tenMoreNum(rnd, "hard", int(rnd, 1, 9), true), tenMoreNum(rnd, "hard", int(rnd, 2, 10), false)],
};
const TEENS10: IntroPart = { heading: "Teen numbers", text: "The numbers from 11 to 19 are a ten and some more. In 14, the 1 stands for one ten and the 4 for 4 more." };
const MODELS10: IntroPart = { heading: "Models", text: "On two ten frames, the full top frame is 10 and the other frame shows the more. In two cube trains, the train of 10 is the ten and the other train the more." };
const SENT10: IntroPart = { heading: "Addition sentences", text: "10 + 10 = 20 says that a ten and 10 more make 20. The same numbers taken apart: 20 = 10 + 10. To find a missing part, count on from ten." };
const exTwenty = ex("A full ten frame and another full ten frame: 10 + 10 = **20**, and taken apart, 20 = 10 + 10.");
const I10 = {
  make: [TEENS10, MODELS10, { heading: "Making a teen number", text: "Put a ten and some more together: count on from ten, one number for each thing of the more." }, SENT10, exTwenty],
  makeSentences: [TEENS10, { heading: "Making a teen number", text: "A ten and some more make a teen number: count on from ten, one number for each one of the more." }, SENT10, exTwenty],
  apart: [TEENS10, MODELS10, { heading: "Taking apart a teen number", text: "A teen number comes apart into a ten and some more. Count the more after the full ten." }, SENT10, exTwenty],
  apartSentences: [TEENS10, { heading: "Taking apart a teen number", text: "A teen number comes apart into a ten and some more: count on from ten to the number to find the more." }, SENT10, exTwenty],
  both: [TEENS10, MODELS10, SENT10, exTwenty],
  tenMore: [{ heading: "Ten more", text: "Ten more than a number is that number and a whole ten: 3 and ten more make 13. On the chart, one more is the next box, and ten more is the box right below, in the same column." }, ex("On a longer chart, ten more than 20 is right below it: **30**.")],
};

// ==== Topic 11: Count Numbers to 100 ====
/** "ten, twenty, thirty" (the first k tens). */
const byTens = (k: number) => Array.from({ length: k }, (_, i) => W(10 * (i + 1))).join(", ");
/** How to count n by tens and then by ones: "Count the rods by tens: ten, twenty. Then count on by ones: twenty-one, twenty-two." */
const tensOnes = (n: number, what: string) => { const T = Math.floor(n / 10), O = n % 10;
  return T === 0 ? `Count by ones: ${counting(n)}.` : `Count the ${what} by tens: ${byTens(T)}.${O ? ` Then count on by ones: ${Array.from({ length: O }, (_, i) => W(10 * T + i + 1)).join(", ")}.` : ""}`; };
/** n things on full ten frames and the rest on the last frame (`anyBoxes`: the rest in any of its boxes). */
const frames30 = (rnd: Rnd, t: Thing, n: number, anyBoxes = false): CountPic => {
  const k = Math.max(1, Math.ceil(n / 10)), full = Math.floor(n / 10), rest = n - 10 * full;
  const last: (Thing | null)[] = k > full ? [...many(rest, t), ...many(10 - rest, null)] : [];
  return { kind: "frame", cells: [...many(10 * full, t), ...(anyBoxes ? shuffled(rnd, last) : last)] };
};
const blocksOf = (n: number, slots?: number): CountPic => (slots ? { kind: "blocks", tens: Math.floor(n / 10), ones: n % 10, slots } : { kind: "blocks", tens: Math.floor(n / 10), ones: n % 10 });
const rowsOf = (t: Thing, n: number, rows?: number): CountPic => (rows ? { kind: "tenRows", t, n, rows } : { kind: "tenRows", t, n });
/** "How many … ?" past ten, counted by tens and then by ones. The wrong answers are the real slips: one ten left out or
 * one too many, one of the ones left out or counted two times, the tens and ones swapped. */
function countTens(rnd: Rnd, level: Level, question: string, noun: Noun, n: number, pic: CountPic, what: string, [lo, hi]: [number, number]): Question {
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
function countGroups(rnd: Rnd, level: Level, question: string, noun: Noun, k: number, pic: CountPic, what: string, hi = 10): Question {
  const n = 10 * k, opts = four(rnd, k, 1, hi).map((x) => 10 * x);
  return make(level, question, String(n), opts.filter((o) => o !== n).map((o) => [String(o), o < n ? `There ${k === 1 ? "is" : "are"} more ${what} than that. Count every one of them by tens: ${byTens(k)}.` : `There are fewer ${what} than that. Count each of them once, by tens: ${byTens(k)}.`]),
    `${n}. Count the ${what} by tens: ${byTens(k)}. ${there(n, noun)}`, { pic });
}
/** "Which blocks show 27?" */
function whichBlocks(rnd: Rnd, level: Level, n: number, hi: number): Question {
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
function tensNext(rnd: Rnd, level: Level, start: number, len: number, hi = 100): Question {
  const seq = Array.from({ length: len }, (_, i) => start + 10 * i), last = seq[len - 1], n = last + 10;
  const cand: [number, string][] = [[last + 1, `${last + 1} counts by ones. Counting by tens, each number is ten more: after ${last} comes ${n}.`], [last, `${last} is already in the line. The next number is ten more than ${last}.`],
    [n + 10, `You skipped a ten: right after ${last} comes ${n}.`], [last - 10 > 0 ? last - 10 : n + 20, last - 10 > 0 ? `${last - 10} is already in the line. Counting by tens goes up.` : `You skipped tens: right after ${last} comes ${n}.`]];
  const wrong = shuffled(rnd, cand.filter(([o]) => o >= 1 && o <= hi)).slice(0, 3);
  return make(level, `Count by tens: ${seq.join(", ")}, ___`, String(n), wrong.map(([o, t]) => [String(o), t]), `${n}. Counting by tens: ${byTens(n / 10).split(", ").slice(start / 10 - 1).join(", ")}.`, { shuffle: true });
}
/** "Count by tens. Which number is missing? 10, 20, ___, 40" */
function tensMissing(rnd: Rnd, level: Level, start: number, len: number, gap: number, hi = 100): Question {
  const seq = Array.from({ length: len }, (_, i) => start + 10 * i), n = seq[gap], opts = four(rnd, n / 10, 1, hi / 10).map((x) => 10 * x);
  return make(level, `Count by tens. Which number is missing? ${seq.map((x, i) => (i === gap ? "___" : String(x))).join(", ")}`, String(n), opts.filter((o) => o !== n).map((o) => [String(o),
    seq.includes(o) ? `${o} is already in the line. Look for the ten between ${n - 10} and ${n + 10}.` : `${o} does not come between ${n - 10} and ${n + 10}. Count by tens: ${W(n - 10)}, …, ${W(n + 10)}.`]),
  `${n}. Counting by tens, ${W(n)} comes between ${W(n - 10)} and ${W(n + 10)}.`, { shuffle: true });
}
/** "Start at 20. Count forward by tens 3 times. Where do you stop?" */
function tensForward(rnd: Rnd, level: Level, s: number, k: number, hi = 100): Question {
  const n = s + 10 * k, steps = Array.from({ length: k }, (_, i) => W(s + 10 * (i + 1))).join(", ");
  const cand: [number, string][] = [[n - 10, `You stopped one ten too early. Say one ten for each step: ${steps}.`], [n + 10, `You went one ten too far. Count forward ${k} tens only: ${steps}.`],
    [s + k, `${s + k} counts forward by ones. Count by tens: ${steps}.`], [s, `${s} is where you start. Count forward ${k} tens: ${steps}.`]];
  const wrong = shuffled(rnd, cand.filter(([o], i) => o >= 1 && o <= hi && o !== n && cand.findIndex(([x]) => x === o) === i)).slice(0, 3);
  return make(level, `Start at ${s}. Count forward by tens ${k} times. Where do you stop?`, String(n), wrong.map(([o, t]) => [String(o), t]), `${n}. Start at ${s} and count forward by tens: ${steps}.`, { shuffle: true });
}
/** "Which numbers count by tens?" */
function tensOrder(rnd: Rnd, level: Level, start: number): Question {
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
function chartTenLess(_rnd: Rnd, level: Level, s: number, to: number): Question {
  const n = s - 10;
  return make(level, "What number is ten less than the shaded number?", String(n), [s - 1, s - 9, s - 11 >= 1 ? s - 11 : s + 10].map((o) => [String(o),
    o === s - 1 ? `${o} is one less: the box on the left. Ten less is the box right above the shaded one.` : `${o} is not right above ${s}. Ten less is the box right above the shaded one, in the same column.`]),
  `${n}. The shaded number is ${s}; the box right above it holds ${n}, ten less.`, { pic: chartPic([], [s], to), shuffle: true });
}
/** "The shaded numbers count by tens. Which number goes in the empty box?" (a column of the chart). */
function chartByTens(_rnd: Rnd, level: Level, s: number, to: number): Question {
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
    const [a, b, c, d, e] = [n(11, 19), n(12, 10 * T - 11), n(20, hi - 1), n(21, hi - 1), n(10 * T - 10, hi - 1)];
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
const BLOCKS: IntroPart = { heading: "Blocks", text: "A rod is 10 cubes joined together; a single cube is one. Count the rods by tens, then count on the single cubes by ones." };
const CHART100: IntroPart = { heading: "The number chart", text: "The chart shows the numbers in rows of 10: each row starts right after a ten. Moving one box right is one more; moving one box down is ten more, and one box up is ten less. An empty box hides a number." };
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
  sequences: [COUNT100, SKIP, { heading: "Missing numbers", text: "Look at how the line counts: by ones, each number is one more; by tens, each number is ten more. The missing number fits between its neighbours." }, exHundred],
  structure: [CHART100, ex("On a chart past 100, ten more than 101 is the box right below it: **111**.")],
};

// ==== Topic 12: Identify and Describe Shapes (owner, 1 Dec 2026: generators, like every Kindergarten Topic) ====
type Fam = "circle" | "triangle" | "square" | "rectangle" | "hexagon";
type Solid4 = "sphere" | "cube" | "cone" | "cylinder";
/** What each flat shape is: its family (the names Kindergarten uses, or none), straight sides, corners, curved parts,
 * all sides equal, square corners. */
const FLAT: Record<FlatKind, { fam: Fam | null; sides: number; corners: number; curved: boolean; equal: boolean; sq: number }> = {
  circle: { fam: "circle", sides: 0, corners: 0, curved: true, equal: false, sq: 0 }, oval: { fam: null, sides: 0, corners: 0, curved: true, equal: false, sq: 0 },
  semicircle: { fam: null, sides: 1, corners: 2, curved: true, equal: false, sq: 0 }, triangle: { fam: "triangle", sides: 3, corners: 3, curved: false, equal: true, sq: 0 },
  triangle2: { fam: "triangle", sides: 3, corners: 3, curved: false, equal: false, sq: 1 }, triangle3: { fam: "triangle", sides: 3, corners: 3, curved: false, equal: false, sq: 0 },
  square: { fam: "square", sides: 4, corners: 4, curved: false, equal: true, sq: 4 }, rectangle: { fam: "rectangle", sides: 4, corners: 4, curved: false, equal: false, sq: 4 },
  rectangle2: { fam: "rectangle", sides: 4, corners: 4, curved: false, equal: false, sq: 4 }, rhombus: { fam: null, sides: 4, corners: 4, curved: false, equal: true, sq: 0 },
  trapezoid: { fam: null, sides: 4, corners: 4, curved: false, equal: false, sq: 0 }, parallelogram: { fam: null, sides: 4, corners: 4, curved: false, equal: false, sq: 0 },
  pentagon: { fam: null, sides: 5, corners: 5, curved: false, equal: true, sq: 0 }, hexagon: { fam: "hexagon", sides: 6, corners: 6, curved: false, equal: true, sq: 0 },
  octagon: { fam: null, sides: 8, corners: 8, curved: false, equal: true, sq: 0 }, curvedTriangle: { fam: null, sides: 2, corners: 3, curved: true, equal: false, sq: 0 },
  openTriangle: { fam: null, sides: 3, corners: 2, curved: false, equal: false, sq: 0 },
};
const MEMBERS: Record<Fam, FlatKind[]> = { circle: ["circle"], triangle: ["triangle", "triangle2", "triangle3"], square: ["square"], rectangle: ["rectangle", "rectangle2"], hexagon: ["hexagon"] };
/** The look-alikes of each family (never a member, never a square for a rectangle: a square is a rectangle too). */
const LOOKS: Record<Fam, FlatKind[]> = { circle: ["oval", "semicircle", "curvedTriangle", "octagon"], triangle: ["openTriangle", "curvedTriangle", "trapezoid", "semicircle"],
  square: ["rectangle", "rhombus", "trapezoid", "parallelogram"], rectangle: ["parallelogram", "trapezoid", "rhombus", "oval"], hexagon: ["pentagon", "octagon", "circle", "trapezoid"] };
const OTHERS: Record<Fam, FlatKind[]> = { circle: ["square", "triangle", "hexagon", "rectangle"], triangle: ["circle", "square", "rectangle", "hexagon"], square: ["circle", "triangle", "hexagon", "pentagon"],
  rectangle: ["circle", "triangle", "hexagon", "pentagon"], hexagon: ["square", "triangle", "rectangle", "oval"] };
const COLOUR = ["blue", "green", "orange", "yellow", "pink", "purple"];
const DESC: Record<Fam, string> = { circle: "it is round all the way, with no straight sides and no corners", triangle: "it is closed, with 3 straight sides and 3 corners",
  square: "it has 4 equal sides and 4 square corners", rectangle: "it has 4 straight sides and 4 square corners", hexagon: "it has 6 straight sides and 6 corners" };
/** Why a flat shape is not one of a family. */
function notWhy(k: FlatKind, fam: Fam): string {
  const f = FLAT[k];
  if (k === "openTriangle") return "Its sides do not all meet: it is not closed.";
  if (k === "oval") return fam === "circle" ? "This is an oval: it is round, but stretched long." : "This shape is round, with no straight sides.";
  if (k === "semicircle") return "This is half a circle: one curved side and one straight side.";
  if (k === "curvedTriangle") return "One of its sides is curved, not straight.";
  if (fam === "square" && f.sides === 4 && f.sq === 4) return "Its sides are not all the same length.";
  if (fam === "square" && k === "rhombus") return "Its sides are equal, but its corners are not square corners.";
  if ((fam === "square" || fam === "rectangle") && f.sides === 4) return "Its corners are not square corners.";
  if (f.curved) return "This shape is round, with no straight sides.";
  return `This shape has ${f.sides} straight sides and ${f.corners} corners.`;
}
const FLAT_NAME: Partial<Record<FlatKind, string>> = { oval: "an oval", semicircle: "a half circle", rhombus: "a diamond", trapezoid: "a trapezoid", parallelogram: "a slanted shape", pentagon: "a pentagon", octagon: "an octagon", curvedTriangle: "a shape with a curved side", openTriangle: "an open shape" };
const flatName = (k: FlatKind) => FLAT_NAME[k] ?? an(FLAT[k].fam!);
const flatPic = (s: FlatKind, c: number, rot = 0): CountPic => ({ kind: "flat", s, c, rot });
/** Four flat shapes as the answers, each its own colour (so the labels differ); `pred` true for exactly one. */
function flatPick(rnd: Rnd, level: Level, question: string, right: FlatKind, wrongs: FlatKind[], why: (k: FlatKind) => string, rightWhy: string, rots: (k: FlatKind) => number = () => 0): Question {
  const cs = shuffled(rnd, [0, 1, 2, 3, 4, 5]), list = [right, ...wrongs];
  return pickOne(rnd, level, question, list.map((k, i) => ({ label: `${an(COLOUR[cs[i]])} ${flatName(k).replace(/^an? /, "")}`, pic: flatPic(k, cs[i], rots(k)), ok: i === 0, why: i === 0 ? rightWhy : why(k) })));
}
/** A turn for a shape: none at easy; at harder levels triangles, squares and hexagons may be turned. */
const turn = (rnd: Rnd, level: Level) => (k: FlatKind) => (level === "easy" || k === "rectangle" || k === "rectangle2" || k === "circle" || k === "oval" ? 0 : k === "square" ? pick(rnd, [0, 0, 45]) : pick(rnd, [0, 15, 30, 180, 200]));
/** "Which shape is a circle?" */
function isA(rnd: Rnd, level: Level, fam: Fam, looks: boolean): Question {
  const right = pick(rnd, MEMBERS[fam]), pool = looks ? LOOKS[fam] : OTHERS[fam];
  return flatPick(rnd, level, `Which shape is ${an(fam)}?`, right, shuffled(rnd, pool).slice(0, 3), (k) => `${notWhy(k, fam)} ${cap(DESC[fam].replace(/^it /, `${an(fam)} `))}.`, `It is ${an(fam)}: ${DESC[fam]}.`, turn(rnd, level));
}
/** "Which shape is not a triangle?" (three of the family in different forms, sizes and turns). */
function notA(rnd: Rnd, level: Level, fam: Fam): Question {
  const odd = pick(rnd, LOOKS[fam]), mem = Array.from({ length: 3 }, (_, i) => MEMBERS[fam][i % MEMBERS[fam].length]);
  const cs = shuffled(rnd, [0, 1, 2, 3, 4, 5]), rots = [0, ...shuffled(rnd, fam === "circle" || fam === "rectangle" ? [0, 0, 90] : fam === "square" ? [0, 45, 0] : [0, 30, 180])];
  const list = [odd, ...mem];
  return pickOne(rnd, level, `Which shape is not ${an(fam)}?`, list.map((k, i) => ({ label: `${an(COLOUR[cs[i]])} ${flatName(k).replace(/^an? /, "")}`, pic: flatPic(k, cs[i], fam === "rectangle" ? 0 : rots[i]), ok: i === 0,
    why: i === 0 ? `${notWhy(k, fam)} The others are ${fam}s, even turned or in another colour.` : `This is ${an(fam)}: ${DESC[fam]}. A turn or a colour does not change a shape.` })));
}
/** Flat and solid shapes mixed (for counting). */
type GItem = { s: FlatKind | SolidKind; c: number; rot: number };
const groupPic = (rnd: Rnd, list: (FlatKind | SolidKind)[]): CountPic => ({ kind: "shapes", items: shuffled(rnd, list).map((s, i) => ({ s, c: (i * 5 + 2) % 6, rot: s === "square" || s === "rectangle" || s === "rectangle2" || s === "circle" || s === "oval" || ["sphere", "cube", "cone", "cylinder", "box", "pyramid"].includes(s) ? 0 : pick(rnd, [0, 0, 20, 180]) } as GItem)) });
/** "How many circles are there?" (members among look-alikes). */
function countFam(rnd: Rnd, level: Level, fam: Fam, n: number, others: number): Question {
  const list: FlatKind[] = [...Array.from({ length: n }, (_, i) => MEMBERS[fam][i % MEMBERS[fam].length]), ...Array.from({ length: others }, (_, i) => LOOKS[fam][i % LOOKS[fam].length])];
  const noun: Noun = [fam, `${fam}s`], opts = four(rnd, n, 0, 8);
  return make(level, `How many ${fam}s are there?`, String(n), opts.filter((o) => o !== n).map((o) => [String(o), o > n ? `You counted shapes that are not ${fam}s. ${cap(DESC[fam].replace(/^it /, `${an(fam)} `))}.` : `Some ${fam}s were left out: they can be turned, big or small, of any colour.`]),
    `${n}. ${cap(DESC[fam].replace(/^it /, `${an(fam)} `))}. ${there(n, noun)}`, { pic: groupPic(rnd, list) });
}
/** "How many sides does a triangle have?" / corners. */
function factQ(rnd: Rnd, level: Level, fam: Fam, what: "sides" | "corners"): Question {
  const k = MEMBERS[fam][0], n = what === "sides" ? FLAT[k].sides : FLAT[k].corners, opts = four(rnd, n, 0, 8);
  return make(level, `How many ${what} does ${an(fam)} have?`, String(n), opts.filter((o) => o !== n).map((o) => [String(o), `Not ${o}: ${DESC[fam].replace(/^it /, `${an(fam)} `)}.`]),
    `${n}. ${cap(DESC[fam].replace(/^it /, `${an(fam)} `))}.`);
}
/** "How many sides does this shape have?" / "How many square corners does this shape have?" (the shape in the picture). */
function thisShape(rnd: Rnd, level: Level, k: FlatKind, what: "sides" | "corners" | "square corners", c: number): Question {
  const f = FLAT[k], n = what === "sides" ? f.sides : what === "corners" ? f.corners : f.sq, opts = four(rnd, n, 0, 8);
  const how = what === "square corners" ? "Look at each corner: a square corner is like the corner of a page." : `Point to each ${what === "sides" ? "side" : "corner"} once and count.`;
  return make(level, `How many ${what} does this shape have?`, String(n), opts.filter((o) => o !== n).map((o) => [String(o), `${how} This shape has ${n}, not ${o}.`]), `${n}. ${how}`, { pic: flatPic(k, c, 0), shuffle: false });
}
/** "Which shape has …?": a property true for exactly one of the four shapes. */
function hasPick(rnd: Rnd, level: Level, question: string, right: FlatKind, wrongs: FlatKind[], rightWhy: string, wrongWhy: (k: FlatKind) => string): Question {
  return flatPick(rnd, level, question, right, shuffled(rnd, wrongs).slice(0, 3), wrongWhy, rightWhy);
}
/** "How many shapes have curved parts?" */
function countCurved(rnd: Rnd, level: Level, n: number, others: number): Question {
  const curved = shuffled(rnd, ["circle", "oval", "semicircle", "curvedTriangle", "circle", "oval"] as FlatKind[]).slice(0, n), straight = shuffled(rnd, ["square", "triangle", "hexagon", "rectangle", "pentagon", "triangle3"] as FlatKind[]).slice(0, others);
  const opts = four(rnd, n, 0, 8);
  return make(level, "How many shapes have curved parts?", String(n), opts.filter((o) => o !== n).map((o) => [String(o), o > n ? "You counted shapes with only straight sides. A curved part bends, like the edge of a circle." : "Some were left out: half circles and shapes with one curved side have curved parts too."]),
    `${n}. Look for edges that bend: circles, ovals, half circles and a shape with one curved side all have curved parts.`, { pic: groupPic(rnd, [...curved, ...straight]) });
}
/** "What is the name of this shape?" */
function nameFlat(rnd: Rnd, level: Level, k: FlatKind, rot: number): Question {
  const fam = FLAT[k].fam!, names = (["circle", "triangle", "square", "rectangle", "hexagon"] as Fam[]).filter((n) => n !== fam && !(fam === "square" && n === "rectangle"));
  return make(level, "What is the name of this shape?", fam, shuffled(rnd, names).slice(0, 3).map((n) => [n, `This shape is not ${an(n)}: ${DESC[fam]}, so it is ${an(fam)}.`]), `${fam}. ${cap(DESC[fam])}.`, { pic: flatPic(k, int(rnd, 0, 5), rot) });
}
/** "Which group has only circles?" (three shapes per group). */
function onlyCircles(rnd: Rnd, level: Level, sneaky: boolean): Question {
  const odd = shuffled(rnd, sneaky ? ["oval", "semicircle", "octagon"] as FlatKind[] : ["square", "triangle", "hexagon"] as FlatKind[]);
  const groups: FlatKind[][] = [["circle", "circle", "circle"], ...odd.map((o) => shuffled(rnd, ["circle", "circle", o] as FlatKind[]))];
  const odd1 = (g: FlatKind[]) => g.find((s) => s !== "circle"), lab = (g: FlatKind[]) => (odd1(g) ? `two circles and ${flatName(odd1(g)!)}` : "three circles");
  return pickOne(rnd, level, "Which group has only circles?", groups.map((g, i) => ({ label: lab(g), pic: { kind: "shapes", items: g.map((s, j) => ({ s, c: (i * 2 + j) % 6, rot: 0 })) }, ok: i === 0,
    why: i === 0 ? "All three shapes are circles: round all the way, big or small." : `Not this group: it has ${flatName(odd1(g)!)}. ${notWhy(odd1(g)!, "circle")}` })));
}
/** "Which shape belongs with the circles?" */
function belongsCircle(rnd: Rnd, level: Level, looks: boolean): Question {
  const q = isA(rnd, level, "circle", looks);
  return { ...q, question: "Which shape belongs with the circles?", say: slug("Which shape belongs with the circles?"), pic: { kind: "shapes", items: [0, 1, 2].map((i) => ({ s: "circle" as FlatKind, c: (i * 2 + 1) % 6, rot: 0 })) } };
}
/** "Sort the shapes. How many are not circles?" */
function notCircles(rnd: Rnd, level: Level, n: number, circles: number): Question {
  const others = shuffled(rnd, ["oval", "square", "triangle", "semicircle", "hexagon", "oval"] as FlatKind[]).slice(0, n), opts = four(rnd, n, 0, 8);
  return make(level, "Sort the shapes. How many are not circles?", String(n), opts.filter((o) => o !== n).map((o) => [String(o), o === circles ? `${circles} is how many circles there are. Count the other shapes.` : o > n ? "You counted some circles too. Count only the shapes that are not round all the way." : "Some were left out: an oval or a half circle is not a circle either."]),
    `${n}. ${there(circles, ["circle", "circles"])} The other shapes are not circles: ${n} of them.`, { pic: groupPic(rnd, [...Array(circles).fill("circle"), ...others]) });
}

// ---- solid shapes ----
const SOLIDS4: Solid4[] = ["sphere", "cube", "cone", "cylinder"];
const SDESC: Record<SolidKind, string> = { sphere: "it is round all over, like a ball, with no flat faces", cube: "it has 6 flat faces, and every face is a square", cone: "it has one flat face, a circle, and a point at the top",
  cylinder: "it has two flat faces, both circles, and a curved side between them", box: "it has flat faces, but some are long rectangles, not squares", pyramid: "it has flat faces that are triangles, meeting at a point" };
const solidPic = (s: SolidKind, c: number): CountPic => ({ kind: "solid", s, c });
/** Why a picture (solid or flat) is not the solid asked for. */
const notSolid = (k: SolidKind | FlatKind, want: Solid4) => (["sphere", "cube", "cone", "cylinder", "box", "pyramid"].includes(k) ? `This is ${k === "box" ? "a box" : k === "pyramid" ? "a pyramid" : an(k)}: ${SDESC[k as SolidKind]}.`
  : `This is a flat ${flatName(k as FlatKind).replace(/^an? /, "")}, not a solid shape.`) + ` ${cap(SDESC[want].replace(/^it /, `${an(want)} `))}.`;
/** "Which shape is a cone?" (other solids, or a flat look-alike: a circle for a sphere, a square for a cube …). */
function isSolidQ(rnd: Rnd, level: Level, want: Solid4, pool: (SolidKind | FlatKind)[]): Question {
  const cs = shuffled(rnd, [0, 1, 2, 3, 4, 5]), list = [want, ...shuffled(rnd, pool.filter((p) => p !== want)).slice(0, 3)];
  const pic = (k: SolidKind | FlatKind, c: number): CountPic => (["sphere", "cube", "cone", "cylinder", "box", "pyramid"].includes(k) ? solidPic(k as SolidKind, c) : flatPic(k as FlatKind, c));
  return pickOne(rnd, level, `Which shape is ${an(want)}?`, list.map((k, i) => ({ label: `${an(COLOUR[cs[i]])} ${k}`, pic: pic(k, cs[i]), ok: i === 0, why: i === 0 ? `It is ${an(want)}: ${SDESC[want]}.` : notSolid(k, want) })));
}
const LOOK3: Record<Solid4, FlatKind> = { sphere: "circle", cube: "square", cone: "triangle", cylinder: "rectangle" };
/** "What is the name of this solid shape?" */
function nameSolid(rnd: Rnd, level: Level, s: Solid4): Question {
  return make(level, "What is the name of this solid shape?", s, SOLIDS4.filter((x) => x !== s).map((x) => [x, `This shape is not ${an(x)}: ${SDESC[s]}, so it is ${an(s)}.`]), `${s}. ${cap(SDESC[s])}.`, { pic: solidPic(s, int(rnd, 0, 5)) });
}
/** "Which shape is solid?" / "Which shape is flat?" */
function flatOrSolid(rnd: Rnd, level: Level, want: "solid" | "flat", hard: boolean): Question {
  const cs = shuffled(rnd, [0, 1, 2, 3, 4, 5]);
  const solids: SolidKind[] = hard ? ["sphere", "cylinder", "cone"] : shuffled(rnd, ["sphere", "cube", "cone", "cylinder"] as SolidKind[]), flats: FlatKind[] = hard ? ["circle", "square", "triangle"] : shuffled(rnd, ["circle", "square", "triangle", "rectangle", "hexagon"] as FlatKind[]);
  const right = want === "solid" ? pick(rnd, solids) : pick(rnd, flats), wrongs = want === "solid" ? flats.slice(0, 3) : solids.slice(0, 3);
  const list = [right, ...wrongs];
  return pickOne(rnd, level, `Which shape is ${want}?`, list.map((k, i) => {
    const isS = ["sphere", "cube", "cone", "cylinder"].includes(k);
    return { label: `${an(COLOUR[cs[i]])} ${k}`, pic: isS ? solidPic(k as SolidKind, cs[i]) : flatPic(k as FlatKind, cs[i]), ok: i === 0,
      why: isS ? `This is ${an(k)}: a solid shape. You could hold it, and it is not flat like paper.` : `This is ${flatName(k as FlatKind)}: a flat shape, like a shape cut out of paper.` };
  }));
}
/** "How many solid shapes are there?" / "How many flat shapes are there?" */
function countSolid(rnd: Rnd, level: Level, want: "solid" | "flat", n: number, others: number): Question {
  const solids = Array.from({ length: want === "solid" ? n : others }, (_, i) => SOLIDS4[i % 4]), flats = Array.from({ length: want === "flat" ? n : others }, (_, i) => (["circle", "square", "triangle", "rectangle", "hexagon"] as FlatKind[])[i % 5]);
  const opts = four(rnd, n, 0, 8), noun: Noun = [`${want} shape`, `${want} shapes`];
  return make(level, `How many ${want} shapes are there?`, String(n), opts.filter((o) => o !== n).map((o) => [String(o), o > n ? `You counted some ${want === "solid" ? "flat" : "solid"} shapes too. ${want === "solid" ? "Solid shapes stand up and have a shadow, like a ball or a box." : "Flat shapes are like paper cut-outs."}` : `Some ${want} shapes were left out. Look at each shape once.`]),
    `${n}. ${want === "solid" ? "Solid shapes stand up, like a ball or a box" : "Flat shapes are like paper cut-outs"}. ${there(n, noun)}`, { pic: groupPic(rnd, [...solids, ...flats]) });
}
/** "How many spheres are there?" (among other solids). */
function countSolids(rnd: Rnd, level: Level, want: Solid4, n: number, others: number): Question {
  const list: SolidKind[] = [...Array(n).fill(want), ...Array.from({ length: others }, (_, i) => (["sphere", "cube", "cone", "cylinder", "box", "pyramid"] as SolidKind[]).filter((x) => x !== want)[i % 5])];
  const opts = four(rnd, n, 0, 8), noun: Noun = [want, `${want}s`];
  return make(level, `How many ${want}s are there?`, String(n), opts.filter((o) => o !== n).map((o) => [String(o), o > n ? `You counted shapes that are not ${want}s. ${cap(SDESC[want].replace(/^it /, `${an(want)} `))}.` : `Some ${want}s were left out: they can be any colour.`]),
    `${n}. ${cap(SDESC[want].replace(/^it /, `${an(want)} `))}. ${there(n, noun)}`, { pic: groupPic(rnd, list) });
}
/** "Which shape has no flat faces?" */
function noFlatFaces(rnd: Rnd, level: Level): Question {
  return { ...isSolidQ(rnd, level, "sphere", ["cube", "cone", "cylinder"]), question: "Which shape has no flat faces?", say: slug("Which shape has no flat faces?") };
}
/** Faces: "How many flat faces does a cube have?" / "What flat shape is at the bottom of a cone?" */
const FACES: Record<Solid4, number> = { sphere: 0, cube: 6, cone: 1, cylinder: 2 };
function facesCount(rnd: Rnd, level: Level, s: Solid4): Question {
  const n = FACES[s], opts = four(rnd, n, 0, 8);
  return make(level, `How many flat faces does ${an(s)} have?`, String(n), opts.filter((o) => o !== n).map((o) => [String(o), `Not ${o}: ${SDESC[s].replace(/^it /, `${an(s)} `)}.`]), `${n}. ${cap(SDESC[s].replace(/^it /, `${an(s)} `))}.`);
}
function faceShape(rnd: Rnd, level: Level, s: "cube" | "cone" | "cylinder"): Question {
  const q = s === "cube" ? "What flat shape are the faces of a cube?" : s === "cone" ? "What flat shape is at the bottom of a cone?" : "What flat shape are the two ends of a cylinder?";
  const a = s === "cube" ? "square" : "circle", opts = (["circle", "square", "triangle", "hexagon"] as Fam[]).filter((x) => x !== a);
  return make(level, q, a, shuffled(rnd, opts).slice(0, 3).map((o) => [o, `Not ${an(o)}: ${SDESC[s].replace(/^it /, `${an(s)} `)}.`]), `${a}. ${cap(SDESC[s].replace(/^it /, `${an(s)} `))}.`);
}

// ---- things from the real world ----
const OBJ: Record<ObjectKind, { name: string; shape: Fam | Solid4 }> = {
  clock: { name: "clock", shape: "circle" }, cookie: { name: "cookie", shape: "circle" }, pennant: { name: "flag", shape: "triangle" }, sandwich: { name: "sandwich", shape: "triangle" },
  window: { name: "window", shape: "square" }, frame: { name: "picture frame", shape: "square" }, door: { name: "door", shape: "rectangle" }, envelope: { name: "envelope", shape: "rectangle" },
  honeycomb: { name: "honeycomb", shape: "hexagon" }, nut: { name: "nut", shape: "hexagon" }, ball: { name: "ball", shape: "sphere" }, orange: { name: "orange", shape: "sphere" },
  die: { name: "dice", shape: "cube" }, gift: { name: "gift", shape: "cube" }, icecream: { name: "ice cream", shape: "cone" }, partyhat: { name: "party hat", shape: "cone" },
  can: { name: "can", shape: "cylinder" }, candle: { name: "candle", shape: "cylinder" },
};
const objOf = (shape: Fam | Solid4) => (Object.keys(OBJ) as ObjectKind[]).filter((o) => OBJ[o].shape === shape);
const FLAT_OBJ: ObjectKind[] = ["clock", "cookie", "pennant", "sandwich", "window", "frame", "door", "envelope", "honeycomb", "nut"];
const SOLID_OBJ: ObjectKind[] = ["ball", "orange", "die", "gift", "icecream", "partyhat", "can", "candle"];
const shapeDesc = (s: Fam | Solid4) => (s in DESC ? DESC[s as Fam] : SDESC[s as Solid4]);
/** "What shape is the clock?" (the ice cream is never asked: its name would give the answer). */
function whatShape(rnd: Rnd, level: Level, o: ObjectKind): Question {
  const s = OBJ[o].shape, flatSet = FLAT_OBJ.includes(o), names = (flatSet ? ["circle", "triangle", "square", "rectangle", "hexagon"] : SOLIDS4).filter((n) => n !== s && !(s === "square" && n === "rectangle"));
  return make(level, `What shape is the ${OBJ[o].name}?`, s, shuffled(rnd, names).slice(0, 3).map((n) => [n, `The ${OBJ[o].name} is not shaped like ${an(n)}: ${shapeDesc(s)}, so it is ${an(s)}.`]), `${s}. The ${OBJ[o].name} is shaped like ${an(s)}: ${shapeDesc(s)}.`, { pic: { kind: "object", o } });
}
/** "Which thing is shaped like a triangle?" */
function shapedLike(rnd: Rnd, level: Level, s: Fam | Solid4): Question {
  const set = (s in DESC ? FLAT_OBJ : SOLID_OBJ).filter((o) => OBJ[o].shape !== s && !(s === "rectangle" && OBJ[o].shape === "square"));
  const right = pick(rnd, objOf(s)), wrong = shuffled(rnd, set).filter((o, i, a) => a.findIndex((x) => OBJ[x].shape === OBJ[o].shape) === i).slice(0, 3);
  return pickOne(rnd, level, `Which thing is shaped like ${an(s)}?`, [right, ...wrong].map((o, i) => ({ label: `the ${OBJ[o].name}`, pic: { kind: "object", o }, ok: i === 0,
    why: i === 0 ? `The ${OBJ[o].name} is shaped like ${an(s)}: ${shapeDesc(s)}.` : `The ${OBJ[o].name} is shaped like ${an(OBJ[o].shape)}, not ${an(s)}.` })));
}
/** "Which thing has the same shape as this one?" */
function sameShape(rnd: Rnd, level: Level, o: ObjectKind): Question {
  const s = OBJ[o].shape, right = objOf(s).find((x) => x !== o)!, set = (FLAT_OBJ.includes(o) ? FLAT_OBJ : SOLID_OBJ).filter((x) => OBJ[x].shape !== s && !(s === "rectangle" && OBJ[x].shape === "square") && !(s === "square" && OBJ[x].shape === "rectangle"));
  const wrong = shuffled(rnd, set).filter((x, i, a) => a.findIndex((y) => OBJ[y].shape === OBJ[x].shape) === i).slice(0, 3);
  return pickOne(rnd, level, "Which thing has the same shape as this one?", [right, ...wrong].map((x, i) => ({ label: `the ${OBJ[x].name}`, pic: { kind: "object", o: x }, ok: i === 0,
    why: i === 0 ? `The ${OBJ[o].name} and the ${OBJ[x].name} are both shaped like ${an(s)}.` : `The ${OBJ[x].name} is shaped like ${an(OBJ[x].shape)}, and the ${OBJ[o].name} like ${an(s)}.` })), { pic: { kind: "object", o } });
}

// ---- positions: above, below, beside, next to, in front of, behind ----
const SCENE_SOLIDS: SceneItem[] = ["sphere", "cube", "cone", "cylinder", "box"];
const sceneName = (t: SceneItem) => (t in OBJ ? OBJ[t as ObjectKind].name : t);
/** "Which shape is above the cone?" on a shelf of 2 rows and 3 columns (5 things, one empty cell). */
function aboveBelow(rnd: Rnd, level: Level, dir: "above" | "below", items: SceneItem[], word: "shape" | "thing", tall = false): Question {
  for (;;) {
    // tall (the hard questions; pedagogical rule 3): three shelves, the target in the middle with a thing above it and a thing below it
    if (tall) {
      const n = Math.min(items.length, 8), list = shuffled(rnd, items).slice(0, n), cells = shuffled(rnd, [...list, ...Array(9 - n).fill(null)] as (SceneItem | null)[]), rows = [cells.slice(0, 3), cells.slice(3, 6), cells.slice(6)];
      const col = int(rnd, 0, 2), target = rows[1][col], up = rows[0][col], down = rows[2][col];
      if (!target || !up || !down) continue;
      const answer = dir === "above" ? up : down, opposite = dir === "above" ? down : up, rest = shuffled(rnd, list.filter((t) => t !== target && t !== answer && t !== opposite)).slice(0, 2), say = (t: SceneItem) => `the ${sceneName(t)}`;
      return make(level, `Which ${word} is ${dir} the ${sceneName(target)}?`, say(answer), [opposite, ...rest].map((t) => [say(t), t === opposite ? `The ${sceneName(t)} is ${dir === "above" ? "below" : "above"} the ${sceneName(target)}, not ${dir} it.` : `The ${sceneName(t)} is not right ${dir} the ${sceneName(target)}. Look at the shelf ${dir} the ${sceneName(target)}, in the same place.`]),
        `${say(answer)}. It is on the shelf right ${dir} the ${sceneName(target)}.`, { pic: { kind: "shelf", rows } });
    }
    const five = shuffled(rnd, items).slice(0, 5), cells = shuffled(rnd, [...five, null] as (SceneItem | null)[]), rows = [cells.slice(0, 3), cells.slice(3)];
    const col = int(rnd, 0, 2), [from, to] = dir === "above" ? [1, 0] : [0, 1], target = rows[from][col], answer = rows[to][col];
    if (!target || !answer) continue;
    const others = five.filter((t) => t !== target && t !== answer);
    const say = (t: SceneItem) => `the ${sceneName(t)}`;
    return make(level, `Which ${word} is ${dir} the ${sceneName(target)}?`, say(answer), others.map((t) => [say(t), `The ${sceneName(t)} is not right ${dir} the ${sceneName(target)}. Look at the shelf ${dir} the ${sceneName(target)}, in the same place.`]),
      `${say(answer)}. It is on the shelf right ${dir} the ${sceneName(target)}.`, { pic: { kind: "shelf", rows } });
  }
}
/** "Which shape is next to the cube?" / "beside": one row of 4, or two rows (where the one above is not beside). */
function besideQ(rnd: Rnd, level: Level, word: "beside" | "next to", items: SceneItem[], noun: "shape" | "thing", twoRows: boolean): Question {
  for (;;) {
    // two rows: five things and one empty place (the one above or below is not beside); one row: five things
    const list = shuffled(rnd, items), cells = twoRows ? shuffled(rnd, [...list.slice(0, 5), null]) : list.slice(0, 5), rows: (SceneItem | null)[][] = twoRows ? [cells.slice(0, 3), cells.slice(3)] : [cells];
    const r = int(rnd, 0, rows.length - 1), row = rows[r], c = pick(rnd, [0, row.length - 1]), target = row[c], answer = row[c === 0 ? 1 : c - 1];
    if (!target || !answer) continue;
    const all = rows.flat().filter((t): t is SceneItem => !!t && t !== target && t !== answer);
    if (all.length < 3) continue;
    const wrong = shuffled(rnd, all).slice(0, 3), say = (t: SceneItem) => `the ${sceneName(t)}`;
    return make(level, `Which ${noun} is ${word} the ${sceneName(target)}?`, say(answer), wrong.map((t) => [say(t), `The ${sceneName(t)} is not ${word} the ${sceneName(target)}. ${word === "beside" ? "Beside" : "Next to"} means right at its side, on the same shelf.`]),
      `${say(answer)}. It is right at the side of the ${sceneName(target)}, on the same shelf.`, { pic: { kind: "shelf", rows } });
  }
}
/** "What is behind the can?" / "What is in front of the ball?": pairs on a table. */
function frontBehind(rnd: Rnd, level: Level, dir: "behind" | "in front of", nPairs: 3 | 4): Question {
  const list = shuffled(rnd, SOLID_OBJ).slice(0, 2 * nPairs), pairs = Array.from({ length: nPairs }, (_, i) => [list[2 * i], list[2 * i + 1]] as [SceneItem, SceneItem]);
  const p = pick(rnd, pairs), [target, answer] = dir === "behind" ? [p[0], p[1]] : [p[1], p[0]], say = (t: SceneItem) => `the ${sceneName(t)}`;
  const wrong = shuffled(rnd, list.filter((t) => t !== target && t !== answer)).slice(0, 3);
  return make(level, `Which thing is ${dir} the ${sceneName(target)}?`, say(answer), wrong.map((t) => [say(t), `The ${sceneName(t)} is not ${dir} the ${sceneName(target)}. ${dir === "behind" ? "Behind means at its back, partly hidden by it." : "In front of means nearer to you, hiding part of it."}`]),
    `${say(answer)}. ${dir === "behind" ? `The ${sceneName(answer)} stands at the back of the ${sceneName(target)}, partly hidden by it.` : `The ${sceneName(answer)} stands before the ${sceneName(target)} and hides part of it.`}`, { pic: { kind: "depth", pairs } });
}

const FAMS: Fam[] = ["circle", "triangle", "square", "rectangle", "hexagon"];
const T12 = {
  flatSolid: (rnd: Rnd): Question[] => [flatOrSolid(rnd, "easy", "solid", false), flatOrSolid(rnd, "easy", "flat", false), countSolid(rnd, "medium", "solid", int(rnd, 1, 3), int(rnd, 2, 3)),
    countSolid(rnd, "medium", "flat", int(rnd, 2, 4), int(rnd, 1, 2)), countSolid(rnd, "hard", "solid", int(rnd, 3, 5), int(rnd, 3, 4)), flatOrSolid(rnd, "hard", "flat", true)],
  circles: (rnd: Rnd): Question[] => [isA(rnd, "easy", "circle", false), notA(rnd, "easy", "circle"), isA(rnd, "medium", "circle", true), countFam(rnd, "medium", "circle", int(rnd, 2, 4), int(rnd, 1, 2)),
    isA(rnd, "hard", "circle", true), countFam(rnd, "hard", "circle", int(rnd, 3, 5), int(rnd, 3, 4))],
  triangles: (rnd: Rnd): Question[] => [isA(rnd, "easy", "triangle", false), factQ(rnd, "easy", "triangle", "sides"), notA(rnd, "medium", "triangle"), countFam(rnd, "medium", "triangle", int(rnd, 2, 4), int(rnd, 1, 2)),
    isA(rnd, "hard", "triangle", true), countFam(rnd, "hard", "triangle", int(rnd, 3, 5), int(rnd, 3, 4))],
  sortCircles: (rnd: Rnd): Question[] => [belongsCircle(rnd, "easy", false), countFam(rnd, "easy", "circle", int(rnd, 2, 3), int(rnd, 1, 2)), onlyCircles(rnd, "medium", false),
    countFam(rnd, "medium", "circle", int(rnd, 3, 4), int(rnd, 2, 3)), notCircles(rnd, "hard", int(rnd, 3, 5), int(rnd, 2, 3)), onlyCircles(rnd, "hard", true)],
  curved: (rnd: Rnd): Question[] => [hasPick(rnd, "easy", "Which shape has a curved side?", pick(rnd, ["circle", "oval"] as FlatKind[]), ["square", "triangle", "hexagon", "rectangle"], "Its edge bends: it is curved, not straight.", (k) => `This shape has only straight sides, ${FLAT[k].sides} of them.`),
    factQ(rnd, "easy", "circle", "corners"), hasPick(rnd, "medium", "Which shape has only straight sides?", pick(rnd, ["square", "triangle", "hexagon", "rectangle", "pentagon"] as FlatKind[]), ["circle", "oval", "semicircle", "curvedTriangle"], "Every side is a straight line.", (k) => `${notWhy(k, "triangle").replace(/^This shape is round, with no straight sides\./, "Its edge bends: it is curved.")}`),
    countCurved(rnd, "medium", int(rnd, 2, 3), int(rnd, 2, 3)), hasPick(rnd, "hard", "Which shape has curved and straight sides?", pick(rnd, ["semicircle", "curvedTriangle"] as FlatKind[]), ["circle", "oval", "square", "triangle", "hexagon"], "Part of its edge is curved and part is straight.", (k) => (FLAT[k].curved ? "This shape is curved all the way round: it has no straight side." : "This shape has only straight sides.")),
    countCurved(rnd, "hard", int(rnd, 3, 4), int(rnd, 3, 4))],
  squares: (rnd: Rnd): Question[] => [isA(rnd, "easy", "square", false), factQ(rnd, "easy", "square", "sides"), isA(rnd, "medium", "square", true), countFam(rnd, "medium", "square", int(rnd, 2, 4), int(rnd, 1, 2)),
    isA(rnd, "hard", "square", true), notA(rnd, "hard", "square")],
  rectangles: (rnd: Rnd): Question[] => [isA(rnd, "easy", "rectangle", false), factQ(rnd, "easy", "rectangle", "corners"), isA(rnd, "medium", "rectangle", true), countFam(rnd, "medium", "rectangle", int(rnd, 2, 4), int(rnd, 1, 2)),
    notA(rnd, "hard", "rectangle"), hasPick(rnd, "hard", "Which shape has 4 square corners?", pick(rnd, ["rectangle", "rectangle2"] as FlatKind[]), ["rhombus", "trapezoid", "parallelogram"], "All 4 corners are square corners, like the corner of a page.", (k) => `${notWhy(k, "rectangle")}`)],
  equalSides: (rnd: Rnd): Question[] => [hasPick(rnd, "easy", "Which shape has 4 equal sides?", "square", ["rectangle", "rectangle2", "trapezoid", "parallelogram"], "All 4 sides are the same length.", () => "Its sides are not all the same length."),
    hasPick(rnd, "easy", "Which shape has 3 equal sides?", "triangle", ["triangle2", "triangle3", "square", "rectangle"], "It has 3 sides, all the same length.", (k) => (FLAT[k].sides === 3 ? "It has 3 sides, but they are not all the same length." : `It has ${FLAT[k].sides} sides, not 3.`)),
    hasPick(rnd, "medium", "Which shape has sides that are not all equal?", pick(rnd, ["rectangle", "trapezoid", "triangle3"] as FlatKind[]), ["square", "triangle", "hexagon", "pentagon"], "Some of its sides are longer than others.", () => "All its sides are the same length."),
    factQ(rnd, "medium", "square", "sides"), hasPick(rnd, "hard", "Which shape has 4 equal sides?", "rhombus", ["rectangle", "rectangle2", "trapezoid", "parallelogram"], "All 4 sides are the same length, even though its corners are not square.", () => "Its sides are not all the same length."),
    hasPick(rnd, "hard", "Which shape has 6 equal sides?", "hexagon", ["pentagon", "octagon", "rectangle", "square"], "It has 6 sides, all the same length.", (k) => `It has ${FLAT[k].sides} sides, not 6.`)],
  squareCorners: (rnd: Rnd): Question[] => [hasPick(rnd, "easy", "Which shape has 4 square corners?", "square", ["rhombus", "trapezoid", "parallelogram", "triangle"], "All 4 corners are square corners, like the corner of a page.", (k) => (FLAT[k].sides === 3 ? "It has only 3 corners." : "Its corners are not square corners.")),
    { ...factQ(rnd, "easy", "square", "corners"), question: "How many square corners does a square have?", say: slug("How many square corners does a square have?") },
    thisShape(rnd, "medium", pick(rnd, ["rectangle", "triangle2", "trapezoid"] as FlatKind[]), "square corners", int(rnd, 0, 5)),
    hasPick(rnd, "medium", "Which shape has 1 square corner?", "triangle2", ["triangle", "triangle3", "rectangle", "rhombus"], "One of its corners is a square corner, like the corner of a page.", (k) => (FLAT[k].sq === 4 ? "It has 4 square corners, not 1." : "It has no square corner.")),
    hasPick(rnd, "hard", "Which shape has no square corners?", pick(rnd, ["rhombus", "trapezoid", "parallelogram", "triangle"] as FlatKind[]), ["square", "rectangle", "triangle2"], "None of its corners is a square corner.", (k) => `It has ${FLAT[k].sq === 1 ? "1 square corner" : `${FLAT[k].sq} square corners`}.`),
    thisShape(rnd, "hard", pick(rnd, ["square", "rhombus", "triangle2", "parallelogram"] as FlatKind[]), "square corners", int(rnd, 0, 5))],
  hexagons: (rnd: Rnd): Question[] => [isA(rnd, "easy", "hexagon", false), factQ(rnd, "easy", "hexagon", "sides"), isA(rnd, "medium", "hexagon", true), countFam(rnd, "medium", "hexagon", int(rnd, 2, 4), int(rnd, 1, 2)),
    notA(rnd, "hard", "hexagon"), countFam(rnd, "hard", "hexagon", int(rnd, 3, 5), int(rnd, 3, 4))],
  name2: (rnd: Rnd): Question[] => { const f = shuffled(rnd, FAMS); return six((i, level) => { const k = pick(rnd, MEMBERS[f[i % 5]]); return nameFlat(rnd, level, k, i < 2 || k === "rectangle" || k === "rectangle2" || k === "circle" ? 0 : pick(rnd, [0, 30, 45, 180])); }); },
  select2: (rnd: Rnd): Question[] => { const f = shuffled(rnd, FAMS); return six((i, level) => isA(rnd, level, f[i % 5], i >= 2)); },
  name3: (rnd: Rnd): Question[] => { const s = shuffled(rnd, SOLIDS4); return six((i, level) => i >= 4 ? isSolidQ(rnd, level, s[i % 4], ([LOOK3[s[i % 4]], ...SOLIDS4, "box", "pyramid"] as (FlatKind | SolidKind)[]).slice(0, 4)) : nameSolid(rnd, level, s[i % 4])); },
  select3: (rnd: Rnd): Question[] => { const s = shuffled(rnd, SOLIDS4); return six((i, level) => isSolidQ(rnd, level, s[i % 4], i < 2 ? SOLIDS4 : i < 4 ? ["sphere", "cube", "cone", "cylinder", "box", "pyramid"] as SolidKind[] : ([LOOK3[s[i % 4]], ...SOLIDS4, "box", "pyramid"] as (FlatKind | SolidKind)[]).slice(0, 4))); },
  solid: (want: Solid4) => (rnd: Rnd): Question[] => [isSolidQ(rnd, "easy", want, SOLIDS4), shapedLike(rnd, "easy", want), countSolids(rnd, "medium", want, int(rnd, 2, 3), int(rnd, 2, 3)),
    isSolidQ(rnd, "medium", want, [LOOK3[want], ...shuffled(rnd, ["sphere", "cube", "cone", "cylinder", "box", "pyramid"] as SolidKind[])]),
    want === "sphere" ? noFlatFaces(rnd, "hard") : faceShape(rnd, "hard", want), facesCount(rnd, "hard", want)],
  world2: (rnd: Rnd): Question[] => { const o = shuffled(rnd, FLAT_OBJ), f = shuffled(rnd, FAMS);
    return [whatShape(rnd, "easy", o[0]), whatShape(rnd, "easy", o[1]), shapedLike(rnd, "medium", f[0]), whatShape(rnd, "medium", o[2]), shapedLike(rnd, "hard", f[1]), shapedLike(rnd, "hard", f[2])]; },
  world3a: (rnd: Rnd): Question[] => { const o = shuffled(rnd, SOLID_OBJ.filter((x) => x !== "icecream")), s = shuffled(rnd, SOLIDS4);
    return [whatShape(rnd, "easy", o[0]), whatShape(rnd, "easy", o[1]), shapedLike(rnd, "medium", s[0]), whatShape(rnd, "medium", o[2]), shapedLike(rnd, "hard", s[1]), shapedLike(rnd, "hard", s[2])]; },
  world3b: (rnd: Rnd): Question[] => { const o = shuffled(rnd, SOLID_OBJ), s = shuffled(rnd, SOLIDS4);
    const rest = o.filter((x) => x !== "icecream" && x !== o[0] && x !== o[1]);
    return [shapedLike(rnd, "easy", s[0]), sameShape(rnd, "easy", o[0]), sameShape(rnd, "medium", o[1]), whatShape(rnd, "medium", rest[0]), whatShape(rnd, "hard", rest[1]), sameShape(rnd, "hard", o[3])]; },
  solidsAbove: (rnd: Rnd): Question[] => six((i, level) => aboveBelow(rnd, level, i % 2 ? "below" : "above", SCENE_SOLIDS, "shape", i >= 4)),
  solidsBeside: (rnd: Rnd): Question[] => six((i, level) => besideQ(rnd, level, i % 2 ? "beside" : "next to", SCENE_SOLIDS, "shape", i >= 2)),
  thingsAbove: (rnd: Rnd): Question[] => six((i, level) => aboveBelow(rnd, level, i % 2 ? "below" : "above", SOLID_OBJ, "thing", i >= 4)),
  thingsBeside: (rnd: Rnd): Question[] => six((i, level) => besideQ(rnd, level, i % 2 ? "beside" : "next to", SOLID_OBJ, "thing", i >= 2)),
  frontBehind: (rnd: Rnd): Question[] => six((i, level) => frontBehind(rnd, level, i % 2 ? "in front of" : "behind", i >= 4 ? 4 : 3)),
};
const FLAT2D: IntroPart = { heading: "Flat shapes", text: "A circle is round all the way, with no corners. A triangle is closed, with 3 straight sides and 3 corners. A square has 4 equal sides and 4 square corners. A rectangle has 4 sides and 4 square corners. A hexagon has 6 sides and 6 corners." };
const SAME_SHAPE: IntroPart = { heading: "Turned or coloured", text: "A shape stays the same shape when it is turned, big or small, or of another colour. Look at its sides and corners, not its colour." };
const SOLID3D: IntroPart = { heading: "Solid shapes", text: "A sphere is round all over, like a ball. A cube has 6 flat faces, all squares. A cone has one flat face, a circle, and a point. A cylinder has two flat faces, both circles, and a curved side." };
const FLATSOLID: IntroPart = { heading: "Flat or solid", text: "A flat shape is like a shape cut out of paper. A solid shape stands up: you could hold it in your hand, and it has a shadow." };
const exStar = ex("A star has 5 points: it is not a circle, a triangle, a square, a rectangle or a hexagon. It is **a star**.");
const exEgg = ex("An egg is round, but not round all over like a ball: it is **not a sphere**.");
const exPos = ex("A cat sleeps **under** the table, a lamp hangs **over** it, and a chair stands **at its side**.");
const I12 = {
  flatSolid: [FLATSOLID, ex("A drawing of a ball on paper is flat; the ball you play with is **solid**.")],
  circles: [{ heading: "Circles", text: "A circle is round all the way, the same all around, with no straight sides and no corners. An oval is stretched long, and half a circle has a straight side: they are not circles." }, SAME_SHAPE, exStar],
  triangles: [{ heading: "Triangles", text: "A triangle has 3 straight sides and 3 corners, and it is closed: its sides all meet. A shape with a curved side, or with a gap, is not a triangle." }, SAME_SHAPE, exStar],
  sortCircles: [{ heading: "Sorting circles", text: "Put the circles together: every shape that is round all the way, big or small, of any colour. Ovals and half circles go in another group." }, exStar],
  curved: [{ heading: "Curved and straight", text: "A straight side is a line. A curved part bends, like the edge of a circle. Some shapes have only straight sides, some are curved all the way round, and some have both. A circle has no corners." }, exStar],
  squares: [{ heading: "Squares", text: "A square has 4 sides, all the same length, and 4 square corners, like the corner of a page. A long rectangle is not a square, and neither is a diamond with pointed corners." }, SAME_SHAPE, exStar],
  rectangles: [{ heading: "Rectangles", text: "A rectangle has 4 straight sides and 4 square corners, like the corner of a page. A slanted shape has 4 sides, but its corners are not square corners." }, SAME_SHAPE, exStar],
  equalSides: [{ heading: "Equal sides", text: "Sides are equal when they are all the same length. A square has 4 equal sides; a long rectangle does not. Compare the sides of each shape." }, ex("A stop sign has 8 sides, all the same length: **8 equal sides**.")],
  squareCorners: [{ heading: "Square corners", text: "A square corner is like the corner of a page or a book. A square and a rectangle have 4 square corners; some triangles have 1; many shapes have none." }, ex("The corner of a table is **a square corner**.")],
  hexagons: [{ heading: "Hexagons", text: "A hexagon has 6 straight sides and 6 corners. A shape with 5 sides or 8 sides is not a hexagon." }, SAME_SHAPE, exStar],
  name2: [FLAT2D, SAME_SHAPE, exStar],
  name3: [SOLID3D, exEgg],
  sphere: [SOLID3D, { heading: "Spheres", text: "A sphere is round all over and has no flat faces: it rolls in every direction. A flat circle is not a sphere." }, exEgg],
  cube: [SOLID3D, { heading: "Cubes", text: "A cube has 6 flat faces, and every face is a square of the same size. A long box is not a cube. A flat square is not a cube either." }, exEgg],
  cone: [SOLID3D, { heading: "Cones", text: "A cone has one flat face at the bottom, a circle, and a point at the top. A flat triangle is not a cone." }, exEgg],
  cylinder: [SOLID3D, { heading: "Cylinders", text: "A cylinder has two flat faces, both circles, at its ends, and a curved side between them. A flat rectangle is not a cylinder." }, exEgg],
  world2: [FLAT2D, { heading: "Shapes around us", text: "Many things have the shape of a flat shape when we look at them from the front: look at their sides and corners." }, ex("A slice of bread can be **a square**.")],
  world3: [SOLID3D, { heading: "Shapes around us", text: "Many things are shaped like solid shapes: find the shape that has the same faces, points and round parts." }, ex("A marble is shaped like **a sphere**.")],
  above: [{ heading: "Above and below", text: "On the shelf, a thing above another is on the shelf right over it, in the same place. A thing below another is on the shelf right under it." }, exPos],
  aboveSolids: [{ heading: "Above and below", text: "On the shelf, a shape above another is on the shelf right over it, in the same place. A shape below another is on the shelf right under it." }, { heading: "The shapes", text: "Sphere, cube, cone, cylinder, and a long box: the box is longer than it is tall, so it is not a cube." }, exPos],
  beside: [{ heading: "Beside, next to", text: "Beside and next to mean the same: right at the side of the other thing, on the same shelf. A thing above or below is not beside it." }, exPos],
  besideSolids: [{ heading: "Beside, next to", text: "Beside and next to mean the same: right at the side of the other shape, on the same shelf. A shape above or below is not beside it." }, { heading: "The shapes", text: "Sphere, cube, cone, cylinder, and a long box: the box is longer than it is tall, so it is not a cube." }, exPos],
  front: [{ heading: "In front of, behind", text: "A thing in front of another is nearer to you and hides part of it. A thing behind another is at its back, partly hidden." }, exPos],
};

// ==== Topic 13: Analyze, Compare, and Create Shapes ====
/** Polygons whose sides and corners a child can count (no curved parts, closed). */
const POLYS: FlatKind[] = ["triangle", "triangle2", "triangle3", "square", "rectangle", "rectangle2", "rhombus", "trapezoid", "parallelogram", "pentagon", "hexagon", "octagon"];
/** "How many vertices does this shape have?" (a vertex is a corner). */
function vertQ(rnd: Rnd, level: Level, k: FlatKind, c: number, rot: number): Question {
  const n = FLAT[k].corners, opts = four(rnd, n, 0, 9);
  return make(level, "How many vertices does this shape have?", String(n), opts.filter((o) => o !== n).map((o) => [String(o), `A vertex is a corner, where two sides meet. Point to each corner once: this shape has ${n}, not ${o}.`]),
    `${n}. A vertex is a corner, where two sides meet: this shape has ${n} ${n === 1 ? "vertex" : "vertices"}.`, { pic: flatPic(k, c, rot) });
}
const sidesQ = (rnd: Rnd, level: Level, k: FlatKind, c: number, rot: number): Question => ({ ...thisShape(rnd, level, k, "sides", c), pic: flatPic(k, c, rot) });
/** "Which shape has 5 vertices?" / "Which shape has 4 sides?" / "… no vertices?" / "… no straight sides?" (exactly one of four). */
function countPick(rnd: Rnd, level: Level, what: "vertices" | "sides", n: number): Question {
  const val = (k: FlatKind) => (what === "vertices" ? FLAT[k].corners : FLAT[k].sides), pool: FlatKind[] = n === 0 ? ["circle", "oval"] : POLYS;
  const right = pick(rnd, pool.filter((k) => val(k) === n)), wrong = shuffled(rnd, POLYS.filter((k) => val(k) !== n)).filter((k, i, a) => a.findIndex((x) => val(x) === val(k)) === i).slice(0, 3);
  const q = n === 0 ? (what === "vertices" ? "Which shape has no vertices?" : "Which shape has no straight sides?") : `Which shape has ${n} ${what}?`;
  return flatPick(rnd, level, q, right, wrong, (k) => `This shape has ${val(k)} ${what}.`, n === 0 ? (what === "vertices" ? "It is round: it has no corners at all." : "It is round all the way: no straight sides.") : `It has ${n} ${what}.`);
}
/** "Which shape has the same number of sides as this one?" / "… more corners than this one?" / "… fewer sides than this one?" */
function compareQ(rnd: Rnd, level: Level, rel: "same" | "more" | "fewer", what: "sides" | "corners"): Question {
  const val = (k: FlatKind) => (what === "sides" ? FLAT[k].sides : FLAT[k].corners);
  for (;;) {
    const me = pick(rnd, POLYS.filter((k) => val(k) >= 4 && val(k) <= 6)), ok = (k: FlatKind) => (rel === "same" ? val(k) === val(me) : rel === "more" ? val(k) > val(me) : val(k) < val(me));
    const rights = POLYS.filter((k) => k !== me && ok(k)), wrongs = shuffled(rnd, POLYS.filter((k) => k !== me && !ok(k))).filter((k, i, a) => a.findIndex((x) => x === k || (MEMBERS.square.includes(k) && MEMBERS.square.includes(x))) === i);
    if (!rights.length || wrongs.length < 3) continue;
    const right = pick(rnd, rights), q = rel === "same" ? `Which shape has the same number of ${what} as this one?` : `Which shape has ${rel === "more" ? "more" : "fewer"} ${what} than this one?`;
    const word = rel === "same" ? "the same number of" : rel === "more" ? "more" : "fewer";
    const qq = flatPick(rnd, level, q, right, wrongs.slice(0, 3), (k) => `This shape has ${val(k)} ${what}, and the shape in the question has ${val(me)}: not ${word}.`, `It has ${val(right)} ${what}, and the shape in the question has ${val(me)}: ${word}.`);
    return { ...qq, pic: flatPic(me, 5, 0) };
  }
}
/** Sentences about one shape or two: exactly one of four is true. */
type Stmt = { text: string; ok: (k: FlatKind) => boolean };
const STMTS = (both: boolean): Stmt[] => {
  const s = (t: string) => (both ? `Both have ${t}.` : `It has ${t}.`);
  return [3, 4, 5, 6].map((n) => ({ text: s(`${n} sides`), ok: (k: FlatKind) => !FLAT[k].curved && FLAT[k].sides === n } as Stmt)).concat([
    { text: s("curved parts"), ok: (k) => FLAT[k].curved }, { text: s("only straight sides"), ok: (k) => !FLAT[k].curved }, { text: s("4 square corners"), ok: (k) => FLAT[k].sq === 4 },
    { text: s("no corners"), ok: (k) => FLAT[k].corners === 0 }, { text: s("all sides the same length"), ok: (k) => !FLAT[k].curved && FLAT[k].equal },
  ]);
};
function alikeQ(rnd: Rnd, level: Level, pair: [FlatKind, FlatKind]): Question {
  const list = STMTS(true), t = list.filter((x) => x.ok(pair[0]) && x.ok(pair[1])), f = list.filter((x) => !(x.ok(pair[0]) && x.ok(pair[1])));
  const right = pick(rnd, t), wrong = shuffled(rnd, f).slice(0, 3);
  const name = (i: number) => `the ${COLOUR[i === 0 ? 0 : 4]} ${flatName(pair[i]).replace(/^an? /, "")}`, why = (x: Stmt) => [0, 1].filter((i) => !x.ok(pair[i])).map(name).join(" and ");
  return make(level, "How are these two shapes alike?", right.text, wrong.map((x) => [x.text, `Not true for ${why(x)}.`]), `${right.text} That is true for both shapes.`,
    { pic: { kind: "shapes", items: [{ s: pair[0], c: 0, rot: 0 }, { s: pair[1], c: 4, rot: 0 }] } });
}
function trueAboutQ(rnd: Rnd, level: Level, k: FlatKind): Question {
  const list = STMTS(false), t = list.filter((x) => x.ok(k)), f = list.filter((x) => !x.ok(k));
  const right = pick(rnd, t), wrong = shuffled(rnd, f).slice(0, 3);
  return make(level, "Which sentence is true about this shape?", right.text, wrong.map((x) => [x.text, `Not true: this shape has ${FLAT[k].curved ? "curved parts" : `${FLAT[k].sides} straight sides`} and ${FLAT[k].corners === 0 ? "no corners" : `${FLAT[k].corners} corners`}.`]), `${right.text} Look at its sides and corners.`, { pic: flatPic(k, int(rnd, 0, 5), 0) });
}
const ALIKE: [FlatKind, FlatKind][] = [["circle", "oval"], ["square", "rectangle"], ["square", "rhombus"], ["triangle", "triangle2"], ["rectangle", "trapezoid"], ["pentagon", "hexagon"], ["semicircle", "circle"], ["triangle3", "square"], ["hexagon", "hexagon"], ["rectangle2", "parallelogram"]];

// ---- solid shapes: what they can do, their faces, vertices, edges ----
const ALL_SOLIDS: SolidKind[] = ["sphere", "cube", "cone", "cylinder", "box", "pyramid"];
const ROLL: SolidKind[] = ["sphere", "cylinder", "cone"], STACK: SolidKind[] = ["cube", "cylinder", "box"];
const sName = (k: SolidKind) => (k === "box" ? "a box" : k === "pyramid" ? "a pyramid" : an(k));
/** Four solids as the answers; `ok` true for exactly one. */
function solidPick(rnd: Rnd, level: Level, question: string, right: SolidKind, wrongs: SolidKind[], rightWhy: string, wrongWhy: (k: SolidKind) => string, extra: Partial<Question> = {}): Question {
  const cs = shuffled(rnd, [0, 1, 2, 3, 4, 5]), list = [right, ...shuffled(rnd, wrongs).slice(0, 3)];
  return pickOne(rnd, level, question, list.map((k, i) => ({ label: `${an(COLOUR[cs[i]])} ${k}`, pic: solidPic(k, cs[i]), ok: i === 0, why: i === 0 ? rightWhy : wrongWhy(k) })), extra);
}
const rollQ = (rnd: Rnd, level: Level) => solidPick(rnd, level, "Which shape can roll?", pick(rnd, ROLL), ["cube", "box", "pyramid"], "It has a curved side, so it can roll.", (k) => `${cap(sName(k))} has only flat faces: it slides, but it cannot roll.`);
const stackQ = (rnd: Rnd, level: Level) => solidPick(rnd, level, "Which shape can you stack another one on?", pick(rnd, STACK), ["sphere", "cone", "pyramid"], "Its top is a flat face, so another shape can stand on it.", (k) => `${cap(sName(k))} has ${k === "sphere" ? "no flat face on top" : "a point at the top"}: nothing can stand on it.`);
const rollStackQ = (rnd: Rnd, level: Level) => solidPick(rnd, level, "Which shape can roll and can also be stacked?", "cylinder", ["sphere", "cube", "box", "cone"], "Its curved side lets it roll, and its flat top lets another shape stand on it.",
  (k) => (ROLL.includes(k) ? `${cap(sName(k))} can roll, but nothing can stand on its top.` : `${cap(sName(k))} can be stacked, but it cannot roll.`));
const pointQ = (rnd: Rnd, level: Level) => solidPick(rnd, level, "Which shape has a curved side and a point at the top?", "cone", ["cylinder", "sphere", "pyramid", "cube"], "A cone has a curved side, a flat circle at the bottom and a point at the top.",
  (k) => (k === "pyramid" ? "A pyramid has a point, but its sides are flat triangles, not curved." : k === "cylinder" ? "A cylinder has a curved side, but no point: its top is a flat circle." : `${cap(sName(k))} has no point at the top.`));
const squareFacesQ = (rnd: Rnd, level: Level) => solidPick(rnd, level, "Which shape has 6 faces that are all squares?", "cube", ["box", "pyramid", "cylinder", "sphere"], "A cube has 6 flat faces, all squares of the same size.",
  (k) => (k === "box" ? "The box has 6 faces, but some are long rectangles, not squares." : k === "pyramid" ? "A pyramid has 5 faces: 4 triangles and a square." : `${cap(sName(k))} does not have 6 square faces.`));
/** The flat faces of each solid (the drawn box: 6 long rectangles; the pyramid: a square and triangles). */
const FACE_OF: Record<SolidKind, Fam[]> = { sphere: [], cube: ["square"], cone: ["circle"], cylinder: ["circle"], box: ["rectangle"], pyramid: ["square", "triangle"] };
/** "Which solid shape has a face like this one?" (the flat shape in the question; exactly one solid has it). */
function faceLike(rnd: Rnd, level: Level, f: Fam): Question {
  const has = ALL_SOLIDS.filter((k) => FACE_OF[k].includes(f)), right = pick(rnd, has), wrong = ALL_SOLIDS.filter((k) => !FACE_OF[k].includes(f) && !(f === "rectangle" && FACE_OF[k].includes("square")));
  return solidPick(rnd, level, "Which solid shape has a face like this one?", right, wrong, `${cap(sName(right))} has a flat face shaped like ${an(f)}.`, (k) => (FACE_OF[k].length ? `The flat faces of ${sName(k)} are ${FACE_OF[k].map((x) => `${x}s`).join(" and ")}, not ${f}s.` : `${cap(sName(k))} has no flat faces.`),
    { pic: flatPic(MEMBERS[f][0], 2, 0) });
}
/** The face at the bottom of each solid as drawn. */
const BOTTOM: Record<SolidKind, Fam | null> = { sphere: null, cube: "square", cone: "circle", cylinder: "circle", box: "rectangle", pyramid: "square" };
/** "You trace around the bottom of this shape. Which flat shape do you draw?" */
function traceQ(rnd: Rnd, level: Level, k: SolidKind): Question {
  const f = BOTTOM[k]!, wrong = (["circle", "square", "triangle", "rectangle", "hexagon"] as Fam[]).filter((x) => x !== f && !(f === "square" && x === "rectangle") && !(f === "rectangle" && x === "square"));
  const q = flatPick(rnd, level, "You trace around the bottom of this shape. Which flat shape do you draw?", MEMBERS[f][0], shuffled(rnd, wrong).slice(0, 3).map((x) => MEMBERS[x][0]),
    (x) => `Not ${flatName(x)}: the bottom of ${sName(k)} is ${an(f)}.`, `The bottom of ${sName(k)} is a flat ${f}: tracing around it draws ${an(f)}.`);
  return { ...q, pic: solidPic(k, int(rnd, 0, 5)) };
}
/** Vertices, edges and faces of a cube, a box and a pyramid. */
const VEF: Record<"cube" | "box" | "pyramid", Record<"vertices" | "edges" | "faces", number>> = { cube: { vertices: 8, edges: 12, faces: 6 }, box: { vertices: 8, edges: 12, faces: 6 }, pyramid: { vertices: 5, edges: 8, faces: 5 } };
const VEF_WHAT = { vertices: "A vertex is a corner, where edges meet", edges: "An edge is a line where two faces meet", faces: "A face is a flat side" };
function vefQ(rnd: Rnd, level: Level, k: "cube" | "box" | "pyramid", what: "vertices" | "edges" | "faces"): Question {
  const n = VEF[k][what], opts = four(rnd, n, 0, 14), hidden = k === "pyramid" ? "Some are at the back, out of sight: a pyramid has a square at the bottom and 4 triangles meeting at the top." : `Some are at the back, out of sight: ${sName(k)} has a top and a bottom, a front and a back, and two sides.`;
  return make(level, `How many ${what} does this shape have?`, String(n), opts.filter((o) => o !== n).map((o) => [String(o), o < n ? `You counted only the ones you can see. ${hidden}` : `You counted some ${what} two times. ${VEF_WHAT[what]}.`]),
    `${n}. ${VEF_WHAT[what]}: ${sName(k)} has ${n} ${what}. ${hidden}`, { pic: solidPic(k, int(rnd, 0, 5)) });
}

// ---- putting shapes together, building with sticks and cubes ----
const COMP: Record<CompId, { makes: Fam; n: number; piece: string }> = {
  sq2tri: { makes: "square", n: 2, piece: "triangles" }, rect2sq: { makes: "rectangle", n: 2, piece: "squares" }, rect2tri: { makes: "rectangle", n: 2, piece: "triangles" },
  circ2half: { makes: "circle", n: 2, piece: "half circles" }, hex2trap: { makes: "hexagon", n: 2, piece: "pieces" }, hex6tri: { makes: "hexagon", n: 6, piece: "triangles" },
  sq4sq: { makes: "square", n: 4, piece: "small squares" }, tri2tri: { makes: "triangle", n: 2, piece: "triangles" }, sq2rect: { makes: "square", n: 2, piece: "rectangles" }, rect3sq: { makes: "rectangle", n: 3, piece: "squares" },
};
/** "Which shape do these pieces make?" (put together, or apart to fit together in the mind). */
function composeQ(rnd: Rnd, level: Level, id: CompId, apart: boolean): Question {
  const { makes, n, piece } = COMP[id], names = (["circle", "triangle", "square", "rectangle", "hexagon"] as Fam[]).filter((x) => x !== makes && !(makes === "square" && x === "rectangle"));
  return make(level, apart ? "These pieces fit together. Which shape do they make?" : "Which shape do these pieces make together?", makes, shuffled(rnd, names).slice(0, 3).map((x) => [x, `Look at the outside edge of all the pieces together: it is not ${an(x)}. ${cap(DESC[makes].replace(/^it /, "it "))}: it is ${an(makes)}.`]),
    `${makes}. ${n === 2 ? "The two" : `The ${W(n)}`} ${piece} together make ${an(makes)}: ${DESC[makes]}.`, { pic: { kind: "compose", id, apart } });
}
/** "How many triangles make this hexagon?" */
function piecesQ(rnd: Rnd, level: Level, id: CompId): Question {
  const { makes, n, piece } = COMP[id], opts = four(rnd, n, 1, 8);
  return make(level, `How many ${piece} make this ${makes}?`, String(n), opts.filter((o) => o !== n).map((o) => [String(o), `Point to each piece once and count: ${counting(n)}.`]), `${n}. Point to each piece once and count: ${counting(n)}.`, { pic: { kind: "compose", id, apart: false } });
}
/** Shapes built with sticks: one stick for each side. */
function sticksName(rnd: Rnd, level: Level, k: FlatKind): Question {
  const fam = FLAT[k].fam!, names = (["circle", "triangle", "square", "rectangle", "hexagon"] as Fam[]).filter((x) => x !== fam && !(fam === "square" && x === "rectangle"));
  return make(level, "Which shape is built with these sticks?", fam, shuffled(rnd, names).slice(0, 3).map((x) => [x, `Count the sticks: each stick is one side. ${FLAT[k].sides} sides${fam === "square" ? " of the same length" : ""}: it is not ${an(x)}.`]),
    `${fam}. Each stick is one side: ${DESC[fam]}.`, { pic: { kind: "sticks", s: k } });
}
function sticksCount(rnd: Rnd, level: Level, fam: "triangle" | "square" | "hexagon" | "rectangle"): Question {
  const n = FLAT[MEMBERS[fam][0]].sides, opts = four(rnd, n, 1, 8);
  return make(level, `Each stick is one side. How many sticks do you need to build ${an(fam)}?`, String(n), opts.filter((o) => o !== n).map((o) => [String(o), `${cap(an(fam))} has ${n} sides, so it needs ${n} sticks, not ${o}.`]), `${n}. ${cap(DESC[fam].replace(/^it /, `${an(fam)} `))}: one stick for each side.`);
}
function sticksSix(rnd: Rnd, level: Level): Question {
  return make(level, "Each stick is one side. Which shape can you build with 6 sticks?", "hexagon", shuffled(rnd, ["triangle", "square", "circle"]).map((x) => [x, x === "circle" ? "A circle has no straight sides: sticks cannot make it." : `${cap(an(x))} has ${x === "triangle" ? 3 : 4} sides, so it needs ${x === "triangle" ? 3 : 4} sticks, not 6.`]),
    "hexagon. A hexagon has 6 sides: one stick for each.");
}
function claysQ(rnd: Rnd, level: Level, k: FlatKind): Question {
  const n = FLAT[k].corners, opts = four(rnd, n, 1, 8);
  return make(level, "A ball of clay holds the sticks at each corner. How many balls of clay are there?", String(n), opts.filter((o) => o !== n).map((o) => [String(o), `Point to each ball once and count: one at each corner, ${counting(n)}.`]), `${n}. One ball at each corner: ${counting(n)}.`, { pic: { kind: "sticks", s: k } });
}
/** Small cubes built into a big cube (2 × 2 × 2) or a long box (a row of 3 or 4). */
const BIG_CUBE: [number, number, number][] = [0, 1].flatMap((z) => [0, 1].flatMap((y) => [0, 1].map((x) => [x, y, z] as [number, number, number])));
const ROW = (n: number): [number, number, number][] => Array.from({ length: n }, (_, x) => [x, 0, 0]);
function buildName(rnd: Rnd, level: Level, big: boolean, n = 3): Question {
  const right = big ? "cube" : "box", names = ["sphere", "cone", "cylinder", big ? "box" : "cube"];
  const label = (x: string) => (x === "box" ? "a long box" : an(x));
  return make(level, "Which solid shape do these small cubes build?", label(right), shuffled(rnd, names).slice(0, 3).map((x) => [label(x), x === "cube" ? "A cube is as long as it is tall and wide: this shape is long." : x === "box" ? "This shape is as long as it is tall and wide, with square faces: it is a cube, not a long box." : `${cap(an(x))} is round in places: cubes build only flat faces.`]),
    `${label(right)}. ${big ? "Two cubes long, two wide and two tall: all its faces are squares, so it is a cube." : `${cap(W(n))} cubes in a row make a long box: some faces are long rectangles.`}`, { pic: { kind: "build", cells: big ? BIG_CUBE : ROW(n) } });
}
function buildCount(rnd: Rnd, level: Level, n: number): Question {
  const opts = four(rnd, n, 1, 8);
  return make(level, "How many small cubes build this shape?", String(n), opts.filter((o) => o !== n).map((o) => [String(o), `Point to each small cube once and count: ${counting(n)}.`]), `${n}. Point to each small cube once and count: ${counting(n)}.`, { pic: { kind: "build", cells: ROW(n) } });
}
function unrollQ(rnd: Rnd, level: Level): Question {
  return make(level, "You take apart a cylinder and lay its curved side flat. Which flat shape is it?", "rectangle", shuffled(rnd, ["circle", "triangle", "hexagon"]).map((x) => [x, `Not ${an(x)}: the curved side of a can's label, laid flat, has 4 straight sides and 4 square corners.`]),
    "rectangle. Lay the label of a can flat: 4 straight sides and 4 square corners, a rectangle. The two ends are circles.");
}

const T13 = {
  vertices: (rnd: Rnd): Question[] => [vertQ(rnd, "easy", pick(rnd, ["triangle", "square"] as FlatKind[]), int(rnd, 0, 5), 0), countPick(rnd, "easy", "vertices", 3), vertQ(rnd, "medium", pick(rnd, ["pentagon", "hexagon", "trapezoid"] as FlatKind[]), int(rnd, 0, 5), 0),
    countPick(rnd, "medium", "vertices", 0), vertQ(rnd, "hard", pick(rnd, ["octagon", "hexagon", "triangle3"] as FlatKind[]), int(rnd, 0, 5), pick(rnd, [20, 180, 200])), countPick(rnd, "hard", "vertices", pick(rnd, [5, 6]))],
  sides: (rnd: Rnd): Question[] => [sidesQ(rnd, "easy", pick(rnd, ["triangle", "square"] as FlatKind[]), int(rnd, 0, 5), 0), countPick(rnd, "easy", "sides", 4), sidesQ(rnd, "medium", pick(rnd, ["pentagon", "hexagon", "parallelogram"] as FlatKind[]), int(rnd, 0, 5), 0),
    countPick(rnd, "medium", "sides", 0), sidesQ(rnd, "hard", pick(rnd, ["octagon", "hexagon", "triangle2"] as FlatKind[]), int(rnd, 0, 5), pick(rnd, [20, 180, 200])), countPick(rnd, "hard", "sides", pick(rnd, [5, 6]))],
  compareSC: (rnd: Rnd): Question[] => [compareQ(rnd, "easy", "same", "sides"), compareQ(rnd, "easy", "same", "corners"), compareQ(rnd, "medium", "more", "sides"), compareQ(rnd, "medium", "fewer", "corners"), compareQ(rnd, "hard", "more", "corners"), compareQ(rnd, "hard", "fewer", "sides")],
  attributes: (rnd: Rnd): Question[] => { const p = shuffled(rnd, ALIKE); return [trueAboutQ(rnd, "easy", pick(rnd, ["triangle", "square", "circle"] as FlatKind[])), alikeQ(rnd, "easy", p[0]), trueAboutQ(rnd, "medium", pick(rnd, ["rectangle", "hexagon", "oval", "pentagon"] as FlatKind[])),
    alikeQ(rnd, "medium", p[1]), alikeQ(rnd, "hard", p[2]), trueAboutQ(rnd, "hard", pick(rnd, ["semicircle", "rhombus", "trapezoid", "triangle2"] as FlatKind[]))]; },
  describe: (rnd: Rnd): Question[] => [rollQ(rnd, "easy"), stackQ(rnd, "easy"), pointQ(rnd, "medium"), noFlatFaces(rnd, "medium"), rollStackQ(rnd, "hard"), squareFacesQ(rnd, "hard")],
  faces: (rnd: Rnd): Question[] => { const e = shuffled(rnd, ["circle", "square"] as Fam[]), h = shuffled(rnd, ["triangle", "rectangle"] as Fam[]); // hard: the faces of a pyramid and a long box
    return [faceLike(rnd, "easy", e[0]), faceShape(rnd, "easy", "cube"), faceLike(rnd, "medium", e[1]), faceShape(rnd, "medium", "cylinder"), faceLike(rnd, "hard", h[0]), faceLike(rnd, "hard", h[1])]; },
  traced: (rnd: Rnd): Question[] => { const k: SolidKind[] = [...shuffled(rnd, ["cube", "cylinder"] as SolidKind[]), ...shuffled(rnd, ["cone", "box"] as SolidKind[]), "pyramid", pick(rnd, ["box", "cone"] as SolidKind[])]; return six((i, level) => traceQ(rnd, level, k[i])); },
  vef: (rnd: Rnd): Question[] => [vefQ(rnd, "easy", "cube", "faces"), vefQ(rnd, "easy", "pyramid", "faces"), vefQ(rnd, "medium", "cube", "vertices"), vefQ(rnd, "medium", "pyramid", "vertices"), vefQ(rnd, "hard", pick(rnd, ["cube", "box"] as const), "edges"), vefQ(rnd, "hard", "pyramid", "edges")],
  compose: (rnd: Rnd): Question[] => { const easy = shuffled(rnd, ["sq2tri", "rect2sq", "circ2half", "sq2rect"] as CompId[]), hard = shuffled(rnd, ["hex2trap", "tri2tri", "rect2tri", "sq2tri"] as CompId[]);
    return [composeQ(rnd, "easy", easy[0], false), composeQ(rnd, "easy", easy[1], false), piecesQ(rnd, "medium", pick(rnd, ["hex6tri", "rect3sq"] as CompId[])), composeQ(rnd, "medium", easy[2], true), composeQ(rnd, "hard", hard[0], true), piecesQ(rnd, "hard", pick(rnd, ["sq4sq", "hex6tri"] as CompId[]))]; },
  sticks: (rnd: Rnd): Question[] => [sticksName(rnd, "easy", pick(rnd, ["triangle", "square"] as FlatKind[])), sticksCount(rnd, "easy", "triangle"), sticksName(rnd, "medium", pick(rnd, ["rectangle", "hexagon", "triangle3"] as FlatKind[])),
    claysQ(rnd, "medium", pick(rnd, ["square", "pentagon", "hexagon"] as FlatKind[])), sticksCount(rnd, "hard", pick(rnd, ["hexagon", "rectangle"] as const)), sticksSix(rnd, "hard")],
  build: (rnd: Rnd): Question[] => [buildName(rnd, "easy", true), buildCount(rnd, "easy", int(rnd, 2, 4)), buildName(rnd, "medium", false, int(rnd, 3, 4)), facesCount(rnd, "medium", "cube"), faceShape(rnd, "hard", "cylinder"), unrollQ(rnd, "hard")],
};
const VERT: IntroPart = { heading: "Sides and vertices", text: "A side is a straight line of a shape. A vertex is a corner, where two sides meet; more than one are vertices. Point to each side, or each corner, once and count." };
const exStar13 = ex("A star has 10 sides and **10 vertices**: 5 points out and 5 corners in.");
const I13 = {
  vertices: [VERT, { heading: "Round shapes", text: "A circle or an oval is round: no straight sides and no vertices." }, exStar13],
  sides: [VERT, { heading: "Round shapes", text: "A circle or an oval is round: it has no straight sides." }, exStar13],
  compare: [VERT, { heading: "Comparing", text: "Count the sides or the corners of both shapes, then compare the numbers: the same, more or fewer." }, exStar13],
  attributes: [VERT, { heading: "Alike and different", text: "To compare shapes, look at the number of sides and corners, curved parts, square corners, and sides of the same length. Two shapes are alike in a way when it is true for both." }, ex("A star and a stop sign both have **only straight sides**.")],
  describe: [SOLID3D, { heading: "What solid shapes do", text: "A shape with a curved side can roll. A shape with a flat top can have another shape stacked on it. A cone has a point at the top." }, ex("A marble rolls; a book can be stacked: **a book does not roll**.")],
  faces: [SOLID3D, { heading: "Faces", text: "A face is a flat side of a solid shape. The faces of a cube are squares; a cylinder has two circle faces; a cone has one circle face; a long box has rectangle faces; a pyramid has triangle faces and a square at the bottom." }, ex("The faces of a dice-shaped eraser are **squares**.")],
  traced: [{ heading: "Tracing", text: "Stand a solid shape on paper and draw around its bottom: you draw the flat face it stands on. A can draws a circle; a cube draws a square." }, ex("A juice box stands on a rectangle: tracing it draws **a rectangle**.")],
  vef: [{ heading: "Faces, edges, vertices", text: "A face is a flat side. An edge is a line where two faces meet. A vertex is a corner, where edges meet. Some are at the back, out of sight: think of the whole shape." }, { heading: "Cube and pyramid", text: "A cube has a top, a bottom, a front, a back and two sides. A pyramid has a square at the bottom and triangles meeting at the top." }, ex("A tent shaped like a triangle on each end has **2 triangle faces**.")],
  compose: [{ heading: "Putting shapes together", text: "Small shapes can be put together to make a bigger shape. Look at the outside edge of all the pieces together to name the big shape." }, FLAT2D, ex("Two half moons of a cookie put together make **a whole round cookie**.")],
  sticks: [{ heading: "Building with sticks", text: "Each stick is one side of the shape, and a ball of clay holds the sticks together at each corner. Count the sticks to know the sides." }, FLAT2D, ex("A star built with sticks needs **10 sticks**.")],
  build: [{ heading: "Building with cubes", text: "Small cubes can be built into a bigger solid shape: as long as tall and wide, it is a cube; longer, it is a long box." }, { heading: "Taking apart", text: "A cube has 6 square faces. A cylinder has two circle ends, and its curved side laid flat is a rectangle." }, ex("Cut open a cereal box and lay it flat: you see **6 rectangles**.")],
};

// ==== Topic 14: Describe and Compare Measurable Attributes (owner, 1 Dec 2026: generators, like Topics 12–13) ====
const LTH: LenThing[] = ["pencil", "crayon", "ribbon", "chopstick", "paintbrush"];
const HTH: HThing[] = ["candle", "bottle", "tree", "lamp", "vase"];
const HNAME: Record<HThing, string> = { candle: "candle", bottle: "bottle", tree: "tree", lamp: "lamp", vase: "vase" };
/** Four different numbers from lo to hi, at least `gap` apart. */
function spread(rnd: Rnd, lo: number, hi: number, gap: number): number[] {
  for (;;) { const ns = shuffled(rnd, Array.from({ length: hi - lo + 1 }, (_, i) => lo + i)).slice(0, 4), s = [...ns].sort((a, b) => a - b); if (s.every((x, i) => i === 0 || x - s[i - 1] >= gap)) return ns; }
}
type Rel = "longest" | "shortest" | "longer" | "shorter";
/** Lengths: four things in rows from a start line (`aligned`), or not lined up (the trap: the end that sticks out
 * furthest is not the longest thing). */
function lenPick(rnd: Rnd, level: Level, rel: Rel, aligned: boolean): Question {
  for (;;) {
    const ts = shuffled(rnd, LTH).slice(0, 4), lens = spread(rnd, 3, 10, aligned ? 1 : 2), offs = ts.map((_, i) => (aligned ? 0 : int(rnd, 0, 11 - lens[i])));
    const order = [0, 1, 2, 3].sort((a, b) => lens[a] - lens[b]), ends = lens.map((l, i) => l + offs[i]);
    const target = rel === "longer" ? order[2] : rel === "shorter" ? order[1] : -1, ans = rel === "longest" || rel === "longer" ? order[3] : order[0];
    if (!aligned) { const far = ends.indexOf(Math.max(...ends)), near = ends.indexOf(Math.min(...ends)); if ((rel === "longest" && far === ans) || (rel === "shortest" && near === ans)) continue; }
    const nm = (i: number) => `the ${ts[i]}`, word = rel === "longest" || rel === "longer" ? "longer" : "shorter";
    const question = rel === "longest" ? "Which is the longest?" : rel === "shortest" ? "Which is the shortest?" : `Which is ${rel} than the ${ts[target]}?`;
    const how = aligned ? "Each one starts at the line: look where each one ends." : "They do not start at the same place: compare how long each one is from its own start to its own end.";
    return make(level, question, nm(ans), [0, 1, 2, 3].filter((i) => i !== ans).map((i) => [nm(i), i === target ? `That is the ${ts[i]} itself.${rel === "longer" ? " Find one that is longer than it." : " Find one that is shorter than it."}` : `The ${ts[i]} is ${lens[i] > lens[ans] ? "longer" : "shorter"} than the ${ts[ans]}. ${how}`]),
      `${nm(ans)}. ${rel === "longest" ? `It is ${word} than all the others.` : rel === "shortest" ? `It is ${word} than all the others.` : `It is the only one ${word} than the ${ts[target]}.`} ${how}`, { pic: { kind: "lengths", items: ts.map((t, i) => ({ t, len: lens[i], off: offs[i] })) } });
  }
}
/** Heights: four things standing on the ground, or one on a box (the trap: its top is highest, but it is not the tallest). */
function hPick(rnd: Rnd, level: Level, rel: "tallest" | "shortest" | "taller" | "shorter", aligned: boolean): Question {
  for (;;) {
    const ts = shuffled(rnd, HTH).slice(0, 4), hs = spread(rnd, 3, 10, aligned ? 1 : 2), order = [0, 1, 2, 3].sort((a, b) => hs[a] - hs[b]);
    const target = rel === "taller" ? order[2] : rel === "shorter" ? order[1] : -1, ans = rel === "tallest" || rel === "taller" ? order[3] : order[0];
    const lifts = [0, 0, 0, 0];
    if (!aligned) { const j = rel === "tallest" ? order[2] : order[0]; lifts[j] = 11 - hs[j] >= 2 ? int(rnd, 2, Math.min(4, 11 - hs[j])) : 0; if (!lifts[j] || (rel === "tallest" && hs[j] + lifts[j] <= hs[ans])) continue; }
    const nm = (i: number) => `the ${HNAME[ts[i]]}`, word = rel === "tallest" || rel === "taller" ? "taller" : "shorter";
    const question = rel === "tallest" ? "Which is the tallest?" : rel === "shortest" ? "Which is the shortest?" : `Which is ${rel} than the ${HNAME[ts[target]]}?`;
    const how = aligned ? "They all stand on the ground: look where each one ends at the top." : "One of them stands on a box: measure each thing from its own bottom to its own top, not the box.";
    return make(level, question, nm(ans), [0, 1, 2, 3].filter((i) => i !== ans).map((i) => [nm(i), i === target ? `That is the ${HNAME[ts[i]]} itself. Find one that is ${word} than it.` : `The ${HNAME[ts[i]]} is ${hs[i] > hs[ans] ? "taller" : "shorter"} than the ${HNAME[ts[ans]]}. ${how}`]),
      `${nm(ans)}. ${target < 0 ? `It is ${word} than all the others.` : `It is the only one ${word} than the ${HNAME[ts[target]]}.`} ${how}`, { pic: { kind: "heights", items: ts.map((t, i) => ({ t, h: hs[i], lift: lifts[i] })) } });
  }
}
/** Containers in the order of their size in life: the cups that fill them always follow that order. */
const CONT: Container[] = ["bowl", "vase", "jug", "pot", "bucket"];
/** k containers (in size order) and the cups that fill each, growing with the size. */
function contCups(rnd: Rnd, k: number): [Container[], number[]] {
  const cs = shuffled(rnd, CONT).slice(0, k).sort((a, b) => CONT.indexOf(a) - CONT.indexOf(b)), n = shuffled(rnd, [1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, k).sort((a, b) => a - b);
  const order = shuffled(rnd, cs.map((_, i) => i));
  return [order.map((i) => cs[i]), order.map((i) => n[i])];
}
function fillPick(rnd: Rnd, level: Level, most: boolean): Question {
  const [cs, n] = contCups(rnd, 4), best = n.indexOf(most ? Math.max(...n) : Math.min(...n));
  return make(level, `Which holds the ${most ? "most" : "least"} water?`, `the ${cs[best]}`, [0, 1, 2, 3].filter((i) => i !== best).map((i) => [`the ${cs[i]}`, `The ${cs[i]} holds ${of(n[i], ["cup", "cups"])} of water, and the ${cs[best]} holds ${n[best]}: ${most ? "more" : "less"}.`]),
    `the ${cs[best]}. Count the cups under each one: the ${cs[best]} holds ${of(n[best], ["cup", "cups"])}, the ${most ? "most" : "least"} of all.`, { pic: { kind: "fill", items: cs.map((c, i) => ({ c, cups: n[i] })) } });
}
function fillCount(rnd: Rnd, level: Level, n: number): Question {
  const c = CONT[Math.min(4, Math.floor((n - 1) / 2))], opts = four(rnd, n, 1, 10); // a bigger container for more cups
  return make(level, `How many cups of water fill the ${c}?`, String(n), opts.filter((o) => o !== n).map((o) => [String(o), countWrong(["cup", "cups"], n, o)]), `${n}. Point to each cup once and count: ${counting(n)}.`, { pic: { kind: "fill", items: [{ c, cups: n }] } });
}
function fillDiff(rnd: Rnd, level: Level): Question {
  const [cc, nn] = contCups(rnd, 2), big = nn[0] > nn[1] ? 0 : 1, c1 = cc[big], c2 = cc[1 - big], a = nn[big], b = nn[1 - big], d = a - b, opts = four(rnd, d, 0, 8);
  return make(level, `How many more cups does the ${c1} hold than the ${c2}?`, String(d), opts.filter((o) => o !== d).map((o) => [String(o), o === a ? `${a} is all the cups of the ${c1}. Take away the ${b} of the ${c2}.` : o === b ? `${b} is the cups of the ${c2}. Find how many more the ${c1} holds.` : `The ${c1} holds ${a} cups and the ${c2} holds ${b}: ${a} − ${b} = ${d}, not ${o}.`]),
    `${d}. The ${c1} holds ${a} cups and the ${c2} holds ${b}: count on from ${b} to ${a}, ${onFrom(b, d)}. That is ${d}.`, { pic: { kind: "fill", items: [{ c: c1, cups: a }, { c: c2, cups: b }] } });
}
/** Things from life, in order (each clearly more than the one before). */
const HOLDS = ["a spoon", "a cup", "a bowl", "a jug", "a bucket", "a bathtub", "a swimming pool"];
const HEAVY = ["a feather", "an apple", "a book", "a cat", "a bike", "a car", "an elephant"];
function lifeQ(rnd: Rnd, level: Level, what: "holds" | "heavy", most: boolean): Question {
  const list = what === "holds" ? HOLDS : HEAVY, idx = shuffled(rnd, [0, 1, 2, 3, 4, 5, 6]).slice(0, 4), best = most ? Math.max(...idx) : Math.min(...idx);
  const q = what === "holds" ? `Which of these holds the ${most ? "most" : "least"} water?` : `Which of these is the ${most ? "heaviest" : "lightest"}?`;
  const cmp = what === "holds" ? (most ? "more water than" : "less water than") : most ? "heavier than" : "lighter than";
  return make(level, q, list[best], idx.filter((i) => i !== best).map((i) => [list[i], `${cap(list[best])} ${what === "holds" ? "holds" : "is"} ${cmp} ${list[i]}.`]),
    `${list[best]}. ${cap(list[best])} ${what === "holds" ? "holds" : "is"} ${cmp} all the others.`);
}
const WEIGH: WeighThing[] = ["feather", "partyhat", "ball", "orange", "can", "book", "watermelon"];
const WNAME: Record<WeighThing, string> = { feather: "feather", partyhat: "party hat", ball: "ball", orange: "orange", can: "can", book: "book", watermelon: "watermelon" };
/** "Look at the scale. Which sentence is true?" (the heavier side hangs lower; the heavier thing is also heavier in life). */
function scaleQ(rnd: Rnd, level: Level, lighterForm: boolean): Question {
  const [i, j] = two(rnd, 0, WEIGH.length - 1), left = WEIGH[pick(rnd, [i, j])], right = left === WEIGH[i] ? WEIGH[j] : WEIGH[i];
  const heavier = WEIGH.indexOf(left) > WEIGH.indexOf(right) ? "left" : "right", H = heavier === "left" ? left : right, Lt = heavier === "left" ? right : left, n = (t: WeighThing) => `the ${WNAME[t]}`;
  const right1 = lighterForm ? `${cap(n(Lt))} is lighter than ${n(H)}.` : `${cap(n(H))} is heavier than ${n(Lt)}.`;
  const wrong: [string, string][] = [[`${cap(n(Lt))} is heavier than ${n(H)}.`, `${cap(n(Lt))} is up: the lighter side goes up.`], [`${cap(n(left))} and ${n(right)} weigh the same.`, "The scale is not level: one side is lower, so they do not weigh the same."],
    [lighterForm ? `${cap(n(H))} is lighter than ${n(Lt)}.` : `${cap(n(H))} is lighter than ${n(Lt)}.`, `${cap(n(H))} is down: the heavier side goes down.`]];
  return make(level, "Look at the scale. Which sentence is true?", right1, wrong, `${right1} ${cap(n(H))} is on the lower side: the heavier side goes down.`, { pic: { kind: "scale", left, right, heavier } });
}
/** "What do you measure?": fixed sentences, each with one right answer. */
const STEMS: [string, string][] = [["how long a ribbon is", "its length"], ["if a pencil fits in a pencil case", "its length"], ["which scarf is longer", "its length"],
  ["how tall a tree is", "its height"], ["which tower of blocks is taller", "its height"], ["if a lamp fits under a shelf", "its height"],
  ["how heavy a watermelon is", "its weight"], ["which bag is heavier to carry", "its weight"], ["if a box is too heavy to lift", "its weight"],
  ["how much water a bathtub holds", "how much it holds"], ["which cup holds more juice", "how much it holds"], ["how much rice a bowl holds", "how much it holds"]];
const MEASURES = ["its length", "its height", "its weight", "how much it holds"];
function measureWhat(_rnd: Rnd, level: Level, k: number): Question {
  const [stem, a] = STEMS[k];
  return make(level, `To find out ${stem}, what do you measure?`, a, MEASURES.filter((m) => m !== a).map((m) => [m, `${cap(m)} does not tell ${stem}: you need ${a}.`]), `${a}. To find out ${stem}, you measure ${a}.`);
}
/** "How many cubes long is the pencil?" / "How many paper clips long is the ribbon?" / "How many cubes tall is the candle?" */
function unitsQ(rnd: Rnd, level: Level, unit: "clip" | "cube", lying: boolean, n: number): Question {
  const t = lying ? pick(rnd, LTH) : pick(rnd, HTH), name = lying ? t : HNAME[t as HThing], u = unit === "clip" ? ["paper clip", "paper clips"] as Noun : NOUN.cube, opts = four(rnd, n, 1, 11);
  return make(level, `How many ${u[1]} ${lying ? "long" : "tall"} is the ${name}?`, String(n), opts.filter((o) => o !== n).map((o) => [String(o), countWrong(u, n, o)]),
    `${n}. The ${u[1]} go end to end from one end of the ${name} to the other: ${counting(n)}. The ${name} is ${n} ${n === 1 ? u[0] : u[1]} ${lying ? "long" : "tall"}.`, { pic: { kind: "measure", t, n, unit, layout: "ok" } });
}
const LAYOUT_WHY: Record<Layout, string> = { ok: "The units go end to end, with no gaps and no overlaps, from one end to the other.", gap: "There are gaps between the units: some of the length is not counted.", overlap: "The units lie on top of each other: some of the length is counted two times.", offset: "The units do not start where the thing starts." };
/** "Which picture shows the right way to measure the ribbon?" */
function rightWay(rnd: Rnd, level: Level, unit: "clip" | "cube", lying: boolean): Question {
  const t = lying ? pick(rnd, LTH) : pick(rnd, HTH), name = lying ? t : HNAME[t as HThing], n = int(rnd, 4, 7);
  const lab: Record<Layout, string> = { ok: "end to end", gap: "with gaps", overlap: "overlapping", offset: "not from the start" };
  return pickOne(rnd, level, `Which picture shows the right way to measure the ${name}?`, (["ok", "gap", "overlap", "offset"] as Layout[]).map((l) => ({ label: `${unit === "clip" ? "paper clips" : "cubes"} ${lab[l]}`, pic: { kind: "measure", t, n, unit, layout: l }, ok: l === "ok", why: LAYOUT_WHY[l] })));
}
/** "The ribbon is 7 cubes long. The pencil is 4 cubes long. How many cubes longer is the ribbon?" (or taller). */
function unitsDiff(rnd: Rnd, level: Level, unit: "clip" | "cube", lying: boolean): Question {
  const [t1, t2] = lying ? shuffled(rnd, LTH) : shuffled(rnd, HTH).map((x) => HNAME[x as HThing]), a = int(rnd, 5, 10), b = int(rnd, 2, a - 1), d = a - b, u = unit === "clip" ? "paper clips" : "cubes", w = lying ? "long" : "tall", more = lying ? "longer" : "taller";
  const opts = four(rnd, d, 0, 8);
  return make(level, `The ${t1} is ${a} ${u} ${w}. The ${t2} is ${b} ${u} ${w}. How many ${u} ${more} is the ${t1}?`, String(d), opts.filter((o) => o !== d).map((o) => [String(o), o === a ? `${a} is how ${w} the ${t1} is. Find how much ${more} it is than the ${t2}.` : o === b ? `${b} is how ${w} the ${t2} is.` : `Count on from ${b} to ${a}: ${onFrom(b, d)}. That is ${d}, not ${o}.`]),
    `${d}. Count on from ${b} to ${a}: ${onFrom(b, d)}. The ${t1} is ${d} ${u} ${more}.`);
}
/** "The pencil is 6 cubes long. The crayon is 4 cubes long. Which is longer?" */
function unitsCompare(rnd: Rnd, level: Level, lying: boolean): Question {
  const [t1, t2] = lying ? shuffled(rnd, LTH) : shuffled(rnd, HTH).map((x) => HNAME[x as HThing]), [a, b] = two(rnd, 2, 10), w = lying ? "long" : "tall", more = lying ? "longer" : "taller", ans = a > b ? t1 : t2;
  return make(level, `The ${t1} is ${a} cubes ${w}. The ${t2} is ${b} cubes ${w}. Which is ${more}?`, `the ${ans}`, [[`the ${ans === t1 ? t2 : t1}`, `${Math.min(a, b)} cubes is less than ${Math.max(a, b)} cubes.`], [`they are the same`, `${a} and ${b} are not the same number.`], ["you cannot tell", "You can tell: compare the numbers of cubes."]] as [string, string][],
    `the ${ans}. ${Math.max(a, b)} cubes is more than ${Math.min(a, b)} cubes, so the ${ans} is ${more}.`);
}

const T14 = {
  long: (rnd: Rnd): Question[] => [lenPick(rnd, "easy", "longest", true), lenPick(rnd, "easy", "shortest", true), lenPick(rnd, "medium", "longer", true), lenPick(rnd, "medium", "shorter", true), lenPick(rnd, "hard", "longest", false), lenPick(rnd, "hard", "shortest", false)],
  tall: (rnd: Rnd): Question[] => [hPick(rnd, "easy", "tallest", true), hPick(rnd, "easy", "shortest", true), hPick(rnd, "medium", "taller", true), hPick(rnd, "medium", "shorter", true), hPick(rnd, "hard", "tallest", false), hPick(rnd, "hard", "shortest", false)],
  holds: (rnd: Rnd): Question[] => [fillPick(rnd, "easy", true), lifeQ(rnd, "easy", "holds", true), fillCount(rnd, "medium", int(rnd, 3, 8)), fillPick(rnd, "medium", false), fillDiff(rnd, "hard"), lifeQ(rnd, "hard", "holds", false)],
  weight: (rnd: Rnd): Question[] => [scaleQ(rnd, "easy", false), lifeQ(rnd, "easy", "heavy", true), scaleQ(rnd, "medium", false), lifeQ(rnd, "medium", "heavy", false), scaleQ(rnd, "hard", true), scaleQ(rnd, "hard", true)],
  what: (rnd: Rnd): Question[] => { const g = shuffled(rnd, [0, 1, 2, 3, 0, 1]); return six((i, level) => measureWhat(rnd, level, g[i] * 3 + Math.floor(i / 2))); }, // easy: how long or tall; medium: which is longer; hard: does it fit
  compare: (rnd: Rnd): Question[] => [lenPick(rnd, "easy", "longest", true), hPick(rnd, "easy", "tallest", true), scaleQ(rnd, "medium", false), fillPick(rnd, "medium", true), lifeQ(rnd, "hard", "heavy", true), measureWhat(rnd, "hard", int(rnd, 0, 11))],
  trainsLong: (rnd: Rnd): Question[] => [unitsQ(rnd, "easy", "cube", true, int(rnd, 3, 5)), unitsQ(rnd, "easy", "cube", true, int(rnd, 4, 6)), unitsQ(rnd, "medium", "cube", true, int(rnd, 6, 8)), unitsDiff(rnd, "medium", "cube", true), unitsQ(rnd, "hard", "cube", true, int(rnd, 8, 10)), rightWay(rnd, "hard", "cube", true)],
  trainsTall: (rnd: Rnd): Question[] => [unitsQ(rnd, "easy", "cube", false, int(rnd, 3, 5)), unitsQ(rnd, "easy", "cube", false, int(rnd, 4, 6)), unitsQ(rnd, "medium", "cube", false, int(rnd, 6, 8)), unitsDiff(rnd, "medium", "cube", false), unitsQ(rnd, "hard", "cube", false, int(rnd, 8, 10)), rightWay(rnd, "hard", "cube", false)],
  objects: (rnd: Rnd): Question[] => [unitsQ(rnd, "easy", "clip", true, int(rnd, 2, 4)), unitsQ(rnd, "easy", "clip", true, int(rnd, 3, 6)), rightWay(rnd, "medium", "clip", true), unitsQ(rnd, "medium", "clip", true, int(rnd, 5, 8)), unitsDiff(rnd, "hard", "clip", true), rightWay(rnd, "hard", "clip", true)],
  cubesLong: (rnd: Rnd): Question[] => [unitsQ(rnd, "easy", "cube", true, int(rnd, 2, 5)), rightWay(rnd, "easy", "cube", true), unitsQ(rnd, "medium", "cube", true, int(rnd, 5, 8)), unitsCompare(rnd, "medium", true), unitsDiff(rnd, "hard", "cube", true), unitsQ(rnd, "hard", "cube", true, int(rnd, 8, 10))],
  cubesTall: (rnd: Rnd): Question[] => [unitsQ(rnd, "easy", "cube", false, int(rnd, 2, 5)), rightWay(rnd, "easy", "cube", false), unitsQ(rnd, "medium", "cube", false, int(rnd, 5, 8)), unitsCompare(rnd, "medium", false), unitsDiff(rnd, "hard", "cube", false), unitsQ(rnd, "hard", "cube", false, int(rnd, 8, 10))],
};
const LONG14: IntroPart = { heading: "Longer and shorter", text: "To compare lengths, line up the starts. The one whose end goes further is longer; the other is shorter. If the starts are not lined up, compare each thing from its own start to its own end." };
const TALL14: IntroPart = { heading: "Taller and shorter", text: "To compare heights, stand things on the same ground. The one whose top is higher is taller. If one stands on a box, do not count the box: look at the thing itself." };
const HOLD14: IntroPart = { heading: "Holds more, holds less", text: "A container that holds more water needs more cups to fill it. Count the cups that fill each one: the greater number holds more." };
const WEIGHT14: IntroPart = { heading: "Heavier and lighter", text: "On a balance scale, the heavier side goes down and the lighter side goes up. When both sides weigh the same, the scale is level." };
const WHAT14: IntroPart = { heading: "What to measure", text: "Length tells how long a thing is; height tells how tall; weight tells how heavy; and how much it holds tells how much water, juice or rice fits inside." };
const UNITS14: IntroPart = { heading: "Measuring with units", text: "Lay the units (cubes or paper clips) end to end, with no gaps and no overlaps, from one end of the thing to the other. Count them: that is how long, or how tall, it is." };
const I14 = {
  long: [LONG14, ex("A snake and a worm lie side by side from the same start: the snake ends further away, so the snake is **longer**.")],
  tall: [TALL14, ex("A giraffe and a horse stand on the same ground: the giraffe's head is higher, so the giraffe is **taller**.")],
  holds: [HOLD14, { heading: "Things from life", text: "Think of how much water each thing can hold when full: a big thing like a pond holds much more than a small one." }, ex("A watering can holds more water than a glass: it needs **more** glasses to fill it.")],
  weight: [WEIGHT14, { heading: "Things from life", text: "Think of how heavy each thing is to lift: a heavy thing is hard to lift, a light thing is easy." }, ex("A pillow is **lighter** than a chair: it is easier to lift.")],
  what: [WHAT14, ex("To find out how far a frog can jump, you measure **its length**.")],
  compare: [LONG14, TALL14, WEIGHT14, HOLD14, WHAT14],
  trains: [UNITS14, { heading: "Comparing", text: "The thing with more units is longer, or taller. To find how much longer, count on from the smaller number to the greater one." }, ex("A spoon is 4 cubes long and a fork is 3 cubes long: the spoon is **1** cube longer.")],
  objects: [UNITS14, { heading: "The right way", text: "Start at one end. No gaps between the units, and no units on top of each other. Stop at the other end." }, ex("A shoe measured with 9 paper clips end to end is **9** paper clips long.")],
};

// ==== Topic 15: Step Up To Grade 1 ====
/** A ten frame with 5 coins on the top row and k mooncakes on the bottom row (facts with 5). */
const five = (k: number, withK = true): CountPic => ({ kind: "frame", cells: [...many(5, "coin" as Thing), ...many(withK ? k : 0, "mooncake" as Thing), ...many(5 - (withK ? k : 0), null)] });
/** "3 + 5 = 5 + ___" / "If 2 + 6 = 8, then 6 + 2 = ___" (adding in any order). */
function anyOrder(rnd: Rnd, level: Level, a: number, b: number, form: 0 | 1): Question {
  const s = a + b, ans = form ? s : a, opts = four(rnd, ans, 0, 10);
  const q = form ? `If ${a} + ${b} = ${s}, then ${b} + ${a} = ___` : `${a} + ${b} = ${b} + ___`;
  return make(level, q, String(ans), opts.filter((o) => o !== ans).map((o) => [String(o), form ? `${b} + ${a} uses the same numbers as ${a} + ${b}: the sum stays ${s}, not ${o}.` : `${b} + ${o} = ${b + o}, but ${a} + ${b} = ${s}. Turn ${a} + ${b} around: ${b} + ${a}.`]),
    `${ans}. Adding in any order gives the same sum: ${a} + ${b} = ${b} + ${a} = ${s}.`, { shuffle: true });
}
/** "Which has the same sum as 3 + 5?" (only the turned-around sentence; no other pair with that sum is offered). */
function sameSum(rnd: Rnd, level: Level, a: number, b: number): Question {
  const s = a + b, right = `${b} + ${a}`, bad = new Set<string>();
  while (bad.size < 3) { const x = int(rnd, 1, 9), y = int(rnd, 1, 9); if (x + y !== s && x + y <= 10 && `${x} + ${y}` !== right) bad.add(`${x} + ${y}`); }
  return make(level, `Which has the same sum as ${a} + ${b}?`, right, [...bad].map((p) => { const [x, y] = p.split(" + ").map(Number); return [p, `${p} makes ${x + y}, and ${a} + ${b} makes ${s}.`]; }),
    `${right}. The same numbers in the other order: ${a} + ${b} = ${b} + ${a} = ${s}.`);
}
/** "Which two addition sentences match the cubes?" (a train of two colours). */
function twoFacts(rnd: Rnd, level: Level, a: number, b: number): Question {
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
function thinkAdd(rnd: Rnd, level: Level, n: number, k: number, hi = 10): Question {
  const r = n - k, opts = four(rnd, r, 0, hi);
  return make(level, `To find ${n} − ${k}, think ${k} + ___ = ${n}. What is ${n} − ${k}?`, String(r), opts.filter((o) => o !== r).map((o) => [String(o), o === n ? `${n} is the whole. Find the part that goes with ${k}.` : `${k} + ${o} = ${k + o}, not ${n}.`]),
    `${r}. ${k} + ${r} = ${n}, so ${n} − ${k} = ${r}.`, { shuffle: true });
}
/** "2 + 3 + 4 = ___" (`kind`: plain, two that make ten, or a double). */
function three(rnd: Rnd, level: Level, kind: "plain" | "ten" | "double", hi: number): Question {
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
function whichTwo(rnd: Rnd, level: Level, kind: "ten" | "double"): Question {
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
function threeStory(rnd: Rnd, level: Level): Question {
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
  { id: "gk-2.1.1", intro: I2.same, quiz: T2.same },
  { id: "gk-2.2.1", intro: I2.more, quiz: T2.more },
  { id: "gk-2.2.2", intro: I2.greater, quiz: T2.greater("greater") },
  { id: "gk-2.3.1", intro: I2.fewer, quiz: T2.fewer },
  { id: "gk-2.3.2", intro: I2.greater, quiz: T2.greater("less") },
  { id: "gk-2.3.3", intro: I2.fewerMore, quiz: T2.fewerMore },
  { id: "gk-2.4.1", intro: I2.byCountingGLE, quiz: T2.byCountingGLE },
  { id: "gk-2.4.2", intro: I2.byCountingFM, quiz: T2.byCountingFM },
  { id: "gk-2.4.3", intro: I2.mixedGroup, quiz: T2.mixedGroup },
  { id: "gk-2.4.4", intro: I2.numbersGLE, quiz: T2.numbersGLE },
  { id: "gk-2.5.1", intro: I2.enough, quiz: T2.enough },
  { id: "gk-2.5.2", intro: I2.fewerMoreSame, quiz: T2.fewerMoreSame },
  { id: "gk-2.5.3", intro: I2.twoNumbers, quiz: T2.twoNumbers },
  { id: "gk-2.5.4", intro: I2.greaterLess, quiz: T2.greaterLess },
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
  { id: "gk-5.1.1", intro: I5.colour, quiz: T5.colour },
  { id: "gk-5.1.2", intro: I5.same, quiz: T5.same },
  { id: "gk-5.1.3", intro: I5.twoGroups, quiz: T5.twoGroups },
  { id: "gk-5.1.4", intro: I5.buttons, quiz: T5.buttons },
  { id: "gk-5.2.1", intro: I5.sortCount, quiz: T5.sortCount },
  { id: "gk-5.2.2", intro: I5.venn, quiz: T5.venn },
  { id: "gk-5.3.1", intro: I5.compare, quiz: T5.compare },
  { id: "gk-5.3.2", intro: I5.graph, quiz: T5.graph },
  { id: "gk-5.4.1", intro: I5.rightGraph, quiz: T5.rightGraph },
  { id: "gk-6.1.1", intro: I6.cubes(10), quiz: T6.cubes(10) },
  { id: "gk-6.1.2", intro: I6.cubes(5), quiz: T6.cubes(5) },
  { id: "gk-6.2.1", intro: I6.trainWords(10), quiz: T6.trainWords(10) },
  { id: "gk-6.2.2", intro: I6.trainWords(5), quiz: T6.trainWords(5) },
  { id: "gk-6.3.1", intro: I6.takeApart, quiz: T6.takeApart },
  { id: "gk-6.4.1", intro: I6.pictures, quiz: T6.pictures },
  { id: "gk-6.4.2", intro: I6.pictures, quiz: T6.cubesAdd },
  { id: "gk-6.4.3", intro: I6.sentences, quiz: T6.sentencePictures },
  { id: "gk-6.4.4", intro: I6.sentences, quiz: T6.trainSentences },
  { id: "gk-6.4.5", intro: I6.sentences, quiz: T6.modelShows },
  { id: "gk-6.4.6", intro: I6.words, quiz: T6.words },
  { id: "gk-6.4.7", intro: I6.takeApart, quiz: T6.takeApartSentences },
  { id: "gk-6.5.1", intro: I6.stories, quiz: T6.storyPictures },
  { id: "gk-6.5.2", intro: I6.stories, quiz: T6.storySentencePictures },
  { id: "gk-6.5.3", intro: I6.stories, quiz: T6.addTo },
  { id: "gk-6.6.1", intro: I6.stories, quiz: T6.putTogether },
  { id: "gk-6.7.1", intro: I6.ways, quiz: T6.ways },
  { id: "gk-6.7.2", intro: I6.ways, quiz: T6.differentWays },
  { id: "gk-6.7.3", intro: I6.addTwo, quiz: T6.addTwo },
  { id: "gk-6.8.1", intro: I6.stories, quiz: T6.trainProblems },
  { id: "gk-6.8.2", intro: I6.stories, quiz: T6.modelWrite },
  { id: "gk-6.8.3", intro: I6.model, quiz: T6.whichModel },
  { id: "gk-6.8.4", intro: I6.stories, quiz: T6.wordProblems },
  { id: "gk-7.1.1", intro: I7.away, quiz: T7.lanternsAway },
  { id: "gk-7.2.1", intro: I7.apart, quiz: T7.lanternsApart },
  { id: "gk-7.3.1", intro: I7.away, quiz: T7.cubesAway(10) },
  { id: "gk-7.3.2", intro: I7.apart, quiz: T7.apartWays },
  { id: "gk-7.3.3", intro: I7.away, quiz: T7.cubesAway(5) },
  { id: "gk-7.4.1", intro: I7.away, quiz: T7.pictures },
  { id: "gk-7.4.2", intro: I7.away, quiz: T7.cubes },
  { id: "gk-7.4.3", intro: I7.sentences, quiz: T7.sentencePictures },
  { id: "gk-7.4.4", intro: I7.sentences, quiz: T7.modelShows },
  { id: "gk-7.4.5", intro: I7.words, quiz: T7.words },
  { id: "gk-7.5.1", intro: I7.stories, quiz: T7.storyPictures },
  { id: "gk-7.5.2", intro: I7.stories, quiz: T7.trainProblems },
  { id: "gk-7.5.3", intro: I7.stories, quiz: T7.takeFrom },
  { id: "gk-7.5.4", intro: I7.stories, quiz: T7.storySentencePictures },
  { id: "gk-7.5.5", intro: I7.stories, quiz: T7.takeApart },
  { id: "gk-7.5.6", intro: I7.complete, quiz: T7.complete },
  { id: "gk-7.6.1", intro: I7.complete, quiz: T7.ways },
  { id: "gk-7.6.2", intro: I7.complete, quiz: T7.make },
  { id: "gk-7.6.3", intro: I7.away, quiz: T7.subtract },
  { id: "gk-7.7.1", intro: I7.stories, quiz: T7.modelWrite },
  { id: "gk-7.7.2", intro: I7.stories, quiz: T7.fromApart },
  { id: "gk-7.7.3", intro: I7.model, quiz: T7.whichModel },
  { id: "gk-8.1.1", intro: I8.apart, quiz: T8.apart5 },
  { id: "gk-8.1.2", intro: I8.apart, quiz: T8.apartTo5 },
  { id: "gk-8.1.3", intro: I8.make, quiz: T8.make5 },
  { id: "gk-8.2.1", intro: I8.related, quiz: T8.related },
  { id: "gk-8.3.1", intro: I8.stories, quiz: T8.storiesPictures },
  { id: "gk-8.3.2", intro: I8.stories, quiz: T8.stories },
  { id: "gk-8.3.3", intro: I8.addSub, quiz: T8.addSub10 },
  { id: "gk-8.4.1", intro: I8.addSub, quiz: T8.addSub5 },
  { id: "gk-8.4.2", intro: I6.addTwo, quiz: T8.add5 },
  { id: "gk-8.4.3", intro: I7.away, quiz: T8.sub5 },
  { id: "gk-8.4.4", intro: I8.complete, quiz: T8.completeAdd(5) },
  { id: "gk-8.4.5", intro: I8.complete, quiz: T8.completeSub5 },
  { id: "gk-8.5.1", intro: I8.apart, quiz: T8.apart67 },
  { id: "gk-8.5.2", intro: I8.apart, quiz: T8.apart6 },
  { id: "gk-8.5.3", intro: I8.apart, quiz: T8.apart7 },
  { id: "gk-8.6.1", intro: I8.apart, quiz: T8.apart89 },
  { id: "gk-8.6.2", intro: I8.apart, quiz: T8.apartTo9 },
  { id: "gk-8.6.3", intro: I8.apart, quiz: T8.apart8 },
  { id: "gk-8.6.4", intro: I8.apart, quiz: T8.apart9 },
  { id: "gk-8.7.1", intro: I8.apart, quiz: T8.apart10Cubes },
  { id: "gk-8.8.1", intro: I8.apart, quiz: T8.apart10 },
  { id: "gk-8.8.2", intro: I8.make, quiz: T8.make10 },
  { id: "gk-8.9.1", intro: I8.ten, quiz: T8.frames10 },
  { id: "gk-8.10.1", intro: I8.ten, quiz: T8.models10 },
  { id: "gk-8.10.2", intro: I8.ten, quiz: T8.complete10 },
  { id: "gk-8.10.3", intro: I8.complete, quiz: T8.completeAdd(10) },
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
  { id: "gk-10.1.1", intro: I10.make, quiz: T10.make({ lo: 11, hi: 13 }) },
  { id: "gk-10.2.1", intro: I10.make, quiz: T10.make({ lo: 14, hi: 16 }) },
  { id: "gk-10.3.1", intro: I10.make, quiz: T10.make({ lo: 11, hi: 19 }) },
  { id: "gk-10.3.2", intro: I10.makeSentences, quiz: T10.makeSentences },
  { id: "gk-10.4.1", intro: I10.apart, quiz: T10.apart({ lo: 11, hi: 13 }) },
  { id: "gk-10.5.1", intro: I10.apart, quiz: T10.apart({ lo: 14, hi: 16 }) },
  { id: "gk-10.6.1", intro: I10.apart, quiz: T10.apart({ lo: 11, hi: 19 }) },
  { id: "gk-10.6.2", intro: I10.apartSentences, quiz: T10.apartSentences },
  { id: "gk-10.6.3", intro: I10.both, quiz: T10.bothModels },
  { id: "gk-10.6.4", intro: I10.both, quiz: T10.both },
  { id: "gk-10.7.1", intro: I10.tenMore, quiz: T10.tenMore },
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
  { id: "gk-12.1.1", intro: I12.flatSolid, quiz: T12.flatSolid },
  { id: "gk-12.2.1", intro: I12.circles, quiz: T12.circles },
  { id: "gk-12.2.2", intro: I12.triangles, quiz: T12.triangles },
  { id: "gk-12.2.3", intro: I12.sortCircles, quiz: T12.sortCircles },
  { id: "gk-12.2.4", intro: I12.curved, quiz: T12.curved },
  { id: "gk-12.3.1", intro: I12.squares, quiz: T12.squares },
  { id: "gk-12.3.2", intro: I12.rectangles, quiz: T12.rectangles },
  { id: "gk-12.3.3", intro: I12.equalSides, quiz: T12.equalSides },
  { id: "gk-12.3.4", intro: I12.squareCorners, quiz: T12.squareCorners },
  { id: "gk-12.4.1", intro: I12.hexagons, quiz: T12.hexagons },
  { id: "gk-12.4.2", intro: I12.name2, quiz: T12.name2 },
  { id: "gk-12.4.3", intro: I12.name2, quiz: T12.select2 },
  { id: "gk-12.5.1", intro: I12.name3, quiz: T12.name3 },
  { id: "gk-12.5.2", intro: I12.name3, quiz: T12.select3 },
  { id: "gk-12.5.3", intro: I12.sphere, quiz: T12.solid("sphere") },
  { id: "gk-12.5.4", intro: I12.cube, quiz: T12.solid("cube") },
  { id: "gk-12.5.5", intro: I12.cone, quiz: T12.solid("cone") },
  { id: "gk-12.5.6", intro: I12.cylinder, quiz: T12.solid("cylinder") },
  { id: "gk-12.6.1", intro: I12.world2, quiz: T12.world2 },
  { id: "gk-12.6.2", intro: I12.world3, quiz: T12.world3a },
  { id: "gk-12.6.3", intro: I12.world3, quiz: T12.world3b },
  { id: "gk-12.7.1", intro: I12.aboveSolids, quiz: T12.solidsAbove },
  { id: "gk-12.7.2", intro: I12.besideSolids, quiz: T12.solidsBeside },
  { id: "gk-12.7.3", intro: I12.above, quiz: T12.thingsAbove },
  { id: "gk-12.7.4", intro: I12.beside, quiz: T12.thingsBeside },
  { id: "gk-12.7.5", intro: I12.front, quiz: T12.frontBehind },
  { id: "gk-13.1.1", intro: I13.vertices, quiz: T13.vertices },
  { id: "gk-13.1.2", intro: I13.sides, quiz: T13.sides },
  { id: "gk-13.1.3", intro: I13.compare, quiz: T13.compareSC },
  { id: "gk-13.1.4", intro: I13.attributes, quiz: T13.attributes },
  { id: "gk-13.2.1", intro: I13.describe, quiz: T13.describe },
  { id: "gk-13.3.1", intro: I13.faces, quiz: T13.faces },
  { id: "gk-13.3.2", intro: I13.traced, quiz: T13.traced },
  { id: "gk-13.4.1", intro: I13.vef, quiz: T13.vef },
  { id: "gk-13.5.1", intro: I13.compose, quiz: T13.compose },
  { id: "gk-13.6.1", intro: I13.sticks, quiz: T13.sticks },
  { id: "gk-13.7.1", intro: I13.build, quiz: T13.build },
  { id: "gk-14.1.1", intro: I14.long, quiz: T14.long },
  { id: "gk-14.1.2", intro: I14.tall, quiz: T14.tall },
  { id: "gk-14.2.1", intro: I14.holds, quiz: T14.holds },
  { id: "gk-14.3.1", intro: I14.weight, quiz: T14.weight },
  { id: "gk-14.4.1", intro: I14.what, quiz: T14.what },
  { id: "gk-14.5.1", intro: I14.compare, quiz: T14.compare },
  { id: "gk-14.6.1", intro: I14.trains, quiz: T14.trainsLong },
  { id: "gk-14.6.2", intro: I14.trains, quiz: T14.trainsTall },
  { id: "gk-14.6.3", intro: I14.objects, quiz: T14.objects },
  { id: "gk-14.6.4", intro: I14.objects, quiz: T14.cubesLong },
  { id: "gk-14.6.5", intro: I14.objects, quiz: T14.cubesTall },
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

// Shared with the Grade 1 generators (src/math/g1.ts).
export type { Rnd, Noun, Story, Opt };
export { make, four, six, LV, lp, sk, pick, int, two, shuffled, many, of, cap, has, isAre, ex, card, seedOf, oneTrue, pickOne, CUBES, THINGS4, NAMES, STORY_THINGS, STORY_PICS, MINUS,
  onFrom, countBack, addQ, sumBlank, addendBlank, sentencePick, wayPick, wordsToSentence, addToStory, putTogetherStory, storyQ, storySentence, trainStory, modelPick, takeApart, train2, sumPic,
  subQ, diffBlank, partBlank, wholeBlank, sentencePickSub, waySub, wordsToSub, takeFromStory, takeApartStory, storySub, storySentenceSub, trainStorySub, modelPickSub, awayPic, trainOff,
  partOf, pairMakes, related, howManyMore, numSentences, three, whichTwo, threeStory, count, whichPic, ten, fillTen, emptyBoxes, someOf, five, anyOrder, sameSum, twoFacts, thinkAdd, W as numberWord, TENF, TEN, ADD, SENT, STORY, PARTS, SUB, SUBSENT, CROSS, STORY7, APART, FACTS, MATCH, HOWMANY, COUNT2, TRUE1, exAdd, exSub };
