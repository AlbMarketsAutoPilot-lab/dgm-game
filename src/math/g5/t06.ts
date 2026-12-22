// Math mode M9, Grade 5 Topic 6
// ==== Topic 6: Use Models and Strategies to Divide Decimals (Common Core 5.NBT.A.2 and 5.NBT.B.7, on to thousandths). Grade 4
// divides no decimal and Topic 5 has whole quotients with remainders only. Dividing by powers of ten (with exponents, as a
// pattern, a missing number, times 0.01 instead of ÷ 100), estimates (compatible numbers, between which whole numbers, less
// than 1, which place the point has), area models read backward, blocks that are traded, whole numbers with a decimal
// quotient (the remainder is divided too), two-digit divisors, divisors that are decimals (both numbers in tenths or
// hundredths, both multiplied by 10 or 100, a quotient greater than the dividend) and word problems. 6.6.1 has length,
// distance and liquid volume: Metric (meters, kilometers, liters) and US (feet, miles, quarts, gallons), each with its
// own numbers. Every quotient is exact: the divisor and the quotient are chosen first. "Without adding zeros": the
// dividend has all the places the quotient needs. Introductions write the operations in words; no decimal and no whole
// number of 100 or more in one is an answer. Decimals are [n, p] as in Topic 4.
import { type GkChapter, int, pick, type Rnd, shuffled } from "../gk";
import type { IntroPart } from "../course";
import type { CountPic } from "../../render/art-count";
import { by, C, cm, D, form, type Gen, I, nq, P as E, Q6, re, type TCand, tq, who, X } from "./shared";
import { add, ban, cat, type Dn, type DC, dd, dq, F, fl, M, md, mq, mul, nm, pl, sh, sub, W } from "./t04";

let US = false;
const dx = (a: Dn, b: Dn) => `${F(a)} ${D} ${F(b)}`;
const vv = (d: Dn) => d[0] / 10 ** d[1];
const s = (k: number) => (k === 1 ? "" : "s");
const UNIT = ["one", "tenth", "hundredth", "thousandth"];
const unit = (n: number, p: number) => `${cm(n)} ${UNIT[p]}${s(n)}`;
/** a whole number of units of the p-th place: 7.8 in hundredths → 780 */
const inU = (d: Dn, p: number) => { const [n, q] = nm(d); return n * 10 ** (p - q); };
/** the worked division by a whole number: the dividend in tenths, hundredths or thousandths */
const hw = (N: Dn, d: number, q: Dn) => { const p = pl(q); return p ? `${F(N)} is ${unit(inU(N, p), p)}, and ${cm(inU(N, p))} ${D} ${d} = ${cm(nm(q)[0])}, so the quotient is ${unit(nm(q)[0], p)}: ${dx(N, W(d))} = ${F(q)}.` : `${d} ${X} ${F(q)} = ${F(N)}, so ${dx(N, W(d))} = ${F(q)}.`; };
/** the worked division by a decimal: both numbers times 10 or 100 */
const hd = (N: Dn, d: Dn, q: Dn) => { const k = pl(d); return `Multiply both numbers by ${10 ** k}: ${dx(N, d)} is the same as ${dx(sh(N, k), sh(d, k))}, which is ${F(q)}.`; };
const RT = "The decimal point is one place too far to the right.", LT = "The decimal point is one place too far to the left.";
const sP = (q: Dn): DC[] => [[sh(q, 1), RT], [sh(q, -1), LT]];
const TRUE = (rnd: Rnd) => form(rnd, "What number makes this true?", "Find the missing number:");
const left = (k: number) => `the point moves ${k} place${s(k)} to the left`;

// ======================= 6.1.1 divide by a power of ten: with exponents =======================
/** a number whose quotient by 10^k has at most 3 places */
const pn = (rnd: Rnd, k: number): Dn => { const p = int(rnd, 0, 3 - k); return dd(rnd, p ? 1.1 : 11, p === 2 ? 99 : 989, p); };
const deStd: Gen = (rnd, level) => {
  const k = int(rnd, 1, 3), a = pn(rnd, k), A = sh(a, -k);
  return dq(level, form(rnd, `What is ${F(a)} ${D} ${E(k)}?`, `Divide: ${F(a)} ${D} ${E(k)}. What is the quotient?`), A,
    [[sh(a, k), "The point moved the wrong way: dividing makes the number smaller."], [sh(A, 1), "The point moved one place too few."], [sh(A, -1), "The point moved one place too many."]],
    `${E(k)} = ${cm(10 ** k)}, so ${left(k)}: ${F(A)}.`, {}, false);
};
const deMove: Gen = (rnd, level) => {
  const k = int(rnd, 2, 5), a = dd(rnd, 11, 989, int(rnd, 0, 1)), o = (j: number, w: string) => `${j} place${s(j)} to the ${w}`;
  return tq(level, form(rnd, `How does the decimal point move in ${F(a)} ${D} ${E(k)}?`, `You divide ${F(a)} by ${E(k)}. How does the decimal point move?`), o(k, "left"),
    shuffled(rnd, [[o(k, "right"), `Moving right multiplies by ${E(k)}.`], [o(k - 1, "left"), `That divides by ${E(k - 1)} only.`], [o(k + 1, "left"), `That divides by ${E(k + 1)}.`]] as TCand[]),
    `The exponent ${k} tells how many times to divide by 10, and each time the point moves one place to the left.`);
};
const deWhich: Gen = (rnd, level) => {
  const k = int(rnd, 2, 3), A = dd(rnd, 0.011, 9.89, pick(rnd, [2, 3])), a = sh(A, k), o = (x: Dn, j: number) => `${F(x)} ${D} ${E(j)}`;
  return tq(level, form(rnd, `Which division has a quotient of ${F(A)}?`, `Which quotient is ${F(A)}?`), o(a, k),
    shuffled(rnd, [[o(a, k + 1), `That is ${F(sh(A, -1))}.`], [o(a, k - 1), `That is ${F(sh(A, 1))}.`], [o(sh(a, 1), k), `That is ${F(sh(A, 1))}.`], [o(sh(a, -1), k), `That is ${F(sh(A, -1))}.`]] as TCand[]),
    `In ${o(a, k)}, ${left(k)}: ${F(A)}.`);
};
const deSame: Gen = (rnd, level) => {
  const k = int(rnd, 3, 5), i = int(rnd, 1, k - 2), a = dd(rnd, 101, 989, int(rnd, 0, 1)), x = sh(a, -i), o = (y: Dn, j: number) => `${F(y)} ${D} ${E(j)}`;
  return tq(level, form(rnd, `Which is equal to ${o(a, k)}?`, `Which has the same value as ${o(a, k)}?`), o(x, k - i),
    shuffled(rnd, [[o(x, k), `The point already moved ${i} place${s(i)}, so fewer tens are left to divide by.`], [o(sh(a, i), k - i), "The dividend became greater, but it should become smaller."], [o(x, k - i + 1), "That divides by 10 one time too many."], [o(x, k + i), "The exponent should become smaller, not greater."]] as TCand[]),
    `${F(a)} ${D} ${E(i)} = ${F(x)}, and ${k - i} more division${s(k - i)} by 10 ${k - i === 1 ? "is" : "are"} left: ${o(x, k - i)}.`);
};
const deMix: Gen = (rnd, level) => {
  const [i, j] = pick(rnd, [[1, 3], [2, 1], [2, 4], [3, 4], [3, 2], [3, 1], [1, 2]]), a = dd(rnd, 1.1, 99, i >= j ? 2 : 1), A = sh(a, i - j), n = j - i;
  return dq(level, form(rnd, `What is (${F(a)} ${X} ${E(i)}) ${D} ${E(j)}?`, `Find the value of (${F(a)} ${X} ${E(i)}) ${D} ${E(j)}. What is it?`), A,
    [[sh(a, i + j), "The exponents were added, but the second step divides."], [sh(a, j - i), "The point moved the wrong way."], [sh(a, i), `That leaves out the division by ${E(j)}.`], [sh(a, -j), `That leaves out the multiplication by ${E(i)}.`]],
    `${F(a)} ${X} ${E(i)} = ${F(sh(a, i))}, and ${F(sh(a, i))} ${D} ${E(j)} = ${F(A)}: in all, the point moves ${Math.abs(n)} place${s(Math.abs(n))} to the ${n > 0 ? "left" : "right"}.`);
};
const deSum: Gen = (rnd, level) => {
  const i = int(rnd, 2, 3), a = dd(rnd, 101, 989, 0), b = dd(rnd, 1.1, 9.9, 1), x = sh(a, -i), y = sh(b, -1), A = add(x, y);
  return dq(level, form(rnd, `What is (${F(a)} ${D} ${E(i)}) + (${F(b)} ${D} 10)?`, `Find both quotients, then add: (${F(a)} ${D} ${E(i)}) + (${F(b)} ${D} 10). What is the sum?`), A,
    [[x, "That is only the first quotient."], [add(sh(x, 1), y), `The point of ${F(a)} moved one place too few.`], [add(x, b), `${F(b)} was not divided by 10.`], [add(sh(x, -1), y), `The point of ${F(a)} moved one place too many.`], [y, "That is only the second quotient."]],
    `${F(a)} ${D} ${E(i)} = ${F(x)} and ${F(b)} ${D} 10 = ${F(y)}; ${F(x)} + ${F(y)} = ${F(A)}.`);
};

// ======================= 6.1.2 decimal division patterns over increasing place values =======================
const dpTen: Gen = (rnd, level) => {
  const a = dd(rnd, 101, 9899, 0), k = int(rnd, 1, 2), f = (j: number) => `${F(a)} ${D} ${cm(10 ** j)}`, A = sh(a, -k - 2);
  return dq(level, `${f(k)} = ${F(sh(a, -k))}, ${f(k + 1)} = ${F(sh(a, -k - 1))}, ${f(k + 2)} = ___. ${form(rnd, "What number goes in the blank?", "What is the next quotient in the pattern?")}`, A,
    [[sh(A, 1), "The divisor grew again, so the quotient gets smaller again."], [sh(A, -1), "The point moved one place too many."], [sh(A, 2), "That goes back up the pattern: the quotients get smaller."]],
    `The divisor is 10 times as great each time, so the quotient is divided by 10: ${F(sh(A, 1))} ${D} 10 = ${F(A)}.`);
};
const dpFact: Gen = (rnd, level) => {
  const d = int(rnd, 3, 9), q = int(rnd, 3, 9), k = int(rnd, 1, 3), N: Dn = nm([d * q, k]), A: Dn = [q, k];
  return dq(level, form(rnd, `${d * q} ${D} ${d} = ${q}. What is ${dx(N, W(d))}?`, `Use the fact ${d * q} ${D} ${d} = ${q} to find ${dx(N, W(d))}. What is the quotient?`), A,
    [[W(q), `That is ${d * q} ${D} ${d}, but the dividend is smaller here.`], ...sP(A), [sh(A, 2), "The decimal point is two places too far to the right."]], hw(N, d, A), {}, false);
};
const dpRow: Gen = (rnd, level) => {
  const d = int(rnd, 3, 9), q = re(() => { const q = int(rnd, 12, 98); return q % 10 ? q : undefined; }), n = d * q, k = int(rnd, 0, 1), f = (j: number) => `${F([n, j])} ${D} ${d}`, A: Dn = [q, k + 2];
  return dq(level, `${f(k)} = ${F([q, k])}, ${f(k + 1)} = ${F([q, k + 1])}, ${f(k + 2)} = ___. ${form(rnd, "What number goes in the blank?", "What is the next quotient in the pattern?")}`, A,
    [[sh(A, 1), "The dividend got smaller again, so the quotient does too."], [sh(A, -1), "The point moved one place too many."], [sh(A, 2), "That goes back up the pattern: the quotients get smaller."]],
    `The dividend is divided by 10 each time and the divisor stays the same, so the quotient is divided by 10 too: ${F(A)}.`);
};
const dpDiv: Gen = (rnd, level) => {
  const d = int(rnd, 3, 9), q = int(rnd, 3, 9), N: Dn = [d * q, 1], m = int(rnd, 1, 2), A: Dn = [q, 1 + m], b = d * 10 ** m;
  return dq(level, form(rnd, `${dx(N, W(d))} = ${F([q, 1])}. What is ${dx(N, W(b))}?`, `You know that ${dx(N, W(d))} = ${F([q, 1])}. Use it to find ${dx(N, W(b))}. What is the quotient?`), A,
    [[[q, 1], `The divisor is ${b} now, not ${d}, so the quotient changes.`], [sh([q, 1], m), "A greater divisor makes a smaller quotient."], ...sP(A)],
    `The divisor is ${10 ** m} times as great, so the quotient is divided by ${10 ** m}: ${F([q, 1])} ${D} ${10 ** m} = ${F(A)}.`);
};
const CHG: Record<string, string> = { "2": "It is multiplied by 100", "1": "It is multiplied by 10", "0": "It stays the same", "-1": "It is divided by 10", "-2": "It is divided by 100" };
const dpChange: Gen = (rnd, level) => {
  const d = int(rnd, 3, 9), q = int(rnd, 3, 9), n = d * q, [i, j] = pick(rnd, [[-1, 1], [1, 1], [0, 1], [-1, 0], [1, 0], [1, 1], [1, -1]]);
  const a: Dn = [n, 1], b = j < 0 ? d * 10 : d, a2 = sh(a, i), b2 = j < 0 ? d : d * 10 ** j, q1: Dn = nm([q, j < 0 ? 2 : 1]), net = i - j, q2 = sh(q1, net);
  return tq(level, form(rnd, `Look at ${dx(a, W(b))} and then ${dx(a2, W(b2))}. What happens to the quotient?`, `${dx(a, W(b))} changes to ${dx(a2, W(b2))}. What happens to the quotient?`), CHG[net],
    shuffled(rnd, Object.values(CHG).filter((o) => o !== CHG[net]).map((o): TCand => [o, "Find both quotients and compare them."])), `${dx(a, W(b))} = ${F(q1)} and ${dx(a2, W(b2))} = ${F(q2)}.`);
};
const dpMost: Gen = (rnd, level) => {
  const d = int(rnd, 3, 9), q = int(rnd, 3, 9), n = d * q, big = rnd() < 0.5;
  const L = re(() => { const l = [0, 1, 2, 3].map(() => [int(rnd, 0, 3), int(rnd, 0, 1)]); return new Set(l.map(([i, j]) => i + j)).size === 4 && new Set(l.map(([i]) => i)).size > 2 && new Set(l.map(([, j]) => j)).size === 2 ? l : undefined; });
  const o = L.map(([i, j]) => ({ t: dx([n, i], W(d * 10 ** j)), v: nm([q, i + j]) as Dn })).sort((x, y) => (big ? vv(y.v) - vv(x.v) : vv(x.v) - vv(y.v)));
  return tq(level, `Which quotient is the ${big ? "greatest" : "least"}?${form(rnd, "", ` All of them use the fact ${n} ${D} ${d} = ${q}.`)}`, o[0].t, o.slice(1).map((x): TCand => [x.t, `That is ${F(x.v)}.`]),
    `It is ${F(o[0].v)}, ${big ? "more" : "less"} than the other three quotients.`);
};

// ======================= 6.1.3 divide by a power of ten with decimals: find the missing number =======================
const wn = (rnd: Rnd) => dd(rnd, 0.011, 9.89, pick(rnd, [2, 3]));
const dmDvd: Gen = (rnd, level) => {
  const k = int(rnd, 1, 2), A = wn(rnd), a = sh(A, k), t = cm(10 ** k);
  return dq(level, `${TRUE(rnd)} ___ ${D} ${t} = ${F(A)}`, a, [[sh(A, -k), `That divides ${F(A)} again: the missing number is greater than the quotient.`], ...sP(a), [A, `${F(A)} is the quotient; the missing number is ${t} times as great.`]],
    `Multiply to go back: ${F(A)} ${X} ${t} = ${F(a)}, so ${F(a)} ${D} ${t} = ${F(A)}.`);
};
const dmPow: Gen = (rnd, level) => {
  const k = int(rnd, 1, 4), a = dd(rnd, 11, 989, k > 2 ? 0 : 1), A = sh(a, -k);
  return nq(level, `${TRUE(rnd)} ${F(a)} ${D} ___ = ${F(A)}`, 10 ** k,
    [[10 ** (k + 1), "That moves the point one place too many."], [10 ** (k - 1), "That moves the point one place too few."], [10 ** (k + 2), "That moves the point two places too many."], [10 ** (k - 2), "That moves the point two places too few."], [10 * k, `The point moves ${k} places: count one zero for each place.`], [10 ** (k + 3), "That moves the point three places too many."]],
    `From ${F(a)} to ${F(A)}, ${left(k)}, so the divisor is ${cm(10 ** k)}.`);
};
const dmExp: Gen = (rnd, level) => {
  const k = int(rnd, 2, 4), A = wn(rnd), a = sh(A, k);
  return dq(level, `${TRUE(rnd)} ___ ${D} ${E(k)} = ${F(A)}`, a, [[sh(A, -k), "That divides again: the missing number is greater than the quotient."], ...sP(a), [sh(A, 1), `${E(k)} is ${cm(10 ** k)}, not 10.`]],
    `Multiply to go back: ${F(A)} ${X} ${E(k)} = ${F(a)}.`);
};
const dmBoth: Gen = (rnd, level) => {
  const j = int(rnd, 2, 4), i = int(rnd, 1, j - 1), a = dd(rnd, 11, 989, int(rnd, 0, 1)), x = sh(a, i - j), l = `${F(a)} ${D} ${E(j)}`, A = sh(a, -j);
  return dq(level, `${TRUE(rnd)} ${l} = ___ ${D} ${E(i)}`, x, [[A, `That is ${l} itself; the blank divided by ${E(i)} must make it.`], [sh(a, -i - j), `That divides by ${E(i)} again.`], [sh(a, j - i), "The point moved the wrong way."], ...sP(x)],
    `${l} = ${F(A)}, and ${F(x)} ${D} ${E(i)} = ${F(A)}.`);
};
const dmChain: Gen = (rnd, level) => {
  const i = int(rnd, 1, 2), j = int(rnd, 1, 3), a = dd(rnd, 11, 989, int(rnd, 0, 1)), A = sh(a, -i - j), x = sh(a, -i), l = `${F(a)} ${D} ${cm(10 ** i)}`;
  return nq(level, `${TRUE(rnd)} ${l} ${D} ___ = ${F(A)}`, 10 ** j,
    [[10 ** (i + j), `That is the whole change; ${cm(10 ** i)} already moved the point ${i} place${s(i)}.`], [10 ** (j + 1), "That moves the point one place too many."], [10 ** (j - 1), "That moves the point one place too few."], [10 ** (j + 2), "That moves the point two places too many."], [10 ** (j - 2), "That moves the point two places too few."], [10 ** (j + 3), "That moves the point three places too many."]],
    `${l} = ${F(x)}, and ${F(x)} ${D} ${cm(10 ** j)} = ${F(A)}.`);
};
const dmMix: Gen = (rnd, level) => {
  const i = int(rnd, 1, 2), j = int(rnd, 1, 2), a = dd(rnd, 0.11, 9.89, 2), x = sh(a, i + j), l = `${F(a)} ${X} ${E(i)}`;
  return dq(level, `${TRUE(rnd)} ${l} = ___ ${D} ${E(j)}`, x, [[sh(a, i), `That is ${l} itself; the blank divided by ${E(j)} must make it.`], [sh(a, i - j), `The blank is divided by ${E(j)}, so it is greater than ${F(sh(a, i))}.`], ...sP(x)],
    `${l} = ${F(sh(a, i))}, and ${F(x)} ${D} ${E(j)} = ${F(sh(a, i))}.`);
};

// ======================= 6.1.4 divide by powers of ten =======================
const pdOne: Gen = (rnd, level) => {
  const k = int(rnd, 1, 3), a = pn(rnd, k), A = sh(a, -k), t = cm(10 ** k);
  return dq(level, form(rnd, `What is ${F(a)} ${D} ${t}?`, `Divide ${F(a)} by ${t}. What is the quotient?`), A,
    [[sh(a, k), "The point moved the wrong way: that multiplies."], [sh(A, 1), "The point moved one place too few."], [sh(A, -1), "The point moved one place too many."]],
    `${t} has ${k} zero${s(k)}, so ${left(k)}: ${F(A)}.`, {}, false);
};
const PACK: [string, string][] = [["sticker", "stickers"], ["paper cup", "paper cups"], ["balloon", "balloons"], ["envelope", "envelopes"], ["party hat", "party hats"], ["napkin", "napkins"]];
const pdMoney: Gen = (rnd, level) => {
  const k = int(rnd, 1, 3), c = int(rnd, 3, 98), P: Dn = nm([c * 10 ** k, 2]), [o, m] = pick(rnd, PACK), n = cm(10 ** k), A: Dn = [c, 2];
  return mq(level, form(rnd, `${n} ${m} cost ${M(P)} in all. How much does one ${o} cost?`, `A box of ${n} ${m} costs ${M(P)}. What is the price of one ${o}?`), A,
    [[sh(A, 1), "The point moved one place too few."], [sh(A, -1), "The point moved one place too many."], [sh(A, 2), "The point moved two places too few."]], `${M(P)} ${D} ${n}: ${left(k)}, ${M(A)}.`);
};
const ERR = ["The point moved the wrong way", "The point moved one place too few", "The point moved one place too many", "It is right"];
const pdErr: Gen = (rnd, level) => {
  const k = int(rnd, 2, 3), a = dd(rnd, 1.1, 98.9, 1), N = who(rnd), c = int(rnd, 0, 3), g = [sh(a, k), sh(a, 1 - k), sh(a, -1 - k), sh(a, -k)].map(F), t = cm(10 ** k);
  return tq(level, form(rnd, `${N} wrote ${F(a)} ${D} ${t} = ${g[c]}. Which is true?`, `${N} worked out ${F(a)} ${D} ${t} and got ${g[c]}. Which is true?`), ERR[c],
    ERR.map((o, i): TCand => [o, i === 3 ? "It is not right." : `That mistake would give ${g[i]}.`]).filter((_, i) => i !== c), `${F(a)} ${D} ${t} = ${g[3]}: ${left(k)}.`);
};
const pdTimes: Gen = (rnd, level) => {
  const k = int(rnd, 1, 3), a = dd(rnd, 11, 989, int(rnd, 0, 1)), t = cm(10 ** k), u = F([1, k]), x = F(a);
  return tq(level, form(rnd, `Which gives the same answer as ${x} ${D} ${t}?`, `Which is equal to ${x} ${D} ${t}?`), `${x} ${X} ${u}`,
    shuffled(rnd, [[`${x} ${X} ${t}`, `That makes ${x} greater, not smaller.`], [`${x} ${D} ${u}`, `Dividing by ${u} asks how many times ${u} fits, so the answer is greater than ${x}.`], k > 1 ? [`${x} ${X} ${F([1, k - 1])}`, `That is the same as dividing by ${10 ** (k - 1)}.`] : [`${x} ${X} 0.01`, "That is the same as dividing by 100."]] as TCand[]),
    `One ${10 ** k === 10 ? "tenth" : k === 2 ? "hundredth" : "thousandth"} of ${x} is ${x} ${D} ${t}, and that is ${x} ${X} ${u}: ${F(sh(a, -k))}.`);
};
const pdChain: Gen = (rnd, level) => {
  const [i, j] = pick(rnd, [[1, 1], [1, 2], [2, 1], [2, 2]]), a = dd(rnd, 101, 9899, 0), A = sh(a, -i - j), t = (k: number) => cm(10 ** k);
  return dq(level, form(rnd, `What is ${F(a)} ${D} ${t(i)} ${D} ${t(j)}?`, `Divide two times: ${F(a)} ${D} ${t(i)} ${D} ${t(j)}. What is the result?`), A,
    [[sh(a, -i), `That leaves out the division by ${t(j)}.`], [sh(A, 1), "The point moved one place too few."], [sh(A, -1), "The point moved one place too many."], [a, "The second division does not undo the first one."]],
    `${F(a)} ${D} ${t(i)} = ${F(sh(a, -i))}, and ${F(sh(a, -i))} ${D} ${t(j)} = ${F(A)}: the point moves ${i + j} places in all.`);
};
const pdTwo: Gen = (rnd, level) => {
  const [x, y] = re(() => { const x = int(rnd, 12, 95), y = int(rnd, 2, 9); return x - y > 4 && x % 10 ? [x, y] : undefined; }), P = W(x), Q = W(y * 10), A: Dn = nm([x - y, 2]);
  const [p, q] = re(() => { const p = pick(rnd, PACK), q = pick(rnd, PACK); return p !== q ? [p, q] : undefined; });
  return mq(level, form(rnd, `100 ${p[1]} cost ${M(P)}, and 1,000 ${q[1]} cost ${M(Q)}. How much more does one ${p[0]} cost than one ${q[0]}?`, `A shop sells 100 ${p[1]} for ${M(P)} and 1,000 ${q[1]} for ${M(Q)}. How much more is one ${p[0]} than one ${q[0]}?`), A,
    [[[x, 2], `That is the price of one ${p[0]}.`], [nm([x + y, 2]), "That adds the two prices."], [[y, 2], `That is the price of one ${q[0]}.`], [sh(A, 1), RT]],
    `One ${p[0]} costs ${M(P)} ${D} 100 = ${M([x, 2])}, one ${q[0]} costs ${M(Q)} ${D} 1,000 = ${M([y, 2])}, and ${M([x, 2])} − ${M([y, 2])} = ${M(A)}.`);
};

// ======================= 6.2.1 estimate decimal quotients =======================
/** mistakes of an estimate, all far from it: d × the mistake is not close to the dividend */
const sE = (N: string, d: number, q: number): DC[] => [q + Math.ceil(q * 0.6), q - Math.ceil(q * 0.5), q * 10, q / 10, q * 100, q / 100].filter((v) => v > 0).map((v): DC => {
  const o: Dn = Number.isInteger(v) ? W(v) : nm([q, v * 10 === q ? 1 : 2]);
  return [o, `${d} ${X} ${F(o)} = ${F(mul(W(d), o))}, which is not close to ${N}.`];
});
/** a decimal with one place near n, at most `by` away, never whole */
const near1 = (rnd: Rnd, n: number, by: number): Dn => dd(rnd, n - by, n + by, 1);
const esFact: Gen = (rnd, level) => {
  const d = int(rnd, 4, 9), q = int(rnd, 4, 9), N = near1(rnd, d * q, d * 0.25);
  return dq(level, form(rnd, `Use compatible numbers to estimate ${dx(N, W(d))}. What is the best estimate?`, `About how much is ${dx(N, W(d))}? Use a basic fact.`), W(q), sE(F(N), d, q), `${F(N)} is close to ${d * q}, and ${d * q} ${D} ${d} = ${q}.`, {}, false);
};
const esTwo: Gen = (rnd, level) => {
  const d0 = int(rnd, 3, 9) * 10, d = d0 + pick(rnd, [-2, -1, 1, 2]), q = int(rnd, 4, 9), n = d0 * q, why = `${d} is close to ${d0}, and ${n} ${D} ${d0} = ${q}.`;
  if (rnd() < 0.5) {
    const N = near1(rnd, n, d0 * 0.15);
    return dq(level, form(rnd, `Use compatible numbers to estimate ${dx(N, W(d))}. What is the best estimate?`, `About how much is ${dx(N, W(d))}? Round the divisor to the nearest ten first.`), W(q), sE(F(N), d0, q), `${F(N)} is close to ${n}. ${why}`, {}, false);
  }
  const N = md(rnd, n - d0 * 0.15, n + d0 * 0.15);
  return mq(level, form(rnd, `A club pays ${M(N)} for ${d} tickets. About how much does one ticket cost?`, `${d} people share a bill of ${M(N)} equally. About how much does each person pay?`), W(q),
    sE(M(N), d0, q).filter(([, t]) => !/\.\d\d\d/.test(t)), `${M(N)} is close to $${n}. ${why}`);
};
const esBet: Gen = (rnd, level) => {
  const d = int(rnd, 3, 9), k = int(rnd, 3, 9), N = dd(rnd, d * k + 0.2, d * (k + 1) - 0.2, 1), o = (a: number, b = a + 1) => `${a} and ${b}`, w = (a: number) => `${d} ${X} ${a} = ${d * a}`;
  return tq(level, form(rnd, `Between which two whole numbers is ${dx(N, W(d))}?`, `The quotient ${dx(N, W(d))} is between which two whole numbers?`), o(k),
    shuffled(rnd, [[o(k - 1), `${w(k)}, which is less than ${F(N)}, so the quotient is more than ${k}.`], [o(k + 1), `${w(k + 1)}, which is more than ${F(N)}, so the quotient is less than ${k + 1}.`], [o(k * 10, k * 10 + 10), `${w(k * 10)}, which is much more than ${F(N)}.`]] as TCand[]),
    `${w(k)} and ${w(k + 1)}, and ${F(N)} is between them.`);
};
/** a two-digit whole divisor, never a multiple of 10, and a quotient: no zero has to be added to the dividend */
const nz = (rnd: Rnd, q: () => Dn, d0 = 12, d1 = 49) => re(() => { const d = int(rnd, d0, d1), k = q(), N = mul(W(d), k); return d % 10 && pl(N) === pl(k) ? { d, q: k, N } : undefined; });
const esPoint: Gen = (rnd, level) => {
  const { d, q, N } = nz(rnd, () => dd(rnd, 2.1, 9.8, 1), 18, 89), e = Math.round(vv(q)), n = nm(q)[0];
  return dq(level, form(rnd, `Use an estimate to place the decimal point: what is ${dx(N, W(d))}?`, `The quotient ${dx(N, W(d))} has the digits ${Math.floor(n / 10)} and ${n % 10}. Estimate first: what is it?`), q,
    [[sh(q, 1), "Too much: the estimate shows it."], [sh(q, -1), "Too little: the estimate shows it."], [sh(q, 2), "Much too much: the estimate shows it."], [sh(q, -2), "Much too little: the estimate shows it."]].map(([o, t]): DC => [o as Dn, t as string]),
    `${d} ${X} ${e} = ${cm(d * e)}, which is close to ${F(N)}, so the quotient is about ${e}: ${F(q)}.`, {}, false);
};
const esLess: Gen = (rnd, level) => {
  const less = rnd() < 0.5, f = (under: boolean): [Dn, number] => { const d = int(rnd, 23, 89); return [under ? dd(rnd, d * 0.72, d * 0.96, 1) : dd(rnd, d * 1.04, d * 1.3, 1), d]; };
  const L = re(() => { const l = [f(less), f(!less), f(!less), f(!less)]; return new Set(l.map(([, d]) => d)).size === 4 ? l : undefined; }), o = ([N, d]: [Dn, number]) => dx(N, W(d));
  return tq(level, form(rnd, `Do not divide: which quotient is ${less ? "less" : "greater"} than 1?`, `Which quotient is ${less ? "less" : "greater"} than 1? You do not need to divide.`), o(L[0]),
    L.slice(1).map((x): TCand => [o(x), `${F(x[0])} is ${less ? "greater" : "less"} than ${x[1]}, so the quotient is ${less ? "greater" : "less"} than 1.`]), `${F(L[0][0])} is ${less ? "less" : "greater"} than ${L[0][1]}, so the quotient is ${less ? "less" : "greater"} than 1.`);
};
const esDec: Gen = (rnd, level) => {
  const d0 = int(rnd, 3, 9), d: Dn = [d0 * 10 + pick(rnd, [-2, -1, 1, 2]), 1], q = int(rnd, 2, 9) * 10, n = d0 * q, N = near1(rnd, n, n * 0.05);
  return dq(level, form(rnd, `Round the divisor to a whole number and use compatible numbers. About how much is ${dx(N, d)}?`, `Use compatible numbers to estimate ${dx(N, d)}. What is the best estimate?`), W(q), sE(F(N), d0, q).filter(([o]) => vv(o as Dn) >= 1), `${F(d)} is close to ${d0} and ${F(N)} is close to ${n}: ${n} ${D} ${d0} = ${q}.`, {}, false);
};

// ======================= area models: 6.3.1 (one-digit divisors) and 6.4.1 (two-digit divisors) =======================
type AM = { d: number; top: Dn[]; ins: Dn[]; q: Dn; N: Dn };
const sum = (l: Dn[]) => l.reduce((a, b) => add(a, b));
/** a quotient split by place: ones and tenths, or three parts (tens or hundredths too) */
const am = (rnd: Rnd, d0: number, d1: number, parts: 2 | 3): AM => {
  const d = re(() => { const d = int(rnd, d0, d1); return d % 10 ? d : undefined; }), o = W(int(rnd, 1, 9)), t: Dn = [int(rnd, 1, 9), 1];
  const top = parts === 2 ? [o, t] : rnd() < 0.5 ? [o, t, [int(rnd, 1, 9), 2] as Dn] : [W(int(rnd, 1, 4) * 10), o, t], ins = top.map((x) => mul(W(d), x));
  return { d, top, ins, q: sum(top), N: sum(ins) };
};
const amPic = (m: AM, o: Partial<CountPic & { kind: "amodel" }> = {}): CountPic => ({ kind: "amodel", top: m.top.map(vv), side: m.d, show: m.ins.map(vv), wide: true, ...o });
const list = (l: Dn[]) => (l.length === 2 ? `${F(l[0])} and ${F(l[1])}` : `${l.slice(0, -1).map(F).join(", ")} and ${F(l[l.length - 1])}`);
const plus = (l: Dn[]) => l.map(F).join(" + ");
const COMP = "Complete the equation:";
/** the mistakes of a quotient read from its parts */
const sA = (m: AM): DC[] => { const l = m.top, z = l[l.length - 1]; return [[sum(l.slice(0, -1)), `The last part, ${F(z)}, was left out.`], [add(sum(l.slice(0, -1)), sh(z, 1)), `${F(z)} was added as ${F(sh(z, 1))}.`], [add(sum(l.slice(0, -1)), sh(z, -1)), `${F(z)} was added as ${F(sh(z, -1))}.`], ...sP(m.q)]; };
type AGen = (d0: number, d1: number, parts: 2 | 3) => Gen;
const amTop: AGen = (a, b, k) => (rnd, level) => {
  const m = am(rnd, a, b, k), i = int(rnd, 1, k - 1), t = m.top[i], P = m.ins[i];
  return dq(level, `${form(rnd, "Look at the area model.", "Use the area model to find the missing number.")} ${COMP} ${dx(P, W(m.d))} = ___`, t, [...sP(t), [P, `${F(P)} is the part inside; divide it by ${m.d}.`]], `${m.d} ${X} ${F(t)} = ${F(P)}, so ${dx(P, W(m.d))} = ${F(t)}.`, { pic: amPic(m, { askTop: i }) });
};
const amQuot: AGen = (a, b, k) => (rnd, level) => {
  const m = am(rnd, a, b, k);
  return dq(level, `${form(rnd, `The area model shows how to divide ${F(m.N)} by ${m.d}.`, `${F(m.N)} is split into parts on the area model.`)} ${COMP} ${dx(m.N, W(m.d))} = ___`, m.q, sA(m), `Add the numbers on top: ${plus(m.top)} = ${F(m.q)}.`, { pic: amPic(m) });
};
const amDvd: AGen = (a, b, k) => (rnd, level) => {
  const m = am(rnd, a, b, k), l = m.ins;
  return dq(level, `${form(rnd, "The parts inside the area model make the dividend.", "Use the parts inside the area model.")} ${COMP} ___ ${D} ${m.d} = ${F(m.q)}`, m.N, [[l[0], "That is only the first part."], [l[l.length - 1], "That is only the last part."], ...sP(m.N)], `Add the parts inside: ${plus(l)} = ${F(m.N)}.`, { pic: amPic(m) });
};
const amDvr: AGen = (a, b, k) => (rnd, level) => {
  const m = am(rnd, a, b, k), d = m.d;
  return nq(level, `${form(rnd, "The side of the area model is missing.", "Find the missing side of the area model.")} ${COMP} ${F(m.N)} ${D} ___ = ${F(m.q)}`, d,
    [d + 1, d - 1, d + 2, d - 2].map((x): [number, string] => [x, `${x} ${X} ${F(m.top[0])} = ${F(mul(W(x), m.top[0]))}, not ${F(m.ins[0])}.`]), `Divide a part inside by the number on top of it: ${dx(m.ins[0], m.top[0])} = ${d}.`, 1, { pic: amPic(m, { askSide: true }) });
};
const amSplit: AGen = (a, b, k) => (rnd, level) => {
  const m = am(rnd, a, b, k), N = who(rnd), t = m.top, z = t.length - 1, alt = (x: Dn) => list([...t.slice(0, z), x]);
  return tq(level, form(rnd, `${N} divides ${F(m.N)} by ${m.d} on an area model and splits ${F(m.N)} into ${list(m.ins)}. Which numbers go on top?`, `To find ${dx(m.N, W(m.d))}, ${N} splits ${F(m.N)} into ${list(m.ins)}. Which numbers go on top of the area model?`), list(t),
    shuffled(rnd, [[alt(sh(t[z], 1)), `${m.d} ${X} ${F(sh(t[z], 1))} = ${F(sh(m.ins[z], 1))}, not ${F(m.ins[z])}.`], [alt(sh(t[z], -1)), `${m.d} ${X} ${F(sh(t[z], -1))} = ${F(sh(m.ins[z], -1))}, not ${F(m.ins[z])}.`], [list([sh(t[0], 1), ...t.slice(1)]), `${m.d} ${X} ${F(sh(t[0], 1))} = ${F(sh(m.ins[0], 1))}, not ${F(m.ins[0])}.`]] as TCand[]),
    `Divide each part by ${m.d}: ${m.ins.map((p, i) => `${dx(p, W(m.d))} = ${F(t[i])}`).join(", ")}.`);
};
const amLast: AGen = (a, b) => (rnd, level) => {
  const m = am(rnd, a, b, 3), [x, y, z] = m.ins, t = m.top[2], N = who(rnd), rest = z;
  return dq(level, form(rnd, `${N} divides ${F(m.N)} by ${m.d} on an area model with three parts inside. Two of them are ${F(x)} and ${F(y)}. What number is on top of the third part?`, `An area model for ${dx(m.N, W(m.d))} has three parts inside: ${F(x)}, ${F(y)} and one more. What number goes on top of the last part?`), t,
    [[rest, `${F(rest)} is the part inside; divide it by ${m.d}.`], ...sP(t), [m.q, "That is the whole quotient."]], `${F(m.N)} − ${F(x)} − ${F(y)} = ${F(rest)}, and ${dx(rest, W(m.d))} = ${F(t)}.`);
};
const amWhich: AGen = (a, b, k) => (rnd, level) => {
  const m = am(rnd, a, b, k), e = (N: Dn, d: Dn, q: Dn) => `${dx(N, d)} = ${F(q)}`, d = W(m.d), z = m.top[k - 1], bad = add(sum(m.top.slice(0, -1)), sh(z, -1));
  return tq(level, form(rnd, "Which division equation does the area model show?", "Which equation belongs to the area model?"), e(m.N, d, m.q),
    shuffled(rnd, [[e(m.N, d, bad), `The numbers on top make ${F(m.q)}, not ${F(bad)}.`], [e(d, m.N, m.q), "The dividend is inside the model and the divisor is at the side."], [e(sh(m.N, 1), d, m.q), `The parts inside make ${F(m.N)}, not ${F(sh(m.N, 1))}.`]] as TCand[]),
    `The parts inside make ${plus(m.ins)} = ${F(m.N)}, the side is ${m.d}, and the top makes ${plus(m.top)} = ${F(m.q)}.`, { pic: amPic(m) });
};
const amAll: AGen = (a, b, k) => (rnd, level) => {
  const m = am(rnd, a, b, k), i = int(rnd, 0, k - 1);
  return dq(level, `${form(rnd, "Find the missing number on top first.", "One number on top of the area model is missing. Find it first.")} ${COMP} ${dx(m.N, W(m.d))} = ___`, m.q, [[m.top[i], "That is only the missing number on top."], [sum(m.top.filter((_, j) => j !== i)), "That leaves out the missing number on top."], ...sA(m).slice(1)],
    `The missing number is ${dx(m.ins[i], W(m.d))} = ${F(m.top[i])}. The top makes ${plus(m.top)} = ${F(m.q)}.`, { pic: amPic(m, { askTop: i }) });
};
const amHid: AGen = (a, b, k) => (rnd, level) => {
  const m = am(rnd, a, b, k), i = int(rnd, 0, k - 1), rest = sum(m.ins.filter((_, j) => j !== i));
  return dq(level, `${form(rnd, "Find the missing part inside the area model first.", "One part inside the area model is missing. Find it first.")} ${COMP} ___ ${D} ${m.d} = ${F(m.q)}`, m.N, [[m.ins[i], "That is only the missing part."], [rest, "That leaves out the missing part."], [add(rest, m.top[i]), `The missing part is ${m.d} ${X} ${F(m.top[i])}, not ${F(m.top[i])}.`], ...sP(m.N)],
    `The missing part is ${m.d} ${X} ${F(m.top[i])} = ${F(m.ins[i])}. The parts make ${plus(m.ins)} = ${F(m.N)}.`, { pic: amPic(m, { show: m.ins.map((v, j) => (j === i ? null : vv(v))) }) });
};

// ======================= 6.3.2 divide decimals using blocks =======================
const BL = "Flats are wholes, rods are tenths and small cubes are hundredths.";
const pc = (n: number, w: string) => `${n} ${w}${s(n)}`;
const bkDeal: Gen = (rnd, level) => {
  const [d, f, r, c] = re(() => { const d = int(rnd, 2, 4), m = Math.floor(9 / d), v = [int(rnd, 0, m), int(rnd, 1, m), int(rnd, 1, m)]; return new Set(v).size > 1 ? [d, ...v] : undefined; }), A: Dn = [f * 100 + r * 10 + c, 2];
  const b = `${f ? `${pc(f * d, "flat")}, ` : ""}${pc(r * d, "rod")} and ${pc(c * d, "small cube")}`;
  return dq(level, `${BL} ${b} are shared equally among ${d} groups. ${form(rnd, "What number does each group show?", "What number do the blocks in each group show?")}`, A,
    [[mul(W(d), A), "That is the number before sharing."], [[f * 100 + c * 10 + r, 2], "The rods and the small cubes are switched."], ...sP(A)], `Each group gets ${f ? `${pc(f, "flat")}, ` : ""}${pc(r, "rod")} and ${pc(c, "small cube")}: ${F(A)}.`);
};
const bkShow: Gen = (rnd, level) => {
  const { d, q, n } = re(() => { const d = int(rnd, 3, 9), q = int(rnd, 12, 89), n = d * q; return n > 104 && n < 300 && q % 10 && n % 100 ? { d, q, n } : undefined; }), N: Dn = nm([n, 2]), A: Dn = [q, 2];
  return dq(level, `Each square is one whole. The shaded part is shared equally among ${d} groups. ${form(rnd, COMP, "Use the picture to complete the equation:")} ${dx(N, W(d))} = ___`, A,
    [...sP(A), [[q + 10, 2], "That is one tenth too much for each group."], [[q - 10, 2], "That is one tenth too little for each group."]], hw(N, d, A), { pic: { kind: "dgrid", n: 100, ks: [0, 1, 2].map((i) => Math.min(100, Math.max(0, n - 100 * i))).filter((k) => k) } });
};
const bkTrade: Gen = (rnd, level) => {
  const { d, f, r, q } = re(() => { const d = int(rnd, 3, 9), f = int(rnd, 1, d - 1), r = int(rnd, 1, 9), t = f * 10 + r; return t % d === 0 && t / d > 1 ? { d, f, r, q: t / d } : undefined; }), t = f * 10 + r;
  return nq(level, `${pc(f, "flat")} and ${pc(r, "rod")} are shared equally among ${d} groups. ${form(rnd, `First every flat is traded for 10 rods. How many rods does each group get?`, `There are not enough flats for every group, so all the flats are traded for rods. How many rods does each group get?`)}`, q,
    [[t, "That is all the rods, not the rods in one group."], [f + r, "Each flat is 10 rods, not 1 rod."], ...[q + 1, q - 1].map((x): [number, string] => [x, `${d} groups of ${x} rods use ${d * x} rods, and there are ${t}.`])], `${pc(f, "flat")} ${f === 1 ? "makes" : "make"} ${f * 10} rods, so there are ${t} rods, and ${t} ${D} ${d} = ${q}. Each group shows ${F([q, 1])}.`);
};
const grp = (rnd: Rnd) => re(() => { const r = int(rnd, 1, 9), c = int(rnd, 1, 9); return r !== c ? { r, c, q: [r * 10 + c, 2] as Dn } : undefined; });
const bkBack: Gen = (rnd, level) => {
  const { r, c, q } = grp(rnd), d = int(rnd, 4, 9), N = mul(W(d), q);
  return dq(level, `${form(rnd, `After sharing, each of ${d} groups has ${pc(r, "rod")} and ${pc(c, "small cube")}.`, `Blocks are shared equally, and each of the ${d} groups gets ${pc(r, "rod")} and ${pc(c, "small cube")}.`)} ${COMP} ___ ${D} ${d} = ${F(q)}`, N,
    [[add([d * r, 1], [c, 2]), "The small cubes of only one group were counted."], [add([r, 1], [d * c, 2]), "The rods of only one group were counted."], ...sP(N)], `${d} groups have ${d * r} rods and ${d * c} small cubes: ${F([d * r, 1])} + ${F([d * c, 2])} = ${F(N)}.`);
};
const bkAmong: Gen = (rnd, level) => {
  const { r, c, q } = grp(rnd), d = int(rnd, 4, 12), N = mul(W(d), q), g = (k: number) => `${k} groups of ${F(q)} make ${F(mul(W(k), q))}.`;
  return nq(level, `${form(rnd, `Blocks that show ${F(N)} are shared equally, and each group gets ${pc(r, "rod")} and ${pc(c, "small cube")}.`, `Each group gets ${pc(r, "rod")} and ${pc(c, "small cube")} when blocks that show ${F(N)} are shared.`)} ${COMP} ${F(N)} ${D} ___ = ${F(q)}`, d,
    [d + 1, d - 1, d + 2, d - 2].map((k): [number, string] => [k, g(k)]), `${d} ${X} ${F(q)} = ${F(N)}.`);
};
const bkLeft: Gen = (rnd, level) => {
  const v = re(() => { const d = int(rnd, 3, 9), f = int(rnd, 1, d - 1), r = int(rnd, 1, 9), c = int(rnd, 1, 9), t = f * 10 + r, k = Math.floor(t / d), l = t % d, n = l * 10 + c; return l && n % d === 0 && k > 1 && n !== t ? { d, f, r, c, t, k, l, n } : undefined; }), { d, f, r, c, t, k, l, n } = v, N: Dn = [t * 10 + c, 2];
  return nq(level, `${pc(f, "flat")}, ${pc(r, "rod")} and ${pc(c, "small cube")} show ${F(N)}. They are shared among ${d} groups. The flats are traded for rods, and each group gets ${k} rods. ${form(rnd, "The rods that are left are traded for small cubes. How many small cubes are there to share now?", "Then the rods left over are traded. How many small cubes are there now?")}`, n,
    [[l * 10, `The ${pc(c, "small cube")} from the start ${c === 1 ? "is" : "are"} missing.`], [l + c, "Each rod is 10 small cubes, not 1."], [n / d, "That is how many small cubes one group gets."], [n + 10, "That trades one rod too many."], [n - 10, "That trades one rod too few."]],
    `${t} rods: ${d} ${X} ${k} = ${d * k} are used and ${l} ${l === 1 ? "is" : "are"} left. ${pc(l, "rod")} ${l === 1 ? "makes" : "make"} ${l * 10} small cubes, and with ${c} more there are ${n}.`, 10);
};

// ======================= 6.4.2 division with decimal quotients =======================
/** whole ÷ whole with a quotient of p decimal places */
const wq = (rnd: Rnd, ds: number[], p: number[], lo: number, hi: number, ok: (N: number, d: number) => boolean = () => true) => re(() => {
  const d = pick(rnd, ds), n = int(rnd, lo, hi); if ((n * 1000) % d || !ok(n, d)) return undefined;
  const q = nm([(n * 1000) / d, 3]); return p.includes(q[1]) ? { n, d, q, N: W(n) } : undefined;
});
/** the remainder written after the point, or left out */
const sR = (n: number, d: number): DC[] => { const w = Math.floor(n / d), r = n % d; return w ? [[[Number(`${w}${r}`), String(r).length], `The remainder ${r} was written after the point, but it must be divided by ${d} too.`], [W(w), `The remainder ${r} was left out: it can be divided too.`]] : []; };
const D2 = [12, 15, 16, 20, 24, 25, 28, 32, 35, 36, 40, 45, 48];
const qOne: Gen = (rnd, level) => {
  const { n, d, q, N } = wq(rnd, D2, [1], 14, 198, (n, d) => n > d);
  return dq(level, form(rnd, `What is ${cm(n)} ${D} ${d}? Write the quotient as a decimal.`, `Divide until nothing is left: what is ${cm(n)} ${D} ${d}?`), q, [...sR(n, d), ...sP(q)], hw(N, d, q));
};
const qRem: Gen = (rnd, level) => {
  const { n, d, q, N } = wq(rnd, D2, [1, 2], 14, 198, (n, d) => n > d), w = Math.floor(n / d), r = n % d;
  return dq(level, form(rnd, `${n} ${D} ${d} = ${w} R ${r}. What is the quotient as a decimal?`, `${n} ${D} ${d} is ${w} with a remainder of ${r}. What is the quotient as a decimal?`), q, [...sR(n, d).slice(0, 1), ...sP(q)],
    `Divide the remainder too: ${r} ${D} ${d} = ${F(sub(q, W(w)))}, so the quotient is ${F(q)}. Check: ${d} ${X} ${F(q)} = ${F(N)}.`);
};
const qLess: Gen = (rnd, level) => {
  const { n, d, q, N } = wq(rnd, D2, [2], 3, 45, (n, d) => n < d);
  return dq(level, form(rnd, `What is ${n} ${D} ${d}? The dividend is less than the divisor.`, `${n} is less than ${d}. What is ${n} ${D} ${d}?`), q, sP(q), hw(N, d, q));
};
const qWhich: Gen = (rnd, level) => {
  const { n, d, q } = wq(rnd, D2, [1, 2], 3, 198, (n, d) => n !== d), a = W(n), b = W(d);
  return tq(level, form(rnd, `Which division has a quotient of ${F(q)}?`, `Which quotient is equal to ${F(q)}?`), dx(a, b),
    shuffled(rnd, [[dx(b, a), `The dividend and the divisor are switched: that quotient is ${n > d ? "less" : "greater"} than 1.`], [dx(W(n * 10), b), `That is ${F(sh(q, 1))}.`], [dx(a, W(d * 10)), `That is ${F(sh(q, -1))}.`]] as TCand[]), `${d} ${X} ${F(q)} = ${n}, so ${dx(a, b)} = ${F(q)}.`);
};
const qDec: Gen = (rnd, level) => {
  const { d, q, N } = re(() => { const d = pick(rnd, D2), q = dd(rnd, 0.12, 6.9, pick(rnd, [2, 3])), N = mul(W(d), q); return pl(N) && pl(N) === pl(q) - 1 ? { d, q, N } : undefined; });
  return dq(level, form(rnd, `What is ${dx(N, W(d))}? Add a zero to the dividend if you need it.`, `Keep dividing until nothing is left: what is ${dx(N, W(d))}?`), q, [[nm([Math.floor(nm(q)[0] / 10), pl(q) - 1]), "The division stopped too early: something is still left to divide."], ...sP(q)], hw(N, d, q));
};
const qCmp: Gen = (rnd, level) => {
  const [a, b] = re(() => { const a = wq(rnd, D2, [1, 2], 20, 198, (n, d) => n > d), b = wq(rnd, D2, [1, 2], 14, 198); return a.d !== b.d && vv(a.q) - vv(b.q) > 0.2 ? [a, b] : undefined; }), A = sub(a.q, b.q);
  return dq(level, form(rnd, `How much greater is ${a.n} ${D} ${a.d} than ${b.n} ${D} ${b.d}?`, `Find both quotients, then subtract: (${a.n} ${D} ${a.d}) − (${b.n} ${D} ${b.d}). What is the difference?`), A,
    [[a.q, "That is only the first quotient."], [b.q, "That is only the second quotient."], [add(a.q, b.q), "That adds the quotients."], ...sP(A)], `${dx(a.N, W(a.d))} = ${F(a.q)} and ${dx(b.N, W(b.d))} = ${F(b.q)}; ${F(a.q)} − ${F(b.q)} = ${F(A)}.`);
};

// ======================= 6.4.3 divide decimals by two-digit whole numbers without adding zeros =======================
const nzOne: Gen = (rnd, level) => {
  const { d, q, N } = nz(rnd, () => dd(rnd, 1.2, 9.8, 1), 12, 39);
  return dq(level, form(rnd, `What is ${dx(N, W(d))}?`, `Divide ${F(N)} by ${d}. What is the quotient?`), q, sP(q), hw(N, d, q));
};
const nzPoint: Gen = (rnd, level) => {
  const { d, q } = nz(rnd, () => dd(rnd, 12, 89, 0), 12, 49), n = d * q[0], k = int(rnd, 1, 2), N: Dn = nm([n, k]), A: Dn = [q[0], k];
  return dq(level, form(rnd, `${cm(n)} ${D} ${d} = ${q[0]}. What is ${dx(N, W(d))}?`, `Use ${cm(n)} ${D} ${d} = ${q[0]} to find ${dx(N, W(d))}. What is the quotient?`), A, [[q, `That is ${cm(n)} ${D} ${d}, but the dividend is smaller here.`], ...sP(A), [sh(A, -2), "The decimal point is two places too far to the left."]],
    `${F(N)} is ${cm(n)} divided by ${10 ** k}, so the quotient is ${q[0]} divided by ${10 ** k}: ${F(A)}.`, {}, false);
};
const nzMiss: Gen = (rnd, level) => {
  const { d, q, N } = nz(rnd, () => dd(rnd, 1.2, 9.8, 1), 12, 39), p = `${d} ${X} ${F(q)} = ${F(N)}`;
  if (rnd() < 0.5) return dq(level, `${TRUE(rnd)} ___ ${D} ${d} = ${F(q)}`, N, [[mul(W(d), W(fl(q))), `That is ${d} ${X} ${fl(q)}: the part after the point is missing.`], [add(W(d), q), "That adds the numbers instead of multiplying them."], ...sP(N)], `Multiply to find the dividend: ${p}.`);
  return nq(level, `${TRUE(rnd)} ${F(N)} ${D} ___ = ${F(q)}`, d, [d + 1, d - 1, d + 10, d - 10, d + 2, d - 2].map((x): [number, string] => [x, `${x} ${X} ${F(q)} = ${F(mul(W(x), q))}, not ${F(N)}.`]), `${p}, so ${dx(N, W(d))} = ${F(q)}.`);
};
const nzSmall: Gen = (rnd, level) => {
  const { d, q, N } = nz(rnd, () => (rnd() < 0.5 ? [int(rnd, 2, 9), 2] : dd(rnd, 0.12, 0.98, 2)), 13, 89);
  return dq(level, form(rnd, `What is ${dx(N, W(d))}? The quotient is less than 1.`, `${F(N)} is less than ${d}. What is ${dx(N, W(d))}?`), q, sP(q), hw(N, d, q));
};
const ZERR = ["It is right", "The quotient needs a 0 in the tenths place", "The decimal point is one place too far to the right", "The decimal point is one place too far to the left"];
const nzErr: Gen = (rnd, level) => {
  const { d, q, N } = nz(rnd, () => [int(rnd, 1, 9) * 100 + int(rnd, 1, 9), 2], 12, 39), g = [q, [fl(q) * 10 + (q[0] % 10), 1] as Dn, sh(q, 1), sh(q, -1)].map(F), c = pick(rnd, [0, 1, 1, 2, 3]), n = who(rnd);
  return cat(level, form(rnd, `${n} worked out ${dx(N, W(d))} and got ${g[c]}. Which is true?`, `${n} wrote ${dx(N, W(d))} = ${g[c]}. Which is true?`), ZERR, c, g, `${d} ${X} ${F(q)} = ${F(N)}, so the quotient is ${F(q)}.`);
};
const nzBoth: Gen = (rnd, level) => {
  const { d, q, N } = nz(rnd, () => dd(rnd, 1.2, 9.8, 1), 12, 39), e = re(() => { const e = int(rnd, 12, 39); return e % 10 && Math.abs(e - d) > 1 ? e : undefined; }), x = mul(W(e), q);
  return dq(level, `${TRUE(rnd)} ${dx(N, W(d))} = ___ ${D} ${e}`, x, [[q, `${F(q)} is the value of both sides; the blank is divided by ${e} to make it.`], [N, `${dx(N, W(e))} is not equal to ${dx(N, W(d))}.`], [add(N, W(e - d)), "Adding the same amount to both numbers changes the quotient."], ...sP(x)],
    `${dx(N, W(d))} = ${F(q)}, and ${e} ${X} ${F(q)} = ${F(x)}, so ${dx(x, W(e))} = ${F(q)} too.`);
};

// ======================= 6.5.1 divide by decimals using place value =======================
const pvSame: Gen = (rnd, level) => {
  const p = int(rnd, 1, 2), b = int(rnd, 3, 9), q = int(rnd, 3, 9), N: Dn = nm([b * q, p]), d: Dn = [b, p], u = UNIT[p];
  return dq(level, form(rnd, `${F(N)} is ${b * q} ${u}s, and ${F(d)} is ${b} ${u}s. What is ${dx(N, d)}?`, `Think of ${b * q} ${u}s divided by ${b} ${u}s. What is ${dx(N, d)}?`), W(q),
    [[[q, 1], `${b * q} ${u}s hold ${q} whole groups of ${b} ${u}s, not ${F([q, 1])}.`], [W(q * 10), `${q * 10} groups of ${F(d)} make ${F(mul(W(q * 10), d))}.`]], `${b * q} ${u}s ${D} ${b} ${u}s = ${q}: the units are the same, so divide ${b * q} by ${b}.`);
};
/** a one-digit divisor in hundredths and a dividend in tenths: the units differ */
const pvN = (rnd: Rnd) => re(() => { const b = int(rnd, 2, 9), q = int(rnd, 12, 90), n = b * q; return n % 10 === 0 && n % 100 && n > 100 ? { d: [b, 2] as Dn, q: W(q), N: nm([n, 2]) as Dn, b, n } : undefined; });
const pvWrite: Gen = (rnd, level) => {
  const { d, q, N, b, n } = pvN(rnd), t = n / 10;
  return tq(level, form(rnd, `Write both numbers of ${dx(N, d)} in hundredths. Which division is it?`, `${dx(N, d)} is worked out in hundredths. Which division of whole numbers is it?`), `${n} ${D} ${b}`,
    shuffled(rnd, [[`${t} ${D} ${b}`, `${F(N)} is ${t} tenths, but ${n} hundredths.`], [`${cm(n * 10)} ${D} ${b}`, `${F(N)} is ${n} hundredths, not ${cm(n * 10)}.`], [`${n} ${D} ${b * 10}`, `${F(d)} is ${b} hundredths, not ${b * 10}.`]] as TCand[]), `${F(N)} is ${n} hundredths and ${F(d)} is ${b} hundredths, so ${dx(N, d)} = ${n} ${D} ${b} = ${F(q)}.`);
};
const sT = (N: Dn, d: Dn, q: Dn): DC[] => [...sP(q), [sh(q, -2), "The decimal point is two places too far to the left."], [mul(N, d), "That multiplies the numbers instead of dividing."]];
const pvHow: Gen = (rnd, level) => {
  const { d, q, N, b, n } = pvN(rnd);
  return dq(level, form(rnd, `How many groups of ${F(d)} are in ${F(N)}?`, `How many times does ${F(d)} fit into ${F(N)}?`), q, sT(N, d, q), `${F(N)} is ${n} hundredths and ${F(d)} is ${b} hundredths: ${n} ${D} ${b} = ${F(q)}.`);
};
const pvPat: Gen = (rnd, level) => {
  const b = int(rnd, 3, 9), q = re(() => { const q = int(rnd, 3, 19); return q % 10 && q !== b ? q : undefined; }), n = b * q, A = W(q * 100), f = (p: number) => `${n} ${D} ${F([b, p])}`;
  return dq(level, `${f(0)} = ${q}, ${f(1)} = ${q * 10}, ${f(2)} = ___. ${form(rnd, "What number goes in the blank?", "What is the next quotient in the pattern?")}`, A, [[W(q), "The divisor got smaller again, so the quotient gets greater again."], ...sP(A), [[q, 1], "A smaller divisor makes a greater quotient, not a smaller one."], [W(q * 100 + b * 10), `${F([b, 2])} ${X} ${cm(q * 100 + b * 10)} is more than ${n}.`]],
    `Each divisor is one tenth of the one before, so each quotient is 10 times as great: ${cm(q * 100)}.`);
};
const pvWhole: Gen = (rnd, level) => {
  const { d, q, N } = re(() => { const d = nm(pick(rnd, [[15, 2], [25, 2], [12, 2], [5, 2], [8, 2], [4, 2], [35, 2], [24, 2], [16, 2], [75, 2], [45, 2]] as Dn[])), n = int(rnd, 2, 24), v = (n * 100) / d[0]; return Number.isInteger(v) ? { d, q: W(v), N: W(n) } : undefined; });
  return dq(level, form(rnd, `What is ${dx(N, d)}?`, `Think in hundredths: what is ${dx(N, d)}?`), q, sT(N, d, q), `${F(N)} is ${cm(N[0] * 100)} hundredths and ${F(d)} is ${d[0]} hundredths: ${cm(N[0] * 100)} ${D} ${d[0]} = ${F(q)}.`);
};
const pvMiss: Gen = (rnd, level) => {
  const { d, q, N } = pvN(rnd);
  return dq(level, `${TRUE(rnd)} ${F(N)} ${D} ___ = ${F(q)}`, d, [...sP(d), [sh(d, 2), "The decimal point is two places too far to the right."]], `${F(d)} ${X} ${F(q)} = ${F(N)}, so ${dx(N, d)} = ${F(q)}.`);
};

// ======================= 6.5.2 divide by decimals without adding zeros =======================
/** N ÷ d = q, all exact, and N has as many places as d and q together (no zero to add) */
const dz = (rnd: Rnd, dp: number, qp: number, d0: number, d1: number, q0: number, q1: number) => re(() => { const d = dd(rnd, d0, d1, dp), q = dd(rnd, q0, q1, qp), N = mul(d, q); return pl(N) === dp + qp && d[0] !== q[0] ? { d, q, N } : undefined; });
const dwOne: Gen = (rnd, level) => {
  const { d, q, N } = dz(rnd, 1, 1, 0.3, 3.9, 1.2, 9.8);
  return dq(level, form(rnd, `What is ${dx(N, d)}?`, `Divide ${F(N)} by ${F(d)}. What is the quotient?`), q, sP(q), hd(N, d, q));
};
const dwSame: Gen = (rnd, level) => {
  const { d, q, N } = dz(rnd, 1, 1, 1.2, 4.9, 1.2, 9.8), a = sh(N, 1), b = sh(d, 1);
  return tq(level, form(rnd, `Which division has the same quotient as ${dx(N, d)}?`, `Which division is equal to ${dx(N, d)}?`), dx(a, b),
    shuffled(rnd, [[dx(N, b), "Only the divisor was multiplied by 10."], [dx(a, d), "Only the dividend was multiplied by 10."], [dx(sh(N, 2), b), "The dividend was multiplied by 100 and the divisor only by 10."]] as TCand[]), `Multiply both numbers by 10: ${dx(a, b)}. Both quotients are ${F(q)}.`);
};
const dwMiss: Gen = (rnd, level) => {
  const { d, q, N } = dz(rnd, 1, 1, 0.3, 4.9, 1.2, 9.8), p = `${F(d)} ${X} ${F(q)} = ${F(N)}`;
  if (rnd() < 0.5) return dq(level, `${TRUE(rnd)} ___ ${D} ${F(d)} = ${F(q)}`, N, [...sP(N), [add(d, q), "That adds the numbers instead of multiplying them."]], `Multiply to find the dividend: ${p}.`);
  return dq(level, `${TRUE(rnd)} ${F(N)} ${D} ___ = ${F(q)}`, d, sP(d), `${p}, so ${dx(N, d)} = ${F(q)}.`);
};
const dwMore: Gen = (rnd, level) => {
  const N = dd(rnd, 2.1, 9.9, pick(rnd, [1, 2])), more = rnd() < 0.5, lo = () => dd(rnd, 0.2, 0.98, pick(rnd, [1, 2])), hi = () => dd(rnd, 1.1, 1.9, 1);
  const L = re(() => { const l = more ? [lo(), hi(), hi(), hi()] : [hi(), lo(), lo(), lo()]; return new Set(l.map(F)).size === 4 ? l : undefined; }), w = (x: Dn) => (vv(x) < 1 ? `${F(x)} is less than 1, so the quotient is greater than ${F(N)}.` : `${F(x)} is greater than 1, so the quotient is less than ${F(N)}.`);
  return tq(level, form(rnd, `Do not divide: which quotient is ${more ? "greater" : "less"} than ${F(N)}?`, `Which quotient is ${more ? "greater" : "less"} than ${F(N)}? Look at the divisors.`), dx(N, L[0]), L.slice(1).map((x): TCand => [dx(N, x), w(x)]), w(L[0]));
};
const dwHund: Gen = (rnd, level) => {
  const { d, q, N } = dz(rnd, 2, 1, 0.12, 0.98, 1.2, 9.8);
  return dq(level, form(rnd, `What is ${dx(N, d)}?`, `Make the divisor a whole number first: what is ${dx(N, d)}?`), q, sP(q), hd(N, d, q));
};
const dwPoint: Gen = (rnd, level) => {
  const [i, j] = pick(rnd, [[2, 1], [3, 1], [3, 2], [2, 2], [1, 1]]), { d, q, n } = re(() => { const d = int(rnd, 12, 48), q = int(rnd, 12, 89), n = d * q; return d % 10 && q % 10 && n % 10 && d !== q ? { d, q, n } : undefined; }), N: Dn = [n, i], b: Dn = [d, j], A: Dn = [q, i - j];
  return dq(level, form(rnd, `${cm(n)} ${D} ${d} = ${q}. What is ${dx(N, b)}?`, `Use ${cm(n)} ${D} ${d} = ${q} to find ${dx(N, b)}. What is the quotient?`), A,
    [[[q, i], `Only the point of ${F(N)} was counted; the divisor changed too.`], [[q, i + j], "The places were added, but the divisor's places work the other way."], ...sP(A), [sh(A, 2), "The decimal point is two places too far to the right."]],
    `${hd(N, b, A)} Check: ${F(b)} ${X} ${F(A)} = ${F(N)}.`, {}, false);
};

// ======================= 6.6.1 division with decimal quotients: word problems (Metric and US) =======================
const UN = () => (US ? { len: "feet", dist: "miles", vol: "quarts", big: "gallons" } : { len: "meters", dist: "kilometers", vol: "liters", big: "liters" });
const DS = [4, 5, 8, 12, 15, 16, 20, 24, 25];
const wEach: Gen = (rnd, level) => {
  const { n, d, q, N } = wq(rnd, DS, [1, 2], US ? 13 : 11, US ? 96 : 78, (n, d) => n > d), u = UN(), t = pick(rnd, ["rope", "ribbon", "wire"]);
  return dq(level, form(rnd, `A ${t} is ${n} ${u.len} long. It is cut into ${d} equal pieces. How many ${u.len} long is each piece?`, `${n} ${u.vol} of juice are poured equally into ${d} jugs. How many ${u.vol} are in each jug?`, `A team runs ${n} ${u.dist} in a relay with ${d} equal parts. How many ${u.dist} is each part?`), q, [...sR(n, d), ...sP(q)], hw(N, d, q));
};
const WHAT: [string, string][] = [["ticket", "tickets"], ["puzzle", "puzzles"], ["plant", "plants"], ["poster", "posters"], ["T-shirt", "T-shirts"], ["paint set", "paint sets"]];
const wCost: Gen = (rnd, level) => {
  const { n, d, q, N } = wq(rnd, DS, [1, 2], 14, 198, (n, d) => n > d), [o, m] = pick(rnd, WHAT);
  return mq(level, form(rnd, `${d} ${m} cost $${n} in all. How much does one ${o} cost?`, `${d} friends share a bill of $${n} equally. How much does each friend pay?`, `A school pays $${n} for ${d} ${m}. What is the price of one ${o}?`), q, [...sR(n, d), ...sP(q)], `$${n} ${D} ${d}: ${hw(N, d, q)} In dollars, that is ${M(q)}.`);
};
const wFill: Gen = (rnd, level) => {
  const u = UN(), { d, q, N } = re(() => { const d: Dn = nm([int(rnd, 3, 19) * 5, 2]), q = int(rnd, US ? 13 : 12, US ? 48 : 40), N = mul(d, W(q)); return pl(d) && pl(N) === 1 && vv(N) > 2 ? { d, q: W(q), N } : undefined; });
  return dq(level, form(rnd, `A cook has ${F(N)} ${u.vol} of soup. Each bowl holds ${F(d)} ${u.vol}. How many bowls can the cook fill?`, `A ribbon ${F(N)} ${u.len} long is cut into pieces of ${F(d)} ${u.len}. How many pieces are there?`), q, [...sP(q), [sh(q, -2), "The decimal point is two places too far to the left."]].map(([a, b]): DC => [a as Dn, b as string]), hd(N, d, q));
};
const wRate: Gen = (rnd, level) => {
  const u = UN(), { d, q, N } = re(() => { const d: Dn = [int(rnd, 1, 4) * 10 + 5, 1], q = dd(rnd, US ? 8 : 12, US ? 16 : 24, int(rnd, 0, 1)), N = mul(d, q); return pl(N) < 2 ? { d, q, N } : undefined; }), n = who(rnd);
  return dq(level, form(rnd, `${n} bikes ${F(N)} ${u.dist} in ${F(d)} hours at a steady speed. How many ${u.dist} is that each hour?`, `A boat sails ${F(N)} ${u.dist} in ${F(d)} hours, always at the same speed. How many ${u.dist} does it sail in one hour?`), q, [...sP(q), [sub(N, d), "That subtracts the hours. Divide to find one hour."]], hd(N, d, q));
};
const wShop: Gen = (rnd, level) => {
  const { a, b, x, y, A, B } = re(() => { const a = int(rnd, 3, 8), b = int(rnd, 3, 8), x = md(rnd, 1.1, 6.9), y = md(rnd, 1.1, 6.9), A = mul(W(a), x), B = mul(W(b), y); return a !== b && vv(x) - vv(y) > 0.12 && vv(x) - vv(y) < 1.5 && vv(A) !== vv(B) ? { a, b, x, y, A, B } : undefined; }), [o, m] = pick(rnd, WHAT), df = sub(x, y);
  return mq(level, form(rnd, `One shop sells ${a} ${m} for ${M(A)}. Another shop sells ${b} of the same ${m} for ${M(B)}. How much less does one ${o} cost at the second shop?`, `${a} ${m} cost ${M(A)} in one store, and ${b} of the same ${m} cost ${M(B)} in another store. How much cheaper is one ${o} in the second store?`), df,
    [[vv(A) > vv(B) ? sub(A, B) : sub(B, A), "That compares the two totals, not the price of one."], [x, "That is the price of one in the first place."], [y, "That is the price of one in the second place."], [add(x, y), "That adds the two prices."]],
    `One ${o} costs ${M(A)} ${D} ${a} = ${M(x)} and ${M(B)} ${D} ${b} = ${M(y)}; ${M(x)} − ${M(y)} = ${M(df)}.`);
};
const wRest: Gen = (rnd, level) => {
  const u = UN(), { d, q, R, T, use } = re(() => { const d = pick(rnd, [12, 14, 15, 16, 18, 24, 25]), q = dd(rnd, US ? 0.75 : 1.15, US ? 2.45 : 3.45, 2), R = mul(W(d), q), T = W(Math.ceil(vv(R)) + int(rnd, 2, 9)), use = sub(T, R); return pl(R) < 2 ? { d, q, R, T, use } : undefined; });
  return dq(level, form(rnd, `A tank holds ${F(T)} ${u.big} of water. ${F(use)} ${u.big} are used, and the rest is poured equally into ${d} buckets. How many ${u.big} go into each bucket?`, `A roll has ${F(T)} ${u.len} of fabric. A tailor uses ${F(use)} ${u.len} and cuts the rest into ${d} equal pieces. How many ${u.len} long is each piece?`), q,
    [[R, `That is all that is left; divide it by ${d}.`], ...sP(q), [nm([Math.round((vv(T) * 100) / d), 2]), "The amount that was used first must be taken away."]], `${F(T)} − ${F(use)} = ${F(R)}. ${hw(R, d, q)}`);
};

const T6 = {
  de: Q6(deStd, deMove, deWhich, deSame, deMix, deSum),
  dp: Q6(dpTen, dpFact, dpRow, dpDiv, dpChange, dpMost),
  dm: Q6(dmDvd, dmPow, dmExp, dmBoth, dmChain, dmMix),
  pd: Q6(pdOne, pdMoney, pdErr, pdTimes, pdChain, pdTwo),
  es: Q6(esFact, esBet, esTwo, esPoint, esLess, esDec),
  a1: Q6(amTop(3, 9, 2), amQuot(3, 9, 2), amDvd(3, 9, 3), amDvr(4, 9, 2), amSplit(3, 9, 3), amLast(3, 9, 3)),
  bk: Q6(bkDeal, bkShow, bkTrade, bkBack, bkAmong, bkLeft),
  a2: Q6(amTop(12, 25, 2), amWhich(12, 25, 2), amAll(12, 25, 2), amDvr(12, 25, 2), amHid(12, 25, 3), amLast(12, 25, 3)),
  dq: Q6(qOne, qRem, qLess, qWhich, qDec, qCmp),
  nz: Q6(nzOne, nzPoint, nzMiss, nzSmall, nzErr, nzBoth),
  pv: Q6(pvSame, pvWrite, pvHow, pvPat, pvWhole, pvMiss),
  dw: Q6(dwOne, dwSame, dwMiss, dwMore, dwHund, dwPoint),
  wp: Q6(wEach, wCost, wFill, wRate, wShop, wRest),
};
const IM: Record<keyof typeof T6, IntroPart[]> = {
  de: I("Divide by powers of ten", "Dividing by 10 makes every digit worth one tenth as much, so the decimal point moves one place to the left. The exponent tells how many times to divide by 10: divided by 10 to the third, 1,204 becomes 1.204. If there are not enough digits, write zeros in front. You can divide in steps: first by 10 to the first, then by 10 to the second. Multiplying moves the point to the right, so times 10 to the fourth and then divided by 10 to the third moves it one place to the right in all.", "1,204 divided by 10 to the second is 12.04."),
  dp: I("Patterns in quotients", "Start with a fact you know: 16 divided by 2 is 8. If the dividend gets 10 times smaller, so does the quotient: 1.6 divided by 2 is 0.8. If the divisor gets 10 times as great, the quotient is divided by 10: 1.6 divided by 20 is 0.08. If both numbers get 10 times as great, the quotient stays the same. Going down a pattern, look at which number changes and how. Then move the point of the quotient one place for each step of 10.", "0.16 divided by 2 is 0.08, and 0.16 divided by 20 is 0.008."),
  dm: I("Find the missing number", "Division and multiplication undo each other. To find a missing dividend, multiply the quotient by the divisor: if a number divided by 100 is 1.204, the number is 120.4. To find a missing divisor, count how many places the point moved to the left: one place for 10, two for 100, three for 1,000. When both sides have an operation, work out the side you know first. Then find the number that makes the other side equal to it.", "120.4 divided by 100 is 1.204: two places to the left."),
  pd: I("Divide by 10, 100 and 1,000", "Count the zeros of the divisor and move the decimal point that many places to the left: 1,204 divided by 100 is 12.04. Dividing by 100 is the same as finding one hundredth, so it is also the same as multiplying by 0.01. Two divisions, first by 10 and then by 100, move the point three places in all. To find the price of one thing, divide the price of the pack by how many are in it. To compare, find both prices, then subtract.", "100 pins for $1 are $0.01 each."),
  es: I("Estimate decimal quotients", "Compatible numbers are easy to divide. For 24.3 divided by 8.1, 24 divided by 8 is a basic fact. Round the divisor first, to a whole number or to a ten, then change the dividend to the closest number that makes a basic fact. To find the two whole numbers a quotient is between, multiply the divisor by whole numbers. If the dividend is less than the divisor, the quotient is less than 1. An estimate also shows where the decimal point goes.", "61.5 divided by 29 is about 60 divided by 30, which is 2."),
  a1: I("Decimals on an area model", "The divisor is at the side, the dividend is split into parts inside, and the quotient is on top. For 2.6 divided by 2, split 2.6 into 2 and 0.6. 2 ones divided by 2 is 1, and 6 tenths divided by 2 is 3 tenths, 0.3. The top makes 1 and 0.3 together, 1.3. Each part inside is the side times the number on top. Add the parts inside to find the dividend. If one part is missing, take the parts you know away from the dividend.", "2.68 divided by 2: 1, 0.3 and 0.04 make 1.34."),
  bk: I("Share the blocks", "Blocks show decimals: a flat is one whole, a rod is one tenth and a small cube is one hundredth. Share the greatest blocks first. If there are not enough for every group, trade: 1 flat for 10 rods, 1 rod for 10 small cubes. 1.1 divided by 2: 1 flat and 1 rod are 11 rods. Each group gets 5 rods, and 1 rod is left. Trade it for 10 small cubes: 5 for each group. Each group shows 0.55. To go back, multiply one group by the number of groups.", "2 groups of 0.55 make 1.1."),
  a2: I("Two-digit divisors on a model", "The model works the same way with a two-digit divisor. For 25.3 divided by 11, 2 groups of 11 are 22, and 3.3 is left. 33 tenths divided by 11 is 3 tenths, 0.3. The top makes 2 and 0.3 together, 2.3. A missing number on top is the part below it divided by the side. A missing part inside is the side times the number on top. A missing side is a part divided by the number on top of it.", "22 and 3.3 inside, 11 at the side: 25.3 divided by 11 is 2.3."),
  dq: I("Keep dividing", "A remainder can be divided too. 13 divided by 10 is 1, and 3 is left. Write 3 as 30 tenths: 30 tenths divided by 10 is 3 tenths, so the quotient is 1.3. If something is still left, trade it for hundredths and go on, writing a zero in the dividend each time. A remainder is not simply written after the point: 5 divided by 4 is 1 with 1 left, but the quotient is 1.25. When the dividend is less than the divisor, the quotient is less than 1.", "11 divided by 44 is 0.25, because 44 times 0.25 is 11."),
  nz: I("Divide decimals by two digits", "Divide as with whole numbers, and put the decimal point of the quotient right above the point of the dividend. 25.3 divided by 11: 253 tenths divided by 11 is 23 tenths, 2.3. If a place gets nothing, write a 0 there: 11.33 divided by 11 is 1.03, not 1.3. If the dividend is less than the divisor, the quotient starts with 0. To find a missing dividend, multiply the quotient by the divisor. Always check with multiplication or an estimate.", "0.33 divided by 11 is 0.03: 33 hundredths shared by 11."),
  pv: I("Divide by a decimal", "Dividing by a decimal asks how many times it fits. Write both numbers in the same unit. 1.1 divided by 0.1: 11 tenths divided by 1 tenth is 11. For 2.2 divided by 0.11, use hundredths: 220 hundredths divided by 11 hundredths is 20. When the units are the same, only the whole numbers are divided. The smaller the divisor, the greater the quotient: if the divisor becomes one tenth as great, the quotient becomes 10 times as great.", "1 divided by 0.01 is 100: a whole has 100 hundredths."),
  dw: I("Make the divisor whole", "Multiplying both numbers by 10 or by 100 does not change the quotient. So make the divisor a whole number first. For 2.53 divided by 1.1, multiply both by 10: 25.3 divided by 11 is 2.3. For 0.253 divided by 0.11, multiply both by 100: it is 25.3 divided by 11 again. Always change both numbers. If the divisor is less than 1, the quotient is greater than the dividend. If it is greater than 1, the quotient is less.", "Check: 1.1 times 2.3 is 2.53."),
  wp: I("Stories with decimal quotients", "Ask what is divided and by how much. Equal parts: the whole amount divided by the number of parts. How many parts fit: the whole amount divided by the size of one part, which can be a decimal. For one hour, divide by the number of hours. Some stories have two steps. If something is used first, subtract it, then divide the rest. To compare two offers, find the price of one thing in each place, then subtract.", "$13 for 10 pens is $1.30 for each pen."),
};
const usQuiz = (quiz: GkChapter["quiz"]): GkChapter["quiz"] => (rnd) => { US = true; try { return quiz(rnd); } finally { US = false; } };
let J = 95;
const CH = (id: string, k: keyof typeof T6): GkChapter => { J++; return C(id, IM[k], ban(IM[k], by(J, T6[k]))); };
const CU = (id: string, k: keyof typeof T6): GkChapter => { const c = CH(id, k); return { ...c, us: { intro: c.intro, quiz: C(id, c.intro, usQuiz(ban(c.intro, by(J + 3, T6[k])))).quiz } }; };
export const CHAPTERS: GkChapter[] = [
  CH("6.1.1", "de"), CH("6.1.2", "dp"), CH("6.1.3", "dm"), CH("6.1.4", "pd"),
  CH("6.2.1", "es"),
  CH("6.3.1", "a1"), CH("6.3.2", "bk"),
  CH("6.4.1", "a2"), CH("6.4.2", "dq"), CH("6.4.3", "nz"),
  CH("6.5.1", "pv"), CH("6.5.2", "dw"),
  CU("6.6.1", "wp"),
];
