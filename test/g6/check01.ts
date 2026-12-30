// Grade 6 Topic 1 (Use Positive Rational Numbers): every question's answer worked out again from its words, its
// expressions, its blanks and its pictures (number lines, strips, squares in columns and rows), every mistake checked to be
// wrong (test/math-g6.test.ts). The numbers are read here on their own, as exact fractions of whole numbers (BigInt), not
// with the generators' helpers; stories and tasks have their own table of what to do with the numbers of the text.
import { expect } from "vitest";
import type { Question } from "../../src/math/course";

// ---- exact numbers ----
type Q = { n: bigint; d: bigint };
const hcf = (a: bigint, b: bigint): bigint => (b ? hcf(b, a % b) : a < 0n ? -a : a);
const mk = (n: bigint, d: bigint): Q => { if (d === 0n) throw new Error("divided by 0"); const g = hcf(n, d) || 1n, s = d < 0n ? -1n : 1n; return { n: (s * n) / g, d: (s * d) / g }; };
const I = (n: number | bigint): Q => mk(BigInt(n), 1n), F = (a: number, b: number): Q => mk(BigInt(a), BigInt(b));
const add = (a: Q, b: Q) => mk(a.n * b.d + b.n * a.d, a.d * b.d), sub = (a: Q, b: Q) => mk(a.n * b.d - b.n * a.d, a.d * b.d);
const mul = (a: Q, b: Q) => mk(a.n * b.n, a.d * b.d), div = (a: Q, b: Q) => mk(a.n * b.d, a.d * b.n);
const cmp = (a: Q, b: Q) => { const x = a.n * b.d - b.n * a.d; return x < 0n ? -1 : x > 0n ? 1 : 0; };
const same = (a: Q, b: Q) => cmp(a, b) === 0;
const floor = (a: Q) => I(a.n / a.d);
/** rounded to steps of 1/k (k = 100: hundredths), a half goes up */
const round = (a: Q, k: Q = I(1)) => div(floor(add(mul(a, k), F(1, 2))), k);
const str = (a: Q) => `${a.n}/${a.d}`;

// ---- reading ----
const plain = (s: string) => s.replace(/\u00a0/g, " ").replace(/(\d),(?=\d{3}(?!\d))/g, "$1");
const N1 = "\\$?(?:\\d+ \\d+\\/\\d+|\\d+\\/\\d+|\\d+\\.\\d+|\\d+)", ONE = new RegExp(`^${N1}$`);
const V = (s: string): Q => {
  const t = plain(s).replace("$", ""); let m: RegExpExecArray | null;
  if ((m = /^(?:(\d+) )?(\d+)\/(\d+)$/.exec(t))) return add(I(Number(m[1] ?? 0)), F(Number(m[2]), Number(m[3])));
  if ((m = /^(\d+)(?:\.(\d+))?$/.exec(t))) return mk(BigInt(m[1] + (m[2] ?? "")), 10n ** BigInt((m[2] ?? "").length));
  throw new Error(`not a number: ${s}`);
};
const nums = (s: string) => [...plain(s).matchAll(new RegExp(N1, "g"))].map((m) => V(m[0]));
/** an expression with numbers, + − × ÷, parentheses, ² and ³ */
function ev(e: string): Q {
  const T = plain(e).match(new RegExp(`${N1}|[+−×÷()²³]`, "g")) ?? []; let i = 0;
  expect(T.join("").length, `expression ${e}`).toBe(plain(e).replace(/ /g, "").length + T.filter((t) => t.includes(" ")).length);
  const atom = (): Q => { let v: Q; if (T[i] === "(") { i++; v = sum(); expect(T[i++], e).toBe(")"); } else v = V(T[i++]); while (T[i] === "²" || T[i] === "³") { const k = T[i++] === "²" ? 2 : 3, b = v; for (let j = 1; j < k; j++) v = mul(v, b); } return v; };
  const prod = (): Q => { let v = atom(); while (T[i] === "×" || T[i] === "÷") { const o = T[i++], w = atom(); v = o === "×" ? mul(v, w) : div(v, w); } return v; };
  const sum = (): Q => { let v = prod(); while (T[i] === "+" || T[i] === "−") { const o = T[i++], w = prod(); v = o === "+" ? add(v, w) : sub(v, w); } return v; };
  const v = sum(); expect(i, `expression ${e}`).toBe(T.length); return v;
}
const T1 = `(?:\\(?${N1}\\)?[²³]?)`, EXPR = new RegExp(`(?:${T1}(?: [+−×÷] ${T1})+|\\(?${N1}\\)?[²³])`, "g");
/** the expressions written in a text, in order */
const exprs = (s: string) => [...plain(s).matchAll(EXPR)].map((m) => { let e = m[0]; const o = (e.match(/\(/g) ?? []).length, c = (e.match(/\)/g) ?? []).length; if (c > o) e = e.replace(/\)$/, ""); if (o > c) e = e.replace(/^\(/, ""); return e; });
const opts = (q: Question) => q.wrong.map((w) => w.option);

// ---- judging ----
/** only the answer passes */
function pred(q: Question, f: (o: string) => boolean): true {
  expect(f(q.answer), `${q.question}: the answer ${q.answer}`).toBe(true);
  for (const o of opts(q)) expect(f(o), `${q.question}: the mistake ${o} is right too`).toBe(false);
  return true;
}
/** the answer is the number v, in simplest form if it is a fraction; no mistake has its value, and none is below 0 */
function one(q: Question, v: Q, raw = false): true {
  expect(v.n > 0n, `${q.question}: ${str(v)}`).toBe(true);
  for (const o of [q.answer, ...opts(q)]) {
    const m = /^(?:(\d+) )?(\d+)\/(\d+)$/.exec(plain(o)); expect(V(o).n >= 0n, `${q.question}: ${o}`).toBe(true);
    if (m) { expect(hcf(BigInt(m[2]), BigInt(m[3])), `${q.question}: ${o} is not in simplest form`).toBe(1n); if (!raw) expect(Number(m[2]), `${q.question}: ${o}`).toBeLessThan(Number(m[3])); }
  }
  expect(str(V(q.answer)), `${q.question}: the answer ${q.answer}`).toBe(str(v));
  return pred(q, (o) => same(V(o), v));
}
const isV = (q: Question, v: Q) => pred(q, (o) => same(ev(o), v));
/** an equation with a blank: only the answer makes it true */
const blank = (q: Question, eq: string): true => { one(q, V(q.answer)); return pred(q, (o) => { const [l, r] = eq.replace("___", o).split(" = "); return same(ev1(l), ev1(r)); }); };
const ev1 = (e: string) => (ONE.test(e.trim()) ? V(e.trim()) : ev(e));
/** an option "a ∘ b" is this expression */
const isE = (q: Question, a: Q, o: string, b: Q) => pred(q, (x) => { const m = new RegExp(`^(${N1}) ([+−×÷]) (${N1})$`).exec(plain(x)); expect(m, x).not.toBeNull(); return same(V(m![1]), a) && m![2] === o && same(V(m![3]), b); });

// ---- pictures ----
type Line = { kind: "fline"; n: number; to: number; hops?: number; step?: number; pts?: [number, string][] };
type Grid = { kind: "fgrid"; a: number; n: number; b: number; m: number; mode?: string };
type Bars = { kind: "fbar"; bars: { n: number; k: number }[] };
function grid(q: Question, s: string, g: Grid): true | null {
  const a = F(g.a, g.n), b = F(g.b, g.m), p = mul(a, b), W = floor(a), Z = floor(b), x = sub(a, W), y = sub(b, Z), one1 = I(1), has = (...l: Q[]) => l.forEach((v) => expect(nums(s).some((w) => same(w, v)), `${s}: ${str(v)} is in the picture`).toBe(true));
  const part: Record<string, Q> = { blue: mul(W, Z), orange: mul(x, Z), yellow: mul(W, y), green: mul(x, y) };
  const shown = exprs(s).filter((e) => !s.includes(`${e} = `)); for (const e of shown) if (/×/.test(e)) expect(str(ev(e)), s).toBe(str(p));
  if (g.a > g.n || g.b > g.m) expect(/each big square is 1 whole|four (?:colored )?parts|Each big square/i.test(s), s).toBe(true);
  if (/___/.test(s)) { const e = new RegExp(`${N1} × ___ = .*$`).exec(s)![0]; expect(str(ev1(e.split(" × ")[0])), s).toBe(str(a)); expect(str(V(e.split(" = ")[1])), s).toBe(str(p)); return one(q, b); }
  if (/shared equally by|is cut into \d+ equal rows/.test(s)) { has(a, I(g.m), I(g.b)); expect(g.a <= g.n && g.b < g.m).toBe(true); return one(q, p); }
  if (/Which product does|which multiplication\?/.test(s)) return isE(q, a, "×", b);
  if (/Which sum/.test(s)) { expect(g.mode).toBe("parts"); return isV(q, p); }
  let m: RegExpExecArray | null;
  if ((m = /(?:How much is its|value of the) (\w+) part/.exec(s))) { expect(g.mode).toBe("parts"); return one(q, part[m[1]]); }
  if (/greater is it than its blue part|orange, the yellow and the green part/.test(s)) { expect(g.mode).toBe("parts"); return one(q, sub(p, part.blue)); }
  if (/How many small parts are colored|Which small parts/.test(s)) return pred(q, (o) => o === `${g.a * g.b} parts of 1/${g.n * g.m}`);
  if ((m = /(?:is|it is) (white|blue)(?:\?|, not)/.exec(s))) { expect(g.mode).toBe("mix"); return one(q, mul(m[1] === "white" ? sub(one1, a) : a, sub(one1, b))); }
  if (/fraction of the square is green|What is the product\?|what is [\d/. ]+ × [\d/. ]+\?/.test(s)) return one(q, p);
  return null;
}
function lineQ(q: Question, s: string, l: Line): true | null {
  const n = nums(s.replace(/(?:start at|from) 0(?: to A)?/g, "")), h = l.hops ?? 0, k = l.step ?? 1, hop = F(k, l.n), at = l.pts?.[0] ? F(l.pts[0][0], l.n) : I(l.to), has = (...x: Q[]) => x.forEach((v) => expect(n.some((w) => same(w, v)), `${s}: ${str(v)} is in the picture`).toBe(true)), quo = div(at, hop), rest = sub(at, mul(floor(quo), hop));
  if (/Which division/.test(s)) { expect(h * k).toBe(l.n * l.to); return pred(q, (o) => { const [e, r] = o.split(" = "); return same(ev(e), V(r)) && same(V(e.split(" ÷ ")[0]), at) && same(V(e.split(" ÷ ")[1]), hop); }); }
  if (/fraction of (?:a|one more) hop/.test(s)) { has(at, hop); expect(h).toBe(Number(floor(quo).n)); return one(q, div(rest, hop)); }
  if (/equal hops/.test(s)) { has(at, I(h)); expect(l.pts![0][0]).toBe(h * k); return one(q, div(at, I(h))); }
  if (h) { has(at, hop); expect(h).toBe(Number(floor(quo).n)); return one(q, quo); }
  // no hops drawn: the length of one piece stands in the text
  const y = n.filter((v) => !same(v, at)); has(at); expect(y.length, s).toBe(1); const z = div(at, y[0]);
  if (/left over|How long is the rest/.test(s)) return one(q, sub(at, mul(floor(z), y[0])));
  if (/counting a part of a lap|How many hours does it take/.test(s)) return one(q, z);
  return null;
}
function barQ(q: Question, s: string, B: Bars["bars"]): true | null {
  const n = nums(s), f = (i: number) => F(B[i].k, B[i].n), has = (...x: Q[]) => x.forEach((v) => expect(n.some((w) => same(w, v)), `${s}: ${str(v)} is in the picture`).toBe(true));
  if (B.length === 1) {   // the blue part of a whole, and how much it is
    const x = n.filter((v) => !same(v, f(0))); expect(x.length, s).toBe(1);
    return /Which expression/.test(s) ? isE(q, x[0], "÷", f(0)) : /whole trail|full bag/.test(s) ? one(q, div(x[0], f(0))) : null;
  }
  if (/loaf|loaves/.test(s)) { expect(B.every((b) => b.k === b.n)).toBe(true); const y = n.find((v) => v.d > 1n)!, z = div(I(B.length), y), r = sub(I(B.length), mul(floor(z), y)); return pred(q, (o) => { const m = /^(\d+) child(?:ren)?, (\S+) loaf$/.exec(o); expect(m, o).not.toBeNull(); return same(V(m![1]), floor(z)) && same(V(m![2]), r); }); }
  if (/lasagna|felt/.test(s)) { const t = B.reduce((v, _, i) => add(v, f(i)), I(0)); has(t); const y = n.filter((v) => !same(v, t)); expect(y.length, s).toBe(1); return one(q, div(t, y[0])); }
  expect(B.length).toBe(2); const [a, b] = [f(0), f(1)];
  if (/Which expression/.test(s)) return isE(q, a, "÷", b);
  has(a, b);
  return /÷|How many times does the lower one fit|fraction of the lower one|How much of/.test(s) ? one(q, div(a, b)) : null;
}

// ---- stories: words only one of them has, and what to do with the numbers in the order of the text ----
const R0 = (x: Q) => round(x), C2 = (x: Q) => round(x, I(100));
const STORY: [RegExp, (...n: Q[]) => Q][] = [
  // 1.1.3
  [/Cheese costs|of nuts\. One/, (a, b) => mul(a, b)],
  [/pens for .* notebooks|drinks cost .* sandwiches/, (i, p, j, r, b) => sub(b, add(mul(i, p), mul(j, r)))],
  [/A sunflower|A bamboo/, (h, g, k) => add(h, mul(g, k))], [/The snow is/, (h, g, k) => sub(h, mul(g, k))],
  [/every hour pays/, (p, n, f, h) => add(mul(p, n), mul(mul(p, f), sub(h, n)))], [/A job pays \S+ an hour for the first/, (p, n, f, h) => add(mul(p, n), mul(mul(p, f), sub(h, n)))],
  [/with a pond|A rug of/, (a, b, c, d) => sub(mul(a, b), mul(c, d))],
  // 1.2.1, 1.2.3
  [/cakes are shared equally/, (a, b) => div(a, b)],
  [/on one (?:liter|gallon) of gas/, (e, p, d) => mul(div(d, e), p)], [/needs one (?:liter|gallon) of gas/, (e, p, d) => mul(div(d, e), p)],
  [/A printer uses|A toy boat goes/, (a, t, z) => mul(div(a, t), z)],
  [/A rectangular (?:garden|pool)/, (A, w, f) => mul(mul(I(2), add(w, div(A, w))), f)],
  // 1.3.2, 1.3.3
  [/A square has sides of \S+ \S+ units/, (a) => mul(a, a)],
  [/skates .* an hour|A barge goes/, (a, b) => mul(a, b)],
  [/A jug holds/, (h, f) => mul(h, sub(I(1), f))], [/of paint and uses/, (h, f) => mul(h, sub(I(1), f))],
  [/with a square window|From a sheet of/, (a, b, c) => sub(mul(a, b), mul(c, c))],
  [/On a map, 1|on a map is/, (_, a, b, c) => mul(mul(a, b), c)],
  [/students at a school/, (a, t, b) => mul(mul(t, a), sub(I(1), b))], [/A theater has/, (t, a, b) => mul(mul(t, a), sub(I(1), b))],
  [/A kitchen floor/, (a, b, c) => mul(mul(a, b), c)], [/a glass wall/, (c, a, b) => mul(mul(a, b), c)],
  // 1.3.4 (without a picture)
  [/A square is cut into \d+ columns/, (c, d, a, b) => mul(mul(c, a), mul(d, b))], [/^A model for/, (a, b, c, d) => mul(mul(c, a), mul(d, b))],
  // 1.3.5, 1.6.3
  [/A machine fills/, (a, b, c) => mul(mul(R0(a), R0(b)), c)], [/A bakery uses/, (a, c, b) => mul(mul(R0(a), R0(b)), c)],
  [/A shop sells .* trays/, (a, b, k) => mul(div(R0(a), R0(b)), k)], [/chapters in .* weeks/, (a, b, k) => mul(div(R0(a), R0(b)), k)],
  // 1.5.4
  [/of tea and fills bags/, (x, y) => div(x, y)], [/A bird feeder/, (y, x) => div(x, y)], [/paints \S+ of a fence|A pump fills \S+ of a pool/, (x, y) => div(x, y)],
  [/A sign has an area/, (A, w) => div(A, w)], [/A table top/, (w, A) => div(A, w)], [/ jogs |A park train/, (d, t) => div(d, t)],
  [/of glue, uses|of honey, /, (x, f, y) => div(mul(x, sub(I(1), f)), y)], [/ walks .* walks|A robot rolls/, (d, s, e, t) => sub(div(d, s), div(e, t))],
  // 1.6.2
  [/A roll of wire/, (t, p) => div(t, p)], [/One curtain takes/, (p, t) => div(t, p)], [/ rides .* at a steady speed|A ferry covers/, (d, t) => div(d, t)],
  [/A rectangular stage|A flag covers/, (A, w) => div(A, w)], [/of potatoes\. A pot|A tank with .* fills jugs/, (t, p) => floor(div(t, p))],
  [/ from a pipe of/, (p, t) => sub(t, mul(floor(div(t, p)), p))], [/A tailor has/, (t, p) => sub(t, mul(floor(div(t, p)), p))],
  [/ minutes\. How many minutes do/, (d, t, e) => mul(div(t, d), e)],
  // 1.7.1
  [/A tank holds .* for the garden|The walls take/, (d, f, e) => sub(mul(d, sub(I(1), f)), e)],
  [/^Apples cost|One \S+ of rye flour/, (p, r, x, y) => add(mul(p, x), mul(r, y))],
  [/On the first three days|The first three weeks/, (g, n, a, b, c) => div(sub(g, add(add(a, b), c)), sub(n, I(3)))],
  [/A school fair/, (t, f, n) => div(mul(t, sub(I(1), f)), n)], [/with a car wash/, (n, t, f) => div(mul(t, sub(I(1), f)), n)],
  [/How much were the savings|money in a jar/, (f, e, z) => div(add(z, e), sub(I(1), f))],
  [/flow into a pool|into an empty tank each minute/, (i, o, v) => div(v, sub(i, o))],
  // 1.7.2
  [/One can of juice/, (p, n, b) => sub(mul(p, n), b)], [/A single bus ticket/, (p, n, b) => sub(mul(p, n), b)],
  [/ earns \S+ an hour\. The bus/, (h, n, p, c) => mul(sub(mul(h, p), c), n)], [/^A job pays .* on lunch/, (p, h, n, c) => mul(sub(mul(h, p), c), n)],
  [/A shop buys \d+ mugs|A club bakes/, (n, p, m, r, k) => { expect(str(add(m, k))).toBe(str(n)); return sub(mul(m, r), mul(n, p)); }],
  [/The sales tax is|A fee of/, (n, p, x) => mul(mul(n, p), add(I(1), x))],
  [/A phone plan/, (b, f, e, m) => add(b, mul(sub(m, f), e))], [/Renting a scooter/, (b, f, e, m) => add(b, mul(sub(m, f), e))],
  [/A museum ticket/, (p, f, n, k, h) => sub(h, mul(p, add(n, mul(k, f))))], [/A boat ride is/, (p, f, h, n, k) => sub(h, mul(p, add(n, mul(k, f))))],
];

export function checkT1(q0: Question): boolean | null {
  const q = q0, s = plain(q.question), p = q.pic as unknown as Line | Grid | Bars | undefined, n = () => nums(s);
  if (p) return p.kind === "fgrid" ? grid(q, s, p) : p.kind === "fline" ? lineQ(q, s, p) : p.kind === "fbar" ? barQ(q, s, p.bars) : null;
  let m: RegExpExecArray | null;
  // ---- stories with their own order ----
  if (/pays \$\S+ for .* of cherries/.test(s)) return one(q, div(n()[0], n()[1]));
  if (/of coffee costs/.test(s)) return one(q, div(n()[1], n()[0]));
  if (/^A rope of .* is cut into pieces/.test(s)) return one(q, div(n()[0], n()[1]));
  if (/How many loops/.test(s)) return one(q, div(n()[1], n()[0]));
  if (!/pays/.test(s) && /on each of \d+ days and|a day for \d+ days, and then/.test(s)) { const [d, k, e] = n(); return one(q, add(mul(d, k), e)); }
  if (/rice/i.test(s) && /costs the least per/.test(s)) {
    const l = [...s.matchAll(/([\d.]+) (?:kilograms?|pounds?) for \$(\d+(?:\.\d+)?)/g)].map((x) => [x[1], div(V(x[2]), V(x[1]))] as const); expect(l.length).toBe(4);
    return pred(q, (o) => { const x = l.find(([z]) => new RegExp(`^The ${z.replace(".", "\\.")}-(?:kilogram|pound) bag$`).test(o)); expect(x, o).toBeDefined(); return l.every((y) => y === x || cmp(x![1], y[1]) < 0); });
  }
  // ---- rounding and estimates ----
  if (/greater or less than the exact answer|How does the estimate compare/.test(s)) { const e = exprs(s); expect(e.length, s).toBe(2); const c = cmp(ev(e[1]), ev(e[0])); return pred(q, (o) => o === (c > 0 ? "Greater than the exact answer" : c < 0 ? "Less than the exact answer" : "Equal to the exact answer")); }
  if (/How far is the estimate|By how much does that differ/.test(s)) { const [a, b] = n(), d = sub(add(R0(a), R0(b)), add(a, b)); return one(q, d.n < 0n ? mk(-d.n, d.d) : d); }
  if (/nearest ten\b/.test(s)) { const e = exprs(s)[0], [a, b] = nums(e), t = F(1, 10); return one(q, /\+/.test(e) ? add(round(a, t), round(b, t)) : sub(round(a, t), round(b, t))); }
  if (/nearest tenth|to tenths first/.test(s)) { const [a, b] = nums(exprs(s)[0]); return one(q, sub(round(a, I(10)), round(b, I(10)))); }
  if (/About how many dollars are left|about how many dollars of/.test(s)) { const l = n(), i = l.findIndex((x) => x.d === 1n && cmp(x, I(80)) >= 0), r = l.filter((_, j) => j !== i); expect(r.length, s).toBe(4); return one(q, sub(l[i], r.map(R0).reduce(add))); }
  if (/close to 1\/2|Use a benchmark/.test(s)) { const e = exprs(s)[0], [a, b] = nums(e); return /×/.test(e) ? one(q, div(R0(b), I(2))) : one(q, mul(R0(a), I(2))); }
  if (/nearest whole numbers?|with whole numbers\.$/.test(s) && !/A machine fills|A bakery uses|A shop sells|chapters in/.test(s)) { const e = exprs(s)[0]; return one(q, ev(e.replace(new RegExp(N1, "g"), (x) => String(R0(V(x)).n)))); }
  if (/Between which two products|Between which products must/.test(s)) { const v = ev(exprs(s)[0]); return pred(q, (o) => { const [a, b] = o.split(" and ").map(ev); return cmp(a, v) <= 0 && cmp(v, b) <= 0; }); }
  if (/between which (?:two )?whole numbers/i.test(s)) { const v = ev(exprs(s)[0]); return pred(q, (o) => { const [a, b] = o.split(" and ").map(V); expect(str(sub(b, a))).toBe("1/1"); return cmp(a, v) < 0 && cmp(v, b) < 0; }); }
  if (/Estimate\.$|Use an estimate, not a calculation|Do not work it out/.test(s)) {   // the exact answer; no mistake is near it
    const v = ev(exprs(s)[0]); one(q, v); return pred(q, (o) => { const d = sub(V(o), v), a = d.n < 0n ? mk(-d.n, d.d) : d; return cmp(a, /×|÷/.test(s) ? div(v, I(5)) : I(10)) < 0; });
  }
  // ---- where the point goes ----
  if (/You know that .* Use it to find|What is [\d.]+ × [\d.]+\?$/.test(s) && / = /.test(s)) { const [a, b] = exprs(s), k = /= (\d+)/.exec(s)!; expect(str(ev(a))).toBe(str(V(k[1]))); return one(q, ev(b)); }
  if (/ to find the missing factor: |Which number is missing\? [\d.]+ × ___/.test(s) && /^(?:Use )?\d+ × \d+/.test(s)) { const e = exprs(s)[0]; expect(str(ev(e))).toBe(str(V(/= (\d+)/.exec(s)![1]))); return blank(q, /[\d.]+ × ___ = [\d.]+/.exec(s)![0]); }
  if (/Which product is equal to [\d.]+\?$|Which of these gives/.test(s)) { const l = n(); return isV(q, l[l.length - 1]); }
  if (/How many decimal places does/.test(s)) { const v = ev(exprs(s)[0]); let k = 0; while (mul(v, I(10n ** BigInt(k))).d !== 1n) k++; return pred(q, (o) => Number(o.split(" ")[0]) === k); }
  if (/with no zeros at the end\. What|had these digits left/.test(s)) { const v = ev(exprs(s)[0]), g = /(?:are|left:) ((?:\d, )+\d)/.exec(s)![1].replace(/, /g, ""); expect(plain(q.answer).replace(".", "").replace(/^0+/, "")).toBe(g); return one(q, v); }
  if ((m = /writes (.+) = ([\d.]+)\. How many times the right product|^The answer ([\d.]+) for (.+) is too great/.exec(s))) return one(q, div(V(m[2] ?? m[3]), ev(m[1] ?? m[4])));
  if ((m = /writes (.+) = ([\d.]+)\. By what must|^The answer ([\d.]+) for (.+) is too small/.exec(s))) return one(q, div(ev(m[1] ?? m[4]), V(m[2] ?? m[3])));
  if (/How many small squares/.test(s)) { const [a, b] = nums(s.replace(/100 to a whole|100 small squares/, "")); return one(q, mul(mul(a, b), I(100))); }
  // ---- which mistake? each one is made again here ----
  if ((m = /(?:writes|wrong:) ([\d.]+) − ([\d.]+) = ([\d.]+)\. What (?:is the mistake|went wrong)/.exec(s))) {
    const [a, b, z] = [m[1], m[2], m[3]], pa = a.split(".")[1]?.length ?? 0, pb = b.split(".")[1]?.length ?? 0, pad = (x: string, k: number) => { const [w, f = ""] = x.split("."); return (w.padStart(6, "0") + f.padEnd(k, "0")); };
    const A = pad(a, pb), B = pad(b, pb), col = [...A].map((c, i) => Math.abs(Number(c) - Number(B[i]))).join(""), low = b.slice(0, b.length - (pb - pa));
    const by: Record<string, Q> = { "The points are not lined up": div(I(Number(a.replace(".", "")) - Number(b.replace(".", ""))), I(10 ** pa)), "It adds instead": add(V(a), V(b)), "Smaller digits from larger": div(V(col), I(10 ** pb)), "A digit is only brought down": add(sub(V(a), V(low)), sub(V(b), V(low))) };
    expect(same(V(z), sub(V(a), V(b)))).toBe(false); return pred(q, (o) => { expect(by[o], o).toBeDefined(); return same(by[o], V(z)); });
  }
  if ((m = new RegExp(`(?:writes|not right:) (${N1}) ÷ (${N1}) = (${N1})\\. What (?:went wrong|is the mistake)`).exec(s))) {
    const [a, b, z] = [V(m[1]), V(m[2]), V(m[3])], w = floor(a), x = floor(b), f = sub(a, w), g = sub(b, x), inv = (v: Q) => div(I(1), v);
    const by = (o: string): Q => ({ "No fraction was turned around": () => mul(a, b), "The first one was turned around": () => mul(inv(a), b), "Both were turned around": () => mul(inv(a), inv(b)), "They were subtracted": () => sub(a, b),
      "It multiplies by the divisor": () => mul(a, b), "Only the divisor's fraction part is turned around": () => mul(a, add(x, inv(g))), "Wholes and fractions are divided apart": () => add(div(w, x), div(f, g)), "The first number is turned around": () => mul(inv(a), b) } as Record<string, () => Q>)[o]();
    expect(same(z, div(a, b))).toBe(false); return pred(q, (o) => same(by(o), z));
  }
  // ---- expressions to choose ----
  if (/(?:less|greater) than both of its factors|product (?:less|greater) than each factor/.test(s)) { const c = /less/.test(s) ? -1 : 1; return pred(q, (o) => { const v = ev(o); return nums(o).every((x) => cmp(v, x) === c); }); }
  if (/(?:greater|less) than its dividend|answer (?:greater|less) than the first number/.test(s)) { const c = /less/.test(s) ? -1 : 1; return pred(q, (o) => cmp(ev(o), nums(o)[0]) === c); }
  if (/quotient (?:less|greater) than 1\?|Which quotient is (?:less|greater) than 1/.test(s)) { const c = /less/.test(s) ? -1 : 1; return pred(q, (o) => cmp(ev(o), I(1)) === c); }
  if (/Which quotient is the (greatest|least)/.test(s)) { const c = /greatest/.test(s) ? 1 : -1, all = [q.answer, ...opts(q)]; return pred(q, (o) => all.every((x) => x === o || cmp(ev(o), ev(x)) === c)); }
  if (/(?:greatest|least) reciprocal|gives the (?:greatest|least) result/.test(s)) { const c = /greatest/.test(s) ? 1 : -1, r = (x: string) => div(I(1), V(x)), all = [q.answer, ...opts(q)]; return pred(q, (o) => all.every((x) => x === o || cmp(r(o), r(x)) === c)); }
  if (/Which product has the same value as|is as much as which other product|Which division has the same quotient as|Which division is it\?|Which product is left\?|Which product is equal to|can be written as a multiplication|Which sum/.test(s)) {
    const v = ev(exprs(s)[0]); if (/whole number as the divisor/.test(s)) expect(nums(q.answer)[1].d).toBe(1n); return isV(q, v);
  }
  if ((m = /(?:What does|belong to) (.+?)(?: mean)?\?$/.exec(s)) && /÷/.test(m[1])) {
    const [a, b] = m[1].split(" ÷ "); return pred(q, (o) => { let k: RegExpExecArray | null; if ((k = /^How many (\S+) fit into (\S+)$/.exec(o))) return k[2] === a && k[1] === b; if ((k = /^(\S+) shared equally by (\S+)$/.exec(o))) return k[1] === a && k[2] === b; expect(/groups of|added to/.test(o), o).toBe(true); return false; });
  }
  // ---- area models without a picture ----
  if ((m = /(?:model for|^)\s?(.+? × .+?) (?:has|is split into) four parts/.exec(s))) {
    const [a, b] = nums(m[1]), A = [floor(a), sub(a, floor(a))], B = [floor(b), sub(b, floor(b))], P = A.flatMap((x) => B.map((y) => mul(x, y))), g = nums(s.slice(s.indexOf("four parts") + 10)); expect(g.length, s).toBe(3);
    for (const x of g) { const i = P.findIndex((y) => same(x, y)); expect(i, `${s}: ${str(x)}`).toBeGreaterThan(-1); P.splice(i, 1); } return one(q, P[0]);
  }
  if (/How much is missing\?|How much must be added\?/.test(s)) { const l = n(); return one(q, sub(mul(l[0], l[1]), l[2])); }
  // ---- reciprocals ----
  if (/reciprocal/.test(s)) {
    if ((m = /First find (.+?)\. What is the reciprocal of the result|What is the reciprocal of (.+?)(?:, as a fraction in simplest form)?\?$/.exec(s))) return one(q, div(I(1), ev1(m[1] ?? m[2])), true);
    const l = n();
    if (/The reciprocal of a number is/.test(s)) return one(q, div(l[1], l[0]));
    if (/sum of .* and its reciprocal|Add .* to its reciprocal/.test(s)) return one(q, add(l[0], div(I(1), l[0])));
    if (/How much greater is the reciprocal|Subtract .* from its reciprocal/.test(s)) return one(q, sub(div(I(1), l[0]), l[0]));
    return null;
  }
  if (/times a number is 1\. Which number is it|must you multiply .* to get 1/.test(s)) return one(q, div(I(1), n()[0]), true);
  if (/A number times .* is 1\. Multiply this number by/.test(s)) { const l = n(); return one(q, div(l[2], l[0])); }
  // ---- calculations ----
  if ((m = /(?:Which|Find the missing) (?:whole )?(?:number|fraction)(?: is missing\?|:) (.*___.*)$/.exec(s))) return blank(q, m[1]);
  if (/times a fraction is/.test(s)) { const l = n(); return one(q, div(l[1], l[0])); }
  if (/A square has \d+ small parts|equal parts, \S+ is/.test(s)) { const l = n(), e = exprs(s)[0], [a, b] = nums(e); expect(l.some((x) => same(x, mul(a, l[0]))) && l.some((x) => same(x, mul(b, l[0]))), s).toBe(true); return one(q, ev(e)); }
  if (/remainder \d+/.test(s)) { const [b, w, r] = n(); return one(q, add(w, div(r, b))); }
  if (/Which decimal is equal to|as a decimal\.$/.test(s) && !/÷|Divide|remainder/.test(s)) { expect(q.answer).toMatch(/^[\d.]+$/); return one(q, n()[0]); }
  if (/rounded to the nearest hundredth|nearest hundredth\.$|round to hundredths/.test(s)) { const [a, b] = n(); return one(q, C2(div(a, b))); }
  if ((m = /^How much greater is (.+) than (.+)\?$/.exec(s))) return one(q, sub(ev(m[1]), ev(m[2])));
  if ((m = /^Subtract the product (.+) from the quotient (.+)\. What/.exec(s))) return one(q, sub(ev(m[2]), ev(m[1])));
  if (/^Find the sum of/.test(s)) return one(q, add(n()[0], n()[1]));
  if ((m = /^Take (\S+) away from (\S+)\. What is left/.exec(s))) return one(q, sub(V(m[2]), V(m[1])));
  if (/^How many times does (\S+) go into/.test(s)) return one(q, div(n()[1], n()[0]));
  if (/^Find the product of/.test(s)) return one(q, mul(n()[0], n()[1]));
  if (/^Divide .+ by /.test(s)) return one(q, div(n()[0], n()[1]));
  if (/^Multiply \S+(?: \S+)? by /.test(s)) return one(q, mul(n()[0], n()[1]));
  if (/^(?:What is|Multiply|Divide out common factors|Work|Find the (?:value|product)|Work out)/.test(s)) { const e = exprs(s.replace(/ (?:Write|Give) the .*$/, "")); expect(e.length, s).toBe(1); return one(q, ev(e[0])); }
  for (const [r, f] of STORY) if (r.test(s)) { const l = n(); expect(l.length, `${s}: ${l.map(str)}`).toBeGreaterThanOrEqual(f.length); return one(q, f(...l)); }
  return null;
}
