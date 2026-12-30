// Grade 5 Topic 1 (Understanding Place Value): every question's answer worked out again from its words and its picture,
// every mistake checked to be wrong (test/math-g5.test.ts). Numbers, words and pictures are read here on their own, not
// with the generators' helpers.
import { expect } from "vitest";
import type { Question } from "../../src/math/course";

type Pic = { kind: string; [k: string]: any };
const SUP = "⁰¹²³⁴⁵⁶⁷⁸⁹";
const supN = (s: string) => Number([...s].map((c) => SUP.indexOf(c)).join(""));
const close = (a: number, b: number) => Math.abs(a - b) <= Math.max(1e-9, 1e-15 * Math.abs(a));
/** "10⁷" → 7 */
const expOf = (s: string) => { const m = /^10([⁰¹²³⁴⁵⁶⁷⁸⁹]+)$/.exec(s.trim()); expect(m, `power of ten ${s}`).not.toBeNull(); return supN(m![1]); };
/** an expression: powers of ten, ×, ÷, +, −, commas, $, (1/10) */
export const ev = (e: string): number => {
  const s = e.replace(/\$/g, "").replace(/(\d),(?=\d{3})/g, "$1").replace(/10([⁰¹²³⁴⁵⁶⁷⁸⁹]+)/g, (_, x) => `(10**${supN(x)})`).replace(/×/g, "*").replace(/÷/g, "/").replace(/−/g, "-");
  expect(/^[\d\s.+\-*/()]+$/.test(s), `expression ${e}`).toBe(true);
  return Function(`return (${s});`)() as number;
};

// ---- words, read and written here on their own ----
const ONES = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen"];
const TENS = ["", "", "twenty", "thirty", "forty", "fifty", "sixty", "seventy", "eighty", "ninety"];
const say3 = (n: number) => [n >= 100 ? `${ONES[Math.floor(n / 100)]} hundred` : "", n % 100 === 0 ? "" : n % 100 < 20 ? ONES[n % 100] : `${TENS[Math.floor((n % 100) / 10)]}${n % 10 ? `-${ONES[n % 10]}` : ""}`].filter(Boolean).join(" ");
const BIG: [number, string][] = [[1e9, "billion"], [1e6, "million"], [1e3, "thousand"], [1, ""]];
/** whole numbers in words, US style: 900040650 → "nine hundred million, forty thousand, six hundred fifty" */
export const sayW = (n: number): string => (n === 0 ? "zero" : BIG.map(([u, w]) => { const g = Math.floor(n / u) % 1000; return g ? `${say3(g)}${w ? ` ${w}` : ""}` : ""; }).filter(Boolean).join(", "));
/** decimals in words: 276058 thousandths → "two hundred seventy-six and fifty-eight thousandths" */
export const sayD = (th: number): string => {
  const w = Math.floor(th / 1000), r = th % 1000, [k, name] = r % 100 === 0 ? [r / 100, "tenth"] : r % 10 === 0 ? [r / 10, "hundredth"] : [r, "thousandth"];
  if (!r) return sayW(w);
  const part = `${sayW(k)} ${name}${k === 1 ? "" : "s"}`;
  return w ? `${sayW(w)} and ${part}` : part;
};
const w999 = (s: string): number => {
  if (/^\d+$/.test(s)) return Number(s);
  const p = s.trim().split(" ");
  let t = 0, i = 0;
  if (p[1] === "hundred") { t = ONES.indexOf(p[0]) * 100; i = 2; expect(t > 0, s).toBe(true); }
  if (i < p.length) {
    expect(p.length - i, s).toBe(1);
    const [a, b] = p[i].split("-");
    const v = ONES.includes(a) ? ONES.indexOf(a) : TENS.indexOf(a) * 10 + (b ? ONES.indexOf(b) : 0);
    expect(v > 0 && (!b || ONES.indexOf(b) > 0), s).toBe(true);
    t += v;
  }
  return t;
};
export const readW = (s: string): number => s.split(", ").reduce((t, g) => { const m = /^(.*) (billion|million|thousand)$/.exec(g); return t + (m ? w999(m[1]) * { billion: 1e9, million: 1e6, thousand: 1e3 }[m[2]]! : w999(g)); }, 0);
/** decimals in words, in thousandths */
export const readD = (s: string): number => {
  const m = /^(?:(.+) and )?(.+) (tenths?|hundredths?|thousandths?)$/.exec(s);
  if (!m) return readW(s) * 1000;
  return (m[1] ? readW(m[1]) * 1000 : 0) + readW(m[2]) * { tenth: 100, hundredth: 10, thousandth: 1 }[m[3].replace(/s$/, "")]!;
};

// ---- values of options ----
/** "1,234", "0.25", "$1.75", "3/4", "2 1/3", "47/1,000", "10⁶", "36 hundredths", "7 and 8 hundredths" (null for other text) */
export const val = (o: string): number | null => {
  const t = o.replace(/(\d),(?=\d{3})/g, "$1");
  let m: RegExpExecArray | null;
  if ((m = /^\$?(\d+(?:\.\d+)?)$/.exec(t))) return Number(m[1]);
  if ((m = /^(?:(\d+) )?(\d+)\/(\d+)$/.exec(t))) return Number(m[1] ?? 0) + Number(m[2]) / Number(m[3]);
  if ((m = /^10([⁰¹²³⁴⁵⁶⁷⁸⁹]+)$/.exec(t))) return 10 ** supN(m[1]);
  if ((m = /^(?:(\d+) and )?(\d+) (tenths?|hundredths?|thousandths?)$/.exec(t))) return Number(m[1] ?? 0) + Number(m[2]) / { tenth: 10, hundredth: 100, thousandth: 1000 }[m[3].replace(/s$/, "")]!;
  return null;
};
const V = (o: string) => { const v = val(o); expect(v, `a number: ${o}`).not.toBeNull(); return v!; };
/** decimals as written: "2.304" → 2304 thousandths */
const TH = (o: string) => Math.round(V(o) * 1000);
const places = (o: string) => (o.replace(/^\$/, "").split(".")[1] ?? "").length;
const opts = (q: Question) => q.wrong.map((w) => w.option);
/** the answer's value is v, and no mistake has it */
function one(q: Question, v: number): true {
  expect(close(V(q.answer), v), `${q.question}: ${q.answer} is not ${v}`).toBe(true);
  for (const o of opts(q)) { const x = val(o); if (x !== null) expect(close(x, v), `${q.question}: the mistake ${o} is right too`).toBe(false); }
  return true;
}
/** the answer is the text t, and no mistake is */
function txt(q: Question, t: string): true { expect(q.answer, q.question).toBe(t); expect(opts(q), q.question).not.toContain(t); return true; }
/** the answer meets f, no mistake does */
function pred(q: Question, f: (o: string) => boolean): true {
  expect(f(q.answer), `${q.question}: the answer ${q.answer}`).toBe(true);
  for (const o of opts(q)) expect(f(o), `${q.question}: the mistake ${o}`).toBe(false);
  return true;
}
const cmpTrue = (s: string, read: (x: string) => number = V) => { const m = /^(.+) ([<>=]) (.+)$/.exec(s); expect(m, s).not.toBeNull(); const [a, b] = [read(m![1]), read(m![3])]; return m![2] === "<" ? a < b - 1e-12 : m![2] === ">" ? a > b + 1e-12 : close(a, b); };
const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a);

const WPL = ["ones", "tens", "hundreds", "thousands", "ten thousands", "hundred thousands", "millions", "ten millions", "hundred millions", "billions"];
/** the place values of a decimal's digits: "813.465" → [[8, 100], [1, 10], [3, 1], [4, 0.1], ...] */
const dDigits = (s: string): [number, number][] => { const [w, f = ""] = s.split("."); return [...[...w].map((c, i): [number, number] => [Number(c), 10 ** (w.length - 1 - i)]), ...[...f].map((c, i): [number, number] => [Number(c), 10 ** -(i + 1)])]; };
const placeV = (name: string) => { const i = WPL.indexOf(name); if (i >= 0) return 10 ** i; const j = ["tenths", "hundredths", "thousandths"].indexOf(name); expect(j, name).toBeGreaterThanOrEqual(0); return 10 ** -(j + 1); };
const digitAt = (s: string, name: string) => { const d = dDigits(s.replace(/,/g, "")).filter(([, u]) => close(u, placeV(name))); expect(d.length, `${s} has a ${name} place`).toBe(1); return d[0][0]; };
const onlyAt = (s: string, d: number) => { const ps = dDigits(s.replace(/,/g, "")).filter(([x]) => x === d); expect(ps.length, `one ${d} in ${s}`).toBe(1); return ps[0][1]; };
const placeName = (u: number) => { const i = WPL.findIndex((_, k) => close(10 ** k, u)); return i >= 0 ? WPL[i] : ["tenths", "hundredths", "thousandths"][Math.round(-Math.log10(u)) - 1]; };
const timesText = (r: number) => `${Math.round(r).toLocaleString("en-US")} times`;
/** "Ana 17.17 seconds, Tao 17.107 seconds and Kai 17.1 seconds" → [["Ana", 17.17], ...] */
const named = (s: string): [string, number][] => [...s.matchAll(/\b(Mei|Tao|Ana|Sam|Lea|Kai)(?:'s(?: time was)?)? (?:finished in |in )?\$?(\d[\d,]*(?:\.\d+)?)/g)].map((m) => [m[1], V(m[2])]);
const pairOf = (s: string) => s.split(" and ").sort().join(" and ");
/** the numbers of a list "1.5, 1.8, 2.1, ___" */
const listOf = (s: string) => s.split(", ").map((x) => (x === "___" ? NaN : V(x)));
const roundTo = (th: number, p: number) => { const u = 10 ** (3 - p); return Math.round(th / u) * u; };
const PN: Record<string, number> = { "whole number": 0, tenth: 1, hundredth: 2 };

export function checkT1(q: Question): boolean | null {
  const Q = q.question, A = q.answer, pic = q.pic as Pic | undefined;
  let m: RegExpExecArray | null;
  // ======================= Lesson 1-1: powers of ten =======================
  if ((m = /^(?:What is (10[⁰¹²³⁴⁵⁶⁷⁸⁹]+) in standard form|What number is (10[⁰¹²³⁴⁵⁶⁷⁸⁹]+))\?$/.exec(Q))) return one(q, ev(m[1] ?? m[2]));
  if ((m = /^(?:How many zeros does (10[⁰¹²³⁴⁵⁶⁷⁸⁹]+) have when it is written in standard form\?|(10[⁰¹²³⁴⁵⁶⁷⁸⁹]+) is written as a 1 followed by zeros\. How many zeros\?)$/.exec(Q))) return one(q, expOf(m[1] ?? m[2]));
  if ((m = /^(?:How do you say (10[⁰¹²³⁴⁵⁶⁷⁸⁹]+) in words\?|Which words name (10[⁰¹²³⁴⁵⁶⁷⁸⁹]+)\?)$/.exec(Q))) { txt(q, sayW(ev(m[1] ?? m[2]))); for (const o of opts(q)) expect(readW(o), o).not.toBe(ev(m[1] ?? m[2])); return true; }
  if ((m = /^(?:What is|What number is) (10[⁰¹²³⁴⁵⁶⁷⁸⁹]+ \+ 10[⁰¹²³⁴⁵⁶⁷⁸⁹]+)\?$/.exec(Q))) return one(q, ev(m[1]));
  if ((m = /^Which is equal to (10[⁰¹²³⁴⁵⁶⁷⁸⁹]+)\?$/.exec(Q))) return pred(q, (o) => ev(o) === ev(m![1]));
  if ((m = /^Which is NOT equal to (10[⁰¹²³⁴⁵⁶⁷⁸⁹]+)\?$/.exec(Q))) return pred(q, (o) => ev(o) !== ev(m![1]));
  if (/How many more .*\?$/.test(Q) && (m = /(10[⁰¹²³⁴⁵⁶⁷⁸⁹]+) [a-z]+.* (10[⁰¹²³⁴⁵⁶⁷⁸⁹]+) [a-z]+/.exec(Q))) { const [a, b] = [ev(m[1]), ev(m[2])]; return one(q, Math.abs(a - b)); }
  if ((m = /^(?:What is (.+?),? as a power of ten|Write (.+?) as a power of ten)[.?]$/.exec(Q)) && /[×÷]/.test(m[1] ?? m[2]) && /10[⁰¹²³⁴⁵⁶⁷⁸⁹]/.test(m[1] ?? m[2])) { expOf(A); return one(q, ev(m[1] ?? m[2])); }
  if (/(as a power of ten|with an exponent|Which power of ten is)/.test(Q) && !/blank|missing/.test(Q)) {
    expOf(A);
    const w = /((?:one hundred|one|ten) (?:thousand|million|billion))/.exec(Q);
    const x = /((?:\d[\d,]*)(?: × \d[\d,]*)+)/.exec(Q);
    const want = w ? readW(w[1]) : x ? ev(x[1]) : [...Q.matchAll(/\d[\d,]*/g)].map((y) => ev(y[0])).reduce((a, b) => a * b, 1);
    return one(q, want);
  }
  if ((m = /^(?:How many times as great as (10[⁰¹²³⁴⁵⁶⁷⁸⁹]+) is (10[⁰¹²³⁴⁵⁶⁷⁸⁹]+)\?|(10[⁰¹²³⁴⁵⁶⁷⁸⁹]+) is how many times as great as (10[⁰¹²³⁴⁵⁶⁷⁸⁹]+)\?)$/.exec(Q))) {
    const [small, big] = m[1] ? [m[1], m[2]] : [m[4], m[3]];
    return txt(q, timesText(ev(big) / ev(small)));
  }
  if (/^Which (sentence|statement) is true\?$/.test(Q) && / as great as /.test(A)) return pred(q, (o) => { const s = /^(.+) is (.+) (times as great as|more than) (.+)$/.exec(o)!; return s[3] === "more than" ? ev(s[1]) === ev(s[2]) + ev(s[4]) : ev(s[1]) === ev(s[2]) * ev(s[4]); });
  if ((m = /(10[⁰¹²³⁴⁵⁶⁷⁸⁹]+) [a-z]+ in (?:books|packs) of (10[⁰¹²³⁴⁵⁶⁷⁸⁹]+)/.exec(Q)) || (m = /holds (10[⁰¹²³⁴⁵⁶⁷⁸⁹]+) [a-z]+\. A truck carries (10[⁰¹²³⁴⁵⁶⁷⁸⁹]+)/.exec(Q))) {
    const [a, b] = [ev(m[1]), ev(m[2])]; return one(q, Math.max(a, b) / Math.min(a, b));
  }
  if ((m = /(10[⁰¹²³⁴⁵⁶⁷⁸⁹]+) ([×÷]) ___ = (10[⁰¹²³⁴⁵⁶⁷⁸⁹]+)/.exec(Q))) { expOf(A); return one(q, m[2] === "×" ? ev(m[3]) / ev(m[1]) : ev(m[1]) / ev(m[3])); }

  // ======================= Lesson 1-2: whole-number place value =======================
  if ((m = /^(?:What number is|Write) ((?:\d[\d,]*(?: × 10[⁰¹²³⁴⁵⁶⁷⁸⁹]+)?)(?: \+ \d[\d,]*(?: × 10[⁰¹²³⁴⁵⁶⁷⁸⁹]+)?)+)(?: in standard form)?[.?]$/.exec(Q)) && !/\d\.\d/.test(Q)) return one(q, ev(m[1]));
  if ((m = /^(?:Which is the expanded form of|Which shows|Which is) (\d[\d,]+)(?: in expanded form| written as digits times place values| as digits times place values| written with exponents| in expanded form with exponents)?\?$/.exec(Q)) && !/\d\.\d/.test(Q)) {
    const n = V(m[1]), ds = String(n).split("").reverse().map(Number).map((d, i): [number, number] => [d, i]).filter(([d]) => d).reverse();
    const forms = [ds.map(([d, i]) => (d * 10 ** i).toLocaleString("en-US")).join(" + "), ds.map(([d, i]) => `${d} × ${(10 ** i).toLocaleString("en-US")}`).join(" + "), ds.map(([d, i]) => `${d} × 10${[...String(i)].map((c) => SUP[Number(c)]).join("")}`).join(" + ")];
    const want = /exponents/.test(Q) ? forms[2] : /digits times/.test(Q) ? forms[1] : forms[0];
    txt(q, want); for (const o of opts(q)) expect(forms, o).not.toContain(o);
    return true;
  }
  if ((m = /^(?:Find the missing number: )?(\d[\d,]+) = (.*___.*?)(?:\. What number goes in the blank\?)?$/.exec(Q))) {
    const parts = m[2].split(" + "), rest = parts.filter((p) => p !== "___").reduce((t, p) => t + V(p), 0);
    return one(q, V(m[1]) - rest);
  }
  if ((m = /^(?:Which digit of (\S+) is in the ([a-z ]+) place|In (\S+), which digit is in the ([a-z ]+) place)\?$/.exec(Q))) return one(q, digitAt(m[1] ?? m[3], m[2] ?? m[4]));
  if ((m = /^(?:In (\S+), what is the (\d) worth|What is the value of the (\d) in (\S+?))\?$/.exec(Q))) { const s = m[1] ?? m[4], d = Number(m[2] ?? m[3]); return one(q, d * onlyAt(s, d)); }
  if ((m = /^(?:In (\S+), in which place is the (\d)|Which place is the (\d) in, in (\S+?))\?$/.exec(Q))) { const s = m[1] ?? m[4], d = Number(m[2] ?? m[3]); return txt(q, placeName(onlyAt(s, d))); }
  if ((m = /^(?:How many times the value of the (\d) in (\S+) is the value of the \d in (\S+?)|The value of the (\d) in (\S+) is how many times the value of the \d in (\S+?)|The (\d) in (\S+) is how many times the value of the \d in (\S+?))\?$/.exec(Q))) {
    const d = Number(m[1] ?? m[4] ?? m[7]);
    const [num, den] = m[1] ? [m[3], m[2]] : m[4] ? [m[5], m[6]] : [m[8], m[9]];
    return txt(q, timesText(onlyAt(num, d) / onlyAt(den, d)));
  }
  if ((m = /^The value of the (\d) in (\S+) is what fraction of the value of the \d in (\S+?)\?$/.exec(Q))) {
    const d = Number(m[1]), r = onlyAt(m[3], d) / onlyAt(m[2], d);
    return txt(q, `1/${Math.round(r).toLocaleString("en-US")}`);
  }
  if ((m = /^(?:What number is|What number has|A number has) ((?:\d+ [a-z ]+?)(?:, \d+ [a-z ]+?)* and \d+ [a-z ]+?)(?:, and (?:0 in every other place|zeros in the other places))?[.?](?: What is the number\?)?$/.exec(Q))) {
    const s = m[1].replace(" and ", ", ").split(", ").map((p) => { const [, n, u] = /^(\d+) (.+)$/.exec(p)!; return Number(n) * placeV(u === "one" ? "ones" : u); });
    return one(q, s.reduce((a, b) => a + b, 0));
  }
  if ((m = /packs \$(\S+) in each case\. How many cases hold \$(\S+)\?/.exec(Q)) || (m = /pays \$(\S+) in checks of \$(\S+) each/.exec(Q))) {
    const [a, b] = [V(m[1]), V(m[2])]; return one(q, Math.max(a, b) / Math.min(a, b));
  }
  if ((m = /^How many ([a-z ]+?) are in (\S+)\?$/.exec(Q))) return one(q, V(m[2]) / placeV(m[1] === "one" ? "ones" : m[1]));
  if ((m = /^(?:Which words name|How do you write|Which is) (\S+?)(?: in words| written in words)?\?$/.exec(Q))) {
    const th = Math.round(V(m[1]) * 1000);
    txt(q, sayD(th)); for (const o of opts(q)) expect(readD(o), o).not.toBe(th);
    return true;
  }
  if ((m = /^(?:Write (.+) in standard form\.|What is (.+) in (?:digits|standard form)\?|What is (.+) written as a decimal\?)$/.exec(Q)) && !/\d/.test(m[1] ?? m[2] ?? m[3])) {
    const w = m[1] ?? m[2] ?? m[3], th = readD(w);
    expect(/ and |tenth|hundredth|thousandth/.test(w) ? sayD(th) : sayW(th / 1000), w).toBe(w);
    return one(q, th / 1000);
  }
  if ((m = /^(?:Write (.+) in standard form\.|What is (.+) in standard form\?)$/.exec(Q)) && /^\d+ million, \d+ thousand, \d+$/.test(m[1] ?? m[2])) return one(q, readW(m[1] ?? m[2]));
  if ((m = /^(?:In words, (\S+) is (.+)\. Which words go in the blank\?|(\S+) is (.+) in words\. What goes in the blank\?)$/.exec(Q)) && !/\./.test(m[1] ?? m[3])) {
    const n = V(m[1] ?? m[3]), ph = m[2] ?? m[4];
    expect(ph.replace("___", A)).toBe(sayW(n));
    for (const o of opts(q)) expect(ph.replace("___", o), o).not.toBe(sayW(n));
    return true;
  }
  if ((m = /(?:cost|earned) (.+) dollars(?: to build)?\. Which amount is that\?$/.exec(Q))) { expect(sayW(readW(m[1]))).toBe(m[1]); return one(q, readW(m[1])); }
  if ((m = /^Which amount is (less|greater) than (.+) dollars\?$/.exec(Q))) { const n = readW(m[2]); expect(sayW(n)).toBe(m[2]); return pred(q, (o) => (m![1] === "less" ? V(o) < n : V(o) > n)); }

  // ======================= Lesson 1-3: decimals to thousandths =======================
  if ((m = /^(?:Write (\d[\d,]*(?: \d+)?\/[\d,]+) as a decimal\.|What decimal is (?:equal to )?(\d[\d,]*(?: \d+)?\/[\d,]+)\?|What is (\d[\d,]*(?: \d+)?\/[\d,]+) as a decimal\?)$/.exec(Q))) {
    expect(/^\d+(\.\d+)?$/.test(A), A).toBe(true); return one(q, V(m[1] ?? m[2] ?? m[3]));
  }
  if ((m = /^(?:Which fraction is equal to (\d+\.\d+)\?|Write (\d+\.\d+) as a (?:fraction|mixed number)\.|(\d+\.\d+) is equal to which fraction\?)$/.exec(Q))) {
    expect(A.includes("/"), A).toBe(true); return one(q, V(m[1] ?? m[2] ?? m[3]));
  }
  if ((m = /got (\d+) hits in (\d+) times at bat/.exec(Q)) || (m = /made (\d+) of (\d+) shots/.exec(Q))) { expect(places(A)).toBe(3); return one(q, Number(m[1]) / Number(m[2])); }
  if ((m = /^(?:What is 10 times|What number is 10 times as much as) (\d+(?:\.\d+)?)\?$/.exec(Q))) return one(q, 10 * V(m[1]));
  if ((m = /^(?:What is|What number is) 1\/10 of (\d+(?:\.\d+)?)\?$/.exec(Q))) return one(q, V(m[1]) / 10);
  if ((m = /^(?:(\S+) is 1\/10 of what number\?|1\/10 of a number is (\S+)\. What is the number\?)$/.exec(Q))) return one(q, 10 * V(m[1] ?? m[2]));
  if ((m = /^(?:(\S+) is 10 times what number\?|10 times a number is (\S+)\. What is the number\?)$/.exec(Q))) return one(q, V(m[1] ?? m[2]) / 10);
  if ((m = /^(?:(\d+\.\d+|\d) is how many (tenths|hundredths|thousandths)\?|How many (tenths|hundredths|thousandths) are in (\S+)\?|How many (tenths|hundredths|thousandths) make (\S+)\?|(\S+) = ___ (tenths|hundredths|thousandths)\. What number goes in the blank\?)$/.exec(Q))) {
    const x = V(m[1] ?? m[4] ?? m[6] ?? m[7]), u = m[2] ?? m[3] ?? m[5] ?? m[8];
    return one(q, Math.round(x / placeV(u)));
  }
  if (/^Which (sentence|statement) is true\?$/.test(Q) && / is (10 times|1\/10 of) /.test(A)) return pred(q, (o) => { const s = /^(\S+) is (10 times|1\/10 of) (\S+)$/.exec(o)!; return close(V(s[1]), (s[2] === "10 times" ? 10 : 0.1) * V(s[3])); });
  if (pic?.kind === "dgrid" && /how many thousandths/i.test(Q) && !/more/.test(Q)) { expect(pic.n).toBe(100); return one(q, 10 * pic.ks[0]); }
  if (pic?.kind === "dline" && /red dot/.test(Q) && /^(What decimal does the red dot show|The red dot is on which decimal)\?$/.test(Q)) { expect(pic.th).toBe(true); return one(q, pic.dot / 1000); }
  if (pic?.kind === "dline" && /question mark/.test(Q)) {
    expect(pic.th).toBe(true);
    if (/tall tick in the middle/.test(Q)) { const mid = (pic.a + pic.b) / 2; expect(mid % 100, "the middle tick is a tenth").toBe(0); expect(pic.labs ?? [pic.a, pic.b]).not.toContain(mid); }
    return one(q, pic.ask / 1000);
  }
  if (pic?.kind === "table") {
    expect(pic.rows.map((r: [string, number]) => r[0])).toEqual(["tens", "ones", "tenths", "hundredths", "thousandths"]);
    const v = pic.rows.reduce((t: number, [p, d]: [string, number]) => t + d * placeV(p), 0);
    return one(q, v);
  }
  if (pic?.kind === "dline" && /^How far apart are points A and B\?$/.test(Q)) { const [a, b] = pic.pts.map((p: [number, string]) => p[0]); return one(q, Math.abs(a - b) / 1000); }
  if (pic?.kind === "dline" && /^What number is halfway between points A and B\?$/.test(Q)) { const [a, b] = pic.pts.map((p: [number, string]) => p[0]); return one(q, (a + b) / 2000); }
  if (pic?.kind === "dgrid" && pic.ks.length === 1) {
    const k = pic.ks[0], n = pic.n;
    if (/fraction (in thousandths|with 1,000 as the bottom number)/.test(Q)) { expect(A.endsWith("/1,000"), A).toBe(true); return one(q, k / n); }
    if (/simplest form/.test(Q)) { const g = gcd(k, n); return txt(q, `${k / g}/${n / g}`); }
    if (/(Which pair names|Which decimal and fraction both name) the shaded part\?/.test(Q)) return pred(q, (o) => o.split(" and ").every((x) => close(V(x), k / n)));
    if ((m = /^The square is one whole\. (\w+) says the model shows (\S+)\. (\w+) says (\S+)\. (\w+) says (\S+)\. Who is right\?$/.exec(Q))) {
      const ok = [[m[1], m[2]], [m[3], m[4]], [m[5], m[6]]].filter(([, c]) => close(V(c), k / n)).map(([x]) => x);
      const want = ok.length === 3 ? `${ok[0]}, ${ok[1]} and ${ok[2]}` : ok.length === 2 ? `${ok[0]} and ${ok[1]} only` : ok.length === 1 ? `Only ${ok[0]}` : "No one";
      return txt(q, want);
    }
  }
  if (q.optionPics) {
    const show = (o: string) => {
      const s = /^(\d+) of (10|100) (strips|small squares) shaded$/.exec(o); expect(s, o).not.toBeNull();
      const p = q.optionPics![o] as Pic; expect([p.kind, p.n, p.ks], o).toEqual(["dgrid", Number(s![2]), [Number(s![1])]]);
      return Number(s![1]) / Number(s![2]);
    };
    if ((m = /^(?:Which model shows|Which square shows) (\d+\/\d+)(?: of one whole)?\?$/.exec(Q))) return pred(q, (o) => close(show(o), V(m![1])));
    if ((m = /^Which model shows a number between (\S+) and (\S+)\?$/.exec(Q)) || (m = /^Which model shows a number greater than (\S+) and less than (\S+)\?$/.exec(Q))) return pred(q, (o) => show(o) > V(m![1]) && show(o) < V(m![2]));
  }
  if ((m = /^(?:How do you write|Which words name) (\d+\.\d+)(?: in words)?\?$/.exec(Q))) { const th = TH(m[1]); txt(q, sayD(th)); for (const o of opts(q)) expect(readD(o), o).not.toBe(th); return true; }
  if ((m = /^(?:In words, (\S+) is (.+)\. What goes in the blank\?|(\S+) is "(.+)\." Which words go in the blank\?)$/.exec(Q))) {
    const th = TH(m[1] ?? m[3]), ph = m[2] ?? m[4];
    expect(ph.replace("___", A)).toBe(sayD(th));
    for (const o of opts(q)) expect(ph.replace("___", o), o).not.toBe(sayD(th));
    return true;
  }
  if ((m = /^(?:A swimmer's time was (.+) seconds\. Which number is that\?|A runner finished in (.+) seconds\. Which time is that, in seconds\?|Which decimal does "(.+)" name\?|Which number is "(.+)"\?)$/.exec(Q))) {
    const w = m[1] ?? m[2] ?? m[3] ?? m[4], th = readD(w); expect(sayD(th)).toBe(w); return one(q, th / 1000);
  }
  if ((m = /^\w+ reads (\S+) as "(.+)"\. How much greater is the number \w+ named than \S+\?$/.exec(Q))) { const th = readD(m[2]); expect(sayD(th)).toBe(m[2]); return one(q, (th - TH(m[1])) / 1000); }

  // ======================= Lesson 1-4: decimal place value =======================
  if ((m = /^(?:Which shows|Which is the expanded form of) (\d+\.\d+)(?: in expanded form)?\?$/.exec(Q))) {
    const want = dDigits(m[1]).filter(([d]) => d).map(([d, u]) => String(Number((d * u).toFixed(3)))).join(" + ");
    return txt(q, want);
  }
  if ((m = /^(?:Which shows (\d+\.\d+) using fractions|Which is (\d+\.\d+) written with fractions)\?$/.exec(Q))) {
    const s = m[1] ?? m[2];
    const want = dDigits(s).filter(([d]) => d).map(([d, u]) => (u >= 1 ? `${d} × ${u}` : `${d} × (1/${Math.round(1 / u).toLocaleString("en-US")})`)).join(" + ");
    return txt(q, want);
  }
  if ((m = /^(?:Write|What is|What number is|A number is) (\d[^?]*[+][^?]*?)(?: in standard form)?[.?](?: What is the number\?)?$/.exec(Q))) return one(q, ev(m[1]));
  if ((m = /^What is (\d+) ones?, (\d+) tenths? and (\d+) hundredths? in standard form\?$/.exec(Q))) return one(q, Number(m[1]) + Number(m[2]) / 10 + Number(m[3]) / 100);
  if ((m = /^(?:Which does NOT name|Which is NOT equal to) (\S+?)\?$/.exec(Q))) return pred(q, (o) => !close(V(o.replace(/^(\d+) and /, "$1 and ")), V(m![1])));
  if ((m = /^(?:Which decimal is equal to (\d+ (?:tenths|hundredths|thousandths))\?|(\d+ (?:tenths|hundredths|thousandths)) is the same as which decimal\?)$/.exec(Q))) { expect(/^\d+\.\d+$/.test(A), A).toBe(true); return one(q, V(m[1] ?? m[2])); }
  if (/^(Which list shows three names for the same number|In which list do all three name the same number)\?$/.test(Q)) return pred(q, (o) => { const v = o.split(", ").map(V); return v.every((x) => close(x, v[0])); });
  if ((m = /A time of (\S+) seconds is shown as what\?$/.exec(Q)) || (m = /calculator shows (\S+)\. The answer must be written in thousandths/.exec(Q)) || (m = /A judge gives (\S+)\. What does the board show\?$/.exec(Q))) {
    const x = m[1].replace(/\.$/, ""); expect(places(A), A).toBe(3); expect(A.startsWith(x), A).toBe(true); return one(q, V(x));
  }
  if ((m = /^(?:In which number is the (\d) worth (\S+?)|Which number has an? (\d) with a value of (\S+?))\?$/.exec(Q))) {
    const d = Number(m[1] ?? m[3]), x = V(m[2] ?? m[4]);
    return pred(q, (o) => close(d * onlyAt(o, d), x));
  }
  if ((m = /^What number is (\S+) (more|less) than (\S+)\?$/.exec(Q))) return one(q, V(m[3]) + (m[2] === "more" ? 1 : -1) * V(m[1]));

  // ======================= Lesson 1-5: compare decimals =======================
  if (pic?.kind === "dline" && /^(Which comparison do points A and B show|Points A and B are on the number line\. Which comparison is true)\?$/.test(Q)) {
    const P = Object.fromEntries(pic.pts.map(([v, l]: [number, string]) => [l, v / 1000]));
    const want = (o: string) => { const s = /^(\S+) ([<>]) (\S+)$/.exec(o)!; return cmpTrue(o) && close(V(s[1]), P.A) && close(V(s[3]), P.B); };
    return pred(q, want);
  }
  if (pic?.kind === "dline" && (m = /^Which number is (greater|less) than the number at the red dot\?$/.exec(Q))) return pred(q, (o) => (m![1] === "greater" ? TH(o) > pic.dot : TH(o) < pic.dot));
  if (pic?.kind === "dline" && (m = /^Which point (?:shows|is at) (\S+?)\?$/.exec(Q))) { const p = pic.pts.find(([v]: [number, string]) => v === TH(m![1])); expect(p, Q).toBeDefined(); return txt(q, p[1]); }
  if ((m = /^(?:On a number line, )?[Ww]hich number is closest to (\S+?)\?$/.exec(Q)) && !pic) {
    const t = V(m[1]), d = (o: string) => Math.abs(V(o) - t), best = Math.min(...[A, ...opts(q)].map(d));
    return pred(q, (o) => close(d(o), best) && [A, ...opts(q)].filter((x) => close(d(x), best)).length === 1);
  }
  if ((m = /^(?:What|Which) number is halfway between (\S+) and (\S+?)\?$/.exec(Q))) return one(q, (V(m[1]) + V(m[2])) / 2);
  if ((m = /whose time is farthest to the (left|right)\?$/.exec(Q))) { const ts = named(Q), x = m[1] === "left" ? Math.min(...ts.map((t) => t[1])) : Math.max(...ts.map((t) => t[1])); return txt(q, ts.find((t) => t[1] === x)![0]); }
  if (/^Which (?:of these )?comparisons? is true\?$/.test(Q) || /^Which of these comparisons is true\?$/.test(Q)) {
    if (pic?.kind === "dgrid") { const [a, b] = pic.ks.map((k: number) => k / 100); return pred(q, (o) => { const s = /^(\S+) ([<>=]) (\S+)$/.exec(o)!; return cmpTrue(o) && close(V(s[1]), a) && close(V(s[3]), b); }); }
    return pred(q, (o) => cmpTrue(o));
  }
  if (/^Each square is one whole\. Which comparison do the models show\?$/.test(Q) || /^The models show two decimals, A and B\. Which comparison is true\?$/.test(Q)) {
    const [a, b] = pic!.ks.map((k: number) => k / 100); return pred(q, (o) => { const s = /^(\S+) ([<>=]) (\S+)$/.exec(o)!; return cmpTrue(o) && close(V(s[1]), a) && close(V(s[3]), b); });
  }
  if (/^Which (?:comparison is|of these is) NOT true\?$/.test(Q)) return pred(q, (o) => !cmpTrue(o));
  if ((m = /^Which (?:number )?is (greater|less) than (.+?)\?$/.exec(Q))) {
    const x = /^\d/.test(m[2]) ? V(m[2]) : (() => { const th = readD(m![2]); expect(sayD(th)).toBe(m![2]); return th / 1000; })();
    return pred(q, (o) => (m![1] === "greater" ? V(o) > x + 1e-12 : V(o) < x - 1e-12));
  }
  if ((m = /^What is the (least|greatest) number with three decimal places that is (greater|less) than (\S+?)\?$/.exec(Q))) { expect(places(A)).toBe(3); return one(q, (TH(m[3]) + (m[1] === "least" ? 1 : -1)) / 1000); }
  if ((m = /^(?:Which list goes from|Which list puts these numbers in order from|Which list of fractions and decimals goes from) (least to greatest|greatest to least)\?$/.exec(Q))) {
    const set = A.split(", ").map(V).sort((a, b) => a - b).join();
    return pred(q, (o) => { const v = o.split(", ").map(V); return v.every((x, i) => i === 0 || (m![1] === "least to greatest" ? x > v[i - 1] : x < v[i - 1])) && [...v].sort((a, b) => a - b).join() === set; });
  }
  if ((m = /^Order (.+) from (least to greatest|greatest to least)\. Which number comes (first|second|third|fourth)\?$/.exec(Q))) {
    const v = m[1].replace(" and ", ", ").split(", ").map(V).sort((a, b) => (m![2] === "least to greatest" ? a - b : b - a));
    return one(q, v[["first", "second", "third", "fourth"].indexOf(m[3])]);
  }
  if ((m = /^(?:(.+___.+)\. Which number fits in the blank\?|Which number goes in the blank to keep the list in order\? (.+___.+))$/.exec(Q))) {
    const l = listOf(m[1] ?? m[2]), i = l.findIndex(Number.isNaN);
    return pred(q, (o) => V(o) > l[i - 1] && V(o) < l[i + 1]);
  }
  if ((m = /^In a swim race, .* The least time is the fastest\. Who came in (first|second|third|fourth)\?$/.exec(Q))) {
    const ts = [...Q.matchAll(/\b(Mei|Tao|Ana|Sam|Lea|Kai) (?:finished )?in (\d+(?:\.\d+)?)/g)].map((x): [string, number] => [x[1], V(x[2])]).sort((a, b) => a[1] - b[1]);
    expect(ts.length).toBe(4); return txt(q, ts[["first", "second", "third", "fourth"].indexOf(m[1])][0]);
  }
  if ((m = /^Which digit can go in the box to keep the list in order from least to greatest\? (\S+), (\S+)□, (\S+)$/.exec(Q))) return pred(q, (o) => V(`${m![2]}${o}`) > V(m![1]) && V(`${m![2]}${o}`) < V(m![3]));
  if (pic?.kind === "dgrid" && /^(?:Each square is one whole\. )?Which number is between the (decimals that models A and B show|numbers the models show)\?$/.test(Q)) {
    const [a, b] = pic.ks.map((k: number) => k / 100).sort((x: number, y: number) => x - y); return pred(q, (o) => V(o) > a && V(o) < b);
  }
  if (pic?.kind === "dgrid" && /How many thousandths more did (\w+) (plant|paint)\?$/.test(Q)) { expect(pic.labs).toEqual(["A", "B"]); return one(q, 10 * (pic.ks[0] - pic.ks[1])); }
  if (pic?.kind === "dgrid" && (m = /^Which model shows the number closest to (\S+?)\?$/.exec(Q))) {
    const t = V(m[1]), d = pic.ks.map((k: number) => Math.abs(k / 100 - t)), best = Math.min(...d);
    expect(d.filter((x: number) => close(x, best)).length).toBe(1);
    return txt(q, `Model ${pic.labs[d.indexOf(best)]}`);
  }
  if (pic?.kind === "dgrid" && (m = /^Which list puts models A, B and C and (\S+) in order from least to greatest\?$/.exec(Q))) {
    const items: [string, number][] = [...pic.labs.map((l: string, i: number): [string, number] => [l, pic.ks[i] / 100]), [m[1], V(m[1])]];
    return txt(q, items.sort((a, b) => a[1] - b[1]).map(([l]) => l).join(", "));
  }

  // ======================= Lesson 1-6: round decimals =======================
  if ((m = /^(?:Round (\S+) to the nearest (whole number|tenth|hundredth)\.|What is (\S+) rounded to the nearest (whole number|tenth|hundredth)\?)$/.exec(Q))
    || (m = /^A race clock rounds times to the nearest (tenth|hundredth) of a second\. \w+'s time was (\S+) seconds\. What does the clock show\?$/.exec(Q))
    || (m = /^A runner's time was (\S+) seconds\. The scoreboard rounds times to the nearest (tenth|hundredth)\. What does it show\?$/.exec(Q))
    || (m = /^A gymnast scored (\S+)\. The board shows scores rounded to the nearest (tenth|hundredth)\. What does the board show\?$/.exec(Q))) {
    const g = m.slice(1).filter(Boolean), [x, p] = /^\d/.test(g[0]) ? [g[0], g[1]] : [g[1], g[0]];
    expect(places(A), A).toBe(PN[p]);
    return one(q, roundTo(TH(x.replace(/\.$/, "")), PN[p]) / 1000);
  }
  if ((m = /^Which number rounds to (\S+) when rounded to the nearest (tenth|hundredth)\?$/.exec(Q)) || (m = /^\w+'s time, rounded to the nearest (tenth) of a second, is (\S+) seconds\. Which could be the exact time\?$/.exec(Q))) {
    const [x, p] = /^\d/.test(m[1]) ? [m[1], m[2]] : [m[2], m[1]];
    return pred(q, (o) => roundTo(TH(o), PN[p]) === TH(x));
  }
  if ((m = /^A number with three decimal places rounds to (\S+) when rounded to the nearest (tenth|hundredth)\. What is the (least|greatest) it can be\?$/.exec(Q))) {
    const u = 10 ** (3 - PN[m[2]]), c = TH(m[1]); expect(places(A)).toBe(3);
    return one(q, (m[3] === "least" ? c - u / 2 : c + u / 2 - 1) / 1000);
  }
  if ((m = /^Four (?:runners' times|gymnasts' scores) were: (.+)\. (?:Who was the fastest|The highest score wins\. Who won)\?$/.exec(Q))) {
    const ts = named(m[1]), x = /fastest/.test(Q) ? Math.min(...ts.map((t) => t[1])) : Math.max(...ts.map((t) => t[1]));
    expect(ts.length).toBe(4); return txt(q, ts.find((t) => t[1] === x)![0]);
  }
  if ((m = /^Batting averages: (.+)\. Who has the (second-highest|second-lowest|highest|lowest) average\?$/.exec(Q))) {
    const ts = named(m[1]).sort((a, b) => (m![2].includes("highest") ? b[1] - a[1] : a[1] - b[1]));
    expect(ts.length).toBe(4); return txt(q, ts[m[2].startsWith("second") ? 1 : 0][0]);
  }
  if ((m = /costs \$(\S+) and an? [a-z]+ costs \$(\S+)\. Round each price to the nearest dollar\. About how much do they cost together\?$/.exec(Q))) {
    const r = (x: string) => roundTo(TH(x.replace(/\.$/, "")), 0) / 1000; return one(q, r(m[1]) + r(m[2]));
  }
  if (/^The two fastest swimmers go to the final\. Times: .* Which two go to the final\?$/.test(Q) || /^Gymnastics scores: .* The two highest scores win medals\. Who wins medals\?$/.test(Q)) {
    const ts = named(Q).sort((a, b) => (/fastest/.test(Q) ? a[1] - b[1] : b[1] - a[1]));
    expect(ts.length).toBe(4); return pred(q, (o) => pairOf(o) === pairOf(`${ts[0][0]} and ${ts[1][0]}`));
  }

  // ======================= Lesson 1-7: number sequences =======================
  if ((m = /^(?:What comes next\?|What is the next number in the pattern\?|The pattern goes down by the same amount\. What comes next\?|What is the missing number\?|Which number is missing from the pattern\?) (.+___.*)$/.exec(Q))) {
    const l = listOf(m[1]), i = l.findIndex(Number.isNaN), known = l.map((x, k) => [k, x]).filter(([, x]) => !Number.isNaN(x));
    const d = (known[1][1] - known[0][1]) / (known[1][0] - known[0][0]);
    for (const [k, x] of known) expect(close(x, known[0][1] + (k - known[0][0]) * d), `${Q}: one step all along`).toBe(true);
    if (/goes down/.test(Q)) expect(d < 0).toBe(true);
    return one(q, known[0][1] + (i - known[0][0]) * d);
  }
  if ((m = /^(?:What is the rule\?|What rule makes this pattern\?) (.+)$/.exec(Q))) {
    const l = listOf(m[1]), d = l[1] - l[0];
    for (let k = 1; k < l.length; k++) expect(close(l[k] - l[k - 1], d), Q).toBe(true);
    return txt(q, `${d > 0 ? "Add" : "Subtract"} ${String(Number(Math.abs(d).toFixed(3)))}`);
  }
  if ((m = /^(?:The rule is "add (\S+)", and the first number is (\S+)\.|A pattern starts at (\S+) and adds (\S+) each time\.) What is the (\d+)(?:st|nd|rd|th) number\?$/.exec(Q))) {
    const [d, s] = m[1] ? [V(m[1]), V(m[2])] : [V(m[4]), V(m[3])]; return one(q, s + (Number(m[5]) - 1) * d);
  }
  if ((m = /costs \$(\S+) this year\. The price goes up by \$(\S+) each year\. What will it cost in (\d+) years\?$/.exec(Q))) { expect(places(A)).toBe(2); return one(q, V(m[1]) + Number(m[3]) * V(m[2])); }
  if ((m = /saves \$(\S+) in week 1 and \$(\S+) more each week than the week before\. How much does \w+ save in week (\d+)\?$/.exec(Q))) { expect(places(A)).toBe(2); return one(q, V(m[1]) + (Number(m[3]) - 1) * V(m[2])); }
  return null;
}
