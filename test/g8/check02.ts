// Grade 8 Topic 2 (Analyze and Solve Linear Equations): every question's answer worked out again from its words, its
// numbers and its picture (tables, tiles, planes with lines), every mistake checked to be wrong, and every calculation and
// equation in a correction checked (test/math-g8.test.ts). An equation is tried out with numbers for its letter, a line
// is read from its points. Nothing is taken from the generators.
import { expect } from "vitest";
import type { Question } from "../../src/math/course";
import type { CountPic } from "../../src/render/art-count";
import { CHAIN, clean, ev, gcd, isInt, near } from "./check01";

const abs = Math.abs, NUM = "−?\\d+(?:\\.\\d+)?(?:/\\d+)?";
type P = [number, number];
type Line = { m: number; b: number; x?: number };
const letter = (e: string) => { const l = [...new Set(e.match(/[a-z]/g) ?? [])]; expect(l.length, `one letter: ${e}`).toBe(1); return l[0]; };
/** the value of a side, with a number for its letter */
const at = (e: string, v: string, x: number) => ev(e, { [v]: x });
/** the number in front of the letter, and the number without it */
const lin = (e: string, v: string): P => { const b = at(e, v, 0), a = at(e, v, 1) - b; expect(near(at(e, v, 3), 3 * a + b) || abs(at(e, v, 3) - 3 * a - b) < 1e-9, `linear: ${e}`).toBe(true); return [a, b]; };
/** the solution of an equation, or "no" and "all" */
const root = (e: string, v = letter(e)): number | "no" | "all" => {
  const s = e.split(" = "); expect(s.length, `an equation: ${e}`).toBe(2);
  const [a, b] = lin(s[0], v), [c, d] = lin(s[1], v); return abs(a - c) < 1e-9 ? (abs(b - d) < 1e-9 ? "all" : "no") : (d - b) / (a - c);
};
const eqv = (x: number | string, y: number | string) => (typeof x === "number" && typeof y === "number" ? abs(x - y) < 1e-7 : x === y);
/** a simple equation "y = mx + b" of a line */
const line = (e: string): Line => { const [y, r, more] = e.split(" = "), v = r.match(/[a-z]/)?.[0]; expect(/^[a-zA-Z]$/.test(y) && !!v && more === undefined, `a line: ${e}`).toBe(true); const [m, b] = lin(r, v!); return { m, b }; };
const through = (p: P, q: P): Line => (near(p[0], q[0]) ? { m: Infinity, b: NaN, x: p[0] } : { m: (q[1] - p[1]) / (q[0] - p[0]), b: p[1] - (p[0] * (q[1] - p[1])) / (q[0] - p[0]) });
const sameLine = (a: Line, b: Line) => (a.x !== undefined || b.x !== undefined ? a.x === b.x : abs(a.m - b.m) < 1e-9 && abs(a.b - b.b) < 1e-9);
const on = (l: Line, p: P) => (l.x !== undefined ? near(l.x, p[0]) : abs(l.m * p[0] + l.b - p[1]) < 1e-9);
const pairs = (t: string): P[] => [...t.matchAll(new RegExp(`\\((${NUM}), (${NUM})\\)`, "g"))].map((m) => [ev(m[1]), ev(m[2])]);
const optLine = (o: string): Line => { const p = pairs(o); expect(/^(A l|L)ine through/.test(o) && p.length === 2, `a line through two points: ${o}`).toBe(true); return through(p[0], p[1]); };

/** Every calculation "a = b" of a text is true, and every equation with the letter of the question has its solution. */
const worked = (t0: string, v?: string, sol?: number) => {
  const t = t0.replace(/[.:,;?](?=\s|$)/g, " ;");
  for (const m of t.matchAll(CHAIN)) {
    const e = m[0].trim(), before = t[m.index! - 1] ?? " ", l = e.split("=").map((x) => x.trim());
    if (l.length < 2 || /[A-Za-z]/.test(before) || l.some((x) => !x || /[<>?]/.test(x) || /^[+×÷]|[+−×÷]$/.test(x) || (x.match(/\(/g) ?? []).length !== (x.match(/\)/g) ?? []).length)) continue;
    const L = [...new Set(e.match(/[a-z]/g) ?? [])];
    if (!L.length) { for (const x of l) expect(near(ev(x), ev(l[0])) || abs(ev(x) - ev(l[0])) < 1e-9, `${e} in: ${t0}`).toBe(true); }
    else if (v && sol !== undefined && L.length === 1 && L[0] === v) for (const x of l) expect(abs(at(x, v, sol) - at(l[0], v, sol)) < 1e-7, `${e} for ${v} = ${sol} in: ${t0}`).toBe(true);
  }
};

export function checkT2(q0: Question, id: string): boolean | null {
  const q: Question = { ...q0, question: clean(q0.question), answer: clean(q0.answer), right: clean(q0.right), wrong: q0.wrong.map((w) => ({ option: clean(w.option), text: clean(w.text) })) };
  const s = q.question, pic = q.pic as CountPic | undefined, bad = q.wrong.map((w) => w.option), L = id.replace("/us", "").slice(3), us = id.endsWith("/us"), rest = q.right.slice(q.answer.length);
  let g: string[] = [];
  const G = (r: RegExp) => { const m = r.exec(s); g = m ? m.slice(1).filter((x) => x !== undefined) : []; return !!m; };
  const pred = (f: (o: string) => boolean) => { expect(f(q.answer), `${s} → ${q.answer}`).toBe(true); for (const b of bad) expect(f(b), `${s} → ${b} is also right`).toBe(false); return true; };
  const isNum = (o: string) => new RegExp(`^${NUM}$`).test(o);
  const val = (x: number, more?: () => void) => { expect(Number.isFinite(x), s).toBe(true); worked(rest); q.wrong.forEach((w) => worked(w.text)); more?.(); return pred((o) => isNum(o) && abs(ev(o) - x) < 1e-7); };
  const text = (a: string) => { worked(rest); q.wrong.forEach((w) => worked(w.text)); return pred((o) => o === a); };
  /** the solution of an equation: the correction's equations have it, too */
  const solves = (e: string, f: (x: number) => number = (x) => x) => { const v = letter(e), x = root(e, v); expect(typeof x, `one solution: ${e}`).toBe("number"); worked(rest, v, x as number); q.wrong.forEach((w) => worked(w.text)); return pred((o) => isNum(o) && abs(ev(o) - f(x as number)) < 1e-7); };
  const nums = () => [...s.matchAll(/\d+(?:\.\d+)?(?:\/\d+)?/g)].map((m) => ev(m[0]));
  const EQ = "((?:[−+()=./\\d² ]|(?<![A-Za-z])[a-z](?![a-z]))+ = (?:[−+()./\\d² ]|(?<![A-Za-z ])[a-z](?![a-z])|(?<=[+−=] |^)[a-z](?![a-z])|(?<=/\\d+ )[a-z](?![a-z]))+)";
  /** the equation in a sentence */
  const eqIn = (t = s) => { const m = new RegExp(EQ).exec(t); expect(m, `an equation in: ${t}`).not.toBeNull(); return m![1].trim().replace(/\.$/, "").trim(); };
  const table = () => { if (pic?.kind !== "rtab") throw new Error(`a table: ${s}`); return pic.rows.map((r) => r.map((x) => clean(String(x)))); };
  const cols = (): P[] => { const [x, y] = table(); return x.flatMap((c, i): P[] => (c === "?" || y[i] === "?" ? [] : [[ev(c), ev(y[i])]])); };
  const tableLine = () => { const c = cols(), l = through(c[0], c[1]); for (const p of c) expect(on(l, p), `${s}: one line`).toBe(true); return l; };
  const lines = (): (Line & { n?: string; p: P[] })[] => {
    if (pic?.kind !== "plane" && pic?.kind !== "quad4") throw new Error(`a graph: ${s}`);
    const k = pic.kind === "quad4" ? (pic.sc ?? 1) : 1, X = pic.x * (pic.kind === "plane" ? (pic.sx ?? 1) : 1), Y = pic.y * (pic.kind === "plane" ? (pic.sy ?? 1) : 1);
    return (pic.lns ?? []).map((l) => {
      const p = l.p as P[], r = through(p[0], p[1]); expect(p.length > 1 && p.every((c) => on(r, c)), `${s}: a straight line`).toBe(true);
      expect(p.filter((c) => abs(c[0]) <= X && abs(c[1]) <= Y).length, `${s}: two points to read`).toBeGreaterThan(1);
      return { ...(r.x !== undefined ? { m: Infinity, b: NaN, x: r.x * k } : { m: r.m, b: r.b * k }), n: l.n, p: p.map((c): P => [c[0] * k, c[1] * k]) };
    });
  };
  const one = () => { const l = lines(); expect(l.length, `${s}: one line`).toBe(1); return l[0]; };
  const named = (n: string) => { const l = lines().find((x) => x.n === n); expect(l, `${s}: line ${n}`).toBeTruthy(); return l!; };
  const prop = (l: Line) => { expect(abs(l.b) < 1e-9, `${s}: through (0, 0)`).toBe(true); return l.m; };
  const slope = (m: number) => { worked(rest); q.wrong.forEach((w) => worked(w.text)); return pred((o) => (o === "Undefined" ? m === Infinity : isNum(o) && m !== Infinity && abs(ev(o) - m) < 1e-9)); };
  const isLine = (l: Line) => { worked(rest); return pred((o) => sameLine(line(o), l)); };
  const graph = (l: Line) => { worked(rest); return pred((o) => sameLine(optLine(o), l)); };
  const point = (l: Line) => { worked(rest); return pred((o) => on(l, pairs(o)[0])); };
  const Ls = s.split("\n").slice(1).map((x) => x.replace(/^(Line \d|[A-D]): /, ""));

  if (L.startsWith("2.1.")) {
    if (G(/^Which equation is (.+) after you combine|^Combine the like terms in (.+)\. Which/)) { const e = g[0], [a, b] = e.split(" = "), v = letter(e), A = lin(a, v); worked(rest, v, root(e) as number); return pred((o) => { const t = o.split(" = "); return eqv(ev(t[1]), ev(b)) && eqv(lin(t[0], v)[0], A[0]) && eqv(lin(t[0], v)[1], A[1]); }); }
    if (G(/(three|four) consecutive( even| odd)? integers (?:add up to|is) (\d+)/i)) { const n = /three/i.test(g[0]) ? 3 : 4, d = g.length === 3 ? 2 : 1, T = Number(g[g.length - 1]), x = (T - (d * n * (n - 1)) / 2) / n; expect(isInt(x) && (d === 1 || (x % 2 === 0) === /even/.test(s)), s).toBe(true); return val(/greatest/.test(s) ? x + d * (n - 1) : x); }
    if (G(/^(\w+) has some (\w+)\. (\w+) has (twice|\d+ times) as many, and (\w+) has (\d+) (more|fewer) than (\w+)\. Together they have (\d+)/)) { expect(g[7]).toBe(g[2]); const k = g[3] === "twice" ? 2 : parseInt(g[3]), c = Number(g[5]) * (g[6] === "more" ? 1 : -1), x = (Number(g[8]) - c) / (1 + 2 * k); expect(isInt(x) && k * x + c > 0, s).toBe(true); const who = s.split("cards. ").pop()!.split(". ").pop()!; const n = [g[0], g[2], g[4]].filter((w) => new RegExp(`\\b${w}\\b`).test(who)); expect(n.length, who).toBe(1); return val(n[0] === g[0] ? x : n[0] === g[2] ? k * x : k * x + c); }
    if (G(/^([a-z]) = (−?\d+) (?:is the solution|satisfies)|^Which equation does ([a-z]) = (−?\d+) satisfy|^For which number k is ([a-z]) = (−?\d+)/)) {
      const [v, xs] = g, x = ev(xs);
      if (/number k|What is k/.test(s)) { const e = eqIn(s.replace(/^For which number k is . = −?\d+ the solution of |^. = −?\d+ satisfies /, "")), f = (k: number) => { const [a, b] = e.split(" = "), at2 = (t: string) => ev(t, { [v]: x, k }); return at2(a) - at2(b); }; return val(-f(0) / (f(1) - f(0))); }
      worked(rest, v, x); return pred((o) => eqv(root(o, v), x));
    }
    if (G(/^(?:Is|Does) ([a-z]) = (−?\d+) (?:a solution of|satisfy) (.+)\?$/)) { const [a, b] = g[2].split(" = ").map((e) => at(e, g[0], ev(g[1]))); worked(rest, g[0], abs(a - b) < 1e-9 ? ev(g[1]) : undefined); return pred((o) => { const m = /^(Yes|No), (?:both sides are (−?\d+)|the sides are (−?\d+) and (−?\d+))$/.exec(o); expect(m, o).not.toBeNull(); return m![1] === "Yes" ? near(a, b) && near(ev(m![2]), a) : !near(a, b) && near(ev(m![3]), a) && near(ev(m![4]), b); }); }
    if (/x²/.test(s)) { const [a, b] = eqIn().split(" = "); return pred((o) => near(at(a, "x", ev(o)), ev(b))); }
    return solves(eqIn());
  }
  if (L === "2.2.3") {
    const n = nums(), ages = /^(\w+) is (\d+) times as old as (\w+)\. In (\d+) years, \1 will be (twice|(\d+) times) as old as \3\./.exec(s);
    if (ages) { const a = Number(ages[2]), t = Number(ages[4]), b = ages[6] ? Number(ages[6]) : 2, y = (b * t - t) / (a - b), who = s.split(". ").pop()!; expect(isInt(y) && y > 0, s).toBe(true); return val(new RegExp(`\\b${ages[1]}\\b`).test(who) ? a * y : y); }
    const [a, p0, b, q1] = n, p = p0 * (/^[^.]*(spends|loses)/.test(s) ? -1 : 1), k = q1 * (/^[^.]*\.[^.]*(spends|loses)/.test(s) ? -1 : 1), x = (b - a) / (p - k); expect(isInt(x) && x > 0 && a + p * x > 0, s).toBe(true);
    if (/Which equation/.test(s)) { worked(rest); return pred((o) => { const v = letter(o), S = o.split(" = ").map((e) => lin(e, v)), is = (i: number, c: number, m: number) => eqv(S[i][1], c) && eqv(S[i][0], m); return (is(0, a, p) && is(1, b, k)) || (is(1, a, p) && is(0, b, k)); }); }
    return val(/How many (dollars|points)|What is this score/.test(s) ? a + p * x : x);
  }
  if (L.startsWith("2.2.") || L === "2.3.1" || L === "2.3.2" || L === "2.3.3") {
    if (pic?.kind === "xbar") { const [a, b] = pic.rows.map((r): P => [r.filter((c) => c === "x").length, r.filter((c) => c !== "x").reduce((t, c) => t + ev(clean(c)), 0)]); return val((b[1] - a[1]) / (a[0] - b[0])); }
    if (G(/^For one number x, (.+) and (.+) have the same value|^The expressions (.+) and (.+) are equal/)) { const e = `${g[0]} = ${g[1]}`, x = root(e) as number; return val(at(g[0], "x", x)); }
    if (/smallest/.test(s)) { const e = eqIn(), d = [...e.matchAll(/\/(\d+)/g)].map((m) => Number(m[1])).reduce((a, b) => (a * b) / gcd(a, b), 1); expect(d).toBeGreaterThan(1); return val(d); }
    if (Ls.length) {
      const v = letter(Ls[0]), r = Ls.map((e) => root(e, v)), i = r.findIndex((x, j) => j > 0 && !eqv(x, r[j - 1])); return text(i < 0 ? "No mistake" : `Line ${i + 1}`);
    }
    if (/^First solve|^If /.test(s)) { const e = eqIn(s.replace(/^First solve |^If /, "").split(/\. What|, what/)[0]), t = /(?:What is|the value of) (.+?)(?: then)?\?$/.exec(s)![1], v = letter(e); return solves(e, (x) => at(t, v, x)); }
    if (/Which equation|What is the new equation/.test(s)) {
      const src = s.replace(/^.*?(?:both sides of|on both sides of|to both sides of|clear the fractions in|terms in|Which equation is) /, "").replace(/ is multiplied by.*/, ""), e = eqIn(src), v = letter(e), S = e.split(" = ").map((t) => lin(t, v)), x = root(e, v) as number, noPar = /Multiply out|without parentheses/.test(s);
      let k = 1, c = 0; if (G(/(?:multiplying by|multiplied by|by) (\d+)(?=[.? ])(?!.*subtract)/) && /[Mm]ultipl(y both|ying|ied)/.test(s)) k = Number(g[0]); if (G(/^(Subtract|Add) (\S+) (?:from|to) both|you (subtract|add) (\S+) on both/)) c = lin(g[1], v)[0] * (/ubtract/.test(g[0]) ? -1 : 1);
      worked(rest, v, x); const f = (o: string) => { const O = o.split(" = ").map((t) => lin(t, v)); return O.every((t, i) => eqv(t[0], k * S[i][0] + c) && eqv(t[1], k * S[i][1])); };
      if (noPar) expect(q.answer).not.toMatch(/\(/); return pred(f);
    }
    return solves(eqIn());
  }
  if (L === "2.3.4") {
    if (/same solution as|has the solution of/.test(s)) { const x = root(eqIn(s.replace(/^.*(?:same solution as|the solution of) /, ""))); return pred((o) => eqv(root(o), x)); }
    if (G(/(greatest|least)/)) { const all = [q.answer, ...bad].map((o) => root(o) as number), t = g[0] === "greatest" ? Math.max(...all) : Math.min(...all); return pred((o) => eqv(root(o), t)); }
    return solves(eqIn());
  }
  if (L === "2.3.5") {
    const v = Ls.map((e) => /[a-z]/.exec(e)?.[0]).find((c) => c)!, x = root(Ls[Ls.length - 1], v) as number, step = /from line (\d) to line (\d)/.exec(s), full = Ls.filter((e) => !e.includes("?")); for (const e of full) expect(eqv(root(e, v), x), `${s}: ${e}`).toBe(true);
    if (step) {
      const [a, b] = [Number(step[1]), Number(step[2])].map((i) => Ls[i - 1]), S = (e: string) => e.split(" = ").map((t) => lin(t, v)), A = S(a), B = S(b);
      return pred((o) => {
        const m = /^(Add|Subtract|Divide both sides by|Multiply both sides by) ?(\S+)?(?: (?:to|from) both sides)?$/.exec(o);
        if (m) { const t = lin(m[2], v), h = (y: P): P => (m[1] === "Add" ? [y[0] + t[0], y[1] + t[1]] : m[1] === "Subtract" ? [y[0] - t[0], y[1] - t[1]] : m[1][0] === "D" ? [y[0] / t[1], y[1] / t[1]] : [y[0] * t[1], y[1] * t[1]]); return A.every((y, i) => { const [c, d] = h(y); return eqv(c, B[i][0]) && eqv(d, B[i][1]); }); }
        const still = A.every((y, i) => eqv(y[0], B[i][0]) && eqv(y[1], B[i][1])), par = a.includes("(") && !b.includes("(");
        if (/parentheses/.test(o)) return still && par; if (/like terms/.test(o)) return still && !par && !a.includes("("); expect.fail(`a step this test does not know: ${o}`);
      });
    }
    const i = Ls.findIndex((e) => e.includes("?"));
    if (Ls[i] === "?") {
      // the missing line has the solution, and its form follows from the line before and the line after
      const prev = Ls[i - 1], next = Ls[i + 1];
      const S = (e: string) => e.split(" = ").map((t) => lin(t, v)), A = S(prev), C = S(next);
      const ok = (o: string) => { const B = S(o); if (!eqv(root(o, v), x)) return false; const eq = (p: P[], r: P[]) => p.every((y, j) => eqv(y[0], r[j][0]) && eqv(y[1], r[j][1])); return prev.includes("(") ? eq(A, B) && !o.includes("(") : eq(A, B) || eqv(A[0][1], B[0][1]) || eqv(C[0][0], B[0][0]); };
      return pred(ok);
    }
    return pred((o) => { expect(isNum(o), o).toBe(true); return eqv(root(Ls[i].replace("?", o), v), x); });
  }
  if (L === "2.4.1") {
    const name = (e: string) => { const x = root(e); return x === "no" ? "No solution" : x === "all" ? "Infinitely many" : "Exactly one"; };
    if (Ls.length) { const w = /no solution/.test(s) ? "No solution" : /infinitely/.test(s) ? "Infinitely many" : "Exactly one", hit = ["A", "B", "C", "D"].filter((_, i) => name(Ls[i]) === w); expect(hit.length).toBeGreaterThan(0); return pred((o) => { const h = (o.match(/\b[A-D]\b/g) ?? []).join(); return h === hit.join(); }); }
    if (/last line/.test(s)) { const m = /last line (?:is|of \w+'s solution is) (\S+) = (\S+?)[,.]? /.exec(s)!; return pred((o) => o.startsWith(/[a-z]/.test(m[1]) ? "Exactly one" : ev(m[1]) === ev(m[2]) ? "Infinitely many" : "No solution")); }
    if (/^(How many solutions does|What is the number)/.test(s)) { const n = name(eqIn(s.replace(/^How many solutions does |^What is the number of solutions of /, ""))); return pred((o) => o.startsWith(n)); }
    const w = /no solution/.test(s) ? "No solution" : /infinitely|every number/.test(s) ? "Infinitely many" : "Exactly one"; return pred((o) => name(o) === w);
  }
  if (L === "2.4.2") {
    const want = /infinitely|true for every/.test(s) ? "all" : "no";
    if (G(/^(.+) = ___ /)) return pred((o) => root(`${g[0]} = ${o}`) === want);
    const m = /^(?:For which number k does |Which number k (?:gives|makes) |For which a and b does |Which a and b make )(.+?) (?:have |no solution|true for)/.exec(s); expect(m, s).not.toBeNull(); const e = m![1];
    const sub = (o: string) => { const w: Record<string, number> = {}; if (/^a = /.test(o)) for (const p of o.split(", ")) w[p[0]] = ev(p.slice(4)); else w.k = ev(o); const f = (t: string, x: number) => ev(t, { ...w, x }), [l, r] = e.split(" = "), d0 = f(l, 0) - f(r, 0), d1 = f(l, 1) - f(r, 1); return abs(d1 - d0) < 1e-9 ? (abs(d0) < 1e-9 ? "all" : "no") : "one"; };
    return pred((o) => sub(o) === want);
  }
  if (L === "2.5.1") {
    const n = nums();
    if (/^Four/.test(s) || /^In which proportional/.test(s)) { const rate = (o: string) => { if (/^y = /.test(o)) return prop(line(o)); if (/line through/.test(o)) return prop(optLine(o)); let m = /^([\d.]+) of y for every ([\d.]+) of x$/.exec(o); if (m) return Number(m[1]) / Number(m[2]); m = /^x: (.+); y: (.+)$/.exec(o)!; const [x, y] = [m[1], m[2]].map((t) => t.split(", ").map(Number)); expect(x.every((c, i) => near(y[i] / c, y[0] / x[0])), o).toBe(true); return y[0] / x[0]; }, all = [q.answer, ...bad].map(rate), t = /smallest|slowly/.test(s) ? Math.min(...all) : Math.max(...all); worked(rest); return pred((o) => near(rate(o), t)); }
    if (pic) { const A = pic.kind === "rtab" ? prop(tableLine()) : prop(one()), B = prop(line(eqIn(s.replace(/^.*?(?=y = )/, "")))); if (G(/x = (\d+)\?/)) return val(abs(A - B) * Number(g[0])); expect(near(A, B)).toBe(false); return text(`${A > B ? "A" : "B"}, by ${Number(abs(A - B).toFixed(6))}`); }
    if (G(/^(\w+) cycles (\d+) \w+ in (\d+) hours, always at the same speed\. (\w+)'s distance is d = (\d+)h/)) { const a = Number(g[1]) / Number(g[2]), b = Number(g[4]), d = abs(a - b); return text(`${a > b ? g[0] : g[3]}, by ${d} ${us ? "mile" : "kilometer"}${d === 1 ? "" : "s"} an hour`); }
    const [w, t, k, T] = n; return val(abs(w / t - k) * T, () => expect(/pump A (is ahead|move)|is pump A/.test(s.split(". ").pop()!) ? w / t > k : w / t < k, s).toBe(true));
  }
  if (L === "2.5.2") {
    const n = nums();
    if (/^(Which pack|Compare the unit)/.test(s)) { const pr = (o: string) => { const m = /^(\d+) for \$([\d.]+)$/.exec(o)!; return Number(m[2]) / Number(m[1]); }, all = [q.answer, ...bad].map(pr), t = /lowest|least/.test(s) ? Math.min(...all) : Math.max(...all); return pred((o) => near(pr(o), t)); }
    if (/seconds/.test(s)) return val((n[1] * 60) / n[0]);
    if (/an hour|per hour/.test(s) && / skates /.test(s)) return val(n[0] / n[1]);
    if (/per second/.test(s)) return val((n[0] * 3600) / n[2]);
    if (/per hour|one hour/.test(s)) return val((n[0] / n[1]) * 60);
    if (/both|Both/.test(s)) return val((n[0] / n[1] + n[2] / n[3]) * n[4]);
    return null;
  }
  if (L === "2.5.3") {
    if (G(/\((\d+), (\d+)\) is on y = kx|y = kx through \((\d+), (\d+)\)/)) { const k = prop(one()), p = Number(g[1]) / Number(g[0]); expect(/greater/.test(s) ? p > k : p < k, s).toBe(true); return val(abs(p - k)); }
    if (G(/y is (\S+) for x = (\S+)\. What is y for x = (\S+)\?/)) return val((ev(g[0]) / ev(g[1])) * ev(g[2]));
    if (G(/The points \((\S+), (\S+)\) and \((\S+), y\)/)) return val((ev(g[1]) / ev(g[0])) * ev(g[2]));
    return val(prop(pic?.kind === "rtab" ? tableLine() : one()));
  }
  if (L === "2.5.4") {
    if (pic?.kind !== "plane") return null; const xl = pic.xl!, yl = pic.yl!, sg = (w: string) => (w === "boxes" ? "box" : w.replace(/s$/, ""));
    if (/line A/.test(s)) { expect(s).toContain(yl); expect(s).toContain(sg(xl)); return val(prop(named("A")) - prop(named("B")), () => expect(prop(named("A")) > prop(named("B"))).toBe(true)); }
    const k = prop(one());
    if (G(/(?:dot|point) \((\d+), (\d+)\)/)) { expect(near(Number(g[1]) / Number(g[0]), k)).toBe(true); return text(yl === "dollars" ? `$${g[1]} for ${g[0]} ${xl}` : `${g[1]} ${yl} in ${g[0]} ${xl}`); }
    if (/^Which point/.test(s)) return pred((o) => { const p = pairs(o)[0]; return p[0] === 1 && near(p[1], k); });
    if (/^Read the unit rate|belong to 1 /.test(s)) { expect(s).toContain(yl); return val(k); }
    const m = /(?:how|How) many (\w+)\b.*?(\d+) (\w+)\?/.exec(s); expect(m, s).not.toBeNull(); const n = Number(m![2]); expect([m![1], m![3]].sort()).toEqual([xl, yl].sort()); return val(m![1] === yl ? k * n : n / k);
  }
  if (L === "2.6.1" || L === "2.6.2" || L === "2.6.3" || L === "2.9.4" || L === "2.9.6") {
    if (q.optionPics && /proportional|y is |y = kx/.test(s)) { const m = G(/y is (\d+) for x = (\d+)|y = (\d+) for x = (\d+)/) ? Number(g[0]) / Number(g[1]) : ev(/slope (−?\d+(?:\/\d+)?)/.exec(s)![1]); return graph({ m, b: 0 }); }
    if (q.optionPics && G(/slope(?: is)? (−?\d+(?:\/\d+)?)/)) { const m = ev(g[0]); worked(rest); return pred((o) => near(optLine(o).m, m)); }
    if (pic?.kind === "quad4" && pic.pts.length && !pic.lns?.length) { const c = pic.pts.filter((p) => new RegExp(`\\b${p[2]}\\b`).test(s)); expect(c.length).toBe(1); return slope(c[0][1] / c[0][0]); }
    if (pic?.kind === "quad4" || pic?.kind === "plane") {
      if (/steeper/.test(s)) { const l = lines(), t = l.reduce((a, b) => (abs(b.m) > abs(a.m) ? b : a)); expect(near(abs(l[0].m), abs(l[1].m))).toBe(false); return pred((o) => { const m = /^Line ([AB]), slope (\S+)$/.exec(o)!; return m[1] === t.n && near(ev(m[2]), t.m); }); }
      if (G(/x grows by (\d+)|when x grows by (\d+)/)) return val(one().m * Number(g[0])); return slope(one().m);
    }
    if (pic?.kind === "rtab") { const l = tableLine(); if (/missing/.test(s)) { const [x, y] = table(), i = y.indexOf("?"); return val(l.m * ev(x[i]) + l.b); } return slope(l.m); }
    if (G(/x grows by (\d+), y (grows|falls) by (\d+)/)) return slope((Number(g[2]) / Number(g[0])) * (g[1] === "grows" ? 1 : -1));
    if (G(/y (increases|decreases) by (\d+) whenever x increases by (\d+)/)) return slope((Number(g[1]) / Number(g[2])) * (g[0] === "increases" ? 1 : -1));
    if (/^Two right triangles/.test(s)) { const m = /rise (\d+) and the run (\d+)/.exec(s)!, r = Number(m[1]) / Number(m[2]), n = nums()[2], run = /(has the run|its run is) \d+/.test(s.slice(m.index + m[0].length)); return val(run ? n * r : n / r); }
    if (/x: /.test(q.answer)) { const t = ev(/slope(?: is)? (−?\d+(?:\/\d+)?)/.exec(s)![1]); return pred((o) => { const m = /^x: (.+); y: (.+)$/.exec(o)!, [x, y] = [m[1], m[2]].map((c) => c.split(", ").map((e) => ev(e))), l = through([x[0], y[0]], [x[1], y[1]]); expect(x.every((c, i) => on(l, [c, y[i]])), o).toBe(true); return near(l.m, t); }); }
    if (/two points/.test(s)) { const t = ev(/slope(?: is)? (−?\d+(?:\/\d+)?)/.exec(s)![1]); return pred((o) => { const p = pairs(o); return near(through(p[0], p[1]).m, t); }); }
    if (G(/^(\d+) \w+ cost \$(\d+)/)) return slope(Number(g[1]) / Number(g[0]));
    const p = pairs(s); if (/(other point|Which point)/.test(s)) { const c = p.filter((x) => x[0] || x[1])[0]; return point(through([0, 0], c)); }
    if (p.length === 2) return slope(through(p[0], p[1]).m); if (p.length === 1) { expect(/proportional/.test(s), s).toBe(true); return slope(p[0][1] / p[0][0]); }
    return null;
  }
  if (L === "2.6.4") {
    if (/(\d*)k/.test(s) && G(new RegExp(`\\((${NUM}), (\\d*k)\\) and \\((${NUM}), (\\d*k)\\)`))) { const m = ev(/(?:slope|is) (−?\d+(?:\/\d+)?)(?: the slope|\.)/.exec(s)![1]), c = (t: string) => Number(t.replace("k", "") || 1); return val((m * (ev(g[2]) - ev(g[0]))) / (c(g[3]) - c(g[1]))); }
    const w = /\((\S+), y\)/.exec(s) ?? /\(x, (\S+)\)/.exec(s), y = s.includes(", y)"), k = ev(w![1]), p = pairs(s), l = p.length === 2 ? through(p[0], p[1]) : (() => { const m = ev(/(?:slope|is) (−?\d+(?:\/\d+)?)\. What/.exec(s)![1]); return { m, b: p[0][1] - m * p[0][0] }; })(); return val(y ? l.m * k + l.b : (k - l.b) / l.m);
  }
  if (L === "2.7.1" || L === "2.9.3") {
    if (G(/(twice|(\d+) times|(1\/\d+) of) (?:this|the) slope/) && s.includes("slope")) { const k = g[0] === "twice" ? 2 : ev(g[1]); return isLine({ m: one().m * k, b: 0 }); }
    if (G(/through \(0, (−?\d+)\)/)) return isLine({ m: one().m, b: ev(g[0]) });
    const l = G(/line ([AB])/) ? named(g[0]) : one(); if (L === "2.7.1") prop(l);
    if (pic?.kind === "plane" && pic.xl) { const m = /, ([a-z]), (?:for|after) ([a-z]) (\w+)\?/.exec(s) ?? /^([a-z]) counts the (\w+), ([a-z]) the (\w+)\./.exec(s)!, [a, b] = /^[a-z] counts/.test(s) ? [m[3], m[1]] : [m[1], m[2]]; expect(s).toContain(pic.xl); expect(s).toContain(pic.yl); for (const o of [q.answer, ...bad]) expect(o.startsWith(`${a} = `) && letter(o.slice(4)) === b, o).toBe(true); }
    return isLine(l);
  }
  if (L === "2.7.3") {
    const l = tableLine(), k = prop(l);
    if (/gives x/.test(s)) { worked(rest); return pred((o) => o.startsWith("x = ") && sameLine(line(o), { m: 1 / k, b: 0 })); }
    if (pic?.kind !== "rtab") return null; for (const o of [q.answer, ...bad]) expect(o.startsWith(`${pic.heads[1]} = `) && letter(o.slice(4)) === pic.heads[0], o).toBe(true); return isLine(l);
  }
  if (L === "2.7.2" || L === "2.9.2" || L === "2.9.5") {
    const steps = (m: number) => pred((o) => { const c = /^(\d+) (right|left), (\d+) (up|down)$/.exec(o)!; return near((Number(c[3]) * (c[4] === "up" ? 1 : -1)) / (Number(c[1]) * (c[2] === "right" ? 1 : -1)), m); });
    if (L === "2.9.5") {
      const p = pairs(s)[0]; if (/undefined/.test(s)) return pred((o) => { const l = optLine(o); return l.m === Infinity && on(l, p); });
      const m = ev(/slope (−?\d+(?:\/\d+)?)/.exec(s)![1]), l: Line = { m, b: p[1] - m * p[0] }; if (q.optionPics) return graph(l); if (/right|left/.test(q.answer)) return steps(m); if (/y-axis|y-intercept/.test(s)) return val(l.b); return point(l);
    }
    if (G(/graph of y = (\S+) ?x (?:look compared with|like, next to) y = (\S+) ?x\?/)) { const [a, b] = g.map((t) => ev(t)); expect(near(abs(a), abs(b))).toBe(false); return text(`${abs(a) > abs(b) ? "Steeper" : "Less steep"}, going ${a > 0 ? "up" : "down"}`); }
    const std = /(−?\d*)x ([+−]) (\d*)y = (−?\d+)/.exec(s), yx = /(\d*)y ([+−]) (\d*)x = 0/.exec(s), sg1 = (t: string, c: string) => (t === "+" ? 1 : -1) * Number(c || 1);
    if (std) { const a = std[1] === "" ? 1 : std[1] === "−" ? -1 : ev(std[1]), b = sg1(std[2], std[3]); expect(q.optionPics, s).toBeTruthy(); return graph({ m: -a / b, b: ev(std[4]) / b }); }
    if (yx) { expect(q.optionPics, s).toBeTruthy(); return graph({ m: -sg1(yx[2], yx[3]) / Number(yx[1] || 1), b: 0 }); }
    const m = /(−?(?:\d+)?y) = (−?(?:\d+)?(?:\/\d+)? ?x(?: [+−] \d+)?)|(−?\d*x) = (\d*y)/.exec(s); expect(m, s).not.toBeNull(); const [Y, X] = m![1] ? [m![1], m![2]] : [m![4], m![3]], k = lin(Y, "y")[0], [a, b] = lin(X, "x"), l = { m: a / k, b: b / k };
    if (q.optionPics) return graph(l); if (/right|left/.test(q.answer)) return steps(l.m); if (/y-axis/.test(s)) return pred((o) => { const p = pairs(o)[0]; return p[0] === 0 && near(p[1], l.b); });
    if (/start at|one step/.test(s)) { worked(rest); return pred((o) => { const p = pairs(o)[0]; return on(l, p) && p[0] > 0; }); } return point(l);
  }
  if (L === "2.7.4") {
    const n = nums(), last = s.split(". ").pop()!;
    if (/toward each other/.test(s)) return val(n[4] / (n[0] / n[1] + n[2] / n[3]));
    if (/^A mix/.test(s)) return val((n[0] / n[1]) * n[2]);
    const [a, b] = /^\d+ grams|^A |^\d+ ounces/.test(s) && !/kilograms|pounds of/.test(s) ? [n[0], n[1]] : [n[1], n[0]], k = a / b;
    if (/equation/.test(s)) { const v = q.answer[0], w = letter(q.answer.slice(4)); for (const o of bad) expect(o[0] === v && letter(o.slice(4)) === w, o).toBe(true); worked(rest); return pred((o) => sameLine(line(o), { m: k, b: 0 })); }
    if (n.length === 4) { const [lo, hi] = [Math.min(n[2], n[3]), Math.max(n[2], n[3])]; return val((hi - lo) / k); }
    const c = n[2], per = /ow many (minutes|kilograms|pounds|people|hours)/.test(last) && !/dollars do|[Hh]ow far|How much|How many (kilometers|miles|liters|gallons)|need, in/.test(last); return val(per ? c / k : c * k);
  }
  if (L === "2.8.1") {
    const n = nums();
    if (pic) { const l = one(); return val(/start|after 0/.test(s) ? l.b : l.m); }
    if (/^The .* changes steadily/.test(s)) { const [x1, y1, x2, y2] = n; return val(y1 - (x1 * (y2 - y1)) / (x2 - x1)); }
    if (G(/^[A-Z] = (.+?): (.+?)\. (.+)$/)) {
      const [m, b] = lin(g[0], letter(g[0])), ask = g[2];
      if (/What does the (?:number )?(\d+)/.test(ask)) { const k = Number(/What does the (?:number )?(\d+)/.exec(ask)![1]); expect(abs(m) !== b).toBe(true); return pred((o) => (k === b ? /at the start$/.test(o) : /each \w+$/.test(o))); }
      worked(rest); return pred((o) => { let c = /^After (\d+) \w+, it is (\d+)$/.exec(o); if (c) return near(m * Number(c[1]) + b, Number(c[2])); c = /^At the start, it is (\d+)$/.exec(o); if (c) return Number(c[1]) === b; c = /^It (falls|grows) by (\d+) each/.exec(o); if (c) return near(m, Number(c[2]) * (c[1] === "grows" ? 1 : -1)); c = /^It changes by (\S+) each/.exec(o)!; return near(ev(c[1]), m); });
    }
    const down = /spent|flow out|burns down/.test(s), [b, k] = /^A gift|^A tank|^A tree|^A candle|^A savings|^A taxi/.test(s) ? n : [NaN, NaN], m = down ? -k : k;
    if (/slope and/.test(s)) return pred((o) => { const c = /^Slope (\S+), y-intercept (\S+)$/.exec(o)!; return near(ev(c[1]), m) && near(ev(c[2]), b); });
    if (G(/Now the change is (−?\d+) instead of (−?\d+)/)) { expect(ev(g[1])).toBe(m); return text(ev(g[0]) > m ? "The slope grows" : "The slope gets smaller"); }
    if (/At the start, there/.test(s)) return text(/more/.test(s) ? "The y-intercept grows" : "The y-intercept gets smaller"); return null;
  }
  if (L === "2.9.1") {
    const n = nums(), down = /spent|flow out|burns down|falls by/.test(s) ? -1 : 1; let m: number, b: number;
    if (G(/(?:grows|falls) by \$?(\d+)[^.]*\. After (\d+) \w+, it is \$?(\d+)/)) { m = down * Number(g[0]); b = Number(g[2]) - m * Number(g[1]); }
    else if (/At the start it is/.test(s)) { const [y0, x, y] = n; m = (y - y0) / x; b = y0; }
    else if (/changes steadily: it is/.test(s)) { const [y1, x1, y2, x2] = n; m = (y2 - y1) / (x2 - x1); b = y1 - m * x1; }
    else { b = n[0]; m = down * n[1]; }
    if (/Which equation/.test(s)) { const V = [.../\. ([A-Z]) is .* and ([a-z]) is the number/.exec(s)!].slice(1); for (const o of [q.answer, ...bad]) expect(o.startsWith(`${V[0]} = `) && letter(o.slice(4)) === V[1], o).toBe(true); worked(rest); return pred((o) => sameLine(line(o), { m, b })); }
    const c = n[2]; return val(/After how many|does it take|How many (kilometers|miles) (is|long)/.test(s) ? (c - b) / m : b + m * c);
  }
  return null;
}
// for the Topics after this one
export { type Line, line, lin, NUM, on, optLine, type P, pairs, root, sameLine, through, worked };
