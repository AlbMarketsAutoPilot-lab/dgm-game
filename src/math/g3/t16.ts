// Math mode M9, Grade 3 Topic 16
// ==== Topic 16: Solve Perimeter Problems. Grade 2 Topic 14 finds the perimeter by adding sides (rectangles, squares,
// triangles and 5-sided shapes to 99, a missing side of a small rectangle, small shapes on dot paper); Grade 3 Topic 6
// brings area. Topic 16 goes further (Common Core 3.MD.D.8, with 3.OA.D.8, 3.NBT.A.2-3 and 3.MD.C.7): perimeter on grids
// (figures that go in and out, which figure has a perimeter, how much longer), figures made of rectangles with sides to
// find first (L and U shapes, the cut-out's inside sides), rectangles by their properties (2 × length + 2 × width, 4 ×
// side, "3 times as long"), polygons with equal sides (k × side) and long sides past 100, stories (fences, ribbon, trim,
// laps, a side along a wall), missing sides from the perimeter (÷ 4 for a square, ÷ 6 or ÷ 8 for equal sides, half of
// what is left for a rectangle, "2 times as long", 3 sides along a wall), the same perimeter with different areas and
// the same area with different perimeters (which is greatest or smallest, how many rectangles), area from a perimeter
// and a side, perimeter from an area and a side, rectangles and squares built with a given area, two figures compared,
// choosing area or perimeter for a job, and costs (a price for each meter or square foot, two prices, two fences). The
// wrong answers are the common mistakes: area for perimeter, 2 sides for 4, a side missed or counted twice, the
// rectangle around a figure, a cut-out's inside sides left out, 4 taken away instead of ÷ 4, both short sides not
// halved, same perimeter taken for same area, a turned rectangle taken for a new one, the price not multiplied. Grade 3's
// own story sentences; the introductions use other numbers, with no sum or difference written with + or − and no result
// in bold. Pictures: `figs` on grid paper and `rlab` (Topic 6, drawn to scale), `peri` (Grade 2, not to scale). ====
import type { CountPic } from "../../render/art-count";
import { type Fig, rlabPts } from "../../render/art-g3";
import { ex, type GkChapter, int, NAMES, pick, type Rnd, shuffled, six } from "../gk";
import type { IntroPart, Level, Question } from "../course";
import { textQ } from "../g1";
import { C, D, M, nq, re, X } from "./shared";

type Gen = (rnd: Rnd, level: Level) => Question;
type Cand = [number, string];
const Q6 = (...f: Gen[]) => (rnd: Rnd): Question[] => six((i, level) => f[i](rnd, level));
const who = (rnd: Rnd) => pick(rnd, NAMES);
const two = (rnd: Rnd): [string, string] => { const a = who(rnd); return [a, pick(rnd, NAMES.filter((n) => n !== a))]; };
const L3 = (lv: Level, e: number, m: number, h: number) => (lv === "easy" ? e : lv === "medium" ? m : h);
const E = (a: number, b: number) => `${a} ${X} ${b}`;
const plus = (l: number[]) => l.join(" + ");
const sum = (l: number[]) => l.reduce((a, b) => a + b, 0);
const if_ = (ok: boolean, n: number, t: string): Cand[] => (ok ? [[n, t]] : []);
/** 2 × l + 2 × w = P, written for a rectangle. */
const twice = (l: number, w: number) => `${E(2, l)} = ${2 * l} and ${E(2, w)} = ${2 * w}; ${2 * l} + ${2 * w} = ${2 * (l + w)}`;

// ---- units ----
type U = { l: string; one: string; ab: string };
const CM: U = { l: "centimeters", one: "centimeter", ab: "cm" }, MT: U = { l: "meters", one: "meter", ab: "m" };
const IN: U = { l: "inches", one: "inch", ab: "in." }, FT: U = { l: "feet", one: "foot", ab: "ft" };
/** Metric and US (owner, 11 Dec 2026): the chapter is Metric; its `us` version makes the same questions with US units
 * (`usQuiz` sets `US` while it runs). Each system has its own units, never both in one question. */
let US = false;
const usQuiz = (quiz: (rnd: Rnd) => Question[]) => (rnd: Rnd): Question[] => { US = true; try { return quiz(rnd); } finally { US = false; } };
/** The small unit (centimeter or inch) and the big one (meter or foot) of the system in use. */
const SM = (): U => (US ? IN : CM), BG = (): U => (US ? FT : MT);
const units = () => [SM(), BG()];
/** A story's object or words for each system. */
const sys = <T>(metric: T, us: T): T => (US ? us : metric);
const len = (n: number, u: U) => `${n} ${u.ab}`;
const by = (a: number, b: number, u: U) => `${a} ${u.ab} by ${b} ${u.ab}`;
/** A sentence's end: no second period after "in.". */
const dot = (t: string) => (t.endsWith(".") ? t : `${t}.`);

// ---- figures of unit squares on grid paper ----
const LET = ["A", "B", "C", "D"];
const full = (cells: string[], r: number, c: number) => cells[r]?.[c] === "#";
/** The unit sides around the squares of a figure: its perimeter in units. */
const around = (cells: string[]) => { let n = 0; cells.forEach((row, r) => [...row].forEach((_, c) => { if (full(cells, r, c)) for (const [dr, dc] of [[0, 1], [1, 0], [0, -1], [-1, 0]]) if (!full(cells, r + dr, c + dc)) n++; })); return n; };
const squares = (cells: string[]) => [...cells.join("")].filter((ch) => ch === "#").length;
const recF = (r: number, c: number) => Array.from({ length: r }, () => "#".repeat(c));
const isRect = (cells: string[]) => cells.every((r) => r === "#".repeat(cells[0].length));
/** A figure of n unit squares, each touching another along a side, inside a W × H box (trimmed to its own box). */
function blob(rnd: Rnd, n: number, W: number, H: number): string[] {
  const on = new Set<number>([int(rnd, 0, W * H - 1)]);
  while (on.size < n) {
    const k = [...on][int(rnd, 0, on.size - 1)], r = Math.floor(k / W), c = k % W, [dr, dc] = pick(rnd, [[0, 1], [1, 0], [0, -1], [-1, 0]]);
    if (r + dr >= 0 && r + dr < H && c + dc >= 0 && c + dc < W) on.add((r + dr) * W + c + dc);
  }
  const rs = [...on].map((k) => Math.floor(k / W)), cs = [...on].map((k) => k % W), r0 = Math.min(...rs), c0 = Math.min(...cs);
  return Array.from({ length: Math.max(...rs) - r0 + 1 }, (_, r) => Array.from({ length: Math.max(...cs) - c0 + 1 }, (_, c) => (on.has((r + r0) * W + c + c0) ? "#" : " ")).join(""));
}
const gridPic = (figs: Fig[]): CountPic => ({ kind: "figs", figs, grid: true });
const GRID = (u: U) => `Each square of the grid has sides of 1 ${u.one}.`;
const GRID1 = "Each square of the grid has sides of 1 unit.";

// ---- figures with side lengths (rlab, to scale) and polygons (peri, not to scale) ----
type RL = { w: number; h: number; notch?: [number, number, number] };
const sidesOf = (f: RL) => { const P = rlabPts(f.w, f.h, f.notch); return P.map(([x1, y1], i) => { const [x2, y2] = P[(i + 1) % P.length]; return Math.abs(x2 - x1) + Math.abs(y2 - y1); }); };
const across = (f: RL) => { const P = rlabPts(f.w, f.h, f.notch); return P.map(([, y1], i) => y1 === P[(i + 1) % P.length][1]); };
const rlp = (f: RL, labels: (string | null)[]): CountPic => ({ kind: "rlab", ...f, labels });
const rectL = (w: number, h: number, u: U, ask = false) => rlp({ w, h }, [len(w, u), null, null, ask ? "?" : len(h, u)]);
type Pt = [number, number];
const peri = (pts: Pt[], labels: string[], c: number): CountPic => ({ kind: "peri", pts, labels, c });
const rectPts = (l: number, w: number): Pt[] => { const h = Math.max(0.45, Math.min(0.8, w / l)); return [[0, 0], [1, 0], [1, h], [0, h]]; };
const SQ: Pt[] = [[0, 0], [1, 0], [1, 1], [0, 1]];
const SHAPE: Record<number, Pt[]> = {
  3: [[0, 1], [0.55, 0], [1.15, 1]],
  4: [[0.25, 0], [0.9, 0], [1.15, 0.8], [0, 0.8]],
  5: [[0.5, 0], [1.05, 0.4], [0.85, 1], [0.15, 1], [-0.05, 0.4]],
  6: [[0.3, 0], [0.9, 0], [1.2, 0.5], [0.9, 1], [0.3, 1], [0, 0.5]],
  8: [[0.3, 0], [0.7, 0], [1, 0.3], [1, 0.7], [0.7, 1], [0.3, 1], [0, 0.7], [0, 0.3]],
};
const NAME: Record<number, string> = { 3: "triangle", 4: "quadrilateral", 5: "pentagon", 6: "hexagon", 8: "octagon" };
const oneLabel = (k: number, t: string) => [t, ...Array.from({ length: k - 1 }, () => "")];

// ---- 16-1: perimeter on grids ----
function gpFig(rnd: Rnd, level: Level): Question {
  const u = SM(), n = int(rnd, L3(level, 5, 9, 13), L3(level, 8, 12, 17)), f = blob(rnd, n, L3(level, 4, 5, 6), L3(level, 3, 4, 5));
  const P = around(f), box = 2 * (f.length + f[0].length), why = `Count the outside sides of the squares, all the way around: ${P} sides of 1 ${u.one} make ${P} ${u.l}.`;
  return nq(level, `${GRID(u)} What is the perimeter of the yellow figure, in ${u.l}?`, P,
    [[n, `${n} is the number of squares inside: that is the area. ${why}`], [box, `${box} goes around the rectangle around the figure, but the figure goes in and out. ${why}`], [P - 2, `Two sides were missed. ${why}`], [P + 2, `Two sides were counted twice. ${why}`]], `${P}. ${why}`, { pic: gridPic([{ cells: f }]) });
}
function gpWhich(rnd: Rnd, level: Level): Question {
  return re(() => {
    const figs = LET.map((name) => ({ cells: blob(rnd, int(rnd, 4, 7), 4, 3), name }));
    if (new Set(figs.map((f) => f.cells.join("|"))).size < 4) return undefined;
    const P = figs.map((f) => around(f.cells)), k = int(rnd, 0, 3), t = P[k];
    if (P.filter((x) => x === t).length !== 1) return undefined;
    const why = `It has ${t} unit sides all the way around.`;
    return textQ(level, `${GRID1} Which figure has a perimeter of ${t} units?`, `Figure ${LET[k]}`, figs.filter((_, i) => i !== k).map((f) => {
      const a = squares(f.cells), p = around(f.cells);
      return [`Figure ${f.name}`, a === t ? `Figure ${f.name} has ${a} squares: that is its area. Its perimeter is ${p} units.` : `Figure ${f.name} has a perimeter of ${p} units, not ${t}.`];
    }), `Figure ${LET[k]}. ${why}`, { pic: gridPic(figs) });
  });
}
function gpDiff(rnd: Rnd, level: Level): Question {
  const u = SM();
  return re(() => {
    const a = blob(rnd, int(rnd, 7, 11), 5, 4), b = blob(rnd, int(rnd, 7, 11), 5, 4), pa = around(a), pb = around(b), d = pa - pb, sa = squares(a), sb = squares(b);
    if (d <= 0) return undefined;
    const why = `Figure A: ${pa} ${u.l}. Figure B: ${pb} ${u.l}. ${pa} ${M} ${pb} = ${d}.`;
    return nq(level, `${GRID(u)} How much longer is the perimeter of figure A than the perimeter of figure B, in ${u.l}?`, d,
      [[pa, `${pa} is the perimeter of figure A; now compare. ${why}`], [pb, `${pb} is the perimeter of figure B. ${why}`], ...if_(sa !== sb, Math.abs(sa - sb), `That compares the squares inside, the areas. ${why}`)], `${d}. ${why}`, { pic: gridPic([{ cells: a, name: "A" }, { cells: b, name: "B" }]) });
  });
}

// ---- 16-1: figures made of rectangles ----
/** An L: a w × h rectangle with a corner [x, width, depth] cut out of its top. */
const ell = (rnd: Rnd, level: Level): RL => re(() => {
  const w = int(rnd, L3(level, 7, 8, 10), L3(level, 10, 12, 14)), h = int(rnd, 4, L3(level, 7, 8, 9)), nw = int(rnd, 3, w - 3), nh = int(rnd, 2, h - 2);
  return { w, h, notch: [rnd() < 0.5 ? 0 : w - nw, nw, nh] as [number, number, number] };
});
/** A U: a w × h rectangle with a middle [x, width, depth] cut out of its top. */
const cup = (rnd: Rnd, level: Level): RL => re(() => {
  const w = int(rnd, L3(level, 9, 10, 11), L3(level, 11, 13, 14)), h = int(rnd, 4, L3(level, 7, 8, 9)), nx = int(rnd, 3, w - 6), nw = int(rnd, 3, w - nx - 3), nh = int(rnd, 2, h - 2);
  return w - nx - nw >= 3 ? { w, h, notch: [nx, nw, nh] as [number, number, number] } : undefined;
});
const areaOf = (f: RL) => f.w * f.h - (f.notch ? f.notch[1] * f.notch[2] : 0);
const ADD = (S: number[]) => `Add all ${S.length} sides: ${plus(S)} = ${sum(S)}.`;
function rxAll(rnd: Rnd, level: Level): Question {
  const u = pick(rnd, units()), f = ell(rnd, level), S = sidesOf(f), P = sum(S), why = ADD(S), i = int(rnd, 0, S.length - 1);
  return nq(level, `What is the perimeter of the figure, in ${u.l}?`, P,
    [[areaOf(f), `${areaOf(f)} is the area, the squares inside. ${why}`], [P - S[i], `The side of ${S[i]} was missed. ${why}`], [P - S[(i + 2) % S.length], `The side of ${S[(i + 2) % S.length]} was missed. ${why}`], [P + S[(i + 1) % S.length], `A side was counted twice. ${why}`]], `${P}. ${why}`, { pic: rlp(f, S.map((s) => len(s, u))) });
}
/** Hides one side across and one side up or down: each comes from the others. */
function rxHide(rnd: Rnd, f: RL, u: U, label: boolean) {
  const S = sidesOf(f), A = across(f), ia = pick(rnd, S.map((_, i) => i).filter((i) => A[i])), id = pick(rnd, S.map((_, i) => i).filter((i) => !A[i]));
  const hide = label ? [ia, id] : [];
  return { S, hide, pic: rlp(f, S.map((s, i) => (hide.includes(i) ? null : len(s, u)))), known: sum(S.filter((_, i) => !hide.includes(i))) };
}
const FIND = "Across, the top sides together are as long as the bottom; up and down, the sides on one side together are as long as the other side.";
function rxMiss(rnd: Rnd, level: Level): Question {
  const u = pick(rnd, units()), f = ell(rnd, level), { S, pic, known } = rxHide(rnd, f, u, true), P = sum(S), why = `${FIND} ${ADD(S)}`;
  return nq(level, `Two sides have no length. Find them first. What is the perimeter of the figure, in ${u.l}?`, P,
    [[known, `That adds only the sides with lengths. Find the 2 missing sides first. ${why}`], [areaOf(f), `${areaOf(f)} is the area. ${why}`], [P - 10, `Check the sum: 10 too few. ${why}`]], `${P}. ${why}`, { pic });
}
function rxU(rnd: Rnd, level: Level): Question {
  const u = pick(rnd, units()), f = cup(rnd, level), hideTwo = level === "hard", { S, pic, known } = rxHide(rnd, f, u, hideTwo), P = sum(S), box = 2 * (f.w + f.h);
  const why = `${hideTwo ? `${FIND} ` : ""}${ADD(S)}`;
  return nq(level, hideTwo ? `Two sides have no length. Find them first. What is the perimeter of the figure, in ${u.l}?` : `What is the perimeter of the figure, in ${u.l}?`, P,
    [[box, `${box} goes around the rectangle around the figure: the cut-out adds its 2 inside sides. ${why}`], ...if_(hideTwo, known, `That adds only the sides with lengths. ${why}`), [P - f.notch![2], `The cut-out has 2 sides of ${f.notch![2]}; one was missed. ${why}`], [areaOf(f), `${areaOf(f)} is the area. ${why}`]], `${P}. ${why}`, { pic });
}

// ---- 16-1: rectangles ----
function rcTwo(rnd: Rnd, level: Level): Question {
  const u = pick(rnd, units()), [w, h] = re(() => { const w = int(rnd, L3(level, 5, 7, 10), L3(level, 9, 12, 14)), h = int(rnd, 3, 8); return w !== h ? [w, h] : undefined; }), P = 2 * (w + h);
  const why = `Opposite sides of a rectangle are equal: ${twice(w, h)}.`;
  return nq(level, `What is the perimeter of the rectangle, in ${u.l}?`, P, [[w + h, `Only 2 sides were added; the 2 sides with no length are equal to them. ${why}`], [w * h, `${w * h} is the area. ${why}`], [2 * w + h, `One side was missed. ${why}`]], `${P}. ${why}`, { pic: rectL(w, h, u) });
}
function rcBig(rnd: Rnd, level: Level): Question {
  const u = pick(rnd, units()), [l, w] = re(() => { const l = int(rnd, 21, 49), w = int(rnd, 11, 29); return w < l && l % 10 && w % 10 ? [l, w] : undefined; }), P = 2 * (l + w);
  const why = `Opposite sides of a rectangle are equal: ${twice(l, w)}.`;
  return nq(level, `What is the perimeter of the rectangle, in ${u.l}?`, P, [[l + w, `Only 2 sides were added. ${why}`], [2 * l + w, `One side was missed. ${why}`], [P - 10, `The ones make a new ten. ${why}`], [P + 10, `Check the tens: 10 too many. ${why}`]], `${P}. ${why}`, { pic: peri(rectPts(l, w), [len(l, u), len(w, u), "", ""], int(rnd, 0, 5)) });
}
function rcText(rnd: Rnd, level: Level): Question {
  const u = pick(rnd, units()), [l, w] = re(() => { const l = int(rnd, 31, 65), w = int(rnd, 15, 39); return w < l && l % 10 && w % 10 ? [l, w] : undefined; }), P = 2 * (l + w);
  const why = `2 lengths and 2 widths: ${twice(l, w)}.`;
  return nq(level, `A rectangle is ${l} ${u.l} long and ${w} ${u.l} wide. What is its perimeter, in ${u.l}?`, P, [[l + w, `That is 1 length and 1 width; a rectangle has 2 of each. ${why}`], [2 * l + w, `One width was missed. ${why}`], [P - 10, `The ones make a new ten. ${why}`], [P + 10, `Check the tens: 10 too many. ${why}`]], `${P}. ${why}`, {}, 300);
}
function rcExpr(rnd: Rnd, level: Level): Question {
  const u = pick(rnd, units()), [w, h] = re(() => { const w = int(rnd, L3(level, 5, 7, 9), L3(level, 9, 12, 14)), h = int(rnd, 3, 8); return w !== h && w * h !== 2 * (w + h) ? [w, h] : undefined; });
  const R = `${E(2, w)} + ${E(2, h)}`, why = `A rectangle has 2 sides of ${w} and 2 sides of ${h}.`;
  return textQ(level, "Which expression gives the perimeter of the rectangle?", R, shuffled(rnd, [[E(w, h), `${E(w, h)} gives the area. ${why}`], [`${E(2, w)} + ${h}`, `That leaves out a side of ${h}. ${why}`], [`${w} + ${h}`, `That adds only 2 sides. ${why}`], [E(4, w), `Only 2 sides are ${w} long. ${why}`]]), `${dot(R)} ${why}`, { pic: rectL(w, h, u) });
}

// ---- 16-2: squares and rectangles by their properties ----
function prSq(rnd: Rnd, level: Level): Question {
  const u = pick(rnd, units()), s = int(rnd, L3(level, 11, 14, 18), L3(level, 15, 20, 25)), P = 4 * s, why = `A square has 4 equal sides: ${E(4, s)} = ${P}.`;
  return nq(level, `The figure is a square. What is its perimeter, in ${u.l}?`, P, [[s * s, `${s * s} is the area, ${E(s, s)}. ${why}`], [2 * s, `A square has 4 sides, not 2. ${why}`], [3 * s, `One side was missed. ${why}`], [s + 4, `Multiply the side by 4; do not add 4. ${why}`]], `${P}. ${why}`, { pic: peri(SQ, oneLabel(4, len(s, u)), int(rnd, 0, 5)) });
}
function prExpr(rnd: Rnd, level: Level): Question {
  const u = pick(rnd, units()), s = int(rnd, 6, 19), R = E(4, s), why = `A square has 4 sides of ${s}.`;
  return textQ(level, "Which shows the perimeter of the square?", R, shuffled(rnd, [[E(s, s), `${E(s, s)} gives the area. ${why}`], [E(2, s), `That is only 2 sides. ${why}`], [`${s} + 4`, `Adding 4 does not go around. ${why}`], [E(3, s), `One side is missing. ${why}`]]), `${dot(R)} ${why}`, { pic: peri(SQ, oneLabel(4, len(s, u)), int(rnd, 0, 5)) });
}
function prRect(rnd: Rnd, level: Level): Question {
  const u = pick(rnd, units()), [l, w] = re(() => { const l = int(rnd, L3(level, 12, 16, 24), L3(level, 25, 35, 45)), w = int(rnd, 8, 25); return w < l ? [l, w] : undefined; }), P = 2 * (l + w);
  const why = `Opposite sides of a rectangle are equal: ${twice(l, w)}.`;
  return nq(level, `The figure is a rectangle. What is its perimeter, in ${u.l}?`, P, [[l + w, `The 2 sides with no length count too. ${why}`], [2 * l + w, `One side was missed. ${why}`], [4 * l, `Only 2 sides are ${l} long. ${why}`], [P + 10, `Check the tens: 10 too many. ${why}`]], `${P}. ${why}`, { pic: peri(rectPts(l, w), [len(l, u), len(w, u), "", ""], int(rnd, 0, 5)) });
}
function prTimes(rnd: Rnd, level: Level): Question {
  const u = pick(rnd, units()), k = int(rnd, 2, 4), w = int(rnd, 3, 9), l = k * w, P = 2 * (l + w);
  const why = `The length is ${E(k, w)} = ${l}. Then ${twice(l, w)}.`;
  return nq(level, `A rectangle is ${k} times as long as it is wide. It is ${w} ${u.l} wide. What is its perimeter, in ${u.l}?`, P,
    [[l + w, `That is 1 length and 1 width; go all the way around. ${why}`], [4 * w, `That is a square of side ${w}; the rectangle is longer. ${why}`], [l, `${l} is the length. ${why}`], [2 * l + w, `One width was missed. ${why}`]], `${P}. ${why}`);
}

// ---- 16-2: polygons ----
function poAll(rnd: Rnd, level: Level): Question {
  const u = pick(rnd, units()), k = pick(rnd, L3(level, 1, 2, 3) === 1 ? [3, 4] : L3(level, 1, 2, 3) === 2 ? [4, 5] : [5, 6]);
  return re(() => {
    const S = Array.from({ length: k }, () => int(rnd, 12, 48)), P = sum(S);
    if (P > 200 || new Set(S).size < k) return undefined;
    const why = `Add all ${k} sides: ${plus(S)} = ${P}.`;
    return nq(level, `What is the perimeter of the ${NAME[k]}, in ${u.l}?`, P, [[P - S[k - 1], `The ${NAME[k]} has ${k} sides: one was missed. ${why}`], [P - 10, `The ones make a new ten. ${why}`], [P + 10, `Check the tens: 10 too many. ${why}`], [P - S[0], `One side was missed. ${why}`]], `${P}. ${why}`, { pic: peri(SHAPE[k], S.map((s) => len(s, u)), int(rnd, 0, 5)) });
  });
}
function poEq(rnd: Rnd, level: Level): Question {
  const u = pick(rnd, units()), k = pick(rnd, [5, 6, 8]), s = level === "hard" ? pick(rnd, [10, 20, 30, 40]) : int(rnd, L3(level, 4, 6, 6), L3(level, 9, 10, 10)), P = k * s;
  const why = `${k} equal sides of ${s}: ${E(k, s)} = ${P}.`;
  return nq(level, `All ${k} sides of the ${NAME[k]} are the same length. What is its perimeter, in ${u.l}?`, P,
    [[s * (k - 1), `One side was missed. ${why}`], [s + k, `Multiply by ${k}; do not add ${k}. ${why}`], [s * (k + 1), `One side was counted twice. ${why}`], [s * (k === 6 ? 5 : 6), `A ${NAME[k]} has ${k} sides. ${why}`]], `${P}. ${why}`, { pic: peri(SHAPE[k], oneLabel(k, len(s, u)), int(rnd, 0, 5)) }, 400);
}
function poCmp(rnd: Rnd, level: Level): Question {
  const u = pick(rnd, units());
  return re(() => {
    const a = int(rnd, 10, 30), b = int(rnd, 10, 30), c = int(rnd, Math.abs(a - b) + 2, Math.min(30, a + b - 2)), s = int(rnd, 12, 25), T = a + b + c, Q = 4 * s, d = Q - T;
    if (d < 3 || new Set([a, b, c]).size < 3) return undefined;
    const why = `The triangle: ${plus([a, b, c])} = ${T}. The square: ${E(4, s)} = ${Q}. ${Q} ${M} ${T} = ${d}.`;
    return nq(level, `A triangle has sides of ${a}, ${b} and ${c} ${u.l}. A square has sides of ${s} ${u.l}. How much longer is the perimeter of the square, in ${u.l}?`, d,
      [[Q, `${Q} is the square's perimeter; now compare. ${why}`], [T, `${T} is the triangle's perimeter. ${why}`], [d + 10, `Check the tens: 10 too many. ${why}`]], `${d}. ${why}`);
  });
}

// ---- 16-2: perimeter stories ----
function wpFence(rnd: Rnd, level: Level): Question {
  const n = who(rnd), [l, w] = re(() => { const l = int(rnd, L3(level, 12, 15, 25), L3(level, 20, 30, 45)), w = int(rnd, 6, 25); return w < l ? [l, w] : undefined; }), P = 2 * (l + w);
  const why = `A fence goes all the way around: ${twice(l, w)}.`;
  return nq(level, `${n} puts a fence around a garden shaped like a rectangle, ${l} ${BG().ab} long and ${w} ${BG().ab} wide. How many ${BG().l} of fence are needed?`, P,
    [[l + w, `That fences only 2 sides. ${why}`], [l * w, `${l * w} is the area; a fence goes around. ${why}`], [2 * l + w, `One side was missed. ${why}`]], `${P}. ${why}`);
}
function wpRibbon(rnd: Rnd, level: Level): Question {
  const n = who(rnd), s = int(rnd, 11, 24), P = 4 * s, why = `A square has 4 equal sides: ${E(4, s)} = ${P}.`;
  return nq(level, `${n} glues ribbon once around a square card with sides of ${dot(len(s, SM()))} How many ${SM().l} of ribbon are used?`, P,
    [[2 * s, `The ribbon goes around 4 sides, not 2. ${why}`], [3 * s, `One side was missed. ${why}`], [s + 4, `Multiply by 4; do not add 4. ${why}`]], `${P}. ${why}`);
}
function wpFlag(rnd: Rnd, level: Level): Question {
  const n = who(rnd);
  return re(() => {
    const a = int(rnd, 15, 45), b = int(rnd, 15, 45), c = int(rnd, Math.abs(a - b) + 2, Math.min(45, a + b - 2)), P = a + b + c;
    if (new Set([a, b, c]).size < 3) return undefined;
    const why = `Trim goes along all 3 sides: ${plus([a, b, c])} = ${P}.`;
    return nq(level, `A flag shaped like a triangle has sides of ${len(a, SM())}, ${len(b, SM())} and ${dot(len(c, SM()))} ${n} sews trim all around it. How many ${SM().l} of trim are used?`, P,
      [[a + b, `A triangle has 3 sides: add all of them. ${why}`], [P - 10, `The ones make a new ten. ${why}`], [P + 10, `Check the tens: 10 too many. ${why}`], [b + c, `A triangle has 3 sides. ${why}`]], `${P}. ${why}`);
  });
}
function wpLaps(rnd: Rnd, level: Level): Question {
  const n = who(rnd), k = int(rnd, 2, 4), [l, w] = re(() => { const l = int(rnd, 20, 60), w = int(rnd, 10, 40); return w < l && (l + w) % 10 === 0 && 2 * (l + w) * k <= 900 ? [l, w] : undefined; }), P = 2 * (l + w), T = k * P;
  const why = `Once around: ${twice(l, w)} ${BG().ab}. ${k} times: ${E(k, P)} = ${T}.`;
  return nq(level, `${n} runs ${k} times around a field shaped like a rectangle, ${l} ${BG().ab} long and ${w} ${BG().ab} wide. How many ${BG().l} does ${n} run?`, T,
    [[P, `${P} is 1 time around. ${why}`], [k * (l + w), `Each time around has 4 sides, not 2. ${why}`], [P * (k - 1), `That is 1 time too few. ${why}`], [P * (k + 1), `That is 1 time too many. ${why}`]], `${T}. ${why}`, {}, 1000);
}
function wpWall(rnd: Rnd, level: Level): Question {
  const n = who(rnd), [l, w] = re(() => { const l = int(rnd, 15, 40), w = int(rnd, 6, 20); return w < l ? [l, w] : undefined; }), F = l + 2 * w;
  const why = `The fence has 1 long side and 2 short sides: ${plus([l, w, w])} = ${F}.`;
  return nq(level, `A garden is ${l} ${BG().ab} long and ${w} ${BG().ab} wide. One long side is along a wall. ${n} puts a fence along the other 3 sides. How many ${BG().l} of fence are needed?`, F,
    [[2 * (l + w), `The side along the wall needs no fence. ${why}`], [2 * l + w, `The wall is along a long side, so the fence has 2 short sides. ${why}`], [l + w, `That is only 2 sides. ${why}`]], `${F}. ${why}`);
}

// ---- 16-3: missing sides ----
const askAt = (i: number, S: number[], u: U) => S.map((s, j) => (j === i ? "?" : len(s, u)));
function msSq(rnd: Rnd, level: Level): Question {
  const u = pick(rnd, units()), s = int(rnd, L3(level, 6, 11, 16), L3(level, 10, 18, 25)), P = 4 * s, why = `A square has 4 equal sides: ${P} ${D} 4 = ${s}.`;
  return nq(level, `The figure is a square with a perimeter of ${P} ${u.l}. What is the length of the side with the question mark, in ${u.l}?`, s,
    [[P / 2, `${P / 2} is 2 sides together. ${why}`], [P - 4, `Divide by 4; do not take 4 away. ${why}`], [P, `${P} is the perimeter. ${why}`]], `${s}. ${why}`, { pic: peri(SQ, oneLabel(4, "?"), int(rnd, 0, 5)) });
}
function msEq(rnd: Rnd, level: Level): Question {
  const u = pick(rnd, units()), k = pick(rnd, [5, 6, 8]), s = int(rnd, 3, Math.floor(100 / k)), P = k * s, why = `${k} equal sides: ${P} ${D} ${k} = ${s}.`;
  return nq(level, `All ${k} sides of the ${NAME[k]} are the same length. Its perimeter is ${P} ${u.l}. What is the length of each side, in ${u.l}?`, s,
    [[P - k, `Divide by ${k}; do not take ${k} away. ${why}`], ...if_(P % (k - 1) === 0, P / (k - 1), `A ${NAME[k]} has ${k} sides, not ${k - 1}. ${why}`), ...if_(P % 4 === 0, P / 4, `Only a square has 4 sides. ${why}`), [P / 2 | 0, `Halving does not give one side. ${why}`]], `${s}. ${why}`, { pic: peri(SHAPE[k], oneLabel(k, "?"), int(rnd, 0, 5)) });
}
function msPoly(rnd: Rnd, level: Level): Question {
  const u = pick(rnd, units()), k = level === "hard" ? pick(rnd, [5, 6]) : pick(rnd, [3, 4, 5]);
  return re(() => {
    const S = Array.from({ length: k }, () => int(rnd, L3(level, 12, 15, 20), L3(level, 39, 49, 60))), P = sum(S), i = int(rnd, 0, k - 1), x = S[i], K = P - x;
    if (P > 300 || new Set(S).size < k) return undefined;
    const known = S.filter((_, j) => j !== i), why = `The known sides: ${plus(known)} = ${K}. ${P} ${M} ${K} = ${x}.`;
    return nq(level, `The perimeter of the ${NAME[k]} is ${P} ${u.l}. What is the length of the side with the question mark, in ${u.l}?`, x,
      [[K, `${K} is the known sides together; take it away from ${P}. ${why}`], [x + known[0], `Every known side must be taken away. ${why}`], [x + 10, `Check the tens: 10 too many. ${why}`], [x - 10, `Check the tens: 10 too few. ${why}`]], `${x}. ${why}`, { pic: peri(SHAPE[k], askAt(i, S, u), int(rnd, 0, 5)) }, 300);
  });
}
function msRect(rnd: Rnd, level: Level): Question {
  const u = pick(rnd, units()), [l, w] = re(() => { const l = int(rnd, 30, 70), w = int(rnd, 12, 40); return w < l && l % 10 && 2 * (l + w) <= 200 ? [l, w] : undefined; }), P = 2 * (l + w);
  const why = `Take away the 2 long sides, ${E(2, l)} = ${2 * l}: ${P} ${M} ${2 * l} = ${2 * w}. The 2 short sides are equal: ${2 * w} ${D} 2 = ${w}.`;
  return nq(level, `The perimeter of the rectangle is ${P} ${u.l}. What is the length of the side with the question mark, in ${u.l}?`, w,
    [[2 * w, `${2 * w} is both short sides together; halve it. ${why}`], [P - l, `There are 2 long sides, not 1. ${why}`], [l, `${l} is the long side. ${why}`], ...if_(P % 4 === 0, P / 4, `Only a square has 4 equal sides. ${why}`)], `${w}. ${why}`, { pic: peri(rectPts(l, w), [len(l, u), "?", "", ""], int(rnd, 0, 5)) });
}
function msL(rnd: Rnd, level: Level): Question {
  const u = pick(rnd, units()), f = ell(rnd, level), S = sidesOf(f), P = sum(S), i = int(rnd, 0, S.length - 1), x = S[i], K = P - x;
  const why = `The known sides: ${plus(S.filter((_, j) => j !== i))} = ${K}. ${P} ${M} ${K} = ${x}.`;
  return nq(level, `The perimeter of the figure is ${P} ${u.l}. What is the length of the side with the question mark, in ${u.l}?`, x,
    [[K, `${K} is the known sides together; take it away from ${P}. ${why}`], [P - x - S[(i + 1) % S.length], `Every known side must be taken away. ${why}`], [x + 2, `Check: the sides must add up to ${P}. ${why}`]], `${x}. ${why}`, { pic: rlp(f, S.map((s, j) => (j === i ? "?" : len(s, u)))) });
}

// ---- 16-3: missing sides in stories ----
function mwRect(rnd: Rnd, level: Level): Question {
  const [l, w] = re(() => { const l = int(rnd, L3(level, 9, 12, 20), L3(level, 18, 25, 35)), w = int(rnd, 4, 19); return w < l ? [l, w] : undefined; }), P = 2 * (l + w);
  const why = `Take away the 2 lengths, ${E(2, l)} = ${2 * l}: ${P} ${M} ${2 * l} = ${2 * w}. Half of it is 1 width: ${2 * w} ${D} 2 = ${w}.`;
  return nq(level, `${sys("A playground", "A rug")} shaped like a rectangle has a perimeter of ${dot(len(P, BG()))} It is ${l} ${BG().ab} long. How wide is it, in ${BG().l}?`, w,
    [[2 * w, `${2 * w} is both widths together; halve it. ${why}`], [P - l, `There are 2 lengths, not 1. ${why}`], [P / 2, `${P / 2} is a length and a width together. ${why}`]], `${w}. ${why}`);
}
function mwSq(rnd: Rnd, level: Level): Question {
  const s = int(rnd, 7, 25), P = 4 * s, why = `A square has 4 equal sides: ${P} ${D} 4 = ${s}.`;
  return nq(level, `A square garden has a perimeter of ${dot(len(P, BG()))} How long is each side, in ${BG().l}?`, s, [[P / 2, `${P / 2} is 2 sides. ${why}`], [P - 4, `Divide by 4; do not take 4 away. ${why}`], [P, `${P} is all 4 sides. ${why}`]], `${s}. ${why}`);
}
function mwFence(rnd: Rnd, level: Level): Question {
  const n = who(rnd), [l, w] = re(() => { const l = int(rnd, 12, 40), w = int(rnd, 5, 25); return w < l ? [l, w] : undefined; }), P = 2 * (l + w);
  const why = `Take away the 2 widths, ${E(2, w)} = ${2 * w}: ${P} ${M} ${2 * w} = ${2 * l}. Half of it is 1 length: ${2 * l} ${D} 2 = ${l}.`;
  return nq(level, `${n} uses ${P} ${BG().ab} of fence to go around a pen shaped like a rectangle. The pen is ${w} ${BG().ab} wide. How long is the pen, in ${BG().l}?`, l,
    [[2 * l, `${2 * l} is both lengths together; halve it. ${why}`], [P - w, `There are 2 widths, not 1. ${why}`], [P / 2, `${P / 2} is a length and a width together. ${why}`]], `${l}. ${why}`);
}
function mwTwice(rnd: Rnd, level: Level): Question {
  const w = int(rnd, 4, 16), P = 6 * w, why = `A length is 2 widths, so around the frame are 2 + 1 + 2 + 1 = 6 widths: ${P} ${D} 6 = ${w}.`;
  return nq(level, `A picture frame shaped like a rectangle is 2 times as long as it is wide. Its perimeter is ${dot(len(P, SM()))} How wide is the frame, in ${SM().l}?`, w,
    [[2 * w, `${2 * w} is the length. ${why}`], ...if_(P % 4 === 0, P / 4, `Dividing by 4 works only for a square. ${why}`), [P / 2, `${P / 2} is a length and a width together. ${why}`], [P / 3, `${P / 3} is a length and a width together. ${why}`]], `${w}. ${why}`);
}
function mwWall(rnd: Rnd, level: Level): Question {
  const n = who(rnd), [l, w] = re(() => { const l = int(rnd, 15, 40), w = int(rnd, 5, 20); return w < l ? [l, w] : undefined; }), F = l + 2 * w;
  const why = `The fence has 1 long side and 2 widths. Take away the long side: ${F} ${M} ${l} = ${2 * w}. ${2 * w} ${D} 2 = ${w}.`;
  return nq(level, `A garden lies along a wall. ${n} puts ${F} ${BG().ab} of fence along its other 3 sides. The side along the wall is ${l} ${BG().ab} long. How wide is the garden, in ${BG().l}?`, w,
    [[2 * w, `${2 * w} is both widths together; halve it. ${why}`], [l, `${l} is the long side. ${why}`], [Math.floor(F / 3), `The 3 sides are not all the same length. ${why}`]], `${w}. ${why}`);
}

// ---- 16-4: the same perimeter, different areas ----
function spPair(rnd: Rnd, level: Level): Question {
  return re(() => {
    const s = int(rnd, L3(level, 7, 8, 9), L3(level, 8, 9, 10)), a = int(rnd, 1, Math.floor(s / 2)), b = int(rnd, 1, Math.floor(s / 2));
    if (a === b) return undefined;
    const [x, y] = a > b ? [a, b] : [b, a], A = x * (s - x), B = y * (s - y), d = A - B, why = `Both have a perimeter of ${2 * s} units. A: ${E(x, s - x)} = ${A}. B: ${E(y, s - y)} = ${B}. ${A} ${M} ${B} = ${d}.`;
    return nq(level, `${GRID1} Rectangles A and B have the same perimeter. How much greater is the area of rectangle A, in square units?`, d,
      [[0, `The same perimeter does not mean the same area. ${why}`], [A, `${A} is the area of rectangle A. ${why}`], [B, `${B} is the area of rectangle B. ${why}`]], `${d}. ${why}`, { pic: gridPic([{ cells: recF(x, s - x), name: "A" }, { cells: recF(y, s - y), name: "B" }]) });
  });
}
function spMost(which: "greatest" | "smallest"): Gen {
  return (rnd, level) => {
    const u = pick(rnd, units()), s = int(rnd, L3(level, 8, 10, 12), L3(level, 10, 13, 15)), as = shuffled(rnd, Array.from({ length: Math.floor(s / 2) }, (_, i) => i + 1)).slice(0, 4);
    const best = which === "greatest" ? Math.max(...as) : Math.min(...as), o = (a: number) => by(s - a, a, u), why = `All have a perimeter of ${2 * s} ${u.l}; ${which === "greatest" ? "the closer to a square, the greater the area" : "the longer and thinner, the smaller the area"}.`;
    return textQ(level, `All these rectangles have a perimeter of ${2 * s} ${u.l}. Which one has the ${which} area?`, o(best), as.filter((a) => a !== best).map((a) => [o(a), `Its area is ${E(s - a, a)} = ${a * (s - a)}, and ${E(s - best, best)} = ${best * (s - best)}. ${why}`]), `${dot(o(best))} ${E(s - best, best)} = ${best * (s - best)} square ${u.l}. ${why}`);
  };
}
function spSame(rnd: Rnd, level: Level): Question {
  const u = pick(rnd, units());
  return re(() => {
    const s = int(rnd, L3(level, 7, 9, 11), L3(level, 10, 12, 14)), b = int(rnd, 2, Math.floor((s - 1) / 2)), a = s - b, c = int(rnd, 1, Math.floor(s / 2));
    if (c === b) return undefined;
    const R = by(s - c, c, u), N = a * b, f = Array.from({ length: N }, (_, i) => i + 1).find((x) => N % x === 0 && x !== a && x !== b && x >= N / x);
    const why = `A rectangle ${by(a, b, u)} has a perimeter of ${2 * s} ${u.l} and an area of ${N} square ${u.l}. ${by(s - c, c, u)}: perimeter ${2 * s}, area ${(s - c) * c}.`;
    const wr: [string, string][] = [[by(b, a, u), `That is the same rectangle turned: same area too. ${why}`], ...(f ? [[by(f, N / f, u), `Same area, ${N}, but a perimeter of ${2 * (f + N / f)}. ${why}`] as [string, string]] : []), [by(a, b + 1, u), `Its perimeter is ${2 * (s + 1)}, not ${2 * s}. ${why}`], [by(a + 1, b + 1, u), `Its perimeter is ${2 * (s + 2)}, not ${2 * s}. ${why}`]];
    return textQ(level, `Which rectangle has the same perimeter as a rectangle ${by(a, b, u)}, but a different area?`, R, wr, `${dot(R)} ${why}`);
  });
}
function spCount(rnd: Rnd, level: Level): Question {
  const u = SM(), s = int(rnd, L3(level, 7, 9, 10), L3(level, 10, 13, 16)), n = Math.floor(s / 2), a = int(rnd, 1, n), b = s - a;
  const why = `The two sides of each rectangle make ${s}, half the perimeter: ${Array.from({ length: n }, (_, i) => `${s - i - 1} and ${i + 1}`).join(", ")}. That is ${n}.`;
  return nq(level, `How many different rectangles with whole-number sides have a perimeter of ${2 * s} ${u.l}? Count ${by(b, a, u)} and ${by(a, b, u)} as the same rectangle.`, n,
    [[s - 1, `Turned rectangles were counted twice. ${why}`], [s, `A side of 0 makes no rectangle. ${why}`], [n - 1, `One rectangle was missed. ${why}`]], `${n}. ${why}`);
}

// ---- 16-4: the area from the perimeter ----
function faSq(rnd: Rnd, level: Level): Question {
  const u = pick(rnd, units()), s = int(rnd, L3(level, 3, 5, 7), L3(level, 6, 8, 10)), P = 4 * s, A = s * s, why = `Each side: ${P} ${D} 4 = ${s}. Area: ${E(s, s)} = ${A}.`;
  return nq(level, `A square has a perimeter of ${P} ${u.l}. What is its area, in square ${u.l}?`, A, [[P, `${P} is the perimeter. ${why}`], [s, `${s} is one side; now multiply. ${why}`], [2 * s, `${E(2, s)} is not the area. ${why}`]], `${A}. ${why}`);
}
function faRect(rnd: Rnd, level: Level): Question {
  const u = pick(rnd, units()), [w, h] = re(() => { const w = int(rnd, L3(level, 3, 5, 6), 10), h = int(rnd, 2, 10); return w !== h ? [w, h] : undefined; }), P = 2 * (w + h), A = w * h;
  const why = `The 2 missing sides: ${P} ${M} ${2 * w} = ${2 * h}, so each is ${h}. Area: ${E(w, h)} = ${A}.`;
  return nq(level, `The perimeter of the rectangle is ${P} ${u.l}. What is its area, in square ${u.l}?`, A,
    [[P, `${P} is the perimeter. ${why}`], [h, `${h} is the missing side; now multiply. ${why}`], [2 * A, `${2 * h} is both missing sides; halve it first. ${why}`], [w * (h + 1), `Check the missing side. ${why}`]], `${A}. ${why}`, { pic: rectL(w, h, u, true) });
}
function faWord(rnd: Rnd, level: Level): Question {
  const n = who(rnd), [l, w] = re(() => { const l = int(rnd, L3(level, 4, 6, 7), 10), w = int(rnd, 2, 9); return w < l ? [l, w] : undefined; }), P = 2 * (l + w), A = l * w;
  const why = `Take away the 2 lengths: ${P} ${M} ${2 * l} = ${2 * w}, so it is ${w} ${BG().ab} wide. Area: ${E(l, w)} = ${A}.`;
  return nq(level, `${n}'s garden is a rectangle with ${P} ${BG().ab} of fence around it. It is ${l} ${BG().ab} long. What is its area, in square ${BG().l}?`, A,
    [[P, `${P} is the fence, the perimeter. ${why}`], [w, `${w} is the width; now multiply. ${why}`], [l * 2 * w, `${2 * w} is both widths; halve it first. ${why}`]], `${A}. ${why}`);
}
function faCmp(rnd: Rnd, level: Level): Question {
  const s = int(rnd, 4, 10), l = int(rnd, s + 1, 2 * s - 1), w = 2 * s - l, P = 4 * s, S = s * s, R = l * w, d = S - R;
  const why = `The square: sides of ${s}, area ${E(s, s)} = ${S}. The rectangle: ${l} by ${w}, area ${E(l, w)} = ${R}. ${S} ${M} ${R} = ${d}.`;
  return nq(level, `A square and a rectangle both have a perimeter of ${dot(len(P, SM()))} The rectangle is ${l} ${SM().ab} long. How much greater is the area of the square, in square ${SM().l}?`, d,
    [[0, `The same perimeter does not mean the same area. ${why}`], [S, `${S} is the area of the square. ${why}`], [R, `${R} is the area of the rectangle. ${why}`]], `${d}. ${why}`);
}

// ---- 16-5: the same area, different perimeters ----
const PAIRS = (N: number, max = 99) => Array.from({ length: N }, (_, i) => i + 1).filter((a) => N % a === 0 && a <= N / a && N / a <= max).map((a) => [N / a, a] as [number, number]);
function saPair(rnd: Rnd, level: Level): Question {
  return re(() => {
    const N = int(rnd, L3(level, 6, 12, 16), L3(level, 18, 24, 36)), p = PAIRS(N, 10).filter(([, y]) => y <= 6);
    if (p.length < 2) return undefined;
    const [[a1, b1], [a2, b2]] = shuffled(rnd, p).slice(0, 2), [A, B] = 2 * (a1 + b1) > 2 * (a2 + b2) ? [[a1, b1], [a2, b2]] : [[a2, b2], [a1, b1]];
    const PA = 2 * (A[0] + A[1]), PB = 2 * (B[0] + B[1]), d = PA - PB, why = `Both have an area of ${N} square units. A: ${twice(A[0], A[1])}. B: ${twice(B[0], B[1])}. ${PA} ${M} ${PB} = ${d}.`;
    return nq(level, `${GRID1} Rectangles A and B have the same area. How much longer is the perimeter of rectangle A, in units?`, d,
      [[0, `The same area does not mean the same perimeter. ${why}`], [PA, `${PA} is the perimeter of rectangle A. ${why}`], [PB, `${PB} is the perimeter of rectangle B. ${why}`]], `${d}. ${why}`, { pic: gridPic([{ cells: recF(A[1], A[0]), name: "A" }, { cells: recF(B[1], B[0]), name: "B" }]) });
  });
}
function saMost(which: "greatest" | "smallest"): Gen {
  return (rnd, level) => {
    const u = pick(rnd, units()), N = pick(rnd, L3(level, 1, 2, 3) === 1 ? [24, 30, 40] : L3(level, 1, 2, 3) === 2 ? [36, 40, 48] : [48, 60, 72]), p = shuffled(rnd, PAIRS(N)).slice(0, 4);
    const Pf = ([a, b]: [number, number]) => 2 * (a + b), best = p.reduce((x, y) => ((which === "greatest" ? Pf(y) > Pf(x) : Pf(y) < Pf(x)) ? y : x)), o = ([a, b]: [number, number]) => by(a, b, u);
    const why = `All have an area of ${N} square ${u.l}; ${which === "greatest" ? "the longer and thinner, the longer the perimeter" : "the closer to a square, the shorter the perimeter"}.`;
    return textQ(level, `All these rectangles have an area of ${N} square ${u.l}. Which one has the ${which} perimeter?`, o(best), p.filter((x) => x !== best).map((x) => [o(x), `Its perimeter is ${Pf(x)} ${u.l}, and ${o(best)} has ${Pf(best)}. ${why}`]), `${dot(o(best))} ${twice(best[0], best[1])} ${u.l}. ${why}`);
  };
}
function saSame(rnd: Rnd, level: Level): Question {
  const u = pick(rnd, units());
  return re(() => {
    const N = int(rnd, L3(level, 12, 16, 24), L3(level, 20, 36, 60)), p = PAIRS(N).filter(([, b]) => b > 1);
    if (p.length < 2) return undefined;
    const [[a, b], [c, d]] = shuffled(rnd, p).slice(0, 2), s = a + b, R = by(c, d, u);
    const why = `A rectangle ${by(a, b, u)} has an area of ${N} square ${u.l} and a perimeter of ${2 * s} ${u.l}. ${R}: area ${N}, perimeter ${2 * (c + d)}.`;
    return textQ(level, `Which rectangle has the same area as a rectangle ${by(a, b, u)}, but a different perimeter?`, R,
      [[by(b, a, u), `That is the same rectangle turned: same perimeter too. ${why}`], [by(a + 1, b - 1, u), `Its area is ${(a + 1) * (b - 1)}, not ${N}. ${why}`], [by(a, b + 1, u), `Its area is ${a * (b + 1)}, not ${N}. ${why}`]], `${dot(R)} ${why}`);
  });
}
function saSq(rnd: Rnd, level: Level): Question {
  const u = pick(rnd, units());
  return re(() => {
    const s = int(rnd, 4, 10), N = s * s, w = int(rnd, 2, s - 1);
    if (N % w) return undefined;
    const l = N / w, R = 2 * (l + w), S = 4 * s, d = R - S, why = `The square: sides of ${s}, perimeter ${E(4, s)} = ${S}. The rectangle: ${N} ${D} ${w} = ${l} long, perimeter ${twice(l, w)}. ${R} ${M} ${S} = ${d}.`;
    return nq(level, `A square and a rectangle both have an area of ${N} square ${u.l}. The rectangle is ${w} ${u.l} wide. How much longer is the perimeter of the rectangle, in ${u.l}?`, d,
      [[0, `The same area does not mean the same perimeter. ${why}`], [R, `${R} is the rectangle's perimeter. ${why}`], [S, `${S} is the square's perimeter. ${why}`]], `${d}. ${why}`);
  });
}

// ---- 16-5: rectangles and squares with a given area ----
function crFig(rnd: Rnd, level: Level): Question {
  return re(() => {
    const N = int(rnd, L3(level, 8, 12, 12), L3(level, 12, 18, 24)), p = PAIRS(N, 8).filter(([, b]) => b >= 2 && b <= 4);
    if (!p.length) return undefined;
    const [a, b] = pick(rnd, p), bl = blob(rnd, N, 5, 4);
    if (isRect(bl)) return undefined;
    const peri2 = PAIRS(N / 2, 8).filter(([x, y]) => x * y !== N && y >= 2 && y <= 4 && !(x === a && y === b)), wr: [string[], string][] = [
      [bl, `has ${N} squares, but it is not a rectangle`],
      ...(peri2.length ? [[recF(peri2[0][1], peri2[0][0]), `has a perimeter of ${N}, but an area of ${peri2[0][0] * peri2[0][1]}`] as [string[], string]] : []),
      [recF(b, a + 1), `is a rectangle with an area of ${E(b, a + 1)} = ${b * (a + 1)}`], [recF(b - 1, a), `is a rectangle with an area of ${E(b - 1, a)} = ${(b - 1) * a}`]];
    const figs = shuffled(rnd, [[recF(b, a), ""] as [string[], string], ...wr.slice(0, 3)]).map(([cells, t], i) => ({ cells, t, name: LET[i] }));
    const k = figs.findIndex((f) => f.t === ""), why = `Figure ${LET[k]} is ${b} rows of ${a}: ${E(b, a)} = ${N} square units.`;
    return textQ(level, `${GRID1} Which figure is a rectangle with an area of ${N} square units?`, `Figure ${LET[k]}`, figs.filter((f) => f.t).map((f) => [`Figure ${f.name}`, `Figure ${f.name} ${f.t}. ${why}`]), `Figure ${LET[k]}. ${why}`, { pic: gridPic(figs.map(({ cells, name }) => ({ cells, name }))) });
  });
}
function crSqFig(rnd: Rnd, level: Level): Question {
  return re(() => {
    const s = int(rnd, 3, 5), N = s * s, alt = PAIRS(N, 9).filter(([x, y]) => x !== y && y >= 2), bl = blob(rnd, N, 6, 5);
    if (isRect(bl)) return undefined;
    const wr: [string[], string][] = [[recF(s - 1, s - 1), `is a square with an area of ${E(s - 1, s - 1)} = ${(s - 1) * (s - 1)}`], [recF(s + 1, s + 1), `is a square with an area of ${E(s + 1, s + 1)} = ${(s + 1) * (s + 1)}`],
      alt.length ? [recF(alt[0][1], alt[0][0]), `has an area of ${N}, but it is not a square`] : [bl, `has ${N} squares, but it is not a square`]];
    const figs = shuffled(rnd, [[recF(s, s), ""] as [string[], string], ...wr]).map(([cells, t], i) => ({ cells, t, name: LET[i] }));
    const k = figs.findIndex((f) => f.t === ""), why = `Figure ${LET[k]} has ${s} rows of ${s}: ${E(s, s)} = ${N} square units, and its sides are equal.`;
    return textQ(level, `${GRID1} Which figure is a square with an area of ${N} square units?`, `Figure ${LET[k]}`, figs.filter((f) => f.t).map((f) => [`Figure ${f.name}`, `Figure ${f.name} ${f.t}. ${why}`]), `Figure ${LET[k]}. ${why}`, { pic: gridPic(figs.map(({ cells, name }) => ({ cells, name }))) });
  });
}
function crSide(rnd: Rnd, level: Level): Question {
  const n = who(rnd), s = int(rnd, 4, 10), A = s * s, why = `A square has equal rows and columns: ${E(s, s)} = ${A}.`;
  return nq(level, `${n} has ${A} unit squares and uses all of them to make one square. How many squares long is each side of the square?`, s,
    [...if_(A % 4 === 0, A / 4, `${A} ${D} 4 finds a side from a perimeter of ${A}, not from an area. ${why}`), [A / 2 | 0, `Halving does not give a side. ${why}`], [A, `${A} is all the squares, the area. ${why}`]], `${s}. ${why}`);
}
const BIGP = (N: number) => PAIRS(N).filter(([, b]) => b >= 2);
function crPA(rnd: Rnd, level: Level): Question {
  const n = who(rnd);
  return re(() => {
    const N = int(rnd, 12, 60), p = BIGP(N);
    if (p.length < 2 || N > 100) return undefined;
    const [[a, b], [c]] = shuffled(rnd, p), P = 2 * (a + b), why = `${a} and ${b}: ${E(a, b)} = ${N}, and ${twice(a, b)}.`;
    return nq(level, `${n} makes a rectangle with an area of ${N} square units and a perimeter of ${P} units. How long is its longer side, in units?`, a,
      [[c, `A side of ${c} gives the area, but not a perimeter of ${P}. ${why}`], [b, `${b} is the shorter side. ${why}`], [a + b, `${a + b} is both sides together, half the perimeter. ${why}`]], `${a}. ${why}`);
  });
}
function crWhich(rnd: Rnd, level: Level): Question {
  return re(() => {
    const N = int(rnd, 12, 60), p = BIGP(N);
    if (p.length < 2) return undefined;
    const [[a, b], [c, d]] = shuffled(rnd, p), P = 2 * (a + b), o = (x: number, y: number) => `${x} by ${y}`, why = `${E(a, b)} = ${N}, and ${twice(a, b)}.`;
    return textQ(level, `Which rectangle has an area of ${N} square units and a perimeter of ${P} units?`, o(a, b),
      [[o(c, d), `Its area is ${N}, but its perimeter is ${2 * (c + d)}. ${why}`], [o(a + 1, b - 1), `Its perimeter is ${P}, but its area is ${(a + 1) * (b - 1)}. ${why}`], [o(a, b + 1), `Its area is ${a * (b + 1)}. ${why}`]], `${o(a, b)}. ${why}`);
  });
}

// ---- 16-5: the perimeter from the area ----
function fpSq(rnd: Rnd, level: Level): Question {
  const u = pick(rnd, units()), s = int(rnd, L3(level, 3, 5, 7), L3(level, 6, 8, 10)), A = s * s, P = 4 * s, why = `${E(s, s)} = ${A}, so each side is ${s}. Perimeter: ${E(4, s)} = ${P}.`;
  return nq(level, `A square has an area of ${A} square ${u.l}. What is its perimeter, in ${u.l}?`, P, [[A, `${A} is the area. ${why}`], [s, `${s} is one side; go all the way around. ${why}`], [2 * s, `That is only 2 sides. ${why}`]], `${P}. ${why}`);
}
function fpRect(rnd: Rnd, level: Level): Question {
  const u = pick(rnd, units()), [w, h] = re(() => { const w = int(rnd, L3(level, 3, 5, 6), 10), h = int(rnd, 2, 10); return w !== h ? [w, h] : undefined; }), A = w * h, P = 2 * (w + h);
  const why = `The missing side: ${A} ${D} ${w} = ${h}. Perimeter: ${twice(w, h)}.`;
  return nq(level, `The area of the rectangle is ${A} square ${u.l}. What is its perimeter, in ${u.l}?`, P,
    [[A, `${A} is the area. ${why}`], [h, `${h} is the missing side; now go around. ${why}`], [w + h, `That is only 2 sides. ${why}`], [2 * w + h, `One side was missed. ${why}`]], `${P}. ${why}`, { pic: rectL(w, h, u, true) });
}
function fpWord(rnd: Rnd, level: Level): Question {
  const [l, w] = re(() => { const l = int(rnd, L3(level, 4, 6, 7), 10), w = int(rnd, 2, 9); return w < l ? [l, w] : undefined; }), A = l * w, P = 2 * (l + w);
  const why = `The width: ${A} ${D} ${l} = ${w}. All around: ${twice(l, w)}.`;
  return nq(level, `${sys("A patio", "A rug")} shaped like a rectangle has an area of ${A} square ${BG().l}. It is ${l} ${BG().l} long. How many ${BG().l} of ${sys("edging", "trim")} go all the way around it?`, P,
    [[A, `${A} is the area. ${why}`], [l + w, `Trim goes around 4 sides, not 2. ${why}`], [2 * l + w, `One side was missed. ${why}`]], `${P}. ${why}`);
}
function fpSame(rnd: Rnd, level: Level): Question {
  const u = pick(rnd, units());
  return re(() => {
    const w = int(rnd, 2, 9), h = int(rnd, 2, 10);
    if (w === h || (w + h) % 2 || h < w) return undefined;
    const A = w * h, P = 2 * (w + h), s = P / 4, why = `The rectangle: ${A} ${D} ${w} = ${h} long, perimeter ${twice(w, h)}. The square: ${P} ${D} 4 = ${s}.`;
    return nq(level, `A rectangle has an area of ${A} square ${u.l} and is ${w} ${u.l} wide. A square has the same perimeter. How long is each side of the square, in ${u.l}?`, s,
      [[P, `${P} is the perimeter; divide it by 4. ${why}`], [h, `${h} is the rectangle's length. ${why}`], [P / 2, `${P / 2} is 2 sides of the square. ${why}`]], `${s}. ${why}`);
  });
}

// ---- 16-5: two figures compared ----
const SA = "Same area; A has the longer perimeter", SB = "Same area; B has the longer perimeter", PA_ = "Same perimeter; A has the greater area", PB_ = "Same perimeter; B has the greater area";
function cmTrue(rnd: Rnd, level: Level): Question {
  const u = pick(rnd, units());
  return re(() => {
    const sameArea = rnd() < 0.5, a = int(rnd, 2, L3(level, 9, 12, 15)), b = int(rnd, 2, 10);
    let c: number, d: number;
    if (sameArea) { const p = PAIRS(a * b).filter(([x, y]) => y >= 2 && !(x === Math.max(a, b) && y === Math.min(a, b))); if (!p.length) return undefined; [c, d] = pick(rnd, p); if (rnd() < 0.5) [c, d] = [d, c]; }
    else { c = int(rnd, 2, a + b - 2); d = a + b - c; if (c * d === a * b) return undefined; }
    const A1 = a * b, A2 = c * d, P1 = 2 * (a + b), P2 = 2 * (c + d);
    if (A1 === A2 && P1 === P2) return undefined;
    const R = sameArea ? (P1 > P2 ? SA : SB) : A1 > A2 ? PA_ : PB_, why = `A: area ${E(a, b)} = ${A1}, perimeter ${P1}. B: area ${E(c, d)} = ${A2}, perimeter ${P2}.`;
    return textQ(level, `Rectangle A is ${dot(by(a, b, u))} Rectangle B is ${dot(by(c, d, u))} Which is true?`, R, [SA, SB, PA_, PB_].filter((x) => x !== R).map((x) => [x, `Work out both areas and both perimeters. ${why}`]), `${dot(R)} ${why}`);
  });
}
function cmFig(rnd: Rnd, level: Level): Question {
  return re(() => {
    const a = blob(rnd, int(rnd, L3(level, 6, 7, 9), L3(level, 8, 10, 12)), 5, 4), sa = squares(a), b = recF(int(rnd, 2, 4), int(rnd, 3, 5)), sb = squares(b), pa = around(a), pb = around(b), d = pa - pb;
    if (sb <= sa || d <= 0) return undefined;
    const why = `Figure A: ${pa} units around. Figure B: ${pb} units around. ${pa} ${M} ${pb} = ${d}.`;
    return nq(level, `${GRID1} Figure B has the greater area. How much longer is the perimeter of figure A, in units?`, d,
      [[0, `The greater area does not mean the longer perimeter. ${why}`], [pa, `${pa} is the perimeter of figure A. ${why}`], [sb - sa, `That compares the areas. ${why}`]], `${d}. ${why}`, { pic: gridPic([{ cells: a, name: "A" }, { cells: b, name: "B" }]) });
  });
}
function cmArea(rnd: Rnd, level: Level): Question {
  const u = pick(rnd, units());
  return re(() => {
    if (rnd() < 0.5) {
      const s = int(rnd, L3(level, 7, 9, 11), L3(level, 10, 13, 16)), a = int(rnd, 1, Math.floor(s / 2)), c = int(rnd, 1, Math.floor(s / 2));
      if (c <= a) return undefined;
      const A = a * (s - a), B = c * (s - c), d = B - A, why = `A: ${E(s - a, a)} = ${A}. B: ${E(s - c, c)} = ${B}. ${B} ${M} ${A} = ${d}.`;
      return nq(level, `Rectangle A is ${dot(by(s - a, a, u))} Rectangle B is ${dot(by(s - c, c, u))} Both have a perimeter of ${2 * s} ${u.l}. How much greater is the area of rectangle B, in square ${u.l}?`, d,
        [[0, `The same perimeter does not mean the same area. ${why}`], [B, `${B} is the area of B. ${why}`], [A, `${A} is the area of A. ${why}`]], `${d}. ${why}`);
    }
    const N = int(rnd, 12, L3(level, 36, 60, 72)), p = BIGP(N);
    if (p.length < 2) return undefined;
    const [x, y] = shuffled(rnd, p), [A, B] = x[0] > y[0] ? [x, y] : [y, x], PA = 2 * (A[0] + A[1]), PB = 2 * (B[0] + B[1]), d = PA - PB, why = `A: ${twice(A[0], A[1])}. B: ${twice(B[0], B[1])}. ${PA} ${M} ${PB} = ${d}.`;
    return nq(level, `Rectangle A is ${dot(by(A[0], A[1], u))} Rectangle B is ${dot(by(B[0], B[1], u))} Both have an area of ${N} square ${u.l}. How much longer is the perimeter of rectangle A, in ${u.l}?`, d,
      [[0, `The same area does not mean the same perimeter. ${why}`], [PA, `${PA} is the perimeter of A. ${why}`], [PB, `${PB} is the perimeter of B. ${why}`]], `${d}. ${why}`);
  });
}

// ---- 16-6: perimeter stories that need reasoning ----
function rsLeft(rnd: Rnd, level: Level): Question {
  const n = who(rnd), [R, s] = re(() => { const R = int(rnd, 10, 20) * 10, s = int(rnd, 11, 30); return 4 * s < R - 5 ? [R, s] : undefined; }), d = R - 4 * s;
  const why = `Once around the card: ${E(4, s)} = ${dot(len(4 * s, SM()))} ${R} ${M} ${4 * s} = ${d}.`;
  return nq(level, `${n} has ${R} ${SM().ab} of ribbon and glues it once around a square card with sides of ${dot(len(s, SM()))} How many ${SM().l} of ribbon are left?`, d,
    [[4 * s, `${4 * s} is the ribbon used; take it away from ${R}. ${why}`], [R - s, `All 4 sides need ribbon. ${why}`], [R - 2 * s, `All 4 sides need ribbon, not 2. ${why}`]], `${d}. ${why}`, {}, 250);
}
function rsLess(rnd: Rnd, level: Level): Question {
  const l = int(rnd, L3(level, 15, 20, 25), L3(level, 25, 35, 45)), d = int(rnd, 4, l - 6), w = l - d, P = 2 * (l + w);
  const why = `The width: ${l} ${M} ${d} = ${w}. Perimeter: ${twice(l, w)}.`;
  return nq(level, `A pool shaped like a rectangle is ${l} ${BG().ab} long. Its width is ${d} ${BG().ab} less than its length. What is its perimeter, in ${BG().l}?`, P,
    [[l + w, `That is only 2 sides. ${why}`], [2 * (l + l + d), `The width is ${d} less, not ${d} more. ${why}`], [2 * l + w, `One width was missed. ${why}`], [4 * l, `The width is not ${l}. ${why}`]], `${P}. ${why}`, {}, 300);
}
function rsTiles(rnd: Rnd, level: Level): Question {
  const n = who(rnd), k = int(rnd, 3, L3(level, 4, 5, 6)), s = int(rnd, 2, 9), L = k * s, P = 2 * (L + s);
  const why = `The tiles make a rectangle ${E(k, s)} = ${L} ${SM().ab} long and ${s} ${SM().ab} wide: ${twice(L, s)}.`;
  return nq(level, `${n} puts ${k} square tiles with sides of ${len(s, SM())} in a row, side by side. What is the perimeter of the rectangle they make, in ${SM().l}?`, P,
    [[4 * k * s, `The sides that touch are inside; they are not part of the perimeter. ${why}`], [L + s, `That is only 2 sides. ${why}`], [2 * L, `The 2 short sides count too. ${why}`]], `${P}. ${why}`, {}, 250);
}
function rsSqSame(rnd: Rnd, level: Level): Question {
  return re(() => {
    const l = int(rnd, 12, 40), w = int(rnd, 4, 30);
    if (w >= l || (l + w) % 2 || 2 * (l + w) > 100) return undefined;
    const P = 2 * (l + w), s = P / 4, why = `The rectangle: ${twice(l, w)}. The square: ${P} ${D} 4 = ${s}.`;
    return nq(level, `A garden shaped like a rectangle is ${l} ${BG().ab} long and ${w} ${BG().ab} wide. A square garden has the same perimeter. How long is each side of the square garden, in ${BG().l}?`, s,
      [[P, `${P} is the perimeter; divide it by 4. ${why}`], [l + w, `${l + w} is 2 sides of the square. ${why}`], [l, `The square's sides are not the rectangle's length. ${why}`]], `${s}. ${why}`);
  });
}
function rsMore(rnd: Rnd, level: Level): Question {
  const [a, b] = two(rnd);
  return re(() => {
    const s = int(rnd, 8, 25), l = int(rnd, 12, 45), w = int(rnd, 6, 30), R = 2 * (l + w), S = 4 * s, d = R - S;
    if (w >= l || d < 4) return undefined;
    const why = `${a}: ${E(4, s)} = ${S} ${dot(BG().ab)} ${b}: ${twice(l, w)} ${dot(BG().ab)} ${R} ${M} ${S} = ${d}.`;
    return nq(level, `${a}'s garden is a square with sides of ${dot(len(s, BG()))} ${b}'s garden is ${l} ${BG().ab} long and ${w} ${BG().ab} wide. How many more ${BG().l} of fence does ${b} need than ${a} to go all around?`, d,
      [[R, `${R} is ${b}'s fence; now compare. ${why}`], [S, `${S} is ${a}'s fence. ${why}`], [l + w - s, `That compares only some sides. ${why}`]], `${d}. ${why}`, {}, 300);
  });
}

// ---- 16-6: area or perimeter? ----
type Job = { t: (n: string, l: number, w: number) => string; area: boolean; u: () => U };
const ab = (x: number, u: U) => `${x} ${u.ab}`;
const JOBS: Job[] = [
  { area: true, u: BG, t: (n, l, w) => `${n} puts carpet on a floor ${ab(l, BG())} long and ${ab(w, BG())} wide. How much carpet covers the whole floor?` },
  { area: true, u: BG, t: (n, l, w) => `${n} plants grass on a lawn ${ab(l, BG())} long and ${ab(w, BG())} wide. How much ground does the grass cover?` },
  { area: true, u: BG, t: (n, l, w) => `${n} paints a wall ${ab(l, BG())} long and ${ab(w, BG())} high. How much wall gets paint?` },
  { area: true, u: SM, t: (n, l, w) => `${n} covers a tray ${ab(l, SM())} long and ${ab(w, SM())} wide with paper. How much paper covers the tray?` },
  { area: false, u: BG, t: (n, l, w) => `${n} puts a fence around a garden ${ab(l, BG())} long and ${ab(w, BG())} wide. How much fence goes all around?` },
  { area: false, u: BG, t: (n, l, w) => `${n} sews trim around the edge of a ${sys("stage curtain", "rug")} ${ab(l, BG())} long and ${ab(w, BG())} wide. How much trim is needed?` },
  { area: false, u: BG, t: (n, l, w) => `${n} puts a border around a ${sys("playground", "board")} ${ab(l, BG())} long and ${ab(w, BG())} wide. How much border goes around it?` },
  { area: false, u: SM, t: (n, l, w) => `${n} glues ribbon around a card ${ab(l, SM())} long and ${ab(w, SM())} wide. How much ribbon is needed?` },
];
function chNeed(rnd: Rnd, level: Level): Question {
  const j = pick(rnd, JOBS), n = who(rnd), [l, w] = re(() => { const l = level === "hard" ? int(rnd, 11, 19) : int(rnd, 4, 10), w = int(rnd, 2, level === "hard" ? 5 : 9); return w < l && l * w !== 2 * (l + w) ? [l, w] : undefined; });
  const u = j.u(), A = l * w, P = 2 * (l + w), sq = (x: number) => `${x} sq ${u.ab}`, ln = (x: number) => `${x} ${u.ab}`;
  const R = j.area ? sq(A) : ln(P), why = j.area ? `It covers the inside: that is the area, ${E(l, w)} = ${A} square ${u.l}.` : `It goes around the edge: that is the perimeter, ${twice(l, w)} ${u.l}.`;
  const wr: [string, string][] = j.area
    ? [[ln(P), `${P} ${u.l} goes around the edge; the job covers the inside. ${why}`], [ln(A), `Area is in square units. ${why}`], [sq(P), `${P} is the perimeter, not the area. ${why}`], [sq(l + w), `Adding the sides does not give the area. ${why}`]]
    : [[sq(A), `${A} square ${u.l} covers the inside; the job goes around. ${why}`], [sq(P), `A length around is in ${u.l}, not square ${u.l}. ${why}`], [ln(l + w), `That goes along only 2 sides. ${why}`], [ln(A), `Multiplying the sides gives the area, not the length around. ${why}`]];
  return textQ(level, j.t(n, l, w), R, wr, `${dot(R)} ${why}`);
}
const PER_JOBS = ["A fence around a yard", "Trim around a rug", "A frame around a photo", "Ribbon around a card", "A border around a board"];
const AREA_JOBS = ["Carpet for a floor", "Paint for a wall", "Grass seed for a lawn", "Tiles for a kitchen floor", "Paper to cover a desk"];
function chJob(which: "perimeter" | "area"): Gen {
  return (rnd, level) => {
    const [mine, other] = which === "perimeter" ? [PER_JOBS, AREA_JOBS] : [AREA_JOBS, PER_JOBS], R = pick(rnd, mine);
    const why = which === "perimeter" ? `${R} goes around the edge: that is the perimeter.` : `${R} covers the inside: that is the area.`;
    return textQ(level, `Which job needs the ${which}?`, R, shuffled(rnd, other).slice(0, 3).map((o) => [o, `${o} ${which === "perimeter" ? "covers the inside: that is area" : "goes around the edge: that is perimeter"}. ${why}`]), `${dot(R)} ${why}`);
  };
}

// ---- 16-6: costs ----
function coFence(rnd: Rnd, level: Level): Question {
  const n = who(rnd), c = int(rnd, 2, 9), [l, w] = re(() => { const l = int(rnd, L3(level, 6, 10, 15), L3(level, 15, 25, 35)), w = int(rnd, 3, 20); return w < l && (l + w) % 5 === 0 && 2 * (l + w) <= 100 ? [l, w] : undefined; });
  const P = 2 * (l + w), T = P * c, why = `The fence: ${twice(l, w)} ${dot(BG().ab)} The cost: ${E(P, c)} = ${T} dollars.`;
  return nq(level, `Fence costs $${c} for each ${BG().one}. ${n}'s garden is ${l} ${BG().ab} long and ${w} ${BG().ab} wide. How many dollars does a fence all around the garden cost?`, T,
    [[P, `${P} is the ${BG().l} of fence; multiply by ${c}. ${why}`], [(l + w) * c, `That fences only 2 sides. ${why}`], ...if_(l * w * c <= 1000, l * w * c, `That uses the area; a fence goes around. ${why}`), [P * (c - 1), `Check the price: $${c} for each ${BG().one}. ${why}`]], `${T}. ${why}`, {}, 1000);
}
function coCarpet(rnd: Rnd, level: Level): Question {
  const n = who(rnd), c = int(rnd, 2, 9), [l, w] = re(() => { const l = int(rnd, L3(level, 3, 5, 6), 10), w = int(rnd, 2, 9), A = l * w; return w < l && (A % 10 === 0 || (A > 10 && A < 20)) ? [l, w] : undefined; });
  const A = l * w, P = 2 * (l + w), T = A * c, why = `The floor: ${E(l, w)} = ${A} square ${BG().l}. The cost: ${E(A, c)} = ${T} dollars.`;
  return nq(level, `Carpet costs $${c} for each square ${BG().one}. ${n}'s room is ${l} ${BG().ab} long and ${w} ${BG().ab} wide. How many dollars does carpet for the whole floor cost?`, T,
    [[P * c, `That uses the perimeter; carpet covers the floor. ${why}`], [A, `${A} is the square ${BG().l}; multiply by ${c}. ${why}`], [(l + w) * c, `Adding the sides does not give the area. ${why}`], [A * (c + 1), `Check the price: $${c} for each square ${BG().one}. ${why}`]], `${T}. ${why}`, {}, 1000);
}
function coBoth(rnd: Rnd, level: Level): Question {
  return re(() => {
    const l = int(rnd, 4, 10), w = int(rnd, 2, 9), c1 = int(rnd, 2, 9), c2 = int(rnd, 2, 9), P = 2 * (l + w), A = l * w;
    if (w >= l || c1 === c2 || P % 10 || A % 10 || P * c1 + A * c2 > 1000) return undefined;
    const F = P * c1, S = A * c2, T = F + S, why = `The fence: ${P} ${BG().ab} ${X} $${c1} = ${F}. The seed: ${A} square ${BG().l} ${X} $${c2} = ${S}. ${F} + ${S} = ${T}.`;
    return nq(level, `A garden is ${l} ${BG().ab} long and ${w} ${BG().ab} wide. Fence costs $${c1} for each ${BG().one}, and grass seed costs $${c2} for each square ${BG().one}. How many dollars do the fence around the garden and the seed for all of it cost together?`, T,
      [[F, `${F} is only the fence. ${why}`], [S, `${S} is only the seed. ${why}`], [P * c2 + A * c1, `The two prices were swapped. ${why}`]], `${T}. ${why}`, {}, 1000);
  });
}
function coCheap(rnd: Rnd, level: Level): Question {
  const n = who(rnd);
  return re(() => {
    const l = int(rnd, 10, 35), w = int(rnd, 5, 20), a = int(rnd, 4, 9), b = int(rnd, 2, a - 1), P = 2 * (l + w);
    if (w >= l || (l + w) % 5 || P > 100) return undefined;
    const d = P * (a - b), why = `The fence: ${twice(l, w)} ${dot(BG().ab)} Fence A: ${E(P, a)} = ${P * a}. Fence B: ${E(P, b)} = ${P * b}. ${P * a} ${M} ${P * b} = ${d}.`;
    return nq(level, `${n} wants a fence around a garden ${l} ${BG().ab} long and ${w} ${BG().ab} wide. Fence A costs $${a} for each ${BG().one}, and fence B costs $${b} for each ${BG().one}. How many dollars less does fence B cost?`, d,
      [[P * a, `${P * a} is the cost of fence A. ${why}`], [P * b, `${P * b} is the cost of fence B. ${why}`], [a - b, `$${a - b} less for each ${BG().one}; multiply by the ${P} ${BG().l}. ${why}`]], `${d}. ${why}`, {}, 1000);
  });
}

const T16 = {
  grid: Q6(gpFig, gpFig, gpWhich, gpFig, gpDiff, gpFig),
  rect: Q6(rxAll, rxAll, rxMiss, rxU, rxMiss, rxU),
  rc: Q6(rcTwo, rcExpr, rcTwo, rcExpr, rcBig, rcText),
  pr: Q6(prSq, prExpr, prRect, prSq, prTimes, prRect),
  po: Q6(poEq, poAll, poEq, poAll, poCmp, poAll),
  wp: Q6(wpFence, wpRibbon, wpFlag, wpFence, wpLaps, wpWall),
  ms: Q6(msSq, msEq, msPoly, msRect, msPoly, msL),
  mw: Q6(mwSq, mwRect, mwFence, mwRect, mwTwice, mwWall),
  sp: Q6(spPair, spMost("greatest"), spSame, spPair, spMost("smallest"), spCount),
  fa: Q6(faSq, faRect, faWord, faRect, faCmp, faWord),
  sa: Q6(saPair, saMost("greatest"), saSame, saPair, saMost("smallest"), saSq),
  cr: Q6(crFig, crSqFig, crFig, crSide, crPA, crWhich),
  fp: Q6(fpSq, fpRect, fpWord, fpRect, fpSame, fpWord),
  cm: Q6(cmTrue, cmFig, cmArea, cmTrue, cmFig, cmArea),
  rs: Q6(rsLeft, rsLess, rsTiles, rsSqSame, rsMore, rsTiles),
  ch: Q6(chNeed, chJob("perimeter"), chNeed, chJob("area"), chNeed, chNeed),
  co: Q6(coFence, coCarpet, coFence, coCarpet, coBoth, coCheap),
};

// ---- Topic 16 introductions (other numbers than the questions'; no + or − between numbers, no result in bold) ----
const I = (heading: string, text: string): IntroPart => ({ heading, text });
const T16I = {
  grid: [I("Perimeter on a grid", "Perimeter is the distance all the way around a flat figure. On grid paper each square has sides of 1 unit. Count the outside sides of the squares, one by one, all the way around; mark where you start. Where the figure goes in, count the sides in and out too. The squares inside give the area, not the perimeter. The rectangle around a figure can have a shorter perimeter than the figure. To compare, find both perimeters, then take the shorter away."), ex("A row of 40 squares has 40 sides on top, 40 below and 1 at each end: a perimeter of 82 units.")],
  rect: [I("Perimeter of figures made of rectangles", "Add the lengths of all the sides. Count the sides first, so none is missed or counted twice. When a side has no length, find it from the others: across, the top sides together are as long as the bottom; up and down, the sides on one side together are as long as the other side. A cut-out in the middle of a side adds its 2 inside sides, so the figure goes further around than the rectangle around it. The area is the squares inside, not the length around."), ex("A bottom of 52 m with a top part of 30 m: the other top part is 22 m.")],
  rc: [I("Perimeter of rectangles", "A rectangle has 2 lengths and 2 widths, and opposite sides are equal. Add all 4 sides, or multiply: 2 × length, then 2 × width, then put them together. The 2 sides with no number written are as long as the sides across from them. Length × width gives the area, not the perimeter. One length and one width give only half the way around."), ex("A rectangle 120 cm by 75 cm: 2 × 120 = 240 and 2 × 75 = 150, so the perimeter is 390 cm.")],
  pr: [I("Use the properties of squares and rectangles", "A square has 4 equal sides: its perimeter is 4 × side. A rectangle has 2 pairs of equal sides: 2 × length and 2 × width, put together. Multiplying the side by itself gives the area, not the perimeter. When a rectangle is some times as long as it is wide, find the length first: the times × the width."), ex("A square with sides of 60 m: 4 × 60 = 240 m. A rectangle 3 times as long as its width of 50 m is 150 m long; its perimeter is 400 m.")],
  po: [I("Perimeter of polygons", "The perimeter of any polygon is the sum of all its sides: 3 for a triangle, 4 for a quadrilateral, 5 for a pentagon, 6 for a hexagon, 8 for an octagon. Point to each side as you add it. When all sides are the same length, multiply: the number of sides × the length of one side. To compare two polygons, find both perimeters, then take the shorter away."), ex("A hexagon with 6 sides of 50 cm: 6 × 50 = 300 cm. A triangle with sides of 60, 70 and 80 cm has a perimeter of 210 cm.")],
  wp: [I("Perimeter stories", "A fence, a ribbon or a trim that goes all the way around something is a perimeter. Find the shape and the lengths of its sides, then add all of them. A side along a wall needs no fence: leave it out. Going around more than once: multiply the perimeter by the number of times. The area is not asked: a fence does not cover the inside."), ex("A yard 70 m by 50 m has a perimeter of 240 m. Two times around is 480 m.")],
  ms: [I("Find a missing side", "When you know the perimeter and all sides but one, add the known sides and take them away from the perimeter. A square: perimeter ÷ 4. All sides equal: perimeter ÷ the number of sides. A rectangle: take away the 2 sides you know; the 2 equal sides that are left share what is left, so halve it."), ex("A square with a perimeter of 320 cm has sides of 80 cm. A rectangle with a perimeter of 300 cm and a long side of 100 cm: 300 take away 200 leaves 100, so each short side is 50 cm.")],
  mw: [I("Missing sides in stories", "Draw the shape and write the lengths you know. A square: the perimeter ÷ 4. A rectangle: take away the 2 sides you know, then halve what is left. When the length is 2 times the width, going around makes 6 widths: perimeter ÷ 6. A fence along 3 sides: take away the one long side; the 2 widths are left."), ex("A field with a perimeter of 600 m and a length of 200 m: 600 take away 400 leaves 200, so it is 100 m wide.")],
  sp: [I("The same perimeter, different areas", "Rectangles can have the same perimeter and different areas. Half the perimeter is a length and a width together; each way to split it is a rectangle. The closer a rectangle is to a square, the greater its area; the longer and thinner, the smaller. A rectangle turned is the same rectangle."), ex("A perimeter of 40 units: 19 by 1 has an area of 19, 15 by 5 an area of 75, 10 by 10 an area of 100.")],
  fa: [I("Find the area from the perimeter", "First find the sides, then multiply. A square: perimeter ÷ 4 is a side, then side × side. A rectangle: take away the 2 sides you know, halve what is left for the missing side, then length × width. The perimeter itself is not the area."), ex("A square with a perimeter of 48 cm has sides of 12 cm and an area of 144 square cm.")],
  sa: [I("The same area, different perimeters", "Rectangles can have the same area and different perimeters. Find two numbers that multiply to the area: each pair is a rectangle. The longer and thinner a rectangle, the longer its perimeter; the closer to a square, the shorter. Work out each perimeter to compare. A rectangle turned is the same rectangle."), ex("An area of 144 square units: 144 by 1 has a perimeter of 290, 16 by 9 of 50, 12 by 12 of 48.")],
  cr: [I("Make rectangles and squares with an area", "A rectangle with a given area has rows of the same length: rows × squares in a row is the area. A square has as many rows as squares in a row. A figure with the right number of squares is not a rectangle when its rows are not equal. A perimeter can choose between rectangles with the same area: the 2 sides together are half the perimeter."), ex("Area 120 and perimeter 46: 15 by 8, since 15 × 8 = 120 and 15 and 8 make 23, half of 46.")],
  fp: [I("Find the perimeter from the area", "First find the missing side: area ÷ the side you know. A square: find the number that times itself makes the area. Then go all the way around: 2 × length and 2 × width, or 4 × side. The area is not the perimeter. For a square with the same perimeter as a rectangle, divide that perimeter by 4."), ex("A rectangle of 120 square m, 8 m wide, is 15 m long; its perimeter is 46 m.")],
  cm: [I("Compare area and perimeter", "To compare two figures, find both areas and both perimeters. Two figures with the same area can have different perimeters, and two with the same perimeter can have different areas. A figure with a greater area can still have the shorter perimeter. Compare one measure at a time, then take the smaller away to find how much more."), ex("A rectangle 12 by 2 has an area of 24 and a perimeter of 28; 6 by 4 has the same area and a perimeter of 20.")],
  rs: [I("Reason about perimeter", "Draw the story. Find each side first: a width a few less than the length, tiles put side by side make one long rectangle, and sides that touch are inside, not around it. A square with the same perimeter as a rectangle: perimeter ÷ 4. Ribbon left: the ribbon you have take away the perimeter. To compare two fences, find both perimeters."), ex("12 square tiles with sides of 10 cm in a row make a rectangle 120 cm by 10 cm: a perimeter of 260 cm.")],
  ch: [I("Area or perimeter?", "Ask: does the job go around the edge, or cover the inside? Fences, frames, ribbon, trim and borders go around: perimeter, in units of length such as meters or centimeters. Carpet, paint, tiles, grass and paper cover: area, in square units such as square meters or square centimeters. Then work it out: add the sides for the perimeter, multiply length × width for the area."), ex("A hall 20 m by 15 m: a border goes 70 m around; a carpet covers 300 square meters.")],
  co: [I("Costs with area and perimeter", "Find what is bought: a fence or a trim goes around, so find the perimeter; carpet, tiles or seed cover, so find the area. Then multiply by the price for each meter or each square unit. For two things, find each cost, then put them together. To compare two prices, multiply each, or multiply the difference by the length."), ex("A fence of 120 m at $3 for each meter costs $360. A floor of 200 square meters at $2 for each square meter costs $400.")],
};

/** The US introductions: the Metric ones with US units, the same numbers (centimeter → inch, meter → foot). */
const usText = (t: string) => t
  .replace(/\bsquare (centimeters|cm)\b/g, "square inches").replace(/\bsquare (meters|m)\b/g, "square feet").replace(/\bsquare meter\b/g, "square foot")
  .replace(/\bcentimeters\b/g, "inches").replace(/\bcentimeter\b/g, "inch").replace(/\bmeters\b/g, "feet").replace(/\bmeter\b/g, "foot")
  .replace(/(\d) cm\b\.?/g, "$1 in.").replace(/(\d) m\b/g, "$1 ft");
const usIntro = (l: IntroPart[]): IntroPart[] => l.map((p) => ({ heading: usText(p.heading), text: usText(p.text) }));
/** A chapter in both systems. */
const CU = (id: string, intro: IntroPart[], quiz: (rnd: Rnd) => Question[]): GkChapter => {
  const ch = C(id, intro, quiz);
  return { ...ch, us: { intro: usIntro(intro), quiz: C(id, intro, usQuiz(quiz)).quiz } };
};

export const CHAPTERS: GkChapter[] = [
  CU("16.1.1", T16I.grid, T16.grid),
  CU("16.1.2", T16I.rect, T16.rect),
  CU("16.1.3", T16I.rc, T16.rc),
  CU("16.2.1", T16I.pr, T16.pr),
  CU("16.2.2", T16I.po, T16.po),
  CU("16.2.3", T16I.wp, T16.wp),
  CU("16.3.1", T16I.ms, T16.ms),
  CU("16.3.2", T16I.mw, T16.mw),
  CU("16.4.1", T16I.sp, T16.sp),
  CU("16.4.2", T16I.fa, T16.fa),
  CU("16.5.1", T16I.sa, T16.sa),
  C("16.5.2", T16I.cr, T16.cr),
  CU("16.5.3", T16I.fp, T16.fp),
  CU("16.5.4", T16I.cm, T16.cm),
  CU("16.6.1", T16I.rs, T16.rs),
  CU("16.6.2", T16I.ch, T16.ch),
  CU("16.6.3", T16I.co, T16.co),
];
