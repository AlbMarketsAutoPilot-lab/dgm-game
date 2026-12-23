// Grade 6 Topic 3 (Numeric and Algebraic Expressions): every question's answer worked out again from its words, its
// numbers and its picture (factor tree, area model, strips), every mistake checked to be wrong, and every worked line in a
// correction checked (test/math-g6.test.ts). Nothing is taken from the generators: expressions are read here by an own
// reader, and two expressions are equivalent when they agree for four sets of values.
import { expect } from "vitest";
import type { Question } from "../../src/math/course";
import type { CountPic } from "../../src/render/art-count";

const SUP = "⁰¹²³⁴⁵⁶⁷⁸⁹ⁿ"; export const clean = (t: string) => t.replace(/\u00a0/g, " ").replace(/(\d),(?=\d{3}(?!\d))/g, "$1");
export const near = (a: number, b: number) => Number.isFinite(a) && Number.isFinite(b) && Math.abs(a - b) <= 1e-9 * Math.max(1, Math.abs(a), Math.abs(b));
type Vars = Record<string, number>;
const F = "(?:\\d+ )?\\d+\\/\\d+";
/** the value of an expression as a child reads it: "2(x + 3)²", "1 1/2 x", "5c/6", "[20 − (3 + 5)] ÷ 4" */
export function ev(e: string, v: Vars = {}): number {
  let s = e.trim().replace(/\$/g, "");
  expect(/^[\d\s.+−×÷/()[\]a-z⁰¹²³⁴⁵⁶⁷⁸⁹ⁿ]+$/.test(s) && !/[a-z]{4}/.test(s), `an expression: ${e}`).toBe(true);
  s = s.replace(new RegExp(`(?<![\\d./a-z])${F}(?![\\d/])`, "g"), (m) => { const [w, f] = m.includes(" ") ? m.split(" ") : ["0", m]; return `((${w})+(${f}))`; });
  s = s.replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹ⁿ]+/g, (m) => `**(${[...m].map((c) => (c === "ⁿ" ? "n" : SUP.indexOf(c))).join("")})`);
  s = s.replace(/\[/g, "(").replace(/\]/g, ")").replace(/([\d)a-z])\s*(?=[a-z(])/g, "$1*");
  s = s.replace(/×/g, "*").replace(/÷/g, "/").replace(/−/g, "-").replace(/[a-z]/g, (c) => { expect(c in v, `a value for ${c} in ${e}`).toBe(true); return `(${v[c]})`; });
  return Function(`return (${s});`)() as number;
}
export const letters = (e: string) => [...new Set(e.match(/[a-zⁿ]/g) ?? [])].map((c) => (c === "ⁿ" ? "n" : c));
const TRY = [[7.25, 3.5, 11.125], [2, 5, 9], [13.75, 1.5, 0.625], [0.8, 17.3, 4.1]];
const eqv = (a: string, b: string) => { const l = [...new Set([...letters(a), ...letters(b)])].sort(); return TRY.every((t) => { const v = Object.fromEntries(l.map((c, i) => [c, t[i]])); return near(ev(a, v), ev(b, v)); }); };
/** the expressions in a text: longest runs of numbers, single letters, signs and parentheses; "=" and blanks may be in them */
export function runs(t: string): string[] {
  const w = t.replace(/[?:;"“”]/g, " | ").split(/\s+/), out: string[] = []; let cur: string[] = [];
  const flush = () => { while (cur.length && /^[+−×÷=]$/.test(cur[cur.length - 1])) cur.pop(); while (cur.length && /^[+−×÷=]$/.test(cur[0])) cur.shift(); if (cur.length) out.push(cur.join(" ")); cur = []; };
  for (let i = 0; i < w.length; i++) {
    const x = w[i], b = x.replace(/[.,]+$/, "");
    const ok = /^(?:[+−×÷=]|[([]*(?:\$?\d[\d.]*(?:\/\d+)?|___)?[a-z]{0,2}(?:[⁰¹²³⁴⁵⁶⁷⁸⁹ⁿ]+[a-z]?)*(?:\/\d+)?[)\]⁰¹²³⁴⁵⁶⁷⁸⁹ⁿ]*(?:\([^\s]+\)?[⁰¹²³⁴⁵⁶⁷⁸⁹ⁿ]*)?[)\]⁰¹²³⁴⁵⁶⁷⁸⁹ⁿ]*)$/.test(b) && b !== "" && !(/^[a-z]{2}$/.test(b) && !["ab", "cd", "mn", "pq", "st", "xy"].includes(b));
    const op = (y: string | undefined) => !!y && /^[+−×÷=]$/.test(y);
    // "a" is a word, unless a sign stands beside it
    if (!ok || (b === "a" && !op(w[i + 1]) && !op(w[i - 1]))) { flush(); continue; }
    if (cur.length && !op(b) && !op(cur[cur.length - 1]) && !/^\d+\/\d+[)\]]*[⁰¹²³⁴⁵⁶⁷⁸⁹]*$/.test(b) && !(/\/\d+$/.test(cur[cur.length - 1]) && /^(?:[a-z][²³]?|\()/.test(b))) flush();
    cur.push(b);
    if (b !== x) flush();
  }
  flush();
  return out;
}
/** every sum in a correction is right: "3 × 25 = 75", and for every value of the letters "9 × 2x = 18x" */
export const worked = (t: string) => {
  for (const r of runs(t)) { const s = r.split(" = "); if (s.length < 2 || r.includes("___")) continue; const l = letters(r); if (l.length && (/^[a-z]²?$/.test(s[0]) || !s.every((x) => /[a-z]/.test(x)))) continue; for (const x of s.slice(1)) expect(eqv(s[0], x), `${r} in: ${t}`).toBe(true); }
};
export const nums = (t: string) => (t.match(new RegExp(`${F}|\\d+(?:\\.\\d+)?`, "g")) ?? []).map((x) => ev(x));
const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a), lcm = (a: number, b: number) => (a / gcd(a, b)) * b, abs = Math.abs;
const all = (f: (a: number, b: number) => number) => (l: number[]) => l.reduce(f), G_ = all(gcd), L_ = all(lcm), sum = all((a, b) => a + b);
const primes = (n: number): number[] => { const o: number[] = []; for (let p = 2; n > 1; p++) while (n % p === 0) { o.push(p); n /= p; } return o; };
const isP = (n: number) => n > 1 && primes(n).length === 1;
/** the steps of an expression in their order, and the line after each */
function steps(e: string): { s: string[]; l: string[] } {
  const r = { s: [] as string[], l: [] as string[] }; let t = e.trim();
  for (let k = 0; k < 20 && /[+−×÷⁰¹²³⁴⁵⁶⁷⁸⁹]/.test(t); k++) {
    const inner = [...t.matchAll(/[([]([^()[\]]*)[)\]]/g)].find((m) => /[+−×÷⁰¹²³⁴⁵⁶⁷⁸⁹]/.test(m[1])), part = inner ? inner[1] : t, at = inner ? inner.index! + 1 : 0;
    const N = "\\d+(?:\\.\\d+)?", m = new RegExp(`${N}[⁰¹²³⁴⁵⁶⁷⁸⁹]+`).exec(part) ?? new RegExp(`${N} [×÷] ${N}`).exec(part) ?? new RegExp(`${N} [+−] ${N}`).exec(part);
    if (!m) break;
    r.s.push(m[0]); t = t.slice(0, at + m.index) + String(ev(m[0])) + t.slice(at + m.index + m[0].length);
    t = t.replace(/[([](\d+(?:\.\d+)?)[)\]]/g, "$1"); r.l.push(t);
  }
  return r;
}
const bare = (e: string) => e.replace(/[()[\]]/g, "");
/** the value that a named mistake leads to */
const slip: Record<string, (e: string) => number> = {
  leaves: (e) => ev(bare(e)),
  base: (e) => ev(e.replace(/²/g, " × 2")),
  power: (e) => ev(e.replace(/(\d+) × (\([^)]+\))²/, "($1 × $2)²")),
  each: (e) => ev(e.replace(/\((\d+) ([+−]) (\d+)\)²/, "($1² $2 $3²)")),
  early: (e) => (/^\d+ [+−]/.test(e) ? ev(e.replace(/^(\d+ [+−] \d+)/, "($1)")) : ev(e.replace(/^(\d+) × (\([^)]+\)²) ([+−]) (\d+)$/, "$1 × ($2 $3 $4)"))),
};
const slipOf = (t: string) => slip[/eav(?:es|ing) out/.test(t) ? "leaves" : /base by the exp/.test(t) ? "base" : /before the power/.test(t) ? "power" : /quar(?:es|ing) each/.test(t) ? "each" : "early"];
/** words as an expression: "7 times the difference of n and 10" */
function words(t: string): string {
  const w = t.replace(/,/g, "").trim(), A = "([a-z]|\\d+)"; let m: RegExpExecArray | null; const R = (p: string) => (m = new RegExp(`^${p}$`).exec(w));
  const g = (i: number) => m![i];
  if (R(`the square of the (sum|difference) of ${A} and ${A} divided by (\\d+)`)) return `(${g(2)} ${g(1) === "sum" ? "+" : "−"} ${g(3)})² ÷ ${g(4)}`;
  if (R(`the square of the (sum|difference) of ${A} and ${A}`)) return `(${g(2)} ${g(1) === "sum" ? "+" : "−"} ${g(3)})²`;
  if (R(`the sum of the squares of ${A} and ${A}`)) return `${g(1)}² + ${g(2)}²`;
  if (R(`the square of ${A} (increased|decreased) by (\\d+) times ${A}`)) return `${g(1)}² ${g(2) === "increased" ? "+" : "−"} ${g(3)} × ${g(4)}`;
  if (R(`(\\d+) times the cube of ${A}`)) return `${g(1)} × ${g(2)}³`;
  if (R(`the cube of the product of ${A} and ${A}`)) return `(${g(1)} × ${g(2)})³`;
  if (R(`(\\d+) times the (sum|difference) of ${A} and ${A}`)) return `${g(1)} × (${g(3)} ${g(2) === "sum" ? "+" : "−"} ${g(4)})`;
  if (R(`the (sum|difference) of ${A} and ${A} divided by (\\d+)`)) return `(${g(2)} ${g(1) === "sum" ? "+" : "−"} ${g(3)}) ÷ ${g(4)}`;
  if (R(`the quotient of ${A} and ${A} (increased|decreased) by (\\d+)`)) return `${g(1)} ÷ ${g(2)} ${g(3) === "increased" ? "+" : "−"} ${g(4)}`;
  if (R(`(\\d+) (more|less) than (\\d+) times ${A}`)) return `${g(3)} × ${g(4)} ${g(2) === "more" ? "+" : "−"} ${g(1)}`;
  if (R(`the quotient of ${A} and ${A}`)) return `${g(1)} ÷ ${g(2)}`;
  if (R(`one of (\\d+) equal parts of ${A}`)) return `${g(2)} ÷ ${g(1)}`;
  if (R(`${A} (?:less than|subtracted from) ${A}`)) return `${g(2)} − ${g(1)}`;
  if (R(`${A} (?:more than|added to) ${A}`)) return `${g(2)} + ${g(1)}`;
  if (R(`${A} decreased by ${A}`)) return `${g(1)} − ${g(2)}`;
  if (R(`${A} increased by ${A}`)) return `${g(1)} + ${g(2)}`;
  if (R(`(\\d+) times ${A}`)) return `${g(1)} × ${g(2)}`;
  expect(null, `words: ${t}`).not.toBeNull(); return "";
}
/** which property an equation shows */
function prop(e: string): string {
  const [a, b] = e.split(" = "); let m: RegExpExecArray | null;
  if (/^1 × /.test(a)) return a.slice(4) === b ? "Identity property of multiplication" : "none";
  if (/ \+ 0$/.test(a)) return a.slice(0, -4) === b ? "Identity property of addition" : "none";
  if (/^\d+ \+ [\d(]/.test(a) && / \+ \(/.test(b)) { // one step inside a longer sum
    if ((m = /^(\d+) \+ \((\S+) \+ (\S+)\)$/.exec(a)) && b === `${m[1]} + (${m[3]} + ${m[2]})`) return "Commutative property of addition";
    if ((m = /^(\d+) \+ (\d+\([^)]+\))$/.exec(a)) && b.startsWith(`${m[1]} + (`)) return "Distributive property";
  }
  if ((m = /^\((\S+) \+ (\S+)\) \+ (\S+)$/.exec(a)) && b === `${m[1]} + (${m[2]} + ${m[3]})`) return "Associative property of addition";
  if ((m = /^(\S+) \+ \((\S+) \+ (\S+)\)$/.exec(a)) && b === `(${m[1]} + ${m[2]}) + ${m[3]}`) return "Associative property of addition";
  if ((m = /^(\S+) × \((\S+) × (\S+)\)$/.exec(a)) && b === `(${m[1]} × ${m[2]}) × ${m[3]}`) return "Associative property of multiplication";
  if ((m = /^(\([^)]+\)) × (\d+)$/.exec(a)) && b === `${m[2]} × ${m[1]}`) return "Commutative property of multiplication";
  if (/^\d+\([^)]+\)$/.test(a) && !b.includes("(")) return "Distributive property";
  if ((m = /^(\S+) \+ (\S+)$/.exec(a)) && b === `${m[2]} + ${m[1]}`) return "Commutative property of addition";
  return "none";
}
/** the terms of a sum, with their signs left out */
const terms = (e: string) => { const o: string[] = []; let d = 0, c = ""; for (const w of e.split(" ")) { if (d === 0 && /^[+−]$/.test(w)) { o.push(c.trim()); c = ""; } else c += ` ${w}`; d += (w.match(/\(/g) ?? []).length - (w.match(/\)/g) ?? []).length; } return [...o, c.trim()]; };
const coef = (t: string) => { const l = letters(t); return ev(t, Object.fromEntries(l.map((c) => [c, 1]))); };
/** what kind of expression it is, from its last step */
function kindOf(e: string): string {
  if (/^\d+\([a-z] \+ \d+\)$/.test(e)) return `product of ${parseInt(e, 10)} and a sum`;
  if (/^\d+\([a-z] − \d+\)$/.test(e)) return `product of ${parseInt(e, 10)} and a difference`;
  if (/^\([a-z] \+ \d+\) ÷ \d+$/.test(e)) return "quotient with a sum in it";
  if (/^\([a-z] − \d+\) ÷ \d+$/.test(e)) return "quotient with a difference in it";
  if (/^[a-z] ÷ \d+ − \d+$/.test(e)) return "difference that starts with a quotient";
  if (/^\d+[a-z] \+ \d+$/.test(e)) return "sum of a product and a constant";
  return "none";
}
/** "6(4x + 3)" → its factor and its terms */
const fac = (e: string): { f: string; t: string[] } | null => { const m = /^(\d*[a-z]?)\((.+)\)$/.exec(e); return m && !/[()×]/.test(m[2]) ? { f: m[1], t: terms(m[2]) } : null; };
const vk = (t: string) => t.replace(/[^a-z²]/g, "");
/** nothing more goes into the terms in the parentheses */
const done = (e: string) => { const x = fac(e); if (!x) return false; const c = x.t.map(coef); return c.every((n) => Number.isInteger(n)) && G_(c) === 1 && !(x.t.length > 1 && letters(e).some((l) => x.t.every((t) => t.includes(l)))); };
const mins = (t: string) => { const [, h, m, p] = /^(\d+):(\d\d) ([ap])/.exec(t)!; return ((Number(h) % 12) + (p === "p" ? 12 : 0)) * 60 + Number(m); };
const short = (e: string) => { const t = terms(e), k = t.map(vk); return !e.includes("(") && !e.includes("×") && new Set(k).size === k.length; };

export function checkT3(q0: Question, id: string): boolean | null {
  const q: Question = { ...q0, question: clean(q0.question), answer: clean(q0.answer), right: clean(q0.right), wrong: q0.wrong.map((w) => ({ option: clean(w.option), text: clean(w.text) })) };
  const s = q.question, pic = q.pic as CountPic | undefined, bad = q.wrong.map((w) => w.option), opts = [q.answer, ...bad], ch = id.replace("/us", "").slice(3);
  worked(q.right.slice(q.answer.length + 1)); q.wrong.forEach((w) => worked(w.text));
  let g: string[] = [];
  const G = (r: RegExp) => { const m = r.exec(s); if (m) g = m.slice(1).filter((x) => x !== undefined); return !!m; };
  const pred = (f: (o: string) => boolean) => { expect(f(q.answer), `${s} → ${q.answer}`).toBe(true); for (const b of bad) expect(f(b), `${s} → ${b} is also right`).toBe(false); return true; };
  const to = (e: string | number) => pred((o) => eqv(o, String(e)));
  const val = (x: number) => { expect(Number.isFinite(x), s).toBe(true); return pred((o) => near(ev(o), x)); };
  const is = (t: string) => { expect(q.answer, s).toBe(t); expect(bad.includes(t)).toBe(false); return true; };
  const best = (f: (o: string) => number, up: boolean) => { const v = opts.map((o) => f(o) * (up ? 1 : -1)); for (const x of v.slice(1)) expect(v[0], `${s} → ${q.answer}`).toBeGreaterThan(x + 1e-9); return true; };
  /** the option in place of the letter or the blank makes the equation true */
  const solve = (e: string) => pred((o) => { const [a, b] = e.replace("___", " z").split(" = "), l = letters(e.replace("___", " z")); expect(l.length, e).toBe(1); const v = { [l[0]]: ev(o) }; return near(ev(a, v), ev(b, v)); });
  const N = nums(s), E = runs(s), big = [...E].sort((a, b) => b.length - a.length)[0] ?? "", eq = E.find((x) => x.includes("=")) ?? "";
  const value = () => (G(/^(?:Evaluate|Find the value of|Find the sum:|Multiply:|What is) ([^a-z]+?)(?:\. What do you get\?|\. What is the product\?|\.|\?)$/) ? to(g[0]) : null);

  if (ch === "3.1.1") {
    if (/^A /.test(s)) { const p = [...s.matchAll(/(\d+) \w+ (?:with |\()(\d+) /g)]; expect(p.length, s).toBe(2); return val(p.reduce((v, m) => v * Number(m[2]) ** Number(m[1]), 1)); }
    if (/without exponents|Write out/.test(s)) return pred((o) => !/[⁰-⁹²³]/.test(o) && eqv(o, big));
    expect(big.includes("×"), s).toBe(true);
    if (/power of|as one power|Which power/.test(s)) expect(/^\S+(?: \d+\/\d+\))?[⁰¹²³⁴⁵⁶⁷⁸⁹]+$/.test(q.answer), q.answer).toBe(true);
    expect(/[⁰¹²³⁴⁵⁶⁷⁸⁹]/.test(q.answer)).toBe(true); return to(big);
  }
  if (ch === "3.1.2") {
    if (G(/(greatest|least)(?: value)?\?$/)) return best((o) => ev(o), g[0] === "greatest");
    if (G(/^(\S+) is how many times (\S+)\?$/)) return val(ev(g[0]) / ev(g[1]));
    if (G(/^(\S+) is multiplied by a number, and the product is (\S+)\. /)) return val(ev(g[1]) / ev(g[0]));
    if (G(/^(?:You know that )?(\S+) (?:=|is) (\d+)\. (?:Use this to find|How much is) (\S+?)[.?]$/)) { expect(ev(g[0])).toBe(Number(g[1])); return val(ev(g[2])); }
    return value();
  }
  if (ch === "3.1.3") {
    if (/NOT equal|Which one is not\?/.test(s)) return pred((o) => !near(ev(o), N[N.length - 1]));
    if (/How many more/.test(s)) { const [a, b] = E.filter((x) => x.includes("×")).map((x) => ev(x)); return val(a - b); }
    if (G(/^Find n so that (.+) is equal to (\S+)\.$/)) return solve(`${g[0]} = ${g[1]}`);
    if (G(/^A number times (\S+) is (\S+)\. /)) return solve(`___ × ${g[0]} = ${g[1]}`);
    return eq ? solve(eq) : value();
  }
  if (ch === "3.1.4") {
    if (G(/^(\d+) is a power of (\d+)\. /)) return pred((o) => Number(g[1]) ** ev(o) === Number(g[0]));
    if (G(/n([²³])\S* (?:lies|is) between (\d+) and (\d+)/)) return pred((o) => { const x = ev(o) ** (g[0] === "²" ? 2 : 3); return x > Number(g[1]) && x < Number(g[2]); });
    if (G(/used as a factor (\d+) times gives (\S+)\. /)) return pred((o) => near(ev(o) ** Number(g[0]), Number(g[1])));
    if (G(/n for which (\d+)ⁿ is greater than (\d+)\?|multiplied by (\d+) again and again\. After how many steps is it greater than (\d+) for/)) return pred((o) => Number(g[0]) ** ev(o) > Number(g[1]) && Number(g[0]) ** (ev(o) - 1) <= Number(g[1]));
    return eq ? solve(eq) : null;
  }
  if (ch === "3.2.1") {
    if (pic?.kind === "tree") { const t = pic.nodes.map((n) => n[0]), i = t.indexOf("?"); expect(t.length).toBe(7); return pred((o) => { const v = t.map((x, j) => Number(j === i ? o : x)); return v[0] === v[1] * v[2] && v[1] === v[3] * v[4] && v[2] === v[5] * v[6] && v.slice(3).every(isP); }); }
    if (/^How many different|How many different primes/.test(s)) return val(new Set(primes(N[0])).size);
    if (/greatest prime factor|What is the greatest one/.test(s)) return val(Math.max(...primes(N[0])));
    if (/NOT a factor/.test(s)) return pred((o) => ev(big.replace("N = ", "")) % ev(o) !== 0);
    if (/is the prime number p|What is p\?/.test(s)) { expect(isP(ev(q.answer))).toBe(true); return solve(eq || `${big} = ${N[0]}`); }
    if (/^What number has|What is the number\?/.test(s)) return to(big);
    return pred((o) => near(ev(o), N[0]) && nums(o).every(isP));
  }
  if (ch === "3.2.2" || ch === "3.2.3") {
    const L = ch === "3.2.3", f = L ? L_ : G_, pr = (o: string) => { const v = nums(o); expect(v.length, o).toBe(2); return v; };
    if (/LCM 441|have the GCF (\d+) and|their least common multiple is/.test(s) || (L && /greatest common factor|GCF/.test(s))) { G(/of (\d+) and n is (\d+), and their least common multiple is (\d+)/) ? (g = [g[1], g[2], g[0]]) : G(/GCF (\d+) and the LCM (\d+)\. One of them is (\d+)/); const [d, m, a] = g.map(Number); return pred((o) => gcd(ev(o), a) === d && lcm(ev(o), a) === m); }
    if (G(/^A = (.+) and B = (.+)\. What|prime factorizations (.+) and (.+)\. What/)) return val(f(g.map((x) => ev(x))));
    if (/^Which two numbers|Which pair can it be/.test(s)) return pred((o) => f(pr(o)) === N[0]);
    if (/Which pair fits|Which numbers can they be/.test(s)) return pred((o) => gcd(pr(o)[0], pr(o)[1]) === N[0] && sum(pr(o)) === N[1]);
    if (G(/^(\d+) is the (?:GCF|LCM) of (\d+) and another|of (\d+) and n is (\d+)\. /)) { const [a, b] = /another/.test(s) ? [g[1], g[0]] : g; return pred((o) => f([ev(o), Number(a)]) === Number(b)); }
    return /^(?:What is the (?:greatest common factor|least common multiple) of|Find the (?:GCF|LCM) of|Find the greatest number that goes into|Find the least number that is a multiple of) [\d, and]+(?:without a remainder)?[.?]$/.test(s) ? val(f(N)) : null;
  }
  if (ch === "3.2.4") {
    if (G(/^A = (.+) and B = (.+)\. (?:Which|B is)|^Which product is the (?:LCM|GCF) of (.+) and (.+)\?$|do you multiply (.+) to get (.+)\?$/)) { const v = g.map((x) => ev(x)); return val(/least common|LCM/.test(s) ? L_(v) : /greatest common|GCF/.test(s) ? G_(v) : v[1] / v[0]); }
    if (/square number|exponents are even/.test(s)) { const n = ev(big.replace("N = ", "")); let k = 1; while (!Number.isInteger(Math.sqrt(n * k))) k++; return val(k); }
    if (G(/^The prime factorization of (\d+) is (.+ⁿ.*)\. What is the exponent n/)) return solve(`${g[0]} = ${g[1]}`);
    if (/ⁿ/.test(s)) return solve(eq);
    if (/^What number has|What is the number\?/.test(s)) return to(big);
    return pred((o) => near(ev(o), N[0]) && o.split(" × ").every((x) => isP(parseInt(x, 10))));
  }
  if (ch === "3.2.5") {
    if (G(/^(?:At|Two trams leave together at) (\d+:\d\d [ap]\.m\.)/)) { const [a, b] = [...s.matchAll(/every (\d+) min/g)].map((m) => Number(m[1])); return pred((o) => mins(o) === (mins(g[0]) + lcm(a, b)) % 1440); }
    expect(N.length, s).toBe(2);
    if (/What is the greatest number of|can \w+ make at most|long can each piece be|largest tile that fits/.test(s)) return val(G_(N));
    if (/next place with both|at the same place again|both leave together again|blink together again/.test(s)) return val(L_(N));
    if (/are in each \w+(?: \w+)?\?$|does one .+ get\?$/.test(s)) return val(N[0] / G_(N));
    if (/How many pieces are there in all/.test(s)) return val(sum(N) / G_(N));
    if (/^\w+(?: \w+)? come in packs of|in packs of \d+, to have/.test(s)) { const first = /^(?:\w+ buys )?(.+?)(?: come)? in packs/.exec(s)![1].toLowerCase(); expect(/packs of ([^\d.]+?) (?:that \w+ can buy|are needed)/.exec(s)![1], s).toBe(first); return val(L_(N) / N[0]); }
    return null;
  }
  if (ch === "3.2.6") {
    if (s.includes("___")) return solve(eq);
    if (/NOT equal|Which one is not/.test(s)) return pred((o) => !near(ev(o), sum(N)));
    const n = nums(E.find((x) => x.includes("+")) ?? ""), t = n.length ? n : N; return pred((o) => near(ev(o), sum(t)) && parseInt(o, 10) === G_(t) && /^\d+\(/.test(o));
  }
  if (ch === "3.3.8") {
    if (/^Three of these|has a mistake/.test(s)) return pred((o) => { const [a, b] = o.split(" = "); return !near(ev(a), ev(b)); });
    if (G(/^\w+ works out (.+)\. Line 1: (.+)\. Line 2: (.+)\. Line 3: (.+)\. (?:Which|In which) line/)) { const v = g.map((x) => ev(x)), i = v.findIndex((x) => !near(x, v[0])); return is(i < 0 ? "No line is wrong" : `Line ${i}`); }
    if (G(/^(\w+) says that (.+) = (\d+)\. (\w+) says that it is (\d+)\./)) { const v = ev(g[1]), a = near(v, ev(g[2])), b = near(v, ev(g[4])); expect(a && b).toBe(false); return is(a ? `${g[0]} is right` : b ? `${g[3]} is right` : `Neither: it is ${v}`); }
    if (G(/^\w+ (?:says that|works out) (.+?) (?:=|and gets) (\d+)\. What/)) { const [e, w] = g; expect(near(ev(e), Number(w))).toBe(false); return pred((o) => near(slipOf(o)(e), Number(w))); }
    if (G(/^The answer (\d+) for (.+) is wrong\./)) return val(abs(ev(g[1]) - Number(g[0])));
    if (G(/^\w+ works out (.+), but (.+) and gets (\d+)\. How far/)) { expect(near(slipOf(g[1])(g[0]), Number(g[2])), s).toBe(true); return val(abs(ev(g[0]) - Number(g[2]))); }
    if (G(/^\w+ writes (.+) = (.+)\. How much is missing|^\w+ thinks that (.+) and (.+) are the same\./)) return val(abs(ev(g[0]) - ev(g[1])));
    return null;
  }
  if (ch === "3.3.4") {
    const V = (e: string) => { expect(/undefined|NaN/.test(e), s).toBe(false); return pred((o) => near(ev(o), ev(e))); }, n = N;
    if (/tickets for/.test(s)) { expect(n[0]).toBe(n[2]); return V(`${n[0]} × ${n[1]} + ${n[2]} × ${n[3]} − ${n[4]}`); }
    if (/friends each pay/.test(s)) return V(`${n[0]} × ${n[1]} + ${n[0]} × ${n[2]} − ${n[3]}`);
    if (/packs of|trays of/.test(s)) return /equal boxes/.test(s) ? V(`(${n[1]} × ${n[2]} + ${n[3]}) ÷ ${n[0]}`) : V(`(${n[0]} × ${n[1]} + ${n[2]}) ÷ ${n[3]}`);
    if (/square field/.test(s)) return V(`${n[0]} × ${n[1]} − ${n[2]} × ${n[3]} + ${n[4]}`);
    if (/square floor/.test(s)) return V(`${n[0]} × ${n[1]} − ${n[2]} × ${n[3]}`);
    if (/chain letter/.test(s)) { expect(n.length).toBe(4); return V(`${n[0]} × ${Array(n[2]).fill(n[1]).join(" × ")} − ${n[3]}`); }
    if (/bacteria/.test(s)) return V(`${n[0]} × ${Array(n[2]).fill(n[1]).join(" × ")} − ${n[3]}`);
    if (/a day and sells|a week, spends/.test(s)) return V(`((${n[0]} − ${n[1]}) × ${n[2]} + ${n[3]}) ÷ ${n[4]}`);
    if (/shirts/.test(s)) return V(`${n[1]} × ${n[2]} + (${n[0]} − ${n[1]}) × ${n[3]} + ${n[4]}`);
    if (/zoo/.test(s)) return V(`${n[1]} × ${n[2]} + (${n[0]} − ${n[1]}) × ${n[3]} + ${n[4]}`);
    return null;
  }
  if (ch === "3.3.5") {
    const ln = (e: string, k: number) => pred((o) => o === steps(e).l[k - 1]);
    if (G(/only the first step of (.+)\. What do you write|^(.+) is worked out one step at a time\. What is the next line/)) return ln(g[0], 1);
    if (G(/^What is left of (.+) after the parentheses and the power are done|^In (.+), you work out the parentheses and then the power\./)) return ln(g[0], 2);
    if (G(/^Three steps of (.+) are done|^Work out (.+) one step at a time\. What do you have after three/)) return ln(g[0], 3);
    if (G(/^(.+) is worked out one step at a time\. What is the last step|^Which step comes last in (.+)\?$/)) { const l = steps(g[0]).s; return is(l[l.length - 1]); }
    return s.includes("___") ? solve(eq) : null;
  }
  if (/^3\.3\.[12367]$/.test(ch)) {
    if (G(/^Which step comes first in (.+)\?$|^What do you work out first in (.+)\?$/)) return is(steps(g[0]).s[0]);
    if (G(/^What is the difference between (.+) and (.+)\?$|^How much greater is (.+) than (.+)\?$|^Work out (.+) and (.+)\. What is the difference/)) return val(/greater/.test(s) ? ev(g[0]) - ev(g[1]) : abs(ev(g[0]) - ev(g[1])));
    if (/brackets/.test(s) && G(/\[(.+)\]/)) return val(ev(g[0]));
    if (/(?:do NOT change the value of|can you leave them out)/.test(s) && G(/value of (.+)\?$|^(.+) is written with/)) return pred((o) => { expect(bare(o)).toBe(g[0]); return near(ev(o), ev(g[0])); });
    if (G(/^Put parentheses into (.+) so that the value is (\d+)\.|^Where must the parentheses in (.+) stand to get (\d+)\?$|says that (.+) = (\d+)\. Which parentheses/) || G(/with the value (\d+), but writes (.+) without parentheses/)) { const [e, v] = /^\d+$/.test(g[0]) ? [g[1], g[0]] : g; expect(near(ev(e), Number(v)), s).toBe(false); return pred((o) => { expect(bare(o)).toBe(e); return near(ev(o), Number(v)); }); }
    if (G(/(greatest|least|the most)(?: value)?\?$/)) return best((o) => ev(o), g[0] !== "least");
    if (G(/^The value is (\S+)\. Which|^Which expression has the value (\S+)\?$/)) return val(Number(g[0]));
    if (G(/n is greater than (\d+)/)) { const m = Number(g[0]), [a, b] = eq.split(" = "); return pred((o) => ev(o) > m && near(ev(a, { n: ev(o) }), ev(b))); }
    return eq && letters(eq).length === 1 ? solve(eq) : value();
  }
  if (ch === "3.4.1") {
    if (G(/^Write "(.+)" as an expression|^Which expression means "(.+)"/)) return to(words(g[0]));
    if (G(/^How do you say (.+) in words|^Which words describe (.+)\?$/)) return pred((o) => eqv(words(o), g[0]));
    if (G(/number ([a-z])\. It is (\d+) (more|less) than (\d+) times/)) return to(`(${g[0]} ${g[2] === "more" ? "−" : "+"} ${g[1]}) ÷ ${g[3]}`);
    if (G(/number times (\d+), (plus|minus) (\d+), is \w+'s number ([a-z])\./)) return to(`(${g[3]} ${g[1] === "plus" ? "−" : "+"} ${g[2]}) ÷ ${g[0]}`);
    if (G(/^([a-z]) is the (greatest|least) of (three|four|five) (whole|even) numbers|^(Three|Four|Five) (whole|even) numbers follow each other, and ([a-z]) is the (greatest|least)\./)) { const [x, up, w, k] = /^[a-z]$/.test(g[0]) ? g : [g[2], g[3], g[0], g[1]], n = { three: 3, four: 4, five: 5 }[w.toLowerCase()]!, st = k === "even" ? 2 : 1; return to(Array.from({ length: n }, (_, i) => `(${x} ${up === "least" ? "+" : "−"} ${i * st})`).join(" + ")); }
    return null;
  }
  if (ch === "3.4.2") {
    const n = N, at = (r: RegExp) => { const m = r.exec(s); expect(m, `${r} in ${s}`).not.toBeNull(); return m![1]; };
    if (/What does|What is the meaning of/.test(s)) { const [w, r] = [/(?:does|meaning of) (\S+?)(?: stand|\?)/.exec(s)![1], /is? (\d+) \+ |costs (\d+) \+ /.exec(s)!], fix = r[1] ?? r[2], per = /\+ (\d+)h/.exec(s)![1]; expect(new RegExp(`\\$${per} (?:an hour|for each hour)`).test(s) && new RegExp(`\\$${fix}(?: once|\\.)`).test(s), s).toBe(true); return is(w === `${per}h` ? "The price for all h hours, without the helmet" : w === per ? "The price for one hour" : "The price for the helmet"); }
    if (/^A fair|^A gym/.test(s)) return to(`${n[0]} + ${n[1]} × ${at(/([a-z]) (?:rides|months)/)}`);
    if (/^Renting a kayak/.test(s)) return to(`${n[1]} + ${n[0]} × h`);
    if (/books on \d+ shelves/.test(s)) return to(`x ÷ ${n[0]} ${/shelf gets/.test(s) ? "+" : "−"} ${n[1]}`);
    if (/children share/.test(s)) return to(`x ÷ ${n[0]} ${/finds/.test(s) ? "+" : "−"} ${n[1]}`);
    if (/^A baker|a week for/.test(s)) return to(`x × ${n[0]} − y`);
    if (/pages a day|dollars a day/.test(s)) return to(`p − ${n[0]} × d`);
    if (/^A ticket/.test(s)) return to(`${n[0]} × x + ${n[1]} × y`);
    if (/^A box holds/.test(s)) return to(`${n[0]} × x + ${n[1]} × y`);
    if (/^A phone plan/.test(s)) { expect(n[3]).toBe(n[1]); return to(`${n[0]} + (g − ${n[1]}) × ${n[2]}`); }
    if (/^The first \d+ photos/.test(s)) return to(`${n[1]} + (p − ${n[0]}) × ${n[2]}`);
    if (/^Parking/.test(s)) return to(`${n[0]} + (h − ${n[1]}) × ${n[2]}`);
    if (/units more than/.test(s)) return to(`w + w + 2 × (${n[1]} × w + ${n[0]})`);
    if (/times the width plus/.test(s)) return to(`w + w + 2 × (${n[0]} × w + ${n[1]})`);
    if (/^A bus has|visit a cave/.test(s)) return to(`${n[0]} × ${n[1]} + (n − ${n[0]}) × ${n[2]}`);
    return null;
  }
  if (ch === "3.4.3") {
    if (G(/^What is the coefficient of ([a-z]) in (.+)\?$|^By what number is ([a-z]) multiplied in (.+)\?$/)) return val(coef(terms(g[1]).find((t) => t.includes(g[0]))!));
    if (G(/^Which part of (.+) always stays the same|^Which term of (.+) is the constant/)) return pred((o) => o === terms(g[0]).find((t) => !/[a-z]/.test(t)));
    if (G(/^Which is a term of the expression (.+)\?$|^Which of these is one term of (.+)\?$/)) return pred((o) => terms(g[0]).includes(o));
    if (G(/^How many terms does (.+) have|^Count the terms of (.+)\. How/)) return val(terms(g[0]).length);
    if (G(/^"A (.+)": which|^Which expression is a (.+)\?$/)) return pred((o) => kindOf(o) === g[0]);
    if (G(/^Which words describe the parts of (.+)\?$|^Look at the last step of (.+)\. What/)) return pred((o) => o.replace(/^An? /, "") === kindOf(g[0]));
    if (/3 terms/.test(s) && (G(/coefficient of ([a-z]) is (\d+), the constant is (\d+)/) || G(/constant (\d+), and the coefficient (\d+) for ([a-z])/))) { const [x, c, k] = /^[a-z]$/.test(g[0]) ? g : [g[2], g[1], g[0]]; return pred((o) => { const t = terms(o), a = t.filter((y) => y.includes(x)); return t.length === 3 && t.includes(k) && a.length === 1 && a[0] === `${c}${x}` && !o.includes(`− ${a[0]}`) && !o.includes(`− ${k}`); }); }
    return null;
  }
  if (/^3\.5\.[12]$/.test(ch)) {
    if (G(/^Put ([a-z]) = (\d+) into all four\. Which value is the (greatest|least)|value for ([a-z]) = (\d+)\?$/)) { const [x, n] = g, up = /the greatest/.test(s); return best((o) => ev(o, { [x]: Number(n) }), up); }
    if (!G(/^(?:Evaluate|Find the value of) (.+?) (?:when|for) (.+)\.$/)) return null;
    const v = Object.fromEntries(g[1].split(" and ").map((x) => { const [a, b] = x.split(" = "); return [a, ev(b)]; })); return val(ev(g[0], v));
  }
  if (ch === "3.5.3") {
    const n = N[N.length - 1], ab = [...s.matchAll(new RegExp(`([a-z]) = (${F}|\\d+(?:\\.\\d+)?)`, "g"))].map((m) => [m[1], ev(m[2])] as const), v = Object.fromEntries(ab);
    if (/^Pool Blue|has saved/.test(s)) { const e = E.filter((x) => /\d n?|n/.test(x) && /\+/.test(x)); expect(e.length, s).toBe(2); return val(abs(ev(e[0], { n }) - ev(e[1], { n }))); }
    if (/^A rectangle is a|perimeter of a rectangle/.test(s)) { expect(big).toContain("2(a + b)"); return val(2 * (v.a + v.b)); }
    if (/six faces|square (?:centimeters|inches) of paper/.test(s)) { const e = v.s ?? n; expect(s).toContain("6s²"); return val(6 * e * e); }
    if (/volume/.test(s)) { const e = v.s ?? n; expect(s).toContain("s³"); return val(e ** 3); }
    if (/^Someone bikes/.test(s)) return val(N[0] * v.x + N[1] * v.y);
    if (/biking and y hours walking/.test(s)) return val(ev(E.find((x) => x.includes("+"))!, v));
    if (G(/^A taxi takes \$(\S+) at the start and \$(\S+) for each \w+: (.+)\. How/)) { expect(eqv(g[2], `${g[0]} + ${g[1]} × d`), s).toBe(true); return val(Number(g[0]) + Number(g[1]) * n); }
    const e = E.find((x) => x.includes("+")), l = e ? letters(e) : []; return e && l.length === 1 && /costs/.test(s) ? val(ev(e, { [l[0]]: n })) : null;
  }
  if (ch === "3.6.1") {
    if (s.includes("___")) { const [a, b] = eq.split(" = "), l = letters(eq)[0]; return pred((o) => TRY.every((t) => near(ev(o) * ev(a.replace("___", ""), { [l]: t[0] }), ev(b, { [l]: t[0] })))); }
    return G(/to write (.+) without parentheses\.$|equivalent to (.+)\?$/) ? pred((o) => eqv(o, g[0]) && !o.includes("(")) : null;
  }
  if (ch === "3.6.2") {
    if (s.includes("___")) return pred((o) => { const [a, b] = eq.replace("___", o).split(" = "); return eqv(a, b); });
    if (G(/hold (.+?) oranges|area (.+?) square units/)) return pred((o) => eqv(`${o.includes("×") ? o : `(${o})`} × ${/^\d+ equal/.test(s) ? N[0] : N[N.length - 1]}`, g[0]));
    if (G(/^Write (.+) as a product|^Factor (.+) with the/)) return pred((o) => eqv(o, g[0]) && done(o));
    if (G(/^(.+) has the common factor (\S+)\. |common factors in (.+)\. Which/)) { if (g[1]) expect(terms(g[0]).every((t) => { const [c, f] = [t, g[1]].map((x) => [coef(x), vk(x)] as const); return c[0] % f[0] === 0 && c[1].includes(f[1].replace("²", "")); }), s).toBe(true); return to(g[0]); }
    return null;
  }
  if (ch === "3.6.3") {
    if (G(/^Which property does (.+) show\?$|^Why is (.+) true for every|writes (.+)\. Which property/)) { const [a, b] = g[0].split(" = "); expect(eqv(a, b), s).toBe(true); return is(prop(g[0])); }
    if (G(/(?:shows|uses) the (.+?)(?:\?|\. Which one\?)$/)) return pred((o) => { const [a, b] = o.split(" = "); expect(eqv(a, b), o).toBe(true); return prop(o).toLowerCase() === g[0]; });
    if (/NOT equivalent|Which one is not/.test(s)) return G(/to (.+?)(?:\?$|\. Which)/) ? pred((o) => !eqv(o, g[0])) : null;
    return G(/equivalent to (.+)\?$|^Write (.+) with (?:only one plus|one number)|to make (.+) as short as possible/) ? pred((o) => eqv(o, g[0]) && short(o)) : null;
  }
  if (pic?.kind === "amod") {
    const { side, tops, parts } = pic, n = parts.length; expect(tops.length).toBe(n);
    if (side !== "?" && side) for (let i = 0; i < n; i++) if (/\d|[a-z]/.test(tops[i]) && /\d|[a-z]/.test(parts[i])) expect(eqv(`(${side}) × (${tops[i]})`, parts[i]), JSON.stringify(pic)).toBe(true);
    const i = [...tops, ...parts].indexOf("?") % n, whole = parts.every((p) => /\d/.test(p)) ? parts.join(" + ") : `(${side}) × (${tops.join(" + ")})`;
    if (/Which expression is its whole area|Which sum is the|Which expression is the whole area/.test(s)) return pred((o) => eqv(o, whole) && !o.includes("("));
    if (/One area is missing|belongs in the part with/.test(s)) { expect(parts[i]).toBe("?"); return to(`(${side}) × (${tops[i]})`); }
    if (/shows a multiplication|does this area model show/.test(s)) return pred((o) => o === `${side}(${tops.join(" + ")})`);
    if (/What must stand at the question mark|Which side or length is missing/.test(s)) { if (side === "?") return pred((o) => tops.every((t, j) => eqv(`${o} × (${t})`, parts[j]))); return pred((o) => eqv(`(${side}) × (${o})`, parts[i])); }
    if (/^The side and the areas|How long is the part/.test(s)) { expect(tops[i]).toBe("?"); return pred((o) => eqv(`(${side}) × (${o})`, parts[i])); }
    if (/greatest whole number/.test(s)) return val(G_(parts.map(coef)));
    if (/greatest common factor/.test(s)) return pred((o) => eqv(o, whole) && done(o));
    if (/whole upper side|length of the three parts/.test(s)) return pred((o) => eqv(`(${side}) × (${o})`, whole));
    if (G(/side (?:of this model )?is (\S+?)\. /)) expect(g[0]).toBe(side);
    if (/whole area/.test(s)) return pred((o) => eqv(o, whole) && o.startsWith(`${side}(`));
    return null;
  }
  if (pic?.kind === "xbar") {
    const R = pic.rows.map((r) => r.join(" + "));
    if (/whole strip\?$|Add all the boxes/.test(s)) { expect(R.length).toBe(1); return pred((o) => eqv(o, R[0]) && short(o)); }
    if (/question mark|missing number/.test(s)) return pred((o) => { const [a, b] = R.map((r) => r.replace("?", o)); return eqv(a, b); });
    if (/^(?:Are|Do) strips A and B/.test(s)) { expect(pic.names).toEqual(["A", "B"]); const same = eqv(R[0], R[1]); return pred((o) => { const m = /^(Yes|No), (?:both are (.+)|A is (.+) and B is (.+))$/.exec(o); expect(m, o).not.toBeNull(); const [a, b] = m![2] ? [m![2], m![2]] : [m![3], m![4]]; return (m![1] === "Yes") === same && eqv(a, R[0]) && eqv(b, R[1]); }); }
    if (G(/[Tt]he (\d+) strips/)) { expect(Number(g[0])).toBe(R.length); expect(new Set(R).size).toBe(1); const w = R.join(" + "); return /NOT|does not/.test(s) ? pred((o) => !eqv(o, w)) : to(w); }
    return null;
  }
  if (ch === "3.7.1") return G(/^(?:Simplify|Combine the like terms in) (.+)\. (?:What|Which)/) ? pred((o) => eqv(o, g[0]) && short(o)) : null;
  if (ch === "3.7.2" || ch === "3.7.3") {
    const yes = (o: string) => { const m = /^(Yes|No), (?:for ([a-z]) = (\d+) (?:they are (\d+) and (\d+)|both are (\d+))|(\S+?\(.+\)|\S+) is (.+)|one equal value is enough)$/.exec(o); expect(m, o).not.toBeNull(); return m!; };
    if (G(/^\w+ finds that (.+) and (.+) are both (\d+) for ([a-z]) = (\d+)\.|^For ([a-z]) = (\d+), both (.+) and (.+) are (\d+)\./)) {
      const [a, b, n, x, v] = /^[a-z]$/.test(g[0]) && g[0].length === 1 && /^\d+$/.test(g[1]) ? [g[2], g[3], g[4], g[0], g[1]] : g; expect(near(ev(a, { [x]: +v }), +n) && near(ev(b, { [x]: +v }), +n), s).toBe(true); expect(eqv(a, b)).toBe(false);
      return pred((o) => { const m = yes(o); return m[1] === "No" && near(ev(a, { [x]: +m[3] }), +m[4]) && near(ev(b, { [x]: +m[3] }), +m[5]) && m[4] !== m[5]; });
    }
    if (G(/^Are (.+) and (.+) equivalent\?$|^Do (.+) and (.+) have the same value/)) { const e = eqv(g[0], g[1]); return pred((o) => { const m = yes(o); return (m[1] === "Yes") === e && eqv(m[7], g.find((x) => x.includes("("))!) && eqv(m[8], m[7]); }); }
    if (/^Which two expressions are equivalent|^Which pair has the same value/.test(s)) return pred((o) => { const [a, b] = o.split(" and "); return eqv(a, b); });
    if (s.includes("___")) return pred((o) => { const [a, b] = (E.find((x) => x.includes("___")) ?? "").replace("___", o).split(" = "); return eqv(a, b); });
    if (G(/^(\w+) writes (.+) for (.+), and (\w+) writes (.+)\. Who/)) { const [p, a, e, r, b] = g, x = eqv(a, e), y = eqv(b, e); return is(x && y ? "Both of them" : x ? `Only ${p}` : y ? `Only ${r}` : "Neither of them"); }
    const not = /\bNOT\b|Which one is not/.test(s);
    return G(/equivalent to ([^?]+)\. Which one is not|(?:equivalent to|same value as) (.+?)(?: for every [a-z])?\?$|^(.+) is always equal to a shorter/) ? pred((o) => eqv(o, g[0]) !== not) : null;
  }
  return null;
}
