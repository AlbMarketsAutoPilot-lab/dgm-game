// Grade 5 Topic 2 (Use Models and Strategies to Add and Subtract Decimals): every question's answer worked out again from
// its words and its picture, every mistake checked to be wrong (test/math-g5.test.ts). Numbers, sums and pictures are
// read here on their own, not with the generators' helpers.
import { expect } from "vitest";
import type { Question } from "../../src/math/course";
import { val } from "./check01";

type Pic = { kind: string; ks?: number[]; k2?: number[]; x?: number[] };
const close = (a: number, b: number) => Math.abs(a - b) < 1e-7;
const V = (o: string) => { const v = val(o); expect(v, `a number: ${o}`).not.toBeNull(); return v!; };
const opts = (q: Question) => q.wrong.map((w) => w.option);
/** an expression of numbers, +, −, parentheses (dollars and commas allowed) */
const ev = (e: string): number => {
  const s = e.replace(/\$/g, "").replace(/(\d),(?=\d{3})/g, "$1").replace(/−/g, "-").trim();
  expect(/^[\d\s.+\-()]+$/.test(s), `expression ${e}`).toBe(true);
  return Function(`return (${s});`)() as number;
};
const NUM = /\$?\d+(?:,\d{3})*(?:\.\d+)?/g;
const nums = (s: string) => [...s.matchAll(NUM)].map((m) => V(m[0]));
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
const eqTrue = (s: string) => { const [l, r] = s.split(" = "); return close(ev(l), ev(r)); };
/** the blank of an equation of numbers, +, − and parentheses (it is linear in the blank) */
const solve = (eq: string) => { const f = (x: number) => { const [l, r] = eq.replace("___", `(${x})`).split(" = "); return ev(l) - ev(r); }; return -f(0) / (f(1) - f(0)); };
const pairOf = (o: string) => { const m = /^(\S+) and (\S+)$/.exec(o); expect(m, o).not.toBeNull(); return [V(m![1]), V(m![2])]; };
const listAfter = (Q: string, sep: string) => Q.slice(Q.lastIndexOf(sep) + sep.length).split(", ").map(V);
const allPairs = (l: number[]) => l.flatMap((x, i) => l.slice(i + 1).map((y) => [x, y]));
const round = (v: number, step: number) => Math.round(v / step + 1e-9) * step;
const PLACE: Record<string, number> = { "whole number": 1, tenth: 0.1, hundredth: 0.01, dollar: 1 };
const bm = (v: number) => round(v, 0.25);
const W = (v: number) => Math.floor(v + 1e-9);
/** a value written "2 wholes, 13 tenths and 1 hundredth" */
const wthVal = (o: string) => { const m = /^(\d+) wholes?, (\d+) tenths? and (\d+) hundredths?$/.exec(o); expect(m, o).not.toBeNull(); return Number(m![1]) + Number(m![2]) / 10 + Number(m![3]) / 100; };
// the digits of a number in thousandths, place 0 the thousandths
const digs = (v: number) => { const t = Math.round(v * 1000); return [...Array(7)].map((_, i) => Math.floor(t / 10 ** i) % 10); };
const fromDigs = (d: number[]) => d.reduce((t, x, i) => t + x * 10 ** i, 0) / 1000;
const places = (s: string) => (s.split(".")[1] ?? "").length;
const slide = (a: string, b: string) => { const [x, y] = [V(a), V(b)], [pa, pb] = [places(a), places(b)]; return pa >= pb ? [x, y / 10 ** (pa - pb)] : [x / 10 ** (pb - pa), y]; };

export function checkT2(q: Question): boolean | null {
  const Q = q.question, A = q.answer, pic = q.pic as Pic | undefined, n = nums(Q);
  let m: RegExpExecArray | null;
  // ---- the decimal-square models (2.3.1, 2.3.2): read from the picture ----
  if (pic?.kind === "dgrid") {
    const sum = (l?: number[]) => (l ?? []).reduce((a, b) => a + b, 0) / 100, sh = sum(pic.ks);
    if (pic.k2) {
      const or = sum(pic.k2);
      if (/Which addition/.test(Q)) return pred(q, (o) => { const s = /^(\S+) \+ (\S+)$/.exec(o)!; return close(V(s[1]), sh) && close(V(s[2]), or); });
      if ((m = /(?:Then (\S+) more is added|Add (\S+) to the sum)/.exec(Q))) return one(q, sh + or + V(m[1] ?? m[2]));
      return one(q, sh + or);
    }
    if (pic.x) {
      const cr = sum(pic.x);
      if (/Which subtraction/.test(Q)) return pred(q, (o) => { const s = /^(\S+) − (\S+)$/.exec(o); return !!s && close(V(s[1]), sh) && close(V(s[2]), cr); });
      if ((m = /(?:Then|crossed-out part,) (\S+) more is taken away/.exec(Q))) return one(q, sh - cr - V(m[1]));
      return one(q, sh - cr);
    }
    if ((m = /must be shaded to (?:show|make) (\S+)\?$/.exec(Q))) return one(q, Math.round((V(m[1]) - sh) * 100));
    if ((m = /(?:crossed out to leave (\S+)\?|taken away so that (\S+) is left\?)$/.exec(Q))) return one(q, Math.round((sh - V(m[1] ?? m[2])) * 100));
    return null;
  }
  if ((m = /(\d+ wholes?, \d+ tenths? and \d+ hundredths?)/.exec(Q))) return one(q, wthVal(m[1]));
  if ((m = /^(?:To take hundredths away from (\S+), you regroup\.|Which is the same as (\S+), regrouped)/.exec(Q))) return pred(q, (o) => close(wthVal(o), V(m![1] ?? m![2])));

  // ---- estimates ----
  if ((m = /found (.+) = (\S+)\. Round each number to the nearest whole number\. Is \w+'s answer reasonable\?$/.exec(Q))) {
    const e = m[1].split(" "), E = ev(`${round(V(e[0]), 1)} ${e[1]} ${round(V(e[2]), 1)}`), ok = Math.abs(V(m[2]) - ev(m[1])) < 1e-9;
    expect(ok || Math.abs(V(m[2]) - E) >= 3, Q).toBe(true);
    return pred(q, (o) => { const s = /^(Yes|No), (?:it is close to|it should be about) (\d+)$/.exec(o)!; return (s[1] === "Yes") === ok && Number(s[2]) === E; });
  }
  if (/nearest dollar/.test(Q)) { const r = n.map((v) => round(v, 1)); return one(q, /left\?$/.test(Q) ? r[0] - r.slice(1).reduce((a, b) => a + b, 0) : r.reduce((a, b) => a + b, 0)); }
  if ((m = /nearest (whole number|tenth|hundredth)/.exec(Q))) {
    const e = /(\d+(?:,\d{3})*(?:\.\d+)?(?: [+−] \d+(?:,\d{3})*(?:\.\d+)?)+)/.exec(Q)![1], st = PLACE[m[1]];
    return one(q, ev(e.replace(/\d+(?:,\d{3})*(?:\.\d+)?/g, (x) => String(round(V(x), st)))));
  }
  if ((m = /(?:What is the closest benchmark to (\S+)\?|Which benchmark is (\S+) closest to\?)/.exec(Q))) return one(q, bm(V(m[1] ?? m[2])));
  if ((m = /(?:Which sum is about (\S+)\? Use benchmarks\.|Use benchmarks\. Which sum is closest to (\S+)\?)$/.exec(Q))) return pred(q, (o) => close(o.split(" + ").map(V).map(bm).reduce((a, b) => a + b, 0), V(m![1] ?? m![2])));
  if (/Use benchmarks to estimate (the total cost|how much is left)\.$/.test(Q)) return one(q, /left/.test(Q) ? n[0] - bm(n[1]) : bm(n[0]) + bm(n[1]));
  if ((m = /^(?:Use benchmarks to estimate (.+)\.|Estimate (.+) with benchmarks\.)$/.exec(Q))) return one(q, ev((m[1] ?? m[2]).replace(/\d+(?:,\d{3})*(?:\.\d+)?/g, (x) => String(bm(V(x))))));

  // ---- digits, blanks, properties ----
  if ((m = /^(?:Which digit goes in the box\?|What digit makes this true\?) (.+)$/.exec(Q))) { const eq = m[1]; return pred(q, (o) => /^\d$/.test(o) && eqTrue(eq.replace("□", o))); }
  if (Q.includes("___")) { const eq = [...Q.matchAll(/(?:\$?\d+(?:,\d{3})*(?:\.\d+)?|___|[()+−=]| )+/g)].map((x) => x[0].trim()).find((x) => x.includes("___") && x.includes(" = "))!; expect(eq, Q).toBeTruthy(); return one(q, solve(eq)); }
  if ((m = /^(?:Which property does this equation show\?|Which property of addition is shown\?) (.+)$/.exec(Q))) {
    const [l, r] = m[1].split(" = ").map((s) => s.match(NUM)!.join(" "));
    return pred(q, (o) => o === (l === r ? "Associative Property of Addition" : "Commutative Property of Addition"));
  }
  if (/^Which (?:of these )?equations? is true\?$/.test(Q)) return pred(q, eqTrue);
  if ((m = /^(?:Which has the same value as|Which expression is equal to) (.+)\?$/.exec(Q)) && /[+−]/.test(m[1])) { const v = ev(m[1]); return pred(q, (o) => close(ev(o), v)); }
  if ((m = /^(?:Which expression has a value of|Which expression is equal to) (\S+)\?$/.exec(Q))) { const v = V(m[1]); return pred(q, (o) => close(ev(o), v)); }
  if ((m = /^To add (\S+) \+ (\S+), \w+ adds (\S+) to \S+ to make (\S+)\. What must/.exec(Q))) { expect(close(V(m[4]) - V(m[1]), V(m[3])), Q).toBe(true); expect(A).toBe(`Subtract ${m[3]}`); expect(opts(q)).not.toContain(A); return true; }
  if ((m = /^To find (\S+) − (\S+), \w+ adds (\S+) to \S+ to make (\S+)\. What must/.exec(Q))) { expect(close(V(m[4]) - V(m[2]), V(m[3])), Q).toBe(true); expect(A).toBe(`Add ${m[3]}`); expect(opts(q)).not.toContain(A); return true; }

  // ---- pairs and triples ----
  if (/^(?:Which two numbers have a sum that is a whole number\?|To add .+ in your head, which two numbers)/.test(Q)) return pred(q, (o) => { const [a, b] = pairOf(o); return close(a + b, Math.round(a + b)); });
  if ((m = /^(?:Which two numbers have a sum of (?:exactly )?|Pick the two numbers that add up to |Which two numbers add up to exactly )(\S+?)[?:] /.exec(Q))) { const T = V(m[1]); return pred(q, (o) => { const [a, b] = pairOf(o); return close(a + b, T); }); }
  if ((m = /^(?:Which two numbers have a difference of (?:exactly )?|Pick the two numbers whose difference is |Which two numbers differ by exactly )(\S+?)[?:] /.exec(Q))) { const T = V(m[1]); return pred(q, (o) => { const [a, b] = pairOf(o); return close(Math.abs(a - b), T); }); }
  if ((m = /^(?:Which two numbers have the (sum|difference) closest to|Which pair has a (sum|difference) nearest to) (\S+)\? /.exec(Q))) {
    const f = (a: number, b: number) => Math.abs(((m![1] ?? m![2]) === "sum" ? a + b : Math.abs(a - b)) - V(m![3])), l = listAfter(Q, "? "), best = Math.min(...allPairs(l).map(([a, b]) => f(a, b)));
    return pred(q, (o) => { const [a, b] = pairOf(o); return close(f(a, b), best); });
  }
  if ((m = /^(?:Which three numbers have a sum of (\S+)\?|Pick three numbers that add up to (\S+):) /.exec(Q))) { const T = V(m[1] ?? m[2]); return pred(q, (o) => close(o.replace(" and ", ", ").split(", ").map(V).reduce((a, b) => a + b, 0), T)); }
  if ((m = /^(?:Which number can you add to (\S+) to get (\S+)\?|What number added to (\S+) makes (\S+)\?)$/.exec(Q))) return one(q, V(m[2] ?? m[4]) - V(m[1] ?? m[3]));
  if ((m = /^(?:Which number is (\S+) less than (\S+)\?|(\S+) minus which number is (\S+)\?)$/.exec(Q))) return one(q, m[1] ? V(m[2]) - V(m[1]) : V(m[3]) - V(m[4]));
  if ((m = /^(?:Which number is (\S+) greater than|What number is (\S+) more than) (\S+)\?$/.exec(Q))) return one(q, V(m[3]) + V(m[1] ?? m[2]));
  if (/Which could be \w+'s (time|score)\?$/.test(Q)) { const [a, d] = [n[0], n[1]]; return pred(q, (o) => close(Math.abs(V(o) - a), d)); }

  // ---- mistakes ----
  if ((m = /found (.+) = (\S+)\. What is the correct sum\?$/.exec(Q))) { expect(close(V(m[2]), ev(m[1])), Q).toBe(false); return one(q, ev(m[1])); }
  if ((m = /^(\w+) (added|subtracted) (\S+) [+−] (\S+) and got (\S+)\. What mistake did \w+ make\?$/.exec(Q))) {
    const [a, b, K] = [V(m[3]), V(m[4]), V(m[5])], [x, y] = slide(m[3], m[4]), da = digs(a), db = digs(b), add = m[2] === "added";
    const right = add ? a + b : a - b, mis = add ? x + y : x - y, other = add ? fromDigs(da.map((d, i) => (d + db[i]) % 10)) : fromDigs(da.map((d, i) => Math.abs(d - db[i]))), wrongOp = add ? Math.abs(a - b) : a + b;
    return pred(q, (o) => {
      if (/did not line up/.test(o)) return close(K, mis);
      if (/did not regroup|smaller digit from the larger/.test(o)) return close(K, other);
      if (/instead of/.test(o)) return close(K, wrongOp);
      expect(o).toMatch(/made no mistake/); return close(K, right);
    });
  }

  // ---- worked expressions ----
  if ((m = /^(?:What is|Add:|Subtract:|Find the value:|Find the difference:|Subtract the decimal from the whole number:|Use properties to add:|Use properties to find|Use compensation to add:|Use compensation to subtract:) ([\d.,()+− ]+?)[?.](?: |$)/.exec(Q))) return one(q, ev(m[1]));

  // ---- stories: the numbers in the order they are told ----
  if (/ more than (?:that|the \w+)/.test(Q)) { expect(n.length, Q).toBe(2); return one(q, 2 * n[0] + n[1]); }
  if (/ now\?$/.test(Q)) { expect(n.length, Q).toBe(3); return one(q, /earned .* spent/.test(Q) ? n[0] + n[1] - n[2] : n[0] - n[1] + n[2]); }
  if (n.length === 3 && / than /.test(Q)) return one(q, n[0] + n[1] - n[2]);
  if (/(left\?|change|still|third one|need\?)/.test(Q)) { const mx = Math.max(...n); return one(q, 2 * mx - n.reduce((a, b) => a + b, 0)); }
  if (n.length === 2 && /How much (heavier|farther|more)/.test(Q)) return one(q, Math.abs(n[0] - n[1]));
  if (/(in all\?|total|together)/.test(Q)) return one(q, n.reduce((a, b) => a + b, 0));
  return null;
}
