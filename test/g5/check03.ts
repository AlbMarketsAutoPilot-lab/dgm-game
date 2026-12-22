// Grade 5 Topic 3 (Fluently Multiply Multi-Digit Whole Numbers): every question's answer worked out again from its words
// and its area model, every mistake checked to be wrong (test/math-g5.test.ts). Numbers, products, estimates and stories
// are read here on their own, not with the generators' helpers.
import { expect } from "vitest";
import type { Question } from "../../src/math/course";
import { val } from "./check01";

type Pic = { kind: string; top: number[]; left: number[]; show: (number | null)[]; askTop?: number; askLeft?: number };
const V = (o: string) => { const v = val(o); expect(v, `a number: ${o}`).not.toBeNull(); return v!; };
const opts = (q: Question) => q.wrong.map((w) => w.option);
const SUP: Record<string, string> = { "⁰": "0", "¹": "1", "²": "2", "³": "3", "⁴": "4", "⁵": "5", "⁶": "6", "⁷": "7", "⁸": "8", "⁹": "9" };
/** an expression of whole numbers, ×, +, −, parentheses and powers of ten */
const ev = (e: string): number => {
  const s = e.replace(/\$/g, "").replace(/(\d),(?=\d{3})/g, "$1").replace(/10([⁰¹²³⁴⁵⁶⁷⁸⁹]+)/g, (_, p: string) => `(10**${p.split("").map((c) => SUP[c]).join("")})`).replace(/×/g, "*").replace(/−/g, "-").trim();
  expect(/^[\d\s+\-*()]+$/.test(s), `expression ${e}`).toBe(true);
  return Function(`return (${s});`)() as number;
};
const nums = (s: string) => [...s.matchAll(/\$?\d+(?:,\d{3})*/g)].map((m) => V(m[0]));
const cm = (n: number) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
function one(q: Question, v: number): true {
  expect(V(q.answer), `${q.question}: ${q.answer} is not ${v}`).toBe(v);
  for (const o of opts(q)) { const x = val(o); if (x !== null) expect(x, `${q.question}: the mistake ${o} is right too`).not.toBe(v); }
  return true;
}
function pred(q: Question, f: (o: string) => boolean): true {
  expect(f(q.answer), `${q.question}: the answer ${q.answer}`).toBe(true);
  for (const o of opts(q)) expect(f(o), `${q.question}: the mistake ${o}`).toBe(false);
  return true;
}
const lead = (n: number) => { const p = 10 ** (String(n).length - 1); return Math.round(n / p) * p; };
const zeros = (n: number) => { let k = 0; while (n > 0 && n % 10 === 0) { n /= 10; k++; } return k; };
const pair = (o: string) => { const m = /^(\d+(?:,\d{3})*) × (\d+(?:,\d{3})*)$/.exec(o); expect(m, o).not.toBeNull(); return [V(m![1]), V(m![2])]; };
const exprs = (s: string) => [...s.matchAll(/(\d+(?:,\d{3})*) × (\d+(?:,\d{3})*)/g)].map((m) => [V(m[1]), V(m[2])]);
const fourOf = (a: number, b: number) => { const t = (n: number) => n - (n % 10), o = (n: number) => n % 10; return [t(a) * t(b), t(a) * o(b), o(a) * t(b), o(a) * o(b)]; };
const sorted = (l: number[]) => [...l].sort((x, y) => x - y).join();
const off = (x: number, e: number) => Math.abs(x - e) / e;
const dg = (n: number) => String(n).split("").reverse().map(Number);
const noCarry = (a: number, m: number) => dg(a).reduce((t, x, i, d) => t + (i === d.length - 1 ? x * m : (x * m) % 10) * 10 ** i, 0);
const carryFirst = (a: number, m: number) => { let c = 0, t = 0; dg(a).forEach((x, i) => { const v = (x + c) * m; t += (v % 10) * 10 ** i; c = Math.floor(v / 10); }); return t + c * 10 ** String(a).length; };

/** a story worked out from its numbers and words; `est` rounds each factor to its greatest place first */
function story(Q: string, est = false): number {
  const n = nums(Q), r = (x: number) => (est ? lead(x) : x);
  if (/times as many/.test(Q)) return /How many more/.test(Q) ? n[0] * (n[1] - 1) : n[0] * n[1];
  if (/left\?/.test(Q)) return /has \$/.test(Q) ? n[0] - r(n[1]) * r(n[2]) : n[0] * n[1] - n[2];
  if (/in each row\?/.test(Q)) return Math.max(...n) / Math.min(...n);
  if (/how many more/i.test(Q)) { expect(n.length, Q).toBe(4); return Math.abs(r(n[0]) * r(n[1]) - r(n[2]) * r(n[3])); }
  if (n.length === 4) return r(n[0]) * r(n[1]) + r(n[2]) * r(n[3]);
  expect(n.length === 2 || n.length === 3, Q).toBe(true);
  return n.reduce((t, x) => t * r(x), 1);
}
/** the answer category of a checked product: a × m with one digit, or a × b with two */
function category(a: number, b: number, W: number, opt: string[]): string {
  const P = a * b, has = (s: string) => opt.find((o) => o.startsWith(s))!;
  if (W === P) return has("It is right");
  if (opt.some((o) => o.startsWith("Its basic fact"))) return W * 10 === P ? has("It has one zero too few") : W === P * 10 ? has("It has one zero too many") : has("Its basic fact");
  if (b < 10) return W === noCarry(a, b) ? has("The regrouped digits") : W === carryFirst(a, b) ? has("A regrouped digit") : W === P * 10 ? has("It has one zero too many") : "?";
  const o = b % 10, t = (b - o) / 10;
  if (W === Number(String(a).replace(/0/g, "")) * b && /0/.test(String(a))) return has("The 0 inside");
  if (W === a * o + a * t) return has("The tens row");
  if (W === noCarry(a, o) + noCarry(a, t) * 10) return has("The regrouped digits");
  if (W === a * o || W === a * t * 10) return has("Only one row");
  return "?";
}

export function checkT3(q: Question): boolean | null {
  const Q = q.question, A = q.answer, pic = q.pic as Pic | undefined, all = [A, ...opts(q)];
  let m: RegExpExecArray | null;
  // ---- area models (3.4.1): read from the picture ----
  if (pic?.kind === "amodel") {
    const top = [...pic.top], left = [...pic.left], s = pic.show;
    if (pic.askTop === 0) top[0] = s[0]! / left[0];
    if (pic.askLeft === 1) left[1] = s[3]! / top[1];
    if (pic.askTop === 1) { const Pv = V(/product (?:is|of) (\d+(?:,\d{3})*)/.exec(Q)![1]), side = left[0] + left[1]; top[1] = (Pv - s[0]! - s[2]!) / side; expect(side * (top[0] + top[1]), Q).toBe(Pv); return one(q, top[1]); }
    const a = left[0] + left[1], b = top[0] + top[1], parts = [left[0] * top[0], left[0] * top[1], left[1] * top[0], left[1] * top[1]];
    if (/Which multiplication/.test(Q)) return pred(q, (o) => { const [x, y] = pair(o); return x === a && y === b; });
    if (/top row first/.test(Q)) { const hid = s.map((v, i) => (v === null ? parts[i] : -1)).filter((v) => v >= 0); return pred(q, (o) => o === hid.map(cm).join(" and ")); }
    if (/wrong|mistake/.test(Q)) { const i = s.findIndex((v, k) => v !== parts[k]); expect(s.filter((v, k) => v !== parts[k]).length, Q).toBe(1); return pred(q, (o) => o === cm(s[i]!)); }
    if ((m = /greater is (\d+(?:,\d{3})*) × (\d+(?:,\d{3})*) than (\d+(?:,\d{3})*) × (\d+(?:,\d{3})*)/.exec(Q))) { expect([V(m[1]), V(m[2])], Q).toEqual([a, b]); return one(q, V(m[1]) * (V(m[2]) - V(m[4]))); }
    const e = exprs(Q)[0]; expect(e, Q).toEqual([a, b]); expect(s, Q).toEqual(parts);
    return one(q, a * b);
  }
  // ---- what is true of a worked product ----
  if (/Which is true/.test(Q)) {
    const mm = /(\d+(?:,\d{3})*) × (\d+(?:,\d{3})*) (?:= |and got )(\d+(?:,\d{3})*)/.exec(Q)!, c = category(V(mm[1]), V(mm[2]), V(mm[3]), all);
    expect(c, Q).not.toBe("?");
    return pred(q, (o) => o === c);
  }
  // ---- reasonable answers (3.9) ----
  if ((m = /answer is (\d+(?:,\d{3})*)\. Is it reasonable\?/.exec(Q))) {
    const base = Q.slice(0, Q.search(/ \w+'s answer is/)), E = story(base, true), X = story(base), shown = V(m[1]);
    expect(off(X, E), Q).toBeLessThan(0.25);
    expect(off(shown, E) < 0.25 || off(shown, E) > 0.4, Q).toBe(true);
    return pred(q, (o) => o === `${off(shown, E) < 0.25 ? "Yes" : "No"}: the estimate is ${cm(E)}`);
  }
  if (/Whose answer is reasonable/.test(Q)) {
    const claims = [...Q.matchAll(/(\w+) says (\d+(?:,\d{3})*)\./g)], base = Q.slice(0, Q.indexOf(` ${claims[0][1]} says`)), E = story(base, true);
    const ok = claims.map((c) => { const d = off(V(c[2]), E); expect(d < 0.25 || d > 0.4, Q).toBe(true); return d < 0.25; });
    expect(off(story(base), E), Q).toBeLessThan(0.25);
    const ans = ok[0] && ok[1] ? "Both" : ok[0] ? claims[0][1] : ok[1] ? claims[1][1] : "Neither";
    return pred(q, (o) => o === ans);
  }
  if (/Which answer is reasonable\?/.test(Q)) {
    const base = Q.replace(" Which answer is reasonable?", ""), E = story(base, true), X = story(base);
    expect(off(X, E), Q).toBeLessThan(0.25);
    for (const o of opts(q)) expect(off(V(o), E), `${Q}: ${o} is close to the estimate`).toBeGreaterThan(0.4);
    return one(q, X);
  }
  // ---- estimates (3.2) ----
  if ((m = /A hall has (\d+) rows of (\d+) seats\. (\d+(?:,\d{3})*) people/.exec(Q))) {
    const r = V(m[1]), s = V(m[2]), need = V(m[3]), E = lead(r) * lead(s), yes = r * s >= need;
    expect(E >= need, Q).toBe(yes);
    return pred(q, (o) => o === `${yes ? "Yes" : "No"}: there are about ${cm(E)} seats`);
  }
  if (/About how/.test(Q)) return one(q, story(Q, true));
  if (/Which expression rounds each factor/.test(Q)) { const [a, b] = exprs(Q)[0]; return pred(q, (o) => { const [x, y] = pair(o); return x === lead(a) && y === lead(b); }); }
  if (/by rounding each factor|Round each factor/.test(Q)) { const [a, b] = exprs(Q)[0]; return one(q, lead(a) * lead(b)); }
  if (/between which two numbers/i.test(Q)) { const [a, b] = exprs(Q)[0]; return pred(q, (o) => { const [x, y] = o.split(" and ").map(V); return x <= a * b && a * b <= y; }); }
  if (/more or less than the exact product/.test(Q)) {
    const l = exprs(Q), round = (p: number[]) => p.every((x) => lead(x) === x), E = l.find(round)!, X = l.find((p) => !round(p))!;
    return pred(q, (o) => o.startsWith(E[0] * E[1] > X[0] * X[1] ? "More" : "Less"));
  }
  if (/compatible numbers/.test(Q)) { const [a, b] = exprs(Q)[0]; return pred(q, (o) => { const [x, y] = pair(o); return x === Math.round(a / 25) * 25 && y === Math.round(b / 10) * 10; }); }
  // ---- which multiplication or product ----
  if (/How many zeros|how many zeros/.test(Q)) { const [a, b] = exprs(Q)[0]; return one(q, zeros(a * b)); }
  if ((m = /(?:has a product of (\d+(?:,\d{3})*)|^(\d+(?:,\d{3})*) is the product of which)/.exec(Q))) { const Pv = V(m[1] ?? m[2]); return pred(q, (o) => ev(o) === Pv); }
  if (/Which product is the same|same product/.test(Q)) { const [a, b] = exprs(Q)[0]; return pred(q, (o) => ev(o) === a * b && o !== `${cm(a)} × ${cm(b)}`); }
  if (/Which product is the (greatest|least)/.test(Q)) { const v = all.map(ev), t = /greatest/.test(Q) ? Math.max(...v) : Math.min(...v); return pred(q, (o) => ev(o) === t); }
  if (/Which expression gives/.test(Q)) { const n = nums(Q.slice(0, Q.indexOf("Which"))); return pred(q, (o) => o === `${cm(Math.min(...n))} × ${cm(Math.max(...n))}`); }
  // ---- partial products (3.4.2) ----
  if (/which four partial products|Which partial products add up/.test(Q)) { const [a, b] = exprs(Q)[0]; return pred(q, (o) => sorted(o.split(" + ").map(V)) === sorted(fourOf(a, b))); }
  if (/partial products of which multiplication|Which multiplication has the partial products/.test(Q)) {
    const given = sorted(nums(Q)); return pred(q, (o) => { const [x, y] = pair(o); return sorted(fourOf(x, y)) === given; });
  }
  if (/Which (one|partial product) is wrong/.test(Q)) {
    const [a, b] = exprs(Q)[0], l = nums(Q.replace(/[\d,]+ × [\d,]+/, "")), p = fourOf(a, b), bad = l.filter((x, i) => x !== p[i]);
    expect(bad.length, Q).toBe(1); return pred(q, (o) => o === cm(bad[0]));
  }
  if ((m = /partial products of (\d+(?:,\d{3})*) × (\d+(?:,\d{3})*) are (.+)\. What is the product\?/.exec(Q))) { expect(nums(m[3]).reduce((t, x) => t + x, 0), Q).toBe(V(m[1]) * V(m[2])); return one(q, V(m[1]) * V(m[2])); }
  // ---- the steps of the algorithm ----
  if ((m = /(\d) × (\d+) = (\d+): what digit is regrouped|ones give (\d) × (\d+) = (\d+)\. What digit is regrouped/.exec(Q))) {
    const [d, k, v] = (m[1] ? [m[1], m[2], m[3]] : [m[4], m[5], m[6]]).map(Number), [a, f] = exprs(Q)[0];
    expect([a % 10, f, d * k], Q).toEqual([d, k, v]); return one(q, Math.floor(v / 10));
  }
  if (/second row|tens row\?/.test(Q)) { const [a, b] = exprs(Q)[0]; return one(q, a * (b - (b % 10))); }
  if ((m = /^(\d+(?:,\d{3})*) × (\d+(?:,\d{3})*) = (\d+(?:,\d{3})*)\. How much (greater|less) is (\d+(?:,\d{3})*) × (\d+(?:,\d{3})*)\?/.exec(Q))) {
    const [a, b, Pv, , c, d] = [1, 2, 3, 4, 5, 6].map((i) => (i === 4 ? 0 : V(m![i])));
    expect(a * b, Q).toBe(Pv); expect(c, Q).toBe(a); return one(q, Math.abs(c * d - Pv));
  }
  // ---- a digit in a box ----
  if ((m = /□(\d) × (\d)□ = (\d+(?:,\d{3})*)$/.exec(Q))) {
    const fits: string[] = [];
    for (let u = 1; u <= 9; u++) for (let v = 0; v <= 9; v++) if ((u * 10 + Number(m[1])) * (Number(m[2]) * 10 + v) === V(m[3])) fits.push(`${u} and ${v}`);
    expect(fits.length, Q).toBe(1); return pred(q, (o) => o === fits[0]);
  }
  if ((m = /([\d,]*□[\d,]*) × (\d+(?:,\d{3})*) = (\d+(?:,\d{3})*)$/.exec(Q))) {
    const ok = [...Array(10).keys()].filter((d) => { const s = m![1].replace("□", String(d)); return !s.startsWith("0") && V(s) * V(m![2]) === V(m![3]); });
    expect(ok.length, Q).toBe(1); return pred(q, (o) => Number(o) === ok[0]);
  }
  // ---- a blank in an equation ----
  if (Q.includes("___")) {
    const clause = Q.split(/[.:?](?:\s|$)/).find((c) => c.includes("___") && c.includes(" = "))!;
    expect(clause, Q).toBeDefined();
    const [l, r] = clause.split(" = "), f = (x: number) => ev(l.replace("___", `(${x})`)) - ev(r.replace("___", `(${x})`));
    return one(q, Math.round(-f(0) / (f(1) - f(0))));
  }
  // ---- stories ----
  if (/\b(How many|How much)\b/.test(Q)) return one(q, story(Q));
  // ---- products written out ----
  if ((m = /product of (\d+(?:,\d{3})*) and (\d+(?:,\d{3})*)\?/.exec(Q))) return one(q, V(m[1]) * V(m[2]));
  if ((m = /standard form: (.+)\. What is it\?/.exec(Q))) return one(q, ev(m[1]));
  if ((m = /[Ww]hat is ([\d,×+−()\s⁰¹²³⁴⁵⁶⁷⁸⁹]+)\?/.exec(Q))) return one(q, ev(m[1]));
  return null;
}
