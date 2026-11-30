// Math mode M9, the question generator of chapter gk-1.1.1 "Count lanterns - up to 3" (Kindergarten; texts approved by
// the owner word for word on 30 Nov 2026, docs/prompts/MathMode.md Step M9). New pictures every time: the sentences are
// the approved texts of set 1 (data/math/gk/1.1.1.json); only the numbers, the colours, the order of the lanterns and the
// counting words change. With set 1's lanterns each type gives back set 1 word for word (test/math-gen-count.test.ts).
// The answers are always 1, 2, 3 and 4 (4 is the mistake "you counted all the lanterns"). Easy: one string of 1–3
// lanterns of one colour. Medium: one string of 4 lanterns in two colours. Hard: two strings, 4 lanterns, the asked
// colour on both strings.
import type { Question } from "./course";
import type { LanternColour } from "../render/art-count";

export const COLOURS: LanternColour[] = ["red", "yellow", "green"];
const WORD = ["", "one", "two", "three", "four"];
/** 3 → "one, two, three". */
const counting = (n: number) => WORD.slice(1, n + 1).join(", ");
const thereAre = (n: number, what: string) => `There ${n === 1 ? "is" : "are"} ${n} ${what}${n === 1 ? "" : "s"}.`;
const OPTIONS = ["1", "2", "3", "4"];

const make = (level: Question["level"], question: string, say: string, rows: LanternColour[][], answer: number, wrong: (o: number) => string, right: string): Question => ({
  level, points: level === "easy" ? 1 : level === "medium" ? 3 : 6, question, answer: String(answer),
  wrong: OPTIONS.filter((o) => o !== String(answer)).map((o) => ({ option: o, text: wrong(Number(o)) })),
  right, pic: { kind: "strings", rows }, say,
});

/** Easy: one string of `n` lanterns of one colour (1–3). */
export function easy(colour: LanternColour, n: number): Question {
  return make("easy", "How many lanterns are there?", "q-lanterns", [Array(n).fill(colour)], n, (o) =>
    o < n ? (n - o === 1 ? "You missed a lantern. Point to each lantern as you count." : "You missed some lanterns. Point to each lantern as you count.")
      : o - n === 1 ? "You counted a lantern twice. Point to each lantern only once." : "You counted more lanterns than there are. Point to each lantern only once.",
  `${n}. Point to each lantern once and count: ${counting(n)}. ${thereAre(n, "lantern")}`);
}

/** Medium and hard: count the `target` lanterns on one string, or on two strings (4 lanterns in all). */
export function byColour(target: LanternColour, rows: LanternColour[][]): Question {
  const all = rows.flat(), r = all.filter((c) => c === target).length, others = all.filter((c) => c !== target);
  const one = others.every((c) => c === others[0]) ? others[0] : null; // the others are all one colour
  const count = (row: LanternColour[]) => row.filter((c) => c === target).length;
  const two = rows.length === 2;
  if (all.length !== 4 || r < 1 || r > 3 || (two && (count(rows[0]) < 1 || count(rows[1]) < 1))) throw new Error("not a lantern picture of this chapter");
  return make(two ? "hard" : "medium", `How many ${target} lanterns are there?`, `q-${target}-lanterns`, rows, r, (o) => {
    if (o === all.length) return `You counted all the lanterns. Count only the ${target} ones.`;
    if (one && o === others.length) return `You counted the ${one} ${others.length === 1 ? "lantern" : "lanterns"}. Count only the ${target} ones.`;
    if (two && o === count(rows[0])) return "You counted only the top string. Look at both strings.";
    if (two && o === count(rows[1])) return "You counted only the bottom string. Look at both strings.";
    if (o < r) return r - o === 1 ? `You missed a ${target} lantern. Point to each ${target} lantern as you count.` : `You missed some ${target} lanterns. Point to each ${target} lantern as you count.`;
    return o - r === 1 ? `You counted a lantern that is not ${target}. Count only the ${target} ones.` : `You counted lanterns that are not ${target}. Count only the ${target} ones.`;
  }, `${r}. Point to each ${target} lantern ${two ? "on both strings" : "once"} and count: ${counting(r)}. ${thereAre(r, `${target} lantern`)}`);
}

const pick = <T>(rnd: () => number, list: T[]): T => list[Math.floor(rnd() * list.length)];
const shuffled = <T>(rnd: () => number, a: T[]): T[] => {
  a = [...a];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};
/** Two different colours. */
const twoColours = (rnd: () => number): [LanternColour, LanternColour] => {
  const [a, b] = shuffled(rnd, COLOURS);
  return [a, b];
};

/** Medium: one string of 4 lanterns, `r` of the target colour (1–3), the rest of one other colour, in any order. */
export function mediumRows(rnd: () => number, target: LanternColour): LanternColour[][] {
  const other = pick(rnd, COLOURS.filter((c) => c !== target)), r = 1 + Math.floor(rnd() * 3);
  return [shuffled(rnd, [...Array(r).fill(target), ...Array(4 - r).fill(other)])];
}

/** Hard: two strings, 4 lanterns (1 + 3, 3 + 1 or 2 + 2), the target colour on both strings (2–3 of them in all);
 * every other lantern is one of the two other colours. */
export function hardRows(rnd: () => number, target: LanternColour): LanternColour[][] {
  for (;;) {
    const top = pick(rnd, [1, 2, 3]), sizes = [top, 4 - top];
    const rows = sizes.map((n) => Array.from({ length: n }, () => (rnd() < 0.5 ? target : pick(rnd, COLOURS.filter((c) => c !== target)))));
    const r = rows.flat().filter((c) => c === target).length;
    if (r >= 2 && r <= 3 && rows.every((row) => row.includes(target))) return rows;
  }
}

/** The 6 questions of one quiz, in the chapter's order (2 easy, 2 medium, 2 hard), new lanterns each time. The two
 * easy questions never have the same number; the two medium and the two hard ones never ask for the same colour. */
export function countLanternsQuiz(rnd: () => number = Math.random): Question[] {
  const n1 = 1 + Math.floor(rnd() * 3);
  let n2 = 1 + Math.floor(rnd() * 2);
  if (n2 >= n1) n2++;
  const [m1, m2] = twoColours(rnd), [h1, h2] = twoColours(rnd);
  return [
    easy(pick(rnd, COLOURS), n1),
    easy(pick(rnd, COLOURS), n2),
    byColour(m1, mediumRows(rnd, m1)),
    byColour(m2, mediumRows(rnd, m2)),
    byColour(h1, hardRows(rnd, h1)),
    byColour(h2, hardRows(rnd, h2)),
  ];
}
