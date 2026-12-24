// Grade 8 Topic 3 (Use Functions to Model Relationships): every question's answer worked out again from its words, its numbers
// and its picture (arrow diagrams, tables, curves, lines, graphs of stories), and every mistake checked to be wrong
// (test/math-g8.test.ts). A graph is read from its drawn points, a pair is put into its equation, a line is found from two of
// its points, and what the stories and rules of the last questions mean is written down here once more. Nothing is taken from the generators.
import { expect } from "vitest";
import type { Question } from "../../src/math/course";
import type { CountPic } from "../../src/render/art-count";
import { clean, ev, gcd, near } from "./check01";
import { type Line, line, NUM, on, optLine, type P, pairs, sameLine, through, worked } from "./check02";

const abs = Math.abs, close = (a: number, b: number) => near(a, b) || abs(a - b) < 1e-7;
type Quad = Extract<CountPic, { kind: "quad4" }>; type Plane = Extract<CountPic, { kind: "plane" }>; type Sk = Extract<CountPic, { kind: "sketch" }>;
const uniq = (l: number[], e = 0.3) => [...l].sort((a, b) => a - b).reduce<number[]>((o, v) => (o.length && v - o[o.length - 1] <= e ? o : [...o, v]), []);
/** where a drawn curve meets the vertical line at x (`k` 0) or the horizontal line at y (`k` 1); Infinity if it lies on it */
const meet = (c: P[][], v: number, k: 0 | 1): number[] => uniq(c.flatMap((p) => p.slice(1).flatMap((b, i) => { const a = p[i], [s, t] = [a[k], b[k]], o = 1 - k; if (s === v && t === v) return [a[o], b[o]]; return (s - v) * (t - v) <= 0 ? [a[o] + ((b[o] - a[o]) * (v - s)) / (t - s)] : []; })));
const isFn = (p: P[]) => p.every(([x, y]) => p.every(([a, b]) => a !== x || b === y));
const curveFn = (c: P[][]) => { for (let x = -5.31; x < 5.4; x += 0.1) if (meet(c, x, 0).length > 1) return false; for (let x = -5; x <= 5; x++) if (meet(c, x, 0).length > 1) return false; return true; };
/** an equation with x and y is true for a pair */
const fits = (e: string, x: number, y: number, more: Record<string, number> = {}) => { const s = e.split(" = "); expect(s.length, `an equation: ${e}`).toBe(2); return close(ev(s[0], { x, y, ...more }), ev(s[1], { x, y, ...more })); };
const FUN = ["a person to their date of birth", "a book to its number of pages", "a city to its population today", "a number to its square", "a square to its area", "a car to its license plate", "a day of this year to the sunrise time in Oslo", "a number to 3 times the number", "a movie to its length in minutes", "a letter to mail to its postage"];
const NOF = ["a birthday to a person born that day", "a number of pages to a book that long", "a city to a street in it", "a positive number to a number with this square", "a country to a city in it", "a teacher to a student in the class", "an age to a person of this age", "a price to an item that costs it", "a first name to a person with this name"];
const LINR = /perimeter|the pay$|and the cost$|circumference|steady speed|identical coins/, NONR = /and its area|volume|double|fixed distance|share \$600/;
/** what each story does, in words */
const STORY: [RegExp, string][] = [
  [/^An elevator goes up, waits at a floor, and goes up again/, "up level up"], [/^A bathtub/, "up level down"], [/^A drone takes off/, "up level down"], [/^Hot soup/, "down up"], [/^A phone battery/, "up down up"], [/^Snow/, "up level down"], [/^A candle/, "down level down"], [/^An airplane/, "level down level"],
  [/^Mei rides/, "up level up down"], [/^A tank is filled/, "up level down up"], [/^A room/, "down level up level"], [/^A balloon/, "up level up down"], [/^Tao walks/, "up level down level"], [/^Lea saves/, "up level down up"], [/^An elevator goes down/, "down level down up"],
  [/gets wider toward/, "up:slower"], [/gets narrower toward/, "up:faster"], [/straight sides/, "up:steady"], [/^Hot tea/, "down:slower"], [/^A stone/, "down:faster"], [/^A video/, "up:faster"], [/^A ball is thrown/, "up:slower down:faster"], [/^A train/, "up:faster"], [/^A bus/, "up:slower"], [/^A pool loses/, "down:steady"],
  [/^Ana walks/, "up:slow level down:fast"], [/^Kai bikes/, "up:fast level down:slow"], [/^One hose/, "up:slow up:fast level"], [/^A climber/, "up:slow level down:fast"], [/^A car/, "up:fast up:slow level"], [/^A drone rises fast/, "up:fast level down:slow"], [/^Water runs fast out/, "down:fast down:slow level"], [/^Sam walks/, "up:slow level up:fast"],
];
const inWords = (t: string) => t.toLowerCase().split(", then ").map((p) => { const d = p.startsWith("rises") ? "up" : p.startsWith("falls") ? "down" : "level", h = /more and more slowly/.test(p) ? ":slower" : /faster and faster/.test(p) ? ":faster" : /steadily/.test(p) ? ":steady" : /slowly/.test(p) ? ":slow" : /fast/.test(p) ? ":fast" : ""; expect(/^(rises|falls|stays level)/.test(p), t).toBe(true); return d + h; }).join(" ");
/** a drawn graph has the parts its words say: direction, bend, and slow parts less steep than fast ones */
const drawn = (p: Sk, words: string) => {
  const w = words.split(" "), sl = p.p.slice(1).map(([x, y], i) => (y - p.p[i][1]) / (x - p.p[i][0])); expect(sl.length, words).toBe(w.length); expect(p.b.length).toBe(w.length);
  expect(p.p.every(([, y], i) => y >= 0 && y <= 10 && (!i || p.p[i][0] > p.p[i - 1][0])), words).toBe(true);
  w.forEach((t, i) => { expect(Math.sign(sl[i]), words).toBe(t.startsWith("up") ? 1 : t.startsWith("down") ? -1 : 0); expect(p.b[i], words).toBe(t.endsWith(":faster") ? "f" : t.endsWith(":slower") ? "s" : "l"); });
  const of = (h: string) => w.flatMap((t, i) => (t.endsWith(h) ? [abs(sl[i])] : [])), [slow, fast] = [of(":slow"), of(":fast")]; if (slow.length && fast.length) expect(Math.min(...fast), words).toBeGreaterThan(1.6 * Math.max(...slow));
};

export function checkT3(q0: Question, id: string): boolean | null {
  const q: Question = { ...q0, question: clean(q0.question), answer: clean(q0.answer), right: clean(q0.right), wrong: q0.wrong.map((w) => ({ option: clean(w.option), text: clean(w.text) })) };
  const s = q.question, pic = q.pic as CountPic | undefined, bad = q.wrong.map((w) => w.option), L = id.replace("/us", "").slice(3), rest = q.right.slice(q.answer.length);
  const pics = q0.optionPics ? new Map(Object.entries(q0.optionPics).map(([k, p]) => [clean(k), p as CountPic])) : undefined;
  worked(rest); q.wrong.forEach((w) => worked(w.text));
  if (pics) expect([...pics.keys()].sort(), s).toEqual([q.answer, ...bad].sort());
  let g: string[] = [];
  const G = (r: RegExp) => { const m = r.exec(s); g = m ? m.slice(1).filter((x) => x !== undefined) : []; return !!m; };
  const pred = (f: (o: string) => boolean) => { expect(f(q.answer), `${s} → ${q.answer}`).toBe(true); for (const b of bad) expect(f(b), `${s} → ${b} is also right`).toBe(false); return true; };
  const isNum = (o: string) => new RegExp(`^${NUM}$`).test(o), nums = (t: string) => [...t.matchAll(new RegExp(NUM, "g"))].map((m) => ev(m[0]));
  const val = (x: number) => { expect(Number.isFinite(x), s).toBe(true); return pred((o) => isNum(o) && close(ev(o), x)); };
  const cells = () => { if (pic?.kind !== "rtab") throw new Error(`a table: ${s}`); return pic.rows.map((r) => r.map((c) => clean(String(c)))); };
  const cols = (put?: string): P[] => { const [a, b] = cells(); return a.map((c, i): P => [ev(c === "?" ? put! : c), ev(b[i] === "?" ? put! : b[i])]); };
  const tLine = (c = cols()) => { const l = through(c[0], c[1]); for (const p of c) expect(on(l, p), `${s}: one line`).toBe(true); return l; };
  const isLine = (l: Line) => pred((o) => sameLine(line(o), l));
  const quad = () => { if (pic?.kind !== "quad4") throw new Error(`four quadrants: ${s}`); return pic as Quad; }, plane = () => { if (pic?.kind !== "plane") throw new Error(`a plane: ${s}`); return pic as Plane; };
  const crv = (p: CountPic | undefined): P[][] => { if (p?.kind !== "quad4" || !p.crv?.length) throw new Error(`a curve: ${s}`); return p.crv as P[][]; };
  /** the lines of a graph, in the numbers of its axes */
  const lines = () => { const k = pic?.kind === "quad4" ? (pic.sc ?? 1) : 1; return ((pic as Quad | Plane).lns ?? []).map((l) => { const p = (l.p as P[]).map((c): P => [c[0] * k, c[1] * k]), r = through(p[0], p[1]); expect(p.every((c) => on(r, c)), `${s}: a straight line`).toBe(true); return { ...r, n: l.n, p }; }); };
  /** y of a smooth curve at a whole x: exactly one, on a line of the grid */
  const yAt = (x: number) => { const p = quad(), k = p.sc ?? 1, m = meet(crv(p), x / k, 0); expect(m.length, `${s}: one y for ${x}`).toBe(1); expect(abs(m[0] - Math.round(m[0])), `${s}: y on the grid at ${x}`).toBeLessThan(0.02); return Math.round(m[0]) * k; };
  const lineIn = (t = s): string => { const m = /([a-zA-Z] = (?:[−+\d/ ]|\.(?=\d)|(?<![A-Za-z])[a-z](?![A-Za-z]))+)/.exec(t); expect(m, `a line in ${t}`).not.toBeNull(); return m![1].trim().replace(/[.,]$/, "").trim(); };
  const EQ = "([−+()=./\\d²³ xykn]+ = [−+()./\\d²³ xyk]+)";

  if (L === "3.1.1") {
    if (pics) return pred((o) => { const p = pics.get(o); if (p?.kind !== "arrows") throw new Error(o); return isFn(p.to as P[]); });
    if (pic?.kind === "arrows") { expect(pic.l.every((_, i) => pic.to.some(([a]) => a === i)), `${s}: an arrow from each input`).toBe(true); const fn = isFn(pic.to as P[]); expect(new Set(pic.l).size === pic.l.length && new Set(pic.r).size === pic.r.length).toBe(true); return pred((o) => (fn ? o === "Yes: one output for each input" : o === "No: one input has two outputs")); }
    if (pic) return pred((o) => { const c = cols(o); expect(new Set(c.map((p) => p[0])).size).toBe(c.length - 1); return isFn(c); });
    if (/set of ordered pairs|Only one of these relations/.test(s)) return pred((o) => { const p = pairs(o); expect(p.length).toBe(4); return isFn(p); });
    if (G(/\(k, (−?\d+)\)/)) { const p = pairs(s); expect(isFn(p) && p.length === 4, s).toBe(true); return pred((o) => !isFn([...p, [ev(o), ev(g[0])]])); }
    if (/Switch the two|Turn every pair/.test(s)) { const p = pairs(s).map(([a, b]): P => [b, a]); return pred((o) => { const m = /^No: (−?\d+) then has two outputs$/.exec(o); if (!m) { expect(o).toBe("Yes: one output for each input"); return isFn(p); } return new Set(p.filter(([a]) => a === ev(m[1])).map(([, b]) => b)).size > 1; }); }
    const no = /not a function|more than one/.test(s); return pred((o) => { const t = o.replace(/^From /, ""); expect(FUN.includes(t) || NOF.includes(t), o).toBe(true); return no ? NOF.includes(t) : FUN.includes(t); });
  }
  if (L === "3.2.1") {
    if (pics) { const same = /same y/.test(s), no = /not/.test(s); return pred((o) => { const c = crv(pics.get(o)), f = curveFn(c); if (!same) return no ? !f : f; let t = false; for (let y = -4; y <= 4; y += 0.25) t ||= meet(c, y + 0.01, 1).length > 1; return f && t; }); }
    if (quad().pts.length) { const p = quad().pts; expect(isFn(p.map(([x, y]): P => [x, y])), s).toBe(true); return pred((o) => { const [x] = pairs(o)[0]; return !p.some((c) => c[0] === x); }); }
    const c = crv(pic); if (/^Which x|^At which x/.test(s)) return pred((o) => meet(c, ev(o.replace("x = ", "")), 0).length > 1);
    const f = curveFn(c); return pred((o) => { const m = /^No: x = (−?\d+) has two y-values$/.exec(o); if (m) return meet(c, ev(m[1]), 0).length > 1; expect(/^(Yes: each x has one y|No: y = −?[\d.]+ has two x-values|Yes: it is one unbroken line)$/.test(o), o).toBe(true); return o === "Yes: each x has one y" && f; });
  }
  if (L === "3.2.2") {
    if (!pic) { const xs = nums(/x-values ([^.]+)\. Which|x is ([^.]+)\. What/.exec(s)!.slice(1).find(Boolean)!), e = lineIn(); expect(xs.length).toBe(3); return pred((o) => { const y = nums(o); return y.length === 3 && xs.every((x, i) => fits(e, x, y[i])); }); }
    expect(G(/^(?:This table shows the linear function|Complete the table for) (.+)\. (?:Which|What)/), s).toBe(true); return pred((o) => cols(o).every(([x, y]) => fits(g[0], x, y)));
  }
  if (L === "3.2.3") {
    if (pics) { const l = /y = /.test(s) ? line(lineIn(s.slice(s.indexOf("y = ")).replace(/ (with|Which)/, ". "))) : tLine(); return pred((o) => { const p = pics.get(o) as Quad, t = optLine(o); expect(sameLine(through(p.lns![0].p[0] as P, p.lns![0].p[1] as P), t), o).toBe(true); return sameLine(t, l); }); }
    const l = line(lineIn()); if (pic) { const p = new Map(quad().pts.map(([x, y, n]) => [`Point ${n}`, [x, y] as P])); return pred((o) => !on(l, p.get(o)!)); }
    if (G(/\(k, (−?\d+)\)/)) return val((ev(g[0]) - l.b) / l.m); expect(G(/x = (−?\d+)/)).toBe(true); return pred((o) => { const p = pairs(o)[0]; return p[0] === ev(g[0]) && on(l, p); });
  }
  if (L === "3.2.4") {
    const p = quad(), k = p.sc ?? 1;
    if (G(/(greatest|highest|least|lowest)/)) { const Y = crv(p)[0].map((c) => c[1] * k); return val(/great|high/.test(g[0]) ? Math.max(...Y) : Math.min(...Y)); }
    if (/^How many values|for how many x/.test(s)) return val(meet(crv(p), nums(s)[0], 1).length);
    if (G(/^By how much does y change from x = (−?\d) to x = (−?\d)|^x goes from (−?\d) to (−?\d)/)) return val(yAt(ev(g[1])) - yAt(ev(g[0])));
    if (/new x|next x/.test(s)) return val(yAt(yAt(nums(s)[0]))); if (/sum|add up/.test(s)) { const [a, b] = nums(s); return val(yAt(a) + yAt(b)); }
    if (/^For which x|^Which x/.test(s)) { const m = meet(crv(p), nums(s)[0], 1); expect(m.length, s).toBe(1); return val(Math.round(m[0])); }
    return val(yAt(nums(s)[0]));
  }
  if (L === "3.2.5") {
    if (pic?.kind === "plane") {
      const { tab, lns } = pic, c = lns![0].p as P[], [i, j] = tab!.ask!, row = tab!.rows as P[]; expect(c.every(([x, y]) => x <= pic.x * (pic.sx ?? 1) && y <= pic.y * (pic.sy ?? 1))).toBe(true);
      if (/goes on|outside/.test(s)) { const l = through(c[0], c[1]); for (const p of [...c, ...row.filter((_, t) => t !== i)]) expect(on(l, p), s).toBe(true); return val(l.m * row[i][0] + l.b); }
      row.forEach((r, t) => { if (t !== i) expect(meet([c], r[0], 0), s).toEqual([r[1]]); }); const m = meet([c], row[i][1 - j], j ? 0 : 1); expect(m.length, `${s}: one place`).toBe(1); return val(m[0]);
    }
    if (/column|belong in a table/.test(s)) return pred((o) => { const [x, y] = nums(o); return yAt(x) !== y; });
    const xs = nums(/^x is ([^.]+)\./.exec(s)![1]); return pred((o) => { const y = nums(o); expect(y.length).toBe(xs.length); return xs.every((x, i) => yAt(x) === y[i]); });
  }
  if (L === "3.2.6" || L === "3.2.7") {
    if (G(/^(?:Is|Does) (\([^)]+\)) (?:a solution of|satisfy) (.+)\?$/)) { const [x, y] = pairs(g[0])[0], [a, b] = g[1].split(" = ").map((e) => ev(e, { x, y })); return pred((o) => { const m = new RegExp(`^(?:Yes, both sides are (${NUM})|No, the sides are (${NUM}) and (${NUM}))$`).exec(o); expect(m, o).not.toBeNull(); return m![1] ? close(a, b) && close(ev(m![1]), a) : !close(a, b) && close(ev(m![2]), a) && close(ev(m![3]), b); }); }
    if (/^Which equation has|of one of these equations/.test(s)) { const [x, y] = pairs(s)[0]; return pred((o) => fits(o, x, y)); }
    if (/\bk\b/.test(s.replace(/kx|ky/g, "k "))) {
      const e = new RegExp(EQ).exec(s.replace(/^.*?(?:solution of|satisfies|and \(k[^)]*\) satisfies) /, ""))![1].replace(/, and.*/, "").trim().replace(/[.,]$/, ""), pos = /k is positive/.test(s) ? 1 : /k is negative/.test(s) ? -1 : 0;
      if (/kx|ky/.test(s)) { const [x, y] = pairs(s)[0]; return pred((o) => fits(e, x, y, { k: ev(o) })); }
      const m = /\(k, (−?\d+)\)|\((−?\d+), k\)/.exec(s)!; return pred((o) => isNum(o) && (!pos || Math.sign(ev(o)) === pos) && (m[1] !== undefined ? fits(e, ev(o), ev(m[1])) : fits(e, ev(m[2]), ev(o))));
    }
    const no = /not/.test(s), e = /(?:solution of|satisfies|satisfy|the curve) (.+?)(?:\?|\. Which)/.exec(s)![1]; return pred((o) => { const [x, y] = pairs(o)[0], ok = fits(e, x, y); return no ? !ok : ok; });
  }
  if (L === "3.3.1") {
    if (/ORDER|^Order|^A is the table\. Which order/.test(s)) { const [, b, c] = s.split("\n"), sl: Record<string, number> = { A: tLine().m, B: line(b.replace("B: ", "")).m, C: (([p, r]) => through(p, r).m)(pairs(c)) }, up = /the least/.test(s); return pred((o) => { const v = o.split(", ").map((n) => sl[n]); expect(v.length).toBe(3); return v.every((x, i) => !i || (up ? x > v[i - 1] : x < v[i - 1])); }); }
    if (/[Bb]ike/.test(s)) { const [A] = lines(), p = plane(); expect([p.xl, p.yl]).toEqual(["hours", "dollars"]); expect(G(/\$(\d+) plus \$(\d+) an hour.* (\d+) hours\?/)).toBe(true); const [b, m, x] = g.map(Number), a = A.m * x + A.b, c = b + m * x; return pred((o) => { const r = /^Shop ([AB]), by \$(\d+)$/.exec(o)!; return r[1] === (a < c ? "A" : "B") && Number(r[2]) === abs(a - c); }); }
    if (/For which x|Which x/.test(s)) { const a = tLine(), b = line(lineIn()); return val((b.b - a.b) / (a.m - b.m)); }
    const A = pic?.kind === "rtab" ? tLine() : lines()[0], B = /y = /.test(s) ? line(lineIn()) : (([p, r]) => through(p, r))(pairs(s));
    if (/y-intercept|y-axis/.test(s)) return pred((o) => { const r = /^([AB]), at y = (.+)$/.exec(o)!; expect(r, o).not.toBeNull(); return r[1] === (A.b > B.b ? "A" : "B") && close(ev(r[2]), Math.max(A.b, B.b)); });
    return pred((o) => { if (o === "The slopes are equal") return close(A.m, B.m); const r = /^([AB]), slope (.+)$/.exec(o)!; expect(r, o).not.toBeNull(); return r[1] === (A.m > B.m ? "A" : "B") && close(ev(r[2]), Math.max(A.m, B.m)); });
  }
  if (L === "3.3.2") {
    /** an equation is linear: y (found by trying) changes by the same number for the same steps of x */
    const linear = (e: string) => { const Y = (x: number) => { const [a, b] = e.split(" = "), f = (y: number) => ev(a, { x, y }) - ev(b, { x, y }); return f(0) / (f(0) - f(1)); }, y = [1, 2, 4, 7].map(Y); return close(y[1] - y[0], (y[2] - y[1]) / 2) && close(y[1] - y[0], (y[3] - y[2]) / 3); };
    if (G(/For which k is (.+) a linear|makes (.+) linear/)) return pred((o) => linear(g[0].replace(/(\d)k/g, "$1(k)").replace(/k/g, `(${o})`).replace(/\(\((−?\d+)\)\)/g, "($1)")));
    if (pics) return pred((o) => { const p = pics.get(o)!; if (p.kind === "rtab") { const [x, y] = p.rows.map((r) => r.map((c) => ev(clean(String(c))))); return y.every((v, i) => i < 2 || close((v - y[i - 1]) / (x[i] - x[i - 1]), (y[1] - y[0]) / (x[1] - x[0]))); } const c = crv(p).flat(), l = through(c[0], c[c.length - 1]); return c.every(([x, y]) => abs(l.m * x + l.b - y) < 0.03); });
    if (pic) { const c = cols(), sl = c.slice(1).map(([x, y], i) => (y - c[i][1]) / (x - c[i][0])), is = sl.every((m) => close(m, sl[0])); return pred((o) => (o === "Not linear" ? !is : is && close(ev(o.replace("Linear, slope ", "")), sl[0]))); }
    const no = /not (?:linear|a straight)|one is not/.test(s); if (/relationship|Which one has/.test(s)) return pred((o) => { expect(LINR.test(o) !== NONR.test(o), o).toBe(true); return no ? NONR.test(o) : LINR.test(o); });
    return pred((o) => (no ? !linear(o) : linear(o)));
  }
  if (L === "3.3.3") {
    if (/z = /.test(s)) { const x = nums(s.split(/for x = |belongs to x = /).pop()!)[0], [y, z] = [/y = ([^.,]+?)(?= and|, then)/.exec(s)![1], /z = (.+?)\. W/.exec(s)![1]]; return val(ev(z, { y: ev(y, { x }) })); }
    if (G(/multipl(?:y|ies) (?:the input )?by (\d+),? (?:and )?then (?:you )?(add|subtract) (\d+).*?(?:for|input is) (−?\d+)/)) return val(ev(g[0]) * ev(g[3]) + (g[1] === "add" ? 1 : -1) * ev(g[2]));
    const l = line(/(y = [^.]*?(?:\.\d[^.]*?)?)(?= for x|\. |\, |, | has)/.exec(s)![1]);
    if (G(/goes from (−?\d+) to (−?\d+)/)) return val(l.m * (ev(g[1]) - ev(g[0]))); if (G(/(?:equal to|the value) (−?\d+)[?.]/)) return val((ev(g[0]) - l.b) / l.m); expect(G(/for x = (−?\d+)[?.]$/), s).toBe(true); return val(l.m * ev(g[0]) + l.b);
  }
  if (L === "3.3.4") {
    const p = plane(), un = [p.xl!, p.yl!]; if (/ dollars|liters|gallons|miles|kilometers|inches|centimeters|feet|meters/.test(s)) expect(s, "the unit of the graph").toContain(un[1]);
    if (/Where is the change|When does it change/.test(s)) { const c = p.lns![0].p as P[], v = c.slice(1).map(([x, y], i) => abs(y - c[i][1]) / (x - c[i][0])), t = /fastest|greatest/.test(s) ? Math.max(...v) : Math.min(...v); return pred((o) => { const [a, b] = nums(o), i = c.findIndex((k) => k[0] === a); expect(c[i + 1][0], o).toBe(b); expect(o).toContain(un[0].slice(0, -1)); return close(v[i], t); }); }
    const l = lines(); if (l.length === 2) { const [a, b] = [l.find((x) => x.n === "A")!, l.find((x) => x.n === "B")!].map((x) => abs(x.m)); return pred((o) => { const r = new RegExp(`^([AB]), by (${NUM}) per ${un[0].slice(0, -1)}$`).exec(o)!; expect(r, o).not.toBeNull(); return r[1] === (a > b ? "A" : "B") && close(ev(r[2]), abs(a - b)); }); }
    if (/ 0\?$/.test(s)) return val(-l[0].b / l[0].m); if (G(/after (\d+) /)) return val(l[0].m * Number(g[0]) + l[0].b); expect(s).toMatch(new RegExp(`(per|each) ${un[0].slice(0, -1)}`)); return val(l[0].m);
  }
  if (L === "3.4.1") { const p = pairs(s), l = through(p[0], p[1]); if (G(/\((−?\d+), k\)/)) return val(l.m * ev(g[0]) + l.b); return /What is b|Find b/.test(s) ? val(l.b) : isLine(l); }
  if (L === "3.4.2") { const l = tLine(); if (G(/x = (\d+)\?$/)) return val(l.m * ev(g[0]) + l.b); if (G(/gives ([A-Z]) for each ([a-z])\?|Write ([A-Z]) as a function of ([a-z])/i)) { const h = (pic as Extract<CountPic, { kind: "rtab" }>).heads; expect([h[0].slice(-1), h[1].slice(-1)]).toEqual([g[1], g[0]]); for (const o of [q.answer, ...bad]) expect(o.startsWith(`${g[0]} = `) && o.slice(4).includes(g[1]), o).toBe(true); } return isLine(l); }
  if (L === "3.4.3") {
    const n = nums(s.replace(/\$/g, "")), ask = /How many [a-z]+ is it|What is it/.test(s), names = () => { const m = /\b([A-Zdh]) is the .* and ([a-z]) is the number/.exec(s)!; expect(m, s).not.toBeNull(); for (const o of [q.answer, ...bad]) expect(o.startsWith(`${m[1]} = `) && [...o.slice(4).matchAll(/[a-z]/g)].every((c) => c[0] === m[2]), o).toBe(true); };
    if (/The change is steady/.test(s)) { const l = through([n[0], n[1]], [n[2], n[3]]); if (ask) return val(l.m * n[4] + l.b); names(); return isLine(l); }
    if (G(/every (\d+) (?:minutes|days)/)) { names(); const down = /colder|loses|sells/.test(s) ? -1 : 1; return isLine({ m: (down * n[1]) / n[2], b: n[0] }); }
    if (/the first \d+/.test(s)) { names(); const free = /free/.test(s), f = Number(/first (\d+)/.exec(s)![1]) , fee = free ? 0 : Number(/\$(\d+)/.exec(s)![1]), m = Number(/after that costs \$(\d+)/.exec(s)![1]); return isLine({ m, b: fee - m * f }); }
    if (/with \d+ gigabytes/.test(s)) { names(); const m = Number(/after that costs \$(\d+)/.exec(s)![1]); return isLine({ m, b: n[0] - m * n[1] }); }
    names(); const down = /comes down|to go and covers|every poster takes/.test(s) ? -1 : 1; return isLine({ m: down * n[1], b: n[0] });
  }
  if (L === "3.4.4") {
    const [l] = lines(); if (G(/x = (−?\d+)\?$/)) return val(l.m * ev(g[0]) + l.b);
    if (/every point of the line|not slanted/.test(s)) return pred((o) => l.p.every(([x, y]) => fits(o, x, y)));
    if (/both dots|Put in the dots/.test(s)) return pred((o) => l.p.every(([x, y]) => fits(o, x, y)));
    return isLine(l);
  }
  if (L === "3.4.5") {
    if (/parallel|never meets/.test(s)) { const m = line(lineIn(s.replace(/ and goes/, ". "))).m, [x, y] = pairs(s)[0]; return isLine({ m, b: y - m * x }); }
    if (/\$/.test(s)) { const n = nums(s.replace(/\$/g, "")), [m, x, y] = n, k = /loses/.test(s) ? -m : m; return isLine({ m: k, b: y - k * x }); }
    const m = ev(new RegExp(`slope (?:is )?(${NUM})`).exec(s)![1]), [x, y] = pairs(s)[0]; if (G(/\(k, (−?\d+)\)/)) return val(x + (ev(g[0]) - y) / m); if (G(/\((−?\d+), k\)/)) return val(y + m * (ev(g[0]) - x)); return isLine({ m, b: y - m * x });
  }
  if (L === "3.4.6") {
    if (/ is the cost in dollars/.test(s)) { const l = line(lineIn()), [x, y] = pairs(s)[0]; expect(on(l, [x, y]), s).toBe(true); return pred((o) => { const n = nums(o.replace(/\$/g, "")); return /^\d+ (hours|shirts) cost \$\d+$/.test(o) && n[0] === x && n[1] === y; }); }
    if (!pic) { expect(G(/(?:means|it is) (\d+) [a-z]+(?: after (\d+) |)/), s).toBe(true); const x = Number(/after (\d+)/.exec(s)![1]); return pred((o) => { const p = pairs(o)[0]; return p[0] === x && p[1] === Number(g[0]); }); }
    const p = plane(), l = lines(), t = p.xl!.slice(0, -1), y = p.yl!;
    if (l.length === 2) { const x = (l[1].b - l[0].b) / (l[0].m - l[1].m), v = l[0].m * x + l[0].b; expect(l.every((k) => k.p.some((c) => close(c[0], x))), `${s}: a dot where they meet`).toBe(true); return pred((o) => { const n = nums(o); return /^After .*, both are at /.test(o) && close(n[0], x) && close(n[1], v); }); }
    const [a, b] = p.pts![0]; expect(on(l[0], [a, b]) && p.pts![0][2] === "P", s).toBe(true);
    return pred((o) => { const n = nums(o); if (new RegExp(`^After \\d+ ${t}s?: \\d+ `).test(o)) return a > 0 && b > 0 && n[0] === a && n[1] === b; if (/ at the start$/.test(o) && n.length) return a === 0 && n[0] === b; if (/^(The (pool|tank|bank) is empty|The drone is on the ground|The trip is over) after/.test(o)) return b === 0 && n[0] === a; if (/^0 .* after/.test(o)) return b === 0 && n[1] === a; if (/^It is at \d+/.test(o)) return n[0] === b && n[1] === a; if (/^(More|Less) by/.test(o)) return n[1] === a && n[0] === abs(b - l[0].b); expect(/ each | at the end$| at the start$/.test(o), o).toBe(true); void y; return false; });
  }
  if (L === "3.5.1") {
    const p = pic as Sk; expect(p.kind === "sketch" && !!p.nx && p.p.every(([x, y], i) => Number.isInteger(x) && y >= 0 && y <= 10 && (!i || abs(y - p.p[i - 1][1]) >= 3 || y === p.p[i - 1][1])), s).toBe(true);
    const seg = p.p.slice(1).map(([x, y], i): [number, number, number] => [p.p[i][0], x, Math.sign(y - p.p[i][1])]), dir = /decreas|falls?\b|down/.test(s) ? -1 : /constant|stay/.test(s) ? 0 : 1, mine = seg.filter((k) => k[2] === dir);
    if (G(/from (in|de)creasing to|is it (in|de)creasing/)) { const f = g[0] === "in" ? 1 : -1, at = seg.slice(1).filter((k, i) => seg[i][2] === f && k[2] === -f); expect(at.length, s).toBe(1); return val(at[0][0]); }
    if (/in all/.test(s)) return val(mine.reduce((a, k) => a + k[1] - k[0], 0));
    const want = mine.map((k) => `${k[0]} to ${k[1]}`).join(" and "); expect(mine.length).toBe(/every part|all of them/.test(s) ? 2 : 1); return pred((o) => o.replace(/^From /, "") === want);
  }
  if (L === "3.6.1") {
    if (pics) { const t = STORY.filter(([r]) => r.test(s)); expect(t.length, `a story this test knows: ${s}`).toBe(1); return pred((o) => { const p = pics.get(o) as Sk, w = inWords(o); drawn(p, w); return w === t[0][1]; }); }
    const p = pic as Sk; if (!p.names) return pred((o) => { const w = inWords(o), sl = p.p.slice(1).map(([x, y], i) => (y - p.p[i][1]) / (x - p.p[i][0])); if (w.split(" ").some((t, i) => Math.sign(sl[i]) !== (t.startsWith("up") ? 1 : t.startsWith("down") ? -1 : 0))) return false; const S = w.split(" ").map((t, i): [string, number] => [t, abs(sl[i])]); const slow = S.filter(([t]) => t.endsWith(":slow")).map((k) => k[1]), fast = S.filter(([t]) => t.endsWith(":fast")).map((k) => k[1]); if (/:(slow|fast)/.test(w)) expect(new Set(sl.filter(Boolean).map((v) => Math.round(abs(v) * 10))).size, s).toBeGreaterThan(1); return !(slow.length && fast.length) || Math.min(...fast) > Math.max(...slow); });
    const sl = p.p.slice(1).map(([x, y], i) => (y - p.p[i][1]) / (x - p.p[i][0])), up = sl.filter((v) => v > 0); expect(p.names).toEqual(["A", "B", "C", "D"]); expect(up.length).toBe(2);
    const t = /in one place/.test(s) ? 0 : /the fastest/.test(s) ? Math.max(...up) : /slowly/.test(s) ? Math.min(...up) : Math.min(...sl); return pred((o) => close(sl[p.names!.indexOf(o.slice(-1))], t));
  }
  void gcd; return null;
}
export { curveFn, meet };
