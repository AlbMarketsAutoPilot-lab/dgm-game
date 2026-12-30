// Math mode M9, Grade 2 Topic 13 (split from src/math/g2.ts, audit T2: one file per Topic).
// ==== Topic 13: Shapes and Their Attributes. Grade 1 Topic 14 names triangles, squares, rectangles, pentagons, hexagons
// and octagons on dot paper, counts their sides, vertices and square corners, sorts them and counts the faces, edges and
// vertices of solids (one or two of them); Grade 1 Topic 15 cuts circles and rectangles into halves and fourths. Topic 13
// goes further (Common Core 2.G.A.1-3): the words polygon, quadrilateral and angle (a square and a rectangle are
// quadrilaterals too), polygons named, classified, sorted by rules and in two rings, compared by their numbers, square
// corners counted and reasoned about, polygons drawn and finished on dot paper, equal sides added and found, cubes built
// from small cubes in layers, solid shapes named from their numbers, edges meeting at a vertex, faces traced from several
// solids, rectangles tiled with squares and counted by rows and columns, thirds as well as halves and fourths, equal
// shares of different shapes, the part left and the whole found from one part ====
import { cap, ex, type GkChapter, int, NAMES, type Opt, pick, pickOne, type Rnd, shuffled } from "../gk";
import { COL14, convex14, corners14, CURVE14, equal14, lens14, numQ, OPEN14, SH14, sides14, SNAME14, sq14, textQ, turn14, turns14, VEF14 } from "../g1";
import type { CountPic, Share, SolidKind, VennItem } from "../../render/art-count";
import type { IntroPart, Level, Question } from "../course";
import { C, cut13, type P13, pickShare13, sh13, shareP13, way13, WAYS13 } from "./shared";
import { both } from "../both";

type S13 = { pts: P13; open?: boolean; curve?: boolean };
const NM13: Record<number, string> = { 3: "triangle", 4: "quadrilateral", 5: "pentagon", 6: "hexagon" };
const PLN13: Record<number, string> = { 3: "triangles", 4: "quadrilaterals", 5: "pentagons", 6: "hexagons" };
const a13 = (w: string) => (/^[aeiou]/.test(w) ? `an ${w}` : `a ${w}`);
const A13 = (w: string) => cap(a13(w));
/** "1 square corner", "3 square corners", "no square corner". */
const sqW13 = (k: number) => (k === 0 ? "no square corner" : `${k} square ${k === 1 ? "corner" : "corners"}`);
const vW13 = (k: number) => `${k} ${k === 1 ? "vertex" : "vertices"}`;
/** A hexagon with 6 equal slanted sides, a concave quadrilateral (an arrowhead), and polygons with straight sides along
 * the dots (a rectangle, an L-shaped hexagon), whose sides can be counted in units. */
const EQHEX13: P13 = [[1, 0], [3, 1], [4, 3], [3, 5], [1, 4], [0, 2]];
const DART13: P13 = [[0, 0], [2, 1], [4, 0], [2, 3]];
const POLY13: P13[] = [...SH14.filter((p) => sides14(p) <= 6), EQHEX13, DART13];
const CONVEX13 = POLY13.filter(convex14);
const rect13 = (w: number, h: number): P13 => [[0, 0], [w, 0], [w, h], [0, h]];
export const ell13 = (a: number, b: number, c: number, d: number): P13 => [[0, 0], [a, 0], [a, b], [c, b], [c, d], [0, d]];
const lenOf13 = (p: P13) => lens14(p).map((x) => Math.sqrt(x));
const nOf13 = (p: P13) => sides14(p);
const ofN13 = (ns: number[], pool = POLY13) => pool.filter((p) => ns.includes(nOf13(p)));
/** A polygon of the pool with that many sides, turned or flipped. */
const any13 = (rnd: Rnd, ns: number[], pool = POLY13) => turn14(pick(rnd, ofN13(ns, pool)), int(rnd, 0, 7));
/** Different polygons of the pool (each turned). */
const some13 = (rnd: Rnd, pool: P13[], k: number) => shuffled(rnd, pool).slice(0, k).map((p) => turn14(p, int(rnd, 0, 7)));
const geo13 = (s: S13, c: number): CountPic => ({ kind: "geo", shape: { ...s, c } });
const many13 = (rnd: Rnd, items: S13[], letters = false): CountPic => { const cs = shuffled(rnd, [0, 1, 2, 3, 4, 5]); return { kind: "geoMany", items: items.map((s, i) => ({ ...s, c: cs[i % 6] })), ...(letters ? { letters: true, grid: true } : {}) }; };
const re13 = <T,>(f: () => T | undefined): T => { for (;;) { const x = f(); if (x !== undefined) return x; } };
const LET13 = ["A", "B", "C", "D", "E", "F"];
/** A question whose 4 answers are polygons on dot paper (each of its own color). */
function pickPoly13(rnd: Rnd, level: Level, question: string, right: S13, why: string, wrongs: [S13, string][], extra: Partial<Question> = {}): Question {
  const cs = shuffled(rnd, [0, 1, 2, 3, 4, 5]), ws = wrongs.slice(0, 3);
  if (ws.length < 3) throw new Error(`pickPoly13: ${question}`);
  const opt = (s: S13, i: number, ok: boolean, w: string): Opt => ({ label: `the ${COL14[cs[i]]} shape`, pic: geo13(s, cs[i]), ok, why: w });
  return pickOne(rnd, level, question, [opt(right, 0, true, why), ...ws.map(([s, w], i) => opt(s, i + 1, false, w))], extra);
}
/** "It has 5 sides: it is a pentagon." */
const isW13 = (p: P13) => `It has ${nOf13(p)} sides: it is ${a13(NM13[nOf13(p)])}.`;
const inW13 = (p: P13) => (convex14(p) ? "" : " A corner pushed in is a vertex too.");

// ---- 13-1: naming polygons, counting sides, vertices and angles ----
/** "What is the name of this polygon?" (a square or a rectangle is a quadrilateral too). */
function name13(rnd: Rnd, level: Level, ns: number[]): Question {
  const p = any13(rnd, ns), n = nOf13(p), r = a13(NM13[n]);
  const extra = n === 4 && sq14(p) === 4 ? ` A ${equal14(p) ? "square" : "rectangle"} is a quadrilateral too.` : "";
  const cands = shuffled(rnd, [3, 4, 5, 6].filter((m) => m !== n)).map((m) => [a13(NM13[m]), `${A13(NM13[m])} has ${m} sides, but this polygon has ${n}. Count each side once.${inW13(p)}`]);
  return textQ(level, "What is the name of this polygon?", r, cands, `${r}. It has ${n} straight sides and ${vW13(n)}.${inW13(p)}${extra}`, { pic: geo13({ pts: p }, int(rnd, 0, 5)) });
}
/** "Which of these polygons is a quadrilateral?" */
function isQuad13(rnd: Rnd, level: Level): Question {
  const right = any13(rnd, [4]), ws = [3, 5, 6].map((m) => any13(rnd, [m]));
  return pickPoly13(rnd, level, "Which of these polygons is a quadrilateral?", { pts: right }, "It has 4 straight sides and 4 vertices: every polygon with 4 sides is a quadrilateral.", ws.map((p) => [{ pts: p }, isW13(p)]));
}
/** "Which shape is NOT a polygon?" (open, or with a curved line). */
function notPoly13(rnd: Rnd, level: Level): Question {
  const curve = rnd() < 0.5, odd: S13 = curve ? (() => { const c = pick(rnd, CURVE14); return { pts: turn14(c.pts, int(rnd, 0, 7)), curve: true, open: c.open }; })() : { pts: turn14(pick(rnd, OPEN14), int(rnd, 0, 7)), open: true };
  const why = odd.curve ? "It has a curved line: a polygon has only straight sides." : "It is open: a polygon is closed, its sides meet all the way around.";
  const ws = some13(rnd, POLY13, 3);
  return pickPoly13(rnd, level, "Which shape is NOT a polygon?", odd, why, ws.map((p) => [{ pts: p }, `It is closed and has ${nOf13(p)} straight sides: it is a polygon, ${a13(NM13[nOf13(p)])}.`]));
}
/** "Mei says this polygon is a hexagon. Is Mei right?" */
function says13(rnd: Rnd, level: Level): Question {
  const p = any13(rnd, [4, 5, 6]), n = nOf13(p), N = pick(rnd, NAMES), claim = rnd() < 0.4 ? n : pick(rnd, [n - 1, n + 1].filter((m) => m >= 3 && m <= 6));
  const say = (m: number) => `${m} sides`, fact = `It has ${n} sides and ${vW13(n)}: it is ${a13(NM13[n])}.${inW13(p)}`;
  const right = claim === n ? `Yes, ${say(n)}` : `No, ${say(n)}`;
  const others = [n - 1, n + 1, n + 2].filter((m) => m !== claim && m >= 3);
  const cands: string[][] = claim === n ? others.slice(0, 2).map((m) => [`No, ${say(m)}`, `Count again: ${fact}`]) : [[`Yes, ${say(claim)}`, `${A13(NM13[claim])} has ${claim} sides. ${fact}`], [`No, ${say(others[0])}`, `Count again: ${fact}`]];
  cands.push(["No, it is open", `It is closed: its sides meet all the way around. ${fact}`]);
  return textQ(level, `${N} says this polygon is ${a13(NM13[claim])}. Is ${N} right?`, right, shuffled(rnd, cands), `${right}. ${fact}`, { pic: geo13({ pts: p }, int(rnd, 0, 5)) });
}
/** "How many of these polygons are quadrilaterals?" (squares and rectangles count too). */
function cntQuad13(rnd: Rnd, level: Level): Question {
  const q = int(rnd, 2, 4), rects = ofN13([4]).filter((p) => sq14(p) === 4), others = ofN13([4]).filter((p) => sq14(p) < 4);
  const nr = int(rnd, 1, q - 1), quads = [...some13(rnd, rects, nr), ...some13(rnd, others, q - nr)], rest = some13(rnd, ofN13([3, 5, 6]), 6 - q);
  const items = shuffled(rnd, [...quads, ...rest]);
  return numQ(level, "How many of these polygons are quadrilaterals?", q, [[q - nr, `Squares and rectangles have 4 sides too: they are quadrilaterals. Count every polygon with 4 sides: ${q}.`], [q + 1, `Count only the polygons with exactly 4 sides: ${q}.`], [q - 1, `Count every polygon with 4 sides, squares and rectangles too: ${q}.`], [6 - q, `${6 - q} counts the polygons that are NOT quadrilaterals.`], [q + 2, `Count only the polygons with exactly 4 sides: ${q}.`], [q - 2, `Count every polygon with 4 sides, squares and rectangles too: ${q}.`]],
    `${q}. Every polygon with 4 sides is a quadrilateral, squares and rectangles too.`, { pic: many13(rnd, items.map((p) => ({ pts: p }))), shuffle: true });
}
/** "How many angles does this polygon have?" */
function angles13(rnd: Rnd, level: Level, ns: number[]): Question {
  const p = any13(rnd, ns), n = nOf13(p), why = `A polygon has an angle at each vertex: ${n} vertices, ${n} angles.${inW13(p)}`;
  return numQ(level, "How many angles does this polygon have?", n, [[n - 1, convex14(p) ? `An angle was missed. ${why}` : `The corner pushed in is an angle too. ${why}`], [n + 1, `Count each angle once: mark where you start. ${why}`], [2 * n, `${2 * n} counts the sides and the angles together. ${why}`], [n + 2, `Count each angle once. ${why}`]],
    `${n}. ${why}`, { pic: geo13({ pts: p }, int(rnd, 0, 5)), shuffle: true });
}
/** "A polygon has 5 vertices. How many sides does it have?" */
function svWords13(rnd: Rnd, level: Level, ns: number[]): Question {
  const n = pick(rnd, ns), [has, ask] = pick(rnd, [["vertices", "sides"], ["sides", "angles"], ["angles", "vertices"], ["sides", "vertices"]] as const);
  const why = `A polygon has as many sides as vertices and angles: ${n} ${has}, so ${n} ${ask}. It is ${a13(NM13[n])}.`;
  return numQ(level, `A polygon has ${n} ${has}. How many ${ask} does it have?`, n, [[n + 1, why], [n - 1, why], [2 * n, `Do not add: ${why}`], [n + 2, why]], `${n}. ${why}`, { shuffle: true });
}
/** "How many vertices do these 3 polygons have in all?" */
function sumV13(rnd: Rnd, level: Level): Question {
  const ps = some13(rnd, POLY13, 3), v = ps.map(nOf13), t = sum13(v), why = `${v.join(", ")}: add them, ${t} vertices.`;
  return numQ(level, "How many vertices do these 3 polygons have in all?", t, [[3, `3 counts the polygons; count their vertices. ${why}`], [v[0] + v[1], `Add the vertices of all 3 polygons: ${why}`], [t + 1, `Count each vertex once: ${why}`], [t - 1, `A vertex was missed: ${why}`]], `${t}. ${why}`, { pic: many13(rnd, ps.map((p) => ({ pts: p }))), shuffle: true });
}
const sum13 = (l: number[]) => l.reduce((a, b) => a + b, 0);
/** "How many sides, vertices and angles does this polygon have in all?" */
function sva13(rnd: Rnd, level: Level): Question {
  const p = any13(rnd, [5, 6]), n = nOf13(p), t = 3 * n, why = `${n} sides, ${n} vertices and ${n} angles: ${n}, ${2 * n}, ${t}.${inW13(p)}`;
  return numQ(level, "How many sides, vertices and angles does this polygon have in all?", t, [[2 * n, `The angles count too. ${why}`], [n, `${n} is only the sides. ${why}`], [t + 3, `Count each one once. ${why}`], [t - 3, `Each vertex has an angle. ${why}`]], `${t}. ${why}`, { pic: geo13({ pts: p }, int(rnd, 0, 5)), shuffle: true });
}
/** "Kai makes 4 pentagons with straws, 1 straw for each side. How many straws does Kai use?" */
function strawsFor13(rnd: Rnd, level: Level, ns: number[]): Question {
  const n = pick(rnd, ns), k = int(rnd, 3, 5), t = n * k, N = pick(rnd, NAMES), why = `${A13(NM13[n])} has ${n} sides: count by ${n}s ${k} times, ${Array.from({ length: k }, (_, i) => n * (i + 1)).join(", ")}.`;
  return numQ(level, `${N} makes ${k} ${PLN13[n]} with straws, 1 straw for each side. How many straws does ${N} use?`, t, [[k + n, `Do not add ${k} and ${n}. ${why}`], [t - n, `One ${NM13[n]} was missed. ${why}`], [t + n, `There are ${k} ${PLN13[n]}, not ${k + 1}. ${why}`], [k * (n - 1), `${A13(NM13[n])} has ${n} sides, not ${n - 1}. ${why}`]], `${t}. ${why}`, { shuffle: true });
}
/** "Tao has 18 straws, 1 for each side. How many triangles can Tao make with all of them?" */
function strawsHow13(rnd: Rnd, level: Level): Question {
  const n = pick(rnd, [3, 4, 5, 6]), k = int(rnd, 3, 6), t = n * k, N = pick(rnd, NAMES), why = `${A13(NM13[n])} uses ${n} straws: count by ${n}s to ${t}, ${Array.from({ length: k }, (_, i) => n * (i + 1)).join(", ")}: ${k} ${PLN13[n]}.`;
  return numQ(level, `${N} has ${t} straws and uses 1 straw for each side. How many ${PLN13[n]} can ${N} make with all the straws?`, k, [[t - n, `${t - n} straws are left after one ${NM13[n]}. ${why}`], [n, `${n} is the straws for one ${NM13[n]}. ${why}`], [k + 1, why], [k - 1, why]], `${k}. ${why}`, { shuffle: true });
}

// ---- 13-2: classifying, comparing, sorting, square corners ----
/** "Every polygon in this group has the same number of sides. What is the group's name?" */
function groupName13(rnd: Rnd, level: Level): Question {
  const n = pick(rnd, [3, 4, 5, 6]), ps = some13(rnd, ofN13([n]), 4);
  return textQ(level, "Every polygon in this group has the same number of sides. What is the group's name?", cap(PLN13[n]), shuffled(rnd, [3, 4, 5, 6].filter((m) => m !== n)).map((m) => [cap(PLN13[m]), `${cap(PLN13[m])} have ${m} sides, but these have ${n} each. Count the sides of one of them.`]),
    `${cap(PLN13[n])}. Each one has ${n} sides, however it looks.`, { pic: many13(rnd, ps.map((p) => ({ pts: p }))) });
}
/** "Which polygon belongs in the group of hexagons?" */
function belongs13(rnd: Rnd, level: Level): Question {
  const n = pick(rnd, [4, 5, 6]), right = any13(rnd, [n]), ws = [3, 4, 5, 6].filter((m) => m !== n).map((m) => any13(rnd, [m]));
  return pickPoly13(rnd, level, `Which polygon belongs in the group of ${PLN13[n]}?`, { pts: right }, `It has ${n} sides: it is ${a13(NM13[n])}.${inW13(right)}`, ws.map((p) => [{ pts: p }, isW13(p)]));
}
/** "These polygons were sorted as pentagons. Which one does NOT belong?" (letters). */
function oddOut13(rnd: Rnd, level: Level): Question {
  const n = pick(rnd, [4, 5, 6]), m = pick(rnd, [n - 1, n + 1].filter((x) => x >= 3 && x <= 6)), ps = some13(rnd, ofN13([n]), 3), odd = any13(rnd, [m]), j = int(rnd, 0, 3);
  const items = [...ps]; items.splice(j, 0, odd);
  return textQ(level, `These polygons were sorted as ${PLN13[n]}. Which one does NOT belong?`, LET13[j], [0, 1, 2, 3].filter((i) => i !== j).map((i) => [LET13[i], `Shape ${LET13[i]} has ${n} sides: it is ${a13(NM13[n])}, so it belongs.`]),
    `${LET13[j]}. It has ${m} sides: it is ${a13(NM13[m])}, not ${a13(NM13[n])}.`, { pic: many13(rnd, items.map((p) => ({ pts: p })), true) });
}
/** "A square, a trapezoid and a rhombus are all ___." / "A triangle, a pentagon and a hexagon are all ___." */
function allAre13(rnd: Rnd, level: Level): Question {
  if (rnd() < 0.5) {
    const l = shuffled(rnd, ["square", "rectangle", "rhombus", "trapezoid"]).slice(0, 3), odd = l.find((x) => x === "rhombus" || x === "trapezoid")!;
    return textQ(level, `${A13(l[0])}, ${a13(l[1])} and ${a13(l[2])} are all ___.`, "quadrilaterals", shuffled(rnd, [["rectangles", `${A13(odd)} has no 4 square corners: it is not a rectangle. All three have 4 sides.`], ["squares", "Only a square has 4 equal sides and 4 square corners. All three have 4 sides."], ["pentagons", "They have 4 sides each, not 5."]]),
      "quadrilaterals. Each one has 4 straight sides.");
  }
  const ns = shuffled(rnd, [3, 4, 5, 6]).slice(0, 3), l = ns.map((n) => NM13[n]);
  return textQ(level, `${A13(l[0])}, ${a13(l[1])} and ${a13(l[2])} are all ___.`, "polygons", shuffled(rnd, [3, 4, 6].map((m) => [PLN13[m], `They do not all have ${m} sides: ${a13(l[0])} has ${ns[0]}, ${a13(l[1])} ${ns[1]} and ${a13(l[2])} ${ns[2]}.`])),
    "polygons. Each one is closed with straight sides.");
}
/** "How many of these polygons have more than 4 angles?" */
function moreThan13(rnd: Rnd, level: Level): Question {
  const t = int(rnd, 2, 4), items = shuffled(rnd, [...some13(rnd, ofN13([5, 6]), t), ...some13(rnd, ofN13([3, 4]), 6 - t)]), four = items.filter((p) => nOf13(p) === 4).length;
  return numQ(level, "How many of these polygons have more than 4 angles?", t, [[t + four, `4 angles is not more than 4: count only the polygons with 5 or 6 angles, ${t}.`], [6 - t, `${6 - t} have 4 angles or fewer. Count the others.`], [t + 1, `Count the angles of each polygon: ${t} have 5 or more.`], [t - 1, `Count the angles of each polygon: ${t} have 5 or more.`], [t + 2, `Count the angles of each polygon: ${t} have 5 or more.`], [t - 2, `Count the angles of each polygon: ${t} have 5 or more.`]],
    `${t}. They are the pentagons and hexagons: 5 or 6 angles.`, { pic: many13(rnd, items.map((p) => ({ pts: p }))), shuffle: true });
}
/** All polygons of the pool by their number of sides and square corners. */
const BYNS13 = (n: number, k: number) => POLY13.filter((p) => nOf13(p) === n && sq14(p) === k);
/** "Which polygon is a pentagon with 2 square corners?" */
function twoAttr13(rnd: Rnd, level: Level, ns: number[], verb = ""): Question {
  const [n, k] = re13(() => { const n = pick(rnd, ns), k = int(rnd, 0, 4); return BYNS13(n, k).length ? [n, k] : undefined; });
  const right = turn14(pick(rnd, BYNS13(n, k)), int(rnd, 0, 7));
  const sameN = shuffled(rnd, POLY13.filter((p) => nOf13(p) === n && sq14(p) !== k)), sameK = shuffled(rnd, POLY13.filter((p) => nOf13(p) !== n && sq14(p) === k)), other = shuffled(rnd, POLY13.filter((p) => nOf13(p) !== n && sq14(p) !== k));
  const ws = [...sameN.slice(0, 2), ...sameK.slice(0, 1), ...other.slice(0, 2)].slice(0, 3).map((p) => turn14(p, int(rnd, 0, 7)));
  const say = (p: P13) => `It is ${a13(NM13[nOf13(p)])} with ${sqW13(sq14(p))}.`;
  const N = pick(rnd, NAMES), q = verb ? `${N} must draw ${a13(NM13[n])} with exactly ${sqW13(k)}. Which drawing is right?` : `Which polygon is ${a13(NM13[n])} with ${sqW13(k)}?`;
  return pickPoly13(rnd, level, q, { pts: right }, `${say(right)} A corner pushed in is not a square corner.`, ws.map((p) => [{ pts: p }, say(p)]));
}
/** "How many more sides does a hexagon have than a triangle?" */
function moreN13(rnd: Rnd, level: Level): Question {
  const [x, y] = shuffled(rnd, [3, 4, 5, 6]).slice(0, 2).sort(), [a, b] = [Math.min(x, y), Math.max(x, y)], w = pick(rnd, ["sides", "vertices", "angles"]), d = b - a, why = `${A13(NM13[b])} has ${b} ${w} and ${a13(NM13[a])} ${a}: ${b} take away ${a} is ${d}.`;
  return numQ(level, `How many more ${w} does ${a13(NM13[b])} have than ${a13(NM13[a])}?`, d, [[a + b, `That adds them; the question asks how many more. ${why}`], [b, `${b} is all of the ${NM13[b]}'s ${w}. ${why}`], [d + 1, why], [d + 2, why], [a, `${a} is the ${NM13[a]}'s ${w}. ${why}`]], `${d}. ${why}`, { shuffle: true });
}
/** "Which polygon has as many vertices as this one?" */
function sameV13(rnd: Rnd, level: Level): Question {
  const base = pick(rnd, POLY13.filter((p) => nOf13(p) >= 4)), n = nOf13(base), p = turn14(base, int(rnd, 0, 7));
  const right = turn14(pick(rnd, ofN13([n]).filter((q) => q !== base)), int(rnd, 0, 7)), ws = shuffled(rnd, [3, 4, 5, 6].filter((m) => m !== n));
  return pickPoly13(rnd, level, "Which polygon has as many vertices as this one?", { pts: right }, `It has ${n} vertices, like this one: both are ${PLN13[n]}.`, ws.slice(0, 3).map((m) => { const q = any13(rnd, [m]); return [{ pts: q }, `It has ${vW13(m)}, and this one has ${n}.`]; }), { pic: geo13({ pts: p }, 0) });
}
/** "Polygon A has ___ vertices than polygon B." */
function cmpAB13(rnd: Rnd, level: Level): Question {
  const [na, nb] = re13(() => { const a = int(rnd, 3, 6), b = int(rnd, 3, 6); return a !== b ? [a, b] : undefined; }), pa = any13(rnd, [na]), pb = any13(rnd, [nb]), d = na - nb;
  const f = (x: number) => (x > 0 ? `${x} more` : `${-x} fewer`), r = f(d), why = `Polygon A has ${na} vertices and polygon B ${nb}.`;
  const cands = [f(-d), f(d + (d > 0 ? 1 : -1)), f(d > 0 && d > 1 ? d - 1 : d < -1 ? d + 1 : -(Math.abs(d) + 1)), f(d + (d > 0 ? 2 : -2))].filter((o, i, l) => o !== r && l.indexOf(o) === i);
  return textQ(level, "Polygon A has ___ vertices than polygon B.", r, cands.map((o) => [o, `Count the vertices of each: ${why}`]), `${r}. ${why}`, { pic: many13(rnd, [{ pts: pa }, { pts: pb }], true) });
}
/** "Which polygon has 2 fewer angles than a hexagon?" */
function fewerName13(rnd: Rnd, level: Level): Question {
  const [b, r] = re13(() => { const b = int(rnd, 3, 6), r = int(rnd, 3, 6); return Math.abs(b - r) >= 1 && Math.abs(b - r) <= 2 ? [b, r] : undefined; }), k = Math.abs(b - r), w = pick(rnd, ["sides", "angles", "vertices"]);
  const sg = k === 1 ? (w === "vertices" ? "vertex" : w.slice(0, -1)) : w, dir = r > b ? "more" : "fewer";
  return textQ(level, `Which polygon has ${k} ${dir} ${sg} than ${a13(NM13[b])}?`, a13(NM13[r]), shuffled(rnd, [3, 4, 5, 6].filter((m) => m !== r)).map((m) => [a13(NM13[m]), `${A13(NM13[m])} has ${m} ${w}. ${A13(NM13[b])} has ${b}; ${k} ${dir} is ${r}.`]),
    `${a13(NM13[r])}. ${A13(NM13[b])} has ${b} ${w}; ${k} ${dir} is ${r}.`);
}
/** "Which two polygons have 9 sides in all?" */
function pairSum13(rnd: Rnd, level: Level): Question {
  const pairs: [number, number][] = [];
  for (let a = 3; a <= 6; a++) for (let b = a; b <= 6; b++) pairs.push([a, b]);
  const say = ([a, b]: [number, number]) => (a === b ? `2 ${PLN13[a]}` : `${a13(NM13[a])} and ${a13(NM13[b])}`);
  const right = pick(rnd, pairs), t = right[0] + right[1], ws = shuffled(rnd, pairs.filter((q) => q[0] + q[1] !== t));
  return textQ(level, `Which two polygons have ${t} sides in all?`, say(right), ws.map((q) => [say(q), `They have ${q[0]} and ${q[1]} sides: ${q[0] + q[1]} in all, not ${t}.`]), `${say(right)}. ${right[0]} sides and ${right[1]} sides make ${t}.`);
}
/** "How many more vertices does the polygon with the most vertices have than the one with the fewest?" */
function mostFewest13(rnd: Rnd, level: Level): Question {
  const ns = shuffled(rnd, [3, 4, 5, 6]).slice(0, 3), ps = ns.map((n) => any13(rnd, [n])), hi = Math.max(...ns), lo = Math.min(...ns), mid = ns.find((n) => n !== hi && n !== lo)!, d = hi - lo, why = `The most is ${hi} and the fewest ${lo}: ${hi} take away ${lo} is ${d}.`;
  return numQ(level, "How many more vertices does the polygon with the most vertices have than the one with the fewest?", d, [[hi, `${hi} is the most; compare it with the fewest. ${why}`], [hi - mid, `Compare with the fewest, not the middle one. ${why}`], [d + 1, why], [hi + lo, `That adds them. ${why}`], [d - 1, why]], `${d}. ${why}`, { pic: many13(rnd, ps.map((p) => ({ pts: p })), true), shuffle: true });
}
/** "Sort these polygons by their number of sides. Which two go in the same group?" */
function sameGroup13(rnd: Rnd, level: Level): Question {
  const [n, x, y] = shuffled(rnd, [3, 4, 5, 6]).slice(0, 3), items = shuffled(rnd, [n, n, x, y]).map((m) => m), ps = items.map((m) => any13(rnd, [m]));
  const pairs: [number, number][] = [[0, 1], [0, 2], [0, 3], [1, 2], [1, 3], [2, 3]], ok = pairs.find(([i, j]) => items[i] === items[j])!, say = ([i, j]: [number, number]) => `${LET13[i]} and ${LET13[j]}`;
  return textQ(level, "Sort these polygons by their number of sides. Which two go in the same group?", say(ok), shuffled(rnd, pairs.filter((q) => q !== ok)).map((q) => [say(q), `${LET13[q[0]]} has ${items[q[0]]} sides and ${LET13[q[1]]} has ${items[q[1]]}: different groups.`]),
    `${say(ok)}. Both have ${n} sides: they are ${PLN13[n]}.`, { pic: many13(rnd, ps.map((p) => ({ pts: p })), true) });
}
/** Six polygons with the counts of each number of sides. */
const six13 = (rnd: Rnd, counts: Record<number, number>) => shuffled(rnd, Object.entries(counts).flatMap(([n, k]) => some13(rnd, ofN13([Number(n)]), k)));
/** "Sort these polygons by their number of sides. How many go in the group of pentagons?" */
function groupCnt13(rnd: Rnd, level: Level): Question {
  const n = pick(rnd, [3, 4, 5, 6]), k = int(rnd, 1, 3), rest = shuffled(rnd, [3, 4, 5, 6].filter((m) => m !== n)), c: Record<number, number> = { [n]: k, [rest[0]]: 6 - k - 1, [rest[1]]: 1 };
  const ps = six13(rnd, c);
  return numQ(level, `Sort these polygons by their number of sides. How many go in the group of ${PLN13[n]}?`, k, [[k + 1, `Count only the polygons with ${n} sides: ${k}.`], [6 - k, `${6 - k} are the other polygons.`], [k - 1, `Count every polygon with ${n} sides: ${k}.`], [c[rest[0]], `${c[rest[0]]} are the ${PLN13[rest[0]]}.`], [k + 2, `Count only the polygons with ${n} sides: ${k}.`]],
    `${k}. ${k === 1 ? "One polygon has" : `${k} polygons have`} ${n} sides.`, { pic: many13(rnd, ps.map((p) => ({ pts: p }))), shuffle: true });
}
/** "Sort these polygons by their number of sides. Which group has the most polygons?" */
function mostGroup13(rnd: Rnd, level: Level): Question {
  const ns = shuffled(rnd, [3, 4, 5, 6]), cs = pick(rnd, [[3, 2, 1, 0], [3, 1, 1, 1], [2, 1, 1, 0].map((x, i) => (i === 0 ? 4 : x))]), c: Record<number, number> = {};
  ns.forEach((n, i) => (c[n] = cs[i]));
  const ps = six13(rnd, c), say = (n: number) => `${c[n]} ${c[n] === 1 ? NM13[n] : PLN13[n]}`;
  return textQ(level, "Sort these polygons by their number of sides. Which group has the most polygons?", cap(PLN13[ns[0]]), ns.slice(1).map((n) => [cap(PLN13[n]), `There ${c[n] === 1 ? "is" : "are"} ${c[n] ? say(n) : `no ${PLN13[n]}`}, and ${say(ns[0])}.`]),
    `${cap(PLN13[ns[0]])}. There are ${say(ns[0])}, more than any other group.`, { pic: many13(rnd, ps.map((p) => ({ pts: p }))) });
}
/** Sorting rules: what each polygon of a group has. */
const RULE13: Record<string, (p: P13) => boolean> = { "4 sides": (p) => nOf13(p) === 4, "A square corner": (p) => sq14(p) > 0, "Equal sides": (p) => equal14(p), "Over 4 sides": (p) => nOf13(p) > 4 };
const RULEW13: Record<string, string> = { "4 sides": "4 sides", "A square corner": "a square corner", "Equal sides": "all sides the same length", "Over 4 sides": "more than 4 sides" };
/** "The polygons in the top row follow a rule. The polygons in the bottom row do not. What is the rule?" */
function rowRule13(rnd: Rnd, level: Level): Question {
  const names = Object.keys(RULE13);
  return re13(() => {
    const r = pick(rnd, names), f = RULE13[r], top = some13(rnd, CONVEX13.filter(f), 3), bot = some13(rnd, CONVEX13.filter((p) => !f(p)), 3);
    if (top.length < 3) return undefined;
    if (names.some((o) => o !== r && top.every(RULE13[o]) && !bot.some(RULE13[o]))) return undefined;
    const fails = (o: string) => { const t = top.find((p) => !RULE13[o](p)); return t ? `Not every polygon in the top row has ${RULEW13[o]}.` : `A polygon in the bottom row has ${RULEW13[o]} too.`; };
    return textQ(level, "The polygons in the top row follow a rule. The polygons in the bottom row do not. What is the rule?", r, names.filter((o) => o !== r).map((o) => [o, fails(o)]),
      `${r}. Every polygon in the top row has ${RULEW13[r]}, and none in the bottom row has.`, { pic: many13(rnd, [...top, ...bot].map((p) => ({ pts: p }))) });
  });
}
/** Two rings: "How many polygons have 4 sides but not a square corner?" */
const VPAIR13: [string, string][] = [["4 sides", "a square corner"], ["over 4 sides", "a square corner"], ["4 sides", "equal sides"]];
const VHAS13: Record<string, (p: P13) => boolean> = { "4 sides": (p) => nOf13(p) === 4, "a square corner": (p) => sq14(p) > 0, "equal sides": equal14, "over 4 sides": (p) => nOf13(p) > 4 };
function venn13(rnd: Rnd, level: Level, side: "L" | "R"): Question {
  const [ln, rn, items] = re13(() => {
    const [ln, rn] = pick(rnd, VPAIR13), cnt: Record<string, number> = { L: int(rnd, 1, 3), B: int(rnd, 1, 2), R: int(rnd, 1, 3), O: int(rnd, 0, 2) }, items: VennItem[] = [];
    for (const w of ["L", "B", "R", "O"] as const) {
      const inL = w === "L" || w === "B", inR = w === "R" || w === "B", pool = CONVEX13.filter((p) => VHAS13[ln](p) === inL && VHAS13[rn](p) === inR);
      for (const p of some13(rnd, pool, Math.min(cnt[w], pool.length))) { const c = int(rnd, 0, 5); items.push({ shape: { pts: p, c }, c, where: w }); }
    }
    return items.some((x) => x.where === side) && items.some((x) => x.where === "B") ? ([ln, rn, items] as [string, string, VennItem[]]) : undefined;
  });
  const c = (w: string) => items.filter((x) => x.where === w).length, [A, B] = side === "L" ? [ln, rn] : [rn, ln], me = c(side), both = c("B"), other = c(side === "L" ? "R" : "L");
  const say = (x: string) => (x === "over 4 sides" ? "more than 4 sides" : x);
  return numQ(level, `How many polygons have ${say(A)} but not ${say(B)}?`, me, [[me + both, `The polygons where the rings cross have ${say(B)} too: leave them out.`], [both, `${both} ${both === 1 ? "is" : "are"} where the rings cross: those have both.`], [other, `${other} ${other === 1 ? "is" : "are"} in the other ring only.`], [me + 1, `Count only the part of the "${A}" ring outside the other ring.`], [me + 2, `Count only the part of the "${A}" ring outside the other ring.`], [me + 3, `Count only the part of the "${A}" ring outside the other ring.`]],
    `${me}. They are in the "${A}" ring, outside the "${B}" ring.`, { pic: { kind: "venn2", left: ln, right: rn, items }, shuffle: true });
}
/** "How many angles of this polygon are NOT square corners?" */
function notSq13(rnd: Rnd, level: Level): Question {
  const p = turn14(pick(rnd, POLY13.filter((q) => nOf13(q) >= 4 && sq14(q) >= 1 && nOf13(q) - sq14(q) >= 1)), int(rnd, 0, 7)), n = nOf13(p), k = sq14(p), r = n - k, why = `It has ${n} angles; ${k} ${k === 1 ? "is a square corner" : "are square corners"}: ${n} take away ${k} is ${r}.`;
  return numQ(level, "How many angles of this polygon are NOT square corners?", r, [[k, `${k} counts the square corners. ${why}`], [n, `${n} counts every angle. ${why}`], [r + 1, why], [r - 1, why], [r + 2, why]], `${r}. ${why}`, { pic: geo13({ pts: p }, int(rnd, 0, 5)), shuffle: true });
}
/** "How many square corners do 3 rectangles have in all?" */
function rectSq13(rnd: Rnd, level: Level): Question {
  const k = int(rnd, 2, 4), w = pick(rnd, ["rectangles", "squares", "windows", "sheets of paper"]), t = 4 * k, why = `Each one has 4 square corners: count by 4s, ${Array.from({ length: k }, (_, i) => 4 * (i + 1)).join(", ")}.`;
  return numQ(level, `How many square corners do ${k} ${w} have in all?`, t, [[k + 4, `Do not add ${k} and 4. ${why}`], [4, `4 is for one of them. ${why}`], [t - 4, `One was missed. ${why}`], [t + 4, why]], `${t}. ${why}`, { shuffle: true });
}
/** "How many more square corners does polygon A have than polygon B?" */
function sqMore13(rnd: Rnd, level: Level): Question {
  const [pa, pb] = re13(() => { const a = pick(rnd, POLY13), b = pick(rnd, POLY13); return sq14(a) > sq14(b) && sq14(a) - sq14(b) <= 4 ? [a, b] : undefined; }).map((p) => turn14(p, int(rnd, 0, 7)));
  const a = sq14(pa), b = sq14(pb), d = a - b, why = `Polygon A has ${sqW13(a)} and polygon B ${sqW13(b)}.`;
  return numQ(level, "How many more square corners does polygon A have than polygon B?", d, [[a, `${a} is all of A's. ${why}`], [a + b, `That adds them. ${why}`], [d + 1, why], [d + 2, why], [b, `${b} is B's. ${why}`], [d + 3, why], [d - 1, why]], `${d}. ${why} A corner pushed in is not a square corner.`, { pic: many13(rnd, [{ pts: pa }, { pts: pb }], true), shuffle: true });
}
/** "Mei says every quadrilateral has 4 square corners. Which polygon shows that Mei is wrong?" */
function meiWrong13(rnd: Rnd, level: Level): Question {
  const N = pick(rnd, NAMES), right = any13(rnd, [4], ofN13([4]).filter((p) => sq14(p) < 4)), sq = any13(rnd, [4], ofN13([4]).filter((p) => sq14(p) === 4 && equal14(p))), rc = any13(rnd, [4], ofN13([4]).filter((p) => sq14(p) === 4 && !equal14(p)));
  const tri = any13(rnd, [3], ofN13([3]).filter((p) => sq14(p) === 1));
  return pickPoly13(rnd, level, `${N} says every quadrilateral has 4 square corners. Which polygon shows that ${N} is wrong?`, { pts: right }, `It has 4 sides, so it is a quadrilateral, and it has ${sqW13(sq14(right))}.`,
    [[{ pts: sq }, `It is a square: 4 square corners, as ${N} says.`], [{ pts: rc }, `It is a rectangle: 4 square corners, as ${N} says.`], [{ pts: tri }, "It has 3 sides: it is a triangle, not a quadrilateral."]]);
}
/** "How many square corners do these 4 polygons have in all?" */
function sqAll13(rnd: Rnd, level: Level): Question {
  const ps = re13(() => { const l = some13(rnd, POLY13.filter((p) => sq14(p) > 0), 4); return l.some((p) => !convex14(p)) || rnd() < 0.4 ? l : undefined; }), k = ps.map(sq14), t = sum13(k);
  const inward = ps.reduce((s, p) => s + turns14(p).filter(([u, v]) => u[0] * v[0] + u[1] * v[1] === 0).length - sq14(p), 0), why = `${k.join(", ")}: ${t} in all.`;
  const cands: [number, string][] = [...(inward ? [[t + inward, `A corner pushed in is not a square corner. ${why}`] as [number, string]] : []), [t + 1, `Count each square corner once: ${why}`], [t - 1, `A square corner was missed: ${why}`], [t - k[3], `Add the square corners of all 4 polygons: ${why}`], [t + 2, why]];
  return numQ(level, "How many square corners do these 4 polygons have in all?", t, cands, `${t}. ${why} A corner pushed in does not count.`, { pic: { ...many13(rnd, ps.map((p) => ({ pts: p }))), grid: true, two: true } as CountPic, shuffle: true });
}
/** "How many angles does this polygon have, and how many of them are square corners?" ("6 and 4"). */
function angSplit13(rnd: Rnd, level: Level): Question {
  const p = turn14(pick(rnd, POLY13.filter((q) => nOf13(q) >= 5 && sq14(q) >= 1)), int(rnd, 0, 7)), n = nOf13(p), k = sq14(p), r = `${n} and ${k}`, why = `It has ${n} angles, and ${k === 1 ? "1 is a square corner" : `${k} are square corners`}.${convex14(p) ? "" : " A corner pushed in is an angle, but not a square corner."}`;
  const cands = [`${n} and ${k + 1}`, `${n - 1} and ${k}`, `${n + 1} and ${k}`, `${n} and ${n}`, `${k} and ${n}`].filter((o, i, l) => o !== r && l.indexOf(o) === i);
  return textQ(level, "How many angles does this polygon have, and how many of them are square corners?", r, cands.map((o) => [o, `Count again: ${why}`]), `${r}. ${why}`, { pic: geo13({ pts: p }, int(rnd, 0, 5)) });
}

// ---- 13-3: drawing polygons, equal sides ----
/** "Ana is drawing a hexagon on dot paper. How many more sides must Ana draw?" (the sides drawn so far). */
function moreSides13(rnd: Rnd, level: Level, ns: number[]): Question {
  const n = pick(rnd, ns), c = corners14(any13(rnd, [n], CONVEX13)), k = int(rnd, 2, n - 2), N = pick(rnd, NAMES), r = n - k, why = `${A13(NM13[n])} has ${n} sides; ${k} are drawn: ${n} take away ${k} is ${r}.`;
  return numQ(level, `${N} is drawing ${a13(NM13[n])} on dot paper. How many more sides must ${N} draw?`, r, [[k, `${k} counts the sides already drawn. ${why}`], [n, `${n} is every side of ${a13(NM13[n])}. ${why}`], [r + 1, why], [r - 1, why], [r + 2, why]], `${r}. ${why}`, { pic: geo13({ pts: c.slice(0, k + 1), open: true }, int(rnd, 0, 5)), shuffle: true });
}
/** "Lea draws a polygon with 1 more angle than a quadrilateral. Which drawing is it?" */
function moreAngle13(rnd: Rnd, level: Level): Question {
  const [b, r] = re13(() => { const b = int(rnd, 3, 6), r = int(rnd, 3, 6); return b !== r && Math.abs(b - r) <= 2 ? [b, r] : undefined; }), k = Math.abs(r - b), N = pick(rnd, NAMES), dir = r > b ? "more" : "fewer";
  const right = any13(rnd, [r]), ws = [3, 4, 5, 6].filter((m) => m !== r).map((m) => any13(rnd, [m]));
  return pickPoly13(rnd, level, `${N} draws a polygon with ${k} ${dir} ${k === 1 ? "angle" : "angles"} than ${a13(NM13[b])}. Which drawing is it?`, { pts: right }, `${A13(NM13[b])} has ${b} angles; ${k} ${dir} is ${r}: this polygon has ${r} angles.`, ws.map((p) => [{ pts: p }, `It has ${nOf13(p)} angles, not ${r}.`]));
}
/** "How many straight lines does Sam draw to make 2 hexagons and a triangle?" */
function lines13(rnd: Rnd, level: Level): Question {
  const [x, y] = shuffled(rnd, [3, 4, 5, 6]).slice(0, 2), k = int(rnd, 2, 3), t = k * x + y, N = pick(rnd, NAMES), why = `${k} ${PLN13[x]} need ${k * x} lines and ${a13(NM13[y])} ${y}: ${t} in all.`;
  return numQ(level, `How many straight lines does ${N} draw to make ${k} ${PLN13[x]} and ${a13(NM13[y])}?`, t, [[x + y, `There are ${k} ${PLN13[x]}, each with ${x} sides. ${why}`], [k * x, `The ${NM13[y]} needs lines too. ${why}`], [t + 1, why], [t - 1, why], [k + x + y, `Each polygon needs one line for each side. ${why}`]], `${t}. ${why}`, { shuffle: true });
}
/** "Tao joins the two ends with one straight line. What polygon does Tao make?" (an open shape, one side missing). */
function close13(rnd: Rnd, level: Level): Question {
  const n = pick(rnd, [4, 5, 6]), c = corners14(any13(rnd, [n])), N = pick(rnd, NAMES), r = a13(NM13[n]), why = `${n - 1} lines are drawn, and the new line makes ${n}: ${n} sides make ${r}.`;
  return textQ(level, `${N} joins the two ends with one straight line. What polygon does ${N} make?`, r, shuffled(rnd, [3, 4, 5, 6].filter((m) => m !== n)).map((m) => [a13(NM13[m]), m === n - 1 ? `The new line is a side too. ${why}` : `Count the lines, then add the new one. ${why}`]), `${r}. ${why}`, { pic: geo13({ pts: c, open: true }, int(rnd, 0, 5)) });
}
/** Polygons with sides along the dots: rectangles and L-shaped hexagons (sides in whole units). */
function grid13(rnd: Rnd, rect: boolean): P13 {
  if (rect) { const [w, h] = re13(() => { const w = int(rnd, 2, 5), h = int(rnd, 1, 4); return w !== h ? [w, h] : undefined; }); return turn14(rect13(w, h), int(rnd, 0, 7)); }
  const a = int(rnd, 1, 3), c = int(rnd, a + 1, 4), b = int(rnd, 1, 3), d = int(rnd, b + 1, 4);
  return turn14(ell13(a, b, c, d), int(rnd, 0, 7));
}
/** "How many sides of this polygon are 2 units long?" */
function cntLen13(rnd: Rnd, level: Level, rect: boolean): Question {
  const p = grid13(rnd, rect), L = lenOf13(p), u = pick(rnd, L), k = L.filter((x) => x === u).length, n = L.length, other = L.filter((x) => x !== u).length;
  const why = `Count the spaces between the dots along each side: ${L.join(", ")}. ${k === 1 ? "One side is" : `${k} sides are`} ${u} ${u === 1 ? "unit" : "units"} long.`;
  return numQ(level, `How many sides of this polygon are ${u} ${u === 1 ? "unit" : "units"} long?`, k, [[k + 1, why], [n, `Not every side is ${u} long. ${why}`], [k - 1, why], [other, `${other} ${other === 1 ? "side is" : "sides are"} NOT ${u} long. ${why}`], [k + 2, why]], `${k}. ${why}`, { pic: geo13({ pts: p }, int(rnd, 0, 5)), shuffle: true });
}
/** "Which polygon has all its sides the same length?" */
function eqPick13(rnd: Rnd, level: Level): Question {
  const right = turn14(pick(rnd, POLY13.filter(equal14)), int(rnd, 0, 7)), ws = some13(rnd, POLY13.filter((p) => !equal14(p) && nOf13(p) >= 4), 3);
  return pickPoly13(rnd, level, "Which polygon has all its sides the same length?", { pts: right }, `All its ${nOf13(right)} sides are equal: each one goes across the same number of dots.`, ws.map((p) => [{ pts: p }, `Its sides are not all the same length: ${sq14(p) === 4 ? "2 are long and 2 are short." : "compare them across the dots."}`]));
}
/** "A hexagon has 6 equal sides. Each side is 4 inches long. How many inches long are all its sides together?" */
function eqSum13(rnd: Rnd, level: Level, ns: number[], ss: [number, number]): Question {
  const n = pick(rnd, ns), s = int(rnd, ...ss), t = n * s, w = n === 4 && rnd() < 0.5 ? "square" : NM13[n], why = `${n} sides, ${s} inches each: count by ${s}s, ${Array.from({ length: n }, (_, i) => s * (i + 1)).join(", ")}.`;
  return numQ(level, `${A13(w)} has ${n} equal sides. Each side is ${s} inches long. How many inches long are all its sides together?`, t, [[n + s, `Do not add ${n} and ${s}. ${why}`], [t - s, `One side was missed. ${why}`], [t + s, `There are ${n} sides, not ${n + 1}. ${why}`], [s, `${s} is one side. ${why}`]], `${t}. ${why}`, { shuffle: true });
}
/** "How many units long are all the sides of this rectangle together?" */
function rectAround13(rnd: Rnd, level: Level): Question {
  const p = grid13(rnd, true), [a, b] = [...new Set(lenOf13(p))].sort((x, y) => x - y), t = 2 * a + 2 * b, why = `A rectangle's opposite sides are equal: ${b}, ${a}, ${b} and ${a}, so ${b + a}, ${2 * b + a}, ${t}.`;
  return numQ(level, "How many units long are all the sides of this rectangle together?", t, [[a + b, `A rectangle has 4 sides, not 2. ${why}`], [4 * b, `Its sides are not all ${b} long. ${why}`], [t + 2, why], [t - 2, why], [4 * a, `Its sides are not all ${a} long. ${why}`]], `${t}. ${why}`, { pic: geo13({ pts: p }, int(rnd, 0, 5)), shuffle: true });
}
/** "A pentagon has 5 equal sides. All its sides together are 20 inches long. How long is each side?" */
function oneSide13(rnd: Rnd, level: Level): Question {
  const n = pick(rnd, [3, 4, 5, 6]), s = int(rnd, 2, 6), t = n * s, why = `Count by ${s}s, once for each of the ${n} sides: ${Array.from({ length: n }, (_, i) => s * (i + 1)).join(", ")}. Each side is ${s} inches.`;
  return numQ(level, `${A13(NM13[n])} has ${n} equal sides. All its sides together are ${t} inches long. How many inches long is each side?`, s, [[t - n, `Do not take ${n} away from ${t}. ${why}`], [n, `${n} is the number of sides. ${why}`], [s + 1, `${n} sides of ${s + 1} inches make ${n * (s + 1)}, not ${t}. ${why}`], [s - 1, `${n} sides of ${s - 1} inches make ${n * (s - 1)}, not ${t}. ${why}`], [s + 2, `${n} sides of ${s + 2} inches make ${n * (s + 2)}, not ${t}. ${why}`], [t, `${t} inches is all the sides together. ${why}`]], `${s}. ${why}`, { shuffle: true });
}
/** "Every side of a square and of a triangle is 4 inches long. How many inches are all their sides together?" */
function twoEq13(rnd: Rnd, level: Level): Question {
  const [x, y] = shuffled(rnd, [3, 4, 5, 6]).slice(0, 2), s = int(rnd, 2, 5), t = (x + y) * s, why = `${A13(NM13[x])} has ${x} sides and ${a13(NM13[y])} ${y}: ${x + y} sides of ${s} inches, ${t} inches.`;
  return numQ(level, `Every side of ${a13(NM13[x])} and of ${a13(NM13[y])} is ${s} inches long. How many inches are all their sides together?`, t, [[x * s, `The ${NM13[y]}'s sides count too. ${why}`], [x + y + s, `Each side is ${s} inches: count by ${s}s. ${why}`], [t - s, `A side was missed. ${why}`], [t + s, why]], `${t}. ${why}`, { shuffle: true });
}

// ---- 13-4: cubes and other solid shapes ----
type Sol13 = SolidKind;
const SN13 = (s: Sol13) => SNAME14[s];
/** Flat faces, vertices, edges (Grade 1's table: a cone's point and a cylinder's rims are not counted). */
const F13 = (s: Sol13) => VEF14[s][0], V13 = (s: Sol13) => VEF14[s][1], E13 = (s: Sol13) => VEF14[s][2];
/** "Which is true about every face of a cube?" */
function cubeFace13(rnd: Rnd, level: Level): Question {
  const q = pick(rnd, ["Which is true about every face of a cube?", "Which is true about every face of a number cube?"]);
  return textQ(level, q, "It is a square.", shuffled(rnd, [["It is a long rectangle.", "A cube's edges are all the same length, so every face is a square."], ["It is a triangle.", "A pyramid has triangle faces; a cube has none."], ["It is a circle.", "A cylinder has circle faces; a cube has none."]]),
    "It is a square. A cube has 6 faces, all squares of the same size.");
}
/** "What makes a cube different from other rectangular prisms?" */
function cubeOnly13(rnd: Rnd, level: Level): Question {
  return textQ(level, "What makes a cube different from other rectangular prisms?", "All its faces are squares.", shuffled(rnd, [["It has 8 vertices in all.", "Every rectangular prism has 8 vertices: a cereal box too."], ["It has 12 edges in all.", "Every rectangular prism has 12 edges: a cereal box too."], ["It has 6 flat faces in all.", "Every rectangular prism has 6 faces: a cereal box too."]]),
    "All its faces are squares. A cube is a rectangular prism whose 6 faces are all squares.");
}
/** "Which shape of small cubes is a cube?" ("2 long, 2 wide, 2 tall"). */
function isCube13(rnd: Rnd, level: Level): Question {
  const k = int(rnd, 2, 3), say = ([a, b, c]: number[]) => `${a} long, ${b} wide, ${c} tall`, r = say([k, k, k]);
  const ws = shuffled(rnd, [[k, k, k + 1], [k, k + 1, k], [k + 1, k, k], [k, k, k - 1], [k, k - 1, k]]).map((d) => [say(d), `It is not as long as it is wide and tall: a rectangular prism, but not a cube.`]);
  return textQ(level, "Which shape of small cubes is a cube?", r, ws, `${r}. A cube is as long as it is wide and as tall.`);
}
const cells13 = (x: number, y: number, z: number) => { const l: [number, number, number][] = []; for (let k = 0; k < z; k++) for (let j = 0; j < y; j++) for (let i = 0; i < x; i++) l.push([i, j, k]); return l; };
/** "Kai wants a big cube 3 small cubes long, 3 wide and 3 tall. The bottom layers are full. How many more small cubes does Kai need?" */
function needCube13(rnd: Rnd, level: Level, k: 2 | 3): Question {
  const layer = k * k, m = int(rnd, 1, layer - 2), top = shuffled(rnd, cells13(k, k, 1)).slice(0, m).map(([x, y]) => [x, y, k - 1] as [number, number, number]);
  const cells = [...cells13(k, k, k - 1), ...top], have = cells.length, all = k * layer, r = all - have, N = pick(rnd, NAMES), why = `A big cube ${k} long, ${k} wide and ${k} tall has ${k} layers of ${layer}: ${all} small cubes. ${have} are there: ${all} take away ${have} is ${r}.`;
  return numQ(level, `${N} wants a big cube ${k} small cubes long, ${k} wide and ${k} tall. The bottom ${k === 2 ? "layer is" : "layers are"} full. How many more small cubes does ${N} need?`, r, [[have, `${have} cubes are there already. ${why}`], [m, `${m} counts the cubes on top. ${why}`], [layer, `${layer} is a whole layer. ${why}`], [r + 1, why], [r - 1, why]],
    `${r}. ${why}`, { pic: { kind: "build", cells }, shuffle: true });
}
/** "This big cube is 3 small cubes long, 3 wide and 3 tall. How many small cubes is it made of?" */
function cube27_13(_rnd: Rnd, level: Level): Question {
  const why = "3 layers of 3 rows of 3: 9 in each layer, 9, 18, 27. Some are hidden inside and at the back.";
  return numQ(level, "This big cube is 3 small cubes long, 3 wide and 3 tall. How many small cubes is it made of?", 27, [[19, `19 counts only the cubes you can see. ${why}`], [9, `9 is one layer. ${why}`], [18, `18 is 2 layers. ${why}`], [26, why]], `27. ${why}`, { pic: { kind: "build", cells: cells13(3, 3, 3) }, shuffle: true });
}
/** "How many edges do 3 cubes have in all?" */
function kTimes13(rnd: Rnd, level: Level, ss: Sol13[]): Question {
  const s = pick(rnd, ss), [w, v] = pick(rnd, [["faces", F13(s)], ["vertices", V13(s)], ["edges", E13(s)]] as [string, number][]), k = int(rnd, 2, 3), t = k * v, why = `${A13(SN13(s))} has ${v} ${w}: ${Array.from({ length: k }, () => v).join(" and ")} make ${t}.`;
  return numQ(level, `How many ${w} do ${k} ${SN13(s)}s have in all?`, t, [[v, `${v} is for one ${SN13(s)}. ${why}`], [k + v, `Do not add ${k} and ${v}. ${why}`], [t - v, `One ${SN13(s)} was missed. ${why}`], [t + v, why]], `${t}. ${why}`, { shuffle: true });
}
/** Riddles from the numbers: what a solid shape has. */
const sing13 = (w: string) => (w === "vertices" ? "vertex" : w.replace(/s$/, ""));
type Att13 = { t: string; ok: (s: Sol13) => boolean };
const NUMA13 = (w: "flat faces" | "vertices" | "edges", n: number): Att13 => ({ t: n ? `${n} ${n === 1 ? sing13(w) : w}` : `no ${w}`, ok: (s) => (w === "flat faces" ? F13(s) : w === "vertices" ? V13(s) : E13(s)) === n });
const SQA13: Att13 = { t: "only square faces", ok: (s) => s === "cube" }, NSQA13: Att13 = { t: "faces that are not all squares", ok: (s) => s === "box" || s === "pyramid" }, CURV13: Att13 = { t: "a curved surface", ok: (s) => s === "sphere" || s === "cylinder" || s === "cone" };
const RID13: Record<string, Att13[][]> = {
  easy: [[NUMA13("flat faces", 5), NUMA13("vertices", 5)], [NUMA13("flat faces", 2), CURV13], [NUMA13("flat faces", 0), CURV13], [NUMA13("flat faces", 1), CURV13], [NUMA13("edges", 8)]],
  medium: [[NUMA13("flat faces", 6), SQA13], [NUMA13("vertices", 8), SQA13], [NUMA13("flat faces", 6), NSQA13], [NUMA13("vertices", 8), NUMA13("edges", 12), NSQA13], [NUMA13("edges", 12), SQA13]],
};
const SOLS13: Sol13[] = ["cube", "box", "pyramid", "cylinder", "cone", "sphere"];
/** "Which solid shape has 5 flat faces and 5 vertices?" */
function riddle13(rnd: Rnd, level: "easy" | "medium"): Question {
  const at = pick(rnd, RID13[level]), s = SOLS13.find((x) => at.every((a) => a.ok(x)))!, t = at.map((a) => a.t).join(" and ");
  const desc = (x: Sol13) => `${A13(SN13(x))} has ${F13(x) ? `${F13(x)} flat ${F13(x) === 1 ? "face" : "faces"}` : "no flat faces"}${V13(x) ? `, ${V13(x)} vertices and ${E13(x)} edges` : ""}${x === "cube" ? ", all squares" : x === "box" ? ", not all squares" : x === "pyramid" ? ": 1 square and 4 triangles" : ""}.`;
  return textQ(level, `Which solid shape has ${t}?`, a13(SN13(s)), shuffled(rnd, SOLS13.filter((x) => x !== s)).map((x) => [a13(SN13(x)), desc(x)]), `${a13(SN13(s))}. ${desc(s)}`);
}
/** "What is the name of this solid shape?" (a cube or another rectangular prism: the faces tell). */
function namePic13(rnd: Rnd, level: Level): Question {
  const s = pick(rnd, ["cube", "box"] as Sol13[]), o: Sol13 = s === "cube" ? "box" : "cube", r = a13(SN13(s));
  const why = s === "cube" ? "Its faces are all squares: a cube." : "Its faces are not all squares: some are long rectangles. It is a rectangular prism, not a cube.";
  return textQ(level, "What is the name of this solid shape?", r, shuffled(rnd, [[a13(SN13(o)), why], [a13(SN13("pyramid")), "A pyramid has triangle faces that meet at a point."], [a13(SN13("cylinder")), "A cylinder has 2 circle faces and a curved surface."]]), `${r}. ${why}`, { pic: { kind: "solid", s, c: int(rnd, 0, 5) } });
}
/** "Which two solid shapes both have 8 vertices?" */
function twoSolids13(rnd: Rnd, level: Level): Question {
  const [t, a, b] = pick(rnd, [["8 vertices", "cube", "box"], ["12 edges", "cube", "box"], ["6 flat faces", "cube", "box"], ["a curved surface and flat faces", "cylinder", "cone"]] as [string, Sol13, Sol13][]);
  const say = (x: Sol13, y: Sol13) => `${a13(SN13(x))} and ${a13(SN13(y))}`, pairs: [Sol13, Sol13][] = [];
  for (let i = 0; i < SOLS13.length; i++) for (let j = i + 1; j < SOLS13.length; j++) pairs.push([SOLS13[i], SOLS13[j]]);
  const has = (x: Sol13) => (t === "8 vertices" ? V13(x) === 8 : t === "12 edges" ? E13(x) === 12 : t === "6 flat faces" ? F13(x) === 6 : CURV13.ok(x) && F13(x) > 0);
  const ws = shuffled(rnd, pairs.filter(([x, y]) => !(has(x) && has(y)))).map(([x, y]) => [say(x, y), `${cap(a13(SN13(has(x) ? y : x)))} does not have ${t}.`]);
  return textQ(level, `Which two solid shapes both have ${t}?`, say(a, b), ws, `${say(a, b)}. Both have ${t}.`);
}
/** "Which solid shape has 4 fewer edges than a cube?" (the answer is the only solid with that number). */
function relSolid13(rnd: Rnd, level: Level): Question {
  const W: ["flat faces" | "vertices" | "edges", (s: Sol13) => number][] = [["flat faces", F13], ["vertices", V13], ["edges", E13]];
  return re13(() => {
    const [w, f] = pick(rnd, W), t = pick(rnd, SOLS13), ref = pick(rnd, SOLS13);
    const d = f(t) - f(ref);
    if (d === 0 || f(ref) === 0 || SOLS13.filter((x) => f(x) === f(t)).length !== 1 || Math.abs(d) > 6) return undefined;
    const k = Math.abs(d), dir = d > 0 ? "more" : "fewer", sg = k === 1 ? sing13(w) : w;
    const desc = (x: Sol13) => `${A13(SN13(x))} has ${f(x) || "no"} ${f(x) === 1 ? sing13(w) : w}.`;
    return textQ(level, `Which solid shape has ${k} ${dir} ${sg} than ${a13(SN13(ref))}?`, a13(SN13(t)), shuffled(rnd, SOLS13.filter((x) => x !== t)).map((x) => [a13(SN13(x)), `${desc(x)} ${A13(SN13(ref))} has ${f(ref)}, and ${k} ${dir} is ${f(t)}.`]),
      `${a13(SN13(t))}. ${A13(SN13(ref))} has ${f(ref)} ${f(ref) === 1 ? sing13(w) : w}; ${k} ${dir} is ${f(t)}, and only ${a13(SN13(t))} has ${f(t)}.`);
  });
}
/** "How many edges meet at each vertex of a cube?" */
function meet13(rnd: Rnd, level: Level): Question {
  const [q, n, why] = pick(rnd, [["How many edges meet at each vertex of a cube?", 3, "At each corner of a cube, 3 edges meet: one going across, one going back and one going up."],
    ["How many edges meet at the top vertex of a pyramid?", 4, "The 4 triangle faces meet at the top: 4 edges go up to it, one from each corner of the square."],
    ["How many faces meet at each edge of a cube?", 2, "An edge is where 2 faces meet."], ["How many faces meet at each vertex of a cube?", 3, "At each corner of a cube, 3 square faces meet."]] as [string, number, string][]);
  return numQ(level, q, n, [[n + 1, why], [n - 1, why], [n + 2, why], [8, why]], `${n}. ${why}`, { shuffle: true });
}
/** "A cube and a pyramid: which has more edges, and how many more?" ("Cube, 4 more"). */
function cmpSolid13(rnd: Rnd, level: Level): Question {
  const s = pick(rnd, ["cube", "box"] as Sol13[]), [w, f] = pick(rnd, [["edges", E13], ["vertices", V13], ["flat faces", F13]] as [string, (s: Sol13) => number][]), d = f(s) - f("pyramid"), big = s === "cube" ? "Cube" : "Prism", r = `${big}, ${d} more`;
  const why = `${A13(SN13(s))} has ${f(s)} ${w} and a pyramid ${f("pyramid")}: ${d} more.`, [x, y] = shuffled(rnd, [a13(SN13(s)), "a pyramid"]);
  return textQ(level, `${cap(x)} and ${y}: which has more ${w}, and how many more?`, r, shuffled(rnd, [[`Pyramid, ${d} more`, why], [`${big}, ${d + 1} more`, why], ["The same", why], [`${big}, ${f(s)} more`, `${f(s)} is all of its ${w}. ${why}`]]), `${r}. ${why}`);
}
/** "How many vertices, edges and faces does this solid shape have in all?" */
function vefAll13(rnd: Rnd, level: Level): Question {
  const s = pick(rnd, ["cube", "box", "pyramid"] as Sol13[]), t = F13(s) + V13(s) + E13(s), why = `${V13(s)} vertices, ${E13(s)} edges and ${F13(s)} faces, some at the back: ${t}.`;
  return numQ(level, "How many vertices, edges and faces does this solid shape have in all?", t, [[F13(s) + V13(s), `The edges count too. ${why}`], [V13(s) + E13(s), `The faces count too. ${why}`], [t + 1, why], [t - 1, why]], `${t}. ${why}`, { pic: { kind: "solid", s, c: int(rnd, 0, 5) }, shuffle: true });
}
/** "How many vertices do 2 cubes and a pyramid have in all?" */
function mixSum13(rnd: Rnd, level: Level): Question {
  const s = pick(rnd, ["cube", "box"] as Sol13[]), [w, f] = pick(rnd, [["edges", E13], ["vertices", V13], ["faces", F13]] as [string, (s: Sol13) => number][]), k = int(rnd, 2, 3), t = k * f(s) + f("pyramid");
  const why = `${k} ${SN13(s)}s have ${k * f(s)} ${w} and a pyramid ${f("pyramid")}: ${t}.`;
  return numQ(level, `How many ${w} do ${k} ${SN13(s)}s and a pyramid have in all?`, t, [[f(s) + f("pyramid"), `There are ${k} ${SN13(s)}s. ${why}`], [k * f(s), `The pyramid counts too. ${why}`], [t + 1, why], [t - 1, why], [t + f(s), why]], `${t}. ${why}`, { shuffle: true });
}
/** "How many more edges than vertices do 3 cubes have?" */
function diffAll13(rnd: Rnd, level: Level): Question {
  const [s, a, b] = pick(rnd, [["cube", "edges", "vertices"], ["cube", "edges", "faces"], ["cube", "vertices", "faces"], ["box", "edges", "vertices"], ["pyramid", "edges", "vertices"], ["pyramid", "edges", "faces"]] as [Sol13, string, string][]);
  const g = (w: string) => (w === "edges" ? E13(s) : w === "vertices" ? V13(s) : F13(s)), k = int(rnd, 2, 4), d = g(a) - g(b), t = k * d, why = `One ${SN13(s)} has ${g(a)} ${a} and ${g(b)} ${b}: ${d} more. ${k} ${SN13(s)}s: ${Array.from({ length: k }, () => d).join(" and ")} make ${t}.`;
  return numQ(level, `How many more ${a} than ${b} do ${k} ${SN13(s)}s have?`, t, [[d, `${d} is for one ${SN13(s)}. ${why}`], [k * g(a), `${k * g(a)} is all the ${a}. ${why}`], [t + k, why], [t - k, why], [t + 1, why]], `${t}. ${why}`, { shuffle: true });
}
/** Faces by kind: how many squares, triangles and circles each solid has (a rectangular prism: rectangles). */
const FK13: Partial<Record<Sol13, Record<string, number>>> = { cube: { squares: 6, triangles: 0, circles: 0 }, pyramid: { squares: 1, triangles: 4, circles: 0 }, cylinder: { squares: 0, triangles: 0, circles: 2 }, cone: { squares: 0, triangles: 0, circles: 1 } };
/** "How many triangle faces do 2 pyramids have in all?" */
function faceCnt13(rnd: Rnd, level: Level): Question {
  const [s, w] = pick(rnd, [["pyramid", "triangles"], ["cube", "squares"], ["cylinder", "circles"], ["pyramid", "squares"]] as [Sol13, string][]), n = FK13[s]![w], k = int(rnd, 2, 3), t = k * n, sg = w.replace(/s$/, "");
  const why = `${A13(SN13(s))} has ${n} ${n === 1 ? sg : w} as faces: ${Array.from({ length: k }, () => n).join(" and ")} make ${t}.`;
  return numQ(level, `How many ${sg} faces do ${k} ${SN13(s)}s have in all?`, t, [[n, `${n} is for one ${SN13(s)}. ${why}`], [k, `${k} counts the ${SN13(s)}s. ${why}`], [t + 1, why], [t - 1, why], [k * F13(s), `Count only the ${sg} faces. ${why}`]], `${t}. ${why}`, { shuffle: true });
}
/** "Which flat shape is a face of this solid shape?" */
function faceOfPic13(rnd: Rnd, level: Level): Question {
  const s = pick(rnd, ["cube", "pyramid", "cylinder", "cone"] as Sol13[]), r = s === "cube" ? "a square" : s === "pyramid" ? "a triangle" : "a circle", has = s === "pyramid" ? ["a square", "a triangle"] : [r];
  const ws = shuffled(rnd, ["a square", "a triangle", "a circle", "a hexagon", "a pentagon"].filter((x) => !has.includes(x))).map((x) => [x, `${A13(SN13(s))} has no face that is ${x}: its faces are ${s === "pyramid" ? "a square and 4 triangles" : s === "cube" ? "6 squares" : s === "cylinder" ? "2 circles" : "1 circle"}.`]);
  return textQ(level, "Which flat shape is a face of this solid shape?", r, ws, `${r}. Its faces are ${s === "pyramid" ? "a square and 4 triangles" : s === "cube" ? "6 squares" : s === "cylinder" ? "2 circles" : "1 circle, with a curved surface"}.`, { pic: { kind: "solid", s, c: int(rnd, 0, 5) } });
}
/** "Mei traces every face of a cube and a pyramid. How many squares does Mei draw?" */
function traceMix13(rnd: Rnd, level: Level): Question {
  const [a, b, w] = pick(rnd, [["cube", "pyramid", "squares"], ["pyramid", "pyramid", "triangles"], ["cylinder", "cone", "circles"], ["pyramid", "cube", "squares"], ["cylinder", "cylinder", "circles"]] as [Sol13, Sol13, string][]);
  const x = FK13[a]![w], y = FK13[b]![w], t = x + y, N = pick(rnd, NAMES), what = a === b ? `2 ${SN13(a)}s` : `${a13(SN13(a))} and ${a13(SN13(b))}`, why = `${A13(SN13(a))} gives ${x} and ${a13(SN13(b))} ${y}: ${t} ${w}.`;
  return numQ(level, `${N} traces every face of ${what}. How many ${w} does ${N} draw?`, t, [[x, `The ${a === b ? "other one" : SN13(b)} counts too. ${why}`], [y + 1, why], [t + 1, why], [t - 1, why], [F13(a) + F13(b), `Count only the ${w}. ${why}`], [t + 2, why], [y, `The ${a === b ? "other one" : SN13(a)} counts too. ${why}`]], `${t}. ${why}`, { shuffle: true });
}
/** "Ana has 3 cubes and 2 pyramids and traces the bottom face of each. How many squares does Ana draw?" */
function bottoms13(rnd: Rnd, level: Level): Question {
  const [a, b, w] = pick(rnd, [["cube", "pyramid", "squares"], ["cylinder", "cone", "circles"]] as [Sol13, Sol13, string][]), x = int(rnd, 2, 4), y = int(rnd, 1, 3), t = x + y, N = pick(rnd, NAMES);
  const why = `The bottom face of each ${SN13(a)} and of each ${SN13(b)} is one ${w.replace(/s$/, "")}: ${x} and ${y} make ${t}.`;
  return numQ(level, `${N} has ${x} ${SN13(a)}s and ${y} ${SN13(b)}${y === 1 ? "" : "s"} and traces the bottom face of each. How many ${w} does ${N} draw?`, t, [[x, `The ${SN13(b)}s have a ${w.replace(/s$/, "")} at the bottom too. ${why}`], [x * F13(a) + y * F13(b), `Only the bottom face is traced. ${why}`], [t + 1, why], [t - 1, why]], `${t}. ${why}`, { shuffle: true });
}
/** "Sam traces every face of 2 pyramids. How many more triangles than squares does Sam draw?" */
function triVsSq13(rnd: Rnd, level: Level): Question {
  const k = int(rnd, 2, 4), N = pick(rnd, NAMES), t = 3 * k, why = `Each pyramid gives 4 triangles and 1 square: ${4 * k} triangles and ${k} squares, ${t} more.`;
  return numQ(level, `${N} traces every face of ${k} pyramids. How many more triangles than squares does ${N} draw?`, t, [[4 * k, `${4 * k} is all the triangles. ${why}`], [3, `3 more is for one pyramid. ${why}`], [k, `${k} is the squares. ${why}`], [t + 1, why], [5 * k, `That is every face. ${why}`]], `${t}. ${why}`, { shuffle: true });
}
/** "Lea traces every face of a solid shape and gets 1 square and 4 triangles. How many vertices does the solid shape have?" */
function tracedCount13(rnd: Rnd, level: Level): Question {
  const [got, s] = pick(rnd, [["1 square and 4 triangles", "pyramid"], ["6 squares", "cube"], ["6 rectangles, not all squares", "box"]] as [string, Sol13][]), [w, f] = pick(rnd, [["vertices", V13], ["edges", E13]] as [string, (s: Sol13) => number][]), n = f(s), N = pick(rnd, NAMES);
  const why = `Those are the faces of ${a13(SN13(s))}, and ${a13(SN13(s))} has ${n} ${w}.`;
  return numQ(level, `${N} traces every face of a solid shape and gets ${got}. How many ${w} does the solid shape have?`, n, [[F13(s), `${F13(s)} counts the faces. ${why}`], [n + 1, why], [n - 1, why], [w === "vertices" ? E13(s) : V13(s), `${w === "vertices" ? E13(s) : V13(s)} counts the ${w === "vertices" ? "edges" : "vertices"}. ${why}`], [n + 2, why]], `${n}. ${why}`, { shuffle: true });
}

// ---- 13-5: tiling a rectangle with squares, counting them ----
const unitSq13 = (x: number, y: number, s = 1): P13 => [[x, y], [x + s, y], [x + s, y + s], [x, y + s]];
const tilesOf13 = (w: number, h: number) => { const l: P13[] = []; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) l.push(unitSq13(x, y)); return l; };
const gridPic13 = (w: number, h: number, extra: Partial<Share> = {}): CountPic => shareP13({ shape: "rect", w, h, parts: tilesOf13(w, h), ...extra } as Share);
const wh13 = (rnd: Rnd, ws: [number, number], hs: [number, number]) => re13(() => { const w = int(rnd, ...ws), h = int(rnd, ...hs); return w !== h ? [w, h] : undefined; });
/** "Ana covers this rectangle with squares, with no gaps and no overlaps. How many more squares does Ana need?" */
function tileNeed13(rnd: Rnd, level: Level): Question {
  const [w, h] = wh13(rnd, [3, 5], [2, 3]), all = w * h, m = int(rnd, 2, Math.min(5, all - 2)), gone = shuffled(rnd, Array.from({ length: all }, (_, i) => i)).slice(0, m), N = pick(rnd, NAMES), why = `Count the dashed places still empty: ${m}.`;
  return numQ(level, `${N} covers this rectangle with squares, with no gaps and no overlaps. How many more squares does ${N} need?`, m, [[all - m, `${all - m} squares are already there. ${why}`], [all, `${all} squares cover the whole rectangle; some are there already. ${why}`], [m + 1, why], [m - 1, why]], `${m}. ${why}`, { pic: gridPic13(w, h, { gone }), shuffle: true });
}
/** The first row and the first column of squares in place; the rest of the rectangle dashed. */
const rowCol13 = (w: number, h: number): CountPic => shareP13({ shape: "rect", w, h, parts: [...Array.from({ length: w }, (_, x) => unitSq13(x, 0)), ...Array.from({ length: h - 1 }, (_, y) => unitSq13(0, y + 1)), [[1, 1], [w, 1], [w, h], [1, h]]], gone: [w + h - 1] } as Share);
/** "Squares cover the first row and the first column of this rectangle. How many squares will cover the whole rectangle?" */
function rowColQ13(rnd: Rnd, level: Level, ws: [number, number], hs: [number, number]): Question {
  const [w, h] = wh13(rnd, ws, hs), t = w * h, why = `The first row shows ${w} squares in a row, and the first column ${h} rows: ${h} rows of ${w}, ${Array.from({ length: h }, (_, i) => w * (i + 1)).join(", ")}.`;
  return numQ(level, "Squares cover the first row and the first column of this rectangle. How many squares will cover the whole rectangle?", t, [[w + h - 1, `${w + h - 1} are the squares already there. ${why}`], [w + h, `Do not add ${w} and ${h}. ${why}`], [t - w, `A row was missed. ${why}`], [t + w, why]], `${t}. ${why}`, { pic: rowCol13(w, h), shuffle: true });
}
/** "Which rectangle is covered with squares of the same size, with no gaps?" */
function tileRight13(rnd: Rnd, level: Level): Question {
  const w = 4, h = pick(rnd, [2, 3]), cs = shuffled(rnd, [0, 1, 2, 3, 4, 5]), full = tilesOf13(w, h);
  const big = [unitSq13(0, 0, 2), ...full.filter((p) => !(p[0][0] < 2 && p[0][1] < 2))], dom: P13[] = [];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x += 2) dom.push([[x, y], [x + 2, y], [x + 2, y + 1], [x, y + 1]]);
  const opt = (parts: P13[], i: number, ok: boolean, why: string, gone?: number[]): Opt => ({ label: `the ${COL14[cs[i]]} rectangle`, pic: shareP13({ shape: "rect", w, h, parts, c: cs[i], ...(gone ? { gone } : {}) } as Share), ok, why });
  return pickOne(rnd, level, "Which rectangle is covered with squares of the same size, with no gaps?", [opt(full, 0, true, `${h} rows of ${w} squares, all the same size, and no gaps.`), opt(full, 1, false, "It has a gap: one square is missing.", [int(rnd, 0, w * h - 1)]),
    opt(big, 2, false, "One square is bigger than the others: the squares are not all the same size."), opt(dom, 3, false, "It is covered with long rectangles, not squares.")]);
}
/** "How many rows of squares cover this rectangle, and how many squares are in each row?" ("3 rows of 4"). */
function rowsOf13(rnd: Rnd, level: Level): Question {
  const [w, h] = wh13(rnd, [3, 5], [2, 4]), say = (r: number, c: number) => `${r} rows of ${c}`, r = say(h, w), why = `The rows go across: ${h} rows, each with ${w} squares.`;
  const cands = [say(w, h), say(h, w + 1), say(h + 1, w), say(h, w - 1), say(h - 1, w)].filter((o, i, l) => o !== r && l.indexOf(o) === i && !/ of 1$|^1 rows/.test(o));
  return textQ(level, "How many rows of squares cover this rectangle, and how many squares are in each row?", r, cands.map((o) => [o, o === say(w, h) ? `That reads the columns as rows. ${why}` : `Count again. ${why}`]), `${r}. ${why}`, { pic: gridPic13(w, h) });
}
/** "Rectangle A is covered by 3 rows of 5 squares. Rectangle B by 4 rows of 4 squares. How many more squares does B have?" */
function twoRect13(rnd: Rnd, level: Level): Question {
  const [[r1, c1], [r2, c2]] = re13(() => { const a = [int(rnd, 2, 5), int(rnd, 3, 6)], b = [int(rnd, 2, 5), int(rnd, 3, 6)]; return a[0] * a[1] > b[0] * b[1] && a[0] * a[1] - b[0] * b[1] <= 12 ? [a, b] : undefined; });
  const A = r1 * c1, B = r2 * c2, d = A - B, why = `Rectangle A has ${r1} rows of ${c1}: ${A} squares. Rectangle B has ${r2} rows of ${c2}: ${B} squares. ${A} take away ${B} is ${d}.`;
  return numQ(level, `Rectangle A is covered by ${r1} rows of ${c1} squares. Rectangle B is covered by ${r2} rows of ${c2} squares. How many more squares does rectangle A have?`, d, [[A, `${A} is all of A's squares. ${why}`], [B, `${B} is B's squares. ${why}`], [Math.abs(r1 + c1 - r2 - c2), `Do not add the rows and the squares in a row. ${why}`], [d + 1, why], [d - 1, why]], `${d}. ${why}`, { shuffle: true });
}
/** "How many squares are in this rectangle?" */
function cntSq13(rnd: Rnd, level: Level, ws: [number, number], hs: [number, number]): Question {
  const [w, h] = wh13(rnd, ws, hs), t = w * h, why = `${h} rows of ${w}: ${Array.from({ length: h }, (_, i) => w * (i + 1)).join(", ")}.`;
  return numQ(level, "How many squares are in this rectangle?", t, [[w + h, `Do not add the rows and the squares in a row. ${why}`], [t - w, `A row was missed. ${why}`], [t + 1, why], [t - 1, why], [t + w, why]], `${t}. ${why}`, { pic: gridPic13(w, h), shuffle: true });
}
/** "Which addition counts the squares in this rectangle row by row?" (or column by column). */
function addRC13(rnd: Rnd, level: Level, ws: [number, number], hs: [number, number], by: "row" | "column"): Question {
  const [w, h] = wh13(rnd, ws, hs), [each, times] = by === "row" ? [w, h] : [h, w], rep = (a: number, k: number) => Array.from({ length: k }, () => a).join(" + "), r = rep(each, times);
  const why = by === "row" ? `${h} rows, each with ${w} squares: add ${w} once for each row.` : `${w} columns, each with ${h} squares: add ${h} once for each column.`;
  const cands = [`${w} + ${h}`, rep(each, times - 1), rep(each, times + 1), rep(each + 1, times)].filter((o, i, l) => o !== r && l.indexOf(o) === i && o !== rep(times, each));
  return textQ(level, `Which addition counts the squares in this rectangle ${by} by ${by}?`, r, cands.map((o) => [o, `That is not ${by} by ${by}. ${why}`]), `${r}. ${why}`, { pic: gridPic13(w, h) });
}
/** "A rectangle is covered by 4 rows of squares, 20 squares in all. How many squares are in each row?" */
function eachRow13(rnd: Rnd, level: Level): Question {
  const h = int(rnd, 2, 5), w = int(rnd, 3, 6), t = w * h, why = `${h} rows of ${w} make ${t}: ${Array.from({ length: h }, (_, i) => w * (i + 1)).join(", ")}.`;
  return numQ(level, `A rectangle is covered by ${h} rows of squares, ${t} squares in all. How many squares are in each row?`, w, [[t - h, `Do not take ${h} away from ${t}. ${why}`], [h, `${h} is the number of rows. ${why}`], [w + 1, `${h} rows of ${w + 1} make ${h * (w + 1)}, not ${t}. ${why}`], [w - 1, `${h} rows of ${w - 1} make ${h * (w - 1)}, not ${t}. ${why}`], [w + 2, `${h} rows of ${w + 2} make ${h * (w + 2)}, not ${t}. ${why}`], [t, `${t} is all the squares. ${why}`]], `${w}. ${why}`, { shuffle: true });
}

// ---- 13-6 to 13-8: halves, thirds and fourths ----
const SG13: Record<number, [string, string]> = { 2: ["half", "halves"], 3: ["third", "thirds"], 4: ["fourth", "fourths"] };
const NW13 = ["", "one", "two", "three", "four"];
/** "one third", "two thirds", "three fourths", "the whole". */
const fr13 = (k: number, n: number) => (k === n ? "the whole" : `${NW13[k]} ${SG13[n][k === 1 ? 0 : 1]}`);
const aPart13 = (n: number) => `a ${SG13[n][0]}`;
/** "What are the equal parts of this shape called?" (or "Not equal parts"). */
function eqParts13(rnd: Rnd, level: Level): Question {
  const n = pick(rnd, [2, 3, 4]), fair = rnd() < 0.8, s = cut13(rnd, n, fair), r = fair ? SG13[n][1] : "Not equal parts", why = fair ? `It is cut into ${n} parts of the same size: ${SG13[n][1]}.` : `Its ${n} parts are not the same size, so they are not ${SG13[n][1]}.`;
  return textQ(level, "What are the equal parts of this shape called?", r, ["halves", "thirds", "fourths", "Not equal parts"].filter((o) => o !== r).map((o) => [o, o === "Not equal parts" ? `Compare the parts: they are all the same size. ${why}` : `${cap(o)} are ${o === "halves" ? 2 : o === "thirds" ? 3 : 4} equal parts. ${why}`]), `${r}. ${why}`, { pic: shareP13(s) });
}
/** "Which shape is cut into thirds?" (or, harder: "Only one of these is cut into fourths. Which one?"). */
function pickN13(rnd: Rnd, level: Level, n: 3 | 4, hard: boolean): Question {
  const right = cut13(rnd, n, true), m = n === 3 ? 4 : 3;
  const ws: [Share, string][] = [[cut13(rnd, n, false), `Its ${n} parts are not the same size.`], [hard ? cut13(rnd, n, false) : cut13(rnd, 2, true), hard ? `Its ${n} parts are not the same size.` : `It is cut into halves: 2 equal parts.`], [cut13(rnd, m, true), `It has ${m} equal parts: ${SG13[m][1]}.`]];
  return pickShare13(rnd, level, hard ? `Only one of these is cut into ${SG13[n][1]}. Which one?` : `Which shape is cut into ${SG13[n][1]}?`, right, `Its ${n} parts are all the same size: ${SG13[n][1]}.`, ws);
}
/** "How much of this shape is shaded?" (n equal parts, some shaded; `odd`: cut in a different way). */
function howShaded13(rnd: Rnd, level: Level, odd = false): Question {
  const [n, k] = pick(rnd, [[3, 1], [3, 2], [4, 1], [4, 3]] as [number, number][]), s0 = odd ? way13(rnd, n as 3 | 4, true) : cut13(rnd, n, true), shade = shuffled(rnd, Array.from({ length: n }, (_, i) => i)).slice(0, k), s = sh13(s0, shade);
  const r = fr13(k, n), why = `${n} equal parts, ${k} shaded: ${r}.${odd ? " The parts look different, but they are all the same size." : ""}`;
  const cands = [fr13(n - k, n), n === 3 ? fr13(k, 4) : fr13(k, 3), fr13(k === 1 ? 2 : 1, n), "one half", fr13(1, n === 3 ? 4 : 3), fr13(n - k, n === 3 ? 4 : 3)].filter((o, i, l) => o !== r && l.indexOf(o) === i && o !== "two fourths");
  return textQ(level, "How much of this shape is shaded?", r, cands.map((o) => [o, o === fr13(n - k, n) ? `That is the part NOT shaded. ${why}` : `Count the equal parts, then the shaded ones. ${why}`]), `${r}. ${why}`, { pic: shareP13(s) });
}
/** "How many more thirds must be shaded to shade the whole shape?" */
function toWhole13(rnd: Rnd, level: Level): Question {
  const n = pick(rnd, [3, 4]), k = int(rnd, 1, n - 1), s = sh13(cut13(rnd, n, true), shuffled(rnd, Array.from({ length: n }, (_, i) => i)).slice(0, k)), r = n - k, why = `The whole is ${n} ${SG13[n][1]}; ${k} ${k === 1 ? "is" : "are"} shaded: ${r} more.`;
  return numQ(level, `How many more ${SG13[n][1]} must be shaded to shade the whole shape?`, r, [[k, `${k} ${k === 1 ? "is" : "are"} shaded already. ${why}`], [n, `${n} is the whole. ${why}`], [r + 1, why], [r - 1, why], [r + 2, why]], `${r}. ${why}`, { pic: shareP13(s), shuffle: true });
}
/** "Which is the biggest part of the same cake: one half, one third or one fourth?" */
function biggest13(rnd: Rnd, level: Level): Question {
  const t = pick(rnd, ["cake", "pizza", "pie", "sandwich"]), most = rnd() < 0.5, ns = shuffled(rnd, [2, 3, 4]), r = fr13(1, most ? 2 : 4), list = ns.map((n) => fr13(1, n));
  const why = "The more equal parts a whole is cut into, the smaller each part: a half is bigger than a third, and a third is bigger than a fourth.";
  return textQ(level, `Which is the ${most ? "biggest" : "smallest"} part of the same ${t}: ${list[0]}, ${list[1]} or ${list[2]}?`, r, [...list.filter((o) => o !== r).map((o) => [o, why]), ["They are the same", `They are parts of the same ${t}, but not the same size. ${why}`]], `${r}. ${why}`);
}
/** "Mei cuts a long cake into thirds, in strips. How many straight cuts does Mei make?" */
function cutsStrips13(rnd: Rnd, level: Level): Question {
  const n = pick(rnd, [3, 4]), N = pick(rnd, NAMES), t = pick(rnd, ["long cake", "chocolate bar", "sheet of paper", "ribbon"]), r = n - 1, why = `Each cut adds one part: 1 cut makes 2 parts, 2 cuts make 3, 3 cuts make 4. ${n} ${SG13[n][1]} need ${r} cuts.`;
  return numQ(level, `${N} cuts a ${t} into ${SG13[n][1]}, in strips. How many straight cuts does ${N} make?`, r, [[n, `${n} counts the parts, not the cuts. ${why}`], [n + 1, why], [r - 1, why], [2 * n, why]], `${r}. ${why}`, { shuffle: true });
}
/** "Kai cuts a rectangle into thirds. Then Kai cuts each third into 2 equal parts. How many equal parts are there now?" */
function again13(rnd: Rnd, level: Level): Question {
  const n = pick(rnd, [3, 4]), k = pick(rnd, [2, 2, 3]), N = pick(rnd, NAMES), t = n * k, why = `${n} ${SG13[n][1]}, each cut into ${k}: ${Array.from({ length: n }, () => k).join(" and ")} make ${t}.`;
  return numQ(level, `${N} cuts a rectangle into ${SG13[n][1]}. Then ${N} cuts each ${SG13[n][0]} into ${k} equal parts. How many equal parts are there now?`, t, [[n + k, `Do not add ${n} and ${k}. ${why}`], [n, `${n} are the ${SG13[n][1]} before the new cuts. ${why}`], [t - 1, why], [t + k, why]], `${t}. ${why}`, { shuffle: true });
}
/** "Sam wants to cut this into thirds. What is wrong?" ("Unequal parts", "Too many parts", "Too few parts", "It is right"). */
function wrongCut13(rnd: Rnd, level: Level): Question {
  const n = pick(rnd, [3, 4]), kind = pick(rnd, ["right", "uneq", "many", "few"]), N = pick(rnd, NAMES);
  const s = kind === "right" ? cut13(rnd, n, true) : kind === "uneq" ? cut13(rnd, n, false) : cut13(rnd, kind === "many" ? n + 1 > 4 ? 4 : n + 1 : n - 1, true);
  const k = s.parts.length, fair = (() => { const z = s.shape === "circle" ? s.parts.map(([a, b]) => b - a) : (s.parts as P13[]).map((p) => Math.abs(p.reduce((t, a, i) => t + a[0] * p[(i + 1) % p.length][1] - a[1] * p[(i + 1) % p.length][0], 0)) / 2); return z.every((x) => Math.abs(x - z[0]) < 1e-6); })();
  const r = k > n ? "Too many parts" : k < n ? "Too few parts" : fair ? "It is right" : "Unequal parts", fact = `${SG13[n][1][0].toUpperCase() + SG13[n][1].slice(1)} are ${n} equal parts. This shape has ${k} ${fair ? "equal parts" : "parts that are not the same size"}.`;
  return textQ(level, `${N} wants to cut this into ${SG13[n][1]}. What is wrong?`, r, ["It is right", "Unequal parts", "Too many parts", "Too few parts"].filter((o) => o !== r).map((o) => [o, fact]), `${r}. ${fact}`, { pic: shareP13(s) });
}
/** "A rectangle of 12 squares is cut into fourths. How many squares are in each fourth?" / "Each fourth is 3 squares. How many squares make the whole?" */
function sqParts13(rnd: Rnd, level: Level, ask: "each" | "whole"): Question {
  const n = pick(rnd, [2, 3, 4]), m = int(rnd, 2, 6), t = n * m, why = `${n} ${SG13[n][1]} of ${m} squares each: ${Array.from({ length: n }, (_, i) => m * (i + 1)).join(", ")}.`;
  if (ask === "each") return numQ(level, `A rectangle of ${t} squares is cut into ${SG13[n][1]}. How many squares are in each ${SG13[n][0]}?`, m, [[t - n, `Do not take ${n} away from ${t}. ${why}`], [n, `${n} is the number of ${SG13[n][1]}. ${why}`], [m + 1, `${n} parts of ${m + 1} make ${n * (m + 1)}. ${why}`], [m - 1, `${n} parts of ${m - 1} make ${n * (m - 1)}. ${why}`], [m + 2, `${n} parts of ${m + 2} make ${n * (m + 2)}. ${why}`], [t, `${t} is the whole rectangle. ${why}`]], `${m}. ${why}`, { shuffle: true });
  return numQ(level, `Each ${SG13[n][0]} of a rectangle is ${m} squares. How many squares make the whole rectangle?`, t, [[n + m, `Do not add ${n} and ${m}. ${why}`], [m, `${m} is one ${SG13[n][0]}. ${why}`], [t - m, `One ${SG13[n][0]} was missed. ${why}`], [t + m, why], [t + 1, why], [t - 1, why]], `${t}. ${why}`, { shuffle: true });
}
/** "Here are 4 ways to cut a square. Which one does NOT make thirds?" */
function notThirds13(rnd: Rnd, level: Level): Question {
  const fair = shuffled(rnd, [0, 1, 2, 3, 4]).slice(0, 3).map((i) => way13(rnd, 3, true, i)), bad = way13(rnd, 3, false);
  return pickShare13(rnd, level, "Here are 4 ways to cut a square. Which one does NOT make thirds?", bad, "Its 3 parts are not the same size, so they are not thirds.", fair.map((s) => [s, "Its 3 parts look different, but each is the same size: one third of the square."]));
}
/** "Mei cuts square A into thirds one way. Tao cuts square B, the same size, into thirds another way. Whose thirds are bigger?" */
function sameSize13(rnd: Rnd, level: Level): Question {
  const n = pick(rnd, [3, 4]) as 3 | 4, [i, j] = shuffled(rnd, Array.from({ length: WAYS13[n].fair.length }, (_, x) => x)).slice(0, 2), [A, B] = shuffled(rnd, NAMES).slice(0, 2), sq = n === 3 ? "square" : "rectangle", w = SG13[n][1];
  const why = `Both are ${w} of shapes of the same size, so each part is the same size, whatever its shape.`;
  return textQ(level, `${A} cuts ${sq} A into ${w}. ${B} cuts ${sq} B, the same size, into ${w} another way. Whose ${w} are bigger?`, "The same size", [[`${A}'s`, why], [`${B}'s`, why], ["Cannot tell", `You can tell: ${why}`]], `The same size. ${why}`, { pic: { kind: "shares", items: [way13(rnd, n, true, i), way13(rnd, n, true, j)] } });
}
/** "How many of these squares are cut into thirds?" */
function cntThirds13(rnd: Rnd, level: Level): Question {
  const k = int(rnd, 1, 3), items = shuffled(rnd, [...shuffled(rnd, [0, 1, 2, 3, 4]).slice(0, k).map((i) => way13(rnd, 3, true, i)), ...shuffled(rnd, [0, 1, 2]).slice(0, 4 - k).map((i) => way13(rnd, 3, false, i))]);
  return numQ(level, "How many of these squares are cut into thirds?", k, [[4, `Not every one has 3 parts of the same size: compare the parts. ${k} ${k === 1 ? "has" : "have"}.`], [4 - k, `${4 - k} are NOT cut into thirds.`], [k + 1, `Some parts look alike but are not the same size: ${k}.`], [k - 1, `Parts can be thirds even when they look different: ${k}.`]], `${k}. ${k === 1 ? "Its" : "Their"} 3 parts are the same size, even when they look different.`, { pic: { kind: "shares", items }, shuffle: true });
}
/** "Which two squares are cut into thirds?" */
function twoThirds13(rnd: Rnd, level: Level): Question {
  const fair = shuffled(rnd, [0, 1, 2, 3, 4]).slice(0, 2).map((i) => way13(rnd, 3, true, i)), not = [way13(rnd, 3, false), cut13(rnd, 4, true, ["square"])], order = shuffled(rnd, [0, 1, 2, 3]), items: Share[] = [];
  order.forEach((o, i) => (items[i] = o < 2 ? fair[o] : not[o - 2]));
  const ok = [0, 1, 2, 3].filter((i) => order[i] < 2), say = (a: number, b: number) => `${LET13[a]} and ${LET13[b]}`, r = say(ok[0], ok[1]);
  const pairs = [[0, 1], [0, 2], [0, 3], [1, 2], [1, 3], [2, 3]].filter(([a, b]) => say(a, b) !== r);
  return textQ(level, "Which two squares are cut into thirds?", r, shuffled(rnd, pairs).map(([a, b]) => [say(a, b), `Check each square: 3 parts of the same size. ${r} have them.`]), `${r}. Each has 3 parts of the same size, cut in different ways.`, { pic: { kind: "shares", items } });
}
/** "Which shape has three fourths shaded?" (fair parts cut in different ways). */
function pickShaded13(rnd: Rnd, level: Level, odd: boolean): Question {
  const [k, n] = pick(rnd, odd ? [[2, 3], [3, 4], [1, 3]] : [[1, 3], [1, 4], [1, 2]] as [number, number][]), sh = (s: Share, j: number) => sh13(s, shuffled(rnd, Array.from({ length: s.parts.length }, (_, i) => i)).slice(0, j));
  const make = (m: number, fair: boolean) => (odd && (m === 3 || m === 4) ? way13(rnd, m as 3 | 4, fair) : cut13(rnd, m, fair));
  const m = n === 3 ? 4 : n === 4 ? 3 : 3, kk = k + 1 < n ? k + 1 : k - 1;
  const q = `Which shape has ${odd ? fr13(k, n) : aPart13(n)} shaded?`;
  return pickShare13(rnd, level, q, sh(make(n, true), k), `${n} equal parts, ${k} shaded: ${fr13(k, n)}.`, [[sh(make(n, false), k), `Its ${n} parts are not the same size.`], [sh(make(m, true), Math.min(k, m - 1)), `It has ${m} equal parts: ${fr13(Math.min(k, m - 1), m)} ${Math.min(k, m - 1) === 1 ? "is" : "are"} shaded.`], ...(kk >= 1 && kk !== k ? [[sh(make(n, true), kk), `${cap(fr13(kk, n))} ${kk === 1 ? "is" : "are"} shaded, not ${fr13(k, n)}.`] as [Share, string]] : []), [sh(make(n, false), k), `Its ${n} parts are not the same size.`]]);
}
/** "What is the shaded part of this shape?" ("a third", or "Parts unequal"). */
function oneShaded13(rnd: Rnd, level: Level): Question {
  const n = pick(rnd, [2, 3, 4]), fair = rnd() < 0.8, s = sh13(cut13(rnd, n, fair), [int(rnd, 0, n - 1)]), r = fair ? aPart13(n) : "Parts unequal", why = fair ? `${n} equal parts, 1 shaded: ${aPart13(n)}.` : `Its ${n} parts are not the same size, so the shaded part is not ${aPart13(n)}.`;
  return textQ(level, "What is the shaded part of this shape?", r, ["a half", "a third", "a fourth", "Parts unequal"].filter((o) => o !== r).map((o) => [o, `Count the parts and compare their sizes. ${why}`]), `${r}. ${why}`, { pic: shareP13(s) });
}
/** "What part of this shape is NOT shaded?" */
function notShaded13(rnd: Rnd, level: Level): Question {
  const [n, k] = pick(rnd, [[3, 1], [3, 2], [4, 1], [4, 3], [2, 1]] as [number, number][]), s = sh13(cut13(rnd, n, true), shuffled(rnd, Array.from({ length: n }, (_, i) => i)).slice(0, k)), r = fr13(n - k, n), why = `${n} equal parts, ${k} shaded, so ${n - k} not shaded: ${r}.`;
  const cands = [fr13(k, n), fr13(n - k, n === 3 ? 4 : 3), "the whole", fr13(1, n === 2 ? 3 : 2), "one fourth", "two thirds"].filter((o, i, l) => o !== r && l.indexOf(o) === i);
  return textQ(level, "What part of this shape is NOT shaded?", r, cands.map((o) => [o, o === fr13(k, n) ? `That is the shaded part. ${why}` : `Count the equal parts, then those not shaded. ${why}`]), `${r}. ${why}`, { pic: shareP13(s) });
}
/** "Ana eats a third of a pizza. Kai eats a fourth of a pizza of the same size. Who eats less?" */
function whoMore13(rnd: Rnd, level: Level): Question {
  const [a, b] = shuffled(rnd, pick(rnd, [[2, 3], [3, 4]])), [A, B] = shuffled(rnd, NAMES).slice(0, 2), t = pick(rnd, ["pizza", "pie", "cake"]), more = rnd() < 0.5, big = a < b ? A : B, r = more ? big : big === A ? B : A;
  const why = `The more parts a whole is cut into, the smaller each part: ${aPart13(Math.min(a, b))} is bigger than ${aPart13(Math.max(a, b))}.`;
  return textQ(level, `${A} eats ${aPart13(a)} of a ${t}. ${B} eats ${aPart13(b)} of a ${t} of the same size. Who eats ${more ? "more" : "less"}?`, r, [[r === A ? B : A, why], ["They eat the same", `The parts are not the same size. ${why}`], ["Cannot tell", `You can tell: ${why}`]], `${r}. ${why}`);
}
/** "How many fourths of a cake are as much as one half of it?" */
function howManyParts13(rnd: Rnd, level: Level, hard: boolean): Question {
  const [p, amt, n] = pick(rnd, hard ? [["fourths", "2 whole cakes", 8, "cakes"], ["thirds", "2 whole pizzas", 6, "pizzas"], ["halves", "3 whole sandwiches", 6, "sandwiches"], ["fourths", "one half of a cake", 2, "cake"]] : [["fourths", "one half of a cake", 2, "cake"], ["thirds", "a whole pizza", 3, "pizza"], ["fourths", "a whole pie", 4, "pie"]] as [string, string, number, string][]);
  const per = p === "halves" ? 2 : p === "thirds" ? 3 : 4, why = amt.startsWith("one half") ? "A whole cake is 4 fourths, so half of it is 2 fourths." : `Each whole is ${per} ${p}: ${amt.startsWith("2") ? `${per} and ${per} make ${n}` : amt.startsWith("3") ? `${per}, ${2 * per}, ${3 * per}` : `${per} ${p}`}.`;
  return numQ(level, `How many ${p} are as much as ${amt}?`, n, [[per, `${per} ${p} make one whole. ${why}`], [n + 1, why], [n - 1, why], [n + per, why], [1, why]], `${n}. ${why}`, { shuffle: true });
}
/** "Kai says the shaded part is a third of the shape. Is Kai right?" */
function saysPart13(rnd: Rnd, level: Level): Question {
  const n = pick(rnd, [3, 4]), N = pick(rnd, NAMES), kind = pick(rnd, ["yes", "uneq", "other", "other"]), m = kind === "other" ? pick(rnd, [2, 3, 4].filter((x) => x !== n)) : n;
  const s = sh13(cut13(rnd, m, kind !== "uneq"), [int(rnd, 0, m - 1)]), r = kind === "yes" ? "Yes" : kind === "uneq" ? "No, unequal" : `No, ${aPart13(m)}`, why = kind === "uneq" ? `Its ${m} parts are not the same size.` : `It has ${m} equal parts, 1 shaded: ${aPart13(m)}.`;
  const cands = ["Yes", "No, unequal", ...[2, 3, 4].filter((x) => x !== n).map((x) => `No, ${aPart13(x)}`)].filter((o) => o !== r);
  return textQ(level, `${N} says the shaded part is ${aPart13(n)} of the shape. Is ${N} right?`, r, shuffled(rnd, cands).map((o) => [o, `Count the parts and compare their sizes. ${why}`]), `${r}. ${why}`, { pic: shareP13(s) });
}
/** Names: "Ana and Kai", "Ana, Kai and Mei". */
const list13 = (l: string[]) => (l.length < 2 ? l.join("") : `${l.slice(0, -1).join(", ")} and ${l[l.length - 1]}`);
const FOODS13 = ["pizza", "pie", "cake", "sandwich", "pancake"];
/** "Ana, Kai and Mei share a pie equally. What part of the pie does each child get?" */
function eachGets13(rnd: Rnd, level: Level): Question {
  const n = pick(rnd, [3, 4]), who = shuffled(rnd, NAMES).slice(0, n), t = pick(rnd, FOODS13), r = aPart13(n), why = `${n} children share it equally: ${n} equal parts, ${SG13[n][1]}.`;
  return textQ(level, `${list13(who)} share a ${t} equally. What part of the ${t} does each child get?`, r, [...[2, 3, 4].filter((x) => x !== n).map((x) => [aPart13(x), `Count the children: ${n}. ${why}`]), ["the whole", `The ${t} is shared: each child gets one part. ${why}`]], `${r}. ${why}`);
}
/** "A cake is cut into fourths. Lea eats one fourth. What part of the cake is left?" */
function left13(rnd: Rnd, level: Level): Question {
  const [n, k] = pick(rnd, [[3, 1], [3, 2], [4, 3]] as [number, number][]), t = pick(rnd, FOODS13), N = pick(rnd, NAMES), r = fr13(n - k, n), why = `${n} ${SG13[n][1]}, ${k} eaten: ${n - k} left, ${r}.`;
  const cands = [fr13(k, n), "the whole", fr13(n - k, n === 3 ? 4 : 3), "nothing"].filter((o, i, l) => o !== r && l.indexOf(o) === i);
  return textQ(level, `A ${t} is cut into ${SG13[n][1]}. ${N} eats ${fr13(k, n)}. What part of the ${t} is left?`, r, cands.map((o) => [o, o === fr13(k, n) ? `That is the part eaten. ${why}` : why]), `${r}. ${why}`);
}
/** "Tao shares a pizza equally with 2 friends. What part does each one get?" (count yourself). */
function withMe13(rnd: Rnd, level: Level): Question {
  const k = int(rnd, 1, 3), n = k + 1, N = pick(rnd, NAMES), t = pick(rnd, FOODS13), r = aPart13(n), why = `${N} and ${k} ${k === 1 ? "friend" : "friends"} are ${n} people: ${n} equal parts.`;
  return textQ(level, `${N} shares a ${t} equally with ${k} ${k === 1 ? "friend" : "friends"}. What part does each one get?`, r, [...[2, 3, 4].filter((x) => x !== n).map((x) => [aPart13(x), x === k ? `Count ${N} too. ${why}` : why]), ["the whole", `Each one gets one part. ${why}`]], `${r}. ${why}`);
}
/** "Mei cuts a pie into thirds and eats 1 third. Which picture shows what is left?" */
function storyPic13(rnd: Rnd, level: Level): Question {
  const n = pick(rnd, [3, 4]), k = int(rnd, 1, n - 2), N = pick(rnd, NAMES), [t, form] = pick(rnd, [["pizza", "circle"], ["pie", "circle"], ["cake", "rect"], ["pancake", "circle"]] as [string, "circle" | "rect"][]);
  const gone = (s: Share, j: number): Share => ({ ...s, gone: shuffled(rnd, Array.from({ length: s.parts.length }, (_, i) => i)).slice(0, j) } as Share);
  const right = gone(cut13(rnd, n, true, [form]), k);
  return pickShare13(rnd, level, `${N} cuts a ${t} into ${SG13[n][1]} and eats ${fr13(k, n)}. Which picture shows what is left?`, right, `${n} equal parts, ${k} eaten: ${fr13(n - k, n)} left.`, [[gone(cut13(rnd, n, true, [form]), k + 1), `${k + 1} parts are eaten there, not ${k}.`], [gone(cut13(rnd, n, false, [form]), k), `Its parts are not the same size: they are not ${SG13[n][1]}.`], [gone(cut13(rnd, n === 3 ? 4 : 3, true, [form]), k), `It is cut into ${SG13[n === 3 ? 4 : 3][1]}, not ${SG13[n][1]}.`]]);
}
/** "Ana has 2 cakes, each cut into thirds. Ana gives away 4 thirds. How many thirds are left?" */
function twoWholes13(rnd: Rnd, level: Level): Question {
  const n = pick(rnd, [3, 4]), w = int(rnd, 2, 3), all = n * w, g = int(rnd, n, all - 2), r = all - g, N = pick(rnd, NAMES), t = pick(rnd, ["cakes", "pizzas", "pies"]), why = `${w} ${t} of ${n} ${SG13[n][1]}: ${all} ${SG13[n][1]}. ${all} take away ${g} is ${r}.`;
  return numQ(level, `${N} has ${w} ${t}, each cut into ${SG13[n][1]}. ${N} gives away ${g} ${SG13[n][1]}. How many ${SG13[n][1]} are left?`, r, [[all, `${all} is all of them before any are given away. ${why}`], [r + n, `Take away only the ${g} given away. ${why}`], [r + 1, why], [r - 1, why], [g, `${g} are given away. ${why}`]], `${r}. ${why}`, { shuffle: true });
}
/** "One third of a garden is 5 squares. How many squares is the whole garden?" */
function wholeFrom13(rnd: Rnd, level: Level): Question {
  const n = pick(rnd, [2, 3, 4]), m = int(rnd, 3, 7), t = n * m, [q] = pick(rnd, [[`One ${SG13[n][0]} of a garden is ${m} squares. How many squares is the whole garden?`], [`Each ${SG13[n][0]} of a pizza has ${m} olives. How many olives are on the whole pizza?`], [`${cap(aPart13(n))} of a cake has ${m} berries on it, and every part has the same. How many berries are on the whole cake?`]] as [string][]);
  const why = `The whole is ${n} ${SG13[n][1]}, ${m} in each: ${Array.from({ length: n }, (_, i) => m * (i + 1)).join(", ")}.`;
  return numQ(level, q, t, [[n + m, `Do not add ${n} and ${m}. ${why}`], [m, `${m} is one part. ${why}`], [t - m, `One part was missed. ${why}`], [t + m, why]], `${t}. ${why}`, { shuffle: true });
}

const T13 = {
  // 13-1
  namePoly: (rnd: Rnd): Question[] => [name13(rnd, "easy", [3, 4]), isQuad13(rnd, "easy"), name13(rnd, "medium", [5, 6]), notPoly13(rnd, "medium"), says13(rnd, "hard"), cntQuad13(rnd, "hard")],
  countSV: (rnd: Rnd): Question[] => [angles13(rnd, "easy", [4, 5]), svWords13(rnd, "easy", [3, 4, 5, 6]), sumV13(rnd, "medium"), sva13(rnd, "medium"), strawsFor13(rnd, "hard", [5, 6]), strawsHow13(rnd, "hard")],
  // 13-2
  classify: (rnd: Rnd): Question[] => [groupName13(rnd, "easy"), belongs13(rnd, "easy"), oddOut13(rnd, "medium"), allAre13(rnd, "medium"), moreThan13(rnd, "hard"), twoAttr13(rnd, "hard", [4, 5, 6])],
  compareSV: (rnd: Rnd): Question[] => [moreN13(rnd, "easy"), sameV13(rnd, "easy"), cmpAB13(rnd, "medium"), fewerName13(rnd, "medium"), pairSum13(rnd, "hard"), mostFewest13(rnd, "hard")],
  sort2D: (rnd: Rnd): Question[] => [sameGroup13(rnd, "easy"), groupCnt13(rnd, "easy"), mostGroup13(rnd, "medium"), rowRule13(rnd, "medium"), venn13(rnd, "hard", "L"), venn13(rnd, "hard", "R")],
  squareCorners: (rnd: Rnd): Question[] => [notSq13(rnd, "easy"), rectSq13(rnd, "easy"), sqMore13(rnd, "medium"), meiWrong13(rnd, "medium"), sqAll13(rnd, "hard"), angSplit13(rnd, "hard")],
  // 13-3
  draw: (rnd: Rnd): Question[] => [moreSides13(rnd, "easy", [4, 5]), moreAngle13(rnd, "easy"), lines13(rnd, "medium"), twoAttr13(rnd, "medium", [4], "draw"), close13(rnd, "hard"), twoAttr13(rnd, "hard", [5, 6], "draw")],
  equalSides: (rnd: Rnd): Question[] => [cntLen13(rnd, "easy", true), eqPick13(rnd, "easy"), eqSum13(rnd, "medium", [3, 4, 5, 6], [2, 5]), cntLen13(rnd, "medium", false), oneSide13(rnd, "hard"), pick(rnd, [twoEq13, rectAround13])(rnd, "hard")],
  // 13-4
  cubes: (rnd: Rnd): Question[] => [cubeFace13(rnd, "easy"), cubeOnly13(rnd, "easy"), isCube13(rnd, "medium"), needCube13(rnd, "medium", 2), cube27_13(rnd, "hard"), needCube13(rnd, "hard", 3)],
  name3D: (rnd: Rnd): Question[] => [riddle13(rnd, "easy"), namePic13(rnd, "easy"), riddle13(rnd, "medium"), twoSolids13(rnd, "medium"), relSolid13(rnd, "hard"), relSolid13(rnd, "hard")],
  countVEF: (rnd: Rnd): Question[] => [meet13(rnd, "easy"), cmpSolid13(rnd, "easy"), vefAll13(rnd, "medium"), kTimes13(rnd, "medium", ["cube", "box", "pyramid"]), mixSum13(rnd, "hard"), diffAll13(rnd, "hard")],
  faces3D: (rnd: Rnd): Question[] => [faceOfPic13(rnd, "easy"), faceCnt13(rnd, "easy"), traceMix13(rnd, "medium"), bottoms13(rnd, "medium"), triVsSq13(rnd, "hard"), tracedCount13(rnd, "hard")],
  // 13-5
  tile: (rnd: Rnd): Question[] => [tileNeed13(rnd, "easy"), rowsOf13(rnd, "easy"), tileRight13(rnd, "medium"), rowColQ13(rnd, "medium", [3, 4], [2, 3]), rowColQ13(rnd, "hard", [5, 6], [3, 5]), twoRect13(rnd, "hard")],
  countSq: (rnd: Rnd): Question[] => [cntSq13(rnd, "easy", [3, 4], [2, 3]), addRC13(rnd, "easy", [3, 5], [2, 3], "row"), cntSq13(rnd, "medium", [5, 6], [3, 4]), addRC13(rnd, "medium", [3, 5], [2, 4], "column"), eachRow13(rnd, "hard"), twoRect13(rnd, "hard")],
  // 13-6
  identifyHTF: (rnd: Rnd): Question[] => [eqParts13(rnd, "easy"), pickN13(rnd, "easy", 3, false), howShaded13(rnd, "medium"), toWhole13(rnd, "medium"), biggest13(rnd, "hard"), pickN13(rnd, "hard", 4, true)],
  makeHTF: (rnd: Rnd): Question[] => [cutsStrips13(rnd, "easy"), pickN13(rnd, "easy", 3, false), again13(rnd, "medium"), wrongCut13(rnd, "medium"), sqParts13(rnd, "hard", "each"), sqParts13(rnd, "hard", "whole")],
  // 13-7
  differentWays: (rnd: Rnd): Question[] => [notThirds13(rnd, "easy"), sameSize13(rnd, "easy"), cntThirds13(rnd, "medium"), howShaded13(rnd, "medium", true), pickShaded13(rnd, "hard", true), twoThirds13(rnd, "hard")],
  identifyOne: (rnd: Rnd): Question[] => [oneShaded13(rnd, "easy"), pickShaded13(rnd, "easy", false), notShaded13(rnd, "medium"), whoMore13(rnd, "medium"), howManyParts13(rnd, "hard", true), saysPart13(rnd, "hard")],
  // 13-8
  stories: (rnd: Rnd): Question[] => [eachGets13(rnd, "easy"), left13(rnd, "easy"), withMe13(rnd, "medium"), storyPic13(rnd, "medium"), twoWholes13(rnd, "hard"), wholeFrom13(rnd, "hard")],
};

const POLY13I: IntroPart = { heading: "Polygons", text: "A polygon is a closed shape with straight sides. A triangle has 3 sides, a quadrilateral 4, a pentagon 5, a hexagon 6. Squares, rectangles, rhombuses and trapezoids have 4 sides: they are all quadrilaterals. An open shape, or a shape with a curved line, is not a polygon." };
const VERT13I: IntroPart = { heading: "Sides, vertices, angles", text: "A vertex is a corner where two sides meet, and the angle is the turn at that corner. A polygon has as many sides as vertices and angles. A corner pushed in is a vertex and an angle too. Count each one once: mark where you start." };
const SQC13I: IntroPart = { heading: "Square corners", text: "A square corner fits the corner of a page. Squares and rectangles have 4; other polygons can have fewer, or none. A corner pushed in is not a square corner. The angles that are not square corners: take the square corners away from all the angles." };
const SORT13I: IntroPart = { heading: "Sorting", text: "Sort polygons by what they have: their number of sides, a square corner, equal sides. A rule fits a group when every polygon in it has that and none outside it has. In two rings, the polygons where the rings cross have both; \"A but not B\" is the part of ring A outside ring B." };
const DRAW13I: IntroPart = { heading: "Drawing on dot paper", text: "Draw one straight side from dot to dot for each side the polygon needs, until the ends meet. To finish a polygon, take the sides drawn away from the sides it needs. Joining the two ends adds one side. A square corner follows the rows of dots." };
const EQ13I: IntroPart = { heading: "Equal sides", text: "Sides are equal when they are the same length. On dot paper a unit is the space between two dots next to each other: count the units along a side. A rectangle's opposite sides are equal. When all the sides are equal, count by the length of one side, once for each side; to find one side, count by it until you reach the whole length." };
const SOL13I: IntroPart = { heading: "Solid shapes", text: "A cube has 6 square faces, 12 edges and 8 vertices. A rectangular prism has the same numbers, but not all its faces are squares. A pyramid has 5 faces (1 square and 4 triangles), 8 edges and 5 vertices. A cylinder has 2 circle faces and a cone 1; a sphere has none. All three have a curved surface." };
const VEF13I: IntroPart = { heading: "Faces, edges, vertices", text: "A face is a flat side, an edge is where 2 faces meet, and a vertex is where edges meet. Some are at the back: count them too. For several shapes alike, count by the number for one shape; to compare, take the smaller number away from the bigger." };
const CUBE13I: IntroPart = { heading: "Big cubes from small cubes", text: "A cube is as long as it is wide and as tall. A big cube built from small cubes has layers: count one layer row by row, then count by that number for each layer. Some small cubes are hidden inside or at the back; to find how many are missing, take those there away from all of them." };
const TILE13I: IntroPart = { heading: "Tiling", text: "To tile a rectangle, cover it with squares of the same size: no gaps and no overlaps. The squares make rows and columns. Count by rows: add the squares of one row once for each row. Counting by columns gives the same number. The first row and the first column tell how many squares a row has and how many rows there are." };
const FR13I: IntroPart = { heading: "Halves, thirds, fourths", text: "A shape cut into 2 equal parts is cut into halves, into 3 equal parts thirds, into 4 equal parts fourths. Parts that are not the same size are not equal shares. The whole is 2 halves, 3 thirds or 4 fourths. More parts make smaller parts: a half is bigger than a third, and a third is bigger than a fourth." };
const NAME13I: IntroPart = { heading: "Naming parts", text: "Count the equal parts, then the shaded ones: say how many are shaded, then the name of the parts, like one third, two thirds or three fourths. The parts not shaded are what is left of the whole." };
const WAYS13I: IntroPart = { heading: "Different ways", text: "Equal shares can have different shapes: a square can be cut into thirds as 3 strips, or as one strip and two halves of what is left. Each part is still one third, the same size as a third cut another way. Compare sizes, not shapes." };
const CUT13I: IntroPart = { heading: "Making equal shares", text: "Cutting in strips, each cut adds one part, so there is one cut fewer than parts. A circle is cut from its middle, like a pizza, into slices of the same size. Cutting each part again into 2 makes twice as many parts. If each part has the same number of squares, count by that number for the whole; to find one part, count by it to the whole." };
const STORY13I: IntroPart = { heading: "Sharing stories", text: "Share equally: one equal part for each person, and count yourself too. What is left: the parts not eaten or given away. With several wholes, count the parts of every whole. If each part has the same number of things, count by that number for the whole." };

const T13I = {
  namePoly: [POLY13I, VERT13I, ex("A stop sign has 8 straight sides and is closed: **it is a polygon, an octagon**.")],
  countSV: [VERT13I, ex("A star shape has 10 sides, 10 vertices and 10 angles: **30 in all**. 7 octagons need 8 straws each: **56 straws**.")],
  classify: [POLY13I, SQC13I, ex("A kite shape has 4 sides: **it belongs with the quadrilaterals**, even though it is not a square.")],
  compareSV: [VERT13I, { heading: "Comparing", text: "Compare numbers of sides or vertices: how many more, take the smaller away from the bigger; how many fewer, the same. Each polygon name tells its number: triangle 3, quadrilateral 4, pentagon 5, hexagon 6." }, ex("An octagon has 8 vertices and a triangle 3: **the octagon has 5 more**.")],
  sort2D: [POLY13I, SORT13I, ex("Buttons in two rings, \"red\" and \"4 holes\": **a red button with 2 holes goes in the red ring only**.")],
  squareCorners: [SQC13I, VERT13I, ex("A page has 4 square corners, so 5 pages have **4, 8, 12, 16, 20 square corners**.")],
  draw: [DRAW13I, POLY13I, ex("An octagon needs 8 sides: with 3 drawn, **5 more sides finish it**.")],
  equalSides: [EQ13I, ex("A stop sign has 8 equal sides of 12 inches: count by 12s, **96 inches in all**.")],
  cubes: [CUBE13I, SOL13I, ex("A big cube 4 small cubes long, wide and tall has 4 layers of 16: **64 small cubes**.")],
  name3D: [SOL13I, ex("A tent shaped like a pyramid has 5 faces, 8 edges and 5 vertices: **as many faces as vertices**.")],
  countVEF: [SOL13I, VEF13I, ex("At a corner of a shoe box, 3 edges meet. **10 shoe boxes have 120 edges**.")],
  faces3D: [SOL13I, { heading: "Tracing faces", text: "Trace every flat face of a solid to see its faces: a cube gives 6 squares, a pyramid 1 square and 4 triangles, a cylinder 2 circles, a cone 1 circle, a rectangular prism 6 rectangles. The bottom face is one face only. From the faces you can tell the solid, and then its edges and vertices." }, ex("Tracing every face of 10 dice gives **60 squares**.")],
  tile: [TILE13I, ex("A floor of 7 rows of 10 tiles: **70 tiles cover it**.")],
  countSq: [TILE13I, ex("A sheet of stamps has 6 rows of 7: count by 7s, **42 stamps**. With 9 stamps in each row and 54 in all, **there are 6 rows**.")],
  identifyHTF: [FR13I, NAME13I, ex("A pizza cut into 8 equal slices: **each slice is one eighth, and the whole is 8 eighths**.")],
  makeHTF: [FR13I, CUT13I, ex("A long cake cut into 6 equal strips needs **5 cuts**.")],
  differentWays: [WAYS13I, NAME13I, ex("Two sheets of the same size, one folded into fourths in strips and one in squares: **each fourth is the same size**.")],
  identifyOne: [FR13I, NAME13I, ex("A pie in 6 equal slices with 1 slice eaten: **one sixth is eaten**.")],
  stories: [STORY13I, FR13I, ex("5 friends share a melon equally: **each gets one fifth**.")],
};

/** The chapters of Topic 13, in course order. */
export const CHAPTERS: GkChapter[] = [
  C("13.1.1", T13I.namePoly, T13.namePoly),
  C("13.1.2", T13I.countSV, T13.countSV),
  C("13.2.1", T13I.classify, T13.classify),
  C("13.2.2", T13I.compareSV, T13.compareSV),
  C("13.2.3", T13I.sort2D, T13.sort2D),
  C("13.2.4", T13I.squareCorners, T13.squareCorners),
  C("13.3.1", T13I.draw, T13.draw),
  both(C("13.3.2", T13I.equalSides, T13.equalSides), "us"),
  C("13.4.1", T13I.cubes, T13.cubes),
  C("13.4.2", T13I.name3D, T13.name3D),
  C("13.4.3", T13I.countVEF, T13.countVEF),
  C("13.4.4", T13I.faces3D, T13.faces3D),
  C("13.5.1", T13I.tile, T13.tile),
  C("13.5.2", T13I.countSq, T13.countSq),
  C("13.6.1", T13I.identifyHTF, T13.identifyHTF),
  C("13.6.2", T13I.makeHTF, T13.makeHTF),
  C("13.7.1", T13I.differentWays, T13.differentWays),
  C("13.7.2", T13I.identifyOne, T13.identifyOne),
  C("13.8.1", T13I.stories, T13.stories),
];
