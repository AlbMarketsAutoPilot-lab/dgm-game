// Grade 5 Topic 15 (Algebra: Analyze Patterns and Relationships): every question's answer worked out again from its rule,
// its numbers, its table and its graph, every mistake checked to be wrong, and every worked sum in a correction checked
// (test/math-g5.test.ts).
import { expect } from "vitest";
import type { Question } from "../../src/math/course";
import type { CountPic } from "../../src/render/art-count";
import { close, one, pred, V } from "./check08";

type P = [number, number];
type Plane = Extract<CountPic, { kind: "plane" }>;
const clean = (t: string) => t.replace(/\u00a0/g, " ").replace(/(\d),(?=\d{3})/g, "$1");
const ev = (e: string, x = 0) => Function("x", `return (${e.replace(/−/g, "-").replace(/×/g, "*").replace(/÷/g, "/")});`)(x) as number;
const worked = (t: string) => { for (const m of t.matchAll(/(?<!\d |[×÷+−] |[\d/.])(\d+(?:\.\d+)?(?: [×÷+−] \d+(?:\.\d+)?)+) = (\d+(?:\.\d+)?)(?![\d/]| \d+\/)/g)) expect(close(ev(m[1]), Number(m[2])), `${m[0]} in: ${t}`).toBe(true); };
const pairs = (t: string): P[] => [...t.matchAll(/\((\d+), (\d+)\)/g)].map((m) => [Number(m[1]), Number(m[2])]);
const eq = (a: P, b: P) => a[0] === b[0] && a[1] === b[1];
/** "multiply by 2, then add 3" as a function */
const steps = (t: string) => { const l = t.toLowerCase().split(", then ").map((z) => { const m = /^(multiply by|add|subtract) (.+)$/.exec(z)!; expect(m, t).not.toBeNull(); const n = V(m[2]); return (v: number) => (m[1] === "add" ? v + n : m[1] === "subtract" ? v - n : v * n); }); return (v: number) => l.reduce((a, f) => f(a), v); };
/** "y = 3 × x + 2" as a function */
const rule = (t: string) => { const m = /^y = ([\dx ()+−×÷]+)$/.exec(t); expect(m, t).not.toBeNull(); return (x: number) => ev(m![1], x); };
const ruleIn = (s: string) => rule(/y = [\dx ()+−×÷]*[\dx)]/.exec(s)![0]);
const ORD = ["first", "second", "third", "fourth"];
/** a straight line through two points */
const thru = (l: P[]) => { const [[a, b], [c, d]] = l, f = (x: number) => b + ((d - b) / (c - a)) * (x - a); l.forEach(([x, y]) => expect(close(f(x), y), JSON.stringify(l)).toBe(true)); return f; };

export function checkT15(q0: Question): boolean | null {
  const q: Question = { ...q0, question: clean(q0.question), answer: clean(q0.answer), right: clean(q0.right), wrong: q0.wrong.map((w) => ({ option: clean(w.option), text: clean(w.text) })) };
  const s = q.question, p = q.pic as Plane | undefined, all = [q.answer, ...q.wrong.map((w) => w.option)], tab = p?.tab, rows = (tab?.rows ?? []) as P[];
  worked(q.right); q.wrong.forEach((w) => worked(w.text));
  expect(/undefined|NaN|Infinity|\.\.|[#@]|\b1 (?:hours|minutes|weeks|boxes|steps|months|days)\b/.test(JSON.stringify([s, q.right, q.wrong])), JSON.stringify(q)).toBe(false);
  for (const o of all) expect(o.length, `${s}: ${o}`).toBeLessThan(32);
  if (p && !p.bare) for (const [x, y] of [...(p.pts ?? []), ...(p.lns ?? []).flatMap((l) => l.p)]) { const sx = p.sx ?? 1, sy = p.sy ?? 1; expect(x >= 0 && y >= 0 && x <= p.x * sx && y <= p.y * sy && x % sx === 0 && (y * 2) % sy === 0, `${s}: (${x}, ${y})`).toBe(true); }
  rows.forEach((r) => r.forEach((v) => expect(Number.isInteger(v) && v >= 0, `${s}: ${r}`).toBe(true)));
  expect(new Set(rows.map((r) => r[0])).size, s).toBe(rows.length);
  const pts = (p?.pts ?? []).map((z): P => [z[0], z[1]]), xy = (o: string): P => pts[p!.pts!.findIndex((z) => z[2] === o.replace("Point ", ""))];
  const letter = (ok: (a: P) => boolean) => pred(q, (o) => ok(xy(o))), pt = (ok: (a: P) => boolean) => pred(q, (o) => { const l = pairs(o); expect(l.length, o).toBe(1); return ok(l[0]); });
  const gap = () => { const [i, c] = tab!.ask!; return { x: rows[i][0], y: rows[i][1], c, i }; };
  let m: RegExpExecArray | null;

  // ---- 15.1.1 ----
  if ((m = /^Rule: (.+?)\. (?:Which number comes next|What is the next number|Which number is missing|What goes in the blank|What is the first number|With which number does the pattern start): (.+)\?$/.exec(s))) {
    const f = steps(m[1]), l = m[2].split(", "), i = l.indexOf("___"); expect(i, s).toBeGreaterThan(-1);
    if (/comes next|next number/.test(s)) expect(i, s).toBe(l.length - 1); if (/first number|pattern start/.test(s)) expect(i, s).toBe(0);
    const fill = (o: string) => { const v = l.map((z, k) => V(k === i ? o : z)); return v.slice(1).every((z, k) => close(f(v[k]), z)); };
    return pred(q, fill) && one(q, V(q.answer));
  }
  if ((m = /^A pattern starts at (\d+)\. The rule is: (.+?)\. (How many of its numbers are less than|What is its first number greater than) (\d+)\?$/.exec(s))) {
    const f = steps(m[2]), L = Number(m[4]), l = [Number(m[1])]; while (l[l.length - 1] <= L) l.push(f(l[l.length - 1])); l.slice(1).forEach((v, i) => expect(v, s).toBeGreaterThan(l[i])); expect(l, s).not.toContain(L);
    return one(q, m[3].startsWith("How") ? l.length - 1 : l[l.length - 1]);
  }
  if ((m = /^(?:Which rule makes this pattern|All the numbers follow one rule): ([\d, ]+)[?.]/.exec(s))) { const l = m[1].split(", ").map(Number); return pred(q, (o) => l.slice(1).every((v, i) => steps(o)(l[i]) === v)); }

  // ---- 15.2.1 ----
  const f1 = (f: (x: number) => number, good = rows) => { good.forEach(([x, y]) => expect(f(x), `${s} ${JSON.stringify(rows)}`).toBe(y)); const g = gap(); return g.c === 1 ? one(q, f(g.x)) : one(q, g.x) && pred(q, (o) => close(f(V(o)), g.y)); };
  if (/^(?:The table follows y = .+\. Which [xy] is missing\?|Use y = .+ to complete the table\. What is the missing [xy]\?)$/.test(s)) { expect(tab!.head[gap().c], s).toBe(/(?:Which|missing) ([xy])(?: is|\?)/.exec(s.slice(s.indexOf(". ")))![1]); return f1(ruleIn(s)); }
  if (/^The table should follow y = /.test(s)) { const f = ruleIn(s), bad = rows.filter(([x, y]) => f(x) !== y); expect([bad.length, new Set(rows.map((r) => r[1])).size], s).toEqual([1, 4]); return pred(q, (o) => Number(o) === bad[0][1]); }
  if (/^One rule fits every row\.|^All the rows follow the same rule\./.test(s)) { const f = thru(rows.slice(0, 3)); return f1(f); }
  const MISS = /(?:Which number is missing in the table\?|Complete the table\. What is the missing number\?)$/;
  if (MISS.test(s) && p?.bare) {
    const D = [...s.matchAll(/\d+/g)].map((z) => Number(z[0])), [h1, h2] = tab!.head;
    if (/^(?:A museum ticket|A box of tiles|A coach pays|One hour in)/.test(s)) { expect([D.length, h2], s).toEqual([1, "Dollars"]); return f1((x) => D[0] * x); }
    expect(D.length, s).toBe(2); expect(s.toLowerCase(), s).toContain(` ${{ Rings: "ring", Days: "day", Weeks: "week", Parties: "party", Hours: "hour", Months: "month", Guests: "guest" }[h1]}.`);
    if (/ left$/.test(h2)) { expect(/ uses | reads | spends /.test(s), s).toBe(true); return f1((x) => D[0] - D[1] * x); }
    expect(/, plus \$/.test(s), s).toBe(true); return f1((x) => D[0] + D[1] * x);
  }

  // ---- 15.2.2 ----
  if (/Pattern B is how many times Pattern A\?$|By what number do you multiply A to get B\?$/.test(s)) { rows.forEach(([a, b]) => expect(b / a, s).toBe(rows[0][1] / rows[0][0])); return one(q, rows[0][1] / rows[0][0]); }
  if (/^Look across each row\. Each number of Pattern A is what fraction|^What fraction of the number in Pattern B/.test(s)) { rows.forEach(([a, b]) => expect(close(a / b, rows[0][0] / rows[0][1]), s).toBe(true)); return one(q, rows[0][0] / rows[0][1]); }
  if ((m = /^Pattern A: start at (\d+), add (\d+)\. Pattern B: start at (\d+), add (\d+)\. (.+)$/.exec(s))) {
    const [a, d, b, e] = m.slice(1, 5).map(Number), r = m[5], A = (n: number) => a + d * (n - 1), B = (n: number) => b + e * (n - 1), N = [1, 2, 3, 4, 5, 6];
    let k: RegExpExecArray | null;
    if (/^(?:How do the numbers in the same place compare|What is true in every place)\?$/.test(r)) return pred(q, (o) => {
      const z = /^(?:([AB]) is always (\d+) (more than|times) ([AB])|Their difference grows by (\d+))$/.exec(o)!; expect(z, o).not.toBeNull();
      if (z[5]) return N.slice(1).every((n) => Math.abs(B(n) - A(n)) - Math.abs(B(n - 1) - A(n - 1)) === Number(z[5]));
      const L = z[1] === "A" ? A : B, R = z[4] === "A" ? A : B, v = Number(z[2]); expect(z[1], o).not.toBe(z[4]); return N.every((n) => L(n) === (z[3] === "times" ? v * R(n) : R(n) + v));
    });
    if ((k = /^(?:How much greater is the (\d+)th number of B than the \1th number of A|By how much is B ahead of A at the (\d+)th number)\?$/.exec(r))) { const n = Number(k[1] ?? k[2]); return one(q, B(n) - A(n)); }
    if ((k = /^(?:Which number of B is in the same place as (\d+) in A|When Pattern A is at (\d+), where is Pattern B)\?$/.exec(r))) { const n = (Number(k[1] ?? k[2]) - a) / d + 1; expect(Number.isInteger(n), s).toBe(true); return one(q, B(n)); }
    if (/^(?:Which number do both have in the same place|At which number does B catch up with A)\?$/.test(r)) { const n = Array.from({ length: 99 }, (_, i) => i + 1).filter((i) => A(i) === B(i)); expect(n.length, s).toBe(1); return one(q, B(n[0])); }
    if (/least number after 0 that is in both patterns\?$|^After 0, which number is the first one in both patterns\?$/.test(r)) { expect([a, b], s).toEqual([0, 0]); let v = 1; while (v % d || v % e) v++; return one(q, v); }
    return null;
  }

  // ---- 15.3.1 ----
  if ((m = /^Pattern x: start at (\d+), add (\d+)\. Pattern y: start at (\d+), add (\d+)\. (.+)$/.exec(s))) {
    const [a, d, b, e] = m.slice(1, 5).map(Number), at = (i: number): P => [a + d * i, b + e * i], k = /^Which point shows the (\w+) numbers\?$/.exec(m[5]);
    if (k) return letter((z) => eq(z, at(ORD.indexOf(k[1]))));
    if (/^Which point is wrong\?$/.test(m[5])) { expect(p!.pts!.map((z) => z[2]), s).toEqual(["A", "B", "C", "D"]); return letter((z) => !eq(z, at(pts.findIndex((v) => eq(v, z))))); }
    return null;
  }
  if ((m = /^Pattern x adds (\d+), pattern y adds (\d+) each time\. Which point comes next\?$/.exec(s))) { const [d, e] = [Number(m[1]), Number(m[2])]; expect(pts.map((z) => [z[0] - pts[0][0], z[1] - pts[0][1]]), s).toEqual([[0, 0], [d, e], [2 * d, 2 * e]]); return pt((z) => eq(z, [pts[2][0] + d, pts[2][1] + e])); }
  if ((m = /(?:Which rule makes their ([xy])-coordinates|What is the rule of pattern ([xy]))\?$/.exec(s))) { const i = (m[1] ?? m[2]) === "x" ? 0 : 1; expect(p!.pts!.map((z) => z[2]), s).toEqual(["A", "B", "C", "D"]); return pred(q, (o) => { const z = /^Start at (\d+), add (\d+)$/.exec(o)!; return pts.every((v, k) => v[i] === Number(z[1]) + k * Number(z[2])); }); }
  if ((m = /^The (?:points go on in the same way\. What is y when x is|pattern of points goes on\. One point has the x-coordinate) (\d+)(?:\?|\. What is its y-coordinate\?)$/.exec(s))) { const x = Number(m[1]); expect(((x - pts[0][0]) / (pts[1][0] - pts[0][0])) % 1, s).toBe(0); return one(q, thru(pts)(x)); }
  if (/^(?:What is true for every point of this graph|Which words fit all the points of this graph)\?$/.test(s)) return pred(q, (o) => {
    let z: RegExpExecArray | null; expect(pts.length, s).toBeGreaterThan(2);
    if ((z = /^x and y add up to (\d+)$/.exec(o))) return pts.every(([x, y]) => x + y === Number(z![1]));
    z = /^([xy]) is (\d+) (times|more than) ([xy])$/.exec(o)!; expect(z, o).not.toBeNull(); const n = Number(z[2]), f = z[1] === "x";
    return pts.every(([x, y]) => { const [L, R] = f ? [x, y] : [y, x]; return L === (z![3] === "times" ? n * R : R + n); });
  });

  // ---- 15.3.2 ----
  if ((m = /^Each \w+ (?:has|holds) (\d+) (\w+)\. On a graph, x is the number of \w+ and y is the number of (\w+)\. Which point belongs on it\?$/.exec(s))) { expect(m[2], s).toBe(m[3]); const k = Number(m[1]); return pt(([x, y]) => y === k * x); }
  if (/^Which point does not belong on the graph of y = |^Someone graphs y = .+ Which point is a mistake\?$/.test(s)) { const f = ruleIn(s); return letter(([x, y]) => f(x) !== y); }
  if (/^Which rule fits the line on the graph\?$|^The line shows one of these rules\. Which one\?$/.test(s)) { const l = p!.lns![0].p; thru(l); return pred(q, (o) => l.every(([x, y]) => rule(o)(x) === y)); }
  if ((m = /^(.+) x is the (\w+), y is the ([\w ]+)\. Which rule do you graph\?$/.exec(s))) { const [a, b] = [...m[1].matchAll(/\d+/g)].map((z) => Number(z[0])), g = / spends | reads /.test(m[1]) ? -1 : / saves | plus | gets /.test(m[1]) ? 1 : 0; expect(g, s).not.toBe(0); expect(m[1], s).toContain(` ${m[2].slice(0, -1)}.`); return pred(q, (o) => [1, 2, 3, 5].every((x) => rule(o)(x) === a + g * b * x)); }
  const lines = () => Object.fromEntries(p!.lns!.map((l) => [l.n!, thru(l.p)]));
  if ((m = /^(?:When (\w+) and (\w+) have the same amount of money, how many dollars does each have|At one point (\w+) and (\w+) have equal money\. How many dollars is that)\?$/.exec(s))) { const L = lines(), [f, g] = [L[m[1] ?? m[3]], L[m[2] ?? m[4]]], x = [1, 2, 3, 4, 5, 6, 7, 8].filter((v) => close(f(v), g(v))); expect(x.length, s).toBe(1); expect(x[0], s).toBeLessThan(p!.lns![0].p.length); return one(q, f(x[0])); }
  if ((m = /^Both go on in the same way\. How many dollars more does (\w+) have than (\w+) after (\d+) weeks\?$/.exec(s))) { const L = lines(), n = Number(m[3]); return one(q, L[m[1]](n) - L[m[2]](n)); }
  if (/line goes on in the same way\. Which point is on it too\?$|^Which of these points does the line reach if it goes on in the same way\?$/.test(s)) { const f = thru(p!.lns![0].p); return pt(([x, y]) => close(f(x), y)); }

  // ---- 15.4.1 ----
  const OP = (o: string) => { const z = /^(Add|Subtract|Multiply by|Divide by) (\d+)$/.exec(o)!; expect(z, o).not.toBeNull(); const n = Number(z[2]); return (x: number) => ({ Add: x + n, Subtract: x - n, "Multiply by": x * n, "Divide by": x / n })[z[1]]!; };
  if ((m = /How do you get from (?:the )?(.+?) to (?:the )?(.+)\?$/.exec(s))) { expect([m[1].toLowerCase(), m[2].toLowerCase()], s).toEqual(tab!.head.map((h) => h.toLowerCase())); return pred(q, (o) => rows.every(([x, y]) => OP(o)(x) === y)); }
  if (p?.bare && /^(?:A hall|Every team|Every van|Each shelf|A gardener)/.test(s)) {
    const k = rows[0][1] / rows[0][0], [h1, h2] = tab!.head.map((h) => h.toLowerCase()); rows.forEach(([x, y]) => expect(y / x, s).toBe(k));
    if ((m = /How many (\w+) (?:are there for 1 \w+|is that for 1 hour)\?$/.exec(s))) { expect(m[1], s).toBe(h2); return one(q, k); }
    if ((m = /How many (\w+) go with (\d+) (\w+)\?$/.exec(s))) { expect([m[1], m[3]].sort(), s).toEqual([h1, h2].sort()); return one(q, m[1] === h2 ? k * Number(m[2]) : Number(m[2]) / k); }
    return null;
  }
  if (/ takes a fee once and the same price for each /.test(s)) {
    const f = thru(rows), h = tab!.head[0].toLowerCase().replace(" (x)", ""); expect(s, s).toContain(`for each ${h.slice(0, -1)}.`);
    if (/How many dollars is the fee\?$/.test(s)) return one(q, f(0));
    if ((m = /What is the price in dollars for (\d+) (\w+)\?$/.exec(s))) { expect(m[2], s).toBe(h); return one(q, f(Number(m[1]))); }
    if (/Which rule fits all the rows\?$/.test(s)) return pred(q, (o) => rows.every(([x, y]) => rule(o)(x) === y));
    return null;
  }
  if ((m = /^\w+ says: "To get the (\w+), add (\d+) to the (\w+)\." Which rows does this rule fit\?$/.exec(s))) { expect([m[3], m[1]], s).toEqual(tab!.head.map((h) => h.toLowerCase())); const d = Number(m[2]), fit = [0, 1, 2].filter((i) => rows[i][0] + d === rows[i][1]); expect([rows.length, fit.length < 2], s).toEqual([3, true]); return pred(q, (o) => o === (fit.length ? `Only the ${ORD[fit[0]]} row` : "None of the rows")); }

  // ---- 15.4.2 ----
  if (p?.lns && tab) {
    const L = p.lns[0].p, f = thru(L), end = L[L.length - 1][0]; expect([p.xl, p.yl], s).toEqual(tab.head);
    if (/^Water runs out of a tank at the same speed all the time\./.test(s)) { const g = gap(); expect([g.c, g.y, close(f(g.x), 0)], s).toEqual([0, 0, true]); rows.forEach(([x, y]) => expect(close(f(x), y), s).toBe(true)); return one(q, g.x); }
    const c = /^The graph shows (the water in a tank|how far a truck drives|the height of a plant|the weight of equal boxes)\. /.exec(s); expect(c, s).not.toBeNull();
    expect(p.xl, s).toBe({ "the water in a tank": "Minutes", "how far a truck drives": "Hours", "the height of a plant": "Weeks", "the weight of equal boxes": "Boxes" }[c![1]]);
    if (/does not match it\. Which one\?$|Which row of the table is wrong\?$/.test(s)) { const bad = rows.filter(([x, y]) => f(x) !== y); expect([rows.length, bad.length], s).toEqual([4, 1]); return pred(q, (o) => { const z = /^The row for (\d+) (\w+)$/.exec(o)!; expect(p.xl!.toLowerCase().startsWith(z[2].replace(/s$/, "").slice(0, 3)), o).toBe(true); return Number(z[1]) === bad[0][0]; }); }
    expect(/missing/.test(s), s).toBe(true); expect(gap().x > end, s).toBe(/goes on in the same way/.test(s)); return f1(f);
  }
  return null;
}
