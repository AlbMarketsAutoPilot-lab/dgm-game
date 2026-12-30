// Math mode M9, Grade 2 Topic 15 (split from src/math/g2.ts, audit T2: one file per Topic).
// ==== Topic 15: Graphs and Data. Grade 1 Topic 6 reads and makes tally charts, picture graphs and tables of three kinds
// of things (pictures only, totals to 20, two steps, clues "2 fewer", "the rest"). Topic 15 goes further (Common Core
// 2.MD.D.9, 2.MD.D.10): line plots of measured lengths (read a column, the most common length, longer than, how far the
// longest is from the shortest, make one from a list, a missing or wrong column), bar graphs with a scale of votes (a
// number every 1 or every 2, bars standing or lying across), tables and tally charts with words, four or five kinds,
// totals past 20, picture graphs with a key, put-together, take-apart and compare problems in one and two steps, a
// missing bar or row from the total, and which graph or table is right and why ====
import { cap, ex, type GkChapter, int, many, NAMES, NOUN, type Opt, pick, pickOne, type Rnd, shuffled, six } from "../gk";
import type { CountPic, Thing } from "../../render/art-count";
import type { IntroPart, Level, Question } from "../course";
import { textQ } from "../g1";
import { both, sys } from "../both";
import { C, lv, nq9, re9, total } from "./shared";
import { L12, pl12, some12, UW12 } from "./length12";

type LT15 = { one: string; many: string; unit: "in" | "cm"; lo: number; hi: number };
/** Things measured for line plots, with real lengths: whole centimeters in Metric, whole inches in US (owner, 11 Dec 2026). */
const LT15M: LT15[] = [
  { one: "shell", many: "shells", unit: "cm", lo: 4, hi: 12 },
  { one: "leaf", many: "leaves", unit: "cm", lo: 6, hi: 14 },
  { one: "pencil", many: "pencils", unit: "cm", lo: 8, hi: 17 },
  { one: "crayon", many: "crayons", unit: "cm", lo: 5, hi: 12 },
  { one: "ribbon", many: "ribbons", unit: "cm", lo: 15, hi: 24 },
];
const LT15U: LT15[] = [
  { one: "shell", many: "shells", unit: "in", lo: 2, hi: 9 },
  { one: "leaf", many: "leaves", unit: "in", lo: 3, hi: 11 },
  { one: "stick", many: "sticks", unit: "in", lo: 4, hi: 12 },
  { one: "feather", many: "feathers", unit: "in", lo: 3, hi: 10 },
  { one: "ribbon", many: "ribbons", unit: "in", lo: 6, hi: 14 },
];
/** A line plot's data: `xs[i]` things are from + i long. */
type P15 = { t: LT15; from: number; to: number; xs: number[] };
/** Line plot data by level: easy 6 lengths and 9-13 things, medium 7 and 12-17, hard 8 and 15-22; at most 5 X's over a
 * length (`top` fewer for plots as answers), one tallest column, at most two empty lengths, never both ends empty. */
function plot15(rnd: Rnd, l: number, top = 5, sp?: number): P15 {
  const t = pick(rnd, sys(LT15M, LT15U)), span = sp ?? [5, 6, 7][l], [n0, n1] = [[9, 13], [12, 17], [15, 22]][l];
  return re9(() => {
    const from = int(rnd, t.lo, t.hi - span), xs = Array.from({ length: span + 1 }, () => int(rnd, 0, top)), n = total(xs), mx = Math.max(...xs);
    if (n < Math.min(n0, (span + 1) * top - 4) || n > n1 || xs.filter((k) => k === mx).length !== 1 || xs.filter((k) => k === 0).length > 2 || (xs[0] === 0 && xs[span] === 0)) return undefined;
    return { t, from, to: from + span, xs };
  });
}
const vs15 = (P: P15) => P.xs.map((_, i) => P.from + i);
const at15 = (P: P15, v: number) => (v < P.from || v > P.to ? 0 : P.xs[v - P.from]);
const sumIf15 = (P: P15, ok: (v: number) => boolean) => vs15(P).filter(ok).reduce((a, v) => a + at15(P, v), 0);
const lp15 = (P: P15, miss?: number): Extract<CountPic, { kind: "lplot" }> => ({ kind: "lplot", from: P.from, to: P.to, xs: P.xs, unit: P.t.unit, ...(miss === undefined ? {} : { miss }) });
const lead15 = (P: P15, who: string) => `The line plot shows the lengths of ${who}'s ${P.t.many}.`;
/** Every length in a list, in a mixed order. */
const list15 = (rnd: Rnd, P: P15) => shuffled(rnd, P.xs.flatMap((k, i) => many(k, P.from + i)));
const said15 = (P: P15, who: string, l: number[]) => `${who} measured ${l.length} ${P.t.many} to the nearest ${UW12[P.t.unit][0]}: ${l.join(", ")}.`;
const xW15 = (k: number) => (k === 0 ? "no X's" : k === 1 ? "1 X" : `${k} X's`);
/** "10 is in the list twice." / "10 is not in the list." */
const inL15 = (v: number, k: number) => (k === 0 ? `${v} is not in the list` : `${v} is in the list ${k === 1 ? "once" : k === 2 ? "twice" : `${k} times`}`);
const nq15 = (level: Level, question: string, n: number, cands: [number, string][], right: string, extra: Partial<Question> = {}) => nq9(level, question, n, cands, right, extra, 200);

// ---- 15-1: reading a line plot ----
/** "How many shells are 6 inches long?" */
function lpAt15(rnd: Rnd, level: Level, P: P15): Question {
  const who = pick(rnd, NAMES), v = pick(rnd, vs15(P).filter((x) => at15(P, x) > 0)), n = at15(P, v), u = P.t.unit, why = `Find ${v} under the line and count the X's over it: ${n}.`;
  const c: [number, string][] = [];
  for (const w of shuffled(rnd, [v - 1, v + 1])) if (w >= P.from && w <= P.to) c.push([at15(P, w), `That is the column over ${w}. ${why}`]);
  c.push([v, `${v} is the length, not how many. ${why}`], [total(P.xs), `That is every ${P.t.one} on the plot. ${why}`]);
  return nq15(level, `${lead15(P, who)} How many ${P.t.many} are ${L12(v, u)} long?`, n, c, `${n}. ${why}`, { pic: lp15(P) });
}
/** "Which length do the most shells have?" */
function lpMost15(rnd: Rnd, level: Level, P: P15): Question {
  const who = pick(rnd, NAMES), u = P.t.unit, top = Math.max(...P.xs), v = vs15(P).find((x) => at15(P, x) === top)!, why = `The tallest column of X's is over ${v}: ${top} ${P.t.many}.`;
  const others = shuffled(rnd, vs15(P).filter((x) => x !== v)).sort((a, b) => at15(P, b) - at15(P, a));
  const c: [string, string][] = [[L12(P.to, u), `${P.to} is the longest length, not the one with the most X's. ${why}`], ...others.map((x): [string, string] => [L12(x, u), `Over ${x} there ${at15(P, x) === 1 ? "is" : "are"} only ${xW15(at15(P, x))}. ${why}`])];
  return textQ(level, `${lead15(P, who)} Which length do the most ${P.t.many} have?`, L12(v, u), c, `${L12(v, u)}. ${why}`, { pic: lp15(P) });
}
/** "How many shells did Kai measure in all?" */
function lpAll15(rnd: Rnd, level: Level, P: P15): Question {
  const who = pick(rnd, NAMES), n = total(P.xs), why = `Each X is one ${P.t.one}: ${P.xs.filter((k) => k).join(" + ")} = ${n}.`;
  return nq15(level, `${lead15(P, who)} How many ${P.t.many} did ${who} measure in all?`, n, [[P.xs.length, `That counts the lengths on the line, not the X's. ${why}`], [P.to, `${P.to} is the last number on the line. ${why}`],
    [n - P.xs[0] - P.xs[P.xs.length - 1], `The X's over the first and last lengths count too. ${why}`], [Math.max(...P.xs), `That is only the tallest column. ${why}`]], `${n}. ${why}`, { pic: lp15(P) });
}
/** "How many shells are longer than 6 inches?" */
function lpLonger15(rnd: Rnd, level: Level, P: P15): Question {
  const who = pick(rnd, NAMES), u = P.t.unit;
  const vs = vs15(P).filter((v) => v > P.from && v < P.to - 1 && at15(P, v) > 0 && sumIf15(P, (x) => x > v) >= 2);
  if (!vs.length) return lpLonger15(rnd, level, plot15(rnd, 1));
  {
    const v = pick(rnd, vs), n = sumIf15(P, (x) => x > v), lo = sumIf15(P, (x) => x < v);
    const parts = vs15(P).filter((x) => x > v && at15(P, x) > 0).map((x) => at15(P, x)), why = parts.length > 1 ? `Add the X's to the right of ${v}: ${parts.join(" + ")} = ${n}.` : `Count the X's to the right of ${v}: ${n}.`;
    return nq15(level, `${lead15(P, who)} How many ${P.t.many} are longer than ${L12(v, u)}?`, n, [[n + at15(P, v), `The ${P.t.many} of ${L12(v, u)} are not longer than ${v}. ${why}`], [lo, `That counts the shorter ones, to the left of ${v}. ${why}`],
      [n - at15(P, P.to), `The column over ${P.to} counts too. ${why}`]], `${n}. ${why}`, { pic: lp15(P) });
  }
}
/** "How many inches longer is the longest shell than the shortest shell?" */
function lpSpread15(rnd: Rnd, level: Level, P: P15): Question {
  const who = pick(rnd, NAMES), u = P.t.unit, has = vs15(P).filter((x) => at15(P, x) > 0), mn = has[0], mx = has[has.length - 1], d = mx - mn;
  const why = `The shortest X is over ${mn} and the longest over ${mx}: ${mx} − ${mn} = ${d}.`;
  return nq15(level, `${lead15(P, who)} How many ${pl12(u)} longer is the longest ${P.t.one} than the shortest ${P.t.one}?`, d, [[P.to - P.from, `The line starts at ${P.from} and ends at ${P.to}, but use the first and last X's. ${why}`],
    [Math.abs(at15(P, mx) - at15(P, mn)), `That compares how many X's, not the lengths. ${why}`], [mx, `${mx} is the longest length; take the shortest away. ${why}`], [has.length, `That counts the lengths with X's. ${why}`]], `${d}. ${why}`, { pic: lp15(P) });
}
/** "How many more shells are shorter than 6 inches than are longer than 6 inches?" (two sums, then compare) */
function lpMoreLess15(rnd: Rnd, level: Level, P: P15): Question {
  const who = pick(rnd, NAMES), u = P.t.unit;
  const ok = (v: number) => { const a = sumIf15(P, (x) => x < v), b = sumIf15(P, (x) => x > v), k = at15(P, v); return a !== b && k > 0 && Math.abs(a - b) !== k; };
  const vs = vs15(P).filter((v) => v >= P.from + 2 && v <= P.to - 2 && ok(v));
  if (!vs.length) return lpMoreLess15(rnd, level, plot15(rnd, 2));
  {
    const v = pick(rnd, vs), a = sumIf15(P, (x) => x < v), b = sumIf15(P, (x) => x > v), k = at15(P, v);
    const [m1, m2] = a > b ? ["shorter", "longer"] : ["longer", "shorter"], [p, q] = a > b ? [a, b] : [b, a], n = p - q;
    const why = `Shorter than ${v}: ${a}. Longer than ${v}: ${b}. Then compare: ${p} − ${q} = ${n}.`;
    return nq15(level, `${lead15(P, who)} How many more ${P.t.many} are ${m1} than ${L12(v, u)} than are ${m2} than ${L12(v, u)}?`, n,
      [[p, `That is only the ${m1} ones. ${why}`], [p + q, `Compare the two groups; do not add them. ${why}`], [q, `That is only the ${m2} ones. ${why}`], [n + k, `The ${P.t.many} of ${L12(v, u)} are neither shorter nor longer. ${why}`]], `${n}. ${why}`, { pic: lp15(P) });
  }
}

// ---- 15-2: making a line plot ----
/** "Lea measured 11 leaves to the nearest inch: 5, 7, 4, … How many X's go over 7 on the line plot?" */
function lpFromList15(rnd: Rnd, level: Level, P: P15): Question {
  const who = pick(rnd, NAMES), l = list15(rnd, P), v = pick(rnd, vs15(P).filter((x) => at15(P, x) > 0)), n = at15(P, v), why = `Count the ${v}s in the list: ${n}. One X for each.`;
  const c: [number, string][] = [];
  for (const w of shuffled(rnd, [v - 1, v + 1])) if (w >= P.from && w <= P.to) c.push([at15(P, w), `That is how many ${w}s. ${why}`]);
  c.push([v, `${v} is the length, not how many. ${why}`], [l.length, `That is every ${P.t.one}. ${why}`]);
  return nq15(level, `${said15(P, who, l)} How many X's go over ${v} on the line plot?`, n, c, `${n}. ${why}`);
}
/** "… The line plot starts at the shortest length and ends at the longest. Which numbers does it show?" */
function lpScale15(rnd: Rnd, level: Level, P: P15): Question {
  const who = pick(rnd, NAMES), l = list15(rnd, P), mn = Math.min(...l), mx = Math.max(...l), A = (a: number, b: number) => `From ${a} to ${b}`;
  const why = `The shortest is ${mn} and the longest is ${mx}; every whole number between them gets a place too.`;
  return textQ(level, `${said15(P, who, l)} The line plot starts at the shortest length and ends at the longest. Which numbers does it show?`, A(mn, mx), [
    [A(0, mx), `A ruler starts at 0, but this line plot starts at the shortest length. ${why}`], [A(mn + 1, mx), `${mn} is in the list too. ${why}`], [A(mn, mx - 1), `${mx} is in the list too. ${why}`],
    [A(1, l.length), `${l.length} is how many ${P.t.many}, not a length. ${why}`]], `${A(mn, mx)}. ${why}`);
}
/** Line plots near the right one: a column 1 more or 1 fewer, two columns side by side swapped, one X moved over. */
function nearP15(rnd: Rnd, P: P15, top: number): number[][] {
  const c: number[][] = [], s = P.xs.length;
  for (let i = 0; i < s; i++) for (const k of [1, -1]) c.push(P.xs.map((x, j) => (j === i ? x + k : x)));
  for (let i = 0; i + 1 < s; i++) if (P.xs[i] !== P.xs[i + 1]) c.push(P.xs.map((x, j) => (j === i ? P.xs[i + 1] : j === i + 1 ? P.xs[i] : x)));
  for (let i = 0; i + 1 < s; i++) if (P.xs[i] > 0) c.push(P.xs.map((x, j) => (j === i ? x - 1 : j === i + 1 ? x + 1 : x)));
  return shuffled(rnd, c).filter((xs) => xs.every((x) => x >= 0 && x <= top));
}
const lpLab15 = (P: P15, xs: number[]) => xs.map((k, i) => `${P.from + i}: ${k}`).join(", ");
/** "Which line plot shows these lengths?" (four line plots) */
function lpPick15(rnd: Rnd, level: Level, P: P15): Question {
  const who = pick(rnd, NAMES), l = list15(rnd, P), opts: Opt[] = [{ label: lpLab15(P, P.xs), pic: lp15(P), ok: true, why: `Every length has as many X's as the list has of it.` }];
  for (const xs of nearP15(rnd, P, 3)) {
    if (opts.length === 4) break;
    const lab = lpLab15(P, xs), i = xs.findIndex((x, j) => x !== P.xs[j]), v = P.from + i;
    if (opts.some((o) => o.label === lab)) continue;
    opts.push({ label: lab, pic: { ...lp15(P), xs }, ok: false, why: `This plot has ${xW15(xs[i])} over ${v}, but ${inL15(v, P.xs[i])}. Count each length in the list, then check every column.` });
  }
  return pickOne(rnd, level, `${said15(P, who, l)} Which line plot shows them?`, opts);
}
/** "The line plot shows 11 of the 12 lengths in Kai's list: … Which length still needs an X?" */
function lpNeeds15(rnd: Rnd, level: Level, P: P15): Question {
  const who = pick(rnd, NAMES), u = P.t.unit, l = list15(rnd, P), v = pick(rnd, vs15(P).filter((x) => at15(P, x) > 0)), shown = P.xs.map((k, i) => (P.from + i === v ? k - 1 : k));
  const why = `${inL15(v, at15(P, v))}, but the plot has ${xW15(at15(P, v) - 1)} over ${v}.`;
  const c = shuffled(rnd, vs15(P).filter((x) => x !== v)).sort((a, b) => Number(at15(P, b) === 0) - Number(at15(P, a) === 0)).map((x): [string, string] => [L12(x, u), `${inL15(x, at15(P, x))}, and the plot has ${xW15(at15(P, x))} over ${x}. ${why}`]);
  return textQ(level, `The line plot shows ${l.length - 1} of the ${l.length} lengths in ${who}'s list: ${l.join(", ")}. Which length still needs an X?`, L12(v, u), c, `${L12(v, u)}. ${why}`, { pic: { ...lp15(P), xs: shown } });
}
/** "Kai measured 16 shells. The X's over 7 are rubbed out. How many shells are 7 inches long?" */
function lpMiss15(rnd: Rnd, level: Level, P: P15): Question {
  const who = pick(rnd, NAMES), u = P.t.unit, vs = vs15(P).filter((x) => at15(P, x) > 1 && x > P.from && x < P.to);
  if (!vs.length) return lpMiss15(rnd, level, plot15(rnd, 2));
  const v = pick(rnd, vs), n = at15(P, v), N = total(P.xs), seen = N - n;
  const why = `The X's you can see make ${seen}; ${N} − ${seen} = ${n}.`;
  return nq15(level, `${who} measured ${N} ${P.t.many}. The X's over ${v} are rubbed out. How many ${P.t.many} are ${L12(v, u)} long?`, n,
    [[seen, `That is the X's you can see. ${why}`], [N, `That is all the ${P.t.many}. ${why}`], [at15(P, v - 1), `That is the column over ${v - 1}. ${why}`], [at15(P, v + 1), `That is the column over ${v + 1}. ${why}`]], `${n}. ${why}`, { pic: lp15(P, v) });
}
/** "Kai measured 16 shells to the nearest inch: … Kai's line plot has one mistake. Which length has the wrong number of X's?" */
function lpWrong15(rnd: Rnd, level: Level, P: P15): Question {
  const who = pick(rnd, NAMES), u = P.t.unit, l = list15(rnd, P), v = pick(rnd, vs15(P)), k = at15(P, v) === 0 || rnd() < 0.5 ? 1 : -1, shown = P.xs.map((x, i) => (P.from + i === v ? x + k : x));
  const why = `${inL15(v, at15(P, v))}, but the plot shows ${xW15(at15(P, v) + k)} over ${v}.`;
  const c = shuffled(rnd, vs15(P).filter((x) => x !== v)).map((x): [string, string] => [L12(x, u), `${inL15(x, at15(P, x))}, and the plot shows ${xW15(at15(P, x))} over it. ${why}`]);
  return textQ(level, `${said15(P, who, l)} ${who}'s line plot has one mistake. Which length has the wrong number of X's?`, L12(v, u), c, `${L12(v, u)}. ${why}`, { pic: { ...lp15(P), xs: shown } });
}

// ---- bar graphs and tables with words ----
type D15 = { what: string; whats: string; labels: string[]; vals: number[] };
const TH15: [string, string, string[]][] = [
  ["fruit", "fruits", ["Apples", "Pears", "Plums", "Grapes", "Peaches"]],
  ["sport", "sports", ["Soccer", "Tennis", "Swimming", "Running", "Biking"]],
  ["pet", "pets", ["Cats", "Dogs", "Fish", "Birds", "Rabbits"]],
];
/** `k` kinds of a theme with different votes from lo to hi. */
function data15(rnd: Rnd, lo: number, hi: number, k = 4): D15 {
  const [what, whats, all] = pick(rnd, TH15), labels = some12(rnd, all, k);
  const vals = re9(() => { const v = labels.map(() => int(rnd, lo, hi)); return new Set(v).size === k ? v : undefined; });
  return { what, whats, labels, vals };
}
const lw15 = (l: string) => l.toLowerCase();
/** The scale's top: 10 or more, even when counted by 2 (a line above the tallest bar). */
const top15 = (vals: number[], by: number) => Math.max(10, by === 1 ? Math.max(...vals) : 2 * Math.ceil((Math.max(...vals) + 1) / 2));
const bars15 = (d: D15, by: number, o: { across?: boolean; ask?: number } = {}): Extract<CountPic, { kind: "bars" }> => ({ kind: "bars", labels: d.labels, vals: d.vals, max: top15(d.vals, by), by, ...o });
const tab15 = (d: D15, marks = false, ask?: number): CountPic => ({ kind: "table", head: [cap(d.what), marks ? "Tally" : "Votes"], rows: d.labels.map((l, i) => [l, d.vals[i]] as [string, number]), ...(marks ? { marks } : {}), ...(ask === undefined ? {} : { ask }) });
const leadB15 = (d: D15) => `The bar graph shows how the class voted for a favorite ${d.what}.`;
const votes15 = (d: D15, vals = d.vals) => listing(d.labels.map((l, i) => `${lw15(l)} ${vals[i]}`));
const listing = (xs: string[]) => `${xs.slice(0, -1).join(", ")} and ${xs[xs.length - 1]}`;
const barLab15 = (d: D15, vals: number[]) => d.labels.map((l, i) => `${l} ${vals[i]}`).join(", ");
/** Vote lists near the right one: one kind 1 or 2 more or fewer, two kinds swapped; `extra` (the clue mistakes) first. */
function nearV15(rnd: Rnd, vals: number[], hi: number, extra: number[][] = []): number[][] {
  const c: number[][] = [];
  vals.forEach((_, i) => { for (const k of [1, -1, 2, -2]) c.push(vals.map((x, j) => (j === i ? x + k : x))); });
  for (let i = 0; i < vals.length; i++) for (let j = i + 1; j < vals.length; j++) c.push(vals.map((x, r) => (r === i ? vals[j] : r === j ? vals[i] : x)));
  return [...extra, ...shuffled(rnd, c)].filter((v) => v.every((x) => x >= 1 && x <= hi));
}
/** Four bar graphs lying across, one showing the votes; each wrong one says which bar is off. */
function barsPick15(rnd: Rnd, level: Level, question: string, d: D15, by: number, check: string, extra: number[][] = []): Question {
  const max = top15(d.vals, by), opts: Opt[] = [{ label: barLab15(d, d.vals), pic: bars15(d, by, { across: true }), ok: true, why: `Every bar ends at its number. ${check}` }];
  for (const v of nearV15(rnd, d.vals, max, extra)) {
    if (opts.length === 4) break;
    const lab = barLab15(d, v), i = v.findIndex((x, j) => x !== d.vals[j]);
    if (i < 0 || opts.some((o) => o.label === lab)) continue;
    opts.push({ label: lab, pic: { kind: "bars", labels: d.labels, vals: v, max, by, across: true }, ok: false, why: `In this graph the ${lw15(d.labels[i])} bar ends at ${v[i]}, but ${lw15(d.labels[i])} got ${d.vals[i]} votes. ${check}` });
  }
  return pickOne(rnd, level, question, opts);
}
/** "… Which number goes next to Tennis?" (a bar read into a table; with `by` 2, a bar can end between two numbers) */
function barRead15(rnd: Rnd, level: Level, d: D15, by: number, across: boolean): Question {
  const who = pick(rnd, NAMES), r = by === 2 ? pick(rnd, d.vals.map((_, j) => j).filter((j) => d.vals[j] % 2)) : int(rnd, 0, d.labels.length - 1), v = d.vals[r], L = d.labels[r];
  const why = by === 1 || v % 2 === 0 ? `The ${lw15(L)} bar ends at the line for ${v}.` : `The ${lw15(L)} bar ends halfway between ${v - 1} and ${v + 1}: that is ${v}.`;
  const c: [number, string][] = [...(v % 2 && by === 2 ? [[v - 1, `${v - 1} is the number below the end of the bar. ${why}`], [v + 1, `${v + 1} is the number above the end of the bar. ${why}`]] as [number, string][] : []),
    ...shuffled(rnd, d.vals.filter((_, j) => j !== r)).map((x): [number, string] => [x, `${x} is another bar. ${why}`]), [v + by, `Read the line where the bar ends. ${why}`]];
  return nq15(level, `${leadB15(d)} ${who} makes a table of the votes. Which number goes next to ${L}?`, v, c, `${v}. ${why}`, { pic: bars15(d, by, across ? { across } : {}) });
}
/** "… Which number in the table is wrong?" (a table made from the bar graph, one number off) */
function tabWrong15(rnd: Rnd, level: Level, d: D15, by: number): Question {
  const who = pick(rnd, NAMES), r = int(rnd, 0, 3), k = pick(rnd, d.vals[r] > 1 ? [1, -1] : [1]), shown = d.vals.map((x, j) => (j === r ? x + k : x)), L = d.labels[r];
  const why = `The ${lw15(L)} bar ends at ${d.vals[r]}, but the table says ${shown[r]}.`;
  return textQ(level, `${leadB15(d)} ${who} made a table from it: ${votes15(d, shown)}. Which number in the table is wrong?`, L,
    d.labels.filter((_, j) => j !== r).map((l) => [l, `The ${lw15(l)} bar ends at ${d.vals[d.labels.indexOf(l)]}, and the table says the same. ${why}`]), `${L}. ${why}`, { pic: bars15(d, by) });
}
/** "The tally chart shows … Which number goes next to Swimming in the table?" */
function tallyNum15(rnd: Rnd, level: Level, d: D15, ask: string): Question {
  const who = pick(rnd, NAMES), r = int(rnd, 0, 3), v = d.vals[r], L = d.labels[r], b = Math.floor(v / 5), o = v % 5;
  const why = `${b === 1 ? "1 bundle of 5 makes" : `${b} bundles of 5 make`} ${5 * b}${o ? `, and ${o} more ${o === 1 ? "makes" : "make"} ${v}` : ""}.`;
  const c: [number, string][] = [[b + o, `Each bundle is 5, not 1. ${why}`], [v - b, `The mark across a bundle counts too. ${why}`], [5 * b, `Count the marks after the bundles too. ${why}`], ...d.vals.map((x, j): [number, string] => [x, `${x} is the tally for ${lw15(d.labels[j])}. ${why}`]).filter((_, j) => j !== r)];
  return nq15(level, `The tally chart shows how the class voted for a favorite ${d.what}. ${who} ${ask.replace("#", lw15(L)).replace("@", L)}`, v, c.filter(([x]) => x !== v && x > 0), `${v}. ${why}`, { pic: tab15(d, true) });
}
/** "The table shows … 34 children voted in all, but the number for plums is missing. Up to which number does the plums bar go?" */
function tabMiss15(rnd: Rnd, level: Level, d: D15): Question {
  const r = int(rnd, 0, 3), v = d.vals[r], L = lw15(d.labels[r]), N = total(d.vals), seen = N - v, why = `The numbers you can see make ${seen}; ${N} − ${seen} = ${v}.`;
  return nq15(level, `${N} children voted for a favorite ${d.what}. The table lost the number for ${L}. Up to which number does the ${L} bar go?`, v,
    [[seen, `That is the numbers you can see, added. ${why}`], [N, `That is all the votes. ${why}`], ...d.vals.map((x, j): [number, string] => [x, `${x} is the number for ${lw15(d.labels[j])}. ${why}`]).filter((_, j) => j !== r)], `${v}. ${why}`, { pic: tab15(d, false, r) });
}
/** "Kai drew a bar graph of these votes: … Which bar is wrong?" */
function barWrong15(rnd: Rnd, level: Level, d: D15, by: number): Question {
  const who = pick(rnd, NAMES), r = int(rnd, 0, 3), k = pick(rnd, d.vals[r] > 2 ? [1, -1, 2, -2] : [1, 2]), shown = d.vals.map((x, j) => (j === r ? x + k : x)), L = d.labels[r];
  const why = `${cap(lw15(L))} got ${d.vals[r]} votes, but the bar ends at ${shown[r]}.`;
  return textQ(level, `${who} drew a bar graph of these votes: ${votes15(d)}. Which bar is wrong?`, L,
    d.labels.filter((_, j) => j !== r).map((l) => [l, `The ${lw15(l)} bar ends at ${d.vals[d.labels.indexOf(l)]}, its number of votes. ${why}`]), `${L}. ${why}`, { pic: { ...bars15(d, by), vals: shown, max: top15([...d.vals, ...shown], by) } });
}
/** "30 children voted for a favorite pet. Kai has drawn every bar but birds. Up to which number does the birds bar go?" */
function barRest15(rnd: Rnd, level: Level, d: D15, by: number): Question {
  const who = pick(rnd, NAMES), r = int(rnd, 0, 3), v = d.vals[r], L = lw15(d.labels[r]), N = total(d.vals), seen = N - v, why = `The bars you can see make ${seen}; ${N} − ${seen} = ${v}.`;
  return nq15(level, `${N} children voted for a favorite ${d.what}. ${who} has drawn every bar but ${L}. Up to which number does the ${L} bar go?`, v,
    [[seen, `That is the bars you can see, added. ${why}`], [N, `That is all the votes. ${why}`], ...d.vals.filter((_, j) => j !== r).map((x): [number, string] => [x, `${x} is another bar. ${why}`])], `${v}. ${why}`, { pic: bars15(d, by, { ask: r }) });
}
/** "Cats got 9 votes. Dogs got 4 more votes than cats. Fish got 6 fewer votes than dogs. Up to which number does the fish bar go?" */
function barClues15(rnd: Rnd, level: Level, hi: number): Question {
  const d = data15(rnd, 3, hi, 3), [A, B, Cn] = d.labels.map(lw15);
  return re9(() => {
    const a = int(rnd, 4, hi - 3), k1 = int(rnd, 2, 7), up = rnd() < 0.5, b = up ? a + k1 : a - k1, k2 = int(rnd, 2, 7), up2 = !up, c = up2 ? b + k2 : b - k2;
    if (b < 2 || b > hi || c < 2 || c > hi || c === a) return undefined;
    const w = (k: number, u: boolean) => `${k} ${u ? "more" : "fewer"}`, why = `${cap(B)}: ${a} ${up ? "+" : "−"} ${k1} = ${b}. ${cap(Cn)}: ${b} ${up2 ? "+" : "−"} ${k2} = ${c}.`;
    return nq15(level, `${cap(A)} got ${a} votes. ${cap(B)} got ${w(k1, up)} votes than ${A}. ${cap(Cn)} got ${w(k2, up2)} votes than ${B}. Up to which number does the ${Cn} bar go?`, c,
      [[up2 ? a + k2 : a - k2, `Start from ${B}, not ${A}. ${why}`] as [number, string], [up2 ? b - k2 : b + k2, `"${w(k2, up2)}" was read the wrong way round. ${why}`], [b, `${b} is the ${B} bar. ${why}`], [(up ? a - k1 : a + k1) + (up2 ? k2 : -k2), `"${w(k1, up)}" was read the wrong way round. ${why}`]].filter(([x]) => (x as number) > 0) as [number, string][], `${c}. ${why}`);
  });
}

// ---- picture graphs (festival things, a key: each picture is 1 vote) ----
type G15 = [Thing, number][];
const VOTE15: Thing[] = ["lantern", "coin", "mooncake", "star", "heart"];
/** Four festival things with different votes from lo to hi, in a fixed order. */
function gdata15(rnd: Rnd, lo: number, hi: number): G15 {
  const ts = ((k4) => VOTE15.filter((t) => k4.includes(t)))(some12(rnd, VOTE15, 4));
  const ns = re9(() => { const v = ts.map(() => int(rnd, lo, hi)); return new Set(v).size === 4 ? v : undefined; });
  return ts.map((t, i) => [t, ns[i]]);
}
const one15 = (t: Thing) => NOUN[t][0], pl15 = (t: Thing) => NOUN[t][1];
const gpic15 = (g: G15, key = true): CountPic => ({ kind: "graph", rows: g, ...(key ? { key } : {}) });
const tallyG15 = (g: G15): CountPic => ({ kind: "tally", rows: g });
const leadG15 = "The picture graph shows how the class voted for a favorite festival thing.";
const gvotes15 = (g: G15) => listing(g.map(([t, n]) => `${n} for ${pl15(t)}`));
const gLab15 = (g: G15) => listing(g.map(([t, n]) => `${n} ${NOUN[t][n === 1 ? 0 : 1]}`));
/** "… How many pictures go in the star row?" (from a tally chart) */
function gFromTally15(rnd: Rnd, level: Level, g: G15): Question {
  const who = pick(rnd, NAMES), r = int(rnd, 0, 3), [t, v] = g[r], b = Math.floor(v / 5), o = v % 5, why = `${b === 1 ? "1 bundle of 5 makes" : `${b} bundles of 5 make`} ${5 * b}${o ? `, and ${o} more ${o === 1 ? "makes" : "make"} ${v}` : ""}: one picture for each vote.`;
  const c: [number, string][] = [[b + o, `Each bundle is 5, not 1. ${why}`], [v - b, `The mark across a bundle counts too. ${why}`], [5 * b, `Count the marks after the bundles too. ${why}`], ...g.filter((_, j) => j !== r).map(([u, x]): [number, string] => [x, `${x} is the ${one15(u)} row. ${why}`])];
  return nq15(level, `The tally chart shows how the class voted for a favorite festival thing. ${who} makes a picture graph of it, one picture for each vote. How many pictures go in the ${one15(t)} row?`, v, c.filter(([x]) => x !== v && x > 0), `${v}. ${why}`, { pic: tallyG15(g) });
}
/** "… How many pictures does Kai draw in all?" (from a tally chart) */
function gAllTally15(rnd: Rnd, level: Level, g: G15): Question {
  const who = pick(rnd, NAMES), N = total(g.map(([, n]) => n)), why = `One picture for each vote: ${g.map(([, n]) => n).join(" + ")} = ${N}.`, r = int(rnd, 0, 3);
  return nq15(level, `The tally chart shows how the class voted for a favorite festival thing. ${who} makes a picture graph of it, one picture for each vote. How many pictures does ${who} draw in all?`, N,
    [[N - g[r][1], `The ${one15(g[r][0])} row counts too. ${why}`], [N - 1, `Count every mark once. ${why}`], [N + 10, `Check the tens again. ${why}`]], `${N}. ${why}`, { pic: tallyG15(g) });
}
/** "The class voted: … Kai has drawn three rows of the picture graph. How many pictures go in the empty row?" */
function gEmpty15(rnd: Rnd, level: Level, g: G15, byTotal: boolean): Question {
  const who = pick(rnd, NAMES), r = int(rnd, 0, 3), [t, v] = g[r], N = total(g.map(([, n]) => n)), seen = N - v, shown = g.map(([u, n], j): [Thing, number] => [u, j === r ? 0 : n]);
  const why = byTotal ? `The rows you can see make ${seen}; ${N} − ${seen} = ${v}.` : `The empty row is the ${one15(t)} row, and ${pl15(t)} got ${v} votes.`;
  const c: [number, string][] = byTotal ? [[seen, `That is the rows you can see, added. ${why}`], [N, `That is all the votes. ${why}`], ...g.filter((_, j) => j !== r).map(([u, x]): [number, string] => [x, `${x} is the ${one15(u)} row. ${why}`])]
    : [...shuffled(rnd, g.filter((_, j) => j !== r)).map(([u, x]): [number, string] => [x, `${x} is for ${pl15(u)}, a row already drawn. ${why}`]), [N, `That is all the votes. ${why}`]];
  const q = byTotal ? `${N} children voted for a favorite festival thing. ${who} has drawn three rows of the picture graph. How many pictures go in the empty row?`
    : `The class voted: ${gvotes15(shuffled(rnd, g))}. ${who} has drawn three rows of the picture graph. How many pictures go in the empty row?`;
  return nq15(level, q, v, c, `${v}. ${why}`, { pic: gpic15(shown) });
}
/** "The class voted: … Kai drew this picture graph. Which row is wrong?" */
function gWrong15(rnd: Rnd, level: Level, g: G15): Question {
  const who = pick(rnd, NAMES), r = int(rnd, 0, 3), [t, v] = g[r], k = pick(rnd, v > 2 ? [1, -1, 2, -2] : [1, 2]), shown = g.map(([u, n], j): [Thing, number] => [u, j === r ? n + k : n]);
  const why = `${cap(pl15(t))} got ${v} votes, but the row has ${v + k} pictures.`;
  return textQ(level, `The class voted: ${gvotes15(g)}. ${who} drew this picture graph. Which row is wrong?`, cap(pl15(t)),
    g.filter((_, j) => j !== r).map(([u, n]) => [cap(pl15(u)), `The ${one15(u)} row has ${n} pictures, its number of votes. ${why}`]), `${cap(pl15(t))}. ${why}`, { pic: gpic15(shown) });
}
/** "Lanterns got 8 votes. Coins got 3 more votes than lanterns. Hearts got 5 fewer votes than coins. How many pictures go in the heart row?" */
function gClues15(rnd: Rnd, level: Level): Question {
  const [A, B, Cn] = some12(rnd, VOTE15, 3);
  return re9(() => {
    const a = int(rnd, 4, 9), k1 = int(rnd, 2, 6), up = rnd() < 0.5, b = up ? a + k1 : a - k1, k2 = int(rnd, 2, 6), up2 = !up, c = up2 ? b + k2 : b - k2;
    if (b < 2 || b > 12 || c < 2 || c > 12 || c === a) return undefined;
    const w = (k: number, u: boolean) => `${k} ${u ? "more" : "fewer"}`, why = `${cap(pl15(B))}: ${a} ${up ? "+" : "−"} ${k1} = ${b}. ${cap(pl15(Cn))}: ${b} ${up2 ? "+" : "−"} ${k2} = ${c}.`;
    return nq15(level, `${cap(pl15(A))} got ${a} votes. ${cap(pl15(B))} got ${w(k1, up)} votes than ${pl15(A)}. ${cap(pl15(Cn))} got ${w(k2, up2)} votes than ${pl15(B)}. How many pictures go in the ${one15(Cn)} row?`, c,
      [[up2 ? a + k2 : a - k2, `Start from ${pl15(B)}, not ${pl15(A)}. ${why}`], [up2 ? b - k2 : b + k2, `"${w(k2, up2)}" was read the wrong way round. ${why}`], [b, `${b} is the ${one15(B)} row. ${why}`]].filter(([x]) => (x as number) > 0) as [number, string][], `${c}. ${why}`);
  });
}
// reading picture graphs and bar graphs: the same questions for rows of pictures and for bars
type K15 = { names: string[]; rows: string[]; vals: number[]; pic: CountPic; lead: string; what: string };
const kG15 = (g: G15): K15 => ({ names: g.map(([t]) => pl15(t)), rows: g.map(([t]) => one15(t)), vals: g.map(([, n]) => n), pic: gpic15(g), lead: leadG15, what: "festival thing" });
const kB15 = (d: D15, by: number, o: { across?: boolean; ask?: number } = {}): K15 => ({ names: d.labels.map(lw15), rows: d.labels.map(lw15), vals: d.vals, pic: bars15(d, by, o), lead: leadB15(d), what: d.what });
/** "How many children voted for stars?" */
function kRead15(rnd: Rnd, level: Level, K: K15): Question {
  const r = int(rnd, 0, K.vals.length - 1), v = K.vals[r], why = K.pic.kind === "graph" ? `Count the pictures in the ${K.rows[r]} row: ${v}.` : `The ${K.names[r]} bar ends at ${v}.`;
  return nq15(level, `${K.lead} How many children voted for ${K.names[r]}?`, v, [...shuffled(rnd, K.vals.filter((_, j) => j !== r)).map((x): [number, string] => [x, `${x} is for another ${K.what}. ${why}`]), [v + 1, `Count each one once. ${why}`]], `${v}. ${why}`, { pic: K.pic });
}
/** "Which got the most (fewest) votes?" */
function kMost15(_rnd: Rnd, level: Level, K: K15, most: boolean): Question {
  const v = most ? Math.max(...K.vals) : Math.min(...K.vals), r = K.vals.indexOf(v), why = `${cap(listing(K.names.map((n, i) => `${n} ${K.vals[i]}`)))}: the ${most ? "most" : "fewest"} is ${v}, ${K.names[r]}.`;
  return textQ(level, `${K.lead} Which ${K.what} got the ${most ? "most" : "fewest"} votes?`, cap(K.names[r]), K.names.filter((_, j) => j !== r).map((n) => [cap(n), `${cap(n)} got ${K.vals[K.names.indexOf(n)]} votes. ${why}`]), `${cap(K.names[r])}. ${why}`, { pic: K.pic });
}
/** "How many children voted in all?" */
function kAll15(rnd: Rnd, level: Level, K: K15): Question {
  const N = total(K.vals), r = int(rnd, 0, K.vals.length - 1), why = `Add every ${K.pic.kind === "graph" ? "row" : "bar"}: ${K.vals.join(" + ")} = ${N}.`;
  return nq15(level, `${K.lead} How many children voted in all?`, N, [[N - K.vals[r], `The votes for ${K.names[r]} count too. ${why}`], [K.vals.length, `That counts the kinds, not the votes. ${why}`], [Math.max(...K.vals), `That is only the biggest. ${why}`], [N + 10, `Check the tens again. ${why}`]], `${N}. ${why}`, { pic: K.pic });
}
/** "How many more children voted for stars than for coins?" (or fewer) */
function kCmp15(rnd: Rnd, level: Level, K: K15, more: boolean): Question {
  const [x, y] = re9(() => { const z = some12(rnd, [0, 1, 2, 3].slice(0, K.vals.length), 2); return Math.abs(K.vals[z[0]] - K.vals[z[1]]) >= 2 ? z : undefined; }), [p, q] = K.vals[x] > K.vals[y] ? [x, y] : [y, x], n = K.vals[p] - K.vals[q], why = `${cap(K.names[p])} ${K.vals[p]}, ${K.names[q]} ${K.vals[q]}: ${K.vals[p]} − ${K.vals[q]} = ${n}.`;
  const Q = more ? `How many more children voted for ${K.names[p]} than for ${K.names[q]}?` : `How many fewer children voted for ${K.names[q]} than for ${K.names[p]}?`;
  return nq15(level, `${K.lead} ${Q}`, n, [[K.vals[p] + K.vals[q], `Compare; do not add. ${why}`], [K.vals[p], `That is all the ${K.names[p]}. ${why}`], [K.vals[q], `That is all the ${K.names[q]}. ${why}`]], `${n}. ${why}`, { pic: K.pic });
}
/** "How many children did not vote for swimming?" */
function kNot15(rnd: Rnd, level: Level, K: K15): Question {
  const r = int(rnd, 0, K.vals.length - 1), rest = K.vals.filter((_, j) => j !== r), n = total(rest), why = `Add the others: ${rest.join(" + ")} = ${n}.`;
  return nq15(level, `${K.lead} How many children did not vote for ${K.names[r]}?`, n, [[K.vals[r], `${K.vals[r]} did vote for ${K.names[r]}. ${why}`], [n + K.vals[r], `That is every child. ${why}`], [n - rest[0], `Add all the others. ${why}`]], `${n}. ${why}`, { pic: K.pic });
}
/** "How many more children voted for lanterns and stars together than for coins and hearts together?" */
function kTwoTwo15(rnd: Rnd, level: Level, K: K15): Question {
  return re9(() => {
    const [a, b, c, e] = shuffled(rnd, [0, 1, 2, 3]), s1 = K.vals[a] + K.vals[b], s2 = K.vals[c] + K.vals[e], n = s1 - s2, N = (i: number) => K.names[i];
    if (n < 2) return undefined;
    const why = `${cap(N(a))} and ${N(b)}: ${K.vals[a]} + ${K.vals[b]} = ${s1}. ${cap(N(c))} and ${N(e)}: ${K.vals[c]} + ${K.vals[e]} = ${s2}. Then ${s1} − ${s2} = ${n}.`;
    return nq15(level, `${K.lead} How many more children voted for ${N(a)} and ${N(b)} together than for ${N(c)} and ${N(e)} together?`, n,
      [[s1, `That is only the first two together. ${why}`], [s2, `That is only the last two together. ${why}`], [Math.abs(K.vals[a] - K.vals[c]), `Compare the pairs, not one ${K.what} each. ${why}`], [s1 + s2, `Compare; do not add. ${why}`]], `${n}. ${why}`, { pic: K.pic });
  });
}
/** "How many more children must vote for hearts so that hearts have as many votes as lanterns and coins together?" */
function kNeed15(rnd: Rnd, level: Level, K: K15): Question {
  return re9(() => {
    const [a, b, c] = shuffled(rnd, [0, 1, 2, 3]), s = K.vals[a] + K.vals[b], n = s - K.vals[c], N = (i: number) => K.names[i];
    if (n < 2) return undefined;
    const why = `${cap(N(a))} and ${N(b)} together: ${K.vals[a]} + ${K.vals[b]} = ${s}. From ${K.vals[c]} to ${s} is ${n}.`;
    return nq15(level, `${K.lead} How many more votes would ${N(c)} need to have as many as ${N(a)} and ${N(b)} together?`, n,
      [[s, `That is ${N(a)} and ${N(b)} together; now compare. ${why}`], [Math.abs(K.vals[a] - K.vals[c]), `The votes for ${N(b)} count too. ${why}`], [s + K.vals[c], `Compare; do not add. ${why}`]], `${n}. ${why}`, { pic: K.pic });
  });
}
/** "How many more children voted for soccer and tennis together than for swimming?" */
function kTwoOne15(rnd: Rnd, level: Level, K: K15): Question {
  return re9(() => {
    const [a, b, c] = shuffled(rnd, [0, 1, 2, 3]), s = K.vals[a] + K.vals[b], n = s - K.vals[c], N = (i: number) => K.names[i];
    if (n < 2) return undefined;
    const why = `${cap(N(a))} and ${N(b)}: ${K.vals[a]} + ${K.vals[b]} = ${s}. Then ${s} − ${K.vals[c]} = ${n}.`;
    return nq15(level, `${K.lead} How many more children voted for ${N(a)} and ${N(b)} together than for ${N(c)}?`, n,
      [[s, `That is the two together; now compare. ${why}`], [Math.abs(K.vals[a] - K.vals[c]), `The votes for ${N(b)} count too. ${why}`], [s + K.vals[c], `Compare; do not add. ${why}`]], `${n}. ${why}`, { pic: K.pic });
  });
}
/** "Which sentence about the bar graph is true?" */
function kTrue15(rnd: Rnd, level: Level, K: K15): Question {
  const [x, y] = some12(rnd, [0, 1, 2, 3], 2), [p, q] = K.vals[x] > K.vals[y] ? [x, y] : [y, x], n = K.vals[p] - K.vals[q], N = total(K.vals), [s, t] = some12(rnd, [0, 1, 2, 3], 2);
  const v = (k: number) => (k === 1 ? "1 more vote" : `${k} more votes`), why = `${cap(listing(K.names.map((m, i) => `${m} ${K.vals[i]}`)))}.`, right = `${cap(K.names[p])} got ${v(n)} than ${K.names[q]}.`;
  return textQ(level, `${K.lead} Which sentence about the ${K.pic.kind === "graph" ? "picture graph" : "bar graph"} is true?`, right, shuffled(rnd, [
    [`${cap(K.names[q])} got ${v(n)} than ${K.names[p]}.`, `${cap(K.names[q])} got fewer votes, not more. ${why}`],
    [`${cap(K.names[p])} got ${v(n + 1)} than ${K.names[q]}.`, `${K.vals[p]} − ${K.vals[q]} = ${n}, not ${n + 1}. ${why}`],
    [`${cap(K.names[s])} and ${K.names[t]} got the same number of votes.`, `No two ${K.pic.kind === "graph" ? "rows" : "bars"} are the same. ${why}`],
    [`${N + 2} children voted in all.`, `${K.vals.join(" + ")} = ${N}. ${why}`],
  ] as [string, string][]), `${right} ${K.vals[p]} − ${K.vals[q]} = ${n}.`, { pic: K.pic });
}
/** "Then 4 more children vote for tennis. Which sport has the most votes now?" */
function kThen15(rnd: Rnd, level: Level, K: K15): Question {
  const top = Math.max(...K.vals);
  return re9(() => {
    const r = int(rnd, 0, 3), c = K.vals[r], k = int(rnd, 2, 6), now = K.vals.map((x, j) => (j === r ? x + k : x)), best = Math.max(...now);
    if (c === top || now.filter((x) => x === best).length > 1 || c + k > top + 4) return undefined;
    const b = now.indexOf(best), why = `${cap(K.names[r])} now: ${c} + ${k} = ${c + k}. The most is ${best}, ${K.names[b]}.`;
    return textQ(level, `${K.lead} Then ${k} more children vote for ${K.names[r]}. Which ${K.what} has the most votes now?`, cap(K.names[b]),
      K.names.filter((_, j) => j !== b).map((m) => [cap(m), `${cap(m)} ${m === K.names[r] ? "now has" : "has"} ${now[K.names.indexOf(m)]}. ${why}`]), `${cap(K.names[b])}. ${why}`, { pic: K.pic });
  });
}
/** "30 children voted in all. The running bar is not drawn. How many children voted for running?" */
function kRest15(rnd: Rnd, level: Level, d: D15, by: number): Question {
  const r = int(rnd, 0, 3), v = d.vals[r], L = lw15(d.labels[r]), N = total(d.vals), seen = N - v, why = `The bars you can see make ${seen}; ${N} − ${seen} = ${v}.`;
  return nq15(level, `${leadB15(d)} ${N} children voted in all. The ${L} bar is not drawn. How many children voted for ${L}?`, v,
    [[seen, `That is the bars you can see, added. ${why}`], [N, `That is all the votes. ${why}`], ...d.vals.filter((_, j) => j !== r).map((x): [number, string] => [x, `${x} is another bar. ${why}`])], `${v}. ${why}`, { pic: bars15(d, by, { ask: r }) });
}
/** "Which two sports together got as many votes as swimming?" (five bars, one pair of the other four makes it) */
function kPair15(rnd: Rnd, level: Level): Question {
  return re9(() => {
    const d = data15(rnd, 2, 18, 5), N = d.labels.map(lw15), r = d.vals.indexOf(Math.max(...d.vals)), o = [0, 1, 2, 3, 4].filter((j) => j !== r);
    const pairs = o.flatMap((a, i) => o.slice(i + 1).map((b) => [a, b])), ok = pairs.filter(([a, b]) => d.vals[a] + d.vals[b] === d.vals[r]);
    if (ok.length !== 1 || d.vals.some((x, j) => j !== r && x < 3)) return undefined;
    const P = (p: number[]) => `${cap(N[p[0]])} and ${N[p[1]]}`, S = (p: number[]) => `${d.vals[p[0]]} + ${d.vals[p[1]]} = ${d.vals[p[0]] + d.vals[p[1]]}`;
    const why = `${cap(N[r])} got ${d.vals[r]}: ${P(ok[0]).toLowerCase()}, ${S(ok[0])}.`;
    return textQ(level, `${leadB15(d)} Which two ${d.whats} together got as many votes as ${N[r]}?`, P(ok[0]),
      shuffled(rnd, pairs.filter((p) => p !== ok[0])).map((p) => [P(p), `${P(p)}: ${S(p)}, not ${d.vals[r]}. ${why}`]), `${P(ok[0])}. ${why}`, { pic: bars15(d, 2) });
  });
}

// ---- which graph is correct? (clues; four graphs as the answers) ----
type Clue15 = { q: string; vals: number[]; check: string; extra: number[][] };
/** Three numbers from lo to hi and the clue sentences that give them, by form: 0 the list (in a mixed order), 1 one "as
 * many as", 2 one "more/fewer than", 3 the rest of a total, 4 a chain of two, 5 "as many as two together" after a
 * "fewer than"; `nm` names a kind, `got` makes "Stars got 7 votes.". */
function clueVals15(rnd: Rnd, form: number, lo: number, hi: number, nm: (i: number) => string): Clue15 {
  const got = (i: number, x: number) => `${cap(nm(i))} got ${x} ${x === 1 ? "vote" : "votes"}.`, w = (k: number) => (k > 0 ? `${k} more` : `${-k} fewer`), sg = (k: number) => (k > 0 ? `+ ${k}` : `− ${-k}`);
  return re9(() => {
    const [a, b, e] = shuffled(rnd, [0, 1, 2]), v = [0, 1, 2].map(() => int(rnd, lo, hi)), set = (i: number, x: number) => v.map((y, j) => (j === i ? x : y));
    if (form === 1) v[e] = v[a];
    if (form === 5) { v[b] = v[a] - int(rnd, 2, 5); v[e] = v[a] + v[b]; }
    if (v.some((x) => x < lo || x > hi) || new Set(v).size !== (form === 1 ? 2 : 3)) return undefined;
    const k = v[e] - v[a], k1 = v[b] - v[a], k2 = v[e] - v[b];
    if (form === 0) return { q: `The class voted: ${listing(shuffled(rnd, [0, 1, 2]).map((i) => `${v[i]} for ${nm(i)}`))}.`, vals: v, check: "Find each kind's number in the list.", extra: [] };
    if (form === 1) return { q: `${got(a, v[a])} ${got(b, v[b])} ${cap(nm(e))} got as many votes as ${nm(a)}.`, vals: v, check: `${cap(nm(e))}: the same as ${nm(a)}, ${v[a]}.`, extra: [set(e, v[b])] };
    if (form === 2) return Math.abs(k) < 2 ? undefined : { q: `${got(a, v[a])} ${got(b, v[b])} ${cap(nm(e))} got ${w(k)} votes than ${nm(a)}.`, vals: v, check: `${cap(nm(e))}: ${v[a]} ${sg(k)} = ${v[e]}.`, extra: [set(e, v[a] - k), set(e, Math.abs(k))] };
    if (form === 3) return { q: `${total(v)} children voted. ${got(a, v[a])} ${got(b, v[b])} The rest voted for ${nm(e)}.`, vals: v, check: `${cap(nm(e))}: ${total(v)} − ${v[a]} − ${v[b]} = ${v[e]}.`, extra: [set(e, v[a] + v[b]), set(e, v[e] + 1)] };
    if (form === 4) return Math.abs(k1) < 2 || Math.abs(k2) < 2 ? undefined : { q: `${got(a, v[a])} ${cap(nm(b))} got ${w(k1)} votes than ${nm(a)}. ${cap(nm(e))} got ${w(k2)} votes than ${nm(b)}.`, vals: v,
      check: `${cap(nm(b))}: ${v[a]} ${sg(k1)} = ${v[b]}. ${cap(nm(e))}: ${v[b]} ${sg(k2)} = ${v[e]}.`, extra: [set(e, v[a] + k2), set(e, v[b] - k2)] };
    return { q: `${got(a, v[a])} ${cap(nm(b))} got ${w(k1)} votes than ${nm(a)}. ${cap(nm(e))} got as many votes as ${nm(a)} and ${nm(b)} together.`, vals: v,
      check: `${cap(nm(b))}: ${v[a]} ${sg(k1)} = ${v[b]}. ${cap(nm(e))}: ${v[a]} + ${v[b]} = ${v[e]}.`, extra: [set(e, v[a] - v[b]), set(e, v[a])] };
  });
}
/** "… Which picture graph is correct?" (four picture graphs, each picture 1 vote) */
function gPick15(rnd: Rnd, level: Level, form: number, hi: number): Question {
  const ts = ((k3) => VOTE15.filter((t) => k3.includes(t)))(some12(rnd, VOTE15, 3)), C15 = clueVals15(rnd, form, 2, hi, (i) => pl15(ts[i]));
  const g = (v: number[]): G15 => ts.map((t, i) => [t, v[i]]), opts: Opt[] = [{ label: gLab15(g(C15.vals)), pic: gpic15(g(C15.vals), false), ok: true, why: `Every row has one picture for each vote. ${C15.check}` }];
  for (const v of nearV15(rnd, C15.vals, 9, C15.extra)) {
    if (opts.length === 4) break;
    const lab = gLab15(g(v)), i = v.findIndex((x, j) => x !== C15.vals[j]);
    if (i < 0 || opts.some((o) => o.label === lab)) continue;
    opts.push({ label: lab, pic: gpic15(g(v), false), ok: false, why: `This graph has ${v[i]} in the ${one15(ts[i])} row, but ${pl15(ts[i])} got ${C15.vals[i]} votes. ${C15.check}` });
  }
  return pickOne(rnd, level, `${C15.q} Which picture graph is correct?`, opts);
}
/** "… Which bar graph is correct?" (four bar graphs lying across) */
function bPick15(rnd: Rnd, level: Level, form: number, lo: number, hi: number, by: number): Question {
  const d = data15(rnd, lo, hi, 3), C15 = clueVals15(rnd, form, lo, hi, (i) => lw15(d.labels[i]));
  return barsPick15(rnd, level, `${C15.q} Which bar graph is correct?`, { ...d, vals: C15.vals }, by, C15.check, C15.extra);
}

const T15 = {
  // 15-1
  lpRead: (rnd: Rnd): Question[] => six((i, level) => [lpAt15, lpMost15, lpAll15, lpLonger15, lpSpread15, lpMoreLess15][i](rnd, level, plot15(rnd, lv(i)))),
  // 15-2
  lpMake: (rnd: Rnd): Question[] => six((i, level) => [lpFromList15, lpScale15, (r: Rnd, l: Level) => lpPick15(r, l, plot15(r, 1, 3, 5)), lpNeeds15, lpMiss15, (r: Rnd, l: Level) => lpWrong15(r, l, plot15(r, 1))][i](rnd, level, plot15(rnd, lv(i)))),
  // 15-3
  barTable: (rnd: Rnd): Question[] => six((i, level) => [
    () => barRead15(rnd, level, data15(rnd, 2, 10), 1, false),
    () => { const d = data15(rnd, 2, 10, 3), who = pick(rnd, NAMES); return barsPick15(rnd, level, `${who}'s table of votes for a favorite ${d.what}: ${votes15(d)}. Which bar graph shows the same votes?`, d, 1, "Check each bar against the table."); },
    () => tabWrong15(rnd, level, data15(rnd, 3, 17), 2),
    () => tallyNum15(rnd, level, data15(rnd, 6, 16), "turns it into a table. Which number goes next to @ in the table?"),
    () => barRead15(rnd, level, re9(() => { const d = data15(rnd, 5, 19); return d.vals.filter((x) => x % 2).length >= 2 ? d : undefined; }), 2, rnd() < 0.5),
    () => tabMiss15(rnd, level, data15(rnd, 6, 18)),
  ][i]()),
  barMake: (rnd: Rnd): Question[] => six((i, level) => [
    () => tallyNum15(rnd, level, data15(rnd, 3, 12), "makes a bar graph of it. Up to which number does the # bar go?"),
    () => { const d = data15(rnd, 2, 10, 3), who = pick(rnd, NAMES); return barsPick15(rnd, level, `The class voted for a favorite ${d.what}: ${votes15(d)}. ${who} draws a bar graph. Which bar graph is correct?`, d, 1, "Check each bar against the votes."); },
    () => barWrong15(rnd, level, data15(rnd, 3, 16), 2),
    () => { const d = re9(() => { const x = data15(rnd, 3, 17, 3); return x.vals.filter((v) => v % 2).length >= 2 ? x : undefined; }), who = pick(rnd, NAMES); return barsPick15(rnd, level, `The class voted for a favorite ${d.what}: ${votes15(d)}. ${who} draws a bar graph. Which bar graph is correct?`, d, 2, "An odd number ends halfway between two numbers on the scale."); },
    () => barRest15(rnd, level, data15(rnd, 5, 18), 2),
    () => barClues15(rnd, level, 18),
  ][i]()),
  // 15-4
  gMake: (rnd: Rnd): Question[] => six((i, level) => [
    () => gFromTally15(rnd, level, gdata15(rnd, 3, 12)), () => gEmpty15(rnd, level, gdata15(rnd, 3, 8), false),
    () => gWrong15(rnd, level, gdata15(rnd, 4, 10)), () => gAllTally15(rnd, level, gdata15(rnd, 4, 11)),
    () => gEmpty15(rnd, level, gdata15(rnd, 5, 12), true), () => gClues15(rnd, level),
  ][i]()),
  gRead: (rnd: Rnd): Question[] => six((i, level) => { const K = kG15(gdata15(rnd, ...([[3, 8], [4, 10], [5, 12]] as [number, number][])[lv(i)]));
    return [() => kRead15(rnd, level, K), () => kMost15(rnd, level, K, false), () => kAll15(rnd, level, K), () => kCmp15(rnd, level, K, true), () => kTwoTwo15(rnd, level, K), () => kNeed15(rnd, level, K)][i](); }),
  // 15-5
  bRead1: (rnd: Rnd): Question[] => six((i, level) => [
    () => kRead15(rnd, level, kB15(data15(rnd, 2, 10), 1)), () => kMost15(rnd, level, kB15(data15(rnd, 2, 10), 1), true),
    () => kAll15(rnd, level, kB15(data15(rnd, 3, 12), 2)), () => kCmp15(rnd, level, kB15(data15(rnd, 3, 14), 2), true),
    () => kNot15(rnd, level, kB15(data15(rnd, 5, 18), 2, { across: true })), () => kCmp15(rnd, level, kB15(data15(rnd, 5, 19), 2, { across: true }), false),
  ][i]()),
  // 15-6
  gWhich: (rnd: Rnd): Question[] => six((i, level) => gPick15(rnd, level, [0, 1, 2, 3, 4, 5][i], 9)),
  bWhich: (rnd: Rnd): Question[] => six((i, level) => [() => bPick15(rnd, level, 0, 2, 10, 1), () => bPick15(rnd, level, 1, 2, 10, 1), () => bPick15(rnd, level, 2, 3, 16, 2),
    () => bPick15(rnd, level, 3, 3, 16, 2), () => bPick15(rnd, level, 4, 3, 18, 2), () => bPick15(rnd, level, 5, 3, 18, 2)][i]()),
  bRead2: (rnd: Rnd): Question[] => six((i, level) => [
    () => kTrue15(rnd, level, kB15(data15(rnd, 2, 10), 1)), () => kThen15(rnd, level, kB15(data15(rnd, 2, 10), 1)),
    () => kRest15(rnd, level, data15(rnd, 4, 16), 2), () => kTwoOne15(rnd, level, kB15(data15(rnd, 4, 16), 2)),
    () => kNeed15(rnd, level, kB15(data15(rnd, 5, 18), 2, { across: true })), () => kPair15(rnd, level),
  ][i]()),
};

// ---- Topic 15 introductions (examples with kites, boats, drums and fans, and lengths past 20: never a question's) ----
const LP15I: IntroPart = { heading: "Line plots", text: "A line plot shows measured lengths. The number line holds the lengths, and each X is one thing measured, over its length. Count the X's over a number to see how many things have that length; count every X for how many in all." };
const LPQ15I: IntroPart = { heading: "Questions about a line plot", text: "The most common length has the tallest column. Longer than a length: add the X's to its right, not the ones over it; shorter: to its left. The first and last X's are the shortest and longest (not the ends of the line): subtract them to compare. Two groups: add each, then compare." };
const LPMK15I: IntroPart = { heading: "Making a line plot", text: "Draw a number line from the shortest length to the longest, with every whole number between them. Put one X over each length in the list. Check each length: the list and its column must have the same number." };
const LPMS15I: IntroPart = { heading: "Missing or wrong X's", text: "X's rubbed out: take the X's you can see from the number measured. A mistake or a missing X: compare each length's count in the list with its column." };
const BAR15I: IntroPart = { heading: "Bar graphs", text: "A bar graph has one bar for each kind; read where the bar ends on the scale. When the scale counts by 2, a bar ending halfway between two numbers shows the odd number between them." };
const TAB15I: IntroPart = { heading: "Tables and tally charts", text: "A table gives each kind its number. A tally chart uses marks: each bundle is 5, then count on by ones. A bar graph, a table and a tally chart of the same votes show the same number for each kind." };
const MKB15I: IntroPart = { heading: "Making a bar graph", text: "Write the kinds along one side and a scale along the other, from 0 to past the biggest number. Draw each bar to its number, then check every bar against the votes. A missing bar: the total take away the bars you see." };
const PG15I: IntroPart = { heading: "Picture graphs with a key", text: "The key tells what one picture stands for: here, 1 vote. Each row is one kind: one picture for each vote, lined up so the rows can be compared. A missing row: the total take away the rows you see." };
const ASK15I: IntroPart = { heading: "Questions about data", text: "In all: add every row or bar. How many more or fewer: take the smaller from the bigger. Did not vote for one kind: add all the others. The most or fewest: the longest or shortest row or bar." };
const TWO15I: IntroPart = { heading: "Two steps", text: "First add two kinds together, then compare with another kind or pair. To make one kind as big as two others together: add the two, then count on from the smaller number. Check a sentence by working out its numbers." };
const CLUE15I: IntroPart = { heading: "Clues", text: "\"4 more than\" means add 4; \"4 fewer than\" means take 4 away. \"As many as\" means the same number. \"The rest\" means the total take away the others. Work out each kind first, then check every row or bar of each graph." };

const T15I = {
  lpRead: [LP15I, LPQ15I, ex("Shoes of 20 to 25 centimeters with 2, 4, 3, 1, 0 and 2 X's: **12 shoes in all**, and the tallest column is over 22. Longer than 22: the X's over 23 and 25, **3 shoes**. The first X is over 20 and the last over 25: **5 centimeters apart**.")],
  lpMake: [LPMK15I, LPMS15I, ex("Shoes of 24, 21, 24, 23, 21 and 24 centimeters: a line from 21 to 24, **three X's over 24**, two over 21, one over 23 and none over 22.")],
  barTable: [BAR15I, TAB15I, ex("A kite bar that ends halfway between 20 and 22 is **21 kites** in the table. A tally of 4 bundles and 3 marks is 20 and 3 more: **23 boats**.")],
  barMake: [MKB15I, TAB15I, ex("Kites got 21 votes and boats 4 fewer than kites, so **the boat bar ends at 17**. With 40 votes in all and 33 already drawn, **the last bar ends at 7**.")],
  gMake: [PG15I, TAB15I, ex("Kites got 13 votes: a tally of 2 bundles and 3 marks, so **13 pictures in the kite row**. With 45 votes in all and 38 drawn, **7 pictures go in the empty row**.")],
  gRead: [PG15I, ASK15I, TWO15I, ex("Kites 13, boats 11, drums 6 and fans 9: **39 votes in all**. Kites and boats make 24, drums and fans make 15: **9 more votes**.")],
  bRead1: [BAR15I, ASK15I, ex("Kites 21, boats 14 and drums 17: **52 votes in all**, kites got **7 more votes than boats**, and **35 children did not vote for drums**.")],
  gWhich: [CLUE15I, PG15I, ex("Kites got 13 votes and boats 4 more than kites: **17 pictures in the boat row**. With 40 votes and 31 for the others, the rest is **9 pictures**.")],
  bWhich: [CLUE15I, BAR15I, ex("Kites got 21 votes, boats as many as kites, and drums 5 fewer than boats: **the drum bar ends at 16**. Then check each graph bar by bar.")],
  bRead2: [BAR15I, TWO15I, ex("Kites 21, boats 14, drums 17 and fans 7: **boats and fans together got as many votes as kites**. Kites and boats make 35, so **drums need 18 more votes**.")],
};
/** US introductions of 15.1.1 and 15.2.1 (owner, 11 Dec 2026): sticks in inches. */
const T15U: Record<"lpRead" | "lpMake", IntroPart[]> = {
  lpRead: [LP15I, LPQ15I, ex("Sticks of 6 to 11 inches with 2, 4, 3, 1, 0 and 2 X's: **12 sticks in all**, and the tallest column is over 8. Longer than 8: the X's over 9 and 11, **3 sticks**. The first X is over 6 and the last over 11: **5 inches apart**.")],
  lpMake: [LPMK15I, LPMS15I, ex("Sticks of 9, 6, 9, 8, 6 and 9 inches: a line from 6 to 9, **three X's over 9**, two over 6, one over 8 and none over 7.")],
};

/** The chapters of Topic 15, in course order. */
export const CHAPTERS: GkChapter[] = [
  both(C("15.1.1", T15I.lpRead, T15.lpRead), "metric", T15U.lpRead),
  both(C("15.2.1", T15I.lpMake, T15.lpMake), "metric", T15U.lpMake),
  C("15.3.1", T15I.barTable, T15.barTable),
  C("15.3.2", T15I.barMake, T15.barMake),
  C("15.4.1", T15I.gMake, T15.gMake),
  C("15.4.2", T15I.gRead, T15.gRead),
  C("15.5.1", T15I.bRead1, T15.bRead1),
  C("15.6.1", T15I.gWhich, T15.gWhich),
  C("15.6.2", T15I.bWhich, T15.bWhich),
  C("15.6.3", T15I.bRead2, T15.bRead2),
];
