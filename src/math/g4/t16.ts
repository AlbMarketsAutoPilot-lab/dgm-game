// Math mode M9, Grade 4 Topic 16
// ==== Topic 16: Lines, Angles, and Shapes. Grade 3 Topic 15 sorts quadrilaterals by right angles, parallel sides and
// equal sides (best name, every name, "Every ... is a ..."); Grade 3 Topic 16 compares area and perimeter of small
// rectangles; Grade 3 Topic 17 names parallel, perpendicular and intersecting lines from two lines, counts the parallel
// and perpendicular sides of named shapes and finds the parallel pair among three lines. Topic 16 goes further (Common
// Core 4.G.A.1-3, with 4.MD.A.3 and 4.OA.A.1 in the last chapter): lines named by letters on dot paper, judged by the
// dots without marks, with up to four lines (which line, how many pairs) and by reasoning (two lines parallel or
// perpendicular to a third, a chain of three); parallel and perpendicular segments in polygons with lettered corners;
// triangles classified by their angles (pictures, three angle measures, how many acute angles, true sentences) and by
// their sides (side lengths, perimeters of isosceles and equilateral triangles, two steps), then both ways at once
// (two names, which cannot exist); quadrilaterals described with parallel and perpendicular sides and by their letters
// (what must ABCD be), names that fit and do not fit, every name of a shape, one name for two shapes; the angles and
// sides of quadrilaterals by their letters (which angle is obtuse, which side is as long as AB); lines of symmetry
// (which dashed line is one, which shape has none, how many, a shape finished across its line, all the lines drawn);
// how quadrilaterals are related (true sentences with every, some and no, the reason, what is wrong with a claim, what
// must a shape be); area and perimeter related (same perimeter, same area, the greatest area, the smallest perimeter,
// both sides doubled). Shapes are drawn from their corners on the grid, lines from points on dot paper, so the test
// works out every answer again. Side lengths, areas and perimeters have Metric and US versions (16.2.2, 16.6.2). ====
import { ex, type GkChapter, int, type Opt, pick, pickOne, type Rnd, shuffled } from "../gk";
import type { IntroPart, Level, Question } from "../course";
import { COL14, corners14, textQ, turn14 } from "../g1";
import { KITE15, PG15 } from "../g3/t15";
import type { CountPic, GeoShape } from "../../render/art-count";
import type { LFig } from "../../render/art-lines";
import { C, type Cand, cm, type Gen, nqC, Q6, re, type TCand, who, X } from "./shared";

type V = [number, number];
type P = V[];
let US = false;
const I = (heading: string, text: string, e: string): IntroPart[] => [{ heading, text }, ex(e)];
const sub = (a: V, b: V): V => [b[0] - a[0], b[1] - a[1]];
const crs = (u: V, v: V) => u[0] * v[1] - u[1] * v[0];
const dt = (u: V, v: V) => u[0] * v[0] + u[1] * v[1];
const l2 = (u: V) => u[0] ** 2 + u[1] ** 2;
const sideV = (p: P, i: number) => sub(p[i], p[(i + 1) % p.length]);
const area2 = (p: P) => Math.abs(p.reduce((t, a, i) => t + crs(a, p[(i + 1) % p.length]), 0));
const norm = (p: P): P => { const mx = Math.min(...p.map((v) => v[0])), my = Math.min(...p.map((v) => v[1])); return p.map(([x, y]) => [x - mx, y - my]); };
const key = (p: P) => p.map((v) => v.join(",")).join(" ");
type AK = "acute" | "right" | "obtuse";
/** the kind of the angle at corner i of a convex polygon */
const angK = (p: P, i: number): AK => { const n = p.length, d = dt(sub(p[i], p[(i - 1 + n) % n]), sub(p[i], p[(i + 1) % n])); return d > 0 ? "acute" : d === 0 ? "right" : "obtuse"; };
const nAng = (p: P, k: AK) => p.filter((_, i) => angK(p, i) === k).length;
const G = (p: P, c: number, o: Partial<GeoShape> = {}): CountPic => ({ kind: "geo", shape: { pts: p, c, ...o } });
const an = (w: string) => (/^[aeiou]/.test(w) ? `an ${w}` : `a ${w}`);
const cap = (s: string) => s[0].toUpperCase() + s.slice(1);
/** "a, b and c" */
const list = (xs: string[]) => (xs.length < 2 ? xs.join("") : `${xs.slice(0, -1).join(", ")} and ${xs[xs.length - 1]}`);
/** a question whose 4 answers are pictures, each in its own color: "the green shape" */
function pics(rnd: Rnd, level: Level, q: string, right: [GeoShape, string], wrongs: [GeoShape, string][], what = "shape"): Question {
  const cs = shuffled(rnd, [0, 1, 2, 3, 4, 5]);
  if (wrongs.length < 3) throw new Error(`pics: ${q}`);
  const o = (s: GeoShape, i: number, ok: boolean, w: string): Opt => ({ label: `the ${COL14[cs[i]]} ${what}`, pic: { kind: "geo", shape: { ...s, c: cs[i] } }, ok, why: w });
  return pickOne(rnd, level, q, [o(right[0], 0, true, right[1]), ...wrongs.slice(0, 3).map(([s, w], i) => o(s, i + 1, false, w))]);
}
/** shapes on one card with letters under them */
const cardOf = (rnd: Rnd, items: GeoShape[]): CountPic => { const cs = shuffled(rnd, [0, 1, 2, 3, 4, 5]); return { kind: "geoMany", items: items.map((s, i) => ({ ...s, c: cs[i % 6] })), letters: true, grid: true }; };
/** a count question: the right number and real mistakes, both sides */
/** commas in every number of 4 or more digits */
const cs = (t: string) => t.replace(/\b\d{4,}\b/g, (d) => cm(Number(d)));
const cq = (level: Level, q: string, n: number, cands: Cand[], how: string, extra: Partial<Question> = {}) =>
  nqC(level, cs(q), n, cands.filter(([x]) => x >= 0 && x !== n && Number.isInteger(x)).map(([x, w]): Cand => [x, cs(w)]), cs(how), 1, extra);
/** letters for the corners, in order around the shape */
const LSETS = ["ABCDEF", "JKLMNP", "PQRSTU", "STUVWX", "EFGHJK"];
const lettersFor = (rnd: Rnd, n: number) => pick(rnd, LSETS).slice(0, n).split("");

// ======================= quadrilaterals (Grade 3's grid shapes) =======================
type Cat = "square" | "rectangle" | "rhombus" | "parallelogram" | "trapezoid" | "quadrilateral";
const CATS: Cat[] = ["square", "rectangle", "rhombus", "parallelogram", "trapezoid", "quadrilateral"];
const nPar = (p: P) => { let k = 0; for (let i = 0; i < p.length; i++) for (let j = i + 1; j < p.length; j++) if (crs(sideV(p, i), sideV(p, j)) === 0) k++; return k; };
const nPerp = (p: P) => { let k = 0; for (let i = 0; i < p.length; i++) for (let j = i + 1; j < p.length; j++) if (dt(sideV(p, i), sideV(p, j)) === 0) k++; return k; };
const allEq = (p: P) => new Set(p.map((_, i) => l2(sideV(p, i)))).size === 1;
const catOf = (p: P): Cat => { const r = nAng(p, "right"), e = allEq(p), k = nPar(p); return r === 4 ? (e ? "square" : "rectangle") : e ? "rhombus" : k === 2 ? "parallelogram" : k === 1 ? "trapezoid" : "quadrilateral"; };
const FITS: Record<Cat, Cat[]> = { square: ["quadrilateral", "parallelogram", "rectangle", "rhombus", "square"], rectangle: ["quadrilateral", "parallelogram", "rectangle"], rhombus: ["quadrilateral", "parallelogram", "rhombus"], parallelogram: ["quadrilateral", "parallelogram"], trapezoid: ["quadrilateral", "trapezoid"], quadrilateral: ["quadrilateral"] };
const POOLQ: Record<Cat, P[]> = { ...PG15 } as Record<Cat, P[]>;
/** a quadrilateral of that best name, turned or flipped; `up`: with a flat side when there is one */
const quad = (rnd: Rnd, c: Cat, up = false): P => {
  const pool = c === "quadrilateral" ? [...POOLQ.quadrilateral, ...KITE15] : POOLQ[c], flat = pool.filter((p) => p.some((_, i) => sideV(p, i).includes(0)));
  return turn14(pick(rnd, up && flat.length ? flat : pool), up ? pick(rnd, [0, 2, 4, 6]) : int(rnd, 0, 7));
};
const parW = (k: number) => (k === 0 ? "no parallel sides" : k === 1 ? "exactly 1 pair of parallel sides" : "2 pairs of parallel sides");
const DEFW: Record<Cat, string> = {
  square: "A square has 2 pairs of parallel sides, 4 right angles and 4 equal sides.", rectangle: "A rectangle has 2 pairs of parallel sides and 4 right angles.",
  rhombus: "A rhombus has 2 pairs of parallel sides and 4 equal sides.", parallelogram: "A parallelogram has 2 pairs of parallel sides.",
  trapezoid: "A trapezoid has exactly 1 pair of parallel sides.", quadrilateral: "A quadrilateral has 4 sides.",
};
/** what a quadrilateral has, said in a correction */
const hasW = (p: P) => { const r = nAng(p, "right"); return `It has ${parW(nPar(p)).replace("exactly ", "")}, ${r === 0 ? "no right angles" : r === 1 ? "1 right angle" : `${r} right angles`}${allEq(p) ? " and 4 equal sides" : " and sides that are not all equal"}.`; };

// ======================= lines on dot paper =======================
type GL = { a: V; b: V; d: V; n: [string, string] };
const GW = 10, GH = 5;
const LET = "ABCDEFGHJKLMNPRSTUVWXYZ".split("");
const ALLD: V[] = [[1, 0], [0, 1], [1, 1], [1, -1], [2, 1], [2, -1], [1, 2], [1, -2], [3, 1], [3, -1]];
const BASED: V[] = [[1, 0], [2, 1], [1, 1], [2, -1], [1, -1], [0, 1]];
const perp = (d: V): V => [-d[1], d[0]];
const cosA = (u: V, v: V) => Math.abs(dt(u, v)) / Math.sqrt(l2(u) * l2(v));
/** a direction that crosses d, clearly not at a right angle */
const crossDir = (rnd: Rnd, d: V, not: V[] = []) => pick(rnd, ALLD.filter((e) => cosA(d, e) > 0.25 && cosA(d, e) < 0.9 && not.every((f) => crs(e, f) !== 0)));
const distPL = (p: V, L: GL) => Math.abs(crs(L.d, sub(L.a, p))) / Math.sqrt(l2(L.d));
const meet = (L: GL, M: GL): V => { const t = crs(sub(L.a, M.a), M.d) / crs(L.d, M.d); return [L.a[0] + t * L.d[0], L.a[1] + t * L.d[1]]; };
/** lines through grid points in the given directions, named by pairs of letters, placed so that every crossing is on the
 * card, parallel lines are well apart and no letter sits on another line */
function gridLines(rnd: Rnd, dirs: V[]): GL[] | undefined {
  const ns = shuffled(rnd, LET).slice(0, 2 * dirs.length);
  // some sets of directions do not fit on the card: give up after a while, and the question chooses other directions
  for (let tries = 0; tries < 400; tries++) {
    const Ls = place(rnd, dirs, ns);
    if (Ls) return Ls;
  }
  return undefined;
}
function place(rnd: Rnd, dirs: V[], ns: string[]): GL[] | undefined {
  {
    const Ls: GL[] = [];
    for (const [i, d] of dirs.entries()) {
      // the first line through a grid point near the middle; a line that crosses it through one of its grid points on the
      // card (so they cross there); a line parallel to an earlier one through another point near the middle
      const L0 = Ls[0], on0 = L0 && crs(L0.d, d) !== 0 ? Array.from({ length: 21 }, (_, t): V => [L0.a[0] + (t - 10) * L0.d[0], L0.a[1] + (t - 10) * L0.d[1]]).filter(([x, y]) => x >= 2 && x <= GW - 2 && y >= 1 && y <= GH - 1) : [];
      if (L0 && crs(L0.d, d) !== 0 && !on0.length) return undefined;
      const c: V = on0.length ? pick(rnd, on0) : [int(rnd, 2, GW - 2), int(rnd, 1, GH - 1)], from = on0.length ? 1 : 0, on = (v: V) => v[0] >= 0 && v[0] <= GW && v[1] >= 0 && v[1] <= GH, ch: [V, V][] = [];
      for (let u = -3; u <= 3; u++) for (let w = u + 1; w <= 3; w++) { if (from && (u === 0 || w === 0)) continue; const a: V = [c[0] + u * d[0], c[1] + u * d[1]], b: V = [c[0] + w * d[0], c[1] + w * d[1]], L = Math.sqrt(l2(sub(a, b))); if (on(a) && on(b) && L >= 2.2 && L <= 6.5) ch.push([a, b]); }
      if (!ch.length) return undefined;
      const [a, b] = pick(rnd, ch);
      Ls.push({ a, b, d, n: [ns[2 * i], ns[2 * i + 1]] });
    }
    for (let i = 0; i < Ls.length; i++) for (let j = i + 1; j < Ls.length; j++) {
      if (crs(Ls[i].d, Ls[j].d) === 0) { if (distPL(Ls[i].a, Ls[j]) < 1) return undefined; continue; }
      const [x, y] = meet(Ls[i], Ls[j]);
      if (x < 0.6 || x > GW - 0.6 || y < 0.4 || y > GH - 0.4) return undefined;
    }
    const pts = Ls.flatMap((L, i) => [L.a, L.b].map((p) => [p, i] as [V, number]));
    for (const [p, i] of pts) {
      if (Ls.some((L, j) => j !== i && distPL(p, L) < 0.8)) return undefined;
      if (pts.some(([q, j]) => q !== p && (j !== i || false) && Math.sqrt(l2(sub(p, q))) < 1.4)) return undefined;
    }
    return Ls;
  }
}
const px = (v: V): [number, number] => [10 + 30 * v[0], 15 + 30 * v[1]];
const r2 = (x: number) => Math.round(x * 100) / 100;
/** the picture: the lines on dot paper, a right-angle square where the pairs in `marks` cross */
const linesPic = (Ls: GL[], marks: [number, number][] = []): CountPic => ({
  kind: "lines", grid: true, figs: Ls.map((L): LFig => ({ t: "line", p: [px(L.a), px(L.b)], names: L.n })),
  ...(marks.length ? { rts: marks.map(([i, j]): [number, number, number] => { const [x, y] = px(meet(Ls[i], Ls[j])); return [r2(x), r2(y), r2((Math.atan2(Ls[i].d[1], Ls[i].d[0]) * 180) / Math.PI)]; }) } : {}),
});
type Rel = "parallel" | "perpendicular" | "cross";
const relOf = (u: V, v: V): Rel => (crs(u, v) === 0 ? "parallel" : dt(u, v) === 0 ? "perpendicular" : "cross");
const nm = (L: GL) => L.n.join("");
const RELW: Record<Rel, string> = { parallel: "never meets it: they go the same way on the dots", perpendicular: "meets it at a right angle, a square corner on the dots", cross: "crosses it, but not at a right angle" };
const dirFor = (rnd: Rnd, d: V, r: Rel, not: V[] = []): V => (r === "parallel" ? d : r === "perpendicular" ? perp(d) : crossDir(rnd, d, not));

// ======================= 16.1.1 parallel, perpendicular and intersecting lines =======================
const ASKW: Record<Rel, [string, string]> = { parallel: ["is parallel to", "parallel"], perpendicular: ["is perpendicular to", "perpendicular"], cross: ["crosses", "intersecting, not at a right angle"] };
const askQ = (r: Rel, ab: string) => (r === "cross" ? `Which line crosses line ${ab}, but not at a right angle?` : `Which line ${ASKW[r][0]} line ${ab}?`);
/** "Which line is perpendicular to line AB?" (3 lines: "both lines", "neither line"; 4 lines: "none of them") */
const plWhich = (n: 3 | 4, marks: boolean): Gen => (rnd, level) => {
  const R = pick(rnd, ["parallel", "perpendicular", "cross"] as Rel[]);
  const { rels, Ls } = re(() => {
    const d = pick(rnd, BASED), rels = re((): Rel[] | undefined => { const r = Array.from({ length: n - 1 }, () => pick(rnd, ["parallel", "perpendicular", "cross"] as Rel[])); return n === 4 && r.filter((x) => x === R).length > 1 ? undefined : r; });
    const dirs: V[] = [d]; for (const r of rels) dirs.push(dirFor(rnd, d, r, dirs));
    const Ls = gridLines(rnd, dirs); return Ls ? { rels, Ls } : undefined;
  });
  const ab = nm(Ls[0]), hit = Ls.slice(1).filter((_, i) => rels[i] === R);
  const why = Ls.slice(1).map((L, i) => `Line ${nm(L)} ${RELW[rels[i]]}.`).join(" ");
  const all = n === 3 ? ["both lines", "neither line"] : ["none of them"], R0 = hit.length === 0 ? all[all.length - 1] : hit.length === 2 ? "both lines" : `line ${nm(hit[0])}`;
  const opts = [...Ls.slice(1).map((L) => `line ${nm(L)}`), ...all].filter((o) => o !== R0);
  const marked = marks ? rels.flatMap((r, i): [number, number][] => (r === "perpendicular" ? [[0, i + 1]] : [])) : [];
  return textQ(level, askQ(R, ab), R0, opts.map((o): TCand => [o, `Look at each line beside line ${ab}. ${why}`]), `${R0}. ${why}`, { pic: linesPic(Ls, marked) });
};
const TRUE_L = ["Perpendicular lines are intersecting lines too.", "Parallel lines never meet.", "Perpendicular lines make 4 right angles.", "Intersecting lines cross at exactly 1 point."];
const FALSE_L: [string, string][] = [
  ["Parallel lines meet at a right angle.", "Parallel lines never meet at all."], ["Intersecting lines always make right angles.", "Only perpendicular lines make right angles; other intersecting lines do not."],
  ["Perpendicular lines never meet.", "Perpendicular lines meet at a right angle."], ["Two lines can be parallel and intersecting.", "Parallel lines never meet, so they cannot intersect."],
  ["Parallel lines must be the same length.", "Lines go on forever both ways; parallel means they never meet."], ["Perpendicular lines make 2 right angles.", "Where perpendicular lines cross, all 4 angles are right angles."],
];
/** "Which sentence about lines is true?" */
const plTrue: Gen = (rnd, level) => {
  const t = pick(rnd, TRUE_L), w = `"${t}" is always true.`;
  return textQ(level, "Which sentence about lines is true?", t, shuffled(rnd, FALSE_L).map(([f, y]): TCand => [f, `${y} ${w}`]), `${t} ${w.replace(/^"[^"]+" is/, "It is")}`);
};
type RelT = "parallel" | "perpendicular" | "intersecting, but not perpendicular" | "no way to tell";
const RELT: RelT[] = ["parallel", "perpendicular", "intersecting, but not perpendicular", "no way to tell"];
const relQ = (level: Level, q: string, r: RelT, why: string) => textQ(level, q, r, RELT.filter((x) => x !== r).map((x): TCand => [x, `Draw the lines to check. ${why}`]), `${r}. ${why}`);
const STREETS = ["Oak Street", "Elm Street", "Pine Street", "Main Street", "Lake Road", "Hill Road", "Park Avenue", "River Road"];
/** "Line EF is perpendicular to line AB. Line CD is parallel to line AB. How are lines EF and CD related?" (or streets) */
const plDeduce: Gen = (rnd, level) => {
  const [r1, r2, r] = pick(rnd, [["perpendicular", "parallel", "perpendicular"], ["cross", "parallel", "intersecting, but not perpendicular"], ["perpendicular", "perpendicular", "parallel"], ["parallel", "parallel", "parallel"], ["parallel", "perpendicular", "perpendicular"]] as [Rel, Rel, RelT][]);
  const st = pick(rnd, [true, false]), [A, B, Cc] = st ? shuffled(rnd, STREETS).slice(0, 3) : (() => { const l = shuffled(rnd, LET).slice(0, 6); return [`line ${l[0]}${l[1]}`, `line ${l[2]}${l[3]}`, `line ${l[4]}${l[5]}`]; })();
  const say = (x: string, y: string, k: Rel) => (k === "cross" ? `${cap(x)} crosses ${y}, but not at a right angle.` : `${cap(x)} is ${k} to ${y}.`);
  const why = r === "parallel" ? (r1 === "parallel" ? `Both go the same way as ${A}, so they go the same way as each other.` : `Both meet ${A} at a right angle, so they go the same way: they never meet.`)
    : r === "perpendicular" ? `${cap(r1 === "perpendicular" ? B : Cc)} goes the same way as ${A}, so the other one meets it at a right angle too.` : `${cap(B)} goes the same way as ${A}, so ${Cc} crosses it the same way: not at a right angle.`;
  const pair = st ? `${Cc} and ${B}` : `${Cc.replace("line ", "lines ")} and ${B.replace("line ", "")}`;
  const qs = `${say(Cc, A, r1)} ${say(B, A, r2)} How are ${pair} related?`;
  return relQ(level, qs, r, why);
};
/** "Line AB is parallel to line CD. Line CD is perpendicular to line EF. Line EF is parallel to line GH. How are lines AB and GH related?" */
const plChain: Gen = (rnd, level) => {
  const l = shuffled(rnd, LET).slice(0, 8), n = [0, 1, 2, 3].map((i) => `${l[2 * i]}${l[2 * i + 1]}`);
  const k = re((): Rel[] | undefined => { const k = [0, 1, 2].map(() => pick(rnd, ["parallel", "perpendicular"] as Rel[])); return k.includes("perpendicular") ? k : undefined; });
  const p = k.filter((x) => x === "perpendicular").length, r: RelT = p % 2 ? "perpendicular" : "parallel";
  const why = `Each "parallel" keeps the way a line goes; each "perpendicular" turns it a right angle. There ${p === 1 ? "is 1 turn" : `are ${p} turns`}: ${p === 1 ? "line" : "two turns go back to the first way, so line"} ${n[0]} and line ${n[3]} are ${r}.`;
  return relQ(level, `Line ${n[0]} is ${k[0]} to line ${n[1]}. Line ${n[1]} is ${k[1]} to line ${n[2]}. Line ${n[2]} is ${k[2]} to line ${n[3]}. How are lines ${n[0]} and ${n[3]} related?`, r, why);
};
/** "How many pairs of perpendicular lines are in the picture?" (4 lines) */
const plCount: Gen = (rnd, level) => {
  const f = pick(rnd, [0, 1, 2, 3]), Ls = re(() => {
    const d = pick(rnd, BASED), p = perp(d), c1 = crossDir(rnd, d), c2 = crossDir(rnd, d, [c1]);
    return gridLines(rnd, shuffled(rnd, [[d, d, p, p], [d, d, p, c1], [d, d, d, p], [d, p, c1, c2]][f] as V[]));
  }), pairs: Rel[] = [];
  for (let i = 0; i < 4; i++) for (let j = i + 1; j < 4; j++) pairs.push(relOf(Ls[i].d, Ls[j].d));
  const np = pairs.filter((x) => x === "perpendicular").length, nl = pairs.filter((x) => x === "parallel").length, ni = 6 - nl;
  const ask = pick(rnd, ([["perpendicular", np], ["parallel", nl], ["intersecting", ni]] as [string, number][]).filter(([, v]) => v > 0));
  const how = `Check each line with each other line: 6 pairs in all. ${np} ${np === 1 ? "pair meets" : "pairs meet"} at a right angle, ${nl} ${nl === 1 ? "pair never meets" : "pairs never meet"}, and ${ni} ${ni === 1 ? "pair crosses" : "pairs cross"}, the right-angle pairs too.`;
  const q = ask[0] === "intersecting" ? "How many pairs of lines in the picture intersect?" : `How many pairs of ${ask[0]} lines are in the picture?`;
  return cq(level, q, ask[1], [[np, "That counts the perpendicular pairs."], [nl, "That counts the parallel pairs."], [ni, "That counts every pair that crosses."], [4, "That is the number of lines, not pairs."], [2 * ask[1], "Each pair was counted twice."]].map(([x, t]): Cand => [x as number, `${t} ${how}`]), how, { pic: linesPic(Ls) });
};

// ======================= 16.1.2 parallel and perpendicular segments in shapes =======================
const POLYB: P[] = [[[0, 2], [2, 0], [4, 2], [4, 4], [0, 4]], [[0, 0], [4, 0], [4, 2], [2, 4], [0, 2]], [[0, 0], [3, 0], [4, 1], [4, 4], [0, 4]], [[1, 0], [3, 0], [4, 1], [3, 2], [1, 2], [0, 1]],
  [[0, 0], [2, 0], [4, 2], [4, 4], [2, 4], [0, 2]], [[1, 0], [3, 0], [4, 1], [4, 3], [0, 3], [0, 1]], [[0, 0], [4, 0], [4, 1], [2, 3], [0, 1]], [[0, 1], [2, 0], [4, 1], [4, 3], [0, 3]], [[0, 0], [2, 0], [4, 1], [4, 3], [0, 3]],
  [[0, 0], [4, 0], [4, 3], [3, 4], [1, 4], [0, 3]], [[1, 0], [3, 0], [4, 2], [3, 4], [1, 4], [0, 2]]];
const segN = (ns: string[], i: number) => `${ns[i]}${ns[(i + 1) % ns.length]}`;
/** a polygon of 5 or 6 sides, turned, with letters */
const poly = (rnd: Rnd) => { const p = turn14(pick(rnd, POLYB), int(rnd, 0, 7)); return { p, ns: lettersFor(rnd, p.length) }; };
const parTo = (p: P, i: number) => p.map((_, j) => j).filter((j) => j !== i && crs(sideV(p, i), sideV(p, j)) === 0);
const perpTo = (p: P, i: number) => p.map((_, j) => j).filter((j) => dt(sideV(p, i), sideV(p, j)) === 0);
const adj = (n: number, i: number, j: number) => (i - j + n) % n === 1 || (j - i + n) % n === 1;
/** "Which segment is parallel to segment AB?" / "Which segment is perpendicular to segment BC?" */
const idWhich = (perpQ: boolean): Gen => (rnd, level) => {
  const { p, ns, i, j } = re(() => {
    const { p, ns } = poly(rnd), n = p.length, ok = p.map((_, i) => i).filter((i) => { const t = perpQ ? perpTo(p, i) : parTo(p, i); return t.length === 1 && (!perpQ || adj(n, i, t[0])); });
    if (!ok.length) return undefined;
    const i = pick(rnd, ok); return { p, ns, i, j: (perpQ ? perpTo(p, i) : parTo(p, i))[0] };
  });
  const s = segN(ns, i), R0 = `segment ${segN(ns, j)}`, others = shuffled(rnd, p.map((_, k) => k).filter((k) => k !== i && k !== j));
  const why = perpQ ? `Segment ${segN(ns, j)} meets segment ${s} at a right angle: a square corner on the dots.` : `Segment ${segN(ns, j)} goes the same way as segment ${s} on the dots, so the two would never meet.`;
  return textQ(level, `Which segment is ${perpQ ? "perpendicular" : "parallel"} to segment ${s}?`, R0, others.map((k): TCand => [`segment ${segN(ns, k)}`, `Segment ${segN(ns, k)} ${crs(sideV(p, i), sideV(p, k)) === 0 ? "is parallel to it" : dt(sideV(p, i), sideV(p, k)) === 0 ? "is perpendicular to it" : adj(p.length, i, k) ? "meets it, but not at a right angle" : "goes another way"}. ${why}`]), `${R0}. ${why}`, { pic: G(p, int(rnd, 0, 5), { names: ns }) });
};
/** "Which two lines are perpendicular?" (3 lines, no marks: judged on the dots) */
const idLines: Gen = (rnd, level) => {
  const yes = pick(rnd, [true, true, false]), Ls = re(() => { const d = pick(rnd, BASED), c = crossDir(rnd, d, [perp(d)]); return gridLines(rnd, shuffled(rnd, [d, yes ? perp(d) : d, c])); }), prs: [number, number][] = [[0, 1], [0, 2], [1, 2]];
  const hit = prs.filter(([i, j]) => relOf(Ls[i].d, Ls[j].d) === "perpendicular"), R0 = hit.length ? `lines ${nm(Ls[hit[0][0]])} and ${nm(Ls[hit[0][1]])}` : "no two lines";
  const say = ([i, j]: [number, number]) => `Lines ${nm(Ls[i])} and ${nm(Ls[j])} ${{ parallel: "never meet", perpendicular: "meet at a square corner", cross: "cross, but not at a right angle" }[relOf(Ls[i].d, Ls[j].d)]}.`;
  const why = prs.map(say).join(" ");
  return textQ(level, "Which two lines are perpendicular?", R0, [...prs.map(([i, j]) => `lines ${nm(Ls[i])} and ${nm(Ls[j])}`), "no two lines"].filter((o) => o !== R0).map((o): TCand => [o, why]), `${R0}. ${why}`, { pic: linesPic(Ls) });
};
/** "How many pairs of parallel segments does this shape have?" / perpendicular (shapes where perpendicular sides meet) */
const idCount = (perpQ: boolean): Gen => (rnd, level) => {
  const { p, ns } = re(() => { const s = poly(rnd), n = s.p.length; let k = 0, bad = false; for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) if (dt(sideV(s.p, i), sideV(s.p, j)) === 0) { k++; if (!adj(n, i, j)) bad = true; } return (perpQ ? !bad && k > 0 : nPar(s.p) > 0) ? s : undefined; });
  const n = p.length, list: string[] = [];
  for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) if (perpQ ? dt(sideV(p, i), sideV(p, j)) === 0 : crs(sideV(p, i), sideV(p, j)) === 0) list.push(`${segN(ns, i)} and ${segN(ns, j)}`);
  const k = list.length, other = perpQ ? nPar(p) : nPerp(p), how = `The pairs are ${list.join("; ")}: ${k}.`;
  return cq(level, `How many pairs of ${perpQ ? "perpendicular" : "parallel"} segments does this shape have?`, k, [[2 * k, `Each pair was counted twice. ${how}`], [other, `That counts the ${perpQ ? "parallel" : "perpendicular"} pairs. ${how}`], [n, `That is the number of sides. ${how}`], [k + 1, `That is 1 too many. ${how}`]], how, { pic: G(p, int(rnd, 0, 5), { names: ns }) });
};

// ======================= triangles on the grid =======================
type SK = "isosceles" | "scalene";
const TRI: Record<AK, Record<SK, P[]>> = { acute: { isosceles: [], scalene: [] }, right: { isosceles: [], scalene: [] }, obtuse: { isosceles: [], scalene: [] } };
const triA = (p: P): AK => (p.some((_, i) => angK(p, i) === "right") ? "right" : p.some((_, i) => angK(p, i) === "obtuse") ? "obtuse" : "acute");
const triS = (p: P): SK => (new Set(p.map((_, i) => l2(sideV(p, i)))).size < 3 ? "isosceles" : "scalene");
{
  const seen = new Set<string>(), g: V[] = [];
  for (let x = 0; x <= 4; x++) for (let y = 0; y <= 4; y++) g.push([x, y]);
  for (let i = 0; i < g.length; i++) for (let j = i + 1; j < g.length; j++) for (let k = j + 1; k < g.length; k++) {
    const p = norm([g[i], g[j], g[k]]);
    if (area2(p) < 5 || Math.max(...p.map((v) => v[0])) < 2 || Math.max(...p.map((v) => v[1])) < 2 || p.some((_, m) => l2(sideV(p, m)) < 4)) continue;
    // angles clearly acute, right or obtuse: not within about 10 degrees of a right angle
    if (p.some((_, m) => { const u = sub(p[m], p[(m + 2) % 3]), v = sub(p[m], p[(m + 1) % 3]), c = dt(u, v) ** 2 / (l2(u) * l2(v)); return c !== 0 && c < 0.03; })) continue;
    const kk = [...p].map((v) => v.join(",")).sort().join(" ");
    if (seen.has(kk)) continue;
    seen.add(kk); TRI[triA(p)][triS(p)].push(p);
  }
}
const tri = (rnd: Rnd, a: AK, s?: SK): P => turn14(pick(rnd, s ? TRI[a][s] : [...TRI[a].isosceles, ...TRI[a].scalene]), int(rnd, 0, 7));
const AKW: Record<AK, string> = { acute: "all 3 angles are acute", right: "1 angle is a right angle", obtuse: "1 angle is obtuse" };
const SKW: Record<SK | "equilateral", string> = { isosceles: "at least 2 sides are the same length", scalene: "no two sides are the same length", equilateral: "all 3 sides are the same length" };

// ======================= 16.2.1 acute, right and obtuse triangles =======================
/** "Which triangle is obtuse?" (4 triangles on dot paper, no marks) */
const taPick: Gen = (rnd, level) => {
  const k = pick(rnd, ["acute", "right", "obtuse"] as AK[]), others = (["acute", "right", "obtuse"] as AK[]).filter((x) => x !== k);
  const w = (a: AK) => `In this triangle ${AKW[a]}: it is ${an(a)} triangle.`;
  return pics(rnd, level, `Which triangle is ${an(k)} triangle?`, [{ pts: tri(rnd, k), c: 0 }, `${cap(AKW[k])}. Compare each angle with a square corner on the dots.`],
    [pick(rnd, others), others[0], others[1]].map((a): [GeoShape, string] => [{ pts: tri(rnd, a), c: 0 }, w(a)]), "triangle");
};
const angSet = (rnd: Rnd, k: AK): number[] => re(() => {
  const big = k === "acute" ? int(rnd, 13, 17) * 5 : k === "right" ? 90 : int(rnd, 20, 28) * 5, a = int(rnd, 3, (180 - big) / 5 - 3) * 5, b = 180 - big - a;
  return b < 15 || a === b || b >= 90 || a >= 90 || (k === "acute" && (b >= big || a >= big)) ? undefined : shuffled(rnd, [big, a, b]);
});
/** "Which could be the angles of a right triangle?" */
const taAngles: Gen = (rnd, level) => {
  const k = pick(rnd, ["acute", "right", "obtuse"] as AK[]), f = (s: number[]) => s.map((x) => `${x}°`).join(", "), R = angSet(rnd, k);
  const why = (s: number[]) => { const m = Math.max(...s); return m > 90 ? `${m}° is obtuse.` : m === 90 ? `${m}° is a right angle.` : `${m}° is the biggest angle, and it is acute.`; };
  const W: TCand[] = (["acute", "right", "obtuse"] as AK[]).filter((x) => x !== k).flatMap((x) => [angSet(rnd, x), angSet(rnd, x), angSet(rnd, x), angSet(rnd, x)]).map((s): TCand => [f(s), `${why(s)} That makes ${an(kindA(s))} triangle; ${an(k)} triangle has ${k === "acute" ? "3 acute angles" : k === "right" ? "1 right angle" : "1 obtuse angle"}.`]);
  return textQ(level, `Which could be the angles of ${an(k)} triangle?`, f(R), shuffled(rnd, W), `${f(R)}. ${why(R)}`);
};
const kindA = (s: number[]): AK => (Math.max(...s) > 90 ? "obtuse" : Math.max(...s) === 90 ? "right" : "acute");
/** "How many acute angles does this triangle have?" */
const taCount: Gen = (rnd, level) => {
  const k = pick(rnd, ["acute", "right", "obtuse"] as AK[]), p = tri(rnd, k), n = nAng(p, "acute");
  const how = k === "acute" ? "All 3 angles are smaller than a square corner." : `One angle is ${k === "right" ? "a right angle" : "obtuse"}; the other 2 are smaller than a square corner. Every triangle has at least 2 acute angles.`;
  return cq(level, "How many acute angles does this triangle have?", n, [[n === 3 ? 2 : 3, `Check each angle against a square corner. ${how}`], [1, `Every triangle has at least 2 acute angles. ${how}`], [0, `Acute angles are smaller than a right angle. ${how}`]], `${how}`, { pic: G(p, int(rnd, 0, 5)) });
};
const TRUE_T = ["Every triangle has at least 2 acute angles.", "A right triangle has exactly 1 right angle.", "An obtuse triangle has exactly 1 obtuse angle.", "An acute triangle has 3 acute angles."];
const FALSE_T: [string, string][] = [
  ["A right triangle can have an obtuse angle too.", "The other 2 angles of a right triangle are acute."], ["An obtuse triangle has 2 obtuse angles.", "A triangle can have only 1 obtuse angle."],
  ["An acute triangle has 1 acute angle.", "All 3 angles of an acute triangle are acute."], ["A triangle can have 2 right angles.", "Two right angles would make two parallel sides that never meet."],
  ["A right triangle has 3 right angles.", "Only 1 angle of a right triangle is right."],
];
/** "Which sentence about triangles is true?" */
const taTrue: Gen = (rnd, level) => { const t = pick(rnd, TRUE_T); return textQ(level, "Which sentence about triangles is true?", t, shuffled(rnd, FALSE_T).map(([f, y]): TCand => [f, `${y} "${t}" is always true.`]), `${t} It is always true.`); };
/** "How many of these triangles are obtuse?" (5 triangles on a card) */
const taCard: Gen = (rnd, level) => {
  const k = pick(rnd, ["acute", "right", "obtuse"] as AK[]), n = int(rnd, 1, 4), ts = shuffled(rnd, [...Array.from({ length: n }, () => k), ...Array.from({ length: 5 - n }, () => pick(rnd, (["acute", "right", "obtuse"] as AK[]).filter((x) => x !== k)))]);
  const ps = ts.map((a) => tri(rnd, a)), L = ps.map((p, i) => (triA(p) === k ? "ABCDE"[i] : "")).join("");
  const how = `${L.split("").join(", ")} ${n === 1 ? "is" : "are"} ${k}: ${AKW[k]}.`;
  return cq(level, `How many of these triangles are ${k}?`, n, [[5 - n, `That counts the triangles that are not ${k}. ${how}`], [5, `Not all of them are ${k}. ${how}`], [n + 1, `Check each angle with a square corner. ${how}`], [n - 1, `Check each angle with a square corner. ${how}`]], how, { pic: cardOf(rnd, ps.map((p) => ({ pts: p, c: 0 }))) });
};

// ======================= 16.2.2 scalene, isosceles and equilateral (Metric and US) =======================
const SM = () => (US ? "in." : "cm"), SMW = () => (US ? "inches" : "centimeters");
const sk3 = (s: number[]): SK | "equilateral" => (new Set(s).size === 1 ? "equilateral" : new Set(s).size === 2 ? "isosceles" : "scalene");
/** a triangle drawn from its side lengths, the sides labeled */
function triPic(s: [number, number, number], c: number): CountPic {
  const [a, b, cc] = s, x = (b * b + cc * cc - a * a) / (2 * cc), y = Math.sqrt(Math.max(1, b * b - x * x));
  const pts: V[] = [[0, 0], [cc, 0], [r2(x), r2(-y)]];
  return { kind: "peri", pts: norm(pts).map(([u, v]) => [r2(u), r2(v)]), labels: [`${cc} ${SM()}`, `${a} ${SM()}`, `${b} ${SM()}`], c };
}
const lenR = () => (US ? [4, 19] : [6, 29]);
/** three side lengths of that kind, a real triangle with room to spare */
const sides3 = (rnd: Rnd, k: SK | "equilateral"): [number, number, number] => re(() => {
  const [lo, hi] = lenR(), a = int(rnd, lo, hi), b = k === "equilateral" ? a : int(rnd, lo, hi), c = k === "scalene" ? int(rnd, lo, hi) : k === "equilateral" ? a : pick(rnd, [a, b]);
  const s = shuffled(rnd, [a, b, c]) as [number, number, number], m = Math.max(...s);
  return sk3(s) === k && 2 * m < s[0] + s[1] + s[2] - 3 ? s : undefined;
});
/** "Which triangle is isosceles?" (side lengths written; an equilateral one is never a wrong option for isosceles) */
const tsPick: Gen = (rnd, level) => {
  const k = pick(rnd, ["isosceles", "scalene", "equilateral"] as (SK | "equilateral")[]), others = k === "isosceles" ? ["scalene", "scalene", "scalene"] as const : k === "scalene" ? ["isosceles", "equilateral", "isosceles"] as const : ["isosceles", "scalene", "isosceles"] as const;
  const opt = (s: [number, number, number], ok: boolean, i: number): Opt => ({ label: `the ${COL14[i]} triangle`, pic: triPic(s, i), ok, why: ok ? `It is ${k}: ${SKW[k]}.` : `Its sides are ${s.join(", ")} ${SM()}: it is ${sk3(s)}, because ${SKW[sk3(s)]}.` });
  const cs = shuffled(rnd, [0, 1, 2, 3, 4, 5]), R = sides3(rnd, k), W = others.map((o) => sides3(rnd, o));
  return pickOne(rnd, level, `Which triangle is ${k}?`, [opt(R, true, cs[0]), ...W.map((s, i) => opt(s, false, cs[i + 1]))]);
};
/** "Which side lengths make a scalene triangle?" */
const tsList: Gen = (rnd, level) => {
  const k = pick(rnd, ["isosceles", "scalene"] as SK[]), f = (s: number[]) => s.map((x) => `${x} ${SM()}`).join(", "), R = sides3(rnd, k);
  const W = (k === "scalene" ? ["isosceles", "equilateral", "isosceles", "isosceles", "isosceles", "equilateral"] : ["scalene", "scalene", "scalene", "scalene", "scalene", "scalene"]) as (SK | "equilateral")[];
  return textQ(level, `Which side lengths make ${an(k)} triangle?`, f(R), W.map((o) => sides3(rnd, o)).map((s): TCand => [f(s), `These make ${an(sk3(s))} triangle: ${SKW[sk3(s)]}. ${cap(an(k))} triangle has ${SKW[k]}.`]), `${f(R)}${US ? "" : "."} ${cap(SKW[k])}.`);
};
/** "An equilateral triangle has a perimeter of 57 cm. How long is each side?" */
const tsPer: Gen = (rnd, level) => {
  const s = US ? int(rnd, 11, 33) : int(rnd, 14, 47), P = 3 * s, how = `All 3 sides are the same length: ${P} ÷ 3 = ${s}.`;
  return cq(level, `An equilateral triangle has a perimeter of ${P} ${SMW()}. How long is each side, in ${SMW()}?`, s, [[3 * P, `Divide the perimeter by 3; do not multiply. ${how}`], [P - 3, `Divide by 3; do not subtract 3. ${how}`], [Math.round(P / 4), `A triangle has 3 sides, not 4. ${how}`]], how);
};
/** "An isosceles triangle has two sides of 14 cm each. Its perimeter is 40 cm. How long is the third side?" */
const tsThird: Gen = (rnd, level) => {
  const [e, t] = re(() => { const e = US ? int(rnd, 7, 24) : int(rnd, 9, 38), t = US ? int(rnd, 4, 30) : int(rnd, 5, 45); return t !== e && t < 2 * e - 2 ? [e, t] : undefined; }), P = 2 * e + t;
  const how = `The two equal sides make ${e} + ${e} = ${2 * e}; the third side is ${P} − ${2 * e} = ${t}.`;
  return cq(level, `An isosceles triangle has two sides of ${e} ${SMW()} each. Its perimeter is ${P} ${SMW()}. How long is the third side, in ${SMW()}?`, t, [[P - e, `Take away both equal sides, not just one. ${how}`], [e, `The third side is not one of the two equal sides here. ${how}`], [P + 2 * e, `Subtract the equal sides; do not add them. ${how}`]], how);
};
/** "Each side of an equilateral triangle is 16 cm. A square has the same perimeter. How long is each side of the square?" */
const tsSquare: Gen = (rnd, level) => {
  const k = US ? int(rnd, 3, 9) : int(rnd, 4, 13), s = 4 * k, P = 3 * s, q = 3 * k, how = `The triangle's perimeter is 3 ${X} ${s} = ${P}; a square has 4 equal sides: ${P} ÷ 4 = ${q}.`;
  return cq(level, `Each side of an equilateral triangle is ${s} ${SMW()}. A square has the same perimeter. How long is each side of the square, in ${SMW()}?`, q, [[s, `The square's sides are not as long as the triangle's: it has 4 sides to share the same perimeter. ${how}`], [P, `${P} is the perimeter; divide it by 4. ${how}`], [P / 3 / 4 * 3 + k, `Find the perimeter first, then divide by 4. ${how}`]], how);
};
/** "How many of these triangles are isosceles?" (grid triangles; the marks for equal sides only on medium) */
const tsCard = (ticks: boolean): Gen => (rnd, level) => {
  const n = int(rnd, 1, 4), ps = shuffled(rnd, [...Array.from({ length: n }, () => "isosceles"), ...Array.from({ length: 5 - n }, () => "scalene")] as SK[]).map((s) => tri(rnd, pick(rnd, ["acute", "right", "obtuse"] as AK[]), s));
  const L = ps.map((p, i) => (triS(p) === "isosceles" ? "ABCDE"[i] : "")).join(""), how = `${L.split("").join(", ")} ${n === 1 ? "has" : "have"} 2 sides of the same length${ticks ? " (the same marks)" : ": count the dots each side crosses, across and down"}.`;
  return cq(level, "How many of these triangles are isosceles?", n, [[5 - n, `That counts the scalene ones. ${how}`], [5, `Not every triangle has 2 equal sides. ${how}`], [n + 1, `Check the sides again. ${how}`], [n - 1, `Check the sides again. ${how}`]], how, { pic: cardOf(rnd, ps.map((p) => ({ pts: p, c: 0, ticks }))) });
};

// ======================= 16.2.3 classify triangles both ways =======================
const two = (p: P) => `${triA(p)}, ${triS(p)}`;
/** "Which two words name this triangle?" (marks: equal-side ticks and right-angle squares) */
const tcName = (ticks: boolean, rt: boolean): Gen => (rnd, level) => {
  const a = pick(rnd, ["acute", "right", "obtuse"] as AK[]), s = pick(rnd, ["isosceles", "scalene"] as SK[]), p = tri(rnd, a, s), R0 = two(p);
  const why = `By its angles: ${AKW[a]}, so it is ${a}. By its sides: ${SKW[s]}, so it is ${s}.`;
  const W: TCand[] = [...(["acute", "right", "obtuse"] as AK[]).filter((x) => x !== a).map((x): TCand => [`${x}, ${s}`, `Look at the angles again. ${why}`]), [`${a}, ${s === "isosceles" ? "scalene" : "isosceles"}`, `Look at the sides again. ${why}`], [`${a}, equilateral`, `Not all 3 sides are the same length. ${why}`]];
  return textQ(level, "Which two words name this triangle?", R0, shuffled(rnd, W), `${R0}. ${why}`, { pic: G(p, int(rnd, 0, 5), { ticks, rt }) });
};
/** "Which triangle is right and isosceles?" (4 grid triangles, equal-side ticks only) */
const tcPick: Gen = (rnd, level) => {
  const a = pick(rnd, ["acute", "right", "obtuse"] as AK[]), s = pick(rnd, ["isosceles", "scalene"] as SK[]), oa = (["acute", "right", "obtuse"] as AK[]).filter((x) => x !== a), os: SK = s === "isosceles" ? "scalene" : "isosceles";
  const W: [AK, SK][] = [[a, os], [pick(rnd, oa), s], [pick(rnd, oa), os]];
  return pics(rnd, level, `Which triangle is ${a} and ${s}?`, [{ pts: tri(rnd, a, s), c: 0, ticks: true }, `It is ${a}: ${AKW[a]}. It is ${s}: ${SKW[s]}.`],
    W.map(([x, y]): [GeoShape, string] => [{ pts: tri(rnd, x, y), c: 0, ticks: true }, `That one is ${x} and ${y}; both words must fit.`]), "triangle");
};
/** "A triangle has angles of 30°, 30° and 120°, and 2 sides of the same length. Which two words name it?" */
const tcAngles: Gen = (rnd, level) => {
  const a = pick(rnd, ["acute", "right", "obtuse"] as AK[]), s = pick(rnd, ["isosceles", "scalene"] as SK[]);
  const ang = re(() => { const set = angSet(rnd, a); const iso = new Set(set).size === 2; if (s === "isosceles") { const b = a === "acute" ? pick(rnd, [50, 55, 65, 70, 75, 80]) : a === "right" ? 45 : int(rnd, 4, 8) * 5; const big = a === "acute" ? 180 - 2 * b : a === "right" ? 90 : 180 - 2 * b; return a === "acute" && big === 60 ? undefined : shuffled(rnd, [b, b, big]); } return iso ? undefined : set; });
  const side = s === "isosceles" ? "2 sides of the same length" : "3 sides of different lengths", R0 = `${a}, ${s}`, f = ang.map((x) => `${x}°`).join(", ");
  const why = `${kindA(ang) === "acute" ? "All 3 angles are acute" : `It has ${Math.max(...ang) === 90 ? "a right angle" : "an obtuse angle"}`}, so it is ${a}; ${side} make it ${s}.`;
  const W: TCand[] = [...(["acute", "right", "obtuse"] as AK[]).filter((x) => x !== a).map((x): TCand => [`${x}, ${s}`, `Look at the biggest angle again. ${why}`]), [`${a}, ${s === "isosceles" ? "scalene" : "isosceles"}`, `Look at the sides again. ${why}`], [`${a}, equilateral`, `Not all 3 sides are the same length. ${why}`]];
  return textQ(level, `A triangle has angles of ${f}, and ${side}. Which two words name it?`, R0, shuffled(rnd, W), `${R0}. ${why}`);
};
/** "Which triangle can NOT be drawn?" */
const tcCant: Gen = (rnd, level) => {
  const R0 = pick(rnd, ["a right equilateral triangle", "an obtuse equilateral triangle"]), why = "All 3 angles of an equilateral triangle are the same size, 60° each, so it is always acute.";
  const W = shuffled(rnd, ["a right isosceles triangle", "an obtuse isosceles triangle", "an acute scalene triangle", "a right scalene triangle", "an obtuse scalene triangle", "an acute equilateral triangle"]);
  return textQ(level, "Which triangle can NOT be drawn?", R0, W.map((w): TCand => [w, `${cap(w)} can be drawn. ${why}`]), `${R0}. ${why}`);
};
/** "How many of these triangles are both obtuse and scalene?" */
const tcCard: Gen = (rnd, level) => {
  const a = pick(rnd, ["acute", "right", "obtuse"] as AK[]), s = pick(rnd, ["isosceles", "scalene"] as SK[]), n = int(rnd, 1, 3);
  const ps = shuffled(rnd, [...Array.from({ length: n }, () => tri(rnd, a, s)), tri(rnd, a, s === "isosceles" ? "scalene" : "isosceles"), ...Array.from({ length: 4 - n }, () => tri(rnd, pick(rnd, (["acute", "right", "obtuse"] as AK[]).filter((x) => x !== a)), pick(rnd, ["isosceles", "scalene"] as SK[])))]);
  const L = ps.map((p, i) => (triA(p) === a && triS(p) === s ? "ABCDE"[i] : "")).join(""), ka = ps.filter((p) => triA(p) === a).length, ks = ps.filter((p) => triS(p) === s).length;
  const how = `Both words must fit: ${L.split("").join(", ")}.`;
  return cq(level, `How many of these triangles are both ${a} and ${s}?`, n, [[ka, `That counts every ${a} triangle. ${how}`], [ks, `That counts every ${s} triangle. ${how}`], [n + 1, `Check both words for each one. ${how}`]], how, { pic: cardOf(rnd, ps.map((p) => ({ pts: p, c: 0, ticks: true, rt: true }))) });
};

// ======================= 16.3.1 classify quadrilaterals =======================
const NEAR: Record<Cat, Cat[]> = { square: ["rectangle", "rhombus", "parallelogram", "trapezoid"], rectangle: ["square", "parallelogram", "trapezoid", "rhombus"], rhombus: ["square", "parallelogram", "rectangle", "trapezoid"],
  parallelogram: ["rhombus", "rectangle", "trapezoid", "square"], trapezoid: ["parallelogram", "rectangle", "quadrilateral", "rhombus"], quadrilateral: ["trapezoid", "rhombus", "parallelogram", "rectangle"] };
const bestQ = (level: Level, q: string, c: Cat, why: string, extra: Partial<Question> = {}) =>
  textQ(level, q, c, NEAR[c].map((x): TCand => [x, `${DEFW[x]} ${why}`]), `${c}. ${why}`, extra);
/** "Which name fits this quadrilateral best?" (marks on easy, none on hard) */
const cqBest = (marks: boolean): Gen => (rnd, level) => {
  const c = pick(rnd, CATS), p = quad(rnd, c, marks);
  return bestQ(level, "Which name fits this quadrilateral best?", c, `${hasW(p)} The best name is the one that tells the most: ${c}.`, { pic: G(p, int(rnd, 0, 5), marks ? { ticks: true, rt: true } : {}) });
};
const PERPW: Record<Cat, string> = { square: "perpendicular sides at every corner", rectangle: "perpendicular sides at every corner", rhombus: "no perpendicular sides", parallelogram: "no perpendicular sides", trapezoid: "", quadrilateral: "no perpendicular sides" };
/** "A quadrilateral has 2 pairs of parallel sides, no perpendicular sides and 4 equal sides. What is its best name?" */
const cqDesc: Gen = (rnd, level) => {
  const c = pick(rnd, CATS), tp = c === "trapezoid" ? pick(rnd, [0, 2]) : 0, e = c === "square" || c === "rhombus";
  const pw = c === "trapezoid" ? (tp ? "2 pairs of perpendicular sides" : "no perpendicular sides") : PERPW[c];
  const why = c === "square" ? "Parallel sides, right angles and equal sides: a square." : c === "rectangle" ? "Parallel sides and right angles, but sides not all equal: a rectangle." : c === "rhombus" ? "Parallel sides and equal sides, but no right angles: a rhombus."
    : c === "parallelogram" ? "2 pairs of parallel sides, but no right angles and sides not all equal: a parallelogram." : c === "trapezoid" ? "Exactly 1 pair of parallel sides: a trapezoid." : "No parallel sides: it is only a quadrilateral.";
  return bestQ(level, `A quadrilateral has ${parW(c === "square" || c === "rectangle" || c === "rhombus" || c === "parallelogram" ? 2 : c === "trapezoid" ? 1 : 0)}, ${pw}, and ${e ? "4 equal sides" : "sides that are not all equal"}. What is its best name?`, c, why);
};
/** "In quadrilateral ABCD, side AB is parallel to side DC and side AD is parallel to side BC. Side AB is perpendicular to side BC. What must ABCD be?" */
const cqLetters: Gen = (rnd, level) => {
  const [a, b, c, d] = lettersFor(rnd, 4), f = pick(rnd, [0, 1, 2, 3, 4]);
  const both = `side ${a}${b} is parallel to side ${d}${c} and side ${a}${d} is parallel to side ${b}${c}`;
  const [txt, R0, why, W] = ([
    [`${cap(both)}. Side ${a}${b} is perpendicular to side ${b}${c}.`, "a rectangle", "2 pairs of parallel sides and a right angle make every angle right: it must be a rectangle. It may not be a square: nothing says the sides are equal.", ["a square", "a rhombus", "a trapezoid"]],
    [`${cap(both)}. All 4 sides are the same length.`, "a rhombus", "2 pairs of parallel sides and 4 equal sides: it must be a rhombus. It may not be a square: nothing says it has right angles.", ["a square", "a rectangle", "a trapezoid"]],
    [`${cap(both)}. All 4 sides are the same length, and side ${a}${b} is perpendicular to side ${b}${c}.`, "a square", "Equal sides and right angles: it must be a square.", ["a rectangle", "a trapezoid", "a kite"]],
    [`Side ${a}${b} is parallel to side ${d}${c}, but side ${a}${d} is not parallel to side ${b}${c}.`, "a trapezoid", "Exactly 1 pair of parallel sides: it must be a trapezoid.", ["a parallelogram", "a rectangle", "a rhombus"]],
    [`${cap(both)}. No two sides are perpendicular, and the sides are not all equal.`, "a parallelogram", "2 pairs of parallel sides, no right angles and sides not all equal: a parallelogram.", ["a rectangle", "a rhombus", "a trapezoid"]],
  ] as [string, string, string, string[]][])[f];
  return textQ(level, `In quadrilateral ${a}${b}${c}${d}, ${txt[0].toLowerCase() + txt.slice(1)} What must ${a}${b}${c}${d} be?`, R0, W.map((w): TCand => [w, why]), `${R0}. ${why}`);
};
/** "Which name is wrong for this quadrilateral?" */
const cqNot: Gen = (rnd, level) => {
  const c = pick(rnd, ["square", "rectangle", "rhombus"] as Cat[]), p = quad(rnd, c), no = pick(rnd, CATS.filter((x) => !FITS[c].includes(x)));
  const why = `${hasW(p)} ${DEFW[no]}`;
  return textQ(level, "Which name is wrong for this quadrilateral?", no, shuffled(rnd, FITS[c]).map((x): TCand => [x, `${cap(an(x))} fits: ${DEFW[x].replace(/^An? \w+ has /, "it has ").replace(/^A quadrilateral has /, "")} ${why}`]), `${no}. ${why}`, { pic: G(p, int(rnd, 0, 5)) });
};
/** "How many of these quadrilaterals have 2 pairs of parallel sides but no right angles?" */
const cqCard: Gen = (rnd, level) => {
  const n = int(rnd, 1, 3), ps = shuffled(rnd, [...Array.from({ length: n }, () => quad(rnd, pick(rnd, ["rhombus", "parallelogram"] as Cat[]))), ...Array.from({ length: 5 - n }, () => quad(rnd, pick(rnd, ["square", "rectangle", "trapezoid", "quadrilateral"] as Cat[])))]);
  const L = ps.map((p, i) => (nPar(p) === 2 && nAng(p, "right") === 0 ? "ABCDE"[i] : "")).join(""), k2 = ps.filter((p) => nPar(p) === 2).length;
  const how = `${L.split("").join(", ")}: 2 pairs of parallel sides and no right angles.`;
  return cq(level, "How many of these quadrilaterals have 2 pairs of parallel sides but no right angles?", n, [[k2, `That counts every shape with 2 pairs of parallel sides; rectangles and squares have right angles. ${how}`], [5 - n, `That counts the others. ${how}`], [n + 1, `Check each shape for both. ${how}`]], how, { pic: cardOf(rnd, ps.map((p) => ({ pts: p, c: 0 }))) });
};

// ======================= 16.3.2 every name of a quadrilateral =======================
const NAMES6: Cat[] = ["quadrilateral", "parallelogram", "rectangle", "rhombus", "square", "trapezoid"];
/** "How many of these names fit this shape: quadrilateral, parallelogram, rectangle, rhombus, square, trapezoid?" */
const pnCount: Gen = (rnd, level) => {
  const c = pick(rnd, CATS.filter((x) => x !== "quadrilateral")), p = quad(rnd, c, true), F = FITS[c], n = F.length, how = `${hasW(p)} The names that fit: ${F.join(", ")}.`;
  return cq(level, "How many of these names fit this shape: quadrilateral, parallelogram, rectangle, rhombus, square, trapezoid?", n, [[1, `More than one name fits. ${how}`], [n - 1, `One name is missing. ${how}`], [n + 1, `One name too many. ${how}`], [6, `Not every name fits. ${how}`]], how, { pic: G(p, int(rnd, 0, 5), { ticks: true, rt: true }) });
};
const DESC: Record<Cat, string> = { square: "4 right angles and 4 equal sides", rectangle: "4 right angles, but its sides are not all equal", rhombus: "4 equal sides, but no right angles", parallelogram: "2 pairs of parallel sides, no right angles, and sides that are not all equal", trapezoid: "exactly 1 pair of parallel sides", quadrilateral: "4 sides and no parallel sides" };
/** "A shape has 4 right angles and 4 equal sides. Which list gives all of its names?" */
const pnList = (cs: Cat[]): Gen => (rnd, level) => {
  const c = pick(rnd, cs), F = FITS[c], R0 = F.join(", ");
  const miss = F.filter((x) => x !== c).map((x) => F.filter((y) => y !== x).join(", ")), extra = NAMES6.filter((x) => !F.includes(x)).map((x) => NAMES6.filter((y) => F.includes(y) || y === x).join(", "));
  const why = `${DEFW[c]} Every ${c} is also ${list(F.filter((x) => x !== c).map(an))}.`;
  return textQ(level, `A shape has ${DESC[c]}. Which list gives all of its names?`, R0, shuffled(rnd, [...miss.map((m): TCand => [m, `A name is missing. ${why}`]), ...extra.map((m): TCand => [m, `One name does not fit. ${why}`])]), `${R0}. ${why}`);
};
/** "Ana calls this shape a rhombus. Which other name fits it too?" */
const pnAlso: Gen = (rnd, level) => {
  const c = pick(rnd, ["rectangle", "rhombus", "parallelogram", "trapezoid"] as Cat[]), p = quad(rnd, c), R0 = c === "rectangle" || c === "rhombus" ? "parallelogram" : "quadrilateral", n = who(rnd);
  const W = NAMES6.filter((x) => !FITS[c].includes(x)), why = `${hasW(p)} ${DEFW[R0 as Cat]}`;
  return textQ(level, `${n} calls this shape ${an(c)}. Which other name fits it too?`, R0, shuffled(rnd, W).map((x): TCand => [x, `It is not ${an(x)}. ${why}`]), `${R0}. ${why}`, { pic: G(p, int(rnd, 0, 5), { ticks: true, rt: true }) });
};
/** "Which name fits both shape A and shape B?" */
const pnBoth: Gen = (rnd, level) => {
  const [x, y, R0] = pick(rnd, [["square", "rectangle", "rectangle"], ["square", "rhombus", "rhombus"], ["rectangle", "parallelogram", "parallelogram"], ["rhombus", "parallelogram", "parallelogram"], ["trapezoid", "parallelogram", "quadrilateral"], ["trapezoid", "rectangle", "quadrilateral"]] as [Cat, Cat, Cat][]);
  const ps = shuffled(rnd, [quad(rnd, x), quad(rnd, y)]), W = NAMES6.filter((n) => n !== R0 && !(FITS[catOf(ps[0])].includes(n) && FITS[catOf(ps[1])].includes(n)));
  const why = `Shape A is ${an(catOf(ps[0]))} and shape B is ${an(catOf(ps[1]))}; ${R0} fits both.`;
  return textQ(level, "Which name fits both shape A and shape B?", R0, shuffled(rnd, W).map((n): TCand => [n, `${cap(an(n))} does not fit ${FITS[catOf(ps[0])].includes(n) ? "shape B" : "shape A"}. ${why}`]), `${R0}. ${why}`, { pic: { ...cardOf(rnd, ps.map((p) => ({ pts: p, c: 0, ticks: true, rt: true }))) } });
};
/** "Which shape is a parallelogram and a rhombus, but not a rectangle?" */
const pnShape: Gen = (rnd, level) => {
  const [q, c, W] = pick(rnd, [["a parallelogram, a rectangle and a rhombus", "square", ["rectangle", "rhombus", "parallelogram"]], ["a parallelogram and a rhombus, but not a rectangle", "rhombus", ["square", "rectangle", "parallelogram"]],
    ["a parallelogram and a rectangle, but not a rhombus", "rectangle", ["square", "rhombus", "parallelogram"]], ["a quadrilateral, but not a trapezoid or a parallelogram", "quadrilateral", ["trapezoid", "parallelogram", "rectangle"]]] as [string, Cat, Cat[]][]);
  return pics(rnd, level, `Which shape is ${q}?`, [{ pts: quad(rnd, c), c: 0, ticks: true, rt: true }, `It is ${an(c)}: every name must fit, and none of the "not" names.`],
    W.map((w): [GeoShape, string] => [{ pts: quad(rnd, w), c: 0, ticks: true, rt: true }, `That one is ${an(w)}; it does not fit every part.`]));
};

// ======================= 16.3.3 sides and angles of quadrilaterals =======================
const qn = (rnd: Rnd, cs: Cat[], ok: (p: P) => boolean) => re(() => { const p = quad(rnd, pick(rnd, cs)); return ok(p) ? { p, ns: lettersFor(rnd, 4) } : undefined; });
/** "Which angle of quadrilateral ABCD is obtuse?" (exactly one) */
const saWhich: Gen = (rnd, level) => {
  const k = pick(rnd, ["acute", "obtuse"] as AK[]), { p, ns } = qn(rnd, ["trapezoid", "quadrilateral"], (p) => nAng(p, k) === 1), i = p.findIndex((_, j) => angK(p, j) === k);
  const why = `Angle ${ns[i]} is ${k === "acute" ? "smaller" : "bigger"} than a square corner. ${p.map((_, j) => j).filter((j) => j !== i).map((j) => `Angle ${ns[j]} is ${angK(p, j)}.`).join(" ")}`;
  return textQ(level, `Which angle of quadrilateral ${ns.join("")} is ${k}?`, `angle ${ns[i]}`, p.map((_, j) => j).filter((j) => j !== i).map((j): TCand => [`angle ${ns[j]}`, why]), `angle ${ns[i]}. ${why}`, { pic: G(p, int(rnd, 0, 5), { names: ns, rt: true }) });
};
/** "Which side is the same length as side AB?" (exactly one; ticks on easy) */
const saSame = (ticks: boolean): Gen => (rnd, level) => {
  const { p, ns, i, j } = re(() => {
    const { p, ns } = qn(rnd, ticks ? ["rectangle", "parallelogram", "trapezoid", "quadrilateral"] : ["parallelogram", "quadrilateral", "trapezoid", "rectangle"], () => true);
    const ok = [0, 1, 2, 3].filter((i) => [0, 1, 2, 3].filter((j) => j !== i && l2(sideV(p, i)) === l2(sideV(p, j))).length === 1);
    if (!ok.length) return undefined;
    const i = pick(rnd, ok); return { p, ns, i, j: [0, 1, 2, 3].find((j) => j !== i && l2(sideV(p, i)) === l2(sideV(p, j)))! };
  });
  const sv = sideV(p, i), go = (v: V) => [Math.abs(v[0]) && `${Math.abs(v[0])} across`, Math.abs(v[1]) && `${Math.abs(v[1])} up or down`].filter(Boolean).join(" and ");
  const how = ticks ? "they have the same marks." : `side ${segN(ns, i)} goes ${go(sv)} on the dots, and side ${segN(ns, j)} goes ${go(sideV(p, j))}.`;
  const why = `Side ${segN(ns, j)} is as long as side ${segN(ns, i)}: ${how}`;
  return textQ(level, `Which side is the same length as side ${segN(ns, i)}?`, `side ${segN(ns, j)}`, [...[0, 1, 2, 3].filter((k) => k !== i && k !== j).map((k): TCand => [`side ${segN(ns, k)}`, `Side ${segN(ns, k)} is ${l2(sideV(p, k)) > l2(sv) ? "longer" : "shorter"}. ${why}`]), ["no side", `One side is as long. ${why}`]], `side ${segN(ns, j)}. ${why}`, { pic: G(p, int(rnd, 0, 5), { names: ns, ticks }) });
};
/** "How many obtuse angles does this quadrilateral have?" */
const saCount: Gen = (rnd, level) => {
  const k = pick(rnd, ["acute", "right", "obtuse"] as AK[]), { p, ns } = qn(rnd, CATS, (p) => nAng(p, k) > 0), n = nAng(p, k);
  const how = p.map((_, j) => `${ns[j]} is ${angK(p, j)}`).join(", ") + ".";
  const o = (["acute", "right", "obtuse"] as AK[]).filter((x) => x !== k);
  return cq(level, `Of the 4 angles of this quadrilateral, how many are ${k} angles?`, n, [[nAng(p, o[0]), `That counts the ${o[0]} angles. ${how}`], [nAng(p, o[1]), `That counts the ${o[1]} angles. ${how}`], [4 - n, `That counts the angles that are not ${k}. ${how}`], [4, `Not all 4 angles are ${k}. ${how}`]], how, { pic: G(p, int(rnd, 0, 5), { names: ns }) });
};
/** "A quadrilateral has 2 acute angles, 2 obtuse angles and 4 equal sides. What is its best name?" */
const saDesc: Gen = (rnd, level) => {
  const [c, d]: [Cat, string] = pick(rnd, [["rhombus", "2 acute angles, 2 obtuse angles and 4 equal sides"], ["square", "4 right angles and 4 equal sides"], ["rectangle", "4 right angles and 2 pairs of sides of different lengths"],
    ["parallelogram", "2 acute angles, 2 obtuse angles, 2 pairs of parallel sides and sides that are not all equal"], ["trapezoid", "2 right angles, 1 acute angle, 1 obtuse angle and exactly 1 pair of parallel sides"]] as [Cat, string][]);
  return bestQ(level, `A quadrilateral has ${d}. What is its best name?`, c, `${DEFW[c]} Of the names that fit, ${c} tells the most.`);
};
/** "How many of these quadrilaterals have at least one obtuse angle?" */
const saCard: Gen = (rnd, level) => {
  const k = pick(rnd, ["obtuse", "right"] as AK[]), ps = re(() => { const ps = Array.from({ length: 5 }, () => quad(rnd, pick(rnd, CATS))), n = ps.filter((p) => nAng(p, k) > 0).length; return n >= 1 && n <= 4 ? ps : undefined; });
  const n = ps.filter((p) => nAng(p, k) > 0).length, L = ps.map((p, i) => (nAng(p, k) > 0 ? "ABCDE"[i] : "")).join(""), tot = ps.reduce((t, p) => t + nAng(p, k), 0);
  const how = `${L.split("").join(", ")} ${n === 1 ? "has" : "have"} at least one ${k} angle.`;
  return cq(level, `How many of these quadrilaterals have at least one ${k} angle?`, n, [[tot, `That counts the ${k} angles, not the shapes. ${how}`], [5 - n, `That counts the others. ${how}`], [n + 1, `Check each corner again. ${how}`], [n - 1, `Check each corner again. ${how}`]], how, { pic: cardOf(rnd, ps.map((p) => ({ pts: p, c: 0 }))) });
};

// ======================= 16.3.4 parallel sides in quadrilaterals =======================
/** "Which side is parallel to side AB?" / "Which side is perpendicular to side AB?" ("no side" when none) */
const psWhich = (perpQ: boolean, up: boolean): Gen => (rnd, level) => {
  const { p, ns, i, hit } = re(() => {
    const p = quad(rnd, pick(rnd, perpQ ? ["rectangle", "trapezoid", "quadrilateral", "parallelogram"] as Cat[] : CATS), up), ns = lettersFor(rnd, 4), i = int(rnd, 0, 3);
    const hit = [0, 1, 2, 3].filter((j) => j !== i && (perpQ ? dt(sideV(p, i), sideV(p, j)) === 0 : crs(sideV(p, i), sideV(p, j)) === 0));
    return hit.length <= 1 && (!perpQ || hit.length === 0 || adj(4, i, hit[0])) ? { p, ns, i, hit } : undefined;
  });
  const s = segN(ns, i), R0 = hit.length ? `side ${segN(ns, hit[0])}` : "no side", w = perpQ ? "meets it at a right angle" : "goes the same way on the dots";
  const why = hit.length ? `Side ${segN(ns, hit[0])} ${w}.` : `No side ${w}.`;
  const W = [0, 1, 2, 3].filter((j) => j !== i && !hit.includes(j)).map((j): TCand => [`side ${segN(ns, j)}`, `Side ${segN(ns, j)} ${crs(sideV(p, i), sideV(p, j)) === 0 ? "is parallel to it" : dt(sideV(p, i), sideV(p, j)) === 0 ? "is perpendicular to it" : adj(4, i, j) ? "meets it, but not at a right angle" : "goes another way"}. ${why}`]);
  return textQ(level, `Which side is ${perpQ ? "perpendicular" : "parallel"} to side ${s}?`, R0, hit.length ? [...W, ["no side", `One side ${w}. ${why}`]] : W, `${R0}. ${why}`, { pic: G(p, int(rnd, 0, 5), { names: ns }) });
};
/** "Which quadrilateral has 2 pairs of parallel sides but no right angles?" */
const psPick: Gen = (rnd, level) => {
  const [q, rc, W]: [string, Cat[], Cat[]] = pick(rnd, [["2 pairs of parallel sides but no right angles", ["parallelogram", "rhombus"], ["rectangle", "square", "trapezoid", "quadrilateral"]],
    ["exactly 1 pair of parallel sides", ["trapezoid"], ["parallelogram", "rectangle", "quadrilateral", "rhombus"]], ["no parallel sides", ["quadrilateral"], ["trapezoid", "parallelogram", "rhombus", "rectangle"]]] as [string, Cat[], Cat[]][]);
  return pics(rnd, level, `Which quadrilateral has ${q}?`, [{ pts: quad(rnd, pick(rnd, rc)), c: 0 }, `It has ${q}.`], shuffled(rnd, W).map((w): [GeoShape, string] => { const p = quad(rnd, w); return [{ pts: p, c: 0 }, hasW(p)]; }));
};
/** "How many pairs of perpendicular sides does this quadrilateral have?" (sides that meet) */
const psPerp: Gen = (rnd, level) => {
  const { p, ns } = qn(rnd, ["rectangle", "square", "trapezoid", "quadrilateral"], (p) => nAng(p, "right") > 0 && nPerp(p) === nAng(p, "right")), n = nPerp(p);
  const list = [0, 1, 2, 3].filter((i) => angK(p, i) === "right").map((i) => `${segN(ns, (i + 3) % 4)} and ${segN(ns, i)}`);
  const how = `Perpendicular sides meet at a right angle: ${list.join("; ")}.`;
  return cq(level, "How many pairs of perpendicular sides does this quadrilateral have?", n, [[nPar(p), `That counts parallel sides. ${how}`], [2 * n, `Each pair was counted twice. ${how}`], [n + 1, `Check each corner. ${how}`], [n - 1, `Check each corner. ${how}`]], how, { pic: G(p, int(rnd, 0, 5), { names: ns }) });
};
/** "How many of these quadrilaterals have exactly 1 pair of parallel sides?" */
const psCard: Gen = (rnd, level) => {
  const k = pick(rnd, [0, 1, 2]), ps = re(() => { const ps = Array.from({ length: 5 }, () => quad(rnd, pick(rnd, CATS))), n = ps.filter((p) => nPar(p) === k).length; return n >= 1 && n <= 4 ? ps : undefined; });
  const n = ps.filter((p) => nPar(p) === k).length, L = ps.map((p, i) => (nPar(p) === k ? "ABCDE"[i] : "")).join(""), how = `${L.split("").join(", ")} ${n === 1 ? "has" : "have"} ${parW(k)}.`;
  return cq(level, `How many of these quadrilaterals have ${parW(k)}?`, n, [[ps.filter((p) => nPar(p) > 0).length, k === 0 ? `That counts the shapes with parallel sides. ${how}` : `That counts every shape with parallel sides. ${how}`], [5 - n, `That counts the others. ${how}`], [n + 1, `Check each shape again. ${how}`], [n - 1, `Check each shape again. ${how}`]], how, { pic: cardOf(rnd, ps.map((p) => ({ pts: p, c: 0 }))) });
};

// ======================= symmetry =======================
const SYMB: P[] = [
  [[0, 0], [4, 0], [4, 2], [0, 2]], [[0, 0], [3, 0], [3, 3], [0, 3]], [[0, 3], [2, 0], [4, 3]], [[0, 0], [0, 3], [3, 3]], [[2, 0], [4, 1], [2, 2], [0, 1]], [[1, 0], [2, 1], [1, 4], [0, 1]],
  [[1, 0], [3, 0], [4, 2], [0, 2]], [[1, 0], [3, 0], [4, 1], [3, 2], [1, 2], [0, 1]], [[0, 2], [2, 0], [4, 2], [4, 4], [0, 4]], [[0, 1], [2, 1], [2, 0], [4, 2], [2, 4], [2, 3], [0, 3]],
  [[1, 0], [2, 0], [2, 1], [3, 1], [3, 2], [2, 2], [2, 3], [1, 3], [1, 2], [0, 2], [0, 1], [1, 1]], [[0, 0], [3, 0], [3, 1], [2, 1], [2, 3], [1, 3], [1, 1], [0, 1]], [[0, 0], [1, 0], [1, 2], [3, 2], [3, 3], [0, 3]],
  [[1, 0], [4, 0], [3, 2], [0, 2]], [[0, 0], [3, 0], [0, 2]], [[0, 0], [2, 0], [2, 1], [3, 1], [3, 2], [1, 2], [1, 1], [0, 1]], [[0, 0], [3, 0], [4, 3], [1, 2]], [[0, 0], [1, 0], [1, 2], [4, 2], [4, 3], [0, 3]],
  [[0, 1], [1, 0], [3, 0], [4, 1], [4, 3], [3, 4], [1, 4], [0, 3]], [[1, 0], [3, 0], [3, 1], [4, 1], [4, 3], [0, 3], [0, 1], [1, 1]], [[0, 0], [4, 0], [2, 3]], [[0, 0], [4, 0], [3, 2], [1, 2]],
];
type Ax = { f: (v: V) => V; e: [V, V] };
const EDGE = (p: P) => new Set(p.map((a, i) => { const b = p[(i + 1) % p.length]; return [a.join(","), b.join(",")].sort().join(" "); }));
const sameShape = (p: P, q: P) => { const A = EDGE(p), B = EDGE(q); return A.size === B.size && [...A].every((x) => B.has(x)); };
/** every line of symmetry of a shape on the grid (up and down, across, the two slants), drawn a little past the shape */
const AXC = new Map<string, Ax[]>();
const axesOf = (p: P): Ax[] => { const k = key(p); let a = AXC.get(k); if (!a) { a = axesCalc(p); AXC.set(k, a); } return a; };
function axesCalc(p: P): Ax[] {
  const xs = p.map((v) => v[0]), ys = p.map((v) => v[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys), m = 0.6, out: Ax[] = [];
  const tryA = (f: (v: V) => V, e: [V, V]) => { if (sameShape(p, p.map(f))) out.push({ f, e }); };
  for (let c = x0; c <= x1; c += 0.5) tryA(([x, y]) => [2 * c - x, y], [[c, y0 - m], [c, y1 + m]]);
  for (let c = y0; c <= y1; c += 0.5) tryA(([x, y]) => [x, 2 * c - y], [[x0 - m, c], [x1 + m, c]]);
  for (let k = y0 - x1; k <= y1 - x0; k += 0.5) { const lo = Math.max(x0 - m, y0 - m - k), hi = Math.min(x1 + m, y1 + m - k); if (hi > lo) tryA(([x, y]) => [y - k, x + k], [[lo, lo + k], [hi, hi + k]]); }
  for (let k = x0 + y0; k <= x1 + y1; k += 0.5) { const lo = Math.max(x0 - m, k - y1 - m), hi = Math.min(x1 + m, k - y0 + m); if (hi > lo) tryA(([x, y]) => [k - y, k - x], [[lo, k - lo], [hi, k - hi]]); }
  return out;
}
/** lines through the middle of the shape (and its corner-to-corner lines) that are not lines of symmetry: the mistakes */
function falseAxes(p: P): [V, V][] {
  const xs = p.map((v) => v[0]), ys = p.map((v) => v[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys), cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, m = 0.6;
  const cand: [V, V][] = [[[cx, y0 - m], [cx, y1 + m]], [[x0 - m, cy], [x1 + m, cy]]];
  const h = Math.min(cx - x0, cy - y0) + m; cand.push([[cx - h, cy - h], [cx + h, cy + h]], [[cx - h, cy + h], [cx + h, cy - h]]);
  if (p.length === 4) for (const [a, b] of [[p[0], p[2]], [p[1], p[3]]]) { const d = sub(a, b), L = Math.sqrt(l2(d)), u: V = [(d[0] / L) * 0.5, (d[1] / L) * 0.5]; cand.push([[r2(a[0] - u[0]), r2(a[1] - u[1])], [r2(b[0] + u[0]), r2(b[1] + u[1])]]); }
  return cand.filter((e) => !isAxis(p, e));
}
/** the reflection across the line through e[0] and e[1] (as the test does it) */
const reflect = (e: [V, V]) => (v: V): V => { const d = sub(e[0], e[1]), w = sub(e[0], v), t = dt(w, d) / l2(d), f: V = [e[0][0] + t * d[0], e[0][1] + t * d[1]]; return [Math.round((2 * f[0] - v[0]) * 1e6) / 1e6, Math.round((2 * f[1] - v[1]) * 1e6) / 1e6]; };
const isAxis = (p: P, e: [V, V]) => sameShape(p, p.map(reflect(e)));
const symShape = (rnd: Rnd, ok: (n: number) => boolean): P => re(() => { const p = turn14(pick(rnd, SYMB), int(rnd, 0, 7)); return ok(axesOf(p).length) ? p : undefined; });
const linesW = (n: number) => (n === 0 ? "no lines of symmetry" : n === 1 ? "1 line of symmetry" : `${n} lines of symmetry`);
const FOLD = "A line of symmetry folds the shape into two halves that match exactly.";

// ======================= 16.4.1 identify lines of symmetry =======================
/** "Which dashed line is a line of symmetry?" (the same shape 4 times, one dashed line each) */
const syLine = (slant: boolean): Gen => (rnd, level) => {
  const { p, ax, fx } = re(() => { const p = symShape(rnd, (n) => n >= 1), a = axesOf(p), sl = a.filter((x) => (x.e[0][0] !== x.e[1][0] && x.e[0][1] !== x.e[1][1]) === slant), f = falseAxes(p); return sl.length && f.length >= 3 ? { p, ax: pick(rnd, sl), fx: shuffled(rnd, f) } : undefined; });
  return pics(rnd, level, "Which dashed line is a line of symmetry?", [{ pts: p, c: 0, axes: [ax.e] }, `Folded on this line, the two halves match exactly. ${FOLD}`],
    fx.map((e): [GeoShape, string] => [{ pts: p, c: 0, axes: [e] }, `Folded on that line, the halves do not match: a corner lands where there is no corner. ${FOLD}`]), "picture");
};
/** "Which shape has no line of symmetry?" / "Which shape has a line of symmetry?" */
const syHas = (none: boolean): Gen => (rnd, level) => {
  const R = symShape(rnd, (n) => (none ? n === 0 : n >= 1)), W = [0, 1, 2].map(() => symShape(rnd, (n) => (none ? n >= 1 : n === 0)));
  return pics(rnd, level, `Which shape has ${none ? "no line" : "a line"} of symmetry?`, [{ pts: R, c: 0 }, `${none ? "No fold makes its two halves match" : "It folds into two halves that match"}. ${FOLD}`],
    W.map((p): [GeoShape, string] => [{ pts: p, c: 0 }, none ? `That shape has ${linesW(axesOf(p).length)}. ${FOLD}` : `No fold makes that shape's two halves match. ${FOLD}`]));
};
/** "Which shape has the dashed line as a line of symmetry?" (4 shapes, one dashed line each) */
const syWhich: Gen = (rnd, level) => {
  const R = symShape(rnd, (n) => n >= 1), ra = pick(rnd, axesOf(R)), W = [0, 1, 2].map(() => re(() => { const p = symShape(rnd, () => true), f = falseAxes(p); return f.length ? { p, e: pick(rnd, f) } : undefined; }));
  return pics(rnd, level, "In which picture is the dashed line a line of symmetry?", [{ pts: R, c: 0, axes: [ra.e] }, `Folded on the dashed line, the two halves match. ${FOLD}`],
    W.map(({ p, e }): [GeoShape, string] => [{ pts: p, c: 0, axes: [e] }, `Folded on that dashed line, the halves do not match. ${FOLD}`]), "picture");
};

// ======================= 16.4.2 count lines of symmetry =======================
/** "How many lines of symmetry does this shape have?" */
const clCount = (big: boolean): Gen => (rnd, level) => {
  const p = symShape(rnd, (n) => (big ? n >= 2 : n <= 2)), a = axesOf(p), n = a.length, dirs = a.map((x) => (x.e[0][0] === x.e[1][0] ? "up and down" : x.e[0][1] === x.e[1][1] ? "across" : "slanted"));
  const kinds = (["up and down", "across", "slanted"] as const).map((k) => [k, dirs.filter((x) => x === k).length] as const).filter(([, c]) => c > 0).map(([k, c]) => `${c} ${k}`);
  const how = n === 0 ? `No fold makes the halves match: 0 lines. ${FOLD}` : `The folds that match: ${list(kinds)}, ${n === 1 ? "1 line" : `${n} lines`} in all. ${FOLD}`;
  return cq(level, "How many lines of symmetry does this shape have?", n, [[2 * n, `Each line was counted twice, once for each half. ${how}`], [n + 2, `Not every line through the middle is a line of symmetry. ${how}`], [a.filter((x) => x.e[0][0] === x.e[1][0] || x.e[0][1] === x.e[1][1]).length, `The slanted lines count too. ${how}`], [n + 1, `Check each fold. ${how}`], [n - 1, `Check each fold. ${how}`]], how, { pic: G(p, int(rnd, 0, 5)) });
};
/** "Which shape has exactly 2 lines of symmetry?" */
const clPick: Gen = (rnd, level) => {
  const k = pick(rnd, [1, 2, 4]), R = symShape(rnd, (n) => n === k), W = shuffled(rnd, [0, 1, 2, 4].filter((x) => x !== k)).map((x) => symShape(rnd, (n) => n === x));
  return pics(rnd, level, `Which shape has exactly ${linesW(k)}?`, [{ pts: R, c: 0 }, `It has ${linesW(k)}. ${FOLD}`], W.map((p): [GeoShape, string] => [{ pts: p, c: 0 }, `That shape has ${linesW(axesOf(p).length)}. ${FOLD}`]));
};
const FACTS: [string, number, string][] = [
  ["a rectangle that is not a square", 2, "One fold up and down and one across; the corner-to-corner lines do not fold it into matching halves."], ["a square", 4, "Up and down, across, and both corner-to-corner lines."],
  ["a rhombus that is not a square", 2, "Both corner-to-corner lines; a fold through the middles of its sides does not match."], ["an equilateral triangle", 3, "One line from each corner to the middle of the side across from it."],
  ["an isosceles triangle that is not equilateral", 1, "Only the line from the corner between the two equal sides."], ["a scalene triangle", 0, "No two sides are the same length, so no fold matches."],
  ["a parallelogram with no right angles and sides that are not all equal", 0, "Folding it never makes the halves match, though it looks balanced."], ["a regular hexagon", 6, "Three lines through opposite corners and three through the middles of opposite sides."],
];
/** "How many lines of symmetry does a rectangle that is not a square have?" */
const clFact: Gen = (rnd, level) => {
  const [s, n, w] = pick(rnd, FACTS);
  return cq(level, `How many lines of symmetry does ${s} have?`, n, [[n === 2 ? 4 : n === 4 ? 2 : n + 2, `${w}`], [n === 0 ? 2 : n * 2, `${w}`], [n === 1 ? 3 : 1, `${w}`]], w);
};
/** "How many more lines of symmetry does shape A have than shape B?" */
const clMore: Gen = (rnd, level) => {
  const [a, b] = re(() => { const a = symShape(rnd, (n) => n >= 1), b = symShape(rnd, () => true), na = axesOf(a).length, nb = axesOf(b).length; return na > nb ? [a, b] : undefined; });
  const na = axesOf(a).length, nb = axesOf(b).length, d = na - nb, how = `Shape A has ${linesW(na)}; shape B has ${linesW(nb)}: ${na} − ${nb} = ${d}.`;
  return cq(level, "How many more lines of symmetry does shape A have than shape B?", d, [[na + nb, `Subtract; do not add. ${how}`], [na, `That is shape A alone. ${how}`], [nb, `That is shape B alone. ${how}`], [d + 1, `Check each fold. ${how}`]], how, { pic: { kind: "geoMany", items: [{ pts: a, c: int(rnd, 0, 2) }, { pts: b, c: int(rnd, 3, 5) }], letters: true, grid: true } });
};
/** "How many of these shapes have more than one line of symmetry?" */
const clCard: Gen = (rnd, level) => {
  const ps = re(() => { const ps = Array.from({ length: 5 }, () => symShape(rnd, () => true)), n = ps.filter((p) => axesOf(p).length > 1).length; return n >= 1 && n <= 4 && new Set(ps.map(key)).size === 5 ? ps : undefined; });
  const n = ps.filter((p) => axesOf(p).length > 1).length, L = ps.map((p, i) => `${"ABCDE"[i]}: ${axesOf(p).length}`).join(", "), any = ps.filter((p) => axesOf(p).length > 0).length;
  const how = `Lines of symmetry: ${L}.`;
  return cq(level, "How many of these shapes have more than one line of symmetry?", n, [[any, `That counts every shape with a line of symmetry, even 1. ${how}`], [5 - n, `That counts the others. ${how}`], [n + 1, `Check each shape. ${how}`], [n - 1, `Check each shape. ${how}`]], how, { pic: cardOf(rnd, ps.map((p) => ({ pts: p, c: 0 }))) });
};

// ======================= 16.5.1 draw lines of symmetry =======================
/** a half shape that starts and ends on a line, and the whole shape across it; t: 0 up and down, 1 across, 2 slanted */
function halfShape(rnd: Rnd, t: 0 | 1 | 2) {
  return re(() => {
    const H = t === 2 ? int(rnd, 2, 3) : int(rnd, 3, 4), k = int(rnd, 2, 3), ys = Array.from({ length: k }, () => int(rnd, 0, H)).sort((a, b) => a - b);
    const I: V[] = ys.map((y) => [-int(rnd, 1, t === 2 ? 2 : 3), y]);
    const half: V[] = [[0, 0], ...I, [0, H]], cl = corners14(half, true);
    if (cl.length !== half.length || new Set(half.map((v) => v.join())).size !== half.length) return undefined;
    const mir = (v: V): V => [-v[0], v[1]], full: V[] = [...half, ...[...I].reverse().map(mir)];
    const turned: V[] = [...half, ...I.map(([x, y]): V => [-x, H - y])], far: V[] = [...half, [1, H], ...[...I].reverse().map(([x, y]): V => [1 - x, y]), [1, 0]];
    const off = int(rnd, 0, k - 1), bent: V[] = [...half, ...[...I].reverse().map((v, j): V => (j === k - 1 - off ? [-v[0] + 1, v[1]] : mir(v)))];
    const w = Math.max(...I.map((v) => -v[0])) + 1, slid: V[] = [...half, [w, H], ...[...I].reverse().map(([x, y]): V => [x + w, y]), [w, 0]];
    const map = (v: V): V => (t === 0 ? v : t === 1 ? [v[1], v[0]] : [v[1] - v[0], v[1] + v[0]]), ax: [V, V] = [[0, -0.6], [0, H + 0.6]];
    const all = [full, turned, far, bent, slid].map((s) => s.map(map));
    const pts = all.flat(), mx = Math.min(...pts.map((v) => v[0])), my = Math.min(...pts.map((v) => v[1])), sh = (v: V): V => [v[0] - mx, v[1] - my];
    const axE: [V, V] = (t === 2 ? ([[-0.45, -0.45], [H + 0.45, H + 0.45]] as [V, V]) : ([map(ax[0]), map(ax[1])] as [V, V])).map(sh) as [V, V];
    const [F, ...W] = all.map((s) => s.map(sh));
    if (!isAxis(F, axE)) return undefined;
    const wr = W.filter((s) => !isAxis(s, axE) && !sameShape(s, F) && corners14(s).length === s.length);
    const span = Math.max(...pts.map((v) => v[0])) - mx, hgt = Math.max(...pts.map((v) => v[1])) - my;
    return wr.length >= 3 && span <= 7 && hgt <= 7 ? { half: half.map(map).map(sh), F, W: wr, axE } : undefined;
  });
}
/** "Which picture finishes the shape so that the dashed line is a line of symmetry?" */
const dlFinish = (t: 0 | 1 | 2): Gen => (rnd, level) => { const { half, F, W, axE } = halfShape(rnd, t); return dlQ(rnd, level, half, F, W, axE); };
function dlQ(rnd: Rnd, level: Level, half: P, F: P, W: P[], axE: [V, V]): Question {
  const q = pics(rnd, level, "Which picture finishes the shape so that the dashed line is a line of symmetry?", [{ pts: F, c: 0, axes: [axE] }, `Each corner is copied across the dashed line, the same number of dots away on the other side. ${FOLD}`],
    shuffled(rnd, W).map((s): [GeoShape, string] => [{ pts: s, c: 0, axes: [axE] }, `Folded on the dashed line, that shape's halves do not match: each corner must be the same number of dots away on the other side. ${FOLD}`]), "picture");
  return { ...q, pic: G(half, 5, { open: true, axes: [axE] }) };
}
/** "Which picture shows all the lines of symmetry of this shape?" */
const dlAll = (many: boolean): Gen => (rnd, level) => {
  const p = symShape(rnd, (n) => (many ? n >= 2 : n >= 1 && n <= 2)), A = axesOf(p).map((a) => a.e), F = shuffled(rnd, falseAxes(p));
  const W: [V, V][][] = [];
  for (let i = 0; i < A.length && A.length > 1; i++) W.push(A.filter((_, j) => j !== i));
  for (const f of F) W.push([...A, f]);
  if (F.length) W.push([F[0]]);
  if (A.length > 1) W.push([A[0]]);
  const n = A.length, uniq = W.filter((w, i) => W.findIndex((x) => JSON.stringify(x) === JSON.stringify(w)) === i);
  return pics(rnd, level, "Which picture shows all the lines of symmetry of this shape?", [{ pts: p, c: 0, axes: A }, `It shows ${linesW(n)}, and each one folds the shape into matching halves. ${FOLD}`],
    shuffled(rnd, uniq).map((w): [GeoShape, string] => [{ pts: p, c: 0, axes: w }, w.length < n || w.every((e) => isAxis(p, e)) ? `A line of symmetry is missing: the shape has ${linesW(n)}. ${FOLD}` : `One dashed line does not fold the shape into matching halves. ${FOLD}`]), "picture");
};
/** "Some lines of symmetry are drawn. How many more lines of symmetry does this shape have?" */
const dlMissing: Gen = (rnd, level) => {
  const p = symShape(rnd, (n) => n >= 2), A = shuffled(rnd, axesOf(p).map((a) => a.e)), k = int(rnd, 1, A.length - 1), m = A.length - k;
  const how = `It has ${linesW(A.length)} in all and ${k} ${k === 1 ? "is" : "are"} drawn: ${A.length} − ${k} = ${m}.`;
  return cq(level, `${k === 1 ? "1 line of symmetry is" : `${k} lines of symmetry are`} drawn. How many more lines of symmetry does this shape have?`, m, [[A.length, `That counts the ones already drawn too. ${how}`], [k, `That is how many are drawn. ${how}`], [m + 1, `Check each fold. ${how}`], [m + 2, `Not every line through the middle is a line of symmetry. ${how}`]], how, { pic: G(p, int(rnd, 0, 5), { axes: A.slice(0, k) }) });
};

// ======================= 16.6.1 relationships among quadrilaterals =======================
const TRUE_Q = ["Every square is a rhombus.", "Every rectangle is a parallelogram.", "Every square is a rectangle.", "Every rhombus is a parallelogram.", "Every parallelogram is a quadrilateral."];
const FALSE_Q: [string, string][] = [["Every rhombus is a square.", "A rhombus may have no right angles."], ["Every parallelogram is a rectangle.", "A parallelogram may have no right angles."], ["Every rectangle is a square.", "A rectangle's sides may not all be equal."],
  ["Every quadrilateral is a parallelogram.", "A quadrilateral may have no parallel sides."], ["Every trapezoid is a parallelogram.", "A trapezoid has only 1 pair of parallel sides."]];
const SOME_T = ["Some rhombuses are rectangles.", "Some rectangles are rhombuses.", "Some parallelograms are squares.", "No trapezoid is a parallelogram.", "Some quadrilaterals are trapezoids."];
const SOME_F: [string, string][] = [["No rectangle is a rhombus.", "A square is both."], ["Some trapezoids are parallelograms.", "A trapezoid has only 1 pair of parallel sides, a parallelogram 2."], ["No square is a parallelogram.", "Every square has 2 pairs of parallel sides."],
  ["Some squares are not rectangles.", "Every square has 4 right angles."], ["No rhombus is a square.", "A rhombus with right angles is a square."]];
/** "Which sentence about quadrilaterals is true?" (every; or some and no) */
const rqTrue = (some: boolean): Gen => (rnd, level) => {
  const t = pick(rnd, some ? SOME_T : TRUE_Q), F = some ? SOME_F : FALSE_Q, why = `"${t}" is true.`;
  return textQ(level, `Which sentence about quadrilaterals is true${some ? ": some, every or no" : ""}?`, t, shuffled(rnd, F).map(([f, y]): TCand => [f, `${y} ${why}`]), `${t} It is true.`);
};
const WHY: [string, string, string[]][] = [["a square also a rectangle", "It has 4 right angles.", ["It has 4 equal sides.", "It has 4 sides.", "It has 1 pair of parallel sides."]], ["a square also a rhombus", "It has 4 equal sides.", ["It has 4 right angles.", "It has 4 sides.", "It has 1 pair of parallel sides."]],
  ["a rectangle also a parallelogram", "It has 2 pairs of parallel sides.", ["It has 4 right angles.", "It has 4 equal sides.", "It has 4 sides."]], ["a rhombus also a parallelogram", "It has 2 pairs of parallel sides.", ["It has 4 equal sides.", "It has 4 right angles.", "It has 4 sides."]],
  ["a trapezoid also a quadrilateral", "It has 4 sides.", ["It has 1 pair of parallel sides.", "It has 2 pairs of parallel sides.", "It has 4 right angles."]]];
/** "Why is every square also a rectangle?" */
const rqWhy: Gen = (rnd, level) => {
  const [s, R0, W] = pick(rnd, WHY), big = s.split(" also ")[1], why = `${DEFW[big.replace(/^an? /, "") as Cat]} That is what makes it ${big}.`;
  return textQ(level, `Why is every ${s.replace(/^an? /, "")}?`, R0, W.map((w): TCand => [w, `True, but that is not what makes it ${big}. ${why}`]), `${R0} ${why}`);
};
/** "Leo says this shape is a rectangle because it has 2 pairs of parallel sides. What is wrong?" */
const CLAIM: [Cat, Cat, string, string][] = [["parallelogram", "rectangle", "it has 2 pairs of parallel sides", "no right angles"], ["rhombus", "square", "it has 4 equal sides", "no right angles"],
  ["rectangle", "square", "it has 4 right angles", "sides not all equal"], ["trapezoid", "parallelogram", "it has parallel sides", "only 1 parallel pair"], ["quadrilateral", "trapezoid", "it has 4 sides", "no parallel sides"]];
const rqCrit: Gen = (rnd, level) => {
  const [c, says, bc, R0] = pick(rnd, CLAIM), p = quad(rnd, c), n = who(rnd), why = `It is ${an(c)}. ${hasW(p)} ${DEFW[says]}`;
  return textQ(level, `${n} says this shape is ${an(says)} because ${bc}. What is wrong?`, R0, ["no right angles", "sides not all equal", "only 1 parallel pair", "no parallel sides", `${n} is right`].filter((x) => x !== R0).map((x): TCand => [x, x === `${n} is right` ? `It is not ${an(says)}. ${why}` : `That is not what is missing. ${why}`]), `${R0}. ${why}`, { pic: G(p, int(rnd, 0, 5)) });
};
/** "A shape is both a rectangle and a rhombus. What must it be?" */
const rqMust: Gen = (rnd, level) => {
  const [d, c, why] = pick(rnd, [["both a rectangle and a rhombus", "square", "Right angles from the rectangle, equal sides from the rhombus: a square."], ["a parallelogram with 4 equal sides", "rhombus", "A parallelogram with 4 equal sides is a rhombus."],
    ["a parallelogram with 4 right angles", "rectangle", "A parallelogram with 4 right angles is a rectangle."], ["a rectangle with 4 equal sides", "square", "A rectangle with 4 equal sides is a square."], ["a rhombus with 4 right angles", "square", "A rhombus with 4 right angles is a square."]] as [string, Cat, string][]);
  return bestQ(level, `A shape is ${d}. What must it be?`, c, why);
};
const ALWAYS: Record<"rhombus" | "rectangle" | "square" | "parallelogram", [string[], string[]]> = {
  rhombus: [["It is a parallelogram.", "It has 4 equal sides.", "Its opposite sides are parallel.", "It is a quadrilateral."], ["It has 4 right angles.", "It is a square.", "It is a rectangle."]],
  rectangle: [["It is a parallelogram.", "It has 4 right angles.", "Its opposite sides are parallel.", "It is a quadrilateral."], ["It has 4 equal sides.", "It is a square.", "It is a rhombus."]],
  square: [["It is a rectangle.", "It is a rhombus.", "It has 4 right angles.", "It is a parallelogram."], ["It is a trapezoid.", "It has no parallel sides.", "It has 2 obtuse angles."]],
  parallelogram: [["Its opposite sides are parallel.", "It is a quadrilateral.", "It has 2 pairs of parallel sides.", "It has 4 sides."], ["It has 4 right angles.", "It is a rhombus.", "It is a trapezoid."]],
};
/** "Which is NOT true about every rhombus?" */
const rqNot: Gen = (rnd, level) => {
  const s = pick(rnd, Object.keys(ALWAYS) as (keyof typeof ALWAYS)[]), [T, F] = ALWAYS[s], R0 = pick(rnd, F), why = `${DEFW[s]} "${R0}" is not true of every ${s}.`;
  return textQ(level, `Which is NOT true about every ${s}?`, R0, shuffled(rnd, T).map((t): TCand => [t, `That is true of every ${s}. ${why}`]), `${R0} ${why}`);
};

// ======================= 16.6.2 area and perimeter (Metric and US) =======================
const BG = () => (US ? "feet" : "meters"), SQ = () => (US ? "square feet" : "square meters");
/** "Two gardens each have a perimeter of 36 meters. One is 9 meters by 9 meters ... How many more square meters is the bigger area?" */
const apSame: Gen = (rnd, level) => {
  const [s, a, b] = re(() => { const s = US ? int(rnd, 16, 34) : int(rnd, 12, 26), a = int(rnd, 2, Math.floor(s / 2)), b = int(rnd, 2, Math.floor(s / 2)); return a < b - 1 ? [s, a, b] : undefined; });
  const A1 = a * (s - a), A2 = b * (s - b), d = A2 - A1, t = pick(rnd, ["gardens", "rugs", "patios", "pens"]);
  const how = `${a} ${X} ${s - a} = ${A1} and ${b} ${X} ${s - b} = ${A2}: ${A2} − ${A1} = ${d} ${SQ()}.`;
  return cq(level, `Two ${t} each have a perimeter of ${2 * s} ${BG()}. One is ${a} ${BG()} by ${s - a} ${BG()}. The other is ${b} ${BG()} by ${s - b} ${BG()}. How many more ${SQ()} is the bigger area?`, d, [[0, `The same perimeter does not mean the same area. ${how}`], [A2, `${A2} is the bigger area; subtract the smaller one. ${how}`], [Math.abs((b - a) * 2), `That compares the sides, not the areas. ${how}`], [d + s, `Multiply each length by its width. ${how}`]], how);
};
/** "A rectangle has a perimeter of 58 meters. Its length is 17 meters. What is its area?" */
const apArea: Gen = (rnd, level) => {
  const [L, w] = re(() => { const L = US ? int(rnd, 14, 40) : int(rnd, 11, 32), w = int(rnd, 4, L - 2); return w !== L ? [L, w] : undefined; }), P = 2 * (L + w), A = L * w;
  const how = `Two lengths make ${2 * L}; ${P} − ${2 * L} = ${2 * w}, so the width is ${w}. Area: ${L} ${X} ${w} = ${cm(A)} ${SQ()}.`;
  return cq(level, `A rectangle has a perimeter of ${P} ${BG()}. Its length is ${L} ${BG()}. What is its area, in ${SQ()}?`, A, [[L * (P - 2 * L), `${P - 2 * L} is both widths; halve it first. ${how}`], [L * (P - L), `Take away both lengths, then halve what is left. ${how}`], [P * L, `Find the width first. ${how}`], [2 * w * L / 2 + L, `Find the width, then multiply. ${how}`]], how);
};
/** "Ken says rectangles with the same area have the same perimeter. ... How many meters longer is the perimeter of the 4 by 18?" */
const apCrit: Gen = (rnd, level) => {
  const [a, b, c, d] = re(() => { const A = pick(rnd, US ? [72, 80, 84, 90, 96, 120] : [36, 40, 48, 54, 60, 64]), f = [] as number[]; for (let x = 2; x * x < A; x++) if (A % x === 0) f.push(x); if (f.length < 2) return undefined; const [x, y] = shuffled(rnd, f).slice(0, 2).sort((m, n) => m - n); return [x, A / x, y, A / y]; });
  const P1 = 2 * (a + b), P2 = 2 * (c + d), n = who(rnd), dd = P1 - P2, how = `Both areas are ${a * b} ${SQ()}. Perimeters: 2 ${X} (${a} + ${b}) = ${P1} and 2 ${X} (${c} + ${d}) = ${P2}. ${P1} − ${P2} = ${dd}.`;
  return cq(level, `${n} says rectangles with the same area have the same perimeter. One rectangle is ${a} ${BG()} by ${b} ${BG()}, another is ${c} ${BG()} by ${d} ${BG()}. How many ${BG()} longer is the first one's perimeter?`, dd, [[0, `${n} is wrong: the same area can have different perimeters. ${how}`], [dd / 2, `Each side is counted twice in the perimeter. ${how}`], [P1, `That is the first perimeter; subtract the second. ${how}`], [dd + 2, `Add all 4 sides of each. ${how}`]], how);
};
/** "A rectangle has a perimeter of 64 meters, and its sides are whole meters. What is the greatest area it can have?" */
const apMax: Gen = (rnd, level) => {
  const k = US ? int(rnd, 13, 29) : int(rnd, 11, 24), P = 4 * k, A = k * k, how = `Length + width = ${2 * k}. The closer the sides, the bigger the area: ${k} ${X} ${k} = ${A} ${SQ()}.`;
  return cq(level, `A rectangle has a perimeter of ${P} ${BG()}, and its sides are whole ${BG()}. What is the greatest area it can have, in ${SQ()}?`, A, [[(k - 1) * (k + 1), `${k - 1} by ${k + 1} is close, but ${k} by ${k} is bigger. ${how}`], [1 * (2 * k - 1), `A long thin rectangle has the smallest area. ${how}`], [P * P / 4, `Half the perimeter is length + width, not one side. ${how}`]], how);
};
/** "A rectangle has an area of 96 square meters, and its sides are whole meters. What is the smallest perimeter it can have?" */
const apMin: Gen = (rnd, level) => {
  const A = pick(rnd, US ? [120, 140, 150, 168, 180, 210, 240] : [48, 60, 72, 84, 90, 96, 108, 126]), f: number[] = [];
  for (let x = 1; x * x <= A; x++) if (A % x === 0) f.push(x);
  const x = f[f.length - 1], y = A / x, P = 2 * (x + y), x2 = f[f.length - 2], y2 = A / x2, how = `Try the pairs that multiply to ${A}. The closest pair, ${x} and ${y}, gives the smallest perimeter: 2 ${X} (${x} + ${y}) = ${P} ${BG()}.`;
  return cq(level, `A rectangle has an area of ${A} ${SQ()}, and its sides are whole ${BG()}. What is the smallest perimeter it can have, in ${BG()}?`, P, [[2 * (1 + A), `1 by ${A} gives the greatest perimeter, not the smallest. ${how}`], [x + y, `Add all 4 sides: twice the length and twice the width. ${how}`], [2 * (x2 + y2), `${x2} by ${y2} is not the closest pair. ${how}`]], how);
};
/** "A rectangle is 9 meters by 6 meters. Both sides are doubled. How many times as great is the new area?" */
const apTimes: Gen = (rnd, level) => {
  const a = US ? int(rnd, 6, 15) : int(rnd, 3, 12), b = re(() => { const b = int(rnd, 2, a + 4); return b !== a ? b : undefined; }), k = pick(rnd, [2, 3]), what = pick(rnd, ["area", "perimeter"]), n = what === "area" ? k * k : k;
  const how = what === "area" ? `The new rectangle is ${k * a} by ${k * b}: ${k * a} ${X} ${k * b} = ${k * k * a * b}, and ${a} ${X} ${b} = ${a * b}. ${k * k * a * b} ÷ ${a * b} = ${k * k}: ${k} ${X} ${k} times as great.` : `Each side is ${k} times as long, so all 4 sides together are ${k} times as long: ${2 * k * (a + b)} ÷ ${2 * (a + b)} = ${k}.`;
  return cq(level, `A rectangle is ${a} ${BG()} by ${b} ${BG()}. Both sides are made ${k === 2 ? "twice" : "3 times"} as long. How many times as great is the new ${what}?`, n, [[what === "area" ? k : k * k, what === "area" ? `Both sides grow, so the area grows ${k} times and ${k} times again. ${how}` : `The perimeter adds the sides; it does not multiply them. ${how}`], [2 * k, `${how}`], [k + 1, `${how}`], [k * k + 1, `${how}`]], how);
};

// ======================= chapters =======================
const T16 = {
  pl: Q6(plWhich(3, true), plTrue, plDeduce, plWhich(4, false), plCount, plChain),
  id: Q6(idWhich(false), idWhich(true), idLines, idWhich(false), idCount(false), idCount(true)),
  ta: Q6(taPick, taAngles, taCount, taPick, taTrue, taCard),
  ts: Q6(tsPick, tsList, tsPer, tsCard(true), tsThird, tsSquare),
  tc: Q6(tcName(true, true), tcName(true, false), tcPick, tcAngles, tcCant, tcCard),
  cq: Q6(cqBest(true), cqDesc, cqBest(false), cqLetters, cqNot, cqCard),
  pn: Q6(pnCount, pnList(["rectangle", "rhombus", "parallelogram", "trapezoid"]), pnAlso, pnBoth, pnShape, pnList(["square"])),
  sa: Q6(saWhich, saSame(true), saCount, saDesc, saCard, saSame(false)),
  ps: Q6(psWhich(false, true), psPick, psPerp, psWhich(true, false), psCard, psWhich(false, false)),
  sy: Q6(syLine(false), syHas(false), syWhich, syHas(true), syLine(true), syWhich),
  cl: Q6(clCount(false), clPick, clCount(true), clFact, clMore, clCard),
  dl: Q6(dlFinish(0), dlAll(false), dlFinish(1), dlAll(true), dlFinish(2), dlMissing),
  rq: Q6(rqTrue(false), rqWhy, rqCrit, rqMust, rqNot, rqTrue(true)),
  ap: Q6(apSame, apArea, apCrit, apMax, apMin, apTimes),
};
const IN16 = (us: boolean): Record<keyof typeof T16, IntroPart[]> => ({
  pl: I("Parallel, perpendicular and intersecting lines", "Parallel lines go the same way and never meet. Intersecting lines cross at one point. Perpendicular lines are intersecting lines that meet at a right angle: they make 4 square corners. On dot paper, count the dots a line goes across and up: two lines that go the same way are parallel, and a line that goes 2 across and 1 up meets a line that goes 1 across and 2 down at a right angle. Two lines parallel to the same line are parallel; two lines perpendicular to the same line are parallel too.", "Line PQ goes 3 across and 1 up; line RS goes 1 across and 3 down: they are perpendicular."),
  id: I("Parallel and perpendicular segments in shapes", "A side of a shape is a line segment, named by the letters at its ends. Two segments are parallel when they go the same way, so they would never meet even if they went on. Two segments are perpendicular when they meet at a right angle, a square corner. Check each side against every other side: count the dots across and up for each one. Count each pair once.", "In an octagon with 4 flat sides and 4 slanted sides, each side is parallel to the side across from it: 4 pairs."),
  ta: I("Triangles by their angles", "Every triangle has 3 angles. Compare each one with a square corner. An acute triangle has 3 acute angles. A right triangle has exactly 1 right angle. An obtuse triangle has exactly 1 obtuse angle. The other 2 angles of a right or obtuse triangle are always acute, so every triangle has at least 2 acute angles. To name a triangle from its angle measures, look at the biggest angle.", "Angles of 100°, 45° and 35°: the biggest is over 90°, so the triangle is obtuse."),
  ts: I("Triangles by their sides", `An equilateral triangle has 3 sides of the same length. An isosceles triangle has at least 2 sides of the same length. A scalene triangle has no two sides the same length. Equal sides can be marked with the same small ticks. The perimeter is all 3 sides added. For an equilateral triangle, divide the perimeter by 3 to find a side; for an isosceles triangle, take the two equal sides away from the perimeter to find the third.`, us ? "An isosceles triangle with two 43 in. sides and a perimeter of 100 in.: 100 − 86 = 14 in." : "An isosceles triangle with two 52 cm sides and a perimeter of 130 cm: 130 − 104 = 26 cm."),
  tc: I("Name a triangle both ways", "A triangle has two kinds of names. By its angles it is acute, right or obtuse. By its sides it is equilateral, isosceles or scalene. Use one word of each kind: a right isosceles triangle has a right angle and 2 equal sides. An equilateral triangle always has 3 angles of 60°, so it is always acute: a right or obtuse equilateral triangle cannot be drawn. Both words must fit.", "Angles of 20°, 20° and 140° with 2 equal sides: an obtuse isosceles triangle."),
  cq: I("Classify quadrilaterals", "Look at the sides. Parallel sides never meet; perpendicular sides meet at a right angle. A trapezoid has exactly 1 pair of parallel sides. A parallelogram has 2 pairs. A rectangle is a parallelogram whose sides are perpendicular at every corner. A rhombus is a parallelogram with 4 equal sides. A square is both a rectangle and a rhombus. The best name tells the most. When letters name the sides, read them carefully: only say what must be true.", "A shape with 2 pairs of parallel sides, 4 equal sides and a right angle must be a square."),
  pn: I("Every name of a quadrilateral", "A quadrilateral can have more than one name. Every square is also a rectangle, a rhombus, a parallelogram and a quadrilateral: 5 names. A rectangle is also a parallelogram and a quadrilateral. A rhombus is also a parallelogram and a quadrilateral. A parallelogram and a trapezoid are also quadrilaterals. A trapezoid is never a parallelogram: it has only 1 pair of parallel sides. A name fits two shapes only if it fits each one.", "A kite with no parallel sides has 1 name: quadrilateral."),
  sa: I("Sides and angles of quadrilaterals", "Letters at the corners name the sides and angles: side PQ joins P and Q, and angle Q is at corner Q. Compare each angle with a square corner: smaller is acute, the same is right, bigger is obtuse. A parallelogram has 2 acute and 2 obtuse angles, or 4 right angles. Equal sides have the same marks; on dot paper, two sides are the same length when they go the same number of dots across and up.", "A kite PQRS can have side PQ as long as side QR: equal sides next to each other."),
  ps: I("Parallel and perpendicular sides", "Two sides of a quadrilateral are parallel when they go the same way on the dots. They are perpendicular when they meet at a right angle. A rectangle has 2 pairs of parallel sides and 4 pairs of perpendicular sides. A trapezoid can have 2 pairs of perpendicular sides, or none. A kite has no parallel sides. Check each side with the side across from it for parallel, and each corner for perpendicular.", "In a trapezoid with 2 square corners, the slanted side is perpendicular to no side."),
  sy: I("Lines of symmetry", "A line of symmetry folds a shape into two halves that match exactly. Test a line: each corner on one side must have a matching corner on the other side, the same number of dots away from the line, straight across. A line can be up and down, across or slanted. Some lines through the middle are not lines of symmetry: the corner-to-corner line of a long rectangle is one. Some shapes have no line of symmetry.", "A heart has 1 line of symmetry, up and down through its middle."),
  cl: I("Count lines of symmetry", "Try every fold: up and down, across and both slants. Count each line once, not each half. A rectangle that is not a square has 2 lines, a square has 4, an isosceles triangle has 1, an equilateral triangle has 3, and a scalene triangle has none. A parallelogram with no right angles and sides that are not all equal has none, even though it looks balanced. To compare two shapes, count the lines of each, then subtract.", "A regular octagon has 8 lines of symmetry."),
  dl: I("Draw with lines of symmetry", "To finish a shape across a line of symmetry, copy each corner to the other side: the same number of dots from the line, straight across, then join the corners in order. A copy that is slid or turned, or a corner that is one dot off, does not match. To draw all the lines of symmetry, try every fold and keep only those where the halves match. Then count how many lines are still missing.", "A corner 3 dots left of an up-and-down line goes 3 dots right of it."),
  rq: I("How quadrilaterals are related", "Each name has its rule. A parallelogram has 2 pairs of parallel sides. A rectangle is a parallelogram with 4 right angles. A rhombus is a parallelogram with 4 equal sides. A square has both, so every square is a rectangle and a rhombus. But not every rectangle is a square: some are, so \"some rectangles are squares\" is true. When someone names a shape, check the whole rule: a reason that is true is not always enough.", "A shape with 4 right angles is a rectangle, but it is a square only if all 4 sides are equal too."),
  ap: I("Area and perimeter together", `Perimeter is the distance around: add all 4 sides, or 2 × (length + width). Area is the space inside: length × width, in square units. Rectangles with the same perimeter can have different areas, and rectangles with the same area can have different perimeters. With whole sides, the closer the length and width, the bigger the area and the smaller the perimeter. When both sides are made 2 times as long, the perimeter is 2 times as great but the area is 2 × 2 = 4 times as great.`, us ? "A 25 ft by 25 ft square and a 30 ft by 20 ft rectangle both have a perimeter of 100 ft; the areas are 625 and 600 square feet." : "A 35 m by 35 m square and a 40 m by 30 m rectangle both have a perimeter of 140 m; the areas are 1,225 and 1,200 square meters."),
});
const IM = IN16(false), IU = IN16(true);

/** Each chapter (and the US version) reads the seed with its own stride, so neighboring chapters show other shapes. */
const by = (j: number, quiz: GkChapter["quiz"]): GkChapter["quiz"] => (rnd) => quiz(() => { for (let i = 1; i < j; i++) rnd(); return rnd(); });
const usQuiz = (quiz: GkChapter["quiz"]): GkChapter["quiz"] => (rnd) => { US = true; try { return quiz(rnd); } finally { US = false; } };
let J = 0;
const CH = (id: string, k: keyof typeof T16): GkChapter => { J++; return C(id, IM[k], by(J, T16[k])); };
const CU = (id: string, k: keyof typeof T16): GkChapter => { J++; return { ...C(id, IM[k], by(J, T16[k])), us: { intro: IU[k], quiz: C(id, IU[k], usQuiz(by(J + 3, T16[k]))).quiz } }; };

export const CHAPTERS: GkChapter[] = [
  CH("16.1.1", "pl"), CH("16.1.2", "id"),
  CH("16.2.1", "ta"), CU("16.2.2", "ts"), CH("16.2.3", "tc"),
  CH("16.3.1", "cq"), CH("16.3.2", "pn"), CH("16.3.3", "sa"), CH("16.3.4", "ps"),
  CH("16.4.1", "sy"), CH("16.4.2", "cl"),
  CH("16.5.1", "dl"),
  CH("16.6.1", "rq"), CU("16.6.2", "ap"),
];
