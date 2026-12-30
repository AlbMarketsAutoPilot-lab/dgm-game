// Grade 8 Topic 1 (Real Numbers): every question's answer worked out again from its words, its numbers and its picture
// (number line, calculator display, square), every mistake checked to be wrong, and every worked calculation in a
// correction checked (test/math-g8.test.ts). Expressions with letters are tried out with several numbers. Nothing is
// taken from the generators.
import { expect } from "vitest";
import type { Question } from "../../src/math/course";
import type { CountPic } from "../../src/render/art-count";

const clean = (t: string) => t.replace(/\u00a0/g, " ").replace(/(\d),(?=\d{3}(?!\d))/g, "$1");
const abs = Math.abs, BAR = "\u0305", SUP = "⁰¹²³⁴⁵⁶⁷⁸⁹", UPS = `[⁻ⁿ${SUP}]`;
/** equal but for the last digits a computer keeps, for very small and very great numbers, too */
const near = (a: number, b: number) => a === b || !Number.isFinite(a + b) ? a === b && Number.isFinite(a) : abs(a - b) <= 1e-9 * Math.max(abs(a), abs(b)) || (a * b === 0 && abs(a + b) < 1e-14);
const up = (t: string) => [...t].map((c) => (c === "⁻" ? "-" : c === "ⁿ" ? "n" : String(SUP.indexOf(c)))).join("");
const memo = new Map<string, number>(), LET: Record<string, number>[] = [1.3, 0.7, 2.1].map((s) => Object.fromEntries([..."abcdefghijklmnopqrstuvwxyz"].map((c, i) => [c, s + ((i * 11) % 17) * 0.083])));
/** the JavaScript of an expression: fractions, mixed numbers, bars, powers, roots, π, letters, 5.2E−6 */
function js(e0: string): string {
  let s = e0.trim();
  s = s.replace(new RegExp(`(\\d+)\\.(\\d*?)((?:\\d${BAR})+)`, "g"), (_, w: string, p: string, r: string) => { const d = r.replaceAll(BAR, ""); return `(${w}+${Number(p || 0)}/10**${p.length}+${Number(d)}/(${"9".repeat(d.length)}*10**${p.length}))`; });
  s = s.replace(/([\d.]+)E(−?)(\d+)/g, (_, m: string, g: string, k: string) => `(${m}*10**(${g ? "-" : ""}${k}))`);
  s = s.replace(/(?<![.\d])(\d+) (\d+)\/(\d+)/g, "($1+$2/$3)").replace(new RegExp(`(?<![.\\d*])(\\d+)/(\\d+)(?!\\d|\\*|${UPS})`, "g"), "($1/$2)");
  s = s.replace(new RegExp(`${UPS}+`, "g"), (t) => `**(${up(t)})`).replace(/ /g, "");
  s = s.replace(/√(\d+(?:\.\d+)?|[a-z])/g, "S($1)").replace(/√/g, "S").replace(/∛(\d+(?:\.\d+)?|[a-z])/g, "C($1)").replace(/∛/g, "C").replace(/π/g, "P");
  s = s.replace(/(^|[(])−/g, "$1-1*").replace(/−/g, "-").replace(/×/g, "*").replace(/÷/g, "/");
  return s.replace(/([\da-zP)])(?=[a-zSCP(])/g, "$1*");
}
function ev(e: string, x: Record<string, number> = LET[0]): number {
  const names = [...new Set(e.match(/[a-zⁿ]/g) ?? [])].map((c) => (c === "ⁿ" ? "n" : c)), key = names.length ? "" : e, known = memo.get(key); if (key && known !== undefined) return known;
  const s = js(e); expect(/^[\d.+\-*/()a-zSCP]+$/.test(s) && !/[a-z]{2}/.test(s), `an expression: ${e}`).toBe(true);
  let v = NaN; try { v = Function("S", "C", "P", ...Object.keys(x), `return (${s});`)(Math.sqrt, Math.cbrt, Math.PI, ...Object.values(x)) as number; } catch { expect.fail(`an expression: ${e} → ${s}`); }
  if (key) { if (memo.size > 50000) memo.clear(); memo.set(key, v); } return v;
}
/** the same value, whatever the letters stand for */
const same = (a: string, b: string) => LET.every((x) => near(ev(a, x), ev(b, x)));
/** "a = b", "a < b < c" */
const holds = (t: string, x?: Record<string, number>) => { const p = t.split(/ ([<>=]) /); let ok = p.length > 1; for (let i = 1; i < p.length; i += 2) { const a = ev(p[i - 1], x), b = ev(p[i + 1], x); ok = ok && (p[i] === "<" ? a < b && !near(a, b) : p[i] === ">" ? a > b && !near(a, b) : near(a, b)); } return ok; };
const CH = `[\\d.${BAR}${SUP}⁻ⁿ()+−×÷/√∛π =<>?]|(?<![A-Za-z])[a-z](?![A-Za-z])`, CHAIN = new RegExp(`(?:${CH})*=(?:${CH})*`, "g");
/** every calculation "… = …" and every "… is about …" of a text is true */
const worked = (t0: string) => {
  const t = t0.replace(/\.(?=\s|$)/g, ";");
  for (const m of t.matchAll(CHAIN)) {
    if (/[a-z] $/.test(m[0]) && /^ ?[a-z]/.test(t.slice(m.index! + m[0].length)) && !/[=\d)]/.test(m[0].trim().slice(-1))) continue;
    let e = m[0].trim().replace(/^a (?=\S)/, ""); const c = (x: RegExp) => (e.match(x) ?? []).length;
    while (c(/\)/g) > c(/\(/g) && e.endsWith(")")) e = e.slice(0, -1); while (c(/\(/g) > c(/\)/g) && e.startsWith("(")) e = e.slice(1);
    if (/^ ?with the remainder/.test(t.slice(m.index! + m[0].length))) continue;
    const l = e.split("=").map((x) => x.trim()), set = l.map((x) => [...new Set((x.match(/[a-zⁿ]/g) ?? []).map((k) => (k === "ⁿ" ? "n" : k)))].sort().join(""));
    if (l.some((x) => !x || /[<>?]/.test(x) || /^[+×÷]|[+−×÷]$/.test(x)) || new Set(set).size > 1) continue;
    for (const x of l) expect(same(x, l[0]), `${e} in: ${t0}`).toBe(true);
  }
  for (const m of t.matchAll(new RegExp(`([\\d.${BAR}${SUP}()+−×÷/√∛π ]+) is about (\\d+(?:\\.\\d+)?)(?! ×)`, "g"))) {
    const x = m[1].trim().replace(/^− /, ""), d = (m[2].split(".")[1] ?? "").length; if (x) expect(abs(ev(x) - Number(m[2])), `${m[0]} in: ${t0}`).toBeLessThanOrEqual(0.5000001 / 10 ** d);
  }
};
const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : abs(a));
const isInt = (x: number) => abs(x - Math.round(x)) < 1e-9, square = (n: number) => isInt(Math.sqrt(n));
/** a fraction or a mixed number that cannot be simplified */
const simplest = (t: string) => { const m = /^−?(?:\d+ )?(\d+)\/(\d+)$/.exec(t); return !!m && gcd(Number(m[1]), Number(m[2])) === 1 && (!t.includes(" ") || Number(m[1]) < Number(m[2])); };
const isSci = (t: string) => new RegExp(`^[1-9](?:\\.\\d*[1-9])? × 10⁻?[${SUP}]+$`).test(t), isE = (t: string) => /^[1-9](\.\d*[1-9])?E−?[1-9]\d*$/.test(t);
const SN = `[\\d.]+ × 10⁻?[${SUP}]+`;
/** whether a number is rational: written as one, a root of a square number, or a result that comes out as a fraction */
const rational = (o: string) => {
  if (o.endsWith("…")) { expect(/^\d\.(\d)(\d)\1\2\2\1\2\2\2…$/.test(o), `digits that never repeat: ${o}`).toBe(true); return false; }
  if (!/[√π]/.test(o)) return true;
  const v = ev(o); for (let d = 1; d < 1000; d++) if (abs(v * d - Math.round(v * d)) < 1e-9) return true; return false;
};
const round1 = (x: number) => Number(x.toPrecision(1));
const N: Record<string, number> = { x: 0 };

export function checkT1(q0: Question, id: string): boolean | null {
  const q: Question = { ...q0, question: clean(q0.question), answer: clean(q0.answer), right: clean(q0.right), wrong: q0.wrong.map((w) => ({ option: clean(w.option), text: clean(w.text) })) };
  const s = q.question.replace(/ \([a-z](?: and [a-z] are| is) not 0\.\)$/, ""), pic = q.pic as CountPic | undefined, bad = q.wrong.map((w) => w.option), all = [q.answer, ...bad], L = id.replace("/us", "").slice(3), us = id.endsWith("/us");
  worked(q.right.slice(q.answer.length)); q.wrong.forEach((w) => worked(w.text));
  let g: string[] = [];
  const G = (r: RegExp) => { const m = r.exec(s); g = m ? m.slice(1).filter((x) => x !== undefined) : []; return !!m; };
  const pred = (f: (o: string) => boolean) => { expect(f(q.answer), `${s} → ${q.answer}`).toBe(true); for (const b of bad) expect(f(b), `${s} → ${b} is also right`).toBe(false); return true; };
  const val = (x: number) => { expect(Number.isFinite(x), s).toBe(true); return pred((o) => near(ev(o), x)); };
  const is = (t: string) => { expect(q.answer, s).toBe(t); expect(bad.includes(t)).toBe(false); return true; };
  const most = (word: string, f: (o: string) => number = ev) => { const v = all.map(f), k = /greatest|largest|most/.test(word) ? 1 : -1; for (const x of v.slice(1)) expect(k * (v[0] - x) > 0 && !near(v[0], x), `${s} → ${q.answer}`).toBe(true); return true; };
  /** in order, each next one greater (or less) */
  const list = (o: string, word: string) => { const v = o.split(", ").map((x) => ev(x)); return v.length > 2 && v.every((x, i) => !i || (word === "least" ? x > v[i - 1] : x < v[i - 1])); };
  /** the right value in scientific notation; a wrong option may have this value in another form */
  const sciVal = (x: number) => { expect(isSci(q.answer), `${s} → ${q.answer}`).toBe(true); return pred((o) => near(ev(o), x) && isSci(o)); };
  const put = (o: string, eq: string) => { const v = ev(o); return holds(eq, { ...LET[0], x: v, n: v }); };
  /** "x = 5 or x = −5": every solution, and as many as there are */
  const sols = (eq: string, n: number) => { const [l, r] = eq.split(" = "); return pred((o) => { const v = o.split(" or ").map((t) => { expect(t.startsWith("x = "), o).toBe(true); return ev(t.slice(4)); }); return new Set(v).size === n && v.every((x) => near(ev(l, { ...N, x }), ev(r))); }); };

  // ---- 1.1 rational numbers as decimals and fractions ----
  if (L === "1.1.1" || L === "1.1.2") {
    if (G(/^Write (\S+) as a fraction in simplest form\.$|^Which fraction is equal to (\S+)\?$|^Which fraction is (.+)\?$|^Find (.+)\. Write it as a fraction\.$|^What is (.+) as a fraction\?$/)) { expect(simplest(q.answer), q.answer).toBe(true); return val(ev(g[0])); }
    if (G(/^Only the (\d) repeats in (\S+)\. Which fraction is it\?$/)) { expect(g[1].endsWith(g[0] + BAR) && g[1].split(BAR).length === 2, s).toBe(true); expect(simplest(q.answer)).toBe(true); return val(ev(g[1])); }
    if (G(/^By how much is (\S+) greater than (\S+)\? Give a fraction\.$/)) { expect(simplest(q.answer), q.answer).toBe(true); return val(ev(g[0]) - ev(g[1])); }
    if (G(/^Divide (\d+) by (\d+)\. Which decimal do you get\?$/)) return val(Number(g[0]) / Number(g[1]));
    if (G(/^x = (\S+)\. (?:You subtract x from (\d+)x\. Which equation is left|Which equation do you get for (\d+)x − x)\?$/)) { const x = ev(g[0]), n = Number(g[1]) - 1; return pred((o) => { const [a, b] = o.split("x = "); return a === String(n) && near(n * x, ev(b)); }); }
    if (G(/^To write x = (\S+) as a fraction, you need a difference that is a whole number\. Which one is it\?$|^x = (\S+)\. Which difference is a whole number\?$/)) { const x = ev(g[0]); return pred((o) => isInt(ev(o, { x }))); }
    if (G(/^Which mixed number is equal to (\S+)\?$|^(\S+) is written as a mixed number in simplest form\. What is it\?$/)) { expect(simplest(q.answer) && / /.test(q.answer), q.answer).toBe(true); return val(ev(g[0])); }
    if (G(/^Which decimal is (?:the mixed number|equal to) (.+)\?$|^Write (?:the mixed number )?(.+) as a decimal\.$/)) { for (const o of all) expect(o.includes("/"), o).toBe(false); return val(ev(g[0])); }
    if (G(/^Only one of these numbers is equal to (\S+)\. Which one\?$|^Which fraction or mixed number is equal to (\S+)\?$/)) { const x = ev(g[0]); return pred((o) => near(ev(o), x)); }
    if (G(/^What is the (\d+)(st|nd|rd|th) digit after the decimal point of (\d+)\/(\d+)\?$/) || G(/^Write (\d+)\/(\d+) as a decimal\. Which digit is the (\d+)(st|nd|rd|th) one after the point\?$/)) {
      const [k, end, a, b] = s.startsWith("What") ? g : [g[2], g[3], g[0], g[1]], t = Number(k) % 100; expect(end, s).toBe(t > 10 && t < 14 ? "th" : ["th", "st", "nd", "rd"][t % 10] ?? "th");
      let r = Number(a), d = 0; for (let i = 0; i < Number(k); i++) { r *= 10; d = Math.floor(r / Number(b)); r %= Number(b); } return is(String(d));
    }
  }
  // ---- 1.2 irrational numbers ----
  if (L === "1.2.1") {
    if (/^(?:Which of these numbers is irrational|Only one of these numbers is irrational\. Which one|Which result is an irrational number|Three of these results are rational\. Which one is irrational)\?$/.test(s)) return pred((o) => !rational(o));
    if (/^(?:Only one of these numbers is rational\. Which one|Three of these (?:numbers|results) are irrational\. Which one is rational|Which result is a rational number)\?$/.test(s)) return pred(rational);
    if (G(/^(?:What makes the number|Why is) (\d\S+…) irrational\?$/)) { expect(rational(g[0])).toBe(false); return is("No group of digits repeats"); }
    if (G(/^(?:Why is|What shows that) √(\d+)(?: is)? irrational\?$/)) { const n = Number(g[0]); expect(square(n)).toBe(false); for (const b of bad) expect(b === "It has a root sign" || new RegExp(`^(√${n}|${n}) is (an even number|an odd number|greater than \\d+|less than \\d+)$`).test(b), b).toBe(true); return is(`${n} is not a square number`); }
    if (G(/^(?:Compare|What is true about) (\S+) and (\S+?)(?:\. Which sentence is right)?\?$/)) { const [a, b] = g.map(rational); return is(a && b ? "Both are rational" : !a && !b ? "Both are irrational" : `Only ${a ? g[1] : g[0]} is irrational`); }
    if (G(/^(?:Count the irrational numbers in this list\. How many are there|How many of these numbers are irrational)\? (.+)$/)) { const l = g[0].split(", "); expect(new Set(l).size).toBe(l.length); return is(String(l.filter((o) => !rational(o)).length)); }
  }
  if (L === "1.2.2") {
    const rat = (o: string) => { const v = ev(o.replace(/^√/, "")); for (let d = 1; d < 400; d++) { const x = Math.sqrt(v) * d; if (abs(x - Math.round(x)) < 1e-9) return true; } return false; };
    if (/^(?:Which square root is rational|Which root of a (?:fraction|decimal) is rational|Which of these (?:fractions|decimals|products) has a rational square root|Work out the product first\. Which root is rational)\?$/.test(s)) return pred(rat);
    if (/^Which of these roots is a whole number\?$/.test(s)) return pred((o) => isInt(ev(o)));
    if (/^(?:Which square root is irrational|Three of these roots are whole numbers\. Which one is irrational)\?$/.test(s)) { for (const b of bad) expect(isInt(ev(b))).toBe(true); return pred((o) => !rat(o)); }
    if (G(/^How many of the roots √(\d+), √(\d+), √(\d+), …, √(\d+) are rational\?$/) || G(/^n is a whole number from (\d+) to (\d+)\. For how many of these n is √n rational\?$/)) { const a = Number(g[0]), b = Number(g[g.length - 1]); if (g.length === 4) expect([Number(g[1]), Number(g[2])]).toEqual([a + 1, a + 2]); let c = 0; for (let n = a; n <= b; n++) if (square(n)) c++; return is(String(c)); }
    if (G(/^What is the least whole number n > 0 that makes √\((\d+)n\) rational\?$|^√\((\d+)n\) is a whole number\. What is the least n > 0 for which that is true\?$/)) { let n = 1; while (!square(Number(g[0]) * n)) n++; return is(String(n)); }
  }
  // ---- 1.3 estimate, place and compare irrational numbers ----
  if (L === "1.3.1") {
    if (G(/^Between which two whole numbers in a row is (√\d+)\?$|^(√\d+) lies between two whole numbers in a row\. Which ones\?$|^Between which two whole numbers in a row is (\d+√\d+)\?$|^(\d+√\d+) means \d+ × √\d+\. Between which two whole numbers in a row is it\?$/)) { const v = ev(g[0]); return pred((o) => { const [a, b] = o.split(" and ").map(Number); expect(b).toBe(a + 1); return a < v && v < b; }); }
    if (G(/^Which whole number is (√\d+) closest to\?$|^Round (√\d+) to the nearest whole number\.$/)) return is(String(Math.round(ev(g[0]))));
    if (G(/^(?:What is|Round) (√\d+) to the nearest tenth[.?]$/)) return val(Math.round(ev(g[0]) * 10) / 10);
    if (G(/^(?:Which root is between|One of these roots lies between) (\S+) and (\S+?)(?:\. Which one)?\?$/)) { const [a, b] = g.map((x) => ev(x)); return pred((o) => ev(o) > a && ev(o) < b); }
    if (G(/^[A-Z][a-z]+ has (\d+) equal square tiles and lays the largest square possible\. How many tiles are left over\?$|^(\d+) chairs are put in the largest square possible, with as many rows as chairs in a row\. How many chairs are left over\?$/)) { const n = Number(g[0]), k = Math.floor(Math.sqrt(n)); return is(String(n - k * k)); }
  }
  if (L === "1.3.2") {
    if (pic?.kind !== "iline") return null;
    const P: Record<string, number> = {}, e = pic.den ?? 1, st = pic.st / e; for (const [v, l] of pic.pts) { expect(v > pic.lo && v < pic.hi, s).toBe(true); P[l] = v / e; }
    const at = (o: string) => { const l = o.replace("Point ", ""); expect(l in P, `${s}: ${o}`).toBe(true); return P[l]; };
    /** the point stands where the number is (to a tenth of a space), and clearly not at the others */
    const put1 = (x: number, y: number) => { const d = abs(x - y) / st; expect(d < 0.1 || d > 0.4, `${s}: ${x} and ${y}`).toBe(true); return d < 0.1; };
    if (G(/^Which point shows (.+)\?$|^Where is (.+)\? Choose the right point\.$|^One of the four points is (.+)\. Which one\?$/)) { expect(pic.pts.length).toBe(4); const v = ev(g[0]); return pred((o) => put1(at(o), v)); }
    if (/^Which (?:number can point P be|root does point P show)\?$/.test(s)) return pred((o) => put1(ev(o), P.P));
    if (/^Which (?:of these numbers is|root lies) between (?:the points )?P and Q\?$/.test(s)) { expect(P.P < P.Q).toBe(true); return pred((o) => ev(o) > P.P && ev(o) < P.Q); }
  }
  if (L === "1.3.3" || L === "1.9.3") {
    if (/^(?:Which comparison is true|Only one of these comparisons is true\. Which one)\?$/.test(s)) return pred((o) => holds(o));
    if (G(/^(?:Compare the powers of 10 first\. |The first factors are not all between 1 and 10\. |Change to scientific notation first\. )?Which (?:of these numbers|number) is the (greatest|least)\?$|^Which expression has the (greatest|least) value\?$|^Estimate each value\. Which one is the (greatest|least)\?$/)) return most(g[0]);
    if (G(/^Which number is (greater|less) than the other three\?$/)) return most(g[0] === "greater" ? "greatest" : "least");
    if (G(/^These numbers are in order from (least|greatest) to (?:least|greatest)\. Which line is right\?$|^Which order is right, from (least|greatest) to (?:least|greatest)\?$/)) { for (const o of all) expect(o.includes(g[0] === "least" ? " > " : " < "), o).toBe(false); return pred((o) => holds(o)); }
    if (G(/^Order (?:the|these) numbers from (least|greatest) to (?:least|greatest)\. Which list is right\?$|^Which list goes from (least|greatest) to (?:least|greatest)\?$/)) return pred((o) => list(o, g[0]));
    if (G(/^Which decimal is between (\S+) and (\S+)\?$|^A number is greater than (\S+) and less than (\S+)\. Which one can it be\?$/)) { const [a, b] = g.map((x) => ev(x)); return pred((o) => ev(o) > a && ev(o) < b); }
    if (G(/^Which number is (greater|less) than (.+)\?$|^A number is (greater|less) than (.+)\. Which one can it be\?$/)) { const x = ev(g[1]); return pred((o) => (g[0] === "greater" ? ev(o) > x : ev(o) < x)); }
    if (G(new RegExp(`^File A has (${SN}), file B has (\\d+), file C has (${SN}), and file D has (${SN}) bytes\\. Which file (is the largest|is the smallest|takes the most room|takes the least room)\\?$`))) { const v = g.slice(0, 4).map((x) => ev(x)); return most(g[4], (o) => { const i = ["File A", "File B", "File C", "File D"].indexOf(o); expect(i >= 0).toBe(true); return v[i]; }); }
  }
  // ---- 1.4 and 1.5 square roots, cube roots and equations ----
  if (L === "1.4.3") {
    if (G(/^Which equation says the same as (.+)\?$/)) { expect(holds(g[0])).toBe(true); return pred((o) => holds(o)); }
    if (G(/^Its area is (\d+) square units\. What is the side length\?$|^The area is (\d+) square units\. How long is one side\?$/)) { expect(pic, s).toBeDefined(); const n = Number(g[0]); return pred((o) => { expect(o).toMatch(/ units$/); return near(ev(o.replace(" units", "")) ** 2, n); }); }
    if (G(/^(?:A side of a square measures|Each side of a square is) (√\d+) units(?: long)?\. (?:How large is its area|What is its area)\?$/)) { const v = ev(g[0]) ** 2; return pred((o) => { expect(o).toMatch(/ square units$/); return near(ev(o.replace(" square units", "")), v); }); }
    if (G(/^√n = (\d+)\. What is √\((\d+)n\)\?$|^The square root of n is (\d+)\. What is the square root of (\d+)n\?$/)) return val(Math.sqrt(Number(g[0]) ** 2 * Number(g[1])));
    if (G(/^√n = (\d+)\. What is √\(n\/(\d+)\)\?$|^The square root of n is (\d+)\. What is the square root of n\/(\d+)\?$/)) return val(Math.sqrt(Number(g[0]) ** 2 / Number(g[1])));
    if (G(/^The square root of x is (\S+)\. What is x\?$/)) return val(ev(g[0]) ** 2);
    if (G(/^Find x: (√x(?: [+−] \d+)? = \S+)\.$|^(√x(?: [+−] \d+)? = \S+)\. What is x\?$/)) return pred((o) => put(o, g[0]));
  }
  if (L === "1.5.1") {
    if (G(/^(?:Solve|Which numbers solve|(?:\d+ is not a square number\. )?What are the solutions of) (.+²(?: [+−] \d+)? = \S+)[.?]$/)) { const m = /^(\d+) is not/.exec(s); if (m) expect(square(Number(m[1]))).toBe(false); return sols(g[0], 2); }
    if (G(/^How many real solutions does x² ([+−]) (\d+) = (\d+) have\?$|^How many real numbers x make x² ([+−]) (\d+) = (\d+) true\?$/)) { const c = Number(g[2]) - (g[0] === "+" ? 1 : -1) * Number(g[1]); return is(c > 0 ? "Two solutions" : c === 0 ? "One solution" : "No solution"); }
    if (G(/^How many real (?:solutions does|numbers x make) x² = (−?\d+) (?:have|true)\?$/)) return is(ev(g[0]) > 0 ? "Two solutions" : ev(g[0]) === 0 ? "One solution" : "No solution");
    if (G(/^What is the positive solution of (.+)\?$|^x is positive, and (.+)\. What is x\?$/)) return pred((o) => ev(o) > 0 && put(o, g[0]));
  }
  if (L === "1.5.2") {
    if (G(/^A cube has a volume of (\d+) cubic units\. (.+)$/)) {
      const a = Math.cbrt(Number(g[0])); expect(isInt(a)).toBe(true);
      if (/^What is the area of one face\?$|^How large is one of its faces, in square units\?$/.test(g[1])) return val(a * a);
      if (/^What is its whole surface area\?$|^How many square units are its 6 faces together\?$/.test(g[1])) return val(6 * a * a);
      if (/^How long are its 12 edges together\?$|^What is the total length of its 12 edges\?$/.test(g[1])) return val(12 * a);
      return null;
    }
    if (G(/^(?:Which (?:fraction|decimal) solves|What is x if) (.+)\?$|^(?:Solve )?(\d*x³.*? = \S+)\. What is x\?$/)) return pred((o) => put(o, g[0]));
    if (G(/^(?:Solve|What are all the solutions of|\d+ is not a perfect cube\. What is the solution of) (x³ = \S+?)[.?]$/)) { const m = /^(\d+) is not/.exec(s); if (m) expect(isInt(Math.cbrt(Number(m[1])))).toBe(false); return sols(g[0], 1); }
  }
  if (L === "1.5.3") {
    if (G(/^(?:What are all the square roots of|Which numbers have the square) (\d+)\?$/)) return pred((o) => { const v = o.replace("Only ", "").split(" and ").map((x) => ev(x)); expect(o.startsWith("Only")).toBe(v.length === 1); return v.length === 2 && v[0] !== v[1] && v.every((x) => near(x * x, Number(g[0]))); });
    if (/^(?:Which of these is not a real number|One of these has no real value\. Which one)\?$/.test(s)) return pred((o) => Number.isNaN(ev(o)));
    if (G(/^(\d+) has two square roots\. How much greater is the positive one than the negative one\?$|^How far apart are the two square roots of (\d+) on the number line\?$/)) return val(2 * Math.sqrt(Number(g[0])));
    if (G(/^One square root of a number is (−\d+)\. What is the number\?$|^The negative square root of n is (−\d+)\. What is n\?$/)) return val(ev(g[0]) ** 2);
  }
  if (L === "1.5.4") {
    if (G(/^∛x = (\S+)\. What is x\?$|^The cube root of x is (\S+)\. What is x\?$/)) return val(ev(g[0]) ** 3);
    if (/^(?:Which of these is positive|Only one of these numbers is greater than 0\. Which one)\?$/.test(s)) return pred((o) => ev(o) > 0);
  }
  // ---- 1.6 and 1.7 exponents ----
  if (/^1\.[67]\./.test(L)) {
    /** one power of a number: 5⁷, (−4)³, (1/4)⁻² */
    const power = (o: string) => new RegExp(`^−?(?:\\d+|\\([−\\d/]+\\))${UPS}+$`).test(o), one = (o: string) => { expect(power(q.answer), `${s}: ${q.answer}`).toBe(true); expect(/ /.test(o), o).toBe(false); return true; };
    if (G(/^Which power of (\d+) is equal to (.+)\?$/) || G(/^Write (.+) as a power of (\d+)\.$/)) { const [b, e] = s.startsWith("Which") ? g : [g[1], g[0]]; for (const o of all) { one(o); expect(o === b || (o.startsWith(b) && /^[^\d]/.test(o.slice(b.length))), o).toBe(true); } return val(ev(e)); }
    if (G(/^Which power is equal to (?:the fraction )?(.+)\?$|^Only one of these powers is equal to (.+)\. Which one\?$/)) { const x = ev(g[0]); return pred((o) => one(o) && near(ev(o), x)); }
    if (G(/^Which power is equal to (?:the fraction )?(.+)\?$|^Write (?:the fraction )?(.+) as one power\.$|^The bases differ, but the exponents are equal\. Which power is (.+)\?$/)) return pred((o) => one(o) && near(ev(o), ev(g[0])));
    if (G(/^Which product is equal to (.+)\?$|^Write (.+) without parentheses\. Which product is it\?$/)) return val(ev(g[0]));
    if (G(/^Find n: (.+)\.$|^(.*ⁿ.* = \S+)\. What is n\?$/)) return pred((o) => put(o, g[0]));
    const w = s.match(new RegExp(`\\d+[${SUP}]+`, "g")) ?? [];
    if (/^(?:Files of|A program must test|In one second,|A lab has|A memory chip has|\S+ cells are shared equally)/.test(s) && w.length === 2) { const v = w.map((x) => ev(x)); return pred((o) => one(o) && near(ev(o), Math.max(...v) / Math.min(...v))); }
    if (G(/^What does (\S+) mean\?$/)) return val(ev(g[0]));
    if (G(/^((?:\S+ = \d+, ){2}\S+ = 1)\. (?:Each value is the one before divided by \d+\.|Go on with this pattern\.) What is (\S+)\?$/)) { for (const e of g[0].split(", ")) expect(holds(e), e).toBe(true); return val(ev(g[1])); }
    if (G(/^Write (.+) with a (negative|positive) exponent\.$/)) { expect(q.answer.includes("⁻")).toBe(g[1] === "negative"); return val(ev(g[0])); }
    if (G(/^(?:Which of these powers has the|Write each power as a fraction\. Which one is the) (greatest|least)(?: value)?\?$/)) return most(g[0]);
    if (G(/^Which expression is equivalent to (.+)\?$|^Only one of these expressions is equal to (.+)\. Which one\?$/)) { for (const b of bad) expect(LET.every((x) => !near(ev(b, x), ev(g[0], x))), `${s}: ${b}`).toBe(true); expect(same(q.answer, g[0])).toBe(true); return true; }
    if (G(/^Which expression (?:is equivalent to|has the same value as) (.+)\?$/)) return pred((o) => same(o, g[0]));
  }
  // ---- 1.8 estimate with powers of 10 ----
  if (L === "1.8.1") {
    const D = "\\d+(?:\\.\\d+)?", best = (est: number, x: number) => { sciVal(est); const d = all.map((o) => abs(ev(o) - x)); for (const y of d.slice(1)) expect(y, `${s}: ${all}`).toBeGreaterThan(d[0]); return true; };
    if (G(new RegExp(`^(?:Which is the best estimate of|Estimate) (${D}) × (${D})[.?]$`))) { const [a, b] = g.map(Number); return best(round1(a) * round1(b), a * b); }
    if (G(new RegExp(`^About how much is (${D})\\? Use one digit times a power of 10\\.$|^Which one is the best estimate of (${D})\\?$`))) return best(round1(Number(g[0])), Number(g[0]));
    if (G(new RegExp(`^(${SN}) is how many times (${SN})\\?$`))) return sciVal(ev(g[0]) / ev(g[1]));
    if (G(new RegExp(`^How many times as great as (${SN}) is (${SN})\\?$`))) return sciVal(ev(g[1]) / ev(g[0]));
    if (G(/^A (?:music video|country|stadium) (?:has|costs) \$?(\d+)(?: views| people)?, and a (?:home video|town|used car) (?:has|costs) \$?(\d+)\. About how many times as (?:many views does the music video have|many people live in the country|much does the stadium cost)\?$/)) { const [a, b] = g.map(Number); return best(round1(a) / round1(b), a / b); }
    if (G(/^(?:About|A factory makes|Each of) (\d+) (?:people each send|screws a day and works|phones stores) (\d+) (?:messages a year|days|photos)\. About how many (?:messages is that|screws does it make|photos is that)\?$/)) { const [a, b] = g.map(Number); return best(round1(a) * round1(b), a * b); }
  }
  // ---- 1.9 scientific notation ----
  if (L === "1.9.1") {
    if (G(/^(?:Write|What is) (.+) in scientific notation[.?]$/)) return sciVal(ev(g[0]));
    if (G(/^Write (.+) in standard form\.$/)) { for (const o of all) expect(/^[\d.]+$/.test(o), o).toBe(true); return val(ev(g[0])); }
    if (G(new RegExp(`^Which number is (${SN})\\?$`))) return val(ev(g[0]));
    if (G(new RegExp(`^(${SN}) is not in scientific notation yet\\. Which one is the same number\\?$`))) { expect(isSci(g[0])).toBe(false); expect(isSci(q.answer)).toBe(true); return val(ev(g[0])); }
    if (/^(?:Which number is written|Only one of these is) in scientific notation(?:\. Which one)?\?$/.test(s)) return pred(isSci);
  }
  if (L === "1.9.2") {
    const show = (x: number) => { expect(isE(q.answer), q.answer).toBe(true); for (const o of all) expect(/^[\d.]+E−?\d+$/.test(o), o).toBe(true); return val(x); };
    if (pic?.kind === "calc") {
      expect(isE(pic.t), pic.t).toBe(true); const x = ev(pic.t);
      if (/^What (?:does this display mean|is the number on the display in standard form)\?$|^Which number does the calculator show\?$/.test(s)) { if (/standard/.test(s)) expect(q.answer).toMatch(/^[\d.]+$/); return val(x); }
      if (G(/^Now you (multiply|divide) by (\d+)\. What does the display show\?$|^You press ([×÷]) (\d+) and =\. What do you see\?$/)) return show(/multiply|×/.test(g[0]) ? x * Number(g[1]) : x / Number(g[1]));
      return null;
    }
    if (G(/^How does a calculator show (\d+|0\.\d+) in scientific notation\?$|^A calculator shows (\d+|0\.\d+) with an E\. What is on the display\?$/)) return show(Number(g[0]));
    if (G(/^A calculator works out (\S+ [×÷] \S+)\. What is on its display\?$|^You type (\S+ [×÷] \S+)\. What does the calculator show\?$/)) return show(ev(g[0]));
  }
  // ---- 1.10 calculate in scientific notation ----
  if (/^1\.10\.[123]/.test(L)) {
    if (G(/^What is (?:the fraction )?(.+) in scientific notation\?$|^Find (.+)\. Write the result in scientific notation\.$|^Divide the numerator by the denominator: (.+)\. What do you get in scientific notation\?$|^Change both numbers to scientific notation, then divide: (.+)\.$/)) return sciVal(ev(g[0]));
    if (G(/^(.+ = .+)\. Which (?:number|factor) is missing\?$|^Which number makes this true\? (.+)$/)) { expect(g[0].split("?").length).toBe(2); expect(isSci(q.answer)).toBe(true); return pred((o) => holds(g[0].replace("?", `(${o})`))); }
    if (G(new RegExp(`^By which number is (${SN}) divided if the quotient is (${SN})\\?$`))) return sciVal(ev(g[0]) / ev(g[1]));
  }
  if (L === "1.10.4") {
    const d = us ? "miles" : "kilometers", v = (s.match(new RegExp(SN, "g")) ?? []).map((x) => ev(x)), T = (r: string) => new RegExp(`^${r.replace(/#/g, SN).replace(/~/g, d).replace(/LIQ/g, us ? "gallons" : "liters").replace(/WT/g, us ? "ounces" : "grams")}$`).test(s);
    for (const x of s.match(new RegExp(SN, "g")) ?? []) expect(isSci(x), `${s}: ${x}`).toBe(true);
    if (T("A ship sails # ~ in one year and # ~ in the next\\. How many ~ (?:is that in all|does it sail in both years)\\?") || T("One lake holds # LIQ of water, another one # LIQ\\. How many LIQ (?:is that in all|do both hold together)\\?")) return sciVal(v[0] + v[1]);
    if (T("(?:A comet moves|A space probe flies|Light travels) (?:about )?# ~ per (hour|second)\\. How (?:far does it go|many ~ is that) in # \\1s\\?")) return sciVal(v[0] * v[1]);
    if (T("([A-Z][a-z]+) is about # ~ from the Sun, and [A-Z][a-z]+ about # ~\\. (?:How much farther from the Sun is \\1|What is the difference)\\?")) { expect(v[0]).toBeGreaterThan(v[1]); return sciVal(v[0] - v[1]); }
    if (T("A (?:bag|box) of (?:fine sand|seeds) weighs # WT, and one (?:seed|grain) weighs about # WT\\. (?:How|About how) many (?:seeds are in the box|grains are in the bag)\\?")) return sciVal(v[0] / v[1]);
    if (T("A city has # people\\. Each uses about # LIQ of water a day\\. (?:How many LIQ does the city use in \\d days|How much water is that in \\d days, in LIQ)\\?")) return sciVal(v[0] * v[1] * Number(/in (\d) days/.exec(s)![1]));
    if (T("A signal goes # ~ to a probe and then # ~ to a station\\. It travels about # ~ per second\\. (?:How many seconds does it take in all|How long does it travel, in seconds)\\?")) return sciVal((v[0] + v[1]) / v[2]);
  }
  // ---- "What is …?", "Find …", "Evaluate …": one expression ----
  if (/^1\.(4|5\.[34]|7\.[23])/.test(L) && G(/^(?:Neither (\d+) nor (\d+) is a perfect cube\. )?(?:What is(?: the value of)?|Which whole number is|Find(?: the (?:square|cube) root of the fraction:)?|Evaluate|Simplify first, then evaluate) ([^A-Za-z]+)[?.](?: What do you get\?| Watch the (?:decimal places|signs)\.)?$/)) {
    if (g.length === 3) for (const n of g.slice(0, 2)) expect(isInt(Math.cbrt(Number(n))), s).toBe(false);
    return val(ev(g[g.length - 1]));
  }
  return null;
}

export { clean, ev, gcd, holds, isInt, near, same, simplest, worked, CHAIN };
