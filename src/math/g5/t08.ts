// Math mode M9, Grade 5 Topic 8
// ==== Topic 8: Apply Understanding of Multiplication to Multiply Fractions (Common Core 5.NF.B.4a-b, 5.NF.B.5a-b, 5.NF.B.6).
// Grade 4 Topic 10 multiplies a whole number by a fraction on number lines and strips, and Grade 4 Topic 17 starts a/b × q.
// Topic 8 goes on: multiples in simplest form past 1 with missing terms, k × a/n = j × ___, fractions of arrays and of a
// whole line, two and three fractions (overlap models, common factors first, what a child did), missing numbers in every
// place, areas with fraction sides, mixed numbers (estimates, the four parts of an area model, hops, rows of squares),
// multiplying as scaling with reasons, and stories with one, two and three steps. Answers are in simplest form unless the
// question asks for a fraction greater than 1. 8.3.3, 8.5.2, 8.6.2, 8.9.1 and 8.9.2 have units: Metric (kilometers, meters,
// kilograms, liters) and US (miles, yards, pounds, quarts, cups), each with its own numbers. Introductions write the
// operations in words and use elevenths, thirteenths and seventeenths. A number is [numerator, denominator]; [k, 1] is k.
import { type GkChapter, int, pick, type Rnd, shuffled } from "../gk";
import type { IntroPart, Level, Question } from "../course";
import type { CountPic } from "../../render/art-count";
import type { FBar, FGrid, FLine } from "../../render/art-frac";
import { by, C, type Cand, cm, form, type Gen, I, noBan, nq, Q6, re, type TCand, tq, vq, who, X } from "./shared";

let US = false;
export type R = [number, number];
export type RC = [R, string];
export const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a);
const lcm = (a: number, b: number) => (a / gcd(a, b)) * b;
export const red = ([t, n]: R): R => { const g = gcd(Math.abs(t), n) || 1; return [t / g, n / g]; };
export const v = (r: R) => r[0] / r[1];
const fr = (t: number, n: number) => `${cm(t)}/${cm(n)}`;
/** as it is: 3/4, 5/4, 6 */
const raw = ([t, n]: R) => (n === 1 ? cm(t) : fr(t, n));
/** in simplest form: 6/4 → "1 1/2" */
export const S = (r: R) => { const [t, n] = red(r), w = Math.floor(t / n), p = t % n; return p ? (w ? `${cm(w)} ${fr(p, n)}` : fr(p, n)) : cm(w); };
export const K = (k: number): R => [k, 1];
const mk = (w: number, [t, n]: R): R => [w * n + t, n];
export const mul = (...rs: R[]): R => rs.reduce((x, y): R => [x[0] * y[0], x[1] * y[1]], [1, 1]);
export const add = (a: R, b: R): R => [a[0] * b[1] + b[0] * a[1], a[1] * b[1]];
export const sub = (a: R, b: R): R => [a[0] * b[1] - b[0] * a[1], a[1] * b[1]];
const same = (a: R, b: R) => a[0] * b[1] === b[0] * a[1];
const isK = (r: R) => r[1] === 1, isM = (r: R) => r[1] > 1 && r[0] > r[1], whole = (r: R) => r[0] % r[1] === 0;
const wp = (r: R) => Math.floor(r[0] / r[1]), fp = (r: R): R => [r[0] % r[1], r[1]];
const ex = (rs: R[], f: (r: R) => string = S) => rs.map(f).join(` ${X} `);
const chain = (st: string[]) => `${st.filter((x, i) => x !== st[i - 1]).join(" = ")}.`;
/** the work: 1 1/2 × 2 2/3 = 3/2 × 8/3 = 24/6 = 4. */
const how = (l: R[], f: (r: R) => string = S) => { const rs = l.map(red); return chain([ex(rs, f), ex(rs, raw), raw(mul(...rs)), S(mul(...rs))]); };
export const SF = (rnd: Rnd) => form(rnd, " Write the answer in simplest form.", " Give the answer in simplest form.");

/** the slips of a product, the usual ones first */
function slips(rnd: Rnd, rs: R[]): RC[] {
  const out: RC[] = [], p = mul(...rs), put = (r: R, t: string) => { if (r[0] > 0 && r[1] > 0) out.push([r, t]); };
  if (rs.length > 2) {
    rs.forEach((r, i) => put(mul(...rs.filter((_, j) => j !== i)), `${S(r)} was left out.`));
    const nk = rs.filter((r) => !isK(r)); if (nk.length > 1) put([p[0], nk.reduce((x, r) => x + r[1], 0)], "That adds the denominators.");
    return shuffled(rnd, out);
  }
  const [x, y] = rs;
  if (isK(x) || isK(y)) {
    const k = isK(x) ? x[0] : y[0], r = isK(x) ? y : x, [t, n] = r, w = wp(r), q = fp(r);
    if (isK(r)) { put(K(k + t), "That adds."); return out; }
    if (w) {
      put(add(K(k * w), q), `The fraction was not multiplied by ${k}.`);
      put(add(K(w), mul(K(k), q)), `The whole number ${w} was not multiplied by ${k}.`);
      put(K(k * w), "That leaves out the fraction.");
    } else {
      put([t, n * k], `That multiplies the denominator by ${k}.`);
      if (t > 1) put([k, n], `That is only 1/${n} of ${k}.`);
      if (t < n - 1 || t > 1) put([k * (n - t), n], `That is ${S([n - t, n])} of ${k}, the other part.`);
      put([k * n, t], "That turns the fraction around.");
      if (whole(p) && t > 1) put(K(k * t), `That multiplies by ${t} but does not divide by ${n}.`);
    }
    put(add(K(k), r), "That adds instead of multiplying.");
  } else if (isM(x) && isM(y)) {
    const [a, b, f, g] = [wp(x), wp(y), fp(x), fp(y)];
    put(add(K(a * b), mul(f, g)), "That multiplies only the wholes together and the fractions together.");
    put(K(a * b), "That leaves out the fractions.");
    put(sub(p, mul(f, K(b))), `One part is missing: ${S(f)} ${X} ${b}.`); put(sub(p, mul(K(a), g)), `One part is missing: ${a} ${X} ${S(g)}.`);
    put(add(x, y), "That adds instead of multiplying.");
  } else if (isM(x) || isM(y)) {
    const m = isM(x) ? x : y, f = isM(x) ? y : x;
    put(mul(f, K(wp(m))), `That multiplies only the whole number ${wp(m)}.`);
    put(add(K(wp(m)), mul(f, fp(m))), `The whole number ${wp(m)} was not multiplied.`);
    put(mul(f, fp(m)), `That multiplies only the fraction ${S(fp(m))}.`); put(add(x, y), "That adds instead of multiplying.");
    put(mul(m, [f[1], f[0]]), `That turns ${raw(f)} around.`);
  } else {
    put([x[0] + y[0], x[1] + y[1]], "That adds the numerators and the denominators."); put(add(x, y), "That adds instead of multiplying.");
    put([x[0] * y[0], x[1] + y[1]], "That adds the denominators."); put([x[0] + y[0], x[1] * y[1]], "That adds the numerators.");
    put([x[0] * y[0], lcm(x[1], y[1])], "The denominators were not multiplied."); put(mul(x, [y[1], y[0]]), "That turns the second fraction around.");
  }
  return shuffled(rnd, out);
}
/** an answer that is a number: a whole number (the mistakes whole too) or a fraction in simplest form */
export function ans(level: Level, q: string, a: R, cands: RC[], why: string, extra: Partial<Question> = {}): Question {
  const cs = cands.filter(([r]) => r[0] > 0 && r[1] > 0 && !same(r, a) && red(r)[1] < 1000);
  if (whole(a)) return nq(level, q, a[0] / a[1], cs.filter(([r]) => whole(r)).map(([r, t]): Cand => [r[0] / r[1], t]), why, 1, extra);
  const d = red(a)[1], near = [1, -1, 2, -2, 3].map((k): TCand => [red(a)[0] + k > 0 ? S([red(a)[0] + k, d]) : "0", `That is ${S([Math.abs(k), d])} too ${k > 0 ? "much" : "little"}.`]);
  return vq(level, q, S(a), [...cs.map(([r, t]): TCand => [S(r), t]), ...near], why, extra);
}
type Opt = { pre?: string; first?: RC[]; f?: (r: R) => string; extra?: Partial<Question> };
/** a question answered by one product */
const calc = (rnd: Rnd, level: Level, q: string, rs: R[], o: Opt = {}) => ans(level, q, mul(...rs), [...(o.first ?? []), ...slips(rnd, rs)], (o.pre ?? "") + how(rs, o.f), o.extra);
/** a whole-number answer with its own mistakes */
export const num = (level: Level, q: string, n: number, cands: Cand[], why: string, extra: Partial<Question> = {}) => nq(level, q, n, cands, why, 1, extra);
/** which multiplication? the mistakes whose value is right (`ok`) are left out */
const xq = (level: Level, q: string, A: R[], cands: [R[], string][], ok: (r: R) => boolean, why: string, extra: Partial<Question> = {}, f: (r: R) => string = S) =>
  tq(level, q, ex(A, f), cands.filter(([rs]) => rs.every((r) => r[0] > 0 && r[1] > 0 && (f === raw || r[1] === 1 || r[0] % r[1])) && !ok(mul(...rs))).map(([rs, t]): TCand => [ex(rs, f), t]), why, extra);
/** a missing fraction: near mistakes keep the denominator */
const miss = (level: Level, q: string, a: R, cands: RC[], why: string, extra: Partial<Question> = {}) => ans(level, q, a, cands, why, extra);

export { calc, chain, how, raw, slips };
// ---- numbers ----
export const top = (rnd: Rnd, n: number, lo = 1) => re(() => { const t = int(rnd, lo, n - 1); return gcd(t, n) === 1 ? t : undefined; });
const N = [3, 4, 5, 6, 7, 8, 9, 10, 12];
/** a fraction less than 1 in simplest form, its numerator from `lo` */
export const F = (rnd: Rnd, dens = N, lo = 1): R => { const n = pick(rnd, dens.filter((n) => n > lo)); return [top(rnd, n, lo), n]; };
/** a mixed number */
export const M = (rnd: Rnd, lo: number, hi: number, dens = N): R => mk(int(rnd, lo, hi), F(rnd, dens));
/** several numbers that fit a test */
const fit = <T extends R[]>(f: () => T, ok: (...r: T) => boolean): T => re(() => { const x = f(); return ok(...x) ? x : undefined; });
const den = (r: R) => red(r)[1];
export const small = (lim: number) => (r: R) => !whole(r) && den(r) <= lim;
export const two = (rnd: Rnd): [string, string] => { const a = who(rnd); return [a, re(() => { const b = who(rnd); return b === a ? undefined : b; })]; };
const u = (m: string, us: string) => (US ? us : m);
const nd = (k: number) => `${k}${k % 100 > 10 && k % 100 < 14 ? "th" : (["th", "st", "nd", "rd"][k % 10] ?? "th")}`;
const FR: Record<number, string> = { 2: "halves", 3: "thirds", 4: "fourths", 5: "fifths", 6: "sixths", 7: "sevenths", 8: "eighths", 9: "ninths", 10: "tenths", 12: "twelfths" };

// ---- pictures ----
export const line = (n: number, to: number, o: Partial<FLine> = {}): { pic: CountPic } => ({ pic: { kind: "fline", n, to, ...o } });
/** t parts of 1/n on whole strips */
const strips = (t: number, n: number): { pic: CountPic } => ({ pic: { kind: "fbar", bars: Array.from({ length: Math.ceil(t / n) }, (_, i): FBar => ({ n, k: Math.min(n, t - i * n) })) } });
const rows = (k: number, a: number, n: number): { pic: CountPic } => ({ pic: { kind: "fbar", bars: Array.from({ length: k }, (): FBar => ({ n, k: a })) } });
/** k groups of a parts on one strip, each group in its own color */
const groups = (k: number, a: number, n: number): CountPic => ({ kind: "fbar", bars: [{ n, k: a, ...(k > 1 ? { k2: a } : {}), ...(k > 2 ? { k3: a } : {}) }] });
export const grid = (x: R, y: R, o: Partial<FGrid> = {}): { pic: CountPic } => ({ pic: { kind: "fgrid", a: x[0], n: x[1], b: y[0], m: y[1], ...o } });
const arr = (r: number, c: number, on: number): { pic: CountPic } => ({ pic: { kind: "farr", rows: r, cols: c, on } });

// ======================= 8.1.1 unit fractions by whole numbers, models =======================
/** k hops of 1/n past 1, not a whole number, on at most 24 parts */
const hopU = (rnd: Rnd): [number, number, number] => re(() => { const n = pick(rnd, [3, 4, 5, 6, 8]), k = int(rnd, n + 1, 14), to = Math.floor(k / n) + 1; return k % n && n * to <= 20 ? [k, n, to] : undefined; });
const umLine: Gen = (rnd, level) => { const [k, n, to] = hopU(rnd); return calc(rnd, level, form(rnd, `Each hop on the number line is 1/${n} long, and there are ${k} hops from 0. Where does the last hop end?`, `The number line shows ${k} hops of 1/${n} that start at 0. What number do they reach?`) + SF(rnd), [K(k), [1, n]], { extra: line(n, to, { from: 0, hops: k }) }); };
const umEq: Gen = (rnd, level) => {
  const [k, n, to] = hopU(rnd), hops = `There are ${k} hops, not `;
  return xq(level, form(rnd, "All the hops have the same length. Which multiplication do the hops show?", "Look at the hops: how many are there, and how long is each one? Which multiplication do they show?"), [K(k), [1, n]],
    shuffled(rnd, [[[K(k + 1), [1, n]], `${hops}${k + 1}.`], [[K(k - 1), [1, n]], `${hops}${k - 1}.`], [[K(k), [1, n + 1]], `Each whole is cut into ${n} parts, not ${n + 1}.`], [[K(n), [1, k]], `The number of hops and the parts of a whole are turned around.`]]), (r) => same(r, [k, n]), `There are ${k} hops, and each one is 1/${n} long.`, line(n, to, { from: 0, hops: k }));
};
const umMore: Gen = (rnd, level) => {
  const [n, k, to] = re(() => { const n = pick(rnd, [3, 4, 5, 6, 8]), to = int(rnd, 2, 5), k = int(rnd, 2, n * to - 2); return n * to <= 20 ? [n, k, to] : undefined; }), t = n * to;
  return num(level, form(rnd, `The number line shows ${k} hops of 1/${n}. How many more hops of 1/${n} are needed to reach ${to}?`, `${k} hops of 1/${n} start at 0. How many more of these hops go on to ${to}?`), t - k, [[t, "That counts all the hops from 0."], [k, "That is the number of hops already there."], [Math.abs(n - k), `That goes to 1, or counts from 1, not to ${to}.`], [t - k + n, "That goes one whole too far."]], `${to} is ${t} ${X} 1/${n}, and ${t} − ${k} = ${t - k}.`, line(n, to, { from: 0, hops: k }));
};
const umStrip: Gen = (rnd, level) => {
  const [t, n] = re(() => { const n = pick(rnd, [5, 6, 8, 9, 10, 12]), t = int(rnd, n + 1, 3 * n - 1); return t % n ? [t, n] : undefined; });
  return calc(rnd, level, form(rnd, `Each strip is 1 whole, cut into parts of 1/${n}. What number do the blue parts make?`, `Each strip is 1 whole, and each part is 1/${n}. How much is blue in all?`) + SF(rnd), [K(t), [1, n]], { pre: `There are ${t} blue parts. `, first: [[[t, n * Math.ceil(t / n)], "That takes all the strips together as 1 whole."]], extra: strips(t, n) });
};
const umDot: Gen = (rnd, level) => {
  const [n, c, k, to] = re(() => { const n = pick(rnd, [2, 3, 4, 5, 6]), c = pick(rnd, [2, 3]), k = int(rnd, 3, 13), to = Math.floor(k / n) + 1; return k % n && n * c * to <= 24 ? [n, c, k, to] : undefined; });
  return num(level, form(rnd, `The red dot is at ___ ${X} 1/${n}. What number goes in the blank?`, `How many times 1/${n} is the number at the red dot?`), k, [[k * c, `That counts the small parts. Each of them is 1/${n * c}, not 1/${n}.`], [k + n, "That is one whole too much."], [k - n, "That is one whole too little."]], `Each small part is 1/${n * c}, so ${c} of them make 1/${n}. The dot is at ${k} ${X} 1/${n} = ${S([k, n])}.`, line(n * c, to, { dot: k * c }));
};
const umTog: Gen = (rnd, level) => {
  const [n, a, b] = re(() => { const n = pick(rnd, [4, 5, 6, 8]), a = int(rnd, 2, n), b = int(rnd, 2, n); return (a + b) % n && a + b > n ? [n, a, b] : undefined; }), [A, B] = two(rnd), what = pick(rnd, ["the drums", "the violin", "chess"]);
  return calc(rnd, level, `Each part of the strips is 1/${n} hour. ${A} practices ${what} for the blue parts and ${B} for the orange parts. How many hours do they practice together?` + SF(rnd), [K(a + b), [1, n]],
    { pre: `${a} blue parts and ${b} orange parts are ${a + b} parts. `, first: [[[a + b, 2 * n], "Each strip is 1 hour, not both strips together."], [[a, n], `That is only ${A}'s time.`], [[b, n], `That is only ${B}'s time.`]], extra: { pic: { kind: "fbar", bars: [{ n, k: a }, { n, k: 0, k2: b }] } } });
};

// ======================= 8.1.2 choose the model =======================
const cmPick: Gen = (rnd, level) => {
  const [k, a, n, ws] = re((): [number, number, number, [number, number, string][]] | undefined => {
    const n = int(rnd, 7, 12), k = int(rnd, 2, 3), a = int(rnd, 2, 4), o = k === 2 ? 3 : 2;
    const ws = ([[k, a + 1, `Each group has ${a + 1} parts, not ${a}.`], [k, a - 1, `Each group has ${a - 1} part${a > 2 ? "s" : ""}, not ${a}.`], [o, a, `That strip has ${o} groups, not ${k}.`], ...(a < 4 && a !== k ? [[a, k, `That is ${a} groups of ${k} parts: the same product, but other groups.`]] : [])] as [number, number, string][]).filter(([x, y]) => x * y <= n && y > 0);
    return k * a <= n && ws.length >= 3 ? [k, a, n, shuffled(rnd, ws)] : undefined;
  });
  const nm = (x: number, y: number) => `${x} groups of ${fr(y, n)}`;
  return tq(level, form(rnd, `Each color is one group. Which strip shows ${k} ${X} ${fr(a, n)}?`, `Which strip is a model of ${k} ${X} ${fr(a, n)}? Each color is one group.`), nm(k, a), ws.map(([x, y, t]): TCand => [nm(x, y), t]), `${k} groups with ${a} parts of 1/${n} in each.`, { optionPics: Object.fromEntries([[nm(k, a), groups(k, a, n)], ...ws.slice(0, 3).map(([x, y]) => [nm(x, y), groups(x, y, n)])]) });
};
const cmRead: Gen = (rnd, level) => {
  const [k, a, n] = re(() => { const n = int(rnd, 7, 14), k = int(rnd, 2, 3), a = int(rnd, 2, 5); return k * a <= n && k !== a && n !== 11 && n !== 13 ? [k, a, n] : undefined; });
  return xq(level, form(rnd, "Each color on the strip is one group. Which multiplication does the strip show?", "The strip is 1 whole, and each color is one group. Which multiplication is it?"), [K(k), [a, n]],
    shuffled(rnd, [[[K(k), [a + 1, n]], `Each group has ${a} parts, not ${a + 1}.`], [[K(k + 1), [a, n]], `There are ${k} colors, not ${k + 1}.`], [[K(k), [a, n + 1]], `The strip has ${n} parts, not ${n + 1}.`], [[K(a), [k, n]], `That is ${a} groups of ${k} parts: the same product, but other groups.`]]), () => false, `There are ${k} colors with ${a} of the ${n} parts each.`, { pic: groups(k, a, n) }, raw);
};
/** k hops of a/n with a ≥ 2, past 1, at most `T` parts */
const hopA = (rnd: Rnd, ok: (t: number, n: number, k: number, a: number) => boolean = () => true, T = 20): [number, number, number, number] => re(() => { const n = pick(rnd, [3, 4, 5, 6, 8, 10]), a = top(rnd, n, 2), k = int(rnd, 2, 7), t = k * a, to = Math.floor(t / n) + 1; return t > n && t % n && n * to <= T && ok(t, n, k, a) ? [k, a, n, to] : undefined; });
const cmHops: Gen = (rnd, level) => {
  const [k, a, n, to] = hopA(rnd);
  return xq(level, form(rnd, "Which multiplication is this model? Count the hops and the parts in each hop.", "The hops start at 0. Which multiplication does this model show?"), [K(k), [a, n]],
    shuffled(rnd, [[[K(k + 1), [a, n]], `There are ${k} hops, not ${k + 1}.`], [[K(k), [a + 1, n]], `Each hop goes over ${a} parts, not ${a + 1}.`], [[K(k), [1, n]], `Each hop goes over ${a} parts, not 1.`], [[K(k), [a, n + 1]], `Each whole is cut into ${n} parts, not ${n + 1}.`]]), () => false, `${k} hops, and each one goes over ${a} parts of 1/${n}.`, line(n, to, { from: 0, hops: k, step: a }), raw);
};
const cmTell: Gen = (rnd, level) => {
  const [k, a, n] = re(() => { const n = pick(rnd, [5, 7, 8, 9, 10, 12]), a = top(rnd, n, 2), k = int(rnd, 3, 9); return k !== a && a !== n - 1 ? [k, a, n] : undefined; }), h = (x: number, y: number, z: number) => `${x} hops of ${fr(y, z)}`;
  return tq(level, form(rnd, `${who(rnd)} draws ${k} ${X} ${fr(a, n)} on a number line, starting at 0. Which hops are right?`, `Which hops from 0 are a model of ${k} ${X} ${fr(a, n)}?`), h(k, a, n), shuffled(rnd, [[h(k, 1, n), `Each hop must be ${a} parts long, not 1.`], [h(a, 1, n), `That leaves out the ${k} groups.`], [h(n, a, k), `The ${n} tells the parts of a whole, not the number of hops.`], [h(k, n, a), "That turns the fraction around."]]), `${k} times ${fr(a, n)} is ${k} hops, and each one is ${fr(a, n)} long.`);
};
const WR = ["One group is missing", "There is one group too many", "Each group has 1 part too few", "Each group has 1 part too many"];
const cmWrong: Gen = (rnd, level) => {
  const i = int(rnd, 0, 3), n = pick(rnd, [5, 6, 8, 9, 10]), a = int(rnd, 2, n - 2), k = i === 0 ? int(rnd, 3, 4) : i === 1 ? 2 : int(rnd, 2, 3), k2 = k + [-1, 1, 0, 0][i], a2 = a + [0, 0, -1, 1][i];
  const why = `${k} ${X} ${fr(a, n)} needs ${k} strips with ${a} blue parts in each. The model has ${k2} strips with ${a2} blue ${a2 === 1 ? "part" : "parts"} in each.`;
  return tq(level, form(rnd, `${who(rnd)} draws a model of ${k} ${X} ${fr(a, n)}, one strip for each group. What is wrong with the model?`, `This model of ${k} ${X} ${fr(a, n)} has a mistake. Each strip is one group. What is wrong?`), WR[i], shuffled(rnd, WR.filter((_, j) => j !== i)).map((o): TCand => [o, "Compare the model with the multiplication."]), why, rows(k2, a2, n));
};
const cmOne: Gen = (rnd, level) => {
  const [k, a, n] = re(() => { const n = pick(rnd, [5, 6, 7, 8, 9, 10]), a = int(rnd, 2, n - 1), k = int(rnd, 2, 8), t = k * a; return t > n && t < 3 * n && t % n && k !== a ? [k, a, n] : undefined; }), t = k * a;
  return xq(level, form(rnd, "Each strip is 1 whole. All the blue parts together are a product. Which multiplication has this product?", "Each strip is 1 whole. Which multiplication gives the number that is blue?"), [K(k), [a, n]],
    shuffled(rnd, [[[K(k + 1), [a, n]], `That makes ${t + a} parts.`], [[K(k), [a + 1, n]], `That makes ${t + k} parts.`], [[K(k - 1), [a, n]], `That makes ${t - a} parts.`], [[K(k), [a, n + 1]], `The parts are ${FR[n]}: a whole has ${n} of them.`]]), (r) => same(r, [t, n]), `There are ${t} blue parts of 1/${n}, and ${k} ${X} ${a} = ${t}.`, strips(t, n), raw);
};

// ======================= 8.1.3 complete the equation =======================
const qmLine: Gen = (rnd, level) => { const [k, a, n, to] = hopA(rnd); return calc(rnd, level, form(rnd, `Use the hops to complete the equation: ${k} ${X} ${fr(a, n)} = ___.`, `The hops are a model of ${k} ${X} ${fr(a, n)} = ___. Complete the equation.`) + SF(rnd), [K(k), [a, n]], { extra: line(n, to, { from: 0, hops: k, step: a }) }); };
const qmK: Gen = (rnd, level) => {
  const [k, a, n, to] = hopA(rnd, (_t, _n, k) => k > 2, 24), t = k * a;
  return num(level, form(rnd, `Complete the equation for the red dot: ___ ${X} ${fr(a, n)} = ${S([t, n])}. What number goes in the blank?`, `The red dot is at ${S([t, n])}. ___ ${X} ${fr(a, n)} = ${S([t, n])}. What number goes in the blank?`), k, [[t, `That is the number of parts of 1/${n}, not of ${fr(a, n)}.`], [t - a, "That takes one group away from the number of parts."], [a, `That is the number of parts in one group.`], [n, "That is the number of parts in one whole."]], `The dot is ${t} parts from 0, and each group is ${a} parts: ${k} groups. ${k} ${X} ${fr(a, n)} = ${chain([fr(t, n), S([t, n])])}`, line(n, to, { dot: t }));
};
const barA = (rnd: Rnd, ok: (k: number, a: number, n: number) => boolean): [number, number, number] => re(() => { const n = pick(rnd, [4, 5, 6, 8, 9, 10, 12]), a = top(rnd, n, 2), k = int(rnd, 2, 4); return (k * a) % n && ok(k, a, n) ? [k, a, n] : undefined; });
const qmFrac: Gen = (rnd, level) => {
  const [k, a, n] = barA(rnd, () => true), t = k * a;
  return miss(level, form(rnd, `Each strip is 1 whole and shows the same fraction in blue: ${k} ${X} ___ = ${S([t, n])}. Which fraction is missing?`, `Look at one strip after the other. ${k} ${X} ___ = ${S([t, n])}. Which fraction goes in the blank?`), [a, n], shuffled(rnd, [[[t, n], "That is the product, all the strips together."], [[a, k * n], "Each strip is 1 whole, not all of them together."], [[n - a, n], "That is the white part of a strip."], [[1, n], "That is one part, not the whole blue part of a strip."]]), `Each strip has ${a} of ${n} parts in blue: ${k} ${X} ${fr(a, n)} = ${chain([fr(t, n), S([t, n])])}`, rows(k, a, n));
};
const qmWhite: Gen = (rnd, level) => {
  const [k, a, n] = barA(rnd, (_, a, n) => 2 * a !== n && a <= n - 2 && gcd(a, n) === 1), w = n - a, t = k * w;
  if (t % n === 0) return qmWhite(rnd, level);
  return miss(level, form(rnd, `Each strip is 1 whole. The white parts show ${k} ${X} ___ = ${S([t, n])}. Which fraction is missing?`, `Look only at the white parts: ${k} ${X} ___ = ${S([t, n])}. Which fraction goes in the blank?`), [w, n], shuffled(rnd, [[[a, n], "That is the blue part of a strip."], [[t, n], "That is the product, all the white parts together."], [[w, a], "That compares the white parts with the blue ones, not with the whole strip."], [[w, k * n], "Each strip is 1 whole, not all of them together."]]), `Each strip has ${w} of ${n} parts in white: ${k} ${X} ${fr(w, n)} = ${chain([fr(t, n), S([t, n])])}`, rows(k, a, n));
};
const qmUnit: Gen = (rnd, level) => {
  const [k, a, n] = barA(rnd, () => true), t = k * a;
  return num(level, form(rnd, `Use the strips to complete the equation: ${k} ${X} ${fr(a, n)} = ___ ${X} 1/${n}.`, `Write the product with a unit fraction: ${k} ${X} ${fr(a, n)} = ___ ${X} 1/${n}. What number goes in the blank?`), t, [[k + a, `That adds ${k} and ${a}.`], [a, "That is the number of blue parts on one strip."], [k * n, "That counts the white parts too."], [k * (n - a), "That counts the white parts."], [t + a, "That is one strip too many."], [t - a, "That is one strip too few."]], `${k} strips with ${a} blue parts are ${k} ${X} ${a} = ${t} parts of 1/${n}.`, rows(k, a, n));
};
const qmSwap: Gen = (rnd, level) => {
  const [k, a, n, j, to] = re(() => { const [k, a, n, to] = hopA(rnd, () => true, 24), t = k * a, js = [2, 3, 4, 5, 6, 7, 8, 9, 10, 12].filter((j) => j !== k && t % j === 0 && t / j < n && t / j > 0); return js.length ? [k, a, n, pick(rnd, js), to] : undefined; }), t = k * a, b = t / j;
  return miss(level, form(rnd, `The hops show ${k} ${X} ${fr(a, n)}. With other hops you get to the same number: ${k} ${X} ${fr(a, n)} = ${j} ${X} ___. Which fraction is missing?`, `Complete the equation: ${k} ${X} ${fr(a, n)} = ${j} ${X} ___. The hops show the left side. Which fraction goes in the blank?`), [b, n], shuffled(rnd, [[[a, n], `That is the length of the ${k} hops, not of ${j} hops.`], [[t, n], "That is the product."], [[t, n * n], "That divides by the wrong number."], [[a, n * j], `That divides one hop by ${j}.`], [[b + 1, n], `${j} hops of ${S([b + 1, n])} go too far.`]]), `Both sides are ${t} parts of 1/${n}. ${t} parts in ${j} equal hops are ${b} ${b === 1 ? "part" : "parts"} each: ${chain([fr(b, n), S([b, n])])}`, line(n, to, { from: 0, hops: k, step: a }));
};

// ======================= 8.1.4 and 8.1.5 multiples =======================
const LI = (a: number, n: number, ks: (number | null)[]) => ks.map((k) => (k === null ? "___" : S([k * a, n]))).join(", ");
/** a list of multiples of a/n with a gap; the answer is never a whole number */
const seq = (unit: boolean, last: boolean): Gen => (rnd, level) => {
  const [a, n, s] = re(() => { const n = pick(rnd, unit ? [6, 8, 9, 10, 12, 15] : [4, 5, 6, 7, 8, 9, 10, 12]), a = unit ? 1 : top(rnd, n, 2), s = unit ? int(rnd, n - 2, 2 * n) : int(rnd, 1, 4), g = s + (last ? 3 : 2); return (g * a) % n ? [a, n, s] : undefined; }), g = s + (last ? 3 : 2), f = fr(a, n);
  const L = LI(a, n, last ? [s, s + 1, s + 2, null] : [s, s + 1, null, s + 3]);
  return ans(level, last ? form(rnd, `Count by ${f}, in simplest form: ${L}. Which number comes next?`, `These are multiples of ${f} in order: ${L}. What is the next one, in simplest form?`) : form(rnd, `One multiple of ${f} is missing: ${L}. Which one is it, in simplest form?`, `Count by ${f}: ${L}. Which number goes in the blank, in simplest form?`), [g * a, n],
    shuffled(rnd, [[[(g + 1) * a, n], "That goes one step too far."], [[(g - 1) * a, n], "That repeats the number before the blank."], [[(g - 1) * a, n - 1], "The size of the parts does not change."], [add([(g - 1) * a, n], [1, 2 * n]), `Each step is ${f}.`], [[g * a, n + 1], "The size of the parts does not change."]] as RC[]), `Add ${f} to the number before: ${S([(g - 1) * a, n])} + ${f} = ${chain([S([g * a, n])])}`);
};
const nth = (unit: boolean): Gen => (rnd, level) => {
  const [k, a, n] = re(() => { const n = pick(rnd, N), a = unit ? 1 : top(rnd, n, 2), k = unit ? int(rnd, n + 1, 3 * n) : int(rnd, 5, 15); return (k * a) % n && k !== n && n > 3 ? [k, a, n] : undefined; }), f = fr(a, n);
  return calc(rnd, level, form(rnd, `The first multiple of ${f} is ${f}. What is the ${nd(k)} multiple?`, `What is the ${nd(k)} multiple of ${f}?`) + SF(rnd), [K(k), [a, n]], { first: shuffled(rnd, [[[(k + 1) * a, n], `That is the ${nd(k + 1)} multiple.`], [[(k - 1) * a, n], `That is the ${nd(k - 1)} multiple.`]]) });
};
const which = (unit: boolean): Gen => (rnd, level) => {
  const [k, a, n] = re(() => { const n = pick(rnd, unit ? [6, 8, 9, 10, 12, 15] : N), a = unit ? 1 : top(rnd, n, 2), k = unit ? int(rnd, n + 1, 3 * n) : int(rnd, 4, 15), t = k * a; return t % n && (unit ? gcd(t, n) > 1 : true) ? [k, a, n] : undefined; }), t = k * a, T = S([t, n]), f = fr(a, n), d = den([t, n]);
  return num(level, form(rnd, `${T} is a multiple of ${f}. Which one is it? ${T} = ___ ${X} ${f}`, `${T} = ___ ${X} ${f}. What number goes in the blank?`), k, [[(t * d) / n, d === n ? `That counts parts of 1/${n}, not of ${f}.` : `That is the number of parts of 1/${d}, not of ${f}.`], [t, `That counts parts of 1/${n}, not of ${f}.`], [k + n, "That is too many."], [k - 1, "That is one multiple too early."], [k + 1, "That is one multiple too far."]], `${T} = ${fr(t, n)}, and ${k} ${X} ${f} = ${fr(t, n)}.`);
};
const muNot: Gen = (rnd, level) => {
  const [n, bad, ok] = re((): [number, R, R[]] | undefined => {
    const n = pick(rnd, [8, 9, 10, 12, 15]), m = pick(rnd, [4, 5, 6, 8, 9, 10, 12].filter((m) => n % m)), bad: R = mk(int(rnd, 0, 2), [top(rnd, m), m]);
    const ok = shuffled(rnd, Array.from({ length: 2 * n - 1 }, (_, i) => i + 2)).filter((k) => k % n).slice(0, 3).map((k): R => [k, n]);
    return new Set(ok.map(den)).size >= 2 ? [n, bad, ok] : undefined;
  });
  return tq(level, form(rnd, `Three of these numbers are multiples of 1/${n}. Which one is not?`, `You count by 1/${n} from 0. Which of these numbers do you never say?`), S(bad), ok.map((r): TCand => [S(r), `${S(r)} is ${r[0]} ${X} 1/${n}.`]), `${den(bad)} does not divide ${n}, so ${S(bad)} cannot be written with ${n} as its denominator.`);
};
const muUnit: Gen = (rnd, level) => {
  const [k, n] = re(() => { const n = pick(rnd, [6, 8, 9, 10, 12, 15]), k = int(rnd, n + 1, 3 * n); return k % n && gcd(k, n) > 1 ? [k, n] : undefined; }), d = den([k, n]);
  return miss(level, form(rnd, `The ${nd(k)} multiple of a unit fraction is ${S([k, n])}. Which unit fraction is it?`, `${k} times the same unit fraction is ${S([k, n])}. Which unit fraction is it?`), [1, n], [[[1, d], `${k} ${X} 1/${d} is ${S([k, d])}.`], [[1, k], `${k} ${X} 1/${k} is 1.`], ...shuffled(rnd, [n + 1, n - 1, n + 2]).map((m): RC => [[1, m], `${k} ${X} 1/${m} is ${S([k, m])}.`])], `${S([k, n])} = ${fr(k, n)}, and that is ${k} ${X} 1/${n}.`);
};
const mfOf: Gen = (rnd, level) => {
  const [k, a, n] = re(() => { const n = pick(rnd, N), a = top(rnd, n, 2), k = int(rnd, 3, 9); return (k * a) % n && k * a > n ? [k, a, n] : undefined; }), T: R = [k * a, n];
  return miss(level, form(rnd, `The ${nd(k)} multiple of a fraction is ${S(T)}. What is the fraction?`, `${k} times the same fraction is ${S(T)}. What is the fraction?`), [a, n], shuffled(rnd, [[sub(T, K(wp(T))), `That is only the fraction of ${S(T)}.`], [[1, n], `${k} ${X} 1/${n} is ${S([k, n])}.`], [[a + 1, n], `${k} ${X} ${S([a + 1, n])} is ${S([k * (a + 1), n])}.`], [[a, n + 1], `${k} ${X} ${S([a, n + 1])} is ${S([k * a, n + 1])}.`]] as RC[]), `${S(T)} = ${fr(k * a, n)}. ${k * a} parts in ${k} equal groups are ${a} parts each: ${fr(a, n)}.`);
};
const mfTwo: Gen = (rnd, level) => {
  const [j, k, a, n] = re(() => { const n = pick(rnd, N), a = top(rnd, n, 2), j = int(rnd, 2, 5), k = int(rnd, 6, 12); return (j * a) % n && j * a > n && (k * a) % n ? [j, k, a, n] : undefined; });
  return ans(level, form(rnd, `The ${nd(j)} multiple of a fraction is ${S([j * a, n])}. What is the ${nd(k)} multiple of the same fraction?`, `You count by the same fraction from 0. The ${nd(j)} number is ${S([j * a, n])}. What is the ${nd(k)} number?`), [k * a, n], shuffled(rnd, [[[a, n], "That is the fraction itself, the first multiple."], [[k * j * a, n], `That is ${k} times the ${nd(j)} multiple.`], [add([j * a, n], K(k - j)), `That adds ${k - j}, but each step is ${fr(a, n)}.`], [[(k + j) * a, n], `That is the ${nd(k + j)} multiple.`]]), `${S([j * a, n])} = ${fr(j * a, n)}, so the fraction is ${fr(a, n)}. ${how([K(k), [a, n]])}`);
};

// ======================= 8.2.1 arrays =======================
/** a of n rows with c counters each */
const ar = (rnd: Rnd, lo = 1): [number, number, number, number] => { const n = int(rnd, 3, 6), a = top(rnd, n, lo), c = re(() => { const c = int(rnd, 4, 10); return c === n || c === a ? undefined : c; }); return [a, n, c, n * c]; };
const arWhy = (a: number, n: number, c: number) => `${n * c} counters in ${n} equal rows are ${c} in each row. ${a} ${a === 1 ? "row is" : "rows are"} ${a} ${X} ${c} = ${a * c}.`;
const arOf: Gen = (rnd, level) => {
  const [a, n, c, q] = ar(rnd, 2);
  return num(level, form(rnd, `The array has ${q} counters in ${n} equal rows. The blue part is ${fr(a, n)} of them. What is ${fr(a, n)} ${X} ${q}?`, `Use the array of ${q} counters to find ${fr(a, n)} ${X} ${q}.`), a * c, [[c, `That is only 1/${n} of ${q}.`], [(n - a) * c, "That counts the white counters."], [a * q, `That multiplies by ${a} but does not divide by ${n}.`], [q - a, `That takes ${a} away.`]], arWhy(a, n, c), arr(n, c, a));
};
const arRead: Gen = (rnd, level) => {
  const [a, n, c, q] = ar(rnd, 2);
  return xq(level, form(rnd, "The array has equal rows. Which multiplication gives the number of blue counters?", "Some rows of this array are blue. Which multiplication tells how many counters are blue?"), [[a, n], K(q)],
    shuffled(rnd, [[[[n - a, n], K(q)], "That gives the white counters."], [[[1, n], K(q)], "That gives one row only."], [[[a, n], K(c)], `That takes ${fr(a, n)} of one row, not of all the counters.`], [[[a, n + 1], K(q)], `There are ${n} rows, not ${n + 1}.`]]), (r) => same(r, K(a * c)), `${a} of the ${n} equal rows are blue, so it is ${fr(a, n)} of all ${q} counters: ${a * c}.`, arr(n, c, a), raw);
};
const arPart: Gen = (rnd, level) => {
  const [a, n, c, q] = ar(rnd, 2);
  return num(level, form(rnd, `To find ${fr(a, n)} ${X} ${q} with this array, first find 1/${n} ${X} ${q}. How many counters is that?`, `${who(rnd)} wants to color ${fr(a, n)} of the counters blue and starts with 1/${n} of them. How many counters is that?`), c, [[n, "That is the number of rows."], [a * c, `That is already ${fr(a, n)}.`], [q - n, `That takes ${n} away.`], [a, "That is the number of rows to color."]], `1/${n} of the counters is one of the ${n} equal rows: ${q} ÷ ${n} = ${c}.`, arr(n, c, 0));
};
const arWhite: Gen = (rnd, level) => {
  const [a, n, c, q] = re(() => { const x = ar(rnd, 1); return 2 * x[0] === x[1] ? undefined : x; }), w = n - a;
  return miss(level, form(rnd, `There are ${q} counters. The white ones are ___ ${X} ${q}. Which fraction goes in the blank?`, `The number of white counters is ___ ${X} ${q}. Which fraction of all the counters is white?`), [w, n], shuffled(rnd, [[[a, n], "That is the blue part."], [[w, a], "That compares white with blue, not with all the counters."], [[1, c], "That counts the columns, not the rows."], [[w, c], "That counts the columns, not the rows."]] as RC[]), `${w} of the ${n} equal rows ${w === 1 ? "is" : "are"} white: ${fr(w, n)} ${X} ${q} = ${w * c}.`, arr(n, c, a));
};
const arMore: Gen = (rnd, level) => {
  const [a, b, n, c] = re(() => { const n = int(rnd, 4, 6), a = int(rnd, 1, n - 2), b = int(rnd, a + 1, n), c = int(rnd, 4, 10); return b < n && c !== n ? [a, b, n, c] : undefined; }), q = n * c;
  return num(level, form(rnd, `The array shows ${S([a, n])} ${X} ${q} in blue. How many more counters must be blue to show ${S([b, n])} ${X} ${q}?`, `The blue counters are ${S([a, n])} of ${q}. How many more must be colored to make ${S([b, n])} of ${q}?`), (b - a) * c, [[b * c, `That is all of ${S([b, n])} ${X} ${q}.`], [a * c, "That is the number that is blue already."], [(n - b) * c, "Those counters stay white."], [(n - a) * c, "That colors all the counters."], [b - a, "That is the number of rows, not of counters."]], `${S([b, n])} ${X} ${q} = ${b * c} and ${S([a, n])} ${X} ${q} = ${a * c}. ${b * c} − ${a * c} = ${(b - a) * c}.`, arr(n, c, a));
};
const arAll: Gen = (rnd, level) => {
  const n = int(rnd, 3, 9), a = re(() => { const a = top(rnd, n, 2); return a <= 5 ? a : undefined; }), c = re(() => { const c = int(rnd, 4, 10); return c === a ? undefined : c; });
  return num(level, form(rnd, `The picture shows only a part of an array: these counters are ${fr(a, n)} of all the counters. How many counters are there in all?`, `You see ${fr(a, n)} of the counters of an array. How many counters does the whole array have?`), n * c, [[a * c, "That is only the part in the picture."], [a * c + c, `One more row makes ${S([a + 1, n])}.`], [a * c * n, `That multiplies by ${n} but does not divide by ${a}.`], [(n - a) * c, "That is the part you do not see."], [a * c + n, `That adds ${n}.`]], `${a} equal rows are ${fr(a, n)}, so one row of ${c} is 1/${n}. All ${n} rows are ${n} ${X} ${c} = ${n * c}.`, arr(a, c, a));
};

// ======================= 8.2.2 fractions of a number II =======================
const ofWhy = (a: number, n: number, q: number) => `${q} ÷ ${n} = ${q / n}${a > 1 ? `, and ${a} ${X} ${q / n} = ${(a * q) / n}` : ""}.`;
const ofS = (a: number, n: number, q: number): Cand[] => [[q / n, `That is only 1/${n} of ${q}.`], [q - (a * q) / n, `That is ${S([n - a, n])} of ${q}, the other part.`], [a * q, `That multiplies by ${a} but does not divide by ${n}.`], [((a + 1) * q) / n, `That is ${S([a + 1, n])} of ${q}.`], [((a - 1) * q) / n, `That is ${S([a - 1, n])} of ${q}.`]];
const foBig: Gen = (rnd, level) => { const n = pick(rnd, [6, 7, 8, 9, 12, 14, 15]), a = top(rnd, n, 2), q = n * int(rnd, 9, 25); return num(level, form(rnd, `Find ${fr(a, n)} of ${q}.`, `Which number is ${fr(a, n)} of ${q}?`), (a * q) / n, shuffled(rnd, ofS(a, n, q)), ofWhy(a, n, q)); };
const TM: [number, string, string, number[]][] = [[60, "minutes", "an hour", [4, 5, 6, 10, 12, 15, 20]], [24, "hours", "a day", [3, 4, 6, 8, 12]], [60, "seconds", "a minute", [4, 5, 6, 10, 12, 15, 20]], [12, "months", "a year", [3, 4, 6]]];
const foTime: Gen = (rnd, level) => { const [q, us, one, ns] = pick(rnd, TM), n = pick(rnd, ns), a = top(rnd, n, 2); return num(level, form(rnd, `How many ${us} is ${fr(a, n)} of ${one}?`, `Write ${fr(a, n)} of ${one} in ${us}. How many ${us} is that?`), (a * q) / n, [...shuffled(rnd, ofS(a, n, q)), [a * (100 / n), "There are not 100 of them in the whole."]], `${one[0].toUpperCase()}${one.slice(1)} has ${q} ${us}. ${ofWhy(a, n, q)}`); };
const foDiff: Gen = (rnd, level) => {
  const [a, b, q] = re((): [R, R, number] | undefined => { const a = F(rnd, [3, 4, 5, 6, 8, 9, 10, 12], 2), b = F(rnd, [3, 4, 5, 6, 8, 9, 10, 12]), L = lcm(a[1], b[1]), q = L * int(rnd, 2, 6); return a[1] !== b[1] && v(a) > v(b) && q <= 180 && q >= 24 ? [a, b, q] : undefined; }), x = (a[0] * q) / a[1], y = (b[0] * q) / b[1];
  return num(level, form(rnd, `How much greater is ${S(a)} of ${q} than ${S(b)} of ${q}?`, `Find ${S(a)} of ${q} and ${S(b)} of ${q}. What is the difference of the two numbers?`), x - y, [[x, `That is ${S(a)} of ${q}. Take ${y} away from it.`], [y, `That is ${S(b)} of ${q}.`], [x + y, "That adds the two numbers."], [q - x - y, "That is what is left when both are taken away."]], `${S(a)} of ${q} is ${x}, and ${S(b)} of ${q} is ${y}. ${x} − ${y} = ${x - y}.`);
};
const foAll: Gen = (rnd, level) => {
  const n = pick(rnd, [5, 6, 7, 8, 9, 10, 12]), a = top(rnd, n, 2), c = int(rnd, 6, 20), r = a * c;
  return num(level, form(rnd, `${fr(a, n)} of a number is ${r}. What is the number?`, `${r} is ${fr(a, n)} of a number. Which number is it?`), n * c, [[c, `That is 1/${n} of the number.`], [r + c, `That is ${S([a + 1, n])} of the number.`], [r * n, `That multiplies by ${n} but does not divide by ${a}.`], [r + n, `That adds ${n}.`], ...((r * a) % n ? [] : [[(r * a) / n, `That is ${fr(a, n)} of ${r}.`] as Cand])], `${a} parts are ${r}, so one part is ${r} ÷ ${a} = ${c}. All ${n} parts are ${n} ${X} ${c} = ${n * c}.`);
};
const foRest: Gen = (rnd, level) => {
  const [a, b, q] = re((): [R, R, number] | undefined => { const a = F(rnd, [3, 4, 5, 6, 8, 10]), b = F(rnd, [3, 4, 5, 6, 8, 9, 10]), q = lcm(a[1], b[1]) * int(rnd, 2, 12); return a[1] !== b[1] && v(a) + v(b) < 0.95 && q >= 60 && q <= 360 ? [a, b, q] : undefined; }), x = (a[0] * q) / a[1], y = (b[0] * q) / b[1];
  return num(level, form(rnd, `A school has ${q} students. ${S(a)} of them walk to school, ${S(b)} of them take the bus, and the rest ride a bike. How many students ride a bike?`, `A library has ${q} new books. ${S(a)} of them are novels, ${S(b)} of them are about science, and the rest are comics. How many are comics?`, `A theater has ${q} seats. ${S(a)} of them are red, ${S(b)} of them are blue, and the rest are green. How many seats are green?`), q - x - y, [[q - x, `That takes only ${S(a)} away.`], [q - y, `That takes only ${S(b)} away.`], [x + y, "Those are the first two groups together, not the rest."], [Math.abs(x - y), "That is the difference of the first two groups."]], `${S(a)} of ${q} is ${x}, and ${S(b)} of ${q} is ${y}. ${q} − ${x} − ${y} = ${q - x - y}.`);
};
const foThen: Gen = (rnd, level) => {
  const [a, b, q] = re((): [R, R, number] | undefined => { const a = F(rnd, [3, 4, 5, 6, 8, 9], 2), b = F(rnd, [3, 4, 5, 6, 8, 9], 2), c = int(rnd, 4, 30) * b[1], y = (b[0] * c) / b[1]; return (y * a[0]) % a[1] === 0 && c >= 48 && c <= 240 ? [a, b, c] : undefined; }), y = (b[0] * q) / b[1], z = (y * a[0]) / a[1];
  return num(level, form(rnd, `Find ${S(b)} of ${q}. Then find ${S(a)} of the result. What number do you get?`, `${who(rnd)} takes ${S(b)} of ${q} and then ${S(a)} of the number that comes out. What is the last number?`), z, [[y, "That is only the first step."], [y - z, "That is what is left after the second step."], [q - y, `That is the part of ${q} that was not taken.`], [Math.round(z / a[0]), `That is only 1/${a[1]} in the second step.`]], `${S(b)} of ${q} is ${y}, and ${S(a)} of ${y} is ${z}.`);
};

// ======================= 8.2.3 number lines: a/n of the way to k =======================
/** the line from 0 to k with n equal hops, each k parts of 1/n */
const nl = (rnd: Rnd, lo = 2): [number, number, number] => re(() => { const n = int(rnd, 3, 9), k = int(rnd, 2, 7), a = n > lo ? top(rnd, n, lo) : 0; return a && gcd(k, n) === 1 && n * k <= 24 ? [a, n, k] : undefined; });
const nlHop: Gen = (rnd, level) => {
  const [, n, k] = nl(rnd);
  return ans(level, form(rnd, `${n} hops of the same length go from 0 to ${k}. How long is one hop?`, `The way from 0 to ${k} is cut into ${n} equal hops. What is 1/${n} ${X} ${k}, the length of one hop?`), [k, n], [[[1, n], `That is 1/${n} of 1, but the hops go to ${k}.`], [[n, k], "That turns the division around."], ...shuffled(rnd, [[[k, n + 1], `There are ${n} hops, not ${n + 1}.`], [[k + 1, n], "That is one small part too long."], [[k - 1, n], "That is one small part too short."]] as RC[])], `1/${n} of ${k} is ${k} ÷ ${n} = ${chain([fr(k, n), S([k, n])])}`, line(n, k, { from: 0, hops: n, step: k }));
};
const nlGo: Gen = (rnd, level) => { const [a, n, k] = nl(rnd); return calc(rnd, level, form(rnd, `${n} hops like these go from 0 to ${k}. The picture shows ${a} of them. What is ${fr(a, n)} ${X} ${k}?`, `One hop is 1/${n} of the way from 0 to ${k}. The picture shows ${a} hops: ${fr(a, n)} ${X} ${k}. Where do they end?`) + SF(rnd), [[a, n], K(k)], { pre: `One hop is ${S([k, n])}. `, extra: line(n, k, { from: 0, hops: a, step: k }) }); };
const nlEq: Gen = (rnd, level) => {
  const [a, n, k] = nl(rnd);
  return xq(level, form(rnd, `${n} hops like these go from 0 to ${k}. Which multiplication tells where the last hop in the picture ends?`, `One hop is 1/${n} of the way to ${k}. Which multiplication do the hops in the picture show?`), [[a, n], K(k)], shuffled(rnd, [[[[1, n], K(k)], "That is only the first hop."], [[[a, n], K(k + 1)], `The line ends at ${k}, not at ${k + 1}.`], [[[a, n], K(a)], `The hops cut the way to ${k}, not to ${a}.`], [[[n - a, n], K(k)], "That is the way that is left."], [[[a, n + 1], K(k)], `The way to ${k} is ${n} hops, not ${n + 1}.`]]), (r) => same(r, [a * k, n]), `The picture shows ${a} of ${n} equal hops to ${k}: ${fr(a, n)} of ${k}.`, line(n, k, { from: 0, hops: a, step: k }), raw);
};
const nlDot: Gen = (rnd, level) => {
  const [a, n, k] = nl(rnd, 1);
  return miss(level, form(rnd, `The red dot is at ___ ${X} ${k}. Which fraction goes in the blank?`, `The line goes from 0 to ${k}. Which fraction of ${k} is the number at the red dot?`), [a, n], shuffled(rnd, [[[a * k, n], `That is the number at the dot, not its part of ${k}.`], [[n - a, n], `That is the part from the dot to ${k}.`], [[1, n], `That is only one of the ${n} equal parts of the way.`], [[a, k], `The way is not cut into ${k} parts here.`]] as RC[]), `The dot is at ${chain([fr(a * k, n), S([a * k, n])])} The whole way is ${n * k} small parts, and the dot is after ${a * k} of them: ${fr(a, n)} of the way.`, line(n, k, { dot: a * k }));
};
const nlBetween: Gen = (rnd, level) => {
  const [a, n, k] = re(() => { const n = pick(rnd, N), a = top(rnd, n, 2), k = int(rnd, 5, 20), f = Math.floor((a * k) / n); return (a * k) % n && f >= 2 ? [a, n, k] : undefined; }), f = Math.floor((a * k) / n), o = (x: number) => `${x} and ${x + 1}`;
  return tq(level, form(rnd, `Between which two whole numbers is ${fr(a, n)} ${X} ${k} on a number line?`, `You mark ${fr(a, n)} ${X} ${k} on a number line. Between which whole numbers is it?`), o(f), shuffled(rnd, [[o(f + 1), `${f + 1} is greater than the product.`], [o(f - 1), `${f} is less than the product.`], [o(k), `${k} is the whole number itself, and a fraction less than 1 makes it smaller.`], [o(f + 2), `${f + 2} is greater than the product.`]]), how([[a, n], K(k)]));
};
const nlLeft: Gen = (rnd, level) => { const [a, n, k] = nl(rnd); return ans(level, form(rnd, `${n} hops like these go from 0 to ${k}. How far is it from the end of the last hop in the picture to ${k}?`, `The picture shows ${fr(a, n)} of the way from 0 to ${k}. How much of the way is left to ${k}?`) + SF(rnd), [(n - a) * k, n], shuffled(rnd, [[[a * k, n], "That is where the last hop ends."], [[n - a, n], `That is the part of the way, not of ${k}.`], [[k, n], "That is the length of one hop."], [[(n - a) * k, n * k], `That is a part of ${k}, not the number.`]]), `The hops end at ${S([a * k, n])}. ${k} − ${S([a * k, n])} = ${S([(n - a) * k, n])}.`, line(n, k, { from: 0, hops: a, step: k })); };

// ======================= 8.3.1 and 8.3.2 fractions and whole numbers =======================
const kf = (rnd: Rnd, lo: number, hi: number, ok: (k: number, f: R) => boolean = () => true): [number, R] => re(() => { const f = F(rnd, N, 2), k = int(rnd, lo, hi); return ok(k, f) ? [k, f] : undefined; });
const m1Easy: Gen = (rnd, level) => { const [k, f] = kf(rnd, 6, 20, (k, f) => !!((k * f[0]) % f[1])), t: R[] = rnd() < 0.5 ? [K(k), f] : [f, K(k)]; return calc(rnd, level, form(rnd, `Multiply: ${ex(t)}.`, `Find the product: ${ex(t)}.`) + SF(rnd), t); };
const m1Same: Gen = (rnd, level) => {
  const [k, f] = kf(rnd, 4, 15, (k, f) => k !== f[0] && k !== f[1] && k % f[1] !== 0), [a, n] = f;
  return xq(level, form(rnd, `Do not multiply. Which product is equal to ${k} ${X} ${S(f)}?`, `Which one has the same product as ${k} ${X} ${S(f)}?`), [K(a), [k, n]], shuffled(rnd, [[[K(n), [a, k]], `The denominator must stay ${n}.`], [[K(k), [n, a]], "That turns the fraction around."], [[K(a), [n, k]], `The denominator must stay ${n}.`], [[K(a), [k, n + 1]], `The denominator must stay ${n}.`]]), (r) => same(r, [k * a, n]), `Both are ${fr(k * a, n)}: ${k} ${X} ${a} is the same as ${a} ${X} ${k}, and the denominator stays ${n}.`, {}, raw);
};
const m1Div: Gen = (rnd, level) => {
  const [k, f, g] = re((): [number, R, number] | undefined => { const f = F(rnd, [6, 8, 9, 10, 12, 14, 15, 16], 3), k = int(rnd, 6, 40), g = gcd(k, f[1]); return g > 1 && g < f[1] && k / g > 2 ? [k, f, g] : undefined; }), [a, n] = f;
  return num(level, form(rnd, `${who(rnd)} divides by a common factor before multiplying: ${fr(a, n)} ${X} ${k} = ${fr(a, n / g)} ${X} ___. What number goes in the blank?`, `Divide ${n} and ${k} by their common factor first: ${fr(a, n)} ${X} ${k} = ${fr(a, n / g)} ${X} ___. What number goes in the blank?`), k / g, [[k, `${n} was divided by ${g}, so ${k} must be divided too.`], [g, "That is the common factor."], [k * g, `That multiplies by ${g} instead of dividing.`], [k - g, `That takes ${g} away instead of dividing by it.`]], `${n} ÷ ${g} = ${n / g}, so ${k} ÷ ${g} = ${k / g}. Both products are ${S([a * k, n])}.`);
};
const m1Blank: Gen = (rnd, level) => {
  const [k, f] = kf(rnd, 4, 16, (k, f) => !!((k * f[0]) % f[1])), [a, n] = f, T = S([k * a, n]);
  return num(level, form(rnd, `___ ${X} ${S(f)} = ${T}. What whole number goes in the blank?`, `Which whole number times ${S(f)} is ${T}? ___ ${X} ${S(f)} = ${T}`), k, [[k * a, `That is the numerator of ${fr(k * a, n)}. Divide it by ${a}.`], [n, "That is the denominator."], [k + n, `That adds ${n}.`], [Math.floor((k * a) / n), `That is only the whole number in ${T}.`]], `${T} = ${fr(k * a, n)}, and ${k * a} ÷ ${a} = ${k}.`);
};
const m1Three: Gen = (rnd, level) => { const [f, j, k] = re((): [R, number, number] | undefined => { const f = F(rnd, [4, 5, 6, 7, 8, 9, 10, 12], 2), j = int(rnd, 2, 5), k = int(rnd, 3, 9); return j !== k && (j * k * f[0]) % f[1] ? [f, j, k] : undefined; }), t: R[] = [K(j), f, K(k)]; return calc(rnd, level, form(rnd, `Multiply all three numbers: ${ex(t)}.`, `Find the product of three numbers: ${ex(t)}.`) + SF(rnd), t); };
/** what did a child do? each name with the answer that way gives, not simplified */
const did = (rnd: Rnd, level: Level, t: R[], list: [string, R][], f: (r: R) => string = S, why?: string): Question | undefined => {
  if (list.some(([, r], i) => r[0] <= 0 || list.some(([, s], j) => j < i && same(r, s)))) return undefined;
  const i = int(rnd, 0, list.length - 1), n = who(rnd), [name, r] = list[i];
  return tq(level, form(rnd, `${n} works out ${ex(t)} and gets ${f(r)}. What did ${n} do?`, `${n} says that ${ex(t)} is ${f(r)}. How did ${n} get this answer?`), name, shuffled(rnd, list.filter((_, j) => j !== i)).slice(0, 3).map(([o, r]): TCand => [o, `Then the answer would be ${f(r)}.`]), `That way gives ${f(r)}. ${why ?? how(t)}`);
};
const m1Err: Gen = (rnd, level) => re(() => { const [k, [a, n]] = kf(rnd, 3, 12); return did(rnd, level, [K(k), [a, n]], [["Worked it out right", [k * a, n]], ["Multiplied the denominator too", [k * a, k * n]], ["Multiplied only the denominator", [a, k * n]], ["Added the numerator", [k + a, n]]], raw); });
const m2Big: Gen = (rnd, level) => { const [k, f] = kf(rnd, 21, 80, (k, f) => !!((k * f[0]) % f[1]) && f[1] >= 6); return calc(rnd, level, form(rnd, `What is the product of ${S(f)} and ${k}?`, `Work out: ${S(f)} ${X} ${k}.`) + SF(rnd), [f, K(k)]); };
const m2Then: Gen = (rnd, level) => {
  const g = pick(rnd, [1, -1]), [k, f, b, p, A] = re((): [number, R, R, R, R] | undefined => { const [k, f] = kf(rnd, 3, 12), b = F(rnd, [2, 3, 4, 5, 6, 8, 10, 12]), p = mul(K(k), f), A = g > 0 ? add(p, b) : sub(p, b); return !whole(p) && A[0] > 0 && small(24)(A) && b[1] !== f[1] ? [k, f, b, p, A] : undefined; }), op = g > 0 ? "+" : "−";
  return ans(level, form(rnd, `Work out: ${k} ${X} ${S(f)} ${op} ${S(b)}.`, `Multiply first: ${k} ${X} ${S(f)} ${op} ${S(b)}. What is the answer?`) + SF(rnd), A, shuffled(rnd, [[p, `That is only the product. Now ${g > 0 ? "add" : "subtract"} ${S(b)}.`], [g > 0 ? sub(p, b) : add(p, b), g > 0 ? "That subtracts instead of adding." : "That adds instead of subtracting."], [mul(K(k), g > 0 ? add(f, b) : sub(f, b)), `Multiply before you ${g > 0 ? "add" : "subtract"}.`]] as RC[]), `${k} ${X} ${S(f)} = ${S(p)}, and ${S(p)} ${op} ${S(b)} = ${S(A)}.`);
};
const m2Par: Gen = (rnd, level) => {
  const [k, f, b, s, A] = re((): [number, R, R, R, R] | undefined => { const k = int(rnd, 3, 12), f = F(rnd, [2, 3, 4, 5, 6, 8, 10]), b = F(rnd, [3, 4, 5, 6, 8, 9, 10, 12]), s = add(f, b), A = mul(K(k), s); return f[1] !== b[1] && den(s) <= 24 && small(24)(A) ? [k, f, b, s, A] : undefined; });
  return ans(level, form(rnd, `Work out: ${k} ${X} (${S(f)} + ${S(b)}).`, `Do the parentheses first: ${k} ${X} (${S(f)} + ${S(b)}). What is the answer?`) + SF(rnd), A, shuffled(rnd, [[add(mul(K(k), f), b), `${S(b)} was not multiplied by ${k}.`], [add(f, mul(K(k), b)), `${S(f)} was not multiplied by ${k}.`], [s, `That is only the sum. Now multiply by ${k}.`], [[k * (f[0] + b[0]), f[1] + b[1]], "That adds the numerators and the denominators."]] as RC[]), `${S(f)} + ${S(b)} = ${S(s)}. ${how([K(k), s])}`);
};
const m2More: Gen = (rnd, level) => {
  const up = rnd() < 0.5, [W, A, bad] = re((): [number, [number, R], [number, R][]] | undefined => {
    const W = int(rnd, 5, 20), l = Array.from({ length: 12 }, () => kf(rnd, 6, 30)), d = l.map(([k, f]) => (k * f[0]) / f[1] - W), near = l.filter((_, i) => d[i] && Math.abs(d[i]) < W * 0.4), a = near.filter(([k, f]) => (up ? (k * f[0]) / f[1] > W : (k * f[0]) / f[1] < W)), b = near.filter((x) => !a.includes(x));
    return a.length && b.length >= 3 && new Set(b.slice(0, 3).map(([k, f]) => `${k}${S(f)}`)).size === 3 ? [W, a[0], b.slice(0, 3)] : undefined;
  });
  const p = ([k, f]: [number, R]) => S(mul(K(k), f)), o = ([k, f]: [number, R]) => ex([f, K(k)]);
  return tq(level, form(rnd, `Which product is ${up ? "greater" : "less"} than ${W}?`, `Only one of these products is ${up ? "more" : "less"} than ${W}. Which one?`), o(A), bad.map((x): TCand => [o(x), `That is ${p(x)}.`]), `${o(A)} = ${p(A)}.`);
};
const m2Both: Gen = (rnd, level) => {
  const [r, p, q] = re((): [number, number, number] | undefined => { const r = int(rnd, 6, 40), p = int(rnd, r + 1, 72), q = int(rnd, r + 1, 72), n = den([r, p]), m = den([r, q]); return p !== q && n >= 3 && n <= 12 && m >= 3 && m <= 12 && n !== 11 && m !== 11 && red([r, p])[0] > 1 && p % n === 0 ? [r, p, q] : undefined; }), a: R = [r, p], b: R = [r, q];
  return miss(level, form(rnd, `Both sides must be equal: ${S(a)} ${X} ${p} = ___ ${X} ${q}. Which fraction goes in the blank?`, `${S(a)} ${X} ${p} = ___ ${X} ${q}. Which fraction makes this true?`), b, shuffled(rnd, [[a, `${S(a)} ${X} ${q} is not ${r}.`], [[r, p + q], "That adds the two whole numbers."], [[Math.abs(q - r), q], `That is the other part of ${q}.`], [[1, red(b)[1]], `That is only one of the ${red(b)[1]} equal parts of ${q}.`]]), `${S(a)} ${X} ${p} = ${r}, and ${r} is ${r} of ${q} equal parts: ${chain([fr(r, q), S(b)])}`);
};
const m2Most: Gen = (rnd, level) => {
  const least = rnd() < 0.5, l = re(() => { const l = Array.from({ length: 4 }, () => kf(rnd, 8, 40, (k, f) => (k * f[0]) % f[1] === 0)), vs = l.map(([k, f]) => (k * f[0]) / f[1]); return new Set(vs).size === 4 && Math.max(...vs) - Math.min(...vs) <= 14 ? l : undefined; }), val = ([k, f]: [number, R]) => (k * f[0]) / f[1], o = ([k, f]: [number, R]) => ex([f, K(k)]), s = [...l].sort((a, b) => (least ? val(a) - val(b) : val(b) - val(a)));
  return tq(level, form(rnd, `Which of these products is the ${least ? "least" : "greatest"}?`, `Work out the four products. Which one is the ${least ? "least" : "greatest"}?`), o(s[0]), shuffled(rnd, s.slice(1)).map((x): TCand => [o(x), `That is ${val(x)}.`]), `${o(s[0])} = ${val(s[0])}. The others are ${s.slice(1).map(val).join(", ")}.`);
};

// ======================= 8.3.3 word problems (Metric and US) =======================
const km = () => u("kilometer", "mile"), mt = () => u("meter", "yard"), kg = () => u("kilogram", "pound"), li = () => u("liter", "quart");
const mwRep: Gen = (rnd, level) => {
  const [k, f] = kf(rnd, US ? 6 : 5, US ? 18 : 15, (k, f) => !!((k * f[0]) % f[1]) && f[1] !== 7 && f[1] !== 9);
  return calc(rnd, level, form(rnd, `One bag of rice weighs ${S(f)} ${kg()}. How many ${kg()}s do ${k} bags weigh?`, `One lap around a park is ${S(f)} ${km()} long. ${who(rnd)} runs ${k} laps. How many ${km()}s is that?`, `One bottle holds ${S(f)} ${li()} of juice. How many ${li()}s do ${k} bottles hold?`) + SF(rnd), [K(k), f]);
};
const mwSave: Gen = (rnd, level) => {
  const n = pick(rnd, [4, 5, 6, 8, 9, 10, 12]), a = top(rnd, n, 2), q = n * int(rnd, 8, 24), r = (a * q) / n, nm = who(rnd), it = pick(rnd, ["bike", "guitar", "tent", "skateboard"]);
  return num(level, form(rnd, `A ${it} costs $${q}. ${nm} has saved ${fr(a, n)} of the price. How many dollars does ${nm} still need?`, `${nm} wants to buy a ${it} for $${q} and already has ${fr(a, n)} of the money. How many dollars are missing?`), q - r, [[r, "That is the money saved, not the money still needed."], [q / n, `That is only 1/${n} of the price.`], [q - q / n, `That takes only 1/${n} of the price away.`], [q - a, `That takes ${a} dollars away.`]], `${fr(a, n)} of ${q} is ${r}. ${q} − ${r} = ${q - r}.`);
};
const LF = [2, 3, 4, 5, 6, 8, 10];
const mwDays: Gen = (rnd, level) => {
  const [k, a, b, A] = re((): [number, R, R, R] | undefined => { const k = int(rnd, 3, US ? 9 : 7), a = F(rnd, LF), b = F(rnd, LF), A = add(mul(K(k), a), b); return a[1] !== b[1] && !whole([k * a[0], a[1]]) && small(20)(A) ? [k, a, b, A] : undefined; }), nm = who(rnd), p = mul(K(k), a);
  return ans(level, form(rnd, `${nm} runs ${S(a)} ${km()} on each of ${k} days and ${S(b)} ${km()} on one more day. How many ${km()}s does ${nm} run in all?`, `A cook uses ${S(a)} ${kg()} of rice for each of ${k} pots and ${S(b)} ${kg()} for a small pan. How many ${kg()}s of rice is that?`) + SF(rnd), A, shuffled(rnd, [[p, `The last ${S(b)} is missing.`], [add(a, b), `${S(a)} must be multiplied by ${k} first.`], [mul(K(k), add(a, b)), `Only ${S(a)} comes ${k} times.`], [sub(p, b), "That subtracts at the end instead of adding."]] as RC[]), `${k} ${X} ${S(a)} = ${S(p)}, and ${S(p)} + ${S(b)} = ${S(A)}.`);
};
const mwCmp: Gen = (rnd, level) => {
  const [k, a, j, b, A] = re((): [number, R, number, R, R] | undefined => { const k = int(rnd, 4, 12), j = int(rnd, 3, 10), a = F(rnd, LF), b = F(rnd, LF), A = sub(mul(K(k), a), mul(K(j), b)); return k !== j && a[1] !== b[1] && v(A) > 0.2 && small(20)(A) ? [k, a, j, b, A] : undefined; }), [P, Q] = two(rnd), x = mul(K(k), a), y = mul(K(j), b);
  return ans(level, form(rnd, `${P} swims ${k} times ${S(a)} ${km()}, and ${Q} swims ${j} times ${S(b)} ${km()}. How many ${km()}s more does ${P} swim?`, `${P} fills ${k} jars with ${S(a)} ${li()} of honey each. ${Q} fills ${j} jars with ${S(b)} ${li()} each. How many ${li()}s more does ${P} fill?`) + SF(rnd), A, shuffled(rnd, [[x, `That is only what ${P} does. Take ${S(y)} away.`], [y, `That is only what ${Q} does.`], [add(x, y), "That adds, but the question asks how many more."]] as RC[]), `${k} ${X} ${S(a)} = ${S(x)} and ${j} ${X} ${S(b)} = ${S(y)}. The difference is ${S(A)}.`);
};
const mwRope: Gen = (rnd, level) => {
  const [q, f, b, A] = re((): [number, R, R, R] | undefined => { const f = F(rnd, [3, 4, 5, 6, 8], 1), q = int(rnd, US ? 10 : 6, US ? 30 : 20), b = M(rnd, 1, 2, [2, 3, 4, 5]), x = mul(f, K(q)), A = sub(sub(K(q), x), b); return !whole(x) && v(A) > 0.4 && small(20)(A) ? [q, f, b, A] : undefined; }), x = mul(f, K(q)), nm = who(rnd);
  return ans(level, form(rnd, `A rope is ${q} ${mt()}s long. ${nm} uses ${S(f)} of it for a swing and then cuts off ${S(b)} ${mt()}s. How many ${mt()}s are left?`, `A roll of cloth is ${q} ${mt()}s long. ${S(f)} of it becomes a curtain, and ${S(b)} ${mt()}s become a pillow. How many ${mt()}s are left?`) + SF(rnd), A, shuffled(rnd, [[sub(K(q), add(f, b)), `${S(f)} of the ${q} ${mt()}s is ${S(x)} ${mt()}s, not ${S(f)} ${mt()}.`], [sub(K(q), x), `The ${S(b)} ${mt()}s must be taken away too.`], [add(x, b), "That is what was used, not what is left."], [sub(K(q), b), `${S(f)} of it was used too.`]] as RC[]), `${S(f)} of ${q} is ${S(x)}. ${q} − ${S(x)} − ${S(b)} = ${S(A)}.`);
};
const mwBook: Gen = (rnd, level) => {
  const n = pick(rnd, [4, 5, 6, 7, 8, 9, 10]), a = re(() => { const a = top(rnd, n, 2); return 2 * a === n ? undefined : a; }), c = int(rnd, 9, 30), r = a * c, nm = who(rnd);
  return num(level, form(rnd, `${nm} has read ${fr(a, n)} of a book. That is ${r} pages. How many pages are still to read?`, `${r} pages are ${fr(a, n)} of ${nm}'s book, and ${nm} has read them. How many pages has ${nm} not read yet?`), (n - a) * c, [[n * c, "That is the whole book."], [c, `That is only 1/${n} of the book.`], [r - c, "That takes one part away from the pages already read."], [r + c, "That adds one part to the pages already read."]], `${a} parts are ${r} pages, so one part is ${r} ÷ ${a} = ${c} pages. ${n - a} ${n - a === 1 ? "part is" : "parts are"} left: ${(n - a) * c}.`);
};

// ======================= 8.4.1 and 8.4.2 models of two fractions =======================
const U2 = (rnd: Rnd, lo = 2, hi = 7): [number, number] => re(() => { const n = int(rnd, lo, hi), m = int(rnd, lo, hi); return n * m >= 6 ? [n, m] : undefined; });
const ugRead: Gen = (rnd, level) => { const [n, m] = U2(rnd); return calc(rnd, level, form(rnd, `The square is 1 whole. The first column is 1/${n} of it, and the top row is 1/${m} of it. What is 1/${n} ${X} 1/${m}, the green part?`, `Blue and green together are 1/${n} of the square, yellow and green together are 1/${m} of it. What is 1/${n} ${X} 1/${m}, the green part?`), [[1, n], [1, m]], { extra: grid([1, n], [1, m], { mode: "mix" }) }); };
const eqG = (rnd: Rnd, level: Level, q: string, x: R, y: R, extra: Partial<Question>) => {
  const f = raw;
  const p = mul(x, y), what = (a: R, t: string): [R[], string] => [[a, y], t], wy = (b: R, t: string): [R[], string] => [[x, b], t];
  return xq(level, q, [x, y], shuffled(rnd, [what([x[0], x[1] + 1], `There are ${x[1]} columns in one square, not ${x[1] + 1}.`), wy([y[0], y[1] + 1], `There are ${y[1]} rows in one square, not ${y[1] + 1}.`), what([x[0] + 1, x[1]], `The rectangle is ${x[0]} ${x[0] === 1 ? "column" : "columns"} wide, not ${x[0] + 1}.`), wy([y[0] + 1, y[1]], `The rectangle is ${y[0]} ${y[0] === 1 ? "row" : "rows"} tall, not ${y[0] + 1}.`)]).concat([what([x[0], x[1] + 2], `There are ${x[1]} columns in one square, not ${x[1] + 2}.`), wy([y[0], y[1] + 2], `There are ${y[1]} rows in one square, not ${y[1] + 2}.`)]),
    (r) => same(r, p), `It is ${x[0]} of ${x[1]} columns wide and ${y[0]} of ${y[1]} rows tall: ${ex([x, y], f)}.`, extra, f);
};
const ugEq: Gen = (rnd, level) => { const [n, m] = U2(rnd, 3); return eqG(rnd, level, form(rnd, "The square is 1 whole. Which multiplication does the green part show?", "One column and one row overlap in the green part. Which multiplication does the green part show?"), [1, n], [1, m], grid([1, n], [1, m], { mode: "mix" })); };
const ugCut: Gen = (rnd, level) => { const [n, m] = U2(rnd, 3, 9), nm = who(rnd); return calc(rnd, level, form(rnd, `${nm} cuts a square into ${n} equal columns and then every column into ${m} equal pieces. What part of the square is one piece?`, `A sheet of paper is folded into ${n} equal strips, and every strip into ${m} equal parts. What part of the sheet is one of these parts?`), [[1, n], [1, m]], { pre: `There are ${n} ${X} ${m} = ${n * m} equal pieces. ` }); };
const ugMiss: Gen = (rnd, level) => {
  const [n, m] = U2(rnd, 2, 8);
  return miss(level, form(rnd, `The blue part is 1/${n} of the way across and 1/${n * m} of the square. 1/${n} ${X} ___ = 1/${n * m}. Which fraction goes in the blank?`, `The blue part is 1/${n * m} of the square. 1/${n} ${X} ___ = 1/${n * m}. Which fraction is missing?`), [1, m], shuffled(rnd, [[[1, n], `That is the fraction you know already.`], [[1, n * m - n], "That subtracts the denominators."], [[1, n * m], "That is the product."], [[1, n + m], "That adds the denominators."], [[1, m + 1], `1/${n} ${X} 1/${m + 1} is 1/${n * (m + 1)}.`]]), `The blue part is one of ${m} rows tall. ${n} ${X} ${m} = ${n * m}, so 1/${n} ${X} 1/${m} = 1/${n * m}.`, grid([1, n], [1, m]));
};
const ugCake: Gen = (rnd, level) => { const [n, m] = U2(rnd, 2, 9), nm = who(rnd), w = pick(rnd, ["cake", "pizza", "pan of brownies"]); return calc(rnd, level, form(rnd, `1/${n} of a ${w} is left. ${nm} eats 1/${m} of the piece that is left. What part of the whole ${w} does ${nm} eat?`, `${nm} gets 1/${m} of a piece that is 1/${n} of a ${w}. What part of the whole ${w} is that?`), [[1, m], [1, n]]); };
const ugMost: Gen = (rnd, level) => {
  const least = rnd() < 0.5, l = re(() => { const l = Array.from({ length: 4 }, () => U2(rnd, 2, 10)); return new Set(l.map(([n, m]) => n * m)).size === 4 && Math.max(...l.map(([n, m]) => n * m)) <= 60 ? l : undefined; }), o = ([n, m]: [number, number]) => ex([[1, n], [1, m]]), s = [...l].sort((a, b) => (least ? b[0] * b[1] - a[0] * a[1] : a[0] * a[1] - b[0] * b[1]));
  return tq(level, form(rnd, `Which product of unit fractions is the ${least ? "least" : "greatest"}?`, `Think of the squares cut into parts. In which product is one part the ${least ? "smallest" : "biggest"}?`), o(s[0]), shuffled(rnd, s.slice(1)).map((x): TCand => [o(x), `That is 1/${x[0] * x[1]}.`]), `${o(s[0])} = 1/${s[0][0] * s[0][1]}. ${least ? "The more equal parts, the smaller each part is" : "The fewer equal parts, the bigger each part is"}.`);
};
const two2 = (rnd: Rnd, dens = [3, 4, 5, 6, 7, 8], ok: (x: R, y: R) => boolean = () => true) => fit((): [R, R] => [F(rnd, dens), F(rnd, dens)], (x, y) => x[0] * y[0] > 1 && ok(x, y));
const fgRead: Gen = (rnd, level) => { const [x, y] = two2(rnd); return calc(rnd, level, form(rnd, `${S(x)} of the square is blue or green, and ${S(y)} is yellow or green. What is ${ex([x, y])}, the green part?`, `Use the green part of the square to find ${ex([x, y])}.`) + SF(rnd), [x, y], { pre: `${x[0] * y[0]} of ${x[1] * y[1]} small parts are green. `, first: [[[x[0] * y[0], x[1] * y[1] - x[0] * y[0]], "That compares the green parts with the others, not with the whole square."]], extra: grid(x, y, { mode: "mix" }) }); };
const fgEq: Gen = (rnd, level) => { const [x, y] = two2(rnd); return eqG(rnd, level, form(rnd, "The green part is a product of two fractions. Which multiplication is it?", "Blue columns and yellow rows overlap in the green part. Which multiplication gives the green part?"), x, y, grid(x, y, { mode: "mix" })); };
const fgCells: Gen = (rnd, level) => {
  const [x, y] = two2(rnd, [3, 4, 5, 6, 7, 8, 9]), D = x[1] * y[1], A = x[0] * y[0];
  return num(level, form(rnd, `A square is cut into ${x[1]} columns and ${y[1]} rows to show ${ex([x, y])}. How many of the ${D} small parts are in the product?`, `${ex([x, y])} = ___/${D}. What number goes in the blank?`), A, [[x[0] + y[0], "That adds the numerators."], [x[0] * y[1], `Those are all the parts in ${S(x)} of the square.`], [y[0] * x[1], `Those are all the parts in ${S(y)} of the square.`], [D - A, "Those are the parts outside of the product."]], `The product is ${x[0]} columns wide and ${y[0]} rows tall: ${x[0]} ${X} ${y[0]} = ${A}.`);
};
const fgMiss: Gen = (rnd, level) => {
  const [x, y] = two2(rnd), D = x[1] * y[1], A = x[0] * y[0];
  return miss(level, form(rnd, `The green part is ${fr(A, D)} of the square. ${S(x)} ${X} ___ = ${fr(A, D)}. Which fraction goes in the blank?`, `The blue and green columns are ${S(x)} of the square. Complete the sentence for the green part: ${S(x)} ${X} ___ = ${fr(A, D)}. Which fraction is missing?`), y, shuffled(rnd, [[x, "That is the fraction you know already."], [[y[1] - y[0], y[1]], "That is the part of the rows without yellow."], [[A, D], "That is the product."], [[y[0], x[1]], `The square has ${y[1]} rows, not ${x[1]}.`], [[Math.abs(A - x[0]), D - x[1]], "That subtracts the numerators and the denominators."]] as RC[]), `${y[0]} of the ${y[1]} rows ${y[0] === 1 ? "is" : "are"} yellow or green. ${ex([x, y])} = ${fr(A, D)}.`, grid(x, y, { mode: "mix" }));
};
const fgOnly: Gen = (rnd, level) => {
  const b = rnd() < 0.5, [x, y] = two2(rnd), D = x[1] * y[1], A = x[0] * y[0], T = b ? x[0] * y[1] - A : y[0] * x[1] - A, col = b ? "blue" : "yellow", r = b ? x : y;
  return ans(level, form(rnd, `The square shows ${ex([x, y])} in green. What part of the square is ${col}, but not green?`, `What part of this model of ${ex([x, y])} is only ${col}, without the green part?`) + SF(rnd), [T, D], shuffled(rnd, [[r, `That is ${col} and green together.`], [[A, D], "That is the green part."], [[T, D - A], "That compares with the part that is not green, not with the whole square."], [[D - A, D], "That is everything that is not green."]]), `${S(r)} of the square is ${col} or green: ${T + A} of ${D} parts. ${T + A} − ${A} = ${T}, so ${T} ${T === 1 ? "part is" : "parts are"} only ${col}: ${chain([fr(T, D), S([T, D])])}`, grid(x, y, { mode: "mix" }));
};
const fgPlan: Gen = (rnd, level) => {
  const [x, y] = two2(rnd, [4, 5, 6, 7, 8, 9], (x, y) => x[0] > 1 && y[0] > 1 && x[0] * y[0] !== x[0] + y[0]), [a, n, b, m] = [...x, ...y], o = (d: number, k: number) => `${d} parts, ${k} of them green`;
  return tq(level, form(rnd, `${who(rnd)} draws a square to show ${ex([x, y])}. How many equal parts does it have, and how many are green?`, `Which square is a model of ${ex([x, y])}, with the product in green?`), o(n * m, a * b), shuffled(rnd, [[o(n + m, a + b), "That adds. The columns and rows cross, so multiply."], [o(n * m, a + b), "The green parts must be multiplied too."], [o(n + m, a * b), `${n} columns and ${m} rows make ${n * m} parts, not ${n + m}.`], [o(n * m, a * m), `Those are all the parts in ${S(x)} of the square.`]]), `${n} ${X} ${m} = ${n * m} parts, and ${a} ${X} ${b} = ${a * b} of them are green.`);
};

// ======================= 8.5.1 multiply two fractions =======================
const pf = (rnd: Rnd, lim = 90, dens = N, ok: (x: R, y: R) => boolean = () => true) => fit((): [R, R] => [F(rnd, dens, 2), F(rnd, dens)], (x, y) => !same(x, y) && den(mul(x, y)) <= lim && ok(x, y));
const cross = (x: R, y: R) => gcd(x[0], y[1]) > 1 || gcd(y[0], x[1]) > 1;
const ffEasy: Gen = (rnd, level) => { const t = pf(rnd, 90, N, (x, y) => !cross(x, y)); return calc(rnd, level, form(rnd, `Multiply: ${ex(t)}.`, `Find the product: ${ex(t)}.`) + SF(rnd), t); };
const ffOf: Gen = (rnd, level) => { const t = pf(rnd, 60, N, cross); return calc(rnd, level, form(rnd, `What is ${S(t[0])} of ${S(t[1])}?`, `Find ${S(t[0])} of ${S(t[1])}.`) + SF(rnd), t, { pre: `"Of" means multiply. ` }); };
const ffCross: Gen = (rnd, level) => {
  const [x, y, a, b] = re((): [R, R, R, R] | undefined => { const x = F(rnd, [4, 5, 6, 8, 9, 10, 12, 14, 15], 2), y = F(rnd, [4, 6, 8, 9, 10, 12, 14, 15], 2), g = gcd(x[0], y[1]), h = gcd(y[0], x[1]), a: R = [x[0] / g, x[1] / h], b: R = [y[0] / h, y[1] / g]; return g > 1 && a[1] > 1 && b[1] > 1 && !same(a, b) ? [x, y, a, b] : undefined; });
  return miss(level, form(rnd, `Divide by the common factors first: ${ex([x, y])} = ${raw(a)} ${X} ___. Which fraction goes in the blank?`, `${who(rnd)} makes the numbers smaller before multiplying: ${ex([x, y])} = ${raw(a)} ${X} ___. Which fraction is missing?`), b, shuffled(rnd, [[y, `${S(y)} was not divided by the common factors.`], [[b[0], y[1]], `The denominator ${y[1]} and the numerator ${x[0]} have a common factor too.`], [[y[0] / gcd(y[0], x[1]), b[1] + 1], "Divide, do not subtract."], [mul(a, b), "That is the whole product."], [a, "That is the first fraction."]] as RC[]), `${x[0]} and ${y[1]} are divided by ${gcd(x[0], y[1])}${gcd(y[0], x[1]) > 1 ? `, ${y[0]} and ${x[1]} by ${gcd(y[0], x[1])}` : ""}. Both products are ${S(mul(x, y))}.`);
};
const f3 = (rnd: Rnd, lim = 48, dens = [2, 3, 4, 5, 6, 8, 9, 10]) => fit((): [R, R, R] => [F(rnd, dens), F(rnd, dens), F(rnd, dens)], (...t) => den(mul(...t)) <= lim && new Set(t.map(S)).size === 3 && t.some((r) => r[0] > 1));
const ffThree: Gen = (rnd, level) => { const t = f3(rnd); return calc(rnd, level, form(rnd, `Multiply the three fractions: ${ex(t)}.`, `Find the product of the three fractions: ${ex(t)}.`) + SF(rnd), t); };
const ffErr: Gen = (rnd, level) => re(() => { const [x, y] = pf(rnd), [a, n, b, m] = [...x, ...y]; return did(rnd, level, [x, y], [["Worked it out right", [a * b, n * m]], ["Added the numerators", [a + b, n * m]], ["Added the denominators", [a * b, n + m]], ["Turned the second one around", [a * m, n * b]]], raw); });
const ffPar: Gen = (rnd, level) => {
  const g = pick(rnd, [1, -1]), [x, y, c, s, A] = re((): [R, R, R, R, R] | undefined => { const D = [2, 3, 4, 5, 6, 8, 10], x = F(rnd, D), y = F(rnd, D), c = F(rnd, D, 2), s = g > 0 ? add(x, y) : sub(x, y), A = mul(s, c); return x[1] !== y[1] && s[0] > 0 && !whole(s) && den(s) <= 24 && small(40)(A) ? [x, y, c, s, A] : undefined; }), op = g > 0 ? "+" : "−";
  return ans(level, form(rnd, `Work out: (${S(x)} ${op} ${S(y)}) ${X} ${S(c)}.`, `Do the parentheses first: (${S(x)} ${op} ${S(y)}) ${X} ${S(c)}. What is the answer?`) + SF(rnd), A, shuffled(rnd, [[s, `That is only the parentheses. Now multiply by ${S(c)}.`], [g > 0 ? add(x, mul(y, c)) : sub(x, mul(y, c)), "The parentheses come first."], [mul(g > 0 ? sub(x, y) : add(x, y), c), g > 0 ? "That subtracts in the parentheses." : "That adds in the parentheses."], [mul(x, y, c), "That multiplies all three fractions."]] as RC[]), `${S(x)} ${op} ${S(y)} = ${S(s)}. ${how([s, c])}`);
};

// ======================= 8.5.2 stories with two fractions (Metric and US) =======================
const PART: [string, (a: string, b: string) => string][] = [["", (a, b) => `${a} of a garden is for vegetables. Tomatoes grow in ${b} of the vegetable part. What part of the whole garden is for tomatoes?`], ["", (a, b) => `${a} of a wall is painted. ${b} of the painted part is blue. What part of the whole wall is blue?`], ["", (a, b) => `${a} of a team's games are at home. The team wins ${b} of its home games. What part of all its games does the team win at home?`]];
const fwPart: Gen = (rnd, level) => { const [x, y] = pf(rnd, 60, LF.concat([7, 9])); return calc(rnd, level, pick(rnd, PART)[1](S(x), S(y)) + SF(rnd), [y, x], { pre: `Take ${S(y)} of ${S(x)}. ` }); };
const fwDist: Gen = (rnd, level) => {
  const [x, y] = pf(rnd, 40, US ? [2, 3, 4, 6, 8, 12] : [3, 4, 5, 6, 8, 10]), nm = who(rnd);
  return calc(rnd, level, form(rnd, `A trail is ${S(y)} ${km()} long. ${nm} has walked ${S(x)} of it. What part of a ${km()} is that?`, `A bag holds ${S(y)} ${kg()} of flour. ${nm} uses ${S(x)} of the flour. What part of a ${kg()} is that?`, `A jug holds ${S(y)} ${li()} of juice. ${nm} drinks ${S(x)} of the juice. What part of a ${li()} is that?`) + SF(rnd), [x, y], { pre: `Take ${S(x)} of ${S(y)}. ` });
};
const fwLeft: Gen = (rnd, level) => {
  const [x, y] = pf(rnd, 40, LF, (x, y) => 2 * x[0] !== x[1] && small(40)(mul([x[1] - x[0], x[1]], y))), nm = who(rnd), z: R = [x[1] - x[0], x[1]], w = pick(rnd, ["pizza", "cake", "pie"]);
  return ans(level, form(rnd, `${S(y)} of a ${w} is on the table. ${nm} eats ${S(x)} of that. What part of the whole ${w} is left?`, `There is ${S(y)} of a ${w} in the kitchen. ${S(x)} of this piece is eaten. What part of the whole ${w} is still there?`) + SF(rnd), mul(z, y), shuffled(rnd, [[mul(x, y), "That is the part that is eaten."], [sub(y, x), `${S(x)} of the piece is eaten, not ${S(x)} of the whole ${w}.`], [z, "That is the part of the piece, not of the whole."], [sub([1, 1], mul(x, y)), `There was only ${S(y)} at the start.`]] as RC[]), `${S(z)} of the piece is left. ${how([z, y])}`);
};
const fwNot: Gen = (rnd, level) => {
  const [y, x] = pf(rnd, 48, LF.concat([9, 12]), (x, y) => 2 * x[0] !== x[1] && small(48)(mul([x[1] - x[0], x[1]], y))), z: R = [y[1] - y[0], y[1]];
  return ans(level, form(rnd, `${S(x)} of the children in a club play an instrument. ${S(y)} of these play the piano. What part of the club plays an instrument, but not the piano?`, `${S(x)} of the animals at a shelter are dogs. ${S(y)} of the dogs are puppies. What part of all the animals are dogs, but not puppies?`) + SF(rnd), mul(z, x), shuffled(rnd, [[mul(x, y), "That is the part that has both."], [sub(x, y), `${S(y)} is a part of ${S(x)}, not of all.`], [z, "That is a part of the smaller group, not of all."], [sub([1, 1], mul(x, y)), "That counts the others too."]] as RC[]), `${S(z)} of the ${S(x)} are not. ${how([z, x])}`);
};
const fwThree: Gen = (rnd, level) => { const [a, b, c] = f3(rnd, 60); return calc(rnd, level, form(rnd, `${S(a)} of the books in a library are novels. ${S(b)} of the novels are for children, and ${S(c)} of the children's novels are new. What part of all the books are new children's novels?`, `${S(a)} of a farm is fields. ${S(b)} of the fields are corn, and ${S(c)} of the corn is ripe. What part of the farm is ripe corn?`) + SF(rnd), [a, b, c]); };
const fwCount: Gen = (rnd, level) => {
  const [x, y, q] = re((): [R, R, number] | undefined => { const [x, y] = pf(rnd, 40, LF), q = 10 * int(rnd, 12, 60), z = (q * x[0]) / x[1], w = (z * y[0]) / y[1]; return Number.isInteger(z) && Number.isInteger(w) ? [x, y, q] : undefined; }), z = (q * x[0]) / x[1], w = (z * y[0]) / y[1];
  return num(level, form(rnd, `A school has ${q} students. ${S(x)} of them play a sport, and ${S(y)} of those play soccer. How many students play soccer?`, `${q} people visit a museum. ${S(x)} of them are children, and ${S(y)} of the children come with a school. How many children come with a school?`), w, shuffled(rnd, [[z, "That is only the first step."], [z - w, "Those are the others in the first group."], [Math.round((q * y[0]) / y[1]), `${S(y)} is a part of the first group, not of all ${q}.`], [q - z, "Those are the ones who are not in the first group."]]), `${S(x)} of ${q} is ${z}, and ${S(y)} of ${z} is ${w}.`);
};

// ======================= 8.5.3 and 8.5.4 missing numbers =======================
const eqn = (rnd: Rnd, x: string, y: string, r: string) => (rnd() < 0.5 ? `${x} ${X} ${y} = ${r}` : `${y} ${X} ${x} = ${r}`);
const missS = (rnd: Rnd, x: R, y: R): RC[] => { const p = mul(x, y); return shuffled(rnd, [[p, "That is the product."], [x, "That is the fraction you know already."], [[Math.abs(p[0] - x[0]), p[1] - x[1]], "That subtracts the numerators and the denominators."], [mul(x, p), `That multiplies the product by ${S(x)} again.`], [[y[0], y[1] + 1], `${S(x)} ${X} ${S([y[0], y[1] + 1])} is ${S(mul(x, [y[0], y[1] + 1]))}.`], [[y[0] + 1, y[1]], `${S(x)} ${X} ${S([y[0] + 1, y[1]])} is ${S(mul(x, [y[0] + 1, y[1]]))}.`]] as RC[]); };
const b1F: Gen = (rnd, level) => { const [x, y] = pf(rnd, 120, N, (x, y) => !cross(x, y)); return miss(level, form(rnd, `${eqn(rnd, S(x), "___", raw(mul(x, y)))}. Which fraction goes in the blank?`, `Complete the sentence: ${eqn(rnd, S(x), "___", raw(mul(x, y)))}. Which fraction is missing?`), y, missS(rnd, x, y), `${x[0]} ${X} ${y[0]} = ${x[0] * y[0]} and ${x[1]} ${X} ${y[1]} = ${x[1] * y[1]}.`); };
const b1N: Gen = (rnd, level) => {
  const [y, x] = pf(rnd, 120, N, (x, y) => x[0] > 2 && !cross(x, y)), T = raw(mul(x, y));
  return num(level, form(rnd, `${S(x)} ${X} ___/${y[1]} = ${T}. What number goes in the blank?`, `A numerator is missing: ${S(x)} ${X} ___/${y[1]} = ${T}. What number is it?`), y[0], [[x[0] * y[0], "That is the numerator of the product."], [x[0] * y[0] - x[0], "That subtracts. The numerators are multiplied."], [x[0], "That is the numerator you know already."]], `${x[0]} ${X} ${y[0]} = ${x[0] * y[0]}.`);
};
const b1D: Gen = (rnd, level) => {
  const [y, x] = pf(rnd, 120, N, (x, y) => !cross(x, y)), T = raw(mul(x, y));
  return num(level, form(rnd, `${S(x)} ${X} ${y[0]}/___ = ${T}. What number goes in the blank?`, `A denominator is missing: ${S(x)} ${X} ${y[0]}/___ = ${T}. What number is it?`), y[1], [[x[1] * y[1], "That is the denominator of the product."], [x[1] * y[1] - x[1], "That subtracts. The denominators are multiplied."], [x[1], "That is the denominator you know already."]], `${x[1]} ${X} ${y[1]} = ${x[1] * y[1]}.`);
};
const b1S: Gen = (rnd, level) => { const [x, y] = pf(rnd, 40, N, cross), p = mul(x, y); return miss(level, form(rnd, `The product is in simplest form: ${eqn(rnd, S(x), "___", S(p))}. Which fraction goes in the blank?`, `Which number is missing? ${eqn(rnd, S(x), "___", S(p))}. The product is in simplest form.`), y, missS(rnd, x, y), how([x, y])); };
const b1T: Gen = (rnd, level) => {
  const [x, y] = pf(rnd, 90, N, (x, y) => !cross(x, y) && x[0] * y[1] !== y[0] * x[1] && x[0] * y[0] !== x[0] + y[0]), [a, n, b, m] = [...x, ...y], E = ex([x, y]), e = (r: R) => `${E} = ${raw(r)}`;
  const cs = shuffled(rnd, [[[a + b, n * m], "The numerators were added."], [[a * b, n + m], "The denominators were added."], [[a + b, n + m], "The numerators and the denominators were added."], [[a * m, n * b], "The second fraction was turned around."]] as RC[]).filter(([r]) => !same(r, [a * b, n * m]));
  return tq(level, form(rnd, "Three of these sentences are wrong. Which one is right?", "Which multiplication sentence is true?"), e([a * b, n * m]), cs.map(([r, t]): TCand => [e(r), t]), `${a} ${X} ${b} = ${a * b} and ${n} ${X} ${m} = ${n * m}.`);
};
const b1W: Gen = (rnd, level) => { const [x, y] = pf(rnd, 40, N, cross), p = mul(x, y); return miss(level, form(rnd, `Which fraction of ${S(x)} is ${S(p)}?`, `${S(x)} times a fraction is ${S(p)}. Which fraction is it?`), y, missS(rnd, x, y), how([x, y])); };
const b2N: Gen = (rnd, level) => {
  const [y, x] = pf(rnd, 40, N.concat([14, 15, 16]), (x, y) => x[0] > 2 && gcd(x[0] * y[0], x[1] * y[1]) > 1), p = mul(x, y), T = S(p);
  return num(level, form(rnd, `The product is in simplest form: ${S(x)} ${X} ___/${y[1]} = ${T}. Which numerator is missing?`, `${S(x)} ${X} ___/${y[1]} = ${T}, in simplest form. What number goes in the blank?`), y[0], [[p[0], "That is the numerator of the product before simplifying."], [red(p)[0], "That is the numerator of the product."], [x[0], "That is the numerator you know already."], [p[0] - x[0], "The numerators are multiplied, not added."]], `${T} = ${raw(p)}, and ${x[0]} ${X} ${y[0]} = ${p[0]}.`);
};
const b2D: Gen = (rnd, level) => {
  const [y, x] = pf(rnd, 40, N.concat([14, 15, 16]), (x, y) => gcd(x[0] * y[0], x[1] * y[1]) > 1), p = mul(x, y), T = S(p);
  return num(level, form(rnd, `The product is in simplest form: ${S(x)} ${X} ${y[0]}/___ = ${T}. Which denominator is missing?`, `${S(x)} ${X} ${y[0]}/___ = ${T}, in simplest form. What number goes in the blank?`), y[1], [[p[1], "That is the denominator of the product before simplifying."], [red(p)[1], "That is the denominator of the product."], [x[1], "That is the denominator you know already."], [p[1] - x[1], "The denominators are multiplied, not added."]], `${T} = ${raw(p)}, and ${x[1]} ${X} ${y[1]} = ${p[1]}.`);
};
const b2Both: Gen = (rnd, level) => {
  const [a, b, c, d] = re((): [R, R, R, R] | undefined => { const c = F(rnd, N), d = F(rnd, N), a: R = [c[0], d[1]], b: R = [d[0], c[1]]; return [a, b].every((r) => r[0] < r[1] && gcd(...r) === 1) && c[1] !== d[1] && c[0] !== d[0] && c[0] * d[0] > 1 ? [a, b, c, d] : undefined; });
  return miss(level, form(rnd, `Both sides are equal: ${ex([a, b])} = ___ ${X} ${S(c)}. Which fraction goes in the blank?`, `Complete the sentence: ${ex([a, b])} = ___ ${X} ${S(c)}. Which fraction is missing?`), d, shuffled(rnd, [[a, `${ex([a, c])} is ${S(mul(a, c))}.`], [b, `${ex([b, c])} is ${S(mul(b, c))}.`], [mul(a, b), "That is the product of the left side."], [c, `${ex([c, c])} is ${S(mul(c, c))}.`]] as RC[]), `The left side is ${raw(mul(a, b))}. ${ex([d, c])} is ${raw(mul(d, c))} too.`);
};
const b2Pair: Gen = (rnd, level) => {
  const T = pick(rnd, [[1, 4], [1, 6], [1, 3], [2, 5], [3, 8], [5, 12], [2, 9], [3, 10], [4, 15], [1, 8], [5, 18], [1, 2], [7, 12], [3, 7], [1, 5]] as R[]), o = (p: R[]) => p.map(S).join(" and ");
  const [A, bad] = re((): [R[], R[][]] | undefined => { const c = Array.from({ length: 14 }, () => [F(rnd, N, 2), F(rnd, N)]), good = c.filter((p) => same(mul(...p), T)), bad = c.filter((p) => { const x = v(mul(...p)); return !same(mul(...p), T) && Math.abs(x - v(T)) < 0.2 && x !== v(T); }); return good.length && new Set(bad.slice(0, 3).map(o)).size === 3 ? [good[0], bad.slice(0, 3)] : undefined; });
  return tq(level, form(rnd, `Which two fractions have the product ${S(T)}?`, `Two fractions are multiplied, and the product is ${S(T)}. Which two can it be?`), o(A), bad.map((p): TCand => [o(p), `Their product is ${S(mul(...p))}.`]), how(A));
};
const b2Three: Gen = (rnd, level) => { const [a, b, c] = f3(rnd, 40), p = mul(a, b, c), t = mul(a, c); return miss(level, form(rnd, `${S(a)} ${X} ___ ${X} ${S(c)} = ${S(p)}. Which fraction goes in the blank?`, `One of three fractions is missing: ${S(a)} ${X} ___ ${X} ${S(c)} = ${S(p)}. Which one is it?`), b, shuffled(rnd, [[t, `That is ${ex([a, c])}, the part you know.`], [p, "That is the product."], [mul(b, a), `That already has ${S(a)} in it.`], [mul(b, c), `That already has ${S(c)} in it.`]] as RC[]), `${ex([a, c])} = ${S(t)}, and ${ex([t, b])} = ${S(p)}.`); };
const b2Sum: Gen = (rnd, level) => {
  const [x, y, c, A] = re((): [R, R, R, R] | undefined => { const D = [2, 3, 4, 5, 6, 8, 9, 10], x = F(rnd, D, 1), y = F(rnd, D), c = F(rnd, D), A = add(mul(x, y), c); return small(30)(A) && den(mul(x, y)) <= 24 && !same(x, y) ? [x, y, c, A] : undefined; }), p = mul(x, y);
  return miss(level, form(rnd, `${S(x)} ${X} ___ + ${S(c)} = ${S(A)}. Which fraction goes in the blank?`, `Work backward: ${S(x)} ${X} ___ + ${S(c)} = ${S(A)}. Which fraction is missing?`), y, shuffled(rnd, [[p, `That is ${S(A)} − ${S(c)}. It is ${S(x)} times the missing fraction.`], [sub(A, x), `Take ${S(c)} away, not ${S(x)}.`], [mul(x, A), "That multiplies the sum."], [A, "That is the sum."]] as RC[]), `${S(A)} − ${S(c)} = ${S(p)}, and ${ex([x, y])} = ${S(p)}.`);
};

// ======================= 8.6.1 fraction multiplication and area =======================
const uaTile: Gen = (rnd, level) => { const [x, y] = two2(rnd, [2, 3, 4, 5, 6, 7, 8]); return calc(rnd, level, form(rnd, "The big square has sides of 1 unit. What is the area of one small rectangle, in square units?", "The sides of the big square are 1 unit long. Every small rectangle has the same area. How many square units is it?"), [[1, x[1]], [1, y[1]]], { pre: `${x[1]} columns and ${y[1]} rows. `, first: [[mul(x, y), "That is the area of the blue rectangle, not of one small one."]], extra: grid(x, y) }); };
const uaCount: Gen = (rnd, level) => { const [x, y] = two2(rnd, [3, 4, 5, 6, 7, 8]); return calc(rnd, level, form(rnd, "The big square has an area of 1 square unit. What is the area of the blue rectangle, in square units?", "How many square units is the blue rectangle? The big square is 1 square unit.") + SF(rnd), [x, y], { pre: `It is ${S(x)} unit wide and ${S(y)} unit tall. `, first: [[[x[0] * y[0], x[1] * y[1] - x[0] * y[0]], "That compares the blue parts with the white ones."]], extra: grid(x, y) }); };
const uaExpr: Gen = (rnd, level) => { const [x, y] = two2(rnd); return eqG(rnd, level, form(rnd, "The big square has sides of 1 unit. Which multiplication gives the area of the blue rectangle?", "Width times height: which multiplication gives the area of the blue rectangle in the unit square?"), x, y, grid(x, y)); };
const uaTiles: Gen = (rnd, level) => { const [x, y] = two2(rnd, N, (x, y) => x[0] > 1 && y[0] > 1), A = x[0] * y[0]; return num(level, form(rnd, `A rectangle is ${S(x)} unit wide and ${S(y)} unit tall. How many tiles of 1/${x[1]} unit by 1/${y[1]} unit cover it?`, `Tiles are 1/${x[1]} unit wide and 1/${y[1]} unit tall. How many of them cover a rectangle that is ${S(x)} unit wide and ${S(y)} unit tall?`), A, [[x[1] * y[1], "That many tiles cover a whole unit square."], [x[0] + y[0], "That adds the rows and the columns."], [x[1] * y[1] - A, "Those tiles are outside of the rectangle."], [x[0] * y[1], "That is as if the rectangle were 1 unit tall."]], `${x[0]} tiles fit across and ${y[0]} fit down: ${x[0]} ${X} ${y[0]} = ${A}.`); };
const uaSq: Gen = (rnd, level) => { const n = int(rnd, 3, 8), a = top(rnd, n, 2), k = int(rnd, 2, 5), A = a * k * n; return num(level, form(rnd, `How many squares with sides of 1/${n} unit cover a rectangle that is ${fr(a, n)} unit wide and ${k} units long?`, `A rectangle is ${fr(a, n)} unit wide and ${k} units long. It is covered with squares that have sides of 1/${n} unit. How many squares are there?`), A, [[a * k, `Along ${k} units there are ${k * n} squares, not ${k}.`], [k * n, "That is one row of squares only."], [a + k * n, "That adds the rows and the columns."], [n * n * k, "That covers a rectangle that is 1 unit wide."]], `${a} squares fit across and ${k} ${X} ${n} = ${k * n} fit along: ${a} ${X} ${k * n} = ${A}.`); };
/** a side greater than 1 (at most 2 or 3 squares) */
const side = (rnd: Rnd, dens: number[], hi: number): R => mk(int(rnd, 1, hi - 1), F(rnd, dens));
const uaPast: Gen = (rnd, level) => {
  const [x, y] = fit((): [R, R] => [side(rnd, [2, 3, 4, 5], 3), rnd() < 0.6 ? F(rnd, [2, 3, 4, 5, 6]) : side(rnd, [2, 3, 4], 2)], (x, y) => small(30)(mul(x, y)));
  return calc(rnd, level, form(rnd, "Each big square is 1 square unit. What is the area of the blue rectangle, in square units?", "The blue rectangle is wider than 1 unit. Each big square is 1 square unit. How many square units is the blue rectangle?") + SF(rnd), [x, y], { pre: `It is ${S(x)} units wide and ${S(y)} ${v(y) > 1 ? "units" : "unit"} tall. `, first: [[[x[0] * y[0], x[1] * y[1] * Math.ceil(v(x)) * Math.ceil(v(y))], "All the big squares together are more than 1 square unit."]], extra: grid(x, y) });
};

// ======================= 8.6.2 area with units (Metric and US) =======================
const LD = () => (US ? [3, 4, 6, 8, 12] : [2, 4, 5, 8, 10]);
const sq = (x: string) => `square ${x}s`;
const maRect: Gen = (rnd, level) => { const [x, y] = pf(rnd, 100, LD(), (x, y) => v(x) > v(y)); return calc(rnd, level, form(rnd, `A field is ${S(x)} ${km()} long and ${S(y)} ${km()} wide. What is its area in ${sq(km())}?`, `A poster is ${S(x)} ${mt()} tall and ${S(y)} ${mt()} wide. What is its area in ${sq(mt())}?`) + SF(rnd), [x, y]); };
const maSq: Gen = (rnd, level) => { const x = F(rnd, US ? [3, 4, 6, 8, 9, 12] : [4, 5, 7, 8, 10], 2); return calc(rnd, level, form(rnd, `A square table has sides of ${S(x)} ${mt()}. What is the area of the table in ${sq(mt())}?`, `A square park is ${S(x)} ${km()} long and just as wide. What is its area in ${sq(km())}?`) + SF(rnd), [x, x], { first: [[[4 * x[0], x[1]], "That is the perimeter, the way around."], [[2 * x[0], x[1]], "That adds two sides."]] }); };
const maStrip: Gen = (rnd, level) => { const [k, f] = kf(rnd, US ? 8 : 5, US ? 32 : 25, (k, f) => !!((k * f[0]) % f[1]) && LD().includes(f[1])); return calc(rnd, level, form(rnd, `A garden path is ${S(f)} ${mt()} wide and ${k} ${mt()}s long. What is its area in ${sq(mt())}?`, `A banner is ${k} ${mt()}s long and ${S(f)} ${mt()} high. How many ${sq(mt())} of cloth is that?`) + SF(rnd), [K(k), f], { first: [[mul(K(2), add(K(k), f)), "That is the perimeter, the way around."]] }); };
const maPart: Gen = (rnd, level) => { const t = fit((): [R, R, R] => [F(rnd, LD()), F(rnd, LD()), F(rnd, LD())], (...t) => den(mul(...t)) <= 80 && new Set(t.map(S)).size === 3 && v(t[1]) > v(t[2])); return calc(rnd, level, form(rnd, `A park is ${S(t[1])} ${km()} long and ${S(t[2])} ${km()} wide. ${S(t[0])} of it is a lake. What is the area of the lake in ${sq(km())}?`, `A rug is ${S(t[1])} ${mt()} long and ${S(t[2])} ${mt()} wide. ${S(t[0])} of it is red. What is the area of the red part in ${sq(mt())}?`) + SF(rnd), t); };
const maDiff: Gen = (rnd, level) => {
  const [a, b, c, d, A] = re((): [R, R, R, R, R] | undefined => { const D = US ? [2, 3, 4, 6] : [2, 4, 5, 10], [a, b, c, d] = [1, 2, 3, 4].map(() => F(rnd, D)) as [R, R, R, R], A = sub(mul(a, b), mul(c, d)); return A[0] > 0 && small(50)(A) && v(a) >= v(b) && v(c) >= v(d) ? [a, b, c, d, A] : undefined; }), x = mul(a, b), y = mul(c, d);
  return ans(level, form(rnd, `Field A is ${S(a)} ${km()} by ${S(b)} ${km()}. Field B is ${S(c)} ${km()} by ${S(d)} ${km()}. How many ${sq(km())} greater is Field A?`, `A blue mat is ${S(a)} ${mt()} by ${S(b)} ${mt()}, and a red mat is ${S(c)} ${mt()} by ${S(d)} ${mt()}. How many ${sq(mt())} greater is the blue mat?`) + SF(rnd), A, shuffled(rnd, [[x, "That is only the first area."], [y, "That is only the second area."], [add(x, y), "That adds the areas."]] as RC[]), `${ex([a, b])} = ${S(x)} and ${ex([c, d])} = ${S(y)}. ${S(x)} − ${S(y)} = ${S(A)}.`);
};
const maCut: Gen = (rnd, level) => {
  const [a, b, c, A] = re((): [R, R, R, R] | undefined => { const D = US ? [2, 3, 4, 6] : [2, 4, 5, 10], a = F(rnd, D, 1), b = F(rnd, D), c: R = [1, pick(rnd, [2, 3, 4, 5, 6])], A = sub(mul(a, b), mul(c, c)); return A[0] > 0 && small(100)(A) && v(b) >= v(c) && v(a) >= v(b) ? [a, b, c, A] : undefined; }), x = mul(a, b);
  return ans(level, form(rnd, `A board is ${S(a)} ${mt()} long and ${S(b)} ${mt()} wide. ${who(rnd)} cuts out a square with sides of ${S(c)} ${mt()}. How many ${sq(mt())} are left?`, `A piece of paper is ${S(a)} ${mt()} by ${S(b)} ${mt()}. A square window with sides of ${S(c)} ${mt()} is cut out. What is the area that is left, in ${sq(mt())}?`) + SF(rnd), A, shuffled(rnd, [[x, "The square that was cut out must be taken away."], [sub(x, c), `That takes ${S(c)} away, but the square has an area of ${S(mul(c, c))}.`], [mul(c, c), "That is the area of the square that was cut out."], [add(x, mul(c, c)), "That adds the square instead of taking it away."]] as RC[]), `${ex([a, b])} = ${S(x)} and ${ex([c, c])} = ${S(mul(c, c))}. ${S(x)} − ${S(mul(c, c))} = ${S(A)}.`);
};

// ======================= 8.6.3 rectangles with fractions =======================
const bare = (x: R, y: R, t: 1 | 2 = 1, l: 1 | 2 = 1) => grid(x, y, { mode: "bare", top: t, left: l });
const shape = (rnd: Rnd): [R, R] => fit((): [R, R] => [F(rnd, N, 2), F(rnd, N)], (x, y) => v(x) >= v(y) * 1.1 && v(x) < v(y) * 4 && den(mul(x, y)) <= 90);
const rcA: Gen = (rnd, level) => { const [x, y] = shape(rnd); return calc(rnd, level, form(rnd, "The sides of the rectangle are given in units. What is its area, in square units?", "Find the area of this rectangle. Its sides are in units, so the area is in square units.") + SF(rnd), [x, y], { first: [[mul(K(2), add(x, y)), "That is the perimeter, the way around."]], extra: bare(x, y) }); };
const rcSide: Gen = (rnd, level) => { const [x, y] = shape(rnd), p = mul(x, y); return miss(level, form(rnd, `The area of the rectangle is ${S(p)} square units. How long is the side with the question mark, in units?`, `This rectangle has an area of ${S(p)} square units. Which length is missing?`), y, missS(rnd, x, y), `Width times height is the area: ${how([x, y])}`, bare(x, y, 1, 2)); };
const rcWhich: Gen = (rnd, level) => {
  const o = (p: R[]) => p.map(S).join(" by "), [A, bad] = re((): [R[], R[][]] | undefined => { const [x, y] = shape(rnd), p = mul(x, y); if (den(p) > 40) return undefined; const c = Array.from({ length: 10 }, () => shape(rnd)).concat([[x, [y[0], y[1] + 1]]]).filter((r) => gcd(...r[1]) === 1 && !same(mul(...r), p) && Math.abs(v(mul(...r)) - v(p)) < 0.25).slice(0, 3); return new Set(c.map(o)).size === 3 ? [[x, y], c] : undefined; }), p = mul(...A);
  return tq(level, form(rnd, `The sides are in units. Which rectangle has an area of ${S(p)} square units?`, `A rectangle has an area of ${S(p)} square units. Which sides can it have, in units?`), o(A), bad.map((r): TCand => [o(r), `That area is ${S(mul(...r))}.`]), how(A));
};
const rcTwo: Gen = (rnd, level) => {
  const [h, a, b, A] = re((): [R, R, R, R] | undefined => { const D = [2, 3, 4, 5, 6, 8, 10], h = F(rnd, D), a = F(rnd, D), b = F(rnd, D), A = mul(h, add(a, b)); return a[1] !== b[1] && small(48)(A) && !whole(add(a, b)) ? [h, a, b, A] : undefined; }), s = add(a, b);
  return ans(level, form(rnd, `Two rectangles stand side by side. Both are ${S(h)} unit tall. One is ${S(a)} unit wide and the other ${S(b)} unit. How many square units are they together?`, `A shelf is ${S(h)} unit deep. One part is ${S(a)} unit wide and the other part ${S(b)} unit wide. How many square units is the whole shelf?`) + SF(rnd), A, shuffled(rnd, [[mul(h, a), "That is only the first rectangle."], [mul(h, b), "That is only the second rectangle."], [add(mul(h, a), b), `${S(b)} must be multiplied by ${S(h)} too.`], [s, "That is only the width of both together."], [mul(h, a, b), "The two widths are added, not multiplied."]] as RC[]), `Together they are ${S(a)} + ${S(b)} = ${S(s)} units wide. ${how([h, s])}`);
};
const rcPeri: Gen = (rnd, level) => { const x = F(rnd, [3, 5, 6, 7, 8, 9, 10, 12], 2), P: R = [4 * x[0], x[1]]; return ans(level, form(rnd, `The perimeter of a square is ${S(P)} units. What is its area, in square units?`, `All four sides of a square together are ${S(P)} units long. What is the area of the square, in square units?`) + SF(rnd), mul(x, x), shuffled(rnd, [[x, "That is the length of one side."], [[2 * x[0], x[1]], "That is two sides."], [mul(P, x), "That multiplies the perimeter by a side."], [[x[0] * 2, x[1] * x[1]], "The numerators must be multiplied, not added."]]), `One side is ${S(P)} divided by 4: ${S(x)}. ${how([x, x])}`); };
const rcAround: Gen = (rnd, level) => {
  const [x, y, P] = re((): [R, R, R] | undefined => { const [x, y] = shape(rnd), P = mul(K(2), add(x, y)); return den(mul(x, y)) <= 40 && small(36)(P) ? [x, y, P] : undefined; }), p = mul(x, y);
  return ans(level, form(rnd, `A rectangle has an area of ${S(p)} square units and is ${S(x)} unit long. What is its perimeter, in units?`, `A rectangle is ${S(x)} unit long, and its area is ${S(p)} square units. How many units is it around the rectangle?`) + SF(rnd), P, shuffled(rnd, [[y, "That is the width. Now go around the rectangle."], [add(x, y), "That is only half of the way around."], [mul(K(2), add(x, p)), "The area is not the width."], [add(x, p), "The area is not the width."]] as RC[]), `The width is ${S(y)}, because ${ex([x, y])} = ${S(p)}. Around it: ${S(x)} + ${S(y)} + ${S(x)} + ${S(y)} = ${S(P)}.`);
};

// ======================= 8.7.1 estimate products of mixed numbers =======================
/** a mixed number close to the whole number W: a little more (up) or a little less */
const nearW = (rnd: Rnd, W: number, up?: boolean): R => re(() => { const n = pick(rnd, [5, 6, 7, 8, 9, 10, 12]), t = top(rnd, n), f = t / n, hi = up ?? rnd() < 0.5; return hi ? (f <= 0.2 ? mk(W, [t, n]) : undefined) : f >= 0.8 ? mk(W - 1, [t, n]) : undefined; });
const twoW = (rnd: Rnd, lo = 2, hi = 12): [number, number] => re(() => { const a = int(rnd, lo, hi), b = int(rnd, lo, hi); return a !== b ? [a, b] : undefined; });
const epC = (A: number, B: number, x: R, y: R): Cand[] => [[wp(x) * wp(y), "That leaves off the fractions without rounding."], [(wp(x) + 1) * (wp(y) + 1), "That rounds both numbers up."], [A + B, "That adds instead of multiplying."], [A * B + A, "That is one group too many."], [A * B - B, "That is one group too few."]];
const epWhole: Gen = (rnd, level) => { const [A, B] = twoW(rnd, 3), x = nearW(rnd, A), y = nearW(rnd, B); return num(level, form(rnd, `Estimate ${ex([x, y])}. Round each number to the nearest whole number.`, `About how much is ${ex([x, y])}? Use the nearest whole numbers.`), A * B, epC(A, B, x, y), `${S(x)} is close to ${A}, and ${S(y)} is close to ${B}: ${A} ${X} ${B} = ${A * B}.`); };
const epComp: Gen = (rnd, level) => {
  const [n, a, c, d] = re(() => { const n = pick(rnd, [3, 4, 5, 6, 7, 8, 9]), a = top(rnd, n), c = int(rnd, 3, 9), d = pick(rnd, n > 4 ? [-1, 0, 1] : [0]); return [n, a, c, d]; }), W = n * c, x = nearW(rnd, W + d, d === 0 ? undefined : d < 0);
  return num(level, form(rnd, `Estimate ${ex([[a, n], x])}. First change ${S(x)} to the closest whole number that you can divide by ${n}.`, `${who(rnd)} estimates ${ex([[a, n], x])} with the whole number that is closest to ${S(x)} and that ${n} divides. What is the estimate?`), a * c, [[c, `That is only 1/${n} of ${W}.`], [W, `That is the whole number to use. Now take ${fr(a, n)} of it.`], [(n - a) * c, `That is ${S([n - a, n])} of ${W}.`], [a * (c + 1), `That uses ${W + n}, but ${W} is closer.`], [a * (c - 1), `That uses ${W - n}, but ${W} is closer.`]], `${S(x)} is close to ${W}. ${fr(a, n)} of ${W} is ${a * c}.`);
};
const epBetween: Gen = (rnd, level) => {
  const [A, B] = twoW(rnd, 3, 9), x = mk(A, F(rnd)), y = mk(B, F(rnd)), o = (p: number, q: number) => `${p} and ${q}`;
  return tq(level, form(rnd, `Think of the whole numbers below and above each factor. Between which two numbers is ${ex([x, y])}?`, `Without the exact answer: between which two numbers is ${ex([x, y])}?`), o(A * B, (A + 1) * (B + 1)), shuffled(rnd, [[o((A - 1) * (B - 1), A * B), `Both numbers are greater than ${A} and ${B}, so the product is greater than ${A * B}.`], [o((A + 1) * (B + 1), (A + 2) * (B + 2)), `Both numbers are less than ${A + 1} and ${B + 1}, so the product is less than ${(A + 1) * (B + 1)}.`], [o(A + B, A + B + 2), "That adds the numbers."], [o(A * B * 2, (A + 1) * (B + 1) * 2), "That is twice as much."]] as TCand[]).filter(([t]) => { const [p, q] = t.split(" and ").map(Number); return !(p <= v(mul(x, y)) && v(mul(x, y)) <= q); }), `${A} ${X} ${B} = ${A * B} is too little, and ${A + 1} ${X} ${B + 1} = ${(A + 1) * (B + 1)} is too much.`);
};
const EPS = ["Greater than the exact product", "Less than the exact product", "Equal to the exact product", "Half of the exact product"];
const epSide: Gen = (rnd, level) => {
  const [A, B] = twoW(rnd, 3, 12), up = rnd() < 0.5, x = nearW(rnd, A, !up), y = nearW(rnd, B, !up);
  return tq(level, form(rnd, `${who(rnd)} estimates ${ex([x, y])} with ${A} ${X} ${B}. What do you know about the estimate?`, `Use ${A} ${X} ${B} as an estimate of ${ex([x, y])}. The estimate is ...`), EPS[up ? 0 : 1], EPS.filter((_, i) => i !== (up ? 0 : 1)).map((o): TCand => [o, "Compare each number with its rounded number."]), `${A} is ${up ? "greater" : "less"} than ${S(x)}, and ${B} is ${up ? "greater" : "less"} than ${S(y)}.`);
};
const epCould: Gen = (rnd, level) => {
  const [x, y, A, B] = re((): [R, R, number, number] | undefined => { const [A, B] = twoW(rnd, 3, 9), x = nearW(rnd, A), y = nearW(rnd, B); return small(50)(mul(x, y)) && A + B < A * B * 0.8 ? [x, y, A, B] : undefined; }), p = mul(x, y), E = A * B, fv = (r: R) => Math.abs(v(r) - E) > Math.max(2.5, 0.2 * E);
  return tq(level, form(rnd, `Only one of these can be the exact product of ${S(x)} and ${S(y)}. Use an estimate to find it.`, `Estimate ${ex([x, y])}. Which one of these can be the exact answer?`), S(p), shuffled(rnd, [[add(x, y), "That is close to the sum of the two numbers."], [add(p, K(E)), "That is about twice the estimate."], [add(p, K(A + B)), "That is much too great."], [sub(p, K(Math.ceil(E / 2))), "That is only about half of the estimate."]] as RC[]).filter(([r]) => r[0] > 0 && fv(r)).map(([r, t]): TCand => [S(r), t]), `The product is about ${A} ${X} ${B} = ${E}.`);
};
const epStory: Gen = (rnd, level) => { const [A, B] = twoW(rnd, 3, 12), x = nearW(rnd, A), y = nearW(rnd, B), nm = who(rnd); return num(level, form(rnd, `${nm} needs ${S(x)} minutes for one lap and runs ${S(y)} laps. Round to the nearest whole numbers. About how many minutes does ${nm} run?`, `A train goes ${S(x)} blocks each minute for ${S(y)} minutes. Round to the nearest whole numbers. About how many blocks does it go?`, `A floor is ${S(x)} units long and ${S(y)} units wide. Round to the nearest whole numbers. About how many square units is the floor?`), A * B, epC(A, B, x, y), `${S(x)} is close to ${A}, and ${S(y)} is close to ${B}: ${A} ${X} ${B} = ${A * B}.`); };

// ======================= 8.7.2 mixed numbers, area models =======================
const MM = (rnd: Rnd, ok: (x: R, y: R) => boolean = () => true) => fit((): [R, R] => [side(rnd, [2, 3, 4, 5], 3), side(rnd, [2, 3, 4], 2)], (x, y) => !same(x, y) && ok(x, y));
const amWhy = (x: R, y: R) => `The four parts are ${S(K(wp(x) * wp(y)))}, ${S(mul(K(wp(x)), fp(y)))}, ${S(mul(fp(x), K(wp(y))))} and ${S(mul(fp(x), fp(y)))}. `;
const amRead: Gen = (rnd, level) => { const [x, y] = MM(rnd, (x, y) => small(20)(mul(x, y))); return calc(rnd, level, form(rnd, `Each big square is 1 whole. Use the model to find ${ex([x, y])}.`, `Add the four colored parts of the model. What is ${ex([x, y])}?`) + SF(rnd), [x, y], { pre: amWhy(x, y), extra: grid(x, y, { mode: "parts", top: 1, left: 1 }) }); };
const amPart: Gen = (rnd, level) => {
  const [x, y] = MM(rnd, (x, y) => wp(x) > 1 || x[1] !== y[1]), c = pick(rnd, ["orange", "yellow", "green"].filter((c) => c === "green" || !whole(c === "orange" ? mul(fp(x), K(wp(y))) : mul(K(wp(x)), fp(y))))), P: Record<string, R[]> = { orange: [fp(x), K(wp(y))], yellow: [K(wp(x)), fp(y)], green: [fp(x), fp(y)], blue: [K(wp(x)), K(wp(y))] }, oth = Object.keys(P).filter((k) => k !== c);
  return ans(level, form(rnd, `The model shows ${ex([x, y])}. Each big square is 1 whole. How much is the ${c} part?`, `Each big square of this model of ${ex([x, y])} is 1 whole. Which number is the ${c} part?`) + SF(rnd), mul(...P[c]), [...shuffled(rnd, oth.map((k): RC => [mul(...P[k]), `That is the ${k} part.`])), [mul(x, y), "That is the whole product."]], `The ${c} part is ${S(P[c][0])} wide and ${S(P[c][1])} tall. ${how(P[c])}`, grid(x, y, { mode: "parts", top: 1, left: 1 }));
};
const amEq: Gen = (rnd, level) => {
  const [x, y] = MM(rnd), p = mul(x, y);
  return xq(level, form(rnd, "Each big square is 1 whole. Which multiplication does this model show?", "How wide and how tall is the colored rectangle? Each big square is 1 whole. Which multiplication does it show?"), [x, y], shuffled(rnd, [[[K(wp(x)), y], "The width has a fraction too."], [[x, K(wp(y))], "The height has a fraction too."], [[add(x, K(1)), y], "The rectangle is not that wide."], [[x, add(y, K(1))], "The rectangle is not that tall."], [[fp(x), fp(y)], "That is only the green part."]]), (r) => same(r, p), `It is ${S(x)} wide and ${S(y)} tall.`, grid(x, y, { mode: "parts" }));
};
const four = (x: R, y: R): R[] => [K(wp(x) * wp(y)), mul(K(wp(x)), fp(y)), mul(fp(x), K(wp(y))), mul(fp(x), fp(y))];
const big2 = (rnd: Rnd, lim = 40) => fit((): [R, R] => [M(rnd, 2, 8, [2, 3, 4, 5, 6, 8, 10]), M(rnd, 1, 6, [2, 3, 4, 5, 6, 8])], (x, y) => !same(x, y) && small(lim)(mul(x, y)));
const amSum: Gen = (rnd, level) => {
  const [x, y] = big2(rnd, 40), t = four(x, y), A = mul(x, y);
  return ans(level, form(rnd, `${who(rnd)} cuts a rectangle of ${S(x)} by ${S(y)} units into four parts of ${t.slice(0, 3).map(S).join(", ")} and ${S(t[3])} square units. What is the area of the rectangle, in square units?`, `An area model of ${ex([x, y])} has the parts ${t.slice(0, 3).map(S).join(", ")} and ${S(t[3])}. What is the product?`) + SF(rnd), A, shuffled(rnd, t.map((r, i): RC => [sub(A, r), `The part ${S(r)} was left out${i ? "" : ", the greatest one"}.`])), `${t.map(S).join(" + ")} = ${S(A)}.`);
};
const amMiss: Gen = (rnd, level) => {
  const [x, y] = big2(rnd, 48), t = four(x, y), i = re(() => { const i = int(rnd, 1, 3); return whole(t[i]) ? undefined : i; }), pr = [[wp(x), wp(y)], [wp(x), S(fp(y))], [S(fp(x)), wp(y)], [S(fp(x)), S(fp(y))]][i], L = t.map((r, j) => (j === i ? "___" : S(r)));
  return ans(level, form(rnd, `${ex([x, y])} is cut into four parts: ${L.slice(0, 3).join(", ")} and ${L[3]}. Which part is missing?`, `The four parts of an area model of ${ex([x, y])} are ${L.slice(0, 3).join(", ")} and ${L[3]}. What number goes in the blank?`), t[i], shuffled(rnd, [[fp(x), "That is only the fraction of the first number."], [fp(y), "That is only the fraction of the second number."], [mul(x, y), "That is the whole product."], [add(t[i], [1, den(t[i])]), "That is a little too much."], [mul(fp(x), fp(y)), "That part is there already."]] as RC[]), `The parts come from each whole and each fraction. Missing is ${pr[0]} ${X} ${pr[1]} = ${S(t[i])}.`);
};
const amCells: Gen = (rnd, level) => { const [x, y] = MM(rnd), A = x[0] * y[0], D = x[1] * y[1]; return num(level, form(rnd, `The model shows ${ex([x, y])} = ___/${D}. How many small parts are colored?`, `Each small part is 1/${D} of a big square. ${ex([x, y])} = ___/${D}. What number goes in the blank?`), A, [[D, "That is the number of small parts in one big square."], [D * Math.ceil(v(x)) * Math.ceil(v(y)), "That counts the white parts too."], [x[0] + y[0], "That adds the columns and the rows."], [D * wp(x) * wp(y), "That counts only the blue part."]], `${S(x)} = ${raw(x)} and ${S(y)} = ${raw(y)}: ${x[0]} columns and ${y[0]} rows, ${x[0]} ${X} ${y[0]} = ${A}.`, grid(x, y, { mode: "parts" })); };

// ======================= 8.7.3 mixed numbers, fractions and whole numbers =======================
const mmWhole: Gen = (rnd, level) => { const [k, x] = re((): [number, R] | undefined => { const k = int(rnd, 3, 12), x = M(rnd, 2, 8); return (k * x[0]) % x[1] ? [k, x] : undefined; }), t: R[] = rnd() < 0.5 ? [K(k), x] : [x, K(k)]; return calc(rnd, level, form(rnd, `Multiply: ${ex(t)}.`, `Find the product: ${ex(t)}.`) + SF(rnd), t); };
const mmFrac: Gen = (rnd, level) => { const t = fit((): [R, R] => [F(rnd, N, 2), M(rnd, 1, 6)], (x, y) => small(60)(mul(x, y))), o = rnd() < 0.5 ? t : [t[1], t[0]]; return calc(rnd, level, form(rnd, `Multiply: ${ex(o)}.`, `What is ${S(t[0])} of ${S(t[1])}?`) + SF(rnd), t); };
const mmMix: Gen = (rnd, level) => { const t = big2(rnd, 48); return calc(rnd, level, form(rnd, `Multiply: ${ex(t)}.`, `Write both numbers as fractions greater than 1 and multiply: ${ex(t)}.`) + SF(rnd), t); };
const mmImp: Gen = (rnd, level) => {
  const [x, y] = big2(rnd, 60), [w, [a, n]] = [wp(y), fp(y)];
  return vq(level, form(rnd, `Write the mixed numbers as fractions greater than 1: ${ex([x, y])} = ${raw(x)} ${X} ___. Which fraction goes in the blank?`, `${ex([x, y])} = ${raw(x)} ${X} ___. Which fraction greater than 1 goes in the blank?`), raw(y), [...shuffled(rnd, [[fr(w + a + n, n), `That adds ${w} and ${a} to ${n}.`], [fr(w * a + n, n), `Multiply ${w} by the denominator ${n}, not by the numerator.`], [fr(w * n, n), `The numerator ${a} was not added.`], [fr(y[0], n + 1), `The denominator stays ${n}.`]] as TCand[]), [fr(y[0] + 1, n), "The numerator is one too great."], [fr(y[0] - 1, n), "The numerator is one too small."], [fr(y[0] + 2, n), "The numerator is two too great."]], `${S(y)}: ${w} ${X} ${n} + ${a} = ${y[0]}, so it is ${raw(y)}.`);
};
const mmErr: Gen = (rnd, level) => re(() => { const [x, y] = big2(rnd, 48), t = four(x, y); return did(rnd, level, [x, y], [["Worked it out right", mul(x, y)], ["Left out two of the four parts", add(t[0], t[3])], ["Added the two numbers", add(x, y)], ["Left out both fractions", t[0]]]); });
const mmThree: Gen = (rnd, level) => { const t = fit((): [R, R, R] => [F(rnd, [2, 3, 4, 5, 6, 8, 10]), K(int(rnd, 2, 9)), M(rnd, 1, 4, [2, 3, 4, 5, 6])], (...t) => small(30)(mul(...t))); return calc(rnd, level, form(rnd, `Multiply the three numbers: ${ex(t)}.`, `Find ${ex(t)}. Look for common factors first.`) + SF(rnd), t); };

// ======================= 8.7.4 fractions greater than one, models =======================
const imXY = (rnd: Rnd, lim = 30) => fit((): [R, R] => [side(rnd, [2, 3, 4, 5, 6], 2), rnd() < 0.5 ? F(rnd, [2, 3, 4, 5]) : side(rnd, [2, 3, 4, 5], 2)], (x, y) => small(lim)(mul(x, y)) && !same(x, y));
const imRead: Gen = (rnd, level) => { const [x, y] = imXY(rnd); return calc(rnd, level, form(rnd, `Each big square is 1 whole. Use the model to find ${ex([x, y], raw)}.`, `The blue rectangle shows ${ex([x, y], raw)}, and each big square is 1 whole. What is the product?`) + SF(rnd), [x, y], { f: raw, first: [[[x[0] * y[0], x[1] * y[1] * Math.ceil(v(x)) * Math.ceil(v(y))], "Each big square is 1 whole, not all of them together."]], extra: grid(x, y) }); };
const imName: Gen = (rnd, level) => {
  const [x, y] = imXY(rnd, 60), [a, n] = x;
  return vq(level, form(rnd, "Each big square is 1 whole. How wide is the blue rectangle, as a fraction greater than 1?", "The sides of each big square are 1 unit. Which fraction greater than 1 is the width of the blue rectangle, from left to right?"), raw(x), [...shuffled(rnd, [[fr(a, 2 * n), "Each square is 1 whole, not both together."], [fr(a - n, n), "That is only the part in the second square."], [fr(n, a), "That turns the fraction around."]] as TCand[]), [fr(a + 1, n), `The rectangle is ${a} columns wide, not ${a + 1}.`], [fr(a - 1, n), `The rectangle is ${a} columns wide, not ${a - 1}.`], [fr(a + 2, n), `The rectangle is ${a} columns wide, not ${a + 2}.`]], `One square has ${n} columns, so each is 1/${n}. The rectangle is ${a} columns wide.`, grid(x, y));
};
const imEq: Gen = (rnd, level) => { const [x, y] = imXY(rnd, 60); return eqG(rnd, level, form(rnd, "Each big square is 1 whole. Which multiplication does the blue rectangle show?", "Count the columns and rows in one big square, and then in the blue rectangle. Which multiplication does it show?"), x, y, grid(x, y)); };
const imCells: Gen = (rnd, level) => { const [x, y] = imXY(rnd, 60), A = x[0] * y[0], D = x[1] * y[1]; return num(level, form(rnd, `Use the model to complete the sentence: ${ex([x, y], raw)} = ___/${D}. What number goes in the blank?`, `Each small part is 1/${D}. ${ex([x, y], raw)} = ___/${D}. How many small parts are blue?`), A, [[D, "That is the number of small parts in one big square."], [D * Math.ceil(v(x)) * Math.ceil(v(y)), "That counts the white parts too."], [D * Math.ceil(v(x)) * Math.ceil(v(y)) - A, "That counts the white parts."], [x[0] + y[0], "That adds the columns and the rows."]], `The rectangle has ${x[0]} columns and ${y[0]} ${y[0] === 1 ? "row" : "rows"}: ${x[0]} ${X} ${y[0]} = ${A}.`, grid(x, y)); };
const imMiss: Gen = (rnd, level) => { const [x, y] = fit(() => imXY(rnd, 30), (_, y) => y[0] < y[1]), p = mul(x, y); return miss(level, form(rnd, `The blue rectangle is ${S(p)}. ${raw(x)} ${X} ___ = ${S(p)}. Which fraction goes in the blank?`, `The width is ${raw(x)}. Which height gives the blue part? ${raw(x)} ${X} ___ = ${S(p)}`), y, shuffled(rnd, [[p, "That is the product."], [[y[1] - y[0], y[1]], "That is the height of the white part."], [[y[0], 2 * y[1]], "The height goes up one square only."], [[y[0], x[1]], `One square has ${y[1]} rows, not ${x[1]}.`]] as RC[]), `The rectangle is ${y[0]} of ${y[1]} rows tall. ${how([x, y], raw)}`, grid(x, y)); };
/** k hops of a/n past 1 on at most 24 parts */
const hopM = (rnd: Rnd, T = 24, lo = 2): [number, R, number] => re(() => { const n = pick(rnd, [2, 3, 4, 5, 6]), x = mk(int(rnd, 1, 2), [top(rnd, n), n]), k = int(rnd, lo, 5), t = k * x[0], to = Math.floor(t / n) + 1; return t % n && n * to <= T ? [k, x, to] : undefined; });
const imHops: Gen = (rnd, level) => { const [k, x, to] = hopM(rnd); return calc(rnd, level, form(rnd, `Each hop is ${raw(x)} long, longer than 1. Where do ${k} hops from 0 end?`, `The number line shows ${k} hops of ${raw(x)}. What is ${k} ${X} ${raw(x)}?`) + SF(rnd), [K(k), x], { f: raw, extra: line(x[1], to, { from: 0, hops: k, step: x[0] }) }); };

// ======================= 8.7.5 a mixed number by a whole number, model I: rows of boxes =======================
const rowsM = (rnd: Rnd, ds = [2, 3, 4, 5, 6, 8]): [number, R] => re(() => { const x = side(rnd, ds, 3), k = int(rnd, 2, 4); return (k * x[0]) % x[1] ? [k, x] : undefined; });
const rowP = (k: number, x: R) => grid(x, K(k));
const kxS = (k: number, x: R): RC[] => [[mul(K(k), x), "That is the product."], [add(x, K(1)), "That is one whole too much."], [sub(x, K(1)), "That is one whole too little."], [K(wp(x)), "The fraction is missing."]];
const x1Read: Gen = (rnd, level) => { const [k, x] = rowsM(rnd); return calc(rnd, level, form(rnd, `Each big box is 1 whole, and each row shows ${S(x)}. What is ${k} ${X} ${S(x)}?`, `There are ${k} rows, and each big box is 1 whole. Use the model to find ${k} ${X} ${S(x)}.`) + SF(rnd), [K(k), x], { extra: rowP(k, x) }); };
const x1Eq: Gen = (rnd, level) => {
  const [k, x] = rowsM(rnd, [2, 3, 4, 5]), [a, n] = x;
  return xq(level, form(rnd, "Each big box is 1 whole, and every row shows the same number. Which multiplication does the model show?", "Count the rows, and look at how much is blue in one row. Each big box is 1 whole. Which multiplication is it?"), [K(k), x], shuffled(rnd, [[[K(k + 1), x], `There are ${k} rows, not ${k + 1}.`], [[K(k), fp(x)], "The full boxes are missing."], [[K(k), K(wp(x))], "The part of a box is missing."], [[K(k), add(x, K(1))], `One row has ${wp(x)} full ${wp(x) === 1 ? "box" : "boxes"}, not ${wp(x) + 1}.`], [[K(k), [a, n + 1]], `Each box is cut into ${n} parts, not ${n + 1}.`]]), (r) => same(r, mul(K(k), x)), `${k} rows with ${S(x)} blue in each.`, rowP(k, x));
};
const x1Part: Gen = (rnd, level) => {
  const [k, x] = rowsM(rnd), w = wp(x), f = fp(x);
  return ans(level, form(rnd, `The full boxes make ${k * w}: ${k} ${X} ${S(x)} = ${k * w} + ___. Which number goes in the blank, in simplest form?`, `First take ${k} ${X} ${w} = ${k * w}, then the parts: ${k} ${X} ${S(x)} = ${k * w} + ___. Which number is missing, in simplest form?`), mul(K(k), f), shuffled(rnd, [[f, `That is the part of one row. There are ${k} rows.`], [mul(K(k), x), "That is the whole product."], [[f[0], k * f[1]], `That multiplies the denominator by ${k}.`], [[k * (f[1] - f[0]), f[1]], "That counts the white parts."]] as RC[]), `${k} rows have a part of ${S(f)}. ${how([K(k), f])}`, rowP(k, x));
};
const x1Blank: Gen = (rnd, level) => {
  const [k, x] = re((): [number, R] | undefined => { const k = int(rnd, 3, 12), x = M(rnd, 1, 5, [2, 3, 4, 5, 6, 8]); return (k * x[0]) % x[1] ? [k, x] : undefined; }), T = mul(K(k), x);
  return num(level, form(rnd, `Think of rows with ${S(x)} in each. ___ ${X} ${S(x)} = ${S(T)}. How many rows are there?`, `___ ${X} ${S(x)} = ${S(T)}. What whole number goes in the blank?`), k, [[wp(T) - wp(x), "That subtracts. It is a multiplication."], [Math.floor(v(T) / (wp(x) + 1)), "That is too few."], [wp(T), "That is only the whole number in the product."], [x[0], `That is the numerator of ${raw(x)}.`]], `${S(T)} = ${raw(T)} and ${S(x)} = ${raw(x)}. ${T[0]} ÷ ${x[0]} = ${k}.`);
};
const x1One: Gen = (rnd, level) => {
  const [k, x] = re((): [number, R] | undefined => { const k = int(rnd, 3, 9), x = M(rnd, 1, 6, [2, 3, 4, 5, 6, 8, 9]); return (k * x[0]) % x[1] ? [k, x] : undefined; }), T = mul(K(k), x);
  return miss(level, form(rnd, `${k} equal rows make ${S(T)}. ${k} ${X} ___ = ${S(T)}. Which mixed number goes in the blank?`, `${k} ${X} ___ = ${S(T)}. Which mixed number is in each of the ${k} equal rows?`), x, shuffled(rnd, [[sub(T, K(k)), `That takes ${k} away instead of sharing into ${k} rows.`], ...kxS(k, x).slice(1, 3), [add(x, [1, x[1]]), `${k} ${X} ${S(add(x, [1, x[1]]))} is ${S(mul(K(k), add(x, [1, x[1]])))}.`]] as RC[]), `${S(T)} = ${raw(T)}. In each of ${k} rows: ${T[0]} ÷ ${k} = ${x[0]} parts, ${raw(x)} = ${S(x)}.`);
};
const x1Fill: Gen = (rnd, level) => {
  const [k, x] = re(() => { const t = rowsM(rnd), f = fp(t[1]); return (t[0] * (f[1] - f[0])) % f[1] && 2 * f[0] !== f[1] ? t : undefined; }), f = fp(x), g: R = [f[1] - f[0], f[1]];
  return ans(level, form(rnd, `The model shows ${k} ${X} ${S(x)}. How much more must be blue to make every big box full? Each big box is 1 whole.`, `Each big box is 1 whole. ${k} ${X} ${S(x)} is blue. How much is white?`) + SF(rnd), mul(K(k), g), shuffled(rnd, [[g, `That is the white part of one row. There are ${k} rows.`], [mul(K(k), f), "Those are the blue parts in the last boxes."], [mul(K(k), x), "That is everything that is blue."], [[k * g[0], k * g[1]], "Each big box is 1 whole, not all of them together."]]), `In each row ${S(g)} is white. ${how([K(k), g])}`, rowP(k, x));
};

// ======================= 8.7.6 model II: hops =======================
const hopP = (k: number, x: R, to: number) => line(x[1], to, { from: 0, hops: k, step: x[0] });
const x2Read: Gen = (rnd, level) => { const [k, x, to] = hopM(rnd); return calc(rnd, level, form(rnd, `Each hop on the number line is ${S(x)} long. Where does the last hop end?`, `Each hop is ${S(x)} long. Use the ${k} hops to find ${k} ${X} ${S(x)}.`) + SF(rnd), [K(k), x], { pre: `There are ${k} hops. `, extra: hopP(k, x, to) }); };
const x2Eq: Gen = (rnd, level) => {
  const [k, x, to] = hopM(rnd), [a, n] = x;
  return xq(level, form(rnd, "All the hops are equally long, and longer than 1. Which multiplication do they show?", "Each hop goes past a whole. Count the parts in one hop. Which multiplication do the hops show?"), [K(k), x], shuffled(rnd, [[[K(k + 1), x], `There are ${k} hops, not ${k + 1}.`], [[K(k), fp(x)], "Each hop is longer than 1."], [[K(k), add(x, K(1))], "The hops are not that long."], [[K(k), [a + 1, n]], `Each hop goes over ${a} parts, not ${a + 1}.`], [[K(k), [a - 1, n]], `Each hop goes over ${a} parts, not ${a - 1}.`]]), (r) => same(r, mul(K(k), x)), `${k} hops, each over ${a} parts of 1/${n}: ${chain([raw(x), S(x)])}`, hopP(k, x, to));
};
const x2Imp: Gen = (rnd, level) => {
  const k = int(rnd, 3, 12), x = M(rnd, 2, 9, [3, 4, 5, 6, 7, 8, 9, 10]), [w, [a, n]] = [wp(x), fp(x)];
  return num(level, form(rnd, `Count the small parts in one hop of ${S(x)}: ${k} ${X} ${S(x)} = ${k} ${X} ___/${n}. What number goes in the blank?`, `${k} ${X} ${S(x)} = ${k} ${X} ___/${n}. What number goes in the blank?`), x[0], [[w + a, `That adds ${w} and ${a}.`], [w * n, `The ${a} more parts were not added.`], [w * a, `That multiplies ${w} by ${a}, not by ${n}.`], [w * a + n, `Multiply ${w} by ${n} and add ${a}.`], [k * x[0], "That counts the parts of all the hops."]], `${w} wholes have ${w} ${X} ${n} = ${w * n} parts, and ${a} more ${a === 1 ? "is" : "are"} ${x[0]}.`);
};
const x2How: Gen = (rnd, level) => { const [k, x, to] = hopM(rnd, 24, 3), t = k * x[0]; return num(level, form(rnd, `How many hops of ${S(x)} go from 0 to the red dot?`, `The red dot is at ___ ${X} ${S(x)}. What number goes in the blank?`), k, [[t, `That is the number of small parts. One hop of ${S(x)} is ${x[0]} parts.`], [wp([t, x[1]]), "That is the number of hops of 1."], [x[0], "That is the number of small parts in one hop."]], `The dot is ${t} parts of 1/${x[1]} from 0, and one hop is ${x[0]} parts: ${t} ÷ ${x[0]} = ${k}.`, line(x[1], to, { dot: t })); };
const x2Len: Gen = (rnd, level) => { const [k, x, to] = hopM(rnd), T = mul(K(k), x); return miss(level, form(rnd, `${k} hops of the same length go from 0 to ${S(T)}. How long is each hop?`, `The hops end at ${S(T)}: ${k} ${X} ___ = ${S(T)}. Which mixed number is the length of one hop?`), x, shuffled(rnd, [...kxS(k, x), [add(x, [1, x[1]]), "That is one small part too long."]] as RC[]), `Each hop goes over ${x[0]} parts of 1/${x[1]}: ${chain([raw(x), S(x)])}`, hopP(k, x, to)); };
const x2Next: Gen = (rnd, level) => {
  const [k, x, to] = hopM(rnd), j = re(() => { const j = int(rnd, k + 2, 14); return (j * x[0]) % x[1] ? j : undefined; });
  return calc(rnd, level, form(rnd, `Each hop is ${S(x)} long. You see the first ${k} hops. Where do ${j} hops end?`, `You see ${k} hops of ${S(x)}. The hops go on past the end of the line. What number do ${j} hops reach?`) + SF(rnd), [K(j), x], { first: [[mul(K(k), x), "That is the end of the hops in the picture."], [mul(K(j - k), x), "That counts only the hops you do not see."]], extra: hopP(k, x, to) });
};

// ======================= 8.8.1 and 8.8.2 scaling =======================
/** the size of f × q and why; `f` as written */
const sayQ = (rnd: Rnd, level: Level, q: string, f: R, fs: string, qs: string) => {
  const c = Math.sign(f[0] - f[1]), W = ["Less than", "Equal to", "More than"], sg = ["<", "=", ">"], o = (a: number, b: number) => `${W[a + 1]} ${qs}, as ${fs} ${sg[b + 1]} 1`;
  return tq(level, q, o(c, c), shuffled(rnd, [[-1, -1], [0, 0], [1, 1], [-1, 1], [1, -1]].filter(([a, b]) => a !== c || b !== c)).sort((x, y) => Number(y[1] === c) - Number(x[1] === c)).map(([a, b]): TCand => [o(a, b), b === c ? `${fs} is ${["less than", "equal to", "greater than"][c + 1]} 1, but that does not make the product ${["less", "equal", "greater"][a + 1]}.` : `Compare ${fs} with 1 again.`]), c < 0 ? `${fs} of a number is only a part of it.` : c > 0 ? `${fs} times a number is the whole number and more.` : `${fs} is 1, and 1 times a number is the number itself.`);
};
const imp = (rnd: Rnd): R => { const n = pick(rnd, [3, 4, 5, 6, 7, 8, 9]); return re((): R | undefined => { const t = int(rnd, n + 1, 2 * n - 1); return gcd(t, n) === 1 ? [t, n] : undefined; }); };
const sjSay: Gen = (rnd, level) => { const q = int(rnd, 12, 99), z = rnd(), n = pick(rnd, [3, 4, 5, 6, 7, 8, 9]), f: R = z < 0.45 ? F(rnd, [3, 4, 5, 6, 7, 8, 9]) : z < 0.9 ? imp(rnd) : [n, n]; return sayQ(rnd, level, form(rnd, `Do not multiply. What do you know about ${raw(f)} ${X} ${q}, and why?`, `How big is ${raw(f)} ${X} ${q}? Choose the right reason.`), f, raw(f), String(q)); };
const fs3 = (f: () => R, x: string, t: string): TCand[] => { const o = new Set<string>(); while (o.size < 3) o.add(raw(f())); return [...o].map((r) => [`${r} ${X} ${x}`, `${r} ${t}`]); };
const sjPick: Gen = (rnd, level) => {
  const q = int(rnd, 12, 99), up = rnd() < 0.5, A = up ? imp(rnd) : F(rnd, [3, 4, 5, 6, 7, 8, 9, 10]), bad = up ? () => F(rnd, [3, 4, 5, 6, 7, 8, 9, 10]) : () => imp(rnd);
  return tq(level, form(rnd, `Without multiplying: which product is ${up ? "greater" : "less"} than ${q}?`, `Look only at the fractions. Which product is ${up ? "more" : "less"} than ${q}?`), `${raw(A)} ${X} ${q}`, fs3(bad, String(q), up ? `is less than 1, so the product is less than ${q}.` : `is greater than 1, so the product is greater than ${q}.`), `${raw(A)} is ${up ? "greater" : "less"} than 1.`);
};
const sjSame: Gen = (rnd, level) => { const q = int(rnd, 12, 99), n = int(rnd, 4, 12); return tq(level, form(rnd, `${q} must stay the same: ___ ${X} ${q} = ${q}. Which fraction goes in the blank?`, `Which fraction times ${q} is ${q} again?`), fr(n, n), shuffled(rnd, [[fr(n - 1, n), `${fr(n - 1, n)} is less than 1, so the product is less than ${q}.`], [fr(n + 1, n), `${fr(n + 1, n)} is greater than 1, so the product is greater than ${q}.`], [fr(1, n), `1/${n} makes ${q} much smaller.`], [fr(1, q), `1/${q} ${X} ${q} is 1.`]]), `${fr(n, n)} is 1, and 1 times ${q} is ${q}.`); };
const sjClaim: Gen = (rnd, level) => {
  const q = int(rnd, 12, 60), less = rnd() < 0.5, A = less ? F(rnd, [3, 4, 5, 6, 8, 9, 10]) : imp(rnd), nm = who(rnd), bad = less ? () => imp(rnd) : () => F(rnd, [3, 4, 5, 6, 8, 9, 10]);
  return tq(level, form(rnd, `${nm} says: "When I multiply ${q} by a fraction, the product is always ${less ? "greater" : "less"} than ${q}." Which product shows that ${nm} is wrong?`), `${raw(A)} ${X} ${q}`, fs3(bad, String(q), less ? `is greater than 1, and that product is greater than ${q}, as ${nm} says.` : `is less than 1, and that product is less than ${q}, as ${nm} says.`), `${raw(A)} is ${less ? "less" : "greater"} than 1, so this product is ${less ? "less" : "greater"} than ${q}.`);
};
const ord = (rnd: Rnd, level: Level, q: string, vals: number[], why: string, names = ["A", "B", "C"]) => {
  const good = names.map((x, i): [string, number] => [x, vals[i]]).sort((a, b) => a[1] - b[1]).map(([x]) => x).join(", "), [a, b, c] = names;
  return tq(level, q, good, shuffled(rnd, [[a, b, c], [a, c, b], [b, a, c], [b, c, a], [c, a, b], [c, b, a]].map((p) => p.join(", ")).filter((p) => p !== good)).sort((x, y) => Number(y === good.split(", ").reverse().join(", ")) - Number(x === good.split(", ").reverse().join(", "))).map((p): TCand => [p, p === good.split(", ").reverse().join(", ") ? "That goes from the greatest to the least." : "Compare each factor with 1."]), why);
};
const sjOrder: Gen = (rnd, level) => {
  const q = int(rnd, 12, 60), n = pick(rnd, [4, 5, 6, 7, 8, 9]), fsx = shuffled(rnd, [F(rnd, [3, 4, 5, 6, 8, 9]), [n, n] as R, imp(rnd)]);
  return ord(rnd, level, form(rnd, `A is ${raw(fsx[0])} ${X} ${q}, B is ${raw(fsx[1])} ${X} ${q} and C is ${raw(fsx[2])} ${X} ${q}. Which order goes from the least to the greatest?`, `Put the products in order from the least to the greatest: A = ${raw(fsx[0])} ${X} ${q}, B = ${raw(fsx[1])} ${X} ${q}, C = ${raw(fsx[2])} ${X} ${q}.`), fsx.map(v), "A factor less than 1 makes the product smaller, a factor equal to 1 keeps it, and a factor greater than 1 makes it greater.");
};
const sjFit: Gen = (rnd, level) => {
  const q = 2 * int(rnd, 8, 48), D = [5, 6, 7, 8, 9, 10, 12], A = re(() => { const f = F(rnd, D); return v(f) > 0.5 && v(f) < 1 ? f : undefined; }), lo = re(() => { const f = F(rnd, D); return v(f) < 0.5 ? f : undefined; }), g = imp(rnd), n = pick(rnd, D);
  return tq(level, form(rnd, `___ ${X} ${q} is greater than ${q / 2} and less than ${q}. Which fraction can go in the blank?`, `A fraction times ${q} is between ${q / 2} and ${q}. Which fraction can it be?`), raw(A), shuffled(rnd, [[raw(lo), `${raw(lo)} is less than 1/2, so the product is less than ${q / 2}.`], [raw(g), `${raw(g)} is greater than 1, so the product is greater than ${q}.`], [fr(n, n), `${fr(n, n)} is 1, so the product is ${q}.`]]), `The fraction must be greater than 1/2 and less than 1, and ${raw(A)} is.`);
};
const MX = (rnd: Rnd) => M(rnd, 1, 2, [2, 3, 4, 5, 6, 8]);
const sfSay: Gen = (rnd, level) => { const x = M(rnd, 2, 9, [2, 3, 4, 5, 6, 7, 8]), f = rnd() < 0.5 ? F(rnd, [3, 4, 5, 6, 7, 8, 9]) : MX(rnd); return sayQ(rnd, level, form(rnd, `Do not multiply. What do you know about ${ex([f, x])}, and why?`, `How big is ${ex([f, x])}? Choose the right reason.`), f, S(f), S(x)); };
const sfPick: Gen = (rnd, level) => {
  const x = rnd() < 0.5 ? M(rnd, 2, 9, [2, 3, 4, 5, 6, 7, 8]) : F(rnd, [3, 4, 5, 6, 7, 8, 9], 2), up = rnd() < 0.5, o = (r: R) => `${S(r)} ${X} ${S(x)}`, G = () => MX(rnd), L = () => F(rnd, [3, 4, 5, 6, 7, 8, 9, 10]), A = up ? G() : L(), bad = re(() => { const b = [1, 2, 3].map(() => (up ? L() : G())); return new Set(b.map(S)).size === 3 ? b : undefined; });
  return tq(level, form(rnd, `Without multiplying: which product is ${up ? "greater" : "less"} than ${S(x)}?`, `Compare the first factor with 1. Which product is ${up ? "more" : "less"} than ${S(x)}?`), o(A), bad.map((r): TCand => [o(r), `${S(r)} is ${up ? "less" : "greater"} than 1, so the product is ${up ? "less" : "greater"} than ${S(x)}.`]), `${S(A)} is ${up ? "greater" : "less"} than 1.`);
};
const sfBetween: Gen = (rnd, level) => {
  const [x, y] = fit((): [R, R] => [M(rnd, 1, 4, [2, 3, 4, 5, 6, 8]), F(rnd, [3, 4, 5, 6, 7, 8, 9], 2)], (x, y) => !same(mul(x, y), [1, 1]));
  return tq(level, form(rnd, `One factor is greater than 1, the other is less than 1. How big is ${ex([x, y])}?`, `What is true about ${ex([x, y])}, without multiplying?`), `Between ${S(y)} and ${S(x)}`, shuffled(rnd, [[`Between ${S(x)} and ${Math.floor(x[0] / x[1]) + 1}`, `${S(y)} is less than 1, so the product is less than ${S(x)}.`], [`Between 0 and ${S(y)}`, `${S(x)} is greater than 1, so the product is greater than ${S(y)}.`], [`Equal to ${S(x)}`, `Only 1 times ${S(x)} is equal to ${S(x)}.`]]), `${S(y)} makes ${S(x)} smaller, and ${S(x)} makes ${S(y)} greater.`);
};
const sfFactor: Gen = (rnd, level) => {
  const x = rnd() < 0.5 ? F(rnd, [3, 4, 5, 6, 7, 8, 9], 2) : M(rnd, 2, 6, [2, 3, 4, 5, 6, 8]), up = rnd() < 0.5, n = pick(rnd, [4, 5, 6, 7, 8, 9]), G = MX(rnd), g2 = imp(rnd), l1 = F(rnd, [3, 4, 5, 6, 8, 9, 10]), l2 = re(() => { const f = F(rnd, [3, 4, 5, 6, 8, 9, 10]); return same(f, l1) ? undefined : f; }), A = up ? G : l1;
  if (same(G, g2)) return sfFactor(rnd, level);
  return tq(level, form(rnd, `___ ${X} ${S(x)} is ${up ? "greater" : "less"} than ${S(x)}. Which number can go in the blank?`, `Which factor makes ${S(x)} ${up ? "greater" : "smaller"}? ___ ${X} ${S(x)}`), S(A), shuffled(rnd, [[fr(n, n), `${fr(n, n)} is 1, so the product stays ${S(x)}.`], ...(up ? [l1, l2] : [G, g2]).map((r): TCand => [up ? S(r) : r === G ? S(r) : raw(r), `That factor is ${up ? "less" : "greater"} than 1, so the product is ${up ? "less" : "greater"} than ${S(x)}.`])] as TCand[]), `${S(A)} is ${up ? "greater" : "less"} than 1.`);
};
const sfOrder: Gen = (rnd, level) => {
  const [f, g] = re((): [R, R] | undefined => { const h = () => (rnd() < 0.5 ? F(rnd, [3, 4, 5, 6, 8]) : MX(rnd)), f = h(), g = h(); return Math.abs(v(f) - v(g)) > 0.15 ? [f, g] : undefined; }), [w, adj, a, b] = pick(rnd, [["Tower", "tall", "shortest", "tallest"], ["Rope", "long", "shortest", "longest"], ["Box", "heavy", "lightest", "heaviest"]]);
  return ord(rnd, level, form(rnd, `${w} B is ${S(f)} times as ${adj} as ${w} A. ${w} C is ${S(g)} times as ${adj} as ${w} A. Which order goes from the ${a} to the ${b}?`), [1, v(f), v(g)], `${w} A is 1 times itself. Compare ${S(f)} and ${S(g)} with 1.`);
};
const sfOne: Gen = (rnd, level) => { const t = fit((): [R, R] => (rnd() < 0.5 ? [F(rnd, [3, 4, 5, 6, 8]), MX(rnd)] : [MX(rnd), F(rnd, [3, 4, 5, 6, 8])]), (x, y) => small(40)(mul(x, y))), nm = who(rnd); return calc(rnd, level, form(rnd, `${nm} multiplies a number by ${S(t[0])} and then by ${S(t[1])}. Which one factor gives the same result?`, `A drawing is made ${S(t[0])} times as wide and then ${S(t[1])} times as wide as that. How many times as wide as at the start is it now?`) + SF(rnd), t); };

// ======================= 8.9.1 and 8.9.2 stories with mixed numbers (Metric and US) =======================
const MD = () => (US ? [2, 3, 4, 6, 8] : [2, 4, 5, 10]);
const mm2 = (rnd: Rnd, a: number, b: number, c: number, d: number, lim = 40) => fit((): [R, R] => [M(rnd, a, b, MD()), M(rnd, c, d, MD())], (x, y) => small(lim)(mul(x, y)) && !same(x, y));
const xwHike: Gen = (rnd, level) => { const [x, y] = US ? mm2(rnd, 2, 3, 1, 4) : mm2(rnd, 3, 5, 1, 4), nm = who(rnd); return calc(rnd, level, form(rnd, `${nm} hikes ${S(x)} ${km()}s each hour. How many ${km()}s does ${nm} hike in ${S(y)} hours?`, `A pump moves ${S(x)} ${u("liter", "gallon")}s of water each minute. How many ${u("liter", "gallon")}s does it move in ${S(y)} minutes?`) + SF(rnd), [y, x]); };
const xwArea: Gen = (rnd, level) => { const [x, y] = fit(() => (US ? mm2(rnd, 4, 9, 2, 6) : mm2(rnd, 3, 7, 1, 5)), (x, y) => v(x) > v(y)); return calc(rnd, level, form(rnd, `A garden is ${S(x)} ${mt()}s long and ${S(y)} ${mt()}s wide. What is its area in ${sq(mt())}?`, `A carpet is ${S(x)} ${mt()}s by ${S(y)} ${mt()}s. How many ${sq(mt())} does it cover?`) + SF(rnd), [x, y], { first: [[mul(K(2), add(x, y)), "That is the perimeter, the way around."]] }); };
const xwTimes: Gen = (rnd, level) => { const [x, y] = mm2(rnd, US ? 3 : 2, US ? 9 : 6, 1, 3); return calc(rnd, level, form(rnd, `A blue ribbon is ${S(x)} ${mt()}s long. A red ribbon is ${S(y)} times as long. How many ${mt()}s long is the red ribbon?`, `A cat weighs ${S(x)} ${kg()}s. A dog weighs ${S(y)} times as much. How many ${kg()}s does the dog weigh?`) + SF(rnd), [y, x]); };
const xwWeek: Gen = (rnd, level) => {
  const [x, y, k, s, A] = re((): [R, R, number, R, R] | undefined => { const [x, y] = [M(rnd, 1, US ? 4 : 6, MD()), M(rnd, 1, US ? 4 : 6, MD())], k = int(rnd, 3, 8), s = add(x, y), A = mul(K(k), s); return x[1] !== y[1] && !whole(s) && small(20)(A) ? [x, y, k, s, A] : undefined; }), nm = who(rnd);
  return ans(level, form(rnd, `${nm} runs ${S(x)} ${km()}s every Monday and ${S(y)} ${km()}s every Friday. How many ${km()}s does ${nm} run in ${k} weeks?`, `A farmer feeds the horses ${S(x)} ${kg()}s of hay in the morning and ${S(y)} ${kg()}s in the evening. How many ${kg()}s is that in ${k} days?`) + SF(rnd), A, shuffled(rnd, [[s, `That is only once. Now multiply by ${k}.`], [add(mul(K(k), x), y), `${S(y)} must be multiplied by ${k} too.`], [mul(K(k), x), `The ${S(y)} was left out.`], [add(x, mul(K(k), y)), `${S(x)} must be multiplied by ${k} too.`]] as RC[]), `${S(x)} + ${S(y)} = ${S(s)}. ${how([K(k), red(s)])}`);
};
const xwRoll: Gen = (rnd, level) => {
  const [T, k, x, A] = re((): [number, number, R, R] | undefined => { const T = int(rnd, US ? 15 : 10, US ? 40 : 30), k = int(rnd, 3, 8), x = M(rnd, 1, 4, MD()), A = sub(K(T), mul(K(k), x)); return v(A) > 0.4 && v(A) < 12 && !whole(A) ? [T, k, x, A] : undefined; }), p = mul(K(k), x), nm = who(rnd);
  return ans(level, form(rnd, `A roll of wire is ${T} ${mt()}s long. ${nm} cuts off ${k} pieces of ${S(x)} ${mt()}s each. How many ${mt()}s are left?`, `A tank holds ${T} ${u("liter", "gallon")}s of water. ${nm} fills ${k} cans with ${S(x)} ${u("liter", "gallon")}s each. How many ${u("liter", "gallon")}s are still in the tank?`) + SF(rnd), A, shuffled(rnd, [[p, "That is what was taken, not what is left."], [sub(K(T), x), `That takes only one of the ${k} away.`], [sub(K(T), add(K(k * wp(x)), fp(x))), `The fraction must be multiplied by ${k} too.`], [add(A, K(1)), "That is one whole too much: rename a whole to subtract."]] as RC[]), `${k} ${X} ${S(x)} = ${S(p)}, and ${T} − ${S(p)} = ${S(A)}.`);
};
const xwMore: Gen = (rnd, level) => {
  const [x, y, A] = re((): [R, R, R] | undefined => { const [x, y] = mm2(rnd, US ? 3 : 2, US ? 9 : 6, 1, 3), A = sub(mul(x, y), x); return small(40)(A) ? [x, y, A] : undefined; }), p = mul(x, y);
  return ans(level, form(rnd, `A puppy weighs ${S(x)} ${kg()}s. Its mother weighs ${S(y)} times as much. How many ${kg()}s more does the mother weigh?`, `A path by the river is ${S(x)} ${km()}s long. A path in the hills is ${S(y)} times as long. How many ${km()}s longer is the path in the hills?`) + SF(rnd), A, shuffled(rnd, [[p, `That is the greater amount. Take ${S(x)} away from it.`], [y, `${S(y)} tells how many times as much, not how much more.`], [add(p, x), "That adds. The question asks for the difference."], [add(x, y), "That adds the two numbers."]] as RC[]), `${ex([y, x])} = ${S(p)}, and ${S(p)} − ${S(x)} = ${S(A)}.`);
};
const ING = (): [string, string, string][] => (US ? [["bread", "flour", "cup"], ["soup", "water", "cup"], ["rice pudding", "milk", "cup"], ["stew", "beans", "pound"]] : [["bread", "flour", "kilogram"], ["soup", "water", "liter"], ["rice pudding", "milk", "liter"], ["stew", "beans", "kilogram"]]);
const RD = () => (US ? [2, 3, 4] : [2, 4, 5, 10]);
const kM = (rnd: Rnd, lo: number, hi: number, w = 3): [number, R] => re(() => { const k = int(rnd, lo, hi), x = M(rnd, 1, US ? w + 2 : w, RD()); return (k * x[0]) % x[1] ? [k, x] : undefined; });
const rcBatch: Gen = (rnd, level) => { const [k, x] = kM(rnd, 3, 9), [d, i, un] = pick(rnd, ING()); return calc(rnd, level, form(rnd, `One batch of ${d} needs ${S(x)} ${un}s of ${i}. How many ${un}s of ${i} do ${k} batches need?`, `A cook uses ${S(x)} ${un}s of ${i} for one pan of ${d} and makes ${k} pans. How many ${un}s of ${i} is that?`) + SF(rnd), [K(k), x]); };
const rcPart: Gen = (rnd, level) => { const t = fit((): [R, R] => [F(rnd, [2, 3, 4, 5]), M(rnd, 1, 5, RD())], (a, b) => small(24)(mul(a, b))), [d, i, un] = pick(rnd, ING()), nm = who(rnd); return calc(rnd, level, form(rnd, `A recipe for ${d} needs ${S(t[1])} ${un}s of ${i}. ${nm} makes only ${S(t[0])} of the recipe. How many ${un}s of ${i} does ${nm} need?`, `${nm} makes ${S(t[0])} of a recipe for ${d}. The full recipe has ${S(t[1])} ${un}s of ${i}. How many ${un}s are in the smaller one?`) + SF(rnd), t); };
const rcMix: Gen = (rnd, level) => { const t = fit((): [R, R] => [M(rnd, 1, 4, [2, 3, 4]), M(rnd, 1, 4, RD())], (a, b) => small(24)(mul(a, b)) && !same(a, b)), [d, i, un] = pick(rnd, ING()), nm = who(rnd); return calc(rnd, level, form(rnd, `A recipe for ${d} needs ${S(t[1])} ${un}s of ${i}. ${nm} makes ${S(t[0])} times the recipe for a party. How many ${un}s of ${i} does ${nm} need?`, `For a school fair, ${nm} makes ${S(t[0])} times a recipe for ${d} that has ${S(t[1])} ${un}s of ${i}. How many ${un}s of ${i} is that?`) + SF(rnd), t); };
const rcTwoI: Gen = (rnd, level) => {
  const [k, x, y, s, A] = re((): [number, R, R, R, R] | undefined => { const k = int(rnd, 3, 8), x = M(rnd, 1, 3, RD()), y = F(rnd, RD()), s = add(x, y), A = mul(K(k), s); return x[1] !== y[1] && !whole(s) && !whole(A) ? [k, x, y, s, A] : undefined; }), un = u("liter", "cup");
  return ans(level, form(rnd, `One jug of punch has ${S(x)} ${un}s of orange juice and ${S(y)} ${un} of apple juice. How many ${un}s of juice are in ${k} jugs?`, `For one pot of soup you need ${S(x)} ${un}s of water and ${S(y)} ${un} of milk. How many ${un}s of water and milk do ${k} pots need together?`) + SF(rnd), A, shuffled(rnd, [[s, `That is only one. Now multiply by ${k}.`], [add(mul(K(k), x), y), `${S(y)} must be multiplied by ${k} too.`], [mul(K(k), x), `The ${S(y)} ${un} was left out.`], [add(x, mul(K(k), y)), `${S(x)} must be multiplied by ${k} too.`]] as RC[]), `${S(x)} + ${S(y)} = ${S(s)}. ${how([K(k), red(s)])}`);
};
const rcPeople: Gen = (rnd, level) => {
  const [p, q, x, A] = re((): [number, number, R, R] | undefined => { const p = pick(rnd, [2, 3, 4, 5, 6, 8]), q = int(rnd, p + 1, 24), x = M(rnd, 1, 4, RD()), f: R = [q, p], A = mul(f, x); return !whole(f) && den(f) <= 4 && small(24)(A) ? [p, q, x, A] : undefined; }), f: R = [q, p], [d, i, un] = pick(rnd, ING());
  return ans(level, form(rnd, `A recipe for ${p} people needs ${S(x)} ${un}s of ${i}. How many ${un}s of ${i} do ${q} people need?`, `${S(x)} ${un}s of ${i} make ${d} for ${p} people. How many ${un}s of ${i} are needed for ${q} people?`) + SF(rnd), A, shuffled(rnd, [[mul(K(q), x), `That is as if ${S(x)} ${un}s were for one person.`], [add(x, K(q - p)), `That adds ${q - p}, one ${un} for each new person.`], [mul(f, K(wp(x))), "That leaves out the fraction."], [mul(K(wp(f)), x), `${q} people are ${S(f)} times ${p} people, not ${wp(f)} times.`]] as RC[]), `${q} is ${S(f)} times ${p}. ${how([red(f), x])}`);
};
const rcLeft: Gen = (rnd, level) => {
  const [T, k, x, A] = re((): [R, number, R, R] | undefined => { const T = M(rnd, 8, US ? 24 : 18, RD()), k = int(rnd, 3, 8), x = M(rnd, 1, 3, RD()), A = sub(T, mul(K(k), x)); return v(A) > 0.2 && v(A) < 8 && small(20)(A) ? [T, k, x, A] : undefined; }), p = mul(K(k), x), [d, i, un] = pick(rnd, ING()), nm = who(rnd);
  return ans(level, form(rnd, `${nm} has ${S(T)} ${un}s of ${i} and makes ${k} pans of ${d} with ${S(x)} ${un}s in each. How many ${un}s of ${i} are left?`, `A kitchen has ${S(T)} ${un}s of ${i}. ${k} batches of ${d} take ${S(x)} ${un}s each. How many ${un}s of ${i} are left?`) + SF(rnd), A, shuffled(rnd, [[p, "That is what was used, not what is left."], [sub(T, x), `That takes only one of the ${k} away.`], [sub(T, add(K(k * wp(x)), fp(x))), `The fraction must be multiplied by ${k} too.`], [add(T, p), "That adds instead of subtracting."]] as RC[]), `${k} ${X} ${S(x)} = ${S(p)}, and ${S(T)} − ${S(p)} = ${S(A)}.`);
};

const T8 = {
  um: Q6(umLine, umEq, umMore, umStrip, umDot, umTog), cm: Q6(cmPick, cmRead, cmHops, cmTell, cmWrong, cmOne), qm: Q6(qmLine, qmK, qmFrac, qmUnit, qmWhite, qmSwap),
  mu: Q6(seq(true, true), seq(true, false), nth(true), which(true), muNot, muUnit), mf: Q6(seq(false, true), seq(false, false), nth(false), which(false), mfOf, mfTwo),
  ar: Q6(arOf, arPart, arRead, arWhite, arMore, arAll), fo: Q6(foBig, foTime, foDiff, foAll, foRest, foThen), nl: Q6(nlHop, nlGo, nlEq, nlDot, nlBetween, nlLeft),
  m1: Q6(m1Easy, m1Same, m1Div, m1Blank, m1Three, m1Err), m2: Q6(m2Big, m2More, m2Then, m2Par, m2Both, m2Most), mw: Q6(mwRep, mwSave, mwDays, mwBook, mwCmp, mwRope),
  ug: Q6(ugRead, ugEq, ugCut, ugCake, ugMiss, ugMost), fg: Q6(fgRead, fgEq, fgCells, fgPlan, fgMiss, fgOnly),
  ff: Q6(ffEasy, ffOf, ffCross, ffErr, ffThree, ffPar), fw: Q6(fwPart, fwDist, fwLeft, fwNot, fwThree, fwCount), b1: Q6(b1F, b1N, b1D, b1T, b1S, b1W), b2: Q6(b2N, b2D, b2Pair, b2Both, b2Three, b2Sum),
  ua: Q6(uaTile, uaCount, uaExpr, uaTiles, uaPast, uaSq), ma: Q6(maRect, maSq, maStrip, maPart, maDiff, maCut), rc: Q6(rcA, rcWhich, rcSide, rcTwo, rcPeri, rcAround),
  ep: Q6(epWhole, epStory, epBetween, epSide, epCould, epComp), am: Q6(amRead, amEq, amPart, amCells, amSum, amMiss), mm: Q6(mmWhole, mmFrac, mmImp, mmMix, mmThree, mmErr),
  im: Q6(imName, imEq, imRead, imCells, imMiss, imHops), x1: Q6(x1Read, x1Eq, x1Part, x1Blank, x1One, x1Fill), x2: Q6(x2Read, x2Eq, x2How, x2Imp, x2Len, x2Next),
  sj: Q6(sjSay, sjPick, sjSame, sjClaim, sjOrder, sjFit), sf: Q6(sfPick, sfSay, sfFactor, sfBetween, sfOrder, sfOne),
  xw: Q6(xwHike, xwTimes, xwArea, xwWeek, xwRoll, xwMore), re: Q6(rcBatch, rcPart, rcMix, rcTwoI, rcLeft, rcPeople),
};
const IM: Record<keyof typeof T8, IntroPart[]> = {
  um: I("Groups of a unit fraction", "A whole number times a unit fraction counts equal parts. 15 times 1/11 is 15 parts of 1/11, so 15/11. On a number line that is 15 hops, each 1/11 long. On strips, 11 parts fill one strip and 4 more parts are on the next: 1 4/11. The size of the parts stays the same; only their number grows. To see how many hops go to a whole number, count 11 for each whole. If the line has smaller parts, first find how many of them make one hop.", "30 hops of 1/13 end at 30/13, that is 2 4/13."),
  cm: I("What a model must show", "A model of a multiplication shows two things: how many groups, and how much is in each group. For 4 times 3/13 you need 4 groups, and each group has 3 parts of 1/13. On a strip every group has its own color. On a number line every group is one hop from 0. A model with the same total but other groups shows another multiplication. To find a mistake, check the number of groups first and then the parts in one group. All parts together are the product: 12 parts of 1/13.", "5 groups of 2/11 are 5 colors with 2 parts each."),
  qm: I("Models and equations", "Read an equation from a model step by step. The first number is the number of groups or hops. The fraction is one group. The product is everything together. For 5 times 4/11 there are 5 groups with 4 parts, 20 parts of 1/11: 20/11, or 1 9/11. If the number of groups is missing, count how many groups fit. If the fraction is missing, look at one group only, not at all of them. The same product can come from other groups: 20 parts are also 10 groups of 2/11.", "6 times 3/13 is 18 times 1/13: 18/13, or 1 5/13."),
  mu: I("Count by a unit fraction", "The multiples of 1/11 are 1/11, 2/11, 3/11 and so on: every step adds one part. The 15th multiple is 15 times 1/11, 15/11 or 1 4/11. With other denominators the numbers are often written in simplest form, and then the denominators change: 11/22 looks like one half. Write all of them with the same denominator again to see the steps. A number is a multiple of a unit fraction if it can be written with that denominator. To find which multiple it is, look at its numerator then.", "2 5/11 is 27/11, the 27th multiple of 1/11."),
  mf: I("Count by a fraction", "The multiples of 3/11 are 3/11, 6/11, 9/11, 1 1/11: every step adds 3/11. The 8th multiple is 8 times 3/11: 24/11, or 2 2/11. To find which multiple a number is, write it as one fraction and count the groups: 2 2/11 is 24/11, and 24 parts are 8 groups of 3 parts. If you know a multiple and its place, share the parts equally to find the fraction. Then you can find every other multiple of it. A sum in simplest form can hide the steps, so go back to the same denominator.", "The 5th multiple of 4/13 is 20/13, or 1 7/13."),
  ar: I("A fraction of an array", "The denominator tells you into how many equal parts all the counters are shared. The numerator tells you how many of these parts you take. In an array with 11 equal rows, one row is 1/11 of the counters, and 4 rows are 4/11 of them. So first find one part by dividing, then multiply by the numerator. What is not colored is the rest: 7/11. If you see only 4/11 of an array, share these counters into 4 rows; 11 such rows are the whole array.", "132 counters in 11 rows: one row has 12, so 5/11 of them are 60."),
  fo: I("A fraction of a number", "To find a fraction of a number, divide by the denominator and multiply by the numerator. 4/11 of 660: 660 divided by 11 is 60, and 4 times 60 is 240. To go back from a part to the whole number, do the opposite: if 4/11 of a number is 240, one part is 60, and 11 parts are 660. For the rest, take all the parts away from the whole number. For a part of a part, work in two steps and use the result of the first step in the second one. An hour has 60 minutes, a day 24 hours.", "3/13 of 390 is 3 times 30, and that is 90."),
  nl: I("A part of the way", "3/11 times 5 means 3 of 11 equal hops on the way from 0 to 5. The 11 hops share the 5 wholes, so one hop is 5 divided by 11: 5/11. Three hops are 15/11, or 1 4/11. The product is less than 5, because you go only a part of the way. What is left to 5 is the other 8 hops. To find which part of the way a point is, count how many hops lead to it and how many hops there are in all. The whole numbers next to a product show where to look for it.", "One of 13 equal hops to 4 is 4/13, and 5 hops are 1 7/13."),
  m1: I("Multiply and simplify", "A fraction times a whole number: multiply the numerator, keep the denominator. 7/11 times 9 is 63/11, or 5 8/11. You can change the order: 9 times 7/11 is 7 times 9/11. If the whole number and the denominator have a common factor, divide both by it first; the product stays the same, and the numbers are smaller. 5/22 times 8 is 5/11 times 4. With three factors do one step after the other. If the whole number is missing, write the product as one fraction and divide its numerator.", "5/22 times 8 is 40/22, or 1 9/11."),
  m2: I("More than one operation", "Without parentheses, multiply first and then add or subtract. 5 times 4/11 plus 3/22 is 40/22 and 3/22: 1 21/22. With parentheses, do them first; the number in front multiplies everything inside. To compare products, work out each one, or ask how close the fraction is to 1. If both sides of an equals sign have a product, work out the side you know first. Then ask which part of the other whole number it is: 6 of 22 is 3/11.", "4/11 times 33 is 12, and 12 of 26 is 6/13."),
  mw: I("Which numbers to multiply", "Equal groups mean multiply: 9 bags with 4/11 of a unit each are 36/11. A part of an amount means multiply too: 4/11 of $220 is $80. Then read the question again. What is still missing? Take the part away from the whole. How much more? Take one product away from the other. If something comes only once, add it after multiplying. If you know a part and want the rest, find one part first by dividing, then multiply by the parts that are left.", "36/11 is 3 3/11."),
  ug: I("A part of a part", "1/11 times 1/13 is one eleventh of one thirteenth. Cut a square into 11 columns and 13 rows: there are 143 equal small parts. One column and one row overlap in exactly one part, so the product is 1/143. You multiply the denominators, because the rows cut every column. The product of two unit fractions is smaller than both of them. More parts mean smaller parts. If one denominator is missing, ask which number times the one you know makes the denominator of the product.", "1/11 of 1/12 of a cake is 1/132 of the cake."),
  fg: I("The overlap is the product", "For 3/11 times 4/13, cut a square into 11 columns and 13 rows, 143 parts. Shade 3 columns in one color and 4 rows in another. Where both colors meet there are 3 times 4 parts, so 12 parts, and the product is 12/143. You multiply the numerators for the parts in the overlap and the denominators for all the parts. The part with only one color is what is left of it without the overlap. If one fraction is missing, look at the rows or the columns again.", "5/11 times 2/13 is 10/143."),
  ff: I("Multiply two fractions", "Multiply the numerators, multiply the denominators, then simplify. 3/11 times 5/6 is 15/66, or 5/22. You can simplify before you multiply: divide a numerator and a denominator by their common factor, also across the two fractions. Here 3 and 6 are divided by 3: 1/11 times 5/2. You do not need a common denominator, and you never add the denominators. Three fractions work the same way. Parentheses come first. A part of a part is less than the part, so check that your product is small enough.", "4/13 of 5/8 is 20/104, or 5/26."),
  fw: I("Stories with a part of a part", "If a story takes a fraction of something that is already a fraction, multiply. 5/11 of a yard is grass, and 2/3 of the grass is dry: 2/3 of 5/11 is 10/33 of the yard. Ask: a part of what? Part of the grass, or part of the whole yard? For the part that is not dry, take the other part of the grass first, 1/3 of 5/11: 5/33. If there is a third fraction, multiply once more. If the story gives a whole number of people or things, take one fraction after the other.", "3/13 of 2/11 is 6/143."),
  b1: I("Find the missing factor", "In a product of fractions the numerators are multiplied and the denominators are multiplied. So 3/11 times a fraction is 12/143 if 3 times its numerator is 12 and 11 times its denominator is 143: the fraction is 4/13. If the product was simplified, this does not work at once. Then write the product with a greater numerator and denominator first. 3/11 times what is 2/11? Write 2/11 as 6/33: the fraction is 2/3 of a whole. Check by multiplying again.", "4/13 times 2/11 is 8/143."),
  b2: I("Harder missing numbers", "First find out what the missing factor must give. If both sides have a product, work out the side you know. If something is added, take it away first. If there are three factors, multiply the two you know. Then compare: the product may be in simplest form, so write it with other numbers until the numerator and the denominator fit. 3/11 times what is 6/55? 3 times 2 is 6 and 11 times 5 is 55. Test every answer: put it in the blank and multiply.", "2/13 times 3/11 is 6/143, and so is 3/13 times 2/11."),
  ua: I("Area with fraction sides", "A square with sides of 1 unit has an area of 1 square unit. Cut it into 11 columns and 13 rows, and every small rectangle is 1/143 of a square unit. A rectangle that is 5/11 unit wide and 4/13 unit tall covers 5 times 4 of them: 20/143 of a square unit. So the area is width times height, as with whole numbers. If a side is longer than 1 unit, the rectangle goes on into the next square, but each square is still 1 square unit. To count tiles, count how many fit across and down.", "8/11 by 2/13 is 16 small rectangles of 1/143."),
  ma: I("Area in real life", "Area is length times width, also with fractions. A sheet that is 7/11 long and 5/13 wide in the same unit has an area of 35/143 square units. Both sides must be in the same unit, and the area is in square units. A square has equal sides, so multiply the side by itself. For a part of an area, multiply once more. To compare two areas, or to find what is left after a piece is cut out, find both areas first and then subtract. Do not mix it up with the perimeter, the way around.", "2/11 times 2/11 is 4/121."),
  rc: I("Areas and missing sides", "The area of a rectangle is one side times the other. If the area and one side are known, find the fraction that gives the area: 3/11 times a side is 6/143, so the side is 2/13. For the perimeter you need both sides: add them and take the sum two times. The perimeter of a square is four times its side, so one side is a fourth of it. Two rectangles with the same height that stand side by side are one longer rectangle: add their widths, then multiply.", "A square with a side of 3/11 has an area of 9/121."),
  ep: I("Estimate a product", "Round each mixed number to the nearest whole number and multiply. 21 1/13 is close to 21, and 19 12/13 is close to 20: about 420. If both numbers were rounded up, the estimate is too great; if both were rounded down, it is too small. The exact product lies between the product of the lower whole numbers and the product of the upper ones. For a fraction of a number, choose a whole number close by that the denominator divides. An estimate shows at once which answer cannot be right.", "20 12/13 times 30 1/13 is about 21 times 30."),
  am: I("Four parts of a rectangle", "For 2 1/11 times 1 3/13, draw a rectangle that is 2 1/11 wide and 1 3/13 tall. Cut each side into its whole number and its fraction. Now there are four parts: 2 times 1, 2 times 3/13, 1/11 times 1, and 1/11 times 3/13. The product is the sum of all four parts, not only the first and the last one. You can also count small parts: 23 columns and 16 rows, each part 1/143 of a square. If one part is missing, ask which whole or fraction was not used yet.", "The parts are 2, 6/13, 1/11 and 3/143."),
  mm: I("Turn mixed numbers into fractions", "Write every mixed number as a fraction greater than 1: whole number times denominator, plus numerator. 2 3/11 is 25/11. A whole number is a fraction with the denominator 1. Then multiply numerators and denominators, simplify, and write a mixed number again. 2 3/11 times 2/5 is 25/11 times 2/5: 50/55, or 10/11. Common factors make the work easier. If you multiply only the wholes and only the fractions, two parts are lost. Estimate first to notice such a mistake.", "3 times 4 2/13 is 3 times 54/13: 162/13, or 12 6/13."),
  im: I("Fractions greater than 1", "A fraction greater than 1 has more parts than one whole. 14/11 is one whole and 3 parts. In an area model each big square is 1 whole. Cut every square into the same columns and rows. For 14/11 times 2/13 the rectangle is 14 columns wide, into the second square, and 2 rows tall: 28 parts. Each part is 1/143 of one square, so the product is 28/143. Never count all the squares as one whole. On a number line, a hop of 14/11 goes past the first whole number.", "3 hops of 14/11 end at 42/11, or 3 9/11."),
  x1: I("Rows of a mixed number", "Draw 1 2/11 as one full box and 2 parts of the next one. For 4 times 1 2/11 draw four such rows. Count the full boxes: 4. Count the parts: 4 times 2 parts are 8 parts of 1/11. Together that is 4 8/11. So you multiply the whole number and the fraction, and add. If the parts make more than one box, trade them for a whole. If the number of rows or the number in one row is missing, write everything in small parts and divide. The white parts show how much is missing to full boxes.", "3 rows of 2 5/13 are 6 and 15/13: 7 2/13."),
  x2: I("Hops longer than 1", "A hop of 1 3/11 goes over one whole and 3 more parts: 14 parts of 1/11. Four hops are 4 times 14 parts, 56/11, or 5 1/11. To find how many hops lead to a point, count the small parts to the point and divide by the parts in one hop. To find the length of a hop, divide the parts by the number of hops. If you know one hop, you know where any number of hops ends, also outside of the picture. Whole number times denominator plus numerator gives the parts in one hop.", "5 hops of 2 1/13 are 135/13, or 10 5/13."),
  sj: I("Greater, less or the same?", "You can compare a product with a number without multiplying. Look at the other factor. If it is less than 1, you take only a part, and the product is less than the number: 9/11 times 200 is less than 200. If it is greater than 1, you get the number and more: 13/11 times 200 is greater than 200. If it is equal to 1, like 11/11, nothing changes. So multiplying does not always make a number greater. A factor greater than one half gives more than half of the number.", "13/11 times 200 is more than 200, because 13/11 is more than 1."),
  sf: I("Scaling fractions", "The same rule works for every number: a factor less than 1 makes it smaller, a factor greater than 1 makes it greater, and a factor equal to 1 keeps it. 5/13 times 3 1/11 is less than 3 1/11. 1 5/13 times 3 1/11 is more than 3 1/11. If one factor is greater than 1 and the other less than 1, the product is between them. To put things in order, compare every factor with 1 and with each other. Two scalings one after the other are one scaling: multiply the two factors.", "10/11 times 2 1/5 is 2, so both together make a number 2 times as great."),
  xw: I("Mixed numbers in stories", "Equal amounts each hour, each week or each piece: multiply. Times as long, times as heavy: multiply. Length and width: multiply for the area. Estimate first with whole numbers. Then turn the mixed numbers into fractions and multiply: 2 3/11 times 1 1/5 is 25/11 times 6/5, 150/55, or 2 8/11. Read the question once more. If it asks what is left or how much more, there is one step to go: subtract. If two amounts come again and again, add them first and then multiply.", "3 times 1 4/11 is 3 12/11, or 4 1/11."),
  re: I("Change a recipe", "To cook more or less than a recipe, multiply every amount by the same number. Three batches: times 3. Half as much and a little more: times a fraction. For a recipe for some people, ask how many times as many people will come: 26 people are 2 times 13 people. 2 3/11 of a unit two times is 4 6/11. If two amounts are in one batch, add them first. If you want to know what is left, take what you used away from what you had. Write the amount in simplest form.", "5/11 of 2 1/5 units is 1 unit."),
};
const usQuiz = (quiz: GkChapter["quiz"]): GkChapter["quiz"] => (rnd) => { US = true; try { return quiz(rnd); } finally { US = false; } };
let J = 0; // small strides through the seed: many questions here try numbers until they fit
const CH = (id: string, k: keyof typeof T8): GkChapter => { J = (J % 10) + 1; return C(id, IM[k], noBan(IM[k], by(J, T8[k]))); };
const CU = (id: string, k: keyof typeof T8): GkChapter => { const c = CH(id, k); return { ...c, us: { intro: c.intro, quiz: C(id, c.intro, usQuiz(noBan(c.intro, by(J + 3, T8[k])))).quiz } }; };
export const CHAPTERS: GkChapter[] = [
  CH("8.1.1", "um"), CH("8.1.2", "cm"), CH("8.1.3", "qm"), CH("8.1.4", "mu"), CH("8.1.5", "mf"),
  CH("8.2.1", "ar"), CH("8.2.2", "fo"), CH("8.2.3", "nl"),
  CH("8.3.1", "m1"), CH("8.3.2", "m2"), CU("8.3.3", "mw"),
  CH("8.4.1", "ug"), CH("8.4.2", "fg"),
  CH("8.5.1", "ff"), CU("8.5.2", "fw"), CH("8.5.3", "b1"), CH("8.5.4", "b2"),
  CH("8.6.1", "ua"), CU("8.6.2", "ma"), CH("8.6.3", "rc"),
  CH("8.7.1", "ep"), CH("8.7.2", "am"), CH("8.7.3", "mm"), CH("8.7.4", "im"), CH("8.7.5", "x1"), CH("8.7.6", "x2"),
  CH("8.8.1", "sj"), CH("8.8.2", "sf"),
  CU("8.9.1", "xw"), CU("8.9.2", "re"),
];
