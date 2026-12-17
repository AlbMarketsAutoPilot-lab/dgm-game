// Math mode M9, Grade 4: what several Topics share (one file per Topic, audit T2).
import { type GkChapter, NAMES, pick, type Rnd, six } from "../gk";
import type { Level, Question } from "../course";
import { numQ } from "../g1";

export const X = "×", D = "÷";
export type Gen = (rnd: Rnd, level: Level) => Question;
export type Cand = [number, string];
export type TCand = [string, string];

/** Tries again inside one question until the numbers fit (choose ranges where a solution exists). */
export const re = <T>(f: () => T | undefined): T => { for (;;) { const x = f(); if (x !== undefined) return x; } };
/** Six questions, 2 easy, 2 medium, 2 hard, from six makers in that order. */
export const Q6 = (...f: Gen[]) => (rnd: Rnd): Question[] => six((i, level) => f[i](rnd, level));
export const who = (rnd: Rnd) => pick(rnd, NAMES);

/** Grade 4 writes numbers past 999 with commas: 345678 → "345,678". */
export const cm = (n: number) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
/** A number question with commas: the right number and the first usable mistakes, both sides (rule 11); near mistakes
 * are steps of `u`, never 0 or less. `how` is the worked answer without the number. */
export function nqC(level: Level, question: string, n: number, cands: Cand[], how: string, u: number, extra: Partial<Question> = {}): Question {
  const near = [1, -1, 2, -2, 3, -3].map((k): Cand => [n + k * u, `That is ${cm(Math.abs(k * u))} too ${k > 0 ? "much" : "little"}. ${how}`]);
  const q = numQ(level, question, n, [...cands, ...near].filter(([x]) => x >= 0 && Number.isInteger(x)), `${n}. ${how}`, { shuffle: true, ...extra }, 10_000_000);
  return { ...q, answer: cm(n), right: `${cm(n)}. ${how}`, wrong: q.wrong.map((w) => ({ ...w, option: cm(Number(w.option)) })) };
}

const ONES = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen"];
const TENS = ["", "", "twenty", "thirty", "forty", "fifty", "sixty", "seventy", "eighty", "ninety"];
/** 1 to 999 in words: "three hundred forty-five". */
const w3 = (n: number) => {
  const h = Math.floor(n / 100), r = n % 100, p: string[] = [];
  if (h) p.push(`${ONES[h]} hundred`);
  if (r) p.push(r < 20 ? ONES[r] : TENS[Math.floor(r / 10)] + (r % 10 ? `-${ONES[r % 10]}` : ""));
  return p.join(" ");
};
/** A number to 1,000,000 in words, US style: "forty-five thousand, three hundred six" (no "and"). */
export const words = (n: number) => {
  if (n === 1_000_000) return "one million";
  if (n === 0) return "zero";
  const th = Math.floor(n / 1000), r = n % 1000;
  return th && r ? `${w3(th)} thousand, ${w3(r)}` : th ? `${w3(th)} thousand` : w3(r);
};

/** Grade 4 has no voice: `say` and `speak` are dropped in one place. A quiz never asks the same question twice. */
const silent = (quiz: GkChapter["quiz"]): GkChapter["quiz"] => (rnd) => {
  for (;;) {
    const qs = quiz(rnd).map((q) => { const c = { ...q }; delete c.say; delete c.speak; return c; });
    if (new Set(qs.map((q) => JSON.stringify([q.question, q.answer]))).size === qs.length) return qs;
  }
};
export const C = (id: string, intro: GkChapter["intro"], quiz: GkChapter["quiz"]): GkChapter => ({ id: `g4-${id}`, intro, quiz: silent(quiz) });
