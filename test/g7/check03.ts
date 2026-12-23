// Grade 7 Topic 3 (Analyze and Solve Percent Problems): every question's answer worked out again from its words, its numbers and
// its picture (strips and boxes), every mistake checked to be wrong, and every calculation in a correction checked
// (test/math-g7.test.ts). Each chapter has its own reader. Nothing is taken from the generators.
import { expect } from "vitest";
import type { Question } from "../../src/math/course";
import type { PStrip, TDia } from "../../src/render/art-vol";

const clean = (t: string) => t.replace(/\u00a0/g, " ").replace(/(\d),(?=\d{3}(?!\d))/g, "$1");
const near = (a: number, b: number, e = 1e-7) => Math.abs(a - b) < e * Math.max(1, Math.abs(b));
const N1 = "(?:\\d+ \\d+\\/\\d+|\\d+\\/\\d+|\\d+(?:\\.\\d+)?)";
/** one number: 3/4, 6 1/4%, 0.25, $27.50; a percent stays the number in front of its sign */
function num(t: string): number {
  expect(new RegExp(`^\\$?${N1}%?$`).test(t), `a number: ${t}`).toBe(true);
  return t.replace(/[$%]/g, "").split(" ").reduce((v, p) => { const [a, b] = p.split("/"); return v + (b ? Number(a) / Number(b) : Number(a)); }, 0);
}
const nums = (t: string) => (t.match(new RegExp(`\\$?${N1}`, "g")) ?? []).map(num);
/** the value of a calculation; "35% of 140" is 0.35 × 140 */
const ev = (e: string): number => {
  const s = e.replace(/\$/g, "").replace(/(\d+) (\d+)\/(\d+)/g, "($1+$2/$3)").replace(/(\d+(?:\.\d+)?|\([^()]+\))%( of (?=[\d(]))?/g, (_, x: string, o?: string) => `(${x}/100)${o ? "*" : ""}`).replace(/(?<![.\d+/)(])(\d+(?:\.\d+)?)\/(\d+(?:\.\d+)?)/g, "($1/$2)").replace(/×/g, "*").replace(/÷/g, "/").replace(/−/g, "-");
  expect(/^[\d\s.+\-*/()]+$/.test(s), `an expression: ${e}`).toBe(true);
  return Function(`return (${s});`)() as number;
};
/** every calculation "… = …" of a text is true */
const worked = (t: string) => {
  const s = t.replace(/\.(?=\s|$)/g, ";").replace(/(\d%) of (?=\$?\d)/g, "$1 ×× ");
  for (const m of s.matchAll(/[\d.$%/+−×÷ =]*=[\d.$%/+−×÷ =]*/g)) {
    const l = m[0].replace(/ ×× /g, " of ").split("=").map((x) => x.trim());
    if (l.some((x) => !x || /^[+−×÷/]|[+−×÷/]$/.test(x)) || /[a-z]$/.test(s.slice(0, m.index)) || /^[a-z]/.test(s.slice(m.index! + m[0].length))) continue;
    const v = l.map(ev); for (const x of v) expect(near(x, v[0]), `${m[0]} in: ${t}`).toBe(true);
  }
};
type F = (n: number[], s: string) => number;
const W3: Record<string, number> = { third: 3, fourth: 4, fifth: 5 };
const f = (p: number) => 1 + p / 100, g = (p: number) => 1 - p / 100;
/** [chapter, words, the answer from the numbers of the question in their order] */
const RD: [string, RegExp, F][] = [
  ["1.1", /^(What|Which) number is .*% of [\d.]+\?$|^Which number is equal to|^Work out|^How much is .* of the number|^Find .* of the number|^What do you get/, (n) => (n[0] * n[1]) / 100],
  ["1.1", /^Subtract|^How much less/, (n) => (n[2] * n[3] - n[0] * n[1]) / 100],
  ["1.2", /free\?|not sprout\?|offline\?|have mistakes\?/, (n) => n[0] * g(n[1])],
  ["1.2", /the number is .*% of that/, (n) => n[0] * f(n[1]) - 2 * n[0]],
  ["1.2", /of the others/, (n) => n[0] * g(n[1]) * g(n[2])],
  ["1.2", /of the May amount/, (n) => n[0] - (n[0] * n[1]) / 100 - (n[0] * n[1] * n[2]) / 10000],
  ["1.2", /^Grade 7 has/, (n) => (n[1] * n[4] + n[3] * n[6]) / (n[1] + n[3])],
  ["1.2", /^A team (has )?won/, (n) => { expect(n[4]).toBe(n[1] + n[2]); return (n[3] * n[4] - n[0] * n[1]) / 100; }],
  ["2.1", /% of x (=|is) [\d.]+\.( What is x\?)?$/, (n) => (100 * n[1]) / n[0]],
  ["2.1", /^(Solve the equation: )?x% of/, (n) => (100 * n[1]) / n[0]],
  ["2.1", /What is \d+% of x\?|how much is \d+% of x\?/, (n) => (n[1] * n[2]) / n[0]],
  ["2.1", /% of x( =| is as much as) \d+% of/, (n) => (n[1] * n[2]) / n[0]],
  ["2.2", /both save the same\?|coupons equal\?/, (n) => (100 * n[1]) / n[0]],
  ["3.1", /% of the .*\. That is \d+ .* (How many)/, (n) => (100 * n[1]) / n[0]],
  ["3.1", /percent (is that|is this)\?/, (n) => (100 * n[0]) / n[1]],
  ["3.1", /What is its (income|whole budget)/, (n) => (100 * n[1]) / n[0]],
  ["3.1", /The other \d+ are/, (n) => (n[0] * n[2]) / (100 - n[0] - n[1])],
  ["3.1", /^This year \d+ .* of last year's number/, (n) => n[0] - (100 * n[0]) / n[1]],
  ["3.3", /^A seller gets/, (n) => (n[0] * n[1]) / 100], ["3.3", /^An agent earns/, (n) => (n[0] * n[1]) / 100],
  ["3.3", /^The sales tax is .*(costs)/, (n, s) => (/Including tax/.test(s) ? n[1] / f(n[0]) : n[1] * f(n[0]))],
  ["3.3", /for the work/, (n) => (100 * n[1]) / n[0]],
  ["3.3", /plus a commission/, (n) => n[0] + (n[1] * n[2]) / 100],
  ["3.3", /^With a sales tax/, (n) => n[1] / f(n[0])],
  ["3.3", /of the sales above/, (n) => n[2] + (100 * (n[3] - n[0])) / n[1]],
  ["4.1", /^A number (grows|falls) from/, (n) => (100 * Math.abs(n[1] - n[0])) / n[0]],
  ["4.1", /^Which number is .*% (greater|less) than/, (n, s) => n[1] * (/greater/.test(s) ? f(n[0]) : g(n[0]))],
  ["4.1", /^(Increase|Decrease) \d+ by/, (n, s) => n[0] * (/^Inc/.test(s) ? f(n[1]) : g(n[1]))],
  ["4.1", /^Which factor makes a number .* (greater|smaller)\?/, (n, s) => (/greater/.test(s) ? f(n[0]) : g(n[0]))],
  ["4.1", /^By which number do you multiply to/, (n, s) => (/increase/.test(s) ? f(n[0]) : g(n[0]))],
  ["4.2", /By what percent did the number (grow|fall)\?/, (n, s) => { expect(n[1] > n[0], s).toBe(/grow\?/.test(s)); return (100 * Math.abs(n[1] - n[0])) / n[0]; }],
  ["4.2", /% (more|fewer) (on|in)/, (n, s) => n[0] * (/% more/.test(s) ? f(n[1]) : g(n[1]))],
  ["4.2", /after the price went (up|down)/, (n, s) => { const o = /went up/.test(s) ? n[0] - n[1] : n[0] + n[1]; expect(/(rise\?|increase is)/.test(s)).toBe(/went up/.test(s)); return (100 * n[1]) / o; }],
  ["4.2", /visitors in April/, (n, s) => n[0] * (/rose by \d+% in May/.test(s) ? f(n[1]) : g(n[1])) * (/rose by \d+% in June/.test(s) ? f(n[2]) : g(n[2]))],
  ["4.3", /Really it is/, (n) => (100 * Math.abs(n[0] - n[1])) / n[1]],
  ["4.3", /^A scale shows|^A bag of/, (n) => (100 * Math.abs(n[0] - n[1])) / n[1]],
  ["4.3", /too (high|low)/, (n, s) => n[0] / (/too high/.test(s) ? f(n[1]) : g(n[1]))],
  ["4.3", /^The side of a square/, (n) => 100 * Math.abs((n[1] / n[0]) ** 2 - 1)],
  ["4.4", /^A club grew by \d+% and|^After an increase|^A channel gained/, (n) => n[1] / f(n[0])],
  ["4.4", /^The number of frogs|^After a decrease|^A store sold/, (n) => n[1] / g(n[0])],
  ["4.4", /^The number of (books|trees|bikes|workers) .* That was/, (n, s) => { const u = /grew/.test(s); expect(/ more\./.test(s)).toBe(u); return (100 * n[1]) / n[0] + (u ? n[1] : -n[1]); }],
  ["4.4", /in the first year and lost/, (n) => n[2] / g(n[1]) / f(n[0])],
  ["4.4", /^Two shops/, (n) => n[0] / g(n[2]) - n[0] / f(n[1])],
  ["5.1", /^A store buys .* selling price\?|The markup is .* For how much/, (n) => n[0] * f(n[1])],
  ["5.1", /^The price tag|gets a markdown/, (n) => n[0] * g(n[1])],
  ["5.1", /Later it is/, (n) => n[0] * f(n[1]) * g(n[2])],
  ["5.1", /^A shop pays .* sells it/, (n) => (100 * (n[1] - n[0])) / n[0]],
  ["5.1", /then sells it at/, (n) => 100 * f(n[0]) * g(n[1]) - 100],
  ["5.1", /^A store pays .* In a sale/, (n) => (n[0] * f(n[2])) / g(n[1])],
  ["5.2", /^A \w+ costs \$[\d.]+\. (With sales tax you pay|The total with sales tax)/, (n) => (100 * (n[1] - n[0])) / n[0]],
  ["5.2", /is on sale for|goes from/, (n) => (100 * (n[0] - n[1])) / n[0]],
  ["5.2", /with the tip/, (n) => (100 * (n[1] - n[0])) / n[0]],
  ["5.2", /^One \w+ costs/, (n) => 100 * (1 - n[1] / (n[2] * n[0]))],
  ["5.2", /Then another/, (n) => 100 * (1 - g(n[0]) * g(n[1]))],
  ["5.2", /With sales tax on the sale price/, (n) => 100 * (n[2] / (n[0] * g(n[1])) - 1)],
  ["5.3", /^A coupon takes|^With a member card/, (n) => (n[0] * n[1]) / 100],
  ["5.3", /^You buy a/, (n) => ((n[0] + n[1]) * n[2]) / 100],
  ["5.3", /goes to taxes/, (n) => n[0] - (n[0] * n[1]) / 100 - (n[0] * n[2]) / 100],
  ["5.3", /for shipping/, (n) => n[0] * g(n[1]) + n[2]],
  ["5.3", /takes no tax on the first/, (n) => n[0] + (n[2] - n[0]) * f(n[1])],
  ["5.4", /is marked down by|^After a markdown/, (n) => n[1] / g(n[0])],
  ["5.4", /^With a coupon|^A discount of/, (n) => (100 * n[1]) / n[0] - n[1]],
  ["5.4", /together/, (n) => n[1] / g(n[0]) - n[2]],
  ["5.4", /^You buy \d equal/, (n, s) => { expect(W3[/the (\w+) one is/.exec(s)![1]]).toBe(n[0]); return n[2] / (n[0] - 1 + g(n[1])); }],
  ["5.4", /sales tax on the sale price, you pay/, (n) => n[2] / f(n[1]) / g(n[0])],
  ["6.1", /^\w+ saves .* How much interest/, (n) => (n[0] * n[1] * n[2]) / 100],
  ["6.1", /^A bank pays/, (n) => (n[0] * n[1] * n[2]) / 100],
  ["6.1", /^\w+ puts|^An account starts/, (n) => n[0] * f(n[1] * n[2])],
  ["6.1", /^\w+ borrows/, (n) => (n[0] * n[2] * n[1]) / 1200],
  ["6.1", /of simple interest in \d+ years?\. What is the interest rate/, (n) => (100 * n[1]) / (n[0] * n[2])],
  ["6.1", /^In \d+ years?, an account/, (n) => (100 * n[2]) / (n[1] * n[0])],
  ["6.1", /How many years did it take|After how many years/, (n) => (100 * (n[2] - n[1])) / (n[0] * n[1])],
  ["6.1", /^After \d+ years? at/, (n) => n[2] / f(n[0] * n[1])],
];
/** estimates: the exact value; the answer is close to it, every other option clearly farther */
const EST: [string, RegExp, F][] = [
  ["2.3", /^Which number is closest to|^Which is the best estimate|^Estimate [\d.]+% of/, (n) => (n[0] * n[1]) / 100],
  ["2.3", /^About what percent of/, (n) => (100 * n[1]) / n[0]], ["2.3", /about what percent of \d+\?$/, (n) => (100 * n[0]) / n[1]],
  ["2.3", /^[\d.]+% of a number is/, (n) => (100 * n[1]) / n[0]], ["2.3", /is [\d.]+% of a number\. Which one is closest/, (n) => (100 * n[0]) / n[1]],
  ["2.3", /^A (stadium|website|city) has/, (n) => (n[0] * n[1] * n[2]) / 10000],
  ["3.2", /\d% tip\?$|Which tip is closest to|About how much is a tip of/, (n) => (n[0] * n[1]) / 100],
  ["3.2", /adds a tip of/, (n) => n[0] * f(n[1])], ["3.2", /About what percent/, (n) => (100 * n[0]) / n[1]],
  ["3.2", /friends share/, (n) => (n[1] * f(n[2])) / n[0]], ["3.2", /Which bill/, (n) => (100 * n[0]) / n[1]],
];

export function checkT3(q0: Question, id: string): boolean | null {
  const q: Question = { ...q0, question: clean(q0.question), answer: clean(q0.answer), right: clean(q0.right), wrong: q0.wrong.map((w) => ({ option: clean(w.option), text: clean(w.text) })) };
  const s = q.question, n = nums(s), bad = q.wrong.map((w) => w.option), all = [q.answer, ...bad], c = id.slice(5).replace("/us", "");
  worked(q.right.slice(q.answer.length)); q.wrong.forEach((w) => worked(w.text));
  const text = [s, q.right, ...q.wrong.flatMap((w) => [w.option, w.text])].join(" | ");
  expect(/NaN|undefined|Infinity|\ba (?:8|11|18|80)%|\b[Aa] (?:orange|egg|old|apple)|\.\d{6,}|\$\d+\.\d(?!\d)|(?<![\d./$])1 (years|months|boxes|meters|yards|kilograms|pounds|centimeters)\b/.exec(text)?.[0], text).toBeUndefined();
  // the options are written alike: all dollars, all percents, or all plain
  if (all.every((o) => new RegExp(`^\\$?${N1}%?$`).test(o))) for (const o of bad) expect([o[0] === "$", o.endsWith("%")], `${s} → ${o}`).toEqual([q.answer[0] === "$", q.answer.endsWith("%")]);
  const pred = (h: (o: string) => boolean) => { expect(h(q.answer), `${s} → ${q.answer}`).toBe(true); for (const b of bad) expect(h(b), `${s} → ${b} is also right`).toBe(false); return true; };
  const val = (x: number) => { expect(Number.isFinite(x), s).toBe(true); return pred((o) => near(num(o), x, 1e-6)); };
  const best = (h: (o: string) => number, least = false) => { const v = all.map((o) => (least ? -h(o) : h(o))); for (const x of v.slice(1)) expect(v[0], `${s} → ${q.answer}`).toBeGreaterThan(x + 1e-9); return true; };
  /** "Coupon A, by $3" for two amounts; `less`: the smaller one wins */
  const duel = (a: string, x: number, b: string, y: number, less = false) => pred((o) => { if (o === "Both save the same") return near(x, y); const m = /^(.+), by \$([\d.]+)$/.exec(o)!; expect([a, b]).toContain(m[1]); return near(x, y) ? false : m[1] === (x > y !== less ? a : b) && near(+m[2], Math.abs(x - y)); });
  const chg = (x: number) => pred((o) => { const m = /^([\d.]+)% (increase|decrease)$/.exec(o)!; return near(+m[1] * (m[2] === "increase" ? 1 : -1), x, 1e-6); });
  if (q.pic) expect(s.length, `at most 2 lines on a phone: ${s}`).toBeLessThanOrEqual(61);

  if (c.startsWith("1.3")) {
    if (q.pic?.kind === "pstrip") {
      const p = q.pic as unknown as PStrip; expect(near(num(p.pct), (100 * p.k) / p.n)).toBe(true); expect([p.part, p.whole]).toEqual([undefined, undefined]);
      if (/^White is the sale price|^You pay the white part/.test(s)) return val((n[0] * p.k) / (p.n - p.k));
      if (/^\d+% of the blue part is/.test(s)) return val((((100 * n[1]) / n[0]) * p.n) / p.k);
      if (/^\d+ is \d+% of the blue part/.test(s)) return val((((100 * n[0]) / n[1]) * p.n) / p.k);
      return null;
    }
    const t = q.pic as unknown as TDia, row = (x: string) => t.rows.find(([y]) => y === x)![1]; expect(t.vals).toBeUndefined();
    if (t.rows.length === 3) { const m = /^What percent (more|less) does (\w+) have than (\w+)\?$/.exec(s), k = /^(\w+) has what percent (more|less) than (\w+)\?$/.exec(s), [w, x, y] = m ? [m[1], row(m[2]), row(m[3])] : [k![2], row(k![1]), row(k![3])]; expect(x > y).toBe(w === "more"); return val((100 * Math.abs(x - y)) / y); }
    const a = row("Before"), b = row("Now"), d = Math.abs(a - b);
    if (/^There are \d+ (more|fewer) now/.test(s)) { expect(/more now/.test(s)).toBe(b > a); return val((n[0] / d) * (/there now\?/.test(s) ? b : a)); }
    if (/as before\?|^To get back/.test(s)) { expect(/grow/.test(s)).toBe(b < a); return val((100 * d) / b); }
    if (/^By what percent did|^What is the percent/.test(s)) { expect(/grow|increase/.test(s)).toBe(b > a); return val((100 * d) / a); }
    return null;
  }
  const r = RD.filter(([k, x]) => c.startsWith(k) && x.test(s)); expect(r.length, `one reader: ${s}`).toBeLessThan(2); if (r.length) return val(r[0][2](n, s));
  const e = EST.filter(([k, x]) => c.startsWith(k) && x.test(s)); expect(e.length, `one reader: ${s}`).toBeLessThan(2);
  if (e.length) { const x = e[0][2](n, s), d = Math.abs(num(q.answer) - x); expect(d, `a near estimate: ${s} → ${q.answer}, exactly ${x}`).toBeLessThan(0.09 * x); for (const b of bad) expect(Math.abs(num(b) - x), `${s} → ${b} is close, too`).toBeGreaterThan(Math.max(2 * d, 0.07 * x)); return true; }

  if (c === "1.1" && /(least|greatest) (value|number)\?$/.test(s)) return best(ev, /least/.test(s));
  if (c === "2.1") {
    /** x in "a/b = c/d" */
    const root = (o: string) => { const t = o.split(/ = |\//); expect(t.length).toBe(4); expect(t.filter((x) => x === "x").length).toBe(1); const h = (x: number) => { const [a, b, u, w] = t.map((y) => (y === "x" ? x : Number(y))); return a * w - b * u; }, m = h(1) - h(0); return -h(0) / m; };
    let m = /^(?:Solve the proportion|Which number is x in) (\S+ = [\dx]+\/\d+)/.exec(s); if (m) return val(root(m[1]));
    m = /(?:fits this: )?(\w+) is (\w+)% of (\w+)[?.]/.exec(s);
    if (m && /Which proportion/.test(s)) { const [a, p, N] = m.slice(1).map((x) => (x === "x" ? NaN : Number(x))), v = a !== a ? (p * N) / 100 : N !== N ? (100 * a) / p : (100 * a) / N; return pred((o) => near(root(o), v)); }
  }
  if (c === "2.2") {
    if (/^You buy 3/.test(s)) return duel("Coupon A", (n[1] * n[2]) / 100, "Coupon B", (3 * n[1] * n[3]) / 100);
    if (/never more than/.test(s)) { const w = /price (?:is|does) Coupon ([AB])/.exec(s)![1]; return pred((o) => { const x = num(o), a = Math.min((n[0] * x) / 100, n[1]), b = (n[2] * x) / 100; return w === "A" ? a > b : b > a; }); }
    if (/off the lower price/.test(s)) return duel("Coupon A", (n[0] * n[1]) / 100, "Coupon B", n[0] * (1 - g(n[2]) * g(n[3])));
    if (/Coupon A: /.test(s)) return duel("Coupon A", (n[0] * n[1]) / 100, "Coupon B", n[2]);
    if (/With which coupon|Which coupon takes/.test(s)) return best((o) => { const v = nums(o)[0]; return /^\$/.test(o) ? v : /^Pay only/.test(o) ? n[0] * g(v) : /%/.test(o) ? (n[0] * v) / 100 : n[0] * v; });
  }
  if (c === "2.3") { const m = /(greater|less) than (\d+)\?$/.exec(s); if (m) return pred((o) => (m[1] === "greater" ? ev(o) > +m[2] : ev(o) < +m[2])); }
  /** an equation with one letter holds for the value */
  const holds = (o: string, l: string, v: number) => { const [a, b] = o.replace(new RegExp(`(\\d)${l}`, "g"), `$1 × ${v}`).replace(new RegExp(`\\b${l}\\b`, "g"), String(v)).split(" = ").map(ev); return near(a, b, 1e-6); };
  if (c === "3.1" && /Which equation/.test(s)) return /the number n/.test(s) ? pred((o) => holds(o, "n", (100 * n[0]) / n[1])) : pred((o) => holds(o, "d", n[0] / n[1]));
  if (c === "4.4" && /equation/.test(s)) return pred((o) => holds(o, "n", n[1] / (/grew/.test(s) ? f(n[0]) : g(n[0]))));
  if (c === "4.1") {
    if (/percent of change (from|\?)|changes from|What is the percent of change\?/.test(s)) return chg((100 * (n[1] - n[0])) / n[0]);
    if (/and then/.test(s)) { const w = [...s.matchAll(/(grows|falls) by/g)].map((m) => m[1] === "grows"); return chg(100 * (w[0] ? f(n[0]) : g(n[0])) * (w[1] ? f(n[1]) : g(n[1])) - 100); }
    if (/greatest percent/.test(s)) { const u = /increase|grows/.test(s); return best((o) => { const [a, b] = nums(o); expect(b > a).toBe(u); return Math.abs(b - a) / a; }); }
  }
  if (c === "4.2") {
    if (/time for a run/.test(s)) { const m = /^(\w+)'s .* and (\w+)'s from/.exec(s)!, x = (100 * (n[0] - n[1])) / n[0], y = (100 * (n[2] - n[3])) / n[2]; return pred((o) => o === `${x > y ? m[1] : m[2]}, by ${Math.round(Math.max(x, y) * 1000) / 1000}%`); }
    if (/^The length of a rectangle/.test(s)) { const w = [...s.matchAll(/(grows|shrinks) by/g)].map((m) => m[1] === "grows"); return chg(100 * (w[0] ? f(n[0]) : g(n[0])) * (w[1] ? f(n[1]) : g(n[1])) - 100); }
  }
  if (c === "4.3") {
    if (/^Four lengths/.test(s)) return best((o) => { const [b, a] = nums(o); return Math.abs(b - a) / a; }, /smallest/.test(s));
    if (/at most/.test(s)) return pred((o) => Math.abs(nums(o)[0] - n[1]) <= (n[0] * n[1]) / 100 + 1e-9);
  }
  if (c === "5.3" && /the sales tax is/.test(s)) return pred((o) => { const m = /^(No, both ways give|Yes, by) \$([\d.]+)$/.exec(o)!; return m[1][0] === "N" && near(+m[2], n[0] * g(n[1]) * f(n[2])); });
  if (c === "5.4" && /says:/.test(s)) { expect(near(n[5], (n[1] * n[0]) / 100) && near(n[2], n[0] + (n[1] * n[0]) / 100), s).toBe(true); return pred((o) => near(nums(o)[0], n[0] / g(n[1])) && (/^Yes/.test(o) === near(n[2], n[0] / g(n[1])))); }
  if (c === "6.1" && /^You borrow/.test(s)) return duel("Loan A", (n[0] * n[1] * n[2]) / 100, "Loan B", (n[0] * n[3] * n[4]) / 100, true);
  return null;
}
