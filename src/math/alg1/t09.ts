// Math mode M9, Algebra 1 Topic 9
// ==== Topic 9: Solving Quadratic Equations (Common Core A-REI.B.4, C.7, D.11, A-SSE.B.3a, B.3b, A-CED.A.1, N-RN.A.2, F-IF.C.8a). Grade 8 Topic 1 solves
// x² = p and (x − h)² = k² with whole results; Topic 7 factors, Topic 8 reads zeros from graphs and from forms. Topic 9 adds: solutions from tables, also
// to the nearest tenth and by symmetry; the zero product property and its traps; equations that must be rearranged first; functions from their
// zeros; square roots with factors taken out, also with letters, their products and sums; solutions with roots; completing the square; the quadratic
// formula and the discriminant, also with an unknown number k; stories; a parabola and a line, as graph and by calculation. Metric and US: 9.6.3.
// Solutions are an `Sl`: a text and its values. `sl` makes one from numbers and fractions, `su` from (p ± √n)/q, `qs` from a, b and c; `solQ` asks for one
// and leaves out options with the same values. `red` takes the largest square out of a root, `rT` writes k√m; `Mo` is a term with letters and
// a root (`mo` its text, `rtM` the root of a term). `lpP` draws a parabola and a line with the kind `win`. ====
import { type GkChapter, int, pick, type Rnd, shuffled } from "../gk";
import type { IntroPart, Level, Question } from "../course";
import type { CountPic } from "../../render/art-count";
import { cm, D, ex, form, gcd, type Gen, half, I, M, makers, nb, pickQ, Q6, retry, type TCand, tq, u, wq, X, Z, z } from "./shared";
import { iQ, nQ, rad } from "./t06";
import { bi, one, po, pr, pt as poT } from "./t07";
import { dots, fT, gA, gB, line, type Qd, qd, qv, rQ, vT } from "./t08";
import { tab } from "../g8/t02";
import { picQ } from "../g7/t02";

type Ex = Partial<Question>;
type XY = [number, number];
type S3 = [number, number, number];
type Pic = { t: string; pic: CountPic };
const abs = Math.abs, isI = Number.isInteger, r3 = (n: number) => Math.round(n * 1000) / 1000 + 0, sqr = (n: number) => n * n;
const run = (a: number, b: number) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
const num = (v: number) => `${v < 0 ? M : ""}${cm(abs(r3(v)))}`;
const pn = (n: number) => (n < 0 ? `(${num(n)})` : num(n));

// ---- equations as texts ----
const q3 = (a: number, b: number, c: number, v = "x") => nb(poT(po(a, b, c), [v, ""])), eqT = (L: S3, R: S3 = [0, 0, 0]) => nb(`${q3(...L)} = ${q3(...R)}`), E0 = (a: number, b: number, c: number) => eqT([a, b, c]);
const lin = (a: number, b: number, v = "x") => nb(poT(bi(a, b), [v, ""])), br = (a: number, b: number) => `(${lin(a, b)})`;
const ptT = ([x, y]: XY) => nb(`(${num(x)}, ${num(y)})`), pts2 = (a: XY, b: XY) => (a[0] < b[0] ? `${ptT(a)} and ${ptT(b)}` : `${ptT(b)} and ${ptT(a)}`);

// ---- solutions ----
type Sl = { t: string; v: number[] };
type SB = [Sl | undefined, string][];
const NO: Sl = { t: "No real solution", v: [] };
const fx = (n: number, d = 1) => { const g = gcd(abs(n), abs(d)) * (d < 0 ? -1 : 1), a = n / g, b = d / g; return b === 1 ? Z(a + 0) : `${a < 0 ? M : ""}${abs(a)}/${b}`; };
/** whole numbers and fractions [n, d], in order: "−2 and 5", "Only 3" */
const sl = (...l: (number | XY)[]): Sl => {
  const m = new Map<number, string>(); for (const x of l) { const [n, d] = typeof x === "number" ? [x, 1] : x; m.set(r3((n / d) * 1000) / 1000 + 0, fx(n, d)); }
  const s = [...m.entries()].sort((a, b) => a[0] - b[0]), t = s.map((x) => x[1]); return { t: t.length === 1 ? `Only ${t[0]}` : `${t.slice(0, -1).join(", ")} and ${t[t.length - 1]}`, v: s.map((x) => x[0]) };
};
/** √n = k√m */
const red = (n: number): XY => { let k = 1; for (let i = Math.floor(Math.sqrt(n)); i > 1; i--) if (n % (i * i) === 0) { k = i; break; } return [k, n / (k * k)]; };
const rT = (k: number, m: number) => (!k ? "0" : m === 1 ? cm(k) : `${k === 1 ? "" : k === -1 ? M : num(k)}√${m}`), rtN = (n: number) => rT(...red(n));
/** (p ± √n)/q in simplest form */
const su = (p: number, n: number, q = 1): Sl => {
  if (n < 0) return NO; if (q < 0) { p = -p; q = -q; } const [k, m] = red(n); if (n === 0) return sl([p, q]); if (m === 1) return sl([p - k, q], [p + k, q]);
  const g = gcd(gcd(abs(p), k), q), [P, K, Q] = [p / g, k / g, q / g], R = rT(K, m), top = P ? `${Z(P)} ± ${R}` : `±${R}`; return { t: nb(Q === 1 ? top : P ? `(${top})/${Q}` : `${top}/${Q}`), v: [(p - Math.sqrt(n)) / q, (p + Math.sqrt(n)) / q] };
};
const qs = (a: number, b: number, c: number) => su(-b, b * b - 4 * a * c, 2 * a);
const sameS = (a: Sl, b: Sl) => a.v.length === b.v.length && a.v.every((x, i) => abs(x - b.v[i]) < 2e-3);
/** solutions as the answer; `keep`: the first mistakes are always shown */
const solQ = (r: Rnd, l: Level, q: string, a: Sl, bad: SB, why: string, x: Ex = {}, keep = 0) => {
  const o: [Sl, string][] = []; for (const [s, t] of [...bad.slice(0, keep), ...shuffled(r, bad.slice(keep))]) if (s && !sameS(s, a) && !o.some((y) => sameS(y[0], s))) o.push([s, t]);
  return o.length < 3 ? undefined : tq(l, q, a.t, o.slice(0, 3).map(([s, t]): TCand => [s.t, t]), why, x);
};
const askS = (r: Rnd, e: string) => form(r, `What are the solutions of ${e}?`, `Solve ${e}.`, `Which numbers solve ${e}?`);
/** "Kai", "Mei" … */
const who1 = (r: Rnd) => pick(r, ["Ana", "Tao", "Kai", "Lea", "Mei", "Sam"]);
const signs = (p: number, q: number): SB => [[sl(-p, -q), "Both signs are switched."], [sl(p, -q), `The sign of ${abs(q)} is wrong.`], [sl(-p, q), `The sign of ${abs(p)} is wrong.`]];

// ======================= 9.1.1 find solutions using a table =======================
const T2 = (xs: number[], f: (x: number) => number, h: [string, string] = ["x", "y"]) => ({ pic: tab(xs, xs.map(f), h) });
const fst: Gen[] = [
  retry((r, l) => {
    const p = int(r, -5, 3), q = p + int(r, 2, 5), b = -p - q, c = p * q, f = (x: number) => x * x + b * x + c, x0 = p - int(r, 0, 5 - (q - p)); if (!b || !c || p === -q) return undefined; const E = q3(1, b, c), xs = run(x0, x0 + 5);
    return solQ(r, l, form(r, `The table is for y = ${E}. Solve ${eqT([1, b, c])}.`, `This is y = ${E}. For which x is it 0?`), sl(p, q), [[sl(-p, -q), "Read the signs in the row of x again."], [sl(c), "That is y at x = 0. Look for the x-values where y is 0."], [sl(half(r) ? p : q), "There is a second 0 in the row of y."], [sl(p + 1, q - 1), `There y is ${num(f(p + 1))}, not 0.`]], `y is 0 at x = ${Z(p)} and at x = ${Z(q)}.`, T2(xs, f));
  }),
  retry((r, l) => {
    const p = int(r, -5, 3), q = p + int(r, 2, 5), b = -p - q, k = z(r, 2, 15), c = p * q + k, f = (x: number) => x * x + b * x + c, x0 = p - int(r, 0, 5 - (q - p)), xs = run(x0, x0 + 5), z0 = xs.filter((x) => f(x) === 0); if (!b || !c || c === k) return undefined;
    return solQ(r, l, form(r, `The table is for y = ${q3(1, b, c)}. Solve ${eqT([1, b, c], [0, 0, k])}.`, `This is y = ${q3(1, b, c)}. For which x is it ${Z(k)}?`), sl(p, q), [[z0.length ? sl(...z0) : undefined, `There y is 0, not ${Z(k)}.`], [sl(k), `${Z(k)} is the value of y. Look for the x-values below which it stands.`], [sl(half(r) ? p : q), `${Z(k)} stands a second time in the row of y.`], [sl(-p, -q), "Read the signs in the row of x again."], [sl(p + 1, q - 1), `There y is ${num(f(p + 1))}, not ${Z(k)}.`]], `y is ${Z(k)} at x = ${Z(p)} and at x = ${Z(q)}.`, T2(xs, f));
  }),
  retry((r, l) => {
    const a = pick(r, [1, 1, -1, 2, -2]), p = int(r, -9, 4), d = int(r, 5, 7), q = p + d, f = (x: number) => a * (x - p) * (x - q), xs = run(p, p + 4), i = Math.floor(d / 2), m = d % 2 ? p + i : p + i - 1, n = p + q - m; if (!p || !q || p === -q) return undefined;
    return iQ(r, l, form(r, `f is quadratic, and one solution of f(x) = 0 is ${Z(p)}. What is the other one?`, `${Z(p)} is one zero of this quadratic function f. Where is the other zero?`), q, [[p + 5, `The table stops at ${Z(p + 4)}, but the next value is not 0 yet.`], [-p, "The axis of symmetry is not at x = 0."], [n, `There the value is ${num(f(n))}, not 0.`], [f(p + 1), "That is a value of f, not an x."], [q + 1, `Count from the axis again: ${d}/2 to each side.`]], `x = ${Z(m)} and x = ${Z(n)} have the same value, so the axis lies in the middle between them. ${Z(p)} and ${Z(q)} are equally far from it.`, T2(xs, f, ["x", "f(x)"]));
  }),
  retry((r, l) => {
    const p = int(r, -5, 3), q = p + int(r, 2, 5), b = -p - q, k = z(r, 2, 12), c = p * q + k, f = (x: number) => x * x + b * x + c, x0 = p - int(r, 0, 5 - (q - p)), xs = run(x0, x0 + 5), z0 = xs.filter((x) => f(x) === 0), zk = xs.filter((x) => f(x) === -k); if (!b || !c || !(c - k) || k === p || k === q) return undefined;
    return solQ(r, l, form(r, `The table is for y = ${q3(1, b, c)}. Use it to solve ${E0(1, b, c - k)}.`, `This is y = ${q3(1, b, c)}. Which x solve ${E0(1, b, c - k)}?`), sl(p, q), [[z0.length ? sl(...z0) : undefined, `These x solve ${E0(1, b, c)}.`], [zk.length ? sl(...zk) : undefined, `There y is ${Z(-k)}. The sign is wrong.`], [sl(-p, -q), "Read the signs in the row of x again."], [sl(half(r) ? p : q), "The value stands twice in the row of y."], [sl(k), `That is the value of y to look for, not an x.`], [sl(p + 1, q - 1), `There y is ${num(f(p + 1))}, not ${Z(k)}.`]], `${q3(1, b, c - k)} is ${abs(k)} ${k > 0 ? "less" : "more"} than y, so it is 0 where y is ${Z(k)}.`, T2(xs, f));
  }),
  retry((r, l) => {
    const p = int(r, -4, 2), q = p + int(r, 2, 4), m = z(r, 1, 5), n = z(r, 1, 9), b = m - p - q, c = n + p * q, f = (x: number) => x * x + b * x + c, g = (x: number) => m * x + n, x0 = p - int(r, 0, 4 - (q - p)), xs = run(x0, x0 + 4), z0 = xs.filter((x) => f(x) === 0 || g(x) === 0); if (!c || p === -q || q3(1, b, c).length > 12) return undefined;
    return solQ(r, l, form(r, `Use the table to solve ${eqT([1, b, c], [0, m, n])}.`, `For which x is ${eqT([1, b, c], [0, m, n])}? Look at the table.`), sl(p, q), [[z0.length ? sl(...z0.slice(0, 2)) : undefined, "There one of the two sides is 0. The two sides must be equal."], [sl(half(r) ? p : q), "The two sides are equal in a second place, too."], [sl(-p, -q), "Read the signs in the row of x again."], [g(p) !== g(q) ? sl(g(p), g(q)) : undefined, "These are the values of both sides. The solutions are the x-values."], [sl(p + 1, q - 1), `At x = ${Z(p + 1)} the sides are ${num(f(p + 1))} and ${num(g(p + 1))}.`]], `Both sides are ${num(g(p))} at x = ${Z(p)} and ${num(g(q))} at x = ${Z(q)}.`, { pic: { kind: "rtab", heads: ["x", q3(1, b, c), lin(m, n)], rows: [xs, xs.map(f), xs.map(g)].map((w) => w.map((v) => num(v))), xy: true } });
  }),
  retry((r, l) => {
    const p = int(r, -5, 3), q = p + int(r, 3, 5), b = -p - q, k = -p * q, n = pick(r, [2, 3, 4, 5, -1, -2]), f = (x: number) => x * x + b * x, x0 = p - int(r, 0, 5 - (q - p)), xs = run(x0, x0 + 5), zn = xs.filter((x) => f(x) === n * k), z0 = xs.filter((x) => f(x) === 0); if (!b || !k) return undefined;
    return solQ(r, l, form(r, `The table is for y = ${q3(1, b, 0)}. Use it to solve ${eqT([n, n * b, 0], [0, 0, n * k])}.`, `This is y = ${q3(1, b, 0)}. Which x solve ${eqT([n, n * b, 0], [0, 0, n * k])}?`), sl(p, q), [[zn.length ? sl(...zn) : undefined, `There y is ${num(n * k)}, but the left side is ${Z(n)} times y.`], [z0.length ? sl(...z0) : undefined, `There y is 0, not ${num(k)}.`], [sl(half(r) ? p : q), "The value stands twice in the row of y."], [sl(-p, -q), "Read the signs in the row of x again."], [sl(p + 1, q - 1), `There y is ${num(f(p + 1))}, not ${num(k)}.`], [sl(k), "That is the value of y to look for, not an x."]], `Divide both sides by ${Z(n)}: y must be ${num(k)}.`, T2(xs, f));
  }),
];

// ======================= 9.1.2 approximate solutions using a table =======================
/** the positive or only solution nearest to x0 lies in (a, a + 1), away from the ends and from the middle of a tenth */
const good = (s: number) => { const t = s * 10, e = abs(t - Math.round(t)); return e > 0.04 && e < 0.43; }, tenth = (s: number) => Math.round(s * 10) / 10;
const TX = (a: number, b: number, s = 1) => `${num(a)} and ${num(r3(a + s * b))}`;
/** a table of decimals, each written as it is */
const dtab = (xs: number[], ys: number[], h: [string, string]): CountPic => ({ kind: "rtab", heads: h, rows: [xs.map(num), ys.map(num)], xy: true });
const ast: Gen[] = [
  retry((r, l) => {
    const b = z(r, 1, 8), c = z(r, 2, 40), dd = b * b - 4 * c, up = half(r), f = (x: number) => x * x + b * x + c; if (dd <= 0 || red(dd)[1] === 1) return undefined; const s = (-b + (up ? 1 : -1) * Math.sqrt(dd)) / 2, o = -b - s, a = Math.floor(s), i = int(r, 1, 3), x0 = a - i, xs = run(x0, x0 + 5);
    if (abs(s) > 12 || (o > x0 - 1 && o < x0 + 6) || xs.some((x) => abs(f(x)) > 199)) return undefined; const w = [a - 2, a - 1, a + 1, a + 2].filter((x) => x >= x0 && x + 1 <= x0 + 5);
    return pickQ(r, l, form(r, `The table is for y = ${q3(1, b, c)}. Between which integers is a solution of ${E0(1, b, c)}?`, `This is y = ${q3(1, b, c)}. Between which integers is y equal to 0?`), TX(a, 1), w.map((x): TCand => [TX(x, 1), `There y goes from ${num(f(x))} to ${num(f(x + 1))}. It has the same sign at both ends.`]), `y goes from ${num(f(a))} to ${num(f(a + 1))}. The sign changes, so y is 0 between them.`, T2(xs, f));
  }),
  retry((r, l) => {
    const b = z(r, 1, 9), c = z(r, 2, 40), dd = b * b - 4 * c, f = (x: number) => r3(x * x + b * x + c); if (dd <= 0) return undefined; const s = (-b + Math.sqrt(dd)) / 2, a = tenth(s), i = int(r, 1, 3), xs = run(0, 4).map((k) => r3(a + (k - i) / 10)); if (s < 0.6 || s > 12 || !good(s) || isI(a) || Math.min(...xs.map((x) => abs(f(x)))) !== abs(f(a))) return undefined;
    return pickQ(r, l, form(r, `The table is for y = ${q3(1, b, c)}. Which x is closest to a solution of ${E0(1, b, c)}?`, `This is y = ${q3(1, b, c)}. To the nearest tenth, where is y equal to 0?`), num(a), xs.filter((x) => x !== a).map((x): TCand => [num(x), `There y is ${num(f(x))}, and that is farther from 0.`]), `At x = ${num(a)}, y is ${num(f(a))}, the value closest to 0.`, { pic: dtab(xs, xs.map(f), ["x", "y"]) });
  }),
  retry((r, l) => {
    const a2 = pick(r, [1, 1, 2, 3]), b = int(r, 1, 9), k = int(r, 5, 70), f = (x: number) => r3(a2 * x * x + b * x), s = (-b + Math.sqrt(b * b + 4 * a2 * k)) / (2 * a2), a = Math.floor(s * 10) / 10, i = int(r, 1, 3), xs = run(0, 4).map((j) => r3(a + (j - i) / 10)); if (s < 1.4 || abs(s * 10 - Math.round(s * 10)) < 0.05) return undefined; const w = xs.slice(0, 4).filter((x) => x !== r3(a));
    return pickQ(r, l, form(r, `The table is for y = ${q3(a2, b, 0)}. Between which tenths is a solution of ${eqT([a2, b, 0], [0, 0, k])}?`, `This is y = ${q3(a2, b, 0)}. Between which tenths is y equal to ${k}?`), TX(r3(a), 0.1), w.map((x): TCand => [TX(x, 0.1), `There y goes from ${num(f(x))} to ${num(f(r3(x + 0.1)))}. ${k} is not between them.`]), `y goes from ${num(f(r3(a)))} to ${num(f(r3(a + 0.1)))}, and ${k} lies between them.`, { pic: dtab(xs, xs.map(f), ["x", "y"]) });
  }),
  retry((r, l) => {
    const h = z(r, 1, 6), k = int(r, 2, 40), A = pick(r, [1, -1]), s = h + Math.sqrt(k), a = tenth(s), f = (x: number) => r3(A * (sqr(x - h) - k)), i = int(r, 1, 2), xs = run(0, 3).map((j) => r3(a + (j - i) / 10)), v = r3(2 * h - a); if (!good(s) || isI(a) || a === v || !v || abs(f(a)) !== Math.min(...xs.map((x) => abs(f(x)))) || a < 0.4) return undefined;
    return pickQ(r, l, form(r, `The parabola of f has the axis x = ${Z(h)}. About where is the other solution of f(x) = 0?`, `One solution of f(x) = 0 is in the table. The axis is x = ${Z(h)}. About where is the other one?`), num(v), [[num(-a), `The axis is x = ${Z(h)}, not x = 0.`], [num(a), "That solution is in the table. The other one lies on the other side of the axis."], [num(r3(a - h)), "That is the distance from the axis. Go this far to the other side."], [num(r3(2 * h + a)), "Go to the other side of the axis, not farther away from it."], [num(r3(h - a)), `Start at the axis x = ${Z(h)}, not at 0.`]].filter(([t]) => t !== "0") as TCand[], `One solution is about ${num(a)}. It is ${num(r3(a - h))} to the right of the axis, so the other one is ${num(r3(a - h))} to the left.`, { pic: dtab(xs, xs.map(f), ["x", "f(x)"]) });
  }),
  retry((r, l) => {
    const a2 = pick(r, [1, 1, 1, 2]), b = z(r, 1, 9), k = int(r, 11, 90), f = (x: number) => r3(a2 * x * x + b * x), s = (-b + Math.sqrt(b * b + 4 * a2 * k)) / (2 * a2), a = tenth(s); if (!good(s) || isI(a) || s < 1.5) return undefined; const e = s > a ? 0.1 : -0.1, o = r3(a + e), L = eqT([a2, b, 0], [0, 0, k]);
    return pickQ(r, l, form(r, `Which tenth is closest to the positive solution of ${L}?`, `Try numbers: what is the positive solution of ${L}, to the nearest tenth?`), num(a), [o, r3(a - e), r3(a + 2 * e), r3(a - 2 * e), r3(a + 5 * e)].map((x): TCand => [num(x), `For x = ${num(x)}, the left side is ${num(f(x))}.`]), `For x = ${num(a)}, the left side is ${num(f(a))}, and that is closest to ${k}.`);
  }),
  retry((r, l) => {
    const b = int(r, 2, 15), c = int(r, 5, 60), k = int(r, 10, 30) * 10, s = (-b + Math.sqrt(b * b + 4 * (k - c))) / 2, a = tenth(s), f = (x: number) => r3(x * x + b * x + c), s0 = tenth((-b + Math.sqrt(b * b + 4 * k)) / 2); if (!good(s) || isI(a) || s < 2.5) return undefined; const e = s > a ? 0.1 : -0.1, P = q3(1, b, c), [w, t1] = pick(r, [["thousand users", "month"], ["thousand views", "day"], ["thousand members", "week"]]), th = pick(r, ["An app", "A video channel", "A new game"]);
    return pickQ(r, l, form(r, `After x ${t1}s, ${th.toLowerCase()} has ${P} ${w}. After about how many ${t1}s are there ${k} ${w}?`, `${th} has ${P} ${w} x ${t1}s after its start. When does it reach ${k} ${w}, to the nearest tenth of a ${t1}?`), num(a), [[num(s0), `${c} ${w} are there at the start.`], ...[r3(a + e), r3(a - e), r3(a + 10 * e), r3(a - 10 * e), r3(a + 2 * e)].map((x): TCand => [num(x), `For x = ${num(x)}, there are ${num(f(x))} ${w}.`])], `For x = ${num(a)}, the expression is ${num(f(a))}, and that is closest to ${k}.`);
  }),
];

// ======================= 9.2.1 solve a quadratic equation by factoring =======================
const F2 = (p: number, q: number) => pr(["x", ""], bi(1, -p), bi(1, -q));
const sqf: Gen[] = [
  retry((r, l) => {
    const p = z(r, 1, 12), q = z(r, 1, 12), b = -p - q, c = p * q; if (p === q || !b) return undefined; const o = pick(r, [1, 2, 3, 4, 5, 6].filter((x) => c % x === 0 && x !== abs(p) && x !== abs(q)).concat(0)), t = o ? sl(o, c / o) : undefined;
    return solQ(r, l, askS(r, E0(1, b, c)), sl(p, q), [[sl(-p, -q), `The factors are ${F2(p, q)}. Each factor is 0 at the opposite number.`], ...signs(p, q).slice(1), [t, `These two numbers have the product ${Z(c)}, but not the sum ${Z(p + q)}.`]], `${nb(`${F2(p, q)} = 0`)}, so one of the factors must be 0.`, {}, 1);
  }),
  retry((r, l) => {
    const a = int(r, 1, 6), k = z(r, 2, 14), b = a * k, R = half(r); if (a === 1 && k < 0 && R) return undefined; const E = R ? eqT([a, 0, 0], [0, b, 0]) : E0(a, -b, 0);
    return solQ(r, l, askS(r, E), sl(0, k), [[sl(k), "x = 0 is a solution, too. Do not divide by x."], [sl(-k, 0), `x ${k > 0 ? M : "+"} ${abs(k)} is 0 at x = ${Z(k)}.`], [a > 1 ? sl(0, b) : undefined, `Divide by ${a}, too.`], [sl(-k, k), "That would fit x² = a number. Here x is on both sides or in both terms."], [a > 1 ? sl(a, k) : undefined, `The factor ${a} is never 0.`], [sl(0), `x can be another number than 0, too.`]], `${nb(`${a > 1 ? a : ""}x${br(1, -k)} = 0`)}, so x = 0 or x = ${Z(k)}.`, {}, 1);
  }),
  retry((r, l) => {
    const a = int(r, 2, 5), n = z(r, 1, 11), q = z(r, 1, 7), b = -a * q - n, c = n * q; if (gcd(a, abs(n)) > 1 || !b) return undefined; const F = pr(["x", ""], bi(a, -n), bi(1, -q));
    return solQ(r, l, askS(r, E0(a, b, c)), sl([n, a], q), [[sl([-n, a], -q), "The signs are switched. Set each factor equal to 0."], [sl(n, q), `${lin(a, -n)} is 0 at x = ${fx(n, a)}. Divide by ${a}, too.`], [sl([a, n], q), `${lin(a, -n)} = 0 gives x = ${fx(n, a)}, not the other way around.`], [sl([n, a], -q), `The sign of ${abs(q)} is wrong.`], [sl([-n, a], q), `The sign of ${fx(abs(n), a)} is wrong.`]], `${nb(`${F} = 0`)}, so one of the factors must be 0.`);
  }),
  retry((r, l) => {
    const p = z(r, 2, 12), q = z(r, 2, 12), s = p + q, c = p * q; if (p === q || !s) return undefined; const k = half(r) && c < 0, E = k ? nb(`x${br(1, -s)} = ${Z(-c)}`) : pick(r, [eqT([1, 0, c], [0, s, 0]), eqT([1, 0, 0], [0, s, -c]), eqT([1, -s, 0], [0, 0, -c])]);
    return solQ(r, l, askS(r, E), sl(p, q), [...signs(p, q), [k ? sl(-c, s - c) : undefined, "A product can be this number in many ways. Only 0 needs a factor that is 0."], [sl(0, s), `That solves ${E0(1, -s, 0)}. The number ${Z(-c)} is missing.`]], `Bring everything to one side: ${E0(1, -s, c)}, so ${nb(`${F2(p, q)} = 0`)}.`, {}, k ? 4 : 0);
  }),
  retry((r, l) => {
    const a = z(r, 1, 9), b = z(r, 1, 9), p = z(r, 1, 12), k = (p + a) * (p + b), q = -a - b - p; if (a === b || !q || !k || p === q || a + b === 0 || abs(q) > 20) return undefined; const E = nb(`${br(1, a)}${br(1, b)} = ${Z(k)}`);
    return solQ(r, l, askS(r, E), sl(p, q), [[sl(-a, -b), `There the product is 0, not ${Z(k)}.`], [k - a !== k - b ? sl(k - a, k - b) : undefined, `One factor can be ${Z(k)} only if the other one is 1.`], ...signs(p, q)], `Multiply out and subtract ${pn(k)}: ${E0(1, a + b, a * b - k)}. That is ${nb(`${F2(p, q)} = 0`)}.`, {}, 2);
  }),
  retry((r, l) => {
    const p = z(r, 1, 9), q = z(r, 1, 9), b = -p - q, c = p * q; if (p === q || !b) return undefined;
    if (half(r)) return solQ(r, l, askS(r, nb(`${poT(po(1, b, c, 0))} = 0`)), sl(0, p, q), [[sl(p, q), "Take out x first: x = 0 is a solution, too."], [sl(-p, -q, 0), "The signs of two solutions are switched."], [sl(0, p, -q), `The sign of ${abs(q)} is wrong.`], [sl(0, -p, q), `The sign of ${abs(p)} is wrong.`]], `${nb(`x${F2(p, q)} = 0`)}, so one of the three factors must be 0.`, {}, 1);
    const k = int(r, 1, 4), A = k + int(r, 1, 5), m = z(r, 1, 9), n = z(r, 1, 12), d = A - k, L: S3 = [A, d * b + m, d * c + n], R: S3 = [k, m, n]; if (!L[1] || !L[2]) return undefined;
    return solQ(r, l, askS(r, eqT(L, R)), sl(p, q), [...signs(p, q), [sl(0, p + q), `The numbers without x are missing: ${Z(L[2])} and ${Z(n)}.`]], `Bring everything to one side: ${E0(d, d * b, d * c)}. ${d > 1 ? `Divide by ${d}, and factor` : "Factor"}: ${nb(`${F2(p, q)} = 0`)}.`);
  }),
];

// ======================= 9.2.2 solve a quadratic equation using the zero product property =======================
const zpp: Gen[] = [
  retry((r, l) => {
    const n = pick(r, [2, 3, 4, 5, 6, 7, 8, 9, -2, -3, -4, -5]), p = z(r, 1, 12), q = z(r, 1, 12); if (p === q || p === -q || abs(p) === abs(n) || abs(q) === abs(n)) return undefined;
    return solQ(r, l, askS(r, nb(`${Z(n)}${br(1, -p)}${br(1, -q)} = 0`)), sl(p, q), [[sl(-p, -q), `x ${p > 0 ? M : "+"} ${abs(p)} is 0 at x = ${Z(p)}.`], [sl(n, p, q), `The factor ${Z(n)} is never 0, so it gives no solution.`], [sl(0, p, q), `At x = 0, the product is ${num(n * p * q)}, not 0.`], ...signs(p, q).slice(1)], `A product is 0 if one factor is 0. ${Z(n)} is never 0, so one of the parentheses must be.`);
  }),
  retry((r, l) => {
    const a = z(r, 1, 15), b = z(r, 1, 15), [v, w] = pick(r, [["x", "y"], ["a", "b"], ["m", "n"], ["p", "q"]]); if (abs(a) === abs(b)) return undefined; const E = nb(`(${lin(1, -a, v)})(${lin(1, -b, w)}) = 0`), T = (x: number, y: number, o = "or") => `${nb(`${v} = ${Z(x)}`)} ${o} ${nb(`${w} = ${Z(y)}`)}`;
    if (half(r)) return iQ(r, l, form(r, `${E}, and ${v} is not ${Z(a)}. What is ${w}?`, `In ${E}, the first factor is not 0. Which number is ${w}?`), b, [[-b, `${lin(1, -b, w)} must be 0.`], [a, `That belongs to the first factor.`], [-a, "That belongs to the first factor."], [0, `Not ${w} itself, but the whole second factor must be 0.`], [a * b, "Look only at the second factor."]], `The first factor is not 0, so the second one must be: ${nb(`${lin(1, -b, w)} = 0`)}.`);
    return pickQ(r, l, form(r, `${E}. What must be true?`, `What follows from ${E}?`), T(a, b), [[T(a, b, "and"), "One factor that is 0 is enough. Both can be 0, but they do not have to be."], [T(-a, -b), "Each factor is 0 at the opposite number."], [T(0, 0), "Not the letters, but the whole factors must be 0."], [T(b, a), "The two numbers are switched."]], `A product is 0 if at least one of its factors is 0.`);
  }),
  retry((r, l) => {
    const a = int(r, 2, 7), c = int(r, 2, 7), m = z(r, 1, 11), n = z(r, 1, 11); if (gcd(a, abs(m)) > 1 || gcd(c, abs(n)) > 1 || m * c === n * a || m * c === -n * a) return undefined;
    return solQ(r, l, askS(r, nb(`${br(a, -m)}${br(c, -n)} = 0`)), sl([m, a], [n, c]), [[sl([-m, a], [-n, c]), "The signs are switched. Set each factor equal to 0."], [sl(m, n), "Divide by the number in front of x, too."], [sl([a, m], [c, n]), "The fractions are upside down. Divide by the number in front of x."], [sl([m, a], [-n, c]), `Check ${nb(`${lin(c, -n)} = 0`)} again.`], [sl([-m, a], [n, c]), `Check ${nb(`${lin(a, -m)} = 0`)} again.`]], `Either ${nb(`${a}x = ${Z(m)}`)} or ${nb(`${c}x = ${Z(n)}`)}.`);
  }),
  retry((r, l) => {
    const p = z(r, 1, 9), q = z(r, 1, 9), k = int(r, 2, 12), n = who1(r), A = int(r, 2, 6); if (p === q || p === -q) return undefined;
    if (half(r)) return pickQ(r, l, form(r, `To solve ${nb(`${br(1, -p)}${br(1, -q)} = ${k}`)}, ${n} writes ${nb(`${lin(1, -p)} = ${k}`)} or ${nb(`${lin(1, -q)} = ${k}`)}. What is wrong?`, `${n} has ${nb(`${br(1, -p)}${br(1, -q)} = ${k}`)} and continues with ${nb(`${lin(1, -p)} = ${k}`)} or ${nb(`${lin(1, -q)} = ${k}`)}. Where is the mistake?`), "One side must be 0 first", [["Nothing is wrong", `If one factor is ${k}, the product is ${k} only if the other factor is 1.`], ["Both signs must be switched", "The signs are not the problem."], [`Each factor must be ${fx(k, 2)}`, `${fx(k, 2)} and ${fx(k, 2)} add up to ${k}, but this is a product.`], [`Divide both sides by ${k} first`, `Then the product is 1, and that does not help.`]], `Only a product that is 0 tells something about its factors.`);
    const t = pick(r, [0, 1, 2, 3]), [E, v, w]: [string, number, string] = t === 0 ? [`x${br(1, -p)}²${br(A, -A * p)}`, 2, `The factors are 0 at 0 or at ${Z(p)}.`] : t === 1 ? [`${br(1, -p)}²${br(1, -q)}²`, 2, `The factors are 0 at ${Z(p)} or at ${Z(q)}.`] : t === 2 ? [`${A}x${br(1, -p)}${br(1, -q)}`, 3, `The factors are 0 at 0, ${Z(p)} or ${Z(q)}.`] : [`${br(1, -p)}${br(A, -A * p)}`, 1, `Both factors are 0 at ${Z(p)}.`];
    return nQ(r, l, form(r, `How many different numbers solve ${nb(`${E} = 0`)}?`, `${nb(`${E} = 0`)}: how many different solutions are there?`), v, [[4, "Count the different numbers, not the factors."], [v + 1, "Two factors can be 0 at the same number, and a number in front is never 0."], [v + 2, "Two factors can be 0 at the same number, and a number in front is never 0."], [v - 1, "Set every factor equal to 0, also a factor x alone."]], w);
  }),
  retry((r, l) => {
    const m = int(r, 2, 10), q = z(r, 1, 12), sm = half(r), E = sm ? nb(`(x² ${M} ${m * m})${br(1, -q)} = 0`) : nb(`${br(1, -q)}(x² ${M} ${m}x) = 0`); if (abs(q) === m) return undefined; const A = sm ? sl(-m, m, q) : sl(0, m, q);
    return solQ(r, l, askS(r, E), A, sm ? [[sl(m, q), `x² = ${m * m} has a negative solution, too.`], [sl(-m, m, -q), `x ${q > 0 ? M : "+"} ${abs(q)} is 0 at x = ${Z(q)}.`], [sl(m * m, q), `x² must be ${m * m}, not x.`], [sl(-m * m, m * m, q), `Take the square root of ${m * m}.`]] : [[sl(m, q), "The second factor is also 0 at x = 0."], [sl(0, m, -q), `x ${q > 0 ? M : "+"} ${abs(q)} is 0 at x = ${Z(q)}.`], [sl(0, -m, q), `x² ${M} ${m}x is 0 at x = ${m}.`], [sl(-m, m, q), `That would be x² ${M} ${m * m}.`]], sm ? `x² ${M} ${m * m} = 0 gives ${Z(-m)} and ${m}, and the other factor gives ${Z(q)}.` : `x² ${M} ${m}x is x(x ${M} ${m}), so it gives 0 and ${m}. The other factor gives ${Z(q)}.`);
  }),
  retry((r, l) => {
    const p = z(r, 1, 9), k = z(r, 2, 12), a = int(r, 1, 3), n = z(r, 1, 9), c = z(r, 1, 12), P = br(1, -p); if (half(r)) { if (k === p || k === -p) return undefined; return solQ(r, l, askS(r, nb(`x${P} = ${Z(k)}${P}`)), sl(p, k), [[sl(k), `Do not divide by ${P}: it can be 0.`], [sl(p, -k), `Bring ${Z(k)} to the other side: its sign changes.`], [sl(-p, k), `${P} is 0 at x = ${Z(p)}.`], [sl(0, p), `The right side is not 0 at x = 0.`], [sl(-p, -k), "Both signs are switched."]], `Bring everything to one side: ${nb(`${P}${br(1, -k)} = 0`)}.`, {}, 1); }
    const A = a + 1, L = br(A, n), R = br(a === 1 ? 1 : a, c), s = c - n; if (s === p || s === -p || !s || n === c) return undefined;
    return solQ(r, l, askS(r, nb(`${P}${L} = ${P}${R}`)), sl(p, s), [[sl(s), `Do not divide by ${P}: it can be 0.`], [sl(p, -s), `Solve ${nb(`${lin(A, n)} = ${lin(a, c)}`)} again.`], [sl(-p, s), `${P} is 0 at x = ${Z(p)}.`], [sl(p, c + n), `Subtract ${pn(n)} on both sides.`], [sl(p), `The other two factors can be equal, too.`]], `At x = ${Z(p)} both sides are 0. If not, ${nb(`${lin(A, n)} = ${lin(a, c)}`)} must hold, so x = ${Z(s)}.`, {}, 1);
  }),
];

// ======================= 9.2.3 write a quadratic function from its zeros =======================
const fF = (a: number, p: number, q: number) => nb(`f(x) = ${fT(a, p, q)}`), sfF = (a: number, b: number, c: number) => nb(`f(x) = ${q3(a, b, c)}`);
const askZ = (r: Rnd, z0: string) => form(r, `Which function has the zeros ${z0}?`, `A quadratic function has the zeros ${z0}. Which one can it be?`);
const wqz: Gen[] = [
  retry((r, l) => {
    const a = pick(r, [1, 1, 2, 3, -1, -2, 4, 5]), p = z(r, 1, 14), q = z(r, 1, 14); if (abs(p) === abs(q)) return undefined;
    return wq(r, l, askZ(r, sl(p, q).t), fF(a, p, q), [[fF(a, -p, -q), "At a zero p, the factor is x − p. Here both signs are switched."], [fF(a, p, -q), `At x = ${Z(q)}, no factor is 0.`], [fF(a, -p, q), `At x = ${Z(p)}, no factor is 0.`], [nb(`f(x) = ${a === 1 ? "" : a === -1 ? M : Z(a)}x${br(1, -p - q)}`), "This function is 0 at x = 0."]], `The first factor is 0 at x = ${Z(p)}, and the second one at x = ${Z(q)}.`);
  }),
  retry((r, l) => {
    const p = z(r, 1, 12), q = z(r, 1, 12), b = -p - q, c = p * q; if (abs(p) === abs(q)) return undefined;
    return wq(r, l, askZ(r, sl(p, q).t), sfF(1, b, c), [[sfF(1, -b, c), `This function has the zeros ${sl(-p, -q).t}. The number in front of x is the opposite of the sum.`], [sfF(1, b, -c), `The number at the end is the product of the zeros, ${Z(c)}.`], [sfF(1, c, b), "The sum and the product are switched."], [sfF(1, -b, -c), "Both signs are wrong. Multiply the two factors out."]], `Multiply ${F2(p, q)} out.`);
  }),
  retry((r, l) => {
    const a = int(r, 2, 6), m = z(r, 1, 9), q = z(r, 1, 9), S0 = half(r); if (gcd(a, abs(m)) > 1 || abs(q) === abs(m)) return undefined; const fz = (A: number, B: number, Q: number) => (S0 ? sfF(A, B - A * Q, -B * Q) : nb(`f(x) = ${br(A, B)}${br(1, -Q)}`));
    return wq(r, l, askZ(r, sl([m, a], q).t), fz(a, -m, q), [[fz(a, m, -q), "The signs are switched. Put the zeros in."], [fz(1, -m, q), `This function is 0 at ${Z(m)}, not at ${fx(m, a)}.`], ...(abs(m) > 1 ? [[S0 ? sfF(m, -a - m * q, a * q) : nb(`f(x) = ${br(m, -a)}${br(1, -q)}`), `This function is 0 at ${fx(a, m)}.`] as TCand] : []), [fz(a, -m, -q), `The sign of ${abs(q)} is wrong.`], [fz(a, m, q), `The sign of ${abs(m)} is wrong.`]], `x = ${fx(m, a)} means ${nb(`${lin(a, -m)} = 0`)}. That is the first factor, and the second one is ${lin(1, -q)}.`);
  }),
  retry((r, l) => {
    const a = z(r, 1, 6), p = z(r, 1, 7), q = z(r, 1, 7), x0 = half(r) ? 0 : z(r, 1, 6), k = (x0 - p) * (x0 - q), y = a * k; if (abs(p) === abs(q) || !y || abs(a) === 1 && r() < 0.7 || abs(y) > 200 || abs(k) === 1) return undefined;
    return wq(r, l, form(r, `f is quadratic with the zeros ${sl(p, q).t}, and f(${Z(x0)}) = ${Z(y)}. Which function is f?`, `A parabola meets the x-axis at ${sl(p, q).t} and goes through ${ptT([x0, y])}. Which function is it?`), fF(a, p, q), [[fF(1, p, q), `At x = ${Z(x0)}, this function has the value ${Z(k)}.`].filter(() => a !== 1) as TCand, [fF(-a, p, q), `Check the sign: the product of the two factors is ${Z(k)} at x = ${Z(x0)}.`], [fF(a, -p, -q), "The signs in the factors are switched."], [fF(y, p, q), `Divide ${Z(y)} by the product of the two factors.`], [fF(a, p, -q), `At x = ${Z(q)}, no factor is 0.`]].filter((t) => t.length) as TCand[], `At x = ${Z(x0)}, the two factors have the product ${Z(k)}. ${Z(y)} ${D} ${pn(k)} = ${Z(a)}, so ${Z(a)} stands in front.`);
  }),
  retry((r, l) => {
    const [a, d] = pick(r, [[1, 1], [-1, 1], [1, 2], [-1, 2], [2, 1], [-2, 1], [3, 1], [-3, 1]]), h = z(r, 1, 3), Q = qd(a, h, -a * d * d), p = h - d, q = h + d; if (!p || !q || p === -q) return undefined;
    const g = gB(Q, [[p, 0], [h, Q.k], [q, 0]], d + 1), t = (A: number, x: number, y: number) => nb(`${fT(A, x, y)}`);
    return wq(r, l, form(r, "Read the zeros. Which rule does this function have?", "Which product describes this parabola?"), t(a, p, q), [[t(a, -p, -q), "Both signs are switched. Each factor must be 0 at its zero."], [t(-a, p, q), `The graph opens ${a > 0 ? "up" : "down"}, so the number in front is ${a > 0 ? "positive" : "negative"}.`], [t(a, p, -q), `The graph meets the x-axis at ${Z(p)} and ${Z(q)}.`], [t(abs(a) > 1 ? a / abs(a) : 2 * a, p, q), `The vertex has the height ${Z(Q.k)}. Test it.`], [t(a, h, Q.k), "These are the numbers of the vertex, not the zeros."]], `The zeros are ${Z(p)} and ${Z(q)}. At x = ${Z(h)}, the value must be ${Z(Q.k)}.`, g);
  }),
  retry((r, l) => {
    if (half(r)) {
      const h = z(r, 1, 9), n = pick(r, [2, 3, 5, 6, 7, 10, 11, 13]), b = -2 * h, c = h * h - n; if (!c) return undefined;
      return wq(r, l, askZ(r, su(h, n).t), sfF(1, b, c), [[sfF(1, -b, c), `The sum of the zeros is ${Z(2 * h)}, and the number in front of x is its opposite.`], [sfF(1, b, h * h + n), `The product of the zeros is ${h * h} ${M} ${n}, not ${h * h} + ${n}.`], [sfF(1, b, -c), `Check the sign of the product.`], [sfF(1, -h, c), `The two zeros have the sum ${Z(2 * h)}, not ${Z(h)}.`], [sfF(1, b, h * h - n * n), `The square of √${n} is ${n}.`]], `The zeros solve ${nb(`${br(1, -h)}² = ${n}`)}. Multiply out, and bring ${n} to the left.`);
    }
    const a = z(r, 1, 5), d = int(r, 1, 5), h = z(r, 1, 8), k = -a * d * d, p = h - d, q = h + d; if (!p || !q || p === -q || (abs(a) === 1 && d < 3)) return undefined; const g = a > 0 ? "least" : "greatest";
    return wq(r, l, form(r, `f is quadratic with the zeros ${sl(p, q).t}. Its ${g} value is ${Z(k)}. Which function is f?`, `Zeros ${sl(p, q).t}, ${g} value ${Z(k)}: which quadratic function is it?`), fF(a, p, q), [[fF(-a, p, q), `A ${g} value needs a parabola that opens ${a > 0 ? "up" : "down"}.`], [fF(k, p, q), `${Z(k)} is the value in the middle, not the number in front.`], [fF(a, -p, -q), "The signs in the factors are switched."], ...(abs(a) > 1 ? [[fF(a / abs(a), p, q), `At x = ${Z(h)}, this function has the value ${Z(k / abs(a))}.`] as TCand] : [[fF(2 * a, p, q), `At x = ${Z(h)}, this function has the value ${Z(2 * k)}.`] as TCand])], `The vertex lies in the middle, at x = ${Z(h)}. The factors have the product ${Z(-d * d)} there, and ${Z(k)} ${D} ${pn(-d * d)} = ${Z(a)}.`);
  }),
];

// ---- terms with letters and roots ----
type E2 = [number, number];
const L2: [string, string][] = [["x", "y"], ["a", "b"], ["m", "n"], ["p", "q"]];
/** k xⁱyʲ √(m xᵃyᵇ); after a raised number a ×, because "m⁴√(5m)" is drawn as a fourth root */
const mo = (k: number, o: E2, m: number, i: E2 = [0, 0], V = L2[0]) => { const a = poT(one(k, ...o), V), b = poT(one(m, ...i), V); return nb(b === "1" ? a : `${a === "1" ? "" : a === `${M}1` ? M : /[²³⁴-⁹⁰¹]$/.test(a) ? `${a} ${X} ` : a}${rad(2, b)}`); };
/** √(n xᵃyᵇ), a number and letters in front of it, simplified */
const rtM = (c: number, o: E2, n: number, i: E2, V = L2[0]) => { const [k, m] = red(n); return mo(c * k, [o[0] + (i[0] >> 1), o[1] + (i[1] >> 1)], m, [i[0] % 2, i[1] % 2], V); };
const SF = [2, 3, 5, 6, 7, 10, 11, 13, 14, 15], sf = (r: Rnd, hi = 15) => pick(r, SF.filter((x) => x <= hi));
const pw = (v: string, i: number) => (i === 1 ? v : v + ex(i));
/** "x⁵ = x⁴ × x" in words */
const splitL = (v: string, i: number) => (i < 2 ? "" : i % 2 ? `${pw(v, i)} is ${pw(v, i - 1)} times ${v}, and the root of ${pw(v, i - 1)} is ${pw(v, i >> 1)}.` : `The root of ${pw(v, i)} is ${pw(v, i / 2)}.`);
const splitN = (n: number) => { const [k, m] = red(n); return k === 1 ? "" : m === 1 ? `The root of ${n} is ${k}.` : `${n} is ${k * k} times ${m}, and the root of ${k * k} is ${k}.`; };
const say = (...t: string[]) => t.filter(Boolean).join(" ");
const askR = (r: Rnd, e: string, V: [string, string], two: boolean) => { const p = two ? `positive ${V[0]} and ${V[1]}` : `positive ${V[0]}`; return form(r, `Simplify ${e} for ${p}.`, `What is ${e} in simplest form, for ${p}?`); };

// ======================= 9.3.1 simplify radical expressions with variables: square roots =======================
const srv: Gen[] = [
  retry((r, l) => {
    const V = pick(r, L2), k = int(r, 2, 15), i = int(r, 1, 6), j = half(r) ? int(r, 1, 4) : 0; if (i < 2 && !j) return undefined; const n = k * k, T = (c: number, a: number, b: number) => poT(one(c, a, b), V);
    return wq(r, l, askR(r, nb(`√(${T(n, 2 * i, 2 * j)})`), V, j > 0), T(k, i, j), [[T(k, 2 * i, 2 * j), "Take the root of the letters, too: the exponents are halved."], [T(n, i, j), `Take the root of ${n}, too.`], [i !== 2 ? T(k, 2 * i - 2, j) : T(k, i + 1, j), `Do not subtract from the exponent. Halve it.`], [n % 2 ? T(k + 2, i, j) : T(n / 2, i, j), `The root of ${n} is not a half of it. It is the number whose square is ${n}.`]], say(splitN(n), splitL(V[0], 2 * i), j ? splitL(V[1], 2 * j) : ""));
  }),
  retry((r, l) => {
    const V = pick(r, L2), k = int(r, 2, 7), m = sf(r, 7), n = k * k * m, i = pick(r, [3, 5, 7, 9]), h = i >> 1;
    return wq(r, l, askR(r, mo(1, [0, 0], n, [i, 0], V), V, false), rtM(1, [0, 0], n, [i, 0], V), [[mo(k * k, [h, 0], m, [1, 0], V), `Only the root of ${k * k} comes out, and that is ${k}.`], [mo(k, [i - 1, 0], m, [1, 0], V), `The root of ${pw(V[0], i - 1)} is ${pw(V[0], h)}, because the exponent is halved.`], [mo(k, [h, 0], m, [0, 0], V), `One ${V[0]} has no partner. It stays under the root.`], [mo(m, [h, 0], k, [1, 0], V), `${k} comes out, and ${m} stays under the root.`]], say(splitN(n), splitL(V[0], i)));
  }),
  retry((r, l) => {
    const V = pick(r, L2), k = int(r, 2, 8), m = sf(r, 11), n = k * k * m, sw = half(r), o = pick(r, [3, 5, 7]), e = pick(r, [2, 4, 6, 8]), i: E2 = sw ? [o, e] : [e, o], H: E2 = [i[0] >> 1, i[1] >> 1], Rm: E2 = [i[0] % 2, i[1] % 2];
    return wq(r, l, askR(r, mo(1, [0, 0], n, i, V), V, true), rtM(1, [0, 0], n, i, V), [[mo(k, H, m, [Rm[1], Rm[0]], V), `The odd exponent leaves one letter under the root. That is ${V[sw ? 0 : 1]}.`], [mo(k * k, H, m, Rm, V), `Only the root of ${k * k} comes out, and that is ${k}.`], [mo(k, sw ? [H[0], e] : [e, H[1]], m, Rm, V), `The root of ${pw(V[sw ? 1 : 0], e)} is ${pw(V[sw ? 1 : 0], e / 2)}.`], [mo(k, H, m, [0, 0], V), `One ${V[sw ? 0 : 1]} has no partner. It stays under the root.`]], say(splitN(n), splitL(V[0], i[0]), splitL(V[1], i[1])));
  }),
  retry((r, l) => {
    const V = pick(r, L2), k = int(r, 2, 6), m = sf(r, 11), n = k * k * m, c = int(r, 2, 9), a = int(r, 1, 3), i = pick(r, [3, 5, 7]), h = i >> 1;
    return wq(r, l, askR(r, mo(c, [a, 0], n, [i, 0], V), V, false), rtM(c, [a, 0], n, [i, 0], V), [[mo(c + k, [a + h, 0], m, [1, 0], V), `${c} and ${k} are factors. Multiply them.`], [mo(k, [h, 0], m, [1, 0], V), `The ${poT(one(c, a), V)} in front is missing.`], [mo(c * k * k, [a + h, 0], m, [1, 0], V), `Only the root of ${k * k} comes out, and that is ${k}.`], ...(a * h !== a + h ? [[mo(c * k, [a * h, 0], m, [1, 0], V), "Multiply powers by adding their exponents."] as TCand] : []), [mo(c * k, [a + i - 1, 0], m, [1, 0], V), `The root of ${pw(V[0], i - 1)} is ${pw(V[0], h)}.`]], say(splitN(n), splitL(V[0], i), "Multiply with what stands in front."));
  }),
  retry((r, l) => {
    const V = pick(r, L2), k = int(r, 2, 6), m = sf(r, 11), n = k * k * m, d = int(r, 2, 9), i = pick(r, [3, 5, 7]), j = int(r, 1, 3), h = i >> 1; if (gcd(n, d) > 1) return undefined; const B = (c: number, e: number) => `(${poT(one(c, 0, e), V)})`, top = rtM(1, [0, 0], n, [i, 0], V);
    return wq(r, l, askR(r, nb(`√(${poT(one(n, i), V)}/${B(d * d, 2 * j)})`), V, true), nb(`${top}/${B(d, j)}`), [[nb(`${top}/${B(d * d, 2 * j)}`), "Take the root of the denominator, too."], [nb(`${top}/${B(d, 2 * j)}`), `The root of ${pw(V[1], 2 * j)} is ${pw(V[1], j)}.`], [nb(`${mo(k * k, [h, 0], m, [1, 0], V)}/${B(d, j)}`), `Only the root of ${k * k} comes out, and that is ${k}.`], [nb(`${mo(k, [h, 0], m, [0, 0], V)}/${B(d, j)}`), `One ${V[0]} has no partner. It stays under the root.`]], say("Take the root above and below.", splitN(n), splitL(V[0], i), `Below, the root is ${poT(one(d, 0, j), V)}.`));
  }),
  retry((r, l) => {
    const V = pick(r, L2), m = sf(r, 11), a = int(r, 2, 9), v = V[0];
    if (half(r)) { const i = pick(r, [3, 5, 7]), n = a * a * m, E = mo(1, [0, 0], n, [i, 0], V); return nQ(r, l, form(r, `For positive ${v}, ${nb(`√(n${pw(v, i)})`)} is equal to ${rtM(1, [0, 0], n, [i, 0], V)}. What is n?`, `Which number n makes ${nb(`√(n${pw(v, i)})`)} equal to ${rtM(1, [0, 0], n, [i, 0], V)} for positive ${v}?`), n, [[a * m, `${a} must be squared before it goes under the root.`], [a * a + m, `${a * a} and ${m} are factors. Multiply them.`], [a * m * m, `Square ${a}, not ${m}.`], [a * a * m * m, `${m} stands under the root already. Do not square it.`], [2 * a * m, `Square ${a}. Do not double it.`]], `${a} goes under the root as ${a * a}, and ${a * a} times ${m} is ${n}. So the expression is ${E}.`); }
    const b = int(r, 2, 9), c = a - 0, mi = half(r) && c > b, k = mi ? c - b : c + b, o = mi ? M : "+"; if (a === b) return undefined;
    return wq(r, l, askR(r, nb(`${mo(1, [0, 0], a * a * m, [3, 0], V)} ${o} ${mo(1, [1, 0], b * b * m, [1, 0], V)}`), V, false), mo(k, [1, 0], m, [1, 0], V), [[mo(1, [1, 0], (mi ? a * a - b * b : a * a + b * b) * m, [1, 0], V), "Numbers under different roots are not added or subtracted. Simplify each root first."], [mo(a * b, [1, 0], m, [1, 0], V), `Like terms are ${mi ? "subtracted" : "added"}, not multiplied.`], [mo(k, [2, 0], m, [1, 0], V), `Both terms have ${v} in front. ${mi ? "A difference" : "A sum"} keeps it as it is.`], [mo(k, [1, 0], 2 * m, [1, 0], V), "The root is only the common part. It stays as it is."], [mo(mi ? c + b : abs(c - b), [1, 0], m, [1, 0], V), "Look at the sign between the two terms."]], `The terms are ${mo(a, [1, 0], m, [1, 0], V)} and ${mo(b, [1, 0], m, [1, 0], V)}. They are like terms.`);
  }),
];

// ======================= 9.3.2 multiply radical expressions: square roots =======================
/** A + B√m */
const aR = (A: number, B: number, m: number) => nb(m === 1 || !B ? num(A + B) : !A ? rT(B, m) : `${num(A)} ${B < 0 ? M : "+"} ${rT(abs(B), m)}`);
const askM = (r: Rnd, e: string, t = "") => form(r, `Multiply ${e}${t}. What is it in simplest form?`, `What is ${e}${t}, simplified?`, `Which expression is equal to ${e}${t}?`);
const mrs: Gen[] = [
  retry((r, l) => {
    const g = pick(r, [2, 3, 5, 6, 7]), a = g * pick(r, [1, 2, 3, 5]), b = g * pick(r, [1, 2, 3, 5, 7]), n = a * b, [k, m] = red(n); if (a === b || m === 1 || red(a)[0] > 1 || red(b)[0] > 1) return undefined;
    return wq(r, l, askM(r, nb(`√${a} ${X} √${b}`)), rT(k, m), [[rtN(a + b), "Multiply the numbers under the roots. Do not add them."], [rT(k * k, m), `The root of ${k * k} is ${k}.`], [rT(m, k), `${n} is ${k * k} times ${m}: ${k} comes out, and ${m} stays.`], [num(n), "The product still stands under a root."], [rT(2 * k, m), `Only ${k} comes out of the root.`]], `√${a} ${X} √${b} = √${n}. ${splitN(n)}`);
  }),
  retry((r, l) => {
    const g = pick(r, [2, 3, 5, 6, 7]), a = g * pick(r, [1, 2, 3]), b = g * pick(r, [1, 2, 3, 5]), c = int(r, 2, 9), d = int(r, 2, 9), n = a * b, [k, m] = red(n); if (a === b || red(a)[0] > 1 || red(b)[0] > 1) return undefined;
    return wq(r, l, askM(r, nb(`${c}√${a} ${X} ${d}√${b}`)), rT(c * d * k, m), [[rT((c + d) * k, m), `Multiply ${c} and ${d}. Do not add them.`], [rT(c * d * k * k, m), `The root of ${k * k} is ${k}.`], [rT(c * d, m), `The factor ${k} from the root is missing.`], [rT(c * d + k, m), `Multiply ${c * d} by the ${k} from the root.`], [rtN(c * d * n), `${c * d} stands in front of the root, not under it.`]], `${c} ${X} ${d} = ${c * d}, and √${a} ${X} √${b} = √${n}. ${splitN(n)}`);
  }),
  retry((r, l) => {
    const V = pick(r, L2), g = pick(r, [2, 3, 5]), a = g * pick(r, [1, 2, 3]), b = g * pick(r, [1, 2, 3, 5]), n = a * b, [k, m] = red(n), i = int(r, 1, 4), j = int(r, 1, 5), s = i + j, h = s >> 1, o = s % 2; if ((a === b && i === j) || s < 3 || (m === 1 && !o)) return undefined; const P = (c: number, e: number) => mo(1, [0, 0], c, [e, 0], V);
    return wq(r, l, askM(r, nb(`${P(a, i)} ${X} ${P(b, j)}`), ` for positive ${V[0]}`), rtM(1, [0, 0], n, [s, 0], V), [[rtM(1, [0, 0], n, [i * j === s ? s + 2 : i * j, 0], V), "Add the exponents. Do not multiply them."], [mo(k * k, [h, 0], m, [o, 0], V), `The root of ${k * k} is ${k}.`], [mo(k, [s - o, 0], m, [o, 0], V), `The root of ${pw(V[0], s - o)} is ${pw(V[0], h)}.`], [rtM(1, [0, 0], a + b, [s, 0], V), "Multiply the numbers under the roots. Do not add them."]], `The product is ${mo(1, [0, 0], n, [s, 0], V)}. ${say(splitN(n), splitL(V[0], s))}`);
  }),
  retry((r, l) => {
    const a = pick(r, [2, 3, 5, 6, 7]), b = a * pick(r, [2, 3, 5]), c = int(r, 2, 9), [k, m] = red(a * b), s = half(r) ? 1 : -1, o = s > 0 ? "+" : M, T = (x: string, y: string) => nb(`${x} ${o} ${y}`), t = int(r, 1, 4); if (red(b)[0] > 1 || m === a || m === 1) return undefined;
    return wq(r, l, askM(r, nb(`${t > 1 ? t : ""}√${a}(√${b} ${o} ${c})`)), T(rT(t * k, m), rT(t * c, a)), [[T(rT(t * k, m), num(t * c)), `Multiply ${c} by the root, too.`], [T(rT(t * k * k, m), rT(t * c, a)), `√${k * k} is ${k}.`], [T(rtN(a + b), rT(t * c, a)), "Multiply the numbers under the roots. Do not add them."], [T(rT(t * k, m), rT(1, a * c)), `${c} does not stand under a root. It is written in front.`], [nb(`${rT(t * k, m)} ${s > 0 ? M : "+"} ${rT(t * c, a)}`), "Check the sign between the two terms."]], `Multiply both terms: √${a} ${X} √${b} = √${a * b} = ${rT(k, m)}, and the second product has the root √${a}.`);
  }),
  retry((r, l) => {
    const n = sf(r, 13), p = int(r, 1, 9), q = int(r, 1, 9), s = half(r) ? 1 : -1, t = half(r) ? 1 : -1, A = p * q + s * t * n, Bq = s * q + t * p, o = (x: number) => (x > 0 ? "+" : M); if (!Bq || !A || (p === q && s === t)) return undefined;
    return wq(r, l, askM(r, nb(`(${p} ${o(s)} √${n})(${q} ${o(t)} √${n})`)), aR(A, Bq, n), [[aR(p * q - s * t * n, Bq, n), `The last product is ${s * t > 0 ? "" : M}${n}. Check its sign.`], [aR(p * q + s * t * n, 0, n), "The two middle products are missing."], [aR(p * q + s * t * n * n, Bq, n), `√${n} times √${n} is ${n}, not ${n * n}.`], [aR(A, s * q - t * p, n), "Check the signs of the two middle products."], [aR(A, p * q, n), "The two middle products are added, not multiplied."]].filter(([x]) => x !== "0") as TCand[], `Without roots: ${p * q} ${o(s * t)} ${n} = ${num(A)}. With √${n}: ${aR(0, s * q, n)} and ${aR(0, t * p, n)} make ${rT(Bq, n)}.`);
  }),
  retry((r, l) => {
    const a = sf(r, 11), b = sf(r, 11), c = int(r, 1, 5), [k, m] = red(a * b), C2 = c * c * a, s = half(r) ? 1 : -1, F = rT(c, a), o = s > 0 ? "+" : M; if (a === b) return undefined;
    if (half(r)) return iQ(r, l, askM(r, nb(`(${F} + √${b})(${F} ${M} √${b})`)), C2 - b, [[C2 + b, `The last product is negative: ${M}${b}.`], [c * a - b, `The square of ${F} is ${C2}.`], [C2 * C2 - b * b, `The square of a root is the number under it. ${b} is not squared again.`], [c * c - b, `The square of ${F} also has the factor ${a}.`], [a - b, c > 1 ? `The square of ${F} is ${C2}.` : "Check the squares again."]], `The middle products cancel. The squares are ${C2} and ${b}: ${C2} ${M} ${b} = ${num(C2 - b)}.`);
    return wq(r, l, askM(r, nb(`(${F} ${o} √${b})²`)), aR(C2 + b, s * 2 * c * k, m), [[num(C2 + s * b), `The middle term is missing. A square of two terms has three products.`], [aR(C2 + b, s * c * k, m), "The middle product comes twice."], [aR(C2 + s * b, s * 2 * c * k, m), `The square of the last term is positive: ${b}.`], [aR(c * a + b, s * 2 * c * k, m), `The square of ${F} is ${C2}.`], [aR(C2 + b, -s * 2 * c * k, m), "Check the sign of the middle term."]].filter(([x]) => x !== "0") as TCand[], `The squares are ${C2} and ${b}. The middle term is 2 ${X} ${F} ${X} √${b} = ${rT(2 * c * k, m)}.`);
  }),
];

// ======================= 9.3.3 simplify square roots =======================
const ssr: Gen[] = [
  retry((r, l) => {
    const k = int(r, 2, 12), m = sf(r, 15), n = k * k * m; if (n > 999) return undefined;
    return wq(r, l, form(r, `Simplify √${n}.`, `What is √${n} in simplest form?`, `Which expression is equal to √${n}?`), rT(k, m), [[rT(k * k, m), `The root of ${k * k} is ${k}.`], [rT(m, k), `${k} comes out of the root, and ${m} stays.`], [n % 2 ? rT(k + 1, m) : rtN(n / 2), n % 2 ? `The square of ${k + 1} is ${sqr(k + 1)}, not ${k * k}.` : `Half of ${n} is not its root.`], [rT(2 * k, m), `The square of ${2 * k} is ${4 * k * k}, not ${k * k}.`], [rT(k, m * k), `${m * k} has one factor ${k} too many.`]], splitN(n));
  }),
  retry((r, l) => {
    const c = pick(r, [2, 3, 4, 5, 6, 7, 8, 9, -2, -3, -4, -5]), k = int(r, 2, 8), m = sf(r, 13), n = k * k * m, C0 = Z(c);
    return wq(r, l, form(r, `Simplify ${C0}√${n}.`, `What is ${C0}√${n} in simplest form?`), rT(c * k, m), [[rT(c + k, m), `${C0} and ${k} are factors. Multiply them.`], [rT(k, m), `The factor ${C0} in front is missing.`], [rT(c * k * k, m), `The root of ${k * k} is ${k}.`], [rT(c * m, k), `${k} comes out of the root, and ${m} stays.`]].filter(([x]) => !x.startsWith("0") && !x.startsWith("−0")) as TCand[], `${splitN(n)} ${pn(c)} ${X} ${k} = ${Z(c * k)}.`);
  }),
  retry((r, l) => {
    if (half(r)) {
      const k = int(r, 1, 7), m = sf(r, 13), n = k * k * m, d = int(r, 2, 12); if (gcd(k * m, d) > 1) return undefined; const T = (a: number, b: number) => (b === 1 ? rT(a, m) : `${rT(a, m)}/${b}`);
      return wq(r, l, form(r, `Simplify √(${n}/${d * d}).`, `What is √(${n}/${d * d}) in simplest form?`), T(k, d), [[T(k, d * d), `Take the root of ${d * d}, too.`], [k > 1 ? T(k * k, d) : T(1, 2 * d), k > 1 ? `The root of ${k * k} is ${k}.` : `The root of ${d * d} is ${d}.`], [fx(n, d), `${n} still stands under a root.`], [T(k, 2 * d), `The root of ${d * d} is ${d}.`]], `Take the root above and below. ${say(splitN(n), `The root of ${d * d} is ${d}.`)}`);
    }
    const m = sf(r, 11), c = int(r, 2, 24), g = gcd(c, m), T = (a: number, b: number) => { const h = gcd(a, b); return b / h === 1 ? rT(a / h, m) : `${rT(a / h, m)}/${b / h}`; }; if (m / g > 1 && c > 9) return undefined;
    return wq(r, l, form(r, `Write ${c}/√${m} without a root in the denominator.`, `Which expression is equal to ${c}/√${m}, with no root below the line?`), T(c, m), [[rT(c, m), `Below the line, √${m} ${X} √${m} = ${m}. Divide by it.`], [fx(c, m), "Multiply above and below by the root. It stays above the line."], [T(m, c), "The number in front is upside down."], [T(1, m), `The factor ${c} is missing.`], [T(c, m * m), `√${m} times √${m} is ${m}, not ${m * m}.`]], `Multiply above and below by √${m}: that gives ${c}√${m} above and ${m} below.`);
  }),
  retry((r, l) => {
    const c = int(r, 2, 12), m = sf(r, 15), v = c * c * m; if (v > 999) return undefined;
    return nQ(r, l, form(r, `${c}√${m} is the square root of which number?`, `Write ${c}√${m} as one root. Which number stands under it?`), v, [[c * m, `${c} must be squared before it goes under the root.`], [c * c + m, `${c * c} and ${m} are factors. Multiply them.`], [c * m * m, `Square ${c}, not ${m}.`], [c * c * m * m, `${m} stands under the root already. Do not square it.`], [2 * c * m, `Square ${c}. Do not double it.`]], `${c} is √${c * c}, and ${c * c} ${X} ${m} = ${v}.`);
  }),
  retry((r, l) => {
    const m = sf(r, 11), p = int(r, 2, 7), q = int(r, 2, 7), c = int(r, 2, 5), s = half(r) ? 1 : -1, v = c * p + s * q, A = p * p * m, Bq = q * q * m; if (p === q || !v || A > 300 || Bq > 300) return undefined; const o = s > 0 ? "+" : M;
    return wq(r, l, form(r, `Simplify ${nb(`${c}√${A} ${o} √${Bq}`)}.`, `What is ${nb(`${c}√${A} ${o} √${Bq}`)} in simplest form?`), rT(v, m), [[A + s * Bq > 0 ? rT(c * red(A + s * Bq)[0], red(A + s * Bq)[1]) : rT(c * p - s * q, m), A + s * Bq > 0 ? "Numbers under different roots are not added or subtracted. Simplify each root first." : "Look at the sign between the two terms."], [rT(p + s * q || 1, m), `The factor ${c} in front is missing.`], [rT(c * p - s * q, m), "Look at the sign between the two terms."], [rT(c * p * p + s * q * q, m), "Only the roots of the square numbers come out."], [rT(c * (p + s * q) || 1, m), `The ${c} belongs only to the first root.`], [rT(c * p * q, m), `Like terms are ${s > 0 ? "added" : "subtracted"}, not multiplied.`]], `√${A} = ${rT(p, m)} and √${Bq} = ${rT(q, m)}. So it is ${rT(c * p, m)} ${o} ${rT(q, m)}.`);
  }),
  retry((r, l) => {
    const up = half(r), L = shuffled(r, SF).slice(0, 4).map((m) => { const c = int(r, 2, 9); return { t: rT(c, m), v: c * c * m, c, m }; }), s = [...L].sort((a, b) => (up ? b.v - a.v : a.v - b.v)), g = s.map((x) => x.v); if (new Set(g).size < 4 || new Set(L.map((x) => x.c)).size < 3 || Math.max(...g) > 1.6 * Math.min(...g) || g[0] < 30) return undefined;
    const A = s[0]; return pickQ(r, l, form(r, `Which of these products with a root is the ${up ? "greatest" : "least"}?`, `Compare without a calculator: which number is the ${up ? "greatest" : "least"}?`), A.t, s.slice(1).map((x): TCand => [x.t, `Its square is ${x.c * x.c} ${X} ${x.m} = ${x.v}.`]), `Compare the squares. Here it is ${A.c * A.c} ${X} ${A.m} = ${A.v}, the ${up ? "greatest" : "least"} of the four.`);
  }),
];

// ======================= 9.4.1 solve a quadratic equation using square roots =======================
const sqrt1: Gen[] = [
  retry((r, l) => {
    const a = pick(r, [2, 3, 4, 5, 6, 7, -1, -2, -3]), k = int(r, 2, 12), c = z(r, 1, 40), d = a * k * k + c, E = eqT([a, 0, c], [0, 0, d]); if (!d || abs(d) > 999) return undefined; const w = (d + (c > 0 ? c : -c)) / a;
    return solQ(r, l, askS(r, E), sl(-k, k), [[sl(k), `The square of ${Z(-k)} is ${k * k}, too.`], [sl(-k * k, k * k), `x² is ${k * k}. Take the square root.`], [w > 0 && isI(Math.sqrt(w)) ? sl(Math.sqrt(w), -Math.sqrt(w)) : undefined, `Do the opposite with ${pn(c)}.`], [k * k % 2 ? sl(-k - 1, k + 1) : sl(-k * k / 2, k * k / 2), `Look for the number whose square is ${k * k}, not for a half of it.`], [sl(-k - 2, k + 2), `The square of ${k + 2} is ${sqr(k + 2)}, not ${k * k}.`]], `${nb(`${poT(po(a, 0, 0))} = ${num(d - c)}`)}, so x² = ${k * k}.`, {}, 1);
  }),
  retry((r, l) => {
    const k = int(r, 1, 9), m = sf(r, 13), n = k * k * m, a = int(r, 1, 6), c = half(r) ? z(r, 1, 30) : 0, E = eqT([a, 0, c], [0, 0, a * n + c]); if (n > 400 || (a === 1 && !c && k === 1) || a * n + c < 1) return undefined;
    return solQ(r, l, askS(r, E), su(0, n), [[{ t: rtN(n), v: [Math.sqrt(n)] }, "The negative root is a solution, too."], [sl(-n, n), `x² is ${n}. Take the square root.`], [k > 1 ? su(0, k ** 4 * m) : su(0, 4 * n), k > 1 ? `The root of ${k * k} is ${k}.` : `The square of this number is ${4 * n}, not ${n}.`], [a > 1 ? su(0, a * n) : su(0, n + 2 * abs(c)), a > 1 ? `Divide by ${a} first.` : `Do the opposite with ${pn(c)} first.`], [su(0, m * m * k), `${k} comes out of the root, and ${m} stays.`]], `x² = ${n}. ${k > 1 ? splitN(n) : `${n} has no square factor, so the root stays.`}`, {}, 1);
  }),
  retry((r, l) => {
    const h = z(r, 1, 12), k = int(r, 1, 6), m = sf(r, 11), n = k * k * m, B1 = br(1, -h);
    return solQ(r, l, askS(r, nb(`${B1}² = ${n}`)), su(h, n), [[su(-h, n), `Bring ${pn(-h)} to the other side: its sign changes.`], [{ t: nb(`${Z(h)} + ${rtN(n)}`), v: [h + Math.sqrt(n)] }, "The root can also be negative, so there are two solutions."], [su(h, n * n), `Take the square root of ${n}.`], [k > 1 ? su(h, k ** 4 * m) : su(h, 4 * n), k > 1 ? `The root of ${k * k} is ${k}.` : `The square of 2√${n} is ${4 * n}.`], [su(0, n), `The ${Z(h)} is missing.`]], `${lin(1, -h)} is √${n} or ${M}√${n}. ${k > 1 ? `√${n} = ${rtN(n)}. ` : ""}${h > 0 ? "Add" : "Subtract"} ${abs(h)}.`);
  }),
  retry((r, l) => {
    const a = pick(r, [2, 3, 4, 5, -2, -3, -1]), h = z(r, 1, 9), k = int(r, 2, 9), c = z(r, 1, 30), d = a * k * k + c; if (h === k || h === -k || abs(d) > 500) return undefined; const E = nb(`${nb(vT(qd(a, h, c)))} = ${Z(d)}`);
    return solQ(r, l, askS(r, E), sl(h - k, h + k), [[sl(-h - k, -h + k), `${lin(1, -h)} is ${k} or ${Z(-k)}. Do the opposite with ${pn(-h)}.`], [sl(h + k), `${lin(1, -h)} can also be ${Z(-k)}.`], [sl(h - k * k, h + k * k), `The square is ${k * k}, so take its root.`], [sl(-k, k), `These are the values of ${lin(1, -h)}, not of x.`]], `${nb(`${br(1, -h)}² = ${k * k}`)}, so ${lin(1, -h)} is ${k} or ${Z(-k)}.`);
  }),
  retry((r, l) => {
    if (half(r)) {
      const a = pick(r, [1, 2, 3, 4, -1, -2, -3]), d = z(r, 2, 40), no = half(r), T = (w: string, n: number) => nb(`c ${w} ${Z(n)}`), up = (a > 0) === no;
      return pickQ(r, l, form(r, `For which c does ${nb(`${poT(po(a, 0, 0))} + c = ${Z(d)}`)} have ${no ? "no real solution" : "two real solutions"}?`, `${nb(`${poT(po(a, 0, 0))} + c = ${Z(d)}`)} has ${no ? "no real solution" : "two real solutions"}. What do you know about c?`), T(up ? ">" : "<", d), [[T(up ? "<" : ">", d), `Then x² is ${no ? "positive, and there are two solutions" : "negative, and there is no solution"}.`], [T("=", d), "Then x² is 0, and there is exactly one solution."], [T(no ? "<" : ">", 0), `Bring c to the right side, and compare ${Z(d)} with c.`], [T(up ? ">" : "<", -d), `Check the sign of the ${abs(d)}.`]], `${nb(`${poT(po(a, 0, 0))} = ${Z(d)} ${M} c`)}. ${no ? "There is no solution if x² would be negative." : "There are two solutions if x² is positive."}`);
    }
    const p = pick(r, [5, 10, 20, 30, 40, 50, 15, 25]), f = 100 + p, P = int(r, 1, 12) * 400, T = (P * f * f) / 10000, s = half(r) && p !== 5 && p !== 15 && p !== 25; if (!isI(T) || T > 9999) return undefined; const pc = (x: number) => (isI(x * 100) ? `${num(x)}%` : ""), d = 100 - p, T1 = (P * d * d) / 10000;
    if (s) { if (!isI(T1)) return undefined; return pickQ(r, l, form(r, `A machine costs $${cm(P)}. It loses the same percent of its value each year. After 2 years, it is worth $${cm(T1)}. Which percent is it?`, `In 2 years, the value of a machine falls from $${cm(P)} to $${cm(T1)}, by the same percent each year. By which percent?`), pc(p), ([[pc(((P - T1) / P) * 100), "That is the loss in both years together."], [pc(((P - T1) / P) * 50), "The second loss is taken from a smaller value, so do not just halve."], [pc(d), "That is what is left after one year."], [pc((T1 / P) * 100), "That is what is left after two years."]] as TCand[]).filter(([t]) => t), `${cm(P)}(1 ${M} x)² = ${cm(T1)}, so (1 ${M} x)² = ${num((d * d) / 10000)} and 1 ${M} x = ${num(d / 100)}.`); }
    return pickQ(r, l, form(r, `$${cm(P)} grows by the same percent each year. After 2 years, it is $${cm(T)}. Which percent is it?`, `In 2 years, $${cm(P)} grows to $${cm(T)}, by the same percent each year. By which percent?`), pc(p), ([[pc(((T - P) / P) * 100), "That is the growth in both years together."], [pc(((T - P) / P) * 50), "The second growth also comes from the first one, so do not just halve."], [pc(f), "That is the new value after one year. Take away the 100% at the start."], [pc(2 * p), `With ${2 * p}%, the money would grow faster.`]] as TCand[]).filter(([t]) => t), `${cm(P)}(1 + x)² = ${cm(T)}, so (1 + x)² = ${num((f * f) / 10000)} and 1 + x = ${num(f / 100)}.`);
  }),
  retry((r, l) => {
    const a = int(r, 2, 6), b = z(r, 1, 9); if (gcd(a, abs(b)) > 1) return undefined;
    if (half(r)) { const k = int(r, 2, 12); if (k === abs(b)) return undefined; return solQ(r, l, askS(r, nb(`${br(a, b)}² = ${k * k}`)), sl([k - b, a], [-k - b, a]), [[sl([k - b, a]), `${lin(a, b)} can also be ${Z(-k)}.`], [sl([k + b, a], [-k + b, a]), `Do the opposite with ${pn(b)}.`], [sl(k - b, -k - b), `Divide by ${a} at the end.`], [sl([k * k - b, a], [-k * k - b, a]), `The square is ${k * k}, so take its root.`]], `${lin(a, b)} is ${k} or ${Z(-k)}, so ${a}x is ${num(k - b)} or ${num(-k - b)}.`); }
    const k = int(r, 1, 5), m = sf(r, 11), n = k * k * m;
    return solQ(r, l, askS(r, nb(`${br(a, b)}² = ${n}`)), su(-b, n, a), [[su(b, n, a), `Do the opposite with ${pn(b)}.`], [su(-b, n), `Divide by ${a} at the end.`], [su(-b, n * n, a), `Take the square root of ${n}.`], [{ t: nb(`${num(-b)} ± ${rT(k, m)}/${a}`), v: [-b - Math.sqrt(n) / a, -b + Math.sqrt(n) / a] }, `Divide ${Z(-b)} by ${a}, too.`], [su(-b, n, 2 * a), `Divide by ${a}, not by ${2 * a}.`]], `${lin(a, b)} is √${n} or ${M}√${n}. ${b > 0 ? "Subtract" : "Add"} ${abs(b)}, then divide by ${a}.`);
  }),
];

// ======================= 9.5.1 write a quadratic function in vertex form =======================
/** (x − h)² + k with fractions h = n/d and k = m/e as text */
const sqF = (n: number, d: number, m: number, e: number, A = 1) => { const s = (a: number, b: number) => (a ? ` ${a < 0 ? M : "+"} ${fx(abs(a), b)}` : ""); return nb(`${A === 1 ? "" : A === -1 ? M : Z(A)}(x${s(-n, d)})²${s(m, e)}`); };
const askVF = (r: Rnd, e: string) => form(r, `Write ${e} in vertex form. Which rule is it?`, `What is the vertex form of ${e}?`);
const cfS = (Q: Qd): S3 => [Q.a, -2 * Q.a * Q.h, Q.a * Q.h * Q.h + Q.k];
const wvf: Gen[] = [
  retry((r, l) => {
    const h = z(r, 1, 12), k = z(r, 1, 40), Q = qd(1, h, k), [, b, c] = cfS(Q); if (!c || c === k) return undefined;
    return rQ(r, l, askVF(r, sfF(1, b, c)), Q, [[qd(1, -h, k), `(x ${h > 0 ? M : "+"} ${abs(h)})² gives the term ${lin(b, 0)}. Take the sign of this term.`], [qd(1, h, c), `(x ${h > 0 ? M : "+"} ${abs(h)})² already adds ${h * h}. Subtract it again.`], [qd(1, 2 * h, k), `Take half of ${Z(b)} for the parentheses.`], [qd(1, h, c + h * h), `Subtract the ${h * h}. Do not add it.`]], `${Z(b)} ${D} 2 = ${Z(b / 2)}, and its square is ${h * h}. ${num(c)} ${M} ${h * h} = ${num(k)}.`);
  }),
  retry((r, l) => {
    const h = z(r, 1, 15), k = z(r, 1, 90), b = -2 * h, c = h * h + k; if (!c || abs(k) === h * h) return undefined;
    return iQ(r, l, form(r, `${nb(`${q3(1, b, c)} = ${br(1, -h)}² + k`)} for every x. What is k?`, `Which number k makes ${br(1, -h)}² + k equal to ${q3(1, b, c)}?`), k, [[c, `The square alone gives ${h * h} already.`], [c + h * h, `Subtract ${h * h}. Do not add it.`], [h * h - c, `Start with ${num(c)} and subtract ${h * h}, not the other way around.`], [c - 2 * abs(h), `Square ${abs(h)}. Do not double it.`], [c - abs(h), `Subtract the square of ${abs(h)}.`]], `${br(1, -h)}² = ${q3(1, b, h * h)}. ${num(c)} ${M} ${h * h} = ${num(k)}.`);
  }),
  retry((r, l) => {
    const a = int(r, 2, 6), h = z(r, 1, 7), k = z(r, 1, 40), Q = qd(a, h, k), [, b, c] = cfS(Q), s = h > 0 ? M : "+"; if (!c || c === k) return undefined;
    return rQ(r, l, askVF(r, sfF(a, b, c)), Q, [[qd(a, h, c - h * h), `The ${h * h} in the parentheses is multiplied by ${a}. Subtract ${a * h * h}.`], [qd(a, a * h, k), `Take out ${a} first: then half of ${Z(-2 * h)} stands in the parentheses.`], [qd(1, h, k), `The factor ${a} in front is missing.`], [qd(a, -h, k), `(x ${s} ${abs(h)})² gives the term ${lin(b, 0)}. Take the sign of this term.`], [qd(a, h, c), `The square already adds ${a * h * h}. Subtract it again.`]], `${nb(`${a}(${q3(1, -2 * h, 0)}) ${c < 0 ? M : "+"} ${abs(c)}`)}: the square adds ${a} ${X} ${h * h} = ${a * h * h}, and ${num(c)} ${M} ${a * h * h} = ${num(k)}.`);
  }),
  retry((r, l) => {
    const b = pick(r, [1, 3, 5, 7, 9, 11, -1, -3, -5, -7, -9, -11]), c = z(r, 1, 20), K = 4 * c - b * b, t = (n: number, d: number, m: number, e: number) => sqF(n, d, m, e);
    return wq(r, l, askVF(r, sfF(1, b, c)), t(-b, 2, K, 4), [[t(b, 2, K, 4), `Take the sign of the term ${lin(b, 0)}.`], [t(-b, 2, 4 * c + b * b, 4), `Subtract ${b * b}/4. Do not add it.`], [t(-b, 1, K, 4), `Take half of ${Z(b)} for the parentheses.`], [t(-b, 2, 2 * c - b * b, 2), `The square of ${fx(b, 2)} is ${b * b}/4, not ${b * b}/2.`], [t(-b, 2, c, 1), `The square already adds ${b * b}/4. Subtract it again.`]], `Half of ${Z(b)} is ${fx(b, 2)}, and its square is ${b * b}/4. ${num(c)} ${M} ${b * b}/4 = ${fx(K, 4)}.`);
  }),
  retry((r, l) => {
    const a = -int(r, 1, 5), h = z(r, 1, 7), k = z(r, 1, 40), Q = qd(a, h, k), [, b, c] = cfS(Q), n = abs(a) * h * h; if (!c || c === k) return undefined;
    return rQ(r, l, askVF(r, sfF(a, b, c)), Q, [[qd(a, h, c - n), `The square takes away ${n} because of the factor ${Z(a)}. Add ${n} again.`], [qd(a, -h, k), `Take out ${Z(a)}: ${Z(b)} ${D} ${pn(a)} = ${Z(b / a)}. So the sign in the parentheses changes.`], [qd(-a, h, k), "The number in front of x² is negative."], [qd(a, h, c), `The square takes away ${n}. Add it again.`], [a < -1 ? qd(a, h, c + h * h) : qd(a, 2 * h, k), a < -1 ? `The ${h * h} in the parentheses is multiplied by ${Z(a)}.` : `Take half of ${Z(-2 * h)} for the parentheses.`]], `${nb(`${a === -1 ? M : Z(a)}(${q3(1, -2 * h, 0)}) ${c < 0 ? M : "+"} ${abs(c)}`)}: the square changes the value by ${num(-n)}, and ${num(c)} + ${n} = ${num(k)}.`);
  }),
  retry((r, l) => {
    if (half(r)) {
      const a = pick(r, [1, 1, 2, 3, -1, -2]), h = z(r, 1, 8), d = int(r, 2, 8), k = -a * d * d, p = h - d, q = h + d; if (!p || !q) return undefined;
      return rQ(r, l, form(r, `Write ${fF(a, p, q)} in vertex form.`, `What is the vertex form of ${fF(a, p, q)}?`), qd(a, h, k), [[qd(a, -h, k), `The vertex lies in the middle between ${Z(p)} and ${Z(q)}.`], [qd(a, h, -k), `At x = ${Z(h)}, the product has the value ${Z(k)}.`], [qd(a, h, a * p * q), `${Z(a * p * q)} is the value at x = 0, not at the vertex.`], [qd(a, 2 * h, k), `${Z(2 * h)} is the sum of the zeros. Take half of it.`], [a !== 1 ? qd(a, h, -d * d) : qd(a, h, -d), a !== 1 ? `Multiply by the factor ${Z(a)} in front, too.` : `The two factors are ${d} and ${Z(-d)}. Multiply them.`]], `The zeros are ${Z(p)} and ${Z(q)}, so the vertex is at x = ${Z(h)}. There the value is ${a === 1 ? "" : `${Z(a)} ${X} `}${a === 1 ? d : d} ${X} (${M}${d}) = ${Z(k)}.`);
    }
    const p = z(r, 1, 12), c = z(r, 1, 60), k = c - p * p, T = (b: number, m: number) => `${nb(`b = ${Z(b)}`)}, ${nb(`k = ${num(m)}`)}`; if (!k || abs(p) === 2) return undefined;
    return pickQ(r, l, form(r, `${nb(`x² + bx ${c < 0 ? M : "+"} ${abs(c)} = ${br(1, p)}² + k`)} for every x. What are b and k?`, `Find b and k: ${nb(`x² + bx ${c < 0 ? M : "+"} ${abs(c)} = ${br(1, p)}² + k`)} is true for every x.`), T(2 * p, k), [[T(p, k), `The middle term of the square is ${num(2 * p)}x.`], [T(2 * p, c), `The square alone gives ${p * p} already.`], [T(2 * p, c + p * p), `Subtract ${p * p}. Do not add it.`], [T(p * p, k), `b is twice ${Z(p)}, not its square.`], [T(-2 * p, k), "Check the sign of the middle term."]], `${br(1, p)}² = ${q3(1, 2 * p, p * p)}. ${num(c)} ${M} ${p * p} = ${num(k)}.`);
  }),
];

// ======================= 9.5.2 solve a quadratic equation by completing the square =======================
const sqE = (h: number, n: number) => nb(`${br(1, -h)}² = ${num(n)}`);
const askCS = (r: Rnd, e: string) => form(r, `Solve ${e} by completing the square.`, `Complete the square: what are the solutions of ${e}?`);
const stepH = (h: number, n: number) => `Half of ${Z(-2 * h)} is ${Z(-h)}. Add ${h * h} on both sides: ${sqE(h, n)}.`;
const scs: Gen[] = [
  retry((r, l) => {
    const h = z(r, 1, 11), n = int(r, 1, 60), c = h * h - n; if (!c || n === h * h || 2 * n === h * h) return undefined; const E = half(r) ? E0(1, -2 * h, c) : eqT([1, -2 * h, 0], [0, 0, -c]);
    return pickQ(r, l, form(r, `Complete the square in ${E}. Which equation do you get?`, `Which equation has the same solutions as ${E}?`), sqE(h, n), ([[sqE(h, -c), `Add ${h * h} on the right side, too.`], [sqE(-h, n), `The sign in the parentheses is the sign of the term with x.`], [sqE(2 * h, 4 * h * h - c), `Take half of ${Z(-2 * h)} for the parentheses.`], [sqE(h, h * h + c), `Check the sign of the ${abs(c)} on the right side.`], [sqE(h, 2 * abs(h) - c), `Add the square of ${abs(h)}. Do not add its double.`]] as TCand[]).filter(([t]) => !/= −|= 0/.test(t)), stepH(h, n));
  }),
  retry((r, l) => {
    const h = z(r, 2, 15), k = int(r, 2, 18), p = h - k, q = h + k, c = p * q; if (!c || k === abs(h) || abs(c) > 300) return undefined;
    return solQ(r, l, askCS(r, eqT([1, -2 * h, 0], [0, 0, -c])), sl(p, q), [[sl(-p, -q), `${lin(1, -h)} is ${k} or ${Z(-k)}. Do the opposite with ${pn(-h)}.`], [sl(q), `The root can also be ${Z(-k)}.`], [-c > 0 && isI(Math.sqrt(-c)) ? sl(h - Math.sqrt(-c), h + Math.sqrt(-c)) : undefined, `Add ${h * h} on the right side, too.`], [sl(-k, k), `These are the values of ${lin(1, -h)}, not of x.`], [sl(2 * h - k, 2 * h + k), `Half of ${Z(2 * h)} belongs in the parentheses.`]], stepH(h, k * k));
  }),
  retry((r, l) => {
    const h = z(r, 1, 9), n = sf(r, 15), c = h * h - n; if (!c) return undefined;
    return solQ(r, l, askCS(r, E0(1, -2 * h, c)), su(h, n), [[su(-h, n), `Do the opposite with ${pn(-h)} at the end.`], [su(h, h * h + c), `Bring ${pn(c)} to the right side with the other sign.`], [c < 0 ? su(h, -c) : su(h, c), `Add ${h * h} on the right side, too.`], [su(2 * h, n), `Take half of ${Z(-2 * h)} for the parentheses.`], [su(h, n * n), `Take the square root of ${n}.`]], stepH(h, n));
  }),
  retry((r, l) => {
    const h = z(r, 1, 9), k = int(r, 2, 5), m = sf(r, 7), n = k * k * m, c = h * h - n; if (!c || abs(c) > 120) return undefined; const E = pick(r, [eqT([1, 0, c], [0, 2 * h, 0]), eqT([1, 0, 0], [0, 2 * h, -c])]);
    return solQ(r, l, askCS(r, E), su(h, n), [[su(-h, n), `Bring ${lin(2 * h, 0)} to the left side: its sign changes.`], [su(h, k ** 4 * m), `The root of ${k * k} is ${k}.`], [su(h, abs(c)), `Add ${h * h} on the right side, too.`], [su(2 * h, n), `Take half of ${Z(-2 * h)} for the parentheses.`], [su(h, m * m * k), `${k} comes out of the root, and ${m} stays.`]], `${eqT([1, -2 * h, 0], [0, 0, -c])}. ${stepH(h, n)} ${splitN(n)}`);
  }),
  retry((r, l) => {
    const a = pick(r, [2, 3, 4, 5, -1, -2]), h = z(r, 1, 7), n = int(r, 2, 40), c = h * h - n, w = red(n)[1] !== 1; if (!c || (!w && r() < 0.7) || abs(a * c) > 150) return undefined;
    return solQ(r, l, askCS(r, E0(a, -2 * a * h, a * c)), su(h, n), [[su(-h, n), `Do the opposite with ${pn(-h)} at the end.`], [su(a * h, a * a * h * h - a * c), `Divide by ${Z(a)} first. The square needs x², not ${poT(po(a, 0, 0))}.`], [su(h, h * h - a * c), `Divide ${Z(a * c)} by ${Z(a)}, too.`], [su(h, h * h + c), `Bring ${pn(c)} to the right side with the other sign.`], [su(h, n * n), `Take the square root of ${n}.`], [su(2 * h, n), `Take half of ${Z(-2 * h)} for the parentheses.`]], `Divide by ${Z(a)}: ${E0(1, -2 * h, c)}. ${stepH(h, n)}`);
  }),
  retry((r, l) => {
    if (half(r)) {
      const b = pick(r, [1, 3, 5, 7, 9, -1, -3, -5, -7, -9]), c = z(r, 1, 15), n = b * b - 4 * c; if (n < 2 || red(n)[1] === 1) return undefined;
      return solQ(r, l, askCS(r, E0(1, b, c)), su(-b, n, 2), [[su(b, n, 2), `Do the opposite with ${fx(b, 2)} at the end.`], [su(-b, b * b + 4 * c, 2), `Bring ${pn(c)} to the right side with the other sign.`], [su(-b, n), `Half of ${Z(b)} is ${fx(b, 2)}, so the denominator 2 stays.`], [su(-2 * b, n, 2), `Take half of ${Z(b)} for the parentheses.`], [{ t: nb(`${fx(-b, 2)} ± ${rtN(n)}`), v: [-b / 2 - Math.sqrt(n), -b / 2 + Math.sqrt(n)] }, "The root of 1/4 is 1/2, so the root is halved, too."]], `Half of ${Z(b)} is ${fx(b, 2)}. Add ${b * b}/4 on both sides: ${nb(`(x ${b > 0 ? "+" : M} ${abs(b)}/2)² = ${fx(n, 4)}`)}.`);
    }
    const h = z(r, 1, 9), n0 = int(r, 2, 40), c = h * h - n0, i = int(r, 1, 4), g = who1(r); if (!c || red(n0)[1] === 1) return undefined;
    // the lines after the mistake follow from it
    const d1 = i === 1 ? c : -c, n = d1 + (i === 2 ? 0 : h * h), h3 = i === 3 ? 2 * h : h, h4 = i === 4 ? -h3 : h3; if (n < 2 || red(n)[1] === 1) return undefined;
    const L = [eqT([1, -2 * h, 0], [0, 0, d1]), nb(`${q3(1, -2 * h, h * h)} = ${num(n)}`), sqE(h3, n), nb(`x = ${Z(h4)} ± ${rtN(n)}`)], w = [`The ${abs(c)} changes its sign on the other side: ${eqT([1, -2 * h, 0], [0, 0, -c])}.`, `${h * h} must be added on the right side, too: ${num(-c)} + ${h * h} = ${n0}.`, `The square of ${lin(1, -h)} is ${q3(1, -2 * h, h * h)}, so ${Z(-h)} stands in the parentheses.`, `The opposite of ${pn(-h)} is ${Z(h)}, so x = ${Z(h)} ± ${rtN(n0)}.`][i - 1];
    return pickQ(r, l, `${form(r, `${g} solves ${E0(1, -2 * h, c)}. In which line is the mistake?`, `${g} makes one mistake with ${E0(1, -2 * h, c)}. Where?`)}\n${L.map((t, j) => `Line ${j + 1}: ${t}`).join("\n")}`, `Line ${i}`, [1, 2, 3, 4].filter((j) => j !== i).map((j): TCand => [`Line ${j}`, j < i ? `Line ${j} is still right.` : `Line ${j} follows from the line before it. The mistake comes earlier.`]), w);
  }),
];

// ======================= 9.5.3 complete the square =======================
/** a fraction as the answer: the mistakes are texts with other values */
const fQ1 = (r: Rnd, l: Level, q: string, a: XY, c: [XY, string][], w: string) => wq(r, l, q, fx(...a), c.map(([x, t]): TCand => [fx(...x), t]), w);
const cts: Gen[] = [
  retry((r, l) => {
    const n = int(r, 2, 5), neg = half(r), j = int(r, 0, Math.min(5, n * n - 1)), v = n * n - j, c = neg ? [1, 0, 0, 2 * n, j, 0] : [1, 0, 2 * n, 0, j, 0]; if (n === 5 && j > 2) return undefined;
    return nQ(r, l, j ? form(r, `How many more 1-tiles make a square of these tiles?`, `You want to lay a square with all tiles. How many 1-tiles are missing?`) : form(r, "How many 1-tiles do you add to lay a square?", "Complete the square. How many 1-tiles does it need?"), v, [[n * n, j ? `Some 1-tiles are there already: ${j}.` : "Count the x-tiles again."], [n, `${n} is the length of the corner. The corner is a square.`], [2 * n, "That is the number of x-tiles."], [4 * n * n, "Lay half of the x-tiles at each side."], [n * n + j, "Take away the 1-tiles that are there already."]], `Lay ${n} x-tiles at each side of the x²-tile. The empty corner needs ${n} ${X} ${n} = ${n * n} ones${j ? `, and ${j} ${j === 1 ? "is" : "are"} there` : ""}.`, { pic: { kind: "atiles", sets: [c] } });
  }),
  retry((r, l) => {
    const h = z(r, 2, 16), c = z(r, 1, 60), n = h * h;
    return nQ(r, l, form(r, `To complete the square in ${eqT([1, 2 * h, 0], [0, 0, c])}, which number do you add on both sides?`, `${eqT([1, 2 * h, 0], [0, 0, c])}: which number must be added on both sides to get a square on the left?`), n, [[abs(h), `Square ${abs(h)}, too.`], [2 * abs(h), `Take half of ${2 * abs(h)}, then square it.`], [4 * n, `Take half of ${2 * abs(h)} before you square.`], [n + c, `That is the new right side.`], [n - c, "The number on the right side does not change what you add."]], `Half of ${Z(2 * h)} is ${Z(h)}, and its square is ${n}.`);
  }),
  retry((r, l) => {
    const b = pick(r, [1, 3, 5, 7, 9, 11, 13, 15]), s = half(r) ? "+" : M, v = pick(r, ["x", "x", "n", "y"]), T = `${v}² ${s} ${b === 1 ? "" : b}${v}`;
    return fQ1(r, l, form(r, `Which number do you add to ${nb(T)} to get a perfect square?`, `${nb(`${T} + c`)} is the square of a binomial. What is c?`), [b * b, 4], [[[b, 2], "That is half of the number. Square it, too."], [[b * b, 2], "The denominator is squared, too: 2 times 2 is 4."], [[b * b, 1], `Take half of ${b} before you square.`], [[b, 4], `Square ${b}, too.`], [[2 * b, 1], "Take half of the number, and do not double it."]], `Half of ${b} is ${b}/2, and its square is ${b * b}/4.`);
  }),
  retry((r, l) => {
    const h = z(r, 2, 12), c = z(r, 1, 80), v = h * h - c; if (!v || abs(v) === h * h || c === h * h) return undefined; const P = q3(1, 2 * h, c);
    return iQ(r, l, form(r, `Which number must be added to ${P} to make a perfect square?`, `${P} is not a perfect square yet. What do you have to add?`), v, [[h * h, `${num(c)} is there already.`], [h * h + c, `Compare ${h * h} with ${num(c)}: subtract, do not add.`], [2 * abs(h) - c, `Square ${abs(h)}. Do not double it.`], [4 * h * h - c, `Take half of ${2 * abs(h)} before you square.`], [abs(h) - c, `Square ${abs(h)} first.`]], `A perfect square needs ${h * h} at the end, because half of ${Z(2 * h)} is ${Z(h)}. ${h * h} ${M} ${pn(c)} = ${num(v)}.`);
  }),
  retry((r, l) => {
    const d = pick(r, [3, 5, 7, 2, 4]), n = pick(r, [1, 2, 3, 4, 5, 6, 7, 8]), s = half(r) ? "+" : M; if (gcd(n, d) > 1 || n === d) return undefined; const a = fx(n, 2 * d);
    return fQ1(r, l, form(r, `Which number completes the square in ${nb(`x² ${s} (${n}/${d})x`)}?`, `${nb(`x² ${s} (${n}/${d})x + c`)} is a perfect square. What is c?`), [n * n, 4 * d * d], [[[n * n, d * d], `Take half of ${n}/${d} before you square.`], [[n, 2 * d], `That is half of ${n}/${d}. Square it, too.`], [[n * n, 2 * d * d], "Halve first, then square: the 2 is squared, too."], [[n * n, 2 * d], "Square the denominator, too."], [[n, 4 * d], `Halve ${n}/${d} once, and then square.`]], `Half of ${n}/${d} is ${a}, and its square is ${fx(n * n, 4 * d * d)}.`);
  }),
  retry((r, l) => {
    if (half(r)) {
      const a = int(r, 2, 7), h = z(r, 1, 9), c = a * h * h; if (abs(h) === 1 && a < 4) return undefined;
      return nQ(r, l, form(r, `${nb(`${poT(po(a, 2 * a * h, 0))} + c`)} is ${a} times a perfect square. What is c?`, `Which c lets you write ${nb(`${poT(po(a, 2 * a * h, 0))} + c`)} as ${a} times the square of a binomial?`), c, [[h * h, `The square is multiplied by ${a}, so ${h * h} is, too.`], [a * a * h * h, `Take out ${a} first, and halve what is left: ${Z(2 * h)}.`], [a * abs(h), `Square ${abs(h)}, too.`], [4 * a * h * h, `Take half of ${2 * abs(h)} before you square.`], [a + h * h, `Multiply ${h * h} by ${a}. Do not add.`]], `${a}(${q3(1, 2 * h, 0)}) needs ${h * h} in the parentheses, and ${a} ${X} ${h * h} = ${c}.`);
    }
    const n = int(r, 2, 15), d = pick(r, [1, 1, 2, 3, 4]); if (gcd(n, d) > 1) return undefined; const N2 = fx(n * n, d * d);
    return solQ(r, l, form(r, `For which two values of b is ${nb(`x² + bx + ${N2}`)} a perfect square?`, `${nb(`x² + bx + ${N2}`)} is a perfect square. Which numbers can b be?`), sl([-2 * n, d], [2 * n, d]), [[sl([-n, d], [n, d]), "b is twice this number."], [sl([-n * n, 2 * d * d], [n * n, 2 * d * d]), `Take the root of ${N2}, not a half of it.`], [sl([-4 * n, d], [4 * n, d]), `Half of b, squared, must be ${N2}.`], [sl(0, [2 * n, d]), "With b = 0, there is no middle term. But b can be negative."], [sl([-n * n, d * d], [n * n, d * d]), `Take the root of ${N2} and double it.`]], `Half of b must have the square ${N2}, so it is ${fx(n, d)} or ${fx(-n, d)}.`);
  }),
];

// ======================= 9.6.1 solve a quadratic equation using the quadratic formula =======================
const askQF = (r: Rnd, e: string) => form(r, `Solve ${e} with the quadratic formula.`, `Use the quadratic formula: what are the solutions of ${e}?`);
const discT = (a: number, b: number, c: number) => { const D0 = b * b - 4 * a * c; return `b² ${M} 4ac = ${b * b} ${M} 4 ${X} ${pn(a)} ${X} ${pn(c)} = ${num(D0)}`; };
/** the mistakes of the formula */
const qfB = (a: number, b: number, c: number): SB => { const n = b * b - 4 * a * c; return [[su(b, n, 2 * a), `The formula begins with ${M}b, and that is ${Z(-b)}.`], [su(-b, b * b + 4 * a * c, 2 * a), "Watch the signs under the root: b² − 4ac."], [abs(a) > 1 ? su(-b, n, 2) : su(-b, n), abs(a) > 1 ? `Divide by 2a, and that is ${Z(2 * a)}.` : "Divide by 2a, and that is 2."], [abs(a) > 1 ? su(-b, n, a) : undefined, `Divide by 2a, and that is ${Z(2 * a)}.`], [su(-b, b * b - a * c, 2 * a), "The factor 4 under the root is missing."]]; };
const small = (s: SB, hi = 400): SB => s.filter(([x]) => !x || x === NO || x.t.length < 20 && !(x.t.match(/√(\d+)/)?.[1] && Number(x.t.match(/√(\d+)/)![1]) > hi));
const sqq: Gen[] = [
  retry((r, l) => {
    const a = int(r, 2, 9), b = z(r, 1, 12), c = z(r, 1, 15), T = (A: number, B0: number, C0: number) => [nb(`a = ${Z(A)}`), nb(`b = ${Z(B0)}`), nb(`c = ${Z(C0)}`)].join(", "), E = pick(r, [eqT([a, 0, 0], [0, -b, -c]), eqT([a, b, 0], [0, 0, -c]), eqT([a, 0, c], [0, -b, 0])]); if (abs(b) === abs(c) || a === abs(c)) return undefined; const kb = !E.endsWith(eqT([0, 0, 0], [0, 0, -c]).slice(3)) || E.startsWith(poT(po(a, 0, 0)));
    return pickQ(r, l, form(r, `Bring ${E} to the form ax² + bx + c = 0. What are a, b and c?`, `Which numbers a, b and c belong in the quadratic formula for ${E}?`), T(a, b, c), [[T(a, -b, c), kb ? `The equation in standard form is ${E0(a, b, c)}. Check b.` : "The term with x is on the left side already."], [T(a, b, -c), `The equation in standard form is ${E0(a, b, c)}. Check c.`], [T(a, -b, -c), "Bring every term to one side. A term that changes the side changes its sign."], [T(a, c, b), "b stands in front of x, and c stands alone."]], `In standard form, it is ${E0(a, b, c)}.`);
  }),
  retry((r, l) => {
    const b = pick(r, [1, 3, 5, 7, 9, 11, -1, -3, -5, -7, -9, -11]), c = z(r, 1, 12), n = b * b - 4 * c; if (n < 2 || red(n)[0] > 1 || red(n)[1] === 1) return undefined;
    return solQ(r, l, askQF(r, E0(1, b, c)), su(-b, n, 2), small(qfB(1, b, c)), `${discT(1, b, c)}. Divide ${Z(-b)} ± √${n} by 2.`);
  }),
  retry((r, l) => {
    const a = pick(r, [2, 3, 4, 5]), b = pick(r, [1, 3, 5, 7, 9, 11, -1, -3, -5, -7, -9, -11]), c = z(r, 1, 9), n = b * b - 4 * a * c; if (n < 2 || red(n)[0] > 1 || gcd(gcd(a, abs(b)), abs(c)) > 1) return undefined;
    return solQ(r, l, askQF(r, E0(a, b, c)), su(-b, n, 2 * a), small(qfB(a, b, c)), `${discT(a, b, c)}. Divide ${Z(-b)} ± √${n} by 2 ${X} ${a} = ${2 * a}.`);
  }),
  retry((r, l) => {
    const a = int(r, 2, 6), b = 2 * z(r, 1, 7), c = z(r, 1, 11), n = b * b - 4 * a * c; if (n < 8 || red(n)[1] === 1 || gcd(gcd(a, abs(b)), abs(c)) > 1) return undefined; const [k, m] = red(n), A = su(-b, n, 2 * a);
    return solQ(r, l, askQF(r, E0(a, b, c)), A, small([...qfB(a, b, c), [su(-b / 2, n, a), "The root is divided, too, not only the number in front of it."]], 200), `${discT(a, b, c)}, and √${n} = ${rT(k, m)}. So x is ${Z(-b)} ± ${rT(k, m)}, divided by ${2 * a}.`);
  }),
  retry((r, l) => {
    const a = int(r, 2, 6), d = int(r, 2, 5), m = z(r, 1, 9), n = z(r, 1, 9), A = a * d, B0 = -(a * n + d * m), C0 = m * n, D0 = B0 * B0 - 4 * A * C0; if (gcd(a, abs(m)) > 1 || gcd(d, abs(n)) > 1 || !B0 || !D0 || abs(C0) < 6 || A > 24) return undefined; const s = Math.sqrt(D0);
    return solQ(r, l, askQF(r, E0(A, B0, C0)), sl([m, a], [n, d]), [[sl([-m, a], [-n, d]), `The formula begins with ${M}b, and that is ${Z(-B0)}.`], [sl([-B0 - s, A], [-B0 + s, A]), `Divide by 2a, and that is ${2 * A}.`], [sl([-B0 - s, 2], [-B0 + s, 2]), `Divide by 2a, and that is ${2 * A}.`], [sl([a, m], [d, n]), "The fractions are upside down."], [sl([m, a], [-n, d]), `Check the sign of ${fx(abs(n), d)}.`]], `${discT(A, B0, C0)}, and its root is ${s}. So x is ${fx(-B0 - s, 1)} or ${fx(-B0 + s, 1)}, divided by ${2 * A}.`);
  }),
  retry((r, l) => {
    if (half(r)) {
      const a = int(r, 1, 5), b = z(r, 1, 12), c = -int(r, 1, 20), n = b * b - 4 * a * c, v = qs(a, b, c).v, t = v.map(tenth); if (red(n)[1] === 1 || v.some((x) => abs(abs(x * 10 - Math.round(x * 10)) - 0.5) < 0.06) || t.some((x) => isI(x) || abs(x) < 0.3)) return undefined; const T = (x: number, y: number) => { const g = [r3(x), r3(y)].sort((p, q) => p - q); return `${num(g[0])} and ${num(g[1])}`; }, sq0 = Math.sqrt(n);
      return pickQ(r, l, form(r, `Solve ${E0(a, b, c)}. Round to the nearest tenth.`, `What are the solutions of ${E0(a, b, c)}, to the nearest tenth?`), T(t[0], t[1]), [[T(-t[0], -t[1]), `The formula begins with ${M}b, and that is ${Z(-b)}.`], ...(a > 1 ? [[T(tenth((-b - sq0) / 2), tenth((-b + sq0) / 2)), `Divide by 2a, and that is ${2 * a}.`] as TCand] : [[T(tenth(-b - sq0), tenth(-b + sq0)), "Divide by 2a, and that is 2."] as TCand]), [T(tenth(-b - sq0 / (2 * a)), tenth(-b + sq0 / (2 * a))), `Divide ${Z(-b)} by ${2 * a}, too.`], [T(tenth((-b - Math.sqrt(b * b - a * c)) / (2 * a)), tenth((-b + Math.sqrt(b * b - a * c)) / (2 * a))), "The factor 4 under the root is missing."]], `${discT(a, b, c)}. Its root is about ${num(Math.round(sq0 * 100) / 100)}. Divide ${Z(-b)} plus or minus the root by ${2 * a}.`);
    }
    const a = int(r, 2, 5), p = z(r, 1, 7), k = z(r, 1, 12), n = 4 * a * a * p * p + 4 * a * k, E = nb(`${a}x${br(1, -2 * p)} = ${Z(k)}`); if (n < 8 || red(n)[1] === 1 || gcd(a, abs(k)) > 1) return undefined;
    return solQ(r, l, askQF(r, E), su(2 * a * p, n, 2 * a), small([[su(-2 * a * p, n, 2 * a), `The formula begins with ${M}b, and that is ${Z(2 * a * p)}.`], [su(2 * a * p, 4 * a * a * p * p - 4 * a * k, 2 * a), `Bring ${pn(k)} to the left side: c is ${Z(-k)}.`], [sl(0, 2 * p), `There the left side is 0, not ${Z(k)}.`], [su(2 * a * p, n, 2), `Divide by 2a, and that is ${2 * a}.`], [su(2 * p, 4 * p * p + 4 * a * k, 2 * a), `Multiply out: ${a} belongs to both terms.`]], 400), `In standard form, it is ${E0(a, -2 * a * p, -k)}. ${discT(a, -2 * a * p, -k)}.`);
  }),
];

// ======================= 9.6.2 using the discriminant =======================
const KD = ["Two rational solutions", "Two irrational solutions", "One real solution", "No real solution"], HOW = ["The discriminant would be a square number.", "The discriminant would be positive, but no square number.", "The discriminant would be 0.", "The discriminant would be negative."];
const rel = (v: string, w: string, n: number) => nb(`${v} ${w} ${Z(n)}`);
const dsc: Gen[] = [
  retry((r, l) => {
    const a = z(r, 1, 7), b = z(r, 1, 13), c = z(r, 1, 9), n = b * b - 4 * a * c; if (!n || abs(a * c) < 2) return undefined;
    return iQ(r, l, form(r, `What is the discriminant of ${E0(a, b, c)}?`, `Work out the discriminant of ${E0(a, b, c)}.`), n, [[b * b + 4 * a * c, "Watch the signs: the discriminant is b² − 4ac."], [b * b - a * c, "The factor 4 is missing."], [2 * b - 4 * a * c, `Square b. Do not double it.`], [-b * b - 4 * a * c, `The square of ${Z(b)} is positive.`], [(b - 4 * a * c), "Square b, too."]], `${discT(a, b, c)}.`);
  }),
  retry((r, l) => {
    const up = half(r), t = pick(r, [0, 1, 2]), mk = (u0: boolean, k: number) => { for (let i = 0; i < 30; i++) { const Q = qd(u0 ? 1 : -1, int(r, -2, 2), (u0 ? -1 : 1) * (k === 0 ? -int(r, 1, 3) : k === 1 ? 0 : int(r, 1, 3))), g = gA(Q); if (g) return g; } return undefined; };
    const A = mk(up, t), w: [Pic, string][] = []; if (!A) return undefined; const N0 = ["negative", "0", "positive"], sg = `${up ? "positive" : "negative"}`, how = ["the parabola does not meet the x-axis", "the parabola only touches the x-axis", "the parabola meets the x-axis twice"];
    for (const [u0, k] of [[!up, t], [up, (t + 1) % 3], [up, (t + 2) % 3], [!up, (t + 1) % 3]] as [boolean, number][]) { const g = mk(u0, k); if (g) w.push([g, k === t ? `This parabola opens ${u0 ? "up" : "down"}, so a is ${u0 ? "positive" : "negative"}.` : `Here ${how[k]}, so the discriminant is ${N0[k]}.`]); }
    return picQ(r, l, form(r, `a is ${sg}, and the discriminant is ${N0[t]}. Which graph fits?`, `Which parabola has a ${sg} a and ${t === 1 ? "the discriminant 0" : `a ${N0[t]} discriminant`}?`), A, w.slice(0, 3), `If the discriminant is ${N0[t]}, ${how[t]}. It opens ${up ? "up" : "down"}, because a is ${sg}.`);
  }),
  retry((r, l) => {
    const t = int(r, 0, 3), a = int(r, 1, 9), b = z(r, 1, 14), c = z(r, 1, 12), n = b * b - 4 * a * c, k = n < 0 ? 3 : n === 0 ? 2 : red(n)[1] === 1 ? 0 : 1; if (k !== t) return undefined; const E = half(r) ? E0(a, b, c) : eqT([a, b, 0], [0, 0, -c]);
    return pickQ(r, l, form(r, `Use the discriminant: how many solutions does ${E} have, and of which kind?`, `What does the discriminant tell about the solutions of ${E}?`), KD[k], KD.map((x, i): TCand => [x, HOW[i]]).filter((_, i) => i !== k), `${discT(a, b, c)}. ${["That is a square number.", "That is positive, but no square number.", "Then both solutions are the same number.", "A negative number has no real root."][k]}`);
  }),
  retry((r, l) => {
    const a = pick(r, [1, 2, 3, 4, 5, 9, -1, -2]), h = z(r, 1, 9), b = 2 * a * h, k = a * h * h; if (abs(b) > 40 || abs(k) === abs(b)) return undefined;
    return iQ(r, l, form(r, `For which k does ${nb(`${poT(po(a, b, 0))} + k = 0`)} have exactly one real solution?`, `${nb(`${poT(po(a, b, 0))} + k = 0`)} has exactly one real solution. What is k?`), k, [[b * b, "That is only b². Divide it by 4a."], [(b * b) / 4, `Divide by a = ${Z(a)}, too.`], [4 * k, "Divide by 4, too: b² must be equal to 4ac."], [h * h, `Multiply by a = ${Z(a)}.`], [abs(b) / 2, "Square half of b."]], `The discriminant must be 0: ${b * b} ${M} 4 ${X} ${pn(a)} ${X} k = 0, so k = ${b * b} ${D} ${pn(4 * a)} = ${Z(k)}.`);
  }),
  retry((r, l) => {
    const a = pick(r, [1, 2, 3, 4, -1, -2, -3]), h = z(r, 1, 7), b = 2 * a * h, k = a * h * h, two = half(r), w = two === a > 0 ? "<" : ">", v = w === "<" ? ">" : "<"; if (abs(b) > 40) return undefined;
    return pickQ(r, l, form(r, `For which k does ${nb(`${poT(po(a, b, 0))} + k = 0`)} have ${two ? "two real solutions" : "no real solution"}?`, `${nb(`${poT(po(a, b, 0))} + k = 0`)} has ${two ? "two real solutions" : "no real solution"}. What is true for k?`), rel("k", w, k), [[rel("k", v, k), `Then the discriminant is ${two ? "negative" : "positive"}. Test one number for k.`], [rel("k", "=", k), "Then the discriminant is 0, and there is exactly one solution."], [rel("k", w, 4 * k), "Divide by 4, too."], [rel("k", w, 0), `The border is where the discriminant is 0, and that is at k = ${Z(k)}.`]], `The discriminant is ${b * b} ${M} ${pn(4 * a)}k. It is 0 at k = ${Z(k)}, and it must be ${two ? "positive" : "negative"}.`);
  }),
  retry((r, l) => {
    const a = pick(r, [1, 1, 1, 2, 3, 4]), s = int(r, 2, 9), c = a * s * s, k = 2 * a * s, F = `${nb(`${a === 1 ? "" : a}x² + kx + ${c} = 0`)}`, T = (lo: string, x: number, o = false) => (o ? `${rel("k", "<", -x)} or ${rel("k", ">", x)}` : nb(`${Z(-x)} ${lo} k ${lo} ${x}`)); if (c > 150) return undefined;
    if (half(r)) return solQ(r, l, form(r, `For which k does ${F} have exactly one real solution?`, `${F} has exactly one real solution. Which two numbers can k be?`), sl(-k, k), [[sl(-4 * a * c, 4 * a * c), `k² must be ${4 * a * c}. Take the square root.`], [sl(-k / 2, k / 2), "k² must be 4ac, not ac."], [sl(-2 * k, 2 * k), `The square of ${2 * k} is ${4 * k * k}, not ${k * k}.`], [sl(0, k), "With k = 0, there is no real solution. But k can be negative."], [sl(k), `The square of ${Z(-k)} is ${k * k}, too.`]], `The discriminant k² ${M} ${4 * a * c} must be 0, so k² = ${k * k}.`);
    const two = half(r); return pickQ(r, l, form(r, `For which k does ${F} have ${two ? "two real solutions" : "no real solution"}?`, `${F} has ${two ? "two real solutions" : "no real solution"}. What is true for k?`), T("<", k, two), [[T("<", k, !two), `Then the discriminant is ${two ? "negative" : "positive"}. Test one number for k.`], [rel("k", two ? ">" : "<", k), two ? "k can also be a negative number far from 0." : "A negative k far from 0 makes the discriminant positive."], [T("<", k / 2, two), "k² is compared with 4ac, not with ac."], [T("<", 2 * k, two), `The square of ${2 * k} is ${4 * k * k}, not ${k * k}.`]], `The discriminant is k² ${M} ${4 * a * c}. It is 0 at ${Z(-k)} and ${k}, and it must be ${two ? "positive" : "negative"}.`);
  }),
];

// ======================= 9.6.3 solve quadratic equations: word problems =======================
const one1 = (n: number, w: string) => `${cm(n)}${"\u00a0"}${w}`;
const qwp: Gen[] = [
  retry((r, l) => {
    const d = int(r, 2, 14), n = int(r, 3, 22), P = n * (n + d), big = half(r), v = big ? n + d : n;
    return nQ(r, l, form(r, `One positive number is ${d} more than another one. Their product is ${P}. What is the ${big ? "greater" : "smaller"} number?`, `Two positive numbers have the difference ${d} and the product ${P}. Which is the ${big ? "greater" : "smaller"} one?`), v, [[big ? n : n + d, `That is the ${big ? "smaller" : "greater"} number.`], [2 * n + d, "That is the sum of both numbers."], [big ? v + d : v - d, `The difference of the two numbers is ${d}.`], [P % 2 ? Math.round(P / d) : P / 2, "Write an equation: a number times the number plus the difference."], [v + 1, `Test it: the product must be ${P}.`], [v - 1, `Test it: the product must be ${P}.`]], `x(x + ${d}) = ${P} means ${E0(1, d, -P)}, so ${nb(`(x ${M} ${n})(x + ${n + d}) = 0`)}. The positive solution is ${n}, and the numbers are ${n} and ${n + d}.`);
  }),
  retry((r, l) => {
    const [w, lo, hi, un] = u<[string, number, number, string]>(pick(r, [["solar panel", 40, 120, "centimeter"], ["sports hall", 11, 30, "meter"], ["parking lot", 15, 60, "meter"]]), pick(r, [["solar panel", 20, 50, "inch"], ["sports hall", 40, 90, "foot"], ["parking lot", 25, 95, "yard"]])), pl = un === "inch" ? "inches" : un === "foot" ? "feet" : `${un}s`, x = int(r, lo, hi), d = int(r, 3, 24), A = x * (x + d), len = half(r), v = len ? x + d : x;
    return nQ(r, l, form(r, `A ${w} is ${one1(d, pl)} longer than wide. Its area is ${cm(A)} square ${pl}. How ${len ? "long" : "wide"} is it, in ${pl}?`, `The area of a ${w} is ${cm(A)} square ${pl}, and the length is ${one1(d, pl)} more than the width. What is the ${len ? "length" : "width"}, in ${pl}?`), v, [[len ? x : x + d, `That is the ${len ? "width" : "length"}.`], [2 * x + d, "That is the length and the width together."], [len ? v + d : v - d, `The length is ${d} more than the width.`], [v + 10, `Test it: the area must be ${cm(A)}.`], [v - 10, `Test it: the area must be ${cm(A)}.`], [4 * x + 2 * d, "That is the distance around it."]], `With the width x, the area is x(x + ${d}) = ${cm(A)}. The solutions are ${x} and ${Z(-x - d)}, and a width is positive. So the sides are ${x} and ${x + d}.`);
  }),
  retry((r, l) => {
    const g = u(5, 16), T = int(r, 3, 9), s = int(r, 1, 2), b = g * (T - s), c = g * T * s, H = q3(-g, b, c, "t"), un = u("meters", "feet"), [s0, it] = pick(r, [["A ball is thrown up from a roof", "it"], ["A model rocket starts from a tower", "it"], ["A firework is shot up from a platform", "it"]]); if (b <= 0) return undefined;
    return nQ(r, l, form(r, `${s0}. After t seconds, ${it} is ${H} ${un} high. After how many seconds does ${it} land?`, `${s0}. Its height in ${un} is ${H}, with t in seconds. When does ${it} reach the ground?`), T, [[s, `t = ${Z(-s)} is a solution of the equation, but it lies before the start.`], [T - s, "The number at the end is not 0. Use the whole expression."], [T + s, `The factors are t ${M} ${T} and t + ${s}.`], [c, `That is the height at the start, in ${un}.`], [T + 1, `At t = ${T}, the height is 0 already.`], [T - 1, `At t = ${T - 1}, the height is still ${g * (s + T - 1)} ${un}.`]], `The height is 0: divide ${nb(`${H} = 0`)} by ${Z(-g)}: ${eqT([1, s - T, -T * s]).replace(/x/g, "t")}. The solutions are ${T} and ${Z(-s)}, and the time is positive.`);
  }),
  retry((r, l) => {
    const p = int(r, 4, 20), d = pick(r, [2, 4, 5, 10]), x = int(r, 1, 9), o = int(r, 1, 12), S0 = x + o + p, n = d * S0, R0 = (p + x) * (n - d * x), [w, who2] = pick(r, [["tickets", "A theater"], ["T-shirts", "A band"], ["day passes", "A climbing hall"], ["mugs", "An online shop"]]); if (o <= x || n > 320) return undefined;
    return nQ(r, l, form(r, `${who2} sells ${n} ${w} at $${p}. Each dollar more on the price means ${d} fewer ${w}. What is the lowest price, in dollars, that brings in $${cm(R0)}?`, `At $${p}, ${who2.toLowerCase()} sells ${n} ${w}, and with each dollar more, ${d} fewer. It wants to take in $${cm(R0)}. What is the lowest price for that, in dollars?`), p + x, [[p + o, "That price brings in the same money, but it is not the lowest one."], [x, `That is how much the price rises. Add it to $${p}.`], [o, "That is a rise of the price, and there is a smaller one."], [p + x + 1, `Test it: price times number must be ${cm(R0)}.`], [p + x - 1, `Test it: price times number must be ${cm(R0)}.`]], `(${p} + x)(${n} ${M} ${d}x) = ${cm(R0)} has the solutions ${x} and ${o}. The smaller rise gives the price ${p} + ${x} = ${p + x}.`);
  }),
  retry((r, l) => {
    const [w, un] = u(pick(r, [["photo", "centimeters"], ["painting", "centimeters"], ["pool", "meters"]]), pick(r, [["photo", "inches"], ["painting", "inches"], ["pool", "feet"]])), a = int(r, 8, 30), b = a + int(r, 2, 14), x = int(r, 1, 6), T = (a + 2 * x) * (b + 2 * x), F = w === "pool" ? "path" : "frame", o = -(a + b) / 2 - x, half1 = a * b;
    return nQ(r, l, form(r, `A ${w} is ${a} by ${b} ${un}. With a ${F} of the same width all around, the area is ${cm(T)} square ${un}. How wide is the ${F}, in ${un}?`, `A ${F} of equal width goes around a ${w} of ${a} by ${b} ${un}. Together they cover ${cm(T)} square ${un}. What is the width of the ${F}, in ${un}?`), x, [[2 * x, `The ${F} is on both sides, so each side gets half of that.`], [T - half1, `That is the area of the ${F} alone.`], [x + 1, `Test it: the whole area must be ${cm(T)}.`], [x + 2, `Test it: the whole area must be ${cm(T)}.`], [x - 1, `Test it: the whole area must be ${cm(T)}.`], [a + 2 * x, "That is the shorter side with the frame.".replace("frame", F)]], `(${a} + 2x)(${b} + 2x) = ${cm(T)}. The solutions are ${x} and ${num(o * 1)}, and a width is positive. Then the sides are ${a + 2 * x} and ${b + 2 * x}.`);
  }),
  retry((r, l) => {
    if (half(r)) {
      const [p, q, h0] = pick(r, [[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25], [20, 21, 29], [9, 40, 41], [12, 35, 37]]), k = int(r, 1, h0 > 20 ? 2 : 6), [a, b, h] = [p * k, q * k, h0 * k], d = b - a, un = u("meters", "feet"), th = pick(r, [["A rectangular screen", "diagonal"], ["A rectangular garden", "diagonal"]]); if (h < 10 || !th) return undefined;
      return nQ(r, l, form(r, `One leg of a right triangle is ${one1(d, d === 1 ? un.replace("feet", "foot").replace("meters", "meter") : un)} longer than the other. The hypotenuse is ${one1(h, un)}. How long is the shorter leg, in ${un}?`, `${th[0]} is ${one1(d, d === 1 ? un.replace("feet", "foot").replace("meters", "meter") : un)} longer than wide, and its ${th[1]} is ${one1(h, un)}. How wide is it, in ${un}?`), a, [[b, "That is the longer side."], [h - d, "The three sides follow the Pythagorean theorem. Do not just subtract."], [a + 1, `Test it: the two squares must add up to ${cm(h * h)}.`], [a - 1, `Test it: the two squares must add up to ${cm(h * h)}.`], [a + b, "That is the sum of the two sides."], [d, "That is the difference of the two sides."]], `${nb(`x² + (x + ${d})² = ${cm(h * h)}`)}. The solutions are ${a} and ${Z(-b)}, and a length is positive.`);
    }
    const g = u(5, 16), t1 = int(r, 1, 4), e = int(r, 2, 7), t2 = t1 + e, b = g * (t1 + t2), c = int(r, 0, 4) * u(5, 10), H = c + g * t1 * t2, un = u("meters", "feet"), E = q3(-g, b, c, "t"), th = pick(r, ["A firework", "A model rocket", "A flare"]);
    return nQ(r, l, form(r, `${th} is ${E} ${un} high after t seconds. For how many seconds is it higher than ${one1(H, un)}?`, `The height of ${th.toLowerCase()} is ${E} ${un} after t seconds. How many seconds does it stay above ${one1(H, un)}?`), e, [[t2, `It passes this height on the way up, too: after ${t1} ${t1 === 1 ? "second" : "seconds"}.`], [t1, "That is when it reaches this height for the first time."], [t1 + t2, "Subtract the two times. Do not add them."], [e + 1, "Find the two times, and subtract them."], [e - 1, "Find the two times, and subtract them."]], `${nb(`${E} = ${H}`)} has the solutions ${t1} and ${t2}. Between these two times it is higher: ${t2} ${M} ${t1} = ${e}.`);
  }),
];

// ======================= 9.7 a parabola and a line =======================
/** the line y = mx + n in the window, from edge to edge */
const lnC = (m: number, n: number, wx: XY, wy: XY): XY[] => { const xs = m ? [...wx, (wy[0] - n) / m, (wy[1] - n) / m] : [...wx], ok = xs.filter((x) => x >= wx[0] - 1e-9 && x <= wx[1] + 1e-9 && m * x + n >= wy[0] - 1e-9 && m * x + n <= wy[1] + 1e-9).sort((a, b) => a - b); return ok.length < 2 ? [] : [ok[0], ok[ok.length - 1]].map((x): XY => [r3(x), r3(m * x + n)]); };
/** a parabola with the line through its points at p and q */
type PL = { Q: Qd; m: number; n: number; p: number; q: number; P: XY; R: XY };
const plOf = (Q: Qd, p: number, q: number): PL => { const m = Q.a * (p + q - 2 * Q.h), P: XY = [p, qv(Q, p)], R: XY = [q, qv(Q, q)]; return { Q, m: m + 0, n: P[1] - m * p + 0, p, q, P, R }; };
/** the window: vertex, the dots `ps` and room around them */
const lpP = (Q: Qd, m: number, n: number, ps: XY[], pt2?: XY[]): Ex | undefined => {
  const e = Q.a > 0 ? 1 : -1, al: XY[] = [[Q.h, Q.k], ...ps], X1 = al.map((x) => x[0]), Y1 = al.map((x) => x[1]), wx: XY = [Math.min(-1, ...X1.map((x) => x - 1), Q.h - 2), Math.max(1, ...X1.map((x) => x + 1), Q.h + 2)], wy: XY = [Math.min(-1, ...Y1.map((y) => y - 1), e < 0 ? Q.k - 5 : Q.k - 1), Math.max(1, ...Y1.map((y) => y + 1), e > 0 ? Q.k + 5 : Q.k + 1)];
  const c = lnC(m, n, wx, wy); if (wx[1] - wx[0] > 9 || wy[1] - wy[0] > 12 || c.length < 2 || c[1][0] - c[0][0] < 2) return undefined; const g = pt2 ?? ps; return { pic: { kind: "win", x: wx, y: wy, crv: [line(Q, wx, wy), c], pts: [[Q.h, Q.k]], pt2: g } };
};
const rndPL = (r: Rnd, as = [1, 1, -1]) => { const Q = qd(pick(r, as), int(r, -2, 2), int(r, -4, 4)), p = Q.h - int(r, -1, 3), q = p + int(r, 2, 4); return plOf(Q, p, q); };
const yL = (m: number, n: number) => nb(`y = ${lin(m, n)}`), ln0 = (m: number, n: number) => (m || n ? lin(m, n) : "0");
/** the two points and the mistakes */
const ptB = ({ P, R, Q }: PL): TCand[] => { const sw = ([x, y]: XY): XY => [y, x]; return [[pts2([P[0], R[1]], [R[0], P[1]]), "Each x has its own y. The two heights are switched."], [pts2(sw(P), sw(R)), "x and y are switched. x always comes first."], [pts2([-P[0], P[1]], [-R[0], R[1]]), "Check the signs of the x-values."], [pts2([P[0], -P[1]], [R[0], -R[1]]), "Check the signs of the y-values."], [pts2([P[0], 0], [R[0], 0]), "The points do not lie on the x-axis. Find y, too."], [pts2([Q.h, Q.k], R), `${ptT([Q.h, Q.k])} is the vertex of the parabola, and the line does not go through it.`]]; };
const ptQ = (r: Rnd, l: Level, q: string, s: PL, w: string, x: Ex = {}) => { const A = pts2(s.P, s.R), key = (t: string) => t; return pickQ(r, l, q, A, ptB(s).filter(([t], i) => key(t) !== A && (i !== 5 || (s.P[0] !== s.Q.h && s.R[0] !== s.Q.h && s.m * s.Q.h + s.n !== s.Q.k)) && !(s.P[1] === s.R[1] && i === 0)), w, x); };

// ======================= 9.7.1 solve a system of linear and quadratic equations by graphing =======================
const NSOL = ["No solution", "One solution", "Two solutions", "Infinitely many solutions"];
const parT = (Q: Qd) => (Q.h ? vT(Q) : q3(Q.a, 0, Q.k));
/** both graphs as an answer */
const slA = (Q: Qd, m: number, n: number): Pic | undefined => { const g = gA(Q), wx: XY = [-3, 3], wy: XY = [-5, 5], c = lnC(m, n, wx, wy), g2 = run(-3, 3).map((x): XY => [x, m * x + n]).filter(([, y]) => abs(y) <= 5), a = g2[0], b = g2[g2.length - 1]; if (!g || c.length < 2 || g2.length < 3) return undefined; const k = g.pic as Extract<CountPic, { kind: "win" }>; return { t: `${g.t}; line through ${ptT(a)} and ${ptT(b)}`, pic: { ...k, crv: [k.crv[0], c], pt2: [a, b] } }; };
const slg: Gen[] = [
  retry((r, l) => {
    const s = rndPL(r), g = lpP(s.Q, s.m, s.n, [s.P, s.R]); if (!g || abs(s.m) > 3) return undefined;
    return ptQ(r, l, form(r, "Where do the parabola and the line meet?", "Which points are the solutions of this system?"), s, "Both graphs go through these two points. Read x first, then y.", g);
  }),
  retry((r, l) => {
    const t = pick(r, [0, 1, 2]), a = pick(r, [1, -1]), Q = qd(a, int(r, -2, 2), int(r, -3, 3)), m = z(r, 0, 2), x0 = Q.h + m / (2 * a); if (t === 1 && !isI(x0)) return undefined; const n0 = qv(Q, x0) - m * x0, n = r3(n0 + (t === 1 ? 0 : (t === 2 ? 1 : -1) * a * (isI(x0) ? int(r, 2, 4) : int(r, 2, 3) + 0.25))) + 0; if (!isI(n)) return undefined;
    const gp = run(-9, 9).map((x): XY => [x, m * x + n]).filter(([x, y]) => abs(x - Q.h) <= 2 && abs(y - Q.k) <= 6), g = t === 1 ? lpP(Q, m, n, [[x0, m * x0 + n]]) : gp.length > 1 ? lpP(Q, m, n, [], [gp[0], gp[gp.length - 1]]) : undefined; if (!g) return undefined; const p = g.pic as Extract<CountPic, { kind: "win" }>; if (t === 2) { const d = Math.sqrt((n - n0) / a), ys = [x0 - d, x0 + d]; if (ys.some((x) => x < p.x[0] + 0.3 || x > p.x[1] - 0.3 || m * x + n < p.y[0] + 0.3 || m * x + n > p.y[1] - 0.3)) return undefined; } if (p.pt2!.some(([x, y]) => x < p.x[0] || x > p.x[1] || y < p.y[0] || y > p.y[1])) return undefined;
    const W0 = ["The graphs would have no point in common.", "The line would touch the parabola in exactly one point.", "The line would cut through both arms of the parabola or cross it twice.", "A line and a parabola are never the same graph."];
    return pickQ(r, l, form(r, "How many solutions does this system have?", "How many pairs (x, y) solve both equations?"), NSOL[t], NSOL.map((x, i): TCand => [x, W0[i]]).filter((_, i) => i !== t), ["The line and the parabola have no point in common.", "The line touches the parabola in one point.", "The line meets the parabola in two points."][t], g);
  }),
  retry((r, l) => {
    const s = rndPL(r), g = lpP(s.Q, s.m, s.n, [s.P, s.R]), { Q, m, n } = s; if (!g || !m || abs(m) > 3 || !Q.k || !n) return undefined; const T = (A: Qd, u0: number, v: number) => nb(`${parT(A)} = ${ln0(u0, v)}`), S1 = (A: Qd, u0: number, v: number) => { const c = cfS(A); return qs(c[0], c[1] - u0, c[2] - v); }, A0 = S1(Q, m, n);
    const w = ([[Q, -m, n, `The slope of the line is ${Z(m)}.`], [Q, m, -n, `The line meets the y-axis at ${Z(n)}.`], [qd(Q.a, Q.h, -Q.k), m, n, `The vertex of the parabola is ${ptT([Q.h, Q.k])}.`], [qd(Q.a, -Q.h, Q.k), m, n, `The vertex of the parabola is ${ptT([Q.h, Q.k])}.`], [qd(-Q.a, Q.h, Q.k), m, n, `The parabola opens ${Q.a > 0 ? "up" : "down"}.`], [Q, 0, n, `The line is not horizontal. Its slope is ${Z(m)}.`]] as [Qd, number, number, string][]).filter(([A, u0, v]) => !sameS(S1(A, u0, v), A0)).map(([A, u0, v, t]): TCand => [T(A, u0, v), t]);
    return pickQ(r, l, form(r, "Which equation is solved by the x-values of the two points?", "Which equation do you solve with this graph?"), T(Q, m, n), w, `The parabola is ${nb(`y = ${parT(Q)}`)}, and the line is ${yL(m, n)}. At the points, both sides have the same value.`, g);
  }),
  retry((r, l) => {
    const Q = qd(pick(r, [1, -1]), int(r, -1, 1), z(r, 1, 3)), m = z(r, 1, 2), n = z(r, 1, 3), A = slA(Q, m, n), w: [Pic, string][] = []; if (!A) return undefined;
    for (const [q, u0, v, t] of [[Q, -m, n, `The line has the slope ${Z(m)}, so it ${m > 0 ? "rises" : "falls"}.`], [Q, m, -n, `The line meets the y-axis at ${Z(n)}.`], [qd(Q.a, Q.h, -Q.k), m, n, `The vertex of the parabola is ${ptT([Q.h, Q.k])}.`], [qd(-Q.a, Q.h, Q.k), m, n, `The parabola opens ${Q.a > 0 ? "up" : "down"}.`], ...(Q.h ? [[qd(Q.a, -Q.h, Q.k), m, n, `The vertex of the parabola is ${ptT([Q.h, Q.k])}.`]] : [])] as [Qd, number, number, string][]) { const g = slA(q, u0, v); if (g) w.push([g, t]); }
    return picQ(r, l, form(r, `Which graph shows ${nb(`y = ${parT(Q)}`)} and ${yL(m, n)}?`, `Which graph shows the system ${nb(`y = ${parT(Q)}`)}, ${yL(m, n)}?`), A, w, `The vertex is ${ptT([Q.h, Q.k])}, and the line starts at ${ptT([0, n])} with the slope ${Z(m)}.`);
  }),
  retry((r, l) => {
    const s = rndPL(r, [1, -1]), { Q, m, n } = s; if (abs(m) > 3 || (!m && !n)) return undefined; const g0 = lpP(Q, m, n, [s.P, s.R]); if (!g0) return undefined; const p = g0.pic as Extract<CountPic, { kind: "win" }>, pic: CountPic = { kind: "win", x: p.x, y: p.y, crv: [p.crv[0]], pts: dots(Q, p.x, p.y).concat([s.P, s.R]).filter((a, i, A) => A.findIndex((b) => b[0] === a[0]) === i) };
    return ptQ(r, l, form(r, `Add the line ${yL(m, n)}. Where does it meet the parabola?`, `At which points does ${yL(m, n)} meet this parabola?`), s, `Test the points of the parabola: ${ptT(s.P)} and ${ptT(s.R)} also lie on the line.`, { pic });
  }),
  retry((r, l) => {
    const s = rndPL(r, [1, -1, 2, -2]), { Q, m, n, p, q } = s; if (abs(m) > 6 || !m) return undefined; const g0 = lpP(Q, m, n, [s.P, s.R]); if (!g0) return undefined; const p0 = g0.pic as Extract<CountPic, { kind: "win" }>, pic: CountPic = { kind: "win", x: p0.x, y: p0.y, crv: [p0.crv[0]], pts: dots(Q, p0.x, p0.y).concat([s.P, s.R]).filter((a, i, A) => A.findIndex((b) => b[0] === a[0]) === i) };
    return wq(r, l, form(r, `A line meets this parabola at ${nb(`x = ${Z(p)}`)} and ${nb(`x = ${Z(q)}`)}. Which line?`, `Which line goes through the points with ${nb(`x = ${Z(p)}`)} and ${nb(`x = ${Z(q)}`)}?`), yL(m, n), [[yL(-m, s.P[1] + m * p), `From ${ptT(s.P)} to ${ptT(s.R)} the line ${m > 0 ? "rises" : "falls"}.`], ...(n ? [[yL(m, -n), "Check where the line meets the y-axis."] as TCand] : []), [yL(m * (q - p), s.P[1] - m * (q - p) * p), `Divide the change of y by the change of x, ${q - p}.`], [yL(m, s.P[1]), p ? `${Z(s.P[1])} is the height at x = ${Z(p)}, not at x = 0.` : "Read the first point again."], [yL(m, n + 1), `At x = ${Z(p)}, the line must have the height ${Z(s.P[1])}.`], [yL(m + 1, n), `At x = ${Z(q)}, the line must have the height ${Z(s.R[1])}.`]].filter(([t]) => !/= 0$/.test(t)) as TCand[], `The points are ${ptT(s.P)} and ${ptT(s.R)}. The slope is ${Z(s.R[1] - s.P[1])} ${D} ${q - p} = ${Z(m)}.`, { pic });
  }),
];

// ======================= 9.7.2 solve a system of linear and quadratic equations =======================
const askSy = (r: Rnd, a: string, b: string) => form(r, `Solve the system ${a} and ${b}.`, `At which points do ${a} and ${b} meet?`, `Which pairs (x, y) solve both ${a} and ${b}?`);
const yQ = (a: number, b: number, c: number) => nb(`y = ${q3(a, b, c)}`);
const sys = (r: Rnd, as = [1], P1 = 7) => { const a = pick(r, as), p = z(r, 1, P1), q = z(r, 1, P1), m = z(r, 1, 6), n = z(r, 1, 15), b = m - a * (p + q), c = n + a * p * q, f = (x: number) => m * x + n; return { a, p, q, m, n, b, c, P: [p, f(p)] as XY, R: [q, f(q)] as XY }; };
const syB = (s: ReturnType<typeof sys>): TCand[] => { const { P, R, p, q, m, n } = s; return [[pts2([p, R[1]], [q, P[1]]), "Each x has its own y. The two values of y are switched."], [pts2([p, 0], [q, 0]), "Put each x into the line to find its y."], [pts2([-p, -m * p + n], [-q, -m * q + n]), "The signs of the x-values are switched."], [pts2([p, m * p], [q, m * q]), `Put x into the whole line: ${lin(m, n)}.`], [pts2([P[1], p], [R[1], q]), "x and y are switched. x always comes first."]]; };
const syQ = (r: Rnd, l: Level, q: string, s: ReturnType<typeof sys>, w: string) => pickQ(r, l, q, pts2(s.P, s.R), syB(s).filter(([t]) => t !== pts2(s.P, s.R)), w);
const sls: Gen[] = [
  retry((r, l) => {
    const s = sys(r, [1, 1, 2, 3], 9), { a, b, c, m, n } = s, A = [a, b - m, c - n] as S3, A0 = qs(...A); if (!b || !c || s.p === s.q || !A[1] || !A[2]) return undefined;
    const w = ([[[a, b + m, c - n], `Subtract ${lin(m, 0)} on both sides.`], [[a, b - m, c + n], `Subtract ${pn(n)} on both sides.`], [[a, b + m, c + n], "Subtract the whole line. Do not add it."], [[a, b, c], "That finds the zeros of the parabola, not the points on the line."], [[a, m - b, n - c], "Subtract every term on the same side."]] as [S3, string][]).filter(([o]) => !sameS(qs(...o), A0) && !(qs(...o).v.length === 0 && A0.v.length === 0));
    return pickQ(r, l, form(r, `Which equation gives the x-values where ${yQ(a, b, c)} and ${yL(m, n)} meet?`, `Substitute: ${yQ(a, b, c)} and ${yL(m, n)}. Which equation do you get for x?`), E0(...A), w.map(([o, t]): TCand => [E0(...o), t]), `Both are equal to y, so ${nb(`${q3(a, b, c)} = ${lin(m, n)}`)}. Bring everything to the left.`);
  }),
  retry((r, l) => {
    const p = z(r, 1, 9), q = z(r, 1, 9), m = p + q, n = -p * q; if (p === q || !m || abs(p) === 1 && abs(q) === 1) return undefined; const s = { a: 1, p, q, m, n, b: 0, c: 0, P: [p, p * p] as XY, R: [q, q * q] as XY };
    return syQ(r, l, askSy(r, "y = x²".replace(/ /g, "\u00a0"), yL(m, n)), s, `${eqT([1, 0, 0], [0, m, n])} means ${E0(1, -m, -n)}, so ${nb(`${F2(p, q)} = 0`)}. Then y = x².`);
  }),
  retry((r, l) => {
    const s = sys(r, [1, 1, -1]), { a, b, c, m, n, p, q } = s; if (p === q || !b || !c || !s.P[1] || !s.R[1] || p + q === 0) return undefined;
    return syQ(r, l, askSy(r, yQ(a, b, c), yL(m, n)), s, `${nb(`${q3(a, b, c)} = ${lin(m, n)}`)} means ${E0(1, -(p + q), p * q)}. So x is ${Z(Math.min(p, q))} or ${Z(Math.max(p, q))}, and the line gives y.`);
  }),
  retry((r, l) => {
    const t = pick(r, [0, 1, 2]), a = pick(r, [1, 1, 2, -1]), b = z(r, 1, 9), c = z(r, 1, 12), m = z(r, 1, 7), n = z(r, 1, 12), B0 = b - m, C0 = c - n, d = B0 * B0 - 4 * a * C0; if (!B0 || !C0 || (d < 0 ? 0 : d === 0 ? 1 : 2) !== t) return undefined;
    const W0 = ["The discriminant would be negative.", "The discriminant would be 0.", "The discriminant would be positive.", "A line and a parabola meet at most twice."];
    return pickQ(r, l, form(r, `How many solutions does the system ${yQ(a, b, c)} and ${yL(m, n)} have?`, `In how many points do ${yQ(a, b, c)} and ${yL(m, n)} meet?`), NSOL[t], NSOL.map((x, i): TCand => [x, W0[i]]).filter((_, i) => i !== t), `Set both equal: ${E0(a, B0, C0)}. The discriminant is ${B0 * B0} ${M} 4 ${X} ${pn(a)} ${X} ${pn(C0)} = ${num(d)}.`);
  }),
  retry((r, l) => {
    const s = sys(r, [1, -1, 2], 6), { a, b, c, m, n, p, q } = s, k = pick(r, [1, 1, 2, 3]), L = nb(`${poT([[-m * k, 1, 0], [k, 0, 1]] as never)} = ${Z(k * n)}`).replace(/^−(\d*)x \+ (\d*)y = (.+)$/, (t) => t); if (p === q || !b || !c || p + q === 0) return undefined;
    return syQ(r, l, askSy(r, yQ(a, b, c), L), s, `The second equation is ${yL(m, n)}. Set both equal: ${E0(1, -(p + q), p * q)}, so x is ${Z(Math.min(p, q))} or ${Z(Math.max(p, q))}.`);
  }),
  retry((r, l) => {
    if (half(r)) {
      const p = int(r, 4, 20), q = p + int(r, 6, 40), m = int(r, 3, 20), T = p + q + m, F0 = p * q, [w, who2] = pick(r, [["lamps", "A workshop"], ["bags", "A small firm"], ["bikes", "A rental shop"], ["cakes", "A bakery"]]); if (T % 10 && r() < 0.6) return undefined;
      return solQ(r, l, form(r, `${who2} takes in ${nb(`${T}x ${M} x²`)} dollars for x ${w} and spends ${nb(`${m}x + ${F0}`)} dollars. For which x are both equal?`, `For x ${w}, ${who2.toLowerCase()} takes in ${nb(`${T}x ${M} x²`)} dollars. The costs are ${nb(`${m}x + ${F0}`)} dollars. At which x is the profit 0?`), sl(p, q), [[sl(0, T), "There it takes in nothing, but the costs are not 0."], [sl(p), "There is a second solution. The two graphs meet twice."], [sl(p, T - p), `The ${m}x of the costs is missing.`], [sl((p + q) / 2), "There the profit is greatest, not 0."], [sl(p, q + m), `Subtract ${m}x from ${T}x.`]], `${nb(`${T}x ${M} x² = ${m}x + ${F0}`)} means ${E0(1, -(p + q), F0)}, so ${nb(`${F2(p, q)} = 0`)}.`);
    }
    const a = pick(r, [1, 1, 2, -1]), h = z(r, 1, 6), m = z(r, 1, 8), b = m - 2 * a * h, c = z(r, 1, 20), k = c - a * h * h; if (!b || !k) return undefined;
    return iQ(r, l, form(r, `The line ${nb(`y = ${lin(m, 0)} + k`)} touches ${yQ(a, b, c)} in exactly one point. What is k?`, `For which k do ${yQ(a, b, c)} and ${nb(`y = ${lin(m, 0)} + k`)} have exactly one common point?`), k, [[c + a * h * h, `Check the sign: c is ${num(c)} ${M} k.`], [a * h * h, `That is ${num(c)} ${M} k. Solve for k.`], [c, `Then x = 0 and one more x are solutions.`], [c - 4 * h * h * abs(a), "Divide by 4a, too."], [c - abs(h), `Square ${abs(h)}, too.`]], `${nb(`${q3(a, b - m, 0)} + ${num(c)}`.replace("+ −", `${M} `))} ${M} k = 0 has one solution if the discriminant is 0. Then ${num(c)} ${M} k = ${num(a * h * h)}, so k = ${num(k)}.`);
  }),
];

const QZ = { fst: Q6(...fst), ast: Q6(...ast), sqf: Q6(...sqf), zpp: Q6(...zpp), wqz: Q6(...wqz), srv: Q6(...srv), mrs: Q6(...mrs), ssr: Q6(...ssr), sqrt1: Q6(...sqrt1), wvf: Q6(...wvf), scs: Q6(...scs), cts: Q6(...cts), sqq: Q6(...sqq), dsc: Q6(...dsc), qwp: Q6(...qwp), slg: Q6(...slg), sls: Q6(...sls) };
const IM: Record<keyof typeof QZ, IntroPart[]> = {
  fst: I("Look for the right y", "A table shows the value y for each x. To solve an equation such as f(x) = 0, look for 0 in the row of y and read the x above it. A quadratic equation can have two solutions, so look at the whole row. If the right side is another number, look for that number. If the equation looks different from the rule of the table, compare them first: add, subtract or divide on both sides until one side is the rule. A parabola is symmetric, so equal values lie equally far from the axis.", "y = x² − 100x is −900 at x = 10 and at x = 90. So x² − 100x = −900 has the solutions **10 and 90**."),
  ast: I("Where the sign changes", "Often no x in the table gives exactly 0. If y is negative at one x and positive at the next one, the graph crosses the x-axis between them. There is a solution. A new table with steps of one tenth brings you closer. Then choose the x whose y is closest to 0. For an equation such as x² + 3x = 20, look for the place where the values pass 20. The second solution lies on the other side of the axis of symmetry, equally far away.", "x² = 700: 26.4² = 696.96 and 26.5² = 702.25. So one solution lies between 26.4 and 26.5, and it is closer to **26.5**."),
  sqf: I("Zero on one side, factors on the other", "Bring all terms to one side, so that the other side is 0. Factor the expression: take out common factors first, then look for two numbers with the right product and sum. A product is 0 only if one of its factors is 0, so set each factor equal to 0. This works only with 0 on the other side. Never divide by x: x = 0 can be a solution, and you would lose it. At the end, put your solutions into the first equation.", "x² = 100x: x² − 100x = 0, so x(x − 100) = 0. The solutions are **0 and 100**."),
  zpp: I("One factor must be 0", "If a product is 0, at least one of its factors is 0. So you can split the equation: set each factor with x equal to 0 and solve it. A number in front, such as 5, is never 0 and gives no solution. A factor that comes twice gives the same solution twice. If the other side is not 0, the rule does not work: multiply out and bring everything to one side first. If both sides have the same factor, do not divide by it. It can be 0.", "7(x − 50)(2x + 90) = 0: x − 50 = 0 or 2x + 90 = 0. The solutions are **−45 and 50**."),
  wqz: I("From zeros to factors", "Each zero p gives a factor x − p, because this factor is 0 at x = p. So a zero of −3 gives x + 3. A zero that is a fraction, such as 2/3, gives 3x − 2. Any number a can stand in front of the factors: the zeros stay the same. A second point tells which a it is: put its x and y into the rule and solve for a. The vertex always lies in the middle between the zeros. For standard form, multiply the factors out.", "Zeros 40 and 60, f(50) = −700: a × 10 × (−10) = −700, so a = 7. The rule is **f(x) = 7(x − 40)(x − 60)**."),
  srv: I("Pairs come out of the root", "A root takes out everything that comes twice. The root of x² is x, for a positive x, and the root of x⁶ is x³: the exponent is halved. If the exponent is odd, one letter is left over and stays under the root. Do the same with the number: find its greatest square factor, and take its root out. Then multiply with what stands in front of the root. For a fraction, take the root above and below. Terms with the same root are like terms, and you can add them.", "√(1,700x²³) = √(100 × 17 × x²² × x), so it is **10x¹¹√(17x)**."),
  mrs: I("One root for the product", "Two square roots are multiplied by multiplying the numbers under them: √a × √b = √(ab). The numbers in front are multiplied on their own. Then simplify: take out the greatest square factor. A root times itself is the number under it. In parentheses, multiply every term by every term, as with polynomials, and combine the terms with the same root. In (a + b)(a − b), the middle products cancel, and only a² − b² is left.", "20√17 × 3√34 = 60√578. 578 is 289 times 2, and the root of 289 is 17, so it is **1,020√2**."),
  ssr: I("Take out the square factor", "Look for the greatest square number that divides the number under the root: 4, 9, 16, 25, 36 and so on. Its root comes out, and the other factor stays. To go back, square the number in front and multiply it under the root. For a fraction, take the root above and below. If a root stands below the line, multiply above and below by the same root. Only equal roots can be added, so simplify each root first. To compare roots, compare their squares.", "√1,900 = √(100 × 19), so it is **10√19**. To test it, square it: 100 × 19 = 1,900."),
  sqrt1: I("Undo everything around the square", "If x stands only in a square, you do not need to factor. Undo the numbers around the square step by step: first what is added, then what is multiplied. Then take the square root of both sides. A positive number has two square roots, so write ±. At the end, undo what is left with x. If a square would have to be negative, there is no real solution, and if it is 0, there is exactly one. Simplify the root if you can.", "3(x − 50)² = 1,200: (x − 50)² = 400, so x − 50 is 20 or −20. The solutions are **30 and 70**."),
  wvf: I("Build a perfect square", "Vertex form is a(x − h)² + k. To get there from x² + bx + c, take half of b for the parentheses. The square then has one number too many, the square of this half, so subtract it at the end. If a number a stands in front of x², take it out of the first two terms first. Then the extra number is multiplied by a, too. With zeros, find the middle between them and the value there. To check, multiply the vertex form out.", "f(x) = x² − 100x + 7: half of 100 is 50, and 50² is 2,500. So **f(x) = (x − 50)² − 2,493**."),
  scs: I("Make a square on the left", "Bring the number without x to the right side. If a number stands in front of x², divide by it. Now take half of the number in front of x and square it. Add this square on both sides. The left side is now a perfect square, (x + half)². Take the square root of both sides, with ±, and solve for x. This works for every quadratic equation, also when you cannot factor it. Simplify the root at the end.", "x² − 40x = 11: half of 40 is 20, so add 400. (x − 20)² = 411, and the solutions are **20 ± √411**."),
  cts: I("The missing corner", "Think of tiles: one square x² and some strips x. Lay half of the strips at the right and half of them below. A corner is missing. It is a small square, and its side is half the number of strips. So x² + bx needs the square of half of b. The sign of b does not matter, because a square is positive. With fractions, halve first, then square above and below. If a number stands in front of x², take it out first, and multiply the new number by it.", "x² + 60x: half of 60 is 30, and its square is **900**. So x² + 60x + 900 = (x + 30)²."),
  sqq: I("A formula for every equation", "Bring the equation to the form ax² + bx + c = 0 and read a, b and c with their signs. The solutions are x = (−b ± √(b² − 4ac))/(2a). Work out the number under the root first. Watch the signs: if a and c have different signs, −4ac is positive. Then simplify the root, and divide both parts by 2a. If the root is a whole number, calculate once with plus and once with minus. The formula always works, also when factoring does not.", "x² − 30x + 14 = 0: 900 − 56 = 844 = 4 × 211. So x = (30 ± 2√211)/2, and that is **15 ± √211**."),
  dsc: I("The number under the root", "In the quadratic formula, b² − 4ac stands under the root. It is called the discriminant. If it is positive, there are two real solutions. If it is also a square number, they are rational, or else irrational. If it is 0, there is exactly one solution, and the parabola touches the x-axis. If it is negative, there is no real solution, and the parabola does not meet the x-axis. If an unknown number k is in the equation, write the discriminant with k first.", "x² + 60x + k = 0 has exactly one solution if 3,600 − 4k = 0. So k = **900**."),
  qwp: I("Write, solve, and look back", "Choose a letter for what you look for, and write the other numbers with it. Write an equation from the story: an area, a product, a height or an amount of money. Bring it to the form ax² + bx + c = 0, and factor or use the formula. Most of these equations have two solutions. Ask which of them fits the story: a length or a time after the start is not negative. At the end, read the question again and answer exactly what it asks.", "Two positive numbers have the difference 200 and the product 150,000. x(x + 200) = 150,000 gives x = 300, so the greater number is **500**."),
  slg: I("Points on both graphs", "A system asks for the pairs (x, y) that solve both equations. In the graph, these are the points where the line and the parabola meet. There can be two such points, one if the line only touches the parabola, or none. Read x first, then y, and test each point in both equations. The x-values also solve the equation parabola = line. To draw the line, start at its number on the y-axis and use the slope. Through two points of a parabola goes exactly one line.", "y = x² and y = 100 meet at **(−10, 100) and (10, 100)**."),
  sls: I("Both are equal to y", "If both equations say what y is, set the two expressions equal. If the line is written in another form, solve it for y first. Bring everything to one side: that is a quadratic equation for x. Solve it by factoring or with the formula. Then put each x into the line to find its y. Each solution is a pair. The discriminant of the quadratic equation tells how many points there are: two, one or none. Check both pairs in both equations.", "y = x² and y = 10x + 1,200: x² − 10x − 1,200 = 0, so x is −30 or 40. The points are **(−30, 900) and (40, 1,600)**."),
};
const { CH, CU } = makers(QZ, IM);
export const CHAPTERS: GkChapter[] = [
  CH("9.1.1", "fst"), CH("9.1.2", "ast"), CH("9.2.1", "sqf"), CH("9.2.2", "zpp"), CH("9.2.3", "wqz"), CH("9.3.1", "srv"), CH("9.3.2", "mrs"), CH("9.3.3", "ssr"), CH("9.4.1", "sqrt1"),
  CH("9.5.1", "wvf"), CH("9.5.2", "scs"), CH("9.5.3", "cts"), CH("9.6.1", "sqq"), CH("9.6.2", "dsc"), CU("9.6.3", "qwp"), CH("9.7.1", "slg"), CH("9.7.2", "sls"),
];
// for later Topics: solutions as texts, roots with factors taken out
export { dtab, fx, qs, red, rT, type Sl, sl, solQ, su };
