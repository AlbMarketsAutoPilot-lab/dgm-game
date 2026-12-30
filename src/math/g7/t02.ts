// Math mode M9, Grade 7 Topic 2
// ==== Topic 2: Analyze and Use Proportional Relationships (Common Core 7.RP.A.1, 7.RP.A.2a-d, first uses of 7.RP.A.3). Grade 6
// Topic 5 finds unit rates of whole numbers and decimals, equivalent ratios, ratio tables and lines through 0; Grade 6 Topic 4
// writes y = kx + b. Topic 2 goes on: rates after a change (time in hours and minutes, a leak, a sale), unit rates of two fractions;
// proportions checked by their values and solved with x in every place, with decimals, fractions and x + 3; whether a
// relationship is proportional at all, from equations, tables, graphs and stories, with the reason; the constant of
// proportionality k as a decimal or a fraction, y = kx written from tables and graphs; what the points (0, 0) and (1, k) mean.
// Metric and US, each with its own numbers: 2.1.1 to 2.2.1, 2.3.3, 2.3.4, 2.5.4, 2.5.5 and 2.6.1. Tables: `rtab`; graphs: `plane`. ====
import { type GkChapter, int, pick, type Rnd, shuffled } from "../gk";
import type { IntroPart, Level, Question } from "../course";
import { differing } from "../distinct";
import type { CountPic } from "../../render/art-count";
import { cm, D, dec, form, fr, type Gen, gcd, I, M, makers, minus, NB, nrm, nv, over, plus, type R, type RC, re, Rn, S, sq, type TCand, tidy, times, tq, two, u, who, X } from "./shared";
import { dSlips, dWhy } from "../g6/shared";
import { $, cap, co, F, half, isInt, type NC, nu, Q6 as q5 } from "../g6/t05";

// ---- small helpers ----
export type Ex = Partial<Question>;
type XY = [number, number];
export const Q6 = (...f: Gen[]) => { const g = q5(...f); return (r: Rnd): Question[] => g(r).map((q) => ({ ...q, question: tidy(q.question), answer: tidy(q.answer), right: tidy(q.right), wrong: q.wrong.map((w) => ({ ...w, option: tidy(w.option), text: tidy(w.text) })), ...(q.optionPics ? { optionPics: Object.fromEntries(Object.entries(q.optionPics).map(([k, p]) => [tidy(k), p])) } : {}) })); };
/** a number: decimals beside a whole answer are allowed */
export const nd = (r: Rnd, l: Level, q: string, v: number, c: NC[], why: string, ex?: Ex) => nu(r, l, q, v, c, why, { d: true, ...(ex ? { ex } : {}) });
export const nm = (r: Rnd, l: Level, q: string, v: number, c: NC[], why: string) => nu(r, l, q, v, c, why, { m: true });
/** a fraction as the answer */
const nf = (r: Rnd, l: Level, q: string, v: R, c: RC[], why: string, ex?: Ex) => sq(r, l, q, v, c, why, "f", { pos: true, dmax: 36, ...(ex ? { ex } : {}) });
export const at = (v: number, p = 2) => isInt(v * 10 ** p);
export const some = <T>(r: Rnd, l: readonly T[], n: number): T[] => shuffled(r, [...l]).slice(0, n);
const P = ([x, y]: XY) => `(${F(x)},${NB}${F(y)})`;
/** numbers that multiply a ratio, none a multiple of another one */
const mult = (r: Rnd, n: number, lo: number, hi: number): number[] => re(() => { const m = Array.from({ length: n }, () => int(r, lo, hi)); return m.every((a, i) => m.every((b, j) => i === j || a % b)) ? m : undefined; });
export const names = (r: Rnd, n: number) => some(r, ["Ana", "Tao", "Kai", "Lea", "Mei", "Sam"], n);
/** the options after the right one, one for each text */
export const opts = (r: Rnd, a: string, c: TCand[]): TCand[] => { const s = new Set([a]); return differing(a, shuffled(r, c).filter(([o]) => !s.has(o) && !!s.add(o)), ([o]) => o); };
export const pickQ = (r: Rnd, l: Level, q: string, a: string, c: TCand[], why: string, ex: Ex = {}) => { const w = opts(r, a, c); return w.length < 3 ? undefined : tq(l, q, a, w.slice(0, 3), why, ex); };
export const retry = (f: (r: Rnd, l: Level) => Question | undefined): Gen => (r, l) => re(() => f(r, l));

const km = () => u("kilometers", "miles"), li = () => u("liters", "gallons"), kg = () => u("kilograms", "pounds"), me = () => u("meters", "yards"), ce = () => u("centimeters", "inches");
const one = (s: string) => (s === "inches" ? "inch" : s === "boxes" ? "box" : s === "feet" ? "foot" : s.replace(/s$/, ""));
const hm = (h: number, m: number) => `${h} hour${h === 1 ? "" : "s"} ${m} minutes`, sec = (n: number) => `${n} second${n === 1 ? "" : "s"}`, an = (s: string) => `${/^[aeio]/.test(s) ? "An" : "A"} ${s}`;
/** "3/4 hour", "1 1/2 hours" */
const am = (v: R, unit: string) => `${S(v)} ${v[0] <= v[1] ? one(unit) : unit}`;

// ======================= 2.1.1 unit rates (Metric and US) =======================
const urA: Gen = (r, l) => {
  const [h, m] = pick(r, [[1, 30], [2, 15], [2, 30], [3, 15], [3, 45], [1, 45], [4, 30], [2, 45]]), v = 4 * int(r, u(16, 10), u(33, 19)), t = h + m / 60, d = v * t, who1 = pick(r, ["A bus", "A train", "A truck", "A ferry"]);
  return nd(r, l, form(r, `${who1} goes ${F(d)} ${km()} in ${hm(h, m)}. What is its unit rate in ${km()} per hour?`, `In ${hm(h, m)}, ${who1.toLowerCase()} goes ${F(d)} ${km()}. How many ${km()} is that per hour?`), v, [[d / h, `The ${m} minutes are missing.`], [d / (h + m / 100), `${m} minutes are not ${F(m / 100)} hours, because an hour has 60 minutes.`], [d / (h + 1), `The time is ${F(t)} hours, not ${h + 1}.`], [v / 2, "That is the distance in half an hour."], [v + 4, `Check: ${v + 4} ${X} ${F(t)} = ${F((v + 4) * t)}.`], [v - 4, `Check: ${v - 4} ${X} ${F(t)} = ${F((v - 4) * t)}.`]], `${hm(h, m)} are ${F(t)} hours, and ${F(d)} ${D} ${F(t)} = ${v}.`);
};
const BOTH: [number, number][] = [[4, 5], [5, 8], [2, 5], [8, 25], [1, 4], [1, 5], [1, 8]];
const urB: Gen = (r, l) => {
  const [p, q] = shuffled(r, pick(r, BOTH)), k = int(r, 3, 12), a = p * k, b = q * k, s = pick(r, [["A pump moves", li()], ["A tap fills", li()], ["A robot walks", me()]]), n = s[1], A = F(p / q), B = F(q / p), o = (x: string, y: string) => `${x} ${n} per second, ${y} seconds per ${one(n)}`;
  return tq(l, form(r, `${s[0]} ${a} ${n} in ${b} seconds. Which two unit rates belong to this?`, `${s[0]} ${a} ${n} in ${b} seconds. What are its two unit rates?`), o(A, B), shuffled(r, [[o(B, A), "The two rates are switched."], [o(A, A), "The second rate turns the division around."], [o(B, B), `For 1 second, divide the ${n} by the seconds.`]] as TCand[]), `${a} ${D} ${b} = ${A} and ${b} ${D} ${a} = ${B}.`);
};
const urC: Gen = (r, l) => {
  const v = int(r, 23, 68) / 2, t = pick(r, [6, 8, 12, 14, 16]), a = int(r, 210, 890), b = a + v * t, h = int(r, 8, 11), n = who(r);
  return nd(r, l, form(r, `At ${h}:00 a water gauge shows ${a} ${li()}. At ${h}:${String(t).padStart(2, "0")} it shows ${F(b)}. How many ${li()} is that per minute?`, `${n} reads a water gauge: ${a} ${li()} at ${h}:00 and ${F(b)} at ${h}:${String(t).padStart(2, "0")}. How many ${li()} flow per minute?`), v, [[b / t, `Subtract the ${a} from before first.`], [v * t, `That is for ${t} minutes.`], [(a + b) / t, "Subtract the two numbers of the gauge, do not add them."], [v * 2, "That is for 2 minutes."], [v / 2, "That is for half a minute."]], `${F(b)} ${M} ${a} = ${F(v * t)} ${li()} in ${t} minutes, and ${F(v * t)} ${D} ${t} = ${F(v)}.`);
};
const TAKT: [string, string][] = [["A drum machine plays", "beats"], ["A sewing machine makes", "stitches"], ["A camera takes", "pictures"], ["A printer sets", "dots"]];
const urD: Gen = (r, l) => {
  const [a, n] = pick(r, TAKT), s = pick(r, [10, 12, 15, 20]), m = pick(r, [1.5, 2.5, 3.5, 4.5]), b = 2 * int(r, 7, 24), k = 60 / s, v = b * k * m;
  return nd(r, l, `${a} ${b} ${n} in ${s} seconds. ${form(r, `How many ${n} is that in ${m} minutes at the same rate?`, `At this rate, how many ${n} are there in ${m} minutes?`)}`, v, [[b * m, `The ${b} ${n} are for ${s} seconds, not for a minute.`], [b * k, "That is for 1 minute."], [b * k * Math.floor(m), "The half minute is missing."], [b * k * Math.ceil(m), `That is for ${Math.ceil(m)} minutes.`], [b * s * m, `Multiply by the ${k} parts of a minute, not by the ${s} seconds.`]], `A minute is ${k} times as long: ${b} ${X} ${k} = ${b * k}. For ${m} minutes, ${b * k} ${X} ${m} = ${cm(v)}.`);
};
const urE: Gen = (r, l) => {
  const [s, s1] = pick(r, [[12, 10], [10, 6], [6, 4], [5, 4], [12, 6], [15, 12], [15, 10], [20, 15], [20, 12], [30, 20], [6, 5]]), t = int(r, 4, 9), n = (60 * t) / s, v = 60 / s1, w = pick(r, ["bottles", "boxes", "jars", "cans"]), x = one(w);
  return nd(r, l, `A machine fills ${n} ${w} in ${t} minutes. ${form(r, `Then it is repaired and needs ${sec(s - s1)} less per ${x}. How many ${w} per minute does it fill now?`, `A new one needs ${sec(s - s1)} less per ${x}. How many ${w} per minute does the new one fill?`)}`, v, [[60 / s, `That is before: ${n} ${D} ${t}.`], [s1, `That is the time for one ${x}, in seconds.`], [60 / s + s - s1, `A second is time, not ${w}.`], [v * t, `That is for ${t} minutes.`], [s, `That is the old time for one ${x}, in seconds.`]], `Before: ${t * 60} ${D} ${n} = ${s} seconds per ${x}. Now: ${s} ${M} ${s - s1} = ${s1} seconds, and 60 ${D} ${s1} = ${v}.`);
};
const urF: Gen = (r, l) => {
  const { a, t, b, t1, e, n } = re(() => { const a = int(r, 6, 18), t = int(r, 4, 9), b = int(r, 2, 9) / 2, t1 = pick(r, [4, 6, 8, 10]), e = a - b, n = pick(r, [12, 16, 18, 20, 24, 30]); return !isInt(b) && b < a / 2 && t !== t1 ? { a, t, b, t1, e, n } : undefined; });
  return nd(r, l, `A tap fills ${a * t} ${li()} in ${t} minutes. A leak loses ${F(b * t1)} ${li()} in ${t1} minutes. ${form(r, `How many minutes does it take until an empty tank holds ${F(e * n)} ${li()}?`, `After how many minutes are ${F(e * n)} ${li()} in a tank that was empty?`)}`, n, [[(e * n) / a, "The leak is left out."], [(e * n) / (a + b), "The leak takes water away, so subtract its rate."], [n + 2, `After ${n + 2} minutes there are ${F(e * (n + 2))} ${li()}.`], [n - 2, `After ${n - 2} minutes there are ${F(e * (n - 2))} ${li()}.`], [n + 5, `After ${n + 5} minutes there are ${F(e * (n + 5))} ${li()}.`], [n - 5, `After ${n - 5} minutes there are ${F(e * (n - 5))} ${li()}.`]], `Every minute ${a} ${li()} come in and ${F(b)} run out, so ${a} ${M} ${F(b)} = ${F(e)} stay. ${F(e * n)} ${D} ${F(e)} = ${n}.`);
};

// ======================= 2.1.2 unit prices (Metric and US) =======================
const FOOD = ["salmon", "cheese", "almonds", "coffee", "shrimp", "cashews"];
const upA: Gen = (r, l) => {
  const [q, v] = re(() => { const q = pick(r, [1.25, 1.6, 2.4, 3.2, 3.5, 4.5, 2.25, 2.75]), v = int(r, 45, 180) / 5; return at(q * v) ? [q, v] : undefined; }), f = pick(r, FOOD), T = q * v;
  return nm(r, l, form(r, `${F(q)} ${kg()} of ${f} cost ${$(T)}. What is the unit price, for 1 ${one(kg())}?`, `${who(r)} pays ${$(T)} for ${F(q)} ${kg()} of ${f}. What does 1 ${one(kg())} cost?`), v, [[T / Math.floor(q), `Divide by ${F(q)}, not by ${Math.floor(q)}.`], [T / Math.ceil(q), `Divide by ${F(q)}, not by ${Math.ceil(q)}.`], [T - q, "Divide by the weight, do not subtract it."], [v + 1, `Check: ${F(q)} ${X} ${$(v + 1)} = ${$(q * (v + 1))}.`], [v - 1, `Check: ${F(q)} ${X} ${$(v - 1)} = ${$(q * (v - 1))}.`]].filter(([x]) => at(x as number)) as NC[], `${$(T)} ${D} ${F(q)} = ${$(v)}.`);
};
const upB: Gen = (r, l) => {
  const all = u(1000, 16), [g, v] = re(() => { const g = pick(r, u([125, 200, 250, 300, 400, 600, 750, 800], [2, 4, 5, 6, 10, 12, 14])), v = int(r, 30, 160) / 5; return at((v * g) / all) && (v * g) / all > 0.9 ? [g, v] : undefined; }), T = (v * g) / all, sm = u("grams", "ounces"), f = pick(r, ["tea", "ham", "pine nuts", "dried mango", "chocolate"]);
  return nm(r, l, `${g} ${sm} of ${f} cost ${$(T)}. ${form(r, `What is the price per ${one(kg())}, that is, for ${cm(all)} ${sm}?`, `How much do ${cm(all)} ${sm} cost, the unit price per ${one(kg())}?`)}`, v, [[T * 2, `Two packs have only ${2 * g} ${sm}.`], [T * 10, "That is the price of 10 packs."], [v + T, "That is one pack too many."], [v - T, "That is one pack too few."], [v / 2, `That is for half a ${one(kg())}.`]].filter(([x]) => at(x as number)) as NC[], u(`1 gram costs ${$(T)} ${D} ${g}, and ${$(T)} ${X} 1,000 ${D} ${g} = ${$(v)}.`, `1 ounce costs ${$(T)} ${D} ${g}, and ${$(T)} ${X} 16 ${D} ${g} = ${$(v)}.`));
};
const upC = retry((r, l) => {
  const w = some(r, [[1, 2], [3, 4], [3, 2], [4, 5], [5, 2], [5, 4], [2, 5]] as R[], 4), v = Array.from({ length: 4 }, () => int(r, 20, 60) / 5), T = w.map((x, i) => v[i] * nv(x)), f = pick(r, FOOD), hi = r() < 0.4;
  const b = v.indexOf(hi ? Math.max(...v) : Math.min(...v)), t = w.map((x, i) => `${am(x, kg())} for ${$(T[i])}`); if (new Set(v).size < 4 || T.some((x) => !isInt(x * 10)) || T.indexOf(hi ? Math.max(...T) : Math.min(...T)) === b) return undefined;
  return pickQ(r, l, hi ? form(r, `Which bag of ${f} has the highest unit price?`, `Four bags of ${f}: which one costs the most per ${one(kg())}?`) : form(r, `Which bag of ${f} has the lowest unit price?`, `Four bags of ${f}: which one is the cheapest per ${one(kg())}?`), t[b], t.map((o, i): TCand => [o, `This bag costs ${$(v[i])} per ${one(kg())}.`]).filter((_, i) => i !== b), `${$(T[b])} ${D} ${S(w[b])} = ${$(v[b])} per ${one(kg())}.`);
});
const upD: Gen = (r, l) => {
  const [n, g, p] = re(() => { const n = int(r, 3, 9), g = pick(r, [1, 1, 2]), p = int(r, 30, 140) / 20; return at((n * p) / (n + g)) ? [n, g, p] : undefined; }), v = (n * p) / (n + g), f = pick(r, ["bottle", "candle", "notebook", "jar"]);
  return nm(r, l, form(r, `Pay for ${n} ${f}s at ${$(p)} each and take ${n + g} home. What is the real price of one ${f}?`, `A sale: you take ${n + g} ${f}s, but pay only ${n} of them at ${$(p)} each. What does a ${f} really cost?`), v, [[p, "That is the price without the sale."], [n * p, `That is the price of all ${n + g} together.`], [p / 2, `You do not get half of the ${f}s free.`], [p - v, "That is how much you save for each one."], [(n * p) / (n + g + 1), `You take ${n + g} home, not ${n + g + 1}.`], [v + p / 10, `Divide ${$(n * p)} by ${n + g}.`]].filter(([x]) => at(x as number)) as NC[], `${n} ${X} ${$(p)} = ${$(n * p)} for ${n + g} ${f}s, and ${$(n * p)} ${D} ${n + g} = ${$(v)}.`);
};
const upE: Gen = (r, l) => {
  const { q, c, d, s } = re(() => { const q = pick(r, [5, 8, 10, 12, 20, 25]), c = int(r, 16, 80) / 20, d = pick(r, [0.2, 0.25, 0.3, 0.4, 0.5]), s = pick(r, [0.4, 0.6, 0.8, 1.2, 1.5, 2.5]); return at((c + d) * s) && at(q * c) ? { q, c, d, s } : undefined; }), v = (c + d) * s, f = pick(r, ["rice", "flour", "sugar", "oats"]);
  return nm(r, l, `A store buys ${q} ${kg()} of ${f} for ${$(q * c)} and sells it for ${$(d)} more per ${one(kg())}. ${form(r, `What does a bag of ${F(s)} ${kg()} cost?`, `How much must you pay for ${F(s)} ${kg()}?`)}`, v, [[c * s, `The ${$(d)} more per ${one(kg())} are missing.`], [c * s + d, `Every ${one(kg())} costs ${$(d)} more, not every bag.`], [c + d, `That is the price of 1 ${one(kg())}.`], [q * c + d * s, `First find the price of 1 ${one(kg())}.`], [v + d, `That is ${$(d)} too much.`]].filter(([x]) => at(x as number)) as NC[], `${$(q * c)} ${D} ${q} = ${$(c)}, and ${$(c)} + ${$(d)} = ${$(c + d)} per ${one(kg())}. ${F(s)} ${X} ${$(c + d)} = ${$(v)}.`);
};
const upF: Gen = (r, l) => {
  const { a, x, b, d } = re(() => { const a = pick(r, [4, 5, 6, 8]), x = int(r, 20, 90) / 10, b = pick(r, [1.5, 2.5, 3.5, 4.5]), d = pick(r, [0.4, 0.6, 0.8, 1, 1.2]); return at(b * x, 1) ? { a, x, b, d } : undefined; }), pb = b * (x + d), v = b * d, f = pick(r, FOOD);
  return nm(r, l, `Store A sells ${a} ${kg()} of ${f} for ${$(a * x)}. Store B sells ${F(b)} ${kg()} for ${$(pb)}. ${form(r, "By how much must B lower its price to have the unit price of A?", "How much cheaper must the bag of B be, so that both unit prices are equal?")}`, v, [[d, `That is the difference for 1 ${one(kg())}. B sells ${F(b)}.`], [b * x, "That is the new price of B, not the change."], [Math.abs(a * x - pb), "The two bags do not have the same weight."], [v * 2, "That is twice the difference."], [a * d, `B sells ${F(b)} ${kg()}, not ${a}.`]].filter(([y]) => at(y as number)) as NC[], `A: ${$(a * x)} ${D} ${a} = ${$(x)} per ${one(kg())}. For that, the bag of B costs ${F(b)} ${X} ${$(x)} = ${$(b * x)}, and ${$(pb)} ${M} ${$(b * x)} = ${$(v)}.`);
};

// ======================= 2.1.3 compare rates, word problems (Metric and US) =======================
const TIME: [string, number][] = [["15 minutes", 0.25], ["30 minutes", 0.5], ["45 minutes", 0.75], ["1 hour 15 minutes", 1.25], ["1 hour 30 minutes", 1.5], ["2 hours 30 minutes", 2.5], ["2 hours", 2]];
const crA = retry((r, l) => {
  const t = some(r, TIME, 4), v = Array.from({ length: 4 }, () => int(r, u(14, 9), u(38, 24))), d = t.map(([, h], i) => h * v[i]), n = names(r, 4), slow = r() < 0.4, b = v.indexOf(slow ? Math.min(...v) : Math.max(...v)); if (new Set(v).size < 4 || d.some((x) => !at(x, 1)) || d.indexOf(slow ? Math.min(...d) : Math.max(...d)) === b) return undefined;
  const o = n.map((x, i) => `${x}: ${F(d[i])} ${km()} in ${t[i][0]}`);
  return pickQ(r, l, slow ? form(r, "Four people ride a bike. Who has the lowest speed?", "Find the speeds per hour. Who rides the slowest?") : form(r, "Four people ride a bike. Who has the highest speed?", "Find the speeds per hour. Who rides the fastest?"), o[b], o.map((x, i): TCand => [x, `That is ${v[i]} ${km()} per hour.`]).filter((_, i) => i !== b), `${F(d[b])} ${D} ${t[b][1]} = ${v[b]} ${km()} per hour.`);
});
const crB: Gen = (r, l) => {
  const { a, b, x, y } = re(() => { const a = int(r, u(26, 48), u(42, 72)) / 2, b = int(r, u(26, 48), u(42, 72)) / 2, x = int(r, 14, 26), y = int(r, 14, 26); return a - b > 0.9 && x !== y && isInt(a * x) && isInt(b * y) ? { a, b, x, y } : undefined; }), sw = half(r), T = (n: string, v: number, t: number) => `Car ${n} goes ${F(v * t)} ${km()} on ${t} ${li()}`, [p, q] = sw ? [T("A", b, y), T("B", a, x)] : [T("A", a, x), T("B", b, y)], hi = sw ? "B" : "A", lo = sw ? "A" : "B";
  return nd(r, l, `${p}. ${q}. ${form(r, `How many more ${km()} per ${one(li())} does car ${hi} go?`, `By how many ${km()} per ${one(li())} is car ${hi} better?`)}`, a - b, [[a, `That is car ${hi} alone.`], [b, `That is car ${lo} alone.`], [a + b, "Subtract the two unit rates, do not add them."], [Math.abs(a * x - b * y) / Math.abs(x - y), "First find the unit rate of each car."], [(a - b) * 2, "That is twice the difference."]], `Car ${hi}: ${F(a * x)} ${D} ${x} = ${F(a)}. Car ${lo}: ${F(b * y)} ${D} ${y} = ${F(b)}. ${F(a)} ${M} ${F(b)} = ${F(a - b)}.`);
};
const crC = retry((r, l) => {
  const t = int(r, 3, 9), s = pick(r, [2, 3, 4, 5, 6]), a = int(r, 8, 34), b = 60 / s, d = Math.abs(a - b); if (d < 2 || a === s || a * t <= b + 1) return undefined;
  const w = pick(r, ["caps", "labels", "screws", "buttons"]), hi = a > b ? "A" : "B", lo = a > b ? "B" : "A", e = Math.abs(a - s) !== d && a !== s ? Math.abs(a - s) : a * t - b, ew = e === a * t - b ? `The ${a * t} are for ${t} minutes, not for one.` : `The ${s} seconds are a time: B makes 60 ${D} ${s} = ${b} per minute.`, o = (m: string, k: number) => `Machine ${m}, by ${k} per minute`; if (e === d) return undefined;
  return pickQ(r, l, `Machine A makes ${a * t} ${w} in ${t} minutes. Machine B needs ${s} seconds for each one. ${form(r, "Which machine is faster?", "Which one makes more in the same time?")}`, o(hi, d), [[o(lo, d), "The difference is right, but it is the other machine."], [o(hi, e), ew], [o(lo, e), ew]], `A: ${a * t} ${D} ${t} = ${a} per minute. B: 60 ${D} ${s} = ${b} per minute.`);
});
const crD = retry((r, l) => {
  const v = Array.from({ length: 4 }, () => 10 * int(r, 12, 78)), a = Array.from({ length: 4 }, () => int(r, 6, 34)), p = v.map((x, i) => x * a[i]), low = half(r), n = shuffled(r, ["Oakton", "Rivertown", "Hillview", "Lakeside"]), b = v.indexOf(low ? Math.min(...v) : Math.max(...v)); if (new Set(v).size < 4 || new Set(a).size < 4 || p.indexOf(low ? Math.min(...p) : Math.max(...p)) === b) return undefined;
  const un = u("square kilometers", "square miles"), o = n.map((x, i) => `${x}: ${cm(p[i])} people, ${a[i]} ${un}`);
  return pickQ(r, l, low ? form(r, `Which town has the fewest people per ${un.slice(0, -1)}?`, `In which town do people have the most space, with the fewest people per ${un.slice(0, -1)}?`) : form(r, `Which town has the most people per ${un.slice(0, -1)}?`, `Which town is the most crowded, with the most people per ${un.slice(0, -1)}?`), o[b], o.map((x, i): TCand => [x, `That is ${v[i]} people per ${un.slice(0, -1)}.`]).filter((_, i) => i !== b), `${cm(p[b])} ${D} ${a[b]} = ${v[b]} people per ${un.slice(0, -1)}.`);
});
const crE: Gen = (r, l) => {
  const { a, b, f, n } = re(() => { const a = int(r, 10, 40) / 100, b = int(r, 4, 20) / 100, n = 5 * int(r, 12, 60), f = (a - b) * n; return a - b > 0.045 && isInt(f * 2) && f >= 4 ? { a, b, f, n } : undefined; }), c = pick(r, [["phone", "minute"], ["scooter", "minute"], ["printing", "page"]]);
  return nd(r, l, `${cap(c[0])} plan A costs ${$(a)} per ${c[1]}. Plan B costs ${$(f)} once and ${$(b)} per ${c[1]}. ${form(r, `For how many ${c[1]}s do both cost the same?`, `After how many ${c[1]}s are the two costs equal?`)}`, n, [[f / a, `B has a price per ${c[1]}, too.`], [f / b, `A is not free: only the difference per ${c[1]} counts.`], [f / (a + b), `Subtract the two prices per ${c[1]}, do not add them.`], [n * 2, "That is twice as many."], [n / 2, "That is half as many."], [n + 10, `A is then ${$((a - b) * 10)} more expensive.`]], `Every ${c[1]} costs ${$(a)} ${M} ${$(b)} = ${$(a - b)} more with A. ${$(f)} ${D} ${$(a - b)} = ${n}.`);
};
const crF: Gen = (r, l) => {
  const { d, a, b, w, v } = re(() => { const d = int(r, 2, 6), a = d * int(r, 9, 14), b = a + d * int(r, 1, 5), w = d * int(r, 2, 6), v = w - ((w * a) / d / b) * d; return at(v, 1) && v > 0.3 ? { d, a, b, w, v } : undefined; }), [n, m] = two(r), t = (w * a) / d;
  return nd(r, l, `${n} walks ${d} ${km()} in ${a} minutes, and ${m} needs ${b} minutes. They start together. ${form(r, `How many ${km()} is ${m} behind when ${n} has walked ${w} ${km()}?`, `${n} has now walked ${w} ${km()}. How many ${km()} is ${m} behind?`)}`, v, [[w - v, `That is how far ${m} has walked.`], [d - (d * a) / b, `That is the distance after ${d} ${km()}, not after ${w}.`], [(b - a) / d, `That is the difference in minutes for 1 ${one(km())}.`], [v + 1, `Find how far ${m} gets in ${t} minutes.`], [v + 0.5, `Find how far ${m} gets in ${t} minutes.`], [w / d, "That is how many times as far it is."]], `${n} needs ${w / d} ${X} ${a} = ${t} minutes. In this time ${m} walks ${t} ${D} ${b} ${X} ${d} = ${F(w - v)}, and ${w} ${M} ${F(w - v)} = ${F(v)}.`);
};

// ======================= 2.1.4 equivalent ratios, word problems (Metric and US) =======================
const MIX: [string, string, string][] = [["fruit punch", "juice", "water"], ["orange paint", "red paint", "yellow paint"], ["plant food", "liquid food", "water"], ["cleaning mix", "vinegar", "water"]];
const erA: Gen = (r, l) => {
  const { a, b, c, v } = re(() => { const a = int(r, 3, 15) / 2, b = int(r, 3, 12), c = int(r, 9, 40), v = (a * c) / b; return !isInt(a) && c % b && at(v) && a !== b ? { a, b, c, v } : undefined; }), [m, p, q] = pick(r, MIX);
  return nd(r, l, `${cap(m)} needs ${F(a)} ${li()} of ${p} for ${b} ${li()} of ${q}. ${form(r, `How many ${li()} of ${p} go with ${c} ${li()} of ${q}?`, `There are ${c} ${li()} of ${q}. How many ${li()} of ${p} are needed?`)}`, v, [[a + c - b, "That adds the same amount to both. A ratio multiplies."], [(b * c) / a, "The two parts are switched."], [a * c, `Divide by ${b}, too.`], [v + a, "That is one mix too much."], [v - a, "That is one mix too little."]], `For 1 ${one(li())} of ${q}, ${F(a)} ${D} ${b} are needed, and ${F(a)} ${X} ${c} ${D} ${b} = ${F(v)}.`);
};
const erB: Gen = (r, l) => {
  const { a, b, k } = re(() => { const [a, b] = co(r, 2, 9), k = int(r, 11, 59) / 10; return !isInt(k) ? { a, b, k } : undefined; }), [m, p, q] = pick(r, MIX), T = (a + b) * k;
  return nd(r, l, form(r, `${cap(p)} and ${q} are mixed ${a}:${b}. How many ${li()} of ${p} are in ${F(T)} ${li()} of the ${m}?`, `${an(m)} has ${p} and ${q} in the ratio ${a}:${b}. ${F(T)} ${li()} are made. How many ${li()} of ${p} are in it?`), a * k, [[b * k, `That is the ${q}.`], [T / a, `Divide by all ${a + b} parts first.`], [T / 2, "The two parts are not equally large."], [k, "That is only one part."], [(T * a) / b, `The whole has ${a} + ${b} = ${a + b} parts, not ${b}.`]], `There are ${a} + ${b} = ${a + b} parts. ${F(T)} ${D} ${a + b} = ${F(k)}, and ${a} ${X} ${F(k)} = ${F(a * k)}.`);
};
const erC: Gen = (r, l) => {
  const { n, k, i } = re(() => { const n = [int(r, 1, 4), int(r, 2, 7), int(r, 3, 9)], k = int(r, 5, 19) / 2; return new Set(n).size === 3 ? { n, k, i: int(r, 0, 2) } : undefined; }), [m, w] = pick(r, [["Concrete", ["cement", "sand", "gravel"]], ["Granola", ["nuts", "raisins", "oats"]], ["Garden soil", ["clay", "sand", "compost"]]] as [string, string[]][]), T = n[0] + n[1] + n[2];
  return nd(r, l, `${m} has ${w[0]}, ${w[1]} and ${w[2]} in the ratio ${n.join(":")}. ${form(r, `How many ${kg()} is a mix with ${F(n[i] * k)} ${kg()} of ${w[i]} in all?`, `A mix has ${F(n[i] * k)} ${kg()} of ${w[i]}. How many ${kg()} is the whole mix?`)}`, T * k, [[n[i] * k * T, `The ${F(n[i] * k)} ${kg()} are ${n[i]} parts, not one.`], [(T - n[i]) * k, `Count the ${w[i]}, too.`], [k, "That is only one part."], [n[i] * k * 3, "The three parts are not equally large."], [(T + 1) * k, "That is one part too many."]].filter(([x]) => Math.abs((x as number) - T * k) > 1e-9) as NC[], `One part is ${F(n[i] * k)} ${D} ${n[i]} = ${F(k)} ${kg()}, and there are ${n.join(" + ")} = ${T} parts: ${T} ${X} ${F(k)} = ${F(T * k)}.`);
};
const erD: Gen = (r, l) => {
  const { a, b, k } = re(() => { const [x, y] = co(r, 2, 11), k = int(r, 21, 98) / 5; return Math.abs(x - y) > 1 && !isInt(k) ? { a: Math.max(x, y), b: Math.min(x, y), k } : undefined; }), [n, m] = two(r), d = (a - b) * k, big = r() < 0.4, z = big ? a : b;
  return nm(r, l, `${n} and ${m} save money in the ratio ${a}:${b}. ${n} has ${$(d)} more than ${m}. ${form(r, `How much does ${big ? n : m} have?`, `How much money is saved by ${big ? n : m}?`)}`, z * k, [[(big ? b : a) * k, `That is the money of ${big ? m : n}.`], [k, "That is only one part."], [(a + b) * k, "That is the money of both."], [(d * z) / (a + b), `The ${$(d)} are ${a - b} parts, not all ${a + b}.`], [d * z, `The ${$(d)} are ${a - b} parts, not one.`]], `The difference is ${a} ${M} ${b} = ${a - b} parts. ${$(d)} ${D} ${a - b} = ${$(k)}, and ${z} ${X} ${$(k)} = ${$(z * k)}.`);
};
const erE: Gen = (r, l) => {
  const { a, b, p, q, v } = re(() => { const a = int(r, 6, 24), b = int(r, 8, 30), [p, q] = co(r, 2, 11), v = (a * q) / p - b; return a !== b && at(v, 1) && v > 1 && v < 60 && a * q !== b * p ? { a, b, p, q, v } : undefined; }), [m, x, y] = pick(r, MIX);
  return nd(r, l, `${an(m)} has ${a} ${li()} of ${x} and ${b} ${li()} of ${y}. ${form(r, `How many ${li()} of ${y} must be added so that the ratio is ${p}:${q}?`, `The ratio should be ${p}:${q}. How many more ${li()} of ${y} are needed?`)}`, v, [[v + b, `That is all of the ${y}. ${b} ${li()} are there already.`], [Math.abs((b * q) / p - a), "The two parts are switched."], [q, `That is a number of the ratio, not of ${li()}.`], [v + p, "Check the new ratio with this amount."], [v - 1, "Check the new ratio with this amount."]], `${a} ${li()} are ${p} parts, so ${q} parts are ${a} ${D} ${p} ${X} ${q} = ${F(v + b)} ${li()}. ${F(v + b)} ${M} ${b} = ${F(v)}.`);
};
const erF: Gen = (r, l) => {
  const { a, b, c, d, n, m, v } = re(() => { const [a, b] = co(r, 2, 7), [c, d] = co(r, 2, 7), n = 5 * int(r, 6, 40), m = (n * b) / a, v = (m * d) / c; return isInt(m) && isInt(v) && b !== c && v < 900 && v !== n ? { a, b, c, d, n, m, v } : undefined; }), w = pick(r, [["fans", "players", "coaches"], ["seeds", "flowers", "trees"], ["coins", "stamps", "badges"], ["novels", "comics", "magazines"]]);
  return nd(r, l, `The ratio of ${w[0]} to ${w[1]} is ${a}:${b}, and the ratio of ${w[1]} to ${w[2]} is ${c}:${d}. ${form(r, `There are ${n} ${w[0]}. How many ${w[2]} are there?`, `How many ${w[2]} belong to ${n} ${w[0]}?`)}`, v, [[m, `That is the number of ${w[1]}.`], [(n * d) / a, `The ${w[0]} are compared with the ${w[1]} first.`], [(n * d) / c, `The second ratio starts with the ${w[1]}, not with the ${w[0]}.`], [(m * c) / d, "The second ratio is turned around."], [v + d, `Check the ratio of ${w[1]} to ${w[2]}.`]], `${n} ${D} ${a} ${X} ${b} = ${m} ${w[1]}, and ${m} ${D} ${c} ${X} ${d} = ${v} ${w[2]}.`);
};

// ======================= 2.2.1 unit rates with fractions (Metric and US) =======================
const DN = [2, 3, 4, 5, 6, 8];
const small = (v: R, d = 12, hi = 40) => nrm(v)[1] <= d && nv(v) < hi;
/** two fractions with a small quotient */
const ab = (f: () => R, g: () => R, d = 12): [R, R] => re(() => { const a = f(), b = g(), v = over(a, b); return small(v, d) && v[1] !== 0 && nv(v) !== 1 && a[1] !== b[1] ? [a, b] : undefined; });
const ufA: Gen = (r, l) => {
  const [a, b] = ab(() => fr(r, DN, 0, 0, 1), () => fr(r, DN, 0, 0, 1)), [s, x, t] = pick(r, [["A turtle walks", me(), "minute"], ["A hiker goes", km(), "hour"], ["A tap fills", li(), "minute"], ["A mower cuts", u("square meters", "square yards"), "second"]]);
  return nf(r, l, form(r, `${s} ${am(a, x)} in ${S(b)} ${t}. How many ${x} is that per ${t}?`, `${s} ${am(a, x)} in ${S(b)} ${t}. What is the unit rate in ${x} per ${t}?`), over(a, b), dSlips(r, a, b), `Divide the ${x} by the time: ${dWhy(a, b)}`);
};
const ufB: Gen = (r, l) => {
  const [a, b] = ab(() => fr(r, DN, 0, 2, 1), () => fr(r, DN, 0, 0, 1)), sw = half(r), [s, x, t] = pick(r, [["A pump moves", li(), "minute"], ["A snail crawls", me(), "hour"], ["A machine digs", me(), "hour"]]), [p, q] = sw ? [b, a] : [a, b], e = (y: R, o: string, z: R) => `${S(y)} ${o} ${S(z)}`, w = sw ? `${t}s per ${one(x)}` : `${x} per ${t}`;
  return tq(l, `${s} ${am(a, x)} in ${S(b)} ${t}. ${form(r, `Which expression is the unit rate in ${w}?`, `How do you calculate the ${w}?`)}`, e(p, D, q), shuffled(r, [[e(q, D, p), `That gives the ${sw ? `${x} per ${t}` : `${t}s per ${one(x)}`}.`], [e(p, X, q), "A unit rate comes from a division."], [e(p, M, q), "A rate compares by dividing, not by subtracting."]] as TCand[]), `For ${w}, divide the ${sw ? `${t}s by the ${x}` : `${x} by the ${t}s`}.`);
};
const ufC: Gen = (r, l) => {
  const [a, b] = ab(() => fr(r, DN, 0, 2, 1), () => fr(r, [3, 4, 5, 6, 8], 0, 0, 1)), s = pick(r, [[kg(), "flour", "a recipe"], [li(), "paint", "a wall"], [kg(), "seed", "a field"], [li(), "water", "a tank"]]);
  return nf(r, l, form(r, `${am(a, s[0])} of ${s[1]} ${nv(a) > 1 ? "are" : "is"} enough for ${S(b)} of ${s[2]}. How many ${s[0]} are needed for all of it?`, `For ${S(b)} of ${s[2]} you need ${am(a, s[0])} of ${s[1]}. How many ${s[0]} do you need for all of it?`), over(a, b), dSlips(r, a, b), `For the whole, divide by ${S(b)}: ${dWhy(a, b)}`);
};
const ufD: Gen = (r, l) => {
  const { a, m, v } = re(() => { const a = fr(r, [2, 3, 4, 5, 8], 0, 1, 1), m = pick(r, [5, 6, 8, 9, 10, 12, 15, 20, 40, 45]), v = over(times(a, Rn(60)), Rn(m)); return small(v, 8) && nv(v) !== 60 ? { a, m, v } : undefined; }), s = pick(r, ["A swimmer goes", "A walker goes", "A canoe goes"]), h = nrm([m, 60]);
  return nf(r, l, `${s} ${am(a, km())} in ${m} minutes. ${form(r, `What is the speed in ${km()} per hour?`, `How many ${km()} is that in one hour?`)}`, v, [[over(a, Rn(m)), "That is the distance in 1 minute."], [times(a, h), `${m} minutes are ${S(h)} hour. Divide by it, do not multiply.`], [times(a, over(Rn(60), Rn(m)), Rn(2)), "That is the distance in 2 hours."], [times(v, [1, 2]), "That is the distance in half an hour."], [times(a, Rn(60)), `The ${S(a)} ${km()} take ${m} minutes, not 1 minute.`], [plus(a, over(Rn(60), Rn(m))), "Multiply, do not add."]], `${m} minutes are ${S(h)} hour. ${dWhy(a, h)}`);
};
const ufE: Gen = (r, l) => {
  const [a, b] = ab(() => fr(r, DN, 0, 0, 1), () => fr(r, [2, 3, 4, 5], 1, 3, 1)), s = pick(r, [["a wall", "paint", li()], ["a lawn", "fertilizer", kg()], ["a mural", "paint", li()]]);
  return nf(r, l, form(r, `${S(a)} of ${s[0]} needs ${am(b, s[2])} of ${s[1]}. How much of ${s[0]} can be done with 1 ${one(s[2])}?`, `With ${am(b, s[2])} of ${s[1]} you finish ${S(a)} of ${s[0]}. Which part of it do you finish with 1 ${one(s[2])}?`), over(a, b), [[over(b, a), `That is how many ${s[2]} all of ${s[0]} needs.`], ...dSlips(r, a, b)], `Divide the part by the ${s[2]}: ${dWhy(a, b)}`);
};
const ufF: Gen = (r, l) => {
  const { a, b, c, d, x, y } = re(() => { const a = fr(r, [2, 3, 4], 1, 4, 1), b = fr(r, [2, 3, 4, 5, 6], 0, 0, 1), c = fr(r, [2, 3, 4], 1, 4, 1), d = fr(r, [2, 3, 4, 5, 6], 0, 0, 1), x = over(a, b), y = over(c, d); return small(x, 4, 20) && small(y, 4, 20) && nv(x) - nv(y) > 0.2 && small(minus(x, y), 6) && b[1] !== d[1] ? { a, b, c, d, x, y } : undefined; }), [n, m] = two(r), sw = half(r), T = (p: string, s: R, t: R) => `${p} runs ${am(s, km())} in ${S(t)} hour`;
  return nf(r, l, `${sw ? T(m, c, d) : T(n, a, b)}. ${sw ? T(n, a, b) : T(m, c, d)}. ${form(r, `How many ${km()} per hour is ${n} faster?`, `By how many ${km()} per hour does ${n} run faster?`)}`, minus(x, y), [[x, `That is the speed of ${n} alone.`], [y, `That is the speed of ${m} alone.`], [minus(a, c), "Find each speed per hour first."], [plus(x, y), "Subtract the two speeds, do not add them."], [over(minus(a, c), b), "The two times are not equal."]].filter(([v]) => nv(v as R) > 0) as RC[], `${n}: ${S(a)} ${D} ${S(b)} = ${S(x)}. ${m}: ${S(c)} ${D} ${S(d)} = ${S(y)}. ${S(x)} ${M} ${S(y)} = ${S(minus(x, y))}.`);
};

// ======================= 2.3.1 do the ratios form a proportion? =======================
const fx = (a: number, b: number) => `${F(a)}/${F(b)}`;
const eqv = (a: XY, b: XY) => Math.abs(a[0] * b[1] - a[1] * b[0]) < 1e-9;
const dpA = retry((r, l) => {
  const [p, q] = co(r, 2, 11), [m, n] = mult(r, 2, 2, 9), A: XY = [p * m, q * m], B: XY = [p * n, q * n], k = int(r, 2, 9), w: [XY, string][] = [[[A[0] + k, A[1] + k], "That adds the same number to both. A proportion multiplies."], [[B[1], B[0]], "The two numbers are switched."], [[B[0], B[1] + q], `The first number is ${X} ${n}, but the second is not.`], [[B[0] + p, B[1]], `The second number is ${X} ${n}, but the first is not.`], [[p * n + 1, q * n + 1], "Both numbers are 1 too great."]];
  return pickQ(r, l, form(r, `Which ratio forms a proportion with ${fx(...A)}?`, `Find the ratio that makes a true proportion with ${fx(...A)}.`), fx(...B), w.filter(([x]) => !eqv(x, A)).map(([x, t]) => [fx(...x), t]), `Both ratios are ${fx(p, q)} in simplest form.`);
});
const dpB = retry((r, l) => {
  const [p, q] = co(r, 2, 9), [m, n] = mult(r, 2, 3, 9), A: XY = [p * m, q * m], yes = half(r), [s, t] = yes ? [p, q] : [p + pick(r, [-1, 1]), q + pick(r, [0, 1])], B: XY = [s * n, t * n], v = fx(p, q), w = fx(s, t), z = fx(p + 1, q + 1), y = fx(p, q + 1); if (s < 2 || s === t || gcd(s, t) > 1 || eqv([s, t], [p + 1, q + 1]) || eqv([s, t], [p, q + 1]) || gcd(p + 1, q + 1) > 1 || gcd(p, q + 1) > 1 || (!yes && eqv(A, B))) return undefined;
  const Y = (x: string) => `Yes, both equal ${x}`, N = (a: string, b: string) => `No, they equal ${a} and ${b}`, ck = `Divide the numbers of each ratio by the same number.`;
  return pickQ(r, l, form(r, `Do ${fx(...A)} and ${fx(...B)} form a proportion?`, `${fx(...A)} and ${fx(...B)}: is this a proportion?`), yes ? Y(v) : N(v, w), yes ? [[Y(z), ck], [N(v, z), ck], [N(y, v), ck]] : [[Y(v), "That is only the first ratio."], [Y(w), "That is only the second ratio."], [N(v, z), ck]], `${fx(...A)} = ${v} and ${fx(...B)} = ${w}.`);
});
const dpC = retry((r, l) => {
  const mk = (good: boolean) => { const [p, q] = co(r, 2, 9), [m, n] = mult(r, 2, 2, 8), A: XY = [p * m, q * m], k = pick(r, [1, 2, 3]), B: XY = good ? [p * n, q * n] : pick(r, [[A[0] + k * m, A[1] + k * m], [p * n, q * (n + 1)], [q * n, p * n], [p * n + 1, q * n]] as XY[]); return { A, B, t: `${fx(...A)} = ${fx(...B)}` }; }, g = mk(true), w = [mk(false), mk(false), mk(false)]; if (w.some((x) => eqv(x.A, x.B))) return undefined;
  const cr = ({ A, B }: { A: XY; B: XY }) => `${A[0]} ${X} ${B[1]} = ${A[0] * B[1]}, but ${A[1]} ${X} ${B[0]} = ${A[1] * B[0]}.`;
  return pickQ(r, l, form(r, "Use cross products. Which proportion is true?", "Which of these is a true proportion?"), g.t, w.map((x) => [x.t, cr(x)]), `${g.A[0]} ${X} ${g.B[1]} = ${g.A[0] * g.B[1]}, and ${g.A[1]} ${X} ${g.B[0]} = ${g.A[1] * g.B[0]}.`);
});
const dpD = retry((r, l) => {
  const [p, q] = co(r, 3, 13), A: XY = [p / 2, q], ms = some(r, [0.5, 1.5, 2, 2.5, 3, 4, 5], 4), g = ms.slice(0, 3).map((m): XY => [A[0] * m, A[1] * m]), k = pick(r, [1, 2]), b = pick(r, [[A[0] + k, A[1] + k], [A[0] * ms[3], A[1] * ms[3] + 1], [A[1], A[0]]] as XY[]), R2 = (x: XY) => `${F(x[0])}:${F(x[1])}`; if (p % 2 === 0 || eqv(b, A) || g.some((x) => !at(x[0]) || !at(x[1]))) return undefined;
  return pickQ(r, l, form(r, `Which ratio does NOT form a proportion with ${R2(A)}?`, `Three of these ratios form a proportion with ${R2(A)}. Which one does not?`), R2(b), g.map((x, i) => [R2(x), `This one does: both numbers are ${X} ${F(ms[i])}.`]), `${F(A[0])} ${X} ${F(b[1])} = ${dec([Math.round(A[0] * b[1] * 1e4), 1e4])}, but ${F(A[1])} ${X} ${F(b[0])} = ${dec([Math.round(A[1] * b[0] * 1e4), 1e4])}.`);
});
const dpE = retry((r, l) => {
  const a = fr(r, [2, 3, 4, 5, 6, 8], 0, 1, 1), b = fr(r, [2, 3, 4, 5, 6, 8], 0, 1, 1), v = over(a, b), n = int(r, 1, 3), G: XY = [v[0] * n, v[1] * n], k = v[0] * v[1]; if (a[1] === b[1] || v[0] === v[1] || v[0] > 20 || v[1] > 20 || k < 6) return undefined;
  const w: [XY, string][] = [[[G[1], G[0]], "The two numbers are switched."], [[a[0], b[0]], "That compares only the numerators."], [[a[1], b[1]], "That compares only the denominators."], [[G[0] + 1, G[1] + 1], "Both numbers are 1 too great."], [[a[0] * b[0], a[1] * b[1]], "That is the product of the fractions, not their ratio."]], t = ([x, y]: XY) => `${x}:${y}`;
  return pickQ(r, l, form(r, `Which ratio of whole numbers forms a proportion with ${S(a)} : ${S(b)}?`, `${S(a)} : ${S(b)} is a ratio of fractions. Which ratio of whole numbers is equal to it?`), t(G), w.filter(([x]) => !eqv(x, G)).map(([x, s]) => [t(x), s]), `Divide the fractions: ${S(a)} ${D} ${S(b)} = ${S(v)}${n > 1 ? `, and ${t(G)} has the same value` : ""}.`);
});
const canP = (l: number[]) => [[0, 1, 2, 3], [0, 2, 1, 3], [0, 3, 1, 2]].some(([a, b, c, d]) => Math.abs(l[a] * l[b] - l[c] * l[d]) < 1e-9);
const dpF = retry((r, l) => {
  const mk = () => { const [p, q] = co(r, 2, 9), [m, n] = mult(r, 2, 2, 7); return [p * m, q * m, p * n, q * n].sort((a, b) => a - b); }, g = mk(), w = [0, 1, 2].map(() => { const x = mk(), i = int(r, 0, 3); x[i] += pick(r, [-1, 1, 2]); return x.sort((a, b) => a - b); }), t = (x: number[]) => x.join(", "); if ([g, ...w].some((x) => new Set(x).size < 4) || w.some(canP)) return undefined;
  return pickQ(r, l, form(r, "Which four numbers can be put in an order that makes a proportion?", "With which four numbers can you build a true proportion?"), t(g), w.map((x) => [t(x), `No two products are equal: smallest times greatest is ${x[0] * x[3]}, and the other two make ${x[1] * x[2]}.`]), `${g[0]} ${X} ${g[3]} = ${g[1]} ${X} ${g[2]}, so ${fx(g[0], g[1])} = ${fx(g[2], g[3])}.`);
});

// ======================= 2.3.2 solve proportions =======================
type Pr = [number | string, number | string, number | string, number | string];
const prT = ([a, b, c, d]: Pr) => { const f = (x: number | string) => (typeof x === "number" ? F(x) : x); return `${f(a)}/${f(b)}${NB}=${NB}${f(c)}/${f(d)}`; };
/** a proportion of numbers with x in place i: a/b = c/d */
const solveP = (r: Rnd, l: Level, n: number[], i: number, more: NC[] = []) => {
  const e = [...n] as Pr; e[i] = "x"; const o = [3, 2, 1, 0][i], [j, k] = [0, 1, 2, 3].filter((t) => t !== i && t !== o), v = n[i], [mate, opp] = i % 2 ? [n[i - 1], i === 1 ? n[2] : n[0]] : [n[i + 1], i === 0 ? n[3] : n[1]], same = i < 2 ? n[i + 2] : n[i - 2];
  return nd(r, l, form(r, `Solve the proportion ${prT(e)}. What is x?`, `Which number x makes ${prT(e)} true?`), v, [...more, [same + (mate - (i % 2 ? (i === 1 ? n[2] : n[0]) : i === 0 ? n[3] : n[1])), "That adds the same number. In a proportion both numbers are multiplied."], [(n[o] * n[j]) / n[k], "The wrong numbers are multiplied: go across the equal sign."], [(n[o] * n[k]) / n[j], "The wrong numbers are multiplied: go across the equal sign."], [same + Math.abs(mate - opp), "The difference does not stay the same, but the quotient does."]], `Cross products: ${F(n[o])}x = ${F(n[j])} ${X} ${F(n[k])} = ${F(n[j] * n[k])}, so x = ${F(n[j] * n[k])} ${D} ${F(n[o])} = ${F(v)}.`);
};
const spA: Gen = (r, l) => { const [p, q] = co(r, 3, 13), [m, n] = mult(r, 2, 2, 9); return solveP(r, l, [p * m, q * m, p * n, q * n], pick(r, [0, 2])); };
const spB: Gen = (r, l) => { const [p, q] = co(r, 3, 13), [m, n] = mult(r, 2, 3, 12); return solveP(r, l, [p * m, q * m, p * n, q * n], pick(r, [1, 3])); };
const spC: Gen = (r, l) => { const n = re(() => { const [p, q] = co(r, 2, 12), [m, n] = mult(r, 2, 3, 15), x = [(p * m) / 10, (q * m) / 5, (p * n) / 10, (q * n) / 5]; return x.filter((y) => !isInt(y)).length >= 2 ? x : undefined; }); return solveP(r, l, n, int(r, 0, 3)); };
const spD = retry((r, l) => {
  const [p, q] = co(r, 3, 13), [m, n] = mult(r, 2, 2, 9), N = [p * m, q * m, p * n, q * n], i = int(r, 0, 3), e = [...N] as Pr; e[i] = "x"; const o = 3 - i, [j, k] = [0, 1, 2, 3].filter((t) => t !== i && t !== o), t = (a: number, b: number) => `${a}x = ${b}`;
  return pickQ(r, l, form(r, `Which equation do the cross products of ${prT(e)} give?`, `Multiply across the equal sign in ${prT(e)}. Which equation do you get?`), t(N[o], N[j] * N[k]), [[t(N[j], N[o] * N[k]), `x is multiplied by ${N[o]}, the number across from it.`], [t(N[k], N[o] * N[j]), `x is multiplied by ${N[o]}, the number across from it.`], [t(N[o], N[j] + N[k]), `Multiply ${N[j]} and ${N[k]}, do not add them.`]], `x is across from ${N[o]}, and ${N[j]} is across from ${N[k]}: ${N[j]} ${X} ${N[k]} = ${N[j] * N[k]}.`);
});
const spE: Gen = (r, l) => {
  const { a, b, c, d, k, s } = re(() => { const [p, q] = co(r, 2, 11), [m, n] = mult(r, 2, 2, 9), k = int(r, 2, 9), s = half(r) ? 1 : -1, x = p * m - s * k; return x > 1 && x !== k ? { a: x, b: q * m, c: p * n, d: q * n, k, s } : undefined; }), t = a + s * k, e = `(x ${s > 0 ? "+" : M} ${k})/${b}`.replace(/ /g, NB) + `${NB}=${NB}${fx(c, d)}`;
  return nd(r, l, form(r, `Solve ${e}. What is x?`, `For which x is the proportion ${e} true?`), a, [[t, `That is x ${s > 0 ? "+" : M} ${k}, not x.`], [t + s * k, s > 0 ? `Subtract the ${k} at the end, do not add it.` : `Add the ${k} at the end, do not subtract it.`], [c - s * k, `First find the number across from ${d}.`], [a + 1, "Put it into the proportion to check."], [a - 1, "Put it into the proportion to check."]], `${b} ${X} ${c} ${D} ${d} = ${t}, so x ${s > 0 ? "+" : M} ${k} = ${t} and x = ${a}.`);
};
const spF: Gen = (r, l) => {
  const { a, c, d, v } = re(() => { const a = fr(r, [2, 3, 4, 5, 6], 0, 1, 1), [c, d] = co(r, 3, 14), v = over(times(a, Rn(c)), Rn(d)); return small(v, 12, 15) && d > 3 && nv(v) !== 1 ? { a, c, d, v } : undefined; }), e = half(r) ? `x : ${S(a)} = ${c} : ${d}` : `${c} : ${d} = x : ${S(a)}`;
  return nf(r, l, form(r, `Solve ${e.replace(/ /g, NB)}. What is x?`, `Which x makes the ratios equal: ${e.replace(/ /g, NB)}?`), v, [[over(times(a, Rn(d)), Rn(c)), "The second ratio is turned around."], [times(a, Rn(c)), `Divide by ${d}, too.`], [over(a, Rn(d)), `Multiply by ${c}, too.`], [over(Rn(c), times(a, Rn(d))), `Multiply by ${S(a)}, do not divide by it.`]], `x = ${S(a)} ${X} ${c}/${d} = ${S(v)}.`);
};

// ======================= 2.3.3 solve proportions, word problems (Metric and US) =======================
const swA: Gen = (r, l) => {
  const { a, b, c, v } = re(() => { const a = int(r, 2, 8), b = int(r, 9, 95), c = int(r, 7, 39) / 2, v = (b * c) / a; return at(v, 1) && c % a && b % a && c > a ? { a, b, c, v } : undefined; }), back = r() < 0.35;
  if (back) return nd(r, l, `On a map, ${a} ${ce()} stand for ${b} ${km()}. ${form(r, `How many ${ce()} on the map are ${F(v)} ${km()}?`, `Two towns are ${F(v)} ${km()} apart. How many ${ce()} is that on the map?`)}`, c, [[(v * b) / a, "The two numbers of the scale are switched."], [v / a, `${a} ${ce()} stand for ${b} ${km()}, not for 1.`], [c + 1, `That would be ${F((b * (c + 1)) / a)} ${km()}.`], [c - 1, `That would be ${F((b * (c - 1)) / a)} ${km()}.`], [c * a, `Divide by ${b} and multiply by ${a} only once.`]].filter(([x]) => at(x as number, 1) && at((b * (x as number)) / a)) as NC[], `${a}/${b} = x/${F(v)}, so x = ${a} ${X} ${F(v)} ${D} ${b} = ${F(c)}.`);
  return nd(r, l, `On a map, ${a} ${ce()} stand for ${b} ${km()}. ${form(r, `How many ${km()} are ${F(c)} ${ce()} on the map?`, `Two towns are ${F(c)} ${ce()} apart on it. How many ${km()} is that?`)}`, v, [[b * c, `${b} ${km()} belong to ${a} ${ce()}, not to 1.`], [b + c - a, "That adds the same number to both. A scale multiplies."], [(a * c) / b, "The two numbers of the scale are switched."], [v + b, `That is ${b} ${km()} too much.`], [v - b, `That is ${b} ${km()} too little.`]], `${a}/${b} = ${F(c)}/x, so x = ${b} ${X} ${F(c)} ${D} ${a} = ${F(v)}.`);
};
const WARE: [string, string][] = [["tickets", "for a concert"], ["shirts", "for a team"], ["plants", "for a garden"], ["pizzas", "for a party"]];
const swB = retry((r, l) => {
  const a = int(r, 3, 9), b = int(r, 4, 15), p = int(r, 9, 40) / 2, A = a * p, [w, f] = pick(r, WARE); if (a === b || !isInt(A) || A === b || A === a) return undefined;
  const E = (...x: Pr) => prT(x), good = pick(r, [E(a, A, b, "x"), E(a, b, A, "x"), E(A, a, "x", b)]);
  return pickQ(r, l, `${a} ${w} ${f} cost $${A}. ${form(r, `Which proportion gives the cost x of ${b} ${w}, in dollars?`, `${b} ${w} cost x dollars. Which proportion is right?`)}`, good, [[E(a, A, "x", b), `The ${b} ${w} belong where the ${a} ${w} are.`], [E(a, "x", b, A), `The $${A} belong to the ${a} ${w}, not to the ${b}.`], [E(a, "x", A, b), "The two ratios must compare the same things in the same order."], [E(A, b, a, "x"), "The two ratios must compare the same things in the same order."]], `Both ratios compare the ${w} and the dollars in the same way.`);
});
const swC: Gen = (r, l) => {
  const { h, s, S1, v } = re(() => { const h = int(r, u(8, 30), u(24, 70)) / 10, s = int(r, u(6, 20), u(36, 80)) / 10, k = int(r, 25, 120) / 10; return !isInt(k) && !isInt(h) && h !== s && at(h * k, 1) && at(s * k, 1) && h * k > 4 ? { h, s, S1: s * k, v: h * k } : undefined; }), un = u("meters", "feet"), t = pick(r, ["tree", "tower", "flagpole", "house"]), n = pick(r, ["pole", "fence post", "sign"]);
  return nd(r, l, `A ${n} is ${F(h)} ${un} high and has a shadow of ${F(s)} ${un}. ${form(r, `At the same time, the shadow of a ${t} is ${F(S1)} ${un}. How many ${un} high is the ${t}?`, `How high is a ${t} with a shadow of ${F(S1)} ${un} at the same time, in ${un}?`)}`, v, [[S1 + h - s, "The difference does not stay the same, but the quotient does."], [(S1 * s) / h, "The height and the shadow are switched."], [S1 * h, `Divide by the shadow of the ${n}, too.`], [S1 / s, `That is how many times as high the ${t} is.`], [v + h, `That is ${F(h)} ${un} too much.`]].filter(([x]) => at(x as number)) as NC[], `${F(h)}/${F(s)} = x/${F(S1)}, so x = ${F(h)} ${X} ${F(S1)} ${D} ${F(s)} = ${F(v)}.`);
};
const swD: Gen = (r, l) => {
  const { a, b, n, v } = re(() => { const b = pick(r, [40, 50, 60, 80, 120]), a = int(r, 2, 9), n = 10 * int(r, 30, 240), v = (a * n) / b; return isInt(v) && n % b && v > 9 ? { a, b, n, v } : undefined; }), [w, k] = pick(r, [["light bulbs", "broken"], ["phones", "scratched"], ["eggs", "cracked"], ["batteries", "empty"]]), back = r() < 0.4;
  return back ? nd(r, l, `A test finds ${a} ${k} ${w} among ${b}. ${form(r, `At the same rate, a delivery has ${v} ${k} ones. How many ${w} are in it?`, `In a delivery ${v} are ${k}, at the same rate. How many ${w} does it have?`)}`, n, [[v * b, `${b} belong to ${a} ${k} ones, not to 1.`], [v + b - a, "That adds the same number to both."], [n + b, `That is ${b} too many.`], [n - b, `That is ${b} too few.`]], `${a}/${b} = ${v}/x, so x = ${b} ${X} ${v} ${D} ${a} = ${cm(n)}.`)
    : nd(r, l, `A test finds ${a} ${k} ${w} among ${b}. ${form(r, `How many ${k} ones do you expect among ${cm(n)} at the same rate?`, `At the same rate, how many of ${cm(n)} ${w} are ${k}?`)}`, v, [[n / b, `That is how many times ${b} fits. Multiply by ${a}, too.`], [n / a, `Only ${a} of ${b} are ${k}.`], [v + a, `That is ${a} too many.`], [v - a, `That is ${a} too few.`], [n - v, `That is how many are not ${k}.`]], `${a}/${b} = x/${cm(n)}, so x = ${a} ${X} ${cm(n)} ${D} ${b} = ${v}.`);
};
const swE: Gen = (r, l) => {
  const { p, a, h, n, need } = re(() => { const p = pick(r, [4, 5, 6, 8]), a = int(r, 5, 25) / 10, n = int(r, 9, 19), need = (a * n) / p, h = Math.ceil(need) + pick(r, [0, 0.5, 1]); return at(need) && !isInt(need) && n % p && h - need > 0.05 ? { p, a, h, n, need } : undefined; }), f = pick(r, ["potatoes", "rice", "beans", "pasta"]), w = who(r);
  return nd(r, l, `A recipe for ${p} people needs ${F(a)} ${kg()} of ${f}. ${form(r, `${w} has ${F(h)} ${kg()} and cooks for ${n} people. How many ${kg()} are left?`, `${w} cooks it for ${n} people and has ${F(h)} ${kg()} of ${f}. How many ${kg()} are left over?`)}`, h - need, [[need, "That is what is needed, not what is left."], [h - a, `That is for ${p} people, not for ${n}.`], [h + need, "Subtract the amount that is needed."], [h - need + 0.1, `Check the amount for ${n} people.`], [h - need + 0.5, `Check the amount for ${n} people.`]], `${F(a)}/${p} = x/${n}, so x = ${F(a)} ${X} ${n} ${D} ${p} = ${F(need)}. ${F(h)} ${M} ${F(need)} = ${F(h - need)}.`);
};
const swF: Gen = (r, l) => {
  const { w, h, W, H } = re(() => { const w = int(r, 6, 20), h = int(r, 4, 15), k = int(r, 11, 39) / 10, W = w * k, H = h * k; return w > h && isInt(W) && at(H, 1) && !isInt(k) ? { w, h, W, H } : undefined; }), v = 2 * (W + H - w - h), t = pick(r, ["photo", "drawing", "poster"]);
  return nd(r, l, `A ${t} is ${w} ${ce()} wide and ${h} ${ce()} high. It is enlarged to a width of ${W} ${ce()}. ${form(r, "How much longer does its perimeter become?", "By how much does the perimeter grow?")}`, v, [[W + H - w - h, "A perimeter has every side twice."], [2 * (W + H), "That is the new perimeter, not the change."], [2 * (W - w), "The height grows, too."], [4 * (W - w), "The height does not grow by the same amount as the width."], [H, "That is the new height."]].filter(([x]) => Math.abs((x as number) - v) > 1e-9) as NC[], `${w}/${h} = ${W}/x, so the new height is ${h} ${X} ${W} ${D} ${w} = ${F(H)}. The perimeter grows from ${2 * (w + h)} to ${F(2 * (W + H))}, that is by ${F(v)}.`);
};

// ======================= 2.3.4 do the ratios form a proportion, word problems (Metric and US) =======================
const dwA = retry((r, l) => {
  const v = int(r, 5, 15) / 4, cu = u("liters", "cups"), yes = half(r), w = yes ? v : v + pick(r, [-0.5, -0.25, 0.25, 0.5]), b = 2 * int(r, 2, 6), d = 2 * int(r, 3, 9), a = v * b, c = w * d, [n, m] = two(r), t = pick(r, [["lemon", "lemonade"], ["tea bag", "iced tea"], ["orange", "punch"]]); if (b === d || d % b === 0 || w <= 0.2 || isInt(v)) return undefined;
  const Y = (x: number) => `Yes, both have ${F(x)} ${cu} per ${t[0]}`, N = (x: number, y: number) => `No, it is ${F(x)} and ${F(y)} ${cu} per ${t[0]}`, ck = `Divide the ${cu} by the number of ${t[0]}s.`;
  return pickQ(r, l, `${cap(t[1])}: ${n} takes ${F(a)} ${cu} of water for ${b} ${t[0]}s, and ${m} ${F(c)} for ${d}. ${form(r, "Do the two ratios form a proportion?", "Are the two ratios equal?")}`, yes ? Y(v) : N(v, w), yes ? [[Y(v + 0.5), ck], [N(v, v + 0.25), ck], [N(v + 0.5, v), ck]] : [[Y(v), `That is right only for ${n}.`], [Y(w), `That is right only for ${m}.`], [N(w, v), "The two numbers are switched."]], `${n}: ${F(a)} ${D} ${b} = ${F(v)}. ${m}: ${F(c)} ${D} ${d} = ${F(w)}.`);
});
const dwB = retry((r, l) => {
  const v = 2 * int(r, u(22, 15), u(48, 32)), t = some(r, [1.5, 2, 2.5, 3, 3.5, 4.5, 5], 4), d = t.map((x) => v * x), k = pick(r, [-10, 10, -6, 6]), n = shuffled(r, ["The bus", "The van", "The truck", "The car"]), o = n.map((x, i) => `${x}: ${F(d[i] + (i === 0 ? k : 0))} ${km()} in ${t[i]} hours`); d[0] += k; if (!at(d[0] / t[0]) || !isInt(d[0] / t[0] * 100)) return undefined;
  return pickQ(r, l, form(r, "Three of these form a proportion, because the speed is the same. Which one does not fit?", "Compare the ratios of distance to time. Which one is not equal to the other three?"), o[0], o.slice(1).map((x): TCand => [x, `This is ${v} ${km()} per hour, as for two others.`]), `${F(d[0])} ${D} ${t[0]} = ${F(d[0] / t[0])}, but the others go ${v} ${km()} per hour.`);
});
const dwC: Gen = (r, l) => {
  const { a, b, p } = re(() => { const a = int(r, 4, 14), b = int(r, 6, 25), p = int(r, 12, 75) / 20; return b % a && a % b && at(a * p) ? { a, b, p } : undefined; }), w = pick(r, ["pens", "muffins", "stickers", "tiles"]), T = a * p, v = b * p;
  return nm(r, l, form(r, `${a} ${w} cost ${$(T)}. Which price for ${b} ${w} forms a proportion with this?`, `The cost and the number of ${w} are in proportion, and ${a} cost ${$(T)}. What do ${b} cost?`), v, [[T + b - a, `Every one of the ${w} costs ${$(p)}, not $1.`], [T + p, `That is for ${a + 1} ${w}.`], [2 * T, `That is for ${2 * a} ${w}.`], [v + p, `That is for ${b + 1} ${w}.`], [v - p, `That is for ${b - 1} ${w}.`]], `${$(T)} ${D} ${a} = ${$(p)} for one, and ${b} ${X} ${$(p)} = ${$(v)}.`);
};
const dwD = retry((r, l) => {
  const mk = (ok: boolean) => { const p = int(r, 6, 40) / 10, [a, b] = mult(r, 2, 2, 9), q = ok ? p : p + pick(r, [-0.2, 0.2, 0.3, -0.3]); return { a, b, p, q, t: `${a} for ${$(a * p)} and ${b} for ${$(b * q)}` }; }, g = mk(true), w = [mk(false), mk(false), mk(false)], th = pick(r, ["bagels", "bus tickets", "postcards", "apples"]);
  return pickQ(r, l, form(r, `Four shops sell ${th}. In which shop do the two offers form a proportion?`, `Which two offers for ${th} have equal ratios?`), g.t, w.map((x) => [x.t, `One costs ${$(x.p)} in the first offer and ${$(x.q)} in the second.`]), `One costs ${$(g.p)} in both offers.`);
});
const dwE: Gen = (r, l) => {
  const { p, q, k, m } = re(() => { const [x, y] = co(r, 2, 9), k = int(r, 6, 14) / 2, m = int(r, 1, 3); return Math.abs(x - y) > 1 && m + 1 < k && at(x * k, 1) ? { p: Math.max(x, y), q: Math.min(x, y), k, m } : undefined; }), a = p * k, b = q * k, c = p * m, v = q * m, t = pick(r, ["photo", "flag", "tablecloth", "picture"]);
  return nd(r, l, `A ${t} is ${F(a)} ${ce()} long and ${F(b)} ${ce()} wide. ${form(r, `${who(r)} makes it ${c} ${ce()} shorter. How many ${ce()} must be cut off the width, so that the ratio stays the same?`, `Its length is cut by ${c} ${ce()}. By how many ${ce()} must the width be cut to keep the ratio?`)}`, v, [[c, "The same cut on both sides changes the ratio."], [b - v, "That is the new width, not the part that is cut off."], [(c * p) / q, "The length and the width are switched."], [v + 1, `Then the width is ${F(b - v - 1)}. Compare the ratios.`], [v + 0.5, `Then the width is ${F(b - v - 0.5)}. Compare the ratios.`]], `${F(a)}/${F(b)} = ${c}/x, so x = ${F(b)} ${X} ${c} ${D} ${F(a)} = ${v}. The new ratio is ${F(a - c)}:${F(b - v)}, as before.`);
};
const dwF = retry((r, l) => {
  const n = [int(r, 2, 8), int(r, 2, 8), int(r, 3, 9)], c = shuffled(r, ["red", "blue", "white", "green"]).slice(0, 3); if (new Set(n).size < 3) return undefined;
  const t = (x: number[]) => x.map((v, i) => `${F(v)} ${c[i]}`).join(", "), m = pick(r, [1.5, 2.5, 3.5, 4.5]), g = n.map((x) => x * m), i = int(r, 0, 2), k = int(r, 2, 5), w: [number[], string][] = [[n.map((x) => x + k), "That adds the same number to all three."], [g.map((x, j) => (j === i ? x + 1 : x)), `The ${c[i]} is not ${X} ${m}, as the other two are.`], [n.map((x, j) => x * (j === i ? m + 1 : m)), `The ${c[i]} is ${X} ${m + 1}, but the other two are ${X} ${m}.`], [[g[1], g[0], g[2]], `The ${c[0]} and the ${c[1]} are switched.`]];
  return pickQ(r, l, form(r, `A color needs ${t(n)} (in ${li()}). Which mix gives the same color?`, `${li()[0].toUpperCase() + li().slice(1)} in a mix: ${t(n)}. In which mix are all three in proportion to it?`), t(g), w.filter(([x]) => !x.every((v, j) => Math.abs(v * n[0] - n[j] * x[0]) < 1e-9)).map(([x, s]) => [t(x), s]), `All three numbers are ${X} ${m}.`);
});

// ======================= y = kx: equations and constants =======================
/** a constant before a letter: "3", "0.75", "3/4 " */
const cf = (k: R, f = false) => { const x = nrm(k), d = dec(x); return x[1] === 1 ? cm(x[0]) : f || d === undefined || d.length > 5 ? `${S(x)}${NB}` : d; };
const E = (k: R, f = false, x = "x", y = "y", b = 0) => `${y} = ${nrm(k)[0] === nrm(k)[1] ? "" : cf(k, f)}${x}${b ? ` ${b > 0 ? "+" : M} ${F(Math.abs(b))}` : ""}`;
/** a constant that is not 1, as a decimal or a fraction */
const kd = (r: Rnd): R => re(() => { const k = nrm([int(r, 3, 95), pick(r, [10, 5, 4, 2])]); return k[1] > 1 && nv(k) > 0.2 && nv(k) < 15 ? k : undefined; });
const kf = (r: Rnd, hi = 11): R => re(() => { const [a, b] = co(r, 2, hi); return b > 2 ? [a, b] as R : undefined; });
const VARS: [string, string][] = [["x", "y"], ["x", "y"], ["t", "d"], ["n", "c"]];

// ======================= 2.4.1 proportional relationships from equations =======================
const NOTP = (r: Rnd, x = "x", y = "y"): TCand[] => { const a = int(r, 2, 14), k = kd(r), b = int(r, 2, 14), c = int(r, 12, 60); return [[E(k, false, x, y, b), `For ${x} = 0, ${y} is ${b}, not 0.`], [E(Rn(a), false, x, y, -b), `For ${x} = 0, ${y} is not 0.`], [`${y} = ${c}/${x}`, `Here ${y} gets smaller when ${x} grows.`], [`${y} = ${x} + ${a}`, `Here ${a} is added. A proportional relationship only multiplies.`], [`${x} + ${y} = ${c}`, `Here ${y} gets smaller when ${x} grows.`]]; };
const peA = retry((r, l) => { const [x, y] = pick(r, VARS), k = half(r) ? kd(r) : kf(r), g = E(k, half(r), x, y); return pickQ(r, l, form(r, `Which equation shows that ${y} is proportional to ${x}?`, `In which equation is there a proportional relationship of ${x} and ${y}?`), g, NOTP(r, x, y), `It has the form ${y} = k${x}: ${y} is always ${x} times the same number.`); });
const peB = retry((r, l) => { const k = kd(r), n = int(r, 3, 12), b = pick(r, NOTP(r)), g: TCand[] = [[E(k), `It has the form y = kx with k = ${cf(k)}.`], [`y = x/${n}`, `It has the form y = kx with k = 1/${n}.`], [E(kf(r), true), "It has the form y = kx: k may be a fraction."], [`y = ${n + 1}x`, `It has the form y = kx with k = ${n + 1}.`]]; return pickQ(r, l, form(r, "Which equation does NOT show a proportional relationship?", "Three equations have the form y = kx. Which one does not?"), b[0], g, b[1]); });
const peC = retry((r, l) => {
  const [a, b] = co(r, 2, 12), c = int(r, 3, 20), [d, e] = co(r, 2, 9), g = pick(r, [[`${a}y = ${b}x`, `Divide by ${a}: y = ${b}/${a} x.`], [`y/x = ${b}`, `Multiply by x: y = ${b}x.`], [`y ${M} ${b}x = 0`, `Add ${b}x: y = ${b}x.`], [`y ${D} ${a} = ${b}x`, `Multiply by ${a}: y = ${a * b}x.`]] as TCand[]);
  return pickQ(r, l, form(r, "Rewrite the equations. In which one is y proportional to x?", "Which of these can be written in the form y = kx?"), g[0], [[`${d}y = ${e}x + ${c}`, `The ${c} is added, so x = 0 does not give y = 0.`], [`xy = ${b * 6}`, "Here y gets smaller when x grows."], [`y ${M} x = ${c}`, `That is y = x + ${c}, and the ${c} is added.`], [`y ${M} ${b}x = ${c}`, `That is y = ${b}x + ${c}, and the ${c} is added.`]], g[1].replace(/\/(\d+) x/, `/$1${NB}x`));
});
const peD = retry((r, l) => {
  if (r() < 0.3) { const a = int(r, 3, 12), b = int(r, 3, 15); return a === b ? undefined : nf(r, l, form(r, `What is the constant of proportionality of y/${a} = ${b}x?`, `Write y/${a} = ${b}x in the form y = kx. What is k?`), Rn(a * b), [[Rn(b), `y is still divided by ${a}.`], [[b, a], `Multiply both sides by ${a}, do not divide.`], [Rn(a + b), `Multiply ${b} by ${a}, do not add.`], [Rn(a * b + a), "That is one time too many."], [Rn(a * b - a), "That is one time too few."]], `Multiply both sides by ${a}: y = ${b} ${X} ${a}x, so k = ${a * b}.`); }
  const [a, b] = co(r, 3, 19), m = pick(r, [1, 1, 2]); return a === 1 ? undefined : nf(r, l, form(r, `What is the constant of proportionality of ${a * m}y = ${b * m}x?`, `Write ${a * m}y = ${b * m}x in the form y = kx. What is k?`), [b, a], [[[a, b], "That is x divided by y. k is y divided by x."], [Rn(b * m), `y stands alone only after dividing by ${a * m}.`], [Rn(a * m), "That is the number of y."], [Rn(Math.abs(b - a) * m), "Divide the two numbers, do not subtract them."]], `Divide both sides by ${a * m}: y = ${b * m}/${a * m}${NB}x, so k = ${S([b, a])}.`);
});
const peE: Gen = (r, l) => {
  const k = int(r, 3, 14), c = int(r, 4, 19), t = int(r, 0, 2), d = kd(r), e = [`y = ${cf(d)}x + b ${M} ${c}`, `y = ${k}(x + ${c}) ${M} b`, `y = ${k}(x ${M} ${c}) + b`][t].replace(/ /g, NB), v = t ? k * c : c;
  return nd(r, l, form(r, `For which number b is ${e} a proportional relationship?`, `Which number b makes y proportional to x in ${e}?`), v, t ? [[c, `${k} multiplies the ${c}, too.`], [k, `Only the part without x must become 0.`], [k + c, `Multiply ${k} by ${c}, do not add.`], [v + k, "That is one time too many."], [v - k, "That is one time too few."]] : [[2 * c, `Then ${c} is left over.`], [c + 1, "Then 1 is left over."], [nv(d) * c, `x = 0 gives b ${M} ${c}, and that must be 0.`], [nv(d), `x = 0 gives b ${M} ${c}, and that must be 0.`]], t ? `For x = 0, y must be 0: ${k} ${X} ${c} = ${v}, so b = ${v}.` : `For x = 0, y must be 0: b ${M} ${c} = 0, so b = ${c}.`);
};
const peF = retry((r, l) => {
  const p = int(r, 3, 19), a = int(r, 5, 25), n = int(r, 3, 9), G: [string, string][] = [[`Every ticket costs $${p}`, `y = ${p}x for x tickets.`], [`A machine makes ${p} toys a minute`, `y = ${p}x for x minutes.`], [`x packs with ${p} cards each`, `y = ${p}x for x packs.`]], B: TCand[] = [[`$${a} to join, then $${n} a game`, `That is y = ${n}x + ${a}, and the $${a} is there at the start.`], [`$${a * 10} saved, $${n} spent a day`, "The money gets less when the days get more."], [`${a * 12} cards shared by x friends`, "More friends mean fewer cards for each one."], [`${who(r)} is ${n} years older than Tom`, `That is y = x + ${n}, and nothing is multiplied.`]], g = pick(r, G);
  return pickQ(r, l, form(r, "Which story has an equation of the form y = kx?", "In which story are the two amounts proportional?"), g[0], B, g[1]);
});

// ======================= tables of x and y =======================
type Cell = number | string;
const tb = (x: Cell[], y: Cell[], h: [string, string] = ["x", "y"], xy = true): CountPic => ({ kind: "rtab", heads: h, rows: [x, y].map((l) => l.map((v) => (typeof v === "number" ? Number(F(v).replace(/,/g, "")) : v))), ...(xy ? { xy: true as const } : {}) });
const TX = (x: number[], y: number[]) => `x: ${x.map(F).join(", ")}; y: ${y.map(F).join(", ")}`;
/** growing numbers for x whose steps are not all equal */
const xsOf = (r: Rnd, n: number, lo: number, hi: number): number[] => re(() => { const l = [...new Set(Array.from({ length: n }, () => int(r, lo, hi)))].sort((a, b) => a - b); return l.length === n && new Set(l.slice(1).map((v, i) => v - l[i])).size > 1 ? l : undefined; });
/** x and y = kx with at most `p` places */
const kt = (r: Rnd, n: number, lo: number, hi: number, f: () => R, p = 1) => re(() => { const k = f(), x = xsOf(r, n, lo, hi), y = x.map((v) => v * nv(k)); return y.every((v) => at(v, p) && v < 1000) && x.some((v, i) => i && v % x[0]) ? { k, x, y, K: nv(k) } : undefined; });

// ======================= 2.4.2 proportional relationships from tables =======================
type TPic = { x: number[]; y: number[]; t: string };
const badT = (r: Rnd, kind: number): TPic & { w: string } | undefined => {
  const x = xsOf(r, 3, 2, 12), k = pick(r, [2, 3, 4, 1.5, 2.5]), b = int(r, 1, 6), y = kind === 0 ? x.map((v) => v * k + b) : kind === 1 ? x.map((v, i) => v * k + (i === 2 ? pick(r, [k, -k, 2]) : 0)) : x.map((v) => v + b * 3);
  const q = y.map((v, i) => v / x[i]); return Math.abs(q[0] - q[1]) < 1e-9 && Math.abs(q[1] - q[2]) < 1e-9 || !y.every((v, i) => at(v, 1) && v > 0 && (!i || v > y[i - 1])) ? undefined : { x, y, t: TX(x, y), w: `${fxy(y, x)}.` };
};
/** "8 ÷ 2 = 4, but 15 ÷ 5 = 3" with the first two columns whose quotients are exact and different */
const fxy = (y: number[], x: number[]) => { const q = y.map((v, i) => v / x[i]), ok = q.map((v) => at(v, 3)), i = 0, j = Math.abs(q[1] - q[0]) > 1e-9 ? 1 : 2, s = (n: number) => (ok[n] ? `${F(y[n])} ${D} ${F(x[n])} = ${F(q[n])}` : `the quotient y ${D} x is ${S(nrm([Math.round(y[n] * 10), Math.round(x[n] * 10)]))} for x = ${F(x[n])}`); return `${ok[i] ? s(i) : cap(s(i))}, but ${s(j)}`; };
const picQ = (r: Rnd, l: Level, q: string, a: { t: string; pic: CountPic }, w: [{ t: string; pic: CountPic }, string][], why: string, ex: Ex = {}) => { const s = new Set([a.t]), c = shuffled(r, w).filter(([o]) => !s.has(o.t) && !!s.add(o.t)).slice(0, 3); return c.length < 3 ? undefined : tq(l, q, a.t, c.map(([o, t]): TCand => [o.t, t]), why, { ...ex, optionPics: Object.fromEntries([[a.t, a.pic], ...c.map(([o]) => [o.t, o.pic])]) }); };
const ptA = retry((r, l) => {
  const g = kt(r, 3, 2, 12, () => pick(r, [Rn(3), Rn(4), Rn(6), [3, 2], [5, 2], [7, 2]] as R[])), w = [badT(r, 0), badT(r, 1), badT(r, 2)]; if (w.some((x) => !x)) return undefined;
  return picQ(r, l, form(r, "Which table shows a proportional relationship?", "In which table is y proportional to x?"), { t: TX(g.x, g.y), pic: tb(g.x, g.y) }, w.map((x) => [{ t: x!.t, pic: tb(x!.x, x!.y) }, x!.w]), `y ${D} x is always ${F(g.K)}.`);
});
const ptB = retry((r, l) => {
  const g = kt(r, 4, 2, 14, () => kd(r)), yes = half(r), y = [...g.y], b = pick(r, [-1, 1]) * pick(r, [0.5, 1]); if (!yes) y[3] += b * g.x[3]; const q = y[3] / g.x[3], o = g.K + (yes ? pick(r, [0.5, 1]) : -b), K = F(g.K); if (o <= 0 || q <= 0 || y[3] <= y[2] || !at(g.K, 2)) return undefined;
  const Y = (v: number) => `Yes, y ${D} x is always ${F(v)}`, N = (v: number, w: number) => `No, y ${D} x is ${F(v)}, then ${F(w)}`, ck = "Divide y by x in every column.";
  return pickQ(r, l, form(r, "Is y proportional to x in this table?", "Does this table show a proportional relationship?"), yes ? Y(g.K) : N(g.K, q), yes ? [[Y(o), ck], [N(g.K, o), ck], [N(o, g.K), ck]] : [[Y(g.K), `The last column is different: ${F(y[3])} ${D} ${g.x[3]} = ${F(q)}.`], [Y(q), "That is only the last column."], [N(g.K, o), ck]], yes ? `${F(y[0])} ${D} ${g.x[0]} = ${K}, and all the other columns give ${K}, too.` : `${F(y[0])} ${D} ${g.x[0]} = ${K}, but ${F(y[3])} ${D} ${g.x[3]} = ${F(q)}.`, { pic: tb(g.x, y) });
});
const ptC: Gen = (r, l) => {
  const g = kt(r, 4, 3, 24, () => kd(r)), up = r() < 0.4, i = int(r, 1, 3), v = up ? g.x[i] : g.y[i], X1: Cell[] = [...g.x], Y1: Cell[] = [...g.y]; (up ? X1 : Y1)[i] = "?";
  return nd(r, l, form(r, "y is proportional to x. Which number is missing?", "Fill the table so that it is proportional. What is missing?"), v, up ? [[g.y[i] - g.y[i - 1] + g.x[i - 1], "That adds the same number to both rows."], [g.y[i] * g.K, `Divide by ${F(g.K)}, do not multiply.`], [g.x[i - 1] * 2 - (g.x[i - 2] ?? 0), "The columns do not go on by the same step."], [v + 1, `${v + 1} ${X} ${F(g.K)} = ${F((v + 1) * g.K)}.`]] : [[g.y[i - 1] + g.x[i] - g.x[i - 1], "That adds the same number to both rows."], [v + g.K, `That is y for x = ${g.x[i] + 1}.`], [v - g.K, `That is y for x = ${g.x[i] - 1}.`], [g.y[i - 1] * 2 - (g.y[i - 2] ?? 0), "The columns do not go on by the same step."]], `${F(g.y[i ? 0 : 1])} ${D} ${g.x[i ? 0 : 1]} = ${F(g.K)}, and ${up ? `${F(g.y[i])} ${D} ${F(g.K)} = ${F(v)}` : `${g.x[i]} ${X} ${F(g.K)} = ${F(v)}`}.`, { pic: tb(X1, Y1) });
};
const ptD = retry((r, l) => {
  const g = kt(r, 4, 2, 15, () => (half(r) ? kd(r) : Rn(int(r, 3, 14)))), i = int(r, 0, 3), y = [...g.y], d = pick(r, [-g.K, g.K, 1, -1]); y[i] += d; if (y.some((v, j) => (j && v <= y[j - 1]) || v <= 0 || !at(v, 1))) return undefined;
  return pickQ(r, l, form(r, "One column does not fit y = kx. Which one?", "Where is a mistake in this proportional table?"), `At x = ${g.x[i]}`, g.x.map((x, j): TCand => [`At x = ${x}`, `${F(y[j])} ${D} ${x} = ${F(g.K)}, as in two other columns.`]).filter((_, j) => j !== i), `The others have y = ${F(g.K)}x, so y must be ${F(g.y[i])} here, not ${F(y[i])}.`, { pic: tb(g.x, y) });
});
/** a table of fractions with y = kx */
const ft = (r: Rnd, n: number) => re(() => { const k = kf(r, 7), x = Array.from({ length: n }, () => (r() < 0.75 ? fr(r, [2, 3, 4, 5, 6], 0, 1, 1) : Rn(int(r, 2, 4)))).sort((a, b) => nv(a) - nv(b)), y = x.map((v) => times(v, k)); return new Set(x.map(nv)).size === n && [...x, ...y].every((v) => v[1] <= 12 && nv(v) < 10) && x.filter((v) => v[1] > 1).length >= 2 && y.some((v) => v[1] > 1) ? { k, x, y } : undefined; });
const ptE: Gen = (r, l) => {
  const g = ft(r, 3), i = int(r, 1, 2), Y1 = g.y.map(S), v = g.y[i]; Y1[i] = "?";
  return nf(r, l, form(r, "y is proportional to x. Find the missing fraction or number.", "This table is proportional. Which value of y is missing?"), v, [[plus(g.y[0], minus(g.x[i], g.x[0])), "That adds the same number to both rows."], [over(g.x[i], g.k), `Multiply x by ${S(g.k)}, do not divide.`], [plus(v, g.y[0]), "That is too much: use y ÷ x of the first column."], [g.k, "That is the constant k, not y."]], `k = ${S(g.y[0])} ${D} ${S(g.x[0])} = ${S(g.k)}, and ${S(g.x[i])} ${X} ${S(g.k)} = ${S(v)}.`, { pic: tb(g.x.map(S), Y1) });
};
const ptF = retry((r, l) => {
  const k = int(r, 3, 24) / 2, x = xsOf(r, 3, 2, 14), b = int(r, 3, 24) / 2, y = x.map((v) => v * k + b); if (b === k || y.some((v) => !at(v, 1))) return undefined; const dx = x[1] - x[0], dy = y[1] - y[0];
  return nd(r, l, form(r, "Which number must be taken from every y to get y = kx?", "Make it proportional: how much less must every y be?"), b, [[k, "That is how much y grows when x grows by 1."], [y[0], "Then the first y is 0, but x is not 0."], [y[0] - x[0], "Look how much y grows when x grows by 1 first."], [b + k, `That is y for x = 1.`], [b + 1, `With ${F(b + 1)}, the quotients y ${D} x are still different.`]], `y grows by ${F(dy)} when x grows by ${dx}, so k = ${F(k)}. ${x[0]} ${X} ${F(k)} = ${F(x[0] * k)}, and ${F(y[0])} is ${F(b)} more.`, { pic: tb(x, y) });
});

// ======================= 2.4.3 the constant of proportionality from a table =======================
const kSl = (x: number, y: number, K: number): NC[] => [[y - x, "Divide y by x, do not subtract."], [x / y, "That is x divided by y. k is y divided by x."], [y, `That is y for x = ${F(x)}, not for x = 1.`], [K * 2, "That is y for x = 2."], [K * 10, "The decimal point is one place too far to the right."], [K / 10, "The decimal point is one place too far to the left."]];
const ckA: Gen = (r, l) => { const g = kt(r, 4, 2, 20, () => kd(r)); return nd(r, l, form(r, "What is the constant of proportionality k?", "y = kx fits this table. What is k?"), g.K, kSl(g.x[0], g.y[0], g.K), `${F(g.y[0])} ${D} ${g.x[0]} = ${F(g.K)}, and the other columns give the same.`, { pic: tb(g.x, g.y) }); };
const HEAD: [string, string, string, string][] = [["Tickets", "Dollars", "dollars", "ticket"], ["Hours", "Dollars", "dollars", "hour"], ["Boxes", "Pens", "pens", "box"], ["Minutes", "Words", "words", "minute"], ["Weeks", "Pages", "pages", "week"]];
const ckB: Gen = (r, l) => {
  const h = pick(r, HEAD), whole = h[2] !== "dollars", g = kt(r, 4, 3, 16, () => (whole ? Rn(int(r, 12, 49)) : nrm([int(r, 13, 99), pick(r, [2, 4, 5])]))), i = int(r, 0, 3);
  return nd(r, l, form(r, `What is the constant, in ${h[2]} per ${h[3]}?`, `Find the constant of proportionality in ${h[2]} per ${h[3]}.`), g.K, [...kSl(g.x[i], g.y[i], g.K).slice(0, 4), [g.x[0], `That is a number of ${h[0].toLowerCase()}.`]], `${F(g.y[i])} ${D} ${g.x[i]} = ${F(g.K)} ${h[2]} per ${h[3]}.`, { pic: tb(g.x, g.y, [h[0], h[1]]) });
};
const kfS = (x: R, y: R, k: R): RC[] => [[over(x, y), "That is x divided by y. k is y divided by x."], [minus(y, x), "Divide y by x, do not subtract."], [minus(x, y), "Divide y by x, do not subtract."], [times(x, y), "Divide y by x, do not multiply."], [times(k, Rn(2)), "That is y for x = 2."], [y, `That is y for x = ${S(x)}, not for x = 1.`]];
const ckC: Gen = (r, l) => { const k = re(() => { const k = kf(r, 13); return k[1] !== 5 ? k : undefined; }), m = xsOf(r, 4, 1, 9), x = m.map((v) => v * k[1]), y = m.map((v) => v * k[0]), i = int(r, 1, 3); return nf(r, l, form(r, "Write the constant of proportionality k as a fraction.", "What is k = y ÷ x in simplest form?"), k, kfS(Rn(x[i]), Rn(y[i]), k), `${fx(y[i], x[i])} = ${S(k)} in simplest form.`, { pic: tb(x, y) }); };
const ckD: Gen = (r, l) => { const g = ft(r, 3), i = g.x.findIndex((v) => v[1] > 1); return nf(r, l, form(r, "The table has fractions. What is the constant k?", "y is proportional to x. What is k in this table?"), g.k, [...kfS(g.x[i], g.y[i], g.k), ...dSlips(r, g.y[i], g.x[i])], `${dWhy(g.y[i], g.x[i])}`, { pic: tb(g.x.map(S), g.y.map(S)) }); };
const ckE: Gen = (r, l) => {
  const k = kf(r, 12), m = xsOf(r, 4, 1, 9), x = m.map((v) => v * k[1]), y = m.map((v) => v * k[0]), i = int(r, 0, 3), v = over(Rn(1), k);
  return nf(r, l, form(r, "Now x is proportional to y: x = ky. What is k?", "Turn it around: x is y times which number?"), v, [[k, "That is for y = kx, the other way around."], [Rn(Math.abs(x[i] - y[i])), "Divide the two numbers, do not subtract them."], [Rn(x[i]), `That is x for y = ${y[i]}, not for y = 1.`], [plus(v, Rn(1)), "That is 1 too much."]], `x ${D} y = ${fx(x[i], y[i])} = ${S(v)}.`, { pic: tb(x, y) });
};
const ckF: Gen = (r, l) => {
  const h = pick(r, HEAD.filter((x) => x[2] !== "dollars" || x[0] === "Hours")), dl = h[2] === "dollars", n = dl ? "Job" : pick(r, ["Table"]), g = kt(r, 4, 3, 15, () => (dl ? nrm([int(r, 25, 60), 2]) : Rn(int(r, 12, 45)))), d = dl ? int(r, 3, 13) / 2 : int(r, 3, 9), less = half(r), v = g.K + (less ? -d : d), T = n === "Job" ? "job" : "table";
  return nd(r, l, form(r, `This is ${T} A. The constant of B is ${F(d)} ${less ? "less" : "greater"}. What is it?`, `B has ${F(d)} ${less ? "fewer" : "more"} ${h[2]} per ${h[3]}. What is its constant?`), v, [[g.K, "That is the constant of A."], [g.K + (less ? d : -d), `B has ${less ? "fewer" : "more"}, not ${less ? "more" : "fewer"}.`], [d, "That is only the difference."], [g.y[0] + (less ? -d : d), `First find the ${h[2]} for one ${h[3]}.`]], `A: ${F(g.y[0])} ${D} ${g.x[0]} = ${F(g.K)}. B: ${F(g.K)} ${less ? M : "+"} ${F(d)} = ${F(v)}.`, { pic: tb(g.x, g.y, [h[0], h[1]]) });
};

// ======================= 2.4.4 write equations from tables =======================
/** wrong equations for y = kx, from the column (x, y) */
const eqW = (k: R, x: number, y: number, f = false, a = "x", b = "y", c = false): TCand[] => { const v = over(Rn(1), k), d = y - x; return [[E(v, f || c, a, b), `That is ${a} divided by ${b}. k is ${b} divided by ${a}.`], [d > 0 ? `${b} = ${a} + ${F(d)}` : `${b} = ${a} ${M} ${F(-d)}`, `That fits only ${a} = ${F(x)}. A proportional relationship multiplies.`], [E(plus(k, Rn(1)), f, a, b), `For ${a} = ${F(x)}, that gives ${F(x * (nv(k) + 1)).slice(0, 7)}.`.replace(/, that gives [\d,.]*\.\d{3,}\./, ", that is too much.")], [E(k, f, b, a), `The letters are switched: ${b} is the greater unknown of the pair.`]].filter(([o]) => o) as TCand[]; };
const weA = retry((r, l) => { const g = kt(r, 4, 2, 15, () => kd(r)), i = int(r, 0, 3); const w = eqW(g.k, g.x[i], g.y[i]).slice(0, 3); return pickQ(r, l, form(r, "Which equation belongs to this table?", "Write an equation for this table. Which one is right?"), E(g.k), w, `${F(g.y[0])} ${D} ${g.x[0]} = ${F(g.K)}, so y is always ${F(g.K)} times x.`, { pic: tb(g.x, g.y) }); });
const LET: [string, string, string, string, string][] = [["Tickets", "Dollars", "t", "d", "$"], ["Cans", "Points", "c", "p", ""], ["Boxes", "Pens", "b", "p", ""], ["Hours", "Dollars", "h", "d", "$"], ["Minutes", "Words", "m", "w", ""]];
const weB = retry((r, l) => {
  const h = pick(r, LET), g = kt(r, 4, 3, 16, () => (h[4] ? kd(r) : Rn(int(r, 6, 48)))), [a, b] = [h[2], h[3]], i = int(r, 0, 3), d = g.y[i] - g.x[i];
  return pickQ(r, l, form(r, `${a} are the ${h[0].toLowerCase()}, ${b} the ${h[1].toLowerCase()}. Which equation fits?`, `Which equation gives the ${h[1].toLowerCase()} ${b} for ${a} ${h[0].toLowerCase()}?`), E(g.k, false, a, b), [[E(g.k, false, b, a), `The two letters are switched: test it with ${g.x[i]} ${h[0].toLowerCase()}.`], [d > 0 ? `${b} = ${a} + ${F(d)}` : `${b} = ${a} ${M} ${F(-d)}`, `That fits only one column. The ${h[0].toLowerCase()} are multiplied.`], [E(plus(g.k, Rn(1)), false, a, b), `That is 1 too much for each of the ${h[0].toLowerCase()}.`]], `${F(g.y[0])} ${D} ${g.x[0]} = ${F(g.K)}, so ${b} is always ${F(g.K)} times ${a}.`, { pic: tb(g.x, g.y, [h[0], h[1]]) });
});
const weC = retry((r, l) => { const k = kf(r, 12), m = xsOf(r, 4, 1, 9), x = m.map((v) => v * k[1]), y = m.map((v) => v * k[0]), i = int(r, 0, 3); return pickQ(r, l, form(r, "The constant is a fraction. Which equation is it?", "Which equation with a fraction belongs to the table?"), E(k, true), eqW(k, x[i], y[i], true).slice(0, 3), `${fx(y[i], x[i])} = ${S(k)}, so y is ${S(k)} of x.`.replace("so y is", nv(k) < 1 ? "so y is" : "so y =").replace(" of x.", nv(k) < 1 ? " of x." : ` ${X} x.`), { pic: tb(x, y) }); });
const weD = retry((r, l) => {
  const g = kt(r, 3, 2, 12, () => pick(r, [[3, 2], [5, 2], [7, 2], [4, 5], [6, 5], Rn(4), Rn(7)] as R[])), o = (y: number[], x = g.x) => ({ t: TX(x, y), pic: tb(x, y) }), i = int(r, 1, 2), w: [ReturnType<typeof o>, string][] = [[o(g.x.map((v) => v + g.y[0] - g.x[0])), `Only x = ${g.x[0]} fits. The others add the same number.`], [o(g.x, g.y), "The rows of x and y are switched."], [o(g.y.map((v, j) => (j === i ? v + g.K : v))), `For x = ${g.x[i]}, y must be ${F(g.y[i])}.`], [o(g.x.map((v) => v * (g.K + 1))), `Here y is ${F(g.K + 1)} times x.`]];
  return picQ(r, l, form(r, `Which table belongs to ${E(g.k)}?`, `You make a table for ${E(g.k)}. Which one is right?`), o(g.y), w.filter(([q]) => /y: (\d[\d.]*)(, \d[\d.]*)+$/.test(q.t)), `${g.x[0]} ${X} ${F(g.K)} = ${F(g.y[0])}, and the other columns fit, too.`);
});
const weE = retry((r, l) => { const g = ft(r, 3), i = g.x.findIndex((v) => v[1] > 1), k = g.k; return pickQ(r, l, form(r, "x and y are fractions here. Which equation fits?", "Which equation gives every y from its x?"), E(k, true), [[E(over(Rn(1), k), true), "That is x divided by y. k is y divided by x."], [E(times(g.x[i], g.y[i]), true), "Divide y by x, do not multiply."], [`y = x ${nv(g.y[i]) > nv(g.x[i]) ? "+" : M} ${S(nrm([Math.abs(minus(g.y[i], g.x[i])[0]), minus(g.y[i], g.x[i])[1]]))}`, "That fits only one column. A proportional relationship multiplies."], [E(plus(k, Rn(1)), true), "That is x too much."]].filter(([o]) => o !== E(k, true) && !/ 0$/.test(o)) as TCand[], `${S(g.y[i])} ${D} ${S(g.x[i])} = ${S(k)}.`, { pic: tb(g.x.map(S), g.y.map(S)) }); });
const weF: Gen = (r, l) => {
  const g = kt(r, 4, 2, 15, () => kd(r)), back = half(r), n = re(() => { const n = 2 * int(r, 12, 60); return at(n * g.K, 1) ? n : undefined; }), y = n * g.K, a = back ? n : y, last = 3;
  return nd(r, l, back ? form(r, `Write the equation. For which x is y = ${F(y)}?`, `The table goes on. Which x belongs to y = ${F(y)}?`) : form(r, `Write the equation. What is y for x = ${n}?`, `The table goes on. Which y belongs to x = ${n}?`), a, back ? [[y * g.K, `Divide by ${F(g.K)}, do not multiply.`], [y - g.y[last] + g.x[last], "That adds the same number to both rows."], [n + 2, `x = ${n + 2} gives ${F((n + 2) * g.K)}.`], [n - 2, `x = ${n - 2} gives ${F((n - 2) * g.K)}.`]] : [[g.y[last] + n - g.x[last], "That adds the same number to both rows."], [n / g.K, `Multiply by ${F(g.K)}, do not divide.`], [y + g.K, `That is y for x = ${n + 1}.`], [y - g.K, `That is y for x = ${n - 1}.`]], `${F(g.y[0])} ${D} ${g.x[0]} = ${F(g.K)}, so ${E(g.k)}. ${back ? `${F(y)} ${D} ${F(g.K)} = ${n}` : `${n} ${X} ${F(g.K)} = ${F(y)}`}.`, { pic: tb(g.x, g.y) });
};

// ======================= graphs =======================
type Gr = { dx: number; dy: number; sx: number; sy: number; k: R; K: number; p: XY[] };
/** points of a line in spaces of the grid, from (0, b), at most 6 spaces wide and high */
const pts = (dx: number, dy: number, sx: number, sy: number, b = 0, a = 0): XY[] => { const p: XY[] = []; for (let i = 0; a + i * dx <= 6 && b + i * dy <= 6; i++) p.push([(a + i * dx) * sx, (b + i * dy) * sy]); return p; };
const gl = (r: Rnd, o: { sx?: number[]; sy?: number[]; d?: XY[] } = {}): Gr => re(() => { const [dx, dy] = pick(r, o.d ?? [[1, 1], [1, 2], [1, 3], [2, 1], [2, 3], [3, 2], [3, 1], [2, 2.5], [1, 1.5]] as XY[]), sx = pick(r, o.sx ?? [1, 2, 4, 5, 10]), sy = pick(r, o.sy ?? [2, 3, 5, 6, 10, 15, 20]), k = nrm([dy * 2 * sy, dx * 2 * sx]), p = pts(dx, dy, sx, sy); return k[1] !== k[0] && p.length > 2 && sx !== sy ? { dx, dy, sx, sy, k, K: nv(k), p } : undefined; });
const pg = (lns: { p: XY[]; n?: string }[], sx: number, sy: number, more: object = {}): CountPic => ({ kind: "plane", x: 6, y: 6, ...(sx > 1 ? { sx } : {}), ...(sy > 1 ? { sy } : {}), lns, ...more });
const gp = (g: Gr, more: object = {}) => pg([{ p: g.p }], g.sx, g.sy, more);
const go = (p: XY[], sx: number, sy: number, more: object = {}) => ({ t: `Graph through ${p.slice(0, 3).map(P).join(", ")}`, pic: pg([{ p }], sx, sy, more) });
/** the nearest point of the line above 0 with numbers of the axes */
const on = (g: Gr): XY => g.p.find(([x, y], i) => i > 0 && isInt(y / g.sy) && isInt(x / g.sx))!;
const BEND: XY[][] = [[[0, 0], [1, 1], [2, 3], [3, 6]], [[0, 0], [1, 3], [2, 5], [4, 6]], [[0, 0], [2, 1], [4, 3], [5, 6]], [[0, 0], [1, 2], [3, 4], [6, 5]]];
const sc = (p: XY[], sx: number, sy: number) => p.map(([x, y]): XY => [x * sx, y * sy]);

// ======================= 2.5.1 identify graphs of proportional relationships =======================
const NL: XY[] = [[1, 1], [1, 2], [2, 1], [2, 3], [3, 2]];
const nline = (r: Rnd, sx: number, sy: number): XY[] => re(() => { const [dx, dy] = pick(r, NL), up = r() < 0.7, b = up ? int(r, 1, 3) : 0, a = up ? 0 : int(r, 1, 2), p = pts(dx, dy, sx, sy, b, a); return p.length > 2 ? p : undefined; });
const igA = retry((r, l) => {
  const g = gl(r, { d: NL, sx: [1, 2, 5], sy: [2, 5, 10] }), b = sc(pick(r, BEND), g.sx, g.sy), n1 = nline(r, g.sx, g.sy), n2 = nline(r, g.sx, g.sy);
  return picQ(r, l, form(r, "Which graph shows a proportional relationship?", "On which graph is y proportional to x?"), go(g.p, g.sx, g.sy), [[go(b, g.sx, g.sy), "It starts at (0, 0), but it is not a straight line."], [go(n1, g.sx, g.sy), `It starts at ${P(n1[0])}, not at (0, 0).`], [go(n2, g.sx, g.sy), `It starts at ${P(n2[0])}, not at (0, 0).`]], "It is a straight line through (0, 0).");
});
const YN = ["Yes: straight through (0, 0)", "No: it misses (0, 0)", "No: it is not straight", "Yes: y always grows"];
const igB: Gen = (r, l) => {
  const g = gl(r, { sx: [1, 2, 5, 10], sy: [2, 4, 5, 10, 20] }), i = int(r, 0, 2), p = i === 0 ? g.p : i === 1 ? nline(r, g.sx, g.sy) : sc(pick(r, BEND), g.sx, g.sy), why = ["It is a straight line, and it goes through (0, 0).", `It is a straight line, but it starts at ${P(p[0])}.`, "It goes through (0, 0), but the steps up are not equal."][i];
  return tq(l, form(r, "Is y proportional to x on this graph? Why?", "Is this relationship proportional? Which reason is right?"), YN[i], shuffled(r, [0, 1, 2, 3].filter((j) => j !== i)).map((j): TCand => [YN[j], j === 3 ? "That is not enough: it must be a straight line through (0, 0)." : j === 0 ? "Check both: the line and the point (0, 0)." : j === 1 ? "The graph does go through (0, 0)." : "All the points are on one straight line."]), why, { pic: pg([{ p }], g.sx, g.sy) });
};
const igC = retry((r, l) => {
  const sx = pick(r, [1, 2, 5]), sy = pick(r, [2, 5, 10]), d = some(r, NL, 3), w = d.map(([a, b]) => go(pts(a, b, sx, sy), sx, sy)), bad = half(r) ? nline(r, sx, sy) : sc(pick(r, BEND), sx, sy);
  return picQ(r, l, form(r, "Which graph is NOT proportional?", "Three graphs show y = kx. Which one does not?"), go(bad, sx, sy), w.map((x) => [x, "This is a straight line through (0, 0)."]), bad[0][0] || bad[0][1] ? `It starts at ${P(bad[0])}, not at (0, 0).` : "It is not a straight line.");
});
const ABN = ["Only line A", "Only line B", "Both lines", "Neither line"];
const igD = retry((r, l) => {
  const sx = pick(r, [1, 2, 5]), sy = pick(r, [2, 5, 10, 20]), i = int(r, 0, 3), good = [i === 0 || i === 2, i === 1 || i === 2], mk = (ok: boolean) => (ok ? pts(...pick(r, NL), sx, sy) : nline(r, sx, sy)), a = mk(good[0]), b = mk(good[1]), e = (p: XY[]) => p[p.length - 1], ov = a.filter((p) => b.some((q) => q[0] === p[0] && q[1] === p[1])).length; if (ov > 1 || Math.hypot((e(a)[0] - e(b)[0]) / sx, (e(a)[1] - e(b)[1]) / sy) < 1.5) return undefined;
  const s = (n: string, p: XY[]) => `Line ${n} starts at ${P(p[0])}`;
  return tq(l, form(r, "Which line shows a proportional relationship?", "For which line is y = kx true?"), ABN[i], shuffled(r, [0, 1, 2, 3].filter((j) => j !== i)).map((j): TCand => [ABN[j], "Check for each line whether it goes through (0, 0)."]), `${s("A", a)}, and ${s("B", b).replace("Line", "line")}.`, { pic: pg([{ p: a, n: "A" }, { p: b, n: "B" }], sx, sy) });
});
const igE = retry((r, l) => {
  const k = kd(r), K = nv(k), [a, b] = mult(r, 2, 4, 24), y = (x: number) => x * K; if (!at(y(a), 1) || !at(y(b), 1)) return undefined;
  const w: [XY, string][] = [[[b, y(a) + b - a], "That adds the same number to both."], [[y(b), b], "The two numbers are switched."], [[b, y(b) + K], `For x = ${b}, that is ${F(K)} too much.`], [[b, y(b) - K], `For x = ${b}, that is ${F(K)} too little.`], [[b, y(b) + b], `Divide y by x and compare with ${P([a, y(a)])}.`]];
  return pickQ(r, l, form(r, `The graph of a proportional relationship goes through ${P([a, y(a)])}. Which point is on it, too?`, `A straight line goes through (0, 0) and ${P([a, y(a)])}. Which other point is on it?`), P([b, y(b)]), w.filter(([[x, z]]) => z > 0 && Math.abs(z - x * K) > 1e-9 && at(z)).map(([p, t]) => [P(p), t]), `${F(y(a))} ${D} ${a} = ${F(K)}, and ${b} ${X} ${F(K)} = ${F(y(b))}.`);
});
const igF = retry((r, l) => {
  const sx = pick(r, [1, 2, 4, 5]), sy = pick(r, [2, 5, 10, 15, 20, 25]), [dx, dy] = pick(r, [[1, 1], [1, 2], [2, 1]] as XY[]), b = int(r, 1, 2), p = pts(dx, dy, sx, sy, b).slice(1); if (p.length < 2) return undefined; const v = b * sy;
  return nd(r, l, form(r, "How far down must the line move to be proportional?", "By how much must every y be less, so that y = kx?"), v, [[b, "Read the numbers on the axis, do not only count spaces."], [p[0][1], `That is y for x = ${p[0][0]}. Go back to x = 0.`], [dy * sy, `That is how much y grows for every ${dx * sx} of x.`], [v + sy, "That is one space too much."], [sy / 2, "That is half a space."], [p[p.length - 1][1], "Go back along the line to x = 0."]], `Go back along the line to x = 0: there y is ${v}, but it must be 0.`, { pic: pg([{ p }], sx, sy) });
});

// ======================= 2.5.2 proportional relationships by graphing =======================
const bgA = retry((r, l) => {
  const i = int(r, 0, 2), k = pick(r, [2, 3, 4, 5, 1.5, 2.5]), x = xsOf(r, 4, 1, 9), b = i ? int(r, 1, 9) : 0, y = x.map((v) => v * k + b); if (i === 2) y[3] += pick(r, [2, 3, k]); if (i === 1 && b === k) return undefined;
  const L0 = (v: number) => `A line from (0,${NB}${F(v)})`, NO = "Not a straight line", o = i === 0 ? L0(0) : i === 1 ? L0(b) : NO, w: TCand[] = [[L0(0), "Compare y ÷ x in the columns."], [L0(b || k), i ? "Go back to x = 0 with equal steps, and look at all four columns." : `For x = 1, y is ${F(k)}. For x = 0, it is 0.`], [L0(b + k), "That is y for x = 1, not for x = 0."], [L0(y[0]), `That is y for x = ${x[0]}, not for x = 0.`], [NO, `y grows by ${F(k)} for every 1 of x, all the time.`]];
  if (i === 2 && new Set([0, b, b + k].map(F)).size < 3) return undefined;
  return pickQ(r, l, form(r, "You graph this table. What do you see?", "Plot the columns as points. What do they show?"), o, i === 2 ? w.slice(0, 3) : i === 0 ? [w[4], w[1], w[3]] : [w[0], w[2], w[4]], i === 0 ? `y ${D} x is always ${F(k)}, so it is proportional.` : i === 1 ? `y grows by ${F(k)} for every 1 of x, and for x = 0 it is ${b}. It is not proportional.` : `At the end, y does not grow by ${F(k)} for every 1 of x. It is not proportional.`, { pic: tb(x, y) });
});
const setT = (p: XY[]) => p.map(P).join(", ");
const bgB = retry((r, l) => {
  const mk = (t: number) => { const k = pick(r, [2, 3, 4, 6, 1.5, 2.5, 3.5]), x = xsOf(r, 3, 2, 12), b = int(r, 1, 6), y = x.map((v, i) => (t === 0 ? v * k : t === 1 ? v * k + b : t === 2 ? v + 2 * b : v * k + (i === 2 ? pick(r, [k, 2]) : 0))); return { p: x.map((v, i): XY => [v, y[i]]), x, y }; }, g = mk(0), w = [mk(1), mk(2), mk(3)]; if ([g, ...w].some((s) => s.y.some((v) => !at(v, 1))) || w.some((s) => s.y.every((v, i) => Math.abs(v * s.x[0] - s.y[0] * s.x[i]) < 1e-9))) return undefined;
  return pickQ(r, l, form(r, "You graph four sets of points. Which set lies on a straight line through (0, 0)?", "Which points show a proportional relationship when you graph them?"), setT(g.p), w.map((s) => [setT(s.p), `${fxy(s.y, s.x)}.`]), `y ${D} x is always ${F(g.y[0] / g.x[0])}.`);
});
const bgC = retry((r, l) => {
  const g = gl(r, { d: [[1, 1], [1, 2], [2, 1], [2, 3], [3, 2]] }), m = int(r, 7, 15), x = m * g.sx, y = x * g.K, q = on(g); if (!at(y, 1)) return undefined; const w: [XY, string][] = [[[x, x + q[1] - q[0]], "That adds the same number to both."], [[y, x], "The two numbers are switched."], [[x, y + g.sy], `For x = ${x}, that is ${g.sy} too much.`], [[x, y - g.sy], `For x = ${x}, that is ${g.sy} too little.`]];
  return pickQ(r, l, form(r, "The dots are on y = kx. Which point fits, too?", "Which other point shows the same proportional relationship?"), P([x, y]), w.filter(([[a, b]]) => b > 0 && Math.abs(b - a * g.K) > 1e-9 && at(b, 2)).map(([p, t]) => [P(p), t]), `The dot ${P(q)} gives k = ${q[1]} ${D} ${q[0]}${at(g.K) ? ` = ${F(g.K)}` : ""}, and ${q[1]} ${X} ${x} ${D} ${q[0]} = ${F(y)}.`, { pic: { kind: "plane", x: 6, y: 6, ...(g.sx > 1 ? { sx: g.sx } : {}), ...(g.sy > 1 ? { sy: g.sy } : {}), pts: g.p.slice(1) } });
});
const bgD = retry((r, l) => {
  const [dx, dy] = pick(r, [[1, 1], [2, 1], [1, 2]] as XY[]), sx = pick(r, [1, 2, 5, 10]), sy = pick(r, [2, 3, 5, 20]), good = some(r, pts(dx, dy, 1, 1).slice(1), 3), bad = re(() => { const x = int(r, 1, 6), y = int(r, 1, 6); return good.some((p) => p[0] === x) || x * dy === y * dx || Math.abs(y - (x * dy) / dx) > 2 ? undefined : [x, y] as XY; }), all = [...good, bad].sort((a, b) => a[0] - b[0]), i = all.indexOf(bad), L4 = ["A", "B", "C", "D"], q = sc(all, sx, sy), K = (dy * sy) / (dx * sx);
  return tq(l, form(r, "One point is not on the graph of y = kx. Which one?", "Three points are proportional. Which point does not fit?"), `Point ${L4[i]}`, L4.map((n, j): TCand => [`Point ${n}`, `${P(q[j])} is on one line with (0, 0) and two other points.`]).filter((_, j) => j !== i), `The other three are on one line with (0, 0)${at(K, 2) ? ` and have y = ${F(K)}x` : ""}. Point ${L4[i]} is ${P(q[i])}.`, { pic: { kind: "plane", x: 6, y: 6, ...(sx > 1 ? { sx } : {}), ...(sy > 1 ? { sy } : {}), pts: q.map(([x, y], j): [number, number, string] => [x, y, L4[j]]) } });
});
const bgE: Gen = (r, l) => {
  const { a, b, K } = re(() => { const K = nv(kd(r)), [a, b] = mult(r, 2, 3, 26); return at(a * K, 1) && at(b * K, 1) ? { a, b, K } : undefined; }), back = r() < 0.4, y = b * K, z = back ? `(b,${NB}${F(y)})` : `(${b},${NB}b)`, A = P([a, a * K]);
  return nd(r, l, form(r, `You plot ${A} and ${z} for a proportional relationship. What is b?`, `${A} and ${z} are on one straight line with (0, 0). Which number is b?`), back ? b : y, back ? [[a + y - a * K, "That adds the same number to both."], [y * K, `Divide by ${F(K)}, do not multiply.`], [b + 1, `x = ${b + 1} gives ${F((b + 1) * K)}.`], [b - 1, `x = ${b - 1} gives ${F((b - 1) * K)}.`]] : [[a * K + b - a, "That adds the same number to both."], [b / K, `Multiply by ${F(K)}, do not divide.`], [y + K, `That is for x = ${b + 1}.`], [y - K, `That is for x = ${b - 1}.`]], `${F(a * K)} ${D} ${a} = ${F(K)}, and ${back ? `${F(y)} ${D} ${F(K)} = ${b}` : `${b} ${X} ${F(K)} = ${F(y)}`}.`);
};
const bgF = retry((r, l) => {
  const k = int(r, 2, 12), yes = r() < 0.4, b = yes ? 0 : int(r, 1, 15), x = [1, 2, 3].map((i) => i * pick(r, [2, 2])), p = x.map((v): XY => [v, v * k + b]), n = who(r), Y = "Yes, the line meets the y-axis at 0", N = (v: number) => `No, the line meets the y-axis at ${v}`, y0 = p[0][1]; if (!yes && b === k) return undefined;
  return pickQ(r, l, `${n} plots ${setT(p)}. ${form(r, "All the points are on one line. Is it proportional?", "The points are on a straight line. Is y proportional to x?")}`, yes ? Y : N(b), yes ? [[N(k), `That is how much y grows when x grows by 1.`], [N(y0), `That is y for x = ${p[0][0]}, not for x = 0.`], [N(2), "Go back from the first point with equal steps."]] : [[Y, "Go back from the first point with equal steps."], [N(k + b), "That is y for x = 1, not for x = 0."], [N(y0), `That is y for x = ${p[0][0]}, not for x = 0.`]], `y grows by ${2 * k} when x grows by 2, so for x = 0 it is ${y0} ${M} ${2 * k} = ${b}.`);
});

// ======================= 2.5.3 write equations from graphs =======================
const egW = (g: Gr, a = "x", b = "y"): TCand[] => { const q = on(g), f = !at(g.K), sp = nrm([g.dy * 2, g.dx * 2]), d = q[1] - q[0]; return [[E(over(Rn(1), g.k), true, a, b).replace(/(\d)\/(\d+)/, "$1/$2"), `That is ${a} divided by ${b}. k is ${b} divided by ${a}.`], ...(nv(sp) !== g.K && sp[0] !== sp[1] ? [[E(sp, f, a, b), "Read the numbers on the axes, do not only count spaces."] as TCand] : []), [d > 0 ? `${b} = ${a} + ${d}` : `${b} = ${a} ${M} ${-d}`, `That fits only the point ${P(q)}. The line goes through (0, 0).`], [E(plus(g.k, Rn(1)), f, a, b), `Test it with the point ${P(q)}: it gives too much.`]]; };
const egWhy = (g: Gr, a = "x", b = "y") => { const q = on(g); return `The line goes through (0, 0) and ${P(q)}, so k = ${q[1]} ${D} ${q[0]}${at(g.K) ? ` = ${F(g.K)}` : ` = ${S(g.k)}`}${a === "x" && b === "y" ? "" : ""}.`; };
const kOk = (g: Gr) => at(g.K) || g.k[1] <= 12;
const egA = retry((r, l) => { const g = gl(r, { d: [[1, 1], [1, 2], [1, 3], [2, 1], [2, 3]] }); return !at(g.K) ? undefined : pickQ(r, l, form(r, "Which equation does this line have?", "Write y = kx for this graph. Which one is right?"), E(g.k), egW(g), egWhy(g), { pic: gp(g) }); });
const AXN: [string, string, string, string][] = [["t", "d", "tickets", "dollars"], ["h", "d", "hours", "dollars"], ["c", "p", "cans", "points"], ["m", "w", "minutes", "words"], ["b", "n", "boxes", "nails"]];
const egB = retry((r, l) => { const h = pick(r, AXN), g = gl(r, { d: [[1, 1], [1, 2], [2, 1], [2, 3]], sx: [1, 2, 4, 5], sy: [6, 10, 12, 20, 25, 30, 50] }); return !at(g.K) || (h[3] !== "dollars" && !isInt(g.K)) ? undefined : pickQ(r, l, form(r, `Which equation gives the ${h[3]} ${h[1]} for ${h[0]} ${h[2]}?`, `${h[0]} are the ${h[2]}, ${h[1]} the ${h[3]}. Which equation fits?`), E(g.k, false, h[0], h[1]), [...egW(g, h[0], h[1]).slice(-2), [E(g.k, false, h[1], h[0]), "The two letters are switched."], [E(over(Rn(1), g.k), true, h[0], h[1]), `That is the ${h[2]} divided by the ${h[3]}, not the other way around.`]], egWhy(g, h[0], h[1]), { pic: gp(g, { xl: h[0], yl: h[1] }) }); });
const egC = retry((r, l) => { const g = gl(r, { d: [[2, 1], [3, 1], [3, 2], [2, 3], [1, 1]], sx: [2, 3, 4, 5, 8, 10], sy: [1, 2, 3, 4, 5, 6] }); return g.k[1] < 2 || g.k[1] > 12 ? undefined : pickQ(r, l, form(r, "The constant k is a fraction. Which equation fits?", "Which equation with a fraction does this line have?"), E(g.k, true), egW(g).map(([o, t]): TCand => [o, t]).filter(([o]) => !/\d\.\d/.test(o)).concat([[E(plus(g.k, Rn(1)), true), "Test it with a point of the line: it gives too much."], [E(nrm([g.k[0] + 1, g.k[1]]), true), "Test it with a point of the line: it gives too much."]]), egWhy(g), { pic: gp(g) }); });
const egD = retry((r, l) => {
  const g = gl(r, { d: [[1, 1], [1, 2], [2, 1], [2, 3], [3, 2]], sx: [1, 2, 4, 5], sy: [2, 3, 5, 6, 10] }), w: [ReturnType<typeof go>, string][] = NL.filter(([a, b]) => a * g.dy !== b * g.dx).map(([a, b]) => { const p = pts(a, b, g.sx, g.sy); return [go(p, g.sx, g.sy), `This line goes through ${P(p[1])}, but the equation does not.`]; }), n = pts(g.dx, g.dy, g.sx, g.sy, 1); if (!at(g.K) || n.length < 3) return undefined;
  w.push([go(n, g.sx, g.sy), `For x = 0, y must be 0, not ${g.sy}.`]);
  return picQ(r, l, form(r, `Which graph of y = kx has the constant k = ${F(g.K)}?`, `You draw the line of ${E(g.k)}. Which graph is right?`), go(g.p, g.sx, g.sy), w, `${on(g)[0]} ${X} ${F(g.K)} = ${on(g)[1]}, so the line goes through ${P(on(g))}.`);
});
const egE = retry((r, l) => {
  const g = gl(r, { d: [[1, 1], [1, 2], [2, 1], [1, 3], [2, 3]] }), h = gl(r, { d: [[1, 1], [1, 2], [2, 1], [1, 3], [2, 3]], sx: [g.sx], sy: [g.sy] }), e = (p: Gr) => p.p[p.p.length - 1]; if (g.K === h.K || !kOk(g) || !kOk(h) || Math.hypot((e(g)[0] - e(h)[0]) / g.sx, (e(g)[1] - e(h)[1]) / g.sy) < 1.5) return undefined;
  const a = half(r), [y, n] = a ? [g, h] : [h, g], f = !at(y.K), T = E(y.k, f);
  return pickQ(r, l, form(r, `Which equation belongs to line ${a ? "A" : "B"}?`, `Two lines, two constants. Which is the equation of line ${a ? "A" : "B"}?`), T, [[E(n.k, !at(n.K)), `That is line ${a ? "B" : "A"}.`], ...egW(y).slice(0, 2), ...egW(y).slice(-1)], egWhy(y), { pic: pg([{ p: g.p, n: "A" }, { p: h.p, n: "B" }], g.sx, g.sy) });
});
const egF = retry((r, l) => {
  const g = gl(r, { d: [[1, 1], [1, 2], [2, 1], [2, 3]] }), t = pick(r, [2, 3, 0.5]), up = t > 1, d = pick(r, [0.5, 1, 1.5, 2, 2.5]), mul = half(r), v = nrm(mul ? times(g.k, up ? Rn(t) : [1, 2]) : plus(g.k, nrm([d * 2, 2]))); if (!at(g.K) || !at(nv(v)) || nv(v) === 1) return undefined;
  const o = mul ? plus(g.k, up ? Rn(t) : [1, 2]) : times(g.k, nrm([d * 2, 2]));
  return pickQ(r, l, mul ? form(r, `Another line is ${up ? (t === 2 ? "twice" : "3 times") : "half"} as steep. What is its equation?`, `A line has ${up ? (t === 2 ? "twice" : "3 times") : "half"} this constant k. Which one is it?`) : form(r, `Another line has a k that is ${F(d)} greater. Which one is it?`, `Which line has a constant that is ${F(d)} more than here?`), E(v), [[E(g.k), "That is the line of the graph."], [E(o), mul ? `Multiply the constant ${F(g.K)}, do not add to it.` : `Add ${F(d)} to the constant ${F(g.K)}, do not multiply.`], [E(g.k, false, "x", "y", mul ? (up ? t : 0.5) : d), "Every proportional line goes through (0, 0), so nothing is added to it."], [E(plus(v, Rn(1))), "Its constant is 1 too great."]].filter(([q]) => q !== "y = x") as TCand[], `Here k = ${on(g)[1]} ${D} ${on(g)[0]} = ${F(g.K)}, and the other line has k = ${F(nv(v))}.`, { pic: gp(g) });
});

// ======================= 2.5.4 interpret graphs (Metric and US) =======================
type St = { t: string; n: string; xl: string; yl: () => string; xs: [string, string]; ys: () => string; sy: () => number[] };
const ST: St[] = [
  { t: "The graph shows a bus trip.", n: "buses", xl: "h", yl: () => u("km", "mi"), xs: ["hour", "hours"], ys: km, sy: () => u([30, 35, 40, 45], [20, 25, 30]) },
  { t: "The graph shows a bike ride.", n: "bikes", xl: "h", yl: () => u("km", "mi"), xs: ["hour", "hours"], ys: km, sy: () => u([7, 8, 9, 12], [5, 6, 7]) },
  { t: "The graph shows a pump.", n: "pumps", xl: "min", yl: () => u("L", "gal"), xs: ["minute", "minutes"], ys: li, sy: () => u([12, 15, 25, 30], [4, 6, 9]) },
  { t: "The graph shows a drill.", n: "drills", xl: "h", yl: () => u("m", "yd"), xs: ["hour", "hours"], ys: me, sy: () => u([3, 4, 6, 9], [3, 4, 5]) },
];
const stG = (r: Rnd, d: XY[] = [[1, 1], [1, 2], [2, 1], [2, 3]], s = pick(r, ST), sy = pick(r, s.sy()), sx = pick(r, [1, 1, 2])) => { const g = re(() => { const [dx, dy] = pick(r, d), k = nrm([dy * sy, dx * sx]), p = pts(dx, dy, sx, sy); return nv(k) !== 1 && at(nv(k), 1) && p.length > 2 ? { dx, dy, sx, sy, k, K: nv(k), p } as Gr : undefined; }); return { s, g, pic: gp(g, { xl: s.xl, yl: s.yl() }) }; };
const hu = (s: St, v: number) => `${F(v)} ${v === 1 ? s.xs[0] : s.xs[1]}`;
const inA = retry((r, l) => {
  const { s, g, pic } = stG(r), q = r() < 0.2 ? g.p[0] : pick(r, g.p.slice(1)), m = (x: number, y: number) => `${F(y)} ${s.ys()} in ${hu(s, x)}`, [x, y] = q; if (x === y && x) return undefined;
  return pickQ(r, l, `${s.t} ${form(r, `What does ${P(q)} mean?`, `What does ${P(q)} tell you?`)}`, m(x, y), [[m(y || 1, x), x ? "The numbers are switched: the time goes across, so it comes first." : "Both numbers of this point are 0."], [m(x + g.sx, y), `At ${hu(s, x + g.sx)}, the line is higher.`], [m(x, y + g.sy), `At ${hu(s, x)}, the line is lower.`], [m(1, y), x > 1 ? `The ${F(y)} ${s.ys()} take ${hu(s, x)}, not 1.` : "The point stands for another time."]], "The first number is the time, the second one is the amount.", { pic });
});
const inB = retry((r, l) => {
  const { s, g, pic } = stG(r), K = g.K, q = on(g); if (K === g.p[1][1] && g.sx * g.dx === 1 && g.p.length < 3) return undefined;
  return pickQ(r, l, `${s.t} ${form(r, "Which point shows the unit rate?", `Which point is for 1 ${s.xs[0]}?`)}`, P([1, K]), [[P([K, 1]), `The time goes across, so 1 ${s.xs[0]} is the first number.`], [P(g.p[g.p.length - 1]), `This point is for ${hu(s, g.p[g.p.length - 1][0])}.`], [P([0, 0]), "This point is the start."], [P([1, 1]), `In 1 ${s.xs[0]}, it is ${F(K)}, not 1.`], [P([1, K + g.sy]), "This point is above the line."]], `${q[1]} ${D} ${q[0]} = ${F(K)}, so in 1 ${s.xs[0]} it is ${F(K)} ${s.ys()}.`, { pic });
});
const inC: Gen = (r, l) => { const { s, g, pic } = stG(r), q = on(g); return nd(r, l, `${s.t} ${form(r, `How many ${s.ys()} per ${s.xs[0]}?`, `Find k in ${s.ys()} per ${s.xs[0]}.`)}`, g.K, [[q[1], `That is for ${hu(s, q[0])}.`], [g.p[g.p.length - 1][1], `That is for ${hu(s, g.p[g.p.length - 1][0])}.`], [g.dy / g.dx, "Read the numbers on the axes, do not only count spaces."], [g.K * 2, `That is for 2 ${s.xs[1]}.`], [g.K / 2, `That is for half ${s.xs[0] === "hour" ? "an" : "a"} ${s.xs[0]}.`], [g.K + g.sy, "That is one space too high."]], `The line goes through ${P(q)}: ${q[1]} ${D} ${q[0]} = ${F(g.K)}.`, { pic }); };
/** two lines of the same story, A steeper or not */
const duo = (r: Rnd) => re(() => { const a = stG(r, [[1, 1], [1, 2], [2, 1], [1, 3], [2, 3]]), b = stG(r, [[1, 1], [1, 2], [2, 1], [1, 3], [2, 3]], a.s, a.g.sy, a.g.sx), e = (g: Gr) => g.p[g.p.length - 1]; return a.g.K === b.g.K || Math.hypot((e(a.g)[0] - e(b.g)[0]) / a.g.sx, (e(a.g)[1] - e(b.g)[1]) / a.g.sy) < 1.5 ? undefined : { s: a.s, a: a.g, b: b.g, pic: pg([{ p: a.g.p, n: "A" }, { p: b.g.p, n: "B" }], a.g.sx, a.g.sy, { xl: a.s.xl, yl: a.s.yl() }) }; });
const inD: Gen = (r, l) => { const { s, a, b, pic } = duo(r), up = a.K > b.K ? "A" : "B", [h, w] = up === "A" ? [a, b] : [b, a], v = h.K - w.K; return nd(r, l, form(r, `How many more ${s.ys()} per ${s.xs[0]} does line ${up} show?`, `Two ${s.n}: how many more ${s.ys()} per ${s.xs[0]} for ${up}?`), v, [[h.K, `That is ${up} alone.`], [w.K, `That is ${up === "A" ? "B" : "A"} alone.`], [h.K + w.K, "Subtract the two unit rates, do not add them."], [v * 2, `That is the difference after 2 ${s.xs[1]}.`], [v / 2, "That is half the difference."]], `${up}: ${on(h)[1]} ${D} ${on(h)[0]} = ${F(h.K)}. The other: ${on(w)[1]} ${D} ${on(w)[0]} = ${F(w.K)}. ${F(h.K)} ${M} ${F(w.K)} = ${F(v)}.`, { pic }); };
const inE: Gen = (r, l) => { const { s, g, pic } = stG(r), n = re(() => { const n = int(r, 13, 29) / 2; return n > 6 * g.sx && at(n * g.K, 1) ? n : undefined; }), y = n * g.K; return nd(r, l, form(r, `It goes on. How many ${s.xs[1]} for ${F(y)} ${s.ys()}?`, `After how many ${s.xs[1]} is it ${F(y)} ${s.ys()}?`), n, [[y / on(g)[1], `Divide by the amount for 1 ${s.xs[0]}, that is ${F(g.K)}.`], [n + 1, `In ${hu(s, n + 1)}, it is ${F((n + 1) * g.K)}.`], [n - 1, `In ${hu(s, n - 1)}, it is ${F((n - 1) * g.K)}.`], [n + 0.5, `In ${hu(s, n + 0.5)}, it is ${F((n + 0.5) * g.K)}.`], [n * 2, "That is twice the time."]], `In 1 ${s.xs[0]}, it is ${on(g)[1]} ${D} ${on(g)[0]} = ${F(g.K)}. ${F(y)} ${D} ${F(g.K)} = ${F(n)}.`, { pic }); };
const inF = retry((r, l) => { const { s, a, b, pic } = duo(r), up = a.K > b.K ? "A" : "B", lo = up === "A" ? "B" : "A", [h, w] = up === "A" ? [a, b] : [b, a], d = h.sy * int(r, 7, 24), th = d / h.K, tw = d / w.K, v = tw - th; if (!at(th, 1) || !at(tw, 1) || v < 1 || tw > 20) return undefined; return nd(r, l, `${form(r, `How many ${s.xs[1]} earlier than ${lo} does ${up} reach ${d} ${s.ys()}?`, `How many ${s.xs[1]} later than ${up} does ${lo} reach ${d} ${s.ys()}?`)}`, v, [[th, `That is the time of ${up}.`], [tw, `That is the time of ${lo}.`], [d / (h.K - w.K), "Find the time of each line first, and then subtract."], [v + 1, "Check the two times."], [v + 0.5, "Check the two times."], [v * 2, "That is twice the difference."]], `${up}: ${d} ${D} ${F(h.K)} = ${F(th)}. ${lo}: ${d} ${D} ${F(w.K)} = ${F(tw)}. ${F(tw)} ${M} ${F(th)} = ${F(v)}.`, { pic }); });

// ======================= 2.5.5 graph a proportional relationship, word problems (Metric and US) =======================
type Sy = { t: (x: number, y: number) => string; xl: string; yl: () => string; xn: string; yn: () => string; a: string };
const SY: Sy[] = [
  { t: (x, y) => `A tap fills ${F(y)} ${li()} in ${x} minutes.`, xl: "min", yl: () => u("L", "gal"), xn: "minutes", yn: li, a: "tap" },
  { t: (x, y) => `A robot goes ${F(y)} ${me()} in ${x} seconds.`, xl: "s", yl: () => u("m", "yd"), xn: "seconds", yn: me, a: "robot" },
  { t: (x, y) => `${x} bags weigh ${F(y)} ${kg()}.`, xl: "bags", yl: () => u("kg", "lb"), xn: "bags", yn: kg, a: "bag" },
];
const gwG = (r: Rnd, d: XY[] = [[2, 1], [2, 3], [3, 2], [1, 2], [3, 1], [3, 4]]) => { const s = pick(r, SY), g = re(() => { const [dx, dy] = pick(r, d), sx = pick(r, [1, 2]), sy = pick(r, u([2, 3, 4, 6, 7, 9], [1, 2, 3, 4, 7])), p = pts(dx, dy, sx, sy); return dx * sx > 1 && dx * sx !== dy * sy ? { dx, dy, sx, sy, k: nrm([dy * sy, dx * sx]), K: (dy * sy) / (dx * sx), p } as Gr : undefined; }); return { s, g, q: g.p[1], ax: { xl: s.xl, yl: s.yl() } }; };
const gwA = retry((r, l) => {
  const { s, g, q, ax } = gwG(r), o = (p: XY[]) => go(p, g.sx, g.sy, ax), w: [ReturnType<typeof go>, string][] = [[1, 1], [1, 2], [2, 1], [2, 3], [3, 2], [g.dy, g.dx]].filter(([a, b]) => a * g.dy !== b * g.dx && a <= 3).map(([a, b]) => { const p = pts(a, b, g.sx, g.sy); return [o(p), `This line goes through ${P(p[1] ?? [0, 0])}. Look for ${P(q)}.`]; }); const n = pts(g.dx, g.dy, g.sx, g.sy, 1); if (n.length > 1 && n.length > 2) w.push([o(n), `For 0 ${s.xn} there are 0 ${s.yn()}, so the line starts at 0.`]); if (g.p.length < 3 && g.dx < 3) return undefined;
  return picQ(r, l, `${s.t(...q)} ${form(r, "Which graph fits?", "Which line is it?")}`, o(g.p), w.filter(([x]) => (x.t.match(/\(/g) ?? []).length >= 2), `The line goes through (0, 0) and ${P(q)}.`);
});
const gwB = retry((r, l) => {
  const { s, q, g } = gwG(r), n = int(r, 5, 15), [x, y] = [n * g.sx, n * g.sx * g.K]; if (!at(y, 1) || x % q[0] === 0) return undefined;
  const w: [XY, string][] = [[[y, x], `The ${s.xn} go across, so they come first.`], [[x, q[1] + x - q[0]], "That adds the same number to both."], [[x, y + g.sy], `For ${x} ${s.xn}, that is ${g.sy} ${s.yn()} too much.`], [[x, y - g.sy], `For ${x} ${s.xn}, that is ${g.sy} ${s.yn()} too little.`]];
  return pickQ(r, l, `${s.t(...q)} You graph the ${s.xn} across and the ${s.yn()} up. ${form(r, "Which point is on the line?", "Which of these points do you plot?")}`, P([x, y]), w.filter(([[a, b]]) => b > 0 && Math.abs(b - a * g.K) > 1e-9).map(([p, t]) => [P(p), t]), `${q[1]} ${X} ${x} ${D} ${q[0]} = ${F(y)}.`);
});
const gwC: Gen = (r, l) => {
  const s = pick(r, SY), { x, K } = re(() => { const x = int(r, 3, 12), K = int(r, 12, 98) / 10; return at(x * K, 1) && !isInt(K) ? { x, K } : undefined; });
  return nd(r, l, `${s.t(x, x * K)} ${form(r, `The graph has the ${s.xn} across. Its line goes through (1, y). What is y?`, `You graph it, with the ${s.xn} across. How high is the line above 1, in ${s.yn()}?`)}`, K, [[x / (x * K), `Divide the ${s.yn()} by the ${s.xn}.`], [x * K, `That is above ${x}, not above 1.`], [x * K - x + 1, "Divide, do not subtract."], [K * 2, "That is above 2."], [K + 1, `${x} ${X} ${F(K + 1)} = ${F(x * (K + 1))}.`]], `The point above 1 shows the unit rate: ${F(x * K)} ${D} ${x} = ${F(K)}.`);
};
const ERR = ["Nothing: it is right", "It must start at (0, 0)", "It must be steeper", "It must be less steep"];
const gwD = retry((r, l) => {
  const { s, g, q, ax } = gwG(r, [[2, 1], [2, 3], [1, 2], [3, 2], [1, 1], [2, 2]].slice(0, 5) as XY[]), i = int(r, 0, 3), [dx, dy] = [g.dx, g.dy], z = NL.filter(([a, b]) => (i === 2 ? b * dx < dy * a : b * dx > dy * a)), p = i === 0 ? g.p : i === 1 ? pts(dx, dy, g.sx, g.sy, 1) : z.length ? pts(...pick(r, z), g.sx, g.sy) : []; if (p.length < 3) return undefined;
  return tq(l, `${s.t(...q)} ${form(r, "What is wrong here?", "Which mistake is here?")}`, ERR[i], shuffled(r, [0, 1, 2, 3].filter((j) => j !== i)).map((j): TCand => [ERR[j], j === 0 ? `The line must go through (0, 0) and ${P(q)}.` : j === 1 ? "The line does start at (0, 0)." : `Look where the line is above ${q[0]}, and how it goes up.`]), i === 0 ? `The line goes through (0, 0) and ${P(q)}.` : i === 1 ? `For 0 ${s.xn} there are 0 ${s.yn()}.` : `The line must go through ${P(q)}, and there it is too ${i === 2 ? "low" : "high"}.`, { pic: pg([{ p }], g.sx, g.sy, ax) });
});
const gwE: Gen = (r, l) => {
  const s = pick(r, SY), { x, y, n, v } = re(() => { const x = int(r, 3, 9), y = int(r, u(8, 5), u(60, 40)), n = int(r, 10, 26), v = (y * n) / x; return n % x && y % x && at(v, 1) && y !== x ? { x, y, n, v } : undefined; });
  return nd(r, l, `${s.t(x, y)} ${form(r, `The graph must go from 0 to ${n} ${s.xn}. How many ${s.yn()} must the other axis reach?`, `A graph shows it for up to ${n} ${s.xn}. At how many ${s.yn()} does the line end?`)}`, v, [[y * n, `The ${y} ${s.yn()} are for ${x} ${s.xn}, not for 1.`], [y + n - x, "That adds the same number to both."], [(x * n) / y, "The two axes are switched."], [v + y, `That is ${y} ${s.yn()} too much.`], [v - y, `That is ${y} ${s.yn()} too little.`]], `${y} ${D} ${x} ${X} ${n} = ${F(v)}.`);
};
const gwF = retry((r, l) => {
  const s = pick(r, SY.slice(0, 2)), x = some(r, [2, 3, 4, 5, 6, 8, 10], 4), v = x.map((a) => Math.round(a * int(r, 14, 60) / 10)), q = v.map((y, i) => y / x[i]), low = half(r), T = low ? Math.min(...q) : Math.max(...q), b = q.indexOf(T), N = ["A", "B", "C", "D"], un = s.xn; if (new Set(q.map((z) => z.toFixed(4))).size < 4 || q.some((z) => !at(z)) || Math.max(...q) - Math.min(...q) > 2.2 || v.indexOf(low ? Math.min(...v) : Math.max(...v)) === b) return undefined;
  const o = N.map((n, i) => `${cap(s.a)} ${n}: ${v[i]} ${s.yn()} in ${x[i]} ${un}`);
  return pickQ(r, l, form(r, `Four ${s.a}s are graphed, the ${un} across. Which line is the ${low ? "least steep" : "steepest"}?`, `You draw one line for each ${s.a}, with the ${un} across. Which one is the ${low ? "least steep" : "steepest"}?`), o[b], o.map((t, i): TCand => [t, `Its line goes through (1,${NB}${F(q[i])}).`]).filter((_, i) => i !== b), `Its line goes through (1,${NB}${F(q[b])}), ${low ? "lower" : "higher"} than all the others.`);
});

// ======================= 2.6.1 write and solve equations for proportional relationships (Metric and US) =======================
const wsA = retry((r, l) => {
  const { a, K } = re(() => { const a = int(r, 3, 12), K = int(r, 13, 90) / 5; return at(a * K) && !isInt(K) ? { a, K } : undefined; }), f = pick(r, FOOD), k = nrm([Math.round(K * 10), 10]), T = a * K, m = (v: number) => $(v).slice(1);
  return pickQ(r, l, `${a} ${kg()} of ${f} cost ${$(T)}. ${form(r, `Which equation gives the cost c of n ${kg()}, in dollars?`, `c is the cost of n ${kg()} in dollars. Which equation is right?`)}`, `c = ${m(K)}n`, [[`n = ${m(K)}c`, "The two letters are switched."], [`c = ${m(T)}n`, `The ${$(T)} are for ${a} ${kg()}, not for 1.`], [`c = n + ${m(T - a)}`, `That fits only ${a} ${kg()}. The price multiplies.`], [`c = ${m(K + 1)}n`, `Check: ${$(T)} ${D} ${a} is less.`]], `${$(T)} ${D} ${a} = ${$(nv(k))} for 1 ${one(kg())}.`);
});
const wsB: Gen = (r, l) => {
  const [s, un, t, tn] = pick(r, [["a train", km(), "t", "hours"], ["a ship", km(), "t", "hours"], ["a pump", li(), "m", "minutes"]]), K = int(r, u(42, 26), u(98, 60)), n = int(r, 5, 19) / 2, v = K * n;
  return nd(r, l, form(r, `The equation d = ${K}${t} gives the ${un} d of ${s} for ${t} ${tn}. For how many ${tn} is d = ${F(v)}?`, `For ${s}, d = ${K}${t}: d are the ${un}, ${t} the ${tn}. After how many ${tn} are there ${F(v)} ${un}?`), n, [[v - K, `Divide by ${K}, do not subtract it.`], [n + 1, `${F(n + 1)} ${X} ${K} = ${F((n + 1) * K)}.`], [n - 1, `${F(n - 1)} ${X} ${K} = ${F((n - 1) * K)}.`], [n + 0.5, `${F(n + 0.5)} ${X} ${K} = ${F((n + 0.5) * K)}.`], [n * 2, "That is twice the time."], [n * 10, "The decimal point is one place too far to the right."]], `${K}${t} = ${F(v)}, so ${t} = ${F(v)} ${D} ${K} = ${F(n)}.`);
};
const wsC: Gen = (r, l) => {
  const { a, K, n } = re(() => { const a = int(r, 3, 9), K = int(r, 23, 75) / 2, n = int(r, 11, 45); return at(a * K, 1) && n % a ? { a, K, n } : undefined; }), w = who(r), T = a * K, V1 = n * K;
  return nd(r, l, `${w} earns ${$(T)} in ${a} hours. The pay p is proportional to the hours h. ${form(r, `Write p = kh. How many hours must ${w} work for ${$(V1)}?`, `Use an equation: for how many hours does ${w} get ${$(V1)}?`)}`, n, [[V1 / T, `That is how many times ${a} hours it is.`], [V1 / a, `Divide by the pay for 1 hour, that is ${$(K)}.`], [n + 2, `${n + 2} hours give ${$((n + 2) * K)}.`], [n - 2, `${n - 2} hours give ${$((n - 2) * K)}.`], [n + a, `That is ${a} hours too many.`]], `k = ${$(T)} ${D} ${a} = ${$(K)}, so p = ${$(K).slice(1)}h. ${$(V1)} ${D} ${$(K)} = ${n}.`);
};
const wsD: Gen = (r, l) => {
  const [a, b] = ab(() => fr(r, [2, 3, 4, 5, 6], 0, 3, 1), () => fr(r, [2, 3, 4, 5, 8], 0, 0, 1)), s = pick(r, [["A conveyor belt moves", me(), "minute"], ["A river flows", km(), "hour"], ["A hose gives", li(), "minute"]]);
  return nf(r, l, `${s[0]} ${am(a, s[1])} in ${S(b)} ${s[2]}. ${form(r, `y = kx gives the ${s[1]} y for x ${s[2]}s. What is k?`, `What is k in y = kx, if y are the ${s[1]} and x the ${s[2]}s?`)}`, over(a, b), [[over(b, a), `That is ${s[2]}s per ${one(s[1])}.`], ...dSlips(r, a, b)], `k is y divided by x: ${dWhy(a, b)}`);
};
const wsE: Gen = (r, l) => {
  const { a, b, n, v } = re(() => { const a = int(r, 12, 60) / 10, b = int(r, 12, 90) / 10, n = int(r, 3, 24) / 2, v = (a * n) / b; return at(v, 1) && Math.abs(a - b) > 0.5 && v > 0.7 && v !== n ? { a, b, n, v } : undefined; }), [f, g] = pick(r, [["apples", "plums"], ["carrots", "peppers"], ["bananas", "grapes"], ["onions", "tomatoes"]]), w = who(r);
  return nd(r, l, `n ${kg()} of ${f} cost c = ${$(a).slice(1)}n dollars, and n ${kg()} of ${g} cost c = ${$(b).slice(1)}n dollars. ${form(r, `How many ${kg()} of ${g} cost as much as ${F(n)} ${kg()} of ${f}?`, `${w} buys ${F(n)} ${kg()} of ${f} and pays the same for ${g}. How many ${kg()} of ${g} is that?`)}`, v, [[a * n, `That is the cost of the ${f}, in dollars.`], [(b * n) / a, "The two prices are switched."], [n, "The two prices per weight are not equal."], [n + a - b, "Divide the cost by the second price, do not add and subtract."], [v + 0.5, `${F(v + 0.5)} ${X} ${$(b)} = ${$((v + 0.5) * b)}.`], [v + 1, `${F(v + 1)} ${X} ${$(b)} = ${$((v + 1) * b)}.`]], `The ${f} cost ${F(n)} ${X} ${$(a)} = ${$(a * n)}. ${$(b).slice(1)}n = ${$(a * n).slice(1)}, so n = ${F(v)}.`);
};
const wsF: Gen = (r, l) => {
  const { T, a, b, K, n } = re(() => { const b = pick(r, [4, 5, 6, 8]), K = int(r, 5, 39) / 2, a = K * b, n = int(r, 9, 40), T = 10 * int(r, 25, 98); return isInt(a) && !isInt(K) && n % b && T - K * (n + b) > 5 ? { T, a, b, K, n } : undefined; }), left = T - K * n;
  return nd(r, l, `A tank holds ${T} ${li()}. It loses ${a} ${li()} in ${b} minutes, always at the same rate. ${form(r, `After how many minutes are ${F(left)} ${li()} left?`, `For how many minutes has it been leaking when ${F(left)} ${li()} are left?`)}`, n, [[left / K, `Divide what is lost, not what is left.`], [T / K, "Then the tank is empty."], [(T - left) / b, `Divide by the loss in 1 minute, that is ${F(K)}.`], [n + b, `Then ${F(T - K * (n + b))} ${li()} are left.`], [n - b, `Then ${F(T - K * (n - b))} ${li()} are left.`]], `It has lost ${T} ${M} ${F(left)} = ${F(T - left)} ${li()}. y = ${F(K)}x gives the loss after x minutes, and ${F(T - left)} ${D} ${F(K)} = ${n}.`);
};

const QZ = {
  ur: Q6(urA, urB, urC, urD, urE, urF), up: Q6(upA, upB, upC, upD, upE, upF), cr: Q6(crA, crB, crC, crD, crE, crF), er: Q6(erA, erB, erC, erD, erE, erF),
  uf: Q6(ufA, ufB, ufC, ufD, ufE, ufF),
  dp: Q6(dpA, dpB, dpC, dpD, dpE, dpF), sp: Q6(spA, spB, spC, spD, spE, spF), sw: Q6(swA, swB, swC, swD, swE, swF), dw: Q6(dwA, dwB, dwC, dwD, dwE, dwF),
  pe: Q6(peA, peB, peC, peD, peE, peF), pt: Q6(ptA, ptB, ptC, ptD, ptE, ptF), ck: Q6(ckA, ckB, ckC, ckD, ckE, ckF), we: Q6(weA, weB, weC, weD, weE, weF),
  ig: Q6(igA, igB, igC, igD, igE, igF), bg: Q6(bgA, bgB, bgC, bgD, bgE, bgF), eg: Q6(egA, egB, egC, egD, egE, egF), in: Q6(inA, inB, inC, inD, inE, inF), gw: Q6(gwA, gwB, gwC, gwD, gwE, gwF),
  ws: Q6(wsA, wsB, wsC, wsD, wsE, wsF),
};
const IM: Record<keyof typeof QZ, IntroPart[]> = {
  ur: I("What is a unit rate?", "A unit rate tells how much belongs to 1: to 1 hour, 1 minute or 1 second. Divide by the time to get the amount for 1. Every rate has two unit rates, one for each direction. Minutes become parts of an hour by dividing by 60. When something is gained and lost at the same time, subtract the two unit rates.", `A machine packs 903 bags in 7 minutes. 903 ${D} 7 = 129, so the unit rate is **129 bags per minute**.`),
  up: I("The price for one", "The unit price is the cost of one piece or of one unit of weight. Divide the total price by the amount, also when the amount is a decimal or a fraction. To compare offers, compare their unit prices, not their totals. In a sale with free pieces, divide by all the pieces you take home.", `9 mugs cost $207. $207 ${D} 9 = $23, so the unit price is **$23 per mug**.`),
  cr: I("Compare rates", "Two rates can only be compared when both belong to the same 1: 1 hour, 1 minute or 1 unit of area. So find both unit rates first, and mind the direction: seconds for one piece are not pieces per second. For a difference, subtract the unit rates. For a fixed price at the start, ask how many pieces make up for it.", `Printer A makes 410 pages in 5 minutes, and printer B makes 602 in 7. A: 410 ${D} 5 = 82. B: 602 ${D} 7 = 86. So **B is faster**.`),
  er: I("Work with equal ratios", "Equivalent ratios come from multiplying both numbers by the same number, never from adding. Think in parts: divide the amount you know by its number of parts to get one part. A total belongs to all the parts together, and a difference belongs to the difference of the parts. With two linked ratios, go from the first thing to the second, and then to the third.", `Cats and dogs are in the ratio 13:17, and there are 390 cats. One part is 390 ${D} 13 = 30, so there are 17 ${X} 30 = **510 dogs**.`),
  uf: I("Rates with fractions", `A unit rate is a division, also with fractions. For the amount per hour, divide the amount by the time. To divide by a fraction, multiply by its reciprocal. Turn mixed numbers into fractions first. Watch what 1 stands for: the amount per hour and the hours per unit are not the same.`, `A drone flies 10/11 of a lap in 1/22 hour. 10/11 ${D} 1/22 = 10/11 ${X} 22 = 20, so it flies **20 laps per hour**.`),
  dp: I("What is a proportion?", "A proportion says that two ratios are equal. There are two ways to test it. First: write both ratios in simplest form and compare them. Second: multiply across the equal sign. If the two cross products are equal, the ratios form a proportion. Adding the same number to both parts of a ratio changes it.", `Do 34/51 and 38/57 form a proportion? 34 ${X} 57 = 1,938, and 51 ${X} 38 = 1,938. The cross products are equal, so **they do**.`),
  sp: I("Find x in a proportion", "In a proportion the two cross products are equal. Multiply the two numbers that are across from each other, and divide by the number across from x. This works wherever x stands, and also with decimals and fractions. If x + 5 stands in the place of x, find the whole place first, and then x. Put your answer back in to check.", `x/340 = 45/51. Cross products: 51x = 340 ${X} 45 = 15,300, so x = 15,300 ${D} 51 = **300**.`),
  sw: I("Write a proportion for a story", "Decide what the two ratios compare, and keep the same order in both: map to ground and map to ground, or people to weight and people to weight. Put x where the unknown number belongs. Then use cross products. At the end, read the question again: sometimes the value of x is only one step on the way.", `17 chairs cost $663. What do 23 cost? 17/663 = 23/x, so x = 663 ${X} 23 ${D} 17 = 897. They cost **$897**.`),
  dw: I("Is it in proportion?", "Two amounts are in proportion when their ratio stays the same. Find the value for one, such as the price of one piece or the speed, for each pair and compare. If both amounts are multiplied by the same number, the ratio stays. If both grow by the same number, it changes. With three amounts, all three must be multiplied by the same number.", `23 seats in 1 row, 69 seats in 3 rows. 69 ${D} 3 = 23, so it is always 23 seats per row, and **the ratios form a proportion**.`),
  pe: I("The form y = kx", "y is proportional to x when y is always x times the same number k. The equation has the form y = kx, and k is the constant of proportionality. It can be a whole number, a decimal or a fraction. Nothing is added or subtracted, so x = 0 always gives y = 0. Sometimes you must rewrite an equation to see its form.", `21y = 42x. Divide both sides by 21: y = 2x. It has the form y = kx, so y is proportional to x, and **k = 2**.`),
  pt: I("Test a table", `In a table of a proportional relationship, y ${D} x is the same in every column. Divide in all the columns: one different quotient is enough to say no. Tables where the same number is added to each x are not proportional. When you know the quotient k, you find a missing y by multiplying and a missing x by dividing.`, `x is 30 and 50, y is 510 and 850. 510 ${D} 30 = 17, and 850 ${D} 50 = 17. So **y is proportional to x**.`),
  ck: I("Find the constant k", `The constant of proportionality k tells how much y belongs to 1 of x. Take any column and divide: k = y ${D} x. The order matters, because x ${D} y is another number. If the quotient does not come out, write it as a fraction in simplest form. In a story, k is the unit rate, such as dollars per ticket.`, `x = 40 belongs to y = 6,800. 6,800 ${D} 40 = 170, so **k = 170**.`),
  we: I("From a table to an equation", `If a table is proportional, its equation is y = kx. Find k = y ${D} x from one column and check it with another one. Then write the equation with the letters of the story: the amount that depends on the other one stands alone. With the equation you can find every other pair: multiply x by k, or divide y by k.`, `h = 30 hours cost d = 1,890 dollars. 1,890 ${D} 30 = 63, so the equation is **d = 63h**.`),
  ig: I("How it looks", "The graph of a proportional relationship is a straight line through the point (0, 0). Both must be true. A straight line that starts higher is not proportional, because then x = 0 does not give y = 0. A curve is not proportional, because its quotients y ÷ x change. All the points of a proportional graph have the same quotient y ÷ x.", `(30, 990) and (40, 1,320) are on a straight line with (0, 0): 990 ${D} 30 = 33, and 1,320 ${D} 40 = 33. **It is proportional**.`),
  bg: I("Graph it and look", "Take each pair x and y as a point: go x across and y up. If all the points lie on one straight line with (0, 0), y is proportional to x. If the line misses (0, 0), or if a point is off the line, it is not. To see where a line starts, go back from a point with equal steps until x is 0.", `Plot (30, 100), (40, 130) and (50, 160). y grows by 30 for every 10. Go back to x = 0: y is 10 there. So **it is not proportional**.`),
  eg: I("From a graph to an equation", "A straight line through (0, 0) has the equation y = kx. Choose a point where the line meets the grid exactly, and read both numbers on the axes. Divide y by x to get k. Do not just count spaces, because one space can stand for 5 or 10. A steeper line has a greater k.", `The line goes through (0, 0) and (30, 1,110). 1,110 ${D} 30 = 37, so the equation is **y = 37x**.`),
  in: I("What a point tells", "Every point of a graph tells a story: the first number is on the axis across, the second on the axis up. The point (0, 0) is the start. The point (1, k) shows the unit rate, because it tells how much belongs to 1. Of two lines, the steeper one has the greater unit rate. To go past the picture, use the unit rate.", `A graph of words typed goes through (30, 2,190). 2,190 ${D} 30 = 73, so the point (1, 73) is on it: **73 words per minute**.`),
  gw: I("From a story to a graph", "First decide what goes across and what goes up. The line starts at (0, 0), because nothing in means nothing out. One more point is enough for the line: take the pair of the story. Then the line shows all the other pairs, too. The height above 1 is the unit rate, and a greater unit rate makes a steeper line.", `30 tickets cost $870. The line goes through (0, 0) and (30, 870). Above 1 it is at 870 ${D} 30 = 29: **$29 per ticket**.`),
  ws: I("Write it, then solve it", `Write the relationship as y = kx. Find k from the pair you know: k = y ${D} x. To find y, multiply x by k. To find x, divide y by k. Say what each letter stands for, so that you do not switch them. If something is used up, work with the amount that is gone.`, `A press prints 1,850 pages in 50 minutes: k = 1,850 ${D} 50 = 37, so y = 37x. For 3,330 pages, x = 3,330 ${D} 37 = **90 minutes**.`),
};
const { CH, CU } = makers(QZ, IM);
export const CHAPTERS: GkChapter[] = [
  CU("2.1.1", "ur"), CU("2.1.2", "up"), CU("2.1.3", "cr"), CU("2.1.4", "er"),
  CU("2.2.1", "uf"),
  CH("2.3.1", "dp"), CH("2.3.2", "sp"), CU("2.3.3", "sw"), CU("2.3.4", "dw"),
  CH("2.4.1", "pe"), CH("2.4.2", "pt"), CH("2.4.3", "ck"), CH("2.4.4", "we"),
  CH("2.5.1", "ig"), CH("2.5.2", "bg"), CH("2.5.3", "eg"), CU("2.5.4", "in"), CU("2.5.5", "gw"),
  CU("2.6.1", "ws"),
];
export { type Gr, gl, go, gp, on, pg, picQ, pts, tb, TX, xsOf };
