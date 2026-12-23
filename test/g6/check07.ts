// Grade 6 Topic 7 (Solve Area, Surface Area, and Volume Problems): every question's answer worked out again from its words
// or its picture, every mistake checked to be wrong, and every worked line in a correction checked
// (test/math-g6.test.ts). Nothing is taken from the generators: a figure is measured from its corners (and each length
// written at it must be the drawn one), a net is folded here, and each kind of question has its own reader, which gives
// a test for an option. Exactly the right answer may pass it.
import { expect } from "vitest";
import type { Question } from "../../src/math/course";
import type { CountPic } from "../../src/render/art-count";
import { clean, ev, near, worked } from "./check03";

type Ok = (o: string) => boolean;
type M = (string | undefined)[];
type Rule = [RegExp, (m: M, q: Question) => Ok];
type XY = [number, number];
const NUM = "((?:\\d+ )?\\d+\\/\\d+|\\d+(?:\\.\\d+)?)", CO = "\\((−?\\d+), (−?\\d+)\\)", UN = "(?:centimeters?|meters?|inch(?:es)?|foot|feet)";
const TIMES = "(twice|half|one [a-z]+|\\d+ times)";
/** "#" a number, "~" a unit, "@" a point, "%%" how many times, "[w]" some words; "?" at the end of a question is its question mark */
const X = (s: string) => new RegExp(`^(?:${s.replace(/\?(?=$|\|| Answer)/g, "\\?").replace(/\.(?!\+)|\$/g, "\\$&").replace(/@/g, CO).replace(/#/g, NUM).replace(/~/g, UN).replace(/%%/g, TIMES).replace(/\[w\]/g, "[A-Za-z ]+")})$`);
const v = (t: string | undefined) => ev(t!), n = Number, sum = (l: number[]) => l.reduce((a, b) => a + b, 0), abs = Math.abs;
const times = (t: string | undefined) => { const W: Record<string, number> = { twice: 2, half: 1 / 2, "one half": 1 / 2, "one third": 1 / 3, "one fourth": 1 / 4, "one fifth": 1 / 5 }, k = W[t!] ?? parseInt(t!); expect(k > 0, `how many times: ${t}`).toBe(true); return k; };
const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a);
/** the value of an answer: a number, or a fraction or mixed number in simplest form */
const val = (o: string) => { const f = /^(?:\d+ )?(\d+)\/(\d+)$/.exec(o); expect(!!f || /^\d+(\.\d+)?$/.test(o), `a number: ${o}`).toBe(true); if (f) expect(n(f[1]) < n(f[2]) && gcd(n(f[1]), n(f[2])) === 1, `simplest form: ${o}`).toBe(true); return ev(o); };
const eq = (x: number): Ok => { expect(Number.isFinite(x) && x > 0, "a value to look for").toBe(true); return (o) => near(val(o), x); };
const cnt = (x: number): Ok => { expect(near(x, Math.round(x)), `${x} things`).toBe(true); return eq(Math.round(x)); };
const usd = (x: number): Ok => { expect(near(x * 100, Math.round(x * 100)), `whole cents: ${x}`).toBe(true); return (o) => { expect(/^\$\d+(\.\d\d)?$/.test(o), `dollars: ${o}`).toBe(true); return near(n(o.slice(1)), x); }; };
const is = (t: string): Ok => (o) => o === t;
const same = (a: number, b: number, w: string, tol = 1e-4) => expect(abs(a - b), `${w}: ${a} and ${b}`).toBeLessThan(tol * Math.max(1, abs(a)));

// ---- figures ----
type Pic<K extends string> = Extract<CountPic, { kind: K }>;
const pic = <K extends CountPic["kind"]>(p: CountPic | undefined, k: K): Pic<K> => { expect(p?.kind, "its picture").toBe(k); return p as Pic<K>; };
const loop = (p: XY[]) => abs(sum(p.map(([x, y], i) => { const [a, b] = p[(i + 1) % p.length]; return x * b - a * y; }))) / 2;
const dist = (a: XY, b: XY) => Math.hypot(a[0] - b[0], a[1] - b[1]);
/** the short unit of the figures, in the words of the question (or no unit in the words) */
const unit = (u: string, q: Question) => { if (u && new RegExp(`\\b${UN}\\b`).test(q.question)) expect(clean(q.question), "one unit").toMatch({ cm: /centimeters/, m: /(?<![a-z])meters?/, "in.": /inch/, ft: /feet|foot/ }[u] ?? /no such unit/); };
/** the number of a label, and its unit */
const label = (t: string, q: Question) => { const m = new RegExp(`^${NUM}(?: (cm|m|in\\.|ft))?$`).exec(clean(t)); expect(m, `a length: ${t}`).not.toBeNull(); unit(m![2] ?? "", q); return v(m![1]); };
/** a figure: every length written at it is the drawn one; the areas of its colors, and the length asked for */
const fig = (q: Question) => {
  const p = pic(q.pic, "afig"), A = p.polys.map(([c]) => loop(c as XY[])), ask: number[] = [];
  for (const d of p.dims ?? []) { const l = dist(d.a, d.b); if (d.t === "?") ask.push(l); else same(label(d.t, q), l, `the length ${d.t}`); }
  expect(ask.length, "one length to find at most").toBeLessThan(2);
  for (const [c, a, b] of p.rt ?? []) same(1 + ((a[0] - c[0]) * (b[0] - c[0]) + (a[1] - c[1]) * (b[1] - c[1])) / dist(a, c) / dist(b, c), 1, "a right angle");
  const of = (k: number) => sum(A.filter((_, i) => p.polys[i][1] === k));
  return { p, A, blue: of(0), orange: of(1), white: of(2), all: of(0) + of(1), len: () => { expect(ask.length, "a length to find").toBe(1); return ask[0]; } };
};
const r4 = (x: number) => Math.round(x * 1e4) / 1e4;
/** the area is the one in the words, and the answer the length with the red "?" */
const back = (A: number, q: Question, w?: string) => { const f = fig(q); same(v(w), A, "the area in the words"); return eq(r4(f.len())); };
const inside = (big: XY[], small: XY[]) => { const x = big.map((c) => c[0]), y = big.map((c) => c[1]); return small.every((c) => c[0] > Math.min(...x) && c[0] < Math.max(...x) && c[1] > Math.min(...y) && c[1] < Math.max(...y)); };

// ---- nets ----
const corners = (p: XY[]) => p.length, sides = (p: XY[]) => p.map((c, i) => dist(c, p[(i + 1) % p.length]));
const box = (p: XY[]) => ({ w: Math.max(...p.map((c) => c[0])) - Math.min(...p.map((c) => c[0])), h: Math.max(...p.map((c) => c[1])) - Math.min(...p.map((c) => c[1])), x: Math.min(...p.map((c) => c[0])), y: Math.min(...p.map((c) => c[1])) });
/** the box of a net: four rectangles in a row, and a lid and a bottom that fit */
const boxNet = (q: Question) => {
  const { p } = fig(q), R = p.polys.map(([c]) => c as XY[]); expect(R.map(corners)).toEqual([4, 4, 4, 4, 4, 4]);
  const row = R.slice(0, 4).map(box), top = R.slice(4).map(box); for (const c of R) same(loop(c), box(c).w * box(c).h, "a rectangle");
  row.forEach((b, i) => { expect([b.y, b.h]).toEqual([row[0].y, row[0].h]); if (i) same(b.x, row[i - 1].x + row[i - 1].w, "side by side"); });
  same(row[0].w, row[2].w, "equal faces"); same(row[1].w, row[3].w, "equal faces");
  expect(new Set(top.map((b) => b.y > row[0].y)).size, "one above, one below").toBe(2);
  for (const b of top) { const i = row.findIndex((s) => abs(s.x - b.x) < 1e-6); expect(i, "the lid is at a side").toBeGreaterThan(-1); same(b.w, row[i].w, "it fits"); same(b.h, row[(i + 1) % 4].w, "it fits"); expect(near(b.y, row[0].y + row[0].h) || abs(b.y + b.h - row[0].y) < 1e-6).toBe(true); }
  return { l: row[0].w, w: row[1].w, h: row[0].h };
};
/** the solid of a net, from its faces; null when it stays open */
const solidOf = (c: CountPic | undefined): string | null => {
  const p = pic(c, "afig"), P = p.polys.map(([x]) => x as XY[]), k = P.map(corners).sort((a, b) => a - b), t = k.filter((x) => x === 3).length, big = k.filter((x) => x > 3), W: Record<number, string> = { 4: "Square", 5: "Pentagonal", 6: "Hexagonal", 8: "Octagonal" };
  const eqs = (l: number[]) => l.every((s) => abs(s - l[0]) < 1e-3);
  if (t === 4 && !big.length) return "Triangular pyramid";
  if (big.length === 1 && t === big[0]) { const b = P.find((x) => x.length > 3)!; expect(eqs(sides(b)), "a regular base").toBe(true); return `${W[big[0]]} pyramid`; }
  if (t === 2 && k.join() === "3,3,4,4,4") return "Triangular prism";
  if (!t && k.join() === "4,4,4,4,4,4") return P.every((x) => eqs(sides(x))) ? "Cube" : "Rectangular prism";
  if (!t && big.length === big[big.length - 1] + 2) return `${W[big[big.length - 1]]} prism`;
  return null;
};
/** a cube rolled over the six squares: the direction in which the face on each square looks */
type V3 = [number, number, number];
const neg = (a: V3): V3 => [-a[0] || 0, -a[1] || 0, -a[2] || 0];
const fold = (c: CountPic | undefined) => {
  const p = pic(c, "afig"), S = p.polys.map(([x]) => { const b = box(x as XY[]); expect([b.w, b.h, x.length]).toEqual([1, 1, 4]); return [b.x, b.y] as XY; });
  expect([S.length, new Set(S.map(String)).size]).toEqual([6, 6]);
  const out = new Map<string, V3>(), todo: [XY, V3, V3, V3][] = [[S[0], [0, 0, -1], [1, 0, 0], [0, 1, 0]]];
  while (todo.length) { const [s, d, e, t] = todo.pop()!; if (out.has(String(s)) || !S.some((x) => String(x) === String(s))) continue; out.set(String(s), d); todo.push([[s[0] + 1, s[1]], e, neg(d), t], [[s[0] - 1, s[1]], neg(e), d, t], [[s[0], s[1] + 1], t, e, neg(d)], [[s[0], s[1] - 1], neg(t), e, d]); }
  expect(out.size, "the squares hang together").toBe(6);
  return { S, out, closes: new Set([...out.values()].map(String)).size === 6 };
};

// ---- solids ----
const GON: Record<string, number> = { triangular: 3, square: 4, pentagonal: 5, hexagonal: 6, heptagonal: 7, octagonal: 8, decagonal: 10, triangle: 3, pentagon: 5, hexagon: 6, heptagon: 7, octagon: 8, decagon: 10 };
type Fev = "faces" | "edges" | "vertices";
/** faces, edges and vertices of a prism or a pyramid on a base with k sides */
const fev = (s: string, k: number): Record<Fev, number> => (s === "prism" ? { faces: k + 2, edges: 3 * k, vertices: 2 * k } : { faces: k + 1, edges: 2 * k, vertices: k + 1 });
const named = (t: string): { s: string; k: number } => { const l = t.toLowerCase(); if (l === "cube" || l === "rectangular prism") return { s: "prism", k: 4 }; const m = /^([a-z]+) (prism|pyramid)$/.exec(l); expect(m && GON[m[1]], `a solid: ${t}`).toBeTruthy(); return { s: m![2], k: GON[m![1]] }; };
const flat = (t: string) => !/^(Cylinder|Cone|Sphere)$/.test(t);
const solidIs = (f: (c: Record<Fev, number>, s: string, k: number) => boolean): Ok => (o) => { if (!flat(o)) return false; const { s, k } = named(o); return f(fev(s, k), s, k); };
/** "2 hexagons and 6 rectangles", "4 triangles" */
const facesOf = (s: string, k: number) => { const g = Object.keys(GON).find((x) => GON[x] === k && !/(al|ar|square)$/.test(x)) ?? "square"; return s === "prism" ? (k === 3 ? ["2 triangles and 3 rectangles"] : [`2 ${g}s and ${k} rectangles`]) : k === 3 ? ["4 triangles", "4 triangles and nothing else"] : [`1 ${g} and ${k} triangles`]; };
/** what is said of a prism or a pyramid with a base of k sides */
const SAID: Record<string, (c: Record<Fev, number>, s: string, k: number) => boolean> = {
  "It has two equal, parallel bases": (_, s) => s === "prism", "It has 3 edges for each side of its base": (c, _, k) => c.edges === 3 * k, "Its number of vertices is even": (c) => c.vertices % 2 === 0,
  "It has 2 faces more than its base has sides": (c, _, k) => c.faces === k + 2, "It has as many faces as vertices": (c) => c.faces === c.vertices, "Its number of edges is even": (c) => c.edges % 2 === 0,
  "Its side faces are triangles that meet at one point": (_, s) => s === "pyramid", "It has 1 face more than its base has sides": (c, _, k) => c.faces === k + 1, "All its faces are equal": () => false,
  "Its base has 4 sides": (_, __, k) => k === 4, "It has more vertices than edges": (c) => c.vertices > c.edges, "It has at least one round face": () => false,
};
/** a box drawn with its three edges: length, width, height (the texts are the drawn numbers) */
const prism = (q: Question) => {
  const p = pic(q.pic, "prism"); expect(p.cols.length).toBe(1); unit(p.u, q); const l = p.cols[0][0], h = p.cols[0][1], w = p.w, E = p.t ? p.t.map((x) => ev(x)) : [l, w, h];
  E.forEach((x, i) => same(x, [l, w, h][i], "the text of an edge"));
  return { l: E[0], w: E[1], h: E[2], ask: p.ask === "l" ? E[0] : p.ask === "w" ? E[1] : p.ask === "h" ? E[2] : (expect(p.ask).toBeUndefined(), 0) };
};
const shell = (l: number, w: number, h: number) => 2 * (l * w + l * h + w * h);
const vol = (l: number, w: number, h: number) => l * w * h;
/** the surface of a triangular prism or a square pyramid from its labels */
const solid = (q: Question) => {
  const p = pic(q.pic, "solid6"); if (!("lab" in p)) throw new Error("a solid with labels");
  const L = p.lab, b = label(L.b, q); same(b, p.b, "the base");
  if (p.s === "spyr") { expect(p.h > p.b / 2, "the triangles meet over the base").toBe(true); if (L.h === "?") return { S: b * b + 2 * b * p.h, ask: p.h }; const h = label(L.h, q); same(h, p.h, "the height"); return { S: b * b + 2 * b * h, ask: 0 }; }
  const h = label(L.h, q), len = label(L.L!, q), left = Math.hypot(p.k, p.h), right = Math.hypot(p.b - p.k, p.h); same(h, p.h, "the height"); same(len, p.L, "the length");
  if (L.l) same(label(L.l, q), left, "the left side"); else expect(p.k === 0 || near(p.k, p.b / 2), "the left side is known").toBe(true);
  if (L.r) same(label(L.r, q), right, "the right side"); else expect(near(p.k, p.b / 2), "the right side is known").toBe(true);
  return { S: b * h + (b + r4(left) + r4(right)) * len, ask: 0 };
};
const pts = (m: M, from: number, k: number): XY[] => Array.from({ length: k }, (_, i) => [0, 1].map((j) => n(m[from + 2 * i + j]!.replace("−", "-"))) as XY);

const AREA = "What is the area, in square ~?|How many square ~ is the area?", MISS = "What is the missing length, in ~?|One length is missing. How many ~ is it?";
const GRID = X("Each small square is 1 square unit. What is the area?|Find the area. Each small square is 1 square unit.");
const NETA = X("Find the area of the whole net in square ~.|How many square ~ is the whole net?"), SURF = X("What is the surface area, in square ~?|How many square ~ is the surface area?"), VOLQ = X("What is the volume, in cubic ~?|How many cubic ~ is the volume?");
const grid: Rule = [GRID, (_, q) => { const f = fig(q); expect([f.p.grid, f.p.polys.length]).toEqual([true, 1]); return eq(f.all); }];
const area: Rule = [X(AREA), (_, q) => { const f = fig(q); expect(f.p.polys.length).toBe(1); return eq(r4(f.all)); }];
const lengthOf: Rule = [X("Area: # square ~. Which length is missing?|Area: # square ~. Find the missing length.|Area: # square ~. How high is it?"), (m, q) => back(fig(q).all, q, m[1] ?? m[2] ?? m[3])];
const expr = (x: number, not = ""): Ok => (o) => { const same_ = (a: string) => a.split(" × ").sort().join(); return near(ev(o), x) && (!not || same_(o) !== same_(not)); };
const cost = (...l: number[]) => usd(l.reduce((a, b) => a * b, 1));
const boxes3 = (m: M, i: number) => [v(m[i]), v(m[i + 1]), v(m[i + 2])] as const;

const RULES: Record<string, Rule[]> = {
  "7.1.1": [grid,
    [X("Move the orange part to the right. What is the area?|The orange part moves to the right. What is the area now?"), (_, q) => eq(fig(q).all)],
    [X("The area is (# × #). Which product is equal to it?|One way to find the area is (# × #). What is another?"), (m, q) => { const f = fig(q), e = m[1] ?? m[4]!; same(ev(e), f.all, "the product"); return expr(ev(e), e); }],
    [X("A rectangle is # units long and # units high. Its top side slides to the right, so that it leans. The base and the height do not change. What happens?"), () => is("The area stays the same, the perimeter grows")],
    [X("Four sticks make a rectangle, # by # units. [w] pushes the top stick to the side, so that the frame leans. What happens?"), () => is("The area gets smaller, the perimeter stays the same")],
    [X("A parallelogram has an area of # square units. Its base is made # times as long, and its height only %% as high. What is the new area, in square units?"), (m) => eq(v(m[1]) * v(m[2]) * times(m[3]))],
    [X("The base of a parallelogram gets # times as long, but the height is only %% of the old one. The area was # square units. How many square units is it now?"), (m) => eq(v(m[1]) * times(m[2]) * v(m[3]))],
    [X("What is the area of the blue part, in square units?|How many square units is the blue parallelogram?"), (_, q) => { const f = fig(q); expect(f.orange > 0).toBe(true); return eq(f.blue); }]],
  "7.1.2": [area, [X(MISS), (_, q) => eq(r4(fig(q).len()))],
    [X("A rhombus has an area of # square ~ and a perimeter of # ~. How many ~ is its height?"), (m) => eq(v(m[1]) / (v(m[2]) / 4))],
    [X("The perimeter of a rhombus is # ~, and its area is # square ~. What is its height, in ~?"), (m) => eq(v(m[2]) / (v(m[1]) / 4))],
    [X("A parallelogram has a base of # ~ and a height of # ~. What is its area, in square ~?|The height of a parallelogram is # ~, and its base is # ~ long. How many square ~ does it cover?"), (m) => eq(v(m[1] ?? m[3]) * v(m[2] ?? m[4]))],
    [X("(?:The base of a parallelogram is # times as long as its height.|A parallelogram has a base that is # times its height.) Its area is # square ~. How long is the (base|height), in ~?"), (m) => { const k = v(m[1] ?? m[2]), h = Math.sqrt(v(m[3]) / k); return eq(m[4] === "base" ? k * h : h); }],
    [X("A path crosses a lawn. How many square ~ are grass?|The path is white. How many square ~ are grass?"), (_, q) => { const f = fig(q); expect(f.p.polys.map((x) => x[1])).toEqual([0, 2]); return eq(f.blue - f.white); }]],
  "7.2.1": [grid,
    [X("What is the area of the orange triangle, in square units?|How many square units is the orange part?"), (_, q) => { const f = fig(q); same(f.orange, f.blue, "two halves"); return eq(f.orange); }],
    [X("The numbers are areas. What is the area of the orange part?|Two areas are given. How large is the orange area?"), (_, q) => { const f = fig(q), t = f.p.txt!.map((x) => n(x[2])), b = f.A.filter((_, i) => f.p.polys[i][1] === 0); expect([t.length, b.length]).toEqual([2, 2]); same(t[0] / t[1], b[0] / b[1], "the parts", 1e-3); return eq(Math.round((f.orange / b[0]) * t[0])); }],
    [X("Which expression gives the area of the blue triangle?|How do you find the area of this blue triangle?"), (_, q) => expr(fig(q).blue)],
    [X("Which triangle has an area of # square units?|Which of these triangles covers # square units?"), (m, q) => (o) => { const p = pic(q.optionPics?.[o], "afig"), t = /^Triangle with base (\d+) and height (\d+)$/.exec(o)!, b = box(p.polys[0][0] as XY[]); expect(p.grid).toBe(true); same(loop(p.polys[0][0] as XY[]), (n(t[1]) * n(t[2])) / 2, "the drawn triangle"); expect(b.h).toBe(n(t[2])); return near(loop(p.polys[0][0] as XY[]), v(m[1] ?? m[2])); }],
    [X("The whole area is #. What is the orange area?|Both parts together are #. How large is the orange part?"), (m, q) => { const f = fig(q); return eq(r4((v(m[1] ?? m[2]) * f.orange) / f.all)); }]],
  "7.2.2": [area, lengthOf, [X("How many ~ is the red height?|What is the red height, in ~?"), (_, q) => eq(r4(fig(q).len()))],
    [X("The base of a triangle is # ~, and its height is # ~. What is its area, in square ~?|A triangle is # ~ high on a base of # ~. How many square ~ is its area?"), (m) => eq((v(m[1] ?? m[3]) * v(m[2] ?? m[4])) / 2)],
    [X("A triangle and a parallelogram have the same area and the same (?:height|base). The (base|height) of the (triangle|parallelogram) is # ~. (?:How many ~ is|What is) the (base|height) of the (triangle|parallelogram)(?:, in ~)??"), (m) => { expect([m[1], m[2] !== m[5]]).toEqual([m[4], true]); return eq(m[5] === "triangle" ? 2 * v(m[3]) : v(m[3]) / 2); }],
    [X("The perimeter of a triangle is # ~. Two sides are # ~ long each. The height on the third side is # ~. What is the area, in square ~?"), (m) => { const c = v(m[1]) - 2 * v(m[2]); same(Math.hypot(c / 2, v(m[3])), v(m[2]), "such a triangle exists"); return eq((c * v(m[3])) / 2); }],
    [X("A triangle has two equal sides of # ~ and a perimeter of # ~. The height to its third side is # ~. How many square ~ is its area?"), (m) => { const c = v(m[2]) - 2 * v(m[1]); same(Math.hypot(c / 2, v(m[3])), v(m[1]), "such a triangle exists"); return eq((c * v(m[3])) / 2); }]],
  "7.2.3": [
    [X("A club makes # equal [w]. Each is a triangle with a base of # ~ and a height of # ~. One square ~ of cloth costs $#. How much does all the cloth cost?"), (m) => cost(v(m[1]), v(m[2]), v(m[3]) / 2, v(m[4]))],
    [X("Cloth costs $# for each square ~. How much is the cloth for # triangular [w], each with a base of # ~ and a height of # ~?"), (m) => cost(v(m[1]), v(m[2]), v(m[3]), v(m[4]) / 2)],
    [X("A field is a parallelogram with a base of # ~ and a height of # ~. One bag of seed is enough for # square ~. How many bags does the farmer need?"), (m) => cnt(Math.ceil((v(m[1]) * v(m[2])) / v(m[3]) - 1e-9))],
    [X("One can of paint covers # square ~. The floor of a hall is a parallelogram with a base of # ~ and a height of # ~. How many cans must a painter buy?"), (m) => cnt(Math.ceil((v(m[2]) * v(m[3])) / v(m[1]) - 1e-9))],
    [X("\\w+ cuts a sheet of paper, # by # ~, into equal right triangles without any waste. The two sides at the right angle are # and # ~ long. How many triangles are there?|A sheet of felt is # ~ long and # ~ wide. \\w+ cuts all of it into right triangles. Their sides at the right angle are # ~ and # ~. How many triangles does \\w+ get?"), (m) => { const [a, b, c, d] = (m[1] ? m.slice(1, 5) : m.slice(5, 9)).map((x) => v(x)); expect((a % c === 0 && b % d === 0) || (a % d === 0 && b % c === 0), "no waste").toBe(true); return cnt((2 * a * b) / (c * d)); }],
    [X("Grass for a triangular garden costs $# in all, at $# for each square ~. One side of the garden is # ~ long. How many ~ is the height to this side?"), (m) => eq((2 * v(m[1])) / v(m[2]) / v(m[3]))],
    [X("A triangular floor has a base of # ~. New tiles for it cost $# for each square ~, and $# in all. What is the height of the triangle, in ~?"), (m) => eq((2 * v(m[3])) / v(m[2]) / v(m[1]))],
    [X("One [w] is a triangle with a base of # ~ and a height of # ~. Another is a parallelogram with a base of # ~ and a height of # ~. By how many square ~ do their areas differ?|A triangular [w] has a base of # ~ and a height of # ~. A second [w] is a parallelogram, # ~ at the base and # ~ high. How many square ~ is the difference of the areas?"), (m) => { const [a, b, c, d] = (m[1] ? m.slice(1, 5) : m.slice(5, 9)).map((x) => v(x)); return eq(abs((a * b) / 2 - c * d)); }],
    [X("A patio is a parallelogram with a base of # (~) and a height of # ~. A tile is a triangle with a base of # (~) and a height of # ~. How many tiles have the same area as the patio?"), (m) => { const k = m[2] === "meters" ? 100 : 12; expect([m[2], m[5]]).toEqual(k === 100 ? ["meters", "centimeters"] : ["feet", "inches"]); return cnt((v(m[1]) * v(m[3]) * k * k) / ((v(m[4]) * v(m[6])) / 2)); }],
    [X("Triangular tiles have a base of # (~) and a height of # ~. How many of them are as large together as a parallelogram with a base of # (~) and a height of # ~?"), (m) => { const k = m[5] === "meters" ? 100 : 12; expect([m[5], m[2]]).toEqual(k === 100 ? ["meters", "centimeters"] : ["feet", "inches"]); return cnt((v(m[4]) * v(m[6]) * k * k) / ((v(m[1]) * v(m[3])) / 2)); }]],
  "7.3.1": [grid,
    [X("Both parts are equal. How many square units are blue?|The two parts are equal. What is the area of the blue part?"), (_, q) => { const f = fig(q); same(f.blue, f.orange, "equal parts"); return eq(f.blue); }],
    [X("Which expression gives the area of both triangles together?|Add the two triangles. Which expression is the whole area?"), (_, q) => expr(fig(q).all)],
    [X("What is the area of the whole trapezoid, in square units?|How many square units is the whole trapezoid?"), (_, q) => eq(fig(q).all)],
    [X("The parallel sides of a trapezoid are # and # units long. A rectangle has the same height and the same area. How long is the rectangle, in units?|A trapezoid and a rectangle are equally high and have the same area. The parallel sides of the trapezoid are # and # units. How many units long is the rectangle?"), (m) => eq((v(m[1] ?? m[3]) + v(m[2] ?? m[4])) / 2)],
    [X("Both parallel sides of a trapezoid get # units longer. The height stays # units. By how many square units does the area grow?"), (m) => eq(v(m[1]) * v(m[2]))],
    [X("The height of a trapezoid is # units and does not change. Each of the two parallel sides gets # units longer. How many square units are added to the area?"), (m) => eq(v(m[1]) * v(m[2]))],
    [X("One of the parallel sides of a trapezoid gets # units longer. The other side and the height of # units do not change. By how many square units does the area grow?"), (m) => eq((v(m[1]) * v(m[2])) / 2)]],
  "7.3.2": [area, lengthOf,
    [X("The parallel sides of a trapezoid are # ~ and # ~ long. The height is # ~. What is the area, in square ~?"), (m) => eq(((v(m[1]) + v(m[2])) * v(m[3])) / 2)],
    [X("A trapezoid is # ~ high. Its parallel sides are # and # ~ long. How many square ~ is its area?"), (m) => eq(((v(m[2]) + v(m[3])) * v(m[1])) / 2)],
    [X("The perimeter of a trapezoid is # ~. Its two slanted sides are # ~ long each, and its height is # ~. What is its area, in square ~?"), (m) => { expect(v(m[3]) < v(m[2])).toBe(true); return eq(((v(m[1]) - 2 * v(m[2])) * v(m[3])) / 2); }],
    [X("A trapezoid with two equal slanted sides of # ~ has a perimeter of # ~ and a height of # ~. How many square ~ is its area?"), (m) => { expect(v(m[3]) < v(m[1])).toBe(true); return eq(((v(m[2]) - 2 * v(m[1])) * v(m[3])) / 2); }],
    [X("(?:One of the parallel sides of a trapezoid is %% as long as the other.|In a trapezoid, the longer parallel side is %% the shorter one.) The height is # ~, and the area is # square ~. How long is the (longer|shorter) one, in ~?"), (m) => { const k = times(m[1] ?? m[2]), s = (2 * v(m[4])) / v(m[3]) / (k + 1); return eq(m[5] === "longer" ? k * s : s); }]],
  "7.3.3": [
    [X("What is the whole area, in square ~?|How many square ~ is the whole area?|Find the area of the kite in square ~.|How many square ~ is the area of this kite?|What is the area of the arrow, in square ~?|How many square ~ is the area of the arrow?|Find the area of this wall in square ~.|How many square ~ does this wall have?"), (_, q) => eq(r4(fig(q).all))],
    [X("Both parts are equal. How many square ~ are they?|What is the area of both parts, in square ~?"), (_, q) => { const f = fig(q); same(f.blue, f.orange, "equal parts"); return eq(r4(f.all)); }],
    [X("Area: # square ~. How high is the triangle?|Whole area: # square ~. Find the height."), (m, q) => back(fig(q).all, q, m[1] ?? m[2])]],
  "7.4.1": [
    [X("What is the area of the blue (?:part|frame), in square ~?|How many square ~ (?:are blue|is the blue frame)?"), (_, q) => { const f = fig(q), P = f.p.polys; expect(P.map((x) => x[1])).toEqual([0, 2]); expect(inside(P[0][0] as XY[], P[1][0] as XY[]), "the hole is inside").toBe(true); return eq(r4(f.blue - f.white)); }],
    [X("4 equal corners are cut off. What area is blue?|Find the blue area. The 4 corners are equal."), (_, q) => { const f = fig(q); expect(new Set(f.A.slice(1).map(r4)).size).toBe(1); const s = Math.max(...(f.p.dims ?? []).map((d) => label(d.t, q))); same(f.blue + f.white, s * s, "a square with cut corners"); return eq(f.blue); }],
    [X("What is the area of this rocket, in square ~?|How many square ~ is this rocket?"), (_, q) => eq(r4(fig(q).all))],
    [X("What percent of the rectangle is the orange triangle?|Which percent of the whole rectangle is orange?"), (_, q) => { const f = fig(q), P = f.p.polys, x = (100 * f.orange) / f.blue; expect(inside(P[0][0] as XY[], P[1][0] as XY[])).toBe(true); return (o) => { expect(o.endsWith("%")).toBe(true); return abs(ev(o.slice(0, -1)) - x) < 1e-3; }; }],
    [X("Blue: # square ~. How high is the triangle?|Blue: # square ~. Which length is missing?"), (m, q) => { const f = fig(q); return back(f.blue - f.white, q, m[1] ?? m[2]); }]],
  "7.4.2": [
    [X("(?:How many square units is the area of|What is the area of) this (triangle|trapezoid|kite|figure)(?:, in square units)??"), (m, q) => { const p = pic(q.pic, "quad4"), L = p.loop as XY[]; expect(L.length).toBe({ triangle: 3, trapezoid: 4, kite: 4, figure: 5 }[m[1]!]); expect(L.every(([x, y]) => abs(x) <= p.x && abs(y) <= p.y)).toBe(true); return eq(loop(L)); }],
    [X("The corners of a parallelogram are @, @, @, and @. What is its area, in square units?|A parallelogram has the corners @, @, @, and @. How many square units is its area?"), (m) => { const P = pts(m, m[1] ? 1 : 9, 4); expect([P[0][0] + P[2][0], P[0][1] + P[2][1]], "a parallelogram").toEqual([P[1][0] + P[3][0], P[1][1] + P[3][1]]); return eq(loop(P)); }],
    [X("A triangle has the corners A@ and B@. Corner C lies above the line AB, and the area is # square units. What is the y-coordinate of C?"), (m) => { const [a, b] = pts(m, 1, 2); expect(a[1]).toBe(b[1]); return eq(a[1] + (2 * v(m[5])) / abs(b[0] - a[0])); }],
    [X("Two corners of a triangle are @ and @. The third corner lies higher, at x = −?\\d+. The area is # square units. What is its y-coordinate?"), (m) => { const [a, b] = pts(m, 1, 2); expect(a[1]).toBe(b[1]); return eq(a[1] + (2 * v(m[5])) / abs(b[0] - a[0])); }]],
  "7.4.3": [
    [X("The front of a house is a rectangle, # ~ wide and # ~ high, with a triangle # ~ high on top. The door and the windows take up # square ~. How many square ~ of wall are left to paint?|A barn wall is # ~ wide. It is a rectangle up to a height of # ~, and above it is a triangle, # ~ high. # square ~ are doors. How many square ~ are painted without the doors?"), (m) => { const [a, b, c, d] = (m[1] ? m.slice(1, 5) : m.slice(5, 9)).map((x) => v(x)); return eq(a * b + (a * c) / 2 - d); }],
    [X("A [w] is a rectangle, # ~ long and # ~ wide. A [w] goes all around it, # ~ wide everywhere. How many square ~ is the area of the [w]?"), (m) => eq((v(m[1]) + 2 * v(m[3])) * (v(m[2]) + 2 * v(m[3])) - v(m[1]) * v(m[2]))],
    [X("A [w] # ~ wide runs around a [w]. The [w] is # by # ~. What is the area around the [w], in square ~?"), (m) => eq((v(m[2]) + 2 * v(m[1])) * (v(m[3]) + 2 * v(m[1])) - v(m[2]) * v(m[3]))],
    [X("A park is a rectangle, # by # ~. In it is a triangular flower bed with a base of # ~ and a height of # ~. The rest gets new grass for $# per square ~. How much does the grass cost?"), (m) => cost(v(m[1]) * v(m[2]) - (v(m[3]) * v(m[4])) / 2, v(m[5]))],
    [X("New grass costs $# per square ~. How much is it for a rectangular lawn of # by # ~, without a triangle in it that has a base of # ~ and a height of # ~?"), (m) => cost(v(m[2]) * v(m[3]) - (v(m[4]) * v(m[5])) / 2, v(m[1]))],
    [X("New floor costs $# per square ~. What is the total?|Carpet costs $# per square ~. How much is it?"), (m, q) => cost(fig(q).all, v(m[1] ?? m[2]))],
    [X("A [w] is a trapezoid. Its parallel sides are # ~ and # ~ long, and they are # ~ apart. A pond in it is a rectangle, # by # ~. How many square ~ are land?|A [w] has two parallel sides, # ~ and # ~ long, with a distance of # ~. A rectangular lake in it is # ~ long and # ~ wide. What is the area without the lake, in square ~?"), (m) => { const [a, b, h, c, d] = (m[1] ? m.slice(1, 6) : m.slice(6, 11)).map((x) => v(x)); expect(Math.min(c, d) < h && Math.max(c, d) < Math.max(a, b)).toBe(true); return eq(((a + b) * h) / 2 - c * d); }],
    [X("A flag is a rectangle, # by # ~. At one short side a triangle is cut out: its base is the whole short side, and its height is # ~. How many square ~ of cloth are in # such flags?"), (m) => { const s = Math.min(v(m[1]), v(m[2])); return eq(v(m[4]) * (v(m[1]) * v(m[2]) - (s * v(m[3])) / 2)); }],
    [X("# equal banners are rectangles, # ~ long and # ~ wide. From each short end at the bottom, a triangle as wide as the banner and # ~ high is cut out. What is the area of all banners, in square ~?"), (m) => { expect(v(m[3]) < v(m[2])).toBe(true); return eq(v(m[1]) * (v(m[2]) * v(m[3]) - (v(m[3]) * v(m[4])) / 2)); }]],
  "7.5.1": [
    [X("Which solid can you fold from this net?|Fold this net. Which solid do you get?"), (_, q) => is(solidOf(q.pic)!)],
    [X("Which net makes this solid?|You unfold this solid. Which net can you get?"), (_, q) => { const p = pic(q.pic, "solid6"); if (!("n" in p)) throw new Error("a prism or a pyramid"); return (o) => { const c = solidOf(q.optionPics?.[o]), t = /^Net with (.+)$/.exec(o)![1]; if (!c) { expect(t).toBe("1 square and 3 triangles"); return false; } const { s, k } = named(c); expect(c === "Cube" ? ["6 squares", "6 equal squares"] : c === "Rectangular prism" ? ["6 rectangles"] : facesOf(s, k), "its name fits its picture").toContain(t); return s === p.s && k === p.n; }; }],
    [X("Which shape can you fold into a cube?|Only one shape is the net of a cube. Which one?|Which shape can you (NOT) fold into a cube?|Three shapes are nets of a cube. Which one is (not)?"), (m, q) => (o) => { const f = fold(q.optionPics?.[o]), ys = [...new Set(f.S.map((s) => s[1]))].sort((a, b) => b - a).map((y) => f.S.filter((s) => s[1] === y).length); expect(o.match(/\d+/g)!.map(n), "its name fits its picture").toEqual(ys); return f.closes === !(m[1] ?? m[2]); }],
    [X("Fold the net into a cube. Which face is opposite face ([A-F])?|This net makes a cube. Which face lies across from ([A-F])?"), (m, q) => { const f = fold(q.pic), T = new Map(pic(q.pic, "afig").txt!.map(([x, y, t]) => [t, f.out.get(String([Math.floor(x), Math.floor(y)]))!])); expect([f.closes, T.size]).toEqual([true, 6]); const d = String(neg(T.get((m[1] ?? m[2])!)!)); return (o) => String(T.get(o.replace("Face ", ""))) === d; }],
    [X("Which faces are in the net of an? ([w])?|You unfold an? ([w]). Which faces does the net have?"), (m) => { const { s, k } = named((m[1] ?? m[2])!); return is(facesOf(s, k)[0]); }],
    [X("Fold this net into a box. Find its volume in cubic units.|This net makes a box. How many cubic units does it hold?"), (_, q) => { const b = boxNet(q); expect(fig(q).p.grid).toBe(true); return eq(b.l * b.w * b.h); }]],
  "7.5.2": [
    [X("How many (faces|edges|vertices) does this solid have?|Count the hidden ones, too: how many (faces|edges|vertices) are there?"), (m, q) => { const p = pic(q.pic, "solid6"); if (!("n" in p)) throw new Error("a prism or a pyramid"); return eq(fev(p.s, p.n)[(m[1] ?? m[2]) as Fev]); }],
    [X("The base of a (prism|pyramid) has # sides. How many (faces|edges|vertices) does the (?:prism|pyramid) have?|A (prism|pyramid) stands on a base with # sides. How many (faces|edges|vertices) are there in all?"), (m) => eq(fev((m[1] ?? m[4])!, v(m[2] ?? m[5]))[(m[3] ?? m[6]) as Fev])],
    [X("A (prism|pyramid) has # (faces|edges|vertices). How many sides does its base have?|How many sides does the base of a (prism|pyramid) with # (faces|edges|vertices) have?"), (m) => { const s = (m[1] ?? m[4])!, N = v(m[2] ?? m[5]), w = (m[3] ?? m[6]) as Fev, k = Array.from({ length: 60 }, (_, i) => i + 3).filter((x) => fev(s, x)[w] === N); expect(k.length).toBe(1); return eq(k[0]); }],
    [X("For solids with flat faces, faces [+] vertices = edges [+] 2. A solid has # (faces|vertices) and # (vertices|edges). How many (edges|faces|vertices) does it have?"), (m) => eq(m[5] === "edges" ? v(m[1]) + v(m[3]) - 2 : v(m[3]) + 2 - v(m[1]))],
    [X("How many (edges|vertices) do an? ([w]) and an? ([w]) have together?"), (m) => { const [a, b] = [m[2]!, m[3]!].map((t) => { const { s, k } = named(t); return fev(s, k)[m[1] as Fev]; }); return eq(a + b); }],
    [X("What is the difference between the numbers of (edges|vertices) of an? ([w]) and an? ([w])?"), (m) => { const [a, b] = [m[2]!, m[3]!].map((t) => { const { s, k } = named(t); return fev(s, k)[m[1] as Fev]; }); return eq(abs(a - b)); }],
    // a corner cut off: one face more; its one vertex goes and three come; the three sides of the new triangle are new edges
    [X("\\w+ cuts (two|three|four) small corners off an? ([w]). Each cut makes a new triangle, and the cuts do not touch. How many (faces|edges|vertices) are there now?"), (m) => { const { s, k } = named(m[2]!.replace(/ made of clay$/, "")), c = { two: 2, three: 3, four: 4 }[m[1]!]!, w = m[3] as Fev; expect(s).toBe("prism"); return eq(fev(s, k)[w] + c * { faces: 1, edges: 3, vertices: 3 - 1 }[w]); }]],
  "7.5.3": [
    [X("My faces are (\\d [^.]+). Which solid am I?|Which solid has these faces: (\\d [^.?]+)?"), (m) => (o) => { const { s, k } = named(o); return facesOf(s, k).includes((m[1] ?? m[2])!); }],
    [X("I am a prism or a pyramid with # (faces|edges|vertices) and # (faces|edges|vertices). Which solid am I?|Which solid has # (faces|edges|vertices) and # (faces|edges|vertices)?"), (m) => { const [a, x, b, y] = m[1] ? m.slice(1, 5) : m.slice(5, 9); return solidIs((c) => c[x as Fev] === v(a) && c[y as Fev] === v(b)); }],
    [X("Which solid has exactly # (faces|edges|vertices)?|One of these solids has # (faces|edges|vertices). Which one?"), (m, q) => (o) => { const { s, k } = named(o), p = pic(q.optionPics?.[o], "solid6"); expect("n" in p && [p.s, p.n], "its picture").toEqual([s, k]); return fev(s, k)[(m[2] ?? m[4]) as Fev] === v(m[1] ?? m[3]); }],
    [X("Which sentence is true for every (prism|pyramid)?|What is true for each (prism|pyramid)?"), (m) => (o) => { expect(o in SAID, `a sentence: ${o}`).toBe(true); const s = (m[1] ?? m[2])!; return [3, 4, 5, 6, 7, 8, 9].every((k) => SAID[o](fev(s, k), s, k)); }],
    [X("I am a (prism|pyramid), and (?:my|I) .+ Which solid am I?|Which (prism|pyramid) says: \".+\"?"), (m, q) => { const t = clean(q.question), w = (m[1] ?? m[2])!, a = /[Mm]y faces, edges, and vertices are (\d+) together/.exec(t), b = /I have (\d+) more edges than faces/.exec(t); expect(!!a !== !!b).toBe(true); return solidIs((c, s) => s === w && (a ? c.faces + c.edges + c.vertices === n(a[1]) : c.edges - c.faces === n(b![1]))); }],
    ...([["I have no faces, no edges, and no vertices.|However you cut me, the cut is always a circle.|Every point on me has the same distance from my center.", "Sphere"], ["I am like a pyramid, but my base is a circle.|I have one flat face, a circle, and one tip.|I have a circle at the bottom and a curved side that ends in a point.", "Cone"], ["My net is a rectangle and two equal circles.|I have two equal circles as bases and one curved side.|I am like a prism, but my two bases are circles.", "Cylinder"], ["All my 6 faces are equal squares.|I am a rectangular prism, and all my 12 edges are equal.|My net has 6 squares of the same size.", "Cube"]] as const).map(([a, b]): Rule => [X(`(?:${a}) Which solid am I?`), () => is(b)])],
  "7.6.1": [
    [SURF, (_, q) => { const p = prism(q); return eq(shell(p.l, p.w, p.h)); }],
    [X("The surface area of a cube is # square ~. How long is one edge, in ~?|All faces of a cube together have an area of # square ~. How many ~ long is an edge?"), (m) => eq(Math.sqrt(v(m[1] ?? m[2]) / 6))],
    [NETA, (_, q) => { const b = boxNet(q); return eq(shell(b.l, b.w, b.h)); }],
    [X("A [w] has no top. It is # ~ long, # ~ wide, and # ~ high. How many square ~ of [w] are in it?|How much [w] is needed for a [w] without a top, # by # ~ at the bottom and # ~ high? Answer in square ~."), (m) => { const [a, b, c] = boxes3(m, m[1] ? 1 : 4); return eq(shell(a, b, c) - a * b); }],
    [X("Surface: # square ~. Which edge is missing?|Surface area: # square ~. How high is it?"), (m, q) => { const p = prism(q); same(v(m[1] ?? m[2]), shell(p.l, p.w, p.h), "the surface area"); if (m[2]) expect(p.ask).toBe(p.h); return eq(p.ask); }],
    [X("# equal cubes with edges of # ~ are glued together in one row. What is the surface area of the new solid, in square ~?|\\w+ glues # cubes in a row. Each cube has edges of # ~. How many square ~ is the surface of the whole row?"), (m) => { const k = v(m[1] ?? m[3]), e = v(m[2] ?? m[4]); return eq(shell(k * e, e, e)); }],
    [X("The surface area of a box is # square ~. All its edges are made %% as long. What is the new surface area, in square ~?|A small box has a surface area of # square ~. A large box has edges %% as long. How many square ~ is the surface area of the large box?"), (m) => eq(v(m[1] ?? m[3]) * times(m[2] ?? m[4]) ** 2)]],
  "7.6.2": [
    [SURF, (_, q) => eq(solid(q).S)],
    [NETA, (_, q) => {
      const f = fig(q), P = f.p.polys.map((x) => x[0] as XY[]); expect(P.map(corners)).toEqual([4, 4, 4, 3, 3]);
      const R = P.slice(0, 3).map(box); R.forEach((b, i) => { same(b.h, R[0].h, "one row"); if (i) same(b.x, R[i - 1].x + R[i - 1].w, "one row"); });
      for (const t of P.slice(3)) { const s = sides(t); s.sort((a, b) => a - b).forEach((x, i) => same(x, R.map((b) => b.w).sort((a, b) => a - b)[i], "the triangle fits")); }
      return eq(r4(f.all)); }],
    [X("A tent is a triangular prism. The front and the back are triangles, # ~ wide and # ~ high. The two roof sides are each # by # ~. How many square ~ of cloth are needed (with|without) a floor?"), (m) => { const [b, h, s, L] = m.slice(1, 5).map((x) => v(x)); same(Math.hypot(b / 2, h), s, "such a tent exists"); return eq(b * h + 2 * s * L + (m[5] === "with" ? b * L : 0)); }],
    [X("A greenhouse roof stands on the ground # ~ long. Its two ends are triangles with a base of # ~ and a height of # ~, and the sloping sides are # ~ wide. How many square ~ is its surface (with|without) the floor?"), (m) => { const [L, b, h, s] = m.slice(1, 5).map((x) => v(x)); same(Math.hypot(b / 2, h), s, "such a roof exists"); return eq(b * h + 2 * s * L + (m[5] === "with" ? b * L : 0)); }],
    [X("A triangular prism has a surface area of # square ~. Its bases are right triangles with sides of #, #, and # ~. How long is the prism, in ~?"), (m) => { const [A, a, b, c] = m.slice(1, 5).map((x) => v(x)); same(Math.hypot(a, b), c, "a right angle"); return eq((A - a * b) / (a + b + c)); }],
    [X("The bases of a prism are right triangles with sides of # ~, # ~, and # ~. The surface area is # square ~. How many ~ are the bases apart?"), (m) => { const [a, b, c, A] = m.slice(1, 5).map((x) => v(x)); same(Math.hypot(a, b), c, "a right angle"); return eq((A - a * b) / (a + b + c)); }],
    [X("A straight cut makes two equal triangular prisms from a wooden block. The block is # ~ long. Its front is # by # ~, and the diagonal of the front is # ~. By how many square ~ does the surface grow in all?|A block of cheese is # ~ long. Its front is a rectangle, # by # ~, with a diagonal of # ~. It is cut along this diagonal from front to back. How many square ~ of new surface do the two pieces have together?"), (m) => { const [L, a, b, c] = (m[1] ? m.slice(1, 5) : m.slice(5, 9)).map((x) => v(x)); same(Math.hypot(a, b), c, "the diagonal"); return eq(2 * c * L); }]],
  "7.7.1": [
    [SURF, (_, q) => eq(solid(q).S)],
    [NETA, (_, q) => { const f = fig(q), P = f.p.polys.map((x) => x[0] as XY[]); expect(P.map(corners)).toEqual([4, 3, 3, 3, 3]); const a = box(P[0]).w; same(loop(P[0]), a * a, "a square"); for (const t of P.slice(1)) { const s = sides(t).sort((x, y) => x - y), e = s.filter((x) => abs(x - a) < 1e-6).length; expect(e, "it stands on the square").toBeGreaterThan(0); same(loop(t), loop(P[1]), "equal triangles"); expect((2 * loop(t)) / a, "they meet over the square").toBeGreaterThan(a / 2); } return eq(r4(f.all)); }],
    [X("How many square ~ are the 4 equal triangles?|All 4 triangles are equal. What is the net's area?"), (_, q) => { const f = fig(q); expect(f.p.polys.map((x) => x[0].length)).toEqual([3, 3, 3, 3]); expect(new Set(f.A.map(r4)).size).toBe(1); const s = f.p.polys.flatMap((x) => sides(x[0] as XY[])); expect(Math.max(...s) / Math.min(...s), "sides that are equal").toBeLessThan(1.01); return eq(r4(f.all)); }],
    [X("The roof of a tower is a pyramid on a square with sides of # ~. Each of its triangles is # ~ high. Copper for the roof costs $# per square ~. How much does the copper cost?|A square pyramid of glass stands over a hall. Its base has sides of # ~, and each glass triangle is # ~ high. Cleaning costs $# per square ~. How much is it for all the glass?"), (m) => { const [a, h, c] = boxes3(m, m[1] ? 1 : 4); expect(h > a / 2).toBe(true); return cost(2 * a * h, c); }],
    [X("Surface: # square ~. How high is one triangle?|Surface area: # square ~. Find the height."), (m, q) => { const p = solid(q); same(v(m[1] ?? m[2]), p.S, "the surface area"); return eq(p.ask); }],
    [X("A square pyramid stands on a cube and covers its top exactly. The edges of the cube are # ~ long, and each triangle of the pyramid is # ~ high. What is the surface area of the whole solid, in square ~?|A monument is a cube with a pyramid on top. The cube has edges of # ~. The pyramid covers the top of the cube, and its triangles are # ~ high. How many square ~ is the whole surface, with the bottom?"), (m) => { const a = v(m[1] ?? m[3]), h = v(m[2] ?? m[4]); expect(h > a / 2).toBe(true); return eq(5 * a * a + 2 * a * h); }]],
  "7.8.1": [
    [VOLQ, (_, q) => { const p = prism(q); return eq(p.l * p.w * p.h); }],
    [X("Each edge of a cube is # ~ long. What is its volume, in cubic ~?|A cube has edges of # ~. How many cubic ~ is its volume?"), (m) => eq(v(m[1] ?? m[2]) ** 3)],
    [X("Small cubes have edges of # ~. How many of them fill a box that is # ~ long, # ~ wide, and # ~ high?"), (m) => { const k = boxes3(m, 2).map((x) => x / v(m[1])); k.forEach((x) => same(x, Math.round(x), "whole cubes")); return cnt(k[0] * k[1] * k[2]); }],
    [X("A box is # by # by # ~. How many cubes with an edge of # ~ fit in it?"), (m) => { const k = boxes3(m, 1).map((x) => x / v(m[4])); k.forEach((x) => same(x, Math.round(x), "whole cubes")); return cnt(k[0] * k[1] * k[2]); }],
    [X("# cubes with edges of # ~ fill a box without any gaps. What is the volume of the box, in cubic ~?|A box holds exactly # small cubes. Each small cube has an edge of # ~. How many cubic ~ is the volume of the box?"), (m) => eq(v(m[1] ?? m[3]) * v(m[2] ?? m[4]) ** 3)],
    [X("Volume: # cubic ~. Which edge is missing?|The volume is # cubic ~. How high is it?"), (m, q) => { const p = prism(q); same(v(m[1] ?? m[2]), p.l * p.w * p.h, "the volume"); if (m[2]) expect(p.ask).toBe(p.h); return eq(p.ask); }],
    [X("A box has a volume of # cubic ~. In a small model, every edge is only %% as long. What is the volume of the model, in cubic ~?"), (m) => eq(v(m[1]) * times(m[2]) ** 3)],
    [X("Every edge of a box is made %% as long. The old volume was # cubic ~. What is the new volume, in cubic ~?"), (m) => eq(v(m[2]) * times(m[1]) ** 3)]],
  "7.8.2": [
    [X("Inside, a water tank is # ~ long, # ~ wide, and # ~ high. It is # full. How many cubic ~ of water are in it?|A sandbox is # by # ~, and # ~ deep. It is filled to # of its depth. How many cubic ~ of sand are in it?"), (m) => { const i = m[1] ? 1 : 5; expect(v(m[i + 3]) < 1).toBe(true); return eq(vol(...boxes3(m, i)) * v(m[i + 3])); }],
    [X("A carton is # by # by # ~. It is packed full with [w], all lying the same way, each # by # by # ~. How many [w] are in it?"), (m) => { const B = boxes3(m, 1), s = boxes3(m, 4), k = B.map((x, i) => x / s[i]); k.forEach((x) => same(x, Math.round(x), "no gaps")); return cnt(k[0] * k[1] * k[2]); }],
    [X("How many [w] of # by # by # ~ fill a carton of # by # by # ~ without any gaps?"), (m) => { const s = boxes3(m, 1), B = boxes3(m, 4), k = B.map((x, i) => x / s[i]); k.forEach((x) => same(x, Math.round(x), "no gaps")); return cnt(k[0] * k[1] * k[2]); }],
    [X("A slab of [w] is # ~ long, # ~ wide, and # ~ thick. One cubic ~ costs $#. How much does the slab cost?"), (m) => cost(vol(...boxes3(m, 1)), v(m[4]))],
    [X("One cubic ~ of [w] costs $#. What is the price of a block of # by # by # ~?"), (m) => cost(vol(...boxes3(m, 2)), v(m[1]))],
    [X("\\w+ pours # cubic ~ of water into an empty tank. The bottom of the tank is # ~ long and # ~ wide. How many ~ deep is the water?"), (m) => eq(v(m[1]) / v(m[2]) / v(m[3]))],
    [X("The bottom of an empty aquarium is # by # ~. \\w+ fills in # cubic ~ of water. How high does the water stand, in ~?"), (m) => eq(v(m[3]) / v(m[1]) / v(m[2]))],
    [X("A pit is # ~ long, # ~ wide, and # ~ deep. A truck carries # cubic ~ of earth at a time. How many trips are needed to take all the earth away?|Workers dig out a cellar of # by # ~, # ~ deep. One truck holds # cubic ~ of earth. How many truckloads is that?"), (m) => { const i = m[1] ? 1 : 5; return cnt(Math.ceil(vol(...boxes3(m, i)) / v(m[i + 3]) - 1e-9)); }],
    [X("A wooden box has no lid. Outside it is # ~ long, # ~ wide, and # ~ high. The bottom and the sides are # ~ thick. How many cubic ~ of sand fit in it?"), (m) => { const [a, b, h] = boxes3(m, 1), k = v(m[4]); return eq((a - 2 * k) * (b - 2 * k) * (h - k)); }],
    [X("A concrete flower box is open at the top. Its walls and its bottom are # ~ thick. Outside it is # by # ~, and # ~ high. How many cubic ~ of soil fill it?"), (m) => { const [a, b, h] = boxes3(m, 2), k = v(m[1]); return eq((a - 2 * k) * (b - 2 * k) * (h - k)); }]],
  "7.8.3": [
    [VOLQ, (_, q) => { const p = prism(q); return eq(p.l * p.w * p.h); }],
    [X("The surface area of a cube is # square ~. What is its volume, in cubic ~?|A cube has a surface area of # square ~. How many cubic ~ is its volume?"), (m) => eq(Math.sqrt(v(m[1] ?? m[2]) / 6) ** 3)],
    [X("Fold the net. How many cubic ~ is the box?|Fold it into a box. Find the volume in cubic ~."), (_, q) => { const b = boxNet(q); return eq(b.l * b.w * b.h); }],
    [X("Volume: # cubic ~. Which edge is missing?|Volume: # cubic ~. Find the missing edge."), (m, q) => { const p = prism(q); same(v(m[1] ?? m[2]), p.l * p.w * p.h, "the volume"); return eq(p.ask); }],
    [X("The volume of a box is # cubic ~. A new box is #% longer, but #% lower, and just as wide. What is its volume, in cubic ~?|A box of # cubic ~ gets a new shape: its length grows by #%, its height shrinks by #%, and its width stays the same. How many cubic ~ is the new volume?"), (m) => { const [V, p, q] = boxes3(m, m[1] ? 1 : 4); return eq((V * (100 + p) * (100 - q)) / 10000); }],
    [X("The front of a box has an area of # square ~, and the top has # square ~. The box is # ~ long. What is its volume, in cubic ~?"), (m) => eq((v(m[1]) * v(m[2])) / v(m[3]))],
    [X("A box is # ~ long. Its top has an area of # square ~, and its front has # square ~. How many cubic ~ is the volume?"), (m) => eq((v(m[2]) * v(m[3])) / v(m[1]))]],
};

export function checkT7(q: Question, id: string): boolean | null {
  const t = clean(q.question); let ok: Ok | undefined;
  for (const [r, f] of RULES[id.slice(3).split("/")[0]] ?? []) { const m = r.exec(t); if (m) { ok = f(m, q); break; } }
  if (!ok) return null;
  const key = (o: string) => (q.optionPics ? o : clean(o));
  expect(ok(key(q.answer)), `${q.question} => ${q.answer}`).toBe(true);
  for (const w of q.wrong) expect(ok(key(w.option)), `a second right answer: ${q.question} => ${w.option}`).toBe(false);
  // no text with a broken number, and every worked line is true
  for (const s of [q.right, ...q.wrong.map((w) => w.text)]) { const c = clean(s); expect(/NaN|undefined|Infinity/.test(c), s).toBe(false); worked(c); }
  return true;
}
