// The check of Algebra 1 Topic 5 (Piecewise Functions): every question is worked out again from its words, its table or its picture. A rule
// with bars, with floor or ceiling, or a list of rules with conditions is read as a function and tried out; a graph is read point by point
// with its dots and open circles, and compared with the rule on every half step of the grid. Nothing is taken from the generators.
import { expect } from "vitest";
import type { Question } from "../../src/math/course";
import type { CountPic } from "../../src/render/art-count";
import { clean, ev, gcd } from "../g8/check01";
import { lin, type P, pairs, worked } from "../g8/check02";
import { meet } from "../g8/check03";

const abs = Math.abs, eq = (a: number, b: number) => abs(a - b) < 1e-7 * Math.max(1, abs(a));
type F = (x: number) => number;
type Q4 = Extract<CountPic, { kind: "quad4" }>;
const sgn = (s?: string, n?: string) => (n ? (s === "−" ? -1 : 1) * Number(n) : 0);
const low = (t: string) => [...t.matchAll(/(\d+)\/(\d+)/g)].every((m) => gcd(+m[1], +m[2]) === 1 && +m[2] > 1);
const isN = (o: string) => /^\$?−?\d+(?:\/\d+)?$/.test(o), num = (o: string) => ev(o.replace("$", ""));
/** a, h and k of "−2|x + 1| + 3"; whole: nothing else in the text */
const VR = /(−?)(?:(\d+)(?:\/(\d+))? ?)?\|x(?: ([+−]) (\d+))?\|(?: ([+−]) (\d+)(?![\d.]*[a-z]))?/;
type V = { a: number; h: number; k: number };
const vee = (t: string, whole = false): V => { const m = VR.exec(t); expect(m, `a rule with bars: ${t}`).not.toBeNull(); if (whole) expect(t.replace(/^[a-z]\(x\) = /, ""), t).toBe(m![0]); return { a: (m![1] ? -1 : 1) * (m![2] ? Number(m![2]) / Number(m![3] ?? 1) : 1), h: -sgn(m![4], m![5]) + 0, k: sgn(m![6], m![7]) }; };
const vf = (v: V): F => (x) => v.a * abs(x - v.h) + v.k, sameV = (a: V, b: V) => eq(a.a, b.a) && a.h === b.h && a.k === b.k;
const line = (t: string): F => { if (!t.includes("x")) { const c = ev(t); return () => c; } const [m, b] = lin(t, "x"); return (x) => m * x + b; };
/** a condition "2 ≤ x < 5" or "x > 3" */
const cond = (t: string) => { const m = /^(?:(−?\d+) ([<≤]) )?x(?: ([<>≤≥]) (−?\d+))?$/.exec(t); expect(m, `a condition: ${t}`).not.toBeNull(); const a = m![1] ? ev(m![1]) : 0, b = m![4] ? ev(m![4]) : 0; return (x: number) => (!m![1] || (m![2] === "<" ? a < x : a <= x)) && (!m![4] || (m![3] === "<" ? x < b : m![3] === "≤" ? x <= b : m![3] === ">" ? x > b : x >= b)); };
type Pc = { f: F; c: (x: number) => boolean; t: string; w: string };
const RULE = /(?:f\(x\) = |; )([^=;]+?) for ((?:−?\d+ [<≤] )?x [<>≤≥] −?\d+)/g;
const rules = (s: string): Pc[] => [...s.matchAll(RULE)].map((m) => ({ f: line(m[1].replace(/ \+ k| − k/, "")), c: cond(m[2]), t: m[1], w: m[2] }));
/** every number has exactly one rule */
const pw = (l: Pc[]): F => { expect(l.length > 1).toBe(true); for (let x = -12; x <= 12; x += 0.5) expect(l.filter((p) => p.c(x)).length, `one rule for ${x}`).toBe(1); return (x) => l.find((p) => p.c(x))!.f(x); };
/** the y-values of a graph at x: an open circle does not count */
const at = (p: Q4, x: number): number[] => { const op = (p.opn ?? []).filter((c) => c[0] === x), y = meet(p.crv as P[][], x, 0).map((v) => Math.round(v * 4) / 4 === Math.round(v * 100) / 100 ? Math.round(v * 4) / 4 : v).filter((v) => !op.some((c) => abs(c[1] - v) < 0.01) || p.pts.some((c) => c[0] === x && c[1] === v)); return [...new Set([...y, ...p.pts.filter((c) => c[0] === x).map((c) => c[1])])]; };
/** the graph of f, as far as the picture goes */
const shows = (p: Q4, f: F) => { for (let x = -p.x; x <= p.x; x += 0.5) { const y = at(p, x), v = f(x); if (y.length > 1) return false; if (y.length ? abs(y[0] - v) > 0.01 : abs(v) <= p.y) return false; } return true; };
/** a set "2 ≤ y < 5", "y ≥ 3", "All real numbers" as [letter, from, to, open, open] */
type Set0 = [string, number, number, boolean, boolean];
const setOf = (o: string): Set0 => { if (o === "All real numbers") return ["*", -Infinity, Infinity, false, false]; const m = /^(−?\d+) ([<≤]) ([a-z]) ([<≤]) (−?\d+)$/.exec(o); if (m) return [m[3], ev(m[1]), ev(m[5]), m[2] === "<", m[4] === "<"]; const n = /^([a-z]) ([≥≤]) (−?\d+)$/.exec(o); if (n) return n[2] === "≥" ? [n[1], ev(n[3]), Infinity, false, false] : [n[1], -Infinity, ev(n[3]), false, false]; const e = /^([a-z]) = (−?\d+)$/.exec(o); expect(e, `a set: ${o}`).not.toBeNull(); return [e![1], ev(e![2]), ev(e![2]), false, false]; };
const sameS = (a: Set0, b: Set0) => a.every((v, i) => v === b[i]);
const reach = (v: V): Set0 => (v.a > 0 ? ["y", v.k, Infinity, false, false] : ["y", -Infinity, v.k, false, false]);
const flo = (t: string): F => { const m = /(?:(−?\d+) × |(−))?(floor|ceiling)\(x\)(?: ([+−]) (\d+))?/.exec(t)!, a = m[1] ? ev(m[1]) : m[2] ? -1 : 1, k = sgn(m[4], m[5]); return (x) => a * (m[3] === "floor" ? Math.floor(x) : Math.ceil(x)) + k; };

export function checkT5(q0: Question, id: string): boolean | null {
  const q: Question = { ...q0, question: clean(q0.question), answer: clean(q0.answer), right: clean(q0.right), wrong: q0.wrong.map((w) => ({ option: clean(w.option), text: clean(w.text) })) };
  const s = q.question, pic = q.pic as CountPic | undefined, bad = q.wrong.map((w) => w.option), L = id.replace("/us", "").split("-")[1], rest = q.right.slice(q.answer.length);
  // every calculation in a correction is true; bars around numbers are worked out first, the ones with x are left out
  const pl = (t: string) => t.replace(/\$/g, "").replace(/−?(?:\d+(?:\/\d+)? ?)?\|[^|\d−]*x[^|]*\|(?: [+−] \d+)?(?: = −?\d+)?/g, "it").replace(/\|([^|]+)\|/g, (_, e: string) => `(${abs(ev(e))})`);
  worked(pl(rest)); for (const w of q.wrong) worked(pl(w.text.replace(rest.replace(/^\.? /, ""), "")));
  const pred = (f: (o: string) => boolean) => { expect(f(q.answer), `${s} → ${q.answer}`).toBe(true); for (const b of bad) expect(f(b), `${s} → ${b} is also right`).toBe(false); return true; };
  const val = (x: number) => { expect(Number.isFinite(x), s).toBe(true); for (const o of [q.answer, ...bad]) expect(isN(o), `${s}: a number ${o}`).toBe(true); expect(low(q.answer), q.answer).toBe(true); return pred((o) => eq(num(o), x)); };
  const optPic = (o: string) => { const k = Object.keys(q.optionPics!).find((x) => clean(x) === o); expect(k, o).toBeDefined(); const p = q.optionPics![k!] as CountPic; return quad(p); };
  const quad = (p = pic): Q4 => { if (p?.kind !== "quad4" || !p.crv) throw new Error(`a graph: ${s}`); expect(p.sc ?? 1).toBe(1); for (const [x, y] of p.crv.flat()) expect(abs(x) <= p.x + 0.36 && abs(y) <= p.y + 0.36, `${s}: in the picture`).toBe(true); return p; };
  const num1 = (r: RegExp) => { const m = r.exec(s); expect(m, `${r} in ${s}`).not.toBeNull(); return m!.slice(1).map((t) => (t === undefined ? 0 : ev(t))); };
  /** the name of a V tells what its picture shows */
  const named = (o: string, p: Q4) => { const [a, b] = pairs(o); expect(/^V that opens (up|down), corner at \(.*\), through \(.*\)$/.test(o), o).toBe(true); expect([at(p, a[0]), at(p, b[0])], o).toEqual([[a[1]], [b[1]]]); expect(p.crv![0][1], o).toEqual(a); expect(b[1] > a[1], o).toBe(/opens up/.test(o)); };
  /** the V of a picture: its corner and slope */
  const read = (p: Q4): V => { const c = p.crv![0]; expect([p.crv!.length, c.length], s).toEqual([1, 3]); const [h, k] = c[1], a = Math.round((4 * (c[2][1] - k)) / (c[2][0] - h)) / 4; expect(abs((c[0][1] - k) / (h - c[0][0]) - a) < 0.02 && a !== 0, `${s}: a V`).toBe(true); return { a, h, k }; };
  const vPics = (f: (v: V) => boolean) => pred((o) => { const p = optPic(o); named(o, p); return f(read(p)); });

  if (L === "5.1.1" || L === "5.4.2") {
    if (q.optionPics) { const f = vf(vee(s)); return pred((o) => { const p = optPic(o); named(o, p); return shows(p, f); }); }
    if (/one of these points|Which point lies/.test(s)) { const f = vf(vee(s)); return pred((o) => { const [x, y] = pairs(o)[0]; return eq(f(x), y); }); }
    if (/triangle/.test(s)) { const v = vee(s); expect(v.h === 0 && v.a * v.k < 0, s).toBe(true); return val((2 * abs(v.k / v.a) * abs(v.k)) / 2); }
    if (/a\|x\|/.test(s)) { const [x, y] = pairs(s)[0], m = /a\|x\| ([+−]) (\d+)/.exec(s)!; return val((y - sgn(m[1], m[2])) / abs(x)); }
    if (/x-axis/.test(s)) { const v = vee(s), f = vf(v); return pred((o) => { const m = /^x = (−?\d+) and x = (−?\d+)$/.exec(o)!; expect(m, o).not.toBeNull(); const [a, b] = [ev(m[1]), ev(m[2])]; return a !== b && f(a) === 0 && f(b) === 0; }); }
    if (/vertex/.test(s) && VR.test(s)) { const v = vee(s); return pred((o) => { const p = pairs(o)[0]; return p[0] === v.h && p[1] === v.k; }); }
    if (/passes through|the graph goes through/.test(s)) { const [c, p] = pairs(s); expect(low(q.answer)).toBe(true); return pred((o) => { const v = vee(o, true); return v.h === c[0] && v.k === c[1] && eq(vf(v)(p[0]), p[1]); }); }
    if (/graph/.test(s) && pic) { const p = quad(); read(p); return pred((o) => { expect(o.length <= 14, o).toBe(true); return shows(p, vf(vee(o, true))); }); }
    return null;
  }
  if (L === "5.1.2") {
    if (pic?.kind !== "rtab") throw new Error(`a table: ${s}`); const [xs, ys] = pic.rows.map((r) => r.map((c) => { const t = clean(String(c)); return /^[?pq]$/.test(t) ? NaN : ev(t); })), [X0, Y0] = pic.rows.map((r) => r.map(String));
    const sorted = (l: number[]) => l.every((x, i) => !i || x > l[i - 1]);
    if (/rule fits|Test the rules/.test(s)) { expect(sorted(xs)).toBe(true); return pred((o) => { const f = o.includes("|") ? vf(vee(o, true)) : line(o.split(" = ")[1]); return xs.every((x, i) => eq(f(x), ys[i])); }); }
    const f = vf(vee(s)); expect(xs.every((x, i) => Number.isNaN(x + ys[i]) || eq(f(x), ys[i])), s).toBe(true);
    if (/p and q/.test(s)) { expect(sorted(xs)).toBe(true); const p = f(xs[Y0.indexOf("p")]), r = f(xs[Y0.indexOf("q")]); return pred((o) => { const m = /^p = (−?\d+), q = (−?\d+)$/.exec(o)!; return ev(m[1]) === p && ev(m[2]) === r; }); }
    const i = X0.indexOf("?"); if (i >= 0) { expect(/goes up/.test(s)).toBe(true); return pred((o) => { const l = [...xs]; l[i] = ev(o); return sorted(l) && eq(f(l[i]), ys[i]); }); }
    expect(sorted(xs)).toBe(true); return val(f(xs[Y0.indexOf("?")]));
  }
  if (L === "5.1.3") {
    if (q.optionPics) { const w = setOf(/is (y [≥≤] −?\d+)|range (y [≥≤] −?\d+)/.exec(s)!.slice(1).find(Boolean)!); return vPics((v) => sameS(reach(v), w)); }
    const p = quad(), g = /g\(x\) = (−?\d+)f\(x\) ([+−]) (\d+)/.exec(s), c = p.crv![0], n = p.pts.length + (p.opn ?? []).length;
    if (g) { expect(n).toBe(0); const v = read(p), m = ev(g[1]); return pred((o) => sameS(setOf(o), reach({ a: m * v.a, h: v.h, k: m * v.k + sgn(g[2], g[3]) }))); }
    if (!n) { expect(/without end|never end/.test(s)).toBe(true); const v = read(p); for (const e of [c[0], c[2]]) expect(abs(e[0]) > p.x || abs(e[1]) > p.y, "the arms leave the picture").toBe(true); return pred((o) => { const [a, b] = o.split(", "); return a === "All x" && b !== "all y" && sameS(setOf(b), reach(v)); }); }
    const v = read(p), E = [c[0], c[2]]; expect(n).toBe(2); for (const e of E) expect([...p.pts, ...(p.opn ?? [])].some((d) => d[0] === e[0] && d[1] === e[1]), s).toBe(true);
    const op = (y: number, k: 0 | 1) => (y === v.k && k === 1 ? false : !p.pts.some((d) => d[k] === y)), ys = [E[0][1], E[1][1], v.k], lo = Math.min(...ys), hi = Math.max(...ys);
    return pred((o) => sameS(setOf(o), /domain|Which x/.test(s) ? ["x", E[0][0], E[1][0], op(E[0][0], 0), op(E[1][0], 0)] : ["y", lo, hi, op(lo, 1), op(hi, 1)]));
  }
  if (L === "5.1.4") {
    if (/What is a|Find a/.test(s)) { const m = /a\|x ([+−]) (\d+)\| \+ b/.exec(s)!, h = -sgn(m[1], m[2]), R = setOf(/y [≥≤] −?\d+/.exec(s)![0]), b = Number.isFinite(R[1]) ? R[1] : R[2], e = /f\((−?\d+)\) = (−?\d+)/.exec(s), [x, y] = e ? [ev(e[1]), ev(e[2])] : pairs(s)[0], a = (y - b) / abs(x - h); expect(a > 0).toBe(Number.isFinite(R[1])); return val(a); }
    if (/Which function/.test(s)) { const w = setOf(/y [≥≤] −?\d+/.exec(s)![0]); return pred((o) => sameS(reach(vee(o, true)), w)); }
    const v = vee(s), f = vf(v), R = reach(v);
    if (/not in the range|never has/.test(s)) return pred((o) => { const n = ev(o); return n < R[1] || n > R[2]; });
    if (/turn around|least or greatest/.test(s)) return pred((o) => { const m = /^(Least|Greatest) value (−?\d+), at x = (−?\d+)$/.exec(o)!; expect(m, o).not.toBeNull(); return (m[1] === "Least") === v.a > 0 && ev(m[2]) === v.k && ev(m[3]) === v.h; });
    const m = /(−?\d+) ≤ x ≤ (−?\d+)/.exec(s); if (!m) return pred((o) => sameS(setOf(o), R));
    let lo = Infinity, hi = -Infinity; for (let x = ev(m[1]); x <= ev(m[2]); x++) { lo = Math.min(lo, f(x)); hi = Math.max(hi, f(x)); } return pred((o) => sameS(setOf(o), ["y", lo, hi, false, false]));
  }
  if (L === "5.1.5") {
    if (/to x = /.test(s)) { const p = quad(), [a, b] = num1(/x = (−?\d+) to x = (−?\d+)/), [y, z] = [at(p, a), at(p, b)]; expect([y.length, z.length], s).toEqual([1, 1]); expect([y[0], z[0]].every(Number.isInteger)).toBe(true); return val((z[0] - y[0]) / (b - a)); }
    if (pic?.kind !== "plane" || pic.lns?.length !== 1) throw new Error(`a line graph: ${s}`); const p = pic.lns[0].p, y = (x: number) => p.find((c) => c[0] === x)![1], rate = (a: number, b: number) => (y(b) - y(a)) / (b - a), U = pic.xl!.replace(/s$/, "");
    expect(new RegExp(`\\b${U}\\b`).test(`${s} ${q.answer}`), s).toBe(true); for (const [x, v] of p) expect(x <= pic.x && v <= pic.y * (pic.sy ?? 1) && Number.isInteger(x) && Number.isInteger(v / (pic.sy ?? 1)), `${s}: on the grid`).toBe(true);
    const iv = (o: string): [number, number] => { const m = new RegExp(`^From ${U} (\\d) to (\\d)$`).exec(o)!; expect(m, o).not.toBeNull(); return [+m[1], +m[2]]; }, xs = p.map((c) => c[0]);
    if (/fastest|steepest/.test(s)) { const up = /rise|way up/.test(s), v = xs.slice(1).map((x, i) => rate(xs[i], x)), top = up ? Math.max(...v) : Math.min(...v); expect(up ? top > 0 : top < 0).toBe(true); return pred((o) => { const [a, b] = iv(o); expect(xs.indexOf(b)).toBe(xs.indexOf(a) + 1); return rate(a, b) === top; }); }
    if (/rate of change 0|no change/.test(s)) return pred((o) => rate(...iv(o)) === 0);
    if (/goes on/.test(s)) { const n = p.length, [x] = num1(/(\d+)[.?]$/); return val(p[n - 1][1] + rate(xs[n - 2], xs[n - 1]) * (x - xs[n - 1])); }
    const [a, b] = num1(/ (\d) to (\d)[.?]$/); if (!/average/.test(s)) expect(xs.indexOf(b)).toBe(xs.indexOf(a) + 1); return val(rate(a, b));
  }
  if (L === "5.2.1") {
    if (q.optionPics) { const f = pw(rules(s)), n = rules(s).length; return pred((o) => { const p = optPic(o); expect(p.crv!.length).toBe(n); for (const m of o.matchAll(/(closed|open) circle at (\(.*?\))/g)) { const [x, y] = pairs(m[2])[0]; expect(m[1] === "closed" ? p.pts.some((c) => c[0] === x && c[1] === y) : (p.opn ?? []).some((c) => c[0] === x && c[1] === y) || p.pts.some((c) => c[0] === x && c[1] === y), o).toBe(true); } return shows(p, f); }); }
    if (/What do you draw|have at x/.test(s)) { const l = rules(s), [x] = num1(/at x = (−?\d+)/), Y = pw(l)(x), O = l.find((p) => !p.c(x))!.f(x); return pred((o) => { const m = [...o.matchAll(/(closed|open) circle at \((−?\d+), (−?\d+)\)/gi)]; expect(m.length, o).toBe(2); return m[0][1] === "Closed" && m[1][1] === "open" && ev(m[0][2]) === x && ev(m[1][2]) === x && ev(m[0][3]) === Y && ev(m[1][3]) === O; }); }
    if (pic) { const p = quad(), rt = /right piece/.test(s), c = p.crv![rt ? 1 : 0], e = rt ? c[0] : c[1], cl = p.pts.some((d) => d[0] === e[0] && d[1] === e[1]); expect(p.crv!.length).toBe(2); return pred((o) => { const [r, w] = o.split(", "), f = line(r); expect(o.length <= 14, o).toBe(true); return [c[0], c[1]].every(([x, y]) => abs(f(x) - y) < 0.01) && w === `x ${rt ? (cl ? "≥" : ">") : cl ? "≤" : "<"} ${String(e[0]).replace("-", "−")}`; }); }
    if (/k/.test(s) && /no jump|without a gap/.test(s)) { const l = rules(s); expect(/\+ k$/.test(l[1].t)).toBe(true); const c = ev(/x < (−?\d+)/.exec(s)![1]); return val(l[0].f(c) - l[1].f(c)); }
    const v = vee(s), f = vf(v), w = cond(/for (x [<>] −?\d+)/.exec(s)![1]); return pred((o) => { const g = line(o.split(" = ")[1]); for (let x = -30; x <= 30; x += 0.5) if (w(x) && !eq(g(x), f(x))) return false; return true; });
  }
  if (L === "5.2.2") {
    if (/\$/.test(s)) { const n = [...s.matchAll(/\$?(\d+)/g)].map((m) => [m[0][0] === "$", +m[1]] as const), $ = n.filter((x) => x[0]).map((x) => x[1]), c = n.filter((x) => !x[0]).map((x) => x[1]), lim = c[0], cost = (k: number) => (k <= lim ? k * $[0] : lim * $[0] + (k - lim) * $[1]); if ($.length === 3) return pred((o) => cost(num(o)) === $[2]); const k = c[c.length - 1]; expect(k > lim).toBe(true); return val(cost(k)); }
    if (pic) { const p = quad(), m = /f\((−?\d+)\) ([+−]) f\((−?\d+)\)/.exec(s)!, [a, b] = [at(p, ev(m[1])), at(p, ev(m[3]))]; expect([a.length, b.length], s).toEqual([1, 1]); return val(a[0] + (m[2] === "−" ? -1 : 1) * b[0]); }
    const f = pw(rules(s)); if (/f\(f\(/.test(s)) { const [x] = num1(/f\(f\((−?\d+)\)\)/); return val(f(f(x))); }
    const e = /f\(x\) = (−?\d+)[?]| f\(x\) = (−?\d+) for this/.exec(s); if (e) return pred((o) => f(num(o)) === ev(e[1] ?? e[2]));
    const [x] = num1(/f\((−?\d+)\)|for x = (−?\d+)/.exec(s)?.[1] ? /f\((−?\d+)\)/ : /for x = (−?\d+)/); return val(f(x));
  }
  if (L === "5.3.1") {
    if (q.optionPics) { const f = flo(/f\(x\) = ([^.?]*)/.exec(s)![1]); return pred((o) => { const p = optPic(o); const [a, b] = pairs(o); expect(p.crv!.some((c) => c[0][0] === a[0] && c[0][1] === a[1] && c[1][0] === b[0]), o).toBe(true); expect(p.pts.some((c) => (c[0] === a[0] && c[1] === a[1])), o).toBe(/from the closed/.test(o)); for (let x = -p.x + 0.5; x < p.x; x += 0.5) { const y = at(p, x); if (y.length !== 1) { if (abs(f(x)) <= p.y && !(p.opn ?? []).some((c) => c[0] === x)) return false; } else if (y[0] !== f(x)) return false; } return true; }); }
    if (pic) { const [x] = num1(/f\((−?\d+)\)/), y = at(quad(), x); expect(y.length, s).toBe(1); return val(y[0]); }
    const r = /(?:What is|Find) (floor|ceiling)\((−?\d+\.\d)\)/.exec(s); if (r) return val(r[1] === "floor" ? Math.floor(ev(r[2])) : Math.ceil(ev(r[2])));
    const h = /(\d+) hours (\d+) minutes/.exec(s); if (h) { const [p] = num1(/\$(\d+)/); return val(p * Math.ceil(+h[1] + +h[2] / 60)); }
    const T = (o: string, v: string, ok: (x: number) => boolean) => { const w = setOf(o); expect(w[0]).toBe(v); for (let x = -30; x <= 30; x += 0.5) if (ok(x) !== ((w[3] ? x > w[1] : x >= w[1]) && (w[4] ? x < w[2] : x <= w[2]))) return false; return true; };
    if (/first hour/.test(s)) { const $ = [...s.matchAll(/\$(\d+)/g)].map((m) => +m[1]); return pred((o) => T(o, "t", (x) => x > 0 && $[0] + $[1] * (Math.ceil(x) - 1) === $[2])); }
    const m = /(−?\d+ × (?:floor|ceiling)\(x\) [+−] \d+)/.exec(s)!, v = /f\(x\) = (−?\d+)\?/.exec(s)?.[1] ?? /\d = (−?\d+)\. floor/.exec(s)![1], f = flo(m[1]); return pred((o) => T(o, "x", (x) => f(x) === ev(v)));
  }
  if (L === "5.4.1") {
    const g = /g\(x\) = ([^.,?]*?)(?=[.,?]| for sure| go\b| have\b)/.exec(s)?.[1], fg = g && /^(−?\d*)f\(x ([+−]) (\d+)\) ([+−]) (\d+)$/.exec(g);
    if (fg) { const c = fg[1] === "" ? 1 : fg[1] === "−" ? -1 : ev(fg[1]), h = -sgn(fg[2], fg[3]), k = sgn(fg[4], fg[5]), a: P = pic ? (([read(quad())].map((v) => [v.h, v.k]))[0] as P) : pairs(s)[0]; return pred((o) => { const p = pairs(o)[0]; return p[0] === a[0] + h && p[1] === c * a[1] + k; }); }
    const by = (t: string): P => { let x = 0, y = 0; for (const m of t.matchAll(/(\d+) (?:units? )?(right|left|up|down)/g)) { if (m[2] === "right") x += +m[1]; else if (m[2] === "left") x -= +m[1]; else y += (m[2] === "up" ? 1 : -1) * +m[1]; } return [x, y]; };
    if (g) { const v = vee(g, true); expect(v.a).toBe(1); return pred((o) => { const [x, y] = by(o); return x === v.h && y === v.k; }); }
    const v = vee(s), [x, y] = by(s), k = /factor (\d+)(?:\/(\d+))?/.exec(s), a = v.a * (k ? +k[1] / +(k[2] ?? 1) : 1) * (/reflected over the x-axis/.test(s) ? -1 : 1); if (k) expect(/shrunk/.test(s)).toBe(!!k[2]); expect(low(q.answer)).toBe(true);
    return pred((o) => sameV(vee(o, true), { a, h: v.h + x, k: v.k + y }));
  }
  return null;
}
