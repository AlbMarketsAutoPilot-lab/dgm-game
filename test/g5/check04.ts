// Grade 5 Topic 4 (Use Models and Strategies to Multiply Decimals): every question's answer worked out again from its
// words, its expressions, its blanks and its picture (decimal squares, grids, area models), every mistake checked to be
// wrong (test/math-g5.test.ts). Numbers, products, estimates, mistakes and stories are read here on their own, not with
// the generators' helpers.
import { expect } from "vitest";
import type { Question } from "../../src/math/course";
import { val } from "./check01";

type Pic = { kind: string; top: number[]; left: number[]; show: (number | null)[]; askTop?: number; a: number; b: number; ks: number[] };
const V = (o: string) => { const v = val(o); expect(v, `a number: ${o}`).not.toBeNull(); return v!; };
const opts = (q: Question) => q.wrong.map((w) => w.option);
const close = (a: number, b: number) => Math.abs(a - b) < 1e-9 * Math.max(1, Math.abs(b));
const SUP: Record<string, string> = { "⁰": "0", "¹": "1", "²": "2", "³": "3", "⁴": "4", "⁵": "5", "⁶": "6", "⁷": "7", "⁸": "8", "⁹": "9" };
/** an expression of decimals, dollars, ×, +, −, parentheses and powers of ten */
const ev = (e: string): number => {
  const s = e.replace(/\$/g, "").replace(/(\d),(?=\d{3})/g, "$1").replace(/10([⁰¹²³⁴⁵⁶⁷⁸⁹]+)/g, (_, p: string) => `(10**${p.split("").map((c) => SUP[c]).join("")})`).replace(/×/g, "*").replace(/−/g, "-").trim();
  expect(/^[\d\s.+\-*()]+$/.test(s), `expression ${e}`).toBe(true);
  return Function(`return (${s});`)() as number;
};
const NUM = /\$?\d+(?:,\d{3})*(?:\.\d+)?/g;
const nums = (s: string) => [...s.matchAll(NUM)].map((m) => V(m[0]));
const XP = /(\$?\d+(?:,\d{3})*(?:\.\d+)?) × (\$?\d+(?:,\d{3})*(?:\.\d+)?)/;
const pairs = (s: string) => [...s.matchAll(new RegExp(XP, "g"))].map((m) => [V(m[1]), V(m[2])]);
const pair = (o: string) => { const m = new RegExp(`^${XP.source}$`).exec(o); expect(m, o).not.toBeNull(); return [V(m![1]), V(m![2])]; };
const same = (x: number[], y: number[]) => x.length === y.length && x.every((v, i) => close(v, y[i]));
function one(q: Question, v: number): true {
  expect(close(V(q.answer), v), `${q.question}: ${q.answer} is not ${v}`).toBe(true);
  for (const o of opts(q)) { const x = val(o); if (x !== null) expect(close(x, v), `${q.question}: the mistake ${o} is right too`).toBe(false); }
  return true;
}
function pred(q: Question, f: (o: string) => boolean): true {
  expect(f(q.answer), `${q.question}: the answer ${q.answer}`).toBe(true);
  for (const o of opts(q)) expect(f(o), `${q.question}: the mistake ${o}`).toBe(false);
  return true;
}
/** a decimal as digits and places: "4.85" → [485, 2] */
const dp = (s: string): [number, number] => { const t = s.replace(/[$,]/g, ""), [w, f = ""] = t.split("."); return [Number(w + f), f.length]; };
const digs = (n: number) => String(n).split("").reverse().map(Number);
const noCarry = (a: number, m: number) => digs(a).reduce((t, x, i, d) => t + (i === d.length - 1 ? x * m : (x * m) % 10) * 10 ** i, 0);
const carryFirst = (a: number, m: number) => { let c = 0, t = 0; digs(a).forEach((x, i) => { const v = (x + c) * m; t += (v % 10) * 10 ** i; c = Math.floor(v / 10); }); return t + c * 10 ** String(a).length; };
const fl = Math.floor, fr = (x: number) => x - Math.floor(x);

/** the one mistake (or "It is right") that gives what was shown */
function mistake(Q: string, all: string[]): string {
  const m = /worked out (.+?) and got (\S+)\. Which is true\?/.exec(Q)!, [x, y] = m[1].split(" × "), P = ev(m[1]), Y = V(m[2]), has = (t: string) => all.includes(t);
  const c: [string, number][] = [["It is right", P]];
  if (has("The regrouped digits were not added")) { const [n, p] = dp(y); c.push(["The regrouped digits were not added", noCarry(n, V(x)) / 10 ** p], ["A regrouped digit was added before multiplying", carryFirst(n, V(x)) / 10 ** p], ["The decimal point is in the wrong place", P * 10]); }
  if (has("The tens row is missing its zero")) { const b = V(x), [n, p] = dp(y), o = b % 10, t = (b - o) / 10; c.push(["The tens row is missing its zero", (n * o + n * t) / 10 ** p], ["Only the ones row was used", (n * o) / 10 ** p], ["The decimal point is in the wrong place", P * 10]); }
  if (has("The product needs two decimal places")) { const A = V(x), B = V(y); c.push(["The product needs two decimal places", P * 10], ["The cross parts were left out", fl(A) * fl(B) + fr(A) * fr(B)], ["The factors were added", A + B]); }
  if (has("It needs one more decimal place")) c.push(["It needs one more decimal place", P * 10], ["It has one decimal place too many", P / 10], ["The factors were added", V(x) + V(y)]);
  if (has("The cents were not regrouped into dollars")) { const k = V(x), ct = Math.round(V(y) * 100); c.push(["The cents were not regrouped into dollars", k * fl(ct / 100) + ((k * (ct % 100)) % 100) / 100], ["The decimal point is in the wrong place", P * 10], ["The numbers were added", k + V(y)]); }
  const hit = c.filter(([, v]) => close(Y, v));
  expect(hit.length, `${Q}: ${hit.map(([t]) => t).join(", ")}`).toBe(1);
  return hit[0][0];
}
/** a story worked out from its numbers and words */
function story(Q: string): number {
  const n = nums(Q);
  if (/change/.test(Q)) return /pays with \$\d+ for/.test(Q) ? n[0] - n[1] * n[2] : n[2] - n[0] * n[1];
  if (/saves/.test(Q)) return n[0] * n[1] - n[2];
  if (/fills/.test(Q)) return n[0] - n[1] * n[2];
  if (/It buys/.test(Q)) return n[0] - n[1] * n[2] - n[3] * n[4];
  if (/times as much/.test(Q)) return /How much more/.test(Q) ? n[0] * (n[1] - 1) : n[0] * n[1];
  if (/How much more does/.test(Q)) { expect(n.length, Q).toBe(4); return n[0] * n[1] - n[2] * n[3]; }
  if (/delivery|Delivery/.test(Q)) return n[0] * n[1] + n[2];
  if (/pack of/.test(Q)) { expect(n[1], Q).toBe(n[3]); return n[1] * n[0] - n[2]; }
  if (/on Saturday and .* on Sunday/.test(Q)) return (n[0] + n[1]) * n[2];
  if (/each week/.test(Q)) return n[0] * n[1] * n[2];
  if (n.length === 4) return n[0] * n[1] + n[2] * n[3];
  expect(n.length === 2 || n.length === 3, Q).toBe(true);
  return n.reduce((t, x) => t * x, 1);
}

export function checkT4(q: Question): boolean | null {
  const Q = q.question, A = q.answer, pic = q.pic as Pic | undefined, all = [A, ...opts(q)];
  let m: RegExpExecArray | null;
  // ---- area models (4.3.2, 4.6.2): read from the picture ----
  if (pic?.kind === "amodel") {
    const top = [...pic.top], left = pic.left, s = pic.show;
    if (pic.askTop === 1) { const t = s[1]! / left[0]; expect(close(t, top[1]), Q).toBe(true); expect([s[0], s[2], s[3]].every((v, i) => close(v!, [left[0] * top[0], left[1] * top[0], left[1] * t][i])), Q).toBe(true); return one(q, t); }
    const B = top[0] + top[1], Ad = left[0] + left[1], parts = [left[0] * top[0], left[0] * top[1], left[1] * top[0], left[1] * top[1]];
    const ok = s.map((v, i) => v === null || close(v, parts[i]));
    if (/Which multiplication|for which multiplication/.test(Q)) { expect(ok.every(Boolean), Q).toBe(true); return pred(q, (o) => same(pair(o), [Ad, B])); }
    expect(same(pairs(Q)[0], [Ad, B]), Q).toBe(true);
    if (/wrong|has a mistake/.test(Q)) { const i = ok.indexOf(false); expect(ok.filter((x) => !x).length, Q).toBe(1); return pred(q, (o) => close(V(o), s[i]!)); }
    expect(ok.every(Boolean), Q).toBe(true);
    const i = s.indexOf(null);
    return one(q, i >= 0 ? parts[i] : Ad * B);
  }
  // ---- grids (4.5.1, 4.6.1): a tenths across, b tenths down ----
  if (pic?.kind === "mgrid") {
    const a = pic.a / 10, b = pic.b / 10;
    if (/Which multiplication|which multiplication\?/.test(Q)) return pred(q, (o) => o.includes("×") && (same(pair(o), [a, b]) || same(pair(o), [b, a])));
    if (/second square\?/.test(Q)) { expect(same(pairs(Q)[0], [a, b]), Q).toBe(true); expect(V(/first square is ([\d.]+)\./.exec(Q)![1]), Q).toBe(b); return one(q, (pic.a - 10) * pic.b / 100); }
    if (Q.includes("___")) { const [l, r] = Q.split(/[:?] /).pop()!.split(" = "); expect(close(ev(l.replace(" × ___", "")), a), Q).toBe(true); expect(close(V(r), a * b), Q).toBe(true); return one(q, b); }
    expect(same(pairs(Q)[0], [a, b]), Q).toBe(true);
    return one(q, a * b);
  }
  // ---- decimal squares (4.3.1): m squares with the same part shaded ----
  if (pic?.kind === "dgrid") {
    const k = pic.ks.length, d = pic.ks[0] / 100;
    expect(pic.ks.every((x) => x === pic.ks[0]), Q).toBe(true);
    if (/Which multiplication/.test(Q)) return pred(q, (o) => o.includes("×") && same(pair(o), [k, d]));
    expect(same(pairs(Q)[0], [k, d]), Q).toBe(true);
    return one(q, k * d);
  }
  // ---- which mistake ----
  if ((m = /wrote ([\d.]+) × ([\d,]+) = ([\d.,]+)\. What mistake/.exec(Q))) {
    const a = V(m[1]), k = V(m[2]), z = String(k).length - 1, Y = m[3], R = a * k;
    const c = Y === m[1] + "0".repeat(z) ? "Zeros were written after the digits" : close(V(Y), a / k) ? "The point moved the wrong way" : close(V(Y), R / 10) ? "The point moved one place too few" : close(V(Y), R * 10) ? "The point moved one place too many" : "?";
    expect(c, Q).not.toBe("?");
    return pred(q, (o) => o === c);
  }
  if (/worked out .+ and got .+ Which is true\?/.test(Q)) { const c = mistake(Q, all); return pred(q, (o) => o === c); }
  if ((m = /estimates (\d+) × ([\d.]+) as (\d+) × (\d+)\. Is the estimate more or less/.exec(Q))) {
    const [b, a, r, s] = [1, 2, 3, 4].map((i) => V(m![i]));
    expect([r, s], Q).toEqual([Math.round(b / 10) * 10, Math.round(a)]);
    const up = r > b && s > a, down = r < b && s < a;
    expect(up || down, Q).toBe(true);
    return pred(q, (o) => o === (up ? "More: both factors were rounded up" : "Less: both factors were rounded down"));
  }
  if ((m = /[Ii]s ([\d.]+) × ([\d.]+) greater or less than ([\d.]+)\?/.exec(Q))) {
    expect(V(m[2]), Q).toBe(V(m[3]));
    const big = V(m[1]) * V(m[2]) > V(m[3]);
    return pred(q, (o) => o === (big ? "Greater: the first factor is greater than 1" : "Less: the first factor is less than 1"));
  }
  // ---- estimates (4.2.1) and reasonable products ----
  if (/Round the price to the nearest dollar/.test(Q)) { const n = nums(Q), price = n.find((x) => !Number.isInteger(x))!, k = n.find((x) => Number.isInteger(x))!; return one(q, k * Math.round(price)); }
  if (/to the nearest whole number/.test(Q)) {
    const [x, y] = pairs(Q)[0], d = Number.isInteger(x) ? y : x, w = Number.isInteger(x) ? x : y;
    return one(q, Math.round(d) * (/nearest ten/.test(Q) ? Math.round(w / 10) * 10 : w));
  }
  if (/between which two numbers/i.test(Q)) {
    const [x, y] = pairs(Q)[0], d = Number.isInteger(x) ? y : x, w = Number.isInteger(x) ? x : y;
    return pred(q, (o) => o === `${w * fl(d)} and ${w * (fl(d) + 1)}`);
  }
  if (/Estimate first/.test(Q)) {
    const [x, y] = pairs(Q)[0], P = x * y;
    for (const o of opts(q)) { const r = V(o) / P; expect(r > 5 || r < 0.2, `${Q}: ${o} is near the product`).toBe(true); }
    if ((m = /digits of .+ are ([\d, and]+)\.|has the digits ([\d, and]+)\./.exec(Q))) { const ds = (m[1] ?? m[2]).replace(/ and /, ", ").split(", ").join(""); expect(dp(A)[0], Q).toBe(Number(ds)); }
    return one(q, P);
  }
  // ---- blocks (4.3.1) ----
  if ((m = /(\d+) groups each have (\d+) rods and (\d+) small cubes/.exec(Q))) return one(q, V(m[1]) * (V(m[2]) / 10 + V(m[3]) / 100));
  if ((m = /groups of ([\d.]+) make ([\d.]+) with blocks|groups of ([\d.]+) are needed to show ([\d.]+)/.exec(Q))) {
    const a = V(m[1] ?? m[3]), P = V(m[2] ?? m[4]), k = Math.round(P / a);
    expect(close(k * a, P), Q).toBe(true); return one(q, k);
  }
  // ---- a digit in a box ----
  if ((m = /(\d+) × ([\d.]*□[\d.]*) = ([\d.,]+)$/.exec(Q))) {
    const ok = [...Array(10).keys()].filter((d) => close(V(m![1]) * V(m![2].replace("□", String(d))), V(m![3])));
    expect(ok.length, Q).toBe(1); return pred(q, (o) => Number(o) === ok[0]);
  }
  // ---- grids and places without a picture ----
  if (/How many small squares are in the green overlap/.test(Q)) { const [x, y] = pairs(Q)[0]; return one(q, Math.round(x * 10) * Math.round(y * 10)); }
  if (/how many decimal places does the product/i.test(Q)) {
    const mm = new RegExp(XP).exec(Q)!, [a, p] = dp(mm[1]), [b, r] = dp(mm[2]);
    expect((a * b) % 10, Q).not.toBe(0); return one(q, p + r);
  }
  // ---- which expression, equation or product ----
  if (/Which equation is (right|true)\?/.test(Q)) return pred(q, (o) => { const [l, r] = o.split(" = "); return close(ev(l), ev(r)); });
  if ((m = /(?:Which product is|has a product of) (\$?[\d.,]+)\?/.exec(Q))) { const T = V(m[1]); return pred(q, (o) => close(ev(o), T)); }
  if ((m = /(?:Which is the same as|Which expression is equal to) (.+)\?|^(.+): which is the same as this\?/.exec(Q))) { const T = ev(m[1] ?? m[2]); return pred(q, (o) => close(ev(o), T)); }
  if ((m = /Which product is the (greatest|least)\?/.exec(Q))) { const v = all.map(ev), t = m[1] === "greatest" ? Math.max(...v) : Math.min(...v); return pred(q, (o) => close(ev(o), t)); }
  if ((m = /How much (?:more|greater) is (.+) than (.+)\?/.exec(Q))) return one(q, ev(m[1]) - ev(m[2]));
  // ---- a blank in an equation ----
  if (Q.includes("___")) {
    const clause = Q.split(/[:?](?:\s|$)/).find((c) => c.includes("___") && c.includes(" = "))!;
    expect(clause, Q).toBeDefined();
    const [l, r] = clause.split(" = "), f = (x: number) => ev(l.replace("___", `(${x})`)) - ev(r.replace("___", `(${x})`));
    return one(q, -f(0) / (f(1) - f(0)));
  }
  // ---- products written out ----
  if ((m = /standard form: (.+)\. What is it\?/.exec(Q))) return one(q, ev(m[1]));
  if ((m = /value of (.+?)[.?]$/.exec(Q))) return one(q, ev(m[1]));
  if ((m = /[Mm]ultiply: (.+)\. What is the product\?/.exec(Q))) return one(q, ev(m[1]));
  const w = [...Q.matchAll(/[Ww]hat is ([\d.,$×+−()\s⁰¹²³⁴⁵⁶⁷⁸⁹]+)\?/g)];
  if (w.length) return one(q, ev(w[w.length - 1][1]));
  // ---- stories ----
  if (/How (much|far)|What is the (cost|total)|What does the/.test(Q)) return one(q, story(Q));
  return null;
}
