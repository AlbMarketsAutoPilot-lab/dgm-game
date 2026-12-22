// Grade 5 Topic 10 (Represent and Interpret Data): every question's answer worked out again from the data itself (the X's
// of the line plot, the frequency table or the list in the question), every mistake checked to be wrong, every picture
// checked against its list, and every worked sum in a correction checked (test/math-g5.test.ts).
import { expect } from "vitest";
import type { Question } from "../../src/math/course";
import type { CountPic } from "../../src/render/art-count";
import { close, one, pred, V } from "./check08";

type Plot = Extract<CountPic, { kind: "flplot" }>;
type Freq = Extract<CountPic, { kind: "freq" }>;
const N1 = "(\\d+ \\d+\\/\\d+|\\d+\\/\\d+|\\d+)", UN = "(meters?|liters?|kilograms?|yards?|quarts?|pounds?)";
const ES = "(bags|trays|boxes|plates|games|nests|pages)", OS = "(marbles?|muffins?|books?|pancakes?|goals?|eggs?|photos?)";
const PAIR: Record<string, string> = { bags: "marble", trays: "muffin", boxes: "book", plates: "pancake", games: "goal", nests: "egg", pages: "photo" };
const sum = (l: number[]) => l.reduce((a, b) => a + b, 0), uniq = (l: number[]) => l.filter((x, i) => l.findIndex((y) => close(x, y)) === i);
const cmp = (w: string, t: number) => (x: number) => (w === "at least" ? x > t - 1e-9 : w === "at most" ? x < t + 1e-9 : w === "more than" ? x > t + 1e-9 : x < t - 1e-9);
const ev = (e: string) => { const s = e.replace(/(\d),(?=\d)/g, "$1").replace(new RegExp(N1, "g"), (x) => `(${x.replace(" ", "+")})`).replace(/−/g, "-").replace(/×/g, "*").replace(/÷/g, "/"); expect(/^[\d\s+\-*/()]+$/.test(s), e).toBe(true); return Function(`return (${s});`)() as number; };
/** every "a ∘ b ∘ c = d" in a text is true */
const OPS = new RegExp(`${N1}(?: [×÷+−] ${N1})+ = ${N1}`, "g");
const worked = (t0: string) => { const t = t0.replace(/(\d),(?=\d{3})/g, "$1"); for (const m of t.matchAll(OPS)) { const [l, r] = m[0].split(" = "); expect(close(ev(l), V(r)), `${m[0]} in: ${t}`).toBe(true); } };
const words1 = (n: string, u: string, s: string) => expect(/s$/.test(u), `${n} ${u} in: ${s}`).toBe(V(n) > 1);

export function checkT10(q: Question): boolean | null {
  const s = q.question, p = q.pic as CountPic | undefined;
  worked(q.right); q.wrong.forEach((w) => worked(w.text));
  expect(/undefined|NaN|\b1 (?:bags|trays|boxes|marbles|muffins|books|pancakes|goals|eggs|photos|times)\b/.test(JSON.stringify([s, q.right, q.wrong])), s).toBe(false);
  for (const m of [s, q.right, ...q.wrong.map((w) => w.option)].join(" | ").matchAll(new RegExp(`${N1} ${UN}`, "g"))) words1(m[1], m[2], s);
  if (p?.kind === "flplot") { expect(p.to - p.from + 1, s).toBe(p.xs.length); expect(Math.max(...p.xs), s).toBeLessThan(6); expect(p.from === 0 && p.xs[0] > 0, s).toBe(false); expect(p.xs.every((k) => k >= 0), s).toBe(true); }
  const onPlot = (f: Plot) => f.xs.flatMap((k, i) => Array.from({ length: k }, () => (f.from + i) / f.q));
  let m: RegExpExecArray | null;

  // ---- lists of whole numbers and frequency tables made from them ----
  const L = new RegExp(`^These are the numbers of ${OS} (?:in|on) each \\w+: ([\\d, ]+)\\. (.+)$`).exec(s);
  if (L) {
    const l = L[2].split(", ").map(Number), r = L[3], k = (x: number) => l.filter((y) => y === x).length;
    const f = p as Freq | undefined, off = f?.rows.map(([a, n]) => n - k(Number(a))) ?? [];
    if (f) { expect(f.kind, s).toBe("freq"); expect(f.head[0].toLowerCase(), s).toBe(L[1]); expect(f.ask, s).toBeUndefined(); expect(l.every((x) => f.rows.some(([a]) => Number(a) === x)), s).toBe(true); expect(off.filter((x) => x !== 0).length, s).toBe(1); }
    if ((m = /^(?:In a frequency table, what is the frequency of|Which frequency goes under) (\d+)(?: in a frequency table)?\?$/.exec(r))) return one(q, k(Number(m[1])));
    if ((m = /^A frequency table has the columns ([\d, ]+) and (\d+)\. Which frequencies go under them, in this order\?$/.exec(r))) { const c = [...m[1].split(", ").map(Number), Number(m[2])]; expect(sum(c.map(k)), s).toBe(l.length); return pred(q, (o) => o === c.map(k).join(", ")); }
    if (/^One frequency in the table is wrong\. Under which number of \w+ is it\?$/.test(r)) return one(q, Number(f!.rows[off.findIndex((x) => x !== 0)][0]));
    if (r === "The table is not finished: one number of the list is not counted yet. Which number is it?") { expect(sum(off), s).toBe(-1); return one(q, Number(f!.rows[off.indexOf(-1)][0])); }
    return null;
  }
  const group = (g: string) => g.split("–").map(Number), WHO = "(the points of a basketball team in its games|the ages of the singers in a choir|the minutes some students read on Sunday)";
  if ((m = new RegExp(`^These are ${WHO}: ([\\d, ]+)\\. The frequency table puts them into groups\\. Which frequency is missing\\?$`).exec(s))) {
    const f = p as Freq, l = m[2].split(", ").map(Number), k = f.rows.map(([g]) => { const [a, b] = group(g); expect(b - a, g).toBe(9); return l.filter((x) => x >= a && x <= b).length; });
    expect(sum(k), s).toBe(l.length); f.rows.forEach(([, n], i) => { if (i !== f.ask) expect(n, s).toBe(k[i]); }); return one(q, k[f.ask!]);
  }
  if ((m = new RegExp(`^The frequency table shows ${WHO}\\. Then 4 more numbers come: ([\\d, ]+)\\. What is the new frequency of the group (\\d+–\\d+)\\?$`).exec(s))) {
    const f = p as Freq, l = m[2].split(", ").map(Number), [a, b] = group(m[3]); expect([l.length, f.ask], s).toEqual([4, undefined]);
    expect(l.every((x) => f.rows.some(([g]) => x >= group(g)[0] && x <= group(g)[1])), s).toBe(true);
    return one(q, f.rows.find(([g]) => g === m![3])![1] + l.filter((x) => x >= a && x <= b).length);
  }

  // ---- things in groups: a line plot of whole numbers or a frequency table ----
  if ((m = new RegExp(`^The (line plot|frequency table) shows the ${OS} (?:in|on) each \\w+\\. (.+)$`).exec(s))) {
    const r = m[3], tb = m[1] !== "line plot"; let rows: [number, number][], ask: number | undefined;
    if (tb) { const f = p as Freq; expect([f.kind, f.head[0].toLowerCase(), f.head[1]], s).toEqual(["freq", m[2], "Frequency"]); ask = f.ask; rows = f.rows.map(([a, n]) => [Number(a), n]); }
    else { const f = p as Plot; expect([f.kind, f.q, f.w], s).toEqual(["flplot", 1, m[2]]); rows = f.xs.map((k, i): [number, number] => [f.from + i, k]).filter(([, k]) => k > 0); }
    const n = sum(rows.map(([, k]) => k)), t = sum(rows.map(([a, k]) => a * k)), at = (x: string) => { const k = rows.find(([a]) => a === Number(x)); expect(k, `${s}: ${x}`).toBeDefined(); return k![1]; };
    const cnt = (w: string, x: string) => sum(rows.filter(([a]) => cmp(w, Number(x))(a)).map(([, k]) => k)), W = "(at least|at most|more than|fewer than)", has = (e: string, o = m![2]) => expect(o.startsWith(PAIR[e]), s).toBe(true);
    let a: RegExpExecArray | null;
    if (ask !== undefined) {
      const x = rows[ask][0], rest = rows.filter((_, i) => i !== ask);
      if ((a = new RegExp(`^There are (\\d+) ${ES} in all\\. Which frequency is missing\\?$`).exec(r))) { has(a[2]); return one(q, Number(a[1]) - sum(rest.map(([, k]) => k))); }
      if ((a = new RegExp(`^There are (\\d+) ${OS} (?:in|on) all the ${ES} with (\\d+) ${OS} together\\. Which frequency is missing\\?$`).exec(r))) { has(a[3], a[2]); expect(Number(a[4]), s).toBe(x); return one(q, Number(a[1]) / x); }
      if ((a = new RegExp(`^There are (\\d+) ${OS} (?:in|on) all the ${ES} together\\. Which frequency is missing\\?$`).exec(r))) { has(a[3], a[2]); return one(q, (Number(a[1]) - sum(rest.map(([y, k]) => y * k))) / x); }
      return null;
    }
    if ((a = new RegExp(`^How many ${ES} have ${W} (\\d+) ${OS}\\?$`).exec(r))) { has(a[1], a[4]); return one(q, cnt(a[2], a[3])); }
    if ((a = new RegExp(`^How many ${OS} are (?:in|on) all the ${ES} with exactly (\\d+) ${OS} together\\?$`).exec(r))) { has(a[2], a[1]); return one(q, at(a[3]) * Number(a[3])); }
    if ((a = new RegExp(`^How many ${OS} are (?:in|on) all the ${ES} together\\?$`).exec(r))) { has(a[2], a[1]); return one(q, t); }
    if ((a = new RegExp(`^How many more ${OS} are (?:in|on) all the ${ES} with (\\d+) ${OS} together than (?:in|on) all the ${ES} with (\\d+) ${OS} together\\?$`).exec(r))) { has(a[2], a[1]); return one(q, at(a[3]) * Number(a[3]) - at(a[6]) * Number(a[6])); }
    if ((a = new RegExp(`^What fraction of the ${ES} have ${W} (\\d+) ${OS}\\?$`).exec(r))) { has(a[1], a[4]); return one(q, cnt(a[2], a[3]) / n); }
    if (new RegExp(`^The ${OS} are shared equally among the same ${ES}\\. How many ${OS} are (?:in|on) each \\w+ then\\?$|^The ${OS} are moved until every \\w+ has the same number\\. How many ${OS} does each \\w+ have then\\?$`).test(r)) return one(q, t / n);
    if (new RegExp(`^All the ${OS} are shared equally among the same ${ES}, and a \\w+ can be cut\\. How many ${OS} are (?:in|on) each \\w+ then\\?`).test(r)) { expect(t % n, s).not.toBe(0); return one(q, t / n); }
    if ((a = new RegExp(`^One more \\w+ is not on it yet\\. With it, there are (\\d+) ${OS} in all\\. How many ${OS} does it have\\?$`).exec(r))) return one(q, Number(a[1]) - t);
    if ((a = /^Which number of \w+ is the (least|most) frequent\?$/.exec(r))) { const k = rows.map(([, y]) => y), b = a[1] === "least" ? Math.min(...k) : Math.max(...k); expect(k.filter((y) => y === b).length, s).toBe(1); return one(q, rows.find(([, y]) => y === b)![0]); }
    if ((a = new RegExp(`^How many more ${ES} have (\\d+) ${OS} than (\\d+) ${OS}\\?$`).exec(r))) { has(a[1], a[3]); return one(q, at(a[2]) - at(a[4])); }
    if ((a = new RegExp(`^How many ${ES} (?:are there in all|were counted for the table)\\?$`).exec(r))) { has(a[1]); return one(q, n); }
    if ((a = new RegExp(`^How many ${OS} are (?:in|on) all the ${ES} with (\\d+) or (\\d+) ${OS} together\\?$`).exec(r))) { has(a[2], a[1]); return one(q, at(a[3]) * Number(a[3]) + at(a[4]) * Number(a[4])); }
    if ((a = new RegExp(`^Each ${OS} costs \\$(\\d+)\\. How many dollars do all the ${OS} (?:in|on) the ${ES} with ${W} (\\d+) ${OS} cost together\\?$`).exec(r))) { const f = cmp(a[5], Number(a[6])); return one(q, Number(a[2]) * sum(rows.filter(([x]) => f(x)).map(([x, k]) => x * k))); }
    return null;
  }

  // ---- line plots with fractions: where the X goes ----
  if ((m = new RegExp(`^On a line plot, there is a mark every 1/(\\d) ${UN}\\. (.+)$`).exec(s))) {
    const d = Number(m[1]), on = (x: number) => expect(close(x * d, Math.round(x * d)), `${s}: no mark`).toBe(true); let a: RegExpExecArray | null;
    if ((a = new RegExp(`^\\w+ takes ${N1} ${UN} of \\w+ from a \\w+ (?:of|with) ${N1} ${UN}\\. Over which mark does the X for the rest go\\?$`).exec(m[3]))) { const x = V(a[3]) - V(a[1]); on(x); return one(q, x); }
    if ((a = new RegExp(`^(\\d+) ${UN} of \\w+ are divided equally into (\\d+) (\\w+)\\. Over which mark do the (\\d+) X's for these (\\w+) go\\?$`).exec(m[3]))) { expect([a[3], a[4]], s).toEqual([a[5], a[6]]); const x = Number(a[1]) / Number(a[3]); on(x); return one(q, x); }
    return null;
  }
  // ---- line plots with fractions: the data from the picture or from the list ----
  let l: number[], r: string, c: string, st: string;
  const f = p as Plot | undefined;
  if ((m = new RegExp(`^The line plot shows the ${UN} of (\\w+) in each (\\w+)\\. (.+)$`).exec(s))) { expect([f!.kind, f!.w], s).toEqual(["flplot", m[1]]); expect([6, 8], s).toContain(f!.q); l = onPlot(f!); st = m[2]; c = m[3]; r = m[4]; }
  else if ((m = new RegExp(`^\\w+ measures (\\d+) (\\w+) of (\\w+), in ${UN}: ([\\d/, ]+)\\. (.+)$`).exec(s))) { l = m[5].split(", ").map(V); expect(l.length, s).toBe(Number(m[1])); c = m[2].replace(/(?<=x)es$|s$/, ""); st = m[3]; r = m[6].replace(/^Make a line plot of the data\. /, ""); }
  else return null;
  const P = `${c === "box" ? "boxes" : `${c}s`} (?:of|with)`, n = l.length, t = sum(l), ks = uniq(l), at = (x: string) => l.filter((y) => close(y, V(x))), A = `${N1} ${UN}`, W = "(at least|at most|more than|less than)";
  for (const w of s.matchAll(/\b(ribbon|wire|juice|paint|rice|clay)\b/g)) expect(w[1], s).toBe(st);
  let a: RegExpExecArray | null;
  if ((a = new RegExp(`^In a line plot with a mark every (1/[68]) ${UN}, how many X's go over ${N1}\\?$`).exec(r))) { for (const x of l) expect(close(x / V(a[1]), Math.round(x / V(a[1]))), s).toBe(true); return one(q, at(a[3]).length); }
  if (r === "Which list of measurements does it show?") { const key = (x: number[]) => [...x].sort((y, z) => y - z).map((y) => y.toFixed(6)).join(); return pred(q, (o) => key(o.split(", ").map(V)) === key(l)); }
  if (new RegExp(`^The line plot starts at 0, every measurement must be on a mark, and the marks are as far apart as possible\\. How far apart are they, in ${UN}\\?$`).test(r)) { let g = 0; const G = (x: number, y: number): number => (y ? G(y, x % y) : x); for (const x of l) g = G(g, Math.round(x * 840)); return one(q, g / 840); }
  if (r === "One X is over the wrong mark. Over which mark should it be?") {
    const o = onPlot(f!), all = uniq([...l, ...o]), d = all.map((x) => l.filter((y) => close(x, y)).length - o.filter((y) => close(x, y)).length);
    expect(d.filter((x) => x).sort(), s).toEqual([-1, 1]); return one(q, all[d.indexOf(1)]);
  }
  if ((a = new RegExp(`^One X is missing\\. All (\\d+) \\w+ together have ${A}\\. Over which mark does the last X go\\?$`).exec(r))) { expect(Number(a[1]), s).toBe(n + 1); const x = V(a[2]) - t; expect(x * f!.q <= f!.to + 1e-9 && close(x * f!.q, Math.round(x * f!.q)), s).toBe(true); return one(q, x); }
  if (new RegExp(`^How many ${UN} are between the first X and the last X\\?$`).test(r)) return one(q, Math.max(...l) - Math.min(...l));
  if ((a = new RegExp(`^How many ${UN} of \\w+ are in all the ${P} ${A} together\\?$`).exec(r))) { expect(at(a[2]).length, s).toBeGreaterThan(1); return one(q, sum(at(a[2]))); }
  if ((a = new RegExp(`^The \\w+ from all the ${P} ${A} is divided into parts of (1/\\d) ${UN}\\. How many parts are there\\?$`).exec(r))) return one(q, sum(at(a[1])) / V(a[3]));
  if ((a = new RegExp(`^\\w+ uses (\\d/\\d) of the \\w+ from all the ${P} ${A}\\. How many ${UN} does \\w+ use\\?$`).exec(r))) return one(q, V(a[1]) * sum(at(a[2])));
  if (new RegExp(`^If the same total were shared equally, how many ${UN} would each ${c} have\\?`).test(r)) return one(q, t / n);
  if ((a = new RegExp(`^One ${UN} of \\w+ costs \\$(\\d+)\\. How many dollars does the \\w+ from all the ${P} ${A} cost\\?$`).exec(r))) return one(q, Number(a[2]) * sum(at(a[3])));
  if (/^Which count of the \w+ is right\?$/.test(r)) return pred(q, (o) => { const b = new RegExp(`^(At least|At most|More than|Less than) ${A}: (\\d+)$`).exec(o); expect(b, o).not.toBeNull(); return l.filter(cmp(b![1].toLowerCase(), V(b![2]))).length === Number(b![4]); });
  if ((a = new RegExp(`^How many ${UN} of \\w+ are in all the ${P} ${W} ${A} together\\?$`).exec(r))) return one(q, sum(l.filter(cmp(a[2], V(a[3])))));
  // which mistake: the one text whose wrong way gives the number in the question
  const ends = (Math.max(...l) + Math.min(...l)) / 2;
  const WAY: Record<string, number> = { "Each mark was added only once": sum(ks), "The X's were counted, not added": n, "The last X was left out": t - Math.max(...l), "Divided by the marks with X's": t / ks.length, "Took the middle of the two ends": ends, "Did not divide the total": t };
  if ((a = new RegExp(`^(\\w+) says that the total is ${A}\\. What is \\1's mistake\\?$`).exec(r))) { const x = V(a[2]); return pred(q, (o) => { const w = o === "There is no mistake" ? t : WAY[o]; expect(w, o).toBeDefined(); return close(w, x); }); }
  if ((a = new RegExp(`^(\\w+) shares the total equally among the \\w+ and gets ${A} for each\\. What is \\1's mistake\\?$`).exec(r))) { const x = V(a[2]); return pred(q, (o) => { const w = o === "There is no mistake" ? t / n : WAY[o]; expect(w, o).toBeDefined(); return close(w, x); }); }
  if ((a = new RegExp(`^How many more ${UN} are needed to have (\\d+) ${UN} in all\\?$`).exec(r))) return one(q, Number(a[2]) - t);
  if ((a = new RegExp(`^Then each ${c} gets ${A} more\\. How many ${UN} are there in all now\\?$`).exec(r))) return one(q, t + n * V(a[1]));
  if ((a = new RegExp(`^The \\w+ from all the ${P} ${W} ${A} is sold in parts of (1/\\d) ${UN} for \\$(\\d+) each\\. How many dollars is that\\?$`).exec(r))) return one(q, (sum(l.filter(cmp(a[1], V(a[2])))) / V(a[4])) * Number(a[6]));
  return null;
}
