// Math mode M9, Grade 7 Topic 3
// ==== Topic 3: Analyze and Solve Percent Problems (Common Core 7.RP.A.3, 7.EE.A.2, 7.EE.B.3). Grade 6 Topic 6 finds a percent of a
// number, the percent and the whole, reads strips, estimates with easy fractions, and does one or two steps with tax, tip, mark-up
// and discount. Topic 3 goes on: percents such as 6 1/4% and 0.6%, percents of two groups together, percent equations and
// proportions with x in every place; coupons compared; the percent of change (up, down, twice, back again), percent error, the
// amount before a change; prices marked up and then down, one discount for two, original prices behind a tax; commission above a
// limit; simple interest, with the rate, the time or the first amount unknown.
// Metric and US, each with its own numbers: 3.4.3 (percent error of measurements). Pictures: `pstrip` and `tdia`. ====
import { type GkChapter, int, pick, type Rnd, shuffled } from "../gk";
import type { IntroPart, Level, Question } from "../course";
import { alt, cm, D, dec, form, type Gen, I, M, makers, nb, re, S, type TCand, tq, u, who, X } from "./shared";
import { $, F, half, isInt, type NC, nu } from "../g6/t05";
import { at, type Ex, names, nd, nm, pickQ, Q6, retry, some } from "./t02";

// ---- small helpers ----
/** a decimal of at most 5 places */
const F5 = (v: number) => dec([Math.round(v * 1e5), 1e5])!;
const P = (v: number) => `${F(v)}%`;
/** a percent as the answer */
const pc = (r: Rnd, l: Level, q: string, v: number, c: NC[], why: string, ex?: Ex) => nu(r, l, q, v, c.filter(([x]) => at(x)), why, { p: true, d: true, ...(ex ? { ex } : {}) });
/** the work: 35% of 140 = 0.35 × 140 = 49 */
const of = (p: number, N: number, m = false) => `${P(p)} of ${m ? $(N) : F(N)} = ${F5(p / 100)} ${X} ${m ? $(N) : F(N)} = ${m ? $((p * N) / 100) : F((p * N) / 100)}`;
const five = (r: Rnd, lo: number, hi: number) => 5 * int(r, lo / 5, hi / 5);
const near = (a: number, b: number) => Math.abs(a - b) < 1e-7;
const THING = ["jacket", "tent", "backpack", "lamp", "skateboard", "guitar", "camera", "suitcase", "desk", "radio"];
/** an estimate as the answer: `ex` is the exact value, and every other option is clearly farther from it */
const cl = (r: Rnd, l: Level, q: string, ex: number, v: number, c: NC[], why: string, sh: (x: number) => string = F, far = 0.14): Question | undefined => {
  const seen = new Set([sh(v)]), e = Math.abs(v - ex), ok = shuffled(r, c).filter(([x]) => x > 0 && Math.abs(x - ex) > Math.max(3 * e, far * ex) && isInt(x * 100) && !seen.has(sh(x)) && !!seen.add(sh(x)));
  const L = ok.filter(([x]) => x < v), H = ok.filter(([x]) => x > v); if (ok.length < 3 || e > 0.08 * ex) return undefined;
  const low = Math.max(3 - H.length, Math.min(L.length, int(r, 0, 3)));
  return tq(l, q, sh(v), [...L.slice(0, low), ...H.slice(0, 3 - low)].map(([x, t]): TCand => [sh(x), t]), why);
};
/** "Coupon A, by $3": which of two is better, and the difference; `less`: the smaller amount wins; `o`: false differences */
const duel = (r: Rnd, l: Level, q: string, [a, x]: [string, number], [b, y]: [string, number], o: NC[], why: string, less = false, more: TCand[] = []) => {
  const d = Math.abs(x - y), w = x > y !== less ? a : b, z = w === a ? b : a, t = (n: string, v: number) => `${n}, by ${$(v)}`; if (d < 0.4) return undefined;
  const good = o.filter(([v]) => v > 0 && at(v) && !near(v, d));
  return pickQ(r, l, q, t(w, d), [[t(z, d), "The difference is right, but it is the other one."], ...more, ...good.flatMap(([v, s]): TCand[] => [[t(w, v), s], [t(z, v), s]])], why);
};
/** a change: "15% increase" */
const chg = (v: number) => `${P(Math.abs(v))} ${v > 0 ? "increase" : "decrease"}`;
/** a percent of change as the answer; false values may be negative */
const cq = (r: Rnd, l: Level, q: string, v: number, c: NC[], why: string) => pickQ(r, l, q, chg(v), ([[-v, v > 0 ? "The new amount is greater, so it is an increase." : "The new amount is smaller, so it is a decrease."], ...c] as NC[]).filter(([x]) => x && at(x, 1)).map(([x, t]): TCand => [chg(x), t]), why);
const upTo = (p: number, up: boolean) => (up ? 100 + p : 100 - p);
const all = (p: number, up: boolean) => `100% ${up ? "+" : M} ${P(p)} = ${P(upTo(p, up))}`;
/** the slips of a whole N from its part a = p% of N */
const ws = (a: number, p: number): NC[] => { const N = (100 * a) / p; return [[(a * p) / 100, `That is ${P(p)} of ${F(a)}. You need the whole, 100%.`], [N - a, "That is only the rest."], [N + a, "The part is already in the whole."], [N * 10, "The decimal point is one place too far to the right."], [N / 10, "The decimal point is one place too far to the left."], [a + p, "A percent cannot be added like a number."]]; };
const wy = (a: number, p: number, m = false) => { const s = m ? $ : F; return `${P(p)} of the whole is ${s(a)}. ${s(a)} ${D} ${F5(p / 100)} = ${s((100 * a) / p)}.`; };

// ======================= 3.1.1 percents of numbers =======================
const pnA: Gen = (r, l) => {
  const { p, N, v } = re(() => { const p = int(r, 101, 989) / 10, N = 10 * int(r, 12, 95), v = (p * N) / 100; return !isInt(p) && N % 100 && isInt(v * 10) ? { p, N, v } : undefined; }), f = Math.floor(p);
  return nd(r, l, form(r, `What number is ${P(p)} of ${N}?`, `Which number is equal to ${P(p)} of ${N}?`), v, [[(f * N) / 100, `That is ${f}% of ${N}. The ${F(p - f)}% is missing.`], [v * 10, "The decimal point is one place too far to the right."], [v / 10, "The decimal point is one place too far to the left."], [N - v, `That is the rest, ${P(100 - p)} of ${N}.`], [((f + 1) * N) / 100, `That is ${f + 1}% of ${N}.`]], `${of(p, N)}.`);
};
const MIX: [number, number][] = [[1, 2], [1, 4], [3, 4], [1, 5], [2, 5], [3, 5], [1, 8]];
const pnB: Gen = (r, l) => {
  const { w, t, n, p, N, v } = re(() => { const w = int(r, 2, 32), [t, n] = pick(r, MIX), p = w + t / n, N = 20 * int(r, 6, 60), v = (p * N) / 100; return isInt(v * 10) ? { w, t, n, p, N, v } : undefined; }), s = `${S([w * n + t, n])}%`;
  return nd(r, l, form(r, `Work out ${s} of ${cm(N)}.`, `How much is ${s} of the number ${cm(N)}?`), v, [[(w * N) / 100, `That is ${w}% of ${cm(N)}. The ${t}/${n}% is missing.`], [((w + n / 10) * N) / 100, `${t}/${n} is ${F(t / n)}, not 0.${n}.`], [v * 10, "The decimal point is one place too far to the right."], [v / 10, "The decimal point is one place too far to the left."], [((w + 1) * N) / 100, `That is ${w + 1}% of ${cm(N)}.`], [((w + t / 10) * N) / 100, `${t}/${n} is ${F(t / n)}, not 0.${t}.`]], `${s} = ${P(p)}, and ${of(p, N)}.`);
};
const pnC: Gen = (r, l) => {
  const { t, n, N, v } = re(() => { const [t, n] = pick(r, [...MIX, [4, 5], [3, 8]] as [number, number][]), N = 100 * int(r, 8, 96), v = (t * N) / n / 100; return isInt(v * 10) && v > 4 ? { t, n, N, v } : undefined; }), d = half(r) && n !== 8, s = d ? P(t / n) : `${t}/${n}%`;
  return nd(r, l, form(r, `What number is ${s} of ${cm(N)}?`, `Find ${s} of the number ${cm(N)}.`), v, [[v * 100, `That is ${d ? F(t / n) : `${t}/${n}`} of ${cm(N)}, not ${s} of it.`], [N / 100, `That is 1% of ${cm(N)}, and ${s} is less.`], [v * 10, "The decimal point is one place too far to the right."], [v / 10, "The decimal point is one place too far to the left."], [v / 2, "That is only half of it."], [v / 4, "That is only a quarter of it."]], `1% of ${cm(N)} is ${N / 100}, and ${d ? F(t / n) : `${t}/${n}`} ${X} ${N / 100} = ${F(v)}.`);
};
const pnD: Gen = (r, l) => {
  const { p, N, v } = re(() => { const p = five(r, 115, 480), N = int(r, 42, 380) / pick(r, [2, 5]), v = (p * N) / 100; return p % 100 && !isInt(N) && N > 12 && at(v) ? { p, N, v } : undefined; }), h = p % 100, w = p - h;
  return nd(r, l, form(r, `Which number is ${p}% of ${F(N)}?`, `What do you get for ${p}% of ${F(N)}?`), v, [[v - N, "That is one time the number too little."], [(h * N) / 100, `That is only ${h}% of ${F(N)}. The ${w}% is missing.`], [(w * N) / 100, `That is only ${w}% of ${F(N)}. The ${h}% is missing.`], [v + N, "That is one time the number too much."], [v * 10, "The decimal point is one place too far to the right."], [v / 10, "The decimal point is one place too far to the left."]], `${of(p, N)}.`);
};
const pnE: Gen = (r, l) => {
  const least = half(r), L = re(() => { const B = int(r, 60, 280), L = some(r, [15, 25, 35, 45, 60, 80, 85, 110, 120, 140, 160, 225], 4).map((p) => { const N = 20 * Math.round((B * (75 + int(r, 0, 50))) / p / 20); return { p, N, v: (p * N) / 100 }; }).sort((a, b) => (least ? a.v - b.v : b.v - a.v)); const [a, ...o] = L, m = Math.max(...L.map((x) => x.v)), k = Math.min(...L.map((x) => x.v)); return L.every((x, i) => x.v % 1 === 0 && L.every((y, j) => i === j || (Math.abs(x.v - y.v) >= 4 && x.p !== y.p && x.N !== y.N))) && m < 1.8 * k && o.some((x) => (least ? x.p < a.p : x.p > a.p)) && o.some((x) => (least ? x.N < a.N : x.N > a.N)) ? L : undefined; }), t = (x: { p: number; N: number }) => `${x.p}% of ${x.N}`, [a, ...o] = L;
  return tq(l, form(r, `Which one has the ${least ? "least" : "greatest"} value?`, `Which of these is the ${least ? "least" : "greatest"} number?`), t(a), o.map((x): TCand => [t(x), `${t(x)} is ${F(x.v)}, and that is ${least ? "more" : "less"} than ${F(a.v)}.`]), `${of(a.p, a.N)}. The others are ${o.map((x) => F(x.v)).join(", ")}.`);
};
const pnF: Gen = (r, l) => {
  const { p, N, q, K, a, b } = re(() => { const p = pick(r, [2.5, 7.5, 12.5, 17.5, 37.5, 4.5, 6.4]), N = 8 * int(r, 9, 60), q = five(r, 105, 240), K = 5 * int(r, 8, 48), a = (p * N) / 100, b = (q * K) / 100; return isInt(a * 10) && isInt(b * 10) && b > a * 1.4 && b < a * 9 && a > 5 ? { p, N, q, K, a, b } : undefined; });
  return nd(r, l, form(r, `Subtract ${P(p)} of ${N} from ${q}% of ${K}.`, `How much less is ${P(p)} of ${N} than ${q}% of ${K}?`), b - a, [[b, `That is only ${q}% of ${K}.`], [a, `That is only ${P(p)} of ${N}.`], [a + b, "That adds the two amounts."], [((q - p) * K) / 100, `The two percents belong to different numbers, ${N} and ${K}.`], [b - a / 10, `${P(p)} of ${N} is ${F(a)}, not ${F(a / 10)}.`], [b - a + 10, "That is 10 too much."]].filter(([x]) => at(x as number)) as NC[], `${of(q, K)}, and ${of(p, N)}. ${F(b)} ${M} ${F(a)} = ${F(b - a)}.`);
};

// ======================= 3.1.2 percents of numbers: word problems =======================
const REST: [string, string, string, string][] = [["A concert hall has", "seats", "are sold", "How many seats are still free?"], ["A farmer plants", "seeds", "sprout", "How many seeds do not sprout?"], ["A website has", "users", "are online", "How many users are offline?"], ["A printer makes", "posters", "have no mistakes", "How many posters have mistakes?"]];
const pwA: Gen = (r, l) => {
  const { p, N, v } = re(() => { const p = int(r, 521, 978) / 10, N = 50 * int(r, 9, 90), v = (p * N) / 100; return !isInt(p) && isInt(v) ? { p, N, v } : undefined; }), [a, w, b, q] = pick(r, REST), f = Math.floor(p);
  return nd(r, l, `${a} ${cm(N)} ${w}. ${P(p)} of them ${b}. ${q}`, N - v, [[v, `That is the ${P(p)} that ${b}.`], [Math.round((N * (100 - f)) / 100), `The percent is ${P(p)}, not ${f}%.`], [N - v + 10, "That is 10 too much."], [N - v - 10, "That is 10 too little."], [(N - v) * 10, "The decimal point is one place too far to the right."]], `The rest is 100% ${M} ${P(p)} = ${P(100 - p)}. ${of(100 - p, N)}.`);
};
const MORE: [string, string, string][] = [["Last year a chess club had", "members", "This year"], ["Last month a blog had", "readers", "This month"], ["Last week a food truck had", "customers", "This week"], ["Last season a team had", "fans", "This season"]];
const pwB: Gen = (r, l) => {
  const { p, N, v } = re(() => { const p = int(r, 104, 185), N = 25 * int(r, 6, 60), v = (p * N) / 100; return p % 10 && isInt(v) ? { p, N, v } : undefined; }), [a, w, t] = pick(r, MORE);
  return nd(r, l, `${a} ${cm(N)} ${w}. ${t} the number is ${p}% of that. ${form(r, `How many more ${w} are there now?`, `By how many ${w} did the number grow?`)}`, v - N, [[v, `That is the whole new number.`], [p - 100, `That is a percent, not a number of ${w}.`], [N, "That is the old number."], [((p - 100) * v) / 100, `The percent belongs to the old number, ${cm(N)}.`], [v - N + 10, "That is 10 too much."], [v - N - 10, "That is 10 too little."]], `100% is the old number, so ${p - 100}% is new. ${of(p - 100, N)}.`);
};
const pwC: Gen = (r, l) => {
  const { N, a, b, x, y } = re(() => { const N = 100 * int(r, 8, 96), a = five(r, 20, 65), b = five(r, 30, 85), x = (N * a) / 100, y = ((N - x) * b) / 100; return a !== b && isInt(y) && a + b !== 100 ? { N, a, b, x, y } : undefined; });
  const [s, w1, w2, q] = pick(r, [["A town has # voters.", "vote early", "vote on Sunday", "How many do not vote?"], ["A baker makes # rolls.", "are sold in the morning", "are sold in the afternoon", "How many are left?"], ["A museum has # photos.", "hang on the walls", "are in albums", "How many are neither on the walls nor in albums?"]]);
  return nd(r, l, `${s.replace("#", cm(N))} ${a}% of them ${w1}, and ${b}% of the others ${w2}. ${q}`, N - x - y, [...(a + b < 100 ? [[(N * (100 - a - b)) / 100, `The ${b}% is taken from the others, not from all ${cm(N)}.`]] as NC[] : []), [y, `Those are the ones that ${w2}.`], [N - x, `That is what is left after the ${a}%.`], [x + y, "Those are the ones of both groups."], [(N * (100 - b)) / 100, `The ${b}% is taken from the others, not from all ${cm(N)}.`]], `The others are ${100 - a}% of ${cm(N)}, or ${cm(N - x)}. Of these, ${100 - b}% stay: ${F5(1 - b / 100)} ${X} ${cm(N - x)} = ${cm(N - x - y)}.`);
};
const pwD: Gen = (r, l) => {
  const { G, a, b, x, y } = re(() => { const G = 500 * int(r, 6, 50), a = five(r, 15, 45), b = pick(r, [60, 70, 80, 90, 110, 120, 125, 130, 140]), x = (G * a) / 100, y = (x * b) / 100; return isInt(x) && isInt(y) && x + y < 0.95 * G ? { G, a, b, x, y } : undefined; });
  return nm(r, l, `${pick(r, ["A charity wants to collect", "A class wants to raise", "A sports club wants to collect"])} ${$(G)}. In May it gets ${a}% of this, and in June ${b}% of the May amount. ${form(r, "How much is still missing?", "How much more does it need?")}`, G - x - y, [[x + y, "That is what it has already."], [G - x, "That leaves out June."], [y, "That is only the June amount."], ...(a + b < 100 ? [[(G * (100 - a - b)) / 100, `The ${b}% is taken from the May amount, not from the goal.`]] as NC[] : []), [G - y, "That leaves out May."], [G - 2 * x, "June is not the same as May."]], `May: ${of(a, G, true)}. June: ${of(b, x, true)}. ${$(G)} ${M} ${$(x)} ${M} ${$(y)} = ${$(G - x - y)}.`);
};
const pwE: Gen = (r, l) => {
  const { A, B, a, b, x, y, v } = re(() => { const A = 20 * int(r, 6, 24), B = 20 * int(r, 6, 24), a = five(r, 15, 80), b = five(r, 15, 80), x = (A * a) / 100, y = (B * b) / 100, v = (100 * (x + y)) / (A + B); return A !== B && Math.abs(a - b) >= 15 && isInt(v * 10) ? { A, B, a, b, x, y, v } : undefined; }), w = pick(r, ["sing in the choir", "play an instrument", "come by bus", "are in a sports club"]);
  return pc(r, l, `Grade 7 has ${A} students and grade 8 has ${B}. ${a}% of grade 7 and ${b}% of grade 8 ${w}. What percent of ${form(r, "all these students", "both grades together")} is that?`, v, [[(a + b) / 2, "The middle of the two percents works only for two grades of the same size."], [a + b, "Percents of different wholes cannot be added."], [(100 * x) / (A + B), "That counts only grade 7."], [(100 * y) / (A + B), "That counts only grade 8."], [100 - v, "That is the percent of all the others."], [Math.abs(a - b), "Percents of different wholes cannot be subtracted."]], `${of(a, A)}, and ${of(b, B)}. ${F(x + y)} of ${A + B} students: ${F(x + y)} ${D} ${A + B} = ${F5(v / 100)} = ${P(v)}.`);
};
const pwF: Gen = (r, l) => {
  const { n, p, m, q, w, v } = re(() => { const n = pick(r, [20, 25, 30, 40, 50, 60]), p = five(r, 30, 70), m = pick(r, [10, 15, 20, 25, 30, 40]), q = p + pick(r, [5, 10, 15, -5]), w = (n * p) / 100, t = ((n + m) * q) / 100, v = t - w; return isInt(w) && isInt(t) && v > 4 && v < m - 1 ? { n, p, m, q, w, v } : undefined; });
  return nd(r, l, `A team ${form(r, "has won", "won")} ${p}% of its first ${n} games. How many of the next ${m} games must it win to have won ${q}% of all ${n + m} games?`, v, [[(m * q) / 100, `That is ${q}% of the ${m} games, but the first ${n} games count too.`], [w, "Those are the games it has won already."], [w + v, `That is ${q}% of all ${n + m} games, but ${w} are won already.`], [m - v, "Those are the games it may lose."], [v + 2, "That is 2 too many."], [v - 2, "That is 2 too few."]].filter(([x]) => isInt(x as number)) as NC[], `${of(q, n + m)}. It has won ${of(p, n)} already. ${w + v} ${M} ${w} = ${v}.`);
};

// ======================= 3.1.3 strip models =======================
const td = (rows: [string, number][], vals?: (number | "?" | null)[]): Ex => ({ pic: { kind: "tdia", rows, ...(vals ? { vals } : {}) } });
const ps = (n: number, k: number): Ex => ({ pic: { kind: "pstrip", n, k, pct: P((100 * k) / n) } });
const BN = (a: number, b: number): [string, number][] => [["Before", a], ["Now", b]];
/** two counts of boxes; the difference is a percent of `base`, and one box of it is 50%, 25%, 20% or 12.5% */
const boxes = (r: Rnd, base: "a" | "b") => re(() => { const a = int(r, 2, 8), b = int(r, 2, 8), v = (100 * Math.abs(a - b)) / (base === "a" ? a : b); return a !== b && isInt(200 / (base === "a" ? a : b)) && v <= 150 ? { a, b, v } : undefined; });
const bx = (n: number) => `${n} box${n === 1 ? "" : "es"}`;
const smA: Gen = (r, l) => {
  const { a, b, v } = boxes(r, "a"), up = b > a, d = Math.abs(a - b);
  return pc(r, l, form(r, `By what percent did the number ${up ? "grow" : "fall"}?`, `What is the percent ${up ? "increase" : "decrease"} from before to now?`), v, [[(100 * d) / b, `Compare with the ${bx(a)} of before, not with the ${b} of now.`], [(100 * b) / a, "That is how much it is now, not the change."], [d * 10, `One box is ${P(100 / a)} of the number before, not 10%.`], [100 - v, "That is not the part that changed."], [(100 * (d + 1)) / a, "That is one box too many."], [(100 * (d - 1)) / a, "That is one box too few."]], `Before, there are ${bx(a)}, and one box is 100% ${D} ${a} = ${P(100 / a)}. The change is ${bx(d)}: ${d} ${X} ${P(100 / a)} = ${P(v)}.`, td(BN(a, b)));
};
const smB: Gen = (r, l) => {
  const [n, k] = pick(r, [[4, 1], [5, 1], [5, 2], [5, 3], [10, 3], [10, 7], [20, 3], [20, 7], [8, 3]]), e = int(r, 6, 40) / pick(r, [1, 2]), w = (n - k) * e;
  return nu(r, l, form(r, `White is the sale price, ${$(w)}. How much do you save?`, `You pay the white part, ${$(w)}. How much is blue?`), k * e, [[n * e, "That is the whole strip, the price before the sale."], [e, "That is only one part."], [(w * k) / n, `${$(w)} is the white part, not the whole strip.`], [(k + 1) * e, "That is one part too many."], [(k - 1) * e, "That is one part too few."], [k * w, `${$(w)} is ${n - k} parts, not only one.`]], `The ${n - k} white part${n - k === 1 ? " is" : "s are"} ${$(w)}, so one part is ${$(w)} ${D} ${n - k} = ${$(e)}. Blue: ${k} ${X} ${$(e)} = ${$(k * e)}.`, { m: true, ex: ps(n, k) });
};
const smC: Gen = (r, l) => {
  const { a, b, e } = re(() => { const a = int(r, 2, 8), b = int(r, 2, 8); return Math.abs(a - b) > 1 ? { a, b, e: int(r, 7, 48) } : undefined; }), d = Math.abs(a - b), up = b > a, now = half(r), v = (now ? b : a) * e, o = (now ? a : b) * e;
  return nd(r, l, `There are ${d * e} ${up ? "more" : "fewer"} now. How many ${now ? "are there now" : "were there before"}?`, v, [[o, `That is the number ${now ? "before" : "now"}.`], [e, "That is only one box."], [d * e * (now ? b : a), `${d * e} is ${bx(d)}, not only one.`], [v + e, "That is one box too many."], [v - e, "That is one box too few."], [v + o, "That is both rows together."]], `The rows differ by ${bx(d)}, so one box is ${d * e} ${D} ${d} = ${e}. ${now ? b : a} ${X} ${e} = ${v}.`, td(BN(a, b)));
};
const smD: Gen = (r, l) => {
  const { a, b, v } = boxes(r, "a"), z = re(() => { const z = int(r, 2, 8); return z !== a && z !== b ? z : undefined; }), [A, B, Z] = names(r, 3), up = b > a, d = Math.abs(a - b);
  return pc(r, l, form(r, `What percent ${up ? "more" : "less"} does ${B} have than ${A}?`, `${B} has what percent ${up ? "more" : "less"} than ${A}?`), v, [[(100 * d) / b, `Compare with ${A}: ${A}'s ${bx(a)} are 100%.`], [(100 * b) / a, `That is how much ${B} has, compared with ${A}. You need only the difference.`], [d * 10, `One box is ${P(100 / a)} of what ${A} has, not 10%.`], [(100 * Math.abs(z - a)) / a, `That is for ${Z}, not for ${B}.`], [(100 * (d + 1)) / a, "That is one box too many."], [(100 * (d - 1)) / a, "That is one box too few."]], `${A}'s ${bx(a)} are 100%, so one box is ${P(100 / a)}. The difference is ${bx(d)}: ${d} ${X} ${P(100 / a)} = ${P(v)}.`, td(shuffled(r, [[A, a], [B, b], [Z, z]] as [string, number][])));
};
const smE: Gen = (r, l) => {
  const { n, k, e, q, x } = re(() => { const [n, k] = pick(r, [[4, 3], [5, 2], [5, 3], [5, 4], [10, 3], [10, 7], [8, 3], [8, 5]]), e = int(r, 6, 40), q = pick(r, [20, 25, 40, 50, 60, 75, 80]), x = (q * k * e) / 100; return isInt(x) ? { n, k, e, q, x } : undefined; }), b = k * e;
  return nd(r, l, form(r, `${q}% of the blue part is ${x}. How much is the whole strip?`, `${x} is ${q}% of the blue part. How much is the strip?`), n * e, [[b, "That is only the blue part."], [(n * x) / k, `${x} is only ${q}% of the blue part, not all of it.`], [(n - k) * e, "That is only the white part."], [(n + 1) * e, "That is one part too many."], [(n - 1) * e, "That is one part too few."]], `The blue part is ${x} ${D} ${F5(q / 100)} = ${b}. One part is ${b} ${D} ${k} = ${e}, and the strip is ${n} ${X} ${e} = ${n * e}.`, ps(n, k));
};
const smF: Gen = (r, l) => {
  const { a, b, v } = boxes(r, "b"), up = b < a, d = Math.abs(a - b), g = up ? "grow" : "fall";
  return pc(r, l, form(r, `By what percent must it ${g} to be as before?`, `To get back, by what percent must the number ${g}?`), v, [[(100 * d) / a, `Now 100% is the number of now, ${bx(b)}, not of before.`], [(100 * a) / b, "That is the whole old number, not the change."], [d * 10, `One box is ${P(100 / b)} of the number now, not 10%.`], [(100 * (d + 1)) / b, "That is one box too many."], [(100 * (d - 1)) / b, "That is one box too few."], [100 - v, "That is not the part that must change."]], `It starts from now, so ${bx(b)} are 100% and one box is ${P(100 / b)}. It needs ${d} ${up ? "more" : "fewer"}: ${d} ${X} ${P(100 / b)} = ${P(v)}.`, td(BN(a, b)));
};

// ======================= 3.2.1 percent equations =======================
const trio = (r: Rnd) => re(() => { const p = pick(r, [15, 35, 45, 55, 65, 85, 95, 12, 24, 36, 44, 68, 120, 140, 175]), N = 20 * int(r, 4, 45), a = (p * N) / 100; return isInt(a) && N !== 100 ? { p, N, a } : undefined; });
const seA: Gen = (r, l) => {
  const { p, N, a } = trio(r), k = int(r, 0, 2), e = nb([`x/${N} = ${p}/100`, `${a}/x = ${p}/100`, `${a}/${N} = x/100`][k]), v = [a, N, p][k];
  const c: NC[] = k === 0 ? [[(100 * N) / p, "The cross products are x × 100 and the number below x times the percent."], [N - a, "That is the rest, not the part."], [a * 10, "Divide by 100, not by 10."], [a / 10, "Divide by 100, not by 1,000."]] : k === 1 ? [...ws(a, p), [N + 20, `Check: ${a} ${D} ${N + 20} is not ${F5(p / 100)}.`]] : [[(100 * N) / a, "That turns the first ratio around."], [Math.abs(100 - p), "That is the rest to 100."], [Math.abs(N - a), "The ratios compare by dividing, not by subtracting."], [p / 10, "The decimal point is one place too far to the left."]];
  return nd(r, l, form(r, `Solve the proportion ${e}.`, `Which number is x in ${e}?`), v, [...c, [v + 5, "That is 5 too much. Check the cross products."], [v - 5, "That is 5 too little. Check the cross products."]], [`x ${X} 100 = ${N} ${X} ${p}`, `x ${X} ${p} = ${a} ${X} 100`, `x ${X} ${N} = ${a} ${X} 100`].map((s, i) => `${s}, so x is ${i === 0 ? `${cm(N * p)} ${D} 100` : `${cm(a * 100)} ${D} ${i === 1 ? p : N}`} = ${F(v)}.`)[k].replace(/(\d{4,})(?= ×)/g, (x) => cm(+x)));
};
const seB: Gen = (r, l) => {
  const { p, N, a } = re(() => { const p = int(r, 12, 96), N = int(r, 30, 900) / pick(r, [1, 2]), a = (p * N) / 100; return p % 5 && N !== 100 && isInt(a * 10) ? { p, N, a } : undefined; });
  return nd(r, l, form(r, `Solve the equation: ${nb(`${p}% of x = ${F(a)}`)}.`, `${p}% of x is ${F(a)}. What is x?`), N, ws(a, p), wy(a, p));
};
const seC: Gen = (r, l) => {
  const { p, N, a } = re(() => { const N = pick(r, [40, 48, 64, 72, 80, 96, 120, 144, 160, 240, 320, 360]), a = int(r, 9, 2 * N), p = (100 * a) / N; return isInt(p * 2) && !isInt(p / 5) && p > 8 ? { p, N, a } : undefined; });
  return nd(r, l, form(r, `Solve the equation: ${nb(`x% of ${N} = ${a}`)}.`, `x% of ${N} is ${a}. What is x?`), p, [[p / 100, `${F5(p / 100)} is the decimal. x is the number in front of the percent sign.`], [(100 * N) / a, "That turns the division around."], [Math.abs(100 - p), "That is only the difference from 100."], [a, "That is the part, not the percent."], [p / 10, "The decimal point is one place too far to the left."], [p + 5, "That is 5 too much."], [p - 5, "That is 5 too little."]].filter(([x]) => at(x as number, 3)) as NC[], `${a} ${D} ${N} = ${F5(p / 100)}, and that is ${P(p)}. So x is ${F(p)}.`);
};
/** x in a/b = c/d, each a number or "x" */
const solve = (t: (number | "x")[]) => { const [a, b, c, d] = t; return a === "x" ? (Number(b) * Number(c)) / Number(d) : b === "x" ? (a * Number(d)) / Number(c) : c === "x" ? (a * Number(d)) / b : (b * c) / a; };
const seD: Gen = (r, l) => {
  const { p, N, a } = trio(r), k = int(r, 0, 2), A: number | "x" = k === 0 ? "x" : a, B: number | "x" = k === 1 ? "x" : N, C: number | "x" = k === 2 ? "x" : p, v = [a, N, p][k], t = (q: (number | "x")[]) => nb(`${q[0]}/${q[1]} = ${q[2]}/${q[3]}`);
  const L: [(number | "x")[], string][] = [[[B, A, C, 100], "The part must be above the whole, as the percent is above 100."], [[A, B, 100, C], "The percent must be above 100, not below it."], [[A, C, B, 100], "100 belongs to the whole, not to the part."], [[C, A, B, 100], "The percent and 100 belong to the same ratio."], [[C, B, A, 100], "The percent and 100 belong to the same ratio."]];
  return pickQ(r, l, form(r, `Which proportion fits this: ${A} is ${C}% of ${B}?`, `${A} is ${C}% of ${B}. Which proportion says the same?`), t([A, B, C, 100]), L.filter(([q]) => !near(solve(q), v)).map(([q, s]): TCand => [t(q), s]), `${A} is the part and ${B} is the whole, just as ${C} is the part of 100.`)!;
};
const seE: Gen = (r, l) => {
  const { p, q, N, a, b } = re(() => { const p = five(r, 15, 85), q = pick(r, [10, 20, 30, 40, 60, 80, 90, 120, 130, 150]), N = 10 * int(r, 4, 80), a = (p * N) / 100, b = (q * N) / 100; return isInt(a) && isInt(b) && Math.abs(p - q) > 9 && N !== 100 ? { p, q, N, a, b } : undefined; });
  return nd(r, l, form(r, `${p}% of x is ${a}. What is ${q}% of x?`, `If ${p}% of x is ${a}, how much is ${q}% of x?`), b, [[(q * a) / 100, `That is ${q}% of ${a}, not of x.`], [N, "That is x itself."], [a + q - p, "Percents cannot be added to a number."], [(p * a) / q, "That turns the ratio of the two percents around."], [b + a, `That is ${p + q}% of x.`], [Math.abs(b - a), `That is the difference of ${p}% and ${q}% of x.`]].filter(([x]) => isInt(x as number)) as NC[], `x is ${a} ${D} ${F5(p / 100)} = ${N}, and ${of(q, N)}.`);
};
const seF: Gen = (r, l) => {
  const { p, x, q, K, a } = re(() => { const p = five(r, 15, 90), q = pick(r, [12, 18, 24, 30, 36, 45, 60, 75, 130, 150]), K = 10 * int(r, 4, 60) + pick(r, [0, 5]), a = (q * K) / 100, x = (100 * a) / p; return p !== q && isInt(a * 10) && isInt(x * 2) && x > 12 && x < 900 && x !== 100 ? { p, x, q, K, a } : undefined; });
  return nd(r, l, form(r, `Solve the equation: ${nb(`${p}% of x`)} = ${nb(`${q}% of ${K}`)}.`, `${p}% of x is as much as ${q}% of ${K}. What is x?`), x, [[a, `That is ${q}% of ${K}, but it is only ${p}% of x.`], [(p * a) / 100, `Divide by ${F5(p / 100)}, do not multiply by it.`], [(K * p) / q, "The two percents are switched."], [K + q - p, "The percents cannot be added or subtracted here."], [K, "The percents are different, so x is another number."], [x + 10, `Check: ${p}% of ${F(x + 10)} is ${F((p * (x + 10)) / 100)}.`], [x - 10, `Check: ${p}% of ${F(x - 10)} is ${F((p * (x - 10)) / 100)}.`]].filter(([y]) => at(y as number, 2)) as NC[], `${of(q, K)}. So ${p}% of x is ${F(a)}, and ${F(a)} ${D} ${F5(p / 100)} = ${F(x)}.`);
};

// ======================= 3.2.2 the better coupon =======================
const WHICH = (r: Rnd, s = "coupon") => form(r, `Which ${s} is better, and by how much?`, `Which ${s} saves more, and how much more?`);
const bcA: Gen = retry((r, l) => {
  const N = int(r, 28, 180), p = pick(r, [10, 15, 20, 25, 30, 35, 40]), x = (p * N) / 100, y = Math.round(x) + pick(r, [-6, -4, -3, -2, 2, 3, 4, 6]), t = pick(r, THING); if (y < 4 || !at(x)) return undefined;
  return duel(r, l, `A ${t} costs ${$(N)}. Coupon A: ${p}% off. Coupon B: ${$(y)} off. ${WHICH(r)}`, ["Coupon A", x], ["Coupon B", y], [[Math.abs(p - y), `${p}% is not ${$(p)}. Find ${p}% of ${$(N)}.`], [Math.max(x, y), "That is all it saves, not the difference."], [Math.min(x, y), "That is what the other coupon saves."]], `Coupon A saves ${of(p, N, true)}, and Coupon B saves ${$(y)}. The difference is ${$(Math.abs(x - y))}.`);
});
const bcB: Gen = retry((r, l) => {
  const N = five(r, 30, 160), t = pick(r, THING), p = pick(r, [15, 20, 25, 30]), [a, b] = pick(r, [[1, 4], [1, 5], [1, 10], [1, 8], [3, 10], [2, 5]]), pay = pick(r, [70, 75, 80, 85, 65]), d = int(r, 5, Math.round(0.45 * N)), w = pick(r, [0, 1, 2, 3]);
  const L: [string, number][] = [[`${p}% off`, (p * N) / 100], [`${a}/${b} off`, (a * N) / b], [`Pay only ${pay}%`, ((100 - pay) * N) / 100], [`${$(d)} off`, d]], s = [...L].sort((x, y) => y[1] - x[1]);
  if (s[0] !== L[w] || L.some(([, v]) => !at(v)) || s.some((x, i) => i && s[i - 1][1] - x[1] < 0.75)) return undefined;
  return pickQ(r, l, `A ${t} costs ${$(N)}. ${form(r, "Which coupon takes the most off the price?", "With which coupon do you pay the least?")}`, s[0][0], s.slice(1).map(([o, v]): TCand => [o, `This coupon takes ${$(v)} off, and the best one takes ${$(s[0][1])} off.`]), `It takes ${$(s[0][1])} off the price. The others take off ${s.slice(1).map((x) => $(x[1])).join(", ")}.`);
});
const bcC: Gen = (r, l) => {
  const { p, d, N } = re(() => { const p = pick(r, [5, 8, 12, 15, 20, 24, 25, 30, 35, 40]), N = 5 * int(r, 6, 60), d = (p * N) / 100; return isInt(d) && d > 3 && N !== 100 ? { p, d, N } : undefined; });
  return nm(r, l, `Coupon A: ${p}% off. Coupon B: ${$(d)} off. ${form(r, "At which price do both save the same?", "For which price are the two coupons equal?")}`, N, [[N - d, "That is the price after the discount."], [N + d, `Check: ${p}% of ${$(N + d)} is ${$((p * (N + d)) / 100)}, not ${$(d)}.`], [d + p, `${p}% is not ${$(p)}.`], [(100 * d) / (100 - p), `${$(d)} is the ${p}% that you save, not the ${100 - p}% that you pay.`], [d * p, `Divide ${$(d)} by the percent, do not multiply.`], [N / 2, `Check: ${p}% of ${$(N / 2)} is ${$((p * N) / 200)}, not ${$(d)}.`], [N * 2, `Check: ${p}% of ${$(N * 2)} is ${$((p * N) / 50)}, not ${$(d)}.`]].filter(([x]) => at(x as number) && x !== N) as NC[], `${p}% of the price must be ${$(d)}. ${$(d)} ${D} ${F5(p / 100)} = ${$(N)}.`);
};
const bcD: Gen = retry((r, l) => {
  const c = int(r, 12, 70), h = pick(r, [40, 50, 60, 70, 75, 80]), p = pick(r, [10, 15, 20, 25, 30]), x = (c * h) / 100, y = (3 * c * p) / 100, [w, w1] = pick(r, [["shirts", "shirt"], ["games", "game"], ["books", "book"], ["caps", "cap"]]); if (!at(x) || !at(y)) return undefined;
  return duel(r, l, `You buy 3 ${w} for ${$(c)} each. Coupon A: the third ${w1} is ${h}% off. Coupon B: ${p}% off all three. ${WHICH(r)}`, ["Coupon A", x], ["Coupon B", y], [[Math.abs(x - y / 3), `Coupon B takes ${p}% off three ${w}, not off only one.`], [Math.abs(3 * x - y), `Coupon A takes ${h}% off only one ${w1}.`], [Math.max(x, y), "That is all it saves, not the difference."]], `Coupon A: ${of(h, c, true)}. Coupon B: ${of(p, 3 * c, true)}. The difference is ${$(Math.abs(x - y))}.`);
});
const bcE: Gen = retry((r, l) => {
  const N = five(r, 40, 300), b = pick(r, [10, 20, 25, 30, 40]), c = pick(r, [5, 10, 15, 20, 25]), a = b + c - pick(r, [0, 0, 0, 5]), x = (a * N) / 100, b1 = (b * N) / 100, y = b1 + ((N - b1) * c) / 100, t = pick(r, THING); if (!at(x) || !at(b1) || !at(y) || b === c || a <= b) return undefined;
  return duel(r, l, `A ${t} costs ${$(N)}. Coupon A: ${a}% off. Coupon B: ${b}% off, then ${c}% off the lower price. ${WHICH(r)}`, ["Coupon A", x], ["Coupon B", y], [[Math.abs(x - b1), `Coupon B takes another ${c}% off after the first ${b}%.`], [Math.abs(x - (c * N) / 100), "Coupon B has two steps, and both count."], [Math.max(x, y), "That is all it saves, not the difference."]], `Coupon A saves ${$(x)}. Coupon B saves ${$(b1)} first, then ${of(c, N - b1, true)}: ${$(y)} in all. The difference is ${$(Math.abs(x - y))}.`, false, a === b + c ? [["Both save the same", `The two percents cannot be added: the ${c}% is taken from the lower price.`]] : []);
});
const bcF: Gen = retry((r, l) => {
  const m = pick(r, [12, 15, 18, 20, 24, 30, 36]), b = pick(r, [10, 12, 15, 20]), a = b + pick(r, [10, 15, 20, 25]), T = (100 * m) / b, B = half(r), sa = (x: number) => Math.min((a * x) / 100, m), sb = (x: number) => (b * x) / 100;
  const lo = some(r, [0.5, 0.6, 0.7, 0.8, 0.9], 3).map((k) => 5 * Math.round((k * T) / 5)), hi = some(r, [1.1, 1.2, 1.35, 1.5, 1.7], 3).map((k) => 5 * Math.round((k * T) / 5)), [g, o] = B ? [hi[0], lo] : [lo[0], hi];
  if (new Set(o).size < 3 || [g, ...o].some((x) => Math.abs(sa(x) - sb(x)) < 0.5 || !at(sa(x)))) return undefined;
  const t = (x: number) => `At ${$(x)}, Coupon A saves ${$(sa(x))} and Coupon B saves ${$(sb(x))}.`;
  return pickQ(r, l, `Coupon A: ${a}% off, but never more than ${$(m)}. Coupon B: ${b}% off. ${form(r, `For which price is Coupon ${B ? "B" : "A"} better?`, `At which price does Coupon ${B ? "B" : "A"} save more?`)}`, $(g), o.map((x): TCand => [$(x), t(x)]), t(g));
});

// ======================= 3.2.3 estimates =======================
/** a number close to N0 that is not round */
const off = (r: Rnd, N0: number, k = 0.02) => { const m = Math.max(1, Math.floor(N0 * k)); return N0 + (half(r) ? 1 : -1) * int(r, 1, m); };
const epA: Gen = retry((r, l) => {
  const P0 = pick(r, [110, 120, 125, 150, 175, 250, 300]), N0 = 20 * int(r, 3, 24), p = P0 + pick(r, [-2, -1, 1, 2]), N = off(r, N0), v = (P0 * N0) / 100; if (!isInt(v)) return undefined;
  return cl(r, l, form(r, `Which number is closest to ${p}% of ${N}?`, `Estimate ${p}% of ${N}. Which number is closest?`), (p * N) / 100, v, [[N0, `That is only 100% of ${N}.`], [v - N0, "That is only the part past 100%."], [v + N0, `That is ${P0 + 100}%.`], [v / 10, "That is ten times too little."], [v * 2, "That is twice as much."], [v * 10, "That is ten times too much."], [N0 / 2, `That is only 50% of ${N}.`]], `${p}% is close to ${P0}%, and ${N} is close to ${N0}. ${of(P0, N0)}.`);
});
const epB: Gen = retry((r, l) => {
  const [P0, p] = pick(r, [[1, 0.98], [1, 1.03], [1, 0.97], [0.5, 0.49], [0.5, 0.51], [2, 1.98], [2, 2.04], [0.25, 0.26], [3, 2.97], [0.1, 0.099]]), N0 = 100 * int(r, 12, 98), N = off(r, N0, 0.01), v = (P0 * N0) / 100; if (!isInt(v) || v < 5) return undefined;
  return cl(r, l, form(r, `Which is the best estimate for ${P(p)} of ${cm(N)}?`, `Estimate ${P(p)} of ${cm(N)}. Which number is closest?`), (p * N) / 100, v, [[v * 10, `That is ${P(P0 * 10)}, ten times too much.`], [v / 10, "That is ten times too little."], [v * 100, `That is ${F(P0)} times the number, not ${P(P0)} of it.`], [v * 5, `That is ${P(P0 * 5)}.`], [v / 2, `That is only ${P(P0 / 2)}.`], [v / 5, `That is only ${P(P0 / 5)}.`]].filter(([x]) => (x as number) < N && at(x as number, 1)) as NC[], `${P(p)} is close to ${P(P0)}, and ${cm(N)} is close to ${cm(N0)}. 1% of ${cm(N0)} is ${cm(N0 / 100)}${P0 === 1 ? "" : `, so ${P(P0)} is ${F(v)}`}.`);
});
const epC: Gen = retry((r, l) => {
  const P0 = pick(r, [10, 15, 20, 25, 30, 40, 60, 75, 80, 120, 150]), N0 = 20 * int(r, 6, 45), N = off(r, N0), a0 = (P0 * N0) / 100, a = a0 + pick(r, [-1, 1]); if (!isInt(a0) || a0 < 24) return undefined;
  return cl(r, l, form(r, `About what percent of ${N} is ${a}?`, `Estimate: ${a} is about what percent of ${N}?`), (100 * a) / N, P0, [[100 - P0, "That is about the rest to 100%."], [(P0 * 1) / 2, `${P(P0 / 2)} of ${N0} is only ${F(a0 / 2)}.`], [P0 * 2, `${P(P0 * 2)} of ${N0} is ${F(a0 * 2)}, twice as much.`], [P0 / 10, "That is ten times too little."], [P0 + 25, `${P(P0 + 25)} of ${N0} is ${F(((P0 + 25) * N0) / 100)}.`], [P0 - 10, `${P(P0 - 10)} of ${N0} is only ${F(((P0 - 10) * N0) / 100)}.`], [P0 + 10, `${P(P0 + 10)} of ${N0} is ${F(((P0 + 10) * N0) / 100)}.`]].filter(([x]) => (x as number) > 0) as NC[], `${a} is close to ${a0}, and ${N} is close to ${N0}. ${a0} ${D} ${N0} = ${F5(P0 / 100)} = ${P0}%.`, P);
});
const epD: Gen = retry((r, l) => {
  const P0 = pick(r, [10, 20, 25, 40, 50, 75, 5]), p = P0 + pick(r, [-0.3, -0.2, 0.2, 0.3, 0.1]) * (P0 < 10 ? 0.5 : 1), N0 = 20 * int(r, 8, 60), a0 = (P0 * N0) / 100, a = a0 + pick(r, [-1, 1]); if (!isInt(a0) || a0 < 40) return undefined;
  return cl(r, l, form(r, `${P(p)} of a number is ${a}. Which number is it about?`, `${a} is ${P(p)} of a number. Which one is closest to the number?`), (100 * a) / p, N0, [[2 * a0, `Then ${a} would be about 50% of it.`], [4 * a0, `Then ${a} would be about 25% of it.`], [10 * a0, `Then ${a} would be about 10% of it.`], [5 * a0, `Then ${a} would be about 20% of it.`], [N0 - a0, "That is only the rest."], [N0 + a0, "The part is already in the number."], [N0 * 2, `Then ${a} would be only about ${P(P0 / 2)} of it.`], [N0 / 2, `Then ${a} would be about ${P(P0 * 2)} of it.`]], `${P(p)} is close to ${P0}%, and ${a} is close to ${a0}. ${a0} ${D} ${F5(P0 / 100)} = ${cm(N0)}.`, F);
});
const epE: Gen = retry((r, l) => {
  const T = 10 * int(r, 12, 68), more = half(r), K = shuffled(r, [[100, 1], [50, 2], [25, 4], [10, 10]]);
  const mk = ([P0, k]: number[], up: boolean) => { const p = P0 + (up ? 1 : -1) * pick(r, P0 === 10 ? [0.5, 0.8, 1, 1.5] : [2, 3, 4]), N = k * T + (up ? 1 : -1) * int(r, 1, 2 * k + 6); return { t: `${P(p)} of ${cm(N)}`, w: `${P(p)} is ${up ? "more" : "less"} than ${P0}%, and ${cm(N)} is ${up ? "more" : "less"} than ${cm(k * T)}. ${P0}% of ${cm(k * T)} is ${T}, so this is ${up ? "greater" : "less"} than ${T}.` }; };
  const g = mk(K[0], more), o = K.slice(1).map((k) => mk(k, !more));
  return pickQ(r, l, form(r, `Do not work it out exactly. Which one is ${more ? "greater" : "less"} than ${T}?`, `Estimate: which of these is ${more ? "greater" : "less"} than ${T}?`), g.t, o.map((x): TCand => [x.t, x.w]), g.w);
});
const epF: Gen = retry((r, l) => {
  const P0 = pick(r, [25, 40, 50, 60, 75, 80]), Q0 = pick(r, [10, 20, 25, 30, 40, 60]), N0 = 1000 * int(r, 4, 60), a = (P0 * N0) / 100, v = (Q0 * a) / 100, p = P0 + pick(r, [-1, 1]), q = Q0 + pick(r, [-0.5, 0.5]), N = N0 + pick(r, [-1, 1]) * int(r, 1, Math.floor(N0 / 200)) * 2; if (!isInt(v / 50) || P0 === Q0) return undefined;
  const [s, w1, w2, z] = pick(r, [["A stadium has # seats.", "of them are taken", "of these fans come by train", "About how many fans come by train?"], ["A website has # visitors in a week.", "of them read the news", "of these readers write a comment", "About how many write a comment?"], ["A city has # homes.", "of them have a garden", "of these have a tree too", "About how many homes have both?"]]);
  return cl(r, l, `${s.replace("#", cm(N))} ${p}% ${w1}, and ${P(q)} ${w2}. ${z}`, (N * p * q) / 10000, v, [[a, `That is only the first step, ${p}%.`], [(Q0 * N0) / 100, `The ${P(q)} is taken from the first part, not from all.`], [(N0 * (P0 + Q0)) / 100, "The two percents cannot be added."], [a - v, "That is the rest of the first part."], [v * 10, "That is ten times too much."], [v / 10, "That is ten times too little."], [v / 2, "That is only half of it."], [v * 1.5, "That is half as much again."]], `About ${P0}% of ${cm(N0)} is ${cm(a)}, and about ${Q0}% of ${cm(a)} is ${cm(v)}.`);
});

// ======================= 3.3.1 percent equations: word problems =======================
const PARTS: [string, string, string][] = [["of the students in a school walk to class", "students", "How many students does the school have?"], ["of the tickets for a play are sold", "tickets", "How many tickets are there in all?"], ["of the runners in a race come from abroad", "runners", "How many runners are in the race?"], ["of the trees in a park are oaks", "trees", "How many trees are in the park?"]];
const ewA: Gen = (r, l) => {
  const { p, N, a } = re(() => { const p = int(r, 6, 88), N = 25 * int(r, 8, 90), a = (p * N) / 100; return p % 5 && isInt(a) ? { p, N, a } : undefined; }), [s, w, q] = pick(r, PARTS);
  return nd(r, l, `${p}% ${s}. That is ${cm(a)} ${w}. ${q}`, N, ws(a, p).filter(([x]) => isInt(x)), wy(a, p));
};
const ewB: Gen = (r, l) => {
  const { p, N, a } = re(() => { const N = pick(r, [40, 48, 80, 96, 120, 144, 160, 176, 200, 240, 400, 560]), a = int(r, 9, N - 5), p = (100 * a) / N; return !isInt(p) && isInt(p * 10) ? { p, N, a } : undefined; }), q = pick(r, [`A player hits ${a} of ${N} throws.`, `A plant grows from ${a} of ${N} seeds.`, `A student answers ${a} of ${N} questions correctly.`, `A museum shows ${a} of its ${N} paintings.`]);
  return pc(r, l, `${q} ${form(r, "What percent is that?", "Which percent is this?")}`, p, [[100 - p, "That is the percent of the others."], [a, "That is a number, not a percent."], [Math.floor(p), `The exact percent is not whole: check ${a} ${D} ${N}.`], [Math.floor(p) + 1, `The exact percent is not whole: check ${a} ${D} ${N}.`], [p / 10, "The decimal point is one place too far to the left."], [(100 * N) / a, "That turns the division around."], [p + 5, "That is 5% too much."], [p - 5, "That is 5% too little."]].filter(([x]) => (x as number) > 0) as NC[], `The part is the percent times the whole, so the percent is ${a} ${D} ${N} = ${F5(p / 100)} = ${P(p)}.`);
};
const ewC: Gen = (r, l) => {
  const { p, N, a } = re(() => { const p = int(r, 12, 88), N = 20 * int(r, 9, 90), a = (p * N) / 100; return p % 10 && p !== 50 && isInt(a) ? { p, N, a } : undefined; }), d = F5(p / 100), A = cm(a), k = half(r);
  const [s, w] = pick(r, [["visitors of a zoo", "visitors"], ["members of a club", "members"], ["readers of a magazine", "readers"], ["books of a library", "books"]]), z = s === "books of a library" ? "are new" : "are under 18";
  if (k) return pickQ(r, l, `${A} ${s}, or ${p}% of all, ${z}. Which equation gives the number n of all ${w}?`, `${A} = ${d}n`, [[`n = ${d} ${X} ${A}`, `That takes ${p}% of ${A}, but ${A} is the part.`], [`${A} = ${p}n`, `${p}% is ${d}, not ${p}.`], [`${A} = ${F5(1 - p / 100)}n`, `${F5(1 - p / 100)} is the percent of the others.`], [`n = ${A} + ${d}`, "A percent of the whole is a product, not a sum."]], `The part is the percent times the whole: ${p}% is ${d}, so ${A} is ${d} times n.`)!;
  return pickQ(r, l, `${A} of the ${cm(N)} ${s} ${z}. Which equation gives this part as a decimal d?`, `${A} = d ${X} ${cm(N)}`, [[`${cm(N)} = d ${X} ${A}`, `${cm(N)} is the whole, not the part.`], [`d = ${cm(N)} ${D} ${A}`, "Divide the part by the whole, not the whole by the part."], [`d = ${cm(N)} ${M} ${A}`, "That is the number of the others."], [`${A} = ${cm(N)} + d`, "A percent of the whole is a product, not a sum."]], `The part is the percent times the whole. The part is ${A}, the whole is ${cm(N)}, and d is the percent as a decimal.`)!;
};
const ewD: Gen = (r, l) => {
  const { p, N, a } = re(() => { const p = pick(r, [2.5, 4.5, 6.5, 7.5, 8.5, 12.5, 17.5, 22.5, 27.5, 32.5]), N = 200 * int(r, 8, 190), a = (p * N) / 100; return isInt(a) && N !== 10000 ? { p, N, a } : undefined; }), [s, q] = pick(r, [["A company spends # of its income on ads.", "What is its income?"], ["A city spends # of its budget on parks.", "What is its whole budget?"], ["A family pays # of its income for rent.", "What is its income for the same time?"]]);
  return nm(r, l, `${s.replace("#", P(p))} That is ${$(a)}. ${q}`, N, ws(a, p).filter(([x]) => at(x)).map(([x, t]) => [x, t.replace(/of (\d[\d,.]*)\./, (_, y: string) => `of $${y}.`)]), wy(a, p, true));
};
const ewE: Gen = (r, l) => {
  const { a, b, R, N, c } = re(() => { const a = five(r, 20, 65), b = five(r, 10, 45), R = 100 - a - b, N = 20 * int(r, 6, 60), c = (R * N) / 100; return R >= 10 && a !== b && R !== a && isInt(c) && isInt((a * N) / 100) && isInt((b * N) / 100) ? { a, b, R, N, c } : undefined; }), [s, x, y, z, w] = pick(r, [["On a playlist", "pop", "rock", "jazz", "songs"], ["In a library", "novels", "comics", "guides", "books"], ["In a parking garage", "white", "black", "red", "cars"], ["At a pet show", "dogs", "cats", "birds", "animals"]]), v = (a * N) / 100;
  return nd(r, l, `${s}, ${a}% of the ${w} are ${x} and ${b}% are ${y}. The other ${c} are ${z}. How many ${w} are ${x}?`, v, [[N, `That is the number of all ${w}.`], [(b * N) / 100, `That is the number for ${y}.`], [(a * c) / 100, `The ${a}% is taken from all ${w}, not from the ${c}.`], [N - c, `That is ${x} and ${y} together.`], [v + 10, "That is 10 too many."], [v - 10, "That is 10 too few."]].filter(([q]) => isInt(q as number)) as NC[], `The other ${c} are 100% ${M} ${a}% ${M} ${b}% = ${R}%. All: ${c} ${D} ${F5(R / 100)} = ${cm(N)}. ${of(a, N)}.`);
};
const ewF: Gen = (r, l) => {
  const { p, N, a } = re(() => { const p = int(r, 104, 175), N = 25 * int(r, 8, 90), a = (p * N) / 100; return p % 10 && isInt(a) ? { p, N, a } : undefined; }), [w, s] = pick(r, [["runners", "start in a race"], ["guests", "come to a festival"], ["players", "sign up for a tournament"]]);
  return nd(r, l, `This year ${cm(a)} ${w} ${s}. That is ${p}% of last year's number. How many more ${w} are there than last year?`, a - N, [[N, "That is last year's number."], [((p - 100) * a) / 100, `The ${p - 100}% belongs to last year's number, not to ${cm(a)}.`], [p - 100, `That is a percent, not a number of ${w}.`], [a - N + 10, "That is 10 too many."], [a - N - 10, "That is 10 too few."], [a, "That is this year's number."]].filter(([q]) => isInt(q as number)) as NC[], `Last year: ${cm(a)} ${D} ${F5(p / 100)} = ${cm(N)}. ${cm(a)} ${M} ${cm(N)} = ${cm(a - N)}.`);
};

// ======================= 3.3.2 estimate tips =======================
/** an amount with cents close to N0 */
const cents = (r: Rnd, N0: number, k = 0.022) => re(() => { const x = Math.round(100 * N0 * (1 + (r() * 2 - 1) * k)); return Math.abs(x - 100 * N0) > Math.min(15, 40 * N0 * k) && x % 10 ? x / 100 : undefined; });
const BILL = ["A dinner", "A lunch", "A haircut", "A taxi ride", "A meal"];
const tiA: Gen = retry((r, l) => {
  const P0 = pick(r, [20, 20, 10, 30]), N0 = 10 * int(r, 3, 18), N = cents(r, N0), v = (P0 * N0) / 100, t = pick(r, BILL);
  return cl(r, l, `${t} costs ${$(N)}. ${form(r, `About how much is a ${P0}% tip?`, `Which amount is closest to a ${P0}% tip?`)}`, (P0 * N) / 100, v, [[v / 2, `That is only about ${P0 / 2}%.`], [v * 2, `That is about ${P0 * 2}%.`], [N0 / 4, "That is about 25%, one fourth."], [N0 / 2, "That is about 50%, one half."], [P0, `${P0}% is not ${$(P0)}.`], [N0 / 10, "That is about 10%."], [v / 10, "That is ten times too little."], [N0 * 0.4, "That is about 40%."]], `${$(N)} is about ${$(N0)}. 10% of ${$(N0)} is ${$(N0 / 10)}${P0 === 10 ? "" : `, so ${P0}% is ${P0 / 10} ${X} ${$(N0 / 10)} = ${$(v)}`}.`, $);
});
const tiB: Gen = retry((r, l) => {
  const P0 = pick(r, [15, 15, 25]), N0 = 20 * int(r, 1, 10), N = cents(r, N0, 0.03), v = (P0 * N0) / 100, t = pick(r, BILL);
  return cl(r, l, form(r, `${t} costs ${$(N)}. About how much is a tip of ${P0}%?`, `The price of ${t.toLowerCase()} is ${$(N)}. Which tip is closest to ${P0}%?`), (P0 * N) / 100, v, [[N0 / 10, "That is only about 10%."], [N0 / 5, "That is about 20%."], [N0 / 20, "That is only about 5%."], [(3 * N0) / 10, "That is about 30%."], [P0, `${P0}% is not ${$(P0)}.`], [N0 / 2, "That is about 50%."], [N0 * 0.4, "That is about 40%."]], P0 === 15 ? `${$(N)} is about ${$(N0)}. 10% is ${$(N0 / 10)}, and 5% is half of that, ${$(N0 / 20)}. ${$(N0 / 10)} + ${$(N0 / 20)} = ${$(v)}.` : `${$(N)} is about ${$(N0)}, and 25% is one fourth. ${$(N0)} ${D} 4 = ${$(v)}.`, $);
});
const tiC: Gen = retry((r, l) => {
  const P0 = pick(r, [20, 15]), p = P0 + pick(r, [-1, 1]), N0 = 20 * int(r, 1, 9), N = cents(r, N0, 0.02), t = (P0 * N0) / 100, v = N0 + t, c = who(r), w = pick(r, BILL);
  return cl(r, l, `${w} costs ${$(N)}, and ${c} adds a tip of ${p}%. ${form(r, "Which total is closest?", `About how much does ${c} pay in all?`)}`, N * (1 + p / 100), v, [[t, "That is only the tip."], [N0, "That is about the price without the tip."], [N0 + P0, `${p}% is not ${$(p)}.`], [N0 * 1.5, "That is a tip of about 50%."], [N0 * 1.4, "That is a tip of about 40%."], [N0 * 2, "That is a tip of about 100%."], [N0 - t, "The tip is added, not taken off."]], `${$(N)} is about ${$(N0)}, and ${p}% is about ${P0}%. The tip is about ${$(t)}, and ${$(N0)} + ${$(t)} = ${$(v)}.`, $, 0.08);
});
const tiD: Gen = retry((r, l) => {
  const P0 = pick(r, [10, 15, 20, 25]), N0 = 20 * int(r, 1, 9), N = cents(r, N0, 0.03), t = (P0 * N0) / 100, c = who(r); if (!isInt(t)) return undefined;
  return cl(r, l, form(r, `${c} leaves a tip of ${$(t)} for a bill of ${$(N)}. About what percent is the tip?`, `A tip of ${$(t)} is added to a bill of ${$(N)}. About what percent is that?`), (100 * t) / N, P0, [5, 10, 15, 20, 25, 30, 40].map((x): NC => [x, `${x}% of ${$(N0)} is ${$((x * N0) / 100)}, not ${$(t)}.`]), `${$(N)} is about ${$(N0)}. ${$(t)} ${D} ${$(N0)} = ${F5(P0 / 100)} = ${P0}%.`, P);
});
const tiE: Gen = retry((r, l) => {
  const n = int(r, 3, 6), P0 = pick(r, [15, 20, 20, 25]), N0 = 20 * int(r, 3, 15), N = cents(r, N0, 0.015), T = (N0 * (100 + P0)) / 100, v = T / n; if (!isInt(T) || !isInt(v)) return undefined;
  return cl(r, l, `${n} friends share a bill of ${$(N)} and add a ${P0}% tip. ${form(r, "About how much does each one pay?", "Which is closest to the share of each one?")}`, (N * (1 + P0 / 100)) / n, v, [[N0 / n, "That leaves out the tip."], [T, "That is the total for all of them."], [(T - N0) / n, "That is only the share of the tip."], [T - N0, "That is the whole tip."], [T / (n - 1), `That is a share for ${n - 1} friends.`], [T / (n + 1), `That is a share for ${n + 1} friends.`], [v * 2, "That is the share of two friends."]], `${$(N)} is about ${$(N0)}, and the tip is about ${$(T - N0)}. ${$(N0)} + ${$(T - N0)} = ${$(T)}, and ${$(T)} ${D} ${n} = ${$(v)}.`, $, 0.1);
});
const tiF: Gen = retry((r, l) => {
  const P0 = pick(r, [15, 20, 25]), N0 = 20 * int(r, 1, 10), t = (P0 * N0) / 100, v = cents(r, N0, 0.02), c = who(r); if (!isInt(t)) return undefined;
  const o = ([[t * 10, "10%"], [t * 4, "25%"], [t * 5, "20%"], [t * 2, "50%"], [t * 3, "33%"], [t * 20, "5%"], [Math.round(t / 0.15), "15%"]] as [number, string][]).map(([x, s]): NC => [cents(r, x, 0.02), `For this bill, ${$(t)} is about ${s}.`]);
  return cl(r, l, form(r, `${c} leaves a tip of ${$(t)}, and that is about ${P0}% of the bill. Which bill fits?`, `A tip of ${$(t)} is about ${P0}% of a bill. Which bill can it be?`), N0, v, o, `${$(t)} ${D} ${F5(P0 / 100)} = ${$(N0)}, and this bill is close to it.`, $);
});

// ======================= 3.3.3 tax, tips, commission =======================
const tenths = (p: number): NC[] => [[p * 10, "The decimal point is one place too far to the right."], [p / 10, "The decimal point is one place too far to the left."]];
const ttA: Gen = (r, l) => {
  const { p, N, v } = re(() => { const p = pick(r, [1.5, 2.5, 3.5, 4.5, 5.5, 6.5, 7.5, 8.5]), N = 20 * int(r, 12, 240), v = (p * N) / 100; return at(v) ? { p, N, v } : undefined; }), f = Math.floor(p);
  return nm(r, l, form(r, `A seller gets a commission of ${P(p)} on a sale of ${$(N)}. How much is the commission?`, `An agent earns ${P(p)} of every sale. How much is that for a sale of ${$(N)}?`), v, [...tenths(v), [(f * N) / 100, `That is ${f}%. The 0.5% is missing.`], [((f + 1) * N) / 100, `That is ${f + 1}%, a little too much.`], [N - v, "That is the rest of the money."]], `${of(p, N, true)}.`);
};
const ttB: Gen = (r, l) => {
  const { p, N, t } = re(() => { const p = pick(r, [4.5, 5.5, 6.25, 6.5, 7.25, 7.5, 8.25, 8.5]), N = 4 * int(r, 5, 60), t = (p * N) / 100; return at(t) ? { p, N, t } : undefined; }), w = pick(r, THING), f = Math.floor(p);
  return nm(r, l, `The sales tax is ${P(p)}. ${form(r, `How much do you pay in all for a ${w} that costs ${$(N)}?`, `A ${w} costs ${$(N)} without tax. What is the total?`)}`, N + t, [[t, "That is only the tax."], [N - t, "The tax is added, not taken off."], [N + p, `${P(p)} is not ${$(p)}.`], [N + t * 10, `The tax is ${$(t)}, not ${$(t * 10)}.`], [N + (f * N) / 100, `That is a tax of ${f}%, not ${P(p)}.`], [N + ((f + 1) * N) / 100, `That is a tax of ${f + 1}%, not ${P(p)}.`]], `The tax is ${of(p, N, true)}. ${$(N)} + ${$(t)} = ${$(N + t)}.`);
};
const ttC: Gen = (r, l) => {
  const { p, N, v } = re(() => { const p = pick(r, [1.5, 2, 2.5, 3, 3.5, 4, 4.5, 5.5, 6]), N = 1000 * int(r, 12, 480), v = (p * N) / 100; return N !== 100000 ? { p, N, v } : undefined; }), [a, w] = pick(r, [["An agent", N < 60000 ? "car" : "house"], ["A company", N < 60000 ? "boat" : "farm"]]);
  return pc(r, l, `${a} sells a ${w} for ${$(N)} and gets ${$(v)} for the work. ${form(r, "What percent is the commission?", "What is the commission in percent?")}`, p, [...tenths(p), [p * 2, "That is twice as much."], [p + 1, `${P(p + 1)} would be ${$(((p + 1) * N) / 100)}.`], [p - 1, `${P(p - 1)} would be ${$(((p - 1) * N) / 100)}.`], [p + 0.5, `${P(p + 0.5)} would be ${$(((p + 0.5) * N) / 100)}.`], [p - 0.5, `${P(p - 0.5)} would be ${$(((p - 0.5) * N) / 100)}.`]], `${$(v)} ${D} ${$(N)} = ${F5(p / 100)} = ${P(p)}.`);
};
const ttD: Gen = (r, l) => {
  const { B, p, N, v } = re(() => { const B = 10 * int(r, 20, 65), p = int(r, 3, 12), N = 50 * int(r, 16, 120), v = (p * N) / 100; return isInt(v * 2) && !near(v, B) ? { B, p, N, v } : undefined; }), c = who(r);
  return nm(r, l, `${c} earns ${$(B)} a week plus a commission of ${p}% on all sales. ${form(r, `How much does ${c} earn in a week with sales of ${$(N)}?`, `This week the sales are ${$(N)}. How much is that in all?`)}`, B + v, [[v, "That is only the commission."], [B, "That is only the fixed pay."], [((B + N) * p) / 100, "The percent is taken only from the sales."], [B + v * 10, `The commission is ${$(v)}, not ${$(v * 10)}.`], [B + v / 10, `The commission is ${$(v)}, not ${$(v / 10)}.`], [N - v, "That takes the commission off the sales."], [B + p, `${p}% is not ${$(p)}.`]].filter(([x]) => at(x as number)) as NC[], `The commission is ${of(p, N, true)}. ${$(B)} + ${$(v)} = ${$(B + v)}.`);
};
const ttE: Gen = (r, l) => {
  const { p, N, T } = re(() => { const p = pick(r, [4, 5, 6, 7, 8, 9, 7.5, 6.5]), N = 4 * int(r, 5, 80), T = (N * (100 + p)) / 100; return at(T) && !isInt(T) && N !== 100 ? { p, N, T } : undefined; }), w = pick(r, THING);
  return nm(r, l, form(r, `With a sales tax of ${P(p)}, a ${w} costs ${$(T)} in all. What is the price without tax?`, `The sales tax is ${P(p)}. Including tax, a ${w} costs ${$(T)}. How much is it before tax?`), N, [[Math.round(T * (100 - p)) / 100, `The tax was ${P(p)} of the lower price, not of ${$(T)}.`], [T - p, `${P(p)} is not ${$(p)}.`], [Math.round(T * (100 + p)) / 100, "That adds the tax a second time."], [T - N, "That is only the tax."], [N + 1, `Check: ${$(N + 1)} with tax is more than ${$(T)}.`], [N - 1, `Check: ${$(N - 1)} with tax is less than ${$(T)}.`]], `${$(T)} is 100% + ${P(p)} = ${P(100 + p)} of the price. ${$(T)} ${D} ${F5(1 + p / 100)} = ${$(N)}.`);
};
const ttF: Gen = (r, l) => {
  const { B, p, L, a, N } = re(() => { const B = 10 * int(r, 20, 60), p = pick(r, [4, 5, 6, 8, 10, 12]), L = 500 * int(r, 1, 6), a = 100 * int(r, 3, 45); return { B, p, L, a, N: L + a }; }), v = (p * a) / 100, c = who(r);
  return nm(r, l, `${c} earns ${$(B)} a week plus ${p}% of the sales above ${$(L)}. This week ${c} earns ${$(B + v)}. ${form(r, "How much are the sales?", "What are the sales of the week?")}`, N, [[a, `Those are only the sales above ${$(L)}.`], [Math.round((100 * (B + v)) / p), `First take off the ${$(B)}: only the rest is commission.`], [L + v, `${$(v)} is only ${p}% of the sales above ${$(L)}.`], [N + L, `The ${$(L)} is added twice.`], [Math.round((100 * (B + v)) / p) + L, `First take off the ${$(B)}: only the rest is commission.`], [N + 100, `Then the pay would be ${$(p)} more.`], [N - 100, `Then the pay would be ${$(p)} less.`]], `The commission is ${$(B + v)} ${M} ${$(B)} = ${$(v)}. ${$(v)} ${D} ${F5(p / 100)} = ${$(a)}, and ${$(a)} + ${$(L)} = ${$(N)}.`);
};

// ======================= 3.4.1 percent of change =======================
/** two numbers whose percent of change is one of a few easy decimals */
const two2 = (r: Rnd, lo: number, hi: number, up = half(r)) => re(() => { const a = int(r, lo, hi), v = int(r, 4, up ? 140 : 90) / pick(r, [1, 1, 2]), b = (a * upTo(v, up)) / 100; return a !== 100 && v !== 100 && isInt(b) && v > 3 && b !== 100 ? { a, b, v, up, d: Math.abs(b - a) } : undefined; });
const cw1 = (a: number, b: number, m = false) => { const s = m ? $ : F, d = Math.abs(a - b); return `The change is ${s(Math.max(a, b))} ${M} ${s(Math.min(a, b))} = ${s(d)}. ${s(d)} ${D} ${s(a)} = ${F5(d / a)} = ${P((100 * d) / a)}`; };
const pcA: Gen = retry((r, l) => {
  const { a, b, v, up, d } = two2(r, 40, 480), g = up ? 1 : -1;
  return cq(r, l, form(r, `What is the percent of change from ${a} to ${b}?`, `A number changes from ${a} to ${b}. What is the percent of change?`), g * v, [[(g * 100 * d) / b, `Divide the change by the first number, ${a}, not by ${b}.`], [g * d, `${d} is the change itself, not the percent.`], [-g * d, `${d} is the change itself, not the percent.`], [(g * 100 * b) / a, "That compares the two numbers. Take only the change."], [g * (v + 10), "That is 10% too much."]], `${cw1(a, b)}, and the number gets ${up ? "greater" : "smaller"}.`);
});
const pcB: Gen = (r, l) => {
  const { a, b, v, up, d } = two2(r, 60, 960), w = up ? "grows" : "falls";
  return pc(r, l, `A number ${w} from ${a} to ${F(b)}. ${form(r, `By what percent does it ${up ? "grow" : "fall"}?`, `What is the percent ${up ? "increase" : "decrease"}?`)}`, v, [[(100 * d) / b, `Divide by the first number, ${a}, not by the new one.`], [d, "That is the change itself, not the percent."], [(100 * b) / a, "That is the new number in percent, not the change."], [v / 10, "The decimal point is one place too far to the left."], [v + 5, "That is 5% too much."], [v - 5, "That is 5% too little."]].filter(([x]) => (x as number) > 0) as NC[], `${cw1(a, b)}.`);
};
const pcC: Gen = (r, l) => {
  const { p, N, up, v } = re(() => { const p = int(r, 4, 85), N = 5 * int(r, 12, 190), up = half(r), v = (N * upTo(p, up)) / 100; return isInt(v * 2) && p % 10 && N % 100 ? { p, N, up, v } : undefined; }), c = (p * N) / 100;
  return nd(r, l, form(r, `Which number is ${p}% ${up ? "greater" : "less"} than ${N}?`, `${up ? "Increase" : "Decrease"} ${N} by ${p}%. What is the new number?`), v, [[c, "That is only the change."], [up ? N - c : N + c, `The number must get ${up ? "greater" : "less"}.`], [up ? N + p : N - p, `${p}% is not the number ${p}.`], [v + 10, "That is 10 too much."], [v - 10, "That is 10 too little."]].filter(([x]) => (x as number) > 0) as NC[], `${all(p, up)}. ${of(upTo(p, up), N)}.`);
};
const pcD: Gen = (r, l) => {
  const p = pick(r, [2.5, 3, 6, 8, 12, 12.5, 15, 18, 24, 32, 35, 37.5, 45, 62.5]), up = half(r), v = upTo(p, up) / 100;
  return nd(r, l, form(r, `Which factor makes a number ${P(p)} ${up ? "greater" : "smaller"}?`, `By which number do you multiply to ${up ? "increase" : "decrease"} an amount by ${P(p)}?`), v, [[p / 100, `That gives only the change, ${P(p)} of the number.`], [upTo(p, !up) / 100, `That makes the number ${up ? "smaller" : "greater"}.`], [upTo(p / 10, up) / 100, `That is a change of only ${F5(p / 10)}%.`], [v * 10, "The decimal point is one place too far to the right."], [p / 10, "The whole number, 100%, is missing here."], [v / 10, "The decimal point is one place too far to the left."]].filter(([x]) => at(x as number, 3)) as NC[], `${all(p, up)}, and as a decimal that is ${F5(v)}.`);
};
const pcE: Gen = (r, l) => {
  const up = half(r), L = re(() => { const L = Array.from({ length: 4 }, () => two2(r, 12, 320, up)).sort((a, b) => b.v - a.v); return L.every((x, i) => !i || L[i - 1].v - x.v >= 3) && L.slice(1).some((x) => x.d > L[0].d + 2) && L.slice(1).some((x) => x.d < L[0].d) && new Set(L.map((x) => x.a)).size === 4 ? L : undefined; }), t = (x: { a: number; b: number }) => `from ${x.a} to ${x.b}`;
  return tq(l, form(r, `Which change is the greatest percent ${up ? "increase" : "decrease"}?`, `Which number ${up ? "grows" : "falls"} by the greatest percent?`), t(L[0]), L.slice(1).map((x): TCand => [t(x), `The change is ${x.d}, and that is ${P(x.v)} of ${x.a}, less than ${P(L[0].v)}.`]), `The change is ${L[0].d}: ${L[0].d} ${D} ${L[0].a} = ${F5(L[0].v / 100)} = ${P(L[0].v)}.`);
};
const pcF: Gen = retry((r, l) => {
  const p = five(r, 10, 60), q = five(r, 10, 60), a = half(r), b = half(r), f = (upTo(p, a) * upTo(q, b)) / 100, v = f - 100, s = (a ? p : -p) + (b ? q : -q), w = (up: boolean) => (up ? "grows" : "falls"); if (!at(v, 1) || Math.abs(v) < 1 || v > 120) return undefined;
  return cq(r, l, `A number ${w(a)} by ${p}% and then ${w(b)} by ${q}%. ${form(r, "What is the percent of change in all?", "How much has it changed in all?")}`, v, [[s, `The two percents cannot be added: the ${q}% is taken from the new number.`], [-s, `The two percents cannot be added: the ${q}% is taken from the new number.`], [f, "That is the last number in percent, not the change."], [b ? q : -q, "That is only the second change."], [a ? p : -p, "That is only the first change."]], `Start with 100. ${a ? "+" : M}${p}% gives ${upTo(p, a)}, and ${of(upTo(q, b), upTo(p, a))}. From 100 to ${F(f)} the ${v > 0 ? "increase" : "decrease"} is ${P(Math.abs(v))}.`);
});

// ======================= 3.4.2 percent of change: word problems =======================
const cwA: Gen = (r, l) => {
  const { a, b, v, up, d } = re(() => { const up = half(r), v = int(r, 4, up ? 95 : 70) / pick(r, [1, 2]), a = 50 * int(r, 12, 190), b = (a * upTo(v, up)) / 100; return isInt(b) && v >= 4 && a !== 1000 ? { a, b, v, up, d: Math.abs(a - b) } : undefined; }), g = up ? "grow" : "fall";
  const s = pick(r, [`Ten years ago a town had ${cm(a)} people. Now it has ${cm(b)}.`, `Last month an app had ${cm(a)} users. Now it has ${cm(b)}.`, `Last winter a lake had ${cm(a)} wild ducks. Now it has ${cm(b)}.`]);
  return pc(r, l, `${s} By what percent did the number ${g}?`, v, [[(100 * d) / b, `Divide the change by the old number, ${cm(a)}, not by the new one.`], [(100 * b) / a, "That is the new number in percent of the old one, not the change."], [v / 10, "The decimal point is one place too far to the left."], [v * 10, "The decimal point is one place too far to the right."], [v + 4, "That is 4% too much."], [v - 2, "That is 2% too little."]].filter(([x]) => (x as number) > 0) as NC[], `${cw1(a, b)}.`);
};
const cwB: Gen = (r, l) => {
  const { a, p, up, v } = re(() => { const p = int(r, 6, 85), a = 20 * int(r, 8, 90), up = half(r), v = (a * upTo(p, up)) / 100; return p % 10 && isInt(v) ? { a, p, up, v } : undefined; }), c = (a * p) / 100, m = up ? "more" : "fewer";
  const q = pick(r, [`A video had ${cm(a)} views on Monday and ${p}% ${m} on Tuesday. How many views did it have on Tuesday?`, `A bakery sold ${cm(a)} rolls in May and ${p}% ${m} in June. How many rolls did it sell in June?`, `A ski resort had ${cm(a)} guests in January and ${p}% ${m} in February. How many guests came in February?`]);
  return nd(r, l, q, v, [[c, "That is only the change."], [up ? a - c : a + c, `The second number must be ${up ? "greater" : "smaller"}.`], [up ? a + p : a - p, `${p}% is not the number ${p}.`], [v + 20, "That is 20 too many."], [v - 20, "That is 20 too few."]].filter(([x]) => (x as number) > 0) as NC[], `${all(p, up)}. ${of(upTo(p, up), a)}.`);
};
const cwC: Gen = (r, l) => {
  const { x, y } = re(() => { const x = two2(r, 40, 240, false), y = two2(r, 40, 240, false); return x.v < 40 && y.v < 40 && x.v - y.v >= 1.5 && x.d < y.d ? { x, y } : undefined; }), [A, B] = names(r, 2), f = half(r), [n1, z1, n2, z2] = f ? [A, x, B, y] : [B, y, A, x], t = (n: string, v: number) => `${n}, by ${P(v)}`;
  return tq(l, `${n1}'s time for a run falls from ${z1.a} to ${z1.b} seconds, and ${n2}'s from ${z2.a} to ${z2.b}. ${form(r, "Who gets faster by the greater percent?", "Whose time falls by the greater percent?")}`, t(A, x.v), [[t(B, y.v), `${B} saves more seconds, but that is a smaller percent.`], [t(A, y.v), `${P(y.v)} is the change of ${B}'s time.`], [t(B, x.v), `${P(x.v)} is the change of ${A}'s time.`]], `${x.d} ${D} ${x.a} = ${F5(x.v / 100)} = ${P(x.v)}, and ${y.d} ${D} ${y.a} = ${F5(y.v / 100)} = ${P(y.v)}.`);
};
const cwD: Gen = (r, l) => {
  const { a, d, up, v, b } = re(() => { const a = int(r, 16, 240), d = int(r, 2, 60), up = half(r), v = (100 * d) / a, b = up ? a + d : a - d; return isInt(v * 2) && v >= 4 && v < 70 && a !== 100 ? { a, d, up, v, b } : undefined; }), w = pick(r, ["ticket", "phone plan", "gym pass", "train pass"]);
  return pc(r, l, `A ${w} costs ${$(b)} now, after the price went ${up ? "up" : "down"} by ${$(d)}. ${form(r, `By what percent did the price ${up ? "rise" : "fall"}?`, `What percent ${up ? "increase" : "decrease"} is that?`)}`, v, [[(100 * d) / b, `${$(b)} is the new price. Divide by the old one, ${$(a)}.`], [d, "Those are dollars, not percents."], [(100 * d) / (up ? b + d : b - d), `The old price was ${$(b)} ${up ? M : "+"} ${$(d)} = ${$(a)}.`], [v + 5, "That is 5% too much."], [v - 2, "That is 2% too little."], [v / 2, "That is only half of it."], [v * 2, "That is twice as much."]].filter(([x]) => (x as number) > 0) as NC[], `The old price was ${$(b)} ${up ? M : "+"} ${$(d)} = ${$(a)}. ${$(d)} ${D} ${$(a)} = ${F5(v / 100)} = ${P(v)}.`);
};
const cwE: Gen = (r, l) => {
  const { N, p, q, m, v, up } = re(() => { const N = 100 * int(r, 12, 90), p = five(r, 5, 45), q = five(r, 5, 45), up = half(r), m = (N * upTo(p, up)) / 100, v = (m * upTo(q, !up)) / 100; return isInt(m) && isInt(v) ? { N, p, q, m, v, up } : undefined; }), g = (b: boolean) => (b ? "rose" : "fell"), s = pick(r, ["museum", "zoo", "theater", "swimming pool"]);
  return nd(r, l, `A ${s} had ${cm(N)} visitors in April. The number ${g(up)} by ${p}% in May and ${g(!up)} by ${q}% in June. How many visitors came in June?`, v, [[(N * (100 + (up ? p - q : q - p))) / 100, `The ${q}% is taken from the May number, not from April.`], [m, "That is the number for May."], [(N * upTo(q, !up)) / 100, "That leaves out the change in May."], [(m * upTo(q, up)) / 100, `The number ${g(!up)} in June.`], [v + 100, "That is 100 too many."], [v - 100, "That is 100 too few."]].filter(([x]) => isInt(x as number)) as NC[], `May: ${of(upTo(p, up), N)}. June: ${of(upTo(q, !up), m)}.`);
};
const cwF: Gen = retry((r, l) => {
  const p = five(r, 10, 60), q = five(r, 10, 60), a = half(r), b = half(r), f = (upTo(p, a) * upTo(q, b)) / 100, v = f - 100, s = (a ? p : -p) + (b ? q : -q), w = (up: boolean) => (up ? "grows" : "shrinks"); if (!at(v, 1) || Math.abs(v) < 1 || v > 130) return undefined;
  return cq(r, l, `The length of a rectangle ${w(a)} by ${p}%, and its width ${w(b)} by ${q}%. ${form(r, "What is the percent of change of the area?", "How does the area change?")}`, v, [[s, "The percents cannot be added: the area is length times width."], [-s, "The percents cannot be added: the area is length times width."], [f, "That is the new area in percent, not the change."], [a ? p : -p, "That is only the change of the length."], [b ? q : -q, "That is only the change of the width."]], `The area is ${F5(upTo(p, a) / 100)} ${X} ${F5(upTo(q, b) / 100)} = ${F5(f / 100)} times as great. ${F5(f / 100)} is ${P(f)}, so the ${v > 0 ? "increase" : "decrease"} is ${P(Math.abs(v))}.`);
});

// ======================= 3.4.3 percent error (Metric and US) =======================
const me = () => u("meters", "yards"), kg = () => u("kilograms", "pounds"), ce = () => u("centimeters", "inches");
/** a real value a and a measured value b with a percent error of v */
const err = (r: Rnd, lo: number, hi: number, max = 40) => re(() => { const a = int(r, lo, hi), d = int(r, 1, Math.ceil(a * 0.4)), up = half(r), v = (100 * d) / a, b = up ? a + d : a - d; return isInt(v * 2) && v <= max && a !== 100 ? { a, b, d, v, up } : undefined; });
const eW = (a: number, b: number) => `The error is ${F(Math.max(a, b))} ${M} ${F(Math.min(a, b))} = ${F(Math.abs(a - b))}. ${F(Math.abs(a - b))} ${D} ${F(a)} = ${F5(Math.abs(a - b) / a)} = ${P((100 * Math.abs(a - b)) / a)}`;
const peA: Gen = (r, l) => {
  const { a, b, d, v } = err(r, u(20, 24), u(320, 260)), c = who(r), [t, w] = pick(r, [["bridge", "long"], ["tower", "high"], ["river", "wide"], ["wall", "long"]]);
  return pc(r, l, `${c} ${form(r, "estimates", "guesses")} that a ${t} is ${b} ${me()} ${w}. Really it is ${a} ${me()} ${w}. What is the percent error?`, v, [[(100 * d) / b, `Divide the error by the real value, ${a}, not by the estimate.`], [d, `That is the error in ${me()}, not in percent.`], [(100 * b) / a, "That is the estimate in percent, not the error."], [v / 10, "The decimal point is one place too far to the left."], [v + 5, "That is 5% too much."], [v - 2, "That is 2% too little."], [v * 2, "That is twice the error."]].filter(([x]) => (x as number) > 0) as NC[], `${eW(a, b)}.`);
};
const peB: Gen = (r, l) => {
  const { a, b, d, v } = re(() => { const a = pick(r, u([2, 2.5, 4, 5, 8, 12.5, 20, 25], [1.5, 3, 6, 7.5, 12, 15, 16, 30])), v = int(r, 1, 16) / 2, d = (a * v) / 100, b = half(r) ? a + d : a - d; return at(d) ? { a, b, d, v } : undefined; });
  return pc(r, l, form(r, `A scale shows ${F(b)} ${kg()} for a weight of exactly ${F(a)} ${kg()}. What is its percent error?`, `A bag of ${F(b)} ${kg()} should weigh ${F(a)} ${kg()}. How great is the percent error?`), v, [[d, `That is the error in ${kg()}, not in percent.`], [v * 10, "The decimal point is one place too far to the right."], [v / 10, "The decimal point is one place too far to the left."], [100 - v, "That is the part that is right."], [v * 2, "That is twice the error."], [v / 2, "That is only half of the error."], [v + 1, "That is 1% too much."]], `${eW(a, b)}.`);
};
const peC: Gen = (r, l) => {
  const least = half(r), L = re(() => { const L = Array.from({ length: 4 }, () => err(r, u(16, 20), u(260, 220), 30)).sort((x, y) => (least ? x.v - y.v : y.v - x.v)); return L.every((x, i) => !i || Math.abs(L[i - 1].v - x.v) >= 1) && L.slice(1).some((x) => (least ? x.d < L[0].d : x.d > L[0].d)) && new Set(L.map((x) => x.a)).size === 4 ? L : undefined; }), t = (x: { a: number; b: number }) => `${x.b} instead of ${x.a} ${me()}`;
  return tq(l, `Four lengths are measured. ${form(r, `Which measurement has the ${least ? "smallest" : "greatest"} percent error?`, `In which one is the percent error the ${least ? "smallest" : "greatest"}?`)}`, t(L[0]), L.slice(1).map((x): TCand => [t(x), `The error is ${x.d}, and that is ${P(x.v)} of ${x.a}, ${least ? "more" : "less"} than ${P(L[0].v)}.`]), `The error is ${L[0].d}: ${L[0].d} ${D} ${L[0].a} = ${F5(L[0].v / 100)} = ${P(L[0].v)}.`);
};
const peD: Gen = retry((r, l) => {
  const a = pick(r, u([40, 50, 60, 70, 80], [44, 52, 64, 72, 88])), p = pick(r, [2, 2.5, 3, 4, 5]), e = (a * p) / 100, R1 = (x: number) => Math.round(x * 10) / 10, g = R1(e * (0.4 + 0.5 * r())), v = R1(half(r) ? a + g : a - g);
  if (g >= e || g <= 0 || e >= p - 0.05) return undefined;
  const o = [a + p, a - p, R1(a + e * 1.4), R1(a - e * 1.4), R1(a + e * 2), R1(a - e * 2)].filter((x) => Math.abs(x - a) > e * 1.15);
  return pickQ(r, l, `The percent error of a scale is at most ${P(p)}. A box really weighs ${a} ${kg()}. ${form(r, "Which weight can the scale show?", "Which weight is possible on the scale?")}`, `${F(v)} ${kg()}`, o.map((x): TCand => [`${F(x)} ${kg()}`, `This is ${F(Math.abs(x - a))} ${kg()} away, but ${P(p)} of ${a} is only ${F(e)}.`]), `${of(p, a)}, so the scale shows from ${F(a - e)} to ${F(a + e)} ${kg()}.`);
});
const peE: Gen = (r, l) => {
  const { a, b, v, up } = re(() => { const x = err(r, u(20, 24), u(400, 360), 35); return x.v >= 4 && isInt(x.v) ? x : undefined; }), h = up ? "high" : "low";
  return nd(r, l, form(r, `A guess for a length is ${b} ${me()}. It is too ${h}, and the percent error is ${v}%. How many ${me()} is the real length?`, `${who(r)} guesses ${b} ${me()}. This is too ${h}, with a percent error of ${v}%. What is the real length in ${me()}?`), a, [[(b * upTo(v, !up)) / 100, `The ${v}% is taken from the real length, not from ${b}.`], [up ? b - v : b + v, `${v}% is not ${v} ${me()}.`], [(b * upTo(v, up)) / 100, `The guess is too ${h}, so the real length is ${up ? "less" : "greater"}.`], [Math.abs(a - b), `That is only the error in ${me()}.`], [a + 5, `That is 5 ${me()} too much.`], [a - 5, `That is 5 ${me()} too little.`]].filter(([x]) => at(x as number)) as NC[], `The guess is ${all(v, up)} of the real length. ${b} ${D} ${F5(upTo(v, up) / 100)} = ${a}.`);
};
const peF: Gen = (r, l) => {
  const { a, b, e } = re(() => { const e = pick(r, [2, 4, 5, 10, 15, 20, 25, 30]), a = pick(r, u([10, 20, 30, 40, 50, 60, 80, 25], [8, 12, 16, 24, 36, 40, 20, 50])), b = (a * upTo(e, half(r))) / 100; return isInt(b) ? { a, b, e } : undefined; }), A = a * a, B = b * b, v = Math.round((10000 * Math.abs(A - B)) / A) / 100;
  return pc(r, l, `The side of a square is ${a} ${ce()}, but ${who(r)} measures ${b}. ${form(r, "What is the percent error of the area?", "What percent error does this give for the area?")}`, v, [[e, "That is the percent error of the side, not of the area."], [2 * e, "The percent error of an area is not exactly twice as great. Work out both areas."], [4 * e, "That is the change of all four sides. The area is side times side."], [(100 * Math.abs(A - B)) / B, "Divide by the real area, not by the measured one."], [e / 2, "The error of the area is greater than that of the side."], [Math.abs(a - b), `That is the error of the side in ${ce()}.`], [v + 5, "That is 5% too much."]], `The areas are ${b} ${X} ${b} = ${cm(B)} and ${a} ${X} ${a} = ${cm(A)}. The error is ${cm(Math.abs(A - B))}, and ${cm(Math.abs(A - B))} ${D} ${cm(A)} = ${F5(v / 100)} = ${P(v)}.`);
};

// ======================= 3.4.4 the original amount =======================
const orig = (r: Rnd, up: boolean, st = 5) => re(() => { const p = int(r, 4, up ? 90 : 80), N = st * int(r, 20, 280), v = (N * upTo(p, up)) / 100; return p % 10 && isInt(v) && N % 1000 && v !== 100 ? { p, N, v } : undefined; });
/** the slips of the amount before a change of p% to v */
const os = (v: number, p: number, up: boolean): NC[] => { const N = (100 * v) / upTo(p, up); return [[(v * upTo(p, !up)) / 100, `The ${P(p)} was taken from the first number, not from ${F(v)}.`], [up ? v - p : v + p, `${P(p)} is not the number ${F(p)}.`], [(v * upTo(p, up)) / 100, "That makes the change a second time. Go back instead."], [Math.abs(N - v), "That is only the change."], [N + 10, "That is 10 too much."], [N - 10, "That is 10 too little."]]; };
const oy = (v: number, p: number, up: boolean, m = false) => { const s = m ? $ : F; return `${s(v)} is ${all(p, up)} of the first amount. ${s(v)} ${D} ${F5(upTo(p, up) / 100)} = ${s((100 * v) / upTo(p, up))}.`; };
const whole = (c: NC[]) => c.filter(([x]) => isInt(x) && x > 0);
const poA: Gen = (r, l) => {
  const { p, N, v } = orig(r, true), q = pick(r, [`A club grew by ${p}% and has ${cm(v)} members now. How many members did it have before?`, `After an increase of ${p}%, a school has ${cm(v)} students. How many students were there before?`, `A channel gained ${p}% and now has ${cm(v)} followers. How many followers did it have before?`]);
  return nd(r, l, q, N, whole(os(v, p, true)), oy(v, p, true));
};
const poB: Gen = (r, l) => {
  const { p, N, v } = orig(r, false), q = pick(r, [`The number of frogs in a pond fell by ${p}%. Now there are ${cm(v)}. How many were there before?`, `After a decrease of ${p}%, a village has ${cm(v)} people. How many people lived there before?`, `A store sold ${p}% of its pens and has ${cm(v)} left. How many pens did it have before?`]);
  return nd(r, l, q, N, whole(os(v, p, false)), oy(v, p, false));
};
const poC: Gen = retry((r, l) => {
  const up = half(r), { p, v } = orig(r, up), f = F5(upTo(p, up) / 100), g = F5(upTo(p, !up) / 100), V = cm(v), [s, n] = pick(r, [["The number of birds on an island", "old number n"], ["The number of cars on a road", "old number n"], ["The number of seats in a hall", "old number n"]]); if (v % 1) return undefined;
  return pickQ(r, l, `${s} ${up ? "grew" : "fell"} by ${p}% to ${V}. ${form(r, `Which equation gives the ${n}?`, `With which equation do you find the ${n}?`)}`, `${f}n = ${V}`, [[`${F5(p / 100)}n = ${V}`, `${F5(p / 100)}n is only the change, not the new number.`], [`${g}n = ${V}`, `The number ${up ? "grew" : "fell"}, so the factor is ${up ? "greater" : "less"} than 1.`], [`n = ${f} ${X} ${V}`, `The ${p}% belongs to the old number, not to ${V}.`], [`n = ${g} ${X} ${V}`, `The ${p}% belongs to the old number, not to ${V}.`]], `The new number is ${all(p, up)} of the old one, or ${f} times n.`);
});
const poD: Gen = (r, l) => {
  const { p, N, c, up } = re(() => { const up = half(r), { p, N } = orig(r, up), c = (p * N) / 100; return isInt(c) && c > 9 ? { p, N, c, up } : undefined; }), v = up ? N + c : N - c, [s, w] = pick(r, [["books in a library", "books"], ["trees in a forest", "trees"], ["bikes in a city", "bikes"], ["workers in a factory", "workers"]]);
  return nd(r, l, `The number of ${s} ${up ? "grew" : "fell"} by ${p}%. That was ${cm(c)} ${w} ${up ? "more" : "fewer"}. How many ${w} are there now?`, v, whole([[N, `That is the number before. The ${cm(c)} must still be ${up ? "added" : "taken off"}.`], [up ? N - c : N + c, `The number ${up ? "grew" : "fell"}, so ${up ? "add" : "subtract"} the ${cm(c)}.`], [up ? c + p : c * 2, "First find 100%, the number before."], [v + 10, "That is 10 too many."], [v - 10, "That is 10 too few."]]), `${cm(c)} is ${p}% of the number before: ${cm(c)} ${D} ${F5(p / 100)} = ${cm(N)}. ${cm(N)} ${up ? "+" : M} ${cm(c)} = ${cm(v)}.`);
};
const poE: Gen = (r, l) => {
  const { N, p, q, m, v } = re(() => { const N = 20 * int(r, 8, 120), p = five(r, 10, 60), q = five(r, 10, 60), m = (N * (100 + p)) / 100, v = (m * (100 - q)) / 100; return isInt(m) && isInt(v) && N !== v ? { N, p, q, m, v } : undefined; }), [s, w] = pick(r, [["club", "members"], ["website", "users"], ["town", "people"]]);
  return nd(r, l, `A ${s} grew by ${p}% in the first year and lost ${q}% of its ${w} in the second. Now it has ${cm(v)} ${w}. How many did it have ${form(r, "at the start", "before both changes")}?`, N, whole([[(100 * v) / (100 + p - q), "The two percents cannot be added or subtracted. Go back one step at a time."], [m, "That is the number after the first year."], [(v * (100 + p) * (100 - q)) / 10000, "That makes both changes again. Go back instead."], [(100 * v) / (100 + p), "That goes back only one of the two steps."], [N + 20, "That is 20 too many."], [N - 20, "That is 20 too few."]]), `Go backward. ${cm(v)} ${D} ${F5(1 - q / 100)} = ${cm(m)} after the first year, and ${cm(m)} ${D} ${F5(1 + p / 100)} = ${cm(N)}.`);
};
const poF: Gen = (r, l) => {
  const { v, p, q, a, b } = re(() => { const v = 12 * int(r, 10, 120), p = five(r, 5, 60), q = half(r) ? p : five(r, 5, 60), a = (100 * v) / (100 + p), b = (100 * v) / (100 - q); return isInt(a) && isInt(b) ? { v, p, q, a, b } : undefined; }), w = pick(r, ["customers", "visitors", "orders"]);
  return nd(r, l, `Two shops both have ${cm(v)} ${w} this month. For Shop A that is ${p}% more than last month, for Shop B ${q}% less. How many more ${w} did Shop B have last month?`, b - a, whole([[((p + q) * v) / 100, `The percents belong to last month's numbers, not to ${cm(v)}.`], [b - v, "That is only the change of Shop B."], [v - a, "That is only the change of Shop A."], [b, "That is last month's number of Shop B."], [a, "That is last month's number of Shop A."], [b - a + 10, "That is 10 too many."], [b - a - 10, "That is 10 too few."]]), `Shop A had ${cm(v)} ${D} ${F5(1 + p / 100)} = ${cm(a)}, and Shop B had ${cm(v)} ${D} ${F5(1 - q / 100)} = ${cm(b)}. ${cm(b)} ${M} ${cm(a)} = ${cm(b - a)}.`);
};

// ======================= 3.5.1 markups and sales =======================
const cash = (c: NC[]) => c.filter(([x]) => at(x) && x > 0);
const msA: Gen = (r, l) => {
  const { p, N, c } = re(() => { const p = pick(r, [35, 45, 55, 62.5, 37.5, 65, 85, 95, 110, 120, 150]), N = 2 * int(r, 9, 120), c = (p * N) / 100; return at(c) ? { p, N, c } : undefined; }), w = pick(r, THING);
  return nm(r, l, form(r, `A store buys a ${w} for ${$(N)} and marks it up by ${P(p)}. What is the selling price?`, `A ${w} costs a store ${$(N)}. The markup is ${P(p)}. For how much does the store sell it?`), N + c, cash([[c, "That is only the markup."], [N + p, `${P(p)} is not ${$(p)}.`], [N - c, "A markup is added to the cost."], [N + c + N, "The cost is added twice."], [N + c / 10, `The markup is ${$(c)}, not ${$(c / 10)}.`]]), `The markup is ${of(p, N, true)}. ${$(N)} + ${$(c)} = ${$(N + c)}.`);
};
const msB: Gen = (r, l) => {
  const { p, N, c } = re(() => { const p = pick(r, [12, 16, 18, 24, 28, 32, 36, 42, 12.5, 37.5]), N = 5 * int(r, 5, 80), c = (p * N) / 100; return at(c) && N !== 100 ? { p, N, c } : undefined; }), w = pick(r, THING);
  return nm(r, l, form(r, `The price tag of a ${w} says ${$(N)}. It is marked down by ${P(p)}. What is the sale price?`, `A ${w} with a price of ${$(N)} gets a markdown of ${P(p)}. How much is it now?`), N - c, cash([[c, "That is only the markdown."], [N - p, `${P(p)} is not ${$(p)}.`], [N + c, "A markdown makes the price lower."], [N - c / 10, `The markdown is ${$(c)}, not ${$(c / 10)}.`], [N - c - 5, "That is $5 too little."]]), `You pay ${all(p, false)}. ${of(100 - p, N, true)}.`);
};
const msC: Gen = (r, l) => {
  const { N, p, q, m, v } = re(() => { const N = 2 * int(r, 8, 110), p = pick(r, [40, 50, 60, 70, 75, 80, 90, 120]), q = pick(r, [10, 15, 20, 25, 30, 35, 40]), m = (N * (100 + p)) / 100, v = (m * (100 - q)) / 100; return at(m, 1) && at(v) ? { N, p, q, m, v } : undefined; }), w = pick(r, THING);
  return nm(r, l, `A store buys a ${w} for ${$(N)} and marks it up by ${p}%. Later it is ${q}% off. ${form(r, "What does a customer pay then?", "What is the sale price?")}`, v, cash([[(N * (100 + p - q)) / 100, `The ${q}% is taken from the marked-up price, not from the cost.`], [m, "That is the price before the sale."], [m - v, "That is only the discount."], [(N * (100 - q)) / 100, "That leaves out the markup."], [m - q, `${q}% is not ${$(q)}.`], [m + (m * q) / 100, "The discount is taken off, not added."]]), `Marked up: ${of(100 + p, N, true)}. On sale: ${of(100 - q, m, true)}.`);
};
const msD: Gen = (r, l) => {
  const { p, N, T } = re(() => { const p = pick(r, [15, 24, 35, 45, 55, 62.5, 65, 72, 85, 95, 125, 140]), N = 2 * int(r, 9, 160), T = (N * (100 + p)) / 100; return at(T, 1) && N !== 100 ? { p, N, T } : undefined; }), w = pick(r, THING), c = T - N;
  return pc(r, l, `A shop pays ${$(N)} for a ${w} and sells it for ${$(T)}. ${form(r, "What percent is the markup?", "By what percent is it marked up?")}`, p, [[(100 * c) / T, `The markup is a percent of the cost, ${$(N)}, not of the price.`], [100 + p, "That is the whole price in percent of the cost."], [c, "Those are dollars, not percents."], [p / 10, "The decimal point is one place too far to the left."], [p + 5, "That is 5% too much."], [p - 5, "That is 5% too little."], [Math.abs(100 - p), "That is not the part that was added."]].filter(([x]) => (x as number) > 0) as NC[], `The markup is ${$(T)} ${M} ${$(N)} = ${$(c)}. ${$(c)} ${D} ${$(N)} = ${F5(p / 100)} = ${P(p)}.`);
};
const msE: Gen = (r, l) => {
  const { p, q, v } = re(() => { const p = five(r, 30, 150), q = five(r, 10, 40), v = ((100 + p) * (100 - q)) / 100 - 100; return v > 3 && at(v, 1) && p !== 100 ? { p, q, v } : undefined; }), w = pick(r, THING);
  return pc(r, l, `A store marks a ${w} up by ${p}% and then sells it at ${q}% off. ${form(r, "What percent of the cost is the profit?", "How great is the profit, in percent of the cost?")}`, v, [[p - q, `The ${q}% is taken from the higher price, so it is more than ${q}% of the cost.`], [v + 100, "That is the sale price in percent of the cost."], [p, "That leaves out the sale."], [p + q, "The sale makes the profit smaller."], [q, "That is the discount, not the profit."], [v + 5, "That is 5% too much."], [v - 2, "That is 2% too little."]].filter(([x]) => (x as number) > 0) as NC[], `Take a cost of $100. The price is ${$(100 + p)}, and ${of(100 - q, 100 + p, true)}. The profit is ${$(v)} for each $100, or ${P(v)}.`);
};
const msF: Gen = (r, l) => {
  const { N, p, q, m, v } = re(() => { const N = 2 * int(r, 8, 100), p = pick(r, [20, 25, 30, 35, 40, 50, 60]), q = pick(r, [10, 20, 25, 30, 40]), m = (N * (100 + p)) / 100, v = (100 * m) / (100 - q); return at(m) && at(v, 1) && p !== q ? { N, p, q, m, v } : undefined; }), w = pick(r, THING);
  return nm(r, l, `A store pays ${$(N)} for a ${w}. In a sale at ${q}% off, it still wants to get ${p}% more than it paid. ${form(r, "What price must the tag show before the sale?", "What must the regular price be?")}`, v, cash([[m, "That is what the store wants to get in the sale."], [(m * (100 + q)) / 100, `The ${q}% is taken from the regular price, not from ${$(m)}.`], [(N * (100 + p + q)) / 100, "The two percents cannot be added."], [(m * (100 - q)) / 100, "The regular price is higher than the sale price."], [v + 5, "That is $5 too much."], [v - 2, "That is $2 too little."]]), `The sale price is ${of(100 + p, N, true)}. That is ${100 - q}% of the regular price: ${$(m)} ${D} ${F5(1 - q / 100)} = ${$(v)}.`);
};

// ======================= 3.5.2 find the percent =======================
const pcs = (v: number, o: NC[]): NC[] => ([...o, [v / 10, "The decimal point is one place too far to the left."], [v + 2, "That is 2% too much."], [v - 1, "That is 1% too little."], [v + 5, "That is 5% too much."], [v - 5, "That is 5% too little."]] as NC[]).filter(([x]) => x > 0 && at(x));
const fpA: Gen = (r, l) => {
  const { p, N, T } = re(() => { const p = pick(r, [4, 4.5, 5.5, 6, 6.5, 7, 7.5, 8, 8.5, 9.5]), N = 4 * int(r, 5, 90), T = (N * (100 + p)) / 100; return at(T) && N !== 100 ? { p, N, T } : undefined; }), t = T - N;
  return pc(r, l, `A ${pick(r, THING)} costs ${$(N)}. ${form(r, `With sales tax you pay ${$(T)}. What percent is the tax?`, `The total with sales tax is ${$(T)}. What is the tax rate?`)}`, p, pcs(p, [[t, "Those are dollars, not percents."], [100 + p, "That is the total in percent, not the tax."], [p + 1, "That is 1% too much."], [p * 2, "That is twice the tax."]]), `The tax is ${$(T)} ${M} ${$(N)} = ${$(t)}. ${$(t)} ${D} ${$(N)} = ${F5(p / 100)} = ${P(p)}.`);
};
const fpB: Gen = (r, l) => {
  const { p, N, T } = re(() => { const p = pick(r, [12, 15, 18, 24, 32, 35, 36, 42, 45, 12.5, 37.5, 62.5, 65]), N = 5 * int(r, 5, 90), T = (N * (100 - p)) / 100; return at(T) && N !== 100 ? { p, N, T } : undefined; }), t = N - T;
  return pc(r, l, form(r, `A ${pick(r, THING)} for ${$(N)} is on sale for ${$(T)}. What percent do you save?`, `The price of a ${pick(r, THING)} goes from ${$(N)} down to ${$(T)}. What percent is the markdown?`), p, pcs(p, [[100 - p, "That is what you still pay."], [(100 * t) / T, `Divide by the first price, ${$(N)}, not by the sale price.`], [t, "Those are dollars, not percents."]]), `The discount is ${$(N)} ${M} ${$(T)} = ${$(t)}. ${$(t)} ${D} ${$(N)} = ${F5(p / 100)} = ${P(p)}.`);
};
const fpC: Gen = (r, l) => {
  const { p, N, T } = re(() => { const p = pick(r, [12, 14, 15, 16, 18, 20, 22, 25]), N = 2 * int(r, 9, 90) + pick(r, [0, 0.5]), T = (N * (100 + p)) / 100; return at(T) ? { p, N, T } : undefined; }), t = T - N, c = who(r);
  return pc(r, l, `${pick(r, BILL)} costs ${$(N)}, and ${c} pays ${$(T)} with the tip. ${form(r, `What percent does ${c} give as a tip?`, "What percent is the tip?")}`, p, pcs(p, [[t, "Those are dollars, not percents."], [100 + p, "That is the total in percent, not the tip."], [(100 * t) / T, "Divide by the price without the tip."]]), `The tip is ${$(T)} ${M} ${$(N)} = ${$(t)}. ${$(t)} ${D} ${$(N)} = ${F5(p / 100)} = ${P(p)}.`);
};
const fpD: Gen = (r, l) => {
  const { n, c, p, T } = re(() => { const n = int(r, 3, 12), c = 2 * int(r, 6, 40), p = pick(r, [5, 10, 12.5, 15, 20, 25, 30, 35]), T = (n * c * (100 - p)) / 100; return at(T) && n * c !== 100 ? { n, c, p, T } : undefined; }), N = n * c, t = N - T, [w, w1] = pick(r, [["tickets", "ticket"], ["chairs", "chair"], ["jerseys", "jersey"], ["books", "book"]]);
  return pc(r, l, `One ${w1} costs ${$(c)}. A group pays only ${$(T)} for ${n} ${w}. ${form(r, "What percent is the discount?", "What percent does the group save?")}`, p, pcs(p, [[100 - p, "That is what the group pays."], [(100 * t) / T, "Divide by the full price, not by the lower one."], [t, "Those are dollars, not percents."], [(100 * t) / c, `Divide by the price of all ${n} ${w}, not of one.`]]), `The full price is ${n} ${X} ${$(c)} = ${$(N)}, and ${$(N)} ${M} ${$(T)} = ${$(t)}. ${$(t)} ${D} ${$(N)} = ${F5(p / 100)} = ${P(p)}.`);
};
const fpE: Gen = (r, l) => {
  const { p, q, v } = re(() => { const p = five(r, 10, 60), q = five(r, 10, 60), v = 100 - ((100 - p) * (100 - q)) / 100; return at(v, 1) ? { p, q, v } : undefined; });
  return pc(r, l, `A ${pick(r, THING)} is ${p}% off. Then another ${q}% is taken off the sale price. ${form(r, "Which single discount is the same?", "What percent is the discount in all?")}`, v, pcs(v, [[p + q, `The ${q}% is taken from the lower price, so the percents cannot be added.`], [100 - v, "That is what you still pay."], [(p * q) / 100, `That is ${q}% of ${p}%.`], [(p + q) / 2, "The middle of the two percents is not the discount in all."]].filter(([x]) => (x as number) < 100) as NC[]), `You pay ${100 - p}% and then ${100 - q}% of that: ${F5(1 - p / 100)} ${X} ${F5(1 - q / 100)} = ${F5(1 - v / 100)}, or ${P(100 - v)}. The discount is 100% ${M} ${P(100 - v)} = ${P(v)}.`);
};
const fpF: Gen = (r, l) => {
  const { N, p, q, m, T } = re(() => { const N = 5 * int(r, 6, 80), p = pick(r, [10, 15, 20, 25, 30, 35, 40, 60]), q = pick(r, [4, 5, 6, 7, 8, 9, 7.5]), m = (N * (100 - p)) / 100, T = (m * (100 + q)) / 100; return at(m, 1) && at(T) && m !== 100 ? { N, p, q, m, T } : undefined; }), t = T - m;
  return pc(r, l, `A ${pick(r, THING)} for ${$(N)} is ${p}% off. With sales tax on the sale price, you pay ${$(T)}. ${form(r, "What percent is the tax?", "What is the tax rate?")}`, q, pcs(q, [[(100 * t) / N, `The tax is a percent of the sale price, ${$(m)}, not of ${$(N)}.`], [t, "Those are dollars, not percents."], [q + 1, "That is 1% too much."], [q * 2, "That is twice the tax."], [Math.abs(100 - (100 * T) / N), "That compares the total with the regular price."]]), `The sale price is ${of(100 - p, N, true)}. The tax is ${$(T)} ${M} ${$(m)} = ${$(t)}, and ${$(t)} ${D} ${$(m)} = ${F5(q / 100)} = ${P(q)}.`);
};

// ======================= 3.5.3 percent of a number: tax, discount, and more =======================
const ptA: Gen = (r, l) => {
  const { p, N, v } = re(() => { const p = pick(r, [12.5, 37.5, 62.5, 17.5, 22.5, 7.5, 33, 48]), N = 4 * int(r, 8, 110), v = (p * N) / 100; return at(v) ? { p, N, v } : undefined; }), w = pick(r, THING), f = Math.floor(p);
  return nm(r, l, form(r, `A coupon takes ${P(p)} off a ${w} that costs ${$(N)}. How many dollars is that?`, `With a member card you save ${P(p)}. How much do you save on a ${w} for ${$(N)}?`), v, cash([[N - v, "That is what you still pay."], ...tenths(v), [(f * N) / 100 - (isInt(p) ? N / 100 : 0), `That is ${isInt(p) ? f - 1 : f}%, a little too little.`], [((f + 1) * N) / 100, `That is ${f + 1}%, a little too much.`]]), `${of(p, N, true)}.`);
};
const ptB: Gen = (r, l) => {
  const { a, b, p, s, t } = re(() => { const s = 4 * int(r, 6, 40), a = int(r, 40, 10 * s - 40) / 10, b = Math.round((s - a) * 10) / 10, p = pick(r, [5, 6, 7.5, 8, 9, 5.5, 6.5]), t = (p * s) / 100; return !isInt(a) && at(t) && Math.abs(a - b) > 2 ? { a, b, p, s, t } : undefined; }), [x, y] = some(r, ["book", "poster", "cap", "puzzle", "mug", "game"], 2);
  return nm(r, l, `You buy a ${x} for ${$(a)} and a ${y} for ${$(b)}. The sales tax is ${P(p)}. ${form(r, "How much is the tax?", "How many dollars of tax do you pay in all?")}`, t, cash([[s + t, "That is the total, not the tax."], [Math.round(a * p) / 100, `That is the tax for the ${x} only.`], [Math.round(b * p) / 100, `That is the tax for the ${y} only.`], ...tenths(t), [p, `${P(p)} is not ${$(p)}.`]]), `Both cost ${$(a)} + ${$(b)} = ${$(s)}. ${of(p, s, true)}.`);
};
const ptC: Gen = (r, l) => {
  const { N, p, q, v } = re(() => { const N = 20 * int(r, 15, 110), p = int(r, 9, 24), q = pick(r, [2, 3, 4, 5, 6, 7]), v = (N * (100 - p - q)) / 100; return { N, p, q, v }; }), c = who(r), x = (N * p) / 100, y = (N * q) / 100, s = pick(r, ["insurance", "a pension plan", "savings"]);
  return nm(r, l, `${c} earns ${$(N)}. ${p}% of it goes to taxes and ${q}% of it to ${s}. ${form(r, "How much is left?", `How much can ${c} keep?`)}`, v, cash([[x + y, "That is what is taken off."], [N - x, `That leaves out the ${q}%.`], [N - y, `That leaves out the ${p}%.`], [N - p - q, "Percents are not dollars."], [v + 20, "That is $20 too much."], [v - 20, "That is $20 too little."]]), `Both percents are of ${$(N)}: 100% ${M} ${p}% ${M} ${q}% = ${100 - p - q}%. ${of(100 - p - q, N, true)}.`);
};
const ptD: Gen = (r, l) => {
  const { N, p, s, m } = re(() => { const N = 5 * int(r, 8, 80), p = pick(r, [10, 12, 15, 20, 25, 30, 35]), s = pick(r, [4.5, 5.5, 6.5, 7.5, 8, 9]), m = (N * (100 - p)) / 100; return at(m) && N !== 100 ? { N, p, s, m } : undefined; }), t = pick(r, ["An online order", "An order of books", "A box of plants"]);
  return nm(r, l, `${t} costs ${$(N)}. You get ${p}% off, and then ${$(s)} is added for shipping. ${form(r, "How much do you pay in all?", "What is the total?")}`, m + s, cash([[m, "That leaves out the shipping."], [N - m + s, `That adds the shipping to the discount, not to the price.`], [((N + s) * (100 - p)) / 100, "There is no discount on the shipping."], [m - s, "The shipping is added, not taken off."], [N + s, "That leaves out the discount."], [N - p + s, `${p}% is not ${$(p)}.`]]), `The order: ${of(100 - p, N, true)}. With shipping: ${$(m)} + ${$(s)} = ${$(m + s)}.`);
};
const ptE: Gen = retry((r, l) => {
  const N = 10 * int(r, 4, 48), p = pick(r, [10, 20, 25, 30, 40, 50, 60]), q = pick(r, [5, 6, 8, 10, 4]), m = (N * (100 - p)) / 100, v = (m * (100 + q)) / 100, w = (N * (100 - p + q)) / 100, d = (N * q) / 100 - (m * q) / 100; if (![m, v, w, d, (N * (100 + q)) / 100].every((x) => at(x)) || near(v, w) || N === 100) return undefined;
  return pickQ(r, l, `A ${pick(r, THING)} costs ${$(N)}. It is ${p}% off, and the sales tax is ${q}%. ${form(r, "Does it matter what is worked out first?", "Is the total different if the tax comes first?")}`, `No, both ways give ${$(v)}`, [[`No, both ways give ${$(w)}`, `The two percents cannot be added: ${p}% off and ${q}% more is not ${p - q}% off.`], [`Yes, by ${$(d)}`, `Both ways multiply ${$(N)} by the same two numbers, only in another order.`], [`Yes, by ${$((N * q) / 100)}`, `Both ways multiply ${$(N)} by the same two numbers, only in another order.`]], `${$(N)} ${X} ${F5(1 - p / 100)} ${X} ${F5(1 + q / 100)} = ${$(v)}, and the order of the factors does not matter.`);
});
const ptF: Gen = (r, l) => {
  const { L, N, p, t } = re(() => { const L = 10 * int(r, 5, 20), N = L + 5 * int(r, 3, 50), p = pick(r, [4, 5, 6, 7, 8, 9]), t = (p * (N - L)) / 100; return at(t) && N - L !== 100 ? { L, N, p, t } : undefined; }), w = pick(r, ["coat", "dress", "pair of boots", "suit"]);
  return nm(r, l, `A state takes no tax on the first ${$(L)} of a price and ${p}% on the rest. ${form(r, `How much do you pay in all for a ${w} for ${$(N)}?`, `What is the total for a ${w} that costs ${$(N)}?`)}`, N + t, cash([[(N * (100 + p)) / 100, `The first ${$(L)} is free of tax.`], [N + (p * L) / 100, `The tax is on the rest, not on the first ${$(L)}.`], [N - L + t, `The first ${$(L)} must be paid too.`], [t, "That is only the tax."], [N, "That leaves out the tax."], [N - t, "The tax is added, not taken off."]]), `The rest is ${$(N)} ${M} ${$(L)} = ${$(N - L)}. The tax is ${of(p, N - L, true)}, and ${$(N)} + ${$(t)} = ${$(N + t)}.`);
};

// ======================= 3.5.4 the original price =======================
/** the slips of the price before p% off, from the sale price T */
const spS = (T: number, p: number): NC[] => { const N = (100 * T) / (100 - p); return cash([[(T * (100 + p)) / 100, `The ${P(p)} was taken from the original price, not from ${$(T)}.`], [T + p, `${P(p)} is not ${$(p)}.`], [(T * (100 - p)) / 100, "The original price is higher than the sale price."], [(100 * T) / p, `${$(T)} is ${P(100 - p)} of the price, not ${P(p)}.`], [N - T, "That is only the discount."], [N + 5, "That is $5 too much."], [N - 2, "That is $2 too little."]]); };
const spW = (T: number, p: number) => `${$(T)} is ${all(p, false)} of the original price. ${$(T)} ${D} ${F5(1 - p / 100)} = ${$((100 * T) / (100 - p))}`;
const sale = (r: Rnd, ps: number[], lo: number, hi: number, st = 4) => re(() => { const p = pick(r, ps), N = st * int(r, lo, hi), T = (N * (100 - p)) / 100; return at(T) && N !== 100 ? { p, N, T } : undefined; });
const spA: Gen = (r, l) => {
  const { p, N, T } = sale(r, [12.5, 37.5, 62.5, 87.5, 17.5, 22.5, 12, 18, 24, 32, 36, 48], 6, 110), w = pick(r, THING);
  return nm(r, l, form(r, `A ${w} is marked down by ${P(p)} to ${$(T)}. What was its original price?`, `After a markdown of ${P(p)}, a ${w} is ${$(T)}. How much was it at first?`), N, spS(T, p), `${spW(T, p)}.`);
};
const spB: Gen = (r, l) => {
  const { p, N, T } = sale(r, [12, 15, 18, 24, 30, 35, 36, 45, 60, 65], 6, 100, 5), d = N - T;
  return nm(r, l, form(r, `With a coupon for ${p}% off, you save ${$(d)} on a ${pick(r, THING)}. What is the sale price?`, `A discount of ${p}% takes ${$(d)} off the price of a ${pick(r, THING)}. How much do you pay?`), T, cash([[N, "That is the original price."], [(d * (100 - p)) / 100, `That is ${100 - p}% of the discount, not of the price.`], [N + d, "The discount is taken off, not added."], [p === 50 ? N : (100 * d) / (100 - p), `${$(d)} is ${p}% of the price, not ${100 - p}%.`], [T + 5, "That is $5 too much."], [T - 5, "That is $5 too little."]]), `The original price is ${$(d)} ${D} ${F5(p / 100)} = ${$(N)}, and ${$(N)} ${M} ${$(d)} = ${$(T)}.`);
};
const spC: Gen = (r, l) => {
  const { p, A, B, T } = re(() => { const p = pick(r, [15, 20, 25, 30, 35, 40, 60]), A = 5 * int(r, 8, 60), B = 5 * int(r, 4, 50), T = ((A + B) * (100 - p)) / 100; return at(T, 1) && A !== B ? { p, A, B, T } : undefined; }), [x, y] = some(r, THING, 2), S0 = A + B;
  return nm(r, l, `A ${x} and a ${y} are both ${p}% off and cost ${$(T)} together. The original price of the ${x} was ${$(A)}. ${form(r, `What was that of the ${y}?`, `How much was the ${y} before the sale?`)}`, B, cash([[S0, "That is the original price of both together."], [Math.abs(T - A), `${$(T)} is a sale price, but ${$(A)} is an original price.`], [(B * (100 - p)) / 100, `That is the sale price of the ${y}.`], [(T * (100 + p)) / 100 - A, `The ${p}% was taken from the original prices, not from ${$(T)}.`], [B + 5, "That is $5 too much."], [B - 5, "That is $5 too little."]]), `${spW(T, p)} for both. ${$(S0)} ${M} ${$(A)} = ${$(B)}.`);
};
const spD: Gen = (r, l) => {
  const { n, c, h, T } = re(() => { const n = int(r, 3, 5), c = 2 * int(r, 5, 60), h = pick(r, [25, 40, 50, 60, 75]), T = (n - 1) * c + (c * (100 - h)) / 100; return at(T) ? { n, c, h, T } : undefined; }), [w, w1] = pick(r, [["shirts", "shirt"], ["games", "game"], ["books", "book"], ["mugs", "mug"]]), k = n - h / 100, o = ["third", "fourth", "fifth"][n - 3];
  return nm(r, l, `You buy ${n} equal ${w}, and the ${o} one is ${h}% off. You pay ${$(T)} in all. ${form(r, `What is the regular price of one ${w1}?`, `How much is one ${w1} without the sale?`)}`, c, cash([[T / n, `The ${o} one costs less, so the others cost more than an equal share.`], [T / (n - 1), `The ${o} one is not free.`], [(100 * T) / (n * (100 - h)), `Only one ${w1} is ${h}% off, not all ${n}.`], [(c * (100 - h)) / 100, `That is the price of the ${o} one.`], [c + 2, "That is $2 too much."], [c - 2, "That is $2 too little."]]), `The ${o} one costs ${F5(1 - h / 100)} of a price, so you pay for ${F(k)}. ${$(T)} ${D} ${F(k)} = ${$(c)}.`);
};
const spE: Gen = (r, l) => {
  const { N, p, q, m, T } = re(() => { const N = 5 * int(r, 6, 80), p = pick(r, [10, 15, 20, 25, 30, 35, 40, 60]), q = pick(r, [4, 5, 6, 8, 10]), m = (N * (100 - p)) / 100, T = (m * (100 + q)) / 100; return at(m, 1) && at(T) && N !== 100 ? { N, p, q, m, T } : undefined; });
  return nm(r, l, `A ${pick(r, THING)} is ${p}% off. With ${q}% sales tax on the sale price, you pay ${$(T)}. ${form(r, "What was the original price?", "How much was it before the sale, without tax?")}`, N, cash([[m, "That is the sale price without tax."], [(100 * T) / (100 - p), "That leaves out the tax."], [(100 * T) / (100 - p + q), "The two percents cannot be added or subtracted."], [(T * (100 + p)) / 100, `The ${p}% was not taken from ${$(T)}.`], [N + 5, "That is $5 too much."], [N - 5, "That is $5 too little."]]), `First without tax: ${$(T)} ${D} ${F5(1 + q / 100)} = ${$(m)}. That is ${100 - p}% of the original price: ${$(m)} ${D} ${F5(1 - p / 100)} = ${$(N)}.`);
};
const spF: Gen = retry((r, l) => {
  const { p, N, T } = sale(r, [10, 20, 25, 30, 40, 60], 4, 60, 5), w = (T * (100 + p)) / 100, c = who(r), z = (T * (100 - p)) / 100; if (!isInt(T) || !at(w) || !at(z)) return undefined;
  return pickQ(r, l, `A ${pick(r, THING)} costs ${$(T)} after ${p}% off. ${c} says: “It was ${$(w)}, because ${p}% of ${$(T)} is ${$(w - T)}.” ${form(r, `Is ${c} right?`, "Is that true?")}`, `No, it was ${$(N)}`, [[`Yes, it was ${$(w)}`, `The ${p}% was taken from the original price: ${p}% of ${$(w)} is not ${$(w - T)}.`], [`No, it was ${$(z)}`, "The original price is higher than the sale price."], [`No, it was ${$(T + p)}`, `${p}% is not ${$(p)}.`], [`No, it was ${$(N + 10)}`, "That is $10 too much. Check it with the discount."]], `${spW(T, p)}.`);
});

// ======================= 3.6.1 simple interest =======================
const RATE = [1.5, 2, 2.5, 3, 3.5, 4, 4.5, 5, 6];
const inter = (r: Rnd, t0 = 2, t1 = 8) => re(() => { const A = 50 * int(r, 6, 120), p = pick(r, RATE), t = int(r, t0, t1), y = (A * p) / 100; return at(y) && A !== 1000 && y * t !== A ? { A, p, t, y, z: y * t } : undefined; });
const yr = (t: number) => `${t} year${t === 1 ? "" : "s"}`;
/** compound interest, rounded to cents: the slip of adding interest on interest */
const comp = (A: number, p: number, t: number) => Math.round(100 * (A * (1 + p / 100) ** t - A)) / 100;
const siA: Gen = (r, l) => {
  const { A, p, t, y, z } = inter(r), c = who(r);
  return nm(r, l, form(r, `${c} saves ${$(A)} at ${P(p)} simple interest per year. How much interest is that in ${yr(t)}?`, `A bank pays ${P(p)} simple interest per year. How much interest does ${$(A)} earn in ${yr(t)}?`), z, cash([[y, "That is the interest for only 1 year."], [A + z, "That is the whole account, not only the interest."], [comp(A, p, t), `Simple interest is always taken from the first ${$(A)}.`], ...tenths(z), [y * (t - 1), "That is one year too few."], [y * (t + 1), "That is one year too many."]]), `One year: ${of(p, A, true)}. In ${yr(t)}: ${t} ${X} ${$(y)} = ${$(z)}.`);
};
const siB: Gen = (r, l) => {
  const { A, p, t, y, z } = inter(r), c = who(r);
  return nm(r, l, form(r, `${c} puts ${$(A)} into an account with ${P(p)} simple interest per year. How much is in it after ${yr(t)}?`, `An account starts with ${$(A)} and gets ${P(p)} simple interest per year. What does it hold after ${yr(t)}?`), A + z, cash([[z, `That is only the interest. The first ${$(A)} is still there.`], [A + y, "That is after only 1 year."], [A + comp(A, p, t), `Simple interest is always taken from the first ${$(A)}.`], [A - z, "Interest is added to savings, not taken off."], [A + z * 10, `The interest is ${$(z)}, not ${$(z * 10)}.`], [A + y * (t - 1), "That is one year too few."], [A + y * (t + 1), "That is one year too many."]]), `The interest is ${$(A)} ${X} ${F5(p / 100)} ${X} ${t} = ${$(z)}. ${$(A)} + ${$(z)} = ${$(A + z)}.`);
};
const siC: Gen = (r, l) => {
  const { A, p, m, y, z } = re(() => { const A = 50 * int(r, 6, 120), p = pick(r, [3, 4, 5, 6, 8, 9, 7.5]), m = pick(r, [3, 4, 6, 8, 9, 15, 18, 30]), y = (A * p) / 100, z = (y * m) / 12; return at(y) && at(z) ? { A, p, m, y, z } : undefined; }), c = who(r);
  return nm(r, l, `${c} borrows ${$(A)} for ${m} months at ${P(p)} simple interest per year. ${form(r, `How much interest does ${c} pay?`, "How many dollars of interest is that?")}`, z, cash([[y, "That is the interest for 1 whole year."], [y * m, `The ${P(p)} is for a year, not for a month.`], [(y * m) / 10, `A year has 12 months, so ${m} months are not ${F(m / 10)} years.`], [A + z, "That is all the money to pay back, not only the interest."], [(y * (m + 1)) / 12, "That is one month too many."], [(y * (m - 1)) / 12, "That is one month too few."]]), `One year: ${of(p, A, true)}. ${m} months are ${S([m, 12])} of a year, and ${S([m, 12])} ${X} ${$(y)} = ${$(z)}.`);
};
const siD: Gen = (r, l) => {
  const { A, p, t, y, z } = inter(r);
  return pc(r, l, form(r, `${$(A)} earns ${$(z)} of simple interest in ${yr(t)}. What is the interest rate per year?`, `In ${yr(t)}, an account with ${$(A)} earns ${$(z)} of simple interest. What percent is that per year?`), p, [[p * t, `That is the percent for all ${yr(t)} together.`], ...tenths(p), [p + 0.5, "That is 0.5% too much."], [p - 0.5, "That is 0.5% too little."], [p + 1, "That is 1% too much."], [p - 1, "That is 1% too little."]].filter(([x]) => (x as number) > 0) as NC[], `One year: ${$(z)} ${D} ${t} = ${$(y)}. ${$(y)} ${D} ${$(A)} = ${F5(p / 100)} = ${P(p)}.`);
};
const siE1: Gen = (r, l) => {
  const { A, p, t, y, z } = inter(r, 4, 14);
  return nd(r, l, form(r, `At ${P(p)} simple interest per year, ${$(A)} has grown to ${$(A + z)}. How many years did it take?`, `An account gets ${P(p)} simple interest per year. After how many years has ${$(A)} grown to ${$(A + z)}?`), t, whole([[t + 1, `After ${t + 1} years it is ${$(A + y * (t + 1))}.`], [t - 1, `After ${t - 1} years it is ${$(A + y * (t - 1))}.`], [t + 2, `After ${t + 2} years it is ${$(A + y * (t + 2))}.`], [t - 2, `After ${t - 2} years it is ${$(A + y * (t - 2))}.`], [t * 2, `After ${t * 2} years it is ${$(A + y * t * 2)}.`], [t + 5, `After ${t + 5} years it is ${$(A + y * (t + 5))}.`]]), `The interest is ${$(A + z)} ${M} ${$(A)} = ${$(z)}, and one year gives ${of(p, A, true)}. ${$(z)} ${D} ${$(y)} = ${t}.`);
};
const siE2: Gen = (r, l) => {
  const { A, p, t, z } = inter(r, 3, 10), k = p * t, T = A + z;
  return nm(r, l, `After ${yr(t)} at ${P(p)} simple interest per year, an account holds ${$(T)}. ${form(r, "How much was put in at first?", "How much was in it at the start?")}`, A, cash([[(T * (100 - k)) / 100, `The interest is a percent of the first amount, not of ${$(T)}.`], [T - z / t, "That takes off the interest of only 1 year."], [z, "That is only the interest."], [(100 * T) / (100 + p), `The money was in the account for ${yr(t)}, not for only 1.`], [A + 50, "That is $50 too much."], [A - 50, "That is $50 too little."]]), `In ${yr(t)} the interest is ${t} ${X} ${P(p)} = ${P(k)}, so ${$(T)} is ${P(100 + k)} of the first amount. ${$(T)} ${D} ${F5(1 + k / 100)} = ${$(A)}.`);
};
const siF: Gen = retry((r, l) => {
  const A = 100 * int(r, 12, 90), p = pick(r, RATE), q = pick(r, RATE), s = int(r, 2, 8), t = int(r, 2, 8), x = (A * p * s) / 100, y = (A * q * t) / 100; if (p === q || s === t || p > q === s > t || !at(x) || !at(y) || Math.abs(x - y) < 5) return undefined;
  return duel(r, l, `You borrow ${$(A)}. Loan A: ${P(p)} simple interest per year for ${yr(s)}. Loan B: ${P(q)} for ${yr(t)}. ${form(r, "Which loan costs less, and by how much?", "Which loan is cheaper, and how much cheaper?")}`, ["Loan A", x], ["Loan B", y], [[(A * Math.abs(p - q)) / 100, "That compares only 1 year of each loan."], [Math.min(x, y), "That is all the interest of the cheaper loan, not the difference."], [Math.abs(x - y) * 10, "The decimal point is one place too far to the right."]], `Loan A: ${$(A)} ${X} ${F5(p / 100)} ${X} ${s} = ${$(x)}. Loan B: ${$(A)} ${X} ${F5(q / 100)} ${X} ${t} = ${$(y)}. The difference is ${$(Math.abs(x - y))}.`, true);
});

// ======================= quizzes, introductions, chapters =======================
const QZ = {
  pn: Q6(pnA, pnB, pnC, pnD, pnE, pnF), pw: Q6(pwA, pwB, pwC, pwD, pwE, pwF), sm: Q6(smA, smB, smC, smD, smE, smF),
  se: Q6(seA, seB, seC, seD, seE, seF), bc: Q6(bcA, bcB, bcC, bcD, bcE, bcF), ep: Q6(epA, epB, epC, epD, epE, epF),
  ew: Q6(ewA, ewB, ewC, ewD, ewE, ewF), ti: Q6(tiA, tiB, tiC, tiD, tiE, tiF), tt: Q6(ttA, ttB, ttC, ttD, ttE, ttF),
  pc: Q6(pcA, pcB, pcC, pcD, pcE, pcF), cw: Q6(cwA, cwB, cwC, cwD, cwE, cwF), pe: Q6(peA, peB, peC, peD, peE, peF), po: Q6(poA, poB, poC, poD, poE, poF),
  ms: Q6(msA, msB, msC, msD, msE, msF), fp: Q6(fpA, fpB, fpC, fpD, fpE, fpF), pt: Q6(ptA, ptB, ptC, ptD, ptE, ptF), sp: Q6(spA, spB, spC, spD, spE, spF),
  si: Q6(siA, siB, siC, siD, alt(siE1, siE2), siF),
};
const IM: Record<keyof typeof QZ, IntroPart[]> = {
  pn: I("Percent of any number", "Write the percent as a decimal and multiply. The decimal point moves two places to the left, also when the percent has a decimal of its own. A percent with a fraction becomes a decimal first. If a percent is less than 1%, find 1% of the number and take that part of it. If it is more than 100%, the result is greater than the number. To compare two percents of two numbers, work out both amounts: a great percent of a small number can be little.", `130.5% of 2,200: 1.305 ${X} 2,200 = **2,871**.`),
  pw: I("What is 100% here?", "In every step of a story, ask first: 100% of what? A second percent may be taken from the rest, or from the amount before, and not from everything. The part that is left is 100% minus the percent that is gone. If two groups have different sizes, never take the middle of their percents: find both amounts, add them, and compare the sum with all of them together. If a goal is a percent of everything, find the whole goal first and subtract what is there already.", `70% of 7,000 fans come by train and 90% of the others by car. The others are 2,100. 10% of 2,100 come on foot: **210 fans**.`),
  sm: I("See the change in boxes", "All boxes of a model have the same size. The row you compare with is 100%: divide 100% by its number of boxes to know one box. For a change, count how many boxes there are more or fewer, and multiply. The words tell which row is 100%: the one after “than”, or the one where the change starts. So the way up and the way back have different percents. If you know an amount, find out how many boxes it stands for and divide to get one box.", `Before: 9 boxes. Now: 12 boxes. One box is 1/9 of 100%, and 3 boxes more are 3/9, or **33 1/3% more**.`),
  se: I("Part, percent, whole", "Every percent sentence has a part, a whole and a percent. You can write it as an equation: the part is the percent, as a decimal, times the whole. Or as a proportion: the part over the whole equals the percent over 100. To find the part, multiply. To find the whole, divide the part by the decimal. To find the percent, divide the part by the whole and multiply by 100. If there is a percent on both sides, work out the side without x first.", `28% of x is 1,050. 1,050 ${D} 0.28 = 3,750, so **x = 3,750**.`),
  bc: I("Compare in dollars", "A coupon with a percent and a coupon with dollars can only be compared for a price. Change the percent into dollars for this price, and then compare what you save. The higher the price, the better the coupon with the percent. Look closely: does it count for all things or only for one? Is there a limit? If a second percent is taken from the lower price, it saves less than it seems, and the two percents cannot simply be added.", `A bike costs $900. 15% off saves $135. $120 off saves $120. **The first coupon is better by $15.**`),
  ep: I("Close, quick, clear", "For an estimate, change the percent into an easy one nearby and the number into a round one. Think of 100%, 50%, 25%, 10% and 1%, and build the others from them. It works in every direction: also for the percent, or for the whole number behind a part. If both the percent and the number are a little greater than easy ones, the result is greater too. So you can often compare without exact work. With two steps, round in each step.", `9.9% of 81,234 is about 10% of 81,200, and that is about **8,120**.`),
  ew: I("Write the percent equation", "Part = percent × whole. Read the story and decide what each number is. The whole is what the percent is taken of; it stands after the word “of”. Put a letter where a number is missing and write the percent as a decimal. If the whole is missing, divide the part by the decimal. If the percent is missing, divide the part by the whole. If only the rest is given, subtract the known percents from 100% first, to see which percent belongs to it.", `1,404 of the fans, or 39%, are teens. 1,404 = 0.39n, so n = 1,404 ${D} 0.39 = **3,600**.`),
  ti: I("Tips in your head", "Round the bill to an easy number first. 10% is quick: move the decimal point one place to the left. Then build the tip: 5% is half of 10%, 15% is 10% and 5%, 20% is twice 10%, and 25% is one fourth of the bill. For the total, add the tip to the round bill. To share, divide the total by the number of people. If you know the tip and look for the bill, ask which bill has this tip, and check with 10%.", `A party costs $1,590.40, about $1,600. 10% is $160, 5% is $80, so a 15% tip is about **$240**.`),
  tt: I("Three kinds of percents", "Sales tax is a percent of the price, and it is added. A tip is a percent of the bill, and it is added too. A commission is a percent of a sale, and the seller earns it, sometimes on top of a fixed pay. To find the rate, divide by the price or the sale. To go back from a total with tax, remember that the total is more than 100% of the price: divide by the decimal of it. If a commission starts above a limit, take the percent only of the part above it.", `A house is sold for $620,000 with a commission of 3.25%. 0.0325 ${X} $620,000 = **$20,150**.`),
  pc: I("How much has it changed?", "The percent of change compares the change with the first number. Subtract to find the change, and divide it by the number at the start, never by the new one. If the number gets greater, it is an increase; if it gets smaller, a decrease. You can also change a number in one step: multiply by 1 plus the percent as a decimal, or by 1 minus it. For two changes, multiply twice, because the second percent is taken from a new number.", `From 1,600 to 1,964 the change is 364. 364 ${D} 1,600 = 0.2275, so it is a **22.75% increase**.`),
  cw: I("Change in real life", "Find the number at the start: it is 100%. Words such as “ago”, “before” or “last” point to it. The change divided by this number gives the percent. If only the new number and the change are given, work out the old number first. A great change can be a small percent if the number at the start is great. If something changes twice, the second percent belongs to the number after the first change. For an area, both the length and the width count, so multiply.", `A town grew from 20,000 to 23,650 people. 3,650 ${D} 20,000 = 0.1825, so it grew by **18.25%**.`),
  pe: I("How wrong is it?", "The error is the difference between the measured or estimated value and the real one. It does not matter which one is greater. The percent error compares the error with the real value: divide the error by the real value and write it as a percent. A small error can be a great percent if the thing itself is small. If the percent error is known, take that percent of the real value to see how far the measured one can be away. For an area, compare the two areas.", `A guess is 833, and the real value is 800. The error is 33. 33 ${D} 800 = 0.04125, so the percent error is **4.125%**.`),
  po: I("Back to the start", "Here you know the number after a change and look for the one before. The number before is always 100%. After an increase, the new number is more than 100% of it, after a decrease less than 100%. Write this percent as a decimal and divide by it. Never take the percent of the new number: it was taken from the old one. If you know only the change, divide it by its percent. After two changes, go back one step at a time, the last one first.", `After an increase of 28%, there are 8,960 birds. 8,960 ${D} 1.28 = 7,000, so there were **7,000 birds**.`),
  ms: I("Up and down in a store", "A store buys a thing for its cost and adds a markup, a percent of the cost. In a sale the price is marked down by a percent of the price, not of the cost. So work step by step: the cost, the price, the sale price. The profit is what is left above the cost, and it is compared with the cost. If a store knows what it wants to get in the sale, this is less than 100% of the regular price: divide by the decimal to find it.", `Cost $700, markup 60%: 1.6 ${X} $700 = $1,120. On sale at 15% off: 0.85 ${X} $1,120 = **$952**.`),
  fp: I("Which percent is it?", "To find a percent, you need two amounts: the part and what it is compared with. Tax, tip and markup are compared with the price or cost before they were added, a discount with the full price. Subtract first to find the tax, the tip or the discount in dollars. Then divide by the first price and write the decimal as a percent. For two discounts, multiply what you still pay each time. What is missing to 100% is the one discount that does the same.", `A sofa costs $800, or $826 with tax. The tax is $26. 26 ${D} 800 = 0.0325, so it is **3.25%**.`),
  pt: I("Find the amount in dollars", "Write the percent as a decimal and multiply it by the price. Then read the question again: does it ask for the tax, for what you save, or for what you pay? A discount is taken off, tax and shipping are added. If two percents are taken from the same amount, you may add them. If the second is taken from the new amount, you may not. Sometimes a percent counts only for a part of the price, so find this part first.", `The tax on a boat for $9,300 is 5.25%. 0.0525 ${X} $9,300 = **$488.25**.`),
  sp: I("The price before the sale", "The original price is 100%. After a markdown you pay the rest, so the sale price is 100% minus the discount. Divide the sale price by this percent, written as a decimal. Adding the same percent to the sale price is a common mistake, because it was taken from a greater price. With tax, go back twice: first take off the tax by dividing, then the discount. If you know what you save, divide it by the percent of the discount.", `After 28% off, a sofa costs $864. That is 72% of the price. $864 ${D} 0.72 = **$1,200**.`),
  si: I("Money for time", "Who lends money gets interest; who borrows it pays interest. Simple interest is a percent of the first amount, the same for every year. Interest = amount × rate × time, with the rate as a decimal and the time in years. Months are a part of a year: divide them by 12. The account holds the first amount and the interest. To find the rate or the time, work out the interest for one year first. To go back to the first amount, divide by 1 plus the percent for all the years.", `$9,700 at 4.3% for 12 years: one year gives $417.10, and 12 ${X} $417.10 = **$5,005.20**.`),
};
const { CH, CU } = makers(QZ, IM);
export const CHAPTERS: GkChapter[] = [
  CH("3.1.1", "pn"), CH("3.1.2", "pw"), CH("3.1.3", "sm"),
  CH("3.2.1", "se"), CH("3.2.2", "bc"), CH("3.2.3", "ep"),
  CH("3.3.1", "ew"), CH("3.3.2", "ti"), CH("3.3.3", "tt"),
  CH("3.4.1", "pc"), CH("3.4.2", "cw"), CU("3.4.3", "pe"), CH("3.4.4", "po"),
  CH("3.5.1", "ms"), CH("3.5.2", "fp"), CH("3.5.3", "pt"), CH("3.5.4", "sp"),
  CH("3.6.1", "si"),
];
