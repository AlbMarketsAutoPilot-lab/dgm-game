// The check of Algebra 1 Topic 10 (Working with Functions): every question is worked out again from its words, its table or its graph. A rule is read
// as a function; a graph is read from its curve (which kind of function goes through all its points, and where it starts or turns); domains and ranges
// are tried out number by number; moves, reflections and stretches are compared point by point; an inverse is right when it undoes the function.
// Every calculation in a correction is true. Nothing is taken from the generators.
import { expect } from "vitest";
import type { Question } from "../../src/math/course";
import type { CountPic } from "../../src/render/art-count";
import { clean as clean0, val as val0, worked } from "./check06";
import { set as set0 } from "./check08";

type F = (x: number) => number;
type P = [number, number];
type Win = Extract<CountPic, { kind: "win" }>;
type Dom = (x: number) => boolean;
/** a function read from a graph: t = root, cube root, V, parabola, exponential or line; lo and hi: where its drawn part ends (an end at the edge is no end) */
type Read = { t: string; a: number; h: number; k: number; f: F; D: Dom; full: Dom; lo: number; hi: number };
const abs = Math.abs, eq = (a: number, b: number) => abs(a - b) <= 1e-7 * Math.max(1, abs(a), abs(b)), clean = (t: string) => clean0(t).replace(/ · /g, " ∙ ");
/** |…| is the root of the square */
const val = (e: string, v: Record<string, number> = {}) => val0(e.replace(/\|([^|]+)\|/g, "(√(($1)²))"), v);
const body = (t: string) => t.replace(/^[a-zA-Z](?:⁻¹)?\([a-z]\) = /, "");
const XS = [0, 1, 2, 3, 4.5, 9, 17, 40, -1, -2, -3.5, -8, -20, -45];
/** a rule as a function; it has a value somewhere */
const fun = (t: string): F => { const e = body(t); expect(XS.concat([6.5, 7.5, 11.5, -5, -6.5, -10.5]).some((x) => Number.isFinite(val(e, { x }))), `a rule: ${t}`).toBe(true); return (x) => val(e, { x }); };
/** the same function: the same values, and no value at the same places */
const sameF = (f: F, g: F) => XS.every((x) => { const [a, b] = [f(x), g(x)]; return Number.isFinite(a) === Number.isFinite(b) && (!Number.isFinite(a) || eq(a, b)); });
const set = (t: string, v: string): Dom | undefined => { const m = new RegExp(`^${v} ≠ (−?\\d+)$`).exec(t); return m ? (x) => x !== val(m[1]) : set0(t, v); };
const pairs = (t: string): P[] => [...t.matchAll(/\((−?[\d.]+), (−?[\d.]+)\)/g)].map((m) => [val(m[1]), val(m[2])]);
const nums = (t: string) => [...t.matchAll(/−?\d+(?:\.\d+)?/g)].map((m) => val(m[0]));
const CORE: Record<string, (v: number) => number> = { root: (v) => (v < -1e-9 ? NaN : Math.sqrt(Math.max(0, v))), cube: Math.cbrt, V: abs, parabola: (v) => v * v };
const reads = new WeakMap<object, Read>();

/** the function of the curve i */
function read(p: Win, s: string, i = 0): Read {
  const c = p.crv[i], old = reads.get(c); if (old) return old; const sy = p.sy ?? 1, [x0, x1] = [c[0][0], c[c.length - 1][0]], tol = 0.004 * sy, own = ((i ? p.pt2 : p.pts) ?? []).concat(i ? [] : p.opn ?? []);
  for (const [x, y] of c) expect(x >= p.x[0] && x <= p.x[1] && y >= p.y[0] - 0.02 * sy && y <= p.y[1] + 0.02 * sy, `${s}: in the window`).toBe(true); expect((p.y[1] - p.y[0]) / sy <= 13 && p.x[1] - p.x[0] <= 13, `${s}: a small window`).toBe(true);
  const fits = (f: F) => c.every(([x, y]) => abs(f(x) - y) <= tol + 0.0005 * abs(y)), found: Omit<Read, "D" | "lo" | "hi">[] = [], all: Dom = () => true, nice = (a: number) => { const r = Math.round(a * 12) / 12; return abs(a - r) < 0.002 && r ? r : NaN; };
  const m = (c[c.length - 1][1] - c[0][1]) / (x1 - x0), line: F = (x) => c[0][1] + m * (x - x0); if (fits(line)) found.push({ t: "line", a: m, h: 0, k: line(0), f: line, full: all });
  for (const [t, g] of Object.entries(CORE)) for (let h2 = 2 * p.x[0] - 24; h2 <= 2 * p.x[1] + 24; h2++) for (const b of t === "root" ? [1, -1, 2, 0.5, -2, -0.5] : [1]) {
    const h = h2 / 2, u = c.map(([x]) => g(b * (x - h))); if (u.some((x) => !Number.isFinite(x))) continue; const lo = u.indexOf(Math.min(...u)), hi = u.indexOf(Math.max(...u)), a = nice((c[hi][1] - c[lo][1]) / (u[hi] - u[lo])); if (!a) continue;
    const k = Math.round((c[lo][1] - a * u[lo]) * 2) / 2, f: F = (x) => a * g(b * (x - h)) + k; if (fits(f)) found.push({ t, a, h, k, f, full: t === "root" ? (x) => b * (x - h) >= -1e-9 : all });
  }
  for (const g of [2, 3, 4, 5, 1 / 2, 1 / 3, 1 / 4, 1 / 5]) for (let k = p.y[0] - 6; k <= p.y[1] + 6; k++) { const [q, w] = [c[0], c[c.length - 1]], e = abs(q[1] - k) > abs(w[1] - k) ? q : w, d = own.find((o) => o[1] !== k) ?? e, A = (d[1] - k) / g ** d[0], f: F = (x) => A * g ** x + k; if (A && fits(f)) found.push({ t: "exponential", a: Math.sign(A), h: 0, k, f, full: all }); }
  expect(found.length, `${s}: a graph that can be read`).toBeGreaterThan(0); for (const o of found.slice(1)) expect([x0, (x0 + x1) / 2, x1].every((x) => abs(o.f(x) - found[0].f(x)) < 0.02 * sy), `${s}: one way to read it`).toBe(true);
  const R = found[0]; for (const [x, y] of own) { expect(eq(R.f(x), y) || (R.t === "line" && abs(R.f(x) - y) < 0.01), `${s}: the dot (${x}, ${y})`).toBe(true); expect(Number.isInteger(x) && Number.isInteger(y) && x >= p.x[0] && x <= p.x[1] && y >= p.y[0] && y <= p.y[1], `${s}: a dot on the grid`).toBe(true); }
  const edge = ([x, y]: number[]) => abs(x - p.x[0]) < 0.01 || abs(x - p.x[1]) < 0.01 || abs(y - p.y[0]) < 0.03 * sy || abs(y - p.y[1]) < 0.03 * sy, op = (x: number) => !i && (p.opn ?? []).some((o) => abs(o[0] - x) < 1e-11), end = (e: number[]) => own.some((o) => eq(o[0], e[0])), out = { ...R, lo: edge(c[0]) ? -Infinity : x0, hi: edge(c[c.length - 1]) ? Infinity : x1 } as Read;
  for (const e of [c[0], c[c.length - 1]]) if (!edge(e) && !(R.t === "root" && eq(e[0], R.h))) expect(end(e), `${s}: a dot at the end ${e}`).toBe(true);
  out.D = (x) => R.full(x) && x >= x0 - 1e-12 && x <= x1 + 1e-12 && !op(x); reads.set(c, out); return out;
}
/** the heights of f over a domain, tried out: y is a height if f takes it; ends that are left out count */
const heights = (f: F, D: Dom, pts: number[]): Dom => {
  const xs = [...new Set([...pts, ...Array.from({ length: 1601 }, (_, i) => (i - 800) / 20), ...[60, 100, 400, 1600, 5000, 2e4, 1e5, 1e6, 1e8, 1e10, 1e18].flatMap((x) => [x, -x])])].filter((x) => D(x) && Number.isFinite(f(x))).sort((a, b) => a - b), ys = xs.map(f), near = pts.flatMap((x) => (Number.isFinite(x) && !D(x) ? [x - 1e-9, x + 1e-9] : [])).filter((x) => D(x) && Number.isFinite(f(x))).map(f), lo = Math.min(...ys, ...near), hi = Math.max(...ys, ...near);
  return (y) => ys.some((v) => v === y || eq(v, y)) || (y > lo && y < hi);
};
const TR = /^(?:g\(x\) = )?(−?)(?:(\d+(?:\/\d+)?)(?: × )?)?f\((−?)(\d*)x(?:\/(\d+))?(?: ([+−]) (\d+))?\)(?: ([+−]) (\d+))?$/;
/** g(x) = c f(m x + n) + k as a change of a function */
const tr = (t: string) => { const m = TR.exec(t); expect(m, `a change of f: ${t}`).not.toBeNull(); const [, s, c, n, d, e, o, h, q, k] = m!; const C = (s ? -1 : 1) * (c ? val(c) : 1), B = ((n ? -1 : 1) * (d ? +d : 1)) / (e ? +e : 1), H = h ? (o === "+" ? 1 : -1) * +h : 0, K = k ? (q === "+" ? 1 : -1) * +k : 0; return { C, B, H, K, of: (f: F): F => (x) => C * f(B * x + H) + K, x: (u: number) => (u - H) / B + 0, y: (v: number) => C * v + K + 0 }; };
const UD = (n: string, w: string) => (/right|up/.test(w) ? 1 : -1) * +n;
/** the steps in words, done one after the other */
const steps = (t: string, f0: F): F => {
  let f = f0; for (const m of t.matchAll(/(\d+) (?:units? )?(?:to the )?(right|left|up|down)|reflect\w*[^,.]*?(x-axis|y-axis|both axes)|(stretch|shr[iu]nk)\w*([^,.]*?)(\d+(?:\/\d+)?)/gi)) {
    const g = f; if (m[1]) { const n = UD(m[1], m[2]); f = /right|left/.test(m[2]) ? (x) => g(x - n) : (x) => g(x) + n; }
    else if (m[3]) f = m[3] === "x-axis" ? (x) => -g(x) : m[3] === "y-axis" ? (x) => g(-x) : (x) => -g(-x); else { expect(/horizontal/.test(m[5]), t).toBe(false); const n = val(m[6]); expect(/stretch/i.test(m[4]) ? n > 1 : n < 1, t).toBe(true); f = (x) => n * g(x); }
  } return f;
};

export function checkT10(q0: Question, id: string): boolean | null {
  const L = id.replace("alg1-", "").replace("/us", ""), s = clean(q0.question), A = clean(q0.answer), O = [q0.answer, ...q0.wrong.map((w) => w.option)].map(clean), pic = q0.pic as CountPic | undefined;
  for (const t of [q0.right, ...q0.wrong.map((w) => w.text)].map(clean)) { worked(t.replace(/\|[^|]*\|/g, " ; ").replace(/[a-zA-Z](?:⁻¹)?\((−?[\d.]+)\)/g, " ; ").replace(/∙|x\/\d+/g, " ; ")); expect(/ 0x|\b1[a-z]\b|--|− −|\+ −|NaN|undefined|Infinity|\(\)|\d\.\d{5}|(?<![\d.])1(?:\|x|[√∛])|\b1 units|\ba (?:8|11)\b/.test(t.replace(/− \(−/g, "")), t).toBe(false); }
  for (const t of [s, ...O]) expect(/ 0x|\b1x|− −|\+ −|NaN|undefined|\d\.\d{4}|(?<![\d.])1(?:\|x|[√∛])|\b1 units/.test(t), t).toBe(false);
  if (pic) expect(s.length <= (pic.kind === "win" ? 78 : 100), `short: ${s}`).toBe(true);
  const pred = (f: (o: string) => boolean) => { expect(f(A), `the answer ${A} of: ${s}`).toBe(true); for (const o of O.slice(1)) expect(f(o), `the wrong option ${o} is right, too: ${s}`).toBe(false); return true; };
  const num = (v: number) => { expect(Number.isFinite(v), s).toBe(true); return pred((o) => { expect(/^−?\d+(\.\d+)?(\/\d+)?$/.test(o), o).toBe(true); return eq(val(o), v); }); };
  const get = (re: RegExp, t = s) => { const m = re.exec(t); expect(m, `${re} in ${t}`).not.toBeNull(); return m!; };
  const pts = (ok: (p: P) => boolean) => pred((o) => { const l = pairs(o); expect(l.length, o).toBe(1); return ok(l[0]); });
  const rule = (g: F) => pred((o) => sameF(fun(o), g));
  const win = () => { if (pic?.kind !== "win") throw new Error(`a graph: ${s}`); return pic; };
  const R = (i = 0) => read(win(), s, i);
  const table = () => { if (pic?.kind !== "rtab") throw new Error(`a table: ${s}`); const [xs, ys] = pic.rows.map((w) => w.map((c) => (c === "?" ? NaN : val(clean(String(c)))))); expect(new Set(xs).size, s).toBe(xs.length); const f: F = (x) => { expect(xs.includes(x), `${x} is in the table of ${s}`).toBe(true); return ys[xs.indexOf(x)]; }, i: F = (y) => { const l = xs.filter((_, j) => ys[j] === y); expect(l.length, `one x for ${y} in ${s}`).toBe(1); return l[0]; }; return { xs, ys, f, i }; };
  const tries = [...new Set([...O, s].flatMap(nums).flatMap((x) => [x, -x]).concat([0]).flatMap((x) => [x, x - 0.01, x + 0.01]).concat([-90000, 90000]))];
  const sets = (v: string, ok: Dom) => pred((o) => { const f = o.startsWith("Only") ? undefined : set(o, v); if (!f) { expect(set(o, v === "y" ? "x" : "y"), `a set: ${o}`).toBeDefined(); return false; } return tries.every((x) => f(x) === ok(x)); });
  /** the rules in a text by their letters */
  const RL = /([fgRCpn])\(x\) = ((?:\([^()]*\)|\|[^|]*\||[^()|,?.:])+?)(?=,|\?|:|\.(?: |$)| and | for | go(?:es)?\b| get | cross| meet| ha(?:s|ve)\b| is | in | from | moves| over| by | dollars| people| customers| students| guests| songs| exist| above| below|$)/g, rules = Object.fromEntries([...s.matchAll(RL)].reverse().map((m) => [m[1], m[2]])) as Record<string, string>, f = () => { expect(rules.f, `f in: ${s}`).toBeDefined(); return fun(rules.f); }, g = () => { expect(rules.g, `g in: ${s}`).toBeDefined(); return fun(rules.g); };
  const opic = (o: string) => { const k = Object.keys(q0.optionPics!).find((x) => clean(x) === o)!, p = q0.optionPics![k] as Win, r = read(p, `${o} in ${s}`), l = pairs(o), n = { St: "root", Mi: "cube", Co: "V", Ve: "parabola", Cl: "exponential" }[o.slice(0, 2)]; expect(r.t, `${o}: its name`).toBe(n); for (const e of l) expect(eq(r.f(e[0]), e[1]), `${o}: its name`).toBe(true); if (n === "exponential") expect(val(get(/y = (−?\d+)/, o)[1])).toBe(r.k); else expect(eq(r.h, l[0][0]) && eq(r.k, l[0][1]), o).toBe(true); return r; };
  const graphs = (ok: (r: Read) => boolean) => pred((o) => ok(opic(o)));
  /** the same graph: the same heights in the window, and the same end */
  const isG = (h: F) => graphs((r) => XS.concat([1.5, 2.5, -1.5]).every((x) => (r.full(x) ? eq(r.f(x), h(x)) : !Number.isFinite(h(x)))));
  /** the domain and range of a graph; "endless" graphs have no ends at the edge */
  const whole = (r: Read): Dom => (x) => r.full(x) && x >= r.lo - 1e-9 && x <= r.hi + 1e-9, hs = (r: Read, D: Dom) => (r.t === "exponential" && r.lo === -Infinity && r.hi === Infinity && !(pic?.kind === "win" && pic.opn) ? (y: number) => (r.a > 0 ? y > r.k : y < r.k) : heights(r.f, D, [r.h, ...(pic?.kind === "win" ? pic.opn ?? [] : []).map((o) => o[0]), ...tries]));
  const FN = (t: string): F => { const e = body(t); return (x) => val(e, { x }); };

  if (L === "10.1.1" || L === "10.2.2") {
    if (q0.optionPics) return isG(f()); if (/^Through|^Which point/.test(s)) { const h = f(); return pts(([x, y]) => eq(h(x), y)); }
    if (/goes? on/.test(s)) { const x = val(get(/f\((−?[\d,]+)\)/)[1]), r = R(); expect(x < win().x[0] || x > win().x[1], s).toBe(true); return num(r.f(x)); }
    if (pic) { const r = R(); return rule((x) => (r.full(x) ? r.f(x) : NaN)); }
    if (/^(A|The).*(square|cube) root/.test(s)) { const [p, q] = pairs(s), c = /cube/.test(s) ? "∛" : "√"; return pred((o) => { const h = fun(o), G = fun(o.replace(/^(−?)\d*[√∛]/, `$1${c}`).replace(/ [+−] \d+$/, "")); return o.includes(c) && eq(h(p[0]), p[1]) && eq(h(q[0]), q[1]) && eq(G(p[0]), 0); }); }
    const h = f(), m = /(less|greater) than (−?\d+)|(above|below) the x-axis/.exec(s); if (m) { const c = m[2] ? val(m[2]) : 0, up = m[1] === "greater" || m[3] === "above"; return sets("x", (x) => (up ? h(x) > c + 1e-7 : h(x) < c - 1e-7)); }
    const y = /line y = (−?\d+)|is f\(x\) = (−?\d+)/.exec(s); expect(y || /x-axis|zero/.test(s), s).toBeTruthy(); const c = y ? val(y[1] ?? y[2]) : 0; return pred((o) => eq(h(val(o)), c));
  }
  if (L === "10.1.2") {
    const dr = /domain (?:is |of f is )?(x [≤≥] −?\d+),? and (?:its |the )?range (?:is )?(y [≤≥] −?\d+)/.exec(s); if (dr) { const [D, W] = [set(dr[1], "x")!, set(dr[2], "y")!]; return pred((o) => { const h = fun(o), H = heights(h, (x) => Number.isFinite(h(x)), tries); return tries.every((x) => Number.isFinite(h(x)) === D(x) && H(x) === W(x)); }); }
    const h = f(), on = /for (−?\d+ ≤ x ≤ −?\d+)/.exec(s), D: Dom = (x) => Number.isFinite(h(x)) && abs(h(x)) < 1e9 && (!on || set(on[1], "x")!(x)); if (/range|values y|Which values does/.test(s)) return sets("y", heights(h, D, tries)); expect(on, s).toBeNull(); expect(/domain|For which x|Which x/.test(s), s).toBe(true); return sets("x", D);
  }
  if (L === "10.1.3" || L === "10.3.1") {
    const dr = /[Dd]omain:? (.+?)(?:\. R| and the r)ange:? (.+?)[.?]/.exec(s); if (dr) { const [D, W] = [set(dr[1], "x")!, set(dr[2], "y")!]; return graphs((r) => { const d = whole(r), h = hs(r, d); return tries.every((x) => d(x) === D(x) && h(x) === W(x)); }); }
    const r = R(), ends = /[Oo]ne end|both ends|this piece/.test(s), D = ends ? r.D : whole(r); expect(ends, s).toBe(!!win().opn); if (!ends) expect(r.lo === -Infinity || r.t === "root", s).toBe(true); const ry = /range|heights y|Which values/.test(s);
    if (/same range|has it, too/.test(s)) { const W = hs(r, D); return pred((o) => { const h = fun(o), k = Math.round(h(-60)), H = /\^\(x/.test(o) ? (y: number) => (h(0) > k ? y > k : y < k) : heights(h, (x) => Number.isFinite(h(x)), tries); expect(/\^\(−/.test(o), o).toBe(false); return tries.every((y) => H(y) === W(y)); }); }
    const t = /(g\(x\) = .+?)(?:,? and this| have\?|\?)/.exec(s); if (t) { const c = tr(t[1]), W = hs(r, D); return ry ? sets("y", (y) => W(Math.round(((y - c.K) / c.C) * 1e9) / 1e9)) : sets("x", (x) => D(c.B * x + c.H)); }
    const m = /f\(x\) ([<≤≥>]) (−?\d+)/.exec(s); if (m) { const c = val(m[2]); return sets("x", (x) => D(x) && { "≤": r.f(x) <= c + 1e-9, "≥": r.f(x) >= c - 1e-9, "<": r.f(x) < c - 1e-9, ">": r.f(x) > c + 1e-9 }[m[1]]!); }
    const n = /square root|cube root|absolute value|exponential/.exec(s); if (n) expect(r.t, s).toBe({ "square root": "root", "cube root": "cube", "absolute value": "V", exponential: "exponential" }[n[0]]); if (!ry) expect(/domain|x-values/.test(s), s).toBe(true); return ry ? sets("y", hs(r, D)) : sets("x", D);
  }
  if (L === "10.1.4") {
    const p = win(), r = R(), rate = (h: Read, a: number, b: number) => { for (const x of [a, b]) expect(h.full(x) && x >= p.x[0] && x <= p.x[1] && h.f(x) >= p.y[0] - 1e-9 && h.f(x) <= p.y[1] + 1e-9, `${s}: seen at ${x}`).toBe(true); return (h.f(b) - h.f(a)) / (b - a); };
    if (/On which part|Where does/.test(s)) { const up = /rise/.test(s), few = /least|slowly/.test(s), v = O.map((o) => { const [a, b] = nums(o); expect(b, o).toBeGreaterThan(a); return rate(r, a, b); }); for (const x of v) expect(up ? x > 0 : x < 0, s).toBe(true); const w = v.map(abs); return pred((o) => { const x = w[O.indexOf(o)]; return w.every((y) => y === x || (few ? y > x + 0.02 : y < x - 0.02)); }); }
    if (/dot to dot/.test(s)) { const l = p.pts!; expect(l.length).toBe(2); return num(rate(r, Math.min(l[0][0], l[1][0]), Math.max(l[0][0], l[1][0]))); }
    const st = /(?:week|day|month|hour|minute) (\d+) to (\d+)\?$/.exec(s); if (st) { const v = rate(r, +st[1], +st[2]); expect(/loss/.test(s) ? v < 0 : v > 0, s).toBe(true); return num(abs(v)); }
    const to = /[xF]rom x = (−?\d+) to which x|Start at x = (−?\d+)\. Up/.exec(s); if (to) { const a = val(to[1] ?? to[2]), c = val(get(/is (?:the average rate(?: of change)? )?(−?\d+(?:\/\d+)?)\?$/)[1]); return pred((o) => { const b = val(o); return b > a && r.full(b) && eq((r.f(b) - r.f(a)) / (b - a), c); }); }
    const [a, b] = [...s.matchAll(/x = (−?\d+)/g)].map((m) => val(m[1])), v = rate(r, a, b); expect(b, s).toBeGreaterThan(a); if (/minus g|faster than g/.test(s)) { expect(p.n).toEqual(["f", "g"]); return num(v - rate(R(1), a, b)); }
    if (/^Estimate|^About/.test(s)) { const l = O.map((o) => { expect(o.startsWith("About ")).toBe(true); return val(o.slice(6)); }); expect(abs(l[0] - v) <= 0.0501, `${s}: ${v}`).toBe(true); for (const x of l.slice(1)) expect(abs(x - v), `${s}: ${x}`).toBeGreaterThan(0.25); return true; } return num(v);
  }
  if (L === "10.2.1") {
    const e = /(?:Work out |What is the value of |same as |out of |Simplify |What is )(.*[√∛].*?)(?: without a calculator)?[.?]/.exec(s); if (e && !/ = /.test(e[1])) {
      const V = [{ x: 2, y: 3, z: 3 }, { x: 1.7, y: 0.6, z: 0.6 }, { x: 5, y: 2, z: 2 }], same = (a: string, b: string) => V.every((v) => { const [x, y] = [val(a, v), val(b, v)]; expect(Number.isFinite(x) && Number.isFinite(y), `${a} and ${b}`).toBe(true); return eq(x, y); });
      const m = /∛\(?(\d+)/.exec(A); if (m) for (let i = 2; i ** 3 <= +m[1]; i++) expect(+m[1] % i ** 3, `${A}: the greatest cube is out`).not.toBe(0); return pred((o) => same(o, e[1]));
    }
    const q = /(?:Solve|makes) (.+?) = (−?[\d,]+)(?:\.| true)/.exec(s); if (!q) return null; return pred((o) => eq(val(q[1], { x: val(o) }), val(q[2])));
  }
  if (L === "10.4.1" || L === "10.5.1" || L === "10.5.2" || L === "10.5.3") {
    if (pic?.kind === "rtab") { const c = tr(get(/(g\(x\) = .+?)(?:\?|\. Use)/)[1]), x = val(get(/g\((−?\d+)\)/)[1]); return num(c.of(table().f)(x)); }
    if (pic) { const [a, b] = [R(), R(1)], n = win().n; expect(n && n[0] === "f" && n[1] === "g", s).toBe(true); const h: F = (x) => (a.full(x) ? a.f(x) : NaN), k: F = (x) => (b.full(x) ? b.f(x) : NaN); return pred((o) => sameF(tr(o).of(h), k)); }
    const dr = /domain (?:of f is )?(−?\d+) ≤ x ≤ (−?\d+),? (?:and the|its) range (?:is )?(−?\d+) ≤ y ≤ (−?\d+)/.exec(s); if (dr) { const [a, b, c, d] = dr.slice(1).map((x) => val(x)), t = tr(get(/(g\(x\) = .+?)[?.]/)[1]), dom = /What is the domain/.test(s), l = (dom ? [t.x(a), t.x(b)] : [t.y(c), t.y(d)]).sort((x, y) => x - y); return sets(dom ? "x" : "y", (x) => x >= l[0] - 1e-9 && x <= l[1] + 1e-9); }
    if (/^\(.*on the graph of f|goes through/.test(s)) { const [[x, y]] = pairs(s), t = tr(get(/(g\(x\) = .+?)(?: go)?\?$/)[1]); return pts((p) => eq(p[0], t.x(x)) && eq(p[1], t.y(y))); }
    if (/for every x|stays the same/.test(s)) { const odd = /= −f\(x\)|both axes/.test(s); return pred((o) => { const h = fun(o); return sameF((x) => h(-x), odd ? (x) => -h(x) : h); }); }
    if (/Which move|How does the graph/.test(s)) { const a = f(), b = g(); return pred((o) => sameF(steps(o, a), b)); }
    if (/What happens|How do you get the graph of g/.test(s)) { const t = tr(get(/(g\(x\) = .+?)(?:\?| from)/)[1].replace(/h\(/, "f(")); expect(t.H || t.K, s).toBeFalsy(); return pred((o) => { const m = get(/^(Vertical|Horizontal) (stretch|shrink) by the factor (\d+(?:\/\d+)?)$/, o), n = val(m[3]); expect(m[2] === "stretch" ? n > 1 : n < 1, o).toBe(true); return m[1] === "Vertical" ? eq(t.C, n) && t.B === 1 : eq(1 / t.B, n) && t.C === 1; }); }
    if (/What is the factor|By which factor/.test(s)) { const a = f(), b = g(); return num(b(4) / a(4)); }
    const pt = [...s.matchAll(/([fg])\((−?\d+)\) = (−?\d+)/g)]; if (pt.length === 4) { const F0 = Object.fromEntries(pt.filter((m) => m[1] === "f").map((m) => [val(m[2]), val(m[3])])); return pred((o) => { const t = tr(o); expect(t.B === 1 && !t.H, o).toBe(true); return pt.filter((m) => m[1] === "g").every((m) => eq(t.y(F0[val(m[2])]), val(m[3]))); }); }
    if (/How do you change|Which steps/.test(s)) { const m = get(/graph of ([√∛|]x\|?) /), a = fun(m[1]), b = f(); return pred((o) => sameF(steps(o, a), b)); }
    if (q0.optionPics) { const m = /graph of ([√∛|]x\|?) is/.exec(s); return isG(steps(s, m ? fun(m[1]) : f())); }
    if (rules.f) return rule(steps(s, f()));
    if (/graph of f /.test(s)) return pred((o) => [(x: number) => x ** 3 - 2 * x + 5, (x: number) => 2 ** x + x].every((h) => sameF(tr(o).of(h), steps(s, h)))); return null;
  }
  if (L === "10.6.1" || L === "10.6.2") {
    if (rules.R) return rule((x) => fun(rules.R)(x) - fun(rules.C)(x));
    if (rules.p) { const h: F = (x) => fun(rules.p)(x) * fun(rules.n)(x), m = /after (\d+) price cuts\?/.exec(s); return m ? num(h(+m[1])) : (expect(/Which rule gives the income/.test(s), s).toBe(true), rule(h)); }
    const sd = [...s.matchAll(/[fg] ([+−]) [fg]\)?(?:\((−?\d+)\))?(?: = | has the value )(−?\d+)(?![\dx²])/g)]; if (sd.length === 2) { const [p, m] = [sd.find((x) => x[1] === "+")!, sd.find((x) => x[1] === "−")!].map((x) => val(x[3])); return num(/is f\(−?\d+\)\?/.test(s) ? (p + m) / 2 : (p - m) / 2); }
    if (/zeros of f ∙ g/.test(s) || /\(f ∙ g\)\(x\) = 0\?/.test(s)) { const a = f(), b = g(), z = Array.from({ length: 401 }, (_, i) => (i - 200) / 2).filter((x) => eq(a(x) * b(x), 0)); return pred((o) => { const l = nums(o); return l.length === z.length && l.every((x, i) => x === z[i]); }); }
    const op = (a: F, b: F, o: string): F => (x) => (o === "+" ? a(x) + b(x) : o === "−" ? a(x) - b(x) : a(x) * b(x)), U = /\(([fg]) ([+−∙]) ([fg])\)\(x\) = (.+?)(?:,|\.| and f\(x\)|\?)/.exec(s);
    if (U && /What is g\(x\)|Find g\(x\)/.test(s)) { const w = fun(U[4]), a = f(); expect(U[1]).toBe("f"); return pred((o) => sameF(op(a, fun(o), U[2]), w)); }
    const [a, b]: F[] = pic ? [R().f, R(1).f] : [f(), g()]; if (pic) expect(win().n).toEqual(["f", "g"]); const k: Record<string, F> = { f: a, g: b }; if (U) { const c = val(U[4]); return pred((o) => eq(op(k[U[1]], k[U[3]], U[2])(val(o)), c)); }
    const m = get(/\(([fg]) ([+−∙]) ([fg])\)\((x|−?\d+)\)/), h = op(k[m[1]], k[m[3]], m[2]); if (m[4] === "x") { expect(O.every((o) => !/\)\(|∙/.test(o))).toBe(true); return rule(h); } const x = val(m[4]); if (pic) for (const i of [0, 1]) expect(((i ? win().pt2 : win().pts) ?? []).some((e) => e[0] === x), `${s}: a dot at ${x}`).toBe(true); return num(h(x));
  }
  if (L === "10.7.1") {
    const T = table(); if (/"\?"/.test(s)) { const ok = T.ys.filter((y) => !Number.isNaN(y)); expect(ok.length, s).toBe(T.ys.length - 1); expect(new Set(ok).size, s).toBe(ok.length); const bad = /no inverse|impossible/.test(s); return pred((o) => ok.includes(val(o)) === bad); }
    if (/graph of f⁻¹/.test(s)) return pts(([x, y]) => T.xs.includes(y) && T.f(y) === x);
    if (/^f\(x\): /.test(s)) { const n = val(get(/f⁻¹\((\d+)\)/)[1]), t = T.i(n); return pred((o) => { const l = nums(o); expect(l.length, o).toBe(2); return !/more|In game|reads/.test(o) && l[0] === t && l[1] === n; }); }
    const G = /g\(x\) = ((?:−?\d*)f\(x\)(?: [+−] \d+)?)/.exec(s); if (G) { const c = tr(G[1]), y = val((/g⁻¹\((−?\d+)\)/.exec(s) ?? get(/is g\(x\) = (−?\d+)/))[1]); return num(T.i((y - c.K) / c.C)); }
    const eqn = /f⁻¹\(x\) = (−?\d+)/.exec(s); if (eqn) return num(T.f(val(eqn[1])));
    const ex = get(/((?:f⁻¹|f)\(.+\)(?: [+−] f\(−?\d+\))?)[.?]$/)[1], ev = (e: string): number => { const m = /(f⁻¹|f)\((−?\d+(?: [+−] \d+)?)\)/.exec(e); if (!m) return val(e); const x = val(m[2]), y = m[1] === "f" ? T.f(x) : T.i(x), t = e.slice(0, m.index); return ev(`${t}${/[+−] $/.test(t) && y < 0 ? `(−${-y})` : String(y).replace("-", "−")}${e.slice(m.index + m[0].length)}`); }; return num(ev(ex));
  }
  if (L === "10.7.2") {
    const b0 = /f\(x\) = (−?\d*)x \+ b/.exec(s); if (b0) { const m = get(/f⁻¹\((−?\d+)\) = (−?\d+)/), c = val(b0[1] === "" ? "1" : b0[1] === "−" ? "−1" : b0[1]); return num(val(m[1]) - c * val(m[2])); }
    const h = f(); if (/same value|meet/.test(s)) return pred((o) => eq(h(val(o)), val(o))); const n = /f⁻¹\((−?\d+)\)/.exec(s); if (n) return pred((o) => eq(h(val(o)), val(n[1])));
    expect(/f⁻¹\(x\)|inverse function|Which rule gives/.test(s), s).toBe(true); return pred((o) => { const i = fun(o); return [0, 1, 2.5, -3, 40].every((x) => eq(h(i(x)), x)); });
  }
  if (L === "10.7.3") {
    if (q0.optionPics) { const h = FN(rules.f), on = /for (x [≥≤] −?\d+)/.exec(s), D = on ? set(on[1], "x")! : () => true; return graphs((r) => { let n = 0; const ok = XS.concat([1.5, 2.5, -1.5, -5]).every((x) => { if (!D(x)) return true; n++; const y = h(x); return r.full(y) && eq(r.f(y), x); }); if (ok) expect(n).toBeGreaterThan(2); return ok; }); }
    const p = win(), r = R(), c = p.crv[0], [x0, x1] = [c[0][0], c[c.length - 1][0]], at = (y: number) => { const l = (p.pts ?? []).filter((e) => e[1] === y); expect(l.length, `${s}: a dot with the height ${y}`).toBe(1); expect(r.t === "V" || r.t === "parabola" ? x0 >= r.h || x1 <= r.h : true, `${s}: one-to-one`).toBe(true); return l[0][0]; };
    if (/dots?\. What is|dot to dot/.test(s)) { expect([x0, x1].every((x) => (p.pts ?? []).some((e) => e[0] === x)), s).toBe(true); const D: Dom = (x) => x >= x0 && x <= x1; return /range of f⁻¹/.test(s) ? sets("y", D) : sets("x", heights(r.f, D, [x0, x1, r.h])); }
    if (/inverse function|smaller domain/.test(s)) return pred((o) => { const D = set(o, "x")!; expect(D, o).toBeDefined(); const ys = Array.from({ length: 401 }, (_, i) => (i - 200) / 10).filter((x) => D(x) && r.full(x)).map((x) => r.f(x)); return ys.slice(2).every((y, i) => (y - ys[i + 1]) * (ys[i + 1] - ys[i]) > 0); });
    if (/graph of f⁻¹/.test(s)) return pts(([x, y]) => r.full(y) && eq(r.f(y), x)); const e = /f⁻¹\(x\) = (−?\d+)/.exec(s); if (e) return num(r.f(val(e[1])));
    const m = get(/f⁻¹\((−?\d+)\)(?: ([+−]) f⁻¹\((−?\d+)\))?/), v = at(val(m[1])); return num(m[2] ? (m[2] === "+" ? v + at(val(m[3])) : v - at(val(m[3]))) : v);
  }
  return null;
}
