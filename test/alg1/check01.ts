// The check of Algebra 1 Topic 1: every question is worked out again from its words and its picture, with an evaluator of its own.
// An equation, an inequality, "a and b", "a or b", a graph (`ray`) and the words of a graph are all read as a set of numbers;
// two sets are compared at their borders, between them and far outside, so that open and closed circles count.
import { expect } from "vitest";
import type { Question } from "../../src/math/course";
import { worked as worked2 } from "../g8/check02";

const abs = Math.abs, BAR = "\u0305", UPS = "⁰¹²³⁴⁵⁶⁷⁸⁹", NB = "\u00a0";
const clean = (t: string) => t.replace(/\u00a0/g, " ").replace(/(\d),(?=\d{3}(?!\d))/g, "$1");
const eq = (a: number, b: number) => abs(a - b) <= 1e-7 * Math.max(1, abs(a) / 100);
const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : abs(a));
/** every calculation without letters is true (not the ones a text calls false) */
const worked = (t: string) => { if (!/[A-Z][ =]|[ =][A-Z]\b/.test(t.replace(/(?:^|[.:] )[A-Z]/g, ""))) worked2(t.replace(/\S+ = \S+ is (?:left, and that is )?never true/g, "").replace(/−?\d+ = −?\d+\. That is never true/g, "")); };
type Env = Record<string, number>;
type Fn = (x: Env) => number;

// ---- expressions: read with one rule for "side by side", one for × ÷, one for + −; |…| from outside in ----
const TOK = new RegExp(`\\d+ \\d+/\\d+|\\d*\\.?\\d*(?:\\d${BAR})+|\\d+(?:\\.\\d+)?|[${UPS}]+|[A-Za-zπ√()|+−×÷/]`, "g"), FNS = new Map<string, Fn | null>();
const number = (t: string): number => {
  const m = /^(\d+) (\d+)\/(\d+)$/.exec(t); if (m) return +m[1] + +m[2] / +m[3];
  if (t.includes(BAR)) { const r = [...t.matchAll(new RegExp(`(\\d)${BAR}`, "g"))].map((x) => x[1]).join(""), h = t.slice(0, t.indexOf(BAR) - 1), d = (h.split(".")[1] ?? "").length; return Number(h.endsWith(".") ? `${h}0` : h) + Number(r) / (10 ** r.length - 1) / 10 ** d; }
  return Number(t);
};
/** undefined if the text is no expression */
const fnOf = (e: string): Fn | undefined => {
  const old = FNS.get(e); if (old !== undefined) return old ?? undefined;
  const l = e.match(TOK) ?? []; let i = 0, inBar = 0, ok = l.length > 0 && l.join("").replace(/ /g, "") === e.replace(/ /g, "");
  const fail = (): Fn => { ok = false; return () => NaN; };
  const one = (): Fn => {
    const t = l[i++]; if (t === undefined) return fail(); let f: Fn;
    if (t === "(") { const b = inBar; inBar = 0; f = add(); inBar = b; if (l[i++] !== ")") return fail(); }
    else if (t === "|") { inBar++; const g = add(); inBar--; if (l[i++] !== "|") return fail(); f = (x) => abs(g(x)); }
    else if (t === "√") { const g = one(); return (x) => Math.sqrt(g(x)); }
    else if (t === "π") f = () => Math.PI; else if (/^[A-Za-z]$/.test(t)) f = (x) => x[t]; else if (/^[\d.]/.test(t)) { const n = number(t); f = () => n; } else return fail();
    if (l[i] && UPS.includes(l[i][0])) { const n = Number([...l[i++]].map((c) => UPS.indexOf(c)).join("")), g = f; f = (x) => g(x) ** n; } return f;
  };
  const stop = (t: string | undefined) => t === undefined || "+−×÷)".includes(t) || (t === "|" && inBar > 0);
  const side = (): Fn => { let f = one(); while (!stop(l[i])) { const g = f; if (l[i] === "/") { i++; const h = one(); f = (x) => g(x) / h(x); } else { const h = one(); f = (x) => g(x) * h(x); } } return f; };
  const mul = (): Fn => { const m = l[i] === "−"; if (m) i++; let f = side(); while (l[i] === "×" || l[i] === "÷") { const o = l[i++], g = f, h = side(); f = o === "×" ? (x) => g(x) * h(x) : (x) => g(x) / h(x); } const k = f; return m ? (x) => -k(x) : k; };
  const add = (): Fn => { let f = mul(); while (l[i] === "+" || l[i] === "−") { const o = l[i++], g = f, h = mul(); f = o === "+" ? (x) => g(x) + h(x) : (x) => g(x) - h(x); } return f; };
  const f = ok ? add() : undefined, r = ok && i === l.length ? f : undefined; if (FNS.size > 20000) FNS.clear(); FNS.set(e, r ?? null); return r;
};
const ev = (e: string, x: Env = {}): number => { const f = fnOf(e); expect(f, `an expression: ${e}`).toBeDefined(); return f!(x); };
const isE = (e: string) => fnOf(e) !== undefined;
const ENV: Env[] = [3, 5, 7].map((s) => Object.fromEntries([..."abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ"].map((c, i) => [c, 0.7 + (abs(Math.sin((i + 1) * (s + 1) * 12.9898) * 43758.5453) % 1) * 2])));
const same = (a: string, b: string) => ENV.every((x) => { const p = ev(a, x), q = ev(b, x); return abs(p - q) < 1e-9 * Math.max(1, abs(p)); });
const simple = (t: string) => { const m = /^−?(?:\d+ )?(\d+)\/(\d+)$/.exec(t); return !m || (gcd(+m[1], +m[2]) === 1 && +m[2] > 1 && (!t.includes(" ") || +m[1] < +m[2])); };
const rat = (x: number) => { for (let d = 1; d < 700; d++) if (abs(x * d - Math.round(x * d)) < 2e-12 * d) return true; return false; };
const rational = (t: string) => { if (t.endsWith("…")) { expect(/^\d\.(\d)(\d)\1\2\2\1\2\2\2…$/.test(t), t).toBe(true); return false; } return rat(ev(t)); };

// ---- sets of numbers ----
const REL = / (<|>|≤|≥|=) /;
type Tr = { f: (x: number) => boolean; at: number[] };
const letterOf = (t: string) => { const l = [...new Set(t.replace(/\b(or|and|Only)\b/g, "").match(/[a-z]/g) ?? [])]; return l.length === 1 ? l[0] : undefined; };
const cmp = (a: number, w: string, b: number) => (eq(a, b) ? "≤≥=".includes(w) : w === "<" || w === "≤" ? a < b : w === "=" ? false : a > b);
const TRS = new Map<string, Tr>();
/** "2x + 1 < 7 or x ≥ 5", "−1 < x ≤ 4", "|x − 2| = 3", "No number" as a set of numbers */
const setOf = (t: string): Tr => {
  const old = TRS.get(t); if (old) return old; const v = letterOf(t) ?? "x", at: number[] = [];
  const atom = (l: string, w: string, r: string) => {
    const f = fnOf(l), g = fnOf(r); expect(f && g, `an inequality or equation: ${t}`).toBeTruthy(); const d = (x: number) => f!({ [v]: x }) - g!({ [v]: x }), k = [...`${l} ${r}`.matchAll(/\|([^|]+)\|/g)].map((m) => { const b = ev(m[1], { [v]: 0 }), a = ev(m[1], { [v]: 1 }) - b; return -b / a; });
    const c = k[0] ?? 0; expect(k.length < 2, t).toBe(true); for (const s of [-1, 1]) { const m = d(c + s) - d(c); expect(abs(d(c + 3 * s) - d(c) - 3 * m) < 1e-6, `straight on both sides: ${t}`).toBe(true); if (abs(m) > 1e-9) { const x = -d(c) / m; if (x >= -1e-9) at.push(c + s * x); if (!k.length) at.push(c + s * x); } } at.push(c);
    return (x: number) => cmp(f!({ [v]: x }), w, g!({ [v]: x }));
  };
  const chain = (e: string) => { const m = /^Only (.*)$/.exec(e), p = (m ? m[1] : e).split(REL); expect(p.length > 2 && p.length % 2 === 1, `an inequality or equation: ${e} in ${t}`).toBe(true); const fs: ((x: number) => boolean)[] = []; for (let i = 1; i < p.length; i += 2) fs.push(atom(p[i - 1], p[i], p[i + 1])); return (x: number) => fs.every((f) => f(x)); };
  const both = (e: string) => { const l = e.split(" and ").map(chain); return (x: number) => l.every((f) => f(x)); };
  const f = t === "No number" ? () => false : t === "Every number" ? () => true : (() => { const l = t.split(" or ").map(both); return (x: number) => l.some((g) => g(x)); })();
  const out = { f, at }; if (TRS.size > 5000) TRS.clear(); TRS.set(t, out); return out;
};
const sameSet = (a: string, b: string) => {
  const A = setOf(a), B = setOf(b), p = [...A.at, ...B.at, 0].sort((x, y) => x - y), q = [p[0] - 50, p[0] - 1.5, ...p.flatMap((x, i) => (i && x - p[i - 1] > 1e-6 ? [(x + p[i - 1]) / 2, x] : [x])), p[p.length - 1] + 1.5, p[p.length - 1] + 50];
  return q.every((x) => A.f(x) === B.f(x));
};
/** the integers of a set between −200 and 200 */
const ints = (t: string) => { const s = setOf(t); return Array.from({ length: 401 }, (_, i) => i - 200).filter((x) => s.f(x)); };
type RayP = { kind: string; lo: number; hi: number; den?: number; at: number; open: boolean; dir: number; to?: [number, boolean]; or?: { at: number; open: boolean; dir: number } };
/** a graph as an inequality with x */
const ofPic = (p: RayP): string => {
  expect(p.kind).toBe("ray"); const d = p.den ?? 1, n = (k: number) => { expect(k > p.lo && k < p.hi, "the circle stands inside the picture").toBe(true); const g = gcd(k, d); return `${k < 0 ? "−" : ""}${abs(k) / g}${d / g > 1 ? `/${d / g}` : ""}`; };
  const ray = (q: { at: number; open: boolean; dir: number }) => `x ${q.dir === 0 ? "=" : `${q.dir > 0 ? ">" : "<"}`.replace(/[<>]/, (c) => (q.open ? c : c === "<" ? "≤" : "≥"))} ${n(q.at)}`;
  return `${p.to ? `${n(p.at)} ${p.open ? "<" : "≤"} x ${p.to[1] ? "<" : "≤"} ${n(p.to[0])}` : ray(p)}${p.or ? ` or ${ray(p.or)}` : ""}`;
};
/** the words of a graph as an inequality with x */
const ofWords = (t: string): string => t.split("; ").map((s) => {
  let m = /^point at (\S+)$/i.exec(s); if (m) return `x = ${m[1]}`; m = /^(open|closed) circle at (\S+), arrow to the (left|right)$/i.exec(s); if (m) return `x ${m[3] === "left" ? (/open/i.test(m[1]) ? "<" : "≤") : /open/i.test(m[1]) ? ">" : "≥"} ${m[2]}`;
  m = /^(open|closed) circle at (\S+), (open|closed) circle at (\S+), line between(?: them)?$/i.exec(s); expect(m, `the words of a graph: ${t}`).not.toBeNull(); return `${m![2]} ${/open/i.test(m![1]) ? "<" : "≤"} x ${/open/i.test(m![3]) ? "<" : "≤"} ${m![4]}`;
}).join(" or ");
const asX = (t: string) => { const v = letterOf(t); return v && v !== "x" ? t.replace(new RegExp(`(?<![A-Za-z])${v}(?![A-Za-z])|(?<=\\d)${v}(?![A-Za-z])`, "g"), "x") : t; };

/** the equations and inequalities of a text (they hold together with no-break spaces); "a or b" and "a and b" stay one */
const rels = (raw: string): string[] => {
  const w = raw.split(/[ \n]/), out: { t: string; i: number; j: number }[] = [];
  for (let i = 0; i < w.length; i++) { let t = w[i]; const i0 = i; while (/[=<>≤≥]$/.test(t) && i + 1 < w.length) t += NB + w[++i]; if (/[=<>≤≥]/.test(t)) out.push({ t: t.replace(/[.?,:;”]+$/, ""), i: i0, j: i }); }
  const j: string[] = []; let p = -9; for (const o of out) { if ((w[o.i - 1] === "or" || w[o.i - 1] === "and") && p === o.i - 2) j[j.length - 1] += ` ${w[o.i - 1]} ${o.t}`; else j.push(o.t); p = o.j; } return j.map(clean);
};
const solve = (e: string): number | "no" | "all" => { const v = letterOf(e)!, [l, r] = e.split(" = "), g = (x: number) => ev(l, { [v]: x }) - ev(r, { [v]: x }), b = g(0), a = g(1) - b; expect(abs(g(3) - 3 * a - b) < 1e-7, `linear: ${e}`).toBe(true); return abs(a) < 1e-9 ? (abs(b) < 1e-7 ? "all" : "no") : -b / a; };

const CLASS = ["Natural numbers", "Whole numbers", "Integers", "Rational numbers"], cls = (x: number) => (abs(x - Math.round(x)) < 1e-9 ? (x > 0.5 ? 0 : x > -0.5 ? 1 : 2) : 3);
const KIND: Record<string, (x: number, r: boolean) => boolean> = { natural: (x, r) => r && cls(x) < 1, whole: (x, r) => r && cls(x) < 2, integer: (x, r) => r && cls(x) < 3, rational: (_, r) => r, irrational: (_, r) => !r, real: () => true, negative: (x) => x < 0 };
const SAMPLE: [number, boolean][] = [...[3, 1, 0, -4, 2.5, -1 / 3].map((x): [number, boolean] => [x, true]), ...[Math.SQRT2, -Math.sqrt(3), Math.PI].map((x): [number, boolean] => [x, false])];
const kindOf1 = (w: string) => { const k = Object.keys(KIND).find((n) => new RegExp(`(^|\\b)${n}`).test(w)); expect(k, w).toBeDefined(); return KIND[k!]; };
const claim = (t: string): boolean => { if (t === "Every square root is irrational") return !rat(Math.sqrt(9)); let m = /^(Every|No) (\w+)(?: number)? is (?:an? )?(\w+)/.exec(t); if (m) return SAMPLE.every(([x, r]) => !kindOf1(m![2])(x, r) || kindOf1(m![3])(x, r) === (m![1] === "Every")); m = /^Some (\w+)(?: numbers)? are (not )?(\w+)/.exec(t); expect(m, t).not.toBeNull(); return SAMPLE.some(([x, r]) => kindOf1(m![1])(x, r) && kindOf1(m![3])(x, r) === !m![2]); };
const RATS = [0, 1, -2, 2 / 3, 4], IRRS = [Math.SQRT2, -Math.SQRT2, Math.sqrt(8), Math.SQRT1_2, 1 + Math.SQRT2, 1 - Math.SQRT2, Math.PI, Math.sqrt(3), 5 - Math.PI];
const WORDN: Record<string, number> = { Two: 2, Three: 3, Four: 4, Five: 5, Six: 6, Seven: 7, Eight: 8, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8 };
const TERMS = (t: string) => { const o: string[] = []; let d = 0, c = ""; for (const w of t.split(" ")) { if ("+−×÷".includes(w) && !d) { o.push(c); c = ""; } else { c += (c ? " " : "") + w; for (const k of w) d += k === "(" ? 1 : k === ")" ? -1 : 0; } } return [...o, c]; };

export function checkT1(q0: Question, id: string): boolean | null {
  const q: Question = { ...q0, question: clean(q0.question), answer: clean(q0.answer), right: clean(q0.right), wrong: q0.wrong.map((w) => ({ option: clean(w.option), text: clean(w.text) })) };
  const s = q.question, L = id.replace("/us", "").slice(5), all = [q.answer, ...q.wrong.map((w) => w.option)], rest0 = q0.right.slice(q0.answer.length), rest = q.right.slice(q.answer.length), pic = q.pic as unknown as RayP & { rows?: string[][] };
  let g: string[] = []; const G = (r: RegExp) => { const m = r.exec(s); g = m ? m.slice(1).filter((x) => x !== undefined) : []; return !!m; };
  const pred = (f: (o: string) => boolean) => { expect(f(q.answer), `${id}: ${s} → ${q.answer}`).toBe(true); for (const w of q.wrong) expect(f(w.option), `${id}: ${s} → ${w.option} is also right`).toBe(false); return true; };
  const calc = () => { if (!/\|/.test(rest)) worked(rest); for (const w of q.wrong) if (!/\|/.test(w.text)) worked(w.text); };
  const isN = (o: string) => /^[−$\d]/.test(o) && isE(o.replace("$", ""));
  const val = (x: number) => { expect(Number.isFinite(x), s).toBe(true); expect(simple(q.answer), `in simplest form: ${q.answer}`).toBe(true); calc(); return pred((o) => isN(o) && eq(ev(o.replace("$", "")), x)); };
  const text = (a: string) => { calc(); expect(all, s).toContain(a); return pred((o) => o === a); };
  const R = rels(q0.question), nums = () => [...s.matchAll(/(?<![A-Za-z\d])\d+(?:\.\d+)?/g)].map((m) => +m[0]);
  /** an equation with its solution: the steps of the correction have the same one */
  const root = (e: string, f: (x: number) => number = (x) => x) => { const x = solve(e); expect(typeof x, `one solution: ${e}`).toBe("number"); for (const t of rels(rest0)) if (letterOf(t) === letterOf(e) && REL.test(t) && !t.includes("?")) expect(eq(solve(t) as number, x as number), `${t} for ${e} in: ${rest}`).toBe(true); calc(); return val(f(x as number)); };
  /** a set of numbers: each option is another set, and the steps of the correction keep it (or one of its two parts) */
  const setQ = (t: string, opt: (o: string) => string = (o) => o) => {
    const T0 = asX(t), parts = [T0, ...T0.split(/ or | and /).filter((x) => x !== T0)]; if (REL.test(T0)) for (const e of rels(rest0)) if (letterOf(e) && REL.test(e)) { const x = asX(e); expect(parts.some((p) => sameSet(p, x)), `${e} is not equivalent to ${t}: ${rest}`).toBe(true); }
    for (const w of q.wrong) { const m = /^Its solutions are (.*?)\.(?= |$)/.exec(w.text) ?? /: the solutions are (.*?)\.(?= |$)/.exec(w.text); if (m && !/^The |^Nothing/.test(w.option)) expect(sameSet(asX(m[1]), asX(opt(w.option))), `${w.option}: ${w.text}`).toBe(true); if (/^It has no solution/.test(w.text)) expect(sameSet(asX(opt(w.option)), "No number"), w.option).toBe(true); }
    return pred((o) => sameSet(asX(opt(o)), T0));
  };
  /** the graphs that are answers: each shows what its words say */
  const graphs = (t: string) => { const p = q.optionPics as unknown as Record<string, RayP>; expect(Object.keys(p).length).toBe(4); for (const [k, x] of Object.entries(p)) expect(sameSet(ofPic(x), ofWords(clean(k))), k).toBe(true); expect(new Set(Object.values(p).map((x) => `${x.lo},${x.hi},${x.den}`)).size, "all graphs show the same part").toBe(1); const m = /Graph: (.*)\.$/.exec(rest); expect(m && sameSet(ofWords(m[1]), asX(t)), rest).toBe(true); return setQ(t, ofWords); };
  const setIn = () => { const o = R.filter((t) => REL.test(t)); expect(o.length, `one inequality in: ${s}`).toBe(1); return o[0]; };

  // ---- Lesson 1.1 ----
  if (L.startsWith("1.1.")) {
    const S1 = (t: string) => { const m = /^\{(.*)\}$/.exec(t); expect(m, t).not.toBeNull(); return m![1].trim() ? m![1].split(", ").map((x) => ev(x)) : []; };
    if (G(/^A = (\{.*\})\./)) {
      const A = S1(g[0]), n = A.length, sub = (o: string) => S1(o).every((x) => A.includes(x)); expect(new Set(A).size).toBe(n);
      if (/is not( a subset)?/.test(s)) return pred((o) => !sub(o)); if (/is a subset/.test(s)) return pred(sub);
      if (/exactly 2 elements/.test(s)) return val((n * (n - 1)) / 2); if (/contain the number|an element\?/.test(s)) return val(2 ** (n - 1)); if (/How many subsets does A have, with|Count all subsets/.test(s)) return val(2 ** n); return null;
    }
    if (G(/smallest .*?(?:contains|with) (.+?)(?: in it)?\?$/)) return text(CLASS[cls(ev(g[0]))]);
    if (/statement about sets of numbers is true|Only one of these statements/.test(s)) return pred(claim); if (/statement about sets of numbers is false|Three of these statements/.test(s)) return pred((o) => !claim(o));
    if (G(/^A is the set of all (even )?multiples of (\d+) from 1 to (\d+)\. B is the set of all (?:even )?multiples of (\d+) from 1 to \d+\./)) { const p = [...s.matchAll(/all (even )?multiples of (\d+) from 1 to (\d+)/g)].map((m) => Array.from({ length: +m[3] }, (_, i) => i + 1).filter((x) => x % +m[2] === 0 && (!m[1] || x % 2 === 0))), [a, b] = [p[0].every((x) => p[1].includes(x)), p[1].every((x) => p[0].includes(x))]; return text(a && b ? "A and B are equal sets" : a ? "A is a subset of B" : b ? "B is a subset of A" : "Neither is a subset of the other"); }
    const K1 = (l: boolean[]) => (l.every((x) => x) ? "Always rational" : l.some((x) => x) ? "Rational or irrational, it depends" : "Always irrational");
    if (/What (?:kind of number is|is true about) ([^?]+)\?$/.test(s) && /irrational|rational/.test(s) && L === "1.1.2") {
      const e = /(?:number is|about) ([^?]+)\?$/.exec(s)![1], of = (v: string) => { const both = /^a and b are (ir)?rational/.exec(s); if (both) return both[1] ? IRRS : RATS; const m = new RegExp(`\\b${v} is (?:an? )?(ir)?rational(?: number)?( and not 0)?`).exec(s)!; return m[1] ? IRRS : RATS.filter((x) => x || !m[2]); }, A = of("a"), B = /\bb\b/.test(s) ? of("b") : [0], out: boolean[] = [];
      for (const a of A) for (const b of B) { const x = ev(e, { a, b }); if (Number.isFinite(x)) out.push(rat(x)); } return text(K1(out));
    }
    if (G(/^Which number plus (.+) makes a rational|^Add one of these numbers to (.+), and/)) return pred((o) => rat(ev(o) + ev(g[0]))); if (G(/^Which number times (.+) is a rational|^(.+) is multiplied by one of/)) return pred((o) => rat(ev(o) * ev(g[0])));
    if (G(/“(.*)”/)) {
      const c = g[0], k = /sum/.test(c) ? "+" : /product/.test(c) ? "×" : /quotient/.test(c) ? "÷" : ""; calc();
      return pred((o) => { const [l, r] = o.split(" = "); if (r === undefined) return false; expect(eq(ev(l), ev(r)), o).toBe(true); const [a, b, x] = TERMS(l).map((t) => ev(t.replace(/^\((.*)\)$/, "$1"))), v = ev(r); expect(x).toBeUndefined(); return k ? !rat(a) && !rat(b) && rat(v) && l.includes(` ${k} `) : /whole number/.test(c) ? cls(a) < 2 && cls(b) < 2 && cls(v) > 1 : cls(a) < 3 && cls(b) < 3 && cls(v) > 2; });
    }
    if (L === "1.1.2" && G(/What (?:do you know about|follows for) ([a-z])\?$/)) {
      const v = g[0], m = /^(.+?) (is (?:ir)?rational,|(?:= .+?,)|and (\w) are both rational\.)/.exec(s)!; expect(m, s).not.toBeNull(); const D = [...new Set([...m[1]].filter((c) => /[a-z]/.test(c)))], w = D.find((c) => c !== v)!, wr = /both rational/.test(m[2]) || new RegExp(`, and ${w} is rational`).test(s), out: boolean[] = [];
      for (const a of wr ? RATS : IRRS) for (const b of [...RATS, ...IRRS]) { const x = ev(m[1], { [w]: a, [v]: b }); if (!Number.isFinite(x)) continue; const r = rat(x); if (m[2].startsWith("=") ? eq(x, ev(m[2].slice(2, -1))) : r === !m[2].includes("irrational")) out.push(rat(b)); }
      if (m[2].startsWith("=")) { expect(wr).toBe(false); return text(`${v} is irrational`); } return text(out.every((x) => x) ? `${v} is rational` : out.some((x) => x) ? `${v} can be either one` : `${v} is irrational`);
    }
    const ch = (o: string) => { const p = o.split(REL); let k = p.length > 2; for (let i = 1; i < p.length; i += 2) k = k && cmp(ev(p[i - 1]), p[i], ev(p[i + 1])); return k; };
    if (/^Which comparison of negative|^Three of these comparisons/.test(s)) { for (const o of all) expect(o.split(REL).every((x, i) => i % 2 || ev(x) < 0), o).toBe(true); return pred(ch); }
    if (/^Which chain/.test(s)) { const up = /greatest to least/.test(s) ? ">" : /least to greatest/.test(s) ? "<" : ""; return pred((o) => ch(o) && (!up || o.includes(` ${up} `))); }
    if (/negative numbers is the (least|greatest)|^Four numbers below 0/.test(s)) { const v = all.map((o) => ev(o)); expect(v.every((x) => x < 0)).toBe(true); expect(new Set(v.map((x) => x.toFixed(6))).size).toBe(4); return pred((o) => ev(o) === (/the least/.test(s) ? Math.min(...v) : Math.max(...v))); }
    if (G(/^Which number is greater than (.+) and less than (.+)\?$/) || G(/^x is between (.+) and (.+?)\. Which/)) { const [a, b] = g.map((x) => ev(x)); expect(a < b).toBe(true); return pred((o) => ev(o) > a + 1e-9 && ev(o) < b - 1e-9); }
    if (G(/k\/(\d+) greater than (.+) and less than (.+)\?$/) || G(/k\/(\d+) is between (.+) and (.+?), and k/)) { const [d, a, b] = g.map((x) => ev(x)); let n = 0; for (let k = -300; k <= 300; k++) if (k / d > a + 1e-9 && k / d < b - 1e-9) n++; return val(n); }
    if (/whatever a is|always the (least|greatest)/.test(s)) { const A = [-7, -3, -2, -1.5, -0.9, -0.5, -0.2, 0.2, 0.5, 0.9, 1.5, 2, 3, 7].filter((x) => setOf(R[0]).f(x)); expect(A.length).toBeGreaterThan(1); return pred((o) => A.every((a) => all.every((p) => p === o || (/least/.test(s) ? ev(o, { a }) < ev(p, { a }) : ev(o, { a }) > ev(p, { a }))))); }
    if (G(/^What is the value of (.+)\?$/) || G(/^Calculate (.+)\.$/) || G(/^Which number is equal to (.+)\?$/) || G(/^Write the result as a decimal: (.+)$/) || G(/^What is the result as a decimal\? (.+)$/)) { if (/decimal/.test(s)) expect(q.answer).not.toMatch(/\//); return val(ev(g[0])); }
    if (/___/.test(s)) { const e = R[0].replace("___", "h"), [l, r] = e.split(" = "), f = (h: number) => ev(l, { h }) - ev(r, { h }), x = ev(q.answer); expect(eq(f(x), 0), s).toBe(true); return val(x); }
    if (/ and z = /.test(s)) { const E1 = Object.fromEntries([...s.matchAll(/([xyz]) = (−?[\d ./]+?)(?=,| and|\.)/g)].map((m) => [m[1], ev(m[2])])); expect(Object.keys(E1).length).toBe(3); return val(ev(/(?:What is|value of) ([^?.]+)[?.]$/.exec(s)![1], E1)); }
    if (G(/sum of two numbers is (.+?)\. One of them is (.+?)\. What/) || G(/^Two numbers add up to (.+?), and one is (.+?)\. Which/)) return val(ev(g[0]) - ev(g[1])); if (G(/^What must be subtracted from (.+) to get (.+)\?$/) || G(/^You subtract a number from (.+?), and (.+) is left/)) return val(ev(g[0]) - ev(g[1]));
    if (/^In which list|^Which list has only/.test(s)) { const w = /all numbers rational|only rational/.test(s); return pred((o) => o.split(", ").every((x) => rational(x) === w)); }
    if (/wrong group/.test(s)) { const m = /Rational: (.*)\nIrrational: (.*)$/.exec(s)!; return pred((o) => { const a = m[1].split(", ").includes(o), b = m[2].split(", ").includes(o); expect(a !== b, o).toBe(true); return rational(o) !== a; }); }
    if (G(/^Where does (.+) belong, and why|^Is (.+) rational or irrational/)) { const x = ev(g[0]); return pred((o) => { const m = /^(Rational|Irrational), it is (.+)$/.exec(o)!; return (m[1] === "Rational") === rat(x) && eq(ev(m[2]), x); }); }
    if (/^Find the list with|^Which list has these three/.test(s)) { const T = (x: string) => (!rational(x) ? "an irrational number" : cls(ev(x)) < 3 ? "an integer" : "a rational number that is no integer"), w = s.replace(/^.*?(?:list with |order: )/, "").replace(/[.?]$/, "").split(/, (?:then )?/); expect(w.length).toBe(3); return pred((o) => o.split(", ").every((x, i) => T(x) === w[i])); }
    if (G(/√1, √2, √3, …, √(\d+)/)) return val(+g[0] - Math.floor(Math.sqrt(+g[0])));
    if (/^(How many of these numbers are|Count the)/.test(s)) { const l = s.replace(/^.*?[?.] /, "").split("; "), i = /rational/.test(s); return val(l.filter((x) => rational(x) && (cls(ev(x)) < 3) !== i).length); }
    return null;
  }

  // ---- Lessons 1.2 and 1.3: equations ----
  if (/^1\.[23]\./.test(L)) {
    const $ = (t: string) => Number(t.replace("$", "").replace("−", "-").replace(/\.$/, "")), D = "(−?\\$?\\d+(?:\\.\\d+)?)";
    if (L === "1.2.4") {
      const row = (l: string[]) => { const n = (w: string) => l.filter((x) => x === w).length, a = n("x") - n("−x"), b = n("1") - n("−1"); expect(n("x") + n("−x") + n("1") + n("−1")).toBe(l.length); return [a, b]; }, [[a, b], [c, d]] = pic.rows!.map(row), par = (o: string) => o.split(" = ").map((e) => [ev(e, { x: 1 }) - ev(e, { x: 0 }), ev(e, { x: 0 })]), fits = (o: string) => { const [p, r] = par(o); return p[0] === a && p[1] === b && r[0] === c && r[1] === d; };
      if (/Which equation|Read the equation/.test(s)) { if (/groups/.test(s)) { expect(q.answer).toMatch(/^\d\(/); } calc(); return pred(fits); }
      const T = /^(\d+) tiles? with (−?(?:x|1))$/;
      if (/to both rows/.test(s)) { const t = /no x may be left on the right|clear x on the right/.test(s) ? [-c, "x"] : /only x tiles may be left on the left|clear the ones on the left/.test(s) ? [-b, "1"] : null; expect(t, s).not.toBeNull(); return pred((o) => { const m = T.exec(o)!; return m[2].replace("−", "") === t![1] && (m[2].startsWith("−") ? -1 : 1) * +m[1] === t![0]; }); }
      return val((d - b) / (a - c));
    }
    if (L === "1.2.2") {
      const m = [...s.matchAll(new RegExp(D, "g"))].map((x) => $(x[1])), W1 = Object.keys(WORDN).find((w) => new RegExp(`\\b${w}\\b`).test(s));
      if (/per hour/.test(s) || /One share/.test(s) || /streaming/.test(s)) return val(m[1] / m[0]); if (/share the rent|rent of an apartment/.test(s)) return val(m[0] * WORDN[W1!]); if (/cloud service|scooter|3D printer/.test(s)) { const n = m.filter((x, i) => !(x === 3 && /its 3D/.test(s) && i === 1)); return val((n[2] - n[0]) / n[1]); }
      if (/laptop for/.test(s)) return pred((o) => { const v = letterOf(o)!; const [t, p, n] = m; return eq(solve(o) as number, (t - p) / n) && sameTerms(o, v, n, p, t); }); if (/coins in a game/.test(s)) return pred((o) => { const [t, n, k] = m, v = letterOf(o)!; return eq(solve(o) as number, (t - k) / n) && eq(ev(o.split(" = ")[0], { [v]: 0 }), t); });
      if (/A code takes/.test(s)) return val((m[1] + m[2]) / m[0] === (m[2] + m[1]) / m[0] ? (m[2] + m[1]) / m[0] : NaN); if (/friends share/.test(s)) return val((m[1] - m[0]) * WORDN[W1!]); if (/borrows/.test(s)) return val((m[0] - m[2]) / m[1]); if (/balance of an account/.test(s)) return val((m[2] - m[0]) / m[1]); return null;
    }
    if (L === "1.3.3") {
      const n = nums();
      if (/ makes .* sells them/.test(s)) return val(n[0] / (n[2] - n[1])); if (G(/^(\d) times the (sum|difference) of a number and (\d+) is (\d+) (more|less) than (\d) times the number/)) { const [a, , b, d, w, c] = g, e = `${a}(n ${g[1] === "sum" ? "+" : "−"} ${b}) = ${c}n ${w === "more" ? "+" : "−"} ${d}`; if (/equation/.test(s)) return pred((o) => o.split(" = ").every((x, i) => same(x, e.split(" = ")[i]))); return root(e); }
      if (G(/has (\d) times as many .* as .*gives \w+ (\d+) of them.*does (\w+) have now|has (\d) times as many .* as .*gives \w+ (\d+) of them.*number of \w+ (\w+) has now/)) { const [k, t, w] = g, x = (2 * +t) / (+k - 1); expect(eq(+k * x - +t, x + +t)).toBe(true); return val(s.startsWith(w) ? +k * x : x); }
      if (/^Gym A costs/.test(s)) { const [p, a, f, c] = n; let x = -1; for (let k = f; k < 200; k++) if (p * k === a + c * (k - f)) x = k; expect(p * f < a).toBe(true); return val(x); }
      if (G(/^An? (.+?) has the side length (.+?), an? (.+?) the side length (.+?)\. Their/)) { const N1: Record<string, number> = { "equilateral triangle": 3, square: 4, "regular pentagon": 5, "regular hexagon": 6, "regular octagon": 8 }, x = solve(`${N1[g[0]]}(${g[1]}) = ${N1[g[2]]}(${g[3]})`) as number, a = ev(g[1], { x }); expect(a).toBeGreaterThan(0); calc(); return val(/perimeter (?:of each figure)?\??$|perimeter\?$/.test(s) ? a * N1[g[0]] : a); }
      if (G(/^Take three consecutive (odd |even )?integers\. (\d) times the smallest is (\d+) more than the sum/)) { const st = /odd|even/.test(g[0]) ? 2 : 1, [k, m] = g.slice(-2).map(Number); let r: number[] = []; for (let x = -99; x < 300; x++) if (k * x === 2 * x + 3 * st + m && (st === 1 || abs(x % 2) === (/odd/.test(g[0]) ? 1 : 0))) r.push(x); expect(r.length).toBe(1); return val(r[0] + (/middle/.test(s) ? st : /greatest/.test(s) ? 2 * st : 0)); }
      return null;
    }
    if (L === "1.3.2") {
      const cnt = (e: string) => { const v = letterOf(e)!; if (/²/.test(e)) { const [l, r] = e.split(" = "), f = (x: number) => ev(l, { [v]: x }) - ev(r, { [v]: x }), b = f(0), a = f(1) - b; expect(eq(f(4), 4 * a + b)).toBe(true); return eq(a, 0) ? (eq(b, 0) ? 2 : 0) : 1; } const x = solve(e); return x === "no" ? 0 : x === "all" ? 2 : 1; }, NS = ["No solution", "Exactly one solution", "Infinitely many solutions"];
      if (/\nA: /.test(s)) { const c = [...s.matchAll(/\n([A-D]): (.*)/g)].map((m) => [m[1], cnt(m[2])] as const); return pred((o) => c.filter(([, k]) => k === c.find(([w]) => w === o)![1]).length === 1); }
      if (/One of these equations|^Which equation/.test(s)) { const k = /never true/.test(s) ? 0 : /exactly one number/.test(s) ? 1 : 2; for (const w of q.wrong) expect(cnt(w.option), w.option).toBe(/^It is never true/.test(w.text) ? 0 : /^It is true for every/.test(w.text) ? 2 : 1); return pred((o) => cnt(o) === k); }
      const ax = R.find((t) => /ax/.test(t)); if (ax) { const p = /a = (−?\d+)(?:, and b is not (−?\d+)| and b = (−?\d+))/.exec(s), no = /number a is not (−?\d+)/.exec(s), [a, b] = p ? [ev(p[1]), p[3] ? ev(p[3]) : ev(p[2]) + 7] : [ev(no![1]) + 3, 11]; const [l, r] = ax.split(" = "), f = (x: number) => ev(l, { a, b, x }) - ev(r, { a, b, x }), m = f(1) - f(0); return text(NS[eq(m, 0) ? (eq(f(0), 0) ? 2 : 0) : 1]); }
      const e = R[0], k = cnt(e); if (/it leads to/.test(all.join())) return pred((o) => { const m = /it leads to (.+) = (.+)$/.exec(o); if (!m) return false; const v = letterOf(e)!, [l, r] = e.split(" = "); return o.startsWith(NS[k]) && eq(ev(m[1]), ev(l, { [v]: 0 })) && eq(ev(m[2]), ev(r, { [v]: 0 })); });
      return text(NS[k]);
    }
    if (L === "1.3.5") {
      const cnt = (e: string, x: Env = {}) => { const [l, r] = e.split(" = "), f = (t: number) => ev(l, { ...x, x: t }) - ev(r, { ...x, x: t }), b = f(0), a = f(1) - b; return eq(a, 0) ? (eq(b, 0) ? "all" : "no") : "one"; }, want = /every (number )?x|infinitely|every x/.test(s) ? "all" : "no";
      if (/___/.test(s)) return pred((o) => cnt(R[0].replace("___", o)) === want);
      if (/Which change/.test(s)) { const e = R[0], ap = (o: string) => { let m = /^Change (\d+) to (\d+)$/.exec(o); if (m) { const [l, r] = e.split(" = "); return `${l} = ${r.replace(new RegExp(`${m[1]}$`), m[2])}`; } m = /^Change (\d+)x to (\d+)x on the right$/.exec(o); if (m) return e.split(" = ").map((t, i) => (i ? t.replace(`${m![1]}x`, `${m![2]}x`) : t)).join(" = "); if (/^Write/.test(o)) { const w = /^Write (.+) in/.exec(o)![1]; return e.replace(/\(.*?\)/, `(${w})`); } expect(o).toMatch(/^(Add \d to|Multiply) both sides/); return e; }; expect(cnt(e)).toBe("all"); return pred((o) => cnt(ap(o)) === "no"); }
      const e = R.find((t) => /k/.test(t))!; const good = (k: number) => cnt(e, { k }) === (/exactly one solution for every number k except|For all numbers k but one/.test(s) ? "no" : want); if (/except|but one/.test(s)) for (const k of [-20.5, 0.3, 33.3]) expect(cnt(e, { k })).toBe("one"); calc(); return pred((o) => good(ev(o)));
    }
    if (L === "1.3.6") {
      const l = [...s.matchAll(/\nLine (\d): (.*)/g)].map((m) => m[2]), sols = (e: string) => solve(e); expect(l.length).toBeGreaterThan(2);
      if (/hidden\. What is it|before the question mark/.test(s)) { const i = l.findIndex((t) => t.includes("?")), x = sols(l[i ? i - 1 : 1]) as number, v = letterOf(l[i ? i - 1 : 1])!, w = l[i].replace("?", "h"), f = (h: number) => { const [a, b] = w.split(" = "); return ev(a, { h, [v]: x }) - ev(b, { h, [v]: x }); }; return pred((o) => isE(o) && eq(f(ev(o)), 0)); }
      if (/Line \d: \?/.test(s)) { const i = l.indexOf("?"), x = sols(l[i - 1]) as number, ok = (o: string) => eq(sols(o) as number, x); expect(l.every((t, k) => k === i || eq(sols(t) as number, x))).toBe(true); return pred(ok); }
      if (/first mistake/.test(s)) { const x = l.map(sols), i = x.findIndex((y, k) => k > 0 && !(y === x[k - 1] || eq(y as number, x[k - 1] as number))); return text(i < 0 ? "No mistake" : `Line ${i + 1}`); }
      if (G(/from line (\d) to line \d\?|does line \d follow from line (\d)\?/)) {
        const i = +g[0] - 1, [a, b] = [l[i], l[i + 1]], v = letterOf(a)!, P = (e: string) => e.split(" = ").map((t) => { const c = ev(t, { [v]: 0 }); return [ev(t, { [v]: 1 }) - c, c]; }), [A, B] = [P(a), P(b)], x = sols(a) as number; expect(eq(sols(b) as number, x)).toBe(true); const eqS = A.every((p, k) => eq(p[0], B[k][0]) && eq(p[1], B[k][1])), d = A.map((p, k) => [B[k][0] - p[0], B[k][1] - p[1]]), addS = eq(d[0][0], d[1][0]) && eq(d[0][1], d[1][1]);
        if (eqS) { expect(a.includes("(") && !b.includes("("), s).toBe(true); return text("Distributive property"); } if (addS) { const m = d[0][0] || d[0][1]; return pred((o) => o === `${m > 0 ? "Addition" : "Subtraction"} property of equality`); }
        const r = [...B[0], ...B[1]].map((y, k) => [y, [...A[0], ...A[1]][k]]).filter(([, y]) => !eq(y, 0)).map(([y, z]) => y / z); expect(r.every((y) => eq(y, r[0])), s).toBe(true); return text(`${abs(r[0]) > 1 ? "Multiplication" : "Division"} property of equality`);
      }
      return null;
    }
    if (/greatest solution|least solution/.test(s)) { const x = all.map((o) => solve(o) as number); return pred((o) => solve(o) === (/greatest/.test(s) ? Math.max(...x) : Math.min(...x))); }
    if (/equivalent|same solution as|can come out/.test(s) && !/k\?|a\?/.test(s)) { const x = solve(R[0]); return pred((o) => eq(solve(o) as number, x as number)); }
    if (/ = /.test(s) && /What is [ak]\?|Which number is [ak]\?/.test(s)) { const k = /[ak](?=\?$)/.exec(s)![0], e = R.find((t) => new RegExp(`(?<![a-z])${k}`).test(t) && !/^[a-z] = /.test(t))!, o = R.find((t) => t !== e)!, m = /^([a-z]) = (.+)$/.exec(o)!, f = (y: number) => { const [l, r] = e.split(" = "), X1 = { [m[1]]: ev(m[2]), [k]: y }; return ev(l, X1) - ev(r, X1); }; calc(); return pred((o) => isE(o) && eq(f(ev(o)), 0)); }
    if (L === "1.2.1" && (G(/^[a-z] is the solution of (.+)\. What is (.+)\?$/) || G(/^If (.+), what is the value of (.+)\?$/))) { const v = letterOf(R[0])!, x = solve(R[0]) as number; calc(); return val(ev(g[1], { [v]: x })); }
    if (/What is the solution of|^Solve .* for [a-z]\.|^Only one number/.test(s)) return root(setIn());
    return null;
  }

  // ---- Lesson 1.4: formulas ----
  if (L === "1.4.1") {
    if (/for [A-Za-z]\.$|gives [A-Za-z] if|is rearranged for/.test(s)) {
      const v = /for ([A-Za-z])(?:\.$|\. What)|gives ([A-Za-z]) if/.exec(s)!, x = v[1] ?? v[2], [l, r] = R[0].split(" = "); calc();
      // put the option in for the letter: both sides must be equal, whatever the other letters are
      return pred((o) => { const e = o.split(" = "); expect(e[0]).toBe(x); return ENV.every((E1) => { const y = ev(e[1], { ...E1, [x]: 1e9 }), E2 = { ...E1, [x]: y }, a = ev(l, E2), b = ev(r, E2); return Number.isFinite(a) && abs(a - b) < 1e-7 * Math.max(1, abs(a)); }); });
    }
    const f = R[0], g1 = Object.fromEntries([...s.slice(s.indexOf(".") + 1).matchAll(/([A-Za-z]) = (\d+(?:\.\d+)?)/g)].map((m) => [m[1], +m[2]])), far = /How many degrees Celsius are (\d+)/.exec(s); if (far) g1.F = +far[1];
    const L1 = [...new Set(f.match(/[A-Za-z]/g))].filter((c) => !(c in g1)); expect(L1.length, s).toBe(1); const x = ev(q.answer), [l, r] = f.split(" = "), E2 = { ...g1, [L1[0]]: x }; expect(eq(ev(l, E2), ev(r, E2)), s).toBe(true); return val(x);
  }
  if (L === "1.4.2") {
    const n = nums(), hr: Record<string, number> = { One: 1, Two: 2, Three: 3 }, w = / (One|Two|Three) hours? later/.exec(s);
    if (/opposite directions/.test(s)) return val(n[2] / (n[0] + n[1])); if (/toward each other/.test(s)) return val(n[0] / (n[1] + n[2])); if (/rides a bike/.test(s)) return val(n[1] / (n[2] - n[0]));
    if (w) { const [a, b] = n, t = (a * hr[w[1]]) / (b - a); return val(/How far|which distance/.test(s) ? b * t : t); }
    if (/a part on the highway/.test(s)) { const [d, T, a, b] = n, t = (d - b * T) / (a - b); expect(t > 0 && t < T).toBe(true); return val(/small roads\?$/.test(s) ? T - t : t); }
    if (/^With a (wind|current)/.test(s)) { const [c, t1, t2] = n, p = (c * (t1 + t2)) / (t2 - t1); return val(/speed|How fast/.test(s.split(". ").pop()!) ? p : (p + c) * t1); }
    if (/comes back on the same road/.test(s)) { const [a, b, T] = n; return val(T ? T / (1 / a + 1 / b) : 2 / (1 / a + 1 / b)); }
    return null;
  }

  // ---- Lessons 1.5 to 1.7: sets of numbers ----
  if (L === "1.5.3") {
    const n = nums(), least = (f: (x: number) => boolean) => { for (let x = 1; x < 3000; x++) if (f(x)) return x; return NaN; }, most = (f: (x: number) => boolean) => { let b = NaN; for (let x = 1; x < 3000; x++) if (f(x)) b = x; return b; }; calc();
    if (/a month and/.test(s)) { const [a, p, b, c] = n, x = least((k) => b + c * k < a + p * k); expect(b + c * (x + 50) < a + p * (x + 50)).toBe(true); return val(x); }
    if (/test scores are/.test(s)) { const l = /are ([\d, and]+)\./.exec(s)![1].match(/\d+/g)!.map(Number), m = n[n.length - 1]; expect(/fourth/.test(s) ? 3 : 4).toBe(l.length); return val(least((x) => l.reduce((a, b) => a + b, x) / (l.length + 1) >= m)); }
    if (/must be left/.test(s)) { const [a, f, p, k] = n, t = (x: number) => a - f - p * x >= k; return pred((o) => { const z = setOf(o); return Array.from({ length: 200 }, (_, i) => i).every((x) => z.f(x) === t(x)) && z.f((a - f - k) / p); }); }
    if (/profit of/.test(s)) { const [a, c, p, m] = n; return val(least((x) => (/more than/.test(s) ? p * x - c * x - a > m : p * x - c * x - a >= m))); }
    if (/party room/.test(s)) { const [h, k, p, b] = n; return val(most((x) => h + p * Math.max(0, x - k) <= b)); }
    if (/battery/.test(s)) { const [a, p, b, c] = n; return val(least((x) => a - p * x < b - c * x)); }
    return null;
  }
  // a number a that is missing
  if (/What is a\?$|Which number is a if|^For which number a|^Which number a gives/.test(s)) {
    const e = R.find((t) => /(?<![a-z])a(?![a-z])|ax/.test(t))!, two = /solutions (\S+) and (\S+?)(?:\.|\?)/.exec(s), o = R.filter((t) => t !== e && t !== e.replace(/,$/, "")), S0 = pic ? ofPic(pic) : two && !REL.test(two[0]) ? `x = ${two[1]} or x = ${two[2]}` : o[0]; expect(S0, s).toBeDefined(); calc();
    const put = (x: string) => { const a = ev(x), t = `${a < 0 ? "−" : ""}${abs(a)}`; return e.replace(/ax/, `${t}x`).replace(/(?<![a-z])a(?![a-z])/, a < 0 ? `(${t})` : t); };
    return pred((x) => { if (!isE(x) || !Number.isInteger(ev(x))) return false; return sameSet(put(x), S0); });
  }
  if (/How many integers/.test(s)) { const t = pic ? ofPic(pic) : asX(setIn()), l = ints(t), out = /no solutions|leave out/.test(s); if (out) { const z = setOf(t); expect(z.f(-300) && z.f(300)).toBe(true); return val(401 - l.length); } expect(l[0] > -190 && l[l.length - 1] < 190).toBe(true); return val(l.length); }
  if (G(/(least|greatest) integer/)) { const w = g[0], t = asX(setIn()), z = setOf(t), l = ints(t); setSteps(rest0, t); expect(w === "least" ? z.f(500) && !z.f(-500) : z.f(-500) && !z.f(500)).toBe(true); return val(w === "least" ? l[0] : l[l.length - 1]); }
  if (/What is wrong\?$/.test(s)) {
    const t = asX(setIn()), p = ofPic(pic), ok = sameSet(p, t); return pred((o) => { if (o === "Nothing, the graph is right") return ok; let m = /^The circle must be (open|closed)$/.exec(o); if (m) return !ok && sameSet(ofPic({ ...pic, open: m[1] === "open" }), t); m = /^The arrow must point to the (left|right)$/.exec(o); if (m) return !ok && sameSet(ofPic({ ...pic, dir: m[1] === "left" ? -1 : 1 }), t); m = /^The circle must be at (\S+)$/.exec(o); expect(m, o).not.toBeNull(); return !ok && sameSet(ofPic({ ...pic, at: ev(m![1]), lo: -99, hi: 99 }), t); });
  }
  const dist = /^A score x is (less than|at most|more than|at least) (\d+) points away from (\d+)\.|^On the number line, x is (less than|at most|more than|at least) (\d+) away from (−?\d+)\./.exec(s);
  if (dist) { const [w, k, c] = dist.slice(1).filter((x) => x !== undefined), c1 = ev(c); return setQ(`|x ${c1 < 0 ? "+" : "−"} ${abs(c1)}| ${{ "less than": "<", "at most": "≤", "more than": ">", "at least": "≥" }[w]} ${k}`); }
  if (q.optionPics) {
    const m = /^A number x is (.+?) (and|or) (.+?)\. /.exec(s); if (!m) return graphs(setIn());
    const W1 = (t: string) => { const x = /(\S+)$/.exec(t)![1]; return `x ${/^(at least|not less than)/.test(t) ? "≥" : /^(at most|not more than)/.test(t) ? "≤" : /^(greater|more) than/.test(t) ? ">" : (expect(t).toMatch(/^less than/), "<")} ${x}`; }; return graphs(`${W1(m[1])} ${m[2]} ${W1(m[3])}`);
  }
  if (/^How many solutions does|how many numbers [a-z] satisfy/.test(s)) { const t = asX(setIn()), z = setOf(t), n = [...new Set(z.at.map((x) => (abs(x) < 1e-7 ? 0 : x).toFixed(9)))].map(Number).filter((x) => z.f(x)).length; expect(z.f(1234.5)).toBe(false); setSteps(rest0, t); return text(["No solution", "One solution", "Two solutions"][n]); }
  if (pic) { const t = ofPic(pic), no = /does not/.test(s); if (no) { for (const w of q.wrong) expect(sameSet(asX(w.option), t), w.option).toBe(true); return pred((o) => !sameSet(asX(o), t)); } if (L === "1.6.1" && !/one inequality|gives this graph/.test(s)) { const r = /^(.+? line between|.+? to the (?:left|right))\./.exec(rest.replace(/^\. /, "")); expect(r && sameSet(ofWords(r[1]), t), rest).toBe(true); return pred((o) => sameSet(asX(o), t)); } return setQ(t); }
  if (/does not/.test(s)) { const t = asX(setIn()); for (const w of q.wrong) expect(sameSet(asX(w.option), t), w.option).toBe(true); return pred((o) => !sameSet(asX(o), t)); }
  if (R.length && /^(Solve|Which numbers|What are all|For which numbers|Which inequality|The solutions are|\S.* is the solution of one)/.test(s)) return setQ(setIn());
  return null;
}
/** the equation says: n times the letter plus p is t */
function sameTerms(o: string, v: string, n: number, p: number, t: number): boolean { const [l, r] = o.split(" = "), b = ev(l, { [v]: 0 }) - ev(r, { [v]: 0 }), a = ev(l, { [v]: 1 }) - ev(r, { [v]: 1 }) - b; return eq(abs(a), n) && eq(abs(b), t - p); }
/** every inequality of a correction has the solutions t */
function setSteps(raw: string, t: string) { for (const e of rels(raw)) if (letterOf(e) && REL.test(e)) { const p = asX(e); expect(sameSet(p, t), `${e} is not equivalent to ${t}: ${raw}`).toBe(true); } }
