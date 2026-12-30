// Grade 8 Topic 7 (Understand and Apply the Pythagorean Theorem): every question's answer worked out again from its words and its
// picture, and every mistake checked to be wrong (test/math-g8.test.ts). A triangle or figure in a picture is measured: one written
// length gives the scale, every other one must fit it, and every right angle that is marked must be one. Each kind of story is
// written here once more. Nothing is taken from the generators.
import { expect } from "vitest";
import type { Question } from "../../src/math/course";
import type { CountPic } from "../../src/render/art-count";
import { clean, ev } from "./check01";
import { worked } from "./check02";

type P = [number, number];
type Angs = Extract<CountPic, { kind: "angs" }>; type Quad = Extract<CountPic, { kind: "quad4" }>; type AFig = Extract<CountPic, { kind: "afig" }>; type Prism = Extract<CountPic, { kind: "prism" }>;
const { abs, sqrt, hypot, max } = Math, close = (a: number, b: number, e = 1e-6) => abs(a - b) < e, num = (t: string) => Number(t.replace("−", "-")), tenth = (v: number) => Math.round(v * 10) / 10;
const nums = (t: string) => [...t.matchAll(/\d+(?:\.\d+)?/g)].map((m) => Number(m[0]));
const PT = /\((−?\d+), (−?\d+)\)/g, pts = (t: string): P[] => [...t.matchAll(PT)].map((m) => [num(m[1]), num(m[2])]);
const gap = (a: P, b: P) => hypot(a[0] - b[0], a[1] - b[1]);
/** three lengths of a right triangle, by their squares */
const right = (t: number[]) => { const [a, b, c] = [...t].sort((x, y) => x - y); return close(a * a + b * b, c * c); };
const leg = (c: number, a: number) => { expect(c, "the hypotenuse is the longest side").toBeGreaterThan(a); return sqrt(c * c - a * a); };
/** the length of a line of an `angs` picture; all written lengths fit one scale, and marked right angles are right */
const measure = (g: Angs) => {
  const l = (i: number, j: number) => gap(g.p[i], g.p[j]), known = g.seg.filter((s) => /^\d+$/.test(s[2] ?? "")), k = Number(known[0][2]) / l(known[0][0], known[0][1]);
  for (const [i, j, t] of known) expect(close(l(i, j) * k, Number(t)), JSON.stringify(g)).toBe(true);
  for (const [v, a, b] of g.rt ?? []) expect(close((g.p[a][0] - g.p[v][0]) * (g.p[b][0] - g.p[v][0]) + (g.p[a][1] - g.p[v][1]) * (g.p[b][1] - g.p[v][1]), 0), "a right angle").toBe(true);
  return (i: number, j: number) => l(i, j) * k;
};
const around = (A: P[]) => A.reduce((t, p, i) => t + gap(p, A[(i + 1) % A.length]), 0);

export function checkT7(q0: Question, id: string): boolean | null {
  const q = { ...q0, question: clean(q0.question), answer: clean(q0.answer), right: clean(q0.right), wrong: q0.wrong.map((w) => ({ option: clean(w.option), text: clean(w.text) })) }, s = q.question, L = id.slice(3).split("/")[0], pic = q.pic as CountPic | undefined, opts = [q.answer, ...q.wrong.map((w) => w.option)];
  worked(q.right); q.wrong.forEach((w) => worked(w.text));
  const pred = (f: (o: string) => boolean) => { opts.forEach((o, i) => expect(f(o), `${s} | ${o}`).toBe(i === 0)); return true; };
  const val = (v: number) => pred((o) => { const x = o.replace(/^\$/, "").replace("−", "-"); expect(/^-?\d+(\.\d+)?$/.test(x), `${s} | ${o}`).toBe(true); return close(Number(x), v); });
  /** a length as asked: exactly (roots), to the nearest tenth, or a whole number */
  const len = (v: number) => (/exact/.test(s) ? pred((o) => close(ev(o), v)) : /nearest tenth/.test(s) ? val(tenth(v)) : (expect(close(v, Math.round(v * 10) / 10), `${s}: ${v}`).toBe(true), val(tenth(v))));
  const A = pic?.kind === "angs" ? (pic as Angs) : undefined, Q = pic?.kind === "quad4" ? (pic as Quad) : undefined, G = pic?.kind === "afig" ? (pic as AFig) : undefined, B = pic?.kind === "prism" ? (pic as Prism) : undefined, v = nums(s);
  const ask = () => { const m = measure(A!), [i, j] = A!.seg.find((x) => x[2] === "?")!; return m(i, j); };

  if (L === "7.1.1" || L === "7.1.2") {
    if (G) {
      const t = G.txt!, area = (P0: P[]) => abs(P0.reduce((z, p, i) => { const n = P0[(i + 1) % P0.length]; return z + p[0] * n[1] - n[0] * p[1]; }, 0)) / 2;
      if (/4 triangles|Four equal/.test(s)) { for (const d of G.dims!) expect(close(gap(d.a, d.b), Number(d.t))).toBe(true); const four = G.polys[1][0]; for (let i = 0; i < 4; i++) expect(close(gap(four[i], four[(i + 1) % 4]), gap(four[0], four[1]))).toBe(true); return val(area(four)); }
      // the squares: blue, blue, orange, as large as written
      const S = G.polys.slice(1).map(([p]) => area(p)); expect(G.polys.map((p) => p[1])).toEqual([2, 0, 0, 1]); expect(close(S[0] + S[1], S[2])).toBe(true); t.forEach((x, i) => { if (/^\d+$/.test(x[2])) expect(close(Number(x[2]), S[i], 1e-4)).toBe(true); });
      expect(t.filter((x) => /^\d+$/.test(x[2])).length).toBe(2); const want = /orange|hypotenuse/.test(s) ? S[2] : S[t.findIndex((x) => x[2] === "?")]; return val(/side of|How long/.test(s) ? sqrt(want) : want);
    }
    if (A) { if (/How high/.test(s)) { const m = measure(A); expect(close(m(0, 1), m(0, 2))).toBe(true); expect(A.rt).toEqual([[3, 2, 0]]); } else expect(A.rt!.length).toBe(/AD/.test(s) ? 2 : 1); return len(ask()); }
    if (/mistake|go wrong/.test(s)) {
      const ls = [...s.matchAll(/Line (\d): c(²?) = (.+)/g)].map((m) => ({ sq: !!m[2], e: m[3].split(" = ") })); expect(ls.length).toBe(4); let was = v[0] ** 2 + v[1] ** 2, bad = 0;
      ls.forEach(({ sq, e }, i) => { const x = ev(e[0]), y = sq ? x : x * x; for (const z of e) expect(close(ev(z), x)).toBe(true); if (!close(y, was)) { expect(bad).toBe(0); bad = i + 1; } was = y; }); return pred((o) => o === `Line ${bad}`);
    }
    if (/equation/.test(s)) { const c = Number(/hypotenuse (?:of a right triangle )?is (\d+)/.exec(s)![1]), a = Number(/one leg is (\d+)|legs (\d+)/.exec(s)!.slice(1).find(Boolean)), x = leg(c, a); return pred((o) => { const [m, n] = o.split(" = "); return close(ev(m, { x }), ev(n, { x })); }); }
    const h = /hypotenuse(?: of a right triangle)?(?: of| is) (√?\d+)/.exec(s); if (h) return len(/equal/.test(s) ? ev(h[1]) / Math.SQRT2 : leg(ev(h[1]), Number(/leg (?:of|is) (\d+)/.exec(s)![1])));
    const g = /legs (?:of a right triangle are|of) (\d+) and (\d+)/.exec(s); if (g) return len(hypot(Number(g[1]), Number(g[2])));
  }
  if (L === "7.1.3") {
    if (A) { const m = measure(A); if (!A.n) return len(ask()); expect(A.rt).toEqual([[3, 2, 0]]); return len(/BC/.test(s) ? m(1, 2) : m(0, 2)); }
    const T = /(?:angle|right angle) at ([A-Z])/.exec(s); if (T) { const e = [...s.matchAll(/([A-Z]{2}) = (\d+)/g)].map((m): [string, number] => [m[1], Number(m[2])]), w = /(?:long is|length of) ([A-Z]{2})/.exec(s)![1], isH = (n: string) => !n.includes(T[1]); expect(e.length).toBe(2); if (isH(w)) return len(hypot(e[0][1], e[1][1])); const H = e.find(([n]) => isH(n))!, l = e.find(([n]) => !isH(n))!; return len(leg(H[1], l[1])); }
    if (/third side/.test(s) && /possible|can the/.test(s)) { const [a, b] = v, two = [hypot(a, b), sqrt(b * b - a * a)]; expect(a).toBeLessThan(b); return pred((o) => { const x = o.replace("Only ", "").split(" or ").map((t) => ev(t)); return x.length === 2 && close(x[0], two[0]) && close(x[1], two[1]); }); }
    if (/shorter sides|sides at the right angle/.test(s)) return len(hypot(v[0], v[1]));
    if (/^The longest side/.test(s)) return len(leg(v[0], v[1])); if (/opposite the right angle/.test(s)) return len(leg(v[0], v[1]));
    if (/ratio/.test(s)) { const m = /(\d+)(?::| to )(\d+)/.exec(s)!, [p, r] = [Number(m[1]), Number(m[2])], c = Number(/hypotenuse (?:is|of) (\d+)/.exec(s)![1]), k = c / hypot(p, r); return len((/longer leg/.test(s) ? max(p, r) : Math.min(p, r)) * k); }
    if (/area/.test(s)) { const S = Number(/area (?:of|is) (\d+)/.exec(s)![1]), a = Number(/one leg is (\d+)|One leg of a right triangle is (\d+)/.exec(s)!.slice(1).find(Boolean)); return len(hypot(a, (2 * S) / a)); }
  }
  if (L === "7.2.1") {
    if (A) {
      const m = measure(A), [ac, cd, ad] = [m(0, 2), m(2, 3), m(0, 3)]; expect(A.rt).toEqual([[1, 0, 2]]); expect(A.seg.map((x) => !!x[2])).toEqual([true, true, false, true, true]);
      return pred((o) => { const at = /at ([ACD])$/.exec(o)?.[1]; return at === "C" ? close(ac * ac + cd * cd, ad * ad) : at === "D" ? close(ad * ad + cd * cd, ac * ac) : at === "A" ? close(ac * ac + ad * ad, cd * cd) : !right([ac, cd, ad]); });
    }
    if (/Is it a right|have a right angle\?$/.test(s) && v.length === 3) { const y = right(v); return pred((o) => { const sign = /[=≠>]/.exec(o)![0], [m, n] = o.replace(/^.*because /, "").split(/ [=≠>] /); return /²/.test(o) && o.startsWith(y ? "Yes" : "No") && (sign === "=" ? close(ev(m), ev(n)) : sign === "≠" && !close(ev(m), ev(n))) && close(ev(n), max(...v) ** 2); }); }
    if (/^Which three|With which|Which one has none|Which sides/.test(s)) { const no = /do not|none/.test(s); return pred((o) => { const t = o.split(", ").map((x) => ev(x)); expect(t.length).toBe(3); return right(t) !== no; }); }
    if (/^(In t|T)riangle/.test(s)) { const e = [...s.matchAll(/([A-Z]{2}) = (\d+)/g)].map((m): [string, number] => [m[1], Number(m[2])]).sort((x, y) => y[1] - x[1]), n = /riangle ([A-Z]{3})/.exec(s)![1], at = [...n].find((c) => !e[0][0].includes(c)); expect(new Set(e.map((x) => x[0])).size).toBe(3); return pred((o) => o === (right(e.map((x) => x[1])) ? `Angle ${at}` : "None of them")); }
    if (/corner/.test(s)) { expect(v.length).toBe(3); const d = v[0] ** 2 + v[1] ** 2 - v[2] ** 2; return pred((o) => o === (close(d, 0) ? "It is exactly 90°" : d < 0 ? "It is greater than 90°" : "It is less than 90°")); }
  }
  if (L === "7.3.1") {
    if (B) return len(hypot(B.cols[0][0], B.cols[0][1], B.w));
    const [a, b, c] = v;
    if (/box/.test(s)) return len(hypot(a, b, c));
    if (/Then this end|is moved from/.test(s)) return len(leg(a, b) - leg(a, c));
    if (/top to top/.test(s)) return len(/^Two/.test(s) ? hypot(b - a, c) : hypot(a, c - b));
    if (/save\?$|shorter is that way/.test(s)) return len(a + b - hypot(a, b));
    if (/square (garden|lawn)/.test(s)) return len(hypot(a, a));
    if (/^A roof|front of a tent/.test(s)) return len(hypot(b, a / 2));
    if (/^A ladder|^A kite|^A tight kite|^A screen has a diagonal|^The diagonal of a screen|zip line/.test(s)) return len(leg(max(a, b), Math.min(a, b)));
    if (/^The lower end of a ladder/.test(s)) return len(leg(b, a));
    if (/sails|From a harbor|^A wire runs|^A mast|^A drone|^A poster|^A tablecloth|^A screen is|^Find the diagonal of a screen/.test(s)) return len(hypot(a, b));
  }
  if (L === "7.4.1") {
    if (Q) { const f = Q.figs!; expect([f.length, f[0].p.length, f[0].n]).toEqual([1, 2, ["A", "B"]]); const [a, b] = f[0].p, k = Q.note ? Number(/^1 space = (\d+) /.exec(Q.note.replace(/ /g, " "))![1]) : (Q.sc ?? 1), d = gap(a, b) * k; return len(/shorter/.test(s) ? (abs(a[0] - b[0]) + abs(a[1] - b[1])) * k - d : d); }
    const p = pts(s);
    if (/legs/.test(s)) return pred((o) => { const [x, y] = nums(o); return x === abs(p[0][0] - p[1][0]) && y === abs(p[0][1] - p[1][1]); });
    if (/^Which point|circle/.test(s)) { const c = Number(/exactly (\d+)|radius of (\d+)/.exec(s)!.slice(1).find(Boolean)); return pred((o) => close(gap(p[0], pts(o)[0]), c)); }
    const m = /\((−?\d+|x), (−?\d+|y)\)[^(]*?(?:\((−?\d+|x), (−?\d+|y)\))/.exec(s)!; if (/[xy]/.test(m.slice(1).join(""))) {
      const c = Number(/(\d+) units/.exec(s)![1]), w = /What is ([xy])\?$|what is ([xy])\?$/.exec(s)!.slice(1).find(Boolean)!, g = /(greater|less) than (−?\d+)/.exec(s)!; expect(num(g[2])).toBe(p[0][w === "x" ? 0 : 1]);
      return pred((o) => { const x = num(o), e: P = [m[3] === "x" ? x : num(m[3]), m[4] === "y" ? x : num(m[4])]; return close(gap(p[0], e), c) && (g[1] === "greater" ? x > num(g[2]) : x < num(g[2])); });
    }
    if (p.length === 2) return len(gap(p[0], p[1]));
  }
  if (L === "7.4.2") {
    if (Q) { const f = Q.figs![0]; expect([f.p.length, f.n]).toEqual([3, ["A", "B", "C"]]); return len(around(f.p) * (Q.sc ?? 1)); }
    if (A) { const m = measure(A), n = A.p.length; expect(A.rt!.length).toBe(n === 3 ? 1 : 2); expect(A.seg.filter((x) => !x[2]).length).toBe(1); expect(A.seg.length).toBe(n); return len(A.seg.reduce((t, [i, j]) => t + m(i, j), 0)); }
    const [a, b] = v, p = pts(s);
    if (p.length) { expect(p.length).toBe(4); return len(around(p)); }
    if (/isosceles|two equal sides/.test(s)) return len(a + 2 * hypot(a / 2, b));
    if (/rhombus/.test(s)) return len(4 * hypot(a / 2, b / 2));
    if (/rectangular/.test(s)) { const [d, w] = /^The diagonal/.test(s) ? [a, b] : [b, a]; return len(2 * (w + leg(d, w))); }
    if (/\$/.test(s)) { const p0 = Number(/\$(\d+)/.exec(s)![1]), l = /legs (?:of|are) (\d+) and (\d+)/.exec(s), h = /leg of (\d+) and a hypotenuse of (\d+)/.exec(s), [x, y] = (l ?? h)!.slice(1).map(Number), t = l ? x + y + hypot(x, y) : x + y + leg(y, x); return val(Math.round(t * p0)); }
  }
  return null;
}
