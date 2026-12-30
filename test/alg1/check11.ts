// The check of Algebra 1 Topic 11 (Statistics): every question is worked out again from its list, its words or its picture. Dots and counts become
// lists; quartiles leave the median out of both halves; a histogram and a box plot fit together when each of the five numbers is in the group that
// the counts give; unknown values are put into the list and every option is tried. Every calculation in a correction is true. Nothing is taken from
// the generators.
import { expect } from "vitest";
import type { Question } from "../../src/math/course";
import type { CountPic } from "../../src/render/art-count";
import { clean, val, worked } from "./check06";

type L = number[];
const abs = Math.abs, eq = (a: number, b: number) => abs(a - b) <= 1e-7 * Math.max(1, abs(a), abs(b)), sum = (l: L) => l.reduce((a, b) => a + b, 0), mean = (l: L) => sum(l) / l.length, up = (l: L) => [...l].sort((a, b) => a - b);
const med = (l: L) => { const s = up(l), n = s.length; return n % 2 ? s[(n - 1) / 2] : (s[n / 2] + s[n / 2 - 1]) / 2; }, half = (l: L) => Math.floor(l.length / 2);
const q1 = (l: L) => med(up(l).slice(0, half(l))), q3 = (l: L) => med(up(l).slice(l.length - half(l))), iqr = (l: L) => q3(l) - q1(l), range = (l: L) => Math.max(...l) - Math.min(...l);
/** the quartiles of the other custom, with the median in both halves */
const alt = (l: L): [number, number] => { const s = up(l), k = Math.ceil(l.length / 2); return [med(s.slice(0, k)), med(s.slice(l.length - k))]; };
const mad = (l: L) => mean(l.map((x) => abs(x - mean(l)))), variance = (l: L) => mean(l.map((x) => x * x)) - mean(l) ** 2, sd = (l: L) => Math.sqrt(Math.max(0, variance(l)));
const modes = (l: L) => { const c = new Map<number, number>(); for (const x of l) c.set(x, (c.get(x) ?? 0) + 1); const m = Math.max(...c.values()); return [...c].filter((e) => e[1] === m).map((e) => e[0]); };
const nums = (t: string): L => [...t.matchAll(/−?\d+(?:\.\d+)?/g)].map((m) => val(m[0]));
const TIMES: Record<string, number> = { once: 1, twice: 2, "three times": 3, "four times": 4, "five times": 5, "six times": 6, "seven times": 7 };
const MEAS: Record<string, (l: L) => number> = { mean, median: med, range, "interquartile range": iqr, "third quartile": q3, "first quartile": q1, "mean absolute deviation": mad, "standard deviation": sd };
/** which way the long tail goes: 0 none, −1 left, 1 right; 2: two peaks */
const barShape = (v: L) => { const n = v.length, m = v.indexOf(Math.max(...v)); if (v.every((x, i) => x === v[n - 1 - i]) && v[0] < v[1]) return 0; const inner = Math.min(...v.slice(1, -1)); if (v[0] > 2 * inner && v[n - 1] > 2 * inner) return 2; if (m <= 1 && v[n - 1] <= 2 && v[n - 2] <= 2) return 1; if (m >= n - 2 && v[0] <= 2 && v[1] <= 2) return -1; throw new Error(`no clear shape: ${v}`); };
const boxShape = ([a, b, c, d, e]: L) => { const [w, x, y, z] = [b - a, c - b, d - c, e - d]; if (w === z && x === y) return 0; if (z >= 2 * w && y >= 2 * x) return 1; if (w >= 2 * z && x >= 2 * y) return -1; throw new Error(`no clear shape: ${[a, b, c, d, e]}`); };
const TAIL: [RegExp, number][] = [[/very rich|huge villas|a few very long/, 1], [/a few people failed|few young helpers|a few break early/, -1], [/same age|same size class|as often up as down/, 0]];
const ROWS: [RegExp, number][] = [[/office workers|\bcity cars|business guests|short videos|app orders/, 0], [/remote workers|country cars|vacation guests|long videos|phone orders/, 1]];
const COLS: [RegExp, number][] = [[/coffee|electric|early|liked|by card|card orders/, 0], [/\btea\b|gas|late|not liked|in cash|cash orders/, 1]];
const pickR = (t: string, l: [RegExp, number][]) => { const f = l.filter(([re]) => re.test(t)).map((x) => x[1]); expect(f.length, `one place in the table: ${t}`).toBe(1); return f[0]; };

export function checkT11(q0: Question, id: string): boolean | null {
  const S = id.replace("alg1-", "").replace("/us", ""), s = clean(q0.question), A = clean(q0.answer), O = [q0.answer, ...q0.wrong.map((w) => w.option)].map(clean), pic = q0.pic as CountPic | undefined;
  for (const t of [q0.right, ...q0.wrong.map((w) => w.text)].map(clean)) {
    for (const m of t.matchAll(/(\d+) ÷ (\d+) = (\d+)%/g)) expect(eq((100 * Number(m[1])) / Number(m[2]), Number(m[3])), `${m[0]} in ${t}`).toBe(true);
    worked(t.replace(/\d+ ÷ \d+ = \d+%/g, " ; ").replace(/%/g, "").replace(/\d*\(?x [+−] \d+\)?|\d+x/g, " ; ")); expect(/ 0x|\b1x|--|− −|\+ −|× −|NaN|undefined|Infinity|\d\.\d{4}|\b1 times|\b(?:a|A) (?:8|11|18)\b/.test(t.replace(/− \(−/g, "")), t).toBe(false);
  }
  for (const t of [s, ...O]) expect(/ 0x|\b1x|− −|\+ −|NaN|undefined|\d\.\d{3}|(?<!and )\b1 (?:values|games|nights|days|tests|times)\b/.test(t), t).toBe(false);
  if (pic) expect(s.length <= 62, `short: ${s}`).toBe(true);
  const pred = (f: (o: string) => boolean) => { expect(f(A), `the answer ${A} of: ${s}`).toBe(true); for (const o of O.slice(1)) expect(f(o), `the wrong option ${o} is right, too: ${s}`).toBe(false); return true; };
  const num = (v: number) => { expect(Number.isFinite(v), s).toBe(true); return pred((o) => { expect(/^−?\d+(\.\d+)?%?$/.test(o), o).toBe(true); return eq(val(o.replace("%", "")), v); }); };
  const pct = (v: number) => { expect(O.every((o) => /^\d+%$/.test(o)), O.join()).toBe(true); return num(v); };
  const get = (re: RegExp, t = s) => { const m = re.exec(t); expect(m, `${re} in ${t}`).not.toBeNull(); return m!; };
  /** the quartiles need no custom, or the other one is no option */
  const quart = (l: L, f: (l: L) => number, g: (a: [number, number]) => number) => { const v = f(l), w = g(alt(l)); if (!eq(v, w)) expect(O.every((o) => !eq(val(o), w)), `the other custom's ${w}: ${s}`).toBe(true); return num(v); };
  /** the list after the colon */
  const data = () => { const m = get(/: ((?:−?\d+(?:\.\d+)?, )+−?\d+(?:\.\d+)?)\. /); return nums(m[1]); };
  const dots = (p = pic) => { if (p?.kind !== "dplot") throw new Error(`a dot plot: ${s}`); return p.xs.flatMap((k, i) => Array<number>(k).fill(p.from + i)); };
  const bars = (p = pic) => { if (p?.kind !== "hist") throw new Error(`a histogram: ${s}`); expect(p.vals.every((v) => v >= 0 && Number.isInteger(v)) && Math.max(...p.vals) / p.by <= 6, `${s}: bars`).toBe(true); return p; };
  const box = () => { if (pic?.kind !== "bplot") throw new Error(`a box plot: ${s}`); for (const b of pic.boxes) expect(b.every((x, i) => (!i || x > b[i - 1]) && x >= pic.from && x <= pic.from + 20 * pic.st), s).toBe(true); return pic.boxes; };
  const pics = (ok: (p: CountPic) => boolean) => pred((o) => ok(q0.optionPics![Object.keys(q0.optionPics!).find((k) => clean(k) === o)!] as CountPic));
  /** the group (from 0) of the value in the place p (from 1) */
  const at = (v: L, p: number) => { let k = 0, c = v[0]; while (c < p) c += v[++k]; return k; };
  /** the groups of least, quartiles, median and greatest value; the counts must decide them */
  const groups = (v: L) => { const n = sum(v), h = Math.floor(n / 2), m = (k: number, o: number) => { const a = at(v, o + Math.floor((k + 1) / 2)), b = at(v, o + Math.ceil((k + 1) / 2)); return a === b ? a : NaN; }; return [at(v, 1), m(h, 0), m(n, 0), m(h, n - h), at(v, n)]; };
  const lin = () => { const m = get(/multiplied by (\d+), and then (\d+) is (added|subtracted)/); return (x: number) => x * Number(m[1]) + Number(m[2]) * (m[3] === "added" ? 1 : -1); };
  const factor = () => Number(get(/multiplied by (\d+)/)[1]);

  if (S === "11.1.1") {
    if (/interquartile range|far apart are the quartiles/.test(s)) return quart(dots(), iqr, ([a, b]) => b - a);
    if (/quartile\?$/.test(s)) { const p = bars(), g = groups(p.vals)[/first/.test(s) ? 1 : 3]; expect(Number.isNaN(g), s).toBe(false); return pred((o) => o === `${p.from + g * p.w}–${p.from + (g + 1) * p.w - 1}`); }
    if (q0.optionPics) { const m = get(/groups (.+) hold (.+) values?/), from = nums(m[1].replace(/–/g, " "))[0], g = groups(nums(m[2])); expect(g.every((x) => !Number.isNaN(x))).toBe(true); return pics((p) => p.kind === "bplot" && p.boxes[0].every((x, i) => Math.floor((x - from) / 10) === g[i])); }
    if (/mean .*(greater|less)/.test(s)) { const l = dots(), d = mean(l) - med(l); expect(d > 0).toBe(/greater/.test(s)); return num(abs(d)); }
    if (/middles/.test(s)) { const p = bars(), m = nums(get(/middles ([\d, and]+)/)[1]); expect(m).toEqual(p.vals.map((_, i) => p.from + i * p.w + p.w / 2)); return num(sum(m.map((x, i) => x * p.vals[i])) / sum(p.vals)); }
    const [a, b] = box(), n = [Number(get(/A(?: has|:) (\d+)/)[1]), Number(get(/B(?: has|:) (\d+)/)[1])], m = get(/(over|under) (\d+)\?/), x = Number(m[2]); return num(sum([a, b].map((q, i) => { const k = q.indexOf(x); expect([1, 2, 3]).toContain(k); return (n[i] * (m[1] === "under" ? k : 4 - k)) / 4; })));
  }
  if (S === "11.1.2") {
    if (/shows percents/.test(s)) { const l = data(), m = get(/bar (\d+)–(\d+)/); return pct((100 * l.filter((x) => x >= Number(m[1]) && x <= Number(m[2])).length) / l.length); }
    const go = /The data go from (\d+) to (\d+)/.exec(s);
    if (go) { const hi = Number(go[2]), lo = Number(go[1]), count = (st: number, w: number) => { expect(lo >= st && lo < st + w || /exactly/.test(s), s).toBe(true); let k = 1; while (st + k * w <= hi) k++; return k; }; const w = /are (\d+) wide, and the first one is (\d+)–(\d+)/.exec(s); if (w) { expect(Number(w[3]) - Number(w[2]) + 1).toBe(Number(w[1])); return num(count(Number(w[2]), Number(w[1]))); } const st = Number(get(/starts at (\d+)/)[1]), k = Number(get(/exactly (\d+) groups/)[1]); return pred((o) => count(st, val(o)) === k); }
    if (/under/.test(s)) { const p = [...s.matchAll(/(\d+) under (\d+)/g)].map((m) => [Number(m[1]), Number(m[2])]); expect(p.length).toBe(4); return pics((h) => { const b = bars(h); return b.from === 0 && b.vals.length === 4 && p.every(([c, x], i) => x === (i + 1) * b.w && sum(b.vals.slice(0, i + 1)) === c); }); }
    if (/10 wide/.test(s)) { const v = nums(get(/hold (.+) values?/)[1]); expect(v.length).toBe(8); return pics((h) => { const b = bars(h); return b.w === 10 && b.vals.length === 4 && b.vals.every((x, i) => x === v[2 * i] + v[2 * i + 1]); }); }
    if (/hidden bar/.test(s)) { const p = bars(), o = sum(p.vals.filter((_, i) => i !== p.ask)), c = Number(get(/(\d+)%/)[1]); expect(p.ask).toBeDefined(); num(p.vals[p.ask!]); return pred((x) => eq((100 * val(x)) / (o + val(x)), c)); }
  }
  if (S === "11.1.3") {
    if (/right (?:side )?of the median/.test(s)) { const l = data(); return num(l.filter((x) => x > med(l)).length); }
    if (/highest stack|mode/.test(s)) { const m = modes(dots()), a = Number(get(/[Aa]dd (\d+)/)[1]); expect(m.length).toBe(1); return num(m[0] * (/^Double/.test(s) ? 2 : /^Triple/.test(s) ? 3 : 1) + a); }
    if (/missing/.test(s)) { const l = up(data()).join(); return pred((o) => up([...dots(), ...nums(o)]).join() === l); }
    if (q0.optionPics) { const m = Number(get(/median (?:of|is) (\d+)/)[1]), R = Number(get(/range (?:of|is) (\d+)/)[1]); return pics((p) => med(dots(p)) === m && range(dots(p)) === R); }
    const m = Number(get(/mean (?:is |of all dots is )?(\d+)/)[1]); if (/dot/.test(s) && /[Oo]ne (?:more )?dot/.test(s)) return pred((o) => eq(mean([...dots(), val(o)]), m));
    const z = Number(get(/above (\d+)\?/)[1]); if (pic?.kind !== "dplot") return null; expect(pic.miss).toBe(z); num(pic.xs[z - pic.from]); const l = dots().filter((x) => x !== z); return pred((o) => eq(mean([...l, ...Array<number>(val(o)).fill(z)]), m));
  }
  if (S === "11.1.4") {
    /** the value farthest from the median, far from all others */
    const far = (l: L) => { const m = med(l), o = up(l).sort((a, b) => abs(b - m) - abs(a - m))[0], c = l.filter((x) => x !== o); expect(c.length).toBe(l.length - 1); expect(Math.min(...c.map((x) => abs(x - o))) > 1.5 * range(c), `${o} is far away: ${s}`).toBe(true); return c; };
    if (/range\b.*(shrink|smaller)|range shrink|smaller is the range/.test(s)) { const l = data(), c = far(l); return num(range(l) - range(c)); }
    if (/^The first quartile/.test(s)) { const [a, b, k] = nums(s.replace(/^The first/, "")); expect(k).toBe(1.5); return num(/[Aa]bove|over/.test(s.slice(s.indexOf("box."))) ? b + k * (b - a) : a - k * (b - a)); }
    if (/the outlier \d+, is taken/.test(s)) { const [n, m, o] = nums(s.slice(s.indexOf(": "))); return pred((x) => eq((n - 1) * val(x) + o, n * m)); }
    if (/What happens|What changes/.test(s)) { const l = data(), c = far(l), T = (d: number) => (d > 0 ? "rises" : "falls"), a = mean(c) - mean(l), b = med(c) - med(l); expect(T(a)).toBe(T(b)); return pred((o) => { const m = get(/^The mean (rises|falls) by ([\d.]+), the median by ([\d.]+)$/, o); return m[1] === T(a) && eq(val(m[2]), abs(a)) && eq(val(m[3]), abs(b)); }); }
    if (/^In order/.test(s)) { const l = data(), f = (a: number, b: number) => l.filter((x) => x < a - 1.5 * (b - a) || x > b + 1.5 * (b - a)); expect(l).toEqual(up(l)); const o1 = f(q1(l), q3(l)); expect(f(...alt(l))).toEqual(o1); return pred((o) => (o === "No value" ? !o1.length : nums(o).join() === o1.join())); }
    const n = Number(get(/list of (\d+) values/)[1]), a = Number(get(/values has a mean of (\d+)/)[1]), b = Number(get(/Without [^,]+, the mean is (\d+)/)[1]); return pred((o) => eq((b * (n - 1) + val(o)) / n, a));
  }
  if (S === "11.2.1") {
    const D = "Mean and standard deviation", Q = "Median and interquartile range";
    if (pic) return pred((o) => o === (barShape(bars().vals) ? Q : D));
    if (/was typed as/.test(s)) { const l = [3, 5, 8, 9, 12, 14, 20], w = [...l.slice(0, -1), 200], ch = (o: string) => o.toLowerCase().split(" and ").map((k) => { expect(MEAS[k], k).toBeDefined(); return !eq(MEAS[k](l), MEAS[k](w)); }); const [a, b] = nums(s); expect(b).toBe(10 * a); const right = /still right|not change/.test(s); return pred((o) => ch(o).every((x) => x !== right)); }
    if (/for two groups/.test(s)) return pred((o) => o === (/outliers\.|a long tail\./.test(s) && /without/.test(s) ? `${D} of both` : `${Q} of both`));
    if (/the mean is \d+, and the median is \d+/.test(s)) { const [a, m] = nums(s.slice(s.indexOf(": "))); return pred((o) => o === (a === m ? "Symmetric, so use the mean" : a < m ? "Skewed left, so use the median" : "Skewed right, so use the median")); }
    const l = data(); if (/measure of center|center do they/.test(s)) { const m = modes(l); expect(m.length).toBe(1); const v: [string, number][] = [["mean", mean(l)], ["median", med(l)], ["mode", m[0]]], top = /greatest\?|as great/.test(s), b = [...v].sort((x, y) => (top ? y[1] - x[1] : x[1] - y[1])); expect(b[0][1]).not.toBe(b[1][1]); expect(O.every((o) => [...v, ["range", range(l)] as [string, number]].some(([n, x]) => o.startsWith(`The ${n}, `) && eq(nums(o)[0], x)))).toBe(true); return pred((o) => o.startsWith(`The ${b[0][0]}, `)); }
    const e = 1.5 * iqr(l), out = l.filter((x) => x < q1(l) - e || x > q3(l) + e); if (out.length) { return quart(l, iqr, ([a, b]) => b - a); } expect(abs(mean(l) - med(l)) <= 1, s).toBe(true); return num(sd(l));
  }
  if (S === "11.2.2") {
    if (/^The values are x/.test(s)) { const k = [...get(/^The values are (.+?)\. /)[1].matchAll(/x(?: ([+−]) (\d+))?/g)].map((m) => (m[1] ? Number(m[2]) * (m[1] === "+" ? 1 : -1) : 0)), f = MEAS[/median/.test(s) ? "median" : "mean"]; expect(k.length > 2).toBe(true); return pred((o) => [2, 7.5, -4].every((x) => eq(val(o, { x }), f(k.map((y) => x + y))))); }
    if (/^A list has/.test(s)) { const m = get(/a (mean|median) of (\d+) and a range of (\d+)/), w = get(/(?:new|Which) (mean|median|range)/)[1], g = lin(); expect(w === "range" || w === m[1], s).toBe(true); return num(w === "range" ? Number(m[3]) * factor() : g(Number(m[2]))); }
    const mx = /^The mean of (.+) is (\d+)\. What is x/.exec(s) ?? /^The values (.+) have a mean of (\d+)\. What is x/.exec(s); if (mx) { const T = mx[1].replace(", and ", ", ").split(", "); return pred((o) => eq(mean(T.map((t) => val(t, { x: val(o) }))), Number(mx[2]))); }
    if (/^In order/.test(s)) { const T = get(/: (.+?)\. The mean/)[1].split(", "), m = get(/mean is (\d+) (greater|less) than/), d = Number(m[1]) * (m[2] === "greater" ? 1 : -1); num(val(A)); return pred((o) => { const l = T.map((t) => (t === "x" ? val(o) : val(t))); return eq(mean(l) - med(l), d) && l.join() === up(l).join(); }); }
    if (/^After/.test(s)) { const [n, a, c, b] = nums(s); expect(/bring|each/.test(s)).toBe(true); return pred((o) => eq((n * a + val(o) * c) / (n + val(o)), b)); }
    return num(MEAS[get(/(?:the) (mean|median|range)[?.]$/)[1]](data()));
  }
  if (S === "11.2.3") {
    if (pic) { if (pic.kind !== "rtab") return null; const [x, f] = pic.rows.map((w) => w.map((c) => val(clean(String(c))))); return quart(x.flatMap((v, i) => Array<number>(f[i]).fill(v)), iqr, ([a, b]) => b - a); }
    if (/^The quartiles/.test(s)) { const [a, b] = nums(s), g = lin(), w = get(/(?:new|Which) (interquartile range|first quartile|third quartile)/)[1]; return num(w[0] === "i" ? g(b) - g(a) : g(w[0] === "f" ? a : b)); }
    if (/x/.test(s.split(". ")[0])) { const T = get(/: (.+?)\. The/)[1].split(", "), v = Number(get(/range is (\d+)/)[1]); expect(T.length).toBe(8); return pred((o) => { const l = T.map((t) => (t === "x" ? val(o) : val(t))); return l.join() === up(l).join() && eq(iqr(l), v); }); }
    if (/Then the values/.test(s)) { const m = get(/Then the values (\d+) and (\d+)/); return quart([...data(), Number(m[1]), Number(m[2])], iqr, ([a, b]) => b - a); }
    const l = data(); return /third/.test(s) ? quart(l, q3, (a) => a[1]) : /first/.test(s) ? quart(l, q1, (a) => a[0]) : quart(l, iqr, ([a, b]) => b - a);
  }
  if (S === "11.2.4") {
    if (pic) { const l = dots(), [m, d] = nums(s); expect(eq(m, mean(l)) && eq(d, mad(l)), s).toBe(true); expect(l.every((x) => !eq(abs(x - m), d)), s).toBe(true); return num(l.filter((x) => (/within|closer/.test(s) ? abs(x - m) < d : abs(x - m) > d)).length); }
    if (/^A list has/.test(s)) return num(Number(get(/deviation of (\d+(?:\.\d+)?)/)[1]) * factor());
    if (/The differences of|Subtract the mean/.test(s)) { const n = Number(get(/(\d+) values/)[1]), d = nums(get(/(?:mean are|results are) (.+), and x/)[1]); expect(d.length).toBe(n - 1); return num(mean([...d, -sum(d)].map(abs))); }
    const mx = /^The mean of (.+) is (\d+)\./.exec(s); if (mx) { const T = mx[1].replace(/,? and /, ", ").split(", "), k = T.filter((t) => t !== "x").map((t) => val(t)); expect(k.length).toBe(T.length - 1); return num(mad([...k, Number(mx[2]) * T.length - sum(k)])); }
    if (/once|twice|times/.test(s.split(". ")[0].split(": ")[1])) { const l = [...s.matchAll(/(once|twice|\w+ times) (\d+)/g)].flatMap((m) => Array<number>(TIMES[m[1]]).fill(Number(m[2]))); expect(mean(l)).toBe(Number(get(/The mean is (\d+)/)[1])); return num(mad(l)); }
    return num(mad(data()));
  }
  if (S === "11.3.1") {
    if (q0.optionPics) { const [a, e, b, d, c] = nums(s), B = [a, b, c, d, e]; expect(B).toEqual(up(B)); return pics((h) => { const p = bars(h), g = groups(p.vals); expect(g.every((x) => !Number.isNaN(x)), s).toBe(true); return B.every((x, i) => Math.floor((x - p.from) / p.w) === g[i]); }); }
    if (pic?.kind === "hist") return pred((o) => o === ["Skewed left", "Symmetric", "Skewed right", "Two peaks"][barShape(bars().vals) + 1]);
    if (/two box plots|A and B/.test(s)) { const n = ["skewed left", "symmetric", "skewed right"], [a, b] = box().map((x) => n[boxShape(x) + 1]); return pred((o) => o === `A is ${a}, B is ${b}`); }
    if (pic) { const k = boxShape(box()[0]); return pred((o) => o === ["The mean is less than the median", "Mean and median are about equal", "The mean is greater than the median"][k + 1]); }
    if (/^Which data/.test(s)) { const k = /symmetric|both sides/.test(s) ? 0 : /left/.test(s) ? -1 : 1; return pred((o) => { const f = TAIL.filter(([re]) => re.test(o)); expect(f.length, o).toBe(1); return f[0][1] === k; }); }
    const m = Number(get(/mean of (\d+)/)[1]), t = get(/(\d+)% are (greater|less) than (\d+)|(\d+)% of the values are (greater|less) than (\d+)/).slice(1).filter(Boolean), p = Number(t[0]), a = Number(t[2]), d = abs(a - m); expect(a > m).toBe(t[1] === "greater"); expect(p < 50).toBe(true);
    /** the part below x, known at the mean and at the same distance on both sides */
    const F = (x: number) => { const v = { [m - d]: p, [m]: 50, [m + d]: 100 - p }[x]; expect(v, `${x} in ${s}`).toBeDefined(); return v!; }, w = /What percent lie between (\d+) and (\d+)/.exec(s); if (w) return pct(F(Number(w[2])) - F(Number(w[1]))); const g = get(/What percent are (greater|less) than (\d+)/); return pct(g[1] === "less" ? F(Number(g[2])) : 100 - F(Number(g[2])));
  }
  if (S === "11.4.1") {
    if (pic) return num(sd(dots()));
    if (/Which list|In which list/.test(s)) { const v = O.map((o) => sd(nums(o))), k = /greatest/.test(s) ? 1 : -1; expect(v.slice(1).every((x) => (k > 0 ? v[0] >= 1.4 * x : 1.4 * v[0] <= x)), s).toBe(true); return true; }
    if (/whole population/.test(s)) { const n = Number(get(/(\d+) values/)[1]), S2 = nums(get(/(?:add up to|have the sum) (\d+)\./)[1])[0]; return num(Math.sqrt(S2 / n)); }
    if (/how many standard deviations|How many standard/i.test(s)) { const m = Number(get(/mean is (\d+)/)[1]), d = Number(get(/deviation is (\d+)/)[1]), x = Number((/The value (\d+)/.exec(s) ?? get(/deviations is (\d+) away/))[1]); return num(abs(x - m) / d); }
    if (/multiplied by/.test(s)) return num(Number(get(/deviation is (\d+)/)[1]) * factor());
    if (/more values/.test(s)) { const n = Number(get(/population of (\d+)/)[1]), m = Number(get(/mean of (\d+)/)[1]), d = Number(get(/deviation of (\d+)/)[1]), k = Number(get(/(\d+) more/)[1]); expect(Number(get(/(?:each of them is|exactly) (\d+)/)[1])).toBe(m); return num(Math.sqrt((n * d * d) / (n + k))); }
    const l = data(), v = sd(l); if (/nearest tenth/.test(s)) { expect(abs(v * 10 - Math.floor(v * 10) - 0.5) > 0.05, s).toBe(true); return num(Math.round(v * 10) / 10); } return num(v);
  }
  if (S === "11.5.1") {
    const cell = (t: string) => (t === "?" ? NaN : val(clean(t).replace("%", ""))), T = () => { if (pic?.kind !== "tway") throw new Error(`a table: ${s}`); const v = pic.v.map((r) => r.map((c) => cell(String(c)))); if (pic.cols[2] === "Total") { expect(v.every((r) => r[2] === r[0] + r[1]) && [0, 1, 2].every((j) => v[2][j] === v[0][j] + v[1][j]), s).toBe(true); } return { v, R: pic.rows, C: pic.cols }; };
    if (/joint|marginal/.test(s)) { const { v, R, C } = T(), t = (/frequency of (.+)\.$/.exec(s) ?? get(/^(.+): what/))[1].split(" and "), i = R.indexOf(t[0]), j = C.indexOf(t[t.length - 1]); if (/joint/.test(s)) { expect(i >= 0 && j >= 0 && t.length === 2, s).toBe(true); return pct((100 * v[i][j]) / v[2][2]); } expect(t.length === 1 && i >= 0 !== j >= 0, s).toBe(true); return pct((100 * (i >= 0 ? v[i][2] : v[2][j])) / v[2][2]); }
    if (/Wh?ich (?:kind of )?relative frequency/.test(s)) { const { v } = T(), [a, b, p] = nums(s); expect(eq((100 * a) / b, p)).toBe(true); const w: string[] = [], N = v[2][2]; for (const i of [0, 1]) for (const j of [0, 1]) { if (v[i][j] === a && b === N) w.push("Joint"); if (v[i][j] === a && b === v[i][2]) w.push("Conditional, in a row"); if (v[i][j] === a && b === v[2][j]) w.push("Conditional, in a column"); } for (const k of [0, 1]) for (const x of [v[k][2], v[2][k]]) if (x === a && b === N) w.push("Marginal"); expect(w.length, s).toBe(1); return pred((o) => o === w[0]); }
    if (/two-way table\. How many/.test(s)) { const [N, p, a, b] = nums(s), n0 = (N * p) / 100, n1 = N - n0, x = (n0 * a) / 100, y = (n1 * b) / 100; expect([n0, x, y].every(Number.isInteger), s).toBe(true); const Q = get(/How many (.+)\?$/)[1], no = /tea|on gas|late|are not liked|in cash/.test(Q); const one = ROWS.filter(([re]) => re.test(Q)), c: L[] = [[x, n0 - x], [y, n1 - y]]; return num(one.length ? c[one[0][1]][no ? 1 : 0] : c[0][no ? 1 : 0] + c[1][no ? 1 : 0]); }
    if (q0.optionPics) { const [p, m, q, n] = nums(s); return pics((t) => { if (t.kind !== "tway") return false; const v = t.v.map((r) => r.map((c) => cell(String(c)))); return eq(v[0][0], (p * m) / 100) && eq(sum(v[0]), m) && eq(v[1][0], (q * n) / 100) && eq(sum(v[1]), n); }); }
    if (/association/.test(s)) { const { v } = T(); return pred((o) => { const w = v.map((r) => r.map((x) => (Number.isNaN(x) ? val(o) : x))); return eq(w[0][0] * w[1][1], w[0][1] * w[1][0]); }); }
    if (/what percent/i.test(s)) { const { v } = T(), m = /What percent of the (.+)\?$/.exec(s), t = m ? m[1] : `${get(/^Of the (.+), what percent (.+)\?$/)[1]} ${get(/^Of the (.+), what percent (.+)\?$/)[2]}`, i = pickR(t, ROWS), j = /not liked/.test(t) ? 1 : pickR(t, COLS), col = !ROWS.some(([re]) => re.test(t) && t.search(re) === 0); expect(v[2][2]).toBe(100); return pct((100 * v[i][j]) / (col ? v[2][j] : v[i][2])); }
  }
  return null;
}
