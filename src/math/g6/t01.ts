// Math mode M9, Grade 6 Topic 1
// ==== Topic 1: Use Positive Rational Numbers (Common Core 6.NS.A.1, 6.NS.B.2, 6.NS.B.3). Grade 5 works with decimals to
// thousandths (Topics 2, 4 and 6), multiplies fractions and mixed numbers (Topic 8), divides with unit fractions (Topic 9)
// and, in Topic 17, a whole number by a fraction with a whole quotient, or a fraction by a whole number. Topic 1 goes on:
// decimals past a thousand and to ten-thousandths, products and quotients of any two decimals, powers of decimals and
// fractions, the point when zeros at the end are dropped, quotients rounded to hundredths, fractions with large
// denominators, division of any fraction or mixed number by another (hops, strips, what part of the divisor fits, the whole
// from a part), estimates with the reason why they are too great or too small, and stories with two to four steps that mix
// decimals and fractions. 1.1.3, 1.2.3, 1.3.3, 1.5.2, 1.5.4, 1.6.2 and 1.7.1 have units: Metric (centimeters, meters,
// kilometers, kilograms, liters) and US (inches, yards, miles, pounds, gallons), each with its own numbers. Introductions
// write the operations in words, with numbers past the questions' ranges. ====
import { type GkChapter, int, pick, type Rnd, shuffled } from "../gk";
import type { IntroPart, Level, Question } from "../course";
import { alt, am, ans, calc, cm, D, dAdd, type DC, dd, den, dF, div, dMul, type Dn, dq, dSlips, dSub, dWhy, fAdd, fMul, form, frac, fSub, gcd, type Gen, grid, how, I, inv, isWhole, K, line, makers, many, md, mixed, mq, nm, nq, one, prime, Q6, quot, type R, raw, type RC, re, red, S, SF, sh, sup, type TCand, tq, two, u, usd, val, vq, W, who, X } from "./shared";

// ---- decimals ----
/** with p places after the point: fix([13, 1], 3) → "1.300" */
const fix = ([n, q]: Dn, p: number) => { const s = String(n * 10 ** (p - q)).padStart(p + 1, "0"); return p ? `${cm(Number(s.slice(0, -p)))}.${s.slice(-p)}` : cm(Number(s)); };
/** cut after p places */
const cut = ([n, q]: Dn, p: number): Dn => (q > p ? [Math.floor(n / 10 ** (q - p)), p] : [n, q]);
/** rounded to 10^k: k = 1 tens, 0 ones, -1 tenths */
const rd = ([n, q]: Dn, k: number): Dn => { const e = q + k; return e <= 0 ? [n, q] : nm([Math.round(n / 10 ** e), -k]); };
const num = ([n, q]: Dn) => n / 10 ** q;
const tms = (a: Dn, b: Dn) => `${dF(a)} ${X} ${dF(b)}`;
/** shifted points: one place each way, then two */
const pt = (p: Dn): DC[] => [[sh(p, 1), "The decimal point is one place too far to the right."], [sh(p, -1), "The decimal point is one place too far to the left."], [sh(p, 2), "The decimal point is two places too far to the right."], [sh(p, -2), "The decimal point is two places too far to the left."]];
/** a product worked out: whole numbers first, then the places */
const pw = (a: Dn, b: Dn) => { const x = nm(a), y = nm(b), k = x[1] + y[1]; return k ? `${cm(x[0])} ${X} ${cm(y[0])} = ${cm(x[0] * y[0])}, and the factors have ${k} decimal place${k === 1 ? "" : "s"} in all: ${dF(dMul(a, b))}.` : `${tms(a, b)} = ${dF(dMul(a, b))}.`; };
/** the row of the tens written without its zero */
const row = (a: Dn, b: Dn): DC => { const o = b[0] % 10, t = Math.floor(b[0] / 10) % 10, h = Math.floor(b[0] / 100); return [nm([a[0] * (h * 100 + t + o), a[1] + b[1]]), "The row of the tens digit needs its zero."]; };
const lost = (s: Dn): DC[] => [[dSub(s, W(1)), "That is 1 too little: one regrouping was forgotten."], [dAdd(s, [1, 1]), "That is 0.1 too much: check the tenths."], [dAdd(s, W(1)), "That is 1 too much: check the ones."]];

// ======================= 1.1.1 add and subtract decimals =======================
const aSum: Gen = (r, l) => {
  const a = dd(r, 1000, 6000, 1), b = dd(r, 60, 900, 3), s = dAdd(a, b);
  return dq(l, form(r, `What is ${dF(a)} + ${dF(b)}?`, `Find the sum of ${dF(a)} and ${dF(b)}.`), s, [[nm([a[0] + b[0], 3]), "Line up the decimal points, not the last digits."], [nm([a[0] + b[0], 1]), "Line up the decimal points, not the last digits."], ...lost(s)], `Write ${dF(a)} as ${fix(a, 3)} and line up the points.`);
};
/** b's places past a's are only brought down */
const down = (a: Dn, b: Dn) => { const t = cut(b, a[1]); return dAdd(dSub(a, t), dSub(b, t)); };
const aSub: Gen = (r, l) => {
  const p = int(r, 3, 4), a: Dn = r() < 0.5 ? W(int(r, 201, 950)) : dd(r, 90, 900, 1), b = dd(r, 8, 80, p), s = dSub(a, b);
  return dq(l, form(r, `What is ${dF(a)} − ${dF(b)}?`, `Take ${dF(b)} away from ${dF(a)}. What is left?`), s, [[down(a, b), `The last digits of ${dF(b)} were only brought down.`], [dAdd(a, b), "That adds the two numbers."], ...lost(s)], `Write ${dF(a)} as ${fix(a, p)}, then regroup.`);
};
const aThree: Gen = (r, l) => {
  const a = dd(r, 200, 900, 2), b = dd(r, 20, 95, 3), c = dd(r, 100, 190, 1), s = dSub(dAdd(a, b), c);
  return dq(l, form(r, `What is ${dF(a)} + ${dF(b)} − ${dF(c)}?`, `Work from left to right: ${dF(a)} + ${dF(b)} − ${dF(c)}.`), s, [[dAdd(dAdd(a, b), c), "The last number is subtracted, not added."], [dSub(a, dAdd(b, c)), `${dF(b)} is added, not subtracted.`], [dSub(a, c), `${dF(b)} was left out.`]], `${dF(a)} + ${dF(b)} = ${dF(dAdd(a, b))}. Then subtract ${dF(c)}.`);
};
const aMiss: Gen = (r, l) => {
  const b = dd(r, 20, 90, 3), c = dd(r, 100, 400, 1), ask = (e: string) => form(r, `Which number is missing? ${e}`, `Find the missing number: ${e}`);
  if (r() < 0.5) { const s = dAdd(b, c); return dq(l, ask(`___ − ${dF(b)} = ${dF(c)}`), s, [[dSub(c, b), "Go back the other way: add, do not subtract."], [nm([b[0] + c[0], 3]), "Line up the decimal points."], ...lost(s)], `Add: ${dF(c)} + ${dF(b)} = ${dF(s)}.`); }
  const s = dSub(c, b);
  return dq(l, ask(`${dF(c)} − ___ = ${dF(b)}`), s, [[dAdd(c, b), "The missing number is less than the first one."], [down(c, b), `The last digits of ${dF(b)} were only brought down.`], ...lost(s)], `Subtract: ${dF(c)} − ${dF(b)} = ${dF(s)}.`);
};
const aPar: Gen = (r, l) => {
  const a = dd(r, 200, 700, 1), b = dd(r, 60, 98, 2), c = dd(r, 5, 50, 3), plus = r() < 0.5, i = plus ? dAdd(b, c) : dSub(b, c), s = dSub(a, i), z = plus ? dAdd(dSub(a, b), c) : dSub(dSub(a, b), c);
  return dq(l, form(r, `What is ${dF(a)} − (${dF(b)} ${plus ? "+" : "−"} ${dF(c)})?`, `Find the value of ${dF(a)} − (${dF(b)} ${plus ? "+" : "−"} ${dF(c)}).`), s, [[z, "The parentheses come first."], [dSub(a, b), `${dF(c)} was left out.`], [i, "That is only the value in the parentheses."], ...lost(s)], `In the parentheses: ${dF(i)}. Then ${dF(a)} − ${dF(i)} = ${dF(s)}.`);
};
/** each column: the smaller digit from the larger */
const col = (a: Dn, b: Dn, p: number): Dn => { const f = (d: Dn) => String(d[0] * 10 ** (p - d[1])).padStart(8, "0"), x = f(a), y = f(b); return nm([Number([...x].map((k, i) => Math.abs(Number(k) - Number(y[i]))).join("")), p]); };
const aErr: Gen = (r, l) => {
  const [a, b, z] = re(() => { const a = dd(r, 200, 900, 1), b = dd(r, 21, 95, 2), z = [nm([a[0] - b[0], 1]), down(a, b), dAdd(a, b), col(a, b, 2)], all = [...z, dSub(a, b)].map(num); return a[0] > b[0] && all.every((v, i) => v > 0 && all.indexOf(v) === i) ? ([a, b, z] as const) : undefined; });
  const i = int(r, 0, 3), T = ["The points are not lined up", "A digit is only brought down", "It adds instead", "Smaller digits from larger"];
  return tq(l, form(r, `${who(r)} writes ${dF(a)} − ${dF(b)} = ${dF(z[i])}. What is the mistake?`, `This is wrong: ${dF(a)} − ${dF(b)} = ${dF(z[i])}. What went wrong?`), T[i], shuffled(r, [0, 1, 2, 3].filter((j) => j !== i)).map((j): TCand => [T[j], `That mistake would give ${dF(z[j])}.`]), `The right difference is ${dF(dSub(a, b))}.`);
};

// ======================= 1.1.2 multiply with decimals =======================
const mBig: Gen = (r, l) => {
  const a = dd(r, 11, 39, 2), b = dd(r, 1.2, 4.9, int(r, 1, 2)), p = dMul(a, b);
  return dq(l, form(r, `What is ${tms(a, b)}?`, `Multiply: ${tms(a, b)}.`), p, [row(a, b), pt(p)[0], pt(p)[1], [dAdd(a, b), "That adds the factors."]], pw(a, b));
};
const mSmall: Gen = (r, l) => {
  const a: Dn = [re(() => { const n = int(r, 12, 98); return n % 10 ? n : undefined; }), 3], b: Dn = r() < 0.5 ? [int(r, 3, 9), 1] : [re(() => { const n = int(r, 12, 48); return n % 10 ? n : undefined; }), 2], p = dMul(a, b);
  return dq(l, form(r, `What is ${tms(a, b)}? Mind the zeros.`, `Find the product of ${dF(a)} and ${dF(b)}.`), p, pt(p), pw(a, b), {}, false);
};
const mSame: Gen = (r, l) => {
  const a = dd(r, 2.1, 9.8, 1), b: Dn = [re(() => { const n = int(r, 12, 98); return n % 10 ? n : undefined; }), 3], i = pick(r, [1, 2]), t = i === 1 ? "10" : "100";
  return tq(l, form(r, `Which product has the same value as ${tms(a, b)}?`, `${tms(a, b)} is as much as which other product?`), tms(sh(a, i), sh(b, -i)), shuffled(r, [[tms(sh(a, i), sh(b, i)), `Both factors are ${t} times as great.`], [tms(sh(a, i), b), `Only the first factor changed: ${t} times too much.`], [tms(sh(a, -i), b), "Only the first factor changed, so the product is too small."], [tms(a, sh(b, i)), `Only the second factor changed: ${t} times too much.`]] as TCand[]), `One factor times ${t}, the other divided by ${t}: the product stays the same.`);
};
const mExp: Gen = (r, l) => {
  const a = dd(r, 3.1, 9.8, 1), b = dd(r, 1.2, 2.9, 2), c = dd(r, 2.1, 6.8, 1), k = int(r, 0, 2);
  const [e, s, z, zt, why] = ([[`(${dF(a)} + ${dF(b)}) ${X} ${dF(c)}`, dMul(dAdd(a, b), c), dAdd(a, dMul(b, c)), "The parentheses come first.", `${dF(a)} + ${dF(b)} = ${dF(dAdd(a, b))}. Then multiply by ${dF(c)}.`],
    [`${dF(a)} + ${dF(b)} ${X} ${dF(c)}`, dAdd(a, dMul(b, c)), dMul(dAdd(a, b), c), "Multiply before you add.", `First ${tms(b, c)} = ${dF(dMul(b, c))}. Then add ${dF(a)}.`],
    [`${dF(a)} ${X} (${dF(c)} − ${dF(b)})`, dMul(a, dSub(c, b)), dSub(dMul(a, c), b), "The parentheses come first.", `${dF(c)} − ${dF(b)} = ${dF(dSub(c, b))}. Then multiply by ${dF(a)}.`]] as [string, Dn, Dn, string, string][])[c[0] > b[0] / 10 + 4 ? k : k % 2];
  return dq(l, form(r, `What is the value of ${e}?`, `Work out ${e}.`), s, [[z, zt], pt(s)[0], pt(s)[1]], why);
};
const mPow: Gen = (r, l) => {
  const three = r() < 0.5, b: Dn = three ? pick(r, [[2, 1], [3, 1], [4, 1], [5, 1], [6, 1], [7, 1], [3, 2], [12, 1]] as Dn[]) : [re(() => { const n = int(r, 13, 35); return n % 10 ? n : undefined; }), pick(r, [1, 2])], e = three ? 3 : 2, p = three ? dMul(dMul(b, b), b) : dMul(b, b);
  return dq(l, form(r, `What is ${dF(b)}${sup(e)}?`, `Find the value of the power ${dF(b)}${sup(e)}.`), p, [[dMul(b, W(e)), `The exponent ${e} is not a factor.`], pt(p)[0], pt(p)[1], ...(three ? [[dMul(b, b), "That is only two factors."] as DC] : [])], `${Array(e).fill(dF(b)).join(` ${X} `)}: the factors have ${b[1] * e} decimal places in all.`, {}, false);
};
const mLess: Gen = (r, l) => {
  const lo = () => dd(r, 0.2, 0.95, int(r, 1, 2)), hi = () => dd(r, 1.1, 6.9, int(r, 1, 2)), less = r() < 0.5, mix = "One factor is less than 1 and one is greater, so the product lies between them.";
  const good = less ? tms(lo(), lo()) : tms(hi(), hi()), bad = less ? tms(hi(), hi()) : tms(lo(), lo());
  return tq(l, form(r, `Which product is ${less ? "less" : "greater"} than both of its factors?`, `Do not multiply. In which is the product ${less ? "less" : "greater"} than each factor?`), good, shuffled(r, [[tms(lo(), hi()), mix], [tms(hi(), lo()), mix], [bad, `Both factors are ${less ? "greater" : "less"} than 1, so the product is ${less ? "greater" : "less"} than each.`]] as TCand[]), `Both factors are ${less ? "less" : "greater"} than 1.`);
};

// ======================= 1.1.3 word problems =======================
const cents = (d: Dn) => nm(d)[1] <= 2;
const wPrice: Gen = (r, l) => {
  const [p, w] = re(() => { const p: Dn = [int(r, u(30, 25), u(95, 80)) * 20, 2], w: Dn = [int(r, 21, 75) * 5, 2]; return p[0] % 100 && w[0] % 10 && cents(dMul(p, w)) ? [p, w] : undefined; }), t = dMul(p, w), a = who(r);
  return mq(l, form(r, `Cheese costs ${usd(p)} a ${one("kg")}. How much do ${am(dF(w), "kg")} cost?`, `${a} buys ${am(dF(w), "kg")} of nuts. One ${one("kg")} costs ${usd(p)}. How much does ${a} pay?`), t, [[dMul(p, W(Math.floor(num(w)))), `That is the price of only ${Math.floor(num(w))} whole ${many("kg")}.`], [dAdd(p, w), "Multiply the price by the weight; do not add."], [sh(t, 1), "The decimal point is one place too far to the right."]], `${usd(p)} ${X} ${dF(w)} = ${usd(t)}.`);
};
const wRun: Gen = (r, l) => {
  const a = who(r), k = int(r, 3, 6), d = dd(r, u(3.2, 2.1), u(9.8, 6.4), 1), e = dd(r, u(10.1, 7.1), u(16, 11), 2), t = dAdd(dMul(d, W(k)), e);
  return dq(l, form(r, `${a} runs ${am(dF(d), "km")} on each of ${k} days and ${am(dF(e), "km")} on the last day. How many ${many("km")} is that in all?`, `${a} rides ${am(dF(d), "km")} a day for ${k} days, and then ${am(dF(e), "km")} on the weekend. What is the whole distance in ${many("km")}?`), t, [[dAdd(d, e), `The first distance comes ${k} times.`], [dMul(d, W(k)), `The last ${dF(e)} is missing.`], [dMul(dAdd(d, e), W(k)), `The last ${dF(e)} comes only once.`]], `${k} ${X} ${dF(d)} = ${dF(dMul(d, W(k)))}. Then add ${dF(e)}.`);
};
const wChange: Gen = (r, l) => {
  const a = who(r), [i, j, p, q, b] = re(() => { const i = int(r, 2, 5), j = int(r, 2, 4), p = md(r, 2, 9), q = md(r, 3, 12), t = num(dAdd(dMul(p, W(i)), dMul(q, W(j)))), b = t < 47 ? 50 : 100; return i !== j && t > 22 && t < 97 ? [i, j, p, q, b] as const : undefined; }), t = dAdd(dMul(p, W(i)), dMul(q, W(j))), s = dSub(W(b), t);
  return mq(l, form(r, `${a} buys ${i} pens for ${usd(p)} each and ${j} notebooks for ${usd(q)} each, and pays with $${b}. How much change does ${a} get?`, `${i} drinks cost ${usd(p)} each and ${j} sandwiches ${usd(q)} each. ${a} pays for all with $${b}. How much money comes back?`), s, [[t, "That is the cost, not the change."], [dSub(W(b), dAdd(p, q)), "That counts only one of each."], [dSub(W(b), dMul(p, W(i))), "That pays only for the first kind."]], `The cost is ${usd(dMul(p, W(i)))} + ${usd(dMul(q, W(j)))} = ${usd(t)}, and ${usd(W(b))} − ${usd(t)} = ${usd(s)}.`);
};
const wGrow: Gen = (r, l) => {
  const up = r() < 0.5, k = int(r, 6, 14), g = dd(r, u(1.1, 0.4), u(2.6, 1.3), 2), h = up ? dd(r, u(20, 8), u(60, 24), 1) : dd(r, u(41, 21), u(70, 36), 1), t = up ? dAdd(h, dMul(g, W(k))) : dSub(h, dMul(g, W(k)));
  return dq(l, up ? form(r, `A sunflower is ${am(dF(h), "cm")} tall and grows ${am(dF(g), "cm")} a day. How many ${many("cm")} tall is it after ${k} days?`, `A bamboo plant ${am(dF(h), "cm")} tall grows ${am(dF(g), "cm")} each day. What is its height in ${many("cm")} after ${k} days?`) : `The snow is ${am(dF(h), "cm")} deep and melts by ${am(dF(g), "cm")} a day. How many ${many("cm")} are left after ${k} days?`, t, [[up ? dAdd(h, g) : dSub(h, g), "That is after one day."], [dMul(g, W(k)), "That is only the change."], [up ? dSub(h, dMul(g, W(k))) : dAdd(h, dMul(g, W(k))), up ? "It grows, so add the change." : "The snow melts, so subtract the change."]], `${k} ${X} ${dF(g)} = ${dF(dMul(g, W(k)))}. Then ${up ? "add it to" : "subtract it from"} ${dF(h)}.`);
};
const wOver: Gen = (r, l) => {
  const a = who(r), p: Dn = [int(r, 32, 68) * 40, 2], n = int(r, 6, 8), e: Dn = pick(r, [[15, 1], [25, 1], [2, 0], [3, 0], [35, 1]] as Dn[]), h = dAdd(W(n), e), m: Dn = [15, 1], ex = dMul(dMul(p, m), e), t = dAdd(dMul(p, W(n)), ex);
  return mq(l, form(r, `${a} earns ${usd(p)} an hour. After ${n} hours, every hour pays 1.5 times as much. How much does ${a} earn in ${dF(h)} hours?`, `A job pays ${usd(p)} an hour for the first ${n} hours, and 1.5 times that for each hour after them. How much do ${dF(h)} hours pay?`), t, [[dMul(p, h), `The hours after hour ${n} pay more.`], [dMul(dMul(p, m), h), `Only the hours after hour ${n} pay 1.5 times as much.`], [dMul(p, W(n)), `That is only the first ${n} hours.`]], `${n} hours pay ${usd(dMul(p, W(n)))}, and ${dF(e)} more at ${usd(dMul(p, m))} pay ${usd(ex)}.`);
};
const wArea: Gen = (r, l) => {
  const L = dd(r, u(8.2, 9.1), u(14.8, 15.9), 1), B = dd(r, u(5.1, 6.2), u(7.9, 8.8), 1), a = dd(r, 2.1, 4.8, 1), b = dd(r, 1.2, 3.4, 1), s = dSub(dMul(L, B), dMul(a, b));
  return dq(l, form(r, `A garden is ${dF(L)} by ${am(dF(B), "m")}, with a pond of ${dF(a)} by ${am(dF(b), "m")} in it. How many square ${many("m")} are left for plants?`, `A floor measures ${dF(L)} by ${am(dF(B), "m")}. A rug of ${dF(a)} by ${am(dF(b), "m")} lies on it. How many square ${many("m")} of the floor are not covered?`), s, [[dMul(L, B), "That is the whole area."], [dMul(dSub(L, a), dSub(B, b)), "Subtract the areas, not the sides."], [dAdd(dMul(L, B), dMul(a, b)), "The smaller area is taken away, not added."]], `${tms(L, B)} = ${dF(dMul(L, B))} and ${tms(a, b)} = ${dF(dMul(a, b))}. Subtract them.`);
};

// ======================= 1.1.4 multiply decimals using grids =======================
const EACH = "Each big square is 1 whole.";
const T = (k: number): Dn => nm([k, 1]), H = (k: number): Dn => nm([k, 2]);
const g2 = (r: Rnd): [number, number] => re(() => { const a = int(r, 12, r() < 0.4 ? 28 : 19), b = int(r, 12, 18); return a % 10 && b % 10 && a % 10 !== b % 10 ? [a, b] : undefined; });
const gridOf = (a: number, b: number, parts = false) => grid([a, 10], [b, 10], { mode: parts ? "parts" : "mix" });
const gBad = (a: number, b: number): DC[] => [[H(Math.floor(a / 10) * 100 + (a % 10) * (b % 10)), "That leaves out the two parts beside and below the whole squares."], [H(Math.floor(a / 10) * 100), "That counts only the whole squares."], [H(a * 10), "That counts only the upper squares."]];
const gProd: Gen = (r, l) => {
  const [a, b] = g2(r);
  return dq(l, form(r, `${EACH} The green part shows ${tms(T(a), T(b))}. What is the product?`, `${EACH} Use the green part: what is ${tms(T(a), T(b))}?`), H(a * b), [...shuffled(r, gBad(a, b)), pt(H(a * b))[0]], `${a} columns ${X} ${b} rows are ${a * b} hundredths.`, gridOf(a, b));
};
const gWhich: Gen = (r, l) => {
  const [a, b] = g2(r);
  return tq(l, form(r, `${EACH} Which product does the green part show?`, `${EACH} The green part belongs to which multiplication?`), tms(T(a), T(b)), shuffled(r, [[tms(T(a), T(b % 10)), "The green part goes on below the first whole square."], [tms(T(a % 10), T(b)), "The green part begins with a whole square."], [tms(H(a), T(b)), "One column is a tenth, not a hundredth."], [tms(T(a), T(b + 10)), "Count the whole squares down again."]] as TCand[]), `The green part is ${a} tenths wide and ${b} tenths tall.`, gridOf(a, b));
};
const gPart: Gen = (r, l) => {
  const [a, b] = g2(r), w = Math.floor(a / 10), x = a % 10, y = b % 10, i = int(r, 0, 2), n = [x * 10, w * y * 10, x * y][i], c = ["orange", "yellow", "green"][i];
  return dq(l, form(r, `${EACH} The colored rectangle shows ${tms(T(a), T(b))}. How much is its ${c} part?`, `The parts together are ${tms(T(a), T(b))}, and each big square is 1 whole. What is the value of the ${c} part?`), H(n), [...[x * 10, w * y * 10, x * y].filter((k) => k !== n).map((k): DC => [H(k), "That is a part of another color."]), [H(w * 100), "That is the blue part."], [T(n), "One small square is a hundredth."]], [`It is ${dF(T(x))} wide and 1 tall.`, `It is ${w} wide and ${dF(T(y))} tall.`, `It is ${dF(T(x))} wide and ${dF(T(y))} tall.`][i], gridOf(a, b, true));
};
const gMiss: Gen = (r, l) => {
  const [a, b] = g2(r), p = H(a * b);
  return dq(l, `${EACH} ${form(r, `Which number is missing? ${dF(T(a))} ${X} ___ = ${dF(p)}`, `Find the other side of the green part: ${dF(T(a))} ${X} ___ = ${dF(p)}`)}`, T(b), [[dSub(p, T(a)), "That subtracts, but the blank is a factor."], [T(b % 10), "The green part is more than one square tall."], [W(b), "One row is a tenth of a whole."], [T(b + 10), "Count the whole squares down again."]], `The green part is ${b} rows tall: ${dF(T(b))}.`, gridOf(a, b));
};
const gSplit: Gen = (r, l) => {
  const [a, b] = g2(r), w = Math.floor(a / 10), x = a % 10, y = b % 10, j = (...n: Dn[]) => n.map(dF).join(" + "), A = W(w), B = T(x), C = T(w * y), E = H(x * y);
  return tq(l, form(r, `The four colored parts show ${tms(T(a), T(b))}. Which sum gives the product?`, `Which sum adds up the four parts of ${tms(T(a), T(b))}?`), j(A, B, C, E), shuffled(r, [[j(A, B, C, T(x * y)), `${dF(T(x))} ${X} ${dF(T(y))} is ${dF(E)}: tenths of tenths are hundredths.`], [j(A, E), "Two of the four parts are missing."], ...(x * y === 10 ? [] : [[j(A, B, C, T(1)), "The green part is a product, not one column."]]), [j(A, B, C), "The green part in the corner is missing."]] as TCand[]), "Add the blue, the orange, the yellow and the green part.", gridOf(a, b, true));
};
const gNo: Gen = (r, l) => {
  const a = re(() => { const n = int(r, 21, 48); return n % 10 ? n : undefined; }), b = re(() => { const n = int(r, 13, 39); return n % 10 && n !== a ? n : undefined; }), w = Math.floor(a / 10), z = Math.floor(b / 10);
  return nq(l, form(r, `On grids of small squares, 100 to a whole, a rectangle is ${dF(T(a))} wide and ${dF(T(b))} tall. How many small squares does it cover?`, `Each whole is cut into 100 small squares. How many small squares show ${tms(T(a), T(b))}?`), a * b, [[a * 10 + b * 10, "That adds the sides; multiply them."], [w * z * 100 + (a % 10) * (b % 10), "Two of the four parts are missing."], [w * z * 100, "That counts only the whole squares."], [a * b * 10, "One small square is a tenth of a tenth."]], `${a} columns ${X} ${b} rows = ${cm(a * b)} small squares, or ${dF(H(a * b))}.`);
};

// ======================= 1.1.5 where does the decimal point go? =======================
/** two whole numbers whose product does not end in 0 */
const nn = (r: Rnd): [number, number, number] => re(() => { const a = int(r, 123, 987), b = int(r, 14, 98); return a % 10 && (a * b) % 10 && b % 10 ? [a, b, a * b] : undefined; });
const pInt: Gen = (r, l) => {
  const [a, b, n] = nn(r), [x, y] = pick(r, [[2, 1], [1, 2], [2, 2], [3, 1]] as [number, number][]), A: Dn = [a, x], B: Dn = [b, y], p: Dn = [n, x + y];
  return dq(l, form(r, `${cm(a)} ${X} ${b} = ${cm(n)}. What is ${tms(A, B)}?`, `You know that ${cm(a)} ${X} ${b} = ${cm(n)}. Use it to find ${tms(A, B)}.`), p, pt(p), `The factors have ${x} and ${y} decimal places, ${x + y} in all.`, {}, false);
};
const pZero: Gen = (r, l) => {
  const [A, B, p] = re(() => { const A = dd(r, 2, 60, int(r, 1, 2)), B = dd(r, 1.2, 9.8, int(r, 1, 2)), p = dMul(A, B); return p[1] > 0 && A[1] + B[1] - p[1] === 1 + (p[0] % 7 === 0 ? 1 : 0) && p[0] > 100 ? [A, B, p] : undefined; }), naive: Dn = [p[0], A[1] + B[1]];
  return dq(l, form(r, `The digits of ${tms(A, B)} are ${[...String(p[0])].join(", ")}, with no zeros at the end. What is the product?`, `Someone multiplied ${tms(A, B)}, dropped the zeros at the end and had these digits left: ${[...String(p[0])].join(", ")}. What is the product?`), p, [[naive, "The dropped zeros count as decimal places too."], ...pt(p)], `Estimate: about ${cm(Math.round(num(A)))} ${X} ${Math.round(num(B))} = ${cm(Math.round(num(A)) * Math.round(num(B)))}. So the point must give ${dF(p)}.`, {}, false);
};
const pMiss: Gen = (r, l) => {
  const [a, b, n] = nn(r), x = int(r, 1, 2), y = int(r, 1, 3), A: Dn = [a, x], B: Dn = [b, y], p: Dn = [n, x + y];
  return dq(l, form(r, `${cm(a)} ${X} ${b} = ${cm(n)}. Which number is missing? ${dF(A)} ${X} ___ = ${dF(p)}`, `Use ${cm(a)} ${X} ${b} = ${cm(n)} to find the missing factor: ${dF(A)} ${X} ___ = ${dF(p)}`), B, pt(B), `The product has ${x + y} decimal places and ${dF(A)} has ${x}, so ${y} ${y === 1 ? "is" : "are"} left for the other factor.`, {}, false);
};
const pHow: Gen = (r, l) => {
  const [A, B, p, k] = re(() => { const A = dd(r, 0.02, 9, int(r, 1, 3)), B = dd(r, 0.02, 9, int(r, 2, 3)), p = dMul(A, B), k = A[1] + B[1]; return p[1] >= 1 && (r() < 0.3 || p[1] < k) ? [A, B, p, k] : undefined; }), t = (n: number) => `${n} decimal place${n === 1 ? "" : "s"}`;
  return tq(l, form(r, `How many decimal places does ${tms(A, B)} have, when zeros at the end are dropped?`, `Write ${tms(A, B)} as a decimal with no zero at the end. How many decimal places does it have?`), t(p[1]), [...(p[1] < k ? [[t(k), "The product ends in 0, and zeros at the end are dropped."] as TCand] : [[t(k - 1), "This product does not end in 0, so nothing is dropped."] as TCand]), ...[A[1] * B[1], Math.max(A[1], B[1]), k + 1, k + 2, k + 3].map((n): TCand => [t(n), `Add the places of the factors: ${A[1]} + ${B[1]} = ${k}.`])], `${pw(A, B)}`);
};
const pSame: Gen = (r, l) => {
  const [a, b, n] = nn(r), x = int(r, 1, 2), y = pick(r, [1, 2]), p: Dn = [n, x + y];
  const all = shuffled(r, [[x + 1, y], [x, y + 1], [x - 1, y], [x + 1, y + 1], [x, y - 1]].map(([i, j]): TCand => [tms([a, i], [b, j]), `Those factors have ${i + j} decimal places in all, not ${x + y}.`]));
  return tq(l, form(r, `${cm(a)} ${X} ${b} = ${cm(n)}. Which product is equal to ${dF(p)}?`, `You know that ${cm(a)} ${X} ${b} = ${cm(n)}. Which of these gives ${dF(p)}?`), tms([a, x], [b, y]), all, `${dF(p)} has ${x + y} decimal places, and so do the two factors in all.`);
};
const pTimes: Gen = (r, l) => {
  const [a, b, n] = nn(r), x = int(r, 1, 2), y = int(r, 1, 2), p: Dn = [n, x + y], k = int(r, 1, Math.min(3, x + y)), up = r() < 0.6, s = who(r), z = sh(p, up ? k : -k), t = (i: number) => `${cm(10 ** i)}`;
  return tq(l, up ? form(r, `${s} writes ${tms([a, x], [b, y])} = ${dF(z)}. How many times the right product is that?`, `The answer ${dF(z)} for ${tms([a, x], [b, y])} is too great. How many times too great?`) : form(r, `${s} writes ${tms([a, x], [b, y])} = ${dF(z)}. By what must ${s} multiply this to get the right product?`, `The answer ${dF(z)} for ${tms([a, x], [b, y])} is too small. The right product is how many times as great?`), t(k), [1, 2, 3, 4].filter((i) => i !== k).map((i): TCand => [t(i), "Count how many places the point is off."]), `The right product is ${dF(p)}, and the point is ${k} place${k === 1 ? "" : "s"} off.`);
};

// ======================= 1.1.6 estimate sums and differences =======================
const est = (a: Dn, k: number) => dF(rd(a, k));
const off = (d: Dn, lo: number, hi: number) => { const f = num(d) % 1; return f > lo && f < hi; };
const eTen: Gen = (r, l) => {
  const a = dd(r, 1200, 7900, 2), b = dd(r, 130, 990, 2), plus = r() < 0.5, op = (x: Dn, y: Dn) => num(plus ? dAdd(x, y) : dSub(x, y)), v = op(rd(a, 1), rd(b, 1)), fl = (d: Dn): Dn => W(Math.floor(num(d) / 10) * 10);
  return nq(l, form(r, `Round each number to the nearest ten. About how much is ${dF(a)} ${plus ? "+" : "−"} ${dF(b)}?`, `Estimate ${dF(a)} ${plus ? "+" : "−"} ${dF(b)} by rounding both numbers to the nearest ten.`), v, [[op(rd(a, 2), rd(b, 2)), "That rounds to the nearest hundred."], [op(fl(a), fl(b)), "Both numbers were rounded down; look at the ones digit."], [op(rd(a, 1), rd(b, 2)), "The second number was rounded to the nearest hundred."]], `${est(a, 1)} ${plus ? "+" : "−"} ${est(b, 1)} = ${cm(v)}.`, 10);
};
const eTenth: Gen = (r, l) => {
  const a = dd(r, 31, 95, 3), b = dd(r, 4, 29, 4), s = dSub(rd(a, -1), rd(b, -1));
  return dq(l, form(r, `Round both numbers to the nearest tenth, then subtract: ${dF(a)} − ${dF(b)} is about what?`, `About how much is ${dF(a)} − ${dF(b)}? Round to tenths first.`), s, [[dSub(cut(a, 1), cut(b, 1)), "The numbers were cut off, not rounded."], [dSub(rd(a, 0), rd(b, 0)), "That rounds to whole numbers."], [dAdd(rd(a, -1), rd(b, -1)), "Subtract the rounded numbers; do not add."]], `${est(a, -1)} − ${est(b, -1)} = ${dF(s)}.`);
};
const eThree: Gen = (r, l) => {
  const a = dd(r, 210, 780, 2), b = dd(r, 41, 97, 3), c = dd(r, 101, 190, 1), n = (d: Dn) => num(rd(d, 0)), f = (d: Dn) => Math.floor(num(d)), v = n(a) + n(b) - n(c);
  return nq(l, form(r, `Round each number to the nearest whole number. About how much is ${dF(a)} + ${dF(b)} − ${dF(c)}?`, `Estimate ${dF(a)} + ${dF(b)} − ${dF(c)} with whole numbers.`), v, [[f(a) + f(b) - f(c), "Look at the tenths: some numbers are rounded up."], [n(a) + n(b) + n(c), "The last number is subtracted."], [n(a) - n(b) - n(c), "The second number is added."]], `${n(a)} + ${n(b)} − ${n(c)} = ${v}.`);
};
const SAY = ["Greater than the exact answer", "Less than the exact answer", "Equal to the exact answer", "There is no way to tell"];
/** what is true about an estimate: too great or too small, with the reason */
const about = (l: Level, q: string, great: boolean, why: string) => tq(l, q, SAY[great ? 0 : 1], [[SAY[great ? 1 : 0], "Think about what the rounding of each number does."], [SAY[2], "Both numbers changed, and the changes do not cancel."], [SAY[3], "Look which way each number was rounded."]], why);
const eOver: Gen = (r, l) => {
  const plus = r() < 0.4, great = r() < 0.5, x = (up: boolean, lo: number, hi: number) => re(() => { const d = dd(r, lo, hi, 2); return (up ? off(d, 0.52, 0.99) : off(d, 0.01, 0.48)) ? d : undefined; }), a = x(great, 60, 190), b = x(plus ? great : !great, 11, 55), o = plus ? "+" : "−";
  return about(l, form(r, `${dF(a)} ${o} ${dF(b)} is about ${est(a, 0)} ${o} ${est(b, 0)}. Is this estimate greater or less than the exact answer?`, `${who(r)} estimates ${dF(a)} ${o} ${dF(b)} with ${est(a, 0)} ${o} ${est(b, 0)}. How does the estimate compare with the exact answer?`), great, plus ? `Both numbers were rounded ${great ? "up" : "down"}.` : `The first number was rounded ${great ? "up" : "down"}, and ${great ? "less" : "more"} is taken away than before.`);
};
const eErr: Gen = (r, l) => {
  const up = r() < 0.5, x = () => re(() => { const d = dd(r, 21, 95, 2); return (up ? off(d, 0.52, 0.99) : off(d, 0.01, 0.48)) ? d : undefined; }), a = x(), b = x(), g = (d: Dn) => (up ? dSub(rd(d, 0), d) : dSub(d, rd(d, 0))), s = dAdd(g(a), g(b));
  return dq(l, form(r, `${dF(a)} + ${dF(b)} is estimated as ${est(a, 0)} + ${est(b, 0)}. How far is the estimate from the exact sum?`, `Round ${dF(a)} and ${dF(b)} to whole numbers and add them. By how much does that differ from the exact sum?`), s, [[g(a), "That is the change of the first number only."], [g(b), "That is the change of the second number only."], [num(g(a)) > num(g(b)) ? dSub(g(a), g(b)) : dSub(g(b), g(a)), "Both numbers were rounded the same way, so the changes add up."]], `${dF(g(a))} + ${dF(g(b))} = ${dF(s)}: both numbers were rounded ${up ? "up" : "down"}.`);
};
const eBudget: Gen = (r, l) => {
  const p = re(() => { const p = [md(r, 11, 29), md(r, 4, 19), md(r, 2, 9), md(r, 5, 15)]; return p.every((d) => fix(d, 2).slice(-2) !== "50") ? p : undefined; }), n = p.map((d) => num(rd(d, 0))), t = n.reduce((a, b) => a + b, 0), B = 80 + 10 * int(r, 0, 4), f = p.reduce((a, d) => a + Math.floor(num(d)), 0), a = who(r), list = `${p.slice(0, 3).map(usd).join(", ")} and ${usd(p[3])}`;
  return nq(l, form(r, `${a} has $${B} and buys four things for ${list}. Round each price to the nearest dollar. About how many dollars are left?`, `Four tickets cost ${list}. Round to whole dollars: about how many dollars of $${B} are left after buying them?`), B - t, [[B - f, "Some prices round up to the next dollar."], [t, "That is the cost, not what is left."], [B - t + n[3], "The last price was left out."]], `${n.join(" + ")} = ${t}, and ${B} − ${t} = ${B - t}.`);
};
const eReason: Gen = (r, l) => {
  const a = dd(r, 1100, 8900, 1), b = dd(r, 21, 98, 2), s = dSub(a, b);
  return dq(l, form(r, `Use an estimate, not a calculation: which number is ${dF(a)} − ${dF(b)}?`, `Only one of these can be ${dF(a)} − ${dF(b)}. Which one? Estimate.`), s, shuffled(r, [[dSub(a, sh(b, 1)), `That takes away ${dF(sh(b, 1))}, 10 times too much.`], [dSub(a, sh(b, -1)), `That takes away only ${dF(sh(b, -1))}.`], [dAdd(a, b), "The answer must be less than the first number."], [sh(s, -1), "That is only a tenth of the right number."]] as DC[]), `${est(a, 1)} − ${est(b, 1)} is about ${dF(dSub(rd(a, 1), rd(b, 1)))}.`, {}, false);
};

// ======================= 1.2.1 divide whole numbers: decimal quotients =======================
const dv = (a: Dn, b: Dn) => `${dF(a)} ${D} ${dF(b)}`;
const back = (q: Dn, b: Dn) => `Check: ${dF(q)} ${X} ${dF(b)} = ${dF(dMul(q, b))}.`;
/** the remainder written after the point */
const remPt = (q: number, r: number): DC => { const t = String(r); return [nm([q * 10 ** t.length + r, t.length]), `The remainder ${r} must be divided too, not written after the point.`]; };
/** whole a ÷ b with exactly p decimal places */
const wd = (r: Rnd, bs: number[], lo: number, hi: number, p: number): [number, number, Dn] => re(() => { const b = pick(r, bs), a = int(r, lo * b, hi * b), t = a * 10 ** p; return t % b === 0 && (t / b) % 10 ? [a, b, [t / b, p]] : undefined; });
const qDec: Gen = (r, l) => {
  const [a, b, q] = wd(r, [12, 16, 20, 24, 28, 32, 36, 44, 48, 52, 60], 11, 48, 2);
  return dq(l, form(r, `What is ${cm(a)} ${D} ${b}? Write the quotient as a decimal.`, `Divide ${cm(a)} by ${b} and write a decimal, not a remainder.`), q, [remPt(Math.floor(a / b), a % b), [W(Math.floor(a / b)), `The remainder ${a % b} was left out.`], ...pt(q)], `${b} goes into ${cm(a)} ${Math.floor(a / b)} times, remainder ${a % b}. Go on with zeros: ${a % b} ${D} ${b} = ${dF(dSub(q, W(Math.floor(a / b))))}.`);
};
const qLess: Gen = (r, l) => {
  const [a, b, q] = re(() => { const b = pick(r, [16, 32, 40, 48, 64, 80, 96]), a = int(r, 3, b - 3), t = (a * 10000) / b; return Number.isInteger(t) && nm([t, 4])[1] >= 3 ? [a, b, nm([t, 4])] as [number, number, Dn] : undefined; });
  return dq(l, form(r, `What is ${a} ${D} ${b}?`, `${a} cakes are shared equally by ${b} people. How much is that for each, as a decimal?`), q, [...pt(q), [[b * 100 + a, 3], "The two numbers must be divided, not written side by side."]], `${a} is less than ${b}, so the quotient is less than 1. ${back(q, W(b))}`, {}, false);
};
const qRem: Gen = (r, l) => {
  const [a, b, q] = wd(r, [16, 20, 25, 32, 40, 48, 80], 12, 60, 2), w = Math.floor(a / b), m = a % b;
  return dq(l, form(r, `A number divided by ${b} is ${w}, remainder ${m}. What is the quotient as a decimal?`, `${who(r)} divides by ${b} and gets ${w}, remainder ${m}. Write the exact quotient as a decimal.`), q, [remPt(w, m), [dAdd(W(w), nm([m, 2])), `The remainder is ${m}/${b}, not ${m} hundredths.`], ...lost(q)], `${m} ${D} ${b} = ${dF(dSub(q, W(w)))}, so the quotient is ${dF(q)}.`);
};
const qFrac: Gen = (r, l) => {
  const n = pick(r, [16, 32, 80, 160]), k = re(() => { const k = int(r, 3, n - 2); return prime(k, n) ? k : undefined; }), w = r() < 0.5 ? int(r, 2, 9) : 0, t = nm([(k * 100000) / n, 5]), q = dAdd(W(w), t), s = `${w ? `${w} ` : ""}${k}/${n}`;
  return dq(l, form(r, `Which decimal is equal to ${s}?`, `Write ${s} as a decimal.`), q, [[dAdd(W(w), sh(t, -1)), "The decimal part is one place too far to the right."], [dAdd(W(w), nm([k, String(k).length])), `${k}/${n} means ${k} ${D} ${n}; the numerator is not the decimal.`], [dAdd(W(w), nm([k * 1000 + n, 3 + String(k).length])), `Divide ${k} by ${n}; do not write them side by side.`], [dAdd(W(w), dSub(W(1), t)), `That belongs to ${n - k}/${n}.`]], `${k} ${D} ${n} = ${dF(t)}${w ? `, and ${w} more` : ""}.`, {}, false);
};
const qMiss: Gen = (r, l) => {
  const [a, b, q] = wd(r, [12, 16, 24, 28, 32, 36, 44, 48], 11, 40, 2), ask = (e: string) => form(r, `Which whole number is missing? ${e}`, `Find the missing whole number: ${e}`);
  if (r() < 0.5) return nq(l, ask(`___ ${D} ${b} = ${dF(q)}`), a, [[Math.floor(a / b) * b, `That leaves out the decimal part of ${dF(q)}.`], [a * 10, "The decimal point is one place off."], [Math.floor(a / b) + b, "Multiply back; do not add."], [a + b, `That is one ${b} too many.`]], `Multiply: ${dF(q)} ${X} ${b} = ${cm(a)}.`);
  return nq(l, ask(`${cm(a)} ${D} ___ = ${dF(q)}`), b, [[b * 10, "The decimal point is one place off."], [a - Math.floor(a / b), "That subtracts instead of dividing."], [b + 10, `${cm(a)} ${D} ${b + 10} is less than ${dF(q)}.`], [b - 10, `${cm(a)} ${D} ${b - 10} is more than ${dF(q)}.`]], `Divide: ${cm(a)} ${D} ${dF(q)} = ${b}.`);
};
const qRound: Gen = (r, l) => {
  const [a, b, x] = re(() => { const b = pick(r, [6, 7, 9, 11, 13]), a = int(r, 40, 400), x = (a * 100) / b; return a % b && !Number.isInteger(x) && Math.round(x) % 10 ? [a, b, x] : undefined; }), q: Dn = [Math.round(x), 2], f: Dn = [Math.floor(x), 2];
  return dq(l, form(r, `What is ${a} ${D} ${b}, rounded to the nearest hundredth?`, `Divide ${a} by ${b}. Round the quotient to the nearest hundredth.`), q, [q[0] === f[0] ? [dAdd(q, [1, 2]), "The thousandths digit is less than 5, so round down."] : [f, "The thousandths digit is 5 or more, so round up."], [nm([Math.round(x / 10), 1]), "That is rounded to tenths."], remPt(Math.floor(a / b), a % b), pt(q)[0]], `${a} ${D} ${b} = ${dF([Math.floor((a * 1000) / b), 3])}..., so round to ${dF(q)}.`);
};

// ======================= 1.2.2 divide decimals =======================
const dig2 = (r: Rnd, lo: number, hi: number) => re(() => { const n = int(r, lo, hi); return n % 10 ? n : undefined; });
const vWhy = (a: Dn, b: Dn, q: Dn) => { const k = nm(b)[1]; return `Move both points ${k} place${k === 1 ? "" : "s"}: ${dv(sh(a, k), sh(b, k))} = ${dF(q)}.`; };
const vDiv: Gen = (r, l) => {
  const b: Dn = [dig2(r, 13, 96), 2], q = dd(r, 11, 48, int(r, 1, 2)), a = dMul(b, q);
  return dq(l, form(r, `What is ${dv(a, b)}?`, `Divide ${dF(a)} by ${dF(b)}.`), q, pt(q), vWhy(a, b, q), {}, false);
};
const vSame: Gen = (r, l) => {
  const k = int(r, 1, 2), b: Dn = [dig2(r, 13, 98), k], a = dd(r, 2, 90, 3), t = k === 1 ? "10" : "100";
  return tq(l, form(r, `Which division has the same quotient as ${dv(a, b)}?`, `${dv(a, b)} is written with a whole number as the divisor. Which division is it?`), dv(sh(a, k), sh(b, k)), shuffled(r, [[dv(a, sh(b, k)), "Only the divisor was changed."], [dv(sh(a, -k), sh(b, k)), "The dividend must change in the same way as the divisor."], [dv(sh(a, k + 1), sh(b, k)), `The dividend must be multiplied by ${t} too, not by more.`], [dv(sh(a, k - 1), sh(b, k)), `The dividend must be multiplied by ${t} too, not by less.`]] as TCand[]), `Multiply both numbers by ${t}.`);
};
const vZero: Gen = (r, l) => {
  const [a, b, q] = re(() => { const b: Dn = [dig2(r, 12, 96), 3], q = int(r, 25, 480), a = dMul(b, W(q)); return a[1] <= 1 && q % 10 ? [a, b, W(q)] : undefined; });
  return dq(l, form(r, `What is ${dv(a, b)}? You need more zeros.`, `How many times does ${dF(b)} go into ${dF(a)}?`), q, pt(q), vWhy(a, b, q), {}, false);
};
const vMiss: Gen = (r, l) => {
  const b: Dn = [dig2(r, 12, 95), 2], q = dd(r, 2, 19, 1), a = dMul(b, q), ask = (e: string) => form(r, `Which number is missing? ${e}`, `Find the missing number: ${e}`);
  return r() < 0.5 ? dq(l, ask(`___ ${D} ${dF(b)} = ${dF(q)}`), a, [pt(a)[0], pt(a)[1], [dAdd(q, b), "Multiply back; do not add."]], `Multiply back: ${tms(q, b)} = ${dF(a)}.`) : dq(l, ask(`${dF(a)} ${D} ___ = ${dF(q)}`), b, [pt(b)[0], pt(b)[1], [dMul(a, q), `Divide ${dF(a)} by ${dF(q)}; do not multiply.`]], `${dv(a, q)} = ${dF(b)}.`);
};
const vExp: Gen = (r, l) => {
  const c: Dn = [int(r, 3, 9), 1], q = dd(r, 12, 60, 1), t = dMul(c, q);
  if (r() < 0.5) { const b = dd(r, 1.1, Math.min(9, num(t) - 1), 2), a = dAdd(t, b), x = dMul(q, c); return dq(l, form(r, `What is the value of (${dF(a)} − ${dF(b)}) ${D} ${dF(c)}?`, `Work out (${dF(a)} − ${dF(b)}) ${D} ${dF(c)}.`), q, [pt(q)[1], [x, "That is only the value in the parentheses."], pt(q)[0]], `The parentheses come first: ${dF(t)}. Then ${dv(t, c)} = ${dF(q)}.`); }
  const p: Dn = [int(r, 3, 9), 1], w = dd(r, 3, 11, 1), a2 = dMul(p, w), s = dAdd(q, w);
  return dq(l, form(r, `What is the value of ${dv(t, c)} + ${dv(a2, p)}?`, `Work out ${dv(t, c)} + ${dv(a2, p)}.`), s, [[q, "That is only the first quotient."], [dAdd(q, sh(w, -1)), "The point in the second quotient is wrong."], [dAdd(sh(q, -1), w), "The point in the first quotient is wrong."], pt(s)[1]], `${dF(q)} + ${dF(w)} = ${dF(s)}.`);
};
const vRound: Gen = (r, l) => {
  const [a, b, x] = re(() => { const b = pick(r, [[3, 1], [6, 1], [7, 1], [9, 1], [11, 1], [13, 1]] as Dn[]), a = dd(r, 5, 40, 2), x = (num(a) / num(b)) * 100, y = a[0] * 10; return y % b[0] && Math.round(y / b[0]) % 10 && Math.abs((x % 1) - 0.5) > 0.01 ? [a, b, y / b[0]] as const : undefined; }), q: Dn = [Math.round(x), 2], f = Math.floor(x);
  return dq(l, form(r, `What is ${dv(a, b)}, rounded to the nearest hundredth?`, `Divide ${dF(a)} by ${dF(b)} and round to hundredths.`), q, [f === q[0] ? [[f + 1, 2], "The thousandths digit is less than 5, so round down."] : [[f, 2], "The thousandths digit is 5 or more, so round up."], pt(q)[1], pt(q)[0], [nm([Math.round(x / 10), 1]), "That is rounded to tenths."]], `${dv(sh(a, 1), sh(b, 1))} = ${dF([Math.floor(x * 10), 3])}..., so round to ${dF(q)}.`);
};
const vGreat: Gen = (r, l) => {
  const a = dd(r, 12, 90, 1), g = r() < 0.5, d = re(() => { const d = [dd(r, 0.02, 0.09, 2), dd(r, 0.2, 0.9, 1), dd(r, 1.1, 1.9, 2), dd(r, 2.1, 9, 1)]; return d; }), s = g ? d[0] : d[3];
  return tq(l, form(r, `Do not divide. Which quotient is the ${g ? "greatest" : "least"}?`, `${dF(a)} is divided by four numbers. Which quotient is the ${g ? "greatest" : "least"}?`), dv(a, s), shuffled(r, d.filter((x) => x !== s)).map((x): TCand => [dv(a, x), `${dF(x)} is ${g ? "greater" : "less"} than ${dF(s)}, so the quotient is ${g ? "less" : "greater"}.`]), `The ${g ? "smaller" : "greater"} the divisor, the ${g ? "greater" : "smaller"} the quotient.`);
};

// ======================= 1.2.3 multiply and divide: word problems =======================
const pUnit: Gen = (r, l) => {
  const p: Dn = [re(() => { const n = int(r, u(41, 29), u(180, 120)); return n % 10 ? n * 10 : undefined; }), 2], w = dd(r, 1.2, 4.8, 1), t = dMul(p, w), a = who(r);
  return mq(l, form(r, `${a} pays ${usd(t)} for ${am(dF(w), "kg")} of cherries. What does one ${one("kg")} cost?`, `A bag with ${am(dF(w), "kg")} of coffee costs ${usd(t)}. What is the price of one ${one("kg")}?`), p, [[dSub(t, w), "Divide the price by the weight; do not subtract."], [sh(p, 1), "The decimal point is one place too far to the right."], [t, "That is the price of all."], [dMul(p, W(2)), "That is the price of two."]], `${usd(t)} ${D} ${dF(w)} = ${usd(p)}.`);
};
const pCut: Gen = (r, l) => {
  const c: Dn = [dig2(r, u(15, 12), u(85, 65)), 2], n = int(r, 12, 48), t = dMul(c, W(n));
  return nq(l, form(r, `A rope of ${am(dF(t), "m")} is cut into pieces of ${am(dF(c), "m")}. How many pieces are there?`, `One loop of a chain is ${am(dF(c), "m")} long. How many loops make a chain of ${am(dF(t), "m")}?`), n, [[n * 10, "The decimal point is one place off."], [Math.floor(num(t)), `That is only the length in whole ${many("m")}.`], [n + 10, `${n + 10} pieces need more than ${dF(t)} ${many("m")}.`], [n - 10, `${n - 10} pieces need less than ${dF(t)} ${many("m")}.`]], `${vWhy(t, c, W(n))}`);
};
const pGas: Gen = (r, l) => {
  const [e, g, p] = re(() => { const e = dd(r, u(12, 24), u(19, 39), 1), g = dd(r, u(8, 5), u(30, 14), 1), p: Dn = [re(() => { const n = int(r, u(14, 29), u(21, 42)); return n % 10 ? n * 10 : undefined; }), 2]; return dMul(e, g)[1] <= 1 ? [e, g, p] : undefined; }), d = dMul(e, g), t = dMul(g, p), a = who(r);
  return mq(l, form(r, `A car goes ${am(dF(e), "km")} on one ${one("L")} of gas, and one ${one("L")} costs ${usd(p)}. What does the gas for ${am(dF(d), "km")} cost?`, `${a}'s van needs one ${one("L")} of gas for ${am(dF(e), "km")}. Gas costs ${usd(p)} a ${one("L")}. How much is the gas for a trip of ${am(dF(d), "km")}?`), t, [[g, `That is the number of ${many("L")}, not the cost.`], [dMul(d, p), `One ${one("L")} is enough for ${dF(e)} ${many("km")}, not for one.`], [dMul(e, p), `Divide the distance by ${dF(e)} first.`], [dAdd(g, p), "Multiply by the price; do not add."]], `${dv(d, e)} = ${dF(g)} ${many("L")}, and ${dF(g)} ${X} ${usd(p)} = ${usd(t)}.`);
};
const pRate: Gen = (r, l) => {
  const t = pick(r, [[4, 1], [5, 1], [6, 1], [8, 1], [12, 1], [15, 1], [25, 1]] as Dn[]), v = dd(r, u(2, 3), u(9, 12), 1), q = re(() => { const q = dd(r, 3, 19, 1); return q[0] !== t[0] ? q : undefined; }), a = dMul(v, t), s = dMul(v, q);
  return dq(l, form(r, `A printer uses ${am(dF(a), "m")} of paper in ${dF(t)} minutes. How many ${many("m")} does it use in ${dF(q)} minutes?`, `A toy boat goes ${am(dF(a), "m")} in ${dF(t)} minutes. At this speed, how many ${many("m")} does it go in ${dF(q)} minutes?`), s, [[dMul(a, q), `${dF(a)} ${many("m")} are for ${dF(t)} minutes, not for one.`], [v, `That is for one minute.`], [dMul(dMul(a, t), q), `Divide by ${dF(t)} first; do not multiply.`], [dSub(dAdd(a, q), t), "Adding the extra minutes does not work: find one minute first."]], `In one minute: ${dv(a, t)} = ${dF(v)}. Then ${tms(v, q)} = ${dF(s)}.`);
};
const pBest: Gen = (r, l) => {
  const [z, c] = re(() => { const z = shuffled(r, [15, 25, 35, 45, 6, 8, 12]).slice(0, 4), c = z.map(() => int(r, u(11, 5), u(30, 18)) * 20), p = z.map((x, i) => x * c[i]), m = Math.min(...c), i = c.indexOf(m); return new Set(c).size === 4 && p.every((x) => x % 100 === 0 || x % 10 === 0) && p[i] !== Math.min(...p) && (z[i] !== Math.max(...z) || r() < 0.2) ? [z, c] : undefined; }), i = c.indexOf(Math.min(...c)), nmz = (j: number) => `The ${dF([z[j], 1])}-${one("kg")} bag`, pr = (j: number) => usd(nm([z[j] * c[j], 3]));
  return tq(l, `${form(r, "A store sells rice in four bags", "Rice comes in four bags")}: ${z.map((x, j) => `${am(dF([x, 1]), "kg")} for ${pr(j)}`).join(", ")}. Which bag costs the least per ${one("kg")}?`, nmz(i), shuffled(r, [0, 1, 2, 3].filter((j) => j !== i)).map((j): TCand => [nmz(j), `It costs ${usd([c[j], 2])} a ${one("kg")}.`]), `${pr(i)} ${D} ${dF([z[i], 1])} = ${usd([c[i], 2])} a ${one("kg")}.`);
};
const pFence: Gen = (r, l) => {
  const w = dd(r, u(4, 6), u(9, 12), 1), L = re(() => { const L = dd(r, u(10, 13), u(19, 26), 1); return (L[0] + w[0]) % 5 === 0 ? L : undefined; }), f: Dn = [int(r, 9, 38) * 50, 2], A = dMul(w, L), P = dMul(dAdd(w, L), W(2)), t = dMul(P, f);
  return mq(l, form(r, `A rectangular garden has an area of ${dF(A)} square ${many("m")} and is ${am(dF(w), "m")} wide. A fence costs ${usd(f)} a ${one("m")}. What does the fence all the way around cost?`, `A rectangular pool of ${dF(A)} square ${many("m")} is ${am(dF(w), "m")} wide. An edge all the way around costs ${usd(f)} a ${one("m")}. How much is the edge?`), t, [[dMul(dAdd(w, L), f), "That is only one long and one short side."], [dMul(A, f), "That multiplies the area, but the price is for the way around."], [dMul(L, f), "That is only one side."]], `Length ${dv(A, w)} = ${dF(L)}, way around ${dF(P)}, and ${dF(P)} ${X} ${usd(f)} = ${usd(t)}.`);
};

// ---- fractions ----
const BIG = [14, 15, 16, 18, 20, 21, 24, 25, 27, 28, 30, 32, 35, 36], MID = [3, 4, 5, 6, 7, 8, 9, 10, 12], LOW = [2, 3, 4, 5, 6, 8];
const cross = (a: R, b: R) => gcd(a[0], b[1]) * gcd(a[1], b[0]);
const pow = (a: R, k: number): R => [a[0] ** k, a[1] ** k];
const eq = (a: R, b: R) => a[0] * b[1] === b[0] * a[1];
const mk = (w: number, [t, n]: R): R => [w * n + t, n];

// ======================= 1.3.1 multiply two fractions =======================
const xTwo: Gen = (r, l) => {
  const [a, b] = re(() => { const a = frac(r, BIG, 3), b = frac(r, BIG, 3); return cross(a, b) >= 6 && den(fMul(a, b)) <= 60 && !eq(a, b) ? [a, b] : undefined; });
  return calc(r, l, form(r, `What is ${S(a)} ${X} ${S(b)}?`, `Divide out common factors, then multiply: ${S(a)} ${X} ${S(b)}.`) + SF(r), [a, b]);
};
const xThree: Gen = (r, l) => {
  const f = re(() => { const f = [frac(r, [8, 9, 10, 12, 14, 15], 3), frac(r, [6, 7, 8, 9, 10], 2), frac(r, [4, 5, 9, 14, 16], 3)], p = fMul(...f); return den(p) <= 24 && f.some((x) => den(x) > 10) && new Set(f.map(S)).size === 3 ? f : undefined; });
  return calc(r, l, form(r, `What is ${f.map(S).join(` ${X} `)}?`, `Multiply the three fractions: ${f.map(S).join(` ${X} `)}.`) + SF(r), f);
};
const xMiss: Gen = (r, l) => {
  const [a, b, p] = re(() => { const a = frac(r, MID, 2), b = frac(r, [5, 7, 8, 9, 10, 11, 12], 2), p = red(fMul(a, b)); return p[1] > 40 && p[1] < 100 && !eq(a, b) && p[0] > 1 ? [a, b, p] : undefined; });
  return ans(l, form(r, `Which fraction is missing? ${S(a)} ${X} ___ = ${S(p)}`, `${S(a)} times a fraction is ${S(p)}. Which fraction is it?`), b, [[fMul(a, p), "Go back: divide, do not multiply again."], [fSub(a, p), "That subtracts, but the blank is a factor."], [inv(b), "That is the fraction turned around."], [[Math.abs(p[0] - a[0]) || 1, p[1]], "Look for a factor, not for a difference."]], `${S(p)} ${D} ${S(a)} = ${S(b)}. ${how([a, b])}`);
};
const xPow: Gen = (r, l) => {
  const k = r() < 0.6 ? 2 : 3, a = k === 2 ? frac(r, [5, 6, 7, 8, 9, 11, 12], 2) : frac(r, [3, 4, 5, 6], 1), p = pow(a, k), e = `(${S(a)})${sup(k)}`;
  return ans(l, form(r, `What is ${e}?`, `Find the value of ${e}.`), p, shuffled(r, [[[a[0] * k, a[1] * k], `The exponent ${k} means ${k} equal factors.`], [[a[0] ** k, a[1]], "The denominator is raised to the power too."], [[a[0], a[1] ** k], "The numerator is raised to the power too."], [[a[0] * k, a[1]], `That multiplies by ${k}. The exponent counts the factors.`], [[a[0] * k, a[1] ** k], `The numerator is ${Array(k).fill(a[0]).join(` ${X} `)}.`]] as RC[]), `${Array(k).fill(S(a)).join(` ${X} `)} = ${raw(p)}.`);
};
const xExp: Gen = (r, l) => {
  const kind = int(r, 0, 2), [a, b, c] = re(() => { const a = frac(r, MID, 1), b = frac(r, MID, 1), c = frac(r, MID, 2), [s, z] = kind === 0 ? [fMul(fAdd(a, b), c), fAdd(a, fMul(b, c))] : kind === 1 ? [fSub(a, fMul(b, c)), fMul(fSub(a, b), c)] : [fAdd(a, fMul(b, c)), fMul(fAdd(a, b), c)]; return !eq(a, b) && s[0] > 0 && z[0] > 0 && den(s) <= 24 && !eq(s, z) && val(s) !== 1 && a[1] !== b[1] ? [a, b, c] : undefined; });
  const e = [`(${S(a)} + ${S(b)}) ${X} ${S(c)}`, `${S(a)} − ${S(b)} ${X} ${S(c)}`, `${S(a)} + ${S(b)} ${X} ${S(c)}`][kind], m = fMul(b, c);
  const [s, z, first] = ([[fMul(fAdd(a, b), c), fAdd(a, m), `In the parentheses: ${S(fAdd(a, b))}. Then multiply by ${S(c)}.`], [fSub(a, m), fMul(fSub(a, b), c), `First ${S(b)} ${X} ${S(c)} = ${S(m)}. Then subtract.`], [fAdd(a, m), fMul(fAdd(a, b), c), `First ${S(b)} ${X} ${S(c)} = ${S(m)}. Then add.`]] as [R, R, string][])[kind];
  return ans(l, form(r, `What is the value of ${e}?`, `Work out ${e}.`) + SF(r), s, [[z, kind ? "Multiply first, then add or subtract." : "The parentheses come first."], [kind ? m : fAdd(a, b), "One step is still missing."], [[a[0] + b[0], a[1] + b[1]], "Add fractions with a common denominator."]], first);
};
const xCut: Gen = (r, l) => {
  const [a, b, g, h] = re(() => { const a = frac(r, BIG, 5), b = frac(r, BIG, 5), g = gcd(a[0], b[1]), h = gcd(b[0], a[1]); return g > 1 && h > 1 && !eq(a, b) && a[0] / g !== b[0] / h ? [a, b, g, h] as const : undefined; }), [p, q, s, t] = [a[0] / g, a[1] / h, b[0] / h, b[1] / g], j = (w: number, x: number, y: number, z: number) => `${raw([w, x])} ${X} ${raw([y, z])}`, v = (p * s) / (q * t);
  return tq(l, form(r, `Common factors are divided out in ${S(a)} ${X} ${S(b)}. Which product is left?`, `Which product is equal to ${S(a)} ${X} ${S(b)}?`), j(p, q, s, t), ([[p, q, b[0], b[1], "The second fraction must be made simpler too."], [p, b[1], s, a[1], "The denominators must be divided by the same factors."], [a[0], q, b[0], t, "Only the denominators were divided."], [p, a[1], s, b[1], "Only the numerators were divided."], [p, a[1], s, t, `${a[1]} and ${b[0]} have the common factor ${h}: divide both.`], [a[0], q, s, t, `${a[0]} and ${b[1]} have the common factor ${g}: divide both.`], [s, t, a[0], q, `${a[0]} and ${b[1]} have the common factor ${g}: divide both.`]] as [number, number, number, number, string][]).filter(([w, x, y, z]) => Math.abs((w * y) / (x * z) - v) > 1e-9 && x > 1 && z > 1).map(([w, x, y, z, t2]): TCand => [j(w, x, y, z), t2]), `Divide ${a[0]} and ${b[1]} by ${g}, and ${b[0]} and ${a[1]} by ${h}.`);
};

// ======================= 1.3.2 multiply mixed numbers =======================
const mm = (a: () => R, b: () => R, lim: number): [R, R] => re(() => { const x = a(), y = b(); return den(fMul(x, y)) <= lim && !eq(x, y) ? [x, y] : undefined; });
const yTwo: Gen = (r, l) => { const f = mm(() => mixed(r, 3, 9, MID), () => mixed(r, 2, 6, MID), 20); return calc(r, l, form(r, `What is ${f.map(S).join(` ${X} `)}?`, `Multiply ${S(f[0])} by ${S(f[1])}.`) + SF(r), f); };
const yFrac: Gen = (r, l) => { const f = mm(() => frac(r, [8, 9, 10, 12, 14, 15, 16], 3), () => mixed(r, 5, 14, [3, 4, 5, 6, 7, 8]), 24), g = r() < 0.5 ? f : [f[1], f[0]]; return calc(r, l, form(r, `What is ${g.map(S).join(` ${X} `)}?`, `Find the product: ${g.map(S).join(` ${X} `)}.`) + SF(r), g); };
const yThree: Gen = (r, l) => { const f = re(() => { const f = [mixed(r, 1, 4, LOW), frac(r, [5, 7, 8, 9, 10], 2), mixed(r, 2, 6, LOW)]; return den(fMul(...f)) <= 12 ? f : undefined; }); return calc(r, l, form(r, `What is ${f.map(S).join(` ${X} `)}?`, `Multiply the three numbers: ${f.map(S).join(` ${X} `)}.`) + SF(r), f); };
const ySq: Gen = (r, l) => {
  const w = int(r, 2, 9), f = frac(r, [2, 3, 4, 5]), a = mk(w, f), p = pow(a, 2), e = `(${S(a)})²`;
  return ans(l, form(r, `What is ${e}?`, `A square has sides of ${S(a)} units. How many square units is its area, ${e}?`), p, [[fAdd(K(w * w), pow(f, 2)), "That squares the whole number and the fraction apart from each other."], [fMul(a, K(2)), "That is 2 times the number, not the number times itself."], [fAdd(K(w * w), f), "The fraction was not squared, and two parts are missing."]], how([a, a]));
};
const yExp: Gen = (r, l) => {
  const plus = r() < 0.5, [a, b, c] = re(() => { const a = mixed(r, 4, 9, LOW), b = mixed(r, 1, 3, LOW), c = mixed(r, 1, 4, LOW), i = plus ? fAdd(a, b) : fSub(a, b); return den(i) <= 12 && !isWhole(i) && den(fMul(i, c)) <= 16 && a[1] !== b[1] ? [a, b, c] : undefined; }), i = plus ? fAdd(a, b) : fSub(a, b), z = plus ? fAdd(a, fMul(b, c)) : fSub(a, fMul(b, c)), e = `(${S(a)} ${plus ? "+" : "−"} ${S(b)}) ${X} ${S(c)}`;
  return ans(l, form(r, `What is the value of ${e}?`, `Work out ${e}.`) + SF(r), fMul(i, c), [[z, "The parentheses come first."], [i, "That is only the value in the parentheses."], [fMul(plus ? fSub(a, b) : fAdd(a, b), c), `The sign in the parentheses is ${plus ? "+" : "−"}.`]], `In the parentheses: ${S(i)}. ${how([i, c])}`);
};
const yMis: Gen = (r, l) => {
  const [x, f, y, g] = re(() => { const x = int(r, 3, 9), y = int(r, 2, 8), f = frac(r, LOW), g = frac(r, LOW); return x !== y && !eq(f, g) && den(fAdd(fMul(K(x), g), fMul(f, K(y)))) <= 24 ? [x, f, y, g] as const : undefined; }), z = fAdd(K(x * y), fMul(f, g)), A = fMul(K(x), g), B = fMul(f, K(y)), a = who(r);
  return ans(l, form(r, `${a} writes ${S(mk(x, f))} ${X} ${S(mk(y, g))} = ${S(z)}, but multiplied only whole by whole and fraction by fraction. How much is missing?`, `${S(mk(x, f))} ${X} ${S(mk(y, g))} is not ${S(z)}: two parts were forgotten. How much must be added?`), fAdd(A, B), [[A, `That is only ${x} ${X} ${S(g)}. One more part is missing.`], [B, `That is only ${S(f)} ${X} ${y}. One more part is missing.`], [fMul(mk(x, f), mk(y, g)), "That is the whole product, not the missing part."], [fAdd(f, g), "Each fraction is multiplied by the other whole number."]], `The missing parts are ${x} ${X} ${S(g)} = ${S(A)} and ${S(f)} ${X} ${y} = ${S(B)}.`);
};

// ======================= 1.3.3 multiply fractions: word problems =======================
const zWalk: Gen = (r, l) => {
  const [a, b] = mm(() => mixed(r, u(3, 2), u(12, 9), LOW), () => mixed(r, 1, 4, [2, 3, 4, 6]), 12), n = who(r);
  return calc(r, l, form(r, `${n} skates ${am(S(a), "km")} an hour. How many ${many("km")} is that in ${S(b)} hours?`, `A barge goes ${am(S(a), "km")} in an hour. How far does it go in ${S(b)} hours, in ${many("km")}?`), [a, b]);
};
const zLeft: Gen = (r, l) => {
  const [a, b] = re(() => { const a = frac(r, [5, 7, 8, 9, 10], 2), b = mixed(r, u(3, 2), u(12, 8), LOW); return den(fMul(a, b)) <= 12 && a[0] * 2 !== a[1] ? [a, b] : undefined; }), g: R = [a[1] - a[0], a[1]], s = fMul(g, b), n = who(r);
  return ans(l, form(r, `A jug holds ${am(S(b), "L")} of tea. The class drinks ${S(a)} of it. How many ${many("L")} are left?`, `${n} has ${am(S(b), "L")} of paint and uses ${S(a)} of it for a fence. How many ${many("L")} are left?`), s, [[fMul(a, b), "That is the part that is gone."], [fSub(b, a), `${S(a)} of the whole amount is gone, not ${S(a)} ${one("L")}.`], [fMul(b, [a[0], a[1] * 2]), "That is only half of the part that is gone."]], `${S(g)} are left: ${how([g, b])}`);
};
const zArea: Gen = (r, l) => {
  const [a, b, c] = re(() => { const a = mixed(r, u(5, 6), u(9, 12), LOW), b = mixed(r, 3, 6, LOW), c = mixed(r, 1, 2, LOW), s = fSub(fMul(a, b), fMul(c, c)); return den(s) <= 36 && den(fMul(a, b)) <= 24 && val(a) > val(b) ? [a, b, c] : undefined; }), A = fMul(a, b), B = fMul(c, c), s = fSub(A, B);
  return ans(l, form(r, `A wall is ${S(a)} by ${am(S(b), "m")}, with a square window that has sides of ${am(S(c), "m")}. How many square ${many("m")} of the wall must be painted?`, `From a sheet of ${S(a)} by ${am(S(b), "m")} a square with sides of ${am(S(c), "m")} is cut out. What area is left, in square ${many("m")}?`), s, [[A, "The square was not taken away."], [fSub(A, c), "Take away the area of the square, not its side."], [fAdd(A, B), "The square is taken away, not added."]], `${S(a)} ${X} ${S(b)} = ${S(A)} and ${S(c)} ${X} ${S(c)} = ${S(B)}. Subtract.`);
};
const zMap: Gen = (r, l) => {
  const [a, b, c] = re(() => { const a = mixed(r, u(10, 5), u(25, 15), LOW), b = mixed(r, 2, 6, [2, 4, 8, 5]), c = frac(r, [2, 3, 4, 5]); const p = fMul(a, b, c); return den(p) <= 12 && den(fMul(a, b)) <= 16 ? [a, b, c] : undefined; }), t = fMul(a, b);
  return ans(l, form(r, `On a map, 1 ${one("cm")} stands for ${am(S(a), "km")}. A river is ${am(S(b), "cm")} long on the map, and ships can use ${S(c)} of it. How many ${many("km")} can they use?`, `1 ${one("cm")} on a map is ${am(S(a), "km")}. A road is ${am(S(b), "cm")} long on the map, and ${S(c)} of it is new. How many ${many("km")} are new?`), fMul(t, c), [[t, "That is the whole length."], [fMul(a, c), `The length on the map, ${S(b)}, was left out.`], [fMul(b, c), `Multiply by the ${many("km")} for each ${one("cm")} too.`], [fMul(t, [c[1] - c[0], c[1]]), "That is the other part."]], `${S(a)} ${X} ${S(b)} = ${S(t)}. Then ${how([t, c])}`);
};
const zClass: Gen = (r, l) => {
  const [t, a, b] = re(() => { const a = frac(r, [3, 4, 5, 8, 9], 2), b = frac(r, [4, 5, 6, 7, 8], 2), t = a[1] * b[1] * int(r, 3, 12); return a[0] * 2 !== a[1] && b[0] * 2 !== b[1] && t >= 120 && t <= 720 && !eq(a, b) ? [t, a, b] as const : undefined; }), p = fMul(K(t), a), s = (p[0] / p[1] / b[1]) * (b[1] - b[0]);
  const q = p[0] / p[1];
  return nq(l, form(r, `${S(a)} of the ${t} students at a school are in a club. Of these, ${S(b)} play a sport, and the others make music. How many make music?`, `A theater has ${t} seats, and ${S(a)} of them are sold. Of the sold seats, ${S(b)} are downstairs and the rest are on the balcony. How many balcony seats are sold?`), s, [[(q / b[1]) * b[0], `That is ${S(b)}, the other part.`], [q, "That is only the first step."], [(t / b[1]) * (b[1] - b[0]), `Take ${S(b)} of ${q}, not of all ${t}.`], [t - q, "Those are not part of the first group at all."]], `${S(a)} of ${t} is ${q}, and ${S([b[1] - b[0], b[1]])} of ${q} is ${s}.`);
};
const zCost: Gen = (r, l) => {
  const [a, b, c] = re(() => { const a = mixed(r, 3, u(8, 11), LOW), b = mixed(r, 2, 6, LOW), c = int(r, 9, 36), t = fMul(a, b, K(c)); return isWhole(t) && !isWhole(fMul(a, b)) && !eq(a, b) ? [a, b, c] as const : undefined; }), A = fMul(a, b), t = fMul(A, K(c)), w = Math.floor(val(a)) * Math.floor(val(b));
  return nq(l, form(r, `A kitchen floor is ${S(a)} by ${am(S(b), "m")}. Tiles cost $${c} a square ${one("m")}. How many dollars do the tiles cost?`, `Glass costs $${c} a square ${one("m")}. How many dollars does a glass wall of ${S(a)} by ${am(S(b), "m")} cost?`), t[0] / t[1], [[w * c, "The fractions were left out."], [Math.round(val(fAdd(a, b)) * 2) * c, "That uses the way around, not the area."], [Math.ceil(val(A)) * c, `The area is ${S(A)}; do not round it up.`], [Math.floor(val(A)) * c, `The area is ${S(A)}; do not round it down.`]], `The area is ${S(A)} square ${many("m")}, and ${S(A)} ${X} ${c} = ${cm(t[0] / t[1])}.`);
};

// ======================= 1.3.4 multiply two fractions using models =======================
const SQ = "The square is 1 whole.";
const g1 = (r: Rnd): [R, R] => re(() => { const a = frac(r, [4, 5, 6, 7, 8, 9], 2), b = frac(r, [3, 4, 5, 6, 7], 2); return !eq(a, b) && a[0] < a[1] - 1 && a[1] !== b[1] ? [a, b] : undefined; });
const rest = (a: R): R => [a[1] - a[0], a[1]];
const nProd: Gen = (r, l) => {
  const [a, b] = g1(r);
  return calc(r, l, form(r, `${SQ} The green part shows ${S(a)} ${X} ${S(b)}. What fraction of the square is green?`, `${SQ} Use the green part: what is ${S(a)} ${X} ${S(b)}?`) + SF(r), [a, b], { extra: grid(a, b, { mode: "mix" }) });
};
const nWhite: Gen = (r, l) => {
  const [a, b] = g1(r), white = r() < 0.5, x = white ? rest(a) : a, y = rest(b), n = a[1] * b[1], p = fMul(x, y);
  return ans(l, form(r, `${SQ} What fraction of the square is ${white ? "white" : "blue"}?`, `${SQ} How much of it is ${white ? "white" : "blue"}, not ${white ? "blue, yellow or green" : "green"}?`) + SF(r), p, [[fMul(a, b), "That is the green part."], [white ? fMul(a, y) : x, white ? "That is the blue part." : "A part of these columns is green, not blue."], [fMul(rest(a), b), "That is the yellow part."], [[n - a[0] * b[0], n], "That is all that is not green."]], `${x[0]} ${X} ${y[0]} = ${x[0] * y[0]} of the ${n} small parts, and that is ${S(x)} ${X} ${S(y)}.`, grid(a, b, { mode: "mix" }));
};
const nMiss: Gen = (r, l) => {
  const [a, b] = g1(r), p = red(fMul(a, b));
  return ans(l, `${SQ} ${form(r, `The green part is ${S(p)}. Which number is missing? ${S(a)} ${X} ___ = ${S(p)}`, `The blue and green columns are ${S(a)}, and the green part is ${S(p)}. Find the missing factor: ${S(a)} ${X} ___ = ${S(p)}`)}`, b, [[rest(b), "Those rows are not shaded."], [[b[0], a[1]], "Count the rows for the denominator, not the columns."], [inv(b), "That is the fraction turned around."]], `${b[0]} of the ${b[1]} rows are shaded.`, grid(a, b, { mode: "mix" }));
};
const nWhich: Gen = (r, l) => {
  const [a, b] = g1(r), j = (x: R, y: R) => `${raw(x)} ${X} ${raw(y)}`;
  return tq(l, form(r, `${SQ} Which product does the green part show?`, `${SQ} The green part is the answer to which multiplication?`), j(a, b), shuffled(r, [[j(rest(a), b), "That is the yellow part."], [j(a, rest(b)), "That is the blue part."], [j([a[0], b[1]], [b[0], a[1] + (b[0] >= a[1] ? b[0] : 0)]), "The numbers of columns and rows are mixed up."], [j(rest(a), rest(b)), "That is the white part."]] as TCand[]).filter(([o]) => !o.endsWith("/1")), `${a[0]} of ${a[1]} columns and ${b[0]} of ${b[1]} rows are shaded.`, grid(a, b, { mode: "mix" }));
};
const nCount: Gen = (r, l) => {
  const [a, b, c, d] = re(() => { const a = frac(r, [3, 4, 5, 6], 2), b = frac(r, [3, 4, 5, 6], 2), c = a[1] * int(r, 2, 4), d = b[1] * int(r, 2, 4); return !eq(a, b) && c !== d ? [a, b, c, d] as const : undefined; }), x = (c / a[1]) * a[0], y = (d / b[1]) * b[0];
  return nq(l, form(r, `A square is cut into ${c} columns and ${d} rows. ${S(a)} of the columns are blue and ${S(b)} of the rows are yellow. How many small parts have both colors?`, `A model for ${S(a)} ${X} ${S(b)} has ${c} columns and ${d} rows. How many of its small parts show the product?`), x * y, [[a[0] * b[0], "Find how many columns and how many rows are shaded first."], [x + y, "Multiply the shaded columns by the shaded rows."], [c * d, "Those are all the small parts."], [x * d, "Those are all parts of the shaded columns."]], `${S(a)} of ${c} is ${x}, and ${S(b)} of ${d} is ${y}: ${x} ${X} ${y} = ${x * y}.`);
};
const nBig: Gen = (r, l) => {
  const [a, b] = re(() => { const n = pick(r, [3, 4, 5, 6]), a: R = [int(r, n + 1, 2 * n - 1), n], b = frac(r, [3, 4, 5, 6], 2); return prime(a[0], n) && a[1] !== b[1] ? [a, b] : undefined; }), p = fMul(a, b);
  return ans(l, form(r, `Each big square is 1 whole. The green part shows ${raw(a)} ${X} ${S(b)}. What is the product?`, `Each big square is 1 whole. How much is green: what is ${raw(a)} ${X} ${S(b)}?`) + SF(r), p, [[[a[0] * b[0], 2 * a[1] * b[1]], "One whole is one big square, not both."], [b, "That is only the green part of the first square."], [fMul([a[0] - a[1], a[1]], b), "That is only the green part of the second square."]], `${a[0]} ${X} ${b[0]} = ${a[0] * b[0]} green parts, and each is 1/${a[1] * b[1]} of a whole: ${S(p)}.`, grid(a, b, { mode: "mix" }));
};

// ======================= 1.3.5 estimate products of mixed numbers =======================
const rw = (a: R) => Math.round(val(a)), lo = (a: R) => Math.floor(val(a));
/** a mixed number that is rounded up, or down (never a half) */
const near = (r: Rnd, a: number, b: number, up: boolean, dens = [5, 6, 7, 8, 9]): R => re(() => { const x = mixed(r, a, b, dens), f = val(x) % 1; return (up ? f > 0.6 : f < 0.4) ? x : undefined; });
const any = (r: Rnd, a: number, b: number) => near(r, a, b, r() < 0.5);
const kNear: Gen = (r, l) => {
  const a = near(r, 21, 98, r() < 0.7), b = any(r, 6, 19), v = rw(a) * rw(b);
  return nq(l, form(r, `Round each number to the nearest whole number. About how much is ${S(a)} ${X} ${S(b)}?`, `Estimate ${S(a)} ${X} ${S(b)} with the nearest whole numbers.`), v, [[lo(a) * lo(b), "Look at the fractions: more than one half rounds up."], [(lo(a) + 1) * (lo(b) + 1), "Look at the fractions: less than one half rounds down."], [rw(a) + rw(b), "Multiply the rounded numbers; do not add."], [(rw(a) + 1) * rw(b), "The first number is rounded wrong."]], `${rw(a)} ${X} ${rw(b)} = ${cm(v)}.`, rw(b));
};
const HALF: R[] = [[4, 9], [5, 9], [5, 11], [6, 11], [6, 13], [7, 13], [7, 15], [8, 15], [8, 17], [9, 17]];
const kHalf: Gen = (r, l) => {
  const f = pick(r, HALF), a = re(() => { const a = any(r, 23, 98); return rw(a) % 2 === 0 ? a : undefined; }), w = rw(a);
  return nq(l, form(r, `${S(f)} is close to 1/2. About how much is ${S(f)} ${X} ${S(a)}?`, `Use a benchmark for ${S(f)} and the nearest whole number for ${S(a)}. About how much is ${S(f)} ${X} ${S(a)}?`), w / 2, [[w, "That rounds the fraction to 1, but it is close to 1/2."], [2 * w, "Take one half of the number, not 2 times the number."], [Math.round(w / 4), "That is a fourth of the number."]], `Half of ${w} is ${w / 2}.`);
};
const kBetween: Gen = (r, l) => {
  const [a, b] = re(() => { const a = mixed(r, 4, 19, [3, 4, 5, 6, 7, 8]), b = mixed(r, 3, 12, [3, 4, 5, 6, 7, 8]); return lo(a) !== lo(b) && !isWhole(fMul(a, b)) ? [a, b] : undefined; }), x = lo(a), y = lo(b), v = val(a) * val(b), t = (i: number, j: number) => `${x + i} ${X} ${y + j} and ${x + i + 1} ${X} ${y + j + 1}`;
  const bad = shuffled(r, [[-1, -1], [1, 1], [-1, 0], [1, 0], [0, 1], [-2, 0], [2, 0], [2, 1], [-2, -1]]).filter(([i, j]) => x + i > 0 && y + j > 0 && !((x + i) * (y + j) <= v && v <= (x + i + 1) * (y + j + 1))).map(([i, j]): TCand => [t(i, j), `The product is ${(x + i) * (y + j) > v ? "less" : "greater"} than both.`]);
  return tq(l, form(r, `Between which two products is ${S(a)} ${X} ${S(b)}?`, `Round both numbers down, then both up. Between which products must ${S(a)} ${X} ${S(b)} lie?`), t(0, 0), bad, `${S(a)} is between ${x} and ${x + 1}, and ${S(b)} is between ${y} and ${y + 1}.`);
};
const kOver: Gen = (r, l) => {
  const up = r() < 0.5, a = near(r, 11, 60, up), b = near(r, 3, 19, up);
  return about(l, form(r, `${S(a)} ${X} ${S(b)} is about ${rw(a)} ${X} ${rw(b)}. Is this estimate greater or less than the exact answer?`, `${who(r)} estimates ${S(a)} ${X} ${S(b)} with ${rw(a)} ${X} ${rw(b)}. How does the estimate compare with the exact answer?`), up, `Both factors were rounded ${up ? "up" : "down"}, so the estimate is too ${up ? "great" : "small"}.`);
};
const kStory: Gen = (r, l) => {
  const a = any(r, 21, 79), b = any(r, 3, 9), c = pick(r, [10, 20, 30, 50]), v = rw(a) * rw(b) * c;
  return nq(l, form(r, `A machine fills ${S(a)} boxes in one hour and runs for ${S(b)} hours. Each box holds ${c} pens. With the nearest whole numbers, about how many pens is that?`, `A bakery uses ${S(a)} bags of flour a week. One bag is enough for ${c} loaves. Use the nearest whole numbers: about how many loaves does it bake in ${S(b)} weeks?`), v, [[rw(a) * rw(b), `One step is missing: ${X} ${c}.`], [lo(a) * lo(b) * c, "Look at the fractions: more than one half rounds up."], [(rw(a) + rw(b)) * c, "Multiply the rounded numbers; do not add."], [rw(a) * c, `The number ${S(b)} was left out.`]], `${rw(a)} ${X} ${rw(b)} = ${rw(a) * rw(b)}, and ${rw(a) * rw(b)} ${X} ${c} = ${cm(v)}.`, c);
};
const kReason: Gen = (r, l) => {
  const [a, b] = re(() => { const a = mixed(r, 11, 48, [3, 4, 5, 6, 8]), b = mixed(r, 3, 9, [3, 4, 5, 6, 8]); return den(fMul(a, b)) <= 24 && !isWhole(fMul(a, b)) ? [a, b] : undefined; }), p = fMul(a, b), e = `An estimate gives about ${rw(a)} ${X} ${rw(b)} = ${rw(a) * rw(b)}.`;
  return vq(l, form(r, `Only one of these can be ${S(a)} ${X} ${S(b)}. Which one? Estimate.`, `Do not work it out. Which number is ${S(a)} ${X} ${S(b)}?`), S(p), shuffled(r, [[S(fAdd(a, b)), "That is the sum."], [S(fMul(p, [2, 1])), "That is far too much."], [S(fMul(p, [1, 2])), "That is far too little."], [S(fAdd(K(lo(p) * 10), [p[0] % p[1], p[1]])), "That is about ten times too much."]] as TCand[]), e);
};

// ======================= 1.3.6 multiply with mixed numbers using area models =======================
const g3 = (r: Rnd): [R, R] => re(() => { const a = mixed(r, 1, 2, [2, 3, 4, 5]), b = mixed(r, 1, r() < 0.3 ? 2 : 1, [2, 3, 4]); return !eq(a, b) && a[1] !== b[1] && lo(a) * lo(b) < 4 ? [a, b] : undefined; });
const four = (a: R, b: R) => { const w = K(lo(a)), z = K(lo(b)), f: R = [a[0] % a[1], a[1]], g: R = [b[0] % b[1], b[1]]; return [fMul(w, z), fMul(f, z), fMul(w, g), fMul(f, g)]; };
const pg = (a: R, b: R) => grid(a, b, { mode: "parts" });
const jProd: Gen = (r, l) => {
  const [a, b] = g3(r);
  return calc(r, l, form(r, `${EACH} The colored rectangle shows ${S(a)} ${X} ${S(b)}. What is the product?`, `${EACH} Use the four colored parts: what is ${S(a)} ${X} ${S(b)}?`) + SF(r), [a, b], { extra: pg(a, b) });
};
const jPart: Gen = (r, l) => {
  const [a, b] = g3(r), P = four(a, b), i = int(r, 1, 3), c = ["blue", "orange", "yellow", "green"], w = lo(a), z = lo(b), f = S([a[0] % a[1], a[1]]), g = S([b[0] % b[1], b[1]]);
  return ans(l, form(r, `${EACH} The rectangle shows ${S(a)} ${X} ${S(b)}. How much is its ${c[i]} part?`, `The four parts together are ${S(a)} ${X} ${S(b)}, and each big square is 1 whole. What is the value of the ${c[i]} part?`) + SF(r), P[i], shuffled(r, [0, 1, 2, 3].filter((j) => j !== i)).map((j): RC => [P[j], `That is the ${c[j]} part.`]), ["", `It is ${f} wide and ${z} tall.`, `It is ${w} wide and ${g} tall.`, `It is ${f} wide and ${g} tall.`][i], pg(a, b));
};
const jMiss: Gen = (r, l) => {
  const [a, b] = re(() => { const a = mixed(r, 2, 9, LOW), b = mixed(r, 2, 7, LOW); return lo(a) !== lo(b) && a[1] !== b[1] && new Set(four(a, b).map(S)).size === 4 ? [a, b] : undefined; }), P = four(a, b), i = int(r, 0, 3), o = P.filter((_, j) => j !== i).map(S), w = lo(a), z = lo(b), f: R = [a[0] % a[1], a[1]], g: R = [b[0] % b[1], b[1]], [x, y] = [[K(w), K(z)], [f, K(z)], [K(w), g], [f, g]][i];
  return ans(l, form(r, `An area model for ${S(a)} ${X} ${S(b)} has four parts. Three of them are ${o[0]}, ${o[1]} and ${o[2]}. What is the fourth part?`, `${S(a)} ${X} ${S(b)} is split into four parts: ${o[0]}, ${o[1]}, ${o[2]} and one more. How much is the missing part?`), P[i], [[fAdd(x, y), "The sides of a part are multiplied, not added."], [fMul(a, b), "That is the whole product."], [i === 3 ? fMul(f, K(z)) : fMul(f, g), i === 3 ? "That part is there already." : "That is another part."], [y, "That is only one side of the part."]], `The missing part is ${S(x)} ${X} ${S(y)} = ${S(P[i])}.`);
};
const jCount: Gen = (r, l) => {
  const [a, b] = g3(r), n = a[0] * b[0], d = a[1] * b[1], sq = Math.ceil(val(a)) * Math.ceil(val(b)), t = (p: number, q: number) => `${p} parts of 1/${q}`;
  return tq(l, form(r, `${EACH} How many small parts are colored, and what fraction of a whole is each?`, `${EACH} Which small parts make up the colored rectangle?`), t(n, d), shuffled(r, [[t(n, d * sq), "The fraction is a part of one big square, not of all of them."], [t(n, a[1] + b[1]), "Multiply the columns and rows of one big square; do not add them."], [t(sq * d, d), "Those are all small parts, the white ones too."], [t(n - a[1] * b[1], d), "One big square is missing."]] as TCand[]), `${a[0]} columns ${X} ${b[0]} rows = ${n} parts, and one big square has ${a[1]} ${X} ${b[1]} = ${d}.`, pg(a, b));
};
const jSum: Gen = (r, l) => {
  const [a, b] = re(() => { const a = mixed(r, 2, 9, LOW), b = mixed(r, 2, 7, LOW); return lo(a) !== lo(b) && a[1] !== b[1] ? [a, b] : undefined; }), P = four(a, b), w = lo(a), z = lo(b), f: R = [a[0] % a[1], a[1]], g: R = [b[0] % b[1], b[1]], j = (...x: R[]) => x.map(S).join(" + "), v = val(fMul(a, b));
  return tq(l, form(r, `Which sum adds the four parts of an area model for ${S(a)} ${X} ${S(b)}?`, `Split both numbers into wholes and fractions. Which sum is equal to ${S(a)} ${X} ${S(b)}?`), j(...P), shuffled(r, ([[[P[0], P[3]], "Two of the four parts are missing."], [[P[0], f, g, P[3]], "Each fraction is multiplied by the other whole number."], [[P[0], fMul(K(w), f), fMul(K(z), g), P[3]], "Each fraction is multiplied by the whole number of the other factor."], [[K(w + z), P[1], P[2], P[3]], `The whole numbers are multiplied: ${w} ${X} ${z}.`]] as [R[], string][]).filter(([x]) => Math.abs(x.reduce((s, y) => s + val(y), 0) - v) > 1e-9).map(([x, t]): TCand => [j(...x), t])), `${w} ${X} ${z}, ${S(f)} ${X} ${z}, ${w} ${X} ${S(g)} and ${S(f)} ${X} ${S(g)}.`);
};
const jMore: Gen = (r, l) => {
  const [a, b] = g3(r), P = four(a, b), s = fSub(fMul(a, b), P[0]);
  return ans(l, form(r, `${EACH} The rectangle shows ${S(a)} ${X} ${S(b)}. How much greater is it than its blue part?`, `${EACH} How much do the orange, the yellow and the green part of ${S(a)} ${X} ${S(b)} make together?`) + SF(r), s, [[fMul(a, b), "That is the whole rectangle, with the blue part."], [fAdd(P[1], P[2]), "The green part is missing."], [fAdd(P[1], P[3]), "The yellow part is missing."], [fAdd(P[2], P[3]), "The orange part is missing."]], `${S(P[1])} + ${S(P[2])} + ${S(P[3])} = ${S(s)}.`, pg(a, b));
};

// ======================= 1.4.1 divide whole numbers and fractions using models =======================
/** a way w, hops of k/n, all whole: at most 20 parts on the line */
const HOPS: [number, number, number][] = [[3, 3, 4], [3, 3, 5], [4, 4, 3], [4, 4, 5], [5, 5, 3], [5, 5, 4], [6, 3, 2], [6, 2, 3], [9, 3, 2], [10, 5, 2], [4, 2, 5], [2, 2, 9], [5, 5, 2], [3, 3, 7]];
/** hops with a part of a hop left at the end */
const OVER: [number, number, number][] = [[3, 2, 5], [5, 3, 4], [4, 3, 5], [5, 4, 3], [5, 3, 2], [4, 3, 4], [3, 5, 6], [7, 5, 2], [4, 5, 3], [2, 5, 7], [3, 4, 5], [5, 7, 4], [2, 3, 10], [3, 5, 4]];
const dEq: Gen = (r, l) => {
  const [w, k, n] = pick(r, HOPS), q = (w * n) / k, f = `${k}/${n}`;
  return tq(l, form(r, "The hops start at 0. Which division do they show?", "Which division sentence belongs to this number line?"), `${w} ${D} ${f} = ${q}`, shuffled(r, [[`${w} ${D} ${f} = ${w * n}`, "That counts the small parts, not the hops."], [`${q} ${D} ${f} = ${w}`, `${q} is the number of hops, not the whole way.`], [`${f} ${D} ${w} = ${q}`, "The whole way is divided by one hop, not the other way around."], [`${w} ${X} ${f} = ${q}`, "The hops divide the way; that is not a multiplication by one hop."]] as TCand[]), `The way is ${w} long, each hop is ${f}, and there are ${q} hops.`, line(n, w, { hops: q, step: k }));
};
const dShare: Gen = (r, l) => {
  const [n, k, m, j] = re(() => { const n = int(r, 4, 9), k = int(r, 2, n - 1), m = int(r, 4, 6), j = int(r, 2, m - 1); return prime(k, n) && m !== n ? [n, k, m, j] : undefined; });
  return ans(l, form(r, `${k}/${n} of the square is shared equally by ${m} friends, one row each. The green part is for ${j} of them. What fraction of the square is green?`, `${k}/${n} of the square is cut into ${m} equal rows, and ${j} of these are green. How much of the square is green?`) + SF(r), [k * j, n * m], [[[k, n * m], `That is ${k}/${n} ${D} ${m}, one row only.`], [[j, m], `That is a part of ${k}/${n}, not of the whole square.`], [[k * (m - j), n * m], "That is the blue part."], [[k * j, n + m], "The parts of the square are columns times rows."]], `One row is ${k}/${n} ${D} ${m} = ${S([k, n * m])}, and ${j} of them are ${S([k * j, n * m])}.`, grid([k, n], [j, m], { mode: "mix" }));
};
const dRest: Gen = (r, l) => {
  const [w, k, n] = pick(r, OVER), t = w * n, f = Math.floor(t / k), z = t % k;
  return ans(l, form(r, `Each hop is ${k}/${n} long. What fraction of a hop fits between the last arrow and ${w}?`, `${f} hops of ${k}/${n} do not quite reach ${w}. What fraction of one more hop is needed?`), [z, k], [[[z, n], `The rest is ${z}/${n} of a whole, but a hop has ${k} parts.`], [[k - z, k], "That is the part of the next hop past the end."], [[1, n], "That is one small part of a whole."], [[k, n], "That is a whole hop."]], `${z} small part${z === 1 ? " is" : "s are"} left, and a hop has ${k}: ${w} ${D} ${k}/${n} = ${S([t, k])}.`, line(n, w, { hops: f, step: k }));
};
const dHop: Gen = (r, l) => {
  const [N, A, h] = re(() => { const N = pick(r, [8, 9, 10, 12, 14, 15, 16, 18]), h = int(r, 2, 7), s = int(r, 1, 4), A = h * s; return A < N && gcd(A, N) > 1 && A !== N / 2 ? [N, A, h] : undefined; }), a = S([A, N]);
  return ans(l, form(r, `Point A is at ${a}, and ${h} equal hops lead to it. What is ${a} ${D} ${h}?`, `${h} equal hops go from 0 to A, and A is at ${a}. How long is one hop?`) + SF(r), [A / h, N], [[[A * h, N], `That multiplies by ${h}.`], [[1, h], `That is a hop when the way is 1, not ${a}.`], [[A / h, A], "The denominator is the parts from 0 to 1, not to A."], [fSub([A, N], [A / h, N]), "That is the way without one hop."]], `${a} is ${A}/${N}, and ${A} parts ${D} ${h} = ${A / h}: one hop is ${A / h}/${N}${S([A / h, N]) === `${A / h}/${N}` ? "" : ` = ${S([A / h, N])}`}.`, line(N, 1, { hops: h, step: A / h, pts: [[A, "A"]] }));
};
const dLeft: Gen = (r, l) => {
  const [w, k, n] = re(() => { const w = int(r, 2, 4), n = pick(r, [4, 5, 6, 8]), k = int(r, 2, n - 1); return prime(k, n) && (w * n) % k ? [w, k, n] : undefined; }), t = w * n, q = Math.floor(t / k), z = t % k, o = (c: number, x: string) => `${c} children, ${x} loaf`;
  return tq(l, form(r, `Each strip is a loaf of bread. Every child gets ${k}/${n} of a loaf. How many children get a full share, and how much is left?`, `The ${w} strips are ${w} loaves. A share is ${k}/${n} of a loaf. For how many children are there full shares, and what is left over?`), o(q, S([z, n])), shuffled(r, [[o(q, S([z, k])), `The rest is ${S([z, k])} of a share, not of a loaf.`], [o(q + 1, S([k - z, n])), "The last child would not get a full share."], [o(t, S([k, n])), "That counts the small parts, not the shares."], [o(q - 1, S([z, n])), "One more full share is possible."]] as TCand[]).filter(([o2]) => !/ \d+ loaf/.test(o2)), `${t} parts ${D} ${k} = ${q}, and ${z} part${z === 1 ? " is" : "s are"} left: ${S([z, n])} of a loaf.`, { pic: { kind: "fbar", bars: Array.from({ length: w }, () => ({ n, k: n })) } });
};
const dSay: Gen = (r, l) => {
  const [k, n] = frac(r, [5, 6, 7, 8, 9, 10], 2), w = int(r, 3, 12), f = `${k}/${n}`, a = r() < 0.5, e = a ? `${w} ${D} ${f}` : `${f} ${D} ${w}`;
  const O = [`How many ${f} fit into ${w}`, `${f} shared equally by ${w}`, `${w} groups of ${f}`, `${f} added to ${w}`], why = ["That divides the whole number by the fraction.", "That divides the fraction by the whole number.", "Equal groups put together are a multiplication.", "That is an addition, not a division."];
  return tq(l, form(r, `What does ${e} mean?`, `Which words belong to ${e}?`), O[a ? 0 : 1], shuffled(r, [a ? 1 : 0, 2, 3]).map((i): TCand => [O[i], why[i]]), a ? `Count the groups of ${f} in ${w}.` : `Split ${f} into ${w} equal shares.`);
};

// ======================= 1.4.2 divide fractions and whole numbers =======================
const fA: Gen = (r, l) => {
  const [w, f] = re(() => { const w = int(r, 6, 30), f = frac(r, [5, 6, 7, 8, 9, 10, 11, 12], 3), q = div(K(w), f); return !isWhole(q) && den(q) <= 9 ? [w, f] as const : undefined; });
  return quot(r, l, form(r, `What is ${w} ${D} ${S(f)}?`, `Divide ${w} by ${S(f)}.`) + SF(r), K(w), f);
};
const fB: Gen = (r, l) => {
  const [f, m] = re(() => { const f = frac(r, BIG, 6), m = int(r, 4, 15); return gcd(f[0], m) > 1 ? [f, m] as const : undefined; });
  return quot(r, l, form(r, `What is ${S(f)} ${D} ${m}?`, `Divide ${S(f)} by ${m}.`) + SF(r), f, K(m), { first: [[[f[0], f[1] + m], "That adds the denominator and the whole number."]] });
};
const fC: Gen = (r, l) => {
  const ask = (e: string) => form(r, `Which number is missing? ${e}`, `Find the missing number: ${e}`);
  if (r() < 0.5) {
    const [f, m, q] = re(() => { const f = frac(r, [8, 9, 10, 12, 14, 15, 16], 3), m = int(r, 4, 12), q = red(div(f, K(m))); return q[1] <= 60 ? [f, m, q] as const : undefined; });
    return nq(l, ask(`${S(f)} ${D} ___ = ${S(q)}`), m, [[q[1] - f[1], "That compares only the denominators, and subtracts."], [f[0] * 2, `${S(f)} ${D} ${f[0] * 2} is ${S(div(f, K(f[0] * 2)))}.`], [m * 2, `${S(f)} ${D} ${m * 2} is only half as much.`]], `${S(f)} ${D} ${S(q)} = ${m}, and ${S(f)} ${X} 1/${m} = ${S(q)}.`);
  }
  const [f, q, w] = re(() => { const f = frac(r, [5, 6, 7, 8, 9, 10], 2), w = int(r, 4, 24), q = div(K(w), f); return !isWhole(q) && den(q) <= 7 ? [f, q, w] as const : undefined; });
  return nq(l, ask(`___ ${D} ${S(f)} = ${S(q)}`), w, [[Math.floor(val(q)), "That is the whole number of the quotient."], [Math.round(val(div(q, f))), `Multiply back by ${S(f)}; do not divide again.`], [w * 2, "That would make the quotient two times as great."]], `Multiply back: ${S(q)} ${X} ${S(f)} = ${w}.`);
};
const fD: Gen = (r, l) => {
  const [w, f, m] = re(() => { const w = int(r, 6, 40), f = frac(r, [3, 4, 5, 6, 7, 8, 9], 2), m = int(r, 3, 12), q = div(div(K(w), f), K(m)); return isWhole(div(K(w), f)) && den(q) <= 12 && w !== m ? [w, f, m] as const : undefined; }), a = div(K(w), f), q = div(a, K(m)), e = `${w} ${D} ${S(f)} ${D} ${m}`;
  return ans(l, form(r, `What is ${e}?`, `Work from left to right: ${e}.`), q, [[div(K(w), div(f, K(m))), `Work from left to right: first ${w} ${D} ${S(f)}.`], [a, "The second division is missing."], [div(fMul(K(w), f), K(m)), `The first step is ${w} ${X} ${raw(inv(f))}, not ${X} ${S(f)}.`]], `${w} ${D} ${S(f)} = ${S(a)}, and ${S(a)} ${D} ${m} = ${S(q)}.`);
};
const fE: Gen = (r, l) => {
  const [w, f] = re(() => { const w = int(r, 4, 24), f = frac(r, [3, 4, 5, 6, 7, 8], 2), d = fSub(div(K(w), f), fMul(K(w), f)); return den(d) <= 20 ? [w, f] as const : undefined; }), a = div(K(w), f), b = fMul(K(w), f);
  return ans(l, form(r, `How much greater is ${w} ${D} ${S(f)} than ${w} ${X} ${S(f)}?`, `Subtract the product ${w} ${X} ${S(f)} from the quotient ${w} ${D} ${S(f)}. What is the difference?`), fSub(a, b), [[a, "That is only the quotient."], [b, "That is only the product."], [fSub(a, K(w)), `That compares the quotient with ${w}.`], [fAdd(a, b), "Subtract the product; do not add it."]], `${w} ${D} ${S(f)} = ${S(a)} and ${w} ${X} ${S(f)} = ${S(b)}.`);
};
const fG: Gen = (r, l) => {
  const w = () => int(r, 3, 20), pr = () => S(frac(r, [4, 5, 6, 7, 8, 9], 2)), im = (): R => re(() => { const n = int(r, 3, 8), t = int(r, n + 1, 2 * n); return prime(t, n) ? [t, n] as R : undefined; }), more = r() < 0.6;
  const A = () => `${w()} ${D} ${pr()}`, B = () => `${w()} ${D} ${raw(im())}`, E = () => `${pr()} ${D} ${w()}`, wm = "The divisor is less than 1, so the quotient is greater than the dividend.", wl = "The divisor is greater than 1, so the quotient is less than the dividend.";
  return tq(l, form(r, `Do not divide. Which quotient is ${more ? "greater" : "less"} than its dividend?`, `In which division is the answer ${more ? "greater" : "less"} than the first number?`), more ? A() : r() < 0.5 ? B() : E(), (more ? shuffled(r, [B(), E(), r() < 0.5 ? B() : E(), B()]) : [A(), A(), A(), A(), A()]).map((o): TCand => [o, more ? wl : wm]), more ? "The divisor is less than 1." : "The divisor is greater than 1.");
};

// ======================= 1.4.3 reciprocals =======================
const rcq = (l: Level, q: string, a: R, c: RC[], why: string) => vq(l, q, raw(red(a)), c.filter(([x]) => x[0] > 0 && x[1] > 0).map(([x, t]): TCand => [raw(red(x)), t]), why);
const isOne = (a: string, b: string) => `${a} ${X} ${b} = 1.`;
const rA: Gen = (r, l) => {
  const a = mixed(r, 7, 20, [6, 7, 8, 9, 10, 11, 12]), w = lo(a), f: R = [a[0] % a[1], a[1]];
  return rcq(l, form(r, `What is the reciprocal of ${S(a)}?`, `By which number must you multiply ${S(a)} to get 1?`), inv(a), shuffled(r, [[a, "That is the number itself, written as one fraction."], [inv(f), `The whole number ${w} is lost.`], [[1, w], `The fraction ${S(f)} is lost.`], [fAdd(K(w), inv(f)), "Write the mixed number as one fraction first, then turn it around."]] as RC[]), `${S(a)} = ${raw(a)}. ${isOne(raw(a), raw(inv(a)))}`);
};
const DECS: Dn[] = [[25, 1], [125, 2], [375, 3], [35, 2], [16, 1], [12, 2], [35, 1], [45, 2], [24, 1], [64, 2], [15, 2], [625, 3], [175, 2], [55, 1], [32, 1], [28, 2], [65, 1], [225, 2]];
const rB: Gen = (r, l) => {
  const d = pick(r, DECS), a = red([d[0], 10 ** d[1]]), s = dF(d);
  return rcq(l, form(r, `What is the reciprocal of ${s}, as a fraction in simplest form?`, `${s} times a number is 1. Which number is it?`), inv(a), shuffled(r, [[a, `That is ${s} itself.`], [[1, d[0]], `Write ${s} as a fraction first; the point is lost here.`], [[10, a[0] === 10 ? 3 : d[0]], `Look at the last place of ${s}: which denominator does it have?`], [[a[1], a[0] + a[1]], "That adds the numerator and the denominator."], [[1, Math.max(2, Math.round(num(d)))], `That is the reciprocal of the rounded number.`]] as RC[]), `${s} = ${raw(a)}. ${isOne(raw(a), raw(inv(a)))}`);
};
const rC: Gen = (r, l) => {
  const i = int(r, 0, 2), [a, b] = re(() => { const a = frac(r, MID, 1), b = frac(r, MID, 1), c = i === 0 ? fAdd(a, b) : i === 1 ? fMul(a, b) : fSub(a, b); return a[1] !== b[1] && c[0] > 0 && den(c) <= 40 && red(c)[0] > 1 ? [a, b] : undefined; }), c = red(i === 0 ? fAdd(a, b) : i === 1 ? fMul(a, b) : fSub(a, b)), e = `${S(a)} ${["+", X, "−"][i]} ${S(b)}`;
  return rcq(l, form(r, `What is the reciprocal of ${e}?`, `First find ${e}. What is the reciprocal of the result?`), inv(c), [[c, "That is the result; it must still be turned around."], [i === 0 ? fAdd(inv(a), inv(b)) : i === 1 ? fAdd(inv(a), inv(b)) : [Math.abs(a[1] * b[0] - b[1] * a[0]) || 1, a[0] * b[0]], "Find the result first, and turn it around then."], [i === 0 ? [a[1] + b[1], a[0] + b[0]] : fMul(a, inv(b)), i === 0 ? "Fractions need a common denominator to be added." : "Only one of the numbers was turned around."], [inv(a), `That is only the reciprocal of ${S(a)}.`]], `${e} = ${raw(c)}. ${isOne(raw(c), raw(inv(c)))}`);
};
const rD: Gen = (r, l) => {
  const minus = r() < 0.5, a = re(() => { const a = frac(r, [3, 4, 5, 6, 7, 8, 9], 1); return a[0] > 1 || a[1] < 6 ? a : undefined; }), i = inv(a), s = minus ? fSub(i, a) : fAdd(i, a);
  return ans(l, form(r, minus ? `How much greater is the reciprocal of ${S(a)} than ${S(a)}?` : `What is the sum of ${S(a)} and its reciprocal?`, minus ? `Subtract ${S(a)} from its reciprocal. What is the difference?` : `Add ${S(a)} to its reciprocal. What do you get?`), s, [[K(1), "The product of a number and its reciprocal is 1; that is not asked here."], [i, "That is only the reciprocal."], [minus ? fAdd(i, a) : fSub(i, a), minus ? "Subtract the number; do not add it." : "Add the number; do not subtract it."], [minus ? fSub(K(1), a) : fAdd(K(1), a), "The reciprocal is not 1."]], `${S(i)} ${minus ? "−" : "+"} ${S(a)} = ${S(s)}.`);
};
const rE: Gen = (r, l) => {
  const [a, k, q] = re(() => { const a = mixed(r, 1, 6, [2, 3, 4, 5, 6, 7]), q = int(r, 4, 9) * a[1], k = (q / a[1]) * a[0]; return k <= 200 && a[0] < 30 ? [a, k, q] as const : undefined; });
  return nq(l, form(r, `The reciprocal of a number is ${S(a)}. What is the number times ${k}?`, `A number times ${S(a)} is 1. Multiply this number by ${k}. What do you get?`), q, [[(k / a[0]) * a[1] * 2, "That is two times the right number."], [Math.round(k * val(a)), `The number is ${raw(inv(a))}, not ${S(a)}.`], [Math.round(k / lo(a)), `The fraction of ${S(a)} was left out.`], [k / a[0], `That is only 1/${a[0]} of ${k}.`]], `The number is ${raw(inv(a))}, and ${raw(inv(a))} ${X} ${k} = ${q}.`);
};
const rF: Gen = (r, l) => {
  const g = r() < 0.5, L = re(() => { const L: [string, number][] = [[S(frac(r, [5, 6, 7, 8, 9])), 0], [dF(dd(r, 0.15, 1.9, 2)), 0], [S(mixed(r, 1, 3, [3, 4, 5, 6])), 0], [String(int(r, 2, 6)), 0]].map(([s]) => [s as string, 0]); const v = L.map(([s]) => { const m = /^(?:(\d+) )?(\d+)\/(\d+)$/.exec(s); return m ? Number(m[1] ?? 0) + Number(m[2]) / Number(m[3]) : Number(s); }); L.forEach((x, i) => { x[1] = v[i]; }); return v.every((x, i) => v.every((y, j) => i === j || Math.abs(x - y) > 0.08)) ? L : undefined; });
  const s = [...L].sort((x, y) => x[1] - y[1]), t = g ? s[0] : s[3];
  return tq(l, form(r, `Which of these numbers has the ${g ? "greatest" : "least"} reciprocal?`, `Four numbers are turned into their reciprocals. Which one gives the ${g ? "greatest" : "least"} result?`), t[0], shuffled(r, s.filter((x) => x !== t)).map(([o]): TCand => [o, `This number is ${g ? "greater" : "less"} than ${t[0]}, so its reciprocal is ${g ? "less" : "greater"}.`]), `The ${g ? "least" : "greatest"} number has the ${g ? "greatest" : "least"} reciprocal.`);
};

// ======================= 1.5.1 divide fractions using models =======================
const bars = (...b: R[]): Partial<Question> => ({ pic: { kind: "fbar", bars: b.map(([k, n]) => ({ n, k })) } });
/** hops of k/n toward a/n on a line of at most 20 parts */
const way = (r: Rnd, full: boolean): [number, number, number, number] => re(() => { const n = int(r, 5, 12), k = int(r, 2, 5), a = int(r, 5, 19), to = Math.ceil(a / n), f = a / k; return prime(k, n) && prime(a, n) && k < n && n * to <= 20 && (full ? Number.isInteger(f) && f > 1 : !Number.isInteger(f) && f > 1) ? [a, k, n, to] : undefined; });
const hA: Gen = (r, l) => {
  const [a, k, n, to] = way(r, true), x = S([a, n]), y = `${k}/${n}`;
  return nq(l, form(r, `Point A is at ${x}, and each hop is ${y} long. What is ${x} ${D} ${y}?`, `The hops from 0 to A are ${y} long, and A is at ${x}. What is ${x} ${D} ${y}?`), a / k, [[a, "That counts the small parts, not the hops."], [n, "Those are the parts of one whole."], [a - k, "Divide the parts by the parts of one hop; do not subtract."]], `${a} parts ${D} ${k} parts = ${a / k}.`, 1, line(n, to, { hops: a / k, step: k, pts: [[a, "A"]] }));
};
const hB: Gen = (r, l) => {
  const [a, b, q] = re(() => { const n = pick(r, [2, 3, 4, 5, 6]), m = n * int(r, 2, 4), a = frac(r, [n]), b = frac(r, [m]), q = div(a, b); return m <= 16 && isWhole(q) && q[0] / q[1] >= 2 ? [a, b, q[0] / q[1]] as const : undefined; }), m = b[1] / a[1];
  return nq(l, form(r, `The upper strip shows ${S(a)}, the lower one ${S(b)}. What is ${S(a)} ${D} ${S(b)}?`, `The blue parts are ${S(a)} and ${S(b)}. How many times does the lower one fit into the upper one?`), q, [[a[0] * m, `That counts parts of 1/${b[1]}, but the lower blue part has ${b[0]}.`], [m, "That compares only the denominators."], [b[1], "Those are the parts of the lower strip."]], `${S(a)} is ${a[0] * m}/${b[1]}, and ${a[0] * m} ${D} ${b[0]} = ${q}.`, 1, bars(a, b));
};
const hC: Gen = (r, l) => {
  const [a, k, n, to] = way(r, false), x = S([a, n]), y = `${k}/${n}`, f = Math.floor(a / k), z = a % k;
  return ans(l, form(r, `Point A is at ${x}. Hops of ${y} do not end exactly there. What is ${x} ${D} ${y}?`, `Each hop is ${y} long, and A is at ${x}. How many hops, counting the part of a hop, lead to A?`), [a, k], [[[f * n + z, n], `The rest is ${z}/${n} of a whole, but ${S([z, k])} of a hop.`], [K(f), "That leaves out the part of a hop."], [K(f + 1), "The last hop goes past A."], [[k, a], "The numbers are swapped."]], `${a} parts ${D} ${k} parts = ${S([a, k])}.`, line(n, to, { hops: f, step: k, pts: [[a, "A"]] }));
};
const hPair = (r: Rnd, up: boolean): [R, R] => re(() => { const a = frac(r, [2, 3, 4, 5, 6, 8]), b = frac(r, [3, 4, 5, 6, 8, 9, 10, 12]), q = div(a, b); return a[1] !== b[1] && (up ? val(q) > 1 : val(q) < 1) && den(q) <= 15 && red(q)[0] > 1 && !isWhole(q) ? [a, b] : undefined; });
const hD: Gen = (r, l) => {
  const [a, b] = hPair(r, true), j = (x: R, o: string, y: R) => `${raw(x)} ${o} ${raw(y)}`;
  return tq(l, form(r, "How many times does the lower blue part fit into the upper one? Which expression tells you?", "Compare the blue parts. Which expression tells how many of the lower one make the upper one?"), j(a, D, b), shuffled(r, [[j(b, D, a), "That asks how many times the upper part fits into the lower one."], [j(a, X, b), "That is a part of a part."], [j(a, "−", b), "That tells how much longer the upper part is."], [j(inv(a), D, b), "The upper part is turned around."]] as TCand[]), `The upper part is ${S(a)}, and it is divided by the lower part, ${S(b)}.`, bars(a, b));
};
const hE: Gen = (r, l) => {
  const [a, b] = re(() => { const a = frac(r, [3, 4, 5, 6, 8], 2), b = frac(r, [3, 4, 5, 6, 7, 8], 2); return gcd(a[1], b[1]) < Math.min(a[1], b[1]) && den(div(a, b)) > 1 ? [a, b] : undefined; }), g = gcd(a[1], b[1]), n = (a[1] * b[1]) / g, p = (n / a[1]) * a[0], q = (n / b[1]) * b[0];
  return ans(l, form(r, `A square has ${n} small parts. ${S(a)} of it are ${p} parts, and ${S(b)} of it are ${q} parts. What is ${S(a)} ${D} ${S(b)}?`, `Cut into ${n} equal parts, ${S(a)} is ${p} parts and ${S(b)} is ${q} parts. Use this to find ${S(a)} ${D} ${S(b)}.`), [p, q], [[[q, p], "The numbers are swapped."], [[p, n], `That is ${S(a)} itself.`], [[Math.abs(p - q), n], "That is the difference of the two fractions."], [[p * q, n * n], "That multiplies the fractions."]], `${p} parts ${D} ${q} parts = ${raw([p, q])}${S([p, q]) === raw([p, q]) ? "" : `, or ${S([p, q])}`}.`);
};
const hF: Gen = (r, l) => {
  const [a, b] = hPair(r, false), g = gcd(a[1], b[1]), n = (a[1] * b[1]) / g, p = (n / a[1]) * a[0], q = (n / b[1]) * b[0];
  return ans(l, form(r, `The blue parts are ${S(a)} and ${S(b)}. What fraction of the lower one is as long as the upper one?`, `The upper strip shows ${S(a)}, the lower one ${S(b)}. How much of ${S(b)} fits into ${S(a)}?`), div(a, b), [[div(b, a), "The numbers are swapped."], [fMul(a, b), "That multiplies the fractions."], [fSub(b, a), "That is how much longer the lower one is."], [a, "That is a fraction of the whole strip, not of the blue part."]], `In parts of 1/${n}: ${p} ${D} ${q} = ${S([p, q])}.`, bars(a, b));
};

// ======================= 1.5.2 division models: word problems =======================
const iA: Gen = (r, l) => {
  const [a, k, n, to] = re(() => { const x = way(r, true); return x[0] > x[2] ? x : undefined; }), x = am(S([a, n]), "m"), y = am(`${k}/${n}`, "m");
  return nq(l, form(r, `A ribbon from 0 to A is ${x} long. Each bow takes ${y}. How many bows can be made?`, `Point A shows the end of a path ${x} long. There is a lamp after every ${y}. How many lamps are there?`), a / k, [[a, "That counts the small parts, not the hops."], [n, `Those are the parts of one ${one("m")}.`], [a / k + 1, "The first piece ends at the first arrow; count the hops."]], `${S([a, n])} ${D} ${k}/${n} = ${a / k} hops.`, 1, line(n, to, { hops: a / k, step: k, pts: [[a, "A"]] }));
};
const strips = (t: number, n: number): Partial<Question> => ({ pic: { kind: "fbar", bars: Array.from({ length: Math.ceil(t / n) }, (_, i) => ({ n, k: Math.min(n, t - i * n) })) } });
const iB: Gen = (r, l) => {
  const [t, n, b, q] = re(() => { const b = frac(r, [2, 3, 4, 5, 6]), n = b[1] * int(r, 2, 4), p = (n / b[1]) * b[0], q = int(r, 3, 12), t = p * q; return n <= 12 && t > n && t < 4 * n && t % n && n !== b[1] ? [t, n, b, q] as const : undefined; }), x = S([t, n]);
  return nq(l, form(r, `Each strip is one pan of lasagna, and the ${x} blue pans are left. A portion is ${S(b)} of a pan. How many portions are left?`, `The blue parts show ${x} sheets of felt. A puppet needs ${S(b)} of a sheet. For how many puppets is there felt?`), q, [[t, `That counts parts of 1/${n}, not of ${S(b)}.`], [Math.floor(t / n) * b[1], "The blue part of the last strip counts too."], [Math.round((t / n) * val(b)), `Divide by ${S(b)}; do not multiply.`]], `${x} is ${t}/${n}, and ${S(b)} is ${(n / b[1]) * b[0]}/${n}: ${t} ${D} ${(n / b[1]) * b[0]} = ${q}.`, 1, strips(t, n));
};
const iC: Gen = (r, l) => {
  const [a, k, n, to] = re(() => { const x = way(r, false); return x[0] > x[2] ? x : undefined; }), f = Math.floor(a / k), z = a % k, x = am(S([a, n]), "km"), y = am(`${k}/${n}`, "km"), s = who(r);
  return ans(l, form(r, `Point A is ${x} from the start. One lap around the pond is ${y}. How many laps, counting a part of a lap, does ${s} run to go as far as A?`, `${s} rows ${x}, from 0 to A, and ${y} every hour. How many hours does it take?`), [a, k], [[[f * n + z, n], `The rest is ${z}/${n} ${one("km")}, but it is compared with ${k}/${n}.`], [K(f), "That leaves out the last part."], [K(f + 1), "The last one is not full."], [fMul([a, n], [k, n]), "Divide the two lengths; do not multiply them."]], `${a} parts ${D} ${k} parts = ${S([a, k])}.`, line(n, to, { pts: [[a, "A"]] }));
};
/** the blue part (k of n) of a whole is x: the whole is x ÷ k/n */
const iPart = (r: Rnd): [R, R] => re(() => { const f = frac(r, [3, 4, 5, 6, 7, 8], 2), x = mixed(r, 1, 9, LOW), q = div(x, f); return den(q) <= 8 && !isWhole(q) ? [f, x] : undefined; });
const iD: Gen = (r, l) => {
  const [f, x] = iPart(r), j = (a: R, o: string, b: R) => `${S(a)} ${o} ${S(b)}`;
  return tq(l, form(r, `The strip is a whole road. Its blue part, ${S(f)} of the road, is ${am(S(x), "km")} long. Which expression gives the length of the whole road?`, `The strip shows a full tank, and the blue part is ${am(S(x), "L")} of water. The tank is ${S(f)} full. Which expression tells how much a full tank holds?`), j(x, D, f), shuffled(r, [[j(x, X, f), "That is a part of the blue part."], [j(f, D, x), "The numbers are in the wrong order."], [j(x, X, rest(f)), "That does not use the blue part of the strip."], [j(x, "+", rest(f)), "The white part is a fraction of the whole, not an amount to add."]] as TCand[]), `The whole times ${S(f)} is ${S(x)}, so divide ${S(x)} by ${S(f)}.`, bars(f));
};
const iE: Gen = (r, l) => {
  const [f, x] = iPart(r), one1 = div(x, K(f[0]));
  return quot(r, l, form(r, `The blue part of the strip, ${S(f)} of a trail, is ${am(S(x), "km")} long. How many ${many("km")} long is the whole trail?`, `The strip is a full bag of flour. The blue part is ${am(S(x), "kg")}. How many ${many("kg")} does the full bag hold?`), x, f, { first: [[one1, "That is only one part of the strip."], [div(x, rest(f)), "That uses the white parts."]], extra: bars(f), post: `One part is ${S(one1)}, and there are ${f[1]}.` });
};
const iF: Gen = (r, l) => {
  const [a, k, n, to] = re(() => { const x = way(r, false); return x[0] > x[2] ? x : undefined; }), f = Math.floor(a / k), z = a % k, x = am(S([a, n]), "m"), y = am(`${k}/${n}`, "m");
  return ans(l, form(r, `A board reaches from 0 to A: ${x}. It is cut into shelves of ${y}. What part of a ${one("m")} is left over?`, `A rope from 0 to A is ${x} long. ${who(r)} cuts off as many pieces of ${y} as possible. How long is the rest, in ${many("m")}?`), [z, n], [[[z, k], `That is a fraction of one piece, not of a ${one("m")}.`], [[k - z, n], "That is what is missing for one more piece."], [[k, n], "That is a full piece."], [K(f), "That is the number of pieces."]], `${f} pieces are ${S([f * k, n])}, and ${S([a, n])} − ${S([f * k, n])} = ${S([z, n])}.`, line(n, to, { pts: [[a, "A"]] }));
};

// ======================= 1.5.3 divide fractions =======================
const oA: Gen = (r, l) => {
  const [a, b] = re(() => { const a = frac(r, BIG, 3), b = frac(r, MID, 2), q = div(a, b); return val(q) < 1 && den(q) <= 40 && cross(a, inv(b)) > 1 ? [a, b] : undefined; });
  return quot(r, l, form(r, `What is ${S(a)} ${D} ${S(b)}?`, `Divide ${S(a)} by ${S(b)}.`) + SF(r), a, b);
};
const oB: Gen = (r, l) => {
  const [a, b] = re(() => { const a = frac(r, MID, 2), b = frac(r, MID, 2), q = div(a, b); return val(q) > 1 && !isWhole(q) && a[1] !== b[1] ? [a, b] : undefined; }), j = (x: R, o: string, y: R) => `${raw(x)} ${o} ${raw(y)}`;
  return tq(l, form(r, `Which product has the same value as ${j(a, D, b)}?`, `${j(a, D, b)} can be written as a multiplication. Which one?`), j(a, X, inv(b)), [[j(a, X, b), "The divisor must be turned around."], [j(inv(a), X, b), "The second number is turned around, not the first."], [j(inv(a), X, inv(b)), "Only the divisor is turned around."]], `The reciprocal of ${S(b)} is ${raw(inv(b))}, and the value is ${S(div(a, b))}.`);
};
const oMiss: Gen = (r, l) => {
  const [a, b, q] = re(() => { const a = frac(r, MID, 2), b = frac(r, MID, 2), q = red(div(a, b)); return a[1] !== b[1] && q[1] <= 30 && q[1] > 1 ? [a, b, q] : undefined; }), ask = (e: string) => form(r, `Which fraction is missing? ${e}`, `Find the missing fraction: ${e}`);
  if (r() < 0.5) return ans(l, ask(`___ ${D} ${S(b)} = ${S(q)}`), a, [[div(q, b), "Multiply back; do not divide again."], [fAdd(q, b), "That adds, but the blank was divided."], [inv(a), "That is the fraction turned around."]], `Multiply back: ${S(q)} ${X} ${S(b)} = ${S(a)}.`);
  return ans(l, ask(`${S(a)} ${D} ___ = ${S(q)}`), b, [[fMul(a, q), "Divide by the quotient; do not multiply."], [inv(b), "That is the fraction turned around."], [fSub(a, q), "That subtracts instead of dividing."], [fSub(q, a), "That subtracts instead of dividing."]], `${S(a)} ${D} ${S(q)} = ${S(b)}.`);
};
/** which mistake gives this wrong quotient? every mistake has its own value */
const wrongWay = (r: Rnd, l: Level, a: R, b: R, T: string[], V: R[], q?: string) => {
  const i = int(r, 0, 3), e = `${S(a)} ${D} ${S(b)} = ${S(V[i])}`;
  return tq(l, q ?? form(r, `${who(r)} writes ${e}. What went wrong?`, `This is not right: ${e}. What is the mistake?`), T[i], shuffled(r, [0, 1, 2, 3].filter((j) => j !== i)).map((j): TCand => [T[j], `That mistake would give ${S(V[j])}.`]), `The right way: ${dWhy(a, b)}`);
};
const oErr: Gen = (r, l) => {
  const f = (a: R, b: R): R[] => [fMul(a, b), div(b, a), inv(fMul(a, b)), fSub(a, b)];
  const [a, b] = re(() => { const a = frac(r, MID, 2), b = frac(r, MID, 2), v = [...f(a, b), div(a, b)]; return val(a) > val(b) && a[1] !== b[1] && v.every((x, i) => v.every((y, j) => i === j || !eq(x, y))) ? [a, b] : undefined; });
  return wrongWay(r, l, a, b, ["No fraction was turned around", "The first one was turned around", "Both were turned around", "They were subtracted"], f(a, b));
};
const oExp: Gen = (r, l) => {
  const kind = int(r, 0, 2), g = (a: R, b: R, c: R): [string, R, R, R, string] => ([[`(${S(a)} + ${S(b)}) ${D} ${S(c)}`, div(fAdd(a, b), c), fAdd(a, div(b, c)), fAdd(a, b), "The parentheses come first."], [`${S(a)} ${D} ${S(b)} ${D} ${S(c)}`, div(div(a, b), c), div(a, div(b, c)), div(a, b), "Work from left to right."], [`${S(a)} + ${S(b)} ${D} ${S(c)}`, fAdd(a, div(b, c)), div(fAdd(a, b), c), div(b, c), "Divide before you add."]] as [string, R, R, R, string][])[kind];
  const [a, b, c] = re(() => { const a = frac(r, MID), b = frac(r, MID, 2), c = frac(r, MID, 2), [, s, z, m] = g(a, b, c); return den(s) <= 24 && den(m) <= 30 && !eq(s, z) && !eq(b, c) && !eq(a, b) ? [a, b, c] : undefined; }), [e, s, z, m, t] = g(a, b, c);
  return ans(l, form(r, `What is the value of ${e}?`, `Work out ${e}.`) + SF(r), s, [[z, t], [m, "One step is still missing."], [fMul(m, c), `Divide by ${S(c)}; do not multiply.`]], `${t} The first step gives ${S(m)}.`);
};
const oLess: Gen = (r, l) => {
  const less = r() < 0.5, pr = (up: boolean) => re(() => { const a = frac(r, MID), b = frac(r, MID), d = val(a) - val(b); return a[1] !== b[1] && Math.abs(d) > 0.04 && d > 0 === up ? `${S(a)} ${D} ${S(b)}` : undefined; });
  return tq(l, form(r, `Do not divide. Which quotient is ${less ? "less" : "greater"} than 1?`, `Compare the two fractions of each division. Where is the quotient ${less ? "less" : "greater"} than 1?`), pr(!less), [1, 2, 3, 4, 5].map((): TCand => [pr(less), `The first fraction is ${less ? "greater" : "less"} than the second one, so the quotient is ${less ? "greater" : "less"} than 1.`]), `The first fraction is ${less ? "less" : "greater"} than the second one.`);
};

// ======================= 1.5.4 divide fractions: word problems =======================
const tA: Gen = (r, l) => {
  const [x, y, q] = re(() => { const y = frac(r, [8, 10, 12, 15, 16, 20], 1), q = int(r, 4, 14), x = red(fMul(y, K(q))); return x[0] < x[1] && x[1] !== y[1] && x[1] > 1 ? [x, y, q] as const : undefined; }), a = who(r);
  return nq(l, form(r, `${a} has ${am(S(x), "kg")} of tea and fills bags of ${am(S(y), "kg")}. How many bags are filled?`, `A bird feeder takes ${am(S(y), "kg")} of seeds a day. For how many days are ${am(S(x), "kg")} enough?`), q, [[x[1], "That is a denominator, not the quotient."], [Math.round(y[1] / x[1]) * x[0] * 3, "Divide the numerators too."], [q * 2, `${q * 2} of them need two times as much.`]], dWhy(x, y));
};
const tB: Gen = (r, l) => {
  const [x, y] = re(() => { const x = frac(r, MID, 2), y = frac(r, [3, 4, 5, 6, 8, 10], 2), q = div(x, y); return val(q) < 1 && den(q) <= 24 && x[1] !== y[1] ? [x, y] : undefined; }), a = who(r);
  return quot(r, l, form(r, `${a} paints ${S(x)} of a fence in ${S(y)} of an hour. What fraction of the fence is that in one hour?`, `A pump fills ${S(x)} of a pool in ${S(y)} of a day. What fraction of the pool does it fill in one day?`), x, y);
};
const tC: Gen = (r, l) => {
  const [L, w] = re(() => { const L = frac(r, MID, 2), w = frac(r, MID, 2); return val(L) > val(w) && den(fMul(L, w)) <= 48 && L[1] !== w[1] ? [L, w] : undefined; }), A = red(fMul(L, w));
  return quot(r, l, form(r, `A sign has an area of ${S(A)} square ${one("m")} and is ${am(S(w), "m")} high. How many ${many("m")} wide is it?`, `A table top is ${am(S(w), "m")} wide and has an area of ${S(A)} square ${one("m")}. How long is it, in ${many("m")}?`), A, w, { first: [[fSub(w, A), "Divide the area by the side; do not subtract."]] });
};
const tD: Gen = (r, l) => {
  const [d, t, v] = re(() => { const d = frac(r, MID, 2), t = frac(r, [5, 6, 10, 12, 15, 20, 30], 1), v = div(d, t); return val(v) >= u(3, 2) && val(v) <= u(24, 15) && den(v) <= 6 && d[1] !== t[1] ? [d, t, v] : undefined; }), a = who(r);
  return ans(l, form(r, `${a} jogs ${am(S(d), "km")} in ${S(t)} of an hour. What is the speed in ${many("km")} per hour?`, `A park train goes ${am(S(d), "km")} in ${S(t)} of an hour. How many ${many("km")} is that in one hour?`), v, dSlips(r, d, t), dWhy(d, t));
};
const tE: Gen = (r, l) => {
  const [x, f, y, q] = re(() => { const x = frac(r, [5, 6, 7, 8, 9, 10], 3), f = frac(r, [3, 4, 5, 6]), y = frac(r, [10, 12, 15, 16, 20, 24, 30]), z = fMul(x, rest(f)), q = div(z, y); return isWhole(q) && val(q) >= 4 && val(q) <= 24 && f[0] * 2 !== f[1] && !eq(y, f) ? [x, f, y, val(q)] as const : undefined; }), z = red(fMul(x, rest(f))), a = who(r);
  return nq(l, form(r, `${a} has ${am(S(x), "L")} of glue, uses ${S(f)} of it, and pours the rest into tubes of ${am(S(y), "L")}. How many tubes are filled?`, `From ${am(S(x), "L")} of honey, ${S(f)} is sold. The rest goes into cups of ${am(S(y), "L")}. How many cups are there?`), q, [[Math.round(val(div(x, y))), `First take away the ${S(f)} that is gone.`], [Math.round(val(div(fMul(x, f), y))), "That is the part that is gone, not the rest."], [Math.round(val(div(K(1), y))), `There is not a whole ${one("L")} left.`]], `The rest is ${S(x)} ${X} ${S(rest(f))} = ${S(z)}. ${dWhy(z, y)}`);
};
const tF: Gen = (r, l) => {
  const [d, s, e, t] = re(() => { const d = frac(r, MID), s = frac(r, [3, 4, 5, 6, 8, 10]), e = frac(r, MID), t = frac(r, [3, 4, 5, 6, 8, 10]), v = div(d, s), w = div(e, t); return val(v) > val(w) && den(v) <= 6 && den(w) <= 6 && den(fSub(v, w)) <= 12 && val(v) < 8 && val(w) >= 1 && !eq(s, t) && !eq(d, e) ? [d, s, e, t] : undefined; }), v = div(d, s), w = div(e, t), [a, b] = two(r);
  return ans(l, form(r, `${a} walks ${am(S(d), "km")} in ${S(s)} of an hour, and ${b} walks ${am(S(e), "km")} in ${S(t)} of an hour. How many ${many("km")} per hour is ${a} faster?`, `A robot rolls ${am(S(d), "km")} in ${S(s)} of an hour, another one ${am(S(e), "km")} in ${S(t)} of an hour. How many more ${many("km")} does the first one roll in one hour?`), fSub(v, w), [[v, "That is only the first speed."], [w, "That is only the second speed."], [val(d) > val(e) ? fSub(d, e) : fSub(e, d), "Find the way in one hour first."], [fAdd(v, w), "Compare the speeds; do not add them."]], `The speeds are ${S(v)} and ${S(w)}, and ${S(v)} − ${S(w)} = ${S(fSub(v, w))}.`);
};

// ======================= 1.6.1 divide fractions and mixed numbers =======================
const mq2 = (f: () => R, g: () => R, lim: number, ok: (q: R) => boolean = () => true): [R, R] => re(() => { const a = f(), b = g(), q = div(a, b); return den(q) <= lim && !eq(a, b) && ok(q) ? [a, b] : undefined; });
const askQ = (r: Rnd, a: R, b: R) => form(r, `What is ${S(a)} ${D} ${S(b)}?`, `Divide ${S(a)} by ${S(b)}.`) + SF(r);
const sA: Gen = (r, l) => { const [a, b] = mq2(() => mixed(r, 2, 9, MID), () => frac(r, MID, 2), 12); return quot(r, l, askQ(r, a, b), a, b); };
const sB: Gen = (r, l) => { const [a, b] = mq2(() => mixed(r, 3, 12, MID), () => mixed(r, 1, 4, MID), 15, (q) => val(q) > 1); return quot(r, l, askQ(r, a, b), a, b); };
const sC: Gen = (r, l) => { const [a, b] = r() < 0.5 ? mq2(() => K(int(r, 6, 40)), () => mixed(r, 1, 6, MID), 15) : mq2(() => mixed(r, 5, 24, MID), () => K(int(r, 3, 12)), 40); return quot(r, l, askQ(r, a, b), a, b, isWhole(a) ? {} : { first: [[fAdd([lo(a), b[0]], [a[0] % a[1], a[1]]), "The fraction part must be divided too."]] }); };
const sMiss: Gen = (r, l) => {
  const [a, b] = mq2(() => mixed(r, 3, 12, LOW), () => mixed(r, 1, 5, LOW), 9, (q) => !isWhole(q)), q = red(div(a, b)), ask = (e: string) => form(r, `Which number is missing? ${e}`, `Find the missing number: ${e}`);
  if (r() < 0.5) return ans(l, ask(`___ ${D} ${S(b)} = ${S(q)}`), a, [[div(q, b), "Multiply back; do not divide again."], [fAdd(q, b), "That adds, but the blank was divided."], [fMul(K(lo(q)), b), `The fraction part of ${S(q)} was left out.`]], `Multiply back: ${S(q)} ${X} ${S(b)} = ${S(a)}.`);
  return ans(l, ask(`${S(a)} ${D} ___ = ${S(q)}`), b, [[fMul(a, q), "Divide by the quotient; do not multiply."], [inv(b), "That is the number turned around."], [fSub(a, q), "That subtracts instead of dividing."]], `${S(a)} ${D} ${S(q)} = ${S(b)}.`);
};
const sExp: Gen = (r, l) => {
  const plus = r() < 0.5, op = (a: R, b: R) => (plus ? fAdd(a, b) : fSub(a, b)), [a, b, c] = re(() => { const a = mixed(r, 4, 11, LOW), b = mixed(r, 1, 3, LOW), c = r() < 0.5 ? frac(r, LOW, 2) : mixed(r, 1, 3, LOW), i = op(a, b); return den(i) <= 12 && den(div(i, c)) <= 12 && a[1] !== b[1] && !isWhole(i) ? [a, b, c] : undefined; }), i = op(a, b), e = `(${S(a)} ${plus ? "+" : "−"} ${S(b)}) ${D} ${S(c)}`;
  return ans(l, form(r, `What is the value of ${e}?`, `Work out ${e}.`) + SF(r), div(i, c), [[op(a, div(b, c)), "The parentheses come first."], [i, "That is only the value in the parentheses."], [fMul(i, c), `Divide by ${S(c)}; do not multiply.`], [div(a, c), `${S(b)} was left out.`]], `In the parentheses: ${S(i)}. ${dWhy(i, c)}`);
};
const sErr: Gen = (r, l) => {
  const f = (a: R, b: R): R[] => { const [w, z] = [lo(a), lo(b)], p: R = [a[0] % a[1], a[1]], g: R = [b[0] % b[1], b[1]]; return [fMul(a, b), fMul(a, fAdd(K(z), inv(g))), fAdd([w, z], div(p, g)), div(b, a)]; };
  const [a, b] = re(() => { const a = mixed(r, 3, 9, LOW), b = mixed(r, 1, 3, LOW), v = [...f(a, b), div(a, b)]; return lo(a) > lo(b) && v.every((x, i) => den(x) <= 60 && v.every((y, j) => i === j || !eq(x, y))) ? [a, b] : undefined; });
  return wrongWay(r, l, a, b, ["It multiplies by the divisor", "Only the divisor's fraction part is turned around", "Wholes and fractions are divided apart", "The first number is turned around"], f(a, b));
};

// ======================= 1.6.2 divide mixed numbers: word problems =======================
const qA: Gen = (r, l) => {
  const [t, p, q] = re(() => { const p = mixed(r, 1, u(3, 4), LOW), q = int(r, 4, 16), t = red(fMul(p, K(q))); return t[1] > 1 ? [t, p, q] as const : undefined; });
  return nq(l, form(r, `A roll of wire is ${am(S(t), "m")} long. Each lamp needs ${am(S(p), "m")}. For how many lamps is the wire enough?`, `One curtain takes ${am(S(p), "m")} of cloth. How many curtains can be made from ${am(S(t), "m")}?`), q, [[Math.round(lo(t) / lo(p)), "The fractions were left out."], [Math.round(val(t) - val(p)), "Divide the lengths; do not subtract."], [q * 2, "That needs two times as much."]], dWhy(t, p));
};
const qB: Gen = (r, l) => {
  const [d, t] = mq2(() => mixed(r, u(6, 4), u(30, 20), LOW), () => mixed(r, 1, 3, [2, 3, 4, 6]), 6, (q) => !isWhole(q)), a = who(r);
  return quot(r, l, form(r, `${a} rides ${am(S(d), "km")} in ${S(t)} hours at a steady speed. How many ${many("km")} is that per hour?`, `A ferry covers ${am(S(d), "km")} in ${S(t)} hours. What is its speed in ${many("km")} per hour?`), d, t);
};
const qC: Gen = (r, l) => {
  const [L, w] = re(() => { const L = mixed(r, u(5, 6), u(11, 14), LOW), w = mixed(r, 2, 4, LOW); return den(fMul(L, w)) <= 24 ? [L, w] : undefined; }), A = red(fMul(L, w));
  return quot(r, l, form(r, `A rectangular stage has an area of ${S(A)} square ${many("m")} and is ${am(S(w), "m")} deep. How many ${many("m")} wide is it?`, `A flag covers ${S(A)} square ${many("m")}. Its height is ${am(S(w), "m")}. What is its width in ${many("m")}?`), A, w, { first: [[fSub(A, w), "Divide the area by the side; do not subtract."]] });
};
const qFit = (r: Rnd, dens = LOW): [R, R, R, number] => re(() => { const t = mixed(r, 8, u(24, 28), dens), p = mixed(r, 1, 3, dens), q = div(t, p), n = Math.floor(val(q)), z = fSub(t, fMul(K(n), p)); return n >= 4 && !isWhole(q) && den(q) <= 24 && den(z) <= 24 ? [t, p, z, n] : undefined; });
const qD: Gen = (r, l) => {
  const [t, p, , n] = qFit(r), a = who(r), q = div(t, p);
  return nq(l, form(r, `${a} has ${am(S(t), "kg")} of potatoes. A pot of soup needs ${am(S(p), "kg")}. How many full pots can ${a} cook?`, `A tank with ${am(S(t), "L")} of juice fills jugs of ${am(S(p), "L")}. How many jugs become full?`), n, [[n + 1, `That would need ${S(fMul(p, K(n + 1)))}, more than there is.`], [Math.ceil(val(t) / lo(p)) + 1, "The fraction of each part counts too."], [Math.round(val(fSub(t, p))), "Divide; do not subtract."]], `${S(t)} ${D} ${S(p)} = ${S(q)}, so ${n} are full.`);
};
const qE: Gen = (r, l) => {
  const [t, p, z, n] = qFit(r), q = div(t, p), a = who(r);
  return ans(l, form(r, `${a} cuts as many pieces of ${am(S(p), "m")} as possible from a pipe of ${am(S(t), "m")}. How many ${many("m")} of the pipe are left?`, `A tailor has ${am(S(t), "m")} of silk and cuts as many scarves of ${am(S(p), "m")} as possible. How long is the rest, in ${many("m")}?`), z, [[fSub(q, K(n)), `That is a fraction of one piece, not of a ${one("m")}.`], [K(n), "That is the number of pieces."], [fSub(p, z), "That is what is missing for one more piece."], [fMul(K(n), p), "That is what was cut off."]], `${S(t)} ${D} ${S(p)} = ${S(q)}: ${n} pieces, ${S(fMul(K(n), p))} in all. The rest is ${S(z)}.`);
};
const qF: Gen = (r, l) => {
  const [d, t, e] = re(() => { const d = mixed(r, 1, 4, LOW), t = mixed(r, u(8, 12), u(26, 40), LOW), e = mixed(r, 5, 12, LOW), v = div(t, d), s = fMul(v, e); return den(v) <= 6 && val(v) > u(4, 7) && val(v) < u(9, 14) && den(s) <= 6 ? [d, t, e] : undefined; }), v = div(t, d), s = fMul(v, e), a = who(r);
  return ans(l, form(r, `${a} runs ${am(S(d), "km")} in ${S(t)} minutes. How many minutes do ${am(S(e), "km")} take at the same speed?`, `A drone flies ${am(S(d), "km")} in ${S(t)} minutes. How many minutes does it need for ${am(S(e), "km")}?`), s, [[v, `That is the time for one ${one("km")}.`], [fMul(t, e), `${S(t)} minutes are for ${S(d)} ${many("km")}, not for one.`], [div(fMul(d, e), t), `Divide the minutes by the ${many("km")}, not the other way around.`], [fAdd(t, fSub(e, d)), "Adding the difference does not work: find the time for one first."]], `For one: ${S(t)} ${D} ${S(d)} = ${S(v)} minutes. Then ${S(v)} ${X} ${S(e)} = ${S(s)}.`);
};

// ======================= 1.6.3 estimate quotients with mixed numbers =======================
/** a mixed number that rounds to w */
const to = (r: Rnd, w: number, up = r() < 0.5) => near(r, up ? w - 1 : w, up ? w - 1 : w, up);
const nA: Gen = (r, l) => {
  const d = int(r, 3, 12), q = int(r, 5, 15), a = to(r, d * q), b = to(r, d);
  return nq(l, form(r, `Round to the nearest whole numbers. About how much is ${S(a)} ${D} ${S(b)}?`, `Estimate ${S(a)} ${D} ${S(b)} with the nearest whole numbers.`), q, [[d * q - d, "Divide the rounded numbers; do not subtract."], [q + 2, `${q + 2} ${X} ${d} = ${(q + 2) * d}: too much.`], [q - 2, `${q - 2} ${X} ${d} = ${(q - 2) * d}: too little.`], [Math.round((d * q) / (d + 1)) === q ? q + 1 : Math.round((d * q) / (d + 1)), "The divisor is rounded wrong."]], `${d * q} ${D} ${d} = ${q}.`);
};
const nB: Gen = (r, l) => {
  const f = pick(r, HALF), w = int(r, 9, 48), a = to(r, w);
  return nq(l, form(r, `${S(f)} is close to 1/2. About how much is ${S(a)} ${D} ${S(f)}?`, `Use a benchmark for ${S(f)} and the nearest whole number for ${S(a)}. About how much is ${S(a)} ${D} ${S(f)}?`), 2 * w, [[Math.round(w / 2), "Dividing by one half gives 2 times as much, not half of it."], [w, "That rounds the divisor to 1, but it is close to 1/2."], [2 * w - 10, "Check the rounded first number."]], `Two halves are in every whole: ${w} ${D} 1/2 = ${2 * w}.`, 2);
};
const nC: Gen = (r, l) => {
  const great = r() < 0.5, d = int(r, 3, 9), q = int(r, 4, 12), a = to(r, d * q, great), b = to(r, d, !great);
  return about(l, form(r, `${S(a)} ${D} ${S(b)} is about ${d * q} ${D} ${d}. Is this estimate greater or less than the exact answer?`, `${who(r)} estimates ${S(a)} ${D} ${S(b)} with ${d * q} ${D} ${d}. How does the estimate compare with the exact answer?`), great, `The dividend was rounded ${great ? "up and the divisor down: more is divided by less" : "down and the divisor up: less is divided by more"}.`);
};
const nD: Gen = (r, l) => {
  const [a, b, q] = re(() => { const b = mixed(r, 2, 9, [3, 4, 5, 6, 8]), a = mixed(r, 15, 80, [3, 4, 5, 6, 8]), v = val(a) / val(b), f = v % 1; return v > 3 && v < 15 && f > 0.1 && f < 0.9 ? [a, b, Math.floor(v)] as const : undefined; }), t = (n: number) => `${n} and ${n + 1}`, m = (n: number) => S(fMul(b, K(n)));
  return tq(l, form(r, `Between which two whole numbers is ${S(a)} ${D} ${S(b)}?`, `Multiply back to check: between which whole numbers is the quotient ${S(a)} ${D} ${S(b)}?`), t(q), shuffled(r, [q - 2, q - 1, q + 1, q + 2]).filter((n) => n > 0).map((n): TCand => [t(n), n < q ? `${n + 1} ${X} ${S(b)} = ${m(n + 1)}, still less than ${S(a)}.` : `${n} ${X} ${S(b)} = ${m(n)}, more than ${S(a)}.`]), `${q} ${X} ${S(b)} = ${m(q)}, and ${q + 1} ${X} ${S(b)} = ${m(q + 1)}.`);
};
const nE: Gen = (r, l) => {
  const d = int(r, 3, 8), q = int(r, 6, 20), a = to(r, d * q), b = to(r, d), k = pick(r, [5, 10, 12, 20]), s = who(r);
  return nq(l, form(r, `A shop sells ${S(a)} trays of rolls in ${S(b)} hours. A tray has ${k} rolls. With the nearest whole numbers, about how many rolls is that per hour?`, `${s} reads ${S(a)} chapters in ${S(b)} weeks, and a chapter has about ${k} pages. Use the nearest whole numbers: about how many pages is that per week?`), q * k, [[q, `One step is missing: ${X} ${k}.`], [d * q * k, `Divide by ${d} too.`], [(q + 1) * k, "The first number is rounded wrong."], [(q - 1) * k, "The first number is rounded wrong."]], `${d * q} ${D} ${d} = ${q}, and ${q} ${X} ${k} = ${cm(q * k)}.`, k);
};
const nF: Gen = (r, l) => {
  const [a, b] = mq2(() => mixed(r, 20, 90, LOW), () => mixed(r, 2, 9, LOW), 30, (q) => val(q) > 4 && !isWhole(q)), q = div(a, b);
  return vq(l, form(r, `Only one of these can be ${S(a)} ${D} ${S(b)}. Which one? Estimate.`, `Do not work it out. Which number is ${S(a)} ${D} ${S(b)}?`), S(q), shuffled(r, [[S(fMul(q, [2, 1])), "That is far too much."], [S(fMul(q, [1, 2])), "That is far too little."], [S(fSub(a, b)), "That is the difference."], [S(fMul(q, [4, 1])), "That is far too much."]] as TCand[]), `An estimate gives about ${rw(a)} ${D} ${rw(b)}, near ${rw(q)}.`);
};

// ======================= 1.7.1 multi-step problems with rational numbers =======================
const uA: Gen = (r, l) => {
  const [d, f, e] = re(() => { const f = frac(r, [3, 4, 5, 8]), d = dd(r, u(9, 6), u(48, 30), 1), g = d[0] % f[1] === 0, e = dd(r, 1.1, 3.9, 2); return g && (d[0] / f[1]) * (f[1] - f[0]) > e[0] / 10 + 5 && d[0] % 10 ? [d, f, e] as const : undefined; }), p: Dn = nm([(d[0] / f[1]) * f[0], 1]), z = dSub(d, p), s = dSub(z, e), a = who(r);
  return dq(l, form(r, `A tank holds ${am(dF(d), "L")} of water. ${a} uses ${S(f)} of it for the garden and then ${am(dF(e), "L")} for the car. How many ${many("L")} are left?`, `${a} has ${am(dF(d), "L")} of paint. The walls take ${S(f)} of it, and the door ${am(dF(e), "L")}. How many ${many("L")} are left?`), s, [[z, "The last step is missing."], [dSub(p, e), `${S(f)} is used up, so ${S(rest(f))} is left.`], [dAdd(p, e), "That is what was used, not what is left."]], `${S(f)} of ${dF(d)} is ${dF(p)}. Then ${dF(d)} − ${dF(p)} − ${dF(e)} = ${dF(s)}.`);
};
const uB: Gen = (r, l) => {
  const n4 = (x: R) => (4 / x[1]) * x[0], [p, q, x, y] = re(() => { const p: Dn = [int(r, u(6, 5), u(24, 18)) * 40 + 20, 2], q: Dn = [int(r, u(8, 6), u(30, 22)) * 20, 2], x = mixed(r, 1, 3, [2, 4]), y = frac(r, [2, 4]); return (p[0] * n4(x)) % 4 === 0 && (q[0] * n4(y)) % 4 === 0 && p[0] !== q[0] && q[0] % 100 ? [p, q, x, y] : undefined; }), P: Dn = nm([(p[0] * n4(x)) / 4, 2]), Q: Dn = nm([(q[0] * n4(y)) / 4, 2]), t = dAdd(P, Q), a = who(r);
  return mq(l, form(r, `Apples cost ${usd(p)} a ${one("kg")} and grapes ${usd(q)}. What do ${am(S(x), "kg")} of apples and ${am(S(y), "kg")} of grapes cost together?`, `One ${one("kg")} of rye flour is ${usd(p)}, and one ${one("kg")} of nuts is ${usd(q)}. ${a} buys ${am(S(x), "kg")} of flour and ${am(S(y), "kg")} of nuts. How much is that?`), t, [[P, "That is only the first part."], [dAdd(P, q), `Only ${S(y)} ${one("kg")} of the second kind is bought.`], [dAdd(p, q), "That is one of each."], [dAdd(dMul(p, W(lo(x))), Q), `The fraction of ${S(x)} was left out.`]], `${usd(P)} + ${usd(Q)} = ${usd(t)}.`);
};
const uC: Gen = (r, l) => {
  const n = int(r, 5, 7), [g, a, b, c, s] = re(() => { const a = dd(r, u(5, 3), u(12, 8), 2), b: R = mk(int(r, u(6, 4), u(12, 9)), pick(r, [[1, 2], [1, 4], [3, 4]] as R[])), c = dd(r, u(5, 3), u(12, 8), 1), B: Dn = nm([(b[0] * 100) / b[1], 2]), sum = dAdd(dAdd(a, B), c), s = dd(r, u(5, 3), u(12, 9), 2), g = dAdd(sum, dMul(s, W(n - 3))); return g[1] === 0 || g[1] === 1 ? [g, a, b, c, s] as const : undefined; }), x = who(r), B: Dn = nm([(b[0] * 100) / b[1], 2]), sum = dAdd(dAdd(a, B), c), left = dSub(g, sum);
  return dq(l, form(r, `${x} wants to run ${am(dF(g), "km")} in ${n} days. On the first three days ${x} runs ${dF(a)}, ${S(b)} and ${am(dF(c), "km")}. How many ${many("km")} must ${x} run on each of the other days?`, `A crew paves ${am(dF(g), "km")} of road in ${n} weeks. The first three weeks bring ${dF(a)}, ${S(b)} and ${am(dF(c), "km")}. How many ${many("km")} must it pave in each of the other weeks?`), s, [[left, "That is for all the other days or weeks together."], [nm([Math.round((num(left) / n) * 100), 2]), `Three of the ${n} are over; divide by ${n - 3}.`], [nm([Math.round((num(g) / n) * 100), 2]), "The first three amounts must be taken away first."]], `${dF(sum)} are done and ${dF(left)} are left: ${dF(left)} ${D} ${n - 3} = ${dF(s)}.`);
};
const uD: Gen = (r, l) => {
  const [t, f, n, s] = re(() => { const f = frac(r, [3, 4, 5, 8, 10]), n = int(r, 3, 8), s: Dn = [int(r, 125, 960) * 5, 2], k = (s[0] * n) / (f[1] - f[0]); return Number.isInteger(k) && f[0] * 2 !== f[1] && (k * f[1]) % 10 === 0 && s[0] % 100 ? [nm([k * f[1], 2]), f, n, s] as const : undefined; }), g: Dn = nm([(t[0] * 10 ** (2 - t[1]) * f[0]) / f[1], 2]), z = dSub(t, g);
  return mq(l, form(r, `A school fair brings in ${usd(t)}. The school gives ${S(f)} of it to an animal shelter and shares the rest equally among ${n} classes. How much does each class get?`, `${n} friends earn ${usd(t)} with a car wash. They put ${S(f)} of it aside for new brushes and share the rest equally. How much does each friend get?`), s, [[z, "That is the rest for all of them together."], [nm([Math.round((num(t) / n) * 100), 2]), `First take away the ${S(f)}.`], [nm([Math.round((num(g) / n) * 100), 2]), `That shares the ${S(f)}, not the rest.`]], `${S(f)} of ${usd(t)} is ${usd(g)}. The rest is ${usd(z)}, and ${usd(z)} ${D} ${n} = ${usd(s)}.`);
};
const uE: Gen = (r, l) => {
  const [x, f, e, z] = re(() => { const f = frac(r, [3, 4, 5, 6, 8]), x = f[1] * int(r, 5, 24), k = (x / f[1]) * (f[1] - f[0]), e = md(r, 4, 25), z = dSub(W(k), e); return f[0] * 2 !== f[1] && num(z) > 5 && x < 200 ? [x, f, e, z] as const : undefined; }), a = who(r), k = (x / f[1]) * (f[1] - f[0]);
  return mq(l, form(r, `${a} spends ${S(f)} of the savings on a bike helmet and then ${usd(e)} on a bell. Now ${usd(z)} is left. How much were the savings at first?`, `${a} gives ${S(f)} of the money in a jar to a friend and then pays ${usd(e)} for a gift. ${usd(z)} is left in the jar. How much was in it at first?`), W(x), [[W(k), `That is what was left after the first step: ${S(rest(f))} of the money.`], [dAdd(W(k), W((k * f[0]) / f[1] % 1 === 0 ? (k * f[0]) / f[1] : k + f[0])), `The ${S(f)} is taken of the first amount, not of what is left.`], [dMul(W(k), W(2)), `$${k} is ${S(rest(f))} of the money, not half of it.`]], `Go back: ${usd(z)} + ${usd(e)} = ${usd(W(k))}, which is ${S(rest(f))} of the money. ${dWhy(K(k), rest(f))}`);
};
const uF: Gen = (r, l) => {
  const [v, i, o, t] = re(() => { const i = dd(r, u(8, 5), u(24, 14), 1), o: R = mk(int(r, 1, 3), pick(r, [[1, 2], [1, 4], [3, 4]] as R[])), O: Dn = nm([(o[0] * 100) / o[1], 2]), n = dSub(i, O), t = int(r, 6, 24), v = dMul(n, W(t)); return v[1] <= 1 && t !== o[1] ? [v, i, o, t] as const : undefined; }), O: Dn = nm([(o[0] * 100) / o[1], 2]), n = dSub(i, O);
  return nq(l, form(r, `Every minute ${am(dF(i), "L")} of water flow into a pool, and ${am(S(o), "L")} leak out. After how many minutes are there ${am(dF(v), "L")} in the empty pool?`, `A pump brings ${am(dF(i), "L")} into an empty tank each minute, but ${am(S(o), "L")} a minute run out again. How many minutes does it take to reach ${am(dF(v), "L")}?`), t, [[Math.round(num(v) / num(i)), "The water that runs out was left out."], [Math.round(num(v) / (num(i) + num(O))), "The two amounts work against each other; subtract them."], [Math.round(num(v) / num(O)), "That divides by the water that runs out."]], `${dF(i)} − ${dF(O)} = ${dF(n)} each minute, and ${dv(v, n)} = ${t}.`);
};

// ======================= 1.7.2 money in several steps =======================
const bA: Gen = (r, l) => {
  const [n, p, b, s] = re(() => { const n = pick(r, [8, 12, 16, 18, 24]), p: Dn = [int(r, 17, 55) * 5, 2], t = dMul(p, W(n)), b: Dn = [int(r, 80, 1100) * 5 + 4 * 5, 2], s = dSub(t, b); return num(s) > 1.5 && num(s) < num(t) * 0.35 && num(b) > 5 ? [n, p, nm(b), s] as const : undefined; }), a = who(r), t = dMul(p, W(n));
  return mq(l, form(r, `One can of juice costs ${usd(p)}. A box of ${n} cans costs ${usd(b)}. How much does ${a} save with the box?`, `A single bus ticket is ${usd(p)}, and a card for ${n} rides is ${usd(b)}. How much cheaper is the card than ${n} single tickets?`), s, [[t, "That is the price of the single ones."], [dSub(b, p), "Find the price of all the single ones first."], [dAdd(t, b), "Compare the two prices; do not add them."]], `${n} ${X} ${usd(p)} = ${usd(t)}, and ${usd(t)} − ${usd(b)} = ${usd(s)}.`);
};
const bB: Gen = (r, l) => {
  const p = re(() => { const p: Dn = [int(r, 120, 230) * 10, 2]; return p[0] % 100 ? p : undefined; }), h = pick(r, [[25, 1], [35, 1], [45, 1], [55, 1], [65, 1], [75, 1]] as Dn[]), n = int(r, 3, 5), c = md(r, 2, 6), D1 = dMul(p, h), t = dMul(dSub(D1, c), W(n)), a = who(r);
  return mq(l, form(r, `${a} works ${dF(h)} hours a day for ${n} days and earns ${usd(p)} an hour. The bus costs ${usd(c)} each day. How much is left after ${n} days?`, `A job pays ${usd(p)} an hour. ${a} works ${dF(h)} hours on each of ${n} days and spends ${usd(c)} a day on lunch. How much money remains in the end?`), t, [[dSub(dMul(D1, W(n)), c), `The cost of ${usd(c)} comes every day.`], [dMul(D1, W(n)), "The daily costs were not taken away."], [dSub(D1, c), "That is only one day."]], `One day: ${usd(D1)} − ${usd(c)} = ${usd(dSub(D1, c))}. Times ${n}: ${usd(t)}.`);
};
const bC: Gen = (r, l) => {
  const n = int(r, 24, 60), p = md(r, 1, 6), g: Dn = [int(r, 9, 45) * 5, 2], q = dAdd(p, g), k = int(r, 2, 9), m = n - k, t = dSub(dMul(q, W(m)), dMul(p, W(n)));
  if (num(t) < 4) return bC(r, l);
  return mq(l, form(r, `A shop buys ${n} mugs for ${usd(p)} each. It sells ${m} of them for ${usd(q)} each, and ${k} break. What is the profit?`, `A club bakes ${n} cakes that cost ${usd(p)} each to make. It sells ${m} of them for ${usd(q)} each and gives ${k} away. How much money does it gain?`), t, [[dMul(g, W(n)), "Not all of them are sold."], [dMul(g, W(m)), `All ${n} have to be paid for, also the ${k} that are not sold.`], [dMul(q, W(m)), "That is the money that comes in; take away the cost."]], `Money in: ${usd(dMul(q, W(m)))}. Cost: ${usd(dMul(p, W(n)))}. The difference is ${usd(t)}.`);
};
const bD: Gen = (r, l) => {
  const [n, p, x, tx] = re(() => { const n = int(r, 2, 6), p: Dn = [int(r, 24, 190) * 25, 2], x: Dn = [int(r, 4, 9), 2], s = dMul(p, W(n)), tx = dMul(s, x); return cents(tx) && p[0] % 100 ? [n, nm(p), x, tx] as const : undefined; }), s = dMul(p, W(n)), t = dAdd(s, tx), a = who(r);
  return mq(l, form(r, `${a} buys ${n} shirts for ${usd(p)} each. The sales tax is ${dF(x)} times the price. How much does ${a} pay with tax?`, `${n} tickets cost ${usd(p)} each. A fee of ${dF(x)} times the price is added. What is the total?`), t, [[tx, "That is only the extra amount."], [s, "The extra amount was not added."], [dAdd(s, dMul(s, [x[0], 1])), `${dF(x)} is ${x[0]} hundredths, not ${x[0]} tenths.`], [dAdd(p, tx), "The price of one is not the price of all."]], `${n} ${X} ${usd(p)} = ${usd(s)}, ${usd(s)} ${X} ${dF(x)} = ${usd(tx)}, and together ${usd(t)}.`);
};
const bE: Gen = (r, l) => {
  const b = md(r, 9, 25), f = pick(r, [60, 100, 120, 150, 200]), e: Dn = [int(r, 5, 35), 2], m = f + int(r, 12, 90), x = m - f, ex = dMul(e, W(x)), t = dAdd(b, ex);
  return mq(l, form(r, `A phone plan costs ${usd(b)} a month with ${f} free minutes. Each minute after that costs ${usd(e)}. What do ${m} minutes in one month cost?`, `Renting a scooter costs ${usd(b)} for the first ${f} minutes and ${usd(e)} for each minute after them. How much is a ride of ${m} minutes?`), t, [[dAdd(b, dMul(e, W(m))), `The first ${f} minutes are in the price already.`], [ex, `The ${usd(b)} is missing.`], [dMul(e, W(m)), `Only the minutes after the first ${f} cost ${usd(e)} each.`]], `${m} − ${f} = ${x} minutes cost ${usd(ex)}. With ${usd(b)} that is ${usd(t)}.`);
};
const bF: Gen = (r, l) => {
  const [n, p, k, f, c, t] = re(() => { const n = int(r, 2, 3), p: Dn = [int(r, 16, 34) * 50, 2], k = int(r, 2, 5), f: Dn = [pick(r, [4, 5, 6, 7, 8]), 1], c = dMul(p, f), t = dAdd(dMul(p, W(n)), dMul(c, W(k))); return n !== k && num(t) < 97 && num(t) > 52 && p[0] % 100 && cents(c) ? [n, p, k, f, c, t] as const : undefined; }), s = dSub(W(100), t);
  return mq(l, form(r, `A museum ticket costs ${usd(p)} for an adult, and ${dF(f)} times as much for a child. ${n} adults and ${k} children pay with $100. How much change do they get?`, `A boat ride is ${usd(p)} for adults; children pay ${dF(f)} times that price. How much of $100 is left after ${n} adults and ${k} children have paid?`), s, [[t, "That is the cost, not what is left."], [dSub(W(100), dMul(p, W(n))), "The children were left out."], [dSub(W(100), dAdd(p, c)), "That pays for one adult and one child only."], [dSub(W(100), dMul(dAdd(p, c), W(n))), "The numbers of adults and children are different."]], `Adults ${usd(dMul(p, W(n)))}, children ${k} ${X} ${usd(c)} = ${usd(dMul(c, W(k)))}, in all ${usd(t)}.`);
};

// ======================= the chapters =======================
const QZ = {
  as: Q6(aSum, aSub, aMiss, aThree, aPar, aErr), md: Q6(mBig, mSmall, mSame, mExp, mPow, mLess), aw: Q6(wPrice, wRun, wChange, wGrow, wOver, wArea),
  gr: Q6(gProd, gWhich, gPart, gMiss, gSplit, gNo), pt: Q6(pInt, pSame, pMiss, pHow, pZero, pTimes), es: Q6(eTen, eTenth, eThree, alt(eOver, eErr), eBudget, eReason),
  dq: Q6(qDec, qLess, qRem, qFrac, qMiss, qRound), dd: Q6(vDiv, vSame, vZero, vMiss, vExp, alt(vRound, vGreat)), dw: Q6(pUnit, pCut, pGas, pRate, pBest, pFence),
  fm: Q6(xTwo, xMiss, xThree, xPow, xExp, xCut), mm: Q6(yTwo, yFrac, yThree, ySq, yExp, yMis), fw: Q6(zWalk, zLeft, zArea, zMap, zClass, zCost),
  mo: Q6(nProd, nWhich, nWhite, nMiss, nBig, nCount), ep: Q6(kNear, kHalf, kBetween, kOver, kStory, kReason), am: Q6(jProd, jPart, jCount, jMiss, jMore, jSum),
  wm: Q6(dEq, dShare, dHop, dRest, dLeft, dSay), wf: Q6(fA, fB, fC, fD, fE, fG), rc: Q6(rA, rB, rC, rF, rD, rE),
  fo: Q6(hA, hB, hC, hD, hE, hF), mw: Q6(iA, iB, iC, iD, iE, iF), df: Q6(oA, oB, oMiss, oErr, oExp, oLess), ds: Q6(tA, tB, tC, tD, tE, tF),
  dm: Q6(sA, sB, sC, sMiss, sExp, sErr), dx: Q6(qA, qB, qC, qD, qE, qF), eq: Q6(nA, nB, nC, nD, nE, nF),
  rn: Q6(uA, uB, uC, uD, uE, uF), mn: Q6(bA, bB, bC, bD, bE, bF),
};
const IM: Record<keyof typeof QZ, IntroPart[]> = {
  as: I("Line up the points", "Write the numbers under each other with the decimal points in one line. Then tenths stand under tenths and hundredths under hundredths. If one number has fewer places, write zeros at its end: they do not change its value. Now add or subtract as with whole numbers and regroup where you must. Never only bring down the last digits of the number you take away. In a longer expression do the parentheses first, and then work from left to right. A missing number is found with the opposite operation.", "For 15 minus 0.0008, write 15.0000. The answer is 14.9992."),
  md: I("Count the places", "Multiply decimals first as whole numbers, without the points. Then count the decimal places of both factors together: the product has just as many. If there are not enough digits, write zeros in front. A power means equal factors: the exponent tells how many. If you make one factor ten times as great and the other ten times as small, the product stays the same. A factor less than 1 makes a number smaller, and a factor greater than 1 makes it greater. So you can check every answer with an estimate.", "0.0011 times 0.11 has 4 and 2 places: 0.000121."),
  aw: I("Plan the steps", "Read the whole story and ask what is wanted. Equal parts again and again mean multiplication. Amounts put together are added, and what is left, the change or a difference is found by subtracting. Many stories have two or three steps: write down what each step gives. For areas multiply length and width, and never mix them up with the way around. Round the numbers first to see how great the answer must be. At the end, read the question once more: is it the cost, or the money that is left?", "3 pens at $2 and a book for $9: the pens cost $6, and all of it costs $15."),
  gr: I("Tenths of tenths", "One big square is 1 whole. It has 10 columns and 10 rows, and each small square is one hundredth. For 1.1 times 1.1, go one whole and 1 column to the right, and one whole and 1 row down. The rectangle has four parts: the whole square, 1 column, 1 row, and 1 small square in the corner. Together that is 1.21. Do not forget the parts beside and below the whole square. A part that is tenths wide and tenths tall is made of hundredths.", "2 columns wide and 1 row tall is 0.02."),
  pt: I("Use a product you know", "If you know the product of two whole numbers, you know many other products. The digits stay the same, and only the point moves. Count the decimal places of both factors together, and give the product as many. Take care when the whole-number product ends in 0: the zeros count as places, too, even if they are not written at the end. An estimate shows if the point is right. If a point is one place off, the number is 10 times too great or too small; two places are 100 times.", "111 times 11 is 1,221, so 1.11 times 0.11 is 0.1221."),
  es: I("Round first", "An estimate is a quick answer that is close enough. Round every number to the same place: to tens, to whole numbers, or to tenths. Look at the digit after that place: 5 or more rounds up, and less than 5 rounds down. Then add or subtract the rounded numbers. In a sum, rounding both numbers up makes the estimate too great. In a difference, taking away more makes it too small. An estimate also shows which exact answer can be right, and whether your money is enough.", "11,004.9 plus 10,995.2 is about 22,000."),
  dq: I("Go on after the point", "If a division leaves a remainder, you can go on. Write a decimal point and zeros after the dividend, and divide the remainder, too: first in tenths, then in hundredths. The remainder is never just written after the point. A fraction is also a division: the numerator divided by the denominator. If the first number is less than the second, the quotient is less than 1. Some divisions never end. Then find one more digit than you need and round.", "3 divided by 200 is 0.015, and 1 divided by 3 is 0.333..., about 0.33."),
  dd: I("A whole divisor", "Dividing is easiest when the divisor is a whole number. Multiply both numbers by 10 or by 100: the quotient stays the same. So move both decimal points the same number of places to the right, and write zeros if you need them. Then divide as usual, and put the point of the quotient above the point of the dividend. If you divide by a number less than 1, the quotient is greater than the dividend. The smaller the divisor, the greater the quotient. Multiply back to check.", "0.011 divided by 0.11 is the same as 1.1 divided by 11, and that is 0.1."),
  dw: I("Multiply or divide?", "If you know the price or the amount for one, multiply to get many. If you know it for many, divide to get one. How many pieces fit into a length is also a division. For the best price, find the cost of one for each bag, and compare. Some stories need both: first divide to find how many or how much for one, and then multiply. For a fence you need all sides, so find the missing side from the area first. Estimate to see if your answer can be right.", "0.7 of a unit for $2.10 is $3 for one unit."),
  fm: I("Divide out first", "To multiply fractions, multiply the numerators and multiply the denominators. The work is easier if you first look for common factors: a numerator and a denominator, also of different fractions, may be divided by the same number. You need no common denominator for a product, but you do need one for a sum. A power such as a fraction squared is the fraction times itself, so both the numerator and the denominator are squared. In an expression, parentheses come first, then products.", "17/19 times 38/51 is 2/3, because 17 and 51 share 17, and 19 and 38 share 19."),
  mm: I("One fraction each", "Write every mixed number as one fraction: whole number times denominator, plus numerator. Then divide out common factors, multiply, and write the answer as a mixed number again. If you multiply only the whole numbers and only the fractions, two parts are lost: each whole number must also meet the other fraction. The square of a mixed number is the number times itself, not 2 times the number. In an expression, do the parentheses first.", "1 1/13 times 1 1/13 is 14/13 times 14/13: 196/169, or 1 27/169."),
  fw: I("A part of a part", "The word \"of\" after a fraction means multiply. If 2/13 of something is gone, 11/13 is left, so you can multiply by what is left at once. A part of a part is a product of two fractions. Equal amounts each hour, or a map where one step stands for a long way, are products, too. For an area multiply the two sides; to take a piece out of it, subtract the smaller area. Write mixed numbers as one fraction before you multiply. Read again: is it the part, or the rest?", "3/11 of 1/13 of a cake is 3/143."),
  mo: I("Columns and rows", "Draw a square that is 1 whole. Cut it into columns for the first fraction and into rows for the second one, and shade both. Where the two colors meet, the square is green: that is the product. The denominator counts all small parts of one whole, columns times rows. The numerator counts the green parts. The other colors have a meaning, too: blue belongs only to the first fraction, yellow only to the second, and white to none. If a fraction is greater than 1, it goes on into the next square.", "10/11 times 3/13 is 30 parts of 143."),
  ep: I("About how much?", "Round each mixed number to the nearest whole number: a fraction part greater than one half rounds up, a smaller one rounds down. A fraction such as 10/21 is close to one half, so take half of the other number. If both factors are rounded up, the estimate is too great; if both are rounded down, it is too small. The exact product lies between the product of the lower whole numbers and the product of the upper ones. So you can see at once which answer is possible.", "2 1/10 times 110 9/10 is about 2 times 111."),
  am: I("Four parts again", "Draw a rectangle as wide as the first mixed number and as tall as the second one. It has four parts. Blue is whole times whole. Orange is the first fraction times the other whole number. Yellow is the first whole number times the other fraction. Green is fraction times fraction. The product is the sum of all four. A small part is a fraction of one big square, never of all the squares together. If one part is missing, find its two sides and multiply them.", "For 1 1/11 times 1 1/13 the parts are 1, 1/11, 1/13 and 1/143."),
  wm: I("How many fit?", "A division by a fraction asks how many times it fits. On a number line, every hop is one divisor: count the hops, not the small parts. If the last hop does not end at the right place, the rest is a part of a hop, so compare it with one hop and not with 1 whole. A fraction divided by a whole number is a fair share: cut the fraction into equal rows or equal hops, and look at one of them. Its denominator counts the parts of the whole.", "2 wholes and hops of 2/11: 22 parts, 2 in each hop, so 11 hops."),
  wf: I("Turn the divisor around", "To divide, multiply by the reciprocal of the divisor. A whole number has the denominator 1, so its reciprocal is one over that number. Only the second number is turned around, never the first one. Work from left to right if there are two divisions. A divisor less than 1 gives a quotient greater than the first number, because many small parts fit into it. A divisor greater than 1 gives a smaller quotient. To find a missing number, multiply back or divide.", "100 divided by 10/13 is 100 times 13/10, and that is 130."),
  rc: I("The product is 1", "Two numbers are reciprocals if their product is 1. Turn a fraction around, and you have its reciprocal. A mixed number or a decimal must first be written as one fraction. If you need the reciprocal of a sum or a product, work out the result first, and then turn it around. The greater a number is, the smaller is its reciprocal. A number less than 1 has a reciprocal greater than 1. Do not mix it up with the number you must add to get 1.", "1.3 is 13/10, so its reciprocal is 10/13. The number 0 has none."),
  fo: I("Compare the parts", "To divide one fraction by another, ask how many times the second fits into the first. On a number line, count hops. With two strips, cut both into parts of the same size; then divide the numbers of parts. If the parts do not go in evenly, the rest is a fraction of the second number. If the first fraction is smaller than the second, the quotient is less than 1: it tells what part of the second fraction is covered. Never swap the two numbers.", "10/13 divided by 3/13 is 10 parts divided by 3 parts: 3 1/3."),
  mw: I("Draw the story", "A picture shows which division a story needs. If a length is cut into equal pieces, hop along the line and count the pieces. The last part may be too short for a full piece: as a length it is a part of one unit, but as a number of pieces it is a part of one piece. If you know how much a part of the whole is, find one part of the strip first, and then all of them. That is the same as dividing the amount by the fraction. Write the division before you calculate.", "If 2/11 of a way is 4 units, 1/11 is 2 units, and the whole is 22 units."),
  df: I("Fraction by fraction", "Keep the first fraction, change the division to a multiplication, and turn the second fraction around. Then divide out common factors and multiply. Check with a comparison: if the first fraction is greater than the second, the quotient is greater than 1; if it is less, the quotient is less than 1. With more than one operation, do parentheses first, then multiply and divide from left to right, then add. A missing first number is found by multiplying back.", "11/13 divided by 22/39 is 11/13 times 39/22: 3/2, or 1 1/2."),
  ds: I("Which way around?", "In a story, decide first what is divided by what. How many small amounts fit into an amount: divide the amount by one of them. How much in one hour: divide what happens by the time. A missing side: divide the area by the known side. Put the numbers in the right order, because a division cannot be turned around. If a part was used up first, find the rest before you divide. Then multiply by the reciprocal and write the answer in simplest form.", "11/13 of a job in 1/2 hour is 22/13, or 1 9/13, in one hour."),
  dm: I("Mixed numbers in a division", "First write every mixed number as one fraction. Only then turn the divisor around and multiply. Never turn around just the fraction part of a mixed number, and never divide the whole numbers and the fractions apart from each other: both give a wrong answer. A whole number gets the denominator 1. In an expression with parentheses, find their value first. If a number is missing, multiply the quotient by the divisor to get back to the first number.", "20 divided by 1 7/13 is 20 divided by 20/13, and that is 13."),
  dx: I("Full pieces and the rest", "Write mixed numbers as fractions greater than 1 before you divide. If the question asks for full pieces, take only the whole number of the quotient, even if a large part of a piece is left. If it asks for the length of the rest, multiply the full pieces by the length of one, and subtract. The fraction in the quotient is a part of a piece, not a part of a unit. For a speed, divide the way by the time. If you know the time for one unit, you can find it for any way.", "23 1/11 divided by 11 is 2 pieces and 1 1/11 left over."),
  eq: I("Estimate a quotient", "Round the dividend and the divisor to whole numbers that are easy to divide. If the divisor is close to one half, the quotient is about 2 times the dividend. Think about the mistake you make: a greater dividend makes the quotient too great, but a greater divisor makes it too small. To find the whole numbers on both sides of a quotient, multiply back: which multiple of the divisor is just below the dividend? So you can find the one answer that is possible.", "200 9/10 divided by 99 9/10 is about 201 divided by 100, near 2."),
  rn: I("Step by step", "Longer stories mix whole numbers, decimals and fractions. Choose one way to write them: 1/2 is 0.5, 1/4 is 0.25 and 3/4 is 0.75. A fraction of an amount means multiply; then ask if the part or the rest is wanted. If the end is known and the start is asked for, go backward and use the opposite operations. If something flows in and out at the same time, find the difference for one minute first. Write a short sentence for the result of every step.", "If 10/11 of a number is 200, then 1/11 is 20, and the number is 220."),
  mn: I("Keep the money in order", "Write down every step with its dollars. The price of many is the price of one times the number. Profit is the money that comes in minus all costs, also for the things that are not sold. If something costs money every day, it counts once for each day. With free minutes, only the minutes after them cost extra. A tax such as 0.11 times the price is added to the price. Round to whole dollars to check, and write cents with two places.", "2 books for $11 each with a tax of $2.42 cost $24.42."),
};
const { CH, CU } = makers(QZ, IM);
export const CHAPTERS: GkChapter[] = [
  CH("1.1.1", "as"), CH("1.1.2", "md"), CU("1.1.3", "aw"), CH("1.1.4", "gr"), CH("1.1.5", "pt"), CH("1.1.6", "es"),
  CH("1.2.1", "dq"), CH("1.2.2", "dd"), CU("1.2.3", "dw"),
  CH("1.3.1", "fm"), CH("1.3.2", "mm"), CU("1.3.3", "fw"), CH("1.3.4", "mo"), CH("1.3.5", "ep"), CH("1.3.6", "am"),
  CH("1.4.1", "wm"), CH("1.4.2", "wf"), CH("1.4.3", "rc"),
  CH("1.5.1", "fo"), CU("1.5.2", "mw"), CH("1.5.3", "df"), CU("1.5.4", "ds"),
  CH("1.6.1", "dm"), CU("1.6.2", "dx"), CH("1.6.3", "eq"),
  CU("1.7.1", "rn"), CH("1.7.2", "mn"),
];
