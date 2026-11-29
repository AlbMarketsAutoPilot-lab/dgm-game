// Math mode, the question generator of chapter g5-1.1.3 "Multiply a whole number by a power of ten" (M3b, owner-approved
// 29 Nov 2026, docs/prompts/MathMode.md Step M3): new numbers every time; the sentences are the owner's approved texts of
// set 1 (data/math/g5/1.1.3.json), only the numbers and number words change. With set 1's numbers each type gives back
// set 1 word for word (test/math-gen.test.ts). 34 is never used: the introduction's example is 34 × 10³.
import type { Question } from "./course";

const WORD = ["", "one", "two", "three", "four", "five"];
const SUP = "⁰¹²³⁴⁵⁶⁷⁸⁹";

/** 25000 → "25,000" (the course's US number style). */
export const fmt = (n: number): string => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
/** 3 → "10³". */
export const pow = (k: number): string => "10" + SUP[k];
/** 1 → "one zero", 3 → "three zeros". */
const zeros = (k: number) => `${WORD[k]} zero${k === 1 ? "" : "s"}`;
/** 3 → "10 × 10 × 10". */
const tens = (k: number) => Array(k).fill("10").join(" × ");

const q = (level: Question["level"], question: string, answer: string, wrong: [string, string][], right: string): Question => ({
  level, points: level === "easy" ? 1 : level === "medium" ? 3 : 6, question, answer, wrong: wrong.map(([option, text]) => ({ option, text })), right,
});

/** Easy 1: a one-digit number times 100 or 1,000. */
export function easy1(a: number, k: number): Question {
  const P = fmt(10 ** k), R = fmt(a * 10 ** k);
  return q("easy", `What is ${a} × ${P}?`, R, [
    [fmt(a * 10 ** (k - 1)), `You added only ${zeros(k - 1)}. ${P} has ${zeros(k)}.`],
    [fmt(a * 10 ** (k + 1)), `You added ${zeros(k + 1)}. ${P} has only ${zeros(k)}.`],
    [fmt(a + 10 ** k), `You added ${P} to ${a}. This question multiplies by ${P}.`],
  ], `${R}. ${P} has ${zeros(k)}, so write ${a} and add ${zeros(k)}: ${R}.`);
}

/** Easy 2: a one-digit number times 10² or 10³. */
export function easy2(a: number, k: number): Question {
  const R = fmt(a * 10 ** k);
  return q("easy", `What is ${a} × ${pow(k)}?`, R, [
    [fmt(a * 10 * k), `You read ${pow(k)} as 10 × ${k} = ${10 * k}. But ${pow(k)} means ${tens(k)} = ${fmt(10 ** k)}.`],
    [fmt(a * 10 ** (k - 1)), `You added ${zeros(k - 1)}. ${pow(k)} has ${zeros(k)}.`],
    [fmt(a * 10 ** (k + 1)), `You added ${zeros(k + 1)}. ${pow(k)} has only ${zeros(k)}.`],
  ], `${R}. ${pow(k)} = ${tens(k)} = ${fmt(10 ** k)}, which has ${zeros(k)}, so ${a} × ${pow(k)} = ${R}.`);
}

/** Medium 1: a number ending in one zero, times 1,000. */
export function medium1(n: number): Question {
  const R = n * 1000;
  return q("medium", `What is ${n} × 1,000?`, fmt(R), [
    [fmt(R / 10), `You added only two zeros, or you dropped the zero that ${n} already has. Keep the 0 of ${n} and add three more.`],
    [fmt(R * 10), `You added four zeros. 1,000 has three zeros. The zero that ${n} already has stays where it is and is not added again.`],
    [fmt(n * 10), "You added only one zero, as if you multiplied by 10."],
  ], `${fmt(R)}. 1,000 has three zeros. Write ${n} with its own zero, then add three zeros: ${fmt(R)}.`);
}

/** Medium 2: which power of ten is missing (a two-digit number, two different digits, no 0). */
export function medium2(n: number, k: number): Question {
  const R = fmt(n * 10 ** k), [d1, d2] = String(n);
  return q("medium", `Which power of ten is missing? ${n} × ___ = ${R}`, pow(k), [
    [pow(k + 1), `You counted ${k + 1} digits after the ${d1}, but the ${d2} belongs to ${n}. Count only the zeros that were added.`],
    [pow(k + 2), `You counted all ${k + 2} digits of ${R}. Count only the zeros that were added after ${n}.`],
    [`10 × ${k}`, `10 × ${k} = ${10 * k}, and ${n} × ${10 * k} = ${fmt(n * 10 * k)}. ${pow(k)} is different: it means ${tens(k)}.`],
  ], `${pow(k)}. ${R} is ${n} with ${WORD[k]} zeros after it, and ${pow(k)} = ${fmt(10 ** k)} has ${zeros(k)}.`);
}

/** Hard 1: the lantern crates (a two-digit number with no 0, times 10² or 10³). */
export function hard1(n: number, k: number): Question {
  const R = fmt(n * 10 ** k);
  return q("hard", `Lantern makers pack ${n} paper lanterns in each crate. The festival orders ${pow(k)} crates. How many lanterns is that?`, R, [
    [fmt(n * 10 ** (k - 1)), `You added ${zeros(k - 1)}. ${pow(k)} has ${zeros(k)}.`],
    [fmt(n * 10 ** (k + 1)), `You added ${zeros(k + 1)}. ${pow(k)} has only ${zeros(k)}.`],
    [fmt(n * k), `You multiplied ${n} by ${k}. The ${k} in ${pow(k)} is the number of zeros, not a number to multiply by.`],
  ], `${R}. ${pow(k)} = ${fmt(10 ** k)} crates, and ${n} × ${fmt(10 ** k)} = ${R} lanterns.`);
}

/**
 * Hard 2: which is the greatest. a × 10⁴ (the biggest exponent), a four-digit number × 10 (the biggest starting number),
 * and a × 10² and a × 10³ form, one of which is right: a·10⁴ + m thousands; the others a·10⁴ − p and − q thousands.
 */
export function hard2(a: number, m: number, p: number, qq: number, rightIsHundreds: boolean): Question {
  const A = a * 1e4, R = A + m * 1000, D = A - p * 1000, O = A - qq * 1000;
  const right = rightIsHundreds ? `${R / 100} × ${pow(2)}` : `${R / 1000} × ${pow(3)}`;
  const other = rightIsHundreds ? `${O / 1000} × ${pow(3)}` : `${O / 100} × ${pow(2)}`;
  return q("hard", "Which of these is the greatest?", right, [
    [`${a} × ${pow(4)}`, `It has the biggest exponent, but ${a} × ${pow(4)} = ${fmt(A)}, and that is less than ${fmt(R)}.`],
    [`${fmt(D / 10)} × 10`, `It starts with the biggest number, but ${fmt(D / 10)} × 10 = ${fmt(D)}, and that is less than ${fmt(R)}.`],
    [other, `${other} = ${fmt(O)}, and that is less than ${fmt(R)}.`],
  ], `${right} = ${fmt(R)}. Work out each one: ${fmt(A)}, ${fmt(D)}, ${fmt(O)} and ${fmt(R)}. The greatest is ${fmt(R)}.`);
}

/** A whole number from lo to hi. */
const int = (rnd: () => number, lo: number, hi: number) => lo + Math.floor(rnd() * (hi - lo + 1));
const pick = <T>(rnd: () => number, list: T[]): T => list[Math.floor(rnd() * list.length)];
const range = (lo: number, hi: number, ok: (n: number) => boolean = () => true) => {
  const out: number[] = [];
  for (let n = lo; n <= hi; n++) if (ok(n)) out.push(n);
  return out;
};
const noZero = (n: number) => !String(n).includes("0");

const ENDS_IN_ONE_ZERO = range(20, 990, (n) => n % 10 === 0 && n % 100 !== 0 && n !== 340);
const TWO_DIGITS_M2 = range(12, 98, (n) => noZero(n) && String(n)[0] !== String(n)[1] && n !== 34);
const TWO_DIGITS_H1 = range(12, 99, (n) => noZero(n) && n !== 34);

/** The 6 questions of one quiz, in the chapter's order (2 easy, 2 medium, 2 hard), new numbers each time. */
export function powerOfTenQuiz(rnd: () => number = Math.random): Question[] {
  const a1 = int(rnd, 2, 9);
  let a2 = int(rnd, 2, 8);
  if (a2 >= a1) a2++; // the two easy questions never share their number
  const p = int(rnd, 1, 9);
  let qq = int(rnd, 1, 8);
  if (qq >= p) qq++;
  return [
    easy1(a1, pick(rnd, [2, 3])),
    easy2(a2, pick(rnd, [2, 3])),
    medium1(pick(rnd, ENDS_IN_ONE_ZERO)),
    medium2(pick(rnd, TWO_DIGITS_M2), pick(rnd, [2, 3, 4])),
    hard1(pick(rnd, TWO_DIGITS_H1), pick(rnd, [2, 3])),
    hard2(pick(rnd, [6, 7, 8]), int(rnd, 1, 9), p, qq, rnd() < 0.5),
  ];
}
