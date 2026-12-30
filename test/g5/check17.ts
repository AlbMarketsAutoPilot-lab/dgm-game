// Grade 5 Topic 17 (Step-Up to Grade 6): every question's answer worked out again from its words, numbers, equations and
// pictures (number lines, planes, squares, parallelograms), every mistake checked to be wrong, and every worked sum in a
// correction checked (test/math-g5.test.ts). Nothing is taken from the generators.
import { expect } from "vitest";
import type { Question } from "../../src/math/course";
import type { CountPic } from "../../src/render/art-count";

const clean = (t: string) => t.replace(/\u00a0/g, " ").replace(/(\d),(?=\d{3})/g, "$1");
const SUPS = "⁰¹²³⁴⁵⁶⁷⁸⁹", near = (a: number, b: number) => Number.isFinite(a - b) && Math.abs(a - b) <= 1e-9 * Math.max(1, Math.abs(a), Math.abs(b));
/** the value of an expression: integers, decimals, fractions, mixed numbers, percents, powers, × ÷ + −, parentheses */
function ev(e: string): number {
  const s = e.trim().replace(/(\d+) (\d+)\/(\d+)/g, "($1+$2/$3)").replace(/(^|[^/\d.+(])(\d+)\/(\d+)/g, "$1($2/$3)").replace(/(\d+(?:\.\d+)?)%/g, "($1/100)").replace(/(\([^()]+\))%/g, "($1/100)")
    .replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]+/g, (m) => `**${[...m].map((c) => SUPS.indexOf(c)).join("")}`).replace(/ − /g, " - ").replace(/−/g, "-1*").replace(/×/g, "*").replace(/÷/g, "/");
  expect(/^[\d\s.+\-*/()]+$/.test(s), `an expression: ${e} (${s})`).toBe(true);
  return Function(`return (${s});`)() as number;
}
const N = "(?:\\d+ \\d+\\/\\d+|\\d+\\/\\d+|\\d+(?:\\.\\d+)?)[⁰¹²³⁴⁵⁶⁷⁸⁹]*", WORK = new RegExp(`(?<![\\d./⁰-⁹ⁿx(−] ?|[×÷+−] )${N}(?: [×÷+−] ${N})+ = −?${N}(?![\\dx/])`, "g");
/** every worked sum of a text is right */
const worked = (t: string) => { for (const m of t.matchAll(WORK)) { const [l, r] = m[0].split(" = "); expect(near(ev(l), ev(r)), `${m[0]} in: ${t}`).toBe(true); } };
const hcf = (a: number, b: number): number => (b ? hcf(b, a % b) : a);
type Pt = [number, number];
const pt = (t: string): Pt => { const m = /\((−?[\d.]+), (−?[\d.]+)\)/.exec(t); expect(m, t).not.toBeNull(); return [ev(m![1]), ev(m![2])]; };
const same = (a: Pt, b: Pt) => a[0] === b[0] && a[1] === b[1];
const ints = (t: string) => [...t.matchAll(/−?\d+(?:\.\d+)?/g)].map((m) => ev(m[0]));
const pos = (t: string) => ints(t).map(Math.abs);

export function checkT17(q0: Question): boolean | null {
  const q: Question = { ...q0, question: clean(q0.question), answer: clean(q0.answer), right: clean(q0.right), wrong: q0.wrong.map((w) => ({ option: clean(w.option), text: clean(w.text) })) };
  const s = q.question, pic = q.pic as CountPic | undefined, bad = q.wrong.map((w) => w.option), all = [q.answer, ...bad];
  worked(q.right); q.wrong.forEach((w) => worked(w.text));
  expect(/undefined|NaN|\.\.|--|(?<![\d./])1 (?:units|hops|marks|floors|steps|hours|parts)\b/.test(JSON.stringify([s, q.right, q.wrong])), JSON.stringify(q)).toBe(false);
  for (const o of all) expect(o.length, `${s}: ${o}`).toBeLessThan(32);
  const pred = (f: (o: string) => boolean) => { expect(f(q.answer), `${s}: the answer ${q.answer}`).toBe(true); for (const o of bad) expect(f(o), `${s}: the mistake ${o} (answer ${q.answer})`).toBe(false); return true; };
  const val = (v: number) => pred((o) => near(ev(o), v));
  const say = (a: string) => pred((o) => o === a);
  const simplest = () => { for (const o of all) { const m = /(\d+)\/(\d+)$/.exec(o); if (m) expect(hcf(Number(m[1]), Number(m[2])), `${s}: ${o}`).toBe(1); } return true; };
  const best = (f: (o: string) => number, hi: boolean) => { const v = all.map(f), t = hi ? Math.max(...v) : Math.min(...v); expect(v.filter((x) => near(x, t)).length, s).toBe(1); return pred((o) => near(f(o), t)); };
  let m: RegExpExecArray | null;

  // ---- 17.6 to 17.8: ratios, rates, percents ----
  const rat = (t: string): Pt => { const m = /^(\d+)(?: to |:)(\d+)$/.exec(t); expect(m, `${s}: a ratio ${t}`).not.toBeNull(); return [Number(m![1]), Number(m![2])]; };
  const equal = (a: Pt, b: Pt) => a[0] * b[1] === a[1] * b[0], ratio = (a: number, b: number) => pred((o) => equal(rat(o), [a, b]));
  const perc = (v: number) => pred((o) => { expect(o.endsWith("%"), o).toBe(true); return near(ev(o), v / 100); });
  const G = (re: RegExp) => { const m = re.exec(s); return m ? m.slice(1).filter((x) => x !== undefined) : null; }, nums = () => pos(s);
  const money = (t: string) => Number(t.replace("$", "")), pay = (v: number) => pred((o) => { expect(/^\$\d+(\.\d\d)?$/.test(o), o).toBe(true); return near(money(o), v); });
  let g: string[] | null;
  if (pic?.kind === "group") {
    const l = pic.rows.flat(), c = (t: string) => { const n = l.filter((x) => `${x}s` === t).length; expect(n, s).toBeGreaterThan(1); return n; };
    if ((g = G(/ratio of (\w+) to (\w+)[?.]$/))) { expect(c(g[0]) + c(g[1])).toBe(l.length); return ratio(c(g[0]), c(g[1])); }
    if ((g = G(/^(?:All these shapes are 100%\. )?What percent of (?:the shapes|them) are (\w+)\?$/))) return perc((100 * c(g[0])) / l.length);
    return null;
  }
  if (pic?.kind === "tdia") {
    const nm = pic.rows.map((r) => r[0].toLowerCase()), box = pic.rows.map((r) => r[1]), sum = box.reduce((a, b) => a + b, 0), at = (t: string) => { expect(nm.includes(t), s).toBe(true); return nm.indexOf(t); }, n = nums();
    const known = (one: number, i: number) => { expect(Number.isInteger(one) && one > 0, s).toBe(true); pic.vals?.forEach((v, j) => { if (v === "?") expect(j).toBe(i); else if (v) expect(v).toBe(one * box[j]); }); if (pic.all) expect(pic.all).toBe(one * sum); return val(one * box[i]); };
    if ((g = G(/^Each box stands for \d+ \w+\. How many (\w+) \w+ are there\?$|^One box is \d+ \w+\. How many \w+ are (\w+)\?$/))) return known(n[0], at(g[0]));
    if ((g = G(/^There are \d+ (\w+) \w+\. How many (\w+) \w+ are there\?$|^\d+ \w+ are (\w+)\. How many are (\w+)\?$/))) return known(n[0] / box[at(g[0])], at(g[1]));
    if ((g = G(/^There are \d+ \w+ in all\. How many (?:of them )?are (\w+)\?$|^The diagram shows \d+ \w+\. How many (\w+) \w+ are there\?$|^The diagram shows \d+ \w+\. How many \w+ are (green)\?$/))) return known(n[0] / sum, at(g[0]));
    if ((g = G(/^There are \d+ more (\w+) \w+ than (\w+) \w+\. How many (?:(\w+) )?\w+ are there( in all)?\?$/))) { const d = box[at(g[0])] - box[at(g[1])]; expect(d).toBeGreaterThan(1); return s.endsWith("in all?") ? val((n[0] / d) * sum) : known(n[0] / d, at(g[2])); }
    return null;
  }
  if (pic?.kind === "pstrip") {
    const v = pic.k / pic.n; if (pic.pct !== "?") expect(near(ev(pic.pct), v), pic.pct).toBe(true);
    if (/^Which percent is missing on the strip\?$|^The strip is 100%\. Which percent belongs in the red box\?$/.test(s)) { expect(pic.pct).toBe("?"); return perc(100 * v); }
    if ((g = G(/^(?:What is|Find) (.+%) of (\d+)[?.]$/))) { expect([g[0], Number(g[1]), pic.part]).toEqual([pic.pct, pic.whole, "?"]); return val(v * Number(g[1])); }
    if ((g = G(/^(.+%) of a number is (\d+)\. What is the number\?$/)) || ((g = G(/^(\d+) is (.+%) of which number\?$/)) && (g = [g[1], g[0]]))) { expect([g[0], Number(g[1]), pic.whole]).toEqual([pic.pct, pic.part, "?"]); return val(Number(g[1]) / v); }
    return null;
  }
  if (pic?.kind === "rtab") {
    const [t, b] = pic.rows, q0 = [...t, ...b].filter((x) => x === "?").length, i = t.findIndex((x, j) => x !== "?" && b[j] !== "?"), [p, q] = [Number(t[i]), Number(b[i])];
    const fits = (x: number, y: number) => x * q === y * p;
    if (/^Which number is missing in the ratio table\?$|^Find the missing number in the ratio table\.$|^What number belongs in the red box\?$/.test(s)) {
      expect(q0).toBe(1); t.forEach((x, j) => { if (x !== "?" && b[j] !== "?") expect(fits(Number(x), Number(b[j])), s).toBe(true); });
      const j = t.findIndex((x, k) => x === "?" || b[k] === "?"); return t[j] === "?" ? val((Number(b[j]) * p) / q) : val((Number(t[j]) * q) / p);
    }
    expect(q0).toBe(0); const cols = t.map((x, j): Pt => [Number(x), Number(b[j])]), two = (o: string): Pt => { const [x, y] = o.split(" and ").map(Number); return [x, y]; };
    if (/^One column does not fit the ratio\. |^There is a mistake in one column\. /.test(s)) { expect(all.length).toBe(cols.length); return pred((o) => { const c = two(o); expect(cols.some((x) => same(x, c)), o).toBe(true); return cols.filter((x) => equal(x, c)).length === 1; }); }
    for (const c of cols) expect(fits(c[0], c[1]), s).toBe(true);
    if (/^Which column also fits this ratio table\?$|^Which numbers can be the next column of this ratio table\?$/.test(s)) return pred((o) => fits(...two(o)));
    if ((g = G(/blue.* if there are (\d+) in all\?$/))) { expect(pic.heads).toEqual(["Red", "All"]); return val((Number(g[0]) * (q - p)) / q); }
    return null;
  }
  if (pic?.kind === "farr") { const n = pic.rows * pic.cols; return (g = G(/so that (\d+)% are blue\?$|^(\d+)% of the counters should be blue\. How many more must turn blue\?$/)) ? val((Number(g[0]) * n) / 100 - pic.on * pic.cols) : null; }
  if (pic?.kind === "fbar" && /percent/.test(s)) { expect(pic.bars.length).toBe(1); return perc((100 * pic.bars[0].k) / pic.bars[0].n); }
  if (pic?.kind === "dgrid") {
    const [a, b] = pic.ks; expect(pic.n).toBe(100);
    if (pic.ks.length === 2) { if (/^(?:Each|One) big square is 100%\. What percent is blue /.test(s)) return perc(a + b); return /^Both grids together are 1 whole\. |^The whole is made of both grids\. /.test(s) ? perc((a + b) / 2) : null; }
    if (/^What percent of the 100 squares are white\?$|What percent are not blue\?$/.test(s)) return perc(100 - a);
    if ((g = G(/so that (\d+)% are blue\?$|^(\d+)% of the squares should be blue\. How many more must be painted\?$/))) return val(Number(g[0]) - a);
    if ((g = G(/so that the grid shows (\d+\/\d+)\?$|^The grid should show (\d+\/\d+)\. How many more squares must be painted\?$/))) return val(100 * ev(g[0]) - a);
    if ((g = G(/^(\d+\/\d+) of the grid is blue\. What percent is that\?$|^The grid shows (\d+\/\d+)\. Which percent does it show\?$/))) { expect(near(ev(g[0]), a / 100), s).toBe(true); return perc(a); }
    if (/^Which fraction of the grid is blue\?|^What fraction does the grid show in blue\?/.test(s)) { simplest(); return val(a / 100); }
    if (/greater than the blue part of the grid\?$|more than the blue part\. Which one\?$/.test(s)) return pred((o) => ev(o) > a / 100 + 1e-9);
  }
  if (!pic) {
    const n = nums();
    if (/^(?:A bag has|There are \d+ cats|A choir has|A drawer holds)/.test(s) && (g = G(/ratio of (\w+)(?: marbles)? to (\w+)(?: marbles)?[?.]$/))) { const c = (w: string) => Number(new RegExp(`(\\d+) ${w}`).exec(s)![1]); return ratio(c(g[0]), c(g[1])); }
    if (/^A team wins \d+ games and loses \d+\. What is the ratio of wins to all games\?$|^In a park, \d+ trees are oaks and the other \d+ are pines\. What is the ratio of oaks to all the trees\?$|^A shelf holds \d+ comics and \d+ novels, nothing else\. Write the ratio of comics to all the books\.$/.test(s)) return ratio(n[0], n[0] + n[1]);
    if (/ratio of (?:cars to vans|sheep to goats|adults to children) in simplest form[?.]$/.test(s)) { expect(/cars and \d+ vans|sheep and \d+ goats|adults and \d+ children/.test(s)).toBe(true); expect(hcf(...rat(q.answer))).toBe(1); return ratio(n[0], n[1]); }
    if ((g = G(/^Which ratio (?:is equal to|has the same value as) (.+)\?$/))) { const r = rat(g[0]); return ratio(...r); }
    if ((g = G(/^Which ratio is NOT equal to (.+)\?$|^Three of these are equal to (.+)\. Which one is not\?$/)) && /\d(?: to |:)\d/.test(g[0])) { const r = rat(g[0]); return pred((o) => !equal(rat(o), r)); }
    if (/^The ratio of boys to girls in a club is .+\. What is the ratio of girls to all the children\?$|^For every \d+ apples in a basket there are \d+ pears, and no other fruit\. What is the ratio of pears to all the fruit\?$/.test(s)) return ratio(n[1], n[0] + n[1]);
    if (/ratio of green pens to the other pens\?$|ratio of dancers to the others\?$/.test(s)) return ratio(n[2], n[0] + n[1]);
    if (/share \d+ \w+ in the ratio |^\d+ \w+ are shared between /.test(s)) { expect(n.length).toBe(3); return val((n[0] / (n[1] + n[2])) * (n[2] - n[1])); }
    if (/^The ratio of (?:adults to children on a ship|roses to tulips in a garden) is /.test(s)) { expect(/\d+ (?:children|tulips)\. /.test(s)).toBe(true); return val((n[2] / n[1]) * (n[0] + n[1])); }
    // rates
    const U = "(?:kilometers|miles|liters|gallons|kilograms|pounds)";
    if (/^A train goes .* in 1 hour\?$|^A car drives .* per hour is that\?$|^A pump moves .* per minute is that\?$|^\d+ \w+ of water run through a pipe .* in 1 minute\?$/.test(s)) return val(n[0] / n[1]);
    if (/^\d+ \w+ (?:of apples )?cost \$|^A pack of \d+ /.test(s) && /price (?:per|of 1) |for 1 \w+\?$/.test(s)) return pay(n[1] / n[0]);
    if (/^Which of these is a unit rate\?$|^Three of these are rates for more than 1\. Which one is a unit rate\?$/.test(s)) return pred((o) => { const m = / (?:in|for) (\d+) \w+$/.exec(o); return / per day$/.test(o) || Number(m![1]) === 1; });
    if (/^Which unit rate is equal to \d+ \w+ in \d+ hours\?$|^A bus drives \d+ \w+ in \d+ hours\. What is its unit rate\?$/.test(s)) return pred((o) => { const v = Number(/^\d+/.exec(o)![0]); return new RegExp(`^\\d+ ${U} per hour$`).test(o) ? near(v, n[0] / n[1]) : near(1 / v, n[0] / n[1]); });
    if (/^Four shops sell the same \w+\. |^Which is the best offer: the lowest price for 1 /.test(s)) return best((o) => { const m = /^(\d+) for (\$[\d.]+)$/.exec(o)!; return money(m[2]) / Number(m[1]); }, false);
    if ((g = G(/^A \w+ goes (\d+) \w+ in (\d+) minutes\. At this speed, how many \w+ per hour is that\?$/)) || ((g = G(/^In (\d+) minutes a \w+ goes (\d+) \w+\. How many \w+ does it go in 1 hour at this speed\?$/)) && (g = [g[1], g[0]]))) return val((Number(g[0]) * 60) / Number(g[1]));
    if ((g = G(/^\w+ runs (\d+) \w+ in ([\d.]+) minutes\. How many minutes is that per \w+\?$/)) || ((g = G(/^\w+ needs ([\d.]+) minutes to run (\d+) \w+\. How many minutes does 1 \w+ take at that speed\?$/)) && (g = [g[1], g[0]]))) return val(Number(g[1]) / Number(g[0]));
    if (/^Four friends ride bikes, /.test(s)) { const l = [...s.matchAll(/(\w+): (\d+) in (\d+) hours/g)]; expect(l.length).toBe(4); return best((o) => { const x = l.find((y) => y[1] === o)!; return Number(x[2]) / Number(x[3]); }, true); }
    if (/^A car drives \d+ \w+ in \d+ hours\. At the same speed, |^A pump moves \d+ .* does it move in \d+ minutes\?$|^\d+ \w+ of water run into a pool /.test(s)) return val((n[0] / n[1]) * n[2]);
    if (/^In \d+ hours a train goes /.test(s)) return val((n[1] / n[0]) * n[2]);
    if (/^A truck drives \d+ \w+ in \d+ hours\. How many hours |^A machine fills \d+ .* How many minutes does it need for |^A tap fills an? \d+-\w+ tank in /.test(s)) return val((n[2] * n[1]) / n[0]);
    if (/^A train needs \d+ hours for /.test(s)) return val((n[2] * n[0]) / n[1]);
    if (/^\d+ \w+ of \w+ cost \$[\d.]+\. What do \d+ \w+ cost\?$/.test(s)) return pay((n[1] / n[0]) * n[2]);
    if (/^You pay \$[\d.]+ for \d+ /.test(s)) return pay((n[0] / n[1]) * n[2]);
    if (/^Car A drives |^Train A goes /.test(s)) { expect(n.length).toBe(5); return val((n[0] / n[1] - n[2] / n[3]) * n[4]); }
    if (/^A bus drives for \d+ hours at /.test(s)) return val(n[0] * n[1] + n[2] * n[3]);
    if (/^A truck goes \d+ \w+ per hour for /.test(s)) return val(n[0] * n[1] + n[2] * n[3]);
    if (/^A trip is \d+ \w+ long\. |^A bus must drive \d+ /.test(s)) { expect(n.length).toBe(4); return val((n[0] - n[1] * n[2]) / n[3]); }
    if (/^A tank for \d+ /.test(s)) return val((n[0] - n[1]) / (n[2] - n[3]));
    if (/are in a pool that holds /.test(s)) return val((n[1] - n[0]) / (n[2] - n[3]));
    if (/^Two bikers are |^Two boats start /.test(s)) { expect(n.length).toBe(3); return val(n[0] / (n[1] + n[2])); }
    if (/^In a ratio table, \d+ red beads go with |^A baker uses \d+ eggs for \d+ cakes\. |^\d+ boxes hold \d+ balls\. /.test(s)) return val((n[1] / n[0]) * n[2]);
    // percents of amounts, and fractions on a grid
    if ((g = G(/^(\d+) students ride a bike to school\. That is (.+%) of |^A runner has done (\d+) laps\. That is (.+%) of /))) return val(Number(g[0]) / ev(g[1]));
    if ((g = G(/^A bike costs \$(\d+)\. In a sale it is (.+%) off\. |^A hall has (\d+) chairs\. (.+%) of them are taken away\. /))) return val(Number(g[0]) * (1 - ev(g[1])));
    if ((g = G(/^Last year a club had (\d+) members\. Now it has (\d+%) of that number\. /)) || ((g = G(/^What is (\d+%) of (\d+)\?$/)) && (g = [g[1], g[0]]))) return val(Number(g[0]) * ev(g[1]));
    if ((g = G(/^(?:How much more is|What is the difference between) (.+%) of (\d+) (?:than|and) (.+%) of (\d+)\?$/))) return val(ev(g[0]) * Number(g[1]) - ev(g[2]) * Number(g[3]));
    if ((g = G(/^You want to show (\d+\/\d+) on a grid of 100 squares\. |^How many squares of a 100-square grid show the fraction (\d+\/\d+)\?$/))) return val(100 * ev(g[0]));
    if ((g = G(/^You paint (\d+\/\d+) of a grid of 100 squares\. The last square is only half blue\. |^(\d+\/\d+) of a 100-square grid ends in the middle of a square\. /))) { expect(near((200 * ev(g[0])) % 2, 1), s).toBe(true); return perc(100 * ev(g[0])); }
  }

  // ---- 17.1.1: hops, strips, squares ----
  if (pic?.kind === "fline") {
    const hop = pic.step! / pic.n, end = hop * pic.hops!; expect(end <= pic.to + 1e-9 && end + hop > pic.to + 1e-9, s).toBe(true);
    if ((m = /^(?:Each hop is|The hops on the number line are) (\d+\/\d+) long\. (?:What is (\d+) ÷ (\d+\/\d+)|How many hops of (\d+\/\d+) fit into (\d+))\?$/.exec(s))) { expect([m[2] ?? m[5], ev(m[1]), m[3] ?? m[4]], s).toEqual([`${pic.to}`, hop, m[1]]); return val(pic.to / hop); }
    if ((m = /^How many hops of (\d+\/\d+) fit into (\d+), counting the part of a hop at the end\?$/.exec(s))) { expect([ev(m[1]), Number(m[2])]).toEqual([hop, pic.to]); return val(pic.to / hop); }
    if (/^(?:Which division does the number line show|The hops start at 0\. Which division do they show)\?$/.test(s)) return pred((o) => { const [a, b] = o.split(" ÷ ").map(ev); return near(a, pic.to) && near(b, hop); });
    if ((m = /^(?:(\d+) equal hops go from 0 to (\d+)\. How long is one hop|The way from 0 to (\d+) is made of (\d+) equal hops\. What is the length of each hop)\?$/.exec(s))) { expect([Number(m[1] ?? m[4]), Number(m[2] ?? m[3])]).toEqual([pic.hops, pic.to]); return val(pic.to / pic.hops!); }
    if ((m = /^\w+ looks at this line and says: "(\d+) ÷ (\d+\/\d+) = (\d+)\." What is the mistake\?$/.exec(s))) { expect([Number(m[1]), ev(m[2]), Number(m[3])]).toEqual([pic.to, hop, pic.to * pic.n]); expect(pic.step).toBeGreaterThan(1); return say("Counting parts, not hops"); }
    return null;
  }
  if (pic?.kind === "fbar") {
    const [b] = pic.bars; expect(pic.bars.length).toBe(1);
    if ((m = /blue part is shared equally by (\d+) friends\. What fraction of the strip does each friend get\?$/.exec(s))) return val(b.k / b.n / Number(m[1]));
    if ((m = /^The strip is 1 whole, and (\d+\/\d+) is blue\. What is (\d+\/\d+) ÷ (\d+)\?$/.exec(s))) { expect([m[1], m[2]]).toEqual([`${b.k}/${b.n}`, `${b.k}/${b.n}`]); return val(b.k / b.n / Number(m[3])); }
    return null;
  }
  if (pic?.kind === "fgrid") {
    m = /^(?:(\d+\/\d+) of the square is cut into (\d+) equal rows\. One of them is green\. What is \1 ÷ \2|The green part is (\d+\/\d+) ÷ (\d+)\. What fraction of the whole square is green)\?$/.exec(s);
    expect(m, s).not.toBeNull(); expect([m![1] ?? m![3], Number(m![2] ?? m![4]), pic.b, pic.mode]).toEqual([`${pic.a}/${pic.n}`, pic.m, 1, "mix"]); return val(pic.a / pic.n / pic.m);
  }

  // ---- 17.1.2 and 17.1.3 ----
  if (/simplest form/.test(s)) simplest();
  if ((m = /^(?:What is|Find the quotient:) ([\d/]+ ÷ [\d/]+)[?.](?: \w+ the answer in simplest form\.)?$/.exec(s))) { const [a, b] = m[1].split(" ÷ ").map(ev); return val(a / b); }
  if ((m = /^Which product has the same value as ([\d/]+) ÷ ([\d/]+)\?$|^([\d/]+) ÷ ([\d/]+) can be written as a multiplication\. Which one\?$/.exec(s))) { const v = ev(m[1] ?? m[3]) / ev(m[2] ?? m[4]); return pred((o) => { expect(o).toContain("×"); return near(ev(o), v); }); }
  if ((m = /^(?:Find the missing number: )?(___|\d+) ÷ (___|\d+\/\d+) = (\d+)\.(?: Which number is missing\?)?$/.exec(s))) { const [a, b, c] = [m[1], m[2], Number(m[3])]; return pred((o) => near(ev(a === "___" ? o : a) / ev(b === "___" ? o : b), c)); }
  if ((m = /^One shelf takes (\d+\/\d+) of a board\. How many shelves can \w+ make from (\d+) boards\?$|^\w+ fills each flower pot with (\d+\/\d+) of a bag of soil\. How many pots do (\d+) bags fill\?$|^A machine uses (\d+\/\d+) of a roll of paper for one book\. For how many books are (\d+) rolls enough\?$/.exec(s))) { const v = Number(m[2] ?? m[4] ?? m[6]) / ev(m[1] ?? m[3] ?? m[5]); expect(near(v, Math.round(v)), s).toBe(true); return val(v); }
  if ((m = /^(\d+\/\d+) of a garden is split into (\d+) equal beds\. |^\w+ paints (\d+\/\d+) of a wall in (\d+) hours, /.exec(s))) return val(ev(m[1] ?? m[3]) / Number(m[2] ?? m[4]));
  if ((m = /^(\d+) friends share (\d+\/\d+) of a cake equally\. /.exec(s))) return val(ev(m[2]) / Number(m[1]));
  if ((m = /^\w+ has (\d+) boards\. Each birdhouse takes (\d+\/\d+) of a board and sells for \$(\d+)\. /.exec(s))) return val((Number(m[1]) / ev(m[2])) * Number(m[3]));
  if ((m = /^A candle takes (\d+\/\d+) of a block of wax\. \w+ uses up (\d+) blocks and sells each candle for \$(\d+)\. /.exec(s))) return val((Number(m[2]) / ev(m[1])) * Number(m[3]));
  if ((m = /^\w+ writes (\d+) ÷ (\d+\/\d+) = (\d+)\. What did \w+ do\?$/.exec(s))) { const w = Number(m[1]), r = Number(m[3]); expect(near(w / ev(m[2]), r), s).toBe(false); return pred((o) => { const x = /^(Multiplied|Divided) by ([\d/]+)$/.exec(o)!; return near(x[1] === "Multiplied" ? w * ev(x[2]) : w / ev(x[2]), r); }); }
  if ((m = /^(?:What is|Which number is) the reciprocal of (?:the (?:whole number|unit fraction) )?([\d./ ]+)\?$|^Which number times ([\d./ ]+) is 1\?$|^([\d/]+) × ___ = 1\. Which number is missing\?$|^([\d/]+) times a number is 1\. What is the number\?$/.exec(s))) return val(1 / ev(m[1] ?? m[2] ?? m[3] ?? m[4]));
  const prod = (o: string) => { const [a, b] = o.split(" and ").map(ev); return near(a * b, 1); };
  if (/^Which two numbers are reciprocals of each other\?$|^Which pair of numbers has the product 1\?$/.test(s)) return pred(prod);
  if (/^Which two numbers are NOT reciprocals\?$|have the product 1\. Which pair does not\?$/.test(s)) return pred((o) => !prod(o));
  if (/What is true about (?:its reciprocal|the reciprocal of (?:1|(\d+)\/\1))\?$/.test(s)) return say(/between 0 and 1|less than 1\./.test(s) ? "It is greater than 1" : /greater than \d+\./.test(s) ? "It is less than 1" : "It is equal to 1");

  // ---- 17.2: integers ----
  if (pic?.kind === "iline") {
    for (const [v] of pic.pts) expect(v >= pic.lo && v <= pic.hi && v % pic.st === 0, `${s}: ${v}`).toBe(true);
    const at = (l: string) => { const p = pic.pts.find((x) => x[1] === l); expect(p, `${s}: ${l}`).toBeDefined(); return p![0]; };
    if (/^(?:Which integer does point A show|At which integer is point A)\?$|^Look at the marks\. Which integer does point A show\?$|^The marks count by more than 1\. Where is point A\?$/.test(s)) { if (/marks/.test(s)) expect(pic.st).toBeGreaterThan(1); return val(at("A")); }
    if ((m = /^Which point (?:is at|shows the integer) (−?\d+)\?$/.exec(s))) { const v = ev(m[1]); return pred((o) => at(o.replace("Point ", "")) === v); }
    if ((m = /^(?:Point A moves|Start at A and go) (\d+) units (to the right|to the left|up|down)[. ]/.exec(s))) { expect(/up|down/.test(m[2])).toBe(!!pic.up); return val(at("A") + Number(m[1]) * (/right|up/.test(m[2]) ? 1 : -1)); }
    if (/^How many units apart are points A and B\?$|^What is the distance from A to B, in units\?$/.test(s)) return val(Math.abs(at("A") - at("B")));
    if (/halfway between points A and B|in the middle between points A and B/.test(s)) return val((at("A") + at("B")) / 2);
    if ((m = /^Point A is the temperature now\. It (rises|falls) (\d+) degrees each hour\. What is it after (\d+) hours\?$/.exec(s))) return val(at("A") + Number(m[2]) * Number(m[3]) * (m[1] === "rises" ? 1 : -1));
    if (/^B is the opposite of A\. |^Which integer is the opposite of point A\?$/.test(s)) return val(-at("A"));
    return null;
  }
  if ((m = /^(?:What|Which integer) is the opposite of (−?\d+)\?$/.exec(s))) return val(-ev(m[1]));
  if ((m = /^(?:What is|Which number is the same as) −\(−(\d+)\)\?$/.exec(s))) return val(Number(m[1]));
  if ((m = /^What is the opposite of the opposite of (−?\d+)\?$|^Take the opposite of (−?\d+), and then the opposite of that\. /.exec(s))) return val(ev(m[1] ?? m[2]));
  if ((m = /^\+(\d+) means that \w+ (.+)\. What does −\1 mean\?$|^\w+ (.+) and writes \+(\d+)\. What would −\4 stand for\?$/.exec(s))) { const t = m[2] ?? m[3], n = m[1] ?? m[4]; expect(t).toContain(` ${n} `); return say(/up/.test(t) ? `${n} floors down` : /earns/.test(t) ? `${n} dollars spent` : /wins/.test(t) ? `${n} points lost` : /forward/.test(t) ? `${n} steps back` : "?"); }
  if ((m = /^How many units is it from −(\d+) to its opposite\?$|^On a number line, how far is −(\d+) from its opposite, in units\?$/.exec(s))) return val(2 * Number(m[1] ?? m[2]));
  if ((m = /opposite(?: integers)? are (\d+) units apart/.exec(s))) { expect(/negative integer\?|less than 0\?/.test(s)).toBe(true); return val(-Number(m[1]) / 2); }
  if ((m = /^The opposite of a number is (\d+) units to the (right|left) of (−?\d+)\. What is the number\?$/.exec(s))) return val(-(ev(m[3]) + Number(m[1]) * (m[2] === "right" ? 1 : -1)));
  if ((m = /^Go (\d+) units to the (right|left) from (−?\d+)\. You are at the opposite of which number\?$/.exec(s))) return val(-(ev(m[3]) + Number(m[1]) * (m[2] === "right" ? 1 : -1)));
  if (/^Which statement about opposites is true\?$|^Which of these is true\?$/.test(s)) return pred((o) => {
    let k: RegExpExecArray | null;
    if ((k = /^The opposite of (−?\d+) is (−?\d+(?:\/\d+)?)$/.exec(o))) return near(-ev(k[1]), ev(k[2]));
    if ((k = /^(−\d+) is as far from 0 as (\d+)$/.exec(o))) return ev(k[1]) === -ev(k[2]);
    if ((k = /^The opposite of (−?\d+) is above 0$/.exec(o))) return -ev(k[1]) > 0;
    if ((k = /^(−\d+) is farther from 0 than (\d+)$/.exec(o))) return Math.abs(ev(k[1])) > ev(k[2]);
    expect(o).toBe("Every opposite is less than 0"); return false;
  });
  if (/^Which comparison is true\?$|and their signs\. Which is true\?$/.test(s)) return pred((o) => { const x = /^(−?\d+) ([<>]) (−?\d+)$/.exec(o)!; return x[2] === "<" ? ev(x[1]) < ev(x[3]) : ev(x[1]) > ev(x[3]); });
  if ((m = /^The temperatures in four towns are (.+) degrees\. Which is the (lowest|highest)\?$/.exec(s))) { expect(ints(m[1]).sort()).toEqual(all.map(ev).sort()); return best(ev, m[2] === "highest"); }
  if ((m = /from (least to greatest|greatest to least): (.+)\.$/.exec(s))) { const up = m[1] === "least to greatest", l = ints(m[2]).sort((a, b) => (up ? a - b : b - a)); expect(new Set(l).size).toBe(4); return pred((o) => { const x = ints(o); expect([...x].sort(), o).toEqual([...l].sort()); return x.join() === l.join(); }); }
  if ((m = /^(?:These are the game scores: |A minus sign means a debt\. In dollars: )(.+)\. Who (has the lowest score|has the highest score|owes the most)\?$/.exec(s))) { const t = Object.fromEntries(m[1].split(", ").map((x) => { const [n, v] = x.split(" "); return [n, ev(v)]; })); expect(Object.keys(t).sort()).toEqual([...all].sort()); if (m[2] === "owes the most") expect(Math.min(...Object.values(t))).toBeLessThan(0); return best((o) => t[o], m[2] === "has the highest score"); }
  if ((m = /^How many integers (?:are greater than (−\d+) and less than (\d+)|lie between (−\d+) and (\d+), without these two)\?$/.exec(s))) { let c = 0; for (let i = ev(m[1] ?? m[3]) + 1; i < Number(m[2] ?? m[4]); i++) c++; return val(c); }
  if ((m = /^An integer is less than (−\d+) and greater than (−\d+)\. It is (even|odd)\. Which integer is it\?$/.exec(s))) { const [h, l] = [ev(m[1]), ev(m[2])], e = m[3] === "even"; return pred((o) => ev(o) < h && ev(o) > l && (ev(o) % 2 === 0) === e); }
  if ((m = /^Which (even|odd) integer is greater than (−\d+) and less than (−\d+)\?$/.exec(s))) { const [l, h] = [ev(m[2]), ev(m[3])], e = m[1] === "even"; return pred((o) => ev(o) < h && ev(o) > l && (ev(o) % 2 === 0) === e); }
  if ((m = /^(\w+) says: "(\d+) is more than (\d+), so (−\d+) is more than (−\d+)\." What is right\?$/.exec(s))) { const [a, b] = [ev(m[4]), ev(m[5])], n = m[1]; expect([Number(m[2]) > Number(m[3]), -a, -b]).toEqual([true, Number(m[2]), Number(m[3])]); return pred((o) => { if (o === `${n} is right`) return a > b; if (o === "They are equal") return a === b; const x = /^(−\d+) is (less than (−\d+)|nearer to 0)$/.exec(o)!; return x[3] ? ev(x[1]) < ev(x[3]) : Math.abs(ev(x[1])) < Math.abs(b); }); }
  if ((m = /^Which integer (?:stands|do you write) for (.+)\?$/.exec(s))) { const t = m[1], n = Number(/\d+/.exec(t)![0]); expect(/below|above|debt|loss|gain|back|before/.test(t), t).toBe(true); return val(/above|gain/.test(t) ? n : -n); }
  if (/^Which of these numbers is an integer\?$|^Integers have no fraction part\. Which number is one\?$/.test(s)) return pred((o) => Number.isInteger(ev(o)));
  if (/^Which of these numbers is NOT an integer\?$|^Three of these numbers are integers\. Which one is not\?$/.test(s)) return pred((o) => !Number.isInteger(ev(o)));
  if ((m = /^(?:The temperature is|A thermometer shows) −(\d+) degrees\. What does (?:this mean|that tell)\?$/.exec(s))) return say(`${m[1]} degrees below zero`);
  if ((m = /^The account of (\w+) shows −(\d+) dollars\. |^(\w+) looks at the bank account: −(\d+) dollars\. /.exec(s))) return say(`${m[1] ?? m[3]} owes ${m[2] ?? m[4]} dollars`);
  if ((m = /^An elevator shows −(\d+), and 0 is the ground floor\. |^The ground floor is 0\. An elevator stops at −(\d+)\. /.exec(s))) return say(`${m[1] ?? m[2]} floors below the ground`);
  if ((m = /^The temperature is (−?\d+) degrees\. Then it (rises|falls) (\d+) degrees\. What is it now\?$|^On a path the gate is 0\. You stand at (−?\d+) and walk (\d+) steps (forward|back)\. |^A game score is (−?\d+)\. Then the player (wins|loses) (\d+) points\. /.exec(s))) { const w = m[2] ?? m[6] ?? m[8]; return val(ev(m[1] ?? m[4] ?? m[7]) + Number(m[3] ?? m[5] ?? m[9]) * (/rises|forward|wins/.test(w) ? 1 : -1)); }
  if ((m = /^\w+ starts a game with 0 points, loses (\d+), wins (\d+), and then loses (\d+)\. |^An elevator starts at floor 0\. It goes down (\d+) floors, up (\d+), and down (\d+)\. /.exec(s))) return val(Number(m[2] ?? m[5]) - Number(m[1] ?? m[4]) - Number(m[3] ?? m[6]));
  if (/farthest from 0\?$|greatest distance from 0\?$/.test(s)) return best((o) => Math.abs(ev(o)), true);
  if (/nearest to 0\?$|least distance from 0\?$/.test(s)) return best((o) => Math.abs(ev(o)), false);
  if ((m = /^Which two integers are (\d+) units from (−?\d+)\?$|^Two integers have a distance of (\d+) from (−?\d+) on the number line\. /.exec(s))) { const d = Number(m[1] ?? m[3]), c = ev(m[2] ?? m[4]); return pred((o) => { const [a, b] = o.split(" and ").map(ev); return a !== b && Math.abs(a - c) === d && Math.abs(b - c) === d; }); }

  // ---- 17.3.1: the plane ----
  if (pic?.kind === "quad4") {
    for (const [x, y] of pic.pts) expect(Math.abs(x) <= pic.x && Math.abs(y) <= pic.y && Number.isInteger(2 * x) && Number.isInteger(2 * y), s).toBe(true);
    const at = (l: string): Pt => { const p = pic.pts.find((x) => x[2] === l); expect(p, `${s}: ${l}`).toBeDefined(); return [p![0], p![1]]; }, A = at("A");
    if (/^(?:Which ordered pair names point A|What are the coordinates of point A|Point A lies between grid lines\. Which ordered pair names it|Which ordered pair with a decimal names point A)\?$/.test(s)) { if (/decimal|between/.test(s)) expect(Number.isInteger(A[0]) && Number.isInteger(A[1])).toBe(false); return pred((o) => same(pt(o), A)); }
    if (/^Which point (?:is at|has the coordinates) /.test(s)) { const p = pt(s); return pred((o) => same(at(o.replace("Point ", "")), p)); }
    if ((m = /^Point A is reflected over the ([xy])-axis, |^The ([xy])-axis is a mirror for point A\. /.exec(s))) { const x = (m[1] ?? m[2]) === "x"; return pred((o) => same(pt(o), x ? [A[0], -A[1]] : [-A[0], A[1]])); }
    if (/from point A to point B\?$|from A to B, in units\?$/.test(s)) { const B = at("B"); expect(A[0] === B[0] || A[1] === B[1]).toBe(true); return val(Math.abs(A[0] - B[0]) + Math.abs(A[1] - B[1])); }
    if (/fourth corner of the rectangle\?$|completes the rectangle\?$/.test(s)) { const P = [A, at("B"), at("C")]; return pred((o) => { const l = [...P, pt(o)]; return new Set(l.map(String)).size === 4 && new Set(l.map((p) => p[0])).size === 2 && new Set(l.map((p) => p[1])).size === 2; }); }
    return null;
  }
  if (/^In which quadrant is the point |^You graph .+ In which quadrant does it lie\?$/.test(s)) { const [x, y] = pt(s); return say(`Quadrant ${x > 0 ? (y > 0 ? "I" : "IV") : y > 0 ? "II" : "III"}`); }

  // ---- 17.4: powers ----
  const P = "(\\d+)([⁰¹²³⁴⁵⁶⁷⁸⁹]+)", sup = (t: string) => Number([...t].map((c) => SUPS.indexOf(c)).join(""));
  if ((m = new RegExp(`^Which is the same as ${P}\\?$|^How do you write ${P} without an exponent\\?$`).exec(s))) { const v = Number(m[1] ?? m[3]) ** sup(m[2] ?? m[4]); return pred((o) => { expect(/[⁰¹²³⁴⁵⁶⁷⁸⁹]/.test(o)).toBe(false); return near(ev(o), v); }); }
  if ((m = /^Write ([\d× ]+) with an exponent\.$|^Which power is ([\d× ]+)\?$|^Write with exponents: ([\d× ]+)\.$|^Which expression is ([\d× ]+)\?$/.exec(s))) { const v = ev(m[1] ?? m[2] ?? m[3] ?? m[4]); return pred((o) => near(ev(o), v)); }
  if ((m = new RegExp(`^What does the (\\d+) in ${P} tell you\\?$|^In ${P}, what is the small (\\d+) for\\?$`).exec(s))) { const b = m[2] ?? m[4], k = sup(m[3] ?? m[5]); expect(Number(m[1] ?? m[6])).toBe(k); return say(`Use ${b} as a factor ${k} times`); }
  if ((m = new RegExp(`^(?:What|Which number) is the (base|exponent) (?:of|in) ${P}\\?$`).exec(s))) return val(m[1] === "base" ? Number(m[2]) : sup(m[3]));
  if ((m = /^A store has (\d+) shelves\. Each shelf has (\d+) boxes, and each box has (\d+) pens\. |^(\d+) buses each carry (\d+) teams, and each team has (\d+) players\. /.exec(s))) { const v = pos(s).reduce((a, b) => a * b, 1); return pred((o) => near(ev(o), v)); }
  if (/^A town has \d+ streets with |^\d+ trucks carry \d+ crates each\. /.test(s)) { const l = pos(s); expect(l.length).toBe(4); const v = l.reduce((a, b) => a * b, 1); return pred((o) => near(ev(o), v)); }
  if ((m = new RegExp(`^Which is NOT equal to ${P}\\?$|^Three of these are equal to ${P}\\. Which one is not\\?$`).exec(s))) { const v = Number(m[1] ?? m[3]) ** sup(m[2] ?? m[4]); return pred((o) => !near(ev(o), v)); }
  if ((m = new RegExp(`^Which is the same as ${P} ([×÷]) (\\d+)\\?$|^${P} is (multiplied|divided) by (\\d+)\\. `).exec(s))) { const v = Number(m[1] ?? m[5]) ** sup(m[2] ?? m[6]), by = Number(m[4] ?? m[8]), r = (m[3] ?? m[7]) === "×" || m[7] === "multiplied" ? v * by : v / by; return pred((o) => near(ev(o), r)); }
  if ((m = /^(?:What is the value of|Evaluate|Find the value of) (.+?)[?.]$|^What is (\d+) squared, or \2²\?$/.exec(s))) return val(m[1] ? ev(m[1].replace(/\((\d+)\/(\d+)\)/g, "(($1/$2))").replace(/\(\((\d+)\/(\d+)\)\)/g, "($1÷$2)")) : Number(m[2]) ** 2);
  if ((m = /^Which power has the (greatest|least) value\?$|^Work out each power\. Which one is the (greatest|least)\?$/.exec(s))) return best(ev, (m[1] ?? m[2]) === "greatest");
  if ((m = /^There are (\d+) cells in a dish\. Their number (doubles|triples|gets 4 times as large) every hour\. How many cells are there after (\d+) hours\?$|^\w+ posts a video\. (\d+) people see it on the first day, and every day after that the number (doubles|triples|gets 4 times as large)\. How many people see it (\d+) days later\?$/.exec(s))) { let v = Number(m[1] ?? m[4]); const w = m[2] ?? m[5]; for (let i = 0; i < Number(m[3] ?? m[6]); i++) v *= w === "doubles" ? 2 : w === "triples" ? 3 : 4; return val(v); }
  if ((m = new RegExp(`^How much greater is ${P} than ${P}\\?$|^What is the difference between ${P} and ${P}\\?$`).exec(s))) { const g = m.slice(1).filter((x) => x !== undefined), v = Number(g[0]) ** sup(g[1]) - Number(g[2]) ** sup(g[3]); expect(v).toBeGreaterThan(0); return val(v); }
  // a missing exponent or base: every option is put in for n
  const holds = (l: (n: number) => number, v: number) => pred((o) => near(l(ev(o)), v));
  if ((m = /^(?:(\d+) × )?(\d+)ⁿ = (\d+)\. Which number is n\?$|^Which exponent makes (?:(\d+) × )?(\d+)ⁿ equal to (\d+)\?$/.exec(s))) { const a = Number(m[1] ?? m[4] ?? 1), b = Number(m[2] ?? m[5]); return holds((n) => a * b ** n, Number(m[3] ?? m[6])); }
  if ((m = /^\(1\/(\d+)\)ⁿ = 1\/(\d+)\. Which number is n\?$|^Which exponent makes \(1\/(\d+)\)ⁿ equal to 1\/(\d+)\?$/.exec(s))) { const b = Number(m[1] ?? m[3]), v = Number(m[2] ?? m[4]); return holds((n) => b ** n, v); }
  if ((m = /^n([²³⁴⁵]) = ([\d/]+)\. Which number is n\?$|^Which base makes n([²³⁴⁵]) equal to ([\d/]+)\?$/.exec(s))) { const k = sup(m[1] ?? m[3]); return holds((n) => n ** k, ev(m[2] ?? m[4])); }
  if ((m = /^Which fraction times itself is (\d+\/\d+)\?$/.exec(s))) return holds((n) => n * n, ev(m[1]));
  if ((m = new RegExp(`^${P} = (\\d+)ⁿ\\. Which number is n\\?$|^Which exponent makes (\\d+)ⁿ equal to ${P}\\?$`).exec(s))) { const b = Number(m[3] ?? m[4]), v = Number(m[1] ?? m[5]) ** sup(m[2] ?? m[6]); return holds((n) => b ** n, v); }
  if ((m = /^A big cube is built from (\d+) unit cubes\. |^A box in the shape of a cube holds exactly (\d+) sugar cubes\. /.exec(s))) return holds((n) => n ** 3, Number(m[1] ?? m[2]));
  if ((m = /^\w+ tells (\d+) friends a joke\. Each of them tells \1 new friends, and so on\. In which round do (\d+) new people hear it\?$|^Each page of \w+'s web site links to (\d+) new pages, starting from one home page\. After how many clicks can you reach (\d+) pages\?$/.exec(s))) { const b = Number(m[1] ?? m[3]); return holds((n) => b ** n, Number(m[2] ?? m[4])); }

  // ---- 17.5: equations; x is put in on both sides ----
  const side = (t: string, x: string) => ev(t.replace(/(\d+)x/g, `$1 × ${x}`).replace(/x/g, x)), true1 = (e: string, x: string) => { const [l, r] = e.split(" = "); return near(side(l, x), side(r, x)); };
  if ((m = /^(?:Does x = ([\d.]+) satisfy|Is x = ([\d.]+) a solution of) (.+)\?$/.exec(s))) {
    const x = m[1] ?? m[2], [l, r] = m[3].split(" = "), L = side(l, x), R = side(r, x);
    return pred((o) => { let k = /^Yes, both sides are ([\d.]+)$/.exec(o); if (k) return near(L, R) && near(Number(k[1]), L); k = /^No, the left side is ([\d.]+)$/.exec(o); if (k) return !near(L, R) && near(Number(k[1]), L); k = /^No, ([\d.]+) is not equal to ([\d.]+)$/.exec(o); expect(k, o).not.toBeNull(); return !near(L, R) && near(Number(k![1]), L) && near(Number(k![2]), R); });
  }
  if ((m = /^Which equation has the solution x = (\d+)\?$|^x = (\d+) satisfies one of these equations\. Which one\?$/.exec(s))) { const x = m[1] ?? m[2]; return pred((o) => true1(o, x)); }
  if ((m = /^Which equation is NOT true for x = (\d+)\?$|^x = (\d+) satisfies three of these equations\. Which one does it NOT satisfy\?$/.exec(s))) { const x = m[1] ?? m[2]; return pred((o) => !true1(o, x)); }
  if ((m = /^\w+ says that x = (\d+) satisfies (\d+)x \+ (\d+) = (\d+)\. What is the mistake\?$/.exec(s))) { const [x, a, b, r] = m.slice(1).map(Number); expect(a * x + b === r).toBe(false); expect(Number(`${a}${x}`) + b).toBe(r); return say(`${a}x is ${a} × ${x}, not ${a}${x}`); }
  if ((m = /^(?:Which value of x satisfies|Which number is the solution of) (.+)\?$|^Which x makes (.+) true\?$/.exec(s))) { const e = m[1] ?? m[2]; return pred((o) => true1(e, `(${o})`.replace(/\((\d+) (\d+)\/(\d+)\)/, "($1+$2÷$3)").replace(/\((\d+)\/(\d+)\)/, "($1÷$2)"))); }
  if ((m = /: (\d+x [+−] \d+ = \d+)\. Which x fits\?$/.exec(s))) {
    const e = m[1], [a, k, c] = pos(e), less = e.includes("−"), n = pos(s.slice(0, s.indexOf(e))); expect([a, k, c].every((v) => n.includes(v)), s).toBe(true); expect(/left:|coupon/.test(s)).toBe(less);
    return pred((o) => true1(e, o));
  }

  // ---- 17.9: percents ----
  if (pic?.kind === "dgrid") { expect([pic.n, pic.ks.length]).toEqual([100, 1]); expect(/percent/.test(s) && /blue/.test(s)).toBe(true); return pred((o) => o.endsWith("%") && near(ev(o), pic.ks[0] / 100)); }
  const pct = (v: number) => pred((o) => { expect(o.endsWith("%"), o).toBe(true); return near(ev(o), v); });
  if ((m = /^Write (.+) as a percent\.$|^Which percent is equal to (.+)\?$/.exec(s))) return pct(ev(m[1] ?? m[2]));
  if ((m = /^(\d+) ÷ (\d+) = ([\d.]+)\. Which percent is (\d+\/\d+)\?$/.exec(s))) { expect(near(Number(m[1]) / Number(m[2]), Number(m[3])) && near(ev(m[4]), Number(m[3]))).toBe(true); return pct(Number(m[3])); }
  if ((m = /^Write (\d+%) as a decimal\.$|^Which decimal is equal to (\d+%)\?$/.exec(s))) { all.forEach((o) => expect(o).not.toMatch(/[%/]/)); return val(ev(m[1] ?? m[2])); }
  if ((m = /^Write (\d+%) as a fraction\. |^Which fraction is equal to (\d+%)\? /.exec(s))) return val(ev(m[1] ?? m[2]));
  if ((m = /^Which is NOT equal to (\d+%)\?$|^Three of these are equal to (\d+%)\. Which one is not\?$/.exec(s))) { const v = ev(m[1] ?? m[2]); return pred((o) => !near(ev(o), v)); }
  if ((m = /^Which number is the (greatest|least)\?$|^Write all four as percents\. Which one is the (greatest|least)\?$/.exec(s))) return best(ev, (m[1] ?? m[2]) === "greatest");
  if ((m = /^(\d+) of the (\d+) seats on a bus are taken\. What percent of the seats is that\?$|^\w+ answers (\d+) of (\d+) quiz questions correctly\. What percent is that\?$/.exec(s))) return pct(Number(m[1] ?? m[3]) / Number(m[2] ?? m[4]));
  if ((m = /^A box has (\d+) pencils, and (\d+) of them are red\. /.exec(s))) return pct(Number(m[2]) / Number(m[1]));
  if ((m = /^\w+ has read ([\d./]+) of a book\. What percent of the book is left\?$|^A water tank is ([\d./]+) full\. What percent of the tank is empty\?$|^\w+ has walked ([\d./]+) of a trail\. What percent of the trail is still ahead\?$/.exec(s))) return pct(1 - ev(m[1] ?? m[2] ?? m[3]));
  if ((m = /^The battery of \w+'s phone is at (\d+%)\. What fraction of the battery is used up\?|^(\d+%) of a class likes soccer best\. What fraction of the class likes something else best\?|^A farmer plants corn on (\d+%) of a field\. What fraction of the field is left\?/.exec(s))) return val(1 - ev(m[1] ?? m[2] ?? m[3]));
  if ((m = /^(?:Four friends read the same book\. These parts are done|These are the parts of a race that four runners have finished): (.+)\. Who has (?:read|run) the (most|least)\?$/.exec(s))) { const t = Object.fromEntries(m[1].split(", ").map((x) => { const [n, v] = x.split(" "); return [n, ev(v)]; })); expect(Object.keys(t).sort()).toEqual([...all].sort()); return best((o) => t[o], m[2] === "most"); }
  if (/^In a class of \d+ students, |^A shelter has \d+ animals: /.test(s)) { const [n, a, b] = pos(s); return pct((n - a - b) / n); }
  if ((m = /^(\d+%) of the (\d+) seats in a theater are taken\. How many seats are free\?$|^A baker sells (\d+%) of (\d+) rolls\. How many rolls are left\?$/.exec(s))) return val((1 - ev(m[1] ?? m[3])) * Number(m[2] ?? m[4]));
  if ((m = /^(\d+%) of the (\d+) students of a school play a sport\. /.exec(s))) return val(ev(m[1]) * Number(m[2]));
  if ((m = /^A tree farm has (\d+) trees, and (\d+%) of them are pines\. /.exec(s))) return val(ev(m[2]) * Number(m[1]));
  if ((m = /^([\d/]+) of a garden is grass and ([\d.]+) of it is flowers\. |^In a survey, ([\d/]+) of the people choose tea and ([\d.]+) choose milk\. /.exec(s))) return pct(1 - ev(m[1] ?? m[3]) - ev(m[2] ?? m[4]));

  // ---- 17.10: parallelograms ----
  if (pic?.kind === "para") {
    const { b, h, sd } = pic; if (sd) expect(sd, s).toBeGreaterThan(h);
    if (pic.grid !== undefined) {
      expect(Number.isInteger(pic.grid) && pic.grid < b, s).toBe(true);
      if (/area of the parallelogram, in square units\?$|^How many square units does the parallelogram cover\?/.test(s)) return val(b * h);
      if (/dashed place/.test(s)) { expect(pic.cut).toBe(true); return pred((o) => { const x = /^(\d+) by (\d+) units$/.exec(o)!; return Number(x[1]) === b && Number(x[2]) === h; }); }
      return null;
    }
    if (/^What is the height of this parallelogram\?$|^Which length is the height for the bottom side\?$/.test(s)) return say(`${h} units`);
    if (/^Which expression gives the area\?$|^How do you find the area of this parallelogram\?$/.test(s)) return pred((o) => near(ev(o), b * h));
    const w = /(centimeters|meters|inches|feet)/.exec(s)![1]; expect(pic.u, s).toBe({ centimeters: "cm", meters: "m", inches: "in.", feet: "ft" }[w]);
    if (/^What is the area of the parallelogram, in square |^How many square \w+ is the area of this parallelogram\?$/.test(s)) return val(b * h);
    if ((m = /(?:area is|covers) (\d+) square \w+\. (?:How many \w+ is the|What is its) (base|height)/.exec(s))) { expect([Number(m[1]), pic.ask]).toEqual([b * h, m[2] === "base" ? "b" : "h"]); return val(Number(m[1]) / (m[2] === "base" ? h : b)); }
    return null;
  }
  if ((m = /^A rectangle is (\d+) units long and (\d+) units high\. A parallelogram has base (\d+) units and height (\d+) units\. Which is true\?$|^Compare a rectangle of (\d+) by (\d+) units and a parallelogram with base (\d+) units and height (\d+) units\. Which is true\?$/.exec(s))) { const [a, b, c, d] = m.slice(1).filter((x) => x !== undefined).map(Number); return say(a * b === c * d ? "They have the same area" : a * b > c * d ? "The rectangle has more area" : "The parallelogram has more area"); }
  if ((m = /^Parallelogram A has base (\d+) units and height (\d+) units\. Parallelogram B has the same (?:base|height), but it is (twice|\d times) as (?:high|long at the base)\. How many square units is the area of B\?$/.exec(s))) return val(Number(m[1]) * Number(m[2]) * (m[3] === "twice" ? 2 : Number(m[3][0])));
  if ((m = /^A frame of four sticks is a rectangle, (\d+) by (\d+) units\. Pushed to the side, it is a parallelogram with base (\d+) units, and only (\d+) units high\. /.exec(s))) { expect(m[1]).toBe(m[3]); return val(Number(m[1]) * (Number(m[2]) - Number(m[4]))); }
  if ((m = /^A diagonal cuts a parallelogram into 2 equal triangles, each with an area of (\d+) square units\. The base of the parallelogram is (\d+) units\. How many units is its height\?$/.exec(s))) return val((2 * Number(m[1])) / Number(m[2]));
  if ((m = /^Each side of a rhombus is (\d+) \w+ long, and its height is (\d+) |^A rhombus has sides of (\d+) \w+ and a height of (\d+) /.exec(s))) { const [a, h] = [Number(m[1] ?? m[3]), Number(m[2] ?? m[4])]; expect(h).toBeLessThan(a); return val(a * h); }
  if ((m = /^A parallelogram has a base of ([\d.]+) \w+ and a height of (\d+) |^The base of a parallelogram is ([\d.]+) \w+, and its height is (\d+) /.exec(s))) return val(Number(m[1] ?? m[3]) * Number(m[2] ?? m[4]));
  if ((m = /parallelogram: base (\d+) \w+, height (\d+) \w+, slanted side (\d+) \w+\. (?:Grass|The paint) costs \$(\d+) for each square (?:meter|foot)\. /.exec(s))) { expect(Number(m[3])).toBeGreaterThan(Number(m[2])); return val(Number(m[1]) * Number(m[2]) * Number(m[4])); }
  if ((m = /^The sides of a parallelogram are (\d+) and (\d+) \w+ long\. The height to the side of (\d+) \w+ is (\d+) \w+\. How many \w+ is the height to the side of (\d+) \w+\?$/.exec(s))) { const [a, b, a2, h, b2] = m.slice(1).map(Number); expect([a2, b2]).toEqual([a, b]); expect(h <= b && (a * h) / b <= a, s).toBe(true); return val((a * h) / b); }
  if ((m = /^The perimeter of a rhombus is (\d+) \w+, and its height is (\d+) |^The four sides of a rhombus are (\d+) \w+ long together\. Its height is (\d+) /.exec(s))) return val((Number(m[1] ?? m[3]) / 4) * Number(m[2] ?? m[4]));
  return null;
}
