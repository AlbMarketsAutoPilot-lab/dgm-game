// Grade 7 Topic 6 (Use Sampling to Draw Inferences About Populations): every question's answer worked out again from its words, its
// table or its picture, every mistake checked to be wrong, and every worked line in a correction checked (test/math-g7.test.ts).
// Nothing is taken from the generators: measures are calculated here in an own way, a plan is judged by whom it asks, a sentence by what
// it says. Exactly the right answer may pass.
import { tidy } from "../../src/math/grammar";
import { expect } from "vitest";
import type { Question } from "../../src/math/course";
import type { CountPic } from "../../src/render/art-count";
import { clean, near, worked } from "../g6/check03";

type L = number[];
type Ok = (o: string) => boolean;
type Pic<K extends string> = Extract<CountPic, { kind: K }>;
const abs = Math.abs, sum = (l: L) => l.reduce((a, b) => a + b, 0), mean = (l: L) => sum(l) / l.length, up = (l: L) => [...l].sort((a, b) => a - b);
const median = (l: L): number => { let s = up(l); while (s.length > 2) s = s.slice(1, -1); return mean(s); }, range = (l: L) => Math.max(...l) - Math.min(...l);
const mode = (l: L) => { const c = [...new Set(l)].map((v) => [v, l.filter((x) => x === v).length]).sort((a, b) => b[1] - a[1]); expect(c.length < 2 || c[0][1] > c[1][1], `one mode: ${l}`).toBe(true); return c[0][0]; };
const MEAS: Record<string, (l: L) => number> = { mean, median, mode, range };
const mad = (l: L) => mean(l.map((x) => abs(x - mean(l))));
const quart = (l: L) => { const s = up(l), k = Math.floor(s.length / 2); return [s[0], median(s.slice(0, k)), median(s), median(s.slice(s.length - k)), s[s.length - 1]]; };
const nums = (t: string) => (t.match(/\d+(?:\.\d+)?/g) ?? []).map(Number);
const val = (o: string) => { expect(/^\d+(\.\d+)?%?$/.test(o), `a number: ${o}`).toBe(true); return Number(o.replace("%", "")); };
const pic = <K extends CountPic["kind"]>(p: CountPic | undefined, k: K): Pic<K> => { expect(p?.kind, "its picture").toBe(k); return p as Pic<K>; };
const dotsOf = (from: number, xs: L) => xs.flatMap((k, i) => Array.from({ length: k }, () => from + i));
const LONG: Record<string, string> = { cm: "centimeters", "in.": "inches", kg: "kilograms", lb: "pounds", m: "meters", yd: "yards" };
/** a unit in the text belongs to the unit under the picture */
const unitOk = (s: string, t?: string) => { const u = /\((.+)\)$/.exec(t ?? ""); const w = /(centimeters|inches|kilograms|pounds|meters|yards)/.exec(s); if (w) expect(LONG[u?.[1] ?? ""], `${s} | ${t}`).toBe(w[1]); };
const QN = ["least number", "first quartile", "median", "third quartile", "greatest number"];
/** is a plan fair? Chance from all is fair, everything else here asks one part only */
const fair = (o: string) => /^(Draw \d+ .*box with .*\ball\b|Let a computer pick \d+ of all .* by chance)/.test(o);
/** what a biased plan leaves out: words of the plan, words of its reason */
const WHY: [RegExp, RegExp][] = [
  [/soccer practice/, /play soccer/], [/ski club/, /like to ski/], [/school bus/, /come by bus/], [/youngest grade/, /older students are left out/], [/bookstore/, /like books/], [/one street/, /live close together/], [/playground/, /small children/], [/emails that people send/, /care a lot write/],
  [/year pass/, /come often/], [/who complain/, /unhappy/], [/class trip/, /one school/], [/rainy day/, /dry days/], [/the first \d+ bulbs/, /made early/], [/one machine/, /other machines/], [/flicker/, /problem already/], [/best kind/, /cheaper kinds/],
  [/comics/, /mostly thin/], [/dictionaries/, /very thick/], [/newest/, /older books/], [/one writer/, /other writers/], [/full cart/, /buy a lot/], [/express/, /only a few/], [/Monday/, /other days/], [/flowers/, /the same thing/],
];
/** where a sample or a second catch leads */
const LEAD: [RegExp, string][] = [
  [/basketball team|visitors of the library|visitors of a gym|pet store|full cart|marks fall off|hide from the ranger|marked \w+ move away/, "Probably too high"],
  [/students of a school\. How will|students of a school\. What do|express checkout|guests of a restaurant|bus stop|looks at the comics|easier to catch|stay together|looks for \w+ with a mark/, "Probably too low"],
  [/by chance\. (How|What)|box with all names|caught by chance|same chance/, "Probably about right"],
];

export function checkT6(q0: Question, id: string): boolean | null {
  const q = { ...q0, question: clean(q0.question), answer: clean(q0.answer), right: clean(q0.right), wrong: q0.wrong.map((w) => ({ option: clean(w.option), text: clean(w.text) })) };
  const s = q.question, A = q.answer, all = [A, ...q.wrong.map((w) => w.option)], n = nums(s);
  worked(q.right); for (const w of q.wrong) worked(w.text);
  if (q0.pic) expect(s.length, `short beside a picture: ${s}`).toBeLessThan(70);
  const only = (ok: Ok) => { expect(all.map((o) => !!ok(o)), `${s} | ${all.join(" / ")}`).toEqual([true, false, false, false]); return true; };
  const is = (x: number) => { expect(Number.isFinite(x) && x > 0, `a value: ${x} for ${s}`).toBe(true); return only((o) => near(val(o), x)); };
  const pct = (x: number) => { expect(all.every((o) => o.endsWith("%"))).toBe(true); return is(x); };
  let m: RegExpExecArray | null;
  // ---- 6.1.1 ----
  if ((m = /What is the (population|sample)\?$|Which group is the (population|sample)\?$/.exec(s))) {
    const [k, N] = n, pop = (m[1] ?? m[2]) === "population"; expect(k < N).toBe(true);
    return only((o) => (pop ? new RegExp(`^All ${N} `).test(o) : new RegExp(`^The ${k} .* picked by `).test(o) && !o.includes("other")));
  }
  if (/Why is it good to take a sample here\?$|not take the whole population\?$/.test(s)) { const spoil = /burn out|if they are ripe/.test(s); return only((o) => (spoil ? o === "After the test, nobody can use them" : o === `It takes too long with all ${n[1]}`)); }
  if (/What percent of the population is in the sample\?$|The sample is what percent of the population\?$/.test(s)) return pct((100 * n[0]) / n[1]);
  if (/^Which group is a sample of the |Which group is a sample of it\?$/.test(s)) {
    const g = /the (\d+) (\w+) (.+?)[?.]/.exec(s)!, w = g[3].replace(/ an? /, " the ");
    return only((o) => { const h = /^(\d+) of the (\w+) (.+)$/.exec(o); return !!h && Number(h[1]) < Number(g[1]) && h[2] === g[2] && h[3] === w; });
  }
  if (/^(For which|Which) question (can you|does not need|do you need|is it too much)/.test(s)) { const small = /can you ask|does not need/.test(s); return only((o) => { const k = nums(o)[0]; return (k !== undefined && k < 20) === small; }); }
  if ((m = /(?:This sample is|That is) (\d+)% of (?:the population|all the)/.exec(s))) return is((n[0] * 100) / Number(m[1]));
  if (/Which sentence (is surely|must be) true\?$/.test(s)) { const k = n[2]; expect(n[0] < n[1] && k < n[0] && n[1] - n[0] > k).toBe(true); return only((o) => { const [x] = nums(o); return /^At least/.test(o) && x <= k; }); }
  // ---- 6.1.2 ----
  if (/Which plan gives a random sample\?$|Which sample is random\?$/.test(s)) return only(fair);
  if ((m = /The plan: "(.+)\." (.+)$/.exec(s))) {
    const w = WHY.filter(([x]) => x.test(m![1])); expect(w.length, m[1]).toBe(1);
    if (/biased|wrong with/.test(m[2])) return only((o) => { const k = WHY.filter(([, y]) => y.test(o)); expect(k.length, o).toBe(1); return k[0] === w[0]; });
    expect(nums(A)[0]).toBe(nums(m[1])[0]); return only(fair);
  }
  if ((m = /^A (?:school|club|library|parking garage) has (.+)\. A representative sample has (\d+) .*should be (.+)\?$/.exec(s))) {
    const p = m[1].split(/, (?:and )?/), t = sum(p.map((x) => nums(x)[0])), key = m[3], g = p.filter((x) => x.endsWith(key)); expect([p.length, g.length], s).toEqual([3, 1]);
    return is((Number(m[2]) * nums(g[0])[0]) / t);
  }
  if ((m = /^(\d+)% of the .+ are (.+), and the others are (.+)\. Which sample of (\d+)/.exec(s))) { const [p, N] = [Number(m[1]), Number(m[4])]; return only((o) => { const h = /^(\d+) (.+) and (\d+) (.+)$/.exec(o)!; expect(o).toBe(tidy(`${h[1]} ${m![2]} and ${h[3]} ${m![3]}`)); expect(Number(h[1]) + Number(h[3])).toBe(N); return near(Number(h[1]) * 100, p * N); }); }
  if (/^To estimate /.test(s)) { const k = LEAD.filter(([x]) => x.test(s)); expect(k.length, s).toBe(1); return only((o) => o === k[0][1]); }
  // ---- 6.2.1 ----
  const NOT = /^(do not|are not|have no) /;
  if ((m = /^In a random sample of (\d+) of the (\d+) \w+ .+?, (\d+)% (.+?)\. (?:About|Estimate) how many of all the \w+ (.+)[?.]$/.exec(s))) {
    const [N, p] = [Number(m[2]), Number(m[3])], neg = m[5] !== m[4]; if (neg) expect(NOT.test(m[5]), s).toBe(true); expect(Number.isInteger((Number(m[1]) * p) / 100)).toBe(true); return is((N * (neg ? 100 - p : p)) / 100);
  }
  if ((m = /^In a random sample of (\d+) of the (\d+) \w+ .+?, (\d+) (.+)\. About how many of all the \w+ (.+)\?$/.exec(s)) || (m = /^(\d+) of the (\d+) \w+ .+ are picked by chance, and (\d+) of them (.+)\. Estimate how many of all the \w+ (.+)\.$/.exec(s))) { expect(m[5]).toBe(m[4]); return is((Number(m[3]) * Number(m[2])) / Number(m[1])); }
  if ((m = /^In a random sample of (\d+) \w+ .+?, there are ([\d, and]+) .+\. The \w+ has (\d+) /.exec(s))) { const l = nums(m[2]); expect(l.length).toBe(Number(m[1])); return is(mean(l) * Number(m[3])); }
  if ((m = /^(?:About|Estimate) how many of (?:all )?(\d+) students (?:choose|want a|take the) (\w+)[?.]$/.exec(s)) || (m = /^(\d+) students: about how many more (?:choose|want a|take the) (\w+) than (?:a |the )?(\w+)\?$/.exec(s))) {
    const p = pic(q0.pic, "freq"), t = sum(p.rows.map((r) => r[1])), at = (w: string) => { const r = p.rows.filter((x) => x[0].toLowerCase() === w); expect(r.length).toBe(1); return r[0][1]; }; expect(p.head[1]).toBe("In the sample");
    return is(((at(m[2]) - (m[3] ? at(m[3]) : 0)) * Number(m[1])) / t);
  }
  if ((m = /^In a random sample of (\d+) \w+, (\d+) .+ needs (\d+) good /.exec(s))) return is((Number(m[3]) * Number(m[1])) / (Number(m[1]) - Number(m[2])));
  // ---- 6.2.2 ----
  if (q0.pic?.kind === "bars") {
    const p = pic(q0.pic, "bars"); expect(p.vals.length).toBe(p.labels.length); expect(Math.max(...p.vals)).toBeLessThanOrEqual(p.max);
    if ((m = /mean (?:of the 5 bars )?is (\d+)/.exec(s))) { expect(p.vals.length).toBe(5); const o = p.vals.filter((_, i) => i !== p.ask); expect(o.length).toBe(4); return is(5 * Number(m[1]) - sum(o)); }
    expect(p.ask).toBeUndefined();
    const k = /on average\?$/.test(s) ? "mean" : /(mean|median|range)/.exec(s)![1]; if (/ a (day|week)/.test(s)) expect(p.labels[0]).toBe(s.includes("a day") ? "Mon" : "Wk 1");
    return is(MEAS[k](p.vals));
  }
  if (id.startsWith("g7-6.2.2") && q0.pic?.kind === "freq") { const p = pic(q0.pic, "freq"); return is(mean(p.rows.flatMap(([v, k]) => Array.from({ length: k }, () => Number(v))))); }
  if (id.startsWith("g7-6.2.2") && q0.pic?.kind === "dplot") {
    const p = pic(q0.pic, "dplot"), l = dotsOf(p.from, p.xs);
    if ((m = /(least|greatest) first[.?]$/.exec(s))) return only((o) => { const v = o.toLowerCase().split(", ").map((w) => MEAS[w](l)); expect(v.length).toBe(3); return m![1] === "least" ? v[0] < v[1] && v[1] < v[2] : v[0] > v[1] && v[1] > v[2]; });
    return is(MEAS[/(mode|median|range)/.exec(s)![1]](l));
  }
  // ---- 6.2.4 ----
  if ((m = /^(Three|Four|Five) random samples of \d+ \w+ each have the means ([\d, and]+) /.exec(s))) { const l = nums(m[2]); expect(l.length).toBe({ Three: 3, Four: 4, Five: 5 }[m[1]]); return is(mean(l)); }
  if ((m = /^Two random samples of (\d+) of the (\d+) .+ In the first one (\d+) .+, in the second one (\d+)\. /.exec(s))) return is((abs(Number(m[3]) - Number(m[4])) * Number(m[2])) / Number(m[1]));
  if ((m = /^Three random samples of (\d+) of the (\d+) .+ In them, ([\d, and]+) /.exec(s))) { const l = nums(m[3]); expect(l.length).toBe(3); return is((sum(l) * Number(m[2])) / (3 * Number(m[1]))); }
  if (/^Means of \d+ students each|^Means of random samples/.test(s)) { const p = pic(q0.pic, "dplot"), l = dotsOf(p.from, p.xs); expect([median(l), mode(l)]).toEqual([mean(l), mean(l)]); return only((o) => abs(val(o) - mean(l)) < 1); }
  if ((m = /^In a random sample of (\d+) \w+ .+?, (\d+) .+ In a second one of (\d+) \w+, (\d+) /.exec(s))) return pct((100 * (Number(m[2]) + Number(m[4]))) / (Number(m[1]) + Number(m[3])));
  if (/^Which samples (give the most reliable|would you trust)/.test(s)) { const g = all.map((o) => ({ o, n: nums(o), bad: /volunteer/.test(o) })).filter((x) => !x.bad).sort((a, b) => b.n[0] * b.n[1] - a.n[0] * a.n[1]); expect(g[0].n[0] >= Math.max(...g.map((x) => x.n[0])) && g[0].n[1] >= Math.max(...g.map((x) => x.n[1]))).toBe(true); return only((o) => o === g[0].o); }
  if (/^Three random samples of \d+ \w+ have .+ yes answers\./.test(s)) return only((o) => /^Chance picks other \w+ each time$/.test(o));
  // ---- 6.2.5: marked over all is the same in the catch ----
  if ((m = /^A ranger marks (\d+) .+ catches (\d+) \w+, and (\d+) of them have a mark\./.exec(s))) return is((Number(m[1]) * Number(m[2])) / Number(m[3]));
  if ((m = /^(\d+) \w+ .+ have a mark\. Of (\d+) \w+ caught later, (\d+) have a mark\. .*[Ww]hich proportion/.exec(s))) {
    const N = (Number(m[1]) * Number(m[2])) / Number(m[3]);
    return only((o) => { const h = /^(\w+)\/(\w+) = (\w+)\/(\w+)$/.exec(o)!; expect(h, o).not.toBeNull(); const [a, b, c, d] = h.slice(1).map((x) => (x === "x" ? N : Number(x))); expect(h.slice(1).filter((x) => x === "x").length).toBe(1); return near(a * d, b * c); });
  }
  if ((m = /mixes (\d+) .+ into it\. .+ of (\d+) \w+ then has (\d+) /.exec(s))) return is((Number(m[1]) * Number(m[2])) / Number(m[3]) - Number(m[1]));
  if ((m = /^(\d+) \w+ .+ On each of three days, a ranger catches (\d+) .+ again: ([\d, and]+) of them/.exec(s))) { const l = nums(m[3]); expect(l.length).toBe(3); return is((Number(m[1]) * 3 * Number(m[2])) / sum(l)); }
  if ((m = /^About (\d+) \w+ live .+, and (\d+) of them have a mark\. A ranger catches (\d+) /.exec(s))) return is((Number(m[2]) * Number(m[3])) / Number(m[1]));
  if ((m = /^Last year, about (\d+) .+ marks (\d+) \w+\. Later, (\d+) of (\d+) caught/.exec(s))) return is((Number(m[2]) * Number(m[4])) / Number(m[3]) - Number(m[1]));
  // ---- 6.2.3 and 6.3.1: box plots ----
  if (q0.pic?.kind === "bplot") {
    const p = pic(q0.pic, "bplot"), [a, b] = p.boxes, iq = (x: L) => x[3] - x[1]; unitOk(s + all.join(" "), p.t);
    for (const x of p.boxes) { expect(x.length).toBe(5); expect(x.every((v, i) => (!i || v > x[i - 1]) && Number.isInteger((v - p.from) / p.st) && v >= p.from && v <= p.from + 20 * p.st), `a box plot: ${x}`).toBe(true); }
    const by = (w: string) => (w === "A" ? a : b), part = (i: number, dir: string) => (/over|greater/.test(dir) ? 100 - 25 * i : 25 * i);
    if (id.startsWith("g7-6.2.3")) {
      expect(p.boxes.length).toBe(1);
      if (/interquartile range of this sample|How long is the box/.test(s)) return is(iq(a));
      if (/middle half/.test(s)) return only((o) => o === `${a[1]} and ${a[3]}`);
      if ((m = /^Of (\d+) .+ (over|under) (\d+) /.exec(s))) { const i = a.indexOf(Number(m[3])); expect(i > 0 && i < 4).toBe(true); return is((Number(m[1]) * part(i, m[2])) / 100); }
      if (/^Which (sample belongs|numbers give)/.test(s)) return only((o) => { const l = nums(o); expect(l.length).toBe(7); expect(up(l)).toEqual(l); return quart(l).every((v, i) => v === a[i]); });
      if (/NOT/.test(s)) return only((o) => o === "The mean" || /^The number of \w+$/.test(o));
      if ((m = /^The (greatest|least) number (?:was wrong\. It is|is really) (\d+)\. What changes\?$/.exec(s))) { const v = Number(m[2]); expect(m[1] === "greatest" ? v > a[3] && v !== a[4] : v < a[1] && v !== a[0]).toBe(true); return only((o) => o === "Only the range"); }
      if ((m = /^(\d+) .+ (over|under) (\d+) /.exec(s))) { const i = a.indexOf(Number(m[3])); expect(i > 0 && i < 4).toBe(true); return is((Number(m[1]) * 100) / part(i, m[2])); }
      return null;
    }
    expect([p.boxes.length, ...(p.names ?? [])]).toEqual([2, "A", "B"]);
    if ((m = /interquartile range of ([AB]) than of ([AB])\?$/.exec(s)) || (m = /box of ([AB]) longer than the box of ([AB])\?$/.exec(s))) return is(iq(by(m[1])) - iq(by(m[2])));
    if ((m = /median of ([AB]) (lie\?|with the box of)/.exec(s))) { const v = by(m[1])[2], P = m[1] === "A" ? "B" : "A", x = by(P); return only((o) => { expect(o.endsWith(` of ${P}`) || o.includes(`of ${P}, `)).toBe(true); return /left/.test(o) ? v < x[1] : /right/.test(o) ? v > x[3] : /Exactly/.test(o) ? v === x[2] : v > x[1] && v < x[3] && v !== x[2]; }); }
    if ((m = /^About what percent of ([AB]) is (greater|less) than the (.+) of ([AB])\?$/.exec(s))) { expect(m[1]).not.toBe(m[4]); const i = by(m[1]).indexOf(by(m[4])[QN.indexOf(m[3])]); expect(i > 0 && i < 4).toBe(true); return pct(part(i, m[2])); }
    if (/interquartile ranges/.test(s)) { expect(iq(a)).toBe(iq(b)); return is(abs(a[2] - b[2]) / iq(a)); }
    if (/random samples/.test(s)) { expect(a[0] < b[4] && b[0] < a[4], "they overlap").toBe(true); return only((o) => { const h = /^\w+(?:-\w+)? of ([AB]) usually/.exec(o); if (!h) { expect(/^All of [AB] \w+ more than all of [AB]$|^Both groups are about/.test(o)).toBe(true); return false; } const x = by(h[1]), y = by(h[1] === "A" ? "B" : "A"); return x[2] > y[3] && x[1] > y[1] && x[3] > y[3]; }); }
    if (/varies less|center and spread/.test(s)) return only((o) => { const h = /^([AB]) is greater(?: and varies less|, but ([AB]) varies less)$/.exec(o)!, x = h[1], y = h[2] ?? x, no = (w: string) => by(w === "A" ? "B" : "A"); return by(x)[2] > no(x)[2] && iq(by(y)) < iq(no(y)) && range(by(y)) < range(no(y)); });
    return null;
  }
  // ---- 6.4.1: two dot plots ----
  if (q0.pic?.kind === "dplot" && q0.pic.two) {
    const p = pic(q0.pic, "dplot"), a = dotsOf(p.from, p.xs), b = dotsOf(p.from, p.two!), by = (w: string) => (w === "A" ? a : b), no = (w: string) => (w === "A" ? "B" : "A"); unitOk(s + all.join(" "), p.t);
    expect(p.xs.length).toBe(p.two!.length); expect(Math.max(...p.xs, ...p.two!)).toBeLessThanOrEqual(4); expect(a.length).toBe(b.length);
    if ((m = /(median|range|mean) of ([AB]) (?:greater )?than of ([AB])\?$/.exec(s))) return is(MEAS[m[1]](by(m[2])) - MEAS[m[1]](by(m[3])));
    if ((m = /^How far apart are the (median|range)s of A and B\?$/.exec(s))) return is(abs(MEAS[m[1]](a) - MEAS[m[1]](b)));
    if ((m = /^The (median|range) of ([AB]) is how much greater than that of ([AB])\?$/.exec(s))) return is(MEAS[m[1]](by(m[2])) - MEAS[m[1]](by(m[3])));
    if (/do the means of A and B differ\?$/.test(s)) return is(abs(mean(a) - mean(b)));
    if ((m = /(?:dots of|numbers in) ([AB]) are greater than (?:all dots of|every number in) ([AB])\?$/.exec(s))) return is(by(m[1]).filter((x) => by(m![2]).every((y) => x > y)).length);
    if ((m = /MADs? (?:is|are) (\d(?:\.\d)?)[.?]/.exec(s))) { for (const x of [a, b]) expect(near(mad(x), Number(m[1])), `${mad(x)} ${s}`).toBe(true); return only((o) => near(val(o), Math.round((abs(mean(a) - mean(b)) / mad(a)) * 1e6) / 1e6)); }
    if (/random samples/.test(s)) { expect(Math.min(...a) <= Math.max(...b) && Math.min(...b) <= Math.max(...a), "they overlap").toBe(true); return only((o) => { const h = /^\w+(?:-\w+)? of ([AB]) usually/.exec(o); if (!h) { expect(/^All of [AB] \w+ more than all of [AB]$|^Both groups are about/.test(o)).toBe(true); return false; } const [x, y] = [by(h[1]), by(no(h[1]))]; return median(x) - median(y) >= 3 && mean(x) - mean(y) >= 2; }); }
    if (/^Compare A and B|sentence about A and B/.test(s)) return only((o) => { const h = /^([AB]) has (?:a greater (\w+)|the greatest number of all)$/.exec(o)!, f = h[2] ? MEAS[h[2]] : (l: L) => Math.max(...l); return f(by(h[1])) > f(by(no(h[1]))); });
  }
  return null;
}
