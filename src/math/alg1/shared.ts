// Math mode M9, Algebra 1: what several Topics share (one file per Topic, as in Grade 8). The helpers of Grades 7 and 8 are used
// again from their own files. New here:
//   W, eqW, wq  the value of a text with small and capital letters and absolute values (|x − 3|); `eqW` compares two texts with
//               three values for every letter, so that no two expressions agree by chance; `wq` asks for such a text. Topic 6: also
//               ∛, ⁴√ to ⁹√, negative exponents, and exponents that are texts, x^(2/3) and 2^(x + 1)
//   Iq          an inequality from the equations of Grade 8 Topic 2 (terms and parentheses on both sides): its text, its steps
//               (`iqW`, the sign turns where a negative number divides), its solutions and the slips
//   Sol         a set of numbers on the number line: rays, a piece with two ends, points, nothing or everything; as text (`sT`), as
//               a graph (`sP`, words `sG`), cut and joined (`meet`, `unite`); `stQ` and `sgQ` ask for it as text or as graph
import { type GkChapter, pick, type Rnd, shuffled } from "../gk";
import type { IntroPart, Level, Question } from "../course";
import { C as C6, makers as makers6 } from "../g6/shared";
import { EDGE, isOpen, type Rel, TURN, up } from "../g7/t05";
import { M, nb, NB, nrm, nv, type R, type RC, same, tq, type TCand } from "../g7/shared";
import type { Ray } from "../../render/art-vol";
import { type E, lv, rf, slips, sol, txt, work } from "../g8/t02";

export { cm, cb, D, dec, dx, eqN, ex, F, form, fr, gcd, type Gen, half, I, isInt, M, minus, N, nb, NB, type NC, neg, nrm, nu, nv, over, pickQ, plus, pw, Q6, type R, type RC, re, rep, retry, rt, S, sg, some, sq, type TCand, times, tq, u, vp, who, X } from "../g8/shared";
export { abs as aR, aS, aW, df, pn, same, sW, Z } from "../g7/shared";
export { EDGE, holds, isOpen, it, type Rel, rel, SAY, TURN, up, up1 } from "../g7/t05";
export { B, bend, chk, type E, eO, eQ, et, fin, frac, gap, gapL, join2, lcm, lv, mist, mkN, near, num, open, R1, rf, slips, sol, solT, T, txt, why, work, z } from "../g8/t02";

const C = (id: string, intro: GkChapter["intro"], quiz: GkChapter["quiz"]): GkChapter => ({ ...C6(id, intro, quiz), id: `alg1-${id}` });
export const makers = <K extends string>(quiz: Record<K, GkChapter["quiz"]>, intro: Record<K, IntroPart[]>) => makers6(quiz, intro, C);

// ---- the value of a text with letters ----
const TK = /\d+ \d+\/\d+|\d[\d,]*(?:\.\d+)?|[⁴⁵⁶⁷⁸⁹]√|⁻?[⁰¹²³⁴⁵⁶⁷⁸⁹]+|[A-Za-zπ√∛()|+−×÷/^]/g, UPS = "⁰¹²³⁴⁵⁶⁷⁸⁹";
/** each letter has its own value, another one for k = 0, 1 and 2 */
const letter = (c: string, k: number) => 1.31 + ((c.charCodeAt(0) * (7 + 4 * k)) % 53) * 0.0917 + k * 0.37;
const known = new Map<string, number>();
/** NaN for a text that is no expression; `x` gives letters a value */
export function W(e0: string, k = 0, x?: Record<string, number>): number {
  const key = x ? "" : `${k}${e0}`, old = key ? known.get(key) : undefined; if (old !== undefined) return old;
  const e = e0.replace(/\u00a0/g, " "), l = e.match(TK) ?? []; let i = 0, bad = l.join("").replace(/ /g, "") !== e.replace(/ /g, ""), bars = 0;
  const base = (): number => {
    const t = l[i++]; if (t === undefined) { bad = true; return NaN; }
    if (t === "(") { const b = bars; bars = 0; const v = sum(); bars = b; if (l[i++] !== ")") bad = true; return v; }
    if (t === "|") { bars++; const v = sum(); bars--; if (l[i++] !== "|") bad = true; return Math.abs(v); }
    if (t === "√") return Math.sqrt(base()); if (t === "∛") return Math.cbrt(base()); if (t.endsWith("√")) return base() ** (1 / UPS.indexOf(t[0])); if (t === "π") return Math.PI; if (/^[A-Za-z]$/.test(t)) return x?.[t] ?? letter(t, k);
    const f = /^(\d+) (\d+)\/(\d+)$/.exec(t); if (f) return Number(f[1]) + Number(f[2]) / Number(f[3]); if (/^\d/.test(t)) return Number(t.replace(/,/g, "")); bad = true; return NaN;
  };
  const pow = (): number => {
    let v = base(); const s = l[i]; if (s && !s.endsWith("√") && (UPS.includes(s[0]) || s[0] === "⁻")) { i++; v **= (s[0] === "⁻" ? -1 : 1) * Number([...s.replace("⁻", "")].map((c) => UPS.indexOf(c)).join("")); }
    else if (s === "^") { i++; if (l[i] !== "(") bad = true; v **= base(); } return v;
  };
  const near = (): number => { let v = pow(); while (i < l.length && !/^[+−×÷)]$/.test(l[i]) && !(l[i] === "|" && bars)) { if (l[i] === "/") { i++; v /= pow(); } else v *= pow(); } return v; };
  const prod = (): number => { let v = near(); while (l[i] === "×" || l[i] === "÷") { const o = l[i++], w = near(); v = o === "×" ? v * w : v / w; } return v; };
  const sum = (): number => { let v: number; if (l[i] === M) { i++; v = -prod(); } else v = prod(); while (l[i] === "+" || l[i] === M) { const o = l[i++], w = prod(); v = o === "+" ? v + w : v - w; } return v; };
  const v = l.length ? sum() : NaN, out = bad || i < l.length ? NaN : v; if (known.size > 20000) known.clear(); if (key) known.set(key, out); return out;
}
export const turn = (w: Rel) => TURN[w] as Rel, edge = (w: Rel) => EDGE[w] as Rel;
/** the right side of "h = 2A/b", "f(x) = 3 × 2^(x)" and "aₙ = 5n" */
const right = (t: string) => t.replace(/^[A-Za-z](?:\([a-z]\)|ₙ)?[ \u00a0]=[ \u00a0]/, "");
export const eqW = (a: string, b: string) => a === b || [0, 1, 2].every((k) => { const x = W(right(a), k), y = W(right(b), k); return Math.abs(x - y) <= 1e-9 * Math.max(1, Math.abs(x)); });
/** a text as the answer; mistakes with the value of the answer or of a mistake before them are left out */
export const wq = (r: Rnd, l: Level, q: string, a: string, c: TCand[], why: string, x: Partial<Question> = {}, keep = 0): Question | undefined => {
  const out: TCand[] = [], all = [a];
  for (const o of [...c.slice(0, keep), ...shuffled(r, c.slice(keep))]) if (!all.some((t) => eqW(t, o[0]))) { all.push(o[0]); out.push(o); }
  return out.length < 3 ? undefined : tq(l, q, a, out.slice(0, 3), why, x);
};

// ---- sets of numbers on a number line ----
/** a piece: from `a` to `b` (`ao`, `bo`: the end does not belong to it); no `a`: it goes on to the left */
export type Iv = { a?: R; ao?: boolean; b?: R; bo?: boolean };
/** [] is no number, [{}] every number; two pieces stand in order */
export type Sol = Iv[];
export const cut = (w: Rel, x: R): Iv => (up(w) ? { a: x, ao: isOpen(w) } : { b: x, bo: isOpen(w) }), dot = (x: R): Iv => ({ a: x, b: x });
export const piece = (a: R, ao: boolean, b: R, bo: boolean): Iv => ({ a, ao, b, bo });
const isDot = (i: Iv) => !!i.a && !!i.b && same(i.a, i.b);
export const NONE = "No number", EVERY = "Every number";
export const sT = (v: string, s: Sol): string => (!s.length ? NONE : s.length === 1 && !s[0].a && !s[0].b ? EVERY : s.map((i) => nb(isDot(i) ? `${v} = ${rf(i.a!)}` : i.a && i.b ? `${rf(i.a)} ${i.ao ? "<" : "≤"} ${v} ${i.bo ? "<" : "≤"} ${rf(i.b)}` : i.a ? `${v} ${i.ao ? ">" : "≥"} ${rf(i.a)}` : i.b ? `${v} ${i.bo ? "<" : "≤"} ${rf(i.b)}` : "")).join(" or "));
/** the graph in words: the name of a picture that is an answer */
export const sG = (s: Sol): string => { const c = (x: R, o?: boolean) => `${o ? "open" : "closed"} circle at ${rf(x)}`, t = s.map((i) => (isDot(i) ? `point at ${rf(i.a!)}` : i.a && i.b ? `${c(i.a, i.ao)}, ${c(i.b, i.bo)}, line between them` : i.a ? `${c(i.a, i.ao)}, arrow to the right` : `${c(i.b!, i.bo)}, arrow to the left`)).join("; "); return t[0].toUpperCase() + t.slice(1); };
/** the graph from `lo` to `hi`, both counted in parts of 1/den */
export const sP = (s: Sol, lo: number, hi: number, den = 1): Ray => {
  const n = (x: R) => (x[0] * den) / x[1], one = (i: Iv) => (isDot(i) ? { at: n(i.a!), open: false, dir: 0 as const } : i.a ? { at: n(i.a), open: !!i.ao, dir: 1 as const } : { at: n(i.b!), open: !!i.bo, dir: -1 as const }), [i, j] = s;
  return { kind: "ray", lo, hi, ...(den > 1 ? { den } : hi - lo > 9 || (lo < -9 && hi - lo > 7) || hi > 99 ? { lab: 2 } : {}), ...one(i), ...(i.a && i.b && !isDot(i) ? { to: [n(i.b), !!i.bo] as [number, boolean] } : {}), ...(j ? { or: one(j) } : {}) };
};
export const ends = (s: Sol): R[] => s.flatMap((i) => [...(i.a ? [i.a] : []), ...(i.b && !isDot(i) ? [i.b] : [])]);
export const inS = (s: Sol, x: number) => s.some((i) => (!i.a || (i.ao ? x > nv(i.a) : x >= nv(i.a))) && (!i.b || (i.bo ? x < nv(i.b) : x <= nv(i.b))));
/** what two pieces have in common */
export const meet = (i: Iv, j: Iv): Sol => {
  const A = [i, j].filter((k) => k.a).sort((p, q) => nv(q.a!) - nv(p.a!) || Number(!!q.ao) - Number(!!p.ao))[0], Bq = [i, j].filter((k) => k.b).sort((p, q) => nv(p.b!) - nv(q.b!) || Number(!!q.bo) - Number(!!p.bo))[0], d = A && Bq ? nv(Bq.b!) - nv(A.a!) : 1;
  return d < 0 || (d === 0 && (A.ao || Bq.bo)) ? [] : [{ ...(A ? { a: A.a, ao: !!A.ao } : {}), ...(Bq ? { b: Bq.b, bo: !!Bq.bo } : {}) }];
};
/** all numbers of two rays */
export const unite = (i: Iv, j: Iv): Sol => {
  if (i.a && j.a) return [nv(i.a) < nv(j.a) || (same(i.a, j.a) && !i.ao) ? i : j]; if (i.b && j.b) return [nv(i.b) > nv(j.b) || (same(i.b, j.b) && !i.bo) ? i : j];
  const [L, G] = i.b ? [i, j] : [j, i], d = nv(L.b!) - nv(G.a!); return d > 0 || (d === 0 && !(L.bo && G.ao)) ? [{}] : [L, G];
};
/** the same numbers with other circles, the other kind (between or outside), and with the opposite numbers */
/** `g`: the question is a graph, not signs */
export const offS = (r: Rnd, s: Sol, g = false): [Sol, string][] => {
  const e = ends(s), [i, j] = s, o: [Sol, string][] = []; if (!e.length) return [];
  const circ = g ? "An open circle leaves the number itself out, a closed one takes it in." : "Look at the signs again: < and > leave the number itself out, ≤ and ≥ take it in.";
  if (s.length === 1 && i.a && i.b && !isDot(i)) {
    o.push([[{ ...i, ao: !i.ao, bo: !i.bo }], circ], [[pick(r, [{ ...i, ao: !i.ao }, { ...i, bo: !i.bo }])], circ], [[{ b: i.a, bo: i.ao }, { a: i.b, ao: i.bo }], g ? "Those are the numbers outside. Here the line is between the two circles." : "Those are the numbers outside. Both parts must be true here, so the numbers lie between."], [[{ a: neg2(i.b), ao: i.bo, b: neg2(i.a), bo: i.ao }], "The signs of the two numbers are wrong."]);
  } else if (s.length === 2 && !isDot(i)) {
    o.push([[{ ...i, bo: !i.bo }, { ...j, ao: !j.ao }], circ], [pick(r, [[{ ...i, bo: !i.bo }, j], [i, { ...j, ao: !j.ao }]]), circ], [[{ a: i.b, ao: i.bo, b: j.a, bo: j.ao }], g ? "Those are the numbers between. Here two arrows go outward." : "Those are the numbers between. One of the two parts is enough here, so the numbers lie outside."], [[{ b: neg2(j.a), bo: j.ao }, { a: neg2(i.b), ao: i.bo }], "The signs of the two numbers are wrong."]);
  }
  return o;
};
const neg2 = (x?: R): R => nrm([-x![0], x![1]]);
export const keyS = (s: Sol) => sT("x", s);
type Bad = [Sol, string][];
const clear = (s: Sol, bad: Bad): Bad => { const k = new Set([keyS(s)]); return bad.filter(([b]) => !k.has(keyS(b)) && !!k.add(keyS(b))); };
/** a set as the answer, as text; `keep`: the first mistakes are always shown */
export const stQ = (r: Rnd, l: Level, q: string, v: string, s: Sol, bad: Bad, why: string, x: Partial<Question> = {}, keep = 0): Question | undefined => {
  const c = clear(s, [...bad.slice(0, keep), ...shuffled(r, bad.slice(keep))]).slice(0, 3); return c.length < 3 ? undefined : tq(l, q, sT(v, s), c.map(([b, t]): TCand => [sT(v, b), t]), why, x);
};
/** the part of the number line that shows all these numbers, with room at both sides; undefined if it is longer than `max` marks */
const win = (e: R[], den: number, max: number, off = 1): [number, number] | undefined => { const n = e.map((x) => (x[0] * den) / x[1]); if (n.some((x) => !Number.isInteger(x))) return undefined; const lo = Math.min(...n) - off, hi = Math.max(...n) + off; return hi - lo > max ? undefined : [lo, hi]; };
/** a set as the answer, as a graph; all graphs show the same part of the number line */
export const sgQ = (r: Rnd, l: Level, q: string, s: Sol, bad: Bad, why: string, x: Partial<Question> = {}, den = 1, keep = 0): Question | undefined => {
  const c: Bad = [], max = den > 1 ? 12 : 11; let e = ends(s); if (!win(e, den, max)) return undefined;
  for (const [b, t] of clear(s, [...bad.slice(0, keep), ...shuffled(r, bad.slice(keep))])) if (c.length < 3 && b.length && ends(b).length && win([...e, ...ends(b)], den, max)) { c.push([b, t]); e = [...e, ...ends(b)]; }
  if (c.length < 3) return undefined; const [lo, hi] = win(e, den, max + 2, 2) ?? win(e, den, max)!;
  return tq(l, q, sG(s), c.map(([b, t]): TCand => [sG(b), t]), why, { ...x, optionPics: Object.fromEntries([s, ...c.map(([b]) => b)].map((b) => [sG(b), sP(b, lo, hi, den)])) });
};
/** the graph of a set beside a question */
export const gP = (r: Rnd, s: Sol, den = 1): Partial<Question> | undefined => { const e = ends(s), w = win(e, den, den > 1 ? 14 : 13, 2) ?? win(e, den, den > 1 ? 14 : 13); if (!w) return undefined; const sh = w[1] - w[0] < 9 ? pick(r, [0, 0, 1]) : 0; return { pic: sP(s, w[0] - sh, w[1], den) }; };

// ---- inequalities with one letter ----
export type Iq = { e: E; w: Rel };
export const iqT = ({ e, w }: Iq) => { const a = txt(e.L, e.d), b = txt(e.R, e.d); return a.length + b.length > 23 ? `${nb(a)}${NB}${w} ${nb(b)}` : nb(`${a} ${w} ${b}`); };
/** the steps, each with its line; the letter ends on the left */
export const iqS = (q: Iq): { w: string; t: string; q: Iq }[] => {
  let w = q.w, e = q.e; const out: { w: string; t: string; q: Iq }[] = [], put = (s: string, x: E) => { const z: Iq = { e: x, w }; out.push({ w: s, t: iqT(z), q: z }); };
  if (!lv(e.L)[0][0]) { w = turn(w); e = { ...e, L: e.R, R: e.L }; put("Read it from the letter", e); }
  for (const s of work(e, true)) { const n = /^(Divide|Multiply) by −/.test(s.w); if (n) w = turn(w); put(n ? `${s.w} and turn the sign around` : s.w, s.e); }
  return out;
};
export const iqW = (q: Iq) => iqS(q).map((s) => `${s.w}: ${s.t}.`).join(" ");
/** the solutions x (w) n; undefined if every number or no number fits */
export const iqX = (q: Iq): { w: Rel; x: R } | undefined => { const x = sol(q.e), s = iqS(q); return x && s.length ? { w: s[s.length - 1].q.w, x } : undefined; };
export const iqNeg = (q: Iq) => iqS(q).some((s) => s.w.includes("turn the sign"));
/** a wrong number that can be written like the right one */
export const slipN = (r: Rnd, q: Iq, ok: (x: R) => boolean = () => true): RC[] => { const x = sol(q.e)!; return shuffled(r, slips(q.e)).map(([y, t]): RC => [y[1] ? nrm(y) : [0, 0], t]).filter(([y]) => y[1] > 0 && y[1] <= Math.max(x[1], 1) * (x[1] > 1 ? 2 : 1) && !same(y, x) && Math.abs(nv(y)) < 100 && ok(y)); };
/** the wrong solutions: the sign the other way, a wrong number, the number itself in or out */
export const iqBad = (r: Rnd, q: Iq, ok?: (x: R) => boolean): Bad | undefined => {
  const s = iqX(q); if (!s) return undefined; const { w, x } = s, n = iqNeg(q), b = slipN(r, q, ok)[0] ?? (ok?.(nrm([-x[0], x[1]])) === false || !x[0] ? undefined : [nrm([-x[0], x[1]]), "The number has the wrong sign. Work out the last step again."] as RC);
  const T1 = n ? "You divide by a negative number, so the sign turns around." : "The sign turns only if you multiply or divide by a negative number.", E1 = `The sign is ${q.w}, so ${rf(x)} ${isOpen(w) ? "is not a solution" : "is a solution, too"}.`;
  return b && r() < 0.65 ? [[[cut(turn(w), x)], T1], [[cut(w, b[0])], b[1]], [[cut(turn(w), b[0])], b[1]]] : [[[cut(turn(w), x)], T1], [[cut(edge(w), x)], E1], [[cut(edge(turn(w)), x)], T1]];
};


