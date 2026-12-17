// Math mode M9, Grade 3 Topic 15
// ==== Topic 15: Attributes of Two-Dimensional Shapes. Grade 1 names triangles to octagons, counts sides, vertices and
// square corners and tells squares from rectangles; Grade 2 uses the words polygon, quadrilateral and angle, sorts
// polygons by sides and square corners and compares them by their numbers. Topic 15 goes further (Common Core 3.G.A.1,
// with 3.OA.A.3 and 3.OA.D.8 in the counting stories): right angles, parallel sides and equal sides as the attributes
// that define a quadrilateral; rectangles (4 right angles), parallelograms (2 pairs of parallel sides), rhombuses (4
// equal sides), squares (both) and trapezoids (exactly 1 pair of parallel sides, as Grade 3 books define them), each
// told by its reason and not by how it is turned; the best name and every name that fits (a square is also a rectangle,
// a rhombus and a parallelogram; a parallelogram is never a trapezoid here); polygons and shapes that are not polygons
// (open, curved, sides that cross); angles smaller than, equal to or larger than a right angle; sides and vertices of
// many polygons multiplied, compared and found in two steps; and drawings finished or checked with precision on dot
// paper. The wrong answers are the common mistakes: a shape judged by how it is turned, a square not counted as a
// rectangle or a rhombus, a parallelogram called a trapezoid, a kite taken for a rhombus, 4 sides taken as enough, a
// pushed-in corner taken to spoil a polygon, a corner off by one dot. Shapes are drawn from their corners on the grid
// (every answer is worked out again from them in the test). The `geo` pictures get two marks (src/render/art-geo.ts):
// ticks on equal sides and squares in right angles, used where they help and left out where the question asks for
// them or on hard questions. Introductions use shapes and numbers that no question uses. ====
import type { CountPic, GeoShape } from "../../render/art-count";
import { cap, ex, type GkChapter, int, NAMES, type Opt, pick, pickOne, type Rnd, shuffled, six } from "../gk";
import type { IntroPart, Level, Question } from "../course";
import { COL14, convex14, corners14, CURVE14, equal14, numQ, OPEN14, SH14, sides14, sq14, textQ, turn14 } from "../g1";
import { C, re } from "./shared";

type P = [number, number][];
type Gen = (rnd: Rnd, level: Level) => Question;
type Cat = "square" | "rectangle" | "rhombus" | "parallelogram" | "trapezoid" | "quadrilateral";
const Q6 = (...f: Gen[]) => (rnd: Rnd): Question[] => six((i, level) => f[i](rnd, level));
const L3 = <T>(lv: Level, e: T, m: T, h: T) => (lv === "easy" ? e : lv === "medium" ? m : h);
const who = (rnd: Rnd) => pick(rnd, NAMES);
const nq = (level: Level, question: string, n: number, cands: [number, string][], right: string, hi = 100) => {
  const how = right.replace(/^\d+\. /, "");
  const near = [1, -1, 2, -2, 3].map((k): [number, string] => [n + k, `That is ${Math.abs(k)} too ${k > 0 ? "many" : "few"}. ${how}`]);
  return numQ(level, question, n, [...cands, ...near].filter(([x]) => x >= 0 && x !== n), right, { shuffle: true }, hi);
};

// ---- geometry on the grid ----
const vec = (a: [number, number], b: [number, number]): [number, number] => [b[0] - a[0], b[1] - a[1]];
const crs = (u: [number, number], v: [number, number]) => u[0] * v[1] - u[1] * v[0];
const dt = (u: [number, number], v: [number, number]) => u[0] * v[0] + u[1] * v[1];
const sidesV = (p: P) => { const q = corners14(p); return q.map((a, i) => vec(a, q[(i + 1) % q.length])); };
/** Pairs of parallel sides (of a quadrilateral: 0, 1 or 2). */
export const par15 = (p: P) => { const s = sidesV(p); let k = 0; for (let i = 0; i < s.length; i++) for (let j = i + 1; j < s.length; j++) if (crs(s[i], s[j]) === 0) k++; return k; };
const rt = (p: P) => sq14(p);
const eq = (p: P) => equal14(p);
const ext = (p: P) => [Math.max(...p.map((v) => v[0])) - Math.min(...p.map((v) => v[0])), Math.max(...p.map((v) => v[1])) - Math.min(...p.map((v) => v[1]))];
const norm = (p: P): P => { const mx = Math.min(...p.map((v) => v[0])), my = Math.min(...p.map((v) => v[1])); return p.map(([x, y]) => [x - mx, y - my]); };
const area2 = (p: P) => Math.abs(p.reduce((t, a, i) => t + crs(a, p[(i + 1) % p.length]), 0));
const upright = (p: P) => sidesV(p).some(([x, y]) => x === 0 || y === 0);
/** The best name of a convex quadrilateral. */
export function cat15(p: P): Cat {
  const r = rt(p), e = eq(p), k = par15(p);
  return r === 4 ? (e ? "square" : "rectangle") : e ? "rhombus" : k === 2 ? "parallelogram" : k === 1 ? "trapezoid" : "quadrilateral";
}
/** Every name that fits (from the most general). */
export const fits15 = (c: Cat): Cat[] => ({ square: ["quadrilateral", "parallelogram", "rectangle", "rhombus", "square"], rectangle: ["quadrilateral", "parallelogram", "rectangle"], rhombus: ["quadrilateral", "parallelogram", "rhombus"],
  parallelogram: ["quadrilateral", "parallelogram"], trapezoid: ["quadrilateral", "trapezoid"], quadrilateral: ["quadrilateral"] } as Record<Cat, Cat[]>)[c];
const isA = (p: P, c: Cat) => fits15(cat15(p)).includes(c);
const a = (c: string) => `a ${c}`;
const PL: Record<string, string> = { square: "squares", rectangle: "rectangles", rhombus: "rhombuses", parallelogram: "parallelograms", trapezoid: "trapezoids", quadrilateral: "quadrilaterals", triangle: "triangles", pentagon: "pentagons", hexagon: "hexagons", octagon: "octagons" };

/** Every parallelogram on the grid at most 4 by 4 (at least 2 by 2), sorted by its best name. */
const PG: Record<Cat, P[]> = { square: [], rectangle: [], rhombus: [], parallelogram: [], trapezoid: [], quadrilateral: [] };
/** Kites: 2 pairs of equal sides next to each other (the look-alike of a rhombus). */
const KITE: P[] = [];
{
  const seen = new Set<string>();
  for (let ux = -4; ux <= 4; ux++) for (let uy = -4; uy <= 4; uy++) for (let vx = -4; vx <= 4; vx++) for (let vy = -4; vy <= 4; vy++) {
    const u: [number, number] = [ux, uy], v: [number, number] = [vx, vy];
    if (crs(u, v) <= 1) continue;
    const p = norm([[0, 0], u, [ux + vx, uy + vy], v]), [w, h] = ext(p);
    if (w > 4 || h > 4 || w < 2 || h < 2) continue;
    const key = [...p].map((x) => x.join(",")).sort().join(" ");
    if (seen.has(key)) continue;
    seen.add(key); PG[cat15(p)].push(p);
  }
  // trapezoids: two flat bases of different lengths
  for (let h = 2; h <= 3; h++) for (let t0 = 0; t0 <= 3; t0++) for (let T = 1; t0 + T <= 4; T++) for (let b0 = 0; b0 <= 3; b0++) for (let B = 1; b0 + B <= 4; B++) {
    if (T === B) continue;
    const p = norm([[t0, 0], [t0 + T, 0], [b0 + B, h], [b0, h]]);
    if (ext(p)[0] >= 2 && convex14(p) && sides14(p) === 4 && cat15(p) === "trapezoid") PG.trapezoid.push(p);
  }
  // kites (two pairs of equal sides next to each other) and other quadrilaterals with no parallel sides
  for (let c = 1; c <= 2; c++) for (let h1 = 1; h1 <= 3; h1++) for (let h2 = h1 + 1; h2 <= 4; h2++) {
    const p: P = [[c, 0], [2 * c, h1], [c, h2], [0, h1]];
    if (convex14(p) && cat15(p) === "quadrilateral") { PG.quadrilateral.push(p); KITE.push(p); }
  }
  for (let x1 = 2; x1 <= 4; x1++) for (let y2 = 1; y2 <= 4; y2++) for (let x3 = 0; x3 <= 4; x3++) for (let y3 = 1; y3 <= 4; y3++) {
    const p = norm([[0, 0], [x1, 0], [4, y2], [x3, y3]]);
    if (sides14(p) === 4 && convex14(p) && area2(p) >= 8 && cat15(p) === "quadrilateral" && ext(p)[1] >= 2 && !PG.quadrilateral.some((q) => q.join() === p.join())) PG.quadrilateral.push(p);
  }
}
const CATS: Cat[] = ["square", "rectangle", "rhombus", "parallelogram", "trapezoid", "quadrilateral"];
/** A shape of that best name, turned or flipped; `up`: one with a flat side when there is one. */
function shape(rnd: Rnd, c: Cat, up = false): P {
  const pool = up && PG[c].some(upright) ? PG[c].filter(upright) : PG[c];
  return turn14(pick(rnd, pool), int(rnd, 0, 7));
}
const anyQuad = (rnd: Rnd) => shape(rnd, pick(rnd, CATS));
const G = (p: P, c: number, o: Partial<GeoShape> = {}): CountPic => ({ kind: "geo", shape: { pts: p, c, ...o } });

// ---- words ----
const rtW = (n: number) => (n === 0 ? "no right angles" : n === 1 ? "1 right angle" : `${n} right angles`);
const rtP = (n: number) => (n === 0 ? "no right angles" : `exactly ${rtW(n)}`);
const parP = (k: number) => (k === 0 ? "no parallel sides" : k === 1 ? "exactly 1 pair of parallel sides" : `exactly ${k} pairs of parallel sides`);
/** What a quadrilateral has, said as a correction: "It has 2 pairs of parallel sides and no right angles." */
const has = (p: P) => `It has ${parP(par15(p)).replace("exactly ", "")} and ${rtW(rt(p))}${eq(p) ? ", and all 4 sides are equal" : ""}.`;
/** A statement about a shape and whether it holds. */
type St = { s: string; ok: boolean };
/** Short answers (long ones shrink the picture on a small phone): what the shape has. */
const kW = (n: number) => (n === 0 ? "no parallel sides" : n === 1 ? "1 pair of parallel sides" : `${n} pairs of parallel sides`);
const stR = (p: P, n: number): St => ({ s: rtW(n), ok: rt(p) === n });
const stK = (p: P, n: number): St => ({ s: kW(n), ok: par15(p) === n });
const stE = (p: P, e: boolean): St => ({ s: e ? "all sides equal" : "sides not all equal", ok: eq(p) === e });

/** A question whose 4 answers are shapes on dot paper, each in its own color. */
function pickShapes(rnd: Rnd, level: Level, question: string, right: P, why: string, wrongs: [P, string][], o: Partial<GeoShape> = {}, what = "shape"): Question {
  const cs = shuffled(rnd, [0, 1, 2, 3, 4, 5]);
  if (wrongs.length < 3) throw new Error(`pickShapes: ${question}`);
  const opt = (p: P, i: number, ok: boolean, w: string): Opt => ({ label: `the ${COL14[cs[i]]} ${what}`, pic: G(p, cs[i], o), ok, why: w });
  return pickOne(rnd, level, question, [opt(right, 0, true, why), ...wrongs.slice(0, 3).map(([p, w], i) => opt(p, i + 1, false, w))]);
}
/** Shapes on one card with letters under them (for counting). */
const cardOf = (rnd: Rnd, ps: (P | GeoShape)[]): CountPic => { const cs = shuffled(rnd, [0, 1, 2, 3, 4, 5]); return { kind: "geoMany", items: ps.map((s, i) => (Array.isArray(s) ? { pts: s, c: cs[i % 6] } : { ...s, c: cs[i % 6] })), letters: true, grid: true }; };

// ---- 15-1: attributes of quadrilaterals ----
const QUADQ = "How many right angles does this quadrilateral have?";
/** Right angles counted (no squares drawn in the corners). */
const rightCount: Gen = (rnd, level) => {
  const c = L3(level, pick(rnd, ["rectangle", "trapezoid", "square"] as Cat[]), pick(rnd, ["trapezoid", "parallelogram", "quadrilateral", "rectangle"] as Cat[]), pick(rnd, ["square", "rectangle", "rhombus", "quadrilateral", "trapezoid"] as Cat[]));
  const p = shape(rnd, c, level === "easy"), r = rt(p), how = "Check each corner with the corner of a page: a right angle fits it exactly.";
  const opts = [0, 1, 2, 4].filter((n) => n !== r).map((n): [string, string] => [rtW(n), n > r ? `${cap(rtW(n))} is too many: ${r === 0 ? "none of the corners is a right angle" : `only ${r} of the corners ${r === 1 ? "is a right angle" : "are right angles"}`}. ${how}` : `There are more: ${rtW(r)}. ${how}`]);
  return textQ(level, QUADQ, rtW(r), opts, `${rtW(r)}. ${how}`, { pic: G(p, int(rnd, 0, 5), { ticks: true }) });
};
/** Which statement is true about this quadrilateral (ticks and right-angle squares drawn on easier ones). */
function trueAbout(rnd: Rnd, level: Level, p: P, marks: boolean): Question {
  const all = [stR(p, 0), stR(p, 1), stR(p, 2), stR(p, 4), stK(p, 0), stK(p, 1), stK(p, 2), stE(p, true), stE(p, false)];
  const right = pick(rnd, all.filter((s) => s.ok)), wrong = shuffled(rnd, all.filter((s) => !s.ok)).slice(0, 3);
  const fix = () => `Look again: the shape does not show that. ${has(p)}`;
  return textQ(level, "What does this quadrilateral have?", right.s, wrong.map((w): [string, string] => [w.s, fix()]), `${right.s}. ${has(p)}`, { pic: G(p, int(rnd, 0, 5), marks ? { ticks: true, rt: true } : {}) });
}
/** "Which quadrilateral has exactly 1 pair of parallel sides and exactly 2 right angles?" */
function twoAttr(rnd: Rnd, level: Level, right: P, marks: boolean): Question {
  const k = par15(right), r = rt(right), wr: [P, string][] = [], keys = new Set([cat15(right) + k + r]);
  for (let t = 0; t < 400 && wr.length < 3; t++) {
    const p = anyQuad(rnd), key = cat15(p) + par15(p) + rt(p);
    if ((par15(p) === k && rt(p) === r) || keys.has(key)) continue;
    const near = par15(p) === k || rt(p) === r;
    if (!near && t < 200 && wr.length < 2) continue;
    keys.add(key); wr.push([p, `${has(p)} The shape must have both: ${parP(k)} and ${rtP(r)}.`]);
  }
  return pickShapes(rnd, level, `Which quadrilateral has ${parP(k)} and ${rtP(r)}?`, right, `${has(right)}`, wr, marks ? { ticks: true } : {});
}
const attrQ = (marks: boolean): Gen => (rnd, level) => trueAbout(rnd, level, shape(rnd, pick(rnd, CATS), level !== "hard"), marks);
const attr2: Gen = (rnd, level) => twoAttr(rnd, level, shape(rnd, pick(rnd, ["rectangle", "trapezoid", "parallelogram", "trapezoid", "quadrilateral", "rhombus"] as Cat[])), false);

/** Each kind of quadrilateral: what makes it one, and why a shape is not one. */
const DEF: Record<"rectangle" | "parallelogram" | "rhombus" | "trapezoid", { yes: string; no: (p: P) => string; rule: string }> = {
  rectangle: { yes: "4 right angles", no: (p) => (rt(p) === 0 ? "no right angles" : `only ${rtW(rt(p))}`), rule: "A rectangle is a quadrilateral with 4 right angles." },
  parallelogram: { yes: "2 pairs of parallel sides", no: (p) => (par15(p) === 0 ? "no parallel sides" : "only 1 pair of parallel sides"), rule: "A parallelogram is a quadrilateral with 2 pairs of parallel sides." },
  rhombus: { yes: "4 equal sides", no: () => "sides not all equal", rule: "A rhombus is a quadrilateral with 4 sides of the same length." },
  trapezoid: { yes: "only 1 pair of parallel sides", no: (p) => (par15(p) === 2 ? "2 pairs of parallel sides" : "no parallel sides"), rule: "A trapezoid is a quadrilateral with exactly 1 pair of parallel sides." },
};
type K4 = keyof typeof DEF;
/** Shapes that are not of a kind, the near misses first. */
const NOT: Record<K4, Cat[]> = { rectangle: ["parallelogram", "trapezoid", "rhombus", "quadrilateral"], parallelogram: ["trapezoid", "quadrilateral", "trapezoid"], rhombus: ["parallelogram", "quadrilateral", "rectangle", "trapezoid"], trapezoid: ["parallelogram", "quadrilateral", "rectangle", "rhombus"] };
const IS: Record<K4, Cat[]> = { rectangle: ["rectangle", "square"], parallelogram: ["parallelogram", "rectangle", "rhombus", "square"], rhombus: ["rhombus", "square"], trapezoid: ["trapezoid"] };
const whyNot = (k: K4, p: P) => `It has ${DEF[k].no(p)}. ${DEF[k].rule}`;
/** Easy: which shape is one (the others are near misses). */
const pickKind = (k: K4): Gen => (rnd, level) => {
  const right = shape(rnd, level === "easy" ? IS[k][0] : pick(rnd, IS[k]), level === "easy"), nots = shuffled(rnd, NOT[k]).slice(0, 3);
  if (k === "rhombus" && !nots.includes("quadrilateral")) nots[2] = "quadrilateral";
  const ws = nots.map((c): [P, string] => { const p = c === "quadrilateral" && k === "rhombus" ? turn14(pick(rnd, KITE), int(rnd, 0, 7)) : shape(rnd, c, level === "easy"); return [p, whyNot(k, p)]; });
  return pickShapes(rnd, level, `Which shape is ${a(k)}?`, right, `It has ${DEF[k].yes}. ${DEF[k].rule}`, ws, { ticks: k !== "rhombus", rt: k !== "rectangle" });
};
/** Medium: is this shape one? Yes or no, with the reason; exactly one option has the right answer and the reason that
 * decides it. A "Yes" with a true reason that is not enough (4 sides) appears only when the answer is no. */
const NOS: Record<K4, string[]> = { rectangle: ["no right angles", "only 2 right angles", "only 1 right angle"], parallelogram: ["no parallel sides", "only 1 pair of parallel sides"],
  rhombus: ["sides not all equal"], trapezoid: ["2 pairs of parallel sides", "no parallel sides"] };
const MYTH: Record<K4, string> = { rectangle: "sides not all equal", parallelogram: "no right angles", rhombus: "no right angles", trapezoid: "sides not all equal" };
const isKind = (k: K4): Gen => (rnd, level) => {
  const yes = rnd() < 0.5, c = yes ? pick(rnd, IS[k]) : pick(rnd, NOT[k]), p = shape(rnd, c, level === "easy" && k !== "rhombus"), right = yes ? `Yes: ${DEF[k].yes}` : `No: ${DEF[k].no(p)}`;
  const cands: [string, string][] = [];
  if (yes) {
    if (cat15(p) === "square" && k !== "parallelogram") cands.push(["No: it is a square", `A square has every attribute ${a(k)} needs, so it is ${a(k)} too. ${DEF[k].rule}`]);
    for (const w of shuffled(rnd, NOS[k])) cands.push([`No: ${w}`, `Look again: it has ${DEF[k].yes}. ${DEF[k].rule}`]);
    cands.push([`No: ${MYTH[k]}`, `That does not matter here: it has ${DEF[k].yes}. ${DEF[k].rule}`]);
  } else {
    cands.push([`Yes: ${DEF[k].yes}`, `Look again: it has ${DEF[k].no(p)}. ${DEF[k].rule}`]);
    for (const w of shuffled(rnd, NOS[k])) if (`No: ${w}` !== right) cands.push([`No: ${w}`, `That is not what this shape shows: it has ${DEF[k].no(p)}. ${DEF[k].rule}`]);
    cands.push(["Yes: 4 sides", `Every quadrilateral has 4 sides; that is not enough. ${DEF[k].rule}`]);
  }
  cands.push(["No: it is turned", `Turning a shape does not change its sides and angles. ${DEF[k].rule}`]);
  return textQ(level, `Is this quadrilateral ${a(k)}?`, right, shuffled(rnd, cands), `${right}. ${DEF[k].rule}`, { pic: G(p, int(rnd, 0, 5), k === "rhombus" ? { rt: true } : k === "rectangle" ? { ticks: true } : {}) });
};
/** Hard: how many of these quadrilaterals are of that kind (squares count too). */
const countKind = (k: K4): Gen => (rnd, level) => {
  const n = int(rnd, 2, 4), ins = Array.from({ length: n }, (_, i) => shape(rnd, IS[k][i % IS[k].length])), outs = Array.from({ length: 6 - n }, (_, i) => shape(rnd, NOT[k][i % NOT[k].length]));
  const all = shuffled(rnd, [...ins, ...outs]), sq = ins.filter((p) => cat15(p) !== IS[k][0]).length, tilt = ins.filter((p) => !upright(p)).length;
  const near = outs.filter((p) => cat15(p) === NOT[k][0]).length;
  const right = `${n}. ${DEF[k].rule} ${k === "trapezoid" ? "A parallelogram has 2 pairs, so it is not a trapezoid." : `${k === "parallelogram" ? "Rectangles, rhombuses and squares" : "Squares"} count too, and a turned shape still counts.`}`;
  const cands: [number, string][] = [[n - sq, `${k === "parallelogram" ? "Rectangles, rhombuses and squares" : "Squares"} count too: they have every attribute ${a(k)} needs.`], [n - tilt, "A turned shape counts too: turning does not change its sides and angles."], [n + near, `The ${PL[NOT[k][0]]} do not count: they have ${DEF[k].no(outs.find((p) => cat15(p) === NOT[k][0]) ?? outs[0])}.`]];
  return { ...nq(level, `How many of these quadrilaterals are ${PL[k]}?`, n, cands, right, 6), pic: cardOf(rnd, all) };
};
/** Hard: which shape is NOT of that kind (3 are, turned; one near miss). */
const notKind = (k: K4): Gen => (rnd, level) => {
  const p = shape(rnd, NOT[k][0]);
  const ins = IS[k].length > 1 ? [IS[k][1], IS[k][0], pick(rnd, IS[k])] : [k, k, k] as Cat[];
  const ws = ins.map((c): [P, string] => { const q = shape(rnd, c); return [q, `This one is ${a(k)}: it has ${DEF[k].yes}${cat15(q) !== k ? ` (it is ${a(cat15(q))} too)` : ""}.`]; });
  return pickShapes(rnd, level, `Which shape is NOT ${a(k)}?`, p, `It has ${DEF[k].no(p)}. ${DEF[k].rule}`, ws);
};

// ---- 15-1: polygons ----
const POLY = SH14.filter((p) => convex14(p) && sides14(p) >= 5);
const polyRight: Gen = (rnd, level) => {
  const p = turn14(pick(rnd, POLY), int(rnd, 0, 7)), r = rt(p), n = sides14(p), how = `Check each of the ${n} angles with the corner of a page.`;
  const cands = [n, n - r, r + 1, r - 1, r + 2].filter((x) => x >= 0 && x <= n && x !== r).map((x): [string, string] => [rtW(x), x === n ? `${n} is every angle of the polygon; ${r === 0 ? "none of them is a right angle" : `only ${r} of them ${r === 1 ? "is a right angle" : "are right angles"}`}. ${how}` : x === n - r && x !== 0 ? `${x} angles are NOT right angles; count the right ones. ${how}` : `${x > r ? "Too many" : "Too few"}. ${how}`]);
  return textQ(level, "How many right angles does this polygon have?", rtW(r), cands, `${rtW(r)}. ${how}`, { pic: G(p, int(rnd, 0, 5)) });
};
const polyTrue: Gen = (rnd, level) => {
  const p = turn14(pick(rnd, POLY), int(rnd, 0, 7)), n = sides14(p), r = rt(p);
  const st = (s: string, ok: boolean): St => ({ s, ok });
  const all = [...[n - 1, n, n + 1].map((m) => st(`${m} sides, ${m} vertices`, m === n)), ...[0, 1, 2, 3, 4].filter((m) => m <= n).map((m) => st(rtW(m), m === r)), stE(p, true), stE(p, false)];
  const right = pick(rnd, all.filter((s) => s.ok)), wr = shuffled(rnd, all.filter((s) => !s.ok)).slice(0, 3);
  const what = `It has ${n} sides, ${n} vertices and ${rtW(r)}${eq(p) ? "; its sides are all the same length" : ""}.`;
  return textQ(level, "What does this polygon have?", right.s, wr.map((w): [string, string] => [w.s, `Look again: the polygon does not show that. ${what}`]), `${right.s}. ${what}`, { pic: G(p, int(rnd, 0, 5)) });
};
const polyTwo: Gen = (rnd, level) => {
  const pool = [...POLY, ...PG.trapezoid, ...PG.rectangle, ...PG.parallelogram, ...SH14.filter((p) => sides14(p) === 3)];
  const right = turn14(pick(rnd, pick(rnd, [POLY, POLY, SH14.filter((p) => sides14(p) === 3), PG.trapezoid, PG.rectangle])), int(rnd, 0, 7)), n = sides14(right), r = rt(right), wr: [P, string][] = [], keys = new Set([`${n}:${r}`]);
  for (let t = 0; t < 500 && wr.length < 3; t++) {
    const p = turn14(pick(rnd, pool), int(rnd, 0, 7)), key = `${sides14(p)}:${rt(p)}`;
    if (keys.has(key) || (t < 300 && sides14(p) !== n && rt(p) !== r)) continue;
    keys.add(key); wr.push([p, `It has ${sides14(p)} sides and ${rtW(rt(p))}. The polygon must have both: ${n} sides and ${rtP(r)}.`]);
  }
  return pickShapes(rnd, level, `Which polygon has ${n} sides and ${rtP(r)}?`, right, `It has ${n} sides and ${rtW(r)}.`, wr);
};

/** Shapes that are not polygons: open, curved (closed), or with two sides that cross. */
type NS = { s: GeoShape; why: "open" | "curve" | "cross" | "poly" };
const bow = (rnd: Rnd): P => { const w = int(rnd, 2, 4), h = int(rnd, 2, 4); return turn14([[0, 0], [w, h], [w, 0], [0, h]], int(rnd, 0, 7)); };
const DARTS: P[] = [[[0, 0], [2, 1], [4, 0], [2, 3]], [[0, 0], [4, 0], [4, 3], [2, 1], [0, 3]], [[0, 0], [2, 0], [2, 2], [4, 2], [4, 4], [0, 4]], [[0, 0], [3, 0], [4, 2], [3, 4], [0, 4], [1, 2]]];
const nsOf = (rnd: Rnd, why: NS["why"], pushed = false): NS => {
  if (why === "open") return { s: { pts: turn14(pick(rnd, OPEN14), int(rnd, 0, 7)), open: true, c: 0 }, why };
  if (why === "curve") return { s: { ...pick(rnd, CURVE14.filter((x) => !x.open)), c: 0 }, why };
  if (why === "cross") return { s: { pts: bow(rnd), c: 0 }, why };
  return { s: { pts: turn14(pick(rnd, pushed ? DARTS : SH14), int(rnd, 0, 7)), c: 0 }, why };
};
const NSW = { open: "it is not closed", curve: "its sides are curved", cross: "two of its sides cross", poly: "it is closed, and its sides are straight" };
const NSO = { open: "it is open", curve: "curved sides", cross: "sides cross", poly: "closed, straight sides" };
const POLYRULE = "A polygon is a closed shape with straight sides that meet only at their ends.";
const pickPoly: Gen = (rnd, level) => {
  const right = nsOf(rnd, "poly", level !== "easy"), ws = shuffled(rnd, ["open", "curve", "cross"] as const).map((w) => nsOf(rnd, w));
  const cs = shuffled(rnd, [0, 1, 2, 3, 4, 5]);
  const opt = (x: NS, i: number, ok: boolean, why: string): Opt => ({ label: `the ${COL14[cs[i]]} shape`, pic: { kind: "geo", shape: { ...x.s, c: cs[i] } }, ok, why });
  return pickOne(rnd, level, "Which shape is a polygon?", [opt(right, 0, true, `${cap(NSW.poly)}${convex14(right.s.pts) ? "" : "; a corner pushed in is still a corner"}. ${POLYRULE}`), ...ws.map((x, i) => opt(x, i + 1, false, `Not a polygon: ${NSW[x.why]}. ${POLYRULE}`))]);
};
const isPoly: Gen = (rnd, level) => {
  const why = pick(rnd, ["poly", "poly", "open", "curve", "cross"] as const), x = nsOf(rnd, why, level !== "easy" && rnd() < 0.5);
  const right = why === "poly" ? `Yes: ${NSO.poly}` : `No: ${NSO[why]}`;
  const cands: [string, string][] = [];
  if (why !== "poly") cands.push([`Yes: ${why === "open" ? "straight sides" : "it is closed"}`, `That is not enough: ${NSW[why]}. ${POLYRULE}`]);
  for (const w of shuffled(rnd, ["open", "curve", "cross"] as const)) if (w !== why) cands.push([`No: ${NSO[w]}`, `That is not what the picture shows${why === "poly" ? ": it is a polygon" : `: ${NSW[why]}`}. ${POLYRULE}`]);
  cands.push(["No: a corner is pushed in", `A corner pushed in is still a corner; that does not stop a shape from being a polygon. ${POLYRULE}`]);
  cands.push(["No: sides not all equal", `A polygon's sides can have any lengths. ${POLYRULE}`]);
  return textQ(level, "Is this shape a polygon?", right, shuffled(rnd, cands.filter(([o]) => o !== right)), `${right}. ${POLYRULE}`, { pic: { kind: "geo", shape: { ...x.s, c: int(rnd, 0, 5) } } });
};
const countPoly: Gen = (rnd, level) => {
  const n = int(rnd, 2, 4), ins = Array.from({ length: n }, (_, i) => nsOf(rnd, "poly", i === 0)), outs = shuffled(rnd, ["cross", "curve", "open", "cross"] as const).slice(0, 6 - n).map((w) => nsOf(rnd, w));
  const all = shuffled(rnd, [...ins, ...outs]), pushed = ins.filter((x) => !convex14(x.s.pts)).length, cross = outs.filter((x) => x.why === "cross").length, curve = outs.filter((x) => x.why === "curve").length;
  const cands: [number, string][] = [[n - pushed, "A shape with a corner pushed in is still a polygon: it is closed and its sides are straight."], [n + cross, "Sides that cross make it not a polygon: they must meet only at their ends."], [n + curve, "A curved shape is not a polygon, even when it is closed."]];
  return { ...nq(level, "How many of these shapes are polygons?", n, cands, `${n}. ${POLYRULE}`, 6), pic: cardOf(rnd, all.map((x) => x.s)) };
};

// ---- 15-2: classify ----
const BEST: Cat[] = ["square", "rectangle", "rhombus", "parallelogram", "trapezoid"];
const DESC: Record<string, string> = { square: "4 right angles and 4 sides of the same length", rectangle: "4 right angles, and its sides are not all the same length", rhombus: "4 sides of the same length and no right angles", parallelogram: "2 pairs of parallel sides, no right angles, and sides that are not all the same length", trapezoid: "exactly 1 pair of parallel sides" };
const nameFix = (c: Cat, o: Cat) => (fits15(c).includes(o) ? `It is ${a(o)}, but that is not the best name: it has ${DESC[c]}, so it is ${a(c)}.` : `It is not ${a(o)}: ${a(o)} has ${DESC[o]}. This one has ${DESC[c]}.`);
const bestName: Gen = (rnd, level) => {
  const c = pick(rnd, BEST), p = shape(rnd, c, level === "easy"), others = shuffled(rnd, BEST.filter((o) => o !== c));
  const order = [...others.filter((o) => fits15(c).includes(o)), ...others.filter((o) => !fits15(c).includes(o))];
  return textQ(level, "What is the best name for this quadrilateral?", a(c), order.map((o): [string, string] => [a(o), nameFix(c, o)]), `${a(c)}. It has ${DESC[c]}.`, { pic: G(p, int(rnd, 0, 5), { ticks: true, rt: true }) });
};
const descName: Gen = (rnd, level) => {
  const c = pick(rnd, BEST), others = shuffled(rnd, BEST.filter((o) => o !== c));
  return textQ(level, `A quadrilateral has ${DESC[c]}. What is its best name?`, a(c), others.map((o): [string, string] => [a(o), nameFix(c, o)]), `${a(c)}. ${cap(a(c))} has ${DESC[c]}.`);
};
const BUTNOT: [Cat, Cat][] = [["rectangle", "square"], ["rhombus", "square"], ["parallelogram", "rectangle"], ["parallelogram", "rhombus"]];
const butNot: Gen = (rnd, level) => {
  const [X, Y] = pick(rnd, BUTNOT), ok = CATS.filter((c) => fits15(c).includes(X) && !fits15(c).includes(Y));
  const right = shape(rnd, pick(rnd, ok)), inY = shape(rnd, Y === "parallelogram" ? pick(rnd, ["parallelogram", "rectangle", "rhombus"] as Cat[]) : Y);
  const outX = X === "quadrilateral" ? (["rectangle", "rhombus"] as Cat[]).map((c) => shape(rnd, c)) : shuffled(rnd, CATS.filter((c) => !fits15(c).includes(X))).slice(0, 2).map((c) => shape(rnd, c));
  const why = (p: P) => `${has(p)} So it is ${a(X)}, but not ${a(Y)}.`;
  const ws: [P, string][] = [[inY, `This one is ${a(Y)}${cat15(inY) !== Y ? ` (it is ${a(cat15(inY))})` : ""}. ${has(inY)}`], ...outX.map((p): [P, string] => [p, X === "quadrilateral" ? `This one is ${a(Y)} too (it is ${a(cat15(p))}). ${has(p)}` : `This one is not ${a(X)}: it is ${a(cat15(p))}. ${has(p)}`])];
  return pickShapes(rnd, level, `Which quadrilateral is ${a(X)} but not ${a(Y)}?`, right, why(right), ws);
};

// ---- 15-2: count and compare sides and vertices ----
const NPOLY: [string, number][] = [["triangle", 3], ["quadrilateral", 4], ["pentagon", 5], ["hexagon", 6], ["octagon", 8]];
const sidesAll: Gen = (rnd, level) => {
  const [nm, n] = pick(rnd, NPOLY.filter(([, m]) => m >= 4)), k = re(() => { const x = int(rnd, 4, 9); return x !== n ? x : undefined; }), w = who(rnd);
  const right = `${k * n}. Each ${nm} has ${n} sides: ${k} × ${n} = ${k * n}.`;
  return nq(level, `${w} draws ${k} ${PL[nm]}. How many sides do the ${PL[nm]} have in all?`, k * n, [[k + n, `Multiply, do not add: ${k} ${PL[nm]} with ${n} sides each is ${k} × ${n}.`], [k * (n + 1), `${cap(a(nm))} has ${n} sides, not ${n + 1}.`], [k * (n - 1), `${cap(a(nm))} has ${n} sides, not ${n - 1}.`], [(k - 1) * n, `There are ${k} ${PL[nm]}, not ${k - 1}.`]], right);
};
const moreVert: Gen = (rnd, level) => {
  const [[n1, s1], [n2, s2]] = re(() => { const [x, y] = shuffled(rnd, NPOLY).slice(0, 2); return x[1] > y[1] ? [x, y] : undefined; });
  const [k1, k2] = re(() => { const x = int(rnd, 3, 9), y = int(rnd, 3, 9); return x !== y && x * s1 - y * s2 >= 4 ? [x, y] : undefined; }), d = k1 * s1 - k2 * s2;
  const right = `${d}. ${k1} × ${s1} = ${k1 * s1} vertices and ${k2} × ${s2} = ${k2 * s2} vertices; ${k1 * s1} ${"−"} ${k2 * s2} = ${d}.`;
  return nq(level, `How many more vertices do ${k1} ${PL[n1]} have than ${k2} ${PL[n2]}?`, d, [[k1 * s1 + k2 * s2, "That is how many in all. Find each total, then subtract."], [Math.abs(k1 - k2), "That compares the numbers of shapes. Count the vertices: multiply first."], [(s1 - s2) * Math.max(k1, k2), `Each group has its own number of shapes: find ${k1} × ${s1} and ${k2} × ${s2}.`], [k1 * s1, `Subtract the ${PL[n2]}' vertices too.`]], right, 120);
};
const twoStep: Gen = (rnd, level) => {
  const [[n1, s1], [n2, s2]] = re(() => { const [x, y] = shuffled(rnd, NPOLY).slice(0, 2); return x[1] !== y[1] ? [x, y] : undefined; });
  const [k1, b] = [int(rnd, 2, 6), int(rnd, 3, 9)], T = k1 * s1 + b * s2, w = who(rnd);
  const right = `${b}. The ${PL[n1]} have ${k1} × ${s1} = ${k1 * s1} sides; ${T} ${"−"} ${k1 * s1} = ${T - k1 * s1} sides are left, and ${T - k1 * s1} ÷ ${s2} = ${b}.`;
  const c: [number, string][] = [[k1 + b, `That counts all the shapes. The question asks for the ${PL[n2]} only.`], [b * s2, `${b * s2} is the number of sides of the ${PL[n2]}; divide by ${s2}.`]];
  if ((T - k1) % s2 === 0) c.push([(T - k1) / s2, `Take away the ${PL[n1]}' sides (${k1} × ${s1}), not just ${k1}.`]);
  if (T % s2 === 0) c.push([T / s2, `First take away the sides of the ${PL[n1]}.`]);
  return nq(level, `${w} draws ${k1} ${PL[n1]} and some ${PL[n2]}. The shapes have ${T} sides in all. How many ${PL[n2]} did ${w} draw?`, b, c, right, 60);
};

// ---- 15-2: parallel sides ----
const pickPar: Gen = (rnd, level) => {
  const k = pick(rnd, [0, 1, 2]), cs: Cat[] = k === 2 ? ["parallelogram", "rectangle", "rhombus"] : k === 1 ? ["trapezoid"] : ["quadrilateral"];
  const right = shape(rnd, pick(rnd, cs), level === "easy"), others = shuffled(rnd, CATS.filter((c) => par15(PG[c][0]) !== k));
  const wr = [0, 1, 2].map((i): [P, string] => { const p = shape(rnd, others[i % others.length], level === "easy"); return [p, `It has ${parP(par15(p)).replace("exactly ", "")}. Parallel sides go the same way and never meet, however long they get.`]; });
  return pickShapes(rnd, level, `Which shape has ${parP(k)}?`, right, `It has ${parP(k).replace("exactly ", "")}.`, wr, { rt: true });
};
const parStatements: Gen = (rnd, level) => {
  const p = shape(rnd, pick(rnd, CATS), level !== "hard"), k = par15(p);
  const all: St[] = [{ s: "no parallel sides", ok: k === 0 }, { s: "only 1 pair of parallel sides", ok: k === 1 }, { s: "2 pairs of parallel sides", ok: k === 2 }, { s: "each side parallel to the next", ok: false }];
  const right = all.find((s) => s.ok)!;
  const fix = (s: string) => (/to the next$/.test(s) ? "Sides next to each other meet at a corner, so they are never parallel. Look at opposite sides." : `Look again: the shape does not show that. ${has(p)}`);
  return textQ(level, "What do the sides of this quadrilateral have?", right.s, all.filter((s) => !s.ok).map((w): [string, string] => [w.s, fix(w.s)]), `${right.s}. ${has(p)}`, { pic: G(p, int(rnd, 0, 5)) });
};
const parTwo: Gen = (rnd, level) => twoAttr(rnd, level, shape(rnd, pick(rnd, ["parallelogram", "rhombus", "trapezoid", "trapezoid", "quadrilateral"] as Cat[])), false);

// ---- 15-2: angles and the right angle ----
type Ang = { pts: P; kind: "right" | "smaller" | "larger" };
const VECS: [number, number][] = [];
for (let x = -4; x <= 4; x++) for (let y = -4; y <= 4; y++) if (x * x + y * y >= 4) VECS.push([x, y]);
function angle(rnd: Rnd, kind: Ang["kind"], up: boolean): Ang {
  return re(() => {
    const u = up ? pick(rnd, VECS.filter(([x, y]) => (x === 0 || y === 0) && Math.abs(x + y) >= 3)) : pick(rnd, VECS), v = pick(rnd, VECS), d = dt(u, v), cs = d / Math.hypot(...u) / Math.hypot(...v);
    const k = d === 0 ? "right" : d > 0 ? "smaller" : "larger";
    if (k !== kind || cs > 0.85 || cs < -0.8 || (d !== 0 && Math.abs(cs) < 0.2) || Math.hypot(...v) < 2.2) return undefined;
    const p = norm([u, [0, 0], v]), [w, h] = ext(p);
    return w <= 4 && h <= 4 && w >= 2 && h >= 2 ? { pts: p, kind } : undefined;
  });
}
const AW = { right: "a right angle", smaller: "smaller than a right angle", larger: "larger than a right angle" };
const AHOW = "Put the corner of a page in the angle: a right angle fits it exactly; a smaller angle hides under the page, a larger one opens past it.";
const pickAngle: Gen = (rnd, level) => {
  const kind = level === "easy" ? "right" : pick(rnd, ["smaller", "larger"] as const), up = level === "easy";
  const others = (["right", "smaller", "larger"] as const).filter((k) => k !== kind), wk: Ang["kind"][] = kind === "right" ? shuffled(rnd, ["smaller", "larger", pick(rnd, others)] as Ang["kind"][]) : [...others, pick(rnd, others)];
  const right = angle(rnd, kind, up), cs = shuffled(rnd, [0, 1, 2, 3, 4, 5]);
  const opt = (x: Ang, i: number, ok: boolean): Opt => ({ label: `the ${COL14[cs[i]]} angle`, pic: { kind: "geo", shape: { pts: x.pts, open: true, c: cs[i] } }, ok, why: ok ? `It is ${AW[x.kind]}. ${AHOW}` : `This angle is ${AW[x.kind]}. ${AHOW}` });
  return pickOne(rnd, level, `Which angle is ${AW[kind]}?`, [opt(right, 0, true), ...wk.map((k, i) => opt(angle(rnd, k, up), i + 1, false))]);
};
/** Inside angles of a convex polygon: smaller than, equal to or larger than a right angle. */
const angKinds = (p: P) => { const q = corners14(p); return q.map((b, i) => { const d = dt(vec(b, q[(i - 1 + q.length) % q.length]), vec(b, q[(i + 1) % q.length])); return d === 0 ? "right" : d > 0 ? "smaller" : "larger"; }); };
const nAng = (n: number) => (n === 0 ? "none" : n === 1 ? "1 angle" : `${n} angles`);
const countAngles: Gen = (rnd, level) => {
  const p = re(() => { const q = turn14(pick(rnd, [...POLY, ...PG.trapezoid, ...PG.parallelogram, ...PG.quadrilateral]), int(rnd, 0, 7)); const k = angKinds(q); return k.includes("larger") && k.includes("smaller") ? q : undefined; });
  const kind = pick(rnd, ["smaller", "larger"] as const), ks = angKinds(p), n = ks.filter((k) => k === kind).length, r = ks.filter((k) => k === "right").length, o = ks.length - n - r;
  const cands: [string, string][] = [[nAng(n + r), "Right angles are not " + AW[kind] + ": leave them out."], [nAng(o), `Those are the angles ${kind === "larger" ? AW.smaller : AW.larger}.`], [nAng(ks.length), "Not every angle: only the ones " + AW[kind] + "."], [nAng(n + 1), `Too many. ${AHOW}`], [nAng(Math.max(0, n - 1)), `Too few. ${AHOW}`]];
  return textQ(level, `How many angles of this polygon are ${AW[kind]}?`, nAng(n), cands.filter(([x]) => x !== nAng(n)), `${nAng(n)}. ${AHOW}`, { pic: G(p, int(rnd, 0, 5)) });
};

// ---- 15-3: more than one name ----
const NAMES5: Cat[] = ["quadrilateral", "parallelogram", "rectangle", "rhombus", "square", "trapezoid"];
const otherName: Gen = (rnd, level) => {
  const c = pick(rnd, ["rectangle", "rhombus", "parallelogram", "trapezoid"] as Cat[]), p = shape(rnd, c, level === "easy");
  const ok = fits15(c).filter((x) => x !== c), right = pick(rnd, ok), no = shuffled(rnd, NAMES5.filter((x) => !fits15(c).includes(x)));
  const fix = (x: Cat) => `It is not ${a(x)}: ${a(x)} has ${x === "quadrilateral" ? "4 sides" : DESC[x]}. ${has(p)}`;
  return textQ(level, `This shape is ${a(c)}. Which other name also fits it?`, a(right), no.map((x): [string, string] => [a(x), fix(x)]), `${a(right)}. ${right === "quadrilateral" ? "It has 4 sides." : `It has ${DESC.parallelogram.split(",")[0]}.`}`, { pic: G(p, int(rnd, 0, 5), { ticks: true, rt: true }) });
};
const notName: Gen = (rnd, level) => {
  const c = pick(rnd, ["square", "rectangle", "rhombus"] as Cat[]), p = shape(rnd, c, level !== "hard"), ok = shuffled(rnd, fits15(c)).slice(0, 3), no = pick(rnd, NAMES5.filter((x) => !fits15(c).includes(x)));
  const why = (x: Cat) => `It is ${a(x)}: ${x === "quadrilateral" ? "it has 4 sides" : x === "parallelogram" ? "it has 2 pairs of parallel sides" : x === "rectangle" ? "it has 4 right angles" : x === "rhombus" ? "its 4 sides are the same length" : "it has 4 right angles and 4 equal sides"}.`;
  return textQ(level, "Which name does NOT fit this quadrilateral?", a(no), ok.map((x): [string, string] => [a(x), why(x)]), `${a(no)}. ${no === "trapezoid" ? "It has 2 pairs of parallel sides, so it is not a trapezoid." : `${cap(a(no))} has ${DESC[no]}; this one has ${DESC[c]}.`}`, { pic: G(p, int(rnd, 0, 5), { ticks: true, rt: true }) });
};
const SUB: [Cat, Cat][] = [["square", "rectangle"], ["square", "rhombus"], ["square", "parallelogram"], ["rectangle", "parallelogram"], ["rhombus", "parallelogram"], ["trapezoid", "quadrilateral"], ["rhombus", "quadrilateral"]];
const every = (x: Cat, y: Cat) => `Every ${x} is ${a(y)}.`;
const everyQ: Gen = (rnd, level) => {
  const t = pick(rnd, SUB), falses: [Cat, Cat][] = shuffled(rnd, [...SUB.map(([x, y]) => [y, x] as [Cat, Cat]), ["parallelogram", "trapezoid"], ["rectangle", "rhombus"], ["rhombus", "rectangle"], ["trapezoid", "parallelogram"]] as [Cat, Cat][]).filter(([x, y]) => !fits15(x).includes(y));
  const not = rnd() < 0.5;
  if (!not) return textQ(level, "Which sentence is true?", every(...t), falses.map(([x, y]): [string, string] => [every(x, y), `Not every ${x} is ${a(y)}: ${a(y)} has ${y === "quadrilateral" ? "4 sides" : DESC[y]}.`]), `${every(...t)} ${cap(a(t[0]))} has ${DESC[t[0]]}, so it has all ${a(t[1])} needs.`);
  const f = falses[0], trues = shuffled(rnd, SUB).slice(0, 3);
  return textQ(level, "Which sentence is NOT true?", every(...f), trues.map(([x, y]): [string, string] => [every(x, y), `This one is true: ${a(x)} has all ${a(y)} needs.`]), `${every(...f)} ${cap(a(f[1]))} has ${f[1] === "quadrilateral" ? "4 sides" : DESC[f[1]]}, and not every ${f[0]} has that.`);
};

// ---- 15-4: drawing with precision ----
const finish: Gen = (rnd, level) => {
  const c = L3(level, pick(rnd, ["rectangle", "square"] as Cat[]), pick(rnd, ["parallelogram", "rectangle"] as Cat[]), pick(rnd, ["rhombus", "parallelogram", "square"] as Cat[]));
  const p = shape(rnd, c, level === "easy"), [A, B, Cc, D] = p, w = who(rnd);
  const moves = shuffled(rnd, [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1], [1, -1], [-1, 1]]);
  const wr: [P, string][] = [];
  for (const [dx, dy] of moves) {
    const q: P = [A, B, Cc, [D[0] + dx, D[1] + dy]];
    if (wr.length === 3 || sides14(q) !== 4 || !convex14(q) || isA(q, c)) continue;
    wr.push([q, `The last corner is 1 dot off, so the shape is ${a(cat15(q))}, not ${a(c)}. ${has(q)}`]);
  }
  return { ...pickShapes(rnd, level, `${w} started ${a(c)}. Which drawing finishes it?`, p, `The last corner makes ${a(c)}. ${has(p)}`, wr), pic: { kind: "geo", shape: { pts: [A, B, Cc], open: true, c: int(rnd, 0, 5) } } };
};
const WRONGDRAW: [Cat, Cat[]][] = [["square", ["rectangle", "rhombus"]], ["rectangle", ["parallelogram", "trapezoid"]], ["rhombus", ["parallelogram", "quadrilateral"]], ["parallelogram", ["trapezoid", "quadrilateral"]], ["trapezoid", ["parallelogram", "quadrilateral"]]];
const whatWrong: Gen = (rnd, level) => {
  const [t, cs] = pick(rnd, WRONGDRAW), dc = pick(rnd, cs), p = t === "rhombus" && dc === "quadrilateral" ? turn14(pick(rnd, KITE), int(rnd, 0, 7)) : shape(rnd, dc, level === "easy"), w = who(rnd);
  const k = par15(p), r = rt(p), e = eq(p);
  const all: St[] = [{ s: "sides not all equal", ok: !e }, { s: "no right angles", ok: r === 0 }, { s: "only 2 right angles", ok: r === 2 }, { s: "only 1 pair of parallel sides", ok: k === 1 }, { s: "no parallel sides", ok: k === 0 }, { s: "2 pairs of parallel sides", ok: k === 2 }];
  const need: Record<string, (s: St) => boolean> = { square: (s) => /equal|right angles/.test(s.s), rectangle: (s) => /right angles|parallel/.test(s.s) && !/^2 pairs/.test(s.s), rhombus: (s) => /equal/.test(s.s), parallelogram: (s) => /^(only 1|no parallel)/.test(s.s), trapezoid: (s) => /^(2 pairs|no parallel)/.test(s.s) };
  const right = pick(rnd, all.filter((s) => s.ok && need[t](s))), wrong = shuffled(rnd, all.filter((s) => !s.ok)).slice(0, 3);
  return textQ(level, `${w} tried to draw ${a(t)} but drew this. What is wrong? It has …`, right.s, wrong.map((x): [string, string] => [x.s, `Look again: the drawing does not show that. ${has(p)}`]), `${right.s}. ${DEF[t as K4]?.rule ?? `A square has 4 right angles and 4 sides of the same length.`}`, { pic: G(p, int(rnd, 0, 5)) });
};
const notSub: Gen = (rnd, level) => {
  if (rnd() < 0.5) {
    const right = shape(rnd, pick(rnd, ["trapezoid", "parallelogram", "quadrilateral"] as Cat[])), ws = (["rectangle", "rhombus", "square"] as Cat[]).map((c): [P, string] => { const p = shape(rnd, c); return [p, `This is ${a(c)}. ${has(p)}`]; });
    return pickShapes(rnd, level, "Which drawing is a quadrilateral that is NOT a rectangle, a rhombus or a square?", right, `It is ${a(cat15(right))}. ${has(right)}`, ws);
  }
  const right = shape(rnd, "parallelogram"), ws = (["rectangle", "rhombus", "trapezoid"] as Cat[]).map((c): [P, string] => { const p = shape(rnd, c); return [p, `This is ${a(c)}. ${has(p)}`]; });
  return pickShapes(rnd, level, "Which drawing is a parallelogram that is NOT a rectangle or a rhombus?", right, `${has(right)} Its sides are not all equal.`, ws);
};

// ---- introductions ----
const ATTR: IntroPart = { heading: "Attributes", text: "A right angle is a square corner, like the corner of a page. Parallel sides go the same way and never meet, however long they get. Small marks show sides of the same length; a small square shows a right angle." };
const KINDS: IntroPart = { heading: "Kinds of quadrilaterals", text: "A rectangle has 4 right angles. A rhombus has 4 sides of the same length. A square has both. A parallelogram has 2 pairs of parallel sides. A trapezoid has exactly 1 pair of parallel sides." };
const TURN: IntroPart = { heading: "Turned shapes", text: "Turning a shape does not change its sides or its angles: a turned square is still a square. Check the reason, not the look." };
const I15 = {
  attr: [ATTR, { heading: "Look at each attribute", text: "Count the right angles, look for pairs of opposite sides that are parallel, and compare the side lengths. A quadrilateral can have 0, 1, 2 or 4 right angles, and 0, 1 or 2 pairs of parallel sides." }, ex("A kite like a paper kite has 2 short sides next to each other and 2 long ones. None of its sides are parallel and it has no right angles.")],
  rect: [ATTR, { heading: "Rectangles", text: "A rectangle is a quadrilateral with 4 right angles. Its opposite sides are parallel and of the same length. A square has 4 right angles too, so every square is a rectangle." }, TURN, ex("A door is a rectangle: each of its 4 corners is a right angle.")],
  para: [ATTR, { heading: "Parallelograms", text: "A parallelogram is a quadrilateral with 2 pairs of parallel sides. Its opposite sides have the same length. Rectangles, rhombuses and squares all have 2 pairs of parallel sides, so they are parallelograms too." }, TURN, ex("Push the top of a rectangle frame sideways: the corners stop being right angles, but the opposite sides stay parallel. It is a parallelogram.")],
  rhom: [ATTR, { heading: "Rhombuses", text: "A rhombus is a quadrilateral with 4 sides of the same length. Its opposite sides are parallel. A square is a rhombus with 4 right angles. A kite has 2 pairs of equal sides next to each other: that is not a rhombus." }, TURN, ex("Four sticks of the same length joined at their ends make a rhombus, whatever angles they take.")],
  trap: [ATTR, { heading: "Trapezoids", text: "A trapezoid is a quadrilateral with exactly 1 pair of parallel sides. The other 2 sides are not parallel. A parallelogram has 2 pairs, so it is not a trapezoid." }, TURN, ex("A bucket seen from the side is a trapezoid: the top and bottom are parallel, but the slanted sides are not.")],
  poly: [{ heading: "Attributes of polygons", text: "A polygon has as many sides as vertices and as many angles as vertices. Some angles are right angles; check each one with the corner of a page. Some polygons have all sides the same length." }, ex("A stop sign is an octagon: 8 sides, 8 vertices and 8 angles, none of them a right angle, all 8 sides the same length.")],
  isPoly: [{ heading: "What is a polygon?", text: "A polygon is a closed shape with straight sides that meet only at their ends. It is not a polygon if it is open, if a side is curved, or if two sides cross. A corner pushed in is still a corner: such a shape is a polygon." }, ex("A circle is closed but curved: not a polygon. The letter Z is made of straight lines but is open: not a polygon.")],
  classify: [KINDS, { heading: "The best name", text: "The best name tells the most. A square is also a rectangle and a rhombus, but square tells more. Check the right angles, then the side lengths, then the parallel sides." }, ex("A shape with 4 equal sides and 4 right angles: the best name is square.")],
  count: [{ heading: "Many polygons", text: "Each polygon has as many sides as vertices. For many polygons of one kind, multiply: the number of polygons times the sides of one. To compare, find each total, then subtract. To find how many shapes, take away what you know, then divide." }, ex("12 triangles have 12 × 3 = 36 sides. 10 squares and some triangles have 70 sides: 70 − 40 = 30, and 30 ÷ 3 = 10 triangles.")],
  par: [ATTR, { heading: "Pairs of parallel sides", text: "In a quadrilateral, only opposite sides can be parallel: sides next to each other meet at a corner. On dot paper, parallel sides take the same steps across and the same steps up or down." }, ex("A parallelogram has 2 pairs of parallel sides, a trapezoid 1 pair, a kite none.")],
  ang: [{ heading: "Comparing angles", text: "Two sides that meet make an angle. A right angle is a square corner. Put the corner of a page in the angle: if the angle hides under the page, it is smaller than a right angle; if it opens past the page, it is larger." }, ex("The hands of a clock at 3 o'clock make a right angle; at 1 o'clock a smaller angle; at 5 o'clock a larger angle.")],
  names: [KINDS, { heading: "More than one name", text: "A shape can have more than one name. Every square is a rectangle, a rhombus, a parallelogram and a quadrilateral. Every rectangle and every rhombus is a parallelogram. But a parallelogram is never a trapezoid, and not every rectangle is a square." }, ex("A door is a rectangle, a parallelogram and a quadrilateral, but not a rhombus.")],
  draw: [KINDS, { heading: "Draw with precision", text: "On dot paper, count the dots for each side and check every attribute. In a parallelogram, the last corner is as far across and up from one corner as the next corner is from the one before. One dot off changes the shape." }, ex("To draw a quadrilateral that is not a rectangle, a rhombus or a square, give it no right angles and sides of different lengths, like a kite.")],
};

export const CHAPTERS: GkChapter[] = [
  C("15.1.1", I15.attr, Q6(rightCount, rightCount, attrQ(true), attrQ(true), attr2, attr2)),
  C("15.1.2", I15.rect, Q6(pickKind("rectangle"), pickKind("rectangle"), isKind("rectangle"), isKind("rectangle"), countKind("rectangle"), notKind("rectangle"))),
  C("15.1.3", I15.para, Q6(pickKind("parallelogram"), pickKind("parallelogram"), isKind("parallelogram"), isKind("parallelogram"), countKind("parallelogram"), notKind("parallelogram"))),
  C("15.1.4", I15.rhom, Q6(pickKind("rhombus"), pickKind("rhombus"), isKind("rhombus"), isKind("rhombus"), countKind("rhombus"), notKind("rhombus"))),
  C("15.1.5", I15.trap, Q6(pickKind("trapezoid"), pickKind("trapezoid"), isKind("trapezoid"), isKind("trapezoid"), countKind("trapezoid"), notKind("trapezoid"))),
  C("15.1.6", I15.poly, Q6(polyRight, polyRight, polyTrue, polyTrue, polyTwo, polyTwo)),
  C("15.1.7", I15.isPoly, Q6(pickPoly, pickPoly, isPoly, isPoly, countPoly, countPoly)),
  C("15.2.1", I15.classify, Q6(bestName, bestName, descName, descName, butNot, butNot)),
  C("15.2.2", I15.count, Q6(sidesAll, sidesAll, moreVert, moreVert, twoStep, twoStep)),
  C("15.2.3", I15.par, Q6(pickPar, pickPar, parStatements, parStatements, parTwo, parTwo)),
  C("15.2.4", I15.ang, Q6(pickAngle, pickAngle, pickAngle, pickAngle, countAngles, countAngles)),
  C("15.3.1", I15.names, Q6(otherName, otherName, notName, notName, everyQ, everyQ)),
  C("15.4.1", I15.draw, Q6(finish, finish, whatWrong, whatWrong, notSub, notSub)),
];
/** Grade 4 Topic 16 uses the same quadrilaterals (nothing here changes). */
export { PG as PG15, KITE as KITE15 };
