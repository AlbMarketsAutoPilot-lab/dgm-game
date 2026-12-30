// Grade 8 Topic 4 (Investigate Bivariate Data): every question's answer worked out again from its words, its numbers and its
// picture (scatter plots, lines of best fit, two-way tables), and every mistake checked to be wrong (test/math-g8.test.ts). The
// kind of an association is measured from the drawn dots, an outlier by its distance from the line of the other dots, a table is
// read cell by cell. What the stories and sentences mean is written down here once more. Nothing is taken from the generators.
import { expect } from "vitest";
import type { Question } from "../../src/math/course";
import type { CountPic } from "../../src/render/art-count";
import { clean } from "./check01";
import { type Line, line, on, type P, pairs, sameLine, through, worked } from "./check02";

const abs = Math.abs, close = (a: number, b: number) => abs(a - b) < 1e-7, mean = (l: number[]) => l.reduce((a, b) => a + b, 0) / l.length;
type Sc = Extract<CountPic, { kind: "scat" }>; type Tw = Extract<CountPic, { kind: "tway" }>; type Plane = Extract<CountPic, { kind: "plane" }>;
/** the line of least squares, and the correlation */
const fit = (p: P[]) => { const a = mean(p.map((q) => q[0])), b = mean(p.map((q) => q[1])); let xx = 0, xy = 0, yy = 0; for (const [x, y] of p) { xx += (x - a) ** 2; xy += (x - a) * (y - b); yy += (y - b) ** 2; } return { m: xy / xx, b: b - (a * xy) / xx, r: xy / Math.sqrt(xx * yy) }; };
/** the share of the spread that y = c + dx + ex² explains: three equations, solved by elimination */
const curve = (p: P[]) => {
  const a = mean(p.map((q) => q[0])), M = [0, 1, 2].map((i) => [...[0, 1, 2].map((j) => p.reduce((s, [x]) => s + (x - a) ** (i + j), 0)), p.reduce((s, [x, y]) => s + y * (x - a) ** i, 0)]);
  for (let i = 0; i < 3; i++) for (let k = 0; k < 3; k++) if (k !== i) { const f = M[k][i] / M[i][i]; for (let j = 0; j < 4; j++) M[k][j] -= f * M[i][j]; }
  const c = M.map((r, i) => r[3] / r[i]), b = mean(p.map((q) => q[1])); return { e: c[2], R: 1 - p.reduce((s, [x, y]) => s + (y - c[0] - c[1] * (x - a) - c[2] * (x - a) ** 2) ** 2, 0) / p.reduce((s, [, y]) => s + (y - b) ** 2, 0) };
};
/** dots counted in spaces of the axes */
const sp = (s: Sc): P[] => s.pts.map(([x, y]): P => [(x - (s.x0 ?? 0)) / s.sx, (y - (s.y0 ?? 0)) / s.sy]);
type K = "up" | "down" | "none" | "hill" | "cup" | "drop" | "wup" | "wdown";
const kind = (p: P[]): K => {
  const { r } = fit(p), { e, R } = curve(p); if (abs(r) > 0.92 && R - r * r < 0.08) return r > 0 ? "up" : "down"; if (R > 0.85 && abs(r) < 0.45) return e < 0 ? "hill" : "cup";
  if (abs(r) < 0.2 && R < 0.25) return "none"; if (abs(r) > 0.45 && abs(r) < 0.8 && R - r * r < 0.12) return r > 0 ? "wup" : "wdown";
  const s = [...p].sort((a, b) => a[0] - b[0]), d = (s[0][1] - s[3][1]) / (s[3][0] - s[0][0]), n = s.length, t = (s[n - 4][1] - s[n - 1][1]) / (s[n - 1][0] - s[n - 4][0]); if (d > 5 * t && R > 0.7) return "drop";
  throw new Error(`no clear kind of dots: r ${r}, R ${R}`);
};
const off = (p: P[], m: number, b: number) => mean(p.map(([x, y]) => abs(y - m * x - b)));
const POS = /car trip|children|Hours of work|Tickets|pages|Rainfall/, NEG = /speed and the time|value of a phone|Days of rain|battery|snack|Training and time/, NIX = /shoe size|birthday|length of a name|house number|last phone digit/;
const PAIR = /^(The age and the price of 30 used cars|Study time and test score of 30 students|The length and the weight of 30 whales|Steps per day and sleep of 30 adults|The size and the rent of 30 apartments|The price and the sales of 30 games)$/;
const CAUSE: [RegExp, string][] = [[/ice cream/, "Hot, sunny days raise both"], [/larger shoes/, "Older children have both"], [/more schools/, "Larger cities need more of both"], [/firefighters/, "Bigger fires lead to both"], [/gloves/, "Cold weather raises both"], [/storks/, "Larger towns have more of both"]];
/** groups of a two-way table by their words: row 0 or 1 */
const ROW: [RegExp, RegExp][] = [[/freshmen/i, /seniors/i], [/\bteens/i, /adults/i], [/(?<!non-)athletes|a sport/i, /non-athletes|no sport/i], [/\bcats/i, /dogs/i], [/day flights|by day/i, /night/i], [/phones/i, /laptops/i]];
const COL: [RegExp, RegExp][] = [[/take the bus|bus riders/, /walk/], [/movie/, /series/], [/play music|(?<!non-)musicians/, /no music|non-musicians/], [/live indoors|indoor pets/, /live outdoors|outdoor pets/], [/on time/, /\blate\b/], [/are new|new devices/, /are used|used devices/]];
const HEADS = ["Freshmen|Seniors|Bus|Walk", "Teens|Adults|Movies|Series", "Sport|No sport|Music|No music", "Cats|Dogs|Indoor|Outdoor", "Day|Night|On time|Late", "Phones|Laptops|New|Used"], WHO = ["students", "people", "students", "pets", "flights", "devices"];

export function checkT4(q0: Question, id: string): boolean | null {
  const q: Question = { ...q0, question: clean(q0.question), answer: clean(q0.answer), right: clean(q0.right), wrong: q0.wrong.map((w) => ({ option: clean(w.option), text: clean(w.text) })) };
  const s = q.question, pic = q.pic as CountPic | undefined, bad = q.wrong.map((w) => w.option), L = id.replace("/us", "").slice(3), rest = q.right.slice(q.answer.length);
  const pics = q0.optionPics ? new Map(Object.entries(q0.optionPics).map(([k, p]) => [clean(k), p as CountPic])) : undefined;
  if (!/%/.test(rest)) worked(rest); q.wrong.forEach((w) => { if (!/%/.test(w.text)) worked(w.text); });
  for (const t of [rest, ...q.wrong.map((w) => w.text)]) for (const m of t.matchAll(/(\d+) ÷ (\d+) = (\d+)%/g)) expect(close((100 * Number(m[1])) / Number(m[2]), Number(m[3])), t).toBe(true);
  if (pics) expect([...pics.keys()].sort(), s).toEqual([q.answer, ...bad].sort());
  const pred = (f: (o: string) => boolean) => { expect(f(q.answer), `${s} → ${q.answer}`).toBe(true); for (const b of bad) expect(f(b), `${s} → ${b} is also right`).toBe(false); return true; };
  const num = (t: string) => Number(t.replace("−", "-").replace("%", "")), nums = (t: string) => [...t.matchAll(/−?\d+/g)].map((m) => num(m[0]));
  const val = (x: number, pct = false) => { expect(Number.isFinite(x), s).toBe(true); return pred((o) => new RegExp(`^−?\\d+${pct ? "%" : ""}$`).test(o) && close(num(o), x)); };
  const scat = (p: CountPic | undefined = pic): Sc => { if (p?.kind !== "scat") throw new Error(`a scatter plot: ${s}`); const c = p as Sc; for (const [x, y] of sp(c)) expect(x >= 0 && x <= c.nx && y >= 0 && y <= c.ny, `${s}: a dot outside the plot`).toBe(true); return c; };
  const both = (o: string, a: P) => { const p = pairs(o); return p.length === 1 && close(p[0][0], a[0]) && close(p[0][1], a[1]); };
  const lineOf = (c: Sc) => { expect(c.lns?.length, s).toBe(1); return through(c.lns![0].p[0] as P, c.lns![0].p[1] as P); };
  const isLine = (l: Line) => pred((o) => sameLine(line(o), l));
  const eq = (t = s) => line(/([a-z] = −?\d*[a-z](?: [+−] \d+)?)/.exec(t)![1]);
  /** the drawn line has the dots around it */
  const honest = (c: Sc) => { const l = lineOf(c), d = c.pts.map(([x, y]) => (y - l.m * x - l.b) / c.sy); expect(d.every((v) => abs(v) < 0.95) && d.some((v) => v > 0) && d.some((v) => v < 0), `${s}: dots around the line`).toBe(true); return l; };

  if (L === "4.1.1") {
    if (/^(Which data can|For which data)/.test(s)) return pred((o) => PAIR.test(o));
    if (pics) { const want = pairs(s).map(String).sort().join(";"); return pred((o) => { const c = scat(pics.get(o)); expect(pairs(o).map(String).sort()).toEqual(c.pts.map(String).sort()); return c.pts.map(String).sort().join(";") === want; }); }
    if (pic?.kind === "rtab") { const [a, b] = pic.rows.map((r) => r.map(Number)); return pred((o) => { const [p] = pairs(o); return !a.some((x, i) => x === p[0] && b[i] === p[1]); }); }
    if (/^The [a-z]+ go from/.test(s)) { const [, mx, , n] = nums(s); expect(/starts at 0/.test(s)).toBe(true); const all = [q.answer, ...bad].map(num), best = Math.min(...all.filter((v) => v * n >= mx)); return val(best); }
    if (pic?.kind === "plane") { const p = pic as Plane, rows = p.tab!.rows as P[], has = (r: P) => p.pts!.some(([x, y]) => x === r[0] && y === r[1]); expect(p.pts!.length).toBe(/missing|not in the plot/.test(s) ? 4 : 5); return pred((o) => { const r = rows.filter((c) => both(o, c)); expect(r.length, `${o}: a row`).toBe(1); return !has(r[0]); }); }
    const [a0, b0, sx, sy] = nums(s), m = /(\d+) spaces across and (\d+) up/.exec(s)!; return pred((o) => both(o, [a0 + sx * Number(m[1]), b0 + sy * Number(m[2])]));
  }
  if (L === "4.1.2") {
    const W: Record<string, K> = { "Positive association": "up", "Negative association": "down", "No association": "none", "Positive, then negative": "hill", "Negative, then positive": "cup", "Dots that rise": "up", "Dots that fall": "down", "Dots without a direction": "none", "Dots that rise, then fall": "hill", "Dots that fall, then rise": "cup" };
    if (pics) { const k = /a positive/.test(s) ? "up" : /a negative/.test(s) ? "down" : "none"; return pred((o) => { const c = kind(sp(scat(pics.get(o)))); expect(W[o]).toBe(c); return c === k; }); }
    if (/^(Which association does|How are the two)/.test(s)) { const k = kind(sp(scat())); return pred((o) => { expect(W[o], o).toBeDefined(); return W[o] === k; }); }
    if (/ have (a positive|a negative|no) association/.test(s)) { const k = /a positive/.test(s) ? 1 : /a negative/.test(s) ? -1 : 0; return pred((o) => { if (o === "One of them must be the cause of the other") return false; if (o === "One does not help to predict the other") return k === 0; const m = /^(?:More|A greater|A larger|A higher|A longer) .* goes with (higher|lower|more|less|fewer|a higher|a lower|a longer|a shorter) /.exec(o); expect(m, o).not.toBeNull(); return (/higher|more|longer/.test(m![1]) ? 1 : -1) === k; }); }
    const c = scat();
    if (/gap/.test(s)) { expect(s.includes(c.xl!)).toBe(true); const x = c.pts.map((p) => p[0]); return pred((o) => { const [a, b] = nums(o); return b - a >= 2 * c.sx && !x.some((v) => v > a && v < b); }); }
    if (/cluster/.test(s)) return pred((o) => { const [p] = pairs(o); return c.pts.filter(([x, y]) => abs(x - p[0]) <= 1.15 * c.sx && abs(y - p[1]) <= 1.0 * c.sy).length >= 7; });
    const T = [...s.matchAll(/(over|under|more than|fewer than|less than) (\d+) ([a-z ]+?)(?= and |\?|\.)/g)]; expect(T.length, s).toBeGreaterThan(0);
    const t = T.map((m) => { const k = m[3] === c.yl ? 1 : 0; expect(m[3] === c.yl || m[3] === c.xl, `${s}: ${m[3]}`).toBe(true); expect(c.pts.every((p) => p[k] !== Number(m[2]))).toBe(true); return (p: P) => (/over|more/.test(m[1]) ? p[k] > Number(m[2]) : p[k] < Number(m[2])); });
    return val(c.pts.filter((p) => t.every((f) => f(p as P))).length);
  }
  if (L === "4.1.3") {
    /** the dots far from the line of all the others, taken out one by one */
    const outs = (p: P[]) => { const best = [0, 1, 2, 3].map((n) => { let k = [...p]; const o: P[] = []; for (let i = 0; i < n; i++) { const j = k.map((_, a) => { const r = k.filter((_, b) => b !== a), f = fit(r); return off(r, f.m, f.b); }), a = j.indexOf(Math.min(...j)); o.push(k[a]); k = k.filter((_, b) => b !== a); } const f = fit(k); return { o, ok: k.every(([x, y]) => abs(y - f.m * x - f.b) < 1.1) && o.every(([x, y]) => abs(y - f.m * x - f.b) > 1.8) }; }); const r = best.find((b) => b.ok); expect(r, `${s}: clear outliers`).toBeDefined(); return r!.o; };
    if (/^Which (dot is an outlier|letter marks)/.test(s)) { const c = scat(), o = outs(sp(c)); expect(o.length).toBe(1); return pred((a) => { const i = c.lab!.indexOf(a.replace("Dot ", "")); expect(i, a).toBeGreaterThanOrEqual(0); return String(sp(c)[i]) === String(o[0]); }); }
    if (/^How many/.test(s)) { const p = sp(scat()); return val(outs(p).length); }
    if (/lie close to the line/.test(s)) { const l = eq(); return pred((o) => { const [[x, y]] = pairs(o); return abs(y - l.m * x - l.b) > 3 * abs(l.m); }); }
    if (/^One more dot|^Which new dot/.test(s)) { const c = scat(), f = fit(c.pts as P[]); return pred((o) => { const [[x, y]] = pairs(o), d = abs(y - f.m * x - f.b) / c.sy; expect(d < 0.8 || d > 2, `${s} ${o}: clear`).toBe(true); return d > 2; }); }
    if (/One outlier lies/.test(s)) { const x = /to the right/.test(s), y = /high up/.test(s); return pred((o) => { const hx = /^(Much|An old|A large)/.test(o), hy = /high|long/.test(o.replace(/^\S+ \S+ \S+/, "")); expect(hx || /^(Little|A new|A small)/.test(o), o).toBe(true); expect(hy || /low|short/.test(o), o).toBe(true); return hx === x && hy === y; }); }
    const p = pairs(s); expect(p.length).toBe(5); return pred((o) => { const [a] = pairs(o), r = p.filter((c) => String(c) !== String(a)), f = fit(r); return off(r, f.m, f.b) < 1.2 && abs(a[1] - f.m * a[0] - f.b) > 8; });
  }
  if (L === "4.2.1") {
    const W: Record<string, string> = { "Linear and positive": "up", "Linear and negative": "down", Nonlinear: "nl", "No association": "none", "Dots near a rising line": "up", "Dots near a falling line": "down", "Dots along a curve": "nl", "Dots without a pattern": "none" }, nl = (k: K) => (["hill", "cup", "drop"].includes(k) ? "nl" : k);
    const ST = (o: string) => { const m = /^(Strong|Weak) and (positive|negative)/.exec(o); expect(m, o).not.toBeNull(); return `${m![1] === "Weak" ? "w" : ""}${m![2] === "positive" ? "up" : "down"}`; };
    if (pics && /strong|weak/.test(s)) { const w = `${/weak/.test(s) ? "w" : ""}${/positive/.test(s) ? "up" : "down"}`; return pred((o) => { const k = kind(sp(scat(pics.get(o)))); expect(ST(o)).toBe(k); return k === w; }); }
    if (pics) { const w = /nonlinear/.test(s) ? "nl" : /positive/.test(s) ? "up" : "down"; return pred((o) => { const k = nl(kind(sp(scat(pics.get(o))))); expect(W[o]).toBe(k); return k === w; }); }
    if (/How strong|Which words fit/.test(s)) { const k = kind(sp(scat())); return pred((o) => ST(o) === k); }
    if (pic) { const k = nl(kind(sp(scat()))); return pred((o) => { expect(W[o], o).toBeDefined(); return W[o] === k; }); }
    if (/two variables probably|Where do you expect/.test(s)) { const k = /a positive/.test(s) ? 1 : /a negative/.test(s) ? -1 : 0; return pred((o) => { const h = [POS.test(o), NEG.test(o), NIX.test(o)]; expect(h.filter(Boolean).length, o).toBe(1); return h[k > 0 ? 0 : k < 0 ? 1 : 2]; }); }
    if (/explains this|most likely reason/.test(s)) { const c = CAUSE.filter(([r]) => r.test(s)); expect(c.length, s).toBe(1); return pred((o) => o === c[0][1]); }
    const p = pairs(s), d = p.slice(1).map((c, i) => c[1] - p[i][1]), hi = Math.max(...d), lo = Math.min(...d), k = lo > 0 && hi - lo <= 4 ? "up" : hi < 0 && hi - lo <= 4 ? "down" : abs(fit(p).r) < 0.25 && curve(p).R < 0.3 ? "none" : "nl"; expect(p.length).toBe(6);
    if (k === "nl") expect(curve(p).R, `${s}: a clear curve`).toBeGreaterThan(0.75);
    return pred((o) => W[o] === k);
  }
  if (L === "4.2.2") {
    if (pics) { const c = [q.answer, ...bad].map((o) => scat(pics.get(o))); expect(new Set(c.map((p) => JSON.stringify(p.pts))).size, "the same dots").toBe(1); const d = (o: string) => { const p = scat(pics.get(o)), l = lineOf(p); return off(p.pts as P[], l.m, l.b); }, lo = Math.min(...[q.answer, ...bad].map(d)); expect(bad.every((o) => d(o) > 2.5 * lo && d(o) > 0.6), `${s}: clearly worse lines`).toBe(true); return pred((o) => d(o) === lo); }
    if (/is false|not true/.test(s) || /is true|How do you know/.test(s)) { const no = /is false|not true/.test(s); return pred((o) => { const good = /^(It runs through the middle|About half of the dots|It is as close as possible|It follows the direction)/.test(o); expect(good || /^(It must|All the dots must)/.test(o), o).toBe(true); return good !== no; }); }
    if (/^(What is wrong|Is this a good)/.test(s)) {
      const c = scat(), l = lineOf(c), p = c.pts as P[], f = fit(p), k = l.m / f.m, x = mean(p.map((v) => v[0])), up = (l.m * x + l.b - f.m * x - f.b) / c.sy;
      const w = up > 1 ? "It lies too high" : up < -1 ? "It lies too low" : k > 2 ? "It is too steep" : k < 0.4 ? "It is not steep enough" : "Nothing: it fits well"; if (w.startsWith("Nothing")) expect(abs(up) < 0.05 && abs(k - 1) < 0.05, s).toBe(true); return pred((o) => o === w);
    }
    if (/seen from the line|above or below/.test(s)) { const l = eq(), [[x, y]] = pairs(s), d = y - l.m * x - l.b; return pred((o) => { const m = /^(\d+) (above|below)$/.exec(o)!; return (m[2] === "above" ? 1 : -1) * Number(m[1]) === d; }); }
    const p = (pic ? scat().pts : pairs(s)) as P[], d = (o: string) => { const l = line(o); return off(p, l.m, l.b); }; expect(d(q.answer), s).toBeLessThan(pic ? 3 : 1.01); return pred((o) => { if (o === q.answer) return true; expect(d(o), `${s}: ${o} is clearly worse`).toBeGreaterThan(3.5 * d(q.answer)); return false; });
  }
  if (L === "4.3.1") {
    if (/\nA: /.test(s)) { const [a, b] = s.split("\n").slice(1).map((t) => line(t.slice(3))); return pred((o) => { const m = /^A starts (higher|lower) (and|but) grows (faster|more slowly)$/.exec(o)!; expect(m, o).not.toBeNull(); return (m[1] === "higher") === a.b > b.b && (m[3] === "faster") === a.m > b.m; }); }
    if (pic) { const c = scat(), l = honest(c); expect(/take away/.test(s)).toBe(l.m < 0); return val(abs(l.m)); }
    const l = eq(); if (/more [a-z ]+\?$|fewer is that|more is that/.test(s)) { expect(/drop|fewer/.test(s)).toBe(l.m < 0); const k = Number(/(?:in|grows by) (\d+)/.exec(s)![1]); return val(abs(l.m) * k); }
    if (/(What does it give|Use it) for (\d+)/.test(s)) { const x = Number(/(?:give|Use it) for (\d+)/.exec(s)![1]), v = l.m * x + l.b; expect(v).toBeLessThan(0); return pred((o) => num(o.split(" ")[0]) === v && /which makes no sense$/.test(o)); }
    const k = num(/(?:does|of) the (−?\d+)(?: tell you)?\?$/.exec(s)![1]); expect(k === l.m || k === l.b, s).toBe(true); expect(l.m).not.toBe(l.b);
    return pred((o) => { const n = nums(o); let m = /^Each (.*) (adds|takes away) about \d+ /.exec(o); if (m) return (m[2] === "adds" ? 1 : -1) * n[0] === l.m && k === l.m; m = /^At (\d+) .*, it is about (\d+) /.exec(o); if (m) return k === l.b && l.m * n[0] + l.b === n[1]; expect(/^Each .* stands for about \d+ /.test(o), o).toBe(true); return false; });
  }
  if (L === "4.3.2") {
    if (pic) {
      const c = scat(), l = honest(c), n = nums(s); expect(n.length, s).toBe(1); if (/^For how many|^The line predicts/.test(s)) { expect(s.includes(`${n[0]} ${c.yl}`)).toBe(true); return val((n[0] - l.b) / l.m); }
      expect(s.includes(`${n[0]} ${c.xl}`), s).toBe(true); const past = n[0] > c.nx * c.sx; expect(/Extend|past the plot/.test(s)).toBe(past); return val(l.m * n[0] + l.b);
    }
    if (/data go from/.test(s)) { const [a, b] = nums(s); return pred((o) => { const [x] = nums(o); return x > a && x < b; }); }
    const l = eq(), t = s.split(". ").slice(2).join(". "), n = nums(t), at = (x: number) => l.m * x + l.b;
    if (/^One dot has|^The real value/.test(t)) return val(abs(n[1] - at(n[0])));
    if (/^For how many|^It predicts/.test(t)) return val((n[0] - l.b) / l.m);
    expect(/^(What does it predict|Predict y) for/.test(t), t).toBe(true); return val(at(n[0]));
  }
  if (L === "4.3.3") {
    if (pic) { const c = scat(), l = honest(c); expect(c.ring!.every((p) => on(l, p as P)), `${s}: rings on the line`).toBe(true); if (c.x0) expect(s.includes(String(c.x0))).toBe(true); return isLine(l); }
    const p = pairs(s); if (p.length) { expect(p.length).toBe(2); return isLine(through(p[0], p[1])); }
    const [y1, x1, y2, x2] = nums(s), m = /(?:with|for) ([a-z]) ([a-z]+) (?:for|and) ([a-z]) ([a-z ]+)[?.]$/.exec(s)!; expect(m, s).not.toBeNull(); expect(s.includes(`${y1} ${m[2]} for ${x1} ${m[4]}`), s).toBe(true); const l = through([x1, y1], [x2, y2]); return pred((o) => { expect(o.startsWith(`${m[1]} = `) && o.includes(m[3]), o).toBe(true); return sameLine(line(o), l); });
  }
  if (L !== "4.4.1" && L !== "4.5.1") return null;
  // ---- two-way tables: 9 numbers, two rows and two columns with their totals ----
  const tab = (): { n: number[]; t: string[]; g: number; i: number } => {
    const p = pic as Tw; if (p?.kind !== "tway") throw new Error(`a two-way table: ${s}`); const t = p.v.flat().map((x) => clean(x)), g = HEADS.indexOf([p.rows[0], p.rows[1], p.cols[0], p.cols[1]].join("|")); expect(g, "a known table").toBeGreaterThanOrEqual(0); expect(p.rows[2] === "Total" && p.cols[2] === "Total" && t.length === 9).toBe(true);
    const n = t.map((x) => (x === "?" || x === "" ? NaN : num(x))), S = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8]];
    for (let go = 0; go < 6; go++) { for (const [a, b, c] of S) { if (isNaN(n[c]) && !isNaN(n[a] + n[b])) n[c] = n[a] + n[b]; if (isNaN(n[a]) && !isNaN(n[c] - n[b])) n[a] = n[c] - n[b]; if (isNaN(n[b]) && !isNaN(n[c] - n[a])) n[b] = n[c] - n[a]; } const k = [0, 1, 3, 4].filter((j) => isNaN(n[j])); if (k.length === 1 && !isNaN(n[8])) n[k[0]] = n[8] - [0, 1, 3, 4].filter((j) => j !== k[0]).reduce((a, j) => a + n[j], 0); }
    expect(n.every((x) => x > 0) && S.every(([a, b, c]) => close(n[a] + n[b], n[c])), `${s}: the totals ${n}`).toBe(true); return { n, t, g, i: t.indexOf("?") };
  };
  /** the row and the column a text speaks about: 0, 1, or 2 for none */
  const place = (o: string, g: number): P => { const f = (l: [RegExp, RegExp]) => (l[1].test(o) ? 1 : l[0].test(o) ? 0 : 2); return [f(ROW[g]), f(COL[g])]; };
  const group = (t: string) => { const g = ROW.findIndex((r) => r[0].test(t) && r[1].test(t)); expect(g, t).toBeGreaterThanOrEqual(0); return g; };
  if (L === "4.4.1") {
    if (pics) { const g = group(s), [a, R0, c, R1] = nums(s); expect(s.startsWith(`${HEADS[g].split("|")[2]}: `), s).toBe(true); expect(ROW[g][1].test(s.split(", ")[1]) && !ROW[g][1].test(s.split(", ")[0])).toBe(true); return pred((o) => { const p = pics.get(o) as Tw; expect([...p.rows, ...p.cols].join("|")).toBe(HEADS[g]); const v = p.v.flat().map(num); expect(nums(o)).toEqual(v); return v.join() === [a, R0 - a, c, R1 - c].join(); }); }
    if (!pic) { const [T, R0, a, C0] = nums(s); const g = group(s); expect(place(/How many ([^?]*)\?$/.exec(s)![1], g)).toEqual([1, 1]); return val(T - R0 - (C0 - a)); }
    const { n, i, g } = tab(); if (i >= 0) return val(n[i]);
    if (/tell you|stand for/.test(s)) { const x = nums(s)[0]; expect(n.filter((v) => v === x).length).toBe(1); return pred((o) => { const [a, b] = place(o.replace(/^\d+ /, ""), g); expect(nums(o)[0]).toBe(x); return n[3 * a + b] === x; }); }
    const [a, b] = place(s, g); expect(a < 2 && b < 2 && s.toLowerCase().includes(WHO[g]), s).toBe(true); return val(n[3 * a + 2] + n[6 + b] - n[3 * a + b]);
  }
  const { n, t, g, i } = tab(); if (i >= 0) { expect(t[8]).toBe("100%"); return val(n[i], true); }
  if (/association/.test(s)) { const h = HEADS[g].split("|")[2], p = (100 * n[0]) / n[2], r = (100 * n[3]) / n[5]; expect(p === r || abs(p - r) >= 20, s).toBe(true); return pred((o) => { let m = /^No: (.*) is (\d+)% of both rows$/.exec(o); if (m) { expect(m[1]).toBe(h); return close(Number(m[2]), p) && close(p, r); } m = /^Yes: (.*) is (\d+)% and (\d+)% of the rows$/.exec(o); expect(m?.[1], o).toBe(h); return close(Number(m![2]), p) && close(Number(m![3]), r) && !close(p, r); }); }
  if (t[8] === "100%") { const [T] = nums(s), [a, b] = place(s.split(", ")[1], g); expect(a < 2 && b < 2).toBe(true); return val((T * n[3 * a + b]) / 100); }
  /** "of the teens" names the whole */
  const share = (whole: string, o: string) => { const [a, b] = place(o, g), [c, d] = place(whole, g); return { part: n[3 * a + b], all: c < 2 ? n[3 * c + 2] : d < 2 ? n[6 + d] : n[8] }; };
  if (/÷/.test(s)) { const [x, y] = nums(s); return pred((o) => { const m = /^(\d+)% of (all|the) (.*?) (take the bus|walk to school|prefer .*|play .*|live .*|are .*|leave .*)$/.exec(o); expect(m, o).not.toBeNull(); const w = share(m![2] === "all" ? "" : m![3], o.replace(/^\S+ of all \S+/, "")); return w.part === x && w.all === y; }); }
  let m = /^(.*): (?:what percent of all|which percent of the \d+)/.exec(s); if (m) { const [a, b] = place(m[1], g); expect(a < 2 && b < 2, s).toBe(true); return val((100 * n[3 * a + b]) / n[8], true); }
  m = /^(?:What percent of|Only) the (.*?)(?::| (?=take the bus|walk to|prefer|play|live|are |leave))/.exec(s); expect(m, s).not.toBeNull(); const w = share(m![1], s); expect(w.part).toBeLessThan(w.all); return val((100 * w.part) / w.all, true);
}
export { curve, fit, kind, sp };
