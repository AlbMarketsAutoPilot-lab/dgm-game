// Grade 5 Topic 8 (Apply Understanding of Multiplication to Multiply Fractions): every question's answer worked out again
// from its words, its expressions, its blanks and its pictures (number lines, strips, arrays, area models), every mistake
// checked to be wrong, and every answer "in simplest form" checked to be so (test/math-g5.test.ts). Pictures are measured
// here on their own, not with the generators' helpers.
import { expect } from "vitest";
import type { Question } from "../../src/math/course";
import { val } from "./check01";

export const V = (o: string) => { const v = val(o); expect(v, `a number: ${o}`).not.toBeNull(); return v!; };
export const opts = (q: Question) => q.wrong.map((w) => w.option);
export const close = (a: number, b: number) => Math.abs(a - b) < 1e-9;
const hcf = (a: number, b: number): number => (b ? hcf(b, a % b) : a);
const N1 = "(?:\\d+ \\d+\\/\\d+|\\d+\\/\\d+|\\d+)", NUM = new RegExp(N1, "g");
export const nums = (s: string) => [...s.matchAll(NUM)].map((m) => V(m[0]));
/** an expression of whole numbers, fractions, mixed numbers, ×, +, − and parentheses */
const ev = (e: string): number => {
  const s = e.replace(/(\d),(?=\d)/g, "$1").replace(NUM, (x) => `(${x.replace(" ", "+")})`).replace(/−/g, "-").replace(/×/g, "*").trim();
  expect(/^[\d\s+\-*/()]+$/.test(s), `expression ${e}`).toBe(true);
  return Function(`return (${s});`)() as number;
};
const T1 = `(?:\\(${N1} [+−] ${N1}\\)|${N1})`, EXPR = new RegExp(`${T1}(?: [×+−] ${T1})+`);
const expr = (s: string) => { const m = EXPR.exec(s); expect(m, s).not.toBeNull(); return m![0]; };
const T2 = `(?:___\\/\\d+|\\d+\\/___|___|${T1})`, SIDE = `${T2}(?: [×+−] ${T2})*`, EQ = new RegExp(`${SIDE} = ${SIDE}`, "g");
export function simple(o: string) { const m = /^(?:(\d+) )?(\d+)\/(\d+)$/.exec(o); if (m) { expect(hcf(Number(m[2]), Number(m[3])), `not in simplest form: ${o}`).toBe(1); if (m[1]) expect(Number(m[2]), o).toBeLessThan(Number(m[3])); } }
const SF = /(?:Give|Write) the answer in simplest form/;
export function one(q: Question, v: number): true {
  expect(v, q.question).toBeGreaterThan(0);
  expect(close(V(q.answer), v), `${q.question}: ${q.answer} is not ${v}`).toBe(true);
  for (const o of opts(q)) { if (o !== "0" || !close(v, Math.round(v))) expect(V(o), `${q.question}: ${o}`).toBeGreaterThan(0); expect(close(V(o), v), `${q.question}: the mistake ${o} is right too`).toBe(false); }
  if (/simplest form/.test(q.question)) simple(q.answer);
  if (SF.test(q.question)) for (const o of [q.answer, ...opts(q)]) { simple(o); const m = /^(\d+)\/(\d+)$/.exec(o); if (m) expect(Number(m[1]), o).toBeLessThan(Number(m[2])); }
  return true;
}
export function pred(q: Question, f: (o: string) => boolean): true {
  expect(f(q.answer), `${q.question}: the answer ${q.answer}`).toBe(true);
  for (const o of opts(q)) expect(f(o), `${q.question}: the mistake ${o}`).toBe(false);
  return true;
}
/** "a × b" with these two factors, in this order */
const two = (q: Question, a: number, b: number) => pred(q, (o) => { const l = o.split(" × ").map(V); expect(l.length, o).toBe(2); return close(l[0], a) && close(l[1], b); });
const eqOf = (s: string) => { const l = [...s.matchAll(EQ)].map((m) => m[0]).filter((x) => x.includes("___")); expect(l.length, s).toBeLessThan(2); return l[0] ?? null; };
const holds = (eq: string, o: string) => { const [l, r] = eq.replace("___", o).split(" = "); return close(ev(l), ev(r)); };
/** the blank of an equation: only the answer makes both sides equal */
const blank = (q: Question, eq: string) => { one(q, V(q.answer)); return pred(q, (o) => holds(eq, o)); };
/** the sides of the equation without a blank must be what the picture shows */
const shows = (q: Question, eq: string, v: number) => { const l = eq.split(" = ").filter((x) => !x.includes("___")); expect(l.length, eq).toBe(1); expect(close(ev(l[0]), v), `${q.question}: the picture shows ${v}`).toBe(true); };

/** stories and tasks in words: words only one of them has, and what to do with its numbers in the order of the text */
const STORY: [RegExp, string][] = [
  // 8.2.2
  [/hours is \S+ of a day|of a day in hours/, "a*24"], [/months is \S+ of a year|of a year in months/, "a*12"], [/seconds is \S+ of a minute|of a minute in seconds/, "a*60"], [/minutes is \S+ of an hour|of an hour in minutes/, "a*60"],
  [/^How much greater is \S+ of/, "a*b-c*d"], [/^\d+ is \S+ of a number/, "a/b"], [/of a number is \d+\. What is the number/, "b/a"], [/library has \d+ new books|theater has|walk to school/, "a*(1-b-c)"],
  [/Then find \S+ of the result|What is the last number/, "a*b*c"], [/difference of the two numbers/, "a*b-c*d"], [/^Which number is \S+ of|^Find \S+ of [\d/]+\.(?! Then)/, "a*b"], [/^What is \S+ of [\d/ ]+\?/, "a*b"],
  // 8.3.3
  [/One bag of rice weighs|One bottle holds|One lap around/, "a*b"], [/has saved|already has \S+ of the money/, "@save"], [/on each of \d+ days and/, "a*b+c"], [/That is \d+ pages/, "b/a-b"], [/^\d+ pages are/, "a/b-a"],
  [/ swims \d+ times/, "a*b-c*d"], [/A rope is|A roll of cloth/, "a*(1-b)-c"], [/for a small pan/, "a*b+c"], [/ of honey each/, "a*b-c*d"],
  // 8.4.1
  [/A sheet of paper is folded|cuts a square into/, "1/(a*b)"], [/gets \S+ of a piece that is/, "a*b"], [/eats \S+ of the piece that is left/, "a*b"], [/How many of the \d+ small parts are in the product/, "@num"],
  // 8.5.2
  [/of a wall is painted|A trail is|for vegetables|liter of juice\. \S+ drinks|gallon of juice\. \S+ drinks|quart of juice\. \S+ drinks|of flour\. \S+ uses|team's games/, "a*b"], [/eats \S+ of that\. .* is left|This piece|of this piece is eaten/, "a*(1-b)"],
  [/play an instrument|are dogs/, "a*(1-b)"], [/of a farm is fields|are novels\. /, "a*b*c"], [/A school has .* play soccer|come with a school/, "a*b*c"],
  // 8.5.3
  [/times a fraction is/, "b/a"], [/^Which fraction of \S+ is/, "b/a"],
  // 8.6
  [/^Tiles are/, "c*d/(a*b)"], [/^How many squares with sides/, "b*c/(a*a)"], [/How many tiles of/, "a*b/(c*d)"], [/covered with squares/, "a*b/(c*c)"],
  [/^A poster|^A banner|garden path|^A field is/, "a*b"], [/^A square table|^A square park/, "a*a"], [/of it is a lake|of the red part/, "a*b*c"], [/Field B|blue mat/, "a*b-c*d"], [/square window|cuts out a square/, "a*b-c*c"],
  [/^The perimeter of a square is|^All four sides of a square/, "a*a/16"], [/^Two rectangles stand|^A shelf is/, "a*(b+c)"], [/and its area is .* around the rectangle/, "2*(a+b/a)"], [/What is its perimeter, in units/, "2*(b+a/b)"],
  // 8.8.2
  [/times as wide as at the start|gives the same result/, "a*b"],
  // 8.9.1
  [/A pump moves|hikes .* each hour|A carpet is|^A garden is/, "a*b"], [/dog weigh\?|long is the red ribbon/, "a*b"], [/feeds the horses|every Monday/, "(a+b)*c"], [/A tank holds|A roll of wire/, "a-b*c"], [/^A path by|^A puppy weighs/, "a*b-a"],
  // 8.9.2
  [/ for one pan of .* and makes/, "a*b"], [/makes only .* of the recipe|times the recipe for a party/, "a*b"], [/^One jug of punch|^For one pot/, "(a+b)*c"], [/^A kitchen has|^\S+ has .* and makes .* in each/, "a-b*c"],
  [/ are needed for \d+ people/, "a*c/b"], [/^A recipe for \d+ people/, "b*c/a"], [/^One batch of/, "a*b"], [/The full recipe has|^For a school fair/, "a*b"],
];
const work = (f: string, n: number[], s: string) => { const used = new Set(f.match(/[a-d]/g)); expect(n.length, `${s}: ${f}`).toBe(used.size); return Function("a", "b", "c", "d", `return ${f.replace(/-/g, " - ")};`)(...n) as number; };

type Line = { n: number; to: number; from?: number; hops?: number; step?: number; dot?: number };
function line(q: Question): true | null {
  const s = q.question, p = q.pic as unknown as Line, h = p.hops ?? 0, st = (p.step ?? 1) / p.n, end = h * st, dot = (p.dot ?? 0) / p.n, n = nums(s.replace(/from 0|at 0/g, "")), eq = eqOf(s);
  expect((p.from ?? 0) === 0 && end <= p.to && dot <= p.to && (h > 0) !== (dot > 0), s).toBe(true);
  const is = (...l: [number, number][]) => l.forEach(([a, b]) => expect(close(a, b), `${s}: ${a}, ${b}`).toBe(true));
  if (dot) {
    if (eq) { shows(q, eq, dot); return blank(q, eq); }
    if (/is at ___ ×|^How many times|^How many hops of/.test(s)) { expect(n.length).toBe(1); return one(q, dot / n[0]); }
    if (/^The line goes from 0 to .* Which fraction of/.test(s)) { is([n[0], p.to], [n[1], p.to]); return one(q, dot / p.to); }
    return null;
  }
  if (eq) { shows(q, eq, end); expect(ev(eq.split(" = ")[0].split(" × ")[0].replace("___", q.answer)), s).toBe(h); return blank(q, eq); }
  if (/of the way|like these|go from 0 to \d+\. How long is one|equal hops/.test(s)) {   // hops that are parts of the way to "to"
    const all = p.to / st; expect(n.some((x) => close(x, p.to)), s).toBe(true); expect(n.some((x) => close(x, all) || close(x, 1 / all) || close(x, h / all)), s).toBe(true);
    if (/Which multiplication/.test(s)) return two(q, h / all, p.to);
    if (/How far is it|is left to/.test(s)) return one(q, p.to - end);
    if (/How long is one hop|the length of one hop/.test(s)) return one(q, st);
    if (/What is \S+ × |Where do they end/.test(s)) { is([ev(expr(s)), end]); return one(q, end); }
    return null;
  }
  if (/Which multiplication/.test(s)) return two(q, h, st);
  if (/^You see|You see the first/.test(s)) { const more = Math.max(...n.slice(-1)); expect(n.some((x) => close(x, st)) && n.includes(h) && more > h, s).toBe(true); return one(q, more * st); }
  if (/How many more/.test(s)) { is([n[0], h], [n[1], st], [n[n.length - 1], p.to]); return one(q, (p.to - end) / st); }
  if (/How long is each hop/.test(s)) { is([n[0], h], [n[1], end]); return one(q, st); }
  if (/do they reach|does the last hop end|hops from 0 end|What is \d+ ×|to find \d+ ×/.test(s)) { expect(n.some((x) => close(x, st)) && (n.includes(h) || n.length === 1), s).toBe(true); if (/×/.test(s)) is([ev(expr(s)), end]); return one(q, end); }
  return null;
}
type Bar = { n: number; k: number; k2?: number; k3?: number };
function strips(q: Question): true | null {
  const s = q.question, bs = (q.pic as { bars: Bar[] }).bars, S = (f: (b: Bar) => number) => bs.reduce((t, b) => t + f(b) / b.n, 0), blue = S((b) => b.k), orange = S((b) => b.k2 ?? 0), white = S((b) => b.n - b.k - (b.k2 ?? 0) - (b.k3 ?? 0)), b0 = bs[0], eq = eqOf(s);
  if (/one group\. What is wrong|one strip for each group/.test(s)) {
    const [g, f] = expr(s).split(" × ").map(V), k = Math.round(f * b0.n), d = bs.length - g, e = b0.k - k; expect(close(k / b0.n, f) && bs.every((b) => b.k === b0.k) && (d === 0) !== (e === 0), s).toBe(true);
    const W: Record<string, boolean> = { "Each group has 1 part too many": e === 1, "Each group has 1 part too few": e === -1, "One group is missing": d === -1, "There is one group too many": d === 1 };
    return pred(q, (o) => { expect(o in W, o).toBe(true); return W[o]; });
  }
  if (eq) {
    expect(bs.every((b) => b.k === b0.k && b.n === b0.n), s).toBe(true); expect(Number(/(\d+) × /.exec(eq)![1]), s).toBe(bs.length);
    const w = /white/.test(s); shows(q, eq, w ? white : blue); if (/ × ___ = /.test(eq)) one(q, w ? white / bs.length : blue / bs.length); return blank(q, eq);
  }
  if (/practice together/.test(s)) { expect(close(nums(s)[0], 1 / b0.n), s).toBe(true); return one(q, blue + orange); }
  if (/has this product|the number that is blue/.test(s)) return pred(q, (o) => close(ev(o), blue));
  if (/Which multiplication/.test(s)) { const g = [b0.k, b0.k2, b0.k3].filter((x) => x); expect(bs.length === 1 && g.every((x) => x === g[0]), s).toBe(true); return two(q, g.length, b0.k / b0.n); }
  if (/blue in all|do the blue parts make/.test(s)) { expect(close(nums(s).pop()!, 1 / b0.n), s).toBe(true); return one(q, blue); }
  return null;
}
function counters(q: Question): true | null {
  const s = q.question, { rows, cols, on } = q.pic as unknown as { rows: number; cols: number; on: number }, all = rows * cols, blue = on * cols, n = nums(s);
  const has = (...l: number[]) => l.forEach((v, i) => expect(close(v, n[i]), `${s}: ${v}, not ${n[i]}`).toBe(true));
  if (/whole array have|are there in all/.test(s)) { expect(on).toBe(rows); expect(n.length).toBe(1); return one(q, blue / n[0]); }
  if (/^The array has \d+ counters/.test(s)) { has(all, rows, on / rows, on / rows, all); return one(q, blue); }
  if (/^Use the array of/.test(s)) { has(all, on / rows, all); return one(q, blue); }
  if (/starts with \S+ of them/.test(s)) { expect(close(n[1], 1 / rows) && on === 0, s).toBe(true); return one(q, all * n[1]); }
  if (/first find/.test(s)) { expect(close(n[2], 1 / rows) && n[1] === all && n[3] === all && on === 0, s).toBe(true); return one(q, all * n[2]); }
  if (/Which multiplication/.test(s)) return two(q, on / rows, all);
  if (/white/.test(s)) { expect(n).toEqual(/^There are/.test(s) ? [all, all] : [all]); return one(q, (rows - on) / rows); }
  if (/^The blue counters are .* How many more/.test(s)) { has(on / rows, all, n[2], all); return one(q, n[2] * all - blue); }
  if (/^The array shows .* How many more/.test(s)) { has(on / rows, all, n[2], all); return one(q, n[2] * all - blue); }
  return null;
}
type Grid = { a: number; n: number; b: number; m: number; mode?: string; top?: number; left?: number };
function area(q: Question): true | null {
  const s = q.question, p = q.pic as unknown as Grid, w = p.a / p.n, h = p.b / p.m, mix = p.mode === "mix", eq = eqOf(s), n = nums(s);
  const wi = Math.floor(p.a / p.n), hi = Math.floor(p.b / p.m), white = Math.ceil(w) * Math.ceil(h) - w * h;
  if (/green|yellow|only blue/.test(s) && !/green or|in green/.test(s)) expect(mix || p.mode === "parts", s).toBe(true);
  if (/\d × \d/.test(s) && !eq) { const [a, b] = expr(s).split(" × ").map(V); expect(p.m === 1 ? close(a, p.b) && close(b, w) : close(a, w) && close(b, h), `${s}: the picture's sides`).toBe(true); }
  if (p.mode === "bare") {
    expect(p.top === 1 && (p.left === 2) === /missing|question mark/.test(s), s).toBe(true);
    if (p.left === 2) { expect(close(n[0], w * h), s).toBe(true); return one(q, h); }
    return one(q, w * h);
  }
  if (eq) {
    if (/^The full boxes make|^First take/.test(s)) { expect(ev(/= (\d+) \+/.exec(eq)![1])).toBe(p.b * wi); expect(p.m, s).toBe(1); shows(q, eq, p.b * w); return blank(q, eq); }
    const [l] = eq.split(" = "); if (/___\/\d+$/.test(eq)) { expect(Number(/___\/(\d+)$/.exec(eq)![1]), s).toBe(p.n * p.m); const [a, b] = l.split(" × ").map(V); expect(close(a, w) && close(b, h), s).toBe(true); return one(q, p.a * p.b); }
    expect(close(V(l.split(" × ")[0]), w), s).toBe(true); shows(q, eq, w * h); return one(q, h);
  }
  if (/only blue|is blue, but not green/.test(s)) return one(q, w * (1 - h));
  if (/only yellow|is yellow, but not green/.test(s)) return one(q, h * (1 - w));
  if (p.mode === "parts" && /How much is the|Which number is the/.test(s)) return one(q, /green part/.test(s) ? (w - wi) * (h - hi) : /orange part/.test(s) ? (w - wi) * hi : /yellow part/.test(s) ? wi * (h - hi) : NaN);
  if (/which multiplication/i.test(s)) return p.m === 1 ? two(q, p.b, w) : two(q, w, h);
  if (/white|How much more must be blue/.test(s)) return one(q, white);
  if (/small rectangle/.test(s)) return one(q, 1 / (p.n * p.m));
  if (/How wide is|is the width of/.test(s)) return one(q, w);
  if (/green part|to find|What is \S+(?: \S+)? × |What is the product|square units|How many square|are 1 unit long/.test(s)) return one(q, w * h);
  return null;
}
/** what a child did: the answer each kind of mistake gives */
function did(q: Question): true {
  const m = new RegExp(`(?:works out|says that) (${N1}) × (${N1}) (?:and gets|is) (${N1})\\. `).exec(q.question); expect(m, q.question).not.toBeNull();
  const A = V(m![1]), B = V(m![2]), got = V(m![3]), fr = (t: string) => t.split("/").map(Number), mixed = A > 1 && B > 1 && !/^\d+$/.test(m![1]), whole = /^\d+$/.test(m![1]), S: Record<string, number> = { "Worked it out right": A * B };
  if (mixed) Object.assign(S, { "Left out both fractions": Math.floor(A) * Math.floor(B), "Left out two of the four parts": Math.floor(A) * Math.floor(B) + (A % 1) * (B % 1), "Added the two numbers": A + B });
  else if (whole) { const [a, b] = fr(m![2]); Object.assign(S, { "Multiplied the denominator too": a / b, "Added the numerator": (A + a) / b, "Multiplied only the denominator": a / (A * b) }); }
  else { const [a, b] = fr(m![1]), [c, d] = fr(m![2]); Object.assign(S, { "Added the numerators": (a + c) / (b * d), "Added the denominators": (a * c) / (b + d), "Turned the second one around": (a * d) / (b * c) }); }
  return pred(q, (o) => { expect(o in S, `a mistake this test does not know: ${o}`).toBe(true); return close(S[o], got); });
}
/** "More than 65, as 3/4 < 1", "Between 4/5 and 4 1/6" ... said about the number x */
function said(o: string, x: number): boolean {
  let m = new RegExp(`^(More than|Less than|Equal to) (${N1})(?:, as (${N1}) ([<>=]) 1)?$`).exec(o);
  if (m) { const y = V(m[2]), r = m[1] === "More than" ? x > y + 1e-9 : m[1] === "Less than" ? x < y - 1e-9 : close(x, y); if (!m[3]) return r; const f = V(m[3]); return r && (m[4] === "<" ? f < 1 : m[4] === ">" ? f > 1 : f === 1); }
  m = new RegExp(`^Between (${N1}) and (${N1})$`).exec(o); expect(m, o).not.toBeNull(); return x > V(m![1]) && x < V(m![2]);
}
const near = (x: number) => { const r = Math.round(x); expect(Math.abs(x - r), `${x} is in doubt`).toBeLessThan(0.3); return r; };

export function checkT8(q: Question): boolean | null {
  const s = q.question, kind = q.pic?.kind; let m: RegExpExecArray | null;
  if (/simplest form: /.test(s) || /, in simplest form\. /.test(s)) { const eq = eqOf(s); if (eq) for (const x of eq.split(" = ")) if (new RegExp(`^${N1}$`).test(x)) simple(x); }
  if (kind === "fline") return line(q);
  if (kind === "fbar") return strips(q);
  if (kind === "farr") return counters(q);
  if (kind === "fgrid") return area(q);
  if (kind) return null;
  if (/did Ana|did \S+ do\?|did \S+ get this answer/.test(s)) return did(q);
  // ---- groups in words, and strips to choose from ----
  if ((m = /(\d+) × (\d+\/\d+)/.exec(s)) && /Which strip|hops/.test(s)) {
    const [g, f] = [Number(m[1]), V(m[2])];
    for (const o of [q.answer, ...opts(q)]) {
      const p = (q.optionPics as unknown as Record<string, { bars: Bar[] }> | undefined)?.[o]; expect(!!p, s).toBe(/Which strip/.test(s));
      if (p) { const b = p.bars[0], c = [b.k, b.k2, b.k3].filter((x) => x) as number[], [a, y] = o.split(" groups of ").map(V); expect(p.bars.length === 1 && c.length === a && c.every((x) => close(x / b.n, y)), `the strip of ${o}`).toBe(true); }
    }
    return pred(q, (o) => { const x = /^(\d+) (?:groups|hops) of (\d+\/\d+)$/.exec(o); expect(x, o).not.toBeNull(); return Number(x![1]) === g && close(V(x![2]), f); });
  }
  // ---- multiples ----
  if (/^Count by|^One multiple of|^These are multiples/.test(s)) {
    const st = nums(s)[0], l = /: (.*)\. (?:Which|What)/.exec(s)![1].split(", "), i = l.indexOf("___"); expect(i, s).toBeGreaterThan(0);
    l.forEach((x, j) => { if (j !== i) { simple(x); expect(close(V(x), V(l[0]) + j * st), s).toBe(true); } }); expect(close((V(l[0]) / st) % 1, 0) || close((V(l[0]) / st) % 1, 1), s).toBe(true);
    return one(q, V(l[0]) + i * st);
  }
  if (/never say|multiples of \S+\. Which one is not/.test(s)) { const st = nums(s)[0]; return pred(q, (o) => !close(V(o) / st, Math.round(V(o) / st))); }
  if ((m = new RegExp(`^What is the (\\d+)\\w+ multiple of (${N1})\\?`).exec(s))) return one(q, Number(m[1]) * V(m[2]));
  if (/^The first multiple of/.test(s)) { const [a, b, c] = nums(s); expect(a).toBe(b); return one(q, a * c); }
  if ((m = new RegExp(`^(?:(\\d+) times the same (?:unit )?fraction|The (\\d+)\\w+ multiple of a (?:unit )?fraction|You count by the same fraction from 0\\. The (\\d+)\\w+ number) is (${N1})\\. (.*)$`).exec(s))) {
    const f = V(m[4]) / Number(m[1] ?? m[2] ?? m[3]), k = /What is the (\d+)\w+ (?:multiple|number)/.exec(m[5]); if (k) return one(q, f * Number(k[1])); expect(/What is the fraction\?|Which unit fraction/.test(m[5]), s).toBe(true); if (/unit/.test(s)) expect(q.answer.startsWith("1/"), s).toBe(true); return one(q, f);
  }
  // ---- estimates ----
  if (/^Between which|^Without the exact answer|below and above each factor|on a number line\. Between/.test(s)) {
    const e = expr(s), x = ev(e), [a, b] = e.split(" × ").map(V), w = q.answer.split(" and ").map(V);
    if (/whole numbers is|which two whole numbers/.test(s)) expect(w).toEqual([Math.floor(x), Math.floor(x) + 1]); else expect(w).toEqual([Math.floor(a) * Math.floor(b), Math.ceil(a) * Math.ceil(b)]);
    return pred(q, (o) => { const [l, r] = o.split(" and ").map(V); return x > l && x < r; });
  }
  if (/The estimate is|What do you know about the estimate/.test(s)) {
    const l = [...s.matchAll(new RegExp(`(${N1}) × (${N1})`, "g"))].map((x) => x[0]), whole = ev(l.find((x) => !x.includes("/"))!), exact = ev(l.find((x) => x.includes("/"))!); expect(l.length).toBe(2);
    return pred(q, (o) => (/^Greater/.test(o) ? whole > exact : /^Less/.test(o) ? whole < exact : /^Equal/.test(o) ? close(whole, exact) : close(whole, exact / 2)));
  }
  if (/can be the exact/.test(s)) { const [a, b] = nums(s), x = a * b, e = near(a) * near(b); for (const o of opts(q)) expect(Math.abs(V(o) - e), `${s}: ${o} is near the estimate too`).toBeGreaterThan(2 * Math.abs(x - e)); return one(q, x); }
  if (/^Estimate \d+\/\d+ ×|with the whole number that is closest/.test(s)) { const [f, x] = expr(s).split(" × "), d = Number(f.split("/")[1]), t = d * Math.round(V(x) / d); expect(Math.abs(V(x) - t), s).toBeLessThan(d / 2 - 0.01); return one(q, V(f) * t); }
  if (/nearest whole number/.test(s)) { const n = nums(s); expect(n.length, s).toBe(2); return one(q, near(n[0]) * near(n[1])); }
  // ---- comparing with one factor ----
  if (/^What is true about|^How big is|One factor is greater than 1|What do you know about/.test(s)) { const x = ev(expr(s)); return pred(q, (o) => said(o, x)); }
  if ((m = /the product is always (greater|less) than (\d+)\./.exec(s))) { const n = Number(m[2]), up = m[1] === "greater"; return pred(q, (o) => { expect(o.endsWith(` × ${n}`), o).toBe(true); return up ? ev(o) <= n : ev(o) >= n; }); }
  if (/Which order goes|^Put the products in order/.test(s)) {
    const v: Record<string, number> = {}; for (const x of s.matchAll(new RegExp(`\\b([ABC]) (?:is|=) (${N1}(?: × ${N1})?)`, "g"))) v[x[1]] = ev(x[2]); if (/times as/.test(s)) { expect(v.A).toBeUndefined(); v.A = 1; }
    expect(Object.keys(v).length, s).toBe(3); expect(new Set(Object.values(v)).size, s).toBe(3); return pred(q, (o) => { const l = o.split(", ").map((k) => v[k]); return l[0] < l[1] && l[1] < l[2]; });
  }
  if ((m = /^A fraction times (\d+) is between (\d+) and (\d+)\./.exec(s))) { const [a, l, h] = m.slice(1).map(Number); return pred(q, (o) => V(o) * a > l + 1e-9 && V(o) * a < h - 1e-9); }
  if ((m = /^___ × (\d+) is greater than (\d+) and less than (\d+)\./.exec(s))) { const [a, l, h] = m.slice(1).map(Number); return pred(q, (o) => V(o) * a > l + 1e-9 && V(o) * a < h - 1e-9); }
  if ((m = new RegExp(`^___ × (${N1}) is (greater|less) than (${N1})\\.`).exec(s))) { const [a, b, up] = [V(m[1]), V(m[3]), m[2] === "greater"]; return pred(q, (o) => (up ? V(o) * a > b + 1e-9 : V(o) * a < b - 1e-9)); }
  if ((m = new RegExp(`^Which factor makes (${N1}) (greater|smaller)\\? ___ × (${N1})$`).exec(s))) { const up = m[2] === "greater"; expect(m[1]).toBe(m[3]); return pred(q, (o) => (up ? V(o) > 1 : V(o) < 1)); }
  if (/^Which fraction times (\d+) is \1 again/.test(s)) return pred(q, (o) => V(o) === 1);
  if ((m = new RegExp(`product(?: is|s is)? (greater|more|less) than (${N1})[?.]`).exec(s))) { const v = V(m[2]), up = m[1] !== "less"; return pred(q, (o) => (up ? ev(o) > v + 1e-9 : ev(o) < v - 1e-9)); }
  if ((m = /the (greatest|least|biggest|smallest)\?/.exec(s))) { const v = [q.answer, ...opts(q)].map(ev), t = /greatest|biggest/.test(m[1]) ? Math.max(...v) : Math.min(...v); return pred(q, (o) => close(ev(o), t)); }
  if (/the same product as|Which product is equal to/.test(s)) { const x = ev(expr(s)); return pred(q, (o) => close(ev(o), x)); }
  if (/Three of these sentences are wrong|Which multiplication sentence is true/.test(s)) return pred(q, (o) => holds(o, ""));
  if ((m = /(?:the product is|have the product) (\d+(?: \d+\/\d+|\/\d+)?)[.?]/.exec(s)) && /Which two/.test(s)) { const v = V(m[1]); return pred(q, (o) => { const [a, b, x] = o.split(" and ").map(V); expect(x).toBeUndefined(); return close(a * b, v); }); }
  if ((m = /^The sides are in units\. Which rectangle has an area of (\S+) square/.exec(s)) || (m = /^A rectangle has an area of (\S+) square units\. Which sides/.exec(s))) { const v = V(m[1]); return pred(q, (o) => { const l = o.split(" by ").map(V); expect(l.length).toBe(2); return close(l[0] * l[1], v); }); }
  if (/how many are green|Which square is a model/.test(s)) { const [[a, n], [b, k]] = expr(s).split(" × ").map((x) => x.split("/").map(Number)); return pred(q, (o) => { const [t, g] = nums(o); return t === n * k && g === a * b; }); }
  // ---- the four parts of an area model ----
  if (/four parts|has the parts/.test(s)) {
    const x = nums(s), t = x[0] * x[1], l = x.slice(2), sum = l.reduce((a, b) => a + b, 0), [a, b] = [Math.floor(x[0]), Math.floor(x[1])], P = [a * b, a * (x[1] - b), (x[0] - a) * b, (x[0] - a) * (x[1] - b)];
    for (const y of l) expect(P.some((z) => close(z, y)), `${s}: the part ${y}`).toBe(true);
    if (/___/.test(s)) { expect(l.length).toBe(3); return one(q, t - sum); } expect(l.length).toBe(4); expect(close(sum, t), s).toBe(true); return one(q, t);
  }
  // ---- blanks ----
  const eq = eqOf(s); if (eq) return blank(q, eq);
  // ---- stories ----
  const hit = STORY.filter(([r]) => r.test(s)); expect(hit.length, `one story only: ${s} (${hit.map((h) => h[1])})`).toBeLessThan(2);
  if (hit.length) {
    const f = hit[0][1], n = nums(s);
    if (f === "@save") { const p = n.find((x) => Number.isInteger(x))!, k = n.find((x) => x < 1)!; expect(n.length).toBe(2); return one(q, p * (1 - k)); }
    if (f === "@num") { const [[a, c], [b, r]] = expr(s).split(" × ").map((x) => x.split("/").map(Number)); expect(n[0] === c && n[1] === r && n[4] === c * r, s).toBe(true); return one(q, a * b); }
    return one(q, work(f, n, s));
  }
  // ---- a product, or a product with a sum or a difference ----
  if (/^(?:Multiply|Find|Work out|Do the parentheses|What is the product|Write both numbers)/.test(s)) { if (/^What is the product of/.test(s)) { const [a, b] = nums(s); return one(q, a * b); } return one(q, ev(expr(s))); }
  return null;
}
