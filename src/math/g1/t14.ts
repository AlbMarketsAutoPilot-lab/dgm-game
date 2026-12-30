// Math mode M9, Grade 1 Topic 14 (split from src/math/g1.ts, audit T2: one file per Topic).
// ==== Topic 14: Reason with Shapes and Their Attributes (owner, 3 Dec 2026, at Topic 12: generators, like Kindergarten).
// Kindergarten Topics 12 and 13 name the shapes, count the sides, corners and faces of the usual ones and put 2 to 6
// pieces together. Grade 1 reasons: any shape drawn on dot paper (long, thin, turned, with a corner pushed in), what
// makes a shape a triangle and what never does (its color, size, turn), open and closed, sorting rules and the shape
// that does not belong, square corners and equal sides counted on the dots, shapes built from pieces that are built from
// pieces, solid shapes compared with numbers (how many more edges), turned solids, towers of solids and Venn diagrams ====
import { cap, ex, type GkChapter, int, make, NAMES, type Opt, pick, pickOne, type Rnd, shuffled } from "../gk";
import type { CountPic, ObjectKind, SceneItem, SolidKind, VennItem } from "../../render/art-count";
import type { IntroPart, Level, Question } from "../course";
import { C, numQ, textQ } from "./shared";

type Pt14 = [number, number];
type S14 = { pts: Pt14[]; open?: boolean; curve?: boolean; hi?: number };
export const COL14 = ["blue", "green", "orange", "yellow", "pink", "purple"];
const a14 = (w: string) => (/^[aeiou]/.test(w) ? `an ${w}` : `a ${w}`);
const pl14 = (w: string) => (w === "rhombus" ? "rhombuses" : w === "dice" ? "dice" : `${w}s`);
/** Closed shapes on the grid (x to the right, y down), corner by corner. */
export const SH14: Pt14[][] = [
  [[0, 0], [0, 3], [3, 3]], [[0, 0], [0, 2], [4, 2]], [[2, 0], [0, 3], [4, 3]], [[1, 0], [0, 3], [4, 3]], [[0, 0], [4, 1], [1, 3]], [[0, 0], [3, 1], [0, 3]], [[2, 0], [4, 2], [0, 2]], [[0, 0], [0, 3], [4, 3]], [[3, 0], [4, 3], [0, 2]],
  [[0, 0], [2, 0], [2, 2], [0, 2]], [[0, 0], [3, 0], [3, 3], [0, 3]], [[1, 0], [2, 1], [1, 2], [0, 1]], [[2, 0], [3, 2], [1, 3], [0, 1]],
  [[0, 0], [3, 0], [3, 2], [0, 2]], [[0, 0], [4, 0], [4, 2], [0, 2]], [[0, 0], [4, 0], [4, 1], [0, 1]], [[0, 0], [2, 0], [2, 3], [0, 3]], [[1, 0], [3, 2], [2, 3], [0, 1]],
  [[0, 1], [2, 0], [4, 1], [2, 2]], [[1, 0], [2, 2], [1, 4], [0, 2]], [[1, 0], [3, 0], [4, 2], [0, 2]], [[0, 0], [2, 0], [4, 2], [0, 2]], [[0, 0], [3, 0], [3, 2], [1, 2]],
  [[1, 0], [4, 0], [3, 2], [0, 2]], [[2, 0], [3, 1], [2, 4], [1, 1]], [[0, 0], [3, 1], [4, 3], [1, 3]], [[0, 0], [3, 0], [2, 2], [0, 3]],
  [[2, 0], [4, 2], [4, 4], [0, 4], [0, 2]], [[0, 0], [3, 0], [3, 3], [1, 3], [0, 2]], [[2, 0], [4, 1], [3, 3], [1, 3], [0, 1]], [[1, 0], [3, 0], [4, 2], [2, 3], [0, 2]], [[0, 0], [4, 0], [4, 3], [2, 1], [0, 3]], [[0, 1], [2, 0], [4, 1], [3, 3], [1, 3]],
  [[1, 0], [3, 0], [4, 1], [3, 2], [1, 2], [0, 1]], [[1, 0], [3, 0], [4, 2], [3, 4], [1, 4], [0, 2]], [[0, 0], [2, 0], [2, 2], [4, 2], [4, 4], [0, 4]], [[0, 0], [3, 0], [4, 2], [3, 4], [0, 4], [1, 2]], [[0, 1], [2, 0], [4, 1], [4, 3], [2, 4], [0, 3]], [[0, 0], [2, 0], [3, 1], [3, 3], [1, 3], [0, 2]],
  [[1, 0], [3, 0], [4, 1], [4, 3], [2, 4], [0, 3], [0, 1]], [[0, 1], [2, 1], [2, 0], [4, 2], [2, 4], [2, 3], [0, 3]],
  [[1, 0], [3, 0], [4, 1], [4, 3], [3, 4], [1, 4], [0, 3], [0, 1]], [[0, 0], [4, 0], [4, 1], [3, 1], [3, 3], [1, 3], [1, 1], [0, 1]], [[1, 0], [2, 0], [3, 1], [3, 2], [2, 3], [1, 3], [0, 2], [0, 1]],
];
/** Open shapes: straight lines whose two ends do not meet. */
export const OPEN14: Pt14[][] = [[[1, 3], [0, 3], [2, 0], [4, 3], [3, 3]], [[0, 3], [2, 0], [4, 3]], [[0, 1], [0, 0], [3, 0], [3, 3], [0, 3], [0, 2]], [[0, 2], [0, 0], [4, 0], [4, 2]], [[2, 0], [4, 2], [4, 4], [0, 4], [0, 2]],
  [[0, 2], [1, 0], [2, 2], [3, 0], [4, 2]], [[1, 0], [3, 0], [4, 1], [3, 2], [1, 2], [0, 1]], [[0, 0], [0, 3], [3, 3]], [[0, 0], [3, 0], [3, 3], [0, 3]]];
/** Curved shapes, closed or open. */
export const CURVE14: S14[] = [{ pts: [[0, 2], [2, 0], [4, 2], [2, 4]], curve: true }, { pts: [[0, 1], [2, 0], [4, 1], [3, 3], [1, 3]], curve: true }, { pts: [[0, 3], [1, 1], [3, 0], [5, 1], [6, 3]], curve: true, open: true },
  { pts: [[0, 0], [0, 2], [2, 4], [4, 2], [4, 0]], curve: true, open: true }, { pts: [[4, 0], [1, 0], [0, 2], [1, 4], [4, 4]], curve: true, open: true }];
const sub14 = (a: Pt14, b: Pt14): Pt14 => [b[0] - a[0], b[1] - a[1]];
const crs14 = (u: Pt14, v: Pt14) => u[0] * v[1] - u[1] * v[0];
const dot14 = (u: Pt14, v: Pt14) => u[0] * v[0] + u[1] * v[1];
/** The corners where a shape really turns (a point in the middle of a straight side is no corner); open: both ends kept. */
export function corners14(p: Pt14[], open = false): Pt14[] {
  const n = p.length, keep: Pt14[] = [];
  for (let i = 0; i < n; i++) {
    if (open && (i === 0 || i === n - 1)) { keep.push(p[i]); continue; }
    const u = sub14(p[(i - 1 + n) % n], p[i]), v = sub14(p[i], p[(i + 1) % n]);
    if (crs14(u, v) !== 0 || dot14(u, v) < 0) keep.push(p[i]);
  }
  return keep;
}
export const sides14 = (p: Pt14[]) => corners14(p).length;
export const lens14 = (p: Pt14[]) => { const q = corners14(p); return q.map((a, i) => { const d = sub14(a, q[(i + 1) % q.length]); return d[0] ** 2 + d[1] ** 2; }); };
const area14 = (p: Pt14[]) => p.reduce((s, a, i) => s + crs14(a, p[(i + 1) % p.length]), 0);
export const turns14 = (p: Pt14[]) => { const q = corners14(p); return q.map((b, i) => [sub14(q[(i - 1 + q.length) % q.length], b), sub14(b, q[(i + 1) % q.length])] as [Pt14, Pt14]); };
/** Square corners: corners that turn outward at a square, like the corner of a page. */
export const sq14 = (p: Pt14[]) => { const A = Math.sign(area14(p)); return turns14(p).filter(([u, v]) => dot14(u, v) === 0 && Math.sign(crs14(u, v)) === A).length; };
export const equal14 = (p: Pt14[]) => new Set(lens14(p)).size === 1;
export const convex14 = (p: Pt14[]) => new Set(turns14(p).map(([u, v]) => Math.sign(crs14(u, v)))).size === 1;
const NSIDES14: Record<string, number> = { triangle: 3, square: 4, rectangle: 4, pentagon: 5, hexagon: 6, octagon: 8 };
/** The name of a closed shape, if it has one here (a 4-sided shape that is not a rectangle has none). */
const name14 = (p: Pt14[]): string | null => { const n = sides14(p); if (n === 4) return sq14(p) === 4 ? (equal14(p) ? "square" : "rectangle") : null; return ({ 3: "triangle", 5: "pentagon", 6: "hexagon", 8: "octagon" } as Record<number, string>)[n] ?? null; };
const PS14 = (ns: number[]) => SH14.filter((p) => ns.includes(sides14(p)));
/** The same shape turned, flipped or both (k from 0 to 7), moved back to the corner of the grid. */
export const turn14 = (p: Pt14[], k: number): Pt14[] => {
  const q = p.map(([x, y]) => { let [a, b] = [x, y]; if (k & 1) [a, b] = [b, -a]; if (k & 2) [a, b] = [-a, -b]; if (k & 4) a = -a; return [a, b] as Pt14; });
  const mx = Math.min(...q.map((v) => v[0])), my = Math.min(...q.map((v) => v[1]));
  return q.map(([x, y]) => [x - mx + 0, y - my + 0] as Pt14);
};
const any14 = (rnd: Rnd, pool: Pt14[][]) => turn14(pick(rnd, pool), int(rnd, 0, 7));
const geo14 = (s: S14, c: number): CountPic => ({ kind: "geo", shape: { ...s, c } });
const many14 = (rnd: Rnd, items: S14[], letters = false): CountPic => { const cs = shuffled(rnd, [0, 1, 2, 3, 4, 5]); return { kind: "geoMany", items: items.map((s, i) => ({ ...s, c: cs[i % 6] })), ...(letters ? { letters: true, grid: true } : {}) }; };
const sqSay14 = (k: number) => (k ? `${k} square ${k === 1 ? "corner" : "corners"}` : "no square corner");
/** A question whose answers are 4 shapes on dot paper (each of its own color). */
function pickShape14(rnd: Rnd, level: Level, question: string, right: S14, why: string, wrongs: [S14, string][], extra: Partial<Question> = {}): Question {
  const cs = shuffled(rnd, [0, 1, 2, 3, 4, 5]), ws = wrongs.slice(0, 3);
  if (ws.length < 3) throw new Error(`pickShape14: ${question}`);
  const opt = (s: S14, i: number, ok: boolean, w: string): Opt => ({ label: `the ${COL14[cs[i]]} shape`, pic: geo14(s, cs[i]), ok, why: w });
  return pickOne(rnd, level, question, [opt(right, 0, true, why), ...ws.map(([s, w], i) => opt(s, i + 1, false, w))], extra);
}
/** Different shapes from a pool, each turned. */
const some14 = (rnd: Rnd, pool: Pt14[][], n: number) => shuffled(rnd, pool).slice(0, n).map((p) => turn14(p, int(rnd, 0, 7)));

// ---- 14-1: attributes, comparing, sides and vertices, open and closed, sorting ----
const EVERY14: Record<string, [string, [string, string][]]> = {
  triangle: ["It has 3 straight sides and 3 vertices.", [["It has 3 vertices and a square corner.", "Some triangles have a square corner, but many have none."], ["It has a point that is at the top.", "A triangle can be turned any way: its point can be at the bottom or at the side."],
    ["Its 3 sides are the same length.", "Some triangles have 3 equal sides, but many do not."], ["It is small enough to hold in a hand.", "A triangle can be big or small: its size does not make it a triangle."]]],
  square: ["It has 4 equal sides and 4 square corners.", [["It sits flat on one of its 4 equal sides.", "Turned onto a corner, a square is still a square."], ["It is red and has 4 square corners.", "A square can be any color: color never makes a shape."],
    ["It has 4 sides and is longer than it is tall.", "A square is as long as it is tall: its 4 sides are equal."], ["It has 4 sides and no square corners.", "Every square has 4 square corners."]]],
  rectangle: ["It has 4 straight sides and 4 square corners.", [["It has 4 sides and is longer than it is tall.", "A rectangle can stand up tall, and a square is a rectangle too."], ["Its 4 sides are all the same length.", "Only some rectangles, the squares, have 4 equal sides."],
    ["It has 4 straight sides and 2 square corners.", "Every rectangle has 4 square corners, not 2."], ["It is blue and has 4 straight sides.", "A rectangle can be any color: color never makes a shape."]]],
  hexagon: ["It has 6 straight sides and 6 vertices.", [["Its 6 sides are all the same length.", "Some hexagons have sides of different lengths: they are still hexagons."], ["It looks like a honeycomb cell.", "Many hexagons look different: every closed shape with 6 straight sides is a hexagon."],
    ["It has 6 sides and 6 square corners.", "No hexagon has 6 square corners: some have a few, many have none."], ["It is yellow and has 6 straight sides.", "A hexagon can be any color: color never makes a shape."]]],
};
/** "Which is true about every triangle?" (what makes the shape, against color, size, turn and what only some have). */
function every14(rnd: Rnd, level: Level, fam: string): Question {
  const [r, w] = EVERY14[fam];
  return make(level, `Which is true about every ${fam}?`, r, shuffled(rnd, w).slice(0, 3), `${r} That is what makes a shape ${a14(fam)}.`);
}
/** "Kai turns this shape around and paints it green. What shape is it now?" (turning, flipping, painting, growing never change it). */
function same14(rnd: Rnd, level: Level, name: string): Question {
  const p = any14(rnd, SH14.filter((q) => name14(q) === name)), c = int(rnd, 0, 5), N = pick(rnd, NAMES), n = NSIDES14[name];
  const q = pick(rnd, [`${N} turns this shape around and paints it ${COL14[(c + int(rnd, 1, 5)) % 6]}. What shape is it now?`, `${N} draws this shape again, twice as big. What shape is it now?`, `${N} flips this shape over. What shape is it now?`]);
  const cands: string[][] = [];
  if (name === "square") cands.push(["a diamond", "Turned onto a corner it looks like a diamond, but it still has 4 equal sides and 4 square corners: a square."]);
  if (name === "rectangle") cands.push(["a square", "Its sides are not all the same length, so it is not a square, and turning never changes that."]);
  for (const o of shuffled(rnd, Object.keys(NSIDES14))) if (o !== name && !(name === "square" && o === "rectangle")) cands.push([a14(o), `Turning, flipping, painting or growing never changes a shape: it still has ${n} sides, so it is not ${a14(o)}.`]);
  return textQ(level, q, a14(name), cands, `${a14(name)}. A shape stays the same shape when it is turned, flipped, painted or made bigger.`, { pic: geo14({ pts: p }, c) });
}
type Fact14 = { text: string; has: (p: Pt14[]) => boolean; say: (p: Pt14[]) => string };
const facts14 = (w: "sides" | "vertices"): Fact14[] => [...[3, 4, 5, 6, 7, 8].map((n): Fact14 => ({ text: `${n} ${w}`, has: (p) => sides14(p) === n, say: (p) => `${sides14(p)} ${w}` })),
  { text: "equal sides", has: equal14, say: (p) => (equal14(p) ? "all its sides the same length" : "sides that are not all the same length") }];
/** "Shapes A and B both have ___." */
function both14(rnd: Rnd, level: Level, pool: Pt14[][], w: "sides" | "vertices"): Question {
  for (;;) {
    const [a, b] = some14(rnd, pool, 2), fs = facts14(w), yes = fs.filter((f) => f.has(a) && f.has(b)), no = shuffled(rnd, fs.filter((f) => !(f.has(a) && f.has(b))));
    if (!yes.length) continue;
    no.sort((x, y) => Number(y.has(a) || y.has(b)) - Number(x.has(a) || x.has(b)));
    const r = pick(rnd, yes);
    return make(level, "Shapes A and B both have ___.", r.text, no.slice(0, 3).map((f) => [f.text, `Shape A has ${f.say(a)} and shape B has ${f.say(b)}: they do not both have ${f.text}.`]),
      `${r.text}. Shape A has ${r.say(a)}, and shape B has ${r.say(b)}.`, { pic: many14(rnd, [{ pts: a }, { pts: b }], true) });
  }
}
/** "Only shape A has ___." */
function only14(rnd: Rnd, level: Level, pool: Pt14[][], w: "sides" | "vertices"): Question {
  for (;;) {
    const [a, b] = some14(rnd, pool, 2), X = pick(rnd, ["A", "B"]), [me, other, Y] = X === "A" ? [a, b, "B"] : [b, a, "A"], fs = facts14(w);
    const yes = fs.filter((f) => f.has(me) && !f.has(other)), no = shuffled(rnd, fs.filter((f) => !(f.has(me) && !f.has(other))));
    if (!yes.length) continue;
    no.sort((x, y) => Number(y.has(me) || y.has(other)) - Number(x.has(me) || x.has(other)));
    const r = pick(rnd, yes);
    return make(level, `Only shape ${X} has ___.`, r.text, no.slice(0, 3).map((f) => [f.text, f.has(me) ? `Shape ${Y} has ${f.text} too, so not only shape ${X}.` : `Shape ${X} does not have ${f.text}: it has ${f.say(me)}.`]),
      `${r.text}. Shape ${X} has ${r.say(me)}; shape ${Y} has ${r.say(other)}.`, { pic: many14(rnd, [{ pts: a }, { pts: b }], true) });
  }
}
/** "How many more vertices does shape B have than shape A?" */
function moreSV14(rnd: Rnd, level: Level, poolA: Pt14[][], poolB: Pt14[][], w: "sides" | "vertices"): Question {
  const a = any14(rnd, poolA), b = any14(rnd, poolB), sa = sides14(a), sb = sides14(b), d = sb - sa;
  return numQ(level, `How many more ${w} does shape B have than shape A?`, d, [[sb, `${sb} is how many ${w} shape B has; take away the ${sa} of shape A.`], [sa, `${sa} is how many ${w} shape A has; compare it with the ${sb} of shape B.`],
    [d + 1, `Count again: shape B has ${sb} ${w} and shape A has ${sa}.`], [d - 1, `Count again: shape B has ${sb} ${w} and shape A has ${sa}.`], [sa + sb, "That is both shapes together; the question asks how many more."]],
  `${d}. Shape B has ${sb} ${w} and shape A has ${sa}: ${d} more.`, { pic: many14(rnd, [{ pts: a }, { pts: b }], true) });
}
/** "Count the sides of this shape." */
function cnt14(rnd: Rnd, level: Level, ns: number[], what: "sides" | "vertices"): Question {
  const p = any14(rnd, PS14(ns)), n = sides14(p), one = what === "sides" ? "side" : "vertex";
  return numQ(level, `Count the ${what} of this shape.`, n, shuffled(rnd, [[n + 1, `${n + 1} counts one ${one} twice: mark where you start, and stop when you are back there.`], [n - 1, `${n - 1} misses one: touch each ${one} once as you go around.`],
    [n + 2, `Count again, touching each ${one} once as you go around the shape.`], [n - 2, `Count again, touching each ${one} once as you go around the shape.`]]),
  `${n}. ${what === "sides" ? `Going around, there are ${n} straight sides.` : `There are ${n} vertices, the corners where two sides meet.`}`, { pic: geo14({ pts: p }, int(rnd, 0, 5)) });
}
/** "How many sides and vertices does this shape have in all?" */
function total14(rnd: Rnd, level: Level, ns: number[]): Question {
  const p = any14(rnd, PS14(ns)), n = sides14(p);
  return numQ(level, "How many sides and vertices does this shape have in all?", 2 * n, [[n, `${n} is only the sides, or only the vertices: add both, ${n} and ${n} more.`], [2 * n + 1, `Count again: the shape has ${n} sides and ${n} vertices.`],
    [2 * n - 1, `Count again: the shape has ${n} sides and ${n} vertices.`], [2 * n + 2, `Count again: the shape has ${n} sides and ${n} vertices.`]],
  `${2 * n}. ${n} sides and ${n} vertices: a closed shape has as many vertices as sides.`, { pic: geo14({ pts: p }, int(rnd, 0, 5)) });
}
/** "Which of these shapes has 6 vertices?" */
function pickN14(rnd: Rnd, level: Level, n: number, what: "sides" | "vertices"): Question {
  const ws = some14(rnd, SH14.filter((p) => sides14(p) !== n && Math.abs(sides14(p) - n) <= 2), 3).map((p): [S14, string] => [{ pts: p }, `It has ${sides14(p)} ${what}, not ${n}.`]);
  return pickShape14(rnd, level, `Which of these shapes has ${n} ${what}?`, { pts: any14(rnd, PS14([n])) }, `It has ${n} ${what}.`, ws);
}
const OPENS14: S14[] = [...OPEN14.map((p) => ({ pts: p, open: true })), ...CURVE14.filter((s) => s.open)];
const CLOSEDS14: S14[] = [...SH14.map((p) => ({ pts: p })), ...CURVE14.filter((s) => !s.open)];
const tS14 = (rnd: Rnd, s: S14): S14 => ({ ...s, pts: turn14(s.pts, int(rnd, 0, 7)) });
const OPENWHY = "Its two ends do not meet: there is a gap, so it is open.", CLOSEDWHY = "Its lines meet all the way around, with no gap: it is closed.";
/** "Which shape is closed?" / "Which shape is open?" */
function pickOC14(rnd: Rnd, level: Level, want: "closed" | "open"): Question {
  const [mine, others] = want === "closed" ? [CLOSEDS14, OPENS14] : [OPENS14, CLOSEDS14];
  return pickShape14(rnd, level, `Which shape is ${want}?`, tS14(rnd, pick(rnd, mine)), want === "closed" ? CLOSEDWHY : OPENWHY, shuffled(rnd, others).slice(0, 3).map((s): [S14, string] => [tS14(rnd, s), want === "closed" ? OPENWHY : CLOSEDWHY]));
}
/** "How many of these shapes are closed?" */
function cntOC14(rnd: Rnd, level: Level, n: number, want: "closed" | "open"): Question {
  const k = int(rnd, 2, n - 2), [mine, others] = want === "closed" ? [CLOSEDS14, OPENS14] : [OPENS14, CLOSEDS14], other = want === "closed" ? "open" : "closed";
  const items = shuffled(rnd, [...shuffled(rnd, mine).slice(0, k), ...shuffled(rnd, others).slice(0, n - k)].map((s) => tS14(rnd, s)));
  return numQ(level, `How many of these shapes are ${want}?`, k, [[n - k, `${n - k} are the ${other} ones. ${want === "closed" ? "A closed shape has no gap." : "An open shape has a gap: its ends do not meet."}`], [n, `${n} counts every shape; some are ${other}.`],
    [k + 1, `Look again for a gap in each shape: ${want === "closed" ? "a shape with a gap is open." : "a shape with no gap is closed."}`], [k - 1, `Look again for a gap in each shape: ${want === "closed" ? "a shape with a gap is open." : "a shape with no gap is closed."}`]],
  `${k}. ${want === "closed" ? `${k} shapes have no gap; the other ${n - k} are open.` : `${k} shapes have a gap; the other ${n - k} are closed.`}`, { pic: many14(rnd, items) });
}
/** The shape an open shape makes once its two ends are joined with a straight line. */
const joined14 = (p: Pt14[]) => corners14(p);
const segs14 = (p: Pt14[]) => corners14(p, true).length - 1;
/** "Why is this shape not a triangle?" (it is open). */
function whyOpen14(rnd: Rnd, level: Level): Question {
  const p = turn14(pick(rnd, OPEN14.filter((q) => ["triangle", "square", "rectangle"].includes(name14(joined14(q)) ?? ""))), int(rnd, 0, 7)), name = name14(joined14(p))!, c = int(rnd, 0, 5);
  return textQ(level, `Why is this shape not ${a14(name)}?`, "It is open", shuffled(rnd, [["It is turned", `Turning never changes a shape: a turned ${name} is still ${a14(name)}.`], [`It is ${COL14[c]}`, `Color never changes what shape it is: ${a14(name)} can be any color.`],
    ["It is small", `Size never changes a shape: a small ${name} is still ${a14(name)}.`], ["It is big", `Size never changes a shape: a big ${name} is still ${a14(name)}.`]]),
  `It is open. Its ends do not meet; ${a14(name)} is closed: all its sides meet.`, { pic: geo14({ pts: p, open: true }, c) });
}
/** "Join the two ends with one straight line. How many sides will the shape have?" */
function join14(rnd: Rnd, level: Level): Question {
  const p = turn14(pick(rnd, OPEN14), int(rnd, 0, 7)), n = sides14(joined14(p)), k = segs14(p), why = "Join the ends, then count the sides of the closed shape: a straight line made of two pieces is one side.";
  return numQ(level, "Join the two ends with one straight line. How many sides will the shape have?", n, [[k, why], [k + 1, why], [n + 1, why], [n - 1, why], [k - 1, why]],
    `${n}. Once the ends are joined the shape is closed, with ${n} sides${n < k + 1 ? ": the new line goes on straight from a side that is already there" : ": the new line is one more side"}.`, { pic: geo14({ pts: p, open: true }, int(rnd, 0, 5)) });
}
/** The sorting rules: a number of sides, or all sides the same length. */
const RULES14: Fact14[] = facts14("sides").filter((f) => !/^[78] /.test(f.text));
/** "What is the sorting rule for these shapes?" */
function rule14(rnd: Rnd, level: Level, rules: string[]): Question {
  for (;;) {
    const want = pick(rnd, rules), r = RULES14.find((f) => f.text === want)!, pool = SH14.filter(r.has);
    if (pool.length < 4) continue;
    const items = some14(rnd, pool, 4), no = shuffled(rnd, RULES14.filter((f) => !items.every(f.has)));
    if (no.length < 3) continue;
    return make(level, "What is the sorting rule for these shapes?", r.text, no.slice(0, 3).map((f) => [f.text, `Not every shape has ${f.text}: ${f.text === "equal sides" ? "some have sides of different lengths" : "count the sides of each one"}.`]),
      `${r.text}. Every shape in the group has ${r.text}.`, { pic: many14(rnd, items.map((p) => ({ pts: p }))) });
  }
}
/** "This group is for shapes with 5 sides. Which shape belongs in it?" */
function belong14(rnd: Rnd, level: Level, rule: string): Question {
  const r = RULES14.find((f) => f.text === rule)!, why = (p: Pt14[]) => (rule === "equal sides" ? "Its sides are not all the same length: count the dots along each side." : `It has ${sides14(p)} sides, not ${rule.split(" ")[0]}.`);
  return pickShape14(rnd, level, `This group is for shapes with ${rule}. Which shape belongs in it?`, { pts: any14(rnd, SH14.filter(r.has)) }, `It has ${rule}${rule === "equal sides" ? ": all its sides are the same length" : ""}.`,
    some14(rnd, SH14.filter((p) => !r.has(p) && (rule !== "equal sides" || sides14(p) === 4)), 3).map((p): [S14, string] => [{ pts: p }, why(p)]));
}
/** "Which shape does not belong with the others?" (the other three share a rule; no other three do). */
function odd14(rnd: Rnd, level: Level): Question {
  for (;;) {
    const r = pick(rnd, RULES14.filter((f) => f.text !== "equal sides")), three = some14(rnd, SH14.filter(r.has), 3), odd = any14(rnd, SH14.filter((p) => !r.has(p) && Math.abs(sides14(p) - sides14(three[0])) <= 2));
    const i = int(rnd, 0, 3), items = [...three.slice(0, i), odd, ...three.slice(i)];
    const shared = (j: number) => RULES14.some((f) => items.filter((_, k) => k !== j).every(f.has));
    if ([0, 1, 2, 3].some((j) => j !== i && shared(j))) continue;
    const L = LETTERS14[i];
    return make(level, "Which shape does not belong with the others?", L, [0, 1, 2, 3].filter((j) => j !== i).map((j) => [LETTERS14[j], `Shape ${LETTERS14[j]} has ${r.text}, like two of the others: find the shape that is different.`]),
      `${L}. The other shapes all have ${r.text}; shape ${L} has ${sides14(odd)} sides.`, { pic: many14(rnd, items.map((p) => ({ pts: p })), true) });
  }
}
const LETTERS14 = ["A", "B", "C", "D"];

// ---- 14-2: square corners, equal sides, naming and explaining, selecting, squares and rectangles ----
const CONVEX14 = SH14.filter(convex14);
/** "Count the square corners in this shape." */
function cntSq14(rnd: Rnd, level: Level, ks: number[]): Question {
  const p = any14(rnd, CONVEX14.filter((q) => ks.includes(sq14(q)))), k = sq14(p), n = sides14(p);
  return numQ(level, "Count the square corners in this shape.", k, shuffled(rnd, [[n, `${n} counts every vertex; only the corners like the corner of a page are square corners.`], [k + 1, "One of those corners is wider or narrower than the corner of a page: check each one."],
    [k - 1, "One square corner is missed: check every corner with the corner of a page."], [k + 2, "Check every corner with the corner of a page: only some are square corners."]]),
  `${k}. ${k ? `${sqSay14(k)} fit the corner of a page exactly.` : "None of its corners fits the corner of a page exactly."}`, { pic: geo14({ pts: p }, int(rnd, 0, 5)) });
}
/** "Which shape has exactly 2 square corners?" */
function exactSq14(rnd: Rnd, level: Level, n: number): Question {
  return pickShape14(rnd, level, `Which shape has exactly ${sqSay14(n)}?`, { pts: any14(rnd, CONVEX14.filter((p) => sq14(p) === n)) }, `It has ${sqSay14(n)}.`,
    some14(rnd, CONVEX14.filter((p) => sq14(p) !== n), 3).map((p): [S14, string] => [{ pts: p }, `It has ${sqSay14(sq14(p))}, not ${n}.`]));
}
/** "How many square corners do shapes A and B have in all?" */
function sumSq14(rnd: Rnd, level: Level): Question {
  const [a, b] = some14(rnd, CONVEX14.filter((p) => sq14(p) > 0), 2), x = sq14(a), y = sq14(b), t = x + y;
  return numQ(level, "How many square corners do shapes A and B have in all?", t, [[x, `${x} is only shape A's; add shape B's ${y}.`], [y, `${y} is only shape B's; add shape A's ${x}.`], [sides14(a) + sides14(b), "That counts every vertex: only some are square corners."],
    [t + 1, "Check each corner with the corner of a page, in both shapes."], [t - 1, "Check each corner with the corner of a page, in both shapes."]],
  `${t}. Shape A has ${sqSay14(x)} and shape B has ${sqSay14(y)}.`, { pic: many14(rnd, [{ pts: a }, { pts: b }], true) });
}
/** "Which of these shapes has no square corner at all?" */
function noSq14(rnd: Rnd, level: Level): Question {
  return pickShape14(rnd, level, "Which of these shapes has no square corner at all?", { pts: any14(rnd, CONVEX14.filter((p) => sq14(p) === 0 && sides14(p) >= 4)) }, "None of its corners fits the corner of a page.",
    some14(rnd, CONVEX14.filter((p) => sq14(p) > 0), 3).map((p): [S14, string] => [{ pts: p }, `It has ${sqSay14(sq14(p))}.`]));
}
/** "Which shape has 4 sides that are all the same length?" */
function eqPick14(rnd: Rnd, level: Level): Question {
  return pickShape14(rnd, level, "Which shape has 4 sides that are all the same length?", { pts: any14(rnd, PS14([4]).filter(equal14)) }, "All 4 sides are the same length: count the dots along each one.",
    some14(rnd, SH14.filter((p) => sides14(p) <= 5 && !equal14(p)), 3).map((p): [S14, string] => [{ pts: p }, sides14(p) === 4 ? "Its sides are not all the same length: count the dots along each side." : `It has ${sides14(p)} sides, not 4.`]));
}
/** "A shape has 4 sides, all 3 units long, and 4 square corners. What shape is it?" */
function riddleSq14(rnd: Rnd, level: Level): Question {
  const n = int(rnd, 2, 6);
  return textQ(level, `A shape has 4 sides, all ${n} units long, and 4 square corners. What shape is it?`, "a square", shuffled(rnd, [["a diamond", "A diamond has 4 equal sides too, but no square corners."], ["a trapezoid", "A trapezoid's 4 sides are not all the same length."],
    ["a triangle", "A triangle has 3 sides, not 4."], ["a pentagon", "A pentagon has 5 sides, not 4."]]), "a square. 4 equal sides and 4 square corners make a square.");
}
/** "A shape has 4 sides, 5, 2, 5 and 2 units long, and 4 square corners. What shape is it?" */
function riddleRect14(rnd: Rnd, level: Level): Question {
  const a = int(rnd, 3, 7), b = int(rnd, 1, a - 1);
  return textQ(level, `A shape has 4 sides, ${a}, ${b}, ${a} and ${b} units long, and 4 square corners. What shape is it?`, "a rectangle", [["a square", `A square's 4 sides are all the same length; ${a} and ${b} are not.`], ...shuffled(rnd, [["a diamond", "A diamond has no square corners."],
    ["a triangle", "A triangle has 3 sides, not 4."], ["a hexagon", "A hexagon has 6 sides, not 4."]])], `a rectangle. 4 sides and 4 square corners make a rectangle; its sides are not all equal, so it is not a square.`);
}
/** "How many other sides are as long as the red side?" */
function eqRed14(rnd: Rnd, level: Level, ns: number[]): Question {
  const p = any14(rnd, PS14(ns).filter((q) => q.length === sides14(q))), hi = int(rnd, 0, p.length - 1), L = lens14(p), k = L.filter((x, i) => i !== hi && x === L[hi]).length, n = L.length;
  const why = "Count the dots along each side and compare with the red side.";
  return numQ(level, "How many other sides are as long as the red side?", k, [[k + 1, `${k + 1} counts the red side too; the question asks for the other sides.`], [n - 1, `Not all of them: ${why}`], [k - 1, why], [k + 2, why], [k + 3, why], [n, `${n} counts every side, the red one too: ${why}`]],
    `${k}. ${k ? `${k} other ${k === 1 ? "side is" : "sides are"} exactly as long as the red side.` : "No other side is exactly as long as the red side."}`, { pic: geo14({ pts: p, hi }, int(rnd, 0, 5)) });
}
const twoTwo14 = (p: Pt14[]) => { const L = lens14(p); return L.length === 4 && new Set(L).size === 2 && L.filter((x) => x === L[0]).length === 2; };
/** "Which shape has 2 long sides and 2 short sides?" */
function twoTwoQ14(rnd: Rnd, level: Level): Question {
  return pickShape14(rnd, level, "Which shape has 2 long sides and 2 short sides?", { pts: any14(rnd, SH14.filter(twoTwo14)) }, "2 sides are long and 2 sides are short: count the dots along each side.",
    some14(rnd, SH14.filter((p) => sides14(p) <= 4 && !twoTwo14(p)), 3).map((p): [S14, string] => [{ pts: p }, sides14(p) !== 4 ? `It has ${sides14(p)} sides, not 4.` : equal14(p) ? "All 4 of its sides are the same length." : "Its sides are not 2 long and 2 short: count the dots along each side."]));
}
const FAKE14 = (c: number): string[][] => [[`It is ${COL14[c]}`, "Color never makes a shape: any shape can be any color."], ["It is big", "Size never makes a shape: a small one is the same shape."], ["It is turned", "Turning never changes a shape: count its sides."]];
/** "Why is this shape a hexagon?" */
function whyIs14(rnd: Rnd, level: Level, name: string): Question {
  const p = any14(rnd, SH14.filter((q) => name14(q) === name)), n = NSIDES14[name], c = int(rnd, 0, 5), m = pick(rnd, [n - 1, n + 1]);
  return textQ(level, `Why is this shape ${a14(name)}?`, `It has ${n} sides`, shuffled(rnd, [...FAKE14(c), [`It has ${m} sides`, `Count again: it has ${n} sides, not ${m}.`]]),
    `It has ${n} sides. Any closed shape with ${n} straight sides is ${a14(name)}, whatever its color, size or turn.`, { pic: geo14({ pts: p }, c) });
}
/** "Tao says this shape is a square. Why is Tao wrong?" (it is open; its sides are not equal; it has 7 sides). */
function whyNot14(rnd: Rnd, level: Level, kind: "open" | "unequal" | "count"): Question {
  const N = pick(rnd, NAMES), c = int(rnd, 0, 5);
  let s: S14, claim: string, r: string, why: string;
  if (kind === "open") { s = { pts: turn14(pick(rnd, OPEN14.filter((q) => ["triangle", "square", "rectangle"].includes(name14(joined14(q)) ?? ""))), int(rnd, 0, 7)), open: true }; claim = name14(joined14(s.pts))!; r = "It is open"; why = `Its ends do not meet, and ${a14(claim)} is closed.`; }
  else if (kind === "unequal") { s = { pts: any14(rnd, SH14.filter((q) => name14(q) === "rectangle")) }; claim = "square"; r = "Unequal sides"; why = "Its 4 sides are not all the same length, and a square's are."; }
  else { s = { pts: any14(rnd, PS14([5, 7])) }; claim = "hexagon"; r = `It has ${sides14(s.pts)} sides`; why = "A hexagon has 6 sides."; }
  const cands = [...FAKE14(c), ...(kind === "open" ? [] : [["It is open", "It is closed: all its sides meet."]]), ...(kind === "unequal" ? [] : [["Unequal sides", `Sides of different lengths are fine for ${a14(claim)}: that is not why.`]]),
    [`It has ${NSIDES14[claim]} sides`, `It does not: count its sides again.`]].filter((x) => x[0] !== r);
  return textQ(level, `${N} says this shape is ${a14(claim)}. Why is ${N} wrong?`, r, shuffled(rnd, cands), `${r}. ${why}`, { pic: geo14(s, c) });
}
/** "Which of these is a hexagon?" */
function selName14(rnd: Rnd, level: Level, name: string): Question {
  const n = NSIDES14[name], ws: [S14, string][] = some14(rnd, SH14.filter((p) => sides14(p) !== n && Math.abs(sides14(p) - n) <= 2), 3).map((p) => [{ pts: p }, `It has ${sides14(p)} sides: ${a14(name)} has ${n}.`]);
  if (name === "triangle") ws.splice(int(rnd, 0, 2), 1, [{ pts: turn14(pick(rnd, OPEN14.filter((q) => segs14(q) <= 3 && name14(joined14(q)) === "triangle")), int(rnd, 0, 7)), open: true }, "Its ends do not meet: it is open, and a triangle is closed."]);
  return pickShape14(rnd, level, `Which of these is ${a14(name)}?`, { pts: any14(rnd, SH14.filter((p) => name14(p) === name)) }, `It is closed, with ${n} straight sides: ${a14(name)}, even if it looks long or turned.`, ws);
}
/** "How many of these shapes are hexagons?" (a square counts as a rectangle too). */
function cntName14(rnd: Rnd, level: Level, name: string, n: number): Question {
  const is = (p: Pt14[]) => name14(p) === name || (name === "rectangle" && name14(p) === "square"), k = int(rnd, 2, n - 2), near = (p: Pt14[]) => Math.abs(sides14(p) - NSIDES14[name]) <= 2;
  const items = shuffled(rnd, [...some14(rnd, SH14.filter(is), k), ...some14(rnd, SH14.filter((p) => !is(p) && near(p)), n - k)]);
  const sqs = name === "rectangle" ? items.filter((p) => name14(p) === "square").length : 0;
  const cands: (number | string)[][] = [...(sqs ? [[k - sqs, "Squares are rectangles too: count them as well."]] : []), [n - k, `${n - k} are the other shapes.`], [n, `${n} counts every shape; check each one.`], [k + 1, "Check each shape again: count its sides and look at its corners."], [k - 1, "Check each shape again: count its sides and look at its corners."]];
  return numQ(level, `How many of these shapes are ${pl14(name)}?${name === "rectangle" ? " Squares count too." : ""}`, k, cands, `${k}. ${name === "rectangle" ? "Each one has 4 sides and 4 square corners." : `Each one is closed, with ${NSIDES14[name]} sides${name === "square" ? " all the same length, and 4 square corners" : ""}.`}`, { pic: many14(rnd, items.map((p) => ({ pts: p }))) });
}
/** "Is every square a rectangle?" */
function everySq14(rnd: Rnd, level: Level): Question {
  return rnd() < 0.5
    ? make(level, "Is every square a rectangle?", "Yes, always.", [["No, never.", "A square has 4 sides and 4 square corners: everything a rectangle has."], ["Only big squares.", "Size never matters: every square has 4 sides and 4 square corners."], ["Only if it is turned.", "Turning never changes a shape: every square is a rectangle."]],
      "Yes, always. A rectangle has 4 sides and 4 square corners, and so does every square: a square is a special rectangle.")
    : make(level, "Is every rectangle a square?", "No, only some are.", [["Yes, always.", "A long rectangle has 2 long and 2 short sides: it is not a square."], ["No, never.", "A rectangle with 4 equal sides is a square."], ["Only big ones.", "Size never matters: only the rectangles with 4 equal sides are squares."]],
      "No, only some are. Only the rectangles with 4 equal sides are squares.");
}
/** "Which of these is a square?" (`tilted`: the square stands on a corner, among diamonds and rectangles). */
function selSq14(rnd: Rnd, level: Level, tilted: boolean): Question {
  const sq = SH14.filter((p) => name14(p) === "square" && (p[0][1] !== 0 || p[1][1] !== 0) === tilted);
  return pickShape14(rnd, level, "Which of these is a square?", { pts: any14(rnd, sq) }, "4 equal sides and 4 square corners: a square, even standing on a corner.",
    some14(rnd, PS14([4]).filter((p) => name14(p) !== "square"), 3).map((p): [S14, string] => [{ pts: p }, sq14(p) !== 4 ? "Its corners are not square corners." : "Its sides are not all the same length: it is a rectangle, not a square."]));
}
/** "Which shape is a rectangle but not a square?" */
function selRect14(rnd: Rnd, level: Level): Question {
  const ws = [...some14(rnd, SH14.filter((p) => name14(p) === "square"), 1), ...some14(rnd, PS14([4]).filter((p) => sq14(p) < 4), 2)].map((p): [S14, string] => [{ pts: p }, name14(p) === "square" ? "It is a square: its 4 sides are equal." : "Its corners are not all square corners: it is not a rectangle."]);
  return pickShape14(rnd, level, "Which shape is a rectangle but not a square?", { pts: any14(rnd, SH14.filter((p) => name14(p) === "rectangle")) }, "4 square corners, and 2 sides longer than the other 2: a rectangle that is not a square.", shuffled(rnd, ws));
}
// ---- 14-3: building a shape from what it has ----
/** Riddles: what a shape has, and the shape. */
const RIDDLE14: Record<"easy" | "medium" | "hard", [string, string, string[][]][]> = {
  easy: [["I have 3 sides and 3 vertices.", "a triangle", [["a square", "A square has 4 sides."], ["a hexagon", "A hexagon has 6 sides."], ["a pentagon", "A pentagon has 5 sides."]]],
    ["I have 6 sides and 6 vertices.", "a hexagon", [["a pentagon", "A pentagon has 5 sides."], ["an octagon", "An octagon has 8 sides."], ["a triangle", "A triangle has 3 sides."]]],
    ["I have 5 sides and 5 vertices.", "a pentagon", [["a hexagon", "A hexagon has 6 sides."], ["a square", "A square has 4 sides."], ["a triangle", "A triangle has 3 sides."]]]],
  medium: [["I have 4 square corners, and my sides are not all the same length.", "a rectangle", [["a square", "A square's 4 sides are all the same length."], ["a diamond", "A diamond has no square corners."], ["a trapezoid", "A trapezoid does not have 4 square corners."]]],
    ["I have 4 equal sides and 4 square corners.", "a square", [["a diamond", "A diamond has 4 equal sides, but no square corners."], ["a trapezoid", "A trapezoid's sides are not all equal."], ["a pentagon", "A pentagon has 5 sides."]]],
    ["I have 4 equal sides, but no square corners.", "a diamond", [["a square", "A square has 4 square corners."], ["a rectangle", "A rectangle has 4 square corners."], ["a triangle", "A triangle has 3 sides."]]]],
  hard: [["I have 2 more sides than a square.", "a hexagon", [["a pentagon", "A pentagon has 1 more side than a square, not 2."], ["an octagon", "An octagon has 4 more sides than a square."], ["a triangle", "A triangle has fewer sides than a square."]]],
    ["I have 1 more side than a square.", "a pentagon", [["a hexagon", "A hexagon has 2 more sides than a square."], ["a triangle", "A triangle has 1 fewer side than a square."], ["an octagon", "An octagon has 4 more sides than a square."]]],
    ["I have 3 fewer sides than a hexagon.", "a triangle", [["a square", "A square has 2 fewer sides than a hexagon."], ["a pentagon", "A pentagon has 1 fewer side than a hexagon."], ["an octagon", "An octagon has more sides than a hexagon."]]],
    ["I have twice as many sides as a square.", "an octagon", [["a hexagon", "A hexagon has 6 sides: 2 more than a square, not twice as many."], ["a pentagon", "A pentagon has 5 sides."], ["a triangle", "A triangle has 3 sides."]]]],
};
function riddle14(rnd: Rnd, level: Level): Question {
  const [t, r, w] = pick(rnd, RIDDLE14[level]);
  return textQ(level, `${t} What shape am I?`, r, shuffled(rnd, w), `${r}. ${t.replace(/^I have/, "It has").replace(/\bmy\b/, "its")}`);
}
/** "Kai draws a shape with 5 sides and 2 square corners. Which shape did Kai draw?" */
function drawPick14(rnd: Rnd, level: Level, ns: number[]): Question {
  const N = pick(rnd, NAMES), p = any14(rnd, CONVEX14.filter((q) => ns.includes(sides14(q)))), n = sides14(p), k = sq14(p);
  const ws = some14(rnd, CONVEX14.filter((q) => (sides14(q) === n) !== (sq14(q) === k) && Math.abs(sides14(q) - n) <= 2), 3).map((q): [S14, string] => [{ pts: q }, `It has ${sides14(q)} sides and ${sqSay14(sq14(q))}.`]);
  return pickShape14(rnd, level, `${N} draws a shape with ${n} sides and ${sqSay14(k)}. Which shape did ${N} draw?`, { pts: p }, `It has ${n} sides and ${sqSay14(k)}.`, ws);
}
/** "Kai makes a square and a triangle with straws, one straw for each side. How many straws does Kai use?" */
function strawsBoth14(rnd: Rnd, level: Level): Question {
  const N = pick(rnd, NAMES), [f, g] = shuffled(rnd, ["triangle", "square", "rectangle", "pentagon", "hexagon"]).slice(0, 2), x = NSIDES14[f], y = NSIDES14[g], t = x + y;
  return numQ(level, `${N} makes ${a14(f)} and ${a14(g)} with straws, one straw for each side. How many straws does ${N} use?`, t, [[x, `${x} is only the ${f}; add the ${y} straws of the ${g}.`], [y, `${y} is only the ${g}; add the ${x} straws of the ${f}.`],
    [t + 1, `${a14(f)} has ${x} sides and ${a14(g)} has ${y}.`.replace(/^./, (c) => c.toUpperCase())], [t - 1, `${a14(f)} has ${x} sides and ${a14(g)} has ${y}.`.replace(/^./, (c) => c.toUpperCase())]],
  `${t}. ${x} straws for the ${f} and ${y} for the ${g}.`);
}
/** "Kai has 14 straws and makes a hexagon, one straw for each side. How many straws are left?" */
function strawsLeft14(rnd: Rnd, level: Level): Question {
  const N = pick(rnd, NAMES), f = pick(rnd, ["pentagon", "hexagon", "octagon"]), n = NSIDES14[f], t = int(rnd, n + 3, 20);
  return numQ(level, `${N} has ${t} straws and makes ${a14(f)}, one straw for each side. How many straws are left?`, t - n, [[n, `${n} straws make the ${f}; the question asks how many are left.`], [t - n + 1, `${a14(f)} has ${n} sides: take ${n} away from ${t}.`.replace(/^./, (c) => c.toUpperCase())],
    [t - n - 1, `${a14(f)} has ${n} sides: take ${n} away from ${t}.`.replace(/^./, (c) => c.toUpperCase())], [t, `${t} is all the straws; ${n} of them make the ${f}.`]], `${t - n}. ${a14(f)} has ${n} sides, so ${n} of the ${t} straws are used.`.replace(/^(\d+)\. a/, "$1. A"));
}

// ---- 14-4 and 14-5: shapes made of pieces ----
type Piece14 = { name: string; pts?: Pt14[]; arc?: [number, number, number, number, number] };
const r4 = (x: number) => Math.round(x * 1e4) / 1e4 + 0;
/** A point of the pattern blocks' grid of triangles (every side 1). */
const L14 = (i: number, j: number): Pt14 => [r4(i + j / 2), r4((-j * Math.sqrt(3)) / 2)];
const P14 = (name: string, ...pts: Pt14[]): Piece14 => ({ name, pts });
const SQ14 = (x: number, y: number, s = 1) => P14("square", [x, y], [x + s, y], [x + s, y + s], [x, y + s]);
const ARC14 = (name: string, a0: number, a1: number): Piece14 => ({ name, arc: [0, 0, 1.5, a0, a1] });
const HV = [L14(1, 0), L14(2, 0), L14(2, 1), L14(1, 2), L14(0, 2), L14(0, 1)], HC = L14(1, 1);
/** Shapes built from pieces: the shape, and its pieces where they lie. */
const B14: Record<string, { target: string; pieces: Piece14[] }> = {
  sq2tri: { target: "square", pieces: [P14("triangle", [0, 0], [2, 0], [0, 2]), P14("triangle", [2, 0], [2, 2], [0, 2])] },
  sq4tri: { target: "square", pieces: [P14("triangle", [0, 0], [2, 0], [1, 1]), P14("triangle", [2, 0], [2, 2], [1, 1]), P14("triangle", [2, 2], [0, 2], [1, 1]), P14("triangle", [0, 2], [0, 0], [1, 1])] },
  sq4sq: { target: "square", pieces: [SQ14(0, 0), SQ14(1, 0), SQ14(0, 1), SQ14(1, 1)] },
  sq2rect: { target: "square", pieces: [P14("rectangle", [0, 0], [1, 0], [1, 2], [0, 2]), P14("rectangle", [1, 0], [2, 0], [2, 2], [1, 2])] },
  rect2sq: { target: "rectangle", pieces: [SQ14(0, 0), SQ14(1, 0)] },
  rect3sq: { target: "rectangle", pieces: [SQ14(0, 0), SQ14(1, 0), SQ14(2, 0)] },
  rect2tri: { target: "rectangle", pieces: [P14("triangle", [0, 0], [3, 0], [0, 2]), P14("triangle", [3, 0], [3, 2], [0, 2])] },
  tri2tri: { target: "triangle", pieces: [P14("triangle", [0, 2], [2, 2], [2, 0]), P14("triangle", [2, 2], [4, 2], [2, 0])] },
  trapSqTri: { target: "trapezoid", pieces: [SQ14(0, 0, 2), P14("triangle", [2, 0], [4, 2], [2, 2])] },
  trap3: { target: "trapezoid", pieces: [P14("triangle", [0, 2], [2, 0], [2, 2]), SQ14(2, 0, 2), P14("triangle", [4, 0], [6, 2], [4, 2])] },
  rect2bigsq: { target: "rectangle", pieces: [SQ14(0, 0, 2), SQ14(2, 0, 2)] },
  circ2half: { target: "circle", pieces: [ARC14("half circle", 180, 360), ARC14("half circle", 0, 180)] },
  circ4q: { target: "circle", pieces: [ARC14("quarter circle", 0, 90), ARC14("quarter circle", 90, 180), ARC14("quarter circle", 180, 270), ARC14("quarter circle", 270, 360)] },
  half2q: { target: "half circle", pieces: [ARC14("quarter circle", 180, 270), ARC14("quarter circle", 270, 360)] },
  rh2tri: { target: "rhombus", pieces: [P14("triangle", L14(0, 0), L14(1, 0), L14(0, 1)), P14("triangle", L14(1, 0), L14(1, 1), L14(0, 1))] },
  trap3tri: { target: "trapezoid", pieces: [P14("triangle", L14(0, 0), L14(1, 0), L14(0, 1)), P14("triangle", L14(1, 0), L14(1, 1), L14(0, 1)), P14("triangle", L14(1, 0), L14(2, 0), L14(1, 1))] },
  trapRhTri: { target: "trapezoid", pieces: [P14("rhombus", L14(0, 0), L14(1, 0), L14(1, 1), L14(0, 1)), P14("triangle", L14(1, 0), L14(2, 0), L14(1, 1))] },
  bigTri4: { target: "triangle", pieces: [P14("triangle", L14(0, 0), L14(1, 0), L14(0, 1)), P14("triangle", L14(1, 0), L14(2, 0), L14(1, 1)), P14("triangle", L14(0, 1), L14(1, 1), L14(0, 2)), P14("triangle", L14(1, 0), L14(1, 1), L14(0, 1))] },
  hex6tri: { target: "hexagon", pieces: HV.map((v, i) => P14("triangle", HC, v, HV[(i + 1) % 6])) },
  hex2trap: { target: "hexagon", pieces: [P14("trapezoid", HV[5], HV[0], HV[1], HV[2]), P14("trapezoid", HV[5], HV[2], HV[3], HV[4])] },
  hex3rh: { target: "hexagon", pieces: [0, 2, 4].map((k) => P14("rhombus", HC, HV[k], HV[k + 1], HV[(k + 2) % 6])) },
  hexTRT: { target: "hexagon", pieces: [P14("trapezoid", HV[5], HV[0], HV[1], HV[2]), P14("rhombus", HV[5], HC, HV[3], HV[4]), P14("triangle", HC, HV[2], HV[3])] },
};
const tilesPic14 = (id: string, x: { apart?: boolean; gap?: number } = {}): CountPic => ({ kind: "tiles", pieces: B14[id].pieces, ...x });
const PIECES14 = ["triangle", "square", "rectangle", "rhombus", "trapezoid", "half circle", "quarter circle"];
const PDESC14: Record<string, string> = { triangle: "3 straight sides", square: "4 equal sides and 4 square corners", rectangle: "4 sides and 4 square corners, 2 long and 2 short", rhombus: "4 equal sides and no square corners",
  trapezoid: "4 sides, a long one and a short one facing each other", "half circle": "a curved side and a straight side", "quarter circle": "a curved side and a square corner" };
const kinds14 = (id: string) => [...new Set(B14[id].pieces.map((p) => p.name))];
const count14 = (id: string, name: string) => B14[id].pieces.filter((p) => p.name === name).length;
/** "Count the pieces. How many triangles fill this trapezoid?" */
function cntPieces14(rnd: Rnd, level: Level, id: string): Question {
  const name = pick(rnd, kinds14(id)), n = count14(id, name), all = B14[id].pieces.length, t = B14[id].target, why = `Point to each ${name} once as you count.`;
  return numQ(level, `Count the pieces. How many ${pl14(name)} fill this ${t}?`, n, [...(all !== n ? [[all, `${all} counts every piece; only ${n} of them are ${pl14(name)}.`]] : []), [n + 1, why], [n - 1, why], [n + 2, why]],
    `${n}. ${n} ${n === 1 ? name : pl14(name)} fill the ${t}.`, { pic: tilesPic14(id) });
}
/** "Which pieces make this shape?" (pieces all of one kind). */
function whichPieces14(rnd: Rnd, level: Level, id: string): Question {
  const name = B14[id].pieces[0].name, n = B14[id].pieces.length, say = (k: number, w: string) => `${k} ${k === 1 ? w : pl14(w)}`, others = shuffled(rnd, PIECES14.filter((w) => w !== name));
  return textQ(level, "Which pieces make this shape?", say(n, name), [[say(n + 1, name), `Count the pieces again: there are ${n}.`], [say(n, others[0]), `These pieces have ${PDESC14[name]}: they are ${pl14(name)}.`],
    [say(n - 1, name), `Count the pieces again: there are ${n}.`], [say(n, others[1]), `These pieces have ${PDESC14[name]}: they are ${pl14(name)}.`]], `${say(n, name)}. Together they make ${a14(B14[id].target)}.`, { pic: tilesPic14(id) });
}
/** "Which piece fills the gap?" */
function gap14(rnd: Rnd, level: Level, id: string): Question {
  const gap = int(rnd, 0, B14[id].pieces.length - 1), name = B14[id].pieces[gap].name, why = `The gap has ${PDESC14[name]}: ${a14(name)} fits.`;
  return textQ(level, "Which piece fills the gap?", a14(name), shuffled(rnd, PIECES14.filter((w) => w !== name)).map((w) => [a14(w), why]), `${a14(name)}. The gap has ${PDESC14[name]}.`, { pic: tilesPic14(id, { gap }) });
}
/** The shapes the pieces of a build can never make (all of them used). */
const CANT14: Record<string, string[]> = { circ2half: ["square", "triangle", "rectangle", "hexagon"], circ4q: ["triangle", "hexagon", "rectangle", "square"], half2q: ["circle", "square", "triangle", "hexagon"],
  rect2sq: ["square", "triangle", "hexagon", "circle"], sq2rect: ["triangle", "circle", "pentagon", "hexagon"], rh2tri: ["hexagon", "square", "trapezoid", "circle"], trap3tri: ["hexagon", "rhombus", "square", "circle"],
  hex6tri: ["square", "circle", "trapezoid", "pentagon"], hex2trap: ["triangle", "square", "circle", "pentagon"], sq4tri: ["hexagon", "circle", "pentagon", "trapezoid"], tri2tri: ["hexagon", "circle", "pentagon", "rhombus"] };
/** "Kai has these pieces. Which shape can Kai make with all of them?" */
function canMake14(rnd: Rnd, level: Level, id: string): Question {
  const N = pick(rnd, NAMES), t = B14[id].target, ps = B14[id].pieces, n = ps.length, w = `${n} ${pl14(ps[0].name)}`;
  return textQ(level, `${N} has these pieces. Which shape can ${N} make with all of them?`, a14(t), shuffled(rnd, CANT14[id]).map((x) => [a14(x), `${cap(w)} cannot make ${a14(x)}: ${PDESC14[x] ? `it has ${PDESC14[x]}` : `try fitting them in your mind`}.`]),
    `${a14(t)}. Fitted together, the ${w} make ${a14(t)}.`, { pic: tilesPic14(id, { apart: true }) });
}
/** Pattern blocks: how many small triangles each one covers. */
const PB14: Record<string, number> = { triangle: 1, rhombus: 2, trapezoid: 3, hexagon: 6 };
/** "Which pattern blocks can make a hexagon?" */
function whichMake14(rnd: Rnd, level: Level, t: "rhombus" | "trapezoid" | "hexagon"): Question {
  const T = PB14[t], combos: [number, string][] = [[2, "triangle"], [3, "triangle"], [4, "triangle"], [6, "triangle"], [2, "rhombus"], [3, "rhombus"], [2, "trapezoid"], [1, "rhombus"], [1, "trapezoid"]];
  const say = ([k, w]: [number, string]) => `${k} ${k === 1 ? w : pl14(w)}`, right = pick(rnd, combos.filter(([k, w]) => k * PB14[w] === T && w !== t)), ws = shuffled(rnd, combos.filter(([k, w]) => k * PB14[w] !== T));
  return textQ(level, `Which pattern blocks can make ${a14(t)}?`, say(right), ws.map((c) => [say(c), `${cap(say(c))} cover ${c[0] * PB14[c[1]]} small triangles; ${a14(t)} covers ${T}.`.replace(/^1 (\w+) cover /, "1 $1 covers ")]),
    `${say(right)}. ${a14(t).replace(/^./, (c) => c.toUpperCase())} covers ${T} small triangles, and so do ${say(right)}.`);
}
/** "Each trapezoid is made of 3 triangles. How many triangles make this hexagon?" */
function twoStep14(_rnd: Rnd, level: Level, id: string): Question {
  const tri = id === "rect2bigsq" || id === "sq2rect" ? "small squares" : "triangles", per: Record<string, number> = id === "rect2bigsq" ? { square: 4 } : id === "sq2rect" ? { rectangle: 2 } : { rhombus: 2, trapezoid: 3, triangle: 1 };
  const big = kinds14(id).filter((w) => per[w] > 1), t = B14[id].target, n = B14[id].pieces.reduce((a, p) => a + per[p.name], 0), pieces = B14[id].pieces.length;
  const said = big.map((w, i) => (i === 0 ? `Each ${w} is made of ${per[w]} ${tri}` : `each ${w} of ${per[w]}`)).join(" and ");
  return numQ(level, `${said}. How many ${tri} make this ${t}?`, n, [[pieces, `${pieces} is the number of pieces; each one is made of smaller ${tri}.`], [n + 1, `Add the ${tri} of each piece.`], [n - 1, `Add the ${tri} of each piece.`], [n + 2, `Add the ${tri} of each piece.`]],
    `${n}. ${B14[id].pieces.map((p) => per[p.name]).join(" and ")} make ${n} ${tri}.`.replace(/^(\d+)\. (\d+) make/, "$1. $2 make"), { pic: tilesPic14(id) });
}
/** "2 half circles make 1 circle. How many half circles make 3 circles?" */
function circles14(rnd: Rnd, level: Level, k: 2 | 4): Question {
  const m = int(rnd, 2, k === 2 ? 4 : 3), w = k === 2 ? "half circles" : "quarter circles", t = k * m;
  return numQ(level, `${k} ${w} make 1 circle. How many ${w} make ${m} circles?`, t, [[m, `${m} is the number of circles; each needs ${k} ${w}.`], [k + m, `Each circle needs ${k} ${w}: add ${k} for each of the ${m} circles.`], [t + 1, `Count ${k} for each circle.`], [t - 1, `Count ${k} for each circle.`]],
    `${t}. ${Array.from({ length: m }, () => k).join(", ")}: ${k} for each of the ${m} circles.`);
}

// ---- 14-6 to 14-9: solid shapes ----
export const SNAME14: Record<SolidKind, string> = { sphere: "sphere", cube: "cube", cone: "cone", cylinder: "cylinder", box: "rectangular prism", pyramid: "pyramid" };
/** Flat faces, vertices, edges (vertices and edges only asked for the shapes with straight edges). */
export const VEF14: Record<SolidKind, [number, number, number]> = { sphere: [0, 0, 0], cube: [6, 8, 12], box: [6, 8, 12], pyramid: [5, 5, 8], cylinder: [2, 0, 0], cone: [1, 0, 0] };
/** What can be seen of a cube, a box and a pyramid in their pictures: faces, vertices, edges. */
const SEEN14: Record<string, [number, number, number]> = { cube: [3, 7, 9], box: [3, 7, 9], pyramid: [2, 4, 5] };
const W3 = ["faces", "vertices", "edges"] as const;
/** "Count the edges of this solid shape." */
function cntVEF14(rnd: Rnd, level: Level, s: SolidKind, what: (typeof W3)[number]): Question {
  const i = W3.indexOf(what), n = VEF14[s][i], seen = SEEN14[s][i], one = what === "faces" ? "face" : what === "vertices" ? "vertex" : "edge";
  return numQ(level, `Count the ${what} of this solid shape.`, n, [[seen, `${seen} counts only the ${what} you can see: some are at the back.`], [n + 1, `Count again, the hidden ${what} too; count each ${one} once.`], [n - 1, `Count again, the hidden ${what} too; count each ${one} once.`], [n + 2, `Count again, the hidden ${what} too; count each ${one} once.`]],
    `${n}. ${a14(SNAME14[s]).replace(/^./, (c) => c.toUpperCase())} has ${n} ${what}, some of them at the back.`, { pic: { kind: "solid", s, c: int(rnd, 0, 5) } });
}
/** "How many faces and vertices does this solid shape have in all?" */
function sumFV14(rnd: Rnd, level: Level, s: SolidKind): Question {
  const [f, v] = VEF14[s], t = f + v;
  return numQ(level, "How many faces and vertices does this solid shape have in all?", t, [[f, `${f} is only the faces; add the ${v} vertices.`], [v, `${v} is only the vertices; add the ${f} faces.`], [t + 1, `It has ${f} faces and ${v} vertices.`], [t - 1, `It has ${f} faces and ${v} vertices.`]],
    `${t}. ${f} faces and ${v} vertices.`, { pic: { kind: "solid", s, c: int(rnd, 0, 5) } });
}
/** "How many flat faces do a cube and a cylinder have in all?" */
function sumTwo14(rnd: Rnd, level: Level, what: "flat faces" | "edges" | "vertices", pool: SolidKind[]): Question {
  const [a, b] = shuffled(rnd, pool).slice(0, 2), i = what === "flat faces" ? 0 : what === "vertices" ? 1 : 2, x = VEF14[a][i], y = VEF14[b][i], t = x + y;
  return numQ(level, `How many ${what} do ${a14(SNAME14[a])} and ${a14(SNAME14[b])} have in all?`, t, [[x, `${x} is only the ${SNAME14[a]}'s; add the ${y} of the ${SNAME14[b]}.`], [y, `${y} is only the ${SNAME14[b]}'s; add the ${x} of the ${SNAME14[a]}.`],
    [t + 1, `${a14(SNAME14[a])} has ${x} and ${a14(SNAME14[b])} has ${y}.`.replace(/^./, (c) => c.toUpperCase())], [t - 1, `${a14(SNAME14[a])} has ${x} and ${a14(SNAME14[b])} has ${y}.`.replace(/^./, (c) => c.toUpperCase())]],
  `${t}. The ${SNAME14[a]} has ${x} ${what} and the ${SNAME14[b]} has ${y}.`);
}
/** "How many more vertices does a cube have than a pyramid?" (`two`: 2 of the first shape). */
function moreVEF14(_rnd: Rnd, level: Level, what: "flat faces" | "edges" | "vertices", a: SolidKind, b: SolidKind, two = false): Question {
  const i = what === "flat faces" ? 0 : what === "vertices" ? 1 : 2, x = VEF14[a][i] * (two ? 2 : 1), y = VEF14[b][i], d = x - y, A = two ? `2 ${pl14(SNAME14[a])}` : a14(SNAME14[a]);
  return numQ(level, `How many more ${what} ${two ? "do" : "does"} ${A} have than ${a14(SNAME14[b])}?`, d, [[x, `${x} is all of ${two ? "the 2 shapes'" : `the ${SNAME14[a]}'s`}; take away the ${y} of the ${SNAME14[b]}.`], [y, `${y} is the ${SNAME14[b]}'s; compare it with ${x}.`],
    [d + 1, `Compare ${x} and ${y} again.`], [d - 1, `Compare ${x} and ${y} again.`], [x + y, "That is both together; the question asks how many more."]], `${d}. ${A.replace(/^a/, "A")} ${two ? "have" : "has"} ${x} ${what} and ${a14(SNAME14[b])} has ${y}.`);
}
/** "Which has more flat faces: a cylinder or a cone?" */
function whichMore14(_rnd: Rnd, level: Level, what: "flat faces" | "edges" | "vertices", a: SolidKind, b: SolidKind): Question {
  const i = what === "flat faces" ? 0 : what === "vertices" ? 1 : 2, x = VEF14[a][i], y = VEF14[b][i], [A, B] = [SNAME14[a], SNAME14[b]];
  const r = x === y ? "the same number" : x > y ? `the ${A}` : `the ${B}`, facts = `The ${A} has ${x} ${what} and the ${B} has ${y}.`;
  const opts = [`the ${A}`, `the ${B}`, "the same number", "neither has any"].filter((o) => o !== r);
  return make(level, `Which has more ${what}: ${a14(A)} or ${a14(B)}?`, r, opts.map((o) => [o, facts]), `${r}. ${facts}`);
}
/** "Which solid shape has the same number of faces as a cube?" */
function sameAs14(rnd: Rnd, level: Level): Question {
  const [a, b] = shuffled(rnd, ["cube", "box"] as SolidKind[]), what = pick(rnd, ["faces", "vertices", "edges"] as const), i = W3.indexOf(what), n = VEF14[a][i];
  return textQ(level, `Which solid shape has the same number of ${what} as ${a14(SNAME14[a])}?`, a14(SNAME14[b]), shuffled(rnd, ["pyramid", "cylinder", "cone", "sphere"] as SolidKind[]).map((s) => [a14(SNAME14[s]), `${a14(SNAME14[s]).replace(/^./, (c) => c.toUpperCase())} has ${VEF14[s][i]} ${what}${what === "faces" && (s === "cylinder" || s === "cone") ? " that are flat" : ""}, not ${n}.`]),
    `${a14(SNAME14[b])}. Both have ${n} ${what}.`);
}
/** A solid as a picture: upright, or turned (`t`). */
const solidPic14 = (s: SolidKind, c: number, turned = false): CountPic => (turned && (s === "cylinder" || s === "cone" || s === "box") ? { kind: "turned", t: s, c } : { kind: "solid", s, c });
export const SDESC14: Record<SolidKind, string> = { sphere: "no flat faces: it is round all over", cube: "6 flat faces, all squares", cone: "1 flat face, a circle, and a point", cylinder: "2 flat faces, both circles, and a curved side", box: "6 flat faces, some of them long rectangles", pyramid: "a square face at the bottom and 4 triangle faces meeting at a point" };
/** "Name this solid shape." (upright, or turned on its side or upside down). */
function nameT14(rnd: Rnd, level: Level, s: SolidKind, turned: boolean): Question {
  const ws = shuffled(rnd, (Object.keys(SNAME14) as SolidKind[]).filter((x) => x !== s && !(s === "cube" && x === "box") && !(s === "box" && x === "cube")));
  return textQ(level, "Name this solid shape.", SNAME14[s], ws.map((x) => [SNAME14[x], `It is not ${a14(SNAME14[x])}: it has ${SDESC14[s]}${turned ? ", even turned" : ""}.`]), `${SNAME14[s]}. It has ${SDESC14[s]}${turned ? "; turning it never changes that" : ""}.`, { pic: solidPic14(s, int(rnd, 0, 5), turned) });
}
const RID3: Record<SolidKind, string> = { cylinder: "2 flat faces that are circles, and I can roll", sphere: "no flat faces, and I roll every way", cone: "1 flat face, a circle, and a point", pyramid: "a square face at the bottom and 4 triangle faces", cube: "6 flat faces, and they are all squares", box: "6 flat faces, and some of them are long rectangles" };
/** "I have 2 flat faces that are circles, and I can roll. What solid shape am I?" */
function riddle3_14(rnd: Rnd, level: Level, s: SolidKind): Question {
  const ws = shuffled(rnd, (Object.keys(SNAME14) as SolidKind[]).filter((x) => x !== s && !(s === "cube" && x === "box") && !(s === "box" && x === "cube")));
  return textQ(level, `I have ${RID3[s]}. What solid shape am I?`, a14(SNAME14[s]), ws.map((x) => [a14(SNAME14[x]), `${a14(SNAME14[x]).replace(/^./, (c) => c.toUpperCase())} has ${SDESC14[x]}.`]), `${a14(SNAME14[s])}. It has ${SDESC14[s]}.`);
}
/** "Which of these is a cylinder?" (solids, some turned). */
function selSolid14(rnd: Rnd, level: Level, s: SolidKind, turned: boolean): Question {
  const cs = shuffled(rnd, [0, 1, 2, 3, 4, 5]), ws = shuffled(rnd, (Object.keys(SNAME14) as SolidKind[]).filter((x) => x !== s && !(s === "cube" && x === "box") && !(s === "box" && x === "cube"))).slice(0, 3);
  const opt = (x: SolidKind, i: number): Opt => ({ label: `the ${COL14[cs[i]]} shape`, pic: solidPic14(x, cs[i], turned && rnd() < 0.7), ok: x === s, why: x === s ? `It has ${SDESC14[s]}: ${a14(SNAME14[s])}, however it is turned.` : `It is ${a14(SNAME14[x])}: it has ${SDESC14[x]}.` });
  return pickOne(rnd, level, `Which of these is ${a14(SNAME14[s])}?`, [opt(s, 0), ...ws.map((x, i) => opt(x, i + 1))]);
}
/** Things from the real world and their solid shapes. */
const THING14: Partial<Record<ObjectKind, [string, SolidKind]>> = { ball: ["ball", "sphere"], orange: ["orange", "sphere"], die: ["dice", "cube"], gift: ["gift", "cube"], book: ["book", "box"], cereal: ["cereal box", "box"],
  can: ["can", "cylinder"], candle: ["candle", "cylinder"], drum: ["drum", "cylinder"], partyhat: ["party hat", "cone"], trafficcone: ["traffic cone", "cone"] };
const THINGS14 = Object.keys(THING14) as ObjectKind[];
const ROLL14 = (s: SolidKind) => s === "sphere" || s === "cylinder" || s === "cone", STACK14 = (s: SolidKind) => s === "cube" || s === "box" || s === "cylinder";
/** A shelf of 2 rows: `k` items that are `is`, the rest not. */
function shelf14(rnd: Rnd, pool: (SolidKind | ObjectKind)[], is: (x: SolidKind | ObjectKind) => boolean, cols: number, k: number): CountPic {
  const yes = pool.filter(is), no = pool.filter((x) => !is(x)), items = shuffled(rnd, [...Array.from({ length: k }, () => pick(rnd, yes)), ...Array.from({ length: 2 * cols - k }, () => pick(rnd, no))]);
  return { kind: "shelf", rows: [items.slice(0, cols), items.slice(cols)] as SceneItem[][] };
}
const shapeOf14 = (x: SolidKind | ObjectKind): SolidKind => (x in SNAME14 ? (x as SolidKind) : THING14[x as ObjectKind]![1]);
/** "How many cylinders are on the shelf?" / "How many things on the shelf can roll?" */
function cntShelf14(rnd: Rnd, level: Level, things: boolean, q: "shape" | "roll" | "stack", cols: number): Question {
  const pool: (SolidKind | ObjectKind)[] = things ? THINGS14 : (Object.keys(SNAME14) as SolidKind[]), s = pick(rnd, ["sphere", "cube", "cylinder", "cone", "box"] as SolidKind[]);
  const is = (x: SolidKind | ObjectKind) => (q === "roll" ? ROLL14(shapeOf14(x)) : q === "stack" ? STACK14(shapeOf14(x)) : shapeOf14(x) === s), k = int(rnd, 2, Math.min(5, 2 * cols - 2)), n = 2 * cols;
  const question = q === "roll" ? "How many things on the shelf can roll?" : q === "stack" ? "How many things on the shelf can be stacked?" : things ? `How many things on the shelf have the shape of ${a14(SNAME14[s])}?` : `How many ${pl14(SNAME14[s])} are on the shelf?`;
  const how = q === "roll" ? "Spheres, cylinders and cones roll." : q === "stack" ? "Cubes, rectangular prisms and cylinders can be stacked." : `Look for ${SDESC14[s]}.`;
  return numQ(level, question, k, [[n - k, `${n - k} are the other ${things ? "things" : "shapes"}. ${how}`], [k + 1, `Check each one again. ${how}`], [k - 1, `Check each one again. ${how}`], [n, `${n} counts everything on the shelf. ${how}`]],
    `${k}. ${how}`, { pic: shelf14(rnd, pool, is, cols, k) });
}
/** "Kai traces every flat face of a solid shape and gets 2 circles. Which solid shape is it?" */
const TRACED14: Partial<Record<SolidKind, string>> = { cylinder: "2 circles", cube: "6 squares", pyramid: "1 square and 4 triangles", cone: "1 circle", box: "6 rectangles, some long and thin" };
function traced14(rnd: Rnd, level: Level, s: SolidKind): Question {
  const N = pick(rnd, NAMES), ws = shuffled(rnd, (Object.keys(SNAME14) as SolidKind[]).filter((x) => x !== s && !(s === "cube" && x === "box") && !(s === "box" && x === "cube")));
  return textQ(level, `${N} traces every flat face of a solid shape and gets ${TRACED14[s]}. Which solid shape is it?`, a14(SNAME14[s]), ws.map((x) => [a14(SNAME14[x]), `${a14(SNAME14[x]).replace(/^./, (c) => c.toUpperCase())} has ${SDESC14[x]}.`]), `${a14(SNAME14[s])}. It has ${SDESC14[s]}.`);
}
/** "How many of the flat faces of a pyramid are triangles?" */
function faceKind14(_rnd: Rnd, level: Level, s: "pyramid" | "cube" | "cylinder"): Question {
  const [w, n, all] = s === "pyramid" ? ["triangles", 4, 5] : s === "cube" ? ["squares", 6, 6] : ["circles", 2, 2];
  return numQ(level, `How many of the flat faces of ${a14(s)} are ${w}?`, n, [...(all !== n ? [[all, `${all} counts every face; the one at the bottom is a square.`]] : []), [n - 1, `Think of the faces at the back too: ${a14(s)} has ${SDESC14[s]}.`], [n + 1, `${cap(a14(s))} has ${SDESC14[s]}.`], [n + 2, `${cap(a14(s))} has ${SDESC14[s]}.`], [1, `Think of the faces at the back too: ${a14(s)} has ${SDESC14[s]}.`]],
    `${n}. ${cap(a14(s))} has ${SDESC14[s]}.`);
}
/** "Which flat shape is a face of both a cube and a pyramid?" / "… of a pyramid but not of a cube?" */
function faceOf14(rnd: Rnd, level: Level, mode: "both" | "but not"): Question {
  const [q, r, ws] = mode === "both"
    ? pick(rnd, [["Which flat shape is a face of both a cube and a pyramid?", "a square", [["a triangle", "A cube has no triangle faces."], ["a circle", "Neither has a circle face."], ["a hexagon", "Neither has a hexagon face."]]],
      ["Which flat shape is a face of both a cylinder and a cone?", "a circle", [["a square", "A cylinder and a cone have no square faces."], ["a triangle", "A cone looks like a triangle from the side, but its only flat face is a circle."], ["a hexagon", "Neither has a hexagon face."]]]] as [string, string, string[][]][])
    : pick(rnd, [["Which flat shape is a face of a pyramid but not of a cube?", "a triangle", [["a square", "Both have square faces: the pyramid's bottom is a square."], ["a circle", "Neither has a circle face."], ["a hexagon", "Neither has a hexagon face."]]],
      ["Which flat shape is a face of a cylinder but not of a pyramid?", "a circle", [["a square", "The pyramid has a square face, and a cylinder has none."], ["a triangle", "Triangles are faces of the pyramid, not of the cylinder."], ["a hexagon", "Neither has a hexagon face."]]]] as [string, string, string[][]][]);
  return textQ(level, q, r, shuffled(rnd, ws), `${r}. ${q.includes("cylinder and a cone") ? "A cylinder has 2 circle faces and a cone has 1." : q.includes("cube and a pyramid") ? "A cube's faces are squares, and a pyramid stands on a square." : q.includes("pyramid but") ? "A pyramid has 4 triangle faces; a cube has only squares." : "A cylinder has 2 circle faces; a pyramid has a square and triangles."}`);
}
const EVERY3_14: Partial<Record<SolidKind, [string, string[][]]>> = {
  sphere: ["It has no flat faces and no vertices.", [["It is a ball that you can bounce.", "A marble or an orange is a sphere too: what makes a sphere is its shape."], ["It is exactly as big as an orange.", "A sphere can be any size."], ["It has 1 flat face and no vertices.", "A sphere has no flat face at all."], ["It is red and has no vertices.", "A sphere can be any color."]]],
  cube: ["It has 6 flat faces that are squares.", [["It has 6 flat faces with dots.", "Only a dice has dots: a cube is any shape with 6 square faces."], ["It is small enough to hold in a hand.", "A cube can be any size."], ["It has 6 rectangle faces, some long.", "A cube's faces are all squares, the same size."], ["It is blue and has 6 flat faces.", "A cube can be any color."]]],
  cylinder: ["It has 2 flat faces that are circles.", [["It stands up on one of its flat faces.", "A cylinder can lie on its side and is still a cylinder."], ["It is always taller than it is wide.", "A cylinder can be short and wide, like a coin."], ["It has 1 flat face that is a circle.", "A cylinder has 2 flat faces, one at each end."], ["It is green and has 2 flat faces.", "A cylinder can be any color."]]],
  cone: ["It has 1 flat face, a circle, and a point.", [["It has a point that is always at the top.", "Turned over, its point is at the bottom: it is still a cone."], ["It has a point and holds ice cream.", "A party hat and a traffic cone are cones too."], ["It has 2 flat faces, both of them circles.", "A cone has only 1 flat face."], ["It is orange and has 1 flat face.", "A cone can be any color."]]],
  box: ["It has 6 flat faces, 8 vertices and 12 edges.", [["It has 6 flat faces and is flat like a book.", "A rectangular prism can stand tall, like a cereal box."], ["It has 6 flat faces, all of the same size.", "Some faces of a rectangular prism are long, some short."], ["It has 5 flat faces, 8 vertices and 12 edges.", "A rectangular prism has 6 flat faces."], ["It is yellow and has 8 vertices and 12 edges.", "A rectangular prism can be any color."]]],
  pyramid: ["It has a square face and 4 triangle faces.", [["It has a point that is always at the top.", "Turned over, it is still a pyramid."], ["It is a tower, as big as a house.", "A pyramid can be any size."], ["It has a square face and 3 triangle faces.", "A pyramid has 5 flat faces: 4 triangles and a square."], ["It is pink and has 4 triangle faces.", "A pyramid can be any color."]]],
};
/** "Which is true about every cylinder?" */
function every3_14(rnd: Rnd, level: Level, s: SolidKind): Question {
  const [r, w] = EVERY3_14[s]!;
  return textQ(level, `Which is true about every ${SNAME14[s]}?`, r, shuffled(rnd, w), `${r} That is what makes a shape ${a14(SNAME14[s])}.`);
}
/** "Which solid shape can be stacked but cannot roll?" */
function rollStack14(rnd: Rnd, level: Level, mode: "stack" | "roll" | "neither"): Question {
  const q = mode === "stack" ? "Which solid shape can be stacked but cannot roll?" : mode === "roll" ? "Which solid shape can roll but cannot be stacked?" : "Which solid shape can neither roll nor be stacked?";
  const ok = (s: SolidKind) => (mode === "stack" ? STACK14(s) && !ROLL14(s) : mode === "roll" ? ROLL14(s) && !STACK14(s) : !ROLL14(s) && !STACK14(s));
  const r = pick(rnd, (Object.keys(SNAME14) as SolidKind[]).filter(ok)), say = (s: SolidKind) => `${a14(SNAME14[s]).replace(/^./, (c) => c.toUpperCase())} ${ROLL14(s) ? "can roll" : "cannot roll"} and ${STACK14(s) ? "can be stacked" : "cannot be stacked"}.`;
  return textQ(level, q, a14(SNAME14[r]), shuffled(rnd, (Object.keys(SNAME14) as SolidKind[]).filter((s) => !ok(s))).map((s) => [a14(SNAME14[s]), say(s)]), `${a14(SNAME14[r])}. ${say(r)}`);
}
const TDESC14: Partial<Record<SolidKind, string>> = { sphere: "no flat faces", cylinder: "2 flat faces that are circles", cube: "6 flat faces", box: "6 flat faces", cone: "1 flat face and a point" };
/** "Which thing has 2 flat faces that are circles?" */
function thingAttr14(rnd: Rnd, level: Level, s: "sphere" | "cylinder" | "box" | "cone"): Question {
  const has = (o: ObjectKind) => TDESC14[THING14[o]![1]] === TDESC14[s], ws = shuffled(rnd, THINGS14.filter((o) => !has(o)));
  const uniq = ws.filter((o, i) => ws.findIndex((x) => THING14[x]![1] === THING14[o]![1]) === i).slice(0, 3), r = pick(rnd, THINGS14.filter(has));
  const opt = (o: ObjectKind, ok: boolean): Opt => ({ label: `the ${THING14[o]![0]}`, pic: { kind: "object", o }, ok, why: `The ${THING14[o]![0]} is shaped like ${a14(SNAME14[THING14[o]![1]])}: ${SDESC14[THING14[o]![1]]}.` });
  return pickOne(rnd, level, `Which thing has ${TDESC14[s]}?`, [opt(r, true), ...uniq.map((o) => opt(o, false))]);
}
/** "Which thing has the same solid shape as a drum?" */
function thingSame14(rnd: Rnd, level: Level, s: SolidKind): Question {
  const [me, r] = shuffled(rnd, THINGS14.filter((o) => THING14[o]![1] === s)), ws = shuffled(rnd, THINGS14.filter((o) => THING14[o]![1] !== s));
  const uniq = ws.filter((o, i) => ws.findIndex((x) => THING14[x]![1] === THING14[o]![1]) === i).slice(0, 3), m = THING14[me]![0];
  const opt = (o: ObjectKind, ok: boolean): Opt => ({ label: `the ${THING14[o]![0]}`, pic: { kind: "object", o }, ok, why: ok ? `Both are shaped like ${a14(SNAME14[s])}.` : `The ${THING14[o]![0]} is shaped like ${a14(SNAME14[THING14[o]![1]])}; ${a14(m)} is shaped like ${a14(SNAME14[s])}.` });
  return pickOne(rnd, level, `Which thing has the same solid shape as ${a14(m)}?`, [opt(r, true), ...uniq.map((o) => opt(o, false))]);
}
/** "Kai needs a thing that can roll and can be stacked. Which thing?" */
function want14(rnd: Rnd, level: Level, mode: "both" | "stack" | "roll"): Question {
  const N = pick(rnd, NAMES), ok = (s: SolidKind) => (mode === "both" ? ROLL14(s) && STACK14(s) : mode === "stack" ? STACK14(s) && !ROLL14(s) : ROLL14(s) && !STACK14(s));
  const need = mode === "both" ? "can roll and can be stacked" : mode === "stack" ? "can be stacked but cannot roll" : "can roll but cannot be stacked";
  const ws = shuffled(rnd, THINGS14.filter((o) => !ok(THING14[o]![1]))), uniq = ws.filter((o, i) => ws.findIndex((x) => THING14[x]![1] === THING14[o]![1]) === i).slice(0, 3);
  const opt = (o: ObjectKind, yes: boolean): Opt => { const s = THING14[o]![1]; return { label: `the ${THING14[o]![0]}`, pic: { kind: "object", o }, ok: yes, why: `The ${THING14[o]![0]} is shaped like ${a14(SNAME14[s])}: it ${ROLL14(s) ? "can roll" : "cannot roll"} and ${STACK14(s) ? "can be stacked" : "cannot be stacked"}.` }; };
  return pickOne(rnd, level, `${N} needs a thing that ${need}. Which thing?`, [opt(pick(rnd, THINGS14.filter((o) => ok(THING14[o]![1]))), true), ...uniq.map((o) => opt(o, false))]);
}
/** "How many flat faces do the book and the can have in all?" (the things on a shelf). */
function facesThings14(rnd: Rnd, level: Level, k: 2 | 3): Question {
  const os = shuffled(rnd, THINGS14).filter((o, i, a) => a.findIndex((x) => THING14[x]![1] === THING14[o]![1]) === i).slice(0, k), f = os.map((o) => VEF14[THING14[o]![1]][0]), t = f.reduce((a, b) => a + b, 0);
  const said = os.map((o) => `the ${THING14[o]![0]}`), list = said.length === 2 ? said.join(" and ") : `${said.slice(0, -1).join(", ")} and ${said[said.length - 1]}`, why = os.map((o, i) => `the ${THING14[o]![0]} ${f[i]}`).join(", ");
  return numQ(level, `How many flat faces do ${list} have in all?`, t, [[t + 1, `Count each thing's flat faces: ${why}.`], [t - 1, `Count each thing's flat faces: ${why}.`], [t + 2, `Count each thing's flat faces: ${why}.`], [f[0], `${f[0]} is only ${said[0]}; add the others.`]],
    `${t}. Flat faces: ${why}.`, { pic: { kind: "shelf", rows: [os as SceneItem[]] } });
}
/** "This shape is made of a cylinder and one more solid shape. Which one?" */
const STACKS14: SolidKind[][] = [["cylinder", "cone"], ["cube", "pyramid"], ["box", "cylinder"], ["cylinder", "sphere"], ["box", "cube"], ["cube", "cone"], ["box", "cube", "pyramid"], ["cube", "cylinder", "cone"], ["box", "cylinder", "sphere"], ["cylinder", "cube", "pyramid"]];
function other14(rnd: Rnd, level: Level, n: 2 | 3): Question {
  const items = pick(rnd, STACKS14.filter((s) => s.length === n)), i = int(rnd, 0, n - 1), known = items.filter((_, j) => j !== i).map((s) => a14(SNAME14[s])), r = SNAME14[items[i]];
  const ws = shuffled(rnd, (Object.keys(SNAME14) as SolidKind[]).filter((s) => !items.includes(s) && !(items[i] === "cube" && s === "box") && !(items[i] === "box" && s === "cube")));
  return textQ(level, `This shape is made of ${known.join(" and ")}${n === 3 ? "," : ""} and one more solid shape. Which one?`, a14(r), [...ws.map((s) => [a14(SNAME14[s]), `There is no ${SNAME14[s]} in it: look for the shape with ${SDESC14[items[i]]}.`]), ...items.filter((s) => s !== items[i]).map((s) => [a14(SNAME14[s]), `The ${SNAME14[s]} is already named: look for the other shape, with ${SDESC14[items[i]]}.`])], `${a14(r)}. It has ${SDESC14[items[i]]}.`, { pic: { kind: "stack", items } });
}
/** "How many solid shapes make this tower?" */
function cntStack14(rnd: Rnd, level: Level, n: number): Question {
  const items = Array.from({ length: n }, (_, j) => (j === n - 1 ? pick(rnd, ["cone", "pyramid", "sphere", "cube"] as SolidKind[]) : pick(rnd, ["cube", "box", "cylinder"] as SolidKind[])));
  return numQ(level, "How many solid shapes make this tower?", n, [[n + 1, "Count each solid shape once, from the bottom up."], [n - 1, "Count each solid shape once, from the bottom up."], [n + 2, "Count each solid shape once, from the bottom up."]], `${n}. From the bottom up: ${items.map((s) => SNAME14[s]).join(", ")}.`, { pic: { kind: "stack", items } });
}
/** "What solid shape do these 2 cubes make together?" */
function sideBy14(rnd: Rnd, level: Level): Question {
  const n = int(rnd, 2, 3);
  return textQ(level, `What solid shape do these ${n} cubes make together?`, "a rectangular prism", shuffled(rnd, [["a cube", `Side by side they are ${n} times as long as they are tall: not a cube.`], ["a pyramid", "There is no point at the top: its faces are rectangles and squares."], ["a cylinder", "There are no circle faces and nothing curved."], ["a cone", "There is no point and no circle face."]]),
    `a rectangular prism. Together they have 6 flat faces, some long rectangles.`, { pic: { kind: "stack", items: Array.from({ length: n }, () => "cube" as SolidKind), side: true } });
}
/** Small cubes built into a rectangular prism: x across, y back, z up. */
const BUILD14: [number, number, number][][] = [[[0, 0, 0], [1, 0, 0], [0, 0, 1], [1, 0, 1]], [[0, 0, 0], [1, 0, 0], [2, 0, 0], [0, 1, 0], [1, 1, 0], [2, 1, 0]], [[0, 0, 0], [1, 0, 0], [2, 0, 0], [0, 0, 1], [1, 0, 1], [2, 0, 1]],
  [[0, 0, 0], [1, 0, 0], [0, 1, 0], [1, 1, 0]], [[0, 0, 0], [1, 0, 0], [2, 0, 0], [3, 0, 0], [0, 1, 0], [1, 1, 0], [2, 1, 0], [3, 1, 0]]];
const BIG14: [number, number, number][] = [0, 1].flatMap((x) => [0, 1].flatMap((y) => [0, 1].map((z) => [x, y, z] as [number, number, number])));
/** "How many small cubes make this rectangular prism?" (`hidden`: the big cube of 8, one at the back out of sight). */
function buildCnt14(rnd: Rnd, level: Level, hidden: boolean): Question {
  const cells = hidden ? BIG14 : pick(rnd, BUILD14), n = cells.length, why = "Count row by row, and the cubes at the back too.";
  return numQ(level, hidden ? "How many small cubes make this big cube? One is hidden at the back." : "How many small cubes make this rectangular prism?", n, [...(hidden ? [[7, "7 are the cubes you can see; one more is hidden at the back, under the top."]] : []), [n + 1, why], [n - 1, why], [n + 2, why]],
    `${n}. ${hidden ? "2 rows of 2 at the bottom and 2 rows of 2 on top." : "Count each row: every cube once."}`, { pic: { kind: "build", cells } });
}
/** "Kai puts 2 shapes like this one together. How many small cubes are there in all?" */
function buildDouble14(rnd: Rnd, level: Level): Question {
  const cells = pick(rnd, BUILD14.filter((c) => c.length <= 6)), n = cells.length, N = pick(rnd, NAMES);
  return numQ(level, `${N} puts 2 shapes like this one together. How many small cubes are there in all?`, 2 * n, [[n, `${n} is one shape; there are 2 of them.`], [2 * n + 1, `Each shape has ${n} cubes: add ${n} and ${n}.`], [2 * n - 1, `Each shape has ${n} cubes: add ${n} and ${n}.`], [n + 2, `Each shape has ${n} cubes: add ${n} and ${n}.`]],
    `${2 * n}. Each shape has ${n} small cubes, and there are 2 shapes.`, { pic: { kind: "build", cells } });
}
/** "Kai builds 2 towers of 4 cubes each and puts them side by side. How many cubes are in the new shape?" */
function towers14(rnd: Rnd, level: Level, k: number, lo: number, hi: number): Question {
  const n = int(rnd, lo, hi), N = pick(rnd, NAMES), t = k * n;
  return numQ(level, `${N} builds ${k} towers of ${n} cubes each and puts them side by side. How many cubes are in the new shape?`, t, [[n, `${n} is one tower; there are ${k}.`], [k + n, `Each tower has ${n} cubes: add ${n} for each of the ${k} towers.`], [t + 1, `Add ${n} for each tower.`], [t - 1, `Add ${n} for each tower.`]],
    `${t}. ${Array.from({ length: k }, () => n).join(" and ")}: ${t} cubes.`.replace(/^(\d+)\. (\d+) and/, "$1. $2 and"));
}
/** "How many flat faces do the solid shapes of this tower have in all?" */
function facesTower14(rnd: Rnd, level: Level, n: 2 | 3): Question {
  const items = pick(rnd, STACKS14.filter((s) => s.length === n)), f = items.map((s) => VEF14[s][0]), t = f.reduce((a, b) => a + b, 0), why = items.map((s, i) => `${a14(SNAME14[s])} ${f[i]}`).join(", ");
  return numQ(level, "How many flat faces do the solid shapes of this tower have in all?", t, [[t + 1, `Add the flat faces of each shape: ${why}.`], [t - 1, `Add the flat faces of each shape: ${why}.`], [n, `${n} is the number of shapes; add their flat faces.`], [t + 2, `Add the flat faces of each shape: ${why}.`]],
    `${t}. ${why}.`.replace(/^(\d+)\. a/, "$1. A"), { pic: { kind: "stack", items } });
}
/** Venn diagrams: two rings, each thing where it belongs. */
type Ring14 = { label: string; has: (p: Pt14[]) => boolean };
const RINGS14: Record<string, Ring14> = { "4 sides": { label: "4 sides", has: (p) => sides14(p) === 4 }, "3 sides": { label: "3 sides", has: (p) => sides14(p) === 3 },
  "equal sides": { label: "equal sides", has: equal14 }, "a square corner": { label: "a square corner", has: (p) => sq14(p) > 0 } };
const PAIRS14: [string, string][] = [["4 sides", "a square corner"], ["3 sides", "a square corner"], ["equal sides", "a square corner"]];
function venn14(rnd: Rnd, level: Level, solids: boolean, ask: "both" | "label" | "only" | "outside"): Question {
  const [ln, rn] = solids ? ["can roll", "can stack"] : pick(rnd, PAIRS14), maxs: Record<string, number> = { L: 3, B: 2, R: 3, O: 4 };
  const n: Record<string, number> = { L: int(rnd, 1, 3), B: int(rnd, 1, 2), R: int(rnd, 1, 3), O: ask === "outside" ? int(rnd, 1, 4) : int(rnd, 0, 2) };
  const items: VennItem[] = [], cs = () => int(rnd, 0, 5);
  for (const w of ["L", "B", "R", "O"] as const) {
    const inL = w === "L" || w === "B", inR = w === "R" || w === "B";
    if (solids) { const pool = (Object.keys(SNAME14) as SolidKind[]).filter((s) => ROLL14(s) === inL && STACK14(s) === inR); for (let i = 0; i < Math.min(n[w], maxs[w]); i++) items.push({ s: pick(rnd, pool), c: cs(), where: w }); }
    else { const pool = CONVEX14.filter((p) => RINGS14[ln].has(p) === inL && RINGS14[rn].has(p) === inR); for (const p of some14(rnd, pool, Math.min(n[w], pool.length))) { const c = cs(); items.push({ shape: { pts: p, c }, c, where: w }); } }
  }
  const c = (w: string) => items.filter((x) => x.where === w).length, L = c("L"), B = c("B"), R = c("R"), O = c("O"), all = items.length;
  const pic: CountPic = { kind: "venn2", left: ln, right: rn, items }, lab = pick(rnd, [ln, rn]), inLab = lab === ln ? L + B : R + B;
  const labQ = solids ? `How many shapes ${lab}?` : `How many shapes have ${lab}?`;
  if (ask === "both") return numQ(level, "How many shapes are in both rings?", B, [[L + B, `${L + B} is the whole left ring; only the middle part is in both.`], [R + B, `${R + B} is the whole right ring; only the middle part is in both.`], [B + 1, "Count only the shapes where the rings cross."], [L + R, "Those are in one ring only; count the middle part."], [B + 2, "Count only the shapes where the rings cross."], [B - 1, "Count only the shapes where the rings cross."]], `${B}. ${B} ${B === 1 ? "shape is" : "shapes are"} in the middle, where the rings cross.`, { pic });
  if (ask === "label") return numQ(level, labQ, inLab, [[lab === ln ? L : R, `The shapes in the middle are in this ring too: count them as well.`], [all, `${all} counts every shape; some are not in this ring.`], [inLab + 1, "Count every shape inside this ring, the middle part too."], [B, "That is only the middle part; count the whole ring."], [inLab - 1, "Count every shape inside this ring, the middle part too."], [inLab + 2, "Count every shape inside this ring, the middle part too."]], `${inLab}. All the shapes inside the "${lab}" ring, the middle part too.`, { pic });
  if (ask === "only") return numQ(level, "How many shapes are in only one ring?", L + R, [[L + R + B, "The shapes in the middle are in both rings: leave them out."], [L, `${L} is only the left ring; add the right one.`], [R, `${R} is only the right ring; add the left one.`], [L + R + 1, "Count the shapes in one ring only, left and right, not the middle."], [L + R - 1, "Count the shapes in one ring only, left and right, not the middle."], [L + R + 2, "Count the shapes in one ring only, left and right, not the middle."], [B, "Those are in both rings; count the ones in one ring only."]], `${L + R}. ${L} only in the left ring and ${R} only in the right ring.`, { pic });
  return numQ(level, "How many shapes are outside both rings?", O, [[O + 1, "Count only the shapes that are in no ring."], [O - 1, "Count only the shapes that are in no ring."], [all - O, `${all - O} are the shapes inside the rings.`], [B, "Those are in both rings; count the ones in no ring."], [O + 2, "Count only the shapes that are in no ring."]], `${O}. They fit neither ring.`, { pic });
}

const T14 = {
  attributes: (rnd: Rnd): Question[] => [every14(rnd, "easy", "triangle"), same14(rnd, "easy", pick(rnd, ["triangle", "square"])), every14(rnd, "medium", pick(rnd, ["square", "rectangle"])), same14(rnd, "medium", pick(rnd, ["rectangle", "pentagon"])),
    every14(rnd, "hard", "hexagon"), same14(rnd, "hard", pick(rnd, ["hexagon", "octagon"]))],
  compare: (rnd: Rnd): Question[] => [both14(rnd, "easy", PS14([3, 4]).filter(convex14), "sides"), moreSV14(rnd, "easy", PS14([3]), PS14([4, 5]), "sides"), only14(rnd, "medium", PS14([3, 4, 5]), pick(rnd, ["sides", "vertices"] as const)),
    moreSV14(rnd, "medium", PS14([3, 4]), PS14([6]), "vertices"), both14(rnd, "hard", SH14, "vertices"), moreSV14(rnd, "hard", PS14([3, 4]), PS14([7, 8]), "sides")],
  count: (rnd: Rnd): Question[] => [cnt14(rnd, "easy", [3, 4], "sides"), cnt14(rnd, "easy", [4, 5], "vertices"), pickN14(rnd, "medium", pick(rnd, [5, 6]), "vertices"), cnt14(rnd, "medium", [6, 7], "sides"), total14(rnd, "hard", [6, 7, 8]), pickN14(rnd, "hard", pick(rnd, [7, 8]), "sides")],
  open: (rnd: Rnd): Question[] => [pickOC14(rnd, "easy", "closed"), pickOC14(rnd, "easy", "open"), cntOC14(rnd, "medium", int(rnd, 5, 6), "closed"), whyOpen14(rnd, "medium"), cntOC14(rnd, "hard", int(rnd, 7, 8), "open"), join14(rnd, "hard")],
  sort: (rnd: Rnd): Question[] => [belong14(rnd, "easy", pick(rnd, ["3 sides", "4 sides"])), rule14(rnd, "easy", ["3 sides", "4 sides"]), belong14(rnd, "medium", pick(rnd, ["5 sides", "6 sides", "equal sides"])), rule14(rnd, "medium", ["4 sides", "5 sides", "6 sides", "equal sides"]), odd14(rnd, "hard"), odd14(rnd, "hard")],
  sqCorners: (rnd: Rnd): Question[] => [cntSq14(rnd, "easy", [0, 1, 4]), exactSq14(rnd, "easy", 1), cntSq14(rnd, "medium", [2, 3]), exactSq14(rnd, "medium", pick(rnd, [2, 3])), sumSq14(rnd, "hard"), noSq14(rnd, "hard")],
  equal: (rnd: Rnd): Question[] => [eqPick14(rnd, "easy"), riddleSq14(rnd, "easy"), eqRed14(rnd, "medium", [3, 4]), riddleRect14(rnd, "medium"), eqRed14(rnd, "hard", [6, 8]), twoTwoQ14(rnd, "hard")],
  explain: (rnd: Rnd): Question[] => [whyIs14(rnd, "easy", "triangle"), whyNot14(rnd, "easy", "open"), whyIs14(rnd, "medium", pick(rnd, ["pentagon", "hexagon"])), whyNot14(rnd, "medium", "unequal"), whyNot14(rnd, "hard", "count"), whyIs14(rnd, "hard", "octagon")],
  select: (rnd: Rnd): Question[] => [selName14(rnd, "easy", "triangle"), cntName14(rnd, "easy", "triangle", 5), selName14(rnd, "medium", "hexagon"), cntName14(rnd, "medium", "hexagon", 6), selName14(rnd, "hard", pick(rnd, ["pentagon", "octagon"])), cntName14(rnd, "hard", "pentagon", 8)],
  squares: (rnd: Rnd): Question[] => [everySq14(rnd, "easy"), selSq14(rnd, "easy", false), cntName14(rnd, "medium", "square", 6), selRect14(rnd, "medium"), cntName14(rnd, "hard", "rectangle", 8), selSq14(rnd, "hard", true)],
  name: (rnd: Rnd): Question[] => [riddle14(rnd, "easy"), drawPick14(rnd, "easy", [3, 4]), strawsBoth14(rnd, "medium"), riddle14(rnd, "medium"), drawPick14(rnd, "hard", [5, 6]), strawsLeft14(rnd, "hard")],
  compose: (rnd: Rnd): Question[] => [cntPieces14(rnd, "easy", pick(rnd, ["sq4sq", "rect3sq", "rh2tri", "rect2sq"])), whichPieces14(rnd, "easy", pick(rnd, ["sq2tri", "rect2sq", "circ2half", "rh2tri"])), gap14(rnd, "medium", pick(rnd, ["sq4tri", "trap3", "trapSqTri", "rect3sq", "sq2rect"])),
    cntPieces14(rnd, "medium", pick(rnd, ["trap3tri", "bigTri4", "sq4tri", "trap3"])), whichPieces14(rnd, "hard", pick(rnd, ["hex3rh", "hex2trap", "circ4q", "bigTri4"])), gap14(rnd, "hard", pick(rnd, ["hexTRT", "trapRhTri", "circ4q", "hex3rh"]))],
  composeWhich: (rnd: Rnd): Question[] => [canMake14(rnd, "easy", pick(rnd, ["circ2half", "rect2sq"])), whichMake14(rnd, "easy", "rhombus"), canMake14(rnd, "medium", pick(rnd, ["trap3tri", "sq2rect", "half2q", "tri2tri"])), whichMake14(rnd, "medium", "trapezoid"),
    canMake14(rnd, "hard", pick(rnd, ["hex6tri", "hex2trap", "circ4q", "sq4tri"])), whichMake14(rnd, "hard", "hexagon")],
  composeNew: (rnd: Rnd): Question[] => [twoStep14(rnd, "easy", "sq2rect"), circles14(rnd, "easy", 2), twoStep14(rnd, "medium", pick(rnd, ["hex2trap", "hex3rh"])), gap14(rnd, "medium", "hex6tri"), twoStep14(rnd, "hard", pick(rnd, ["rect2bigsq", "hexTRT", "trapRhTri"])), circles14(rnd, "hard", 4)],
  vef: (rnd: Rnd): Question[] => [cntVEF14(rnd, "easy", pick(rnd, ["box", "pyramid"] as SolidKind[]), "faces"), cntVEF14(rnd, "easy", pick(rnd, ["box", "pyramid", "cube"] as SolidKind[]), "vertices"), cntVEF14(rnd, "medium", pick(rnd, ["box", "pyramid"] as SolidKind[]), "edges"),
    sumFV14(rnd, "medium", pick(rnd, ["cube", "box", "pyramid"] as SolidKind[])), sumTwo14(rnd, "hard", "flat faces", ["cube", "box", "pyramid", "cylinder", "cone"]), sumTwo14(rnd, "hard", pick(rnd, ["edges", "vertices"] as const), ["cube", "box", "pyramid"])],
  vefCompare: (rnd: Rnd): Question[] => [whichMore14(rnd, "easy", "flat faces", ...(pick(rnd, [["cylinder", "cone"], ["cone", "cylinder"], ["cube", "box"], ["cube", "cylinder"]]) as [SolidKind, SolidKind])), sameAs14(rnd, "easy"),
    moreVEF14(rnd, "medium", "vertices", pick(rnd, ["cube", "box"] as SolidKind[]), "pyramid"), whichMore14(rnd, "medium", "edges", ...(shuffled(rnd, ["pyramid", pick(rnd, ["cube", "box"])]) as [SolidKind, SolidKind])),
    moreVEF14(rnd, "hard", "flat faces", pick(rnd, ["cube", "box", "pyramid"] as SolidKind[]), pick(rnd, ["cylinder", "cone"] as SolidKind[])), moreVEF14(rnd, "hard", pick(rnd, ["edges", "vertices"] as const), pick(rnd, ["cube", "box"] as SolidKind[]), "pyramid", true)],
  name3: (rnd: Rnd): Question[] => [nameT14(rnd, "easy", pick(rnd, ["box", "pyramid"] as SolidKind[]), false), riddle3_14(rnd, "easy", pick(rnd, ["cylinder", "sphere"] as SolidKind[])), nameT14(rnd, "medium", pick(rnd, ["cylinder", "cone"] as SolidKind[]), true),
    riddle3_14(rnd, "medium", pick(rnd, ["cone", "pyramid"] as SolidKind[])), nameT14(rnd, "hard", "box", true), riddle3_14(rnd, "hard", pick(rnd, ["cube", "box"] as SolidKind[]))],
  select3: (rnd: Rnd): Question[] => [selSolid14(rnd, "easy", pick(rnd, ["cube", "cylinder"] as SolidKind[]), false), cntShelf14(rnd, "easy", false, "shape", 3), selSolid14(rnd, "medium", pick(rnd, ["cylinder", "cone"] as SolidKind[]), true),
    cntShelf14(rnd, "medium", false, "shape", 4), selSolid14(rnd, "hard", "box", true), cntShelf14(rnd, "hard", true, "shape", 4)],
  faces3: (rnd: Rnd): Question[] => [traced14(rnd, "easy", pick(rnd, ["cylinder", "cube"] as SolidKind[])), faceKind14(rnd, "easy", pick(rnd, ["cube", "cylinder"] as const)), faceOf14(rnd, "medium", "both"), traced14(rnd, "medium", pick(rnd, ["cone", "pyramid"] as SolidKind[])),
    faceOf14(rnd, "hard", "but not"), pick(rnd, [() => traced14(rnd, "hard", "box"), () => faceKind14(rnd, "hard", "pyramid")])()],
  attr3: (rnd: Rnd): Question[] => [every3_14(rnd, "easy", pick(rnd, ["sphere", "cube"] as SolidKind[])), rollStack14(rnd, "easy", "stack"), every3_14(rnd, "medium", pick(rnd, ["cylinder", "cone"] as SolidKind[])), rollStack14(rnd, "medium", "roll"),
    every3_14(rnd, "hard", pick(rnd, ["box", "pyramid"] as SolidKind[])), rollStack14(rnd, "hard", "neither")],
  world3: (rnd: Rnd): Question[] => [thingAttr14(rnd, "easy", pick(rnd, ["sphere", "cylinder"] as const)), thingSame14(rnd, "easy", pick(rnd, ["cylinder", "sphere"] as SolidKind[])), thingAttr14(rnd, "medium", "box"), thingSame14(rnd, "medium", pick(rnd, ["box", "cone"] as SolidKind[])),
    thingAttr14(rnd, "hard", "cone"), cntShelf14(rnd, "hard", true, "roll", 4)],
  compose3: (rnd: Rnd): Question[] => [other14(rnd, "easy", 2), cntStack14(rnd, "easy", int(rnd, 2, 3)), sideBy14(rnd, "medium"), buildCnt14(rnd, "medium", false), other14(rnd, "hard", 3), buildCnt14(rnd, "hard", true)],
  bigger3: (rnd: Rnd): Question[] => [towers14(rnd, "easy", 2, 2, 3), buildDouble14(rnd, "easy"), facesTower14(rnd, "medium", 2), towers14(rnd, "medium", 2, 4, 6), facesTower14(rnd, "hard", 3), towers14(rnd, "hard", 3, 3, 5)],
  venn: (rnd: Rnd): Question[] => [venn14(rnd, "easy", false, "both"), venn14(rnd, "easy", false, "label"), venn14(rnd, "medium", false, "only"), venn14(rnd, "medium", false, "outside"), venn14(rnd, "hard", true, "label"), venn14(rnd, "hard", true, "only")],
  world3b: (rnd: Rnd): Question[] => [want14(rnd, "easy", "both"), cntShelf14(rnd, "easy", true, "roll", 3), facesThings14(rnd, "medium", 2), want14(rnd, "medium", pick(rnd, ["stack", "roll"] as const)), cntShelf14(rnd, "hard", true, "stack", 4), facesThings14(rnd, "hard", 3)],
};

const DEF14: IntroPart = { heading: "What makes a shape", text: "A shape is named by its sides and corners: a triangle has 3 straight sides, a pentagon 5, a hexagon 6, an octagon 8. A square has 4 equal sides and 4 square corners; a rectangle has 4 sides and 4 square corners. Color, size and turning never change a shape." };
const DOTS14: IntroPart = { heading: "Dot paper", text: "The shapes are drawn on dots. A side goes from one corner to the next; a vertex is a corner where two sides meet. A closed shape has as many vertices as sides. Count each one once: mark where you start." };
const SQC14: IntroPart = { heading: "Square corners", text: "A square corner fits the corner of a page exactly. Some corners are wider, some narrower: they are not square corners. A corner pushed inward does not count." };
const PIECE14: IntroPart = { heading: "Pieces", text: "Small shapes put together make a bigger shape. Look at its outside edge to name it. Pattern blocks all have sides of the same length: 2 triangles make a rhombus (a diamond), 3 triangles a trapezoid, 6 triangles a hexagon." };
const SOL14: IntroPart = { heading: "Solid shapes", text: "A cube has 6 square faces. A rectangular prism, like a book or a cereal box, has 6 faces, some long rectangles. A pyramid has a square face and 4 triangle faces. A cylinder has 2 circle faces, a cone 1 circle face and a point, a sphere no flat face." };
const VEF14I: IntroPart = { heading: "Faces, edges, vertices", text: "A face is a flat side. An edge is where two faces meet. A vertex is a corner where edges meet. A cube and a rectangular prism have 6 faces, 12 edges and 8 vertices; a pyramid 5 faces, 8 edges and 5 vertices. Some are at the back: count them too." };
const RS14: IntroPart = { heading: "Roll and stack", text: "A shape with a curved side can roll: a sphere, a cylinder, a cone. A shape with flat faces top and bottom can be stacked: a cube, a rectangular prism, a cylinder. A pyramid does neither." };
const I14 = {
  attributes: [DEF14, { heading: "Every one, or only some", text: "What is true about every triangle is what makes it a triangle: 3 straight sides and 3 vertices. Some triangles have a square corner or equal sides, but not all of them. Turned, flipped, painted or made bigger, a shape keeps its name." }, ex("A stop sign turned upside down still has 8 sides: it is still **an octagon**.")],
  compare: [DOTS14, { heading: "Alike and different", text: "To compare two shapes, count the sides or vertices of each and check whether all the sides are the same length (equal sides). Both have it when it is true for each one; only one has it when the other does not. How many more: take the smaller number away from the bigger." }, ex("A stop sign has 8 sides and a yield sign 3: the stop sign has **5** more.")],
  count: [DOTS14, { heading: "Odd shapes", text: "A shape can be long, thin, turned, or have a corner pushed in: count it all the same. Sides and vertices in all: add the two numbers, which are the same." }, ex("A star has 10 sides and 10 vertices: **20** in all.")],
  open: [{ heading: "Open and closed", text: "A closed shape has no gap: its lines meet all the way around. An open shape has a gap: two ends do not meet. A triangle, a square or any named shape is always closed. Joining the two ends with a straight line closes the shape; if that line goes on straight from a side, it makes that side longer, not a new side." }, ex("A fence with the gate open is **open**; with the gate shut it is closed.")],
  sort: [DOTS14, { heading: "Sorting rules", text: "A sorting rule says what every shape of a group has: 3 sides, 4 sides, 5 sides, 6 sides, or equal sides (all its sides the same length). To find the shape that does not belong, find what the other three share." }, ex("A ball, an orange and a marble are round; a book **does not belong**.")],
  sqCorners: [SQC14, DOTS14, ex("A sheet of paper has **4** square corners; a slice of pizza has none.")],
  equal: [{ heading: "Equal sides", text: "Sides are equal when they are the same length. On dot paper, count the spaces between the dots along each side; a slanted side is compared with other slanted sides. A unit is one space. A square: 4 equal sides and 4 square corners. A rectangle: 4 square corners, its sides 2 long and 2 short (or all equal: a square). A diamond: 4 equal sides, no square corner." }, ex("A door is a long rectangle: **2 long sides and 2 short sides**.")],
  explain: [DEF14, { heading: "A good reason", text: "To explain a shape's name, say what makes it: the number of sides, closed, equal sides, square corners. Color, size or turning is never a reason. A shape is not a square when it is open, has another number of sides, or its sides are not equal." }, ex("This is a triangle **because it is closed with 3 straight sides**, not because it is red.")],
  select: [DEF14, { heading: "Odd-looking shapes", text: "A hexagon does not have to look like a honeycomb cell: any closed shape with 6 straight sides is a hexagon, even long or with a corner pushed in. An open shape is not a triangle or any named shape." }, ex("A nut with 6 sides and a long 6-sided sign are both **hexagons**.")],
  squares: [{ heading: "Squares are rectangles", text: "A rectangle has 4 sides and 4 square corners. A square has that too, and its 4 sides are equal: every square is a rectangle, but only some rectangles are squares. A square standing on a corner is still a square; a diamond is not, its corners are not square corners." }, ex("A chess board is a square, so it is **a rectangle too**.")],
  name: [DEF14, { heading: "Riddles and straws", text: "A riddle tells what a shape has: find the shape that has all of it. A triangle has 3 sides, so a shape with 1 more side has 4. Each straw makes one side: count the sides of each shape to know the straws." }, ex("A shape with twice as many sides as a triangle has 6: **a hexagon**.")],
  compose: [PIECE14, { heading: "A gap", text: "When a piece is missing, look at the gap: its sides and corners tell which piece fills it. A half circle has a curved side and a straight side; a quarter circle a curved side and a square corner." }, ex("Two slices of toast cut corner to corner are **2 triangles**.")],
  composeWhich: [PIECE14, { heading: "Which shape can you make", text: "Fit the pieces together in your mind. 2 squares side by side make a rectangle, 2 half circles a circle, 4 quarter circles a circle, 2 trapezoids a hexagon. Pattern blocks fit when they cover the same number of small triangles: a rhombus covers 2, a trapezoid 3, a hexagon 6." }, ex("Two triangle sandwiches put back together make **a square** sandwich.")],
  composeNew: [PIECE14, { heading: "Pieces made of pieces", text: "A shape made of pieces can be made again from smaller pieces: add the small pieces of each part. 2 half circles make a circle, so each circle needs 2; 4 quarter circles make a circle, so each needs 4." }, ex("2 pizzas cut in 4 slices each: **8** slices.")],
  vef: [SOL14, VEF14I, ex("A shoe box has 6 faces and 8 vertices: **14** in all.")],
  vefCompare: [VEF14I, { heading: "Comparing", text: "A cylinder has 2 flat faces and a cone 1; a sphere has none. To find how many more, take the smaller number from the bigger. A cube and a rectangular prism have the same numbers." }, ex("A dice has 6 faces and a can 2 flat faces: the dice has **4** more.")],
  name3: [SOL14, { heading: "Turned", text: "A cylinder lying on its side is still a cylinder; a cone with its point down is still a cone; a rectangular prism standing on its end is still a rectangular prism. Name a solid by its faces, not by how it stands." }, ex("An ice cream cone has its point down, and it is still **a cone**.")],
  select3: [SOL14, { heading: "Find them all", text: "Look at each solid's faces: two circles is a cylinder, one circle and a point is a cone, all squares is a cube. Turned or of another color, it is the same shape. Things around us have these shapes too." }, ex("A can lying down is **a cylinder**.")],
  faces3: [SOL14, { heading: "Tracing faces", text: "Trace each flat face of a solid on paper: a cube gives 6 squares, a cylinder 2 circles, a cone 1 circle, a pyramid 1 square and 4 triangles, a rectangular prism 6 rectangles." }, ex("A tent shaped like a pyramid traced gives **1 square and 4 triangles**.")],
  attr3: [SOL14, RS14, { heading: "Every one", text: "What is true of every cylinder is what makes it one: 2 circle faces. Its color, size or how it stands can change." }],
  world3: [SOL14, { heading: "Things around us", text: "A ball and an orange are spheres; a dice and a gift box are cubes; a book and a cereal box are rectangular prisms; a can, a candle and a drum are cylinders; a party hat and a traffic cone are cones." }, RS14],
  compose3: [SOL14, { heading: "Building with solids", text: "Solid shapes put together make new shapes: a cone on a cylinder makes a rocket, a pyramid on a cube a house. Cubes side by side make a rectangular prism. Count the small cubes row by row; a cube hidden at the back counts too." }, ex("A snowman is 2 spheres, one on the other: **2** solid shapes.")],
  bigger3: [SOL14, { heading: "Bigger shapes", text: "Towers of cubes put side by side make a bigger rectangular prism: add the cubes of each tower. Two shapes alike have twice the cubes. The flat faces of a tower: add the flat faces of each shape." }, ex("3 towers of 2 cubes: 2, 4, 6, so **6** cubes.")],
  venn: [{ heading: "Two rings", text: "Each ring holds the shapes that have its label. Where the rings cross, the shapes have both. A shape in no ring has neither. The shapes with a label are all inside its ring, the middle part too; only one ring leaves out the middle." }, SQC14, RS14],
  world3b: [{ heading: "Things around us", text: "A ball and an orange are spheres; a dice and a gift box are cubes; a book and a cereal box are rectangular prisms; a can, a candle and a drum are cylinders; a party hat and a traffic cone are cones." }, RS14, { heading: "Flat faces", text: "A cube or a rectangular prism has 6 flat faces, a cylinder 2, a cone 1, a sphere none: add them for several things." }],
};

/** The chapters of Topic 14, in course order. */
export const CHAPTERS: GkChapter[] = [
  C("14.1.1", I14.attributes, T14.attributes),
  C("14.1.2", I14.compare, T14.compare),
  C("14.1.3", I14.count, T14.count),
  C("14.1.4", I14.open, T14.open),
  C("14.1.5", I14.sort, T14.sort),
  C("14.2.1", I14.sqCorners, T14.sqCorners),
  C("14.2.2", I14.equal, T14.equal),
  C("14.2.3", I14.explain, T14.explain),
  C("14.2.4", I14.select, T14.select),
  C("14.2.5", I14.squares, T14.squares),
  C("14.3.1", I14.name, T14.name),
  C("14.4.1", I14.compose, T14.compose),
  C("14.4.2", I14.composeWhich, T14.composeWhich),
  C("14.5.1", I14.composeNew, T14.composeNew),
  C("14.6.1", I14.vef, T14.vef),
  C("14.6.2", I14.vefCompare, T14.vefCompare),
  C("14.7.1", I14.name3, T14.name3),
  C("14.7.2", I14.select3, T14.select3),
  C("14.7.3", I14.faces3, T14.faces3),
  C("14.7.4", I14.attr3, T14.attr3),
  C("14.7.5", I14.world3, T14.world3),
  C("14.8.1", I14.compose3, T14.compose3),
  C("14.8.2", I14.bigger3, T14.bigger3),
  C("14.9.1", I14.venn, T14.venn),
  C("14.9.2", I14.world3b, T14.world3b),
];
