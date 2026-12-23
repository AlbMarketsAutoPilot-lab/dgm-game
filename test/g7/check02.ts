// Grade 7 Topic 2 (Analyze and Use Proportional Relationships): every question's answer worked out again from its words, its
// numbers and its picture (tables, graphs), every mistake checked to be wrong, and every worked calculation in a correction
// checked (test/math-g7.test.ts). Each chapter has its own reader. Nothing is taken from the generators.
import { expect } from "vitest";
import type { Question } from "../../src/math/course";
import type { Plane, RTab } from "../../src/render/art-vol";

const clean = (t: string) => t.replace(/\u00a0/g, " ").replace(/(\d),(?=\d{3}(?!\d))/g, "$1");
const near = (a: number, b: number, e = 1e-7) => Math.abs(a - b) < e * Math.max(1, Math.abs(b));
const N1 = "(?:\\d+ \\d+\\/\\d+|\\d+\\/\\d+|\\d+(?:\\.\\d+)?)";
/** one number: 3/4, 1 3/4, 0.25, $27.50 */
function num(t: string): number {
  expect(new RegExp(`^\\$?${N1}$`).test(t), `a number: ${t}`).toBe(true);
  return t.replace("$", "").split(" ").reduce((v, p) => { const [a, b] = p.split("/"); return v + (b ? Number(a) / Number(b) : Number(a)); }, 0);
}
const nums = (t: string) => (t.match(new RegExp(`\\$?${N1}`, "g")) ?? []).map(num);
/** a calculation of positive numbers */
const ev = (e: string) => {
  const s = e.replace(/\$/g, "").replace(/(?<![.\d])(\d+) (\d+)\/(\d+)/g, "($1+$2/$3)").replace(/(?<![.\d+)])(\d+(?:\.\d+)?)\/(\d+(?:\.\d+)?)/g, "($1/$2)").replace(/×/g, "*").replace(/÷/g, "/").replace(/−/g, "-");
  expect(/^[\d\s.+\-*/()]+$/.test(s), `an expression: ${e}`).toBe(true);
  return Function(`return (${s});`)() as number;
};
/** every calculation "… = …" of a text is true */
const worked = (t: string) => {
  for (const m of t.replace(/\.(?=\s|$)/g, ";").matchAll(/(?<![a-z\d]|[a-z] [×÷−+] ?)[\d.$/][\d.$/+−×÷ ]* = [\d.$/+−×÷ =]*[\d](?![\d.]*\d?\/x)/g)) {
    if (/[a-z]$|[a-z] [+×÷−=] $|:$/.test(t.slice(0, m.index)) || /^(?:[a-z]|\/x)/.test(t.slice(m.index! + m[0].length))) continue;
    const l = m[0].split("=").map((x) => x.trim()); if (l.some((x) => !x)) continue;
    const v = l.map(ev); for (const x of v) expect(near(x, v[0]), `${m[0]} in: ${t}`).toBe(true);
  }
};
/** the two sides of an equation in x and y (any two letters), as a function that is 0 when it holds */
function eqn(e: string, a = "x", b = "y"): (x: number, y: number) => number {
  let s = ` ${e} `.replace(/(\d+) (\d+)\/(\d+)/g, "($1+$2/$3)").replace(/(?<![.\d+)])(\d+(?:\.\d+)?)\/(\d+(?:\.\d+)?)/g, "($1/$2)").replace(/−/g, "-").replace(/÷/g, "/").replace(/×/g, "*");
  s = s.replace(new RegExp(a, "g"), "X").replace(new RegExp(b, "g"), "Y").replace(/([\d)]) ?(?=[XY(])/g, "$1*").replace(/XY/g, "X*Y");
  const [l, r] = s.split("="); expect(r !== undefined && /^[\d\s.+\-*/()XY]+$/.test(l + r), `an equation: ${e}`).toBe(true);
  return Function("X", "Y", `return (${l}) - (${r});`) as (x: number, y: number) => number;
}
/** y for x, when an equation gives one (it is linear in y) */
const solveY = (f: (x: number, y: number) => number, x: number) => { const c = f(x, 0), m = f(x, 1) - c; return -c / m; };
/** the constant k when the equation means y = kx, else NaN */
const constOf = (e: string, a = "x", b = "y") => { const f = eqn(e, a, b), k = [1, 2, 3, 7].map((x) => solveY(f, x) / x); return k.every((v) => near(v, k[0]) && Number.isFinite(v) && v > 0) ? k[0] : NaN; };
type XY = [number, number];
const pairs = (t: string): XY[] => [...t.matchAll(/\((\d+(?:\.\d+)?), (\d+(?:\.\d+)?)\)/g)].map((m) => [Number(m[1]), Number(m[2])]);
const straight = (p: XY[]) => p.every(([x, y]) => near((x - p[0][0]) * (p[1][1] - p[0][1]), (y - p[0][1]) * (p[1][0] - p[0][0]), 1e-6));
/** the height of a straight line above x */
const lineAt = (p: XY[], x: number) => p[0][1] + ((x - p[0][0]) * (p[1][1] - p[0][1])) / (p[1][0] - p[0][0]);
const propP = (p: XY[]) => p.length > 1 && straight(p) && near(lineAt(p, 0), 0);
const col = (p: RTab): XY[] => p.rows[0].map((x, i) => [x === "?" ? NaN : num(String(x)), p.rows[1][i] === "?" ? NaN : num(String(p.rows[1][i]))] as XY);
const ratio = (p: XY[]) => { const k = p.filter(([x, y]) => x === x && y === y).map(([x, y]) => y / x); return k.every((v) => near(v, k[0])) ? k[0] : NaN; };
const W: Record<string, number> = { hour: 1, hours: 1, minute: 1 / 60, minutes: 1 / 60 };
/** "1 hour 15 minutes" in hours */
const hours = (t: string) => { const m = [...t.matchAll(/(\d+(?:\.\d+)?) (hours?|minutes?)/g)]; expect(m.length, t).toBeGreaterThan(0); return m.reduce((a, x) => a + Number(x[1]) * W[x[2]], 0); };

export function checkT2(q0: Question, id: string): boolean | null {
  const q: Question = { ...q0, question: clean(q0.question), answer: clean(q0.answer), right: clean(q0.right), wrong: q0.wrong.map((w) => ({ option: clean(w.option), text: clean(w.text) })) };
  const s = q.question, n = nums(s), bad = q.wrong.map((w) => w.option), all = [q.answer, ...bad], c = id.slice(3).replace("/us", "");
  worked(q.right.slice(q.answer.length)); q.wrong.forEach((w) => worked(w.text));
  expect(/\b(\w+)s belongs|NaN|undefined|Infinity|\bA (?:orange|egg|old|apple)|(?<![\d./$] ?)(?<!\d)1 (hours|minutes|seconds|kilometers|liters|miles|gallons|pounds|kilograms|meters|yards|centimeters|inches)\b/.exec([s, q.right, ...q.wrong.map((w) => w.option + " " + w.text)].join(" | "))?.[0], s).toBeUndefined();
  let g: string[] = [];
  const G = (r: RegExp) => { const m = r.exec(s); g = m ? m.slice(1) : []; return !!m; };
  const pred = (f: (o: string) => boolean) => { expect(f(q.answer), `${s} → ${q.answer}`).toBe(true); for (const b of bad) expect(f(b), `${s} → ${b} is also right`).toBe(false); return true; };
  const val = (x: number) => pred((o) => near(num(o), x, 1e-6));
  const best = (f: (o: string) => number, least = false) => { const v = all.map((o) => (least ? -f(o) : f(o))); for (const x of v.slice(1)) expect(v[0], `${s} → ${q.answer}`).toBeGreaterThan(x + 1e-9); return true; };
  const pl = q.pic?.kind === "plane" ? (q.pic as unknown as Plane) : undefined, tab = q.pic?.kind === "rtab" ? (q.pic as unknown as RTab) : undefined;
  if (q.pic) expect(s.length, `at most 2 lines on a phone: ${s}`).toBeLessThanOrEqual(61);
  /** a picture that is an answer, and that it shows what its text says */
  const opl = (o: string) => { const p = Object.entries(q.optionPics!).find(([k]) => clean(k) === o)![1] as unknown as Plane, l = p.lns![0].p; expect(o).toBe(`Graph through ${l.slice(0, 3).map(([x, y]) => `(${x}, ${y})`).join(", ")}`); return l; };
  const otb = (o: string) => { const p = Object.entries(q.optionPics!).find(([k]) => clean(k) === o)![1] as unknown as RTab; expect(o).toBe(`x: ${p.rows[0].join(", ")}; y: ${p.rows[1].join(", ")}`); return col(p); };
  for (const p of [q.pic, ...Object.values(q.optionPics ?? {})]) if (p?.kind === "plane") { const z = p as unknown as Plane; for (const [x, y] of [...(z.lns ?? []).flatMap((l) => l.p), ...(z.pts ?? [])]) expect(x >= 0 && y >= 0 && x <= z.x * (z.sx ?? 1) && y <= z.y * (z.sy ?? 1), "a point outside the grid").toBe(true); }

  if (c === "2.1.1") {
    if (/(goes|go) .* in \d hours? \d+ minutes\. What is its|^In \d hours? \d+ minutes/.test(s)) { const d = num(/(\d+(?:\.\d+)?) (?:kilometers|miles)/.exec(s)![1]); return val(d / hours(/\d hours? \d+ minutes/.exec(s)![0])); }
    if (/two unit rates/.test(s)) return pred((o) => { const m = /^([\d.]+) (\w+) per second, ([\d.]+) seconds per (\w+)$/.exec(o)!; expect(m[2]).toBe(`${m[4]}s`); return near(Number(m[1]), n[0] / n[1]) && near(Number(m[3]), n[1] / n[0]); });
    if (G(/^At (\d+):00 a water gauge shows (\d+) .* At (\d+):(\d+) it shows ([\d.]+)\./)) { expect(g[0]).toBe(g[2]); return val((+g[4] - +g[1]) / +g[3]); }
    if (G(/reads a water gauge: (\d+) \w+ at (\d+):00 and ([\d.]+) at (\d+):(\d+)\./)) { expect(g[1]).toBe(g[3]); return val((+g[2] - +g[0]) / +g[4]); }
    if (G(/ (\d+) \w+ in (\d+) seconds\. .* ([\d.]+) minutes/)) return val((+g[0] * 60 * +g[2]) / +g[1]);
    if (/^A machine fills/.test(s)) return val(60 / ((n[1] * 60) / n[0] - n[2]));
    if (/leak loses/.test(s)) return val(n[4] / (n[0] / n[1] - n[2] / n[3]));
  }
  if (c === "2.1.2") {
    if (G(/^([\d.]+) (?:kilograms|pounds) of .* cost \$([\d.]+)\. What is the unit/)) return val(+g[1] / +g[0]);
    if (G(/^\w+ pays \$([\d.]+) for ([\d.]+) /)) return val(+g[0] / +g[1]);
    if (/\bgrams|ounces/.test(s)) { expect(n[2]).toBe(/ounces/.test(s) ? 16 : 1000); return val((n[1] / n[0]) * n[2]); }
    if (/bag/.test(s) && /Which bag|which one/.test(s)) return best((o) => { const m = /^(.+) (?:kilograms?|pounds?) for \$([\d.]+)$/.exec(o)!; return +m[2] / num(m[1]); }, /lowest|cheapest/.test(s));
    if (G(/^Pay for (\d+) \w+ at \$([\d.]+) each and take (\d+) home/)) return val((+g[0] * +g[1]) / +g[2]);
    if (G(/^A sale: you take (\d+) \w+, but pay only (\d+) of them at \$([\d.]+)/)) return val((+g[1] * +g[2]) / +g[0]);
    if (/^A store buys/.test(s)) return val((n[1] / n[0] + n[2]) * n[3]);
    if (/^Store A/.test(s)) return val(n[3] - (n[2] * n[1]) / n[0]);
  }
  if (c === "2.1.3") {
    if (/ride a bike|rides the/.test(s)) return best((o) => { const m = /: ([\d.]+) \w+ in (.+)$/.exec(o)!; return +m[1] / hours(m[2]); }, /lowest|slowest/.test(s));
    if (/^Car A/.test(s)) { const r = [n[0] / n[1], n[2] / n[3]], b = /car B (?:go|better)|is car B/.test(s.split(". ")[2]); return val(b ? r[1] - r[0] : r[0] - r[1]); }
    if (/^Machine A/.test(s)) { const d = n[0] / n[1] - 60 / n[2]; return pred((o) => { const m = /^Machine ([AB]), by (\d+) per minute$/.exec(o)!; return near(m[1] === "A" ? d : -d, +m[2]); }); }
    if (/people per square/.test(s)) return best((o) => { const v = nums(o); return v[0] / v[1]; }, /fewest/.test(s));
    if (/plan A/.test(s)) return val(n[1] / (n[0] - n[2]));
    if (/ walks /.test(s)) { const t = (n[3] / n[0]) * n[1]; return val(n[3] - (t / n[2]) * n[0]); }
  }
  if (c === "2.1.4") {
    if (/ needs .* for .*\. (How|There)/.test(s)) return val((n[0] * n[2]) / n[1]);
    if (G(/(\d+):(\d+)\. How many \w+ of ([\w ]+) are in ([\d.]+) \w+ of the/)) { expect(s.toLowerCase().startsWith(g[2])).toBe(true); return val((+g[3] * +g[0]) / (+g[0] + +g[1])); }
    if (G(/^An? .* has ([\w ]+) and [\w ]+ in the ratio (\d+):(\d+)\. ([\d.]+) \w+ are made\. How many \w+ of ([\w ]+) are/)) { expect(g[0]).toBe(g[4]); return val((+g[3] * +g[1]) / (+g[1] + +g[2])); }
    if (G(/ has (\w+), (\w+) and (\w+) in the ratio (\d+):(\d+):(\d+)\..*? ([\d.]+) \w+ of (\w+)/)) { const p = g.slice(3, 6).map(Number), i = g.slice(0, 3).indexOf(g[7]); return val((+g[6] / p[i]) * (p[0] + p[1] + p[2])); }
    if (G(/^(\w+) and (\w+) save money in the ratio (\d+):(\d+)\. (\w+) has \$([\d.]+) more.*(?:does|by) (\w+)/)) { expect(g[4]).toBe(g[0]); const k = +g[5] / (+g[2] - +g[3]); return val(k * (g[6] === g[0] ? +g[2] : +g[3])); }
    if (/must be added|How many more/.test(s)) return val((n[0] * n[3]) / n[2] - n[1]);
    if (/^The ratio of/.test(s)) return val((((n[4] / n[0]) * n[1]) / n[2]) * n[3]);
  }
  if (c === "2.2.1") {
    if (/Which expression|How do you calculate/.test(s)) { const inv = /(?:minute|hour)s per \w+\?$/.test(s) || /in (?:minute|hour)s per/.test(s); return pred((o) => near(ev(o), inv ? n[1] / n[0] : n[0] / n[1])); }
    if (/ in \d+ minutes/.test(s)) return val((n[0] * 60) / n[1]);
    if (/ runs /.test(s)) { const w = /^(\w+) runs/.exec(s)![1], d = n[0] / n[1] - n[2] / n[3]; return val(new RegExp(`(?:is|does) ${w} `).test(s.split("hour. ")[2]) ? d : -d); }
    if (/^For .* you need/.test(s)) return val(n[1] / n[0]);
    if (/^With /.test(s)) return val(n[1] / n[0]);
    if (/enough for|needs .* How much of|per (?:minute|hour|second)/.test(s)) return val(n[0] / n[1]);
  }
  const fr2 = (t: string): XY => t.split(/[/:]/).map(Number) as XY, yes = (a: number, b: number) => (o: string) => {
    let m: RegExpExecArray | null;
    if ((m = /^Yes, both (?:equal|have) ([\d./]+)/.exec(o))) return near(num(m[1]), a) && near(num(m[1]), b);
    m = /^No, (?:they equal|it is) ([\d./]+) and ([\d./]+)/.exec(o)!; expect(m, o).not.toBeNull(); expect(near(num(m[1]), num(m[2])), o).toBe(false); return near(num(m[1]), a) && near(num(m[2]), b);
  };
  if (c === "2.3.1") {
    if (/true proportion with|forms a proportion with \d+\/\d+\?/.test(s) && !/:/.test(s)) { const a = fr2(/(\d+\/\d+)[?.]/.exec(s)![1]); return pred((o) => { const b = fr2(o); return near(a[0] / a[1], b[0] / b[1]); }); }
    if (G(/(\d+\/\d+) and (\d+\/\d+)/)) return pred(yes(num(g[0]), num(g[1])));
    if (/true proportion\?$|proportion is true/.test(s) && !/four numbers/.test(s)) return pred((o) => { const [a, b] = o.split(" = ").map(num); return near(a, b); });
    if (/NOT|does not\?/.test(s)) { const a = fr2(/([\d.]+:[\d.]+)/.exec(s)![1]); return pred((o) => { const b = fr2(o); return !near(a[0] / a[1], b[0] / b[1]); }); }
    if (/whole numbers/.test(s)) return pred((o) => { const b = fr2(o); return near(b[0] / b[1], n[0] / n[1]); });
    if (/four numbers/.test(s)) return pred((o) => { const l = nums(o); expect(l.length).toBe(4); return l.some((_, i) => { if (!i) return false; const r = [1, 2, 3].filter((j) => j !== i); return near(l[0] * l[i], l[r[0]] * l[r[1]]); }); });
  }
  if (c === "2.3.2") {
    if (G(/(x|[\d.]*\d)\/(x|[\d.]*\d) = (x|[\d.]*\d)\/(x|[\d.]*\d)/) && !/\(/.test(s)) {
      const f = (x: number) => { const v = g.map((t) => (t === "x" ? x : Number(t))); return near(v[0] * v[3], v[1] * v[2], 1e-6); };
      if (/Which equation/.test(s)) { const i = g.indexOf("x"), v = g.map(Number); return pred((o) => { const m = /^(\d+)x = (\d+)$/.exec(o)!; return +m[1] === v[3 - i] && f(+m[2] / +m[1]); }); }
      return pred((o) => f(num(o)));
    }
    if (G(/\(x ([+−]) (\d+)\)\/(\d+) = (\d+)\/(\d+)/)) return pred((o) => near((num(o) + (g[0] === "+" ? 1 : -1) * +g[1]) / +g[2], +g[3] / +g[4]));
    if (G(/x : ([\d /]+) = (\d+) : (\d+)/)) return val((num(g[0]) * +g[1]) / +g[2]);
    if (G(/(\d+) : (\d+) = x : ([\d /]+)[.?]/)) return val((num(g[2]) * +g[0]) / +g[1]);
  }
  if (c === "2.3.3") {
    if (/^On a map/.test(s)) return val(/How many (?:centimeters|inches)/.test(s) ? (n[2] * n[0]) / n[1] : (n[2] * n[1]) / n[0]);
    if (/Which proportion/.test(s)) { const x = (n[1] * n[2]) / n[0]; return pred((o) => { const v = o.split(/ = |\//).map((t) => (t === "x" ? x : Number(t))); return near(v[0] * v[3], v[1] * v[2]); }); }
    if (/shadow/.test(s)) return val((n[0] / n[1]) * n[2]);
    if (/^A test/.test(s)) return val(/has \d+ \w+ ones|In a delivery/.test(s) ? (n[2] * n[1]) / n[0] : (n[2] * n[0]) / n[1]);
    if (/^A recipe/.test(s)) { const p = +/for (\d+) people and|for (\d+) people\./.exec(s)!.slice(1).find((x) => x)!, h = +/has ([\d.]+)/.exec(s)![1]; expect(p).not.toBe(n[0]); return val(h - (n[1] * p) / n[0]); }
    if (/perimeter/.test(s)) return val(2 * (n[2] + (n[1] * n[2]) / n[0] - n[0] - n[1]));
  }
  if (c === "2.3.4") {
    if (/ takes /.test(s)) return pred(yes(n[0] / n[1], n[2] / n[3]));
    if (/distance to time|speed is the same/.test(s)) { const v = all.map((o) => { const [d, t] = nums(o); return d / t; }); expect(near(v[1], v[2]) && near(v[2], v[3]) && !near(v[0], v[1]), s).toBe(true); return true; }
    if (G(/^(\d+) \w+ cost \$([\d.]+)\. Which price for (\d+)/)) return val((+g[1] / +g[0]) * +g[2]);
    if (G(/and (\d+) cost \$([\d.]+)\. What do (\d+) cost/)) return val((+g[1] / +g[0]) * +g[2]);
    if (/offers/.test(s)) return pred((o) => { const [a, p, b, r] = nums(o); return near(p / a, r / b); });
    if (/ long and /.test(s)) return val((n[2] * n[1]) / n[0]);
    if (/mix/.test(s)) { const w = (t: string) => [...t.matchAll(/([\d.]+) (red|blue|white|green)/g)].map((m) => [m[2], +m[1]] as [string, number]), a = w(s); expect(a.length).toBe(3); return pred((o) => { const b = Object.fromEntries(w(o)); return a.every(([k, v]) => near(b[k] / v, b[a[0][0]] / a[0][1])); }); }
  }
  if (c === "2.4.1") {
    if (/NOT|Which one does not/.test(s)) return pred((o) => Number.isNaN(constOf(o)));
    if (/Which equation shows that|there a proportional|Rewrite|in the form y = kx\?$/.test(s)) { const [, a, b] = /is proportional to|there a/.test(s) ? (/shows that (\w) is/.test(s) ? ["", /to (\w)\?/.exec(s)![1], /that (\w) is/.exec(s)![1]] : ["", ...(/of (\w) and (\w)\?/.exec(s)!.slice(1))]) : ["", "x", "y"]; return pred((o) => !Number.isNaN(constOf(o, a, b))); }
    if (G(/(\d*y(?:\/\d+)? = \d+x)/)) return val(constOf(g[0]));
    if (G(/(y = .* b(?: − \d+)?|y = .*\) [+−] b)(?= a proportional|\?)/)) return pred((o) => !Number.isNaN(constOf(g[0].replace("b", o))));
    if (/story/.test(s)) return pred((o) => { const k = [/^Every ticket costs/, /^A machine makes \d+ toys a minute/, /^x packs with \d+ cards each/].some((r) => r.test(o)); if (!k) expect(/to join, then|saved, .* spent a day|shared by x friends|years older/.test(o), o).toBe(true); return k; });
  }
  if (c === "2.4.2") {
    if (q.optionPics) return pred((o) => !Number.isNaN(ratio(otb(o))));
    const p = col(tab!), k = ratio(p);
    if (/^Is y prop|^Does this/.test(s)) return pred((o) => { let m = /^Yes, y ÷ x is always ([\d.]+)$/.exec(o); if (m) return near(k, +m[1]); m = /^No, y ÷ x is ([\d.]+), then ([\d.]+)$/.exec(o)!; return near(p[0][1] / p[0][0], +m[1]) && near(p[3][1] / p[3][0], +m[2]) && +m[1] !== +m[2]; });
    if (/missing/.test(s)) { expect(Number.isNaN(k)).toBe(false); const [x, y] = p.find(([a, b]) => a !== a || b !== b)!; return val(x !== x ? y / k : x * k); }
    if (/One column|mistake/.test(s)) return pred((o) => { const x = +/^At x = (\d+)$/.exec(o)![1]; return !Number.isNaN(ratio(p.filter((z) => z[0] !== x))); });
    if (/every y/.test(s)) return pred((o) => !Number.isNaN(ratio(p.map(([x, y]) => [x, y - num(o)]))));
  }
  if (c === "2.4.3") {
    const p = col(tab!), k = ratio(p); expect(Number.isNaN(k)).toBe(false);
    if (/x = ky|Turn it around/.test(s)) return val(1 / k);
    if (G(/(?:B is|has) ([\d.]+) (less|greater|fewer|more)/)) return val(k + (/less|fewer/.test(g[1]) ? -1 : 1) * +g[0]);
    if (/constant|What is k|fits this table/.test(s)) { if (/ per /.test(s)) expect(new RegExp(`(\\w+) per (\\w+?)[.?]`).exec(s)!.slice(1, 3).map((x) => x.slice(0, 3).toLowerCase())).toEqual([tab!.heads[1], tab!.heads[0]].map((x) => x.slice(0, 3).toLowerCase())); return val(k); }
  }
  if (c === "2.4.4") {
    if (q.optionPics) { const e = /y = [\d.]+x/.exec(s)![0], k = constOf(e); return pred((o) => near(ratio(otb(o)), k)); }
    const p = col(tab!), k = ratio(p); expect(Number.isNaN(k)).toBe(false);
    if (/Write the equation|goes on/.test(s)) return G(/y = ([\d.]+)\?/) ? val(+g[0] / k) : (G(/x = ([\d.]+)\?/), val(+g[0] * k));
    let a = "x", b = "y";
    if (G(/^(\w) are the (\w+), (\w) the (\w+)\./)) { expect([g[1], g[3]]).toEqual(tab!.heads.map((h) => h.toLowerCase())); [a, b] = [g[0], g[2]]; } else if (G(/gives the (\w+) (\w) for (\w) (\w+)\?/)) { expect([g[3], g[0]]).toEqual(tab!.heads.map((h) => h.toLowerCase())); [a, b] = [g[2], g[1]]; }
    return pred((o) => { const f = eqn(o, a, b); return p.every(([x, y]) => near(solveY(f, x), y, 1e-6)); });
  }
  if (c === "2.5.1") {
    if (q.optionPics) return /NOT|does not/.test(s) ? pred((o) => !propP(opl(o))) : pred((o) => propP(opl(o)));
    if (G(/goes through .*\((\d+), ([\d.]+)\)[.?]/)) return pred((o) => { const [[x, y]] = pairs(o); return near(y * +g[0], x * +g[1]); });
    const l = pl!.lns!.map((x) => x.p);
    if (/Why\?|Which reason/.test(s)) { const st = straight(l[0]), z = near(lineAt(l[0], 0), 0) || l[0].some(([x, y]) => !x && !y); expect(st || z).toBe(true); return pred((o) => o === (st && z ? "Yes: straight through (0, 0)" : st ? "No: it misses (0, 0)" : "No: it is not straight")); }
    if (/Which line|which line/.test(s)) { expect(pl!.lns!.map((x) => x.n)).toEqual(["A", "B"]); const [a, b] = l.map(propP); return pred((o) => o === (a && b ? "Both lines" : a ? "Only line A" : b ? "Only line B" : "Neither line")); }
    if (/line move|every y be less/.test(s)) { expect(straight(l[0])).toBe(true); return val(lineAt(l[0], 0)); }
  }
  if (c === "2.5.2") {
    if (tab) { const p = col(tab), st = straight(p), z = lineAt(p, 0); return pred((o) => (o === "Not a straight line" ? !st : st && near(+/^A line from \(0, ([\d.]+)\)$/.exec(o)![1], z))); }
    if (/Which set|Which points/.test(s)) return pred((o) => propP(pairs(o)));
    if (pl) { const p = pl.pts!.map(([x, y]): XY => [x, y]); if (/One point|Which point does not/.test(s)) return pred((o) => propP(pl.pts!.filter((z) => `Point ${z[2]}` !== o).map(([x, y]): XY => [x, y]))); expect(propP(p)).toBe(true); return pred((o) => propP([...p, ...pairs(o)])); }
    if (G(/\((\d+), ([\d.]+)\) and \((\w+), ([\w.]+)\)/)) { const k = +g[1] / +g[0]; return g[2] === "b" ? val(+g[3] / k) : (expect(g[3]).toBe("b"), val(k * +g[2])); }
    if (/ plots /.test(s)) { const p = pairs(s); expect(p.length === 3 && straight(p)).toBe(true); const z = lineAt(p, 0); return pred((o) => { const m = /^(Yes|No), the line meets the y-axis at (\d+)$/.exec(o)!; expect((m[1] === "Yes") === (m[2] === "0")).toBe(true); return near(+m[2], z); }); }
  }
  if (c === "2.5.3") {
    if (q.optionPics) { const m = /(?:k|y) = ([\d.]+)(?:x|\?)/.exec(s)!, k = +m[1]; return pred((o) => { const l = opl(o); return propP(l) && near(l[1][1] / l[1][0], k); }); }
    const L = pl!.lns!, m = /line ([AB])\?/.exec(s), l = m ? L.find((x) => x.n === m[1])!.p : L[0].p; expect(propP(l)).toBe(true); let k = l[1][1] / l[1][0], a = "x", b = "y";
    if (/twice|half|3 times/.test(s)) k *= /twice/.test(s) ? 2 : /half/.test(s) ? 0.5 : 3; else if (G(/that is ([\d.]+) (?:greater|more)/)) k += +g[0];
    if (G(/gives the \w+ (\w) for (\w) /)) [a, b] = [g[1], g[0]]; else if (G(/^(\w) are the \w+, (\w) the/)) [a, b] = [g[0], g[1]];
    if (pl!.xl) expect([pl!.xl, pl!.yl]).toEqual([a, b]);
    return pred((o) => near(constOf(o, a, b), k));
  }
  if (c === "2.5.4") {
    const L = pl!.lns!, k = L.map((x) => { expect(propP(x.p)).toBe(true); return x.p[1][1] / x.p[1][0]; }), hi = k[0] > k[1] ? "A" : "B";
    if (L.length === 2) {
      if (G(/for ([AB])\?$|does line ([AB]) show/)) { expect(g[0] ?? g[1]).toBe(hi); return val(Math.abs(k[0] - k[1])); }
      const d = n[0]; expect(new RegExp(`earlier than [AB] does ${hi} reach|later than ${hi} does`).test(s), s).toBe(true); return val(Math.abs(d / k[0] - d / k[1]));
    }
    if (/mean\?|tell you/.test(s)) { const [[x, y]] = pairs(s); expect(near(y, x * k[0])).toBe(true); return pred((o) => { const v = /^([\d.]+) \w+ in ([\d.]+) (hours?|minutes?)$/.exec(o)!; return +v[1] === y && +v[2] === x; }); }
    if (/unit rate|Which point/.test(s)) return pred((o) => { const [[x, y]] = pairs(o); return x === 1 && near(y, k[0]); });
    if (/ per /.test(s)) return val(k[0]);
    if (G(/(?:for|is it) ([\d.]+) /)) return val(+g[0] / k[0]);
  }
  if (c === "2.5.5") {
    if (/^You draw|^Four/.test(s)) return best((o) => { const v = nums(o); return v[0] / v[1]; }, /least steep/.test(s));
    const f = nums(s.split(/(?<=\w)\. /)[0]), [x, y] = /bags/.test(s) ? f : [f[1], f[0]];
    if (q.optionPics) return pred((o) => { const l = opl(o); return propP(l) && near(l[1][1] / l[1][0], y / x); });
    if (pl) { const l = pl.lns![0].p; expect(straight(l)).toBe(true); const z = lineAt(l, 0), k = (l[1][1] - l[0][1]) / (l[1][0] - l[0][0]); return pred((o) => o === (z > 0 ? "It must start at (0, 0)" : near(k, y / x) ? "Nothing: it is right" : k < y / x ? "It must be steeper" : "It must be less steep")); }
    if (/Which point|Which of these points/.test(s)) return pred((o) => { const [[a, b]] = pairs(o); return near(a * y, b * x); });
    if (/through \(1, y\)|above 1/.test(s)) return val(y / x);
    if (G(/(?:to|up to) (\d+) \w+\. /)) return val((y / x) * +g[0]);
  }
  if (c === "2.6.1") {
    if (/Which equation/.test(s)) return pred((o) => near(constOf(o, "n", "c"), n[1] / n[0]));
    if (G(/d = (\d+)[tm].*?(?:is d = |there )([\d.]+)/)) return val(+g[1] / +g[0]);
    if (/earns/.test(s)) return val(n[2] / (n[0] / n[1]));
    if (/What is k/.test(s)) return val(n[0] / n[1]);
    if (/ dollars, and n /.test(s)) return val((n[2] * n[0]) / n[1]);
    if (/^A tank holds/.test(s)) return val((n[0] - n[3]) / (n[1] / n[2]));
  }
  return null;
}
