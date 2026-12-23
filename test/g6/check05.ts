// Grade 6 Topic 5 (Understand and Use Ratio and Rate): every question's answer worked out again from its words, its numbers
// and its picture (boxes, ratio table, graph), every mistake checked to be wrong, and every worked line in a correction
// checked (test/math-g6.test.ts). Nothing is taken from the generators: each kind of question has its own reader here,
// which gives a test for an option, and exactly the right answer may pass it. Units are changed by an own table.
import { expect } from "vitest";
import type { Question } from "../../src/math/course";
import type { CountPic } from "../../src/render/art-count";
import { clean, ev, near, worked } from "./check03";

type Ok = (o: string) => boolean;
type M = (string | undefined)[];
const D = "(\\d+(?:\\.\\d+)?)", n = Number;
const val = (o: string) => { const t = o.replace(/\$/g, "").trim(); return /^(?:\d+ )?\d+\/\d+$|^\d+(?:\.\d+)?$/.test(t) ? ev(t) : NaN; };
const eq = (v: number): Ok => { expect(Number.isFinite(v) && v > 0, "a value to look for").toBe(true); return (o) => { const x = val(o); expect(Number.isFinite(x), `a number: ${o}`).toBe(true); return near(x, v); }; };
const whole = (v: number) => { const r = Math.round(v); expect(near(r, v), `${v} is whole`).toBe(true); return r; };
const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a);
/** the numbers of a ratio: "3 to 4", "3:4:5", "3/4", "1/3 to 1/4" */
const ratio = (t: string): number[] => { const s = t.trim().replace(/[.?]$/, ""), p = /:| to /.test(s) ? s.split(/:| to /) : s.split("/"); const v = p.map((x) => ev(x)); expect(v.length > 1 && v.every((x) => x > 0), `a ratio: ${t}`).toBe(true); return v; };
const prop = (a: number[], b: number[]) => a.length === b.length && a.every((x, i) => near(x * b[0], b[i] * a[0]));
const simple = (r: number[]) => r.every(Number.isInteger) && r.reduce(gcd) === 1;
const isR = (r: number[], low = false): Ok => (o) => { const x = ratio(o); return prop(x, r) && (!low || simple(x)); };
/** singular and plural of a noun are the same thing */
const stem = (w: string) => w.trim().toLowerCase().replace(/\bfoot\b/, "feet").replace(/\binch$/, "inches").replace(/ies$/, "y").replace(/(?<=ch|sh|x|ss)es$/, "").replace(/s$/, "");
const same = (a: string, b: string) => { const [x, y] = [stem(a), stem(b)]; return x === y || x.endsWith(` ${y}`) || y.endsWith(` ${x}`); };
/** how many of a thing the text names: "12 angelfish" */
const count = (t: string, w: string): number => { const l = [...t.matchAll(new RegExp(`${D} ((?:[a-z]+ ){0,2}[a-z]+)`, "g"))].filter((m) => m[2].split(" ").some((_, i, a) => same(a.slice(0, i + 1).join(" "), w))); expect(l.length > 0, `a number of ${w} in: ${t}`).toBe(true); return n(l[0][1]); };
const asked = (q: string) => /ratio of ([a-z ]+?) to ([a-z ]+?)(?: now| in simplest form|,|\?|\.| is)/.exec(q)!;
/** the only option with the greatest (or smallest) value */
const top = (q: Question, f: (o: string) => number, up: boolean): Ok => { const all = [q.answer, ...q.wrong.map((w) => w.option)].map((o) => f(clean(o))); expect(all.every(Number.isFinite), q.question).toBe(true); const m = up ? Math.max(...all) : Math.min(...all); expect(all.filter((x) => near(x, m)).length, `one extreme: ${q.question}`).toBe(1); return (o) => near(f(o), m); };
// ---- pictures ----
type Tdia = Extract<CountPic, { kind: "tdia" }>; type Rtab = Extract<CountPic, { kind: "rtab" }>; type Plane = Extract<CountPic, { kind: "plane" }>;
const dia = (p: CountPic | undefined): Tdia => { if (p?.kind !== "tdia") throw new Error("a diagram of boxes"); return p; };
const tab = (p: CountPic | undefined): Rtab => { if (p?.kind !== "rtab") throw new Error("a ratio table"); return p; };
const graph = (p: CountPic | undefined): Plane => { if (p?.kind !== "plane") throw new Error("a graph"); return p; };
const boxesOf = (p: CountPic | undefined, w: string) => { const r = dia(p).rows.filter(([x]) => same(String(x), w)); expect(r.length, `a row for ${w}`).toBe(1); return n(r[0][1]); };
const total = (p: Tdia) => p.rows.reduce((a, r) => a + n(r[1]), 0);
/** the missing number of a table: every full column has the same ratio */
function hole(p: Rtab): { v: number; row: string } {
  const R = p.rows as (number | string)[][], full = R[0].map((_, j) => R.map((r) => r[j])).filter((c) => c.every((x) => x !== "?")) as number[][], bad = R.flatMap((r, i) => r.map((x, j) => (x === "?" ? [i, j] : null)).filter((x) => x)) as number[][];
  expect([bad.length, full.length > 0]).toEqual([1, true]); for (const c of full) expect(prop(c, full[0]), "one ratio in the table").toBe(true);
  const [i, j] = bad[0], k = 1 - i; return { v: (n(R[k][j]) * full[0][i]) / full[0][k], row: String(p.heads[i]) };
}
/** the slope of a line that starts at 0, or NaN when it does not */
const slope = (l: { p: [number, number][] }) => { const s = l.p.filter(([x]) => x > 0).map(([x, y]) => y / x); expect(s.length > 0 && l.p.some(([x]) => x === 0)).toBe(true); return l.p.every(([x, y]) => x > 0 || y === 0) && s.every((x) => near(x, s[0])) ? s[0] : NaN; };
const onGrid = (p: Plane) => { const [sx, sy] = [p.sx ?? 1, p.sy ?? 1]; for (const l of p.lns ?? []) for (const [x, y] of l.p) expect(near(x % sx, 0) && x <= p.x * sx && y <= p.y * sy && x >= 0 && y >= 0, `(${x}, ${y}) on the grid`).toBe(true); return p; };
// ---- units ----
const UN: Record<string, [string, number]> = {
  millimeter: ["l", 1], centimeter: ["l", 10], meter: ["l", 1000], kilometer: ["l", 1000000], gram: ["w", 1], kilogram: ["w", 1000], milliliter: ["v", 1], liter: ["v", 1000],
  inch: ["L", 1], inche: ["L", 1], feet: ["L", 12], foot: ["L", 12], yard: ["L", 36], mile: ["L", 63360], cup: ["V", 1], pint: ["V", 2], "fluid ounce": ["V", 0.125], quart: ["V", 4], gallon: ["V", 16], ounce: ["W", 1], pound: ["W", 16], ton: ["W", 32000],
};
const un = (w: string) => { const u = UN[w.trim().replace(/s$/, "")]; expect(!!u, `a unit: ${w}`).toBe(true); return u; };
const conv = (x: number, a: string, b: string) => { const [k, p] = un(a), [l, q] = un(b); expect(k, `${a} and ${b}`).toBe(l); return (x * p) / q; };
const UW = "(millimeters?|centimeters?|kilometers?|meters?|kilograms?|grams?|milliliters?|liters?|inch(?:es)?|feet|foot|yards?|miles?|cups?|pints?|quarts?|gallons?|fluid ounces?|ounces?|pounds?|tons?)";
const A1 = "((?:\\d+ )?\\d+\\/\\d+|\\d+(?:\\.\\d+)?)", amount = (t: string): [number, string] => { const m = new RegExp(`^${A1} ${UW}$`).exec(t); expect(m, `an amount: ${t}`).not.toBeNull(); return [ev(m![1]), m![2]]; };
/** a proportion with x: is it true for this x? */
const holds = (o: string, x: number) => { const [a, b, c, d] = o.replace(/ = /, "/").split("/").map((t) => (t === "x" ? x : n(t))); expect([a, b, c, d].every((v) => v > 0), o).toBe(true); return near(a * d, b * c); };
const solveX = (a: string, b: string, c: string, d: string) => { const v = [a, b, c, d].map((t) => (/x|_/.test(t) ? NaN : n(t))), i = v.findIndex((x) => !Number.isFinite(x)); return i === 0 ? (v[1] * v[2]) / v[3] : i === 1 ? (v[0] * v[3]) / v[2] : i === 2 ? (v[0] * v[3]) / v[1] : (v[1] * v[2]) / v[0]; };
const hm = (o: string) => { const m = /^(\d+) h(?: (\d+) min)?$/.exec(o); expect(m, o).not.toBeNull(); return n(m![1]) * 60 + n(m![2] ?? 0); };
const clock = (o: string) => { const m = /^(\d+):(\d\d) ([ap])\.m\.$/.exec(o); expect(m, o).not.toBeNull(); return ((n(m![1]) % 12) + (m![3] === "p" ? 12 : 0)) * 60 + n(m![2]); };
/** three people in the order of a value */
const order = (l: [string, number][]): Ok => { expect(new Set(l.map((x) => x[1])).size).toBe(3); const s = [...l].sort((a, b) => a[1] - b[1]).map((x) => x[0]).join(", "); return (o) => o === s; };
const names3 = (q: string, r: RegExp, f: (a: number, b: number) => number): [string, number][] => { const l = [...q.matchAll(r)].map((m): [string, number] => [m[1], f(n(m[2]), n(m[3]))]); expect(l.length, q).toBe(3); return l; };
/** first pair of amounts with their things, then the question about one of them */
const pairAsk = (q: string) => { const m = /How many ([a-z]+)\b/.exec(q)!, i = m.index, a = q.slice(0, i), s = q.slice(i), k = new RegExp(`${D} ([a-z]+)`).exec(s)!; return (count(a, m[1]) * n(k[1])) / count(a, k[2]); };

const X = (s: string) => new RegExp(s.replace(/#/g, D).replace(/@/g, UW));
type Rule = [RegExp, (m: M, q: Question, t: string) => Ok];
const two = (f: (a: number, b: number, c: number, d: number, e: number) => number) => (m: M): Ok => eq(f(n(m[1]), n(m[2]), n(m[3]), n(m[4]), n(m[5])));
const RULES: Rule[] = [
  // 5.1.1
  [/^(?:Of|An|A) .*(?:has|holds) \d+ \w+, \d+ \w+, and \d+ \w+\. .*ratio of/, (_, _q, t) => { const m = asked(t); return isR([count(t, m[1]), count(t, m[2])]); }],
  [/says the same as the ratio (\d+ to \d+|\d+[:/]\d+)|^The ratio (\d+ to \d+|\d+[:/]\d+) can be written/, (m) => isR(ratio((m[1] ?? m[2])!))],
  [/ (?:owns|has|holds|sells|plants|orders|shows|keeps|grows) ([a-z ]+) and ([a-z ]+) in the ratio (\d+ to \d+|\d+:\d+)\. (?:What does this mean|Which one is true)/, (m) => { const [a, b] = ratio(m[3]!), f = (w: string) => (same(w, m[1]!) ? a : same(w, m[2]!) ? b : a + b); const T = a + b; return (o) => { const e = /^(\d+) of every (\d+) [a-z]+ are (.+)$/.exec(o); if (e) return near(n(e[1]) / n(e[2]), f(e[3]) / T); const k = /^(\d+) (.+?) (?:for every|of every|for each|to) (\d+) (.+)$/.exec(o); expect(k, o).not.toBeNull(); return near(n(k![1]) * f(k![4]), n(k![3]) * f(k![2])); }; }],
  [X("# [a-z]+\\. (?:There are # ([a-z ]+), and all the others are ([a-z ]+)|# of them are ([a-z ]+), and the others are ([a-z ]+))\\. .*ratio of"), (m, _q, t) => { const T = n(m[1]), a = n(m[2] ?? m[5]), x = m[3] ?? m[6], k = asked(t); return isR(same(k[1], x!) ? [a, T - a] : [T - a, a], true); }],
  [X("# ([a-z ]+?)(?: and|\\. There are) # (fewer|more) ([a-z ]+?)(?: than [a-z ]+)?\\. .*ratio of"), (m, _q, t) => { const a = n(m[1]), b = m[4] === "more" ? a + n(m[3]) : a - n(m[3]), k = asked(t); return isR(same(k[1], m[2]!) ? [a, b] : [b, a], true); }],
  [X("^A team has # wins and # losses\\. Then it wins # more games and loses # more"), (m) => isR([n(m[1]) + n(m[3]), n(m[2]) + n(m[4])], true)],
  [X("has # cars and # vans\\. Then # cars leave and # vans arrive"), (m) => isR([n(m[1]) - n(m[3]), n(m[2]) + n(m[4])], true)],
  [/the ratio of ([a-z ]+) to ([a-z ]+) is (\d+ to \d+|\d+:\d+), and there are no others\. .*raction of (?:them|all) are ([a-z ]+)\?/, (m) => { const [a, b] = ratio(m[3]!); return eq((same(m[4]!, m[1]!) ? a : b) / (a + b)); }],
  [/^(\d+)\/(\d+) of the ([a-z ]+?) are ([a-z ]+)\. The others are ([a-z ]+)\. (?:Write|What is) the ratio of ([a-z ]+) to/, (m) => { const a = n(m[1]), b = n(m[2]) - a; return isR(same(m[6]!, m[4]!) ? [a, b] : [b, a]); }],
  // 5.1.2
  [/^(?:There are|The diagram shows) (\d+) ([a-z]+)\. (?:How many ([a-z]+) are there|Find the number of ([a-z]+))/, (m, q) => { const p = dia(q.pic), v = p.vals!, i = p.rows.findIndex(([w]) => same(String(w), m[2]!)); expect([v[i], v[1 - i]]).toEqual([n(m[1]), "?"]); return eq((n(m[1]) / boxesOf(p, m[2]!)) * boxesOf(p, (m[3] ?? m[4])!)); }],
  [/^There are (\d+) [a-z]+ in all\. (?:How many are in one box|What is one box worth)/, (m, q) => { const p = dia(q.pic); expect(p.all).toBe(n(m[1])); return eq(n(m[1]) / total(p)); }],
  [/^There are (\d+) more ([a-z]+) than ([a-z]+)\. How many in all/, (m, q) => { const p = dia(q.pic), a = boxesOf(p, m[2]!), b = boxesOf(p, m[3]!); return eq((n(m[1]) / (a - b)) * (a + b)); }],
  [/^([A-Z][a-z]+) and ([a-z]+) differ by (\d+)\. How many are there in all/, (m, q) => { const p = dia(q.pic); return eq((n(m[3]) / Math.abs(boxesOf(p, m[1]!) - boxesOf(p, m[2]!))) * total(p)); }],
  [/from ([a-z ]+), ([a-z ]+), and ([a-z ]+) in the ratio ([\d:]+)\. How many [a-z]+ of ([a-z ]+?) (?:are in|do you need for) (\d+)/, (m) => { const r = ratio(m[4]!), i = [m[1], m[2], m[3]].findIndex((w) => same(w!, m[5]!)); return eq((n(m[6]) / (r[0] + r[1] + r[2])) * r[i]); }],
  [/^(\w+), (\w+), and (\w+) share .* in the ratio ([\d:]+)\. (\w+) and (\w+) get (\d+) .* together\. How many .*(?:for|does) (\w+)/, (m) => { const r = ratio(m[4]!), k = [m[1], m[2], m[3]], v = (w?: string) => r[k.indexOf(w)]; return eq((n(m[7]) / (v(m[5]) + v(m[6]))) * v(m[8])); }],
  [/^(\w+) and (\w+) share a prize in the ratio (\d+):(\d+)\. (\w+) gets \$(\d+) more/, (m) => { const a = n(m[3]), b = n(m[4]); expect(m[5]).toBe(a > b ? m[1] : m[2]); return eq((n(m[6]) / Math.abs(a - b)) * (a + b)); }],
  [/^(\w+) and (\w+) have [a-z ]+ in the ratio (\d+):(\d+)\. (\w+) gives (\d+) .* to \w+, and now both have the same number\. How many .*?did (\w+) have/, (m) => { const a = n(m[3]), b = n(m[4]); expect(m[5]).toBe(m[1]); return eq(((2 * n(m[6])) / (a - b)) * (m[7] === m[1] ? a : b)); }],
  // 5.1.3
  [/^Which table (?:fits|shows)/, (_, q, t) => { const r = /(?:ratio|as) (\d+ to \d+|\d+:\d+)/.exec(t)!, w = /(?:shows| of) ([a-z]+) to ([a-z]+)(?: as|\?)/.exec(t)!; const v = ratio(r[1]); return (o) => { const p = tab(q.optionPics![o]); expect([same(String(p.heads[0]), w[1]), same(String(p.heads[1]), w[2])]).toEqual([true, true]); return (p.rows[0] as number[]).every((x, j) => prop([x, n(p.rows[1][j])], v)); }; }],
  [/^(\d+) of (\d+) [a-z]+ are ([a-z]+), the rest ([a-z]+)\. Which fits/, (m, q) => (o) => prop([boxesOf(q.optionPics![o], m[3]!), boxesOf(q.optionPics![o], m[4]!)], [n(m[1]), n(m[2]) - n(m[1])])],
  [/^([A-Z]\w+) \w+ to all \w+ is (\d+ to \d+|\d+:\d+)\. Which diagram/, (m, q) => { const [a, b] = ratio(m[2]!); return (o) => { const p = dia(q.optionPics![o]); expect(p.rows.length).toBe(2); return prop([boxesOf(p, m[1]!), total(p)], [a, b]); }; }],
  [/(?:There are|fits) (\d+) ([a-z]+) and (\d+) ([a-z]+)(?:\. Which diagram fits)?\?/, (m, q) => (o) => prop([boxesOf(q.optionPics![o], m[2]!), boxesOf(q.optionPics![o], m[4]!)], [n(m[1]), n(m[3])])],
  [/^(?:What is the ratio of|Look at the boxes\. What is) ([a-z]+) to ([a-z]+) in simplest form/, (m, q) => isR([boxesOf(q.pic, m[1]!), boxesOf(q.pic, m[2]!)], true)],
  [/[Ww]hich diagram/, (_, q, t) => { const w = /(?:^|, |shows )([A-Za-z]+) to ([a-z]+)/.exec(t)!, v = ratio(/(\d+ to \d+|\d+:\d+)/.exec(t)![1]); return (o) => prop([boxesOf(q.optionPics![o], w[1]), boxesOf(q.optionPics![o], w[2])], v); }],
  // 5.2.1 and 5.2.2
  [/^In which pair|^Which two ratios/, () => (o) => { const [a, b] = o.split(" and "); return prop(ratio(a), ratio(b)); }],
  [/^Which ratio does not belong|^Three of these ratios are equivalent/, (_, q) => { const l = [q.answer, ...q.wrong.map((w) => w.option)].map((o) => ratio(clean(o))); return (o) => l.filter((x) => prop(x, ratio(o))).length === 1; }],
  [/^Which ratio is equivalent to (\S+(?: to \S+)?), if its two numbers add up to (\d+)/, (m) => { const r = ratio(m[1]!), k = n(m[2]) / (r[0] + r[1]); return (o) => { const x = ratio(o); return near(x[0], r[0] * k) && near(x[1], r[1] * k); }; }],
  [/^Two numbers are in the ratio (\S+(?: to \S+)?), and their sum is (\d+)/, (m) => { const r = ratio(m[1]!), k = n(m[2]) / (r[0] + r[1]); return (o) => { const x = ratio(o); return near(x[0], r[0] * k) && near(x[1], r[1] * k); }; }],
  [/(?:equivalent to|in the ratio) (\d+ to \d+|\d+:\d+)(?:, if its first number is|\. The first is) (\d+) (?:more|greater) than/, (m) => { const r = ratio(m[1]!), k = n(m[2]) / (r[0] - r[1]); return (o) => { const x = ratio(o); return near(x[0], r[0] * k) && near(x[1], r[1] * k); }; }],
  [/equivalent to (\d+ to \d+|\d+:\d+)(?: and has (\d+) as its (first|second) number|\. Its (first|second) number is (\d+))/, (m) => { const r = ratio(m[1]!), i = (m[3] ?? m[4]) === "first" ? 0 : 1, k = n(m[2] ?? m[5]); return (o) => { const x = ratio(o); return x[i] === k && prop(x, r); }; }],
  [/([\d_.]+):([\d_.]+) = ([\d_.]+):([\d_.]+)/, (m) => eq(solveX(m[1]!, m[2]!, m[3]!, m[4]!))],
  [/^(?:Write the ratio|What is) (\S+ to \S+|\S+:\S+) (?:with whole numbers |in whole numbers, )?in simplest form/, (m) => isR(ratio(m[1]!), true)],
  [/^(\d+ to \d+|\d+:\d+) is equivalent to one/, (m) => isR(ratio(m[1]!))],
  [/^Which ratio (?:of whole numbers )?(?:is equivalent to|has the same value as) (\S+ to \S+|\S+:\S+)\?/, (m) => isR(ratio(m[1]!))],
  [/in the ratio (\d+\/\d+ to \d+\/\d+)\. Which whole numbers/, (m) => isR(ratio(m[1]!))],
  [/^Which three numbers are in the same ratio as (\S+)\?|^Which ratio is equivalent to (\d+:\d+:\d+)/, (m) => isR(ratio((m[1] ?? m[2])!))],
  // 5.2.3
  [/^(?:The last column has|Which number belongs to)/, (_, q, t) => { const p = tab(q.pic), T = n(/(\d+)/.exec(t)![1]), w = /"(\w+)"|How many are (\w+)\?/.exec(t)!, R = p.rows as (number | string)[][], i = p.heads.findIndex((x) => same(String(x), w[1] ?? w[2])), l = R[0].length - 1; expect([String(p.heads[2]), R[2][l]]).toEqual(["All", T]); return eq((n(R[i][0]) * T) / (n(R[0][0]) + n(R[1][0]))); }],
  [/^One number in the row|^One column does not fit/, (_, q, t) => { const p = tab(q.pic), w = /"(\w+)"/.exec(t)![1], R = p.rows as number[][], c = R[0].map((x, j) => [x, R[1][j]]), odd = c.filter((x) => c.filter((y) => prop(x, y)).length === 1), g = c.find((x) => c.filter((y) => prop(x, y)).length === 3)!; expect([odd.length, String(p.heads[1])]).toEqual([1, w]); return eq((odd[0][0] * g[1]) / g[0]); }],
  [/a column with (\d+) above (\d+)\. Another column has a difference of (\d+) .* its (upper|lower) number/, (m) => { const a = n(m[1]), b = n(m[2]), k = n(m[3]) / Math.abs(a - b); return eq(k * (m[4] === "upper" ? a : b)); }],
  [/a column with (\d+) above (\d+)\. In another column, the lower number is (\d+) (greater|less|smaller) than the upper one\. What is its (upper|lower) number/, (m) => { const a = n(m[1]), b = n(m[2]), k = (m[4] === "greater" ? 1 : -1) * (n(m[3]) / (b - a)); return eq(k * (m[5] === "upper" ? a : b)); }],
  [/^(?:The table is graphed|This ratio is graphed)/, (_, q, t) => { const p = tab(q.pic), R = p.rows as number[][]; expect(same(/, (\w+) across/.exec(t)![1], String(p.heads[0]))).toBe(true); for (let j = 1; j < R[0].length; j++) expect(prop([R[0][j], R[1][j]], [R[0][0], R[1][0]])).toBe(true); return (o) => { const m = /^\((\d+), (\d+)\)$/.exec(o)!; return prop([n(m[1]), n(m[2])], [R[0][0], R[1][0]]); }; }],
  [/Which number is missing|What is (?:the )?missing|^Find the missing number for|Which number completes the table|^Which number of \w+ is missing|missing in the table|^(?:The table changes units|The columns are equal ratios|Find the missing number of [a-z]+\.)/, (_, q, t) => {
    const p = tab(q.pic), h = hole(p), R = p.rows as (number | string)[][], w = /row "(\w+)"|number of (\w+)|How many (\w+) are|the missing (\w+)\./.exec(t); if (w) expect(same((w[1] ?? w[2] ?? w[3] ?? w[4])!, h.row), t).toBe(true);
    const f = /^Find the missing number for (\d+) (\w+)\./.exec(t); if (f) { const j = R[1].indexOf("?"); expect([R[0][j], same(String(p.heads[0]), f[2])]).toEqual([n(f[1]), true]); }
    const u = p.heads.map((x) => UN[String(x).toLowerCase().replace(/s$/, "")]); if (u[0]) { const j = R[0].findIndex((x, i) => x !== "?" && R[1][i] !== "?"); expect(near(conv(n(R[0][j]), String(p.heads[0]).toLowerCase(), String(p.heads[1]).toLowerCase()), n(R[1][j])), "the units of the table").toBe(true); }
    const g = /^(\d+) (\w+) (?:cost|earn|hold|are enough for|make|fill) \$?(\d+)/.exec(t); if (g) expect(R[0].some((x, j) => x !== "?" && R[1][j] !== "?" && prop([n(x), n(R[1][j])], [n(g[1]), n(g[3])])), "the table fits the words").toBe(true);
    return eq(h.v);
  }],
  // 5.2.4
  [/(\d+) ([a-z ]+?) for every (\d+) ([a-z ]+?)\. (?:How many of (\d+) [a-z]+ are ([a-z ]+)|There are (\d+) [a-z]+ in all\. How many of them are ([a-z ]+))\?/, (m) => { const a = n(m[1]), b = n(m[3]), T = n(m[5] ?? m[7]), w = (m[6] ?? m[8])!; return eq((T * (same(w, m[2]!) ? a : b)) / (a + b)); }],
  [/(\d+) (\w+) of (\w+) (?:with|and) (\d+) \w+ of (\w+)\. Which mix is the same/, (m) => (o) => { const k = /^(\d+) (\w+), (\d+) (\w+)$/.exec(o)!, g = (w: string) => (k[2] === w ? n(k[1]) : (expect(k[4]).toBe(w), n(k[3]))); return prop([g(m[3]!), g(m[5]!)], [n(m[1]), n(m[4])]); }],
  [/^Every ([a-z ]+) has (\d+) (\w+) and (\d+) (\w+)\. There are (\d+) (\w+) and (\d+) (\w+)\./, (m) => { expect([m[3], m[5]]).toEqual([m[7], m[9]]); return eq(Math.min(Math.floor(n(m[6]) / n(m[2])), Math.floor(n(m[8]) / n(m[4])))); }],
  [/(\d+) (\w+) and (\d+) (\w+)\. (\d+) more (\w+) (?:arrive|come|are added|join|are planted)\. How many (?:more )?(\w+) must/, (m) => { expect([m[6], m[7]]).toEqual([m[2], m[4]]); return eq((n(m[5]) * n(m[3])) / n(m[1])); }],
  [X("^A necklace has # gold beads and # silver beads\\. .* and # silver beads\\. How many gold"), two((a, b, c) => (a * c) / b)],
  // 5.3.1
  [/ratio of wins to losses (?:decides|and)|Which team/, (_, q, t) => { const f = (o: string) => { const m = /: (\d+) wins, (\d+) losses$/.exec(o)!; return n(m[1]) / n(m[2]); }; expect(/greatest|first|smallest|last/.test(t), t).toBe(true); return top(q, f, /greatest|first/.test(t)); }],
  [/^Mix A has (\d+) \w+ of \w+ for (\d+) \w+ of \w+\. Mix B has (\d+) for (\d+)\. .*for (\d+) /, (m) => { const T = n(m[5]), a = whole((n(m[1]) * T) / n(m[2])), b = whole((n(m[3]) * T) / n(m[4])); return (o) => o === `A needs ${a}, B needs ${b}`; }],
  [/hits (\d+) of (\d+) free throws, and \w+ hits (\d+) of (\d+)\..*throw[s]? (\d+) times/, two((a, b, c, d, T) => Math.abs(a / b - c / d) * T)],
  [/goals in \d+ games\..*(?:smallest|greatest)/, (_, _q, t) => order(names3(t, /(\w+): (\d+) goals in (\d+) games/g, (a, b) => a / b))],
  [/^Mix A has (\d+) (\w+) of \w+ for (\d+) \w+ of \w+\. Mix B has (\d+) \w+ of \w+ for (\d+)/, (m) => eq((n(m[4]) / n(m[5])) * n(m[3]) - n(m[1]))],
  [/^Mix A has (\d+) \w+ of \w+ for (\d+) .* mix B has (\d+) for (\d+)\. \w+ says: "Mix (A|B) is (?:more )?(\w+)/, (m) => { const a = n(m[1]) / n(m[2]), b = n(m[3]) / n(m[4]); expect(m[5]).toBe("B"); expect(n(m[3]) > n(m[1])).toBe(true); return (o) => (near(a, b) ? o === "No, both are the same" : b > a ? o === "Yes, but the reason is wrong" : /^No, mix A is/.test(o)); }],
  // 5.4.1
  [/^(\d+) (\w+) .*?\$?(\d+)(?: \w+)?\. Which graph/, (m, q) => (o) => { const p = onGrid(graph(q.optionPics![o])); expect(same(p.xl!, m[2]!)).toBe(true); return near(slope(p.lns![0]), n(m[3]) / n(m[1])); }],
  [/^On this line, what is (\w+) to (\w+)|^What is the ratio of (\w+) to (\w+), in simplest/, (m, q) => { const p = onGrid(graph(q.pic)), s = slope(p.lns![0]), k = p.lns![0].p.find(([x]) => x > 0)!; expect(Number.isFinite(s)).toBe(true); const [x, y] = [(m[1] ?? m[3])!, (m[2] ?? m[4])!]; return isR(same(x, p.xl!) ? [k[0], k[1]] : (expect(same(x, p.yl!) && same(y, p.xl!)).toBe(true), [k[1], k[0]]), true); }],
  [/^The line goes on\. (?:How many (\w+) belong to (\d+) (\w+)|Find the (\w+) for (\d+) (\w+))/, (m, q) => { const p = onGrid(graph(q.pic)), s = slope(p.lns![0]), w = (m[1] ?? m[4])!, v = n(m[2] ?? m[5]), k = (m[3] ?? m[6])!; if (same(w, p.yl!)) { expect(same(k, p.xl!)).toBe(true); return eq(v * s); } expect([same(w, p.xl!), same(k, p.yl!)]).toEqual([true, true]); return eq(v / s); }],
  [/^How many more (\w+) does B have than A at (\d+) (\w+)|^By how many (\w+) is B above A at (\d+) (\w+)/, (m, q) => { const p = onGrid(graph(q.pic)), [a, b] = ["A", "B"].map((x) => slope(p.lns!.find((l) => l.n === x)!)); expect([same((m[1] ?? m[4])!, p.yl!), same((m[3] ?? m[6])!, p.xl!)]).toEqual([true, true]); return eq((b - a) * n(m[2] ?? m[5])); }],
  // 5.5.1
  [X("(?:needs|in) # hours(?: for # \\w+)?\\. (?:What is its unit rate|How many \\w+ is that per hour)"), (_, _q, t) => { const h = n(X("# hours").exec(t)![1]), d = n(X(`# (?:kilometers|miles)`).exec(t)![1]); return eq(d / h); }],
  [X("# \\w+(?: of water)? in # (second|minute)s\\. (?:What is the unit rate\\? )?How many \\w+ is that per \\3\\?"), (m) => eq(n(m[1]) / n(m[2]))],
  [/^(.*)\. Which (?:one is a unit rate of this|unit rate is right)/, (m) => (o) => { const k = X("^# (\\w+) per (\\w+)$").exec(o)!; expect(k, o).not.toBeNull(); return near(n(k[1]), count(m[1]!, k[2]) / count(m[1]!, k[3])); }],
  [X("# (\\w+) in # minutes\\. How many seconds (?:is that per|does it need for 1)"), (m) => eq((n(m[3]) * 60) / n(m[1]))],
  [X("# (\\w+) in # minutes\\. .*per hour"), (m) => eq((n(m[1]) * 60) / n(m[3]))],
  [X("# (\\w+(?: of water)?) in # seconds\\. .*per minute"), (m) => eq((n(m[1]) * 60) / n(m[3]))],
  // 5.5.2
  [X("earned \\$# in # hours .* costs \\$#\\."), two((a, h, c) => (c - a) / (a / h))],
  [X("is # @ tall\\. It burns down # @ in # minutes\\. .*after # minutes"), (m) => { expect(m[2]).toBe(m[4]!.replace(/^inch$/, "inches").replace(/^foot$/, "feet").replace(/r$/, "rs")); return eq(n(m[1]) - (n(m[3]) * n(m[6])) / n(m[5])); }],
  [X("A \\w+ # \\w+ in # minutes, and \\w+ B \\w+ # in # minutes\\. (?:Both work together\\. How many minutes do they need for # |How many minutes do they need for # .* at the same time)"), (m) => eq(n(m[5] ?? m[6]) / (n(m[1]) / n(m[2]) + n(m[3]) / n(m[4])))],
  [X("A \\w+ # \\w+ in # minutes, and \\w+ B \\w+ # in # minutes\\. A starts # minutes before B"), two((a, s, b, t, d) => (d * (a / s)) / (b / t - a / s))],
  // 5.6.1
  [/^(?:Who |Compare the unit rates\. Who )/, (_, q, t) => { const f = (o: string) => { const m = X(": # \\w+ in # \\w+$").exec(o)!; return n(m[1]) / n(m[2]); }; expect(/fastest|slowest|highest|lowest/.test(t), t).toBe(true); return top(q, f, /fastest|highest/.test(t)); }],
  [X("A \\w+ # (\\w+) in # (\\w+)s, and \\w+ B \\w+ # \\w+ in # \\w+\\. (?:How many .* more does (\\w) do|By how many .* is (\\w) ahead of)"), (m) => { const a = n(m[1]) / n(m[3]), b = n(m[5]) / n(m[6]); return eq((m[7] ?? m[8]) === "A" ? a - b : b - a); }],
  [/from the slowest to the fastest|Who is slowest, who is next/, (_, _q, t) => order(names3(t, /(\w+) \w+ (\d+) \w+ in (\d+) hours/g, (a, b) => a / b))],
  [X("A \\w+ # \\w+ in # (\\w+), and \\w+ B \\w+ # in # \\w+\\. (?:By how many \\w+ is A ahead after #|How many \\w+ more does A do in #)"), (m) => eq((n(m[1]) / n(m[2]) - n(m[4]) / n(m[5])) * n(m[6] ?? m[7]))],
  [X("A \\w+ # \\w+ in # minutes, and \\w+ B \\w+ # in # minutes\\. (?:Both start together, and each does|Each has to do) # \\w+\\. How many minutes (?:later does (\\w) finish|earlier is (\\w) done)"), (m) => { const w = n(m[5]), a = (w * n(m[2])) / n(m[1]), b = (w * n(m[4])) / n(m[3]), late = m[6] ?? (m[7] === "A" ? "B" : "A"); return eq(late === "A" ? a - b : b - a); }],
  [X("^Job A pays \\$# per hour\\. Job B pays \\$# once and \\$# per hour\\. (?:You work # hours|Which one pays more for # hours)"), (m) => { const h = n(m[4] ?? m[5]), a = n(m[1]) * h, b = n(m[2]) + n(m[3]) * h; return (o) => o === `Job ${a > b ? "A" : "B"}, by $${Math.abs(a - b)}`; }],
  [X("^Job A pays \\$# per hour\\. Job B pays \\$# once and \\$# per hour\\. .*(?:the same|equal)"), two((a, b, c) => b / (a - c))],
  // 5.6.2
  [X("^(?:A pack of )?# (?!@)[a-z ]+ costs? \\$#\\. What is the (?:unit price|price of 1)"), (m) => eq(n(m[3] ?? m[2]) / n(m[1]))],
  [X("^# @ of \\w+ cost \\$#\\. (?:What is the price per (\\w+)|Find the unit price for 1 (\\w+))"), (m) => { expect(same(m[2]!, (m[4] ?? m[5])!)).toBe(true); return eq(n(m[3]) / n(m[1])); }],
  [/is the best buy|lowest unit price/, (_, q) => top(q, (o) => { const m = X("^# for \\$#$").exec(o)!; return n(m[2]) / n(m[1]); }, false)],
  [X("^Store A sells # @ of \\w+ for \\$#\\. Store B sells # @ for \\$#\\. How much (cheaper|more) .* store (A|B)"), (m) => { const a = n(m[3]) / n(m[1]), b = n(m[6]) / n(m[4]), d = m[8] === "A" ? a - b : b - a; return eq(m[7] === "more" ? d : -d); }],
  [X("^A school needs # [a-z ]+\\. Packs of # cost \\$#, and packs of # cost \\$#\\."), two((T, a, p, b, r) => Math.abs((whole(T / a) * p) - whole(T / b) * r))],
  [X("^# @ of [a-z ]+ cost \\$#\\. (?:\\w+ pays \\$# for the same kind|How many \\w+ do you get for \\$#)"), (m) => eq((n(m[4] ?? m[5]) * n(m[1])) / n(m[3]))],
  // 5.7.1
  [/(\d+) [a-z]+\. The ratio of ([a-z ]+) to ([a-z ]+) is (\d+ to \d+|\d+:\d+)\. (?:How many ([a-z ]+) are there|Find the number of ([a-z ]+))/, (m) => { const [a, b] = ratio(m[4]!); return eq((n(m[1]) * (same((m[5] ?? m[6])!, m[2]!) ? a : b)) / (a + b)); }],
  [X("# (\\w+) in # hours\\. (?:At this rate, how many|How many) \\w+ (?:does it \\w+|is that) in # hours"), (m) => eq((n(m[1]) / n(m[3])) * n(m[4]))],
  [X("^# people visit .* adults to children is (\\d+ to \\d+|\\d+:\\d+)\\. Adults pay \\$#, and children pay \\$#"), (m) => { const [a, b] = ratio(m[2]!), k = whole(n(m[1]) / (a + b)); return eq(k * (a * n(m[3]) + b * n(m[4]))); }],
  [/^The ratio of (\w+) to (\w+) is (\d+):(\d+)\. The ratio of (\w+) to (\w+) is (\d+):(\d+)\..*ratio of (\w+) to (\w+)/, (m) => { expect([m[2], m[9], m[10]]).toEqual([m[5], m[1], m[6]]); return isR([n(m[3]) * n(m[7]), n(m[4]) * n(m[8])], true); }],
  [/has ([a-z ]+) and ([a-z ]+) in the ratio (\d+):(\d+)\. (\d+) more ([a-z ]+) are added, and now the ratio is (\d+):(\d+)\. (?:How many|Find the number of) ([a-z ]+?)(?: are there|\.)/, (m) => { const a = n(m[3]), b = n(m[4]), c = n(m[7]), d = n(m[8]); expect([m[6], m[9]]).toEqual([m[1], m[2]]); return eq(n(m[5]) / (c / d - a / b)); }],
  [X("^# (\\w+) make # (\\w+) in # hours\\. .*(?:do|can) # \\w+ make in # hours"), (m) => eq((n(m[3]) / n(m[1]) / n(m[5])) * n(m[6]) * n(m[7]))],
  // 5.7.2
  [X("^How far does a \\w+ go in # hours at # "), two((h, v) => h * v)], [X("goes # \\w+ per hour\\. How many \\w+ does it go in # hours"), two((v, h) => h * v)],
  [X("^A \\w+ (?:goes # \\w+ in # hours\\. How many \\w+ per hour|needs # hours for # \\w+\\. What is its speed)"), (m) => eq(m[1] ? n(m[1]) / n(m[2]) : n(m[4]) / n(m[3]))],
  [X("^(?:A \\w+ goes # \\w+ per hour\\. How long does it need for # |How long does a \\w+ take for # \\w+ at # )"), (m) => { const h = m[1] ? n(m[2]) / n(m[1]) : n(m[3]) / n(m[4]); return (o) => near(hm(o), h * 60); }],
  [X("goes # \\w+ per hour\\. How many \\w+ does it go in # minutes"), two((v, t) => (v * t) / 60)], [X("^How many \\w+ are # minutes at # "), two((t, v) => (v * t) / 60)],
  [X("drives # \\w+ to the sea at # \\w+ per hour and goes back the same way at # .*average speed"), two((d, a, b) => (2 * d) / (d / a + d / b))],
  [X("are # \\w+ apart and drive toward each other\\. One goes # \\w+ per hour, the other #\\."), two((d, a, b) => d / (a + b))],
  [X("leaves at (\\d+:\\d\\d [ap]\\.m\\.) and goes # \\w+ at # \\w+ per hour\\. On the way it stops for # minutes"), (m) => (o) => near(clock(o), clock(m[1]!) + (n(m[2]) * 60) / n(m[3]) + n(m[4]))],
  // 5.8 and 5.9, changing units
  [X("^How many @ are (.+?) and # @ together\\?|^Add (.+?) and # @\\. How many @ is that"), (m) => { const to = (m[1] ?? m[8])!, [a, u] = amount((m[2] ?? m[5])!); return eq(conv(a, u, to) + conv(n(m[3] ?? m[6]), (m[4] ?? m[7])!, to)); }],
  [new RegExp(`^How many ${UW} are ${A1} ${UW}\\?`), (m) => eq(conv(ev(m[2]!), m[3]!, m[1]!))],
  [new RegExp(`^Change ${A1} ${UW} into ${UW}\\. How many`), (m) => eq(conv(ev(m[1]!), m[2]!, m[3]!))],
  [/^(?:Change them into the same unit\. Which amount is|Which of these is) the (greatest|largest|smallest|least)/, (m, q) => top(q, (o) => { const [x, u] = amount(o); return x * un(u)[1]; }, !/smallest|least/.test(m[1]!))],
  [X("(?:uses|moves|sprays) # @ per minute\\. .*\\b@(?: is that)? per hour"), (m) => eq(conv(n(m[1]) * 60, m[2]!, m[3]!))],
  [X("(?:moves|flies|goes|grinds) # @ per second\\. .*\\b@(?: is that)? per minute"), (m) => eq(conv(n(m[1]) * 60, m[2]!, m[3]!))],
  [X("costs \\$# per @\\. (?:How much is that for|What is the price of) # @"), (m) => eq(n(m[1]) * conv(n(m[3]), m[4]!, m[2]!))],
  [X("^# @ of [a-z ]+ costs? \\$#\\. (?:How much is that per|What is the price (?:of 1|per)) @"), (m) => eq((n(m[3]) * conv(1, m[4]!, m[2]!)) / n(m[1]))],
  [X("^Which (?:proportion|equation of two ratios) tells how many @ are # @\\? \\((\\w+) over (\\w+)\\)"), (m) => { const x = conv(n(m[2]), m[3]!, m[1]!), k = conv(1, m[5]!, m[4]!); return (o) => holds(o, x) && near(ev(o.split(" = ")[0].replace(/x/, "0")), k); }],
  [X("^(?:Solve the proportion to change # @ into @\\.|This proportion finds the @ in # @\\. What is x\\?) (\\S+)/(\\S+) = (\\S+)/(\\S+)"), (m) => { const [a, u, to] = m[1] ? [n(m[1]), m[2]!, m[3]!] : [n(m[5]), m[6]!, m[4]!], x = conv(a, u, to); expect(near(solveX(m[7]!, m[8]!, m[9]!, m[10]!), x), "the proportion fits").toBe(true); return eq(x); }],
  [X("^# @ are # @\\. (?:Use this ratio: how many|Which number of) @ (?:are|goes with) # @"), (m) => { expect(near(conv(n(m[1]), m[2]!, m[4]!), n(m[3]))).toBe(true); return eq(conv(n(m[6]), m[7]!, m[5]!)); }],
  [X("wants to change # @ into x @ and writes (\\S+)/(\\S+) = (\\S+)/(\\S+) \\((\\w+) over (\\w+)\\)"), (m) => { expect([m[2], m[3]]).toEqual([m[8], m[9]]); const k = conv(1, m[9]!, m[8]!), N = n(m[1]), up1 = n(m[4]) === k && m[5] === "1", up2 = n(m[6]) === N && m[7] === "x"; expect(up1 || up2).toBe(true); return (o) => o === (!up1 ? `${k} must be above 1` : !up2 ? `${N} must be above x` : "Nothing is wrong"); }],
  [X("^# @ of [a-z ]+ cost \\$#\\. (?:What do|Use a proportion: how much are) # @"), (m) => eq((conv(n(m[4]), m[5]!, m[2]!) / n(m[1])) * n(m[3]))],
  [X("uses # @ of \\w+ for each of # \\w+\\. How many @"), (m) => eq(conv(n(m[1]) * n(m[3]), m[2]!, m[4]!))],
  [X("is # @ long\\. \\w+ cuts off # pieces of # @ each\\. How many @"), (m) => eq(conv(n(m[1]), m[2]!, m[6]!) - conv(n(m[3]) * n(m[4]), m[5]!, m[6]!))],
  [X("holds # @ of water\\..* of # @"), (m) => eq(whole(conv(n(m[1]), m[2]!, m[4]!) / n(m[3])))],
  [X("costs \\$# per @\\. (?:What do # @ cost|\\w+ buys # @\\. How much is that)"), (m) => eq(n(m[1]) * conv(n(m[3] ?? m[5]), (m[4] ?? m[6])!, m[2]!))],
  [X("leaks # @ every # hours\\. How many @ .*in # days"), (m) => eq(conv((n(m[1]) * 24 * n(m[5])) / n(m[3]), m[2]!, m[4]!))],
  [X("^A box can hold # @\\. # \\w+ of # @ each are already in it"), (m) => eq(Math.floor(conv(n(m[1]), m[2]!, m[5]!) / n(m[4]) + 1e-9) - n(m[3]))],
  [X("^(?:Which amount is the same as # @\\?|# @ is the same as which amount)"), (m) => { const a = n(m[1] ?? m[3]) * un((m[2] ?? m[4])!)[1]; return (o) => { const [x, u] = amount(o); return un(u)[0] === un((m[2] ?? m[4])!)[0] && near(x * un(u)[1], a); }; }],
  [X("^(?:Which unit is missing\\?|Which unit makes this true\\?) # @ = # ___"), (m) => (o) => near(conv(n(m[1]), m[2]!, o), n(m[3]))],
  [X("^(?:Which amount is between # @ and # @|Which one is more than # @, but less than # @)\\?"), (m) => { const v = m.slice(1).filter((x) => x), a = n(v[0]) * un(v[1]!)[1], b = n(v[2]) * un(v[3]!)[1]; return (o) => { const [x, u] = amount(o), y = x * un(u)[1]; return y > a && y < b; }; }],
  [X("^# @ of [a-z ]+ are put into (?:bowls|bags|jars|glasses) of # @ each"), (m) => { const T = conv(n(m[1]), m[2]!, m[4]!), k = Math.floor(T / n(m[3]) + 1e-9), l = T - k * n(m[3]); return (o) => { const p = X("^# \\w+, # (\\w+) left$").exec(o)!; expect(p, o).not.toBeNull(); return n(p[1]) === k && near(n(p[2]), l) && same(p[3], m[4]!); }; }],
  [/proportion\. (\S+)\/(\S+) = (\S+)\/(\S+) \((\w+) over (\w+)\)|^Which number completes the proportion\? (\S+)\/(\S+) = (\S+)\/(\S+) \((\w+) over (\w+)\)/, (m) => { const v = (m[1] ? m.slice(1, 7) : m.slice(7, 13)) as string[]; expect(near(n(v[0]) / n(v[1]), conv(1, v[5], v[4])), "the units fit").toBe(true); return eq(solveX(v[0], v[1], v[2], v[3])); }],
  [/^Which ratio (?:of|shows equal amounts,) (\w+) to (\w+)(?: is right)?\?/, (m) => (o) => { const [a, b] = ratio(o); return near(conv(b, m[2]!, m[1]!), a); }],
  [X("^A [a-z ]+ (?:is|holds|weighs) # @(?: \\w+)?\\. (?:You want to know x, the number of @|Which proportion finds this in @)"), (m) => { const x = conv(n(m[1]), m[2]!, (m[3] ?? m[4])!); return (o) => holds(o, x); }],
  [X("^On a (?:map|plan), 1 (\\w+) stands for # @\\. .* # @ (?:apart|long)"), (m) => eq(conv(n(m[4]), m[5]!, m[3]!) / n(m[2]))],
  [X("^# \\w+ of plant food go into # @ of water\\. .*?# @"), (m) => eq((conv(n(m[4]), m[5]!, m[3]!) / n(m[2])) * n(m[1]))],
  [X("^A bag has # @ of \\w+\\. A cook takes out # @ # times\\. How many"), (m) => eq(conv(n(m[1]), m[2]!, m[4]!) - n(m[3]) * n(m[5]))],
  [X("^Each of # \\w+ gets # @ of \\w+\\. How many @"), (m) => eq(conv(n(m[1]) * n(m[2]), m[3]!, m[4]!))],
  [X("^One lap of a track is # @\\. \\w+ wants to run # @\\."), (m) => eq(conv(n(m[3]), m[4]!, m[2]!) / n(m[1]))],
  [X("costs \\$# per @\\. (?:What do|\\w+ needs) # pieces of # @"), (m) => eq(n(m[1]) * conv(n(m[3]) * n(m[4]), m[5]!, m[2]!))],
  [X("is # @ tall and grows # @ per week\\. How many @ tall .* # weeks"), (m) => eq(conv(n(m[1]), m[2]!, m[5]!) + conv(n(m[3]) * n(m[6]), m[4]!, m[5]!))],
  [X("uses # @ of fuel per @\\. A @ costs \\$#\\. .* # @"), (m) => { expect(same(m[3]!, m[7]!)).toBe(true); return eq(conv(n(m[1]) * n(m[6]), m[2]!, m[4]!) * n(m[5])); }],
  // stories with two amounts that grow together (5.2.4 and 5.5.2)
  [/\d.*\. (?:At (?:this|the same) rate, h|H)ow many [a-z]+ .*\d/, (_, _q, t) => eq(pairAsk(t.replace("how many", "How many").replace(/(\d+) equal /, "$1 ").replace("of these ", "")))],
];
/** 5.10.1: the question says how the two systems compare, and only that number is used */
const BOTH: [RegExp, (r: number, m: M, q: Question, u1: string, u2: string) => Ok][] = [
  [X("^(?:About h|H)ow many @ are # @\\?|^Change # @: (?:about )?how many @"), (r, m, _q, u1) => { const a = n(m[2] ?? m[4]), from = (m[3] ?? m[5])!; expect(same(from, (m[1] ?? m[6])!)).toBe(false); return eq(same(from, u1) ? a * r : a / r); }],
  [/^Which (?:of these is|amount is) the (greatest|largest|smallest|least)/, (r, m, q, u1, u2) => top(q, (o) => { const [x, u] = amount(o); if (same(u, u1)) return x * r; expect(same(u, u2)).toBe(true); return x; }, !/smallest|least/.test(m[1]!))],
  [X("goes # miles per hour\\. The speed limit is # kilometers per hour"), (r, m) => eq(n(m[1]) * r - n(m[2]))],
  [X("weighs # kilograms\\. An airline allows # pounds"), (r, m) => eq(n(m[1]) * r - n(m[2]))],
  [X("is # meters high\\. A tunnel is # feet high"), (r, m) => eq(n(m[2]) - n(m[1]) * r)],
  [X("costs \\$# per @\\. .*per @"), (r, m, _q, u1, u2) => { const up = same(m[2]!, u2); expect([same(m[2]!, up ? u2 : u1), same(m[3]!, up ? u1 : u2)]).toEqual([true, true]); return eq(up ? n(m[1]) * r : n(m[1]) / r); }],
  [X("is # feet # inch(?:es)? (?:high|long)"), (r, m) => eq((n(m[1]) * 12 + n(m[2])) * r)],
  [X("goes # kilometers in # hours\\. .*miles per hour"), (r, m) => eq(n(m[1]) / r / n(m[2]))],
];

export function checkT5(q: Question, id: string): boolean | null {
  const t = clean(q.question); let ok: Ok | undefined;
  if (id.startsWith("g6-5.10.")) { const h = X("^1 @ is (?:about )?# @\\. (.*)$").exec(t); if (!h) return null; for (const [r, f] of BOTH) { const m = r.exec(h[4]); if (m) { ok = f(n(h[2]), m, q, h[1], h[3]); break; } } }
  else for (const [r, f] of RULES) { const m = r.exec(t); if (m) { ok = f(m, q, t); break; } }
  if (!ok) return null;
  if (q.optionPics) for (const [k, p] of Object.entries(q.optionPics)) if (p.kind === "tdia") for (const [w, b] of p.rows) expect(clean(k).toLowerCase(), "an option names its picture").toContain(`${String(w).toLowerCase()} ${b}`);
  const key = (o: string) => (q.optionPics ? o : clean(o));
  expect(ok(key(q.answer)), `${q.question} => ${q.answer}`).toBe(true);
  for (const w of q.wrong) expect(ok(key(w.option)), `a second right answer: ${q.question} => ${w.option}`).toBe(false);
  // the worked lines: equal ratios first ("12:18 = 2:3"), then the sums
  for (const s of [q.right, ...q.wrong.map((w) => w.text)]) {
    let c = clean(s); for (const m of c.matchAll(/(\d+(?::\d+)+) = (\d+(?::\d+)+)/g)) expect(prop(ratio(m[1]), ratio(m[2])), s).toBe(true);
    c = c.replace(/\d+(?:\.\d+)?(?::\d+(?:\.\d+)?)+/g, "|").replace(/(\S+)\/x|x\/(\S+)/g, "|"); worked(c);
  }
  return true;
}
