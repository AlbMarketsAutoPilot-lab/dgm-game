// Math mode M9, Grade 6 Topic 6
// ==== Topic 6: Understand and Use Percent (Common Core 6.RP.A.3c). Grade 5 Topic 17 reads whole percents from strips and squares,
// changes simple fractions and decimals into percents and finds benchmark percents of a number. Topic 6 goes on: percents from
// boxes, number lines and squares cut into other numbers of parts; the whole, the rest or another percent from one part of a strip;
// percents with a decimal or a fraction (6.4%, 83 1/3%, 0.4%) both ways; percents greater than 100% and less than 1%; estimates and
// whether they are too high; any percent of a number, which percent it is, and the whole from a part; tax, tip, mark-up,
// commission, sale prices, two discounts, and the price before the sale. Money and counted things only: no measurement units. ====
import { type GkChapter, int, pick, type Rnd, shuffled } from "../gk";
import type { IntroPart, Question } from "../course";
import type { CountPic } from "../../render/art-count";
import { alt, cm, D, form, gcd, type Gen, I, line, makers, NB, type R, re, red, S, type TCand, two, val as rv, who, X } from "./shared";
import { dec, M, tq } from "./expr";
import { $, co, F, half, isInt, low, type NC, nu, Q6, TWO } from "./t05";

// ---- percents ----
/** a decimal of at most 5 places */
const F5 = (v: number) => dec([Math.round(v * 1e5), 1e5])!;
const P = (v: number) => `${F(v)}%`;
/** a percent with a fraction: 83 1/3% */
const PF = (r: R) => `${S(r).replace(" ", NB)}%`;
/** the work: 35% of 140 = 0.35 × 140 = 49 */
const of = (p: number, N: number, m = false) => `${P(p)} of ${m ? $(N) : F(N)} = ${F5(p / 100)} ${X} ${m ? $(N) : F(N)} = ${m ? $((p * N) / 100) : F((p * N) / 100)}`;
/** the value of an option: 12 1/2%, 0.35, 7/20, 1 3/4 */
const pv = (t: string): number => { const p = t.endsWith("%"), [a, b] = t.replace("%", "").replace(/,/g, "").replace(/\u00a0/g, " ").split(" "), f = (x: string) => { const [n, d] = x.split("/").map(Number); return d ? n / d : n; }; return (f(a) + (b ? f(b) : 0)) / (p ? 100 : 1); };
/** an answer that is a percent, a decimal or a fraction: mistakes with other values only, each value once */
const vq = (l: Parameters<typeof tq>[0], q: string, a: string, c: TCand[], why: string, ex: Partial<Question> = {}) => { const seen = [pv(a)]; return tq(l, q, a, c.filter(([o]) => { const x = pv(o); if (!(x > 0) || seen.some((s) => Math.abs(s - x) < 1e-9)) return false; seen.push(x); return true; }), why, ex); };
/** a fraction in simplest form, with commas: 3/5,000 */
const FQ = (t: number, n: number) => S([t, n]).replace(" ", NB).replace(/\d{4,}$/, (x) => cm(Number(x)));
/** a number k prime to n */
const top = (r: Rnd, n: number, lo = 1, hi = n - 1) => re(() => { const k = int(r, lo, hi); return gcd(k, n) === 1 ? k : undefined; });
const dg = (...ks: number[]): Partial<Question> => ({ pic: { kind: "dgrid", n: 100, ks } });
/** a rectangle of a columns and b rows inside a square of n columns and m rows */
const cells = (a: number, n: number, b: number, m: number): Partial<Question> => ({ pic: { kind: "fgrid", a, n, b, m } });

// ======================= 6.1.1: what percent is shown =======================
const rect = (r: Rnd, sizes: [number, number][]) => re(() => { const [n, m] = pick(r, sizes), a = int(r, 2, n - 1), b = int(r, 2, m - 1), p = (100 * a * b) / (n * m); return p !== 50 && p !== 25 && isInt(p * 10) ? { n, m, a, b, p, N: n * m, k: a * b } : undefined; });
const ipA: Gen = (r, l) => {
  const { n, m, a, b, p, N, k } = rect(r, [[5, 4], [4, 5], [5, 5], [10, 5], [5, 10]]);
  return nu(r, l, form(r, "The square has equal parts. What percent is blue?", "What percent of the square is the blue rectangle?"), p, [[k, `${k} is the number of blue parts, not the percent.`], [100 - p, "That is the white part."], [(100 * a) / n, "That looks only at the columns."], [(100 * b) / m, "That looks only at the rows."], [N - k, "That is the number of white parts."], [k * 10, `One part is ${P(100 / N)}, not 10%.`]], `${k} of ${N} parts are blue. One part is 100% ${D} ${N} = ${P(100 / N)}, and ${k} ${X} ${P(100 / N)} = ${P(p)}.`, { p: true, ex: cells(a, n, b, m) });
};
const ipB: Gen = (r, l) => {
  const [x, y, al] = pick(r, TWO), { a, b } = re(() => { const [a, b] = co(r, 1, 8); return [5, 8, 10].includes(a + b) ? { a, b } : undefined; }), n = a + b, e = 100 / n, sw = half(r), [k, h, kn, hn] = sw ? [b, a, y, x] : [a, b, x, y];
  return nu(r, l, form(r, `What percent of the ${al} are ${low(kn)}?`, `All the ${al} are 100%. What percent are ${low(kn)}?`), k * e, [[h * e, `That is the percent of the ${low(hn)}.`], [k * 10, `There are ${n} boxes in all, so look what one box is.`], [k, "That is the number of boxes."], [(100 * k) / h, `That compares the ${low(kn)} with the ${low(hn)}, not with all.`], [k * e + e, "That is one box too many."], [k * e - e, "That is one box too few."]], `There are ${a} + ${b} = ${n} boxes, and one box is 100% ${D} ${n} = ${P(e)}. So ${k} ${X} ${P(e)} = ${P(k * e)}.`, { p: true, d: true, ex: { pic: { kind: "tdia", rows: [[x, a], [y, b]] } } });
};
const ipC: Gen = (r, l) => {
  const { a, b } = re(() => { const a = int(r, 32, 97), b = int(r, 32, 97); return a + b > 104 && a % 10 && b % 10 && a !== b ? { a, b } : undefined; }), s = a + b;
  return nu(r, l, form(r, "One big square is 100%. What percent is blue in total?", "1 big square is the whole. What percent is blue in total?"), s, [[a, "That is only the first square."], [b, "That is only the second square."], [s / 2, "Both squares together are 200%, not 100%."], [200 - s, "That is the white part."], [s - 100, "The blue parts are more than 1 whole."], [s + 10, "Count the full columns again: each is 10%."], [s - 10, "Count the full columns again: each is 10%."]], `The first square shows ${a}% and the second ${b}%: ${a}% + ${b}% = ${s}%.`, { p: true, ex: dg(a, b) });
};
const ipD: Gen = (r, l) => {
  const n = pick(r, [4, 5, 8]), k = re(() => { const k = int(r, n + 1, n * 2 + (n < 8 ? n : 0) - 1); return k % n && 2 * k !== 3 * n ? k : undefined; }), e = 100 / n, p = k * e, to = Math.ceil(k / n);
  return nu(r, l, form(r, "On this number line, 1 is 100%. Which percent is A?", "The number 1 is 100%. What percent does A show?"), p, [[k * 10, `From 0 to 1 there are ${n} parts, not 10.`], [p - 100, `Point A is past 1, so it is more than 100%.`], [p + e, "That is one part too far."], [p - e, "That is one part too little."], [100 + (k % n), `One part is ${P(e)}, not 1%.`], [(k % n) * e + 100 * (to - 1) + 10, `One part is ${P(e)}.`]], `1 is cut into ${n} equal parts, and each is 100% ${D} ${n} = ${P(e)}. Point A is at ${k} parts: ${k} ${X} ${P(e)} = ${P(p)}.`, { p: true, d: true, ex: line(n, to, { pts: [[k, "A"]] }) });
};
const NB_ = [5, 8, 10, 12, 15];
const ipF: Gen = (r, l) => {
  const { n, k, p } = re(() => { const n = pick(r, NB_), k = int(r, 2, n - 1), p = (100 * k) / n; return isInt(p * 10) && p !== 50 && p > 20 ? { n, k, p } : undefined; });
  const bad = re(() => { const o: [number, number][] = []; for (const m of shuffled(r, [4, ...NB_])) { const j = int(r, 1, m - 1), v = (100 * j) / m; if (Math.abs(v - p) > 7 && Math.abs(v - p) < 32 && !o.some(([a, b]) => a * m === j * b) && o.length < 3) o.push([j, m]); } return o.length === 3 ? o : undefined; }), nm = (a: number, b: number) => `${a} of ${b} parts are blue`;
  const all: [number, number][] = [[k, n], ...bad];
  return tq(l, form(r, `Which strip is ${P(p)} blue?`, `In which strip are ${P(p)} of the parts blue?`), nm(k, n), bad.map(([a, b]): TCand => [nm(a, b), `Here ${a} of ${b} parts are blue, and that is ${a / b > k / n ? "more" : "less"} than ${P(p)}.`]), `${k}/${n} = ${F5(k / n)} = ${P(p)}.`, { optionPics: Object.fromEntries(all.map(([a, b]): [string, CountPic] => [nm(a, b), { kind: "fbar", bars: [{ n: b, k: a }] }])) });
};
const ipE: Gen = (r, l) => {
  const { p, k, N } = re(() => { const p = pick(r, [15, 20, 30, 35, 40, 45, 60, 70, 75, 80]), N = int(r, 8, 40), k = (p * N) / 100; return isInt(k) && k >= 3 && k <= 12 ? { p, k, N } : undefined; }), g = gcd(p, 100), x = (N * g) / 100;
  return nu(r, l, form(r, `This is ${p}% of a strip. How many parts are there in all?`, `These ${k} parts are ${p}% of a strip. How many make 100%?`), N, [[(k * p) / 10, "That is not how many times these parts fit."], [N - k, "Those are only the missing parts."], [k + 100 - p, "A percent is not a number of parts."], [k * 2, "That would be right for 50%."], [N + k, "That counts these parts twice."], [k * 10, "That would be right for 10%."]], `${g === p ? "" : `${p}% is ${k} parts, so `}${g}% is ${x} ${x === 1 ? "part" : "parts"}. 100% is ${100 / g} times as much: ${100 / g} ${X} ${x} = ${N} parts.`, { ex: { pic: { kind: "fbar", bars: [{ n: k, k }] } } });
};
const TRI3: [[string, string, string], string][] = [[["Adults", "Teens", "Kids"], "visitors"], [["Rock", "Jazz", "Pop"], "songs"], [["Oaks", "Pines", "Elms"], "trees"], [["Cars", "Vans", "Buses"], "vehicles"], [["Wins", "Draws", "Losses"], "games"]];
const ipG: Gen = (r, l) => {
  const [w, al] = pick(r, TRI3), n = re(() => { const n = [int(r, 1, 8), int(r, 1, 8), int(r, 1, 8)], s = n[0] + n[1] + n[2]; return new Set(n).size === 3 && [10, 16, 20].includes(s) ? n : undefined; }), T = n[0] + n[1] + n[2], e = 100 / T, i = int(r, 0, 2), k = T - n[i], [j, h] = [0, 1, 2].filter((x) => x !== i);
  return nu(r, l, form(r, `What percent of the ${al} are not ${low(w[i])}?`, `Which percent of all ${al} are not ${low(w[i])}?`), k * e, [[n[i] * e, `That is the percent of the ${low(w[i])}.`], [n[j] * e, `That is only the ${low(w[j])}.`], [n[h] * e, `That is only the ${low(w[h])}.`], [k, "That is a number of boxes, not a percent."], [k * 10, `One box is ${P(e)}, not 10%.`], [(k + 1) * e, "That is one box too many."], [(k - 1) * e, "That is one box too few."]], `${n[j]} + ${n[h]} = ${k} of ${T} boxes, and one box is 100% ${D} ${T} = ${P(e)}. So ${k} ${X} ${P(e)} = ${P(k * e)}.`, { p: true, d: true, ex: { pic: { kind: "tdia", rows: w.map((x, q): [string, number] => [x, n[q]]) } } });
};

// ======================= 6.1.2: benchmark percents on strips =======================
/** k of n parts as a percent: 33 1/3%, 70% */
const bl = (k: number, n: number) => PF([100 * k, n]);
const strip = (n: number, k: number, more: { part?: number | "?"; whole?: number | "?" } = {}, pct?: "?"): Partial<Question> => ({ pic: { kind: "pstrip", n, k, pct: pct ?? bl(k, n).replace(NB, " "), ...more } });
/** parts of a strip: not at the ends of a strip of 10 (the labels would touch), and not one half */
const nk = (r: Rnd, ns: number[], lo = 1): [number, number] => re(() => { const n = pick(r, ns), k = int(r, lo, n - 1); return (n === 10 && (k === 1 || k === 9 || k % 2 === 0)) || (n > 2 && 2 * k === n) ? undefined : [n, k]; });
const bmA: Gen = (r, l) => {
  const [n, k] = nk(r, [4, 5, 5, 10, 10], 2), e = int(r, 13, 60), W = n * e, p = (100 * k) / n;
  return nu(r, l, form(r, `The whole strip is ${W}. How much is the blue part?`, `100% is ${W}. How much is ${p}%?`), k * e, [[e, "That is only one part."], [(n - k) * e, "That is the white part."], [(k + 1) * e, "That is one part too many."], [(k - 1) * e, "That is one part too few."], [p, "That is the percent, not the amount."], [(W * k) / 10, "The strip does not have 10 parts."]].filter(([x]) => n !== 10 || x !== W * k / 10) as NC[], `One of the ${n} parts is ${W} ${D} ${n} = ${e}, and ${k} ${X} ${e} = ${k * e}.`, { ex: strip(n, k, { part: "?", whole: W }) });
};
const bmB: Gen = (r, l) => {
  const [n, k] = nk(r, [4, 5, 5, 10, 10], 2), e = int(r, 13, 60), v = k * e, p = (100 * k) / n;
  return nu(r, l, form(r, `${p}% of the strip is ${v}. How much is 100%?`, `The blue part is ${v}. How much is the whole strip?`), n * e, [[n * v, `${v} is ${k} parts, not only one.`], [v + 100 - p, "The percent that is missing is not an amount."], [(n - k) * e, "That is only the white part."], [v + e, "That is only one part more."], [(n + 1) * e, "That is one part too many."], [e, "That is only one part."]], `${k} parts are ${v}, so one part is ${v} ${D} ${k} = ${e}. The whole strip is ${n} ${X} ${e} = ${n * e}.`, { ex: strip(n, k, { part: v, whole: "?" }) });
};
const bmC: Gen = (r, l) => {
  const [n, k] = nk(r, [3, 4, 5, 10, 10], 2), e = int(r, 14, 75), v = k * e, w = (n - k) * e;
  return nu(r, l, form(r, `The blue part is ${v}. How much is the white part?`, `Blue stands for ${v}. How much does white stand for?`), w, [[n * e, "That is the whole strip."], [e, "That is only one part."], [v, "That is the blue part again."], [w + e, "That is one part too many."], [w - e, "That is one part too few."], [(n - k) * v, `${v} is ${k} parts, not only one.`]].filter(([x]) => x !== w) as NC[], `One part is ${v} ${D} ${k} = ${e}. ${n - k === 1 ? "The white part is 1 part." : `There are ${n - k} white parts: ${n - k} ${X} ${e} = ${w}.`}`, { ex: strip(n, k) });
};
const THIRD: [string, string, number, number][] = [["ticket", "tickets", 6, 40], ["bike", "bikes", 60, 200], ["jacket", "jackets", 20, 60], ["game", "games", 10, 30]];
const bmD: Gen = (r, l) => {
  const [w, , lo, hi] = pick(r, THIRD), k = int(r, 1, 2), e = int(r, lo * 2, hi * 2) / 4 + (half(r) ? 0.05 : 0.1), c = Math.round(e * 100) / 100, W = 3 * c, v = k * c;
  return nu(r, l, form(r, `A ${w} costs ${$(W)}. How much is ${bl(k, 3)} of that?`, `How many dollars are ${bl(k, 3)} of ${$(W)}?`), v, [[(3 - k) * c, "That is the white part."], [W / 2, "That is one half, or 50%."], [W, "That is the whole price."], [(W * (k === 1 ? 30 : 60)) / 100, `That is ${k === 1 ? 30 : 60}%, and a third is a little more.`], [k === 1 ? W / 4 : W / 5, `That is only ${k === 1 ? 25 : 20}%.`], [(W * 3) / 4, "That is 75%."]], `The strip has 3 equal parts, and one part is ${$(W)} ${D} 3 = ${$(c)}.${k === 2 ? ` Two parts are 2 ${X} ${$(c)} = ${$(v)}.` : ""}`, { m: true, ex: strip(3, k) });
};
const bmE: Gen = (r, l) => {
  const [n, k] = re(() => { const [n, k] = nk(r, [4, 5, 10, 10], 1); return Math.abs(2 * k - n) > 1 ? [n, k] : undefined; }), j = Math.abs(2 * k - n), e = int(r, 6, 45), d = j * e, W = n * e, [g, s] = 2 * k > n ? ["blue", "white"] : ["white", "blue"], big = Math.max(k, n - k);
  return nu(r, l, form(r, `The ${g} part has ${d} more than ${s}. How much is 100%?`, `There is ${d} more ${g} than ${s}. How much is the whole strip?`), W, [[n * d, `${d} is ${j} parts, not only one.`], [big * e, `That is only the ${g} part.`], [(n - big) * e, `That is only the ${s} part.`], [W + d, `The ${d} are already in the ${g} part.`], [W - d, "Count all the parts of the strip."], [W + e, "That is one part too many."], [2 * d, "The two parts are not equal."]], `The ${g} part has ${j} parts more, so one part is ${d} ${D} ${j} = ${e}. The strip is ${n} ${X} ${e} = ${W}.`, { ex: strip(n, k) });
};
const bmF: Gen = (r, l) => {
  const [n, k] = nk(r, [3, 4, 5, 10], 1), [m, j] = re(() => { const [m, j] = nk(r, [3, 4, 5, 10], 1); return m === n || (m === 10 && n === 5) || (m === 5 && n === 10) ? undefined : [m, j]; }), L = (n * m) / gcd(n, m), W = L * int(r, Math.ceil(60 / L), Math.floor(900 / L)), v = (W * k) / n, x = (W * j) / m;
  return nu(r, l, form(r, `The blue part is ${v}. How much is ${bl(j, m)} of the strip?`, `Blue stands for ${v}. How much is ${bl(j, m)} of the strip?`), x, [[(v * j) / m, `That is ${bl(j, m)} of the blue part, not of the strip.`], [W, "That is the whole strip."], [W - v, "That is the white part."], [W - x, `That is the rest, ${bl(m - j, m)} of the strip.`], [v + W / m, "Find the whole strip first."], [W / m, `That is only ${bl(1, m)} of the strip.`]].filter(([y]) => y !== x) as NC[], `${k === 1 ? `The blue part is 1 part, so the strip is ${n} ${X} ${v} = ${W}.` : `One part is ${v} ${D} ${k} = ${v / k}, so the strip is ${n} ${X} ${v / k} = ${W}.`} Then ${bl(1, m)} is ${W} ${D} ${m} = ${W / m}${j > 1 ? `, and ${j} ${X} ${W / m} = ${x}` : ""}.`, { ex: strip(n, k) });
};

// ======================= 6.1.3: fractions to percents on grids =======================
const fgA: Gen = (r, l) => {
  const n = pick(r, [20, 25, 25, 50]), k = top(r, n, 2), p = (100 * k) / n;
  return nu(r, l, form(r, `${k}/${n} of the grid is white. What percent is white?`, `The white part is ${k}/${n}. Which percent is that?`), p, [[100 - p, "That is the blue part."], [k, `That is the numerator, but the denominator is ${n}, not 100.`], [k * 10, `1/${n} is ${100 / n}%, not 10%.`], [p + 10, "Count the full columns again: each is 10%."], [p - 10, "Count the full columns again: each is 10%."]], `Multiply both numbers by ${100 / n}: ${k}/${n} = ${p}/100, or ${p}%.`, { p: true, ex: dg(100 - p) });
};
const fgB: Gen = (r, l) => {
  const n = pick(r, [20, 25, 50]), k = top(r, n, 2), p = (100 * k) / n;
  return nu(r, l, form(r, `One grid is 1 whole. Which percent is 1${NB}${k}/${n}?`, `The grids show 1${NB}${k}/${n}. What percent is that?`), 100 + p, [[p, "The first grid counts too: it is 100%."], [100 + k, `${k}/${n} is not ${k}%.`], [1 + p, "1 whole is 100%, not 1%."], [200 - p, "The second grid is not that full."], [110 + p, "Count the full columns again: each is 10%."], [90 + p, "Count the full columns again: each is 10%."]], `1 = 100%, and ${k}/${n} = ${p}/100 = ${p}%. Together: 100% + ${p}% = ${100 + p}%.`, { p: true, ex: dg(100, p) });
};
const fgC: Gen = (r, l) => {
  const { n, m, a, b, p, N, k } = rect(r, [[8, 5], [5, 8], [10, 8], [10, 4]]);
  return nu(r, l, form(r, `${k}/${N} of the square is blue. What percent is blue?`, `The blue part is ${k}/${N}. Which percent is that?`), p, [[k, `That is the numerator, but there are ${N} parts, not 100.`], [100 - p, "That is the white part."], [(100 * a) / n, "That looks only at the columns."], [(100 * b) / m, "That looks only at the rows."], [p + 100 / N, "That is one part too many."], [p - 100 / N, "That is one part too few."], [k * 2, `Two times ${N} is not 100.`]], `One part is 100% ${D} ${N} = ${P(100 / N)}, and ${k} ${X} ${P(100 / N)} = ${P(p)}.`, { p: true, d: true, ex: cells(a, n, b, m) });
};
const LOW = "in simplest form";
const fgD: Gen = (r, l) => {
  const n = pick(r, [20, 25, 25, 50]), k = top(r, n, 3), p = (100 * k) / n, g = 100 / n;
  return vq(l, form(r, `Which fraction of the grid is blue, ${LOW}?`, `Write the blue part as a fraction ${LOW}.`), `${k}/${n}`, shuffled(r, [[`${n - k}/${n}`, "That is the white part."], [FQ(p, 100 + g * (n === 50 ? 10 : 5)), "The grid has 100 small squares."], [`${k}/${n === 25 ? 20 : 25}`, "Divide both numbers by the same number."], [FQ(p, 1000), "The grid has 100 small squares, not 1,000."], [k + 2 < n ? FQ(k + 2, n) : FQ(k - 2, n), "Count the blue squares again."]] as TCand[]), `${p} of 100 squares are blue. Divide both numbers by ${g}: ${p}/100 = ${k}/${n}.`, dg(p));
};
const fgE: Gen = (r, l) => {
  const n = pick(r, [16, 16, 40, 80]), k = top(r, n, 3), p = (100 * k) / n, e = 100 / n, c = who(r);
  return nu(r, l, form(r, `${c} paints ${k}/${n} of a grid with 100 small squares. What percent of the grid is painted?`, `A grid has 100 small squares. The blue part is ${k}/${n} of the grid. What percent is that?`), p, [[100 - p, "That is the part that stays white."], [Math.floor(p), "The last square is painted only in part, but that part counts too."], [Math.ceil(p), "The last square is painted only in part."], [k, `That is ${k}/100, not ${k}/${n}.`], [p + e, `That is 1/${n} too much.`], [p - e, `That is 1/${n} too little.`], [p * 10, "That is 10 times too much."]], `1/${n} of the grid is 100 ${D} ${n} = ${F(e)} squares. Then ${k} ${X} ${F(e)} = ${F(p)} squares, and that is ${P(p)}.`, { p: true, d: true });
};
const fgF: Gen = (r, l) => {
  const n = pick(r, [6, 6, 9, 12, 15]), k = re(() => { const k = top(r, n, 1); return isInt((100 * k) / n) ? undefined : k; }), a = red([100 * k, n]), w = Math.floor(rv(a)), f = red([100 * k - w * n, n]), c = who(r);
  return vq(l, form(r, `${c} paints ${k}/${n} of a grid with 100 small squares. What percent of the grid is painted?`, `A grid has 100 small squares, and ${k}/${n} of it is blue. What percent of the grid is blue?`), PF(a), shuffled(r, [[P(w), `The last square is painted only in part, but that ${S(f)} of a square counts too.`], [P(w + 1), "The last square is painted only in part."], [PF([100 * (n - k), n]), "That is the part that stays white."], [f[0] * 2 === f[1] ? P(w + 10) : PF([w * f[1] + f[1] - f[0], f[1]]), "Check the part of the last square."], [PF([w * f[1] + f[0] + (w > 20 ? -10 : 10) * f[1], f[1]]), "Check the tens."]] as TCand[]), `${k}/${n} of 100 squares is ${100 * k}/${n} = ${S(a)} squares, and each square is 1%.`);
};

// ======================= 6.2.1: percents, fractions, decimals =======================
const cvA: Gen = (r, l) => {
  const p = re(() => { const p = int(r, 11, 989) / 10; return isInt(p) ? undefined : p; });
  return vq(l, form(r, `Write ${P(p)} as a decimal.`, `Which decimal is equal to ${P(p)}?`), F(p / 100), shuffled(r, [[F(p), "That only leaves out the percent sign."], [F5(p / 10), "The point moves two places, not one."], [F5(p / 1000), "The point moves two places, not three."], [F(p * 10), "Divide by 100; do not multiply."]] as TCand[]), `Percent means out of 100: ${F(p)} ${D} 100 = ${F(p / 100)}.`);
};
const cvB: Gen = (r, l) => {
  const n = pick(r, [20, 25, 25, 50]), k = top(r, n, 3), p = (100 * k) / n, g = 100 / n;
  return vq(l, form(r, `Write ${p}% as a fraction ${LOW}.`, `Which fraction is equal to ${p}%?`), `${k}/${n}`, shuffled(r, [[`${n - k}/${n}`, `That is the rest, ${100 - p}%.`], [FQ(p, 1000), "Percent means out of 100, not out of 1,000."], [`1/${p}`, "Percent means out of 100."], [`${k}/${n === 25 ? 20 : 25}`, "Divide both numbers by the same number."], [FQ(p, 10), "Percent means out of 100, not out of 10."]] as TCand[]), `${p}% = ${p}/100. Divide both numbers by ${g}: ${p}/100 = ${k}/${n}.`);
};
const cvC: Gen = (r, l) => {
  const n = pick(r, [16, 16, 80, 125, 200]), k = top(r, n, 3), p = (100 * k) / n;
  return nu(r, l, form(r, `Write ${k}/${n} as a percent.`, `What percent is equal to ${k}/${n}?`), p, [[p / 10, "Multiply the decimal by 100, not by 10."], [p * 10, "Multiply the decimal by 100, not by 1,000."], [p / 100, "That is the decimal with a percent sign."], [k, `That is ${k}/100, not ${k}/${n}.`], [100 - p, `That is the rest up to 1 whole.`], [p + 100 / n, `That is ${k + 1}/${n}.`], [p - 100 / n, `That is only ${k - 1}/${n}.`]], `${k} ${D} ${n} = ${F5(k / n)}, and ${F5(k / n)} ${X} 100% = ${P(p)}.`, { p: true, d: true });
};
const cvD: Gen = (r, l) => {
  const v = re(() => { const v = 5 * int(r, 3, 60); return v % 10 && v !== 125 ? v : undefined; }), fr = half(r), a = fr ? FQ(v, 1000) : P(v / 10), other = (x: number, f: boolean) => (f ? FQ(x, 1000) : P(x / 10));
  return vq(l, form(r, `Which one is equal to ${F(v / 1000)}?`, `Which one has the same value as ${F(v / 1000)}?`), a, shuffled(r, [[other(v * 10, !fr), "That is 10 times too much."], [other(v / 10, false), "That is 10 times too little."], [v < 100 ? FQ(v, 100) : FQ(v, 10000), v < 100 ? "The last digit stands in the thousandths place, not in the hundredths." : "The last digit stands in the thousandths place, not in the ten-thousandths."], [other(v + 100, fr), "The digit in the tenths place is wrong."], [`${F(v / 1000)}%`, "The percent sign makes it 100 times smaller."]] as TCand[]), `${F(v / 1000)} = ${v}/1,000 = ${FQ(v, 1000)} = ${P(v / 10)}.`);
};
const cvE: Gen = (r, l) => {
  const n = pick(r, [3, 6, 6, 9, 12, 12, 15]), k = re(() => { const k = top(r, n, 1); return isInt((100 * k) / n) ? undefined : k; }), a = red([100 * k, n]), w = Math.floor(rv(a)), f = red([100 * k - w * n, n]);
  if (half(r)) return vq(l, form(r, `Write ${PF(a)} as a fraction ${LOW}.`, `Which fraction is equal to ${PF(a)}?`), `${k}/${n}`, shuffled(r, [[FQ(w, 100), `That is only ${w}%; the ${S(f)}% is left out.`], [`${n - k}/${n}`, "That is the rest up to 1 whole."], [k + 1 < n ? FQ(k + 1, n) : FQ(k - 1, n), `That is 1/${n} ${k + 1 < n ? "too much" : "too little"}.`], [FQ(k, n + 1), "Check it: divide the numerator by the denominator."], [FQ(w + 1, 100), "The percent is not rounded."]] as TCand[]), `${PF(a)} is ${a[0]}/${a[1]} out of 100, and ${a[0]}/${a[1]} ${D} 100 = ${a[0]}/${a[1] * 100} = ${k}/${n}.`);
  return vq(l, form(r, `Write ${k}/${n} as an exact percent.`, `Which percent is exactly equal to ${k}/${n}?`), PF(a), shuffled(r, [[P(w), `That is rounded; ${S(f)}% is missing.`], [P(w + 1), "That is rounded up."], [PF([100 * (n - k), n]), "That is the rest up to 1 whole."], [P(k * 10), `That is ${k}/10, not ${k}/${n}.`], [PF([w * f[1] + f[0] + (w > 20 ? -10 : 10) * f[1], f[1]]), "Check the tens."]] as TCand[]), `Take ${k}/${n} of 100%: ${100 * k}/${n} = ${S(a)}.`);
};
const cvF: Gen = (r, l) => {
  const { a, d, p } = re(() => { const n = pick(r, [8, 16, 20, 25, 40]), k = top(r, n, 2), v = (100 * k) / n; if (v < 12 || v > 92) return undefined; const near = () => Math.round(v + pick(r, [-3, -2, -1, 1, 2, 3]) + (half(r) ? 0.5 : 0)), dv = near() , pv2 = Math.round(10 * (v + int(r, -30, 30) / 10)) / 10; const s = [v, dv, pv2]; return Math.min(Math.abs(s[0] - s[1]), Math.abs(s[1] - s[2]), Math.abs(s[0] - s[2])) >= 0.4 ? { a: { t: `${k}/${n}`, v }, d: { t: F(dv / 100), v: dv }, p: { t: P(pv2), v: pv2 } } : undefined; });
  const s = [a, d, p].sort((x, y) => x.v - y.v), up = half(r), o = up ? s : [...s].reverse(), show = (i: number[]) => i.map((j) => o[j].t).join(", ");
  return tq(l, `Order from ${up ? "least to greatest" : "greatest to least"}: ${shuffled(r, [a, d, p]).map((x) => x.t).join(", ")}.${form(r, "", " Which order is right?")}`, show([0, 1, 2]), shuffled(r, [[show([2, 1, 0]), `That goes from ${up ? "greatest to least" : "least to greatest"}.`], [show([1, 0, 2]), "The first two have changed places."], [show([0, 2, 1]), "The last two have changed places."], [show([1, 2, 0]), `The ${up ? "least" : "greatest"} one must stand first.`]] as TCand[]), `As percents: ${a.t} = ${P(a.v)} and ${d.t} = ${P(d.v)}. So the order is ${o.map((x) => P(x.v)).join(", ")}.`);
};

// ======================= 6.2.2: word problems =======================
const cwA: Gen = (r, l) => {
  const dcm = half(r), n = pick(r, dcm ? [40, 40, 20, 25] : [40, 40, 80, 20, 25]), k = top(r, n, Math.ceil(n / 4)), p = (100 * k) / n, c = who(r), q = form(r, `${c} makes ${k} of ${n} free throws.`, `${k} of the ${n} seats on a bus are taken.`, `${k} of ${n} players on a team are new.`);
  const s: NC[] = [[100 - p, "That is the other part."], [k, `That is ${k} out of 100, not out of ${n}.`], [p + 100 / n, "That is one too many."], [p - 100 / n, "That is one too few."], [n - k, "That is the number of the others."], [p / 10, "The point is one place too far to the left."]];
  return dcm ? nu(r, l, `${q} Which decimal shows this part?`, p / 100, s.map(([x, t]): NC => [x / 100, t]), `${k} out of ${n} is ${k} ${D} ${n} = ${F5(p / 100)}.`) : nu(r, l, `${q} What percent is that?`, p, s, `${k} ${D} ${n} = ${F5(p / 100)}, and that is ${P(p)}.`, { p: true, d: true });
};
const cwB: Gen = (r, l) => {
  const n = pick(r, [20, 25, 25, 50]), k = top(r, n, 3), p = (100 * k) / n, h = n - k, g = 100 / n, [s, q] = pick(r, [[`Brass is made of copper and zinc. In one kind, ${p}% is copper.`, "What fraction is zinc?"], [`${p}% of the songs on a playlist are new.`, "What fraction of the songs is not new?"], [`A phone battery is at ${p}%.`, "What fraction of the battery is used up?"], [`${p}% of the seats in a stadium are sold.`, "What fraction of the seats is not sold?"]]);
  return vq(l, `${s} ${q}`, `${h}/${n}`, shuffled(r, [[`${k}/${n}`, `That is the ${p}%, not the rest.`], [FQ(100 - p, 1000), "Percent means out of 100."], [`${h}/${n === 25 ? 20 : 25}`, "Divide both numbers by the same number."], [h + 2 < n ? FQ(h + 2, n) : FQ(h - 2, n), `Subtract from 100% again.`], [`1/${100 - p}`, "Percent means out of 100."]] as TCand[]), `The rest is 100% ${M} ${p}% = ${100 - p}%, and ${100 - p}/100 = ${h}/${n}. The two numbers were divided by ${g}.`);
};
const TEAMS = ["Hawks", "Lions", "Bears", "Owls", "Foxes", "Wolves", "Sharks", "Bulls"];
const cwC: Gen = (r, l) => {
  const { v, t } = re(() => { const [n, m] = shuffled(r, [8, 16, 20, 25, 40]).slice(0, 2), a = top(r, n, Math.ceil(n * 0.4)), b = top(r, m, Math.ceil(m * 0.4)), x = int(r, 41, 92), y = int(r, 411, 929) / 10, v = [(100 * a) / n, (100 * b) / m, x, y], s = [...v].sort((p, q) => p - q); return s[3] - s[0] < 14 && s.every((z, i) => !i || z - s[i - 1] >= 0.5) && x % 10 ? { v, t: [`${a}/${n}`, `${b}/${m}`, F(x / 100), P(y)] } : undefined; });
  const nm = shuffled(r, TEAMS).slice(0, 4), up = half(r), b = up ? Math.max(...v) : Math.min(...v), k = v.indexOf(b), o = shuffled(r, [0, 1, 2, 3]);
  return tq(l, `Part of all games won: ${o.map((i) => `${nm[i]} ${t[i]}`).join(", ")}. ${form(r, `Which team won the ${up ? "greatest" : "smallest"} part?`, `Which team is the ${up ? "best" : "weakest"} one?`)}`, nm[k], shuffled(r, [0, 1, 2, 3].filter((i) => i !== k)).map((i): TCand => [nm[i], `The ${nm[i]} won ${P(v[i])}.`]), `Write all four as percents: ${o.map((i) => P(v[i])).join(", ")}. The ${up ? "greatest" : "smallest"} is ${P(b)}.`);
};
const cwD: Gen = (r, l) => {
  const { a, b } = re(() => { const [a, b] = co(r, 3, 17); return a + b === 20 || a + b === 25 || (a + b === 16 && a % 2) ? { a, b } : undefined; }), n = a + b, p = (100 * a) / n, q = (100 * b) / n, [s, x, y, w] = pick(r, [["In a season, the ratio of wins to losses is", "wins", "losses", "games"], ["In a choir, the ratio of girls to boys is", "girls", "boys", "singers"], ["In a survey, the ratio of yes to no is", "yes", "no", "answers"], ["On a farm, the ratio of sheep to goats is", "sheep", "goats", "animals"]]);
  return nu(r, l, `${s} ${a}:${b}. ${form(r, `What percent of the ${w} are ${x}?`, `Which percent of all ${w} are ${x}?`)}`, p, [[q, `That is the percent of the ${y}.`], [a, `That is ${a} out of 100, not out of ${n}.`], [(100 * a) / b, `That compares the ${x} with the ${y}, not with all.`], [p + 100 / n, "That is one part too many."], [p - 100 / n, "That is one part too few."], [a * 10, `There are ${n} parts in all, not 10.`]], `There are ${a} + ${b} = ${n} parts in all, and ${a} ${D} ${n} = ${F5(a / n)}. That is ${P(p)}.`, { p: true, d: true });
};
const cwE: Gen = (r, l) => {
  const { a, b, p, q, v } = re(() => { const b = pick(r, [4, 5, 8, 10]), a = top(r, b, 1), q = int(r, 3, 18) * 5, v = (a * q) / b; return isInt(v * 10) && q !== 50 && b * q !== 0 ? { a, b, p: (100 * a) / b, q, v } : undefined; }), [s, x] = pick(r, [[`${a}/${b} of the students at a school play a sport. ${q}% of these play soccer.`, "What percent of all students play soccer?"], [`${a}/${b} of the visitors of a park are children. ${q}% of the children take the train ride.`, "What percent of all visitors are children on the train ride?"], [`${a}/${b} of a garden is planted. ${q}% of the planted part is roses.`, "What percent of the whole garden is roses?"]]);
  return nu(r, l, `${s} ${x}`, v, [[q, `${q}% is a part of the first group only, not of all.`], [p, "That is the whole first group."], [p + q, "Do not add: the second percent is a part of the first group."], [Math.abs(p - q), "Do not subtract: take a part of a part."], [p - v, "That is the rest of the first group."], [v * 2, "That is twice as much."], [v / 2, "That is only half as much."]], `Take ${q}% of ${a}/${b}. ${a}/${b} = ${F5(a / b)}, and ${F5(q / 100)} ${X} ${F5(a / b)} = ${F5(v / 100)}. That is ${P(v)}.`, { p: true, d: true });
};
const cwF: Gen = (r, l) => {
  const { a, n, d, p, v } = re(() => { const n = pick(r, [4, 5, 8, 20]), a = top(r, n, 1), d = int(r, 6, 40), p = int(r, 5, 35), v = 100 - (100 * a) / n - d - p; return v >= 5 && v < 60 && d % 10 && d !== p && red([v * 10, 1000])[1] <= 200 ? { a, n, d, p, v } : undefined; }), f = (x: number) => FQ(x * 10, 1000), A = (100 * a) / n;
  const [s, q] = pick(r, [[`A club spends its money like this: ${a}/${n} on trips, ${F(d / 100)} on food, ${p}% on music, and the rest on sports.`, "What fraction is for sports?"], [`In a forest, ${a}/${n} of the trees are oaks, ${F(d / 100)} are pines, ${p}% are elms, and the rest are maples.`, "What fraction are maples?"], [`A salad is ${a}/${n} lettuce, ${F(d / 100)} tomato, ${p}% carrot, and the rest is cheese.`, "What fraction of the salad is cheese?"]]);
  return vq(l, `${s} ${q}`, f(v), shuffled(r, [[f(100 - v), "That is the first three parts together."], [f(v + p), `The ${p}% must be subtracted too.`], [f(v + d), `The ${F(d / 100)} must be subtracted too.`], [f(v + 10), "Check the tens."], [f(v + d / 1 - Math.floor(d / 10)), `${F(d / 100)} is ${d}%, not ${Math.floor(d / 10)}%.`]] as TCand[]), `${a}/${n} = ${P(A)} and ${F(d / 100)} = ${d}%. 100% ${M} ${P(A)} ${M} ${d}% ${M} ${p}% = ${P(v)}, and that is ${f(v)}.`);
};

// ======================= 6.3.1: greater than 100% and less than 1% =======================
const ovA: Gen = (r, l) => {
  const p = re(() => { const p = pick(r, [int(r, 501, 989), 10 * int(r, 49, 98), int(r, 1011, 4899) / 10]); return p % 100 && !(p < 480 && isInt(p)) ? p : undefined; });
  return vq(l, form(r, `Write ${P(p)} as a decimal.`, `Which decimal is equal to ${P(p)}?`), F(p / 100), shuffled(r, [[F5(p / 10), "The point moves two places, not one."], [F5(p / 1000), "The point moves two places, not three."], [F5((p % 100) / 100), `The ${Math.floor(p / 100)}00% is ${Math.floor(p / 100)} ${Math.floor(p / 100) === 1 ? "whole" : "wholes"}.`], [F5(Math.floor(p / 100) + (p % 100) / 1000), "Look at the tenths and hundredths again."], [F(p), "That only leaves out the percent sign."]] as TCand[]), `Percent means out of 100: ${F(p)} ${D} 100 = ${F(p / 100)}.`);
};
const ovB: Gen = (r, l) => {
  const w = int(r, 5, 8), n = pick(r, [20, 25, 50, 4]), k = top(r, n, 1), p = (100 * k) / n, a = w * 100 + p;
  return nu(r, l, form(r, `Write ${w}${NB}${k}/${n} as a percent.`, `Which percent is equal to ${w}${NB}${k}/${n}?`), a, [[p, `The ${w} is ${w}00%.`], [w * 10 + p, `The ${w} is ${w}00%, not ${w}0%.`], [w * 100 + k, `${k}/${n} is ${p}%, not ${k}%.`], [a + 100, `The ${w} is ${w}00%, not ${w + 1}00%.`], [a - 100, `The ${w} is ${w}00%, not ${w - 1}00%.`], [w * 100 + 100 - p, `${k}/${n} is ${p}%.`]], `${w} = ${w}00% and ${k}/${n} = ${p}%, so together it is ${a}%.`, { p: true });
};
const ovC: Gen = (r, l) => {
  const w = int(r, 1, 5), n = pick(r, [8, 8, 40, 20, 25]), k = top(r, n, 1), f = (100 * k) / n, p = w * 100 + f, m = (a: number, b: number, c: number) => `${a}${NB}${FQ(b, c)}`;
  return vq(l, form(r, `Write ${P(p)} as a mixed number ${LOW}.`, `Which mixed number is equal to ${P(p)}?`), m(w, k, n), shuffled(r, [[m(w, n - k, n), `The part past ${w}00% is ${P(f)}.`], [m(w * 10, k, n), `${w}00% is ${w}, not ${w}0.`], [m(w + 1, k, n), `${w}00% is ${w}, not ${w + 1}.`], [m(w, f * 10, 10000), `${P(f)} means out of 100.`], [k + 2 < n ? m(w, k + 2, n) : m(w, k - 2 || 1, n + 1), `${P(f)} is ${k}/${n}.`]] as TCand[]), `${w}00% = ${w}, and ${P(f)} = ${k}/${n}.`);
};
const ovD: Gen = (r, l) => {
  const v = re(() => { const v = int(r, 1, 9); return v !== 5 || half(r) ? v : undefined; }), kind = int(r, 0, 2);
  if (kind === 0) return vq(l, form(r, `Write ${F(v / 10)}% as a decimal.`, `Which decimal is equal to ${F(v / 10)}%?`), F(v / 1000), shuffled(r, [[F(v / 10), "That only leaves out the percent sign."], [F(v / 100), `That is ${v}%.`], [F(v * 10), "Divide by 100; do not multiply."], [F5(v / 10000), "The point moves two places, not three."]] as TCand[]), `It is less than 1%: ${F(v / 10)} ${D} 100 = ${F(v / 1000)}.`);
  if (kind === 1) return vq(l, form(r, `Write ${FQ(v, 1000)} as a percent.`, `Which percent is equal to ${FQ(v, 1000)}?`), P(v / 10), shuffled(r, [[P(v), `${v}% is ${v}/100.`], [P(v * 10), `${v * 10}% is ${v}/10.`], [`${F5(v / 100)}%`, "Multiply the decimal by 100, not by 10."], [`${F5(v / 1000)}%`, "That is the decimal with a percent sign."]] as TCand[]), `${FQ(v, 1000)} = ${F(v / 1000)}, and ${F(v / 1000)} ${X} 100% = ${P(v / 10)}.`);
  const n = pick(r, [2, 4, 5, 8, 10, 3, 6]);
  return vq(l, form(r, `Write 1/${n}% as a fraction.`, `Which fraction is equal to 1/${n}%?`), `1/${cm(n * 100)}`, shuffled(r, [[`1/${n}`, "The percent sign means out of 100."], [`1/${n * 10}`, "Divide by 100, not by 10."], [FQ(n, 100), `That is ${n}%, not 1/${n}%.`], [`1/${cm(n * 1000)}`, "Divide by 100, not by 1,000."]] as TCand[]), `Percent means out of 100: 1/${n} ${D} 100 = 1/${cm(n * 100)}.`);
};
const ovE: Gen = (r, l) => {
  const n = pick(r, [3, 6, 8, 8, 9, 40]), k = re(() => { const k = top(r, n, n + 1, n * 4); return k % n && !isInt((100 * k) / n) ? k : undefined; }), a = red([100 * k, n]), ds = n === 8 || n === 40, sh = (t: number, m: number) => (ds ? P(t / m) : PF([t, m])), w = Math.floor(k / n);
  return vq(l, form(r, `Write ${k}/${n} as a percent.`, `Which percent is equal to ${k}/${n}?`), sh(a[0], a[1]), shuffled(r, [[sh(100 * (k - w * n), n), `${k}/${n} is more than ${w}, so it is more than ${w}00%.`], [ds ? P((10 * k) / n) : P(k * 10), ds ? "Multiply the decimal by 100, not by 10." : `That is ${k}/10, not ${k}/${n}.`], [sh(100 * (k + n), n), `${k}/${n} is less than ${w + 1}.`], [P(Math.floor(rv(a))), "That leaves out the last part of a percent."], [sh(100 * (k + 1), n), `That is ${k + 1}/${n}.`]] as TCand[]), `${k}/${n} = ${w}${NB}${k - w * n}/${n}. The ${w} is ${w}00%, and ${k - w * n}/${n} is ${sh(100 * (k - w * n), n)}.`);
};
const ovF1: Gen = (r, l) => {
  const { a, p, b } = re(() => { const a = 20 * int(r, 6, 40), p = 5 * int(r, 21, 78), b = (a * p) / 100; return p % 100 && isInt(b) ? { a, p, b } : undefined; }), [s, q] = pick(r, [[`A video had ${cm(a)} views on Monday and ${cm(b)} views on Tuesday.`, "What percent of Monday's views did it have on Tuesday?"], [`A town had ${cm(a)} people in 1950. Now it has ${cm(b)} people.`, "What percent of the number in 1950 is that?"], [`A club wanted to sell ${cm(a)} tickets. It sold ${cm(b)} tickets.`, "What percent of its goal did it reach?"]]);
  return nu(r, l, `${s} ${q}`, p, [[p - 100, "That is only how much more it is."], [p + 100, "The first number is 100%, and it is not added again."], [p / 10, "Multiply the decimal by 100, not by 10."], [(100 * a) / b, "The two numbers have changed places."], [p + 10, "Check the tens."], [p - 10, "Check the tens."], [(b - a) / 10, "The difference is not the percent."]], `${cm(b)} ${D} ${cm(a)} = ${F5(b / a)}, and ${F5(b / a)} = ${p}%.`, { p: true });
};
const ovF2: Gen = (r, l) => {
  const p = re(() => { const p = 5 * int(r, 21, 78); return p % 100 && p !== 150 ? p : undefined; }), [s, w] = pick(r, [["The number of members of a club", "the old number"], ["The price of a stamp from 1970", "the old price"], ["The number of bikes in a city", "the old number"]]);
  return vq(l, `${s} goes up by ${p}%. ${form(r, `How many times ${w} is the new one?`, `By which number is ${w} multiplied?`)}`, F(1 + p / 100), shuffled(r, [[F(p / 100), `That is only what comes on top of ${w}.`], [F(p / 10), "Percent means out of 100, not out of 10."], [F(1 + p / 1000), "Percent means out of 100."], [F(p / 100 + 2), `${cap(w)} is 100%, not 200%.`], [F(1 + p / 10), "Percent means out of 100, not out of 10."]] as TCand[]), `${cap(w)} is 100%. The new one is 100% + ${p}% = ${100 + p}%, and that is ${F(1 + p / 100)} times ${w}.`);
};
const cap = (s: string) => s[0].toUpperCase() + s.slice(1);

// ======================= 6.4.1: estimates =======================
/** easy percents: percent, fraction, how to divide */
const BEN: [number, number, number][] = [[10, 1, 10], [20, 1, 5], [25, 1, 4], [50, 1, 2], [75, 3, 4], [40, 2, 5], [60, 3, 5], [80, 4, 5]];
/** an estimate as the answer: mistakes at least a third away, smaller and greater ones about as often */
const est = (r: Rnd, l: Parameters<typeof tq>[0], q: string, v: number, c: NC[], why: string, m = false): Question => {
  const sh = m ? $ : F, seen: number[] = [], all = [...shuffled(r, c), [v / 2, "That is only half of a good estimate."], [v * 2, "That is twice a good estimate."], [v * 1.5, "That is much too high."], [v / 10, "That is 10 times too little."], [v * 10, "That is 10 times too much."], [v * 3, "That is much too high."], [v / 5, "That is much too low."], [v * 4, "That is much too high."]] as NC[];
  const ok = all.filter(([x]) => { if (!(x > 0) || !isInt(x) || Math.abs(x - v) < v / 3 || seen.some((s) => Math.abs(s - x) < 1e-9)) return false; seen.push(x); return true; });
  const n = pick(r, [0, 1, 2, 3, 3]), lo = ok.filter(([x]) => x < v).slice(0, n), hi = ok.filter(([x]) => x > v).slice(0, 3 - lo.length), out = [...lo, ...hi, ...ok.filter((c) => !lo.includes(c) && !hi.includes(c))];
  return tq(l, q, sh(v), out.map(([x, t]): TCand => [sh(x), t]), why);
};
/** a number near an easy one, never the easy one itself */
const off = (r: Rnd, N: number, st = 10) => N + pick(r, [-1, 1]) * int(r, 1, Math.max(1, Math.min(st === 10 ? 4 : 9, Math.floor(N * 0.03))));
const benN = (r: Rnd, lo: number, hi: number, st: number, bs = BEN) => re(() => { const [b, t, n] = pick(r, bs), N = st * int(r, lo, hi), v = (N * b) / 100; return isInt(v) && v >= 4 ? { b, t, n, N, v, p: b + pick(r, b === 10 ? [-1, 1] : [-1, 1, -2, 2, 1, -1]) } : undefined; });
const fr = (t: number, n: number) => `${t}/${n}`;
const esA: Gen = (r, l) => {
  const { b, t, n, N, v, p } = benN(r, 3, 60, 10, BEN.slice(0, 5)), Q = off(r, N);
  return est(r, l, form(r, `About how much is ${p}% of ${Q}?`, `Which number is the best estimate of ${p}% of ${Q}?`), v, [[N - v, "That is the rest, not the part."], [b, "That is the percent, not the amount."], [N, "That is the whole number, not a part of it."]], `${p}% is about ${b}%, or ${fr(t, n)}, and ${Q} is about ${cm(N)}. ${fr(t, n)} of ${cm(N)} is ${cm(v)}.`);
};
const WAY: [number, number, number][] = [[10, 1, 10], [20, 1, 5], [25, 1, 4], [100 / 3, 1, 3], [50, 1, 2], [200 / 3, 2, 3], [75, 3, 4]];
const esB: Gen = (r, l) => {
  const { i, N, p } = re(() => { const i = int(r, 0, 6), n = WAY[i][2], N = 10 * int(r, 6, 60), p = Math.round(WAY[i][0]) + pick(r, [-1, 1]); return N % n === 0 ? { i, N, p } : undefined; }), Q = off(r, N), w = (j: number, K: number) => `${WAY[j][1]}/${WAY[j][2]} of ${cm(K)}`, far = shuffled(r, WAY.map((_, j) => j).filter((j) => Math.abs(WAY[j][0] - WAY[i][0]) > WAY[i][0] * 0.4 || Math.abs(WAY[j][0] - WAY[i][0]) > 24)), up = N + Math.ceil(N / 200) * 100;
  return tq(l, form(r, `Which is the best way to estimate ${p}% of ${Q}?`, `You want to estimate ${p}% of ${Q}. What helps you best?`), w(i, N), [[w(far[0], N), `${WAY[far[0]][1]}/${WAY[far[0]][2]} is not close to ${p}%.`], ...shuffled(r, [[w(far[1], N), `${WAY[far[1]][1]}/${WAY[far[1]][2]} is not close to ${p}%.`], [w(i, up), `${cm(up)} is not close to ${Q}.`]] as TCand[])], `${p}% is close to ${WAY[i][1]}/${WAY[i][2]}, and ${Q} is close to ${cm(N)}.`);
};
const esC: Gen = (r, l) => {
  const { b, t, n, N, v, p } = benN(r, 3, 48, 100), Q = off(r, N, 100), [s, q] = pick(r, [[`${cm(Q)} fans watch a game, and ${p}% of them wear a team shirt.`, "About how many fans is that?"], [`A city has ${cm(Q)} street lights. ${p}% of them use solar power.`, "About how many lights is that?"], [`A library has ${cm(Q)} books, and ${p}% of them are for teens.`, "About how many books is that?"], [`${cm(Q)} people answer a survey. ${p}% of them say yes.`, "About how many people say yes?"]]);
  return est(r, l, `${s} ${q}`, v, [[N - v, "That is about the number of all the others."], [N, "That is about all of them."], [b, "That is the percent, not the number."]], `${p}% is about ${b}%, or ${fr(t, n)}, and ${cm(Q)} is about ${cm(N)}. ${fr(t, n)} of ${cm(N)} is ${cm(v)}.`);
};
const esD: Gen = (r, l) => {
  const { b, t, n, N, v } = re(() => { const x = benN(r, 2, 24, 10, [[10, 1, 10], [20, 1, 5], [25, 1, 4], [30, 3, 10], [15, 3, 20]]); return x.v >= 4 ? x : undefined; }), c = 100 * N + pick(r, [-1, 1]) * Math.min(int(r, 15, 445), 3 * N), Q = c % 100 === 0 ? c + 15 : c, w = who(r), tip = b === 15 || b === 20;
  return est(r, l, tip ? form(r, `A dinner costs ${$(Q / 100)}. ${w} leaves a ${b}% tip. About how much is the tip?`, `${w} pays ${$(Q / 100)} for a taxi and adds a tip of ${b}%. About how much is the tip?`) : form(r, `Skates cost ${$(Q / 100)}. Today they are ${b}% off. About how much does ${w} save?`, `${w} earns ${$(Q / 100)} and saves ${b}% of it. About how much money is that?`), v, [[b, `That is the ${b} of ${b}%, not the amount.`], [N - v, "That is about the rest."], [N + v, "That is about both together."]], `${$(Q / 100)} is about ${$(N)}, and ${b}% is ${fr(t, n)}. ${fr(t, n)} of ${$(N)} is ${$(v)}.`, true);
};
const esE: Gen = (r, l) => {
  const { b, N, v } = benN(r, 6, 60, 10), up = half(r), s = up ? -1 : 1, p = b + s * int(r, 1, 2), Q = N + s * int(r, 1, Math.max(1, Math.min(4, Math.floor(N * 0.03)))), w = who(r);
  const o = (hi: boolean, u: boolean) => `Too ${hi ? "high" : "low"}: both were rounded ${u ? "up" : "down"}`;
  return tq(l, form(r, `${w} estimates ${p}% of ${Q} with ${b}% of ${N} = ${v}. Is the estimate too high or too low?`, `To estimate ${p}% of ${Q}, ${w} takes ${b}% of ${N} and gets ${v}. How does that compare with the exact result?`), o(up, up), shuffled(r, [[o(!up, up), `Greater numbers give a greater result, smaller numbers a smaller one.`], [o(up, !up), `Look again how the numbers were rounded.`], [o(!up, !up), `Look again how the numbers were rounded.`]] as TCand[]), `${p}% became ${b}%, and ${Q} became ${N}. Both are ${up ? "greater" : "smaller"} now, so the estimate is too ${up ? "high" : "low"}.`);
};
const esF: Gen = (r, l) => {
  const a = benN(r, 2, 30, 100, BEN.slice(0, 5)), b = re(() => { const x = benN(r, 2, 30, 100, BEN.slice(0, 5)); return x.b !== a.b && x.N !== a.N ? x : undefined; }), A = off(r, a.N, 100), B = off(r, b.N, 100), v = a.v + b.v, [s, q] = pick(r, [[`At one school, ${a.p}% of the ${cm(A)} students ride a bike. At another one, it is ${b.p}% of ${cm(B)}.`, "About how many bike riders is that in all?"], [`On Friday, ${a.p}% of ${cm(A)} visitors buy a map. On Saturday, ${b.p}% of ${cm(B)} visitors do.`, "About how many maps is that in all?"]]);
  return est(r, l, `${s} ${q}`, v, [[a.v, "That is only the first group."], [b.v, "That is only the second group."], [a.N + b.N, "That is about all of them, not the part."], [((a.b + b.b) * (a.N + b.N)) / 100, "Take each percent of its own number."], [a.N + b.N - v, "That is about all the others."]], `About ${a.b}% of ${cm(a.N)} is ${cm(a.v)}, and about ${b.b}% of ${cm(b.N)} is ${cm(b.v)}. ${cm(a.v)} + ${cm(b.v)} = ${cm(v)}.`);
};

// ======================= 6.5.1: percents of numbers =======================
/** a percent p from the list and a number N in steps, with a result that has at most `pl` places */
const pn = (r: Rnd, ps: number[], lo: number, hi: number, st: number, pl = 0) => re(() => { const p = pick(r, ps), N = st * int(r, lo, hi), v = (p * N) / 100; return isInt(v * 10 ** pl) && (pl === 0 || !isInt(v)) && v !== p ? { p, N, v } : undefined; });
const rng = (a: number, b: number, st = 1, no: number[] = []) => { const o: number[] = []; for (let i = a; i <= b; i += st) if (!no.includes(i)) o.push(i); return o; };
const FIVES = rng(15, 95, 5, [20, 25, 50, 75]), ONES = rng(3, 97).filter((x) => x % 5);
/** the percents that Grade 5 does not ask in the same words */
const ODD5 = [15, 35, 45, 55, 65, 85, 90, 95];
/** the slips of p% of N */
const ps = (p: number, N: number): NC[] => { const v = (p * N) / 100; return [[N - v, p < 100 ? "That is the rest, not the part." : "Do not subtract from the number."], [v * 10, "Divide by 100, not by 10."], [v / 10, "Divide by 100, not by 1,000."], [Math.abs(N - p), "A percent is not subtracted like a number."], [((p + 10) * N) / 100, `That is ${P(p + 10)}.`], [((p - 10) * N) / 100, `That is ${P(p - 10)}.`], [((p + 1) * N) / 100, `That is ${P(p + 1)}.`], [((p - 1) * N) / 100, `That is ${P(p - 1)}.`]].filter(([x]) => (x as number) > 0) as NC[]; };
const pnA: Gen = (r, l) => { const { p, N, v } = pn(r, ODD5, 3, 24, 20); return nu(r, l, form(r, `Find ${p}% of ${N}.`, `How much is ${p}% of ${N}?`), v, ps(p, N), `${of(p, N)}.`); };
const pnB: Gen = (r, l) => { const { p, N, v } = pn(r, ONES, 1, 24, 25); return nu(r, l, form(r, `Find ${p}% of ${N}.`, `Which number is ${p}% of ${N}?`), v, ps(p, N), `${of(p, N)}.`); };
const pnC: Gen = (r, l) => { const { p, N, v } = re(() => { const x = pn(r, rng(6, 94, 1, [20, 25, 30, 40, 60, 70, 75, 80]), 12, 96, 1, 2); return x.N % 10 ? x : undefined; }); return nu(r, l, form(r, `Find ${p}% of ${N}.`, `Calculate ${p}% of ${N}.`), v, [...ps(p, N), [Math.round(v), "Do not round: the exact result is a decimal."]], `${of(p, N)}.`, { d: true }); };
const pnD: Gen = (r, l) => {
  const { p, N, v } = pn(r, rng(105, 290, 5, [150, 200, 250]), 2, 30, 20);
  return nu(r, l, form(r, `Find ${p}% of ${N}.`, `How much is ${p}% of ${N}? It is more than ${N}.`), v, [[v - N, "That is only the part past 100%."], [v + N, `100% of ${N} is counted twice.`], [N + p - 100, "A percent is not added like a number."], [N + p, "A percent is not added like a number."], ...ps(p, N).slice(1)], `100% is ${N}, and ${of(p - 100, N)}. ${N} + ${F(v - N)} = ${F(v)}.`);
};
const pnE: Gen = (r, l) => {
  const { p, N } = re(() => { const N = pick(r, [20, 25, 40, 50, 60, 75, 80]), p = int(r, 12, 96); return p !== N && p % 10 && p + N !== 100 && N !== 2 * p ? { p, N } : undefined; }), t = (a: number, b: number) => `${a}% of ${b}`, v = p * N;
  return tq(l, form(r, `Which one has the same value as ${p}% of ${N}?`, `Which one gives the same result as ${p}% of ${N}?`), t(N, p), shuffled(r, ([[100 - p, N], [100 - N, p], [p, 100 - N], [N, 100 - p], [N, 100]] as [number, number][]).filter(([a, b]) => a * b !== v && b > 1)).map(([a, b]): TCand => [t(a, b), `That is ${F((a * b) / 100)}, not ${F(v / 100)}.`]), `Both mean ${p} ${X} ${N} ${D} 100, because the order of a product does not matter.`);
};
const pnF: Gen = (r, l) => {
  if (half(r)) {
    const { p, q, N, m, v } = re(() => { const p = pick(r, FIVES), q = pick(r, rng(20, 90, 10, [50])), N = 50 * int(r, 3, 24), m = (q * N) / 100, v = (p * m) / 100; return isInt(m) && isInt(v) && p !== q ? { p, q, N, m, v } : undefined; });
    return nu(r, l, form(r, `Find ${p}% of ${q}% of ${cm(N)}.`, `First take ${q}% of ${cm(N)}. How much is ${p}% of the result?`), v, [[m, `That is only ${q}% of ${cm(N)}.`], [(p * N) / 100, `That is ${p}% of ${cm(N)}, not of the first result.`], [((p + q) * N) / 100, "Do not add the two percents."], [(Math.abs(p - q) * N) / 100, "Do not subtract the two percents."], [m - v, `That is the rest of ${m}.`]], `${of(q, N)}, and ${of(p, m)}.`);
  }
  const { a, b, v } = re(() => { const a = pn(r, FIVES, 4, 30, 20), b = pn(r, FIVES, 4, 30, 20), v = a.v - b.v; return v > 3 && a.p < b.p && b.N < a.N ? { a, b, v } : undefined; });
  return nu(r, l, form(r, `How much greater is ${a.p}% of ${a.N} than ${b.p}% of ${b.N}?`, `Find ${a.p}% of ${a.N} and ${b.p}% of ${b.N}. What is the difference?`), v, [[a.v + b.v, "That is the sum of both."], [a.v, `That is only ${a.p}% of ${a.N}.`], [b.v, `That is only ${b.p}% of ${b.N}.`], [a.N - b.N, "That is the difference of the whole numbers."], [((b.p - a.p) * (a.N - b.N)) / 100, "Find each part first, then subtract."]], `${of(a.p, a.N)} and ${of(b.p, b.N)}. ${F(a.v)} ${M} ${F(b.v)} = ${F(v)}.`);
};

// ======================= 6.5.2: what percent one number is of another =======================
const wq = (r: Rnd, a: string, b: string) => form(r, `What percent of ${b} is ${a}?`, `${a} is what percent of ${b}?`);
const ws = (a: number, b: number): NC[] => { const p = (100 * a) / b; return [[100 - p, "That is the rest up to 100%."], [a, "That is the number itself, not the percent."], [(100 * b) / a, "The two numbers have changed places."], [Math.abs(b - a), "The difference is not the percent."], [p * 10, "Multiply the decimal by 100, not by 1,000."], [p / 10, "Multiply the decimal by 100, not by 10."], [p + 10, "Check the division: that is 10% too much."], [p - 10, "Check the division: that is 10% too little."]]; };
const wy = (a: number, b: number) => `${F(a)} ${D} ${F(b)} = ${F5(a / b)}, and that is ${P((100 * a) / b)}.`;
const wpG = (r: Rnd, l: Parameters<Gen>[1], a: number, b: number) => nu(r, l, wq(r, F(a), F(b)), (100 * a) / b, ws(a, b), wy(a, b), { p: true });
const wpA: Gen = (r, l) => { const [a, b] = re(() => { const b = 20 * int(r, 2, 12), p = pick(r, FIVES), a = (p * b) / 100; return b !== 100 && isInt(a) ? [a, b] : undefined; }); return wpG(r, l, a, b); };
const wpB: Gen = (r, l) => {
  const { n, k, g } = re(() => { const n = pick(r, [4, 5, 10, 20, 25]), k = top(r, n, 1), g = pick(r, [3, 6, 7, 9, 11, 12, 13]); return n * g !== 100 && n * g < 260 ? { n, k, g } : undefined; }), a = k * g, b = n * g, p = (100 * k) / n;
  return nu(r, l, wq(r, F(a), F(b)), p, ws(a, b), `${a}/${b} = ${k}/${n}, because both numbers can be divided by ${g}. And ${k}/${n} = ${p}%.`, { p: true });
};
const wpC: Gen = (r, l) => { const [a, b] = re(() => { const b = pick(r, [15, 16, 24, 25, 30, 32, 40, 45, 48, 60, 64, 80, 120, 140, 160]), p = 5 * int(r, 21, 59), a = (p * b) / 100; return p % 100 && isInt(a) ? [a, b] : undefined; }), p = (100 * a) / b; return nu(r, l, wq(r, F(a), F(b)), p, [[p - 100, "That is only the part past 100%."], [p + 100, "The first 100% is counted twice."], ...ws(a, b).slice(1)], wy(a, b), { p: true }); };
const wpD: Gen = (r, l) => { const [a, b] = re(() => { const b = int(r, 12, 96) / 10, p = int(r, 6, 92), a = (p * b) / 100; return b % 1 && isInt(a * 10) && a > 0.4 && p !== 50 ? [a, b] : undefined; }); return wpG(r, l, a, b); };
const wpE: Gen = (r, l) => {
  const { n, k, g } = re(() => { const n = pick(r, [3, 6, 8, 8, 9, 12, 16, 40]), k = top(r, n, 1), g = int(r, 3, 15); return !isInt((100 * k) / n) && n * g < 200 ? { n, k, g } : undefined; }), a = k * g, b = n * g, ds = [8, 16, 40].includes(n), sh = (t: number) => (ds ? P(t / n) : PF([t, n])), w = Math.floor((100 * k) / n);
  return vq(l, wq(r, F(a), F(b)), sh(100 * k), shuffled(r, [[sh(100 * (n - k)), "That is the rest up to 100%."], [P(a), "That is the number itself, not the percent."], [P(w), "That leaves out the last part of a percent."], [P(w + 1), "That is rounded, not exact."], [k + 1 < n ? sh(100 * (k + 1)) : sh(100 * (k - 1)), `${a}/${b} is ${k}/${n}.`]] as TCand[]), `${a}/${b} = ${k}/${n}, because both numbers can be divided by ${g}. Take ${k}/${n} of 100%: ${100 * k}/${n} = ${ds ? F((100 * k) / n) : S([100 * k, n])}.`);
};
const wpF1: Gen = (r, l) => {
  const { L, best } = re(() => { const L = Array.from({ length: 4 }, () => { const n = pick(r, [4, 5, 10, 20, 25]), k = top(r, n, Math.ceil(n * 0.4)), g = int(r, 2, 9); return { a: k * g, b: n * g, p: (100 * k) / n }; }), s = [...L].sort((x, y) => y.p - x.p); return new Set(L.map((x) => x.p)).size === 4 && s[0].p - s[3].p < 32 && L.every((x) => x.b < 130) && Math.max(...L.map((x) => x.a)) !== s[0].a ? { L, best: s[0] } : undefined; }), t = (x: { a: number; b: number }) => `${x.a} of ${x.b}`;
  return tq(l, form(r, "Which one is the greatest percent?", "Four players count their goals and shots. Who scores with the greatest percent of the shots?"), t(best), shuffled(r, L.filter((x) => x !== best)).map((x): TCand => [t(x), `${x.a} of ${x.b} is ${x.p}%.`]), `${best.a} ${D} ${best.b} = ${F5(best.p / 100)}, or ${best.p}%. That is more than the others.`);
};
const wpF2: Gen = (r, l) => {
  const { h, m, p } = re(() => { const h = pick(r, [1, 2, 3, 4, 5]), p = pick(r, rng(5, 95, 5, [50])), m = (p * h * 60) / 100; return isInt(m) && m >= 6 ? { h, m, p } : undefined; }), H = h * 60, hs = h === 1 ? `1 hour` : `${h} hours`;
  return nu(r, l, form(r, `What percent of ${hs} is ${m} minutes?`, `A movie of ${hs} has run for ${m} minutes. What percent of the movie is over?`), p, [[100 - p, "That is the rest of the time."], [m / h, `1 hour has 60 minutes, not 100.`], [m, "That is the number of minutes, not the percent."], [p * h, `Take all ${H} minutes as 100%.`], [p + 10, "Check the division: that is 10% too much."], [p - 10, "Check the division: that is 10% too little."], [p + 5, "Check the division: that is 5% too much."]], `${hs} ${h === 1 ? "has" : "have"} ${H} minutes. ${m} ${D} ${H} = ${F5(p / 100)}, or ${p}%.`, { p: true });
};

// ======================= 6.5.3: word problems =======================
const pwA: Gen = (r, l) => {
  const { p, N, v } = pn(r, [...FIVES, ...ONES.filter((x) => x > 11)], 6, 48, 25), [s, q] = pick(r, [[`A stadium has ${cm(N)} parking spots, and ${p}% of them are full.`, "How many spots are full?"], [`A museum has ${cm(N)} visitors in a week. ${p}% of them are teens.`, "How many teens come?"], [`An app has ${cm(N)} users, and ${p}% of them pay for it.`, "How many users pay?"], [`A band sells ${cm(N)} tickets, ${p}% of them online.`, "How many tickets are sold online?"]]);
  return nu(r, l, `${s} ${q}`, v, [[N - v, "That is the number of the others."], ...ps(p, N).slice(1)], `${of(p, N)}.`);
};
const pwB: Gen = (r, l) => {
  const { p, N, v } = pn(r, FIVES, 4, 40, 20), x = N - v, [s, q] = pick(r, [[`${N} students take a test, and ${p}% of them pass.`, "How many students do not pass?"], [`A printer has ${N} sheets of paper. It uses ${p}% of them.`, "How many sheets are left?"], [`A farmer picks ${N} pears and sells ${p}% of them.`, "How many pears are not sold?"], [`A train has ${N} seats, and ${p}% of them are taken.`, "How many seats are free?"]]);
  return nu(r, l, `${s} ${q}`, x, [[v, `That is the ${p}%, not the rest.`], [Math.abs(N - p), "A percent is not a number of things."], [((90 - p) * N) / 100, `100% ${M} ${p}% = ${100 - p}%, not ${90 - p}%.`], [((110 - p) * N) / 100, `100% ${M} ${p}% = ${100 - p}%, not ${110 - p}%.`], [((100 - p) * N) / 1000, "Divide by 100, not by 1,000."]], `The rest is 100% ${M} ${p}% = ${100 - p}%. ${of(100 - p, N)}.`);
};
const pwC: Gen = (r, l) => {
  const { N, a, b, p } = re(() => { const N = 5 * int(r, 8, 60), a = int(r, 9, N - 20), b = int(r, 9, N - a - 5), p = (100 * (N - a - b)) / N; return N !== 100 && isInt(p) && p > 4 && a !== b ? { N, a, b, p } : undefined; }), c = N - a - b, [s, q] = pick(r, [[`${N} people vote for a new park. ${a} say yes, ${b} say no, and the others are not sure.`, "What percent are not sure?"], [`A shop has ${N} bikes: ${a} for the road, ${b} for the mountains, and the others for kids.`, "What percent of the bikes are for kids?"], [`Of ${N} emails, ${a} are read, ${b} are deleted, and the others are new.`, "What percent of the emails are new?"]]);
  return nu(r, l, `${s} ${q}`, p, [[c, `That is the number: ${c} out of ${N}, not out of 100.`], [100 - p, "That is the percent of the first two groups together."], [(100 * a) / N, "That is the first group."], [(100 * b) / N, "That is the second group."], [p + 10, "Check the division: that is 10% too much."], [p - 10, "Check the division: that is 10% too little."]], `${N} ${M} ${a} ${M} ${b} = ${c}, and ${c} ${D} ${N} = ${F5(c / N)}. That is ${p}%.`, { p: true });
};
const pwD: Gen = (r, l) => {
  const { N, a, b, v } = re(() => { const N = 20 * int(r, 8, 70), a = pick(r, FIVES), b = pick(r, FIVES), v = (N * (100 - a - b)) / 100; return a + b < 96 && a !== b && isInt(v) && isInt((N * a) / 100) && isInt((N * b) / 100) ? { N, a, b, v } : undefined; }), [s, q] = pick(r, [[`${cm(N)} people run in a race. ${a}% are adults, ${b}% are teens, and the others are children.`, "How many children run?"], [`A factory makes ${cm(N)} toys: ${a}% cars, ${b}% planes, and the others are boats.`, "How many boats does it make?"], [`A radio station has ${cm(N)} songs: ${a}% are pop, ${b}% are rock, and the others are jazz.`, "How many jazz songs does it have?"]]);
  return nu(r, l, `${s} ${q}`, v, [[(N * a) / 100, "That is the first group."], [(N * b) / 100, "That is the second group."], [N - v, "That is the first two groups together."], [100 - a - b, "That is the percent, not the number."], [(N * (100 - a)) / 100, `The ${b}% must be subtracted too.`], [(N * (100 - b)) / 100, `The ${a}% must be subtracted too.`]], `100% ${M} ${a}% ${M} ${b}% = ${100 - a - b}%, and ${of(100 - a - b, N)}.`);
};
const pwE: Gen = (r, l) => {
  const { N, p, q, m, v } = re(() => { const N = 50 * int(r, 4, 40), p = pick(r, FIVES), q = pick(r, FIVES), m = (N * p) / 100, v = (m * q) / 100; return isInt(m) && isInt(v) && p !== q ? { N, p, q, m, v } : undefined; }), [s, t] = pick(r, [[`${cm(N)} students go to a school. ${p}% of them take a bus, and ${q}% of these take Bus 7.`, "How many students take Bus 7?"], [`A company has ${cm(N)} workers. ${p}% of them work at home, and ${q}% of these have a dog.`, "How many workers at home have a dog?"], [`${cm(N)} seeds are planted, and ${p}% of them grow. ${q}% of the plants that grow have flowers.`, "How many plants have flowers?"]]);
  return nu(r, l, `${s} ${t}`, v, [[m, "That is the whole first group."], [(N * q) / 100, `The ${q}% belong to the first group, not to all ${cm(N)}.`], [m - v, "That is the rest of the first group."], [((p + q) * N) / 100, "Do not add the two percents."], [(Math.abs(p - q) * N) / 100, "Do not subtract the two percents."]], `${of(p, N)}, and ${of(q, m)}.`);
};
const pwF: Gen = (r, l) => {
  const { a, b } = re(() => { const a = pn(r, FIVES, 6, 45, 20), b = pn(r, FIVES, 6, 45, 20); return a.p < b.p && a.N > b.N && Math.abs(a.v - b.v) > 4 ? { a, b } : undefined; }), [x, y] = two(r), d = Math.abs(a.v - b.v), w = a.v > b.v ? x : y, o = w === x ? y : x, [s, t] = pick(r, [["pages", "read"], ["photos", "edited"], ["stamps", "sorted"]]), an = (n: string, k: number) => `${n}, by ${k} ${s}`, j = a.N - b.N === d ? d + 10 : a.N - b.N;
  return tq(l, `${x} has ${t} ${a.p}% of ${a.N} ${s}. ${y} has ${t} ${b.p}% of ${b.N} ${s}. ${form(r, `Who has ${t} more, and how many more?`, `Who is ahead, and by how many ${s}?`)}`, an(w, d), shuffled(r, [[an(o, d), `${o} has ${t} only ${F(Math.min(a.v, b.v))} ${s}.`], [an(w, j), "Find each part first, then subtract the parts."], [an(o, j), "Compare the parts, not the whole numbers."], [an(o, d + 5), `Compare the two parts again.`]] as TCand[]), `${of(a.p, a.N)}, and ${of(b.p, b.N)}. ${F(Math.max(a.v, b.v))} ${M} ${F(Math.min(a.v, b.v))} = ${F(d)}.`);
};

// ======================= 6.5.4: fractional and decimal percents =======================
const fdA: Gen = (r, l) => { const { p, N, v } = pn(r, [2.5, 7.5, 12.5, 17.5, 22.5, 32.5, 37.5, 42.5, 62.5, 87.5], 2, 30, 40); return nu(r, l, form(r, `Find ${P(p)} of ${cm(N)}.`, `How much is ${P(p)} of ${cm(N)}?`), v, [[(Math.floor(p) * N) / 100, `That is only ${Math.floor(p)}%.`], [(Math.ceil(p) * N) / 100, `That is ${Math.ceil(p)}%.`], ...ps(p, N)], `${of(p, N)}.`); };
const fdB: Gen = (r, l) => { const { p, N, v } = re(() => { const p = int(r, 11, 199) / 10, N = pick(r, [50, 150, 200, 250, 300, 350, 400, 450, 500, 600, 800]), v = (p * N) / 100; return !isInt(p) && isInt(v * 10) ? { p, N, v } : undefined; }); return nu(r, l, form(r, `Find ${P(p)} of ${N}.`, `Which number is ${P(p)} of ${N}?`), v, [[(Math.floor(p) * N) / 100, `That is only ${Math.floor(p)}%.`], [(Math.ceil(p) * N) / 100, `That is ${Math.ceil(p)}%.`], ...ps(p, N)], `${of(p, N)}.`, { d: true }); };
const third = (r: Rnd, ns: number[], lo: number, hi: number) => { const n = pick(r, ns), k = re(() => { const k = top(r, n, 1); return isInt((100 * k) / n) ? undefined : k; }), e = int(r, lo, hi); return { n, k, e, N: n * e, p: PF([100 * k, n]) }; };
const thq = (r: Rnd, l: Parameters<Gen>[1], q: (p: string, N: string) => string, t: ReturnType<typeof third>, m = false) => {
  const { n, k, e, N, p } = t, v = k * e, s = m ? $ : F, w = Math.floor((100 * k) / n);
  return nu(r, l, q(p, s(N)), v, [[e, `That is only 1/${n}.`], [N - v, "That is the rest, not the part."], [(w * N) / 100, `That is only ${w}%.`], [((w + 1) * N) / 100, `That is ${w + 1}%.`], [(k + 1) * e, `That is ${k + 1}/${n}.`], [(k - 1) * e, `That is only ${k - 1}/${n}.`], [N / 10, "That is 10%."], [N / 2, "That is one half, or 50%."], [(k * N) / (n - 1), `That is ${k}/${n - 1}.`]].filter(([x]) => x !== v) as NC[], `${p} is the same as ${k}/${n}. One part is ${s(N)} ${D} ${n} = ${s(e)}${k > 1 ? `, and ${k} ${X} ${s(e)} = ${s(v)}` : ""}.`, m ? { m: true } : {});
};
const fdC: Gen = (r, l) => thq(r, l, (p, N) => form(r, `Find ${p} of ${N}.`, `How much is ${p} of ${N}?`), third(r, [3, 6, 6, 12], 46, 110));
const fdD: Gen = (r, l) => {
  const n = pick(r, [8, 8, 16]), k = top(r, n, 1), e = int(r, 4, 45), N = n * e, a = red([100 * k, n]), w = Math.floor(rv(a)), v = k * e;
  return nu(r, l, form(r, `Find ${PF(a)} of ${N}.`, `Which number is ${PF(a)} of ${N}?`), v, [[N - v, "That is the rest, not the part."], [e, `That is only 1/${n}.`], [(w * N) / 100, `That is only ${w}%.`], [(k + 1) * e, `That is ${k + 1}/${n}.`], [(k - 1) * e, `That is only ${k - 1}/${n}.`], [v * 10, "Divide by 100, not by 10."]].filter(([x]) => x !== v) as NC[], `${PF(a)} = ${F5(k / n)} = ${k}/${n}. One part is ${N} ${D} ${n} = ${e}${k > 1 ? `, and ${k} ${X} ${e} = ${v}` : ""}.`);
};
const fdE: Gen = (r, l) => {
  const fr2 = half(r), [t, n] = fr2 ? pick(r, [[1, 2], [1, 4], [3, 4], [1, 5], [2, 5], [1, 8]] as R[]) : [int(r, 1, 9), 10], N = re(() => { const N = 100 * int(r, 4, 96); return isInt((N * t) / n / 100) && (N * t) / n / 100 >= 2 ? N : undefined; }), v = (N * t) / n / 100, p = fr2 ? `${t}/${n}%` : P(t / n);
  return nu(r, l, form(r, `Find ${p} of ${cm(N)}.`, `How much is ${p} of ${cm(N)}?`), v, [[(N * t) / n, `That is ${fr2 ? `${t}/${n}` : F(t / n)} of ${cm(N)}, without the percent.`], [v * 10, "That is 10 times too much."], [N / 100, `That is 1%, and ${p} is less.`], [v / 10, "That is 10 times too little."], [v * 2, "That is twice as much."], [v / 2, "That is only half as much."]], `1% of ${cm(N)} is ${cm(N / 100)}, and ${fr2 ? `${t}/${n}` : F(t / n)} of ${cm(N / 100)} is ${F(v)}.`);
};
const fdF: Gen = (r, l) => {
  if (half(r)) return thq(r, l, (p, N) => form(r, `A family earns ${N} in a month and spends ${p} of it on rent. How much is the rent?`, `A ring is made of gold and silver. The gold is worth ${p} of the price of ${N}. How much is that?`), third(r, [3, 6, 12], 110, 260), true);
  const { p, N, v } = re(() => { const p = pick(r, [1.5, 2.25, 2.5, 3.5, 3.75, 4.5, 0.5, 0.75, 1.25, 5.5, 6.5]), N = 40 * int(r, 8, 120), v = (p * N) / 100; return isInt(v * 100) ? { p, N, v } : undefined; }), c = who(r);
  return nu(r, l, form(r, `${c} puts ${$(N)} into a savings account. After one year, the bank pays ${P(p)} of this as interest. How much is the interest?`, `A family insures a boat worth ${$(N)}. The insurance costs ${P(p)} of its value for one year. How much is that?`), v, [[v * 10, "Divide by 100, not by 10."], [v / 10, "Divide by 100, not by 1,000."], [(Math.ceil(p) * N) / 100, `That is ${Math.ceil(p)}%.`], [(Math.floor(p) * N) / 100, `That is only ${Math.floor(p)}%.`], [((p + 1) * N) / 100, `That is ${P(p + 1)}.`], [((p + 0.5) * N) / 100, `That is ${P(p + 0.5)}.`]], `${of(p, N, true)}.`, { m: true });
};

// ======================= 6.5.5: tax, tip, mark-up, and more =======================
/** an amount of dollars and a percent of it in whole cents */
const mp = (r: Rnd, ps: number[], lo: number, hi: number, st = 1) => re(() => { const p = pick(r, ps), N = st * int(r, lo, hi), v = (p * N) / 100; return isInt(v * 100) ? { p, N, v } : undefined; });
const THING: [string, number, number][] = [["A backpack", 24, 80], ["A game", 18, 65], ["A helmet", 25, 90], ["A lamp", 16, 75], ["A drone", 90, 260], ["A guitar", 110, 320]];
const TAX = [4, 5, 6, 7, 7.5, 8, 8.5, 9];
const txA: Gen = (r, l) => {
  const [w, lo, hi] = pick(r, THING), { p, N, v } = mp(r, TAX, lo, hi);
  return nu(r, l, `${w} costs ${$(N)}. The sales tax is ${P(p)}. ${form(r, "How much is the tax?", "How many dollars of tax do you pay?")}`, v, [[N + v, "That is the price with the tax."], [N - v, "That takes the tax away from the price."], [p, "That is the percent, not the dollars."], [v * 10, "Divide by 100, not by 10."], [((p + 1) * N) / 100, `That is ${P(p + 1)}.`], [((p - 1) * N) / 100, `That is only ${P(p - 1)}.`]], `${of(p, N, true)}.`, { m: true });
};
const txB: Gen = (r, l) => {
  const { p, N, v } = mp(r, [15, 18, 20, 22, 25], 12, 96), c = who(r);
  return nu(r, l, form(r, `${c} gets a haircut for ${$(N)} and adds a ${p}% tip. How much does ${c} pay in all?`, `A meal costs ${$(N)}. ${c} leaves a tip of ${p}%. How much is that together?`), N + v, [[v, "That is only the tip."], [N + p, `The tip is ${p}%, not ${$(p)}.`], [N - v, "A tip is added, not taken away."], [N + v / 2, "That is only half of the tip."], [N + (N * (p + 10)) / 100, `That is a tip of ${p + 10}%.`], [N + (N * (p - 5)) / 100, `That is a tip of only ${p - 5}%.`]], `The tip is ${of(p, N, true)}. In all: ${$(N)} + ${$(v)} = ${$(N + v)}.`, { m: true });
};
const txC: Gen = (r, l) => {
  const { p, N, v } = mp(r, rng(30, 140, 5, [50, 100]), 12, 140), [s, q] = pick(r, [["A store buys a radio for", "What is the price in the store?"], ["A bike shop pays", "How much does a customer pay for it?"], ["A furniture store buys a chair for", "For how much is it sold?"]]);
  return nu(r, l, `${s} ${$(N)}${s.endsWith("pays") ? " for a bike rack" : ""}. The mark-up is ${p}%. ${q}`, N + v, [[v, "That is only the mark-up."], [N + p, `The mark-up is ${p}%, not ${$(p)}.`], [Math.abs(N - v), "A mark-up is added, not taken away."], [N + (N * (p + 10)) / 100, `That is a mark-up of ${p + 10}%.`], [N + (N * (p - 10)) / 100, `That is a mark-up of only ${p - 10}%.`]], `The mark-up is ${of(p, N, true)}. The price is ${$(N)} + ${$(v)} = ${$(N + v)}.`, { m: true });
};
const txD: Gen = (r, l) => {
  if (half(r)) {
    const { p, N, v } = mp(r, [2, 3, 4, 5, 6, 7, 8, 12], 12, 190, 50), b = 10 * int(r, 20, 60), c = who(r);
    return nu(r, l, form(r, `${c} sells phones and earns ${$(b)} a week plus ${p}% of the sales. This week the sales are ${$(N)}. How much does ${c} earn?`, `${c} works in a shoe store for ${$(b)} a week and a commission of ${p}% of all sales. How much is that for sales of ${$(N)}?`), b + v, [[v, "That is only the part from the sales."], [b + v * 10, "Divide by 100, not by 10."], [((N + b) * p) / 100, `The ${p}% is taken only from the sales.`], [b + p, `${p}% is not ${$(p)}.`], [b + (N * (p + 1)) / 100, `That is with ${p + 1}% of the sales.`], [b + (N * (p - 1)) / 100, `That is with only ${p - 1}% of the sales.`]], `${of(p, N, true)}, and ${$(b)} + ${$(v)} = ${$(b + v)}.`, { m: true });
  }
  const { p, N, v } = mp(r, rng(12, 38), 20, 95), c = who(r);
  return nu(r, l, form(r, `${c} earns ${$(N)} on Saturday and saves ${p}% of it. How much money can ${c} still spend?`, `${c} has ${$(N)} and gives ${p}% of it to an animal shelter. How much money is left?`), N - v, [[v, `That is the ${p}%, not the rest.`], [N - p, `${p}% is not ${$(p)}.`], [N + v, "The money gets less, not more."], [N - (N * (p + 10)) / 100, `That takes away ${p + 10}%.`], [N - (N * (p - 10)) / 100, `That takes away only ${p - 10}%.`]], `${of(p, N, true)}, and ${$(N)} ${M} ${$(v)} = ${$(N - v)}.`, { m: true });
};
const txE: Gen = (r, l) => {
  const k = int(r, 0, 2), { p, N, v } = mp(r, [rng(4, 9), [15, 18, 20, 22, 25], rng(25, 140, 5, [50, 100])][k], 16, 140), T = N + v, [q, w] = [[`A coat costs ${$(N)} without tax and ${$(T)} with tax. What percent is the tax?`, "tax"], [`A taxi ride costs ${$(N)}. With the tip, ${who(r)} pays ${$(T)}. What percent is the tip?`, "tip"], [`A store buys a desk for ${$(N)} and sells it for ${$(T)}. What percent is the mark-up?`, "mark-up"]][k];
  return nu(r, l, q, p, [[v, `That is the ${w} in dollars, not in percent.`], [100 + p, `That is the whole price; the ${w} is only what is added.`], [(100 * v) / T, `Compare the ${w} with the first price, not with the last one.`], [p + 1, `Check the division: that is 1% too much.`], [p + 5, "Check the division: that is 5% too much."], [p - 1, "Check the division: that is 1% too little."], [p - 5, "Check the division: that is 5% too little."], [p / 2, "That is only half of it."]], `The ${w} is ${$(T)} ${M} ${$(N)} = ${$(v)}. ${$(v)} ${D} ${$(N)} = ${F5(v / N)}, or ${p}%.`, { p: true });
};
const txF: Gen = (r, l) => {
  if (half(r)) {
    const { N, a, b, x, y } = re(() => { const N = int(r, 12, 90), a = pick(r, [5, 6, 7, 8, 9]), b = pick(r, [15, 18, 20, 25]), x = (N * a) / 100, y = (N * b) / 100; return isInt(x * 100) && isInt(y * 100) ? { N, a, b, x, y } : undefined; }), T = N + x + y, c = who(r);
    return nu(r, l, `The food in a restaurant costs ${$(N)}. ${form(r, `${c} pays ${a}% tax and a ${b}% tip, both on the price of the food. How much is the bill in all?`, `There is ${a}% tax, and ${c} adds a ${b}% tip, both on the food only. How much does ${c} pay in all?`)}`, T, [[N + x, "The tip is missing."], [N + y, "The tax is missing."], [x + y, "That is only the tax and the tip."], [N + a + b, "A percent is not a number of dollars."], [(N * (a + b + 110)) / 100, "Check the tens of the percents."], [(N * (a + b + 90)) / 100, "Check the tens of the percents."]], `The tax is ${of(a, N, true)}, and the tip is ${of(b, N, true)}. ${$(N)} + ${$(x)} + ${$(y)} = ${$(T)}.`, { m: true });
  }
  const { N, a, b, m, x, y } = re(() => { const N = 5 * int(r, 4, 48), a = pick(r, rng(20, 80, 10, [50])), b = pick(r, [5, 6, 7, 8, 10]), x = (N * a) / 100, m = N + x, y = (m * b) / 100; return isInt(x * 100) && isInt(y * 100) ? { N, a, b, m, x, y } : undefined; }), T = m + y;
  return nu(r, l, `A store buys a tent for ${$(N)} and marks it up by ${a}%. ${form(r, `Then ${b}% sales tax is added. How much does a customer pay?`, `A customer also pays ${b}% sales tax on the new price. How much is that in all?`)}`, T, [[m, "That is the price without the tax."], [(N * (100 + a + b)) / 100, `The ${b}% tax is taken from the new price, not from ${$(N)}.`], [N + y, "The mark-up is missing."], [x + y, "That is only the mark-up and the tax."], [m - y, "A tax is added, not taken away."], [m + (m * (b + 1)) / 100, `That is with ${b + 1}% tax.`]], `The mark-up is ${of(a, N, true)}, so the price is ${$(N)} + ${$(x)} = ${$(m)}. The tax is ${of(b, m, true)}, and ${$(m)} + ${$(y)} = ${$(T)}.`, { m: true });
};

// ======================= 6.5.6: sale prices =======================
const OFF = rng(15, 70, 5, [25, 50]);
const spA: Gen = (r, l) => {
  const [w, lo, hi] = pick(r, THING), { p, N, v } = mp(r, OFF, lo, hi);
  return nu(r, l, `${w} costs ${$(N)}. ${form(r, `It is on sale for ${p}% off. What is the sale price?`, `In a sale it is ${p}% off. How much does it cost now?`)}`, N - v, [[v, "That is what you save, not what you pay."], [N - p, `The discount is ${p}%, not ${$(p)}.`], [N + v, "A discount makes the price lower."], [N - (N * (p + 10)) / 100, `That is ${p + 10}% off.`], [N - (N * (p - 10)) / 100, `That is only ${p - 10}% off.`]], `You save ${of(p, N, true)}. The sale price is ${$(N)} ${M} ${$(v)} = ${$(N - v)}.`, { m: true });
};
const spB: Gen = (r, l) => {
  const { p, N, v } = re(() => { const p = pick(r, OFF), N = int(r, 14, 90) + pick(r, [0.4, 0.5, 0.6, 0.8, 0.2]), v = (p * N) / 100; return isInt(v * 100) ? { p, N, v } : undefined; }), w = pick(r, ["A sweater", "A watch", "A pair of jeans", "A board game", "A soccer ball"]);
  return nu(r, l, `${w} costs ${$(N)}. ${form(r, `With a coupon, it is ${p}% off. How much money do you save?`, `The store takes ${p}% off. How many dollars is the discount?`)}`, v, [[N - v, "That is the sale price, not what you save."], [p, "That is the percent, not the dollars."], [v * 10, "Divide by 100, not by 10."], [(N * (p + 10)) / 100, `That is ${p + 10}% off.`], [(N * (p - 10)) / 100, `That is only ${p - 10}% off.`], [(N * (p + 5)) / 100, `That is ${p + 5}% off.`]], `${of(p, N, true)}.`, { m: true });
};
const spC: Gen = (r, l) => {
  const { p, N, v } = mp(r, [...OFF, 12, 16, 24, 28, 32, 36], 15, 240), T = N - v, w = pick(r, ["tablet", "coat", "scooter", "printer", "camera"]);
  return nu(r, l, form(r, `The price of a ${w} goes down from ${$(N)} to ${$(T)}. What percent off is that?`, `A ${w} is on sale for ${$(T)}. The regular price is ${$(N)}. What percent is the discount?`), p, [[100 - p, "That is the percent you still pay."], [v, "That is the discount in dollars, not in percent."], [(100 * v) / T, "Compare with the regular price, not with the sale price."], [p + 10, "Check the division: that is 10% too much."], [p - 10, "Check the division: that is 10% too little."], [p + 5, "Check the division: that is 5% too much."], [p - 5, "Check the division: that is 5% too little."]], `The discount is ${$(N)} ${M} ${$(T)} = ${$(v)}. ${$(v)} ${D} ${$(N)} = ${F5(p / 100)}, or ${p}%.`, { p: true });
};
const spD: Gen = (r, l) => {
  const { N, p, q, a, b, c, d } = re(() => { const N = int(r, 24, 160), M_ = int(r, 24, 160), p = pick(r, OFF), q = pick(r, OFF), a = (N * (100 - p)) / 100, b = (M_ * (100 - q)) / 100, d = Math.abs(a - b); return isInt(a * 100) && isInt(b * 100) && N > M_ && p > q && d >= 0.5 && d < 12 ? { N, p, q, a, b, c: M_, d } : undefined; }), w = pick(r, ["same skateboard", "same speaker", "same tennis racket"]), lowS = a < b ? "Store A" : "Store B", hiS = a < b ? "Store B" : "Store A", o = (s: string, x: number) => `${s}, by ${$(x)}`, e = Math.abs(N - c) === d ? d + 5 : N - c;
  return tq(l, `Two stores sell the ${w}. Store A: ${$(N)}, now ${p}% off. Store B: ${$(c)}, now ${q}% off. ${form(r, "Which store is cheaper, and by how much?", "Where do you pay less, and how much less?")}`, o(lowS, d), shuffled(r, [[o(hiS, d), `In ${hiS} you pay ${$(Math.max(a, b))}.`], [o(lowS, e), "Subtract the sale prices, not other numbers."], [o(hiS, e), "Compare the sale prices, not the regular ones."], [o(hiS, d + 1), "Compare the two sale prices again."]] as TCand[]), `In Store A you pay ${of(100 - p, N, true)}. In Store B you pay ${of(100 - q, c, true)}. The difference is ${$(d)}.`);
};
const spE: Gen = (r, l) => {
  const { N, p, q, m, x, y } = re(() => { const N = 5 * int(r, 6, 60), p = pick(r, rng(20, 60, 10, [])), q = pick(r, [5, 10, 15, 20, 25]), x = (N * p) / 100, m = N - x, y = (m * q) / 100; return isInt(x * 100) && isInt(y * 100) && p !== q ? { N, p, q, m, x, y } : undefined; }), w = pick(r, ["pair of boots", "suitcase", "keyboard"]);
  return nu(r, l, `A ${w} costs ${$(N)} and is ${p}% off. ${form(r, `With a coupon, you get another ${q}% off the sale price. How much do you pay?`, `At the checkout, ${q}% is taken off the sale price too. What is the last price?`)}`, m - y, [[(N * (100 - p - q)) / 100, `The two percents cannot be added: the ${q}% is taken from the sale price.`], [m, `That is only the first discount.`], [x + y, "That is what you save, not what you pay."], [m - q, `${q}% is not ${$(q)}.`], [N - y, `The ${p}% off is missing.`], [m + y, "The second discount is subtracted too."]], `The first discount is ${of(p, N, true)}, so the sale price is ${$(N)} ${M} ${$(x)} = ${$(m)}. The second one is ${of(q, m, true)}, and ${$(m)} ${M} ${$(y)} = ${$(m - y)}.`, { m: true });
};
const spF: Gen = (r, l) => {
  const { N, p, q, m, x, y } = re(() => { const N = 5 * int(r, 5, 60), p = pick(r, OFF), q = pick(r, [4, 5, 6, 8, 10]), x = (N * p) / 100, m = N - x, y = (m * q) / 100; return isInt(x * 100) && isInt(y * 100) ? { N, p, q, m, x, y } : undefined; }), w = pick(r, ["A sleeping bag", "A snowboard", "An office chair", "A violin"]);
  return nu(r, l, `${w} costs ${$(N)} and is on sale for ${p}% off. ${form(r, `The ${q}% sales tax is added to the sale price. How much do you pay in all?`, `You also pay ${q}% sales tax on the sale price. What is the total?`)}`, m + y, [[m, "That is the sale price without the tax."], [(N * (100 - p + q)) / 100, `The tax is taken from the sale price, not from ${$(N)}.`], [m - y, "A tax is added, not taken away."], [x + y, "That is the discount and the tax."], [N + y, `The ${p}% off is missing.`], [m + q, `${q}% is not ${$(q)}.`]], `The discount is ${of(p, N, true)}, so the sale price is ${$(N)} ${M} ${$(x)} = ${$(m)}. The tax is ${of(q, m, true)}, and ${$(m)} + ${$(y)} = ${$(m + y)}.`, { m: true });
};

// ======================= 6.6.1: the total from a part and a percent =======================
const tpq = (r: Rnd, a: string, p: string) => form(r, `${p} of a number is ${a}. What is the number?`, `${a} is ${p} of what number?`);
/** the slips of a / p% */
const ts = (a: number, p: number): NC[] => { const W = (100 * a) / p; return [[(a * p) / 100, `That is ${P(p)} of ${F(a)}. You need the whole.`], [W - a, "That is only the rest."], [W + a, "The part is already in the whole."], [a + p, "A percent is not added like a number."], [W * 10, "That is 10 times too much."], [W / 10, "That is 10 times too little."], [a + 100 - p, "The missing percent is not a number."], [W + 10, "Check it: take the percent of your result."], [W - 10, "Check it: take the percent of your result."]].filter(([x]) => (x as number) > 0) as NC[]; };
const ty = (a: number, p: number) => `The whole times ${F5(p / 100)} is ${F(a)}, so ${F(a)} ${D} ${F5(p / 100)} = ${F((100 * a) / p)}.`;
const tpA: Gen = (r, l) => { const { p, N, v } = re(() => { const x = pn(r, ODD5, 2, 24, 20); return x.N !== 100 ? x : undefined; }); return nu(r, l, tpq(r, F(v), P(p)), N, ts(v, p), `${gcd(p, 100)}% is ${v} ${D} ${p / gcd(p, 100)} = ${F((v * gcd(p, 100)) / p)}, and 100% is ${100 / gcd(p, 100)} times as much: ${100 / gcd(p, 100)} ${X} ${F((v * gcd(p, 100)) / p)} = ${N}.`); };
const tpB: Gen = (r, l) => { const { p, N, v } = re(() => { const x = pn(r, ONES.filter((x) => x > 5), 1, 20, 25); return x.N !== 100 ? x : undefined; }); return nu(r, l, tpq(r, F(v), P(p)), N, ts(v, p), ty(v, p)); };
const tpC: Gen = (r, l) => { const { p, N, v } = re(() => { const p = pick(r, FIVES), N = int(r, 6, 90) / (half(r) ? 1 : 2), v = (p * N) / 100; return isInt(v * 100) && !isInt(v) && p !== 50 ? { p, N, v } : undefined; }); return nu(r, l, tpq(r, F(v), P(p)), N, ts(v, p), ty(v, p), { d: true }); };
const tpD: Gen = (r, l) => { const { p, N, v } = re(() => { const x = pn(r, rng(105, 260, 5, [200]), 2, 30, 20); return x.N !== 100 ? x : undefined; }); return nu(r, l, tpq(r, F(v), P(p)), N, [[v - N, "That is only the part past 100%."], [(v * p) / 100, `That is ${p}% of ${F(v)}. You need the number that is 100%.`], [v + p - 100, "A percent is not added like a number."], [Math.abs(v - p + 100), "A percent is not subtracted like a number."], [v + N, `${p}% is more than 100%, so the number is smaller than ${F(v)}.`], [N + 10, "Check it: take the percent of your result."], [N - 10, "Check it: take the percent of your result."]].filter(([x]) => (x as number) > 0) as NC[], ty(v, p)); };
const tpE: Gen = (r, l) => {
  if (half(r)) { const { p, N, v } = pn(r, [2.5, 7.5, 12.5, 37.5, 62.5, 87.5, 0.5, 0.4, 0.8, 1.5], 2, 45, 40); return nu(r, l, tpq(r, F(v), P(p)), N, ts(v, p).filter(([, t]) => !t.includes("missing")), ty(v, p)); }
  const { n, k, e, N, p } = third(r, [3, 6, 6, 9, 12], 46, 110), v = k * e;
  return nu(r, l, tpq(r, F(v), p), N, [[(v * k) / n, `That is ${p} of ${v}. You need the whole.`], [N - v, "That is only the rest."], [N + v, "The part is already in the whole."], [n * v, `${v} is ${k} parts, not only one.`], [N + e, "That is one part too many."], [N - e, "That is one part too few."]].filter(([x]) => x !== N) as NC[], `${p} is the same as ${k}/${n}. ${k > 1 ? `One part is ${v} ${D} ${k} = ${e}, and` : "So"} ${n} ${X} ${e} = ${N}.`);
};
const tpF: Gen = (r, l) => {
  const { p, N, v } = re(() => { const x = pn(r, FIVES, 4, 60, 20); return x.p !== 50 ? x : undefined; }), left = half(r), g = left ? N - v : v, gp = left ? 100 - p : p, a = left ? N : N - v, [s, q] = left ? pick(r, [[`After ${p}% of the tickets are sold, ${g} tickets are left.`, "How many tickets were there at first?"], [`A baker sells ${p}% of the rolls. Then ${g} rolls are left.`, "How many rolls did the baker make?"], [`${p}% of the runners finish a race. The other ${g} runners stop.`, "How many runners started?"]]) : pick(r, [[`${g} students, or ${p}% of a school, are in a club.`, "How many students of the school are not in a club?"], [`${g} trees in a park are oaks. That is ${p}% of all its trees.`, "How many trees are not oaks?"], [`${g} seats, or ${p}% of a theater, are sold.`, "How many seats are not sold?"]]);
  return nu(r, l, `${s} ${q}`, a, [[left ? v : N, left ? `Those are the ${p}% that are gone.` : "That is the number of all of them."], [(100 * g) / (left ? p : 100 - p), left ? `${g} is the rest, ${100 - p}%, not ${p}%.` : `${g} is ${p}%, not ${100 - p}%.`], [g + p, "A percent is not a number of things."], [a + 10, "Check it with the percent."], [a - 10, "Check it with the percent."], [a + 20, "Check it with the percent."], [Math.round((gp * g) / 100), "First find 100%."]], `${left ? `The rest is 100% ${M} ${p}% = ${gp}%. ` : ""}${g} is ${gp}%, so 100% is ${g} ${D} ${F5(gp / 100)} = ${N}.${left ? "" : ` ${N} ${M} ${g} = ${a}.`}`);
};

// ======================= 6.6.2: percent problems with strips =======================
const smA: Gen = (r, l) => {
  const [n, k] = nk(r, [4, 5, 10, 10]), e = int(r, 13, 90), W = n * e, v = k * e, p = (100 * k) / n, q = pick(r, [`${v} of ${W} fans cheer. What percent is that?`, `${v} of ${W} seats are taken. What percent is that?`, `${v} of ${W} photos are new. What percent is that?`]);
  return nu(r, l, q, p, [[100 - p, "That is the white part."], [k * 10, `The strip has ${n} parts, so one part is ${100 / n}%.`], [k, "That is the number of blue parts."], [100 / n, "That is only one part."], [p + 100 / n, "That is one part too many."], [p - 100 / n, "That is one part too few."], [k * 5, `One part is ${100 / n}%, not 5%.`]].filter(([x]) => x !== p) as NC[], `One of the ${n} parts is 100% ${D} ${n} = ${100 / n}%, and ${k === 1 ? "the blue part is 1 part" : `${k} ${X} ${100 / n}% = ${p}%`}.`, { p: true, ex: strip(n, k, { part: v, whole: W }, "?") });
};
const smB: Gen = (r, l) => {
  const [n, k] = nk(r, [3, 4, 5, 10, 10], 1), e = int(r, 12, 70), v = k * e, W = n * e, [s, q] = pick(r, [[`${v} players train today.`, "How many are in the club?"], [`${v} songs are saved.`, "How many songs are there in all?"], [`${v} trees are planted.`, "How many trees is the goal?"], [`${v} cars are parked.`, "How many cars fit in the lot?"]]);
  return nu(r, l, `${s} ${q}`, W, [[W - v, "That is only the white part."], [n * v, `${v} is ${k} parts, not only one.`], [v + e, "That is one part more than blue."], [W + e, "That is one part too many."], [W - e, "That is one part too few."], [W + v, "The blue part is already in the whole strip."]].filter(([x]) => x !== W) as NC[], `${k === 1 ? "The blue part is 1 part." : `${k} blue parts are ${v}, so one part is ${v} ${D} ${k} = ${e}.`} The whole strip is ${n} ${X} ${e} = ${W}.`, { ex: strip(n, k, { part: v, whole: "?" }) });
};
const smC: Gen = (r, l) => {
  const [n, k] = nk(r, [3, 4, 5, 10, 10], 1), e = int(r, 12, 70), w = (n - k) * e, W = n * e, [s, q] = pick(r, [[`Blue is sold. ${w} tickets are left.`, "How many were there?"], [`Blue is read. ${w} pages are left.`, "How long is the book?"], [`Blue is used. ${w} stickers are left.`, "How many were there?"]]);
  return nu(r, l, `${s} ${q}`, W, [[k * e, "That is only the blue part."], [n * w, `${w} is ${n - k} parts, not only one.`], [Math.round((w * n) / k), `${w} belongs to the white parts, not to the blue ones.`], [W + e, "That is one part too many."], [W - e, "That is one part too few."], [W + w, "The white part is already in the whole strip."]].filter(([x]) => x !== W) as NC[], `${n - k === 1 ? `The white part is 1 part, and it is ${w}.` : `The ${n - k} white parts are ${w}, so one part is ${w} ${D} ${n - k} = ${e}.`} The whole strip is ${n} ${X} ${e} = ${W}.`, { ex: strip(n, k) });
};
const smD: Gen = (r, l) => {
  const { a, b } = re(() => { const n = pick(r, [4, 5]), k = int(r, n + 1, 8); return (100 * k) % n === 0 && k !== 2 * n ? { a: n, b: k } : undefined; }), e = int(r, 12, 75), p = (100 * b) / a, back = half(r), v = b * e, W = a * e;
  const rows: Partial<Question> = { pic: { kind: "tdia", rows: [["Last year", a], ["This year", b]], vals: back ? ["?", v] : [W, "?"] } };
  return back ? nu(r, l, form(r, `This year is ${p}% of last year. How much was last year?`, `${v} is ${p}% of last year's number. What was that?`), W, [[v - W, "That is only what came on top."], [e, "That is only one box."], [W + e, "That is one box too many."], [W - e, "That is one box too few."], [v - (p - 100), "A percent is not a number of things."], [(v * a) / 10, `Last year has ${a} boxes.`]], `This year has ${b} boxes, so one box is ${v} ${D} ${b} = ${e}. Last year: ${a} ${X} ${e} = ${W}.`, { ex: rows })
    : nu(r, l, form(r, `This year is ${p}% of last year. How much is this year?`, `Last year was ${W}. This year is ${p}% of that. How much?`), v, [[v - W, "That is only what comes on top."], [e, "That is only one box."], [v + e, "That is one box too many."], [v - e, "That is one box too few."], [W + p - 100, "A percent is not a number of things."], [v + W, "Last year is not added."]], `Last year has ${a} boxes, so one box is ${W} ${D} ${a} = ${e}. This year: ${b} ${X} ${e} = ${v}.`, { ex: rows });
};
const smE: Gen = (r, l) => {
  const { n, k, W, m, j, V } = re(() => { const [n, k] = nk(r, [4, 5, 10], 1), [m, j] = nk(r, [3, 4, 5, 10], 1), e = int(r, 12, 90), v = k * e, V = (v * m) / j; return isInt(V) && n * e >= 80 && V >= 80 && n * e < 700 && m !== n && V !== n * e && V < 1000 ? { n, k, W: n * e, m, j, V } : undefined; }), v = (W * k) / n;
  return nu(r, l, form(r, `Blue is also ${bl(j, m)} of a new strip. How much is the whole new strip?`, `Blue is also ${bl(j, m)} of a new strip. What is its 100%?`), V, [[W, "That is this strip, not the new one."], [v, "That is only the blue part."], [(W * j) / m, `That is ${bl(j, m)} of this strip.`], [V - v, "That is only the rest of the new strip."], [v * m, `${v} is ${j} parts of the new strip, not only one.`], [V + v / j, "That is one part too many."], [V - v / j, "That is one part too few."]].filter(([z]) => z !== V) as NC[], `${k === 1 ? `The blue part is ${W} ${D} ${n} = ${v}.` : `One part is ${W} ${D} ${n} = ${W / n}, so blue is ${k} ${X} ${W / n} = ${v}.`} The new strip: ${j === 1 ? `${m} ${X} ${v} = ${V}` : `${v} ${D} ${j} = ${F(v / j)}, and ${m} ${X} ${F(v / j)} = ${V}`}.`, { ex: strip(n, k, { whole: W }) });
};
const smF: Gen = (r, l) => {
  const { n, k, e, x } = re(() => { const [n, k] = nk(r, [4, 5, 10, 10], 1), e = int(r, 12, 60); return k < n - 1 ? { n, k, e, x: int(r, k + 1, n - 1) } : undefined; }), W = n * e, v = k * e, q = (100 * x) / n, d = (x - k) * e, w = who(r);
  return nu(r, l, form(r, `${w} has ${$(v)} for a trip. How much more makes ${q}%?`, `A team has ${$(v)}. How many dollars are missing to ${q}%?`), d, [[W - v, "That is what is missing to 100%."], [x * e, `That is ${q}% of the price, but a part is there already.`], [q - (100 * k) / n, "That is a number of percents, not of dollars."], [e, "That is only one part."], [d + e, "That is one part too many."], [d - e, "That is one part too few."]].filter(([z]) => z !== d) as NC[], `${k === 1 ? `One part is ${$(e)}.` : `One part is ${$(v)} ${D} ${k} = ${$(e)}.`} ${q}% has ${x} parts, and ${x} ${M} ${k} = ${x - k}. ${x - k === 1 ? `So 1 part is missing.` : `${x - k} ${X} ${$(e)} = ${$(d)}.`}`, { m: true, ex: strip(n, k, { part: v, whole: "?" }) });
};

// ======================= 6.6.3: the original price =======================
const ITEM = ["jacket", "tent", "phone case", "chess set", "bike lock", "desk lamp", "rug", "headset"];
/** the slips of a price before p% off, with the sale price T */
const os = (T: number, p: number): NC[] => { const N = (100 * T) / (100 - p); return [[T + (T * p) / 100, `The ${p}% was taken from the original price, not from ${$(T)}.`], [T + p, `${p}% is not ${$(p)}.`], [T - (T * p) / 100, "The original price is higher than the sale price."], [(100 * T) / p, `${$(T)} is ${100 - p}% of the price, not ${p}%.`], [N - T, "That is only the discount."], [N + 5, "Check it: take the percent off your result."], [N - 5, "Check it: take the percent off your result."], [N + 10, "Check it: take the percent off your result."]]; };
const op = (r: Rnd, lo: number, hi: number, st: number, pl = 0) => re(() => { const p = pick(r, [10, 20, 25, 50, ...OFF].filter((x) => x !== 50)), N = st * int(r, lo, hi), T = (N * (100 - p)) / 100; return isInt(T * 10 ** pl) && (pl === 0 || !isInt(T)) ? { p, N, T, v: N - T } : undefined; });
const oy = (T: number, p: number) => `The sale price is 100% ${M} ${p}% = ${100 - p}% of the original price. ${$(T)} ${D} ${F5((100 - p) / 100)} = ${$((100 * T) / (100 - p))}.`;
const opA: Gen = (r, l) => { const { p, N, T } = op(r, 3, 36, 5), w = pick(r, ITEM); return nu(r, l, form(r, `A ${w} is ${p}% off and costs ${$(T)} now. What was the original price?`, `After a discount of ${p}%, a ${w} costs ${$(T)}. How much did it cost before the sale?`), N, os(T, p), oy(T, p), { m: true }); };
const opB: Gen = (r, l) => {
  const { p, N, T, v } = op(r, 3, 48, 5), w = pick(r, ITEM);
  return nu(r, l, form(r, `A ${w} is ${p}% off, and you save ${$(v)}. What was the original price?`, `A discount of ${p}% on a ${w} is ${$(v)}. How much did the ${w} cost before?`), N, [[T, "That is the sale price."], [(100 * v) / (100 - p), `${$(v)} is ${p}% of the price, not ${100 - p}%.`], [v + p, `${p}% is not ${$(p)}.`], [(v * p) / 100, `That is ${p}% of ${$(v)}.`], [N + v, "The discount is already in the original price."], [N + 5, "Check it: take the percent of your result."], [N - 5, "Check it: take the percent of your result."]], `${$(v)} is ${p}% of the original price. ${$(v)} ${D} ${F5(p / 100)} = ${$(N)}.`, { m: true });
};
const opC: Gen = (r, l) => { const { p, N, T } = op(r, 7, 98, 1, 2), w = pick(r, ITEM), c = who(r); return nu(r, l, form(r, `${c} pays ${$(T)} for a ${w} that is ${p}% off. What was the regular price?`, `A sign says: ${p}% off, now only ${$(T)}. What was the price of the ${w} before?`), N, os(T, p), oy(T, p), { m: true }); };
const opD: Gen = (r, l) => {
  const { p, N, T } = op(r, 3, 36, 5), k = pick(r, [2, 3, 5, 6, 8, 10]), mode = half(r), c = who(r), w = pick(r, ITEM);
  if (mode && T > k + 2) return nu(r, l, `A ${w} is ${p}% off. With a coupon, ${c} gets ${$(k)} more off the sale price and pays ${$(T - k)}. ${form(r, "What was the original price?", "How much was it before the sale?")}`, N, [...os(T, p), [(100 * (T - k)) / (100 - p), `Add the ${$(k)} back first.`], [(100 * (T - 2 * k)) / (100 - p), `Add the ${$(k)} back; do not subtract them.`]], `Before the coupon the price was ${$(T - k)} + ${$(k)} = ${$(T)}. ${oy(T, p)}`, { m: true });
  const n = pick(r, [2, 3, 4]);
  return nu(r, l, `${c} buys ${n} equal shirts at ${p}% off and pays ${$(n * T)} in all. ${form(r, "What was the original price of one shirt?", "How much did one shirt cost before the sale?")}`, N, [...os(T, p), [n * N, `That is the original price of all ${n} shirts.`], [T, "That is the sale price of one shirt."]], `One shirt costs ${$(n * T)} ${D} ${n} = ${$(T)} now. ${oy(T, p)}`, { m: true });
};
const opE: Gen = (r, l) => {
  const { N, p, q, m, T } = re(() => { const N = 5 * int(r, 5, 80), p = pick(r, [10, 20, 25, 30, 40]), q = pick(r, [5, 10, 15, 20, 25]), m = (N * (100 - p)) / 100, T = (m * (100 - q)) / 100; return p !== q && isInt(m) && isInt(T * 100) ? { N, p, q, m, T } : undefined; }), w = pick(r, ITEM);
  return nu(r, l, `A ${w} was ${p}% off. Then the store took another ${q}% off the sale price. ${form(r, `Now it costs ${$(T)}. What was the original price?`, `The price is ${$(T)} now. How much was it at the very beginning?`)}`, N, [[(100 * T) / (100 - p - q), "The two percents cannot be added: the second is a part of the sale price."], [m, "That is the price after the first discount."], [(100 * T) / (100 - p), `Undo the ${q}% too.`], [N + 5, "Check it: take off both percents again."], [N - 5, "Check it: take off both percents again."], [N + 10, "Check it: take off both percents again."], [T + p + q, "A percent is not a number of dollars."]], `Go backward. ${$(T)} is ${100 - q}% of the sale price: ${$(T)} ${D} ${F5((100 - q) / 100)} = ${$(m)}. ${$(m)} is ${100 - p}% of the original price: ${$(m)} ${D} ${F5((100 - p) / 100)} = ${$(N)}.`, { m: true });
};
const opF: Gen = (r, l) => {
  const { p, N, T } = re(() => { const x = op(r, 4, 40, 5); return isInt(x.T * x.p) ? x : undefined; }), w = pick(r, ITEM), c = who(r), g = T + (T * p) / 100, d = N - g;
  return nu(r, l, `A ${w} costs ${$(T)} after ${p}% off. ${c} adds ${p}% of ${$(T)} to find the original price. ${form(r, "How much too low is this result?", `By how much does ${c} miss the right price?`)}`, d, [[N - T, "That is the whole discount."], [(T * p) / 100, `That is what ${c} adds.`], [d * 2, "That is twice as much."], [d / 2, "That is only half as much."], [d + 1, "Check the original price again."], [d + 2, "Check the original price again."], [p, "That is the percent, not the dollars."]], `The original price is ${$(T)} ${D} ${F5((100 - p) / 100)} = ${$(N)}. ${c} gets ${$(T)} + ${$((T * p) / 100)} = ${$(g)}, and ${$(N)} ${M} ${$(g)} = ${$(d)}.`, { m: true });
};

// ======================= quizzes, introductions, chapters =======================
const QZ = {
  ip: Q6(ipA, ipB, ipC, alt(ipD, ipF), ipE, ipG), bm: Q6(bmA, bmB, bmC, bmD, bmE, bmF), fg: Q6(fgA, fgB, fgC, fgD, fgE, fgF),
  cv: Q6(cvA, cvB, cvC, cvD, cvE, cvF), cw: Q6(cwA, cwB, cwC, cwD, cwE, cwF),
  ov: Q6(ovA, ovB, ovC, ovD, ovE, alt(ovF1, ovF2)), es: Q6(esA, esB, esC, esD, esE, esF),
  pn: Q6(pnA, pnB, pnC, pnD, pnE, pnF), wp: Q6(wpA, wpB, wpC, wpD, wpE, alt(wpF1, wpF2)), pw: Q6(pwA, pwB, pwC, pwD, pwE, pwF),
  fd: Q6(fdA, fdB, fdC, fdD, fdE, fdF), tx: Q6(txA, txB, txC, txD, txE, txF), sp: Q6(spA, spB, spC, spD, spE, spF),
  tp: Q6(tpA, tpB, tpC, tpD, tpE, tpF), sm: Q6(smA, smB, smC, smD, smE, smF), op: Q6(opA, opB, opC, opD, opE, opF),
} satisfies Record<string, GkChapter["quiz"]>;
const intros: Record<keyof typeof QZ, IntroPart[]> = {
  ip: I("First find one part", "Percent means out of 100, and the whole is always 100%. A picture may have any number of equal parts. Count all of them and divide 100% by this number: that is one part. Then multiply by the parts you want. Boxes in rows work the same way: all the rows together are the whole. If the number 1, or one square, is the whole, more than that is more than 100%. And if you know which percent a few parts are, find out how many parts make 100%.", "A strip has 500 equal parts, and 1 part is blue. One part is 0.2%, so 0.2% is blue and 99.8% is white."),
  bm: I("One part opens all doors", "Some percents cut a strip into a few equal parts: 10% is one tenth, 20% one fifth, 25% one fourth, 33 1/3% one third, and 50% one half. Look at the strip: how many parts belong to the number you know? It can be the blue parts, the white ones, all of them, or only the parts that one color has more. Divide by this number of parts to get one part. Then multiply for what is asked. For another percent of the same strip, find the whole first.", "Three of four parts are 6,000. One part is 2,000, so the whole strip is 8,000."),
  fg: I("A small square is 1%", "A grid of 100 small squares turns fractions into percents, because each square is 1/100, or 1%. To show a fraction, share the 100 squares into as many equal groups as the denominator says, and take as many groups as the numerator says. If a grid has another number of parts, divide 100% by this number to find one part. Sometimes the last square is only partly painted. Then the percent has a decimal or a fraction, and you must not round it. More than one full grid is more than 100%.", "1/200 of a grid is half of a small square, or 0.5%."),
  cv: I("Three names for one number", "A percent, a fraction and a decimal can name the same number. From percent to decimal, divide by 100: the point moves two places to the left. From decimal to percent, multiply by 100. From percent to fraction, write the number over 100 and simplify. From fraction to percent, divide the numerator by the denominator, or make the denominator 100. If the division never ends, take the fraction of 100 and keep the rest as a fraction. To compare, write all the numbers as percents.", "0.1% = 0.001 = 1/1,000."),
  cw: I("Choose one form", "In stories, parts can be given as fractions, decimals, percents or ratios. Write them all in one form before you compare, add or subtract; percents often work best. All parts together are 100%. A ratio compares two parts, so add its numbers to get the whole. If a percent is taken from a part, and not from all, multiply the two: a part of a part is smaller than both. At the end, look which form the question wants: percent, decimal or fraction.", "1/1,000 of the lamps are broken. That is 0.001 or 0.1% of all lamps."),
  ov: I("More than all, less than one", "100% is 1 whole. So 200% is 2 wholes, and every number greater than 1 is more than 100%. Change the wholes and the part past them separately: the wholes become hundreds of percents. A percent can also be less than 1%. Then it is less than 1/100, and its decimal has two zeros after the point. If something grows by a percent, this comes on top of the first 100%. If it is a percent of the old amount, the old amount is already in it.", "1,000% is 10 wholes, and 0.1% is 1/1,000."),
  es: I("Close and easy", "An estimate is a quick answer that is close to the exact one. Change the percent into an easy one nearby: 10% is 1/10, 20% is 1/5, 25% is 1/4, 50% is 1/2, and 75% is 3/4. Change the number into a near one that is easy to divide. Then take the fraction. If you made both numbers greater, your estimate is too high. If you made both smaller, it is too low. For a tip or a sale, round the price first.", "24% of 7,990 is about 1/4 of 8,000. That is 2,000."),
  pn: I("Percent of means times", "To find a percent of a number, write the percent as a decimal and multiply. You can also go through easy parts: 10% is one tenth, 1% is one hundredth, and 5% is half of 10%. More than 100% of a number is more than the number. Because the order of a product does not matter, you may exchange the percent and the number: that can make it much easier. For a percent of a percent, take one step after the other.", "3% of 9,000 is 270, because 0.03 of 9,000 is 270."),
  wp: I("Part over whole", "The number after the word of is the whole, or 100%. The other number is compared with it. Write the part over the whole, simplify if you can, and change the fraction into a percent. Or divide the part by the whole and multiply by 100. The part can be greater than the whole: then the percent is more than 100%. If the two amounts have different units, such as hours and minutes, change them into the same unit first.", "What percent of 5,000 is 50? 50/5,000 is 1/100, so it is 1%."),
  pw: I("What is 100%?", "Every percent story has three numbers: the whole, the part, and the percent. Ask first what the whole is: it is 100%. If the part is missing, multiply the whole by the percent. If the percent is missing, divide the part by the whole. If the rest is asked, subtract from 100% first, or subtract the part at the end. A second percent often belongs to a smaller group: then this group is its 100%. Read the question again at the end.", "Of 9,000 fish, 2% are gold: 180 fish. The other 98% are not."),
  fd: I("A little more than whole percents", "A percent can have a decimal or a fraction. For a decimal, divide by 100 as always and multiply. For a fraction, it helps to know its simple form: 12 1/2% is 1/8, 16 2/3% is 1/6, and 33 1/3% is 1/3. Then divide by the denominator and multiply by the numerator. A percent less than 1% is less than one hundredth of the number: find 1% first, and take the part of it. Never round the percent, because the result would change.", "1/10% of 50,000: 1% is 500, so 1/10% is 50."),
  tx: I("Add it or take it away?", "Many prices change by a percent. A sales tax and a tip are added to the price. A store buys a thing and sells it for more: this is the mark-up. Someone who sells things can get a percent of the sales: the commission. Find the percent of the first amount, then add it, or subtract it if the money gets less. To find the percent, divide what was added by the first amount. If one percent follows another, use the new price for the second one, unless both belong to the same amount.", "1% tax on $700 is $7, so you pay $707."),
  sp: I("What you save and what you pay", "A discount is a percent of the regular price. Find it, and subtract it: that is the sale price. There is a shorter way: if a thing is 30% off, you still pay 70% of the price. To find the percent off, divide what you save by the regular price. A second discount is taken from the sale price, not from the regular one, so you cannot add the two percents. A sales tax comes last, on the sale price.", "A piano for $9,000 is 1% off. You save $90 and pay $8,910."),
  tp: I("Back to 100%", "Here you know a part and its percent, and you look for the whole. The whole times the percent is the part, so divide the part by the percent, written as a decimal. Or go through an easy step: find 10%, 5% or 1% first, and then 100%. If the percent is less than 100%, the whole is greater than the part. If it is more than 100%, the whole is smaller. In a story, check first which percent belongs to the number you know: it can be the rest.", "2% of a number is 180. So 1% is 90, and the number is 9,000."),
  sm: I("Draw the strip", "A strip shows a percent problem at one look. Percents stand above, amounts below. 100% is at the end, with the whole amount. First count the equal parts. Then ask which parts the number of the story stands for: the blue ones, the white ones, or all. Divide to find one part, and multiply for what you need. If this year is more than last year, use two rows of boxes: last year is 100%, and the longer row is more than 100%.", "The strip has 5 parts, and 1 part is 3,000. The whole is 15,000."),
  op: I("Before the sale", "You know the sale price and look for the original price. The original price is 100%. If a thing is 30% off, the sale price is only 70% of it. So divide the sale price by 0.7. Do not add 30% of the sale price: the discount was taken from a greater number. If you know how much was saved, this is the percent of the discount itself. With two discounts, go backward: undo the last one first. You can always check: take the percent off your result.", "A car is 1% off and costs $9,900. That is 99% of the price, so it was $10,000."),
};
const { CH } = makers(QZ, intros);
export const CHAPTERS: GkChapter[] = [
  CH("6.1.1", "ip"), CH("6.1.2", "bm"), CH("6.1.3", "fg"), CH("6.2.1", "cv"), CH("6.2.2", "cw"), CH("6.3.1", "ov"), CH("6.4.1", "es"),
  CH("6.5.1", "pn"), CH("6.5.2", "wp"), CH("6.5.3", "pw"), CH("6.5.4", "fd"), CH("6.5.5", "tx"), CH("6.5.6", "sp"),
  CH("6.6.1", "tp"), CH("6.6.2", "sm"), CH("6.6.3", "op"),
];
