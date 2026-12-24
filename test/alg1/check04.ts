// The check of Algebra 1 Topic 4 (Systems of Linear Equations and Inequalities): every question is worked out again from its words
// and its picture. Equations are read as lines and solved with determinants, inequalities are read in any form as a side of a line,
// half planes are read from the picture, and every option is tried out. Nothing is taken from the generators.
import { expect } from "vitest";
import type { Question } from "../../src/math/course";
import type { CountPic } from "../../src/render/art-count";
import { clean, ev, gcd } from "../g8/check01";
import { type P, pairs, root, worked } from "../g8/check02";
import { type G, inter2, on, read, same, slope, thru, yi } from "./check02";

const abs = Math.abs, eq = (a: number, b: number) => abs(a - b) < 1e-7 * Math.max(1, abs(a)), isI = (x: number) => eq(x, Math.round(x));
const nums = (t: string) => [...t.matchAll(/−?\d+(?:\.\d+)?/g)].map((m) => ev(m[0]));
const isN = (o: string) => /^−?\d+(?:\.\d+)?(?:\/\d+)?$/.test(o), low = (t: string) => [...t.matchAll(/(\d+)\/(\d+)/g)].every((m) => gcd(+m[1], +m[2]) === 1 && +m[2] > 1);
const CNT: Record<string, string> = { none: "None", all: "Infinitely many", one: "Exactly one" }, cnt = (x: P | "none" | "all") => CNT[typeof x === "string" ? x : "one"];
/** linear equations with the letters v: the solution by elimination */
const solveN = (E: string[], v: string[]): number[] => {
  const M = E.map((e) => { const [l, r] = e.split(" = "), f = (k: number) => { const x = Object.fromEntries(v.map((c, i) => [c, i === k ? 1 : 0])); return ev(l, x) - ev(r, x); }, c = f(-1); return [...v.map((_, i) => f(i) - c), -c]; }), n = v.length;
  for (let i = 0; i < n; i++) { let p = i; for (let j = i; j < n; j++) if (abs(M[j][i]) > abs(M[p][i])) p = j; [M[i], M[p]] = [M[p], M[i]]; expect(abs(M[i][i]) > 1e-9, `one solution: ${E}`).toBe(true); for (let j = 0; j < n; j++) if (j !== i) { const k = M[j][i] / M[i][i]; M[j] = M[j].map((x, c) => x - k * M[i][c]); } }
  return M.map((r, i) => r[n] / r[i]);
};
const s2 = (a: number, b: number, c: number, p: number, q: number, r: number): P => { const d = a * q - b * p; expect(d !== 0, "one solution").toBe(true); return [(c * q - b * r) / d, (a * r - c * p) / d]; };

// ---- inequalities ----
type W = "<" | ">" | "≤" | "≥";
const FLIP: Record<W, W> = { "<": ">", ">": "<", "≤": "≥", "≥": "≤" }, tst = (a: number, w: W, b: number) => (w === "<" ? a < b - 1e-9 : w === ">" ? a > b + 1e-9 : w === "≤" ? a <= b + 1e-9 : a >= b - 1e-9);
/** ax + by w c, with 1 as the first number that is not 0 */
type H = { g: G; w: W };
const ineq = (t: string): H => {
  const m = /^(.+) ([<>≤≥]) (.+)$/.exec(t); expect(m, `an inequality: ${t}`).not.toBeNull(); const f = (x: number, y: number) => ev(m![1], { x, y }) - ev(m![3], { x, y }), c = f(0, 0), a = f(1, 0) - c, b = f(0, 1) - c, k = abs(a) > 1e-9 ? a : b;
  expect(eq(f(3, -2), 3 * a - 2 * b + c) && abs(k) > 1e-9, `linear: ${t}`).toBe(true); return { g: [a / k, b / k, -c / k], w: k < 0 ? FLIP[m![2] as W] : (m![2] as W) };
};
const ok = (h: H, [x, y]: P) => tst(h.g[0] * x + h.g[1] * y, h.w, h.g[2]), sameH = (a: H, b: H) => same(a.g, b.g) && a.w === b.w;
/** the inequality of a line, a side and a kind */
const half = (g: G, p: P, strict: boolean): H => { const v = g[0] * p[0] + g[1] * p[1]; expect(eq(v, g[2]), "a point beside the line").toBe(false); return { g, w: v < g[2] ? (strict ? "<" : "≤") : strict ? ">" : "≥" }; };
const planes = (p: CountPic | undefined): H[] => { if (p?.kind !== "quad4" || !p.hp) throw new Error("a graph with half planes"); return p.hp.map((h) => { const [[a, b], [c, d]] = h.p; for (const [x, y] of h.p) expect(abs(x) <= p.x && abs(y) <= p.y).toBe(true); return half(thru([a, b], [c, d]), a === c ? [a + h.s, 0] : [a, b + h.s], !!h.d); }); };
const named = (o: string): H[] => o.split("; ").map((t) => { const m = /^(Dashed|Solid) line through .+, shaded (above|below|on the right|on the left)$/i.exec(t); expect(m, t).not.toBeNull(); const [p, q] = pairs(t); return half(thru(p, q), p[0] === q[0] ? [p[0] + (m![2] === "on the right" ? 1 : -1), 0] : [p[0], p[1] + (m![2] === "above" ? 1 : -1)], /^d/i.test(m![1])); });
const INEQ = /(?<![A-Za-z(])(?:[−\d(]|[xy](?![a-z]))[−+()/\d xyk]*? [<>≤≥] [−+()/\dxyk ]*[\dxy)]/;
const LIMIT = (s: string): W => (/at most/.test(s) ? "≤" : /at least/.test(s) ? "≥" : /less than/.test(s) ? "<" : ">"), wOf = (t: string) => /[<>≤≥]/.exec(t)![0] as W;

export function checkT4(q0: Question, id: string): boolean | null {
  const q: Question = { ...q0, question: clean(q0.question), answer: clean(q0.answer), right: clean(q0.right), wrong: q0.wrong.map((w) => ({ option: clean(w.option), text: clean(w.text) })) };
  const s = q.question, pic = q.pic as CountPic | undefined, bad = q.wrong.map((w) => w.option), L = id.replace("/us", "").split("-")[1], rest = q.right.slice(q.answer.length), n = nums(s);
  worked(rest); for (const w of q.wrong) worked(w.text.replace(rest.replace(/^\.? /, ""), "").replace(/Line \d: /g, ""));
  for (const m of [rest, ...q.wrong.map((w) => w.text)].join(" ").matchAll(/(−?[\d./]+) ([<>≤≥]) (−?[\d./]+) is (true|false)/g)) expect(tst(ev(m[1]), m[2] as W, ev(m[3].replace(/\.$/, ""))), `${m[0]} in: ${s}`).toBe(m[4] === "true");
  const pred = (f: (o: string) => boolean) => { expect(f(q.answer), `${s} → ${q.answer}`).toBe(true); for (const b of bad) expect(f(b), `${s} → ${b} is also right`).toBe(false); return true; };
  const val = (x: number) => { expect(Number.isFinite(x), s).toBe(true); for (const o of [q.answer, ...bad]) expect(isN(o), `${s}: a number ${o}`).toBe(true); expect(low(q.answer), q.answer).toBe(true); return pred((o) => eq(ev(o), x)); };
  const say = (t: string) => { expect([q.answer, ...bad], s).toContain(t); return pred((o) => o === t); };
  const pair = (f: (p: P) => boolean) => pred((o) => { const p = pairs(o); expect(p.length === 1 && /^\(.*\)$/.test(o), `a pair: ${o}`).toBe(true); return f(p[0]); });
  /** the text after "A: " */
  const row = (c: string) => new RegExp(`^${c}: (.+)$`, "m").exec(s)?.[1], A = row("A"), E = row("B"), C = row("C"), a = A && / = /.test(A) && !/[kpqabmnz]/.test(A) ? read(A) : undefined, b = E && / = /.test(E) && !/[kpqabcmnz]/.test(E) ? read(E) : undefined, X = a && b ? inter2(a, b) : undefined;
  const one = (x = X): P => { expect(Array.isArray(x), `one solution: ${s}`).toBe(true); return x as P; };
  const optPic = (o: string) => { const k = Object.keys(q.optionPics!).find((x) => clean(x) === o); expect(k, o).toBeDefined(); return q.optionPics![k!] as CountPic; };
  const drawn = (p = pic): (G & { n?: string })[] => { if (p?.kind !== "quad4" && p?.kind !== "plane") throw new Error(`a graph: ${s}`); return (p.lns ?? []).map((l) => Object.assign(thru(l.p[0], l.p[l.p.length - 1]), { n: l.n })); };
  const line = (c: string) => { const l = drawn().find((x) => x.n === c); expect(l, `${s}: line ${c}`).toBeDefined(); return l!; }, cross = () => one(inter2(drawn()[0], drawn()[1])), fy = (g: G, x: number) => (g[2] - g[0] * x) / g[1];
  const eqs = (o: string) => o.split(" and ").map((t) => read(t)), set = (l: G[], m: G[]) => l.length === 2 && ((same(l[0], m[0]) && same(l[1], m[1])) || (same(l[0], m[1]) && same(l[1], m[0])));
  const Q1 = s.split("\n")[0];

  if (L === "4.1.1") {
    if (q.optionPics) { const m = /A(?: is|:) (.+?)(?:,)? and B(?: is|:) (.+?)[.?]/.exec(s)!, t = [read(m[1]), read(m[2])]; return pred((o) => { const p = pairs(o), l = drawn(optPic(o)); expect(same(l[0], thru(p[0], p[1])) && same(l[1], thru(p[2], p[3])), `the picture of ${o}`).toBe(true); return same(l[0], t[0]) && same(l[1], t[1]); }); }
    let m = /^You solve (.+) by graphing|^The solution of (.+) is the x/.exec(s); if (m) { const [l, r] = (m[1] ?? m[2]).split(" = "), x = root(`${l} = ${r}`) as number, t = [read(`y = ${l}`), read(`y = ${r}`)]; for (const o of bad) { const i = inter2(eqs(o)[0], eqs(o)[1]); expect(Array.isArray(i) && eq(i[0], x), `${s} → ${o} gives the same x`).toBe(false); } return pred((o) => set(eqs(o), t)); }
    if (/area/.test(s)) { const p = cross(), xi = drawn().map((g) => g[2] / g[0]); return val((abs(xi[0] - xi[1]) * abs(p[1])) / 2); }
    if (/f\(x\)/.test(s)) { m = /g\(x\) ([+−]) (\d+)|exactly (\d+) (more|less)/.exec(s)!; const d = m[2] ? (m[1] === "+" ? 1 : -1) * +m[2] : (m[4] === "more" ? 1 : -1) * +m[3], f = line("A"), g = line("B"); return pred((o) => eq(fy(f, ev(o)), fy(g, ev(o)) + d)); }
    m = /B(?: is|:) (.+?)(?:\. At| is missing)/.exec(s); if (m) { const g = read(m[1]); return pair((p) => on(line("A"), p) && on(g, p)); }
    m = /(?:What is|value of)(?: the value of)? (.+)\?$/.exec(s); if (m) { const [x, y] = cross(); return val(ev(m[1], { x, y })); }
    return null;
  }
  if (L === "4.1.2") {
    let m = /^Line A goes through/.test(s) ? pairs(s) : undefined; if (m) return say(cnt(inter2(thru(m[0], m[1]), thru(m[2], m[3]))));
    if (/past the picture/.test(s)) { const x = inter2(drawn()[0], drawn()[1]); if (x === "none") return say("None, not even far away"); const [p, r] = one(x), P0 = pic as { x: number; y: number }; expect(abs(p) > P0.x || abs(r) > P0.y, s).toBe(true); return say(`One, in Quadrant ${p > 0 ? (r > 0 ? "I" : "IV") : r > 0 ? "II" : "III"}`); }
    let e = /(?:C is|third line is) (.+?)\. How/.exec(s); if (e) return say(on(read(e[1]), cross()) ? "Exactly one" : "None");
    e = /^B is (.+) = k\./.exec(s); if (e) { const t = e[1]; return pred((o) => same(read(`${t} = ${o}`), line("A"))); }
    e = /^(?:Line B is|Draw B:) (.+?)\. How/.exec(s); if (e) return say(cnt(inter2(line("A"), read(e[1]))));
    if (/With which line B|Which line is B/.test(s)) { const w = /infinitely|all their/.test(s) ? "all" : "none"; return pred((o) => inter2(line("A"), read(o)) === w); }
    return null;
  }
  if (L === "4.1.3") {
    if (pic?.kind !== "plane") return null; const g = drawn(), f = (x: number) => g.map((l) => fy(l, x)), top = (6 * (pic.sy ?? 1)) + 1e-9;
    if (/by how much\?$/.test(s)) { const [p, r] = f(n[0]), w = (p < r) === /costs? less/.test(s) ? "A" : "B"; expect(p !== r && p <= top && r <= top, s).toBe(true); return pred((o) => { const m = / ([AB]), by \$?(\d+)/.exec(o)!; return m[1] === w && +m[2] === abs(p - r); }); }
    if (/^B starts at/.test(s)) { const k = /gains/.test(s) ? n[1] : -n[1]; expect(g.length).toBe(1); return pred((o) => eq(f(ev(o))[0], n[0] + k * ev(o))); }
    expect(g[0].n + g[1].n!).toBe("AB"); if (/gap between A and B changes?/.test(s)) return val(abs(slope(g[0]) - slope(g[1])));
    if (/go on|Past the picture/.test(s)) { const [p, r] = f(n[0]); return val(abs(p - r)); }
    if (/^B starts|^Move B/.test(s)) { const k = /higher|up/.test(s) ? n[0] : -n[0]; expect(yi(g[1]) + k >= 0).toBe(true); return pred((o) => { const [p, r] = f(ev(o)); return eq(p, r + k); }); }
    const m = /(?:gym|fundraiser|drone|phone|heating) ([AB])/.exec(s); if (m) { const k = m[1] === "A" ? 1 : -1; return pred((o) => { const [p, r] = f(ev(o)); return eq(k * (p - r), n[0]); }); }
    return null;
  }
  if (L === "4.1.4") {
    if (/both equations(?:\. What do you find|\. Which ones are true)/.test(s)) { const p: P = pairs(Q1)[0] ?? [n[0], n[1]], i = on(a!, p), j = on(b!, p); return say(i && j ? "Both are true" : i ? "Only A is true" : j ? "Only B is true" : "Neither is true"); }
    if (C) return pair((p) => on(a!, p) && on(b!, p) && on(read(C), p));
    let m = /\(k, (k [+−] \d+)\)/.exec(s); if (m) return pred((o) => { const p: P = [ev(o), ev(m![1], { k: ev(o) })]; return on(a!, p) && on(b!, p); });
    if (/A pair solves A and B|must be true/.test(s)) { const p = one(); return pred((o) => on(read(o), p)); }
    m = /A: (.+?)(?: and B has|\. Which equation B)/.exec(s); if (m) { const g = read(m[1]), p = pairs(s)[0]; expect(on(g, p), s).toBe(true); return pred((o) => { const h = read(o); return on(h, p) && !same(h, g); }); }
    const p = pairs(s); if (/both solve a system/.test(s)) return say("Infinitely many"); if (/solves only A/.test(s)) return say("Exactly one"); if (p.length === 4) { expect(p[1]).toEqual(p[2]); return say(cnt(inter2(thru(p[0], p[1]), thru(p[2], p[3])))); } return null;
  }
  if (L === "4.1.5") {
    if (/One of these lines|has the equation/.test(s)) { const g = read(/(?:is|equation) (.+?)\. What/.exec(s)![1]), d = drawn(); expect(same(d[0], g) !== same(d[1], g), s).toBe(true); const h = same(d[0], g) ? d[1] : d[0]; return pred((o) => same(read(o), h)); }
    if (/can C be\?$/.test(s)) return pred((o) => on(read(o), cross()) && !same(read(o), line("A")) && !same(read(o), line("B")));
    if (/through the solution|joins/.test(s)) { const g = thru(pairs(s)[0], cross()); return pred((o) => same(read(o), g)); }
    if (/standard form|ax \+ by/.test(s)) for (const o of [q.answer, ...bad]) expect(/^\S*x [+−] \S*y = \S+ and \S*x [+−] \S*y = \S+$/.test(o), o).toBe(true); return pred((o) => set(eqs(o), drawn()));
  }
  if (L === "4.2.1") {
    if (C) { const v = ["x", "y", "z"], r = solveN([A!, E!, C], v), w = /What is ([xyz])/.exec(s)![1]; return val(r[v.indexOf(w)]); }
    if (/Which equation do you get|look like/.test(s)) { const x = one()[0]; return pred((o) => root(o, "x") === x || eq(root(o, "x") as number, x)); }
    if (/What is x|fraction is x/.test(s)) { if (/fraction/.test(s)) expect(/\//.test(q.answer)).toBe(true); return val(one()[0]); }
    expect(X !== undefined).toBe(true); return pair((p) => on(a!, p) && on(b!, p));
  }
  if (L === "4.2.2") {
    if (/into two funds|invest|split into/.test(s)) { const S = n[0], d = (/ more than/.test(s) ? 1 : -1) * n[1], k = { two: 2, three: 3, four: 4 }[/than (\w+) times/.exec(s)![1]]!, y = (S - d) / (k + 1), t: P = [S - y, y]; return pred((o) => { const x = inter2(eqs(o)[0], eqs(o)[1]); return Array.isArray(x) && eq(x[0], t[0]) && eq(x[1], t[1]); }); }
    if (/triangle with two equal sides/.test(s)) { const d = /longer/.test(s) ? n[0] : -n[0], b0 = (n[2] - 2 * d) / (2 * n[1] + 1); return val(/(?:is|long is) (?:one of the equal|each equal)/.test(s) ? n[1] * b0 + d : b0); }
    if (/At a price of/.test(s)) { const m = [...s.matchAll(/y = ([−+\dx ]+?) \w{3,}|y = ([−+\dx ]+?)\./g)].map((x) => (x[1] ?? x[2]).trim()), x = root(`${m[0]} = ${m[1]}`) as number; return val(/price in dollars/.test(s) ? x : ev(m[0], { x })); }
    if (/angles together/.test(s)) { const F = /straight/.test(s) ? 180 : 90, d = /more than/.test(s) ? n[0] : -n[0], y = (F - d) / (n[1] + 1); expect(F - y > y).toBe(true); return val(/(?:does the|size of the) larger/.test(s) ? F - y : y); }
    if (/times as old/.test(s)) { const [k, t, m] = n, y = ((m - 1) * t) / (k - m), big = /^(?:A mother|A coach|A teacher)/.test(s) && /(?:How old is|age of) the (?:mother|coach|teacher) now/.test(s); expect(eq(k * y + t, m * (y + t))).toBe(true); return val(big ? k * y : y); }
    if (/^Bond A/.test(s)) { const m = /pays (\d+)% interest a year, and bond B pays (\d+)%\. You put (?:\$(\d+) more than )?(\d+) times .*interest is \$(\d+)/.exec(s)!, [p, r, d, k, i] = m.slice(1).map((x) => Number(x ?? 0)), x = (100 * i - r * d) / (p + r * k); return val(/(?:in|into) A\?$/.test(s) ? x : k * x + d); }
    return null;
  }
  if (L === "4.2.3") {
    let m = /get (.+?)\. How|substitution, (.+?) is left/.exec(s); if (m) { const e = m[1] ?? m[2], [l, r] = e.split(" = "); return say(/[xy]/.test(e) ? "Exactly one" : ev(l) === ev(r) ? "Infinitely many" : "None"); }
    if (/^Order 1/.test(s)) { const m1 = /^Order 1: (\d+) .+? and (\d+) .+? for \$(\d+)\. Order 2: (\d+) .+? and (\d+) .+? for \$(\d+)\./.exec(s)!.slice(1).map(Number), x = inter2([1, m1[1] / m1[0], m1[2] / m1[0]], [1, m1[4] / m1[3], m1[5] / m1[3]]); if (Array.isArray(x)) expect(x[0] > 0 && x[1] > 0, s).toBe(true); return say(x === "all" ? "Many pairs of prices fit" : x === "none" ? "No prices fit both orders" : "Only one pair of prices fits"); }
    m = /has (no solution|exactly one solution|infinitely many solutions)\?$/.exec(s); if (m && !A) { const w = { "no solution": "None", "exactly one solution": "Exactly one", "infinitely many solutions": "Infinitely many" }[m[1]]; return pred((o) => cnt(inter2(eqs(o)[0], eqs(o)[1])) === w); }
    if (/^y = kx/.test(A ?? "")) return pred((o) => eq(ev(o), slope(b!)) && low(o));
    if (/ax/.test(E ?? "")) return pred((o) => { const v = /^a = (\S+), c = (\S+)$/.exec(o)!; return same(read(E!.replace("ax", `(${v[1]})x`).replace(/= c$/, `= ${v[2]}`)), a!); });
    return say(cnt(X!));
  }
  if (L === "4.3.1") {
    if (/What is left|Which equation do you get/.test(s)) { const x = one()[0]; return pred((o) => eq(root(o, "x") as number, x)); }
    if (/smallest whole numbers/.test(s)) { const v = /([xy]) (?:to )?disappear/.exec(s)![1], cf = (t: string) => { const l = t.split(" = ")[0]; return abs(ev(l, { x: v === "x" ? 1 : 0, y: v === "y" ? 1 : 0 })); }, p = cf(A!), r = cf(E!), l = (p * r) / gcd(p, r); return say(`A by ${l / p}, B by ${l / r}`); }
    if (C) { const r = solveN([A!, E!, C], ["x", "y", "z"]), w = /What is (.+?)\?/.exec(s)![1]; return val(ev(w, { x: r[0], y: r[1], z: r[2] })); }
    if (/Line 1/.test(s)) {
      const k = Number(/Line 1: (\d)A/.exec(s)![1]), lf = (t: string) => { const [l, r] = t.split(" = "); return [ev(l, { x: 1, y: 0 }), ev(l, { x: 0, y: 1 }), ev(r)]; }, a3 = lf(A!), b3 = lf(E!), l1 = lf(/Line 1: \dA: (.+)/.exec(s)![1]), l2 = lf(/Line 2: \dA − B: (.+)/.exec(s)![1]), y = ev(/Line 3: y = (.+)/.exec(s)![1]), x = ev(/Line 4: x = (.+)/.exec(s)![1]);
      const right = [a3.every((v, i) => eq(k * v, l1[i])), l1.every((v, i) => eq(v - b3[i], l2[i])), eq(l2[1] * y, l2[2]), eq(a3[0] * x + a3[1] * y, a3[2])]; expect(right.filter((v) => !v).length, `one mistake: ${s}`).toBe(1); return say(`Line ${right.indexOf(false) + 1}`);
    }
    if (/fraction is y|What is y/.test(s)) { expect(/\//.test(q.answer)).toBe(true); return val(one()[1]); }
    return pair((p) => on(a!, p) && on(b!, p));
  }
  if (L === "4.3.2") {
    if (/result is/.test(s)) { const pc = [...s.matchAll(/(\d+)%/g)].map((m) => +m[1]), N = Number(/result is (\d+)/.exec(s)![1]), y = (N * (pc[2] - pc[0])) / (pc[1] - pc[0]), x = N - y; expect(x > 0 && y > 0).toBe(true); if (/Which (?:system|two)/.test(s)) return pred((o) => { const e = eqs(o), z = inter2(e[0], e[1]); return Array.isArray(z) && eq(z[0], x) && eq(z[1], y); }); return val(pc[3] === pc[0] ? x : y); }
    if (/costs back|pay for all costs|cover all costs/.test(s)) return val(n[0] / (n[2] - n[1]));
    if (/ferry|plane/.test(s)) { const p = n[0] / n[1], r = n[0] / n[2]; return val(/does the river|is the wind/.test(s) ? (p - r) / 2 : (p + r) / 2); }
    if (/later/.test(s)) { const v = n[0], h = /One hour later/.test(s) ? 1 : n[1], w = n[n.length - 1]; return val((v * h) / (w - v)); }
    if (/^Last year/.test(s)) { const [S, p, r, N] = n, x = (N - S * (1 - r / 100)) / ((p + r) / 100), y = S - x, first = /How many (women|e-bikes)|number of (women|e-bikes) (?:last|this) year\?/.test(s.split(". ").pop()!), now = /this year\?$/.test(s); expect(isI(x) && isI(y) && x > 0 && y > 0).toBe(true); return val(first ? x * (now ? 1 + p / 100 : 1) : y * (now ? 1 - r / 100 : 1)); }
    return null;
  }
  if (L === "4.3.3") {
    if (/printer|[Rr]obot/.test(s)) { const x = s2(n[0], n[1], n[2], n[3], n[4], n[5]); return val(x[/does (?:printer|robot) A/.test(s) ? 0 : 1]); }
    if (/^Order A/.test(s)) { const [p, r, S, u, v, T, k] = n, [x, y] = s2(p, r, S, u, v, T); expect(k * p).toBe(u); const it = /and \d+ (.+?) for/.exec(s)![1]; return pred((o) => { const m = /^(\d+) (.+) costs? \$(\d+)$/.exec(o)!; return +m[1] === k * r - v && m[2] === it.replace(/^(.*[^s])$/, "$1s") && +m[3] === (k * r - v) * y && x > 0; }); }
    if (/calories/.test(s)) { const x = s2(n[0], n[1], n[2], n[3], n[4], n[5]), f = /^\d+ (\S+?)s? and/.exec(s)![1], w = /one (.+?)(?: have)?\?$/.exec(s)![1]; return val(x[w.startsWith(f) ? 0 : 1]); }
    if (/^A (?:quiz|game) has/.test(s)) { const [N, p, r, S] = n; return val((S + r * N) / (p + r)); }
    if (/weigh/.test(s)) { const x = s2(n[0], n[1], n[2], n[3], n[4], n[5]); return val(n[6] * x[0] + n[7] * x[1]); }
    if (/^Pump A/.test(s)) { const x = s2(n[0], n[1], n[2], n[3], n[4], n[5]); return val(n[6] / (x[0] + x[1])); }
    return null;
  }
  if (L === "4.3.4") {
    let m = /^The line ax \+ by = (\S+) goes|on the line ax \+ by = (.+?)\. Find/.exec(s); if (m) { const c = ev(m[1] ?? m[2]), p = pairs(s); return pred((o) => { const v = /^a = (\S+), b = (\S+)$/.exec(o)!, [x, y] = [ev(v[1]), ev(v[2])]; return p.every(([u, w]) => eq(x * u + y * w, c)); }); }
    if (/What is k|For which k/.test(s)) { const g = /opposite|y = −x/.test(s) ? thru([0, 0], [1, -1]) : thru([0, 0], [1, 1]), p = one(inter2(a!, g)); return val(ev(E!.replace(" = k", ""), { x: p[0], y: p[1] })); }
    if (/letters|stand for numbers/.test(s)) { const w = /What is ([xy])/.exec(s)![1]; return pred((o) => [[1.7, 5.3], [2.9, 7.1], [4.3, 1.1]].every(([p, r]) => { const v = { a: p, b: r, p, q: r, m: p, n: r }, put = (t: string) => t.replace(/[abpqmn]/g, (c) => `(${v[c as "a"]})`), x = inter2(read(put(A!)), read(put(E!))); return Array.isArray(x) && eq(x[w === "x" ? 0 : 1], ev(o, v)); })); }
    m = /What is (x|y|xy|x [−+] y)(?:\?| in)|value of (.+?)\?|number is ([xy])\?/.exec(s); if (m) { const [x, y] = one(); return val(ev(m[1] ?? m[2] ?? m[3], { x, y })); }
    return pair((p) => on(a!, p) && on(b!, p));
  }
  if (L === "4.4.1") {
    const t = INEQ.exec(s)?.[0]; if (!t) return null; if (/What is k\?$/.test(s)) { const p = pairs(s)[0], [l, r] = t.split(/ [<>≤≥] /); return pred((o) => eq(ev(l, { x: p[0], y: p[1], k: ev(o) }), ev(r))); }
    const h = ineq(t); if (q.optionPics) return pred((o) => { const x = planes(optPic(o)), y = named(o); expect(x.length === 1 && sameH(x[0], y[0]), `the picture of ${o}`).toBe(true); return sameH(x[0], h); });
    if (/^Dashed line|^Solid line/.test(q.answer)) { const up: P = [0, h.g[2] / h.g[1] + 1]; return say(`${/[<>]/.test(h.w) ? "Dashed" : "Solid"} line, shade ${ok(h, up) ? "above" : "below"} it`); }
    if (pic?.kind === "quad4") { expect(same(drawn()[0], h.g)).toBe(true); const at = new Map(pic.pts.map(([x, y, l]): [string, P] => [l, [x, y]])); return pred((o) => ok(h, at.get(o)!)); } return null;
  }
  if (L === "4.4.2") {
    const TR: [number, number][] = [[1, 1], [2, 3], [5, 1], [1, 7], [12, 1], [30, 4], [40, 9], [9, 40], [3, 30], [60, 2], [2, 60], [17, 2]];
    if (/greatest number/.test(s)) { const [S, p, r, x] = n, y = Math.floor((S - p * x) / r); return val(y); }
    if (/for every|times as many/.test(s)) { const k = n[0], w: W = /bagels/.test(s) ? "≥" : "≤"; return pred((o) => sameH(ineq(o), ineq(`x ${w} ${k}y`))); }
    if (/^A film|^A repair/.test(s)) return pred((o) => { const h = ineq(o); expect(TR.length).toBe(12); return sameH(h, ineq(`${n[0] * 60}x + ${n[1]}y ≤ ${n[2] * 60}`)) && nums(o)[0] >= 60; });
    if (/^A van|^A tank/.test(s)) { const [S, e, p, r] = n; return pred((o) => sameH(ineq(o), ineq(`${p}x + ${r}y ≤ ${S - e}`))); }
    const [p, r, S] = n, w = LIMIT(s); if (/^x = /.test(q.answer)) return pred((o) => { const [x, y] = nums(o); return tst(p * x + r * y, w, S); }); return pred((o) => sameH(ineq(o), ineq(`${p}x + ${r}y ${w} ${S}`)));
  }
  if (L === "4.4.3") {
    if (!pic) { const m = /^A (dashed|solid) line goes through/.exec(s)!, [p, r, t] = pairs(s), h = half(thru(p, r), t, m[1] === "dashed"), g = / is not shaded/.test(s) ? { g: h.g, w: FLIP[h.w] } : h; return pred((o) => sameH(ineq(o), g)); }
    const [h] = planes(pic), m = /line is (.+?)\. Which/.exec(s); if (m) expect(same(read(m[1]), h.g)).toBe(true); if (/not in the solution|does not belong/.test(s)) { const w = ({ "<": "≥", ">": "≤", "≤": ">", "≥": "<" } as Record<W, W>)[h.w]; return pred((o) => sameH(ineq(o), { g: h.g, w })); }
    if (/ax \+ by|standard/.test(s)) for (const o of [q.answer, ...bad]) expect(/^\S*x [+−] \S*y [<>≤≥]/.test(o), o).toBe(true); return pred((o) => sameH(ineq(o), h));
  }
  if (L === "4.4.4") {
    if (/\(0, 0\)/.test(s)) return pred((o) => ineq(o).g[2] === 0 || eq(ineq(o).g[2], 0)); const t = INEQ.exec(s)?.[0];
    if (/positive whole numbers/.test(s)) { const h = ineq(t!); let v = 0; for (let x = 1; x < 40; x++) for (let y = 1; y < 40; y++) if (ok(h, [x, y])) v++; return val(v); }
    if (/^The point \(k|^\(k,/.test(s)) { const h = ineq(t!), y = ev(/\(k, (\S+)\)/.exec(s)![1]), g = /greatest/.test(s) ? 1 : -1; return pred((o) => ok(h, [ev(o), y]) && !ok(h, [ev(o) + g, y]) && !ok(h, [ev(o) + 5 * g, y])); }
    if (/^You put|^Test/.test(s)) { const p = pairs(s)[0], [l, r] = t!.split(/ [<>≤≥] /), v = ev(l, { x: p[0], y: p[1] }); return pred((o) => { const m = /^(\S+) ([<>≤≥]) (\S+), which is (true|false)$/.exec(o)!; expect(m[2] === wOf(t!) && eq(ev(m[3]), ev(r))).toBe(true); return eq(ev(m[1]), v) && tst(v, m[2] as W, ev(r)) === (m[4] === "true"); }); }
    if (t) return pair((p) => ok(ineq(t), p)); const p = pairs(s)[0]; return pred((o) => ok(ineq(o), p));
  }
  if (L === "4.4.5") {
    if (/next step|comes next/.test(s)) { const t = [...s.matchAll(new RegExp(INEQ.source, "g"))].map((m) => m[0]), y = /(?:^|get |have )(−?\d+)y/.exec(s)!, k = ev(y[1]); if (t.length > 1) expect(sameH(ineq(t[0]), ineq(t[1]))).toBe(true); return say(`Divide by ${y[1]} and ${k < 0 ? "turn the sign around" : "keep the sign"}`); }
    const h = ineq(INEQ.exec(s)![0]); if (/same solutions|another way/.test(s)) for (const o of [q.answer, ...bad]) expect(/^\S*x [+−] \S*y [<>≤≥]/.test(o), o).toBe(true); else for (const o of [q.answer, ...bad]) expect(/^y [<>≤≥] /.test(o), o).toBe(true); expect(low(q.answer)).toBe(true); return pred((o) => sameH(ineq(o), h));
  }
  if (L === "4.5.1") {
    const hs = [A, E, C].filter((t): t is string => !!t).map(ineq);
    if (q.optionPics) hs.push(.../(?:graph shows|solves) (.+?) and (.+?)[?.]/.exec(s)!.slice(1).map(ineq));
    if (q.optionPics) return pred((o) => { const x = planes(optPic(o)), y = named(o); expect(x.length === 2 && x.every((h, i) => sameH(h, y[i])), `the picture of ${o}`).toBe(true); return x.every((h, i) => sameH(h, hs[i])); });
    if (pic?.kind === "quad4") { const x = planes(pic); if (pic.pts.length) { const at = new Map(pic.pts.map(([u, v, l]): [string, P] => [l, [u, v]])); return pred((o) => x.every((h) => ok(h, at.get(o)!))); } return pred((o) => { const y = o.split(" and ").map(ineq); return x.every((h, i) => sameH(h, y[i])); }); }
    if (/look like|Where are the solutions/.test(s)) { expect(inter2(hs[0].g, hs[1].g)).toBe("none"); const c = hs.map((h) => h.g[2]), M = Math.max(...c.map(abs)) + 5, [p, r] = hs[0].g, t = (v: number): P => [(p * v) / (p * p + r * r), (r * v) / (p * p + r * r)], S = [-M, -M / 2 - 50, (c[0] + c[1]) / 2, M + 50].map((v) => hs.every((h) => ok(h, t(v)))); const lo = S[1], mid = S[2], hi = S[3]; return say(lo || hi ? "One of the two half planes" : mid ? "The strip between two lines" : "No point at all"); }
    if (hs.length === 3) { const v = [[0, 1], [0, 2], [1, 2]].map(([i, j]) => one(inter2(hs[i].g, hs[j].g))), [p, r, t] = v, c: P = [(p[0] + r[0] + t[0]) / 3, (p[1] + r[1] + t[1]) / 3]; expect(hs.every((h) => ok(h, c)), `a triangle: ${s}`).toBe(true); return val(abs((r[0] - p[0]) * (t[1] - p[1]) - (t[0] - p[0]) * (r[1] - p[1])) / 2); }
    return pair((p) => hs.every((h) => on(h.g, p)));
  }
  if (L === "4.5.2") {
    if (/^You work|^A shop/.test(s)) { const [p, r, H0, S] = /^A shop/.test(s) ? [n[1], n[2], n[0], n[3]] : n; return pred((o) => { const [x, y] = nums(o); return x + y <= H0 && p * x + r * y >= S; }); }
    if (/k\) solves this system|integers k/.test(s)) { const x = ev(/\((\S+), k\)/.exec(s)![1]), hs = [ineq(A!), ineq(E!)]; let v = 0; for (let k = -200; k <= 200; k++) if (hs.every((h) => ok(h, [x, k]))) v++; return val(v); }
    if (!A) { const p = pairs(s)[0]; return pred((o) => o.split(" and ").every((t) => ok(ineq(t), p))); }
    const hs = [A, E, C].filter((t): t is string => !!t).map(ineq); if (/^It solves/.test(q.answer)) { const p = pairs(Q1)[0], i = ok(hs[0], p), j = ok(hs[1], p); return say(i && j ? "It solves A and B" : i ? "It solves only A" : j ? "It solves only B" : "It solves neither"); }
    return pair((p) => hs.every((h) => ok(h, p)));
  }
  return null;
}
