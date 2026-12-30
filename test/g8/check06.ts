// Grade 8 Topic 6 (Congruence and Similarity): every question's answer worked out again from its words and its picture, and every
// mistake checked to be wrong (test/math-g8.test.ts). A move is read from its words or its rule and tried out on the drawn corners;
// two figures are compared by their sides; an angle is measured in the drawing, and every angle that is written there must have
// its size. Moves from life and descriptions are written here once more. Nothing is taken from the generators.
import { expect } from "vitest";
import type { Question } from "../../src/math/course";
import type { CountPic } from "../../src/render/art-count";
import { clean, ev } from "./check01";
import { worked } from "./check02";

type P = [number, number]; type F = (p: P) => P;
type Quad = Extract<CountPic, { kind: "quad4" }>; type Angs = Extract<CountPic, { kind: "angs" }>;
const abs = Math.abs, close = (a: number, b: number, e = 1e-7) => abs(a - b) < e, eqP = (a: P, b: P) => close(a[0], b[0]) && close(a[1], b[1]);
const num = (t: string) => Number(t.replace("−", "-")), PT = /\((−?\d+(?:\.\d+)?), (−?\d+(?:\.\d+)?)\)/g;
const pts = (t: string): P[] => [...t.matchAll(PT)].map((m) => [num(m[1]), num(m[2])]), nums = (t: string) => [...t.matchAll(/\d+(?:\.\d+)?/g)].map((m) => Number(m[0]));
const GEN: P[] = [[2, 5], [-3, 7], [11, -4]], same = (f: F, g: F) => GEN.every((p) => eqP(f(p), g(p)));
const frac = (t: string) => { const m = /^(\d+(?:\.\d+)?)(?:\/(\d+))?$/.exec(t); expect(m, t).not.toBeNull(); return Number(m![1]) / Number(m![2] ?? 1); };

/** one move in words, in a rule, or undefined */
const move1 = (t: string): F | undefined => {
  let m = /→ \((.+), (.+)\)/.exec(t) ?? /^\(([^()]*[xy][^()]*), ([^()]*[xy][^()]*)\)$/.exec(t);
  if (m) { const [a, b] = [m[1], m[2]]; return ([x, y]) => [ev(a, { x, y }), ev(b, { x, y })]; }
  if ((m = /Stretch (to the sides|up and down) only, by (\d+(?:\/\d+)?)/.exec(t))) { const k = frac(m[2]), s = m[1] !== "up and down"; return ([x, y]) => (s ? [k * x, y] : [x, k * y]); }
  if (/x-axis/.test(t)) return ([x, y]) => [x, -y];
  if (/y-axis/.test(t)) return ([x, y]) => [-x, y];
  if (/y = x/.test(t)) return ([x, y]) => [y, x];
  if ((m = /^(x|y) = (−?\d+)$/.exec(t))) { const c = num(m[2]); return m[1] === "x" ? ([x, y]) => [2 * c - x, y] : ([x, y]) => [x, 2 * c - y]; }
  if ((m = /(\d+)°( counterclockwise| clockwise)?/.exec(t))) { const k = (((Number(m[1]) / 90) * (m[2] === " clockwise" ? -1 : 1)) % 4 + 4) % 4; expect(k === 2 || k === 0 || !!m[2], t).toBe(true); return (p) => { let [x, y] = p; for (let i = 0; i < k; i++) [x, y] = [-y, x]; return [x, y]; }; }
  if ((m = /(?:dilate|dilated|factor|resized)(?: [A-Z]+| it)?(?: by)?(?: the scale factor)? (\d+(?:\/\d+)?)/i.exec(t))) { const k = frac(m[1]); return ([x, y]) => [k * x, k * y]; }
  const h = /(\d+) (?:units? )?(right|left)/.exec(t), v = /(\d+) (?:units? )?(up|down)/.exec(t); if (!h && !v) return undefined;
  const a = h ? Number(h[1]) * (h[2] === "right" ? 1 : -1) : 0, b = v ? Number(v[1]) * (v[2] === "up" ? 1 : -1) : 0; return ([x, y]) => [x + a, y + b];
};
/** one move or two in a row */
const move = (t: string): F => {
  const l = t.split(/, (?:and )?then | and then /).map((x) => move1(x.trim())); expect(l.every(Boolean) && l.length < 3, `a move: ${t}`).toBe(true); return l.length === 1 ? l[0]! : (p) => l[1]!(l[0]!(p));
};
/** all moves of one kind that take a to b */
const ALL: Record<string, F[]> = { m: [([x, y]) => [x, -y], ([x, y]) => [-x, y]], r: [([x, y]) => [-y, x], ([x, y]) => [-x, -y], ([x, y]) => [y, -x]] };
const infer = (k: string, a: P, b: P): F => {
  if (k === "t") return ([x, y]) => [x + b[0] - a[0], y + b[1] - a[1]];
  if (k === "d") { const i = a[0] ? 0 : 1, s = b[i] / a[i]; expect(eqP([a[0] * s, a[1] * s], b), "a dilation").toBe(true); return ([x, y]) => [x * s, y * s]; }
  const l = ALL[k].filter((f) => eqP(f(a), b)); expect(l.length, `one ${k} from ${a} to ${b}`).toBe(1); return l[0];
};
const kindIn = (t: string) => (/translat/.test(t) ? "t" : /reflect/.test(t) ? "m" : /rotat/.test(t) ? "r" : (expect(/dilat/.test(t), t).toBe(true), "d"));
const setEq = (A: P[], B: P[]) => A.length === B.length && A.every((p) => B.some((q) => eqP(p, q)));
const sides = (A: P[]) => A.map((p, i) => { const q = A[(i + 1) % A.length]; return Math.hypot(p[0] - q[0], p[1] - q[1]); }).sort((a, b) => a - b);
/** the scale factor of two triangles, by their sides, or undefined */
const ratio = (A: P[], B: P[]) => { const [a, b] = [sides(A), sides(B)], k = b[0] / a[0]; return a.every((v, i) => close(v * k, b[i], 1e-6)) ? k : undefined; };
const area = (A: P[]) => A.reduce((t, p, i) => { const q = A[(i + 1) % A.length]; return t + p[0] * q[1] - q[0] * p[1]; }, 0) / 2;
/** the kinds of one move about the origin that take A to B, corner by corner */
const kindsOf = (A: P[], B: P[]) => ["t", "m", "r", "d"].filter((k) => { if (k === "m" || k === "r") return ALL[k].some((f) => A.every((p, i) => eqP(f(p), B[i]))); if (k === "t") { const f = infer("t", A[0], B[0]); return A.every((p, i) => eqP(f(p), B[i])); } const i = A.findIndex((p) => p[0]), s = B[i][0] / A[i][0]; return s > 0 && !close(s, 1) && A.every((p, j) => eqP([p[0] * s, p[1] * s], B[j])); });
const KIND: Record<string, string> = { Translation: "t", Reflection: "m", Rotation: "r", Dilation: "d" };
const LIFE: [RegExp, string][] = [[/A drawer slides out|An elevator goes|A chess rook|on a straight airport belt|A hockey puck/, "t"], [/mirror writing|upside down in a still lake|left footprint and a right|A selfie shows/, "m"], [/wind turbine|minute hand|swings open on its hinges|steering wheel|Ferris wheel/, "r"], [/zoom in on a map|projector shows|pupil of an eye/, "d"]];
const CLUES: [RegExp, string][] = [[/moves the same distance in the same direction|x grows by the same number, and y stays the same/, "t"], [/run counterclockwise|equally far from one line|Points on one line stay in place/, "m"], [/move around it on circles|a quarter of a circle around/, "r"], [/every side gets twice as long/, "d"]];

// ---- angles in a drawing ----
const dirOf = (g: Angs, v: number, a: number) => (Math.atan2(g.p[a][1] - g.p[v][1], g.p[a][0] - g.p[v][0]) * 180) / Math.PI;
const size = (g: Angs, [v, a, c]: readonly [number, number, number, ...unknown[]]) => (((dirOf(g, v, c) - dirOf(g, v, a)) % 360) + 360) % 360;
/** the place of an angle at two lines (points 2-3 and 4-5) with a line across (6-7): crossing, between the lines?, right of the line across? */
const spot = (g: Angs, l: readonly [number, number, number, ...unknown[]]) => {
  const v = l[0], m = ((dirOf(g, v, l[1]) + size(g, l) / 2) * Math.PI) / 180, d: P = [Math.cos(m), Math.sin(m)], cr = (a: P, b: P) => a[0] * b[1] - a[1] * b[0], L: P = [g.p[3][0] - g.p[2][0], g.p[3][1] - g.p[2][1]], o: P = [g.p[1 - v][0] - g.p[v][0], g.p[1 - v][1] - g.p[v][1]], up: P = [g.p[0][0] - g.p[1][0], g.p[0][1] - g.p[1][1]];
  return { v, inside: cr(L, d) * cr(L, o) > 0, right: cr(up, d) < 0, above: cr(L, d) > 0 };
};
type S = ReturnType<typeof spot>;
const NAME = (a: S, b: S) => (a.v === b.v ? (a.above !== b.above && a.right !== b.right ? "Vertical angles" : "Adjacent angles") : a.above === b.above && a.right === b.right ? "Corresponding angles" : a.inside && b.inside ? (a.right === b.right ? "Same-side interior angles" : "Alternate interior angles") : !a.inside && !b.inside && a.right !== b.right ? "Alternate exterior angles" : "no name");
const SPOT: [RegExp, string][] = [[/between two lines, on opposite sides/, "Alternate interior angles"], [/between two lines, on the same side/, "Same-side interior angles"], [/outside two lines, on opposite sides/, "Alternate exterior angles"], [/same place at both crossings|above the first line and one above the second line, both to the right/, "Corresponding angles"], [/opposite each other at one crossing/, "Vertical angles"], [/share one side and make a straight line/, "Adjacent angles"]];

export function checkT6(q0: Question, id: string): boolean | null {
  const cl = (t: string) => clean(t), q: Question = { ...q0, question: cl(q0.question), answer: cl(q0.answer), right: cl(q0.right), wrong: q0.wrong.map((w) => ({ option: cl(w.option), text: cl(w.text) })) };
  const s = q.question, L = id.replace("/us", "").slice(3), bad = q.wrong.map((w) => w.option), rest = q.right.slice(q.answer.length + 1).trim(), pic = q.pic as CountPic | undefined;
  const Q4 = pic?.kind === "quad4" ? (pic as Quad) : undefined, A = pic?.kind === "angs" ? { ...(pic as Angs), labs: ((pic as Angs).labs ?? []).map((l): [number, number, number, string] => [l[0], l[1], l[2], cl(l[3])]) } : undefined, figs = (Q4?.figs ?? []).map((f) => f.p as P[]), n = (Q4?.figs ?? []).map((f) => f.n ?? []);
  worked(rest); q.wrong.forEach((w) => worked(w.text));
  const pics = q0.optionPics ? new Map(Object.entries(q0.optionPics).map(([k, p]) => [cl(k), p as Quad])) : undefined;
  if (pics) expect([...pics.keys()].sort(), s).toEqual([q.answer, ...bad].sort());
  const pred = (f: (o: string) => boolean) => { expect(f(q.answer), `${s} → ${q.answer} ${JSON.stringify(pic)}`).toBe(true); for (const b of bad) expect(f(b), `${s} → ${b} is also right ${JSON.stringify(pic)}`).toBe(false); return true; };
  const val = (x: number, suf = "") => { expect(Number.isFinite(x), s).toBe(true); return pred((o) => o.endsWith(suf) && /^\d+(\.\d+)?(\/\d+)?$/.test(o.slice(0, o.length - suf.length)) && close(frac(o.slice(0, o.length - suf.length)), x)); };
  const at = (p: P) => pred((o) => { const l = pts(o); return l.length === 1 && eqP(l[0], p); });
  /** a rule or words as an option */
  const does = (g: F, back = false) => pred((o) => { const f = move(o); return back ? same((p) => f(g(p)), (p) => p) : same(f, g); });
  const isRule = /\(x, y\) → \?/.test(s);
  // the two figures of every graph as an answer: the first one is blue, and the text names the corners of the second one
  const G = (o: string) => { const f = pics!.get(o)!.figs!; expect(f.length === 2 && !f[0].c && f[1].c === 1 && f.every((x) => abs(area(x.p)) > 0.4)).toBe(true); return f.map((x) => x.p as P[]); };

  // ---- one figure and its image: graphs and corners ----
  if (/^6\.(1\.1|2\.1|3\.1|4\.3|6\.1)$/.test(L)) {
    if (pics) { const g = move(/by the rule (.+?)[.?](?: |$)/.exec(s)?.[1] ?? /Triangle [A-Z]+ is (.+?)\. (?:Which|On which)/.exec(s)![1]); return pred((o) => { const [a, b] = G(o); expect(a, s).toEqual(G(q.answer)[0]); expect(setEq(pts(o), b), `the corners in the name of ${o}`).toBe(true); return a.every((p, i) => eqP(g(p), b[i])); }); }
    if (/Point|coordinates of/.test(s)) return at(move(/ is (.+?)\. (?:What|Where)/.exec(s)![1])(pts(s)[0]));
    const corner = (c: string) => { const i = n[0].map((x) => x.replace("′", "")).indexOf(c); expect(i, `${c} in ${s}`).toBeGreaterThan(-1); return i; };
    let m = /^([A-Z]+) is (.+?)(?:\.|, and you see) .*Where is ([A-Z])′\?$/.exec(s);
    if (m) { expect(Q4!.pts.length).toBe(1); const [x, y, l] = Q4!.pts[0], g = infer(kindIn(m[2]), figs[0][corner(l[0])], [x, y]); return at(g(figs[0][corner(m[3])])); }
    m = /The move(?: was)?: (.+)\. Where was ([A-Z])\?$/.exec(s); if (m) { const g = move(m[1]), i = corner(m[2]); expect(n[0].every((x) => x.endsWith("′"))).toBe(true); return pred((o) => eqP(g(pts(o)[0]), figs[0][i])); }
    if (/Which corner/.test(s)) { const g = move(s.replace(/Which corner.+?\?/, "").trim()), w = figs[0].flatMap((p, i) => (eqP(g(p), figs[1][i]) ? [] : [n[1][i]])); expect(w.length, s).toBe(1); return pred((o) => o === w[0]); }
    if (/Which dot/.test(s)) { const c = /Which dot is ([A-Z])′\?/.exec(s)?.[1] ?? /image of ([A-Z])\?/.exec(s)![1], g = move(s.replace(/Which dot.+?\?/, "").trim())(figs[0][corner(c)]); expect(Q4!.pts.length).toBe(4); return pred((o) => { const d = Q4!.pts.find((p) => p[2] === o.slice(4))!; return eqP([d[0], d[1]], g); }); }
    m = /^(.+)\. Where (?:do you draw|is) ([A-Z])′\?$/.exec(s); if (m) return at(move(m[1])(figs[0][corner(m[2])]));
  }
  // ---- coordinates ----
  if (/^6\.(1\.2|2\.2|3\.2|6\.2)$/.test(L)) {
    const p = pts(s);
    if (/a and b|Find a/.test(s)) { const m = /\(a, (−?[\d.]+)\) is (.+?)(?:\.| and lands on) .*?\((−?[\d.]+), b\)/.exec(s)!, g = move(m[2]); return pred((o) => { const [, a, b] = /^a = (.+), b = (.+)$/.exec(o)!; return eqP(g([num(a), num(m[1])]), [num(m[3]), num(b)]); }); }
    if (/Which turn|How far did it turn/.test(s)) return pred((o) => eqP(move1(o)!(p[0]), p[1]));
    let m = /^(?:A|In a) (translation|reflection|rotation|dilation)/.exec(s); if (m && p.length === 3) return at(infer(kindIn(m[1]), p[0], p[1])(p[2]));
    if (/times in a row|turns in a row/.test(s)) { const k = Number(/(\d+) (?:times|turns) in a row/.exec(s)![1]), g = move1(/90° \w+/.exec(s)![0])!; let x = p[0]; for (let i = 0; i < k; i++) x = g(x); return at(x); }
    m = /^Point [A-Z] is (.+?)\. Its image is|Before that, point [A-Z] was (.+?)\. What/.exec(s); if (m) { const g = move(m[1] ?? m[2]); return pred((o) => eqP(g(pts(o)[0]), p[0])); }
    if (/rule/.test(s)) return at(move1(/\(x, y\) → \(.+?\)(?=\. )/.exec(s)![0])!(p[0]));
    return at(move(s.replace(PT, ""))(p[0]));
  }
  // ---- rules ----
  if (/^6\.(1\.3|3\.4|6\.4)$/.test(L)) {
    if (figs.length === 2) return pred((o) => { const g = move(o); return figs[0].every((p, i) => eqP(g(p), figs[1][i])); });
    const p = pts(s), r1 = /\(x, y\) → (\([^?]+?\))(?=[ .?]|$)/.exec(s);
    if (/point and image|Which pair/.test(s)) { const g = move(r1![0]); return pred((o) => { const [a, b] = pts(o); return eqP(g(a), b); }); }
    if (/moves it back|Undo the rule/.test(s)) return does(move(r1![0]), true);
    if (r1) return does(move(r1[0]));
    if (/both from the origin|follow each other/.test(s)) { const k = [...s.matchAll(/by (\d+(?:\/\d+)?)/g)].map((m) => frac(m[1])); expect(k.length).toBe(2); return does(([x, y]) => [x * k[0] * k[1], y * k[0] * k[1]]); }
    if (p.length === 2) { expect(isRule).toBe(true); return pred((o) => eqP(move(o)(p[0]), p[1])); }
    if (/^(What is the rule of|Which rule belongs to) the/.test(s)) return does(move(s.replace("(x, y) → ?", "")));
  }
  if (L === "6.3.3") {
    const isK = (k: string) => pred((o) => KIND[o] === k), one = (l: string[]) => { expect(l.length, `one kind: ${s} ${l}`).toBe(1); return isK(l[0]); };
    if (pics) { const k = kindIn(s.toLowerCase()); return pred((o) => { const [a, b] = G(o), l = kindsOf(a, b); expect(l.length, `one kind: ${o}`).toBe(1); return l[0] === k; }); }
    if (figs.length) return one(kindsOf(figs[0], figs[1]));
    if (/\(x, y\) →/.test(s)) { const g = move(/\(x, y\) → \([^?]+\)/.exec(s)![0]); return one([...kindsOf(GEN, GEN.map(g)), ...(same(g, ([x, y]) => [y, x]) ? ["m"] : [])]); }
    const p = pts(s); if (p.length === 6) return one(kindsOf(p.slice(0, 3), p.slice(3)));
    const l = [...LIFE, ...CLUES].filter(([r]) => r.test(s)); expect(l.length, `known once: ${s}`).toBe(1); return isK(l[0][1]);
  }
  if (L === "6.4.1") {
    if (/reflected to|mirror line/.test(s)) return pred((o) => { const g = move1(o)!; return figs[0].every((p, i) => eqP(g(p), figs[1][i])); });
    if (figs.length) return pred((o) => { const g = move(o); return figs[0].every((p, i) => eqP(g(p), figs[1][i])); });
    const p = pts(s); if (p.length === 4) { const [a, b, c, d] = /segment/.test(s) ? p : [p[0], p[2], p[1], p[3]]; return pred((o) => eqP(move(o)(a), c) && eqP(move(o)(b), d)); }
    const [a, b] = /^First: /.test(s) ? [/First: (.+?)\. Then/.exec(s)![1], /Then: (.+?)\. Which/.exec(s)![1]] : /^A figure moves/.test(s) ? [/moves (.+?), and then/.exec(s)![1], /and then (.+?)\. Which/.exec(s)![1]] : /^A figure is/.test(s) ? [/^A figure is (.+?), and/.exec(s)![1], /is then (.+?)\. Which/.exec(s)![1]] : [/^First (.+?), then/.exec(s)![1], /then (.+?): write/.exec(s)![1]];
    const [f, g] = [move(a), move(b)]; return does((x) => g(f(x)));
  }
  if (L === "6.4.2") {
    if (/next\?$|step 2/.test(s)) { const f = move(/^(?:First|Step 1)[,:] (.+?)\. /.exec(s)![1]); return pred((o) => { const g = move(o); return figs[0].every((p, i) => eqP(g(f(p)), figs[1][i])); }); }
    if (figs.length) return pred((o) => { const g = move(o); const all = figs[0].map(g); return setEq(all, figs[1]) && all.every((p, i) => eqP(p, figs[1][i])); });
    if (/bring it back|undo/.test(s)) return does(move(s.replace(/^A figure moves in two steps\. /, "").replace(/\. Which two.+$/, "")), true);
    if (/same image as this|do the same/.test(s)) return does(move(s.replace(/^Which two moves give the same image as this\? /, "").replace(/\. You want.+$/, "")));
    const p = pts(s); if (p.length === 2) return pred((o) => eqP(move(o)(p[0]), p[1]));
  }
  if (L === "6.5.1") {
    if (pics) { const not = /NOT|does not/.test(s); return pred((o) => { const [a, b] = G(o), k = ratio(a, b); return (k !== undefined && close(k, 1)) !== not; }); }
    if (figs.length) { const k = ratio(figs[0], figs[1]), Y: Record<string, string> = { "Yes, by a translation": "t", "Yes, by a reflection": "m", "Yes, by a rotation": "r" }; if (k !== undefined && close(k, 1)) { const l = ["t", "m", "r"].filter((x) => [0, 1, 2].some((i) => [1, -1].some((d) => kindsOf(figs[0], [0, 1, 2].map((j) => figs[1][(i + d * j + 6) % 3])).includes(x)))); expect(l.length, JSON.stringify(figs)).toBe(1); return pred((o) => Y[o] === l[0]); } return pred((o) => o === "No, some sides have other lengths"); }
    if (isRule) return pred((o) => { const g = move(o), k = ratio(GEN, GEN.map(g)); return !(k !== undefined && close(k, 1)); });
    let m = /([A-Z]{3}) (?:is congruent to triangle|and) ([A-Z]{3}).*(?:side is as long as|Which side matches|equals angle|as large as angle) ([A-Z]{1,2})\?$/.exec(s); if (m) { const [, a, b, x] = m, y = [...x].map((c) => b[a.indexOf(c)]); return pred((o) => { const t = o.split(" ")[1]; return t.length === y.length && [...t].sort().join() === [...y].sort().join(); }); }
    m = /([A-Z]{4}) (?:and|is congruent to) ([A-Z]{4})/.exec(s); if (m && /x/.test(s)) { const [, a, b] = m, l = [...s.matchAll(/([A-Z]{2}) = ([^,.]+?)(?=,| and|\.)/g)].map((c) => [c[1], c[2]]), e = l.find((c) => /x/.test(c[1]))!, w = [...e[0]].map((c) => b[a.indexOf(c)]).sort().join(""), t = l.find((c) => [...c[0]].sort().join("") === w)!; expect(l.length).toBe(3); return pred((o) => close(ev(e[1], { x: Number(o) }), Number(t[1]))); }
    const p = pts(s); if (p.length === 3 && /congruent to/.test(s)) return pred((o) => { const k = ratio(p, pts(o)); return k !== undefined && close(k, 1); });
  }
  const FAC = (o: string, k: number) => { const m = /^(Enlargement|Reduction), factor (.+)$/.exec(o)!; return close(frac(m[2]), k) && (m[1] === "Enlargement") === k > 1; };
  if (L === "6.6.3" || L === "6.6.5") {
    const end = (k: number) => (L === "6.6.3" ? val(k) : pred((o) => FAC(o, k))), v = nums(s.replace(/\d+\/\d+/g, "")), fr = [...s.matchAll(/(?:by|factor is) (\d+(?:\/\d+)?)(?=[,. ])/g)].map((m) => frac(m[1]));
    if (figs.length) { const i = figs[0].findIndex((p) => p[0]), k = figs[1][i][0] / figs[0][i][0]; expect(figs[0].every((p, j) => eqP([p[0] * k, p[1] * k], figs[1][j]))).toBe(true); return end(k); }
    if (/NOT a dilation|Which one is not/.test(s)) return pred((o) => { const g = move(o), a = g([1, 1]); return !(close(a[0], a[1]) && GEN.every((p) => eqP(g(p), [p[0] * a[0], p[1] * a[0]]))); });
    if (/Which scale factor (gives|fits)/.test(s)) { const big = /enlargement|larger/.test(s); return pred((o) => frac(o) > 1 === big && !close(frac(o), 1)); }
    const p = pts(s); if (p.length === 2) { const [a, b] = s.indexOf("′") < s.indexOf(")") ? [p[1], p[0]] : p; const k = b[0] / a[0]; expect(close(a[1] * k, b[1])).toBe(true); return end(k); }
    if (/^A copier|^You copy/.test(s)) return end(v[0] / 100);
    if (/whole change|both together/.test(s)) { expect(fr.length).toBe(2); return end(fr[0] * fr[1]); }
    if (/second (scale factor|one)/.test(s)) { const a = Number(/(?:side of|change) (\d+)/.exec(s)![1]), b = Number(/(?:it is|to) (\d+)/.exec(s)![1]); expect(fr.length).toBe(1); return end(b / a / fr[0]); }
    if (/center/.test(s)) return end((v[0] + v[1]) / v[0]);
    if (/perimeter/.test(s)) return end(v[2] / (2 * (v[0] + v[1])));
    if (v.length === 2) { const [a, b] = /was \d+ \w+ long before/.test(s) ? [v[1], v[0]] : v; return end(b / a); }
  }
  if (L === "6.7.1") {
    if (pics) return pred((o) => { const [a, b] = G(o); return ratio(a, b) !== undefined; });
    const sim = (a: number, b: number, c: number, d: number) => close(a * d, b * c) || close(a * c, b * d), v = nums(s);
    if (/^Rectangle A|^One rectangle/.test(s)) { const [a, b, c, d] = v; if (sim(a, b, c, d)) { expect(close(c / a, d / b)).toBe(true); return pred((o) => /^Yes, both sides are .+ times as long$/.test(o) && close(frac(/are (\S+) times/.exec(o)![1]), c / a)); } return pred((o) => { const m = /^No, (\S+) and (\S+) are different$/.exec(o); return !!m && close(frac(m[1]), c / a) && close(frac(m[2]), d / b); }); }
    if (/^Which rectangle|^A rectangle/.test(s)) return pred((o) => { const [c, d] = nums(o); return sim(v[0], v[1], c, d); });
    if (/^(Are the two|Is the orange)/.test(s)) { const k = ratio(figs[0], figs[1]); return pred((o) => (k === undefined ? o === "No, no dilation makes them fit" : /^Yes: dilate by/.test(o) && close(frac(/by (\S+),/.exec(o)![1]), k))); }
    if (figs.length) return pred((o) => { const g = move(o); return figs[0].every((p, i) => eqP(g(p), figs[1][i])); });
    if (/similar, but not congruent|same shape, but another size/.test(s)) return pred((o) => { const m = /^Make it (\d) times as (wide|high) only, then (.+)$/.exec(o), g: F = m ? (p) => move(m[3])(m[2] === "wide" ? [p[0] * Number(m[1]), p[1]] : [p[0], p[1] * Number(m[1])]) : move(o), k = ratio(GEN, GEN.map(g)); return k !== undefined && !close(k, 1); });
  }
  // lengths and names of similar figures: "AB = 12"
  const len = [...s.matchAll(/\b([A-Z]{2})(?: =| is) (\d+(?:x [+−] \d+)?|\d+)(?= |,|\.|$)/g)].map((m): [string, string] => [m[1], m[2]]), tri = /([A-Z]{3,4}) (?:is similar to|and) (?:triangle )?([A-Z]{3,4})\b/.exec(s);
  const seg = (t: string) => [...t].sort().join(""), mate = (t: string) => { const [, a, b] = tri!, f = [...t].every((c) => a.includes(c)); return seg([...t].map((c) => (f ? b[a.indexOf(c)] : a[b.indexOf(c)])).join("")); }, L1 = (t: string) => { const l = len.find(([k]) => seg(k) === seg(t)); return l?.[1]; };
  /** measured in the drawing: texts at the angles and sides */
  const lab = (t: string) => A!.labs.find((l) => l[3] === t)!;
  if (L === "6.7.2" || L === "6.10.2") {
    const v = nums(s);
    if (A) {
      const side = (t: string) => A.seg.find((x) => x[2] === t)!, D = ([i, j]: readonly [number, number, ...unknown[]]) => Math.hypot(A.p[i][0] - A.p[j][0], A.p[i][1] - A.p[j][1]), known = A.seg.filter((x) => x[2] && x[2] !== "?");
      const part = known.filter((x) => (L === "6.7.2" ? x[0] >= 3 === side("?")[0] >= 3 : true)), u = Number(part[0][2]) / D(part[0]);
      if (L === "6.10.2") { const [ad, db] = [A.seg[0], A.seg[1]].map((x) => Number(x[2])), de = A.seg[2][2]!, bc = A.seg[3][2]!; expect(close(D(A.seg[0]) / D(A.seg[1]), ad / db, 1e-6) && close(D(A.seg[2]) / D(A.seg[3]), ad / (ad + db), 1e-6)).toBe(true); expect(/BC\?|of BC/.test(s)).toBe(bc === "?"); return val(bc === "?" ? (Number(de) * (ad + db)) / ad : (Number(bc) * ad) / (ad + db)); }
      const r = u * D(side("?")); expect(close(r / Number(q.answer), 1, 0.03), `drawn to scale: ${r}`).toBe(true); const [a, b, c] = [A.seg[0], A.seg[3], A.seg[2]].map((x) => Number(x[2])); return val((b / a) * c);
    }
    if (/\b[Aa]ngle [A-Z]\b/.test(s) && tri) { const g = [...s.matchAll(/angle ([A-Z])(?: is| =) (\d+)°/gi)].map((m): [string, number] => [m[1], Number(m[2])]), w = /angle ([A-Z])\?$/.exec(s)![1], u = (c: string) => (tri[1].includes(c) ? tri[1].indexOf(c) : tri[2].indexOf(c)); expect(new Set([...g.map(([c]) => u(c)), u(w)]).size).toBe(3); return val(180 - g[0][1] - g[1][1], "°"); }
    if (/^A photo|^A screen/.test(s)) { return val((v[1] * v[2]) / v[0]); }
    if (/perimeter/.test(s) && v.length === 3) { const P1 = Math.max(...v), [a, b] = v.filter((x) => x !== P1); expect(s.indexOf("first")).toBeGreaterThan(-1); return val((P1 * b) / a); }
    if (/perimeter/.test(s)) { const g = /^A triangle/.test(s) ? v.slice(0, 3) : v.slice(1), t = /^A triangle/.test(s) ? v[3] : v[0], k = t / (/longest/.test(s) ? Math.max(...g) : Math.min(...g)); expect(g[0] + g[1] > g[2]).toBe(true); return val(k * (g[0] + g[1] + g[2])); }
    if (/shadow/.test(s)) return val((v[0] * v[2]) / v[1]);
    if (/cross at O|cross at O,/.test(s)) { const ln = (t: string) => Number(L1(t)), [x, y] = len.filter(([k]) => k.startsWith("O")), z = len.find(([k]) => !k.startsWith("O"))!; expect(len.length, s).toBe(3); expect(z[0]).toContain(x[0][1]); const w = /(?:long|\w+) is ([A-Z]{2})\?$/.exec(s)![1]; expect(w).toContain(y[0][1]); return val((ln(z[0]) * ln(y[0])) / ln(x[0])); }
    if (/parallel to BC/.test(s)) { const g = (t: string) => Number(L1(t)), k = g("BC") / g("DE"), w = /long is (DB|EC)\?|Find (DB|EC)/.exec(s)!; const a = g((w[1] ?? w[2]) === "DB" ? "AD" : "AE"); return val(a * k - a); }
    if (tri) {
      const w = /(?:long is|Find|What is) ([A-Z]{2})[?,]/.exec(s)?.[1], known2 = len.find(([k]) => L1(mate(k)) !== undefined && !/x/.test(L1(mate(k))!) && !/x/.test(L1(k)!))!; expect(known2, s).toBeTruthy(); const k = (t: string) => { const inA = [...t].every((c) => tri[1].includes(c)), a = [...known2[0]].every((c) => tri[1].includes(c)) ? known2[0] : mate(known2[0]), r = Number(L1(mate(a))) / Number(L1(a)); return inA ? 1 / r : r; };
      if (w) return val(Number(L1(mate(w))) * k(w)); const e = len.find(([, t]) => /x/.test(t))!; const r = Number(L1(mate(e[0]))) * k(e[0]); return pred((o) => close(ev(e[1], { x: Number(o) }), r));
    }
  }
  // ---- lines, triangles and their angles ----
  if (A) {
    // every angle that is written has its size, and lines with arrows are parallel
    for (const l of A.labs) if (/°$/.test(l[3])) expect(size(A, l), `${l[3]} in ${s}`).toBeCloseTo(Number(l[3].slice(0, -1)), 4);
    const w = (i: number) => { const [a, b] = A.seg[i]; return (Math.atan2(A.p[b][1] - A.p[a][1], A.p[b][0] - A.p[a][0]) * 180) / Math.PI; };
    if (A.par) expect(close(w(A.par[0]), w(A.par[1]), 1e-6), s).toBe(true);
    if (/arrow|parallel/.test(s) && !/For which|How large must/.test(s)) expect(A.par?.length, s).toBe(2);
    if (A.eq) { const [a, b] = A.eq.map((i) => Math.hypot(A.p[A.seg[i][0]][0] - A.p[A.seg[i][1]][0], A.p[A.seg[i][0]][1] - A.p[A.seg[i][1]][1])); expect(close(a, b, 1e-6)).toBe(true); }
  }
  const deg = (x: number) => { expect(close(x, Math.round(x), 1e-4), `${x}`).toBe(true); return val(Math.round(x), "°"); };
  const exprs = () => A!.labs.filter((l) => /x/.test(l[3])), fitX = (x: number) => exprs().every((l) => close(ev(l[3], { x }), size(A!, l), 1e-4));
  if (/^6\.8\./.test(L)) {
    const no = (t: string) => spot(A!, lab(t)), N2 = [...s.matchAll(/[Aa]ngles? (\d)(?: and (\d))?/g)].flatMap((m) => [m[1], m[2]].filter(Boolean)), names = /corresponding|alternate interior|alternate exterior|same-side interior/i.exec(s)?.[0].toLowerCase(), low = (a: S, b: S) => NAME(a, b).toLowerCase().replace(/ angles$/, "");
    if (L === "6.8.1") {
      if (!A) { const l = SPOT.filter(([r]) => r.test(s)); if (l.length) { expect(l.length).toBe(1); return pred((o) => o === l[0][1]); } expect(!!names).toBe(true); return pred((o) => o === (names === "same-side interior" ? "They make 180° together" : "They are equal")); }
      expect([...A.labs].map((l) => l[3]).sort().join("")).toBe("12345678");
      if (/called\?|Which name/.test(s)) return pred((o) => o === NAME(no(N2[0]), no(N2[1])));
      if (/equal to|same measure/.test(s) || /Which one is not/.test(s)) { const neq = /NOT|is not/.test(s); return pred((o) => close(size(A, lab(o.slice(6))), size(A, lab(N2[0])), 1e-4) !== neq); }
      if (N2.length) return pred((o) => low(no(N2[0]), no(o.slice(6))) === names);
      return pred((o) => { const [a, b] = o.split(" and "); return low(no(a), no(b)) === names; });
    }
    if (L === "6.8.2") {
      if (!A) { const g = nums(s)[0], t = s.split(". ").pop()!, ob = /obtuse/.test(t); expect(ob || /acute/.test(t)).toBe(true); expect(g < 90).toBe(ob); return val(180 - g, "°"); }
      if (lab("?")) return deg(size(A, lab("?")));
      const g = Number(/(?:measures|is) (\d+)°/.exec(s)![1]); expect(close(size(A, lab(N2[0])), g, 1e-4), s).toBe(true); return deg(size(A, lab(N2[1])));
    }
    if (!A) { const e = [...s.matchAll(/\((\d+x [+−] \d+|x [+−] \d+)\)°/g)].map((m) => m[1]); expect(e.length).toBe(2); return pred((o) => { const [a, b] = e.map((t) => ev(t, { x: Number(o) })); return names === "same-side interior" ? close(a + b, 180) : close(a, b); }); }
    const by = [...s.matchAll(/[Aa]ngle (\d)(?: is|:) \((.+?)\)°/g)].map((m) => [m[1], m[2]]); if (by.length) { expect(by.length).toBe(2); return pred((o) => by.every(([a, t]) => close(ev(t, { x: Number(o) }), size(A, lab(a)), 1e-4))); }
    expect(exprs().length).toBe(2);
    if (/equation/.test(s)) { const l = exprs(), sz = l.map((k) => size(A, k)), at0 = (x: number) => close(ev(l[0][3], { x }), sz[0], 1e-4), x = Array.from({ length: 60 }, (_, i) => i).find(at0)!; expect(fitX(x)).toBe(true); return pred((o) => { const [a, b] = o.split(" = "); return close(ev(a, { x }), ev(b, { x }), 1e-6); }); }
    if (/the angle/.test(s) && !/What is x/.test(s) && /How/.test(s)) return deg(size(A, lab(/the angle (.+?)(?:\?| have)/.exec(s)![1])));
    return pred((o) => fitX(Number(o)));
  }
  if (/^6\.9\./.test(L)) {
    if (A && lab("?")) return deg(size(A, lab("?")));
    if (A && /What is x|Find x/.test(s)) { for (const l of A.labs) if (/^\d+$/.test(l[3])) expect(size(A, l)).toBeCloseTo(Number(l[3]), 4); return pred((o) => fitX(Number(o))); }
    if (A) { const z = (t: string) => size(A, lab(t)), sm = (o: string) => (o.match(/\d/g) ?? []).reduce((a, t) => a + z(t), 0); if (/make 180° for sure|always supplementary|make 180°, too|have it, too/.test(s)) return pred((o) => close(sm(o), 180, 1e-4)); const m = /as large as angle (\d)\?|equals angle (\d)\?|Angle (\d) is the sum/.exec(s)!; return pred((o) => close(sm(o.replace("Angle ", "")), z(m[1] ?? m[2] ?? m[3]), 1e-4)); }
    const v = nums(s), D = (o: string) => (o.match(/\d+/g) ?? []).map(Number);
    if (/^Which three/.test(s)) return pred((o) => D(o).reduce((a, b) => a + b, 0) === 180);
    if (/right triangle/.test(s)) return val(90 - v[0], "°");
    if (/ratio/.test(s)) { const r = /(\d+):(\d+):(\d+)/.exec(s)!.slice(1).map(Number), k = 180 / (r[0] + r[1] + r[2]); return val(k * (/greatest/.test(s) ? Math.max(...r) : Math.min(...r)), "°"); }
    if (/angle B is|Angle B of/.test(s)) { const m = /(\d+)° (greater|less) than (twice|\d times) angle A.*?(\d+)° (greater|less) than angle A/.exec(s)!, k = m[3] === "twice" ? 2 : Number(m[3][0]), d = Number(m[1]) * (m[2] === "greater" ? 1 : -1), e = Number(m[4]) * (m[5] === "greater" ? 1 : -1), x = (180 - d - e) / (k + 2); return val({ A: x, B: k * x + d, C: x + e }[/angle ([ABC])\?$/.exec(s)![1]]!, "°"); }
    if (/\(.*x.*\)°/.test(s)) { const e = [...s.matchAll(/\((\d*x [+−] \d+)\)°/g)].map((m) => m[1]); expect(e.length).toBe(3); const f = (x: number) => e.reduce((a, t) => a + ev(t, { x }), 0), x = (180 - f(0)) / (f(1) - f(0)), l = e.map((t) => ev(t, { x })); expect(l.every((k) => k > 0)).toBe(true); return val(/greatest/.test(s) ? Math.max(...l) : Math.min(...l), "°"); }
    if (/at its top|where they meet/i.test(s)) return val(v[0] / 2, "°");
    if (/next to one of its two equal/i.test(s)) return val(180 - 2 * (180 - v[0]), "°");
    if (/exterior angle/.test(s) && v.length === 2) return val(/inside/.test(s.split(". ")[1]) ? v[0] + v[1] - 180 : 360 - v[0] - v[1], "°");
    if (/^(Two angles of a|A triangle has the)/.test(s)) return val(180 - v[0] - v[1], "°");
  }
  if (L === "6.10.1") {
    const full = (a: number, b: number) => [a, b, 180 - a - b].sort((x, y) => x - y), eqT = (a: number[], b: number[]) => a.every((x, i) => close(x, b[i])), v = nums(s);
    if (/Are they similar/.test(s)) { const w = v.filter((_, i) => !/^Triangle 1/.test(s) || (i !== 0 && i !== 3)); expect(w.length).toBe(4); const y = eqT(full(w[0], w[1]), full(w[2], w[3])); return pred((o) => o === (y ? "Yes, all three angles are equal" : "No, the third angles do not fit")); }
    if (/DE is parallel|as DE/.test(s)) { const D = (i: number) => A!.seg[i], ln = ([i, j]: readonly [number, number, ...unknown[]]) => Math.hypot(A!.p[i][0] - A!.p[j][0], A!.p[i][1] - A!.p[j][1]), ang = (a: number, b: number, c: number) => { const t = size(A!, [a, b, c]); return Math.min(t, 360 - t); }; expect(close(ln(D(0)), ln(D(1)), 0.02) || close(ang(0, 1, 2), 90, 0.5) || close(ang(3, 0, 4), 90, 0.5), JSON.stringify(pic)).toBe(false); expect(close(ang(3, 0, 4), ang(1, 0, 2), 1e-4)).toBe(true); return pred((o) => { if (o === "They share angle A, and angles D and E are equal") return close(ang(3, 0, 4), ang(4, 0, 3), 1e-4); return o === "They share angle A, and angles D and B are equal"; }); }
    if (/^A triangle has angles of .+Which angles|^Which triangle is similar to a triangle/.test(s)) return pred((o) => { const [a, b] = nums(o); return eqT(full(v[0], v[1]), full(a, b)); });
    if (A && lab("?")) return deg(size(A, lab("?")));
    if (/matching order|in this order/.test(s)) { const [, a, b, c, d] = /^([A-Z])([A-Z]) (?:and|is parallel to) ([A-Z])([A-Z])/.exec(s)!, i = (k: string) => A!.p[A!.n!.indexOf(k)], T = (t: string) => [...t].map(i) as P[], z = (l: P[]) => l.map((p, k) => { const [x, y] = [l[(k + 1) % 3], l[(k + 2) % 3]], t = abs(Math.atan2(x[1] - p[1], x[0] - p[0]) - Math.atan2(y[1] - p[1], y[0] - p[0])); return Math.min(t, 2 * Math.PI - t); }), w = z(T(`O${a}${b}`)); void c; void d; return pred((o) => z(T(o)).every((x, k) => close(x, w[k], 1e-4))); }
    const e = /\((.+?)\)°/.exec(s); if (e) { const f = full(v[0], v[1]), t = /greatest/.test(s) ? f[2] : f[0]; return pred((o) => close(ev(e[1], { x: Number(o) }), t)); }
  }
  return null;
}
