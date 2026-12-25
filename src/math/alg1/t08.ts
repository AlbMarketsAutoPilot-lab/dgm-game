// Math mode M9, Algebra 1 Topic 8
// ==== Topic 8: Quadratic Functions (Common Core F-IF.B.4 to B.6, C.7a, C.8a, C.9, F-BF.A.1, B.3, A-SSE.A.1, B.3, A-CED.A.2, F-LE.A.1, A.3, B.5,
// S-ID.B.6a). Grade 8 Topic 3 only tells linear functions from others, Topic 5 moves the V of |x|, Topic 6 has exponential functions, and Topic 7
// multiplies and factors. Topic 8 adds: the parabola (vertex, axis of symmetry, zeros, where it rises, where it is above the x-axis), its domain and
// range, also of a piece; moves and stretches of x² and of any f; vertex form, standard form and factored form, as graph and as rule; what the parts
// of a quadratic expression mean in a story; linear, quadratic or exponential from a table, by differences and quotients; growth compared, average
// rates of change; exponential regression (prediction, residuals, the best curve). Metric and US: 8.4.1.
// A quadratic function is a `Qd`, a(x − h)² + k: `vT` its vertex form, `sT` standard form, `fT` factored form, `qv` a value; `gA` its graph as an
// answer, `gB` beside a question, `sB` a piece with its ends; `rQ` asks for a rule in vertex form. Pictures: `win` (now also open circles) and `rtab`. ====
import { type GkChapter, int, pick, type Rnd, shuffled } from "../gk";
import type { IntroPart, Level, Question } from "../course";
import type { CountPic } from "../../render/art-count";
import { cm, D, form, type Gen, half, I, M, makers, nb, pickQ, Q6, retry, some, type TCand, u, wq, X, Z, z } from "./shared";
import { iQ, nQ } from "./t06";
import { po, pt as poT } from "./t07";
import { tab } from "../g8/t02";
import { picQ } from "../g7/t02";

type Ex = Partial<Question>;
type XY = [number, number];
type Pic = { t: string; pic: CountPic };
type Qd = { a: number; h: number; k: number };
type Bad = [Qd, string][];
const abs = Math.abs, isI = Number.isInteger, r3 = (n: number) => Math.round(n * 1000) / 1000 + 0, sgnOf = Math.sign;
const run = (a: number, b: number) => Array.from({ length: b - a + 1 }, (_, i) => a + i);

// ---- quadratic functions as texts ----
const qd = (a: number, h = 0, k = 0): Qd => ({ a: r3(a), h: h + 0, k: r3(k) });
const num = (v: number) => `${v < 0 ? M : ""}${cm(abs(r3(v)))}`, lead = (a: number) => (a === 1 ? "" : a === -1 ? M : num(a)), sd = (n: number) => (n ? ` ${n < 0 ? M : "+"} ${cm(abs(r3(n)))}` : "");
const vT = (Q: Qd, v = "x") => nb(`${lead(Q.a)}${Q.h ? `(${v}${sd(-Q.h)})²` : `${v}²`}${sd(Q.k)}`), vF = (Q: Qd, f = "f") => nb(`${f}(x) = ${vT(Q)}`);
const cf = (Q: Qd): [number, number, number] => [Q.a, r3(-2 * Q.a * Q.h), r3(Q.a * Q.h * Q.h + Q.k)], pT3 = (a: number, b: number, c: number, v = "x") => nb(poT(po(a, b, c), [v, ""]));
const sT = (Q: Qd) => pT3(...cf(Q)), sF = (Q: Qd, f = "f") => nb(`${f}(x) = ${sT(Q)}`);
const fT = (a: number, p: number, q: number, v = "x") => nb(`${lead(a)}(${v}${sd(-p)})(${v}${sd(-q)})`);
const qv = (Q: Qd, x: number) => r3(Q.a * (x - Q.h) ** 2 + Q.k), same = (A: Qd, B: Qd) => A.a === B.a && A.h === B.h && A.k === B.k;
const pt = ([x, y]: XY) => nb(`(${num(x)}, ${num(y)})`), rel = (v: string, w: string, n: number) => nb(`${v} ${w} ${num(n)}`), ge = (v: string, k: number, up = true) => rel(v, up ? "≥" : "≤", k), ALL = "All real numbers";
const iv = (v: string, a: number, b: number, ao = false, bo = false) => nb(`${num(a)} ${ao ? "<" : "≤"} ${v} ${bo ? "<" : "≤"} ${num(b)}`);
const xx = (p: number, q: number) => (p === q ? nb(`x = ${Z(p)}`) : `${nb(`x = ${Z(Math.min(p, q))}`)} and ${nb(`x = ${Z(Math.max(p, q))}`)}`);
const uni = (n: number) => `${abs(n)} ${abs(n) === 1 ? "unit" : "units"}`, mvU = (h: number, k: number) => `${uni(h)} ${h > 0 ? "right" : "left"} and ${uni(k)} ${k > 0 ? "up" : "down"}`, mv = (h: number, k: number) => `${nb(`${abs(h)} ${h > 0 ? "right" : "left"}`)} and ${nb(`${abs(k)} ${k > 0 ? "up" : "down"}`)}`;
const opens = (Q: Qd) => (Q.a > 0 ? "up" : "down");
/** a rule in vertex form as the answer */
const rQ = (r: Rnd, l: Level, q: string, A: Qd, c: Bad, w: string, x: Ex = {}) => wq(r, l, q, vT(A), c.filter(([Q]) => Q.a).map(([Q, t]): TCand => [vT(Q), t]), w, x);

// ---- graphs ----
const W3: XY = [-3, 3], W5: XY = [-5, 5];
/** the part of the graph inside the window, from p to q */
const line = (Q: Qd, wx: XY, wy: XY): XY[] => {
  const xs = new Set<number>(run(wx[0] * 10, wx[1] * 10).map((x) => x / 10)); for (const y of wy) { const s = (y - Q.k) / Q.a; if (s > 0) for (const x of [Q.h - Math.sqrt(s), Q.h + Math.sqrt(s)]) if (x > wx[0] && x < wx[1]) xs.add(x); } xs.add(Q.h);
  return [...xs].filter((x) => x >= wx[0] && x <= wx[1]).sort((a, b) => a - b).map((x): XY => [r3(x), r3(Q.a * (x - Q.h) ** 2 + Q.k)]).filter(([, y]) => y >= wy[0] - 0.01 && y <= wy[1] + 0.01);
};
/** how far from the vertex the graph meets the grid again */
const far = (a: number) => (isI(a) ? 1 : 2), into = ([x, y]: XY, wx: XY, wy: XY) => x >= wx[0] && x <= wx[1] && y >= wy[0] && y <= wy[1];
const dots = (Q: Qd, wx: XY, wy: XY, d = far(Q.a)) => [Q.h - d, Q.h, Q.h + d].map((x): XY => [x, qv(Q, x)]).filter((p) => into(p, wx, wy) && isI(p[1]));
/** a graph as an answer; its name tells the vertex and a second point. The vertex stays away from the edges, so that both arms can be seen */
const gA = (Q: Qd, wx: XY = W3, wy: XY = W5): Pic | undefined => {
  if (abs(Q.h) > 2 || abs(Q.k) > 3) return undefined;
  const p = dots(Q, wx, wy), o = p.filter(([x]) => x !== Q.h).pop(), c = line(Q, wx, wy); if (!o || p.length < 2 || !into([Q.h, Q.k], wx, wy) || c.length < 15) return undefined;
  return { t: `Vertex ${pt([Q.h, Q.k])}, through ${pt(o)}`, pic: { kind: "win", x: wx, y: wy, crv: [c], pts: p, sm: true } };
};
const gQ = (r: Rnd, l: Level, q: string, A: Qd, c: Bad, w: string) => { const a = gA(A); return a ? picQ(r, l, q, a, c.flatMap(([Q, t]): [Pic, string][] => { const g = same(Q, A) ? undefined : gA(Q); return g ? [[g, t]] : []; }), w) : undefined; };
/** a window that shows the vertex and the arms */
const box = (Q: Qd, d = 3): [XY, XY] => { const e = Q.a > 0 ? 1 : -1, far1 = Q.k + e * 5; return [[Math.min(-1, Q.h - d), Math.max(1, Q.h + d)], [Math.min(-1, Q.k - 1, far1), Math.max(1, Q.k + 1, far1)]]; };
/** a graph beside a question, with dots */
const gB = (Q: Qd, p?: XY[], d = 3): Ex => { const [wx, wy] = box(Q, d); return { pic: { kind: "win", x: wx, y: wy, crv: [line(Q, wx, wy)], pts: p ?? dots(Q, wx, wy) } }; };
/** a random parabola that fits a small plane */
const rq = (r: Rnd, as = [1, -1], H = 3, K = 4) => qd(pick(r, as), z(r, 1, H), z(r, 1, K));
/** a piece from p to q; `po1`, `qo` open ends */
const sB = (Q: Qd, p: number, q: number, po1 = false, qo = false): Ex | undefined => {
  const ys = [qv(Q, p), qv(Q, q), ...(Q.h > p && Q.h < q ? [Q.k] : [])], wx: XY = [Math.min(-1, p - 1), Math.max(1, q + 1)], wy: XY = [Math.min(-1, ...ys.map((y) => y - 1)), Math.max(1, ...ys.map((y) => y + 1))]; if (wy[1] - wy[0] > 12 || ys.some((y) => !isI(y))) return undefined;
  const e: [XY, boolean][] = [[[p, ys[0]], po1], [[q, ys[1]], qo]], o = e.filter((x) => x[1]).map((x) => x[0]);
  return { pic: { kind: "win", x: wx, y: wy, crv: [line(Q, [p, q], wy)], pts: e.filter((x) => !x[1]).map((x) => x[0]), ...(o.length ? { opn: o } : {}) } };
};
/** the range of a piece: least and greatest value, and whether they belong to it */
const rng = (Q: Qd, p: number, q: number, a = false, b = false) => {
  const c: [number, boolean][] = [[qv(Q, p), a], [qv(Q, q), b], ...(Q.h > p && Q.h < q ? [[Q.k, false] as [number, boolean]] : [])], lo = Math.min(...c.map((x) => x[0])), hi = Math.max(...c.map((x) => x[0]));
  return { lo, hi, lo1: c.filter((x) => x[0] === lo).every((x) => x[1]), hi1: c.filter((x) => x[0] === hi).every((x) => x[1]) };
};

// ======================= 8.1.1 characteristics of quadratic functions: graphs =======================
const cqg: Gen[] = [
  retry((r, l) => {
    const Q = rq(r, [1, -1, 1, -1, 2, -2, 0.5, -0.5]), { h, k } = Q, y0 = qv(Q, 0), p = dots(Q, ...box(Q)); if (h === k || p.length < 3) return undefined;
    return pickQ(r, l, form(r, "Which point is the vertex of this parabola?", "Where is the vertex of this graph?"), pt([h, k]), [[pt([k, h]), "x and y are switched. The first number tells how far to go right or left."], [pt([-h, k]), `Look at the x-axis again: the turning point is ${abs(h)} to the ${h > 0 ? "right" : "left"}.`], [pt([h, -k]), `Look at the y-axis again: the turning point is ${abs(k)} ${k > 0 ? "above" : "below"} the x-axis.`], ...(isI(y0) ? [[pt([0, y0]), "There the graph crosses the y-axis. The vertex is the turning point."] as TCand] : []), [pt(pick(r, [p[0], p[2]])), `That is a point of the graph, but the graph goes ${Q.a > 0 ? "lower" : "higher"}.`]], `The graph turns at its ${Q.a > 0 ? "lowest" : "highest"} point, ${pt([h, k])}.`, gB(Q));
  }),
  retry((r, l) => {
    const Q = rq(r, [1, -1, 2, -2, 0.5, -0.5]), { h, k } = Q, w = `The vertex is ${pt([h, k])}.`; if (abs(h) === abs(k)) return undefined;
    if (half(r)) return pickQ(r, l, form(r, "Which line is the axis of symmetry of this graph?", "In which line can you fold this graph onto itself?"), rel("x", "=", h), [[rel("y", "=", k), "That line is horizontal. The axis of symmetry is vertical."], [rel("x", "=", k), `${Z(k)} is the height of the vertex. The axis needs its x-value.`], [rel("y", "=", h), "A vertical line has the same x at every point, so it is x = a number."], [rel("x", "=", -h), "Check the sign: where on the x-axis is the vertex?"]], `${w} The vertical line through it cuts the graph into two equal halves.`, gB(Q));
    const g = Q.a > 0 ? "least" : "greatest";
    return iQ(r, l, form(r, `What is the ${g} value of f(x)?`, `This is the graph of f. What is its ${g} value?`), k, [[h, `${Z(h)} is the place x. The value is the height there.`], [-k, "Check the sign on the y-axis."], ...(isI(qv(Q, 0)) ? [[qv(Q, 0), "That is the value at x = 0, not at the vertex."] as [number, string]] : []), [qv(Q, h + far(Q.a)), "That is the height of another point. Look at the vertex."]], `${w} Its height is the ${g} value.`, gB(Q));
  }),
  retry((r, l) => {
    const [a, d] = pick(r, [[1, 1], [-1, 1], [1, 2], [-1, 2], [1, 3], [-1, 3], [0.5, 2], [-0.5, 2], [2, 1], [-2, 1]]), h = z(r, 1, 3), k = -a * d * d, Q = qd(a, h, k), p = h - d, q = h + d, y0 = qv(Q, 0); if (!p || !q || p === -q) return undefined;
    return pickQ(r, l, form(r, "What are the zeros of this function?", "For which x is f(x) = 0?"), xx(p, q), [[xx(-q, -p), "The signs are switched. Read both numbers from the x-axis again."], [xx(Math.min(p, q), -q), "One of the two signs is wrong."], [xx(h, k), "Those are the coordinates of the vertex. Look where the graph meets the x-axis."], ...(isI(y0) && y0 ? [[xx(0, y0), "That is the point on the y-axis. Zeros are on the x-axis."] as TCand] : []), [xx(h, h), "That is the axis of symmetry. The zeros lie on both sides of it."]], `The graph meets the x-axis at ${pt([p, 0])} and ${pt([q, 0])}. There f(x) is 0.`, gB(Q, [[p, 0], [h, k], [q, 0]], d + 1));
  }),
  retry((r, l) => {
    const Q = rq(r, [1, -1, 2, -2, 0.5, -0.5]), { h, k } = Q, inc = half(r), gr = inc === Q.a > 0; if (h === k) return undefined;
    return pickQ(r, l, form(r, `For which x does f(x) ${inc ? "increase" : "decrease"}?`, `Where does this graph ${inc ? "rise" : "fall"} from left to right?`), rel("x", gr ? ">" : "<", h), [[rel("x", gr ? "<" : ">", h), `On that side of the vertex, the graph ${inc ? "falls" : "rises"} from left to right.`], [rel("x", gr ? ">" : "<", k), `${Z(k)} is the height of the vertex. Use its x-value, ${Z(h)}.`], [rel("x", gr ? "<" : ">", k), `Use the x-value of the vertex, ${Z(h)}, and read from left to right.`], ...(h ? [[rel("x", gr ? ">" : "<", 0), "The graph turns at the vertex, not at the y-axis."] as TCand] : [])], `The graph ${Q.a > 0 ? "falls to the vertex and then rises" : "rises to the vertex and then falls"}. The vertex is at x = ${Z(h)}.`, gB(Q));
  }),
  retry((r, l) => {
    const Q = rq(r, [1, -1, 2, -2, 3]), n = int(r, 5, 12), s = pick(r, [1, -1]), x = Q.h + s * n, v = 2 * Q.h - x, y = qv(Q, x); if (!x || !v) return undefined;
    return iQ(r, l, form(r, `f(${Z(x)}) = ${num(y)}. For which other x is f(x) = ${num(y)}?`, `f(x) is ${num(y)} for x = ${Z(x)}. For which second x, too?`), v, [[-x, `The axis of symmetry is x = ${Z(Q.h)}, not the y-axis.`], [Q.h - s * (n - 1), `Count again: ${Z(x)} is ${n} from the axis.`], [x - s * n * 2 - s * Q.h, `Start at the axis, x = ${Z(Q.h)}.`], [Q.h, "That is the axis itself. Go on to the other side."], [-s * n, `Start at the axis, x = ${Z(Q.h)}, not at 0.`]], `The axis of symmetry is x = ${Z(Q.h)}. ${Z(x)} is ${n} to the ${s > 0 ? "right" : "left"} of it, so the other x is ${n} to the ${s > 0 ? "left" : "right"}.`, gB(Q));
  }),
  retry((r, l) => {
    const [a, d] = pick(r, [[1, 1], [-1, 1], [1, 2], [-1, 2], [0.5, 2], [-0.5, 2], [2, 1], [-2, 1], [1, 3], [-1, 3]]), h = z(r, 1, 3), k = -a * d * d, Q = qd(a, h, k), p = h - d, q = h + d, pos = half(r), out = pos === a > 0; if (abs(h) === abs(k)) return undefined;
    const O = `${rel("x", "<", p)} or ${rel("x", ">", q)}`, B = iv("x", p, q, true, true), S = pos ? "above" : "below";
    return pickQ(r, l, form(r, `For which x is f(x) ${pos ? "greater" : "less"} than 0?`, `Where is this graph ${S} the x-axis?`), out ? O : B, [[out ? B : O, `There the graph is ${pos ? "below" : "above"} the x-axis.`], [rel("x", ">", h), `That is where the graph ${a > 0 ? "rises" : "falls"}. Compare its height with 0.`], [rel("x", ">", out ? q : p), out ? "That is only one of the two parts." : `Past x = ${Z(q)}, the graph is on the other side of the x-axis.`], [rel("x", "<", out ? p : q), out ? "That is only one of the two parts." : `On the left of x = ${Z(p)}, the graph is on the other side of the x-axis.`]], `The graph meets the x-axis at ${xx(p, q)}. It is ${S} the axis ${out ? "outside of them" : "between them"}.`, gB(Q, [[p, 0], [h, k], [q, 0]], d + 1));
  }),
];

// ======================= 8.1.2 domain and range of quadratic functions: graphs =======================
const NOEND = "The arms go on without end";
const drq: Gen[] = [
  retry((r, l) => {
    const Q = rq(r, [1, -1, 2, -2, 0.5, -0.5]), { h, k } = Q, up = Q.a > 0; if (abs(h) === abs(k)) return undefined;
    return pickQ(r, l, form(r, `${NOEND}. What is the range?`, "The parabola has no ends. What is its range?"), ge("y", k, up), [[ge("y", k, !up), `The graph opens ${opens(Q)}, so it goes on ${up ? "above" : "below"} the vertex.`], [ge("y", h, up), `${Z(h)} is the x-value of the vertex. The range needs its height.`], [ALL, `That is the domain. No point is ${up ? "below" : "above"} the vertex.`], [ge("x", h, up), "The range is about y, the heights."]], `The vertex is ${pt([h, k])}, and all other points are ${up ? "higher" : "lower"}.`, gB(Q));
  }),
  retry((r, l) => {
    const Q = rq(r, [1, -1, 0.5, -0.5], 2, 3), p = Q.h - int(r, 1, 3), q = Q.h + int(r, 1, 3), e = sB(Q, p, q), R = rng(Q, p, q); if (!e || (R.lo === p && R.hi === q)) return undefined;
    return pickQ(r, l, form(r, "The graph has two ends. What is its domain?", "This graph stops at two dots. What is its domain?"), iv("x", p, q), [[iv("x", R.lo, R.hi), "Those are the heights, the range. The domain is read on the x-axis."], [ALL, "That is right only if the arms go on without end. Here they stop."], [iv("x", Q.h, q), `That is only the part on the right of the vertex.`], [iv("x", p, Q.h), `That is only the part on the left of the vertex.`], [ge("x", p), `The graph stops at x = ${Z(q)}, too.`]], `The graph goes from x = ${Z(p)} to x = ${Z(q)}, and both ends belong to it.`, e);
  }),
  retry((r, l) => {
    const Q = rq(r, [1, -1, 0.5, -0.5], 2, 3), p = Q.h - int(r, 1, 3), q = Q.h + int(r, 1, 3), e = sB(Q, p, q), R = rng(Q, p, q), [fp, fq] = [qv(Q, p), qv(Q, q)], up = Q.a > 0; if (!e || fp === fq) return undefined;
    return pickQ(r, l, form(r, "This graph has two ends. What is its range?", "The graph stops at two dots. What is its range?"), iv("y", R.lo, R.hi), [[iv("y", Math.min(fp, fq), Math.max(fp, fq)), `Those are the heights of the two ends. The vertex is ${up ? "lower" : "higher"}.`], [iv("y", p, q), "Those are the x-values, the domain."], [ge("y", Q.k, up), `The graph stops, so it has a ${up ? "highest" : "lowest"} point, too.`], [up ? iv("y", Q.k, Math.min(fp, fq)) : iv("y", Math.max(fp, fq), Q.k), `The other end is ${up ? "higher" : "lower"}.`]], `The vertex has the height ${Z(Q.k)}. The end that is farther away has the height ${Z(up ? R.hi : R.lo)}.`, e);
  }),
  retry((r, l) => {
    const Q = rq(r, [1, -1, 1, -1, 2, -2, 0.5, -0.5], 2, 3), { a, h, k } = Q, up = a > 0; if (abs(h) === abs(k)) return undefined;
    return gQ(r, l, form(r, `Which function has the range ${ge("y", k, up)}?`, `The range is ${ge("y", k, up)}. Which graph fits?`), Q, [[qd(-a, h, k), `This graph opens ${up ? "down" : "up"}, so its range is ${ge("y", k, !up)}.`], [qd(a, k, h), `Here the vertex has the x-value ${Z(k)}, but the height ${Z(h)}.`], [qd(a, h, -k), `Its vertex has the height ${Z(-k)}.`], [qd(-a, h, -k), `Its vertex has the height ${Z(-k)}, and it opens ${up ? "down" : "up"}.`], [qd(a, -h, -k), `Its vertex has the height ${Z(-k)}.`]], `The vertex must have the height ${Z(k)}, and the graph must open ${opens(Q)}.`);
  }),
  retry((r, l) => {
    const Q = rq(r, [1, -1, 0.5, -0.5], 2, 3), p = Q.h - int(r, 1, 3), q = Q.h + int(r, 1, 3), left = half(r), e = sB(Q, p, q, left, !left), R = rng(Q, p, q, left, !left), [fp, fq] = [qv(Q, p), qv(Q, q)], up = Q.a > 0, T = (a: boolean, b: boolean) => iv("y", R.lo, R.hi, a, b); if (!e || fp === fq) return undefined; const ext = R.lo1 || R.hi1, o = left ? fp : fq;
    return pickQ(r, l, form(r, "One end is an open circle. What is the range?", "Look at both ends. What is the range?"), T(R.lo1, R.hi1), [[ext ? T(false, false) : T(!up, up), ext ? `The open circle leaves out the height ${Z(o)}.` : `The ${up ? "highest" : "lowest"} point is a closed dot, so its height belongs to the range.`], [T(up, !up), "The vertex is a point of the graph, so its height belongs to the range."], [T(true, true), `The vertex belongs to the graph. Only the open circle leaves out a point.`], [iv("y", Math.min(fp, fq), Math.max(fp, fq), left === fp < fq, left === fp > fq), "Those are the heights of the two ends. Look at the vertex, too."]], `The vertex has the height ${Z(Q.k)}. ${ext ? `The open circle at the height ${Z(o)} does not belong to the graph.` : `The open circle is at the height ${Z(o)}, but the graph has that height on the other side of the vertex, too.`}`, e);
  }),
  retry((r, l) => {
    const Q = rq(r, [1, -1, 2, -2, 0.5, -0.5]), { h, k } = Q, up = Q.a > 0, two = half(r), A = two === up ? ">" : "<", N = two ? "two solutions" : "no solution"; if (abs(h) === abs(k)) return undefined;
    return pickQ(r, l, form(r, `For which c does f(x) = c have ${N}?`, `f(x) = c has ${N}. What do you know about c?`), rel("c", A, k), [[rel("c", A === ">" ? "<" : ">", k), `A horizontal line at that height meets the graph ${two ? "nowhere" : "twice"}.`], [rel("c", "=", k), "At the height of the vertex, there is exactly one solution."], [rel("c", A, h), `${Z(h)} is the x-value of the vertex. The height decides.`], [rel("c", A === ">" ? "<" : ">", h), `Use the height of the vertex, ${Z(k)}.`]], `The line y = c is horizontal. ${two ? `It meets the graph twice if it is ${up ? "above" : "below"} the vertex` : `It misses the graph if it is ${up ? "below" : "above"} the vertex`}, and the vertex has the height ${Z(k)}.`, gB(Q));
  }),
];

// ======================= 8.2.1 transformations of quadratic functions =======================
const X2 = nb("f(x) = x²"), strW = (n: number) => `${n < 1 ? "shrunk" : "stretched"} vertically by the factor ${num(n)}`, FACS = [[2, 0.5], [4, 0.25], [5, 0.2], [0.5, 2], [0.25, 4], [0.2, 5], [3, 0.3], [6, 0.6], [8, 0.8]] as XY[];
const trq: Gen[] = [
  retry((r, l) => {
    const h = z(r, 1, 18), k = z(r, 1, 18), A = qd(1, h, k); if (abs(h) === abs(k)) return undefined;
    return rQ(r, l, form(r, `The graph of ${X2} moves ${mvU(h, k)}. What is the new rule g(x)?`, `Move the parabola ${nb("y = x²")} ${mvU(h, k)}. Which rule g(x) do you get?`), A, [[qd(1, -h, k), `The new vertex is at x = ${Z(h)}, and there the parentheses must be 0.`], [qd(1, h, -k), `${k > 0 ? "Up means adding" : "Down means subtracting"} after the square.`], [qd(1, k, h), "Left and right belong in the parentheses, up and down after them."], [qd(1, -k, h), "Left and right belong in the parentheses, up and down after them."]], `The new vertex is ${pt([h, k])}.`);
  }),
  retry((r, l) => {
    const [n, i] = pick(r, FACS), k = z(r, 1, 15), fl = r() < 0.7, s = fl ? -1 : 1, A = qd(s * n, 0, k); if (abs(k) === n) return undefined;
    return rQ(r, l, form(r, `The graph of ${X2} is ${fl ? "reflected over the x-axis, " : ""}${strW(n)} and then moved ${uni(k)} ${k > 0 ? "up" : "down"}. What is g(x)?`, `${X2}: its graph is ${strW(n)}${fl ? ", reflected over the x-axis" : ""} and at last moved ${uni(k)} ${k > 0 ? "up" : "down"}. What is g(x)?`), A, [[qd(-s * n, 0, k), fl ? "A reflection over the x-axis needs a minus sign in front of x²." : "There is no reflection, so the number in front of x² is positive."], [qd(s * n, 0, -k), `${k > 0 ? "Up means adding" : "Down means subtracting"} at the end.`], [qd(s * i, 0, k), `Each height is multiplied by ${num(n)}.`], [qd(s * n, 0, s * n * k), "The move comes last, so its number is not multiplied."], [qd(s * n, -k, 0), "Up and down is a number after the square, not in the parentheses."]], `Multiply x² by ${num(s * n)}. Then ${k > 0 ? "add" : "subtract"} ${abs(k)}.`);
  }),
  retry((r, l) => {
    const Q = rq(r, [1, -1, 2, -2, 0.5, -0.5], 3, 3), { a, h, k } = Q, f = qd(1), wx: XY = [Math.min(-3, h - 3), Math.max(3, h + 3)], wy: XY = [Math.min(-1, a < 0 ? k - 4 : k - 1), Math.max(5, k + 1)]; if (abs(h) === abs(k) || wx[1] - wx[0] > 9 || wy[1] - wy[0] > 11) return undefined;
    const p = dots(Q, wx, wy); if (p.length < 3) return undefined;
    return rQ(r, l, form(r, "f(x) = x² becomes g. What is g(x)?", "The graph of f(x) = x² was changed to g. What is g(x)?"), Q, [[qd(a, -h, k), `The vertex of g is at x = ${Z(h)}, so the parentheses must be 0 there.`], [qd(a, h, -k), `The vertex of g has the height ${Z(k)}.`], [qd(-a, h, k), `g opens ${opens(Q)}.`], [qd(sgnOf(a) * (abs(a) === 1 ? 2 : 1), h, k), `From the vertex of g, go ${far(a)} to the side: the height changes by ${num(abs(a) * far(a) ** 2)}.`]], `The vertex of g is ${pt([h, k])}. From there, ${far(a) === 1 ? "one step" : "two steps"} to the side ${far(a) === 1 ? "changes" : "change"} the height by ${Z(a * far(a) ** 2)}.`, { pic: { kind: "win", x: wx, y: wy, crv: [line(f, wx, wy), line(Q, wx, wy)], n: ["f", "g"], pts: dots(f, wx, wy), pt2: p } });
  }),
  retry((r, l) => {
    const x = z(r, 1, 6), a = z(r, 2, 5), h = z(r, 1, 9), k = z(r, 1, 15), A = qd(a, h, k), y = x * x, v: XY = [x + h, a * y + k]; if (!v[0]) return undefined;
    return pickQ(r, l, form(r, `The point ${pt([x, y])} is on ${X2}. Where does it go if the graph becomes ${vF(A, "g")}?`, `${X2} is changed to ${vF(A, "g")}. Which point does ${pt([x, y])} become?`), pt(v), [[pt([x - h, v[1]]), `The parentheses are 0 at x = ${Z(h)}, so the graph moves to the ${h > 0 ? "right" : "left"}.`], [pt([v[0], a * (y + k)]), `First multiply by ${Z(a)}, then ${k > 0 ? "add" : "subtract"} ${abs(k)}.`], [pt([v[0], y + k]), `Multiply the height ${y} by ${Z(a)}, too.`], [pt([a * x + h, v[1]]), `${Z(a)} multiplies only the height, not x.`], [pt([v[0], a * y - k]), `Watch the sign of the ${abs(k)}.`]], `x moves ${uni(h)} to the ${h > 0 ? "right" : "left"}: ${Z(x + h)}. The height is multiplied by ${Z(a)}, and then ${abs(k)} is ${k > 0 ? "added" : "subtracted"}: ${num(v[1])}.`);
  }),
  retry((r, l) => {
    const a = z(r, 1, 6), h = z(r, 1, 12), k = z(r, 1, 15), Q = qd(a, h, k), m = z(r, 2, 14), f = nb(vF(Q)); if (half(r)) {
      const A = qd(a, -h, k + m); if (!A.k) return undefined;
      return rQ(r, l, form(r, `The graph of ${f} is reflected over the y-axis and then moved ${uni(m)} ${m > 0 ? "up" : "down"}. What is g(x)?`, `Reflect the graph of ${f} over the y-axis. Then move it ${uni(m)} ${m > 0 ? "up" : "down"}. What is g(x)?`), A, [[qd(-a, h, -k + m), "That is the reflection over the x-axis."], [qd(a, h, k + m), `The y-axis is the mirror, so the vertex goes from x = ${Z(h)} to x = ${Z(-h)}.`], [qd(a, -h, k - m), `The vertex moves ${uni(m)} ${m > 0 ? "up" : "down"}.`], [qd(-a, -h, k + m), "A mirror that is vertical does not turn the parabola upside down."]], `The vertex ${pt([h, k])} goes to ${pt([-h, k])} and then to ${pt([-h, k + m])}. The number in front stays ${Z(a)}.`);
    }
    const A = qd(-a, h + m, -k); if (!A.h) return undefined;
    return rQ(r, l, form(r, `The graph of ${f} is reflected over the x-axis and then moved ${uni(m)} ${m > 0 ? "right" : "left"}. What is g(x)?`, `Reflect the graph of ${f} over the x-axis. Then move it ${uni(m)} ${m > 0 ? "right" : "left"}. What is g(x)?`), A, [[qd(-a, h + m, k), "The height of the vertex changes its sign, too."], [qd(a, h + m, -k), "A reflection over the x-axis turns the parabola upside down."], [qd(-a, h - m, -k), `The vertex moves ${uni(m)} to the ${m > 0 ? "right" : "left"}.`], [qd(a, -h + m, k), "That is the reflection over the y-axis."]], `The vertex ${pt([h, k])} goes to ${pt([h, -k])} and then to ${pt([h + m, -k])}. The number in front changes its sign.`);
  }),
  retry((r, l) => {
    const a = int(r, 2, 12), h = z(r, 1, 9), k = z(r, 1, 20), d = z(r, 2, 5), x = h + d, y = a * d * d + k, q = d * d; if (!x) return undefined;
    return nQ(r, l, form(r, `The graph of ${X2} is stretched vertically and then moved ${mvU(h, k)}. Now it goes through ${pt([x, y])}. What was the factor of the stretch?`, `Stretch the graph of ${X2} vertically, and move it ${mvU(h, k)}. It then goes through ${pt([x, y])}. By which factor was it stretched?`), a, [[(y - k) / abs(d), `Square the distance to the vertex: ${abs(d)}² = ${q}.`], [y - k, `Divide by ${q}, the square of the distance to the vertex.`], [(y + k) / q, `Undo the move: ${k > 0 ? "subtract" : "add"} ${abs(k)}.`], [(y - k) / (x * x), `The distance to the vertex is ${abs(d)}, not ${abs(x)}.`], [a * 2, `Divide by ${q}, not by half of it.`]], `The vertex is ${pt([h, k])}. The point is ${abs(d)} beside it and ${a * q} higher. ${a * q} ${D} ${q} = ${a}.`);
  }),
];

// ======================= 8.2.2 graph quadratic functions in vertex form =======================
const GR = (r: Rnd, f: string) => form(r, `Which graph shows ${f}?`, `Which picture is the graph of ${f}?`);
const gvf: Gen[] = [
  retry((r, l) => {
    const Q = rq(r, [1, -1], 2, 3), { a, h, k } = Q; if (abs(h) === abs(k)) return undefined; const v = `The parentheses are 0 at x = ${Z(h)}, so the vertex is ${pt([h, k])}.`;
    return gQ(r, l, GR(r, vF(Q)), Q, [[qd(a, -h, k), v], [qd(a, h, -k), `The number after the square is the height of the vertex: ${Z(k)}.`], [qd(-a, h, k), `The number in front is ${Z(a)}, so the graph opens ${opens(Q)}.`], [qd(a, k, h), v], [qd(a, -k, h), v], [qd(-a, -h, k), v]], `The vertex is ${pt([h, k])}, and the graph opens ${opens(Q)}.`);
  }),
  retry((r, l) => {
    const Q = qd(z(r, 2, 9), z(r, 1, 20), z(r, 1, 25)), { a, h, k } = Q, T = (p: XY, up: boolean) => `${pt(p)}, opens ${up ? "up" : "down"}`, up = a > 0; if (abs(h) === abs(k)) return undefined;
    return pickQ(r, l, form(r, `Where is the vertex of ${vF(Q)}, and how does the graph open?`, `You want to graph ${vF(Q)}. What are its vertex and its direction?`), T([h, k], up), [[T([-h, k], up), `x${sd(-h)} is 0 for x = ${Z(h)}.`], [T([h, k], !up), `The number in front, ${Z(a)}, is ${up ? "positive" : "negative"}.`], [T([-h, k], !up), `x${sd(-h)} is 0 for x = ${Z(h)}, and the number in front is ${up ? "positive" : "negative"}.`], [T([h, -k], up), `The height of the vertex is ${Z(k)}.`], [T([k, h], up), "The number in the parentheses belongs to x, the number after them to y."]], `The square is 0 at x = ${Z(h)}, and there f(x) = ${Z(k)}. The number in front is ${up ? "positive" : "negative"}.`);
  }),
  retry((r, l) => {
    const Q = rq(r, [2, -2, 0.5, -0.5], 2, 3), { a, h, k } = Q, i = abs(a) === 2 ? 0.5 : 2, s = sgnOf(a), d = far(a), v = `From the vertex, ${d} to the side changes the height by ${num(abs(a) * d * d)}.`; 
    return gQ(r, l, GR(r, vF(Q)), Q, [[qd(s * i, h, k), v], [qd(s, h, k), v], [qd(-a, h, k), `The number in front is ${a > 0 ? "positive" : "negative"}, so the graph opens ${opens(Q)}.`], [qd(a, -h, k), `The vertex is at x = ${Z(h)}, where x${sd(-h)} is 0.`]], `The vertex is ${pt([h, k])}. ${v}`);
  }),
  retry((r, l) => {
    const Q = rq(r, [1, -1, 2, -2, 0.5, -0.5, 3, -3]), { a, h, k } = Q, d = far(a), s = sgnOf(a); if (abs(h) === abs(k)) return undefined;
    return rQ(r, l, form(r, "This is the graph of f. What is f(x) in vertex form?", "Which rule for f(x) gives this parabola?"), Q, [[qd(a, -h, k), `The vertex is at x = ${Z(h)}, and there the parentheses must be 0.`], [qd(-a, h, k), `The graph opens ${opens(Q)}, so the number in front is ${a > 0 ? "positive" : "negative"}.`], [qd(s * (abs(a) === 1 ? 2 : 1), h, k), `From the vertex, ${d} to the side changes the height by ${num(abs(a) * d * d)}.`], [qd(a, k, h), "The x-value of the vertex belongs in the parentheses, its height after them."], [qd(a, h, -k), `The vertex has the height ${Z(k)}.`]], `The vertex is ${pt([h, k])}. From there, ${d} to the side changes the height by ${Z(a * d * d)}${d > 1 ? `, and ${Z(a * d * d)} ${D} ${d * d} = ${num(a)}` : ""}.`, gB(Q));
  }),
  retry((r, l) => {
    const Q = qd(z(r, 1, 6), z(r, 2, 15), z(r, 1, 30)), d = z(r, 2, 6), x = Q.h + d, y = qv(Q, x), m = Q.h - d; if (!x || !m || !y || m === -x) return undefined;
    return pickQ(r, l, form(r, `The graph of ${vF(Q)} goes through ${pt([x, y])}. Which mirror point is on it, too?`, `You graph ${vF(Q)} and mark ${pt([x, y])}. At which other point does the graph have the same height?`), pt([m, y]), [[pt([-x, y]), `The mirror is the line x = ${Z(Q.h)}, not the y-axis.`], [pt([m, -y]), "The mirror point has the same height, with the same sign."], [pt([x, -y]), "The mirror line is vertical, so x changes and y stays."], [pt([m - sgnOf(d), y]), `${Z(x)} is ${abs(d)} from the axis. Go exactly ${abs(d)} to the other side.`], [pt([Q.h, y]), `x = ${Z(Q.h)} is the axis itself. There the height is ${Z(Q.k)}.`]], `The axis of symmetry is x = ${Z(Q.h)}. The point is ${abs(d)} to the ${d > 0 ? "right" : "left"} of it, so its mirror point is ${abs(d)} to the ${d > 0 ? "left" : "right"}.`);
  }),
  retry((r, l) => {
    const a = z(r, 1, 6), h = z(r, 1, 12), d = int(r, 2, 9), k = -a * d * d, Q = qd(a, h, k); if (d === abs(h)) return undefined;
    if (r() < 0.65) return pickQ(r, l, form(r, `Where does the graph of ${vF(Q)} cross the x-axis?`, `At which x does the graph of ${vF(Q)} meet the x-axis?`), xx(h - d, h + d), [[xx(-h - d, -h + d), `x${sd(-h)} is 0 at x = ${Z(h)}. Check its sign.`], [xx(h - d * d, h + d * d), `Take the square root of ${d * d}.`], [xx(-d, d), `Those are the values of x${sd(-h)}. Now solve for x.`], [xx(h - d, d - h), `Both places have the same distance from x = ${Z(h)}.`]], `f(x) = 0 gives (x${sd(-h)})² = ${d * d}. So x${sd(-h)} is ${d} or ${Z(-d)}.`);
    const c = z(r, 1, 40), P = qd(a, h, c), y = qv(P, 0);
    return iQ(r, l, form(r, `At which height does the graph of ${vF(P)} cross the y-axis?`, `The graph of ${vF(P)} meets the y-axis. What is y there?`), y, [[c, `That is the height of the vertex. Put in x = 0.`], [h * h + c, `Multiply the square by ${Z(a)}, too.`], [a * h + c, `Square ${Z(-h)} first.`], [-a * h * h + c, `(${Z(-h)})² is positive.`], [a * h * h, `Now ${c > 0 ? "add" : "subtract"} ${abs(c)}.`]], `For x = 0, the square is ${h * h}. ${Z(a)} ${X} ${h * h} = ${num(a * h * h)}, and then ${c > 0 ? "add" : "subtract"} ${abs(c)}.`);
  }),
];

// ======================= 8.2.3 write a quadratic function in vertex form from its vertex and another point =======================
const askV = (r: Rnd, v: XY, p: XY) => form(r, `A parabola has the vertex ${pt(v)} and goes through ${pt(p)}. What is f(x)?`, `The vertex of f is ${pt(v)}, and ${pt(p)} is another point of its graph. What is f(x)?`, `The graph of f turns at ${pt(v)} and passes through ${pt(p)}. Which rule is right?`);
const whyV = (Q: Qd, x: number) => { const d = x - Q.h, y = qv(Q, x); return `Put the point in: ${Z(y)} = a ${X} ${abs(d) === 1 ? "1" : `${abs(d)}²`}${sd(Q.k)}. So ${d * d === 1 ? "a" : `${num(d * d)}a`} = ${num(y - Q.k)}${d * d === 1 ? "" : `, and a = ${num(Q.a)}`}.`; };
const wvBad = (Q: Qd, x: number): Bad => { const d = x - Q.h, s = `Test x = ${Z(x)}: the value must be ${Z(qv(Q, x))}.`; return [[qd(-Q.a, Q.h, Q.k), `The point is ${Q.a > 0 ? "above" : "below"} the vertex, so the graph opens ${opens(Q)}.`], [qd(Q.a, -Q.h, Q.k), `The parentheses must be 0 at x = ${Z(Q.h)}.`], ...(abs(d) > 1 ? [[qd(Q.a * abs(d), Q.h, Q.k), `Divide by the square of the distance to the vertex, ${d * d}. ${s}`] as [Qd, string]] : []), ...(abs(Q.a) !== 1 ? [[qd(sgnOf(Q.a), Q.h, Q.k), `The number a is missing. ${s}`] as [Qd, string]] : [[qd(2 * Q.a, Q.h, Q.k), s] as [Qd, string]]), [qd(Q.a, Q.h, -Q.k), `The height of the vertex is ${Z(Q.k)}.`], [qd(Q.a, Q.k, Q.h), "The x-value of the vertex belongs in the parentheses, its height after them."]]; };
const wvp: Gen[] = [
  retry((r, l) => { const Q = qd(z(r, 2, 12), z(r, 1, 12), z(r, 1, 15)), x = Q.h + pick(r, [1, -1]); if (abs(Q.h) === abs(Q.k)) return undefined; return rQ(r, l, askV(r, [Q.h, Q.k], [x, qv(Q, x)]), Q, wvBad(Q, x), whyV(Q, x)); }),
  retry((r, l) => {
    const a = z(r, 2, 9), h = z(r, 1, 12), k = z(r, 1, 20), d = z(r, 2, 4), x = h + d, Q = qd(a, h, k), y = qv(Q, x), F = nb(`f(x) = a(x${sd(-h)})²${sd(k)}`);
    return iQ(r, l, form(r, `The graph of ${F} goes through ${pt([x, y])}. What is a?`, `${F}, and f(${Z(x)}) = ${num(y)}. What is a?`), a, [[(y - k) / d, `${Z(d)} must be squared: ${d * d}.`], [y - k, `Divide by ${d * d} at the end.`], [(y + k) / (d * d), `Take ${Z(k)} to the other side with the opposite sign.`], [y / (d * d), `First ${k > 0 ? "subtract" : "add"} ${abs(k)}.`]], `For x = ${Z(x)}, the square is ${d * d}. So ${d * d}a = ${num(y - k)}.`);
  }),
  retry((r, l) => { const Q = qd(z(r, 1, 6), z(r, 1, 12), z(r, 1, 15)), x = Q.h + z(r, 2, 5); if (abs(Q.h) === abs(Q.k)) return undefined; return rQ(r, l, askV(r, [Q.h, Q.k], [x, qv(Q, x)]), Q, wvBad(Q, x), whyV(Q, x)); }),
  retry((r, l) => {
    const Q = rq(r, [1, -1, 2, -2, 3, -3, 4, -4, 0.5, -0.5]), d = far(Q.a) * pick(r, [1, -1]), x = Q.h + d; if (abs(Q.h) === abs(Q.k)) return undefined;
    return rQ(r, l, form(r, "The dots show the vertex and one more point. What is f(x)?", "Use the vertex and the other dot. What is f(x)?"), Q, wvBad(Q, x), `The vertex is ${pt([Q.h, Q.k])}, and the other dot is ${pt([x, qv(Q, x)])}. ${whyV(Q, x)}`, gB(Q, [[Q.h, Q.k], [x, qv(Q, x)]]));
  }),
  retry((r, l) => {
    const a = pick(r, [0.5, -0.5, 0.25, -0.25, 1.5, -1.5, 2.5, -2.5, 0.75, -0.75]), d = pick(r, isI(a * 4) && !isI(a * 2) ? [2, -2, 4, -4, 6, -6] : [2, -2, 4, -4]), Q = qd(a, z(r, 1, 15), z(r, 1, 20)), x = Q.h + d; if (abs(Q.h) === abs(Q.k)) return undefined;
    return rQ(r, l, askV(r, [Q.h, Q.k], [x, qv(Q, x)]), Q, wvBad(Q, x), whyV(Q, x));
  }),
  retry((r, l) => {
    const a = z(r, 1, 5), h = z(r, 1, 12), k = z(r, 1, 25), d = int(r, 2, 4), e = z(r, 5, 9), Q = qd(a, h, k), p = h + d, x = h + e, y = qv(Q, p), v = qv(Q, x); if (!x || !v) return undefined;
    return iQ(r, l, form(r, `A quadratic function has the vertex ${pt([h, k])}, and f(${Z(p)}) = ${num(y)}. What is f(${Z(x)})?`, `The parabola of f has the vertex ${pt([h, k])} and goes through ${pt([p, y])}. What is f(${Z(x)})?`), v, [[a * d * abs(e) + k, `${e * e} is the square of the distance here.`], [e * e + k, `Find a first: it is ${Z(a)}.`], [k + ((y - k) / d) * abs(e), "That would be a straight line from the vertex."], [a * e * e, `The height of the vertex, ${Z(k)}, is missing.`], [a * e * e - k, `Watch the sign of the ${abs(k)}.`]], `From ${pt([p, y])}: ${d * d}a = ${num(y - k)}, so a = ${Z(a)}. At x = ${Z(x)}, the square is ${e * e}, and ${Z(a)} ${X} ${e * e}${sd(k)} = ${num(v)}.`);
  }),
];

// ======================= 8.2.4 describe function transformations =======================
/** c f(x − h) + k as text */
const fE = (c: number, h: number, k: number) => nb(`${lead(c)}f(x${sd(-h)})${sd(k)}`), gE = (c: number, h: number, k: number) => nb(`g(x) = ${fE(c, h, k)}`);
const dft: Gen[] = [
  retry((r, l) => {
    const h = z(r, 1, 20), k = z(r, 1, 20), E = gE(1, h, k); if (abs(h) === abs(k)) return undefined; const t = `f(x${sd(-h)}) moves the graph to the ${h > 0 ? "right" : "left"}: what f does at 0, g does at ${Z(h)}.`;
    return pickQ(r, l, form(r, `${E}. How does the graph of f move to become the graph of g?`, `Which move turns the graph of f into the graph of ${E}?`), mv(h, k), [[mv(-h, k), t], [mv(h, -k), `The number at the end changes the height: ${k > 0 ? "plus is up" : "minus is down"}.`], [mv(-h, -k), `Both directions are wrong. ${t}`], [mv(k, h), "The number in the parentheses moves left or right, the one at the end up or down."]], `The number next to x moves the graph left or right, against its sign. The number at the end moves it up or down.`);
  }),
  retry((r, l) => {
    const [n, i] = pick(r, FACS), ax = pick(r, ["x", "y"]), T = (a: string, c: number) => `Reflection over the ${a}-axis, vertical ${c < 1 ? "shrink" : "stretch"} by ${num(c)}`, E = nb(ax === "x" ? `g(x) = ${num(-n)}f(x)` : `g(x) = ${num(n)}f(${M}x)`), o = ax === "x" ? "y" : "x", w1 = ax === "x" ? "The minus sign is in front of f, so every height changes its sign." : "The minus sign is next to x, so left and right are switched.", w2 = `Every height is multiplied by ${num(n)}.`;
    return pickQ(r, l, form(r, `Which description fits ${E}?`, `How does the graph of f become the graph of ${E}?`), T(ax, n), [[T(o, n), w1], [T(ax, i), w2], [T(o, i), `${w1} ${w2}`]], `${w1} ${w2}`);
  }),
  retry((r, l) => {
    const c = pick(r, [1, 1, -1]), a = pick(r, [1, -1, 2, 0.5]), F = qd(a, int(r, -2, 2), int(r, -2, 3)), h = z(r, 1, 4), k = z(r, 1, 5), G = qd(c * a, F.h + h, c * F.k + k), wx: XY = [Math.min(-1, F.h - 2, G.h - 2), Math.max(1, F.h + 2, G.h + 2)], lo = (Q: Qd) => (Q.a > 0 ? Q.k - 1 : Q.k - 4), hi = (Q: Qd) => (Q.a > 0 ? Q.k + 4 : Q.k + 1), wy: XY = [Math.min(-1, lo(F), lo(G)), Math.max(1, hi(F), hi(G))];
    if (wx[1] - wx[0] > 9 || wy[1] - wy[0] > 11 || abs(h) === abs(k)) return undefined; const a1: [number, number, number] = [c, h, k], img = (e: [number, number, number]) => qd(e[0] * a, F.h + e[1], e[0] * F.k + e[2]);
    const o: [[number, number, number], string][] = [[[c, -h, k], `From f to g, the vertex goes ${abs(h)} to the ${h > 0 ? "right" : "left"}, and that is x${sd(-h)}.`], [[c, h, -k], c > 0 ? `From f to g, the vertex goes ${abs(k)} ${k > 0 ? "up" : "down"}.` : `The reflected vertex has the height ${Z(-F.k)}. From there, go ${abs(k)} ${k > 0 ? "up" : "down"}.`], [[c, k, h], "Left and right belong in the parentheses, up and down after them."], [[-c, h, k], c > 0 ? "Both parabolas open the same way, so there is no reflection." : "g opens the other way, so f is reflected over the x-axis."], [[c, -h, -k], "Both directions are wrong."]];
    return pickQ(r, l, form(r, "Both graphs have the same shape. What is g(x)?", "The graph of f becomes the graph of g. What is g(x)?"), fE(...a1), o.filter(([e]) => !same(img(e), G)).map(([e, t]): TCand => [fE(...e), t]), `The vertex of f is ${pt([F.h, F.k])}, and the vertex of g is ${pt([G.h, G.k])}.${c < 0 ? " g opens the other way, so there is a minus sign in front of f." : ""}`, { pic: { kind: "win", x: wx, y: wy, crv: [line(F, wx, wy), line(G, wx, wy)], n: ["f", "g"], pts: dots(F, wx, wy), pt2: dots(G, wx, wy) } });
  }),
  retry((r, l) => {
    const n = int(r, 2, 9), h = z(r, 1, 12), k = z(r, 1, 12), E = gE(-n, h, k), T = (a: string, h1: number, k1: number, c = "stretch") => `${nb(`${abs(h1)} ${h1 > 0 ? "right" : "left"}`)}, reflect over the ${a}-axis, ${c} by ${c === "shrink" ? num([0, 0, 0.5, 0.3, 0.25, 0.2, 0.6, 0.7, 0.8, 0.9][n]) : n}, ${nb(`${abs(k1)} ${k1 > 0 ? "up" : "down"}`)}`;
    return pickQ(r, l, form(r, `Which steps lead from the graph of f to the graph of ${E}?`, `${E}. Which steps change the graph of f into the graph of g?`), T("x", h, k), [[T("x", -h, k), `f(x${sd(-h)}) is a move to the ${h > 0 ? "right" : "left"}.`], [T("y", h, k), "The minus sign is in front of f, so the heights change their signs."], [T("x", h, -k), `The last number is ${Z(k)}: ${k > 0 ? "up" : "down"}.`], [T("x", h, k, "shrink"), `The heights are multiplied by ${n}. That is a stretch.`]], `Inside f, the graph moves to the ${h > 0 ? "right" : "left"}. Then the heights are multiplied by ${Z(-n)}, and at the end ${abs(k)} is ${k > 0 ? "added" : "subtracted"}.`);
  }),
  retry((r, l) => {
    const F = qd(z(r, 1, 7), z(r, 1, 15), z(r, 1, 20)), h = z(r, 2, 16), k = z(r, 2, 25), G = qd(F.a, F.h + h, F.k + k); if (!G.h || !G.k || abs(h) === abs(k)) return undefined;
    return pickQ(r, l, form(r, `${vF(F)} and ${vF(G, "g")}. Which move takes the graph of f to the graph of g?`, `How does the graph of ${vF(F)} move to become the graph of ${vF(G, "g")}?`), mv(h, k), [[mv(-h, -k), "That is the way back, from g to f."], [mv(-h, k), `The vertex goes from x = ${Z(F.h)} to x = ${Z(G.h)}.`], [mv(h, -k), `The vertex goes from the height ${Z(F.k)} to ${Z(G.k)}.`], [mv(-F.h - G.h, k), `x${sd(-F.h)} is 0 at x = ${Z(F.h)}, and x${sd(-G.h)} is 0 at x = ${Z(G.h)}.`], [mv(G.h, G.k), "That is the move from (0, 0). Start at the vertex of f."]], `The vertex goes from ${pt([F.h, F.k])} to ${pt([G.h, G.k])}.`);
  }),
  retry((r, l) => {
    const x = z(r, 1, 12), y = z(r, 1, 12), c = z(r, 2, 6), h = z(r, 1, 12), k = z(r, 1, 15), g: XY = [x + h, c * y + k], E = gE(c, h, k); if (!g[0]) return undefined;
    return pickQ(r, l, form(r, `${pt(g)} is on the graph of ${E}. Which point is on the graph of f for sure?`, `The graph of ${E} goes through ${pt(g)}. Through which point does the graph of f go?`), pt([x, y]), [[pt([g[0] + h, y]), `f gets the number x${sd(-h)}, and that is ${Z(x)}.`], [pt([x, g[1]]), `${num(g[1])} is the value of g. Undo ${Z(k)} and ${Z(c)} to find the value of f.`], [pt([x, c * g[1] + k]), "That goes from f to g once more. Here you go back from g to f."], [pt([x, g[1] - k]), `Divide by ${Z(c)}, too.`], [pt([g[0], y]), `f gets the number x${sd(-h)}, not x.`]], `x${sd(-h)} is ${Z(x)}. For the value, solve ${num(g[1])} = ${Z(c)} ${X} f(${Z(x)})${sd(k)}: f(${Z(x)}) = ${Z(y)}.`);
  }),
];

// ======================= 8.3.1 graph quadratic functions in standard form =======================
const axW = (a: number, b: number) => `The axis is x = ${M}b/(2a). Here b = ${Z(b)} and 2a = ${Z(2 * a)}.`;
const gsf: Gen[] = [
  retry((r, l) => {
    const Q = qd(z(r, 1, 6), z(r, 1, 9), 0), [a, b] = cf(Q), c = z(r, 1, 30), h = Q.h, S = nb(`f(x) = ${pT3(a, b, c)}`), e = (n: number) => rel("x", "=", n);
    return pickQ(r, l, form(r, `You want to graph ${S}. Which line is its axis of symmetry?`, `What is the axis of symmetry of the graph of ${S}?`), e(h), [[e(-h), `Mind the minus sign in ${M}b/(2a).`], [e(2 * h), "Divide by 2a, not only by a."], [e(b), `That is only b. Divide ${Z(-b)} by ${Z(2 * a)}.`], [e(c), `${Z(c)} is the height at x = 0.`], [e(-2 * h), `Divide by 2a, and mind the minus sign in ${M}b/(2a).`]], axW(a, b));
  }),
  retry((r, l) => {
    const h = z(r, 1, 2), a = pick(r, [1, -1]), c = int(r, -4, 4), Q = qd(a, h, c - a * h * h), w = `The axis is x = ${Z(h)}.`; if (abs(Q.k) > 3 || !Q.k) return undefined;
    return gQ(r, l, GR(r, sF(Q)), Q, [[qd(a, -h, Q.k), `${w} Mind the minus sign in ${M}b/(2a).`], [qd(-a, h, Q.k), `The number in front of x² is ${a > 0 ? "positive" : "negative"}, so the graph opens ${opens(Q)}.`], [qd(a, h, -Q.k), `Put x = ${Z(h)} into the rule: the vertex has the height ${Z(Q.k)}.`], [qd(a, h, c), `${Z(c)} is the height at x = 0, not at the vertex.`], [qd(-a, -h, -Q.k), `${w} The graph opens ${opens(Q)}.`]], `${w} There f(x) = ${Z(Q.k)}, so the vertex is ${pt([h, Q.k])}. The graph opens ${opens(Q)}.`);
  }),
  retry((r, l) => {
    const Q = qd(z(r, 1, 4), z(r, 2, 9), z(r, 1, 30)), [a, b, c] = cf(Q), { h, k } = Q, y2 = r3(a * h * h - b * h + c); if (!c || abs(c) > 400) return undefined;
    return pickQ(r, l, form(r, `Which point is the vertex of the graph of ${sF(Q)}?`, `You graph ${sF(Q)} and start with the vertex. Where is it?`), pt([h, k]), [[pt([-h, y2]), `Mind the minus sign in ${M}b/(2a).`], [pt([h, c]), `${num(c)} is the height at x = 0. Put x = ${Z(h)} into the rule.`], [pt([2 * h, c]), "Divide by 2a, not only by a. That point is the mirror point of the one on the y-axis."], [pt([h, -k]), `Work out f(${Z(h)}) again, and mind the signs.`], [pt([0, c]), "That is the point on the y-axis."]], `${axW(a, b)} So x = ${Z(h)}, and f(${Z(h)}) = ${num(k)}.`);
  }),
  retry((r, l) => {
    const Q = rq(r, [1, -1, 2, -2]), { a, h, k } = Q, [, b, c] = cf(Q); if (abs(h) === abs(k) || c === 0) return undefined;
    return wq(r, l, form(r, "This is the graph of f. What is f(x) in standard form?", "Which rule for f(x) gives this graph?"), sT(Q), ([[pT3(a, -b, c), `The axis of symmetry is x = ${Z(h)}, so ${M}b/(2a) must be ${Z(h)}.`], [pT3(a, b, k), `${Z(k)} is the height of the vertex. The last number is the height at x = 0.`], [pT3(-a, -b, k * 2 - c), `The graph opens ${opens(Q)}, so the number in front of x² is ${a > 0 ? "positive" : "negative"}.`], [pT3(a, b / 2, c), `Multiplied out, (x${sd(-h)})² has the middle term ${lead(-2 * h)}x.`]] as TCand[]), `The vertex is ${pt([h, k])}, so f(x) = ${vT(Q)}. Multiplied out, that is ${sT(Q)}.`, gB(Q));
  }),
  retry((r, l) => {
    const [a, h] = pick(r, [[2, 1], [2, -1], [-2, 1], [-2, -1], [0.5, 2], [0.5, -2], [-0.5, 2], [-0.5, -2]] as XY[]), Q = qd(a, h, z(r, 1, 3)), { k } = Q, c = cf(Q)[2], s = sgnOf(a), i = abs(a) === 2 ? 0.5 : 2, d = far(a), w = `The axis is x = ${Z(h)}.`; if (!isI(c) || !c) return undefined;
    return gQ(r, l, GR(r, sF(Q)), Q, [[qd(a, -h, k), `${w} Mind the minus sign in ${M}b/(2a).`], [qd(s * i, h, k), `From the vertex, ${d} to the side changes the height by ${num(abs(a) * d * d)}.`], [qd(-a, h, k), `The number in front of x² is ${a > 0 ? "positive" : "negative"}, so the graph opens ${opens(Q)}.`], [qd(a, h, -k), `Put x = ${Z(h)} into the rule: the vertex has the height ${Z(k)}.`], [qd(a, h, c), `${Z(c)} is the height at x = 0, not at the vertex.`]], `${w} There f(x) = ${Z(k)}, so the vertex is ${pt([h, k])}. The number in front of x² is ${num(a)}.`);
  }),
  retry((r, l) => {
    const Q = qd(z(r, 2, 6), z(r, 2, 9), z(r, 1, 40)), [a, b, c] = cf(Q), h = Q.h; if (!c || abs(c) > 500) return undefined;
    if (half(r)) return pickQ(r, l, form(r, `The graph of ${sF(Q)} goes through ${pt([0, c])}. At which other point does it have the same height?`, `You graph ${sF(Q)} and mark ${pt([0, c])}. What is its mirror point?`), pt([2 * h, c]), [[pt([-2 * h, c]), `The axis is x = ${Z(h)}, so the mirror point is on the ${h > 0 ? "right" : "left"} of the y-axis.`], [pt([h, c]), `x = ${Z(h)} is the axis. The mirror point is just as far on its other side.`], [pt([h, Q.k]), "That is the vertex. It has another height."], [pt([2 * h, -c]), "The mirror point has the same height, with the same sign."], [pt([4 * h, c]), "Divide by 2a to find the axis, not only by a."]], `The axis is x = ${Z(h)}. The point on the y-axis is ${abs(h)} beside it, so the mirror point is ${abs(h)} on its other side.`);
    const F = nb(`f(x) = ${lead(a)}x² + bx${sd(c)}`);
    return iQ(r, l, form(r, `The axis of symmetry of the graph of ${F} is x = ${Z(h)}. What is b?`, `The graph of ${F} has its vertex at x = ${Z(h)}. What is b?`), b, [[-a * h, `The axis is ${M}b/(2a), so multiply by 2a, not by a.`], [a * h, `Multiply by 2a and mind the minus sign.`], [-2 * h, `Multiply by ${Z(a)}, too.`], [c, `${Z(c)} is the height at x = 0.`]], `${M}b/(2a) = ${Z(h)} means ${M}b = ${Z(2 * a)} ${X} ${h < 0 ? `(${Z(h)})` : h}, and that is ${Z(2 * a * h)}.`);
  }),
];

// ======================= 8.3.2 characteristics of quadratic functions: equations =======================
const cqe: Gen[] = [
  retry((r, l) => {
    const Q = qd(z(r, 1, 4), z(r, 1, 8), z(r, 1, 30)), [a, , c] = cf(Q), { h, k } = Q, up = a > 0, T = (m: boolean, v: number) => `It has a ${m ? "minimum" : "maximum"} of ${num(v)}`; if (!c || h === k) return undefined;
    return pickQ(r, l, form(r, `What is true of ${sF(Q)}?`, `Which sentence about ${sF(Q)} is true?`), T(up, k), [[T(!up, k), `The number in front of x² is ${up ? "positive" : "negative"}, so the graph opens ${opens(Q)}.`], [T(up, c), `${num(c)} is the value at x = 0. The vertex is at x = ${Z(h)}.`], [T(up, h), `${Z(h)} is the place x. Put it into the rule to find the value.`], [T(!up, c), `The graph opens ${opens(Q)}, and ${num(c)} is only the value at x = 0.`]], `The vertex is at x = ${Z(h)}, and f(${Z(h)}) = ${num(k)}. The graph opens ${opens(Q)}.`);
  }),
  retry((r, l) => {
    const a = z(r, 2, 6), p = z(r, 1, 9), q = z(r, 1, 9), F = nb(`f(x) = ${fT(a, p, q)}`), v = a * p * q; if (p === q || p === -q) return undefined;
    return iQ(r, l, form(r, `At which height does the graph of ${F} cross the y-axis?`, `What is the y-intercept of the graph of ${F}?`), v, [[p * q, `Multiply by the ${Z(a)} in front, too.`], [-a * (p + q), "At x = 0, the two parentheses are multiplied, not added."], [a, `At x = 0, the parentheses are ${Z(-p)} and ${Z(-q)}. Multiply all three numbers.`], [a + p * q, "Multiply all three numbers."]], `For x = 0, f(x) = ${Z(a)} ${X} ${p > 0 ? `(${Z(-p)})` : -p} ${X} ${q > 0 ? `(${Z(-q)})` : -q} = ${num(v)}.`);
  }),
  retry((r, l) => {
    const a = pick(r, [1, 1, 1, -1, 2, 3, -2]), p = z(r, 1, 12), q = z(r, 1, 12), b = -a * (p + q), c = a * p * q; if (abs(p) === abs(q)) return undefined;
    return pickQ(r, l, form(r, `What are the zeros of ${nb(`f(x) = ${pT3(a, b, c)}`)}?`, `Where does the graph of ${nb(`f(x) = ${pT3(a, b, c)}`)} cross the x-axis?`), xx(p, q), [[xx(-p, -q), "The signs are switched: a factor is 0 when x is the opposite of its number."], [xx(p, -q), `Test it: x = ${Z(-q)} does not give 0.`], [xx(-p, q), `Test it: x = ${Z(-p)} does not give 0.`], ...(abs(b) !== abs(c) && b ? [[xx(b, c), "Those are the numbers in the rule. Factor it first."] as TCand] : [])], `In factors, f(x) = ${fT(a, p, q)}. A product is 0 if one of its factors is 0.`);
  }),
  retry((r, l) => {
    const a = z(r, 1, 5), h = z(r, 1, 9), d = int(r, 2, 6), p = h - d, q = h + d, k = -a * d * d, F = nb(`f(x) = ${fT(a, p, q)}`); if (!p || !q || h === k) return undefined;
    return pickQ(r, l, form(r, `What is the vertex of the graph of ${F}?`, `Where does the graph of ${F} turn?`), pt([h, k]), [[pt([-h, k]), `The zeros are ${Z(p)} and ${Z(q)}, with the opposite signs of the numbers in the parentheses.`], [pt([p + q, qv(qd(a, h, k), p + q)]), "Divide the sum of the zeros by 2 to find the middle."], [pt([h, -k]), `Put x = ${Z(h)} into the rule again, and mind the signs.`], ...(a !== 1 ? [[pt([h, -d * d]), `Multiply by the ${Z(a)} in front, too.`] as TCand] : []), [pt([h, a * p * q]), `${num(a * p * q)} is the height at x = 0.`], [pt([0, a * p * q]), "That is the point on the y-axis."]], `The zeros are ${Z(p)} and ${Z(q)}, and the vertex is in the middle, at x = ${Z(h)}. There f(x) = ${num(k)}.`);
  }),
  retry((r, l) => {
    const Q = qd(z(r, 1, 6), z(r, 2, 12), z(r, 1, 40)), [a, b, c] = cf(Q), h = Q.h, inc = half(r), gr = inc === a > 0; if (!c || abs(c) > 999) return undefined;
    return pickQ(r, l, form(r, `For which x does ${sF(Q)} ${inc ? "increase" : "decrease"}?`, `Where does the graph of ${sF(Q)} ${inc ? "rise" : "fall"} from left to right?`), rel("x", gr ? ">" : "<", h), [[rel("x", gr ? "<" : ">", h), `The graph opens ${opens(Q)}, so on that side it ${inc ? "falls" : "rises"}.`], [rel("x", gr ? ">" : "<", -h), `Mind the minus sign in ${M}b/(2a).`], [rel("x", gr ? "<" : ">", -h), `The axis is x = ${Z(h)}, and the graph opens ${opens(Q)}.`], [rel("x", gr ? ">" : "<", 2 * h), "Divide by 2a, not only by a."]], `${axW(a, b)} The vertex is at x = ${Z(h)}, and the graph opens ${opens(Q)}.`);
  }),
  retry((r, l) => {
    const up = half(r), s = up ? 1 : -1, ks = some(r, run(2, 30), 4).sort((x, y) => x - y), T = (m: number) => s * -m, best = ks[3], w = up ? "minimum" : "maximum", a = () => s * int(r, 1, 3); if (ks[3] - ks[2] < 2) return undefined;
    const A = qd(a(), z(r, 1, 5), T(best)), o: [Qd, "v" | "s"][] = shuffled(r, [qd(a(), 0, T(ks[2])), qd(a(), z(r, 10, 40), T(ks[1])), qd(a(), z(r, 1, 5), T(ks[0]))]).map((q, i): [Qd, "v" | "s"] => [q, abs(q.h) > 5 || i ? "v" : "s"]), tx = (Q: Qd, f: string) => nb(f === "s" ? sF(Q) : vF(Q));
    if (!cf(A)[2]) return undefined;
    return pickQ(r, l, form(r, `Which of these functions has the ${up ? "least minimum" : "greatest maximum"}?`, `Which function reaches the ${up ? "lowest" : "highest"} value?`), tx(A, "s"), o.map(([Q, f]): TCand => [tx(Q, f), `Its ${w} is ${num(Q.k)}.`]), `Its vertex is ${pt([A.h, A.k])}, so its ${w} is ${num(A.k)}.`);
  }),
];

// ======================= 8.3.3 domain and range of quadratic functions: equations =======================
const drqe: Gen[] = [
  retry((r, l) => {
    const Q = qd(z(r, 1, 9), z(r, 1, 25), z(r, 1, 40)), { a, h, k } = Q, up = a > 0; if (abs(h) === abs(k)) return undefined;
    return pickQ(r, l, form(r, `What is the range of ${vF(Q)}?`, `Which values y does ${vF(Q)} take?`), ge("y", k, up), [[ge("y", k, !up), `The number in front is ${up ? "positive" : "negative"}, so the graph opens ${opens(Q)}.`], [ge("y", h, up), `${Z(h)} is the x-value of the vertex. Its height is ${Z(k)}.`], [ALL, "That is the domain. The square is never negative, so the range has an end."], [ge("y", -k, up), `Watch the sign of the ${abs(k)}.`]], `The square is never negative. Its number in front is ${up ? "positive" : "negative"}, so ${Z(k)} is the ${up ? "least" : "greatest"} value.`);
  }),
  retry((r, l) => {
    const Q = qd(z(r, 1, 12), 0, z(r, 1, 50)), { a, k } = Q, up = a > 0, T = (d: string, g: string) => `Domain: ${d}, range: ${g}`, all = "all real numbers";
    return pickQ(r, l, form(r, `What are the domain and the range of ${vF(Q)}?`, `Which domain and range does ${vF(Q)} have?`), T(all, ge("y", k, up)), [[T(all, ge("y", k, !up)), `The number in front of x² is ${up ? "positive" : "negative"}, so the graph opens ${opens(Q)}.`], [T(ge("x", k, up), all), "They are switched: the domain is about x, the range about y."], [T(ge("x", 0), ge("y", k, up)), "You can square negative numbers, too, so x can be any number."], [T(all, all), `x² is never negative, so the values stop at ${Z(k)}.`]], `Every x can be squared. x² is 0 or more, so ${Z(k)} is the ${up ? "least" : "greatest"} value.`);
  }),
  retry((r, l) => {
    const Q = qd(z(r, 1, 4), z(r, 1, 9), z(r, 1, 40)), [a, b, c] = cf(Q), { h, k } = Q, up = a > 0; if (!c || h === k) return undefined;
    return pickQ(r, l, form(r, `What is the range of ${sF(Q)}?`, `Which values y does ${sF(Q)} take?`), ge("y", k, up), [[ge("y", c, up), `${num(c)} is the value at x = 0. The vertex is at x = ${Z(h)}.`], [ge("y", k, !up), `The number in front of x² is ${up ? "positive" : "negative"}, so the graph opens ${opens(Q)}.`], [ge("y", h, up), `${Z(h)} is the x-value of the vertex. Put it into the rule.`], [ge("y", c, !up), `Find the vertex first. The graph opens ${opens(Q)}.`]], `${axW(a, b)} The vertex is at x = ${Z(h)}, and f(${Z(h)}) = ${num(k)}.`);
  }),
  retry((r, l) => {
    const Q = qd(z(r, 1, 5), z(r, 1, 6), z(r, 1, 20)), p = Q.h - int(r, 1, 6), q = Q.h + int(r, 1, 6), [fp, fq] = [qv(Q, p), qv(Q, q)], R = rng(Q, p, q), up = Q.a > 0; if (abs(fp) === abs(fq)) return undefined;
    return pickQ(r, l, form(r, `${vF(Q)} is used only for ${iv("x", p, q)}. What is the range?`, `The domain of ${vF(Q)} is ${iv("x", p, q)}. What is its range?`), iv("y", R.lo, R.hi), [[iv("y", Math.min(fp, fq), Math.max(fp, fq)), `Those are the values at the two ends. The vertex at x = ${Z(Q.h)} lies between them.`], [ge("y", Q.k, up), `The domain has two ends, so the values have a ${up ? "greatest" : "least"} one, too.`], [up ? iv("y", Q.k, Math.min(fp, fq)) : iv("y", Math.max(fp, fq), Q.k), "Look at the end that is farther from the vertex."], [iv("y", p, q), "That is the domain, the numbers for x."]], `The vertex gives ${Z(Q.k)}. The end farther from it, x = ${Z((fp > fq) === up ? p : q)}, gives ${num(up ? R.hi : R.lo)}.`);
  }),
  retry((r, l) => {
    const Q = qd(z(r, 1, 3), z(r, 1, 6), z(r, 1, 20)), c = cf(Q)[2], inside = half(r), p = inside ? Q.h - int(r, 1, 4) : Q.h + int(r, 1, 3), q = p + int(r, inside ? 5 : 2, inside ? 8 : 5), left = half(r), [fp, fq] = [qv(Q, p), qv(Q, q)], R = rng(Q, p, q, left, !left), up = Q.a > 0; if (!c || abs(fp) === abs(fq) || q <= Q.h) return undefined;
    const D0 = iv("x", p, q, left, !left), A = iv("y", R.lo, R.hi, R.lo1, R.hi1), w = inside ? `The vertex at x = ${Z(Q.h)} is in the domain and gives ${num(Q.k)}. ` : `The vertex at x = ${Z(Q.h)} is not in the domain, so only the ends count. `;
    return pickQ(r, l, form(r, `${sF(Q)} is used only for ${D0}. What is the range?`, `The domain of ${sF(Q)} is ${D0}. What is its range?`), A, [[iv("y", R.lo, R.hi, !R.lo1, !R.hi1), "Look at the signs in the domain again: < leaves the end out, ≤ takes it in."], [inside ? iv("y", Math.min(fp, fq), Math.max(fp, fq), left === fp < fq, left === fp > fq) : up ? iv("y", Q.k, R.hi, false, R.hi1) : iv("y", R.lo, Q.k, R.lo1, false), inside ? "Those are the values at the ends. The vertex lies between them." : `The value ${num(Q.k)} belongs to x = ${Z(Q.h)}, and that is outside of the domain.`], [iv("y", R.lo, R.hi, true, true), "Only one end of the domain is left out."], [iv("y", R.lo, R.hi), `One of the two values belongs to an end that is left out.`], [iv("y", p, q, left, !left), "That is the domain, the numbers for x."]], `${w}f(${Z(p)}) = ${num(fp)} and f(${Z(q)}) = ${num(fq)}, and x = ${Z(left ? p : q)} is left out.`);
  }),
  retry((r, l) => {
    const Q = qd(z(r, 1, 4), z(r, 2, 9), z(r, 1, 30)), [a, b, c] = cf(Q), { h, k } = Q, up = a > 0; if (!c || c === k || abs(c) > 500) return undefined; const F = nb(`f(x) = ${lead(a)}x²${b < 0 ? ` ${M} ` : " + "}${abs(b)}x + c`);
    if (half(r)) return iQ(r, l, form(r, `${F} has the range ${ge("y", k, up)}. What is c?`, `The range of ${F} is ${ge("y", k, up)}. Which number is c?`), c, [[k, `${Z(k)} is the value at the vertex, x = ${Z(h)}. c is the value at x = 0.`], [k - a * h * h, `At the vertex, the terms with x give ${num(-a * h * h)}. Undo that with the opposite sign.`], [a * h * h, `Now ${k > 0 ? "add" : "subtract"} ${abs(k)}.`], [k + h * h, `At x = ${Z(h)}, the terms with x give ${num(-a * h * h)}.`]], `The vertex is at x = ${Z(h)}. There the terms with x give ${num(-a * h * h)}, so ${num(-a * h * h)} + c = ${Z(k)}.`);
    const h2 = z(r, 2, 9), B = qd(a, k, h), S2 = qd(up ? int(r, 1, 4) : -int(r, 1, 4), h2, k - a * h2 * h2); if (abs(h) === abs(k) || S2.k === k) return undefined;
    return pickQ(r, l, form(r, `Which function has the range ${ge("y", k, up)}?`, `The range is ${ge("y", k, up)}. Which function is it?`), sF(Q), [[vF(qd(-a, z(r, 1, 9), k)), `Its graph opens ${up ? "down" : "up"}, so its range is ${ge("y", k, !up)}.`], [vF(B), `Its vertex is ${pt([k, h])}, so its range is ${ge("y", h, up)}.`], [nb(`f(x) = ${pT3(a, -2 * a * h2, k)}`), `${Z(k)} is its value at x = 0. Its vertex is lower or higher.`.replace("lower or higher", up ? "lower" : "higher")]], `Its vertex is ${pt([h, k])}, and its graph opens ${opens(Q)}.`);
  }),
];

// ======================= 8.4.1 interpret parts of quadratic expressions: word problems (Metric and US) =======================
const THR = ["ball", "model rocket", "firework", "stone", "water balloon", "tennis ball"];
/** a flight: −G(t − p)(t + q); G is 5 in meters and 16 in feet; p > q, so that it goes up first and the start is not its highest point */
const fly = (r: Rnd) => { const G = u(5, 16), q = int(r, 1, 5), p = q + int(r, 1, 6); return { G, p, q, L: u("meters", "feet"), N: pick(r, THR), b: G * (p - q), c: G * p * q, S: (b: number, c: number) => nb(`h(t) = ${pT3(-G, b, c, "t")}`) }; };
const HT = (r: Rnd, N: string, L: string, e: string) => form(r, `${e} is the height of a ${N} in ${L} after t seconds.`, `A ${N} is in the air. Its height after t seconds is ${e}, in ${L}.`);
const ipq: Gen[] = [
  retry((r, l) => {
    const { p, q, L, N, b, c, S } = fly(r); if (p === q) return undefined;
    return pickQ(r, l, `${HT(r, N, L, S(b, c))} What does ${c} tell?`, `It starts at a height of ${c} ${L}`, [[`Its greatest height is ${c} ${L}`, "The greatest height is at the vertex, not at t = 0."], [`It lands after ${c} seconds`, `${c} is a height. It lands when the height is 0.`], [`It rises ${c} ${L} each second`, "The number without t does not change with the time."], [`It is in the air for ${c} seconds`, `${c} is a height, not a time.`]], `For t = 0, the other terms are 0, so ${c} is the height at the start.`);
  }),
  retry((r, l) => {
    const a = int(r, 1, 9), h = int(r, 8, 70), k = int(r, 10, 90) * 50, P = nb(`P(x) = ${lead(-a)}(x ${M} ${h})² + ${cm(k)}`), T = pick(r, ["shop sells lamps", "baker sells cakes", "studio sells posters", "farm sells honey", "store sells backpacks"]), top = half(r), v = `$${cm(top ? k : h)}`; if (h * h * a === k) return undefined;
    return pickQ(r, l, `${form(r, `A ${T} at x dollars each. The profit in dollars is ${P}.`, `A ${T}. At a price of x dollars, the profit is ${P} dollars.`)} What does ${cm(top ? k : h)} tell?`, top ? `The greatest profit is ${v}` : `The profit is greatest at a price of ${v}`, top ? [[`The profit is greatest at a price of ${v}`, `The best price is the x-value of the vertex, $${h}.`], [`The profit is ${v} at a price of $0`, `At x = 0, the square is not 0, so the profit is less.`], [`The costs are ${v}`, "It is the value of P(x) when the square is 0."], [`Each item brings a profit of ${v}`, "P(x) is the profit from all items together."]] : [[`The greatest profit is ${v}`, `The greatest profit is the height of the vertex, $${cm(k)}.`], [`The profit is 0 at a price of ${v}`, `At x = ${h}, the square is 0, but the profit is $${cm(k)}.`], [`The price goes up by ${v}`, `${h} is the price x where the square is 0.`], [`The profit falls by ${v} for each dollar`, `${h} is a price, not a change of the profit.`]], `The square is 0 at x = ${h}. Everywhere else, something is subtracted from ${cm(k)}.`);
  }),
  retry((r, l) => {
    const { G, p, q, L, N } = fly(r), g0 = half(r), e = nb(`h(t) = ${M}${G}${g0 ? `t(t ${M} ${p})` : `(t ${M} ${p})(t + ${q})`}`); if (p < 3) return undefined;
    return pickQ(r, l, `${HT(r, N, L, e)} What does ${p} tell?`, `It lands after ${p} seconds`, [[`It is highest after ${p} seconds`, `At t = ${p}, one factor is 0, so the height is 0.`], [`It starts at a height of ${p} ${L}`, `${p} is a time: t ${M} ${p} is 0 at t = ${p}.`], [`Its greatest height is ${p} ${L}`, `${p} is a time, not a height.`], [`It rises for ${p} seconds`, `It rises only until the vertex. At t = ${p}, the height is 0.`]], `At t = ${p}, the factor t ${M} ${p} is 0, so the height is 0.`);
  }),
  retry((r, l) => {
    const [ev, one, buyers] = pick(r, [["concert", "ticket", "tickets"], ["bike shop", "bike rental", "rentals"], ["museum", "ticket", "tickets"], ["food truck", "lunch", "lunches"], ["cinema", "seat", "seats"]] as const), p = int(r, 8, 45), n = int(r, 10, 60) * 10, d = int(r, 2, 9) * (half(r) ? 1 : 5), up = half(r); if (d === p || n / d < 6) return undefined;
    const A = nb(up ? `${p} + x` : `${p} ${M} x`), B = nb(up ? `${n} ${M} ${d}x` : `${n} + ${d}x`), s = half(r), O = { p: `The new price of one ${one}`, n: `The number of ${buyers} sold`, m: "The money that comes in", c: `The change in the number of ${buyers}` };
    return pickQ(r, l, `A ${ev} sells ${n} ${buyers} at $${p} each. For each $1 ${up ? "more" : "less"}, it sells ${d} ${up ? "fewer" : "more"}. After x such steps, it takes in ${nb(`(${A})(${B})`)} dollars. What is ${s ? B : A}?`, s ? O.n : O.p, [[s ? O.p : O.n, s ? `The price is the other factor, ${A}.` : `The number sold is the other factor, ${B}.`], [O.m, "The money is the product of both factors."], [O.c, `The number sold changes by ${d}x. That is only a part of the other factor.`.replace("the other factor", s ? "this factor" : "the other factor")]], s ? `It starts with ${n} and ${up ? "loses" : "gains"} ${d} for each step.` : `The price starts at $${p} and changes by $1 for each step.`);
  }),
  retry((r, l) => {
    if (half(r)) {
      const { p, q, L, N, b, c, S } = fly(r); if (p <= q || b === c) return undefined;
      return pickQ(r, l, `${HT(r, N, L, S(b, c))} What does ${b} tell?`, `Its speed at the start is ${b} ${L} per second`, [[`It starts at a height of ${b} ${L}`, `The height at the start is the number without t, ${c}.`], [`Its greatest height is ${b} ${L}`, `${b} is multiplied by a time, so it is a speed.`], [`It is highest after ${b} seconds`, `${b} is multiplied by the time, so it is no time.`], [`It falls ${b} ${L} each second`, `The term ${b}t is positive, so it goes up at first.`]], `Without gravity, the height would be ${b}t + ${c}: ${b} ${L} more each second.`);
    }
    const w = int(r, 3, 15), n = int(r, 4, 24), L = u("meters", "feet"), k = pick(r, [0, 1, 2]), T = pick(r, [["pool", "path"], ["garden", "path"], ["picnic field", "strip of flowers"], ["stage", "walkway"]]); if (n <= w) return undefined; const a = w * n, E = nb(k === 0 ? `(${w} + 2x)(${n} + 2x)` : k === 1 ? `(${w} + 2x)(${n} + 2x) ${M} ${a}` : `${n} + 2x`);
    const O = [`The area of the ${T[0]} with the ${T[1]}`, `The area of the ${T[1]} alone`, `The length of the ${T[0]} with the ${T[1]}`, `The area of the ${T[0]} alone`, `The distance once around the ${T[1]}`];
    return pickQ(r, l, `A ${T[0]} is ${w} by ${n} ${L}. A ${T[1]} x ${L} wide goes all around it. What does ${E} tell?`, O[k], [[O[0], k === 1 ? `${a} is subtracted: that is the area of the ${T[0]}.` : "An area is a product of two lengths."], [O[1], k ? "An area is a product of two lengths." : `The area of the ${T[0]} is still in it. Nothing is subtracted.`], [O[2], "A product of two lengths is an area."], [O[3], `That is only ${w} ${X} ${n}.`], [O[4], "For a distance around, lengths are added."]], k === 2 ? `The ${T[1]} adds x at both ends of the length ${n}.` : `Both sides grow by 2x, so the product is the area of everything.${k ? ` Then the ${T[0]}, ${w} ${X} ${n} = ${a}, is taken away.` : ""}`);
  }),
  retry((r, l) => {
    const G = u(5, 16), m = int(r, 1, 6), d = m + int(r, 1, 4), p = m + d, q = d - m, N = pick(r, THR), k = G * d * d, c = G * p * q, b = 2 * G * m, L = u("meters", "feet"), t = pick(r, [0, 1, 2]), g = (x: string) => nb(`h(t) = ${x}`);
    const V = g(`${M}${G}(t ${M} ${m})² + ${cm(k)}`), F = g(`${M}${G}(t ${M} ${p})(t + ${q})`), S = g(pT3(-G, b, c, "t")), O = g(`${M}${G}(t² ${M} ${2 * m}t ${M} ${p * q})`), all = [V, F, S], W = [`the greatest height, ${cm(k)} ${L}`, `the time of the landing, ${p} seconds`, `the height at the start, ${cm(c)} ${L}`], ask = ["the greatest height", "the time when it lands", "the height at the start"][t];
    return pickQ(r, l, form(r, `The height h(t) of a ${N} can be written in four ways. Which one shows ${ask} at once?`, `All four rules give the same height of a ${N}. In which one can you read ${ask} without calculating?`), all[t], [...[0, 1, 2].filter((i) => i !== t).map((i): TCand => [all[i], `This form shows ${W[i]}.`]), [O, "Here the numbers must be multiplied or factored first."]], `This form shows ${W[t]}.`);
  }),
];

// ======================= 8.5.1 write linear, quadratic, and exponential functions from tables =======================
const ft = (xs: number[], ys: (number | "?")[], h: [string, string] = ["x", "f(x)"]) => tab(xs, ys, h), lT = (m: number, b: number, v = "x") => pT3(0, m, b, v), eT = (a: number, b: number, v = "x") => nb(`${a === 1 ? "" : `${num(a)} ${X} `}${num(b)}^(${v})`);
const RUL = (r: Rnd) => form(r, "Which rule gives the values f(x) in this table?", "What is f(x) in this table?"), difs = (l: number[]) => l.slice(1).map((y, i) => r3(y - l[i])), seqT = (l: number[]) => l.map((y) => num(y)).join(", ");
const wlqe: Gen[] = [
  retry((r, l) => {
    const a = pick(r, [1, 1, 2, 2, 3, 4, 5, -1, -2, -3]), c = z(r, 1, 12), xs = run(0, 4), ys = xs.map((x) => a * x * x + c);
    return wq(r, l, RUL(r), pT3(a, 0, c), [[lT(a, c), `That fits only x = 0 and x = 1. At x = 2, the value must be ${Z(ys[2])}.`], [lT(ys[2] - ys[1], c), "The differences are not equal, so the function is not linear."], [pT3(a, 0, -c), `At x = 0, the value is ${Z(c)}.`], [pT3(2 * a, 0, c), `At x = 1, the value must be ${Z(ys[1])}.`], [pT3(a, a, c), `At x = 1, the value must be ${Z(ys[1])}.`]], `At x = 0, the value is ${Z(c)}. The second differences are all ${Z(2 * a)}, so the number in front of x² is ${Z(a)}.`, { pic: ft(xs, ys) }, 1);
  }),
  retry((r, l) => {
    const xs = run(-2, 2); if (half(r)) {
      const b = pick(r, [2, 3, 0.5, 4]), a = b === 0.5 ? int(r, 1, 6) * 4 : b * b * int(r, 1, b === 2 ? 8 : 3), ys = xs.map((x) => r3(a * b ** x)), d = ys[3] - ys[2], i = b === 0.5 ? 2 : b === 2 ? 0.5 : b === 4 ? 0.25 : 1;
      return wq(r, l, RUL(r), eT(a, b), [[lT(d, a), `Only the step from 0 to 1 changes the value by ${Z(d)}.`], [eT(a, i), b > 1 ? "The values grow, so the base must be greater than 1." : "The values fall, so the base must be less than 1."], [eT(1, b), `At x = 0, the value is ${a}, not 1.`], [pT3(d, 0, a), `At x = ${Z(-1)}, the value must be ${Z(ys[1])}.`], [eT(a, b + 1), `At x = 1, the value must be ${Z(ys[3])}.`]], `At x = 0, the value is ${a}. Each step multiplies it by ${num(b)}.`, { pic: ft(xs, ys) }, 1);
    }
    const m = z(r, 2, 9), c = z(r, 1, 15), ys = xs.map((x) => m * x + c); if (abs(m) === abs(c)) return undefined;
    return wq(r, l, RUL(r), lT(m, c), [[lT(-m, c), `The values ${m > 0 ? "grow" : "fall"} from left to right.`], [lT(c, m), `${Z(c)} is the value at x = 0, and ${Z(m)} is the change for each step. They are switched here.`], [pT3(m, 0, c), `That fits x = 0 and x = 1, but not x = ${Z(-1)}.`], [lT(m, ys[0]), `${Z(ys[0])} is the value at x = ${Z(-2)}. At x = 0, it is ${Z(c)}.`]], `Each step ${m > 0 ? "adds" : "subtracts"} ${abs(m)}, and the value at x = 0 is ${Z(c)}.`, { pic: ft(xs, ys) }, 1);
  }),
  retry((r, l) => {
    const Q = qd(z(r, 1, 4), pick(r, [1, 2, 3]), z(r, 1, 12)), { a, h, k } = Q, xs = run(0, 4), ys = xs.map((x) => qv(Q, x)); if (h === k) return undefined;
    return rQ(r, l, RUL(r), Q, [[qd(a, -h, k), `The turning point is at x = ${h}, and there the parentheses must be 0.`], [qd(-a, h, k), `From x = ${h}, the values go ${a > 0 ? "up" : "down"} on both sides.`], [qd(abs(a) === 1 ? 2 * a : sgnOf(a), h, k), `One step from x = ${h}, the value changes by ${Z(a)}.`], [qd(a, h, ys[0]), `${Z(ys[0])} is the value at x = 0. At the turning point, it is ${Z(k)}.`]], `The values are the same on both sides of x = ${h}, so the vertex is ${pt([h, k])}. One step to the side changes the value by ${Z(a)}.`, { pic: ft(xs, ys) });
  }),
  retry((r, l) => {
    const a = z(r, 1, 4), b = z(r, 1, 8), c = z(r, 1, 12), xs = run(0, 4), ys = xs.map((x) => a * x * x + b * x + c), d = a + b; if (!d || ys.some((y) => abs(y) > 200)) return undefined;
    return wq(r, l, RUL(r), pT3(a, b, c), [[pT3(a, d, c), `${Z(d)} is the first difference, and that is a + b. So b = ${Z(b)}.`], [pT3(2 * a, b, c), `The second differences are 2a, so a is half of ${Z(2 * a)}.`], [pT3(a, -b, c), `At x = 1, the value must be ${Z(ys[1])}.`], [lT(d, c), "The differences are not equal, so the function is not linear."], [pT3(a, b, ys[1]), `The last number is the value at x = 0, ${Z(c)}.`]], `The second differences are all ${Z(2 * a)}, so a = ${Z(a)}. At x = 0, the value is ${Z(c)}. From x = 0 to x = 1, it changes by a + b = ${Z(d)}, so b = ${Z(b)}.`, { pic: ft(xs, ys) });
  }),
  retry((r, l) => {
    const t = pick(r, ["q", "q", "e", "l"]), x0 = int(r, 0, 3), n = int(r, 2, 3), xs = run(x0, x0 + 4), X1 = x0 + 4 + n; let f: (x: number) => number, w: string;
    const a = z(r, 1, 4), b = z(r, 1, 9), c = z(r, 1, 20), e = pick(r, [2, 2, 3]), s = int(r, 1, 6); if (t === "q") { f = (x) => a * x * x + b * x + c; w = `The second differences are all ${Z(2 * a)}, so the function is quadratic.`; } else if (t === "e") { f = (x) => s * e ** (x - x0); w = `Each step multiplies by ${e}, so the function is exponential.`; } else { f = (x) => b * 3 * x + c; w = `Each step ${b > 0 ? "adds" : "subtracts"} ${abs(b * 3)}, so the function is linear.`; }
    const ys = xs.map(f), v = f(X1), ld = ys[4] - ys[3]; if (abs(v) > 3000 || !v || ys.some((y) => abs(y) > 999)) return undefined; const mid = run(x0 + 5, X1).map(f);
    return iQ(r, l, form(r, `The pattern goes on. What is f(${X1})?`, `Find the kind of function. What is f(${X1})?`), v, [...(t !== "l" ? [[ys[4] + n * ld, "The last difference does not repeat. The function is not linear."] as [number, string]] : []), [f(X1 - 1), `That is f(${X1 - 1}). Go one step farther.`], [f(X1 + 1), `That is f(${X1 + 1}), one step too far.`], [ys[4], `That is f(${x0 + 4}), the last value in the table.`], ...(t === "q" ? [[ys[4] + n * (ld + 2 * a), "The difference changes in each step, not only once."] as [number, string]] : [])], `${w} Go on step by step: ${seqT(mid)}.`, { pic: ft(xs, ys) });
  }),
  retry((r, l) => {
    const e = r() < 0.3, xs = e ? run(0, 4) : run(1, 5), [q, v] = pick(r, e ? [["Bacteria after t hours, in thousands", "t"], ["Views after t days, in thousands", "t"], ["App users after t weeks, in hundreds", "t"]] : [["Tiles in figure n of a pattern", "n"], ["Seats in a hall with n rows", "n"], ["Cans in a stack with n layers", "n"], ["Games if n teams meet twice", "n"]]); const head: [string, string] = [v, "Number"], ask = form(r, `${q}: which rule fits?`, `${q}: what is the rule?`);
    if (e) { const a = int(r, 2, 9), b = pick(r, [2, 3, 1.5]), A = b === 1.5 ? 16 * int(r, 1, 4) : a, ys = xs.map((x) => A * b ** x), d = ys[1] - ys[0]; return wq(r, l, ask, eT(A, b, v), [[lT(d, A, v), "The differences grow, so the function is not linear."], [pT3(d, 0, A, v), `At ${v} = 2, the value must be ${ys[2]}.`], [eT(A, b + 0.5, v), `Divide a value by the one before it: ${ys[1]} ${D} ${ys[0]} = ${num(b)}.`], [eT(ys[1], b, v), `${ys[1]} is the value at ${v} = 1, not at ${v} = 0.`]], `The table starts with ${A}, and each step multiplies by ${num(b)}.`, { pic: ft(xs, ys, head) }); }
    const a = pick(r, [0.5, 0.5, 1, 1, 1.5, 2, 3]), teams = q.startsWith("Games"), b = teams ? -1 : isI(a) ? int(r, 1, 6) : int(r, 0, 4) + 0.5, A = teams ? 1 : a, c = teams ? 0 : int(r, 0, 6), f = (x: number) => A * x * x + b * x + c, ys = xs.map(f), d1 = ys[1] - ys[0], s = 2 * A;
    return wq(r, l, ask, pT3(A, b, c, v), [[pT3(s, b, c, v), `The second differences are ${num(s)}, and that is 2a. Take half of it.`], [lT(d1, ys[0] - d1, v), `That fits only ${v} = 1 and ${v} = 2. The differences grow.`], [pT3(A, b, c + 1, v), `At ${v} = 1, the value must be ${ys[0]}.`], [pT3(A, b + 1, c, v), `At ${v} = 1, the value must be ${ys[0]}.`], [pT3(A, 0, ys[0] - A, v), `That fits ${v} = 1, but not ${v} = 2.`]], `The second differences are all ${num(s)}, so a = ${num(A)}. Test ${v} = 1 and ${v} = 2 to find the other numbers.`, { pic: ft(xs, ys, head) }, 2);
  }),
];

// ======================= 8.5.2 compare linear, exponential, and quadratic growth =======================
const clq: Gen[] = [
  retry((r, l) => {
    const n = int(r, 3, 10), m = int(r, 5, 60), a = int(r, 2, 9), b = int(r, 2, 3), c = int(r, 1, 12) * 20, m2 = int(r, 2, 9), o: [string, number][] = [[lT(m, 0), m * n], [pT3(a, 0, 0), a * n * n], [eT(1, b), b ** n], [lT(m2, c), m2 * n + c]], s = [...o].sort((x, y) => y[1] - x[1]); if (new Set(o.map((x) => x[1])).size < 4 || s[0][1] > 9999 || s[0][1] > 6 * s[1][1] || m === m2) return undefined;
    return pickQ(r, l, form(r, `Which expression has the greatest value at x = ${n}?`, `You put in x = ${n}. Which expression is the greatest?`), s[0][0], s.slice(1).map(([t, v]): TCand => [t, `At x = ${n}, its value is ${cm(v)}. Another one is greater.`]), `At x = ${n}, its value is ${cm(s[0][1])}. The others are ${s.slice(1).map((x) => cm(x[1])).join(", ")}.`);
  }),
  retry((r, l) => {
    if (half(r)) {
      const Q = rq(r, [1, -1, 0.5, -0.5], 3, 3), st = Q.a % 1 ? 2 : 1, p = Q.h - st * int(r, 0, 2), q = Q.h + st * int(r, 1, 2), [fp, fq] = [qv(Q, p), qv(Q, q)], v = (fq - fp) / (q - p), [wx, wy] = box(Q); if (!isI(v) || !v || ![[p, fp], [q, fq]].every((e) => into(e as XY, wx, wy))) return undefined;
      return iQ(r, l, form(r, `What is the average rate of change from x = ${Z(p)} to x = ${Z(q)}?`, `Find the average rate of change between the two dots.`), v, [[fq - fp, `Divide by the change of x, ${q - p}, too.`], [q - p, "That is only the change of x."], [(fq + fp) / (q - p), "Subtract the two heights. Do not add them."], [fq, "That is the height of the second dot."]], `The height goes from ${Z(fp)} to ${Z(fq)} while x grows by ${q - p}. ${Z(fq - fp)} ${D} ${q - p} = ${Z(v)}.`, gB(Q, [[p, fp], [q, fq]]));
    }
    const a = z(r, 1, 6), b = z(r, 1, 9), p = int(r, 0, 6), q = p + int(r, 2, 6), f = (x: number) => a * x * x + b * x, v = a * (p + q) + b, F = nb(`f(x) = ${pT3(a, b, 0)}`); if (!v || !f(q)) return undefined;
    return iQ(r, l, form(r, `What is the average rate of change of ${F} from x = ${p} to x = ${q}?`, `x goes from ${p} to ${q}. What is the average rate of change of ${F}?`), v, [[f(q) - f(p), `Divide by the change of x, ${q - p}, too.`], [f(q) / q, p ? "Both the values and the x-values must be subtracted." : "Subtract the first value, too."], [(f(q) + f(p)) / (q - p), "Subtract the two values. Do not add them."], [a * (q - p) + b, `The squares are ${q * q} and ${p * p}. Subtract them, not the numbers themselves.`], [2 * a * q + b, `Use the two values f(${p}) and f(${q}).`]], `f(${p}) = ${num(f(p))} and f(${q}) = ${num(f(q))}. The change is ${num(f(q) - f(p))}, and ${num(f(q) - f(p))} ${D} ${q - p} = ${num(v)}.`);
  }),
  retry((r, l) => {
    const e = r() < 0.6, b = pick(r, [1.1, 1.2, 1.5, 2, 1.05]), d = pick(r, [0.9, 0.5, 0.8]), m = int(r, 2, 9) * 1000, a = int(r, 2, 9) * 100, c = int(r, 2, 9) * 10000, k = int(r, 2, 9) * 100, E: TCand = [eT(1, b), "This is exponential growth."], F: TCand = [eT(k, d), `The base is less than 1, so the values fall and come close to 0.`], Q: TCand = [pT3(a, 0, 0), "It is quadratic. Its value is multiplied by 4 when x doubles."], L: TCand = [lT(m, 0), "It is linear. It grows by the same amount in each step."], S: TCand = [lT(1, c), "The start is high, but it grows only by 1 in each step."];
    const [A, W, w]: [string, TCand[], string] = e ? [E[0], [Q, L, half(r) ? S : F].map(([t, x]): TCand => [t, `${x} Exponential growth passes it in the end.`]), `The base ${num(b)} is greater than 1. Exponential growth passes every linear and quadratic function in the end.`] : [Q[0], [L, S, F].map(([t, x]): TCand => [t, `${x} A square passes it in the end.`]), `Of these four, only this one is quadratic, and a base less than 1 gives decay. A square passes every linear function in the end.`];
    return pickQ(r, l, form(r, "Which function has the greatest values if x is very large?", "x grows without end. Which function is above the others in the end?"), A, W, w);
  }),
  retry((r, l) => {
    const n = int(r, 2, 9), t = pick(r, ["l", "q", "q", "e"]), a = int(r, 2, 15), O = { l: `It is multiplied by ${n}`, q: `It is multiplied by ${n * n}`, e: `It is raised to the power ${n}`, p: `It grows by ${n}` }, E = t === "l" ? lT(a, 0) : t === "q" ? pT3(a, 0, 0) : eT(1, a), W = { l: `That holds for a linear function such as ${a}x.`, q: "That holds for a quadratic function: the factor is squared, too.", e: `That holds for an exponential function such as ${eT(1, a)}.`, p: "x is multiplied, not only made larger by a number." }; const w2 = { l: `${a} ${X} ${n}x is ${n} times ${a}x.`, q: `(${n}x)² = ${n * n}x², so the value is ${n * n} times as great.`, e: `${a}^(${n}x) is the same as (${eT(1, a)})^(${n}).`, p: "" };
    return pickQ(r, l, form(r, `x is replaced by ${n}x. What happens to the value of ${E}?`, `Put ${n}x in the place of x. How does the value of ${E} change?`), O[t as "l" | "q" | "e"], (["l", "q", "e", "p"] as const).filter((k) => k !== t).map((k): TCand => [O[k], W[k]]), w2[t as "l" | "q" | "e"]);
  }),
  retry((r, l) => {
    const b = pick(r, [2, 2, 2, 3]), a = int(r, 2, 40), c = int(r, 0, 60), f = (x: number) => a * x * x + c, g = (x: number) => b ** x; let x = 24; while (x > 0 && g(x) > f(x)) x--; x++; if (x < 5 || g(x) > 99999 || c === 1) return undefined; let y = 24; while (y > 0 && g(y) > a * y) y--; y++;
    const [n1, n2] = some(r, ["Ana", "Tao", "Kai", "Lea", "Mei", "Sam"], 2), E = pT3(a, 0, c);
    return nQ(r, l, form(r, `From which whole number x on is ${eT(1, b)} always greater than ${E}?`, `After x days, ${n1} has ${E} points in a game and ${n2} has ${eT(1, b)}. From which day on is ${n2} always ahead?`), x, [[x - 1, `At x = ${x - 1}, the values are still ${cm(g(x - 1))} and ${cm(f(x - 1))}.`], [x + 1, `Already at x = ${x}, the power is greater.`], [y, `Square x: at x = ${y}, ${E} is ${cm(f(y))}.`], [x - 2, `At x = ${x - 2}, the values are still ${cm(g(x - 2))} and ${cm(f(x - 2))}.`], [x + 2, `Already at x = ${x}, the power is greater.`]], `At x = ${x - 1}: ${cm(g(x - 1))} and ${cm(f(x - 1))}. At x = ${x}: ${cm(g(x))} and ${cm(f(x))}. After that, the power grows faster.`);
  }),
  retry((r, l) => {
    const b = pick(r, [2, 2, 3]), a = int(r, 1, 5), p = int(r, b === 2 ? 3 : 1, b === 2 ? 5 : 3), w = int(r, 2, 4), q = p + w, G = b ** q - b ** p, R = a * (p + q), v = G / w - R; if (!isI(v) || v < 4 || G > 3000) return undefined; const E = nb(`g(x) = ${eT(1, b)}`), F = nb(`f(x) = ${pT3(a, 0, 0)}`);
    return nQ(r, l, form(r, `${F} and ${E}. From x = ${p} to x = ${q}, how much greater is the average rate of change of g than that of f?`, `Compare ${F} and ${E} from x = ${p} to x = ${q}. By how much is the average rate of change of g greater?`), v, [[G - R * w, `Divide both changes by ${w}.`], [G / w, `That is the rate of g. Subtract the rate of f, ${R}.`], [G / w + R, "Subtract the two rates. Do not add them."], [abs(G / w - a * w), `The rate of f is not ${a * w}: subtract the squares ${q * q} and ${p * p}.`], [b ** q - a * q * q, `That compares only the values at x = ${q}.`]], `g changes by ${cm(G)}, so its rate is ${cm(G)} ${D} ${w} = ${cm(G / w)}. f changes by ${cm(R * w)}, so its rate is ${cm(R * w)} ${D} ${w} = ${R}.`);
  }),
];

// ======================= 8.5.3 identify linear, quadratic, and exponential functions from tables =======================
const KD = ["Linear", "Quadratic", "Exponential", "None of these three"], KW = ["The differences would be equal for equal steps of x.", "The second differences would be equal for equal steps of x.", "The quotients would be equal for equal steps of x.", ""];
const kdQ = (r: Rnd, l: Level, q: string, k: number, w: string, x: Ex) => pickQ(r, l, q, KD[k], KD.map((t, i): TCand => [t, KW[i] || "One of the three tests works here."]).filter((_, i) => i !== k), w, x);
const WK = (r: Rnd) => form(r, "Which kind of function has these values?", "Is this function linear, quadratic or exponential?");
const ilq: Gen[] = [
  retry((r, l) => {
    const k = pick(r, [0, 1, 1, 2]), a = z(r, 1, 5), b = z(r, 1, 9), c = z(r, 1, 15), s = int(r, 1, 9) * pick(r, [1, 1, -1]), e = pick(r, [2, 3, 4]), x0 = int(r, -2, 3), xs = run(x0, x0 + 4), ys = xs.map((x, i) => (k === 0 ? b * x + c : k === 1 ? a * x * x + b * x + c : s * e ** i)); if (ys.some((y) => abs(y) > 999)) return undefined;
    return kdQ(r, l, WK(r), k, k === 0 ? `Each step ${b > 0 ? "adds" : "subtracts"} ${abs(b)}.` : k === 1 ? `The differences are ${seqT(difs(ys))}, and the second differences are all ${Z(2 * a)}.` : `Each value is the one before it times ${e}.`, { pic: ft(xs, ys) });
  }),
  retry((r, l) => {
    const k = pick(r, [0, 1, 1, 2]), xs = run(0, 4), a = int(r, 1, 5), b = int(r, 0, 5), c = int(r, 0, 9), m = int(r, 2, 15), s = int(r, 1, 6), e = pick(r, [2, 3]), y = [xs.map((x) => m * x + c), xs.map((x) => a * x * x + b * x + c), xs.map((x) => s * e ** x), xs.map((x) => a * x ** 3 + c)], T = (l1: number[]) => nb(l1.map((v) => cm(v)).join(", ")), N = ["linear", "quadratic", "exponential"][k];
    const w = [`Each step adds ${m}, so it is linear.`, `The second differences are all ${2 * a}, so it is quadratic.`, `Each step multiplies by ${e}, so it is exponential.`, "The differences grow, but neither the second differences nor the quotients are equal."];
    return pickQ(r, l, form(r, `Four functions have these values for x = 0, 1, 2, 3, 4. Which one is ${N}?`, `Which values for x = 0, 1, 2, 3, 4 belong to a function that is ${N}?`), T(y[k]), [0, 1, 2, 3].filter((i) => i !== k).map((i): TCand => [T(y[i]), w[i]]), w[k]);
  }),
  retry((r, l) => {
    const k = pick(r, [0, 1, 1, 2]), a = int(r, 1, 5), b = z(r, 1, 6), c = int(r, 1, 12), m = int(r, 2, 12), s = int(r, 1, 6), e = pick(r, [2, 3, 4]), xs = run(0, 4), ys = xs.map((x) => (k === 0 ? m * x + c : k === 1 ? a * x * x + b * x + c : s * e ** x)), v = [m, 2 * a, e][k], d = ys[1] - ys[0], N = ["linear", "quadratic", "exponential"][k], T = (i: number, n: number) => `${["The differences", "The second differences", "The quotients"][i]} ${nb(`are all ${Z(n)}`)}`; if (ys[4] > 999 || (k === 1 && d === 2 * a) || (k === 2 && d === e)) return undefined;
    const D2 = difs(difs(ys)), W = (i: number) => (i === 0 ? `The differences are ${seqT(difs(ys))}.` : i === 1 ? `The second differences are ${seqT(D2)}.` : `Divide each value by the one before it. ${ys[1]} ${D} ${ys[0]} is not ${v}.`), o = [0, 1, 2].filter((i) => i !== k).map((i): TCand => [T(i, v), i === 2 && ys[1] === v * ys[0] ? "The quotients change from step to step." : W(i)]);
    return pickQ(r, l, form(r, `What shows that this function is ${N}?`, `How do you see that this function is ${N}?`), T(k, v), [...o, [T(k, k === 1 ? a : v + 1), k === 1 ? `${a} is the number in front of x². The second differences are twice as great.` : `Test the first step: from ${ys[0]} to ${ys[1]}.`]], k === 0 ? "Equal differences belong to a linear function." : k === 1 ? `The differences are ${seqT(difs(ys))}. They change by ${v} each time.` : "Equal quotients belong to an exponential function.", { pic: ft(xs, ys) });
  }),
  retry((r, l) => {
    const t = r() < 0.7, a = z(r, 1, 4), b = z(r, 1, 9), c = z(r, 1, 15), s = int(r, 1, 6), e = pick(r, [2, 3]), x0 = int(r, 0, 3), xs = run(x0, x0 + 4), f = (x: number) => (t ? a * x * x + b * x + c : s * e ** (x - x0)), ys = xs.map(f), i = t ? 4 : pick(r, [2, 3, 4]), v = ys[i]; if (!v || ys.some((y) => abs(y) > 999)) return undefined;
    const pv = ys[i - 1], d = pv - ys[i - 2], N = t ? "quadratic" : "exponential", lin = t || i === 4 ? pv + d : (ys[i - 1] + ys[i + 1]) / 2;
    return iQ(r, l, form(r, `The function is ${N}. Which number is missing?`, `This function is ${N}. What is the missing number?`), v, t ? [[lin, "The last difference does not repeat. That would be linear."], [pv + d + 4 * a, `The differences change by ${Z(2 * a)}, not by ${Z(4 * a)}.`], [pv + d + a, `The differences change by ${Z(2 * a)}, not by ${Z(a)}.`], [pv + 2 * a, `Add ${Z(2 * a)} to the last difference, not to the last value.`]] : [[lin, "That would be linear. Here each step multiplies."], [pv + e, `Each step multiplies by ${e}. It does not add ${e}.`], [pv * (e + 1), `Divide two values next to each other: the factor is ${e}.`]], t ? `The differences are ${seqT(difs(ys).slice(0, 3))}. They change by ${Z(2 * a)} each time, so the next one is ${Z(v - pv)}: ${num(pv)}${sd(v - pv)} = ${num(v)}.` : `Each value is the one before it times ${e}: ${pv} ${X} ${e} = ${v}.`, { pic: ft(xs, ys.map((y, j) => (j === i ? "?" : y))) });
  }),
  retry((r, l) => {
    const k = pick(r, [0, 0, 1, 1, 2, 3]), n = int(r, 2, 5), a = int(r, 1, 3), b = z(r, 1, 5), c = z(r, 1, 12), s = int(r, 1, 5), m = z(r, 2, 9), gap = pick(r, [[0, 1, 3, 4, 7], [0, 2, 3, 6, 8], [1, 2, 5, 7, 8], [1, 4, 5, 7, 10]]), xs = k === 0 ? gap : run(0, 4).map((i) => i * n), d = int(r, 1, 4);
    const ys = xs.map((x, i) => (k === 0 ? m * x + c : k === 1 ? a * x * x + b * x + c : k === 2 ? s * 2 ** i : [s, 2 * s, 4 * s, 8 * s, 14 * s + d][i])), D2 = difs(difs(ys)); if (ys.some((y) => abs(y) > 999) || (k === 3 && d === 2 * s)) return undefined;
    return kdQ(r, l, form(r, `Look at the x-values, too. Which kind of function is it?`, "Check the steps of x, too. Which kind of function is it?"), k, k === 0 ? `Divide each change by the change of x: it is always ${Z(m)}.` : k === 1 ? `x grows by ${n} each time. The differences are ${seqT(difs(ys))}, and the second differences are all ${num(D2[0])}.` : k === 2 ? `x grows by ${n} each time, and each value is twice the one before it.` : `The first values double, but ${ys[3]} to ${ys[4]} does not. The differences are ${seqT(difs(ys))}, so they do not change evenly.`, { pic: ft(xs, ys) });
  }),
  retry((r, l) => {
    const n = pick(r, [2, 2, 3, 4, 5]), a = z(r, 1, 6), b = z(r, 1, 6), c = z(r, 1, 20), xs = run(0, 4).map((i) => i * n), ys = xs.map((x) => a * x * x + b * x + c), d2 = 2 * a * n * n; if (ys.some((y) => abs(y) > 999)) return undefined;
    return iQ(r, l, form(r, `f(x) = ax² + bx + c has this table. What is a?`, `These are values of f(x) = ax² + bx + c. What is a?`), a, [[d2 / 2, `x grows by ${n} here, so divide by ${n * n}, too.`], [d2 / (n * n), "Take half of it: the second differences are 2a for steps of 1."], [d2, `That is the second difference. Divide it by 2 and by ${n * n}.`], [d2 / (2 * n), `Divide by the square of the step, ${n * n}, not by ${n}.`], [b, "That is b, the number in front of x."]], `The second differences are all ${num(d2)}. For steps of ${n}, they are 2a ${X} ${n}², so a = ${num(d2)} ${D} ${2 * n * n}.`, { pic: ft(xs, ys) });
  }),
];

// ======================= 8.5.4 exponential regression =======================
const sse = (f: (x: number) => number, xs: number[], ys: number[]) => xs.reduce((a, x, i) => a + (ys[i] - f(x)) ** 2, 0);
/** the best line through the data, rounded to whole numbers */
const bestL = (xs: number[], ys: number[]): XY => { const n = xs.length, mx = xs.reduce((a, b) => a + b) / n, my = ys.reduce((a, b) => a + b) / n, m = xs.reduce((a, x, i) => a + (x - mx) * (ys[i] - my), 0) / xs.reduce((a, x) => a + (x - mx) ** 2, 0); return [Math.round(m), Math.round(my - m * mx)]; };
const TOPIC: [string, string][] = [["users of an app", "years"], ["bees in a colony", "months"], ["electric cars in a town", "years"], ["readers of a blog", "months"], ["members of a gym", "years"], ["trees in a young forest", "years"]];
const ere: Gen[] = [
  retry((r, l) => {
    const up = r() < 0.6, p = int(r, 2, 40), b = r3(1 + ((up ? 1 : -1) * p) / 100), a = int(r, 12, 95) * 10, [q, t] = pick(r, TOPIC), one = t.slice(0, -1), T = (g: boolean, x: string) => `It ${g ? "grows" : "falls"} by ${x}% each ${one}`; if (p === 10 || p === 20 || p === 30 || p === 40) return undefined;
    return pickQ(r, l, `${form(r, `Exponential regression for the number of ${q} gives y = ${eT(a, b)}, with x in ${t}.`, `The number of ${q} after x ${t} follows the regression y = ${eT(a, b)}.`)} What does ${num(b)} tell?`, T(up, String(p)), [[T(!up, String(p)), `${num(b)} is ${up ? "greater" : "less"} than 1, so the number ${up ? "grows" : "falls"}.`], [T(up, num(up ? b : b)), "Compare the factor with 1, and write the difference as a percent."], [T(up, num(Math.round(b * 100))), up ? `${Math.round(b * 100)}% is the new value. The growth is what is more than 100%.` : `${Math.round(b * 100)}% is what stays. The loss is the rest.`], [`It ${up ? "grows" : "falls"} by ${p} each ${one}`, "A factor means a percent, not the same number each time."]], `Each ${one} multiplies the number by ${num(b)}, and that is ${Math.round(b * 100)}% of the number before.`);
  }),
  retry((r, l) => {
    const b = pick(r, [1.5, 1.2, 0.5, 2, 3, 1.1, 0.8, 2.5]), n = int(r, 2, 4), a = int(r, 1, 30) * (b === 2 || b === 3 ? 3 : 10), v = r3(a * b ** n), pr = Math.round(a * b ** n); if (abs(a * b ** n - pr) > 1e-9 || v > 5000 || a === v) return undefined;
    const F = nb(`y = ${eT(a, b)}`); return nQ(r, l, form(r, `A regression gives ${F}. Which value does it predict for x = ${n}?`, `The curve that fits the data best is ${F}. What does it predict for x = ${n}?`), v, [[a * b * n, `${num(b)}^(${n}) means ${n} equal factors. Do not multiply by ${n}.`], [r3(a * b ** (n - 1)), `There are ${n} factors ${num(b)}, not ${n - 1}.`], [r3(a * b ** (n + 1)), `There are ${n} factors ${num(b)}, not ${n + 1}.`], [a, `That is the value for x = 0.`], [r3((a * b) ** n), `The exponent belongs only to ${num(b)}.`]], `${num(b)}^(${n}) = ${Math.round(b ** n * 1e6) / 1e6}, and ${a} times that is ${num(v)}.`);
  }),
  retry((r, l) => {
    const b = pick(r, [1.5, 2, 1.3, 3, 0.5, 0.7, 1.8]), a = b < 1 ? int(r, 8, 20) * 10 : int(r, 4, 20), xs = run(0, 4), ys = xs.map((x) => { const v = a * b ** x; return Math.round(v + (r() - 0.5) * Math.max(2, v * 0.08)); }); if (ys.some((y) => y < 1) || new Set(ys).size < 5) return undefined;
    const [m, c] = bestL(xs, ys), d = b < 1 ? 0.2 : b < 1.6 ? 0.4 : 0.8, fE1 = (A: number, B: number) => (x: number) => A * B ** x, S = sse(fE1(a, b), xs, ys), o: [string, (x: number) => number, string][] = [[lT(m, c), (x) => m * x + c, "The differences are far from equal, so no line fits well."], [eT(a, r3(b + d)), fE1(a, b + d), `Divide each value by the one before it: the quotients are close to ${num(b)}.`], [eT(a, r3(b - d / 2)), fE1(a, b - d / 2), `Divide each value by the one before it: the quotients are close to ${num(b)}.`], [eT(2 * a, b), fE1(2 * a, b), `At x = 0, the value is close to ${a}.`], [eT(r3(a / 2), b), fE1(a / 2, b), `At x = 0, the value is close to ${a}.`]], w = o.filter((x) => sse(x[1], xs, ys) > 8 * S + 4);
    return pickQ(r, l, form(r, "Which rule y fits these data best?", "Exponential regression: which curve fits these data?"), eT(a, b), w.map(([t, , x]): TCand => [t, x]), `At x = 0, the value is close to ${a}, and each step multiplies by about ${num(b)}.`, { pic: ft(xs, ys, ["x", "y"]) });
  }),
  retry((r, l) => {
    const b = pick(r, [2, 3, 1.5, 0.5]), n = int(r, 2, 4), a = int(r, 1, 12) * (b % 1 ? 16 : 1), P = a * b ** n, e = z(r, 1, 15), v = P + e, F = nb(`y = ${eT(a, b)}`); if (P > 999 || v < 1 || P < 20) return undefined;
    return iQ(r, l, form(r, `The data have the point ${pt([n, v])}, and the regression is ${F}. What is the residual of this point?`, `A regression gives ${F}. For x = ${n}, the measured value is ${num(v)}. What is the residual?`), e, [[P, "That is the predicted value. The residual compares it with the measured one."], [v - a * b * n, `The power means ${n} equal factors. The prediction is ${P}.`], [v - a, `The prediction for x = ${n} is ${P}, not ${a}.`], [v + P, "Subtract the predicted value from the measured one."]], `The prediction is ${P}. The residual is the measured value minus the predicted one: ${v} ${M} ${P} = ${Z(e)}.`);
  }),
  retry((r, l) => {
    const up = half(r), [a, b] = up ? pick(r, [[1, 1.4], [2, 1.2], [1, 1.5], [0.5, 1.6], [2, 1.3]]) : pick(r, [[8, 0.7], [8, 0.5], [6, 0.8], [7, 0.6], [6, 0.5]]), top = Math.floor(Math.min(6, up ? Math.log(8.6 / a) / Math.log(b) : 6)), xs = run(0, top * 2).map((x) => x / 2).filter((x) => x <= top && r() < 0.85); if (xs.length < 7 || a === r3(8 - a)) return undefined;
    const ys = xs.map((x) => r3(Math.round((a * b ** x + (r() - 0.5) * 0.6) * 10) / 10)), f = (A: number, B: number) => (x: number) => A * B ** x, S = sse(f(a, b), xs, ys), a2 = up ? a + 3 : a - 3, [m, c] = bestL(xs, ys), o: [string, (x: number) => number, string][] = [[eT(a, up ? 0.7 : 1.3), f(a, up ? 0.7 : 1.3), `The dots ${up ? "rise" : "fall"} from left to right, so the base is ${up ? "greater" : "less"} than 1.`], [eT(a2, b), f(a2, b), `At x = 0, the height is about ${num(a)}.`], [eT(a, up ? 2 : 0.2), f(a, up ? 2 : 0.2), `That curve ${up ? "rises" : "falls"} much faster than the dots.`], [lT(m || 1, c), (x) => (m || 1) * x + c, "The dots lie along a bent curve, not along a line."]];
    if (ys.some((y) => y < 0.1 || y > 9)) return undefined; const w = o.filter((x) => sse(x[1], xs, ys) > 6 * S);
    return pickQ(r, l, form(r, "Which rule y fits these dots best?", "Which curve is the best fit for the dots?"), eT(a, b), w.map(([t, , x]): TCand => [t, x]), `At x = 0, the height is about ${num(a)}, and each step multiplies it by about ${num(b)}.`, { pic: { kind: "win", x: [0, 7], y: [0, 9], crv: [], pts: xs.map((x, i): XY => [x, ys[i]]) } });
  }),
  retry((r, l) => {
    const b = pick(r, [2, 2, 3]), a = int(r, 2, 9), es = [z(r, 1, 5), z(r, 1, 6), z(r, 1, 7)], P = [0, 1, 2].map((x) => a * b ** x), ys = P.map((p, i) => p + es[i]), v = es.reduce((s, e) => s + e * e, 0), F = nb(`y = ${eT(a, b)}`), L = ys.map((y, i) => pt([i, y])).join(", "); if (ys.some((y) => y < 1)) return undefined; const sm = es.reduce((s, e) => s + e, 0), sa = es.reduce((s, e) => s + abs(e), 0);
    return nQ(r, l, form(r, `The data are ${L}. The model is ${F}. What is the sum of the squares of the residuals?`, `How well does ${F} fit ${L}? Add the squares of the three residuals.`), v, [[sa, "Square each residual before you add."], [abs(sm) || 1, "Square each residual before you add."], [sm * sm, "Square each residual first, and then add. Not the other way around."], [v - es[0] ** 2, "The point with x = 0 has a residual, too."], [v - es[2] ** 2, `The point with x = 2 has a residual, too.`]], `The model gives ${P.join(", ")}, so the residuals are ${es.map(Z).join(", ")}. Their squares are ${es.map((e) => e * e).join(", ")}.`);
  }),
];

const QZ = { cqg: Q6(...cqg), drq: Q6(...drq), trq: Q6(...trq), gvf: Q6(...gvf), wvp: Q6(...wvp), dft: Q6(...dft), gsf: Q6(...gsf), cqe: Q6(...cqe), drqe: Q6(...drqe), ipq: Q6(...ipq), wlqe: Q6(...wlqe), clq: Q6(...clq), ilq: Q6(...ilq), ere: Q6(...ere) };
const IM: Record<keyof typeof QZ, IntroPart[]> = {
  cqg: I("Read a parabola", "The graph of a quadratic function is a parabola. It opens up or down. Its turning point is the vertex: the lowest point if it opens up, the highest if it opens down. The vertical line through the vertex is the axis of symmetry. It is written as x = a number, and both halves mirror each other. The zeros are the x-values where the graph meets the x-axis. At the vertex, the graph changes from falling to rising, or the other way around. The function is positive where its graph is above the x-axis.", "The vertex is (50, −70), and the graph opens up. The axis is **x = 50**, and the least value is **−70**."),
  drq: I("Which x, which heights?", "The domain is the set of all x that have a point on the graph. The range is the set of all heights y. If the arms go on without end, the domain is all real numbers, and the range begins or ends at the height of the vertex. If the graph stops, read the domain from the left end to the right end. For the range, find the lowest and the highest point: one of them is often the vertex, not an end. A closed dot belongs to the graph, and an open circle does not.", "The vertex is (50, −70), and the graph opens up without end. The range is **y ≥ −70**."),
  trq: I("Move, reflect, stretch", "In g(x) = a(x − h)² + k, each number changes the parabola x². h moves it left or right: x − 3 means 3 to the right, and x + 3 means 3 to the left. k moves it up or down. a multiplies every height: more than 1 stretches the graph, between 0 and 1 shrinks it, and a minus sign reflects it over the x-axis. If steps follow each other, follow the vertex from step to step. A reflection over the y-axis changes only the sign of its x-value.", "x² is stretched by 100 and moved 50 right and 70 down. The rule is **100(x − 50)² − 70**."),
  gvf: I("Vertex first, then the arms", "In vertex form, f(x) = a(x − h)² + k, the vertex is (h, k). The square is 0 at x = h, so watch the sign in the parentheses. If a is positive, the parabola opens up, and if a is negative, it opens down. One step from the vertex, the height changes by a. Two steps away, it changes by 4a. Each point has a mirror point at the same height. For the zeros, solve f(x) = 0: undo k, then a, and take both square roots.", "f(x) = −100(x − 50)² + 70 has the vertex **(50, 70)** and opens down. At x = 51, the height is −30."),
  wvp: I("Two points are enough", "The vertex (h, k) gives almost the whole rule: f(x) = a(x − h)² + k. Only a is missing. Put the x and the y of the second point into the rule. Work out the square first, move k to the other side, and divide by the square. If the second point is higher than the vertex, a is positive, and if it is lower, a is negative. At the end, test the rule with the point. With the finished rule, you can find any other value.", "Vertex (50, 70), point (60, 270): 270 = a × 10² + 70, so 100a = 200 and a = 2. The rule is **2(x − 50)² + 70**."),
  dft: I("From f to g", "These rules work for every function f, not only for x². In f(x − h) + k, the graph moves h to the right and k up, and with the other signs to the left and down. A number in front of f multiplies all heights: more than 1 is a stretch, and between 0 and 1 is a shrink. −f(x) reflects over the x-axis, and f(−x) reflects over the y-axis. Do the changes of the height in order: first multiply, then add. To go back from g to f, undo the steps from the end.", "(5, 40) is on f. On g(x) = 10f(x − 50) + 70, it becomes **(55, 470)**."),
  gsf: I("Find the axis first", "In standard form, f(x) = ax² + bx + c, the sign of a tells whether the parabola opens up or down, and c is the height at x = 0. The axis of symmetry is x = −b/(2a). Put this x into the rule to find the height of the vertex. The point (0, c) has a mirror point on the other side of the axis. With the vertex and these two points, you can draw the graph. To write a rule from a graph, begin with the vertex form and multiply it out.", "f(x) = x² − 100x + 7: the axis is x = 100/2, so **x = 50**, and the mirror point of (0, 7) is **(100, 7)**."),
  cqe: I("Each form shows something", "Standard form shows c, the value at x = 0. The axis x = −b/(2a) leads to the vertex, and there the function has its minimum if a is positive, or its maximum if a is negative. Factored form shows the zeros: a product is 0 if one factor is 0, so x − 4 gives the zero 4. The vertex lies in the middle between the zeros. The function rises on one side of the axis and falls on the other. To compare two functions, find the vertex of each.", "f(x) = (x − 40)(x − 60) has the zeros 40 and 60. The vertex is in the middle, at x = 50: **(50, −100)**."),
  drqe: I("Find the vertex, then look at a", "You can put every number into a quadratic function, so its domain is all real numbers. The range begins or ends at the height of the vertex. If a is positive, this is the least value, and if a is negative, the greatest. In standard form, find the vertex with x = −b/(2a) first. If only a part of the x-values is allowed, work out the values at both ends. The vertex counts only if its x is in the domain. An end that is left out is written with < or >.", "f(x) = −3(x − 50)² + 70: the number in front is negative, so the range is **y ≤ 70**."),
  ipq: I("What does this part mean?", "Look at one part at a time, and ask when it is 0 and which unit it has. For a height at the time t, the number without t is the height at the start. The number in front of t is the speed at the start. In vertex form, the vertex gives the time and the height of the highest point. In factored form, the zeros are the times on the ground. If money is price times number, one factor is the price, and the other is the number sold. All forms of one expression have the same value, but each shows something else.", "P(x) = −(x − 200)² + 7,000 is a profit at the price x. It is greatest at the price 200: **7,000 dollars**."),
  wlqe: I("Differences, second differences, quotients", "Look at equal steps of x. If the differences are equal, the function is linear, mx + b, and the difference is m. If the quotients are equal, it is exponential, a × b^(x), and the quotient is b. If the differences of the differences are equal, it is quadratic, and these second differences are 2a. The value at x = 0 is the number at the end, or the start of an exponential function. If the values mirror each other, use the vertex form. Test the rule with a second value.", "70, 120, 270, 520 for x = 0, 1, 2, 3: the second differences are 100, so a = 50. The rule is **50x² + 70**."),
  clq: I("Who wins in the end?", "A linear function adds the same amount in each step. A quadratic function adds more each time. An exponential function with a base greater than 1 is multiplied each time, so it passes every linear and quadratic function in the end, even if it starts far behind. The average rate of change compares two places: divide the change of the value by the change of x. For a line it is always the same. If x is doubled, 5x doubles, 5x² is multiplied by 4, and 5^(x) is squared.", "x² from x = 100 to x = 300: the value changes by 80,000, and x by 200. The rate is **400**."),
  ilq: I("Three tests", "First look at the x-values: do they grow in equal steps? Then test the values. Equal differences mean linear. Equal second differences, the differences of the differences, mean quadratic. Equal quotients mean exponential. Test all values, not only the first ones: some tables fit no test. If the steps of x are not equal, divide each change of the value by the change of x. For steps of 1, the second differences are 2a. For steps of n, they are 2a × n².", "0, 100, 400, 900: the differences are 100, 300, 500. The second differences are **all 200**, so the function is quadratic."),
  ere: I("The best curve for data", "Measured data never fit a rule exactly. Exponential regression finds the curve y = a × b^(x) that comes closest to all points. a is the value at x = 0, and b is the factor for each step. To choose a curve, look at the first value and at the quotients. The rule predicts values. A residual is the measured value minus the predicted one: it is positive if the point is above the curve. The smaller the sum of the squares of the residuals, the better the fit.", "y = 700 × 10^(x) predicts 70,000 for x = 2. If 69,100 was measured, the residual is **−900**."),
};
const { CH, CU } = makers(QZ, IM);
export const CHAPTERS: GkChapter[] = [
  CH("8.1.1", "cqg"), CH("8.1.2", "drq"), CH("8.2.1", "trq"), CH("8.2.2", "gvf"), CH("8.2.3", "wvp"), CH("8.2.4", "dft"),
  CH("8.3.1", "gsf"), CH("8.3.2", "cqe"), CH("8.3.3", "drqe"), CU("8.4.1", "ipq"),
  CH("8.5.1", "wlqe"), CH("8.5.2", "clq"), CH("8.5.3", "ilq"), CH("8.5.4", "ere"),
];
// for later Topics: quadratic functions as texts and graphs
export { box, cf, dots, fT, gA, gB, line, type Qd, qd, qv, rQ, sF, sT, vF, vT, xx };
