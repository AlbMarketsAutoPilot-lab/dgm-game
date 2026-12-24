// The check of Algebra 1 Topic 2 (Linear Equations): every question is worked out again from its words, its table or its picture.
// Every equation, in any form, is read as a line ax + by = c by trying out numbers for x and y, so that another form of the right
// line counts as right; k is found by putting each option into the points or the equation. Nothing is taken from the generators.
import { expect } from "vitest";
import type { Question } from "../../src/math/course";
import type { CountPic } from "../../src/render/art-count";
import { clean, ev, gcd } from "../g8/check01";
import { type P, pairs, worked } from "../g8/check02";

const abs = Math.abs, eq = (a: number, b: number) => abs(a - b) < 1e-7 * Math.max(1, abs(a));
/** ax + by = c, the first number that is not 0 is 1 */
type G = [number, number, number];
const norm = (a: number, b: number, c: number): G => { const k = abs(a) > 1e-9 ? a : b; expect(abs(k) > 1e-9, "a line").toBe(true); return [a / k, b / k, c / k]; };
const same = (p: G, q: G) => p.every((x, i) => eq(x, q[i]));
const mb = (m: number, b: number) => norm(-m, 1, b), thru = (p: P, q: P) => norm(q[1] - p[1], p[0] - q[0], (q[1] - p[1]) * p[0] - (q[0] - p[0]) * p[1]), at = (m: number, [x, y]: P) => mb(m, y - m * x);
const on = ([a, b, c]: G, [x, y]: P) => eq(a * x + b * y, c), slope = ([a, b]: G) => (abs(b) < 1e-9 ? Infinity : -a / b), yi = ([, b, c]: G) => c / b, xi = ([a, , c]: G) => c / a;
/** an equation as a line; `v`: its letters across and up, `k` a number for k */
const read = (t0: string, v: [string, string] = ["x", "y"], k?: number): G => {
  const t = t0.replace(/[A-Za-z]/g, (c) => (c === v[0] ? "x" : c === v[1] ? "y" : c)), s = t.split(" = "); expect(s.length, `an equation: ${t}`).toBe(2);
  const f = (x: number, y: number) => { const e = { x, y, ...(k !== undefined ? { k } : {}) }, [l, r] = s.map((u) => (u === "y" ? y : ev(u, e))); return l - r; }, c = f(0, 0), a = f(1, 0) - c, b = f(0, 1) - c;
  expect(eq(f(3, -2), 3 * a - 2 * b + c), `linear: ${t}`).toBe(true); return norm(a, b, -c);
};
const EQ = /(?<![A-Za-z])(?:[−+()/\d ]|(?<=\d),(?=\d{3})|(?:kx|ky|[xyk])(?![A-Za-z-]))+ = (?:[−+()/\d ]|(?<=\d),(?=\d{3})|(?:kx|ky|[xyk])(?![A-Za-z-]))+/g;
const eqs = (t: string) => [...t.matchAll(EQ)].map((m) => m[0].trim()).filter((e) => /[xy]/.test(e));
const nums = (t: string) => [...t.matchAll(/−?\d[\d,]*(?:\.\d+)?/g)].map((m) => Number(m[0].replace(/,/g, "").replace("−", "-")));
const isN = (o: string) => /^−?[\d,]+(?:\.\d+)?(?:\/\d+)?$/.test(o);
const low = (t: string) => [...t.matchAll(/(\d+)\/(\d+)/g)].every((m) => gcd(+m[1], +m[2]) === 1 && +m[2] > 1);
const perp = (p: G, q: G) => eq(p[0] * q[0] + p[1] * q[1], 0), par = (p: G, q: G) => eq(p[0] * q[1], p[1] * q[0]);

/** the common point of two lines, or how they lie to each other */
const inter2 = (p: G, q: G): P | "none" | "all" => { const d = p[0] * q[1] - p[1] * q[0]; return abs(d) < 1e-9 ? (same(p, q) ? "all" : "none") : [(p[2] * q[1] - p[1] * q[2]) / d, (p[0] * q[2] - p[2] * q[0]) / d]; };

export function checkT2(q0: Question, id: string): boolean | null {
  const q: Question = { ...q0, question: clean(q0.question), answer: clean(q0.answer), right: clean(q0.right), wrong: q0.wrong.map((w) => ({ option: clean(w.option), text: clean(w.text) })) };
  const s = q.question, pic = q.pic as CountPic | undefined, bad = q.wrong.map((w) => w.option), L = id.replace("/us", "").split("-")[1], rest = q.right.slice(q.answer.length), n = nums(s), E = eqs(s), pts = pairs(s);
  const kq = /\bk\b|\dk|ky/.test(s) && isN(q.answer) && !/any number/.test(s); worked(rest, kq ? "k" : undefined, kq ? ev(q.answer) : undefined); for (const w of q.wrong) worked(w.text);
  const pred = (f: (o: string) => boolean) => { expect(f(q.answer), `${s} → ${q.answer}`).toBe(true); for (const b of bad) expect(f(b), `${s} → ${b} is also right`).toBe(false); return true; };
  const val = (x: number) => { expect(Number.isFinite(x), s).toBe(true); for (const o of [q.answer, ...bad]) expect(isN(o), `${s}: a number ${o}`).toBe(true); expect(low(q.answer), q.answer).toBe(true); return pred((o) => eq(ev(o), x)); };
  const line = (g: G, form?: RegExp) => { if (form) for (const o of [q.answer, ...bad]) expect(form.test(o), `${s}: the form of ${o}`).toBe(true); expect(low(q.answer), q.answer).toBe(true); return pred((o) => same(read(o), g)); };
  const SI = /^y = /, PS = /^y(?: [+−] \d+)? = .*\(x [+−] \d+\)$/, ST = /^(?:\d+)?x [+−] (?:\d+)?y = −?[\d,]+$/, HV = /^[xy] = −?[\d,]+$/;
  const inter = (g: G) => pred((o) => { const m = /^Slope (\S+), y-intercept (\S+)$/.exec(o)!; return eq(ev(m[1]), slope(g)) && eq(ev(m[2]), yi(g)); });
  const drawn = (p = pic): (G & { n?: string })[] => { if (p?.kind !== "quad4" && p?.kind !== "plane") throw new Error(`a graph: ${s}`); const X = p.kind === "plane" ? (p.sx ?? 1) : 1, Y = p.kind === "plane" ? (p.sy ?? 1) : 1, k = p.kind === "quad4" ? (p.sc ?? 1) : 1; return (p.lns ?? []).map((l) => { expect(l.p.length, s).toBe(2); for (const [x, y] of l.p) expect(abs(x) <= p.x * X && abs(y) <= p.y * Y && Number.isInteger(x) && Number.isInteger(y), `${s}: a dot in the picture`).toBe(true); return Object.assign(thru(l.p[0].map((c) => c * k) as P, l.p[1].map((c) => c * k) as P), { n: l.n }); }); };
  const one = () => { const l = drawn(); expect(l.length, s).toBe(1); return l[0]; }, named = (c: string) => drawn().find((l) => l.n === c)!;
  /** four graphs: each one shows the dots its text names */
  const graph = (g: G) => pred((o) => { const p = pairs(o), l = thru(p[0], p[1]), d = drawn(q.optionPics![o] ?? q.optionPics![Object.keys(q.optionPics!).find((k) => clean(k) === o)!]); expect(d.length === 1 && same(d[0], l), `${s}: the picture of ${o}`).toBe(true); return same(l, g); });
  /** the points of a question, also with k */
  const kPts = (k: number): P[] => [...s.matchAll(/\(([^(),]+), ([^(),]+)\)/g)].map((m) => [ev(m[1], { k }), ev(m[2], { k })]);

  if (L === "2.1.1") {
    if (q.optionPics) return graph(read(E[0]));
    if (/slope of ([AB])/.test(s)) { const [, a, b] = /slope of ([AB]) and the y-intercept of ([AB])/.exec(s)!; expect(a).not.toBe(b); return line(mb(slope(named(a)), yi(named(b))), SI); }
    if (/m and b/.test(s)) { const g = one(); return pred((o) => { const m = /^m ([<>]) 0 and b ([<>]) 0$/.exec(o)!; return (m[1] === ">") === slope(g) > 0 && (m[2] === ">") === yi(g) > 0; }); }
    if (/triangle/.test(s)) { const g = read(E[0]); return val(abs(xi(g) * yi(g)) / 2); }
    if (/moved|^Move/.test(s)) { const g = read(E[0]), k = Number(/ by (\d+)/.exec(s)![1]); return line(mb(slope(g), yi(g) + (/\bup\b/.test(s) ? k : -k)), SI); }
    if (/[Rr]eflect/.test(s)) { const g = read(E[0]); return line(mb(-slope(g), /the x-axis/.test(s) ? -yi(g) : yi(g)), SI); }
    if (pic) return line(one(), SI); return null;
  }
  if (L === "2.1.2") {
    if (/empty\?$|arrive\?$|trip take\?$|paid back\?$/.test(s)) { const [x1, y1, x2, y2] = n; return val(x1 + y1 / ((y1 - y2) / (x2 - x1))); }
    let g: G; const [a, b, c, d] = n;
    if (/scooter|print shop|cargo bike|bamboo/.test(s)) g = mb(b, a);
    else if (/loses|thinner|shorter|coffee bar/.test(s)) g = mb(-b / c, a);
    else if (/spring|posters|the air/.test(s)) g = thru([a, b], [c, d]);
    else if (/climbing hall/.test(s)) g = mb(a - c, b); else if (/courier/.test(s)) g = mb(b - c, a); else if (/caterer|gym/.test(s)) g = mb(b + c, a);
    else if (/per second|every minute/.test(s)) { expect(/after t (minutes|hours)/.exec(s)![1]).toBe(/per second/.test(s) ? "minutes" : "hours"); g = mb(/comes down/.test(s) ? -60 * b : 60 * b, a); } else return null;
    const Y = q.answer[0], X = /[a-z]/.exec(q.answer.slice(4))![0]; expect(new RegExp(`(^|[. ])${Y} is `).test(s) && new RegExp(`\\b${X}\\b`).test(s.replace(/\ba\b/g, "")), `${s}: letters`).toBe(true); return pred((o) => { expect(o.startsWith(`${Y} = `), o).toBe(true); return same(read(o, [X, Y]), g); });
  }
  if (L === "2.1.3") {
    if (pic) { const m = slope(one()), up = /flow in|paid in|fall every/; if (pic.kind === "plane") expect(q.answer.includes(pic.xl!.replace(/s$/, "")) && (pic.yl === "dollars" ? q.answer.includes("$") : q.answer.includes(pic.yl!)), s).toBe(true); return pred((o) => eq(nums(o)[0], abs(m)) && up.test(o) === m > 0); }
    if (/^A: /m.test(s)) { const g = read(/^A: (.+)$/m.exec(s)![1]), [b, p, d] = nums(/^B (.+)$/m.exec(s)![1]); return pred((o) => { const m = /^([AB]) has more at the start, (?:and (it)|but ([AB])) grows faster$/.exec(o)!, f = m[2] ? m[1] : m[3]; return (m[1] === "A") === yi(g) > b && (f === "A") === slope(g) > p / d; }); }
    const e = /([A-Zd]) = (−?[\d./]+) ?([a-z]) \+ ([\d,.]+?)(?=[:.] )/.exec(s)!; expect(e, s).not.toBeNull(); const m = ev(e[2]), b = ev(e[4]);
    if (/Which number/.test(s)) { const ask = s.split(". ").pop()!; return val(/at the start|before the first|new candle|height 0/.test(ask) ? b : m); }
    if (/ = 0(?:\?|\. )/.test(s)) return pred((o) => eq(nums(o)[0], /^At the start/.test(o) ? b : -b / m));
    if (/^(How|By how)/.test(s.split(". ").pop()!)) return val(abs(m) * n[n.length - 1]);
    if (/y-intercept\b/.test(s)) return pred((o) => /Before the first|new candle|plan starts|height 0|starts .* from the hut/.test(o) && eq(nums(o).pop()!, b));
    return pred((o) => (m > 0 ? /^Each minute costs|walks .* each hour$/ : /shorter each|used each|colder for each/).test(o) && eq(nums(o)[0], abs(m)));
  }
  if (L === "2.1.4") {
    if (/slope-intercept form|for y\./.test(s)) return line(read(E[0]), SI);
    if (/^Line A|line through/.test(s)) { const g = thru(pts[0], pts[1]), k = /twice/.test(s) ? 2 : /three times/.test(s) ? 3 : -1; return line(mb(slope(g) * k, yi(g)), SI); }
    if (pts.length === 2) return line(thru(pts[0], pts[1]), SI);
    const f = (t: RegExp) => ev(t.exec(s)![1]), NUM = "(−?\\d+(?:/\\d+)?)";
    if (/slope/.test(s)) { const m = f(new RegExp(`slope ${NUM}`)); if (pts.length) return line(at(m, pts[0]), SI); return line(/x-axis/.test(s) ? at(m, [f(new RegExp(`x-axis at ${NUM}`)), 0]) : mb(m, f(new RegExp(`y-(?:intercept|axis at) ${NUM}`))), SI); }
    return line(thru([f(new RegExp(`x-(?:intercept|axis at) ${NUM}`)), 0], [0, f(new RegExp(`y-(?:intercept|axis at) ${NUM}`))]), SI);
  }
  if (L === "2.1.5") {
    if (pic?.kind !== "rtab") return null; const i = pic.heads.indexOf("x"), rows = (k: number) => pic.rows.map((r) => r.map((c) => ev(clean(String(c)), { k }))), pt = (k: number): P[] => { const r = rows(k); return r[i].map((x, j) => [x, r[1 - i][j]]); }, p = pt(2.5);
    if (/three points|One point/.test(s)) { const g = [[0, 1, 2], [0, 1, 3], [0, 2, 3], [1, 2, 3]].filter(([a, b, c]) => on(thru(p[a], p[b]), p[c])); expect(g.length, s).toBe(1); return val(slope(thru(p[g[0][0]], p[g[0][1]]))); }
    const g = thru(p[0], p[1]); for (const c of p) expect(on(g, c), `${s}: one line`).toBe(true); const h = pt(7); expect(eq(slope(thru(h[0], h[2])), slope(g))).toBe(true);
    return /y-intercept/.test(s) ? inter(g) : val(slope(g));
  }
  if (L === "2.1.6") {
    if (/x-axis/.test(s) || /y = 0/.test(s)) return val(xi(at(ev(/slope (−?\d+(?:\/\d+)?)/.exec(s)![1]), pts[0])));
    if (/horizontal|vertical/.test(s)) return pred((o) => { const [a, b] = kPts(ev(o)), i = /horizontal/.test(s) ? 1 : 0; return eq(a[i], b[i]) && !eq(a[1 - i], b[1 - i]); });
    if (/one line|on the line through/.test(s)) return pred((o) => { const p = kPts(ev(o)); expect(p.length).toBe(3); return on(thru(...(p.filter((_, i) => !/k/.test([...s.matchAll(/\(([^()]+, [^()]+)\)/g)][i][1])) as [P, P])), p.find((_, i) => /k/.test([...s.matchAll(/\(([^()]+, [^()]+)\)/g)][i][1]))!); });
    const m = ev((/slope (−?\d+(?:\/\d+)?)/.exec(s) ?? /is (−?\d+(?:\/\d+)?) the slope/.exec(s))![1]); return pred((o) => { const [a, b] = kPts(ev(o)); return !eq(a[0], b[0]) && eq((b[1] - a[1]) / (b[0] - a[0]), m); });
  }
  if (L === "2.2.1") {
    if (q.optionPics) return graph(read(E[0]));
    if (/ k\b/.test(s)) { const g = one(); return pred((o) => same(read(E.find((e) => e.includes("k"))!, ["x", "y"], ev(o)), g)); }
    if (pic) return line(one(), PS);
    if (/Three of|One of/.test(s)) { const g = bad.map((o) => read(o)); expect(same(g[0], g[1]) && same(g[1], g[2]), s).toBe(true); expect(same(read(q.answer), g[0]), s).toBe(false); return true; }
    const g = read(E[0]); if (/y-axis|y-intercept/.test(s)) return val(yi(g));
    const w = /^(.+) = (.+)\((.+)\)$/.exec(E[0])!; return pred((o) => { const m = /^Slope (\S+), point/.exec(o)!, [x, y] = pairs(o)[0]; return eq(ev(m[1]), slope(g)) && eq(ev(w[1], { y }), 0) && eq(ev(w[3], { x }), 0); });
  }
  if (L === "2.2.2") {
    if (/every (month|week|day)|[Ee]very payment/i.test(s)) { const [a, b, c] = /site/.test(s) ? [n[0], n[1], n[2]] : [n[0], n[1], n[2]], m = /takes|sends out/.test(s) ? -a : a, [Y, X] = [q.answer[0], /\(([a-z])/.exec(q.answer)![1]]; expect(new RegExp(`${Y} is .*\\b${X}\\b`).test(s), s).toBe(true); return pred((o) => same(read(o, [X, Y]), at(m, [b, c]))); }
    if (/y = mx \+ b|for y\./.test(s)) return line(read(E.find((e) => /\(/.test(e))!), SI);
    if (/x = (−?\d+)/.test(s)) { const g = read(E.find((e) => /\(/.test(e))!), x = ev(/x = (−?\d+)/.exec(s)![1]); const w = /\(x ([+−]) (\d+)\)$/.exec(q.answer)!; expect(eq(x, Number(w[2]) * (w[1] === "+" ? -1 : 1)), q.answer).toBe(true); return line(g, PS); }
    if (pts.length === 3) { const pl = /parallel/.test(s), [a, b, c] = pl ? [pts[1], pts[2], pts[0]] : pts; return line(at(slope(thru(a, b)), c), PS); }
    if (pts.length === 2) return line(thru(pts[0], pts[1]), PS);
    return line(at(ev(/slope (−?\d+(?:\/\d+)?)/.exec(s)![1]), pts[0]), PS);
  }
  if (L === "2.3.1") {
    if (/^(A band|A test|A theater)/.test(s)) { const g = read(E[0]), xa = /x-intercept/.test(s); expect(n.slice(0, 3)).toEqual(nums(E[0]).slice(0, 3)); return pred((o) => { const X = /shirts|long questions|balcony/.test(o); return X === xa && eq(nums(o)[0], xa ? xi(g) : yi(g)); }); }
    if (/k/.test(E[0] ?? "")) { const xa = /x-intercept/.test(s), v = ev(/intercept (?:of .+ is )?(−?\d+)[.?]/.exec(s)![1]); return pred((o) => { const k = ev(o); return k !== 0 && eq((xa ? xi : yi)(read(E[0], ["x", "y"], k)), v); }); }
    if (/axis\?$/.test(s)) { const g = read(E[0]), xa = /x-axis/.test(s); return pred((o) => { const p = pairs(o)[0]; return on(g, p) && p[xa ? 1 : 0] === 0; }); }
    if (/^x-intercept/.test(q.answer)) { const g = read(E[0]); return pred((o) => { const m = /^x-intercept (\S+), y-intercept (\S+)$/.exec(o)!; return eq(ev(m[1]), xi(g)) && eq(ev(m[2]), yi(g)); }); }
    if (E.length) return val((/x-intercept/.test(s) ? xi : yi)(read(E[0])));
    return line(pts.length ? thru(pts[0], pts[1]) : thru([n[0], 0], [0, n[1]]), ST);
  }
  if (L === "2.3.2") {
    if (/Ax \+ By = C/.test(s)) { const v = (c: string) => (new RegExp(`${c} > 0`).test(s) ? 1 : -1), [a, b, c] = ["A", "B", "C"].map(v), g = norm(a, b, c); return pred((o) => /goes up/.test(o) === slope(g) > 0 && /above/.test(o) === yi(g) > 0); }
    if (/ k/.test(s) || /\bk/.test(s)) return pred((o) => { const e = read(E.find((x) => /k/.test(x))!, ["x", "y"], ev(o)); return same(e, one()); });
    if (q.optionPics) return graph(read(E[0])); if (pic) return line(one(), ST);
    const g = read(E[0]); return pred((o) => { const p = pairs(o); return p.every((x) => on(g, x)) && p.some((x) => x[0] === 0) && p.some((x) => x[1] === 0) && p[0][0] !== p[1][0]; });
  }
  if (L === "2.3.3") {
    if (/rectangle/.test(s)) { const c = E.map((e) => [e[0], ev(e.slice(4))] as const), d = (v: string) => { const l = c.filter((x) => x[0] === v).map((x) => x[1]); expect(l.length, s).toBe(2); return abs(l[0] - l[1]); }; return val(d("x") * d("y")); }
    if (/points/.test(s)) { const g = read(E[0]); return pred((o) => { const p = pairs(o); return p.every((x) => on(g, x)); }); }
    if (/parallel|perpendicular/.test(s)) { const p = pts[0], hor = /parallel to the x|perpendicular to the y/.test(s); return graph(hor ? norm(0, 1, p[1]) : norm(1, 0, p[0])); }
    const e = eqs(s)[0]; return graph(read(e));
  }
  if (L === "2.3.4") {
    const whole = /^(\d*)x [+−] (\d*)y = (−?[\d,]+)$/.exec(q.answer)!; expect(whole, `${s}: standard form ${q.answer}`).not.toBeNull();
    if (/^(Adult|A player|Mei|A download)/.test(s)) { const [a, b, c] = /^A download/.test(s) ? n : n; return pred((o) => same(read(o), norm(a, b, c))); }
    expect(gcd(gcd(Number(whole[1] || 1), Number(whole[2] || 1)), abs(ev(whole[3]))), `no common factor: ${q.answer}`).toBe(1);
    if (pts.length === 2) return line(thru(pts[0], pts[1]), ST); const g = read(E.filter((e) => /\d/.test(e))[0]); for (const e of eqs(rest)) expect(same(read(e), g), `${s}: ${e} in the correction`).toBe(true); return line(g, ST);
  }
  if (L === "2.3.5") {
    if (pic) return line(one());
    if (/k/.test(s.replace(/[Ww]hich|k[a-z]/g, ""))) { const i = /horizontal/.test(s) ? 1 : 0, p = kPts(0), r = kPts(1), k = (p[1][i] - p[0][i]) / (r[0][i] - p[0][i] - r[1][i] + p[1][i]), c = kPts(k)[0][i]; return line(i ? norm(0, 1, c) : norm(1, 0, c), HV); }
    if (/reflection|mirror/.test(s)) { const [a, b] = pts, i = a[0] === b[0] ? 1 : 0; expect(a[1 - i]).toBe(b[1 - i]); const c = (a[i] + b[i]) / 2; return line(i ? norm(0, 1, c) : norm(1, 0, c), HV); }
    if (pts.length === 2) return line(thru(pts[0], pts[1]), HV);
    const p = pts[0], H = () => line(norm(0, 1, p[1]), HV), V = () => line(norm(1, 0, p[0]), HV); expect(pts.length, s).toBe(1);
    if (/slope 0/.test(s)) return H(); if (/undefined slope/.test(s)) return V();
    const hor0 = E.length ? E[0][0] === "y" : /the x-axis/.test(s); return (/parallel/.test(s) ? hor0 : !hor0) ? H() : V();
  }
  if (L === "2.4.1") {
    if (/^A: /m.test(s)) { const [a, b] = ["A", "B"].map((c) => read(new RegExp(`^${c}: (.+)$`, "m").exec(s)![1])), k = same(a, b) ? "The same line twice" : par(a, b) ? "Parallel, but not the same line" : perp(a, b) ? "Perpendicular" : "They cross, but not at a right angle"; return pred((o) => o === k); }
    if (/triangle/.test(s)) { const p = ["A", "B", "C"].map((c) => pairs(new RegExp(`${c}(\\([^)]+\\))`).exec(s)![1])[0]), r = p.map((o, i) => { const a = p[(i + 1) % 3], b = p[(i + 2) % 3]; return eq((a[0] - o[0]) * (b[0] - o[0]) + (a[1] - o[1]) * (b[1] - o[1]), 0); }); expect(on(thru(p[0], p[1]), p[2])).toBe(false); return pred((o) => (/none/.test(o) ? !r.some(Boolean) : r["ABC".indexOf(o.slice(-1))])); }
    if (/\bk\b|ky/.test(s)) { const g = read(E.find((e) => !/k/.test(e))!), e = E.find((x) => /k/.test(x))!; return pred((o) => { const h = read(e, ["x", "y"], ev(o)); return /perpendicular/.test(s) ? perp(g, h) : par(g, h); }); }
    const g = pts.length ? thru(pts[0], pts[1]) : read(E[0]); return val(/perpendicular|right angle/.test(s) ? -1 / slope(g) : slope(g));
  }
  if (L === "2.4.2") {
    if (/segment/.test(s)) { const [a, b] = pts; return line(at(-1 / slope(thru(a, b)), [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]), SI); }
    const pe = /perpendicular|right angle/.test(s); let g: G, p: P;
    if (pic?.kind === "quad4") { g = one(); expect(pic.pts.length === 1 && pic.pts[0][2] === "P").toBe(true); p = [pic.pts[0][0], pic.pts[0][1]]; expect(on(g, p)).toBe(false); }
    else { g = read(E[0]); p = pts[0] ?? [0, ev(/y-(?:intercept|axis at) (−?\d+)/.exec(s)![1])]; }
    return line(pe ? at(-1 / slope(g), p) : at(slope(g), p), /standard form/.test(s) ? ST : SI);
  }
  return null;
}
// for later Topics: an equation in any form as a line ax + by = c
export { type G, inter2, on, read, same, slope, thru, yi };
