// Grade 6 Topic 8 (Display, Describe, and Summarize Data): every question's answer worked out again from its words, its list or
// its picture, every mistake checked to be wrong, and every worked line in a correction checked (test/math-g6.test.ts).
// Nothing is taken from the generators: the measures are calculated here in an own way, a table, a histogram and a box plot are read
// from their numbers, and a sentence is judged by what it says. Exactly the right answer may pass.
import { expect } from "vitest";
import type { Question } from "../../src/math/course";
import type { CountPic } from "../../src/render/art-count";
import { clean, near, worked } from "./check03";

type Ok = (o: string) => boolean;
type M = (string | undefined)[];
type Rule = [RegExp, (m: M, q: Question) => Ok];
type L = number[];
const n = Number, abs = Math.abs, sum = (l: L) => l.reduce((a, b) => a + b, 0);
const NUM = "(\\d+(?:\\.\\d+)?)", LST = "(\\d+(?:\\.\\d+)?(?:, (?:and )?\\d+(?:\\.\\d+)?)+)", HD = "[A-Z][A-Za-z ,-]+", ORD = "(?:In order|From least to greatest)";
/** "#" a number, "&" a list, "<h>" the head of a list, "<o>" in order, "[w]" words; "?" is a question mark */
const X = (s: string) => new RegExp(`^(?:${s.replace(/\?/g, "\\?").replace(/\./g, "\\.").replace(/\$/g, "\\$").replace(/%/g, "%").replace(/#/g, NUM).replace(/&/g, LST).replace(/<h>/g, HD).replace(/<o>/g, ORD).replace(/\[w\]/g, "([a-z -]+)")})$`);
const nums = (t: string) => (t.match(/\d+(?:\.\d+)?/g) ?? []).map(n), g1 = (m: M) => m.slice(1).filter((x) => x !== undefined) as string[];
const val = (o: string) => { expect(/^\d+(\.\d+)?$/.test(o), `a number: ${o}`).toBe(true); return n(o); };
const eq = (x: number): Ok => { expect(Number.isFinite(x) && x > 0, `a value to look for: ${x}`).toBe(true); return (o) => near(val(o), x); };
const cnt = (x: number): Ok => { expect(near(x, Math.round(x)), `${x} things`).toBe(true); return eq(Math.round(x)); };
const pct = (x: number): Ok => (o) => { expect(/^\d+(\.\d+)?%$/.test(o), `a percent: ${o}`).toBe(true); return near(n(o.slice(0, -1)), x); };
const is = (t: string): Ok => (o) => o === t;

// ---- measures, calculated by taking the ends away ----
const inOrder = (l: L) => Array.from(l).sort((a, b) => a - b);
const median = (l: L): number => { let s = inOrder(l); while (s.length > 2) s = s.slice(1, -1); return sum(s) / s.length; };
const mean = (l: L) => sum(l) / l.length, range = (l: L) => Math.max(...l) - Math.min(...l);
const often = (l: L) => { const t = new Map<number, number>(); for (const v of l) t.set(v, (t.get(v) ?? 0) + 1); return t; };
const mode = (l: L) => { const t = often(l), m = Math.max(...t.values()), k = [...t].filter(([, c]) => c === m); return m > 1 && k.length === 1 ? k[0][0] : NaN; };
const quart = (l: L): [number, number] => { const s = inOrder(l), k = Math.floor(s.length / 2); return [median(s.slice(0, k)), median(s.slice(s.length - k))]; };
/** the quartiles with the median in both halves: not an option when they differ */
const quart2 = (l: L): [number, number] => { const s = inOrder(l), k = Math.ceil(s.length / 2); return [median(s.slice(0, k)), median(s.slice(s.length - k))]; };
const iqr = (l: L) => { const [a, b] = quart(l); return b - a; }, five = (l: L) => [Math.min(...l), quart(l)[0], median(l), quart(l)[1], Math.max(...l)];
const mad = (l: L) => { const m = mean(l); return mean(l.map((x) => abs(x - m))); };
const meas = (w: string, l: L) => ({ mean, median, mode, range } as Record<string, (l: L) => number>)[w](l);
const up = (l: L) => l.every((x, i) => !i || x >= l[i - 1]);
const noOther = (q: Question, x: number, right: number) => { if (!near(x, right)) for (const w of q.wrong) expect(near(n(clean(w.option)), x), `the other custom's quartile is a mistake: ${q.question} ${w.option}`).toBe(false); };
const third = (w: string) => (w.startsWith("third") ? 1 : 0);

// ---- pictures ----
type Pic<K extends string> = Extract<CountPic, { kind: K }>;
const pic = <K extends CountPic["kind"]>(p: CountPic | undefined, k: K): Pic<K> => { expect(p?.kind, "its picture").toBe(k); return p as Pic<K>; };
const UNITS: Record<string, string> = { cm: "centimeters", "in.": "inches", kg: "kilograms", lb: "pounds", m: "meters", yd: "yards" };
/** the title of a picture names the unit and the thing of the question */
const title = (t: string | undefined, q: Question) => { expect(t, "a title").toBeTruthy(); const u = /\((.+)\)$/.exec(t!), w = /\b(centimeters|inches|kilograms|pounds|meters|yards)\b/.exec(q.question); if (w) expect(u && UNITS[u[1]], `the unit of ${t}`).toBe(w[1]); for (const [a, b] of [["nests", "nest"], ["pods", "pod"], ["names", "name"], ["matches", "match"], ["tables", "table"], ["games", "game"], ["days", "day"], ["students", "student"], ["chapters", "chapter"], ["playlists", "playlist"], ["fish", "fish"], ["plants", "plant"], ["parcels", "parcel"], ["ropes", "rope"]]) if (new RegExp(`\\b${a}\\b`).test(q.question)) expect(t!.toLowerCase(), q.question).toContain(b); };
const dots = (p0: CountPic | undefined) => { const p = pic(p0, "dplot"); expect(Math.max(...p.xs), "at most 5 dots high").toBeLessThan(6); return p.xs.flatMap((k, i) => Array.from({ length: k }, () => p.from + i)); };
const D = (q: Question) => { title(pic(q.pic, "dplot").t, q); return dots(q.pic); };
type G = { lo: L; hi: L; f: L; ask?: number };
/** a table or a histogram with groups */
const table = (q: Question): G => { const p = pic(q.pic, "freq"), r = p.rows.map(([l]) => /^(\d+)–(\d+)$/.exec(l)!); const g = { lo: r.map((m) => n(m[1])), hi: r.map((m) => n(m[2])), f: p.rows.map(([, v]) => v), ask: p.ask }; g.lo.forEach((a, i) => { expect(g.hi[i] - a, "groups of one size").toBe(g.hi[0] - g.lo[0]); if (i) expect(a).toBe(g.hi[i - 1] + 1); }); return g; };
const bars = (q: Question, p = pic(q.pic, "hist")): G => { if (q.pic) title(p.t, q); for (const v of p.vals) expect((2 * v) % p.by, "a bar ends at a line or halfway").toBe(0); return { lo: p.vals.map((_, i) => p.from + i * p.w), hi: p.vals.map((_, i) => p.from + (i + 1) * p.w - 1), f: p.vals, ask: p.ask }; };
const box = (q: Question) => { const p = pic(q.pic, "bplot"); title(p.t, q); for (const b of p.boxes) { expect(b.length).toBe(5); b.forEach((v, i) => { expect(v > p.from && v < p.from + 20 * p.st && (v - p.from) % p.st === 0, "on a mark").toBe(true); if (i) expect(v).toBeGreaterThan(b[i - 1]); }); } return p.boxes; };
/** which numbers fit "more than 7", "7 or more", "under 7", "7 to 9" */
const fits = (t: string): ((x: number) => boolean) => {
  const k = nums(t);
  if (/^(more than|over) /.test(t)) return (x) => x > k[0];
  if (/^(fewer than|less than|under) /.test(t)) return (x) => x < k[0];
  if (/^at least /.test(t) || / or more/.test(t)) return (x) => x >= k[0];
  if (/^at most /.test(t)) return (x) => x <= k[0];
  if (/ to /.test(t)) return (x) => x >= k[0] && x <= k[1];
  throw new Error(`which numbers fit: ${t}`);
};
/** the frequencies of whole groups that fit; a group that fits in part is an error */
const inG = (g: G, t: string) => { const f = fits(t); return sum(g.f.filter((_, i) => { expect(f(g.lo[i]), `the group is cut: ${t}`).toBe(f(g.hi[i])); return f(g.lo[i]); })); };
const grp = (g: G, i: number) => `${g.lo[i]}–${g.hi[i]}`;
/** the group of the median: each number stands for its group */
const medGroup = (g: G) => { const l = g.f.flatMap((k, i) => Array.from({ length: k }, () => i)), m = median(l); expect(Number.isInteger(m) && l[Math.floor((l.length - 1) / 2)] === l[Math.floor(l.length / 2)], "the median lies in one group").toBe(true); return grp(g, m); };
const count = (l: L, g: string) => { const [a, b] = nums(g); return l.filter((x) => x >= a && x <= b).length; };
/** quarters of a box plot between two numbers */
const quarters = (b: L, t: string) => { const k = nums(t), at = (v: number) => { const i = b.indexOf(v); expect(i, `${v} is one of the five numbers`).toBeGreaterThan(-1); return i; }; return /^more/.test(t) ? 4 - at(k[0]) : /^(less|fewer)/.test(t) ? at(k[0]) : at(k[1]) - at(k[0]); };
const mirror = (xs: L) => xs.every((v, i) => v === xs[xs.length - 1 - i]), flat = (xs: L) => xs.every((v) => v === xs[0]);
/** the shape: the skew must be clear (mean and median, and the lighter half) */
const shape = (p0: CountPic | undefined) => { const xs = pic(p0, "dplot").xs, x = dots(p0); if (flat(xs)) return "flat"; if (mirror(xs)) return "symmetric"; const d = mean(x) - median(x), k = Math.floor(xs.length / 2), a = sum(xs.slice(0, k)), b = sum(xs.slice(xs.length - k)); expect(d !== 0 && Math.sign(a - b) === Math.sign(d) && Math.max(a, b) >= 1.8 * Math.min(a, b), `a clear tail: ${xs}`).toBe(true); return d > 0 ? "right" : "left"; };
/** an outlier: farther from its neighbor than 1.5 times the range of all the others */
const outs = (l: L) => { const s = inOrder(l), e = s.length - 1, f = (r: L, g: number) => g > 1.5 * Math.max(1, range(r)); return [...(f(s.slice(1), s[1] - s[0]) ? [s[0]] : []), ...(f(s.slice(0, e), s[e] - s[e - 1]) ? [s[e]] : [])]; };
const outlier = (l: L) => { const o = outs(l); expect(o.length, `one outlier: ${l}`).toBe(1); return o[0]; };
const without = (l: L, v: number) => { const i = l.indexOf(v); expect(i).toBeGreaterThan(-1); return l.filter((_, k) => k !== i); };
/** evenly around the middle, and nothing far away */
const evenly = (l: L) => { const s = inOrder(l), m = s[0] + s[s.length - 1]; const e = s.every((x, i) => x + s[s.length - 1 - i] === m); if (e) expect(outs(l)).toEqual([]); else outlier(l); return e; };
/** the numbers of a list with "?" */
const gap = (t: string) => t.split(", ").map((x) => (x === "?" ? NaN : n(x)));
const fill = (t: string, test: (l: L) => boolean): Ok => { const g = gap(t), i = g.findIndex(Number.isNaN); expect(g.filter(Number.isNaN).length).toBe(1); return (o) => test(g.map((x, k) => (k === i ? val(o) : x))); };
const GAP = "((?:\\d+|\\?)(?:, (?:\\d+|\\?))+)", GX = (s: string) => new RegExp(X(s.replace(/~/g, "GAPS")).source.replace(/GAPS/g, GAP));

// ---- statistical questions: many are asked, and the answers vary ----
const STAT = /^(How (old|long|tall|hot|fast|far|much|many [a-z]+) (are|do|will) (the (players on|students in|books in|dogs in|families in|visitors of|sunflowers in|teams of|days in|boys in|trees of|songs on|sixth graders|students|books on)|sixth graders|students|my classmates|players|pizzas)|How many (pages|pets|goals|apples|hours|points|sisters) (do|did|are on the trees|does each) ?(the (books|families|teams|students|farm)?|my classmates|players)|How many apples are on the trees|What do pizzas cost)/;
const isStat = (t: string) => STAT.test(t) && !/^How many (students|teams|days|houses|hours a|books|players) (are|play|does|did)/.test(t);
const VARY: [RegExp, (l: L) => boolean][] = [[/sisters/, (l) => Math.max(...l) < 4], [/sixth graders/, (l) => l.every((x) => x > 10 && x < 14)], [/hours do the students sleep/, (l) => l.every((x) => x > 5 && x < 11)], [/pages do the books/, (l) => l.every((x) => x > 100)], [/How old are the students/, (l) => Math.min(...l) > 4], [/grandparents/, (l) => Math.min(...l) > 30], [/days .* in a week/, (l) => Math.max(...l) < 8], [/covers/, (l) => Math.max(...l) < 3]];
const oneAnswer = (t: string) => /^(How many (students|sixth graders|books) (are|were)|How old is|How many (sisters|hours) does (the teacher|a day)|How many pages does the first)/.test(t);

const QT = "(first quartile|third quartile)", MD = "mean absolute deviation", W5 = "(least number|first quartile|median|third quartile|greatest number)";
const w5 = (w: string) => ["least number", "first quartile", "median", "third quartile", "greatest number"].indexOf(w);
const quartQ = (l: L, w: string, q: Question) => { const v = quart(l)[third(w)]; noOther(q, quart2(l)[third(w)], v); return eq(v); };
const iqQ = (l: L, q: Question) => { const [a, b] = quart2(l); noOther(q, b - a, iqr(l)); return eq(iqr(l)); };
const IQ = "(?:What is|Find) the interquartile range(?: of the [a-z-]+)?[?.]";
const RX = (s: string) => new RegExp(`^(?:${s.replace(/#/g, NUM).replace(/&/g, LST).replace(/<h>/g, HD).replace(/<o>/g, ORD)})$`);
/** the option pictures: the picture of each option passes or not */
const byPic = (q: Question, f: (p: CountPic) => boolean): Ok => { const o = q.optionPics!; expect(new Set(Object.values(o).map((p) => JSON.stringify(p))).size, "four different pictures").toBe(4); return (t) => f(o[t]); };

const RULES: Record<string, Rule[]> = {
  "8.1.1": [
    [/^(Which is a statistical question\?|Which question is statistical\?)$/, () => isStat],
    [/^(Which question is NOT statistical\?|Three questions are statistical\. Which one is not\?)$/, () => (o) => !isStat(o)],
    [/^\w+ (?:asks|writes): "(.+\?)" (Which change makes it a statistical question|How can it become a statistical question)\?$/, (m) => { expect(isStat(m[1]!)).toBe(false); return isStat; }],
    [X("Someone collected these answers: &. What was the question?|The answers are &. Which question fits?"), (m) => { const l = nums(g1(m)[0]); expect(l.length).toBe(7); return (o) => { if (oneAnswer(o)) return false; const v = VARY.filter(([r]) => r.test(o)); expect(v.length, `a question this test does not know: ${o}`).toBeGreaterThan(0); return v.every(([, f]) => f(l)); }; }],
    [/^A: (.+\?) B: (.+\?) C: (.+\?) D: (.+\?) Which two (?:questions )?are statistical\?$/, (m) => { const s = [1, 2, 3, 4].filter((i) => isStat(m[i]!)).map((i) => "ABCD"[i - 1]); expect(s.length, m[0]).toBe(2); return is(s.join(" and ")); }],
    [/^"(.+\?)" Why is this (a|NOT a) statistical question\?$/, (m) => { expect(isStat(m[1]!), m[1]).toBe(m[2] === "a"); return is(m[2] === "a" ? "The answers will vary" : "It has just one answer"); }]],
  "8.1.2": [
    [/^How many [a-z]+ (does the dot plot show|were counted for the dot plot)\?$/, (_, q) => cnt(D(q).length)],
    [/^How many [a-z]+ have ((?:more than|fewer than|at least|at most) \d+) [a-z-]+\?$/, (m, q) => cnt(D(q).filter(fits(m[1]!)).length)],
    [/^What percent of the [a-z]+ have ((?:more than|fewer than|at least|at most) \d+) [a-z-]+\?$/, (m, q) => { const l = D(q); return pct((100 * l.filter(fits(m[1]!)).length) / l.length); }],
    [/^(Which sentence about the dot plot is true|What does the dot plot show)\?$/, (_, q) => { const l = D(q); return (o) => { let m; if ((m = /^Most often there (?:is|are) (\d+) /.exec(o))) return mode(l) === n(m[1]); if ((m = /^(\d+) [a-z]+ (?:has|have) more than (\d+) /.exec(o))) return l.filter((x) => x > n(m![2])).length === n(m[1]); if ((m = /^No [a-z]+ has (\d+) /.exec(o))) return !l.includes(n(m[1])); m = /^The greatest number of [a-z-]+ is (\d+)$/.exec(o); expect(m, o).not.toBeNull(); return Math.max(...l) === n(m![1]); }; }],
    [/^(?:What is the ratio of [a-z]+ under (\d+) to over \1 [a-z-]+|Some [a-z]+ are under (\d+) [a-z-]+, others over \2\. What is the ratio, under to over)\?$/, (m, q) => { const l = D(q), k = n(m[1] ?? m[2]), a = l.filter((x) => x < k).length, b = l.filter((x) => x > k).length; expect(l.includes(k)).toBe(true); return (o) => { const [c, d] = o.split(":").map(n); return near(a * d, b * c); }; }],
    [/^(?:How many more [a-z]+ with (\d+) [a-z-]+ make half of all|How many [a-z]+ with (\d+) [a-z-]+ must be added so that they are half of all)\?$/, (m, q) => { const l = D(q), k = n(m[1] ?? m[2]), c = l.filter((x) => x === k).length; return (o) => 2 * (c + val(o)) === l.length + val(o); }]],
  "8.1.3": [
    [X("<h>: &. You draw a dot plot. How many dots go above #?|<h>: &. How many dots stand above # in a dot plot?"), (m) => { const [l, k] = g1(m); return cnt(nums(l).filter((x) => x === n(k)).length); }],
    [X("Data: &. Which dot plot fits?|Data: &. Find the dot plot."), (m, q) => byPic(q, (p) => dots(p).join() === inOrder(nums(g1(m)[0])).join())],
    [X("Data: &. Where is a dot missing?|Data: &. Which dot is missing?"), (m, q) => { const l = inOrder(nums(g1(m)[0])), d = dots(q.pic); return (o) => inOrder([...d, val(o)]).join() === l.join(); }],
    [X("The least number of the data is #, and the greatest is #. Which number line is best for a dot plot?|The data go from # to #. Which number line do you draw for the dot plot?"), (m) => { const [a, b] = g1(m).map(n); return (o) => { const [c, d] = nums(o); return c <= a && d >= b && d - c < 2 * (b - a); }; }],
    [/^A dot plot has (\d+) dots above the numbers from (\d+) to (\d+)\. (\d+)% of the dots stand above (\d+), (\d+) dots above (\d+), and (twice|three times) as many above (\d+) as above \7\. How many dots stand above (\d+)\?$/, (m) => { const a = (n(m[1]) * n(m[4])) / 100, b = n(m[6]); expect([n(m[5]), n(m[7]), n(m[9]), n(m[10])]).toEqual([0, 1, 2, 3].map((i) => n(m[2]) + i)); return cnt(n(m[1]) - a - b - b * (m[8] === "twice" ? 2 : 3)); }],
    [X("Data: &. What is wrong?|Data: &. Find the mistake."), (m, q) => { const a = often(nums(g1(m)[0])), b = often(dots(q.pic)); return (o) => { const [, w, k] = /^One dot too (many|few) above (\d+)$/.exec(o)!; return (b.get(n(k)) ?? 0) - (a.get(n(k)) ?? 0) === (w === "many" ? 1 : -1); }; }]],
  "8.2.1": [
    [/^(?:Find the mean number of|What is the mean number of) [a-z]+[?.]$/, (_, q) => { const p = pic(q.pic, "freq"); return eq(sum(p.rows.map(([l, k]) => n(l) * k)) / sum(p.rows.map((r) => r[1]))); }],
    [new RegExp(`^${HD}: ${LST}\\. (?:(?:What is|Find) the (mean|median|mode|range)[?.]|Which number is the (mode)\\?)$`), (m) => eq(meas(m[2] ?? m[3]!, nums(m[1]!)))],
    [X("<h>: &. Which measure of these data is #?|<h>: &. What is # for these data?"), (m) => { const [l, v] = g1(m); return (o) => near(meas(o.replace("The ", ""), nums(l)), n(v)); }]],
  "8.2.2": [
    [/^(?:The (mean|median|mode|range) of (\d+) numbers is (\d+)|A list of (\d+) numbers has a (mean|median|mode|range) of (\d+))\. (?:You multiply every number by (\d+)|Every number is multiplied by (\d+)|You add (\d+) to every number|Every number gets (\d+) greater)\. What is the new (mean|median|mode|range)\?$/, (m) => { const w = m[1] ?? m[5]!, a = n(m[3] ?? m[6]), k = m[7] ?? m[8], p = m[9] ?? m[10]; expect(m[11]).toBe(w); return eq(k ? a * n(k) : w === "range" ? a : a + n(p)); }],
    [X("<h>: &. The # was wrong; it must be #. What is the right range?|<h>: &. Someone changes the # to #. What is the new range?"), (m) => { const [l, a, b] = g1(m); return eq(range([...without(nums(l), n(a)), n(b)])); }],
    [/^(?:The mean of (\d+) [a-z]+ is (\d+) [a-z-]+|For (\d+) [a-z]+, the mean is (\d+) [a-z-]+)\. (?:One [a-z]+ with (\d+) [a-z-]+ is taken out|One more [a-z]+ has (\d+) [a-z-]+)\. What is the new mean\?$/, (m) => { const k = n(m[1] ?? m[3]), a = n(m[2] ?? m[4]); return eq(m[5] ? (k * a - n(m[5])) / (k - 1) : (k * a + n(m[6])) / (k + 1)); }],
    [X("<h>: &. The # is taken out. What is the new median?|<h>: &. Without the #, what is the median?"), (m) => { const [l, a] = g1(m); return eq(median(without(nums(l), n(a)))); }],
    [X("<h>: &. A new number, #, is added. What is the new median?|<h>: &. The next number is #. What is the median now?"), (m) => { const [l, a] = g1(m); return eq(median([...nums(l), n(a)])); }],
    [/^(?:A list has (\d+) numbers|There are (\d+) numbers in a list)\. (One|Two|Three) numbers? (?:each )?gets? (\d+) (greater|smaller)\. (?:By how much does the mean get|How much) (greater|smaller)(?: is the mean then)?\?$/, (m) => { expect(m[5]).toBe(m[6]); return eq((({ One: 1, Two: 2, Three: 3 } as Record<string, number>)[m[3]!] * n(m[4])) / n(m[1] ?? m[2])); }],
    [new RegExp(`^${HD}: ${LST}\\. (.+\\.) (?:What happens to the mean and the median|Do the mean and the median change)\\?$`), (m) => {
      const l = nums(m[1]!); let y = [...l], k; const t = m[2]!;
      if ((k = /^The greatest number becomes (\d+)\.$/.exec(t))) y = [...without(l, Math.max(...l)), n(k[1])]; else if ((k = /^The least number becomes (\d+)\.$/.exec(t))) y = [...without(l, Math.min(...l)), n(k[1])];
      else if ((k = /^The (\d+) becomes (\d+), and the (\d+) becomes (\d+)\.$/.exec(t))) y = [...without(without(l, n(k[1])), n(k[3])), n(k[2]), n(k[4])]; else { k = /^Every number gets (\d+) greater\.$/.exec(t); expect(k, t).not.toBeNull(); y = l.map((x) => x + n(k![1])); }
      const a = !near(mean(l), mean(y)), b = !near(median(l), median(y)); return is(a && b ? "Both change" : a ? "Only the mean changes" : b ? "Only the median changes" : "Neither of them changes"); }]],
  "8.2.3": [
    [GX("<h>: ~. The mean is #. Find the missing number.|<h>: ~. The mean is #. What is the missing number?"), (m) => { const [l, v] = g1(m); return fill(l, (x) => near(mean(x), n(v))); }],
    [new RegExp(`^${HD}: ${GAP}\\. (?:The range is (\\d+), and the missing number is the (greatest|least)\\. What is it\\?|The missing number is the (greatest|least) one, and the range is (\\d+)\\. Find it\\.)$`), (m) => { const g = n(m[2] ?? m[5]), w = m[3] ?? m[4]; return (o) => fill(m[1]!, (x) => range(x) === g && val(o) === (w === "greatest" ? Math.max(...x) : Math.min(...x)))(o); }],
    [GX("<o>: ~. The median is #. Find the missing number.|<o>: ~. The median is #. What is the missing number?"), (m) => { const [l, v] = g1(m); return fill(l, (x) => up(x) && near(median(x), n(v))); }],
    [/^(?:The mean of (\d+) [a-z]+ is (\d+) ([a-z]+)\. With one more [a-z]+, the mean is (\d+) \3\. How many \3 does the new [a-z]+ (?:measure|weigh)\?|\w+ has (\d+) [a-z]+ with a mean of (\d+) ([a-z]+)\. A new [a-z]+ raises the mean to (\d+) \7\. How many \7 does it (?:measure|weigh)\?)$/, (m) => { const k = n(m[1] ?? m[5]), a = n(m[2] ?? m[6]), b = n(m[4] ?? m[8]); return (o) => near((k * a + val(o)) / (k + 1), b); }],
    [X("The mean is # [w]. Which frequency is missing?|The mean is # [w]. Find the missing frequency."), (m, q) => { const p = pic(q.pic, "freq"), v = n(g1(m)[0]); expect(p.ask).toBeDefined(); return (o) => { const f = p.rows.map(([l, k], i): [number, number] => [n(l), i === p.ask ? val(o) : k]); return near(sum(f.map(([a, b]) => a * b)) / sum(f.map((x) => x[1])), v); }; }],
    [/^Five numbers in order: ([\dx]+, [\dx]+, [\dx]+, [\dx]+), y\. (?:The range is (\d+), and the mean is (\d+)\. Which number is x\?|Their range is (\d+) and their mean is (\d+)\. Find x\.)$/, (m) => { const g = n(m[2] ?? m[4]), v = n(m[3] ?? m[5]); return (o) => { const l = m[1]!.split(", ").map((x) => (x === "x" ? val(o) : n(x))); l.push(l[0] + g); return up(l) && near(mean(l), v); }; }]],
  "8.3.1": [
    [new RegExp(`^(${ORD}|${HD}): ${LST}\\. (?:What is|Find) the ${QT}[?.]$`), (m, q) => { const l = nums(m[2]!); if (/order|least/.test(m[1]!)) expect(up(l)).toBe(true); return quartQ(l, m[3]!, q); }],
    [X("<h>: &. Which three numbers cut the data into four equal parts?|<h>: &. Which are the first quartile, the median, and the third quartile?"), (m, q) => { const l = nums(g1(m)[0]), [a, b] = quart(l), [c, d] = quart2(l), t = (x: L) => x.map((v) => String(v)); const s = t([a, median(l), b]).join(); if (a !== c || b !== d) for (const w of q.wrong) expect(nums(w.option).join()).not.toBe(t([c, median(l), d]).join()); return (o) => nums(o).join() === s; }],
    [new RegExp(`^(?:What is|Find) the ${QT}(?: of the [a-z]+)?[?.]$`), (m, q) => quartQ(D(q), m[1]!, q)],
    [new RegExp(`^In order: ${GAP}\\. The ${QT} is ${NUM}\\. (?:Find the missing number\\.|What is the missing number\\?)$`), (m) => fill(m[1]!, (x) => up(x) && near(quart(x)[third(m[2]!)], n(m[3])))]],
  "8.3.2": [
    [new RegExp(`^(?:What is the ${W5}\\?|Read the ${W5} from the box plot\\.)$`), (m, q) => eq(box(q)[0][w5(m[1] ?? m[2]!)])],
    [/^(?:About|Roughly) what percent (?:have|measure|weigh) (.+) [a-z-]+\?$/, (m, q) => pct(25 * quarters(box(q)[0], m[1]!))],
    [new RegExp(`^(?:Data|In order): ${LST}\\. Which box plot fits\\?$`), (m, q) => { const l = nums(m[1]!), [a, b] = quart2(l), f = five(l); expect(up(l)).toBe(true); const P = (p: CountPic) => { const x = pic(p, "bplot"); expect(x.boxes[0].every((v) => v >= x.from && v <= x.from + 20 * x.st)).toBe(true); return x.boxes[0]; }; for (const w of q.wrong) { const x = P(q.optionPics![w.option]); expect(x[1] === a && x[3] === b && x[0] === f[0] && x[2] === f[2] && x[4] === f[4], "the other custom's box").toBe(false); } return byPic(q, (p) => P(p).join() === f.join()); }],
    [new RegExp(`^(?:How much greater is the ${W5} of ([AB]) than of ([AB])|By how much is the ${W5} of ([AB]) greater than of ([AB]))\\?$`), (m, q) => { const b = box(q), i = w5(m[1] ?? m[4]!), at = (t: string) => b["AB".indexOf(t)][i]; return eq(at(m[2] ?? m[5]!) - at(m[3] ?? m[6]!)); }],
    [/^About how many of (\d+) [a-z]+ (?:have|measure|weigh) (.+) [a-z-]+\?$/, (m, q) => cnt((n(m[1]) / 4) * quarters(box(q)[0], m[2]!))],
    [/^(Which sentence is true|What do the two box plots show)\?$/, (_, q) => { const [A, B] = box(q), g = (t: string) => (t === "A" ? [A, B] : [B, A]); return (o) => { let m; if ((m = /^([AB]) has a greater median than/.exec(o))) { const [x, y] = g(m[1]); return x[2] > y[2]; } if ((m = /^([AB]) has a greater range than/.exec(o))) { const [x, y] = g(m[1]); return x[4] - x[0] > y[4] - y[0]; } if ((m = /^The box of ([AB]) is longer/.exec(o))) { const [x, y] = g(m[1]); return x[3] - x[1] > y[3] - y[1]; } if ((m = /^([AB]) has the greatest number/.exec(o))) { const [x, y] = g(m[1]); return x[4] > y[4]; } m = /^([AB]) has the least number/.exec(o); expect(m, o).not.toBeNull(); const [x, y] = g(m![1]); return x[0] < y[0]; }; }]],
  "8.4.1": [
    [/^How many [a-z]+ have (\d+ or more|fewer than \d+) [a-z-]+\?$/, (m, q) => cnt(inG(table(q), m[1]!))],
    [/^What percent of the [a-z]+ have (\d+ to \d+) [a-z-]+\?$/, (m, q) => { const g = table(q); return pct((100 * inG(g, m[1]!)) / sum(g.f)); }],
    [/^(In which group is the median|Which group has the median in it)\?$/, (_, q) => is(medGroup(table(q)))],
    [/^(Which question can you answer with this table|Which question does the table answer exactly)\?$/, (_, q) => { const g = table(q); return (o) => { if (/were counted\?$/.test(o)) return true; const m = /have (\d+ or more|fewer than \d+|exactly \d+) /.exec(o); if (!m) { expect(/^What is the (greatest number of|mode of the|exact range of the) /.test(o), o).toBe(true); return false; } if (/exactly/.test(m[1])) return false; inG(g, m[1]); return true; }; }],
    [/^(?:What is the (greatest|smallest) range the data can have|How (large|small) can the range be)\?$/, (m, q) => { const g = table(q), k = g.lo.length - 1; return eq(/great|large/.test(m[1] ?? m[2]!) ? g.hi[k] - g.lo[0] : g.lo[k] - g.hi[0]); }],
    [/^At this rate, how many of (\d+) [a-z]+ have (\d+ or more)\?$/, (m, q) => { const g = table(q); return cnt((inG(g, m[2]!) * n(m[1])) / sum(g.f)); }]],
  "8.4.2": [
    [new RegExp(`^${HD}: ${LST}\\. (?:Which frequency belongs to the group|You make a frequency table\\. What is the frequency of the group) (\\d+–\\d+)\\?$`), (m) => cnt(count(nums(m[1]!), m[2]!))],
    [new RegExp(`^${HD}: ${LST}\\. (?:A table shows percents\\. Which percent belongs to|What percent of the numbers go into the group) (\\d+–\\d+)\\?$`), (m) => { const l = nums(m[1]!); return pct((100 * count(l, m[2]!)) / l.length); }],
    [/^(?:A frequency table has equal groups|All groups of a table have the same size): (\d+)–(\d+), (\d+)–(\d+), and so on\. (?:Which|What) is the (third|fourth|fifth) group\?$/, (m) => { const w = n(m[3]) - n(m[1]), k = ["third", "fourth", "fifth"].indexOf(m[5]!) + 2; expect([n(m[2]), n(m[4])]).toEqual([n(m[1]) + w - 1, n(m[3]) + w - 1]); return is(`${n(m[1]) + k * w}–${n(m[2]) + k * w}`); }],
    [/^(?:The data go from (\d+) to (\d+)\. The first group of a frequency table is (\d+)–(\d+), and all groups have the same size\. How many groups do you need|The least number is (\d+), the greatest is (\d+)\. You start with the group (\d+)–(\d+)\. How many equal groups does the table need)\?$/, (m) => { const [a, b, c, d] = g1(m).map(n); expect(a >= c && a <= d).toBe(true); let k = 1; while (d + (k - 1) * (d - c + 1) < b) k++; return eq(k); }],
    [new RegExp(`^Data: ${LST}\\. (?:Which group is wrong|Where is the mistake)\\?$`), (m, q) => { const g = table(q), l = nums(m[1]!); expect(g.f.length).toBe(4); return (o) => count(l, o) !== g.f[g.lo.findIndex((_, i) => grp(g, i) === o)]; }],
    [/^(?:(\d+)% of all the [a-z]+ belong to "\?"\. Which number is it|The group with "\?" has (\d+)% of the [a-z]+\. How many)\?$/, (m, q) => { const g = table(q), S = sum(g.f.filter((_, i) => i !== g.ask)); expect(g.ask).toBeDefined(); return (o) => near(val(o) / (S + val(o)), n(m[1] ?? m[2]) / 100); }]],
  "8.4.3": [
    [/^How many [a-z]+ (?:have|measure|weigh) (?:(\d+) [a-z-]+ or more|((?:less|fewer) than \d+) [a-z-]+)\?$/, (m, q) => cnt(inG(bars(q), m[1] ? `${m[1]} or more` : m[2]!))],
    [/^How many [a-z]+ (does the histogram show|are there in all)\?$/, (_, q) => cnt(sum(bars(q).f))],
    [/^What percent of the [a-z]+ (?:have|measure|weigh) (\d+ to \d+) [a-z-]+\?$/, (m, q) => { const g = bars(q); return pct((100 * inG(g, m[1]!)) / sum(g.f)); }],
    [/^(Which bar has the median in it|In which group is the median)\?$/, (_, q) => is(medGroup(bars(q)))],
    [/^(Which sentence must be true|Which sentence does the histogram prove)\?$/, (_, q) => { const g = bars(q), k = g.lo.length - 1; return (o) => { let m; if ((m = /^(\d+) [a-z]+ (?:have|measure|weigh) (under \d+) /.exec(o))) return inG(g, m[2]) === n(m[1]); if ((m = /^The greatest number is (\d+)$/.exec(o))) { expect(n(m[1]) >= g.lo[k] && n(m[1]) <= g.hi[k]).toBe(true); return false; } if ((m = /^The range is (\d+)$/.exec(o))) { expect(n(m[1]) <= g.hi[k] - g.lo[0] && n(m[1]) >= g.lo[k] - g.hi[0]).toBe(true); return false; } m = /^No [a-z]+ (?:has|measures|weighs) (\d+) /.exec(o); expect(m, o).not.toBeNull(); return g.f[g.lo.findIndex((a, i) => n(m![1]) >= a && n(m![1]) <= g.hi[i])] === 0; }; }],
    [/^At (most|least) how many [a-z]+ (?:have|measure|weigh) (\d+) [a-z-]+ or more\?$/, (m, q) => { const g = bars(q), k = n(m[2]); return cnt(sum(g.f.filter((_, i) => (m[1] === "most" ? g.hi[i] >= k : g.lo[i] >= k)))); }]],
  "8.4.4": [
    [new RegExp(`^${HD}: ${LST}\\. (?:How high is the bar (\\d+–\\d+) in a histogram|You draw a histogram\\. How high must the bar (\\d+–\\d+) be)\\?$`), (m) => cnt(count(nums(m[1]!), m[2] ?? m[3]!))],
    [new RegExp(`^Data: ${LST}\\. (?:Which histogram fits\\?|Find the histogram\\.)$`), (m, q) => { const l = nums(m[1]!); return byPic(q, (p) => { const g = bars({ ...q, pic: undefined }, pic(p, "hist")); return sum(g.f) === l.length && g.f.every((f, i) => f === count(l, grp(g, i))); }); }],
    [/^(?:There are (\d+) [a-z]+ in all\. How high is the missing bar|For (\d+) [a-z]+, how high must the missing bar be)\?$/, (m, q) => { const g = bars(q); expect(g.ask).toBeDefined(); return eq(n(m[1] ?? m[2]) - sum(g.f.filter((_, i) => i !== g.ask))); }],
    [new RegExp(`^(?:The bars of a histogram stand for|The frequencies for a histogram are) ${LST}(?: [a-z]+)?\\. (?:The scale has (\\d) steps, starting at 0\\. Which steps fit best|There is room for (\\d) steps up from 0\\. Which steps are best)\\?$`), (m) => { const x = Math.max(...nums(m[1]!)), k = n(m[2] ?? m[3]); return (o) => { const s = nums(o)[0]; return s * k >= x && x > s * (k - 2); }; }],
    [/^(?:Make groups of (\d+)|New groups are (\d+) wide)\. How high is the (highest|lowest) bar\?$/, (m, q) => { const g = bars(q); expect(n(m[1] ?? m[2])).toBe(2 * (g.hi[0] - g.lo[0] + 1)); const y = [0, 1, 2].map((i) => g.f[2 * i] + g.f[2 * i + 1]); return cnt(m[3] === "highest" ? Math.max(...y) : Math.min(...y)); }],
    [new RegExp(`^Data: ${LST}\\. (?:Which bar is wrong\\?|Find the wrong bar\\.)$`), (m, q) => { const g = bars(q), l = nums(m[1]!); expect(g.f.length).toBe(4); return (o) => count(l, o) !== g.f[g.lo.findIndex((_, i) => grp(g, i) === o)]; }]],
  "8.5.1": [
    [/^(?:The mean of some [a-z]+ is ([\d.]+) [a-z-]+\. One [a-z]+ has a value of (\d+)\. What is its absolute deviation from the mean|Some [a-z]+ have a mean of ([\d.]+) [a-z-]+\. How far from the mean is the value (\d+))\?$/, (m) => eq(abs(n(m[1] ?? m[3]) - n(m[2] ?? m[4])))],
    [new RegExp(`^(?:The distances of (\\d) numbers from their mean are|Someone writes down how far (\\d) numbers are from their mean:) ${LST}\\. (?:What is|Find) the ${MD}[?.]$`), (m) => { const l = nums(m[3]!), s = sum(l); expect(l.length).toBe(n(m[1] ?? m[2])); const can = (i: number, t: number): boolean => (i === l.length ? t === 0 : can(i + 1, t + l[i]) || can(i + 1, t - l[i])); expect(can(0, 0), `the distances balance: ${l}`).toBe(true); return eq(s / l.length); }],
    [new RegExp(`^${HD}: ${LST}\\. (?:(?:The|Their) mean is ${NUM}\\. )?(?:What is|Find) the ${MD}[?.]$`), (m) => { const l = nums(m[1]!); if (m[2]) expect(n(m[2])).toBe(mean(l)); return eq(mad(l)); }],
    [/^(?:Each list has a mean of (\d+)\. Which one has the (greatest|least) mean absolute deviation|The mean of every list is (\d+)\. Whose mean absolute deviation is the (greatest|least))\?$/, (m, q) => { const A = [q.answer, ...q.wrong.map((w) => w.option)].map((t) => nums(clean(t))), d = A.map(mad), v = (m[2] ?? m[4]) === "greatest" ? Math.max(...d) : Math.min(...d); for (const l of A) expect(mean(l)).toBe(n(m[1] ?? m[3])); return (o) => near(mad(nums(o)), v); }],
    [new RegExp(`^(?:What is|Find) the ${MD}(?: of the [a-z-]+)?[?.]$`), (_, q) => eq(mad(D(q)))]],
  "8.5.2": [
    [RX(`(?:The five numbers of a box plot are &\\.|A box plot shows the least number #, the quartiles # and #, the median #, and the greatest number #\\.) ${IQ}`), (m) => { if (m[1]) { const l = nums(m[1]); expect(up(l) && l.length === 5).toBe(true); return eq(l[3] - l[1]); } expect(up([m[2], m[3], m[5], m[4], m[6]].map(n))).toBe(true); return eq(n(m[4]) - n(m[3])); }],
    [RX(`(<o>|<h>): &\\. ${IQ}`), (m, q) => { const l = nums(m[2]!); if (/order/.test(m[1]!)) expect(up(l)).toBe(true); return iqQ(l, q); }],
    [RX(`${IQ}|Read the interquartile range from the box plot\\.`), (_, q) => { if (q.pic!.kind === "bplot") { const b = box(q)[0]; return eq(b[3] - b[1]); } return iqQ(D(q), q); }],
    [/^A box plot starts at (\d+)\. Its range is (\d+), and its interquartile range is (\d+)\. The first quartile is (\d+) more than the least number\. (?:(How far is it from the third quartile to the greatest number|How long is the line from the box to the greatest number)|What is the third quartile|At which number does the box end)\?$/, (m) => { const [a, r, i, p] = [1, 2, 3, 4].map((k) => n(m[k])), t = a + p + i; expect(t < a + r).toBe(true); return eq(m[5] ? a + r - t : t); }]],
  "8.5.3": [
    [/^Four players have the same (mean|median), \d+ points\. The (mean absolute deviation|interquartile range) is (.+)\. (?:Whose points vary (most|least)|Who plays (most|least) evenly)\?$/, (m) => { expect(m[2]).toBe(m[1] === "mean" ? MD : "interquartile range"); const t = [...m[3]!.matchAll(/([\d.]+) for (\w+)/g)].map((x): [string, number] => [x[2], n(x[1])]), hi = m[4] === "most" || m[5] === "least", v = t.map((x) => x[1]); expect(t.length).toBe(4); return is(t.find((x) => x[1] === (hi ? Math.max(...v) : Math.min(...v)))![0]); }],
    [/^(?:For \d+ [a-z]+, the (mean|median|mode|range|mean absolute deviation) is (\d+) ([a-z]+)\. What does this mean|The (mean|median|mode|range|mean absolute deviation) of \d+ [a-z]+ is (\d+) ([a-z]+)\. What does it tell you)\?$/, (m) => { const w = m[1] ?? m[4]!, k = `${m[2] ?? m[5]} ${m[3] ?? m[6]}`, R: Record<string, RegExp> = { mean: /^If all were equally (?:long|tall|heavy), each would (?:measure|weigh) /, median: /^Half of them (?:measure|weigh) .* or less$/, mode: /comes most often$/, range: /^The greatest and the least differ by /, [MD]: /^On average, they are .* away from the mean$/ }; return (o) => { expect(o).toContain(k); return R[w].test(o); }; }],
    [/^(?:The mean of (\d+) [a-z]+ is ([\d.]+) ([a-z]+), and the (?:median|range) is \d+ \3\. How many \3 do they (?:measure|weigh) all together|[A-Z][a-z]+ on a list: there are (\d+), the mean is ([\d.]+) ([a-z]+), and the (?:median|range) is \d+ \6\. How many \6 do they (?:measure|weigh) all together)\?$/, (m) => eq(n(m[1] ?? m[4]) * n(m[2] ?? m[5]))],
    [/^(Compare the medians and the boxes|Use the median and the interquartile range)\. What is true\?$/, (_, q) => { const [a, b] = box(q), P = a[2] > b[2] ? "A" : "B", V = a[3] - a[1] > b[3] - b[1] ? "A" : "B"; return is(P === V ? `${P} is greater and varies more` : `${P} is greater, but varies less`); }],
    [/^(?:Which numbers have a mean of (\d+) and a range of (\d+)|The mean is (\d+), and the range is (\d+)\. Which data are these)\?$/, (m) => (o) => mean(nums(o)) === n(m[1] ?? m[3]) && range(nums(o)) === n(m[2] ?? m[4])],
    [/^([A-Z][a-z]+) of group A: mean (\d+) ([a-z]+), mean absolute deviation ([\d.]+)\. Group B: mean (\d+) \3, mean absolute deviation ([\d.]+)\. (What can you conclude|Which conclusion is right)\?$/, (m) => (o) => { const x = /^The ([a-z]+) of ([AB]) are typically (heavier|taller|longer), and the (weights|heights|lengths) of ([AB]) vary more$/.exec(o); expect(x, o).not.toBeNull(); expect(m[1]!.toLowerCase()).toBe(x![1]); return x![2] === (n(m[2]) > n(m[5]) ? "A" : "B") && x![5] === (n(m[4]) > n(m[6]) ? "A" : "B"); }]],
  "8.6.1": [
    [new RegExp(`^${HD}: ${LST}\\. (?:Which measure of center fits best|Which measure of center describes the data best)\\?$`), (m) => is(evenly(nums(m[1]!)) ? "The mean" : "The median")],
    [/^(Which two measures describe the data best|Which measures of center and variation fit best)\?$/, (_, q) => is(evenly(D(q)) ? "Mean and mean absolute deviation" : "Median and interquartile range")],
    [new RegExp(`^${HD}: ${LST}\\. (?:(Why does the median fit better than the mean|Why is the median a better center than the mean)|Why is the mean a good measure of center here|Why does the mean describe these data well)\\?$`), (m) => { expect(evenly(nums(m[1]!))).toBe(!m[2]); return is(m[2] ? "One number lies far away from the others" : "The numbers lie evenly around their middle"); }],
    [/^((?:A|Friends) .+\.) Which measure (?:helps|is needed)\?$/, (m) => { const t = m[1]!, k = /most often/.test(t) ? "mode" : /half/.test(t) ? "median" : /more than half/.test(t) ? "median" : /equal/.test(t) ? "mean" : /how far apart|difference|between the/.test(t) ? "range" : ""; expect(k, t).not.toBe(""); return is(`The ${k}`); }],
    [new RegExp(`^${HD}: ${LST}\\. (?:Choose the best measure of center\\. What is its value|Which number describes the center of the data best)\\?$`), (m) => { const l = nums(m[1]!); if (evenly(l)) expect(near(mean(l), median(l))).toBe(true); return eq(median(l)); }],
    [/^(?:Five people earn|The pay of five workers is) (.+) an hour\. (Which sentence describes the typical pay best|What is the best way to describe the typical pay)\?$/, (m) => { const l = nums(m[1]!), o = outlier(l); expect(l.length).toBe(5); return is(`The median, $${median(l)}, because the $${o} is far away`); }]],
  "8.6.2": [
    [new RegExp(`^${HD}: ${LST}\\. (?:Which number is the outlier\\?|Find the outlier\\.)$`), (m) => eq(outlier(nums(m[1]!)))],
    [/^(Which number is the outlier|Above which number is the outlier)\?$/, (_, q) => eq(outlier(D(q)))],
    [/^(Which data have an outlier|In which list is there an outlier)\?$/, () => (o) => { const l = nums(o); if (range(l) < 12) return false; outlier(l); return true; }],
    [new RegExp(`^${HD}: ${LST}\\. (?:What is the mean without the outlier|Take the outlier out\\. What is the mean of the others)\\?$`), (m) => { const l = nums(m[1]!); return eq(mean(without(l, outlier(l)))); }],
    [new RegExp(`^${HD}: ${LST}\\. (?:By how much does the outlier make the mean (greater|smaller)|How much (greater|smaller) is the mean with the outlier than without it)\\?$`), (m) => { const l = nums(m[1]!), d = mean(l) - mean(without(l, outlier(l))); expect(d > 0).toBe((m[2] ?? m[3]) === "greater"); return eq(abs(d)); }],
    [/^The quartiles are (\d+) and (\d+)\. A number is an outlier if it is farther from the box than 1\.5 times the interquartile range\. (Which of these is an outlier|Which number is an outlier)\?$/, (m) => { const [a, b] = [n(m[1]), n(m[2])]; return (o) => Math.max(a - val(o), val(o) - b) > 1.5 * (b - a); }]],
  "8.7.1": [
    [/^(Which words describe the shape of the dot plot|What shape does the distribution have)\?$/, (_, q) => { D(q); const s = shape(q.pic); if (s === "flat") for (const w of q.wrong) expect(w.option).not.toBe("Symmetric"); return is({ flat: "All columns equal", symmetric: "Symmetric", right: "Skewed right", left: "Skewed left" }[s]); }],
    [/^(Where is the gap in the dot plot|Where does the dot plot have a gap)\?$/, (_, q) => { D(q); const p = pic(q.pic, "dplot"), z = p.xs.map((k, i) => (k ? -1 : p.from + i)).filter((x) => x >= 0); expect(z[z.length - 1] - z[0], "one gap").toBe(z.length - 1); return (o) => { const k = nums(o); return k[0] === z[0] && k[k.length - 1] === z[z.length - 1]; }; }],
    [/^(At which number is the peak|Above which number is the peak of the dot plot)\?$/, (_, q) => eq(mode(D(q)))],
    [/^(?:Which dot plot (.+)|Find the dot plot that (.+))[?.]$/, (m, q) => { const w = m[1] ?? m[2]!, s = { "is symmetric and has a peak": "symmetric", "is skewed right": "right", "is skewed left": "left", "has equal columns": "flat" }[w]; expect(s, w).toBeTruthy(); if (s === "symmetric") { const x = pic(q.optionPics![q.answer], "dplot").xs; expect(x[0] < Math.max(...x)).toBe(true); } return byPic(q, (p) => shape(p) === s); }],
    [/^(Look at the shape|Compare the mean and the median)\. What is true\?$/, (_, q) => { const l = D(q), d = mean(l) - median(l); shape(q.pic); return is(near(mean(l), median(l)) ? "The mean and the median are equal" : d > 0 ? "The mean is greater than the median" : "The median is greater than the mean"); }],
    [/^(Which description of center, spread, and shape fits|Which words and numbers describe the dot plot)\?$/, (_, q) => { const l = D(q), s = shape(q.pic); return is(`Median ${median(l)}, range ${range(l)}, ${s === "symmetric" ? s : `skewed ${s}`}`); }],
    [/^(?:What percent of the [a-z]+ are in the (larger|smaller) cluster|The (larger|smaller) cluster has what percent of the [a-z]+)\?$/, (m, q) => { const l = D(q), xs = pic(q.pic, "dplot").xs, a = xs.indexOf(0), c = [sum(xs.slice(0, a)), sum(xs.slice(a))]; expect(c[0]).not.toBe(c[1]); return pct((100 * ((m[1] ?? m[2]) === "larger" ? Math.max(...c) : Math.min(...c))) / l.length); }]],
};

export function checkT8(q: Question, id: string): boolean | null {
  const t = clean(q.question); let ok: Ok | undefined;
  for (const [r, f] of RULES[id.slice(3).split("/")[0]] ?? []) { const m = r.exec(t); if (m) { ok = f(m, q); break; } }
  if (!ok) return null;
  const key = (o: string) => (q.optionPics ? o : clean(o));
  expect(ok(key(q.answer)), `${q.question} => ${q.answer}`).toBe(true);
  for (const w of q.wrong) expect(ok(key(w.option)), `a second right answer: ${q.question} => ${w.option}`).toBe(false);
  // no text with a broken number, no "?.", and every worked line is true
  for (const s of [q.right, ...q.wrong.map((w) => w.text)]) { const c = clean(s); expect(/NaN|undefined|Infinity|\?\.|\b1 (nests|pods|names|matches|tables|games|days|students|chapters|playlists|plants|parcels|ropes|dots|times)\b/.test(c), s).toBe(false); worked(c); }
  return true;
}
