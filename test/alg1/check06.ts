// The check of Algebra 1 Topic 6 (Exponents and Exponential Functions): every question is worked out again from its words, its table or its
// graph. An expression with raised exponents and roots is read here by its own small reader and compared with several values for its
// letters; an equation is tried out; a rule is a function, compared with every point of a curve; a story is read for its start, its factor
// and its step. Every calculation in a correction is true. Nothing is taken from the generators.
import { expect } from "vitest";
import type { Question } from "../../src/math/course";
import type { CountPic } from "../../src/render/art-count";

const abs = Math.abs, eq = (a: number, b: number) => abs(a - b) <= 1e-8 * Math.max(1, abs(a), abs(b)), clean = (t: string) => t.replace(/\u00a0/g, " ").replace(/(\d),(?=\d{3}(?!\d))/g, "$1");
type F = (x: number) => number;
type P = [number, number];
type Win = Extract<CountPic, { kind: "win" }>;
type V = Record<string, number>;
const UP = "⁰¹²³⁴⁵⁶⁷⁸⁹", TOK = /\d+ \d+\/\d+|\d+(?:\.\d+)?|[⁴-⁹]√|⁻?[⁰¹²³⁴-⁹]+|[a-z√∛()+−×÷/^]/g, LET: V[] = [0, 1, 2].map((k) => Object.fromEntries([..."abcdefghijklmnopqrstuvwxyz"].map((c, i) => [c, 0.6 + ((i * 7 + 3 * k) % 11) * 0.21 + k * 0.13])));
const known = new Map<string, unknown[]>();
/** the value of an expression; NaN if it is none */
function val(t0: string, v: V = {}): number {
  let l = known.get(t0) as string[] | undefined; if (!l) { l = t0.match(TOK) ?? []; if (l.join("").replace(/ /g, "") !== t0.replace(/ /g, "")) l = []; if (known.size > 50000) known.clear(); known.set(t0, l); }
  const T = l; if (!T.length) return NaN; let i = 0, bad = false;
  const atom = (): number => {
    const t = T[i++]; if (t === undefined) { bad = true; return NaN; }
    if (t === "(") { const x = sum(); if (T[i++] !== ")") bad = true; return x; }
    if (t.endsWith("√")) { const x = atom(), n = t.length > 1 ? UP.indexOf(t[0]) : 2; return x ** (1 / n); } if (t === "∛") return Math.cbrt(atom());
    if (/^[a-z]$/.test(t)) { if (v[t] === undefined) bad = true; return v[t]; } const f = /^(\d+) (\d+)\/(\d+)$/.exec(t); if (f) return +f[1] + +f[2] / +f[3]; if (/^\d/.test(t)) return +t; bad = true; return NaN;
  };
  const pw = (): number => { let x = atom(); for (;;) { const t = T[i]; if (t === "^") { i++; if (T[i] !== "(") bad = true; x = x ** atom(); } else if (t && /^⁻?[⁰¹²³⁴-⁹]+$/.test(t)) { i++; const n = Number([...t.replace("⁻", "")].map((c) => UP.indexOf(c)).join("")); x = x ** (t[0] === "⁻" ? -n : n); } else return x; } };
  const fac = (): number => { let x = pw(); while (T[i] === "/" || (T[i] && !/^[)+−×÷^]$/.test(T[i]))) { if (T[i] === "/") { i++; x /= pw(); } else x *= pw(); } return x; };
  const prod = (): number => { const sg = () => { if (T[i] === "−") { i++; return -fac(); } return fac(); }; let x = sg(); while (T[i] === "×" || T[i] === "÷") { const o = T[i++], y = sg(); x = o === "×" ? x * y : x / y; } return x; };
  const sum = (): number => { let x = prod(); while (T[i] === "+" || T[i] === "−") { const o = T[i++], y = prod(); x = o === "+" ? x + y : x - y; } return x; };
  const x = sum(); return bad || i < T.length ? NaN : x;
}
const ltr = (e: string) => [...new Set(e.match(/[a-z]/g) ?? [])];
const same = (a: string, b: string) => LET.every((v) => { const x = val(a, v), y = val(b, v); expect(Number.isFinite(x) && Number.isFinite(y), `expressions: ${a} and ${b}`).toBe(true); return eq(x, y); });
/** every calculation of a text is true */
const RUN = /[\d(−√∛⁴-⁹=][\d.\/()+−×÷=^√∛⁻⁰¹²³⁴-⁹ ]*/g;
const worked = (t0: string) => {
  const t = t0.replace(/[.:,;?](?=\s|$)/g, " ; ").replace(/\$/g, "");
  for (const m of t.matchAll(RUN)) {
    if (!m[0].includes("=")) continue; const l = m[0].split("=").map((x) => x.trim()), b = t.slice(0, m.index).trimEnd().slice(-1), a = t[m.index! + m[0].length] ?? " ";
    if (/[A-Za-zₙ₀-₉%+×÷]/.test(b)) l.shift(); if (/[a-zA-Z%\d_]/.test(a) && !/[ ;]$/.test(m[0])) l.pop(); const x = l.filter((y) => y && !/^[+×÷]|^− |[+−×÷]$/.test(y)); if (x.length < 2 || x.some((y) => (y.match(/\(/g) ?? []).length !== (y.match(/\)/g) ?? []).length)) continue;
    for (const y of x) { const p = val(y); expect(Number.isFinite(p), `a number: ${y} in ${t0}`).toBe(true); expect(eq(p, val(x[0])), `${m[0]} in: ${t0}`).toBe(true); }
  }
};
const NUM = /^−?\d+(?:\.\d+)?(?:\/\d+)?$/, gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a), low = (t: string) => [...t.matchAll(/(\d+)\/(\d+)/g)].every((m) => gcd(+m[1], +m[2]) === 1 && +m[2] > 1);
const pairs = (t: string): P[] => [...t.matchAll(/\((−?[\d./]+), (−?[\d./]+)\)/g)].map((m) => [val(m[1]), val(m[2])]);
const rule = (t: string, v = "x"): F => { const e = t.replace(/^[a-z]\([a-z]\) = /, ""); expect(Number.isFinite(val(e, { [v]: 1 })), `a rule: ${t}`).toBe(true); return (x) => val(e, { [v]: x }); };
const sameF = (f: F, g: F) => [0, 1, 2, 3, 4.5, -1].every((x) => eq(f(x), g(x)));
/** a_n from its explicit or recursive formula: the first 9 terms */
const SUB = "₀₁₂₃₄₅₆₇₈₉", sub = (t: string) => Number([...t].map((c) => SUB.indexOf(c)).join(""));
const terms = (t: string): number[] => {
  const m = /^a₁ = (−?[\d/]+), aₙ = (.+)$/.exec(t); if (m) { const l = [val(m[1])], e = m[2].replace("aₙ₋₁", "p"); for (let i = 0; i < 8; i++) l.push(val(e, { p: l[i] })); expect(l.every(Number.isFinite), t).toBe(true); return l; }
  const e = /^aₙ = (.+)$/.exec(t); expect(e, `a formula: ${t}`).not.toBeNull(); const l = Array.from({ length: 9 }, (_, i) => val(e![1], { n: i + 1 })); expect(l.every(Number.isFinite), t).toBe(true); return l;
};
const fits = (l: number[], g: number[], at = 0) => g.every((x, i) => eq(l[i + at], x));
const nums = (t: string) => [...t.matchAll(/−?\d+(?:\.\d+)?(?:\/\d+)?/g)].map((m) => val(m[0]));
const list = (t: string) => { const m = /(?:^| )((?:−?\d+(?:\/\d+)?, ){2,}(?:−?\d+(?:\/\d+)?|…))/.exec(t); expect(m, `a list: ${t}`).not.toBeNull(); return nums(m![1]); };
const dif = (l: number[]) => l.slice(1).map((x, i) => x - l[i]), quo = (l: number[]) => l.slice(1).map((x, i) => x / l[i]), all = (l: number[]) => l.every((x) => eq(x, l[0]));
/** the factor in words, and the sentence for the time of one step */
const FAC: [RegExp, number][] = [[/doubles|twice as/, 2], [/triples/, 3], [/is halved/, 0.5], [/to a third/, 1 / 3], [/to a quarter/, 0.25], [/to a fifth/, 0.2]];
const factor = (t: string) => { const m = /(\d+) times as/.exec(t); if (m) return +m[1]; const f = FAC.find(([r]) => r.test(t)); expect(f, `a factor: ${t}`).toBeDefined(); return f![1]; };
const pctUp = (t: string) => { const m = /(gains?|gets|grows?|grew|rises?|rose|loses|falls?|fell|went down|goes up|goes down|drops) (?:by )?(\d+(?:\.\d+)?)%/.exec(t); expect(m, `a percent: ${t}`).not.toBeNull(); return (/gain|get|gr|r[io]se|up/.test(m![1]) ? 1 : -1) * +m![2]; };

export function checkT6(q0: Question, id: string): boolean | null {
  const q: Question = { ...q0, question: clean(q0.question), answer: clean(q0.answer), right: clean(q0.right), wrong: q0.wrong.map((w) => ({ option: clean(w.option), text: clean(w.text) })) };
  const s = q.question, pic = q.pic as CountPic | undefined, bad = q.wrong.map((w) => w.option), L = id.replace("/us", "").split("-")[1], rest = q.right.slice(q.answer.length), ops = [q.answer, ...bad];
  worked(rest); for (const w of q.wrong) worked(w.text.replace(rest.replace(/^\.? /, ""), ""));
  const pred = (f: (o: string) => boolean) => { expect(f(q.answer), `${s} → ${q.answer}`).toBe(true); for (const b of bad) expect(f(b), `${s} → ${b} is also right`).toBe(false); return true; };
  const num = (x: number) => { expect(Number.isFinite(x), s).toBe(true); for (const o of ops) expect(NUM.test(o), `${s}: a number ${o}`).toBe(true); expect(low(q.answer), q.answer).toBe(true); return pred((o) => eq(val(o), x)); };
  const get = (r: RegExp) => { const m = r.exec(s); expect(m, `${r} in ${s}`).not.toBeNull(); return m!.slice(1); };
  const fun = (f: F, v = "x") => pred((o) => sameF(rule(o, v), f));
  const table = () => { if (pic?.kind !== "rtab") throw new Error(`a table: ${s}`); return pic.rows.map((w) => w.map((c) => (c === "k" ? NaN : val(clean(String(c)))))); };
  const optPic = (o: string): Win => { const k = Object.keys(q.optionPics!).find((x) => clean(x) === o), p = q.optionPics![k!] as CountPic; if (p?.kind !== "win") throw new Error(`a graph: ${o}`); return p; };
  /** the curve i of a picture is the graph of f, inside its window and as far as the window goes; its dots lie on it */
  const shows = (p: Win, f: F, i = 0) => {
    const c = p.crv[i], sy = p.sy ?? 1, far = (y: number) => Math.max(0.012 * sy, abs(y) * 0.006); if (c.some(([x, y]) => abs(f(x) - y) > far(y)) || ((i ? p.pt2 : p.pts) ?? []).some(([x, y]) => !eq(f(x), y))) return false;
    for (const [x, y] of c) expect(x >= p.x[0] && x <= p.x[1] && y >= p.y[0] - 0.03 * sy && y <= p.y[1] + 0.03 * sy, `${s}: in the window`).toBe(true);
    for (let x = p.x[0]; x <= p.x[1]; x++) if (f(x) >= p.y[0] && f(x) <= p.y[1] && !(c[0][0] <= x && c[c.length - 1][0] >= x)) return false; return true;
  };
  const pics = (ok: (p: Win) => boolean) => pred((o) => { const p = optPic(o), n = pairs(o); expect(n.length > 1 && n.every((a) => p.pts!.some((b) => eq(a[0], b[0]) && eq(a[1], b[1]))), `${o}: its dots`).toBe(true); const m = /close to y = (−?\d+) on the (left|right)/.exec(o); if (m) { const e = p.crv[0][m[2] === "left" ? 0 : p.crv[0].length - 1]; expect(abs(e[1] - val(m[1])) < 0.51, `${o}: its level`).toBe(true); } return ok(p); });
  const wp = () => { if (pic?.kind !== "win") throw new Error(`a graph: ${s}`); return pic; };

  if (/^6\.1\.[13456]$/.test(L)) {
    if (/What is k\?|Which number is k/.test(s)) { const [a, b] = get(/([^ ].*) = ([^ .?]+)(?=[.?])/).map((t) => t.replace(/^Which number is k in /, "")); expect(low(q.answer)).toBe(true); return pred((o) => LET.every((v) => eq(val(a, { ...v, k: val(o) }), val(b, v)))); }
    if (/exponent of [a-z] means the same|What is (?:its|the) exponent/.test(s)) { const [e] = get(/(?:Write |^)([^ ]+) (?:as one power|is a )/), x = ltr(e)[0]; expect(low(q.answer)).toBe(true); return pred((o) => { expect(NUM.test(o), o).toBe(true); return same(e, `${x}^(${o})`); }); }
    const m = /(?:What is the value of|Work out) (.+?)(?:\?|\. Which| without a)/.exec(s); if (m) return num(val(m[1]));
    const f = /^Write (.+?) as a fraction/.exec(s); if (f) return num(val(f[1]));
    const g = /^(?:Which (?:expression|power)(?: with positive exponents)? is (?:the same as|equal to)|How do you write|Write|Simplify|Divide) (.+?)(?:\?$| with(?:out)? (?:an|one|a) | as one power|[.] What|, with positive)/.exec(s); if (!g) return null;
    if (/without an exponent/.test(s)) expect(q.answer).not.toMatch(/\^/); if (/positive exponents/.test(s)) expect(q.answer).not.toMatch(/[−⁻]/); if (/one exponent|one power|with a fraction/.test(s)) expect((q.answer.match(/\^\(|[⁻²³⁴-⁹⁰¹]+/g) ?? []).length <= 1, q.answer).toBe(true);
    return pred((o) => same(o, g[1]));
  }
  if (L === "6.1.2") {
    const [A, B] = get(/(?:Solve |^Write both sides of |^)(?!Solve|Write)(.+?) = (.+?)(?=\. (?:What|Which)| with the base)/);
    if (/base \d+/.test(s)) { const b = get(/base (\d+)/)[0]; return pred((o) => { const [x, y] = o.split(" = "); expect([x, y].every((t) => t.startsWith(`${b}^(`)), o).toBe(true); return same(x, A) && same(y, B); }); }
    expect(low(q.answer)).toBe(true); return pred((o) => { expect(NUM.test(o), o).toBe(true); const x = { x: val(o) }, lg = (e: string) => { const m = /^(?:(\d+) × )?(\S+?)\^\((.+)\)$/.exec(e); return m ? Math.log(+(m[1] ?? 1)) + val(m[3], x) * Math.log(val(m[2])) : Math.log(val(e, x)); }; return eq(lg(A), lg(B)); });
  }
  if (L === "6.2.1" || L === "6.2.3" || L === "6.5.1") {
    const t = /([fg]\(x\) = .+?)(?=[?]| (?:cross|meet|goes|have|has)\b)/.exec(s)?.[1], f = t && !/a ×/.test(t) ? rule(t) : undefined;
    if (q.optionPics) return pics((p) => shows(p, f!));
    if (/y-axis/.test(s)) return pred((o) => { const [[x, y]] = pairs(o); return x === 0 && eq(f!(0), y); });
    if (/Which point|one of these points/.test(s)) return pred((o) => { const [[x, y]] = pairs(o); return eq(f!(x), y); });
    if (/What is true|Which sentence/.test(s)) return pred((o) => { const m = /^It (rises|falls) from left to right and stays (above|below) the x-axis$/.exec(o)!; expect(m, o).not.toBeNull(); return [-2, 0, 3].every((x) => f!(x + 1) > f!(x) === (m[1] === "rises") && f!(x) > 0 === (m[2] === "above")); });
    if (/What is f\(\d+\)/.test(s)) { const p = wp(), y0 = p.pts!.find((c) => c[0] === 0)![1], y1 = p.pts!.find((c) => c[0] === 1)![1], g: F = (x) => y0 * (y1 / y0) ** x; expect(shows(p, g)).toBe(true); return num(g(+get(/f\((\d+)\)\?/)[0])); }
    if (/same graph as/.test(s)) return pred((o) => sameF(rule(o), f!));
    if (/y-values|range/.test(s)) { const e = [f!(-60), f!(60)].sort((a, b) => abs(a) - abs(b)), k = e[0], up = e[1] > k; return pred((o) => { const m = /^y ([<>≤≥]) (−?\d+)$/.exec(o)!; expect(m, o).not.toBeNull(); return abs(val(m[2]) - k) < 1e-6 && m[1] === (up ? ">" : "<"); }); }
    const p = wp(), c = /curve ([AB])/.exec(s); for (const o of ops) expect(o.length < 26, o).toBe(true);
    expect((p.pts ?? []).length > 1 && p.pts!.every(([, y]) => eq(y / (p.sy ?? 1), Math.round(y / (p.sy ?? 1)))), `${s}: dots on the grid`).toBe(true);
    return pred((o) => shows(p, rule(o), c?.[1] === "B" ? 1 : 0));
  }
  if (L === "6.2.2") {
    if (pic) { const [xs, ys] = table(); return pred((o) => { const f = rule(o); return xs.every((x, i) => eq(f(x), ys[i])); }); }
    const v = [...s.matchAll(/f\((\d+)\) = (\d+)/g)].map((m): P => [+m[1], +m[2]]); expect(v.length).toBe(2); return pred((o) => { const f = rule(o); return v.every(([x, y]) => eq(f(x), y)); });
  }
  if (L === "6.2.4") {
    if (/\$/.test(s)) { const n = [...s.matchAll(/\$(\d+)/g)].map((m) => +m[1]), b = factor(s.split(". ")[1]); let w = 1; while (n[2] * b ** (w - 1) <= n[0] + n[1] * (w - 1)) w++; return num(w); }
    if (pic) { const [, f, g] = table(), n = +get(/g\((\d+)\) − f\(\1\)/)[0]; expect(all(dif(f)) && all(quo(g))).toBe(true); return num(g[0] * (g[1] / g[0]) ** n - f[0] - n * (f[1] - f[0])); }
    if (/average rate/.test(s)) { const f = rule(get(/f\(x\) = (.+?)(?:\. How| multiplied)/)[0]), r = [...s.matchAll(/x = (\d+) to x = (\d+)/g)].map((m) => (f(+m[2]) - f(+m[1])) / (+m[2] - +m[1])); return num(/How many times/.test(s) ? r[0] / r[1] : r[1] / r[0]); }
    if (/From which/.test(s)) { const [g, f] = get(/is (.+?) greater than (.+?)\?/).map((t) => rule(t)); let x = 0; while (g(x) <= f(x)) x++; for (let y = x; y < x + 9; y++) expect(g(y) > f(y)).toBe(true); return num(x); }
    const f = rule(get(/f\(x\) = (.+?)(?=,? (?:and|to)\b)/)[0]), g = rule(get(/g\(x\) = (.+?)(?=[.?]| at x)/)[0]);
    if (/first whole number/.test(s)) { let x = 0; while (g(x) <= f(x)) x++; return num(x); }
    if (/grows by 1/.test(s)) return pred((o) => { const m = /^f\(x\) (grows by|is multiplied by) (\d+), and g\(x\) (grows by|is multiplied by) (\d+)$/.exec(o)!; expect(m, o).not.toBeNull(); const ok = (h: F, w: string, k: number) => [0, 1, 4].every((x) => eq(h(x + 1), w === "grows by" ? h(x) + k : h(x) * k)); return ok(f, m[1], +m[2]) && ok(g, m[3], +m[4]); });
    const n = +(/at x = (\d+)/.exec(s)?.[1] ?? get(/[fg]\((\d+)\)\?/)[0]); if (/How much greater/.test(s)) expect(g(n) > f(n), s).toBe(/greater is g/.test(s)); return num(abs(g(n) - f(n)));
  }
  if (L === "6.2.5") {
    if (q.optionPics) return pics((p) => { const y = [...p.pts!].sort((a, b) => a[0] - b[0]); expect(all(dif(y.map((c) => c[0])))).toBe(true); const e = y.every((c) => c[1] > 0) && all(quo(y.map((c) => c[1]))) && !all(dif(y.map((c) => c[1]))); if (e) expect(shows(p, (x) => y[0][1] * (y[1][1] / y[0][1]) ** (x - y[0][0]))).toBe(true); return e; });
    if (/x = 0, 1, 2, 3/.test(s)) { const e = /exponential/.test(s); return pred((o) => { const l = nums(o); expect(l.length).toBe(4); return e ? all(quo(l)) : all(dif(l)); }); }
    if (/What is k|number k/.test(s)) { const [, y] = table(), e = /exponential/.test(s); return pred((o) => { const l = [y[0], val(o), y[2]]; return e ? all(quo(l)) : all(dif(l)); }); }
    const p: P[] = pic?.kind === "win" ? pic.pts! : (([x, y]) => x.map((v, i): P => [v, y[i]]))(table());
    return pred((o) => { if (o === "Neither of the two") return false; const m = /^(Linear, rate|Exponential, factor) (.+)$/.exec(o)!; expect(m, o).not.toBeNull(); const k = val(m[2]), f: F = m[1][0] === "L" ? (x) => p[0][1] + k * (x - p[0][0]) : (x) => p[0][1] * k ** (x - p[0][0]); return p.every(([x, y]) => eq(f(x), y)) && (pic?.kind !== "win" || shows(pic, f)); });
  }
  if (L === "6.2.6") {
    if (/say\?|sentence fits/.test(s)) { const f = rule(get(/f\(t\) = (.+?)(?= gives|\. Which)/)[0], "t"); return pred((o) => { const m = /^There are (\d+) at first, and the number (.+?) (?:every (\d+ )?(\w+?)s?|(\d+) times each \w+)$/.exec(o)!; expect(m, o).not.toBeNull(); const b = factor(m[2]), st = m[5] ? 1 / +m[5] : +(m[3] ?? 1); return sameF(f, (t) => +m[1] * b ** (t / st)); }); }
    const st = /(\d+) (?:hour|day|month|year)s after the start|(\d+) (?:hour|day|month|year)s after its start/.exec(s);
    if (st) { const n = +(st[1] ?? st[2]), v = +get(/(?:there are|has) (\d+)/)[0], b = factor(s); return fun((t) => v * b ** (t - n), "t"); }
    const [a] = nums(s), l = /, and (\d+) \w+s? later (\d+)\./.exec(s); if (l) return fun((t) => a * (+l[2] / a) ** (t / +l[1]), "t");
    const n = +(/every (\d+)/.exec(s)?.[1] ?? 1), b = factor(s.replace(/every \d+/, "")); return fun((t) => a * b ** (t / n), "t");
  }
  if (L === "6.3.1") {
    if (/half/i.test(s)) {
      if (/(?:After how many|How many) (?:hours|days|years|minutes)/.test(s)) { const h = +(/(?:half-life (?:of a substance is|of)|Every) (\d+)/.exec(s)![1]), u = /(\d+) (?:liters|gallons)\b.*?(\d+) (?:liters|gallons)/.exec(s) ?? /only (\d+) of (\d+)/.exec(s) ?? /from (\d+) \w+ to (\d+)/.exec(s)!, [a, b] = [+u[1], +u[2]].sort((x, y) => y - x); return num(h * Math.log2(a / b)); }
      const a = +get(/(?:has|there are) (\d+) (?:grams|ounces)/)[0], h = +get(/(?:half-life is|every) (\d+)/)[0], t = +get(/after (\d+)/)[0]; return num(a / 2 ** (t / h));
    }
    const p = pctUp(s), k = 1 + p / 100; if (/f\(t\)|Which function/.test(s)) return fun((t) => nums(s)[0] * k ** t, "t");
    if (/at the start|at first/.test(s)) { const v = +get(/(?:Now it is|, to) (\d+)/)[0]; return num(Math.round((v / k ** 2) * 1e6) / 1e6); }
    const n = +get(/after (\d+)/)[0]; return num(Math.round(nums(s)[0] * k ** n * 1e6) / 1e6);
  }
  if (L === "6.3.2") {
    const $ = Number(/\$(\d+)/.exec(s)?.[1]);
    if (/By which percent|Which rate/.test(s)) { const h = +get(/(\d+)%/)[0]; return pred((o) => { expect(o.endsWith("%"), o).toBe(true); return eq(val(o.slice(0, -1)), ((1 + h / 100) ** 2 - 1) * 100); }); }
    const p = +get(/(\d+)%/)[0] / 100, y = +(/(?:after|in|for) (\d+) years?/.exec(s)?.[1] ?? NaN), n = /twice a year|two parts/.test(s) ? 2 : /4 times a year/.test(s) ? 4 : /every month/.test(s) ? 12 : 1; expect(y > 0, s).toBe(true);
    const A = $ * (1 + p / n) ** (n * y); if (/more/.test(s)) return num(Math.round((A - $ * (1 + p * y)) * 1e6) / 1e6);
    if (/How many dollars/.test(s)) return num(Math.round(A * 1e6) / 1e6); return pred((o) => eq(val(o), A));
  }
  if (L === "6.3.3") {
    if (/percent.*(?:each|one) step\?/.test(s)) { const f = [...s.matchAll(/f\((\d)\) = (\d+)/g)].map((m) => +m[2]), [a, b] = f.length ? f : nums(/from (\d+) to (\d+)/.exec(s)![0]); expect(b > a, s).toBe(/grow/.test(s)); return num(Math.round(abs(Math.sqrt(b / a) - 1) * 1e8) / 1e6); }
    if (/multiplied\?|yearly factor/.test(s)) return num(1 + (/grows|up/.test(s) ? 1 : -1) * Number(get(/by (\d+(?:\.\d+)?)%/)[0]) / 100);
    const e = get(/(\d+ × [\d.()\/]+\^\(t\))/)[0], b = val(e, { t: 1 }) / val(e, { t: 0 });
    if (/half year|4 months/.test(s)) { const k = b ** (/half/.test(s) ? 1 / 2 : 1 / 3); expect(k > 1, s).toBe(/grow/.test(s)); return pred((o) => abs(val(o.slice(0, -1)) - abs(k - 1) * 100) < 1e-6); }
    return pred((o) => { const m = /^(Growth|Decay) of ([\d.]+)%$/.exec(o); if (m) return eq(b, 1 + ((m[1] === "Growth" ? 1 : -1) * +m[2]) / 100); const w = /^It (grows|falls) by (\S+) of its value$/.exec(o)!; expect(w, o).not.toBeNull(); return eq(b, 1 + (w[1] === "grows" ? 1 : -1) * val(w[2])); });
  }
  if (L === "6.3.4") {
    const kind = (l: number[]) => `${all(dif(l)) ? "linear" : all(quo(l)) ? "exponential" : "?"} ${l[1] > l[0] ? "growth" : "decay"}`, say = (t: string) => { const m = / (goes up|rises|grows|goes down|falls|shrinks) by (\S+)(?: of what it was before)? each/.exec(t)!; expect(m, t).not.toBeNull(); return `${/%|\//.test(m[2]) ? "exponential" : "linear"} ${/up|rises|grows/.test(m[1]) ? "growth" : "decay"}`; };
    if (/^Which (?:of these is|sentence describes) (?:linear|exponential)/.test(s)) { const [k] = get(/((?:linear|exponential) (?:growth|decay))/); return pred((o) => say(o) === k); }
    if (/f\(t\) =/.test(s)) { const f = rule(get(/f\(t\) = ([^?]+?)(?=\. How|\?)/)[0], "t"); return pred((o) => { const m = /^It (grows|falls) by (\d+)(%?) in each step$/.exec(o)!, g = m[1] === "grows" ? 1 : -1; expect(m, o).not.toBeNull(); return [0, 1, 3].every((t) => eq(f(t + 1), m[3] ? f(t) * (1 + (g * +m[2]) / 100) : f(t) + g * +m[2])); }); }
    if (/sentence is true|What does the table show/.test(s)) { const [t, y] = table(), W = (w: string) => { const m = /(multiplied|divided) by (\d+)/.exec(w); return m ? (m[1] === "divided" ? 1 / +m[2] : +m[2]) : factor(w); }; return pred((o) => { const e = /^It (.+?) (?:(\d+) times )?every (?:(\d+) )?\w+$/.exec(o)!; expect(e, o).not.toBeNull(); const st = +(e[3] ?? 1) / +(e[2] ?? 1), g = /(grows|falls) by (\d+)$/.exec(e[1]); return t.every((x, i) => eq(y[i], g ? y[0] + ((g[1] === "grows" ? 1 : -1) * +g[2] * (x - t[0])) / st : y[0] * W(e[1]) ** ((x - t[0]) / st))); }); }
    let k: string; if (pic?.kind === "win") { k = kind(pic.pts!.map((c) => c[1])); const [a, b] = pic.pts!; expect(shows(pic, k.startsWith("linear") ? (x) => a[1] + (b[1] - a[1]) * (x - a[0]) : (x) => a[1] * (b[1] / a[1]) ** (x - a[0])), s).toBe(true); } else if (pic) k = kind(table()[1]); else k = say(s);
    return pred((o) => o.toLowerCase() === k);
  }
  if (L === "6.3.5") {
    if (/both/.test(s)) { const n = nums(s); return fun((t) => n[0] + n[1] * t + n[2] * (1 + n[3] / 100) ** t, "t"); }
    const w = /(\d+)(?: \w+)? after 1 \w+ and (\d+) after 3/.exec(s) ?? /website has (\d+) \w+, and after 3 \w+ (\d+)/.exec(s); if (w) { const k = Math.sqrt(+w[2] / +w[1]); return fun((t) => (+w[1] / k) * k ** t, "t"); }
    const [a] = nums(s), l = /later (\d+)\. It (gains|loses) the same (percent|number)/.exec(s); if (l) { expect(+l[1] > a, s).toBe(l[2] === "gains"); return fun((t) => (l[3] === "percent" ? a * (+l[1] / a) ** t : a + (+l[1] - a) * t), "t"); }
    const m = /(gains|loses|grows|falls|rises|drops) (?:by )?(\d+(?:\/\d+)?)(%?)( of)?/.exec(s)!, g = /gains|grows|rises/.test(m[1]) ? 1 : -1, v = val(m[2]); return fun((t) => (m[3] ? a * (1 + (g * v) / 100) ** t : m[2].includes("/") ? a * (1 + g * v) ** t : a + g * v * t), "t");
  }
  if (L === "6.4.1") {
    if (/(?:Which of|One of) these sequences/.test(s)) { const g = /geometric/.test(s); return pred((o) => { const l = nums(o); expect(l.length).toBe(4); return g ? all(quo(l)) : all(dif(l)); }); }
    if (/What is k|which k/.test(s)) { const [, a, m, c] = /(\d+), (k(?: [+−] \d+)?), (\d+)/.exec(s)!, g = /geometric/.test(s); return pred((o) => { const l = [+a, val(m, { k: val(o) }), +c]; return val(o) > 0 && l[1] > 0 && (g ? all(quo(l)) : all(dif(l))); }); }
    const f = /aₙ = (.+?)\. W/.exec(s), l = f ? [1, 2, 3, 4, 5].map((n) => val(f[1], { n })) : list(s), A = all(dif(l)), G = all(quo(l));
    if (/arithmetic/.test(s)) return pred((o) => o === (A && G ? "Both" : A ? "Only arithmetic" : G ? "Only geometric" : "Neither of the two"));
    return pred((o) => { const m = /^(Arithmetic, difference|Geometric, ratio) (.+)$/.exec(o)!; expect(m, o).not.toBeNull(); return m[1][0] === "A" ? A && eq(l[1] - l[0], val(m[2])) : G && eq(l[1] / l[0], val(m[2])); });
  }
  if (/^6\.4\.[2345]$/.test(L)) {
    const rec = /recursive formula/.test(s) && L !== "6.4.4" ? true : L === "6.4.4" ? /[Ww]hich recursive|as a recursive/.test(s) : false, form = (ok: (l: number[]) => boolean) => pred((o) => { expect(o.startsWith("a₁"), o).toBe(rec); if (!rec) expect(o.includes("aₙ₋₁")).toBe(false); return ok(terms(o)); }), geo = (o: number[]) => all(quo(o));
    const giv = [...s.matchAll(/a([₁-₉]) = (−?\d+)(?!\/)/g)].map((m): P => [sub(m[1]), val(m[2])]);
    if (L === "6.4.5") {
      if (/quiz contest|apply for/.test(s)) { const a = +get(/(\d+) p/)[0], k = +get(/(?:round|after) (\d+)/)[0], b = /half/.test(s) ? 2 : /a third/.test(s) ? 3 : 4; return num(a / b ** k); }
      if (/new people/.test(s)) { const a = +(/(?:day 1, |^)(\d+) people/.exec(s)![1]), b = +get(/(\d+) new people/)[0], n = +get(/on day (\d+)\?/)[0]; return num(a * b ** (n - 1)); }
      if (/missing/.test(s)) { const [, a, e] = /(\d+), \?, \?, (\d+)/.exec(s)!; return pred((o) => { const [x, y] = nums(o); return geo([+a, x, y, +e]); }); }
      if (/first term is \d+, and each|has the first term/.test(s)) { const [a, b] = nums(s), n = /(\d+)th term/.exec(s)?.[1] ?? sub(/a([₁-₉])\?/.exec(s)![1]); return num(a * b ** (+n - 1)); }
      if (/first term|What is a₁/.test(s)) { expect(giv.length).toBe(2); const [[i, x], [j, y]] = giv; expect(j - i).toBe(1); return num(x / (y / x) ** (i - 1)); }
      const l = list(s); expect(geo(l), s).toBe(true); if (/its place|which n/.test(s)) { const v = +(/(?:is|=) (\d+)[.?]/.exec(s)![1]); return pred((o) => eq(l[0] * (l[1] / l[0]) ** (val(o) - 1), v)); } return num(l[l.length - 1] * (l[1] / l[0]));
    }
    if (/= k × aₙ₋₁/.test(s)) { const a = giv.find((g) => g[0] === 1)![1], m = /term a([₂-₉]) is (−?\d+)/.exec(s)!; const x = sub(m[1]); return pred((o) => { const k = val(o); return eq(a * k ** (x - 1), val(m[2])) && (eq(k, val(q.answer)) || !eq(k, -val(q.answer))); }); }
    if (pic) { const [n, t] = table(); return form((l) => geo(l) && fits(l, t, n[0] - 1)); }
    if (/^On day 1|^A shop sells/.test(s)) { const a = +get(/(\d+) (?:people|lamps)/)[0], b = factor(s); return form((l) => l[0] === a && all(quo(l)) && eq(l[1], a * b)); }
    if (/2nd term/.test(s)) { const m = /2nd term (?:of a geometric sequence is )?(−?\d+), and the 5th term is (−?\d+)/.exec(s)!; return form((l) => geo(l) && eq(l[1], val(m[1])) && eq(l[4], val(m[2]))); }
    if (/starts with/.test(s)) { const g = list(s); expect(geo(g), s).toBe(true); return form((l) => geo(l) && fits(l, g)); }
    if (/same ratio everywhere|In a geometric/.test(s)) { expect(giv.length).toBe(2); return form((l) => geo(l) && giv.every(([i, x]) => eq(l[i - 1], x))); }
    const w = /a₁ = (−?[\d/]+), aₙ = [^ ]+ × aₙ₋₁/.exec(s), st = /aₙ = (\d+) × aₙ₋₁/.exec(s);
    if (w) { const g = terms(w[0]), n = /(?:is|What is) a([₂-₉])(?: in|\?)/.exec(s); return n ? num(g[sub(n[1]) - 1]) : form((l) => fits(l, g)); }
    if (st) { const [[i, x]] = giv; return form((l) => eq(l[i - 1], x) && all(quo(l)) && eq(l[1] / l[0], +st[1])); }
    const e = /(aₙ = .+?)(?=\?|\. Which| as a| can be)/.exec(s); if (!e) return null; const g = terms(e[1]); return form((l) => fits(l, g));
  }
  return null;
}
// for the check of Topic 7: the reader of expressions, two expressions compared, the calculations of a correction
export { clean, LET, same, val, worked };
