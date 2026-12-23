// Grade 7 Topic 4 (Generate Equivalent Expressions): every question's answer worked out again from its words and its picture (area
// models and algebra tiles), every mistake checked to be wrong, and every calculation in a correction checked
// (test/math-g7.test.ts). Expressions are read here on their own and compared for several values of their letters. Nothing is
// taken from the generators.
import { expect } from "vitest";
import type { Question } from "../../src/math/course";
import type { AMod, XBar } from "../../src/render/art-vol";

const clean = (t: string) => t.replace(/\u00a0/g, " ").replace(/(\d),(?=\d{3}(?!\d))/g, "$1");
const near = (a: number, b: number) => Math.abs(a - b) < 1e-7 * Math.max(1, Math.abs(b));
type Vars = Record<string, number>;
const memo = new Map<string, (v: Vars) => number>();
/** the value of an expression: "−3(2x − 1/2) ÷ 4", "1 1/4 y", "x²" */
function ev(e: string, v: Vars = {}): number {
  let f = memo.get(e);
  if (!f) {
    expect(/^[\d\s.+−×÷/()a-z²³$]+$/.test(e) && !/[a-z]{3}/.test(e), `an expression: ${e}`).toBe(true);
    const s = e.replace(/\$/g, "").replace(/(\d+) (\d+)\/(\d+)/g, "($1+$2/$3)").replace(/(?<![+/\d.])(\d+)\/(\d+)/g, "($1/$2)")
      .replace(/([\d)²³a-z]) ?(?=[a-z(])/g, "$1*").replace(/[a-z]([²³]?)/g, (m) => (m.length > 1 ? `(v.${m[0]}**${m[1] === "²" ? 2 : 3})` : `v.${m[0]}`)).replace(/×/g, "*").replace(/÷/g, "/").replace(/−/g, "-");
    f = new Function("v", `return (${s});`) as (v: Vars) => number; if (memo.size < 2e5) memo.set(e, f);
  }
  return f(v);
}
const TRY = [3.7, 1.3, -2.9].map((k, i): Vars => Object.fromEntries([..."abcdefghijklmnopqrstuvwxyz"].map((c, j) => [c, k + ((j * (7 + 2 * i)) % 11) * 0.61])));
const eq = (a: string, b: string) => TRY.every((t) => near(ev(a, t), ev(b, t)));
const num = (t: string) => { expect(/^−?\$?(\d+ \d+\/\d+|\d+\/\d+|\d+(\.\d+)?)$/.test(t), `a number: ${t}`).toBe(true); return ev(t); };
/** every calculation "… = …" of a text is true, for every value of its letters */
const TOK = "(?:\\d+(?:\\.\\d+)?|(?<![A-Za-z’'])[a-z]{1,2}(?![A-Za-z’'])|[+−×÷/()²³$])";
const RUN = new RegExp(`${TOK}(?: ?${TOK})*(?: ?= ?${TOK}(?: ?${TOK})*)+`, "g");
const worked = (t: string) => {
  for (const m of t.replace(/\.(?=\s|$)/g, ";").matchAll(RUN)) {
    const l = m[0].split("=").map((x) => x.trim().replace(/^(is|to|so|it|as|an|by|in) /, ""));
    if (/^[a-z]$/.test(l[0]) && !/[a-z]/.test(l[1])) continue; // "for x = −3"
    for (const x of l.slice(1)) expect(eq(x, l[0]), `${m[0]} in: ${t}`).toBe(true);
  }
};
const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : Math.abs(a));
/** a linear expression with whole coefficients: the value of each letter's coefficient, and the number under "" */
const coef = (e: string) => { const o: Vars = Object.fromEntries([..."abcdefghijklmnopqrstuvwxyz"].map((c) => [c, 0])), k = ev(e, o), r: Vars = { "": k }; for (const c of new Set(e.match(/[a-z]/g) ?? [])) r[c] = ev(e, { ...o, [c]: 1 }) - k; return r; };
const cont = (e: string) => Object.values(coef(e)).reduce((a, b) => gcd(a, Math.round(b)), 0);
/** a term: 12xy², as its number and how often each letter is a factor */
const mono = (t: string) => { const m = /^(\d*)((?:[a-z][²³]?)*)$/.exec(t); expect(m, `a term: ${t}`).not.toBeNull(); const c: Vars = {}; for (const x of m![2].match(/[a-z][²³]?/g) ?? []) c[x[0]] = x[1] === "²" ? 2 : x[1] === "³" ? 3 : 1; return { n: Number(m![1] || 1), c }; };
const goes = (a: string, b: string) => { const x = mono(a), y = mono(b); return y.n % x.n === 0 && Object.entries(x.c).every(([k, n]) => (y.c[k] ?? 0) >= n); };
/** whether an expression is a factor of a sum: a number goes into all terms; a sum times an integer gives it */
const inSum = (f: string, e: string) => { if (/^\d+$/.test(f)) return cont(e) % Number(f) === 0; if (/^[a-z]$/.test(f)) return false; const k = ev(e, TRY[0]) / ev(f, TRY[0]); return near(k, Math.round(k)) && eq(e, `(${f}) × (${Math.round(k) < 0 ? "−" : ""}${Math.abs(Math.round(k))})`); };
/** which property an equation shows, from its form */
const prop = (e: string): string => {
  const [a, b] = e.split(" = "); expect(eq(a, b), e).toBe(true);
  const top = (x: string) => { let y = x; while (/\([^()]*\)/.test(y)) y = y.replace(/\([^()]*\)/g, "#"); return / × /.test(y) ? (/ \+ /.test(y) ? "+×" : "×") : "+"; }, leaves = (x: string) => (x.match(/−?\d*[a-z]|−?\d+/g) ?? []).join();
  if (top(b) === "+×") return "Distributive property";
  return `${leaves(a) === leaves(b) ? "Associative" : "Commutative"} property of ${top(a) === "×" ? "multiplication" : "addition"}`;
};
/** expression of a story, from its numbers in their order and the letters of the question */
const ST: [string, RegExp, (n: string[], v: string[]) => string][] = [
  ["1.3", /^A gym costs|^A phone plan/, (n, v) => `${n[0]} + ${n[1]}${v[0]}`],
  ["1.3", /^A band sells/, (n, v) => `${n[1]} + ${n[0]}${v[0]}`],
  ["1.3", /^A bus card|^Lea has|^A class has/, (n, v) => `${n[0]} − ${n[1]}${v[0]}`],
  ["1.3", /more\. Which expression|went up by/, (n, v) => `${v[0]} + ${n[0]}${v[0]} ÷ 100`],
  ["1.3", /% off\. Which expression|fewer\. Which expression is the number of fish/, (n, v) => `${v[0]} − ${n[0]}${v[0]} ÷ 100`],
  ["1.3", /^Adults pay|^Pizzas cost/, (n, v) => `${n[0]}${v[0]} + ${n[1]}${v[1]} − ${n[2]}`],
  ["1.3", /as many\. Which expression/, () => ""],
  ["8.1", /% off\. |sale of|discount of/, (n, v) => `${v[0]} − ${n[0]}${v[0]} ÷ 100`],
  ["8.1", /tip of|the tax is/, (n, v) => `${v[0]} + ${n[0]}${v[0]} ÷ 100`],
];
const LETTERS = (s: string) => [...new Set((s.match(/(?<![A-Za-z’'$\d])[b-hj-z](?![A-Za-z’'])/g) ?? []))];

export function checkT4(q: Question, id: string): boolean | null {
  const ch = id.slice(5).replace("/us", ""), s = clean(q.question), A = clean(q.answer), W = q.wrong.map((w) => clean(w.option)), all = [A, ...W];
  const say = (t: string) => (/not true|equations are always true/.test(s) ? t.replace(A, "") : t); // the false equation itself
  worked(say(clean(q.right))); for (const w of q.wrong) worked(say(clean(w.text)));
  const is = (e: string) => { expect(eq(A, e), `${s} = ${A}, not ${e}`).toBe(true); for (const w of W) expect(eq(w, e), `${s}: ${w} is right, too`).toBe(false); return true; };
  const isNo = (e: string) => { expect(eq(A, e), `${s}: ${A} is equivalent`).toBe(false); for (const w of W) expect(eq(w, e), `${s}: ${w} is not equivalent`).toBe(true); return true; };
  const isN = (v: number) => { expect(near(num(A), v), `${s} = ${A}, not ${v}`).toBe(true); for (const w of W) expect(near(num(w), v), `${s}: ${w}`).toBe(false); return true; };
  const only = (f: (o: string) => boolean) => { expect(f(A), `${s}: ${A}`).toBe(true); for (const w of W) expect(f(w), `${s}: ${w}`).toBe(false); return true; };
  /** a simplest form has each letter once and no parentheses */
  const simple = () => { expect(/[(×÷]/.test(A), `not simplified: ${A}`).toBe(false); const l = A.match(/[a-z]/g) ?? []; expect(new Set(l).size, A).toBe(l.length); };
  let m: RegExpExecArray | null;
  if (q.pic?.kind === "xbar") {
    const rows = (q.pic as XBar).rows.map((r) => r.map(clean)), t = rows.flat(), cnt = (x: string) => t.filter((y) => y === x).length, sum = `(${t.join(") + (")})`; for (const x of t) expect(["x", "−x", "1", "−1"]).toContain(x);
    if (/^Which tiles must be added to get|^What is missing here to make/.test(s)) { m = /(?:get|make) (.+)\?$/.exec(s)!; simple(); return is(`${m[1]} − (${sum})`); }
    if (/How many tiles/.test(s)) return isN(Math.abs(cnt("x") - cnt("−x")) + Math.abs(cnt("1") - cnt("−1")));
    simple(); if (/A and B/.test(s)) expect((q.pic as XBar).names).toEqual(["A", "B"]); return is(sum);
  }
  if (q.pic?.kind === "amod") {
    const p = q.pic as AMod, side = clean(p.side), tops = p.tops.map(clean), parts = p.parts.map(clean), T = `(${tops.join(") + (")})`, S0 = `(${parts.join(") + (")})`, i = parts.indexOf("?"), j = tops.indexOf("?");
    for (const x of [side, ...tops, ...parts]) expect(x.length, s).toBeLessThan(9);
    if (/wrong|mistake/.test(s)) { const bad = parts.map((x, k) => (eq(x, `(${side}) × (${tops[k]})`) ? -1 : k)).filter((k) => k >= 0); expect(bad.length, s).toBe(1); return is(`(${side}) × (${tops[bad[0]]})`); }
    if (i >= 0) { expect(/part/.test(s)).toBe(true); parts.forEach((x, k) => { if (k !== i) expect(eq(x, `(${side}) × (${tops[k]})`)).toBe(true); }); return is(`(${side}) × (${tops[i]})`); }
    if (side === "?" && j < 0) { tops.forEach((x, k) => expect(eq(parts[k], `(${A}) × (${x})`), s).toBe(true)); return isN(num(A)) && W.every((w) => !eq(parts[0], `(${w}) × (${tops[0]})`)); }
    if (side === "?") { expect(/greatest common factor/.test(s)).toBe(true); return only((o) => { m = /^(\d+)\((.+)\)$/.exec(o)!; return eq(o, S0) && cont(m[2]) === 1; }); }
    if (/Which top is missing|Which top belongs/.test(s)) { expect(tops.filter((x) => x === "?").length).toBe(1); return is(`(${parts[j]}) ÷ (${side})`); }
    if (/the three tops|over all three/.test(s)) { simple(); return is(`(${S0}) ÷ (${side})`); }
    if (j >= 0) { expect(A.startsWith(`${side}(`), A).toBe(true); if (/negative/.test(s)) expect(side.startsWith("−")).toBe(true); if (/a decimal/.test(s)) expect(side).toContain("."); if (/a fraction/.test(s)) expect(side).toContain("/"); if ((m = /^Take out (.+) from/.exec(s)) && !/greatest/.test(s)) expect(m[1]).toBe(side); return is(S0); }
    if (/stand for|belongs to this/.test(s)) { expect(eq(S0, `(${side}) × (${T})`)).toBe(true); expect(A.startsWith(`${side}(`)).toBe(true); return is(S0); }
    expect(parts.every((x) => x === ""), s).toBe(true); simple(); return is(`(${side}) × (${T})`);
  }
  // ---- values ----
  const giv = (t: string): Vars => Object.fromEntries(t.split(" and ").map((x) => { const [k, v] = x.split(" = "); return [k, num(v)]; }));
  if ((m = /^(?:What is the value of|Work out|What is|Simplify) (.+?)(?: first\. What is its value)? for ([a-z] = .+?)(?:\.|\?| Combine like terms first\.)+$/.exec(s))) return isN(ev(m[1], giv(m[2].replace(/\?$/, ""))));
  if ((m = /^For which value of ([a-z]) is (.+) equal to (.+)\?$/.exec(s)) || (m = /^The value of (.+) is (−?\d+)\. Which number is ([a-z])\?$/.exec(s))) { const [v, e, y] = s.startsWith("For") ? [m[1], m[2], m[3]] : [m[3], m[1], m[2]]; return only((o) => near(ev(e, { [v]: num(o) }), num(y))); }
  if ((m = /^(?:Which value of|For which number) ([a-z]) (?:gives|is) (.+?) the (greatest|least)(?: value)?\?$/.exec(s))) { const v = all.map((o) => ev(m![2], { [m![1]]: num(o) })); return v.slice(1).every((x) => (m![3] === "greatest" ? x < v[0] : x > v[0])); }
  // ---- stories ----
  if (ch === "1.3") {
    const n = s.match(/\d+(?:\.\d+)?/g) ?? [], vs = LETTERS(s);
    if ((m = /has (\d+) stamps (more|fewer)|reads (\d+) pages (more|fewer)/.exec(s))) { const k = /twice/.test(s) ? "2" : /(\d+) times as/.exec(s)![1], b = m[1] ?? m[3], o = (m[2] ?? m[4]) === "more" ? "+" : "−"; return is(`${vs[0]} + ${k}${vs[0]} ${o} ${b}`); }
    if ((m = /holds \$(\d+)\. Every week \$(\d+) is .* after w weeks, .* after (\d+) weeks|starts at \$(\d+) of .* costs \$(\d+)\..* after t turns, .* after (\d+) turns/.exec(s))) { const [a, k, t] = m.slice(1).filter(Boolean).map(Number), v = s.includes("w weeks") ? "w" : "t"; return only((o) => { const [e, y] = o.split(" and "); return eq(e, `${a} − ${k}${v}`) && near(num(y.replace("$", "")), a - k * t); }); }
    if (/^Adults/.test(s)) return is(`${n[0]}a + ${n[1]}c − ${n[2]}`);
    for (const [c, re, f] of ST) if (c === ch && re.test(s)) return is(f(n, vs));
    return null;
  }
  if (ch === "8.1") {
    const n = s.match(/\d+(?:\.\d+)?/g) ?? [];
    if ((m = /^A frame is ([a-z]) wide and (.+) high/.exec(s)) || (m = /^A poster has the width ([a-z]) and the height (.+?)\. Three/.exec(s))) return isNo(`2${m[1]} + 2(${m[2]})`);
    if ((m = /cost ([a-z]) dollars\. Now it costs ([\d.]+)([a-z]) dollars/.exec(s))) { expect(m[1]).toBe(m[3]); const c = Number(m[2]) * 100 - 100; return only((o) => { const x = /^([\d.]+)% (more|less) than before$/.exec(o)!; return near(Number(x[1]) * (x[2] === "more" ? 1 : -1), c); }); }
    if ((m = /n shirts for \$(\d+) each, pays \$(\d+) .* gets \$(\d+) off the total\. (\w+) writes (.+), (\w+) writes (.+?)\. Who/.exec(s))) { const g = `${m[1]}n + ${m[2]}n − ${m[3]}`, a = eq(m[5], g), b = eq(m[7], g); expect(A).toBe(a && b ? "Both of them" : a ? `Only ${m[4]}` : b ? `Only ${m[6]}` : "Neither of them"); expect([...all].sort()).toEqual([`Only ${m[4]}`, `Only ${m[6]}`, "Both of them", "Neither of them"].sort()); return true; }
    if ((m = /for ([a-z]) dollars and adds (\d+)%\. Later it takes (\d+)% off that price\.(?: The new price is (.+)\. Which)?/.exec(s))) { const e = `(${m[1]} + ${m[2]}${m[1]} ÷ 100) × (100 − ${m[3]}) ÷ 100`; if (m[4]) expect(eq(m[4], e), s).toBe(true); return is(e); }
    if ((m = /writes (.+) for the total/.exec(s))) { const v = /[a-z]/.exec(m[1])![0], off = /coupon|back/.test(s); expect(eq(m[1], `${n[0]}${v} ${off ? "−" : "+"} ${n[0]} × ${n[1]}`), s).toBe(true); return is(m[1]); }
    if ((m = /pays (.+?)\. Which/.exec(s))) { const v = /costs ([a-z]) dollars/.exec(s)![1], e = ST.find(([c, re]) => c === ch && re.test(s))![2](n, [v]); expect(eq(m[1], e), s).toBe(true); return is(e); }
    return null;
  }
  // ---- equivalent expressions ----
  if ((m = /^For ([a-z] = −?\d+), both (.+) and (.+) have the value (−?\d+)\. /.exec(s))) { const g = giv(m[1]), y = num(m[4]); expect(near(ev(m[2], g), y) && near(ev(m[3], g), y), s).toBe(true); expect(A).toBe(eq(m[2], m[3]) ? "Yes, the distributive property shows it" : "No, other values give different results"); return true; }
  if ((m = /^Which number makes (.+) equivalent to (.+)\?$/.exec(s)) || (m = /^(.+) is the same as (.+) for every/.exec(s)) || (m = /^The simplest form of (.+) is (.+)\. Which number/.exec(s)) || (m = /^(.*___.*) = (.+) is true for every .* number/.exec(s)))
    return only((o) => { const [l, r] = m!.slice(1).map((x) => x.replace("___", x.startsWith("___(") ? o : `(${o})`)); return eq(l, r); });
  if ((m = /^Which number multiplied by \((.+)\) gives (.+)\?$/.exec(s))) return only((o) => eq(`(${o}) × (${m![1]})`, m![2]));
  if ((m = /^Which expression is not equivalent to (.+)\?$/.exec(s)) || (m = /^Three of these are the same as (.+) for every/.exec(s))) return isNo(m[1]);
  if ((m = /^Which expression (?:is equivalent to|always has the same value as) (.+)\?$/.exec(s))) return is(m[1]);
  // ---- properties ----
  if (ch === "2.2") {
    if ((m = /^Which property does (.+) show\?$/.exec(s)) || (m = /^(.+)\. Which property is this\?$/.exec(s))) { expect(A).toBe(prop(m[1])); return true; }
    if ((m = /^(?:Which equation is an example of the|Find the example of the) (.+?)[?.]$/.exec(s))) return only((o) => prop(o).toLowerCase() === m![1]);
    if (/not true for every|Which one is not\?/.test(s)) return only((o) => { const [a, b] = o.split(" = "); return !eq(a, b); });
    if ((m = /^Step 1: (.+)\. Step 2: = (.+)\. Step 3: = (.+)\. .*step (\d)/.exec(s))) { const [a, b] = m[1].split(" = "), L = [a, b, m[2], m[3]], k = Number(m[4]); expect(eq(L[2], L[3])).toBe(true); expect(A).toBe(k === 3 ? "Opposite numbers add up to 0" : prop(`${L[k - 1]} = ${L[k]}`)); return true; }
    if ((m = /what is (.+)\?$/.exec(s)) || (m = /^Which number is (.+)\? Look/.exec(s))) return isN(ev(m[1]));
    if ((m = /parentheses in (.+)\. Which/.exec(s)) || (m = /shortest way to write (.+)\?$/.exec(s))) { simple(); return is(m[1]); }
  }
  // ---- simplify, expand, add, subtract ----
  if ((m = /^(?:Simplify|Expand and subtract:) (.+?)\.(?: Which expression do you get\?)?$/.exec(s)) || (m = /simplest form of (.+)\?$/.exec(s)) || (m = /^Expand (.+)\.$/.exec(s)) || (m = /^Multiply out (.+)\. Which/.exec(s)) || (m = /^(?:Add|Subtract): (.+)\. Which/.exec(s)) || (m = /^Which expression is the (?:sum|difference) (.+)\?$/.exec(s))) { simple(); return is(m[1]); }
  if ((m = /triangle (?:are|has the sides) (.+), (.+), and (.+?)(?: long)?[.] /.exec(s))) { simple(); return is(`${m[1]} + ${m[2]} + ${m[3]}`); }
  if ((m = /must be added to (.+) to get (.+)\?$/.exec(s)) || (m = /^\((.+)\) \+ \(___\) = (.+)\. Which/.exec(s))) { simple(); return is(`${m[2]} − (${m[1]})`); }
  if ((m = /must be subtracted from (.+) to get (.+)\?$/.exec(s)) || (m = /^\((.+)\) − \(___\) = (.+)\. Which/.exec(s))) { simple(); return is(`${m[1]} − (${m[2]})`); }
  if ((m = /takes in (.+) dollars and spends (.+) dollars\./.exec(s)) || (m = /^Stage A has (.+) seats and stage B has (.+) seats\./.exec(s)) || (m = /Mei has (.+) points and Sam has (.+) points\./.exec(s))) { simple(); return is(`${m[1]} − (${m[2]})`); }
  // ---- factor ----
  if (ch === "5.2") {
    if ((m = /^Factor out (.+) from (.+)\.$/.exec(s))) { expect(A.startsWith(`${m[1]}(`), A).toBe(true); return is(m[2]); }
    if ((m = /^Write (.+) as a product with the factor (.+)\.$/.exec(s))) { expect(A.startsWith(`${m[2]}(`), A).toBe(true); return is(m[1]); }
    if ((m = /^Which expression is a factor of (.+)\?$/.exec(s)) || (m = /^(.+) is an integer times one/.exec(s))) return only((o) => inSum(o, m![1]));
    if ((m = /^Factor (.+)\. (?:Use|Take)/.exec(s)) || (m = /greatest common factor (?:out )?of (.+?)(?:\. What| in front)/.exec(s)) || (m = /^Which way to write (.+) is factored/.exec(s)) || (m = /are equal to (.+)\. Which one cannot/.exec(s))) {
      if (/All four|Which way/.test(s)) for (const o of all) expect(eq(o, m[1]), o).toBe(true);
      return only((o) => { const x = /^\d+\((.+)\)$/.exec(o)!; return eq(o, m![1]) && cont(x[1]) === 1; });
    }
  }
  if (ch === "5.3") {
    if ((m = /^A \w+ \w+ (\d+) \w+, (\d+) \w+, and (\d+) \w+\. /.exec(s))) { const n = m.slice(1).map(Number); return isN(n[0] / n.reduce(gcd)); }
    if ((m = /common factor of (\d+) and n is (\d+)\./.exec(s))) return only((o) => gcd(Number(o), Number(m![1])) === Number(m![2]));
    if ((m = /greatest common factor (\d+) with (\d+)\?/.exec(s))) return only((o) => gcd(Number(o), Number(m![2])) === Number(m![1]));
    if ((m = /common factor of (\w+[²³\w]*) and (\w+[²³\w]*)\?$/.exec(s)) && /[a-z]/.test(m[1])) { const [x, y] = [m[1], m[2]], a = mono(x), b = mono(y), g = mono(A); expect(g.n).toBe(gcd(a.n, b.n)); for (const k of "abcdefghijklmnopqrstuvwxyz") expect(g.c[k] ?? 0, s).toBe(Math.min(a.c[k] ?? 0, b.c[k] ?? 0)); return new Set(all).size === 4; }
    if (/greatest/.test(s)) return isN((s.match(/\d+/g) ?? []).map(Number).reduce(gcd));
  }
  if (ch === "5.4") {
    if ((m = /not a factor of (\w+)\?$/.exec(s)) || (m = /^Three of these are factors of (\w+)\./.exec(s))) return only((o) => !goes(o, m![1]));
    if ((m = /factor of (?:both )?(\w+) and (\w+)\?$/.exec(s))) return only((o) => goes(o, m![1]) && goes(o, m![2]));
    if ((m = /^Which of these is a factor of (\w+)\?$/.exec(s)) || (m = /^Which term goes into (\w+) without/.exec(s))) return only((o) => goes(o, m![1]));
    if ((m = /six terms: (.+)\. How many of them are factors of (\w+)\?$/.exec(s))) { const l = m[1].split(", "); expect(new Set(l).size).toBe(6); return isN(l.filter((o) => goes(o, m![2])).length); }
    if ((m = /^How many of these terms go into (\w+): (.+)\?$/.exec(s))) { const l = m[2].split(", "); expect(new Set(l).size).toBe(6); return isN(l.filter((o) => goes(o, m![1])).length); }
    if ((m = /factors? of (.+)\?$/.exec(s)) && /list/.test(s)) return only((o) => o.split(", ").every((x) => inSum(x, m![1])));
    if ((m = /factor of (.+), but not of (.+)\?$/.exec(s)) || (m = /goes into (.+), but does not go into (.+)\?$/.exec(s))) return only((o) => inSum(o, m![1]) && !inSum(o, m![2]));
  }
  return null;
}
