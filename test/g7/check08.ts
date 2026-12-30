// Grade 7 Topic 8 (Solve Problems Involving Geometry): every question's answer worked out again from its words or its picture,
// every mistake checked to be wrong, and every worked line in a correction checked (test/math-g7.test.ts). Nothing is taken from
// the generators: figures and angles are measured from their corners and directions (and each number written at them must be the
// drawn one), equations are solved from the picture, segments of a circle are judged by where their ends lie, and a cut is named
// from the solid and the way it is cut. Each kind of question has its own reader, which gives a test for an option. Exactly the
// right answer may pass it.
import { expect } from "vitest";
import type { Question } from "../../src/math/course";
import type { CountPic } from "../../src/render/art-count";
import { clean, ev, near, worked } from "../g6/check03";

type Ok = (o: string) => boolean;
type XY = [number, number];
/** n: the numbers of the question, u: its units (one form for "meter" and "meters"), w: its other words, in their order */
type Got = { n: number[]; u: string[]; w: string[]; q: Question };
type Rule = [RegExp, (g: Got) => Ok];
const PI = 3.14, abs = Math.abs, sum = (l: number[]) => l.reduce((a, b) => a + b, 0), r6 = (x: number) => Math.round(x * 1e6) / 1e6;
const NUM = "(?:\\d+ )?\\d+(?:\\.\\d+)?(?:\\/\\d+)?", UN = "millimeters?|centimeters?|kilometers?|meters?|inch(?:es)?|foot|feet|yards?|miles?";
/** "#" a number, "~" a unit, "{a|b}" one of these words, "[w]" some words, "^" a point; "|" two forms of a question */
const X = (s: string) => new RegExp(`^(?:${s.split("||").map((t) => t.replace(/[.?$()]/g, "\\$&").replace(/\^/g, "\\((−?\\d+), (−?\\d+)\\)").replace(/#/g, `(${NUM})`).replace(/~/g, `(${UN})`).replace(/\{/g, "(").replace(/\}/g, ")").replace(/\[w\]/g, "[A-Za-z -]+")).join("|")})$`);
const ONE: Record<string, string> = { inches: "inch", feet: "foot" }, one = (u: string) => ONE[u] ?? u.replace(/s$/, "");
const got = (m: RegExpExecArray, q: Question): Got => {
  const g: Got = { n: [], u: [], w: [], q };
  for (const t of m.slice(1)) { if (t === undefined) continue; if (new RegExp(`^−?${NUM}$`).test(t)) g.n.push(ev(t.replace("−", "-").replace(/^-(.*)/, "0 − $1"))); else if (new RegExp(`^(?:${UN})$`).test(t)) g.u.push(one(t)); else g.w.push(t); }
  return g;
};
const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a);
/** the value of an option: "12.5", "1/125", "$3.50", "36π", "48°" */
const val = (o: string, end = "") => {
  expect(o.endsWith(end) && new RegExp(`^\\$?${NUM}$`).test(o.slice(0, o.length - end.length)), `a number${end ? ` with ${end}` : ""}: ${o}`).toBe(true);
  const f = /^(\d+)\/(\d+)$/.exec(o); if (f) expect(gcd(+f[1], +f[2]), `simplest form: ${o}`).toBe(1);
  return ev(o.slice(0, o.length - end.length).replace("$", ""));
};
const pos = (x: number) => { expect(Number.isFinite(x) && x > 0, `a value to look for: ${x}`).toBe(true); return r6(x); };
const eq = (x: number, end = ""): Ok => { const v = pos(x); return (o) => { expect(o.startsWith("$")).toBe(false); return near(val(o, end), v); }; };
const deg = (x: number) => eq(x, "°"), pi = (x: number) => eq(x, "π");
const usd = (x: number): Ok => { const v = pos(x); return (o) => { expect(/^\$\d+(\.\d\d)?$/.test(o), `dollars: ${o}`).toBe(true); return near(val(o), v); }; };
const whole = (x: number): Ok => { expect(near(x, Math.round(x)), `${x} things`).toBe(true); return eq(Math.round(x)); };
const is = (t: string): Ok => (o) => o === t;
const same = (a: number, b: number, w: string) => expect(abs(a - b), `${w}: ${a} and ${b}`).toBeLessThan(1e-4 * Math.max(1, abs(a)));
/** the units in their order: equal letters are equal units, other letters other ones */
const U = (g: Got, p: string) => { expect(g.u.length, `units: ${g.u}`).toBe(p.length); g.u.forEach((x, i) => g.u.forEach((y, j) => expect(x === y, `units ${g.u}`).toBe(p[i] === p[j]))); };
const PER: Record<string, number> = { "meter centimeter": 100, "foot inch": 12 };

// ---- pictures ----
type Pic<K extends string> = Extract<CountPic, { kind: K }>;
const pic = <K extends CountPic["kind"]>(p: CountPic | undefined, k: K): Pic<K> => { expect(p?.kind, "its picture").toBe(k); return p as Pic<K>; };
const dist = (a: XY, b: XY) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const loop = (p: XY[]) => abs(sum(p.map(([x, y], i) => { const [a, b] = p[(i + 1) % p.length]; return x * b - a * y; }))) / 2;
/** the number of a label; its unit is the one of the question */
const label = (t: string, q: Question) => {
  const m = /^(\d+(?:\.\d+)?) (cm|m|in\.|ft)$/.exec(clean(t)); expect(m, `a length: ${t}`).not.toBeNull();
  if (new RegExp(`\\b(?:${UN})\\b`).test(q.question)) expect(clean(q.question), "one unit").toMatch({ cm: /centimeters/, m: /(?<![a-z])meters?/, "in.": /inch/, ft: /feet|foot/ }[m![2]]!);
  return Number(m![1]);
};
const fig = (q: Question) => {
  const p = pic(q.pic, "afig"), A = p.polys.map(([c]) => loop(c as XY[])), ask: number[] = []; let told = 0;
  for (const d of p.dims ?? []) { const l = dist(d.a, d.b); if (d.t === "?") ask.push(l); else { same(label(d.t, q), l, `the length ${d.t}`); told++; } }
  for (const [c, a, b] of p.rt ?? []) same(1 + ((a[0] - c[0]) * (b[0] - c[0]) + (a[1] - c[1]) * (b[1] - c[1])) / dist(a, c) / dist(b, c), 1, "a right angle");
  const of = (k: number) => sum(A.filter((_, i) => p.polys[i][1] === k));
  return { p, A, told, blue: of(0), orange: of(1), white: of(2), len: () => { expect(ask.length, "a length to find").toBe(1); return ask[0]; } };
};
/** a circle picture: its lengths, each written at it as it is */
const circ = (q: Question, s: string) => { const p = pic(q.pic, "circ"); expect(p.s).toBe(s); p.t.forEach((t, i) => same(label(t, q), p.by === "d" && !i ? 2 * p.q[0] : p.q[i], "the length")); expect(p.t.length).toBe(p.q.length); return p.q; };
type Solid = { s: string; b: number; h: number; k: number; L: number; lab: Record<string, string | undefined> };
const solid = (q: Question) => pic(q.pic, "solid6") as unknown as Solid;
const wedge = (q: Question, L?: "?") => {
  const p = solid(q), l = p.lab; expect(p.s).toBe("wedge");
  same(label(l.b!, q), p.b, "base"); same(label(l.h!, q), p.h, "height"); if (L) expect(l.L).toBe("?"); else same(label(l.L!, q), p.L, "length");
  if (l.r) same(label(l.r, q), Math.hypot(p.b - p.k, p.h), "the slanted side"); if (l.l) same(label(l.l, q), Math.hypot(p.k, p.h), "the slanted side");
  return { b: p.b, h: p.h, L: p.L, c: Math.hypot(p.b, p.h), right: !p.k };
};
const wrap = (a: number) => ((a % 360) + 360) % 360;
/** the angles of a picture with rays: from ray i to ray j, turning left */
const rays = (q: Question) => {
  const p = pic(q.pic, "rays"), D = p.dirs, w = (i: number, j: number) => wrap(D[j] - D[i]);
  for (const i of p.rt ?? []) expect(D.some((_, j) => near(w(i, j), 90)), "a right angle where it is marked").toBe(true);
  return { p, D, w, labs: p.labs.map(([i, j, t]) => ({ i, j, t: clean(t), v: w(i, j) })), ask: () => { const l = p.labs.filter((x) => x[2] === "?"); expect(l.length).toBe(1); return w(l[0][0], l[0][1]); } };
};
type An = { i: number; j: number };
const opp = (D: number[], a: An, b: An) => near(wrap(D[b.i] - D[a.i]), 180) && near(wrap(D[b.j] - D[a.j]), 180);
/** a right angle in a picture must be marked; a straight line is seen */
const known90 = (p: Pic<"rays">, a: number) => expect((p.rt ?? []).some((i) => [0, 90, 180, 270].some((k) => near(wrap(p.dirs[i] - a), k))), "the right angle is marked").toBe(true);
/** "3x − 9", "36", "4x" as [3, −9], [0, 36], [4, 0] */
const lin = (t: string): [number, number] => { const m = /^(?:(\d*)x)?(?: ?([+−])? ?(\d+))?$/.exec(t); expect(m && t, `an expression: ${t}`).toBeTruthy(); return [t.includes("x") ? Number(m![1] || 1) : 0, (m![2] === "−" ? -1 : 1) * Number(m![3] ?? 0)]; };
const bare = (t: string) => t.replace(/^\((.+)\)°$/, "$1").replace(/°$/, "");
/** two angles with expressions: how they lie, the equation, and x (the drawn angles must fit it) */
const two = (q: Question) => {
  const { p, D, labs } = rays(q); expect(labs.length).toBe(2); const [a, b] = labs, [e, f] = labs.map((l) => bare(l.t)), [m, n] = [lin(e), lin(f)];
  const T = opp(D, a, b) ? 0 : a.v + b.v; if (T) { expect(a.j === b.i, "side by side").toBe(true); expect([90, 180].some((t) => near(t, T)), `the sum ${T}`).toBe(true); if (near(T, 90)) known90(p, D[a.i]); }
  const x = T ? (T - m[1] - n[1]) / (m[0] + n[0]) : (n[1] - m[1]) / (m[0] - n[0]);
  same(m[0] * x + m[1], a.v, "the drawn angle"); same(n[0] * x + n[1], b.v, "the drawn angle"); expect(Number.isInteger(r6(x))).toBe(true);
  return { x: r6(x), T: Math.round(T), e, f, val: (t: string) => { const l = lin(bare(t)); return l[0] * x + l[1]; } };
};
/** a circle with named points: what a segment is */
const seg = (q: Question) => {
  const p = pic(q.pic, "parts"), P = new Map(p.pts.map(([n, d, r]) => [n, { d, r }])), S = p.seg.map(([a, b]) => a + b);
  const kind = (o: string) => {
    const s = S.find((x) => x === o || x === o[1] + o[0]); expect(s, `a drawn segment: ${o}`).toBeTruthy(); const c = s!.includes("O"), [a, b] = [...s!].filter((x) => x !== "O").map((x) => P.get(x)!);
    if (c) return near(a.r, 1) ? "radius" : "none"; if (!near(a.r, 1) || !near(b.r, 1)) return "none";
    return near(wrap(a.d - b.d), 180) ? "diameter" : "chord";
  };
  return { p, P, kind };
};
const PT = /^\((−?\d+), (−?\d+)\)$/, point = (o: string): XY => { const m = PT.exec(o); expect(m, `a point: ${o}`).not.toBeNull(); return [m![1], m![2]].map((x) => Number(x.replace("−", "-"))) as XY; };
const at = ([x, y]: XY): Ok => (o) => { const [a, b] = point(o); return a === x && b === y; };

// ---- figures with conditions ----
const shape = (c: CountPic) => {
  const p = (pic(c, "afig").polys[0][0]) as XY[]; expect(p.length).toBe(4); const v = p.map((a, i): XY => { const b = p[(i + 1) % 4]; return [b[0] - a[0], b[1] - a[1]]; }), cross = (a: XY, b: XY) => a[0] * b[1] - a[1] * b[0], dot = (a: XY, b: XY) => a[0] * b[0] + a[1] * b[1];
  return { par: [0, 1].filter((i) => cross(v[i], v[i + 2]) === 0).length, rt: v.filter((a, i) => dot(a, v[(i + 1) % 4]) === 0).length, eq: v.every((a) => dot(a, a) === dot(v[0], v[0])) };
};
type Sh = ReturnType<typeof shape>;
const COND: Record<string, (s: Sh) => boolean> = {
  "exactly 1 pair of parallel sides": (s) => s.par === 1, "2 pairs of parallel sides and no right angle": (s) => s.par === 2 && !s.rt, "4 equal angles, but not 4 equal sides": (s) => s.rt === 4 && !s.eq,
  "4 equal sides, but no right angle": (s) => s.eq && !s.rt, "no parallel sides": (s) => !s.par, "exactly 2 right angles": (s) => s.rt === 2, "exactly 1 right angle": (s) => s.rt === 1,
};
const NAMED: Record<string, (s: Sh) => boolean> = {
  Rectangle: (s) => s.rt === 4 && !s.eq, Square: (s) => s.rt === 4 && s.eq, Parallelogram: (s) => s.par === 2 && !s.rt, Rhombus: (s) => s.par === 2 && s.eq && !s.rt, Trapezoid: (s) => s.par === 1 && !s.rt,
  "Trapezoid with right angles": (s) => s.par === 1 && s.rt === 2, Kite: (s) => !s.par && !s.rt, "Quadrilateral with one right angle": (s) => !s.par && s.rt === 1,
};
const drawing = (g: Got): Ok => { const f = COND[g.w[0]]; expect(f, g.w[0]).toBeTruthy(); return (o) => { const k = Object.keys(g.q.optionPics!).find((x) => clean(x) === o)!, s = shape(g.q.optionPics![k]); expect(NAMED[o]?.(s), `it is a ${o}`).toBe(true); return f(s); }; };
const sides = (o: string) => { expect(/^\d+(, \d+)+$/.test(o), `lengths: ${o}`).toBe(true); return o.split(", ").map(Number); };
const closes = (l: number[]) => 2 * Math.max(...l) < sum(l);
/** how many figures fit: 0, 1 or many, from the kind of figure and what is given */
const howMany = (what: string, t: string): number => {
  const n = (t.match(/\d+(?:\.\d+)?/g) ?? []).map(Number); let m: RegExpExecArray | null;
  if (what === "triangles") {
    if (/^sides of \d+, \d+, and \d+ units$/.test(t)) return closes(n) ? 1 : 0;
    if (/^angles of \d+°, \d+°, and \d+°$/.test(t)) return sum(n) === 180 ? 3 : 0;
    if (/^an angle of \d+° and one of \d+°$/.test(t)) return n[0] + n[1] < 180 ? 3 : 0;
    if (/^angles of \d+° and \d+°, and a side of \d+ units between them$/.test(t)) return n[0] + n[1] < 180 ? 1 : 0;
    if (/^two sides of \d+ and \d+ units and an angle of \d+° between them$/.test(t)) return n[2] < 180 ? 1 : 0;
    if (/^two sides of \d+ and \d+ units$/.test(t)) return 3;
  }
  if (what === "rhombuses" && /^sides of \d+ units$/.test(t)) return 3;
  if (what === "rectangles") return /^sides of \d+ and \d+ units$/.test(t) ? 1 : /^a perimeter of \d+ units$/.test(t) ? 3 : NaN;
  if (what === "squares" && /^a perimeter of \d+ units$/.test(t)) return 1;
  if (what === "trapezoids" && /^parallel sides of \d+ and \d+ units$/.test(t)) return n[0] !== n[1] ? 3 : NaN;
  if (what === "parallelograms") { if (/^sides of \d+ and \d+ units$/.test(t)) return 3; if (/^sides of \d+ and \d+ units and an angle of \d+°$/.test(t)) return 1; if (/^one angle of \d+° and one of \d+°$/.test(t)) return n[0] === n[1] || n[0] + n[1] === 180 ? 3 : 0; }
  if (what === "quadrilaterals") { if ((m = /^exactly (\d) right angles$/.exec(t))) return m[1] === "3" ? 0 : NaN; if (/^4 angles greater than \d+°$/.test(t)) return n[1] >= 90 ? 0 : 3; }
  return NaN;
};
const count = (g: Got): Ok => { const k = howMany(g.w[0], g.w[1]); expect([0, 1, 3], `figures with ${g.w[1]}`).toContain(k); return is(k === 0 ? "None" : k === 1 ? "Exactly one" : "More than two"); };

// ---- cuts ----
const SOLID = ["cube", "box", "tri", "hex", "pyr4", "pyr3", "cyl", "cone", "ball"], WORD = ["cube", "rectangular prism", "triangular prism", "hexagonal prism", "square pyramid", "triangular pyramid", "cylinder", "cone", "sphere"];
const CUT: Record<string, Record<string, string>> = {
  flat: { cube: "Square", box: "Rectangle", tri: "Triangle", hex: "Hexagon", pyr4: "Square", pyr3: "Triangle", cyl: "Circle", cone: "Circle", ball: "Circle" },
  up: { cube: "Square", box: "Rectangle", tri: "Rectangle", hex: "Rectangle", pyr4: "Triangle", pyr3: "Triangle", cyl: "Rectangle", cone: "Triangle", ball: "Circle" },
  off: { pyr4: "Trapezoid" }, corner: { cube: "Triangle", box: "Triangle" }, slant: { cyl: "Oval", cone: "Oval" },
};
/** a more general name of the same shape must not be a wrong option */
const cutIs = (s: string, c: string, all: string[]): Ok => { const a = CUT[c]?.[s]; expect(a, `a cut ${s} ${c}`).toBeTruthy(); const also: Record<string, string[]> = { Square: ["Rectangle", "Parallelogram", "Rhombus"], Rectangle: ["Parallelogram", "Square"], Circle: ["Oval"] }; for (const x of also[a] ?? []) expect(all, "another name of it").not.toContain(x); return is(a); };
const CAN: Record<string, (s: string) => boolean> = {
  cube: (s) => ["Triangle", "Square", "Rectangle", "Pentagon", "Hexagon", "Trapezoid"].includes(s), "square pyramid": (s) => ["Triangle", "Square", "Trapezoid", "Pentagon"].includes(s), cone: (s) => ["Triangle", "Circle", "Oval"].includes(s),
  cylinder: (s) => ["Rectangle", "Circle", "Oval"].includes(s), "triangular prism": (s) => ["Triangle", "Rectangle", "Trapezoid", "Pentagon"].includes(s),
};
const CLUE: Record<string, string> = { "very cut is a circle": "Sphere", "uts parallel to the base are circles that get smaller toward the top": "Cone", "uts parallel to the base are equal circles": "Cylinder", "uts parallel to the base are squares that get smaller toward the top": "Square pyramid", "uts parallel to the base are equal triangles": "Triangular prism", "uts parallel to the base are triangles that get smaller toward the top": "Triangular pyramid", "uts parallel to any face are equal squares": "Cube", "uts parallel to the base are equal hexagons": "Hexagonal prism" };
const PARTS: Record<string, string> = { "the point with the same distance to all points on the circle": "Center", "a segment from the center to a point on the circle": "Radius", "a chord that goes through the center": "Diameter", "any segment with both ends on the circle": "Chord", "the distance around the circle": "Circumference", "a part of the circle between two of its points": "Arc" };
const TRUTH = ["Vertical angles always have the same measure", "Two supplementary angles can both be right angles", "Complementary angles do not have to share a side", "Two equal supplementary angles are right angles", "Both angles of a complementary pair are acute", "Two adjacent angles share a side and a vertex"];
const LIES = ["Two acute angles can be a supplementary pair", "Supplementary angles always lie next to each other", "Two adjacent angles always make 180° together", "Two vertical angles always have a side in common", "An obtuse angle can be part of a complementary pair", "Two vertical angles always make 90° together", "Two obtuse angles can be a supplementary pair"];
const TOTAL = (t: string) => { expect(["complement", "supplement"], t).toContain(t.replace(/ary$/, "")); return t.startsWith("c") ? 90 : 180; };
const ring = (a: number, b: number) => PI * abs(a * a - b * b);
const P3 = "Use 3.14 for π.", P7 = "Use 22/7 for π.";
const box = (g: Got, l: number[]) => { const [a, b, c] = l, k = g.w[0]; return eq(k === "base" ? a * b : k === "front" ? a * c : b * c); };

const RULES: Rule[] = [
  // ---- 8.1.1 ----
  [X("The scale of [w] is # ~ = # ~. The [w] is # ~ long in the drawing. How many ~ long is the real [w]?"), (g) => { U(g, "abab"); const [a, k, c] = g.n; return eq((c * k) / a); }],
  [X("The scale of [w] is # ~ = # ~. How many ~ long is the real [w] if it measures # ~ in the drawing?"), (g) => { U(g, "abba"); const [a, k, c] = g.n; return eq((c * k) / a); }],
  [X("A real [w] is # ~ long. How many ~ long is it in [w] with the scale # ~ = # ~?"), (g) => { U(g, "abba"); const [R, a, k] = g.n; return eq((R * a) / k); }],
  [X("A real [w] is # ~ long. You make [w] with the scale # ~ = # ~. How many ~ long do you draw the [w]?"), (g) => { U(g, "abab"); const [R, a, k] = g.n; return eq((R * a) / k); }],
  [X("# {cm|in.|m|ft} = # {m|ft|yd|mi|km}. Find the real area in square ~.||Scale: # {cm|in.|m|ft} = # {m|ft|yd|mi|km}. Real area, in square ~?"), (g) => {
    const p = pic(g.q.pic, "afig"), c = p.polys[0][0] as XY[]; expect(p.polys.length).toBe(1); for (const d of p.dims!) { const m = /^(\d+(?:\.\d+)?) (\S+)$/.exec(clean(d.t))!; expect(m[2]).toBe(g.w[0]); same(Number(m[1]), dist(d.a, d.b), "the length"); }
    expect(p.dims!.length).toBe(2); expect(g.u[0]).toBe({ m: "meter", ft: "foot", yd: "yard", mi: "mile", km: "kilometer" }[g.w[1]]); return eq(loop(c) * (g.n[1] / g.n[0]) ** 2);
  }],
  [X("[w] shows # ~ as # ~. How many ~ long is [w] that measures # ~ on this map?||[w] shows # ~ as # ~. The [w] is # ~ long on this map. How many ~ is it really?"), (g) => { expect(g.u[3 - g.u.lastIndexOf(g.u[1])] !== undefined && new Set(g.u).size).toBe(2); const [k, a, c] = g.n, real = g.u[0]; expect(g.u.filter((x) => x === real).length).toBe(2); expect(/How many (\w+)/.exec(g.q.question)![1].startsWith(real.slice(0, 3)), "asked in the real unit").toBe(true); return eq((c * k) / a); }],
  [X("In [w] with the scale # ~ = # ~, the [w] is # ~ long. How many ~ long is it in a new drawing with the scale # ~ = # ~?"), (g) => { U(g, "abaaab"); const [a, k, c, b, l] = g.n; return eq((((c * k) / a) * b) / l); }],
  [X("In [w] with the scale # ~ = # ~, the [w] is # ~ long. [w] draws it again with the scale # ~ = # ~. How many ~ long is the [w] now?"), (g) => { U(g, "abaaba"); const [a, k, c, b, l] = g.n; return eq((((c * k) / a) * b) / l); }],
  [X("On a road map, # ~ show # ~. A tour has three parts: #, #, and # ~. A [w] drives # ~ per hour. How many hours does the tour take?"), (g) => { U(g, "abab"); const [a, k, x, y, z, v] = g.n; return eq((((x + y + z) * k) / a) / v); }],
  [X("On a road map, # ~ show # ~. A [w] goes # ~ per hour. How many hours does it need for three roads of #, #, and # ~ on the map?"), (g) => { U(g, "abba"); const [a, k, v, x, y, z] = g.n; return eq((((x + y + z) * k) / a) / v); }],
  [X("A road of # ~ is # ~ long on a map. Another road is # ~ long on the same map. How many ~ long is it really?"), (g) => { U(g, "abba"); const [R, c, e] = g.n; return eq((R / c) * e); }],
  [X("A road of # ~ is # ~ long on a map. How many ~ is a second road if it measures # ~ on this map?"), (g) => { U(g, "abab"); const [R, c, e] = g.n; return eq((R / c) * e); }],
  // ---- 8.1.2 ----
  [X("[w] is # ~ wide. A copy of it on [w] is # ~ wide. {What is the scale factor|By which factor was the [w] scaled}?"), (g) => { U(g, "aa"); return eq(g.n[1] / g.n[0]); }],
  [X("[w] is scaled by the factor # for [w]. One side of the [w] is # ~ long. How many ~ long is this side on the [w]?"), (g) => { U(g, "aa"); return eq(g.n[0] * g.n[1]); }],
  [X("[w] has a side of # ~. How many ~ long is it on [w] if the scale factor is #?"), (g) => { U(g, "aa"); return eq(g.n[0] * g.n[1]); }],
  [X("Orange is a scale copy of blue. Which length is missing?||The orange figure is a scale copy. Find the missing length."), ({ q }) => { const f = fig(q), [a, b] = f.p.polys.map(([c]) => c as XY[]), k = dist(b[0], b[1]) / dist(a[0], a[1]); expect(f.told).toBe(3); a.forEach((c, i) => a.forEach((d, j) => same(dist(b[i], b[j]), k * dist(c, d), "a scale copy"))); return eq(f.len()); }],
  [X("A model [w] is # ~ long. The real one is # ~ long. {What is the scale factor from the real one to the model|By which scale factor was the real one made smaller}?"), (g) => { const k = PER[`${g.u[1]} ${g.u[0]}`]; expect(k, `${g.u}`).toBeTruthy(); return (o) => near(val(o), g.n[0] / (g.n[1] * k)); }],
  [X("A [w] has an area of # square ~. A copy is made with the scale factor #. What is the area of the copy, in square ~?"), (g) => { U(g, "aa"); return eq(g.n[0] * g.n[1] ** 2); }],
  [X("The scale factor from a [w] to its copy is #. The [w] covers # square ~. How many square ~ does the copy cover?"), (g) => { U(g, "aa"); return eq(g.n[1] * g.n[0] ** 2); }],
  [X("[w] copies a picture with the scale factor #, and then copies the copy with the scale factor #. The last picture is # ~ wide. How many ~ wide is the first one?||A picture is scaled by #, and the result is scaled by #. Now it is # ~ wide. How many ~ wide was it at the start?"), (g) => { U(g, "aa"); return eq(g.n[2] / g.n[1] / g.n[0]); }],
  [X("A figure has an area of # square ~. Its scale copy has an area of # square ~. What is the scale factor of the lengths?||The area of a figure is # square ~, and the area of its scale copy is # square ~. By which factor were the sides scaled?"), (g) => { U(g, "aa"); return eq(Math.sqrt(g.n[1] / g.n[0])); }],
  // ---- 8.2.1 ----
  [/^Which drawing has (.+)\?$/, drawing], [/^You draw a figure with (.+)\. Which one fits\?$/, drawing],
  [X("You draw a {parallelogram|rhombus} with one angle of #°. What are the next three angles, going around?||One corner of a {rhombus|parallelogram} has #°. Which angles do the next three corners have, in order?"), ({ n: [a] }) => { expect(a > 0 && a < 180 && a !== 90).toBe(true); return is(`${180 - a}°, ${a}°, ${180 - a}°`); }],
  [X("Draw the parallelogram ABCD. Where is point D?||ABCD is a parallelogram. Which point is D?"), ({ q }) => { const [A, B, C] = quad(q); return at([A[0] + C[0] - B[0], A[1] + C[1] - B[1]]); }],
  [X("A, B, C are corners of a parallelogram. Which cannot be the 4th?||Three corners of a parallelogram. Which point can NOT be the 4th?"), ({ q }) => { const p = quad(q), l = [0, 1, 2].map((i): XY => { const [a, b, c] = [p[i], p[(i + 1) % 3], p[(i + 2) % 3]]; return [b[0] + c[0] - a[0], b[1] + c[1] - a[1]]; }); return (o) => !l.some((x) => at(x)(o)); }],
  [/^How many different (\w+) can you draw with (.+)\?$/, count], [/^You look for (\w+) with (.+)\. How many different ones are there\?$/, count],
  [X("You want to draw a quadrilateral with four given sides, in units. With which sides is it NOT possible?||Which four lengths, in units, can never be the sides of a quadrilateral?"), () => (o) => { const l = sides(o); expect(l.length).toBe(4); return !closes(l); }],
  // ---- 8.3.1 ----
  [X("With which three side lengths can you draw a triangle?||Which three lengths can be the sides of a triangle?"), () => (o) => { const l = sides(o); expect(l.length).toBe(3); return closes(l); }],
  [X("With which three side lengths is it impossible to draw a triangle?||Which three lengths can NOT be the sides of a triangle?"), () => (o) => { const l = sides(o); expect(l.length).toBe(3); return !closes(l); }],
  [X("Two sides of a triangle are # and # units long. What is the {greatest|least} whole number that the third side can be?||Two sides of a triangle are # and # units long. How many whole units long {can} the third side be at most?||Two sides of a triangle are # and # units long. How many whole units long {must} the third side be at least?"), ({ n: [a, b], w }) => whole(["greatest", "can"].includes(w[0]) ? a + b - 1 : abs(a - b) + 1)],
  [X("Two sides of a triangle are # and # units long, the third is x units long. Which inequality fits?||A triangle has sides of #, #, and x units. Which lengths are possible for x?"), ({ n: [a, b] }) => is(`${abs(a - b)} < x < ${a + b}`)],
  [X("How many whole numbers can be the length of the third side if two sides of a triangle are # and # units long?||Two sides of a triangle are # and # units long. The third side is a whole number of units. How many different lengths can it have?"), ({ n: [a, b] }) => { let k = 0; for (let c = 1; c < 999; c++) if (closes([a, b, c])) k++; return whole(k); }],
  [X("Two sides of an isosceles triangle are # and # units long. What is its perimeter, in units?||An isosceles triangle has one side of # units and one of # units. How many units is its perimeter?"), ({ n: [a, b] }) => { const l = [[a, a, b], [a, b, b]].filter(closes); expect(l.length, "one triangle only").toBe(1); return whole(sum(l[0])); }],
  [X("The perimeter of a triangle is # units, and all sides are whole numbers of units. How many units long can the longest side be at most?||A string of # units makes a triangle whose sides are whole numbers of units. What is the greatest possible length of one side, in units?"), ({ n: [p] }) => { let k = 0; for (let a = 1; a < p; a++) for (let b = 1; a + b < p; b++) if (closes([a, b, p - a - b])) k = Math.max(k, a); return whole(k); }],
  // ---- 8.4.1 ----
  [X("What kind of pair are the angles # and #?||Look at the angles # and #. Which words fit?"), ({ n, q }) => {
    const { p, D, labs } = rays(q), [a, b] = n.map((k) => labs.find((l) => l.t === String(k))!), side = a.j === b.i || a.i === b.j, T = a.v + b.v; if (near(T, 90)) known90(p, D[a.i]); else expect(abs(T - 90) > 3).toBe(true); if (!near(T, 180)) expect(abs(T - 180) > 3).toBe(true);
    return is(opp(D, a, b) ? "Vertical" : !side ? "?" : near(T, 180) ? "Adjacent and supplementary" : near(T, 90) ? "Adjacent and complementary" : "Only adjacent");
  }],
  [X("Which two angles are {complementary|supplementary}?||Two angles are {complementary|supplementary}. Which measures can they have?"), ({ w }) => (o) => { const m = /^(\d+)° and (\d+)°$/.exec(o); expect(m, o).not.toBeNull(); return +m![1] + +m![2] === TOTAL(w[0]); }],
  [X("Three lines cross. Which angle is vertical to angle #?||Which angle has the same measure as angle # for sure?"), ({ n, q }) => { const { D, labs } = rays(q), a = labs.find((l) => l.t === String(n[0]))!; return (o) => opp(D, a, labs.find((l) => `Angle ${l.t}` === o)!); }],
  [X("Which angle is {complementary|supplementary} to angle #?||Angle # and which other angle are {complementary|supplementary}?"), ({ n, w, q }) => { const { p, labs } = rays(q), a = labs.find((l) => l.t === String(n[0]))!; expect(p.rt?.length).toBe(1); return (o) => near(a.v + labs.find((l) => `Angle ${l.t}` === o)!.v, TOTAL(w[0])); }],
  [X("Which angle is {complementary|vertical} to angle {[A-F]O[A-F]}?||Find the angle that is {complementary|vertical} to angle {[A-F]O[A-F]}."), ({ w, q }) => {
    const { p, D } = rays(q), N = p.names!, dir = (t: string) => D[N.indexOf(t)], size = (x: string) => { const d = wrap(dir(x[0]) - dir(x[2])); return Math.min(d, 360 - d); }; expect(p.o).toBe("O"); expect(p.rt?.length).toBe(1);
    return (o) => { const t = o.replace("Angle ", ""); expect(/^[A-F]O[A-F]$/.test(t) && N.includes(t[0]) && N.includes(t[2]), o).toBe(true); if (w[0] === "complementary") return near(size(t) + size(w[1]), 90); const far = (x: string, y: string) => near(wrap(dir(x) - dir(y)), 180); return (far(t[0], w[1][0]) && far(t[2], w[1][2])) || (far(t[0], w[1][2]) && far(t[2], w[1][0])); };
  }],
  [X("Which sentence about angles is true?||Only one of these sentences is correct. Which one?"), () => (o) => { expect([...TRUTH, ...LIES], o).toContain(o.replace(/\.$/, "")); return TRUTH.includes(o.replace(/\.$/, "")); }],
  // ---- 8.4.2 ----
  [X("Find the measure of the angle with the question mark.||How large is the angle with the question mark?||Three lines cross at one point. How large is the ? angle?||Three straight lines meet. What is the measure of the ? angle?"), ({ q }) => turn(q)],
  [X("The three angles make {a right angle|a straight line}. How large is the ? angle?||Together they make {a right angle|a straight line}. What is the missing measure?"), ({ q, w }) => { const { labs } = rays(q); expect(sum(labs.map((l) => l.v))).toBe(w[0] === "a right angle" ? 90 : 180); return turn(q); }],
  [X("Angle A measures #°. What is the measure of its {complement|supplement}?||Two angles are {complementary|supplementary}. One of them measures #°. How large is the other one?"), ({ n, w }) => deg(TOTAL(w[0]) - n[0])],
  [X("Two {complementary|supplementary} angles have the ratio #:#. How large is the {greater|smaller} one?||The measures of two {complementary|supplementary} angles are in the ratio # to #. What is the measure of the {greater|smaller} angle?"), ({ n: [a, b], w }) => deg((TOTAL(w[0]) * (w[1] === "greater" ? Math.max(a, b) : Math.min(a, b))) / (a + b))],
  // ---- 8.4.3 ----
  [X("With which equation can you find x?||Which equation fits the two angles?"), ({ q }) => { const t = two(q); return is(t.T ? `${t.e} + ${t.f} = ${t.T}` : `${t.e} = ${t.f}`); }],
  [X("Use the two angles to find x.||What is x in this picture of two angles?"), ({ q }) => whole(two(q).x)],
  [/^Find x first\. What is the measure of the angle (.+°)\?$/, ({ q }) => angle(q)], [/^How many degrees does the angle (.+°) have\?$/, ({ q }) => angle(q)],
  [X("Angles A and B are {complementary|supplementary}. The measure of angle B is #° {greater|less} than {twice|\\d+ times} the measure of angle A. What is the measure of angle A?||The measure of angle B is #° {greater|less} than {twice|\\d+ times} the measure of angle A, and the two angles are {complementary|supplementary}. How large is angle A?"), ({ n, w, q }) => { const k = many(q.question), T = TOTAL(w.find((x) => /ary$/.test(x))!), s = w.includes("less") ? -1 : 1; return deg((T - s * n[0]) / (k + 1)); }],
  [X("{The supplement of an angle is|An angle has a supplement that is} #° {greater|less} than {twice|\\d+ times} its complement. {How large is|What is the measure of} the angle?||{The supplement of an angle is|An angle has a supplement that is} {twice|\\d+ times} as large as its complement. {How large is|What is the measure of} the angle?"), ({ n, w, q }) => { const k = many(q.question), s = w.includes("less") ? -1 : w.includes("greater") ? 1 : 0, d = s ? n[0] : 0, l: number[] = []; for (let x = 1; x < 90; x++) if (180 - x === k * (90 - x) + s * d) l.push(x); expect(l.length).toBe(1); return deg(l[0]); }],
  // ---- 8.5.1 ----
  [X("O is the center. Which segment is a {radius|diameter|chord}?||Which segment is a {radius|diameter|chord} of the circle?"), ({ q, w }) => { const s = seg(q); return (o) => s.kind(o) === w[0] || (w[0] === "chord" && s.kind(o) === "diameter"); }],
  [X("Which chord is not a diameter?||Which segment is a chord, but not a diameter?"), ({ q }) => { const s = seg(q); return (o) => s.kind(o) === "chord"; }],
  [X("Which segment is neither a radius nor a chord?||Which segment is no radius, no chord, and no diameter?"), ({ q }) => { const s = seg(q); return (o) => s.kind(o) === "none"; }],
  [X("The diameter of a circle is # units. How many units is its radius?||A circle is # units wide. What is its radius, in units?"), ({ n }) => eq(n[0] / 2)],
  [X("The radius of a circle is # units. How many units is its diameter?||A circle has a radius of # units. How many units wide is it?"), ({ n }) => eq(n[0] * 2)],
  [X("O is the center. What is the perimeter of triangle {[A-L]O[A-L]}?||How many units is the way from O to {[A-L]}, to {[A-L]}, and back?"), ({ q, w }) => {
    const s = seg(q), l = s.p.seg.map(([a, b, t]) => ({ k: a + b, t })), r = l.filter((x) => x.k.includes("O")), c = l.filter((x) => !x.k.includes("O")); expect([r.length, c.length]).toEqual([2, 1]);
    const names = (w.length === 1 ? w[0].replace("O", "") : w.join("")).split("").sort().join(""); expect([...c[0].k].sort().join("")).toBe(names); for (const x of r) expect(s.kind(x.k)).toBe("radius");
    const R = r.filter((x) => x.t).map((x) => Number(x.t)), C = Number(c[0].t); expect(R.length).toBe(1); const [a, b] = [...c[0].k].map((x) => s.P.get(x)!), t = wrap(a.d - b.d); expect(abs(2 * R[0] * Math.sin((Math.min(t, 360 - t) * Math.PI) / 360) - C) < 0.6, `the chord ${C}`).toBe(true); return whole(2 * R[0] + C);
  }],
  [/^(?:Which word means "(.+)"|What is (.+) called)\?$/, ({ w, q }) => { const t = w[0] ?? /What is (.+) called/.exec(q.question)![1]; expect(PARTS[t], t).toBeTruthy(); return is(PARTS[t]); }],
  [X("# equal [w] lie in a straight row, each touching the next one. The row is # units long. What is the {diameter|radius} of each one, in units?||A row of # equal [w] without gaps is # units long. What is the {diameter|radius} of each one, in units?"), ({ n, w }) => eq(n[1] / n[0] / (w[0] === "radius" ? 2 : 1))],
  [X("The center of a circle is ^, and ^ is a point on the circle. Which other point is on the circle?||A circle around ^ goes through ^. Through which other point does it go?"), ({ q }) => { const [c, p] = pts(q); return (o) => { const x = point(o); expect(dist(x, p) > 0, "another point").toBe(true); return near(dist(c, x), dist(c, p)); }; }],
  [X("^ and ^ are the ends of a diameter. What is the center of the circle?||A diameter goes from ^ to ^. Where is the center of the circle?"), ({ q }) => { const [a, b] = pts(q); return at([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]); }],
  [X("A circle has the center ^. One end of a diameter is ^. Where is the other end?"), ({ q }) => { const [c, a] = pts(q); return at([2 * c[0] - a[0], 2 * c[1] - a[1]]); }],
  [X("A diameter starts at ^ and goes through the center ^. Where does it end?"), ({ q }) => { const [a, c] = pts(q); return at([2 * c[0] - a[0], 2 * c[1] - a[1]]); }],
  // ---- 8.5.2 ----
  [X(`How many ~ is the circumference? ${P3}||What is the circumference, in ~? ${P3}`), (g) => eq(2 * PI * circ(g.q, "full")[0])],
  [X("The {diameter|radius} of [w] is # ~. Write its circumference in ~ with π.||The {diameter|radius} of [w] is # ~. What is its exact circumference, in ~, with π?||[w] has a {diameter|radius} of # ~. Write its circumference in ~ with π."), (g) => { U(g, "aa"); return pi(D2(g)); }],
  [X(`The {diameter|radius} of [w] is # ~. What is its circumference, in ~? ${P7}||The {diameter|radius} of [w] is # ~. ${P7} How many ~ is its circumference?`), (g) => { U(g, "aa"); return eq((D2(g) * 22) / 7); }],
  [X(`A [w] has a diameter of # ~. How many ~ does it roll in # turns? ${P3}`), (g) => { U(g, "aa"); return eq(PI * g.n[0] * g.n[1]); }],
  [X(`How many ~ does a [w] roll in # turns if its diameter is # ~? ${P3}`), (g) => { U(g, "aa"); return eq(PI * g.n[0] * g.n[1]); }],
  [X(`How many ~ is it all around? ${P3}||Perimeter of this half circle, in ~? ${P3}`), (g) => { const [r] = circ(g.q, "half"); return eq(PI * r + 2 * r); }],
  [X(`Two half circles with a diameter of # ~ and two straight parts of # ~ make {a|an} [w]. How many ~ is it around? ${P3}`), (g) => { U(g, "aaa"); return eq(PI * g.n[0] + 2 * g.n[1]); }],
  [X(`{A|An} [w] has two straight sides of # ~ and a half circle with a diameter of # ~ at each end. How many ~ is one lap? ${P3}`), (g) => { U(g, "aaa"); return eq(PI * g.n[1] + 2 * g.n[0]); }],
  [X("Two wheels roll the same way. Their diameters are # ~ and # ~. The greater wheel turns # times. How often does the smaller one turn?||A large wheel has a diameter of # ~, a small one of # ~. The large wheel turns # times. How many times does the small one turn on the same way?"), (g) => { U(g, "aa"); const [a, b, t] = g.n; expect(a > b).toBe(true); return whole((a / b) * t); }],
  [X(`It is # ~ around a circle. How long is its {radius|diameter}, in ~? ${P3}||The circumference of a circle is # ~. {What is|How long is} its {radius|diameter}, in ~? ${P3}`), (g) => { U(g, "aa"); return eq(g.n[0] / PI / (g.w.includes("radius") ? 2 : 1)); }],
  // ---- 8.6.1 ----
  [X(`What is the area, in square ~? ${P3}||How many square ~ is the area? ${P3}`), (g) => { const p = pic(g.q.pic, "circ"), k = { full: 1, half: 2, quarter: 4 }[p.s as string]; expect(k).toBeTruthy(); return eq((PI * circ(g.q, p.s)[0] ** 2) / k!); }],
  [X("A circle has a {diameter|radius} of # ~. Write its area in square ~ with π.||The {diameter|radius} of [w] is # ~. What is its exact area, in square ~{, with π|}?||A circle has a {diameter|radius} of # ~. What is its exact area, in square ~, with π?"), (g) => { U(g, "aa"); return pi((D2(g) / 2) ** 2 / part(g.q.question)); }],
  [X(`Blue area in square ~? ${P3}||How many square ~ is the blue part? ${P3}||The white part is a quarter circle. Blue area? ${P3}`), ({ q }) => { const s = pic(q.pic, "circ").s, [a] = circ(q, s); expect(["insq", "qinsq"]).toContain(s); return eq(a * a - (s === "insq" ? PI * (a / 2) ** 2 : (PI * a * a) / 4)); }],
  [X(`The {diameter|radius} of [w] is # ~. What is its area, in square ~? ${P7}||The {diameter|radius} of [w] is # ~. ${P7} How many square ~ is its area?`), (g) => { U(g, "aa"); return eq((D2(g) ** 2 / 4) * (22 / 7)); }],
  [X(`Area of the blue ring, in square ~? ${P3}||How many square ~ is the ring? ${P3}`), ({ q }) => { const [R, r] = circ(q, "ring"); expect(R > r).toBe(true); return eq(ring(R, r)); }],
  [X(`The area of a circle is # square ~. What is its {radius|diameter}, in ~? ${P3}||The area of a circle is # square ~. How many ~ long is its {radius|diameter}? ${P3}||A circle {has an area of|covers} # square ~. {How many ~ long is|How long is|What is} its {radius|diameter}{, in ~|}? ${P3}`), (g) => eq(Math.sqrt(g.n[0] / PI) * (g.w.includes("diameter") ? 2 : 1))],
  // ---- 8.6.2 ----
  [X(`A sprinkler turns in a full circle and reaches # ~ far. What area does it water, in square ~? ${P3}||A lawn sprinkler sprays water up to # ~ in every direction. How many square ~ of lawn get wet? ${P3}||A goat is tied to a post in a field with a rope of # ~. On how many square ~ can it eat grass? ${P3}||A horse is tied to a post with a rope of # ~. What area can it reach, in square ~? ${P3}||The light of a tower reaches # ~ in every direction. How many square ~ does it light up? ${P3}||A lamp lights everything up to # ~ around it. What area is that, in square ~? ${P3}`), (g) => { U(g, "aa"); return eq(PI * g.n[0] ** 2); }],
  [X(`A [w] goes once around a [w] with a {diameter|radius} of # ~. How many ~ long is it? ${P3}||A [w] is # ~ {wide}. A [w] runs along its edge. What is its length, in ~? ${P3}`), (g) => { U(g, "aa"); return eq(PI * g.n[0] * (g.w.includes("radius") ? 2 : 1)); }],
  [X("For which question do you need the area of a circle?||Which question asks for the area of a circle?"), () => (o) => need(o) === "area"],
  [X("Which question asks for the circumference of a circle?||For which question do you need the circumference of a circle?"), () => (o) => need(o) === "around"],
  [X(`[w] costs $# per square ~. How much is it for a [w] with a {radius|diameter} of # ~? ${P3}`), (g) => { U(g, "aa"); return usd(PI * (g.n[1] / (g.w.includes("diameter") ? 2 : 1)) ** 2 * g.n[0]); }],
  [X(`A [w] has a {radius|diameter} of # ~. [w] for it costs $# per square ~. How much does it cost in all? ${P3}`), (g) => { U(g, "aa"); return usd(PI * (g.n[0] / (g.w.includes("diameter") ? 2 : 1)) ** 2 * g.n[1]); }],
  [X(`A round [w] has a {radius|diameter} of # ~. A [w] around it is # ~ wide. What is the area of the [w], in square ~? ${P3}`), (g) => { U(g, "aaa"); const r = g.n[0] / (g.w.includes("diameter") ? 2 : 1); return eq(ring(r + g.n[1], r)); }],
  [X(`A [w] runs around a round [w]. It is # ~ wide everywhere, and the [w] has a {radius|diameter} of # ~. How many square ~ does the [w] cover? ${P3}`), (g) => { U(g, "aaa"); const r = g.n[1] / (g.w.includes("diameter") ? 2 : 1); return eq(ring(r + g.n[0], r)); }],
  [X("The area of a circle is # square ~. Its radius is made {twice|\\d+ times} as long. What is the new area, in square ~?||A circle has an area of # square ~. Another circle has a radius that is {twice|\\d+ times} as long. What is its area, in square ~?"), (g) => { U(g, "aa"); return eq(g.n[0] * many(g.w[0]) ** 2); }],
  [X("The circumference of a circle is # ~. Its radius is made {twice|\\d+ times} as long. What is the new circumference, in ~?||A circle has a circumference of # ~. Another circle has a radius that is {twice|\\d+ times} as long. What is its circumference, in ~?"), (g) => { U(g, "aa"); return eq(g.n[0] * many(g.w[0])); }],
  // ---- 8.6.3 ----
  [X("The circumference of a circle is #π ~. What is its exact area, in square ~?||A circle {has a circumference of #π ~|is #π ~ around}. Write its area in square ~ with π."), (g) => { U(g, "aa"); return pi((g.n[0] / 2) ** 2); }],
  [X(`A circle has a circumference of # ~. Which product gives its area? ${P3}||It is # ~ around a circle. How do you get its area? ${P3}`), ({ n }) => (o) => { expect(/^\d+(\.\d+)?( × \d+(\.\d+)?)+$/.test(o), o).toBe(true); return near(ev(o), PI * (n[0] / PI / 2) ** 2); }],
  [X(`The circumference of a circle is # ~. What is its area, in square ~? ${P3}||What is the area of a circle, in square ~, if its circumference is # ~? ${P3}||A rope of # ~ is laid on the ground as a circle. How many square ~ does it enclose? ${P3}||[w] walks once around a round pond and counts # ~. How many square ~ is the pond? ${P3}||A fence of # ~ stands around a round [w]. How many square ~ is the [w]? ${P3}`), (g) => { U(g, "aa"); return eq(PI * (g.n[0] / PI / 2) ** 2); }],
  [X("A circle covers #π square ~. Write its circumference in ~ with π.||The area of a circle is #π square ~. What is its exact circumference, in ~?"), (g) => { U(g, "aa"); return pi(2 * Math.sqrt(g.n[0])); }],
  [X(`A circle covers # square ~. How many ~ is it around? ${P3}||The area of a circle is # square ~. What is its circumference, in ~? ${P3}`), (g) => { U(g, "aa"); return eq(2 * PI * Math.sqrt(g.n[0] / PI)); }],
  [X(`The inner edge of a round path is # ~ long, and the outer edge is # ~ long. What is the area of the path, in square ~? ${P3}||Two circles have the same center. Their circumferences are # ~ and # ~. How many square ~ lie between them? ${P3}`), (g) => { U(g, "aaa"); return eq(ring(g.n[0] / PI / 2, g.n[1] / PI / 2)); }],
  [X(`A circle and a square both have a perimeter of # ~. How many square ~ does the circle cover more than the square? ${P3}||A wire of # ~ is bent into a circle. An equal wire is bent into a square. By how many square ~ is the area of the circle greater? ${P3}`), (g) => { U(g, "aa"); return eq(PI * (g.n[0] / PI / 2) ** 2 - (g.n[0] / 4) ** 2); }],
  // ---- 8.6.4 ----
  [X(`A {quarter|half} circle: area in square ~? ${P3}||How many square ~ is this shape? ${P3}`), ({ q, w }) => { const s = pic(q.pic, "circ").s, [r] = circ(q, s); expect(["half", "quarter"]).toContain(s); if (w[0]) expect(s).toBe(w[0]); return eq((PI * r * r) / (s === "half" ? 2 : 4)); }],
  [X("A {half|quarter} circle has a {radius|diameter} of # ~. What is its exact area, in square ~?||The {radius|diameter} of a {half|quarter} circle is # ~. Write its area in square ~ with π."), (g) => { U(g, "aa"); return pi((D2(g) / 2) ** 2 / (g.w.includes("half") ? 2 : 4)); }],
  [X(`How many square ~ is this window? ${P3}||What is the whole area, in square ~? ${P3}`), ({ q }) => { const [w, h] = circ(q, "window"); return eq(w * h + (PI * (w / 2) ** 2) / 2); }],
  [X(`The area of a {half|quarter} circle is # square ~. What is its {radius|diameter}, in ~? ${P3}||A {half|quarter} circle covers # square ~. How many ~ long is its {radius|diameter}? ${P3}`), (g) => { U(g, "aa"); return eq(Math.sqrt((g.n[0] * (g.w.includes("half") ? 2 : 4)) / PI) * (g.w.includes("diameter") ? 2 : 1)); }],
  // ---- 8.7.1 ----
  [X("The solid is cut. Which shape do you see at the cut?||What shape is the orange cross section?||Which shape does this cut make?||Name the shape of the orange cut."), ({ q }) => { const p = pic(q.pic, "slice"); return cutIs(p.s, p.cut, opts(q)); }],
  [/^A (.+) is cut (parallel to its base|straight down .+|straight down, .+)\. What shape is the cross section\?$/, cutWords], [/^Which shape do you get if you cut a (.+?) (parallel to its base|straight down .+|straight down, .+)\?$/, cutWords],
  [X("A box is # units long, # units wide, and # units high. It is cut parallel to its {base|front|left side}. What is the area of the cross section, in square units?||You cut a rectangular prism parallel to its {base|front|left side}. It is # units long, # units wide, and # units high. How many square units is the cross section?"), (g) => box(g, g.n)],
  [X("A square pyramid is # units high, and each side of its base is # units long. It is cut parallel to the base, # units above it. How many units long is each side of the cross section?"), ({ n: [h, s, t] }) => whole((s * (h - t)) / h)],
  [X("The base of a pyramid is a square with sides of # units, and the pyramid is # units high. # units above the base it is cut parallel to the base. What is the side length of the cross section, in units?"), ({ n: [s, h, t] }) => whole((s * (h - t)) / h)],
  [/^Which solid fits\? [CE](.+)\.$/, clue], [/^[CE](.+)\. Which solid is it\?$/, clue],
  [/^A (.+) is cut with one straight cut\. Which shape is (possible|impossible)\?$/, can], [/^Which of these shapes can (be|NEVER be) a cross section of a (.+)\?$/, ({ w, q }) => can({ n: [], u: [], w: [w[1], w[0] === "be" ? "possible" : "impossible"], q })],
  // ---- 8.8.1 ----
  [X("The orange part is a triangle. Whole area, in square ~?||How many square ~ are both parts together?||Find the area of the house front in square ~.||A rectangle and a triangle: whole area in square ~?"), ({ q }) => { const f = fig(q); expect(f.p.polys.length).toBe(2); expect(f.told).toBe(3); flat(f.p.polys); return eq(f.blue + f.orange); }],
  [X("How many square ~ is the blue part?||A triangle is cut out. Blue area in square ~?"), ({ q }) => { const f = fig(q); expect(f.told).toBeGreaterThan(2); flat(f.p.polys); return eq(f.blue - f.white); }],
  [X("Both triangles are equal. Whole area, in square ~?||Two equal triangles, one rectangle: area in square ~?"), ({ q }) => { const f = fig(q), t = f.A.filter((_, i) => f.p.polys[i][0].length === 3); expect(t.length).toBe(2); same(t[0], t[1], "equal triangles"); flat(f.p.polys); return eq(f.blue + f.orange); }],
  [X(`Whole area, in square ~? ${P3}||Area of both parts in square ~? ${P3}`), ({ q }) => { const [w, h] = circ(q, "cone"); return eq((w * h) / 2 + (PI * (w / 2) ** 2) / 2); }],
  [X("A [w] is a square with sides of # ~. On each side there is a triangle, # ~ high. The material costs $# per square ~. How much does it cost?"), (g) => { U(g, "aaa"); const [s, h, c] = g.n; return usd((s * s + 2 * s * h) * c); }],
  [X("The middle of a [w] is a square with sides of # ~. A triangle with a height of # ~ stands on each of its sides. What is the price at $# per square ~?"), (g) => { U(g, "aaa"); const [s, h, c] = g.n; return usd((s * s + 2 * s * h) * c); }],
  [X("A [w] is a rectangle of # by # ~. On each side of # ~ there is a triangle, # ~ high. The material costs $# per square ~. How much does it cost?"), (g) => { U(g, "aaaa"); const [a, b, s, h, c] = g.n; expect(a !== b && [a, b].includes(s)).toBe(true); return usd((a * b + s * h) * c); }],
  [X("The middle of a [w] is a rectangle of # by # ~. A triangle with a height of # ~ stands on each side of # ~. What is the price at $# per square ~?"), (g) => { U(g, "aaaa"); const [a, b, h, s, c] = g.n; expect(a !== b && [a, b].includes(s)).toBe(true); return usd((a * b + s * h) * c); }],
  // ---- 8.8.2 ----
  [X("How many square ~ cover this whole prism?||Find the surface area of this prism in square ~."), ({ q }) => { const w = wedge(q); expect(w.right).toBe(true); return eq(w.b * w.h + (w.b + w.h + w.c) * w.L); }],
  [X("How many square ~ cover this whole pyramid?||Find the surface area of this pyramid in square ~."), ({ q }) => { const p = solid(q); expect(p.s).toBe("spyr"); same(label(p.lab.b!, q), p.b, "base"); same(label(p.lab.h!, q), p.h, "height"); return eq(p.b * p.b + 2 * p.b * p.h); }],
  [X("The base of a prism is {[a-z ]+} with sides of # ~ and an area of # square ~. The prism is # ~ high. What is its surface area, in square ~?"), (g) => { U(g, "aaaa"); const k = corners(g.w[0]), [s, A, h] = g.n; regular(k, s, A); return eq(2 * A + k * s * h); }],
  [X("A prism is # ~ high. Its base has # equal sides of # ~ and an area of # square ~. How many square ~ is its surface area?"), (g) => { U(g, "aaaa"); const [h, k, a, A] = g.n; regular(k, a, A); return eq(k * a * h + 2 * A); }],
  [X("The base of a pyramid is {[a-z ]+} with sides of # ~ and an area of # square ~. Each side face is a triangle # ~ high. What is the surface area, in square ~?"), (g) => { U(g, "aaaa"); const k = corners(g.w[0]), [s, A, h] = g.n; regular(k, s, A); return eq(A + (k * s * h) / 2); }],
  [X("A pyramid has # equal triangles as side faces, each with a base of # ~ and a height of # ~. The area of its base is # square ~. How many square ~ is its surface area?"), (g) => { U(g, "aaaa"); const [k, s, h, A] = g.n; regular(k, s, A); return eq(A + (k * s * h) / 2); }],
  [X("The base of a prism has an area of # square ~ and a perimeter of # ~. The surface area of the prism is # square ~. What is its height, in ~?"), (g) => { U(g, "aaaa"); const [A, p, S] = g.n; return eq((S - 2 * A) / p); }],
  [X("A prism has a surface area of # square ~. Its base has a perimeter of # ~ and an area of # square ~. How many ~ high is the prism?"), (g) => { U(g, "aaaa"); const [S, p, A] = g.n; expect(p * p, "a base with this perimeter").toBeGreaterThan(4 * Math.PI * A); return eq((S - 2 * A) / p); }],
  [X("A square hole with sides of # ~ is cut lengthwise through a block. The front of the block is # by # ~, and the block is # ~ long. How many square ~ must be painted if the hole is painted inside, too?"), (g) => { U(g, "aaaa"); const [s, a, b, L] = g.n; return eq(hole(s, a, b, L)); }],
  [X("A wooden block is # ~ long. Its front is # by # ~. A square hole, # by # ~, goes straight through from the front to the back. What is the whole surface area with the inside of the hole, in square ~?"), (g) => { U(g, "aaaa"); const [L, a, b, s, t] = g.n; expect(s).toBe(t); return eq(hole(s, a, b, L)); }],
  // ---- 8.9.1 and 8.9.2 ----
  [X("Find the volume of this prism in cubic ~.||How many cubic ~ fill this prism?||What is the volume of the [w], in cubic ~?||Find how many cubic ~ this triangular prism holds."), ({ q }) => { const w = wedge(q); return eq((w.b * w.h * w.L) / 2); }],
  [X("The volume of a cube is # cubic ~. What is the length of one edge, in ~?||A cube has a volume of # cubic ~. How many ~ long is each edge?"), (g) => { U(g, "aa"); return whole(Math.cbrt(g.n[0])); }],
  [X("The volume is # cubic ~. How long is the prism?||Volume: # cubic ~. What is the length?"), ({ q, n }) => { const w = wedge(q, "?"), v = (2 * n[0]) / w.b / w.h; same(v, w.L, "the length"); return eq(v); }],
  [X("The volume of a prism is # cubic ~, and its height is # ~. How many square ~ does its base cover?"), (g) => { U(g, "aaa"); return eq(g.n[0] / g.n[1]); }],
  [X("A prism is # ~ high and has a volume of # cubic ~. What is the area of its base, in square ~?"), (g) => { U(g, "aaa"); return eq(g.n[1] / g.n[0]); }],
  [X("A prism has a volume of # cubic ~. Its base is {[a-z ]+} with an area of # square ~. How many ~ high is the prism?"), (g) => { U(g, "aaa"); return eq(g.n[0] / g.n[1]); }],
  [X("The base of a prism covers # square ~, and its volume is # cubic ~. What is its height, in ~?"), (g) => { U(g, "aaa"); return eq(g.n[1] / g.n[0]); }],
  [X("A cube with edges of # ~ and a box have the same volume. The box is # ~ long and # ~ wide. How many ~ high is it?"), (g) => { U(g, "aaaa"); return eq(g.n[0] ** 3 / g.n[1] / g.n[2]); }],
  [X("A box is # ~ long and # ~ wide. Its volume equals the volume of a cube with edges of # ~. What is the height of the box, in ~?"), (g) => { U(g, "aaaa"); return eq(g.n[2] ** 3 / g.n[0] / g.n[1]); }],
  [X("A [w] is # ~ long and # ~ wide. Its walls are # ~ high, and on top is a roof in the form of a triangular prism that is # ~ higher. How many cubic ~ of air are inside?"), (g) => { U(g, "aaaaa"); const [L, w, h, t] = g.n; return eq(L * w * (h + t / 2)); }],
  [X("The front of a [w] is a rectangle, # ~ wide and # ~ high, with a triangle # ~ high on top. The [w] is # ~ long. What is its volume, in cubic ~?"), (g) => { U(g, "aaaaa"); const [w, h, t, L] = g.n; return eq(L * w * (h + t / 2)); }],
  [X("The front of a [w] is a trapezoid with parallel sides of # ~ and # ~ and a height of # ~. The [w] is # ~ long. How many cubic ~ is its volume?||The base of a prism is a trapezoid. Its parallel sides are # and # ~ long, and they are # ~ apart. The prism is # ~ long. What is its volume, in cubic ~?"), ({ n: [a, b, h, L], u }) => { expect(new Set(u).size).toBe(1); return eq(((a + b) / 2) * h * L); }],
  [X("A triangular prism is # ~ long and has a volume of # cubic ~. The {base|height} of its triangle is # ~. How many ~ is the {base|height} of the triangle?"), (g) => { U(g, "aaaa"); expect(g.w[0]).not.toBe(g.w[1]); const [L, V, x] = g.n; return eq((2 * V) / L / x); }],
  [X("The volume of a triangular prism is # cubic ~, and its length is # ~. What is the {base|height} of its triangle, in ~, if the {base|height} is # ~?"), (g) => { U(g, "aaaa"); expect(g.w[0]).not.toBe(g.w[1]); const [V, L, x] = g.n; return eq((2 * V) / L / x); }],
  [X("The base of a prism is {[a-z ]+}. It is made of # equal triangles, each with a base of # ~ and a height of # ~. The prism is # ~ high. What is its volume, in cubic ~?"), (g) => { U(g, "aaaa"); const [k, b, h, H] = g.n; expect(corners(g.w[0])).toBe(k); regular(k, b, (k * b * h) / 2); return eq(((k * b * h) / 2) * H); }],
  [X("# equal triangles make the base of a prism, {[a-z ]+}. Each triangle is # ~ wide and # ~ high, and the prism is # ~ high. How many cubic ~ is its volume?"), (g) => { U(g, "aaaa"); const [k, b, h, H] = g.n; expect(corners(g.w[0])).toBe(k); regular(k, b, (k * b * h) / 2); return eq(((k * b * h) / 2) * H); }],
  [X("A [w] is # ~ high. Its base is a rectangle of # by # ~ with a rectangular hole of # by # ~ that goes all the way through. How many cubic ~ of material are in it?"), (g) => { U(g, "aaaa"); const [H, a, b, c, d] = g.n; expect((c < a && d < b) || (c < b && d < a)).toBe(true); return eq((a * b - c * d) * H); }],
  [X("Seen from above, a [w] is a rectangle of # by # ~ with an open middle of # by # ~. It is # ~ high. What is the volume of the material, in cubic ~?"), (g) => { U(g, "aaaa"); const [a, b, c, d, H] = g.n; expect((c < a && d < b) || (c < b && d < a)).toBe(true); return eq((a * b - c * d) * H); }],
  [X("Along its length of # ~, the depth of a pool grows evenly from # to # ~. The pool is # ~ wide. How many hours does a pump need to fill it, at # cubic ~ per hour?"), (g) => { U(g, "aaaa"); const [L, a, b, w, p] = g.n; return eq((((a + b) / 2) * L * w) / p); }],
  [X("A swimming pool is # ~ long and # ~ wide. Its floor is a slope: at one end the water is # ~ deep, at the other end # ~. A pump fills it at # cubic ~ per hour. How many hours does it take?"), (g) => { U(g, "aaaaa"); const [L, w, a, b, p] = g.n; return eq((((a + b) / 2) * L * w) / p); }],
  // ---- 8.9.3 ----
  [X("A tank measures # by # ~ at the bottom and is # ~ high. The water stands # ~ below the edge. What is the volume of the water, in cubic ~?||An aquarium is # ~ long, # ~ wide, and # ~ high. The water ends # ~ below the top. How many cubic ~ of water are in it?"), ({ n: [a, b, h, t] }) => eq(a * b * (h - t))],
  [X("The water in a tank rises from # to # ~ when a [w] is put into it, all under water. The tank is # by # ~ at the bottom. How many cubic ~ is the volume of the [w]?"), ({ n: [x, y, a, b] }) => eq(a * b * (y - x))],
  [X("A tank is # ~ long and # ~ wide. The water in it is # ~ deep. When a [w] sinks to the bottom, the water rises to # ~. What is the volume of the [w], in cubic ~?"), ({ n: [a, b, x, y] }) => eq(a * b * (y - x))],
  [X("[w] fills a cube with inner edges of # ~ to the top and pours the water into an empty box, # ~ long and # ~ wide. How many ~ high does the water stand in the box?||A cube with edges of # ~ is full of water. All of it is poured into an empty tank with a bottom of # by # ~. How many ~ deep is the water in the tank?"), ({ n: [e, a, b] }) => eq(e ** 3 / a / b)],
  [X("A tank is # by # by # ~. One {liter|gallon} is {about |}# cubic ~. Water flows in at # {liters|gallons} per minute. After how many minutes is the empty tank full?||A tank is # by # by # ~. One {liter|gallon} is {about |}# cubic ~. A tap gives # {liters|gallons} per minute. How many minutes does it take to fill the tank?"), (g) => { U(g, "aa"); const [a, b, c, l, p] = g.n; expect(l).toBe(g.w[0] === "liter" ? 1000 : 231); return eq((a * b * c) / l / p); }],
  [X("A sheet of [w] is # by # ~. A square with sides of # ~ is cut out at each corner, and the four sides are folded up. What is the volume of the open box, in cubic ~?"), ({ n: [a, b, c] }) => eq((a - 2 * c) * (b - 2 * c) * c)],
  [X("[w] cuts squares of # by # ~ from the four corners of a sheet that is # by # ~, and folds the sides up to make an open box. How many cubic ~ does the box hold?"), ({ n: [c, d, a, b] }) => { expect(c).toBe(d); return eq((a - 2 * c) * (b - 2 * c) * c); }],
  [X("A carton is # by # by # ~ inside. How many whole [w] boxes fit in it if each is a cube with edges of # ~?"), ({ n: [a, b, c, e] }) => whole(Math.floor(a / e) * Math.floor(b / e) * Math.floor(c / e))],
  [X("[w] boxes are cubes with edges of # ~. How many of them can you put into a carton that is # by # by # ~ inside?"), ({ n: [e, a, b, c] }) => whole(Math.floor(a / e) * Math.floor(b / e) * Math.floor(c / e))],
];
function opts(q: Question) { return [q.answer, ...q.wrong.map((w) => w.option)]; }
function quad(q: Question): XY[] { const p = pic(q.pic, "quad4").pts as unknown as [number, number, string][]; expect(p.map((x) => x[2]).join("")).toBe("ABC"); return p.map(([x, y]) => [x, y]); }
function pts(q: Question): XY[] { return [...q.question.matchAll(/\((−?\d+), (−?\d+)\)/g)].map((m) => point(m[0])); }
/** every written measure is the drawn one; the angle with the red "?" */
function turn(q: Question): Ok { const { p, D, labs, ask } = rays(q); for (const l of labs) if (l.t !== "?") same(val(l.t, "°"), l.v, "the drawn angle"); if (labs.length === 3 && near(sum(labs.map((l) => l.v)), 90)) known90(p, D[labs[0].i]); return deg(ask()); }
function angle(q: Question): Ok { const t = two(q), e = /angle (.+°)(?: have)?\?$/.exec(q.question)![1]; expect([t.e, t.f]).toContain(bare(e)); return deg(t.val(e)); }
function many(s: string) { const m = /(twice|(\d+) times)/.exec(s); expect(m, s).not.toBeNull(); return m![1] === "twice" ? 2 : Number(m![2]); }
/** the diameter in the words */
function D2(g: Got) { return g.n[0] * (g.w.includes("radius") ? 2 : 1); }
function part(s: string) { return /half circle/.test(s) ? 2 : /quarter circle/.test(s) ? 4 : 1; }
function need(o: string) { return /^How much (?:water|sand)/.test(o) ? "volume" : /^How much/.test(o) ? "area" : /fence|one turn|a lap|ribbon/.test(o) ? "around" : /^How wide|fit through|rod across/.test(o) ? "across" : expect(o, "a known question").toBe(""); }
function cutWords({ w, q }: Got): Ok { const s = SOLID[WORD.indexOf(w[0])], c = /^parallel to its base$/.test(w[1]) ? "flat" : /but not through its tip$/.test(w[1]) ? "off" : /through (?:its tip|the middle of its top)$/.test(w[1]) ? "up" : ""; if (c === "off") expect(w[1], "one way to cut").toMatch(/parallel to a side of its base/); return cutIs(s, c, opts(q)); }
function clue({ w }: Got): Ok { expect(CLUE[w[0]], w[0]).toBeTruthy(); return is(CLUE[w[0]]); }
function can({ w }: Got): Ok { const f = CAN[w[0]]; expect(f, w[0]).toBeTruthy(); return (o) => f(o) === (w[1] === "possible"); }
/** parts side by side: no part lies over another (a triangle that is cut out lies in the blue part) */
function flat(p: [unknown, 0 | 1 | 2][]) { const c = p.map(([l, k]) => ({ k, l: l as XY[] })), y = (l: XY[]) => [Math.min(...l.map((x) => x[1])), Math.max(...l.map((x) => x[1]))], x = (l: XY[]) => [Math.min(...l.map((t) => t[0])), Math.max(...l.map((t) => t[0]))]; const B = c.filter((q) => q.k === 0); expect(B.length).toBe(1); for (const t of c.filter((q) => q.k !== 0)) { const [bx, by, tx, ty] = [x(B[0].l), y(B[0].l), x(t.l), y(t.l)], inside = tx[0] >= bx[0] && tx[1] <= bx[1] && ty[0] >= by[0] && ty[1] <= by[1], apart = tx[0] >= bx[1] - 1e-6 || tx[1] <= bx[0] + 1e-6 || ty[0] >= by[1] - 1e-6 || ty[1] <= by[0] + 1e-6; expect(t.k === 2 ? inside : apart, "how the parts lie").toBe(true); } }
function corners(w: string) { const k = [["triangle", 3], ["square", 4], ["pentagon", 5], ["hexagon", 6], ["octagon", 8]].find(([x]) => w.endsWith(x as string)); expect(k, w).toBeTruthy(); return k![1] as number; }
/** the area of a regular base is the true one, up to its rounding */
function regular(k: number, s: number, A: number) { const T = (k * s * s) / 4 / Math.tan(Math.PI / k); expect(abs(T - A) / T, `a regular figure with ${k} sides of ${s}: ${A}, not ${T}`).toBeLessThan(0.02); }
function hole(s: number, a: number, b: number, L: number) { expect(s < Math.min(a, b)).toBe(true); return 2 * (a * b - s * s) + 2 * (a + b) * L + 4 * s * L; }

/** an equation with x on both sides is no worked sum; the picture gives it (see `two`) */
const EQ = /\d*x(?: [+−] \d+)? = \d*x(?: [+−] \d+)?/g;

export function checkT8(q0: Question, _id: string): boolean | null {
  const q: Question = { ...q0, question: clean(q0.question), answer: clean(q0.answer), right: clean(q0.right), wrong: q0.wrong.map((w) => ({ ...w, option: clean(w.option), text: clean(w.text) })) };
  const all = opts(q); worked(q.right.slice(q.answer.length).replace(EQ, "")); for (const w of q.wrong) worked(w.text.replace(EQ, ""));
  if (q0.pic) expect(q.question.length, `short beside a picture: ${q.question}`).toBeLessThan(67);
  const odd = /undefined|NaN|\ba [aeio]|\ban? (?:an?|the)\b|(?<!\.)\b1 (?:units|meters|feet|inches|times|parts|liters|gallons)\b/.exec([q.question, q.right, ...q.wrong.flatMap((w) => [w.option, w.text])].join(" ")); expect(odd?.[0], `wording: ${q.question}`).toBeUndefined();
  for (const [re, f] of RULES) { const m = re.exec(q.question); if (!m) continue; const ok = f(got(m, q)); expect(all.map((o) => !!ok(o)), `${q.question} | ${all.join(" / ")} | ${JSON.stringify(q.pic ?? "")}`).toEqual([true, false, false, false]); return true; }
  return null;
}
