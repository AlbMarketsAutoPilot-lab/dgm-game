// Grade 5 Topic 16 (Geometric Measurement: Classify Two-Dimensional Figures): every question's answer worked out again from its
// numbers, its words and the corners of its pictures (parallel by cross product 0, right angles by dot product 0, lengths
// squared), every mistake checked to be wrong, and every worked sum in a correction checked (test/math-g5.test.ts).
import { expect } from "vitest";
import type { Question } from "../../src/math/course";
import type { CountPic } from "../../src/render/art-count";
import { close, one, opts, pred, V } from "./check08";

type P = [number, number];
type Name = "quadrilateral" | "trapezoid" | "parallelogram" | "rectangle" | "rhombus" | "square";
const clean = (t: string) => t.replace(/\u00a0/g, " ").replace(/(\d),(?=\d{3})/g, "$1");
const v = (a: P, b: P): P => [b[0] - a[0], b[1] - a[1]];
const x = (a: P, b: P) => a[0] * b[1] - a[1] * b[0], d = (a: P, b: P) => a[0] * b[0] + a[1] * b[1], sq = (a: P) => d(a, a);
const cyc = (p: P[], i: number) => p[(i + p.length) % p.length];
const sd = (p: P[], i: number) => v(cyc(p, i), cyc(p, i + 1));
/** the sign of an angle: more than 0 acute, 0 right, less than 0 obtuse */
const ang = (p: P[], i: number) => Math.sign(d(v(cyc(p, i), cyc(p, i - 1)), v(cyc(p, i), cyc(p, i + 1))));
const simple = (p: P[]) => { const s = p.map((_, i) => Math.sign(x(sd(p, i), sd(p, i + 1)))); return s[0] !== 0 && s.every((k) => k === s[0]); };
const par = (p: P[]) => [0, 1].filter((i) => x(sd(p, i), sd(p, i + 2)) === 0), rts = (p: P[]) => p.filter((_, i) => ang(p, i) === 0).length, eq4 = (p: P[]) => new Set(p.map((_, i) => sq(sd(p, i)))).size === 1;
/** every name of a quadrilateral, from its corners */
const names = (p: P[]): Set<string> => { expect(p.length === 4 && simple(p), `a quadrilateral: ${p.join(" ")}`).toBe(true); return namesBy(par(p).length, rts(p) === 4, eq4(p)); };
const namesBy = (k: number, r: boolean, e: boolean): Set<string> => new Set(["quadrilateral", ...(k === 1 ? ["trapezoid"] : []), ...(k === 2 ? ["parallelogram", ...(r ? ["rectangle"] : []), ...(e ? ["rhombus"] : []), ...(r && e ? ["square"] : [])] : [])]);
const best = (n: Set<string>): Name => (["square", "rectangle", "rhombus", "parallelogram", "trapezoid", "quadrilateral"] as const).find((k) => n.has(k))!;
const OF: Record<string, Set<string>> = { square: namesBy(2, true, true), rectangle: namesBy(2, true, false), rhombus: namesBy(2, false, true), parallelogram: namesBy(2, false, false), trapezoid: namesBy(1, false, false), quadrilateral: namesBy(0, false, false) };
const sing = (t: string) => t.replace(/rhombuses/g, "rhombus").replace(/(square|rectangle|parallelogram|trapezoid|quadrilateral)s\b/g, "$1");
const kind = (l: number[]) => { const m = Math.max(...l); return m > 90 ? "obtuse" : m === 90 ? "right" : "acute"; };
const pair = (t: string): P => { const m = /^\((\d+), (\d+)\)$/.exec(t); expect(m, t).not.toBeNull(); return [Number(m![1]), Number(m![2])]; };
const pairs = (t: string): P[] => [...t.matchAll(/\((\d+), (\d+)\)/g)].map((m) => [Number(m[1]), Number(m[2])]);
const N = (t: string) => (t.match(/\d+(?:\.\d+)?/g) ?? []).map(Number);
const DIR: Record<string, P> = { right: [1, 0], left: [-1, 0], up: [0, 1], down: [0, -1] };
const move = (t: string): P => t.split(", ").reduce<P>((a, z) => { const m = /^(right|left|up|down) (\d+)$/.exec(z); expect(m, t).not.toBeNull(); const [i, j] = DIR[m![1]]; return [a[0] + i * Number(m![2]), a[1] + j * Number(m![2])]; }, [0, 0]);
const MX = "(?:\\d+ \\d+/\\d+|\\d+/\\d+|\\d+(?:\\.\\d+)?)", SUM = new RegExp(`(?<![\\d/.] ?|[×÷+−] )(${MX})((?: [×÷+−] ${MX})+) = (${MX})(?![\\d/])`, "g");
const worked = (t: string) => { for (const m of t.matchAll(SUM)) {
  const l = [["+", V(m[1])] as [string, number], ...[...m[2].matchAll(new RegExp(` ([×÷+−]) (${MX})`, "g"))].map((z): [string, number] => [z[1], V(z[2])])], terms: number[] = [];
  for (const [o, n] of l) { if (o === "×") terms[terms.length - 1] *= n; else if (o === "÷") terms[terms.length - 1] /= n; else terms.push(o === "−" ? -n : n); }
  expect(close(terms.reduce((a, b) => a + b, 0), V(m[3])), `${m[0]} in: ${t}`).toBe(true);
} };
const uniq = <T,>(l: T[]) => new Set(l).size;
const tri3 = (l: number[]) => 2 * Math.max(...l) < l.reduce((a, b) => a + b, 0);

export function checkT16(q0: Question): boolean | null {
  const q: Question = { ...q0, question: clean(q0.question), answer: clean(q0.answer), right: clean(q0.right), wrong: q0.wrong.map((w) => ({ option: clean(w.option), text: clean(w.text) })) };
  const s = q.question, all = [q.answer, ...opts(q)], pic = q.pic as CountPic | undefined;
  worked(q.right); q.wrong.forEach((w) => worked(w.text));
  expect(/undefined|NaN|Infinity|\.\.|[#@]|\ba (?:obtuse|acute|isosceles|equilateral)\b|(?<![\d./]|\d )1 (?:hours|spaces|yards|meters|inches|centimeters)\b/.test(JSON.stringify([s, q.right, q.wrong])), JSON.stringify(q)).toBe(false);
  for (const o of all) expect(o.length, `${s}: ${o}`).toBeLessThan(32);
  const pl = pic?.kind === "plane" ? pic : undefined, pt: P[] = (pl?.pts ?? []).map((z): P => [z[0], z[1]]), [A, B, CC] = pt;
  if (pl) { pt.forEach((z, i) => { expect(z[0] >= 0 && z[1] >= 0 && z[0] <= pl.x && z[1] <= pl.y, s).toBe(true); expect(pl.pts![i][2]).toBe("ABCD"[i]); }); if (pl.loop) expect(pl.loop).toEqual(pt); }
  const at = (f: (z: P) => boolean) => pred(q, (o) => { const z = pair(o); expect(z[0] <= pl!.x && z[1] <= pl!.y && !pt.slice(0, 3).some((w) => w.join() === z.join()), `${s}: ${o}`).toBe(true); return f(z); });
  const geo = pic?.kind === "geo" ? (pic.shape.pts as P[]) : undefined, many = pic?.kind === "geoMany" ? pic.items.map((z) => z.pts as P[]) : [];
  const drawn = (o: string) => { const z = q.optionPics![o] as CountPic; expect(z.kind, o).toBe("geo"); return (z as Extract<CountPic, { kind: "geo" }>).shape.pts as P[]; };
  const bestIs = (n: Set<string>) => pred(q, (o) => o === best(n));
  let m: RegExpExecArray | null;

  // ---- 16.1.1 ----
  if ((m = /angles? (?:of a triangle are|of) (\d+)° and (\d+)°\. How many degrees is (?:the|its) third angle\?$/.exec(s))) return one(q, 180 - Number(m[1]) - Number(m[2]));
  if ((m = /One angle (?:of a right triangle )?is (\d+)°\. How many degrees is the other acute angle\?$/.exec(s))) { expect(s).toMatch(/right triangle/); return one(q, 90 - Number(m[1])); }
  if (/What kind of triangle is it\?$/.test(s)) {
    const n = N(s); let l: number[];
    if (/add up to|Together/.test(s)) { l = [180 - n[0]]; expect(l[0], s).toBeGreaterThan(n[0] / 2); }
    else { const [a, b] = n, c = /larger/.test(s) ? a + b : /times as large/.test(s) ? a * b : b; l = [a, c, 180 - a - c]; expect(Math.min(...l), s).toBeGreaterThan(5); }
    return pred(q, (o) => o === kind(l));
  }
  if ((m = /Which (?:triangle|one) is (?:an? )?(acute|right|obtuse)(?: triangle)?\?$/.exec(s)) && /two angles/.test(s)) { const k = m[1]; return pred(q, (o) => { const [a, b] = N(o); expect(a + b, o).toBeLessThan(180); return kind([a, b, 180 - a - b]) === k; }); }
  if ((m = /^Which angle of triangle ABC is (a right angle|obtuse)\?$/.exec(s))) { const w = m[1] === "obtuse" ? -1 : 0; expect(pt.length).toBe(3); return pred(q, (o) => (o === "none of them" ? pt.every((_, i) => ang(pt, i) !== w) : ang(pt, "ABC".indexOf(o.replace("angle ", ""))) === w)); }
  if (s === "Triangle ABC has a right angle at A. Which point can be C?") return at((z) => d(v(A, B), v(A, z)) === 0);
  if ((m = /^In a triangle, the second angle is (twice|\d+ times) the first, and the third is (twice|\d+ times) the first\. How many degrees is the (first|largest) angle\?$/.exec(s))) { const k = [m[1], m[2]].map((z) => (z === "twice" ? 2 : Number(z.split(" ")[0]))), a = 180 / (1 + k[0] + k[1]); return one(q, m[3] === "first" ? a : a * Math.max(...k)); }

  // ---- 16.1.2 ----
  if ((m = /Which (?:of these triangles|triangle) is (isosceles|scalene)\?/.exec(s)) && /sides are/i.test(s)) { const k = m[1] === "isosceles" ? 2 : 3; return pred(q, (o) => { const l = o.split(", ").map(V); expect(l.length === 3 && tri3(l), o).toBe(true); return uniq(l) === k; }); }
  if ((m = /perimeter of ([\d ./]+) (?:centimeters|inches)\. How (?:long is each side|many \w+ long is one side)/.exec(s))) { expect(s).toMatch(/[Ee]quilateral|Three equal sides/); return one(q, V(m[1]) / 3); }
  if ((m = /perimeter of (?:an isosceles triangle is )?([\d ./]+) (?:centimeters|inches)\. (?:Its shortest side is|The side that is shorter than the two equal sides is) ([\d ./]+) (?:centimeters|inches)\./.exec(s))) { const e = (V(m[1]) - V(m[2])) / 2; expect(e, s).toBeGreaterThan(V(m[2])); return one(q, e); }
  if ((m = /are? ([\d ./]+ (?:in\.|ft|cm|m)), ([\d ./]+ (?:in\.|ft|cm|m)), and ([\d ./]+ (?:in\.|ft|cm|m))\.? Which names fit it\?$/.exec(s)) || (m = /sides of ([\d ./]+ (?:in\.|ft|cm|m)), ([\d ./]+ (?:in\.|ft|cm|m)), and ([\d ./]+ (?:in\.|ft|cm|m))\.? Which names fit it\?$/.exec(s))) {
    const l = m.slice(1, 4).map((z) => { const w = /^([\d ./]+?) (in\.|ft|cm|m)$/.exec(z)!; return Math.round(V(w[1]) * ({ "in.": 1, ft: 12, cm: 1, m: 100 } as Record<string, number>)[w[2]] * 1000) / 1000; }), n = uniq(l); expect(tri3(l), s).toBe(true);
    return pred(q, (o) => o === ["isosceles and equilateral", "only isosceles", "only scalene"][n - 1]);
  }
  if (s === "AB and AC are the equal sides of isosceles triangle ABC. Which point can be C?") return at((z) => sq(v(A, B)) === sq(v(A, z)) && x(v(A, B), v(A, z)) !== 0);
  if ((m = /^Two sides of a triangular garden are ([\d ./]+) (?:yard|meter)s each\. The third side is ([\d ./]+) (?:yard|meter)s (longer|shorter)\. A fence costs \$(\d+) per/.exec(s))) { const e = V(m[1]), t = m[3] === "longer" ? e + V(m[2]) : e - V(m[2]), c = (2 * e + t) * Number(m[4]); expect(tri3([e, e, t]), s).toBe(true); return pred(q, (o) => close(Number(o.replace("$", "")), c)); }
  if ((m = /^A wire just makes an equilateral triangle with sides of ([\d ./]+) \w+\. The same wire then makes an isosceles triangle with two sides of ([\d ./]+) \w+\. How many/.exec(s))) { const a = V(m[1]), e = V(m[2]), t = 3 * a - 2 * e; expect(tri3([e, e, t]), s).toBe(true); return one(q, t); }

  // ---- 16.1.3 ----
  if ((m = /largest angle(?: of a triangle)? is (\d+)°, and (exactly two|no two) of its sides are equal\. Which two names fit it\?$/.exec(s))) { const R = `${kind([Number(m[1])])}, ${m[2] === "no two" ? "scalene" : "isosceles"}`; return pred(q, (o) => o === R); }
  if (/^(?:Which two names fit triangle ABC|How do you classify triangle ABC)/.test(s)) { const l = [0, 1, 2].map((i) => sq(sd(pt, i))), a = [0, 1, 2].map((i) => ang(pt, i)), R = `${a.includes(0) ? "right" : a.includes(-1) ? "obtuse" : "acute"}, ${uniq(l) === 3 ? "scalene" : "isosceles"}`; expect(uniq(l), s).toBeGreaterThan(1); return pred(q, (o) => o === R); }
  if ((m = /angles of (?:a triangle are )?(\d+)° and (\d+)°\. Which two names/.exec(s) ?? /angles of a triangle are (\d+)° and (\d+)°\. Which two names/.exec(s))) { const l = [Number(m[1]), Number(m[2]), 180 - Number(m[1]) - Number(m[2])]; expect(uniq(l), s).toBeGreaterThan(1); return pred(q, (o) => o === `${kind(l)}, ${uniq(l) === 3 ? "scalene" : "isosceles"}`); }
  if ((m = /^(?:Which sentence is true of every|You draw an?) ((?:right|obtuse|equilateral)(?: isosceles| scalene)?) triangle/.exec(s))) {
    // sample triangles of that kind, by their angles
    const T: Record<string, number[][]> = { "right isosceles": [[45, 45, 90]], equilateral: [[60, 60, 60]], "right scalene": [[30, 60, 90], [20, 70, 90]], "obtuse isosceles": [[20, 20, 140], [40, 40, 100]], "obtuse scalene": [[20, 30, 130], [35, 40, 105]] };
    const say = (o: string, l: number[]): boolean => {
      const ac = l.filter((z) => z < 90), big = Math.max(...l), dup = l.filter((z, i) => l.some((w, j) => j !== i && w === z)); let k: RegExpExecArray | null;
      if ((k = /^It has two (\d+)° angles\.$/.exec(o))) return l.filter((z) => z === Number(k![1])).length === 2;
      if ((k = /^Its equal angles are (\d+)° each\.$/.exec(o))) return dup.length > 0 && dup.every((z) => z === Number(k![1]));
      if ((k = /^One of its angles is (\d+)°\.$/.exec(o))) return l.includes(Number(k[1]));
      if ((k = /^Each of its angles is (\d+)°\.$/.exec(o))) return l.every((z) => z === Number(k![1]));
      const F: Record<string, boolean> = { "All its sides are equal.": uniq(l) === 1, "No two angles are equal.": uniq(l) === 3, "It is isosceles too.": uniq(l) < 3, "It is an acute triangle.": big < 90, "It is a scalene triangle.": uniq(l) === 3, "One of its angles is obtuse.": big > 90, "Only 2 angles are equal.": uniq(l) === 2,
        "Its acute angles are different.": ac.length === 2 && ac[0] !== ac[1], "Its 2 acute angles differ.": ac.length === 2 && ac[0] !== ac[1], "Two of its sides are equal.": uniq(l) < 3, "Two of its angles are equal.": uniq(l) < 3, "Its equal angles are acute.": dup.length > 0 && dup.every((z) => z < 90), "Its 2 acute angles are equal.": ac.length === 2 && ac[0] === ac[1], "Its equal angles are obtuse.": dup.length > 0 && dup.every((z) => z > 90), "It has 2 obtuse angles.": l.filter((z) => z > 90).length === 2 };
      expect(o in F, o).toBe(true); return F[o];
    };
    return pred(q, (o) => T[m![1]].every((l) => say(o, l)));
  }
  if ((m = /^The (?:largest angle of an isosceles triangle|top angle of an isosceles roof) is (\d+)°/.exec(s))) { expect(Number(m[1])).toBeGreaterThan(90); return one(q, (180 - Number(m[1])) / 2); }
  if ((m = /^(?:One angle of an isosceles triangle is|An isosceles triangle has an angle of) (\d+)°\. Which/.exec(s))) { const a = Number(m[1]); return pred(q, (o) => { const [b, c] = N(o); return a + b + c === 180 && uniq([a, b, c]) < 3; }); }
  if (s === "Triangle ABC is right and isosceles, with its right angle at A. Which point can be C?") return at((z) => d(v(A, B), v(A, z)) === 0 && sq(v(A, B)) === sq(v(A, z)));

  // ---- 16.2.1 ----
  if (/sides(?: of a quadrilateral)?(?:, in order,)? are .+ units long/.test(s) && /[Bb]est|fits it best/.test(s)) { const l = N(s.replace("4 right angles", "").replace("exactly 1 pair", "")); expect(l.length, s).toBe(4); if (/exactly 1 pair/.test(s)) { expect(uniq(l)).toBe(4); return bestIs(OF.trapezoid); } expect(l[0] === l[2] && l[1] === l[3], s).toBe(true); return bestIs(namesBy(2, /4 right angles/.test(s), l[0] === l[1])); }
  if (/^(?:What is the best name for quadrilateral ABCD|Which name fits quadrilateral ABCD best)\?$/.test(s)) return bestIs(names(pt));
  if ((m = /[Aa]ngle ([A-D])(?: of (?:parallelogram|rhombus) ABCD is| measures) (\d+)°\. How many degrees (?:is|does) angle ([A-D])/.exec(s))) { const k = Math.abs("ABCD".indexOf(m[1]) - "ABCD".indexOf(m[3])), a = Number(m[2]); expect(k).toBeGreaterThan(0); return one(q, k === 2 ? a : 180 - a); }
  if ((m = /[Tt]hree (?:angles of a quadrilateral|of its angles) are (\d+)°, (\d+)°, and (\d+)°/.exec(s))) return one(q, 360 - Number(m[1]) - Number(m[2]) - Number(m[3]));
  if ((m = /^A rhombus has a perimeter of ([\d.]+) units\. How many units long is each side\?$/.exec(s))) return one(q, Number(m[1]) / 4);
  if ((m = /^The perimeter of a (?:parallelogram|rectangle) is ([\d.]+) units\. One side is ([\d.]+) units long\. How many units long is the side next to it\?$/.exec(s))) return one(q, Number(m[1]) / 2 - Number(m[2]));
  if ((m = /^Two sides that meet in a parallelogram are (\d+) and (\d+) units long(?:\. The angle between them is|, with an angle of) (\d+)°/.exec(s) ?? /^A parallelogram has a side of (\d+) units next to a side of (\d+) units, and the angle between them is (\d+)°/.exec(s))) {
    const n = namesBy(2, m[3] === "90", m[1] === m[2]); return /NOT/.test(s) ? pred(q, (o) => !n.has(o)) : bestIs(n);
  }
  if ((m = /^A parallelogram has an? (\d+)° angle between sides of (\d+) and (\d+) units\. Which name is wrong for it\?$/.exec(s))) { const n = namesBy(2, m[1] === "90", m[2] === m[3]); return pred(q, (o) => !n.has(o)); }

  // ---- 16.2.2 ----
  if ((m = /^(?:Which of these shapes are (\w+)\?|Find every (\w+)\. Which shapes are they\?)$/.exec(s))) { const k = sing(m[1] ?? m[2]), R = many.map((p, i) => (names(p).has(k) ? "ABCDEF"[i] : "")).join(""); expect(R.length, s).toBeGreaterThan(1); return pred(q, (o) => (o.match(/\b[A-F]\b/g) ?? []).join("") === R); }
  if ((m = /^Ring 1 is for (.+)\. Ring 2 is for (.+)\. Where does this shape belong\?$/.exec(s))) { const f = (t: string) => (/right angles|rectangles/.test(t) ? rts(geo!) === 4 : /equal sides|rhombuses/.test(t) ? eq4(geo!) : expect(t).toBe("a rule")), i = f(m[1]), j = f(m[2]); names(geo!); return pred(q, (o) => o === (i && j ? "in both rings" : i ? "only in Ring 1" : j ? "only in Ring 2" : "outside both rings")); }
  if ((m = /^(?:Shapes )?([A-F, and]+?) (?:are in one group|belong together)/.exec(s))) {
    const g = (m[1].match(/\b[A-F]\b/g) ?? []).join(""); expect(uniq(many.map((p) => p.join("|")))).toBe(many.length);
    const F: Record<string, (p: P[]) => boolean> = { "4 right angles": (p) => rts(p) === 4, "4 equal sides": eq4, "2 pairs of parallel sides": (p) => par(p).length === 2, "exactly 1 parallel pair": (p) => par(p).length === 1, "at least 1 right angle": (p) => rts(p) > 0, "no right angles": (p) => rts(p) === 0 };
    return pred(q, (o) => { expect(o in F, o).toBe(true); return many.map((p, i) => (F[o](p) ? "ABCDEF"[i] : "")).join("") === g; });
  }
  if (/^Which four angles, in order, can belong to a (?:parallelogram that is not a rectangle|rhombus that is not a square)\?$/.test(s)) return pred(q, (o) => { const l = N(o); expect(l.length).toBe(4); return l[0] + l[1] === 180 && l[0] === l[2] && l[1] === l[3] && l[0] !== 90; });
  if ((m = /^Corner ([A-D]) moves to (\(\d+, \d+\))\. What is the best name for the new quadrilateral\?$/.exec(s))) { const i = "ABCD".indexOf(m[1]), z = pair(m[2]), n = names(pt.map((w, j) => (j === i ? z : w))); expect(best(names(pt)), s).not.toBe(best(n)); return bestIs(n); }
  if ((m = /^A shape is a (\w+)\. Which extra fact makes it a (\w+)\?$/.exec(s) ?? /^What more must you know to be sure that a (\w+) is a (\w+)\?$/.exec(s))) {
    // a parallelogram with that fact: does it always have the new name? [right angles?, equal sides?]
    const [r, e] = [OF[m[1]].has("rectangle"), OF[m[1]].has("rhombus")];
    const F: Record<string, [boolean, boolean]> = { "One angle is 90°.": [true, e], "All 4 angles are equal.": [true, e], "Two sides that meet are equal.": [r, true], "All 4 sides are equal.": [r, true], "Opposite angles are equal.": [r, e], "Opposite sides are equal.": [r, e], "Opposite sides are parallel.": [r, e], "Two angles are obtuse.": [false, e] };
    return pred(q, (o) => { expect(o in F, o).toBe(true); return namesBy(2, ...F[o]).has(m![2]); });
  }

  // ---- 16.2.3 ----
  const LIST: Record<string, string[]> = { "every name but trapezoid": ["parallelogram", "rectangle", "rhombus", "square"], "parallelogram, rectangle": ["parallelogram", "rectangle"], "parallelogram, rhombus": ["parallelogram", "rhombus"], "only parallelogram": ["parallelogram"], "only trapezoid": ["trapezoid"], "no other name": [] };
  const listIs = (n: string[]) => pred(q, (o) => { expect(o in LIST, o).toBe(true); return [...LIST[o]].sort().join() === n.filter((z) => z !== "quadrilateral").sort().join(); });
  if (/^(?:Besides quadrilateral, which names fit this shape|This shape is a quadrilateral\. Which other names fit it)\?$/.test(s)) return listIs([...names(geo!)]);
  if ((m = /^A box has (\d+) squares, (\d+) trapezoids, (\d+) rectangles that are not squares, and (\d+) rhombuses that are not squares\. How many of the shapes are (\w+)\?$/.exec(s))) { const k = sing(m[5]), n = [OF.square, OF.trapezoid, OF.rectangle, OF.rhombus].reduce((a, z, i) => a + (z.has(k) ? Number(m![i + 1]) : 0), 0); return one(q, n); }
  if ((m = /best names (?:for two shapes )?are (\w+) and (\w+)\./.exec(s))) { const [a, b] = [OF[m[1]], OF[m[2]]]; expect(m[1]).not.toBe(m[2]); return listIs([...a].filter((z) => b.has(z))); }
  if ((m = /(?:lists every name for ABCD but one|These names fit ABCD): ([a-z, ]+)\. Which (?:name is missing|one more name fits)\?$/.exec(s))) { const l = m[1].split(/, and |, | and /), n = names(pt); l.forEach((z) => expect(n.has(z), `${s}: ${z}`).toBe(true)); expect(l.length, s).toBe(n.size - 1); return pred(q, (o) => n.has(o) && !l.includes(o)); }
  if (/side lengths, in order/.test(s)) {
    const need = /not a (rhombus|square)/.test(s) ? 2 : 1; if (need === 1) expect(s).toMatch(/and a rhombus|also a rhombus/);
    return pred(q, (o) => { const l = N(o); expect(l.length).toBe(4); return l[0] === l[2] && l[1] === l[3] && uniq(l) === need; });
  }

  // ---- 16.2.4 ----
  if ((m = /[Ss]ide ([A-D]{2})(?: of ABCD is parallel to which side)?\?$/.exec(s) ?? /^Look at the grid\. Side ([A-D]{2}) of ABCD is parallel to which side\?$/.exec(s))) { const i = ["AB", "BC", "CD", "DA"].indexOf(m[1]); names(pt); return pred(q, (o) => (o === "no side" ? x(sd(pt, i), sd(pt, i + 2)) !== 0 : x(sd(pt, i), sd(pt, ["AB", "BC", "CD", "DA"].indexOf(o.replace("side ", "")))) === 0)); }
  if ((m = /[Ff]rom ([A-D]) to ([A-D]) (?:is|you go) ([a-z\d, ]+?)\. (?:What is the way|How do you go) from ([A-D]) to ([A-D])\?$/.exec(s))) {
    // place the parallelogram: A at 0, two free sides
    const [a, b, c, e] = [m[1], m[2], m[4], m[5]].map((z) => "ABCD".indexOf(z)), w = move(m[3]), other: P = [11, 97], p: P[] = [[0, 0], [0, 0], [0, 0], [0, 0]]; expect(s).toMatch(/parallelogram/); expect((a + 1) % 4).toBe(b);
    p[a] = [0, 0]; p[b] = w; p[(b + 1) % 4] = [w[0] + other[0], w[1] + other[1]]; p[(b + 2) % 4] = other;
    return pred(q, (o) => move(o).join() === v(p[c], p[e]).join());
  }
  if ((m = /goes ([a-z]+ \d+, [a-z]+ \d+)\. (?:Another side is parallel to it, but (shorter|longer)|The parallel side has another length)\. How can it go\?$/.exec(s))) { const a = move(m[1]); return pred(q, (o) => { const b = move(o); return x(a, b) === 0 && sq(a) !== sq(b) && (!m![2] || (m![2] === "longer") === sq(b) > sq(a)); }); }
  if (/CD (?:is|must be) parallel to AB/.test(s)) { expect(x(v(A, B), v(A, CC))).not.toBe(0); return at((z) => x(v(A, B), v(CC, z)) === 0); }
  if (/^Quadrilateral ABCD has corners .+ Which sides are parallel\?$/.test(s)) { const p = pairs(s); names(p); const k = par(p).join(); return pred(q, (o) => ({ "only AB and CD": "0", "only BC and DA": "1", "both opposite pairs": "0,1", "none of them": "" })[o] === k); }
  if (/^Which point D makes ABCD a trapezoid/.test(s)) return at((z) => { const p = [A, B, CC, z]; expect(simple(p), `${s}: ${z}`).toBe(true); return par(p).length === 1; });

  // ---- 16.2.5 ----
  if ((m = /^(?:Which point D finishes (\w+) ABCD|Three corners of (\w+) ABCD are drawn\. Where is corner D|Corner D is in the wrong place\. Where must it go to make ABCD a (\w+)|\w+ wanted to draw a (\w+), but D is wrong\. Where should D be)\?$/.exec(s))) { const k = m[1] ?? m[2] ?? m[3] ?? m[4]; if (pt[3]) expect(par(pt).length, s).toBeLessThan(2); return at((z) => { const p = [A, B, CC, z]; return simple(p) && names(p).has(k); }); }
  if (/What is the best name for the drawing\?$|^A drawing has its corners, in order, at /.test(s)) return bestIs(names(pairs(s)));
  if ((m = /^(?:Which drawing has|You must draw a shape with) (.+?)(?:\?|\. Which drawing is right\?)$/.exec(s))) {
    const F: Record<string, (p: P[]) => boolean> = { "exactly 1 pair of parallel sides and 2 right angles": (p) => par(p).length === 1 && rts(p) === 2, "4 equal sides, but no right angles": (p) => eq4(p) && rts(p) === 0, "2 pairs of parallel sides, no right angles, and no 4 equal sides": (p) => par(p).length === 2 && rts(p) === 0 && !eq4(p), "4 right angles, but not 4 equal sides": (p) => rts(p) === 4 && !eq4(p),
      "2 pairs of equal sides, but no parallel sides": (p) => { const l = [0, 1, 2, 3].map((i) => sq(sd(p, i))); return par(p).length === 0 && uniq(l) === 2 && l.every((z) => l.filter((w) => w === z).length === 2); } };
    expect(m[1] in F, s).toBe(true); return pred(q, (o) => { names(drawn(o)); return F[m![1]](drawn(o)); });
  }
  if (/can NOT be drawn|can nobody draw/.test(s)) return pred(q, (o) => {
    const k = o.split(/[ ,]/)[0], l = N(o); let ok: boolean;
    if (/sides/.test(o)) { expect(l.length, o).toBe(4); const e = uniq(l) === 1, opp = l[0] === l[2] && l[1] === l[3]; ok = k === "rhombus" || k === "square" ? e : k === "trapezoid" ? !opp && Math.abs(l[1] - l[3]) < l[0] + l[2] : opp; }
    else { const a = /two|four/.test(o) ? 90 : l[0]; ok = k === "rectangle" || k === "square" ? a === 90 : ["rhombus", "parallelogram", "trapezoid"].includes(k); }
    return !ok;
  });

  // ---- 16.3.1 ----
  if (pic?.kind === "tree") {
    const i = pic.nodes.findIndex((z) => z[0] === "?"), nm = (j: number, o: string) => sing((j === i ? o : pic.nodes[j][0]).toLowerCase()), t = pic.nodes.map((z) => z[0]);
    // each line leads from a name to a kind of it, and every name stands once
    return pred(q, (o) => !t.includes(o) && nm(i, o) in OF && pic.links.every(([a, b]) => OF[nm(b, o)].has(nm(a, o))));
  }
  if ((m = /^(?:Which word makes this true\?|Finish the sentence so that it is true:) (.+)\.$/.exec(s))) {
    const W = Object.values(OF), t = m[1];
    return pred(q, (o) => { const z = /^A (\w+) is (always|never|sometimes, but not always,) a (\w+)$/.exec(t.replace("___", o))!; expect(z, t).not.toBeNull(); expect(z[1] in OF && z[3] in OF, o).toBe(true); const a = W.filter((n) => n.has(z[1])), b = a.filter((n) => n.has(z[3])).length; return z[2] === "always" ? b === a.length : z[2] === "never" ? b === 0 : b > 0 && b < a.length; });
  }
  if ((m = /^(?:Every|All) (\w+) (?:has|have) (.+?)\. Which other shapes (?:must have this too|always have this)/.exec(s))) {
    const k = sing(m[1]); expect({ parallelogram: ["opposite sides of equal length", "opposite angles of equal size", "2 pairs of parallel sides"], rectangle: ["4 right angles", "equal lines from corner to opposite corner"], rhombus: ["4 equal sides", "lines between opposite corners that cross at right angles"] }[k], s).toContain(m[2]);
    const R = Object.keys(OF).filter((z) => z !== k && OF[z].has(k)).sort().join(); return pred(q, (o) => sing(o.replace("only ", "")).split(/, | and /).sort().join() === R);
  }
  if ((m = /"((?:Every|No) .+?)\.?" Which shape (?:shows that this is wrong|proves that this sentence is false)\?$/.exec(s))) {
    const c = m[1]; return pred(q, (o) => { const p = drawn(o), n = names(p), z = /^(Every|No) (\w+) (?:is a|has) (.+)$/.exec(c)!; expect(z, c).not.toBeNull(); const has = z[3] === "right angles" ? rts(p) > 0 : z[3] === "4 equal sides" ? eq4(p) : n.has(z[3]); expect(z[3] in OF || /right angles|equal sides/.test(z[3]), c).toBe(true); return n.has(z[2]) && (z[1] === "Every" ? !has : has); });
  }
  if ((m = /cuts out (\d+) rectangles and (\d+) rhombuses\. Of these shapes, (\d+) are squares, so they were counted in both groups\. How many shapes are there\?$/.exec(s))) return one(q, Number(m[1]) + Number(m[2]) - Number(m[3]));
  if ((m = /^There are (\d+) shapes on a wall\. (\d+) are rectangles, (\d+) are rhombuses, and every shape is one or the other or both\. How many are squares\?$/.exec(s))) return one(q, Number(m[2]) + Number(m[3]) - Number(m[1]));
  if ((m = /^(?:A|\w+ draws a) (\w+) (?:that )?is not a (\w+)\. Which name (can still|can NOT|is possible|is impossible)/.exec(s))) { const [a, b] = [m[1], m[2]], L = Object.values(OF).filter((n) => n.has(a) && !n.has(b)), can = /still|is possible/.test(m[3]); return pred(q, (o) => L.some((n) => n.has(o)) === can); }

  // ---- 16.4.1 ----
  if ((m = /(?:says that|enough to prove that) a quadrilateral is a (\w+)[.?]/.exec(s))) {
    // shapes: [pairs of parallel sides, right angles, 4 equal sides, pairs of equal sides, equal angles in pairs]
    const F: Record<string, (z: { k: number; r: number; e: boolean; two: boolean; ea: boolean }) => boolean> = { "2 pairs of parallel sides": (z) => z.k === 2, "1 pair of parallel sides": (z) => z.k >= 1, "exactly 1 parallel pair": (z) => z.k === 1, "no parallel sides": (z) => z.k === 0, "4 equal sides": (z) => z.e, "4 right angles": (z) => z.r === 4, "4 equal angles": (z) => z.r === 4, "2 right angles": (z) => z.r >= 2, "1 right angle": (z) => z.r >= 1, "2 equal sides": (z) => z.two, "2 pairs of equal sides": (z) => z.two && z.k !== 1, "2 equal angles": (z) => z.ea, "4 equal sides, 4 right angles": (z) => z.e && z.r === 4, "4 equal sides, 4 equal angles": (z) => z.e && z.r === 4 };
    const Z = [{ k: 2, r: 4, e: true, two: true, ea: true }, { k: 2, r: 4, e: false, two: true, ea: true }, { k: 2, r: 0, e: true, two: true, ea: true }, { k: 2, r: 0, e: false, two: true, ea: true }, { k: 1, r: 2, e: false, two: false, ea: true }, { k: 1, r: 0, e: false, two: true, ea: true }, { k: 0, r: 0, e: false, two: true, ea: true }, { k: 0, r: 1, e: false, two: false, ea: false }];
    return pred(q, (o) => { expect(o in F, o).toBe(true); const l = Z.filter(F[o]); return l.length > 0 && l.every((z) => namesBy(z.k, z.r === 4, z.e).has(m![1])); });
  }
  if ((m = /^(?:When is a (\w+) also a (\w+)\?|Finish the argument: A (\w+) is ___ a (\w+)\. Which words are right\?)$/.exec(s))) {
    const a = m[1] ?? m[3], b = m[2] ?? m[4], L = Object.values(OF).filter((n) => n.has(a)), H = L.filter((n) => n.has(b)), same = (f: (n: Set<string>) => boolean) => H.length > 0 && H.length < L.length && L.every((n) => f(n) === n.has(b));
    return pred(q, (o) => (o === "always" ? H.length === L.length : o === "never" ? H.length === 0 : o === "only with 4 right angles" ? same((n) => n.has("rectangle")) : o === "only with 4 equal sides" ? same((n) => n.has("rhombus")) : expect(o).toBe("words"))! as boolean);
  }
  if ((m = /"Every quadrilateral with (.+?) (is a \w+|has no right angles)\." Which shape (?:shows the mistake|proves that this is wrong)\?$/.exec(s))) {
    return pred(q, (o) => {
      const l = N(o), k = o.split(" ").find((w) => w in OF)!, r = k === "square" || k === "rectangle" ? 4 : l[0] === 90 ? 2 : 0; if (k === "rectangle") expect(l[0], o).not.toBe(l[1]); if (k === "square") expect(l[0], o).toBe(l[1]); if (k === "rhombus") expect(l[0], o).not.toBe(90);
      const pre = { "4 right angles": r === 4, "4 equal sides": OF[k].has("rhombus"), "a right angle": r > 0, "parallel sides": true }[m![1]]!; expect(pre, m![1]).toBeDefined();
      return pre && !(m![2] === "has no right angles" ? r === 0 : OF[k].has(m![2].replace("is a ", "")));
    });
  }
  if (/^(?:Which words describe quadrilateral ABCD|What can you prove about ABCD)/.test(s)) { const b = best(names(pt)); return pred(q, (o) => o === { square: "a rectangle and a rhombus", rectangle: "a rectangle, but not a square", rhombus: "a rhombus, but not a square", parallelogram: "a parallelogram, nothing more", trapezoid: "a trapezoid", quadrilateral: "" }[b]); }
  if ((m = /^(?:A rhombus has a right angle, and its side is|Two sides that meet in a rectangle are equal\. Each is) ([\d.]+) units long\. What is its area, in square units\?$/.exec(s))) return one(q, Number(m[1]) ** 2);
  if ((m = /^A (?:rectangle is also a rhombus|rhombus is also a rectangle)\. Its perimeter is ([\d.]+) units\. What is its area, in square units\?$/.exec(s))) return one(q, (Number(m[1]) / 4) ** 2);
  if ((m = /^A box holds (\d+) parallelograms\. (\d+) have 4 right angles, (\d+) have 4 equal sides, and (\d+) have both\. How many (.+)\?$/.exec(s))) { const [n, r, e, b] = m.slice(1, 5).map(Number), R = { "are neither rectangles nor rhombuses": n - (r + e - b), "are rectangles, but not squares": r - b, "are rhombuses, but not squares": e - b }[m[5]]; expect(R, s).toBeDefined(); return one(q, R!); }
  return null;
}
