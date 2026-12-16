// Math mode M9, Grade 3 Topic 6
// ==== Topic 6: Connect Area to Multiplication and Addition. Grade 2 Topic 13 tiles rectangles with squares and counts
// them by rows and columns (repeated addition); Grade 3 Topics 1 to 5 give every multiplication and division fact to
// 10 × 10 and the distributive property. Topic 6 brings area (Common Core 3.MD.C.5, 3.MD.C.6, 3.MD.C.7a-d): area as the
// number of unit squares that cover a figure (no gaps, no overlaps), figures made and changed to a given area, other
// units (triangles, half squares, big tiles) and changing between them, figures picked by their area or with the same
// area, square centimeters, meters, inches and feet and the best unit, half squares on grid paper, length × width for
// rectangles and squares, missing sides (÷, a square's side, sides 1 apart, the same area as another rectangle), area
// stories (tiles, boxes of tiles, two places), multiplying rows by squares in a row, a rectangle split into two parts
// (the distributive property: the whole, a part, a side, the split that fits), figures split into 2 or 3 rectangles or
// found as a rectangle take away a cut-out, rectangles with missing squares (the corner counted once) and the area
// between two rectangles (a path all around). Common mistakes are the wrong answers: the length around for the area,
// sides added for multiplied, the rectangle around a figure, squares for triangles, half squares as whole ones, a side
// taken away from the area. Grade 3's own story sentences; the introductions use sides of 11 to 15 and areas past 100,
// with no sum or difference written with + or − and no result in bold. New pictures: `figs`, `rlab`
// (src/render/art-g3.ts); `area` from Topic 5. ====
import type { CountPic } from "../../render/art-count";
import type { Fig } from "../../render/art-g3";
import { ex, type GkChapter, int, NAMES, pick, type Rnd, shuffled, six } from "../gk";
import type { IntroPart, Level, Question } from "../course";
import { textQ } from "../g1";
import { C, M, nq, re, X } from "./shared";
import { both, isUS, sys } from "../both";

type Gen = (rnd: Rnd, level: Level) => Question;
const Q6 = (...f: Gen[]) => (rnd: Rnd): Question[] => six((i, level) => f[i](rnd, level));
const who = (rnd: Rnd) => pick(rnd, NAMES);
const L3 = (lv: Level, e: number, m: number, h: number) => (lv === "easy" ? e : lv === "medium" ? m : h);
const sqs = (n: number) => `${n} square${n === 1 ? "" : "s"}`;
const rowsOf = (r: number, c: number) => `${r} row${r === 1 ? "" : "s"} of ${c}`;
const E = (a: number, b: number) => `${a} ${X} ${b}`;

// ---- units ----
type U = { l: string; one: string; ab: string };
const CM: U = { l: "centimeters", one: "centimeter", ab: "cm" }, MT: U = { l: "meters", one: "meter", ab: "m" };
const IN: U = { l: "inches", one: "inch", ab: "in." }, FT: U = { l: "feet", one: "foot", ab: "ft" };
/** Metric and US (owner, 11 Dec 2026): the units of the version being made (src/math/both.ts). */
const SM = (): U => (isUS() ? IN : CM), BG = (): U => (isUS() ? FT : MT);
const units = () => [SM(), BG()];
const len = (n: number, u: U) => `${n} ${u.ab}`;
const sq = (n: number, u: U) => `${n} sq ${u.ab}`;
/** "10 sq in. Why" (no second period after "in."). */
const say = (R: string, why: string) => `${R}${R.endsWith(".") ? "" : "."} ${why}`;

// ---- figures of unit squares ----
const LET = ["A", "B", "C", "D"];
const rect = (r: number, c: number, ch = "#") => Array.from({ length: r }, () => ch.repeat(c));
/** The area of a figure: a square is 1, a half square ("1" to "4") is a half. */
export const figArea = (cells: string[]) => [...cells.join("")].reduce((a, ch) => a + ("#xo".includes(ch) ? 1 : "1234".includes(ch) ? 0.5 : 0), 0);
const full = (cells: string[], r: number, c: number) => "#xo".includes(cells[r]?.[c] ?? " ");
/** The unit sides around the squares of a figure (its length around). */
const around = (cells: string[]) => { let n = 0; cells.forEach((row, r) => [...row].forEach((_, c) => { if (full(cells, r, c)) for (const [dr, dc] of [[0, 1], [1, 0], [0, -1], [-1, 0]]) if (!full(cells, r + dr, c + dc)) n++; })); return n; };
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
/** k half squares put in empty cells next to the figure, each with a whole side on one of its squares (k even). */
function withHalves(rnd: Rnd, cells0: string[], k: number): string[] | undefined {
  const g = [" ".repeat(cells0[0].length + 2), ...cells0.map((r) => ` ${r} `), " ".repeat(cells0[0].length + 2)].map((r) => [...r]);
  // the half square in a cell right of, left of, under or over a square: its whole side lies on that square
  const kinds: [number, number, string[]][] = [[0, -1, ["1", "4"]], [0, 1, ["2", "3"]], [-1, 0, ["1", "2"]], [1, 0, ["3", "4"]]];
  const spots = shuffled(rnd, g.flatMap((row, r) => row.map((_, c) => [r, c] as [number, number]).filter(([, c]) => row[c] === " ")));
  let put = 0;
  for (const [r, c] of spots) {
    if (put === k) break;
    const ok = kinds.filter(([dr, dc]) => g[r + dr]?.[c + dc] === "#");
    if (!ok.length) continue;
    g[r][c] = pick(rnd, pick(rnd, ok)[2]);
    put++;
  }
  if (put < k) return undefined;
  const rows = g.map((r) => r.join(""));
  const used = (s: string) => s.trim().length > 0, top = rows.findIndex(used), bot = rows.length - 1 - [...rows].reverse().findIndex(used);
  const cols = rows[0].length, colUsed = (c: number) => rows.some((r) => r[c] !== " ");
  let c0 = 0, c1 = cols - 1;
  while (!colUsed(c0)) c0++;
  while (!colUsed(c1)) c1--;
  return rows.slice(top, bot + 1).map((r) => r.slice(c0, c1 + 1));
}
/** Figures with these areas (whole squares), shapes all different, named A, B, C, D. */
const figsOf = (rnd: Rnd, areas: number[], W: number, H: number): Fig[] => re(() => {
  const l = areas.map((n, i) => ({ cells: blob(rnd, n, W, H), name: LET[i] }));
  return new Set(l.map((f) => f.cells.join("|"))).size === l.length ? l : undefined;
});
const fp = (figs: Fig[], extra: Partial<{ unit: "tri" | "half"; grid: boolean; outline: boolean }> = {}): CountPic => ({ kind: "figs", figs, ...extra });
const one = (cells: string[], extra: Partial<{ unit: "tri" | "half"; grid: boolean; outline: boolean }> = {}) => fp([{ cells }], extra);
const rowCounts = (cells: string[]) => cells.map((r) => [...r].filter((ch) => "#xo".includes(ch)).length);

// ---- 6-1: area of figures made of unit squares ----
function cvArea(rnd: Rnd, level: Level): Question {
  const n = int(rnd, L3(level, 5, 10, 15), L3(level, 9, 15, 22)), f = blob(rnd, n, L3(level, 4, 5, 6), L3(level, 4, 5, 5)), box = f.length * f[0].length, p = around(f);
  const why = `Count the squares row by row: ${rowCounts(f).join(", ")}. ${n} unit squares cover ${n} square units.`;
  return nq(level, "The figure is made of unit squares. What is its area in square units?", n, [[p, `${p} is the number of unit sides around the figure. Area counts the squares that cover it. ${why}`], [box, `${box} is the area of the whole rectangle around the figure, empty squares too. ${why}`]], `${n}. ${why}`, { pic: one(f) });
}
function cvPart(rnd: Rnd, level: Level): Question {
  const n = int(rnd, 7, 10), k = int(rnd, 2, 5), f0 = blob(rnd, n, 4, 4), spots = shuffled(rnd, f0.flatMap((row, r) => [...row].map((ch, c) => (ch === "#" ? r * 10 + c : -1)).filter((x) => x >= 0))).slice(0, k);
  const f = f0.map((row, r) => [...row].map((ch, c) => (spots.includes(r * 10 + c) ? "x" : ch)).join(""));
  const why = `Count only the blue squares: ${k} blue unit squares cover ${k} square units.`;
  return nq(level, "What is the area of the blue part of the figure, in square units?", k, [[n, `${n} is the area of the whole figure. ${why}`], [n - k, `${n - k} is the area of the yellow part. ${why}`]], `${k}. ${why}`, { pic: one(f) });
}
function cvMost(rnd: Rnd, level: Level): Question {
  const b = int(rnd, 6, 9), l = figsOf(rnd, shuffled(rnd, [b, b + 1, b + 2, b + 3]), 4, 4), top = l.reduce((m, f) => (figArea(f.cells) > figArea(m.cells) ? f : m));
  const R = `Figure ${top.name}`, why = `${l.map((f) => `figure ${f.name} has ${figArea(f.cells)}`).join(", ")} square units.`.replace(/^f/, "F");
  return textQ(level, "Which figure has the greatest area?", R, l.filter((f) => f !== top).map((f): [string, string] => [`Figure ${f.name}`, `Figure ${f.name} has an area of ${figArea(f.cells)} square units, less than figure ${top.name}'s ${figArea(top.cells)}. Count the squares, not how wide or tall a figure looks.`]), say(R, why), { pic: fp(l) });
}
function cvDiff(rnd: Rnd, level: Level): Question {
  const a = int(rnd, 11, 16), d = int(rnd, 2, 5), l = figsOf(rnd, [a, a - d], 5, 4), why = `Figure A has ${a} square units and figure B has ${a - d}: ${a} ${M} ${a - d} = ${d}.`;
  return nq(level, "How much greater is the area of figure A than the area of figure B, in square units?", d, [[a, `${a} is the area of figure A. Take away the area of figure B. ${why}`], [a - d, `${a - d} is the area of figure B. ${why}`], [2 * a - d, `${2 * a - d} is both areas together; find the difference. ${why}`]], `${d}. ${why}`, { pic: fp(l) });
}

// ---- 6-1: figures with a given area ----
function mkAdd(rnd: Rnd, level: Level): Question {
  const m = int(rnd, 4, 8), k = int(rnd, 2, 5), N = m + k, nm = who(rnd), f = blob(rnd, m, 4, 4), why = `The figure has ${m} squares; ${k} more make ${N}.`;
  return nq(level, `${nm} wants a figure with an area of ${N} square units. How many more unit squares must ${nm} add to this figure?`, k, [[N, `${N} is the area ${nm} wants. ${why}`], [m, `${m} is the area of the figure now. ${why}`], [N + m, `Do not put the two areas together: find how many more. ${why}`]], `${k}. ${why}`, { pic: one(f) });
}
function mkTake(rnd: Rnd, level: Level): Question {
  const m = int(rnd, 9, 13), k = int(rnd, 2, 4), N = m - k, nm = who(rnd), f = blob(rnd, m, 5, 4), why = `The figure has ${m} squares; with ${k} taken away, ${N} are left.`;
  return nq(level, `${nm} wants a figure with an area of ${N} square units. How many unit squares must ${nm} take away from this figure?`, k, [[N, `${N} is the area ${nm} wants. ${why}`], [m, `${m} is the area of the figure now. ${why}`], [m + N, `Do not put the two areas together: find the difference. ${why}`]], `${k}. ${why}`, { pic: one(f) });
}
function mkDo(rnd: Rnd, level: Level): Question {
  const m = level === "easy" ? int(rnd, 5, 8) : int(rnd, 9, 13), f = blob(rnd, m, level === "easy" ? 4 : 5, 4), nm = who(rnd);
  const d = rnd() < 0.2 ? 0 : int(rnd, 1, level === "easy" ? 3 : 4), up = rnd() < 0.5, N = up ? m + d : m - d;
  const add = (x: number) => `Add ${sqs(x)}`, take = (x: number) => `Take away ${sqs(x)}`, none = "Nothing: the area is right", has = `The figure has ${m} squares`;
  const R = d === 0 ? none : up ? add(d) : take(d), why = d === 0 ? `${has}: its area is already ${N} square units.` : up ? `${has}, ${d} fewer than ${N}: add ${d}.` : `${has}, ${d} more than ${N}: take ${d} away.`;
  const cands: [string, string][] = d === 0
    ? [[add(1), `${has} already. ${why}`], [take(1), `${has} already. ${why}`], [add(N), `${N} more squares would make an area of ${2 * N}. ${why}`]]
    : up ? [[take(d), `${has}, fewer than ${N}: add, do not take away. ${why}`], [add(d + 1), `${m} and ${d + 1} more make ${m + d + 1}, not ${N}. ${why}`], [none, `${has}, not ${N}. ${why}`]]
      : [[add(d), `${has}, more than ${N}: take away, do not add. ${why}`], [take(d + 1), `${m} take away ${d + 1} leaves ${m - d - 1}, not ${N}. ${why}`], [none, `${has}, not ${N}. ${why}`]];
  return textQ(level, `${nm} wants a figure with an area of ${N} square units. What must ${nm} do to this figure?`, R, cands, say(R, why), { pic: one(f) });
}
function mkRows(rnd: Rnd, level: Level): Question {
  const r = int(rnd, 2, 4), c = int(rnd, 3, 6), k = int(rnd, 2, 6), N = r * c + k, nm = who(rnd), why = `${rowsOf(r, c)} is ${E(r, c)} = ${r * c} squares; ${k} more make ${N}.`;
  return nq(level, `${nm} wants a figure with an area of ${N} square units. ${nm} has used ${rowsOf(r, c)} unit squares. How many more unit squares does ${nm} need?`, k, [[N - r - c, `${rowsOf(r, c)} is ${r * c} squares, not ${r + c}. ${why}`], [r * c, `${r * c} squares are used already. ${why}`], [N, `${N} is the whole area wanted. ${why}`]], `${k}. ${why}`, { pic: one(rect(r, c)) });
}
function mkFigs(rnd: Rnd, level: Level): Question {
  const [k, f] = re(() => { const k = int(rnd, 4, 9), f = int(rnd, 3, 9); return k !== f && k * f <= 81 ? [k, f] : undefined; }), N = k * f, nm = who(rnd), why = `Each figure uses ${k} squares: ${N} ${"÷"} ${k} = ${f} figures.`;
  return nq(level, `${nm} has ${N} unit squares and uses all of them to make figures with an area of ${k} square units each. How many figures does ${nm} make?`, f, [[N - k, `Taking ${k} away once is one figure. ${why}`], [k, `${k} is the area of each figure. ${why}`], [N, `${N} is the number of squares. ${why}`]], `${f}. ${why}`);
}

// ---- 6-2: other units of area ----
const UNAME = { tri: "triangles", half: "small rectangles" } as const;
function nuTile(unit: "tri" | "half") {
  return (rnd: Rnd, level: Level): Question => {
    const r = int(rnd, 2, 3), c = int(rnd, 3, 4), n = 2 * r * c, t = UNAME[unit], why = `Each square is cut into 2 ${t}: ${r * c} squares make ${n} ${t}.`;
    return nq(level, `The rectangle is covered with ${t}, with no gaps and no overlaps. What is its area in ${t}?`, n, [[r * c, `${r * c} is the number of squares. ${why}`], [n + 2 * c, `That counts one row twice. ${why}`], [n - 2 * c, `That leaves one row out. ${why}`]], `${n}. ${why}`, { pic: one(rect(r, c), { unit }) });
  };
}
function nuTo(rnd: Rnd, level: Level): Question {
  const N = int(rnd, 9, 30), why = `Each square is 2 triangles, so the area in triangles is double: ${N} squares make ${2 * N} triangles.`;
  return nq(level, `A rectangle has an area of ${N} squares. Each square is cut into 2 triangles. What is its area in triangles?`, 2 * N, [[N, `${N} is the area in squares. ${why}`], [N + 2, `Each square gives 2 triangles, not 2 more in all. ${why}`], ...(N % 2 ? [] : [[N / 2, `Triangles are smaller than squares, so there are more of them, not fewer. ${why}`] as [number, string]])], `${2 * N}. ${why}`);
}
function nuFrom(rnd: Rnd, level: Level): Question {
  const n = int(rnd, 7, 20), T = 2 * n, why = `Two triangles make one square, so the area in squares is half: ${T} triangles make ${n} squares.`;
  return nq(level, `A rectangle is covered by ${T} triangles. Two triangles make one square. What is its area in squares?`, n, [[T, `${T} is the area in triangles. ${why}`], [2 * T, `Squares are bigger than triangles, so there are fewer squares. ${why}`], [T - 2, `Taking 2 away does not change the unit. ${why}`]], `${n}. ${why}`);
}
function nuBig(rnd: Rnd, level: Level): Question {
  const k = int(rnd, 5, 12), nm = who(rnd), why = `Each big tile is 4 small tiles: ${E(k, 4)} = ${4 * k} small tiles.`;
  return nq(level, `${nm}'s rug is covered by ${k} big tiles. Each big tile covers the same area as 4 small tiles. What is the area of the rug in small tiles?`, 4 * k, [[k + 4, `Multiply, do not add. ${why}`], [k, `${k} is the area in big tiles. ${why}`], [2 * k, `Each big tile is 4 small tiles, not 2. ${why}`]], `${4 * k}. ${why}`);
}
function nuMix(rnd: Rnd, level: Level): Question {
  const a = 2 * int(rnd, 4, 10), b = int(rnd, 5, 12), n = a + 2 * b, why = `Change B to triangles first: ${b} squares are ${2 * b} triangles. ${a} and ${2 * b} make ${n} triangles.`;
  return nq(level, `Rectangle A is covered by ${a} triangles. Rectangle B is covered by ${b} squares. Two triangles make one square. How many triangles cover both rectangles?`, n, [[a + b, `${b} squares are not ${b} triangles. ${why}`], [a / 2 + b, `${a / 2 + b} is the area in squares. ${why}`], [2 * a + 2 * b, `A is already in triangles: do not double it. ${why}`]], `${n}. ${why}`);
}

// ---- 6-2: choosing figures by area ----
/** "Which figure has an area of 10 triangles?" (squares cut into 2 units, or plain squares with the rule in words) */
function selHas(mode: "tri" | "half" | "plain") {
  return (rnd: Rnd, level: Level): Question => {
    const s = mode === "plain" ? int(rnd, 4, 6) : int(rnd, 3, 5), T = 2 * s, t = mode === "half" ? UNAME.half : UNAME.tri;
    const l = figsOf(rnd, shuffled(rnd, [s, T, s + 1, s - 1]), mode === "plain" ? 5 : 4, mode === "plain" ? 3 : 3), right = l.find((f) => figArea(f.cells) === s)!;
    const q = mode === "plain" ? `Two triangles make one square. Which figure has an area of ${T} triangles?` : `Each square is cut into 2 ${t}. Which figure has an area of ${T} ${t}?`;
    const R = `Figure ${right.name}`, why = `Figure ${right.name} has ${s} squares, and each square is 2 ${t}: ${T} ${t}.`;
    return textQ(level, q, R, l.filter((f) => f !== right).map((f): [string, string] => { const c = figArea(f.cells); return [`Figure ${f.name}`, c === T ? `Figure ${f.name} has ${T} squares: that is ${2 * T} ${t}. Count ${t}, or double the squares. ${why}` : `Figure ${f.name} has ${c} squares: that is ${2 * c} ${t}, not ${T}. ${why}`]; }), say(R, why), { pic: fp(l, mode === "plain" ? {} : { unit: mode }) });
  };
}
function selNot(rnd: Rnd, level: Level): Question {
  const s = level === "hard" ? int(rnd, 6, 8) : int(rnd, 4, 6), odd = s + pick(rnd, [-1, 1]), T = 2 * s;
  const l = figsOf(rnd, shuffled(rnd, [s, s, s, odd]), level === "hard" ? 4 : 4, level === "hard" ? 4 : 3), right = l.find((f) => figArea(f.cells) === odd)!, R = `Figure ${right.name}`;
  const why = `Figure ${right.name} has ${odd} squares: ${2 * odd} triangles. The others have ${s} squares each: ${T} triangles.`;
  return textQ(level, `Each square is cut into 2 triangles. Which figure does NOT have an area of ${T} triangles?`, R, l.filter((f) => f !== right).map((f): [string, string] => [`Figure ${f.name}`, `Figure ${f.name} has ${s} squares, ${T} triangles: it has that area, even with another shape. ${why}`]), say(R, why), { pic: fp(l, { unit: "tri" }) });
}
function selTwo(rnd: Rnd, level: Level): Question {
  const [cs, i, j] = re(() => {
    const cs = shuffled(rnd, [3, 4, 5, 6, 7]).slice(0, 4), i = int(rnd, 0, 2), j = int(rnd, i + 1, 3), t = cs[i] + cs[j];
    let k = 0;
    for (let a = 0; a < 4; a++) for (let b = a + 1; b < 4; b++) if (cs[a] + cs[b] === t) k++;
    return k === 1 ? [cs, i, j] as [number[], number, number] : undefined;
  });
  const l = figsOf(rnd, cs, 4, 3), T = 2 * (cs[i] + cs[j]), R = `${LET[i]} and ${LET[j]}`, why = `${LET[i]} has ${cs[i]} squares and ${LET[j]} has ${cs[j]}: ${cs[i] + cs[j]} squares, which is ${T} triangles.`;
  const pairs: [number, number][] = [];
  for (let a = 0; a < 4; a++) for (let b = a + 1; b < 4; b++) if (!(a === i && b === j)) pairs.push([a, b]);
  return textQ(level, `Each square is cut into 2 triangles. Which two figures together have an area of ${T} triangles?`, R, shuffled(rnd, pairs).map(([a, b]): [string, string] => [`${LET[a]} and ${LET[b]}`, `${LET[a]} and ${LET[b]} have ${2 * (cs[a] + cs[b])} triangles together, not ${T}. ${why}`]), say(R, why), { pic: fp(l, { unit: "tri" }) });
}

// ---- 6-2: rectangles with a given area ----
const PAIRS = (N: number) => { const l: [number, number][] = []; for (let r = 1; r * r <= N; r++) if (N % r === 0) l.push([r, N / r]); return l; };
function mrWhich(rnd: Rnd, level: Level): Question {
  const [r, c] = re(() => { const r = int(rnd, 2, 5), c = int(rnd, 3, 6); return r !== c ? [r, c] : undefined; }), N = r * c;
  const trap = [[2, N - 2], [3, N - 3], [4, N - 4]].find(([a, b]) => b >= 2 && a !== b && a * b !== N);
  const why = `${rowsOf(r, c)} is ${E(r, c)} = ${N} square units.`;
  const l: [number, number, string][] = [...(trap && N <= 12 ? [[trap[0], trap[1], `${trap[0]} and ${trap[1]} add up to ${N}, but ${rowsOf(trap[0], trap[1])} is ${trap[0] * trap[1]} square units.`] as [number, number, string]] : []), [r, c + 1, ""], [r + 1, c, ""], [r - 1, c, ""], [r, c - 1, ""]];
  const cands = l.filter(([a, b]) => a >= 1 && b >= 2 && a * b !== N).map(([a, b, t]): [string, string] => [rowsOf(a, b), `${t || `${rowsOf(a, b)} is ${E(a, b)} = ${a * b} square units, not ${N}.`} ${why}`]);
  return textQ(level, `Which rectangle has an area of ${N} square units?`, rowsOf(r, c), cands, `${rowsOf(r, c)}. ${why}`);
}
function mrRow(rnd: Rnd, level: Level): Question {
  const [r, c] = re(() => { const r = int(rnd, 2, 5), c = int(rnd, 3, 7); return r !== c ? [r, c] : undefined; }), N = r * c, why = `${N} square units in ${r} equal rows: ${N} ÷ ${r} = ${c}.`;
  return nq(level, `A rectangle of unit squares has ${r} rows and an area of ${N} square units. How many unit squares are in each row?`, c, [[N - r, `Taking ${r} away does not share into rows. ${why}`], [r, `${r} is the number of rows. ${why}`], [N, `${N} is the area. ${why}`]], `${c}. ${why}`);
}
function mrHowMany(rnd: Rnd, level: Level): Question {
  const N = pick(rnd, [12, 16, 18, 20, 24, 28, 30, 32, 36, 40, 42, 48]), ps = PAIRS(N), p = ps.length, [a, b] = ps[1], sqr = ps.some(([x, y]) => x === y);
  const why = `${ps.map(([x, y]) => rowsOf(x, y)).join(", ")}: ${p} rectangles.`;
  return nq(level, `How many different rectangles of unit squares have an area of ${N} square units? Count ${rowsOf(a, b)} and ${rowsOf(b, a)} as the same rectangle.`, p, [[p - 1, `Do not forget 1 row of ${N}. ${why}`], [sqr ? 2 * p - 1 : 2 * p, `A rectangle turned is the same rectangle: count each pair once. ${why}`], [p + 1, `${why}`]], `${p}. ${why}`);
}
function mrNot(rnd: Rnd, level: Level): Question {
  const N = pick(rnd, [12, 18, 20, 24, 30, 36, 40]), ok = shuffled(rnd, PAIRS(N)).slice(0, 3).map(([a, b]) => (rnd() < 0.5 ? [a, b] : [b, a]) as [number, number]);
  const [r, c] = pick(rnd, ok), [x, y] = re(() => { const d = pick(rnd, [[0, 1], [1, 0], [0, -1], [-1, 0]]), x = r + d[0], y = c + d[1]; return x >= 1 && y >= 1 && x * y !== N ? [x, y] : undefined; });
  const R = rowsOf(x, y), why = `${rowsOf(x, y)} is ${E(x, y)} = ${x * y} square units, not ${N}.`;
  return textQ(level, `Which is NOT a rectangle with an area of ${N} square units?`, R, ok.map(([a, b]): [string, string] => [rowsOf(a, b), `${E(a, b)} = ${N}: it is a rectangle with that area. ${why}`]), say(R, why));
}
function mrRemake(rnd: Rnd, level: Level): Question {
  const [r1, c1, r2] = re(() => { const r1 = int(rnd, 2, 6), c1 = int(rnd, 4, 9), r2 = int(rnd, 2, 6), N = r1 * c1; return r2 !== r1 && N % r2 === 0 && N / r2 !== c1 && N / r2 <= 12 && N / r2 !== r2 ? [r1, c1, r2] : undefined; });
  const N = r1 * c1, c2 = N / r2, why = `The area stays ${E(r1, c1)} = ${N} square units: ${N} ÷ ${r2} = ${c2} in each row.`;
  return nq(level, `A rectangle of ${rowsOf(r1, c1)} unit squares is made again with the same squares in ${r2} rows. How many squares are in each row now?`, c2, [[c1, `${c1} was the row before. ${why}`], [N - r2, `Taking ${r2} away does not share into rows. ${why}`], [N, `${N} is the area. ${why}`]], `${c2}. ${why}`);
}
function mrSame(rnd: Rnd, level: Level): Question {
  const N = pick(rnd, [12, 16, 18, 20, 24, 30, 36, 40]), ps = PAIRS(N).filter(([a]) => a >= 2), [[r, c], [a, b]] = shuffled(rnd, ps).slice(0, 2).map(([x, y]) => (rnd() < 0.5 ? [x, y] : [y, x]) as [number, number]);
  const why = `${rowsOf(r, c)} is ${N} square units, and ${rowsOf(a, b)} is ${E(a, b)} = ${N}.`, s = r + c;
  const l: [number, number, string][] = [[2, s - 2, "same"], [3, s - 3, "same"], [4, s - 4, "same"], [r, c + 1, ""], [r + 1, c, ""], [a, b - 1, ""], [a + 1, b, ""]];
  const cands = l.filter(([x, y]) => x >= 2 && y >= 2 && x * y !== N).map(([x, y, t]): [string, string] => [rowsOf(x, y), `${t ? `${x} and ${y} add up to ${s} too, but ` : ""}${rowsOf(x, y)} is ${E(x, y)} = ${x * y} square units. ${why}`]);
  return textQ(level, `Which rectangle has the same area as a rectangle of ${rowsOf(r, c)} unit squares?`, rowsOf(a, b), shuffled(rnd, cands), `${rowsOf(a, b)}. ${why}`);
}

// ---- 6-3: square units ----
function suTile(big: boolean) {
  return (rnd: Rnd, level: Level): Question => {
    const u = big ? BG() : SM(), [r, c] = re(() => { const r = int(rnd, L3(level, 2, 4, 4), L3(level, 4, 6, 6)), c = int(rnd, L3(level, 3, 5, 5), L3(level, 6, 8, 8)); return r !== c ? [r, c] : undefined; }), n = r * c;
    const R = sq(n, u), why = `${rowsOf(r, c)} squares: ${E(r, c)} = ${n}, and each square is 1 square ${u.one}.`;
    return textQ(level, `Each square is 1 square ${u.one}. What is the area of the rectangle?`, R, [[len(n, u), `Area is measured in square ${u.l}: write sq ${u.ab}. ${why}`], [len(2 * (r + c), u), `${len(2 * (r + c), u)} is the length around the rectangle. Area counts the squares. ${why}`], [sq(r + c, u), `Adding ${r} and ${c} does not count the squares. ${why}`], [sq(n + c, u), `That counts one row twice. ${why}`]], say(R, why), { pic: one(rect(r, c)) });
  };
}
const SMALL: [string, boolean][] = [["a stamp", true], ["a sticky note", true], ["a playing card", true], ["a bookmark", true], ["a classroom floor", false], ["a playground", false], ["a garden", false], ["a tennis court", false]];
const SMALL_US: [string, boolean][] = [["a photo", true], ["a postcard", true], ["a coaster", true], ["a stamp", true], ["a bedroom floor", false], ["a hallway floor", false], ["a wall of a room", false], ["a porch floor", false]];
function suUnit(rnd: Rnd, level: Level): Question {
  const metric = !isUS(), [thing, small] = pick(rnd, metric ? SMALL : SMALL_US), [s, b] = metric ? [CM, MT] : [IN, FT], u = small ? s : b, o = small ? b : s;
  const R = `square ${u.l}`, why = `${thing[0].toUpperCase()}${thing.slice(1)} is ${small ? "small" : "big"}: square ${u.l} fit best.`;
  return textQ(level, `Which unit is best to measure the area of ${thing}?`, R, [[`square ${o.l}`, `A square ${o.one} is far too ${small ? "big" : "small"} for ${thing}. ${why}`], [u.l, `${u.l[0].toUpperCase()}${u.l.slice(1)} measure length, not area: area needs square units. ${why}`], [o.l, `${o.l[0].toUpperCase()}${o.l.slice(1)} measure length, and area needs square units. ${why}`]], say(R, why));
}
function suRows(rnd: Rnd, level: Level): Question {
  const u = pick(rnd, units()), [r, c] = re(() => { const r = int(rnd, 4, 8), c = int(rnd, 5, 9); return r !== c ? [r, c] : undefined; }), n = r * c, nm = who(rnd), R = sq(n, u), why = `${rowsOf(r, c)} tiles: ${E(r, c)} = ${n} tiles of 1 square ${u.one}.`;
  return textQ(level, `${nm} covers a rectangle with tiles of 1 square ${u.one}: ${rowsOf(r, c)} tiles. What is the area of the rectangle?`, R, [[sq(r + c, u), `Adding ${r} and ${c} does not count the tiles. ${why}`], [len(n, u), `Area is measured in square ${u.l}. ${why}`], [len(2 * (r + c), u), `That is the length around, not the area. ${why}`], [sq(n - c, u), `That leaves one row out. ${why}`]], say(R, why));
}
function suCmp(rnd: Rnd, level: Level): Question {
  const u = BG(), [r1, c1, r2, c2] = re(() => { const a = [int(rnd, 4, 9), int(rnd, 4, 9), int(rnd, 3, 8), int(rnd, 3, 8)]; return a[0] * a[1] > a[2] * a[3] && a[0] * a[1] - a[2] * a[3] <= 30 && a[0] * a[1] !== 2 * a[2] * a[3] ? a : undefined; });
  const A = r1 * c1, B = r2 * c2, d = A - B, R = sq(d, u), why = `Floor A is ${E(r1, c1)} = ${A} sq ${u.ab} and floor B is ${E(r2, c2)} = ${B} sq ${u.ab}: ${A} ${M} ${B} = ${d}.`;
  const sums = r1 + c1 - (r2 + c2);
  return textQ(level, `Floor A is covered with ${rowsOf(r1, c1)} tiles of 1 square ${u.one}. Floor B has ${rowsOf(r2, c2)} of the same tiles. How much greater is the area of floor A?`, R, [[sq(A, u), `${A} sq ${u.ab} is the area of floor A. ${why}`], [len(d, u), `Area is measured in square ${u.l}. ${why}`], ...(sums > 0 && sums !== d ? [[sq(sums, u), `Compare the areas, not the rows and tiles added. ${why}`] as [string, string]] : []), [sq(B, u), `${B} sq ${u.ab} is the area of floor B. ${why}`]], say(R, why));
}
function suMore(rnd: Rnd, level: Level): Question {
  const u = pick(rnd, units()), [r, c] = re(() => { const r = int(rnd, 4, 8), c = int(rnd, 5, 9); return r !== c ? [r, c] : undefined; }), n = (r + 1) * c, nm = who(rnd), R = sq(n, u);
  const why = `Now there are ${rowsOf(r + 1, c)} tiles: ${E(r + 1, c)} = ${n}.`;
  return textQ(level, `${nm} covers a rectangle with tiles of 1 square ${u.one}: ${rowsOf(r, c)} tiles. Then ${nm} adds one more row. What is the new area?`, R, [[sq(r * c + 1, u), `One more row is ${c} tiles, not 1. ${why}`], [sq(r * c, u), `That is the area before the new row. ${why}`], [len(n, u), `Area is measured in square ${u.l}. ${why}`], [sq(r * (c + 1), u), `That adds a tile to each row, not a row. ${why}`]], say(R, why));
}

// ---- 6-3: the same area ----
function samePair(level: Level) {
  return (rnd: Rnd): Question => {
    const halves = level === "hard", [lo, hi] = level === "easy" ? [4, 8] : [8, 12];
    const [x, y, z] = shuffled(rnd, Array.from({ length: hi - lo + 1 }, (_, i) => lo + i)).slice(0, 3), order = shuffled(rnd, [x, x, y, z]);
    const l = re(() => {
      const fs = order.map((n, i) => { if (!halves || rnd() < 0.5) return { cells: blob(rnd, n, 4, 4), name: LET[i] }; const c = withHalves(rnd, blob(rnd, n - 1, 4, 3), 2); return c ? { cells: c, name: LET[i] } : undefined; });
      return fs.every(Boolean) && new Set(fs.map((f) => f!.cells.join("|"))).size === 4 ? (fs as Fig[]) : undefined;
    });
    const same = l.filter((f) => figArea(f.cells) === x).map((f) => f.name!), R = same.join(" and "), why = `${l.map((f) => `${f.name} has ${figArea(f.cells)}`).join(", ")} square units.${halves ? " Two half squares make one square unit." : ""}`;
    const pairs: [string, string][] = [];
    for (let a = 0; a < 4; a++) for (let b = a + 1; b < 4; b++) { const s = `${LET[a]} and ${LET[b]}`; if (s !== R) pairs.push([s, `Figure ${LET[a]} has an area of ${figArea(l[a].cells)} square units and figure ${LET[b]} has ${figArea(l[b].cells)}. ${why}`]); }
    return textQ(level, "Which two figures have the same area?", R, shuffled(rnd, pairs), say(R, why), { pic: fp(l) });
  };
}
function sameNeed(rnd: Rnd, level: Level): Question {
  const a = int(rnd, 7, 11), d = int(rnd, 2, 4), l = figsOf(rnd, [a, a - d], 4, 4), why = `Figure A has ${a} square units and figure B has ${a - d}: B needs ${d} more.`;
  return nq(level, "How many more unit squares does figure B need to have the same area as figure A?", d, [[a, `${a} is the area of figure A. ${why}`], [a - d, `${a - d} is the area of figure B. ${why}`], [2 * a - d, `Do not put the areas together. ${why}`]], `${d}. ${why}`, { pic: fp(l) });
}
function sameRect(rnd: Rnd, level: Level): Question {
  const [r, c] = re(() => { const r = int(rnd, L3(level, 2, 2, 3), L3(level, 3, 3, 4)), c = int(rnd, L3(level, 3, 3, 4), L3(level, 4, 4, 5)); return r !== c && r + c !== r * c - 1 ? [r, c] : undefined; }), n = r * c;
  const areas = shuffled(rnd, [n, r + c, n + 1, n - 1]), l = figsOf(rnd, areas, 5, level === "hard" ? 5 : 4), right = l.find((f) => figArea(f.cells) === n)!, R = `Figure ${right.name}`;
  const why = `${rowsOf(r, c)} unit squares is ${E(r, c)} = ${n} square units, and figure ${right.name} has ${n}.`;
  return textQ(level, `Which figure has the same area as a rectangle of ${rowsOf(r, c)} unit squares?`, R, l.filter((f) => f !== right).map((f): [string, string] => { const k = figArea(f.cells); return [`Figure ${f.name}`, k === r + c ? `Figure ${f.name} has ${k} squares: that is ${r} and ${c} added, not ${E(r, c)}. ${why}` : `Figure ${f.name} has ${k} square units, not ${n}. ${why}`]; }), say(R, why), { pic: fp(l) });
}

// ---- 6-3: area on grids ----
/** A figure on a W × H grid: whole squares in the middle, k half squares next to them. */
function onGrid(rnd: Rnd, whole: number, k: number, W: number, H: number): string[] {
  return re(() => {
    const f = k ? withHalves(rnd, blob(rnd, whole, W - 2, H - 2), k) : blob(rnd, whole, W - 2, H - 2);
    if (!f || f.length > H || f[0].length > W) return undefined;
    const top = int(rnd, 0, H - f.length), left = int(rnd, 0, W - f[0].length);
    return Array.from({ length: H }, (_, r) => Array.from({ length: W }, (_, c) => { const ch = f[r - top]?.[c - left]; return ch && ch !== " " ? ch : "."; }).join(""));
  });
}
function gridArea(k: number) {
  return (rnd: Rnd, level: Level): Question => {
    const [W, H] = [L3(level, 6, 7, 8), L3(level, 5, 5, 6)], whole = int(rnd, L3(level, 6, 8, 11), L3(level, 10, 12, 16)), u = pick(rnd, units()), g = onGrid(rnd, whole, k, W, H), n = whole + k / 2;
    const why = k ? `${whole} whole squares and ${k} half squares: ${k} halves make ${k / 2} whole, so ${n} square ${u.l}.` : `Count the yellow squares: ${whole}, each 1 square ${u.one}.`;
    const cands: [number, string][] = k ? [[whole + k, `Each triangle is half a square: you counted it as a whole one. ${why}`], [whole, `The ${k} half squares make ${k / 2} more. ${why}`]] : [[W * H, `${W * H} is the whole grid. ${why}`], [W * H - whole, `${W * H - whole} is the white part. ${why}`]];
    return nq(level, `Each square of the grid is 1 square ${u.one}. What is the area of the yellow figure in square ${u.l}?`, n, cands, `${n}. ${why}`, { pic: one(g, { grid: true }) });
  };
}
function gridWhite(k: number) {
  return (rnd: Rnd, level: Level): Question => {
    const [W, H] = [L3(level, 6, 7, 8), L3(level, 5, 5, 6)], whole = int(rnd, L3(level, 6, 7, 10), L3(level, 10, 11, 14)), u = pick(rnd, units()), g = onGrid(rnd, whole, k, W, H), a = whole + k / 2, n = W * H - a;
    const why = `The grid is ${E(H, W)} = ${W * H} square ${u.l}; the yellow figure is ${a}${k ? ` (${k} halves make ${k / 2})` : ""}. ${W * H} ${M} ${a} = ${n}.`;
    return nq(level, `Each square of the grid is 1 square ${u.one}. What is the area of the white part of the grid in square ${u.l}?`, n, [[a, `${a} is the yellow figure. ${why}`], [W * H, `${W * H} is the whole grid. ${why}`], ...(k ? [[W * H - whole - k, `The half squares are halves, not whole squares. ${why}`] as [number, string]] : [])], `${n}. ${why}`, { pic: one(g, { grid: true }) });
  };
}

// ---- 6-4: rectangles and squares ----
const rl = (w: number, h: number, top: string | null, left: string | null): CountPic => ({ kind: "rlab", w, h, labels: [top, null, null, left] });
function rsRect(rnd: Rnd, level: Level): Question {
  const u = pick(rnd, units()), [w, h] = re(() => { const w = int(rnd, L3(level, 3, 6, 6), L3(level, 8, 10, 10)), h = int(rnd, L3(level, 2, 4, 4), L3(level, 6, 9, 9)); return w !== h ? [w, h] : undefined; }), n = w * h;
  const why = `Area = length ${X} width: ${E(w, h)} = ${n} square ${u.l}.`;
  return nq(level, `What is the area of the rectangle in square ${u.l}?`, n, [[2 * (w + h), `${2 * (w + h)} is the length around the rectangle, not its area. ${why}`], [w + h, `Adding the sides does not give the area. ${why}`], [w * (h - 1), `That leaves one row out. ${why}`]], `${n}. ${why}`, { pic: rl(w, h, len(w, u), len(h, u)) });
}
function rsSq(rnd: Rnd, level: Level): Question {
  const u = pick(rnd, units()), s = int(rnd, 3, 9), why = `All 4 sides of a square are ${s} ${u.l}: ${E(s, s)} = ${s * s}.`;
  return nq(level, `The figure is a square. What is its area in square ${u.l}?`, s * s, [[4 * s, `${4 * s} is the length around the square. ${why}`], [2 * s, `${E(s, 2)} is not the area. ${why}`], [s * s + s, `That counts one row twice. ${why}`]], `${s * s}. ${why}`, { pic: rl(s, s, len(s, u), null) });
}
function rsCmp(rnd: Rnd, level: Level): Question {
  const u = pick(rnd, units()), [w1, h1, w2, h2] = re(() => { const a = [int(rnd, 4, 10), int(rnd, 3, 9), int(rnd, 3, 9), int(rnd, 3, 9)]; return a[0] !== a[1] && a[2] !== a[3] && a[0] * a[1] > a[2] * a[3] ? a : undefined; });
  const A = w1 * h1, B = w2 * h2, d = A - B, s = w1 + h1 - (w2 + h2), why = `A is ${E(w1, h1)} = ${A} and B is ${E(w2, h2)} = ${B}: ${A} ${M} ${B} = ${d}.`;
  return nq(level, `Rectangle A is ${w1} ${u.l} by ${h1} ${u.l}. Rectangle B is ${w2} ${u.l} by ${h2} ${u.l}. How much greater is the area of rectangle A, in square ${u.l}?`, d, [[A, `${A} is the area of rectangle A. ${why}`], [B, `${B} is the area of rectangle B. ${why}`], ...(s > 0 && s !== d ? [[s, `Compare the areas, not the sides added. ${why}`] as [number, string]] : [])], `${d}. ${why}`);
}
function rsWhich(rnd: Rnd, level: Level): Question {
  const u = pick(rnd, units()), [w, h, a, b] = re(() => {
    const w = int(rnd, 3, 10), h = int(rnd, 3, 10), N = w * h, a = int(rnd, 2, 12), b = N / 2 - a;
    return w !== h && N % 2 === 0 && b >= 2 && b <= 14 && a !== b && a * b !== N ? [w, h, a, b] : undefined;
  }), N = w * h, o = (x: number, y: number) => `${x} ${u.ab} by ${y} ${u.ab}`, R = o(w, h), why = `${E(w, h)} = ${N} square ${u.l}.`;
  const l: [number, number, string][] = [[a, b, `Its length around is ${N} ${u.l}, but its area is ${E(a, b)} = ${a * b} square ${u.l}.`], [w, h + 1, ""], [w + 1, h, ""], [w - 1, h, ""]];
  return textQ(level, `Which rectangle has an area of ${N} square ${u.l}?`, R, l.filter(([x, y]) => x >= 2 && x * y !== N).map(([x, y, t]): [string, string] => [o(x, y), `${t || `${E(x, y)} = ${x * y} square ${u.l}, not ${N}.`} ${why}`]), say(R, why));
}
function rsSame(rnd: Rnd, level: Level): Question {
  const u = pick(rnd, units()), s = int(rnd, 4, 9), d = int(rnd, 1, Math.min(3, s - 2)), A = s * s, B = (s + d) * (s - d), why = `The square is ${E(s, s)} = ${A} and the rectangle is ${E(s + d, s - d)} = ${B}: ${A} ${M} ${B} = ${d * d}.`;
  return nq(level, `A square has sides of ${s} ${u.l}. A rectangle is ${s + d} ${u.l} by ${s - d} ${u.l}. How much greater is the area of the square, in square ${u.l}?`, d * d, [[0, `They have the same length around, ${4 * s} ${u.l}, but not the same area. ${why}`], [A, `${A} is the area of the square. ${why}`], [B, `${B} is the area of the rectangle. ${why}`]], `${d * d}. ${why}`);
}

// ---- 6-4: missing sides ----
function msSide(rnd: Rnd, level: Level): Question {
  const u = pick(rnd, units()), [w, h] = re(() => { const w = int(rnd, L3(level, 2, 5, 5), L3(level, 9, 10, 10)), h = int(rnd, L3(level, 2, 6, 6), L3(level, 9, 10, 10)); return w !== h && w * h <= L3(level, 45, 100, 100) ? [w, h] : undefined; });
  const A = w * h, topKnown = rnd() < 0.5, why = `Area = length ${X} width, so the missing side is ${A} ÷ ${w} = ${h} ${u.l}.`;
  return nq(level, `The area of the rectangle is ${A} square ${u.l}. What is the length of the side with the question mark, in ${u.l}?`, h, [[A - w, `Taking the side away does not undo ${X}: divide. ${why}`], [w, `${w} is the side you know. ${why}`], [A, `${A} is the area. ${why}`]], `${h}. ${why}`, { pic: topKnown ? rl(w, h, len(w, u), "?") : ({ kind: "rlab", w: h, h: w, labels: ["?", null, null, len(w, u)] } as CountPic) });
}
function msSq(rnd: Rnd, level: Level): Question {
  const u = pick(rnd, units()), s = int(rnd, 3, 10), A = s * s, why = `${E(s, s)} = ${A}: the number that times itself makes ${A} is ${s}.`;
  return nq(level, `A square has an area of ${A} square ${u.l}. How long is each side, in ${u.l}?`, s, [...(A % 4 === 0 && A / 4 !== s ? [[A / 4, `Dividing by 4 finds a side from the length around, not from the area. ${why}`] as [number, string]] : []), ...(A % 2 === 0 ? [[A / 2, `Half the area is not a side. ${why}`] as [number, string]] : []), [A, `${A} is the area. ${why}`]], `${s}. ${why}`);
}
function msSame(rnd: Rnd, level: Level): Question {
  const u = pick(rnd, units()), [a, b, c] = re(() => { const a = int(rnd, 3, 9), b = int(rnd, 4, 10), c = int(rnd, 2, 9), N = a * b; return N % c === 0 && ![a, b].includes(c) && ![a, b, c].includes(N / c) && N / c <= 20 ? [a, b, c] : undefined; });
  const N = a * b, n = N / c, why = `A is ${E(a, b)} = ${N} square ${u.l}, so B is ${N} ÷ ${c} = ${n} ${u.l} long.`;
  return nq(level, `Rectangles A and B have the same area. Rectangle A is ${a} ${u.l} by ${b} ${u.l}. Rectangle B is ${c} ${u.l} wide. How long is rectangle B, in ${u.l}?`, n, [[N, `${N} is the area. ${why}`], [N - c, `Taking ${c} away does not undo ${X}: divide. ${why}`], [b, `${b} is a side of rectangle A. ${why}`]], `${n}. ${why}`);
}
function msPair(rnd: Rnd, level: Level): Question {
  const u = pick(rnd, units()), s = int(rnd, 4, 9), N = s * (s + 1), o = (x: number, y: number) => `${x} ${u.ab} and ${y} ${u.ab}`, R = o(s, s + 1), why = `${s} and ${s + 1} are 1 apart, and ${E(s, s + 1)} = ${N}.`;
  const others = PAIRS(N).filter(([x, y]) => y - x > 1 && x >= 2).map(([x, y]): [string, string] => [o(x, y), `${E(x, y)} = ${N}, but ${x} and ${y} are not 1 apart. ${why}`]);
  const near = [[s + 1, s + 2], [s - 1, s]].map(([x, y]): [string, string] => [o(x, y), `${x} and ${y} are 1 apart, but ${E(x, y)} = ${x * y}, not ${N}. ${why}`]);
  return textQ(level, `A rectangle has an area of ${N} square ${u.l}. One side is 1 ${u.one} longer than the other. What are its side lengths?`, R, [...others.slice(0, 2), ...shuffled(rnd, near)], say(R, why));
}
function msSqRect(rnd: Rnd, level: Level): Question {
  const u = pick(rnd, units()), [s, a] = re(() => { const s = pick(rnd, [4, 6, 8, 9, 10]), a = int(rnd, 2, 12); return a !== s && (s * s) % a === 0 && (s * s) / a <= 20 && (s * s) / a !== a ? [s, a] : undefined; });
  const A = s * s, n = A / a, why = `The square is ${E(s, s)} = ${A} square ${u.l}, so the rectangle is ${A} ÷ ${a} = ${n} ${u.l} long.`;
  return nq(level, `A square and a rectangle have the same area. The square has sides of ${s} ${u.l}. The rectangle is ${a} ${u.l} wide. How long is the rectangle, in ${u.l}?`, n, [[A, `${A} is the area. ${why}`], [s, `${s} is the side of the square. ${why}`], [A - a, `Taking ${a} away does not undo ${X}: divide. ${why}`]], `${n}. ${why}`);
}

// ---- 6-4: area stories ----
const PLACE: [string, () => U][] = [["garden", BG], ["rug", BG], ["poster", SM], ["playground", BG], ["photo", SM], ["patio", BG]];
function awRect(rnd: Rnd, level: Level): Question {
  const [thing, uf] = pick(rnd, PLACE), u = uf(), [w, h] = re(() => { const w = int(rnd, 3, 9), h = int(rnd, 2, 8); return w !== h ? [w, h] : undefined; }), nm = who(rnd), n = w * h, why = `Area = length ${X} width: ${E(w, h)} = ${n} square ${u.l}.`;
  return nq(level, `${nm}'s ${thing} is a rectangle ${w} ${u.l} long and ${h} ${u.l} wide. What is its area in square ${u.l}?`, n, [[2 * (w + h), `${2 * (w + h)} ${u.l} is the length around it. ${why}`], [w + h, `Adding the sides does not give the area. ${why}`], [w * (h + 1), `That is one row too many. ${why}`]], `${n}. ${why}`);
}
function awSq(rnd: Rnd, level: Level): Question {
  const [thing, uf] = pick(rnd, PLACE), u = uf(), s = int(rnd, 3, 9), nm = who(rnd), why = `A square's sides are equal: ${E(s, s)} = ${s * s} square ${u.l}.`;
  return nq(level, `${nm}'s ${thing} is a square with sides of ${s} ${u.l}. What is its area in square ${u.l}?`, s * s, [[4 * s, `${4 * s} ${u.l} is the length around it. ${why}`], [2 * s, `${E(s, 2)} is not the area. ${why}`], [s * s + s, `That is one row too many. ${why}`]], `${s * s}. ${why}`);
}
function awTiles(rnd: Rnd, level: Level): Question {
  const u = BG(), [w, h] = re(() => { const w = int(rnd, 6, 10), h = int(rnd, 5, 9); return w !== h ? [w, h] : undefined; }), nm = who(rnd), n = w * h, why = `The tiles cover the whole floor: ${E(w, h)} = ${n} tiles.`;
  return nq(level, `${nm} covers a floor ${w} ${u.l} by ${h} ${u.l} with tiles of 1 square ${u.one}. How many tiles does ${nm} need?`, n, [[2 * (w + h), `Tiles cover the whole floor, not only the edge around it. ${why}`], [w + h, `Adding the sides does not give the area. ${why}`], [n - w, `That leaves one row out. ${why}`]], `${n}. ${why}`);
}
function awCmp(rnd: Rnd, level: Level): Question {
  const [p, q] = shuffled(rnd, NAMES).slice(0, 2), [w1, h1, w2, h2] = re(() => { const a = [int(rnd, 3, 9), int(rnd, 3, 9), int(rnd, 4, 10), int(rnd, 4, 10)]; return a[0] !== a[1] && a[2] !== a[3] && a[2] * a[3] > a[0] * a[1] ? a : undefined; });
  const A = w1 * h1, B = w2 * h2, d = B - A, s = w2 + h2 - (w1 + h1), why = `${p}'s garden is ${E(w1, h1)} = ${A} and ${q}'s is ${E(w2, h2)} = ${B}: ${B} ${M} ${A} = ${d}.`;
  return nq(level, `${p}'s garden is ${w1} m by ${h1} m. ${q}'s garden is ${w2} m by ${h2} m. How much greater is the area of ${q}'s garden, in square meters?`, d, [[B, `${B} is the area of ${q}'s garden. ${why}`], [A, `${A} is the area of ${p}'s garden. ${why}`], ...(s > 0 && s !== d ? [[s, `Compare the areas, not the sides added. ${why}`] as [number, string]] : [])], `${d}. ${why}`);
}
function awBoxes(rnd: Rnd, level: Level): Question {
  const [w, h, b] = re(() => { const w = int(rnd, 5, 10), h = int(rnd, 4, 10), b = pick(rnd, [4, 5, 6, 8, 9, 10]); return w !== h && w * h <= 100 && (w * h) % b === 0 && (w * h) / b >= 3 && b !== (w * h) / b ? [w, h, b] : undefined; });
  const n = (w * h) / b, nm = who(rnd), why = `${E(w, h)} = ${w * h} tiles, and ${w * h} ÷ ${b} = ${n} boxes.`;
  return nq(level, `${nm} covers a floor ${w} m by ${h} m with tiles of 1 square ${sys("meter", "foot")}. The tiles come in boxes of ${b}. How many boxes does ${nm} need?`, n, [[w * h, `${w * h} is the number of tiles. ${why}`], [w * h - b, `Taking one box away does not count the boxes. ${why}`], [w + h, `Adding the sides does not give the area. ${why}`]], `${n}. ${why}`);
}
function awTwo(rnd: Rnd, level: Level): Question {
  const [a, b, c, d] = re(() => { const x = [int(rnd, 3, 9), int(rnd, 3, 9), int(rnd, 2, 8), int(rnd, 2, 8)]; return x[0] !== x[1] && x[2] !== x[3] && x[0] * x[1] + x[2] * x[3] <= 150 ? x : undefined; });
  const n = a * b + c * d, why = `${E(a, b)} = ${a * b} and ${E(c, d)} = ${c * d}: together ${n} square meters.`;
  return nq(level, `A park has two lawns shaped like rectangles. One is ${a} m by ${b} m, the other ${c} m by ${d} m. What is their total area in square meters?`, n, [[(a + c) * (b + d), `Find each area, then put them together; do not add the sides first. ${why}`], [a * b, `${a * b} is only the first lawn. ${why}`], [c * d, `${c * d} is only the second lawn. ${why}`], [a + b + c + d, `Adding the sides does not give the area. ${why}`]], `${n}. ${why}`, {}, 200);
}

// ---- 6-4: missing sides in stories ----
function mwSide(rnd: Rnd, level: Level): Question {
  const [thing, uf] = pick(rnd, PLACE), u = uf(), [w, h] = re(() => { const w = int(rnd, L3(level, 2, 5, 5), L3(level, 9, 10, 10)), h = int(rnd, L3(level, 3, 6, 6), L3(level, 9, 10, 10)); return w !== h && w * h <= L3(level, 45, 100, 100) ? [w, h] : undefined; });
  const A = w * h, nm = who(rnd), why = `Area = length ${X} width, so the length is ${A} ÷ ${w} = ${h} ${u.l}.`;
  return nq(level, `${nm}'s ${thing} is a rectangle with an area of ${A} square ${u.l}. It is ${w} ${u.l} wide. How long is it, in ${u.l}?`, h, [[A - w, `Taking the width away does not undo ${X}: divide. ${why}`], [w, `${w} is the width. ${why}`], [A, `${A} is the area. ${why}`]], `${h}. ${why}`);
}
function mwSq(rnd: Rnd, level: Level): Question {
  const [thing, uf] = pick(rnd, PLACE), u = uf(), s = int(rnd, 3, 10), A = s * s, nm = who(rnd), why = `A square's sides are equal, and ${E(s, s)} = ${A}.`;
  return nq(level, `${nm}'s ${thing} is a square with an area of ${A} square ${u.l}. How long is each side, in ${u.l}?`, s, [...(A % 4 === 0 && A / 4 !== s ? [[A / 4, `Dividing by 4 finds a side from the length around, not from the area. ${why}`] as [number, string]] : []), ...(A % 2 === 0 ? [[A / 2, `Half the area is not a side. ${why}`] as [number, string]] : []), [A, `${A} is the area. ${why}`]], `${s}. ${why}`);
}
function mwTiles(rnd: Rnd, level: Level): Question {
  const u = BG(), [w, h] = re(() => { const w = int(rnd, 3, 8), h = int(rnd, 4, 10); return w !== h ? [w, h] : undefined; }), N = w * h, nm = who(rnd), why = `${N} tiles of 1 square ${u.one} make ${N} square ${u.l}: ${N} ÷ ${w} = ${h} ${u.l} long.`;
  return nq(level, `${nm} uses all of ${N} tiles of 1 square ${u.one} to make a rectangle ${w} ${u.l} wide. How long is the rectangle, in ${u.l}?`, h, [[N - w, `Taking the width away does not undo ${X}: divide. ${why}`], [w, `${w} is the width. ${why}`], [N, `${N} is the number of tiles. ${why}`]], `${h}. ${why}`);
}
function mwSame(rnd: Rnd, level: Level): Question {
  const [p, q] = shuffled(rnd, NAMES).slice(0, 2), [a, b, c] = re(() => { const a = int(rnd, 3, 9), b = int(rnd, 4, 10), c = int(rnd, 2, 9), N = a * b; return N % c === 0 && ![a, b].includes(c) && ![a, b, c].includes(N / c) && N / c <= 20 ? [a, b, c] : undefined; });
  const N = a * b, n = N / c, why = `${p}'s ${sys("garden", "table top")} is ${E(a, b)} = ${N} square meters, so the ${sys("patio", "mat")} is ${N} ÷ ${c} = ${n} meters long.`;
  return nq(level, `${p}'s ${sys("garden", "table top")} is ${a} m by ${b} m. ${q}'s ${sys("patio", "mat")} has the same area and is ${c} m wide. How long is ${q}'s ${sys("patio", "mat")}, in meters?`, n, [[N, `${N} is the area. ${why}`], [N - c, `Taking ${c} away does not undo ${X}: divide. ${why}`], [b, `${b} m is a side of the ${sys("garden", "table top")}. ${why}`]], `${n}. ${why}`);
}
function mwMore(rnd: Rnd, level: Level): Question {
  const [w, h1, h2] = re(() => { const w = int(rnd, 3, 8), h1 = int(rnd, 3, 9), h2 = int(rnd, h1 + 1, h1 + 5); return w * h2 <= 100 && w !== h1 && w !== h2 ? [w, h1, h2] : undefined; });
  const A = w * h1, d = w * (h2 - h1), B = A + d, why = `The second garden is ${A} and ${d} more: ${B} square meters, and ${B} ÷ ${w} = ${h2} meters.`;
  return nq(level, `A garden ${w} m wide has an area of ${A} square meters. A second garden is also ${w} m wide, and its area is ${d} square meters greater. How long is the second garden, in meters?`, h2, [[h1, `${h1} m is the first garden's length. ${why}`], [B - w, `Taking the width away does not undo ${X}: divide. ${why}`], [B, `${B} is the second garden's area. ${why}`]], `${h2}. ${why}`);
}

// ---- 6-4: multiply to find the area ----
const rc2 = (rnd: Rnd, lv: Level) => re(() => { const r = int(rnd, L3(lv, 2, 4, 6), L3(lv, 4, 6, 9)), c = int(rnd, L3(lv, 3, 5, 6), L3(lv, 7, 8, 10)); return r !== c ? [r, c] as [number, number] : undefined; });
function muEq(rnd: Rnd, level: Level): Question {
  const [r, c] = rc2(rnd, level), R = E(r, c), why = `${r} rows with ${c} squares in each row: ${E(r, c)} = ${r * c} square units.`;
  return textQ(level, "Which multiplication gives the area of the rectangle in square units?", R, [[`${r} + ${c}`, `Adding the rows and the squares in a row does not count the squares. ${why}`], [E(r, c + 1), `Each row has ${c} squares, not ${c + 1}. ${why}`], [E(r + 1, c), `There are ${r} rows, not ${r + 1}. ${why}`]], say(R, why), { pic: one(rect(r, c)) });
}
function muArea(rnd: Rnd, level: Level): Question {
  const [r, c] = rc2(rnd, level), n = r * c, why = `${r} rows of ${c}: ${E(r, c)} = ${n} square units.`;
  return nq(level, "Multiply the number of rows by the number of squares in a row. What is the area of the rectangle in square units?", n, [[r + c, `Multiply, do not add. ${why}`], [(r - 1) * c, `That leaves one row out. ${why}`], [2 * (r + c), `${2 * (r + c)} is the number of unit sides around it. ${why}`]], `${n}. ${why}`, { pic: one(rect(r, c)) });
}
function muMore(rnd: Rnd, level: Level): Question {
  const [r, c] = rc2(rnd, level), n = (r + 1) * c, why = `Now ${r + 1} rows of ${c}: ${E(r + 1, c)} = ${n} square units.`;
  return nq(level, "The rectangle gets one more row of unit squares. What is its new area in square units?", n, [[r * c + 1, `One more row is ${c} squares, not 1. ${why}`], [r * c, `${r * c} is the area now, before the new row. ${why}`], [r * (c + 1), `That adds a square to each row, not a row. ${why}`]], `${n}. ${why}`, { pic: one(rect(r, c)) });
}
function muTwo(rnd: Rnd, level: Level): Question {
  const [r1, c1, r2, c2] = re(() => { const a = [int(rnd, 4, 7), int(rnd, 5, 8), int(rnd, 3, 6), int(rnd, 3, 7)]; return a[0] !== a[1] && a[2] !== a[3] && a[0] * a[1] > a[2] * a[3] ? a : undefined; });
  const A = r1 * c1, B = r2 * c2, d = A - B, s = r1 + c1 - (r2 + c2), why = `A is ${E(r1, c1)} = ${A} and B is ${E(r2, c2)} = ${B}: ${A} ${M} ${B} = ${d}.`;
  return nq(level, "How many more unit squares does rectangle A have than rectangle B?", d, [[A, `${A} is the area of rectangle A. ${why}`], [B, `${B} is the area of rectangle B. ${why}`], ...(s > 0 && s !== d ? [[s, `Compare the areas, not the rows and squares added. ${why}`] as [number, string]] : [])], `${d}. ${why}`, { pic: fp([{ cells: rect(r1, c1), name: "A" }, { cells: rect(r2, c2), name: "B" }]) });
}

// ---- 6-5: area and the distributive property ----
const dpNums = (rnd: Rnd, lv: Level) => re(() => { const a = int(rnd, L3(lv, 3, 4, 5), L3(lv, 6, 8, 9)), b1 = int(rnd, 2, 7), b2 = int(rnd, 2, 6); return b1 !== b2 && b1 + b2 <= 10 && a !== b1 + b2 ? [a, b1, b2] as [number, number, number] : undefined; });
const dpPic = (a: number, b1: number, b2: number, inner: (number | "?" | null)[], top: (number | "?")[] = [b1, b2]): CountPic => ({ kind: "area", rows: a, parts: [b1, b2], top, side: a, inner });
function dpWhole(rnd: Rnd, level: Level): Question {
  const [a, b1, b2] = dpNums(rnd, level), n = a * (b1 + b2), why = `The two parts together: ${a * b1} and ${a * b2} make ${n}, the same as ${E(a, b1 + b2)}.`;
  return nq(level, "The rectangle is split into two parts. What is the area of the whole rectangle in square units?", n, [[a * b1, `${a * b1} is only the left part. ${why}`], [a * b2, `${a * b2} is only the right part. ${why}`], [a + b1 + b2, `Adding the sides does not give the area. ${why}`]], `${n}. ${why}`, { pic: dpPic(a, b1, b2, [a * b1, a * b2]) });
}
function dpWhich(rnd: Rnd, level: Level): Question {
  const [a, b1, b2] = dpNums(rnd, level), R = `${E(a, b1)} + ${E(a, b2)}`, why = `Each part has ${a} rows: ${E(a, b1)} on the left and ${E(a, b2)} on the right, together ${a * (b1 + b2)}.`;
  return textQ(level, "Which shows the area of the whole rectangle?", R, [[`${E(a, b1)} + ${b2}`, `The right part has ${a} rows too. ${why}`], [`${E(a, b1)} + ${E(a, b1)}`, `The right part is ${b2} wide, not ${b1}. ${why}`], [`${a} + ${b1} + ${b2}`, `Adding the sides does not give the area. ${why}`]], say(R, why), { pic: dpPic(a, b1, b2, [null, null]) });
}
function dpPart(rnd: Rnd, level: Level): Question {
  const [a, b1, b2] = dpNums(rnd, level), t = a * (b1 + b2), why = `The other part is ${E(a, b1)} = ${a * b1}, so this part is ${E(a, b2)} = ${a * b2}.`;
  return nq(level, `The area of the whole rectangle is ${t} square units. What is the area of the part with the question mark?`, a * b2, [[t, `${t} is the whole rectangle. ${why}`], [a * b1, `${a * b1} is the other part. ${why}`], [t - b1, `Take away the other part's area, not its side. ${why}`]], `${a * b2}. ${why}`, { pic: dpPic(a, b1, b2, [a * b1, "?"]) });
}
function dpBlank(rnd: Rnd, level: Level): Question {
  const [a, b1, b2] = dpNums(rnd, level), t = b1 + b2, why = `The side of ${t} is split into ${b1} and ${b2}, so ${E(a, t)} = ${E(a, b1)} + ${E(a, b2)}.`;
  return nq(level, `${E(a, t)} = ${E(a, b1)} + ${a} ${X} ___. What number goes in the blank?`, b2, [[t, `${t} is the whole side. ${why}`], [a * b2, `${a * b2} is the area of the right part; the blank is its side. ${why}`], [b1, `${b1} is the left part's side. ${why}`]], `${b2}. ${why}`, { pic: dpPic(a, b1, b2, [null, null]) });
}
function dpSide(rnd: Rnd, level: Level): Question {
  const [a, b1, b2] = dpNums(rnd, level), why = `The right part has ${a} rows and an area of ${a * b2}: ${a * b2} ÷ ${a} = ${b2}.`;
  return nq(level, "What number goes where the question mark is?", b2, [[a * b2, `${a * b2} is the area of the part; the question mark is its side. ${why}`], [a * b2 - a, `Taking ${a} away does not undo ${X}: divide. ${why}`], [b1, `${b1} is the left part's side. ${why}`]], `${b2}. ${why}`, { pic: dpPic(a, b1, b2, [a * b1, a * b2], [b1, "?"]) });
}
function dpSplit(rnd: Rnd, level: Level): Question {
  const [a, b1, b2] = dpNums(rnd, level), t = b1 + b2, R = `${E(a, b1)} + ${E(a, b2)}`, why = `${b1} and ${b2} make ${t}, and both parts have ${a} rows: ${a * b1} and ${a * b2} make ${a * t}.`;
  return textQ(level, `Which split gives the area of a rectangle of ${rowsOf(a, t)} unit squares?`, R, [[`${E(a, b1)} + ${E(a, b2 + 1)}`, `${b1} and ${b2 + 1} make ${t + 1}, not ${t}. ${why}`], [`${E(a, b1)} + ${b2}`, `Both parts have ${a} rows. ${why}`], [`${E(a, b1 - 1)} + ${E(a, b2)}`, `${b1 - 1} and ${b2} make ${t - 1}, not ${t}. ${why}`]], say(R, why));
}

// ---- 6-6: figures split into rectangles ----
/** A figure: r1 rows of c1 yellow squares under r2 rows of c2 blue ones, on the left or the right. */
const Lcells = (r1: number, c1: number, r2: number, c2: number, right: boolean) => [...Array.from({ length: r2 }, () => (right ? " ".repeat(c1 - c2) + "x".repeat(c2) : "x".repeat(c2) + " ".repeat(c1 - c2))), ...rect(r1, c1)];
const Lnums = (rnd: Rnd, lv: Level) => re(() => { const r1 = int(rnd, 2, L3(lv, 3, 4, 4)), c1 = int(rnd, 4, L3(lv, 6, 7, 7)), r2 = int(rnd, 2, 3), c2 = int(rnd, 2, c1 - 1); return r1 * c1 !== r2 * c2 ? [r1, c1, r2, c2] as [number, number, number, number] : undefined; });
function cxWhole(rnd: Rnd, level: Level): Question {
  const [r1, c1, r2, c2] = Lnums(rnd, level), n = r1 * c1 + r2 * c2, why = `Yellow ${E(r1, c1)} = ${r1 * c1} and blue ${E(r2, c2)} = ${r2 * c2} make ${n}.`;
  return nq(level, "The figure is split into a yellow rectangle and a blue rectangle. What is the area of the whole figure in square units?", n, [[r1 * c1, `${r1 * c1} is only the yellow rectangle. ${why}`], [r2 * c2, `${r2 * c2} is only the blue rectangle. ${why}`], [(r1 + r2) * c1, `${(r1 + r2) * c1} is the rectangle around the figure; its empty corner is not part of it. ${why}`]], `${n}. ${why}`, { pic: one(Lcells(r1, c1, r2, c2, rnd() < 0.5)) });
}
function cxSentence(rnd: Rnd, level: Level): Question {
  const [r1, c1, r2, c2] = Lnums(rnd, level), n = r1 * c1 + r2 * c2, R = `${E(r1, c1)} + ${E(r2, c2)}`, why = `Yellow is ${E(r1, c1)} and blue is ${E(r2, c2)}: together ${n}.`;
  const l: [string, number, string][] = [[E(r1 + r2, c1), (r1 + r2) * c1, `That is the rectangle around the figure, with its empty corner. ${why}`], [`${E(r1, c1)} + ${c2}`, r1 * c1 + c2, `The blue part has ${r2} rows. ${why}`], [`${E(r1, c1)} + ${E(r2, c1)}`, r1 * c1 + r2 * c1, `The blue part is ${c2} wide, not ${c1}. ${why}`], [`${E(r1, c1)} + ${E(r2, c2 + 1)}`, r1 * c1 + r2 * (c2 + 1), `The blue part is ${c2} wide. ${why}`]];
  return textQ(level, "Which shows the area of the figure?", R, l.filter(([, v]) => v !== n).map(([o, , t]): [string, string] => [o, t]), say(R, why), { pic: one(Lcells(r1, c1, r2, c2, rnd() < 0.5)) });
}
/** A w × h figure with a corner nw × nh cut out at the top right (nx = w − nw), split into A (left) and B (right). */
const Lr = (rnd: Rnd, lv: Level) => re(() => { const w = int(rnd, L3(lv, 4, 6, 7), L3(lv, 7, 9, 10)), h = int(rnd, L3(lv, 3, 4, 5), L3(lv, 6, 7, 8)), nw = int(rnd, 1, w - 2), nh = int(rnd, 1, h - 2); return [w, h, nw, nh] as [number, number, number, number]; });
function cxRl(rnd: Rnd, level: Level, ask: "all" | "B"): Question {
  const u = pick(rnd, units()), [w, h, nw, nh] = Lr(rnd, level), nx = w - nw, A = nx * h, B = nw * (h - nh), n = A + B;
  const pic: CountPic = { kind: "rlab", w, h, notch: [nx, nw, nh], labels: [len(nx, u), null, null, len(h - nh, u), len(w, u), len(h, u)], cuts: [[nx, nh, nx, h]], marks: [[nx / 2, h / 2, "A"], [nx + nw / 2, nh + (h - nh) / 2, "B"]] };
  const why = `A is ${E(nx, h)} = ${A}. B is ${w} ${M} ${nx} = ${nw} wide and ${h - nh} tall: ${E(nw, h - nh)} = ${B}.`;
  if (ask === "B") return nq(level, `The figure is split into rectangles A and B. What is the area of rectangle B in square ${u.l}?`, B, [[w * (h - nh), `B is ${nw} ${u.l} wide, not ${w}. ${why}`], [A, `${A} is rectangle A. ${why}`], [nw * h, `B is ${h - nh} ${u.l} tall, not ${h}. ${why}`]], `${B}. ${why}`, { pic });
  return nq(level, `The figure is split into rectangles A and B. What is the area of the figure in square ${u.l}?`, n, [[w * h, `${w * h} is the rectangle around it; the cut-out corner is not part of the figure. ${why}`], [A, `${A} is only rectangle A. ${why}`], [A + w * (h - nh), `B is ${nw} ${u.l} wide, not ${w}. ${why} Together ${n}.`]], `${n}. ${why} Together ${n}.`, { pic });
}
function cx3(rnd: Rnd, level: Level): Question {
  const [r1, c1, r2, c2, r3, c3] = re(() => { const c1 = int(rnd, 5, 7), c2 = int(rnd, 3, c1 - 1), c3 = int(rnd, 1, c2 - 1), r = [int(rnd, 1, 3), int(rnd, 1, 2), int(rnd, 1, 2)]; return r[0] * c1 !== r[1] * c2 ? [r[0], c1, r[1], c2, r[2], c3] : undefined; });
  const right = rnd() < 0.5, row = (k: number, ch: string) => (right ? " ".repeat(c1 - k) + ch.repeat(k) : ch.repeat(k) + " ".repeat(c1 - k));
  const cells = [...Array.from({ length: r3 }, () => row(c3, "o")), ...Array.from({ length: r2 }, () => row(c2, "x")), ...rect(r1, c1)];
  const a = r1 * c1, b = r2 * c2, c = r3 * c3, n = a + b + c, why = `Yellow ${E(r1, c1)} = ${a}, blue ${E(r2, c2)} = ${b}, pink ${E(r3, c3)} = ${c}: together ${n}.`;
  return nq(level, "The figure is split into three rectangles. What is its area in square units?", n, [[(r1 + r2 + r3) * c1, `That is the rectangle around the figure, with its empty squares. ${why}`], [a + b, `The pink rectangle is part of the figure too. ${why}`], [b + c, `The yellow rectangle is part of the figure too. ${why}`]], `${n}. ${why}`, { pic: one(cells) });
}
/** A w × h figure with nw × nh cut out of the middle of its top, nx from the left, r from the right. */
const Ur = (rnd: Rnd, lv: Level) => re(() => { const w = int(rnd, 7, 10), h = int(rnd, L3(lv, 4, 4, 5), 7), nx = int(rnd, 2, 3), nw = int(rnd, 3, 4), nh = int(rnd, 1, h - 2), r = w - nx - nw; return r >= 2 ? [w, h, nx, nw, nh, r] as number[] : undefined; });
function cxU(rnd: Rnd, level: Level): Question {
  const u = pick(rnd, units()), [w, h, nx, nw, nh, r] = Ur(rnd, level), A = nx * h, Cc = r * h, B = nw * (h - nh), n = A + B + Cc;
  const pic: CountPic = { kind: "rlab", w, h, notch: [nx, nw, nh], labels: [len(nx, u), len(nh, u), null, null, len(r, u), null, len(w, u), len(h, u)], cuts: [[nx, nh, nx, h], [nx + nw, nh, nx + nw, h]], marks: [[nx / 2, h / 2, "A"], [nx + nw / 2, nh + (h - nh) / 2, "B"], [w - r / 2, h / 2, "C"]] };
  const why = `A is ${E(nx, h)} = ${A} and C is ${E(r, h)} = ${Cc}. B is ${nw} wide (${w} take away ${nx} and ${r}) and ${h - nh} tall: ${E(nw, h - nh)} = ${B}. Together ${n}.`;
  return nq(level, `The figure is split into rectangles A, B and C. What is its area in square ${u.l}?`, n, [[w * h, `${w * h} is the rectangle around it; the cut-out is not part of the figure. ${why}`], [A + Cc, `Rectangle B is part of the figure too. ${why}`], [A + Cc + nw * h, `B is ${h - nh} ${u.l} tall, not ${h}. ${why}`]], `${n}. ${why}`, { pic });
}

// ---- 6-6: area of complex figures ----
function cxFull(where: "right" | "left") {
  return (rnd: Rnd, level: Level): Question => {
    const u = pick(rnd, units()), [w, h, nw, nh] = Lr(rnd, level), n = w * h - nw * nh;
    const pic: CountPic = where === "right"
      ? { kind: "rlab", w, h, notch: [w - nw, nw, nh], labels: [len(w - nw, u), len(nh, u), len(nw, u), len(h - nh, u), len(w, u), len(h, u)] }
      : { kind: "rlab", w, h, notch: [0, nw, nh], labels: [len(w - nw, u), len(h, u), len(w, u), len(h - nh, u), len(nw, u), len(nh, u)] };
    const why = `The rectangle around it is ${E(w, h)} = ${w * h}; the cut-out corner is ${E(nw, nh)} = ${nw * nh}: ${w * h} ${M} ${nw * nh} = ${n}.`;
    return nq(level, `What is the area of the figure in square ${u.l}?`, n, [[w * h, `${w * h} is the rectangle around it, with the cut-out corner. ${why}`], [2 * (w + h), `${2 * (w + h)} is the length around the figure. ${why}`], [w * h - nw - nh, `Take away the corner's area, not its sides. ${why}`]], `${n}. ${why}`, { pic });
  };
}
function cxPart(where: "right" | "left") {
  return (rnd: Rnd, level: Level): Question => {
    const u = pick(rnd, units()), [w, h, nw, nh] = Lr(rnd, level), n = w * h - nw * nh, nx = w - nw;
    const pic: CountPic = where === "right"
      ? { kind: "rlab", w, h, notch: [nx, nw, nh], labels: [len(nx, u), null, null, len(h - nh, u), len(w, u), len(h, u)] }
      : { kind: "rlab", w, h, notch: [0, nw, nh], labels: [len(nx, u), len(h, u), len(w, u), len(h - nh, u), null, null] };
    const why = `The cut-out corner is ${w} ${M} ${nx} = ${nw} wide and ${h} ${M} ${h - nh} = ${nh} tall: ${E(w, h)} = ${w * h}, take away ${E(nw, nh)} = ${nw * nh}, leaves ${n}.`;
    return nq(level, `What is the area of the figure in square ${u.l}?`, n, [[w * h, `${w * h} is the rectangle around it, with the cut-out corner. ${why}`], [nx * h + w * (h - nh), `The two parts overlap: the bottom part is under the top one. ${why}`], [nx * h, `${nx * h} is only the part ${nx} ${u.l} wide. ${why}`]], `${n}. ${why}`, { pic });
  };
}
function cxWay(rnd: Rnd, level: Level): Question {
  const u = pick(rnd, units()), [w, h, nw, nh] = Lr(rnd, level), n = w * h - nw * nh, R = `${E(w, h)} ${M} ${E(nw, nh)}`, why = `The rectangle around it, take away the cut-out corner: ${w * h} ${M} ${nw * nh} = ${n}.`;
  const pic: CountPic = { kind: "rlab", w, h, notch: [w - nw, nw, nh], labels: [len(w - nw, u), len(nh, u), len(nw, u), len(h - nh, u), len(w, u), len(h, u)] };
  const l: [string, number, string][] = [[E(w, h), w * h, `That keeps the cut-out corner. ${why}`], [`${E(w, h)} ${M} ${E(nw, h)}`, w * h - nw * h, `The corner is ${nh} tall, not ${h}. ${why}`], [`${E(w, h)} ${M} ${nw}`, w * h - nw, `Take away the corner's area, not one side. ${why}`], [`${E(w, h)} ${M} ${E(w, nh)}`, w * h - w * nh, `The corner is ${nw} wide, not ${w}. ${why}`]];
  return textQ(level, "Which shows the area of the figure?", R, l.filter(([, v]) => v !== n).map(([o, , t]): [string, string] => [o, t]), say(R, why), { pic });
}
function cxU2(rnd: Rnd, level: Level): Question {
  const u = pick(rnd, units()), [w, h, nx, nw, nh, r] = Ur(rnd, level), n = w * h - nw * nh;
  const pic: CountPic = { kind: "rlab", w, h, notch: [nx, nw, nh], labels: [len(nx, u), len(nh, u), len(nw, u), null, len(r, u), len(h, u), len(w, u), null] };
  const why = `The rectangle around it is ${E(w, h)} = ${w * h}; the cut-out is ${E(nw, nh)} = ${nw * nh}: ${w * h} ${M} ${nw * nh} = ${n}.`;
  return nq(level, `What is the area of the figure in square ${u.l}?`, n, [[w * h, `${w * h} keeps the cut-out. ${why}`], [w * h - nw * h, `The cut-out is ${nh} tall, not ${h}. ${why}`], [nx * h + r * h, `The part under the cut-out belongs to the figure too. ${why}`]], `${n}. ${why}`, { pic });
}

// ---- 6-7: rectangles with missing squares ----
/** r × c with only one row (top or bottom) and one column (left or right) of squares shown. */
function edge(rnd: Rnd, r: number, c: number): string[] {
  const ri = pick(rnd, [0, r - 1]), ci = pick(rnd, [0, c - 1]);
  return Array.from({ length: r }, (_, i) => Array.from({ length: c }, (_, j) => (i === ri || j === ci ? "#" : ".")).join(""));
}
const mqRC = (rnd: Rnd, lv: Level) => re(() => { const r = int(rnd, L3(lv, 3, 5, 6), L3(lv, 5, 7, 9)), c = int(rnd, L3(lv, 3, 5, 7), L3(lv, 6, 8, 10)); return r !== c ? [r, c] as [number, number] : undefined; });
function mqEdge(rnd: Rnd, level: Level): Question {
  const [r, c] = mqRC(rnd, level), n = r * c, why = `The row shows ${c} squares in each row and the column shows ${r} rows: ${E(r, c)} = ${n}.`;
  return nq(level, "Some unit squares are missing from the rectangle. What is the area of the whole rectangle in square units?", n, [[r + c - 1, `${r + c - 1} is only the squares you see. ${why}`], [r + c, `Adding the row and the column does not give the area. ${why}`], [(r - 1) * c, `That leaves one row out. ${why}`]], `${n}. ${why}`, { pic: one(edge(rnd, r, c), { outline: true }) });
}
function mqHole(rnd: Rnd, level: Level): Question {
  const r = int(rnd, 3, 5), c = int(rnd, 4, 6), hr = int(rnd, 1, 2), hc = int(rnd, 2, 3), y = int(rnd, 0, r - hr), x = int(rnd, 0, c - hc), k = hr * hc;
  const cells = Array.from({ length: r }, (_, i) => Array.from({ length: c }, (_, j) => (i >= y && i < y + hr && j >= x && j < x + hc ? "." : "#")).join(""));
  const why = `The gap is ${rowsOf(hr, hc)}: ${E(hr, hc)} = ${k} squares.`;
  return nq(level, "How many unit squares are missing from the rectangle?", k, [[r * c, `${r * c} is the whole rectangle. ${why}`], [r * c - k, `${r * c - k} is the squares that are there. ${why}`], [hr + hc, `Multiply the gap's rows by its columns. ${why}`]], `${k}. ${why}`, { pic: one(cells, { outline: true }) });
}
function mqNeed(rnd: Rnd, level: Level): Question {
  const [r, c] = mqRC(rnd, level), n = r * c - (r + c - 1), why = `The whole is ${E(r, c)} = ${r * c}. The row and the column show ${r + c - 1} squares, the corner once: ${r * c} ${M} ${r + c - 1} = ${n}.`;
  return nq(level, "How many more unit squares are needed to cover the whole rectangle?", n, [[r * c, `${r * c} is the whole area; some squares are there already. ${why}`], [r * c - r - c, `The corner square is in both the row and the column: you took it away twice. ${why}`], [r + c - 1, `${r + c - 1} is the squares already there. ${why}`]], `${n}. ${why}`, { pic: one(edge(rnd, r, c), { outline: true }) });
}

// ---- 6-7: the area between two rectangles ----
/** A W × H rectangle with an a × b one inside it, at least 3 squares each way (room for its labels) and 1 from each side. */
const hole = (rnd: Rnd, lv: Level) => re(() => { const W = int(rnd, L3(lv, 6, 7, 7), L3(lv, 8, 10, 10)), H = int(rnd, L3(lv, 5, 6, 6), L3(lv, 6, 8, 8)), a = int(rnd, 3, W - 2), b = int(rnd, 3, H - 2); return a !== b && W * H - a * b > 0 ? [W, H, a, b, int(rnd, 1, W - a - 1), int(rnd, 1, H - b - 1)] : undefined; });
function btArea(rnd: Rnd, level: Level): Question {
  const u = pick(rnd, units()), [W, H, a, b, x, y] = hole(rnd, level), n = W * H - a * b, why = `The big rectangle is ${E(W, H)} = ${W * H} and the white one ${E(a, b)} = ${a * b}: ${W * H} ${M} ${a * b} = ${n}.`;
  return nq(level, `What is the area of the yellow part, between the two rectangles, in square ${u.l}?`, n, [[W * H, `${W * H} is the whole big rectangle. ${why}`], [a * b, `${a * b} is the white rectangle. ${why}`], [(W - a) * (H - b), `Taking away the sides does not give the area between: take away the areas. ${why}`]], `${n}. ${why}`, { pic: { kind: "rlab", w: W, h: H, labels: [len(W, u), null, null, len(H, u)], hole: [x, y, a, b], holeLabels: [len(a, u), len(b, u)] } });
}
function btWord(rnd: Rnd, level: Level): Question {
  const [W, H, a, b] = hole(rnd, level), n = W * H - a * b, nm = who(rnd), why = `The garden is ${E(W, H)} = ${W * H} and the pond ${E(a, b)} = ${a * b}: ${W * H} ${M} ${a * b} = ${n}.`;
  return nq(level, `${nm}'s garden is ${W} m by ${H} m. A pond in it is ${a} m by ${b} m, and the rest is grass. How many square meters are grass?`, n, [[W * H, `${W * H} is the whole garden. ${why}`], [a * b, `${a * b} is the pond. ${why}`], [(W - a) * (H - b), `Taking away the sides does not give the area: take away the areas. ${why}`]], `${n}. ${why}`);
}
function btMiss(rnd: Rnd, level: Level): Question {
  const u = pick(rnd, units()), [W, H, a, b, x, y] = hole(rnd, level), N = W * H - a * b, why = `The white rectangle is ${W * H} ${M} ${N} = ${a * b}, and ${a * b} ÷ ${a} = ${b}.`;
  return nq(level, `The yellow part has an area of ${N} square ${u.l}. What is the length of the side with the question mark, in ${u.l}?`, b, [[a * b, `${a * b} is the white rectangle's area; divide it by its width. ${why}`], [H - b, `Find the white rectangle's area first. ${why}`], [W * H, `${W * H} is the big rectangle. ${why}`]], `${b}. ${why}`, { pic: { kind: "rlab", w: W, h: H, labels: [len(W, u), null, null, len(H, u)], hole: [x, y, a, b], holeLabels: [len(a, u), "?"] } });
}
function btPath(rnd: Rnd, level: Level): Question {
  const [a, b] = re(() => { const a = int(rnd, 3, 9), b = int(rnd, 2, 6); return a !== b ? [a, b] : undefined; }), n = (a + 2) * (b + 2) - a * b, why = `With the path the pool and path are ${a + 2} m by ${b + 2} m: ${E(a + 2, b + 2)} = ${(a + 2) * (b + 2)}, take away the pool ${E(a, b)} = ${a * b}, leaves ${n}.`;
  return nq(level, `A pool is ${a} m by ${b} m. A path 1 meter wide goes all around it. What is the area of the path in square meters?`, n, [[(a + 2) * (b + 2), `${(a + 2) * (b + 2)} is the pool and the path together. ${why}`], [(a + 1) * (b + 1) - a * b, `The path is on both sides: add 2 to each side, not 1. ${why}`], [2 * (a + b), `The 4 corners of the path are part of it too. ${why}`]], `${n}. ${why}`);
}

const T6 = {
  cv: Q6(cvArea, cvPart, cvArea, cvMost, cvDiff, cvArea),
  mk: Q6(mkAdd, mkDo, mkTake, mkDo, mkRows, mkFigs),
  nu: Q6(nuTile("tri"), nuTile("half"), nuTo, nuFrom, nuBig, nuMix),
  sel: Q6(selHas("tri"), selHas("half"), selHas("plain"), selNot, selTwo, selNot),
  mr: Q6(mrWhich, mrRow, mrHowMany, mrNot, mrRemake, mrSame),
  su: Q6(suTile(false), suUnit, suTile(true), suRows, suCmp, suMore),
  same: Q6(samePair("easy"), sameNeed, samePair("medium"), sameRect, samePair("hard"), sameRect),
  grid: Q6(gridArea(0), gridArea(0), gridArea(2), gridWhite(0), gridArea(4), gridWhite(2)),
  rs: Q6(rsRect, rsSq, rsRect, rsCmp, rsWhich, rsSame),
  ms: Q6(msSide, msSq, msSide, msSame, msPair, msSqRect),
  aw: Q6(awRect, awSq, awTiles, awCmp, awBoxes, awTwo),
  mw: Q6(mwSide, mwSq, mwTiles, mwSide, mwSame, mwMore),
  mu: Q6(muEq, muArea, muMore, muArea, muArea, muTwo),
  dp: Q6(dpWhole, dpWhich, dpPart, dpBlank, dpSide, dpSplit),
  cx1: Q6(cxWhole, cxSentence, (r, l) => cxRl(r, l, "all"), (r, l) => cxRl(r, l, "B"), cx3, cxU),
  cx2: Q6(cxFull("right"), cxFull("left"), cxPart("right"), cxWay, cxU2, cxPart("left")),
  mq: Q6(mqEdge, mqHole, mqEdge, mqNeed, mqEdge, mqNeed),
  bt: Q6(btArea, btArea, btArea, btWord, btMiss, btPath),
};

// ---- Topic 6 introductions (sides of 11 to 15 and areas past 100: never a question's numbers; no + or − between numbers) ----
const CVI: IntroPart = { heading: "Area of figures made of unit squares", text: "Area is how much space a flat figure covers. A unit square has sides of 1 unit; its area is 1 square unit. A figure made of unit squares, with no gaps and no overlaps, has an area of as many square units as it has squares. Count row by row so each square is counted once. The sides around the figure and the empty squares of a rectangle around it are not its area. For a part of one color, count only its squares. To compare figures, find each area: the one with more squares is greater, and the difference says by how much." };
const MKI: IntroPart = { heading: "Figures with a given area", text: "To make a figure with a given area, use that many unit squares, each touching another along a whole side. Many different figures have the same area. To change a figure's area, count its squares first. With fewer squares than wanted, add the difference; with more, take the difference away; with the same number, nothing is to be done. Equal rows are quick to count: rows × squares in each row. Squares shared into figures of the same area: the squares ÷ the area of one figure." };
const NUI: IntroPart = { heading: "Other units of area", text: "Area can be measured with any unit that covers a figure with no gaps and no overlaps: squares, triangles or small rectangles. Count the units. When each square is cut into 2 triangles, the area in triangles is double the area in squares, and the area in squares is half the area in triangles. Smaller units make a bigger number. A big tile that covers the same as 4 small tiles counts as 4 small tiles. To put two areas together, change them to the same unit first." };
const SELI: IntroPart = { heading: "Choosing figures by area", text: "To find a figure with a given area, find the area of each figure in the unit asked. When each square is cut into 2 triangles or 2 small rectangles, count those units, or count the squares and double. A figure with as many squares as the number asked does not have that many triangles: it has twice as many. Figures with the same number of units have the same area, even with different shapes. For two figures together, put their areas together." };
const MRI: IntroPart = { heading: "Rectangles with a given area", text: "A rectangle of unit squares has equal rows: its area is rows × squares in each row. To make a rectangle with a given area, find two numbers that multiply to make it; each pair is a rectangle. A rectangle turned, 11 rows of 12 or 12 rows of 11, is the same rectangle. Do not forget 1 row of all the squares. Two numbers that only add up to the area do not make it. Squares in each row = area ÷ rows. The same squares in new rows keep the same area." };
const SUI: IntroPart = { heading: "Square units", text: "Area is measured in square units. A square centimeter (sq cm) has sides of 1 cm, a square meter (sq m) sides of 1 m. Small things are measured in square centimeters; big ones, like floors, in square meters. Centimeters and meters measure length, not area. A tiled rectangle: rows × tiles in each row, with the square unit. One more row adds a whole row of tiles." };
const SAMEI: IntroPart = { heading: "The same area", text: "Two figures have the same area when they cover the same number of unit squares, even with different shapes. Find the area of each figure, then compare. Two half squares make one whole square. A rectangle has an area of rows × squares in each row: look for a figure with that many squares, not with the rows and squares added. To give a figure the same area as another, add the difference." };
const GRIDI: IntroPart = { heading: "Area on grids", text: "On grid paper each square is 1 square unit, such as 1 square centimeter. Count the squares inside the figure. A square cut from corner to corner gives 2 half squares: 2 halves make 1 whole square unit, so count the halves and halve that number. The white part of a grid is the whole grid take away the figure: the grid's area is its rows × columns." };
const RSI: IntroPart = { heading: "Area of rectangles and squares", text: "The area of a rectangle is its length × its width, in square units. A square has 4 equal sides, so its area is side × side. Do not add the sides: all 4 sides added give the length around, not the area. To compare two rectangles, find both areas and take the smaller away. Rectangles with the same length around can have different areas. To find a rectangle with a given area, check length × width of each." };
const MSI: IntroPart = { heading: "Missing side lengths", text: "Area = length × width, so a missing side = area ÷ the side you know. Taking the side away from the area does not work. For a square, find the number that times itself makes the area. When two rectangles have the same area, find the area of the first, then divide it by the side you know of the second. When one side is 1 longer than the other, look for two numbers next to each other that multiply to make the area." };
const AWI: IntroPart = { heading: "Area stories", text: "Find the length and the width, then multiply: the area is in square units. A square's sides are equal. A floor covered with tiles of 1 square meter takes as many tiles as its area. For boxes of tiles, divide the tiles by the number in a box. To compare two areas, find both and take the smaller away. For two places, find each area, then put them together. The length around is not the area." };
const MWI: IntroPart = { heading: "Missing sides in stories", text: "When a story gives the area and one side, the other side = area ÷ the side you know; check that side × side makes the area. Taking the side away from the area does not work. A square's sides are equal: find the number that times itself makes the area. Tiles of 1 square unit, all used, make that many square units. With the same area as another place, find that area first. With a greater area, put the extra with the first area, then divide." };
const MUI: IntroPart = { heading: "Multiply to find the area", text: "A rectangle made of unit squares has equal rows. Instead of counting one by one, multiply: rows × squares in each row = the area in square units. Adding the rows and the squares in a row does not give the area. One more row adds a whole row of squares. To compare two rectangles, multiply for each, then take the smaller away." };
const DPI: IntroPart = { heading: "Area and the distributive property", text: "A rectangle can be split into two smaller rectangles with the same number of rows. The whole area is the two parts' areas put together: rows × the left part's side and rows × the right part's side. The two sides must make the whole side. To find a part's area from the whole, take the other part away. To find a part's side, divide its area by the rows." };
const CX1I: IntroPart = { heading: "Split figures into rectangles", text: "A figure made of rectangles can be split into rectangles that do not overlap. Find each rectangle's area, length × width, then put the areas together. A missing side comes from the others: the whole bottom take away the left part's top gives the right part's width. The rectangle around the figure is too big: its cut-out is not part of the figure. With three rectangles, put all three areas together." };
const CX2I: IntroPart = { heading: "Area of complex figures", text: "There are two ways. Split the figure into rectangles and put their areas together, or find the rectangle around it and take away the cut-out part's area. Both give the same area. Missing sides come from the others: the whole side take away the part you know. Taking away side lengths does not give the area: take away the cut-out's length × width." };
const MQI: IntroPart = { heading: "Rectangles with missing squares", text: "When some unit squares are missing, use the structure: a full row shows how many squares are in each row, and a full column shows how many rows there are. Multiply them for the whole area. To find how many squares are missing or still needed, take the squares you see from the whole area. The corner square belongs to both the row and the column: count it only once." };
const BTI: IntroPart = { heading: "Area between two rectangles", text: "To find the area between a big rectangle and a smaller one inside it, find both areas and take the small one from the big one. Taking away the sides does not work. To find a missing side of the inside rectangle, find its area first, the big area take away the part between, then divide by the side you know. A path 1 wide all around a rectangle makes it 2 longer each way." };

const T6I = {
  cv: [CVI, ex("A figure has rows of 11, 12 and 13 squares: 36 squares, so its area is 36 square units. A figure of 40 squares is 4 square units greater.")],
  mk: [MKI, ex("Wanted: 25 square units. A figure of 21 squares needs 4 more; a figure of 28 squares needs 3 taken away. 11 rows of 3 use 33 squares. 120 squares make 10 figures of 12.")],
  nu: [NUI, ex("A rectangle of 45 squares is 90 triangles. 104 triangles make 52 squares. 13 big tiles of 4 small tiles each cover 52 small tiles.")],
  sel: [SELI, ex("A figure of 13 squares has an area of 26 triangles. Figures of 13 and 14 squares together cover 54 triangles.")],
  mr: [MRI, ex("Area 44: 1 row of 44, 2 rows of 22 and 4 rows of 11 are 3 different rectangles. 4 rows of 11 made again in 2 rows have 22 squares in each row.")],
  su: [SUI, ex("A wall with 11 rows of 12 tiles of 1 sq m: 132 sq m. A 12th row makes 144 sq m.")],
  same: [SAMEI, ex("A rectangle of 11 rows of 12 and a figure of 132 squares have the same area. A figure of 130 squares needs 2 more.")],
  grid: [GRIDI, ex("21 whole squares and 6 half squares: an area of 24 square units. On a grid of 11 rows of 12, the white part around it is 108 square units.")],
  rs: [RSI, ex("A rectangle 12 m by 11 m: 132 sq m. A square with sides of 12 m: 144 sq m; a rectangle 13 m by 11 m has the same length around, but 143 sq m.")],
  ms: [MSI, ex("Area 132 sq cm, one side 12 cm: 132 ÷ 12 = 11 cm. A square of 144 sq cm has sides of 12 cm. Area 156 sq m, sides 1 meter apart: 12 m and 13 m.")],
  aw: [AWI, ex("A hall 12 m by 11 m has an area of 132 sq m. A floor of 144 sq m takes 144 tiles: 12 boxes of 12.")],
  mw: [MWI, ex("A hall of 132 sq m is 11 m wide: 132 ÷ 11 = 12 m long. A square room of 144 sq m has sides of 12 m. A hall 11 m wide with 11 sq m more is 13 m long.")],
  mu: [MUI, ex("11 rows of 12 unit squares: 11 × 12 = 132 square units. A 12th row makes 144 square units.")],
  dp: [DPI, ex("12 rows split into parts 6 and 7 wide: 12 × 6 = 72 and 12 × 7 = 84, so 12 × 13 = 156. If the whole is 156 and one part 72, the other is 84, and 84 ÷ 12 = 7.")],
  cx1: [CX1I, ex("A figure split into 12 by 11 and 3 by 4: 132 and 12 make 144 square units. A bottom of 15 with a left part 12 long leaves a right part 3 long.")],
  cx2: [CX2I, ex("A rectangle 12 by 11 with a 3 by 4 corner cut out: 132 take away 12 leaves 120. Split instead: 12 by 7 and 9 by 4 are 84 and 36, also 120.")],
  mq: [MQI, ex("A row of 12 and a column of 11 shown: the area is 132 square units. They show 22 squares, the corner once, so 110 are missing.")],
  bt: [BTI, ex("A pool 12 m by 11 m in a yard 15 m by 14 m: 210 take away 132 leaves 78 sq m. A path 1 m wide around it: 14 by 13 is 182, so the path is 50 sq m.")],
};

export const CHAPTERS: GkChapter[] = [
  C("6.1.1", T6I.cv, T6.cv),
  C("6.1.2", T6I.mk, T6.mk),
  C("6.2.1", T6I.nu, T6.nu),
  C("6.2.2", T6I.sel, T6.sel),
  C("6.2.3", T6I.mr, T6.mr),
  both(C("6.3.1", T6I.su, T6.su)),
  C("6.3.2", T6I.same, T6.same),
  both(C("6.3.3", T6I.grid, T6.grid)),
  both(C("6.4.1", T6I.rs, T6.rs)),
  both(C("6.4.2", T6I.ms, T6.ms)),
  both(C("6.4.3", T6I.aw, T6.aw)),
  both(C("6.4.4", T6I.mu, T6.mu)),
  both(C("6.4.5", T6I.mw, T6.mw)),
  both(C("6.5.1", T6I.dp, T6.dp)),
  both(C("6.6.1", T6I.cx1, T6.cx1)),
  both(C("6.6.2", T6I.cx2, T6.cx2)),
  both(C("6.7.1", T6I.mq, T6.mq)),
  both(C("6.7.2", T6I.bt, T6.bt)),
];
