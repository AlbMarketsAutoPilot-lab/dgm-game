// Math mode M9, Grade 5 Topic 1
// ==== Topic 1: Understanding Place Value. Grade 4 Topic 1 reads, writes, expands, compares and rounds whole numbers to
// one million (digit times place value, "10 times as much" between places); Grade 4 Topic 17 starts thousandths
// (standard, expanded and word form with tens and ones, equivalent decimals with zeros at the end, comparing to
// thousandths). Topic 1 is Common Core 5.NBT.A.1-4: powers of ten with exponents (evaluate, write, compare, multiply and
// divide by 10), whole numbers to billions (expanded form with exponents, regrouped places, short word form), the
// relationship between places (10 times and 1/10 of, in decimals), thousandths on number lines and in place-value
// charts, fractions with 10, 100 and 1,000 and with 2, 4, 5, 8, 20, 25, 40, 50, 125, 200, 250 and 500 as decimals,
// decimals with hundreds to thousandths in words (the "and" of the point), in expanded form with fractions, in any
// order and regrouped, names of the same decimal in tenths, hundredths and thousandths, comparing and ordering with
// lines, grids, fractions and words, rounding decimals (the 9s that regroup, the range that rounds to a number), word
// problems (race times, scores, batting averages, prices) and decimal number patterns. No measurement units (seconds and
// dollars only), so no chapter has a Metric and US version. Introductions write the operations in words; no decimal or
// fraction of an introduction is an answer. The wrong answers are the slips: the exponent read as a factor, the digits
// counted instead of the zeros, exponents added or multiplied the wrong way, a digit one place off, hundreds read as
// hundredths, a zero left out, the longer decimal taken as greater, "and" left out or added, ticks read as hundredths,
// rounded the wrong way, the 9 that regroups, the points not lined up. ====
import { type GkChapter, int, type Opt, pick, pickOne, type Rnd, shuffled } from "../gk";
import type { IntroPart, Level, Question } from "../course";
import type { CountPic } from "../../render/art-count";
import { by, C, type Cand, cm, D, D3, D4, Dp, dWords, form, type Gen, I, noBan, nq, P, Q6, re, sup, type TCand, tq, valOf, vq, w3, who, words, X } from "./shared";

const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a);
const tensX = (k: number) => Array(k).fill("10").join(` ${X} `);
const PW = ["one", "ten", "one hundred", "one thousand", "ten thousand", "one hundred thousand", "one million", "ten million", "one hundred million", "one billion", "ten billion", "one hundred billion"];
const sh = <T>(rnd: Rnd, a: T[]) => shuffled(rnd, a);
/** four different names */
const names4 = (rnd: Rnd) => sh(rnd, ["Mei", "Tao", "Ana", "Sam", "Lea", "Kai"]).slice(0, 4);
const list = (xs: string[]) => `${xs.slice(0, -1).join(", ")} and ${xs[xs.length - 1]}`;

// ======================= 1.1.1 evaluate powers of ten =======================
const evNum: Gen = (rnd, level) => {
  const k = int(rnd, 2, 8), n = 10 ** k;
  return nq(level, form(rnd, `What is ${P(k)} in standard form?`, `What number is ${P(k)}?`), n, [
    [10 * k, `That is 10 ${X} ${k}. The exponent is not a factor: it tells how many tens are multiplied.`],
    [10 ** (k - 1), "That has one zero too few."], [10 ** (k + 1), "That has one zero too many."],
    [10 ** (k - 2), "That has two zeros too few."], [10 ** (k + 2), "That has two zeros too many."], [10 ** (k + 3), "That has three zeros too many."],
  ], `${P(k)} = ${tensX(k)} = ${cm(n)}: a 1 followed by ${k} zeros.`);
};
const evZeros: Gen = (rnd, level) => {
  const k = int(rnd, 3, 9);
  return nq(level, form(rnd, `How many zeros does ${P(k)} have when it is written in standard form?`, `${P(k)} is written as a 1 followed by zeros. How many zeros?`), k, [
    [k + 1, "That counts every digit, the 1 too."], [k - 1, "That is one zero too few."], [10, "That is the base, 10, not the number of zeros."], [k + 2, "That is two zeros too many."], [k - 2, "That is two zeros too few."],
  ], `The exponent ${k} tells how many tens are multiplied, and each ten adds one zero: ${P(k)} = ${cm(10 ** k)}.`);
};
const evWords: Gen = (rnd, level) => {
  const k = int(rnd, 3, 9);
  return tq(level, form(rnd, `How do you say ${P(k)} in words?`, `Which words name ${P(k)}?`), PW[k], [
    [PW[k + 1], `That is ${P(k + 1)}, one zero too many.`], [PW[k - 1], `That is ${P(k - 1)}, one zero too few.`],
    [words(10 * k), `That is 10 ${X} ${k} = ${10 * k}.`], [PW[k + 2], `That is ${P(k + 2)}.`],
  ], `${P(k)} = ${cm(10 ** k)}, which is ${PW[k]}.`);
};
const evSum: Gen = (rnd, level) => {
  const a = int(rnd, 3, 6), b = int(rnd, 1, a - 1), n = 10 ** a + 10 ** b;
  return nq(level, form(rnd, `What is ${P(a)} + ${P(b)}?`, `What number is ${P(a)} + ${P(b)}?`), n, [
    [10 ** (a + b), `That is ${P(a + b)}: the exponents were added. Find each power first, then add the numbers.`],
    [10 * a + 10 * b, `That reads ${P(a)} as 10 ${X} ${a} and ${P(b)} as 10 ${X} ${b}.`], [10 ** a + 10 * b, `That reads ${P(b)} as 10 ${X} ${b}.`],
    [2 * 10 ** a, `That counts ${P(b)} as another ${P(a)}.`], [10 ** a, `That leaves out ${P(b)}.`],
  ], `${P(a)} = ${cm(10 ** a)} and ${P(b)} = ${cm(10 ** b)}; ${cm(10 ** a)} + ${cm(10 ** b)} = ${cm(n)}.`, 10 ** b);
};
const evWhich: Gen = (rnd, level) => {
  const k = int(rnd, 4, 8), i = int(rnd, 2, k - 2), j = k - i, e = (x: number, y: number, op = X) => `${cm(10 ** x)} ${op} ${cm(10 ** y)}`;
  return tq(level, `Which is equal to ${P(k)}?`, e(i, j), [
    [`10 ${X} ${k}`, `10 ${X} ${k} = ${10 * k}. The exponent is not a factor.`], [e(i, j, "+"), `Adding gives ${cm(10 ** i + 10 ** j)}. Powers of ten are multiplied, not added.`],
    [e(i, j + 1), `That is ${cm(10 ** (k + 1))}, one zero too many.`], [e(i, j - 1), `That is ${cm(10 ** (k - 1))}, one zero too few.`],
  ], `${cm(10 ** i)} ${X} ${cm(10 ** j)} has ${i} + ${j} = ${k} zeros: ${cm(10 ** k)} = ${P(k)}.`);
};
const evStory: Gen = (rnd, level) => {
  const a = int(rnd, 5, 7), b = int(rnd, 3, a - 2), n = 10 ** a - 10 ** b;
  const q = form(rnd, `A city has ${P(a)} people. A town has ${P(b)} people. How many more people live in the city?`, `A stadium sold ${P(a)} tickets this year and ${P(b)} tickets last year. How many more tickets did it sell this year?`);
  return nq(level, q, n, [
    [10 ** (a - b), `That is ${P(a - b)}: the exponents were subtracted. Find each number first.`], [10 ** a, "That is only the larger number; subtract the smaller one."],
    [10 ** a - 10 ** (b - 1), `That reads ${P(b)} with one zero too few.`], [10 ** a + 10 ** b, "That adds; the question asks how many more, so subtract."],
    [10 ** a - 10 ** (b + 1), `That reads ${P(b)} with one zero too many.`],
  ], `${P(a)} = ${cm(10 ** a)} and ${P(b)} = ${cm(10 ** b)}; ${cm(10 ** a)} − ${cm(10 ** b)} = ${cm(n)}.`, 10 ** b);
};

// ======================= 1.1.2 write powers of ten with exponents =======================
const wpNum: Gen = (rnd, level) => {
  const k = int(rnd, 2, 9);
  return tq(level, form(rnd, `Write ${cm(10 ** k)} as a power of ten.`, `Which power of ten is ${cm(10 ** k)}?`), P(k), [
    [P(k + 1), "That counts every digit, the 1 too. Count only the zeros."], [P(k - 1), "That is one zero too few."],
    [`${k}${sup(10)}`, "That swaps the base and the exponent: the base is 10."], [`10 ${X} ${k}`, `That is ${10 * k}.`],
  ], `${cm(10 ** k)} has ${k} zeros, so it is ${P(k)}.`);
};
const wpProd: Gen = (rnd, level) => {
  const k = int(rnd, 3, 7);
  return tq(level, form(rnd, `Write ${tensX(k)} with an exponent.`, `What is ${tensX(k)} written as a power of ten?`), P(k), [
    [P(k - 1), `That counts the ${X} signs. There are ${k - 1} of them, but ${k} tens.`], [P(k + 1), "That is one ten too many."],
    [`${k}${sup(10)}`, "That swaps the base and the exponent: the base is 10."], [`10 ${X} ${k}`, `That is ${10 * k}.`],
  ], `${k} tens are multiplied, so the exponent is ${k}: ${P(k)}.`);
};
const wpWords: Gen = (rnd, level) => {
  const k = int(rnd, 3, 9);
  return tq(level, form(rnd, `Write ${PW[k]} as a power of ten.`, `What is ${PW[k]} written with an exponent?`), P(k), [
    [P(k + 1), `That is ${PW[k + 1]}.`], [P(k - 1), `That is ${PW[k - 1]}.`], [P(k + 2), `That is ${PW[k + 2]}.`], [P(k - 2), `That is ${PW[k - 2]}.`],
  ], `${PW[k][0].toUpperCase()}${PW[k].slice(1)} is ${cm(10 ** k)}, which has ${k} zeros: ${P(k)}.`);
};
const wpMul: Gen = (rnd, level) => {
  const [a, b] = re(() => { const a = int(rnd, 2, 4), b = int(rnd, 2, 4); return a * b !== a + b ? [a, b] : undefined; });
  return tq(level, form(rnd, `What is ${cm(10 ** a)} ${X} ${cm(10 ** b)} as a power of ten?`, `Write ${cm(10 ** a)} ${X} ${cm(10 ** b)} as a power of ten.`), P(a + b), [
    [P(a * b), `That multiplies the exponents ${a} and ${b}. The zeros join, so add them.`], [P(a + b + 1), "That has one zero too many."],
    [P(a + b - 1), "That has one zero too few."], [P(Math.max(a, b)), "That is only the larger factor."],
  ], `${cm(10 ** a)} has ${a} zeros and ${cm(10 ** b)} has ${b}; the product ${cm(10 ** (a + b))} has ${a} + ${b} = ${a + b} zeros: ${P(a + b)}.`);
};
const wpYes: Gen = (rnd, level) => {
  const k = int(rnd, 5, 8), i = int(rnd, 2, k - 2), T10 = (x: number) => cm(10 ** x), why = `${P(k)} = ${T10(k)}.`;
  const R = pick(rnd, [`${T10(i)} ${X} ${T10(k - i)}`, `10 ${X} ${P(k - 1)}`, `${P(k - 2)} ${X} 100`]);
  return tq(level, `Which is equal to ${P(k)}?`, R, sh(rnd, [[`10 ${X} ${k}`, `That is only ${10 * k}. ${why}`], [`${T10(i)} + ${T10(k - i)}`, `That adds; multiply the two numbers. ${why}`], [`${T10(i)} ${X} ${T10(k - i + 1)}`, `That is ${T10(k + 1)}: one zero too many. ${why}`], [`${T10(i)} ${X} ${T10(k - i - 1)}`, `That is ${T10(k - 1)}: one zero too few. ${why}`]] as TCand[]), `${R} is ${T10(k)}, and ${why}`);
};
const wpStory: Gen = (rnd, level) => {
  const a = int(rnd, 2, 4), b = int(rnd, 2, 4);
  const q = form(rnd, `A factory packs ${cm(10 ** a)} pencils in each box. It fills ${cm(10 ** b)} boxes. How many pencils is that, as a power of ten?`, `A farm has ${cm(10 ** b)} rows with ${cm(10 ** a)} seeds in each row. How many seeds is that, as a power of ten?`, `A school orders ${cm(10 ** b)} packs of ${cm(10 ** a)} stickers. How many stickers is that, as a power of ten?`);
  return tq(level, q, P(a + b), [
    [P(a * b), `That multiplies the exponents ${a} and ${b}; add them.`], [P(a + b + 1), "That has one zero too many."], [P(a + b - 1), "That has one zero too few."], [P(a + b + 2), "That has two zeros too many."], [P(Math.max(a, b)), "That is only one of the numbers."],
  ], `${cm(10 ** a)} ${X} ${cm(10 ** b)} = ${cm(10 ** (a + b))}, which has ${a + b} zeros: ${P(a + b)}.`);
};

// ======================= 1.1.4 understanding powers of ten =======================
const upTimes: Gen = (rnd, level) => {
  const k = int(rnd, 2, 8);
  return tq(level, form(rnd, `What is 10 ${X} ${P(k)}, as a power of ten?`, `Write 10 ${X} ${P(k)} as a power of ten.`), P(k + 1), [
    [P(k), "That leaves the power as it was; one more ten is multiplied."], [`100${sup(k)}`, "That multiplies the base by 10; the base stays 10."],
    [P(k + 10), "That adds 10 to the exponent; one more ten adds 1."], [P(2 * k), "That doubles the exponent."],
  ], `${P(k)} has ${k} tens; one more ten makes ${k + 1}: ${P(k + 1)}.`);
};
const upDiv: Gen = (rnd, level) => {
  const k = int(rnd, 3, 9);
  return tq(level, form(rnd, `What is ${P(k)} ${D} 10, as a power of ten?`, `Write ${P(k)} ${D} 10 as a power of ten.`), P(k - 1), [
    [P(k + 1), "That multiplies by 10; dividing by 10 takes one ten away."], [`1${sup(k)}`, "That divides the base; the base stays 10."],
    [P(k), "That leaves the power as it was."], [P(k - 2), "That takes two tens away."],
  ], `${P(k)} has ${k} tens; dividing by 10 leaves ${k - 1}: ${P(k - 1)}.`);
};
const upHow: Gen = (rnd, level) => {
  const d = int(rnd, 2, 4), b = int(rnd, 1, 9 - d), a = b + d;
  return tq(level, form(rnd, `${P(a)} is how many times as great as ${P(b)}?`, `How many times as great as ${P(b)} is ${P(a)}?`), `${cm(10 ** d)} times`, [
    [`${d} times`, `${d} is the difference of the exponents: it is the number of zeros of the factor, ${P(d)}.`],
    [`${cm(10 ** (d + 1))} times`, "That has one zero too many."], [`${cm(10 ** (d - 1))} times`, "That has one zero too few."], [`${cm(10 ** (a + b))} times`, "That adds the exponents."],
  ], `${a} − ${b} = ${d} more tens, and ${P(d)} = ${cm(10 ** d)}.`);
};
const upTrue: Gen = (rnd, level) => {
  const d = int(rnd, 2, 3), b = int(rnd, 2, 6), a = b + d;
  return tq(level, form(rnd, "Which statement is true?", "Which sentence is true?"), `${P(a)} is ${cm(10 ** d)} times as great as ${P(b)}`, [
    [`${P(a)} is ${d} times as great as ${P(b)}`, `${d} is the difference of the exponents, not the factor.`],
    [`${P(a)} is ${cm(10 ** d)} more than ${P(b)}`, `${P(a)} − ${P(b)} = ${cm(10 ** a - 10 ** b)}, so "more than" is not right.`],
    [`${P(b)} is ${cm(10 ** d)} times as great as ${P(a)}`, `${P(b)} is the smaller number.`], [`${P(a)} is ${cm(10 ** (d + 1))} times as great as ${P(b)}`, "That factor has one zero too many."],
  ], `${P(a)} has ${d} more tens than ${P(b)}, so it is ${P(d)} = ${cm(10 ** d)} times as great.`);
};
const upStory: Gen = (rnd, level) => {
  const d = int(rnd, 2, 4), b = int(rnd, 2, 6 - d + 2), a = b + d;
  const q = form(rnd, `A box holds ${P(b)} pencils. A truck carries ${P(a)} pencils. How many boxes does the truck carry?`, `A school orders ${P(a)} stickers in packs of ${P(b)}. How many packs is that?`, `A printer prints ${P(a)} pages in books of ${P(b)} pages. How many books is that?`);
  return nq(level, q, 10 ** d, [
    [d, `That is the difference of the exponents, ${a} − ${b}; it is the number of zeros.`], [10 ** (d + 1), "That has one zero too many."], [10 ** (d - 1), "That has one zero too few."],
    [10 ** (a + b), "That adds the exponents, as if multiplying."], [10 ** (d + 2), "That has two zeros too many."],
  ], `${P(a)} ${D} ${P(b)} = ${P(d)} = ${cm(10 ** d)}.`, 10 ** (d - 1));
};
const upBlank: Gen = (rnd, level) => {
  const a = int(rnd, 2, 5), d = int(rnd, 2, 9 - a), c = a + d;
  return tq(level, form(rnd, `Which power of ten goes in the blank? ${P(a)} ${X} ___ = ${P(c)}`, `${P(a)} ${X} ___ = ${P(c)}. Which power of ten is missing?`), P(d), [
    [P(c + a), "That adds the exponents; take them away."], ...(c % a === 0 && c / a !== d ? [[P(c / a), "That divides the exponents; subtract them."] as TCand] : []),
    [P(d + 1), "That has one ten too many."], [P(d - 1), "That has one ten too few."], [P(c), `That leaves out the ${P(a)} already there.`],
  ], `${P(a)} has ${a} tens and ${P(c)} has ${c}; ${c} − ${a} = ${d} more tens: ${P(d)}.`);
};

// ======================= whole numbers to billions =======================
const PL = ["ones", "tens", "hundreds", "thousands", "ten thousands", "hundred thousands", "millions", "ten millions", "hundred millions", "billions"];
const ONE = ["one", "ten", "hundred", "thousand", "ten thousand", "hundred thousand", "million", "ten million", "hundred million", "billion"];
const digs = (n: number) => String(n).split("").reverse().map(Number);
/** an L-digit number with some zeros (3 to 5 digits not 0) */
const mkN = (rnd: Rnd, L: number) => re(() => {
  const ds = Array.from({ length: L }, (_, i) => (i === L - 1 ? int(rnd, 1, 9) : rnd() < 0.45 ? 0 : int(rnd, 1, 9)));
  const nz = ds.filter(Boolean).length;
  return nz >= 3 && nz <= 5 && ds.includes(0) ? ds.reduce((t, d, i) => t + d * 10 ** i, 0) : undefined;
});
/** the places of the digits that are not 0, from the left */
const placesOf = (n: number) => digs(n).map((d, i) => [d, i]).filter(([d]) => d).reverse();
const expW = (n: number) => placesOf(n).map(([d, i]) => cm(d * 10 ** i)).join(" + ");
const expX = (n: number) => placesOf(n).map(([d, i]) => `${d} ${X} ${cm(10 ** i)}`).join(` + `);
const expE = (n: number) => placesOf(n).map(([d, i]) => `${d} ${X} ${P(i)}`).join(" + ");
/** expanded form with one term written k places off: [text, value] */
const offTerm = (n: number, j: number, k: number, f: (d: number, i: number) => string) => {
  const ps = placesOf(n); return [ps.map(([d, i], m) => f(d, m === j ? i + k : i)).join(" + "), n + ps[j][0] * (10 ** (ps[j][1] + k) - 10 ** ps[j][1])] as const;
};

// ======================= 1.2.1 standard and expanded form =======================
const seToStd: Gen = (rnd, level) => {
  const n = mkN(rnd, int(rnd, 8, 9)), ps = placesOf(n), [j1, j2] = sh(rnd, ps.map((_, m) => m).filter((m) => ps[m][1] > 0));
  const joined = Number(ps.map(([d]) => d).join(""));
  return nq(level, form(rnd, `Write ${expW(n)} in standard form.`, `What number is ${expW(n)}?`), n, [
    [offTerm(n, j1, -1, (d, i) => String(d * 10 ** i))[1], `That puts the ${ps[j1][0]} one place too far right: ${cm(ps[j1][0] * 10 ** ps[j1][1])} is ${ps[j1][0]} ${PL[ps[j1][1]]}.`],
    [offTerm(n, j2 ?? j1, 1, (d, i) => String(d * 10 ** i))[1], `That puts the ${ps[j2 ?? j1][0]} one place too far left: ${cm(ps[j2 ?? j1][0] * 10 ** ps[j2 ?? j1][1])} is ${ps[j2 ?? j1][0]} ${PL[ps[j2 ?? j1][1]]}.`],
    [joined, "That leaves out the zeros that hold the empty places."],
  ], `Each digit goes in its place, with 0 in the empty places: ${cm(n)}.`, 10 ** ps[ps.length - 1][1]);
};
const seWhich: Gen = (rnd, level) => {
  const n = mkN(rnd, int(rnd, 8, 10)), ps = placesOf(n), [j1, j2] = sh(rnd, ps.map((_, m) => m).filter((m) => ps[m][1] > 0)), f = (d: number, i: number) => cm(d * 10 ** i);
  const lo = ps[ps.length - 1], drop = ps.slice(0, -1).map(([d, i]) => f(d, i)).join(" + ");
  return tq(level, form(rnd, `Which shows ${cm(n)} in expanded form?`, `Which is the expanded form of ${cm(n)}?`), expW(n), [
    [offTerm(n, j1, -1, f)[0], `That writes the ${ps[j1][0]} as ${cm(ps[j1][0] * 10 ** (ps[j1][1] - 1))}, one place too low.`],
    [offTerm(n, j2 ?? j1, 1, f)[0], `That writes the ${ps[j2 ?? j1][0]} as ${cm(ps[j2 ?? j1][0] * 10 ** (ps[j2 ?? j1][1] + 1))}, one place too high.`],
    [drop, `That leaves out the ${cm(lo[0] * 10 ** lo[1])}.`],
  ], `Each digit that is not 0 gives its value: ${expW(n)}.`);
};
const seDigits: Gen = (rnd, level) => {
  const n = mkN(rnd, int(rnd, 8, 10)), ps = placesOf(n), [j1, j2] = sh(rnd, ps.map((_, m) => m).filter((m) => ps[m][1] > 0)), f = (d: number, i: number) => `${d} ${X} ${cm(10 ** i)}`;
  const lo = ps[ps.length - 1];
  return tq(level, form(rnd, `Which shows ${cm(n)} as digits times place values?`, `Which is ${cm(n)} written as digits times place values?`), expX(n), [
    [offTerm(n, j1, -1, f)[0], `That gives the ${ps[j1][0]} the place ${cm(10 ** (ps[j1][1] - 1))}; it is in the ${PL[ps[j1][1]]} place.`],
    [offTerm(n, j2 ?? j1, 1, f)[0], `That gives the ${ps[j2 ?? j1][0]} the place ${cm(10 ** (ps[j2 ?? j1][1] + 1))}; it is in the ${PL[ps[j2 ?? j1][1]]} place.`],
    [ps.slice(0, -1).map(([d, i]) => f(d, i)).join(" + "), `That leaves out ${lo[0]} ${X} ${cm(10 ** lo[1])}.`],
  ], `Each digit times the value of its place: ${expX(n)}.`);
};
const seBlank: Gen = (rnd, level) => {
  const n = re(() => { const n = mkN(rnd, int(rnd, 9, 10)); return placesOf(n).length >= 4 ? n : undefined; }), ps = placesOf(n), j = int(rnd, 1, ps.length - 1), [d, i] = ps[j], t = d * 10 ** i;
  const terms = ps.map(([e, k], m) => (m === j ? "___" : cm(e * 10 ** k))).join(" + ");
  return nq(level, form(rnd, `Find the missing number: ${cm(n)} = ${terms}`, `${cm(n)} = ${terms}. What number goes in the blank?`), t, [
    [t * 10, "That is one place too high."], [t / 10, "That is one place too low."], [d, `That is only the digit; it is in the ${PL[i]} place.`], [t * 100, "That is two places too high."], [t / 100, "That is two places too low."],
  ], `The ${d} of ${cm(n)} is in the ${PL[i]} place: ${d} ${X} ${cm(10 ** i)} = ${cm(t)}.`);
};
const seFromExp: Gen = (rnd, level) => {
  const n = re(() => { const n = mkN(rnd, int(rnd, 8, 10)); const ps = placesOf(n); return n % 10 === 0 && ps.length <= 4 ? n : undefined; }), ps = placesOf(n);
  const sum = (f: (d: number, i: number) => number) => ps.reduce((t, [d, i]) => t + f(d, i), 0);
  return nq(level, form(rnd, `Write ${expE(n)} in standard form.`, `What number is ${expE(n)}?`), n, [
    [sum((d, i) => d * 10 ** (i - 1)), "That gives each power one zero too few."], [sum((d, i) => d * 10 ** (i + 1)), "That gives each power one zero too many."],
    [sum((d, i) => d * 10 * i), `That reads each power of ten as 10 times its exponent.`], [Number(ps.map(([d]) => d).join("")), "That writes the digits side by side, without the zeros."],
  ], `Each exponent is the number of zeros of the place: ${ps.map(([d, i]) => `${d} ${X} ${cm(10 ** i)}`).join(" + ")} = ${cm(n)}.`, 10 ** ps[ps.length - 1][1]);
};
const seToExp: Gen = (rnd, level) => {
  const n = re(() => { const n = mkN(rnd, int(rnd, 8, 10)); return n % 10 === 0 ? n : undefined; }), ps = placesOf(n), j = int(rnd, 0, ps.length - 1), f = (d: number, i: number) => `${d} ${X} ${P(i)}`;
  return tq(level, form(rnd, `Which shows ${cm(n)} in expanded form with exponents?`, `Which is ${cm(n)} written with exponents?`), expE(n), [
    [ps.map(([d, i]) => f(d, i + 1)).join(" + "), "That counts the digits of each place value; the exponent is the number of zeros."],
    [offTerm(n, j, ps[j][1] > 1 ? -1 : 1, f)[0], `That gives the ${ps[j][0]} the wrong exponent: it is in the ${PL[ps[j][1]]} place, ${P(ps[j][1])}.`],
    [offTerm(n, (j + 1) % ps.length, 1, f)[0], `That gives the ${ps[(j + 1) % ps.length][0]} one ten too many: it is in the ${PL[ps[(j + 1) % ps.length][1]]} place.`],
    [ps.map(([d, i]) => f(d, i - 1)).join(" + "), "That gives each place one ten too few."],
  ], `Each exponent counts the zeros of its place value: ${expE(n)}.`);
};

// ======================= 1.2.2 place value =======================
/** an L-digit number of different digits with the digit d in place i */
const mkWith = (rnd: Rnd, L: number, d: number, i: number) => re(() => {
  const ds = sh(rnd, [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].filter((x) => x !== d)).slice(0, L - 1); ds.splice(i, 0, d);
  return ds[L - 1] ? ds.reduce((t, x, k) => t + x * 10 ** k, 0) : undefined;
});
const pvDigit: Gen = (rnd, level) => {
  const L = int(rnd, 9, 10), i = int(rnd, 6, L - 1), n = mkWith(rnd, L, int(rnd, 1, 9), i), ds = digs(n);
  return tq(level, form(rnd, `In ${cm(n)}, which digit is in the ${PL[i]} place?`, `Which digit of ${cm(n)} is in the ${PL[i]} place?`), String(ds[i]),
    [i - 1, i + 1, i - 3, i - 2].filter((k) => k >= 0 && k < L).map((k): TCand => [String(ds[k]), `That is the digit in the ${PL[k]} place.`]),
    `Count the places from the right, three in each group: the ${PL[i]} digit is ${ds[i]}.`);
};
const pvValue: Gen = (rnd, level) => {
  const L = int(rnd, 9, 10), i = int(rnd, 6, L - 1), d = int(rnd, 1, 9), n = mkWith(rnd, L, d, i), v = d * 10 ** i;
  return nq(level, form(rnd, `What is the value of the ${d} in ${cm(n)}?`, `In ${cm(n)}, what is the ${d} worth?`), v, [
    [v / 10, "That is one place too low."], [v * 10, "That is one place too high."], [v / 1000, `That is the value in the ${PL[i - 3]} place: millions are not thousands.`], [d, "That is only the digit, not its value."], [v / 100, "That is two places too low."],
  ], `The ${d} is in the ${PL[i]} place: ${d} ${X} ${cm(10 ** i)} = ${cm(v)}.`);
};
const pvPlace: Gen = (rnd, level) => {
  const L = int(rnd, 9, 10), i = int(rnd, 5, L - 1), d = int(rnd, 1, 9), n = mkWith(rnd, L, d, i);
  return tq(level, form(rnd, `In ${cm(n)}, in which place is the ${d}?`, `Which place is the ${d} in, in ${cm(n)}?`), PL[i],
    [i - 1, i + 1, i - 3, i - 2].filter((k) => k >= 0 && k < PL.length).map((k): TCand => [PL[k], `That place is ${k < i ? i - k : k - i} ${Math.abs(k - i) === 1 ? "place" : "places"} to the ${k < i ? "right" : "left"} of the ${d}.`]),
    `Counting from the right, the ${d} is in the ${PL[i]} place: it is worth ${cm(d * 10 ** i)}.`);
};
const pvTimes: Gen = (rnd, level) => {
  const g = int(rnd, 2, 4), i = int(rnd, 6, 9), j = i - g, d = int(rnd, 1, 9), A = mkWith(rnd, i + 1, d, i), B = mkWith(rnd, int(rnd, j + 1, 9), d, j);
  return tq(level, form(rnd, `The value of the ${d} in ${cm(A)} is how many times the value of the ${d} in ${cm(B)}?`, `How many times the value of the ${d} in ${cm(B)} is the value of the ${d} in ${cm(A)}?`), `${cm(10 ** g)} times`, [
    [`${g} times`, `${g} is the number of places between the two ${d}s; each place is 10 times.`], [`${cm(10 ** (g + 1))} times`, "That is one place too many."], [`${cm(10 ** (g - 1))} times`, "That is one place too few."], [`${cm(10 ** (g + 2))} times`, "That is two places too many."],
  ], `The ${d}s are worth ${cm(d * 10 ** i)} and ${cm(d * 10 ** j)}: ${g} places apart, so ${cm(10 ** g)} times.`);
};
const pvRegroup: Gen = (rnd, level) => {
  const p = int(rnd, 6, 7), a = int(rnd, 2, 9), b = int(rnd, 11, 19), q = int(rnd, 1, 3), c = int(rnd, 2, 9), n = a * 10 ** p + b * 10 ** (p - 1) + c * 10 ** q;
  const parts = [`${a} ${PL[p]}`, `${b} ${PL[p - 1]}`, `${c} ${PL[q]}`];
  return nq(level, form(rnd, `A number has ${list(parts)}. What is the number?`, `What number is ${list(parts)}?`), n, [
    [a * 10 ** p + (b % 10) * 10 ** (p - 1) + c * 10 ** q, `That leaves out the ${ONE[p]} in ${b} ${PL[p - 1]}: 10 ${PL[p - 1]} make 1 ${ONE[p]}.`],
    [a * 10 ** p + b * 10 ** (p - 2) + c * 10 ** q, `That writes ${b} ${PL[p - 1]} one place too low.`],
    [a * 10 ** p + b * 10 ** (p - 1) + c * 10 ** (q - 1), `That reads ${c} ${PL[q]} as ${PL[q - 1]}.`], [(a + b) * 10 ** p + c * 10 ** q, `That counts the ${PL[p - 1]} as ${PL[p]}.`],
  ], `${b} ${PL[p - 1]} = ${cm(b * 10 ** (p - 1))}, so ${cm(a * 10 ** p)} + ${cm(b * 10 ** (p - 1))} + ${cm(c * 10 ** q)} = ${cm(n)}.`, 10 ** q);
};
const pvCases: Gen = (rnd, level) => {
  const e = int(rnd, 4, 6), V = 10 ** e, k = re(() => { const k = int(rnd, 101, 999); return k % 10 ? k : undefined; }), M = k * V;
  const q = form(rnd, `A bank packs $${cm(V)} in each case. How many cases hold $${cm(M)}?`, `How many ${PL[e]} are in ${cm(M)}?`, `A city pays $${cm(M)} in checks of $${cm(V)} each. How many checks is that?`);
  return nq(level, q, k, [
    [Math.floor(k / 10), "That is ten times too few: one place too far."], [k * 10, "That is ten times too many: one place too few."], [Math.floor(k / 100), "That is a hundred times too few."], [k * 100, "That is a hundred times too many."],
  ], `${cm(M)} ${D} ${cm(V)}: take ${e} zeros away from ${cm(M)}, which leaves ${k}.`);
};

// ======================= 1.2.3 number names =======================
/** the number with one of its digits moved one place (still a different number) */
const moved = (rnd: Rnd, n: number, k: 1 | -1) => { const ps = placesOf(n).filter(([, i]) => i + k >= 0 && !digs(n)[i + k]); if (!ps.length) return n + 10 ** (k > 0 ? 1 : 0); const [d, i] = pick(rnd, ps); return n + d * (10 ** (i + k) - 10 ** i); };
const nwWords: Gen = (rnd, level) => {
  const n = mkN(rnd, int(rnd, 8, 10)), a = moved(rnd, n, 1), b = moved(rnd, n, -1);
  return tq(level, form(rnd, `Which words name ${cm(n)}?`, `How do you write ${cm(n)} in words?`, `Which is ${cm(n)} written in words?`), words(n), [
    [words(a), `That names ${cm(a)}: a digit is one place too far left.`], [words(b), `That names ${cm(b)}: a digit is one place too far right.`],
    [words(n + 10 ** (String(n).length - 1)), `That names ${cm(n + 10 ** (String(n).length - 1))}: the first group is off.`],
  ], `Read each group of three and its name: ${words(n)}.`);
};
const nwDigits: Gen = (rnd, level) => {
  const n = mkN(rnd, int(rnd, 8, 10)), g = [3, 2, 1, 0].map((i) => Math.floor(n / 1000 ** i) % 1000).filter((x, i, a) => x || a.slice(0, i).some(Boolean));
  return nq(level, form(rnd, `Write ${words(n)} in standard form.`, `What is ${words(n)} in digits?`), n, [
    [Number(g.filter(Boolean).join("")), "That leaves out the zeros that fill each group of three."], [moved(rnd, n, 1), "That puts a digit one place too far left."], [moved(rnd, n, -1), "That puts a digit one place too far right."],
  ], `Each named group gets three digits, with zeros where needed: ${cm(n)}.`, 10 ** placesOf(n)[placesOf(n).length - 1][1]);
};
const nwBlank: Gen = (rnd, level) => {
  const m = re(() => { const m = int(rnd, 12, 98); return m % 10 && m % 11 ? m : undefined; }), bl = int(rnd, 1, 9), rest = re(() => { const r = mkN(rnd, 6); return r; });
  const n = bl * 1e9 + m * 1e6 + rest, phrase = words(n).replace(`, ${w3(m)} million`, ", ___ million"), rev = Number(String(m).split("").reverse().join(""));
  return tq(level, form(rnd, `In words, ${cm(n)} is ${phrase}. Which words go in the blank?`, `${cm(n)} is ${phrase} in words. What goes in the blank?`), w3(m), [
    [w3(rev), `That swaps the digits: it is ${rev} million.`], [w3(m * 10), `That is ${m * 10} million, one place too high.`], [w3(m - (m % 10)), `That leaves out the ${m % 10} million.`], [w3(m % 10), `That leaves out the ${m - (m % 10)} million.`],
  ], `The millions group of ${cm(n)} is ${m}: ${w3(m)} million.`);
};
const nwDollars: Gen = (rnd, level) => {
  const n = mkN(rnd, int(rnd, 8, 9)), a = moved(rnd, n, 1), b = moved(rnd, n, -1), g = [2, 1, 0].map((i) => Math.floor(n / 1000 ** i) % 1000).filter(Boolean);
  const q = form(rnd, `A city says its new bridge cost ${words(n)} dollars. Which amount is that?`, `A new stadium cost ${words(n)} dollars to build. Which amount is that?`, `A movie earned ${words(n)} dollars. Which amount is that?`);
  return tq(level, q, `$${cm(n)}`, [
    [`$${cm(a)}`, "That puts a digit one place too far left."], [`$${cm(b)}`, "That puts a digit one place too far right."], [`$${cm(Number(g.join("")))}`, "That leaves out the zeros in each group of three."], [`$${cm(n * 10)}`, "That has one zero too many."], [`$${cm(Math.floor(n / 10))}`, "That has one digit too few."],
  ], `Each group named gets three digits: $${cm(n)}.`);
};
const nwShort: Gen = (rnd, level) => {
  const m = int(rnd, 11, 99), t = pick(rnd, [int(rnd, 1, 9) * 10, int(rnd, 1, 9), int(rnd, 1, 9) * 100 + int(rnd, 1, 9)]), o = pick(rnd, [int(rnd, 1, 9), int(rnd, 1, 9) * 10]);
  const n = m * 1e6 + t * 1e3 + o, s = `${m} million, ${t} thousand, ${o}`;
  return nq(level, form(rnd, `What is ${s} in standard form?`, `Write ${s} in standard form.`), n, [
    [Number(`${m}${t}${o}`), "That leaves out the zeros: each group after the millions has three digits."], [m * 1e6 + t * 1e4 + o, `That reads ${t} thousand as ${cm(t * 10)} thousand.`],
    [m * 1e6 + t * 1e3 + o * 10, `That reads ${o} as ${o * 10}.`], [m * 1e5 + t * 1e3 + o, `That reads ${m} million as ${cm(m * 1e5)}.`],
  ], `${cm(m * 1e6)} + ${cm(t * 1e3)} + ${o} = ${cm(n)}.`, o % 10 ? 1 : 10);
};
const nwCompare: Gen = (rnd, level) => {
  const n = re(() => { const n = mkN(rnd, 9); return digs(n)[8] < 9 && digs(n)[8] > 1 ? n : undefined; }), more = rnd() < 0.5, ps = placesOf(n), j = pick(rnd, ps.slice(1))[1];
  const short = Math.floor(n / 10) + 9 * 10 ** 7, long = n * 10 - 9 * 10 ** 9 > 0 ? 10 ** 9 + (n % 10 ** 6) : 10 ** 9;
  const right = more ? n + 10 ** j : n - 10 ** j;
  return tq(level, `Which amount is ${more ? "greater" : "less"} than ${words(n)} dollars?`, `$${cm(right)}`, [
    [`$${cm(n)}`, "That is the same amount, not " + (more ? "greater." : "less.")],
    [`$${cm(more ? n - 10 ** j : n + 10 ** j)}`, `That is ${more ? "less" : "greater"}: compare place by place from the left.`],
    [`$${cm(more ? short : long)}`, more ? "That starts with a greater digit, but it has fewer digits, so it is less." : "That has more digits, so it is greater."],
  ], `In digits, ${words(n)} dollars is $${cm(n)}, and $${cm(right)} is ${more ? "greater" : "less"}.`);
};

// ======================= decimals =======================
/** a decimal from its digits (tens, ones, tenths, hundredths, thousandths) */
const dec = (...ds: number[]) => ds.reduce((t, d) => t * 10 + d, 0);
/** the value of a decimal string in thousandths */
const thou = (s: string) => Math.round(valOf(s)! * 1000);
/** a decimal string with one of its 0 digits left out (the zero that holds a place dropped) */
const dropZero = (v: number, rnd: Rnd) => {
  const s = Dp(v, 3), zs = [...s].map((c, i) => [c, i] as const).filter(([c, i]) => c === "0" && i > 0 && i < s.length - 1 && s.slice(0, i).replace(".", "").replace(/^0+/, "") !== "");
  if (!zs.length) return null; const i = pick(rnd, zs)[1]; const t = s.slice(0, i) + s.slice(i + 1); return t.endsWith(".") ? t.slice(0, -1) : t;
};

// ======================= 1.3.1 fractions and decimals =======================
const fdToDec: Gen = (rnd, level) => {
  const t = re(() => { const t = pick(rnd, [int(rnd, 1, 9), int(rnd, 11, 99), int(rnd, 101, 999)]); return t % 10 ? t : undefined; });
  return vq(level, form(rnd, `Write ${t}/1,000 as a decimal.`, `What decimal is ${t}/1,000?`), D3(t), [
    [D3(t * 10), `That is ${t} hundredths: thousandths need three places after the point.`], [D3(t * 100), `That is ${t} tenths.`], [D4(t), "That has four places after the point; thousandths have three."],
  ], `${t}/1,000 is ${t} thousandths: the last digit goes in the thousandths place, the third after the point. ${t}/1,000 = ${D3(t)}.`);
};
const fdToFrac: Gen = (rnd, level) => {
  const t = re(() => { const t = pick(rnd, [int(rnd, 1, 9), int(rnd, 11, 99), int(rnd, 101, 999)]); return t % 2 && t % 5 ? t : undefined; });
  return vq(level, form(rnd, `Write ${D3(t)} as a fraction.`, `Which fraction is equal to ${D3(t)}?`), `${t}/1,000`, [
    [`${t}/100`, `That is ${D3(t * 10)}: hundredths.`], [`${t}/10`, `That is ${D3(t * 100)}: tenths.`], [`${t}/10,000`, "That has 10,000 as the bottom number; three places are thousandths."],
  ], `${D3(t)} has three places after the point, so it is ${t} thousandths: ${t}/1,000.`);
};
const fdMixed: Gen = (rnd, level) => {
  const w = int(rnd, 2, 40), t = re(() => { const t = pick(rnd, [int(rnd, 1, 9), int(rnd, 11, 99)]); return t % 2 && t % 5 ? t : undefined; }), v = w * 1000 + t;
  if (rnd() < 0.5) return vq(level, `Write ${w} ${t}/1,000 as a decimal.`, D3(v), [
    [D3(w * 1000 + t * 10), `That is ${w} and ${t} hundredths.`], [D4(w * 10000 + t), "That has four places after the point."], [D3(t), `That leaves out the ${w} wholes.`], [D3(w * 1000 + t * 100), `That is ${w} and ${t} tenths.`],
  ], `${w} wholes and ${t} ${t === 1 ? "thousandth" : "thousandths"}: ${D3(v)}, with the last digit in the thousandths place.`);
  return vq(level, `Write ${D3(v)} as a mixed number.`, `${w} ${t}/1,000`, [
    [`${w} ${t}/100`, `That is ${D3(w * 1000 + t * 10)}: hundredths.`], [`${w} ${t}/10,000`, "That has 10,000 as the bottom number."], [`${t}/1,000`, `That leaves out the ${w} wholes.`], [`${w} ${t}/10`, `That is tenths.`],
  ], `${D3(v)} is ${w} wholes and ${t} ${t === 1 ? "thousandth" : "thousandths"}: ${w} ${t}/1,000.`);
};
/** fractions a/b (lowest terms, a from 2) with bottom numbers in `bs` whose decimal ends in place `p` (2: hundredths, 3: thousandths) */
const fracs = (bs: number[], p: number) => bs.flatMap((b) => Array.from({ length: b - 2 }, (_, k) => k + 2).filter((a) => gcd(a, b) === 1 && (a * 1000) % b === 0 && ((a * 1000) / b) % 10 ** (3 - p) === 0 && ((a * 1000) / b) % 10 ** (4 - p) !== 0).map((a) => [a, b] as const));
const F2 = fracs([4, 5, 20, 25, 50], 2), F3 = fracs([8, 40, 125, 200, 250, 500], 3);
const fdHund: Gen = (rnd, level) => {
  const [a, b] = pick(rnd, F2), v = (a * 1000) / b;
  return vq(level, form(rnd, `Write ${a}/${b} as a decimal.`, `What decimal is equal to ${a}/${b}?`), D3(v), [
    [`${a}.${b}`, "That writes the top and the bottom numbers with a point between them."], [D3(v / 10), `That is ${v / 10} thousandths, not hundredths.`],
    [D3(a * 100), `That is ${a} tenths: first rename ${a}/${b} with 100 as the bottom number.`], [D3(1000 / b), `That is only 1/${b}; ${a}/${b} is ${a} times as much.`],
  ], `Multiply the top and the bottom by ${100 / b}: ${a}/${b} = ${v / 10}/100 = ${D3(v)}.`);
};
const fdThou: Gen = (rnd, level) => {
  const [a, b] = pick(rnd, F3.filter(([a]) => a >= 3)), v = (a * 1000) / b;
  return vq(level, form(rnd, `Write ${a}/${b} as a decimal.`, `What is ${a}/${b} as a decimal?`), D3(v), [
    [D3(Math.round(v / 10) * 10), "That is rounded to hundredths; write all three places."], [D4(v), "That has four places after the point; thousandths have three."],
    [D3(1000 / b), `That is only 1/${b}; ${a}/${b} is ${a} times as much.`], [D3(a * 10), `That is ${a} hundredths.`],
  ], `Multiply the top and the bottom by ${1000 / b}: ${a}/${b} = ${v}/1,000 = ${D3(v)}.`);
};
const fdBat: Gen = (rnd, level) => {
  const ab = pick(rnd, [200, 250, 500]), h = re(() => { const h = int(rnd, Math.ceil((ab * 22) / 100), Math.floor((ab * 38) / 100)); const v = (h * 1000) / ab; return v % 10 ? h : undefined; }), v = (h * 1000) / ab;
  const q = form(rnd, `A baseball player got ${h} hits in ${ab} times at bat. A batting average is hits divided by times at bat, written in thousandths. What is the player's batting average?`,
    `A softball player got ${h} hits in ${ab} times at bat. Batting averages are written as decimals in thousandths. What is this player's batting average?`,
    `A basketball player made ${h} of ${ab} shots. What decimal in thousandths is that?`);
  return vq(level, q, Dp(v, 3), [
    [D3(h), `That is ${h} thousandths, as if there were 1,000 tries; there were ${ab}.`], [D3(1000 - v), "That is the part of the tries that missed."],
    [D3(Math.round(v / 10) * 10), "That is rounded to hundredths; averages have three places."], [D3(h * 10), `That is ${h} hundredths.`],
  ], `${h}/${ab} = ${v}/1,000, multiplying the top and the bottom by ${1000 / ab}: ${Dp(v, 3)}.`);
};

// ======================= 1.3.2 relationships between places =======================
const rpTen: Gen = (rnd, level) => {
  const d = int(rnd, 1, 9), v = d * pick(rnd, [1, 10, 100]);
  return vq(level, form(rnd, `What is 10 times ${D3(v)}?`, `What number is 10 times as much as ${D3(v)}?`), D3(10 * v), [
    [D4(v), "That is 1/10 of it: the digit moved right."], [D3(100 * v), "That is 100 times: the digit moved two places."], [D3(v + 10000), "That adds 10; it does not multiply."],
  ], `Times 10, each digit moves one place to the left: ${D3(v)} becomes ${D3(10 * v)}.`);
};
const rpTenth: Gen = (rnd, level) => {
  const d = int(rnd, 1, 9), v = d * pick(rnd, [10, 100, 1000]);
  return vq(level, form(rnd, `What is 1/10 of ${D3(v)}?`, `What number is 1/10 of ${D3(v)}?`), D3(v / 10), [
    [D3(10 * v), "That is 10 times as much: the digit moved left."], [D4(v / 10), "That is 1/100: the digit moved two places."], [D3(v - 100), "That takes away one tenth; 1/10 of a number divides it by 10."], [D3(100 * v), "That is 100 times as much."],
  ], `1/10 of a number moves each digit one place to the right: ${D3(v)} becomes ${D3(v / 10)}.`);
};
/** a decimal with places 1 (tens) down to -3 (thousandths) of different digits, the digit d in place i */
const mkDec = (rnd: Rnd, d: number, i: number, top: number) => re(() => {
  const ps = Array.from({ length: top + 4 }, (_, k) => top - k), ds = sh(rnd, [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].filter((x) => x !== d)).slice(0, ps.length);
  const at = ps.indexOf(i); if (at < 0) return undefined; ds[at] = d;
  if (top > 0 && !ds[0]) return undefined;
  return ds.reduce((t, x, k) => t + x * 10 ** (ps[k] + 3), 0);
});
const rpTimes: Gen = (rnd, level) => {
  const g = int(rnd, 2, 3), lo = int(rnd, -3, 1 - g), hi = lo + g, d = int(rnd, 1, 9), A = mkDec(rnd, d, hi, Math.max(0, hi)), B = mkDec(rnd, d, lo, Math.max(0, lo));
  if (rnd() < 0.5) return tq(level, form(rnd, `The ${d} in ${D3(A)} is how many times the value of the ${d} in ${D3(B)}?`, `The value of the ${d} in ${D3(A)} is how many times the value of the ${d} in ${D3(B)}?`), `${cm(10 ** g)} times`, [
    [`${g} times`, `${g} is the number of places between them; each place is 10 times.`], [`${cm(10 ** (g + 1))} times`, "That is one place too many."], [`${cm(10 ** (g - 1))} times`, "That is one place too few."],
  ], `The ${d}s are worth ${D3(d * 10 ** (hi + 3))} and ${D3(d * 10 ** (lo + 3))}, ${g} places apart: ${cm(10 ** g)} times.`);
  return tq(level, `The value of the ${d} in ${D3(B)} is what fraction of the value of the ${d} in ${D3(A)}?`, `1/${cm(10 ** g)}`, [
    [`1/${cm(10 ** (g + 1))}`, "That is one place too many."], [`1/${cm(10 ** (g - 1))}`, "That is one place too few."], [cm(10 ** g), `That is how many times the other ${d} is worth; this ${d} is the smaller.`],
  ], `The ${d}s are worth ${D3(d * 10 ** (lo + 3))} and ${D3(d * 10 ** (hi + 3))}, ${g} places apart: 1/${cm(10 ** g)}.`);
};
const rpCount: Gen = (rnd, level) => {
  const two = rnd() < 0.5, v = two ? re(() => { const v = int(rnd, 11, 99) * 10; return v % 100 ? v : undefined; }) : int(rnd, 1, 9) * 100, u = two || rnd() < 0.5 ? 1 : 10, name = u === 1 ? "thousandths" : "hundredths";
  return nq(level, form(rnd, `How many ${name} are in ${D3(v)}?`, `${D3(v)} is how many ${name}?`), v / u, [
    [v / u / 10, `That counts ${u === 1 ? "hundredths" : "tenths"}.`], [(v / u) * 10, "That is ten times too many."], [(v / u) * 100, "That is a hundred times too many."], [v / u / 100, "That is a hundred times too few."],
  ], `1 tenth = 10 hundredths = 100 thousandths, so ${D3(v)} = ${v / u} ${name}.`, v / u / 10);
};
const rpOf: Gen = (rnd, level) => {
  const d = int(rnd, 1, 9), t = rnd() < 0.5;
  if (t) {
    const v = d * pick(rnd, [1, 10, 100]);
    return vq(level, form(rnd, `${D3(v)} is 1/10 of what number?`, `1/10 of a number is ${D3(v)}. What is the number?`), D3(10 * v), [
      [D4(v), "That is 1/10 of it again; the number is 10 times as much."], [D3(100 * v), "That is 100 times as much."], [D3(v + 100), "That adds one tenth; the number is 10 times as much."], [D3(v), "That is the number itself, not the number 10 times as much."],
    ], `${D3(v)} is 1/10 of 10 times itself: ${D3(10 * v)}.`);
  }
  const v = d * pick(rnd, [100, 1000, 10000]);
  return vq(level, form(rnd, `${D3(v)} is 10 times what number?`, `10 times a number is ${D3(v)}. What is the number?`), D3(v / 10), [
    [D3(10 * v), "That is 10 times as much again; the number is 1/10 of it."], [D3(v / 100), "That is 1/100 of it."], [D3(v - 100), "That takes away one tenth."], [D3(v), "That is the number itself, not the number that is 10 times smaller."],
  ], `The number is 1/10 of ${D3(v)}: ${D3(v / 10)}.`);
};
const rpTrue: Gen = (rnd, level) => {
  const ds = sh(rnd, [1, 2, 3, 4, 5, 6, 7, 8, 9]), m = (k: number) => int(rnd, k, 2);
  const st = (i: number, kind: number): [string, boolean] => {
    const d = ds[i], e = m(0), x = d * 10 ** e;
    if (kind === 0) return [`${D3(x * 10)} is 10 times ${D3(x)}`, true];
    if (kind === 1) return [`${D3(x)} is 1/10 of ${D3(x * 10)}`, true];
    if (kind === 2) return [`${D3(x * 100)} is 10 times ${D3(x)}`, false];
    if (kind === 3) return [`${D3(x * 10)} is 1/10 of ${D3(x)}`, false];
    return [`${D3(x)} is 10 times ${D3(x * 10)}`, false];
  };
  const r = st(0, int(rnd, 0, 1)), w = sh(rnd, [2, 3, 4]).map((k, i) => st(i + 1, k));
  return tq(level, form(rnd, "Which statement is true?", "Which sentence is true?"), r[0], w.map(([s]): TCand => [s, "That is not true: compare the places of the digits."]),
    `Each place is 10 times the place to its right; ${r[0]}.`);
};

// ======================= 1.3.3 what decimal is shown =======================
const thLine = (a: number, b: number, more: Partial<{ dot: number; ask: number; pts: [number, string][]; labs: number[] }>): CountPic => ({ kind: "dline", th: true, a, b, by: 1, ...more });
const diGrid: Gen = (rnd, level) => {
  const k = re(() => { const k = int(rnd, 11, 99); return k % 10 ? k : undefined; });
  return nq(level, form(rnd, "The square is one whole. How many thousandths does the shaded part show?", "The whole square is 1. The shaded part is how many thousandths?"), 10 * k, [
    [k, `That counts the hundredths: ${k} small squares.`], [100 * k, "That is ten times too many."], [10 * (100 - k), "That counts the part not shaded."],
  ], `${k} small squares are ${k} hundredths, and each hundredth is 10 thousandths: ${10 * k} thousandths.`, 10, { pic: { kind: "dgrid", n: 100, ks: [k] } });
};
const diLine: Gen = (rnd, level) => {
  const a = int(rnd, 0, 9) * 1000 + int(rnd, 0, 99) * 10, j = int(rnd, 1, 9), x = a + j;
  return d3qP(level, form(rnd, "What decimal does the red dot show?", "The red dot is on which decimal?"), x, [
    [a + 10 * j, `That reads each small step as one hundredth; from ${D3(a)} to ${D3(a + 10)} there are 10 thousandths.`], [x + 1, "That is one step too far."], [x - 1, "That is one step too few."], [a + 10 - j, "That counts the steps from the right end."],
  ], `The dot is ${j} thousandths after ${D3(a)}: ${D3(x)}.`, thLine(a, a + 10, { dot: x }));
};
const d3qP = (level: Level, question: string, ans: number, cands: Cand[], why: string, pic: CountPic) => vq(level, question, D3(ans), cands.filter(([v]) => v > 0).map(([v, t]): TCand => [D3(v), t]), why, { pic });
const PLACES = ["tens", "ones", "tenths", "hundredths", "thousandths"];
const diChart: Gen = (rnd, level) => {
  const ds = re(() => { const ds = [int(rnd, 1, 9), ...Array.from({ length: 3 }, () => (rnd() < 0.35 ? 0 : int(rnd, 1, 9))), int(rnd, 1, 9)]; const z = ds.filter((x) => !x).length; return z >= 1 && z <= 2 && ds[2] !== ds[3] ? ds : undefined; });
  const v = dec(...ds), sw = dec(ds[0], ds[1], ds[3], ds[2], ds[4]);
  return vq(level, form(rnd, "What number does the place-value chart show?", "Which number is in the place-value chart?"), D3(v), [
    ...[dropZero(v, rnd)].filter((s): s is string => !!s).map((s): TCand => [s, "That leaves out a 0 that holds a place."]),
    [D3(sw), "That swaps the tenths and the hundredths."], [D3(v * 10), "That puts the point one place too far right."], [D4(v), "That puts the point one place too far left."],
  ], `Tens, ones, then after the point tenths, hundredths and thousandths: ${D3(v)}.`, { pic: { kind: "table", comma: true, head: ["Place", "Digit"], rows: PLACES.map((p, i): [string, number] => [p, ds[i]]) } });
};
const diLine2: Gen = (rnd, level) => {
  const a = int(rnd, 0, 9) * 1000 + int(rnd, 0, 98) * 10, j = re(() => { const j = int(rnd, 2, 18); return j % 10 >= 2 && j % 10 <= 8 ? j : undefined; }), x = a + j; // the question mark 2 steps or more from a label
  return d3qP(level, "What number goes in place of the question mark?", x, [
    [j < 10 ? a + 10 * j : a + 10 + 10 * (j - 10), "That reads each small step as one hundredth."], [x + 1, "That is one step too far."], [x - 1, "That is one step too few."], [j < 10 ? a + 20 - j : a + 30 - j, "That counts the steps from the wrong label."],
  ], `The question mark is ${j < 10 ? j : j - 10} thousandths after ${D3(j < 10 ? a : a + 10)}: ${D3(x)}.`, thLine(a, a + 20, { ask: x, labs: [a, a + 10, a + 20] }));
};
const diCross: Gen = (rnd, level) => {
  const W = int(rnd, 1, 9) * 1000 + (rnd() < 0.5 ? 0 : int(rnd, 1, 9) * 100), s = rnd() < 0.5 ? 1 : -1, j = int(rnd, 1, 7), x = W + s * j; // the question mark 3 steps or more from the end labels
  return d3qP(level, form(rnd, "The tall tick in the middle is a tenth. What number goes in place of the question mark?", "What number is at the question mark? The tall tick in the middle shows a tenth."), x, [
    [W + s * 10 * j, "That reads each small step as one hundredth."], [W - s * j, `That counts from ${D3(W)} the wrong way.`], [x + s, "That is one step too far."], [x - s, "That is one step too few."],
  ], `The middle tick is ${D3(W)}; the question mark is ${j} thousandths ${s > 0 ? "after" : "before"} it: ${D3(x)}.`, thLine(W - 10, W + 10, { ask: x }));
};
const diApart: Gen = (rnd, level) => {
  const a = int(rnd, 0, 9) * 1000 + int(rnd, 0, 99) * 10;
  if (rnd() < 0.5) {
    const [i, j] = re(() => { const i = int(rnd, 1, 9), j = int(rnd, 1, 9); return Math.abs(i - j) >= 2 ? [i, j] : undefined; }), g = Math.abs(i - j);
    return d3qP(level, "How far apart are points A and B?", g, [[10 * g, "That reads each small step as one hundredth."], [g + 1, "That is one step too many."], [g - 1, "That is one step too few."], [a + j, "That is the number at point B."]],
      `A is at ${D3(a + i)} and B at ${D3(a + j)}: ${g} steps of one thousandth, ${D3(g)}.`, thLine(a, a + 10, { pts: [[a + i, "A"], [a + j, "B"]] }));
  }
  const [i, j] = re(() => { const i = int(rnd, 1, 8), j = int(rnd, i + 2, 9); return (i + j) % 2 === 0 ? [i, j] : undefined; }), m = a + (i + j) / 2;
  return d3qP(level, "What number is halfway between points A and B?", m, [[m + 1, "That is one step past the middle."], [m - 1, "That is one step before the middle."], [a + 5, `That is halfway between ${D3(a)} and ${D3(a + 10)}.`], [a + 5 * (i + j), "That reads each small step as one hundredth."]],
    `A is at ${D3(a + i)} and B at ${D3(a + j)}; the middle is ${(j - i) / 2} steps from each: ${D3(m)}.`, thLine(a, a + 10, { pts: [[a + i, "A"], [a + j, "B"]] }));
};

// ======================= 1.3.4 models of decimals and fractions =======================
const grid = (k: number, n: 10 | 100 = 100): CountPic => ({ kind: "dgrid", n, ks: [k] });
const simp = (t: number, n: number) => { const g = gcd(t, n); return `${t / g}/${n / g}`; };
const mdThou: Gen = (rnd, level) => {
  const k = re(() => { const k = int(rnd, 11, 99); return k % 10 ? k : undefined; });
  return vq(level, form(rnd, "The square is one whole. Which fraction with 1,000 as the bottom number does the model show?", "The whole square is 1. Which fraction in thousandths names the shaded part?"), `${10 * k}/1,000`, [
    [`${k}/1,000`, `${k} is the number of hundredths; each hundredth is 10 thousandths.`], [`${10 * (100 - k)}/1,000`, "That is the part not shaded."], [`${k}/10`, `That reads the ${k} small squares as tenths.`], [`${100 * k}/1,000`, "That is ten times too many."],
  ], `${k} small squares are ${k} hundredths = ${10 * k} thousandths: ${10 * k}/1,000.`, { pic: grid(k) });
};
const mdWhich: Gen = (rnd, level) => {
  const [a, b] = pick(rnd, [...F2, [1, 2], [1, 5], [2, 5], [3, 5], [4, 5]] as const), n: 10 | 100 = 10 % b === 0 ? 10 : 100, t = (a * n) / b, part = n === 10 ? "strips" : "small squares";
  const lab = (x: number) => `${x} of ${n} ${part} shaded`;
  const cs: [number, string][] = [[a, `That shades the top number, ${a}; first rename ${a}/${b} with ${n} as the bottom number.`], [b, `That shades the bottom number, ${b}.`], [n - t, `That shows the part not in ${a}/${b}.`], [t + 1, "That is one part too many."], [t - 1, "That is one part too few."], [t + 2, "That is two parts too many."]];
  const ok = cs.filter(([x], i) => x > 0 && x < n && x !== t && cs.findIndex(([y]) => y === x) === i).slice(0, 3);
  const opts: Opt[] = [{ label: lab(t), pic: grid(t, n), ok: true, why: `${a}/${b} = ${t}/${n}: ${t} ${part}.` }, ...ok.map(([x, w]): Opt => ({ label: lab(x), pic: grid(x, n), ok: false, why: `${w} ${a}/${b} = ${t}/${n}.` }))];
  return pickOne(rnd, level, form(rnd, `Which model shows ${a}/${b}?`, `Which square shows ${a}/${b} of one whole?`), opts);
};
const F4 = [4, 20, 25, 50].flatMap((b) => Array.from({ length: b - 1 }, (_, k) => k + 1).filter((a) => gcd(a, b) === 1 && ((a * 100) / b) % 10).map((a) => [a, b] as const));
const mdSimp: Gen = (rnd, level) => {
  const [a, b] = pick(rnd, F4), k = (a * 100) / b;
  return vq(level, form(rnd, "Which fraction in simplest form names the shaded part?", "The square is one whole. What is the shaded part as a fraction in simplest form?"), `${a}/${b}`, [
    [simp(100 - k, 100), "That is the part not shaded."], [`${Math.floor(k / 10)}/10`, "That counts only the full columns of tenths."], [`${k}/1,000`, `That reads the ${k} hundredths as thousandths.`], [`${k}/10`, `That reads the ${k} small squares as tenths.`],
  ], `${k} small squares: ${k}/100. Divide the top and the bottom by ${gcd(k, 100)}: ${a}/${b}.`, { pic: grid(k) });
};
const mdPair: Gen = (rnd, level) => {
  const k = re(() => { const k = int(rnd, 11, 99); return k % 10 ? k : undefined; });
  return tq(level, form(rnd, "Which decimal and fraction both name the shaded part?", "The square is one whole. Which pair names the shaded part?"), `${D3(10 * k)} and ${10 * k}/1,000`, [
    [`${D3(10 * k)} and ${k}/1,000`, `${k}/1,000 is ${D3(k)}, not ${D3(10 * k)}.`], [`${D3(k)} and ${k}/1,000`, "Both are thousandths: the model shows hundredths."], [`${D3(100 * k)} and ${k}/10`, "Both read the small squares as tenths."],
  ], `${k} hundredths: ${D3(10 * k)}, which is also ${10 * k} thousandths, ${10 * k}/1,000.`, { pic: grid(k) });
};
const mdWho: Gen = (rnd, level) => {
  const k = pick(rnd, [20, 40, 60, 80, 50, 25, 75]), f = simp(k, 100), t = re(() => { const t = [rnd() < 0.6, rnd() < 0.6, rnd() < 0.6]; return t.some(Boolean) ? t : undefined; });
  const [x, y, z] = ["Sam", "Ana", "Lea"], [fa, fb] = f.split("/").map(Number);
  const cl = [t[0] ? D3(10 * k) : D3(k), t[1] ? f : `${fa}/${fb * 10}`, t[2] ? Dp(10 * k, 3) : Dp(k, 3)];
  const who3 = (s: boolean[]) => { const ns = [x, y, z].filter((_, i) => s[i]); return ns.length === 3 ? `${x}, ${y} and ${z}` : ns.length === 2 ? `${ns[0]} and ${ns[1]} only` : ns.length === 1 ? `Only ${ns[0]}` : "No one"; };
  const all = [0, 1, 2, 3, 4, 5, 6, 7].map((m) => [m & 4, m & 2, m & 1].map(Boolean)).filter((s) => s.some((b, i) => b !== t[i]));
  const near = sh(rnd, all).sort((p, q) => p.filter((b, i) => b !== t[i]).length - q.filter((b, i) => b !== t[i]).length);
  const why = `${x}'s ${cl[0]} is ${t[0] ? "right" : "wrong"}, ${y}'s ${cl[1]} is ${t[1] ? "right" : "wrong"} and ${z}'s ${cl[2]} is ${t[2] ? "right" : "wrong"}: the model shows ${k} hundredths, ${D3(10 * k)} = ${f}.`;
  return tq(level, `The square is one whole. ${x} says the model shows ${cl[0]}. ${y} says ${cl[1]}. ${z} says ${cl[2]}. Who is right?`, who3(t),
    near.slice(0, 3).map((s): TCand => { const i = s.findIndex((b, j) => b !== t[j]); return [who3(s), s[i] ? `That counts ${[x, y, z][i]}, who is wrong.` : `That leaves out ${[x, y, z][i]}, who is right.`]; }), why, { pic: grid(k) });
};
const BOUNDS: [string, string, number, number][] = [["1/5", "1/4", 20, 25], ["1/4", "3/10", 25, 30], ["3/10", "7/20", 30, 35], ["2/5", "9/20", 40, 45], ["1/2", "11/20", 50, 55], ["3/5", "13/20", 60, 65], ["7/10", "3/4", 70, 75], ["3/4", "4/5", 75, 80], ["4/5", "17/20", 80, 85], ["9/10", "19/20", 90, 95]];
const mdBetween: Gen = (rnd, level) => {
  const [f1, f2, lo, hi] = pick(rnd, BOUNDS), k = int(rnd, lo + 1, hi - 1), lab = (x: number) => `${x} of 100 small squares shaded`;
  const opts: Opt[] = [{ label: lab(k), pic: grid(k), ok: true, why: `${f1} = ${lo}/100 and ${f2} = ${hi}/100, and ${k} is between ${lo} and ${hi}.` },
    { label: lab(lo), pic: grid(lo), ok: false, why: `That is equal to ${f1} = ${lo}/100, not between.` }, { label: lab(hi), pic: grid(hi), ok: false, why: `That is equal to ${f2} = ${hi}/100, not between.` },
  ];
  const o = pick(rnd, [lo - 2, hi + 3]); opts.push({ label: lab(o), pic: grid(o), ok: false, why: `That is ${o}/100, outside ${lo}/100 to ${hi}/100.` });
  return pickOne(rnd, level, `Which model shows a number between ${f1} and ${f2}?`, opts);
};

// ======================= 1.3.5 decimals in words =======================
const dwToWords: Gen = (rnd, level) => {
  const w = re(() => { const w = int(rnd, 101, 999); return Math.floor(w / 10) % 10 !== w % 10 ? w : undefined; }), r = pick(rnd, [int(rnd, 1, 9) * 100, int(rnd, 1, 9) * 10, int(rnd, 1, 9), int(rnd, 11, 99) * 10, int(rnd, 11, 99)]), v = w * 1000 + r;
  const sw = Math.floor(w / 100) * 100 + (w % 10) * 10 + Math.floor(w / 10) % 10;
  return tq(level, form(rnd, `Which words name ${D3(v)}?`, `How do you write ${D3(v)} in words?`), dWords(v), [
    ...(r * 10 < 1000 ? [[dWords(w * 1000 + r * 10), `That names ${D3(w * 1000 + r * 10)}: the last digit is one place too far left.`] as TCand] : []),
    ...(r % 10 === 0 ? [[dWords(w * 1000 + r / 10), `That names ${D3(w * 1000 + r / 10)}: the last digit is one place too far right.`] as TCand] : []),
    [dWords(sw * 1000 + r), `That names ${D3(sw * 1000 + r)}: the tens and ones are swapped.`], [dWords(w * 1000 + (r * 100 < 1000 ? r * 100 : r / 10 * 10 + 1)), "That names another decimal: check the last place."],
  ], `Read the whole number, say "and" for the point, then read the decimal part and name its last place: ${dWords(v)}.`);
};
const dwToStd: Gen = (rnd, level) => {
  // whole parts in the hundreds: Grade 4 (Topic 17) writes two-digit ones
  const w = int(rnd, 101, 999), r = re(() => { const r = pick(rnd, [int(rnd, 1, 9), int(rnd, 11, 99), int(rnd, 1, 9) * 10]); return r % 10 || r % 100 ? r : undefined; }), v = w * 1000 + r;
  return vq(level, form(rnd, `Write ${dWords(v)} in standard form.`, `What is ${dWords(v)} written as a decimal?`), D3(v), [
    ...(r * 10 < 1000 ? [[D3(w * 1000 + r * 10), "That puts the last digit one place too far left."] as TCand] : []), [D4(w * 10000 + (r % 10 ? r : r / 10)), "That has four places after the point."], [D3(r), `That leaves out the ${w} wholes.`], ...(r * 100 < 1000 ? [[D3(w * 1000 + r * 100), "That puts the last digit two places too far left."] as TCand] : []),
  ], `The last place named tells how many places come after the point: ${D3(v)}.`);
};
const dwBlank: Gen = (rnd, level) => {
  const w = int(rnd, 2, 99), r = re(() => { const r = int(rnd, 12, 98); return r % 10 && r % 11 ? r : undefined; }), v = w * 1000 + r, rev = Number(String(r).split("").reverse().join(""));
  return tq(level, form(rnd, `In words, ${D3(v)} is ${words(w)} and ___ thousandths. What goes in the blank?`, `${D3(v)} is "${words(w)} and ___ thousandths." Which words go in the blank?`), words(r), [
    [words(r * 10), `That is ${D3(w * 1000 + r * 10)}: the 0 in the tenths place was moved to the end.`], [words(rev), "That swaps the two digits."],
    [words(Math.floor(r / 10) * 100 + (r % 10)), `That is ${D3(w * 1000 + Math.floor(r / 10) * 100 + (r % 10))}.`],
  ], `${D3(v)} has ${r} thousandths: ${dWords(v)}.`);
};
const dwTime: Gen = (rnd, level) => {
  const w = int(rnd, 10, 59), r = pick(rnd, [int(rnd, 1, 9) * 10, int(rnd, 11, 99) * 10, int(rnd, 11, 99), int(rnd, 1, 9)]), v = w * 1000 + r;
  const q = form(rnd, `A swimmer's time was ${dWords(v)} seconds. Which number is that?`, `A runner finished in ${dWords(v)} seconds. Which time is that, in seconds?`);
  return vq(level, q, D3(v), [
    ...(r * 10 < 1000 ? [[D3(w * 1000 + r * 10), "That puts the last digit one place too far left."] as TCand] : []), [D4(w * 10000 + (r % 100 === 0 ? r / 100 : r % 10 === 0 ? r / 10 : r)), "That has four places after the point."], ...(w % 11 ? [[D3(Number(String(w).split("").reverse().join("")) * 1000 + r), "That swaps the digits of the whole seconds."] as TCand] : []),
    [D3(r), "That leaves out the whole seconds."], ...(r % 10 === 0 ? [[D3(w * 1000 + r / 10), "That puts the last digit one place too far right."] as TCand] : []),
  ], `The last place named tells how many places come after the point: ${D3(v)}.`);
};
const dwAnd: Gen = (rnd, level) => {
  const H = int(rnd, 1, 9) * 100, r = re(() => { const r = int(rnd, 11, 99); return r % 10 ? r : undefined; }), and = rnd() < 0.5, W = and ? `${w3(H)} and ${words(r)} thousandths` : `${w3(H + r)} thousandths`;
  const ans = and ? H * 1000 + r : H + r;
  return vq(level, form(rnd, `Which number is "${W}"?`, `Which decimal does "${W}" name?`), D3(ans), [
    [D3(and ? H + r : H * 1000 + r), and ? `That reads it without "and": "and" is the point.` : `That puts a point after ${w3(H)}; without "and", every word is after the point.`],
    [D3(H * 1000 + r * 10), "That makes it hundredths."], [D3(H * 10 + r * 10), "That makes it hundredths, without a whole."],
  ], `"And" marks the point. ${and ? `${w3(H)[0].toUpperCase()}${w3(H).slice(1)} is before the point and ${words(r)} thousandths after it` : "There is no \"and\", so all of it is after the point"}: ${D3(ans)}.`);
};
const dwMisread: Gen = (rnd, level) => {
  const w = int(rnd, 2, 9), d = int(rnd, 1, 9), t = rnd() < 0.5, v = t ? w * 1000 + 10 * d : w * 1000 + d, nm = t ? w * 1000 + 100 * d : w * 1000 + 10 * d, n = who(rnd);
  return d3qP0(level, `${n} reads ${D3(v)} as "${dWords(nm)}". How much greater is the number ${n} named than ${D3(v)}?`, nm - v, [
    [nm, `That is the number ${n} named; subtract ${D3(v)} from it.`], [nm - w * 1000, `That is only the part after the point that ${n} named.`], [v - w * 1000, `That is the part after the point of ${D3(v)}.`], [nm - v + 2 * (v - w * 1000), "That adds the two parts after the point."],
  ], `${n} named ${D3(nm)}; ${D3(nm)} − ${D3(v)} = ${D3(nm - v)}.`);
};
const d3qP0 = (level: Level, question: string, ans: number, cands: Cand[], why: string) => vq(level, question, D3(ans), cands.filter(([v]) => v > 0).map(([v, t]): TCand => [D3(v), t]), why);

// ======================= 1.4.1 expanded form of decimals =======================
/** a decimal with hundreds to thousandths, one or two 0s among tens to hundredths */
const mkD = (rnd: Rnd, top = 2) => re(() => {
  const ds = [int(rnd, 1, 9), ...Array.from({ length: top + 1 }, () => (rnd() < 0.3 ? 0 : int(rnd, 1, 9))), int(rnd, 1, 9)];
  const z = ds.filter((x) => !x).length; return z >= 1 && z <= 2 ? dec(...ds) : undefined;
});
const termsOf = (v: number) => digs(v).map((d, i) => [d, i - 3] as const).filter(([d]) => d).reverse();
const tv = (d: number, e: number) => d * 10 ** (e + 3);
const expD = (v: number) => termsOf(v).map(([d, e]) => D3(tv(d, e))).join(" + ");
const unitF = (e: number) => (e >= 0 ? cm(10 ** e) : `(1/${cm(10 ** -e)})`);
const expF = (v: number) => termsOf(v).map(([d, e]) => `${d} ${X} ${unitF(e)}`).join(" + ");
/** expanded form with term j one place off (k = ±1), and its value */
const offD = (v: number, j: number, k: number, f: (d: number, e: number) => string) => { const ts = termsOf(v); return [ts.map(([d, e], m) => f(d, m === j ? e + k : e)).join(" + "), v + tv(ts[j][0], ts[j][1] + k) - tv(ts[j][0], ts[j][1])] as const; };
const fT = (d: number, e: number) => D3(tv(d, e)), xT = (d: number, e: number) => `${d} ${X} ${unitF(e)}`;
const xdWhich: Gen = (rnd, level) => {
  const v = mkD(rnd), ts = termsOf(v), [j1, j2] = sh(rnd, ts.map((_, m) => m).filter((m) => ts[m][1] > -3));
  return tq(level, form(rnd, `Which is the expanded form of ${D3(v)}?`, `Which shows ${D3(v)} in expanded form?`), expD(v), [
    [offD(v, j1, -1, fT)[0], `That writes the ${ts[j1][0]} one place too far right.`], [offD(v, j2 ?? j1, 1, fT)[0], `That writes the ${ts[j2 ?? j1][0]} one place too far left.`],
    [ts.slice(1).map(([d, e]) => fT(d, e)).join(" + "), `That leaves out ${fT(...ts[0])}.`],
  ], `Each digit that is not 0 gives its value: ${expD(v)}.`);
};
const xdToStd: Gen = (rnd, level) => {
  const v = mkD(rnd), ts = termsOf(v), j = int(rnd, 0, ts.length - 1), dz = dropZero(v, rnd);
  return vq(level, form(rnd, `Write ${expD(v)} in standard form.`, `What number is ${expD(v)}?`), D3(v), [
    ...(dz ? [[dz, "That leaves out a 0 that holds a place."] as TCand] : []), [D3(offD(v, j, ts[j][1] > -3 ? -1 : 1, fT)[1]), `That puts the ${ts[j][0]} in the wrong place.`],
    [D3(v * 10), "That puts the point one place too far right."], [D4(v), "That puts the point one place too far left."],
  ], `Put each digit in its place, with 0 in the empty places: ${D3(v)}.`);
};
const xdFrac: Gen = (rnd, level) => {
  const v = mkD(rnd, 0), ts = termsOf(v), dec3 = ts.map((t, m) => [t, m] as const).filter(([t]) => t[1] < 0), [a, b] = sh(rnd, dec3.map(([, m]) => m));
  return tq(level, form(rnd, `Which shows ${D3(v)} using fractions?`, `Which is ${D3(v)} written with fractions?`), expF(v), [
    [offD(v, a, ts[a][1] > -3 ? -1 : 1, xT)[0], `That gives the ${ts[a][0]} the wrong fraction; it is in the ${PLACES[ts[a][1] + 3 + 1]} place.`],
    [offD(v, b ?? a, ts[b ?? a][1] < -1 ? 1 : -1, xT)[0], `That gives the ${ts[b ?? a][0]} the wrong fraction; it is in the ${PLACES[ts[b ?? a][1] + 4]} place.`],
    [offD(v, 0, 1, xT)[0], `That gives the ${ts[0][0]} the value of a ten; it is in the ones place.`],
  ], `Tenths are 1/10, hundredths 1/100 and thousandths 1/1,000: ${expF(v)}.`);
};
const xdFromFrac: Gen = (rnd, level) => {
  const v = mkD(rnd, 1), ts = termsOf(v), j = int(rnd, 0, ts.length - 1), dz = dropZero(v, rnd);
  return vq(level, form(rnd, `What is ${expF(v)} in standard form?`, `Write ${expF(v)} in standard form.`), D3(v), [
    ...(dz ? [[dz, "That leaves out a 0 that holds a place."] as TCand] : []), [D3(offD(v, j, ts[j][1] > -3 ? -1 : 1, fT)[1]), `That puts the ${ts[j][0]} in the wrong place.`],
    [D3(v * 10), "That puts the point one place too far right."], [D4(v), "That puts the point one place too far left."],
  ], `Each fraction names a place: ${expD(v)} = ${D3(v)}.`);
};
const xdMixed: Gen = (rnd, level) => {
  const v = mkD(rnd), ts = termsOf(v), mix = re(() => { const m = sh(rnd, ts); return m.some((t, i) => t !== ts[i]) && m[0] !== ts[0] ? m : undefined; });
  const inOrder = mix.reduce((t, [d], i) => t + tv(d, ts[i][1]), 0), dz = dropZero(v, rnd), text = mix.map(([d, e]) => D3(tv(d, e))).join(" + ");
  return vq(level, form(rnd, `Write ${text} in standard form.`, `A number is ${text}. What is the number?`), D3(v), [
    [D3(inOrder), "That writes the digits in the order given; put each digit in its own place."], ...(dz ? [[dz, "That leaves out a 0 that holds a place."] as TCand] : []), [D3(v * 10), "That puts the point one place too far right."], [D4(v), "That puts the point one place too far left."],
  ], `Order the values from the greatest place: ${expD(v)} = ${D3(v)}.`);
};
const xdRegroup: Gen = (rnd, level) => {
  const o = int(rnd, 1, 8), b = int(rnd, 11, 19), c = int(rnd, 1, 9), t = rnd() < 0.5;
  const v = t ? o * 1000 + b * 100 + c * 10 : o * 1000 + c * 100 + b * 10;
  const parts = t ? [`${o} ${o === 1 ? "one" : "ones"}`, `${b} tenths`, `${c} ${c === 1 ? "hundredth" : "hundredths"}`] : [`${o} ${o === 1 ? "one" : "ones"}`, `${c} ${c === 1 ? "tenth" : "tenths"}`, `${b} hundredths`];
  const q = form(rnd, `What is ${list(parts)} in standard form?`, `Write ${t ? `${o} ${X} 1 + ${b} ${X} (1/10) + ${c} ${X} (1/100)` : `${o} ${X} 1 + ${c} ${X} (1/10) + ${b} ${X} (1/100)`} in standard form.`);
  return vq(level, q, D3(v), [
    [t ? `${o}.${b}${c}` : `${o}.${c}${b}`, `That writes ${b} side by side with the other digits; ${b} ${t ? "tenths" : "hundredths"} must be regrouped.`],
    [D3(t ? o * 1000 + (b % 10) * 100 + c * 10 : o * 1000 + c * 100 + (b % 10) * 10), `That leaves out the 10 ${t ? "tenths" : "hundredths"} that make 1 ${t ? "one" : "tenth"}.`],
    [D3(t ? (o + b) * 1000 + c * 10 : (o + b) * 1000 + c * 100), `That reads ${b} ${t ? "tenths" : "hundredths"} as ones.`],
  ], t ? `${b} tenths = 1 and ${b - 10} tenths, so ${o} + ${D3(b * 100)} + ${D3(c * 10)} = ${D3(v)}.` : `${b} hundredths = 1 tenth and ${b - 10} hundredths, so ${o} + ${D3(c * 100)} + ${D3(b * 10)} = ${D3(v)}.`);
};

// ======================= 1.4.2 equivalent decimals =======================
const eqBlank: Gen = (rnd, level) => {
  const w = int(rnd, 1, 9), one = rnd() < 0.5, v = one ? w * 1000 + int(rnd, 1, 9) * 100 : w * 1000 + re(() => { const x = int(rnd, 11, 99); return x % 10 ? x : undefined; }) * 10;
  const u = one && rnd() < 0.5 ? 10 : 1, name = u === 10 ? "hundredths" : "thousandths", n = v / u, ds = String(n);
  return nq(level, form(rnd, `${D3(v)} = ___ ${name}. What number goes in the blank?`, `How many ${name} make ${D3(v)}?`), n, [
    [n / 10, `That counts ${u === 10 ? "tenths" : "hundredths"}.`], [n * 10, "That is ten times too many."], [Number(`${w}0${ds.slice(String(w).length).replace(/0+$/, "")}`), "That puts a 0 inside the number."], [n / 100, "That is a hundred times too few."],
  ], `1 = ${u === 10 ? "100 hundredths" : "1,000 thousandths"}, so ${D3(v)} = ${cm(n)} ${name}.`, n / 10);
};
const eqNot: Gen = (rnd, level) => {
  const w = int(rnd, 2, 9), f = int(rnd, 1, 9), v = w * 1000 + f * 100;
  const eqs = sh(rnd, [`${v / 100} tenths`, `${cm(v / 10)} hundredths`, `${w} and ${f * 10} hundredths`, Dp(v, 2), Dp(v, 3), `${cm(v)} thousandths`]).slice(0, 3);
  const no = pick(rnd, [`${w}.0${f}`, `${w * 10 + f} hundredths`, `${w}.00${f}`, `${w} and ${f} hundredths`]);
  return tq(level, form(rnd, `Which is NOT equal to ${D3(v)}?`, `Which does NOT name ${D3(v)}?`), no, eqs.map((e): TCand => [e, `${e} is equal to ${D3(v)}.`]), `${D3(v)} = ${v / 100} tenths = ${cm(v / 10)} hundredths, so ${no} does not name it.`);
};
const eqWhich: Gen = (rnd, level) => {
  const u = pick(rnd, [100, 10, 1]), name = u === 100 ? "tenths" : u === 10 ? "hundredths" : "thousandths";
  const N = u === 100 ? re(() => { const x = int(rnd, 11, 99); return x % 10 ? x : undefined; }) : re(() => { const x = int(rnd, 101, 999); return x % 10 ? x : undefined; }), v = N * u, p = u === 100 ? 1 : u === 10 ? 2 : 3;
  return vq(level, form(rnd, `Which decimal is equal to ${N} ${name}?`, `${N} ${name} is the same as which decimal?`), p < 3 ? Dp(v, p + 1) : D3(v), [
    [D3(v * 10), "That is ten times too much."], [D4(v), "That is ten times too little."], [D3(v * 100), "That is a hundred times too much."], [D3(v / 100 > 0 && v % 100 === 0 ? v / 100 : v + 1), "That is not the same amount."],
  ], `${N} ${name}: the last digit is in the ${name} place: ${D3(v)}.${p < 3 ? ` A zero at the end does not change it: ${D3(v)} = ${Dp(v, p + 1)}.` : ""}`);
};
const eqFrac: Gen = (rnd, level) => {
  const one = rnd() < 0.5, v = one ? int(rnd, 1, 9) * 100 : re(() => { const x = int(rnd, 11, 99); return x % 10 ? x * 10 : undefined; }), shown = Dp(v, one ? 2 : 3);
  const right = pick(rnd, [`${v}/1,000`, `${v / 10}/100`]);
  return vq(level, form(rnd, `Which fraction is equal to ${shown}?`, `${shown} is equal to which fraction?`), right, [
    [`${v / 10}/1,000`, `That is ${D3(v / 10)}: the zero at the end of ${shown} was read as a place.`], [`${v}/100`, `That is ${D3(v * 10)}.`], [`${v / 10}/10`, `That is ${D3(v * 10)}.`], [`${v}/10,000`, `That is ${D4(v)}.`], [`${v}/10`, `That is ${D3(v * 100)}.`], [`${v / 10}/10,000`, `That is ${D4(v / 10)}.`],
  ], `${shown} = ${D3(v)} = ${v / 10}/100 = ${v}/1,000.`);
};
const eqNames: Gen = (rnd, level) => {
  const w = int(rnd, 2, 9), r = re(() => { const r = int(rnd, 1, 99) * 10; return r % 100 ? r : undefined; }), v = w * 1000 + r, h = r / 10;
  const n = [D3(v), `${cm(v / 10)} hundredths`, `${w} ${h}/100`];
  const bad: [number, string, string][] = [[0, h < 10 ? `${w}.${h}` : `${w}.0${h}`, "the zero is moved"], [1, `${cm(v / 10)} tenths`, `${cm(v / 10)} tenths is ${D3(v * 10)}`], [2, `${w} ${h}/10`, `${w} ${h}/10 is not ${D3(v)}`]];
  const right = n.join(", ");
  return tq(level, form(rnd, "Which list shows three names for the same number?", "In which list do all three name the same number?"), right,
    bad.map(([i, s, why]): TCand => [n.map((x, k) => (k === i ? s : x)).join(", "), `In that list ${why}.`]), `${D3(v)} = ${cm(v / 10)} hundredths = ${w} ${h}/100.`);
};
const eqCalc: Gen = (rnd, level) => {
  const two = rnd() < 0.5, v = two ? int(rnd, 1, 29) * 1000 + re(() => { const x = int(rnd, 11, 99); return x % 10 ? x : undefined; }) * 10 : int(rnd, 1, 29) * 1000 + int(rnd, 1, 9) * 100, w = Math.floor(v / 1000), r = v % 1000;
  const q = form(rnd, `${who(rnd)}'s calculator shows ${D3(v)}. The answer must be written in thousandths. What should be written?`, `A gymnastics board shows scores with three decimal places. A judge gives ${D3(v)}. What does the board show?`, `A race clock shows times with three decimal places. A time of ${D3(v)} seconds is shown as what?`);
  return vq(level, q, Dp(v, 3), [
    [`${w}.0${String(r / 10).padStart(2, "0").replace(/0$/, "")}`, "That puts a 0 inside the number, which changes it."], [`${w}.00${String(r).replace(/0+$/, "")}`.slice(0, String(w).length + 4), "That moves the digits to the end; zeros go after them."],
    [Dp(v * 10, 3), "That moves the point."], [D4(v), "That moves the point the other way."],
  ], `Zeros at the end do not change a decimal: ${D3(v)} = ${Dp(v, 3)}.`);
};

// ======================= 1.4.3 places in decimals =======================
const DP = ["hundreds", "tens", "ones", "tenths", "hundredths", "thousandths"];
const MIRROR: Record<string, string> = { hundreds: "hundredths", hundredths: "hundreds", tens: "tenths", tenths: "tens" };
const mk6 = (rnd: Rnd) => re(() => { const ds = sh(rnd, [0, 1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 6); return ds[0] && ds[5] ? ds : undefined; });
const pdDigit: Gen = (rnd, level) => {
  const ds = mk6(rnd), v = dec(...ds), i = pick(rnd, [0, 1, 3, 4, 3, 4, 5]), m = MIRROR[DP[i]];
  return tq(level, form(rnd, `In ${D3(v)}, which digit is in the ${DP[i]} place?`, `Which digit of ${D3(v)} is in the ${DP[i]} place?`), String(ds[i]), [
    ...(m ? [[String(ds[DP.indexOf(m)]), `That is the digit in the ${m} place: "th" names are after the point.`] as TCand] : []),
    ...[i - 1, i + 1, i - 2, i + 2, i - 3, i + 3].filter((k) => k >= 0 && k < 6).map((k): TCand => [String(ds[k]), `That is the digit in the ${DP[k]} place.`]),
  ], `The places are hundreds, tens, ones, then after the point tenths, hundredths, thousandths: the ${DP[i]} digit is ${ds[i]}.`);
};
const pdValue: Gen = (rnd, level) => {
  const i = pick(rnd, [0, 3, 4, 5]), dd = re(() => { const t = mk6(rnd); return t[i] ? t : undefined; }), v = dec(...dd), d = dd[i];
  const x = d * 10 ** (5 - i);
  return vq(level, form(rnd, `What is the value of the ${d} in ${D3(v)}?`, `In ${D3(v)}, what is the ${d} worth?`), D3(x), [
    [D3(x * 10), "That is one place too far left."], [x % 10 ? D4(x) : D3(x / 10), "That is one place too far right."], ...(MIRROR[DP[i]] ? [[D3(d * 10 ** (5 - DP.indexOf(MIRROR[DP[i]]))), `That is the value in the ${MIRROR[DP[i]]} place.`] as TCand] : []), [String(d), "That is only the digit, not its value."],
  ], `The ${d} is in the ${DP[i]} place: ${D3(x)}.`);
};
const pdPlace: Gen = (rnd, level) => {
  const ds = mk6(rnd), v = dec(...ds), i = pick(rnd, [0, 1, 3, 4, 5]), d = ds[i];
  if (!d) return pdPlace(rnd, level);
  const m = MIRROR[DP[i]];
  return tq(level, form(rnd, `In ${D3(v)}, in which place is the ${d}?`, `Which place is the ${d} in, in ${D3(v)}?`), DP[i], [
    ...(m ? [[m, `That is the mirror place on the other side of the ones: "th" names are after the point.`] as TCand] : []),
    ...[i - 1, i + 1, i - 2, i + 2, i - 3, i + 3].filter((k) => k >= 0 && k < 6).map((k): TCand => [DP[k], `That place is ${Math.abs(k - i)} ${Math.abs(k - i) === 1 ? "place" : "places"} to the ${k < i ? "left" : "right"} of the ${d}.`]),
  ], `Counting from the point, the ${d} is in the ${DP[i]} place.`);
};
const pdWhich: Gen = (rnd, level) => {
  const d = int(rnd, 1, 9), i = pick(rnd, [3, 4, 5]), x = d * 10 ** (5 - i);
  const mkAt = (k: number) => re(() => { const ds = sh(rnd, [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].filter((y) => y !== d)).slice(0, 5); ds.splice(k, 0, d); return ds[0] ? dec(...ds) : undefined; });
  const others = sh(rnd, [0, 1, 2, 3, 4, 5].filter((k) => k !== i)).sort((a, b) => Math.abs(a - i) - Math.abs(b - i) + (DP[a] === MIRROR[DP[i]] ? -5 : 0)).slice(0, 3);
  return tq(level, form(rnd, `Which number has a ${d} with a value of ${D3(x)}?`, `In which number is the ${d} worth ${D3(x)}?`), D3(mkAt(i)),
    others.map((k): TCand => [D3(mkAt(k)), `There the ${d} is in the ${DP[k]} place.`]), `A value of ${D3(x)} is ${d} ${DP[i]}: the ${d} must be in the ${DP[i]} place.`);
};
const pdRiddle: Gen = (rnd, level) => {
  const ds = re(() => { const ds = [int(rnd, 2, 9), ...Array.from({ length: 5 }, () => (rnd() < 0.4 ? 0 : int(rnd, 2, 9)))]; const z = ds.filter((x) => !x).length; return z >= 2 && z <= 3 && (!ds[1] || !ds[2]) && ds[5] && new Set(ds.filter(Boolean)).size === 6 - z ? ds : undefined; });
  const v = dec(...ds), parts = ds.map((d, i) => (d ? `${d} ${DP[i]}` : "")).filter(Boolean), dz = dropZero(v, rnd);
  return vq(level, form(rnd, `A number has ${list(parts)}, and 0 in every other place. What is the number?`, `What number has ${list(parts)}, and zeros in the other places?`), D3(v), [
    ...(dz ? [[dz, "That leaves out a 0 that holds a place."] as TCand] : []), [D3(dec(ds[0], ds[1], ds[2], ds[4], ds[3], ds[5])), "That swaps the tenths and the hundredths."], [D3(dec(0, ds[0], ds[1], ds[2], ds[3], ds[4])), "That puts every digit one place too far right."],
    [D3(dec(ds[0], ds[2], ds[1], ds[3], ds[4], ds[5])), "That swaps the tens and the ones."], [D3(dec(ds[0], ds[1], ds[2], ds[3], ds[5], ds[4])), "That swaps the hundredths and the thousandths."], [D3(dec(ds[0], ds[1], ds[2], ds[5], ds[4], ds[3])), "That swaps the tenths and the thousandths."],
  ], `Put each digit in its place and 0 in the empty places: ${D3(v)}.`);
};
const pdStep: Gen = (rnd, level) => {
  const s = pick(rnd, [100, 10, 1]), more = rnd() < 0.5;
  const v = re(() => { const v = int(rnd, 1001, 99999); const dg = Math.floor(v / s) % 10, up = Math.floor(v / (s * 10)) % 10; return (v % 10 || (s === 1 && !more)) && (more ? dg === 9 && up !== 9 : dg === 0 && up !== 0) ? v : undefined; });
  const r = more ? v + s : v - s;
  return d3qP0(level, `What number is ${D3(s)} ${more ? "more" : "less"} than ${D3(v)}?`, r, more ? [
    [s > 1 ? v + s / 10 : v + 10000, s > 1 ? "That adds to the place to the right." : "That adds 10."], [v + s * 10, "That adds to the place to the left."], [v + s - 10 * s, `That writes 0 for the 9 + 1 but does not regroup the 1 to the next place.`],
  ] : [
    [v - (s > 1 ? s / 10 : s * 100), s > 1 ? "That takes away from the place to the right." : "That takes away a tenth."], [v - s * 10, "That takes away from the place to the left."], [v - s + 10 * s, "That writes 9 for 0 − 1 but does not regroup 1 from the next place."],
  ], `${D3(v)} ${more ? "+" : "−"} ${D3(s)} = ${D3(r)}: ${more ? "10 in a place regroups as 1 in the place to its left" : "regroup 1 from the place to the left"}.`);
};

// ======================= 1.5.1 compare on number lines =======================
const sgn = (a: number, b: number) => (a < b ? "<" : a > b ? ">" : "=");
const flip = (s: string) => (s === "<" ? ">" : "<");
const clPts: Gen = (rnd, level) => {
  const a = int(rnd, 0, 9) * 1000 + int(rnd, 0, 99) * 10, [i, j] = sh(rnd, [1, 2, 3, 4, 5, 6, 7, 8, 9]), A = a + i, B = a + j, s = sgn(A, B);
  return tq(level, form(rnd, "Which comparison do points A and B show?", "Points A and B are on the number line. Which comparison is true?"), `${D3(A)} ${s} ${D3(B)}`, [
    [`${D3(A)} ${flip(s)} ${D3(B)}`, `The point farther right is greater: that is ${s === "<" ? "B" : "A"}.`], [`${D3(a + 10 * i)} ${s} ${D3(a + 10 * j)}`, "That reads each small step as one hundredth."], [`${D3(a + 10 * i)} ${flip(s)} ${D3(a + 10 * j)}`, "That reads each small step as one hundredth, and the sign is turned around."],
  ], `A is ${D3(A)} and B is ${D3(B)}; the point farther right is greater: ${D3(A)} ${s} ${D3(B)}.`, { pic: thLine(a, a + 10, { pts: [[A, "A"], [B, "B"]] }) });
};
const clDot: Gen = (rnd, level) => {
  const a = int(rnd, 0, 9) * 1000 + int(rnd, 1, 98) * 10, j = int(rnd, 2, 8), x = a + j, more = rnd() < 0.5;
  const right = more ? pick(rnd, [a + 10, x + int(rnd, 1, 10 - j)]) : pick(rnd, [a, x - int(rnd, 1, j)]);
  const opts: TCand[] = more ? [[Dp(x, 3), "That is the number at the dot, not greater."], [D3(x - 1), "That is less: it is one step to the left."], [D3(a), "That is the label at the left, which is less."], [D3(a - 10 + j), `That is less than ${D3(a)}.`]]
    : [[Dp(x, 3), "That is the number at the dot, not less."], [D3(x + 1), "That is greater: it is one step to the right."], [D3(a + 10), "That is the label at the right, which is greater."], [D3(a + 10 + j), `That is greater than ${D3(a + 10)}.`]];
  return tq(level, `Which number is ${more ? "greater" : "less"} than the number at the red dot?`, D3(right), opts.filter(([o]) => o !== D3(right)),
    `The dot is at ${D3(x)}; ${D3(right)} is ${more ? "to its right" : "to its left"}, so it is ${more ? "greater" : "less"}.`, { pic: thLine(a, a + 10, { dot: x }) });
};
const clWhichPt: Gen = (rnd, level) => {
  const a = int(rnd, 0, 9) * 1000 + int(rnd, 0, 99) * 10, j = int(rnd, 2, 8);
  const others = re(() => { const o = [...new Set([10 - j, j + pick(rnd, [1, -1]), j + pick(rnd, [2, -2]), int(rnd, 1, 9)])].filter((x) => x >= 1 && x <= 9 && x !== j).slice(0, 3); return o.length === 3 ? o : undefined; });
  const ls = sh(rnd, ["A", "B", "C", "D"]), pts: [number, string][] = [j, ...others].map((x, i) => [a + x, ls[i]]);
  return tq(level, form(rnd, `Which point shows ${D3(a + j)}?`, `Which point is at ${D3(a + j)}?`), ls[0], pts.slice(1).map(([x, l]): TCand => [l, `Point ${l} is at ${D3(x)}.`]),
    `${D3(a + j)} is ${j} thousandths after ${D3(a)}: point ${ls[0]}.`, { pic: thLine(a, a + 10, { pts: [...pts].sort((p, q) => p[0] - q[0]) }) });
};
const clClose: Gen = (rnd, level) => {
  const t = int(rnd, 1, 9) * 1000 + pick(rnd, [0, 500]), d1 = pick(rnd, [1, 2, 3, 4]) * pick(rnd, [1, -1]);
  const ds = [d1, ...sh(rnd, [10, -10, 20, -20, 8, -8, 9, -9, 7, -7].filter((x) => Math.abs(x) > Math.abs(d1) + 2)).slice(0, 3)];
  return tq(level, form(rnd, `Which number is closest to ${D3(t)}?`, `On a number line, which number is closest to ${D3(t)}?`), D3(t + d1),
    ds.slice(1).map((d): TCand => [D3(t + d), `That is ${D3(Math.abs(d))} away from ${D3(t)}.`]), `${D3(t + d1)} is only ${D3(Math.abs(d1))} away from ${D3(t)}.`);
};
const clHalf: Gen = (rnd, level) => {
  const a = int(rnd, 0, 9) * 1000 + int(rnd, 0, 99) * 10, m = pick(rnd, [5, 2, 3, 4]), b = a + 2 * m, mid = a + m;
  return d3qP0(level, form(rnd, `Which number is halfway between ${D3(a)} and ${D3(b)}?`, `What number is halfway between ${D3(a)} and ${D3(b)}?`), mid, [
    [a + 10 * m, "That reads each thousandth as a hundredth."], [mid + 1, "That is one thousandth past the middle."], [mid - 1, "That is one thousandth before the middle."], [b + m, `That is past ${D3(b)}.`],
  ], `From ${D3(a)} to ${D3(b)} is ${D3(2 * m)}; half of it is ${D3(m)}, so the middle is ${D3(mid)}.`);
};
/** four different decimals made of the same two digits: 0.p, 0.pq, 0.0pq-like and 0.p0q (in thousandths) */
const fourOf = (rnd: Rnd, w: number) => { const [p, q] = sh(rnd, [1, 2, 3, 4, 5, 6, 7, 8, 9]); return sh(rnd, [p * 100, p * 100 + q * 10, q * 100 + p, p * 100 + q, q * 100 + p * 10].map((x) => w * 1000 + x)).slice(0, 4); };
const clRace: Gen = (rnd, level) => {
  const ns = names4(rnd), ts = fourOf(rnd, int(rnd, 10, 59)), right = rnd() < 0.5, k = ts.indexOf(right ? Math.max(...ts) : Math.min(...ts));
  return tq(level, `${ns[0]}'s time was ${D3(ts[0])} seconds, ${ns[1]}'s ${D3(ts[1])} seconds, ${ns[2]}'s ${D3(ts[2])} seconds and ${ns[3]}'s ${D3(ts[3])} seconds. On a number line, whose time is farthest to the ${right ? "right" : "left"}?`, ns[k],
    ns.map((n, i): TCand => [n, `${n}'s ${D3(ts[i])} is ${right ? "less" : "greater"} than ${D3(ts[k])}.`]), `Farthest ${right ? "right" : "left"} is the ${right ? "greatest" : "least"}: ${D3(ts[k])}, ${ns[k]}'s time.`);
};

// ======================= 1.5.2 compare decimals =======================
const cdTrue: Gen = (rnd, level) => {
  const W = int(rnd, 10, 99) * 1000, a = int(rnd, 2, 9), p = W + a * 100, q = W + (a - 1) * 100 + int(rnd, 11, 99), [x, y] = sh(rnd, [p, q]);
  const r = `${D3(x)} ${sgn(x, y)} ${D3(y)}`;
  return tq(level, form(rnd, "Which comparison is true?", "Which of these comparisons is true?"), r, [
    [`${D3(x)} ${flip(sgn(x, y))} ${D3(y)}`, "That takes the longer decimal as greater."], [`${D3(y)} ${sgn(x, y)} ${D3(x)}`, "That turns the comparison around."], [`${D3(x)} = ${D3(y)}`, "The two numbers are not equal."],
  ], `Compare place by place: the tenths ${a} and ${a - 1} decide, so ${D3(p)} > ${D3(q)}.`);
};
const cdGreater: Gen = (rnd, level) => {
  const w = int(rnd, 1, 19), t = int(rnd, 1, 8), h = int(rnd, 1, 9), x = w * 1000 + t * 100 + h * 10, more = rnd() < 0.5;
  const cs: [number, string][] = more ? [[w * 1000 + (t + 1) * 100, ""], [x - 1, "That is one thousandth less."], [w * 1000 + t * 100 + h, `That has a 0 inside; ${D3(w * 1000 + t * 100 + h)} is less.`], [x, "equal"]]
    : [[w * 1000 + t * 100, ""], [x + 1, "That is one thousandth more."], [w * 1000 + (t + 1) * 100, "That is greater: its tenths digit is greater."], [x, "equal"]];
  const show = (v: number, why: string) => (why === "equal" ? Dp(v, 3) : D3(v));
  return tq(level, `Which number is ${more ? "greater" : "less"} than ${D3(x)}?`, show(...cs[0]), cs.slice(1).map(([v, why]): TCand => [show(v, why), why === "equal" ? `That is equal to ${D3(x)}: zeros at the end do not change it.` : why]),
    `Compare place by place from the left: ${D3(cs[0][0])} ${more ? ">" : "<"} ${D3(x)}.`);
};
const cdForms: Gen = (rnd, level) => {
  const t = int(rnd, 2, 8), h = int(rnd, 1, 8), x = t * 100 + h * 10, more = rnd() < 0.5;
  const G: TCand[] = [[`${t * 10 + h + 1}/100`, ""], [D3(x + 1), ""], [`${t + 1}/10`, ""]], L: TCand[] = [[`${t}/10`, ""], [`${x - 1}/1,000`, ""], [D3(t * 100 + h), ""]], E: TCand[] = [[`${t * 10 + h}/100`, ""], [`${x}/1,000`, ""], [Dp(x, 3), ""]];
  const [R, W] = more ? [G, L] : [L, G], r = pick(rnd, R)[0];
  const say = (o: string) => `${o} is ${D3(thou(o))}, ${thou(o) > x ? "greater than" : thou(o) < x ? "less than" : "equal to"} ${D3(x)}.`;
  return tq(level, form(rnd, `Which is ${more ? "greater" : "less"} than ${D3(x)}?`, `Which number is ${more ? "greater" : "less"} than ${D3(x)}?`), r,
    [...sh(rnd, W).slice(0, 2), pick(rnd, E)].map(([o]): TCand => [o, `That is not it: ${say(o)}`]), `Write each as a decimal and compare: ${say(r)}`);
};
const cdWords: Gen = (rnd, level) => {
  const w = int(rnd, 2, 9), r = re(() => { const r = int(rnd, 11, 99); return r % 10 ? r : undefined; }), x = w * 1000 + r, more = rnd() < 0.5;
  const cs: [number, string][] = more ? [[w * 1000 + r * 10, ""], [x - 1, "That is one thousandth less."], [w * 1000 + Math.floor(r / 10), "That is less: it has fewer thousandths."], [x, "equal"]]
    : [[x - 1, ""], [w * 1000 + r * 10, `That is greater: ${D3(w * 1000 + r * 10)} has ${r} hundredths.`], [w * 1000 + 100, "That is greater: it has one tenth."], [x, "equal"]];
  const show = (v: number, why: string) => (why === "equal" ? D3(v) : D3(v));
  return tq(level, form(rnd, `Which number is ${more ? "greater" : "less"} than ${dWords(x)}?`, `Which is ${more ? "greater" : "less"} than ${dWords(x)}?`), show(...cs[0]),
    cs.slice(1).map(([v, why]): TCand => [show(v, why), why === "equal" ? "That is the same number written in digits." : why]), `In digits, ${dWords(x)} is ${D3(x)}, and ${D3(cs[0][0])} is ${more ? "greater" : "less"}.`);
};
const cdNot: Gen = (rnd, level) => {
  const a = int(rnd, 2, 8), W = int(rnd, 1, 9), p = W * 1000 + a * 100, q = W * 1000 + (a - 1) * 100 + int(rnd, 11, 99), c = int(rnd, 1, 9) * 1000 + int(rnd, 1, 9) * 100, d = int(rnd, 1, 9), e = int(rnd, 1, 9) * 1000 + int(rnd, 101, 998);
  const T: TCand[] = [[`${D3(p)} > ${D3(q)}`, ""], [`${D3(c)} = ${Dp(c, 3)}`, ""], [`${d}/10 = ${D3(d * 100)}`, ""], [`${D3(e)} < ${D3(e + 1)}`, ""]];
  const F: [string, string][] = [[`${D3(p)} < ${D3(q)}`, `${D3(p)} has ${a} tenths and ${D3(q)} only ${a - 1}`], [`${D3(c)} = ${D3(c - (c % 1000) + (c % 1000) / 10)}`, "a 0 inside a decimal changes it"], [`${d}/100 = ${D3(d * 100)}`, `${d}/100 is ${D3(d * 10)}`]];
  const [no, why] = pick(rnd, F);
  return tq(level, form(rnd, "Which comparison is NOT true?", "Which of these is NOT true?"), no, sh(rnd, T).slice(0, 3).map(([s]): TCand => [s, "That one is true."]), `${no} is not true: ${why}.`);
};
const cdLeast: Gen = (rnd, level) => {
  const w = int(rnd, 1, 9), x = w * 1000 + re(() => { const r = int(rnd, 11, 99); return r % 10 ? r * 10 : undefined; }), least = rnd() < 0.5;
  const r = least ? x + 1 : x - 1;
  return tq(level, `What is the ${least ? "least" : "greatest"} number with three decimal places that is ${least ? "greater" : "less"} than ${D3(x)}?`, Dp(r, 3), least ? [
    [Dp(x + 10, 3), `That is greater than ${D3(x)}, but ${Dp(r, 3)} is less and still greater.`], [Dp(w * 1000 + 100, 3), `That is ${D3(w * 1000 + 100)}, less than ${D3(x)}.`], [Dp(x - 1, 3), `That is less than ${D3(x)}.`],
  ] : [
    [Dp(x - 10, 3), `That is less than ${D3(x)}, but ${Dp(r, 3)} is greater and still less.`], [Dp(x + 1, 3), `That is greater than ${D3(x)}.`], [Dp(w * 1000 + (x % 1000) / 10, 3), `That is less, but not the greatest: ${Dp(r, 3)} is greater.`],
  ], `${D3(x)} = ${Dp(x, 3)}; one thousandth ${least ? "more" : "less"} is ${Dp(r, 3)}.`);
};

// ======================= 1.5.3 order decimals =======================
const odList: Gen = (rnd, level) => {
  const vs = fourOf(rnd, int(rnd, 1, 19)), up = rnd() < 0.5, s = [...vs].sort((a, b) => (up ? a - b : b - a)), txt = (l: number[]) => l.map(D3).join(", ");
  const byLen = [...vs].sort((a, b) => (D3(a).length - D3(b).length || a - b) * (up ? 1 : -1)), byDig = [...vs].sort((a, b) => (Number(D3(a).split(".")[1]) - Number(D3(b).split(".")[1])) * (up ? 1 : -1));
  const sw = [...s]; [sw[1], sw[2]] = [sw[2], sw[1]];
  return tq(level, `Which list goes from ${up ? "least to greatest" : "greatest to least"}?`, txt(s), [
    [txt(byLen), "That orders the decimals by how many digits they have."], [txt(byDig), "That orders the digits after the point as whole numbers."], [txt(sw), "Two numbers in the middle are swapped."], [txt([...s].reverse()), `That goes from ${up ? "greatest to least" : "least to greatest"}.`], [txt([s[1], s[0], s[2], s[3]]), "The first two numbers are swapped."], [txt([s[0], s[1], s[3], s[2]]), "The last two numbers are swapped."],
  ], `Compare place by place from the left: ${txt(s)}.`);
};
const ORD = ["first", "second", "third", "fourth"];
const odSecond: Gen = (rnd, level) => {
  const vs = fourOf(rnd, int(rnd, 1, 19)), up = rnd() < 0.5, k = int(rnd, 1, 2), s = [...vs].sort((a, b) => (up ? a - b : b - a));
  return tq(level, `Order ${list(vs.map(D3))} from ${up ? "least to greatest" : "greatest to least"}. Which number comes ${ORD[k]}?`, D3(s[k]),
    s.map((v, i): TCand => [D3(v), `That comes ${ORD[i]}.`]), `In order: ${s.map(D3).join(", ")}; the ${ORD[k]} is ${D3(s[k])}.`);
};
const odBetween: Gen = (rnd, level) => {
  const a = int(rnd, 1, 9) * 1000 + int(rnd, 2, 98) * 10, x1 = a - 10, x3 = a + 10, ans = a + int(rnd, 1, 9);
  return tq(level, form(rnd, `Which number goes in the blank to keep the list in order? ${D3(x1)}, ${D3(a)}, ___, ${D3(x3)}`, `${D3(x1)}, ${D3(a)}, ___, ${D3(x3)}. Which number fits in the blank?`), D3(ans), [
    [D3(x3 + 90), `That is greater than ${D3(x3)}.`], [D3(x1 + ans - a), `That is less than ${D3(a)}.`], [Dp(x3, 3), `That is equal to ${D3(x3)}.`], [D3(a - 1), `That is less than ${D3(a)}.`],
  ], `The blank must be greater than ${D3(a)} and less than ${D3(x3)}: ${D3(ans)} fits, since ${Dp(a, 3)} < ${D3(ans)} < ${Dp(x3, 3)}.`);
};
const odForms: Gen = (rnd, level) => {
  const fs = sh(rnd, [[3, 4], [4, 5], [5, 8], [7, 8], [7, 10], [13, 20], [17, 25], [3, 5], [16, 25], [7, 20], [3, 8], [2, 5]] as const).slice(0, 2);
  const items = re(() => { const it: [string, number][] = [...fs.map(([a, b]): [string, number] => [`${a}/${b}`, (a * 1000) / b]), ...[0, 1].map((i): [string, number] => { const v = (fs[i][0] * 1000) / fs[i][1] + pick(rnd, [-30, -5, 5, 20, 45, -45, 8]); return [D3(v), v]; })]; return new Set(it.map(([, v]) => v)).size === 4 && it.every(([, v]) => v > 0 && v < 1000) ? sh(rnd, it) : undefined; });
  const s = [...items].sort((a, b) => a[1] - b[1]), t = (l: [string, number][]) => l.map(([x]) => x).join(", "), sw = (i: number) => { const c = [...s]; [c[i], c[i + 1]] = [c[i + 1], c[i]]; return c; };
  return tq(level, form(rnd, "Which list puts these numbers in order from least to greatest?", "Which list of fractions and decimals goes from least to greatest?"), t(s),
    [0, 1, 2].map((i): TCand => [t(sw(i)), `${s[i][0]} is ${D3(s[i][1])} and ${s[i + 1][0]} is ${D3(s[i + 1][1])}: they are swapped.`]), `As decimals: ${s.map(([x, v]) => (x.includes("/") ? `${x} = ${D3(v)}` : x)).join(", ")}.`);
};
const odRace: Gen = (rnd, level) => {
  const ns = names4(rnd), ts = fourOf(rnd, int(rnd, 30, 59)), k = int(rnd, 1, 2), order = [0, 1, 2, 3].sort((a, b) => ts[a] - ts[b]);
  return tq(level, `In a swim race, ${ns[0]} finished in ${D3(ts[0])} seconds, ${ns[1]} in ${D3(ts[1])}, ${ns[2]} in ${D3(ts[2])} and ${ns[3]} in ${D3(ts[3])}. The least time is the fastest. Who came in ${ORD[k]}?`, ns[order[k]],
    order.map((i, p): TCand => [ns[i], `${ns[i]} came in ${ORD[p]} with ${D3(ts[i])}.`]), `From the least time: ${order.map((i) => `${ns[i]} ${D3(ts[i])}`).join(", ")}.`);
};
const odBox: Gen = (rnd, level) => {
  const W = int(rnd, 1, 9), a = int(rnd, 1, 9), b = int(rnd, 2, 6), k = int(rnd, 1, 2), A = W * 1000 + a * 100 + b * 10, Cc = W * 1000 + a * 100 + (b + k) * 10 + 5, d = int(rnd, b + 1, b + k);
  return tq(level, `Which digit can go in the box to keep the list in order from least to greatest? ${D3(A)}, ${W}.${a}□, ${D3(Cc)}`, String(d), [
    [String(b), `That makes ${W}.${a}${b}, equal to ${D3(A)}.`], [String(b - 1), `That makes ${W}.${a}${b - 1}, less than ${D3(A)}.`], [String(b + k + 1), `That makes ${W}.${a}${b + k + 1}, greater than ${D3(Cc)}.`], [String(b + k + 2), `That makes a number greater than ${D3(Cc)}.`],
  ], `${D3(A)} < ${W}.${a}${d} < ${D3(Cc)}.`);
};

// ======================= 1.5.4 compare with grids =======================
const grids = (ks: number[], labs: string[]): CountPic => ({ kind: "dgrid", n: 100, ks, labs });
const cgTrue: Gen = (rnd, level) => {
  const [p, q] = re(() => { const p = pick(rnd, [int(rnd, 2, 9) * 10, int(rnd, 11, 99)]), q = int(rnd, 11, 99); return p !== q && Math.abs(p - q) < 40 ? sh(rnd, [p, q]) : undefined; }), s = sgn(p, q);
  return tq(level, form(rnd, "Each square is one whole. Which comparison do the models show?", "The models show two decimals, A and B. Which comparison is true?"), `${D3(10 * p)} ${s} ${D3(10 * q)}`, [
    [`${D3(10 * p)} ${flip(s)} ${D3(10 * q)}`, "The sign is turned around."], [`${D3(10 * (100 - p))} ${sgn(100 - p, 100 - q)} ${D3(10 * (100 - q))}`, "That compares the parts not shaded."], [`${D3(10 * p)} = ${D3(10 * q)}`, "The models are not the same."],
  ], `A shows ${p} hundredths and B ${q}: ${D3(10 * p)} ${s} ${D3(10 * q)}.`, { pic: grids([p, q], ["A", "B"]) });
};
const cgBetween: Gen = (rnd, level) => {
  const lo = int(rnd, 11, 97), [p, q] = sh(rnd, [lo, lo + 1]), j = int(rnd, 1, 9), ans = lo * 10 + j;
  return tq(level, form(rnd, "Each square is one whole. Which number is between the numbers the models show?", "Which number is between the decimals that models A and B show?"), D3(ans), [
    [D3((lo + 1) * 10 + j), `That is greater than both: ${D3((lo + 1) * 10)} is the greater model.`], [D3(Math.floor(lo / 10) * 100 + j), "That is less than both: the digit is in the wrong place."], [Dp((lo + 1) * 10, 3), "That is equal to the greater model."], [D3(lo * 10 - j), "That is less than both."],
  ], `The models show ${D3(lo * 10)} and ${D3((lo + 1) * 10)}; ${D3(ans)} is between them.`, { pic: grids([p, q], ["A", "B"]) });
};
const cgPick: Gen = (rnd, level) => {
  const h1 = int(rnd, 11, 80), j = int(rnd, 1, 9), h2 = h1 + int(rnd, 3, 8), lo = 10 * h1 + j, hi = 10 * h2, k = int(rnd, h1 + 1, h2 - 1), lab = (x: number) => `${x} of 100 small squares shaded`;
  const opts: Opt[] = [{ label: lab(k), pic: grid(k), ok: true, why: `${D3(10 * k)} is between ${D3(lo)} and ${D3(hi)}.` }, { label: lab(h1), pic: grid(h1), ok: false, why: `That shows ${D3(10 * h1)}, less than ${D3(lo)}.` },
    { label: lab(h2), pic: grid(h2), ok: false, why: `That shows ${D3(10 * h2)}, equal to ${D3(hi)}.` }, { label: lab(h2 + 2), pic: grid(h2 + 2), ok: false, why: `That shows ${D3(10 * h2 + 20)}, greater than ${D3(hi)}.` }];
  return pickOne(rnd, level, `Which model shows a number greater than ${D3(lo)} and less than ${D3(hi)}?`, opts);
};
const cgMore: Gen = (rnd, level) => {
  const [p, q] = re(() => { const p = int(rnd, 21, 98), q = int(rnd, 11, p - 3); return [p, q]; }), [m, n] = sh(rnd, ["Mei", "Tao", "Ana", "Sam", "Lea", "Kai"]);
  const qs = form(rnd, `Model A shows the part of a wall that ${m} painted. Model B shows ${n}'s part. How many thousandths more did ${m} paint?`, `Model A shows how much of a garden ${m} planted, and model B how much ${n} planted. How many thousandths more did ${m} plant?`);
  return nq(level, qs, 10 * (p - q), [[p - q, "That counts hundredths, the small squares."], [10 * (p + q), "That adds the two parts."], [100 * (p - q), "That is ten times too many."]],
    `A has ${p} hundredths and B ${q}: ${p - q} hundredths more, which is ${10 * (p - q)} thousandths.`, 10, { pic: grids([p, q], ["A", "B"]) });
};
const cgClose: Gen = (rnd, level) => {
  const h = int(rnd, 14, 85), j = pick(rnd, [1, 2, 3, 4, 6, 7, 8, 9]), t = 10 * h + j, c = j < 5 ? h : h + 1;
  const ks = [c, ...sh(rnd, [c - 2, c + 2, c - 3, c + 3, c + 4, c - 4]).slice(0, 3)], ls = sh(rnd, ["A", "B", "C", "D"]), order = [0, 1, 2, 3].sort((a, b) => ls[a].localeCompare(ls[b]));
  return tq(level, `Which model shows the number closest to ${form(rnd, D3(t), `${t}/1,000`)}?`, `Model ${ls[0]}`,
    ks.slice(1).map((k, i): TCand => [`Model ${ls[i + 1]}`, `Model ${ls[i + 1]} shows ${D3(10 * k)}, ${D3(Math.abs(10 * k - t))} away.`]), `Model ${ls[0]} shows ${D3(10 * c)}, only ${D3(Math.abs(10 * c - t))} away from ${D3(t)}.`,
    { pic: grids(order.map((i) => ks[i]), order.map((i) => ls[i])) });
};
const cgOrder: Gen = (rnd, level) => {
  const ks = re(() => { const k = [int(rnd, 11, 95), int(rnd, 11, 95), int(rnd, 11, 95)]; return new Set(k).size === 3 && k.every((x, i) => k.every((y, m) => m === i || Math.abs(x - y) >= 3)) ? k : undefined; });
  const sk = [...ks].sort((a, b) => a - b), y = 10 * sk[0] + 10 + int(rnd, 1, 9), L = ["A", "B", "C"];
  const items: [string, number][] = [...ks.map((k, i): [string, number] => [L[i], 10 * k]), [D3(y), y]], s = [...items].sort((a, b) => a[1] - b[1]), t = (l: [string, number][]) => l.map(([x]) => x).join(", ");
  const yy = Math.floor(y / 100) * 100 + (y % 10) * 10; // the thousandths digit read as hundredths
  const mis = [...items.slice(0, 3), [D3(y), yy] as [string, number]].sort((a, b) => a[1] - b[1] || (a[0] === D3(y) ? -1 : 1));
  const sw = (i: number) => { const c = [...s]; [c[i], c[i + 1]] = [c[i + 1], c[i]]; return c; };
  return tq(level, `Which list puts models A, B and C and ${D3(y)} in order from least to greatest?`, t(s), [
    ...(t(mis) !== t(s) ? [[t(mis), `That reads ${D3(y)} as ${D3(yy)}.`] as TCand] : []), [t(sw(0)), "Two of them are swapped."], [t(sw(2)), "Two of them are swapped."], [t([...s].reverse()), "That goes from greatest to least."],
  ], `A, B and C show ${ks.map((k) => D3(10 * k)).join(", ")}: ${s.map(([x, v]) => (x.length === 1 ? `${x} (${D3(v)})` : x)).join(", ")}.`, { pic: grids(ks, L) });
};

// ======================= 1.6.1 round decimals =======================
const NAME = ["whole number", "tenth", "hundredth"];
/** v rounded to p places (thousandths in, thousandths out) */
const rnd3 = (v: number, p: number) => { const u = 10 ** (3 - p); return Math.round(v / u) * u; };
const roundQ = (level: Level, q: string, v: number, p: number, extra: Partial<Question> = {}) => {
  const u = 10 ** (3 - p), r = rnd3(v, p), other = r === Math.floor(v / u) * u ? r + u : r - u;
  return vq(level, q, Dp(r, p), [
    [Dp(other, p), r > v ? `That rounds down; the next digit is 5 or more, so round up.` : `That rounds up; the next digit is less than 5, so keep the place.`],
    ...[0, 1, 2].filter((x) => x !== p).map((x): TCand => [Dp(rnd3(v, x), x), `That rounds to the nearest ${NAME[x]}.`]), [Dp(Math.floor(v / u) * u + u * 10, p), "That changes the wrong place."], [Dp(Math.floor(v / u) * u - u * 10, p), "That changes the wrong place."], [Dp(r + u, p), `That is ${p ? `one ${NAME[p]}` : "1"} too much.`], [Dp(r - u, p), `That is ${p ? `one ${NAME[p]}` : "1"} too little.`],
  ], `Look at the digit to the right of the ${NAME[p]}s place: ${D3(v)} rounds to ${Dp(r, p)}.`, extra);
};
const rdTenth: Gen = (rnd, level) => {
  const v = re(() => { const v = int(rnd, 1, 39) * 1000 + int(rnd, 0, 9) * 100 + int(rnd, 1, 9) * 10 + pick(rnd, [0, 0, int(rnd, 1, 9)]); return Math.floor(v / 100) % 10 !== 9 ? v : undefined; });
  return roundQ(level, form(rnd, `Round ${D3(v)} to the nearest tenth.`, `What is ${D3(v)} rounded to the nearest tenth?`), v, 1);
};
const rdWhole: Gen = (rnd, level) => {
  const v = int(rnd, 1, 99) * 1000 + int(rnd, 1, 9) * 100 + pick(rnd, [0, int(rnd, 1, 9) * 10]);
  return roundQ(level, form(rnd, `Round ${D3(v)} to the nearest whole number.`, `What is ${D3(v)} rounded to the nearest whole number?`), v, 0);
};
const rdHund: Gen = (rnd, level) => {
  const v = re(() => { const v = int(rnd, 1, 39) * 1000 + int(rnd, 1, 99) * 10 + int(rnd, 1, 9); return Math.floor(v / 10) % 10 !== 9 ? v : undefined; });
  return roundQ(level, form(rnd, `Round ${D3(v)} to the nearest hundredth.`, `What is ${D3(v)} rounded to the nearest hundredth?`), v, 2);
};
const rdWhich: Gen = (rnd, level) => {
  const p = pick(rnd, [1, 2]), u = 10 ** (3 - p), T = re(() => { const T = int(rnd, 1, 29) * 1000 + int(rnd, 1, 9) * 100 + (p === 2 ? int(rnd, 1, 9) * 10 : 0); return T % (u * 10) ? T : undefined; });
  const ok = T + pick(rnd, [-1, 1]) * int(rnd, 1, u / 2 - 1), q = `Which number rounds to ${Dp(T, p)} when rounded to the nearest ${NAME[p]}?`;
  return tq(level, q, D3(ok), [
    [D3(T + u / 2), `That rounds up to ${Dp(T + u, p)}.`], [D3(T - u / 2 - 1), `That rounds down to ${Dp(T - u, p)}.`], [D3(T + u + int(rnd, 1, u / 2 - 1)), `That rounds to ${Dp(T + u, p)}.`], [D3(T - u - int(rnd, 1, u / 2 - 1)), `That rounds to ${Dp(T - u, p)}.`],
  ], `${D3(ok)} rounds to ${Dp(T, p)}: the numbers from ${Dp(T - u / 2, 3)} up to, not including, ${Dp(T + u / 2, 3)} do.`);
};
const rdNines: Gen = (rnd, level) => {
  const p = pick(rnd, [1, 2]), W = int(rnd, 1, 29), n = who(rnd);
  const v = p === 1 ? W * 1000 + 900 + int(rnd, 5, 9) * 10 + pick(rnd, [0, int(rnd, 1, 9)]) : W * 1000 + pick(rnd, [int(rnd, 0, 8) * 100, 900]) + 90 + int(rnd, 5, 9);
  const u = 10 ** (3 - p), r = rnd3(v, p), down = Math.floor(v / u) * u;
  const q = form(rnd, `Round ${D3(v)} to the nearest ${NAME[p]}.`, `A race clock rounds times to the nearest ${NAME[p]} of a second. ${n}'s time was ${D3(v)} seconds. What does the clock show?`);
  const ten = p === 1 ? `${W}.10` : `${Dp(Math.floor(v / 100) * 100, 1)}10`;
  return vq(level, q, Dp(r, p), [
    [Dp(down, p), "That rounds down; the next digit is 5 or more."], [ten, "That writes 10 in one place; 10 in a place regroups as 1 in the place to its left."], [Dp(r + u, p), "That adds one too many."], [Dp(r, p - 1 >= 0 ? p - 1 : 0), `That rounds to the nearest ${NAME[p - 1]}.`],
  ], `The digit after the ${NAME[p]}s is 5 or more, so add 1 to the ${NAME[p]}s; the 9 becomes 10 and regroups: ${Dp(r, p)}.`);
};
const rdRange: Gen = (rnd, level) => {
  const p = pick(rnd, [1, 2]), u = 10 ** (3 - p), T = int(rnd, 1, 29) * 1000 + int(rnd, 1, 8) * 100 + (p === 2 ? int(rnd, 1, 8) * 10 : 0), most = rnd() < 0.5, r = most ? T + u / 2 - 1 : T - u / 2;
  const q = `A number with three decimal places rounds to ${Dp(T, p)} when rounded to the nearest ${NAME[p]}. What is the ${most ? "greatest" : "least"} it can be?`;
  return tq(level, q, Dp(r, 3), most ? [
    [Dp(T + u / 2, 3), `That rounds up to ${Dp(T + u, p)}.`], [Dp(T, 3), `That rounds to ${Dp(T, p)}, but it is not the greatest.`], [Dp(T + u - 1, 3), `That rounds to ${Dp(T + u, p)}.`], [Dp(T + u / 2 - 2, 3), "That rounds right, but one thousandth more does too."],
  ] : [
    [Dp(T - u / 2 - 1, 3), `That rounds down to ${Dp(T - u, p)}.`], [Dp(T, 3), `That rounds to ${Dp(T, p)}, but it is not the least.`], [Dp(T - u + 1, 3), `That rounds to ${Dp(T - u, p)}.`], [Dp(T - u / 2 + 1, 3), "That rounds right, but one thousandth less does too."],
  ], `The numbers that round to ${Dp(T, p)} go from ${Dp(T - u / 2, 3)} up to ${Dp(T + u / 2 - 1, 3)}: the ${most ? "greatest" : "least"} is ${Dp(r, 3)}.`);
};

// ======================= 1.6.2 word problems =======================
const rwFast: Gen = (rnd, level) => {
  const ns = names4(rnd), score = rnd() < 0.5, ts = fourOf(rnd, score ? int(rnd, 8, 14) : int(rnd, 11, 19)), k = ts.indexOf(score ? Math.max(...ts) : Math.min(...ts));
  const q = score ? `Four gymnasts' scores were: ${ns[0]} ${D3(ts[0])}, ${ns[1]} ${D3(ts[1])}, ${ns[2]} ${D3(ts[2])} and ${ns[3]} ${D3(ts[3])}. The highest score wins. Who won?`
    : `Four runners' times were: ${ns[0]} ${D3(ts[0])} seconds, ${ns[1]} ${D3(ts[1])} seconds, ${ns[2]} ${D3(ts[2])} seconds and ${ns[3]} ${D3(ts[3])} seconds. Who was the fastest?`;
  return tq(level, q, ns[k], ns.map((n, i): TCand => [n, `${n}'s ${D3(ts[i])} is ${score ? "less" : "more"} than ${D3(ts[k])}.`]), `The ${score ? "highest score" : "least time"} wins: ${ns[k]}, ${D3(ts[k])}.`);
};
const rwBoard: Gen = (rnd, level) => {
  const p = pick(rnd, [1, 2]), score = rnd() < 0.5, v = re(() => { const v = (score ? int(rnd, 11, 15) : int(rnd, 10, 59)) * 1000 + int(rnd, 101, 989); return v % 10 && Math.floor(v / 10 ** (3 - p)) % 10 !== 9 ? v : undefined; });
  const q = score ? `A gymnast scored ${D3(v)}. The board shows scores rounded to the nearest ${NAME[p]}. What does the board show?` : `A runner's time was ${D3(v)} seconds. The scoreboard rounds times to the nearest ${NAME[p]}. What does it show?`;
  return roundQ(level, q, v, p);
};
const rwSecond: Gen = (rnd, level) => {
  const ns = names4(rnd), vs = re(() => { const b = int(rnd, 25, 33) * 10; const v = sh(rnd, [b, b + int(rnd, 1, 9), b + 10, b + 10 + int(rnd, 1, 9), b - 9]).slice(0, 4); return new Set(v).size === 4 ? v : undefined; });
  const hi = rnd() < 0.5, order = [0, 1, 2, 3].sort((a, b) => (hi ? vs[b] - vs[a] : vs[a] - vs[b]));
  return tq(level, `Batting averages: ${ns[0]} ${D3(vs[0])}, ${ns[1]} ${D3(vs[1])}, ${ns[2]} ${D3(vs[2])} and ${ns[3]} ${D3(vs[3])}. Who has the second-${hi ? "highest" : "lowest"} average?`, ns[order[1]],
    order.map((i, p): TCand => [ns[i], `${ns[i]}'s ${D3(vs[i])} is the ${p === 0 ? (hi ? "highest" : "lowest") : `${ORD[p]} from the ${hi ? "top" : "bottom"}`}.`]), `In order: ${order.map((i) => `${ns[i]} ${Dp(vs[i], 3)}`).join(", ")}.`);
};
const $ = (c: number) => `$${(c / 100).toFixed(2)}`;
const rwMoney: Gen = (rnd, level) => {
  const a = int(rnd, 1, 9), c = int(rnd, 1, 9), p1 = a * 100 + int(rnd, 1, 4) * 10 + int(rnd, 5, 9), p2 = c * 100 + int(rnd, 5, 9) * 10 + int(rnd, 0, 9), e = a + c + 1;
  const [t1, t2] = pick(rnd, [["notebook", "pen"], ["sandwich", "juice"], ["book", "bookmark"], ["ball", "cap"]]);
  return vq(level, `A ${t1} costs ${$(p1)} and a ${t2} costs ${$(p2)}. Round each price to the nearest dollar. About how much do they cost together?`, `$${e}`, [
    [`$${e + 1}`, `That rounds ${$(p1)} up; its tenths digit is less than 5.`], [`$${e - 1}`, `That rounds ${$(p2)} down; its tenths digit is 5 or more.`], [$(p1 + p2), "That is the exact cost, not the estimate."], [`$${e + 2}`, "That rounds both prices up one dollar too many."],
  ], `${$(p1)} rounds to $${a} and ${$(p2)} to $${c + 1}: $${a} + $${c + 1} = $${e}.`);
};
const rwCould: Gen = (rnd, level) => {
  const T = int(rnd, 10, 59) * 1000 + int(rnd, 1, 8) * 100, n = who(rnd), ok = T + pick(rnd, [-1, 1]) * int(rnd, 1, 4) * 10;
  return tq(level, `${n}'s time, rounded to the nearest tenth of a second, is ${Dp(T, 1)} seconds. Which could be the exact time?`, D3(ok), [
    [D3(T + 50), `That rounds up to ${Dp(T + 100, 1)}.`], [D3(T - 60), `That rounds down to ${Dp(T - 100, 1)}.`], [D3(T + 70), `That rounds to ${Dp(T + 100, 1)}.`], [D3(T - (T % 1000) + (T % 1000) / 10 + 40), "That has the wrong tenths digit."],
  ], `Times from ${Dp(T - 50, 2)} up to, not including, ${Dp(T + 50, 2)} round to ${Dp(T, 1)}: ${D3(ok)} does.`);
};
const rwFinal: Gen = (rnd, level) => {
  const ns = names4(rnd), score = rnd() < 0.5, ts = fourOf(rnd, score ? int(rnd, 8, 14) : int(rnd, 30, 59)), o = [0, 1, 2, 3].sort((a, b) => (score ? ts[b] - ts[a] : ts[a] - ts[b]));
  const pr = (i: number, j: number) => `${ns[i]} and ${ns[j]}`, len = [0, 1, 2, 3].sort((a, b) => (D3(ts[b]).length - D3(ts[a]).length) * (score ? 1 : -1) || ts[a] - ts[b]);
  const q = score ? `Gymnastics scores: ${ns[0]} ${D3(ts[0])}, ${ns[1]} ${D3(ts[1])}, ${ns[2]} ${D3(ts[2])} and ${ns[3]} ${D3(ts[3])}. The two highest scores win medals. Who wins medals?`
    : `The two fastest swimmers go to the final. Times: ${ns[0]} ${D3(ts[0])} seconds, ${ns[1]} ${D3(ts[1])} seconds, ${ns[2]} ${D3(ts[2])} seconds and ${ns[3]} ${D3(ts[3])} seconds. Which two go to the final?`;
  return tq(level, q, pr(o[0], o[1]), [
    [pr(o[3], o[2]), `Those are the two ${score ? "lowest scores" : "slowest times"}.`], [pr(o[0], o[2]), `${ns[o[1]]}'s ${D3(ts[o[1]])} beats ${ns[o[2]]}'s ${D3(ts[o[2]])}.`], [pr(len[0], len[1]), "That picks the numbers with more digits."], [pr(o[1], o[2]), `That leaves out ${ns[o[0]]}, the ${score ? "highest" : "fastest"}.`],
  ].filter(([p]) => p !== pr(o[0], o[1]) && p !== pr(o[1], o[0])) as TCand[], `${score ? "Highest" : "Fastest"} first: ${o.map((i) => `${ns[i]} ${D3(ts[i])}`).join(", ")}.`);
};

// ======================= 1.7.1 number sequences =======================
const sqNext: Gen = (rnd, level) => {
  const d = pick(rnd, [200, 300, 400, 500, 250]), s = int(rnd, 1, 60) * 100, t = [0, 1, 2].map((i) => s + i * d), ans = s + 3 * d, last = t[2];
  const tenS = (ans % 1000 === 0 && d < 1000) ? `${Math.floor(last / 1000)}.${(last % 1000) / 100 + d / 100}` : null;
  return d3q0(level, form(rnd, `What comes next? ${t.map(D3).join(", ")}, ___`, `What is the next number in the pattern? ${t.map(D3).join(", ")}, ___`), ans, [
    ...(tenS ? [[tenS, "That writes 10 tenths after the point; 10 tenths make 1 whole."] as TCand] : []), [D3(last + 100), "That adds 0.1; find the rule first."], [D3(last + 2 * d), "That adds the rule two times."], [D3(last + d / 10), "That adds the rule with the points not lined up."],
  ], `Each number is ${D3(d)} more than the one before: ${D3(last)} + ${D3(d)} = ${D3(ans)}.`);
};
const d3q0 = (level: Level, question: string, ans: number, cands: TCand[], why: string) => vq(level, question, D3(ans), cands, why);
const sqRule: Gen = (rnd, level) => {
  const d = pick(rnd, [150, 250, 350, 450, 120, 50, 75, 125]), down = rnd() < 0.35, s = down ? int(rnd, 4, 9) * 1000 + int(rnd, 0, 9) * 50 : pick(rnd, [d, int(rnd, 1, 30) * 50]), t = [0, 1, 2, 3].map((i) => (down ? s - i * d : s + i * d));
  const op = down ? "Subtract" : "Add";
  return tq(level, form(rnd, `What is the rule? ${t.map(D3).join(", ")}`, `What rule makes this pattern? ${t.map(D3).join(", ")}`), `${op} ${D3(d)}`, [
    [`${op} ${D3(d * 10)}`, "That step is ten times too big."], [`${op} ${D4(d)}`, "That step is ten times too small."], [!down && s === d ? "Multiply by 2" : `${down ? "Add" : "Subtract"} ${D3(d)}`, !down && s === d ? "That works only for the first step." : `The numbers ${down ? "get smaller" : "get greater"}.`], [`${op} ${D3(d + 50)}`, "Check every step: that is too much."],
  ], `${D3(t[0])} ${down ? "−" : "+"} ${D3(d)} = ${D3(t[1])}, ${D3(t[1])} ${down ? "−" : "+"} ${D3(d)} = ${D3(t[2])}, and so on: each step ${down ? "takes away" : "adds"} ${D3(d)}.`);
};
const sqMiss: Gen = (rnd, level) => {
  const d = pick(rnd, [250, 150, 125, 75, 350, 120]), s = int(rnd, 1, 40) * 50, t = [0, 1, 2, 3, 4].map((i) => s + i * d), k = int(rnd, 1, 3), ans = t[k];
  return d3q0(level, form(rnd, `What is the missing number? ${t.map((x, i) => (i === k ? "___" : D3(x))).join(", ")}`, `Which number is missing from the pattern? ${t.map((x, i) => (i === k ? "___" : D3(x))).join(", ")}`), ans, [
    ...(d % 10 === 0 ? [[D3(t[k - 1] + d / 10), "That adds the step with the points not lined up."] as TCand] : []), [D3(t[k - 1] + 2 * d), "That adds the step twice."], [D3(ans + 10), "That is 0.01 too much."], [D3(ans - 10), "That is 0.01 too little."], [D3(ans + 100), "That is 0.1 too much."],
  ], `Each step adds ${D3(d)}: ${D3(t[k - 1])} + ${D3(d)} = ${D3(ans)}.`);
};
const sqDown: Gen = (rnd, level) => {
  const d = pick(rnd, [250, 150, 50, 350, 125, 75]), s = int(rnd, 5, 12) * 1000 + int(rnd, 0, 9) * 50, t = [0, 1, 2, 3].map((i) => s - i * d), ans = s - 4 * d, last = t[3];
  return d3q0(level, form(rnd, `What comes next? ${t.map(D3).join(", ")}, ___`, `The pattern goes down by the same amount. What comes next? ${t.map(D3).join(", ")}, ___`), ans, [
    [D3(last + d), "That adds the step; the numbers get smaller."], ...(d % 10 === 0 ? [[D3(last - d / 10), "That subtracts with the points not lined up."] as TCand] : []), [D3(last - 2 * d), "That subtracts the step twice."], [D3(ans + 100), "That is 0.1 too much."], [D3(ans - 10), "That is 0.01 too little."],
  ], `Each number is ${D3(d)} less than the one before: ${D3(last)} − ${D3(d)} = ${D3(ans)}.`);
};
const sqTerm: Gen = (rnd, level) => {
  const d = pick(rnd, [35, 25, 125, 45, 15, 105]), s = int(rnd, 1, 99) * 10 + pick(rnd, [0, 5]), n = int(rnd, 4, 7), ans = s + (n - 1) * d;
  return d3q0(level, form(rnd, `A pattern starts at ${D3(s)} and adds ${D3(d)} each time. What is the ${["", "", "", "", "4th", "5th", "6th", "7th"][n]} number?`, `The rule is "add ${D3(d)}", and the first number is ${D3(s)}. What is the ${["", "", "", "", "4th", "5th", "6th", "7th"][n]} number?`), ans, [
    [D3(s + n * d), `That adds ${n} steps; the first number has no step, so there are ${n - 1}.`], [D3(s + (n - 2) * d), `That adds ${n - 2} steps; there are ${n - 1}.`], [D3(n * d), "That leaves out the first number."], [D3(s + (n - 1) * d * 10), "That adds the steps with the points not lined up."],
  ], `The ${["", "", "", "", "4th", "5th", "6th", "7th"][n]} number is the first plus ${n - 1} steps: ${D3(s)} + ${n - 1} ${X} ${D3(d)} = ${D3(ans)}.`);
};
const sqStory: Gen = (rnd, level) => {
  const p = int(rnd, 120, 480) * 1, d = pick(rnd, [15, 25, 35, 45, 20, 30]), n = int(rnd, 3, 6), N = who(rnd), bus = rnd() < 0.5;
  if (bus) return vq(level, `A bus ticket costs ${$(p)} this year. The price goes up by ${$(d)} each year. What will it cost in ${n} years?`, $(p + n * d), [
    [$(p + (n - 1) * d), `That adds ${n - 1} raises; in ${n} years there are ${n}.`], [$(p + (n + 1) * d), `That adds ${n + 1} raises.`], [$(p + d), "That adds only one year's raise."], [$(n * d), "That leaves out the price now."],
  ], `${$(p)} + ${n} ${X} ${$(d)} = ${$(p + n * d)}.`);
  return vq(level, `${N} saves ${$(p)} in week 1 and ${$(d)} more each week than the week before. How much does ${N} save in week ${n + 1}?`, $(p + n * d), [
    [$(p + (n + 1) * d), `That adds ${n + 1} steps; week 1 has none, so week ${n + 1} has ${n}.`], [$(p + (n - 1) * d), `That adds ${n - 1} steps.`], [$(p + d), "That is week 2."], [$(n * d), "That leaves out the week 1 savings."],
  ], `Week ${n + 1} is week 1 plus ${n} steps: ${$(p)} + ${n} ${X} ${$(d)} = ${$(p + n * d)}.`);
};

const T1 = {
  ev: Q6(evNum, evZeros, evWords, evSum, evWhich, evStory),
  wp: Q6(wpNum, wpProd, wpWords, wpMul, wpYes, wpStory),
  up: Q6(upTimes, upDiv, upHow, upTrue, upStory, upBlank),
  se: Q6(seToStd, seWhich, seDigits, seBlank, seFromExp, seToExp),
  pv: Q6(pvDigit, pvValue, pvPlace, pvTimes, pvRegroup, pvCases),
  nw: Q6(nwWords, nwDigits, nwBlank, nwDollars, nwShort, nwCompare),
  fd: Q6(fdToDec, fdToFrac, fdMixed, fdHund, fdThou, fdBat),
  rp: Q6(rpTen, rpTenth, rpTimes, rpCount, rpOf, rpTrue),
  di: Q6(diGrid, diLine, diChart, diLine2, diCross, diApart),
  md: Q6(mdThou, mdWhich, mdSimp, mdPair, mdWho, mdBetween),
  dw: Q6(dwToWords, dwToStd, dwBlank, dwTime, dwAnd, dwMisread),
  xd: Q6(xdWhich, xdToStd, xdFrac, xdFromFrac, xdMixed, xdRegroup),
  eq: Q6(eqBlank, eqNot, eqWhich, eqFrac, eqNames, eqCalc),
  pd: Q6(pdDigit, pdValue, pdPlace, pdWhich, pdRiddle, pdStep),
  cl: Q6(clPts, clDot, clWhichPt, clClose, clHalf, clRace),
  cd: Q6(cdTrue, cdGreater, cdForms, cdWords, cdNot, cdLeast),
  od: Q6(odList, odSecond, odBetween, odForms, odRace, odBox),
  cg: Q6(cgTrue, cgBetween, cgPick, cgMore, cgClose, cgOrder),
  rd: Q6(rdTenth, rdWhole, rdHund, rdWhich, rdNines, rdRange),
  rw: Q6(rwFast, rwBoard, rwSecond, rwMoney, rwCould, rwFinal),
  sq: Q6(sqNext, sqRule, sqMiss, sqDown, sqTerm, sqStory),
};

// ---- the introductions: operations in words, their own numbers; none of their decimals or fractions is an answer ----
const IM: Record<keyof typeof T1, IntroPart[]> = {
  ev: I("Powers of ten", "A power of ten is 10 multiplied by itself. The small raised number is the exponent: it tells how many tens are multiplied. Each ten adds one zero, so 10 with the exponent k is a 1 followed by k zeros, and 10¹ is just 10. The exponent is not a factor: never multiply 10 by it. Names come from the zeros: three zeros is a thousand, six a million and nine a billion; ten and one hundred come before each name. To add or subtract powers of ten, write each one as a number first, then add or subtract: 10⁹ plus 10⁷ is 1,000,000,000 plus 10,000,000, which is 1,010,000,000. Multiplying powers of ten joins their zeros: 1,000,000 times 10,000 is 10,000,000,000.", "10¹⁰ is ten tens multiplied: 10,000,000,000, ten billion."),
  wp: I("Exponents", "To write a number like 100,000,000,000 as a power of ten, count its zeros: the count is the exponent, so it is 10¹¹. Count only the zeros, not the 1. A product of tens works the same way: count the tens, not the times signs. Name the number first when it is given in words, then count its zeros. When powers of ten are multiplied, their zeros join: 1,000,000 times 100,000 has 6 plus 5 zeros, so it is 10¹¹. Add the exponents; never multiply them. Different products can name the same power: 10 times 10,000,000,000 is 10¹¹ too, but 10 plus 10,000,000,000 is not.", "One hundred billion has 11 zeros: 10¹¹."),
  up: I("Understanding powers of ten", "Each power of ten is 10 times the one before it: 10¹² is 10 times 10¹¹. Multiplying by 10 adds one ten, so the exponent grows by 1; dividing by 10 takes one ten away. The base always stays 10. To compare two powers of ten, subtract the exponents: 10¹⁴ has 3 more tens than 10¹¹, so it is 10³, which is 1,000, times as great. The difference of the exponents is the number of zeros of the factor, not the factor. To find how many groups of one power fit in another, divide the same way. To find a missing factor in 10ᵃ times ___ = 10ᶜ, subtract a from c.", "10¹⁵ is 10,000 times as great as 10¹¹, because 15 minus 11 is 4."),
  se: I("Standard and expanded form", "Standard form is the number written with digits, such as 40,500,600,000. Expanded form adds the value of each digit that is not 0: 40,000,000,000 plus 500,000,000 plus 600,000. It can also be written as digits times place values: 4 times 10,000,000,000, plus 5 times 100,000,000, plus 6 times 100,000. With exponents it is 4 times 10¹⁰, plus 5 times 10⁸, plus 6 times 10⁵: the exponent is the number of zeros of the place value. To go back to standard form, put each digit in its place and write 0 in every empty place; terms can be read in any order.", "70,030,000,800 is 7 times 10¹⁰, plus 3 times 10⁷, plus 8 times 10²."),
  pv: I("Place value to billions", "Places go in groups of three: ones, tens, hundreds; thousands, ten thousands, hundred thousands; millions, ten millions, hundred millions; then billions, ten billions. The value of a digit is the digit times its place: in 63,000,000,000 the 3 is worth 3,000,000,000. Each place is worth 10 times the place to its right, so a digit two places farther left is worth 100 times as much. Ten of one place make one of the next: 14 hundred millions are 1 billion and 4 hundred millions. To find how many of a place are in a number, divide by the place value: take away its zeros.", "In 56,000,000,000 the 5 is in the ten billions place: it is worth 50,000,000,000."),
  nw: I("Number names", "To write a large number in words, read each group of three digits and add its name: billion, million, thousand, then the last group with no name. 23,040,005,600 is twenty-three billion, forty million, five thousand, six hundred. A group of only zeros is not read, and whole numbers never use \"and\". Short word form mixes digits and names: 23 billion, 40 million, 5 thousand, 600. To write a name in digits, give each group after the first three digits, with zeros in front where needed. To compare a name with a number, write the name in digits first.", "Fifty-one billion, seven million, eighty is 51,007,000,080."),
  fd: I("Fractions and decimals", "Thousandths have three places after the point. A fraction with 1,000 as the bottom number ends in the thousandths place: write zeros in front if needed, so 19/1,000 is 0.019. A mixed number keeps its whole number before the point. Back the other way, the number of places tells the bottom number: three places means 1,000. For other bottom numbers, rename first: multiply the top and the bottom by the same number to get 10, 100 or 1,000. 1/8 is 125/1,000, which is 0.125, and 1/4 is 25/100, which is 0.25. A batting average divides hits by times at bat and is written in thousandths.", "Seven hundred twenty thousandths is 720/1,000, or 0.72."),
  rp: I("Place-value relationships", "Each place is worth 10 times the place to its right and 1/10 of the place to its left: 1 is 10 tenths, a tenth is 10 hundredths, a hundredth is 10 thousandths. So 10 times a number moves each digit one place to the left: 10 times 0.025 is 0.25. 1/10 of a number moves each digit one place to the right: 1/10 of 0.25 is 0.025. Two places apart is 100 times, three places 1,000 times. To count a decimal in thousandths, write it with three places and read the digits: 1.25 is 1,250 thousandths.", "The 8 in 8.15 is 1,000 times the value of the 8 in 2.018."),
  di: I("Reading decimals", "A number line can show thousandths: between two hundredths, such as 4.51 and 4.52, there are 10 equal steps of 0.001. Tenths have the tallest ticks, hundredths the middle ones. To read a point, start at the label before it and count the small steps: 3 steps after 4.51 is 4.513. Count the other way for a point before a label. A square cut into 100 small squares is one whole; each small square is a hundredth, which is 10 thousandths. A place-value chart gives each digit its place: write the digits in order, put the point after the ones and keep every 0.", "Halfway between 4.51 and 4.52 is 4.515, five steps from each."),
  md: I("Models and fractions", "A square cut into 100 small squares is one whole. Its shaded part is a decimal and a fraction: 6 small squares are 0.06, 6/100, and also 60/1,000, because each hundredth is 10 thousandths. A square cut into 10 strips shows tenths. To show a fraction on a model, rename it with 10 or 100 as the bottom number, then shade that many parts: multiply the top and the bottom by the same number. For simplest form, divide the top and the bottom by a number that divides both. A number is between two fractions when it is greater than one and less than the other: rename them in hundredths first.", "7/8 is 875/1,000, which is 0.875."),
  dw: I("Decimals in words", "To read a decimal, read the whole number, say \"and\" for the point, then read the digits after the point as one number and name the last place: 506.072 is five hundred six and seventy-two thousandths. \"And\" is used only for the point. Without \"and\", every word is after the point: five hundred seventy-two thousandths is 0.572. To write words in digits, the last place named tells how many places come after the point: thousandths need three, so seventy-two thousandths is 072 after the point. A misread place changes the number: subtract to see how much.", "Eight and nine hundredths is 8.09, not 8.9."),
  xd: I("Expanded form of decimals", "Expanded form writes the value of each digit that is not 0: 608.059 is 600 plus 8 plus 0.05 plus 0.009. With fractions, each place after the point is a fraction: tenths are 1/10, hundredths 1/100, thousandths 1/1,000. So 608.059 is 6 times 100, plus 8 times 1, plus 5 times 1/100, plus 9 times 1/1,000. A 0 has no term, but it keeps its place in standard form. Terms can come in any order: put each digit in its own place. When a place holds 10 or more, regroup: 23 tenths are 2 ones and 3 tenths.", "800 plus 0.7 plus 0.002 is 800.702."),
  eq: I("Equivalent decimals", "Equivalent decimals name the same amount. Zeros at the end do not change a decimal: 12.4 = 12.40 = 12.400. A decimal can be named in any place: 12.4 is 124 tenths, 1,240 hundredths and 12,400 thousandths, and also 12 and 40 hundredths, or 12 4/10. A zero inside does change it: 12.04 is less than 12.4. To write a decimal in thousandths, give it three places after the point by adding zeros at the end. A fraction with 100 or 1,000 as the bottom number names the same decimal: 40/100 = 400/1,000.", "12.4 = 12.400 = 12,400 thousandths."),
  pd: I("Places in decimals", "The places mirror around the ones: tens and tenths, hundreds and hundredths. Names ending in \"th\" are after the point. The value of a digit is the digit times its place: in 830.592 the 9 is in the hundredths place, worth 0.09, and the 8 in the hundreds place, worth 800. To find a number from its digits, put each in its place and write 0 in the empty places. To add 0.01, add 1 to the hundredths; when a place reaches 10, regroup it as 1 in the place to its left. To take away from a 0, regroup 1 from the place to its left.", "0.091 plus 0.01 is 0.101: 9 plus 1 hundredths regroups."),
  cl: I("Compare on a number line", "On a number line, numbers grow to the right: the point farther right is the greater number. Between two hundredths there are 10 steps of one thousandth. Read each point from the label before it. The number closest to another is the one with the smallest distance between them. The number halfway between two numbers is at the middle: find their distance, take half of it, and add it to the smaller one. For times on a number line, the least time is farthest to the left.", "Halfway between 3.6 and 3.61 is 3.605."),
  cd: I("Compare decimals", "Line up the points and compare place by place from the left: wholes, tenths, hundredths, thousandths. The first place that differs decides. A longer decimal is not always greater: 61.3 > 61.298, because 3 tenths beat 2 tenths. Write zeros at the end so both have the same places: 61.300 and 61.298. Fractions and number names are compared after writing them as decimals: 6/10 is 0.6. The least number with three places greater than 61.29 is 61.291.", "61.3 > 61.298 > 61.289."),
  od: I("Order decimals", "To order decimals, write them with the same number of places, then compare them place by place from the left. Least to greatest starts with the least; greatest to least starts with the greatest. Fractions are written as decimals first: 3/40 is 75/1,000, which is 0.075. For race times the least time is the fastest. To fill a box in a list, try each digit and keep those that make a number between its neighbors.", "From least to greatest: 0.079, 0.097, 0.907, 0.97."),
  cg: I("Compare with models", "Each square is one whole cut into 100 small squares: each small square is one hundredth, or 10 thousandths. Count the shaded squares of each model and write the decimals. The model with more shaded squares shows the greater number. A number with thousandths, such as 0.105, is between the models for 0.1 and 0.11. The difference of two models in thousandths is 10 times the difference of their small squares. To find the model closest to a number, find each distance.", "A model with 10 squares shaded is 0.1 = 100 thousandths."),
  rd: I("Round decimals", "To round a decimal, find the place you round to and look at the digit just to its right. If it is 5 or more, add 1 to the place; if it is less than 5, keep the place. Then drop every digit after it. 70.351 rounded to the nearest tenth is 70.4; to the nearest hundredth, 70.35; to the nearest whole number, 70. When the place is 9 and you add 1, regroup: 70.96 rounded to the nearest tenth is 71.0. The numbers that round to 70.4 go from 70.35 up to, but not including, 70.45.", "70.449 rounds to 70.4; 70.45 rounds to 70.5."),
  rw: I("Word problems", "In a race the least time is the fastest; in scores or batting averages the greatest wins. Write the numbers with the same places, then compare them place by place. To estimate a total, round each price to the nearest dollar first, then add. When a time is rounded, the exact time is within half a step of it: a time of 69.8 seconds to the nearest tenth was from 69.75 up to, but not including, 69.85 seconds.", "Scores of 9.9, 9.89 and 9.899: 9.9 is the highest."),
  sq: I("Decimal patterns", "A number pattern follows a rule, such as \"add 0.008\". Find the rule by subtracting a number from the next one, and check it works for every step. Line up the points when you add or subtract: 9.98 plus 0.008 is 9.988. When 10 tenths come together, they make 1 whole. To find a missing number, add the rule to the number before it. The 8th number of a pattern is the start plus 7 steps, because the first number has no step.", "Starting at 0.001 and adding 0.008: 0.001, 0.009, 0.017."),
};

let J = 0;
const CH = (id: string, k: keyof typeof T1): GkChapter => { J++; return C(id, IM[k], noBan(IM[k], by(J, T1[k]))); };

// 1.1.3 is the owner-approved sample chapter (src/math/gen-power-of-ten.ts, data/math/g5/1.1.3.json): not built here.
export const CHAPTERS: GkChapter[] = [
  CH("1.1.1", "ev"), CH("1.1.2", "wp"), CH("1.1.4", "up"),
  CH("1.2.1", "se"), CH("1.2.2", "pv"), CH("1.2.3", "nw"),
  CH("1.3.1", "fd"), CH("1.3.2", "rp"), CH("1.3.3", "di"), CH("1.3.4", "md"), CH("1.3.5", "dw"),
  CH("1.4.1", "xd"), CH("1.4.2", "eq"), CH("1.4.3", "pd"),
  CH("1.5.1", "cl"), CH("1.5.2", "cd"), CH("1.5.3", "od"), CH("1.5.4", "cg"),
  CH("1.6.1", "rd"), CH("1.6.2", "rw"),
  CH("1.7.1", "sq"),
];
