// Math mode M9, Grade 5 Topic 16
// ==== Topic 16: Geometric Measurement: Classify Two-Dimensional Figures (Common Core 5.G.B.3, 5.G.B.4, with 5.G.A.2,
// 5.NBT.B.7, 5.NF.A.1). Grade 4 Topic 16 names triangles and quadrilaterals from pictures on dot paper, lists every name
// and has true sentences ("Every square is a rhombus."). Here: the third angle from two (180° in all), kinds from two
// angles, from their sum or a relation; sides as decimals, fractions and in two units; equal angles and equal sides
// together; figures on the coordinate plane judged by their moves (parallel, square corner, same length) and finished
// with a missing corner; what a category has, its subcategories have too (a tree of names, which shapes must have it);
// which fact is enough, when one shape is another, a shape that shows a mistake, groups that share the squares. A trapezoid
// has exactly 1 pair of parallel sides (as in Grades 3 and 4). 16.1.2 has units: Metric and US. ====
import { type GkChapter, int, type Opt, pick, pickOne, type Rnd, shuffled } from "../gk";
import type { IntroPart, Level, Question } from "../course";
import { COL14, turn14 } from "../g1";
import { KITE15, PG15 } from "../g3/t15";
import type { CountPic, GeoShape } from "../../render/art-count";
import { by, C, type Cand, d3q, D3, form, type Gen, I, nq, Q6, re, type TCand, tq as tq0, vq, who, X } from "./shared";
import { alt, cap, GX, GY, op, pl, type Pt, same } from "./t14";

let US = false;
/** `tq` for answers that are sentences too: one period, not two */
const tq: typeof tq0 = (...a) => { const q = tq0(...a); return { ...q, right: q.right.replace(/\.\. /, ". ") }; };
type P = Pt[];
const sub = (a: Pt, b: Pt): Pt => [b[0] - a[0], b[1] - a[1]];
const add = (a: Pt, b: Pt): Pt => [a[0] + b[0], a[1] + b[1]];
const crs = (u: Pt, v: Pt) => u[0] * v[1] - u[1] * v[0];
const dot = (u: Pt, v: Pt) => u[0] * v[0] + u[1] * v[1];
const l2 = (u: Pt) => u[0] ** 2 + u[1] ** 2;
const side = (p: P, i: number) => sub(p[i % p.length], p[(i + 1) % p.length]);
const convex = (p: P) => { const s = p.map((_, i) => Math.sign(crs(side(p, i), side(p, i + 1)))); return s[0] !== 0 && s.every((x) => x === s[0]); };
/** a move in words: [3, −1] → "right 3, down 1" */
const mv = ([x, y]: Pt) => [x ? `${x > 0 ? "right" : "left"} ${Math.abs(x)}` : "", y ? `${y > 0 ? "up" : "down"} ${Math.abs(y)}` : ""].filter(Boolean).join(", ");
const an = (w: string) => (/^[aeiou]/.test(w) ? `an ${w}` : `a ${w}`);
/** "A", "A and C", "A, C, and E" */
const and = (l: (string | number)[]) => (l.length < 3 ? l.join(" and ") : `${l.slice(0, -1).join(", ")}, and ${l[l.length - 1]}`);

// ======================= figures on the coordinate plane =======================
type AK = "acute" | "right" | "obtuse";
type SK = "isosceles" | "scalene";
const angK = (p: P, i: number): AK => { const n = p.length, d = dot(sub(p[i], p[(i + n - 1) % n]), sub(p[i], p[(i + 1) % n])); return d > 0 ? "acute" : d === 0 ? "right" : "obtuse"; };
const triA = (p: P): AK => (p.some((_, i) => angK(p, i) === "right") ? "right" : p.some((_, i) => angK(p, i) === "obtuse") ? "obtuse" : "acute");
const triS = (p: P): SK => (new Set(p.map((_, i) => l2(side(p, i)))).size < 3 ? "isosceles" : "scalene");
/** two lengths that look different */
const far = (a: number, b: number) => Math.min(a, b) / Math.max(a, b) < 0.82;
/** an angle that is a right angle or clearly not one, and not too narrow */
const clear = (u: Pt, v: Pt) => { const c = dot(u, v) ** 2 / (l2(u) * l2(v)); return c === 0 || (c > 0.05 && c < 0.85); };
const size = (p: P): Pt => [Math.max(...p.map((v) => v[0])) - Math.min(...p.map((v) => v[0])), Math.max(...p.map((v) => v[1])) - Math.min(...p.map((v) => v[1]))];
const fits = (p: P) => { const [w, h] = size(p); return w >= 2 && h >= 2 && w <= 9 && h <= 5; };
/** a figure somewhere on the grid, off the axes */
const put = (rnd: Rnd, p: P): P => { const [w, h] = size(p), x0 = Math.min(...p.map((v) => v[0])), y0 = Math.min(...p.map((v) => v[1])), dx = int(rnd, 1, GX - w), dy = int(rnd, 1, GY - h); return p.map(([x, y]): Pt => [x - x0 + dx, y - y0 + dy]); };
const VS: P = [];
for (let x = -6; x <= 6; x++) for (let y = -5; y <= 5; y++) if (x * x + y * y >= 4) VS.push([x, y]);
let TRIS: Record<string, P[]> | undefined;
/** triangles whose kinds are clear to the eye, by both names */
const tris = () => {
  if (TRIS) return TRIS;
  TRIS = {};
  for (const u of VS) for (const v of VS) {
    const p: P = [[0, 0], u, v], l = [l2(u), l2(v), l2(sub(u, v))];
    if (crs(u, v) < 6 || !fits(p) || l[2] < 4 || p.some((_, i) => !clear(sub(p[i], p[(i + 1) % 3]), sub(p[i], p[(i + 2) % 3])))) continue;
    if ([[0, 1], [0, 2], [1, 2]].some(([i, j]) => l[i] !== l[j] && !far(l[i], l[j]))) continue;
    const k = `${triA(p)}, ${triS(p)}`; (TRIS[k] ??= []).push(p);
  }
  return TRIS;
};
const tri = (rnd: Rnd, a: AK, s: SK = pick(rnd, ["isosceles", "scalene"] as const)): P => put(rnd, pick(rnd, tris()[`${a}, ${s}`]));
type Cat = "square" | "rectangle" | "rhombus" | "parallelogram" | "trapezoid" | "quadrilateral";
const CATS: Cat[] = ["square", "rectangle", "rhombus", "parallelogram", "trapezoid"];
const nPar = (p: P) => [0, 1].filter((i) => crs(side(p, i), side(p, i + 2)) === 0).length;
const nRt = (p: P) => p.filter((_, i) => angK(p, i) === "right").length;
const allEq = (p: P) => p.every((_, i) => l2(side(p, i)) === l2(side(p, 0)));
const catOf = (p: P): Cat => (nPar(p) === 2 ? (nRt(p) === 4 ? (allEq(p) ? "square" : "rectangle") : allEq(p) ? "rhombus" : "parallelogram") : nPar(p) === 1 ? "trapezoid" : "quadrilateral");
/** every name that fits a shape with that best name */
const FITS: Record<Cat, Cat[]> = { square: ["quadrilateral", "parallelogram", "rectangle", "rhombus", "square"], rectangle: ["quadrilateral", "parallelogram", "rectangle"], rhombus: ["quadrilateral", "parallelogram", "rhombus"], parallelogram: ["quadrilateral", "parallelogram"], trapezoid: ["quadrilateral", "trapezoid"], quadrilateral: ["quadrilateral"] };
let QUADS: Record<Cat, P[]> | undefined;
const quads = () => {
  if (QUADS) return QUADS;
  QUADS = { square: [], rectangle: [], rhombus: [], parallelogram: [], trapezoid: [], quadrilateral: [] };
  for (const u of VS) for (const v of VS) {
    if (crs(u, v) < 4 || !clear(u, v)) continue;
    const p: P = [[0, 0], u, add(u, v), v];
    if (fits(p) && (l2(u) === l2(v) || far(l2(u), l2(v)))) QUADS[catOf(p)].push(p);
    // the side across from u longer or shorter, still parallel to it
    for (const k of [0.5, 1.5, 2, 1 / 3, 2 / 3]) {
      const w: Pt = [u[0] * k, u[1] * k], t: P = [[0, 0], u, add(v, w), v];
      if (!w.every(Number.isInteger) || !fits(t) || !convex(t) || nPar(t) !== 1 || l2(side(t, 1)) < 4 || t.some((_, i) => !clear(side(t, i), side(t, i + 1)))) continue;
      const a = side(t, 1), b = side(t, 3);
      if (crs(a, b) ** 2 / (l2(a) * l2(b)) > 0.08) QUADS.trapezoid.push(t);
    }
  }
  return QUADS;
};
/** a quadrilateral with no parallel sides, clearly */
const plain = (rnd: Rnd): P => re(() => {
  const p = Array.from({ length: 4 }, (): Pt => [int(rnd, 1, GX), int(rnd, 1, GY)]);
  if (!fits(p) || !convex(p) || p.some((_, i) => l2(side(p, i)) < 4 || !clear(side(p, i), side(p, i + 1)))) return undefined;
  return [0, 1].every((i) => crs(side(p, i), side(p, i + 2)) ** 2 / (l2(side(p, i)) * l2(side(p, i + 2))) > 0.08) ? p : undefined;
});
const quad = (rnd: Rnd, c: Cat): P => { if (c === "quadrilateral") return plain(rnd); const p = put(rnd, pick(rnd, quads()[c])), k = int(rnd, 0, 3); return [...p.slice(k), ...p.slice(0, k)]; };
const L4 = ["A", "B", "C", "D"];
const fig = (p: P): Partial<Question> => pl(p.map(([x, y], i): [number, number, string] => [x, y, L4[i]]), { loop: p });
const on = (p: Pt) => p[0] >= 0 && p[1] >= 0 && p[0] <= GX && p[1] <= GY;
const PARW = ["no parallel sides", "exactly 1 pair of parallel sides", "2 pairs of parallel sides"];
const hasW = (p: P) => { const r = nRt(p), k = nPar(p); return k < 2 ? `It has ${PARW[k]}.` : `It has 2 pairs of parallel sides, ${r ? "4 right angles" : "no right angles"}, and ${allEq(p) ? "4 equal sides" : "sides that are not all equal"}.`; };
const DEFW: Record<Cat, string> = {
  square: "A square needs 4 right angles and 4 equal sides.", rectangle: "A rectangle needs 4 right angles.", rhombus: "A rhombus needs 4 equal sides.",
  parallelogram: "A parallelogram needs 2 pairs of parallel sides.", trapezoid: "A trapezoid has exactly 1 pair of parallel sides.", quadrilateral: "Every shape with 4 sides is a quadrilateral.",
};
/** the best name of a quadrilateral */
function bestQ(rnd: Rnd, level: Level, q: string, c: Cat, why: string, ex: Partial<Question> = {}) {
  const o = shuffled(rnd, ([...CATS, "quadrilateral"] as Cat[]).filter((x) => x !== c));
  return tq(level, q, c, o.map((x): TCand => [x, FITS[c].includes(x) ? "That name fits, but another one says more." : DEFW[x]]), why, ex);
}
/** Which point? The right one, and near points that do not work (`ok` is false), each with what is wrong with it (`bad`). */
function ptQ(rnd: Rnd, level: Level, q: string, a: Pt, slips: Pt[], ok: (p: Pt) => boolean, bad: (p: Pt) => string, why: string, ex: Partial<Question>, given: P) {
  const near: P = [], wide: P = [];
  for (let x = -5; x <= 5; x++) for (let y = -4; y <= 4; y++) (Math.abs(x) < 3 && Math.abs(y) < 3 ? near : wide).push([a[0] + x, a[1] + y]);
  const use = [...shuffled(rnd, slips), ...shuffled(rnd, near), ...shuffled(rnd, wide)].filter((p) => on(p) && !same(p, a) && !given.some((g) => same(g, p)) && !ok(p));
  return tq(level, q, op(a), use.map((p): TCand => [op(p), bad(p)]), why, ex);
}
const hcf = (a: number, b: number): number => (b ? hcf(b, a % b) : Math.abs(a));
const prim = ([x, y]: Pt): Pt => { const h = hcf(x, y); return [x / h, y / h]; };
const times = ([x, y]: Pt, k: number): Pt => [x * k, y * k];
/** two points of the grid, a slanted or straight side */
const seg = (rnd: Rnd, lo = 2): [Pt, Pt] => re(() => { const a: Pt = [int(rnd, 1, GX), int(rnd, 1, GY)], u: Pt = [int(rnd, -5, 5), int(rnd, -4, 4)], b = add(a, u); return on(b) && b[0] > 0 && b[1] > 0 && l2(u) >= lo * lo && u[0] !== 0 && u[1] !== 0 && l2(u) <= 26 ? [a, b] : undefined; });
const AT = ["A", "B", "C"];
const pts = (p: P): [number, number, string][] => p.map(([x, y], i) => [x, y, AT[i]]);

// ======================= 16.1.1: acute, right, and obtuse triangles =======================
const kindA = (l: number[]): AK => { const m = Math.max(...l); return m > 90 ? "obtuse" : m === 90 ? "right" : "acute"; };
const saysA = (l: number[]) => { const m = Math.max(...l), k = kindA(l); return `The largest angle is ${m}°, so the triangle is ${k}.`; };
/** two angles whose third is clear: exactly 90° or at least 4° away from it */
const twoA = (rnd: Rnd, k: AK): [number, number, number] => re(() => {
  const a = int(rnd, 18, 88), b = k === "right" ? 90 - a : int(rnd, 18, 88), c = 180 - a - b;
  return b >= 15 && c >= 15 && new Set([a, b, c]).size === 3 && kindA([a, b, c]) === k && [a, b, c].every((v) => v === 90 || Math.abs(v - 90) > 3) ? [a, b, c] : undefined;
});
const KS: AK[] = ["acute", "right", "obtuse"];
const THING = ["sail", "road sign", "garden bed", "flag"];
const kindQ = (rnd: Rnd, level: Level, q: string, l: number[], work: string) => {
  const k = kindA(l);
  return tq(level, q, k, [...shuffled(rnd, KS.filter((x) => x !== k)).map((x): TCand => [x, { acute: "An acute triangle has 3 angles smaller than 90°.", right: "A right triangle has one angle of exactly 90°.", obtuse: "An obtuse triangle has one angle larger than 90°." }[x]]), ["no such triangle", "The 3 angles add up to 180°, so it can be drawn."]], `${work} ${saysA(l)}`);
};
const aThird: Gen = (rnd, level) => {
  const [a, b, c] = twoA(rnd, pick(rnd, KS));
  return nq(level, form(rnd, `Two angles of a triangle are ${a}° and ${b}°. How many degrees is the third angle?`, `A ${pick(rnd, THING)} is a triangle with angles of ${a}° and ${b}°. How many degrees is its third angle?`), c,
    shuffled(rnd, [[a + b, "That is the sum of the two angles; subtract it from 180."], [180 - a, `Take away ${b} too.`], [180 - b, `Take away ${a} too.`], [Math.abs(a - b), "That is the difference of the two angles."], [c - 10, "Check the tens of the subtraction."]] as Cand[]), `${a} + ${b} = ${a + b}, and 180 − ${a + b} = ${c}.`);
};
const aRight: Gen = (rnd, level) => {
  const a = re(() => { const v = int(rnd, 17, 73); return Math.abs(v - 45) > 2 ? v : undefined; });
  return nq(level, form(rnd, `One angle of a right triangle is ${a}°. How many degrees is the other acute angle?`, `A ramp, the floor, and a wall make a right triangle. One angle is ${a}°. How many degrees is the other acute angle?`), 90 - a,
    shuffled(rnd, [[180 - a, "Take away the right angle, 90°, too."], [100 - a, "The two acute angles add up to 90°, not 100°."], [90 + a, "Subtract from 90; do not add."], [80 - a, "Check the tens of the subtraction."]] as Cand[]), `The right angle leaves 180 − 90 = 90 for the other two, and 90 − ${a} = ${90 - a}.`);
};
const aKind: Gen = (rnd, level) => {
  const l = twoA(rnd, pick(rnd, KS)), [a, b] = l;
  return kindQ(rnd, level, form(rnd, `Two angles of a triangle are ${a}° and ${b}°. What kind of triangle is it?`, `A triangular ${pick(rnd, THING)} has angles of ${a}° and ${b}°. What kind of triangle is it?`), l, `The third angle is 180 − ${a + b} = ${l[2]} degrees.`);
};
const aPair: Gen = (rnd, level) => {
  const k = pick(rnd, KS), low = (z: AK) => re(() => { const l = twoA(rnd, z); return l[0] < 87 && l[1] < 87 ? l : undefined; }), f = (l: number[]) => `${l[0]}° and ${l[1]}°`, R = low(k), W = KS.filter((x) => x !== k).flatMap((x) => [low(x), low(x)]);
  return tq(level, form(rnd, `Each answer gives two angles of a triangle. Which triangle is ${k}?`, `You know only two angles of each triangle. Which one is ${an(k)} triangle?`), f(R), shuffled(rnd, W).map((l): TCand => [f(l), `Its third angle is 180 − ${l[0] + l[1]} = ${l[2]} degrees: ${kindA(l)}.`]), `With ${f(R)}, the third angle is 180 − ${R[0] + R[1]} = ${R[2]} degrees: ${k}.`);
};
const aWhere: Gen = (rnd, level) => {
  const w = pick(rnd, ["right", "obtuse"] as const), k: AK = rnd() < 0.8 ? w : "acute", p = tri(rnd, k), i = p.findIndex((_, j) => angK(p, j) === w), R = i < 0 ? "none of them" : `angle ${L4[i]}`;
  const why = i < 0 ? "All 3 angles are smaller than a square corner." : w === "right" ? `The sides that meet at ${L4[i]} make a square corner.` : `The sides that meet at ${L4[i]} open wider than a square corner.`;
  return tq(level, `Which angle of triangle ABC is ${w === "right" ? "a right angle" : "obtuse"}?`, R, [...shuffled(rnd, [0, 1, 2]).filter((j) => j !== i).map((j): TCand => [`angle ${L4[j]}`, `Angle ${L4[j]} is smaller than a square corner: it is acute.`]), ["none of them", "One of the angles is not acute."]], why, fig(p));
};
/** the turned move: a square corner */
const turnW = (u: Pt, v: Pt) => `AB goes ${mv(u)}, and AC goes ${mv(v)}`;
const aC: Gen = (rnd, level) => {
  const [a, b, c] = re(() => { const [a, b] = seg(rnd), u = prim(sub(a, b)), c = add(a, times([-u[1], u[0]], pick(rnd, [-3, -2, -1, 1, 2, 3]))); return on(c) && c[0] > 0 && c[1] > 0 && l2(sub(a, c)) >= 4 ? [a, b, c] : undefined; }), u = sub(a, b);
  const ok = (p: Pt) => dot(sub(a, p), u) === 0;
  return ptQ(rnd, level, "Triangle ABC has a right angle at A. Which point can be C?", c, [add(a, [u[1], u[0]]), add(a, [u[0], -u[1]]), add(b, [-u[1], u[0]]), add(b, [u[1], -u[0]])], ok, (p) => `There, ${turnW(u, sub(a, p))}: no square corner.`, `${turnW(u, sub(a, c))}: the two moves trade places and one turns around, so they make a square corner.`, pl(pts([a, b]), { lns: [{ p: [a, b] }] }), [a, b]);
};
const aSteps: Gen = (rnd, level) => {
  if (rnd() < 0.5) {
    const [a, d] = re(() => { const a = int(rnd, 21, 70), k = pick(rnd, KS), d = k === "right" && a < 40 ? 90 - 2 * a : int(rnd, 6, 45), l = [a, a + d, 180 - 2 * a - d]; return d > 4 && l[2] >= 15 && kindA(l) === k && l.every((v) => v === 90 || Math.abs(v - 90) > 3) ? [a, d] : undefined; }), l = [a, a + d, 180 - 2 * a - d];
    return kindQ(rnd, level, `One angle of a triangle is ${a}°. The second angle is ${d}° larger. What kind of triangle is it?`, l, `The angles are ${a}°, ${a + d}°, and 180 − ${2 * a + d} = ${l[2]} degrees.`);
  }
  const [a, m] = re(() => { const m = int(rnd, 2, 4), k = pick(rnd, KS), a = k === "right" ? 90 / (m + (rnd() < 0.5 ? 1 : 0)) : int(rnd, 15, 40), l = [a, m * a, 180 - (m + 1) * a]; return Number.isInteger(a) && l[2] >= 15 && kindA(l) === k && l.every((v) => v === 90 || Math.abs(v - 90) > 3) ? [a, m] : undefined; }), l = [a, m * a, 180 - (m + 1) * a];
  return kindQ(rnd, level, `One angle of a triangle is ${a}°. The second angle is ${m} times as large. What kind of triangle is it?`, l, `The angles are ${a}°, ${m * a}°, and 180 − ${(m + 1) * a} = ${l[2]} degrees.`);
};
const aSum: Gen = (rnd, level) => {
  const k = pick(rnd, KS), S = k === "right" ? 90 : k === "acute" ? int(rnd, 94, 118) : int(rnd, 40, 86), L = 180 - S;
  return kindQ(rnd, level, form(rnd, `The two smallest angles of a triangle add up to ${S}°. What kind of triangle is it?`, `Together, the two smallest angles of a triangle measure ${S}°. What kind of triangle is it?`), [L], `180 − ${S} = ${L} degrees are left for the third angle.`);
};
const RAT: [number, number][] = [[2, 3], [3, 5], [2, 6], [4, 5], [3, 6], [3, 8], [5, 6], [4, 7], [4, 10], [6, 8], [2, 9], [4, 4], [2, 2]];
const aRatio: Gen = (rnd, level) => {
  const [m, n] = pick(rnd, RAT), s = 1 + m + n, a = 180 / s, big = m !== n && rnd() < 0.5, T = (k: number) => (k === 2 ? "twice" : `${k} times`);
  const how = `1 + ${m} + ${n} = ${s} equal parts make 180°, and 180 ÷ ${s} = ${a}${big ? `. The largest angle is ${n} ${X} ${a} = ${n * a}` : ""}.`;
  return nq(level, `In a triangle, the second angle is ${T(m)} the first, and the third is ${T(n)} the first. How many degrees is the ${big ? "largest" : "first"} angle?`, big ? n * a : a,
    shuffled(rnd, (big ? [[a, "That is the first angle."], [m * a === n * a ? 180 - a : m * a, "That is not the largest angle."], [180 - n * a, "That is the sum of the other two angles."], [(n + 1) * a, "That is one part too many."]] : [[60, "The three angles are not equal."], [180 / (m + n), "Count the first angle as a part too."], [m * a, "That is the second angle."], [a - 5, "Divide 180 by the number of parts again."], [n * a, "That is the third angle."]]) as Cand[]), how);
};

// ======================= 16.1.2: scalene, isosceles, and equilateral triangles (Metric and US) =======================
const fr = (v: number) => { const w = Math.floor(v / 4), r = v % 4, f = ["", "1/4", "1/2", "3/4"][r]; return r ? `${w ? `${w} ` : ""}${f}` : String(w); };
/** a length kept in tenths (Metric) or in quarters (US) */
const len = (v: number) => (US ? fr(v) : D3(v * 100));
/** the same length written another way: 2.5 → 2.50, 1/2 → 2/4 */
const alias = (v: number) => (US ? fr(v).replace("1/2", "2/4").replace("1/4", "2/8").replace("3/4", "6/8") : v % 10 ? `${D3(v * 100)}0` : `${D3(v * 100)}.0`);
const un = () => (US ? "inches" : "centimeters");
const canT = (l: number[]) => 2 * Math.max(...l) < l.reduce((a, b) => a + b, 0) - 3;
const three = (rnd: Rnd, k: SK, lo: number, hi: number): number[] => re(() => { const a = int(rnd, lo, hi), b = int(rnd, lo, hi), c = k === "isosceles" ? a : int(rnd, lo, hi); return canT([a, b, c]) && new Set([a, b, c]).size === (k === "isosceles" ? 2 : 3) ? [a, b, c] : undefined; });
const sPick: Gen = (rnd, level) => {
  const k = pick(rnd, ["isosceles", "scalene"] as SK[]), [lo, hi] = US ? [9, 39] : [21, 98];
  // the two equal sides are written in two ways; a scalene triangle has two lengths that look alike
  const iso = () => { const [a, b] = re(() => { const l = three(rnd, "isosceles", lo, hi); return !US || l[0] % 4 ? l : undefined; }); return shuffled(rnd, [len(a), alias(a), len(b)]); };
  const sca = () => { const [a, b, c] = re(() => { const l = three(rnd, "scalene", lo, hi); return Math.abs(l[0] - l[1]) <= 2 && (US ? l[0] % 4 && l[1] % 4 : true) ? l : undefined; }); return shuffled(rnd, [len(a), len(b), US && rnd() < 0.3 && c % 4 ? alias(c) : len(c)]); };
  const f = (l: string[]) => l.join(", "), R = f(k === "isosceles" ? iso() : sca()), W = Array.from({ length: 5 }, () => f(k === "isosceles" ? sca() : iso()));
  return tq(level, form(rnd, `Sides are given in ${un()}. Which triangle is ${k}?`, `Which of these triangles is ${k}? The sides are in ${un()}.`), R, W.map((o): TCand => [o, k === "isosceles" ? "No two of these lengths are equal." : "Two of these lengths are equal; they are only written in different ways."]), k === "isosceles" ? "The isosceles triangle has two equal lengths, written in two ways." : "The scalene triangle has 3 different lengths.");
};
const sPer: Gen = (rnd, level) => {
  const s = US ? re(() => { const v = int(rnd, 14, 75); return v % 4 ? v : undefined; }) : re(() => { const v = int(rnd, 34, 189); return v % 10 ? v : undefined; }), p = 3 * s;
  return vq(level, form(rnd, `An equilateral triangle has a perimeter of ${len(p)} ${un()}. How long is each side, in ${un()}?`, `Three equal sides make a triangle with a perimeter of ${len(p)} ${un()}. How many ${un()} long is one side?`), len(s),
    shuffled(rnd, [[len(3 * p), "Divide the perimeter by 3; do not multiply."], [len(s + (US ? 4 : 10)), "That is 1 too much."], [len(s - (US ? 4 : 10)), "That is 1 too little."], [len(2 * s), "That is the length of two sides."], [len(s + 1), "Three of these make a little more than the perimeter."]]), `All 3 sides are equal: ${len(p)} ÷ 3 = ${len(s)}.`);
};
const sEach: Gen = (rnd, level) => {
  const [e, b] = re(() => { const e = US ? int(rnd, 14, 60) : int(rnd, 35, 160), b = US ? int(rnd, 6, 50) : int(rnd, 15, 140); return b < e - 3 && (US ? e % 4 : e % 10) ? [e, b] : undefined; }), p = 2 * e + b;
  return vq(level, form(rnd, `An isosceles triangle has a perimeter of ${len(p)} ${un()}. Its shortest side is ${len(b)} ${un()}. How long is each of its equal sides, in ${un()}?`, `The perimeter of an isosceles triangle is ${len(p)} ${un()}. The side that is shorter than the two equal sides is ${len(b)} ${un()}. How many ${un()} long is each equal side?`), len(e),
    [...shuffled(rnd, [[len(2 * e), "That is both equal sides together; divide by 2."], [len(b), "That is the shortest side."], [len(p - 2 * b), "The two equal sides are the long ones; take away the short side only once."], [len(p + b), "Subtract the short side from the perimeter."]] as TCand[]), [len(e + 1), "Check the subtraction again."]], `${len(p)} − ${len(b)} = ${len(2 * e)} for the two equal sides, and ${len(2 * e)} ÷ 2 = ${len(e)}.`);
};
const NM = ["only scalene", "only isosceles", "isosceles and equilateral", "scalene and isosceles"];
const sNames: Gen = (rnd, level) => {
  const n = int(rnd, 1, 3), st = US ? 6 : 1, lo = US ? 3 : 32, hi = US ? 11 : 95;
  const l = re(() => { const a = int(rnd, lo, hi) * st, b = n === 1 ? a : int(rnd, lo, hi) * st, c = n < 3 ? a : int(rnd, lo, hi) * st; return new Set([a, b, c]).size === n && canT([a, b, c]) ? [a, c, b] : undefined; });
  const big = (v: number) => (US ? `${fr(v / 3).replace(" ", "\u00a0")}\u00a0ft` : `${D3(v * 10)}\u00a0m`), small = (v: number) => (US ? `${v}\u00a0in.` : `${v}\u00a0cm`);
  // one of the equal sides (or one side) is in the bigger unit
  const t = shuffled(rnd, [big(l[0]), small(l[1]), small(l[2])]), R = n === 1 ? NM[2] : n === 2 ? NM[1] : NM[0], why = `${big(l[0])} = ${small(l[0])}${US ? "" : "."} In one unit the sides are ${and(l)}. ${n === 1 ? "All 3 are equal; with at least 2 equal sides it is isosceles too." : n === 2 ? "Exactly 2 are equal." : "No two are equal."}`;
  const end = t[2].endsWith(".") ? "" : ".";
  return tq(level, form(rnd, `A triangle has sides of ${t[0]}, ${t[1]}, and ${t[2]}${end} Which names fit it?`, `The sides of a triangular ${pick(rnd, THING)} are ${t[0]}, ${t[1]}, and ${t[2]}${end} Which names fit it?`), R, shuffled(rnd, NM.filter((x) => x !== R)).map((x): TCand => [x, x === NM[3] ? "No triangle is both: scalene means no equal sides." : x === NM[2] ? "Equilateral means that all 3 sides are equal." : x === NM[1] ? (n === 1 ? "It is isosceles, but another name fits too." : "Change every side to one unit and compare.") : "Scalene means that no two sides are equal."]), why);
};
const sPoint: Gen = (rnd, level) => {
  const [a, b, c] = re(() => { const [a, b] = seg(rnd), [x, y] = sub(a, b); if (Math.abs(x) === Math.abs(y)) return undefined; const c = add(a, pick(rnd, [[-x, y], [x, -y], [y, x], [-y, -x], [y, -x], [-y, x]] as P)); return on(c) && c[0] > 0 && c[1] > 0 && Math.abs(crs(sub(a, b), sub(a, c))) >= 4 ? [a, b, c] : undefined; }), u = sub(a, b), w = (v: Pt) => { const [m, n] = [Math.abs(v[0]), Math.abs(v[1])].sort((i, j) => i - j); return m ? `${m} spaces one way and ${n} the other`.replace(/^1 spaces/, "1 space") : `${n} space${n === 1 ? "" : "s"} straight`; };
  return ptQ(rnd, level, "AB and AC are the equal sides of isosceles triangle ABC. Which point can be C?", c, [add(a, [Math.sign(u[0]) * (Math.abs(u[0]) + Math.abs(u[1])), 0]), add(b, [u[1], u[0]]), add(a, [-u[0], u[1] + Math.sign(u[1])]), add(a, [u[0] + 1, -u[1]])], (p) => l2(sub(a, p)) === l2(u) || crs(u, sub(a, p)) === 0, (p) => `From A to that point is ${w(sub(a, p))}: another length than AB.`, `From A to B and from A to C is ${w(u)}: the same length.`, pl(pts([a, b]), { lns: [{ p: [a, b] }] }), [a, b]);
};
const sFence: Gen = (rnd, level) => {
  const U = US ? 4 : 10, u = US ? "yard" : "meter", more = rnd() < 0.5;
  const [e, d, c] = re(() => { const e = US ? int(rnd, 26, 75) : int(rnd, 62, 185), d = US ? int(rnd, 5, 20) : int(rnd, 12, 48), c = int(rnd, 3, 9), t = more ? e + d : e - d, p = 2 * e + t; return e % U && d % U && t > U * 2 && canT([e, e, t]) && (p * c) % U === 0 ? [e, d, c] : undefined; }), t = more ? e + d : e - d, p = 2 * e + t, M = (v: number) => (Number.isInteger(v / U) ? `$${v / U}` : `$${(v / U).toFixed(2)}`);
  return vq(level, `Two sides of a triangular garden are ${len(e)} ${u}s each. The third side is ${len(d)} ${u}s ${more ? "longer" : "shorter"}. A fence costs $${c} per ${u}. How much is a fence around the garden?`, M(p * c),
    [...shuffled(rnd, [[M((e + t) * c), "That fences only one of the equal sides."], [M((3 * e) * c), `The third side is ${more ? "longer" : "shorter"} than the others.`], [M((2 * e + d) * c), `The third side is not ${len(d)}; it is ${len(d)} ${more ? "longer" : "shorter"}.`], [M((more ? 3 * e - d : 3 * e + d) * c), `The third side is ${more ? "longer" : "shorter"}, not ${more ? "shorter" : "longer"}.`], [M(2 * e * c), "That leaves out the third side."], [M((p + U) * c), `That is 1 ${u} too much.`]] as TCand[])], `The third side is ${len(e)} ${more ? "+" : "−"} ${len(d)} = ${len(t)}. The perimeter is ${len(p)} ${u}s, and ${len(p)} ${X} ${c} = ${M(p * c).slice(1)}.`);
};
const sWire: Gen = (rnd, level) => {
  const [s, e] = re(() => { const s = US ? int(rnd, 17, 58) : int(rnd, 41, 155), e = US ? int(rnd, 14, 70) : int(rnd, 35, 190), t = 3 * s - 2 * e; return (US ? s % 4 : s % 10) && t > 4 && t !== e && t !== s && e !== s && canT([e, e, t]) ? [s, e] : undefined; }), t = 3 * s - 2 * e;
  return vq(level, `A wire just makes an equilateral triangle with sides of ${len(s)} ${un()}. The same wire then makes an isosceles triangle with two sides of ${len(e)} ${un()}. How many ${un()} long is its third side?`, len(t),
    shuffled(rnd, [[len(s), "That is a side of the first triangle."], [len(3 * s - e > 0 ? 3 * s - e : s + 1), "Take away both equal sides, not just one."], [len(2 * e), "That is the two equal sides together."], [len(3 * s), "That is the whole wire."]]), `The wire is 3 ${X} ${len(s)} = ${len(3 * s)} long. Two sides use 2 ${X} ${len(e)} = ${len(2 * e)}, and ${len(3 * s)} − ${len(2 * e)} = ${len(t)}.`);
};

// ======================= 16.1.3: classify triangles by angles and sides together =======================
const bothQ = (rnd: Rnd, level: Level, q: string, a: AK, s: SK, why: string, ex: Partial<Question> = {}) => {
  const o: SK = s === "isosceles" ? "scalene" : "isosceles";
  return tq(level, q, `${a}, ${s}`, shuffled(rnd, [...KS.filter((x) => x !== a).map((x): TCand => [`${x}, ${s}`, "The name for the angles is wrong."]), [`${a}, ${o}`, "The name for the sides is wrong."], [`${KS.find((x) => x !== a)!}, ${o}`, "Both names are wrong."]] as TCand[]), why, ex);
};
const EQS = { isosceles: "exactly two of its sides are equal", scalene: "no two of its sides are equal" };
const cDesc: Gen = (rnd, level) => {
  const a = pick(rnd, KS), s = pick(rnd, ["isosceles", "scalene"] as SK[]), L = a === "right" ? 90 : a === "acute" ? int(rnd, 64, 87) : int(rnd, 93, 145);
  return bothQ(rnd, level, form(rnd, `The largest angle of a triangle is ${L}°, and ${EQS[s]}. Which two names fit it?`, `In a triangular ${pick(rnd, THING)}, the largest angle is ${L}°, and ${EQS[s]}. Which two names fit it?`), a, s, `${saysA([L])} ${cap(EQS[s])}, so it is ${s}.`);
};
const cPlane: Gen = (rnd, level) => {
  const a = pick(rnd, KS), s = pick(rnd, ["isosceles", "scalene"] as SK[]), p = tri(rnd, a, s), i = p.findIndex((_, j) => angK(p, j) === a), e = [0, 1, 2].find((j) => l2(side(p, j)) === l2(side(p, j + 1))), nm = (j: number) => `${L4[j % 3]}${L4[(j + 1) % 3]}`;
  return bothQ(rnd, level, form(rnd, "Which two names fit triangle ABC?", "How do you classify triangle ABC by its angles and by its sides?"), a, s, `${a === "acute" ? "All 3 angles are smaller than a square corner" : a === "right" ? `Angle ${L4[i]} is a square corner` : `Angle ${L4[i]} is wider than a square corner`}, and ${e === undefined ? "the 3 sides have different lengths" : `${nm(e)} and ${nm(e + 1)} are equal`}.`, fig(p));
};
const cIso2: Gen = (rnd, level) => {
  const s = pick(rnd, ["isosceles", "scalene"] as SK[]), k = pick(rnd, KS);
  const l = s === "scalene" ? twoA(rnd, k) : re(() => { const e = k === "right" ? 45 : int(rnd, 20, 82), t = 180 - 2 * e, z = rnd() < 0.3 ? [e, e, t] : shuffled(rnd, [e, t]).concat(e); return kindA(z) === k && e !== t && (t === 90 || Math.abs(t - 90) > 3) ? z as [number, number, number] : undefined; });
  const [a, b, c] = l;
  return bothQ(rnd, level, form(rnd, `Two angles of a triangle are ${a}° and ${b}°. Which two names fit the triangle?`, `A triangle has angles of ${a}° and ${b}°. Which two names fit it?`), k, s, `The third angle is 180 − ${a + b} = ${c} degrees. ${saysA(l)} ${s === "isosceles" ? "Two angles are equal, so the two sides across from them are equal." : "The 3 angles are different, so the 3 sides are different."}`);
};
const MUST: [string, string[], [string, string][]][] = [
  ["right isosceles triangle", ["It has two 45° angles.", "Its equal angles are 45° each."], [["It has two 90° angles.", "Two right angles leave 0° for the third."], ["All its sides are equal.", "Then all its angles would be 60°."], ["One of its angles is 30°.", "Its two equal angles share 90°."], ["No two angles are equal.", "Across from equal sides are equal angles."]]],
  ["equilateral triangle", ["Each of its angles is 60°.", "It is isosceles too.", "It is an acute triangle."], [["One of its angles is 90°.", "Its 3 angles are equal."], ["It is a scalene triangle.", "Its 3 sides are equal."], ["One of its angles is obtuse.", "Its 3 angles are equal."], ["Only 2 angles are equal.", "Its 3 sides are equal, so its 3 angles are equal."]]],
  ["right scalene triangle", ["Its acute angles are different.", "Its 2 acute angles differ."], [["It has two 45° angles.", "Then two of its sides would be equal."], ["One of its angles is obtuse.", "The right angle leaves only 90° for the other two."], ["Two of its sides are equal.", "Scalene means that no two sides are equal."], ["Each of its angles is 60°.", "One of its angles is 90°."]]],
  ["obtuse isosceles triangle", ["Its equal angles are acute.", "Its 2 acute angles are equal."], [["Its equal angles are obtuse.", "Two obtuse angles are more than 180° already."], ["One of its angles is 90°.", "An obtuse angle leaves less than 90° for the other two."], ["All its sides are equal.", "Then all its angles would be 60°."], ["No two angles are equal.", "Across from equal sides are equal angles."]]],
  ["obtuse scalene triangle", ["Its 2 acute angles differ.", "Its acute angles are different."], [["It has 2 obtuse angles.", "Two obtuse angles are more than 180° already."], ["Two of its angles are equal.", "Then two of its sides would be equal."], ["One of its angles is 90°.", "An obtuse angle leaves less than 90° for the other two."], ["Each of its angles is 60°.", "One of its angles is larger than 90°."]]],
];
const cMust: Gen = (rnd, level) => {
  const [t, T, F] = pick(rnd, MUST), R = pick(rnd, T);
  return tq(level, form(rnd, `Which sentence is true of every ${t}?`, `You draw ${an(t)}. What must be true of it?`), R, shuffled(rnd, F), "The angles add up to 180°, and equal sides go with equal angles.");
};
const cVertex: Gen = (rnd, level) => {
  const L = 2 * int(rnd, 47, 75), e = (180 - L) / 2;
  return nq(level, form(rnd, `The largest angle of an isosceles triangle is ${L}°. How many degrees is each of its two equal angles?`, `The top angle of an isosceles roof is ${L}°. The other two angles are equal. How many degrees is each of them?`), e, shuffled(rnd, [[180 - L, "That is both equal angles together; divide by 2."], [L / 2, "That is half of the largest angle."], [180 - L - 10 > e ? 180 - L - 10 : e + 10, "Check the subtraction."], [Math.abs(L - 90), "That is how far the angle is from 90°."], [e - 5, "Two of these are not enough."]] as Cand[]), `180 − ${L} = ${180 - L} for both, and ${180 - L} ÷ 2 = ${e}.`);
};
const cOther: Gen = (rnd, level) => {
  const a = re(() => { const v = 2 * int(rnd, 13, 41); return v !== 60 ? v : undefined; }), x = (180 - a) / 2, f = (m: number, n: number) => `${m}° and ${n}°`, one = rnd() < 0.5, R = one ? f(a, 180 - 2 * a) : f(x, x);
  const c = ([[a, a], [a, 180 - a], [90, 90 - a], [x + 10, x - 10], [x + 5, x - 5], [180 - a, 180 - a], [a + 10, 170 - 2 * a]] as Pt[]).filter(([m, n]) => m > 0 && n > 0 && (m + n + a !== 180 || (m !== n && m !== a && n !== a)));
  return tq(level, form(rnd, `One angle of an isosceles triangle is ${a}°. Which can be the other two angles?`, `An isosceles triangle has an angle of ${a}°. Which two angles can go with it?`), R, shuffled(rnd, c).map(([m, n]): TCand => [f(m, n), m + n + a !== 180 ? `With ${a}°, that makes ${m + n + a}°, not 180°.` : "That makes 180°, but no two of the 3 angles are equal."]), `The 3 angles add up to 180°, and two of them are equal${one ? ` (${a}° and ${a}°)` : ""}.`);
};
const cPoint: Gen = (rnd, level) => {
  const [a, b, c] = re(() => { const [a, b] = seg(rnd), [x, y] = sub(a, b), c = add(a, pick(rnd, [[-y, x], [y, -x]] as P)); return on(c) && c[0] > 0 && c[1] > 0 ? [a, b, c] : undefined; }), u = sub(a, b), v = sub(a, c), q = prim(v), k = hcf(v[0], v[1]);
  const ok = (p: Pt) => dot(u, sub(a, p)) === 0 && l2(u) === l2(sub(a, p));
  return ptQ(rnd, level, "Triangle ABC is right and isosceles, with its right angle at A. Which point can be C?", c, [add(a, times(q, k + 1)), add(a, times(q, k > 1 ? k - 1 : 2)), add(a, [-u[0], u[1]]), add(a, [u[1], u[0]])], ok, (p) => { const w = sub(a, p); return dot(u, w) === 0 ? "That makes a square corner at A, but AB and AC have different lengths." : l2(w) === l2(u) ? "AB and AC have the same length there, but they make no square corner." : `There, ${turnW(u, w)}: no square corner and no equal sides at A.`; }, `${turnW(u, v)}: the same two numbers, turned, make a square corner and equal sides.`, pl(pts([a, b]), { lns: [{ p: [a, b] }] }), [a, b]);
};

// ======================= 16.2.1: names of quadrilaterals =======================
const uneq = (rnd: Rnd, lo: number, hi: number): Pt => re(() => { const a = int(rnd, lo, hi), b = int(rnd, lo, hi); return a !== b ? [a, b] : undefined; });
const qDesc: Gen = (rnd, level) => {
  const c = pick(rnd, CATS), [a, b] = uneq(rnd, 3, 15);
  const s = c === "trapezoid" ? re(() => { const l = [int(rnd, 3, 15), int(rnd, 3, 15), int(rnd, 3, 15), int(rnd, 3, 15)], d = Math.abs(l[0] - l[2]); return new Set(l).size === 4 && d < l[1] + l[3] - 1 && d > Math.abs(l[1] - l[3]) + 1 ? l : undefined; }) : c === "square" || c === "rhombus" ? [a, a, a, a] : [a, b, a, b];
  const t = c === "trapezoid" ? "exactly 1 pair of parallel sides" : c === "square" || c === "rectangle" ? "4 right angles" : "no right angles";
  const why = c === "trapezoid" ? DEFW.trapezoid : c === "square" ? "It has 4 equal sides and 4 right angles." : c === "rectangle" ? "It has 4 right angles, and its sides are not all equal." : c === "rhombus" ? "It has 4 equal sides, but no right angles." : "Its opposite sides are equal, so they are parallel; it has no right angles, and its sides are not all equal.";
  return bestQ(rnd, level, form(rnd, `In order, the sides of a quadrilateral are ${and(s)} units long. It has ${t}. What is its best name?`, `A quadrilateral has ${t}. Its sides, in order, are ${and(s)} units long. Which name fits it best?`), c, why);
};
const qPlane: Gen = (rnd, level) => { const c = pick(rnd, rnd() < 0.12 ? ["quadrilateral"] as Cat[] : CATS), p = quad(rnd, c); return bestQ(rnd, level, form(rnd, "What is the best name for quadrilateral ABCD?", "Which name fits quadrilateral ABCD best?"), c, hasW(p), fig(p)); };
const qAngle: Gen = (rnd, level) => {
  const a = re(() => { const v = int(rnd, 42, 138); return Math.abs(v - 90) > 5 ? v : undefined; }), i = int(rnd, 0, 3), d = pick(rnd, [1, 1, 2, 3]), j = (i + d) % 4, v = d === 2 ? a : 180 - a, c = pick(rnd, ["parallelogram", "parallelogram", "rhombus"]);
  return nq(level, form(rnd, `Angle ${L4[i]} of ${c} ABCD is ${a}°. How many degrees is angle ${L4[j]}?`, `In ${c} ABCD, angle ${L4[i]} measures ${a}°. How many degrees does angle ${L4[j]} measure?`), v,
    shuffled(rnd, [[d === 2 ? 180 - a : a, d === 2 ? "That is an angle next to it." : "That is the angle across from it."], [360 - a, "That is the other three angles together."], [90, "It has no right angles."], [Math.abs(a - 90), "Angles next to each other add up to 180°, not 90°."], [v + 10, "Check the tens."]] as Cand[]), d === 2 ? `Angles ${L4[i]} and ${L4[j]} are across from each other, so they are equal.` : `Angles ${L4[i]} and ${L4[j]} are next to each other: together 180°, and 180 − ${a} = ${v}.`);
};
const qFourth: Gen = (rnd, level) => {
  const [a, b, c, d] = re(() => { const l = [int(rnd, 55, 130), int(rnd, 55, 130), int(rnd, 55, 130)], d = 360 - l[0] - l[1] - l[2]; return d >= 40 && d <= 150 && new Set([...l, d]).size === 4 ? [...l, d] : undefined; }), s = a + b + c;
  return nq(level, form(rnd, `Three angles of a quadrilateral are ${a}°, ${b}°, and ${c}°. How many degrees is the fourth angle?`, `A window has 4 sides. Three of its angles are ${a}°, ${b}°, and ${c}°. How many degrees is the last angle?`), d, shuffled(rnd, [[s, "That is the sum of the three angles; subtract it from 360."], [d + 10, "Check the tens of the subtraction."], [360 - a - b, `Take away ${c} too.`], [Math.abs(s - 180), "The 4 angles add up to 360°, not 180°."], [d - 10, "Check the tens of the sum."]] as Cand[]), `The 4 angles add up to 360°. ${a} + ${b} + ${c} = ${s}, and 360 − ${s} = ${d}.`);
};
const qPerim: Gen = (rnd, level) => {
  if (rnd() < 0.35) { const s = re(() => { const v = int(rnd, 21, 189); return v % 10 ? v * 100 : undefined; }); return d3q(level, `A rhombus has a perimeter of ${D3(4 * s)} units. How many units long is each side?`, s, shuffled(rnd, [[2 * s, "That is two sides together."], [16 * s, "Divide the perimeter by 4; do not multiply."], [s + 1000, "That is 1 too much."], [s - 1000, "That is 1 too little."]] as Cand[]), `All 4 sides are equal: ${D3(4 * s)} ÷ 4 = ${D3(s)}.`); }
  const [a, b] = re(() => { const a = int(rnd, 21, 149), b = int(rnd, 21, 149); return a % 10 && b % 10 && Math.abs(a - b) > 4 ? [a * 100, b * 100] : undefined; }), p = 2 * (a + b), c = pick(rnd, ["parallelogram", "rectangle"]);
  return d3q(level, `The perimeter of a ${c} is ${D3(p)} units. One side is ${D3(a)} units long. How many units long is the side next to it?`, b, shuffled(rnd, [[p - a, `There are two sides of ${D3(a)}, and two of the other length.`], [p - 2 * a, "That is both of the other sides together; divide by 2."], [a, "That is the side across from it."], [p / 2, "That is the two different sides together."]] as Cand[]), `Opposite sides are equal. Half of the perimeter is ${D3(p / 2)}, and ${D3(p / 2)} − ${D3(a)} = ${D3(b)}.`);
};
/** a parallelogram from two sides that meet and the angle between them */
const parBy = (rnd: Rnd, c: Cat): [number, number, number] => { const [a, b] = uneq(rnd, 4, 25), eq = c === "square" || c === "rhombus", N = c === "square" || c === "rectangle" ? 90 : re(() => { const v = int(rnd, 38, 142); return Math.abs(v - 90) > 4 ? v : undefined; }); return [a, eq ? a : b, N]; };
const whyBy = ([a, b, N]: [number, number, number]) => `${N === 90 ? "One right angle makes all 4 angles right" : "It has no right angles"}. ${a === b ? "Opposite sides are equal, so all 4 sides are equal" : `Its sides are ${a} and ${b} units, so they are not all equal`}.`;
const qRiddle: Gen = (rnd, level) => {
  const c = pick(rnd, ["square", "rectangle", "rhombus", "parallelogram"] as Cat[]), d = parBy(rnd, c);
  return bestQ(rnd, level, form(rnd, `Two sides that meet in a parallelogram are ${d[0]} and ${d[1]} units long. The angle between them is ${d[2]}°. What is its best name?`, `A parallelogram has a side of ${d[0]} units next to a side of ${d[1]} units, and the angle between them is ${d[2]}°. Which name fits it best?`), c, whyBy(d));
};

// ======================= 16.2.2: classify quadrilaterals =======================
/** a shape of dot paper (Grade 3's pool), turned */
const dots = (rnd: Rnd, c: Cat): P => turn14(pick(rnd, c === "quadrilateral" ? KITE15 : (PG15 as Record<Cat, P[]>)[c]), int(rnd, 0, 7)) as P;
const card = (rnd: Rnd, ps: P[]): CountPic => { const cs = shuffled(rnd, [0, 1, 2, 3, 4, 5]); return { kind: "geoMany", items: ps.map((p, i): GeoShape => ({ pts: p, c: cs[i], ticks: true, rt: true })), letters: true, grid: true }; };
const LT = "ABCDEF";
const letters = (ps: P[], f: (p: P) => boolean) => ps.map((p, i) => (f(p) ? LT[i] : "")).filter(Boolean);
const only = (l: string[]) => (l.length === 1 ? `only ${l[0]}` : and(l));
const kSet: Gen = (rnd, level) => {
  const k = pick(rnd, ["parallelogram", "rectangle", "rhombus"] as Cat[]), kinds: Cat[] = k === "parallelogram" ? ["parallelogram", pick(rnd, ["rectangle", "rhombus", "square"] as Cat[]), pick(rnd, ["rectangle", "rhombus"] as Cat[]), "trapezoid", pick(rnd, ["trapezoid", "quadrilateral"] as Cat[])] : [k, "square", k === "rectangle" ? "rhombus" : "rectangle", "parallelogram", pick(rnd, ["trapezoid", "quadrilateral", k] as Cat[])];
  const ps = shuffled(rnd, kinds).map((c) => dots(rnd, c)), is = (p: P) => FITS[catOf(p)].includes(k), R = letters(ps, is), out = letters(ps, (p) => !is(p)), best = letters(ps, (p) => catOf(p) === k), sort = (l: string[]) => only([...l].sort());
  const sq = letters(ps, (p) => is(p) && catOf(p) !== k), W: TCand[] = [[sort(best), `${only(sq).replace("only ", "")} ${sq.length > 1 ? "belong" : "belongs"} too.`], ...shuffled(rnd, out).map((x): TCand => [sort([...R, x]), `${x} does not belong.`]), ...R.map((x): TCand => [sort(R.filter((y) => y !== x)), `${x} belongs too.`])];
  return tq(level, form(rnd, `Which of these shapes are ${k}s?`, `Find every ${k}. Which shapes are they?`).replace("rhombuss", "rhombuses"), sort(R), [W[0], ...shuffled(rnd, W.slice(1))], k === "parallelogram" ? "Look for 2 pairs of parallel sides." : k === "rectangle" ? "Look for 4 right angles; a square has them too." : "Look for 4 equal sides; a square has them too.", { pic: card(rnd, ps) });
};
const RING = ["only in Ring 1", "only in Ring 2", "in both rings", "outside both rings"];
const kRing: Gen = (rnd, level) => {
  const c = pick(rnd, ["square", "square", "rectangle", "rhombus", "parallelogram", "trapezoid"] as Cat[]), p = dots(rnd, c), sw = rnd() < 0.5, f = rnd() < 0.5 ? ["rectangles", "rhombuses"] : ["shapes with 4 right angles", "shapes with 4 equal sides"], r = nRt(p) === 4, e = allEq(p), [x, y] = sw ? [e, r] : [r, e], [m, n] = sw ? [f[1], f[0]] : f, R = RING[x && y ? 2 : x ? 0 : y ? 1 : 3];
  return tq(level, `Ring 1 is for ${m}. Ring 2 is for ${n}. Where does this shape belong?`, R, shuffled(rnd, RING.filter((z) => z !== R)).map((z): TCand => [z, z === RING[2] ? "In both rings means that both rules fit." : z === RING[3] ? "One of the rules fits it." : "Check each rule by itself."]), `4 right angles: ${r ? "yes" : "no"}. 4 equal sides: ${e ? "yes" : "no"}.`, { pic: { kind: "geo", shape: { pts: p, c: int(rnd, 0, 5), ticks: true, rt: true } } });
};
const RULE: [string, (p: P) => boolean][] = [["4 right angles", (p) => nRt(p) === 4], ["4 equal sides", allEq], ["2 pairs of parallel sides", (p) => nPar(p) === 2], ["exactly 1 parallel pair", (p) => nPar(p) === 1], ["at least 1 right angle", (p) => nRt(p) > 0], ["no right angles", (p) => nRt(p) === 0]];
const kRule: Gen = (rnd, level) => {
  const [ps, r, W] = re(() => {
    const ps = Array.from({ length: 5 }, () => dots(rnd, pick(rnd, CATS))), r = pick(rnd, RULE), g = letters(ps, r[1]);
    if (g.length < 2 || g.length > 3 || new Set(ps.map((p) => p.join())).size < 5) return undefined;
    const W = RULE.filter((x) => letters(ps, x[1]).join() !== g.join() && letters(ps, x[1]).length > 0);
    return W.length >= 3 ? [ps, r, W] as const : undefined;
  }), g = letters(ps, r[1]), rest = letters(ps, (p) => !r[1](p));
  return tq(level, form(rnd, `${and(g)} are in one group. The other shapes are not. What is the rule of the group?`, `Shapes ${and(g)} belong together, and the others do not. Which rule sorts them?`), r[0], shuffled(rnd, W).map(([t, f]): TCand => { const l = letters(ps, f); return [t, `That rule gives ${l.length === 5 ? "all 5 shapes" : only(l)}.`]; }), `It fits ${and(g)}, and it does not fit ${and(rest)}.`, { pic: card(rnd, ps) });
};
const deg = (l: number[]) => l.map((v) => `${v}°`).join(", ");
const kAngles: Gen = (rnd, level) => {
  const a = re(() => { const v = int(rnd, 42, 84); return v !== 60 ? v : undefined; }), b = 180 - a, k = pick(rnd, [["parallelogram", "rectangle"], ["rhombus", "square"]]), w = b + (rnd() < 0.5 ? 10 : -10);
  const f = rnd() < 0.5, R = f ? [a, b, a, b] : [b, a, b, a];
  return tq(level, `Which four angles, in order, can belong to a ${k[0]} that is not a ${k[1]}?`, deg(R), shuffled(rnd, [[deg([a, a, b, b]), "Angles across from each other must be equal."], [deg([90, 90, 90, 90]), `With 4 right angles it is a ${k[1]}.`], [deg(f ? [a, w, a, w] : [w, a, w, a]), `These add up to ${2 * (a + w)}°, not 360°.`], [deg([a, b, a - 5, b + 5]), "Angles across from each other must be equal."]] as TCand[]), `Angles across from each other are equal, and angles next to each other add up to 180°: ${a} + ${b} = 180.`);
};
const kMove: Gen = (rnd, level) => {
  const [p, q, i] = re(() => { const q = quad(rnd, pick(rnd, CATS)), i = int(rnd, 0, 3), c: Pt = add(q[i], [int(rnd, -3, 3), int(rnd, -2, 2)]), p = q.map((v, j) => (j === i ? c : v)); return !same(c, q[i]) && c[0] > 0 && c[1] > 0 && on(c) && convex(p) && fits(p) && catOf(p) !== catOf(q) && p.every((_, j) => clear(side(p, j), side(p, j + 1)) && l2(side(p, j)) >= 4) ? [p, q, i] as const : undefined; });
  return bestQ(rnd, level, `Corner ${L4[i]} moves to ${op(q[i])}. What is the best name for the new quadrilateral?`, catOf(q), `${hasW(q).replace(/^It/, "Now it")}`, fig(p));
};
const EXTRA: [Cat, Cat, string[], [string, string][]][] = [
  ["rhombus", "square", ["One angle is 90°.", "All 4 angles are equal."], [["All 4 sides are equal.", "Every rhombus has this."], ["Opposite angles are equal.", "Every rhombus has this."], ["Opposite sides are parallel.", "Every rhombus has this."], ["Two angles are obtuse.", "Then it cannot be a square."]]],
  ["rectangle", "square", ["Two sides that meet are equal.", "All 4 sides are equal."], [["All 4 angles are equal.", "Every rectangle has this."], ["Opposite sides are equal.", "Every rectangle has this."], ["Opposite sides are parallel.", "Every rectangle has this."], ["One angle is 90°.", "Every rectangle has this."]]],
  ["parallelogram", "rectangle", ["One angle is 90°.", "All 4 angles are equal."], [["Two sides that meet are equal.", "That makes it a rhombus."], ["Opposite angles are equal.", "Every parallelogram has this."], ["Opposite sides are equal.", "Every parallelogram has this."], ["All 4 sides are equal.", "That makes it a rhombus."]]],
  ["parallelogram", "rhombus", ["Two sides that meet are equal.", "All 4 sides are equal."], [["All 4 angles are equal.", "That makes it a rectangle."], ["Opposite sides are equal.", "Every parallelogram has this."], ["Opposite angles are equal.", "Every parallelogram has this."], ["One angle is 90°.", "That makes it a rectangle."]]],
];
const kExtra: Gen = (rnd, level) => {
  const [a, b, T, F] = pick(rnd, EXTRA), R = pick(rnd, T);
  return tq(level, form(rnd, `A shape is a ${a}. Which extra fact makes it a ${b}?`, `What more must you know to be sure that a ${a} is a ${b}?`), R, shuffled(rnd, F), /angle/.test(R) ? "What is missing is 4 right angles; in a parallelogram, one right angle gives all 4." : "What is missing is 4 equal sides; in a parallelogram, two equal sides that meet give all 4.");
};

// ======================= 16.2.3: pick all the names =======================
const NAMES2: Record<Cat, string> = { square: "every name but trapezoid", rectangle: "parallelogram, rectangle", rhombus: "parallelogram, rhombus", parallelogram: "only parallelogram", trapezoid: "only trapezoid", quadrilateral: "no other name" };
const nFit: Gen = (rnd, level) => {
  const c = pick(rnd, CATS), p = dots(rnd, c), o = shuffled(rnd, CATS.filter((x) => x !== c));
  return tq(level, form(rnd, "Besides quadrilateral, which names fit this shape?", "This shape is a quadrilateral. Which other names fit it?"), NAMES2[c], o.map((x): TCand => [NAMES2[x], `Those are the names of a ${x}.`]), hasW(p), { pic: { kind: "geo", shape: { pts: p, c: int(rnd, 0, 5), ticks: true, rt: true } } });
};
const nNot: Gen = (rnd, level) => {
  const c = pick(rnd, ["rectangle", "rhombus", "rectangle", "rhombus", "square"] as Cat[]), d = parBy(rnd, c), bad = ([...CATS] as Cat[]).filter((x) => !FITS[c].includes(x)), R = pick(rnd, bad);
  return tq(level, form(rnd, `Two sides that meet in a parallelogram are ${d[0]} and ${d[1]} units long, with an angle of ${d[2]}° between them. Which name does NOT fit it?`, `A parallelogram has a ${d[2]}° angle between sides of ${d[0]} and ${d[1]} units. Which name is wrong for it?`), R, shuffled(rnd, FITS[c]).map((x): TCand => [x, x === "quadrilateral" ? "It has 4 sides, so that name fits." : `That name fits: it has ${{ parallelogram: "2 pairs of parallel sides", rectangle: "4 right angles", rhombus: "4 equal sides", square: "4 right angles and 4 equal sides", trapezoid: "" }[x]}.`]), `${whyBy(d)} ${DEFW[R]}`);
};
const pluralQ = (c: string) => (c === "rhombus" ? "rhombuses" : `${c}s`);
const nBag: Gen = (rnd, level) => {
  const [s, t, r, z] = re(() => { const l = [int(rnd, 5, 29), int(rnd, 5, 29), int(rnd, 5, 29), int(rnd, 5, 29)]; return new Set([...l, l[0] + l[2], l[0] + l[1], l[2] + l[3]]).size === 7 ? l : undefined; }), k = pick(rnd, ["rectangle", "rhombus", "parallelogram"] as Cat[]), all = s + t + r + z, n = k === "rectangle" ? s + r : k === "rhombus" ? s + z : s + r + z;
  const how = k === "parallelogram" ? `Squares, rectangles, and rhombuses all have 2 pairs of parallel sides: ${s} + ${r} + ${z} = ${n}.` : `Every square is a ${k} too: ${s} + ${k === "rectangle" ? r : z} = ${n}.`;
  return nq(level, `A box has ${s} squares, ${t} trapezoids, ${r} rectangles that are not squares, and ${z} rhombuses that are not squares. How many of the shapes are ${pluralQ(k)}?`, n, shuffled(rnd, (k === "parallelogram" ? [[r + z, "Squares are parallelograms too."], [all, "Trapezoids have only 1 pair of parallel sides."], [s + t, "Trapezoids are not parallelograms."], [n + t - s, "Squares are in, trapezoids are out."]] : [[k === "rectangle" ? r : z, "Count the squares too."], [s, `Those are only the squares.`], [s + r + z, `Not every one of these is a ${k}.`], [all, "That counts every shape."]]) as Cand[]), how);
};
const shareOf = (a: Cat, b: Cat): string => { const l = FITS[a].filter((x) => FITS[b].includes(x)); return l.includes("rectangle") ? NAMES2.rectangle : l.includes("rhombus") ? NAMES2.rhombus : l.includes("parallelogram") ? NAMES2.parallelogram : NAMES2.quadrilateral; };
const nShare: Gen = (rnd, level) => {
  const [a, b] = shuffled(rnd, CATS), R = shareOf(a, b), o = ["parallelogram, rectangle", "parallelogram, rhombus", "only parallelogram", "no other name"].filter((x) => x !== R);
  return tq(level, form(rnd, `The best names for two shapes are ${a} and ${b}. Besides quadrilateral, which names fit both shapes?`, `${who(rnd)} has two quadrilaterals. Their best names are ${a} and ${b}. Which other names do they share?`), R, shuffled(rnd, o).map((x): TCand => [x, x === "no other name" ? "Both have 2 pairs of parallel sides, so they share a name." : "Not all of these names fit both, or one is missing."]), `The names of a ${a}: ${and(FITS[a])}. The names of a ${b}: ${and(FITS[b])}.`);
};
const nMissing: Gen = (rnd, level) => {
  const c = pick(rnd, ["square", "square", "rectangle", "rhombus"] as Cat[]), p = quad(rnd, c), R = pick(rnd, FITS[c].slice(1)), l = FITS[c].filter((x) => x !== R), o = CATS.filter((x) => x !== R);
  return tq(level, form(rnd, `${who(rnd)} lists every name for ABCD but one: ${and(l)}. Which name is missing?`, `These names fit ABCD: ${and(l)}. Which one more name fits?`), R, [...shuffled(rnd, o.filter((x) => !l.includes(x))), ...shuffled(rnd, l)].map((x): TCand => [x, l.includes(x) ? "That name is on the list already." : `That name does not fit. ${DEFW[x]}`]), hasW(p), fig(p));
};
const nCan: Gen = (rnd, level) => {
  const [a, b] = uneq(rnd, 4, 25), f = (l: number[]) => l.join(", "), k = int(rnd, 0, 2), Q = [["parallelogram", "but not a rhombus"], ["rectangle", "but not a square"], ["parallelogram", "and a rhombus"]][k], R = k < 2 ? [a, b, a, b] : [a, a, a, a];
  const c = b + (rnd() < 0.5 ? 2 : -2), W: TCand[] = [k < 2 ? [f([a, a, a, a]), `With 4 equal sides it is a ${k ? "square" : "rhombus"}.`] : [f([a, b, a, b]), "A rhombus has 4 equal sides."], [f([a, a, b, b]), "Sides across from each other must be equal."], [f([a, b, a, c]), "Sides across from each other must be equal."], [f([a, b, b, a]), "Sides across from each other must be equal."]];
  return tq(level, form(rnd, `A shape is a ${Q[0]} ${Q[1]}. Which can be its side lengths, in order?`, `Which side lengths, in order, can belong to a ${Q[0]} that is ${k < 2 ? Q[1].slice(4) : "also a rhombus"}?`), f(R), k < 2 ? shuffled(rnd, W) : shuffled(rnd, W.slice(0, 3)), k < 2 ? "Opposite sides are equal, and sides that meet are different." : "All 4 sides are equal.");
};

// ======================= 16.2.4: parallel sides in quadrilaterals =======================
const sd = (i: number) => `${L4[i % 4]}${L4[(i + 1) % 4]}`;
const goes = (p: P, i: number) => `${sd(i)} goes ${mv(side(p, i))}`;
const pSide: Gen = (rnd, level) => {
  const c = pick(rnd, ["parallelogram", "rhombus", "rectangle", "trapezoid", "trapezoid", "trapezoid", "quadrilateral"] as Cat[]), p = quad(rnd, c), i = int(rnd, 0, 3), ok = crs(side(p, i), side(p, i + 2)) === 0, j = (i + 2) % 4, R = ok ? `side ${sd(j)}` : "no side";
  return tq(level, form(rnd, `On the grid, which side of ABCD is parallel to side ${sd(i)}?`, `Look at the grid. Side ${sd(i)} of ABCD is parallel to which side?`), R, [...shuffled(rnd, [i + 1, i + 3, i + 2]).filter((k) => `side ${sd(k)}` !== R).map((k): TCand => [`side ${sd(k)}`, k === i + 2 ? "Those two sides lean in different ways: longer, they would meet." : `Sides ${sd(i)} and ${sd(k)} meet at a corner.`]), ["no side", "One side leans in the same way."]], ok ? `${sd(i)} and ${sd(j)} lean in the same way and never meet.` : `${goes(p, i)}, and ${goes(p, j)}: they do not lean in the same way.`, fig(p));
};
const pWay: Gen = (rnd, level) => {
  const u: Pt = re(() => { const v: Pt = [int(rnd, -9, 9), int(rnd, -9, 9)]; return v[0] && v[1] && Math.abs(v[0]) !== Math.abs(v[1]) ? v : undefined; }), i = int(rnd, 0, 1), [m, n] = [sd(i), sd(i + 2)], back = rnd() < 0.6, W: P = [[u[0], -u[1]], [-u[0], u[1]], [u[1], u[0]], back ? u : [-u[0], -u[1]]], R: Pt = back ? [-u[0], -u[1]] : u, to = back ? n : `${n[1]}${n[0]}`;
  return tq(level, form(rnd, `In parallelogram ABCD, the way from ${m[0]} to ${m[1]} is ${mv(u)}. What is the way from ${to[0]} to ${to[1]}?`, `ABCD is a parallelogram. From ${m[0]} to ${m[1]} you go ${mv(u)}. How do you go from ${to[0]} to ${to[1]}?`), mv(R), shuffled(rnd, W).map((v): TCand => [mv(v), same(v, [-R[0], -R[1]]) ? `That is the way from ${to[1]} to ${to[0]}.` : "That way leans differently, so the sides are not parallel."]), `Sides ${m} and ${n} are parallel and equal${back ? `, and from ${to[0]} to ${to[1]} you go the opposite way` : ""}.`);
};
const pMoves: Gen = (rnd, level) => {
  const [u, a, b] = re(() => { const u: Pt = [int(rnd, 1, 5), pick(rnd, [-1, 1]) * int(rnd, 1, 5)], a = int(rnd, 1, 4), b = int(rnd, 1, 4); return hcf(u[0], u[1]) === 1 && Math.abs(u[1]) !== u[0] && a !== b ? [u, a, b] as const : undefined; }), s = times(u, a), t = times(u, b), d = Math.sign(u[1]);
  const W: P = ([[t[1] * d, t[0] * d], [t[0], -t[1]], [t[0] + 1, t[1] + d], [s[0] + 2, s[1] + 2 * d], [t[0], t[1] + d]] as P).filter((v) => crs(v, u) !== 0);
  return tq(level, form(rnd, `One side of a quadrilateral goes ${mv(s)}. Another side is parallel to it, but not as long. How can it go?`, `A side of a trapezoid goes ${mv(s)}. The parallel side has another length. How can it go?`).replace("not as long", a > b ? "shorter" : "longer"), mv(t), shuffled(rnd, W).map((v): TCand => [mv(v), "That side leans in another way."]), `Both sides repeat the same small step: ${mv(u)}.`);
};
const pPoint: Gen = (rnd, level) => {
  const [a, b, c, d] = re(() => { const [a, b] = seg(rnd), c: Pt = [int(rnd, 1, GX), int(rnd, 1, GY)], q = prim(sub(a, b)), d = add(c, times(q, pick(rnd, [-3, -2, -1, 1, 2, 3]))); return on(d) && d[0] > 0 && d[1] > 0 && Math.abs(crs(sub(a, b), sub(a, c))) >= 5 && l2(sub(c, d)) >= 4 ? [a, b, c, d] : undefined; }), u = sub(a, b), v = sub(c, d), g = Math.sign(dot(u, v));
  return ptQ(rnd, level, form(rnd, "Which point can be D, so that CD is parallel to AB?", "CD must be parallel to AB. At which point can D be?"), d, [add(c, [g * u[0], -g * u[1]]), add(c, [g * u[1], g * u[0]]), add(d, [0, 1]), add(d, [1, 0])], (p) => crs(u, sub(c, p)) === 0, (p) => `From C to that point is ${mv(sub(c, p))}; AB goes ${mv(times(u, g))}.`, `AB goes ${mv(times(u, g))}, and CD goes ${mv(v)}: both lean in the same way.`, pl(pts([a, b, c]), { lns: [{ p: [a, b] }] }), [a, b, c]);
};
const PP = (i: number) => (i ? "only BC and DA" : "only AB and CD");
const pCorners: Gen = (rnd, level) => {
  const c = pick(rnd, ["parallelogram", "rectangle", "trapezoid", "trapezoid", "trapezoid", "quadrilateral"] as Cat[]), p = quad(rnd, c), t = [0, 1].filter((i) => crs(side(p, i), side(p, i + 2)) === 0), R = t.length === 2 ? "both opposite pairs" : t.length ? PP(t[0]) : "none of them";
  const why = `${goes(p, 0)}; from D to C is ${mv(sub(p[3], p[2]))}. ${goes(p, 1)}; from A to D is ${mv(sub(p[0], p[3]))}.`;
  return tq(level, `Quadrilateral ABCD has corners A${op(p[0])}, B${op(p[1])}, C${op(p[2])}, and D${op(p[3])}. Which sides are parallel?`, R, shuffled(rnd, [PP(0), PP(1), "both opposite pairs", "none of them"].filter((x) => x !== R)).map((x): TCand => [x, x === "none of them" ? "At least one pair leans in the same way." : t.length ? "Compare how the sides of each opposite pair lean." : "No opposite sides lean in the same way."]), why);
};
const pTrap: Gen = (rnd, level) => {
  const kindAt = (a: Pt, b: Pt, c: Pt, p: Pt) => { const q: P = [a, b, c, p]; return convex(q) ? nPar(q) : -1; };
  // enough other points near D that make another convex shape
  const [a, b, c, d] = re(() => { const [a, b, c, d] = quad(rnd, "trapezoid"); let n = 0; for (let x = -3; x <= 3; x++) for (let y = -3; y <= 3; y++) { const p = add(d, [x, y]), k = on(p) ? kindAt(a, b, c, p) : -1; if (k === 0 || k === 2) n++; } return n > 3 && crs(sub(a, b), sub(d, c)) === 0 ? [a, b, c, d] : undefined; }), e = add(a, sub(b, c)), u = sub(a, b), w = (p: Pt) => kindAt(a, b, c, p);
  return ptQ(rnd, level, "Which point D makes ABCD a trapezoid, with exactly 1 pair of parallel sides?", d, [e, e, add(e, [1, 0]), add(e, [0, 1])], (p) => w(p) === 1 || w(p) < 0, (p) => (w(p) === 2 ? "That makes 2 pairs of parallel sides: a parallelogram." : "That makes no parallel sides at all."), `DC goes ${mv(sub(d, c))}, and AB goes ${mv(u)}: parallel. BC and AD lean in different ways.`, pl(pts([a, b, c]), { lns: [{ p: [a, b, c] }] }), [a, b, c]);
};

// ======================= 16.2.5: draw quadrilaterals =======================
/** three corners of a parallelogram of that kind, and the fourth */
const lastQ = (rnd: Rnd, level: Level, q: string, p: P, k: Cat, slips: P, ex: Partial<Question>) => {
  const [a, b, c, d] = p, ok = (z: Pt) => same(z, d) || same(z, add(a, sub(c, b))) || same(z, add(b, sub(a, c)));
  return ptQ(rnd, level, q, d, slips, ok, (z) => (convex([a, b, c, z]) && !same(z, d) ? `From A to that point is ${mv(sub(a, z))}, but from B to C is ${mv(sub(b, c))}.` : "Then the opposite sides are not parallel."), `From B to C is ${mv(sub(b, c))}. The same way from A ends at ${op(d)}${k === "parallelogram" ? "" : `, and that makes ${an(k)}`}.`, ex, [a, b, c]);
};
const dLast = (ks: Cat[]): Gen => (rnd, level) => {
  const k = pick(rnd, ks), p = re(() => { const p = quad(rnd, k); return p.every((_, i) => side(p, i)[0] && side(p, i)[1]) || rnd() < 0.25 ? p : undefined; }), [a, b, c, d] = p;
  return lastQ(rnd, level, form(rnd, `Which point D finishes ${k} ABCD?`, `Three corners of ${k} ABCD are drawn. Where is corner D?`), p, k, [[d[1], d[0]], [a[0], c[1]], [c[0], a[1]], add(d, [1, 0]), add(d, [0, 1])], pl(pts([a, b, c]), { lns: [{ p: [a, b, c] }] }));
};
const dJoin: Gen = (rnd, level) => {
  const c = pick(rnd, CATS), p = quad(rnd, c);
  return bestQ(rnd, level, form(rnd, `${who(rnd)} joins ${p.slice(0, 3).map(op).join(", ")}, and ${op(p[3])} in order, then goes back to the start. What is the best name for the drawing?`, `A drawing has its corners, in order, at ${p.slice(0, 3).map(op).join(", ")}, and ${op(p[3])}. Which name fits it best?`), c, hasW(p));
};
const RTT: P[] = (PG15 as Record<Cat, P[]>).trapezoid.filter((p) => nRt(p as P) === 2) as P[];
const DR: [string, Cat, Cat[], (p: P) => boolean][] = [
  ["exactly 1 pair of parallel sides and 2 right angles", "trapezoid", ["rectangle", "parallelogram", "square"], (p) => nPar(p) === 1 && nRt(p) === 2],
  ["4 equal sides, but no right angles", "rhombus", ["square", "parallelogram", "rectangle", "quadrilateral"], (p) => allEq(p) && nRt(p) === 0],
  ["2 pairs of parallel sides, no right angles, and no 4 equal sides", "parallelogram", ["rhombus", "rectangle", "trapezoid", "square"], (p) => nPar(p) === 2 && nRt(p) === 0 && !allEq(p)],
  ["4 right angles, but not 4 equal sides", "rectangle", ["square", "rhombus", "parallelogram", "trapezoid"], (p) => nRt(p) === 4 && !allEq(p)],
  ["2 pairs of equal sides, but no parallel sides", "quadrilateral", ["parallelogram", "rectangle", "trapezoid", "rhombus"], (p) => nPar(p) === 0],
];
const dPick: Gen = (rnd, level) => {
  const [t, c, W, ok] = pick(rnd, DR), cs = shuffled(rnd, [0, 1, 2, 3, 4, 5]), R = c === "trapezoid" ? turn14(pick(rnd, RTT), int(rnd, 0, 7)) as P : dots(rnd, c);
  const o = (p: P, i: number, good: boolean): Opt => ({ label: `the ${COL14[cs[i]]} drawing`, pic: { kind: "geo", shape: { pts: p, c: cs[i], ticks: true, rt: true } }, ok: good, why: good ? `It has ${t}.` : hasW(p) });
  const bad = shuffled(rnd, W).slice(0, 3).map((x) => re(() => { const p = dots(rnd, x); return ok(p) ? undefined : p; }));
  return pickOne(rnd, level, form(rnd, `Which drawing has ${t}?`, `You must draw a shape with ${t}. Which drawing is right?`), [o(R, 0, true), ...bad.map((p, i) => o(p, i + 1, false))]);
};
const dFix: Gen = (rnd, level) => {
  const [p, z, k] = re(() => { const k = pick(rnd, ["parallelogram", "rhombus", "rectangle", "square"] as Cat[]), p = quad(rnd, k), z = add(p[3], [int(rnd, -2, 2), int(rnd, -2, 2)]), w = [p[0], p[1], p[2], z]; return on(z) && z[0] > 0 && z[1] > 0 && convex(w) && nPar(w) < 2 && w.every((_, i) => clear(side(w, i), side(w, i + 1)) && l2(side(w, i)) >= 4) ? [p, z, k] as const : undefined; }), d = p[3];
  return lastQ(rnd, level, form(rnd, `Corner D is in the wrong place. Where must it go to make ABCD a ${k}?`, `${who(rnd)} wanted to draw a ${k}, but D is wrong. Where should D be?`), p, k, [z, z, [2 * d[0] - z[0], 2 * d[1] - z[1]], [d[1], d[0]]], fig([p[0], p[1], p[2], z]));
};
const dCant: Gen = (rnd, level) => {
  const N = () => re(() => { const v = int(rnd, 48, 132); return Math.abs(v - 90) > 5 ? v : undefined; }), [a, b] = uneq(rnd, 4, 9);
  const W = Math.max(a, b), S = Math.min(a, b), M = [`rectangle with a ${N()}° angle`, `square with a ${N()}° angle`, `rhombus, sides ${a}, ${a}, ${a}, ${b}`, `rectangle, sides ${a}, ${a}, ${b}, ${b}`, `parallelogram, sides ${a}, ${a}, ${a}, ${b}`];
  const Y = [`rhombus with a ${N()}° angle`, `parallelogram with a ${N()}° angle`, "trapezoid with two 90° angles", "rhombus with four 90° angles", `rectangle, sides ${b}, ${b}, ${b}, ${b}`, `trapezoid, sides ${W}, ${W}, ${W}, ${S}`, `parallelogram, sides ${a}, ${b}, ${a}, ${b}`], R = pick(rnd, M);
  return tq(level, form(rnd, "Sides are given in order, in units. Which quadrilateral can NOT be drawn?", "Which of these can nobody draw? The sides are in order, in units."), R, shuffled(rnd, Y).map((x): TCand => [x, /^rhombus with four/.test(x) ? "That one is a square, and a square is a rhombus." : /^rectangle/.test(x) ? "That one is a square, and a square is a rectangle." : /^trap/.test(x) ? "It can have exactly 1 pair of parallel sides, so it can be drawn." : "That one can be drawn."]), `${/°/.test(R) ? "All 4 angles" : /^rhombus/.test(R) ? "All 4 sides" : "Opposite sides"} of a ${R.split(/[ ,]/)[0]} must be ${/°/.test(R) ? "90°" : "equal"}.`);
};

// ======================= 16.3.1: relationships among quadrilaterals =======================
const TREE: [string, number, number][] = [["Quadrilateral", 165, 0], ["Trapezoid", 72, 1], ["Parallelogram", 250, 1], ["Rectangle", 180, 2], ["Rhombus", 320, 2], ["Square", 250, 3]];
const LINKS: [number, number][] = [[0, 1], [0, 2], [2, 3], [2, 4], [3, 5], [4, 5]];
const TWHY = ["Every shape in the tree has 4 sides.", "They have exactly 1 pair of parallel sides.", "They have 2 pairs of parallel sides, and rectangles and rhombuses are special kinds of them.", "They are parallelograms with 4 right angles.", "They are parallelograms with 4 equal sides.", "They are rectangles and rhombuses at once."];
const rTree: Gen = (rnd, level) => {
  const i = int(rnd, 0, 5), nodes = TREE.map((n, j): [string, number, number] => (j === i ? ["?", n[1], n[2]] : n));
  return tq(level, form(rnd, "Lines lead down to special kinds of a shape. Which name goes in the red box?", "Each shape in this tree is a kind of the shapes above it. Which name is missing?"), TREE[i][0], [...shuffled(rnd, TREE.filter((_, j) => j !== i)).slice(0, 2).map(([t]): TCand => [t, "That name is in the tree already."]), ["Triangle", "A triangle has only 3 sides."]], TWHY[i], { pic: { kind: "tree", nodes, links: LINKS } });
};
const FILL: [string, string, string][] = [["A rhombus is always a ___.", "parallelogram", "square,rectangle,trapezoid"], ["A rectangle is always a ___.", "parallelogram", "square,rhombus,trapezoid"], ["A rectangle is sometimes, but not always, a ___.", "square", "parallelogram,trapezoid,quadrilateral"], ["A rectangle is sometimes, but not always, a ___.", "rhombus", "parallelogram,trapezoid,quadrilateral"],
  ["A rhombus is sometimes, but not always, a ___.", "rectangle", "parallelogram,trapezoid,quadrilateral"], ["A rhombus is sometimes, but not always, a ___.", "square", "parallelogram,trapezoid,quadrilateral"], ["A ___ is always a rectangle.", "square", "rhombus,parallelogram,quadrilateral"], ["A ___ is always a rhombus.", "square", "rectangle,parallelogram,quadrilateral"], ["A ___ is never a parallelogram.", "trapezoid", "rectangle,rhombus,square"]];
const FWHY: Record<string, string> = { parallelogram: "It always has 2 pairs of parallel sides.", rectangle: "A rhombus with 4 right angles is a rectangle too.", rhombus: "A rectangle with 4 equal sides is a rhombus too.", square: "A square has 4 right angles and 4 equal sides.", trapezoid: "A trapezoid has only 1 pair of parallel sides." };
const rFill: Gen = (rnd, level) => {
  const [s, R, W] = pick(rnd, FILL);
  return tq(level, form(rnd, `Which word makes this true? ${s}`, `Finish the sentence so that it is true: ${s}`), R, shuffled(rnd, W.split(",")).map((x): TCand => [x, x === "trapezoid" ? "It has 2 pairs of parallel sides, so it is never a trapezoid." : s.includes("sometimes") ? `It is always a ${x}, not just sometimes.` : s.includes("never") ? `A ${x} is always a parallelogram.` : s.startsWith("A ___") ? `Some of these fit, but not every ${x} does.` : `It is not always a ${x}.`]), FWHY[R]);
};
const HOLD: [Cat, string, string][] = [["parallelogram", "opposite sides of equal length", "a"], ["parallelogram", "opposite angles of equal size", "a"], ["parallelogram", "2 pairs of parallel sides", "a"], ["rectangle", "4 right angles", "s"], ["rectangle", "equal lines from corner to opposite corner", "s"], ["rhombus", "4 equal sides", "s"], ["rhombus", "lines between opposite corners that cross at right angles", "s"]];
const HANS: Record<string, string> = { a: "rectangles, rhombuses, squares", s: "only squares" };
const rProp: Gen = (rnd, level) => {
  const [c, f, k] = pick(rnd, HOLD), R = HANS[k], o = [HANS[k === "a" ? "s" : "a"], c === "rectangle" ? "squares and rhombuses" : "rectangles and squares", "trapezoids and squares", "only trapezoids"].filter((x) => x !== R);
  return tq(level, form(rnd, `Every ${c} has ${f}. Which other shapes must have this too?`, `All ${pluralQ(c)} have ${f}. Which other shapes always have this, because they are ${pluralQ(c)} too?`), R, shuffled(rnd, o).map((x): TCand => [x, /trap/.test(x) ? `A trapezoid is not a ${c}.` : k === "s" ? `Not all of these are ${pluralQ(c)}.` : "At least one kind is missing."]), k === "a" ? "Rectangles, rhombuses, and squares are all parallelograms, so they have all that a parallelogram has." : `Every square is a ${c}, so it has all that a ${c} has.`);
};
const CLAIM: [string, Cat, Cat[], string][] = [
  ["Every rhombus is a square.", "rhombus", ["square", "rectangle", "trapezoid", "parallelogram"], "It is a rhombus, but not a square"], ["Every parallelogram is a rectangle.", "parallelogram", ["rectangle", "square", "trapezoid"], "It is a parallelogram, but not a rectangle"], ["Every rectangle is a square.", "rectangle", ["square", "rhombus", "trapezoid", "parallelogram"], "It is a rectangle, but not a square"],
  ["No rectangle is a rhombus.", "square", ["rectangle", "rhombus", "parallelogram", "trapezoid"], "It is a rectangle and a rhombus at once"], ["No rhombus has right angles.", "square", ["rectangle", "rhombus", "parallelogram", "trapezoid"], "It is a rhombus, and it has 4 right angles"], ["Every parallelogram has 4 equal sides.", "rectangle", ["square", "rhombus", "trapezoid"], "It is a parallelogram, but its sides are not all equal"],
];
const rCounter: Gen = (rnd, level) => {
  const [t, c, W, why] = pick(rnd, CLAIM), cs = shuffled(rnd, [0, 1, 2, 3, 4, 5]);
  const o = (x: Cat, i: number, good: boolean): Opt => ({ label: `the ${COL14[cs[i]]} shape`, pic: { kind: "geo", shape: { pts: dots(rnd, x), c: cs[i], ticks: true, rt: true } }, ok: good, why: good ? `${why}, so the sentence is wrong.` : `That is a ${x}: it does not show a mistake in the sentence.` });
  return pickOne(rnd, level, form(rnd, `${who(rnd)} says, "${t}" Which shape shows that this is wrong?`, `"${t}" Which shape proves that this sentence is false?`), [o(c, 0, true), ...shuffled(rnd, W).slice(0, 3).map((x, i) => o(x, i + 1, false))]);
};
const rSum: Gen = (rnd, level) => {
  const [a, b, s] = re(() => { const a = int(rnd, 14, 65), b = int(rnd, 14, 65), s = int(rnd, 5, 30); return s < Math.min(a, b) - 4 && a !== b ? [a, b, s] : undefined; }), n = a + b - s;
  if (rnd() < 0.5) return nq(level, `${who(rnd)} cuts out ${a} rectangles and ${b} rhombuses. Of these shapes, ${s} are squares, so they were counted in both groups. How many shapes are there?`, n, shuffled(rnd, [[a + b, "That counts the squares twice."], [a + b + s, "Take the squares away once; do not add them."], [a + b - 2 * s, "Take the squares away only once: they are shapes too."], [Math.abs(a - b) + s, "Add the two groups first."]] as Cand[]), `${a} + ${b} = ${a + b} counts the squares twice, and ${a + b} − ${s} = ${n}.`);
  return nq(level, `There are ${n} shapes on a wall. ${a} are rectangles, ${b} are rhombuses, and every shape is one or the other or both. How many are squares?`, s, shuffled(rnd, [[n - a, "Those are the rhombuses that are not squares."], [n - b, "Those are the rectangles that are not squares."], [Math.abs(a - b), "That is the difference of the two groups."], [s - 2, "Add the two groups again."], [a + b, "That is both groups together."]] as Cand[]), `The groups make ${a} + ${b} = ${a + b}, and ${a + b} − ${n} = ${s} shapes were counted twice: the squares.`);
};
const NOTS: [Cat, Cat, 0 | 1, Cat, Cat[]][] = [["quadrilateral", "parallelogram", 1, "trapezoid", ["square", "rectangle", "rhombus"]], ["parallelogram", "rectangle", 1, "rhombus", ["square", "rectangle", "trapezoid"]], ["parallelogram", "rhombus", 1, "rectangle", ["square", "rhombus", "trapezoid"]], ["rectangle", "square", 0, "rhombus", ["quadrilateral", "parallelogram", "rectangle"]],
  ["rhombus", "square", 0, "rectangle", ["quadrilateral", "parallelogram", "rhombus"]], ["quadrilateral", "rectangle", 0, "square", ["rhombus", "trapezoid", "parallelogram"]], ["quadrilateral", "rhombus", 0, "square", ["rectangle", "trapezoid", "parallelogram"]]];
const rNot: Gen = (rnd, level) => {
  const [a, b, can, R, W] = pick(rnd, NOTS);
  return tq(level, form(rnd, `A ${a} is not a ${b}. Which name can ${can ? "still" : "NOT"} fit it?`, `${who(rnd)} draws a ${a} that is not a ${b}. Which name ${can ? "is possible" : "is impossible"} for it?`), R, shuffled(rnd, W).map((x): TCand => [x, can ? (x === b ? `The shape is not a ${b}.` : FITS[x].includes(b) ? `Every ${x} is a ${b}, so that name cannot fit.` : `A ${x} is not a ${a}.`) : `A ${x} does not have to be a ${b}, so that name can fit.`.replace(/^A (\w+) does not have to be a (\w+), so that name can fit\.$/, (m) => (FITS[a].includes(x) ? `Every ${a} is a ${x}, so that name fits.` : m))]), can ? `A ${R} does not have to be a ${b}.` : `Every ${R} is a ${b}${b === "square" ? "" : ", so a shape that is not one cannot be the other"}.`.replace(/^Every (\w+) is a square\.$/, `A ${a} that is a ${R} too has 4 right angles and 4 equal sides: a square.`));
};

// ======================= 16.4.1: construct arguments about quadrilaterals =======================
const PROVE: [Cat, string[], string[]][] = [
  ["parallelogram", ["2 pairs of parallel sides"], ["1 pair of parallel sides", "2 equal sides", "2 equal angles", "1 right angle"]], ["rhombus", ["4 equal sides"], ["2 pairs of parallel sides", "4 equal angles", "2 pairs of equal sides", "2 equal angles"]], ["rectangle", ["4 right angles", "4 equal angles"], ["2 right angles", "4 equal sides", "2 pairs of parallel sides", "2 pairs of equal sides"]],
  ["square", ["4 equal sides, 4 right angles", "4 equal sides, 4 equal angles"], ["4 equal sides", "4 right angles", "2 pairs of parallel sides", "4 equal angles"]], ["trapezoid", ["exactly 1 parallel pair"], ["2 pairs of parallel sides", "2 right angles", "2 equal sides", "no parallel sides"]],
];
const gProve: Gen = (rnd, level) => {
  const [c, T, F] = pick(rnd, PROVE), R = pick(rnd, T), other: Record<string, string> = { "4 right angles": "rectangle", "4 equal angles": "rectangle", "4 equal sides": "rhombus", "2 pairs of parallel sides": "parallelogram" };
  return tq(level, form(rnd, `${who(rnd)} says that a quadrilateral is a ${c}. Which fact is enough to prove it?`, `Which fact is enough to prove that a quadrilateral is a ${c}?`), R, shuffled(rnd, F).map((x): TCand => [x, c === "trapezoid" ? `That does not show exactly 1 pair of parallel sides.` : other[x] ? `A ${other[x]} has that too, and it does not have to be a ${c}.` : `Many shapes that are not ${pluralQ(c)} have that.`]), DEFW[c]);
};
const WHENS = ["always", "never", "only with 4 right angles", "only with 4 equal sides"];
const WHEN: [Cat, Cat, number][] = [["rhombus", "square", 2], ["rhombus", "rectangle", 2], ["parallelogram", "rectangle", 2], ["rectangle", "square", 3], ["rectangle", "rhombus", 3], ["parallelogram", "rhombus", 3], ["square", "rhombus", 0], ["square", "rectangle", 0], ["square", "parallelogram", 0], ["rectangle", "parallelogram", 0], ["rhombus", "parallelogram", 0], ["trapezoid", "parallelogram", 1], ["trapezoid", "rectangle", 1], ["trapezoid", "rhombus", 1], ["trapezoid", "square", 1]];
const gWhen: Gen = (rnd, level) => {
  const g = pick(rnd, [0, 1, 2, 2, 3, 3]), [a, b] = pick(rnd, WHEN.filter((x) => x[2] === g)), why = g === 0 ? `Every ${a} has all that a ${b} needs.` : g === 1 ? `A trapezoid has only 1 pair of parallel sides; a ${b} has 2.` : `${DEFW[b]} A ${a} does not always have ${g === 2 ? "4 right angles" : "4 equal sides"}.`;
  return tq(level, form(rnd, `When is a ${a} also a ${b}?`, `Finish the argument: A ${a} is ___ a ${b}. Which words are right?`), WHENS[g], shuffled(rnd, [0, 1, 2, 3].filter((x) => x !== g)).map((x): TCand => [WHENS[x], x === 0 ? `Some ${pluralQ(a)} are not ${pluralQ(b)}.`.replace("Some trapezoids are", "Trapezoids are") : x === 1 ? `Some ${pluralQ(a)} are ${pluralQ(b)}.`.replace(/^Some/, g === 0 ? "All" : "Some") : g === 0 ? "Nothing more is needed." : g === 1 ? "A trapezoid cannot have that." : `That does not make a ${a} a ${b}.`]), why);
};
const gCounter: Gen = (rnd, level) => {
  const s = int(rnd, 3, 25), [a, b] = uneq(rnd, 2, 25), N = () => re(() => { const v = int(rnd, 42, 138); return Math.abs(v - 90) > 5 ? v : undefined; });
  const S = `a ${s} by ${s} square`, Re = `a ${a} by ${b} rectangle`, Rh = `a rhombus with a ${N()}° angle`, T9 = "a trapezoid with a 90° angle", Tn = `a trapezoid with a ${N()}° angle`;
  // what the sentence is about, what it says, the shape that breaks it, the others (true: the sentence is about them, and fits)
  const [x0, y0, R, W, why] = pick(rnd, [
    ["4 right angles", "is a square", Re, [[S, true], [Rh, false], [T9, false]], "It has 4 right angles, but its sides are not all equal"], ["4 equal sides", "is a square", Rh, [[S, true], [Re, false], [T9, false]], "It has 4 equal sides, but no right angles"],
    ["a right angle", "is a rectangle", T9, [[S, true], [Re, true], [Rh, false]], "It has a right angle, but it is a trapezoid"], ["4 equal sides", "has no right angles", S, [[Rh, true], [Re, false], [T9, false]], "It has 4 equal sides and 4 right angles"],
    ["parallel sides", "is a parallelogram", Tn, [[S, true], [Re, true], [Rh, true]], "It has parallel sides, but only 1 pair"],
  ] as [string, string, string, [string, boolean][], string][]);
  return tq(level, form(rnd, `${who(rnd)} says, "Every quadrilateral with ${x0} ${y0}." Which shape shows the mistake?`, `"Every quadrilateral with ${x0} ${y0}." Which shape proves that this is wrong?`), R, shuffled(rnd, W).map(([x, fit]): TCand => [x, fit ? `The sentence is true for it: it has ${x0} and ${y0}.` : `The sentence is not about it: it does not have ${x0}.`]), `For ${R}, it fails. ${why}.`);
};
const ONLY: Record<string, string> = { square: "a rectangle and a rhombus", rectangle: "a rectangle, but not a square", rhombus: "a rhombus, but not a square", parallelogram: "a parallelogram, nothing more", trapezoid: "a trapezoid" };
const gTrue: Gen = (rnd, level) => {
  const c = pick(rnd, CATS), p = quad(rnd, c);
  return tq(level, form(rnd, "Which words describe quadrilateral ABCD?", "What can you prove about ABCD? It is ___."), ONLY[c], shuffled(rnd, CATS.filter((x) => x !== c)).map((x): TCand => [ONLY[x], "Check the angles and the lengths of the sides again."]), hasW(p), fig(p));
};
const gUse: Gen = (rnd, level) => {
  const s = int(rnd, 9, 31) * 500, a = (s / 1000) * s, per = rnd() < 0.45, T = pick(rnd, per ? ["A rectangle is also a rhombus. Its", "A rhombus is also a rectangle. Its"] : ["A rhombus has a right angle, and its", "Two sides that meet in a rectangle are equal. Each"]);
  const q = per ? `${T} perimeter is ${D3(4 * s)} units. What is its area, in square units?` : `${T} side is ${D3(s)} units long. What is its area, in square units?`.replace("Each side", "Each");
  return d3q(level, q, a, shuffled(rnd, [[4 * s, "That is the perimeter; multiply two sides for the area."], [2 * s, "Multiply the side by itself; do not double it."], [a + 1000, "Check the multiplication."], [2 * a, "That is two squares."], ...(per ? [[s, "That is one side."]] : [])] as Cand[]), `It must be a square.${per ? ` Each side is ${D3(4 * s)} ÷ 4 = ${D3(s)}, and` : ""} ${D3(s)} ${X} ${D3(s)} = ${D3(a)}.`);
};
const gNone: Gen = (rnd, level) => {
  const [r, e, b, o] = re(() => { const l = [int(rnd, 5, 32), int(rnd, 5, 32), int(rnd, 5, 24), int(rnd, 5, 24)]; return new Set(l).size === 4 ? l : undefined; }), n = r + e + b + o, k = int(rnd, 0, 2), ans = [o, r, e][k], R = r + b, E = e + b;
  const how = k === 0 ? `Rectangles or rhombuses: ${R} + ${E} − ${b} = ${R + E - b}. The others: ${n} − ${R + E - b} = ${o}.` : `Shapes with both are squares: ${k === 1 ? R : E} − ${b} = ${ans}.`;
  return nq(level, `A box holds ${n} parallelograms. ${R} have 4 right angles, ${E} have 4 equal sides, and ${b} have both. How many ${k === 0 ? "are neither rectangles nor rhombuses" : k === 1 ? "are rectangles, but not squares" : "are rhombuses, but not squares"}?`, ans, shuffled(rnd, (k === 0 ? [[b, "Those have both: they are squares."], [n - R, "Take the rhombuses away too."], [n - E, "Take the rectangles away too."], [Math.abs(n - R - E), "The squares were taken away twice."]] : [[k === 1 ? R : E, "That counts the squares too."], [b, "Those are the squares."], [n - (k === 1 ? R : E), "That is what is left of the whole box."], [k === 1 ? e : r, `Those are the ${k === 1 ? "rhombuses" : "rectangles"} that are not squares.`]]) as Cand[]), how);
};

// ======================= chapters =======================
const T16 = {
  aa: Q6(alt(aThird, aRight), aKind, aPair, alt(aWhere, aC), alt(aSteps, aSum), aRatio),
  ss: Q6(sPick, sPer, sEach, sNames, alt(sFence, sPoint), sWire),
  ct: Q6(cDesc, cPlane, cIso2, cMust, alt(cVertex, cOther), cPoint),
  nq: Q6(qDesc, qPlane, qAngle, qFourth, qPerim, qRiddle),
  cq: Q6(kSet, kRing, kRule, kAngles, kMove, kExtra),
  an: Q6(nFit, nNot, nBag, nShare, nMissing, nCan),
  ps: Q6(pSide, pWay, pMoves, pPoint, pCorners, pTrap),
  dq: Q6(dLast(["parallelogram"]), dJoin, dLast(["rhombus", "rectangle", "square"]), dPick, dFix, dCant),
  rl: Q6(rTree, rFill, rProp, rCounter, rSum, rNot),
  ra: Q6(gProve, gWhen, gCounter, gTrue, gUse, gNone),
};
const intros = (): Record<keyof typeof T16, IntroPart[]> => ({
  aa: I("The 3 angles make 180°", "Name a triangle by its largest angle. Acute: every angle is smaller than 90°. Right: one angle is exactly 90°. Obtuse: one angle is larger than 90°. The 3 angles of every triangle add up to 180°, so two angles tell you the third. When angles are given as \"times as large\", count equal parts and share 180° among them. On a grid, compare a corner with a square corner: two sides make one when their moves trade places and one turns around, such as right 8, up 7 and left 7, up 8.", "Two angles are 12° and 11°. Together they make 23°, so 157° is left for the third angle. That is more than 90°: the triangle is obtuse."),
  ss: I("Compare the sides", `Scalene: no two sides are equal. Isosceles: at least 2 sides are equal. Equilateral: all 3 sides are equal, so it is isosceles too. Lengths can hide: write them ${US ? "with the same unit and in simplest form (6/12 is 1/2, and 12 inches are 1 foot)" : "in the same unit and with the same places (0.70 is 0.7, and 100 centimeters are 1 meter)"} before you compare. The perimeter is all 3 sides together. Take away the sides you know; if two equal sides are left, divide by 2. On a grid, two sides are equal when they cross the same numbers of spaces, such as 8 one way and 7 the other.`, `An isosceles triangle has a perimeter of 100 ${un()}, and its shortest side is 20 ${un()}. The two equal sides share 80, so each is **40** ${un()} long.`.replace(/\*\*/g, "")),
  ct: I("Two names at once", "A triangle has a name for its angles (acute, right, or obtuse) and a name for its sides (scalene or isosceles; equilateral when all 3 are equal). Angles and sides go together: across from equal sides are equal angles. So two equal angles mean two equal sides, and three different angles mean three different sides. An equilateral triangle has three angles of 60°. Remember that the angles add up to 180°. On a grid, a square corner has moves that trade places, with one turned around: right 8, up 7 and left 7, up 8 also have the same length.", "Two angles are 10° and 10°. The third is 160°, so the triangle is obtuse. Two angles are equal, so two sides are equal: it is isosceles."),
  nq: I("From quadrilateral to square", "A quadrilateral has 4 sides, and its 4 angles add up to 360°. A trapezoid has exactly 1 pair of parallel sides. A parallelogram has 2 pairs. Its opposite sides are equal, its opposite angles are equal, and two angles next to each other add up to 180°. So one right angle makes all 4 angles right. A rectangle is a parallelogram with 4 right angles, a rhombus one with 4 equal sides, and a square has both. The best name is the one that says the most.", "One angle of a parallelogram is 30°. The angle across from it is 30° too, and the two others are 150° each. Two sides that meet are equal, so all 4 are: it is a rhombus."),
  cq: I("Test one rule at a time", "To sort quadrilaterals, ask: How many pairs of parallel sides? Are there 4 right angles? Are there 4 equal sides? A shape belongs to a group when it follows the rule, even if it has a better name: a square follows the rules for rectangles and for rhombuses. In a parallelogram, angles across from each other are equal, and angles next to each other add up to 180°. A fact that every shape of a group has cannot tell you more; look for a new fact. When a corner moves, test the new shape from the start.", "Is a square a parallelogram? It has 2 pairs of parallel sides, so yes. It belongs in that group, and also with the rectangles and the rhombuses."),
  an: I("One shape, many names", "Start at the top and go down: every shape with 4 sides is a quadrilateral. With exactly 1 pair of parallel sides, it is a trapezoid, and no other name fits. With 2 pairs, it is a parallelogram. With 4 right angles, it is a rectangle too. With 4 equal sides, it is a rhombus too. With both, it is a square, and all 5 names fit. In a parallelogram, opposite sides are equal, and one right angle makes all 4 right. Two shapes share the names that are on both lists.", "What can we call a square tile? Quadrilateral, parallelogram, rectangle, rhombus, and square. When you count the rectangles in a box, count the squares too."),
  ps: I("Same lean, never meet", "Parallel sides lean in the same way and never meet, however long they are drawn. On a grid, follow each side and write its move. Two sides are parallel when both repeat the same small step: right 7, up 11 and right 14, up 22 are parallel, because the second is the first one twice. The way back is the opposite move, left and down. In a parallelogram, opposite sides are parallel and equal, so their moves are the same. A trapezoid has exactly 1 parallel pair. Sides that meet at a corner are never parallel.", "One side goes right 12, down 11, and the side across from it goes right 24, down 22. They are parallel, but not equal: this is no parallelogram."),
  dq: I("Copy the move", "To finish a parallelogram ABCD, use its parallel sides: the way from A to D is the same as the way from B to C. Rectangles, rhombuses, and squares are parallelograms, so this works for them too. Then check the rest: 4 right angles for a rectangle, 4 equal sides for a rhombus, both for a square. A shape cannot be drawn when the facts do not fit its name: a rectangle has only 90° angles, and opposite sides of a parallelogram are always equal. A trapezoid has exactly 1 pair of parallel sides, and it can have right angles.", "From B to C is right 11, up 12. So go right 11, up 12 from A as well, and draw D there."),
  rl: I("A tree of shapes", "Quadrilaterals split into kinds, and the kinds split again. Rectangles and rhombuses are kinds of parallelograms, and squares are rectangles and rhombuses at once. Trapezoids are on their own branch. What is true of a kind is true of every kind below it: whatever all parallelograms have, all squares have too. It does not work upward: a rule for squares may fail for a rectangle. One shape that breaks a sentence proves that it is wrong. If groups share shapes, the shared ones are counted twice, so subtract them once.", "All parallelograms have opposite sides that are parallel. A square is a parallelogram, so its opposite sides are parallel; no need to check."),
  ra: I("Say it and prove it", "An argument needs a reason that is always enough. To prove a name, show what the name needs: 2 pairs of parallel sides for a parallelogram, 4 right angles for a rectangle, 4 equal sides for a rhombus, both for a square. A fact that other shapes have too is not enough. To prove that a sentence is wrong, find one shape that breaks it. Relationships also help you work: if a shape is a rectangle and a rhombus, it is a square, and its area is side times side. When groups share squares, count the squares only once.", "\"Every quadrilateral with 2 equal sides is a rhombus.\" Is that true? A rectangle of 30 by 40 has equal sides across from each other, but it is no rhombus. The sentence is wrong."),
});
const IM = intros(); US = true; const IU = intros(); US = false;
const usQuiz = (quiz: GkChapter["quiz"]): GkChapter["quiz"] => (rnd) => { US = true; try { return quiz(rnd); } finally { US = false; } };
let J = 0; // small strides through the seed, as in Topic 8
const CH = (id: string, k: keyof typeof T16): GkChapter => { J = (J % 10) + 1; return C(id, IM[k], by(J, T16[k])); };
const CM2 = (id: string, k: keyof typeof T16): GkChapter => { const c = CH(id, k); return { ...c, us: { intro: IU[k], quiz: C(id, IU[k], usQuiz(by(J + 3, T16[k]))).quiz } }; };
export const CHAPTERS: GkChapter[] = [
  CH("16.1.1", "aa"), CM2("16.1.2", "ss"), CH("16.1.3", "ct"),
  CH("16.2.1", "nq"), CH("16.2.2", "cq"), CH("16.2.3", "an"), CH("16.2.4", "ps"), CH("16.2.5", "dq"),
  CH("16.3.1", "rl"), CH("16.4.1", "ra"),
];
