// Math mode M9, Grade 5: what several Topics share (one file per Topic, as in Grade 4).
import { ex, type GkChapter, NAMES, pick, type Rnd, six } from "../gk";
import type { IntroPart, Level, Question } from "../course";
import { numQ, textQ } from "../g1";

export const X = "×", D = "÷";
export type Gen = (rnd: Rnd, level: Level) => Question;
export type Cand = [number, string];
export type TCand = [string, string];

/** Tries again inside one question until the numbers fit (choose ranges where a solution exists). */
export const re = <T>(f: () => T | undefined): T => { for (;;) { const x = f(); if (x !== undefined) return x; } };
/** Six questions, 2 easy, 2 medium, 2 hard, from six makers in that order. */
export const Q6 = (...f: Gen[]) => (rnd: Rnd): Question[] => six((i, level) => f[i](rnd, level));
export const who = (rnd: Rnd) => pick(rnd, NAMES);
/** One of a question's sentence forms (Grade 5: two or three per question type). */
export const form = (rnd: Rnd, ...forms: string[]) => pick(rnd, forms);

/** Numbers past 999 with commas: 3456789 → "3,456,789". */
export const cm = (n: number) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
const SUP = "⁰¹²³⁴⁵⁶⁷⁸⁹";
/** An exponent: 12 → "¹²". */
export const sup = (k: number) => String(k).split("").map((d) => SUP[Number(d)]).join("");
/** A power of ten: 4 → "10⁴". */
export const P = (k: number) => `10${sup(k)}`;

/** A whole-number question: the right number and the first usable mistakes, both sides (rule 11); near mistakes are
 * steps of `u`, never 0 or less. Each correction ends with the worked answer `how`. */
export function nq(level: Level, question: string, n: number, cands: Cand[], how: string, u = 1, extra: Partial<Question> = {}): Question {
  const ok = cands.filter(([x], i) => x > 0 && Number.isInteger(x) && x !== n && cands.findIndex(([y]) => y === x) === i).map(([x, t]): Cand => [x, `${t} ${how}`]);
  const near = [1, -1, 2, -2, 3, -3].map((k): Cand => [n + k * u, `That is ${cm(Math.abs(k * u))} too ${k > 0 ? "much" : "little"}. ${how}`]);
  const q = numQ(level, question, n, [...ok, ...near].filter(([x]) => x > 0 && Number.isInteger(x)), `${n}. ${how}`, { shuffle: true, ...extra }, 1e13);
  return { ...q, answer: cm(n), right: `${cm(n)}. ${how}`, wrong: q.wrong.map((w) => ({ ...w, option: cm(Number(w.option)) })) };
}

// ---- number names, US style (no "and" in whole numbers) ----
const ONES = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen"];
const TENS = ["", "", "twenty", "thirty", "forty", "fifty", "sixty", "seventy", "eighty", "ninety"];
/** 1 to 999 in words: "three hundred forty-five". */
export const w3 = (n: number) => {
  const h = Math.floor(n / 100), r = n % 100, p: string[] = [];
  if (h) p.push(`${ONES[h]} hundred`);
  if (r) p.push(r < 20 ? ONES[r] : TENS[Math.floor(r / 10)] + (r % 10 ? `-${ONES[r % 10]}` : ""));
  return p.join(" ");
};
const SCALE = ["", " thousand", " million", " billion"];
/** A whole number below one trillion in words: "four billion, twenty-eight million, six hundred thousand". */
export const words = (n: number) => {
  if (n === 0) return "zero";
  const g: string[] = [];
  for (let i = 3; i >= 0; i--) { const x = Math.floor(n / 1000 ** i) % 1000; if (x) g.push(w3(x) + SCALE[i]); }
  return g.join(", ");
};

// ---- decimals, kept as whole numbers of thousandths (34507 is 34.507) ----
/** thousandths as a decimal: 34507 → "34.507", 2060 → "2.06", 3000 → "3" */
export const D3 = (v: number) => { const w = Math.floor(v / 1000), r = v % 1000; return r ? `${cm(w)}.${String(r).padStart(3, "0").replace(/0+$/, "")}` : cm(w); };
/** thousandths with p places after the point: (2500, 3) → "2.500", (2500, 1) → "2.5", (3000, 0) → "3" */
export const Dp = (v: number, p: number) => (p ? `${cm(Math.floor(v / 1000))}.${String(v % 1000).padStart(3, "0").slice(0, p)}` : cm(Math.floor(v / 1000)));
/** ten-thousandths as a decimal (for slips with four places): 47 → "0.0047" */
export const D4 = (v: number) => { const w = Math.floor(v / 10000), r = v % 10000; return r ? `${cm(w)}.${String(r).padStart(4, "0").replace(/0+$/, "")}` : cm(w); };
const UNITS = ["", "tenth", "hundredth", "thousandth"];
/** A decimal in words: 7045 → "seven and forty-five thousandths", 60 → "six hundredths". */
export const dWords = (v: number) => {
  const w = Math.floor(v / 1000), r = v % 1000;
  if (!r) return words(w);
  const pl = r % 100 === 0 ? 1 : r % 10 === 0 ? 2 : 3, k = r / 10 ** (3 - pl);
  const f = `${words(k)} ${UNITS[pl]}${k === 1 ? "" : "s"}`;
  return w ? `${words(w)} and ${f}` : f;
};

/** The value of an option: "0.405", "$21.50", "1,060", "3/4", "2 1/3", "47/1,000" (null for other text). */
export const valOf = (s: string): number | null => {
  const t = s.replace(/,(?=\d{3})/g, "");
  let m: RegExpExecArray | null;
  if ((m = /^\$?(\d+)(?:\.(\d+))?$/.exec(t))) return Number(m[1]) + (m[2] ? Number(m[2]) / 10 ** m[2].length : 0);
  if ((m = /^(?:(\d+) )?(\d+)\/(\d+)$/.exec(t))) return Number(m[3]) > 0 ? Number(m[1] ?? 0) + Number(m[2]) / Number(m[3]) : null;
  return null;
};
const eqv = (a: number, b: number) => Math.abs(a - b) < 1e-9;
/** A text answer: the slips whose value is above 0 and differs from the answer's and from each other's (text slips by
 * their words); each correction ends with the worked answer. */
export function vq(level: Level, question: string, answer: string, cands: TCand[], why: string, extra: Partial<Question> = {}): Question {
  const seen: number[] = [], st = new Set([answer]), out: TCand[] = [], a = valOf(answer);
  if (a !== null) seen.push(a);
  for (const [o, t] of cands) {
    if (st.has(o) || o.includes("/0") || /(^|[^\d])-\d/.test(o)) continue;
    const v = valOf(o);
    if (v !== null && (v <= 0 || seen.some((s) => eqv(s, v)))) continue;
    if (v !== null) seen.push(v);
    st.add(o); out.push([o, `${t} ${why}`]);
  }
  return textQ(level, question, answer, out, `${answer}. ${why}`, extra);
}
/** Text answers kept as they are (statements, lists, names): the first three different slips. */
export const tq = (level: Level, question: string, answer: string, cands: TCand[], why: string, extra: Partial<Question> = {}) =>
  textQ(level, question, answer, cands.filter(([o]) => o !== answer).map(([o, t]): TCand => [o, `${t} ${why}`]), `${answer}. ${why}`, extra);
/** A decimal answer from thousandths, the slips in thousandths too. */
export const d3q = (level: Level, question: string, ans: number, cands: Cand[], why: string, extra: Partial<Question> = {}) =>
  vq(level, question, D3(ans), cands.filter(([v]) => v > 0 && Number.isInteger(v)).map(([v, t]): TCand => [D3(v), t]), why, extra);

/** Grade 5 has no voice: `say` and `speak` are dropped in one place. A quiz never asks the same question twice. */
const silent = (quiz: GkChapter["quiz"]): GkChapter["quiz"] => (rnd) => {
  for (;;) {
    const qs = quiz(rnd).map((q) => { const c = { ...q }; delete c.say; delete c.speak; return c; });
    if (new Set(qs.map((q) => JSON.stringify([q.question, q.answer]))).size === qs.length) return qs;
  }
};
export const C = (id: string, intro: GkChapter["intro"], quiz: GkChapter["quiz"]): GkChapter => ({ id: `g5-${id}`, intro, quiz: silent(quiz) });

// ---- introductions ----
export const I = (heading: string, text: string, e: string): IntroPart[] => [{ heading, text }, ex(e)];
/** No decimal or fraction of a chapter's introduction is one of its answers. */
const banOf = (parts: IntroPart[]) => new Set(parts.flatMap((p) => [...p.text.matchAll(/\d[\d,]*(?:\.\d+)?(?: \d+\/[\d,]+)?(?:\/[\d,]+)?/g)].map((m) => m[0]).filter((x) => /[./]/.test(x))));
export const noBan = (parts: IntroPart[], quiz: GkChapter["quiz"]): GkChapter["quiz"] => {
  const ban = banOf(parts), banned = (q: Question) => [q.answer, ...q.answer.split(/ = |, | and /)].some((a) => ban.has(a));
  return (rnd) => re(() => { const qs = quiz(rnd); return qs.some(banned) ? undefined : qs; });
};
/** Each chapter reads the seed with its own stride, so neighboring chapters show other numbers. */
export const by = (j: number, quiz: GkChapter["quiz"]): GkChapter["quiz"] => (rnd) => quiz(() => { for (let i = 1; i < j; i++) rnd(); return rnd(); });
