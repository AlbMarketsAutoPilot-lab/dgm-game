// Grade 6 Topic 6 (Understand and Use Percent): every question's answer worked out again from its words, its numbers and its
// picture (squares, strips, boxes, number line), every mistake checked to be wrong, and every worked line in a correction
// checked (test/math-g6.test.ts). Nothing is taken from the generators: each kind of question has its own reader here,
// which gives a test for an option, and exactly the right answer may pass it. A percent is read as its value (35% = 0.35).
import { expect } from "vitest";
import type { Question } from "../../src/math/course";
import type { CountPic } from "../../src/render/art-count";
import { clean, ev, near, worked } from "./check03";

type Ok = (o: string) => boolean;
type M = (string | undefined)[];
type Rule = [RegExp, (m: M, q: Question) => Ok];
const n = Number, sum = (l: number[]) => l.reduce((a, b) => a + b, 0);
const NUM = "((?:\\d+ )?\\d+\\/\\d+|\\d+(?:\\.\\d+)?)", DOL = "\\$(\\d+(?:\\.\\d\\d)?)", PCT = `${NUM}%`;
const X = (s: string) => new RegExp(s.replace(/#%/g, PCT).replace(/\\\$#/g, DOL).replace(/#/g, NUM));
/** the value of a number as written: "12 1/2%", "$3.60", "0.35", "1 3/4" */
const val = (o: string) => { const t = o.replace(/\$/g, "").trim(), p = t.endsWith("%"), b = p ? t.slice(0, -1) : t; expect(/^(?:\d+ )?\d+\/\d+$|^\d+(?:\.\d+)?$/.test(b), `a number: ${o}`).toBe(true); return ev(b) / (p ? 100 : 1); };
const pc = (t: string | undefined) => ev(t!) / 100;
/** the form an answer must have: % for percents, $ for dollars, nothing for numbers */
type Form = "%" | "$" | "";
const eq = (v: number, f: Form = ""): Ok => { expect(Number.isFinite(v) && v > 0, "a value to look for").toBe(true); return (o) => { expect([o.endsWith("%"), o.startsWith("$")], `the form of ${o}`).toEqual([f === "%", f === "$"]); if (f === "$") { expect(/^\$\d+(\.\d\d)?$/.test(o), `whole cents: ${o}`).toBe(true); } return near(val(o), v); }; };
const P = (v: number) => eq(v, "%"), D = (v: number) => { expect(near(v * 100, Math.round(v * 100)), `whole cents: ${v}`).toBe(true); return eq(v, "$"); };
const cnt = (v: number) => { expect(near(v, Math.round(v)), `${v} things`).toBe(true); return eq(Math.round(v)); };
const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a);
/** a fraction or a mixed number in simplest form with this value */
const frac = (v: number): Ok => (o) => { const m = /^(?:\d+ )?(\d+)\/(\d+)$/.exec(o); expect(m, `a fraction: ${o}`).not.toBeNull(); return near(val(o), v) && gcd(n(m![1]), n(m![2])) === 1 && n(m![1]) < n(m![2]); };
const dcm = (v: number): Ok => (o) => { expect(/^\d+(\.\d+)?$/.test(o), `a decimal: ${o}`).toBe(true); return near(n(o), v); };
/** any form: only the value counts */
const same = (v: number): Ok => (o) => near(val(o), v);
/** an estimate: close to the exact result, and every other option far from it */
const about = (e: number, q: Question, f: Form = ""): Ok => { expect(Math.abs(val(clean(q.answer)) / e - 1), `a close estimate: ${q.question}`).toBeLessThan(0.16); return (o) => { expect([o.endsWith("%"), o.startsWith("$")]).toEqual([false, f === "$"]); return Math.abs(val(o) / e - 1) < 0.24; }; };

// ---- pictures ----
type Pic<K extends string> = Extract<CountPic, { kind: K }>;
const pic = <K extends CountPic["kind"]>(q: { pic?: CountPic }, k: K): Pic<K> => { expect(q.pic?.kind, "its picture").toBe(k); return q.pic as Pic<K>; };
const rect = (q: Question) => { const p = pic(q, "fgrid"); expect(p.a <= p.n && p.b <= p.m && !p.top && !p.left).toBe(true); return { k: p.a * p.b, N: p.n * p.m }; };
const grid = (q: Question) => { const p = pic(q, "dgrid"); expect([p.n, p.ks.every((k) => k > 0 && k <= 100)]).toEqual([100, true]); return p.ks; };
/** the boxes of the row with this name, and of all rows */
const boxes = (q: Question, w: string) => { const p = pic(q, "tdia"), r = p.rows.filter(([t]) => t.toLowerCase() === w); expect(r.length, `a row for ${w}`).toBe(1); return { k: r[0][1], N: sum(p.rows.map((x) => x[1])) }; };
/** a strip: its labels fit its parts */
const strip = (q: Question) => { const p = pic(q, "pstrip"), s = p.k / p.n; expect(p.k > 0 && p.k < p.n).toBe(true); if (p.pct !== "?") expect(near(val(p.pct), s), `the label ${p.pct}`).toBe(true); if (typeof p.part === "number" && typeof p.whole === "number") expect(near(p.part / p.whole, s), "the amounts on the strip").toBe(true); return { s, pct: p.pct, part: p.part, whole: p.whole }; };

// ---- which one ----
const best = (q: Question, f: (o: string) => number, up: boolean): Ok => { const all = [q.answer, ...q.wrong.map((w) => w.option)].map((o) => f(clean(o))), m = up ? Math.max(...all) : Math.min(...all); expect(all.filter((x) => near(x, m)).length, `one extreme: ${q.question}`).toBe(1); return (o) => near(f(o), m); };
const sorted = (l: string[], up: boolean): Ok => (o) => { const p = o.split(", "); expect([...p].sort()).toEqual([...l].sort()); const v = p.map(val); return v.every((x, i) => !i || (up ? x > v[i - 1] : x < v[i - 1])); };
const off = (p: string | undefined) => 1 - pc(p);
const cents = (v: number) => { expect(near(v * 100, Math.round(v * 100)), `whole cents: ${v}`).toBe(true); return v; };

const RULES: Record<string, Rule[]> = {
  "6.1.1": [
    [X("^(?:The square has equal parts\\. What percent is blue|What percent of the square is the blue rectangle)\\?$"), (_, q) => { const r = rect(q); return P(r.k / r.N); }],
    [X("^(?:What|Which) percent of (?:the|all) \\w+ are not (\\w+)\\?$"), (m, q) => { const b = boxes(q, m[1]!); return P(1 - b.k / b.N); }],
    [X("^(?:What percent of the \\w+|All the \\w+ are 100%\\. What percent) are (\\w+)\\?$"), (m, q) => { const b = boxes(q, m[1]!); return P(b.k / b.N); }],
    [X("^(?:One|1) big square is (?:100%|the whole)\\. What percent is blue in total\\?$"), (_, q) => { const k = grid(q); expect(k.length).toBe(2); return P(sum(k) / 100); }],
    [X("1 is 100%.*(?:A\\?|A show\\?)$"), (_, q) => { const l = pic(q, "fline"); expect(l.pts!.length === 1 && l.pts![0][1] === "A" && l.pts![0][0] < l.n * l.to).toBe(true); return P(l.pts![0][0] / l.n); }],
    [X("^(?:Which strip is #% blue|In which strip are #% of the parts blue)\\?$"), (m, q) => (o) => { const p = q.optionPics![o] as Pic<"fbar">, b = p.bars[0]; expect(o).toBe(`${b.k} of ${b.n} parts are blue`); return near(b.k / b.n, pc(m[1] ?? m[2])); }],
    [X("^(?:This is|These (\\d+) parts are) #% of a strip\\. How many (?:parts are there in all|make 100%)\\?$"), (m, q) => { const b = pic(q, "fbar").bars[0]; expect(b.k).toBe(b.n); if (m[1]) expect(n(m[1])).toBe(b.k); return cnt(b.k / pc(m[2])); }],
  ],
  "6.1.2": [
    [X("^(?:The whole strip is #\\. How much is the blue part|100% is #\\. How much is #%)\\?$"), (m, q) => { const s = strip(q), W = n(m[1] ?? m[2]); expect([s.whole, s.part]).toEqual([W, "?"]); if (m[3]) expect(near(pc(m[3]), s.s)).toBe(true); return cnt(W * s.s); }],
    [X("^(?:#% of the strip is #\\. How much is 100%|The blue part is #\\. How much is the whole strip)\\?$"), (m, q) => { const s = strip(q), v = n(m[2] ?? m[3]); expect([s.whole, s.part]).toEqual(["?", v]); if (m[1]) expect(near(pc(m[1]), s.s)).toBe(true); return cnt(v / s.s); }],
    [X("^(?:The blue part is|Blue stands for) #\\. How much (?:is the white part|does white stand for)\\?$"), (m, q) => { const s = strip(q).s; return cnt((n(m[1]) * (1 - s)) / s); }],
    [X("^A \\w+ costs \\$#\\. How much is #% of that\\?$"), (m, q) => { expect(near(strip(q).s, pc(m[2]))).toBe(true); return D(n(m[1]) * pc(m[2])); }],
    [X("^How many dollars are #% of \\$#\\?$"), (m, q) => { expect(near(strip(q).s, pc(m[1]))).toBe(true); return D(n(m[2]) * pc(m[1])); }],
    [X("^(?:The (\\w+) part has # more than (\\w+)\\. How much is 100%|There is # more (\\w+) than (\\w+)\\. How much is the whole strip)\\?$"), (m, q) => { const s = strip(q).s, d = n(m[2] ?? m[4]), g = m[1] ?? m[5]; expect(["blue", "white"]).toContain(g); return cnt(d / (g === "blue" ? 2 * s - 1 : 1 - 2 * s)); }],
    [X("^(?:The blue part is|Blue stands for) #\\. How much is #% of the strip\\?$"), (m, q) => cnt((n(m[1]) / strip(q).s) * pc(m[2]))],
  ],
  "6.1.3": [
    [X("^(?:# of the grid is white\\. What percent is white|The white part is #\\. Which percent is that)\\?$"), (m, q) => { const v = 1 - sum(grid(q)) / 100; expect(near(v, ev(m[1] ?? m[2]!))).toBe(true); return P(v); }],
    [X("^(?:One grid is 1 whole\\. Which percent is #|The grids show #\\. What percent is that)\\?$"), (m, q) => { const v = sum(grid(q)) / 100; expect(near(v, ev(m[1] ?? m[2]!))).toBe(true); return P(v); }],
    [X("^(?:# of the square is blue\\. What percent is blue|The blue part is #\\. Which percent is that)\\?$"), (m, q) => { const r = rect(q); expect(m[1] ?? m[2]).toBe(`${r.k}/${r.N}`); return P(r.k / r.N); }],
    [X("^(?:Which fraction of the grid is blue, in simplest form\\?|Write the blue part as a fraction in simplest form\\.)$"), (_, q) => frac(sum(grid(q)) / 100)],
    [X("^\\w+ paints # of a grid with 100 small squares\\. What percent of the grid is painted\\?$"), (m) => P(ev(m[1]!))],
    [X("^A grid has 100 small squares(?:\\. The blue part is|, and) # of (?:the grid|it is blue)\\. What percent (?:is that|of the grid is blue)\\?$"), (m) => P(ev(m[1]!))],
  ],
  "6.2.1": [
    [X("^(?:Write #% as a decimal\\.|Which decimal is equal to #%\\?)$"), (m) => dcm(pc(m[1] ?? m[2]))],
    [X("^(?:Write #% as a fraction in simplest form\\.|Which fraction is equal to #%\\?)$"), (m) => frac(pc(m[1] ?? m[2]))],
    [X("^(?:Write # as a percent\\.|What percent is equal to #\\?|Write # as an exact percent\\.|Which percent is exactly equal to #\\?)$"), (m) => P(ev(m.slice(1).find((x) => x)!))],
    [X("^Which one (?:is equal to|has the same value as) #\\?$"), (m) => same(n(m[1]))],
    [X("^Order from (least|greatest) to (?:least|greatest): (.+?)\\.(?: Which order is right\\?)?$"), (m) => sorted(m[2]!.split(", "), m[1] === "least")],
  ],
  "6.2.2": [
    [X("^.*?(\\d+) of (?:the )?(\\d+) (?:free throws|seats|players).*(Which decimal shows this part|What percent is that)\\?$"), (m) => (m[3]!.startsWith("Which") ? dcm : P)(n(m[1]) / n(m[2]))],
    [X("(?:#% is copper|#% of the \\w+ (?:on a playlist are new|in a stadium are sold)|battery is at #%)\\. What fraction (?:is zinc|of the \\w+ is (?:not new|not sold|used up))\\?$"), (m) => frac(1 - pc(m[1] ?? m[2] ?? m[3]))],
    [X("^Part of all games won: (.*?)\\. Which team (won the greatest part|is the best one|won the smallest part|is the weakest one)\\?$"), (m, q) => { const t = Object.fromEntries(m[1]!.split(", ").map((x) => { const i = x.indexOf(" "); return [x.slice(0, i), val(x.slice(i + 1))]; })); return best(q, (o) => t[o], /greatest|best/.test(m[2]!)); }],
    [X("the ratio of (\\w+) to (\\w+) is (\\d+):(\\d+)\\. (?:What|Which) percent of (?:the|all) \\w+ are (\\w+)\\?$"), (m) => { expect(m[5]).toBe(m[1]); return P(n(m[3]) / (n(m[3]) + n(m[4]))); }],
    [X("^# of .*?\\. #% of (?:these|the children|the planted part) .*What percent of (?:all|the whole) "), (m) => P(ev(m[1]!) * pc(m[2]))],
    [X("^(?:A club|In a forest|A salad).*? # (?:on trips|of the trees are oaks|lettuce), # (?:on food|are pines|tomato), #% (?:on music|are elms|carrot), and the rest (?:is|on|are) (sports|maples|cheese)\\. What fraction .*\\b(sports|maples|cheese)\\?$"), (m) => { expect(m[4]).toBe(m[5]); return frac(1 - ev(m[1]!) - n(m[2]) - pc(m[3])); }],
  ],
  "6.3.1": [
    [X("^(?:Write #% as a decimal\\.|Which decimal is equal to #%\\?)$"), (m) => dcm(pc(m[1] ?? m[2]))],
    [X("^(?:Write # as a percent\\.|Which percent is equal to #\\?)$"), (m) => P(ev(m[1] ?? m[2]!))],
    [X("^(?:Write #% as a mixed number in simplest form\\.|Which mixed number is equal to #%\\?)$"), (m) => frac(pc(m[1] ?? m[2]))],
    [X("^(?:Write #% as a fraction\\.|Which fraction is equal to #%\\?)$"), (m) => frac(pc(m[1] ?? m[2]))],
    [X("^A video had # views on Monday and # views on Tuesday\\. What percent of Monday's views did it have on Tuesday\\?$"), (m) => P(n(m[2]) / n(m[1]))],
    [X("^A town had # people in 1950\\. Now it has # people\\. What percent of the number in 1950 is that\\?$"), (m) => P(n(m[2]) / n(m[1]))],
    [X("^A club wanted to sell # tickets\\. It sold # tickets\\. What percent of its goal did it reach\\?$"), (m) => P(n(m[2]) / n(m[1]))],
    [X("goes up by #%\\. (?:How many times the old (?:number|price) is the new one|By which number is the old (?:number|price) multiplied)\\?$"), (m) => dcm(1 + pc(m[1]))],
  ],
  "6.4.1": [
    [X("^(?:About how much is|Which number is the best estimate of) #% of #\\?$"), (m, q) => about(pc(m[1]) * n(m[2]), q)],
    [X("#% of #(?:\\?|\\. What helps you best\\?)$"), (m, q) => { const e = pc(m[1]) * n(m[2]), f = (o: string) => { const t = /^(\S+) of (\d+)$/.exec(o)!; return ev(t[1]) * n(t[2]); }, near2 = (o: string) => { const t = /^(\S+) of (\d+)$/.exec(o)!; return Math.abs(ev(t[1]) - pc(m[1])) <= 0.0201 && Math.abs(n(t[2]) / n(m[2]) - 1) < 0.07; }; expect(Math.abs(f(clean(q.answer)) / e - 1)).toBeLessThan(0.16); return near2; }],
    [X("^A city has # street lights\\. #% of them|^A library has # books, and #% of them|^# (?:fans watch a game, and|people answer a survey\\.) #% of them"), (m, q) => { const v = m.slice(1).filter((x) => x); return about(n(v[0]) * pc(v[1]), q); }],
    [X("^A dinner costs \\$#\\. \\w+ leaves a #% tip\\.|^\\w+ pays \\$# for a taxi and adds a tip of #%\\.|^Skates cost \\$#\\. Today they are #% off\\. About how much does \\w+ save|^\\w+ earns \\$# and saves #% of it\\."), (m, q) => { const v = m.slice(1).filter((x) => x); return about(n(v[0]) * pc(v[1]), q, "$"); }],
    [X("^\\w+ estimates #% of # with #% of # = #\\.|^To estimate #% of #, \\w+ takes #% of # and gets #\\."), (m) => { const v = m.slice(1).filter((x) => x), [p, N, b, R, g] = [pc(v[0]), n(v[1]), pc(v[2]), n(v[3]), n(v[4])]; expect(near(b * R, g) && b > p === R > N && b !== p && R !== N).toBe(true); return (o) => { const t = /^Too (high|low): both were rounded (up|down)$/.exec(o)!; return (t[1] === "high") === g > p * N && (t[2] === "up") === R > N; }; }],
    [X("^(?:At one school, #% of the # students .* it is #% of #\\.|On Friday, #% of # visitors .* #% of # visitors do\\.) About how many .* in all\\?$"), (m, q) => { const v = m.slice(1).filter((x) => x); return about(pc(v[0]) * n(v[1]) + pc(v[2]) * n(v[3]), q); }],
  ],
  "6.5.1": [
    [X("^Which one (?:has the same value|gives the same result) as #% of #\\?$"), (m) => (o) => { const t = X("^#% of #$").exec(o)!; return near(pc(t[1]) * n(t[2]), pc(m[1]) * n(m[2])); }],
    [X("^(?:Find #% of #% of #\\.|First take #% of #\\. How much is #% of the result\\?)$"), (m) => (m[1] ? cnt(pc(m[1]) * pc(m[2]) * n(m[3])) : cnt(pc(m[4]) * n(m[5]) * pc(m[6])))],
    [X("^(?:How much greater is #% of # than #% of #\\?|Find #% of # and #% of #\\. What is the difference\\?)$"), (m) => { const v = m.slice(1).filter((x) => x); return cnt(pc(v[0]) * n(v[1]) - pc(v[2]) * n(v[3])); }],
    [X("^(?:Find|Calculate|How much is|Which number is) #% of #[.?](?: It is more than #\\.)?$"), (m) => { if (m[3]) expect(m[3] === m[2] && pc(m[1]) > 1).toBe(true); return eq(pc(m[1]) * n(m[2])); }],
  ],
  "6.5.2": [
    [X("^What percent of # hours? is # minutes\\?$"), (m) => P(n(m[2]) / 60 / n(m[1]))],
    [X("^A movie of # hours? has run for # minutes\\. What percent of the movie is over\\?$"), (m) => P(n(m[2]) / 60 / n(m[1]))],
    [X("^What percent of # is #\\?$"), (m) => P(ev(m[2]!) / ev(m[1]!))],
    [X("^# is what percent of #\\?$"), (m) => P(ev(m[1]!) / ev(m[2]!))],
    [X("greatest percent"), (_, q) => best(q, (o) => { const [a, b] = o.split(" of ").map(n); expect(a < b).toBe(true); return a / b; }, true)],
  ],
  "6.5.3": [
    [X("^(?:A stadium has # parking spots, and #% of them are full\\. How many spots are full|A museum has # visitors in a week\\. #% of them are teens\\. How many teens come|An app has # users, and #% of them pay for it\\. How many users pay|A band sells # tickets, #% of them online\\. How many tickets are sold online)\\?$"), (m) => { const v = m.slice(1).filter((x) => x); return cnt(n(v[0]) * pc(v[1])); }],
    [X("^(?:# students take a test, and #% of them pass\\. How many students do not pass|A printer has # sheets of paper\\. It uses #% of them\\. How many sheets are left|A farmer picks # pears and sells #% of them\\. How many pears are not sold|A train has # seats, and #% of them are taken\\. How many seats are free)\\?$"), (m) => { const v = m.slice(1).filter((x) => x); return cnt(n(v[0]) * off(v[1])); }],
    [X("^(?:# people vote .*? # say yes, # say no, .* are not sure\\. What percent are not sure|A shop has # bikes: # for the road, # for the mountains, and the others for kids\\. What percent of the bikes are for kids|Of # emails, # are read, # are deleted, and the others are new\\. What percent of the emails are new)\\?$"), (m) => { const v = m.slice(1).filter((x) => x).map(n); return P((v[0] - v[1] - v[2]) / v[0]); }],
    [X("^(?:# people run in a race\\. #% are adults, #% are teens, and the others are children\\. How many children run|A factory makes # toys: #% cars, #% planes, and the others are boats\\. How many boats does it make|A radio station has # songs: #% are pop, #% are rock, and the others are jazz\\. How many jazz songs does it have)\\?$"), (m) => { const v = m.slice(1).filter((x) => x); return cnt(n(v[0]) * (1 - pc(v[1]) - pc(v[2]))); }],
    [X("^(?:# students .*? #% of them take a bus, and #% of these take Bus 7\\. How many students take Bus 7|A company has # workers\\. #% of them work at home, and #% of these have a dog\\. How many workers at home have a dog|# seeds are planted, and #% of them grow\\. #% of the plants that grow have flowers\\. How many plants have flowers)\\?$"), (m) => { const v = m.slice(1).filter((x) => x); return cnt(n(v[0]) * pc(v[1]) * pc(v[2])); }],
    [X("^(\\w+) has (?:read|edited|sorted) #% of # (\\w+)\\. (\\w+) has (?:read|edited|sorted) #% of # \\w+\\. "), (m) => { const a = pc(m[2]) * n(m[3]), b = pc(m[6]) * n(m[7]); cnt(a); cnt(b); return (o) => { const t = /^(\w+), by (\d+) (\w+)$/.exec(o)!; expect(t[3]).toBe(m[4]); return t[1] === (a > b ? m[1] : m[5]) && near(n(t[2]), Math.abs(a - b)); }; }],
  ],
  "6.5.4": [
    [X("^(?:Find|How much is|Which number is) #% of #[.?]$"), (m) => eq(pc(m[1]) * n(m[2]))],
    [X("^A family earns \\$# in a month and spends #% of it on rent\\. How much is the rent\\?$"), (m) => D(n(m[1]) * pc(m[2]))],
    [X("^A ring .* The gold is worth #% of the price of \\$#\\. How much is that\\?$"), (m) => D(n(m[2]) * pc(m[1]))],
    [X("^\\w+ puts \\$# into a savings account\\. After one year, the bank pays #% of this as interest\\. How much is the interest\\?$"), (m) => D(n(m[1]) * pc(m[2]))],
    [X("^A family insures a boat worth \\$#\\. The insurance costs #% of its value for one year\\. How much is that\\?$"), (m) => D(n(m[1]) * pc(m[2]))],
  ],
  "6.5.5": [
    [X("^A \\w+ costs \\$#\\. The sales tax is #%\\. (?:How much is the tax|How many dollars of tax do you pay)\\?$"), (m) => D(n(m[1]) * pc(m[2]))],
    [X("^(?:\\w+ gets a haircut for \\$# and adds an? #% tip\\. How much does \\w+ pay in all|A meal costs \\$#\\. \\w+ leaves a tip of #%\\. How much is that together)\\?$"), (m) => D(n(m[1] ?? m[3]) * (1 + pc(m[2] ?? m[4])))],
    [X("^(?:A store buys a radio for|A bike shop pays|A furniture store buys a chair for) \\$#(?: for a bike rack)?\\. The mark-up is #%\\. (?:What is the price in the store|How much does a customer pay for it|For how much is it sold)\\?$"), (m) => D(n(m[1]) * (1 + pc(m[2])))],
    [X("^\\w+ sells phones and earns \\$# a week plus #% of the sales\\. This week the sales are \\$#\\. How much does \\w+ earn\\?$"), (m) => D(n(m[1]) + pc(m[2]) * n(m[3]))],
    [X("^\\w+ works in a shoe store for \\$# a week and a commission of #% of all sales\\. How much is that for sales of \\$#\\?$"), (m) => D(n(m[1]) + pc(m[2]) * n(m[3]))],
    [X("^\\w+ (?:earns|has) \\$# (?:on Saturday and saves|and gives) #% of it(?: to an animal shelter)?\\. (?:How much money can \\w+ still spend|How much money is left)\\?$"), (m) => D(n(m[1]) * off(m[2]))],
    [X("\\$#(?: without tax and|\\. With the tip, \\w+ pays| and sells it for) \\$#(?: with tax)?\\. What percent is the (?:tax|tip|mark-up)\\?$"), (m) => P(n(m[2]) / n(m[1]) - 1)],
    [X("^The food in a restaurant costs \\$#\\. (?:\\w+ pays|There is) #% tax,? and (?:\\w+ adds )?an? #% tip, both on the (?:price of the food|food only)\\. How much (?:is the bill|does \\w+ pay) in all\\?$"), (m) => { cents(n(m[1]) * pc(m[2])); return D(n(m[1]) * (1 + pc(m[2]) + pc(m[3]))); }],
    [X("^A store buys a tent for \\$# and marks it up by #%\\. (?:Then #% sales tax is added\\. How much does a customer pay|A customer also pays #% sales tax on the new price\\. How much is that in all)\\?$"), (m) => D(cents(n(m[1]) * (1 + pc(m[2]))) * (1 + pc(m[3] ?? m[4])))],
  ],
  "6.5.6": [
    [X("^A \\w+ costs \\$#\\. (?:It is on sale for|In a sale it is) #% off\\. (?:What is the sale price|How much does it cost now)\\?$"), (m) => D(n(m[1]) * off(m[2]))],
    [X("costs \\$#\\. (?:With a coupon, it is|The store takes) #% off\\. (?:How much money do you save|How many dollars is the discount)\\?$"), (m) => D(n(m[1]) * pc(m[2]))],
    [X("goes down from \\$# to \\$#\\. What percent off is that\\?$"), (m) => P(1 - n(m[2]) / n(m[1]))],
    [X("is on sale for \\$#\\. The regular price is \\$#\\. What percent is the discount\\?$"), (m) => P(1 - n(m[1]) / n(m[2]))],
    [X("^Two stores sell .* Store A: \\$#, now #% off\\. Store B: \\$#, now #% off\\. (?:Which store is cheaper, and by how much|Where do you pay less, and how much less)\\?$"), (m) => { const a = cents(n(m[1]) * off(m[2])), b = cents(n(m[3]) * off(m[4])); return (o) => { const t = X("^Store (A|B), by \\$#$").exec(o)!; return t[1] === (a < b ? "A" : "B") && near(n(t[2]), Math.round(Math.abs(a - b) * 100) / 100); }; }],
    [X("costs \\$# and is #% off\\. (?:With a coupon, you get another #% off the sale price\\. How much do you pay|At the checkout, #% is taken off the sale price too\\. What is the last price)\\?$"), (m) => D(cents(n(m[1]) * off(m[2])) * off(m[3] ?? m[4]))],
    [X("costs \\$# and is on sale for #% off\\. (?:The #% sales tax is added to the sale price\\. How much do you pay in all|You also pay #% sales tax on the sale price\\. What is the total)\\?$"), (m) => D(cents(n(m[1]) * off(m[2])) * (1 + pc(m[3] ?? m[4])))],
  ],
  "6.6.1": [
    [X("^(?:#% of a number is #\\. What is the number\\?|# is #% of what number\\?)$"), (m) => (m[1] ? eq(ev(m[2]!) / pc(m[1])) : eq(ev(m[3]!) / pc(m[4])))],
    [X("^(?:After #% of the tickets are sold, # tickets are left\\. How many tickets were there at first|A baker sells #% of the rolls\\. Then # rolls are left\\. How many rolls did the baker make|#% of the runners finish a race\\. The other # runners stop\\. How many runners started)\\?$"), (m) => { const v = m.slice(1).filter((x) => x); return cnt(n(v[1]) / off(v[0])); }],
    [X("^(?:# students, or #% of a school, are in a club\\. How many students of the school are not in a club|# trees in a park are oaks\\. That is #% of all its trees\\. How many trees are not oaks|# seats, or #% of a theater, are sold\\. How many seats are not sold)\\?$"), (m) => { const v = m.slice(1).filter((x) => x); return cnt((n(v[0]) / pc(v[1])) * off(v[1])); }],
  ],
  "6.6.2": [
    [X("^# of # (?:fans cheer|seats are taken|photos are new)\\. What percent is that\\?$"), (m, q) => { const s = strip(q); expect([s.pct, s.part, s.whole]).toEqual(["?", n(m[1]), n(m[2])]); return P(n(m[1]) / n(m[2])); }],
    [X("^# (?:players train today|songs are saved|trees are planted|cars are parked)\\. How many (?:are in the club|songs are there in all|trees is the goal|cars fit in the lot)\\?$"), (m, q) => { const s = strip(q); expect([s.part, s.whole]).toEqual([n(m[1]), "?"]); return cnt(n(m[1]) / s.s); }],
    [X("^Blue is (?:sold|read|used)\\. # (?:tickets|pages|stickers) are left\\. (?:How many were there|How long is the book)\\?$"), (m, q) => cnt(n(m[1]) / (1 - strip(q).s))],
    [X("^(?:This year is #% of last year\\. How much was last year|# is #% of last year's number\\. What was that)\\?$"), (m, q) => { const p = pic(q, "tdia"), [a, b] = p.rows.map((r) => r[1]); expect(near(b / a, pc(m[1] ?? m[3])) && p.vals![0] === "?").toBe(true); if (m[2]) expect(p.vals![1]).toBe(n(m[2])); return cnt((n(p.vals![1]) * a) / b); }],
    [X("^(?:This year is #% of last year\\. How much is this year|Last year was #\\. This year is #% of that\\. How much)\\?$"), (m, q) => { const p = pic(q, "tdia"), [a, b] = p.rows.map((r) => r[1]); expect(near(b / a, pc(m[1] ?? m[3])) && p.vals![1] === "?").toBe(true); if (m[2]) expect(p.vals![0]).toBe(n(m[2])); return cnt((n(p.vals![0]) * b) / a); }],
    [X("^Blue is also #% of a new strip\\. (?:How much is the whole new strip|What is its 100%)\\?$"), (m, q) => { const s = strip(q); return cnt((n(s.whole) * s.s) / pc(m[1])); }],
    [X("^(?:\\w+ has \\$# for a trip\\. How much more makes #%|A team has \\$#\\. How many dollars are missing to #%)\\?$"), (m, q) => { const s = strip(q), v = n(m[1] ?? m[3]); expect([s.part, s.whole]).toEqual([v, "?"]); return D(Math.round((v / s.s) * (pc(m[2] ?? m[4]) - s.s) * 100) / 100); }],
  ],
  "6.6.3": [
    [X("^A [a-z ]+ is #% off and costs \\$# now\\. What was the original price\\?$"), (m) => D(n(m[2]) / off(m[1]))],
    [X("^After a discount of #%, a [a-z ]+ costs \\$#\\. How much did it cost before the sale\\?$"), (m) => D(n(m[2]) / off(m[1]))],
    [X("^(?:A [a-z ]+ is #% off, and you save \\$#\\. What was the original price|A discount of #% on a [a-z ]+ is \\$#\\. How much did the [a-z ]+ cost before)\\?$"), (m) => D(n(m[2] ?? m[4]) / pc(m[1] ?? m[3]))],
    [X("^\\w+ pays \\$# for a [a-z ]+ that is #% off\\. What was the regular price\\?$"), (m) => D(n(m[1]) / off(m[2]))],
    [X("^A sign says: #% off, now only \\$#\\. What was the price of the [a-z ]+ before\\?$"), (m) => D(n(m[2]) / off(m[1]))],
    [X("^A [a-z ]+ is #% off\\. With a coupon, \\w+ gets \\$# more off the sale price and pays \\$#\\. (?:What was the original price|How much was it before the sale)\\?$"), (m) => D((n(m[2]) + n(m[3])) / off(m[1]))],
    [X("^\\w+ buys # equal shirts at #% off and pays \\$# in all\\. (?:What was the original price of one shirt|How much did one shirt cost before the sale)\\?$"), (m) => D(n(m[3]) / n(m[1]) / off(m[2]))],
    [X("^A [a-z ]+ was #% off\\. Then the store took another #% off the sale price\\. (?:Now it costs \\$#\\. What was the original price|The price is \\$# now\\. How much was it at the very beginning)\\?$"), (m) => D(n(m[3] ?? m[4]) / off(m[2]) / off(m[1]))],
    [X("^A [a-z ]+ costs \\$# after #% off\\. \\w+ adds #% of \\$# to find the original price\\. (?:How much too low is this result|By how much does \\w+ miss the right price)\\?$"), (m) => { expect([m[3], m[4]]).toEqual([m[2], m[1]]); return D(Math.round((n(m[1]) / off(m[2]) - n(m[1]) * (1 + pc(m[2]))) * 100) / 100); }],
  ],
};
/** a value without rounding, as the reader of worked lines takes it */
const plain = (x: number) => { const t = x.toFixed(14).replace(/0+$/, "").replace(/\.$/, ""); return t === "" ? "0" : t; };

export function checkT6(q: Question, id: string): boolean | null {
  const t = clean(q.question); let ok: Ok | undefined;
  for (const [r, f] of RULES[id.slice(3)] ?? []) { const m = r.exec(t); if (m) { ok = f(m, q); break; } }
  if (!ok) return null;
  const key = (o: string) => (q.optionPics ? o : clean(o));
  expect(ok(key(q.answer)), `${q.question} => ${q.answer}`).toBe(true);
  for (const w of q.wrong) expect(ok(key(w.option)), `a second right answer: ${q.question} => ${w.option}`).toBe(false);
  // the worked lines: "35% of 140 = 0.35 × 140 = 49", "3/4 of 2900 is 2175", "18 of 24 is 75%"
  const ONE = new RegExp(`(?<![\\d./])\\$?${NUM}(%?) of \\$?${NUM} is \\$?${NUM}(%?)(?![\\d/])`, "g"), PC = new RegExp(`(?<![\\d./])${NUM}%`, "g"), OF = new RegExp(`(?<![\\d./])${NUM}% of (?=\\$?\\d)`, "g");
  for (const s of [q.right, ...q.wrong.map((w) => w.text)]) {
    const c = clean(s); expect(/NaN|undefined|Infinity/.test(c), s).toBe(false);
    for (const m of c.matchAll(ONE)) { const a = ev(m[1]) / (m[2] ? 100 : 1), b = ev(m[3]), v = ev(m[4]) / (m[5] ? 100 : 1); expect(near(m[5] ? a / b : a * b, v), `${m[0]} in: ${s}`).toBe(true); }
    worked(c.replace(OF, (_, p: string) => `${plain(ev(p) / 100)} × `).replace(PC, (_, p: string) => plain(ev(p) / 100)));
  }
  return true;
}
