// Math mode M9, Algebra 1 Topic 5
// ==== Topic 5: Piecewise Functions (Common Core F-IF.A.2, F-IF.B.4, B.5, B.6, F-IF.C.7b, F-BF.B.3). Grade 8 knows straight lines, stories told by
// a graph and the V only as "a function or not"; Topics 1 and 3 of Algebra 1 solve |x| equations and move lines. Topic 5 adds: the V of
// f(x) = a|x − h| + k (graph, table, domain and range, its two rules without bars), average rates of change over several pieces of a graph,
// functions with two or three rules and open or closed ends, step functions (floor and ceiling, prices for each started hour), and moves,
// reflections and stretches of the V. Lesson 5.3 has no chapters in the owner's list: 5.3.1 is our own. Metric and US: 5.1.5.
// A V is an `Av` (text `aT`, value `vl`, worked steps `wA`, graph `vG`); a function in pieces is a list of `Pc` (`cT` the condition, `pT` one
// rule, `pG` the graph with its circles). Pictures: no new kind; `quad4` with `crv`, `pts` (closed) and `opn` (open), `plane`, `rtab`. ====
import { type GkChapter, int, pick, type Rnd } from "../gk";
import type { IntroPart, Level, Question } from "../course";
import type { CountPic } from "../../render/art-count";
import { cm, form, type Gen, half, I, M, makers, nb, NB, nrm, nu, nv, pickQ, piece, Q6, type R, type RC, re, retry, rf, some, sq, sT as ivT, T, type TCand, txt, u, X, Z, z } from "./shared";
import { pt, tab, uneven } from "../g8/t02";
import { cq, diff } from "../g8/t03";
import { picQ } from "../g7/t02";

type Ex = Partial<Question>;
type XY = [number, number];
type Pic = { t: string; pic: CountPic };
const abs = Math.abs, isI = Number.isInteger, i1 = (n: number): R => [n, 1], r3 = (n: number) => Math.round(n * 1000) / 1000 + 0;
/** a whole number as the answer */
const iQ = (r: Rnd, l: Level, q: string, v: number, c: [number, string][], w: string, ex?: Ex) => sq(r, l, q, i1(v), c.filter(([n]) => isI(n) && abs(n) < 5000).map(([n, t]): RC => [i1(n + 0), t]), w, "i", ex ? { ex } : {});
const ge = (v: string, k: number, up = true) => nb(`${v} ${up ? "≥" : "≤"} ${Z(k)}`), ALL = "All real numbers";
const pm = (k: number) => `${k < 0 ? M : "+"} ${abs(k)}`, sd = (k: number) => (k ? ` ${pm(k)}` : "");
/** a piece of a number line between two ends */
const bt = (v: string, a: number, b: number, ao = false, bo = false) => nb(ivT(v, [a <= b ? piece(i1(a), ao, i1(b), bo) : piece(i1(b), bo, i1(a), ao)]));
/** the texts and the names of the axes have the same length on both sides: a point as an answer, once each */
const ptQ = (r: Rnd, l: Level, q: string, a: XY, c: [XY, string][], w: string, ex: Ex = {}) => pickQ(r, l, q, pt(a), c.map(([p, t]): TCand => [pt([p[0] + 0, p[1] + 0]), t]), w, ex);

// ---- the function f(x) = a|x − h| + k ----
type Av = { a: R; h: number; k: number };
const av = (a: number | R, h: number, k: number): Av => ({ a: typeof a === "number" ? i1(a) : nrm(a), h: h + 0, k: k + 0 });
const cf = (a: R) => (nv(a) === 1 ? "" : nv(a) === -1 ? M : `${rf(a)}${a[1] > 1 ? NB : ""}`);
const bar = (h: number) => `|x${h ? ` ${pm(-h)}` : ""}|`;
/** −2|x + 1| + 3 */
const aB = (A: Av) => nb(`${cf(A.a)}${bar(A.h)}${sd(A.k)}`), aT = (A: Av, f = "f") => nb(`${f}(x) = ${aB(A)}`);
const vl = (A: Av, x: number) => nv(A.a) * abs(x - A.h) + A.k;
/** a·d + k worked out */
const wk = (a: R, d: number, k: number) => { const p = nv(a) * d, y = p + k; return nv(a) === 1 ? (k ? `${d}${sd(k)} = ${Z(y)}` : "") : `${rf(a)} ${X} ${d}${sd(k)} = ${k ? `${Z(p)}${sd(k)} = ` : ""}${Z(y)}`; };
const wA = (A: Av, x: number) => { const d = abs(x - A.h), s = `|${Z(x)}${A.h ? ` ${pm(-A.h)}` : ""}| = ${d}`, w = wk(A.a, d, A.k); return w ? `${s}, and ${w}` : s; };
type Bad = [Av, string][];
/** four functions as answers; `bare`: only the part after "f(x) =", short enough for two columns under a picture */
const aQ = (r: Rnd, l: Level, q: string, A: Av, c: Bad, w: string, ex: Ex = {}, f = "f", bare = false) => { const t = (B: Av) => (bare ? aB(B) : aT(B, f)); return pickQ(r, l, q, t(A), c.filter(([B]) => B.a[0] && B.a[1]).map(([B, s]): TCand => [t(B), s]), w, ex); };

// ---- graphs ----
/** the part of y = mx + b between x = lo and x = hi that lies in the picture */
const sgm = (m: number, b: number, lo: number, hi: number, X0: number, Y0: number): XY[] | undefined => {
  const EX = X0 + 0.35, EY = Y0 + 0.35; let p = Math.max(lo, -EX), q = Math.min(hi, EX); if (!m) { if (abs(b) > EY) return undefined; } else { const s = [(-EY - b) / m, (EY - b) / m].sort((c, d) => c - d); p = Math.max(p, s[0]); q = Math.min(q, s[1]); }
  return q - p < 0.3 ? undefined : [[r3(p), r3(m * p + b)], [r3(q), r3(m * q + b)]];
};
/** the V, from x = lo to x = hi */
const vC = (A: Av, X0: number, Y0: number, lo = -99, hi = 99): XY[][] | undefined => { const a = nv(A.a), L = sgm(-a, a * A.h + A.k, lo, A.h, X0, Y0), Rr = sgm(a, -a * A.h + A.k, A.h, hi, X0, Y0); return L && Rr && abs(A.h) <= X0 && abs(A.k) <= Y0 ? [[L[0], [A.h, A.k], Rr[1]]] : undefined; };
/** a V as an answer: its name tells the corner and a second point of the grid; undefined if one of them is not in the picture */
const vG = (A: Av, X0 = 4, Y0 = 4): Pic | undefined => {
  const c = vC(A, X0, Y0), d = A.a[1], q = [1, -1].map((s): XY => [A.h + s * d, A.k + A.a[0]]).filter(([x, y]) => abs(x) <= X0 && abs(y) <= Y0)[0];
  return c && q && Y0 - Math.sign(nv(A.a)) * A.k >= 2 ? { t: `V that opens ${nv(A.a) > 0 ? "up" : "down"}, corner at ${pt([A.h, A.k])}, through ${pt(q)}`, pic: cq(c, X0, Y0, { sm: true }) } : undefined;
};
const vQ = (r: Rnd, l: Level, q: string, A: Av, c: Bad, w: string) => { const a = vG(A), o = c.flatMap(([B, t]): [Pic, string][] => { const g = vG(B); return g ? [[g, t]] : []; }); return a ? picQ(r, l, q, a, o, w) : undefined; };
/** a V beside a question, with room for its corner and both arms */
const vB = (r: Rnd, al: (number | R)[] = [1, -1], X0 = 5, Y0 = 3) => re(() => { const A = av(pick(r, al), z(r, 1, 3), 0), k = z(r, 1, 2), B = { ...A, k }, c = vC(B, X0, Y0); return c && -k * nv(A.a) > 0 && abs(A.h) !== abs(k) ? { A: B, pic: cq(c, X0, Y0) } : undefined; });

// ---- functions in pieces ----
type Pc = { m: R; b: number; lo?: number; lc?: boolean; hi?: number; hc?: boolean };
const lin = (p: Pc) => txt([T(p.m, "x"), T(p.b)]), yv = (p: Pc, x: number) => nv(p.m) * x + p.b, inP = (p: Pc, x: number) => (p.lo === undefined || x > p.lo || (x === p.lo && !!p.lc)) && (p.hi === undefined || x < p.hi || (x === p.hi && !!p.hc));
const cT = (p: Pc) => (p.lo === undefined ? `x ${p.hc ? "≤" : "<"} ${Z(p.hi!)}` : p.hi === undefined ? `x ${p.lc ? "≥" : ">"} ${Z(p.lo)}` : `${Z(p.lo)} ${p.lc ? "≤" : "<"} x ${p.hc ? "≤" : "<"} ${Z(p.hi)}`);
const pT = (p: Pc) => nb(`f(x) = ${lin(p)} for ${cT(p)}`), rules = (l: Pc[]) => l.map((p) => `\n${pT(p)}`).join(""), said = (l: Pc[]) => (l.length > 2 ? l.map((p, i) => nb(`${i ? "" : "f(x) = "}${lin(p)} for ${cT(p)}`)).join("; ") : l.map(pT).join(" and "));
const fv = (l: Pc[], x: number) => yv(l.find((p) => inP(p, x))!, x);
/** pieces that meet at the places `c`; `own[i]`: the end at c[i] belongs to the piece on the right */
const mkP = (c: number[], own: boolean[], f: [R | number, number][]): Pc[] => f.map(([m, b], i) => ({ m: typeof m === "number" ? i1(m) : m, b: b + 0, ...(i ? { lo: c[i - 1], lc: own[i - 1] } : {}), ...(i < c.length ? { hi: c[i], hc: !own[i] } : {}) }));
const pG = (l: Pc[], X0: number, Y0: number, sm = false): Pic | undefined => {
  const crv: XY[][] = [], pts: [number, number, string][] = [], opn: XY[] = [], w: string[] = [];
  for (const p of l) {
    const s = sgm(nv(p.m), p.b, p.lo ?? -99, p.hi ?? 99, X0, Y0); if (!s || s[1][0] - s[0][0] < 0.9) return undefined; crv.push(s);
    const e = ([[p.lo, p.lc], [p.hi, p.hc]] as [number | undefined, boolean][]).flatMap(([x, c]) => (x === undefined ? [] : [[x, yv(p, x), c] as [number, number, boolean]])); if (e.some(([, y]) => abs(y) > Y0 || !isI(y))) return undefined;
    for (const [x, y, c] of e) if (c) pts.push([x, y, ""]); else opn.push([x, y]);
    const E = e.map(([x, y, c]) => `${c ? "closed" : "open"} circle at ${pt([x, y])}`), d = p.m[1];
    if (e.length > 1) w.push(`line from the ${E[0]} to the ${E[1]}`); else { const [x, y] = e[0], n: XY = p.lo === undefined ? [x - d, y - p.m[0]] : [x + d, y + p.m[0]]; if (abs(n[0]) > X0 || abs(n[1]) > Y0) return undefined; w.push(`line through ${pt(n)} that ends at the ${E[0]}`); }
  }
  // an open end that lies on a closed one is covered
  const op = opn.filter(([x, y]) => !pts.some((p) => p[0] === x && p[1] === y)), t = w.join("; "); return { t: t[0].toUpperCase() + t.slice(1), pic: cq(crv, X0, Y0, { pts, ...(op.length ? { opn: op } : {}), ...(sm ? { sm: true } : {}) }) };
};
const pQ = (r: Rnd, l: Level, q: string, a: Pc[], c: [Pc[], string][], w: string) => { const g = pG(a, 3, 3, true), o = c.flatMap(([p, t]): [Pic, string][] => { const k = pG(p, 3, 3, true); return k ? [[k, t]] : []; }); return g ? picQ(r, l, q, g, o, w) : undefined; };
const HS: R[] = [[1, 1], [-1, 1], [2, 1], [-2, 1], [1, 2], [-1, 2]];
/** a line through (x, y) with the slope m, as [m, b] */
const thr = (m: R, x: number, y: number): [R, number] => [m, y - nv(m) * x + 0];

// ======================= 5.1.1 graph a simple absolute value function =======================
const gsa: Gen[] = [
  retry((r, l) => {
    const n = z(r, 1, 3), v = half(r), A = v ? av(1, 0, n) : av(1, n, 0), dir = v ? (n > 0 ? "up" : "down") : n > 0 ? "right" : "left";
    return vQ(r, l, form(r, `Which graph shows ${aT(A)}?`, `Which picture is the graph of ${aT(A)}?`), A, v
      ? [[av(1, 0, -n), `${n > 0 ? "+" : M}${abs(n)} after the bars moves the V ${n > 0 ? "up" : "down"}.`], [av(1, n, 0), "The number stands after the bars, so the V moves up or down."], [av(1, -n, 0), "The number stands after the bars, so the V moves up or down."], [av(-1, 0, n), "There is no minus sign in front of the bars, so the V opens up."]]
      : [[av(1, -n, 0), `The corner is where the part between the bars is 0: at x = ${Z(n)}.`], [av(1, 0, n), "The number stands between the bars, so the V moves left or right."], [av(1, 0, -n), "The number stands between the bars, so the V moves left or right."], [av(-1, n, 0), "There is no minus sign in front of the bars, so the V opens up."]], `The V of |x| moves ${abs(n)} ${dir}, so its corner is ${pt([A.h, A.k])}.`);
  }),
  retry((r, l) => {
    const a = z(r, 2, 9), k = half(r) ? 0 : z(r, 1, 15), x = -int(r, 2, 12), A = av(a, 0, k), y = vl(A, x), on = ([p, q]: XY) => vl(A, p) === q;
    return ptQ(r, l, form(r, `Which point lies on the graph of ${aT(A)}?`, `The graph of ${aT(A)} goes through one of these points. Which one?`), [x, y], ([[[x, a * x + k], `The bars make ${Z(x)} positive: |${Z(x)}| = ${-x}.`], [[x, -x + a + k], `Multiply |${Z(x)}| by ${Z(a)}, do not add it.`], [[y, x], "x and y are switched: x comes first."], [[x, a * -x - k], `Watch the sign of the ${abs(k)}.`], [[-x, a * x + k], `For x = ${-x}, put in |${-x}| = ${-x}.`]] as [XY, string][]).filter(([p]) => !on(p)), `${wA(A, x)}.`);
  }),
  retry((r, l) => {
    const a = pick(r, [1, -1, 2, -2, 3, -3]), k = -Math.sign(a) * int(r, 1, 3), A = av(a, 0, k), c = vC(A, 5, 3); if (!c || (abs(a) === 3 && abs(k) < 2)) return undefined;
    return aQ(r, l, form(r, `Which rule for f(x) has this graph?`, `This is the graph of f. What is f(x)?`), A, [[av(-a, 0, k), `The V opens ${a > 0 ? "up" : "down"}, so the number in front of the bars is ${a > 0 ? "positive" : "negative"}.`], [av(a, 0, -k), `The corner is at ${pt([0, k])}.`], [av(a, k, 0), "The corner is on the y-axis, so nothing is added between the bars."], [av(a, -k, 0), "The corner is on the y-axis, so nothing is added between the bars."], [av(Math.sign(a) * (abs(a) === 1 ? 2 : 1), 0, k), `One step to the right of the corner, the graph is ${abs(a)} ${a > 0 ? "higher" : "lower"}.`]], `The corner is ${pt([0, k])}, and one step to the right the graph is ${abs(a)} ${a > 0 ? "higher" : "lower"}.`, { pic: cq(c) }, "f", true);
  }),
  retry((r, l) => {
    const a = z(r, 2, 12), k = z(r, 1, 25), x = -int(r, 2, 9), y = a * -x + k; if (!y) return undefined;
    return iQ(r, l, form(r, `The graph of ${nb(`f(x) = a|x|${sd(k)}`)} goes through ${pt([x, y])}. What is a?`, `${pt([x, y])} is a point of the graph of ${nb(`f(x) = a|x|${sd(k)}`)}. Find a.`), a, [[-a, `|${Z(x)}| is ${-x}, a positive number.`], [(y + k) / -x, `First ${k > 0 ? "subtract" : "add"} ${abs(k)} on both sides.`], [y / -x, `The ${abs(k)} is missing.`], [y - k, `Then divide by ${-x}, too.`], [y - k + x, `Divide by ${-x}, do not subtract it.`]], `${Z(y)} = ${-x}a${sd(k)}, so ${-x}a = ${Z(y - k)}.`);
  }),
  retry((r, l) => {
    const a = pick(r, [[2, 1], [-2, 1], [3, 1], [-3, 1], [1, 2], [-1, 2]] as R[]), s = Math.sign(a[0]), k = -s * int(r, 1, 3), A = av(a, 0, k), iv: R = [s * a[1], abs(a[0])], hi = `From the corner, one step to the side changes f(x) by ${rf([abs(a[0]), a[1]])}.`;
    return vQ(r, l, form(r, `Which graph shows ${aT(A)}?`, `Which of these is the graph of ${aT(A)}?`), A, [[av(iv, 0, k), hi], [av(s, 0, k), hi], [av([-a[0], a[1]], 0, k), `The number in front of the bars is ${s > 0 ? "positive" : "negative"}, so the V opens ${s > 0 ? "up" : "down"}.`], [av([-a[0], a[1]], 0, -k), `For x = 0, f(x) is ${Z(k)}, and the V opens ${s > 0 ? "up" : "down"}.`], [av(a, k, 0), `For x = 0, f(x) is ${Z(k)}. The corner is on the y-axis.`]], `The corner is ${pt([0, k])}, and ${a[1] > 1 ? "two steps" : "one step"} to the side the graph is ${abs(a[0])} ${s > 0 ? "higher" : "lower"}.`);
  }),
  retry((r, l) => {
    const a = int(r, 2, 9), t = int(r, 2, 12), s = half(r) ? 1 : -1, k = -s * a * t, A = av(s * a, 0, k), v = t * abs(k); if (t === 2 && a === 2) return undefined;
    return nu(r, l, form(r, `The graph of ${aT(A)} and the x-axis enclose a triangle. What is its area?`, `What is the area of the triangle between the graph of ${aT(A)} and the x-axis?`), v, [[2 * v, "Take half of base times height."], [v / 2, `The base goes from ${Z(-t)} to ${t}: it is ${2 * t} long.`], [2 * t + abs(k), "Multiply base and height, do not add them."], [2 * t * a, `The height is ${abs(k)}: the distance of the corner from the x-axis.`], [abs(k) * a, `The base ends where f(x) = 0: at x = ${Z(-t)} and x = ${t}.`]], `f(x) = 0 for x = ${Z(-t)} and x = ${t}, so the base is ${2 * t}. The height is ${abs(k)}, and half of ${2 * t} ${X} ${cm(abs(k))} is ${cm(v)}.`);
  }),
];

// ======================= 5.1.2 complete a function table: absolute value functions =======================
const mis = (l: number[], i: number) => l.map((v, j) => (j === i ? "?" : v)) as (number | "?")[];
const TQ = (r: Rnd, e: string) => form(r, `Table of ${e}: which number is missing?`, `Table of ${e}: find the missing number.`);
/** slips of one value */
const vS = (A: Av, x: number): [number, string][] => { const a = nv(A.a), d = x - A.h; return [[a * d + A.k, d < 0 ? `The bars make ${Z(d)} positive: |${Z(d)}| = ${-d}.` : ""], [a * abs(x + A.h) + A.k, `Watch the sign of the ${abs(A.h)} between the bars.`], [a * abs(d) - A.k, `Watch the sign of the ${abs(A.k)}.`], [a * abs(d), `The ${abs(A.k)} after the bars is missing.`], [-a * abs(d) + A.k, `Watch the signs: ${rf(A.a)} ${X} ${abs(d)} = ${Z(a * abs(d))}.`], [abs(a * abs(d) + A.k), "Only the part between the bars turns positive, not the whole result."]].filter(([v, t]) => t && v !== vl(A, x)) as [number, string][]; };
const tba: Gen[] = [
  retry((r, l) => { const A = av(1, z(r, 1, 9), z(r, 1, 14)), xs = uneven(r, 4, -8, 9), i = int(r, 0, 3), x = xs[i], ys = xs.map((v) => vl(A, v)); if (x >= A.h) return undefined; return iQ(r, l, TQ(r, aT(A)), ys[i], vS(A, x).filter(([, t]) => !t.includes(X)), `${wA(A, x)}.`, { pic: tab(xs, mis(ys, i), ["x", "f(x)"]) }); }),
  retry((r, l) => { const A = av(z(r, 2, 7), 0, z(r, 1, 18)), xs = uneven(r, 4, -9, 9), i = int(r, 0, 3), x = xs[i], ys = xs.map((v) => vl(A, v)); if (x >= 0 || xs[3] < 0) return undefined; return iQ(r, l, TQ(r, aT(A, "g")), ys[i], vS(A, x).filter(([, t]) => !t.includes("between the bars.")), `${wA(A, x)}.`, { pic: tab(xs, mis(ys, i), ["x", "g(x)"]) }); }),
  retry((r, l) => {
    const A = av(pick(r, [1, 2, 3, 4, -1, -2, -3]), z(r, 1, 8), z(r, 1, 12)), xs = uneven(r, 4, -9, 9), ys = xs.map((v) => vl(A, v)), i = int(r, 0, 1), j = int(r, 2, 3), a = nv(A.a); if (xs[i] >= A.h || xs[j] <= A.h) return undefined;
    const o = (p: number, q: number) => nb(`p = ${Z(p)}, q = ${Z(q)}`), nob = (x: number) => a * (x - A.h) + A.k, sw = (x: number) => a * abs(x + A.h) + A.k, neg = (x: number) => a * abs(x - A.h) - A.k, y: XY = [ys[i], ys[j]];
    return pickQ(r, l, form(r, `Find p and q in the table for ${aT(A)}.`, `The table belongs to ${aT(A)}. What are ${nb("p and q")}?`), o(...y), [[o(nob(xs[i]), y[1]), `The bars make ${Z(xs[i] - A.h)} positive, so p is ${Z(y[0])}.`], [o(sw(xs[i]), sw(xs[j])), `Watch the sign of the ${abs(A.h)} between the bars.`], [o(neg(xs[i]), neg(xs[j])), `Watch the sign of the ${abs(A.k)}.`], [o(y[1], y[0]), `p belongs to x = ${Z(xs[i])}, and q to x = ${Z(xs[j])}.`]], `p: ${wA(A, xs[i])}. q: ${wA(A, xs[j])}.`, { pic: { kind: "rtab", heads: ["x", "f(x)"], rows: [xs.map(Z), ys.map((v, n) => (n === i ? "p" : n === j ? "q" : Z(v)))], xy: true } });
  }),
  retry((r, l) => { const A = av(-int(r, 2, 8), z(r, 2, 9), z(r, 5, 30)), xs = uneven(r, 4, -9, 9), i = int(r, 0, 3), x = xs[i], ys = xs.map((v) => vl(A, v)); if (x >= A.h || x > 0 || ys.some((v) => abs(v) > 120)) return undefined; return iQ(r, l, TQ(r, aT(A, "h")), ys[i], vS(A, x), `${wA(A, x)}.`, { pic: tab(xs, mis(ys, i), ["x", "h(x)"]) }); }),
  retry((r, l) => {
    const A = av(z(r, 2, 6), z(r, 1, 6), z(r, 1, 15)), xs = uneven(r, 4, -9, 12), i = int(r, 0, 3), x = xs[i], m = 2 * A.h - x, ys = xs.map((v) => vl(A, v)), a = nv(A.a), d = abs(x - A.h); if (d < 2 || x === 0 || m === 0 || (m > (i ? xs[i - 1] : -99) && m < (i < 3 ? xs[i + 1] : 99)) || (i === 0 && m < xs[1]) || (i === 3 && m > xs[2])) return undefined;
    return iQ(r, l, form(r, `${aT(A)}, and x goes up. Which x is missing?`, `x goes up, and ${aT(A)}. Find the missing x.`), x, [[m, `f(${Z(m)}) is ${Z(ys[i])}, too, but this x does not stand in the right order.`], [-x, `Watch the sign of the ${abs(A.h)} between the bars.`], [x < A.h ? -d : d, `That is x${sd(-A.h)}. Solve for x.`], [ys[i], "That is f(x), not x."], [A.h, "That is the x of the corner."]], `${a === 1 ? "" : Z(a)}|x${sd(-A.h)}|${sd(A.k)} = ${Z(ys[i])} gives |x${sd(-A.h)}| = ${d}, so x is ${Z(Math.min(x, m))} or ${Z(Math.max(x, m))}. Only ${Z(x)} fits the order.`, { pic: tab(mis(xs, i) as number[], ys, ["x", "f(x)"]) });
  }),
  retry((r, l) => {
    const a = z(r, 2, 6), h = z(r, 1, 6), k = z(r, 1, 12), A = av(a, h, k), xs = uneven(r, 4, -8, 9), ys = xs.map((v) => vl(A, v)); if (xs[1] >= h || xs[2] <= h) return undefined;
    const L = nb(`f(x) = ${txt([T(a, "x"), T(k - a * h)])}`), f = (B: Av) => xs.some((x) => vl(B, x) !== vl(A, x)), o: Bad = [[av(a, -h, k), `Test x = ${Z(xs[0])}: this rule gives ${Z(vl(av(a, -h, k), xs[0]))}.`], [av(-a, h, k), `Test x = ${Z(xs[0])}: this rule gives ${Z(vl(av(-a, h, k), xs[0]))}.`], [av(a, h, -k), `Test x = ${Z(xs[0])}: this rule gives ${Z(vl(av(a, h, -k), xs[0]))}.`]];
    return pickQ(r, l, form(r, "Which rule fits all pairs of the table?", "Test the rules. Which one belongs to this table?"), aT(A), [...o.filter(([B]) => f(B) && vl(B, xs[0]) !== ys[0]).map(([B, t]): TCand => [aT(B), t]), [L, `This line fits only on one side: for x = ${Z(xs[0])}, it gives ${Z(a * xs[0] + k - a * h)}.`]], `For x = ${Z(xs[0])}: ${wA(A, xs[0])}. The other pairs fit, too.`, { pic: tab(xs, ys, ["x", "f(x)"]) });
  }),
];

// ======================= 5.1.3 domain and range of absolute value functions: graphs =======================
const cor = (A: Av) => (nv(A.a) > 0 ? "lowest" : "highest"), wd = (A: Av) => (nv(A.a) > 0 ? "up" : "down");
/** a V that ends on both sides: from p to q */
const cutV = (r: Rnd, ok: (p: XY, q: XY, A: Av) => boolean, o: [boolean, boolean] = [false, false]) => re(() => {
  const A = av(pick(r, [1, -1, 2, -2]), int(r, -2, 2), int(r, -3, 3)), p = A.h - int(r, 1, 4), q = A.h + int(r, 1, 4), P: XY = [p, vl(A, p)], Q: XY = [q, vl(A, q)], c = vC(A, 5, 3, p, q); if (!c || abs(p) > 5 || abs(q) > 5 || abs(P[1]) > 3 || abs(Q[1]) > 3 || !ok(P, Q, A)) return undefined;
  const e = [P, Q].map((w, i) => [w, o[i]] as [XY, boolean]), op = e.filter(([, b]) => b).map(([w]) => w); return { A, P, Q, pic: cq(c, 5, 3, { pts: e.filter(([, b]) => !b).map(([w]) => [...w, ""]), ...(op.length ? { opn: op } : {}) }) };
});
const drg: Gen[] = [
  retry((r, l) => {
    const { A, pic } = vB(r, [1, -1, 2, -2]), up = nv(A.a) > 0, o = (a: string, b: string) => nb(`${a}, ${b}`);
    return pickQ(r, l, form(r, "The V goes on without end. Which x and y does it have?", "The arms never end. What are the domain and the range?"), o("All x", ge("y", A.k, up)), [[o("All x", ge("y", A.k, !up)), `The V opens ${wd(A)}, so the y-values go ${wd(A)} from ${Z(A.k)}.`], [o(ge("x", A.k, up), "all y"), "Domain and range are switched: every x has a point, but not every y."], [o(ge("x", A.h), ge("y", A.k, up)), `There are points on the left of x = ${Z(A.h)}, too.`], [o("All x", ge("y", A.h, up)), `${Z(A.h)} is the x of the corner. The range needs its y.`], [o("All x", "all y"), `No point is ${up ? "below" : "above"} y = ${Z(A.k)}.`]], `Every x has a point, and the ${cor(A)} point has y = ${Z(A.k)}.`, { pic });
  }),
  retry((r, l) => {
    const { A, P, Q, pic } = cutV(r, (p, q, a) => p[0] !== -q[0] && !(a.k === p[0])), ys = [P[1], Q[1], A.k], lo = Math.min(...ys), hi = Math.max(...ys);
    return pickQ(r, l, form(r, "This graph ends at both dots. What is its domain?", "The graph stops at the two dots. Which x does it have?"), bt("x", P[0], Q[0]), [[bt("x", lo, hi), "Those are the y-values. The domain needs the x-values."], [bt("x", -P[0], -Q[0]), "Watch the signs: read the x of both dots again."], [bt("x", A.h, Q[0]), `The graph starts at x = ${Z(P[0])}, not at its corner.`], [bt("x", P[0], A.h), `The graph goes on after its corner, up to x = ${Z(Q[0])}.`], [ALL, "The graph ends at the dots, so other x-values have no point."]], `The left dot has x = ${Z(P[0])}, and the right one has x = ${Z(Q[0])}.`, { pic });
  }),
  retry((r, l) => {
    const s = half(r) ? 1 : -1, k = z(r, 1, 2), h = z(r, 1, 3), A = av(s * pick(r, [1, 2]), h, k); if (h === k) return undefined; const a = nv(A.a), up = s > 0, bad = (B: Av) => B.k !== k || nv(B.a) * s < 0;
    return vQ(r, l, form(r, `Which graph has the range ${ge("y", k, up)}?`, `The range of a function is ${ge("y", k, up)}. Which graph fits?`), A, ([[av(-a, h, k), `This V opens ${up ? "down" : "up"}, so its range is ${ge("y", k, !up)}.`], [av(a, k, h), `The corner has y = ${Z(h)} here. ${Z(k)} is its x.`], [av(a, h, -k), `The corner has y = ${Z(-k)} here.`], [av(-a, h, -k), `This V opens ${up ? "down" : "up"}, and its corner has y = ${Z(-k)}.`]] as Bad).filter(([B]) => bad(B)), `The ${cor(A)} point must have y = ${Z(k)}, and the V must open ${wd(A)}.`);
  }),
  retry((r, l) => {
    const { A, P, Q, pic } = cutV(r, (p, q) => abs(p[1] - q[1]) > 1), ys = [P[1], Q[1]], far = nv(A.a) > 0 ? Math.max(...ys) : Math.min(...ys), nr = nv(A.a) > 0 ? Math.min(...ys) : Math.max(...ys);
    return pickQ(r, l, form(r, "This graph ends at both dots. What is its range?", "The graph stops at the two dots. Which y does it have?"), bt("y", A.k, far), [[bt("y", P[1], Q[1]), `The corner lies ${nv(A.a) > 0 ? "lower" : "higher"} than both dots: y = ${Z(A.k)}.`], [bt("y", P[0], Q[0]), "Those are the x-values, the domain."], [bt("y", A.k, nr), `One dot lies ${nv(A.a) > 0 ? "higher" : "lower"}: y = ${Z(far)}.`], [ge("y", A.k, nv(A.a) > 0), `The graph ends at y = ${Z(far)}. It does not go on without end.`]], `The corner has y = ${Z(A.k)}, and the dot farthest from it has y = ${Z(far)}.`, { pic });
  }),
  retry((r, l) => {
    const L = half(r), { A, P, Q, pic } = cutV(r, (p, q, a) => (L ? abs(p[1] - a.k) - abs(q[1] - a.k) : abs(q[1] - a.k) - abs(p[1] - a.k)) > 0, [L, !L]), E = L ? P : Q, dom = r() < 0.3, a: [string, number, number, boolean, boolean] = dom ? ["x", P[0], Q[0], L, !L] : ["y", A.k, E[1], false, true], [v, p, q, ao, bo] = a, C = "An open circle leaves its point out, a dot belongs to the graph.";
    return pickQ(r, l, form(r, `One end of the graph is open. What is its ${dom ? "domain" : "range"}?`, `Look at the open circle. What is the ${dom ? "domain" : "range"} of f?`), bt(...a), [[bt(v, p, q), C], [bt(v, p, q, bo, ao), dom ? C : `The corner belongs to the graph, but the end at y = ${Z(E[1])} does not.`], [bt(v, p, q, true, true), dom ? C : "The corner belongs to the graph, so its y counts."], [dom ? bt("x", A.k, E[1], false, true) : bt("y", P[0], Q[0], L, !L), `Those are the ${dom ? "y" : "x"}-values.`], ...(dom ? [] : [[bt("y", P[1], Q[1], L, !L), `The corner is the ${cor(A)} point: y = ${Z(A.k)}.`] as TCand])], dom ? `The ends have x = ${Z(P[0])} and x = ${Z(Q[0])}, and the end at x = ${Z(E[0])} is open.` : `The corner has y = ${Z(A.k)}. The open end has y = ${Z(E[1])}, and this value is not reached.`, { pic });
  }),
  retry((r, l) => {
    const { A, pic } = vB(r), c = z(r, 2, 9), d = z(r, 2, 15), v = c * A.k + d, up = nv(A.a) * c > 0, E = nb(`g(x) = ${Z(c)}f(x)${sd(d)}`); if (!v) return undefined;
    return pickQ(r, l, form(r, `This is f. What is the range of ${E}?`, `You see f. Which values does ${E} have?`), ge("y", v, up), [[ge("y", v, !up), c < 0 ? `Multiplying by ${Z(c)} turns the V around.` : `The V still opens ${up ? "up" : "down"}.`], [ge("y", c * (A.k + d), up), `First multiply by ${Z(c)}, and then ${d > 0 ? "add" : "subtract"} ${abs(d)}.`], [ge("y", c * A.k, up), `${d > 0 ? "Add" : "Subtract"} ${abs(d)} at the end, too.`], [ge("y", A.k, nv(A.a) > 0), "That is the range of f. Each value still changes."], [ge("y", c * A.h + d, up), `${Z(A.h)} is the x of the corner. The range needs its y.`]], `The corner of f has y = ${Z(A.k)}: ${Z(c)} ${X} ${A.k < 0 ? `(${Z(A.k)})` : A.k}${sd(d)} = ${Z(v)}. The V of g opens ${up ? "up" : "down"}.`, { pic });
  }),
];

// ======================= 5.1.4 domain and range of absolute value functions: equations =======================
const dre: Gen[] = [
  retry((r, l) => { const h = z(r, 2, 19), k = z(r, 2, 19), A = av(1, h, k); if (abs(h) === abs(k)) return undefined; return pickQ(r, l, form(r, `What is the range of ${aT(A)}?`, `Which values can ${aT(A)} have?`), ge("y", k), [[ge("y", k, false), "The part between the bars is never negative, so the values go up."], [ge("y", h), `${Z(h)} is the x of the corner. The range starts at its y.`], [ge("y", 0), `Between the bars, 0 is the least value, but then comes ${k > 0 ? "+" : M}${abs(k)}.`], [ge("y", -k), `Watch the sign of the ${abs(k)}.`], [ALL, "The part between the bars is never negative, so some values are left out."]], `|x${sd(-h)}| is at least 0, so f(x) is at least ${Z(k)}.`); }),
  retry((r, l) => {
    const a = z(r, 2, 9), h = z(r, 2, 15), k = z(r, 2, 25), up = a > 0, o = (w: boolean, y: number, x: number) => nb(`${w ? "Least" : "Greatest"} value ${Z(y)}, at x = ${Z(x)}`); if (abs(h) === abs(k)) return undefined;
    return pickQ(r, l, form(r, `Where does ${aT(av(a, h, k))} turn around?`, `Which least or greatest value does ${aT(av(a, h, k))} have?`), o(up, k, h), [[o(!up, k, h), `The number in front of the bars is ${up ? "positive" : "negative"}, so the V opens ${up ? "up" : "down"}.`], [o(up, k, -h), `x${sd(-h)} is 0 for x = ${Z(h)}.`], [o(up, h, k), "x and the value are switched."], [o(up, -k, h), `Watch the sign of the ${abs(k)}.`]], `The part between the bars is 0 for x = ${Z(h)}. For every other x, ${Z(a)}|x${sd(-h)}| is ${up ? "positive" : "negative"}.`);
  }),
  retry((r, l) => {
    const s = half(r) ? 1 : -1, a = s * int(r, 2, 9), k = z(r, 2, 14), h = z(r, 2, 14), A = av(a, h, k); if (abs(h) === abs(k)) return undefined;
    return aQ(r, l, form(r, `Which function has the range ${ge("y", k, s > 0)}?`, `The range is ${ge("y", k, s > 0)}, and the domain is all real numbers. Which function fits?`), A, [[av(-a, h, k), `The number in front of the bars is ${s > 0 ? "negative" : "positive"}, so the range is ${ge("y", k, s < 0)}.`], [av(a, k, h), `${Z(k)} is the x of the corner here. The range is ${ge("y", h, s > 0)}.`], [av(a, h, -k), `The range is ${ge("y", -k, s > 0)} here.`], [av(a, -k, h), `The range is ${ge("y", h, s > 0)} here: the number after the bars counts.`]], `The number after the bars is ${Z(k)}, and the one in front of them is ${s > 0 ? "positive" : "negative"}.`);
  }),
  retry((r, l) => {
    const A = av(z(r, 2, 7), z(r, 1, 8), z(r, 1, 20)), p = A.h - int(r, 1, 9), q = A.h + int(r, 1, 9), y = [vl(A, p), vl(A, q)], up = nv(A.a) > 0, far = up ? Math.max(...y) : Math.min(...y), nr = up ? Math.min(...y) : Math.max(...y), xf = far === y[0] ? p : q; if (far === nr) return undefined;
    return pickQ(r, l, form(r, `${aT(A)} for ${bt("x", p, q)}. What is the range?`, `The domain of ${aT(A)} is ${bt("x", p, q)}. Which y-values are possible?`), bt("y", A.k, far), [[bt("y", far, nr), `The corner at x = ${Z(A.h)} is in the domain, and its value is ${Z(A.k)}.`], [bt("y", p, q), "Those are the x-values, the domain."], [bt("y", A.k, nr), `At the other end, the value is ${Z(far)}.`], [ge("y", A.k, up), `The domain ends at ${Z(p)} and ${Z(q)}, so the range has two ends, too.`]], `The corner has the value ${Z(A.k)}. The end farther away is x = ${Z(xf)}: ${wA(A, xf)}.`);
  }),
  retry((r, l) => {
    const a = z(r, 2, 8), s = Math.sign(a), h = z(r, 2, 12), k = z(r, 4, 25), A = av(a, h, k), v = k - s * int(r, 1, 5), c = [k, k + s * int(r, 1, 4), k + s * int(r, 5, 20), k + s * int(r, 21, 40)];
    return pickQ(r, l, form(r, `Which number is not in the range of ${aT(A)}?`, `${aT(A)} never has one of these values. Which one?`), Z(v), some(r, c, 3).map((n): TCand => [Z(n), n === k ? `That is the value at the corner, x = ${Z(h)}.` : `The ${s > 0 ? "least" : "greatest"} value is ${Z(k)}, and f(x) takes every number ${s > 0 ? "above" : "below"} it.`]), `The range is ${ge("y", k, s > 0)}, and ${Z(v)} is ${s > 0 ? "less" : "greater"} than ${Z(k)}.`);
  }),
  retry((r, l) => {
    const c = z(r, 2, 9), up = c > 0, h = z(r, 1, 9), k = z(r, 1, 15), d = int(r, 2, 7), p = h - d, y = c * d + k; if (!p || !y) return undefined;
    return iQ(r, l, form(r, `${nb(`f(x) = a|x${sd(-h)}| + b`)} has the range ${ge("y", k, up)}, and ${nb(`f(${Z(p)}) = ${Z(y)}`)}. What is a?`, `The range of ${nb(`f(x) = a|x${sd(-h)}| + b`)} is ${ge("y", k, up)}. Its graph goes through ${pt([p, y])}. Find a.`), c, [[-c, `|${Z(-d)}| is ${d}, a positive number.`], [(y + k) / d, `b is ${Z(k)}. ${k > 0 ? "Subtract" : "Add"} ${abs(k)}.`], [y / d, `b is ${Z(k)}, so it is not 0.`], [y - k, `Then divide by ${d}, too.`], [k, "That is b, the end of the range."]], `The range ends at b = ${Z(k)}. Then ${d}a${sd(k)} = ${Z(y)}, so ${d}a = ${Z(y - k)}.`);
  }),
];

// ======================= 5.1.5 find the rate of change from a line graph (Metric and US) =======================
/** a value over time: the name for a sentence, the units of both axes, the values one space can stand for */
const TH = () => [
  { n: "Water in a tank", x: "hour", X: "hours", y: u("liters", "gallons"), s: u([20, 50, 100], [5, 10, 25]) },
  { n: "A hiker's height", x: "hour", X: "hours", y: u("meters", "feet"), s: u([50, 100, 200], [150, 250, 500]) },
  { n: "A trip from home", x: "hour", X: "hours", y: u("kilometers", "miles"), s: u([20, 30, 40], [10, 15, 25]) },
  { n: "Sand on a truck", x: "minute", X: "minutes", y: u("kilograms", "pounds"), s: u([100, 200], [250, 500]) },
  { n: "Fans in a hall", x: "minute", X: "minutes", y: "fans", s: [10, 20, 40, 60] },
  { n: "Money saved", x: "week", X: "weeks", y: "dollars", s: [10, 20, 50, 100] }];
/** five points of a story with four pieces, none of them flat; every rate is a whole number */
const LG = (r: Rnd, ok: (p: XY[]) => boolean = () => true) => re(() => {
  const c = pick(r, TH()), sy = pick(r, c.s), t = [0, ...diff(r, 3, 1, 7).sort((a, b) => a - b), 8], v = t.map(() => int(r, 0, 6)), p = t.map((x, i): XY => [x, v[i] * sy]); if (p.slice(1).some((q, i) => q[1] === p[i][1] || !isI(rt(p[i], q))) || Math.max(...v) < 5 || !ok(p)) return undefined;
  return { c, p, pic: { kind: "plane", x: 8, y: 6, ...(sy > 1 ? { sy } : {}), lns: [{ p }], xl: c.X, yl: c.y } as CountPic };
});
const rt = (a: XY, b: XY) => (b[1] - a[1]) / (b[0] - a[0]);
/** (70 − 10) ÷ 4 with its words */
const wR = (a: XY, b: XY) => `The value goes from ${cm(a[1])} to ${cm(b[1])}, and the time from ${a[0]} to ${b[0]}: ${Z(b[1] - a[1])} ${"÷"} ${b[0] - a[0]} = ${Z(rt(a, b))}.`;
const from = (x: string, a: number, b: number) => nb(`${x} ${a} to ${b}`), Cap = (t: string) => t[0].toUpperCase() + t.slice(1);
const rS = (a: XY, b: XY): [number, string][] => { const d = b[1] - a[1], t = b[0] - a[0], v = d / t; return [[-v, `The line goes ${d > 0 ? "up, so the rate is positive" : "down, so the rate is negative"}.`], [d, `That is the whole change. Divide by the time, ${t}.`], [b[1] / b[0], `Use both points: subtract the value and the time at the start.`], [d / b[0], `The time starts at ${a[0]}, so it is ${t}, not ${b[0]}.`], [a[1] / t, `Divide the change, ${Z(d)}, not the value at the start.`]]; };
const rcl: Gen[] = [
  retry((r, l) => { const { c, p, pic } = LG(r), i = int(r, 0, 3), a = p[i], b = p[i + 1]; if (b[0] - a[0] < 2) return undefined; return iQ(r, l, form(r, `${c.n}: rate of change from ${from(c.x, a[0], b[0])}?`, `${c.n}: change per ${c.x} from ${from(c.x, a[0], b[0])}?`), rt(a, b), rS(a, b), wR(a, b), { pic }); }),
  retry((r, l) => {
    const up = half(r), { c, p, pic } = LG(r, (q) => { const v = q.slice(1).map((b, i) => (up ? 1 : -1) * rt(q[i], b)), m = Math.max(...v), d = q.slice(1).map((b, i) => (up ? 1 : -1) * (b[1] - q[i][1])); return v.filter((x) => x > 0).length > 1 && v.filter((x) => x === m).length === 1 && Math.max(...d) > d[v.indexOf(m)]; });
    const v = p.slice(1).map((b, i) => rt(p[i], b)), m = up ? Math.max(...v) : Math.min(...v), i = v.indexOf(m), o = v.map((_, j) => `From ${from(c.x, p[j][0], p[j + 1][0])}`), w = up ? "rise" : "fall", big = v.map((_, j) => abs(p[j + 1][1] - p[j][1]));
    return pickQ(r, l, form(r, `${c.n}: when does the graph ${w} the fastest?`, `${c.n}: where is the way ${up ? "up" : "down"} the steepest?`), o[i], o.map((t, j): TCand => [t, v[j] * m < 0 ? `The graph ${up ? "falls" : "rises"} there.` : big[j] > big[i] ? `The change is larger there, but it takes more time: ${Z(v[j])} per ${c.x}.` : `The rate is only ${Z(v[j])} per ${c.x} there.`]).filter((_, j) => j !== i), `The rate is ${Z(m)} per ${c.x} there.`, { pic });
  }),
  retry((r, l) => {
    const { c, p, pic } = LG(r), i = int(r, 0, 2), j = int(r, i + 2, 4), a = p[i], b = p[j], v = rt(a, b), parts = p.slice(i + 1, j + 1).map((q, k) => rt(p[i + k], q)), up = parts.some((x) => x > 0) && parts.some((x) => x < 0), mean = parts.reduce((x, y) => x + y, 0) / parts.length; if (!up || !v || !isI(v) || mean === v) return undefined;
    return iQ(r, l, form(r, `${c.n}: average rate of change from ${from(c.x, a[0], b[0])}?`, `${c.n}: average change per ${c.x} from ${from(c.x, a[0], b[0])}?`), v, [[mean, "The parts take different times, so their rates have no simple average."], [parts[0], "That is the rate of the first part only."], [parts[parts.length - 1], "That is the rate of the last part only."], ...rS(a, b).map(([n, t]): [number, string] => [n, n === -v ? `Subtract the start from the end: ${Z(b[1] - a[1])}.` : t])], `Only the start and the end count. ${wR(a, b)}`, { pic });
  }),
  retry((r, l) => {
    const a = pick(r, [1, -1, 2, -2]), A = av(a, int(r, -2, 2), int(r, -3, 3)), c = vC(A, 5, 3), p = A.h - int(r, 1, 5), q = A.h + int(r, 1, 5), y = [vl(A, p), vl(A, q)], v = nrm([y[1] - y[0], q - p]); if (!c || abs(p) > 5 || abs(q) > 5 || y.some((n) => abs(n) > 3) || !v[0] || abs(nv(v)) === abs(a)) return undefined;
    return sq(r, l, form(r, `What is the average rate of change from ${nb(`x = ${Z(p)}`)} to ${nb(`x = ${Z(q)}`)}?`, `Find the average rate of change from ${nb(`x = ${Z(p)}`)} to ${nb(`x = ${Z(q)}`)}.`), v, [[nrm([-v[0], v[1]]), `f(x) goes ${v[0] > 0 ? "up" : "down"} from ${Z(y[0])} to ${Z(y[1])}, so the rate is ${v[0] > 0 ? "positive" : "negative"}.`], [nrm([v[1], v[0]].map((n) => (v[0] < 0 ? -n : n)) as R), "Divide the change of y by the change of x, not the other way around."], [i1(a), "That is the slope of the right arm only."], [i1(-a), "That is the slope of the left arm only."], [i1(y[1] - y[0]), `Divide by the change of x, ${q - p}, too.`]], `f(${Z(p)}) = ${Z(y[0])} and f(${Z(q)}) = ${Z(y[1])}. The change of y is ${Z(y[1] - y[0])}, and the change of x is ${q - p}.`, "f", { f: rf, dmax: 12, ex: { pic: cq(c) } });
  }),
  retry((r, l) => {
    const { c, p, pic } = LG(r), pr = p.flatMap((_, i) => p.slice(i + 1).map((_b, k): XY => [i, i + 1 + k])), eq = pr.filter(([i, j]) => p[i][1] === p[j][1]), ne = pr.filter(([i, j]) => p[i][1] !== p[j][1]); if (eq.length !== 1) return undefined;
    const [i, j] = eq[0], o = ([a, b]: XY) => `From ${from(c.x, p[a][0], p[b][0])}`; return pickQ(r, l, form(r, `${c.n}: when is the average rate of change 0?`, `${c.n}: when is there no change on the whole?`), o([i, j]), some(r, ne, 5).map((k): TCand => [o(k), `The value goes from ${cm(p[k[0]][1])} to ${cm(p[k[1]][1])} there.`]), `At both times, the value is ${cm(p[i][1])}. What it gains in between, it loses again.`, { pic });
  }),
  retry((r, l) => {
    const { c, p, pic } = LG(r), a = p[3], b = p[4], v = rt(a, b), n = int(r, 2, 6), y = b[1] + v * n, al = rt(p[0], b); if (y < 0) return undefined;
    return iQ(r, l, form(r, `The last rate goes on. What is the value at ${c.x} ${8 + n}?`, `The last line goes on. Find the value at ${c.x} ${8 + n}.`), y, [[b[1] + v, `That is the value one ${c.x} later, not ${n}.`], [b[1] + b[1] - a[1], `The change ${Z(b[1] - a[1])} belongs to ${b[0] - a[0]} ${b[0] - a[0] === 1 ? c.x : c.X}. Find the rate for one ${c.x} first.`], [v * (8 + n), `Start with the value at ${c.x} 8, which is ${cm(b[1])}.`], [b[1] - v * n, `The last line goes ${v > 0 ? "up" : "down"}.`], [b[1] + al * n, "That uses the average rate of the whole graph, not the last one."]], `The last rate is ${Z(v)} per ${c.x}: ${cm(b[1])} ${v < 0 ? M : "+"} ${n} ${X} ${cm(abs(v))} = ${cm(y)}.`, { pic });
  }),
];

// ======================= 5.2.1 graph piecewise-defined functions =======================
const CIR = (l: Pc[], x: number) => { const p = l.find((q) => inP(q, x))!; return `${cT(p)} takes x = ${Z(x)} in, so that piece has the closed circle.`; };
const gpw: Gen[] = [
  retry((r, l) => {
    const c = int(r, -1, 2), own = half(r), k = int(r, -3, 3), m = pick(r, [1, -1]), y = int(r, -3, 3), lf = half(r), S = thr(i1(m), c, y), K: [number, number] = [0, k], f = (s: [R | number, number], q: [R | number, number], o = own) => mkP([c], [o], lf ? [s, q] : [q, s]), a = f(S, K); if (abs(k - y) < 2) return undefined;
    return pQ(r, l, form(r, `Which graph shows ${said(a)}?`, `${said(a)}. Which graph is right?`), a, [[f(S, K, !own), CIR(a, c)], [mkP([c], [own], lf ? [K, S] : [S, K]), `Look at the conditions: the slanted piece belongs to ${cT(a[lf ? 0 : 1])}.`], [f(thr(i1(-m), c, y), K), `The slope of the slanted piece is ${Z(m)}.`], [f(S, [0, -k]), `The flat piece is at the height ${Z(k)}.`]], `At x = ${Z(c)}, the pieces end at the heights ${Z(yv(a[0], c))} and ${Z(yv(a[1], c))}. ${CIR(a, c)}`);
  }),
  retry((r, l) => {
    const c = z(r, 1, 9), own = half(r), s: [number, number][] = [[z(r, 1, 6), z(r, 1, 15)], [z(r, 1, 6), z(r, 1, 15)]], a = mkP([c], [own], s), y = a.map((p) => yv(p, c)), [Y, N0] = own ? [y[1], y[0]] : y; if (y[0] === y[1]) return undefined;
    const o = (p: number, q: number, w = "open") => `Closed circle at ${pt([c, p])}, ${w} circle at ${pt([c, q])}`, sg2 = a.map((p) => -nv(p.m) * c + p.b), [Y2, N2] = own ? [sg2[1], sg2[0]] : sg2;
    return pickQ(r, l, form(r, `What does the graph of this function have at x = ${Z(c)}?${rules(a)}`, `You graph this function. What do you draw at x = ${Z(c)}?${rules(a)}`), o(Y, N0), [[o(N0, Y), CIR(a, c)], [o(Y, N0, "closed"), "Only one piece can have a closed circle there, or one x would have two values."], [o(Y2, N2), `Put x = ${Z(c)} into both rules again, and watch the signs.`], [o(a[own ? 1 : 0].b, a[own ? 0 : 1].b), `Those heights belong to x = 0. Put in x = ${Z(c)}.`]], `The rules give ${Z(y[0])} and ${Z(y[1])} for x = ${Z(c)}. ${CIR(a, c)}`);
  }),
  retry((r, l) => {
    const c = int(r, 0, 2), own = half(r), rgt = half(r), m1 = pick(r, [1, -1, 2, -2]), m2 = pick(r, [0, 1, -1, 2, -2]), y1 = int(r, -3, 3), y2 = int(r, -3, 3), a = mkP([c], [own], [thr(i1(m1), c, y1), thr(i1(m2), c, y2)]), g = pG(a, 5, 3), p = a[rgt ? 1 : 0]; if (!g || !p.m[0] || abs(y1 - y2) < 2) return undefined;
    const y = rgt ? y2 : y1, m = nv(p.m), o = (q: Pc) => nb(`${lin(q)}, ${cT(q)}`), fl: Pc = rgt ? { ...p, lc: !p.lc } : { ...p, hc: !p.hc };
    return pickQ(r, l, form(r, `Which rule belongs to the ${rgt ? "right" : "left"} piece of this graph?`, `What is f(x) for the ${rgt ? "right" : "left"} piece of this graph?`), o(p), [[o(fl), `The end of this piece is ${(rgt ? p.lc : p.hc) ? "a dot, so it belongs" : "an open circle, so it does not belong"} to the piece.`], [o({ ...p, m: i1(-m), b: y + m * c }), `This piece goes ${m > 0 ? "up" : "down"}, so its slope is ${m > 0 ? "positive" : "negative"}.`], [o({ ...p, b: y }), `${Z(y)} is the height at x = ${Z(c)}, not at x = 0.`], [o({ ...p, b: -p.b + 0 }), `Follow the line to the y-axis: it meets it at ${Z(p.b)}.`], [o({ ...p, m: i1(abs(m) === 1 ? 2 * m : m / 2) }), `The slope is ${Z(m)}: one step to the right changes the height by ${Z(m)}.`]], `The slope is ${Z(m)}, and ${nb(`x = ${Z(c)}`)} has ${(rgt ? p.lc : p.hc) ? "a dot" : "an open circle"} on this piece.`, { pic: g.pic });
  }),
  retry((r, l) => {
    const c = z(r, 2, 9), m1 = z(r, 2, 7), b = z(r, 1, 20), m2 = z(r, 1, 9), k = m1 * c + b - m2 * c, y = m1 * c + b; if (m1 === m2 || !k || !y) return undefined; const R2 = `${txt([T(m2, "x")])} + k`;
    return iQ(r, l, form(r, "For which k does the graph have no jump?", "Both pieces meet without a gap. What is k?") + `\n${nb(`f(x) = ${txt([T(m1, "x"), T(b)])} for x < ${Z(c)}`)}\n${nb(`f(x) = ${R2} for x ≥ ${Z(c)}`)}`, k, [[y, `${Z(y)} is the height where the pieces meet. ${m2 * c > 0 ? "Subtract" : "Add"} ${abs(m2 * c)} to get k.`], [b, `The pieces must meet at x = ${Z(c)}, not at x = 0.`], [y + m2 * c, `Watch the sign: ${Z(m2 * c)} + k = ${Z(y)}.`], [-k, "Watch the signs in the last step."], [y - m2, `Multiply ${Z(m2)} by x = ${Z(c)}, too.`]], `At x = ${Z(c)}, the first rule gives ${Z(y)}. So ${Z(m2 * c)} + k = ${Z(y)}.`);
  }),
  retry((r, l) => {
    const c = [int(r, -2, 0), int(r, 1, 2)], own = [half(r), half(r)], mid = pick(r, HS), y = int(r, -2, 2), M0 = thr(mid, c[0], y), mR = pick(r, [0, 1, -1]), yl = int(r, -3, 3), yr = int(r, -3, 3), f = (L: [R | number, number], N: [R | number, number], Q: [R | number, number], o = own) => mkP(c, o, [L, N, Q]), L0: [number, number] = [0, yl], Q0 = thr(i1(mR), c[1], yr); if (!isI(M0[1]) || !M0[1]) return undefined;
    const a = f(L0, M0, Q0), e = nv(mid) * c[1] + M0[1]; if (!isI(e) || yl === y || yr === e) return undefined; const nm: R = [-mid[0], mid[1]];
    return pQ(r, l, form(r, `Which graph fits? ${said(a)}`, `Which graph is this? ${said(a)}`), a, [[f(L0, M0, Q0, [!own[0], own[1]]), CIR(a, c[0])], [f(L0, M0, Q0, [own[0], !own[1]]), CIR(a, c[1])], [f(L0, thr(nm, c[0], y), Q0), `The slope of the middle piece is ${rf(mid)}.`], [f([0, -yl], M0, Q0), `The left piece is at the height ${Z(yl)}.`], [f(L0, M0, thr(i1(mR), c[1], -yr)), `For x = ${Z(c[1])}, the right rule gives ${Z(yr)}.`]], `The middle piece goes from ${pt([c[0], y])} to ${pt([c[1], e])}. ${CIR(a, c[0])} ${CIR(a, c[1])}`);
  }),
  retry((r, l) => {
    const a = z(r, 2, 9), h = z(r, 1, 9), k = z(r, 1, 20), lf = r() < 0.75, A = av(a, h, k), m = lf ? -a : a, b = k - m * h, o = (p: number, q: number) => nb(`f(x) = ${txt([T(p, "x"), T(q)])}`); if (!b) return undefined;
    return pickQ(r, l, form(r, `${aT(A)} has two pieces. Which rule holds for ${nb(`x ${lf ? "<" : ">"} ${Z(h)}`)}?`, `Write ${aT(A)} without bars for ${nb(`x ${lf ? "<" : ">"} ${Z(h)}`)}. Which rule is right?`), o(m, b), [[o(-m, k + m * h), `For ${nb(`x ${lf ? "<" : ">"} ${Z(h)}`)}, x${sd(-h)} is ${lf ? "negative, so the bars change its sign" : "positive, so the bars change nothing"}.`], [o(m, k + m * h), `Multiply ${Z(-h)} by ${Z(m)}, and watch the sign.`], [o(m, -m * h), `The ${abs(k)} after the bars is missing.`], [o(m, k - h), `Multiply ${Z(-h)} by ${Z(m)}, too.`]].filter(([t]) => !/= 0$/.test(t)) as TCand[], `x${sd(-h)} is ${lf ? `negative there, so the bars turn it into ${txt([T(-1, "x"), T(h)])}` : "positive there, so the bars change nothing"}. Then multiply by ${Z(a)} and ${k < 0 ? "subtract" : "add"} ${abs(k)}.`);
  }),
];

// ======================= 5.2.2 evaluate piecewise-defined functions =======================
const wL = (p: Pc, x: number) => { const m = nv(p.m), y = yv(p, x); return m === 1 ? (p.b ? `${Z(x)}${sd(p.b)} = ${Z(y)}` : `f(${Z(x)}) = ${Z(y)}`) : `${Z(m)} ${X} ${x < 0 ? `(${Z(x)})` : x}${sd(p.b)} = ${Z(y)}`; };
const rnP = (r: Rnd, n: number, lo = 2, hi = 9): [number, number][] => Array.from({ length: n }, () => [z(r, lo, hi), z(r, 1, 20)]);
const TIER = [
  { q: (n: number, a: number, b: number) => `A print shop charges $${a} each for the first ${n} posters and $${b} for each poster after that.`, w: "posters" },
  { q: (n: number, a: number, b: number) => `A farm sells young trees: $${a} each for up to ${n} trees, and $${b} for each tree past ${n}.`, w: "trees" },
  { q: (n: number, a: number, b: number) => `A museum takes $${a} a person for the first ${n} people of a group and $${b} for each further person.`, w: "people" },
  { q: (n: number, a: number, b: number) => `A web service costs $${a} for each of the first ${n} users and $${b} for each user after them.`, w: "users" }];
const epw: Gen[] = [
  retry((r, l) => {
    const c = z(r, 1, 8), a = mkP([c], [half(r)], rnP(r, 2)), x = c + z(r, 1, 7), i = inP(a[0], x) ? 0 : 1, p = a[i], y = yv(p, x), m = nv(p.m); if (!x) return undefined;
    return iQ(r, l, form(r, `What is f(${Z(x)})?`, `Find f(${Z(x)}) for this function.`) + rules(a), y, [[yv(a[1 - i], x), `That is the rule for ${cT(a[1 - i])}, but ${Z(x)} is not in this part.`], [-m * x + p.b, `Watch the signs: ${Z(m)} ${X} ${x < 0 ? `(${Z(x)})` : x} = ${Z(m * x)}.`], [m * x - p.b, `Watch the sign of the ${abs(p.b)}.`], [y + yv(a[1 - i], x), "Use only one rule: the one whose condition is true."]], `${Z(x)} fits ${cT(p)}, so ${wL(p, x)}.`);
  }),
  retry((r, l) => {
    const c = diff(r, 2, -8, 10).sort((p, q) => p - q), a = mkP(c, [half(r), half(r)], rnP(r, 3)), j = int(r, 0, 1), x = c[j], p = a.find((q) => inP(q, x))!, o = a.filter((q) => q !== p), y = yv(p, x), nx = o.find((q) => q.lo === x || q.hi === x)!, fr2 = o.find((q) => q !== nx)!; if (!x || c[1] - c[0] < 3) return undefined;
    return iQ(r, l, form(r, `What is f(${Z(x)})? Look at the signs.`, `Which value does f have for x = ${Z(x)}?`) + rules(a), y, [[yv(nx, x), `${cT(nx)} leaves ${Z(x)} itself out.`], [yv(fr2, x), `${Z(x)} is not in the part ${cT(fr2)}.`], [-nv(p.m) * x + p.b, `Watch the signs: ${Z(nv(p.m))} ${X} ${x < 0 ? `(${Z(x)})` : x} = ${Z(nv(p.m) * x)}.`], [nv(p.m) * x - p.b, `Watch the sign of the ${abs(p.b)}.`]], `${cT(p)} takes ${Z(x)} in, so ${wL(p, x)}.`);
  }),
  retry((r, l) => {
    const c = int(r, -1, 2), own = half(r), y = [int(r, -3, 3), int(r, -3, 3)], a = mkP([c], [own], [thr(pick(r, HS), c, y[0]), thr(pick(r, HS), c, y[1])]), g = pG(a, 5, 3), x = c + z(r, 1, 4), v = fv(a, x), w = fv(a, c), no = own ? y[0] : y[1], mi = half(r); if (!g || abs(y[0] - y[1]) < 2 || !isI(v) || abs(v) > 3 || abs(x) > 5 || !v) return undefined;
    const s = mi ? -1 : 1, [A, B] = half(r) ? [[c, w, no], [x, v, v]] : [[x, v, v], [c, w, no]];
    return iQ(r, l, form(r, `What is f(${Z(A[0])}) ${mi ? M : "+"} f(${Z(B[0])})?`, `Read two values. What is f(${Z(A[0])}) ${mi ? M : "+"} f(${Z(B[0])})?`), A[1] + s * B[1], [[A[2] + s * B[2], `The open circle at x = ${Z(c)} does not belong to the graph. Take the dot.`], [A[1] - s * B[1], `${mi ? "Subtract" : "Add"} the second value: ${Z(A[1])} ${mi ? M : "+"} ${B[1] < 0 ? `(${Z(B[1])})` : B[1]}.`], [A[0] + s * B[0], "Those are the x-values. Read the heights f(x)."], [A[1], `That is only f(${Z(A[0])}).`]], `f(${Z(A[0])}) = ${Z(A[1])} and f(${Z(B[0])}) = ${Z(B[1])}: ${Z(A[1])} ${mi ? M : "+"} ${B[1] < 0 ? `(${Z(B[1])})` : B[1]} = ${Z(A[1] + s * B[1])}.`, { pic: g.pic });
  }),
  retry((r, l) => {
    const c = z(r, 1, 6), a = mkP([c], [half(r)], rnP(r, 2, 1, 5)), x = z(r, 1, 9), p = a.find((q) => inP(q, x))!, y = yv(p, x), q = a.find((k) => inP(k, y))!, o = a.find((k) => k !== q)!, v = yv(q, y); if (p === q || abs(y) > 40 || !y || x === c) return undefined;
    return iQ(r, l, form(r, `What is f(f(${Z(x)}))?`, `First find f(${Z(x)}), then use f again. What is f(f(${Z(x)}))?`) + rules(a), v, [[y, `That is f(${Z(x)}). Put it into f once more.`], [yv(o, y), `f(${Z(x)}) = ${Z(y)}, and ${Z(y)} belongs to the other part: ${cT(q)}.`], [y * y, "f(f(x)) means: put the result into f, do not square it."], [2 * y, "f(f(x)) means: put the result into f, do not double it."], [-nv(q.m) * y + q.b, `Watch the signs: ${Z(nv(q.m))} ${X} ${y < 0 ? `(${Z(y)})` : y} = ${Z(nv(q.m) * y)}.`]], `f(${Z(x)}) = ${Z(y)}, and ${Z(y)} fits ${cT(q)}: ${wL(q, y)}.`);
  }),
  retry((r, l) => {
    const c = z(r, 1, 8), a = mkP([c], [half(r)], rnP(r, 2, 2, 8)), x = c + z(r, 1, 9), i = inP(a[0], x) ? 0 : 1, p = a[i], o = a[1 - i], v = yv(p, x), w = (v - o.b) / nv(o.m); if (!isI(w) || inP(o, w) || !x || !v || w === x || w === c || abs(w) > 40) return undefined;
    return iQ(r, l, form(r, `For which x is ${nb(`f(x) = ${Z(v)}`)}?`, `Solve ${nb(`f(x) = ${Z(v)}`)} for this function.`) + rules(a), x, [[w, `That solves the other rule, but ${Z(w)} does not fit ${cT(o)}.`], [yv(inP(a[0], v) ? a[0] : a[1], v), `${Z(v)} is f(x), not x. Go back from it.`], [-x, "Watch the signs when you solve for x."], [(v + p.b) / nv(p.m), `Watch the sign of the ${abs(p.b)}.`]], `${lin(p)} = ${Z(v)} gives x = ${Z(x)}, and this fits ${cT(p)}. The other rule gives x = ${Z(w)}, which does not fit ${cT(o)}.`);
  }),
  retry((r, l) => {
    const c = pick(r, TIER), n = 5 * int(r, 2, 10), a = int(r, 6, 25), b = a - int(r, 2, 5), m = int(r, 3, 29), N = n + m, f = n * a + m * b; if (m === n) return undefined; const w = `${n} ${X} $${a} = $${cm(n * a)}`;
    return half(r) ? nu(r, l, form(r, `${c.q(n, a, b)} How many dollars do ${N} ${c.w} cost?`, `${c.q(n, a, b)} What is the price in dollars for ${N} ${c.w}?`), f, [[N * a, `Only the first ${n} cost $${a} each.`], [N * b, `The first ${n} cost $${a} each.`], [n * a + N * b, `Only ${m} are past ${n}, not all ${N}.`], [n * b + m * a, `The two prices are switched.`], [n * a, `The other ${m} cost money, too.`]], `${w} for the first ${n}, and ${m} ${X} $${b} = $${cm(m * b)} for the rest.`)
      : nu(r, l, form(r, `${c.q(n, a, b)} A bill is $${cm(f)}. How many ${c.w} is it for?`, `${c.q(n, a, b)} For how many ${c.w} do you pay $${cm(f)}?`), N, [[m, `That is only the number past ${n}. Add the first ${n}.`], [f / a, `After the first ${n}, each one costs only $${b}.`], [f / b, `The first ${n} cost $${a} each.`], [N + n, `The first ${n} are counted twice.`]], `${w} for the first ${n}. The rest, $${cm(m * b)}, pays for ${m} more at $${b}.`);
  }),
];

// ======================= 5.3.1 step functions (our own chapter: the owner's list has none for Lesson 5-3) =======================
/** steps of the length w: from i·w to (i + 1)·w at the height d·i + k; `L`: the left end belongs to the step */
type Stp = { w: number; d: number; k: number; L: boolean };
const stG = (s: Stp, X0 = 3, Y0 = 3): Pic | undefined => {
  const st = Array.from({ length: 24 }, (_, i) => i - 12).map((i): [number, number, number] => [i * s.w, (i + 1) * s.w, s.d * i + s.k]).filter(([a, b, y]) => a >= -X0 && b <= X0 && abs(y) <= Y0); if (st.length < 4 || !st.some(([a]) => !a)) return undefined;
  const e = (a: number, y: number, c: boolean) => `${c ? "closed" : "open"} circle at ${pt([a, y])}`; return { t: `Steps of the length ${s.w} that go ${s.d > 0 ? "up" : "down"}, one from the ${e(0, s.k, s.L)} to the ${e(s.w, s.k, !s.L)}`, pic: cq(st.map(([a, b, y]): XY[] => [[a, y], [b, y]]), X0, Y0, { pts: st.map(([a, b, y]) => [s.L ? a : b, y, ""]), opn: st.map(([a, b, y]): XY => [s.L ? b : a, y]), ...(X0 < 5 ? { sm: true } : {}) }) };
};
const sV = (s: Stp, x: number) => s.d * (s.L ? Math.floor(x / s.w) : Math.ceil(x / s.w) - 1) + s.k;
const FC = "floor(x) rounds x down to an integer, and ceiling(x) rounds it up.";
const PARK: [string, string][] = [["A parking garage charges", "park"], ["A bike shop rents bikes for", "ride"], ["A boat rental takes", "use a boat"], ["A repair service charges", "need a repair"]];
const stf: Gen[] = [
  retry((r, l) => {
    const n = z(r, 1, 19), d = int(r, 1, 9), fl = half(r), x = n < 0 ? n - d / 10 : n + d / 10, lo = Math.floor(x), v = fl ? lo : lo + 1, t = `${x < 0 ? M : ""}${abs(x).toFixed(1)}`, F = fl ? "floor" : "ceiling"; if (r() < 0.35 && n > 0) return undefined;
    return iQ(r, l, form(r, `${FC} What is ${F}(${t})?`, `${FC} Find ${F}(${t}).`), v, [[fl ? lo + 1 : lo, `${Z(fl ? lo + 1 : lo)} is ${fl ? "greater" : "less"} than ${t}. ${fl ? "floor goes down" : "ceiling goes up"} on the number line.`], [-v, "The sign of the number stays."], [fl ? lo - 1 : lo + 2, `There is an integer closer to ${t}.`]], `${t} lies between ${Z(lo)} and ${Z(lo + 1)}, and ${F} takes the ${fl ? "lower" : "higher"} one.`);
  }),
  retry((r, l) => {
    const [c] = pick(r, PARK), h = int(r, 2, 9), [mn, q] = pick(r, [[15, 0.25], [30, 0.5], [45, 0.75]] as const), p = q === 0.5 ? 2 * int(r, 2, 9) : 4 * int(r, 1, 5), v = p * (h + 1), $ = (n: number) => `$${n}`;
    return pickQ(r, l, form(r, `${c} $${p} for each hour, and a started hour counts as a full one. What do ${h} hours ${mn} minutes cost?`, `${c} $${p} an hour. Every started hour is paid in full. What is the price for ${h} hours ${mn} minutes?`), $(v), [[$(p * h), `The ${mn} minutes start another hour, which is paid in full.`], [$(p * (h + q)), `Nobody pays for a part of an hour: ${mn} minutes count as a full one.`], [$(p * (h + 2)), `Only ${h + 1} hours have started.`], [$(p + h + 1), "Multiply the price by the number of hours, do not add them."]], `${h} hours ${mn} minutes count as ${h + 1} hours: ${h + 1} ${X} $${p} = $${v}.`);
  }),
  retry((r, l) => {
    const s: Stp = { w: pick(r, [1, 2]), d: pick(r, [1, -1]), k: int(r, -2, 2), L: half(r) }, g = stG(s, 5, 3), x = s.w * int(r, -2, 2), v = sV(s, x), o = sV({ ...s, L: !s.L }, x), all = (p: number) => { const q = g?.pic as { pts: number[][]; opn: number[][] }; return q.pts.some((c) => c[0] === p) && q.opn.some((c) => c[0] === p); }; if (!g || !all(x) || !x) return undefined;
    return iQ(r, l, form(r, `This is a step function f. What is f(${Z(x)})?`, `Look at the steps of f. Which value is f(${Z(x)})?`), v, [[o, `At x = ${Z(x)}, that step ends with an open circle.`], [x, "That is x. Read the height of the dot."], [-v, `The dot at x = ${Z(x)} is ${v < 0 ? "below" : "above"} the x-axis.`], [v + v - o, "Go straight up or down from x to the dot."]].filter(([n, t]) => n !== v && !(t === "x" && n === v)) as [number, string][], `At x = ${Z(x)}, the dot has the height ${Z(v)}. The open circle does not count.`, { pic: g.pic });
  }),
  retry((r, l) => {
    const fl = half(r), n = int(r, -3, 3), neg = half(r), d = neg ? -1 : 1, F = fl ? "floor(x)" : "ceiling(x)", mk = (f: boolean, m: number, e = d): Stp => ({ w: 1, d: e, k: f ? m : m + e, L: f }), E = nb(`f(x) = ${neg ? M : ""}${F}${sd(n)}`), o: [Stp, string][] = [[mk(!fl, n), `${Cap(fl ? "floor" : "ceiling")} rounds ${fl ? "down" : "up"}, so for x = 0.5 the value is ${Z(d * (fl ? 0 : 1) + n)}.`], [{ ...mk(fl, n), L: !fl }, `For x = 1, the value is ${Z(d + n)}. Look at the circles there.`], [mk(fl, n, -d), `For larger x, the steps go ${neg ? "down" : "up"}.`], [mk(fl, n ? -n : 1), `For x = 0, the value is ${Z(n)}.`], [mk(fl, n + 1), `For x = 0, the value is ${Z(n)}.`]];
    const a = stG(mk(fl, n)); return a ? picQ(r, l, form(r, `Which graph shows ${E}?`, `Which of these is the graph of ${E}?`), a, o.flatMap(([s, t]): [Pic, string][] => { const g = stG(s); return g ? [[g, t]] : []; }), `For x = 0, the value is ${Z(n)}, and for x = 0.5 it is ${Z(d * (fl ? 0 : 1) + n)}.`) : undefined;
  }),
  retry((r, l) => {
    const [c, v] = pick(r, PARK), a = int(r, 5, 18), b = int(r, 2, 9), n = int(r, 3, 9), f = a + b * n; if (a === b) return undefined; const h = (p: number, ao = true, bo = false) => bt("t", p, p + 1, ao, bo);
    return pickQ(r, l, form(r, `${c} $${a} for the first hour and $${b} for each further started hour. Which times t in hours cost $${f}?`, `${c} $${a} for the first hour and $${b} for each further started hour. You pay $${f}. For how many hours t did you ${v}?`), h(n), [[h(n, false, true), `Exactly ${n} hours cost only $${f - b}, and exactly ${n + 1} hours cost $${f}.`], [h(n - 1), `$${f - a} pays for ${n} hours after the first one.`], [h(n + 1), `The first hour is already in the price of $${a}. Do not count one more.`], [bt("t", 0, n + 1, true, false), `Shorter times are cheaper: ${n} hours cost $${f - b}.`]], `$${f} ${M} $${a} = $${f - a}, and this pays for ${n} more hours. So t is more than ${n} and at most ${n + 1}.`);
  }),
  retry((r, l) => {
    const fl = half(r), a = z(r, 2, 9), d = z(r, 1, 20), n = z(r, 2, 12), v = a * n + d, E = nb(`${Z(a)}${NB}${X}${NB}${fl ? "floor" : "ceiling"}(x)${sd(d)}`), S = (m: number, f = fl) => (f ? bt("x", m, m + 1, false, true) : bt("x", m - 1, m, true, false));
    return pickQ(r, l, form(r, `${nb(`f(x) = ${E}`)}. For which x is ${nb(`f(x) = ${Z(v)}`)}?`, `Solve ${E} = ${Z(v)}. ${FC}`), S(n), [[S(n, !fl), `${fl ? "floor(x) rounds down" : "ceiling(x) rounds up"}, so x is at ${fl ? "least" : "most"} ${Z(n)}.`], [fl ? bt("x", n, n + 1, true, false) : bt("x", n - 1, n, false, true), `Test the ends: ${fl ? `floor(${Z(n + 1)}) is ${Z(n + 1)}` : `ceiling(${Z(n - 1)}) is ${Z(n - 1)}`}.`], [S(-n), `Watch the signs when you divide by ${Z(a)}.`], [nb(`x = ${Z(n)}`), `${Z(n)} is one solution, but other numbers round to ${Z(n)}, too.`]], `First, ${fl ? "floor" : "ceiling"}(x) = ${Z(n)}. All numbers that round ${fl ? "down" : "up"} to ${Z(n)} are solutions.`);
  }),
];

// ======================= 5.4.1 transformations of absolute value functions =======================
const mv = (h: number, k: number) => [h ? nb(`${abs(h)} ${h > 0 ? "right" : "left"}`) : "", k ? nb(`${abs(k)} ${k > 0 ? "up" : "down"}`) : ""].filter(Boolean).join(" and ");
const uni = (n: number) => `${abs(n)} ${abs(n) === 1 ? "unit" : "units"}`;
const mvU = (h: number, k: number) => `${uni(h)} ${h > 0 ? "right" : "left"} and ${uni(k)} ${k > 0 ? "up" : "down"}`;
const taf: Gen[] = [
  retry((r, l) => {
    const h = z(r, 1, 15), k = z(r, 1, 15), A = av(1, h, k), t1 = `|x${sd(-h)}| is 0 for x = ${Z(h)}, so the V moves to the ${h > 0 ? "right" : "left"}.`, t2 = `${k > 0 ? "+" : M}${abs(k)} after the bars makes every value ${k > 0 ? "larger" : "smaller"}, so the V moves ${k > 0 ? "up" : "down"}.`;
    return pickQ(r, l, form(r, `How does the graph of ${nb("f(x) = |x|")} move to become ${aT(A, "g")}?`, `The graph of ${nb("f(x) = |x|")} becomes the graph of ${aT(A, "g")}. Which move is it?`), mv(h, k), [[mv(-h, k), t1], [mv(h, -k), t2], [mv(-h, -k), `Both directions are wrong. ${t1}`], ...(abs(h) !== abs(k) ? [[mv(k, h), "The number between the bars moves the V left or right, the one after them up or down."] as TCand] : [])], `The corner moves from (0, 0) to ${pt([h, k])}.`);
  }),
  retry((r, l) => {
    const h = z(r, 1, 18), k = z(r, 1, 18), A = av(1, h, k); if (abs(h) === abs(k)) return undefined;
    return aQ(r, l, form(r, `The graph of ${nb("f(x) = |x|")} moves ${mvU(h, k)}. Which function g do you get?`, `Move the graph of ${nb("f(x) = |x|")} ${mvU(h, k)}. What is the rule of g?`), A, [[av(1, -h, k), `The new corner is at x = ${Z(h)}, and there the part between the bars must be 0.`], [av(1, h, -k), `${k > 0 ? "Up means adding" : "Down means subtracting"} after the bars.`], [av(1, k, h), `Left and right belong between the bars, up and down after them.`], [av(1, -k, h), `Left and right belong between the bars, up and down after them.`]], `The new corner is ${pt([h, k])}.`, {}, "g");
  }),
  retry((r, l) => {
    const n = int(r, 2, 9), a: R = half(r) ? [n, 1] : [1, n], k = z(r, 1, 15), fl = r() < 0.7, A = av(fl ? [-a[0], a[1]] : a, 0, k), S = `${a[1] > 1 ? "shrunk" : "stretched"} vertically by the factor ${rf(a)}`, K = `moved ${uni(k)} ${k > 0 ? "up" : "down"}`, sg = fl ? -1 : 1;
    return aQ(r, l, form(r, `The graph of ${nb("f(x) = |x|")} is ${S}${fl ? ", reflected over the x-axis" : ""} and then ${K}. What is the rule of g?`, `${nb("f(x) = |x|")}: its graph is ${fl ? "reflected over the x-axis, " : ""}${S} and then ${K}. Which function g is it?`), A, [[av([-A.a[0], A.a[1]], 0, k), fl ? "A reflection over the x-axis needs a minus sign in front of the bars." : "There is no reflection, so the number in front of the bars is positive."], [av([sg * a[1], a[0]], 0, k), `Each y-value is multiplied by ${rf(a)}.`], [av(A.a, 0, -k), `${k > 0 ? "Up means adding" : "Down means subtracting"}. The move comes last, so nothing changes it.`], [av(A.a, -k, 0), "Up and down belong after the bars, not between them."]], `${rf(A.a)} stands in front of the bars, and the ${Z(k)} after them moves the graph ${k > 0 ? "up" : "down"}.`, {}, "g");
  }),
  retry((r, l) => {
    const { A, pic } = vB(r), h = z(r, 1, 6), k = z(r, 1, 6), c = pick(r, [1, -1, 2, -2, 3]), v: XY = [A.h + h, c * A.k + k], E = nb(`g(x) = ${c === 1 ? "" : c === -1 ? M : Z(c)}f(x${sd(-h)})${sd(k)}`);
    return ptQ(r, l, form(r, `This is f, and ${E}. Where is the corner of g?`, `You see f. Where is the corner of ${E}?`), v, [[[A.h - h, v[1]], `f(x${sd(-h)}) moves the graph ${uni(h)} to the ${h > 0 ? "right" : "left"}.`], [[v[0], c * A.k - k], `${k > 0 ? "+" : M}${abs(k)} moves the graph ${k > 0 ? "up" : "down"}.`], ...(c !== 1 ? [[[v[0], A.k + k], `Multiply the height ${Z(A.k)} by ${Z(c)}, too.`], [[c * A.h + h, v[1]], `${Z(c)} multiplies only the height, not x.`]] as [XY, string][] : []), [[A.h + k, A.k * c + h], "The number in f(x …) moves left or right, the one after it up or down."], [[h, k], `The corner of f is ${pt([A.h, A.k])}, not (0, 0).`]], `The corner of f is ${pt([A.h, A.k])}. ${c === 1 ? "" : `Its height becomes ${Z(c * A.k)}. `}Then it moves ${mv(h, k)}.`, { pic });
  }),
  retry((r, l) => {
    const A = av(z(r, 2, 9), z(r, 1, 9), z(r, 1, 12)), h = z(r, 2, 12), k = z(r, 2, 15), a = nv(A.a), B = av(a, A.h + h, A.k + k); if (!B.h || !B.k) return undefined;
    return aQ(r, l, form(r, `The graph of ${aT(A)} moves ${mvU(h, k)}. What is the rule of g?`, `Move the graph of ${aT(A)} ${mvU(h, k)}. Which function g do you get?`), B, [[av(a, A.h - h, B.k), `The corner moves to the ${h > 0 ? "right" : "left"}, from x = ${Z(A.h)} to x = ${Z(B.h)}.`], [av(a, B.h, A.k - k), `The corner moves ${k > 0 ? "up" : "down"}, from y = ${Z(A.k)} to y = ${Z(B.k)}.`], [av(a, h, k), `The corner of f is ${pt([A.h, A.k])}, not (0, 0). Start there.`], [av(a, -B.h, B.k), `At the corner, x = ${Z(B.h)}, and the part between the bars must be 0.`], [av(a + k, B.h, A.k), `A move does not change the ${Z(a)} in front of the bars.`]], `The corner moves from ${pt([A.h, A.k])} to ${pt([B.h, B.k])}, and ${Z(a)} stays.`, {}, "g");
  }),
  retry((r, l) => {
    const x = z(r, 1, 9), y = z(r, 1, 9), c = z(r, 2, 5), h = z(r, 1, 9), k = z(r, 1, 12), v: XY = [x + h, c * y + k], E = nb(`g(x) = ${Z(c)}f(x${sd(-h)})${sd(k)}`);
    return ptQ(r, l, form(r, `${pt([x, y])} is a point of the graph of f. Which point does ${E} have for sure?`, `The graph of f goes through ${pt([x, y])}. Through which point does the graph of ${E} go?`), v, [[[x - h, v[1]], `x${sd(-h)} must be ${Z(x)}, so x is ${Z(x + h)}.`], [[v[0], c * (y + k)], `First multiply by ${Z(c)}, and then ${k > 0 ? "add" : "subtract"} ${abs(k)}.`], [[v[0], y + k], `Multiply ${Z(y)} by ${Z(c)}, too.`], [[c * x + h, v[1]], `${Z(c)} multiplies the value f(x), not x.`], [[v[0], c * y - k], `Watch the sign of the ${abs(k)}.`]], `For x = ${Z(v[0])}, x${sd(-h)} is ${Z(x)}. The value is ${Z(c)} ${X} ${y < 0 ? `(${Z(y)})` : y}${sd(k)} = ${Z(v[1])}.`);
  }),
];

// ======================= 5.4.2 graph an absolute value function =======================
const gaf: Gen[] = [
  retry((r, l) => {
    const s = pick(r, [1, -1]), h = z(r, 1, 3), k = z(r, 1, 3), A = av(s, h, k); if (abs(h) === abs(k)) return undefined; const c = `The corner is ${pt([h, k])}: x${sd(-h)} is 0 there.`;
    return vQ(r, l, form(r, `Which graph shows ${aT(A)}?`, `Which picture is the graph of ${aT(A)}?`), A, [[av(s, -h, k), c], [av(s, h, -k), `The number after the bars is ${Z(k)}, so this is the height of the corner.`], [av(s, k, h), c], [av(-s, h, k), s > 0 ? "There is no minus sign in front of the bars, so the V opens up." : "The minus sign in front of the bars makes the V open down."], [av(s, -k, h), c]], `The corner is ${pt([h, k])}, and the V opens ${s > 0 ? "up" : "down"}.`);
  }),
  retry((r, l) => {
    const a = z(r, 2, 15), h = z(r, 2, 25), k = z(r, 2, 40), A = av(a, h, k); if (abs(h) === abs(k)) return undefined;
    return ptQ(r, l, form(r, `Where is the corner, or vertex, of the graph of ${aT(A)}?`, `You graph ${aT(A)} and start with its vertex. Which point is it?`), [h, k], [[[-h, k], `x${sd(-h)} is 0 for x = ${Z(h)}.`], [[h, -k], `Watch the sign of the ${abs(k)}.`], [[-h, -k], "Both signs are wrong: only the number between the bars changes its sign."], [[k, h], "x and y are switched. The number between the bars gives x."], [[h, a + k], "At the vertex, the part between the bars is 0, so nothing is added to the last number."]], `The part between the bars is 0 for x = ${Z(h)}, and then f(x) is ${Z(k)}.`);
  }),
  retry((r, l) => {
    const a = pick(r, [[2, 1], [-2, 1], [1, 2], [-1, 2]] as R[]), s = Math.sign(a[0]), h = z(r, 1, 2), k = z(r, 1, 2), A = av(a, h, k), v = nv(a), w = `From the corner, one step to the side changes f(x) by ${rf([abs(a[0]), a[1]])}.`; if (s * k > 0) return undefined;
    return vQ(r, l, form(r, `Which graph shows ${aT(A)}?`, `You draw ${aT(A)}. Which graph is right?`), A, [[av([s * a[1], abs(a[0])], h, k), w], [av(s, h, k), w], [av(a, -h, k), `The corner is at x = ${Z(h)}, where x${sd(-h)} is 0.`], [av([-a[0], a[1]], h, k), `The number in front of the bars is ${v > 0 ? "positive" : "negative"}, so the V opens ${v > 0 ? "up" : "down"}.`]], `The corner is ${pt([h, k])}, and ${a[1] > 1 ? "two steps" : "one step"} to the side the graph is ${abs(a[0])} ${v > 0 ? "higher" : "lower"}.`);
  }),
  retry((r, l) => {
    const { A, pic } = vB(r, [1, -1, 2, -2, 3, -3]), a = nv(A.a), s = Math.sign(a), { h, k } = A;
    return aQ(r, l, form(r, "Which rule belongs to this graph?", "The graph shows f. Which rule is right?"), A, [[av(a, -h, k), `The corner is at x = ${Z(h)}, so there the part between the bars must be 0.`], [av(-a, h, k), `The V opens ${a > 0 ? "up" : "down"}, so the number in front of the bars is ${a > 0 ? "positive" : "negative"}.`], [av(s * (abs(a) === 1 ? 2 : 1), h, k), `One step from the corner, the graph is ${abs(a)} ${a > 0 ? "higher" : "lower"}.`], [av(a, h, -k), `The corner is at the height ${Z(k)}.`], [av(a, k, h), "The x of the corner belongs between the bars, its y after them."]], `The corner is ${pt([h, k])}, and one step to the side the graph is ${abs(a)} ${a > 0 ? "higher" : "lower"}.`, { pic }, "f", true);
  }),
  retry((r, l) => {
    const a = z(r, 2, 9), h = z(r, 1, 15), d = int(r, 2, 12), k = -a * d, A = av(a, h, k), o = (p: number, q: number) => nb(`x = ${Z(Math.min(p, q))} and x = ${Z(Math.max(p, q))}`); if (d === abs(h)) return undefined;
    return pickQ(r, l, form(r, `Where does the graph of ${aT(A)} cross the x-axis?`, `At which x does the graph of ${aT(A)} meet the x-axis?`), o(h - d, h + d), [[o(-h - d, -h + d), `Watch the sign of the ${abs(h)} between the bars.`], [o(h - abs(k), h + abs(k)), `Divide ${abs(k)} by ${abs(a)} first.`], [o(-d, d), `Those are the values of x${sd(-h)}. Now solve for x.`], [o(h - d, d - h), `The two places have the same distance from the corner at x = ${Z(h)}, not from 0.`]], `f(x) = 0 gives |x${sd(-h)}| = ${d}. So x is ${d} to the left or ${d} to the right of ${Z(h)}.`);
  }),
  retry((r, l) => {
    const a = z(r, 2, 9), h = z(r, 1, 12), k = z(r, 1, 20), d = -int(r, 2, 8), x = h + d, y = a * -d + k, A = av(a, h, k); if (!x || !y) return undefined; const t = `Test x = ${Z(x)}: the value must be ${Z(y)}.`;
    return aQ(r, l, form(r, `The vertex of a V is ${pt([h, k])}, and the graph goes through ${pt([x, y])}. Which function is it?`, `A V has its corner at ${pt([h, k])} and passes through ${pt([x, y])}. What is its rule?`), A, [[av(-a, h, k), `The point is ${a > 0 ? "above" : "below"} the corner, so the V opens ${a > 0 ? "up" : "down"}.`], [av(a, -h, k), `The corner is at x = ${Z(h)}, so there the part between the bars must be 0.`], [av([1, a], h, k), `${t} Divide the change of y by the change of x.`], [av(y - k, h, k), `The change ${Z(y - k)} belongs to ${-d} steps, so divide it by ${-d}.`], [av(a, k, h), "The x of the corner belongs between the bars, its y after them."]], `From x = ${Z(h)} to x = ${Z(x)}, there are ${-d} steps, and y changes by ${Z(y - k)}. ${Z(y - k)} ÷ ${-d} = ${Z(a)}.`);
  }),
];

const QZ = { gsa: Q6(...gsa), tba: Q6(...tba), drg: Q6(...drg), dre: Q6(...dre), rcl: Q6(...rcl), gpw: Q6(...gpw), epw: Q6(...epw), stf: Q6(...stf), taf: Q6(...taf), gaf: Q6(...gaf) };
const IM: Record<keyof typeof QZ, IntroPart[]> = {
  gsa: I("The graph is a V", "The bars make every number positive, so f(x) = |x| has the same value for x and −x. Its graph is a V with the corner at (0, 0). A number after the bars moves the V up or down. A number between the bars moves it left or right: the corner is where the part between the bars is 0. The number in front of the bars tells how steep the arms are. If it is negative, the V opens down. To find a missing number, put a point of the graph into the rule.", "f(x) = −50|x| + 100: the corner is (0, 100), and the V opens down. For x = −2, the value is −50 × 2 + 100, which is 0. So the V meets the x-axis at **x = −2 and x = 2**."),
  tba: I("First the bars", "To fill in a table, put x into the rule. Work out the part between the bars first, and make it positive. Then multiply by the number in front of the bars, and at the end add or subtract the number after them. The result can be negative: only the part between the bars turns positive. If x is missing, go backwards. Two values of x can have the same f(x), one on each side of the corner. The order of the table shows which one fits.", "f(x) = 20|x − 30| − 700 for x = 10: |10 − 30| = 20, then 20 × 20 is 400, and 400 − 700 = **−300**."),
  drg: I("How far does the graph go?", "The domain is the set of all x that have a point, and the range is the set of all y. For a V that goes on without end, the domain is all real numbers. The range starts at the height of the corner and goes up or down from there. If the graph has two ends, read the domain from left to right. For the range, look at the corner, too, not only at the ends. A dot belongs to the graph, and an open circle does not.", "A V opens up from the corner (20, 50) and ends at a dot at the height 90. Its range is **50 ≤ y ≤ 90**."),
  dre: I("Read the range from the rule", "In f(x) = a|x − h| + k, you can put in every x, so the domain is all real numbers. The part between the bars is never negative. If a is positive, k is the least value, and the range is y ≥ k. If a is negative, k is the greatest value, and the range is y ≤ k. The corner is at x = h. If only a part of the x-values is allowed, compare the value at the corner with the values at both ends.", "f(x) = −3|x − 40| + 200: the greatest value is 200, for x = 40. The range is **y ≤ 200**."),
  rcl: I("Change per step", "The rate of change tells how much a value changes in one hour, one week or one step of x. Subtract the first value from the last one, and divide by the time between them. If the graph goes up, the rate is positive. If it goes down, it is negative. The steepest piece has the fastest change, even if a longer piece changes more in all. For an average rate over several pieces, only the start and the end count.", "A value goes from 900 at hour 10 to 300 at hour 30: the change is −600 in 20 hours. The average rate is **−30 per hour**."),
  gpw: I("One function, several rules", "A piecewise function has a rule for each part of its domain. Draw each piece only where its condition is true. At the end of a piece, put the x into its rule to find the height. The sign tells the circle: ≤ and ≥ take the end in, so it is closed; < and > leave it out, so it is open. The graph has no jump if both rules give the same height there. The V of an absolute value function has two rules, too: without bars, one arm has the opposite slope.", "|x − 100| for x < 100: the part between the bars is negative, so its sign changes. The rule is **−x + 100**."),
  epw: I("Which rule counts?", "To find f(x), look at the conditions first. Only one of them is true for your x. Then put x into this rule, and forget the others. If x is a number where two parts meet, the sign decides: ≤ and ≥ take it in. On a graph, read the dot, not the open circle. To solve f(x) = a number, solve each rule, and keep only an x that fits the condition of its rule. Prices often work like this: one price up to a limit, another one after it.", "f(x) = 2x for x < 500 and f(x) = x + 30,000 for x ≥ 500: 500 fits the second condition, so f(500) = **30,500**."),
  stf: I("Flat pieces and jumps", "A step function stays the same for a while and then jumps. floor(x) is the greatest integer that is not greater than x, and ceiling(x) is the least integer that is not less than x. For integers, both change nothing. Be careful with negative numbers: down means farther from 0. Each step has a closed end and an open one. Prices work like steps, too: if a started hour counts in full, round the time up. One price then belongs to many times.", "floor(−70.3) is **−71**, and ceiling(−70.3) is **−70**. If 100 floor(x) = 5,000, then x is from 50 up to 51, without 51 itself."),
  taf: I("Move, reflect, stretch", "In g(x) = a|x − h| + k, each number changes the V of |x|. h moves it left or right: x − 3 means 3 to the right, and x + 3 means 3 to the left. k moves it up or down. a multiplies every height: more than 1 stretches the V, between 0 and 1 shrinks it, and a minus sign reflects it over the x-axis. Do the same with any f: in g(x) = a f(x − h) + k, first multiply the height by a, and then add k.", "(10, 20) is on the graph of f. For g(x) = 5f(x − 100) + 7, x becomes 110, and the height becomes 5 × 20 + 7. The new point is **(110, 107)**."),
  gaf: I("Vertex first, then the arms", "To graph f(x) = a|x − h| + k, mark the vertex (h, k) first: this is the corner of the V. Then go one step to the right and change the height by a. Do the same to the left, and draw both arms. If a is a fraction such as 1/2, go two steps and change the height by 1. To write a rule from a graph, read the vertex, and divide the change of y by the steps. The V crosses the x-axis where f(x) = 0.", "Vertex (50, −60), and the graph goes through (60, 40): y changes by 100 in 10 steps, so a is 10. **f(x) = 10|x − 50| − 60**."),
};
const { CH, CU } = makers(QZ, IM);
export const CHAPTERS: GkChapter[] = [
  CH("5.1.1", "gsa"), CH("5.1.2", "tba"), CH("5.1.3", "drg"), CH("5.1.4", "dre"), CU("5.1.5", "rcl"),
  CH("5.2.1", "gpw"), CH("5.2.2", "epw"), CH("5.3.1", "stf"), CH("5.4.1", "taf"), CH("5.4.2", "gaf"),
];
// for later Topics: the V and functions in pieces
export { type Av, aB, aQ, aT, av, mkP, type Pc, pG, rules, vC, vG, vl, wA };
