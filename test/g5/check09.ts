// Grade 5 Topic 9 (Apply Understanding of Division to Divide Fractions): every question's answer worked out again from its
// words, its expressions, its blanks and its pictures (number lines, strips, squares), every mistake checked to be wrong,
// and every answer "in simplest form" checked to be so (test/math-g5.test.ts). The stories have their own table here.
import { expect } from "vitest";
import type { Question } from "../../src/math/course";
import { close, nums, one, opts, pred, V } from "./check08";

const N1 = "(?:\\d+ \\d+\\/\\d+|\\d+\\/\\d+|\\d+)", NUM = new RegExp(N1, "g");
/** an expression of whole numbers, fractions, mixed numbers, ×, ÷, +, − and parentheses */
const ev = (e: string): number => {
  const s = e.replace(/(\d),(?=\d)/g, "$1").replace(NUM, (x) => `(${x.replace(" ", "+")})`).replace(/−/g, "-").replace(/×/g, "*").replace(/÷/g, "/").trim();
  expect(/^[\d\s+\-*/()]+$/.test(s), `expression ${e}`).toBe(true);
  return Function(`return (${s});`)() as number;
};
const T1 = `(?:\\(${N1} [+−÷] ${N1}\\)|${N1})`, EXPR = new RegExp(`${T1}(?: [×÷+−] ${T1})+`);
const expr = (s: string) => { const m = EXPR.exec(s); expect(m, s).not.toBeNull(); return m![0]; };
const T2 = `(?:___|${T1})`, SIDE = `${T2}(?: [×÷+−] ${T2})*`, EQ = new RegExp(`${SIDE} = ${SIDE}`, "g");
/** an option "a ÷ b" (or ×, +, −): its two numbers and its sign */
const parts = (o: string): [number, string, number] => { const m = new RegExp(`^(${N1}) ([×÷+−]) (${N1})$`).exec(o); expect(m, `an expression: ${o}`).not.toBeNull(); return [V(m![1]), m![2], V(m![3])]; };
/** the answer is a ∘ b and no mistake is that expression; `other`: no mistake has the same value either */
const is = (q: Question, a: number, o: string, b: number, other = true) => { pred(q, (x) => { const [c, s, d] = parts(x); return close(a, c) && s === o && close(b, d); }); if (other) pred(q, (x) => close(ev(x), ev(q.answer))); return true as const; };
const between = (q: Question, v: number) => pred(q, (o) => { const [a, b] = o.split(" and ").map(Number); expect(b).toBe(a + 1); return a < v && v < b; });
const f1 = (l: number[]) => { const x = l.filter((v) => v < 1); expect(x.length, String(l)).toBe(1); return x[0]; };

/** stories and tasks in words: words only one of them has, and what to do with its numbers in the order of the text */
const STORY: [RegExp, string][] = [
  // 9.1.1
  [/^\d+ friends share/, "b/a"], [/shared equally by \d+ people\. What fraction/, "a/b"], [/juice fill \d+ bottles|^A ribbon of|of clay are divided equally/, "a/b"],
  [/^Some friends share \d+ .* Each friend gets|are divided equally, and each plate/, "a/b"], [/^At one table/, "b/a-d/c"], [/^The red team/, "a/b-c/d"],
  [/friends want to share/, "b/(a-c)-b/a"], [/^A club has/, "a/(b-c)-a/b"],
  // 9.2.2
  [/families share/, "b/a"], [/are divided equally among \d+ tables/, "a/b"], [/^A rope of .* equal pieces|in \d+ days, the same distance every day\. How many/, "a/b"], [/^A farmer fills/, "b/a"],
  [/^Some rice is|^A board is cut/, "a*b"], [/^\d+ boxes hold|^A school buys/, "a*b/c"], [/of cloth and uses|of soup and keeps/, "(a-b)/c"],
  // 9.3.1, 9.3.2
  [/equal hops lead from 0 to \d+\. Which unit fraction/, "b/a"], [/^A line from 0 to/, "a/b"],
  // 9.6.1, 9.6.2, 9.6.3
  [/^A rectangle has an area|^\S+ draws a rectangle that/, "@area"], [/Each hop is \S+ long\. Which unit fraction is at A/, "a*b"], [/^The way from 0 to point A is divided by/, "a*b"],
  [/^A number divided by|^You divide a number by/, "a*b/c"],
  // 9.7.1
  [/^A pot holds|is cut into pieces of .* How many pieces/, "a/b"], [/^A turtle walks/, "b/a"], [/children share \S+ (?:kilogram|pound) of nuts/, "b/a"], [/small glasses equally|^A string is/, "a/b"],
  [/into small jars\. Each jar|^Some friends share \S+ (?:kilogram|pound) of cheese/, "a/b"], [/^A shop puts|^A stand has/, "a/b*c"], [/equal balls and uses|of syrup, enough for/, "a/b*c"],
  // 9.8.1
  [/in the morning and .* in the evening|do they weigh together/, "a+b"], [/pours out|saws off/, "a-b"], [/^A bike path is|^A bag holds/, "a*b"], [/^A roll has|^A truck brings/, "a-b-c"],
  [/into boxes of|into cups of/, "(a+b)/c"], [/^One loaf of bread/, "c/a*b"], [/Each pot of chili/, "a/b*c"],
];
/** which expression belongs to the story: a sign, and the place of its two numbers in the text */
const WHICH: [RegExp, string][] = [
  [/children share \d+ .* equally\. Which|runners share a race|^\d+ friends share the blue/, "b÷a"], [/^A cook divides|are put into boxes|^A boat has|seeds is divided equally|is cut into pieces of|^A jug has .* One glass/, "a÷b"],
  [/ and then .* more\. Which|gets another/, "a+b"], [/cuts off one piece|^A jug has .* drinks/, "a−b"], [/^A field trail|of butter each/, "a×b"],
];
const work = (f: string, n: number[], s: string) => { const used = new Set(f.match(/[a-d]/g)); expect(n.length, `${s}: ${f}`).toBe(used.size); return Function("a", "b", "c", "d", `return ${f.replace(/-/g, " - ")};`)(...n) as number; };

type Line = { n: number; to: number; hops?: number; step?: number; pts?: [number, string][] };
type Grid = { a: number; n: number; b: number; m: number };
/** the picture: w wholes cut into n parts, or one of n columns cut into k parts; and the numbers of the text fit it */
function picture(q: Question): true | null {
  const s = q.question, p = q.pic!, n = nums(s.replace(/from 0|at 0\b|to 0\b/g, ""));
  const has = (...l: number[]) => l.forEach((x) => expect(n.some((y) => close(x, y)), `${s}: ${x} is in the picture`).toBe(true));
  const blank = new RegExp(`${SIDE} = ${SIDE}`).exec(s)?.[0];
  const fill = (eq: string) => pred(q, (o) => { const [l, r] = eq.replace("___", o).split(" = "); return close(ev(l), ev(r)); });
  /** w ÷ 1/n is shown */
  const wholes = (w: number, d: number): true | null => {
    if (blank) { expect(blank).toBe(`${w} ÷ ___ = ${w * d}`); fill(blank); return one(q, 1 / d); }
    if (/Which division sentence/.test(s)) return pred(q, (o) => o === `${w} ÷ 1/${d} = ${w * d}`);
    if (/Which expression gives the number of/.test(s)) return is(q, w, "÷", 1 / d, false);
    if (/Which multiplication/.test(s)) { has(w, 1 / d); return is(q, w, "×", d); }
    return null;
  };
  /** 1/n ÷ k is shown */
  const part = (d: number, k: number): true | null => {
    if (blank) { expect(blank).toBe(`___ ÷ ${k} = 1/${d * k}`); fill(blank); return one(q, 1 / d); }
    if (/Which expression/.test(s)) { if (!/small part\?/.test(s)) has(k); return is(q, 1 / d, "÷", k); }
    return null;
  };
  if (p.kind === "fline") {
    const l = p as unknown as Line, h = l.hops ?? 0, A = l.pts?.find((x) => x[1] === "A")?.[0], B = l.pts?.find((x) => x[1] === "B")?.[0];
    expect(l.step ?? 1).toBe(1);
    if (A !== undefined && B !== undefined) { has(1 / l.n); return one(q, B - A); }
    if (A !== undefined && l.to === 1) {   // 1/d at A, reached with h hops
      expect(h).toBe(A); const d = l.n / h; expect(Number.isInteger(d)).toBe(true); has(1 / d);
      const w = part(d, h); if (w) return w;
      if (/How long is one hop|What is \S+ ÷/.test(s)) { has(h); return one(q, 1 / l.n); }
      if (/Where do \d+ hops/.test(s)) { has(h); return one(q, n[2] / l.n); }
      if (/lead from 0 to \d/.test(s)) { has(h); return one(q, n[n.length - 1] * l.n); }
      return null;
    }
    if (A !== undefined) { expect(A).toBe(l.n * l.to); has(l.to, 1 / l.n); expect(close(ev(expr(s)), l.to * l.n), s).toBe(true); return one(q, l.to * l.n); }
    if (/more hops/.test(s)) { has(l.to, 1 / l.n); expect(h).toBeLessThan(l.n * l.to); return one(q, l.n * l.to - h); }
    expect(h).toBe(l.n * l.to);
    const w = wholes(l.to, l.n); if (w) return w;
    if (l.to === 1) return one(q, n[n.length - 1] * l.n);
    has(l.to, 1 / l.n); expect(close(ev(expr(s)), h), s).toBe(true); return one(q, h);
  }
  if (p.kind === "fbar") {
    const b = p.bars, d = b[0].n; expect(b.every((x) => x.n === d && x.k === b[0].k)).toBe(true);
    if (b[0].k === d) return wholes(b.length, d);
    expect([b.length, b[0].k]).toEqual([1, 1]);
    if (/whole strip\?/.test(s)) return one(q, d * n.find((x) => x > 1)!);
    if (/How many (?:pieces is|children are)/.test(s)) return one(q, 1 / d / f1(n));
    return null;
  }
  if (p.kind === "fgrid") {
    const g = p as unknown as Grid; expect(g.b).toBe(g.m);
    if (g.a === 1) {   // one of g.n columns, cut into g.m parts
      const w = part(g.n, g.m); if (w) return w;
      if (/red\?|do peas grow/.test(s)) { has(g.m); return one(q, n[n.length - 1] / (g.n * g.m)); }
      if (/in \d+ wholes\?|Then divide \d+ by it/.test(s)) { has(1 / g.n, g.m); return one(q, n[n.length - 1] * g.n * g.m); }
      has(1 / g.n, g.m); return one(q, 1 / (g.n * g.m));
    }
    const w = g.a / g.n, d = g.n * g.m; expect(Number.isInteger(w)).toBe(true);
    const x = wholes(w, d); if (x) return x;
    if (/shared equally by|tables share/.test(s)) return one(q, (w * d) / n[n.length - 1]);
    if (/the first time|How much greater/.test(s)) { has(w, 1 / d, 1 / g.n); return one(q, w * d - w * g.n); }
    if (w === 1) return one(q, /How many squares/.test(s) ? n[n.length - 1] / d : n[n.length - 1] * d);
    has(w, 1 / d); expect(close(ev(expr(s)), w * d), s).toBe(true); return one(q, w * d);
  }
  return null;
}

export function checkT9(q: Question): boolean | null {
  const s = q.question; let m: RegExpExecArray | null;
  for (const o of [q.answer, ...opts(q)]) { expect(o.length, `${s}: ${o}`).toBeLessThan(32); expect(o, s).not.toBe("0"); }
  if (q.pic) return picture(q);
  // ---- which expression ----
  if (/Which expression gives/.test(s)) {
    const hit = WHICH.filter(([r]) => r.test(s)); expect(hit.length, `one kind of story: ${s} (${hit.map((h) => h[1])})`).toBe(1);
    const n = nums(s), [x, o, y] = hit[0][1]; expect(n.length, s).toBe(2); return is(q, n[x === "a" ? 0 : 1], o, n[y === "a" ? 0 : 1]);
  }
  if ((m = /equal to (\d+\/\d+)\?$|^The fraction (\d+\/\d+) is the answer/.exec(s))) { const v = V(m[1] ?? m[2]); return pred(q, (o) => close(ev(o), v)); }
  if (/^Which fraction is equal to|^Write \d+ ÷ \d+ as a fraction/.test(s)) return one(q, ev(expr(s)));
  if ((m = new RegExp(`has the quotient (${N1})\\?|^The quotient is (${N1})\\.|^(${N1}) is the answer to a division`).exec(s))) { const v = V(m[1] ?? m[2] ?? m[3]); return pred(q, (o) => { expect(parts(o)[1]).toBe("÷"); return close(ev(o), v); }); }
  if (/^Between which two whole numbers is the fraction/.test(s)) return between(q, nums(s)[0]);
  if (/^The quotient .* Between which/.test(s)) return between(q, ev(expr(s)));
  if (/between which two whole numbers\?$/.test(s)) { const n = nums(s); expect(n.length).toBe(2); return between(q, n[0] / n[1]); }
  if (/Which multiplication has the same answer as|Which product is equal to/.test(s)) { const v = ev(expr(s)); return pred(q, (o) => { expect(parts(o)[1]).toBe("×"); return close(ev(o), v); }); }
  if ((m = /(?:quotient|quotients) is the (greatest|least)\?/.exec(s))) { const l = [q.answer, ...opts(q)].map(ev), t = m[1] === "greatest" ? Math.max(...l) : Math.min(...l); return pred(q, (o) => close(ev(o), t)); }
  if (/Which division sentence is true|Which one is true/.test(s)) return pred(q, (o) => { const [l, r] = o.split(" = "); return close(ev(l), ev(r)); });
  // ---- blanks ----
  const eq = [...s.matchAll(EQ)].map((x) => x[0]).filter((x) => x.includes("___")); expect(eq.length, s).toBeLessThan(2);
  if (eq.length) { one(q, V(q.answer)); return pred(q, (o) => { const [l, r] = eq[0].replace("___", o).split(" = "); return close(ev(l), ev(r)); }); }
  // ---- stories ----
  const hit = STORY.filter(([r, f]) => f && r.test(s)); expect(hit.length, `one story only: ${s} (${hit.map((h) => h[1])})`).toBeLessThan(2);
  if (hit.length) {
    const n = nums(s.replace(/from 0/g, ""));
    if (hit[0][1] === "@area") { expect(n.length).toBe(2); return one(q, /^A rectangle/.test(s) ? n[0] / n[1] : n[1] / n[0]); }
    return one(q, work(hit[0][1], n, s));
  }
  // ---- a quotient, or a quotient with other operations ----
  if ((m = /^Divide (\d+) by (\d+)\./.exec(s))) return one(q, Number(m[1]) / Number(m[2]));
  if (/^(?:Divide|Find|Work out|What is|Do the parentheses|Look at the order|Will the answer)/.test(s)) return one(q, ev(expr(s.replace(/than 1/g, ""))));
  return null;
}
