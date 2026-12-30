// The check of Algebra 1 Topic 9 (Solving Quadratic Equations): every question is worked out again from its words, its table or its graph. An
// equation is read as left side minus right side, its polynomial comes from five of its values, and its real roots are found and compared with
// the set of numbers of every option ("−2 and 5", "3 ± √5", "Only 4", "No real solution"). Expressions with roots are compared with
// several values of their letters, and the right one must be in simplest form; a rule is a function; a condition for k or c is tried out number by
// number; a parabola and a line are read from their curves. Every calculation in a correction is true. Nothing is taken from the generators.
import { expect } from "vitest";
import type { Question } from "../../src/math/course";
import type { CountPic } from "../../src/render/art-count";
import { clean, same, val, worked } from "./check06";

type F = (x: number) => number;
type P = [number, number];
type Win = Extract<CountPic, { kind: "win" }>;
const abs = Math.abs, eq = (a: number, b: number) => abs(a - b) <= 1e-6 * Math.max(1, abs(a), abs(b)), isI = (x: number) => abs(x - Math.round(x)) < 1e-7;
const fun = (t: string, v = "x"): F => { const e = t.replace(/^[a-zA-Z]\([a-z]\) = |^y = /, ""); expect(Number.isFinite(val(e, { [v]: 1.3 })), `an expression: ${t}`).toBe(true); return (x) => val(e, { [v]: x }); };
/** coefficients, x⁰ first, of a polynomial up to x⁴ */
const poly = (f: F): number[] => {
  const xs = [-2, -1, 0, 1, 2], A = xs.map((x) => [...xs.map((_, i) => x ** i), f(x)]);
  for (let i = 0; i < 5; i++) { const p = A.slice(i).reduce((b, w) => (abs(w[i]) > abs(b[i]) ? w : b)), j = A.indexOf(p); [A[i], A[j]] = [A[j], A[i]]; for (let k = 0; k < 5; k++) if (k !== i) { const q = A[k][i] / A[i][i]; A[k] = A[k].map((x, c) => x - q * A[i][c]); } }
  const c = A.map((w, i) => w[5] / w[i]).map((x) => (abs(x) < 1e-7 ? 0 : x)); for (const x of [3.5, -4.2]) expect(eq(c.reduce((s, a, i) => s + a * x ** i, 0), f(x)), "a polynomial").toBe(true); while (c.length && !c[c.length - 1]) c.pop(); return c;
};
/** the different real roots; those of degree 3 and 4 are divided out from whole and simple numbers */
const roots = (c0: number[]): number[] => {
  let c = [...c0]; const out: number[] = []; expect(c.length > 1, "an equation with x").toBe(true);
  while (c.length > 3) { let z: number | undefined; for (let d = 1; d <= 7 && z === undefined; d++) for (let n = -40 * d; n <= 40 * d; n++) if (abs(c.reduce((s, a, i) => s + a * (n / d) ** i, 0)) < 1e-6) { z = n / d; break; } expect(z, "a root of degree 3 or 4").toBeDefined(); out.push(z!); const q = Array(c.length - 1).fill(0) as number[]; q[c.length - 2] = c[c.length - 1]; for (let i = c.length - 3; i >= 0; i--) q[i] = c[i + 1] + z! * q[i + 1]; c = q; }
  if (c.length === 2) out.push(-c[0] / c[1]); else { const [C, B, A] = c, D = B * B - 4 * A * C, D0 = abs(D) < 1e-7 ? 0 : D; if (D0 >= 0) out.push((-B - Math.sqrt(D0)) / (2 * A), (-B + Math.sqrt(D0)) / (2 * A)); }
  return out.map((x) => (abs(x) < 1e-9 ? 0 : x)).sort((a, b) => a - b).filter((x, i, l) => !i || !eq(x, l[i - 1]));
};
const equ = (e: string, v = "x"): F => { const s = e.split(" = "); expect(s.length, `one = in ${e}`).toBe(2); const [a, b] = [fun(s[0], v), fun(s[1], v)]; return (x) => a(x) - b(x); };
const solve = (e: string, v = "x") => roots(poly(equ(e, v)));
/** the numbers of an option; every one has its simplest form */
const nums = (t: string): number[] => {
  if (t === "No real solution") return []; const l = t.replace(/^Only /, "").split(/, | and /).flatMap((x) => (x.includes("±") ? (x.startsWith("±") ? [val(x.slice(1)), -val(x.slice(1))] : [val(x.replace("±", "+")), val(x.replace("±", "−"))]) : [val(x)]));
  expect(l.every(Number.isFinite), `solutions: ${t}`).toBe(true); return l.sort((a, b) => a - b);
};
const sameL = (a: number[], b: number[]) => a.length === b.length && a.every((x, i) => eq(x, b[i]));
const free = (n: number) => { for (let i = 2; i * i <= n; i++) if (n % (i * i) === 0) return false; return n > 1; }, gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a);
/** no square factor under a root, no even or higher power there, no root below a line, fractions in lowest terms */
const simple = (t: string) => {
  for (const m of t.matchAll(/√(?:\(([^()]*)\)|(\d+)|([a-z]))/g)) { const u = m[1] ?? m[2] ?? m[3], n = /^\d+/.exec(u); if (n) expect(free(+n[0]), `simplest form: ${t}`).toBe(true); expect(/[²³⁴-⁹]|\//.test(u), `simplest form: ${t}`).toBe(false); }
  expect(/\/\(?[^)]*√/.test(t), `no root below: ${t}`).toBe(false); for (const m of t.matchAll(/(?<![\d√)])(\d+)\/(\d+)/g)) expect(gcd(+m[1], +m[2]), `lowest terms: ${t}`).toBe(1);
  const s = /^\((−?\d+) ± (\d*)√\d+\)\/(\d+)$/.exec(t); if (s) expect(gcd(gcd(abs(val(s[1])), +(s[2] || 1)), +s[3]), `lowest terms: ${t}`).toBe(1); const q = /^±?(\d+)√\d+\/(\d+)$/.exec(t); if (q) expect(gcd(+q[1], +q[2]), t).toBe(1);
};
const pairs = (t: string): P[] => [...t.matchAll(/\((−?\d+), (−?\d+)\)/g)].map((m) => [val(m[1]), val(m[2])]);
/** numbers for k (or c) that fit "k < 9", "−6 < k < 6", "k < −6 or k > 6", "k = 9" */
const cond = (t: string, v: string) => {
  const l = t.split(" or ").map((e): ((x: number) => boolean) => { let m = new RegExp(`^(−?\\d+) < ${v} < (−?\\d+)$`).exec(e); if (m) { const [a, b] = [val(m[1]), val(m[2])]; expect(a < b, t).toBe(true); return (x) => x > a && x < b; } m = new RegExp(`^${v} ([<>=]) (−?\\d+)$`).exec(e); expect(m, `a condition: ${e}`).not.toBeNull(); const n = val(m![2]); return m![1] === "<" ? (x) => x < n : m![1] === ">" ? (x) => x > n : (x) => x === n; });
  return (x: number) => l.some((f) => f(x));
};
const NS = ["No solution", "One solution", "Two solutions", "Infinitely many solutions"], E = "((?:−|\\d|x|\\()[^?:]*? = (?:[^?,.: ]|(?<= )[+−×]| (?=[+−×\\d(x]))+)";

export function checkT9(q0: Question, id: string): boolean | null {
  const L = id.replace("alg1-", "").replace("/us", ""), US = id.endsWith("/us"), s = clean(q0.question), A = clean(q0.answer), O = [q0.answer, ...q0.wrong.map((w) => w.option)].map(clean), pic = q0.pic as CountPic | undefined;
  for (const t of [q0.right, ...q0.wrong.map((w) => w.text)].map(clean)) { worked(t.replace(/b² − 4ac = /g, " ; ").replace(/ [−+] [k\d]*k?c? = /g, (m) => (/[a-z]/.test(m) ? " ; " : m)).replace(/a = /g, " ; ")); expect(/ 0x|(?<![\d,.])1[a-z]\b|--|− −|\+ −|NaN|undefined|Infinity|\(\)|\d\.\d{4}|(?<!\d)[01]√/.test(t), t).toBe(false); }
  expect(O.every((o) => o.trim()) && new Set(O).size === 4, `four options: ${O.join(" | ")}`).toBe(true);
  for (const t of [s, ...O]) expect(/ 0x|\b1x|(?<!\d)1[a-z²]|− −|\+ −|± −|NaN|undefined|\d\.\d{3}|(?<!\d)[01]√|√1(?!\d)/.test(t), t).toBe(false);
  if (pic) expect(s.length <= (pic.kind === "win" ? 70 : 96), `short: ${s}`).toBe(true);
  const pred = (f: (o: string) => boolean) => { expect(f(A), `the answer ${A} of: ${s}`).toBe(true); for (const o of O.slice(1)) expect(f(o), `the wrong option ${o} is right, too: ${s}`).toBe(false); return true; };
  const num = (v: number) => { expect(Number.isFinite(v), s).toBe(true); return pred((o) => { expect(/^−?\d+(\.\d+)?$/.test(o), o).toBe(true); return eq(val(o), v); }); };
  const get = (re: RegExp, t = s) => { const m = re.exec(t); expect(m, `${re} in ${t}`).not.toBeNull(); return m!; };
  const sols = (r: number[]) => { simple(A); return pred((o) => sameL(nums(o), r)); };
  const eqn = (t = s) => get(new RegExp(E), t.replace(/hich x is /, "hich number: "))[1].replace(/ (?:by|with|for|and|have|has)$/, "");
  const table = () => { if (pic?.kind !== "rtab") throw new Error(`a table: ${s}`); return pic.rows.map((w) => w.map((c) => val(clean(String(c))))); };
  /** the rule of the table stands in the question, and the table follows it */
  const ruled = () => { const f = fun(get(/ y = (.+?)(?:\. |$)/)[1]), [xs, ys] = table(); xs.forEach((x, i) => expect(eq(f(x), ys[i]), `${s}: the table at ${x}`).toBe(true)); return { f, xs, ys }; };
  const expr = (t: string, simp = true) => { if (simp) simple(A); return pred((o) => same(o, t)); };
  const rule = (g: F) => pred((o) => { const f = fun(o); return [0, 1, 2.5, -3, 4].every((x) => eq(f(x), g(x))); });
  const count = (n: number) => pred((o) => o === NS[n]);
  const twoP = (l: P[]) => pred((o) => { const p = pairs(o); expect(p.length, o).toBe(2); return l.length === 2 && l.every((a) => p.some((b) => a[0] === b[0] && a[1] === b[1])); });

  if (L === "9.1.1") {
    if (/zero of this|one solution of f/.test(s)) { const [xs, ys] = table(), p = val(get(/solution of f\(x\) = 0 is (−?\d+)|^(−?\d+) is one/).slice(1).find(Boolean)!), a = (ys[2] - 2 * ys[1] + ys[0]) / 2; expect(ys[xs.indexOf(p)]).toBe(0); const b = (ys[1] - ys[0]) / (xs[1] - xs[0]) - a * (xs[0] + xs[1]), f: F = (x) => a * x * x + b * x + ys[0] - a * xs[0] ** 2 - b * xs[0]; xs.forEach((x, i) => expect(eq(f(x), ys[i])).toBe(true)); return pred((o) => val(o) !== p && eq(f(val(o)), 0)); }
    let r: number[], xs: number[]; if (/table to solve|Look at the table/.test(s)) { const T = table(), h = (pic as { heads: string[] }).heads.map(clean), e = eqn(); expect(e).toBe(`${h[1]} = ${h[2]}`); xs = T[0]; xs.forEach((x, i) => { expect(eq(fun(h[1])(x), T[1][i]) && eq(fun(h[2])(x), T[2][i]), s).toBe(true); }); r = solve(e); }
    else { const t = ruled(); xs = t.xs; const m = /is it (−?\d+)\?$/.exec(s); r = m ? roots(poly((x) => t.f(x) - val(m[1]))) : solve(get(/(?:[sS]olve) (.+?)[.?]$/)[1]); }
    expect(r.every((x) => xs.includes(x)), `${s}: in the table`).toBe(true); return sols(r);
  }
  if (L === "9.1.2") {
    const near = (r: number, v: number) => expect(eq(Math.round(r * 10) / 10, v) && abs(abs(r * 10 - Math.round(r * 10)) - 0.5) > 0.03, `${s}: ${r} to a tenth`).toBe(true), ten = (r: number) => { near(r, val(A)); return num(Math.round(r * 10) / 10); };
    if (/axis/.test(s)) { const [xs, ys] = table(), h = val(get(/x = (−?\d+)\./)[1]), a = ((ys[2] - ys[1]) / (xs[2] - xs[1]) - (ys[1] - ys[0]) / (xs[1] - xs[0])) / (xs[2] - xs[0]), k = ys[0] - a * (xs[0] - h) ** 2; xs.forEach((x, i) => expect(abs(a * (x - h) ** 2 + k - ys[i]) < 1e-6).toBe(true)); const d = Math.sqrt(-k / a); expect(h + d > xs[0] && h + d < xs[3], s).toBe(true); return ten(h - d); }
    if (/Between/.test(s)) { const { f, xs } = ruled(), m = /equal to (\d+)\?$/.exec(s), r = m ? roots(poly((x) => f(x) - +m[1])) : solve(get(/solution of (.+?)\?$/)[1]); expect(r.filter((x) => x > xs[0] && x < xs[xs.length - 1]).length).toBe(1); return pred((o) => { const [a, b] = nums(o); expect(eq(b - a, /tenths/.test(s) ? 0.1 : 1) && xs.some((x) => eq(x, a)) && xs.some((x) => eq(x, b)), o).toBe(true); return r.some((x) => x > a && x < b); }); }
    if (pic) { const { f, xs } = ruled(), r = roots(poly(f)).filter((x) => x > xs[0] - 0.05 && x < xs[4] + 0.05); expect(r.length).toBe(1); expect(eq(xs.reduce((a, b) => (abs(f(b)) < abs(f(a)) ? b : a)), val(A))).toBe(true); return ten(r[0]); }
    const r = /thousand/.test(s) ? roots(poly((x) => fun(get(/has (x².+?) thousand/)[1])(x) - +get(/(\d+) thousand \w+(?:\?|, to)/)[1])) : solve(get(/solution of (.+?)(?:\?|,)/)[1]); return ten(r[r.length - 1]);
  }
  if (L === "9.2.1") return sols(solve(eqn()));
  if (L === "9.2.2") {
    if (/What must be true|What follows/.test(s)) { const m = get(/\(([a-z]) ([+−]) (\d+)\)\(([a-z]) ([+−]) (\d+)\) = 0/), a = (m[2] === "−" ? 1 : -1) * +m[3], b = (m[5] === "−" ? 1 : -1) * +m[6]; return pred((o) => { const w = get(/^([a-z]) = (−?\d+) (or|and) ([a-z]) = (−?\d+)$/, o); expect(w[1] === m[1] && w[4] === m[4]).toBe(true); return w[3] === "or" && val(w[2]) === a && val(w[5]) === b; }); }
    if (/first factor is not|is not −?\d/.test(s)) { const m = get(/\([a-z] [+−] \d+\)\(([a-z]) ([+−]) (\d+)\) = 0/); expect(s).toMatch(new RegExp(`(What|number) is ${m[1]}\\?$`)); return num((m[2] === "−" ? 1 : -1) * +m[3]); }
    if (/wrong|mistake/.test(s)) { const m = get(/(\(x [+−] \d+\)\(x [+−] \d+\)) = (\d+)/); expect(+m[2] > 1).toBe(true); return pred((o) => o === "One side must be 0 first"); }
    if (/different/.test(s)) return num(solve(get(/((?:\d|x|\()[^ ]*(?: [+−] \d+[^ ]*)* = 0)/)[1]).length); return sols(solve(eqn()));
  }
  if (L === "9.2.3") {
    if (pic) { const p = pic as Win, c = p.crv[0], f = fit(c); expect(p.pts!.every(([x, y]) => eq(f(x), y))).toBe(true); return rule(f); }
    const z = nums(get(/[zZ]eros ((?:(?!, |\. |\?| and f| and goes).)+)/, s.replace(" meets the x-axis at ", " zeros "))[1]), g = /f\((−?\d+)\) = (−?\d+)/.exec(s), pt = g ? [val(g[1]), val(g[2])] : pairs(s)[0], ext = /(least|greatest) value(?: is)? (−?\d+)/.exec(s);
    return pred((o) => { const f = fun(o), c = poly(f); if (c.length !== 3 || !sameL(roots(c), z)) return false; if (pt) return eq(f(pt[0]), pt[1]); if (ext) return eq(f((z[0] + z[1]) / 2), val(ext[2])) && c[2] > 0 === (ext[1] === "least"); return true; });
  }
  if (L === "9.3.1" || L === "9.3.2") {
    const N = /√\(n([a-z][²³⁴-⁹]*)\)/.exec(s); if (N) { const t = get(/equal to (.+?)(?:\. What| for positive)/)[1]; return pred((o) => same(`√(${o}${N[1]})`, t)); }
    if (L === "9.3.1") expect(/for positive/.test(s)).toBe(true); return expr(get(/^(?:Simplify|Multiply|What is|Which expression is equal to) (.+?)(?:,? for positive [a-z](?: and [a-z])?)?(?: in simplest form)?(?:, for positive.*|\. What.*|, simplified\?|\.|\?)$/)[1].replace(" in simplest form", ""));
  }
  if (L === "9.3.3") {
    if (/Which of these|Compare/.test(s)) { const l = O.map((o) => val(o)); O.forEach(simple); return pred((o) => val(o) === (/greatest/.test(s) ? Math.max(...l) : Math.min(...l))); }
    if (/number/.test(s)) return num(val(get(/(\d+√\d+)/)[1]) ** 2); return expr(get(/^(?:Simplify|What is|Write|Which expression is equal to) (.+?)(?: in simplest form\?| without a root.*|, with no root.*|\.|\?)$/)[1]);
  }
  if (L === "9.4.1") {
    if (/%/.test(A)) { const m = get(/\$(\d+)(?: grows| to|\. It loses)/), l = [...s.matchAll(/\$(\d+)/g)].map((x) => +x[1]); expect(l.length === 2 && m).toBeTruthy(); const up = l[1] > l[0]; expect(/grows/.test(s)).toBe(up); return pred((o) => eq(l[0] * (1 + ((up ? 1 : -1) * val(o.replace("%", ""))) / 100) ** 2, l[1])); }
    if (/what do you know about c|which c/i.test(s)) { const m = get(/(−?\d*x²) \+ c = (−?\d+)/), f = fun(m[1]), a = f(1), d = val(m[2]), n = /two real/.test(s) ? 2 : 0, ok = (c: number) => { const v = (d - c) / a; return (v > 0 ? 2 : v < 0 ? 0 : 1) === n; }; return pred((o) => { const g = cond(o, "c"); return tries(O).every((x) => g(x) === ok(x)); }); }
    return sols(solve(eqn()));
  }
  if (L === "9.5.1") {
    if (/What are b and k|Find b and k/.test(s)) { const m = get(/x² \+ bx ([+−]) (\d+) = \(x ([+−]) (\d+)\)²/), h = (m[3] === "+" ? 1 : -1) * +m[4], c = (m[1] === "+" ? 1 : -1) * +m[2]; return pred((o) => { const w = get(/^b = (−?\d+), k = (−?\d+)$/, o); return val(w[1]) === 2 * h && val(w[2]) === c - h * h; }); }
    if (/k\?|number k/.test(s)) { const t = get(/\(x [+−] \d+\)²/)[0], u = get(/(x² [+−][^=(]*?)(?: = |\?)/)[1]; return num(fun(u)(2) - fun(t)(2)); }
    for (const o of O) expect(o, "vertex form").toMatch(/^[−\d]*\(x [+−] \d+(\/\d+)?\)²(?: [+−] \d+(\/\d+)?)?$/); return rule(fun(get(/f\(x\) = (.+?)(?: in vertex form|\?)/)[1]));
  }
  if (L === "9.5.2") {
    if (/Where\?|which line/.test(s)) { const [q, ...l] = s.split("\n"), r = solve(eqn(q)), ok = l.map((t) => { const e = t.replace(/^Line \d: /, ""); return e.includes("±") ? nums(e.replace("x = ", "")) : solve(e); }); expect(l.length).toBe(4); const i = ok.findIndex((x) => !sameL(x, r)); return pred((o) => o === `Line ${i + 1}`); }
    if (/^\(x/.test(A)) { const r = solve(eqn()); expect(r.length).toBe(2); for (const o of O) expect(o).toMatch(/^\(x [+−] \d+\)² = −?\d+$/); return pred((o) => sameL(solve(o), r)); } return sols(solve(eqn()));
  }
  if (L === "9.5.3") {
    if (pic) { const c = (pic as Extract<CountPic, { kind: "atiles" }>).sets![0], n = (c[2] + c[3]) / 2; expect(c[0] === 1 && !c[1] && !c[5] && isI(n)).toBe(true); return num(n * n - c[4]); }
    if (/both sides/.test(s)) { const c = poly(fun(get(/(x² [+−] \d+x) = /)[1])); return num((c[1] / 2) ** 2); }
    if (/values of b|numbers can b/.test(s)) { const c = val(get(/bx \+ (\d+(?:\/\d+)?)/)[1]); return pred((o) => sameL(nums(o), [-2 * Math.sqrt(c), 2 * Math.sqrt(c)])); }
    const t = /(\d*)([a-z])² ([+−]) (\(\d+\/\d+\)|\d*)\2/.exec(s)!, a = +(t[1] || 1), b = t[4] ? val(t[4]) : 1, c = (b * b) / (4 * a), e = /²(?: [+−] \d*x) ([+−]) (\d+) (?:to make|is not)/.exec(s), v = c - (e ? (e[1] === "+" ? 1 : -1) * +e[2] : 0); return pred((o) => eq(val(o), v));
  }
  if (L === "9.6.1") {
    if (/What are a, b and c|numbers a, b/.test(s)) { const c = poly(equ(get(/(?:Bring|formula for) (.+?)(?: to the form|\?)/)[1])); return pred((o) => { const m = get(/^a = (−?\d+), b = (−?\d+), c = (−?\d+)$/, o), g = [3, 2, 1].map((i) => val(m[i])), k = g[2] / c[2]; return g.every((x, i) => eq(x, k * c[i])); }); }
    const r = solve(eqn()); if (/nearest tenth/.test(s)) { for (const x of r) expect(abs(abs(x * 10 - Math.round(x * 10)) - 0.5) > 0.03, s).toBe(true); return pred((o) => sameL(nums(o), r.map((x) => Math.round(x * 10) / 10))); } expect(r.length > 0, s).toBe(true); return sols(r);
  }
  if (L === "9.6.2") {
    const D = (e: string, v = 0) => { const [l, r] = e.split(" = "), f: F = (x) => val(l, { x, k: v }) - val(r, { x, k: v }), c = poly(f); expect(c.length).toBe(3); return c[1] * c[1] - 4 * c[2] * c[0]; };
    if (q0.optionPics) { const up = /a is positive|positive a/.test(s), t = /discriminant (?:is )?0/.test(s) ? 0 : /discriminant is negative|negative discriminant/.test(s) ? -1 : 1; return pred((o) => { const k = Object.keys(q0.optionPics!).find((x) => clean(x) === o)!, c = poly(fit((q0.optionPics![k] as Win).crv[0])), d = c[1] ** 2 - 4 * c[2] * c[0]; return c[2] > 0 === up && (abs(d) < 1e-6 ? 0 : Math.sign(d)) === t; }); }
    if (/^(?:What is the discriminant|Work out)/.test(s)) return num(D(get(/of (.+?)[?.]$/)[1]));
    if (/which kind|tell about/.test(s)) { const d = D(eqn()), k = d < 0 ? 3 : d === 0 ? 2 : isI(Math.sqrt(d)) ? 0 : 1; return pred((o) => o === ["Two rational solutions", "Two irrational solutions", "One real solution", "No real solution"][k]); }
    const e = get(/((?:−|\d|x)[^=]*k[^=]* = 0)/)[1], n = /exactly one/.test(s) ? 1 : /two real/.test(s) ? 2 : 0, ok = (k: number) => { const d = D(e, k); return (abs(d) < 1e-6 ? 1 : d > 0 ? 2 : 0) === n; };
    if (n === 1) { const l = O.flatMap(nums).concat(O.flatMap(nums).map((x) => -x)), g = [...new Set(l)].filter(ok).sort((a, b) => a - b); return pred((o) => sameL(nums(o), g)); } return pred((o) => { const g = cond(o, "k"); return tries(O).every((k) => g(k) === ok(k)); });
  }
  if (L === "9.6.3") {
    const G = US ? 16 : 5, whole = (v: number) => { expect(isI(v) && v > 0, `${s}: ${v}`).toBe(true); return num(Math.round(v)); }, big = (c: number[]) => { const r = roots(c); return r[r.length - 1]; };
    if (/product/.test(s)) { const d = +get(/(?:is (\d+) more|difference (\d+))/).slice(1).find(Boolean)!, p = +get(/product(?: is)? (\d+)/)[1], x = big([-p, d, 1]); return whole(/greater (?:number|one)/.test(s) ? x + d : x); }
    if (/longer than wide\. Its area|the length is/.test(s)) { const d = +get(/(\d+) \w+ (?:longer|more)/)[1], p = +get(/(\d+) square/)[1], x = big([-p, d, 1]); return whole(/How long|What is the length/.test(s) ? x + d : x); }
    if (/hypotenuse|diagonal/.test(s)) { const d = +get(/is (\d+) \w+ longer/)[1], h = +get(/(?:hypotenuse|diagonal) is (\d+)/)[1]; return whole(big([d * d - h * h, 2 * d, 2])); }
    if (/land|ground|higher than|above/.test(s)) { const f = fun(get(/(−\d+t²[^a-z,]*?t(?: \+ \d+)?)(?= |,)/)[1], "t"), c = poly(f), H = /(?:higher than|above) (\d+)/.exec(s); expect(eq(c[2], -G) && c[0] >= 0 && s.includes(US ? "feet" : "meters"), s).toBe(true); const r = roots(H ? [c[0] - +H[1], c[1], c[2]] : c); if (H) { expect(r[0] > 0).toBe(true); return whole(r[1] - r[0]); } expect(r[0] < 0).toBe(true); return whole(r[1]); }
    if (/price/.test(s)) { const n = +get(/sells (\d+)/)[1], l = [...s.matchAll(/\$(\d+)/g)].map((x) => +x[1]), d = +get(/(\d+) fewer/)[1], r = roots([l[0] * n - l[1], n - d * l[0], -d]); expect(r.length === 2 && r[0] > 0, s).toBe(true); return whole(l[0] + r[0]); }
    const [, a, b] = get(/(\d+) by (\d+)/).map(Number), T = +get(/(\d+) square/)[1]; return whole(big([a * b - T, 2 * (a + b), 4]));
  }
  const win = () => { if (pic?.kind !== "win") throw new Error(`a graph: ${s}`); return pic; };
  const frame = (p: Win) => { const f = fit(p.crv[0]), c = poly(f); expect(c.length === 3 && c.every(isI) && p.x[1] - p.x[0] <= 10 && p.y[1] - p.y[0] <= 13, s).toBe(true); for (const [x, y] of [...p.crv.flat(), ...p.pts!, ...(p.pt2 ?? [])]) expect(x >= p.x[0] && x <= p.x[1] && y >= p.y[0] - 0.02 && y <= p.y[1] + 0.02, `${s}: in the window`).toBe(true); for (const [x, y] of p.pts!) expect(eq(f(x), y), s).toBe(true);
    const l = p.crv[1]; if (!l) return { f, g: undefined }; const m = Math.round(((l[1][1] - l[0][1]) / (l[1][0] - l[0][0])) * 100) / 100, n = Math.round(l[0][1] - m * l[0][0]), g: F = (x) => m * x + n; expect(isI(m) && l.every(([x, y]) => abs(g(x) - y) < 0.01) && (p.pt2 ?? []).every(([x, y]) => eq(g(x), y)), `${s}: the line`).toBe(true); return { f, g }; };
  const cross = (f: F, g: F): P[] => roots(poly((x) => f(x) - g(x))).map((x): P => [x, g(x)].map((v) => (isI(v) ? Math.round(v) + 0 : v)) as P);
  if (L === "9.7.1") {
    if (q0.optionPics) { const [, a, b] = get(/y = (.+?)(?: and|,) y = (.+?)\?/), [F0, G0] = [fun(a), fun(b)]; return pred((o) => { const k = Object.keys(q0.optionPics!).find((x) => clean(x) === o)!, { f, g } = frame(q0.optionPics![k] as Win); return [0, 1, 2, -1].every((x) => eq(f(x), F0(x)) && eq(g!(x), G0(x))); }); }
    const { f, g } = frame(win()); if (/How many/.test(s)) return count(cross(f, g!).length);
    if (/Which equation/.test(s)) { const r = roots(poly((x) => f(x) - g!(x))); return pred((o) => sameL(solve(o), r) && (() => { const [a, b] = o.split(" = ").map((t) => fun(t)); return [0, 1, 2].every((x) => eq(a(x), f(x)) && eq(b(x), g!(x))); })()); }
    if (/Which line/.test(s)) { const [p, q] = [...s.matchAll(/x = (−?\d+)/g)].map((m) => val(m[1])); expect(win().pts!.filter((e) => e[0] === p || e[0] === q).length).toBe(2); return pred((o) => { const h = fun(o); return eq(h(p), f(p)) && eq(h(q), f(q)); }); }
    if (g) { const c = cross(f, g); expect(c.every((a) => win().pt2!.some((b) => a[0] === b[0]))).toBe(true); return twoP(c); } return twoP(cross(f, fun(get(/(y = .+?)(?:\.| meet)/)[1])));
  }
  if (L === "9.7.2") {
    if (/bags|dollars/.test(s)) { const m = get(/takes in (.+?) dollars/)[1], c = get(/(?:spends|costs are) (.+?) dollars/)[1]; return sols(roots(poly((x) => fun(m)(x) - fun(c)(x)))); }
    if (/What is k|For which k/.test(s)) { const a = fun(get(/y = ([^=]*?x²[^=]*?)(?: in | and |$)/)[1]), b = get(/y = (−?\d*x) \+ k/)[1]; return pred((o) => { const c = poly((x) => a(x) - fun(b)(x) - val(o)); return eq(c[1] ** 2, 4 * c[2] * c[0]); }); }
    const [a, b] = get(/(y = .*?x².*?) and (.+? = .+?)(?:\.| meet| have|\?)/).slice(1), f = fun(a), l = b.split(" = "), at = (x: number, y: number) => val(l[0], { x, y }) - val(l[1], { x, y }), g: F = (x) => { const p = at(x, 0), q = at(x, 1); return -p / (q - p); };
    if (/How many|how many/.test(s)) return count(cross(f, g).length); if (/Which equation/.test(s)) { const r = roots(poly((x) => f(x) - g(x))), c = poly((x) => f(x) - g(x)); return pred((o) => { const e = poly(equ(o)), k = e[2] / c[2]; return r.length ? sameL(roots(e), r) : e.every((x, i) => eq(x, k * c[i])); }); } return twoP(cross(f, g));
  }
  return null;
}
/** the parabola through three far points of a curve; all other points lie on it */
function fit(c: P[]): F {
  const [u, v, w] = [c[0], c[Math.floor(c.length / 2)], c[c.length - 1]], a0 = ((w[1] - u[1]) / (w[0] - u[0]) - (v[1] - u[1]) / (v[0] - u[0])) / (w[0] - v[0]), a = Math.round(a0), b = Math.round((w[1] - u[1]) / (w[0] - u[0]) - a * (w[0] + u[0])), k = Math.round(u[1] - a * u[0] ** 2 - b * u[0]), f: F = (x) => a * x * x + b * x + k;
  expect(abs(a0 - a) < 0.05 && a !== 0, `a parabola: ${a0}`).toBe(true); for (const [x, y] of c) expect(abs(f(x) - y) < 0.05, `the curve at ${x}`).toBe(true); return f;
}
/** numbers around every border of the options */
function tries(O: string[]): number[] { const l = O.flatMap((o) => [...o.matchAll(/−?\d+/g)].map((m) => val(m[0]))); return [...new Set([...l, ...l.map((x) => -x), 0])].flatMap((x) => [x, x - 0.5, x + 0.5]).concat([-5000, 5000]); }
