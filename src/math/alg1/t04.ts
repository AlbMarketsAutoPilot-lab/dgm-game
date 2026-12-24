// Math mode M9, Algebra 1 Topic 4
// ==== Topic 4: Systems of Linear Equations and Inequalities (Common Core A-REI.C.5, C.6, A-REI.D.11, D.12, A-CED.A.2, A.3). Grade 8
// Topic 5 solves systems from graphs, by substitution and by elimination, with simple stories. Topic 4 adds: f(x) = g(x) and gaps between
// two lines, areas between lines, a third line; systems written from a graph; substitution after solving for a letter, with parentheses,
// a whole expression at once or three letters; elimination with decimals, equations that are not in order, and least common multiples;
// letters as constants; stories with interest, mixtures, currents, a later start, percent changes and break-even; and everything about
// inequalities in x and y: solved for y, drawn, read, written for a story, tested with points, and in systems.
// Metric and US: 4.1.3, 4.2.2, 4.3.2, 4.3.3, 4.4.2.
// An equation is an `El` of Grade 8 Topic 5 (text, test, a pair put in). An inequality ax + by < c is an `H`: text in two forms, graph,
// name of the graph and `keyH`, one key for every form, so that another form of the right inequality is never a "mistake".
// Pictures: no new kind; `quad4` draws half planes (`hp`), dashed or solid. ====
import { type GkChapter, int, pick, type Rnd, shuffled } from "../gk";
import type { IntroPart, Level, Question } from "../course";
import type { CountPic } from "../../render/art-count";
import { B, cm, D, form, gcd, type Gen, half, I, join2, lcm, M, makers, nb, NB, type NC, neg, nrm, nu, nv, pickQ, plus, Q6, type R, type RC, re, type Rel, retry, rf, some, sq, T, type TCand, times, tq, turn, edge, txt, u, wq, X, z } from "./shared";
import { l4, lines, q4, sgn } from "../g8/t02";
import { AB, ang, apart, at, both, cntQ, cross, type Cx, duo, duoO, e1, eL, type El, type L2, lin4, only, pQ, pr, pt, putE, sameE, slo, sm, so, std, two, twoL, wK, Z, Zp } from "../g8/t05";
import { pg, picQ } from "../g7/t02";
import { eqL, keyL } from "./t02";

type Ex = Partial<Question>;
type XY = [number, number];
type K = 0 | 1 | 2;
const abs = Math.abs, isI = Number.isInteger, i1 = (n: number): R => [n, 1], ups = (r: Rel) => r === ">" || r === "≥", opn = (r: Rel) => r === "<" || r === ">";
const iQ = (r: Rnd, l: Level, q: string, v: number, c: [number, string][], w: string, ex?: Ex, more: object = {}) => sq(r, l, q, i1(v), c.filter(([n]) => isI(n) && abs(n) < 5000).map(([n, t]): RC => [i1(n), t]), w, "i", { ...more, ...(ex ? { ex } : {}) });
/** a fraction as the answer; the denominators of the mistakes stay small */
const fQ = (r: Rnd, l: Level, q: string, v: R, c: RC[], w: string) => sq(r, l, q, v, c.filter(([x]) => x[1] && abs(nv(x)) < 60), w, "f", { f: rf, dmax: 24 });
/** y = (p/q)x + b as ax + by = c with a > 0 */
const stL = (e: L2): El => { const s = e.m[0] > 0 ? -1 : 1; return std(-e.m[0] * s, e.m[1] * s, e.m[1] * e.b * s + 0); };
/** ax + by without the right side */
const lf = (a: number, b: number) => nb(txt([T(a, "x"), T(b, "y")]));
const f2 = (e: L2): L2 => ({ m: e.m, b: -e.b }), n2 = (e: L2): L2 => ({ m: neg(e.m), b: e.b }), i2 = (e: L2): L2 => ({ m: nrm([e.m[1], e.m[0]]), b: e.b });

// ======================= 4.1.1 solve by graphing =======================
const grs: Gen[] = [
  retry((r, l) => { const g = cross(r), [x, y] = g.s, p = int(r, 2, 5), q = z(r, 2, 5), v = p * x + q * y, e = lf(p, q); return p === abs(q) ? undefined : iQ(r, l, form(r, `(x, y) is the solution of this system. What is ${e}?`, `Read the solution (x, y). What is the value of ${e}?`), v, [[p * y + q * x, "x and y are switched: x is read on the axis that goes across."], [p * x - q * y, `Watch the sign: ${pr(i1(q), y, false).trim()}.`], [x + y, `That is x + y. Multiply by ${p} and ${Z(q)} first.`], [p * g.a.b, "That uses the point where A crosses the y-axis."]], `The lines cross at ${pt(g.s)}: ${pr(i1(p), x, true)}${pr(i1(q), y, false)} = ${Z(v)}.`, { pic: duo(g.p, g.q) }); }),
  retry((r, l) => {
    const m = z(r, 2, 7), n = z(r, 1, 6), x = z(r, 1, 6), b = z(r, 1, 15), c = b + (m - n) * x, e = (p: number, q: number, s: number, t: number): [string, number] => [`${slo(p, q).t} and ${slo(s, t).t}`, p === s ? 99 : (t - q) / (p - s)]; if (m === n || !c || abs(c) > 25 || b === c || abs(b) === abs(c)) return undefined;
    const o: [[string, number], string][] = [[e(m, -b, n, c), `Keep the sign of ${Z(b)}.`], [e(m, b, n, -c), `Keep the sign of ${Z(c)}.`], [e(m, c, n, b), "Each side of the equation is one line. Do not mix their parts."], [e(-m, b, n, c), `Keep the sign in front of ${abs(m)}x.`], [e(m, b, -n, c), `Keep the sign in front of ${abs(n) === 1 ? "" : abs(n)}x.`]], E = join2(txt([T(m, "x"), T(b)]), txt([T(n, "x"), T(c)]));
    return pickQ(r, l, form(r, `You solve ${E} by graphing. Which two lines do you draw?`, `The solution of ${E} is the x of a point where two lines cross. Which lines?`), e(m, b, n, c)[0], o.filter(([[, v]]) => abs(v - x) > 1e-9).map(([[t], w]): TCand => [t, w]), `Each side of the equation is one line. They cross at x = ${Z(x)}, and this is the solution.`);
  }),
  retry((r, l) => {
    const g = cross(r, 4, 4), a = duoO(g.a, g.b), A = stL(g.a), E = stL(g.b); if (!a || abs(g.a.b) > 4 || abs(g.b.b) > 4) return undefined;
    const c: [L2, L2, string][] = [[n2(g.a), g.b, `Solved for y, A is ${eL(g.a).t}.`], [g.a, n2(g.b), `Solved for y, B is ${eL(g.b).t}.`], [f2(g.a), g.b, `A crosses the y-axis at ${Z(g.a.b)}.`], [g.a, f2(g.b), `B crosses the y-axis at ${Z(g.b.b)}.`], [i2(g.a), g.b, `Solved for y, A is ${eL(g.a).t}. The slope is turned over here.`]];
    const o = c.flatMap(([p, q, t]): [NonNullable<typeof a>, string][] => { const w = sm(p, q) || !apart(p, q, 4, 4) ? undefined : duoO(p, q); return w ? [[w, t]] : []; }); return o.length < 3 ? undefined : picQ(r, l, form(r, `Which graph shows A: ${A.t} and B: ${E.t}?`, `A is ${A.t}, and B is ${E.t}. Which graph is right?`), a, o, `A is ${eL(g.a).t}, and B is ${eL(g.b).t}. They cross at ${pt(g.s)}.`);
  }),
  retry((r, l) => {
    const g = cross(r), d = z(r, 1, 4), k = nv(g.a.m) - nv(g.b.m), x = g.s[0] + d / k, fa = at(g.a, x), ga = at(g.b, x); if (!isI(x) || !isI(fa) || !isI(ga) || abs(x) > 4 || abs(fa) > 3 || abs(ga) > 3) return undefined;
    return iQ(r, l, form(r, `A is y = f(x), B is y = g(x). For which x is ${nb(`f(x) = g(x) ${d < 0 ? M : "+"} ${abs(d)}`)}?`, `A shows f(x) and B shows g(x). When is f(x) exactly ${abs(d)} ${d > 0 ? "more" : "less"} than g(x)?`), x, [[g.s[0], "There the lines cross, so f(x) and g(x) are equal."], [2 * g.s[0] - x, `There A is ${abs(d)} ${d > 0 ? "below" : "above"} B.`], [fa, "That is f(x). The question asks for x."], [ga, "That is g(x). The question asks for x."]], `For x = ${Z(x)}, A is at the height ${Z(fa)} and B at ${Z(ga)}.`, { pic: duo(g.p, g.q) });
  }),
  retry((r, l) => {
    const g = l4(r, { m: [[1, 1], [2, 1], [3, 1]], b: [-2, -1, 1, 2] }), x = z(r, 0, 2) + 0.5, a: L2 = { m: g.m, b: g.b }, y = at(a, x), p = int(r, 1, 5), q = z(r, 1, 5), c = p * x + q * y, E = std(p, q, c); if (abs(y) > 2.6 || !y || !isI(c) || !c || nv(g.m) === -p / q || abs(x) === abs(y)) return undefined;
    return pQ(r, l, form(r, `B is ${E.t}. At which point does it cross the line A?`, `The line B: ${E.t} is missing. Where does it cross A?`), eL(a), E, [x, y], [[[x, Math.round(y)], "The lines cross between two lines of the grid."], [[Math.round(x), Math.round(y)], "The lines cross between two lines of the grid."]], `A is ${eL(a).t}. With this y in B, x = ${Z(x)}, and then y = ${Z(y)}. Test B: ${E.say(x, y)}.`, { pic: q4([{ p: g.d, n: "A" }]) });
  }),
  retry((r, l) => {
    const p = int(r, -4, 4), q = pick(r, [2, 3, -2, -3]), s = some(r, [-4, -3, -2, -1, 1, 2, 3, 4], 2).sort((a, b) => a - b), w = s[1] - s[0], v = (w * abs(q)) / 2, L = (x: number): L2 => ({ m: nrm([q, p - x]), b: (-x * q) / (p - x) }); if (s.includes(p) || !isI(v) || w < 2) return undefined;
    const a = L(s[0]), b = L(s[1]); if (ang(a, b) < 0.4 || !apart(a, b, 5, 3)) return undefined;
    return nu(r, l, form(r, "A, B and the x-axis make a triangle. What is its area?", "What is the area between the lines A and B and the x-axis?"), v, [[2 * v, "Take half of base times height."], [(abs(s[0] + s[1]) * abs(q)) / 2, `The base goes from ${Z(s[0])} to ${Z(s[1])}: it is ${w} long.`], [(w * abs(p)) / 2, "The height is y of the crossing point, not x."], [w + abs(q), "Multiply base and height, do not add them."], [w, "That is only the base."]], `The base goes from ${Z(s[0])} to ${Z(s[1])}, and the lines cross at the height ${Z(q)}: ${w} ${X} ${abs(q)} ${D} 2 = ${v}.`, { ex: { pic: duo([[s[0], 0], [p, q]], [[s[1], 0], [p, q]]) } });
  }),
];

// ======================= 4.1.2 the number of solutions by graphing =======================
const CLS = ["That line is parallel to A: no solution.", "That line crosses A: one solution.", "That is the line A itself: infinitely many solutions."];
/** ax + by = c times t; how it lies to the line e: 0 parallel, 1 crossing, 2 the same */
const cls = (e: L2, [a, b, c]: number[]): K => (!b || abs(-a / b - nv(e.m)) > 1e-9 ? 1 : abs(c / b - e.b) < 1e-9 ? 2 : 0);
const mul = (l: number[], t: number) => l.map((n) => n * t + 0), sd = (e: L2): number[] => [-e.m[0], e.m[1], e.m[1] * e.b], sdT = (l: number[]) => std(l[0], l[1], l[2]).t;
const QN = ["Quadrant I", "Quadrant II", "Quadrant III", "Quadrant IV"], qd = ([x, y]: XY) => (x > 0 ? (y > 0 ? 0 : 3) : y > 0 ? 1 : 2);
const ngr: Gen[] = [
  retry((r, l) => {
    const g = l4(r), k = int(r, 0, 2) as K, t = pick(r, [2, 3, -2, -3, -1]), [a, b, c] = mul(sd(g), t), B0 = k === 2 ? [a, b, c] : k === 0 ? [a, b, c + pick(r, [abs(t), 2 * abs(t), -abs(t), -2 * c || 5])] : [-a, b, pick(r, [c, c + abs(t) * b])]; if (!B0[2] || cls(g, B0) !== k) return undefined; const m2 = nrm([-B0[0], B0[1]]), b2 = nrm([B0[2], B0[1]]);
    return cntQ(r, l, form(r, `Line B is ${sdT(B0)}. How many solutions does the system of A and B have?`, `Draw B: ${sdT(B0)}. How many points do A and B share?`), k, `B is ${ln0(m2, b2)}. ${wK(k, g.m, m2, Z(g.b), rf(b2))}`, { pic: q4([{ p: g.d, n: "A" }]) });
  }),
  retry((r, l) => {
    const g = l4(r), inf = half(r), t = pick(r, [2, 3, -2, -1]), [a, b, c] = mul(sd(g), t), par = [a, b, c + pick(r, [2, 4, -2, 6])], w: number[][] = [[-a, b, c], [b, a, c], [-a, b, c + b], [a + b, b, c]], y = inf ? [a, b, c] : par, o = [inf ? par : [a, b, c], ...some(r, w.filter((v) => v[1] && v[2] && cls(g, v) === 1), 2)]; if (!par[2] || o.length < 3) return undefined;
    return pickQ(r, l, form(r, `With which line B does the system have ${inf ? "infinitely many solutions" : "no solution"}?`, `A and B have ${inf ? "all their points in common" : "no point in common"}. Which line is B?`), sdT(y), o.map((v): TCand => [sdT(v), CLS[cls(g, v)]]), `Solved for y, this is ${ln0(g.m, nrm([y[2], y[1]]))}: ${inf ? "the line A" : "the slope of A with another y-intercept"}.`, { pic: q4([{ p: g.d, n: "A" }]) });
  }),
  retry((r, l) => {
    const g = cross(r), on = half(r), c = lin4(r, g.s); if (!c || nv(c.m) === nv(g.a.m) || nv(c.m) === nv(g.b.m)) return undefined; const e: L2 = on ? c : { m: c.m, b: c.b + z(r, 1, 3) }; if (!e.b) return undefined; const E = eL(e), O = ["Exactly one", "None", "Exactly two", "Exactly three"], a = on ? 0 : 1;
    return tq(l, form(r, `C is ${E.t}. How many pairs solve A, B and C together?`, `The third line is ${E.t}. How many solutions do all three have?`), O[a], shuffled(r, [[O[1 - a], on ? "C goes through the point where A and B cross." : "C does not go through the point where A and B cross."], [O[2], "A and B cross only once, so three lines never share two points."], [O[3], "Those are the crossing points of two lines each. A solution lies on all three."]]), `A and B cross only at ${pt(g.s)}. ${on ? `In C, ${E.say(...g.s)}: it fits.` : `It is not on C: ${E.say(...g.s)}.`}`, { pic: duo(g.p, g.q) });
  }),
  retry((r, l) => { const g = l4(r), t = pick(r, [2, 3, 4, 5, -2, -3]), [a, b, c] = mul(sd(g), t); return iQ(r, l, form(r, `B is ${lf(a, b)} = k. For which k do A and B have infinitely many solutions?`, `B is ${lf(a, b)} = k. For which k is B the same line as A?`), c, [[g.b, `${Z(g.b)} is the y-intercept. Put a point of A into B.`], [g.b * t, `Multiply by the number in front of y: ${Z(b)}.`], [g.b * a, `For x = 0, only y counts. Its factor is ${Z(b)}.`], [c + b, "That line is parallel to A."]], `A goes through (0,${NB}${Z(g.b)}). Put it into B: ${Z(b)} ${X} ${Zp(g.b)} = ${Z(c)}.`, { pic: q4([{ p: g.d, n: "A" }]) }); }),
  retry((r, l) => {
    const k = int(r, 0, 2) as K, m = sgn(r, pick(r, [[1, 2], [2, 3], [3, 2], [2, 1], [3, 1], [1, 3], [4, 3]] as R[])), p: XY = [z(r, 1, 8), z(r, 1, 8)], st = (q: XY, w: R, n: number): XY => [q[0] + w[1] * n, q[1] + w[0] * n], a = [p, st(p, m, z(r, 1, 3))], m2 = k === 1 ? pick(r, [neg(m), nrm([m[1], m[0]]), nrm([m[0], m[1] + 1])]) : m, q: XY = k === 2 ? st(p, m, pick(r, [4, 5, -4, -5])) : [p[0] + z(r, 1, 6), p[1] + z(r, 1, 6)], b = [q, st(q, m2, z(r, 1, 3))]; if ((q[0] - p[0]) * m[0] === (q[1] - p[1]) * m[1] && k !== 2 || (k === 1 && nv(m2) === nv(m))) return undefined;
    const why = k === 0 ? `Both lines have the slope ${rf(m)}, but they are not the same: they are parallel.` : k === 1 ? `The slopes are ${rf(m)} and ${rf(m2)}, so the lines cross once.` : `Both have the slope ${rf(m)}, and from ${pt(a[0])} to ${pt(b[0])} it is ${rf(m)}, too: it is one line.`;
    return cntQ(r, l, `Line A goes through ${pt(a[0])} and ${pt(a[1])}, line B through ${pt(b[0])} and ${pt(b[1])}. ${form(r, "How many solutions does the system have?", "How many points do they have in common?")}`, k, why);
  }),
  retry((r, l) => {
    const MS: R[] = [[1, 1], [2, 1], [1, 2], [1, 3], [2, 3], [3, 2]], par = r() < 0.25, m = sgn(r, pick(r, MS)), a: L2 = { m, b: z(r, 1, 2) }, b: L2 = { m: par ? m : sgn(r, pick(r, MS), Math.sign(m[0])), b: -a.b + int(r, 0, 1) }; if (!b.b || a.b === b.b || (!par && nv(b.m) === nv(m)) || !apart(a, b, 5, 3)) return undefined;
    const x = par ? 0 : (b.b - a.b) / (nv(a.m) - nv(b.m)), y = at(a, x), p = two(r, a, undefined, 5, 3), q = two(r, b, undefined, 5, 3); if (!p || !q || (!par && (!isI(x) || !isI(y) || !y || abs(x) > 14 || (abs(x) < 6 && abs(y) < 4)))) return undefined;
    const t = (i: number) => `One, in ${QN[i]}`, no = "None, not even far away", i = par ? -1 : qd([x, y]), W = `A is ${eL(a).t}, and B is ${eL(b).t}.`;
    return pickQ(r, l, form(r, "The lines go on past the picture. How many solutions are there?", "Think of the lines past the picture. How many solutions are there?"), par ? no : t(i), [...[0, 1, 2, 3].filter((j) => j !== i).map((j): TCand => [t(j), par ? "The slopes are equal, so the lines never cross." : "Follow both lines to the side where they come closer."]), ...(par ? [] : [[no, "The slopes are different, so the lines cross outside of the picture."] as TCand])], par ? `${W} The slopes are equal: the lines are parallel.` : `${W} They cross at ${pt([x, y])}.`, { pic: duo(p, q) });
  }),
];
/** y = mx + b with fractions */
function ln0(m: R, b: R) { return nb(`y = ${txt([T(m, "x"), T(b)])}`); }

// ======================= 4.1.3 solve by graphing: word problems (Metric and US) =======================
/** `f`: an amount with its unit; `n`: the names of A and B; `less`: the smaller one is asked for */
type Gx = { xl: string; one: string; yl: () => string; sx: number[]; sy: () => number[]; fall?: true; f: (v: number) => string; w: (n: number) => string; less?: true; h: (a: string, b: string, d: string) => string; n: (s: string) => string };
const mf = () => u("meters", "feet"), usd = (v: number) => `$${cm(v)}`;
const GX: Gx[] = [
  { xl: "months", one: "month", yl: () => "dollars", sx: [1, 2], sy: () => [20, 50], f: usd, w: (n) => `You stay for ${n} months. Which gym costs less, and by how much?`, less: true, h: (a, b, d) => `After how many months has gym ${a} cost ${d} more than gym ${b}?`, n: (s) => `Gym ${s}` },
  { xl: "days", one: "day", yl: () => "dollars", sx: [1, 2, 4], sy: () => [50, 200, 500], f: usd, w: (n) => `Which fundraiser has more money after ${n} days, and by how much?`, h: (a, b, d) => `After how many days has fundraiser ${a} ${d} more than ${b}?`, n: (s) => `Fundraiser ${s}` },
  { xl: "seconds", one: "second", yl: mf, sx: [2, 5, 10], sy: () => u([5, 10, 20], [25, 50, 40]), fall: true, f: (v) => `${v} ${mf()}`, w: (n) => `Which drone is higher after ${n} seconds, and by how much?`, h: (a, b, d) => `After how many seconds is drone ${a} ${d} higher than ${b}?`, n: (s) => `Drone ${s}` },
  { xl: "minutes", one: "minute", yl: () => "percent", sx: [5, 10, 20], sy: () => [10], fall: true, f: (v) => `${v}%`, w: (n) => `Which phone has more charge after ${n} minutes, and by how much?`, h: (a, b, d) => `After how many minutes has phone ${a} ${d} more charge than ${b}?`, n: (s) => `Phone ${s}` },
  { xl: "years", one: "year", yl: () => "dollars", sx: [1, 2], sy: () => [500, 1000], f: usd, w: (n) => `Which heating has cost less after ${n} years, and by how much?`, less: true, h: (a, b, d) => `After how many years has heating ${a} cost ${d} more than ${b}?`, n: (s) => `Heating ${s}` },
];
const gxL = (r: Rnd, c: Gx) => twoL(r, c as unknown as Cx), hgt = (g: ReturnType<typeof twoL>, x: number): XY => [g.a0 + g.ka * x, g.b0 + g.kb * x];
/** "1 month", "4 months" */
const nX = (c: Gx, n: number) => `${n} ${n === 1 ? c.one : c.xl}`;
const wX = (c: Gx, g: ReturnType<typeof twoL>) => `The lines cross at ${nX(c, g.x)} and ${c.f(g.y)}.`;
const grw: Gen[] = [
  retry((r, l) => {
    const c = pick(r, GX), g = gxL(r, c), i = int(r, 0, 6), x = i * g.sx, [a, b] = hgt(g, x), d = abs(a - b), o = abs(hgt(g, x - g.sx)[0] - hgt(g, x - g.sx)[1]) || abs(hgt(g, x + g.sx)[0] - hgt(g, x + g.sx)[1]); if (!d || a < 0 || b < 0 || a > 6 * g.sy || b > 6 * g.sy || !isI(d) || !isI(a / g.sy) || !isI(b / g.sy) || o === d || !isI(o) || x < 2) return undefined;
    const w = (a < b) === !!c.less ? "A" : "B", v = w === "A" ? "B" : "A", t = (n: string, k: number) => `${c.n(n)}, by ${c.f(k)}`, s = `The line ${w} is ${c.less ? "lower" : "higher"} at ${nX(c, x)}.`;
    return tq(l, c.w(x), t(w, d), shuffled(r, [[t(v, d), s], [t(w, o), `That is the difference at another time. Read both lines at ${nX(c, x)}.`], [t(v, o), s]]), `At ${nX(c, x)}, A is at ${c.f(a)} and B at ${c.f(b)}.`, { pic: g.pic });
  }),
  retry((r, l) => {
    const c = pick(r, GX), g = gxL(r, c), x = int(r, 0, 6) * g.sx, [a, b] = hgt(g, x), d = a - b; if (!d || a < 0 || b < 0 || a > 6 * g.sy || b > 6 * g.sy || !isI(a / g.sy) || !isI(b / g.sy) || !x) return undefined; const [p, q] = d > 0 ? ["A", "B"] : ["B", "A"];
    return nu(r, l, c.h(p, q, c.f(abs(d))), x, [[g.x, "There the lines cross, so both are equal."], [2 * g.x - x, `There ${q} is above ${p}.`], [x + g.sx, `One space across stands for ${nX(c, g.sx)}. Read again.`], [x / g.sx, `Count what a space stands for: ${nX(c, g.sx)}.`]], `At ${nX(c, x)}, A is at ${c.f(a)} and B at ${c.f(b)}.`, { ex: { pic: g.pic } });
  }),
  retry((r, l) => {
    const c = pick(r, GX), g = gxL(r, c), v = abs(g.ka - g.kb), s = abs(g.ka + g.kb), G = abs(g.a0 - g.b0); if (!isI(v) || !v || !G || !isI(g.ka) || !isI(g.kb)) return undefined; const same = g.ka * g.kb > 0, say = (k: number) => (k ? `${k > 0 ? "gains" : "loses"} ${c.f(abs(k))}` : "stays the same");
    return nu(r, l, form(r, `By how many ${c.yl()} does the gap between A and B change each ${c.one}?`, `The gap between A and B changes by the same amount each ${c.one}. How many ${c.yl()} is it?`), v, [[G, `That is the gap at the start. It becomes 0 in ${nX(c, g.x)}.`], [s, same ? "Both go the same way, so subtract the two rates." : "One goes up and one goes down, so add the two changes."], [abs(g.ka), `That is only the change of A.`], [abs(g.kb), "That is only the change of B."], [g.y / g.x, "Divide the gap at the start, not the height of the crossing point."], [G / (g.x / g.sx), `One space across stands for ${nX(c, g.sx)}.`]], `Each ${c.one}, A ${say(g.ka)} and B ${say(g.kb)}. The gap at the start is ${c.f(G)}, and it is 0 after ${nX(c, g.x)}: ${cm(G)} ${D} ${g.x} = ${cm(v)}.`, { ex: { pic: g.pic } });
  }),
  retry((r, l) => {
    const c = pick(r, GX), g = gxL(r, c); if (!isI(g.kb) || !g.kb || !g.b0 && !c.fall || abs(g.kb) < 2) return undefined; const wr = (g.b0 - g.a0) / (g.ka + g.kb);
    return nu(r, l, `B starts at ${c.f(g.b0)} and ${g.kb > 0 ? "gains" : "loses"} ${c.f(abs(g.kb))} a ${c.one}. ${form(r, `After how many ${c.xl} are A and B equal?`, `When does B meet A, in ${c.xl}?`)}`, g.x, [[g.y, `That is the number of ${c.yl()}.`], [g.x + g.sx, `There B is at ${c.f(hgt(g, g.x + g.sx)[1])}, but A is not.`], [g.x - g.sx, `There B is at ${c.f(hgt(g, g.x - g.sx)[1])}, but A is not.`], [abs(wr), "Subtract the two rates, if both go the same way."], [g.x / g.sx, `One space across stands for ${nX(c, g.sx)}.`]], `Draw B. After ${nX(c, g.x)}, both are at ${c.f(g.y)}.`, { ex: { pic: pg([{ p: g.pa, n: "A" }], g.sx, g.sy, { xl: c.xl, yl: c.yl() }) } });
  }),
  retry((r, l) => {
    const c = pick(r, GX.filter((v) => !v.fall)), g = gxL(r, c), N = g.x + pick(r, [5, 6, 8, 10, 12]) * g.sx, d = abs(g.ka - g.kb), v = d * (N - g.x), G = abs(g.a0 - g.b0); if (!isI(d) || !d) return undefined;
    return nu(r, l, form(r, `The lines go on. How many ${c.yl()} are between A and B after ${nX(c, N)}?`, `Past the picture: how far apart are A and B after ${nX(c, N)}, in ${c.yl()}?`), v, [[d * N, `Count only the ${c.xl} after the crossing point, where the gap is 0.`], [v + G, "At the crossing point, the gap from the start is gone."], [abs(d * N + G), `The gap of ${c.f(G)} at the start gets smaller first.`], [d * 6 * g.sx - d * g.x, "That is the gap at the edge of the picture."]], `${wX(c, g)} Then the gap grows by ${c.f(d)} a ${c.one}: ${cm(d)} ${X} ${N - g.x} = ${cm(v)}.`, { ex: { pic: g.pic } });
  }),
  retry((r, l) => {
    const c = pick(r, GX), g = gxL(r, c), k = pick(r, [1, 2, 3, -1, -2]) * g.sy, v = (g.b0 + k - g.a0) / (g.ka - g.kb), y = g.a0 + g.ka * v; if (!isI(v) || v < 1 || v === g.x || g.b0 + k < 0 || !isI(y) || y < 0 || (c.xl === "minutes" && y > 100)) return undefined; const w = (g.b0 - k - g.a0) / (g.ka - g.kb);
    return nu(r, l, form(r, `B starts ${c.f(abs(k))} ${k > 0 ? "higher" : "lower"}, with the same slope. After how many ${c.xl} are A and B equal now?`, `Move B ${c.f(abs(k))} ${k > 0 ? "up" : "down"}. After how many ${c.xl} are A and B equal now?`), v, [[g.x, "That is the crossing point before B is moved."], [w, `B moves ${k > 0 ? "up" : "down"}, not ${k > 0 ? "down" : "up"}.`], [g.x + g.sx * Math.round(k / g.sy), `The crossing point does not move by the same number of spaces as B.`], [y, `That is the number of ${c.yl()}.`]], `B now starts at ${c.f(g.b0 + k)}. After ${nX(c, v)}, both are at ${c.f(y)}.`, { ex: { pic: g.pic } });
  }),
];

// ======================= 4.1.4 is (x, y) a solution? =======================
const S4 = ["It solves A and B", "It solves only A", "It solves only B", "It solves neither"];
const xy = (r: Rnd, lo = 1, hi = 8): XY => re(() => { const p: XY = [z(r, lo, hi), z(r, lo, hi)]; return abs(p[0]) !== abs(p[1]) ? p : undefined; });
/** a line in standard form through a pair */
const thr = (r: Rnd, [x, y]: XY, hi = 7): El & { a: number; b: number; c: number } => re(() => { const a = int(r, 2, hi), b = z(r, 1, hi), c = a * x + b * y; return isI(c) && c && a !== abs(b) ? { ...std(a, b, c), a, b, c } : undefined; });
const iss: Gen[] = [
  retry((r, l) => {
    const p: XY = [z(r, 0, 5) + 0.5, z(r, 1, 6)], i = int(r, 0, 3), a0 = i < 2, b0 = i === 0 || i === 2, mk = (ok: boolean) => { const a = pick(r, [2, 4, 6, 8]), b = z(r, 1, 7), c = a * p[0] + b * p[1], w = ok ? c : pick(r, [a * p[0] - b * p[1], -a * p[0] + b * p[1], c + 1, c - 2]); return w && c && w !== c || ok && c ? std(a, b, w) : undefined; }, A = mk(a0), E = mk(b0); if (!A || !E || A.t === E.t) return undefined; const O = ["Both are true", "Only A is true", "Only B is true", "Neither is true"];
    return pickQ(r, l, `${form(r, `Put x = ${Z(p[0])} and y = ${Z(p[1])} into both equations. What do you find?`, `Test the pair ${pt(p)} in both equations. Which ones are true?`)}${AB(A, E)}`, O[i], O.flatMap((o, j): TCand[] => (j === i ? [] : [[o, j < 2 !== a0 ? `A is ${a0 ? "true" : "false"} for this pair.` : `B is ${b0 ? "true" : "false"} for this pair.`]])), `In A, ${A.say(...p)}. In B, ${E.say(...p)}.`);
  }),
  retry((r, l) => {
    const s = xy(r, 1, 7), a = thr(r, s), b = thr(r, s), c = thr(r, s); if (a.a * b.b === b.a * a.b || a.a * c.b === c.a * a.b || b.a * c.b === c.a * b.b) return undefined; const nm: [string, El][] = [["A", a], ["B", b], ["C", c]], bad = (p: XY): TCand => { const [n, e] = nm.find(([, e]) => !e.ok(...p))!; return [pt(p), `It does not fit ${n}: ${e.say(...p)}.`]; };
    const o: XY[] = [[s[1], s[0]], ...only(r, a, b, s), ...only(r, b, c, s), ...only(r, c, a, s), [s[0], -s[1]], [-s[0], s[1]]]; return pickQ(r, l, `${form(r, "Which pair solves all three equations?", "Three lines meet in one point. Which one is it?")}${AB(a, b)}\nC:${NB}${c.t}`, pt(s), o.map(bad), `In A, ${a.say(...s)}. In B, ${b.say(...s)}. In C, ${c.say(...s)}.`);
  }),
  retry((r, l) => {
    const s = xy(r, 1, 8), a = thr(r, s), b = thr(r, s); if (a.a * b.b === b.a * a.b) return undefined; const cand: El[] = [std(b.a, b.b, b.a * s[1] + b.b * s[0]), std(b.a, -b.b, b.c), std(b.a, b.b, -b.c), std(b.b, b.a, b.c), std(b.a, b.b, b.c + pick(r, [1, 2, -1]))].filter((e) => !e.ok(...s) && !/= 0$/.test(e.t));
    return pickQ(r, l, form(r, `The system of A: ${a.t} and B has the solution ${pt(s)}. Which equation can B be?`, `${pt(s)} solves A: ${a.t}. Which equation B makes it the solution of the system?`), b.t, cand.map((e): TCand => [e.t, `For ${pt(s)}, this is false: ${e.say(...s)}.`]), `Put the pair into B: ${b.say(...s)}.`);
  }),
  retry((r, l) => {
    const k = z(r, 2, 9), d = z(r, 1, 6), p: XY = [k, k + d], a = thr(r, p, 6), b = thr(r, p, 6); if (a.a * b.b === b.a * a.b || a.a + a.b === 0 || b.a + b.b === 0 || !p[1]) return undefined; const n = a.a + a.b;
    return iQ(r, l, `${form(r, `The pair (k, k ${d < 0 ? M : "+"} ${abs(d)}) solves this system. What is k?`, `For which k is (k, k ${d < 0 ? M : "+"} ${abs(d)}) the solution of this system?`)}${AB(a, b)}`, k, [[k + d, `That is y. The question asks for k, which is x.`], [(a.c + a.b * d) / n, `Watch the sign: ${Z(a.b)} ${X} ${Zp(d)} = ${Z(a.b * d)}.`], [a.c / n, `The ${Z(d)} in k ${d < 0 ? M : "+"} ${abs(d)} is missing.`], [(a.c - d) / n, `Multiply the ${Z(d)} by ${Z(a.b)}, too.`]], `In A: ${nb(`${txt([T(a.a, "k"), B(a.b, [1, "k"], [d, ""])])} = ${Z(a.c)}`)}. This gives ${so(n, "k", k)}. The pair ${pt(p)} also fits B: ${b.say(...p)}.`);
  }),
  retry((r, l) => {
    const c = int(r, 0, 2), m = sgn(r, pick(r, [[1, 1], [2, 1], [1, 2], [3, 1]] as R[])), p = xy(r, 1, 7), k = z(r, 1, 3), q: XY = [p[0] + k * m[1], p[1] + k * m[0]], line = half(r), s: XY = line ? [q[0] + 2 * m[1], q[1] + 2 * m[0]] : [q[0] + z(r, 1, 3), q[1] + z(r, 1, 3)]; if (!line && (s[0] - q[0]) * m[0] === (s[1] - q[1]) * m[1]) return undefined; const inf = c === 0 || (c === 2 && line), O = ["Infinitely many", "Exactly one", "Exactly two", "None"], a = inf ? 0 : 1;
    const Q0 = c === 0 ? `${pt(p)} and ${pt(q)} both solve a system of two linear equations.` : c === 1 ? `${pt(p)} solves the linear equations A and B. ${pt(q)} solves only A.` : `${pt(p)} and ${pt(q)} are on line A. ${pt(q)} and ${pt(s)} are on line B.`;
    const why = c === 0 ? "Both lines go through the same two points, so they are one line." : c === 1 ? `The lines share ${pt(p)}, but they are not the same line. So they cross once.` : line ? `From point to point, the slope is always ${rf(m)}: A and B are the same line.` : `The lines share ${pt(q)}, but their slopes are different. So they cross once.`;
    return tq(l, `${Q0} ${form(r, "How many solutions does the system have?", "How many pairs solve both equations?")}`, O[a], shuffled(r, [[O[1 - a], inf ? "Two different lines never share two points." : "The two lines are not the same."], [O[2], "Two straight lines never have exactly two points in common."], [O[3], `The pair ${pt(c === 2 ? q : p)} solves both equations.`]]), why);
  }),
  retry((r, l) => {
    const s = xy(r, 1, 7), a = thr(r, s), b = thr(r, s), g = pick(r, [1, 1, -1, 2]), S: [number, number, number] = [a.a + g * b.a, a.b + g * b.b, a.c + g * b.c]; if (a.a * b.b === b.a * a.b || !S[0] || !S[1] || !S[2] || S[0] === S[1]) return undefined; const E = std(...S), how = g === 1 ? "Add A and B" : g === -1 ? "Subtract B from A" : "Add A and 2 times B";
    const o: [El, string][] = [[std(S[0], S[1], a.c), `${how}, also on the right side.`], [std(S[0], S[1], a.c - g * b.c), "The right side is not worked out like the left side."], [std(S[1], S[0], S[2]), "The numbers in front of x and y are switched."], [std(S[0], -S[1], S[2]), "The sign in front of y is wrong."], [std(S[0], S[1], b.c), `${how}, also on the right side.`]];
    return pickQ(r, l, `${form(r, "A pair solves A and B. Which equation does it solve, too?", "Which equation must be true for the solution of this system?")}${AB(a, b)}`, E.t, o.filter(([e]) => !e.ok(...s) && !/= 0$/.test(e.t)).map(([e, t]): TCand => [e.t, t]), `${how}: this gives ${E.t}. It holds for every pair that solves both.`);
  }),
];

// ======================= 4.1.5 write a system from a graph =======================
/** a set of two equations; the same two lines in another order or form have the same key */
const sys2 = (a: string, b: string) => [keyL(a), keyL(b)].sort().join(";");
const syQ = (r: Rnd, l: Level, q: string, a: [string, string], c: [string, string, string][], w: string, ex: Ex) => { const seen = new Set([sys2(...a)]); return pickQ(r, l, q, `${a[0]} and ${a[1]}`, shuffled(r, c).filter(([x, y]) => { const k = sys2(x, y); return keyL(x) !== keyL(y) && !seen.has(k) && !!seen.add(k); }).map(([x, y, t]): TCand => [`${x} and ${y}`, t]), w, ex); };
const wsg: Gen[] = [
  retry((r, l) => {
    const g = cross(r), t = (e: L2) => eL(e).t, { a, b } = g, S = (n: string, e: L2) => `${n} goes ${e.m[0] > 0 ? "up" : "down"} from left to right.`, Y = (n: string, e: L2) => `${n} crosses the y-axis at ${Z(e.b)}.`; if (abs(a.b) > 3 || abs(b.b) > 3) return undefined;
    return syQ(r, l, form(r, "Which system do the lines A and B show?", "Which two equations belong to the lines A and B?"), [t(a), t(b)], [[t(n2(a)), t(b), S("A", a)], [t(a), t(n2(b)), S("B", b)], [t(f2(a)), t(b), Y("A", a)], [t(a), t(f2(b)), Y("B", b)], [t({ m: a.m, b: b.b }), t({ m: b.m, b: a.b }), "The y-intercepts are switched."], [t(i2(a)), t(b), "Rise and run of A are switched."]], `A crosses the y-axis at ${Z(a.b)} and has the slope ${rf(a.m)}. B crosses it at ${Z(b.b)} and has the slope ${rf(b.m)}.`, { pic: duo(g.p, g.q) });
  }),
  retry((r, l) => {
    const g = cross(r), h = half(r), [k, o] = h ? [g.a, g.b] : [g.b, g.a]; if (abs(o.b) > 3) return undefined; return eqL(r, l, form(r, `One of these lines is ${stL(k).t}. What is the equation of the other one?`, `The system has the equation ${stL(k).t}. What is the other one?`), eL(o).t, [[eL(k).t, `That is the line of ${stL(k).t}. Look for the other one.`], [eL(n2(o)).t, `The other line goes ${o.m[0] > 0 ? "up" : "down"}.`], [eL(f2(o)).t, `The other line crosses the y-axis at ${Z(o.b)}.`], [eL(i2(o)).t, "Rise and run are switched."]], `Solved for y, ${stL(k).t} is ${eL(k).t}. The other line crosses the y-axis at ${Z(o.b)} and has the slope ${rf(o.m)}.`, { pic: duo(g.p, g.q, 5, 3, false) }, ["x", "y"], 1);
  }),
  retry((r, l) => {
    const v = half(r), g = l4(r), k = z(r, 1, v ? 4 : 2), e: L2 = { m: g.m, b: g.b }, t = (vv: boolean, n: number) => nb(`${vv ? "x" : "y"} = ${Z(n)}`), pic = q4([{ p: v ? [[k, -2], [k, 2]] : [[-3, k], [3, k]] }, { p: g.d }]); if (!v && k === g.b) return undefined;
    return syQ(r, l, form(r, "Which system does this graph show?", "Which two equations belong to this graph?"), [t(v, k), eL(e).t], [[t(!v, k), eL(e).t, v ? "On a vertical line, every point has the same x." : "On a horizontal line, every point has the same y."], [t(v, -k), eL(e).t, `The ${v ? "vertical" : "horizontal"} line crosses its axis at ${Z(k)}.`], [t(v, k), eL(n2(e)).t, `The slanted line goes ${g.m[0] > 0 ? "up" : "down"} from left to right.`], [t(v, k), eL(f2(e)).t, `The slanted line crosses the y-axis at ${Z(g.b)}.`], [t(!v, k), eL(n2(e)).t, v ? "On a vertical line, every point has the same x." : "On a horizontal line, every point has the same y."]], `The ${v ? "vertical" : "horizontal"} line is ${t(v, k)}. The other one crosses the y-axis at ${Z(g.b)} and has the slope ${rf(g.m)}.`, { pic });
  }),
  retry((r, l) => {
    const g = cross(r), { a, b } = g, t = (e: L2) => stL(e).t; if (abs(a.b) > 3 || abs(b.b) > 3) return undefined; const W = (n: string, e: L2) => `Test two points of ${n} in its equation. Solved for y, ${n} is ${eL(e).t}.`;
    return syQ(r, l, form(r, "Which system in standard form does the graph show?", "The equations have the form ax + by = c. Which system is it?"), [t(a), t(b)], [[t(n2(a)), t(b), W("A", a)], [t(a), t(n2(b)), W("B", b)], [t(f2(a)), t(b), W("A", a)], [t(a), t(f2(b)), W("B", b)], [t(i2(a)), t(b), W("A", a)], [t(n2(a)), t(n2(b)), "Both slopes have the wrong sign."]], `A is ${eL(a).t}, and B is ${eL(b).t}. Bring x to the left side.`, { pic: duo(g.p, g.q) });
  }),
  retry((r, l) => {
    const g = cross(r), m = z(r, 2, 7), n = z(r, 2, 7), [x, y] = g.s, E = (k: number, p: XY): string => slo(k, p[1] - k * p[0]).t, c = std(m, n, m * x + n * y); if (abs(m) === abs(n) || nv(g.a.m) === -m / n || nv(g.b.m) === -m / n || !(m * x + n * y)) return undefined;
    const o: TCand[] = [[std(m, n, m * y + n * x).t, `In ${pt(g.s)}, x comes first.`], [E(m, [0, g.b.b]), "This line goes through the y-intercept of B, but not through the solution."], [E(n, g.p[0]), `This line goes through ${pt(g.p[0])}. That point is on A, but it is not the solution.`], [std(m, -n, m * x + n * y).t, `Test ${pt(g.s)} in it. The sign in front of y is wrong.`]];
    return eqL(r, l, form(r, "You replace B by a line C, and the solution stays the same. Which line can C be?", "The system of A and C has the same solution as A and B. Which line can C be?"), c.t, o.filter(([t]) => { const w = /x/.test(t); return w && !passes(t, g.s); }), `C must go through ${pt(g.s)}: ${c.say(x, y)}.`, { pic: duo(g.p, g.q) });
  }),
  retry((r, l) => {
    const g = cross(r), [x, y] = g.s, m = z(r, 2, 6), b = y - m * x, up = half(r), q: XY = up ? [0, b] : [x + z(r, 2, 5), 0]; q[1] = m * q[0] + b; if (!b || abs(b) > 20 || (!up && !q[1]) || abs(q[0]) + abs(q[1]) > 40) return undefined; const E = (k: number, c: number) => slo(k, c).t;
    return eqL(r, l, form(r, `C goes through the solution of this system and through ${pt(q)}. What is its equation?`, `Line C joins ${pt(q)} and the solution of this system. Which line is it?`), E(m, b), [[E(-m, b), "Watch the signs when you work out the slope."], [E(m, -b), `Watch the sign of the y-intercept: ${Z(y)} ${M} ${m} ${X} ${Zp(x)} = ${Z(b)}.`.replace(`${m} ${X}`, `${Zp(m)} ${X}`)], [E(m, y), `${Z(y)} is y for x = ${Z(x)}, not for x = 0.`], [E(m, x - m * y), "x and y of the solution are switched."], [slo([1, m], b).t, "The slope is the change of y divided by the change of x."]], `The solution is ${pt(g.s)}. From there to ${pt(q)}, the slope is ${Z(m)}, and for x = 0, y is ${Z(b)}.`, { pic: duo(g.p, g.q) });
  }),
];
/** a line of a text goes through a point */
function passes(t: string, [x, y]: XY) { const k = keyL(t).split("|").map(Number); return abs(k[0] * x + k[1] * y + k[2]) < 1e-6; }

// ======================= 4.2.1 substitution =======================
/** p(x + h) + qy = c */
const parE = (p: number, h: number, q: number, c: number): El => { const f = (x: number, y: number) => p * (x + h) + q * y; return { t: nb(`${txt([B(p, [1, "x"], [h, ""]), T(q, "y")])} = ${Z(c)}`), ok: (x, y) => abs(f(x, y) - c) < 1e-9, say: (x, y) => `${pr(i1(p), x + h, true)}${pr(i1(q), y, false)} = ${Z(f(x, y))}${abs(f(x, y) - c) < 1e-9 ? "" : `, not ${Z(c)}`}` }; };
const sub: Gen[] = [
  retry((r, l) => {
    const s = xy(r, 1, 6), a = z(r, 2, 6), sg = half(r) ? 1 : -1, c = a * s[0] + sg * s[1], p = int(r, 2, 7), q = z(r, 2, 6), d = p * s[0] + q * s[1], m = -a * sg, b = c * sg, A = std(a, sg, c), E = std(p, q, d); if (!c || !d || abs(b) > 40 || p + q * m === 0 || abs(p) === abs(q)) return undefined; const a0 = putE(p, q, m, b, d), g = (k: number, n: number) => nb(`${txt([T(p, "x"), T(q * k, "x"), T(n)])} = ${Z(d)}`);
    return pickQ(r, l, `${form(r, "Solve A for y, and put it into B. Which equation do you get?", "First solve A for y. What does B look like after you put it in?")}${AB(A, E)}`, a0, ([[putE(p, q, -m, b, d), `Solved for y, A is ${slo(m, b).t}. The sign of ${abs(m)}x is wrong here.`], [putE(p, q, m, -b, d), `Solved for y, A is ${slo(m, b).t}. The sign of ${abs(b)} is wrong here.`], [g(m, b), `${Z(q)} multiplies all of y, so parentheses are needed.`], [putE(q, p, m, b, d), "This is put in for x. A was solved for y."]] as TCand[]).filter(([t]) => !sameE(t, a0)), `A is ${slo(m, b).t}. Write this in parentheses in the place of y in B.`);
  }),
  retry((r, l) => {
    const [x, y] = xy(r, 1, 7), k = int(r, 2, 6), m = z(r, 2, 6), b = k * y - m * x, p = int(r, 2, 9), t = pick(r, [1, -1, 2, -2]), d = p * x + t * k * y, n = p + t * m; if (!b || !d || n === 0 || abs(b) > 40 || k === abs(m) || gcd(k, abs(m)) > 1 && b % gcd(k, abs(m)) === 0) return undefined; const A0 = nb(`${k}y = ${txt([T(m, "x"), T(b)])}`), E = std(p, t * k, d);
    return iQ(r, l, `${form(r, `A tells what ${k}y is. Put it into B at once. What is x?`, `Put ${k}y from A into B, without solving for y. What is x?`)}\nA:${NB}${A0}\nB:${NB}${E.t}`, x, [[y, "That is y. The question asks for x."], [(d + t * b) / n, `Watch the sign of ${abs(b)} when you put A into B.`], [(d - b) / n, `B has ${lf(0, t * k)}, so multiply all of A by ${Z(t)}.`], [(d - t * b) / (p - t * m || 1), `Watch the sign of ${abs(m)}x when you put A into B.`]], `In B: ${nb(`${txt([T(p, "x"), B(t, [m, "x"], [b, ""])])} = ${Z(d)}`)}. This gives ${so(n, "x", x)}.`);
  }),
  retry((r, l) => {
    const m = sgn(r, pick(r, [[2, 3], [1, 2], [3, 4], [1, 3], [3, 2], [2, 5]] as R[])), x = m[1] * z(r, 1, 3), b = z(r, 1, 7), y = (m[0] * x) / m[1] + b, q = z(r, 1, 4) * m[1], p = z(r, 1, 6), c = p * x + q * y, n = p + (q * m[0]) / m[1]; if (!y || abs(x) === abs(y) || !c || !n || abs(c) > 120) return undefined; const A = slo(m, b), E = std(p, q, c);
    return pQ(r, l, `${form(r, "Put A into B, and the fraction disappears. What is the solution?", "Use substitution. Which pair solves the system?")}${AB(A, E)}`, A, E, [x, y], [], `In B: ${Z(q)} ${X} ${m[0] < 0 ? `(${rf(m)})` : rf(m)} = ${Z((q * m[0]) / m[1])}. This gives ${so(n, "x", x).replace(/^/, "").trim()}. Then y = ${Z(y)}.`);
  }),
  retry((r, l) => {
    const y = z(r, 1, 6), m = z(r, 2, 5), b = z(r, 1, 9), x = m * y + b, p = int(r, 2, 6), h = z(r, 1, 9), q = z(r, 2, 9), c = p * (x + h) + q * y, n = p * m + q; if (!x || abs(x) === abs(y) || !c || !n || b + h === 0 || abs(c) > 150 || abs(x) > 30) return undefined; const A = slo(m, b, true), E = parE(p, h, q, c);
    return pQ(r, l, `${form(r, "Solve the system by substitution. Which pair is right?", "Put A into the parentheses of B. What is the solution?")}${AB(A, E)}`, A, E, [x, y], [], `In B: ${nb(`${txt([B(p, [m, "y"], [b + h, ""]), T(q, "y")])} = ${Z(c)}`)}. This gives ${so(n, "y", y)}. Then x = ${Z(x)}.`);
  }),
  retry((r, l) => {
    const m = z(r, 2, 6), b = z(r, 1, 9), p = z(r, 1, 7), q = z(r, 2, 5), c = z(r, 2, 30), n = p + q * m, v = nrm([c - q * b, n || 1]); if (!n || v[1] < 2 || v[1] > 12 || abs(nv(v)) > 9) return undefined;
    return fQ(r, l, `${form(r, "What is x in the solution? It is a fraction.", "Use substitution. Which fraction is x?")}${AB(slo(m, b), std(p, q, c))}`, v, [[[c + q * b, n], `Watch the sign of ${Z(q * b)} when you bring it to the right side.`], [[c - b, n], `Multiply the ${abs(b)} in A by ${Z(q)}, too.`], [[c - q * b, p + m], `Multiply the ${abs(m)}x in A by ${Z(q)}, too.`], [[n, c - q * b], "The fraction is turned over: divide by the number in front of x."], [[c - q * b, p - q * m], `Watch the sign of ${Z(q * m)}x.`]], `Put A into B: ${putE(p, q, m, b, c)}. This gives ${nb(`${txt([T(n, "x")])} = ${Z(c - q * b)}`)}, so x = ${rf(v)}.`);
  }),
  retry((r, l) => {
    const x = z(r, 2, 9), m = int(r, 2, 4), b = z(r, 1, 9), k = pick(r, [1, 1, 2, 3]), d = z(r, 1, 12), y = m * x + b, w = k * y + d, S = x + y + w, n = 1 + m + k * m, i = int(r, 0, 2), v = [x, y, w][i], C = b + k * b + d; if (!y || !w || new Set([x, y, w]).size < 3 || !S || !C) return undefined;
    return iQ(r, l, `${form(r, `What is ${"xyz"[i]} in the solution of these three equations?`, `Three equations, three letters. What is ${"xyz"[i]}?`)}\nA:${NB}${slo(m, b).t}\nB:${NB}${nb(`z = ${txt([T(k, "y"), T(d)])}`)}\nC:${NB}${nb(`x + y + z = ${Z(S)}`)}`, v, [[[y, w, x][i], `That is ${"yzx"[i]}.`], [[w, x, y][i], `That is ${"zxy"[i]}.`], [i ? v - 2 * (i === 1 ? b : d) : (S + C) / n, `Watch the sign of ${i === 2 ? abs(d) : abs(b)}.`], [S - v, "That is the sum of the other two letters."]], `z is ${nb(txt([T(k * m, "x"), T(k * b + d)]))}. So C is ${nb(`${txt([T(n, "x"), T(C)])} = ${Z(S)}`)}, and x = ${Z(x)}, y = ${Z(y)}, z = ${Z(w)}.`);
  }),
];

// ======================= 4.2.2 substitution: word problems (Metric and US) =======================
const cmi = () => u("centimeters", "inches");
const FD: ((S: number) => string)[] = [(S) => `You put ${usd(S)} into two funds, x dollars and y dollars.`, (S) => `Two partners invest ${usd(S)} together, x dollars and y dollars.`, (S) => `A prize of ${usd(S)} is split into x dollars and y dollars.`];
const suw: Gen[] = [
  retry((r, l) => {
    const y = int(r, 6, 40) * 50, k = int(r, 2, 4), d = z(r, 1, 6) * 50, x = k * y + d, S = x + y, t = pick(r, FD)(S), E = (a: string, b: string, n: number) => nb(`${a} = ${k}${b} ${n < 0 ? M : "+"} ${abs(n)}`), sy = nb(`x + y = ${cm(S)}`), more = d > 0 ? "more" : "less", A = (e: string, s = sy) => `${s} and ${e}`; if (x === y) return undefined;
    return pickQ(r, l, `${t} The x dollars are $${abs(d)} ${more} than ${["", "", "two", "three", "four"][k]} times the y dollars. ${form(r, "Which system fits?", "Which two equations describe this?")}`, A(E("x", "y", d)), [[A(E("y", "x", d)), "Here y is the larger part. The text says it about x."], [A(E("x", "y", -d)), `The $${abs(d)} are ${d > 0 ? "added to" : "subtracted from"} ${k} times y.`], [A(E("x", "y", d), nb(`x ${M} y = ${cm(S)}`)), `${usd(S)} is the sum of both parts.`], [A(E("y", "x", -d)), "Here y is the larger part. The text says it about x."]], `Both parts together are ${usd(S)}. x is ${k} times y, ${d > 0 ? "plus" : "minus"} $${abs(d)}.`);
  }),
  retry((r, l) => {
    const b = int(r, 5, 24), k = int(r, 2, 4), d = z(r, 2, 9), s = k * b + d, P = 2 * s + b, a = half(r), v = a ? s : b, n = 2 * k + 1; if (s < 5 || s === b) return undefined; const U = cmi();
    return nu(r, l, `A metal frame is a triangle with two equal sides. Each of them is ${abs(d)} ${U} ${d > 0 ? "longer" : "shorter"} than ${k} times the third side. The perimeter is ${P} ${U}. ${form(r, `How long is ${a ? "one of the equal sides" : "the third side"}, in ${U}?`, `How many ${U} long is ${a ? "each equal side" : "the third side"}?`)}`, v, [[a ? b : s, `That is ${a ? "the third side" : "one of the equal sides"}.`], [a ? k * ((P - d) / n) + d : (P - d) / n, `The ${abs(d)} ${U} count twice, because there are two equal sides.`], [a ? k * ((P - d) / (k + 1)) + d : (P - d) / (k + 1), "There are two equal sides, not one."], [a ? k * ((P + 2 * d) / n) + d : (P + 2 * d) / n, `Watch the sign of the ${abs(d)}.`], [a ? 2 * s : P / 3, a ? "That is the length of both equal sides together." : "The three sides are not equal."]], `With b for the third side: ${nb(`${txt([B(2, [k, "b"], [d, ""]), T(1, "b")])} = ${P}`)}, so b = ${b}. An equal side is ${k} ${X} ${b} ${d > 0 ? "+" : M} ${abs(d)} = ${s}.`);
  }),
  retry((r, l) => {
    const p = int(r, 4, 24), m = int(r, 2, 9), n = int(r, 2, 9), q = int(r, 15, 95), a = q + m * p, b = q - n * p, price = half(r), v = price ? p : q, G = pick(r, ["baskets", "candles", "caps"]); if (b < 5 || q === p) return undefined;
    return nu(r, l, `At a price of x dollars, people buy ${nb(`y = ${a} ${M} ${m}x`)} ${G} a day, and makers offer ${nb(`y = ${b} + ${n}x`)}. ${price ? form(r, "At which price in dollars are both numbers equal?", "Which price in dollars makes both numbers equal?") : form(r, `How many ${G} are sold if both numbers are equal?`, "What is y if both numbers are equal?")}`, v, [[price ? q : p, price ? `That is the number of ${G}.` : "That is the price."], [price ? (a - b) / abs(m - n || 1) : a - (m * (a - b)) / abs(m - n || 1), `Bring ${m}x to the other side: ${n}x + ${m}x = ${m + n}x.`], [price ? (a + b) / (m + n) : a - (m * (a + b)) / (m + n), `Subtract ${b} on both sides, do not add it.`], [price ? a / m : a, price ? "At this price, nobody buys." : "That is the number for a price of $0."]], `${nb(`${a} ${M} ${m}x = ${b} + ${n}x`)}. This gives ${so(m + n, "x", p)}. Then y = ${a} ${M} ${m} ${X} ${p} = ${q}.`);
  }),
  retry((r, l) => {
    const full = half(r) ? 180 : 90, k = int(r, 2, 6), y = int(r, 7, 48), x = full - y, d = x - k * y, a = half(r), v = a ? x : y; if (!d || abs(d) > 40 || x <= y) return undefined;
    return nu(r, l, `Two angles together make ${full === 180 ? "a straight angle" : "a right angle"}. The larger one is ${abs(d)}° ${d > 0 ? "more" : "less"} than ${k} times the smaller one. ${form(r, `How many degrees does the ${a ? "larger" : "smaller"} one have?`, `What is the size of the ${a ? "larger" : "smaller"} one, in degrees?`)}`, v, [[a ? y : x, `That is the ${a ? "smaller" : "larger"} one.`], [a ? 270 - full - y : 270 - full - x, `${full === 180 ? "A straight angle has 180°" : "A right angle has 90°"}.`], [a ? full - (full + d) / (k + 1) : (full + d) / (k + 1), `Watch the sign of the ${abs(d)}°.`], [a ? full - full / (k + 1) : full / (k + 1), `The ${abs(d)}° are left out.`], [full / 2, "The two angles are not equal."]], `${nb(`${txt([T(k, "y"), T(d), T(1, "y")])} = ${full}`)}. This gives ${so(k + 1, "y", y)}, and the larger one is ${full} ${M} ${y} = ${x}.`);
  }),
  retry((r, l) => {
    const y = int(r, 3, 14), k = int(r, 3, 6), x = k * y, m = int(r, 2, k - 1), n = (x - m * y) / (m - 1), a = half(r), v = a ? x : y, P = pick(r, [["A mother", "her son", "mother"], ["A coach", "the youngest player", "coach"], ["A teacher", "the youngest student", "teacher"]] as const); if (!isI(n) || n < 2 || n > 30 || x < 24 || x > 62 || y < 5) return undefined;
    return nu(r, l, `${P[0]} is ${k} times as old as ${P[1]}. In ${n} years, the ${P[2]} will be only ${m} times as old. ${form(r, `How old is ${a ? `the ${P[2]}` : P[1]} now?`, `What is the age of ${a ? `the ${P[2]}` : P[1]} now?`)}`, v, [[a ? y : x, `That is the age of ${a ? P[1] : `the ${P[2]}`}.`], [v + n, `That is the age in ${n} years.`], [a ? (k * n) / (k - m) : n / (k - m), `Both get older: ${P[1]} will be ${n} years older, too.`], [a ? m * y : k * m, `Use both facts: ${k} times now, and ${m} times in ${n} years.`]], `With y now for the younger one: ${nb(`${k}y + ${n} = ${m}(y + ${n})`)}. This gives ${so(k - m, "y", y)}, and ${k} ${X} ${y} = ${x}.`);
  }),
  retry((r, l) => {
    const x = int(r, 4, 40) * 100, k = int(r, 2, 4), d = pick(r, [0, 100, 200, 500]), y = k * x + d, p = int(r, 2, 6), q = int(r, 2, 8), i = (p * x + q * y) / 100, a = half(r), v = a ? x : y; if (p === q || !isI(i)) return undefined;
    const dd = (q * d) / 100, n = p + q * k;
    return nu(r, l, `Bond A pays ${p}% interest a year, and bond B pays ${q}%. You put ${d ? `${usd(d)} more than ${k} times` : `${k} times`} as much money into B as into A. After a year, the interest is ${usd(i)}. ${form(r, `How many dollars are in ${a ? "A" : "B"}?`, `How much money did you put into ${a ? "A" : "B"}?`)}`.replace("more than 2 times as much money into B as into A", "more than 2 times the money of A into B").replace("more than 3 times as much money into B as into A", "more than 3 times the money of A into B").replace("more than 4 times as much money into B as into A", "more than 4 times the money of A into B"), v, [[a ? y : x, `That is the money in ${a ? "B" : "A"}.`], [x + y, "That is the money in both bonds together."], [a ? (100 * i) / (p + q) : (k * 100 * i) / (p + q), `B has ${k} times as much, so its ${q}% count ${k} times.`], [a ? (100 * i) / (q + p * k) : (k * 100 * i) / (q + p * k), "The two rates are switched."], [a ? v / 10 : v / 10, "Divide by a hundredth, not by a tenth: 1% is 0.01."]], `${d ? `The extra ${usd(d)} in B bring $${dd}. ` : ""}For each $100 in A, there are ${k} ${X} $100 in B, which bring $${p} + ${k} ${X} $${q} = $${n} together. ${usd(i - dd)} is ${cm((i - dd) / n)} times as much, so A has ${usd(x)}${a ? "" : ` and B ${usd(y)}`}.`);
  }),
];

// ======================= 4.2.3 the number of solutions, from the equations =======================
const LEFT: [K, string][] = [[2, "always true, so every pair on the line is a solution"], [0, "never true, so no pair solves both"], [1, "true for exactly one number"]];
const OR: { n: [string, string]; s: [string, string]; p: [XY, XY] }[] = [{ n: ["coffees", "teas"], s: ["coffee", "tea"], p: [[3, 6], [2, 5]] }, { n: ["burgers", "salads"], s: ["burger", "salad"], p: [[8, 14], [5, 11]] }, { n: ["notebooks", "pens"], s: ["notebook", "pen"], p: [[4, 9], [1, 5]] }, { n: ["day tickets", "single tickets"], s: ["day ticket", "single ticket"], p: [[9, 16], [2, 6]] }];
const nos: Gen[] = [
  retry((r, l) => { const k = int(r, 0, 2) as K, a = z(r, 1, 19), b = pick(r, [-a, a + z(r, 1, 9)]), n = z(r, 2, 9), v = pick(r, ["x", "y"]), t = nb(k === 2 ? `${Z(a)} = ${Z(a)}` : k === 0 ? `${Z(a)} = ${Z(b)}` : `${Z(n)}${v} = 0`); return cntQ(r, l, form(r, `You put one equation of a system into the other one and get ${t}. How many solutions does the system have?`, `After substitution, ${t} is left. How many solutions does the system have?`), k, k === 1 ? `This is ${LEFT[0 + 2][1]}: ${v} = 0.` : `This is ${LEFT[k === 2 ? 0 : 1][1]}.`); }),
  retry((r, l) => {
    const k = int(r, 0, 2) as K, a = int(r, 1, 5), b = z(r, 1, 5), c = z(r, 1, 7), [s, t] = pick(r, [[2, 3], [3, 2], [3, 4], [4, 3], [2, 5], [5, 2], [3, -2], [2, -3]] as XY[]), A = [a * s, b * s, c * s], E = k === 2 ? [a * t, b * t, c * t] : k === 0 ? [a * t, b * t, pick(r, [c * s, -c * t, c * t + 1])] : pick(r, [[a * t, -b * t, c * t], [b * t, a * t, c * t]]); if (gcd(a, abs(b)) > 1 || a === abs(b) || (k === 0 && E[2] === c * t)) return undefined; const m1 = nrm([-A[0], A[1]]), m2 = nrm([-E[0], E[1]]), b1 = nrm([A[2], A[1]]), b2 = nrm([E[2], E[1]]);
    return cntQ(r, l, `${form(r, "Compare the slopes and the y-intercepts. How many solutions are there?", "How many pairs solve both equations of this system?")}${AB(std(A[0], A[1], A[2]), std(E[0], E[1], E[2]))}`, k, wK(k, m1, m2, rf(b1), rf(b2)));
  }),
  retry((r, l) => {
    const k = int(r, 0, 2) as K, c = pick(r, OR), P: XY = [int(r, ...c.p[0]), int(r, ...c.p[1])], a = int(r, 1, 4), b = int(r, 1, 5), t = int(r, 2, 4), S = a * P[0] + b * P[1], q: XY = k === 1 ? [a * t, b * t + pick(r, [1, 2])] : [a * t, b * t], T0 = k === 0 ? t * S + z(r, 1, 5) : q[0] * P[0] + q[1] * P[1], ct = (n: number, i: 0 | 1) => `${n} ${n === 1 ? c.s[i] : c.n[i]}`, O = ["No prices fit both orders", "Only one pair of prices fits", "Many pairs of prices fit"]; if (a === b) return undefined;
    const why = [`Order 2 is ${t} times order 1, so it should cost ${t} ${X} $${S} = $${t * S}, not $${T0}.`, `Order 2 is not a multiple of order 1, so the two lines cross once: $${P[0]} for a ${c.s[0]} and $${P[1]} for a ${c.s[1]}.`, `Order 2 is ${t} times order 1, also in dollars. It says nothing new.`];
    return tq(l, `Order 1: ${ct(a, 0)} and ${ct(b, 1)} for $${S}. Order 2: ${ct(q[0], 0)} and ${ct(q[1], 1)} for $${T0}. ${form(r, "What do the two orders tell about the prices?", "What follows for the two prices?")}`, O[k], shuffled(r, [...O.filter((_, i) => i !== k).map((o): TCand => [o, k === 1 ? "Order 2 is not a multiple of order 1." : `Compare ${t} times order 1 with order 2.`]), [`A ${c.s[0]} and a ${c.s[1]} cost the same`, "The orders do not say this."]]), why[k]);
  }),
  retry((r, l) => {
    const k = int(r, 0, 2) as K, w: K[] = k === 0 ? [2, 1, 1] : k === 1 ? [0, 0, 2] : [0, 0, 1], mk = (t: K) => re(() => { const a = int(r, 1, 6), b = z(r, 1, 6), c = z(r, 1, 9), n = pick(r, [2, 3, -2, -1, 4]); if (a === abs(b) || gcd(a, abs(b)) > 1) return undefined; const E = t === 2 ? [a * n, b * n, c * n] : t === 0 ? [a * n, b * n, c * n + pick(r, [abs(n), 1, 3])] : pick(r, [[a * n, -b * n, c * n], [a * n, b * n + 1, c * n]]); return E[2] && E[1] ? { s: both(std(a, b, c), std(E[0], E[1], E[2])), t: t === 2 ? `The second equation is ${Z(n)} times the first one: infinitely many solutions.` : t === 0 ? `The left side is ${Z(n)} times the first one, the right side is not: no solution.` : "The numbers in front of x and y are no multiples of each other: one solution." } : undefined; }), a = mk(k), H0 = ["no solution", "exactly one solution", "infinitely many solutions"][k];
    return pickQ(r, l, form(r, `Which of these systems has ${H0}?`, `Do not solve the systems. Which one has ${H0}?`), a.s, w.map((x) => mk(x)).map((x): TCand => [x.s, x.t]), a.t);
  }),
  retry((r, l) => {
    const p = int(r, 2, 9), q = z(r, 2, 6), c = z(r, 1, 15), b = z(r, 1, 9), v = nrm([-p, q]), wh = half(r); if (gcd(p, abs(q)) > 1 && v[1] > 1) return undefined; const E = std(p, q, c);
    return fQ(r, l, `${wh ? form(r, "This system has exactly one solution for every k but one. Which k is it?", "For one k, this system does not have exactly one solution. Which k is it?") : form(r, "For which k are the two lines parallel?", "For which k do the lines have the same slope?")}\nA:${NB}${nb(`y = kx ${b < 0 ? M : "+"} ${abs(b)}`)}\nB:${NB}${E.t}`, v, [[[p, q], "Watch the sign when you bring x to the right side."], [[q, p], "The slope is turned over: divide by the number in front of y."], [[-q, p], "The slope is turned over: divide by the number in front of y."], [[p, 1], `Solve B for y first: divide by ${Z(q)}.`], [[-p, 1], `Solve B for y first: divide by ${Z(q)}.`], [[c, q], "That is the y-intercept of B."]], `B solved for y has the slope ${rf(v)}. With this k, the lines never cross once: they are parallel or the same.`);
  }),
  retry((r, l) => {
    const a = int(r, 1, 6), b = z(r, 1, 6), c = z(r, 1, 9), [s, t] = pick(r, [[2, 3], [2, 5], [3, 4], [3, 2], [4, 3], [2, -3], [3, -2], [1, 4], [1, -3]] as XY[]), A = std(a * s, b * s, c * s), e: XY = [a * t, c * t], by = b * t, f = ([x, y]: XY) => `a = ${Z(x)}, c = ${Z(y)}`, d = by - b * s; if (a === abs(b) || gcd(a, abs(b)) > 1) return undefined;
    const bad: [XY, string][] = [[[a * t, c * s], "The right side must be multiplied, too. This way the lines are parallel."], [[a * s + d, c * s + d], "Multiplying keeps the line, but adding the same number to each part does not."], [[-a * t, -c * t], `${Z(by)} is ${rf([t, s])} times ${Z(b * s)}. Watch the sign.`], [[a * s, c * t], "The number in front of x must be multiplied, too."], [[c * t, a * t], "a and c are switched."]];
    return pickQ(r, l, `${form(r, "For which a and c does this system have infinitely many solutions?", "A and B are the same line. What are a and c?")}\nA:${NB}${A.t}\nB:${NB}${nb(`ax ${by < 0 ? M : "+"} ${abs(by) === 1 ? "" : abs(by)}y = c`)}`, f(e), bad.filter(([v]) => v[0]).map(([v, w]): TCand => [f(v), w]), `From ${Z(b * s)} to ${Z(by)}, the factor is ${rf([t, s])}. The same factor gives ${Z(a * t)} and ${Z(c * t)}.`);
  }),
];

// ======================= 4.3.1 elimination =======================
/** an equation with tenths: 0.3x + 0.5y = 2.1 */
const d1 = (n: number) => { const t = abs(n), s = `${Math.floor(t / 10)}${t % 10 ? `.${t % 10}` : ""}`; return `${n < 0 ? M : ""}${s}`; };
const decE = (a: number, b: number, c: number): El => ({ ...std(a, b, c), t: nb(`${txt([T([a, 10], "x"), T([b, 10], "y")], true)} = ${d1(c)}`), say: (x, y) => { const v = a * x + b * y; return `${d1(a)} ${X} ${Zp(x)} ${b < 0 ? M : "+"} ${d1(abs(b))} ${X} ${Zp(y)} = ${d1(Math.round(v))}${v === c ? "" : `, not ${d1(c)}`}`; } });
const eli: Gen[] = [
  retry((r, l) => {
    const s = xy(r, 1, 7), p = int(r, 2, 8), q = z(r, 2, 7), k = int(r, 2, 8), c = p * s[0] - q * s[1], d = k * s[0] + q * s[1], w = p + k; if (!c || !d || p === k || !(c + d)) return undefined; const A = nb(`${p}x = ${txt([T(q, "y"), T(c)])}`), E = nb(`${txt([T(q, "y")])} = ${txt([T(d), T(-k, "x")])}`), a0 = e1(w, "x", c + d);
    return pickQ(r, l, `${form(r, "Bring x and y to the left side in A and B, then add. What is left?", "Write A and B as ax + by = c, and add them. Which equation do you get?")}\nA:${NB}${A}\nB:${NB}${E}`, a0, ([[e1(p - k || 1, "x", c + d), `In B, ${k}x comes to the left side with a plus sign.`], [e1(w, "x", c - d), "Add the numbers on the right side, too."], [e1(w, "x", d - c), `Watch the sign of ${Z(c)}.`], [e1(p - k || 1, "x", c - d), "Add both equations, do not subtract them."], [e1(p * k, "x", c + d), "Add the numbers in front of x, do not multiply them."]] as TCand[]).filter(([t]) => !sameE(t, a0)), `A is ${std(p, -q, c).t}, and B is ${std(k, q, d).t}. When you add them, y disappears.`);
  }),
  retry((r, l) => {
    const g = int(r, 2, 6), [m, n] = pick(r, [[2, 3], [3, 2], [3, 4], [4, 3], [2, 5], [5, 2], [3, 5]] as XY[]), a = g * m, b = g * n, s = xy(r, 1, 6), x = half(r), o1 = int(r, 2, 9), o2 = z(r, 2, 9), sg = half(r) ? 1 : -1, A = x ? std(a, o1, a * s[0] + o1 * s[1]) : std(o1, a, o1 * s[0] + a * s[1]), E = x ? std(sg * b, o2, sg * b * s[0] + o2 * s[1]) : std(o2, sg * b, o2 * s[0] + sg * b * s[1]), t = (i: number, j: number) => `A by ${i}, B by ${j}`; if (g === 1 || [a, b].some((v) => v > 30) || /= 0$/.test(A.t) || /= 0$/.test(E.t)) return undefined;
    return pickQ(r, l, `${form(r, `You want ${x ? "x" : "y"} to disappear. By which smallest whole numbers do you multiply?`, `Which smallest whole numbers make ${x ? "x" : "y"} disappear?`)}${AB(A, E)}`, t(n, m), [[t(m, n), `The numbers are switched: this gives ${a * m} and ${b * n} in front of ${x ? "x" : "y"}.`], [t(b, a), `This works, but the numbers are not the smallest ones. Use the least common multiple of ${a} and ${b}.`], [t(n, 1), `This gives ${a * n} and ${b} in front of ${x ? "x" : "y"}. They must be equal, apart from the sign.`], [t(1, m), `This gives ${a} and ${b * m} in front of ${x ? "x" : "y"}. They must be equal, apart from the sign.`]], `The least common multiple of ${a} and ${b} is ${a * n}: ${a} ${X} ${n} = ${a * n}, and ${b} ${X} ${m} = ${b * m}.`);
  }),
  retry((r, l) => {
    const s = xy(r, 1, 8), a = int(r, 1, 9), b = z(r, 1, 9), p = int(r, 1, 9), q = z(r, 1, 9), c = a * s[0] + b * s[1], d = p * s[0] + q * s[1]; if (a * q === b * p || !c || !d || a === abs(b) || p === abs(q) || abs(c) > 120 || abs(d) > 120) return undefined; const A = decE(a, b, c), E = decE(p, q, d);
    return pQ(r, l, `${form(r, "Multiply A and B by 10 first, then eliminate. What is the solution?", "Get rid of the decimals first. Which pair solves the system?")}${AB(A, E)}`, A, E, s, [], `Without decimals: ${std(a, b, c).t} and ${std(p, q, d).t}. This gives x = ${Z(s[0])} and y = ${Z(s[1])}.`);
  }),
  retry((r, l) => {
    const a = int(r, 2, 7), b = z(r, 2, 7), k = int(r, 2, 4), e = z(r, 2, 9), c = z(r, 2, 30), d = z(r, 2, 40), n = k * b - e; if (!n || abs(n) === 1) return undefined; const v = nrm([k * c - d, n]); if (v[1] < 2 || v[1] > 12 || !v[0] || abs(nv(v)) > 9) return undefined;
    return fQ(r, l, `${form(r, "Use elimination. Which fraction is y in the solution?", "What is y in the solution? It is a fraction.")}${AB(std(a, b, c), std(k * a, e, d))}`, v, [[[c - d, n], `Multiply the right side of A by ${k}, too.`], [[k * c - d, k * b + e], `Subtract the numbers in front of y: ${Z(k * b)} ${M} ${Zp(e)} = ${Z(n)}.`], [[k * c + d, n], "Subtract the right sides, too."], [[n, k * c - d], "The fraction is turned over: divide by the number in front of y."], [[k * c - d, b - e || 1], `Multiply ${Z(b)}y by ${k}, too.`]], `${k} times A minus B: ${nb(`${txt([T(n, "y")])} = ${Z(k * c - d)}`)}, so y = ${rf(v)}.`);
  }),
  retry((r, l) => {
    const x = z(r, 2, 14), y = z(r, 2, 14), w = z(r, 2, 14), i = int(r, 0, 3), S = x + y + w, v = [x, y, w, S][i], a = x + y, b = y + w, c = x + w; if (new Set([x, y, w]).size < 3 || !a || !b || !c || !S) return undefined; const op = [b, c, a, 0][i], n = i < 3 ? "xyz"[i] : "x + y + z";
    return iQ(r, l, `${form(r, `Add all three equations first. What is ${n}?`, `What is ${n}? Start with the sum of A, B and C.`)}\nA:${NB}${nb(`x + y = ${Z(a)}`)}\nB:${NB}${nb(`y + z = ${Z(b)}`)}\nC:${NB}${nb(`x + z = ${Z(c)}`)}`, v, [[2 * S, "In the sum, each letter stands twice. Take half of it."], i < 3 ? [S, "That is x + y + z. Subtract the two other letters."] : [x + y - w, "Add all three equations, do not subtract one."], i < 3 ? [2 * S - op, "In the sum, each letter stands twice. Take half of it first."] : [a + b, "Add all three equations, then take half."], i < 3 ? [op, `That is the sum of the two other letters.`] : [a, "That is only x + y."]], `The sum is 2x + 2y + 2z = ${Z(2 * S)}, so x + y + z = ${Z(S)}${i < 3 ? `. Then ${n} = ${Z(S)} ${M} ${Zp(op)} = ${Z(v)}` : ""}.`);
  }),
  retry((r, l) => {
    const a = int(r, 2, 6), b = z(r, 2, 6), k = int(r, 2, 4), e = z(r, 2, 9), s = xy(r, 1, 6), c = a * s[0] + b * s[1], d = k * a * s[0] + e * s[1], n = k * b - e, i = int(r, 0, 3); if (abs(n) < 2 || !c || !d || a === abs(b)) return undefined;
    const c1 = i === 0 ? c : k * c, n2 = i === 1 ? k * b + e : n, rh = c1 - d, y0 = rh / n2, y = i === 2 ? rh - n2 : y0, x0 = i === 3 ? (c + b * y) / a : (c - b * y) / a; if (!rh || abs(n2) < 2 || !isI(y0) || !isI(x0) || !y || (i === 2 && y === y0) || (i === 3 && !y) || !x0 && i === 3) return undefined; const O = [1, 2, 3, 4].map((j) => `Line${NB}${j}`);
    const L = [std(k * a, k * b, c1).t, e1(n2, "y", rh), nb(`y = ${Z(y)}`), nb(`x = ${Z(x0)}`)], fix = [`Multiply the right side of A by ${k}, too: ${k} ${X} ${Zp(c)} = ${Z(k * c)}.`, `Subtract the numbers in front of y: ${Z(k * b)} ${M} ${Zp(e)} = ${Z(n)}.`, `Divide by ${Z(n2)}: y = ${Z(y0)}.`, `In A, ${nb(`${txt([T(a, "x")])}${pr(i1(b), y, false)} = ${Z(c)}`)} gives x = ${Z((c - b * y) / a)}.`.replace(/x = −?\d+\.\d+/, "another x")];
    const ok = [`Line 1 is ${k} times A. It is right.`, "Line 2 is line 1 minus B. It follows from line 1.", "Line 3 follows from line 2.", "Line 4 follows from line 3 and A."]; return tq(l, `${form(r, "Which line has the first mistake?", "One step is wrong. In which line is it?")}${AB(std(a, b, c), std(k * a, e, d))}${lines([`${k}A: ${L[0]}`, `${k}A ${M} B: ${L[1]}`, L[2], L[3]])}`, O[i], shuffled(r, O.flatMap((o, j): TCand[] => (j === i ? [] : [[o, j < i ? ok[j] : `This line only goes on with the mistake from line ${i + 1}.`]]))), fix[i]);
  }),
];

// ======================= 4.3.2 any method: word problems (Metric and US) =======================
const LI = () => u("liters", "gallons"), KM = () => u("kilometers", "miles"), KG = () => u("kilograms", "pounds");
/** a 20% drink, an 80% drink */
const an = (n: number) => (n === 8 || n === 11 || n === 18 || (n >= 80 && n < 90) ? "an" : "a");
const MX: { w: (x: string, y: string, n: string, p: number, q: number, t: number) => string; U: () => string; ask: (p: number) => string }[] = [
  { w: (x, y, n, p, q, t) => `A drink maker mixes ${x} of ${an(p)} ${p}% juice drink with ${y} of ${an(q)} ${q}% juice drink. The result is ${n} of ${an(t)} ${t}% juice drink.`, U: LI, ask: (p) => `of the ${p}% drink` },
  { w: (x, y, n, p, q, t) => `A foundry melts ${x} of metal with ${p}% copper together with ${y} of metal with ${q}% copper. The result is ${n} of metal with ${t}% copper.`, U: KG, ask: (p) => `of the ${p}% metal` },
  { w: (x, y, n, p, q, t) => `A lab mixes ${x} of ${p}% salt water with ${y} of ${q}% salt water. The result is ${n} of ${t}% salt water.`, U: LI, ask: (p) => `of the ${p}% salt water` },
];
const pc = (p: number) => (p % 10 ? `0.${p < 10 ? "0" : ""}${p}` : p === 100 ? "1" : `0.${p / 10}`), dN = (n: number) => { const c = Math.round(n * 100), f = c % 100; return `${cm(Math.floor(c / 100))}${f ? `.${f % 10 ? String(f).padStart(2, "0") : f / 10}` : ""}`; };
const mx = (r: Rnd) => re(() => { const p = int(r, 1, 9) * 5, q = int(r, 4, 18) * 5, x = int(r, 2, 12) * 5, y = int(r, 2, 12) * 5, n = x + y, t = (p * x + q * y) / n; return p < q - 10 && x !== y && isI(t) && t !== (p + q) / 2 ? { p, q, x, y, n, t } : undefined; });
const FX: ((F: string, a: number, b: number) => string)[] = [
  (F, a, b) => `A start-up pays ${F} for a mold and $${a} to make each phone case. It sells each case for $${b}. How many cases must it sell to get its costs back?`,
  (F, a, b) => `A band pays ${F} for a studio and $${a} for each record it has pressed. It sells each record for $${b}. How many records pay for all costs?`,
  (F, a, b) => `A baker rents a stand for ${F}. Each cake costs $${a} to make and sells for $${b}. How many cakes must be sold to cover all costs?`];
const VH: { t: (D0: number, a: number, b: number) => string; q: [string, string]; w: string; v: () => XY; c: () => XY }[] = [
  { t: (D0, a, b) => `A ferry goes ${D0} ${KM()} down a river in ${a} hours. The way back takes ${b} hours.`, q: ["How fast is the ferry in still water", "How fast does the river flow"], w: "current", v: () => u([14, 40], [9, 25]), c: () => [2, 8] },
  { t: (D0, a, b) => `A small plane flies ${cm(D0)} ${KM()} with the wind in ${a} hours. Against the wind, the way back takes ${b} hours.`, q: ["How fast is the plane without wind", "How fast is the wind"], w: "wind", v: () => u([180, 420], [110, 260]), c: () => u([20, 60], [10, 40]) },
];
const LT: { t: (v: number, h: number, w: number) => string; q: string; v: () => XY; w: () => XY }[] = [
  { t: (v, h, w) => `A truck leaves a depot at ${v} ${KM()} an hour. ${h === 1 ? "One hour" : `${h} hours`} later, a van follows it at ${w} ${KM()} an hour.`, q: "How many hours does the van need to catch up?", v: () => u([50, 80], [35, 55]), w: () => u([90, 120], [56, 75]) },
  { t: (v, h, w) => `A cyclist starts a tour at ${v} ${KM()} an hour. ${h === 1 ? "One hour" : `${h} hours`} later, a friend follows by scooter at ${w} ${KM()} an hour.`, q: "How many hours does the friend need to catch up?", v: () => u([15, 24], [9, 14]), w: () => u([30, 45], [18, 28]) },
];
const PO: { t: (S: number, p: number, q: number, N: number) => string; n: [string, string] }[] = [
  { t: (S, p, q, N) => `Last year, a sports club had ${cm(S)} members. This year, the number of women rose by ${p}%, and the number of men fell by ${q}%. Now there are ${cm(N)} members.`, n: ["women", "men"] },
  { t: (S, p, q, N) => `Last year, a shop sold ${cm(S)} bikes. This year, it sold ${p}% more e-bikes and ${q}% fewer other bikes. This made ${cm(N)} bikes.`, n: ["e-bikes", "other bikes"] }];
const anw: Gen[] = [
  retry((r, l) => {
    const m = mx(r), c = pick(r, MX), U = c.U(), a = nb(`x + y = ${m.n}`), S = (m.p * m.x + m.q * m.y) / 100, e = (p: number, q: number, s: number) => nb(`${pc(p)}x + ${pc(q)}y = ${dN(s)}`), A = (x: string, y: string) => `${x} and ${y}`;
    return pickQ(r, l, `${c.w(`x ${U}`, `y ${U}`, `${m.n} ${U}`, m.p, m.q, m.t)} ${form(r, "Which system fits?", "Which two equations describe this?")}`, A(a, e(m.p, m.q, S)), [[A(a, e(m.p, m.q, m.t / 100)), `The right side must be ${m.t}% of all ${m.n} ${U}, not only ${pc(m.t)}.`], [A(a, e(m.q, m.p, S)), `x belongs to ${m.p}%, and y to ${m.q}%.`], [A(nb(`x + y = ${dN(S)}`), e(m.p, m.q, m.n)), `${m.n} ${U} is the whole amount, x + y.`], [A(a, nb(`${pc(m.p)}x ${M} ${pc(m.q)}y = ${dN(S)}`)), "Both amounts come together, so add them."]], `All together there are ${m.n} ${U}. ${m.t}% of them is ${pc(m.t)} ${X} ${m.n} = ${dN(S)}.`);
  }),
  retry((r, l) => { const a = int(r, 2, 14), b = a + int(r, 3, 18), n = int(r, 12, 95) * 5, F = n * (b - a), i = int(r, 0, 2); return nu(r, l, FX[i](usd(F), a, b), n, [[F / b, `Each one also costs $${a}. Only $${b - a} of the price are left for the ${usd(F)}.`], [F / (a + b), `Subtract the costs from the price: $${b} ${M} $${a} = $${b - a}.`], [F / a, `Divide by what is left of each price, $${b - a}.`], [b - a, "That is what each one brings after its own costs."], [2 * n, "That would be the number for costs twice as high."], [n / 2, "Half of them pay only half of the costs."]], `Costs: ${nb(`y = ${cm(F)} + ${a}x`)}. Income: ${nb(`y = ${b}x`)}. They are equal for ${nb(`${b - a}x = ${cm(F)}`)}, so x = ${n}.`); }),
  retry((r, l) => {
    const m = mx(r), c = pick(r, MX), U = c.U(), a = half(r), v = a ? m.x : m.y; return nu(r, l, `${c.w(`some ${U}`, `some ${U}`, `${m.n} ${U}`, m.p, m.q, m.t)} ${form(r, `How many ${U} ${c.ask(a ? m.p : m.q)} are used?`, `How many ${U} ${c.ask(a ? m.p : m.q)} does it take?`)}`, v, [[a ? m.y : m.x, `That is the amount ${c.ask(a ? m.q : m.p)}.`], [m.n / 2, `Equal amounts would give ${dN((m.p + m.q) / 2)}%.`], [(m.n * m.t) / 100, `That is ${m.t}% of ${m.n}: the amount of the pure part in the result.`], [(m.n * (a ? m.p : m.q)) / (m.p + m.q), "Do not split the amount in the ratio of the percentages."]], `With x and y: ${nb(`x + y = ${m.n}`)} and ${nb(`${pc(m.p)}x + ${pc(m.q)}y = ${dN((m.t * m.n) / 100)}`)}. This gives x = ${m.x} and y = ${m.y}.`);
  }),
  retry((r, l) => {
    const c = pick(r, VH), v = int(r, ...c.v()), w = int(r, ...c.c()), a = int(r, 2, 6), b = (a * (v + w)) / (v - w), D0 = a * (v + w), i = half(r) ? 0 : 1, x = [v, w][i]; if (!isI(b) || b > 12 || w * 2 > v) return undefined; const U = KM();
    return nu(r, l, `${c.t(D0, a, b)} ${c.q[i]}, in ${U} an hour?`, x, [[v + w, `That is the speed with the ${c.w}.`], [v - w, `That is the speed against the ${c.w}.`], [[w, v][i], i ? `That is the speed without ${c.w}.` : `That is the speed of the ${c.w}.`], [2 * x, `Divide by 2 at the end: the ${c.w} counts once in each direction.`]], `With the ${c.w}: ${cm(D0)} ${D} ${a} = ${v + w}. Against it: ${cm(D0)} ${D} ${b} = ${v - w}. So x + y = ${v + w} and x ${M} y = ${v - w}: x = ${v} and y = ${w}.`);
  }),
  retry((r, l) => {
    const c = pick(r, LT), v = int(r, ...c.v()), w = int(r, ...c.w()), h = int(r, 1, 4), t = (v * h) / (w - v); if (!isI(t) || t < 2 || t > 14 || t === h) return undefined; const U = KM();
    return nu(r, l, `${c.t(v, h, w)} ${c.q}`, t, [[t + h, `That is the time of the first one, who left ${h} ${h === 1 ? "hour" : "hours"} earlier.`], [h, "That is only the head start."], [Math.round(v * h / w) || 1, `Divide the head start by the difference of the speeds, ${w - v}.`], [w - v, `That is how many ${U} the gap gets smaller each hour.`], [t - 1, `After ${t - 1} ${t === 2 ? "hour" : "hours"}, the gap is still ${v * h - (t - 1) * (w - v)} ${U}.`]], `The head start is ${v} ${X} ${h} = ${v * h} ${U}. The gap gets smaller by ${w} ${M} ${v} = ${w - v} ${U} an hour: ${v * h} ${D} ${w - v} = ${t}.`);
  }),
  retry((r, l) => {
    const c = pick(r, PO), x = int(r, 4, 40) * 20, y = int(r, 4, 40) * 20, p = int(r, 1, 8) * 5, q = int(r, 1, 6) * 5, x1 = x + (x * p) / 100, y1 = y - (y * q) / 100, N = x1 + y1, now = half(r), i = half(r) ? 0 : 1, v = now ? [x1, y1][i] : [x, y][i]; if (x === y || p === q || N === x + y || x1 === y1) return undefined; const ask = now ? form(r, `How many ${c.n[i]} is it this year?`, `What is the number of ${c.n[i]} this year?`) : form(r, `How many ${c.n[i]} was it last year?`, `What was the number of ${c.n[i]} last year?`);
    return nu(r, l, `${c.t(x + y, p, q, N)} ${ask}`, v, [[now ? [x, y][i] : [x1, y1][i], `That is the number ${now ? "last" : "this"} year.`], [now ? [y1, x1][i] : [y, x][i], `That is the number of ${c.n[1 - i]}.`], [(x + y) / 2, "The two groups are not equal."], [now ? [y, x][i] : [y1, x1][i], `That is the number of ${c.n[1 - i]} ${now ? "last" : "this"} year.`]], `Last year: ${nb(`x + y = ${cm(x + y)}`)}. This year: ${nb(`1.${String(p).padStart(2, "0").replace(/0$/, "")}x + 0.${String(100 - q).replace(/0$/, "")}y = ${cm(N)}`)}. So x = ${cm(x)} and y = ${cm(y)}${now ? `. This year, the numbers are ${cm(x1)} and ${cm(y1)}` : ""}.`);
  }),
];

// ======================= 4.3.3 elimination: word problems (Metric and US) =======================
const MC: { t: (a: number, b: number, S: number, c: number, d: number, V: number) => string; q: (n: string) => string; p: XY }[] = [
  { t: (a, b, S, c, d, V) => `If printer A runs for ${a} hours and printer B for ${b} hours, they print ${cm(S)} posters. With ${c} hours of A and ${d} hours of B, it is ${cm(V)}.`, q: (n) => `How many posters does printer ${n} print in an hour?`, p: [30, 95] },
  { t: (a, b, S, c, d, V) => `Robot A works for ${a} hours and robot B for ${b} hours: they pack ${cm(S)} boxes. In ${c} hours of A and ${d} hours of B, they pack ${cm(V)}.`, q: (n) => `How many boxes does robot ${n} pack in an hour?`, p: [40, 120] }];
const FO: { n: [string, string]; s: [string, string]; p: [XY, XY] }[] = [{ n: ["eggs", "slices of bread"], s: ["egg", "slice of bread"], p: [[70, 90], [95, 130]] }, { n: ["bananas", "yogurts"], s: ["banana", "yogurt"], p: [[95, 120], [130, 180]] }, { n: ["pancakes", "sausages"], s: ["pancake", "sausage"], p: [[110, 150], [160, 240]] }];
const OD = [{ n: ["pizzas", "salads"], s: ["pizza", "salad"], p: [[11, 18], [6, 10]] }, { n: ["adult tickets", "child tickets"], s: ["adult ticket", "child ticket"], p: [[12, 25], [5, 11]] }, { n: ["large plants", "small plants"], s: ["large plant", "small plant"], p: [[14, 30], [3, 12]] }] as { n: [string, string]; s: [string, string]; p: [XY, XY] }[];
const QZS = [["A quiz has", "questions, and you answer all of them. A right answer gives", "points, and a wrong one takes away", "right answers do you have"], ["A game has", "rounds. Each win gives", "points, and each loss takes away", "rounds do you win"]];
const WT: { n: [string, string]; s: [string, string]; p: () => [XY, XY] }[] = [{ n: ["large crates", "small crates"], s: ["large crate", "small crate"], p: () => u([[21, 48], [6, 19]], [[45, 95], [13, 40]]) }, { n: ["steel beams", "wooden beams"], s: ["steel beam", "wooden beam"], p: () => u([[52, 98], [12, 45]], [[110, 210], [25, 95]]) }];
const cnt = (c: { n: [string, string]; s: [string, string] }, a: number, b: number) => `${a} ${a === 1 ? c.s[0] : c.n[0]} and ${b} ${b === 1 ? c.s[1] : c.n[1]}`;
const elw: Gen[] = [
  retry((r, l) => {
    const c = pick(r, MC), x = int(r, ...c.p), y = int(r, ...c.p), a = int(r, 2, 7), b = int(r, 3, 8), d = int(r, 1, b - 1), first = half(r), S = first ? a * x + b * y : b * x + a * y, V = first ? a * x + d * y : d * x + a * y, k = half(r), v = k ? x : y; if (x === y || b - d < 2) return undefined;
    return nu(r, l, `${first ? c.t(a, b, S, a, d, V) : c.t(b, a, S, d, a, V)} ${c.q(k ? "A" : "B")}`, v, [[k ? y : x, `That is the number for ${k ? "B" : "A"}.`], [S - V, `That is the number for ${b - d} hours of ${first ? "B" : "A"}.`], [(S + V) / (b + d), `Subtract the two facts, so that ${first ? "A" : "B"} disappears.`], [v + 10, "Test it with both facts: it is 10 too many."], [v - 10, "Test it with both facts: it is 10 too few."]], `Subtract: ${b - d} hours of ${first ? "B" : "A"} bring ${cm(S)} ${M} ${cm(V)} = ${S - V}, so one hour brings ${first ? y : x}. For ${first ? "A" : "B"} it is then ${first ? x : y}.`);
  }),
  retry((r, l) => {
    const c = pick(r, OD), x = int(r, ...c.p[0]), y = int(r, ...c.p[1]), a = int(r, 1, 4), b = int(r, 2, 6), k = int(r, 2, 4), d = int(r, 1, k * b - 2), n = k * b - d, S = a * x + b * y, V = k * a * x + d * y, o = (i: 0 | 1, m: number, p: number) => `${m} ${m === 1 ? c.s[i] : c.n[i]} ${m === 1 ? "costs" : "cost"} $${p}`; if (n < 2) return undefined;
    const bad: TCand[] = [[o(1, k * b + d, k * S - V), `Subtract the numbers of ${c.n[1]}: ${k * b} ${M} ${d} = ${n}.`], [o(0, n, n * y), `The ${c.n[0]} are equal in both, so they disappear.`], [o(1, n, k * S + V), "Subtract the prices, too."], [o(1, n, abs(V - S)), `Take ${k} times the price of order A first.`]];
    return pickQ(r, l, `Order A: ${cnt(c, a, b)} for $${S}. Order B: ${cnt(c, k * a, d)} for $${V}. ${form(r, `You take ${k} times order A and subtract order B. What do you learn?`, `What does ${k} times order A minus order B tell you?`)}`, o(1, n, n * y), bad, `${k} times order A is ${cnt(c, k * a, k * b)} for $${k * S}. Minus order B: $${k * S} ${M} $${V} = $${n * y}.`);
  }),
  retry((r, l) => {
    const c = pick(r, FO), x = int(r, c.p[0][0] / 5, c.p[0][1] / 5) * 5, y = int(r, c.p[1][0] / 5, c.p[1][1] / 5) * 5, a = int(r, 1, 3), b = int(r, 1, 4), k = int(r, 2, 3), d = int(r, 1, 7), n = k * b - d, S = a * x + b * y, V = k * a * x + d * y, i = half(r) ? 0 : 1, v = [x, y][i]; if (abs(n) < 2 || x === y) return undefined;
    return nu(r, l, `${cnt(c, a, b)} have ${cm(S)} calories together. ${cnt(c, k * a, d)} have ${cm(V)}. ${form(r, `How many calories does one ${c.s[i]} have?`, `How many calories are in one ${c.s[i]}?`)}`, v, [[[y, x][i], `That is the number for one ${c.s[1 - i]}.`], [abs(k * S - V), `That is the number for ${abs(n)} ${c.n[1]}.`], [abs(V - S) / abs(d - b || 1), `The numbers of ${c.n[0]} are not equal yet. Multiply the first fact by ${k}.`], [(S + V) / (a + b + k * a + d), "That is the mean of all pieces together."], [v + 10, "Test it with both facts: it is 10 too many."], [v - 10, "Test it with both facts: it is 10 too few."]], `${k} times the first fact is ${cnt(c, k * a, k * b)} with ${cm(k * S)} calories. Compare it with the second one: ${abs(n)} ${c.n[1]} have ${cm(abs(k * S - V))}, so one has ${y}. Then one ${c.s[0]} has ${x}.`);
  }),
  retry((r, l) => {
    const c = pick(r, QZS), p = int(r, 3, 9), q = int(r, 1, 4), x = int(r, 11, 45), y = int(r, 3, 24), n = x + y, S = p * x - q * y; if (x === y || p === q || S < 20) return undefined;
    return nu(r, l, `${c[0]} ${n} ${c[1]} ${p} ${c[2]} ${q}. You get ${S} points in all. How many ${c[3]}?`, x, [[y, "That is the number of the others, which take points away."], [S / p, `The others take ${q * y} points away. So more of them are needed.`], [(S - q * n) / (p + q), `Watch the sign of the ${q}.`], [(S + q * n) / p, `Without the minus points, each one makes a difference of ${p} + ${q} = ${p + q} points.`], [(S - q * n) / (p - q), `The minus points are subtracted: use ${nb(`${p}x ${M} ${q === 1 ? "" : q}y = ${S}`)}.`]], `${nb(`x + y = ${n}`)} and ${nb(`${p}x ${M} ${q === 1 ? "" : q}y = ${S}`)}. ${q === 1 ? "Add both" : `Add ${q} times the first one`}: ${nb(`${p + q}x = ${S + q * n}`)}, so x = ${x}.`);
  }),
  retry((r, l) => {
    const c = pick(r, WT), P0 = c.p(), x = int(r, ...P0[0]), y = int(r, ...P0[1]), [a, b, p, q] = [int(r, 2, 6), int(r, 2, 7), int(r, 2, 7), int(r, 2, 7)], S = a * x + b * y, V = p * x + q * y, e = int(r, 1, 3), f = int(r, 1, 5), v = e * x + f * y; if (a * q === b * p || a % p === 0 || p % a === 0 || b % q === 0 || q % b === 0 || (e === a && f === b) || (e === p && f === q)) return undefined; const U = KG();
    return nu(r, l, `${cnt(c, a, b)} weigh ${cm(S)} ${U}. ${cnt(c, p, q)} weigh ${cm(V)} ${U}. ${form(r, `How many ${U} do ${cnt(c, e, f)} weigh?`, `What is the weight of ${cnt(c, e, f)}, in ${U}?`)}`.replace(/^(.)/, (t) => t.toUpperCase()), v, [[f * x + e * y, "The two numbers are switched."], [x + y, `That is the weight of ${cnt(c, 1, 1)}.`], [abs(S - V), "That is only the difference of the two weights."], [e * x, `The ${f === 1 ? c.s[1] : c.n[1]} ${f === 1 ? "is" : "are"} left out.`], [((S + V) / (a + b + p + q)) * (e + f), `The ${c.n[0]} and the ${c.n[1]} do not weigh the same.`]], `Solve ${nb(`${a}x + ${b}y = ${cm(S)}`)} and ${nb(`${p}x + ${q}y = ${cm(V)}`)}. One ${c.s[0]} weighs ${x} ${U}, and one ${c.s[1]} weighs ${y} ${U}: ${e} ${X} ${x} + ${f} ${X} ${y} = ${cm(v)}.`);
  }),
  retry((r, l) => {
    const h = int(r, 3, 12), g = u(10, 5), x = int(r, 4, 24) * g, y = int(r, 4, 24) * g, [a, b, c, d] = [int(r, 2, 6), int(r, 2, 6), int(r, 2, 6), int(r, 2, 6)], S = a * x + b * y, V = c * x + d * y, T0 = h * (x + y); if (x === y || a * d === b * c || (a === c && b === d)) return undefined; const U = LI();
    return nu(r, l, `Pump A runs for ${a} hours and pump B for ${b} hours: they move ${cm(S)} ${U}. With ${c} hours of A and ${d} hours of B, it is ${cm(V)} ${U}. ${form(r, `How many hours do both pumps together need for ${cm(T0)} ${U}?`, `Both pumps run at the same time. How many hours do they need for ${cm(T0)} ${U}?`)}`, h, [[T0 / x, "That is the time for pump A alone."], [T0 / y, "That is the time for pump B alone."], [2 * h, "Both pumps run at the same time, so add their rates."], [a + b, "Work out how much each pump moves in an hour."], [h + 2, `In ${h + 2} hours, they move ${cm((h + 2) * (x + y))} ${U}.`], [h - 1, `In ${h - 1} hours, they move only ${cm((h - 1) * (x + y))} ${U}.`]], `Solve ${nb(`${a}x + ${b}y = ${cm(S)}`)} and ${nb(`${c}x + ${d}y = ${cm(V)}`)}. In an hour, pump A moves ${x} ${U}, and pump B ${y} ${U}. Together: ${cm(T0)} ${D} ${x + y} = ${h}.`);
  }),
];

// ======================= 4.3.4 any method =======================
/** p(x + g) + q(y + h) = c */
const par2 = (p: number, g: number, q: number, h: number, c: number): El => { const f = (x: number, y: number) => p * (x + g) + q * (y + h); return { t: nb(`${txt([B(p, [1, "x"], [g, ""]), h ? B(q, [1, "y"], [h, ""]) : T(q, "y")])} = ${Z(c)}`), ok: (x, y) => abs(f(x, y) - c) < 1e-9, say: (x, y) => `${pr(i1(p), x + g, true)}${pr(i1(q), y + h, false)} = ${Z(f(x, y))}${abs(f(x, y) - c) < 1e-9 ? "" : `, not ${Z(c)}`}` }; };
const LTR: [string, string][] = [["a", "b"], ["p", "q"], ["m", "n"]];
const any: Gen[] = [
  retry((r, l) => {
    const s = xy(r, 1, 9), a = int(r, 2, 7), b = z(r, 1, 7), m = z(r, 1, 6), n = s[1] - m * s[0], c = a * s[0] + b * s[1], k = int(r, 0, 2), A = std(a, b, c), E = slo(m, n), [f, v] = [["xy", s[0] * s[1]], [`x ${M} y`, s[0] - s[1]], ["x + y", s[0] + s[1]]][k] as [string, number]; if (!c || !n || !(a + b * m) || a === abs(b)) return undefined;
    return iQ(r, l, `${form(r, `Solve the system with any method. What is ${f}?`, `(x, y) is the solution. What is the value of ${f}?`)}${AB(A, E)}`, v, [[s[0], `That is only x. Work out ${f}.`], [s[1], `That is only y. Work out ${f}.`], [k ? (k === 1 ? s[0] + s[1] : s[0] - s[1]) : s[0] + s[1], k === 1 ? "That is x + y." : k === 2 ? `That is x ${M} y.` : "That is x + y. Here x and y stand side by side: multiply."], [-v, "Watch the signs of x and y."]], `The solution is ${pt(s)}: ${k ? `${Z(s[0])} ${k === 1 ? M : "+"} ${Zp(s[1])}` : `${Z(s[0])} ${X} ${Zp(s[1])}`} = ${Z(v)}.`);
  }),
  retry((r, l) => {
    const p = xy(r, 1, 5), q = xy(r, 1, 5), a = z(r, 1, 6), b = z(r, 1, 6), D0 = p[0] * q[1] - p[1] * q[0], c = a * p[0] + b * p[1]; if (!D0 || c !== a * q[0] + b * q[1] || !c || a === b || p[0] === q[0]) return undefined; const t = (x: number, y: number) => `a = ${Z(x)}, b = ${Z(y)}`, W = (x: number, y: number) => { const f = [p, q].find(([u0, w]) => x * u0 + y * w !== c)!; return `For ${pt(f)}, this gives ${pr(i1(x), f[0], true)}${pr(i1(y), f[1], false)} = ${Z(x * f[0] + y * f[1])}, not ${Z(c)}.`; };
    const o: XY[] = ([[b, a], [-a, b], [a, -b], [a + 1, b], [a, b + 1], [a - 1, b], [-a, -b]] as XY[]).filter(([x, y]) => x && y && [p, q].some(([u0, w]) => x * u0 + y * w !== c));
    return pickQ(r, l, form(r, `The line ${nb(`ax + by = ${Z(c)}`)} goes through ${pt(p)} and ${pt(q)}. What are a and b?`, `${pt(p)} and ${pt(q)} are on the line ${nb(`ax + by = ${Z(c)}`)}. Find a and b.`), t(a, b), o.map(([x, y]): TCand => [t(x, y), W(x, y)]), `Each point gives an equation with a and b: ${pr(i1(a), p[0], true)}${pr(i1(b), p[1], false)} = ${Z(c)}, and ${pr(i1(a), q[0], true)}${pr(i1(b), q[1], false)} = ${Z(c)}.`);
  }),
  retry((r, l) => {
    const s = xy(r, 1, 7), p = int(r, 2, 5), g = z(r, 1, 6), q = z(r, 2, 5), h = z(r, 1, 6), a = int(r, 2, 7), b = z(r, 1, 7), c = p * (s[0] + g) + q * (s[1] + h), d = a * s[0] + b * s[1]; if (!c || !d || p * b === q * a || a === abs(b)) return undefined; const A = par2(p, g, q, h, c), E = std(a, b, d), k = c - p * g - q * h; if (!k) return undefined;
    return pQ(r, l, `${form(r, "Get rid of the parentheses, then solve. Which pair is right?", "Bring A to the form of B first. What is the solution?")}${AB(A, E)}`, A, E, s, [], `Without parentheses, A is ${std(p, q, k).t}. Together with B, this gives x = ${Z(s[0])} and y = ${Z(s[1])}.`);
  }),
  retry((r, l) => {
    const p = int(r, 2, 9), q = int(r, 2, 9), t = z(r, 2, 9), a = int(r, 1, 5), b = z(r, 1, 5), S = t * (a * p + b * q), i = half(r) ? 0 : 1, v = t * [p, q][i]; if (p === q || !S || gcd(p, q) > 1) return undefined;
    return iQ(r, l, `${form(r, `What is ${"xy"[i]} in the solution of this system?`, `Solve the system. Which number is ${"xy"[i]}?`)}\nA:${NB}${nb(`x/${p} = y/${q}`)}\nB:${NB}${std(a, b, S).t}`, v, [[t * [q, p][i], `That is ${"yx"[i]}.`], [t, "That is the value of both fractions in A."], [S / (a * q + b * p) * [q, p][i], "The two denominators are switched."], [S / (a + b || 1), "x and y are not equal: they have the ratio of the denominators."]], `With k for both fractions, x = ${p}k and y = ${q}k. In B: ${nb(`${txt([T(a * p, "k"), T(b * q, "k")])} = ${Z(S)}`)}, so k = ${Z(t)}, and ${"xy"[i]} = ${Z(v)}.`);
  }),
  retry((r, l) => {
    const [a, b] = pick(r, LTR), k = int(r, 0, 3), m = int(r, 2, 6), sys = (x: string, y: string) => `\nA:${NB}${nb(x)}\nB:${NB}${nb(y)}`;
    const Q0: [string, string, string, TCand[], string][] = [
      [`x + y = ${a}`, `x ${M} y = ${b}`, half(r) ? "x" : "y", [], ""],
      [`x + ${m}y = ${a}`, `x ${M} y = ${b}`, "y", [[`(${a} + ${b})/${m + 1}`, "Subtract the right sides, too."], [`(${a} ${M} ${b})/${m - 1 || 3}`, `Subtract B from A: ${m}y ${M} (${M}y) is ${m + 1}y.`], [`(${b} ${M} ${a})/${m + 1}`, "Watch the order: A minus B on both sides."], [`${a} ${M} ${b}`, `Divide by ${m + 1} at the end.`]], `Subtract B from A: ${nb(`${m + 1}y = ${a} ${M} ${b}`)}. Divide by ${m + 1}.`],
      [`${a}x + y = ${m}`, `y = ${b}x`, "x", [[`${m}/(${a} ${M} ${b})`, `In A, ${b}x is added to ${a}x.`], [`${m}/${a}${b}`, `Take x out: ${a}x + ${b}x = (${a} + ${b})x.`], [`(${a} + ${b})/${m}`, "The fraction is turned over."], [`${m} ${M} ${a} ${M} ${b}`, `Divide by the number in front of x, do not subtract.`]], `Put B into A: ${nb(`${a}x + ${b}x = ${m}`)}, so ${nb(`(${a} + ${b})x = ${m}`)}.`],
      [`y = ${a}x + ${m}`, `y = ${b}x`, "x", [[`${m}/(${a} ${M} ${b})`, `Subtract ${a}x on both sides: ${b}x ${M} ${a}x = ${m}.`], [`${m}/(${a} + ${b})`, `Subtract ${a}x on both sides, do not add it.`], [`(${b} ${M} ${a})/${m}`, "The fraction is turned over."], [`${m}/${a}${b}`, `Take x out: ${b}x ${M} ${a}x = (${b} ${M} ${a})x.`]], `Set both equal: ${nb(`${b}x = ${a}x + ${m}`)}, so ${nb(`(${b} ${M} ${a})x = ${m}`)}.`]];
    const [A, E, v, bad, w] = Q0[k], isX = v === "x", ans = [`(${a} ${isX ? "+" : M} ${b})/2`, `(${a} ${M} ${b})/${m + 1}`, `${m}/(${a} + ${b})`, `${m}/(${b} ${M} ${a})`][k], c0: TCand[] = [[`(${a} ${isX ? M : "+"} ${b})/2`, `That is ${isX ? "y" : "x"}.`], [`${a} ${isX ? "+" : M} ${b}`, "Divide by 2 at the end."], [`(${b} ${M} ${a})/2`, "Watch the order of the letters."], [`${a}${b}/2`, "Add or subtract the right sides, do not multiply them."]], why = k ? w : `${isX ? "Add A and B" : "Subtract B from A"}: ${nb(`2${v} = ${a} ${isX ? "+" : M} ${b}`)}. Divide by 2.`;
    return wq(r, l, `${form(r, `Solve this system for x and y. ${a} and ${b} stand for numbers. What is ${v}?`, `The letters ${a} and ${b} are numbers. What is ${v} in the solution?`)}${sys(A, E)}`, nb(ans), (k ? bad : c0).map(([t, y]): TCand => [nb(t), y]), why);
  }),
  retry((r, l) => {
    const t = z(r, 2, 9), op = half(r), y = op ? -t : t, a = int(r, 2, 9), b = z(r, 1, 9), c = a * t + b * y, p = int(r, 2, 9), q = z(r, 1, 9), k = p * t + q * y; if (!c || !k || a * q === b * p || !(a + (op ? -b : b))) return undefined; const n = op ? a - b : a + b, A = std(a, b, c);
    return iQ(r, l, `${form(r, `In the solution of this system, ${op ? `y is the opposite of x` : "x and y are equal"}. What is k?`, `For which k does the solution have ${op ? `y = ${M}x` : "y = x"}?`)}\nA:${NB}${A.t}\nB:${NB}${lf(p, q)} = k`, k, [[t, "That is x. Put the pair into B to find k."], [p * t - q * y, `y is ${Z(y)}. Watch the sign in B.`], [c, "That is the right side of A."], [p + q, `Put ${pt([t, y])} into B.`]], `With y = ${op ? `${M}x` : "x"}, A gives ${so(n, "x", t)}. The solution is ${pt([t, y])}, and in B, ${pr(i1(p), t, true)}${pr(i1(q), y, false)} = ${Z(k)}.`);
  }),
];

// ---- inequalities with x and y ----
/** ax + by (w) c in whole numbers; `s`: written as y (w) mx + b */
type H = { a: number; b: number; c: number; w: Rel; s?: true };
const tst = (v: number, w: Rel, c: number) => (w === "<" ? v < c : w === ">" ? v > c : w === "≤" ? v <= c : v >= c);
const hv = (h: H, [x, y]: XY) => tst(h.a * x + h.b * y, h.w, h.c), onH = (h: H, [x, y]: XY) => h.a * x + h.b * y === h.c;
/** solved for y (or for x, if there is no y): slope, number, sign */
const nH = (h: H): { m?: R; k: R; w: Rel } => { const d = h.b || h.a; return { ...(h.b ? { m: nrm([-h.a, h.b]) } : {}), k: nrm([h.c, d]), w: d < 0 ? turn(h.w) : h.w }; };
const keyH = (h: H) => { const n = nH(h); return `${n.m ? rf(n.m) : "x"}|${rf(n.k)}|${n.w}`; };
const hS = (h: H) => { const n = nH(h); return nb(`${n.m ? "y" : "x"} ${n.w} ${n.m ? txt([T(n.m, "x"), T(n.k)]) : rf(n.k)}`); }, hT = (h: H) => nb(`${txt([T(h.a, "x"), T(h.b, "y")])} ${h.w} ${Z(h.c)}`), hX = (h: H) => (h.s ? hS(h) : hT(h));
/** y (w) (p/q)x + b */
const hO = (m: R, b: number, w: Rel): H => ({ a: -m[0] + 0, b: m[1], c: b * m[1] + 0, w, s: true });
const hB = (h: H, k: Partial<H>): H => ({ ...h, ...k }), hU = (h: H, t: number): H => ({ a: h.a * t + 0, b: h.b * t + 0, c: h.c * t + 0, w: t < 0 ? turn(h.w) : h.w });
/** positive x first */
const hP1 = (h: H): H => (h.a < 0 || (!h.a && h.b < 0) ? hU(h, -1) : hU(h, 1));
const rW = (r: Rnd): Rel => pick(r, ["<", ">", "≤", "≥"] as Rel[]);
/** a pair put in, and whether it is true */
const hW = (h: H, p: XY) => { const t = hv(h, p), n = nH(h); if (h.s && n.m) { const v = plus(times(n.m, i1(p[0])), n.k); return `${pr(n.m, p[0], true)}${n.k[0] ? ` ${n.k[0] < 0 ? M : "+"} ${rf([abs(n.k[0]), n.k[1]])}` : ""} = ${rf(v)}, and ${Z(p[1])} ${n.w} ${rf(v)} is ${t}`; } const v = h.a * p[0] + h.b * p[1], c = h.a ? `${pr(i1(h.a), p[0], true)}${h.b ? pr(i1(h.b), p[1], false) : ""}` : pr(i1(h.b), p[1], true); return `${/[×+−]/.test(c.slice(1)) ? `${c} = ${Z(v)}, and ` : ""}${Z(v)} ${h.w} ${Z(h.c)} is ${t}`; };
/** grid points of the boundary line, near the middle first */
const gp = (h: H, X0: number, Y0: number): XY[] => { const o: XY[] = []; for (let x = -X0; x <= X0; x++) for (let y = -Y0; y <= Y0; y++) if (onH(h, [x, y])) o.push([x, y]); return o.sort((p, q) => abs(p[0]) + abs(p[1]) - abs(q[0]) - abs(q[1])); };
type HP = { p: [XY, XY]; s: 1 | -1; d?: 1 };
const hI = (h: H, X0: number, Y0: number): HP | undefined => { const p = gp(h, X0, Y0).slice(0, 2).sort((a, b) => a[0] - b[0] || a[1] - b[1]), w = nH(h).w; return p.length < 2 ? undefined : { p: p as [XY, XY], s: ups(w) ? 1 : -1, ...(opn(w) ? { d: 1 as const } : {}) }; };
const hPic = (l: H[], X0 = 5, Y0 = 3, more: object = {}): CountPic | undefined => { const hp = l.map((h) => hI(h, X0, Y0)); return hp.some((h) => !h) ? undefined : ({ kind: "quad4", x: X0, y: Y0, pts: [], hp, ...more } as CountPic); };
/** a graph in words */
const hN = (h: H, X0: number, Y0: number) => { const g = hI(h, X0, Y0)!, v = g.p[0][0] === g.p[1][0]; return `${g.d ? "dashed" : "solid"} line through ${pt(g.p[0])} and ${pt(g.p[1])}, shaded ${v ? (g.s > 0 ? "on the right" : "on the left") : g.s > 0 ? "above" : "below"}`; }, cap = (t: string) => t[0].toUpperCase() + t.slice(1);
const STY = (w: Rel) => (opn(w) ? "With < and >, the boundary line is not part of the solutions, so it is dashed." : "With ≤ and ≥, the boundary line belongs to the solutions, so it is solid.");
/** a point beside the line that shows the right side */
const tP = (h: H): XY => (h.c ? [0, 0] : h.b ? [0, 1] : [1, 0]), tSd = (h: H) => { const p = tP(h); return `Test ${pt(p)}: ${hW(h, p)}, so its side is ${hv(h, p) ? "shaded" : "not shaded"}.`; };
type HB = [H, string];
/** the three mistakes with side and line, and other lines */
const hBad = (h: H, more: HB[] = []): HB[] => [[hB(h, { w: turn(h.w) }), `The wrong side is shaded. ${tSd(h)}`], [hB(h, { w: edge(h.w) }), STY(h.w)], [hB(h, { w: edge(turn(h.w)) }), `Both the side and the kind of line are wrong. ${STY(h.w)}`], ...more];
const uniqH = (h: H, bad: HB[]): HB[] => { const k = new Set([keyH(h)]); return bad.filter(([b]) => (b.a || b.b) && !k.has(keyH(b)) && !!k.add(keyH(b))); };
/** graphs as answers */
const hG = (r: Rnd, l: Level, q: string, h: H, bad: HB[], w: string): Question | undefined => { const g = (x: H) => { const pic = hPic([x], 4, 4); return pic ? { t: cap(hN(x, 4, 4)), pic } : undefined; }, a = g(h), o = uniqH(h, bad).flatMap(([b, t]): [{ t: string; pic: CountPic }, string][] => { const x = g(b); return x ? [[x, t]] : []; }); return !a || o.length < 3 ? undefined : picQ(r, l, q, a, o, w); };
/** inequalities as answers, all in the form of `f` */
const hQ = (r: Rnd, l: Level, q: string, h: H, bad: HB[], w: string, ex: Ex = {}, f: (h: H) => string = hX) => pickQ(r, l, q, f(h), uniqH(h, bad).map(([b, t]): TCand => [f(b), t]), w, ex);
const MS: R[] = [[1, 1], [2, 1], [3, 1], [1, 2], [1, 3], [2, 3], [3, 2]];
const rH = (r: Rnd, ms = MS, bs = 3): H => hO(sgn(r, pick(r, ms)), z(r, 1, bs), rW(r));
const slopeOf = (h: H) => nH(h).m!, icp = (h: H) => nv(nH(h).k);
/** other lines: slope or y-intercept with the wrong sign, slope turned over */
const oth = (h: H): HB[] => { const m = slopeOf(h), b = icp(h), w = nH(h).w; return [[hO(neg(m), b, w), `The slope of the boundary line is ${rf(m)}.`], [hO(m, -b, w), `The boundary line crosses the y-axis at ${Z(b)}.`], [hO(nrm([m[1], m[0]]), b, w), `The slope of the boundary line is ${rf(m)}, not turned over.`]]; };
/** "Subtract 3x: −2y < −3x + 6. Divide by −2 and turn the sign around: y > 3/2 x − 3." */
const sol4 = (h: H) => { const { a, b, c, w } = h, s = nb(`${txt([T(b, "y")])} ${w} ${txt([T(-a, "x"), T(c)])}`); return `${a ? `${a > 0 ? "Subtract" : "Add"} ${abs(a) === 1 ? "" : abs(a)}x: ${s}. ` : ""}${b === 1 ? "" : `Divide by ${Z(b)}${b < 0 ? " and turn the sign around" : ""}: ${hS(h)}.`}`.trim(); };

// ======================= 4.4.1 graph a two-variable linear inequality =======================
const DR = (l: boolean, a: boolean) => `${l ? "Dashed" : "Solid"} line, shade ${a ? "above" : "below"} it`;
const gli: Gen[] = [
  retry((r, l) => { const h = rH(r); return hG(r, l, form(r, `Which graph shows ${hX(h)}?`, `Which picture shows all solutions of ${hX(h)}?`), h, half(r) ? hBad(h) : [...hBad(h).slice(0, 2), ...some(r, oth(h), 1)], `The boundary line starts at ${Z(icp(h))} with the slope ${rf(slopeOf(h))}. y ${h.w} means ${ups(h.w) ? "above" : "below"} the line, and the line is ${opn(h.w) ? "dashed" : "solid"}.`); }),
  retry((r, l) => {
    const v = half(r), a = z(r, 2, 6), k = z(r, 1, 3), d = z(r, 1, 9), w = rW(r), c = a * k + d, h: H = v ? { a, b: 0, c: a * k, w } : { a: 0, b: a, c: a * k, w }, e = nb(`${txt([T(a, v ? "x" : "y"), T(d)])} ${w} ${Z(c)}`), n = nH(h), sw: H = { a: h.b, b: h.a, c: h.c, w }; if (!c) return undefined;
    const tr = a < 0 ? `Dividing by ${Z(a)} turns the sign around.` : `Solved, this is ${hS(h)}.`;
    return hG(r, l, form(r, `Which graph shows ${e}?`, `Which picture shows all points with ${e}?`), h, [[hB(h, { w: turn(w) }), tr], [hB(h, { w: edge(w) }), STY(w)], [sw, v ? `x ${n.w} ${rf(n.k)} has a vertical boundary line.` : `y ${n.w} ${rf(n.k)} has a horizontal boundary line.`], [hB(h, { c: -h.c }), `The boundary line is at ${rf(n.k)}, not at ${rf(neg(n.k))}.`]], `Solve it: ${hS(h)}. The boundary line is ${v ? "vertical" : "horizontal"} and ${opn(w) ? "dashed" : "solid"}.`);
  }),
  retry((r, l) => {
    const a = z(r, 2, 9), b = z(r, 2, 9), c = z(r, 2, 40), w = rW(r), h: H = { a, b, c, w }, n = nH(h), d = opn(w), up = ups(n.w); if (abs(a) === abs(b)) return undefined;
    return tq(l, form(r, `How do you draw the graph of ${hT(h)}?`, `You draw the boundary line of ${hT(h)}. What is right?`), DR(d, up), shuffled(r, [[DR(d, !up), b < 0 ? `Dividing by ${Z(b)} turns the sign around.` : tSd(h).replace("so its side is", "so the side of this point is")], [DR(!d, up), STY(w)], [DR(!d, !up), STY(w)]]), `Solved for y, it is y ${n.w} …, so shade ${up ? "above" : "below"}. ${STY(w)}`);
  }),
  retry((r, l) => {
    const h0 = rH(r), h = hU(h0, pick(r, h0.b === 1 ? [-1, -2, 2, -3] : [-1, -1, 1])), w = nH(h).w; if (abs(h.a) > 9 || !h.c) return undefined;
    return hG(r, l, form(r, `Which graph shows ${hT(h)}?`, `Solve ${hT(h)} for y. Which graph is right?`), h, [[hB(h, { w: turn(h.w) }), h.b < 0 ? `Dividing by ${Z(h.b)} turns the sign around: ${hS(h)}.` : tSd(h)], [hB(h, { w: edge(h.w) }), STY(h.w)], ...some(r, oth(h), 2)], `Solved for y, it is ${hS(h)}: ${ups(w) ? "above" : "below"} a ${opn(w) ? "dashed" : "solid"} line.`);
  }),
  retry((r, l) => {
    const h0 = rH(r, MS, 2), t = pick(r, [1, -1]), h = hU(h0, t), g = hI(h, 5, 3), pts: XY[] = some(r, Array.from({ length: 63 }, (_, i): XY => [(i % 9) - 4, Math.floor(i / 9) - 3]).filter((p) => p[1] < 3 && p[0] && p[1]), 4), ok = pts.filter((p) => hv(h, p)); if (!g || ok.length !== 1 || pts.some((p, i) => pts.some((q, j) => j < i && Math.hypot(p[0] - q[0], p[1] - q[1]) < 2)) || pts.some((p) => !onH(h, p) && abs(nv(slopeOf(h)) * p[0] + icp(h) - p[1]) / Math.hypot(1, nv(slopeOf(h))) < 0.7)) return undefined; const N = "PQRS", E = std(h.a, h.b, h.c).t;
    return tq(l, form(r, `The line is ${E}. Which point satisfies ${hT(h)}?`, `The line shows ${E}. Which point is a solution of ${hT(h)}?`), N[pts.indexOf(ok[0])], pts.flatMap((p, i): TCand[] => (hv(h, p) ? [] : [[N[i], `For ${N[i]}, ${pt(p)}: ${hW(h, p)}.`]])), `For this point, ${pt(ok[0])}: ${hW(h, ok[0])}.`, { pic: q4([{ p: g.p }], 5, 3, 1, { pts: pts.map(([x, y], i) => [x, y, N[i]]) }) });
  }),
  retry((r, l) => {
    const p = xy(r, 1, 9), a = int(r, 2, 9), k = z(r, 2, 9), c = a * p[0] + k * p[1], w = rW(r); if (!c || abs(p[1]) < 2) return undefined;
    return iQ(r, l, form(r, `The boundary line of ${nb(`${a}x + ky ${w} ${Z(c)}`)} goes through ${pt(p)}. What is k?`, `${pt(p)} is on the boundary line of ${nb(`${a}x + ky ${w} ${Z(c)}`)}. What is k?`), k, [[(c + a * p[0]) / p[1], `Watch the sign of ${a} ${X} ${Zp(p[0])} = ${Z(a * p[0])}.`], [(c - a * p[1]) / p[0], "x and y of the point are switched."], [c - a * p[0], `Divide by ${Z(p[1])} at the end.`], [(c - p[0]) / p[1], `Multiply x by ${a} first.`]], `On the boundary line, both sides are equal: ${nb(`${a} ${X} ${Zp(p[0])} + ${Zp(p[1])}k = ${Z(c)}`)}, so ${Zp(p[1])}k = ${Z(c - a * p[0])}, and k = ${Z(k)}.`);
  }),
];

// ======================= 4.4.2 write inequalities: word problems (Metric and US) =======================
const LIM: [Rel, string][] = [["≤", "at most"], ["≥", "at least"], ["<", "less than"], [">", "more than"]];
const BG: { t: (p: number, q: number, w: string, S: string) => string; r: Rel[]; p: () => XY; q: () => XY; S: () => XY; f: (v: number) => string }[] = [
  { t: (p, q, w, S) => `You rent a kayak for x hours at $${p} an hour and a bike for y hours at $${q} an hour. You want to spend ${w} ${S}.`, r: ["≤", "<"], p: () => [8, 19], q: () => [3, 12], S: () => [60, 190], f: usd },
  { t: (p, q, w, S) => `A theater group sells x tickets for $${p} and y tickets for $${q}. It needs ${w} ${S}.`, r: ["≥", ">"], p: () => [11, 25], q: () => [5, 14], S: () => [600, 2400], f: usd },
  { t: (p, q, w, S) => `A drone carries x cameras of ${p} ${u("grams", "ounces")} and y batteries of ${q} ${u("grams", "ounces")}. The load must be ${w} ${S}.`, r: ["≤", "<"], p: () => u([110, 340], [6, 15]), q: () => u([45, 180], [3, 11]), S: () => u([900, 2500], [60, 140]), f: (v) => `${cm(v)} ${u("grams", "ounces")}` },
  { t: (p, q, w, S) => `A runner does x laps of ${p} ${mf()} and y laps of ${q} ${mf()}. The goal is ${w} ${S} a week.`, r: ["≥", ">"], p: () => u([400, 900], [1200, 2600]), q: () => u([150, 390], [500, 1100]), S: () => u([9000, 30000], [30000, 90000]), f: (v) => `${cm(v)} ${mf()}` },
];
const ie = (p: number, q: number, w: Rel, S: number, o = "+") => nb(`${p === 1 ? "" : cm(p)}x ${o} ${q === 1 ? "" : cm(q)}y ${w} ${cm(S)}`), LW = (w: Rel) => LIM.find((x) => x[0] === w)![1];
const OWN: { t: (S: number, e: number, p: number, q: number) => string; S: () => XY; e: () => XY; p: () => XY; q: () => XY }[] = [
  { t: (S, e, p, q) => `A van can carry at most ${cm(S)} ${KG()}. The driver weighs ${e} ${KG()}. It is loaded with x boxes of ${p} ${KG()} and y boxes of ${q} ${KG()}.`, S: () => u([700, 1400], [1500, 3200]), e: () => u([61, 98], [135, 215]), p: () => u([12, 24], [26, 55]), q: () => u([25, 48], [56, 95]) },
  { t: (S, e, p, q) => `A tank holds at most ${cm(S)} ${LI()}, and ${e} ${LI()} are already in it. Pump A adds ${p} ${LI()} a minute for x minutes, and pump B adds ${q} ${LI()} a minute for y minutes.`, S: () => u([900, 2500], [240, 800]), e: () => u([120, 480], [35, 140]), p: () => u([15, 45], [4, 12]), q: () => u([46, 90], [13, 25]) },
];
const RAT: { t: (k: number) => string; big: string; n: [string, string]; w: Rel; why: (k: number) => string }[] = [
  { t: (k) => `A camp has x children and y guides. There must be at least one guide for every ${k} children.`, big: "x", n: ["children", "guides"], w: "≤", why: (k) => `Each guide can look after ${k} children, so ${k} times y must be enough for x.` },
  { t: (k) => `A bakery makes x bagels and y cakes. It must make at least ${k} times as many bagels as cakes.`, big: "x", n: ["bagels", "cakes"], w: "≥", why: (k) => `${k} times the number of cakes is the least number of bagels.` },
  { t: (k) => `A choir has x sopranos and y basses. It wants at most ${k} times as many sopranos as basses.`, big: "x", n: ["sopranos", "basses"], w: "≤", why: (k) => `${k} times the number of basses is the greatest number of sopranos.` }];
const HR: { t: (h: number, m: number, n: number) => string; k: number }[] = [
  { t: (h, m, n) => `A film takes ${h} hours, and an episode takes ${m} minutes. In ${n} hours, you want to see x films and y episodes.`, k: 60 },
  { t: (h, m, n) => `A repair takes ${h} hours, and a check takes ${m} minutes. A mechanic has ${n} hours for x repairs and y checks.`, k: 60 }];
const BUY: { t: (x: number, p: number, q: number, S: number) => string; q: string; n: [string, string]; p: XY; k: XY }[] = [
  { t: (x, p, q, S) => `A party has a budget of $${S}. A pizza costs $${p}, and a drink costs $${q}. You order ${x} pizzas.`, q: "What is the greatest number of drinks you can add?", n: ["pizzas", "drinks"], p: [11, 19], k: [2, 6] },
  { t: (x, p, q, S) => `A school has $${S} for new gear. A headset costs $${p}, and a mouse costs $${q}. It buys ${x} headsets.`, q: "What is the greatest number of mice it can add?", n: ["headsets", "mice"], p: [24, 49], k: [7, 18] }];
const wiw: Gen[] = [
  retry((r, l) => {
    const c = pick(r, BG), w = pick(r, c.r), t10 = (n: number) => (n > 99 ? Math.round(n / 10) * 10 : n), p = t10(int(r, ...c.p())), q = t10(int(r, ...c.q())), S0 = int(r, ...c.S()), g0 = S0 > 5000 ? 500 : 10, S = Math.round(S0 / g0) * g0; if (p === q) return undefined; const g = opn(w) ? `the limit itself does not count, so the sign is ${w}` : `the limit itself is allowed, so the sign is ${w}`;
    return pickQ(r, l, `${c.t(p, q, LW(w), c.f(S))} ${form(r, "Which inequality fits?", "Which inequality describes this?")}`, ie(p, q, w, S), [[ie(p, q, turn(w), S), `“${cap(LW(w))}” means ${w}.`], [ie(q, p, w, S), `x belongs to ${cm(p)}, and y to ${cm(q)}.`], [ie(p, q, edge(w), S), `With “${LW(w)}”, ${g}.`], [ie(1, 1, w, S), `x and y are numbers of things. Multiply them by ${cm(p)} and ${cm(q)}.`]], `The total is ${ie(p, q, w, S).split(` ${w}`.replace(" ", NB))[0]}, and “${LW(w)}” means ${w}.`);
  }),
  retry((r, l) => {
    const c = pick(r, RAT), k = int(r, 3, 14), t = (a: string, b: string, w: Rel) => nb(`${a} ${w} ${k}${b}`);
    return pickQ(r, l, `${c.t(k)} ${form(r, "Which inequality fits?", "Which inequality says this?")}`, t("x", "y", c.w), [[t("y", "x", c.w), `The factor ${k} stands with the wrong letter. Test it with ${k} ${c.n[0]} and 1 of the ${c.n[1]}.`], [t("x", "y", turn(c.w)), "The sign is the wrong way around."], [t("y", "x", turn(c.w)), `The factor ${k} stands with the wrong letter. Test it with ${k} ${c.n[0]} and 1 of the ${c.n[1]}.`], [nb(`x + y ${c.w} ${k}`), `${k} is a factor, not a number of people or things.`.replace("people or things", "things in all")]], c.why(k));
  }),
  retry((r, l) => {
    const c = pick(r, OWN), S = Math.round(int(r, ...c.S()) / 50) * 50, e = int(r, ...c.e()), p = int(r, ...c.p()), q = int(r, ...c.q()), N = S - e;
    return pickQ(r, l, `${c.t(S, e, p, q)} ${form(r, "Which inequality fits?", "Which inequality describes this?")}`, ie(p, q, "≤", N), [[ie(p, q, "≤", S + e), `Subtract the ${e}: they use up a part of the limit.`], [ie(p, q, "≤", S), `The ${e} are left out.`], [ie(p, q, "≥", N), "“At most” means ≤."], [ie(q, p, "≤", N), `x belongs to ${p}, and y to ${q}.`]], `${nb(`${p}x + ${q}y + ${e} ≤ ${cm(S)}`)}, and ${cm(S)} ${M} ${e} = ${cm(N)}.`);
  }),
  retry((r, l) => {
    const c = pick(r, BG.slice(0, 2)), w = pick(r, c.r), p = int(r, ...c.p()), q = int(r, ...c.q()), k = c.r[0] === "≤" ? 1 : 10, a = int(r, 2, 7) * k, b = int(r, 2, 9) * k, S = p * a + q * b + (w === "≤" || w === "≥" ? pick(r, [0, w === "≤" ? 2 : -2]) : w === "<" ? 1 : -1), P0: XY[] = shuffled(r, [[a, b], [b, a], [a + k, b], [a, b + k], [a - k, b], [a, b - k], [a + k, b - k], [a - k, b + k]] as XY[]), ok = P0.filter(([x, y]) => tst(p * x + q * y, w, S)), dup = new Set(P0.map(String)).size < 8, no = P0.filter(([x, y]) => !tst(p * x + q * y, w, S)); if (dup || p === q || a === b || no.length < 3 || !ok.length) return undefined; const t = ([x, y]: XY) => `x = ${x}, y = ${y}`, V = ([x, y]: XY) => `${p} ${X} ${x} + ${q} ${X} ${y} = ${cm(p * x + q * y)}`, g = ok[0];
    return tq(l, `${c.t(p, q, LW(w), c.f(S))} ${form(r, "Which numbers fit?", "Which pair is possible?")}`, t(g), no.slice(0, 3).map((o): TCand => [t(o), `${V(o)}, and this is not ${LW(w)} ${cm(S)}.`]), `${V(g)}, and this is ${LW(w)} ${cm(S)}.`);
  }),
  retry((r, l) => {
    const c = pick(r, HR), h = int(r, 2, 4), m = int(r, 4, 11) * 5, n = int(r, 8, 24), H0 = h * 60, N = n * 60; return pickQ(r, l, `${c.t(h, m, n)} ${form(r, "Which inequality fits, in minutes?", "All times in minutes: which inequality fits?")}`, ie(H0, m, "≤", N), [[ie(h, m, "≤", n), `The hours are not changed into minutes: ${h} ${X} 60 = ${H0}.`], [ie(H0, m, "≤", n), `${n} hours are ${n} ${X} 60 = ${cm(N)} minutes.`], [ie(h, m, "≤", N), `${h} hours are ${h} ${X} 60 = ${H0} minutes.`], [ie(H0, m, "≥", N), "The time is a limit, so the sum may not be greater."]], `${h} hours are ${H0} minutes, and ${n} hours are ${n} ${X} 60 = ${cm(N)} minutes.`);
  }),
  retry((r, l) => {
    const c = pick(r, BUY), p = int(r, ...c.p), q = int(r, ...c.k), x = int(r, 3, 14), y = int(r, 4, 32), s = int(r, 1, q - 1), S = p * x + q * y + s; if (y === x) return undefined; const L = S - p * x;
    return nu(r, l, `${c.t(x, p, q, S)} ${c.q}`, y, [[y + 1, `${y + 1} would cost ${y + 1} ${X} $${q} = $${(y + 1) * q}, but only $${L} are left.`], [Math.floor(S / q), `First pay for the ${x} ${c.n[0]}: ${x} ${X} $${p} = $${x * p}.`], [y - 1, `One more is possible: ${y} ${X} $${q} = $${y * q}.`], [Math.floor(S / p), `Divide what is left by the price of the ${c.n[1]}, $${q}.`], [Math.floor(S / (p + q)), `The number of ${c.n[0]} is fixed: ${x}.`], [L, "That is the money that is left."]], `${nb(`${p} ${X} ${x} + ${q}y ≤ ${S}`)}, so ${nb(`${q}y ≤ ${L}`)}. ${y} ${X} $${q} = $${y * q} fits, but one more does not.`);
  }),
];

// ======================= 4.4.3 write an inequality from a graph =======================
const HOWR = (h: H) => { const w = nH(h).w; return `The line is ${opn(w) ? "dashed" : "solid"}, and the part ${ups(w) ? "above" : "below"} it is shaded: y ${w}.`; };
const wig: Gen[] = [
  retry((r, l) => { const h = rH(r), pic = hPic([h]); return !pic ? undefined : hQ(r, l, form(r, "Which inequality does this graph show?", "The shaded part shows the solutions. Which inequality is it?"), h, half(r) ? gBad(h) : [...gBad(h).slice(0, 2), ...some(r, oth(h), 1)], `The line crosses the y-axis at ${Z(icp(h))} and has the slope ${rf(slopeOf(h))}. ${HOWR(h)}`, { pic }); }),
  retry((r, l) => {
    const v = half(r), k = z(r, 1, v ? 4 : 2), w = rW(r), h: H = v ? { a: 1, b: 0, c: k, w } : { a: 0, b: 1, c: k, w }, pic = hPic([h]), sw: H = { ...h, a: h.b, b: h.a }, V = v ? "On a vertical line, all points have the same x." : "On a horizontal line, all points have the same y."; if (!pic) return undefined;
    return hQ(r, l, form(r, "Which inequality belongs to this graph?", "All shaded points satisfy one inequality. Which one?"), h, [[sw, V], [hB(h, { w: turn(w) }), `The shaded points have ${v ? "an x" : "a y"} that is ${ups(w) ? "greater" : "less"} than ${Z(k)}.`], [hB(h, { w: edge(w) }), STY2(w)], [hB(sw, { w: turn(w) }), V], [hB(h, { c: -k }), `The line crosses its axis at ${Z(k)}.`]], `The ${opn(w) ? "dashed" : "solid"} line is ${v ? "x" : "y"} = ${Z(k)}, and the part ${v ? (ups(w) ? "on its right" : "on its left") : ups(w) ? "above it" : "below it"} is shaded.`, { pic });
  }),
  retry((r, l) => { const h0 = rH(r), h = hU(h0, pick(r, [1, -1, h0.b === 1 ? 2 : -1])), pic = hPic([h]), p = tP(h), v = h.a * p[0] + h.b * p[1]; if (!pic) return undefined; return hQ(r, l, form(r, `The boundary line is ${std(h.a, h.b, h.c).t}. Which inequality is shown?`, `The line is ${std(h.a, h.b, h.c).t}. Which inequality does the graph show?`), h, [[hB(h, { w: turn(h.w) }), `Test the point ${pt(p)}. It is ${hv(h, p) ? "" : "not "}shaded, so its value ${Z(v)} must ${hv(h, p) ? "" : "not "}fit.`], [hB(h, { w: edge(h.w) }), STY2(h.w)], [hB(h, { w: edge(turn(h.w)) }), `Test the point ${pt(p)}, and look at the line: ${opn(h.w) ? "dashed" : "solid"}.`]], `The point ${pt(p)} is ${hv(h, p) ? "" : "not "}shaded, and it gives ${Z(v)}. The line is ${opn(h.w) ? "dashed" : "solid"}, so the sign is ${h.w}.`, { pic }, hT); }),
  retry((r, l) => { const h = hP1(rH(r)), pic = hPic([h]), f = (x: H) => hT(hP1(x)), p = tP(h); if (!pic) return undefined; return hQ(r, l, form(r, "Which inequality in standard form does the graph show?", "The answer has the form ax + by. Which inequality is it?"), h, [[hB(h, { w: turn(h.w) }), `Test ${pt(p)}: it is ${hv(h, p) ? "" : "not "}shaded.`], [hB(h, { w: edge(h.w) }), STY2(h.w)], [hB(h, { b: -h.b }), `Solved for y, the boundary line has the slope ${rf(slopeOf(h))}.`], [hB(h, { c: -h.c }), `The boundary line crosses the y-axis at ${Z(icp(h))}.`], [hB(h, { a: abs(h.b), b: h.b < 0 ? -h.a : h.a }), "The numbers in front of x and y are switched."]], `The line is ${std(h.a, h.b, h.c).t}. ${tSd(h)}`, { pic }, f); }),
  retry((r, l) => {
    const h = rH(r), c = hB(h, { w: edge(turn(h.w)) }), pic = hPic([h]); if (!pic) return undefined; return hQ(r, l, form(r, "Which inequality describes all points that are not in the solution?", "Which inequality describes everything that does not belong to the graph?"), c, [[h, "That is the shaded part with its line."], [hB(c, { w: edge(c.w) }), opn(h.w) ? "The dashed line does not belong to the solution, so it belongs to the rest." : "The solid line belongs to the solution, so it does not belong to the rest."], [hB(h, { w: edge(h.w) }), "That is the shaded side. Look at the other side."], ...some(r, oth(c), 1)], `The graph shows ${hX(h)}. The rest is on the other side, ${opn(h.w) ? "together with" : "without"} the line.`, { pic });
  }),
  retry((r, l) => {
    const m = sgn(r, pick(r, [[1, 2], [2, 1], [3, 2], [2, 3], [3, 1], [4, 1], [5, 2], [1, 4]] as R[])), b = z(r, 2, 14), h = hO(m, b, rW(r)), x = m[1] * z(r, 1, 4), p: XY = [x, (m[0] * x) / m[1] + b], t = xy(r, 1, 9), d = opn(h.w); if (onH(h, t) || t[0] === x || !p[1]) return undefined; const i = hv(h, t);
    return hQ(r, l, `A ${d ? "dashed" : "solid"} line goes through (0,${NB}${Z(b)}) and ${pt(p)}. The side with the point ${pt(t)} is ${i ? "" : "not "}shaded. ${form(r, "Which inequality is this?", "Which inequality has this graph?")}`, h, [[hB(h, { w: turn(h.w) }), `Test ${pt(t)}: ${hW(h, t)}. ${i ? "This side is shaded." : "This side is not shaded."}`], [hB(h, { w: edge(h.w) }), STY2(h.w)], [hO(neg(m), b, h.w), `From x = 0 to x = ${Z(x)}, y changes by ${Z(p[1] - b)}. The slope is ${rf(m)}.`], [hO(nrm([m[1], m[0]]), b, h.w), "The slope is the change of y divided by the change of x."]], `The slope is ${rf(m)}, and the y-intercept is ${Z(b)}. For ${pt(t)}: ${hW(h, t)}.`);
  }),
];
/** the kind of line, read from a graph */
function STY2(w: Rel) { return opn(w) ? "The line is dashed, so its points are no solutions: < or >." : "The line is solid, so its points are solutions, too: ≤ or ≥."; }
/** the mistakes with side and line, read from a graph */
function gBad(h: H): HB[] { const w = nH(h).w; return [[hB(h, { w: turn(h.w) }), `The part ${ups(w) ? "above" : "below"} the line is shaded, so y is ${ups(w) ? "greater" : "less"}.`], [hB(h, { w: edge(h.w) }), STY2(h.w)], [hB(h, { w: edge(turn(h.w)) }), `The part ${ups(w) ? "above" : "below"} the line is shaded, and the line is ${opn(w) ? "dashed" : "solid"}.`]]; }

// ======================= 4.4.4 does (x, y) satisfy the inequality? =======================
/** pairs near each other, the first n that fit or do not */
const near = (r: Rnd, lo: number, hi: number, n: number): XY[] => { const o: XY[] = []; for (let i = 0; i < n * 3 && o.length < n; i++) { const p = xy(r, lo, hi); if (!o.some((q) => q[0] === p[0] && q[1] === p[1])) o.push(p); } return o; };
const rG = (r: Rnd, hi = 9, c = 30): H => re(() => { const a = z(r, 2, hi), b = z(r, 2, hi), k = z(r, 1, c); return abs(a) === abs(b) ? undefined : { a, b, c: k, w: rW(r) }; });
const sat: Gen[] = [
  retry((r, l) => { const h = rG(r, 7, 20), P0 = near(r, 1, 7, 14), ok = P0.filter((p) => hv(h, p)), on = P0.filter((p) => onH(h, p)), no = P0.filter((p) => !hv(h, p) && !onH(h, p)); if (!ok.length || no.length < 3) return undefined; const g = opn(h.w) ? ok[0] : on[0] ?? ok[0], b = [...(opn(h.w) ? on.slice(0, 1) : []), ...no].slice(0, 3); return tq(l, form(r, `Which point satisfies ${hT(h)}?`, `Which pair (x, y) is a solution of ${hT(h)}?`), pt(g), b.map((p): TCand => [pt(p), `${cap(hW(h, p))}.`]), `${hW(h, g)}.`); }),
  retry((r, l) => {
    const p = xy(r, 1, 8), mk = (ok: boolean) => re(() => { const s = half(r), h: H = s ? hO(i1(z(r, 2, 6)), z(r, 1, 12), rW(r)) : rG(r, 6, 25); return hv(h, p) === ok && (!onH(h, p) || r() < 0.9) && abs(h.a * p[0] + h.b * p[1] - h.c) < 12 ? h : undefined; }), a = mk(true), o = [mk(false), mk(false), mk(false)]; if (new Set([a, ...o].map(hX)).size < 4) return undefined;
    return tq(l, form(r, `Which inequality does ${pt(p)} satisfy?`, `${pt(p)} is a solution of only one of these. Which one?`), hX(a), o.map((h): TCand => [hX(h), `${cap(hW(h, p))}.`]), `${hW(a, p)}.`);
  }),
  retry((r, l) => {
    const h = rG(r, 9, 30), p = xy(r, 1, 7), v = h.a * p[0] + h.b * p[1], eq = half(r), g = eq ? hB(h, { c: v }) : h, t = tst(v, g.w, g.c), f = (n: number, k: boolean) => nb(`${Z(n)} ${g.w} ${Z(g.c)}`) + `, which is ${k}`, wr = [h.a * p[0] - h.b * p[1], h.a * p[1] + h.b * p[0], -h.a * p[0] + h.b * p[1]]; if (!v || abs(v - g.c) > 15 || !g.c) return undefined;
    return pickQ(r, l, form(r, `You put ${pt(p)} into ${hT(g)}. What do you get?`, `Test ${pt(p)} in ${hT(g)}. What do you find?`), f(v, t), [[f(v, !t), eq ? `Both sides are equal, and ${g.w} ${opn(g.w) ? "does not allow" : "allows"} this.` : "Compare the two numbers again."], ...wr.map((n, i): TCand => [f(n, tst(n, g.w, g.c)), i === 1 ? "x and y are switched." : "Watch the signs when you multiply."])], `${pr(i1(g.a), p[0], true)}${pr(i1(g.b), p[1], false)} = ${Z(v)}${eq ? `, and both sides are equal` : ""}.`);
  }),
  retry((r, l) => {
    const mk = (z0: boolean) => { const s = half(r), h = rG(r, 9, 24), k: H = { ...h, c: z0 ? 0 : h.c }; return s ? { ...hO(i1(z(r, 2, 9)), z0 ? 0 : z(r, 1, 9), h.w) } : k; }, a = mk(true), o = [mk(false), mk(false), mk(false)]; if (new Set(o.map(hX)).size < 3) return undefined;
    return tq(l, form(r, `You test (0, 0) to find the side to shade. For which inequality does this not work?`, `For which inequality can you not use (0, 0) as a test point?`), hX(a), o.map((h): TCand => [hX(h), `(0, 0) is not on this boundary line, so it shows the side: ${/ = /.test(hW(h, [0, 0])) ? `${Z(0)} ${h.s ? nH(h).w : h.w} ${h.s ? rf(nH(h).k) : Z(h.c)} is ${hv(h, [0, 0])}` : hW(h, [0, 0])}.`]), "The boundary line goes through (0, 0). A test point must lie beside the line.");
  }),
  retry((r, l) => {
    const a = int(r, 2, 9), b = z(r, 2, 9), y = z(r, 1, 9), k = z(r, 1, 12), w = pick(r, ["<", "≤"] as Rel[]), s = int(r, 1, a - 1), min = half(r), W0 = min ? turn(w) : w, on = !opn(w) && half(r), c = a * k + b * y + (min ? -1 : 1) * (on ? 0 : opn(w) && half(r) ? a : s), h: H = { a, b, c, w: W0 }; if (!c || abs(c) > 150) return undefined; const st = min ? -1 : 1; if (!hv(h, [k, y]) || hv(h, [k + st, y])) return undefined; const g = min ? "smallest" : "greatest";
    return iQ(r, l, form(r, `The point (k, ${Z(y)}) satisfies ${hT(h)}. What is the ${g} integer k can be?`, `(k, ${Z(y)}) is a solution of ${hT(h)}. Which is the ${g} integer for k?`), k, [[k + st, `Then the left side is ${a} ${X} ${Zp(k + st)} ${b < 0 ? M : "+"} ${abs(b)} ${X} ${Zp(y)} = ${Z(a * (k + st) + b * y)}. ${Z(a * (k + st) + b * y)} ${W0} ${Z(c)} is false.`], [k - st, `${Z(k)} works, too.`], [Math[min ? "ceil" : "floor"]((c + b * y) / a), `Watch the sign of ${Z(b)} ${X} ${Zp(y)} = ${Z(b * y)}.`], [Math[min ? "ceil" : "floor"](c / a), `Put ${Z(y)} in the place of y first.`]], `With y = ${Z(y)}: ${nb(`${txt([T(a, "k"), T(b * y)])} ${W0} ${Z(c)}`)}, so ${nb(`${a}k ${W0} ${Z(c - b * y)}`)}. For k = ${Z(k)}, ${a}k is ${Z(a * k)}.`);
  }),
  retry((r, l) => {
    const a = int(r, 1, 4), b = int(r, 1, 5), w = pick(r, ["<", "≤"] as Rel[]), c = int(r, 7, 18), h: H = { a, b, c, w }, cols: number[] = []; let v = 0, z0 = 0, e = 0; for (let x = 0; x <= 20; x++) { let n = 0; for (let y = 0; y <= 20; y++) if (hv(h, [x, y])) { z0++; if (x && y) { v++; n++; } } else if (x && y && onH(h, [x, y])) e++; if (n) cols.push(n); } if (a === b || v < 4 || v > 12 || cols.length < 2) return undefined;
    const e2 = opn(w) ? v + e : v - Array.from({ length: 20 }, (_, x) => x + 1).filter((x) => isI((c - a * x) / b) && c - a * x > 0).length;
    return nu(r, l, form(r, `x and y are positive whole numbers. How many points satisfy ${hT(h)}?`, `How many pairs of positive whole numbers are solutions of ${hT(h)}?`), v, [[z0, "Here pairs with 0 are counted, too, but 0 is not positive."], [e2, opn(w) ? `Pairs with exactly ${c} do not count.` : `Pairs with exactly ${c} count, too.`], [cols.length, "That is only the number of different x-values."], [cols[0], "That is only the number for x = 1."]], `Go through x = 1, 2, 3, …: there are ${cols.join(" + ")} = ${v} values of y.`);
  }),
];

// ======================= 4.4.5 solve for y =======================
const sfy: Gen[] = [
  retry((r, l) => {
    const b = z(r, 2, 6), m = z(r, 1, 7), k = z(r, 1, 9), w = rW(r), h: H = { a: -m * b, b, c: k * b, w }; if (abs(h.a) > 40) return undefined; const n = nH(h);
    return hQ(r, l, form(r, `Solve ${hT(h)} for y.`, `Which inequality is ${hT(h)}, solved for y?`), h, [[hB(h, { w: turn(w) }), b < 0 ? `You divide by ${Z(b)}, so the sign turns around.` : `The sign turns only if you divide by a negative number. ${b} is positive.`], [hO(i1(-m), k, n.w), `Watch the sign of ${abs(h.a)}x when you bring it to the right side.`], [hO(i1(m), -k, n.w), `Divide ${Z(h.c)} by ${Z(b)}: this is ${Z(k)}.`], [hO(i1(-m), k, turn(n.w)), "The slope has the wrong sign, and the inequality sign is wrong, too."]], sol4(h), {}, hS);
  }),
  retry((r, l) => {
    const b = z(r, 2, 9), h: H = { a: z(r, 2, 9), b, c: z(r, 3, 40), w: rW(r) }, n = b < 0, s = nb(`${txt([T(b, "y")])} ${h.w} ${txt([T(-h.a, "x"), T(h.c)])}`), t = [`Divide by ${Z(b)} and turn the sign around`, `Divide by ${Z(b)} and keep the sign`], o: TCand[] = [[t[n ? 1 : 0], n ? `${Z(b)} is negative, so the sign turns around.` : `${b} is positive, so the sign stays as it is.`], [b < 0 ? `Add ${abs(b)} on both sides` : `Subtract ${b} on both sides`, `${Z(b)} is multiplied by y, so divide.`], [`Divide by ${abs(b)} and ${n ? "keep the sign" : "turn the sign around"}`.replace(`Divide by ${b} `, `Multiply by ${b} `), n ? `Then ${M}y is left, not y.` : `${b} is multiplied by y, so divide, and keep the sign.`]];
    return pickQ(r, l, form(r, `You solve ${hT(h)} for y and get ${s}. What comes next?`, `You have ${s}. What is the next step to solve it for y?`), t[n ? 0 : 1], o, `This gives ${hS(h)}.`);
  }),
  retry((r, l) => {
    const a = z(r, 2, 9), b = int(r, 2, 9), e = int(r, 2, 9), d = b - e, m = z(r, 1, 6), k = z(r, 1, 9), w = rW(r); if (!d || abs(d) < 2) return undefined; const a2 = -m * d + 0, p = a2 - a, c = k * d, h: H = { a: a2, b: d, c, w }; if (!p || abs(p) > 20) return undefined; const e0 = nb(`${txt([T(b, "y"), T(a, "x")])} ${w} ${txt([T(e, "y"), T(-p, "x"), T(c)])}`), n = nH(h);
    return hQ(r, l, form(r, `Solve ${e0} for y.`, `Which inequality is ${e0}, solved for y?`), h, [[hB(h, { w: turn(w) }), d < 0 ? `${b}y ${M} ${e}y = ${Z(d)}y. You divide by ${Z(d)}, so the sign turns around.` : `${b}y ${M} ${e}y = ${d}y. ${d} is positive, so the sign stays.`], [hO(i1(-m), k, n.w), "Watch the signs when you bring x to the right side."], [hO(i1(m), -k, n.w), `Divide ${Z(c)} by ${Z(d)}: this is ${Z(k)}.`], [hO(nrm([-p + a, d]), k, n.w), `Subtract ${txt([T(a, "x")])} on both sides, do not add it.`]], `Bring y to the left and x to the right: ${nb(`${txt([T(d, "y")])} ${w} ${txt([T(-a2, "x"), T(c)])}`)}. Divide by ${Z(d)}${d < 0 ? " and turn the sign around" : ""}: ${hS(h)}.`, {}, hS);
  }),
  retry((r, l) => {
    const m = r() < 0.5 ? i1(z(r, 2, 6)) : sgn(r, pick(r, [[3, 2], [2, 3], [5, 2], [3, 4]] as R[])), h = hO(m, z(r, 1, 9), rW(r)), f = (x: H) => hT(hP1(x)); if (abs(h.c) > 40) return undefined;
    return hQ(r, l, form(r, `Which inequality has the same solutions as ${hS(h)}?`, `Which one is ${hS(h)}, written in another way?`), h, [[hB(h, { w: turn(h.w) }), "The sign is the wrong way around. Solve it for y and compare."], [hB(h, { a: -h.a }), "Solved for y, this has another slope."], [hB(h, { c: -h.c }), "Solved for y, this has another y-intercept."], [hB(h, { a: -h.a, w: turn(h.w) }), "Solved for y, this has another slope."]], `Solve it for y to compare. ${sol4(hP1(h))}`, {}, f);
  }),
  retry((r, l) => {
    const p = z(r, 2, 6), m = z(r, 1, 6), k = z(r, 1, 8), w = rW(r), q = p * (1 - m) + 0, c = -p * k, h: H = { a: p - q, b: -p, c, w }; if (!q || abs(q) > 30) return undefined; const e0 = nb(`${txt([B(p, [1, "x"], [-1, "y"])])} ${w} ${txt([T(q, "x"), T(c)])}`), n = nH(h);
    return hQ(r, l, form(r, `Solve ${e0} for y.`, `Get rid of the parentheses, and solve ${e0} for y.`), h, [[hB(h, { w: turn(w) }), p > 0 ? `You divide by ${Z(-p)}, so the sign turns around.` : `Without parentheses, y has the factor ${Z(-p)}. It is positive, so the sign stays.`], [hO(nrm([1 - q, p]), nv(nH(h).k), n.w), `Multiply x by ${Z(p)}, too.`], [hO(i1(-m), k, n.w), "Watch the signs when you bring x to the right side."], [hO(i1(m), -k, n.w), `Divide ${Z(c)} by ${Z(-p)}: this is ${Z(k)}.`]], `Without parentheses: ${nb(`${txt([T(p, "x"), T(-p, "y")])} ${w} ${txt([T(q, "x"), T(c)])}`)}. ${sol4(h)}`, {}, hS);
  }),
  retry((r, l) => {
    const p = int(r, 2, 6), q = int(r, 2, 6), s = half(r) ? 1 : -1, c = z(r, 1, 6), w = rW(r), g = lcm(p, q), h: H = { a: g / p, b: (s * g) / q, c: c * g, w }, m = nrm([-s * q, p]), k = s * q * c, n = nH(h); if (p === q) return undefined; const e0 = nb(`x/${p} ${s < 0 ? M : "+"} y/${q} ${w} ${Z(c)}`);
    return hQ(r, l, form(r, `Solve ${e0} for y.`, `Which inequality is ${e0}, solved for y?`), h, [[hB(h, { w: turn(w) }), s < 0 ? `You multiply by ${M}${q}, so the sign turns around.` : `You multiply by ${q}, which is positive, so the sign stays.`], [hO(nrm([m[1] * Math.sign(m[0]), abs(m[0])]), k, n.w), `Multiply x/${p} by ${q}: this is ${rf([q, p])} times x.`], [hO(neg(m), k, n.w), `Watch the sign when you bring x/${p} to the right side.`], [hO(m, s * c, n.w), `Multiply ${Z(c)} by ${s < 0 ? M : ""}${q}, too.`]], `${nb(`${s < 0 ? M : ""}y/${q} ${w} ${M}x/${p} ${c < 0 ? M : "+"} ${abs(c)}`)}. Multiply by ${s < 0 ? `${M}${q} and turn the sign around` : q}: ${hS(h)}.`, {}, hS);
  }),
];

// ======================= 4.5.1 systems of linear inequalities by graphing =======================
const ABh = (...l: H[]) => l.map((h, i) => `\n${"ABC"[i]}:${NB}${hX(h)}`).join("");
/** two half planes whose lines cross at a point of the grid */
const cr2 = (r: Rnd, X0: number, Y0: number, ms = MS) => re(() => { const s: XY = [int(r, 1 - X0, X0 - 1), int(r, 1 - Y0, Y0 - 1)], a = lin4(r, s, ms), b = lin4(r, s, ms); if (!a || !b || ang(a, b) < 0.6 || abs(a.b) > Y0 || abs(b.b) > Y0 || !a.b || !b.b) return undefined; const A = hO(a.m, a.b, rW(r)), E = hO(b.m, b.b, rW(r)); return gp(A, X0, Y0).length < 2 || gp(E, X0, Y0).length < 2 ? undefined : { s, A, E }; });
const side = (h: H) => `${ups(nH(h).w) ? "above" : "below"} the ${opn(h.w) ? "dashed" : "solid"} line`;
const PAR = ["The strip between two lines", "No point at all", "One of the two half planes", "All points of the plane"];
const sig: Gen[] = [
  retry((r, l) => {
    const { A, E } = cr2(r, 4, 4), g = (a: H, b: H) => ({ t: `${cap(hN(a, 4, 4))}; ${hN(b, 4, 4)}`, pic: hPic([a, b], 4, 4)! }), t = (h: H) => hB(h, { w: turn(h.w) }), e = (h: H) => hB(h, { w: edge(h.w) }), S = (n: string) => `The wrong side of the line of ${n} is shaded here.`;
    return picQ(r, l, form(r, `Which graph shows ${hX(A)} and ${hX(E)}?`, `Green shows what solves ${hX(A)} and ${hX(E)}. Which graph is right?`), g(A, E), some(r, [[g(t(A), E), S("A")], [g(A, t(E)), S("B")], [g(e(A), E), STY(A.w)], [g(A, e(E)), STY(E.w)], [g(t(A), t(E)), "The wrong side is shaded for both lines."]] as [ReturnType<typeof g>, string][], 4), `A is the part ${side(A)}, and B the part ${side(E)}. The solutions are where both parts lie on each other.`);
  }),
  retry((r, l) => {
    const { A, E } = cr2(r, 5, 3), pic = hPic([A, E]), t = (a: H, b: H) => `${hX(a)} and ${hX(b)}`, f = (h: H) => hB(h, { w: turn(h.w) }), e = (h: H) => hB(h, { w: edge(h.w) }); if (!pic) return undefined; const S = (h: H) => `For ${std1(h)}, the part ${side(h)} is shaded.`, F1 = (h: H) => `The sign of the line ${std1(h)} is the wrong way around.`, G1 = (h: H) => `The line ${std1(h)} is ${opn(h.w) ? "dashed, so its points do not count" : "solid, so its points count, too"}.`;
    return pickQ(r, l, form(r, "Which system does this graph show?", "The green part shows the solutions. Which system is it?"), t(A, E), [[t(f(A), E), F1(A)], [t(A, f(E)), F1(E)], [t(e(A), E), G1(A)], [t(A, e(E)), G1(E)], [t(f(A), f(E)), "Both signs are the wrong way around."]], `${S(A)} ${S(E)}`, { pic });
  }),
  retry((r, l) => {
    const { A, E } = cr2(r, 5, 3), all = Array.from({ length: 63 }, (_, i): XY => [(i % 9) - 4, Math.floor(i / 9) - 3]).filter((p) => p[1] < 3 && p[0] && p[1] && [A, E].every((h) => abs(nv(slopeOf(h)) * p[0] + icp(h) - p[1]) / Math.hypot(1, nv(slopeOf(h))) > 0.7)), P0 = some(r, all, 4), c = (p: XY) => (hv(A, p) ? 1 : 0) + (hv(E, p) ? 2 : 0), ok = P0.filter((p) => c(p) === 3), N = "PQRS"; if (P0.length < 4 || ok.length !== 1 || new Set(P0.map(c)).size < 3 || P0.some((p, i) => P0.some((q, j) => j < i && Math.hypot(p[0] - q[0], p[1] - q[1]) < 2))) return undefined; const pic = hPic([A, E], 5, 3, { pts: P0.map(([x, y], i) => [x, y, N[i]]) }); if (!pic) return undefined;
    return tq(l, form(r, "Which point is a solution of both inequalities?", "Two inequalities are graphed. Which point solves the system?"), N[P0.indexOf(ok[0])], P0.flatMap((p, i): TCand[] => (c(p) === 3 ? [] : [[N[i], c(p) === 0 ? "This point is in no shaded part." : `This point is only in the ${c(p) === 1 ? "blue" : "yellow"} part.`]])), "It lies in the green part, where both shaded parts lie on each other.", { pic });
  }),
  retry((r, l) => {
    const m = sgn(r, pick(r, [[1, 1], [2, 1], [3, 1], [1, 2], [3, 2], [4, 1]] as R[])), b1 = z(r, 1, 9), b2 = z(r, 1, 9), w1 = rW(r), w2 = rW(r), A = hO(m, b1, w1), E0 = hO(m, b2, w2), E = hU(E0, pick(r, m[1] === 1 ? [-1, 2, -2] : [-1, 1])); if (b1 === b2) return undefined; const u1 = ups(w1), u2 = ups(w2), k = u1 === u2 ? 2 : (u1 ? b1 < b2 : b2 < b1) ? 0 : 1;
    return tq(l, `${form(r, "The boundary lines are parallel. What do the solutions of this system look like?", "Both lines have the same slope. Where are the solutions of this system?")}${ABh(A, E)}`, PAR[k], shuffled(r, PAR.flatMap((o, i): TCand[] => (i === k ? [] : [[o, `A is ${u1 ? "above" : "below"} its line, and B is ${u2 ? "above" : "below"} its line.`]]))), `B is ${hS(E)}. ${k === 2 ? "Both parts lie on the same side of their lines, so one lies inside the other." : k === 0 ? `The y-intercepts are ${Z(b1)} and ${Z(b2)}: both parts share the strip between the lines.` : `The y-intercepts are ${Z(b1)} and ${Z(b2)}: the two parts have nothing in common.`}`);
  }),
  retry((r, l) => {
    const { s, A, E } = cr2(r, 9, 9), b = hP1(E), e = [A, b].map((h) => (h.s ? slo(slopeOf(h), icp(h)) : std(h.a, h.b, h.c))) as [El, El]; if (abs(s[0]) === abs(s[1]) || !b.c) return undefined; const bad = (p: XY): TCand => [pt(p), !onH(A, p) ? `This point is not on the boundary line of A: ${e[0].say(...p)}.` : `This point is not on the boundary line of B: ${e[1].say(...p)}.`], o: XY[] = [[s[1], s[0]], [0, icp(A)], [0, icp(E)], ...only(r, e[0], e[1], s), ...only(r, e[1], e[0], s), [s[0], -s[1]], [-s[0], s[1]]].filter((p) => !(onH(A, p as XY) && onH(E, p as XY))) as XY[];
    return pickQ(r, l, `${form(r, "The region of solutions has one corner. At which point is it?", "Where is the corner of the region that solves both?")}${ABh(A, b)}`, pt(s), o.map(bad), `The corner is where the boundary lines cross: ${e[0].say(...s)}, and ${e[1].say(...s)}.`);
  }),
  retry((r, l) => {
    const a = int(r, 1, 4), b = int(r, 1, 4), x0 = z(r, 1, 6), y0 = z(r, 1, 6), k = int(r, 1, 3), L = lcm(a, b) * k, w = L / a, h = L / b, c = a * x0 + b * y0 + L, v = (w * h) / 2; if (!c || !isI(v) || w > 14 || h > 14 || w === 1 || h === 1) return undefined; const T0 = `\nA:${NB}${nb(`x ≥ ${Z(x0)}`)}\nB:${NB}${nb(`y ≥ ${Z(y0)}`)}\nC:${NB}${hT({ a, b, c, w: "≤" })}`;
    return nu(r, l, `${form(r, "The solutions of A, B and C form a triangle. What is its area?", "Three inequalities make a triangle. How large is its area?")}${T0}`, v, [[2 * v, "Take half of base times height."], [w + h, "Multiply base and height, do not add them."], [(c * c) / (a * b) / 2, `The corner is at ${pt([x0, y0])}, not at (0, 0).`], [w * a * h / 2, "Divide by the number in front of x to find the base."]], `The corners are ${pt([x0, y0])}, ${pt([x0 + w, y0])} and ${pt([x0, y0 + h])}: ${w} ${X} ${h} ${D} 2 = ${v}.`);
  }),
];
/** the boundary line of an inequality */
function std1(h: H) { return slo(slopeOf(h), icp(h)).t; }

// ======================= 4.5.2 does (x, y) solve a system of inequalities? =======================
const JOB: { t: (p: number, q: number, H0: number, S: number) => string; p: XY; q: XY }[] = [
  { t: (p, q, H0, S) => `You work x hours in a café for $${p} an hour and y hours as a tutor for $${q} an hour. You want to work at most ${H0} hours and earn at least $${S}.`, p: [11, 16], q: [18, 32] },
  { t: (p, q, H0, S) => `A shop has room for at most ${H0} lamps. It earns $${p} with each of x desk lamps and $${q} with each of y floor lamps, and it wants at least $${S}.`, p: [6, 14], q: [17, 35] }];
const rHs = (r: Rnd): H => (half(r) ? hO(i1(z(r, 1, 5)), z(r, 1, 9), rW(r)) : re(() => { const h = rG(r, 7, 25); return h.a > 0 ? h : undefined; }));
/** an inequality near a pair that is true or false for it; sometimes the pair is on its line */
const hNr = (r: Rnd, p: XY, ok: boolean) => re(() => { const h = rHs(r), c = h.a * p[0] + h.b * p[1], k = r() < 0.3 ? hB(h, { c }) : h; return hv(k, p) === ok && abs(c - k.c) < 12 && k.c && (h.b !== 1 || !h.s || abs(k.c) < 25) ? k : undefined; });
const iss2: Gen[] = [
  retry((r, l) => { const p = xy(r, 1, 7), i = int(r, 0, 3), A = hNr(r, p, i < 2), E = hNr(r, p, i === 0 || i === 2); if (keyH(A) === keyH(E)) return undefined; return tq(l, `${form(r, `Test ${pt(p)} in both inequalities. What do you find?`, `Which inequalities does ${pt(p)} solve?`)}${ABh(A, E)}`, S4[i], shuffled(r, S4.flatMap((o, j): TCand[] => (j === i ? [] : [[o, (j < 2) !== (i < 2) ? `A is ${i < 2 ? "true" : "false"} for this point.` : `B is ${i === 0 || i === 2 ? "true" : "false"} for this point.`]]))), `In A, ${hW(A, p)}. In B, ${hW(E, p)}.`); }),
  retry((r, l) => { const A = rHs(r), E = rHs(r), P0 = near(r, 1, 7, 16), ok = P0.filter((p) => hv(A, p) && hv(E, p)), a = P0.filter((p) => hv(A, p) && !hv(E, p)), b = P0.filter((p) => !hv(A, p) && hv(E, p)); if (keyH(A) === keyH(E) || !ok.length || !a.length || !b.length || a.length + b.length < 3) return undefined; const o = [a[0], b[0], ...a.slice(1), ...b.slice(1)].slice(0, 3); return tq(l, `${form(r, "Which point solves both inequalities?", "Which point is a solution of this system?")}${ABh(A, E)}`, pt(ok[0]), shuffled(r, o.map((p): TCand => [pt(p), hv(A, p) ? `It solves A, but not B: ${hW(E, p)}.` : `It solves B, but not A: ${hW(A, p)}.`])), `In A, ${hW(A, ok[0])}. In B, ${hW(E, ok[0])}.`); }),
  retry((r, l) => {
    const p = xy(r, 1, 6), t = ([a, b]: [H, H]) => `${hX(a)} and ${hX(b)}`, k: [boolean, boolean][] = [[true, true], [true, false], [false, true], half(r) ? [false, false] : [true, false]], s = k.map(([a, b]): [H, H] => [hNr(r, p, a), hNr(r, p, b)]); if (s.some(([a, b]) => keyH(a) === keyH(b)) || new Set(s.map(t)).size < 4) return undefined;
    return tq(l, form(r, `Which system has the solution ${pt(p)}?`, `${pt(p)} solves only one of these systems. Which one?`), t(s[0]), shuffled(r, s.slice(1).map(([a, b]): TCand => [t([a, b]), hv(a, p) ? `The second inequality is not true: ${hW(b, p)}.` : `The first inequality is not true: ${hW(a, p)}.`])), `First, ${hW(s[0][0], p)}. Second, ${hW(s[0][1], p)}.`);
  }),
  retry((r, l) => {
    const c = pick(r, JOB), p = int(r, ...c.p), q = int(r, ...c.q), a = int(r, 4, 15), b = int(r, 4, 15), H0 = a + b + int(r, 0, 2), S = Math.floor((p * a + q * b) / 10) * 10, f = ([x, y]: XY) => x + y <= H0, g = ([x, y]: XY) => p * x + q * y >= S, t = ([x, y]: XY) => `x = ${x}, y = ${y}`, all: XY[] = []; if (a === b) return undefined; for (let x = 1; x <= H0 + 5; x++) for (let y = 1; y <= H0 + 5; y++) if (abs(x - a) + abs(y - b) < 9) all.push([x, y]);
    const hi = some(r, all.filter((v) => !f(v) && g(v)), 2), lo = some(r, all.filter((v) => f(v) && !g(v)), 2), sw: XY = [b, a], o = [...(!f(sw) || !g(sw) ? [sw] : []), hi[0], lo[0], hi[1], lo[1]].filter(Boolean).slice(0, 3); if (o.length < 3 || new Set(o.map(t)).size < 3) return undefined;
    return tq(l, `${c.t(p, q, H0, S)} ${form(r, "Which numbers fit?", "Which pair fits both conditions?")}`, t([a, b]), shuffled(r, o.map((v): TCand => [t(v), !f(v) ? `${v[0]} + ${v[1]} = ${v[0] + v[1]}, but at most ${H0} are allowed.` : `${p} ${X} ${v[0]} + ${q} ${X} ${v[1]} = ${p * v[0] + q * v[1]}, but at least ${S} dollars are needed.`])), `${a} + ${b} = ${a + b}, which is at most ${H0}. ${p} ${X} ${a} + ${q} ${X} ${b} = ${p * a + q * b}, which is at least ${S}.`);
  }),
  retry((r, l) => {
    const A = rHs(r), E = rHs(r), C = rHs(r), hs = [A, E, C], P0 = near(r, 1, 6, 24), ok = P0.filter((p) => hs.every((h) => hv(h, p))), one = [0, 1, 2].map((i) => P0.filter((p) => hs.every((h, j) => hv(h, p) === (j !== i)))); if (!ok.length || one.some((o) => !o.length) || new Set(hs.map(keyH)).size < 3) return undefined;
    return tq(l, `${form(r, "Which point solves all three inequalities?", "Only one of these points solves A, B and C. Which one?")}${ABh(A, E, C)}`, pt(ok[0]), shuffled(r, one.map((o, i): TCand => [pt(o[0]), `It does not solve ${"ABC"[i]}: ${hW(hs[i], o[0])}.`])), `In A, ${hW(A, ok[0])}. In B, ${hW(E, ok[0])}. In C, ${hW(C, ok[0])}.`);
  }),
  retry((r, l) => {
    const x = z(r, 1, 6), m1 = z(r, 1, 5), m2 = z(r, 1, 5), lo = int(r, -9, 6), hi = lo + int(r, 3, 12), b1 = lo - m1 * x, b2 = hi - m2 * x, w1: Rel = half(r) ? ">" : "≥", w2: Rel = half(r) ? "<" : "≤", a0 = w1 === ">" ? lo + 1 : lo, b0 = w2 === "<" ? hi - 1 : hi, v = b0 - a0 + 1, sw = half(r), A = hO(i1(m1), b1, w1), E = hO(i1(m2), b2, w2); if (m1 === m2 || !b1 || !b2 || v < 3) return undefined;
    return nu(r, l, `${form(r, `(${Z(x)}, k) solves this system, and k is an integer. How many values can k have?`, `For how many integers k is (${Z(x)}, k) a solution of this system?`)}${sw ? ABh(E, A) : ABh(A, E)}`, v, [[hi - lo + 1, `${w1 === ">" && w2 === "<" ? "Neither end counts" : "Not both ends count"}: look at the signs < and >.`], [hi - lo - 1, `${w1 === ">" || w2 === "<" ? "One end counts, too" : "Both ends count, too"}: ≤ and ≥ take the end in.`], [hi - lo, "Count the numbers, not the steps between the two ends."], [abs(hi), "That is one of the two ends. Count the integers between them."]].filter(([n]) => n !== v) as NC[], `For x = ${Z(x)}, k ${w1} ${Z(lo)} and k ${w2} ${Z(hi)}. From ${Z(a0)} to ${Z(b0)}, there are ${v} integers.`);
  }),
];

const QZ = { grs: Q6(...grs), ngr: Q6(...ngr), grw: Q6(...grw), iss: Q6(...iss), wsg: Q6(...wsg), sub: Q6(...sub), suw: Q6(...suw), nos: Q6(...nos), eli: Q6(...eli), anw: Q6(...anw), elw: Q6(...elw), any: Q6(...any), gli: Q6(...gli), wiw: Q6(...wiw), wig: Q6(...wig), sat: Q6(...sat), sfy: Q6(...sfy), sig: Q6(...sig), is2: Q6(...iss2) };
const IM: Record<keyof typeof QZ, IntroPart[]> = {
  grs: I("Where two graphs meet", "The solution of a system is the point that lies on both lines. If an equation has the form ax + by = c, solve it for y first, or find where the line crosses the axes. The crossing point can also lie between the lines of the grid: then test it in both equations. An equation such as 2x + 1 = x + 4 can be solved with a graph, too. Draw each side as a line. Where the lines cross, f(x) and g(x) are equal, and x is the solution.", "x + y = 300 and y = 2x: the lines cross at (100, 200), because 100 and 200 together are 300. **x = 100, y = 200**."),
  ngr: I("Cross, parallel or the same", "Two lines can cross once, never, or be the same line. So a system has one solution, no solution or infinitely many. Look at the slopes. If they are different, the lines cross, maybe far outside of the picture. If they are equal, look at the y-intercepts: different ones mean parallel lines, equal ones mean one line. Solve each equation for y to see both numbers. For three lines, a solution must lie on all three.", "y = 50x + 100 and 2y = 100x + 700: the second one is y = 50x + 350. **Same slope, other y-intercept: no solution**."),
  grw: I("Two stories, two lines", "Each line tells a story: where it starts and how much it changes for each step. Where the lines cross, both are equal. Before and after that, the gap between them tells how much more one has. The gap changes by the same amount in each step: the difference of the two rates. So you can also work out the gap past the edge of the picture. Always read on the axes what one space stands for.", "A gains 70 dollars a day, and B gains 30. They are equal on day 100. Ten days later, the gap is 10 times 40 dollars: **$400**."),
  iss: I("It must fit everywhere", "A pair (x, y) solves a system only if it makes every equation true. Put x and y into each equation, with parentheses around negative numbers. One equation that fails is enough to say no. If a pair has a letter, such as (k, k + 2), put it in the same way, and solve for the letter. A pair that solves A and B also solves their sum. And if two different pairs solve both linear equations, both belong to the same line.", "x + y = 500 and x − y = 100: for (300, 200) both are true. For (400, 100), only the first one is. **(300, 200) is the solution**."),
  wsg: I("From the picture to the equations", "For each line, find two points on the grid. The slope is the change of y divided by the change of x. The y-intercept is where the line crosses the y-axis. This gives y = mx + b. For the form ax + by = c, bring x to the left side. A vertical line is x = a number, and a horizontal line is y = a number. Test your equations with the crossing point: it must fit both.", "A line goes through (0, 100) and (10, 400): the slope is 300/10, which is 30. **y = 30x + 100**, or 30x − y = −100."),
  sub: I("Put an expression in", "Substitution means: replace a letter by an expression with the same value. If no letter stands alone, solve one equation for a letter first. Choose one with 1 or −1 in front. Write the expression in parentheses, because the number in front multiplies all of it. Then solve for the letter that is left, and use it to find the other one. You can also put in a whole piece, such as 3y, if both equations have it.", "x + y = 700 and 3x + 2y = 1,600: y = 700 − x, so 3x + 2(700 − x) = 1,600. This gives **x = 200, y = 500**."),
  suw: I("One amount in terms of the other", "Read the story, and give each unknown a letter. Look for a sentence that tells one amount with the help of the other one: “50 more than 3 times y” is 3y + 50. Put this into the second fact, such as a total, a perimeter or an interest. Be careful: the larger amount is not always x. For ages, add the years to both people. Interest of 4% is 0.04 times the amount. At the end, answer the question that was asked.", "x is 100 more than 2 times y, and together they are 7,000: 2y + 100 + y = 7,000. So y is 2,300, and **x is 4,700**."),
  nos: I("What is left at the end?", "Solve a system, and look at what is left. If the letters are gone and the rest is true, such as 700 = 700, every point of the line is a solution. If the rest is false, such as 700 = 900, there is no solution. You can see this without solving, too. If one equation is a multiple of the other one on both sides, they are the same line. If only the left side is a multiple, the lines are parallel. In all other cases there is one solution.", "2x + 3y = 100 and 20x + 30y = 700: the left side is 10 times as large, the right side is not. **No solution**."),
  eli: I("Make a letter disappear", "First write both equations in the same order: x, y, then the number. If a letter has the same number in front in both, subtract. If the numbers are opposites, add. If they are different, multiply the equations by whole numbers first, so that you reach their least common multiple. Multiply every part, also the right side. Decimals disappear if you multiply by 10 or 100. The answer can be a fraction.", "x + 2y = 900 and x + y = 500: subtract, and y = 400 is left. Then x is **100**."),
  anw: I("Find two facts", "Two unknowns need two facts. For a mixture, one fact is the total amount, and the other one is the amount of the pure part: percent times amount. With a current or wind, the two speeds are added one way and subtracted the other way. For break-even, costs and income are equal. If one starts later, compare the distances, not the times. If a number grows by 5%, it is multiplied by 1.05. Write both facts as equations, and choose your method.", "Costs of 9,000 dollars, and each piece brings 30 dollars: 9,000 ÷ 30, so **300 pieces** pay for everything."),
  elw: I("Compare two orders", "Write each fact as an equation with the same order of letters. If one thing appears equally often in both facts, subtract: the rest of the difference comes from the other thing. If not, multiply a fact first, like buying the same order twice. Then find the second price with one of the facts. If something takes points away, use a minus sign. Read what is asked: a price, a sum, or a time for both together.", "2 desks and 5 chairs cost $1,600, and 2 desks and 3 chairs cost $1,200. So 2 chairs cost $400, and **one chair costs $200**."),
  any: I("Choose your way", "First bring the equations to a simple form: get rid of parentheses and fractions. If a letter stands alone, use substitution. If the numbers in front of a letter are equal or opposite, use elimination. If the numbers in a system are letters, such as a and b, work in the same way, and treat them like numbers. If two fractions are equal, such as x/3 = y/5, then x is 3 times and y is 5 times the same number. Test your result in both equations.", "x/10 = y/30 and x + y = 800: x is 10k and y is 30k, so 40k = 800 and k is 20. **x = 200, y = 600**."),
  gli: I("Half of the plane", "The solutions of an inequality with x and y are all points on one side of a line. First draw the boundary line, as if the sign were =. For < and >, the line is dashed, because its points do not count. For ≤ and ≥, it is solid. Then solve for y: y > … is above the line, and y < … is below it. Or test a point beside the line, such as (0, 0): if it fits, shade its side.", "y ≥ 20x − 100: for (0, 0) this is 0 ≥ −100, which is true. So the line is **solid**, and the side of (0, 0) is shaded."),
  wiw: I("Limits in words", "“At most” and “no more than” mean ≤. “At least” means ≥. “Less than” and “more than” leave the limit itself out. Multiply each number of things by its price, weight or time, and add. If a part of the limit is already used, subtract it. All parts must have the same unit, for example minutes. For “at least 5 times as many x as y”, test with small numbers: x is the larger one, so x ≥ 5y.", "x tickets for $70 and y tickets for $90 bring at least $8,000: **70x + 90y ≥ 8,000**."),
  wig: I("Read the shaded side", "Find the equation of the boundary line first, from its y-intercept and its slope. Then look at the line: dashed means < or >, solid means ≤ or ≥. The shaded side tells the direction. If the part above the line is shaded, y is greater. For the form ax + by, test a point of the shaded side to find the sign, because the sign can be the other way around there. For a vertical line, right means that x is greater.", "The boundary line is y = 10x + 50, it is solid, and the part below is shaded: **y ≤ 10x + 50**."),
  sat: I("True or false?", "To test a point, put its x and y into the inequality, and compare the two sides. If the statement is true, the point is a solution. If both sides are equal, the point is on the boundary line: then ≤ and ≥ are true, but < and > are false. A test point also shows which side to shade. It must not lie on the line itself. If a coordinate is missing, put in the other one and solve the inequality.", "Test (100, 20) in x − 3y > 40: the left side is 100 − 60, which is 40. 40 > 40 is **false**, so the point is no solution."),
  sfy: I("Get y alone", "Solve an inequality for y in the same steps as an equation. Bring x to the right side, and everything with y to the left. Then divide by the number in front of y. Only if you multiply or divide by a negative number, the sign turns around: < becomes >, and ≤ becomes ≥. Divide every part on the right side. With parentheses, multiply first. With fractions, multiply by the denominators.", "50x − 10y < 700: subtract 50x, and −10y < −50x + 700. Divide by −10 and turn the sign: **y > 5x − 70**."),
  sig: I("Where both parts meet", "Each inequality has its own half plane. A solution of the system must lie in both, so look for the part where the two shadings lie on each other. The boundary lines cross at the corner of this region. If the lines are parallel, there can be a strip between them, no solution at all, or simply one of the half planes. Three inequalities can enclose a triangle. For its area, find the three corners first.", "y > 100 and y < 50 have parallel lines: no number is above 100 and below 50. **No solution**."),
  is2: I("Every condition counts", "A point solves a system of inequalities only if every inequality is true for it. Put x and y into each one. If a point lies on a boundary line, look at the sign: ≤ and ≥ allow it, < and > do not. One dashed line is enough to leave out the corner of a region. In a story, each condition is one inequality, such as a limit of time and a goal for money. A good plan fits both.", "x + y ≤ 100 and y > 60: for (40, 60), the sum is 100, which is allowed. But 60 > 60 is false: **(40, 60) is no solution**."),
};
const { CH, CU } = makers(QZ, IM);
export const CHAPTERS: GkChapter[] = [
  CH("4.1.1", "grs"), CH("4.1.2", "ngr"), CU("4.1.3", "grw"), CH("4.1.4", "iss"), CH("4.1.5", "wsg"),
  CH("4.2.1", "sub"), CU("4.2.2", "suw"), CH("4.2.3", "nos"),
  CH("4.3.1", "eli"), CU("4.3.2", "anw"), CU("4.3.3", "elw"), CH("4.3.4", "any"),
  CH("4.4.1", "gli"), CU("4.4.2", "wiw"), CH("4.4.3", "wig"), CH("4.4.4", "sat"), CH("4.4.5", "sfy"),
  CH("4.5.1", "sig"), CH("4.5.2", "is2"),
];
// for later Topics: inequalities with x and y as text, as a graph and as answers
export { cr2, gp, type H, hB, hG, hI, hO, hPic, hQ, hS, hT, hU, hv, hW, keyH, nH, stL };
