// Math mode M9, Kindergarten: what several Topics share (split from src/math/gk.ts, audit T2).
import type { CountPic, CubeColour, LanternColour, Thing } from "../../render/art-count";
import type { IntroPart, Level, Question } from "../course";

export type Rnd = () => number;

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
export const cap = (s: string) => s[0].toUpperCase() + s.slice(1);
/** 3 → "one, two, three". */
export const counting = (n: number) => WORD.slice(1, n + 1).join(", ");
export const int = (rnd: Rnd, lo: number, hi: number) => lo + Math.floor(rnd() * (hi - lo + 1));
export const pick = <T>(rnd: Rnd, list: T[]): T => list[Math.floor(rnd() * list.length)];
export const shuffled = <T>(rnd: Rnd, a: T[]): T[] => {
  a = [...a];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
};
/** Two different numbers from lo to hi. */
export const two = (rnd: Rnd, lo: number, hi: number): [number, number] => { const a = int(rnd, lo, hi); let b = int(rnd, lo, hi - 1); if (b >= a) b++; return [a, b]; };

/** The 4 answers: 4 numbers in a row from lo to hi that hold n (hi − lo ≥ 3). */
export function four(rnd: Rnd, n: number, lo: number, hi: number): number[] {
  const starts: number[] = [];
  for (let s = Math.max(lo, n - 3); s <= Math.min(n, hi - 3); s++) starts.push(s);
  const s = pick(rnd, starts);
  return [s, s + 1, s + 2, s + 3];
}

/** A noun, singular and plural. */
export type Noun = [string, string];
export const NOUN: Record<Thing | "cube", Noun> = {
  lantern: ["lantern", "lanterns"], coin: ["coin", "coins"], mooncake: ["mooncake", "mooncakes"], circle: ["circle", "circles"],
  square: ["square", "squares"], triangle: ["triangle", "triangles"], star: ["star", "stars"], heart: ["heart", "hearts"],
  "star-sticker": ["star sticker", "star stickers"], "heart-sticker": ["heart sticker", "heart stickers"], dot: ["dot", "dots"], cube: ["cube", "cubes"], plate: ["plate", "plates"],
  button2: ["button with 2 holes", "buttons with 2 holes"], button4: ["button with 4 holes", "buttons with 4 holes"],
};
export const of = (n: number, [s, p]: Noun) => `${n} ${n === 1 ? s : p}`;
export const there = (n: number, noun: Noun) => `There ${n === 1 ? "is" : "are"} ${of(n, noun)}.`;
/** The voice clip of a sentence: "How many coins are there?" → "q-how-many-coins-are-there". */
export const slug = (text: string) => "q-" + text.toLowerCase().replace(/\+/g, " plus ").replace(/−/g, " minus ").replace(/=/g, " equals ").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

const POINTS: Record<Level, number> = { easy: 1, medium: 3, hard: 6 };
export function make(level: Level, question: string, answer: string, wrong: [string, string][], right: string, extra: Partial<Question> = {}): Question {
  const q: Question = { level, points: POINTS[level], question, answer, wrong: wrong.map(([option, text]) => ({ option, text })), right, say: slug(question), ...extra };
  if (q.say === undefined || !voiced(q)) delete q.say;
  return q;
}
/** Which questions have voice (owner, 1 Dec 2026): picture questions and the numbers to hear keep it; questions written
 * as number sentences (with +, −, =, a blank, or numbers and no picture) do not. */
export const voiced = (q: Question) => !!q.speak || (!/[+−=]|___/.test(q.question) && (!/\d/.test(q.question) || !!q.pic || !!q.optionPics));

/** What was wrong with counting `o` when there are `n` (things of one kind, nothing else in the picture). */
export function countWrong(noun: Noun, n: number, o: number): string {
  const [s, p] = noun;
  if (n === 0) return `Look again: there are no ${p} here. No ${p} means 0.`;
  if (o === 0) return `0 means no ${p} at all, but there are ${p} here. Point to each ${s} and count.`;
  if (o < n) return n - o === 1 ? `You missed a ${s}. Point to each ${s} as you count.` : `You missed some ${p}. Point to each ${s} as you count.`;
  return o - n === 1 ? `You counted a ${s} twice. Point to each ${s} only once.` : `You counted more ${p} than there are. Point to each ${s} only once.`;
}
const countRight = (noun: Noun, n: number) => n === 0 ? `0. There are no ${noun[1]}, and no ${noun[1]} means 0.` : `${n}. Point to each ${noun[0]} once and count: ${counting(n)}. ${there(n, noun)}`;

/** "How many … ?": count the things of one kind in the picture. */
export function count(rnd: Rnd, level: Level, question: string, noun: Noun, n: number, pic: CountPic, lo: number, hi: number): Question {
  const opts = four(rnd, n, lo, hi);
  return make(level, question, String(n), opts.filter((o) => o !== n).map((o) => [String(o), countWrong(noun, n, o)]), countRight(noun, n), { pic });
}

/** Count one kind among other things: `target` of `noun`, the others (of one kind `otherNoun`, or of several kinds); on two
 * rows (`rows`: how many of the target on each, top first) the mistake "only the top row" is named. */
export function countKind(rnd: Rnd, level: Level, question: string, noun: Noun, allWord: string, r: number, others: { noun: Noun; n: number }[], pic: CountPic, lo: number, hi: number, rows?: [number, number], rowWord = "row"): Question {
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
export function whichPic(rnd: Rnd, level: Level, question: string, noun: Noun, n: number, picFor: (k: number) => CountPic, lo: number, hi: number, word = "picture", extra: Partial<Question> = {}): Question {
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
export function ident(rnd: Rnd, level: Level, n: number, lo: number, hi: number): Question {
  const opts = four(rnd, n, lo, hi);
  return make(level, `Choose the number ${W(n)}.`, String(n), opts.filter((o) => o !== n).map((o) => [String(o), `This is ${o}, ${W(o)}. Look for ${W(n)}: ${n}.`]),
    `${n}. This is how we write ${W(n)}.`);
}

/** "Listen, then choose the number that you hear." (the voice says the number) */
export function hear(rnd: Rnd, level: Level, n: number, lo: number, hi: number): Question {
  const opts = four(rnd, n, lo, hi);
  return make(level, "Listen, then choose the number that you hear.", String(n), opts.filter((o) => o !== n).map((o) => [String(o), `This is ${o}, ${W(o)}. The voice said ${W(n)}.`]),
    `${n}. The voice said ${W(n)}, and ${W(n)} is written ${n}.`, { say: `n-${n}`, speak: `${cap(W(n))}.` });
}

/** "What number comes next? 1, 2, ___" */
export function next(rnd: Rnd, level: Level, start: number, len: number, lo: number, hi: number): Question {
  const seq = Array.from({ length: len }, (_, i) => start + i), last = seq[len - 1], n = last + 1;
  const opts = four(rnd, n, lo, hi);
  return make(level, `What number comes next? ${seq.join(", ")}, ___`, String(n), opts.filter((o) => o !== n).map((o) => [String(o),
    o >= start && o <= last ? `${o} is already in the line. The next number comes after ${last}.` : o < start ? `${o} comes before the line starts. The next number comes after ${last}.` : `You skipped ${o - last === 2 ? "a number" : `${W(o - last - 1)} numbers`}. Count on by one: the next number comes right after ${last}.`]),
  `${n}. When we count, ${W(n)} comes right after ${W(last)}.`);
}

/** "What number comes right before 4? ___, 4" */
export function before(rnd: Rnd, level: Level, k: number, lo: number, hi: number): Question {
  const n = k - 1, opts = four(rnd, n, lo, hi);
  return make(level, `What number comes right before ${k}? ___, ${k}`, String(n), opts.filter((o) => o !== n).map((o) => [String(o),
    o === k ? `${k} is the number in the line. Look for the number just before it.` : o > k ? `${o} comes after ${k}, not before it.` : `${o} comes ${W(k - o)} numbers before ${k}, not right before it. Count up to ${k}: which number do you say just before ${W(k)}?`]),
  `${n}. When we count, ${W(n)} comes right before ${W(k)}.`);
}

/** "Which number is missing? 1, 2, ___, 4, 5" */
export function missing(rnd: Rnd, level: Level, start: number, len: number, gap: number, lo: number, hi: number): Question {
  const seq = Array.from({ length: len }, (_, i) => start + i), n = seq[gap], a = n - 1, b = n + 1;
  const shown = seq.map((x, i) => (i === gap ? "___" : String(x))).join(", ");
  const opts = four(rnd, n, lo, hi);
  return make(level, `Which number is missing? ${shown}`, String(n), opts.filter((o) => o !== n).map((o) => [String(o),
    seq.includes(o) ? `${o} is already in the line. Look for the number between ${a} and ${b}.` : `${o} does not come between ${a} and ${b}. Count: ${W(a)}, …, ${W(b)}.`]),
  `${n}. When we count, ${W(n)} comes between ${W(a)} and ${W(b)}.`);
}

/** "Which numbers are in counting order?": the right line and 3 wrong ones (two numbers swapped, or counting down). */
export function order(rnd: Rnd, level: Level, start: number, len: number): Question {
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
export const card = (rows: Thing[][], scatter?: number): CountPic => (scatter === undefined ? { kind: "group", rows, bg: "card" } : { kind: "group", rows, bg: "card", scatter });
export const sheet = (rows: Thing[][], scatter?: number): CountPic => (scatter === undefined ? { kind: "group", rows, bg: "sheet" } : { kind: "group", rows, bg: "sheet", scatter });
export const seedOf = (rnd: Rnd) => int(rnd, 1, 999_999);
export const many = <T>(n: number, t: T): T[] => Array(n).fill(t);
/** n things of a kind in one row (up to 6). */
export const row = (t: Thing, n: number): CountPic => card([many(n, t)]);
export const CUBES: CubeColour[] = ["red", "blue", "yellow", "green"];
export const tower = (rnd: Rnd, n: number, mixedColours = false): CubeColour[] => { const c = pick(rnd, CUBES); return Array.from({ length: n }, () => (mixedColours ? pick(rnd, CUBES) : c)); };
export const SHAPES: Thing[] = ["circle", "square", "triangle", "star", "heart"];
export const others = (t: Thing, from: Thing[]) => from.filter((x) => x !== t);

// ---- the chapters ----
export interface GkChapter {
  id: string;
  intro: IntroPart[];
  quiz: (rnd: Rnd) => Question[];
  /** A chapter with measurement units (owner, 11 Dec 2026): `intro` and `quiz` above are the Metric version, this is
   * the US version, with its own whole numbers. */
  us?: { intro: IntroPart[]; quiz: (rnd: Rnd) => Question[] };
}
export const ONLY: IntroPart = { heading: "Count only what is asked", text: "When different things are together, count only the kind the question asks for and skip the others. Each kind has its own shape. When things are on two rows, look at both rows." };
export const PICK: IntroPart = { heading: "Choosing a picture", text: "When the question asks which picture shows a number, count the things in each picture. Choose the picture where your count ends on that number." };
/** Two towers counted together: the mistakes "only one tower" are named (in place of the generic lines). */
export function towersInAll(q: Question, a: number, b: number): Question {
  return { ...q, wrong: q.wrong.map((w) => Number(w.option) === a || Number(w.option) === b ? { ...w, text: "You counted only one tower. Count the cubes of both towers together." } : w),
    right: `${a + b}. Count the cubes of both towers together: ${counting(a + b)}. There are ${a + b} cubes in all.` };
}
/** The other things of a picture, by kind. */
export const kinds = (list: Thing[]): { noun: Noun; n: number }[] => [...new Set(list)].map((t) => ({ noun: NOUN[t], n: list.filter((x) => x === t).length }));

/** Strings of lanterns up to 5 (1.4.1, like 1.1.1): count all, count one colour, count one colour on two strings. */
export const LC: LanternColour[] = ["red", "yellow", "green"];

/** 1.10: check a count. Mei or Tao says a number; the child counts and says how many there really are. */
export function claim(q: Question, who: string, said: number, noun: Noun): Question {
  const n = Number(q.answer), tooMany = said > n;
  return { ...q, question: `${who} says there ${said === 1 ? "is" : "are"} ${of(said, noun)}. Count them yourself: how many ${noun[1]} are there?`,
    say: slug(`${who} says there ${said === 1 ? "is" : "are"} ${of(said, noun)}. Count them yourself: how many ${noun[1]} are there?`),
    wrong: q.wrong.map((w) => Number(w.option) === said ? { ...w, text: `That is what ${who} says, but ${who} ${tooMany ? `counted a ${noun[0]} twice` : `missed a ${noun[0]}`}. Count them yourself.` } : w),
    right: `${q.right} ${who} was wrong: ${tooMany ? `${who} counted too many` : `${who} counted too few`}.` };
}

// ---- introductions (examples count things the questions never use: apples, shells, birds, buttons) ----
export const ex = (text: string): IntroPart => ({ heading: "Example", text });
export const isAre = (n: number) => (n === 1 ? "is" : "are");
/** Things in rows of 5 (always two rows, so pictures of 1 to 10 things are the same size). */
export const row10 = (t: Thing, n: number): CountPic => card([many(Math.min(n, 5), t), many(Math.max(n - 5, 0), t)]);
