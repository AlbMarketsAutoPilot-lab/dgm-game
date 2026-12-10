// Math mode M9, Grade 3: what several Topics share (one file per Topic, audit T2).
import { type GkChapter, int, many, MINUS, NOUN, type Rnd } from "../gk";
import type { IntroPart, Level, Question } from "../course";
import { numQ } from "../g1";
import type { CountPic, Thing } from "../../render/art-count";

export const M = MINUS, X = "×", D = "÷";

/** Tries again inside one question until the numbers fit (choose ranges where a solution exists). */
export const re = <T>(f: () => T | undefined): T => { for (;;) { const x = f(); if (x !== undefined) return x; } };
/** A number question (answers shuffled): the right number and the first usable mistakes, both sides (rule 11). */
export const nq = (level: Level, question: string, n: number, cands: [number, string][], right: string, extra: Partial<Question> = {}, hi = 200) =>
  numQ(level, question, n, [...cands, ...[n + 1, n - 1, n + 2, n - 2].map((x): [number, string] => [x, `${x > n ? "Too many" : "Too few"} by ${Math.abs(x - n)}. ${right.replace(/^\d+\. /, "")}`])], right, { shuffle: true, ...extra }, hi);

/** k groups of n: k from k0 to k1, n from n0 to n1, k ≠ n (so "k × n" and "n × k" never both stand as answers), k × n at most max. */
export function kn(rnd: Rnd, [k0, k1]: [number, number], [n0, n1]: [number, number], max = 100): [number, number] {
  return re(() => { const k = int(rnd, k0, k1), n = int(rnd, n0, n1); return k !== n && k * n <= max ? [k, n] as [number, number] : undefined; });
}

/** Things on trays and in arrays. */
export const PICT: Thing[] = ["star", "heart", "coin", "mooncake", "dot"];
export const nm = (t: Thing, n: number) => NOUN[t][n === 1 ? 0 : 1];
/** "8 + 8 + 8" (k eights). */
export const rep = (n: number, k: number) => many(k, n).join(" + ");
/** "8, 16, 24" (counting k times by n). */
export const skip = (n: number, k: number) => Array.from({ length: k }, (_, i) => n * (i + 1)).join(", ");
/** "56 − 8 − 8" (k times n taken away). */
export const subs = (s: number, n: number, k: number) => `${s} ${M} ${many(k, n).join(` ${M} `)}`;
export const gp = (t: Thing, k: number, n: number, loose = 0): CountPic => ({ kind: "groups", t, sizes: many(k, n), ...(loose ? { loose } : {}) });
export const arr = (t: Thing, r: number, c: number, cover?: number): CountPic => ({ kind: "array", t, rows: r, cols: c, ...(cover ? { cover } : {}) });
/** k jumps of n from 0 on a number line (the end shown or a question mark). */
export const lineUp = (n: number, k: number, end = true): CountPic => ({ kind: "nline", from: 0, to: Math.ceil((n * k) / 10) * 10, start: 0, steps: many(k, n), ...(end ? { end: true } : {}) });
/** k jumps of n back from s. */
export const lineBack = (s: number, n: number, k: number): CountPic => ({ kind: "nline", from: 0, to: Math.ceil(s / 10) * 10, start: s, steps: many(k, -n), end: true });

/** Grade 3 has no voice: `say` and `speak` are dropped in one place. A quiz never asks the same question twice. */
const silent = (quiz: GkChapter["quiz"]): GkChapter["quiz"] => (rnd) => {
  for (;;) {
    const qs = quiz(rnd).map((q) => { const c = { ...q }; delete c.say; delete c.speak; return c; });
    if (new Set(qs.map((q) => JSON.stringify([q.question, q.answer]))).size === qs.length) return qs;
  }
};
export const C = (id: string, intro: IntroPart[], quiz: GkChapter["quiz"]): GkChapter => ({ id: `g3-${id}`, intro, quiz: silent(quiz) });
