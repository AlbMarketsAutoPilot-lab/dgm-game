// Grade 5 Topic 6 (Use Models and Strategies to Divide Decimals): every question's answer worked out again from its words,
// its expressions, its blanks and its picture (area models, decimal squares), every mistake checked to be wrong
// (test/math-g5.test.ts). Numbers, quotients, estimates, mistakes and stories are read here on their own, not with the
// generators' helpers.
import { expect } from "vitest";
import type { Question } from "../../src/math/course";
import { val } from "./check01";

type Pic = { kind: string; top: number[]; side: number; show: (number | null)[]; askTop?: number; askSide?: boolean; ks: number[] };
const V = (o: string) => { const v = val(o); expect(v, `a number: ${o}`).not.toBeNull(); return v!; };
const opts = (q: Question) => q.wrong.map((w) => w.option);
const close = (a: number, b: number) => Math.abs(a - b) < 1e-9 * Math.max(1e-3, Math.abs(b));
const SUP = "⁰¹²³⁴⁵⁶⁷⁸⁹";
/** an expression of decimals, ×, ÷, +, −, parentheses and powers of ten */
const ev = (e: string): number => {
  const s = e.replace(/(\d),(?=\d{3})/g, "$1").replace(/10([⁰¹²³⁴⁵⁶⁷⁸⁹])/g, (_, p: string) => `(10**${SUP.indexOf(p)})`).replace(/×/g, "*").replace(/÷/g, "/").replace(/−/g, "-").trim();
  expect(/^[\d\s.+\-*/()]+$/.test(s), `expression ${e}`).toBe(true);
  return Function(`return (${s});`)() as number;
};
const NUM = "\\$?\\d+(?:,\\d{3})*(?:\\.\\d+)?";
const nums = (s: string) => [...s.matchAll(new RegExp(NUM, "g"))].map((m) => V(m[0]));
const DV = `(${NUM}) ÷ (${NUM})(?![⁰¹²³⁴⁵⁶⁷⁸⁹])`;
const divs = (s: string) => [...s.matchAll(new RegExp(DV, "g"))].map((m): [number, number] => [V(m[1]), V(m[2])]);
const EXP = /\(?\d[\d,.]*(?:\)|[⁰¹²³⁴⁵⁶⁷⁸⁹])*(?: [×÷+−] \(?\d[\d,.]*(?:\)|[⁰¹²³⁴⁵⁶⁷⁸⁹])*)+/;
/** the last expression of a question, without the mark after it */
const expr = (s: string) => { const l = [...s.matchAll(new RegExp(EXP, "g"))].map((m) => m[0].replace(/[.,]$/, "")); expect(l.length, s).toBeGreaterThan(0); return l; };
function one(q: Question, v: number): true {
  expect(close(V(q.answer), v), `${q.question}: ${q.answer} is not ${v}`).toBe(true);
  for (const o of opts(q)) expect(close(V(o), v), `${q.question}: the mistake ${o} is right too`).toBe(false);
  return true;
}
function pred(q: Question, f: (o: string) => boolean): true {
  expect(f(q.answer), `${q.question}: the answer ${q.answer}`).toBe(true);
  for (const o of opts(q)) expect(f(o), `${q.question}: the mistake ${o}`).toBe(false);
  return true;
}
const holds = (eq: string, o: string) => { const [l, r, x] = eq.replace("___", o).split(" = "); expect(r !== undefined && x === undefined, eq).toBe(true); return close(ev(l), ev(r)); };
/** the estimate: the divisor to the nearest ten (or whole number), the dividend to the nearest basic fact with it */
function est(q: Question, N: number, d: number): true {
  const d0 = d >= 10 ? Math.round(d / 10) * 10 : Math.round(d); let e = 0;
  for (const u of [1, 10, 100]) for (let f = 1; f <= 9; f++) if (Math.abs(d0 * f * u - N) < Math.abs(d0 * e - N)) e = f * u;
  expect(Math.abs(N / d - e) / e, `${N} ÷ ${d} is close to ${e}`).toBeLessThan(0.16);
  one(q, e);
  for (const o of opts(q)) { const x = V(o); expect(Math.abs(x - e) / e, `${q.question}: ${o} is close to ${e}`).toBeGreaterThan(0.25); expect(Math.abs(x - N / d), `${q.question}: ${o} is as good as ${e}`).toBeGreaterThan(2 * Math.abs(e - N / d)); }
  return true;
}
/** how many decimal places a number has */
const places = (x: number) => { let p = 0; while (!close(Math.round(x * 10 ** p), x * 10 ** p)) p++; return p; };
const WORTH: Record<string, number> = { flat: 1, rod: 0.1, "small cube": 0.01 };
const blocks = (s: string) => [...s.matchAll(/(\d+) (flat|rod|small cube)s?\b/g)].map((m): [number, string] => [Number(m[1]), m[2]]);
const worth = (l: [number, string][]) => l.reduce((t, [n, w]) => t + n * WORTH[w], 0);

/** the one statement that is true of what a child wrote */
function mistake(q: Question): string {
  const m = /(?:wrote|worked out) (.+?) (?:= |and got )(\S+?)\. Which is true\?/.exec(q.question)!, P = ev(m[1]), y = V(m[2]), [N, d] = divs(m[1])[0], all = [q.answer, ...opts(q)];
  const c: [string, boolean][] = [
    ["It is right", close(y, P)], ["The point moved the wrong way", close(y, N * d)], ["The point moved one place too few", close(y, P * 10)], ["The point moved one place too many", close(y, P / 10)],
    ["The decimal point is one place too far to the right", close(y, P * 10)], ["The decimal point is one place too far to the left", close(y, P / 10)],
    ["The quotient needs a 0 in the tenths place", close(y, Math.floor(P) + (P - Math.floor(P)) * 10) && P - Math.floor(P) < 0.1],
  ];
  for (const o of all) expect(c.some(([t]) => t === o), o).toBe(true);
  const hit = c.filter(([t, ok]) => ok && all.includes(t));
  expect(hit.length, `${q.question}: ${hit.map(([t]) => t).join(", ")}`).toBe(1);
  return hit[0][0];
}
/** a story worked out from its numbers and words */
function story(Q: string): number | null {
  const n = nums(Q);
  if (/How much more (does one|is one)/.test(Q)) return Number((n.length === 4 && n[0] === 100 && n[2] === 1000 ? n[1] / 100 - n[3] / 1000 : NaN).toFixed(4));
  if (/How much less|How much cheaper/.test(Q)) { expect(n.length, Q).toBe(4); return n[1] / n[0] - n[3] / n[2]; }
  if (/the rest/.test(Q)) { expect(n.length, Q).toBe(3); return (n[0] - n[1]) / n[2]; }
  if (/How many bowls|How many pieces are there|each hour|in one hour/.test(Q)) { expect(n.length, Q).toBe(2); return n[0] / n[1]; }
  if (/equal pieces|poured equally|equal parts|pays \$/.test(Q)) { expect(n.length, Q).toBe(2); return n[0] / n[1]; }
  if (/in all\. How much|share a bill|A box of/.test(Q)) { expect(n.length, Q).toBe(2); return n[1] / n[0]; }
  return null;
}

export function checkT6(q: Question): boolean | null {
  const Q = q.question, pic = q.pic as Pic | undefined, n = nums(Q), dv = divs(Q);
  let m: RegExpExecArray | null;
  // ---- models: the picture must fit the question, its answer is worked out below or here ----
  if (pic?.kind === "amodel") {
    const k = pic.show.indexOf(null), sum = pic.top.reduce((a, b) => a + b, 0), all = sum * pic.side;
    pic.show.forEach((x, i) => { if (x !== null) expect(close(x, pic.top[i] * pic.side), Q).toBe(true); });
    if (/Which division equation|Which equation belongs/.test(Q)) return pred(q, (o) => { const [l, r] = o.split(" = "), [N, d] = divs(l)[0]; return close(N, all) && d === pic.side && close(V(r), sum); });
    if (/the missing (number\.|part|side)|Look at the area model|missing\.|split into parts|how to divide|parts inside|missing number on top/.test(Q)) {
      const e = / (?=[^:]*$)([^:]+)$/.exec(Q.slice(Q.indexOf("equation:") + 8))![1].trim(), [l, r] = e.split(" = "), [N, d] = l.split(" ÷ ");
      if (N === "___") { expect(V(d), Q).toBe(pic.side); expect(close(V(r), sum), Q).toBe(true); if (k >= 0) expect(Q).toMatch(/missing/); return one(q, all); }
      if (d === "___") { expect(pic.askSide, Q).toBe(true); expect(close(V(N), all) && close(V(r), sum), Q).toBe(true); return one(q, pic.side); }
      expect(V(d), Q).toBe(pic.side); expect(r, Q).toBe("___");
      if (!close(V(N), all)) { expect(close(V(N), pic.show[pic.askTop!]!), Q).toBe(true); return one(q, pic.top[pic.askTop!]); }
      return one(q, sum);
    }
    return null;
  }
  if (pic) {
    expect(pic.kind, Q).toBe("dgrid");
    const N = pic.ks.reduce((a, b) => a + b, 0) / 100; expect(close(dv[0][0], N), Q).toBe(true); expect(V(/among (\d+) groups/.exec(Q)![1]), Q).toBe(dv[0][1]);
    return one(q, N / dv[0][1]);
  }
  // ---- blocks without a picture (6.3.2) ----
  if ((m = /^Flats are wholes.*?hundredths\. (.+) are shared equally among (\d+) groups/.exec(Q))) return one(q, worth(blocks(m[1])) / V(m[2]));
  if ((m = /^(.+?) are shared equally among (\d+) groups\. .*How many rods does each group get/.exec(Q))) { const x = Math.round(worth(blocks(m[1])) * 10) / V(m[2]); expect(Number.isInteger(x), Q).toBe(true); return one(q, x); }
  if ((m = /^(.+?) show ([\d.]+)\. They are shared among (\d+) groups.*each group gets (\d+) rods.*How many small cubes/.exec(Q))) {
    const b = blocks(m[1]), d = V(m[3]), rods = b[0][0] * 10 + b[1][0]; expect(b.map((x) => x[1]), Q).toEqual(["flat", "rod", "small cube"]); expect(close(worth(b), V(m[2])), Q).toBe(true);
    expect(Math.floor(rods / d), Q).toBe(V(m[4])); const x = (rods % d) * 10 + b[2][0]; expect(x % d, Q).toBe(0); return one(q, x);
  }
  if ((m = /Complete the equation: (.+)$/.exec(Q))) {
    const e = m[1], b = blocks(Q); expect(close(worth(b), V(e.split(" = ")[1])), Q).toBe(true);
    const g = /(\d+) groups/.exec(Q); if (g) expect(V(g[1]), Q).toBe(divs(e.replace("___", "1"))[0][1]); else expect(V(/show ([\d.]+)/.exec(Q)![1]), Q).toBe(divs(e.replace("___", "1"))[0][0]);
    return pred(q, (o) => holds(e, o));
  }
  // ---- area models in words ----
  if ((m = /splits ([\d.,]+) into (.+?)(?: and find|\.) Which numbers go on top/.exec(Q))) {
    const parts = nums(m[2]), N = V(m[1]), d = dv[0]?.[1] ?? V(/ by (\d+) on/.exec(Q)![1]); expect(close(parts.reduce((a, b) => a + b, 0), N), Q).toBe(true);
    return pred(q, (o) => { const t = nums(o); return t.length === parts.length && t.every((x, i) => close(x * d, parts[i])); });
  }
  if (/three parts/.test(Q)) { const w = n.filter((_, i) => i < 4); expect(w.length, Q).toBe(4); return one(q, (w[0] - w[2] - w[3]) / w[1]); }
  // ---- a blank: patterns (every line is true) and equations ----
  if (/ = ___\. What (number|is the next)/.test(Q)) { const l = Q.slice(0, Q.indexOf("___") + 3).split(", "); expect(l.length, Q).toBe(3); for (const e of l.slice(0, 2)) expect(holds(e, ""), `${Q}: ${e}`).toBe(true); return pred(q, (o) => holds(l[2], o)); }
  if ((m = /^(?:What number makes this true\?|Find the missing number:) (.+)$/.exec(Q))) return pred(q, (o) => holds(m![1], o));
  // ---- how the point moves, what happens to the quotient ----
  if (/How does the decimal point move\?|^How does the decimal point move in/.test(Q)) { const k = SUP.indexOf(/10([⁰¹²³⁴⁵⁶⁷⁸⁹])/.exec(Q)![1]); return pred(q, (o) => o === `${k} place${k === 1 ? "" : "s"} to the left`); }
  if (/What happens to the quotient/.test(Q)) {
    expect(dv.length, Q).toBe(2); const r = dv[1][0] / dv[1][1] / (dv[0][0] / dv[0][1]);
    const f: Record<string, number> = { "It is multiplied by 100": 100, "It is multiplied by 10": 10, "It stays the same": 1, "It is divided by 10": 0.1, "It is divided by 100": 0.01 };
    return pred(q, (o) => { expect(f[o], o).toBeDefined(); return close(f[o], r); });
  }
  // ---- which division ----
  if (/Which quotient is the (greatest|least)/.test(Q)) {
    const all = [q.answer, ...opts(q)].map(ev), best = /greatest/.test(Q) ? Math.max(...all) : Math.min(...all);
    expect(all.filter((x) => close(x, best)).length, Q).toBe(1); if (dv.length) expect(holds(/fact (.+?)\.$/.exec(Q)![1], ""), Q).toBe(true);
    return pred(q, (o) => close(ev(o), best));
  }
  if ((m = /quotient is (less|greater) than ([\d.]+)\?/.exec(Q))) { const T = V(m[2]), less = m[1] === "less"; return pred(q, (o) => (less ? ev(o) < T : ev(o) > T)); }
  if (/in hundredths. Which division/.test(Q)) return pred(q, (o) => { const [a, b] = divs(o)[0]; return close(a, dv[0][0] * 100) && close(b, dv[0][1] * 100); });
  if ((m = /(?:has a quotient of|Which quotient is(?: equal to)?) ([\d.,]+)\?/.exec(Q))) return pred(q, (o) => close(ev(o), V(m![1])));
  if (/Which (is equal to|has the same value as|gives the same answer as|division has the same quotient as|division is equal to)/.test(Q)) { const v = ev(expr(Q)[0]); return pred(q, (o) => close(ev(o), v)); }
  if (/Which is true\?/.test(Q)) { const t = mistake(q); return pred(q, (o) => o === t); }
  // ---- estimates (6.2.1) ----
  if (/between/i.test(Q)) return pred(q, (o) => { const [a, b] = o.split(" and ").map(V), x = dv[0][0] / dv[0][1]; expect(Number.isInteger(x), Q).toBe(false); return a < x && x < b && b - a === 1; });
  if ((m = /digits (\d) and (\d)\. Estimate first/.exec(Q))) expect(q.answer.replace(/^0\.|\./g, ""), Q).toBe(m[1] + m[2]);
  if (/compatible numbers|[Aa]bout how much/.test(Q)) { if (dv.length) return est(q, ...dv[0]); expect(n.length, Q).toBe(2); return est(q, Math.max(...n), Math.min(...n)); }
  // ---- stories ----
  const st = story(Q); if (st !== null) { expect(places(Number(q.answer.replace(/[$,]/g, ""))), Q).toBeLessThan(4); return one(q, st); }
  // ---- quotients: facts used first must be true ----
  if ((m = /^(\d+) ÷ (\d+) (?:= (\d+) R (\d+)\.|is (\d+) with a remainder of (\d+)\.)/.exec(Q))) { const N = V(m[1]), d = V(m[2]); expect([Math.floor(N / d), N % d], Q).toEqual([V(m[3] ?? m[5]), V(m[4] ?? m[6])]); return one(q, N / d); }
  if ((m = /How many (?:groups of|times does) ([\d.]+) (?:are in|fit into) ([\d.]+)\?/.exec(Q))) return one(q, V(m[2]) / V(m[1]));
  if ((m = /How much greater is (.+) than (.+)\?/.exec(Q))) return one(q, ev(m[1]) - ev(m[2]));
  if ((m = /^Divide (\S+) by (\S+)\. What is the quotient\?/.exec(Q))) return one(q, V(m[1]) / V(m[2]));
  for (const f of Q.matchAll(/([\d.,]+ ÷ [\d.,]+ = [\d.]*\d)/g)) expect(holds(f[1], ""), `${Q}: ${f[1]}`).toBe(true);
  for (const f of Q.matchAll(/([\d.]+) is (\d+) (tenth|hundredth)s/g)) expect(close(V(f[1]), V(f[2]) * (f[3] === "tenth" ? 0.1 : 0.01)), Q).toBe(true);
  if ((m = /Think of (\d+) (tenth|hundredth)s divided by (\d+) \2s/.exec(Q))) expect(close(V(m[1]) / V(m[3]), dv[dv.length - 1][0] / dv[dv.length - 1][1]), Q).toBe(true);
  if (/less than the divisor|quotient is less than 1/.test(Q)) expect(dv[0][0], Q).toBeLessThan(dv[0][1]);
  if ((m = /^([\d.]+) is less than (\d+)\./.exec(Q))) expect(V(m[1]), Q).toBeLessThan(V(m[2]));
  if (/[Ww]hat is|to find|^Divide|Find /.test(Q)) { const l = expr(Q); return one(q, ev(l[l.length - 1])); }
  return null;
}
