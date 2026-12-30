// The check of Algebra 1 Topic 8 (Quadratic Functions): every question is worked out again from its words, its table or its graph. A rule is read as
// a function and its a, b and c come from three of its values; a parabola in a picture is read from its curve; a domain or range is tried out number
// by number (is there an x in the domain with this value?); a move is made with the vertex; data are compared with every rule by the squares of the
// residuals. Every calculation in a correction is true. Nothing is taken from the generators.
import { expect } from "vitest";
import type { Question } from "../../src/math/course";
import type { CountPic } from "../../src/render/art-count";
import { clean, same, val, worked } from "./check06";

type F = (x: number) => number;
type P = [number, number];
type Win = Extract<CountPic, { kind: "win" }>;
type Q2 = { a: number; b: number; c: number; h: number; k: number };
type Dom = (x: number) => boolean;
const abs = Math.abs, eq = (a: number, b: number) => abs(a - b) <= 1e-7 * Math.max(1, abs(a), abs(b)), N1 = "−?[\\d.]+(?:,\\d{3})*";
const pairs = (t: string): P[] => [...t.matchAll(/\((−?[\d.]+), (−?[\d.]+)\)/g)].map((m) => [val(m[1]), val(m[2])]);
const body = (t: string) => t.replace(/^[a-zA-Z]\([a-z]\) = |^y = /, "");
const fun = (t: string, v = "x"): F => { const e = body(t); expect(Number.isFinite(val(e, { [v]: 1.3 })), `a rule: ${t}`).toBe(true); return (x) => val(e, { [v]: x }); };
const quad = (f: F): Q2 => { const c = f(0), a = (f(1) + f(-1)) / 2 - c, b = (f(1) - f(-1)) / 2; for (const x of [2, 5.5, -7]) expect(eq(f(x), a * x * x + b * x + c), "quadratic").toBe(true); expect(abs(a) > 1e-9, "quadratic").toBe(true); const h = -b / (2 * a); return { a, b, c, h: h + 0, k: c - a * h * h }; };
/** numbers for x or y that satisfy a text such as "−4 ≤ y < 5" or "x < 1 or x > 3" */
export const set = (t: string, v: string): Dom | undefined => {
  if (t === "All real numbers" || t === "all real numbers") return () => true; const l = t.split(" or ").map((e): Dom | undefined => {
    let m = new RegExp(`^(${N1}) ([<≤]) ${v} ([<≤]) (${N1})$`).exec(e); if (m) { const [a, b] = [val(m[1]), val(m[4])], [p, q] = [m[2] === "≤", m[3] === "≤"]; expect(a < b, t).toBe(true); return (x) => (p ? x >= a : x > a) && (q ? x <= b : x < b); }
    m = new RegExp(`^${v} ([<≤>≥=]) (${N1})$`).exec(e); if (!m) return undefined; const n = val(m[2]); return { "<": (x: number) => x < n, "≤": (x: number) => x <= n, ">": (x: number) => x > n, "≥": (x: number) => x >= n, "=": (x: number) => x === n }[m[1]]!;
  }); return l.some((x) => !x) ? undefined : (x) => l.some((f) => f!(x));
};
const nums = (t: string) => [...t.matchAll(/−?\d+(?:\.\d+)?/g)].map((m) => val(m[0]));
const xpair = (t: string) => { const l = [...t.matchAll(/x = (−?\d+)/g)].map((m) => val(m[1])); expect(l.length > 0, t).toBe(true); return l; };
const dif = (l: number[]) => l.slice(1).map((x, i) => x - l[i]), quo = (l: number[]) => l.slice(1).map((x, i) => x / l[i]), all = (l: number[]) => l.every((x) => eq(x, l[0]));
/** 0 linear, 1 quadratic, 2 exponential, 3 none; steps of x count, too */
const kind = (xs: number[], ys: number[]) => { const dx = dif(xs), dy = dif(ys), even = all(dx); if (all(dy.map((d, i) => d / dx[i]))) return 0; expect(even, "equal steps").toBe(true); if (ys.length > 3 && all(dif(dy))) return 1; return ys.every((y) => y) && all(quo(ys)) ? 2 : 3; };
const sse = (f: F, p: P[]) => p.reduce((s, [x, y]) => s + (y - f(x)) ** 2, 0);
const KD = ["Linear", "Quadratic", "Exponential", "None of these three"], UPW = (n: string, w: string) => (/right|up/.test(w) ? 1 : -1) * +n;

export function checkT8(q0: Question, id: string): boolean | null {
  const L = id.replace("alg1-", "").replace("/us", ""), s = clean(q0.question), A = clean(q0.answer), O = [q0.answer, ...q0.wrong.map((w) => w.option)].map(clean), pic = q0.pic as CountPic | undefined;
  for (const t of [q0.right, ...q0.wrong.map((w) => w.text)].map(clean)) { worked(t.replace(/\d*a = |a × /g, " ; ")); expect(/ 0x|\b1[a-z]\b|--|− −|\+ −|NaN|undefined|Infinity|\(\)|\d\.\d{5}/.test(t.replace(/− \(−/g, "")), t).toBe(false); }
  for (const t of [s, ...O]) expect(/ 0x|\b1x|− −|\+ −|NaN|undefined|\d\.\d{4}/.test(t), t).toBe(false);
  if (pic) expect(s.length <= (pic.kind === "win" ? 78 : 100), `short: ${s}`).toBe(true);
  const pred = (f: (o: string) => boolean) => { expect(f(A), `the answer ${A} of: ${s}`).toBe(true); for (const o of O.slice(1)) expect(f(o), `the wrong option ${o} is right, too: ${s}`).toBe(false); return true; };
  const num = (v: number) => { expect(Number.isFinite(v), s).toBe(true); return pred((o) => { expect(/^−?\d+(\.\d+)?$/.test(o), o).toBe(true); return eq(val(o), v); }); };
  const get = (re: RegExp) => { const m = re.exec(s); expect(m, `${re} in ${s}`).not.toBeNull(); return m!; };
  const pts = (p: P) => pred((o) => { const l = pairs(o); expect(l.length, o).toBe(1); return eq(l[0][0], p[0]) && eq(l[0][1], p[1]); });
  const rule = (g: F, v = "x") => pred((o) => { const f = fun(o, v); return [0, 1, 2.5, -3, 4].every((x) => eq(f(x), g(x))); });
  const vtx = (Q: Q2): F => (x) => Q.a * (x - Q.h) ** 2 + Q.k, mk = (a: number, h: number, k: number): Q2 => ({ a, h, k, b: -2 * a * h, c: a * h * h + k });
  const win = () => { if (pic?.kind !== "win") throw new Error(`a graph: ${s}`); return pic; };
  /** the parabola of a curve; its dots lie on it, and it goes as far as the window or its ends */
  const curve = (p: Win, i = 0): Q2 => {
    const c = p.crv[i], [u, v, w] = [c[0], c[Math.floor(c.length / 2)], c[c.length - 1]], a0 = ((w[1] - u[1]) / (w[0] - u[0]) - (v[1] - u[1]) / (v[0] - u[0])) / (w[0] - v[0]), a = Math.round(a0 * 4) / 4, b0 = (w[1] - u[1]) / (w[0] - u[0]) - a * (w[0] + u[0]), h = Math.round(-b0 / (2 * a)), k = Math.round(u[1] - a * (u[0] - h) ** 2), Q = mk(a, h + 0, k + 0), f = vtx(Q);
    expect(abs(a0 - a) < 0.03, `${s}: a = ${a0}`).toBe(true); for (const [x, y] of c) { expect(abs(f(x) - y) < 0.012 * Math.max(1, abs(y)), `${s}: the curve at ${x}`).toBe(true); expect(x >= p.x[0] && x <= p.x[1] && y >= p.y[0] - 0.02 && y <= p.y[1] + 0.02, `${s}: in the window`).toBe(true); }
    for (const [x, y] of [...((i ? p.pt2 : p.pts) ?? []), ...(i ? [] : (p.opn ?? []))]) { expect(eq(f(x), y) && Number.isInteger(x) && Number.isInteger(y), `${s}: a dot`).toBe(true); expect(x >= p.x[0] && x <= p.x[1] && y >= p.y[0] && y <= p.y[1], `${s}: a dot in the window`).toBe(true); } expect(p.y[1] - p.y[0] <= 13 && p.x[1] - p.x[0] <= 11, `${s}: a small window`).toBe(true); return Q;
  };
  const whole = (p: Win, i = 0) => { const c = p.crv[i]; for (const e of [c[0], c[c.length - 1]]) expect(abs(e[0] - p.x[0]) < 0.01 || abs(e[0] - p.x[1]) < 0.01 || abs(e[1] - p.y[0]) < 0.03 || abs(e[1] - p.y[1]) < 0.03, `${s}: goes to the edge`).toBe(true); };
  const G = () => { const p = win(), Q = curve(p); whole(p); return Q; };
  /** the ends of a piece */
  const piece = () => { const p = win(), Q = curve(p), c = p.crv[0], [x0, x1] = [c[0][0], c[c.length - 1][0]], op = (x: number) => (p.opn ?? []).some((o) => o[0] === x), cl = (x: number) => (p.pts ?? []).some((o) => o[0] === x); for (const x of [x0, x1]) expect(op(x) !== cl(x), `${s}: an end`).toBe(true); return { Q, D: ((x) => (x > x0 || (x === x0 && !op(x0))) && (x < x1 || (x === x1 && !op(x1)))) as Dom }; };
  const tries = (() => { const l = O.flatMap(nums); return [...new Set([...l, ...l.map((x) => -x), 0].flatMap((x) => [x, x - 0.01, x + 0.01]).concat([-90000, 90000]))]; })();
  const sets = (v: string, ok: Dom) => pred((o) => { const f = set(o, v); if (!f) { expect(set(o, v === "y" ? "x" : "y"), `a set: ${o}`).toBeDefined(); return false; } return tries.every((x) => f(x) === ok(x)); });
  const has = (Q: Q2, D: Dom): Dom => (y) => { const t = (y - Q.k) / Q.a; if (t < -1e-12) return false; const r = Math.sqrt(Math.max(0, t)), n = (x: number) => Math.round(x * 1e7) / 1e7; return D(n(Q.h - r)) || D(n(Q.h + r)); };
  const ALL: Dom = () => true;
  const table = () => { if (pic?.kind !== "rtab") throw new Error(`a table: ${s}`); return pic.rows.map((w) => w.map((c) => (c === "?" ? NaN : val(clean(String(c)))))); };
  const graphs = (ok: (Q: Q2) => boolean) => pred((o) => { const k = Object.keys(q0.optionPics!).find((x) => clean(x) === o)!, p = q0.optionPics![k] as Win, Q = curve(p), [v, w] = pairs(o); whole(p); expect(eq(Q.h, v[0]) && eq(Q.k, v[1]) && eq(vtx(Q)(w[0]), w[1]), `${o}: its name`).toBe(true); return ok(Q); });
  const RF = /([fg]\(x\) = (?:(?! and | go| has| is | cross| meet|, |[?.](?: |$)).)+)/, rf = (t = s) => { const m = RF.exec(t); expect(m, `a rule in ${t}`).not.toBeNull(); return quad(fun(m![1])); }, is = (Q: Q2, R: Q2) => eq(Q.a, R.a) && eq(Q.h, R.h) && eq(Q.k, R.k);
  const moves = (t: string): P => { const m = /(\d+) (?:units? )?(right|left) and (\d+) (?:units? )?(up|down)/.exec(t); expect(m, t).not.toBeNull(); return [UPW(m![1], m![2]), UPW(m![3], m![4])]; };
  /** g(x) = c f(x − h) + k from its text */
  const tr = (t: string) => { const m = /^(?:g\(x\) = )?(−?[\d.]*)f\((−?)x(?: ([+−]) (\d+))?\)(?: ([+−]) (\d+))?$/.exec(t); expect(m, `a move: ${t}`).not.toBeNull(); const n = m![1]; return { c: n === "" ? 1 : n === "−" ? -1 : val(n), m: m![2] ? -1 : 1, h: m![3] ? (m![3] === "+" ? -1 : 1) * +m![4] : 0, k: m![5] ? (m![5] === "+" ? 1 : -1) * +m![6] : 0 }; };

  if (L === "8.1.1") {
    const Q = G(), f = vtx(Q); if (/vertex/.test(s)) return pts([Q.h, Q.k]); if (/axis of symmetry|fold/.test(s)) return pred((o) => o === `x = ${Q.h}`.replace("-", "−"));
    if (/(least|greatest) value/.test(s)) { expect(/least/.test(s)).toBe(Q.a > 0); return num(Q.k); }
    if (/zeros|is f\(x\) = 0\?/.test(s)) return pred((o) => { const l = xpair(o); return l.length === 2 && l.every((x) => eq(f(x), 0)); });
    if (/increase|decrease|rise|fall/.test(s)) { const up = /increase|rise/.test(s); return sets("x", (x) => (up ? Q.a > 0 : Q.a < 0) ? x > Q.h : x < Q.h); }
    if (/second x|other x/.test(s)) { const x = val((/f\((−?\d+)\) = /.exec(s) ?? /for x = (−?\d+)/.exec(s))![1]), v = val((/^f\(−?\d+\) = (−?\d+)/.exec(s) ?? /f\(x\) is (−?\d+)/.exec(s))![1]); expect(eq(f(x), v), s).toBe(true); return pred((o) => val(o) !== x && eq(f(val(o)), v)); }
    if (/than 0|x-axis/.test(s)) { const pos = /greater|above/.test(s), p = win(); expect(p.pts!.filter((e) => !e[1]).length).toBe(2); return sets("x", (x) => (pos ? f(x) > 1e-9 : f(x) < -1e-9)); } return null;
  }
  if (L === "8.1.2") {
    if (q0.optionPics) { const t = get(/range (?:is )?(y [≤≥] −?\d+)/)[1], R = set(t, "y")!; return graphs((Q) => { const h = has(Q, ALL); return nums(t).concat(-50, 50).flatMap((y) => [y, y - 0.01, y + 0.01]).every((y) => h(y) === R(y)); }); }
    if (/f\(x\) = c/.test(s)) { const Q = G(), n = /two solutions/.test(s) ? 2 : 0; return sets("c", (y) => { const t = (y - Q.k) / Q.a; return (t > 1e-9 ? 2 : t < -1e-9 ? 0 : 1) === n; }); }
    if (/without end|no ends/.test(s)) return sets("y", has(G(), ALL)); const { Q, D } = piece(); return /domain/.test(s) ? sets("x", D) : sets("y", has(Q, D));
  }
  if (L === "8.2.1") {
    if (/^(?:The point|f\(x\) = x² is changed)/.test(s)) { const [x, y] = pairs(s)[0], Q = quad(fun(get(/(g\(x\) = .+?)[.?]/)[1])); expect(eq(x * x, y)).toBe(true); return pts([x + Q.h, Q.a * y + Q.k]); }
    if (/factor of the stretch|which factor/.test(s)) { const [h, k] = moves(s), [x, y] = pairs(s)[0]; return num((y - k) / (x - h) ** 2); }
    if (pic) { const p = win(), f = curve(p), g = curve(p, 1); whole(p); whole(p, 1); expect(is(f, mk(1, 0, 0)) && p.n!.join("") === "fg", s).toBe(true); return rule(vtx(g)); }
    if (/^(?:The graph of f\(x\) = x² moves|Move the parabola)/.test(s)) { const [h, k] = moves(s); return rule(vtx(mk(1, h, k))); }
    if (/vertically/.test(s)) { const n = +get(/factor (\d+(?:\.\d+)?)/)[1], u = get(/moved (\d+) units? (up|down)/), S = /shrunk/.test(s); expect(S).toBe(n < 1); return rule(vtx(mk((/reflected over the x-axis/.test(s) ? -1 : 1) * n, 0, UPW(u[1], u[2])))); }
    const Q = rf(s.replace(/ (?:is reflected|over)/, ".  ")), m = get(/(\d+) units? (up|down|right|left)/), d = UPW(m[1], m[2]), v = /up|down/.test(m[2]); return rule(vtx(/over the y-axis/.test(s) ? mk(Q.a, -Q.h + (v ? 0 : d), Q.k + (v ? d : 0)) : mk(-Q.a, Q.h + (v ? 0 : d), -Q.k + (v ? d : 0))));
  }
  if (L === "8.2.2") {
    if (pic) return rule(vtx(G())); const Q = rf(); if (q0.optionPics) return graphs((R) => is(R, Q));
    if (/opens?\b|direction/.test(s)) return pred((o) => { const [v] = pairs(o); return eq(v[0], Q.h) && eq(v[1], Q.k) && /opens up/.test(o) === Q.a > 0; });
    if (/mirror|same height/.test(s)) { const [x, y] = pairs(s)[0]; expect(eq(vtx(Q)(x), y)).toBe(true); return pred((o) => { const [v] = pairs(o); return v[0] !== x && eq(v[1], y) && eq(vtx(Q)(v[0]), y); }); }
    if (/y-axis/.test(s)) return num(Q.c); if (/x-axis/.test(s)) return pred((o) => { const l = xpair(o); return l.length === 2 && l[0] !== l[1] && l.every((x) => eq(vtx(Q)(x), 0)); }); return null;
  }
  if (L === "8.2.3") {
    if (pic) { const p = win(), Q = G(); expect(p.pts!.length === 2 && p.pts!.some((e) => e[0] === Q.h), s).toBe(true); return rule(vtx(Q)); }
    if (/What is a\?/.test(s)) { const m = get(/f\(x\) = a\(x ([+−]) (\d+)\)² ([+−]) (\d+)/), h = (m[1] === "+" ? -1 : 1) * +m[2], k = (m[3] === "+" ? 1 : -1) * +m[4], g = /f\((−?\d+)\) = (−?\d+)/.exec(s), [x, y] = g ? [val(g[1]), val(g[2])] : pairs(s)[0]; return num((y - k) / (x - h) ** 2); }
    const l = pairs(s), g = /f\((−?\d+)\) = (−?\d+)/.exec(s), [v, p] = [l[0], g ? ([val(g[1]), val(g[2])] as P) : l[1]], Q = mk((p[1] - v[1]) / (p[0] - v[0]) ** 2, v[0], v[1]), t = /What is f\((−?\d+)\)/.exec(s); if (t) return num(vtx(Q)(val(t[1]))); return rule(vtx(Q));
  }
  if (L === "8.2.4") {
    if (pic) { const p = win(), f = curve(p), g = curve(p, 1); whole(p); whole(p, 1); return pred((o) => { const t = tr(o); return is(mk(t.c * f.a, f.h + t.h, t.c * f.k + t.k), g); }); }
    if (/ and g\(x\) = | become the graph of g\(x\) = (?!.*f\()/.test(s) && /f\(x\) = /.test(s)) { const F1 = quad(fun(get(/(f\(x\) = .+?)(?: and g| move to)/)[1])), g = quad(fun(get(/(g\(x\) = .+?)[.?]/)[1])); return pred((o) => { const [h, k] = moves(o); return eq(F1.a, g.a) && eq(F1.h + h, g.h) && eq(F1.k + k, g.k); }); }
    const t = tr(get(/(g\(x\) = [^,.]*?(?:\d\.\d)?\d*f\([^)]*\)(?: [+−] \d+)?)/)[1]);
    if (/point/.test(s)) { const [x, y] = pairs(s)[0]; return pts([x - t.h, (y - t.k) / t.c]); }
    if (/steps/.test(s)) return pred((o) => { const m = /^(\d+) (right|left), reflect over the ([xy])-axis, (stretch|shrink) by ([\d.]+), (\d+) (up|down)$/.exec(o)!; expect(m, o).not.toBeNull(); expect((m[4] === "stretch") === +m[5] > 1, o).toBe(true); return m[3] === "x" && eq(-m[5], t.c) && UPW(m[1], m[2]) === t.h && UPW(m[6], m[7]) === t.k && t.m === 1; });
    if (/description|become the graph/.test(s) && /Reflection/.test(A)) return pred((o) => { const m = /^Reflection over the ([xy])-axis, vertical (stretch|shrink) by ([\d.]+)$/.exec(o)!; expect(m, o).not.toBeNull(); expect((m[2] === "stretch") === +m[3] > 1, o).toBe(true); return m[1] === "x" ? eq(-m[3], t.c) && t.m === 1 : eq(+m[3], t.c) && t.m === -1; });
    return pred((o) => { const [h, k] = moves(o); return t.c === 1 && t.m === 1 && h === t.h && k === t.k; });
  }
  if (L === "8.3.1") {
    if (pic) { for (const o of O) expect(o, "standard form").not.toMatch(/\(/); return rule(vtx(G())); }
    if (/\+ bx/.test(s)) { const m = get(/f\(x\) = (−?\d*)x² \+ bx/), a = m[1] === "" ? 1 : m[1] === "−" ? -1 : val(m[1]); return num(-2 * a * val(get(/x = (−?\d+)/)[1])); }
    const Q = rf(); if (q0.optionPics) return graphs((R) => is(R, Q)); if (/axis of symmetry/.test(s)) return pred((o) => eq(val(/^x = (−?\d+)$/.exec(o)![1]), Q.h));
    if (/mirror|same height/.test(s)) { const [x, y] = pairs(s)[0]; expect(eq(vtx(Q)(x), y)).toBe(true); return pred((o) => { const [v] = pairs(o); return v[0] !== x && eq(v[1], y) && eq(vtx(Q)(v[0]), y); }); } return pts([Q.h, Q.k]);
  }
  if (L === "8.3.2") {
    if (/minimum|value|maximum/.test(s) && /^f\(x\)/.test(A)) { const up = /least|lowest/.test(s), l = O.map((o) => quad(fun(o))); for (const Q of l) expect(Q.a > 0, s).toBe(up); const k = l.map((Q) => Q.k), b = up ? Math.min(...k) : Math.max(...k); return pred((o) => eq(quad(fun(o)).k, b)); }
    const Q = rf(s.replace(/ (?:true|turn|increase|decrease|rise|fall)\b/, " . ")), f = vtx(Q); if (/true/.test(s)) return pred((o) => { const m = /^It has a (minimum|maximum) of (−?\d+)$/.exec(o)!; return (m[1] === "minimum") === Q.a > 0 && eq(val(m[2]), Q.k); });
    if (/y-axis|y-intercept/.test(s)) return num(Q.c); if (/zeros|x-axis/.test(s)) return pred((o) => { const l = xpair(o); return l.length === 2 && l[0] !== l[1] && l.every((x) => eq(f(x), 0)); });
    if (/vertex|turn\?/.test(s)) return pts([Q.h, Q.k]); const up = /increase|rise/.test(s); return sets("x", (x) => (up ? Q.a > 0 : Q.a < 0) ? x > Q.h : x < Q.h);
  }
  if (L === "8.3.3") {
    if (/\+ c /.test(s)) { const m = get(/f\(x\) = (.+?) \+ c /), Q = quad(fun(m[1])), k = val(get(/y ([≤≥]) (−?\d+)/)[2]); expect(get(/y ([≤≥])/)[1] === "≥").toBe(Q.a > 0); return num(k - Q.k); }
    if (/^f\(x\)/.test(A)) { const t = get(/y [≤≥] −?\d+/)[0], R = set(t, "y")!, y0 = nums(t)[0]; return pred((o) => { const h = has(quad(fun(o)), ALL); return [y0, y0 - 0.01, y0 + 0.01, -9999, 9999].every((y) => h(y) === R(y)); }); }
    const D = /(−?\d+ [<≤] x [<≤] −?\d+)/.exec(s), Q = quad(fun(get(/(f\(x\) = .+?)(?:\?| is | take| have)/)[1]));
    if (/domain and/.test(s)) return pred((o) => { const m = /^Domain: (.+), range: (.+)$/.exec(o)!, d = set(m[1], "x"), g = set(m[2], "y"), h = has(Q, ALL); return !!d && !!g && [-99999, 0, -1, 99999].every(d) && tries.every((y) => g(y) === h(y)); });
    return sets("y", has(Q, D ? set(D[1], "x")! : ALL));
  }
  if (L === "8.4.1") {
    const U = id.endsWith("/us") ? "feet" : "meters", G1 = id.endsWith("/us") ? 16 : 5;
    if (/four ways|All four/.test(s)) { for (const o of O) { expect(same(o.slice(7), A.slice(7)), o).toBe(true); expect(eq(quad(fun(o, "t")).a, -G1)).toBe(true); } const re = /greatest height/.test(s) ? /^h\(t\) = −\d+\(t [−+] \d+\)² \+ \d+$/ : /when it lands|time/.test(s) ? /^h\(t\) = −\d+\(t − \d+\)\(t \+ \d+\)$/ : /^h\(t\) = −\d+t² \+ \d+t \+ \d+$/; expect(O.filter((o) => re.test(o)).length).toBe(1); return pred((o) => re.test(o)); }
    const m = /What does (.+) tell\?$/.exec(s), e = m?.[1];
    if (/h\(t\)/.test(s)) {
      const Q = quad(fun(get(/(h\(t\) = .+?)(?: is|, in)/)[1], "t")), n = val(e!), f = vtx(Q); expect(eq(Q.a, -G1) && Q.h > 0 && s.includes(U), s).toBe(true); const end = Q.h + Math.sqrt(-Q.k / Q.a);
      return pred((o) => { const v = nums(o)[0]; expect(v, o).toBe(n); if (/^It starts at a height/.test(o)) return eq(f(0), v); if (/^Its greatest height/.test(o)) return eq(Q.k, v); if (/^It lands|in the air for/.test(o)) return eq(end, v); if (/^It is highest|^It rises for/.test(o)) return eq(Q.h, v); if (/^Its speed at the start/.test(o)) return eq(Q.b, v); expect(o).toMatch(/^It (rises|falls) \d+ \w+ each second$/); return false; });
    }
    if (/profit/.test(s)) { const Q = quad(fun(get(/(P\(x\) = .+?)(?:\.| dollars)/)[1])), n = val(e!); return pred((o) => { expect(val(/\$(\d+)/.exec(o)![1]) === n || /price of \$0/.test(o), o).toBe(true); if (/^The greatest profit/.test(o)) return eq(Q.k, n); if (/greatest at a price/.test(o)) return eq(Q.h, n); if (/at a price of \$0/.test(o)) return eq(Q.c, n); if (/profit is 0/.test(o)) return eq(vtx(Q)(n), 0); return false; }); }
    if (/for each \$1/i.test(s)) { const x = get(/What is (.+?)\?$/)[1], [n, p, d] = [+get(/sells (\d+)/)[1], +get(/at \$(\d+) each/)[1], +get(/it sells (\d+) (?:fewer|more)/)[1]], up = /\$1 more/.test(s), sold: F = (t) => n + (up ? -d : d) * t, price: F = (t) => p + (up ? t : -t), f = fun(x), g = fun(get(/takes in (.+?) dollars/)[1]); expect([1, 2.5].every((t) => eq(g(t), sold(t) * price(t))), s).toBe(true); return pred((o) => { const h: F = /^The new price/.test(o) ? price : /^The number/.test(o) ? sold : /^The money/.test(o) ? g : (t) => d * t; return [1, 2.5].every((t) => eq(f(t), h(t))); }); }
    const [, w, n] = get(/is (\d+) by (\d+) (?:meters|feet)/).map(Number), f = fun(e!), big: F = (x) => (w + 2 * x) * (n + 2 * x); expect(s.includes(U)).toBe(true);
    return pred((o) => { const h: F = /^The length/.test(o) ? (x) => n + 2 * x : /^The distance/.test(o) ? (x) => 2 * (w + n + 4 * x) : / with the /.test(o) ? big : /(path|flowers|walkway) alone/.test(o) ? (x) => big(x) - w * n : () => w * n; return [1, 2.5].every((x) => eq(f(x), h(x))); });
  }
  if (L === "8.5.1") {
    const [xs, ys] = table(), v = (pic as { heads: string[] }).heads[0]; if (/What is f\((\d+)\)/.test(s)) { const k = kind(xs, ys), X = +get(/f\((\d+)\)/)[1], n = X - xs[4]; expect(k < 3).toBe(true); let l = [...ys]; for (let i = 0; i < n; i++) { const e = l.length; l = [...l, k === 0 ? 2 * l[e - 1] - l[e - 2] : k === 1 ? 3 * l[e - 1] - 3 * l[e - 2] + l[e - 3] : (l[e - 1] * l[e - 1]) / l[e - 2]]; } return num(l[l.length - 1]); }
    return pred((o) => { const f = fun(o, v); return xs.every((x, i) => eq(f(x), ys[i])); });
  }
  if (L === "8.5.2") {
    if (/greatest value at|put in x/.test(s)) { const x = +get(/x = (\d+)/)[1], l = O.map((o) => fun(o)(x)); return pred((o) => eq(fun(o)(x), Math.max(...l))); }
    if (/very large|without end/.test(s)) { const lg = (o: string): number => { const m = /^(?:(\d+) × )?([\d.]+)\^\(x\)$/.exec(o); return m ? Math.log(+(m[1] ?? 1)) + 1e5 * Math.log(+m[2]) : Math.log(fun(o)(1e5)); }, l = O.map(lg); return pred((o) => lg(o) === Math.max(...l)); }
    if (/greater is the average rate|average rate of change of g/.test(s)) { const [f, g] = [fun(get(/(f\(x\) = .+?) and/)[1]), fun(get(/(g\(x\) = .+?)(?:\.| from)/)[1])], [, p, q] = get(/x = (\d+) to x = (\d+)/).map(Number); return num((g(q) - g(p) - f(q) + f(p)) / (q - p)); }
    if (/average rate/.test(s)) { if (pic) { const p = win(), Q = G(), l = [...p.pts!].sort((a, b) => a[0] - b[0]), m = /x = (−?\d+) to x = (−?\d+)/.exec(s); expect(l.length).toBe(2); if (m) expect([val(m[1]), val(m[2])]).toEqual([l[0][0], l[1][0]]); return num((vtx(Q)(l[1][0]) - vtx(Q)(l[0][0])) / (l[1][0] - l[0][0])); } const f = fun(get(/(f\(x\) = .+?)(?: from|\?)/)[1]), [, p, q] = (/x = (\d+) to x = (\d+)/.exec(s) ?? get(/from (\d+) to (\d+)/)).map(Number); return num((f(q) - f(p)) / (q - p)); }
    if (/replaced by|in the place of/.test(s)) { const n = +get(/(\d+)x/)[1], f = fun(get(/value of (.+?)(?:\?| change)/)[1]); return pred((o) => { const m = /(\d+)$/.exec(o)!, k = +m[1], g = (y: number) => (/multiplied/.test(o) ? y * k : /power/.test(o) ? y ** k : y + k); return [1, 1.5, 0.4].every((x) => eq(f(n * x), g(f(x)))); }); }
    const m = /is (\S+) always greater than (.+?)\?/.exec(s), t = m ? [m[2], m[1]] : get(/has (.+?) points in a game and \w+ has (.+?)\. From/).slice(1), [f, g] = [fun(t[0]), fun(t[1])]; let x = 30; while (x > 0 && g(x) > f(x)) x--; return num(x + 1);
  }
  if (L === "8.5.3") {
    if (/^Four|^Which values/.test(s)) { const k = ["linear", "quadratic", "exponential"].findIndex((w) => s.includes(w)); return pred((o) => kind([0, 1, 2, 3, 4], o.split(", ").map(Number)) === k); }
    const [xs, ys] = table(); if (/missing/.test(s)) { const i = ys.findIndex((y) => Number.isNaN(y)), k = /quadratic/.test(s) ? 1 : 2; return pred((o) => { const l = [...ys]; l[i] = val(o); return kind(xs, l) === k; }); }
    if (/ax²/.test(s)) { const h = xs[1] - xs[0], d = dif(dif(ys)); expect(all(d) && all(dif(xs))).toBe(true); return num(d[0] / (2 * h * h)); }
    const k = kind(xs, ys); if (/shows|see/.test(s)) { expect(s.includes(KD[k].toLowerCase())).toBe(true); return pred((o) => { const m = /^The (differences|second differences|quotients) are all (−?\d+)$/.exec(o)!, l = m[1] === "differences" ? dif(ys) : m[1] === "quotients" ? quo(ys) : dif(dif(ys)); return l.every((x) => eq(x, val(m[2]))); }); }
    return pred((o) => o === KD[k]);
  }
  if (L === "8.5.4") {
    if (/tell\?$/.test(s)) { const m = get(/y = (\d+) × ([\d.]+)\^\(x\)/), n = get(/What does ([\d.]+) tell/)[1]; expect(n).toBe(m[2]); return pred((o) => { const e = /^It (grows|falls) by ([\d.]+)(%?) each/.exec(o)!; return !!e[3] && eq(1 + ((e[1] === "grows" ? 1 : -1) * +e[2]) / 100, +n); }); }
    if (/sum of the squares|Add the squares/.test(s)) return num(sse(fun(get(/(y = .+?\^\(x\))/)[1]), pairs(s)));
    if (/residual/.test(s)) { const f = fun(get(/(y = .+?\^\(x\))/)[1]), p = pairs(s)[0] ?? [+get(/For x = (\d+)/)[1], +get(/measured value is (\d+)/)[1]]; return num(p[1] - f(p[0])); }
    if (/predict/.test(s)) return num(fun(get(/(y = .+?\^\(x\))/)[1])(+get(/for x = (\d+)\?/)[1]));
    const p: P[] = pic?.kind === "win" ? pic.pts! : (([a, b]) => a.map((x, i): P => [x, b[i]]))(table()), e = O.map((o) => sse(fun(o), p)); expect(e.slice(1).every((x) => x > 4 * e[0]), `${s}: ${O.join("; ")}: ${e.join(", ")}`).toBe(true); return pred((o) => sse(fun(o), p) === Math.min(...e));
  }
  return null;
}
