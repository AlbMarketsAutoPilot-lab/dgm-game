// Math mode M9, Grade 6 Topic 3
// ==== Topic 3: Numeric and Algebraic Expressions (Common Core 6.EE.A.1, 6.EE.A.2a-c, 6.EE.A.3, 6.EE.A.4, 6.NS.B.4). Grade 5
// Topic 13 works out expressions with whole numbers, and Topic 17 starts powers (one or two bases, small values, a missing
// exponent) and tests x in an equation. Topic 3 goes on: powers with letters, fractions, decimals and mixed numbers, powers of
// ten with decimals of any length, prime factorizations (factor trees, with exponents), the greatest common factor and the
// least common multiple (from prime factors, backwards, in stories), sums written as products; the order of operations with
// exponents, brackets, decimals and fractions; expressions with letters: written from words and stories, their terms and
// coefficients, their value; equivalent expressions by the distributive property (expand, factor), the other properties,
// like terms, area models and strips. 3.2.5 and 3.5.3 have units: Metric (meters, centimeters, kilometers) and US (yards,
// inches, miles), each with its own numbers. Expressions are texts, worked out by src/math/g6/expr.ts. ====
import { differing, offWays } from "../distinct";
import { type GkChapter, int, pick, type Rnd, shuffled } from "../gk";
import type { IntroPart, Level, Question } from "../course";
import { alt, type Cand, cm, D, fMul, form, gcd, type Gen, I, makers, many, NB, one, type R, type RC, re, red, S, sup, type TCand, two, u, who, X } from "./shared";
import { aq, ask, dec, eqR, evq, given, how, kd, M, mk, MODES, nb, nq, po, put, pv, pw, Q6, run, SAY, slipsOf, tm, type Tm, tq, V, val, vq6, vt } from "./expr";

const rp = (b: number | string, k: number) => Array.from({ length: k }, () => b).join(` ${X} `);
const W = (n: number): R => [n, 1];
const andL = (l: (string | number)[]) => `${l.slice(0, -1).join(", ")} and ${l[l.length - 1]}`;
/** two different numbers or things */
const diff2 = (r: Rnd, lo: number, hi: number): [number, number] => re(() => { const a = int(r, lo, hi), b = int(r, lo, hi); return a !== b ? [a, b] : undefined; });
/** a small whole number found by trying: the numbers beside it, each with what it gives */
const tryq = (l: Level, q: string, n: number, says: (x: number) => string, why: string, first: Cand[] = []) =>
  nq(l, q, n, [...first, ...[n + 1, n - 1, n + 2, n - 2].filter((x) => x > 0).map((x): Cand => [x, says(x)])], why);

// ======================= 3.1.1 products with exponents =======================
const LET = [["a", "b"], ["x", "y"], ["m", "n"], ["p", "q"], ["c", "d"], ["s", "t"]];
const NOPOW = [[2, 4], [2, 8], [4, 8], [3, 9]];
const apart2 = (a: number, b: number) => !NOPOW.some((g) => g.includes(a) && g.includes(b));
const xA: Gen = (r, l) => {
  const [a, b] = re(() => { const p = diff2(r, 2, 12); return apart2(...p) ? p : undefined; }), [i, j] = diff2(r, 2, 4), t = shuffled(r, [...Array(i).fill(a), ...Array(j).fill(b)]).join(` ${X} `);
  return aq(l, form(r, `The factors are mixed up: ${t}. How is this written with exponents?`, `Which expression with exponents is equal to ${t}?`), `${pw(a, i)} ${X} ${pw(b, j)}`, shuffled(r, [[`${pw(a, j)} ${X} ${pw(b, i)}`, "The two exponents are switched."], [pw(a * b, i + j), "Different bases must stay apart."], [`${pw(a, i - 1)} ${X} ${pw(b, j)}`, `Count every factor ${a}, the first one too.`], [`${pw(a, i)} + ${pw(b, j)}`, "The factors are multiplied, not added."]] as TCand[]), `${a} is a factor ${i} times, and ${b} is a factor ${j} times.`);
};
const xB: Gen = (r, l) => {
  const k = int(r, 3, 5), fr = r() < 0.6, [t, n] = re(() => { const n = int(r, 3, 9), t = int(r, 1, n - 1); return gcd(t, n) === 1 ? [t, n] : undefined; }), b = fr ? `${t}/${n}` : dec([re(() => { const x = int(r, 2, 19); return x % 10 ? x : undefined; }), 10])!;
  return aq(l, form(r, `Write ${rp(b, k)} with an exponent.`, `Which power is equal to ${rp(b, k)}?`), fr || b.includes(".") ? pw(b, k) : `${b}${sup(k)}`, [...(fr ? [[`${t}${sup(k)}/${n}`, "The whole fraction is the factor, so put it in parentheses."] as TCand] : []), ...shuffled(r, [[pw(b, k - 1), "One factor is missing."], [`${b} ${X} ${k}`, `That is ${b} added ${k} times.`], [pw(b, k + 1), "That is one factor too many."]] as TCand[])], `The factor ${b} is there ${k} times.`);
};
const xC: Gen = (r, l) => {
  const [x, y] = pick(r, LET), c = int(r, 2, 9), [i, j] = diff2(r, 2, 4), t = [String(c), ...shuffled(r, [...Array(i).fill(x), ...Array(j).fill(y)])].join(` ${X} `);
  return aq(l, form(r, `Write ${t} in a shorter way.`, `Which expression is equal to ${t}?`), `${c}${x}${sup(i)}${y}${sup(j)}`, shuffled(r, [[`${c}${x}${sup(j)}${y}${sup(i)}`, "The two exponents are switched."], [`${c}(${x}${y})${sup(i + j)}`, "Count the factors of each letter apart."], [`${c} ${X} ${i}${x} ${X} ${j}${y}`, "A repeated factor gets an exponent, not a number in front."], [`${c}${x}${sup(i)} + ${y}${sup(j)}`, "Everything here is multiplied, nothing is added."]] as TCand[]), `${x} is a factor ${i} times, ${y} is a factor ${j} times, and ${c} is there once.`);
};
const xD: Gen = (r, l) => {
  const [c, a, b] = re(() => { const c = int(r, 2, 9), [a, b] = diff2(r, 2, 9); return c !== a && c !== b && apart2(a, b) ? [c, a, b] : undefined; }), [i, j] = diff2(r, 2, 4), e = `${c} ${X} ${pw(a, i)} ${X} ${pw(b, j)}`;
  return aq(l, form(r, `Which product is ${nb(e)} without exponents?`, `Write out ${nb(e)}. Which product do you get?`), `${c} ${X} ${rp(a, i)} ${X} ${rp(b, j)}`, shuffled(r, [[`${c} ${X} ${rp(a, j)} ${X} ${rp(b, i)}`, "The numbers of factors are switched."], [`${c} ${X} ${a} ${X} ${i} ${X} ${b} ${X} ${j}`, "An exponent is not a factor; it counts the factors."], [`${rp(c, 2)} ${X} ${rp(a, i)} ${X} ${rp(b, j)}`, `${c} has no exponent, so it is there only once.`], [`${c} ${X} ${rp(a, i)} ${X} ${rp(b, j - 1)}`, `One factor ${b} is missing.`]] as TCand[]), `${c} is there once, ${a} is there ${i} times, and ${b} is there ${j} times.`);
};
const xE: Gen = (r, l) => {
  const [b, top] = pick(r, [[2, 4], [2, 4], [3, 3], [5, 3], [10, 3]]), ks = re(() => { const k = Array.from({ length: int(r, 3, 4) }, () => int(r, 1, top)), s = k.reduce((x, y) => x + y, 0); return s > k.length + 1 && s <= 11 && k.some((x) => x !== k[0]) && k.reduce((x, y) => x * y, 1) !== s ? k : undefined; }), s = ks.reduce((x, y) => x + y, 0), big = ks.find((k) => k > 1)!;
  return tq(l, form(r, `Write ${ks.map((k) => cm(b ** k)).join(` ${X} `)} as one power of ${b}.`, `Which power of ${b} is equal to ${ks.map((k) => cm(b ** k)).join(` ${X} `)}?`), pw(b, s), [[pw(b, ks.length), `Some factors are powers themselves: ${cm(b ** big)} = ${pw(b, big)}.`], [pw(b, ks.reduce((x, y) => x * y, 1)), "Add the numbers of factors, do not multiply them."], ...shuffled(r, [[pw(b, s - 1), `Count every factor ${b} again.`], [pw(b, s + 1), `Count every factor ${b} again.`]] as TCand[])], `The factors hold ${andL(ks)} times the ${b}, and that is ${s} times.`);
};
const xF: Gen = (r, l) => {
  const [i, j] = diff2(r, 2, 4), [q, a, b] = pick(r, [[`A password has ${i} letters (26 choices each) and then ${j} digits (10 choices each).`, 26, 10], [`A license plate shows ${j} digits (10 choices each) after ${i} letters (26 choices each).`, 26, 10], [`A code has ${i} symbols (12 choices each) and then ${j} colors (7 choices each).`, 12, 7], [`A lock has ${i} wheels with 9 numbers each and ${j} wheels with 5 shapes each.`, 9, 5]] as [string, number, number][]);
  return aq(l, `${q} ${form(r, `Which expression is the number of different ${q.includes("password") ? "passwords" : q.includes("plate") ? "plates" : "codes"}?`, "Which expression counts all the possible ways?")}`, `${pw(a, i)} ${X} ${pw(b, j)}`, shuffled(r, [[`${pw(a, j)} ${X} ${pw(b, i)}`, "The two exponents are switched."], [`${a} ${X} ${i} + ${b} ${X} ${j}`, "Each place multiplies the number of ways."], [`${pw(`(${a} ${X} ${b})`, i + j)}`, "Not every place has both kinds of choices."], [`${pw(a, i)} + ${pw(b, j)}`, "Every first part goes with every second part, so multiply."]] as TCand[]), `${rp(a, i)} ways for the first part, times ${rp(b, j)} for the second part.`);
};

// ======================= 3.1.2 evaluate powers =======================
const pA: Gen = (r, l) => {
  const [b, k] = pick(r, [[2, 8], [2, 9], [2, 10], [3, 6], [4, 5], [5, 4], [6, 4], [7, 4], [8, 3], [9, 3], [11, 3], [12, 3], [20, 3], [30, 3], [10, 5], [15, 3]] as [number, number][]), v = b ** k;
  return vq6(l, ask(r, pw(b, k)), W(v), shuffled(r, [[W(b * k), SAY.pmul], [W(b ** (k - 1)), "One factor is missing."], [W(b ** (k + 1)), "That is one factor too many."], ...(k ** b < 1e6 ? [[W(k ** b), "The base and the exponent are switched."] as RC] : []), [W(2 * b ** (k - 1)), `The last factor is ${b}, not 2.`]] as RC[]), `${rp(b, k)} = ${cm(v)}.`);
};
const pB: Gen = (r, l) => {
  const i = int(r, 0, 2), b = int(r, 5, 40), c = int(r, 4, 12), k = int(r, 5, 12), e = i === 0 ? `${b}¹ + ${pw(1, k)}` : i === 1 ? `${pw(c, 2)} ${M} ${pw(1, k)}` : `${pw(1, k)} + ${pw(c, 2)}`;
  return evq(r, l, ask(r, e), e, [[W(i === 0 ? b + k : i === 1 ? c * c - k : c * c + k), `1 times itself is always 1, so ${pw(1, k)} is not ${k}.`], [W(i === 0 ? b : c * c), `${pw(1, k)} is 1, not 0.`], [W(i === 0 ? 2 : 2 * c + (i === 1 ? -1 : 1)), i === 0 ? `${b}¹ is ${b}: one factor ${b}.` : `${pw(c, 2)} is ${c} ${X} ${c}.`]]);
};
const pC: Gen = (r, l) => {
  const [w, t, n] = re(() => { const n = int(r, 2, 6), t = int(r, 1, n - 1); return gcd(t, n) === 1 ? [int(r, 1, 4), t, n] : undefined; }), k = w < 3 && n < 4 && r() < 0.35 ? 3 : 2, b = `${w}${NB}${t}/${n}`, f: R = [w * n + t, n], v: R = [f[0] ** k, n ** k];
  return vq6(l, ask(r, pw(b, k)), v, [[[w ** k * n ** k + t ** k, n ** k], "The whole number and the fraction cannot be multiplied apart."], ...shuffled(r, [[[f[0] * k, n], SAY.pmul], [[w ** k * n + t, n], "The fraction is part of the base too."], [[w * n ** k + t ** k, n ** k], `The ${w} is part of the base too.`]] as RC[])], `${b} = ${f[0]}/${n}, and ${rp(`${f[0]}/${n}`, k)} = ${S(v)}.`, "f");
};
const pD: Gen = (r, l) => {
  const [b, k] = pick(r, [["1.2", 3], ["0.3", 4], ["0.05", 2], ["0.12", 2], ["1.5", 3], ["0.02", 3], ["1.1", 3], ["0.4", 4], ["2.5", 2], ["0.2", 5], ["0.07", 2], ["1.4", 2], ["0.15", 2], ["0.03", 3]] as [string, number][]), v = val(pw(b, k));
  return vq6(l, ask(r, pw(b, k)), v, shuffled(r, [[[v[0] * 10, v[1]], "The product needs one more decimal place."], [[v[0], v[1] * 10], "That has one decimal place too many."], [red(fMul(pv(b), W(k))), SAY.pmul], [[v[0] * 100, v[1]], "Count the decimal places of all factors."]] as RC[]), `${rp(b, k)} = ${dec(v)}.`, "d");
};
const BSM = ["1/2", "1/3", "2/3", "3/4", "0.1", "0.3", "0.4", "0.6", "0.9", "1/4", "3/5"];
const pE: Gen = (r, l) => {
  const fl = (v: R) => v[0] / v[1], ls = re(() => { const b = pick(r, BSM), [i, j] = diff2(r, 2, 4), c = pick(r, BSM), d = pick(r, BSM), x = [pw(b, i), pw(b, j), pw(c, int(r, 2, 3)), pw(d, int(r, 2, 3))], v = x.map((e) => fl(V(e))).sort((p, q) => p - q); return v.every((p, q) => q === 0 || p - v[q - 1] > 0.02) ? x : undefined; }), max = r() < 0.5, s = [...ls].sort((p, q) => (fl(V(q)) - fl(V(p))) * (max ? 1 : -1));
  const tx = (e: string) => { const v = V(e), d = dec(v); return d && d.length < 7 ? `${e} = ${d}` : `${e} is about ${fl(v).toFixed(3)}`; };
  return tq(l, form(r, `Which of these powers has the ${max ? "greatest" : "least"} value?`, `All four bases are less than 1. Which power is the ${max ? "greatest" : "least"}?`), s[0], shuffled(r, s.slice(1)).map((e): TCand => [e, `${tx(e)}.`]), `${tx(s[0])}. When a base is less than 1, each new factor makes the power smaller.`);
};
const pF1: Gen = (r, l) => {
  const b = int(r, 3, 12), i = int(r, 3, 9), k = int(r, 2, 3), v = b ** k;
  return nq(l, form(r, `${pw(b, i + k)} is how many times ${pw(b, i)}?`, `${pw(b, i)} is multiplied by a number, and the product is ${pw(b, i + k)}. What is this number?`), v, [[k, `There are ${k} more factors ${b}, so multiply them.`], [b * k, `The ${k} more factors ${b} are multiplied, not added.`], [b, `There are ${k} more factors, not only one.`], [b ** (k + 1), `There are only ${k} more factors.`], [i * k, "The exponents only count the factors."]], `${pw(b, i + k)} has ${k} more factors ${b}: ${rp(b, k)} = ${cm(v)}.`);
};
const pF2: Gen = (r, l) => {
  const [b, k] = pick(r, [[3, 7], [4, 6], [5, 5], [6, 5], [7, 4], [8, 4], [9, 4], [3, 8], [2, 11], [2, 12]] as [number, number][]), v = b ** k, up = r() < 0.6, a = up ? v * b : v / b;
  return nq(l, form(r, `${pw(b, k)} = ${cm(v)}. Use this to find ${pw(b, up ? k + 1 : k - 1)}.`, `You know that ${pw(b, k)} is ${cm(v)}. How much is ${pw(b, up ? k + 1 : k - 1)}?`), a, up ? [[v + b, "One more factor multiplies; it does not add."], [v * (k + 1), `Multiply by the base ${b}, not by the exponent.`], [v * 2, `Multiply by ${b}, not by 2.`], [v / b, "That is one factor less, not one more."]] : [[v - b, "One factor less divides; it does not subtract."], [v * b, "That is one factor more, not one less."], [v / b / b, "That is two factors less."], [v / b + b, "Divide only; nothing is added."]], up ? `${cm(v)} ${X} ${b} = ${cm(a)}.` : `${cm(v)} ${D} ${b} = ${cm(a)}.`);
};

// ======================= 3.1.3 decimals and powers of ten =======================
const T10 = (k: number): R => (k < 0 ? [1, 10 ** -k] : [10 ** k, 1]);
/** a decimal with p places that does not end in 0, times 10^k */
const dn = (r: Rnd, lo: number, hi: number, p: number): R => [re(() => { const x = int(r, lo, hi); return x % 10 ? x : undefined; }), 10 ** p];
const sf = (v: R, k: number): R => red(fMul(v, T10(k)));
const places = (k: number) => `${k} ${k === 1 ? "place" : "places"}`;
const tA: Gen = (r, l) => {
  const p = int(r, 3, 5), k = int(r, 2, 4), a = dn(r, 1001, 98999, p), v = sf(a, k), t = dec(a)!;
  return vq6(l, form(r, `What is ${t}${NB}${X}${NB}${pw(10, k)}?`, `Multiply: ${t}${NB}${X}${NB}${pw(10, k)}. What is the product?`), v, shuffled(r, [[sf(v, -1), `The digits must move ${places(k)}, not ${k - 1}.`], [sf(v, 1), `The digits must move ${places(k)}, not ${k + 1}.`], [red(fMul(a, W(10 * k))), `${pw(10, k)} is ${cm(10 ** k)}, not ${10 * k}.`], [sf(a, -k), "That is divided, not multiplied."]] as RC[]), `${pw(10, k)} = ${cm(10 ** k)}, so every digit moves ${places(k)} to the left: ${dec(v)}.`, "d");
};
const tB: Gen = (r, l) => {
  const p = int(r, 4, 6), a = dn(r, 11, 999, p), k = int(r, 2, p), v = dec(sf(a, k))!, t = dec(a)!;
  return tryq(l, form(r, `${t}${NB}${X}${NB}10ⁿ${NB}=${NB}${v}. What is the exponent n?`, `Find n so that ${t}${NB}${X}${NB}10ⁿ is equal to ${v}.`), k, (x) => `${t} ${X} ${pw(10, x)} = ${dec(sf(a, x))}.`, `Every digit moves ${places(k)}, so ${t} ${X} ${pw(10, k)} = ${v}.`);
};
const tC: Gen = (r, l) => {
  const k = int(r, 2, 4), a = dn(r, 11, 9999, int(r, 3, 4)), v = sf(a, k), t = dec(v)!;
  return vq6(l, form(r, `___${NB}${X}${NB}${pw(10, k)}${NB}=${NB}${t}. What is the missing number?`, `A number times ${pw(10, k)} is ${t}. What is the number?`), a, [[sf(v, k), `Divide by ${pw(10, k)}, do not multiply.`], ...shuffled(r, [[sf(a, 1), `The digits must move ${places(k)}, not ${k - 1}.`], [sf(a, -1), `The digits must move ${places(k)}, not ${k + 1}.`], [sf(a, 2), "The decimal point is two places too far to the right."]] as RC[])], `${t} ${D} ${cm(10 ** k)} = ${dec(a)}.`, "d");
};
const tD: Gen = (r, l) => {
  const n = re(() => { const x = int(r, 101, 989); return x % 10 ? x : undefined; }), z = int(r, 1, 2), N = n * 10 ** z, p = shuffled(r, [1, 2, 3, 4]), at = (p: number, k: number) => `${dec([n, 10 ** p])} ${X} ${pw(10, k)}`, V = (d: number) => dec(sf([n, 1], z + d));
  return tq(l, form(r, `Which expression is equal to ${cm(N)}?`, `Only one of these is equal to ${cm(N)}. Which one?`), at(p[0], p[0] + z), shuffled(r, [-1, 1, 2]).map((d, i): TCand => [at(p[i + 1], p[i + 1] + z + d), `Its value is ${V(d)}, not ${cm(N)}.`]), `The decimal point moves ${p[0] + z} places to the right: ${cm(N)}.`);
};
const tE: Gen = (r, l) => {
  const [e, a, b, i, j] = re(() => { const [i, j] = diff2(r, 2, 5), a = int(r, 11, 98), b = int(r, 11, 98); return a % 10 && b % 10 && Math.abs(i - j) < 3 ? [`${dec([a, 10])} ${X} ${pw(10, i)} + ${dec([b, 10])} ${X} ${pw(10, j)}`, a, b, i, j] as const : undefined; });
  return evq(r, l, form(r, `Find the sum: ${nb(e)}.`, `Evaluate ${nb(e)}. What do you get?`), e, [[red([(a + b) * 10 ** Math.max(i, j), 10]), "The powers of ten are different, so you cannot add the decimals first."], [red([(a + b) * 10 ** Math.min(i, j), 10]), "The powers of ten are different, so you cannot add the decimals first."]]);
};
const tF: Gen = (r, l) => {
  const j = int(r, 3, 6), [a, b] = re(() => { const a = int(r, 11, 58), b = int(r, 21, 98); return a % 10 && b % 10 && a * 10 > b ? [a, b] : undefined; }), A = `${dec([a, 10])}${NB}${X}${NB}${pw(10, j + 1)}`, B = `${dec([b, 10])}${NB}${X}${NB}${pw(10, j)}`, e = `${A} ${M} ${B}`, [p, q] = two(r);
  return evq(r, l, form(r, `One city has ${A} people, another one has ${B}. How many more people live in the first city?`, `${p}'s video has ${A} views, and ${q}'s video has ${B}. How many more views does ${p}'s video have?`, `A library has ${A} books, and a school has ${B}. How many more books does the library have?`), e, [...(a > b ? [[red([(a - b) * 10 ** (j + 1), 10]), "The powers of ten are different, so you cannot subtract the decimals first."] as RC] : [[red([(b - a) * 10 ** j, 10]), "The powers of ten are different, so you cannot subtract the decimals first."] as RC]), [red([a * 10 ** j - b * 10 ** (j - 1), 10]), "Every digit must move one more place."]]);
};

// ======================= 3.1.4 missing exponent or base =======================
const bA: Gen = (r, l) => {
  const [b, k] = pick(r, [[2, 8], [2, 9], [2, 10], [3, 6], [3, 7], [4, 5], [4, 6], [5, 5], [6, 4], [6, 5], [7, 4], [8, 4], [9, 4], [10, 7], [10, 8], [11, 3], [12, 3], [20, 3], [2, 11]] as [number, number][]), v = b ** k;
  return tryq(l, form(r, `Find the exponent n: ${b}ⁿ${NB}=${NB}${cm(v)}.`, `${cm(v)} is a power of ${b}. What is the exponent?`), k, (x) => `${pw(b, x)} = ${cm(b ** x)}.`, `${rp(b, k)} = ${cm(v)}.`);
};
const bB: Gen = (r, l) => {
  const [b, k] = pick(r, [["0.4", 3], ["1.2", 2], ["0.5", 3], ["1.1", 2], ["0.7", 2], ["0.3", 3], ["0.2", 4], ["1.5", 2], ["0.6", 3], ["0.09", 2], ["1.3", 2], ["0.8", 2], ["0.05", 2], ["2.5", 2]] as [string, number][]), v = val(pw(b, k)), x = pv(b);
  return vq6(l, form(r, `Find the base n: ${pw("n", k)}${NB}=${NB}${dec(v)}.`, `A decimal used as a factor ${k} times gives ${dec(v)}. What is the decimal?`), x, shuffled(r, [[sf(x, -1), `${rp(dec(sf(x, -1))!, 2)} = ${dec(V(pw(dec(sf(x, -1))!, 2)))}, so the decimal point is in the wrong place.`], [sf(x, 1), "The decimal point is in the wrong place: this number is too great."], ...(dec([v[0], v[1] * k]) ? [[red([v[0], v[1] * k]), `That is ${dec(v)} ${D} ${k}.`] as RC] : []), [red([v[0], v[1]]), "That is the power, not its base."]] as RC[]), `${rp(b, k)} = ${dec(v)}.`, "d");
};
const bC: Gen = (r, l) => {
  const k = r() < 0.7 ? 2 : 3, n = k === 2 ? int(r, 5, 15) : int(r, 3, 7), plus = r() < 0.6, a = int(r, 6, plus ? 40 : 20), p = n ** k, v = plus ? p + a : p - a, s = plus ? "+" : M;
  if (v < 1) return bC(r, l);
  return tryq(l, form(r, `Find the base n: ${pw("n", k)}${NB}${s}${NB}${a}${NB}=${NB}${cm(v)}.`, `${pw("n", k)}${NB}${s}${NB}${a}${NB}=${NB}${cm(v)}. What is the value of n?`), n, (x) => (plus || x ** k > a ? `${pw(x, k)} ${s} ${a} = ${cm(plus ? x ** k + a : x ** k - a)}.` : `${pw(x, k)} is only ${x ** k}, less than ${a}.`), `${cm(v)} ${plus ? M : "+"} ${a} = ${cm(p)}, and ${cm(p)} = ${pw(n, k)}.`, [[p, `That is ${pw("n", k)}, not n.`], ...(p % k === 0 ? [[p / k, `${pw("n", k)} is not ${k} ${X} n.`] as Cand] : [])]);
};
const bD: Gen = (r, l) => {
  const base = r() < 0.4, [m, c, d] = pick(r, [[9, 3, 2], [27, 3, 3], [25, 5, 2], [49, 7, 2], [36, 6, 2], [100, 10, 2]] as [number, number, number][]);
  if (base) { const n = re(() => { const n = int(r, 3, 12); return n !== c ? n : undefined; }), v = n * n * m; return tryq(l, form(r, `Find the base n: ${pw("n", 2)}${NB}${X}${NB}${pw(c, d)}${NB}=${NB}${cm(v)}.`, `${pw("n", 2)}${NB}${X}${NB}${pw(c, d)}${NB}=${NB}${cm(v)}. What is the value of n?`), n, (x) => `${pw(x, 2)} ${X} ${pw(c, d)} = ${cm(x * x * m)}.`, `${cm(v)} ${D} ${m} = ${n * n}, and ${n * n} = ${pw(n, 2)}.`, [[n * n, `That is ${pw("n", 2)}, not n.`]]); }
  const b = re(() => { const b = pick(r, [2, 2, 3, 4, 5]); return b !== c ? b : undefined; }), n = int(r, 2, b === 2 ? 6 : 4), v = b ** n * m;
  return tryq(l, form(r, `Find the exponent n: ${b}ⁿ${NB}${X}${NB}${pw(c, d)}${NB}=${NB}${cm(v)}.`, `${b}ⁿ${NB}${X}${NB}${pw(c, d)}${NB}=${NB}${cm(v)}. What is the value of n?`), n, (x) => `${pw(b, x)} ${X} ${pw(c, d)} = ${cm(b ** x * m)}.`, `${cm(v)} ${D} ${m} = ${b ** n}, and ${b ** n} = ${pw(b, n)}.`, [[b ** n, `That is ${b}ⁿ, not n.`]]);
};
const bE: Gen = (r, l) => {
  const [a, b, m] = pick(r, [[4, 2, 2], [8, 2, 3], [9, 3, 2], [16, 2, 4], [25, 5, 2], [27, 3, 3], [100, 10, 2], [1000, 10, 3]]), i = int(r, 2, 3), n = int(r, 1, 5), k = m * i + n;
  return tryq(l, form(r, `Find the exponent n: ${cm(a)}${sup(i)}${NB}${X}${NB}${b}ⁿ${NB}=${NB}${pw(b, k)}.`, `${cm(a)}${sup(i)}${NB}${X}${NB}${b}ⁿ${NB}=${NB}${pw(b, k)}. What is the value of n?`), n, (x) => `Then there are ${m * i + x} factors ${b}, not ${k}.`, `${cm(a)} = ${pw(b, m)}, so ${cm(a)}${sup(i)} has ${m * i} factors ${b}. ${n} more ${n === 1 ? "makes" : "make"} ${k}.`, [[k - i, `${cm(a)}${sup(i)} has more than ${i} factors ${b}: ${cm(a)} = ${pw(b, m)}.`], [m * i, `That is how many factors ${b} are in ${cm(a)}${sup(i)}.`]]);
};
const bF: Gen = (r, l) => {
  if (r() < 0.5) { const k = int(r, 2, 3), n = k === 2 ? int(r, 11, 30) : int(r, 4, 12), lo = Math.floor(((n - 1) ** k + 2 * n ** k) / 30) * 10, hi = Math.ceil((2 * n ** k + (n + 1) ** k) / 30) * 10; if (lo <= (n - 1) ** k || hi >= (n + 1) ** k || lo >= n ** k || hi <= n ** k) return bF(r, l); return tryq(l, form(r, `n is a whole number, and ${pw("n", k)} is between ${cm(lo)} and ${cm(hi)}. What is n?`, `Find the whole number n for which ${pw("n", k)} lies between ${cm(lo)} and ${cm(hi)}.`), n, (x) => `${pw(x, k)} = ${cm(x ** k)}, which is too ${x > n ? "great" : "small"}.`, `${pw(n, k)} = ${cm(n ** k)}.`, [[Math.round((lo + hi) / 2 / k), `${pw("n", k)} is not ${k} ${X} n.`]]); }
  const b = int(r, 2, 7), k = int(r, b < 4 ? 5 : 3, b === 2 ? 10 : b === 3 ? 7 : 5), N = re(() => { const x = int(r, b ** (k - 1) + 1, b ** k - 1); return x > 100 ? Math.floor(x / 10) * 10 : x; }); if (N < b ** (k - 1)) return bF(r, l);
  return tryq(l, form(r, `What is the least whole number n for which ${b}ⁿ is greater than ${cm(N)}?`, `A number starts at 1 and is multiplied by ${b} again and again. After how many steps is it greater than ${cm(N)} for the first time?`), k, (x) => (x < k ? `${pw(b, x)} = ${cm(b ** x)}, which is not greater than ${cm(N)}.` : `${pw(b, x - 1)} is already greater than ${cm(N)}.`), `${pw(b, k - 1)} = ${cm(b ** (k - 1))} is not enough, but ${pw(b, k)} = ${cm(b ** k)}.`);
};

// ======================= 3.2.1 prime factorization =======================
const primesOf = (n: number): number[] => { const o: number[] = []; for (let p = 2; n > 1; p++) while (n % p === 0) { o.push(p); n /= p; } return o; };
const prod = (l: number[]) => l.reduce((a, b) => a * b, 1), join = (l: number[]) => [...l].sort((a, b) => a - b).join(` ${X} `);
const uniq = <T>(l: T[]) => [...new Set(l)];
const lcm = (a: number, b: number) => (a / gcd(a, b)) * b;
const isP = (n: number) => primesOf(n).length === 1;
/** a random list of primes, sorted */
const pl = (r: Rnd, n: number, from = [2, 2, 2, 3, 3, 5, 7, 11]) => Array.from({ length: n }, () => pick(r, from)).sort((a, b) => a - b);
const merge = (l: number[], i: number, j: number) => [...l.filter((_, k) => k !== i && k !== j), l[i] * l[j]];
const fA: Gen = (r, l) => {
  const p = re(() => { const p = pl(r, int(r, 4, 5)), n = prod(p); return n >= 60 && n <= 700 && uniq(p).length > 1 ? p : undefined; }), n = prod(p), z = p.length - 1;
  const all = [2, 3, 5, 7, 11], put = (i: number, x: number) => [...p.slice(0, i), x, ...p.slice(i + 1)].sort((a, b) => a - b), swap = (i: number) => put(i, pick(r, all.filter((x) => x !== p[i]))), m = merge(swap(0), 1, 2).sort((a, b) => a - b), c = m.find((x) => !isP(x))!;
  const no: [number[], string][] = [[p.slice(1), ""], [swap(z), ""], [m, `${c} is not a prime number, and `], [swap(1), ""], [[...p, 2].sort((a, b) => a - b), ""]];
  return tq(l, form(r, `Which is the prime factorization of ${n}?`, `${n} is written as a product of prime numbers. Which product is it?`), join(p), differing(join(p), no.map(([f, t]): TCand => { const s = `${t}the product is ${cm(prod(f))}, not ${n}.`; return [join(f), s[0].toUpperCase() + s.slice(1)]; }), ([o]) => o).slice(0, 3), `All factors are prime numbers, and their product is ${n}.`);
};
const fB: Gen = (r, l) => {
  const p = re(() => { const p = shuffled(r, pl(r, 4, [2, 2, 3, 3, 5, 7])); return p[0] * p[1] !== p[2] * p[3] && prod(p) >= 60 ? p : undefined; }), a = p[0] * p[1], b = p[2] * p[3], n = a * b, all = [n, a, b, ...p], k = pick(r, [0, 1, 2, 3, 4, 5, 6].filter((i) => all[i] > 2)), v = all[k], t = all.map((x, i) => (i === k ? "?" : String(x)));
  const pic = { kind: "tree" as const, nodes: t.map((x, i): [string, number, number] => [x, [150, 75, 225, 40, 110, 190, 260][i], [0, 1, 1, 2, 2, 2, 2][i]]), links: [[0, 1], [0, 2], [1, 3], [1, 4], [2, 5], [2, 6]] as [number, number][] };
  const up = k < 3 ? 0 : k < 5 ? a : b, sib = k > 2 ? up / v : 0;
  const c: Cand[] = k === 0 ? [[a + b, "Multiply the two numbers below, do not add them."], [n / p[0], `One factor ${p[0]} is missing.`], [n * p[0], `There is one factor ${p[0]} too many.`], [prod(uniq(p)), "Use every prime number at the bottom."]] : k < 3 ? [[k === 1 ? p[0] + p[1] : p[2] + p[3], "Multiply the two numbers below, do not add them."], [n - (k === 1 ? b : a), "Divide the number above, do not subtract."], [k === 1 ? b : a, "That is the number beside it."], [2 * v, "That is twice as much."]] : [[up - sib, "Divide the number above, do not subtract."], [up, "That is the number above."], [sib, "That is the number beside it."], [up * sib, "Divide by the number beside it, do not multiply."]];
  return nq(l, form(r, `This factor tree breaks a number into prime factors. What is the missing number?`, `In a factor tree, each number is the product of the two numbers below it. What number is missing?`), v, shuffled(r, c), k === 0 ? `${a} ${X} ${b} = ${n}.` : k < 3 ? `${k === 1 ? `${p[0]} ${X} ${p[1]}` : `${p[2]} ${X} ${p[3]}`} = ${v}.` : `${up} ${D} ${sib} = ${v}.`, 1, { pic });
};
const fC: Gen = (r, l) => {
  const p = re(() => { const p = pl(r, 5), n = prod(p); return n >= 150 && n <= 1500 && uniq(p).length > 1 ? p : undefined; }), n = prod(p);
  return nq(l, form(r, `The prime factorization of a number is ${join(p)}. What is the number?`, `What number has the prime factorization ${join(p)}?`), n, [[prod(uniq(p)), "Every prime number counts, the repeated ones too."], [p.reduce((a, b) => a + b, 0), "That adds the factors."], [n / p[0], `One factor ${p[0]} is missing.`], [n * p[0], `There is one factor ${p[0]} too many.`], [n / p[4], `The factor ${p[4]} is missing.`]], `Multiply step by step: ${p[0]} ${X} ${p[1]} = ${p[0] * p[1]}, then ${p[0] * p[1]} ${X} ${p[2]} = ${p[0] * p[1] * p[2]}, and so on. The last product is ${cm(n)}.`);
};
const fD: Gen = (r, l) => {
  const p = re(() => { const p = pl(r, int(r, 4, 6), [2, 2, 3, 3, 5, 7, 11, 13]), n = prod(p), d = uniq(p).length; return n >= 90 && n <= 1800 && d > 1 && p.length > d + 1 ? p : undefined; }), n = prod(p), d = uniq(p);
  if (r() < 0.5) return nq(l, form(r, `How many different prime numbers are factors of ${cm(n)}?`, `Write ${cm(n)} as a product of primes. How many different primes are in it?`), d.length, [[p.length, "A repeated prime number counts only once here."], [d.length + 1, "1 is not a prime number."], [d.length - 1, "One prime factor is missing."]], `${cm(n)} = ${join(p)}, and the different primes are ${andL(d)}.`);
  const g = d[d.length - 1];
  return nq(l, form(r, `What is the greatest prime factor of ${cm(n)}?`, `Break ${cm(n)} into prime factors. What is the greatest one?`), g, [[g * d[0], `${g * d[0]} is a factor, but not a prime number.`], [d[d.length - 2], `${g} is a greater prime factor.`], [n / d[0], `${cm(n / d[0])} is a factor, but not a prime number.`], [d[0], "That is the least prime factor."]], `${cm(n)} = ${join(p)}.`);
};
const fE: Gen = (r, l) => {
  const p = pl(r, 3, [2, 2, 3, 3, 5]), q = pick(r, [11, 13, 17, 19, 23, 29, 31, 37, 41, 43]), k = prod(p), n = k * q;
  return nq(l, form(r, `${join(p)} ${X} p = ${cm(n)}, and p is a prime number. What is p?`, `The prime factorization of ${cm(n)} is ${join(p)} ${X} p. What is the prime number p?`), q, shuffled(r, [[q * p[0], `That leaves out one factor ${p[0]}.`], [q * p[2], `That leaves out the factor ${p[2]}.`], [q + 2, `${k} ${X} ${q + 2} = ${cm(k * (q + 2))}.`], [q - 2, `${k} ${X} ${q - 2} = ${cm(k * (q - 2))}.`], [k, `That is ${join(p)}.`]] as Cand[]), `${join(p)} = ${k}, and ${cm(n)} ${D} ${k} = ${q}.`);
};
const fF: Gen = (r, l) => {
  const p = re(() => { const p = pl(r, 5, [2, 2, 3, 3, 5, 7]); return uniq(p).length > 2 ? p : undefined; }), n = prod(p), cnt = (q: number) => p.filter((x) => x === q).length;
  const good = uniq(re(() => { const g = Array.from({ length: 12 }, () => prod(p.filter(() => r() < 0.5))).filter((x) => x > 5 && x < n && !isP(x)); return uniq(g).length > 2 ? g : undefined; })).slice(0, 3);
  const q = pick(r, uniq(p).filter((q) => cnt(q) < 3)), o = pick(r, uniq(p)), bad = q ** (cnt(q) + 1) * (o !== q && r() < 0.6 ? o : 1);
  return tq(l, form(r, `N = ${join(p)}. Which number is NOT a factor of N?`, `A number has the prime factorization ${join(p)}. Which of these is NOT a factor of it?`), cm(bad), good.map((g): TCand => [cm(g), `${g} = ${join(primesOf(g))}, and all of these factors are in the number.`]), `${bad} = ${join(primesOf(bad))} needs ${cnt(q) + 1} times the ${q}, but the number has only ${cnt(q)}.`);
};

// ======================= 3.2.2 greatest common factor =======================
const cop = (r: Rnd, lo: number, hi: number): [number, number] => re(() => { const [a, b] = diff2(r, lo, hi); return gcd(a, b) === 1 ? [a, b] : undefined; });
const divs = (n: number) => Array.from({ length: n }, (_, i) => i + 1).filter((d) => n % d === 0);
const below = (g: number) => { const d = divs(g); return d[d.length - 2]; };
const gA: Gen = (r, l) => {
  const g = pick(r, [6, 8, 9, 10, 12, 14, 15, 16, 18, 20, 21, 24]), [a, b] = cop(r, 2, 9), A = g * a, B = g * b, sm = below(g);
  return nq(l, form(r, `What is the greatest common factor of ${A} and ${B}?`, `Find the GCF of ${A} and ${B}.`), g, [[sm, `${sm} is a common factor, but not the greatest one.`], [Math.abs(A - B), `That is the difference; it does not go into both numbers.`], [lcm(A, B), "That is the least common multiple."], [2 * g, `${2 * g} does not go into both numbers.`], [Math.min(A, B), `${Math.min(A, B)} does not go into ${Math.max(A, B)}.`]].filter(([x]) => !(A % (x as number) === 0 && B % (x as number) === 0 && x !== sm)) as Cand[], `${A} = ${g} ${X} ${a} and ${B} = ${g} ${X} ${b}, and ${a} and ${b} have no common factor but 1.`);
};
const shared2 = (r: Rnd) => re(() => { const c = pl(r, 2, [2, 2, 3, 3, 5]), [x, y] = [pl(r, 2, [2, 3, 5, 7]), pl(r, 2, [2, 3, 5, 7, 11])]; return gcd(prod(x), prod(y)) === 1 ? { c, A: [...c, ...x].sort((a, b) => a - b), B: [...c, ...y].sort((a, b) => a - b) } : undefined; });
const gB: Gen = (r, l) => {
  const { c, A, B } = shared2(r), g = prod(c), a = prod(A), b = prod(B);
  return nq(l, form(r, `A = ${join(A)} and B = ${join(B)}. What is the greatest common factor of A and B?`, `Two numbers have the prime factorizations ${join(A)} and ${join(B)}. What is their GCF?`), g, [[lcm(a, b), "That is the least common multiple."], [Math.max(...c), `The numbers share more than one prime factor.`], [Math.min(...c), `The numbers share more than one prime factor.`], [c[0] + c[1], "Multiply the shared factors, do not add them."], [g * 2, `A factor 2 too many is taken.`], [prod(uniq([...A, ...B])), "Take only the prime factors that both numbers have."]], `Both numbers have ${join(c)}, and that is ${g}.`);
};
const gC: Gen = (r, l) => {
  const g = int(r, 4, 16), [a, b, c] = re(() => { const x = [int(r, 2, 9), int(r, 2, 9), int(r, 2, 9)]; return uniq(x).length === 3 && gcd(gcd(x[0], x[1]), x[2]) === 1 && gcd(x[0], x[1]) > 1 ? shuffled(r, x) : undefined; }), N = [a, b, c].map((x) => x * g), pg = [gcd(N[0], N[1]), gcd(N[1], N[2]), gcd(N[0], N[2])], w = pg.findIndex((x) => x > g), left = [2, 0, 1][w];
  return nq(l, form(r, `What is the greatest common factor of ${andL(N)}?`, `Find the greatest number that goes into ${andL(N)} without a remainder.`), g, [[pg[w], `${pg[w]} does not go into ${N[left]}.`], [below(g), `${below(g)} is a common factor, but not the greatest one.`], [Math.min(...N), `${Math.min(...N)} does not go into all three numbers.`], [2 * g, `${2 * g} does not go into all three numbers.`], [lcm(lcm(N[0], N[1]), N[2]), "That is the least common multiple."]].filter(([x]) => x === below(g) || N.some((n) => n % (x as number))) as Cand[], `${N.map((n, i) => `${n} = ${g} ${X} ${[a, b, c][i]}`).join(", ")}, and nothing greater goes into all three.`);
};
const pairT = (a: number, b: number) => `${a} and ${b}`;
const gD: Gen = (r, l) => {
  const g = pick(r, [6, 8, 9, 10, 12, 14, 15, 16, 18]), [a, b] = cop(r, 2, 7), sm = below(g);
  const mkp = (h: number) => { const [x, y] = cop(r, 2, 7); return [h * x, h * y]; }, c = [mkp(2 * g), mkp(sm), mkp(sm > 3 ? pick(r, divs(g).filter((d) => d > 1 && d < g)) : 3 * g)];
  return tq(l, form(r, `Which two numbers have the greatest common factor ${g}?`, `The GCF of two numbers is ${g}. Which pair can it be?`), pairT(g * a, g * b), [...c, mkp(3 * g), mkp(sm)].map(([x, y]): TCand => [pairT(x, y), `Their greatest common factor is ${gcd(x, y)}.`]), `${g * a} = ${g} ${X} ${a} and ${g * b} = ${g} ${X} ${b}.`);
};
const gE: Gen = (r, l) => {
  const g = int(r, 4, 15), a = int(r, 2, 6), A = g * a, k = re(() => { const k = int(r, 2, 9); return gcd(k, a) === 1 && k !== a ? k : undefined; }), w = re(() => { const w = uniq([A * int(r, 2, 3), below(g) * int(r, 2, 9), below(g) * int(r, 5, 12), g * a + pick(r, [-1, 1]) * int(r, 1, 6), int(r, g + 1, 9 * g), a * int(r, 2, 12)]).filter((x) => gcd(x, A) !== g && x > g); return w.length > 2 ? w : undefined; });
  return tq(l, form(r, `The greatest common factor of ${A} and n is ${g}. Which number can n be?`, `${g} is the GCF of ${A} and another number. Which number can it be?`), String(g * k), shuffled(r, w).map((x): TCand => [String(x), `The greatest common factor of ${A} and ${x} is ${gcd(A, x)}.`]), `${A} = ${g} ${X} ${a} and ${g * k} = ${g} ${X} ${k}.`);
};
const gF: Gen = (r, l) => {
  const g = int(r, 4, 14), m = int(r, 7, 13), [a, b] = re(() => { const a = int(r, 2, m - 2); return gcd(a, m - a) === 1 && a !== m - a ? [a, m - a] : undefined; }), sum = g * m;
  const w = re(() => { const z = [1, 2, 3, 4, 5].map(() => int(r, 5, sum - 5)).filter((x) => x * 2 !== sum && gcd(x, sum - x) !== g), k = [...z.filter((x) => gcd(x, sum - x) > 1), ...z.filter((x) => gcd(x, sum - x) === 1)]; return uniq(k.map((x) => Math.min(x, sum - x))).length > 1 ? uniq(k.map((x) => Math.min(x, sum - x))) : undefined; }), s = (x: number, y: number) => pairT(Math.min(x, y), Math.max(x, y));
  const [c, d] = re(() => { const p = cop(r, 2, 11); return p[0] + p[1] !== m ? p : undefined; });
  return tq(l, form(r, `Two numbers have the greatest common factor ${g} and the sum ${sum}. Which numbers can they be?`, `The GCF of two numbers is ${g}, and together they are ${sum}. Which pair fits?`), s(g * a, g * b), shuffled(r, [...w.slice(0, 2).map((x): TCand => [s(x, sum - x), `The sum is right, but the greatest common factor is ${gcd(x, sum - x)}.`]), [s(g * c, g * d), `The greatest common factor is right, but the sum is ${g * (c + d)}.`]] as TCand[]), `${g} ${X} ${a} + ${g} ${X} ${b} = ${sum}, and ${a} and ${b} have no common factor but 1.`);
};

// ======================= 3.2.3 least common multiple =======================
const lA: Gen = (r, l) => {
  const [a, b] = re(() => { const [a, b] = diff2(r, 6, 24), m = lcm(a, b); return gcd(a, b) > 1 && a % b && b % a && m <= 240 ? [a, b] : undefined; }), m = lcm(a, b);
  return nq(l, form(r, `What is the least common multiple of ${a} and ${b}?`, `Find the LCM of ${a} and ${b}.`), m, [[a * b, `${a * b} is a common multiple, but not the least one.`], [gcd(a, b), "That is the greatest common factor."], [2 * m, `${2 * m} is a common multiple, but not the least one.`], [a + b, "That adds the two numbers."], [m - Math.min(a, b), `${m - Math.min(a, b)} is not a multiple of both numbers.`]], `${m} = ${a} ${X} ${m / a} = ${b} ${X} ${m / b}, and no lesser number works.`);
};
const lB: Gen = (r, l) => {
  const { c, A, B } = re(() => { const s = shared2(r); return lcm(prod(s.A), prod(s.B)) <= 4000 ? s : undefined; }), a = prod(A), b = prod(B), m = lcm(a, b);
  return nq(l, form(r, `A = ${join(A)} and B = ${join(B)}. What is the least common multiple of A and B?`, `Two numbers have the prime factorizations ${join(A)} and ${join(B)}. What is their LCM?`), m, [[prod(c), "That is the greatest common factor."], [m * c[0], `The shared factor ${c[0]} is counted twice.`], [m * prod(c), "The shared factors are counted twice."], [m / c[1], `One factor ${c[1]} is missing.`], [prod(uniq([...A, ...B])), "Take each prime as often as it is in the number that has more of it."]], `Take each prime as often as it is in the number that has more of it: ${join(primesOf(m))} = ${cm(m)}.`);
};
const lC: Gen = (r, l) => {
  const N = re(() => { const x = [int(r, 4, 20), int(r, 4, 20), int(r, 4, 20)], m = lcm(lcm(x[0], x[1]), x[2]); return uniq(x).length === 3 && m <= 360 && m > lcm(x[0], x[1]) && m < prod(x) && !x.includes(m) && lcm(x[0], x[1]) > Math.max(x[0], x[1]) ? x : undefined; }), m2 = lcm(N[0], N[1]), m = lcm(m2, N[2]);
  return nq(l, form(r, `What is the least common multiple of ${andL(N)}?`, `Find the least number that is a multiple of ${andL(N)}.`), m, [[m2, `${m2} is not a multiple of ${N[2]}.`], [prod(N), "That is a common multiple, but not the least one."], [2 * m, `${2 * m} is a common multiple, but not the least one.`], [N[0] + N[1] + N[2], "That adds the three numbers."], [m2 * N[2], `${m2} and ${N[2]} have a common factor, so there is a lesser one.`]].filter(([x]) => x !== m) as Cand[], `The LCM of ${N[0]} and ${N[1]} is ${m2}, and the LCM of ${m2} and ${N[2]} is ${m}.`);
};
const lD: Gen = (r, l) => {
  const m = pick(r, [24, 30, 36, 40, 42, 48, 60, 72, 84, 90]), dv = divs(m).filter((d) => d > 3 && d < m), [a, b] = re(() => { const a = pick(r, dv), b = pick(r, dv); return a < b && lcm(a, b) === m ? [a, b] : undefined; });
  const w = re(() => { const w = [1, 2, 3].map(() => { const a = pick(r, dv), b = r() < 0.6 ? pick(r, dv) : int(r, 4, 24); return [Math.min(a, b), Math.max(a, b)]; }); return w.every(([x, y]) => x !== y && lcm(x, y) !== m) && uniq(w.map(String)).length === 3 ? w : undefined; });
  return tq(l, form(r, `Which two numbers have the least common multiple ${m}?`, `The LCM of two numbers is ${m}. Which pair can it be?`), pairT(a, b), w.map(([x, y]): TCand => [pairT(x, y), `Their least common multiple is ${lcm(x, y)}.`]), `${m} = ${a} ${X} ${m / a} = ${b} ${X} ${m / b}, and no lesser number works.`);
};
const lE: Gen = (r, l) => {
  const [a, n, m] = re(() => { const a = int(r, 6, 20), n = int(r, 5, 40), m = lcm(a, n); return m > a && m <= 180 && n < m && n !== a && gcd(a, n) > 1 ? [a, n, m] : undefined; });
  const w = re(() => { const w = uniq([pick(r, divs(a)), pick(r, divs(m)), pick(r, divs(m)), m / a, 2 * m, n * 2, n + a, pick(r, divs(m)) * 2]).filter((x) => x > 2 && x !== a && lcm(a, x) !== m); return w.length > 2 ? w : undefined; });
  return tq(l, form(r, `The least common multiple of ${a} and n is ${m}. Which number can n be?`, `${m} is the LCM of ${a} and another number. Which number can it be?`), String(n), shuffled(r, w).map((x): TCand => [String(x), `The least common multiple of ${a} and ${x} is ${lcm(a, x)}.`]), `${m} = ${a} ${X} ${m / a} = ${n} ${X} ${m / n}, and no lesser number works.`);
};
const lF: Gen = (r, l) => {
  const g = int(r, 3, 15), [x, y] = cop(r, 2, 9), a = g * x, b = g * y, m = g * x * y;
  return nq(l, form(r, `Two numbers have the GCF ${g} and the LCM ${m}. One of them is ${a}. What is the other number?`, `The greatest common factor of ${a} and n is ${g}, and their least common multiple is ${m}. What is n?`), b, [[m / a, `${m} ${D} ${a} is only the part that ${a} does not have; multiply by ${g} too.`], [m / g, `That is ${m} ${D} ${g}, but its GCF with ${a} or their LCM is not right.`], [m - a, "Subtracting does not lead to a factor."], [2 * b, `The LCM of ${a} and ${2 * b} is ${lcm(a, 2 * b)}.`], [a + g, `The LCM of ${a} and ${a + g} is ${lcm(a, a + g)}.`]].filter(([z]) => !(gcd(a, z as number) === g && lcm(a, z as number) === m)) as Cand[], `${m} ${D} ${a} = ${y}, and ${y} ${X} ${g} = ${b}.`);
};

// ======================= 3.2.4 prime factorization with exponents =======================
type Fx = [number, number][];
const fx = (f: Fx) => f.filter(([, k]) => k > 0).map(([p, k]) => (k === 1 ? `${p}` : pw(p, k))).join(` ${X} `) || "1";
const fv = (f: Fx) => f.reduce((a, [p, k]) => a * p ** k, 1);
const rfx = (r: Rnd, lo: number, hi: number, ps = [2, 3, 5, 7]): Fx => re(() => { const f = shuffled(r, ps).slice(0, 3).sort((a, b) => a - b).map((p): [number, number] => [p, p > 4 ? int(r, 1, 2) : int(r, 1, 4)]), v = fv(f); return v >= lo && v <= hi && uniq(f.map((x) => x[1])).length > 1 ? f : undefined; });
const hA: Gen = (r, l) => {
  const f = rfx(r, 100, 1800), n = fv(f), [i, j] = f[0][1] !== f[1][1] ? [0, 1] : [1, 2], k = f.findIndex((x) => x[1] > 1);
  const sw = f.map(([p, e], m): [number, number] => [p, m === i ? f[j][1] : m === j ? f[i][1] : e]), less = f.map(([p, e], m): [number, number] => [p, m === k ? e - 1 : e]), sq = f[k][0] ** 2, rest: Fx = f.map(([p, e], m): [number, number] => [p, m === k ? e - 2 : e]);
  return tq(l, form(r, `Which is the prime factorization of ${cm(n)}, written with exponents?`, `Write ${cm(n)} as a product of powers of primes. Which product is it?`), fx(f), shuffled(r, [[fx(sw), "Two exponents are switched."], [fx(less), `Count every factor ${f[k][0]} again: that product is only ${cm(fv(less))}.`], [`${sq} ${X} ${fx(rest)}`, `${sq} is not a prime number.`], [fx(f.map(([p, e], m): [number, number] => [p, m === (k ? 0 : 1) ? e + 1 : e])), "That has one factor too many."]] as TCand[]), `${cm(n)} = ${join(primesOf(n))}.`);
};
const hB: Gen = (r, l) => {
  const e = fx(rfx(r, 90, 2000));
  return evq(r, l, form(r, `What number has the prime factorization ${nb(e)}?`, `The prime factorization of a number is ${nb(e)}. What is the number?`), e, [[W(prod(uniq(primesOf(val(e)[0])))), "The exponents were left out."]]);
};
const hC: Gen = (r, l) => {
  const f = re(() => { const f = rfx(r, 200, 5000), k = f.findIndex((x) => x[1] > 1); return k >= 0 ? f : undefined; }), n = fv(f), i = pick(r, f.map((x, m) => (x[1] > 1 ? m : -1)).filter((m) => m >= 0)), [p, k] = f[i], t = f.map(([q, e], m) => (m === i ? `${q}ⁿ` : e === 1 ? `${q}` : pw(q, e))).join(` ${X} `), o = n / p ** k;
  return tryq(l, form(r, `The prime factorization of ${cm(n)} is ${nb(t)}. What is the exponent n?`, `${cm(n)} = ${nb(t)}. How many times is ${p} a factor of ${cm(n)}?`), k, (x) => `Then the product is ${cm(o * p ** x)}.`, `${cm(n)} ${D} ${o} = ${p ** k}, and ${p ** k} = ${pw(p, k)}.`, [[p ** k, `That is ${p}ⁿ, not n.`]]);
};
const hD: Gen = (r, l) => {
  const ps = shuffled(r, [2, 3, 5, 7]).slice(0, 3).sort((a, b) => a - b), [A, B] = re(() => { const g = () => ps.map((p): [number, number] => [p, int(r, 0, p < 5 ? 4 : 2)]), a = g(), b = g(); return a.every(([, e], i) => e + b[i][1] > 0) && a.filter(([, e], i) => e !== b[i][1]).length > 1 && a.filter(([, e], i) => Math.min(e, b[i][1]) > 0).length > 1 && a.some(([, e], i) => e > b[i][1]) && a.some(([, e], i) => e < b[i][1]) ? [a, b] : undefined; });
  const f = (h: (a: number, b: number) => number): Fx => ps.map((p, i) => [p, h(A[i][1], B[i][1])]), lo = fx(f(Math.min)), hi = fx(f(Math.max)), add = fx(f((a, b) => a + b)), g = r() < 0.5, nm = g ? "greatest common factor" : "least common multiple";
  return aq(l, form(r, `A = ${fx(A)} and B = ${fx(B)}. Which is the ${nm} of A and B?`, `Which product is the ${g ? "GCF" : "LCM"} of ${fx(A)} and ${fx(B)}?`), g ? lo : hi, [[g ? hi : lo, `That is the ${g ? "least common multiple" : "greatest common factor"}.`], ...shuffled(r, [[add, "That multiplies the two numbers."], [fx(A), "That is A itself."], [fx(B), "That is B itself."], [ps.filter((_, i) => A[i][1] && B[i][1]).join(` ${X} `), "The exponents matter too."]] as TCand[])], g ? "Take the primes that both numbers have, each with its lesser exponent." : "Take every prime of the two numbers, each with its greater exponent.");
};
const hE: Gen = (r, l) => {
  const A = rfx(r, 30, 4000), B = re(() => { const b = A.map(([p, e]): [number, number] => [p, e + int(r, 0, 2)]), q = fv(b) / fv(A); return q > 5 && q <= 100 && !isP(q) && b.filter(([, e], i) => e !== A[i][1]).length > 1 ? b : undefined; }), d = B.map(([p, e], i): [number, number] => [p, e - A[i][1]]), v = fv(d);
  return nq(l, form(r, `A = ${fx(A)} and B = ${fx(B)}. B is how many times A?`, `By what number do you multiply ${fx(A)} to get ${fx(B)}?`), v, [[d.reduce((a, [, k]) => a + k, 0), "That only counts the new factors; multiply them."], [d.reduce((a, [p, k]) => a + p * k, 0), "Multiply the new factors, do not add them."], ...uniq(primesOf(v)).map((p): Cand => [v / p, `One new factor ${p} is missing.`]), ...uniq(primesOf(v)).map((p): Cand => [v * p, `There is one factor ${p} too many.`])], `The new number has these extra prime factors: ${join(primesOf(v))}. That makes ${v}.`);
};
const hF: Gen = (r, l) => {
  const f = re(() => { const f = rfx(r, 24, 3000), o = f.filter(([, k]) => k % 2); return o.length && o.length < 4 ? f : undefined; }), odd = f.filter(([, k]) => k % 2).map(([p]) => p), v = prod(odd), n = fv(f);
  return nq(l, form(r, `N = ${fx(f)}. What is the least number you can multiply N by to get a square number?`, `A number is ${fx(f)}. By what least number must it be multiplied so that all exponents are even?`), v, [[n, "That gives a square number, but a lesser number works too."], ...shuffled(r, [[prod(f.map((x) => x[0])), "Only primes with an odd exponent need one more factor."], ...(odd.length > 1 ? odd.map((p): Cand => [p, `The other ${odd.length > 2 ? "primes" : "prime"} with an odd exponent ${odd.length > 2 ? "need" : "needs"} a factor too.`]) : []), ...f.filter(([p]) => !odd.includes(p)).map(([p]): Cand => [v * p, `The exponent of ${p} is already even.`]), [v * 4, "That gives a square number too, but a lesser number works."], [odd.reduce((a, b) => a + b, 0), "Multiply the missing factors, do not add them."]] as Cand[])], `In a square number every exponent is even. Here the ${odd.length > 1 ? `exponents of ${andL(odd)} are` : `exponent of ${odd[0]} is`} odd.`);
};

// ======================= 3.2.5 word problems with GCF and LCM (units) =======================
const SETS = [["pens", "notebooks", "gift bags", "bag"], ["apples", "cookies", "snack boxes", "box"], ["roses", "tulips", "bunches", "bunch"], ["red beads", "white beads", "bracelets", "bracelet"], ["soccer balls", "ropes", "sports sets", "set"]];
const jA: Gen = (r, l) => {
  const g = pick(r, [6, 8, 9, 12, 14, 15, 16, 18]), [a, b] = cop(r, 2, 8), [p, q, s, one1] = pick(r, SETS), A = g * a, B = g * b, n = who(r);
  return nq(l, form(r, `${n} has ${A} ${p} and ${B} ${q}. All ${s} must be the same, and nothing may be left over. What is the greatest number of ${s}?`, `${A} ${p} and ${B} ${q} are packed into ${s}. Each ${one1} gets the same, and nothing is left. How many ${s} can ${n} make at most?`), g, [[lcm(A, B), "That is the least common multiple; you cannot make more sets than there are things."], [below(g), `${below(g)} works too, but more are possible.`], [Math.abs(A - B), "That is the difference; it does not go into both numbers."], [a + b, `That is how many things are in one ${one1}.`], [2 * g, `${2 * g} does not go into both numbers.`]], `The greatest common factor of ${A} and ${B} is ${g}.`);
};
const jB: Gen = (r, l) => {
  const [a, b] = re(() => { const [a, b] = diff2(r, 6, 30); return gcd(a, b) > 1 && a % b && b % a && lcm(a, b) <= 240 ? [a, b] : undefined; }), m = lcm(a, b), len = r() < 0.4, k = u("kilometers", "miles"), c: Cand[] = [[a * b, "That works too, but it happens earlier."], [gcd(a, b), "That is the greatest common factor."], [a + b, "That adds the two numbers; it is not a multiple of both."], [2 * m, "That is the second time."], [m - Math.min(a, b), `That is not a multiple of both ${a} and ${b}.`]], w = `The least common multiple of ${a} and ${b} is ${m}.`;
  if (len) { const [x, y] = [u(a, a), u(b, b)]; return nq(l, form(r, `Along a road there is a rest stop every ${x} ${k} and a gas station every ${y} ${k}. Both are at the start. After how many ${k} are both at the same place again?`, `On a bike route, a sign stands every ${x} ${k} and a bench every ${y} ${k}, and both are at the start. How many ${k} is it to the next place with both?`), m, c, w); }
  return nq(l, form(r, `A red light blinks every ${a} seconds, and a green one every ${b} seconds. They blink together now. In how many seconds do they blink together again?`, `One bus leaves every ${a} minutes, and another one every ${b} minutes. Both leave now. In how many minutes do both leave together again?`), m, c, w);
};
const jC: Gen = (r, l) => {
  const g = pick(r, [6, 8, 9, 12, 14, 15, 16, 18, 20]), [a, b] = cop(r, 4, 9), [p, q, s, one1] = pick(r, SETS), A = g * a, B = g * b, n = who(r);
  return nq(l, form(r, `${n} packs ${A} ${p} and ${B} ${q} into as many equal ${s} as possible, with nothing left over. How many ${p} are in each ${one1}?`, `${A} ${p} and ${B} ${q} make the greatest possible number of equal ${s}. How many ${p} does one ${one1} get?`), a, [[g, `That is the number of ${s}.`], [b, `That is the number of ${q} in one ${one1}.`], [a + b, `That counts the ${q} too.`], [2 * a, `That is with only ${g / 2} ${s}; more are possible.`], [A - B, "Subtracting does not help here."]].filter(([x]) => (x as number) > 0 && ((x as number) !== 2 * a || g % 2 === 0)) as Cand[], `The greatest common factor is ${g}, so there are ${g} ${s}. ${A} ${D} ${g} = ${a}.`);
};
const jD: Gen = (r, l) => {
  const g = u(pick(r, [12, 14, 15, 16, 18, 24, 25]), pick(r, [6, 7, 8, 9, 10, 11, 13])), [a, b] = cop(r, 3, 9), A = g * a, B = g * b, cu = u("centimeters", "inches"), pcs = r() < 0.6, n = who(r), th = pick(r, ["ribbons", "boards", "wires"]);
  return nq(l, pcs ? form(r, `${n} has two ${th}: ${A} ${cu} and ${B} ${cu} long. ${n} cuts both into equal pieces, as long as possible, with nothing left over. How many pieces are there in all?`, `Two ${th} are ${A} ${cu} and ${B} ${cu} long. They are cut into equal pieces, as long as possible, and nothing is left. How many pieces are there in all?`) : form(r, `Two ${th} are ${A} ${cu} and ${B} ${cu} long. ${n} cuts both into equal pieces with nothing left over. How many ${cu} long can each piece be at most?`, `A floor is ${A} ${cu} long and ${B} ${cu} wide. Equal square tiles cover it, and none is cut. How many ${cu} long is one side of the largest tile that fits?`), pcs ? a + b : g, pcs ? [[g, "That is the length of one piece."], [a, "That counts only the pieces of the first one."], [b, "That counts only the pieces of the second one."], [a * b, "Add the pieces of both, do not multiply."], [2 * (a + b), "The pieces can be twice as long."]] : [[below(g), `${below(g)} works too, but a greater length is possible.`], [Math.abs(A - B), "That is the difference; it does not go into both lengths."], [a + b, "That is a number of pieces, not a length."], [2 * g, `${2 * g} does not go into both lengths.`], [Math.min(A, B), `${Math.min(A, B)} does not go into ${Math.max(A, B)}.`]], pcs ? `Each piece is ${g} ${cu} long: ${A} ${D} ${g} = ${a} and ${B} ${D} ${g} = ${b} pieces.` : `The greatest common factor of ${A} and ${B} is ${g}.`);
};
const PACKS = [["rolls", "hot dogs"], ["paper plates", "paper cups"], ["pencils", "erasers"], ["envelopes", "stamps"], ["bolts", "nuts"]];
const jE: Gen = (r, l) => {
  const [a, b] = re(() => { const [a, b] = diff2(r, 6, 24); return gcd(a, b) > 1 && a % b && b % a && lcm(a, b) <= 240 && lcm(a, b) > 3 * a ? [a, b] : undefined; }), m = lcm(a, b), [p, q] = pick(r, PACKS), n = who(r), k = m / a;
  return nq(l, form(r, `${p[0].toUpperCase() + p.slice(1)} come in packs of ${a}, and ${q} in packs of ${b}. ${n} wants the same number of each. What is the least number of packs of ${p} that ${n} can buy?`, `${n} buys ${p} in packs of ${a} and ${q} in packs of ${b}, to have equally many of both. How many packs of ${p} are needed at least?`), k, [[m / b, `That is the number of packs of ${q}.`], [m, `That is the number of ${p}, not of packs.`], [b, `That works too, but fewer packs are possible.`], [k + m / b, `That counts the packs of ${q} too.`], [2 * k, "Half as many packs are enough."], [gcd(a, b), `That is the greatest common factor of ${a} and ${b}, not a number of packs.`], [Math.abs(a - b), "That only subtracts the numbers in the packs."]], `The least common multiple of ${a} and ${b} is ${m}, and ${m} ${D} ${a} = ${k}.`);
};
const clock = (t: number) => { const h = Math.floor(t / 60) % 12 || 12; return `${h}:${String(t % 60).padStart(2, "0")}${NB}${t % 1440 < 720 ? "a.m." : "p.m."}`; };
const jF: Gen = (r, l) => {
  const [a, b] = re(() => { const a = pick(r, [6, 8, 9, 10, 12, 15, 16, 18, 20, 24, 25]), b = pick(r, [10, 12, 14, 15, 18, 20, 24, 30, 35, 36, 40]), m = lcm(a, b); return gcd(a, b) > 1 && a % b && b % a && m > 60 && m <= 200 ? [a, b] : undefined; }), m = lcm(a, b), t = int(r, 84, 200) * 5, o = (x: number, s: string): TCand => [clock(t + x), s];
  return tq(l, form(r, `Two trams leave together at ${clock(t)} One leaves every ${a} minutes, the other one every ${b} minutes. When do they next leave together?`, `At ${clock(t)} two machines beep together. One beeps every ${a} minutes, the other one every ${b} minutes. When is the next time they beep together?`), clock(t + m), [...shuffled(r, [o(a * b, `That is after ${a * b} minutes, but it happens earlier.`), o(a + b, `That is after ${a + b} minutes, which is not a multiple of both.`), o(gcd(a, b), `${gcd(a, b)} is the greatest common factor, not a common multiple.`)]), o(m + 60, "That is one hour too late.")], `The least common multiple of ${a} and ${b} is ${m}. ${m} minutes are ${Math.floor(m / 60)} ${m < 120 ? "hour" : "hours"}${m % 60 ? ` and ${m % 60} minutes` : ""}.`);
};

// ======================= 3.2.6 sums as products =======================
const gsum = (r: Rnd, lo = 6, hi = 24, top = 11) => { const g = int(r, lo, hi), [a, b] = cop(r, 2, top); return { g, a, b, A: g * a, B: g * b }; };
const kA: Gen = (r, l) => {
  const { g, a, b, A, B } = re(() => { const x = gsum(r); return !isP(x.g) ? x : undefined; }), d = below(g), k = g / d;
  return tq(l, form(r, `Write ${A} + ${B} as a product with the greatest common factor in front. Which is right?`, `Which product is equal to ${A} + ${B} and has the GCF of ${A} and ${B} in front?`), `${g}(${a} + ${b})`, shuffled(r, [[`${d}(${k * a} + ${k * b})`, `The value is right, but ${d} is not the greatest common factor.`], [`${g}(${a} + ${B})`, `${B} must be divided by ${g} too.`], [`${g}(${A} + ${B})`, `Both numbers must be divided by ${g}.`], [`${g}(${a} ${X} ${b})`, "A sum stays a sum in the parentheses."]] as TCand[]), `${g} ${X} ${a} = ${A} and ${g} ${X} ${b} = ${B}.`);
};
const kB: Gen = (r, l) => {
  const { g, a, b, A, B } = re(() => { const x = gsum(r); return x.A > x.B || r() < 0.4 ? x : undefined; }), minus = A > B && r() < 0.6, s = minus ? M : "+";
  return nq(l, form(r, `${A} ${s} ${B} = ${g}(${a} ${s} ___). What is the missing number?`, `What number makes this true? ${g}(${a} ${s} ___) = ${A} ${s} ${B}`), b, [[B, `${B} must be divided by ${g} too.`], [B - g, "Divide, do not subtract."], [a, `${a} belongs to ${A}.`], [b + 1, `${g} ${X} ${b + 1} = ${g * (b + 1)}, not ${B}.`], [b - 1, `${g} ${X} ${b - 1} = ${g * (b - 1)}, not ${B}.`]], `${B} ${D} ${g} = ${b}.`);
};
const kC: Gen = (r, l) => {
  const { g, a, b, A, B } = gsum(r, 6, 28);
  return nq(l, form(r, `${A} + ${B} = ___(${a} + ${b}). What number belongs in front?`, `What number makes this true? ___(${a} + ${b}) = ${A} + ${B}`), g, [[A + B, `That is the whole sum; divide it by ${a + b}.`], [A - a, "Divide, do not subtract."], [2 * g, `${2 * g} ${X} ${a} = ${2 * g * a}, not ${A}.`], [g - 1, `${g - 1} ${X} ${a} = ${(g - 1) * a}, not ${A}.`], [g + 1, `${g + 1} ${X} ${a} = ${(g + 1) * a}, not ${A}.`]], `${A} ${D} ${a} = ${g} and ${B} ${D} ${b} = ${g}.`);
};
const kD: Gen = (r, l) => {
  const g = pick(r, [12, 16, 18, 20, 24, 28, 30]), [a, b] = cop(r, 2, 9), A = g * a, B = g * b, ds = shuffled(r, divs(g).filter((d) => d > 1)), ok = ds.slice(0, 3).map((d) => `${d}(${A / d} + ${B / d})`), [d, e] = ds;
  const bad: TCand[] = [[`${e}(${A / e} + ${B / d})`, `${e} ${X} ${B / d} = ${(e * B) / d}, not ${B}.`], ...offWays(r, ok, (o, v) => `${o} is ${v}, but ${A} + ${B} = ${A + B}.`)];
  return tq(l, form(r, `Which expression is equal to ${A} + ${B}?`, `Only one of these is equal to ${A} + ${B}. Which one?`), ok[0], differing(ok[0], bad, ([o]) => o).slice(0, 3), `${d} ${X} ${A / d} = ${A} and ${d} ${X} ${B / d} = ${B}.`);
};
const kE: Gen = (r, l) => {
  const g = pick(r, [6, 8, 9, 10, 12, 14, 15, 16, 18]), x = re(() => { const x = [int(r, 2, 9), int(r, 2, 9), int(r, 2, 9)]; return uniq(x).length === 3 && gcd(gcd(x[0], x[1]), x[2]) === 1 ? x : undefined; }), N = x.map((y) => g * y), d = below(g), k = g / d, t = (c: number, p: number[]) => `${c}(${p.join(" + ")})`;
  return tq(l, form(r, `Factor ${N.join(" + ")} with the greatest common factor in front. Which is right?`, `Which product is equal to ${N.join(" + ")} and has the GCF of all three numbers in front?`), t(g, x), shuffled(r, [[t(d, x.map((y) => y * k)), `The value is right, but ${d} is not the greatest common factor.`], [t(g, [x[0], x[1], N[2]]), `${N[2]} must be divided by ${g} too.`], [t(g, [x[0], x[1]]), `The third number, ${N[2]}, is left out.`], [t(3 * g, x), `Take the common factor ${g} once, not once for each number.`]] as TCand[]), `${g} ${X} ${x[0]} = ${N[0]}, ${g} ${X} ${x[1]} = ${N[1]}, and ${g} ${X} ${x[2]} = ${N[2]}.`);
};
const kF: Gen = (r, l) => {
  const { g, a, b, A, B } = re(() => { const x = gsum(r, 6, 18, 9); return !isP(x.g) ? x : undefined; }), d = below(g), [q, t] = pick(r, [[`A choir has ${A} girls and ${B} boys. They stand in as many equal rows as possible, with equally many girls in every row.`, "(rows) times (singers in one row)"], [`${A} oak trees and ${B} pine trees are planted in as many equal rows as possible, each with equally many oaks.`, "(rows) times (trees in one row)"], [`A shop puts ${A} green and ${B} black tea bags into as many equal boxes as possible, with nothing left over.`, "(boxes) times (tea bags in one box)"]]);
  return tq(l, `${q} Which expression shows ${t}?`, `${g}(${a} + ${b})`, shuffled(r, [[`${d}(${(g / d) * a} + ${(g / d) * b})`, `That fits ${d}, but ${g} is possible too, and it is greater.`], [`${a + b}(${g} + ${g})`, "The two numbers are mixed up."], [`${g}(${A} + ${B})`, `${A} and ${B} are the numbers in all, not in one group.`], [`${a}(${g} + ${b})`, `The common factor ${g} belongs in front.`]] as TCand[]), `The greatest common factor of ${A} and ${B} is ${g}: ${A} = ${g} ${X} ${a} and ${B} = ${g} ${X} ${b}.`);
};

// ======================= 3.3.1 expressions with or without parentheses =======================
const n1 = (r: Rnd, a: number, b: number) => () => int(r, a, b);
const mA: Gen = (r, l) => {
  const e = pick(r, [() => mk("A + B × C²", { A: n1(r, 5, 60), B: n1(r, 2, 9), C: n1(r, 2, 9) }), () => mk("A × B² − C", { A: n1(r, 2, 8), B: n1(r, 3, 9), C: n1(r, 5, 60) }), () => mk("A² + B × C", { A: n1(r, 3, 12), B: n1(r, 3, 9), C: n1(r, 4, 12) }), () => mk("A − B² ÷ C", { A: n1(r, 20, 60), B: n1(r, 4, 9), C: n1(r, 2, 9) }, (_, n) => n.B !== n.C)])();
  return evq(r, l, ask(r, e), e);
};
const mB: Gen = (r, l) => {
  const e = pick(r, [() => mk("A × (B + C)²", { A: n1(r, 2, 6), B: n1(r, 1, 6), C: n1(r, 1, 6) }), () => mk("(A − B)² + C", { A: n1(r, 9, 25), B: n1(r, 2, 16), C: n1(r, 5, 60) }, (x) => x.m[0][0] > 2 && x.m[0][0] < 13), () => mk("A − (B + C)²", { A: n1(r, 60, 180), B: n1(r, 1, 6), C: n1(r, 2, 6) })])();
  return evq(r, l, ask(r, e), e);
};
/** what an operation or a power does, as a first step */
const stepT = (s: string) => s.split(" = ")[0];
const mC: Gen = (r, l) => {
  const [e, w] = pick(r, [() => { const e = mk("A − B × (C + D)²", { A: n1(r, 150, 400), B: n1(r, 2, 5), C: n1(r, 1, 5), D: n1(r, 2, 5) }), t = e.match(/\d+/g)!; return [e, [[`${t[0]} ${M} ${t[1]}`, "Subtracting comes last here."], [`${t[1]} ${X} ${t[2]}`, "The parentheses come before multiplying."], [`${t[3]}²`, "The exponent belongs to the whole parentheses, so work inside them first."]]]; }, () => { const e = mk("A + B² ÷ C", { A: n1(r, 11, 60), B: n1(r, 4, 9), C: n1(r, 2, 9) }, (_, n) => n.B !== n.C), t = e.match(/\d+/g)!; return [e, [[`${t[0]} + ${t[1]}`, "Adding comes last here."], [`${t[1]} ${D} ${t[2]}`, "The power comes before dividing."], [`${t[1]} ${X} 2`, `${pw(t[1], 2)} is ${t[1]} ${X} ${t[1]}.`]]]; }, () => { const e = mk("(A − B × C) × D²", { A: n1(r, 30, 90), B: n1(r, 3, 6), C: n1(r, 2, 5), D: n1(r, 2, 5) }, (_, n) => n.C !== n.D && n.B !== n.D), t = e.match(/\d+/g)!; return [e, [[`${t[0]} ${M} ${t[1]}`, "Multiply before you subtract, in parentheses too."], [`${t[2]} ${X} ${t[3]}`, "Finish the parentheses first."], [`${t[3]} ${X} 2`, `${pw(t[3], 2)} is ${t[3]} ${X} ${t[3]}.`]]]; }])() as [string, TCand[]];
  return tq(l, form(r, `What do you work out first in ${nb(e)}?`, `Which step comes first in ${nb(e)}?`), stepT(run(e)!.s[0]), shuffled(r, w), `${how(e)}`);
};
const mD: Gen = (r, l) => {
  const [a, b] = re(() => { const a = int(r, 2, 9), b = int(r, 2, 7); return a !== b ? [a, b] : undefined; }), i = int(r, 0, 1), c = int(r, 2, 5), [p, q] = i === 0 ? [`(${a} + ${b})²`, `${a} + ${b}²`] : [`(${c} ${X} ${b})²`, `${c} ${X} ${b}²`], v = val(p)[0] - val(q)[0];
  return nq(l, form(r, `How much greater is ${nb(p)} than ${nb(q)}?`, `What is the difference between ${nb(p)} and ${nb(q)}?`), v, shuffled(r, [[val(p)[0], `That is ${p}; now subtract ${q}.`], [val(q)[0], `That is ${q} only.`], [val(p)[0] + val(q)[0], "That adds the two values."], ...(i === 0 ? [[b * b, `(${a} + ${b})² is not ${a} + ${b} + ${b}².`] as Cand] : [[val(p)[0] - c * b * 2, "A square is not 2 times the number."] as Cand])] as Cand[]), `${p} = ${cm(val(p)[0])} and ${q} = ${val(q)[0]}.`);
};
const mE: Gen = (r, l) => {
  const e = pick(r, [() => mk("A² + B × (C − D)² ÷ E", { A: n1(r, 3, 9), B: n1(r, 2, 9), C: n1(r, 8, 15), D: n1(r, 2, 7), E: n1(r, 2, 9) }), () => mk("(A + B)² ÷ C − D × E", { A: n1(r, 3, 9), B: n1(r, 3, 9), C: n1(r, 2, 4), D: n1(r, 2, 5), E: n1(r, 2, 5) }), () => mk("A × B² − (C + D) × E", { A: n1(r, 3, 7), B: n1(r, 4, 8), C: n1(r, 2, 9), D: n1(r, 2, 9), E: n1(r, 2, 6) })])();
  return evq(r, l, form(r, `Find the value of ${e}.`, `Evaluate ${e}. What do you get?`), e);
};
const mF: Gen = (r, l) => {
  const n = int(r, 4, 9), a = int(r, 2, 6), c = int(r, 5, 40), i = int(r, 0, 1), k = int(r, 2, 9), [t, v] = i === 0 ? [`${c} + ${a} ${X} n²`, c + a * n * n] : [`(n + ${k})² ${M} ${a}`, (n + k) ** 2 - a], f = (x: number) => (i === 0 ? c + a * x * x : (x + k) ** 2 - a);
  return tryq(l, form(r, `${nb(t)}${NB}=${NB}${v}, and n is a whole number. What is n?`, `Find the whole number n for which ${nb(t)}${NB}=${NB}${v}.`), n, (x) => `${put(t, { n: String(x) })} = ${f(x)}.`, `${put(t, { n: String(n) })} = ${v}.`, [i === 0 ? [n * n, "That is n², not n."] : [n + k, `That is the whole sum n + ${k}.`]]);
};

// ======================= 3.3.2 parentheses and brackets =======================
const nA: Gen = (r, l) => {
  const g = { A: n1(r, 2, 9), B: n1(r, 20, 60), C: n1(r, 3, 12), D: n1(r, 2, 9) }, [e, ins] = pick(r, [() => { const e = mk("A × [B − (C + D)]", g); return [e, /\[(.+)\]/.exec(e)![1]]; }, () => { const e = mk("[B + C × D] − A", g); return [e, /\[(.+)\]/.exec(e)![1]]; }, () => { const e = mk("A + [B − C² ÷ D]", { ...g, C: n1(r, 4, 9), B: n1(r, 30, 60) }, (_, n) => n.C !== n.D); return [e, /\[(.+)\]/.exec(e)![1]]; }])() as [string, string];
  return evq(r, l, form(r, `What is the value inside the brackets in ${nb(e)}?`, `Look at ${nb(e)}. How much is the part in the brackets?`), ins, [[val(e), "That is the value of the whole expression."]]);
};
const nB: Gen = (r, l) => {
  const e = pick(r, [() => mk("A × [B − (C + D)]", { A: n1(r, 2, 9), B: n1(r, 20, 50), C: n1(r, 3, 12), D: n1(r, 2, 9) }), () => mk("[A + (B − C)] × D", { A: n1(r, 4, 20), B: n1(r, 10, 30), C: n1(r, 2, 9), D: n1(r, 2, 9) }), () => mk("A − [B − (C − D)]", { A: n1(r, 40, 90), B: n1(r, 20, 35), C: n1(r, 10, 19), D: n1(r, 2, 9) })])();
  return evq(r, l, ask(r, e), e);
};
const nC: Gen = (r, l) => {
  const e = pick(r, [() => mk("[A² − (B + C)] × D", { A: n1(r, 5, 9), B: n1(r, 3, 12), C: n1(r, 3, 12), D: n1(r, 2, 5) }), () => mk("A × [(B − C)² + D]", { A: n1(r, 2, 6), B: n1(r, 7, 14), C: n1(r, 2, 8), D: n1(r, 3, 20) }, (x) => x.m[0][0] > 2), () => mk("A + [B × (C + D)²]", { A: n1(r, 5, 50), B: n1(r, 2, 4), C: n1(r, 1, 5), D: n1(r, 2, 5) })])();
  return evq(r, l, ask(r, e), e);
};
const nD: Gen = (r, l) => {
  const e = pick(r, [() => mk("[A + (B − C) × D] ÷ E", { A: n1(r, 5, 40), B: n1(r, 9, 20), C: n1(r, 2, 8), D: n1(r, 2, 8), E: n1(r, 2, 9) }), () => mk("[(A + B) × C − D] ÷ E", { A: n1(r, 3, 12), B: n1(r, 3, 12), C: n1(r, 2, 8), D: n1(r, 4, 30), E: n1(r, 2, 9) }), () => mk("A ÷ [B − (C + D)]", { A: n1(r, 36, 120), B: n1(r, 14, 30), C: n1(r, 2, 9), D: n1(r, 2, 9) }, (x) => x.m[1][0] > 2)])();
  return evq(r, l, ask(r, e), e);
};
const nE: Gen = (r, l) => {
  const a = int(r, 2, 8), b = int(r, 3, 12), c = int(r, 2, 9), n = b + c + int(r, 2, 15), i = int(r, 0, 1), d = int(r, 2, 6), m = int(r, d + 2, d + 8);
  const [t, x, v, f] = i === 0 ? [`${a} ${X} [n ${M} (${b} + ${c})]`, n, a * (n - b - c), (z: number) => a * (z - b - c)] : [`[(n ${M} ${d})² + ${b}] ${X} ${a}`, m, ((m - d) ** 2 + b) * a, (z: number) => ((z - d) ** 2 + b) * a];
  return tryq(l, form(r, `${nb(t)}${NB}=${NB}${v}, and n is greater than ${i ? d : b + c}. What is n?`, `What whole number n makes this true? ${nb(t)}${NB}=${NB}${v}${i ? ` (n is greater than ${d})` : ""}`), x, (z) => (z > (i ? d : b + c) ? `Then the value is ${f(z)}, not ${v}.` : `n must be greater than ${i ? d : b + c}.`), i ? `${v} ${D} ${a} = ${v / a}, and ${v / a} ${M} ${b} = ${(m - d) ** 2}, which is ${pw(m - d, 2)}. So n is ${m - d} + ${d} = ${m}.` : `${v} ${D} ${a} = ${v / a}, and ${v / a} + ${b + c} = ${n}.`, i ? [[m - d, `That is n ${M} ${d}, not n.`], [(m - d) ** 2 + d, "Find the number whose square it is first."]] : [[n - b - c, "That is the value of the brackets, not n."], [v / a + b, `Add back ${b} + ${c}, not only ${b}.`]]);
};
const nF: Gen = (r, l) => {
  const e = pick(r, [() => mk("A² − [(B + C) × D − E] ÷ F", { A: n1(r, 7, 12), B: n1(r, 2, 9), C: n1(r, 2, 9), D: n1(r, 2, 6), E: n1(r, 3, 20), F: n1(r, 2, 6) }), () => mk("A × [B − (C − D)²] + E", { A: n1(r, 2, 7), B: n1(r, 20, 60), C: n1(r, 6, 14), D: n1(r, 2, 9), E: n1(r, 5, 40) }, (x) => x.m[0][0] > 1), () => mk("[A × (B + C) − D²] ÷ E + F", { A: n1(r, 3, 8), B: n1(r, 3, 9), C: n1(r, 3, 9), D: n1(r, 2, 6), E: n1(r, 2, 6), F: n1(r, 5, 30) })])();
  return evq(r, l, form(r, `Find the value of ${e}.`, `Evaluate ${e}. What do you get?`), e);
};

// ======================= 3.3.3 parentheses in different places =======================
type Fam = { p: string; ways: string[]; g: (r: Rnd) => Record<string, () => number> };
const FAM: Fam[] = [
  { p: "A × B + C²", ways: ["(A × B) + C²", "A × (B + C²)", "A × (B + C)²", "(A × B + C)²"], g: (r) => ({ A: n1(r, 2, 6), B: n1(r, 2, 7), C: n1(r, 2, 6) }) },
  { p: "A + B × C²", ways: ["A + (B × C²)", "(A + B) × C²", "A + (B × C)²", "(A + B × C)²"], g: (r) => ({ A: n1(r, 2, 12), B: n1(r, 2, 5), C: n1(r, 2, 5) }) },
  { p: "A + B × C − D", ways: ["A + (B × C) − D", "(A + B) × C − D", "A + B × (C − D)", "(A + B) × (C − D)"], g: (r) => ({ A: n1(r, 11, 40), B: n1(r, 3, 12), C: n1(r, 6, 15), D: n1(r, 2, 5) }) },
  { p: "A × B − C²", ways: ["(A × B) − C²", "A × (B − C²)", "A × (B − C)²", "(A × B − C)²"], g: (r) => ({ A: n1(r, 2, 6), B: n1(r, 7, 20), C: n1(r, 2, 4) }) },
];
const fam = (r: Rnd) => { const f = pick(r, FAM); return re(() => { const g = f.g(r), x = Object.fromEntries(Object.entries(g).map(([k, v]) => [k, v()])), t = (s: string) => s.replace(/[A-D]/g, (c) => String(x[c])), w = f.ways.map((s) => t(s)), v = w.map((s) => run(s)); return v.every((y) => y) && uniq(v.map((y) => y!.t)).length === 4 && uniq(Object.values(x)).length > 2 ? { e: t(f.p), w, v: v.map((y) => y!.v[0]) } : undefined; }); };
const oA: Gen = (r, l) => {
  const { w, v } = fam(r), i = int(r, 1, 3), rest = w.map((s, j): RC => [W(v[j]), `That is ${s}.`]).filter((_, j) => j !== i);
  return evq(r, l, ask(r, w[i]), w[i], rest);
};
const oB: Gen = (r, l) => {
  const { e, w, v } = fam(r);
  return tq(l, form(r, `Which parentheses do NOT change the value of ${nb(e)}?`, `${nb(e)} is written with parentheses. In which expression can you leave them out?`), w[0], shuffled(r, [1, 2, 3]).map((j): TCand => [w[j], `The value changes from ${v[0]} to ${cm(v[j])}.`]), "These parentheses only show what comes first anyway.");
};
const oC: Gen = (r, l) => {
  const { e, w, v } = fam(r), i = int(r, 1, 3);
  return tq(l, form(r, `Where must the parentheses in ${nb(e)} stand to get ${cm(v[i])}?`, `Put parentheses into ${nb(e)} so that the value is ${cm(v[i])}. Which is right?`), w[i], shuffled(r, [0, 1, 2, 3].filter((j) => j !== i)).map((j): TCand => [w[j], `Its value is ${cm(v[j])}.`]), how(w[i]));
};
const oD: Gen = (r, l) => {
  const { w, v } = fam(r), max = r() < 0.6, i = v.indexOf((max ? Math.max : Math.min)(...v));
  return tq(l, form(r, `The numbers are the same, but the parentheses are not. Which value is the ${max ? "greatest" : "least"}?`, `Which of these expressions is worth the ${max ? "most" : "least"}?`), w[i], shuffled(r, [0, 1, 2, 3].filter((j) => j !== i)).map((j): TCand => [w[j], `Its value is ${cm(v[j])}.`]), `Its value is ${cm(v[i])}.`);
};
const oE: Gen = (r, l) => {
  const { w, v, i, j } = re(() => { const f = fam(r), [i, j] = diff2(r, 0, 3); return f.v[i] > f.v[j] ? { ...f, i, j } : undefined; });
  return nq(l, form(r, `How much greater is ${nb(w[i])} than ${nb(w[j])}?`, `Work out ${nb(w[i])} and ${nb(w[j])}. What is the difference between the two values?`), v[i] - v[j], shuffled(r, [[v[i], `That is ${w[i]}; now subtract the other value.`], [v[j], `That is only ${w[j]}.`], [v[i] + v[j], "That adds the two values."], ...[0, 1, 2, 3].filter((k) => k !== i && k !== j && v[i] > v[k]).map((k): Cand => [v[i] - v[k], `The second expression is ${w[j]}, not ${w[k]}.`])] as Cand[]), `${w[i]} = ${cm(v[i])} and ${w[j]} = ${cm(v[j])}.`);
};
const oF: Gen = (r, l) => {
  const { e, w, v } = fam(r), i = int(r, 1, 3), n = who(r);
  return tq(l, form(r, `${n} wants to write an expression with the value ${cm(v[i])}, but writes ${nb(e)} without parentheses. What is missing?`, `${n} says that ${nb(e)}${NB}=${NB}${cm(v[i])}. Which parentheses must ${n} add to make this true?`), w[i], shuffled(r, [0, 1, 2, 3].filter((j) => j !== i)).map((j): TCand => [w[j], j ? `That gives ${cm(v[j])}.` : `That changes nothing: it is still ${v[0]}.`]), `Without parentheses the value is ${v[0]}. ${how(w[i])}`);
};

// ======================= 3.3.4 numerical expressions for word problems =======================
/** which expression: options must have other values than the answer and than each other */
const xq = (r: Rnd, l: Level, s: string, qs: string[], e: string, c: TCand[], why: string) => {
  const seen = [V(e)], ok = c.filter(([o]) => { const v = V(o); if (seen.some((x) => eqR(x, v))) return false; seen.push(v); return true; });
  return ok.length < 3 ? undefined : tq(l, `${s} ${pick(r, qs)}`, e, [...ok.slice(0, 1), ...shuffled(r, ok.slice(1))], why);
};
const HOWMUCH = ["Which expression shows how much it costs?", "Which expression gives the total cost in dollars?"];
const qA: Gen = (r, l) => re(() => {
  const n = int(r, 3, 12), [a, b] = diff2(r, 4, 25), d = int(r, 5, 15), w = who(r);
  return xq(r, l, pick(r, [`${w} buys ${n} tickets for $${a} each and ${n} lunches for $${b} each, and has a coupon for $${d} off.`, `${n} friends each pay $${a} for skates and $${b} for the rink. Together they have a coupon for $${d} off.`]), HOWMUCH, `${n} ${X} (${a} + ${b}) ${M} ${d}`, [[`${n} ${X} ${a} + ${b} ${M} ${d}`, `The $${b} is paid ${n} times too.`], [`${n} ${X} (${a} + ${b} ${M} ${d})`, "The coupon counts only once."], [`${n} ${X} (${a} + ${b}) + ${d}`, "A coupon makes the price less."], [`${n} + (${a} + ${b}) ${M} ${d}`, `The prices are paid ${n} times, so multiply.`]], `One person pays ${a} + ${b} dollars. Multiply by ${n}, and then subtract the coupon.`);
});
const qB: Gen = (r, l) => re(() => {
  const k = int(r, 3, 9), a = int(r, 3, 9), b = int(r, 6, 24), c = int(r, 5, 40), w = who(r); if ((a * b + c) % k) return undefined;
  return xq(r, l, pick(r, [`${w} has ${a} packs of ${b} stickers and ${c} single stickers, and shares all of them equally among ${k} children.`, `A baker fills ${k} equal boxes with ${a} trays of ${b} cookies each and ${c} more cookies.`]), ["Which expression shows how many go to each one?", "Which expression gives the number for each one?"], `(${a} ${X} ${b} + ${c}) ${D} ${k}`, [[`${a} ${X} ${b} + ${c} ${D} ${k}`, `Everything is shared, not only the ${c}.`], [`${a} ${X} (${b} + ${c}) ${D} ${k}`, `The ${c} are there once, not ${a} times.`], [`(${a} + ${b} + ${c}) ${D} ${k}`, `${a} times ${b} is a product.`], [`(${a} ${X} ${b} + ${c}) ${X} ${k}`, "Sharing equally is dividing."]], `First everything together: ${a} ${X} ${b} + ${c}. Then divide by ${k}.`);
});
const qC: Gen = (r, l) => re(() => {
  const a = int(r, 9, 20), b = int(r, 3, a - 4), i = int(r, 0, 1), k = int(r, 3, 9);
  return xq(r, l, i ? `A square floor is ${a} tiles long and ${a} tiles wide. A square carpet covers ${b} by ${b} of the tiles.` : `A square field has ${a} rows of ${a} plants. A square part with ${b} rows of ${b} plants is picked, and then ${k} new plants are added.`, [i ? "Which expression is the number of tiles that you can still see?" : "Which expression is the number of plants now?"], i ? `${a}² ${M} ${b}²` : `${a}² ${M} ${b}² + ${k}`, i ? [[`(${a} ${M} ${b})²`, "Subtract the squares, not the sides."], [`${a} ${X} 2 ${M} ${b} ${X} 2`, "A square is a side times itself, not times 2."], [`${a}² + ${b}²`, "The carpet hides tiles, so subtract."], [`${a}² ${M} ${b}`, `The carpet covers ${b} rows of ${b} tiles.`]] : [[`(${a} ${M} ${b})² + ${k}`, "Subtract the squares, not the sides."], [`${a}² ${M} (${b}² + ${k})`, "The new plants are added, not taken away."], [`${a} ${X} 2 ${M} ${b} ${X} 2 + ${k}`, "A square is a side times itself, not times 2."], [`${a}² ${M} ${b} + ${k}`, `${b} rows of ${b} plants are picked.`]], i ? `All tiles are ${a} ${X} ${a}, and the carpet covers ${b} ${X} ${b} of them.` : `All plants are ${a} ${X} ${a}. ${b} ${X} ${b} are picked, and ${k} come back.`);
});
const qD: Gen = (r, l) => re(() => {
  const b = int(r, 2, 6), k = int(r, 3, 5), c = int(r, 5, 30), a = int(r, 3, 9), w = who(r); if (b === k || a === b) return undefined;
  return xq(r, l, pick(r, [`${a} people start a chain letter. In every round, each new letter leads to ${b} new letters. In round ${k}, ${c} letters get lost.`, `${w} starts with ${a} bacteria. Every hour each one becomes ${b}. After ${k} hours, ${c} of them are taken away.`]), ["Which expression is the number that is left?", "Which expression shows how many are left then?"], `${a} ${X} ${pw(b, k)} ${M} ${c}`, [[`${a} ${X} ${b} ${X} ${k} ${M} ${c}`, `Each step multiplies by ${b} again, so use an exponent.`], [`(${a} ${X} ${b})${sup(k)} ${M} ${c}`, `The ${a} is there only at the start.`], [`${a} ${X} (${pw(b, k)} ${M} ${c})`, `The ${c} are taken away once, at the end.`], [`${a} + ${pw(b, k)} ${M} ${c}`, `Each of the ${a} grows, so multiply.`], [`${a} ${X} ${pw(k, b)} ${M} ${c}`, "The base and the exponent are switched."]], `${b} is a factor ${k} times, starting from ${a}. Then subtract ${c}.`);
});
const qE: Gen = (r, l) => re(() => {
  const a = int(r, 20, 60), b = int(r, 5, 18), k = int(r, 3, 9), c = int(r, 10, 60), n = int(r, 2, 6), w = who(r); if (((a - b) * k + c) % n || a - b < 5) return undefined;
  return xq(r, l, pick(r, [`${w} earns $${a} a week, spends $${b} of it, and saves the rest for ${k} weeks. Then ${w} gets $${c} more and shares all this money equally among ${n} jars.`, `A shop makes ${a} candles a day and sells ${b} of them. After ${k} days it gets ${c} more candles. All of them are packed into ${n} equal crates.`]), ["Which expression shows how much goes into each one?", "Which expression gives the amount in one of them?"], `[(${a} ${M} ${b}) ${X} ${k} + ${c}] ${D} ${n}`, [[`(${a} ${M} ${b}) ${X} ${k} + ${c} ${D} ${n}`, `Everything is divided by ${n}, not only the ${c}.`], [`[${a} ${M} ${b} ${X} ${k} + ${c}] ${D} ${n}`, `The ${a} count ${k} times too.`], [`[(${a} ${M} ${b}) ${X} (${k} + ${c})] ${D} ${n}`, `The ${c} are added once.`], [`[(${a} + ${b}) ${X} ${k} + ${c}] ${D} ${n}`, `The ${b} are gone, so subtract them.`]], `Each time ${a} ${M} ${b} stay. Take that ${k} times, add ${c}, and divide by ${n}.`);
});
const qF: Gen = (r, l) => re(() => {
  const n = int(r, 12, 40), k = int(r, 3, n - 6), [p, c] = re(() => { const c = int(r, 4, 12), p = c + int(r, 3, 12); return [p, c]; }), b = int(r, 20, 90), i = int(r, 0, 1);
  return i ? xq(r, l, `${n} people go to a zoo by bus, and ${k} of them are children. A child pays $${c}, everyone else pays $${p}, and the bus costs $${b} in all.`, HOWMUCH, `(${n} ${M} ${k}) ${X} ${p} + ${k} ${X} ${c} + ${b}`, [[`${n} ${X} ${p} + ${k} ${X} ${c} + ${b}`, `Only ${n - k} people pay $${p}.`], [`(${n} ${M} ${k}) ${X} (${p} + ${c}) + ${b}`, "No one pays both prices."], [`(${n} ${M} ${k}) ${X} ${c} + ${k} ${X} ${p} + ${b}`, "The two prices are switched."], [`(${n} ${M} ${k}) ${X} ${p} + ${k} ${X} (${c} + ${b})`, "The bus is paid only once."]], `${n} ${M} ${k} people pay $${p}, ${k} children pay $${c}, and the bus is paid once.`)
    : xq(r, l, `A school orders ${n} shirts. The first ${k} cost $${p} each, and every other one costs $${c}. Sending them costs $${b}.`, HOWMUCH, `${k} ${X} ${p} + (${n} ${M} ${k}) ${X} ${c} + ${b}`, [[`${k} ${X} ${p} + ${n} ${X} ${c} + ${b}`, `${k} of the ${n} shirts already have the first price.`], [`${k} ${X} ${c} + (${n} ${M} ${k}) ${X} ${p} + ${b}`, "The two prices are switched."], [`${n} ${X} (${p} + ${c}) + ${b}`, "No shirt has both prices."], [`${k} ${X} ${p} + (${n} ${M} ${k}) ${X} (${c} + ${b})`, "Sending is paid only once."]], `${k} shirts cost $${p} each, the other ${n} ${M} ${k} cost $${c} each, and sending is paid once.`);
});

// ======================= 3.3.5 one step at a time =======================
/** the line after `n` right steps, with the lines of real mistakes as the other options */
const lineQ = (r: Rnd, l: Level, q: string, e: string, n: number) => {
  const ok = run(e)!, a = ok.l[n - 1], v = ok.v, seen = [a], c: TCand[] = [];
  const put1 = (t: string | undefined, why: string) => { if (t && !seen.includes(t) && !eqR(V(t), v)) { seen.push(t); c.push([t, why]); } };
  for (const m of shuffled(r, MODES)) put1(run(e, m)?.l[n - 1], SAY[m]);
  for (const m of shuffled(r, MODES)) { const p = n > 1 ? ok.l[n - 2] : e; put1(run(p, m)?.l[0], SAY[m]); }
  const [x, w] = ok.s[n - 1].split(" = "), z = a.lastIndexOf(w);
  for (const d of [1, 2, 10]) { const t = String(Number(w.replace(/,/g, "")) + d); if (z >= 0) put1(a.slice(0, z) + t + a.slice(z + w.length), `${x} is ${w}, not ${t}.`); }
  return tq(l, q, a, c, n === 1 ? `The first step is ${ok.s[0]}.` : `The steps are ${ok.s.slice(0, n).join(", then ")}.`);
};
const e5A: Gen = (r, l) => {
  const e = pick(r, [() => mk("A − B × C²", { A: n1(r, 60, 200), B: n1(r, 2, 6), C: n1(r, 3, 5) }), () => mk("A + B² ÷ C", { A: n1(r, 11, 60), B: n1(r, 4, 9), C: n1(r, 2, 9) }, (_, n) => n.B !== n.C), () => mk("A × B² − C", { A: n1(r, 2, 8), B: n1(r, 3, 9), C: n1(r, 5, 17) }), () => mk("A + B × C²", { A: n1(r, 11, 60), B: n1(r, 2, 9), C: n1(r, 3, 9) })])();
  return lineQ(r, l, form(r, `${nb(e)} is worked out one step at a time. What is the next line?`, `You do only the first step of ${nb(e)}. What do you write?`), e, 1);
};
const e5B: Gen = (r, l) => {
  const e = pick(r, [() => mk("A × (B + C)²", { A: n1(r, 2, 9), B: n1(r, 2, 9), C: n1(r, 2, 9) }), () => mk("A − (B − C) × D", { A: n1(r, 60, 120), B: n1(r, 9, 15), C: n1(r, 2, 7), D: n1(r, 2, 8) }), () => mk("(A + B) × C² − D", { A: n1(r, 2, 9), B: n1(r, 2, 9), C: n1(r, 2, 6), D: n1(r, 3, 9) })])();
  return lineQ(r, l, form(r, `${nb(e)} is worked out one step at a time. What is the next line?`, `You do only the first step of ${nb(e)}. What do you write?`), e, 1);
};
const e5C: Gen = (r, l) => {
  const e = pick(r, [() => mk("A + B × (C − D)²", { A: n1(r, 5, 60), B: n1(r, 2, 9), C: n1(r, 8, 15), D: n1(r, 2, 6) }), () => mk("(A + B)² ÷ C + D", { A: n1(r, 2, 9), B: n1(r, 2, 9), C: n1(r, 2, 9), D: n1(r, 5, 40) }), () => mk("A × (B + C)² − D", { A: n1(r, 2, 6), B: n1(r, 2, 6), C: n1(r, 2, 6), D: n1(r, 5, 40) })])();
  return lineQ(r, l, form(r, `In ${nb(e)}, you work out the parentheses and then the power. Which line is left?`, `What is left of ${nb(e)} after the parentheses and the power are done?`), e, 2);
};
const e5D: Gen = (r, l) => {
  const e = pick(r, [() => mk("A² + B × (C − D)", { A: n1(r, 3, 12), B: n1(r, 3, 9), C: n1(r, 9, 18), D: n1(r, 2, 7) }), () => mk("[A − (B + C)] × D²", { A: n1(r, 20, 40), B: n1(r, 2, 9), C: n1(r, 2, 9), D: n1(r, 2, 6) }), () => mk("A − (B + C)² ÷ D", { A: n1(r, 60, 150), B: n1(r, 2, 6), C: n1(r, 2, 6), D: n1(r, 2, 8) })])(), s = run(e)!.s.map(stepT);
  return tq(l, form(r, `Which step comes last in ${nb(e)}?`, `${nb(e)} is worked out one step at a time. What is the last step?`), s[3], shuffled(r, [0, 1, 2]).map((i): TCand => [s[i], `That is step ${i + 1} of 4.`]), how(e));
};
const e5E: Gen = (r, l) => {
  const i = int(r, 0, 1), x = int(r, 2, 9), y = int(r, 2, 9), a = int(r, 2, 9), b = int(r, 5, 60), k = int(r, 2, 9), big = x + y, v = i ? big * big : k * big, pr1 = i ? `(${x} + ${y})²` : `${k} ${X} (${x} + ${y})`;
  const [e, f] = r() < 0.5 || a * v <= b ? [i ? `${a} ${X} ${pr1} + ${b}` : `${b} + ${pr1}`, i ? `${a} ${X} ___ + ${b}` : `${b} + ___`] : [i ? `${a} ${X} ${pr1} ${M} ${b}` : `${v + b} ${M} ${pr1}`, i ? `${a} ${X} ___ ${M} ${b}` : `${v + b} ${M} ___`];
  return nq(l, form(r, `${nb(e)}${NB}=${NB}${nb(f)}. What is the missing number?`, `What number belongs in the next line? ${nb(e)}${NB}=${NB}${nb(f)}`), v, i ? [[2 * big, SAY.pmul], [x * x + y * y, SAY.dist], [x + y * y, SAY.skip], [big, "The power is not worked out yet."], [a * v, `The ${a} is written there already.`], [big ** 3, `The exponent is 2, so ${big} is a factor only 2 times.`]] : [[k * x * y, "Add the two numbers in the parentheses, do not multiply them."], [v + b, `The missing number is only ${k} times the sum in the parentheses.`], [k * x + y, `${k} multiplies the whole sum.`], [k + big, `The parentheses are multiplied by ${k}.`], [big, `Now multiply by ${k}.`], [k * x, `The ${y} is left out.`]], `${x} + ${y} = ${big}, and ${i ? pw(big, 2) : `${k} ${X} ${big}`} = ${v}.`);
};
const e5F: Gen = (r, l) => {
  const e = pick(r, [() => mk("[A − (B − C)²] × D + E", { A: n1(r, 40, 90), B: n1(r, 8, 14), C: n1(r, 2, 7), D: n1(r, 2, 6), E: n1(r, 4, 40) }), () => mk("A + [(B + C)² − D] ÷ E", { A: n1(r, 5, 60), B: n1(r, 2, 9), C: n1(r, 2, 6), D: n1(r, 4, 20), E: n1(r, 2, 9) }), () => mk("A × [B² − (C + D)] − E", { A: n1(r, 2, 7), B: n1(r, 5, 9), C: n1(r, 2, 9), D: n1(r, 2, 9), E: n1(r, 4, 40) }, (x) => x.l[2].split(" ").length === 5)])();
  return lineQ(r, l, form(r, `Three steps of ${nb(e)} are done, one after another. Which line is left?`, `Work out ${nb(e)} one step at a time. What do you have after three steps?`), e, 3);
};

// ======================= 3.3.6 expressions with decimals =======================
const dT = (r: Rnd, lo: number, hi: number, p = 1) => () => re(() => { const x = int(r, lo, hi); return x % 10 ? dec([x, 10 ** p]) : undefined; });
const neat = (x: { t: string; s: string[] }) => x.s.every((s) => s.split(" = ")[1].replace(/^[\d,]*\.?/, "").length < 4);
const e6A: Gen = (r, l) => { const e = pick(r, [() => mk("A + B × C", { A: dT(r, 11, 99), B: dT(r, 2, 29), C: n1(r, 3, 12) }, neat), () => mk("A − B × C", { A: dT(r, 201, 499), B: dT(r, 5, 29), C: n1(r, 3, 9) }, neat)])(); return evq(r, l, ask(r, e), e); };
const e6B: Gen = (r, l) => { const e = pick(r, [() => mk("(A + B) × C", { A: dT(r, 11, 89), B: dT(r, 11, 89), C: dT(r, 2, 15) }, neat), () => mk("(A − B) ÷ C", { A: dT(r, 51, 149), B: dT(r, 11, 49), C: dT(r, 2, 15) }, neat)])(); return evq(r, l, ask(r, e), e); };
const e6C: Gen = (r, l) => { const e = pick(r, [() => mk("A × (B)²", { A: n1(r, 3, 12), B: dT(r, 2, 15) }, neat), () => mk("A + (B)²", { A: dT(r, 11, 99), B: dT(r, 2, 15) }, neat), () => mk("A − (B)²", { A: dT(r, 31, 99), B: dT(r, 2, 15) }, neat)])(); return evq(r, l, ask(r, e), e); };
const e6D: Gen = (r, l) => { const e = pick(r, [() => mk("A ÷ B + C × D", { A: dT(r, 12, 99), B: dT(r, 2, 9), C: dT(r, 5, 25), D: n1(r, 2, 9) }, neat), () => mk("A × B − C ÷ D", { A: dT(r, 21, 99), B: n1(r, 2, 9), C: dT(r, 12, 99), D: dT(r, 2, 9) }, neat)])(); return evq(r, l, ask(r, e), e); };
const e6E: Gen = (r, l) => re(() => {
  const [a, b, c] = [dT(r, 11, 60)(), dT(r, 2, 40)(), String(int(r, 2, 9))], w = [`(${a} + ${b}) ${X} ${c}`, `${a} + ${b} ${X} ${c}`, `${a} ${X} ${c} + ${b}`, `${a} ${X} ${b} + ${c}`, `(${a} + ${c}) ${X} ${b}`, `${a} + ${c} ${D} ${b}`], v = w.map((e) => run(e)); if (a === b || v.some((x) => x && !neat(x))) return undefined;
  const ok = w.map((e, i) => ({ e, t: v[i]?.t })).filter((x) => x.t !== undefined) as { e: string; t: string }[]; if (uniq(ok.map((x) => x.t)).length < ok.length || ok.length < 4) return undefined;
  const [g, ...o] = shuffled(r, ok);
  return tq(l, form(r, `Which expression has the value ${g.t}?`, `The value is ${g.t}. Which expression is it?`), g.e, o.slice(0, 3).map((x): TCand => [x.e, `Its value is ${x.t}.`]), how(g.e));
});
const e6F: Gen = (r, l) => { const e = pick(r, [() => mk("[A − (B + C)] × D", { A: dT(r, 101, 299), B: dT(r, 11, 49), C: dT(r, 11, 49), D: dT(r, 2, 25) }, neat), () => mk("A × (B − C)² + D", { A: n1(r, 2, 9), B: dT(r, 21, 59), C: dT(r, 11, 49), D: dT(r, 2, 40) }, (x) => neat(x) && x.m[0][0] !== x.m[0][1]), () => mk("[A × B + C] ÷ D", { A: dT(r, 11, 49), B: n1(r, 2, 9), C: dT(r, 11, 99), D: dT(r, 2, 9) }, neat)])(); return evq(r, l, form(r, `Find the value of ${e}.`, `Evaluate ${e}. What do you get?`), e); };

// ======================= 3.3.7 expressions with fractions =======================
const fT = (r: Rnd, ns = [2, 3, 4, 5, 6, 8]) => () => { const n = pick(r, ns); return `${re(() => { const t = int(r, 1, n - 1); return gcd(t, n) === 1 ? t : undefined; })}/${n}`; };
const mT = (r: Rnd, hi: number, ns = [2, 3, 4, 5]) => () => `${int(r, 1, hi)} ${fT(r, ns)()}`;
const lowD = (x: { m: R[] }) => x.m.every((v) => red(v)[1] <= 40 && v[0] / v[1] < 100);
const e7A: Gen = (r, l) => { const e = pick(r, [() => mk("A + B × C", { A: fT(r), B: fT(r), C: n1(r, 3, 12) }, lowD), () => mk("A − B × C", { A: n1(r, 5, 12), B: fT(r), C: n1(r, 2, 7) }, (x) => lowD(x) && red(x.v)[1] > 1), () => mk("A + B × C", { A: mT(r, 4), B: fT(r), C: fT(r) }, lowD)])(); return evq(r, l, ask(r, e), e); };
const e7B: Gen = (r, l) => { const e = pick(r, [() => mk("(A + B) × C", { A: fT(r), B: fT(r), C: n1(r, 2, 12) }, lowD), () => mk("(A − B) × C", { A: mT(r, 4), B: fT(r), C: fT(r) }, lowD), () => mk("A × (B − C)", { A: n1(r, 2, 12), B: fT(r), C: fT(r) }, lowD)])(); return evq(r, l, ask(r, e), e); };
const e7C: Gen = (r, l) => { const e = pick(r, [() => mk("(A)² × B + C", { A: fT(r, [2, 3, 4, 5]), B: n1(r, 2, 12), C: fT(r) }, lowD), () => mk("A + (B)² × C", { A: n1(r, 1, 9), B: fT(r, [2, 3, 4, 5]), C: n1(r, 2, 12) }, lowD), () => mk("A − (B)²", { A: mT(r, 3), B: fT(r, [2, 3, 4, 5]) }, lowD)])(); return evq(r, l, ask(r, e), e); };
const e7D: Gen = (r, l) => { const e = pick(r, [() => mk("A ÷ B + C", { A: fT(r), B: fT(r), C: fT(r) }, (x, n) => lowD(x) && String(n.A) !== String(n.B)), () => mk("(A + B) ÷ C", { A: fT(r), B: fT(r), C: fT(r) }, lowD), () => mk("A ÷ (B − C)", { A: n1(r, 2, 9), B: fT(r), C: fT(r) }, lowD)])(); return evq(r, l, ask(r, e), e); };
const e7E: Gen = (r, l) => re(() => {
  const [a, b, c] = [fT(r)(), fT(r)(), fT(r)()], w = [`${a} + ${b} ${X} ${c}`, `(${a} + ${b}) ${X} ${c}`, `${a} ${X} ${b} + ${c}`, `${a} + ${b} ${D} ${c}`, `(${a} + ${b}) ${D} ${c}`], v = w.map((e) => run(e)); if (uniq([a, b, c]).length < 3 || v.some((x) => !x || !lowD(x))) return undefined;
  const f = v.map((x) => x!.v[0] / x!.v[1]), ix = shuffled(r, [0, 1, 2, 3, 4]).slice(0, 4), max = r() < 0.5; if (ix.some((i) => ix.some((j) => i < j && Math.abs(f[i] - f[j]) < 0.05))) return undefined;
  const g = ix.reduce((p, q) => (max ? f[q] > f[p] : f[q] < f[p]) ? q : p);
  return tq(l, form(r, `Which expression has the ${max ? "greatest" : "least"} value?`, `Work out all four. Which value is the ${max ? "greatest" : "least"}?`), w[g], ix.filter((i) => i !== g).map((i): TCand => [w[i], `Its value is ${v[i]!.t}.`]), `Its value is ${v[g]!.t}.`);
});
const e7F: Gen = (r, l) => { const e = pick(r, [() => mk("A × (B + C)² − D", { A: n1(r, 2, 9), B: fT(r, [2, 3, 4]), C: fT(r, [2, 3, 4]), D: fT(r) }, (x) => lowD(x) && red(x.m[0])[1] > 1), () => mk("[A − (B + C)] ÷ D", { A: n1(r, 2, 6), B: fT(r), C: fT(r), D: fT(r) }, (x) => lowD(x) && red(x.m[0])[1] > 1), () => mk("(A − B) × C + D", { A: mT(r, 4), B: fT(r), C: mT(r, 3), D: fT(r) }, lowD)])(); return evq(r, l, form(r, `Find the value of ${nb(e)}.`, `Evaluate ${nb(e)}. What do you get?`), e); };

// ======================= 3.3.8 mistakes with the order of operations =======================
const ERR = { l2r: "Going only from left to right", pmul: "Multiplying the base by the exponent", late: "Multiplying before the power", skip: "Leaving out the parentheses", dist: "Squaring each number in the parentheses", add: "Adding or subtracting too early" };
const P8 = (r: Rnd) => pick(r, [() => mk("A + B × (C + D)²", { A: n1(r, 3, 30), B: n1(r, 2, 6), C: n1(r, 2, 6), D: n1(r, 2, 6) }), () => mk("A × (B + C)² − D", { A: n1(r, 2, 6), B: n1(r, 2, 6), C: n1(r, 2, 6), D: n1(r, 3, 30) }), () => mk("A − B × (C − D)²", { A: n1(r, 90, 250), B: n1(r, 2, 4), C: n1(r, 7, 12), D: n1(r, 2, 6) }, (x) => x.m[0][0] > 2)])();
const wrongs = (e: string) => { const v = val(e), o = MODES.map((m) => ({ m, x: run(e, m) })).filter((z) => z.x && !eqR(z.x.v, v)) as { m: keyof typeof ERR; x: { v: R; t: string } }[]; return o.filter((z) => o.every((y) => y === z || !eqR(y.x.v, z.x.v))); };
const e8A: Gen = (r, l) => {
  const [e, w] = re(() => { const e = P8(r), w = wrongs(e); return w.length > 3 ? [e, shuffled(r, w)] : undefined; }), n = who(r);
  return tq(l, form(r, `${n} works out ${nb(e)} and gets ${w[0].x.t}. What is the mistake?`, `${n} says that ${nb(e)}${NB}=${NB}${w[0].x.t}. What went wrong?`), ERR[w[0].m], w.slice(1).map((z): TCand => [ERR[z.m], `That mistake gives ${z.x.t}.`]), `${SAY[w[0].m]} The right value is ${vt(e)}.`);
};
const e8B: Gen = (r, l) => {
  const [e, ls, i] = re(() => {
    const e = pick(r, [() => mk("A + B × C²", { A: n1(r, 3, 40), B: n1(r, 2, 9), C: n1(r, 3, 7) }), () => mk("A − B² ÷ C", { A: n1(r, 30, 90), B: n1(r, 4, 9), C: n1(r, 2, 9) }, (_, n) => n.B !== n.C), () => mk("A × (B + C)²", { A: n1(r, 2, 9), B: n1(r, 2, 9), C: n1(r, 2, 9) }), () => mk("(A + B) × C − D", { A: n1(r, 3, 12), B: n1(r, 3, 12), C: n1(r, 2, 9), D: n1(r, 4, 30) })])(), ok = run(e)!, i = int(r, 0, 3);
    if (i === 3) return [e, ok.l, 3] as const;
    const cur = i ? ok.l[i - 1] : e, m = pick(r, MODES), x = i === 2 ? undefined : run(cur, m)?.l[0], z = i === 2 ? String(ok.v[0] + pick(r, [-10, 10, 1, -1])) : x;
    if (!z || z.startsWith("-") || eqR(V(z), ok.v)) return undefined;
    const rest = /[+−×÷]|[⁰¹²³⁴⁵⁶⁷⁸⁹]/.test(z) ? run(z)?.l : []; if (!rest) return undefined;
    const ls = [...ok.l.slice(0, i), z, ...rest]; return ls.length === 3 ? [e, ls, i] as const : undefined;
  }), n = who(r), NO = "No line is wrong", v = vt(e), good = run(e)!;
  return tq(l, `${n} works out ${nb(e)}. ${ls.map((x, k) => `Line ${k + 1}: ${nb(x)}`).join(". ")}. ${form(r, "Which line has the first mistake?", "In which line is the first mistake?")}`, i === 3 ? NO : `Line ${i + 1}`, shuffled(r, [0, 1, 2, 3].filter((k) => k !== i)).map((k): TCand => [k === 3 ? NO : `Line ${k + 1}`, k === 3 ? `The right value is ${v}, not ${ls[2]}.` : k < i ? "This line is still right." : i === 3 ? "This line is right too." : "There is a mistake before this line."]), i === 3 ? how(e) : `This step must be ${good.s[i]}.`);
};
const e8C: Gen = (r, l) => {
  const [e, w] = re(() => { const e = P8(r), w = wrongs(e); return w.length > 2 ? [e, shuffled(r, w)] : undefined; }), [n, m] = two(r), i = int(r, 0, 2), v = vt(e), [x, y] = i === 0 ? [v, w[0].x.t] : i === 1 ? [w[0].x.t, v] : [w[0].x.t, w[1].x.t], N = (t: string) => `Neither: it is ${t}`, A = `${n} is right`, B = `${m} is right`, z = w[2].x.t, a = [A, B, N(v)][i];
  const all: TCand[] = [[A, `${n}'s mistake: ${SAY[w[0].m]}`], [B, `${m}'s mistake: ${SAY[w[i === 2 ? 1 : 0].m]}`], [N(i === 2 ? z : w[1].x.t), `That value comes from a mistake too. ${SAY[w[i === 2 ? 2 : 1].m]}`], [i === 2 ? N(w[0].x.t) : N(z), i === 2 ? "That is one of the two wrong answers." : `That value comes from a mistake. ${SAY[w[2].m]}`]];
  return tq(l, `${n} says that ${nb(e)}${NB}=${NB}${x}. ${m} says that it is ${y}. ${form(r, "Who is right?", "Which of them is right?")}`, a, all.slice(0, 3).concat(all.slice(3)).filter(([o]) => o !== a), how(e));
};
const e8D: Gen = (r, l) => {
  const [e, w] = re(() => { const e = P8(r), w = wrongs(e); return w.length > 2 ? [e, shuffled(r, w)] : undefined; }), n = who(r), v = val(e)[0], x = w[0].x.v[0], d = Math.abs(v - x), T = { l2r: "goes only from left to right", pmul: "multiplies the base by the exponent", late: "multiplies before the power", skip: "leaves out the parentheses", dist: "squares each number in the parentheses", add: "adds or subtracts too early" }[w[0].m];
  return nq(l, form(r, `${n} works out ${nb(e)}, but ${T} and gets ${cm(x)}. How far is that from the right value?`, `The answer ${cm(x)} for ${nb(e)} is wrong. What is the difference between it and the right value?`), d, shuffled(r, [[v, "That is the right value; now find the difference."], [v + x, "That adds the two values."], ...w.slice(1).map((z): Cand => [Math.abs(z.x.v[0] - x), `The right value is not ${z.x.t}. ${SAY[z.m]}`])] as Cand[]), `The right value is ${cm(v)}. ${cm(Math.max(v, x))} ${M} ${cm(Math.min(v, x))} = ${cm(d)}.`);
};
const e8E: Gen = (r, l) => {
  const pats = [() => mk("A + B × C²", { A: n1(r, 3, 30), B: n1(r, 2, 6), C: n1(r, 2, 6) }), () => mk("(A + B)² − C", { A: n1(r, 2, 6), B: n1(r, 2, 6), C: n1(r, 3, 20) }), () => mk("A² − B × C", { A: n1(r, 6, 12), B: n1(r, 2, 6), C: n1(r, 2, 6) }), () => mk("A × (B + C²)", { A: n1(r, 2, 6), B: n1(r, 2, 9), C: n1(r, 2, 6) })];
  const [es, k, w] = re(() => { const es = pats.map((p) => p()), k = int(r, 0, 3), w = wrongs(es[k]); return w.length ? [es, k, pick(r, w)] : undefined; });
  return tq(l, form(r, "Which equation has a mistake?", "Three of these are right. Which one is wrong?"), `${es[k]} = ${w.x.t}`, shuffled(r, [0, 1, 2, 3].filter((i) => i !== k)).map((i): TCand => [`${es[i]} = ${vt(es[i])}`, `This one is right. ${how(es[i])}`]), `${SAY[w.m]} The value is ${vt(es[k])}.`);
};
const e8F: Gen = (r, l) => {
  const [a, b] = diff2(r, 3, 12), n = who(r), i = int(r, 0, 1), k = int(r, 2, 5), s = `(${a} + ${b})²`, v = i ? k * k * b * b - k * b * b : 2 * a * b;
  return i ? nq(l, form(r, `${n} thinks that (${k} ${X} ${b})² and ${k} ${X} ${b}² are the same. By how much are the two values apart?`, `${n} writes (${k} ${X} ${b})² = ${k} ${X} ${b}². How much is missing on the right side?`), v, [[0, `(${k} ${X} ${b})² is ${k * b} ${X} ${k * b}, so they are not the same.`], [k * k * b * b, `That is (${k} ${X} ${b})²; now subtract the other value.`], [k * b * b, `That is ${k} ${X} ${b}² only.`], [k * b * b - b * b, `Both factors in the parentheses are squared: ${k}² ${X} ${b}².`], [k * k * b * b + k * b * b, "That adds the two values."]], `(${k} ${X} ${b})² = ${k * k * b * b} and ${k} ${X} ${b}² = ${k * b * b}.`)
    : nq(l, form(r, `${n} writes ${s} = ${a}² + ${b}². How much is missing on the right side?`, `${n} thinks that ${s} and ${a}² + ${b}² are the same. By how much are the two values apart?`), v, [[(a + b) ** 2, `That is ${s}; now subtract the other value.`], [a * a + b * b, `That is ${a}² + ${b}² only.`], [a * b, `There are two parts of ${a} ${X} ${b} missing.`], [(a + b) ** 2 + a * a + b * b, "That adds the two values."], [2 * (a + b), "Work out both sides and compare them."]], `${s} = ${(a + b) ** 2} and ${a}² + ${b}² = ${a * a + b * b}.`);
};

// ======================= 3.4.1 words and expressions with letters =======================
const VS = ["n", "x", "y", "a", "p", "w"];
const wA: Gen = (r, l) => {
  const v = pick(r, VS), a = int(r, 3, 60), P: Record<string, [string, string[]]> = {
    [`${v} + ${a}`]: [`${a} more than ${v}`, [`${v} increased by ${a}`]], [`${v} ${M} ${a}`]: [`${a} less than ${v}`, [`${a} less than ${v}`, `${a} subtracted from ${v}`]], [`${a} ${M} ${v}`]: [`${v} less than ${a}`, [`${a} decreased by ${v}`, `${v} subtracted from ${a}`, `${v} less than ${a}`]],
    [`${a}${v}`]: [`${a} times ${v}`, [`the product of ${a} and ${v}`]], [`${v} ${D} ${a}`]: [`${v} divided by ${a}`, [`the quotient of ${v} and ${a}`, `one of ${a} equal parts of ${v}`]], [`${a} ${D} ${v}`]: [`${a} divided by ${v}`, [`the quotient of ${a} and ${v}`]] };
  const k = Object.keys(P), g = pick(r, [k[1], k[1], k[2], k[2], k[2], k[4], k[4], k[5]]), w = pick(r, P[g][1]), sw = { [k[1]]: k[2], [k[2]]: k[1], [k[4]]: k[5], [k[5]]: k[4] }[g];
  return tq(l, form(r, `Which expression means "${w}"?`, `Write "${w}" as an expression. Which is right?`), g, [sw, ...shuffled(r, k.filter((x) => x !== g && x !== sw))].map((x): TCand => [x, `That is "${P[x][0]}".`]), `"${w[0].toUpperCase() + w.slice(1)}" is ${g}.`);
};
/** two operations: the expression, its words, and its usual slips */
type Ph = [string, string, TCand[]];
const PH = (v: string, k: number, b: number): Ph[] => [
  [`${k}${v} + ${b}`, `${b} more than ${k} times ${v}`, [[`${k}(${v} + ${b})`, `Only ${v} is multiplied by ${k}.`], [`${b}${v} + ${k}`, `${v} is multiplied by ${k}, not by ${b}.`], [`${k}${v} ${M} ${b}`, "More means adding."]]],
  [`${k}${v} ${M} ${b}`, `${b} less than ${k} times ${v}`, [[`${b} ${M} ${k}${v}`, `Start with ${k} times ${v}, and then subtract ${b}.`], [`${k}(${v} ${M} ${b})`, `Only ${v} is multiplied by ${k}.`], [`${b}${v} ${M} ${k}`, `${v} is multiplied by ${k}, not by ${b}.`]]],
  [`${v} ${D} ${k} + ${b}`, `the quotient of ${v} and ${k}, increased by ${b}`, [[`(${v} + ${b}) ${D} ${k}`, `Only ${v} is divided by ${k}.`], [`${k} ${D} ${v} + ${b}`, `${v} is divided by ${k}, not the other way around.`], [`${v} ${D} (${k} + ${b})`, `Divide by ${k} first, and then add ${b}.`]]],
  [`${k}(${v} + ${b})`, `${k} times the sum of ${v} and ${b}`, [[`${k}${v} + ${b}`, `The whole sum is multiplied by ${k}, so it needs parentheses.`], [`${k} + ${v} + ${b}`, "Times means multiplying."], [`${v} + ${k * b}`, `${v} is multiplied by ${k} too.`]]],
  [`${k}(${v} ${M} ${b})`, `${k} times the difference of ${v} and ${b}`, [[`${k}${v} ${M} ${b}`, `The whole difference is multiplied by ${k}, so it needs parentheses.`], [`${k}(${b} ${M} ${v})`, `The difference of ${v} and ${b} starts with ${v}.`], [`${k}(${v} + ${b})`, "A difference means subtracting."]]],
  [`(${v} ${M} ${b}) ${D} ${k}`, `the difference of ${v} and ${b}, divided by ${k}`, [[`${v} ${M} ${b} ${D} ${k}`, `The whole difference is divided by ${k}, so it needs parentheses.`], [`(${b} ${M} ${v}) ${D} ${k}`, `The difference of ${v} and ${b} starts with ${v}.`], [`${k}(${v} ${M} ${b})`, "This must be divided, not multiplied."]]],
];
const kb = (r: Rnd): [number, number] => re(() => { const k = int(r, 2, 12), b = int(r, 3, 40); return k !== b ? [k, b] : undefined; });
const wB = (from: number): Gen => (r, l) => {
  const v = pick(r, VS), [k, b] = kb(r), [e, w, c] = PH(v, k, b)[from + int(r, 0, 2)];
  return aq(l, form(r, `Which expression means "${w}"?`, `Write "${w}" as an expression. Which is right?`), e, shuffled(r, c), from ? "The words name the sum or the difference first, so it stands in parentheses." : "Multiply or divide first, and then add or subtract.");
};
const wD: Gen = (r, l) => {
  const v = pick(r, VS), [k, b] = kb(r), P = PH(v, k, b), i = int(r, 0, 5), near: Record<number, number> = { 0: 3, 1: 4, 2: 0, 3: 0, 4: 1, 5: 1 };
  return tq(l, form(r, `Which words describe ${nb(P[i][0])}?`, `How do you say ${nb(P[i][0])} in words?`), P[i][1], [near[i], ...shuffled(r, [0, 1, 2, 3, 4, 5].filter((j) => j !== i && j !== near[i]))].map((j): TCand => [P[j][1], `That is ${P[j][0]}.`]), i > 2 ? "The parentheses show that the sum or the difference comes first." : "Here multiplying or dividing comes first.");
};
const wE: Gen = (r, l) => {
  const [x, y] = pick(r, LET), k = int(r, 2, 12), [e, w, c] = pick(r, [
    [`(${x} + ${y})²`, `the square of the sum of ${x} and ${y}`, [[`${x}² + ${y}²`, "That is the sum of the two squares."], [`${x} + ${y}²`, `The whole sum is squared, not only ${y}.`], [`2(${x} + ${y})`, "That is twice the sum."]]],
    [`${x}² + ${y}²`, `the sum of the squares of ${x} and ${y}`, [[`(${x} + ${y})²`, "That is the square of the sum."], [`2${x} + 2${y}`, "A square is a number times itself, not times 2."], [`${x}²${y}²`, "A sum is added, not multiplied."]]],
    [`${x}² ${M} ${k}${y}`, `the square of ${x}, decreased by ${k} times ${y}`, [[`(${x} ${M} ${k}${y})²`, `Only ${x} is squared.`], [`${k}${y} ${M} ${x}²`, `Start with the square of ${x}.`], [`${k}(${x}² ${M} ${y})`, `Only ${y} is multiplied by ${k}.`]]],
    [`${k}${x}³`, `${k} times the cube of ${x}`, [[`(${k}${x})³`, `Only ${x} is cubed, not the ${k}.`], [`${3 * k}${x}`, "A cube uses the letter as a factor 3 times; it is not times 3."], [`${k} + ${x}³`, "Times means multiplying."]]],
    [`(${k}${x})³`, `the cube of the product of ${k} and ${x}`, [[`${k}${x}³`, `The whole product is cubed, the ${k} too.`], [`(${k} + ${x})³`, "A product is multiplied, not added."], [`3 ${X} ${k}${x}`, "A cube uses the product as a factor 3 times."]]],
    [`(${x} ${M} ${y})² ${D} ${k}`, `the square of the difference of ${x} and ${y}, divided by ${k}`, [[`${x}² ${M} ${y}² ${D} ${k}`, "The difference is squared as a whole."], [`(${x} ${M} ${y} ${D} ${k})²`, "Square first, and then divide."], [`(${x} + ${y})² ${D} ${k}`, "A difference means subtracting."]]],
  ] as Ph[]);
  return aq(l, form(r, `Which expression means "${w}"?`, `Write "${w}" as an expression. Which is right?`), e, shuffled(r, c), "Read which numbers belong together before the exponent is used.");
};
const wF: Gen = (r, l) => {
  const v = pick(r, ["n", "x", "k"]), [n, m] = two(r);
  if (r() < 0.5) { const [k, b] = kb(r), p = r() < 0.5, [s, z] = p ? [M, "+"] : ["+", M]; return aq(l, form(r, `${n} is thinking of the number ${v}. It is ${b} ${p ? "more" : "less"} than ${k} times ${m}'s number. Which expression is ${m}'s number?`, `${m}'s number times ${k}, ${p ? "plus" : "minus"} ${b}, is ${n}'s number ${v}. Which expression gives ${m}'s number?`), `(${v} ${s} ${b}) ${D} ${k}`, shuffled(r, [[`${k}${v} ${z} ${b}`, `That goes from ${m}'s number to ${n}'s number.`], [`(${v} ${z} ${b}) ${D} ${k}`, `Undo ${p ? "adding" : "subtracting"} by ${p ? "subtracting" : "adding"}.`], [`${v} ${D} ${k} ${s} ${b}`, `Undo the last step first: the ${b}.`]] as TCand[]), `Go back: first undo the ${b}, and then divide by ${k}.`); }
  const c = pick(r, [3, 4, 5]), st = int(r, 1, 2), up = r() < 0.6, tot = (st * c * (c - 1)) / 2, s = up ? "+" : M;
  const w = c === 3 ? "three" : c === 4 ? "four" : "five";
  return aq(l, form(r, `${v} is the ${up ? "least" : "greatest"} of ${w} ${st === 1 ? "whole" : "even"} numbers in a row. Which expression is their sum?`, `${w[0].toUpperCase() + w.slice(1)} ${st === 1 ? "whole" : "even"} numbers follow each other, and ${v} is the ${up ? "least" : "greatest"}. Which expression is the sum of all ${w}?`), `${c}${v} ${s} ${tot}`, shuffled(r, [[`${c}${v}`, "Then all the numbers are equal."], [`${c}${v} ${s} ${st * (c - 1)}`, `That adds only the step to the last number; every number has its own step.`], [`${v} ${s} ${tot}`, `${v} is in all ${w} numbers.`], [`${c}${v} ${up ? M : "+"} ${tot}`, `The other numbers are ${up ? "greater" : "less"} than ${v}.`]] as TCand[]), `The numbers are ${v}${Array.from({ length: c - 1 }, (_, i) => `, ${v} ${s} ${st * (i + 1)}`).join("")}.`);
};

// ======================= 3.4.2 variable expressions for word problems =======================
const TOT = ["Which expression is the total cost in dollars?", "Which expression shows the whole price?"];
const yA: Gen = (r, l) => {
  const [c, k] = re(() => { const c = int(r, 10, 60), k = int(r, 3, 25); return c !== k ? [c, k] : undefined; }), [s, v] = pick(r, [[`A gym costs $${c} to join and then $${k} for each month. Someone stays m months.`, "m"], [`A fair costs $${c} to enter, and each ride costs $${k}. Someone takes r rides.`, "r"], [`Renting a kayak costs $${k} an hour, and a life vest costs $${c} once. The trip takes h hours.`, "h"]]);
  return aq(l, `${s} ${pick(r, TOT)}`, `${c} + ${k}${v}`, shuffled(r, [[`${c}${v} + ${k}`, `The $${c} is paid only once.`], [`(${c} + ${k})${v}`, `The $${c} is paid only once.`], [`${c} + ${k} + ${v}`, `$${k} is paid ${v} times, so multiply.`], [`${c} ${M} ${k}${v}`, "The two amounts are added."]] as TCand[]), `Pay $${c} once and $${k} for each one: ${k}${v}.`);
};
const yB: Gen = (r, l) => {
  const k = int(r, 3, 12), b = int(r, 2, 20), n = who(r), p = r() < 0.6, [s, q] = pick(r, [[`${k} children share x cards equally. Then ${n} ${p ? "finds" : "loses"} ${b} cards.`, `Which expression is the number of cards that ${n}, one of the children, has now?`], [`A teacher puts x books on ${k} shelves, the same number on each. Then the top shelf ${p ? "gets" : "loses"} ${b} ${p ? "more" : "of them"}.`, "Which expression is the number of books on the top shelf now?"]]), z = p ? "+" : M;
  return aq(l, `${s} ${q}`, `x ${D} ${k} ${z} ${b}`, shuffled(r, [[`(x ${z} ${b}) ${D} ${k}`, `The ${b} come${b === 1 ? "s" : ""} after the sharing and are not shared.`], [`${k}x ${z} ${b}`, "Sharing equally is dividing."], [`x ${D} ${k} ${p ? M : "+"} ${b}`, p ? "More come, so add." : "Some go away, so subtract."], [`${k} ${D} x ${z} ${b}`, `x is shared, so divide x by ${k}.`]] as TCand[]), `First divide x by ${k}. Then ${p ? "add" : "subtract"} ${b}.`);
};
const yC: Gen = (r, l) => {
  const i = int(r, 0, 2), k = int(r, 12, 45), n = who(r), [a, b] = diff2(r, 2, 12);
  if (i === 0) return aq(l, form(r, `A book has p pages. ${n} reads ${k} pages a day for d days. Which expression is the number of pages left?`, `${n} has p dollars and spends ${k} dollars a day for d days. Which expression shows how many dollars are left?`), `p ${M} ${k}d`, shuffled(r, [[`p ${M} ${k} ${M} d`, `${k} for each of the d days is a product.`], [`(p ${M} ${k})d`, `Only the ${k} is taken d times.`], [`${k}d ${M} p`, "Start with p and subtract from it."], [`p + ${k}d`, "Something is taken away, so subtract."]] as TCand[]), `In d days that is ${k}d. Subtract it from p.`);
  if (i === 1) return aq(l, form(r, `A ticket costs x dollars and a drink costs y dollars. ${n} buys ${a} tickets and ${b} drinks. Which expression is the total cost?`, `A box holds x pens, and a jar holds y pens. ${n} has ${a} boxes and ${b} jars. Which expression is the number of pens?`), `${a}x + ${b}y`, shuffled(r, [[`${b}x + ${a}y`, "The two numbers are switched."], [`${a + b}(x + y)`, `There are not ${a + b} of both kinds.`], [`${a + b}xy`, "The two products are added."], [`${a} + x + ${b} + y`, "Multiply each number by its own letter."]] as TCand[]), `${a} times x and ${b} times y, added.`);
  return aq(l, form(r, `${n} saves x dollars a week for ${a} weeks and then spends y dollars. Which expression is the money left?`, `A baker makes x rolls an hour for ${a} hours and sells y of them. Which expression shows how many rolls are left?`), `${a}x ${M} y`, shuffled(r, [[`${a}(x ${M} y)`, "y is taken away only once."], [`x ${M} ${a}y`, `x comes ${a} times, not y.`], [`y ${M} ${a}x`, `Start with ${a}x and subtract y.`], [`${a} + x ${M} y`, `x comes ${a} times, so multiply.`]] as TCand[]), `First ${a} times x, and then y less.`);
};
const yD: Gen = (r, l) => {
  const [c, k] = re(() => { const c = int(r, 10, 60), k = int(r, 3, 25); return c !== k ? [c, k] : undefined; }), i = int(r, 0, 2), t = ["The price for all h hours, without the helmet", "The price for the helmet", "The price for one hour", "The whole price"], e = `${c} + ${k}h`, ask1 = [`${k}h`, `${c}`, `${k}`][i];
  return tq(l, form(r, `A bike shop asks $${k} an hour for a bike and $${c} once for a helmet. For h hours that is ${nb(e)} dollars. What does ${ask1} stand for?`, `Renting a bike for h hours costs ${nb(e)} dollars: $${k} for each hour, and a helmet for $${c}. What is the meaning of ${ask1}?`), t[i], shuffled(r, t.filter((_, j) => j !== i)).map((x): TCand => [x, `That is ${nb([`${k}h`, `${c}`, `${k}`, e][t.indexOf(x)])}.`]), i === 0 ? `${k} dollars are paid h times.` : i === 1 ? `The ${c} stands alone, so it does not depend on the hours.` : `${k} is multiplied by the number of hours.`);
};
const yE: Gen = (r, l) => {
  const f = int(r, 2, 6), c = int(r, 8, 40), k = re(() => { const k = int(r, 2, 15); return k !== c && k !== f ? k : undefined; }), [s, v] = pick(r, [[`Parking costs $${c} for the first ${f} hours together and $${k} for each hour after that. A car stays h hours, more than ${f}.`, "h"], [`A phone plan costs $${c} and includes ${f} gigabytes. Each gigabyte after that costs $${k}. Someone uses g gigabytes, more than ${f}.`, "g"], [`The first ${f} photos cost $${c} together, and each photo after that costs $${k}. Someone orders p photos, more than ${f}.`, "p"]]);
  return aq(l, `${s} ${pick(r, TOT)}`, `${c} + ${k}(${v} ${M} ${f})`, shuffled(r, [[`${c} + ${k}${v}`, `The first ${f} are already paid with the $${c}.`], [`${c} + ${k}${v} ${M} ${f}`, `Take the ${f} away before multiplying by ${k}.`], [`${c}${v} + ${k}(${v} ${M} ${f})`, `The $${c} is paid only once.`], [`${c} + ${k}(${v} + ${f})`, `The first ${f} are not paid again.`]] as TCand[]), `${v} ${M} ${f} are left after the first ${f}, and each of these costs $${k}.`);
};
const yF: Gen = (r, l) => {
  if (r() < 0.5) { const k = int(r, 2, 5), b = int(r, 2, 15); return aq(l, form(r, `A rectangle is w units wide. Its length is ${b} units more than ${k} times the width. Which expression is its perimeter?`, `The width of a rectangle is w units, and its length is ${k} times the width plus ${b} units. Which expression is the perimeter?`), `2(w + ${k}w + ${b})`, shuffled(r, [[`w + ${k}w + ${b}`, "That is only two of the four sides."], [`w(${k}w + ${b})`, "That is the area."], [`2(w + ${k}(w + ${b}))`, `Only w is multiplied by ${k}.`], [`2(${k}w + ${b})`, "The two short sides are missing."]] as TCand[]), `The length is ${k}w + ${b}. Add width and length, and take that twice.`); }
  const k = int(r, 3, 12), c = int(r, 4, 9), a = c + int(r, 3, 10);
  return aq(l, form(r, `n people visit a cave, and ${k} of them are children. A child pays $${c}, and an adult pays $${a}. Which expression is the total price in dollars?`, `A bus has n seats. ${k} of them cost $${c} each, and every other seat costs $${a}. Which expression is the price of all seats in dollars?`), `${a}(n ${M} ${k}) + ${k * c}`, shuffled(r, [[`${a}n + ${k * c}`, `The ${k} cheaper ones do not pay $${a} too.`], [`${c}(n ${M} ${k}) + ${k * a}`, "The two prices are switched."], [`${a}(n ${M} ${k}) + ${c}`, `$${c} is paid ${k} times.`], [`${a + c}n ${M} ${k}`, "No one pays both prices."]] as TCand[]), `n ${M} ${k} pay $${a}. The other ${k} pay ${k} ${X} ${c} = ${k * c} dollars.`);
};

// ======================= 3.4.3 terms and coefficients =======================
const cf = (r: Rnd, n: number, lo = 2, hi = 30) => re(() => { const l = Array.from({ length: n }, () => int(r, lo, hi)); return uniq(l).length === n ? l : undefined; });
const zA: Gen = (r, l) => {
  const [x, y] = pick(r, LET), [a, b, c] = cf(r, 3), i = int(r, 0, 1), e = po(shuffled(r, [[a, x], [b, y], [c, ""]] as Tm[])), g = [a, b][i], v = [x, y][i];
  return nq(l, form(r, `What is the coefficient of ${v} in ${nb(e)}?`, `By what number is ${v} multiplied in ${nb(e)}?`), g, shuffled(r, [[[b, a][i], `That is the coefficient of ${[y, x][i]}.`], [c, `${c} stands alone: it is the constant.`], [a + b, "The coefficients are not added."], [g + c, "A coefficient and a constant are not added."], [a + b + c, "The numbers are not added."]] as Cand[]), `The term with ${v} is ${g}${v}.`);
};
const zB: Gen = (r, l) => {
  const [x, y] = pick(r, LET), [a, b, c, d] = cf(r, 4, 2, 20), [e, n, L] = pick(r, [[`${a}${x} + ${b}${y} + ${c}`, 3, [`${a}${x}`, `${b}${y}`, `${c}`]], [`${a}${x}${y} + ${b}`, 2, [`${a}${x}${y}`, `${b}`]], [`${a}${x} + ${b}(${y} + ${c}) + ${d}`, 3, [`${a}${x}`, `${b}(${y} + ${c})`, `${d}`]], [`${a}${x}² + ${b}${x} + ${c}${y} + ${d}`, 4, [`${a}${x}²`, `${b}${x}`, `${c}${y}`, `${d}`]], [`${x} + ${a}${x}${y} + ${b}${y} + ${c}`, 4, [x, `${a}${x}${y}`, `${b}${y}`, `${c}`]], [`${a}(${x} + ${b}) + ${c}${y}`, 2, [`${a}(${x} + ${b})`, `${c}${y}`]]] as [string, number, string[]][]);
  const lt = (e.match(/[a-z]/g) ?? []).length, pl0 = e.split(" ").filter((t) => t === "+").length;
  return nq(l, form(r, `How many terms does ${nb(e)} have?`, `Count the terms of ${nb(e)}. How many are there?`), n, [[pl0 + 1 === n ? pl0 : pl0 + 1, pl0 + 1 === n ? "That counts the plus signs, not the terms." : "A sum in parentheses is part of one term."], [lt + (e.match(/\d+/g) ?? []).length, "That counts every number and every letter."], [lt, "That counts the letters."], [n + 1, "A product such as a number times a letter is one term."], [n - 1, "One term is missing. A single letter or a number alone is a term too."]], `The terms are ${andL(L)}.`);
};
const zC: Gen = (r, l) => {
  const [x, y] = pick(r, LET), [a, b, c] = cf(r, 3), T: Tm[] = shuffled(r, [[a, x], [b, y], [c, ""]] as Tm[]), e = po(T), k = r() < 0.4;
  if (k) return tq(l, form(r, `Which term of ${nb(e)} is the constant?`, `Which part of ${nb(e)} always stays the same, whatever the letters stand for?`), `${c}`, shuffled(r, [[`${a}${x}`, `It changes with ${x}.`], [`${b}${y}`, `It changes with ${y}.`], [`${a}`, `${a} is a coefficient; the term is ${a}${x}.`], [`${b}`, `${b} is a coefficient; the term is ${b}${y}.`]] as TCand[]), "A constant is a term without a letter.");
  const t = T.map(([n, v]) => `${n}${v}`), i = int(r, 0, 2), o = t.findIndex((_, j) => j !== i);
  return tq(l, form(r, `Which of these is one term of ${nb(e)}?`, `Which is a term of the expression ${nb(e)}?`), t[i], shuffled(r, [[`${t[0]} + ${t[1]}`, "These are two terms."], [`${[a, b][int(r, 0, 1)]}`, "That is only the coefficient of a term."], [`${b}${x}`, "This number belongs to the other letter."], [`${t[1]} + ${t[2]}`, "These are two terms."]] as TCand[]).filter(([z]) => !t.includes(z) || z === t[o]), "Terms are the parts that are added.");
};
const zD: Gen = (r, l) => {
  const [x, y] = pick(r, LET), [a, b] = cf(r, 2, 2, 20), n = int(r, 2, 12), i = int(r, 0, 2), t = i === 0 ? x : i === 1 ? `${x}/${n}` : `${n > 2 ? n - 1 : 3}${x}/${n > 2 ? n : 5}`, g: R = i === 0 ? [1, 1] : i === 1 ? [1, n] : [n > 2 ? n - 1 : 3, n > 2 ? n : 5], e = shuffled(r, [t, `${a}${y}`, `${b}`]).join(" + ");
  const q = form(r, `What is the coefficient of ${x} in ${nb(e)}?`, `By what number is ${x} multiplied in ${nb(e)}?`);
  if (i === 0) return nq(l, q, 1, [[a, `That is the coefficient of ${y}.`], [b, `${b} is the constant.`], [a + 1, "The coefficients are not added."], [a + b, "These numbers do not belong to this letter."]], `${x} means 1${x}, so its coefficient is 1.`);
  return vq6(l, q, g, [[[g[1], g[0]], "That fraction is turned upside down."], ...shuffled(r, [[W(g[1]), `${x} is divided by ${g[1]}, not multiplied.`], [W(a), `That is the coefficient of ${y}.`], [W(b), `${b} is the constant.`]] as RC[])], `${t} is the same as ${S(g)} ${X} ${x}.`, "f");
};
const zE: Gen = (r, l) => {
  const v = pick(r, VS), [k, b] = kb(r), F: [string, string][] = [[`${k}(${v} + ${b})`, `A product of ${k} and a sum`], [`${k}${v} + ${b}`, "A sum of a product and a constant"], [`(${v} ${M} ${b}) ${D} ${k}`, "A quotient with a difference in it"], [`${v} ${D} ${k} ${M} ${b}`, "A difference that starts with a quotient"], [`${k}(${v} ${M} ${b})`, `A product of ${k} and a difference`], [`(${v} + ${b}) ${D} ${k}`, "A quotient with a sum in it"]], i = int(r, 0, 5), o = shuffled(r, [0, 1, 2, 3, 4, 5].filter((j) => j !== i));
  return r() < 0.5 ? tq(l, form(r, `Which words describe the parts of ${nb(F[i][0])}?`, `Look at the last step of ${nb(F[i][0])}. What is the whole expression?`), F[i][1], o.map((j): TCand => [F[j][1], `That fits ${F[j][0]}.`]), "The last step gives the name: a sum, a difference, a product or a quotient.")
    : tq(l, form(r, `Which expression is ${F[i][1][0].toLowerCase() + F[i][1].slice(1)}?`, `"${F[i][1]}": which expression is this?`), F[i][0], o.map((j): TCand => [F[j][0], `This is ${F[j][1][0].toLowerCase() + F[j][1].slice(1)}.`]), "The last step gives the name: a sum, a difference, a product or a quotient.");
};
const zF: Gen = (r, l) => {
  const [x, y] = pick(r, LET), [a, b, c] = cf(r, 3, 2, 15), P = (l2: Tm[]) => po(shuffled(r, l2)), g = P([[a, x], [b, y], [c, ""]]);
  const w: TCand[] = [[P([[c, x], [b, y], [a, ""]]), `Its constant is ${a}, and the coefficient of ${x} is ${c}.`], [P([[a, y], [b, x], [c, ""]]), `Here ${a} is the coefficient of ${y}.`], [P([[a, x], [c, ""]]), "It has only two terms."], [P([[a, x], [b, y], [b, `${x}²`], [c, ""]]), "It has four terms."], [`${a}(${x} + ${c}) + ${b}${y}`, "It has only two terms: the parentheses belong to one term."]];
  return tq(l, form(r, `Which expression has 3 terms, the constant ${c}, and the coefficient ${a} for ${x}?`, `The coefficient of ${x} is ${a}, the constant is ${c}, and there are 3 terms. Which expression is it?`), g, shuffled(r, w), `Its terms are ${a}${x}, ${b}${y} and ${c}.`);
};

// ======================= 3.5.1 values of variable expressions =======================
const askV = (r: Rnd, e: string, vars: Record<string, string>) => form(r, `Find the value of ${nb(e)} for ${given(vars)}.`, `Evaluate ${nb(e)} when ${given(vars)}.`);
const vals = (r: Rnd, l: Level, q: string, e: string, vars: Record<string, string>, first: RC[] = [], ex: Partial<Question> = {}, post = "") => {
  const t = put(e, vars), m = /(\d+)([a-z])(?![⁰¹²³⁴⁵⁶⁷⁸⁹])/.exec(e), j: RC[] = [];
  if (m && /^\d+$/.test(vars[m[2]]) && kd(t) === "w") { const c = `${m[1]}${vars[m[2]]}`, z = run(put(e.replace(m[0], c), vars)); if (z) j.push([z.v, `${m[1]}${m[2]} means ${m[1]} ${X} ${m[2]}, not ${c}.`]); }
  return vq6(l, q, val(t), [...first, ...shuffled(r, [...j, ...slipsOf(r, t)])], `Put the numbers in: ${t}. ${how(t)}${post}`, kd(t), ex);
};
/** numbers for a pattern with letters: A to F are numbers of the expression, `v` gives the values of its letters */
const mv = (pat: string, g: Record<string, () => number | string>, v: () => Record<string, string>, ok: (t: string) => boolean = () => true): [string, Record<string, string>] => re(() => {
  const x = Object.fromEntries(Object.entries(g).map(([k, f]) => [k, String(f())])), e = pat.replace(/[A-F]/g, (c) => x[c]), vs = v(), t = put(e, vs); return run(t) && ok(t) ? [e, vs] : undefined;
});
const N0 = (r: Rnd, a: number, b: number) => String(int(r, a, b));
const v1A: Gen = (r, l) => { const x = pick(r, VS), [e, v] = r() < 0.6 ? mv(`A${x} + B`, { A: n1(r, 3, 12), B: n1(r, 5, 60) }, () => ({ [x]: N0(r, 11, 35) })) : mv(`B − A${x}`, { A: n1(r, 3, 9), B: n1(r, 80, 250) }, () => ({ [x]: N0(r, 6, 25) })); return vals(r, l, askV(r, e, v), e, v); };
const v1B: Gen = (r, l) => { const [x, y] = pick(r, LET), [e, v] = pick(r, [() => mv(`A${x} − B${y}`, { A: n1(r, 3, 12), B: n1(r, 2, 9) }, () => ({ [x]: N0(r, 8, 20), [y]: N0(r, 2, 12) }), (t) => uniq(t.split(" ")).length > 5), () => mv(`A${x} + ${y} ÷ B`, { A: n1(r, 3, 12), B: n1(r, 2, 9) }, () => ({ [x]: N0(r, 3, 20), [y]: N0(r, 12, 90) })), () => mv(`${x}${y} + A${x}`, { A: n1(r, 3, 12) }, () => ({ [x]: N0(r, 4, 15), [y]: N0(r, 3, 12) }))])(); return vals(r, l, askV(r, e, v), e, v); };
const v1C: Gen = (r, l) => { const x = pick(r, VS), [e, v] = pick(r, [() => mv(`A${x}² + B`, { A: n1(r, 2, 9), B: n1(r, 3, 60) }, () => ({ [x]: N0(r, 3, 12) })), () => mv(`B − A${x}²`, { A: n1(r, 2, 5), B: n1(r, 90, 400) }, () => ({ [x]: N0(r, 3, 9) })), () => mv(`A${x}³ + B`, { A: n1(r, 2, 6), B: n1(r, 3, 60) }, () => ({ [x]: N0(r, 2, 5) }))])(); return vals(r, l, askV(r, e, v), e, v); };
const v1D: Gen = (r, l) => { const [x, y] = pick(r, LET), [e, v] = pick(r, [() => mv(`A(${x} − ${y}) + B`, { A: n1(r, 3, 12), B: n1(r, 4, 50) }, () => ({ [x]: N0(r, 12, 30), [y]: N0(r, 2, 11) })), () => mv(`(${x} + ${y})² ÷ A`, { A: n1(r, 2, 9) }, () => ({ [x]: N0(r, 2, 9), [y]: N0(r, 2, 9) })), () => mv(`A(${x} + ${y})²`, { A: n1(r, 2, 6) }, () => ({ [x]: N0(r, 2, 6), [y]: N0(r, 2, 6) }))])(); return vals(r, l, askV(r, e, v), e, v); };
const v1E: Gen = (r, l) => {
  const x = pick(r, VS), v = int(r, 3, 9), max = r() < 0.5, c = re(() => { const o = [`${int(r, 5, 12)}${x} + ${int(r, 2, 20)}`, `${int(r, 2, 4)}${x}²`, `(${x} + ${int(r, 1, 4)})²`, `${x}³ ${M} ${int(r, 2, 20)}`, `${int(r, 3, 8)}(${x} + ${int(r, 2, 9)})`, `${int(r, 90, 190)} ${M} ${int(r, 2, 9)}${x}`], w = shuffled(r, o).slice(0, 4).map((e) => ({ e, x: run(put(e, { [x]: String(v) })) })); return w.every((z) => z.x) && uniq(w.map((z) => z.x!.t)).length === 4 ? w.map((z) => ({ e: z.e, n: z.x!.v[0] })) : undefined; }), g = c.reduce((p, q) => ((max ? q.n > p.n : q.n < p.n) ? q : p)), T = (z: { e: string; n: number }) => `For ${x} = ${v} it is ${put(z.e, { [x]: String(v) })} = ${cm(z.n)}.`;
  return tq(l, form(r, `Which expression has the ${max ? "greatest" : "least"} value for ${x}${NB}=${NB}${v}?`, `Put ${x}${NB}=${NB}${v} into all four. Which value is the ${max ? "greatest" : "least"}?`), g.e, shuffled(r, c.filter((z) => z !== g)).map((z): TCand => [z.e, T(z)]), T(g));
};
const v1F: Gen = (r, l) => { const [x, y] = pick(r, LET), [e, v] = pick(r, [() => mv(`A${x}² − B${x} + C`, { A: n1(r, 2, 6), B: n1(r, 2, 9), C: n1(r, 3, 40) }, () => ({ [x]: N0(r, 4, 9) }), (t) => uniq(t.match(/\d+/g)!).length > 3), () => mv(`[A(${x} + ${y}) − ${y}²] ÷ B`, { A: n1(r, 4, 9), B: n1(r, 2, 6) }, () => ({ [x]: N0(r, 3, 12), [y]: N0(r, 2, 6) })), () => mv(`${x}² + A${x}${y} − ${y}²`, { A: n1(r, 2, 5) }, () => ({ [x]: N0(r, 4, 12), [y]: N0(r, 2, 7) }), (t) => uniq(t.match(/\d+/g)!).length > 2)])(); return vals(r, l, askV(r, e, v), e, v); };

// ======================= 3.5.2 with decimals, fractions and mixed numbers =======================
const okD = (t: string) => neat(run(t)!), okF = (t: string) => lowD(run(t)!) && t.includes("/");
const v2A: Gen = (r, l) => { const x = pick(r, VS), [e, v] = pick(r, [() => mv(`A${x} + B`, { A: n1(r, 3, 12), B: dT(r, 11, 99) }, () => ({ [x]: dT(r, 11, 95)()! }), okD), () => mv(`B − A${x}`, { A: n1(r, 3, 9), B: n1(r, 60, 99) }, () => ({ [x]: dT(r, 11, 65)()! }), okD)])(); return vals(r, l, askV(r, e, v), e, v); };
const v2B: Gen = (r, l) => { const x = pick(r, VS), [e, v] = pick(r, [() => mv(`A${x} + B`, { A: n1(r, 3, 12), B: n1(r, 2, 15) }, () => ({ [x]: fT(r)() }), okF), () => mv(`A${x} − B`, { A: n1(r, 2, 9), B: n1(r, 1, 6) }, () => ({ [x]: mT(r, 4)() }), okF)])(); return vals(r, l, askV(r, e, v), e, v); };
const v2C: Gen = (r, l) => { const x = pick(r, VS), [e, v] = pick(r, [() => mv(`A${x}²`, { A: n1(r, 2, 12) }, () => ({ [x]: fT(r, [2, 3, 4, 5])() }), okF), () => mv(`A${x}² + B`, { A: n1(r, 2, 9), B: n1(r, 1, 9) }, () => ({ [x]: fT(r, [2, 3, 4])() }), okF), () => mv(`A${x}²`, { A: n1(r, 2, 9) }, () => ({ [x]: dT(r, 2, 15)()! }), okD)])(); return vals(r, l, askV(r, e, v), e, v); };
const v2D: Gen = (r, l) => { const [x, y] = pick(r, LET), [e, v] = pick(r, [() => mv(`${x} ÷ ${y} + A`, { A: n1(r, 1, 9) }, () => ({ [x]: fT(r)(), [y]: fT(r)() }), (t) => okF(t) && red(run(t)!.m[0])[0] !== red(run(t)!.m[0])[1]), () => mv(`${x}${y} + ${y}`, {}, () => ({ [x]: mT(r, 3)(), [y]: fT(r)() }), okF)])(); return vals(r, l, askV(r, e, v), e, v); };
const v2E: Gen = (r, l) => { const [x, y] = pick(r, LET), [e, v] = pick(r, [() => mv(`A${x} + B${y}`, { A: n1(r, 2, 12), B: n1(r, 2, 12) }, () => ({ [x]: dT(r, 11, 95)()!, [y]: dT(r, 2, 60)()! }), okD), () => mv(`A(${x} − ${y}) + ${y}`, { A: n1(r, 2, 9) }, () => ({ [x]: dT(r, 41, 99)()!, [y]: dT(r, 2, 40)()! }), okD), () => mv(`${x} ÷ ${y} − A`, { A: n1(r, 1, 6) }, () => ({ [x]: dT(r, 41, 199)()!, [y]: dT(r, 2, 15)()! }), okD)])(); return vals(r, l, askV(r, e, v), e, v); };
const v2F: Gen = (r, l) => { const [x, y] = pick(r, LET), [e, v] = pick(r, [() => mv(`A(${x} + ${y})²`, { A: n1(r, 2, 9) }, () => ({ [x]: fT(r, [2, 3, 4])(), [y]: fT(r, [2, 3, 4])() }), okF), () => mv(`(${x} − ${y}) ÷ ${y}`, {}, () => ({ [x]: mT(r, 4)(), [y]: fT(r)() }), okF), () => mv(`A${x} − B${y}`, { A: n1(r, 3, 9), B: n1(r, 2, 6) }, () => ({ [x]: mT(r, 4)(), [y]: fT(r)() }), okF)])(); return vals(r, l, askV(r, e, v), e, v); };

// ======================= 3.5.3 word problems (units) =======================
const u1A: Gen = (r, l) => {
  const c = int(r, 12, 60), k = int(r, 4, 18), h = int(r, 3, 12), [s, v, w] = pick(r, [[`Renting a canoe costs 0 dollars for h hours.`, "h", "hours"], [`A club costs 0 dollars for m months.`, "m", "months"], [`A party for p people costs 0 dollars.`, "p", "people"]]), e = `${c} + ${k}${v}`;
  return vals(r, l, `${s.replace("0", nb(e))} ${form(r, `How many dollars is it for ${h} ${w}?`, `What is the cost in dollars for ${h} ${w}?`)}`, e, { [v]: String(h) });
};
const u1B: Gen = (r, l) => {
  const mu = many(u("m", "cm")), a = dT(r, 21, u(95, 195))()!, b = dT(r, 11, u(60, 90))()!, e = "2(a + b)";
  return vals(r, l, form(r, `The perimeter of a rectangle with the sides a and b is 2(a${NB}+${NB}b). How many ${mu} is it for a${NB}=${NB}${a} ${mu} and b${NB}=${NB}${b} ${mu}?`, `A rectangle is a ${mu} long and b ${mu} wide, so it is 2(a${NB}+${NB}b) ${mu} around. How many ${mu} is that for a${NB}=${NB}${a} and b${NB}=${NB}${b}?`), e, { a, b }, [[red(fMul(pv(a), pv(b))), "That multiplies the two sides, as for the area."]]);
};
const u1C: Gen = (r, l) => {
  const s = u(pick(r, ["6", "8", "11", "12", "1.5", "2.5", "0.5", "1.2"]), pick(r, ["7", "9", "10", "13", "1/2", "3/4", "1 1/2", "2 1/2"])), vol = r() < 0.5, e = vol ? "s³" : "6s²", mu = u("centimeter", "inch"), ms = u("centimeters", "inches"), v = val(put(e, { s }));
  return vals(r, l, vol ? form(r, `The volume of a cube with the edge s is s³. How many cubic ${ms} is it for an edge of ${s} ${s === "0.5" || /^\d\/\d$/.test(s) ? mu : ms}?`, `A cube has edges of s ${ms} and a volume of s³ cubic ${ms}. What is its volume in cubic ${ms} for s${NB}=${NB}${s}?`) : form(r, `The six faces of a cube with the edge s have the area 6s² together. How many square ${ms} is that for an edge of ${s} ${s === "0.5" || /^\d\/\d$/.test(s) ? mu : ms}?`, `A cube with edges of s ${ms} needs 6s² square ${ms} of paper. How many square ${ms} is that for s${NB}=${NB}${s}?`), e, { s }, vol ? [[red(fMul(pv(s), pv(s))), "That is the area of one face."], [red(fMul([6, 1], fMul(pv(s), pv(s)))), "That is the area of all six faces."]] : [[red(fMul(pv(s), pv(s))), "That is only one of the six faces."], [red(fMul(fMul(pv(s), pv(s)), pv(s))), "That is the volume."]].filter(([x]) => !eqR(x as R, v)) as RC[]);
};
const u1D: Gen = (r, l) => {
  const mu = many("km"), o = one("km"), c = dT(r, 21, 59)()!, k = u(pick(r, ["1.4", "1.6", "1.8", "2.2"]), pick(r, ["2.4", "2.6", "2.8", "3.2"])), d = N0(r, u(6, 4), u(25, 18)), e = `${c} + ${k}d`;
  return vals(r, l, form(r, `A taxi ride of d ${mu} costs ${nb(e)} dollars. How many dollars do you pay for ${d} ${mu}?`, `A taxi takes $${Number(c).toFixed(2)} at the start and $${Number(k).toFixed(2)} for each ${o}: ${nb(e)}. How many dollars does a ride of ${d} ${mu} cost?`), e, { d });
};
const u1E: Gen = (r, l) => {
  const mu = many("km"), [a, b] = [N0(r, u(12, 8), u(24, 15)), N0(r, u(4, 2), u(7, 4))], x = mT(r, 3, [2, 3, 4])(), y = re(() => { const y = fT(r, [2, 3, 4])(); return okF(`${a} ${X} ${x} + ${b} ${X} ${y}`) || okF(`${a} ${X} 1/2 + ${b} ${X} ${y}`) ? y : undefined; }), e = `${a}x + ${b}y`;
  return vals(r, l, form(r, `Someone bikes ${a} ${mu} an hour for x hours and walks ${b} ${mu} an hour for y hours. How many ${mu} is that for ${given({ x, y })}?`, `A trip of x hours biking and y hours walking is ${nb(e)} ${mu} long. How many ${mu} is it for ${given({ x, y })}?`), e, { x, y }, [[red(fMul([Number(a) + Number(b), 1], V(`${x} + ${y}`))), "Each time belongs only to its own speed."]]);
};
const u1F: Gen = (r, l) => {
  const [c, k, d, m, n] = re(() => { const c = int(r, 15, 60), k = int(r, 3, 9), d = int(r, 5, 40), m = int(r, 5, 15), n = int(r, 6, 24), A = c + k * n, B = d + m * n; return c > d && m > k && Math.abs(A - B) > 3 ? [c, k, d, m, n] : undefined; }), A = c + k * n, B = d + m * n, [x, y] = two(r), P = `${c} + ${k}n`, Q = `${d} + ${m}n`;
  return nq(l, form(r, `Pool Blue costs ${nb(P)} dollars for n visits, and Pool Green costs ${nb(Q)} dollars. How many dollars less is the cheaper one for ${n} visits?`, `After n weeks ${x} has saved ${nb(P)} dollars, and ${y} has saved ${nb(Q)} dollars. How many dollars apart are they after ${n} weeks?`), Math.abs(A - B), shuffled(r, [[A, `That is only ${P}.`], [B, `That is only ${Q}.`], [A + B, "That adds the two amounts."], [c - d, `That is the difference for n = 0.`], [(m - k) * n, `The ${c} and the ${d} are different too.`]] as Cand[]), `${put(P, { n: String(n) })} = ${A} and ${put(Q, { n: String(n) })} = ${B}. ${Math.max(A, B)} ${M} ${Math.min(A, B)} = ${Math.abs(A - B)}.`);
};

// ======================= 3.6.1 multiply with the distributive property =======================
const askE = (r: Rnd, e: string) => form(r, `Which expression is equivalent to ${nb(e)}?`, `Use the distributive property to write ${nb(e)} without parentheses.`);
const D1A: Gen = (r, l) => {
  const x = pick(r, VS), [a, b] = re(() => { const a = int(r, 3, 12), b = int(r, 4, 25); return a !== b ? [a, b] : undefined; }), s = r() < 0.6 ? "+" : M, sg = s === "+" ? 1 : -1;
  return aq(l, askE(r, `${a}(${x} ${s} ${b})`), po([[a, x], [sg * a * b, ""]]), shuffled(r, [[po([[a, x], [sg * b, ""]]), `${b} is multiplied by ${a} too.`], [po([[1, x], [sg * a * b, ""]]), `${x} is multiplied by ${a} too.`], [po([[a, x], [sg * (a + b), ""]]), `${a} and ${b} are multiplied, not added.`], [po([[a, x], [-sg * a * b, ""]]), `The sign in the parentheses is ${s}.`]] as TCand[]), `${a} ${X} ${x} = ${a}${x} and ${a} ${X} ${b} = ${a * b}.`);
};
const D1B: Gen = (r, l) => {
  const x = pick(r, VS), [a, b, c] = cf(r, 3, 2, 12), s = r() < 0.5 ? "+" : M, sg = s === "+" ? 1 : -1;
  return aq(l, askE(r, `${a}(${b}${x} ${s} ${c})`), po([[a * b, x], [sg * a * c, ""]]), shuffled(r, [[po([[a * b, x], [sg * c, ""]]), `${c} is multiplied by ${a} too.`], [po([[a + b, x], [sg * a * c, ""]]), `${a} and ${b} are multiplied, not added.`], [po([[a * b, x], [-sg * a * c, ""]]), `The sign in the parentheses is ${s}.`], [po([[b, x], [sg * a * c, ""]]), `${b}${x} is multiplied by ${a} too.`]] as TCand[]), `${a} ${X} ${b}${x} = ${a * b}${x} and ${a} ${X} ${c} = ${a * c}.`);
};
const D1C: Gen = (r, l) => {
  const [x, y] = pick(r, LET), [a, b, c] = cf(r, 3, 2, 12), s = r() < 0.6 ? "+" : M, sg = s === "+" ? 1 : -1, back = r() < 0.4;
  return aq(l, askE(r, back ? `(${b}${x} ${s} ${c}${y}) ${X} ${a}` : `${a}(${b}${x} ${s} ${c}${y})`), po([[a * b, x], [sg * a * c, y]]), shuffled(r, [[back ? po([[b, x], [sg * a * c, y]]) : po([[a * b, x], [sg * c, y]]), `Both terms are multiplied by ${a}.`], [`${a * (b + c)}${x}${y}`, "Terms with different letters stay apart."], [po([[a + b, x], [sg * (a + c), y]]), "The numbers are multiplied, not added."], [po([[a * c, x], [sg * a * b, y]]), "The two numbers are switched."]] as TCand[]), `${a} ${X} ${b}${x} = ${a * b}${x} and ${a} ${X} ${c}${y} = ${a * c}${y}.`);
};
const D1D: Gen = (r, l) => {
  const [x, y] = pick(r, LET), [a, b, c, d] = cf(r, 4, 2, 11);
  return aq(l, askE(r, `${a}(${b}${x} + ${c}${y} + ${d})`), po([[a * b, x], [a * c, y], [a * d, ""]]), shuffled(r, [[po([[a * b, x], [a * c, y], [d, ""]]), `The last number, ${d}, is multiplied by ${a} too.`], [po([[a * b, x], [c, y], [d, ""]]), `Every term is multiplied by ${a}, not only the first one.`], [po([[a * b, x], [a * (c + d), y]]), `${c}${y} and ${d} are not like terms.`], [po([[a + b, x], [a + c, y], [a + d, ""]]), "The numbers are multiplied, not added."]] as TCand[]), `Multiply each of the three terms by ${a}.`);
};
const D1E: Gen = (r, l) => {
  const x = pick(r, VS), fr = r() < 0.6, n = pick(r, [2, 3, 4, 5, 6]), t = re(() => { const t = int(r, 1, n - 1); return gcd(t, n) === 1 ? t : undefined; }), [b, c] = cf(r, 2, 2, 9);
  if (fr) return aq(l, askE(r, `${t}/${n} (${n * b}${x} + ${n * c})`), po([[t * b, x], [t * c, ""]]), shuffled(r, [[po([[t * b, x], [n * c, ""]]), `${n * c} is multiplied by ${t}/${n} too.`], [po([[n * b, x], [t * c, ""]]), `${n * b}${x} is multiplied by ${t}/${n} too.`], ...(t > 1 ? [[po([[b, x], [c, ""]]), `That is only 1/${n} of it.`] as TCand] : [[po([[n * n * b, x], [n * n * c, ""]]), `That multiplies by ${n}, not by 1/${n}.`] as TCand]), [po([[t * (b + c), x]]), "The two terms are not like terms."]] as TCand[]), `${t}/${n} ${X} ${n * b} = ${t * b} and ${t}/${n} ${X} ${n * c} = ${t * c}.`);
  const k = pick(r, [2, 4, 6, 8]), d = `0.${k}`, P = (z: number): R => [k * z, 10], B = 5 * b, Cc = 5 * c;
  return aq(l, askE(r, `${d}(${B}${x} + ${Cc})`), po([[P(B), x], [P(Cc), ""]]), shuffled(r, [[po([[P(B), x], [Cc, ""]]), `${Cc} is multiplied by ${d} too.`], [po([[B, x], [P(Cc), ""]]), `${B}${x} is multiplied by ${d} too.`], [po([[k * B, x], [k * Cc, ""]]), `That multiplies by ${k}, not by ${d}.`], [po([[P(B + Cc), x]]), "The two terms are not like terms."]] as TCand[]), `${d} ${X} ${B} = ${(k * B) / 10} and ${d} ${X} ${Cc} = ${(k * Cc) / 10}.`);
};
const D1F: Gen = (r, l) => {
  const [x, y] = pick(r, LET), [a, b, c] = cf(r, 3, 2, 12);
  if (r() < 0.5) return nq(l, form(r, `___(${b}${x} + ${c}) = ${a * b}${x} + ${a * c}. What number is missing, if this is true for every ${x}?`, `What number belongs in front, so that the two sides are equivalent? ___(${b}${x} + ${c}) = ${a * b}${x} + ${a * c}`), a, shuffled(r, [[a * b - b, "Divide, do not subtract."], [a * c - c, "Divide, do not subtract."], [a * b, `That is the coefficient on the right; divide it by ${b}.`], [a + 1, `${a + 1} ${X} ${b} = ${(a + 1) * b}, not ${a * b}.`], [a - 1, `${a - 1} ${X} ${b} = ${(a - 1) * b}, not ${a * b}.`], [a * c, `That is the constant on the right; divide it by ${c}.`]] as Cand[]), `${a * b} ${D} ${b} = ${a} and ${a * c} ${D} ${c} = ${a}.`);
  return aq(l, askE(r, `${a}${x}(${y} + ${c})`), `${a}${x}${y} + ${a * c}${x}`, shuffled(r, [[`${a}${x}${y} + ${a * c}`, `${c} is multiplied by ${x} too.`], [`${a}${x}${y} + ${c}`, `${c} is multiplied by ${a}${x} too.`], [`${a}${x} + ${a}${y} + ${a * c}`, `${x} and ${y} are multiplied, not added.`], [`${a * (c + 1)}${x}${y}`, "The two terms are not like terms."]] as TCand[]), `${a}${x} ${X} ${y} = ${a}${x}${y} and ${a}${x} ${X} ${c} = ${a * c}${x}.`);
};

// ======================= 3.6.2 factor variable expressions =======================
const askF = (r: Rnd, e: string) => form(r, `Factor ${nb(e)} with the greatest common factor in front. Which is right?`, `Write ${nb(e)} as a product with the greatest common factor in front. Which is right?`);
/** g(a·x ± b·y …): the right product, one with a lesser factor, one term not divided, and others */
const fact = (r: Rnd, l: Level, g: number, t: [number, string][], extra: TCand[] = []) => {
  const e = po(t.map(([n, v]): Tm => [g * n, v])), d = below(g), L = t.length - 1, P = (f: number, z: Tm[]) => `${f}(${po(z)})`, last = t[L], dv = (n: number) => Math.abs(n);
  return tq(l, askF(r, e), P(g, t), shuffled(r, [...(d > 1 ? [[P(d, t.map(([n, v]): Tm => [(g / d) * n, v])), `The value is right, but ${d} is not the greatest common factor.`] as TCand] : []), [P(g, t.map(([n, v], i): Tm => [i === L ? g * n : n, v])), `${dv(g * last[0])}${last[1]} must be divided by ${g} too.`], [P(g, t.map(([n, v], i): Tm => [i ? n : g * n, v])), `${dv(g * t[0][0])}${t[0][1]} must be divided by ${g} too.`], ...extra] as TCand[]), `${andL(t.map(([n, v]) => `${g} ${X} ${tm(dv(n), v)} = ${tm(dv(g * n), v)}`))}.`);
};
const D2A: Gen = (r, l) => { const x = pick(r, VS), g = pick(r, [4, 6, 8, 9, 10, 12, 14, 15]), [a, b] = cop(r, 2, 9); return fact(r, l, g, [[a, x], [b, ""]], [[`${g}(${a + b}${x})`, "The two terms are not like terms."]]); };
const D2B: Gen = (r, l) => { const x = pick(r, VS), g = pick(r, [6, 8, 9, 10, 12, 14, 15, 16, 18]), [a, b] = cop(r, 1, 9); return fact(r, l, g, [[a, x], [-b, ""]], [[`${g}(${po([[a, x], [b, ""]])})`, "The sign stays a minus sign."]]); };
const D2C: Gen = (r, l) => { const [x, y] = pick(r, LET), g = pick(r, [6, 8, 9, 10, 12, 14, 15, 16, 18]), [a, b] = cop(r, 1, 9); return fact(r, l, g, [[a, x], [b, y]], [[`${g}(${po([[b, x], [a, y]])})`, "The two numbers are switched."]]); };
const D2D: Gen = (r, l) => {
  const x = pick(r, VS), g = int(r, 4, 15), [a, b] = cop(r, 2, 12), s = r() < 0.6 ? "+" : M, i = int(r, 0, 1), e = `${g * a}${x} ${s} ${g * b}`;
  return i ? tq(l, form(r, `${nb(e)} = ${g}(___ ${s} ${b}). What is missing?`, `What belongs in the blank? ${g}(___ ${s} ${b}) = ${nb(e)}`), `${a}${x}`, shuffled(r, [[`${a}`, `The letter ${x} is missing.`], [`${g * a}${x}`, `${g * a}${x} must be divided by ${g}.`], [`${g * a - g}${x}`, "Divide, do not subtract."], [`${a + 1}${x}`, `${g} ${X} ${a + 1} = ${g * (a + 1)}, not ${g * a}.`]] as TCand[]), `${g} ${X} ${a}${x} = ${g * a}${x}.`)
    : tq(l, form(r, `${nb(e)} = ${g}(${a}${x} ${s} ___). What is missing?`, `What belongs in the blank? ${g}(${a}${x} ${s} ___) = ${nb(e)}`), `${b}`, shuffled(r, [[`${b}${x}`, "The constant has no letter."], [`${g * b}`, `${g * b} must be divided by ${g}.`], [`${g * b - g}`, "Divide, do not subtract."], [`${b + 1}`, `${g} ${X} ${b + 1} = ${g * (b + 1)}, not ${g * b}.`]] as TCand[]), `${g} ${X} ${b} = ${g * b}.`);
};
const D2E: Gen = (r, l) => {
  const [x, y] = pick(r, LET), g = pick(r, [4, 6, 8, 9, 10, 12, 14, 15]), t = re(() => { const t = [int(r, 2, 9), int(r, 2, 9), int(r, 2, 9)]; return uniq(t).length === 3 && gcd(gcd(t[0], t[1]), t[2]) === 1 ? t : undefined; });
  return fact(r, l, g, [[t[0], x], [t[1], y], [t[2], ""]], [[`${g}(${po([[t[0], x], [t[1], y]])})`, `The term ${g * t[2]} is left out.`]]);
};
const D2F: Gen = (r, l) => {
  const x = pick(r, ["x", "n", "w"]), [a, b] = cop(r, 2, 9);
  if (r() < 0.5) { const g = int(r, 3, 12); return aq(l, form(r, `A rectangle has the area ${g * a}${x} + ${g * b} square units and is ${g} units wide. Which expression is its length?`, `${g} equal boxes hold ${g * a}${x} + ${g * b} oranges in all. Which expression is the number of oranges in one box?`), `${a}${x} + ${b}`, shuffled(r, [[`${a}${x} + ${g * b}`, `${g * b} must be divided by ${g} too.`], [`${g * a}${x} + ${b}`, `${g * a}${x} must be divided by ${g} too.`], [`${g * a - g}${x} + ${b}`, "Divide, do not subtract."], [`${a + b}${x}`, "The two terms are not like terms."]] as TCand[]), `${g}(${a}${x} + ${b}) = ${g * a}${x} + ${g * b}.`); }
  const g = int(r, 2, 9), sq = r() < 0.5, y = "y", e = sq ? `${g * a}${x}² + ${g * b}${x}` : `${g * a}${x}${y} + ${g * b}${x}`, i = sq ? `${a}${x}` : `${a}${y}`;
  return aq(l, form(r, `The number ${g} and the letter ${x} are common factors in ${nb(e)}. Which product is equivalent to it?`, `${nb(e)} has the common factor ${g}${x}. Which product is equivalent to it?`), `${g}${x}(${i} + ${b})`, shuffled(r, [[`${g}${x}(${i} + ${b}${x})`, `The letter ${x} is already in front.`], [`${g}(${i} + ${b})`, `The letter ${x} is missing in front.`], [`${g}${x}(${i} + ${g * b})`, `${g * b}${x} must be divided by ${g} too.`], [`${g}${x}(${a} + ${b})`, "One letter is lost in the first term."]] as TCand[]), `${g}${x} ${X} ${i} = ${sq ? `${g * a}${x}²` : `${g * a}${x}${y}`} and ${g}${x} ${X} ${b} = ${g * b}${x}.`);
};

// ======================= 3.6.3 properties =======================
const PR = ["Commutative property of addition", "Associative property of addition", "Commutative property of multiplication", "Associative property of multiplication", "Distributive property", "Identity property of addition", "Identity property of multiplication"];
const PWHY = ["The two terms change places.", "The parentheses move to other terms of the sum.", "The two factors change places.", "The parentheses move to other factors.", "Each term in the parentheses is multiplied.", "Adding 0 changes nothing.", "Multiplying by 1 changes nothing."];
/** an equation for each property */
const law = (r: Rnd, i: number): string => { const x = pick(r, VS), [a, b, c] = cf(r, 3, 2, 30); return [`${a} + ${b}${x} = ${b}${x} + ${a}`, `(${x} + ${a}) + ${b} = ${x} + (${a} + ${b})`, `(${x} + ${a}) ${X} ${b} = ${b} ${X} (${x} + ${a})`, `${a} ${X} (${b} ${X} ${x}) = (${a} ${X} ${b}) ${X} ${x}`, `${a}(${x} + ${b}) = ${a}${x} + ${a * b}`, `${c}${x} + 0 = ${c}${x}`, `1 ${X} ${c}${x} = ${c}${x}`][i]; };
const D3A: Gen = (r, l) => { const i = int(r, 0, 6), o = shuffled(r, [0, 1, 2, 3, 4, 5, 6].filter((j) => j !== i)); return tq(l, form(r, `Which property does ${law(r, i)} show?`, `Why is ${law(r, i)} true for every value of the letter?`), PR[i], o.map((j): TCand => [PR[j], `That property would look like this: ${law(r, j)}.`]), PWHY[i]); };
const D3B: Gen = (r, l) => {
  const x = pick(r, VS), [a, b, c] = cf(r, 3, 3, 25), i = int(r, 0, 2);
  if (i === 0) return aq(l, form(r, `Which expression is equivalent to (${x} + ${a}) + ${b}?`, `Write (${x} + ${a}) + ${b} with only one plus sign. Which is right?`), `${x} + ${a + b}`, shuffled(r, [[`${x} + ${a * b}`, `${a} and ${b} are added, not multiplied.`], [`${a + b}${x}`, `${x} is added, not multiplied.`], [`${b}${x} + ${a}`, `${b} is added, not multiplied.`], [`2${x} + ${a + b}`, `${x} is there only once.`]] as TCand[]), `Group the numbers: ${a} + ${b} = ${a + b}.`);
  const k = int(r, 2, 9), m = re(() => { const m = int(r, 2, 12); return m !== k ? m : undefined; });
  return i === 1 ? aq(l, form(r, `Which expression is equivalent to ${k} ${X} (${m}${x})?`, `Write ${k} ${X} (${m}${x}) with one number and one letter. Which is right?`), `${k * m}${x}`, shuffled(r, [[`${k + m}${x}`, `${k} and ${m} are multiplied, not added.`], [`${k} + ${m}${x}`, `${k} is multiplied, not added.`], [`${k * m} + ${x}`, `${x} is a factor.`], [`${k}${m}${x}`, "Multiply the two numbers, do not write them side by side."]] as TCand[]), `Group the numbers: ${k} ${X} ${m} = ${k * m}.`)
    : aq(l, form(r, `Which expression is equivalent to ${a} + (${x} + ${c})?`, `Write ${a} + (${x} + ${c}) with only one plus sign. Which is right?`), `${x} + ${a + c}`, shuffled(r, [[`${a}${x} + ${c}`, `${a} is added, not multiplied.`], [`${x} + ${a * c}`, `${a} and ${c} are added, not multiplied.`], [`${a}${x} + ${a * c}`, `There is a plus sign in front of the parentheses, so nothing is multiplied.`], [`${x} + ${Math.abs(a - c)}`, "Both numbers are added."]] as TCand[]), `Change the order and group the numbers: ${a} + ${c} = ${a + c}.`);
};
const D3C: Gen = (r, l) => { const i = int(r, 0, 6), o = shuffled(r, [0, 1, 2, 3, 4, 5, 6].filter((j) => j !== i)), n = PR[i][0].toLowerCase() + PR[i].slice(1); return tq(l, form(r, `Which equation shows the ${n}?`, `One of these uses the ${n}. Which one?`), law(r, i), o.map((j): TCand => [law(r, j), `This shows the ${PR[j][0].toLowerCase() + PR[j].slice(1)}.`]), PWHY[i]); };
const D3D: Gen = (r, l) => {
  const x = pick(r, VS), [k, a] = re(() => { const k = pick(r, [4, 6, 8, 9, 10, 12]), a = int(r, 3, 15); return k !== a ? [k, a] : undefined; }), d = pick(r, divs(k).filter((z) => z > 1 && z < k)), e = `${k}(${x} + ${a})`, ok = [`${k}${x} + ${k * a}`, `${k}(${a} + ${x})`, `(${x} + ${a}) ${X} ${k}`, `${d}(${k / d}${x} + ${(k / d) * a})`, `${k * a} + ${k}${x}`], bad: TCand[] = [[`${k}${x} + ${a}`, `${a} is not multiplied by ${k} here.`], [`${k}(${a}${x})`, "Here the sum has become a product."], [`${k} + (${x} + ${a})`, `Here ${k} is added, not multiplied.`], [`${d}(${k / d}${x} + ${a})`, `Here ${a} is multiplied only by ${d}.`]];
  return tq(l, form(r, `Which expression is equivalent to ${nb(e)}?`, `Only one of these is equivalent to ${nb(e)}. Which one?`), pick(r, ok), shuffled(r, bad), `Multiply both terms in the parentheses by ${k}: ${k}${x} + ${k * a}.`);
};
const D3E: Gen = (r, l) => {
  const x = pick(r, VS), [a, b, c] = cf(r, 3, 2, 12), i = int(r, 0, 2), L = [`${a} + ${b}(${x} + ${c})`, `${a} + (${b}${x} + ${b * c})`, `${a} + (${b * c} + ${b}${x})`, `(${a} + ${b * c}) + ${b}${x}`], P = [4, 0, 1];
  return tq(l, `${who(r)} writes ${nb(L[i])} = ${nb(L[i + 1])}. ${form(r, "Which property is used here?", "Which property allows this step?")}`, PR[P[i]], shuffled(r, [0, 1, 2, 3, 4].filter((j) => j !== P[i])).map((j): TCand => [PR[j], `That property would look like this: ${law(r, j)}.`]), PWHY[P[i]]);
};
const D3F: Gen = (r, l) => {
  const x = pick(r, VS), [a, b, c] = cf(r, 3, 2, 9), d = int(r, 11, 30), e = `${a} ${X} (${b}${x}) + (${c} + ${d})`, i = int(r, 0, 1);
  return i ? aq(l, form(r, `Which expression is equivalent to ${nb(e)}?`, `Use the properties to make ${nb(e)} as short as possible. Which is right?`), `${a * b}${x} + ${c + d}`, shuffled(r, [[`${a + b}${x} + ${c + d}`, `${a} and ${b} are multiplied, not added.`], [`${a * b}${x} + ${c * d}`, `${c} and ${d} are added, not multiplied.`], [`${a * b + c + d}${x}`, "A term with a letter and a number are not like terms."], [`${a * b}${x} + ${a * (c + d)}`, `Only ${b}${x} is multiplied by ${a}.`]] as TCand[]), `${a} ${X} ${b} = ${a * b} and ${c} + ${d} = ${c + d}.`)
    : aq(l, form(r, `Which expression is equivalent to (${c} + ${a}${x}) + ${d} + ${b}(${x} + 0)?`, `Use the properties to make (${c} + ${a}${x}) + ${d} + ${b}(${x} + 0) as short as possible. Which is right?`), `${a + b}${x} + ${c + d}`, shuffled(r, [[`${a}${x} + ${c + d}`, `${b} times ${x} is missing.`], [`${a + b}${x} + ${c + d + b}`, `${b} times 0 is 0, not ${b}.`], [`${a * b}${x} + ${c + d}`, `${a}${x} and ${b}${x} are added, not multiplied.`], [`${a + b + c + d}${x}`, "A term with a letter and a number are not like terms."]] as TCand[]), `Change the order: ${a}${x} + ${b}${x} = ${a + b}${x}, and ${c} + ${d} = ${c + d}.`);
};

// ======================= 3.6.4 area models: multiply =======================
const am6 = (side: string, tops: string[], parts?: string[]): Partial<Question> => ({ pic: { kind: "amod", side, tops, parts: parts ?? tops.map(() => "") } });
const askM = (r: Rnd) => form(r, "The large rectangle has two parts. Which expression is its whole area?", "Add the areas of the two parts. Which sum is the whole area?");
const D4A: Gen = (r, l) => { const x = pick(r, VS), [a, b] = cf(r, 2, 2, 12); return aq(l, askM(r), `${a}${x} + ${a * b}`, shuffled(r, [[`${a}${x} + ${b}`, `The second part is ${a} ${X} ${b}.`], [`${x} + ${a * b}`, `The first part is ${a} ${X} ${x}.`], [`${a}${x} + ${a + b}`, "An area is a product of two sides, not a sum."], [`${a * b}${x}`, "Add the two areas, do not multiply them."]] as TCand[]), `The parts are ${a} ${X} ${x} = ${a}${x} and ${a} ${X} ${b} = ${a * b}.`, am6(`${a}`, [x, `${b}`])); };
const D4B: Gen = (r, l) => {
  const x = pick(r, VS), [a, b, c] = cf(r, 3, 2, 12), i = int(r, 0, 1), t = [`${b}${x}`, `${c}`], p = [`${a * b}${x}`, `${a * c}`];
  return aq(l, form(r, "The areas of the parts stand inside. What belongs in the part with the question mark?", "One area is missing in this model. What is it?"), p[i], shuffled(r, i ? [[`${a + c}`, "An area is a product of two sides, not a sum."], [`${c}`, "That is the length above the part."], [`${a * c}${x}`, `The length above this part has no ${x}.`], [`${b * c}`, `The side of this part is ${a}, not ${b}.`]] as TCand[] : [[`${a + b}${x}`, "An area is a product of two sides, not a sum."], [`${b}${x}`, "That is the length above the part."], [`${a * b}`, `The letter ${x} is missing.`], [`${b * c}${x}`, `The side of this part is ${a}, not ${c}.`]] as TCand[]), `${a} ${X} ${t[i]} = ${p[i]}.`, am6(`${a}`, t, p.map((z, j) => (j === i ? "?" : z))));
};
const D4C: Gen = (r, l) => {
  const x = pick(r, VS), [a, b, c] = cf(r, 3, 2, 12);
  return aq(l, form(r, "Which product does this area model show?", "The model shows a multiplication. Which one is it?"), `${a}(${b}${x} + ${c})`, shuffled(r, [[`${b}(${a}${x} + ${c})`, `The side on the left is ${a}.`], [`${a}(${c}${x} + ${b})`, `The letter belongs to the ${b}.`], [`${c}(${b}${x} + ${a})`, `The side on the left is ${a}.`], [`${a} + ${b}${x} + ${c}`, "The side and the length are multiplied."]] as TCand[]), `The side is ${a}, and the length is ${b}${x} + ${c}.`, am6(`${a}`, [`${b}${x}`, `${c}`]));
};
const D4D: Gen = (r, l) => {
  const x = pick(r, VS), [a, b, c] = cf(r, 3, 2, 12), i = int(r, 0, 2), S3 = [`${a}`, `${b}${x}`, `${c}`], q = S3.map((z, j) => (j === i ? "?" : z)), p = [`${a * b}${x}`, `${a * c}`];
  const w: TCand[] = i === 0 ? [[`${a}${x}`, `The letter ${x} is already in the length.`], [`${a * c - c}`, "Divide the area by the length, do not subtract."], [`${a * c}`, "That is an area, not a side."], [`${b}`, `That is the number in ${b}${x}.`], [`${a + 1}`, `${a + 1} ${X} ${c} = ${(a + 1) * c}, not ${a * c}.`]] : i === 1 ? [[`${b}`, `The letter ${x} is missing.`], [`${a * b - a}${x}`, "Divide the area by the side, do not subtract."], [`${a * b}${x}`, "That is the area, not the length."], [`${b + 1}${x}`, `${a} ${X} ${b + 1} = ${a * (b + 1)}, not ${a * b}.`]] : [[`${c}${x}`, `The area ${a * c} has no ${x}.`], [`${a * c - a}`, "Divide the area by the side, do not subtract."], [`${a * c}`, "That is the area, not the length."], [`${c + 1}`, `${a} ${X} ${c + 1} = ${a * (c + 1)}, not ${a * c}.`]];
  return aq(l, form(r, "The areas are given inside. Which side or length is missing?", "What must stand at the question mark, so that the areas are right?"), S3[i], shuffled(r, w), i === 1 ? `${a} ${X} ${b}${x} = ${a * b}${x}.` : `${a} ${X} ${c} = ${a * c}.`, am6(q[0], [q[1], q[2]], p));
};
const D4E: Gen = (r, l) => {
  const [x, y] = pick(r, LET), [a, b, c, d] = cf(r, 4, 2, 11);
  return aq(l, form(r, "The large rectangle has three parts. Which expression is its whole area?", "Add the areas of the three parts. Which sum is the whole area?"), po([[a * b, x], [a * c, y], [a * d, ""]]), shuffled(r, [[po([[a * b, x], [a * c, y], [d, ""]]), `The last part is ${a} ${X} ${d}.`], [po([[a * b, x], [c, y], [d, ""]]), `Every part has the side ${a}.`], [po([[a + b, x], [a + c, y], [a + d, ""]]), "An area is a product of two sides, not a sum."], [po([[a * b, x], [a * (c + d), y]]), `The part with ${d} has no ${y}.`]] as TCand[]), `The parts are ${a * b}${x}, ${a * c}${y} and ${a * d}.`, am6(`${a}`, [`${b}${x}`, `${c}${y}`, `${d}`]));
};
const D4F: Gen = (r, l) => {
  const [x, y] = pick(r, LET), [a, b, c] = cf(r, 3, 2, 9), sq = r() < 0.5, sd = sq ? x : `${a}${x}`, tp = sq ? `${b}${x}` : `${b}${y}`, A1 = sq ? `${b}${x}²` : `${a * b}${x}${y}`, A2 = sq ? `${c}${x}` : `${a * c}${x}`;
  return aq(l, form(r, "The side has a letter too. Which expression is the whole area?", "Look at the side on the left: it is not only a number. Which sum is the area of the two parts together?"), `${A1} + ${A2}`, shuffled(r, [[`${A1} + ${sq ? c : a * c}`, `The second part is ${sd} ${X} ${c}.`], sq ? [`${b + 1}${x} + ${A2}`, `${x} ${X} ${b}${x} is ${b}${x}², not a sum.`] : [`${a * b}${x} + ${a * c}${x}`, `The letter ${y} is missing.`], sq ? [`${2 * b}${x} + ${A2}`, `${x} ${X} ${x} is ${x}², not 2${x}.`] : [`${a * b}${y} + ${a * c}`, `Both parts have the side ${sd}.`], [sq ? `${b + c}${x}²` : `${a * (b + c)}${x}${y}`, "The two areas are not like terms."]] as TCand[]), `${sd} ${X} ${tp} = ${A1} and ${sd} ${X} ${c} = ${A2}.`, am6(sd, [tp, `${c}`]));
};

// ======================= 3.6.5 area models: factor =======================
const D5A: Gen = (r, l) => {
  const x = pick(r, VS), g = pick(r, [4, 6, 8, 9, 10, 12, 14, 15, 16, 18]), [a, b] = cop(r, 2, 9);
  return nq(l, form(r, "The areas of the parts are given. What is the greatest whole number that the side with the question mark can be?", "Both parts have the same side. What is the greatest whole number it can be, if the lengths above have whole numbers too?"), g, [[below(g), `${below(g)} works too, but a greater number is possible.`], [Math.abs(g * a - g * b), `That does not go into both ${g * a} and ${g * b}.`], [2 * g, `That does not go into both ${g * a} and ${g * b}.`], [g * Math.min(a, b), `That does not go into both ${g * a} and ${g * b}.`], [a + b, "That is not a common factor."]].filter(([z]) => z === below(g) || (g * a) % (z as number) || (g * b) % (z as number)) as Cand[], `The greatest common factor of ${g * a} and ${g * b} is ${g}.`, 1, am6("?", ["", ""], [`${g * a}${x}`, `${g * b}`]));
};
const D5B: Gen = (r, l) => {
  const [x, y] = pick(r, LET), [g, a, b] = cf(r, 3, 2, 12), i = int(r, 0, 1), two2 = r() < 0.5, T = [`${a}${x}`, two2 ? `${b}${y}` : `${b}`], P = [`${g * a}${x}`, two2 ? `${g * b}${y}` : `${g * b}`], n = [a, b][i], v = [x, two2 ? y : ""][i];
  return aq(l, form(r, "The side and the areas are given. Which length belongs at the question mark?", "How long is the part with the question mark?"), T[i], shuffled(r, [[P[i], "That is the area, not the length."], [`${g * n - g}${v}`, "Divide the area by the side, do not subtract."], [v ? `${n}` : `${n}${x}`, v ? `The letter ${v} is missing.` : `This area has no ${x}.`], [`${n + 1}${v}`, `${g} ${X} ${n + 1} = ${g * (n + 1)}, not ${g * n}.`]] as TCand[]), `${g} ${X} ${T[i]} = ${P[i]}.`, am6(`${g}`, T.map((_, j) => (j === i ? "?" : "")), P));
};
const D5C: Gen = (r, l) => {
  const x = pick(r, VS), [g, a, b] = cf(r, 3, 2, 12);
  return aq(l, form(r, "Write the whole area as side times length. Which product is right?", "Which product is equal to the whole area of the model?"), `${g}(${a}${x} + ${b})`, shuffled(r, [[`${g}(${a}${x} + ${g * b})`, `${g * b} is an area; the length is ${b}.`], [`${g}(${g * a}${x} + ${b})`, `${g * a}${x} is an area; the length is ${a}${x}.`], [`${g}(${a} + ${b})`, `The letter ${x} is lost.`], [`${g}(${a + b}${x})`, "The two lengths are not like terms."]] as TCand[]), `The lengths are ${a}${x} and ${b}, because ${g} ${X} ${a} = ${g * a} and ${g} ${X} ${b} = ${g * b}.`, am6(`${g}`, ["", ""], [`${g * a}${x}`, `${g * b}`]));
};
const D5D: Gen = (r, l) => {
  const [x, y] = pick(r, LET), g = pick(r, [4, 6, 8, 9, 10, 12, 14, 15]), [a, b] = cop(r, 2, 9), d = below(g), two2 = r() < 0.5, v = two2 ? y : "";
  return tq(l, form(r, "Factor the whole area, with the greatest common factor as the side. Which is right?", "The side is the greatest common factor of the two areas. Which product is the whole area?"), `${g}(${a}${x} + ${b}${v})`, shuffled(r, [[`${d}(${(g / d) * a}${x} + ${(g / d) * b}${v})`, `The area is right, but ${d} is not the greatest common factor.`], [`${g}(${a}${x} + ${g * b}${v})`, `${g * b}${v} is an area, not a length.`], [`${g}(${b}${x} + ${a}${v})`, "The two lengths are switched."], [`${g}(${a + b}${x})`, "The two lengths are not like terms."]] as TCand[]), `${g} ${X} ${a}${x} = ${g * a}${x} and ${g} ${X} ${b}${v} = ${g * b}${v}.`, am6("?", ["?", "?"], [`${g * a}${x}`, `${g * b}${v}`]));
};
const D5E: Gen = (r, l) => {
  const [x, y] = pick(r, LET), [g, a, b, c] = cf(r, 4, 2, 11);
  return aq(l, form(r, "How long is the whole upper side of this rectangle?", "Divide each area by the side. Which expression is the length of the three parts together?"), po([[a, x], [b, y], [c, ""]]), shuffled(r, [[po([[a, x], [b, y], [g * c, ""]]), `${g * c} is an area; divide it by ${g}.`], [po([[g * a, x], [g * b, y], [g * c, ""]]), "That is the whole area, not the length."], [po([[a, x], [b + c, y]]), `The last area has no ${y}.`], [po([[a, x], [b, y]]), "The third part is missing."]] as TCand[]), `The lengths are ${a}${x}, ${b}${y} and ${c}.`, am6(`${g}`, ["", "", ""], [`${g * a}${x}`, `${g * b}${y}`, `${g * c}`]));
};
const D5F: Gen = (r, l) => {
  const [x, y] = pick(r, LET), g = int(r, 2, 9), [a, b] = cop(r, 2, 9), sq = r() < 0.5, A1 = sq ? `${g * a}${x}²` : `${g * a}${x}${y}`, i = sq ? `${a}${x}` : `${a}${y}`;
  return aq(l, form(r, `Both areas have the letter ${x}, so the side is ${g}${x}. Which product is the whole area?`, `The side of this model is ${g}${x}. Which product is equal to the whole area?`), `${g}${x}(${i} + ${b})`, shuffled(r, [[`${g}${x}(${i} + ${b}${x})`, `The letter ${x} is already in the side.`], [`${g}${x}(${i} + ${g * b})`, `${g * b}${x} must be divided by ${g} too.`], [`${g}${x}(${a} + ${b})`, "One letter is lost in the first length."], [`${g}(${i} + ${b})`, `The side is ${g}${x}, not only ${g}.`]] as TCand[]), `${g}${x} ${X} ${i} = ${A1} and ${g}${x} ${X} ${b} = ${g * b}${x}.`, am6(`${g}${x}`, ["?", "?"], [A1, `${g * b}${x}`]));
};

// ======================= 3.7.1 like terms =======================
const askS = (r: Rnd, e: string) => form(r, `Simplify ${nb(e)}. Which is right?`, `Combine the like terms in ${nb(e)}. What do you get?`);
const s1A: Gen = (r, l) => {
  const x = pick(r, VS), a = int(r, 3, 25), b = int(r, 1, a - 1), p = r() < 0.5, one1 = r() < 0.4, k = one1 ? 1 : b, g = p ? a + k : a - k; if (g === 1 || k === a) return s1A(r, l);
  return aq(l, askS(r, po([[a, x], [p ? k : -k, x]])), tm(g, x), shuffled(r, [[`${g}${x}²`, `Like terms keep their letter: ${x}, not ${x}².`], [`${g}`, one1 && !p ? `${x} means 1${x}; taking it away leaves ${g}${x}.` : `The letter ${x} is missing.`], [tm(p ? Math.abs(a - k) || 2 * a : a + k, x), p ? "The terms are added." : "The second term is subtracted."], one1 ? [`${a}${x}`, `${x} alone means 1${x}.`] : [`${a * k}${x}`, "The coefficients are not multiplied."], [`${g + 1}${x}`, `That is one ${x} too many.`]] as TCand[]), `${a} ${p ? "+" : M} ${k} = ${g}, and the letter stays.`);
};
const s1B: Gen = (r, l) => {
  const x = pick(r, VS), [a, b, c, d] = cf(r, 4, 2, 20), e = pick(r, [po([[a, x], [b, ""], [c, x]]), po([[b, ""], [a, x], [d, ""], [c, x]])]), k = e.includes(` ${d}`) && e.split(" + ").length > 3 ? b + d : b;
  return aq(l, askS(r, e), po([[a + c, x], [k, ""]]), shuffled(r, [[`${a + c + k}${x}`, `${k} has no ${x}, so it stays apart.`], [po([[a, x], [k + c, ""]]), `${c}${x} belongs to the terms with ${x}.`], [po([[a * c, x], [k, ""]]), "Like terms are added, not multiplied."], [`${a + c}${x}² + ${k}`, `Like terms keep their letter: ${x}, not ${x}².`]] as TCand[]), `${a}${x} + ${c}${x} = ${a + c}${x}, and the ${k === b ? "number stays" : `numbers make ${k}`}.`);
};
const s1C: Gen = (r, l) => {
  const [x, y] = pick(r, LET), [a, b, c, d] = re(() => { const t = cf(r, 4, 2, 15); return t[3] < t[1] ? t : undefined; }), e = po([[a, x], [b, y], [c, x], [-d, y]]);
  return aq(l, askS(r, e), po([[a + c, x], [b - d, y]]), shuffled(r, [[po([[a + c, x], [b + d, y]]), `The last term is subtracted.`], [`${a + b + c - d}${x}${y}`, `Terms with ${x} and terms with ${y} stay apart.`], [po([[a + b, x], [c - d, y]]).includes("0") ? po([[a + b, x], [c + d, y]]) : po([[a + b, x], [c + d, y]]), "Add the terms with the same letter, not the ones side by side."], [po([[a + c, x], [b, y]]), `${d}${y} must still be subtracted.`]] as TCand[]), `${a}${x} + ${c}${x} = ${a + c}${x} and ${b}${y} ${M} ${d}${y} = ${tm(b - d, y)}.`);
};
const s1D: Gen = (r, l) => {
  const x = pick(r, VS), k = int(r, 2, 12);
  if (r() < 0.5) { const [p, q] = re(() => { const p: R = [int(r, 1, 7), pick(r, [2, 3, 4, 5, 6, 8])], q: R = [int(r, 1, 7), pick(r, [2, 3, 4, 5, 6, 8])]; return gcd(...p) === 1 && gcd(...q) === 1 && p[0] < p[1] && q[0] < q[1] && p[1] !== q[1] ? [p, q] : undefined; }), g: R = red([p[0] * q[1] + q[0] * p[1], p[1] * q[1]]), z = (c: R) => po([[c, x], [k, ""]]); return aq(l, askS(r, po([[p, x], [k, ""], [q, x]])), z(g), shuffled(r, [[z([p[0] + q[0], p[1] + q[1]]), "Fractions need a common denominator before you add them."], [z([p[0] * q[0], p[1] * q[1]]), "The coefficients are added, not multiplied."], [z([p[0] + q[0], p[1] * q[1]]), "Change the numerators too when you change the denominators."], [tm(red([g[0] + k * g[1], g[1]]), x), `${k} has no ${x}, so it stays apart.`]] as TCand[]), `${S(p)} + ${S(q)} = ${S(g)}, and the ${k} stays.`); }
  const [a, b] = re(() => { const a = int(r, 12, 89), b = int(r, 11, 59); return a % 10 && b % 10 && a > b && (a - b) % 10 ? [a, b] : undefined; }), z = (n: number, c = k) => po([[[n, 10], x], [c, ""]], true);
  return aq(l, askS(r, po([[[a, 10], x], [k, ""], [[-b, 10], x]], true)), z(a - b), shuffled(r, [[z(a + b), "The last term is subtracted."], [z((a - b) * 10), "The decimal point is in the wrong place."], [z(a), `${dec([b, 10])}${x} must still be subtracted.`], [tm(red([a - b + 10 * k, 10]), x, true), `${k} has no ${x}, so it stays apart.`]] as TCand[]), `${dec([a, 10])} ${M} ${dec([b, 10])} = ${dec([a - b, 10])}, and the ${k} stays.`);
};
const s1E: Gen = (r, l) => {
  const x = pick(r, VS), [a, b, c] = cf(r, 3, 2, 12), q = `${x}²`, d = int(r, 1, 9), e = po([[a, q], [b, x], [c, q], [d, x]]);
  return aq(l, askS(r, e), po([[a + c, q], [b + d, x]]), shuffled(r, [[`${a + b + c + d}${x}³`, `${q} and ${x} are not like terms.`], [`${a + c}${x}⁴ + ${b + d}${q}`, "The exponents do not change when like terms are added."], [`${a + b + c + d}${q}`, `${q} and ${x} are not like terms.`], [po([[a + b, q], [c + d, x]]), "Add the terms with the same letter and the same exponent."]] as TCand[]), `${a} + ${c} = ${a + c} for ${q}, and ${b} + ${d} = ${b + d} for ${x}.`);
};
const s1F: Gen = (r, l) => {
  const x = pick(r, VS), [a, b, c] = cf(r, 3, 2, 12), d = int(r, 2, 20), t = r() < 0.5, e = t ? `${a}(${x} + ${b}) + ${c}${x}` : `${a}(${c}${x} + ${b}) + ${x} + ${d}`, g: Tm[] = t ? [[a + c, x], [a * b, ""]] : [[a * c + 1, x], [a * b + d, ""]];
  return aq(l, askS(r, e), po(g), shuffled(r, [[t ? po([[a + c, x], [b, ""]]) : po([[a * c + 1, x], [b + d, ""]]), `${b} is multiplied by ${a} too.`], [t ? `${a + c + a * b}${x}` : `${a * c + 1 + a * b + d}${x}`, "A term with a letter and a number are not like terms."], [t ? po([[a * c, x], [a * b, ""]]) : po([[a * c, x], [a * b + d, ""]]), t ? `${a}${x} and ${c}${x} are added, not multiplied.` : `${x} alone means 1${x}; it is added too.`], [t ? po([[a + c, x], [a + b, ""]]) : po([[a + c + 1, x], [a * b + d, ""]]), t ? `${a} and ${b} are multiplied, not added.` : `${a} and ${c} are multiplied, not added.`]] as TCand[]), t ? `First ${a}${x} + ${a * b} + ${c}${x}, and then add the terms with ${x}.` : `First ${a * c}${x} + ${a * b} + ${x} + ${d}, and then add the like terms.`);
};

// ======================= 3.7.2 equivalent expressions I =======================
const s2A: Gen = (r, l) => {
  const x = pick(r, VS), k = int(r, 3, 6), b = int(r, 2, 20), m = int(r, 1, 2), e = `${Array(k).fill(x).join(" + ")} + ${b}`, i = r() < 0.6;
  if (i) return aq(l, form(r, `Which expression is equivalent to ${e}?`, `${e} is always equal to a shorter expression. Which one?`), `${k}${x} + ${b}`, shuffled(r, [[`${x}${sup(k)} + ${b}`, `${x} is added ${k} times, not multiplied.`], [`${k + b}${x}`, `${b} has no ${x}.`], [`${k}(${x} + ${b})`, `${b} is there only once.`], [`${k + 1}${x} + ${b}`, `Count the ${x} again.`]] as TCand[]), `${x} is added ${k} times: that is ${k}${x}.`);
  const p = m + 2; return aq(l, form(r, `Which expression is equivalent to ${rp(x, p)} + ${b}?`, `${rp(x, p)} + ${b} is always equal to a shorter expression. Which one?`), `${x}${sup(p)} + ${b}`, shuffled(r, [[`${p}${x} + ${b}`, `${x} is multiplied ${p} times, not added.`], [`(${x} + ${b})${sup(p)}`, `${b} is not part of the power.`], [`${b}${x}${sup(p)}`, `${b} is added, not multiplied.`], [`${x}${sup(p - 1)} + ${b}`, `Count the factors ${x} again.`]] as TCand[]), `${x} is a factor ${p} times: that is ${x}${sup(p)}.`);
};
const s2B: Gen = (r, l) => {
  const x = pick(r, VS), [k, a] = re(() => { const k = int(r, 3, 12), a = int(r, 2, 12); return k !== a ? [k, a] : undefined; }), s = r() < 0.5 ? "+" : M;
  return aq(l, form(r, `Which expression always has the same value as ${k}${x} ${s} ${k * a}?`, `Which product is equivalent to ${k}${x} ${s} ${k * a}?`), `${k}(${x} ${s} ${a})`, shuffled(r, [[`${k}(${x} ${s} ${k * a})`, `${k * a} must be divided by ${k} too.`], [`${a}(${x} ${s} ${k})`, `${x} is multiplied by ${k}, not by ${a}.`], [`${k}(${x} ${s === "+" ? M : "+"} ${a})`, `The sign is ${s}.`], [`${k}(${k}${x} ${s} ${a})`, `${k}${x} must be divided by ${k} too.`]] as TCand[]), `${k} ${X} ${x} = ${k}${x} and ${k} ${X} ${a} = ${k * a}.`);
};
const s2C: Gen = (r, l) => {
  const x = pick(r, VS), [a, b] = re(() => { const a = int(r, 3, 12), b = int(r, 2, 12); return a !== b && a * b !== a + b ? [a, b] : undefined; }), ok = r() < 0.5, A = `${a}(${x} + ${b})`, T = `${a}${x} + ${a * b}`, B = ok ? `${a * b} + ${a}${x}` : `${a}${x} + ${b}`, no = (t: string) => `No, ${A} is ${t}`;
  return tq(l, form(r, `Are ${nb(A)} and ${nb(B)} equivalent?`, `Do ${nb(A)} and ${nb(B)} have the same value for every ${x}?`), ok ? `Yes, ${A} is ${T}` : no(T), ok ? [[no(`${a}${x} + ${b}`), `${b} is multiplied by ${a} too.`], [no(`${x} + ${a * b}`), `${x} is multiplied by ${a} too.`], [no(`${a}${x} + ${a + b}`), `${a} and ${b} are multiplied, not added.`]] : [[`Yes, ${A} is ${a}${x} + ${b}`, `${b} is multiplied by ${a} too.`], [no(`${x} + ${a * b}`), `${x} is multiplied by ${a} too.`], [no(`${a}${x} + ${a + b}`), `${a} and ${b} are multiplied, not added.`]], ok ? "The order of the two terms does not matter." : `${B} is something else.`);
};
const s2D: Gen = (r, l) => {
  const x = pick(r, VS), [a, b, c, v, t] = re(() => { const a = int(r, 2, 7), c = int(r, a + 1, 10), v = int(r, 1, 5), b = (c - a) * v, t = pick(r, [v + 1, v + 2, 10]); return t !== v ? [a, b, c, v, t] : undefined; }), P = `${a}${x} + ${b}`, Q = `${c}${x}`, [p, q] = [a * t + b, c * t], w = who(r), no = (m: number, n: number) => `No, for ${x} = ${t} they are ${m} and ${n}`;
  return tq(l, form(r, `For ${x}${NB}=${NB}${v}, both ${nb(P)} and ${Q} are ${c * v}. Are they equivalent?`, `${w} finds that ${nb(P)} and ${Q} are both ${c * v} for ${x}${NB}=${NB}${v}. Does that make them equivalent?`), no(p, q), shuffled(r, [["Yes, one equal value is enough", "Equivalent expressions have the same value for every number."], [`Yes, for ${x} = ${t} both are ${q}`, `For ${x} = ${t}, ${P} is ${p}.`], [no(a + t + b, c + t), `${a}${x} means ${a} ${X} ${x}, not ${a} + ${x}.`]] as TCand[]), `One value of ${x} with different results is enough to show that they are not equivalent.`);
};
const s2E: Gen = (r, l) => {
  const x = pick(r, VS), [a, b] = cf(r, 2, 2, 9), k = pick(r, [2, 3, 4]), A = k * a, B = k * b, c = int(r, 1, A - 1), d = int(r, 1, B - 1), ok = shuffled(r, [`${k}(${a}${x} + ${b})`, `${B} + ${A}${x}`, `${c}${x} + ${B} + ${tm(A - c, x)}`.replace(/\b1([a-z])/g, "$1"), `${A}${x} + ${d} + ${B - d}`]), bad: TCand[] = [[`${k}(${a}${x} + ${B})`, `That is ${A}${x} + ${k * B}.`], [`${B}${x} + ${A}`, "The two numbers are switched."], [`${A}(${x} + ${B})`, `That is ${A}${x} + ${A * B}.`], ...offWays(r, ok, (o) => `${o} cannot be written as ${A}${x} + ${B}.`)];
  return tq(l, form(r, `Only one of these is equivalent to ${A}${x} + ${B}. Which one?`, `Which expression always has the same value as ${A}${x} + ${B}?`), ok[0], differing(ok[0], shuffled(r, bad.slice(0, 3)).concat(bad.slice(3)), ([o]) => o).slice(0, 3), `${ok[0]} can be written as ${A}${x} + ${B}.`);
};
const s2F: Gen = (r, l) => {
  const x = pick(r, VS), [a, b, c] = cf(r, 3, 2, 9), d = int(r, 2, 15), e = `${a}(${b}${x} + ${c}) + ${d}`;
  return aq(l, form(r, `Which expression is equivalent to ${nb(e)}?`, `Which expression has the same value as ${nb(e)} for every ${x}?`), `${a * b}${x} + ${a * c + d}`, shuffled(r, [[`${a * b}${x} + ${a * (c + d)}`, `${d} stands outside the parentheses and is not multiplied.`], [`${a * b}${x} + ${c + d}`, `${c} is multiplied by ${a} too.`], [`${a * b + a * c + d}${x}`, "A term with a letter and a number are not like terms."], [`${a + b}${x} + ${a * c + d}`, `${a} and ${b} are multiplied, not added.`]] as TCand[]), `First ${a * b}${x} + ${a * c} + ${d}. Then ${a * c} + ${d} = ${a * c + d}.`);
};

// ======================= 3.7.3 equivalent expressions II =======================
const s3A: Gen = (r, l) => {
  const x = pick(r, VS), p = (): [number, number] => { const [a, b] = cf(r, 2, 2, 12); return [a, b]; }, [a, b] = p(), [c, d] = p(), [e, f] = p(), [g, h] = p(), J = (s: string, t: string) => `${s} and ${t}`;
  const good = pick(r, [J(`${a}(${x} + ${b})`, `${a}${x} + ${a * b}`), J(`${a}${x} + ${b} + ${x}`, `${a + 1}${x} + ${b}`), J(`${a}${x} + ${b}${x}`, `${a + b}${x}`)]);
  return tq(l, form(r, "Which two expressions are equivalent?", "Which pair has the same value for every number?"), good, shuffled(r, [[J(`${c}(${x} + ${d})`, `${c}${x} + ${d}`), `The first one is ${c}${x} + ${c * d}.`], [J(`${e}${x} + ${f}`, `${e + f}${x}`), "A term with a letter and a number are not like terms."], [J(`${g}${x} + ${x}`, `${g}${x}²`), `The first one is ${g + 1}${x}.`], [J(`(${h}${x})²`, `${h}${x}²`), `The first one is ${h * h}${x}².`]] as TCand[]), `Both can be written in the same way, so they are equal for every ${x}.`);
};
const s3B: Gen = (r, l) => {
  const [x, y] = pick(r, LET), [a, b, c] = cf(r, 3, 2, 9), d = int(r, 1, 9), e = `${a}(${x} + ${b}${y}) + ${tm(d, x)}`;
  return aq(l, form(r, `Which expression is equivalent to ${nb(e)}?`, `Which expression always has the same value as ${nb(e)}?`), po([[a + d, x], [a * b, y]]), shuffled(r, [[po([[a + d, x], [b, y]]), `${b}${y} is multiplied by ${a} too.`], [`${a + d + a * b}${x}${y}`, `Terms with ${x} and terms with ${y} stay apart.`], [d > 1 ? po([[a * d, x], [a * b, y]]) : po([[a, x], [a * b, y]]), d > 1 ? `${a}${x} and ${d}${x} are added, not multiplied.` : `${x} alone means 1${x}; it is added too.`], [po([[a + d, x], [a + b, y]]), `${a} and ${b} are multiplied, not added.`], [po([[a + d, x], [a * c, y]]), `${a} ${X} ${b} = ${a * b}, not ${a * c}.`]] as TCand[]), `First ${a}${x} + ${a * b}${y} + ${tm(d, x)}, and then add the terms with ${x}.`);
};
const s3C: Gen = (r, l) => {
  const x = pick(r, VS), [a, b, c] = cf(r, 3, 2, 9), d = int(r, 1, 9), i = int(r, 0, 1), L = `${a}(${i ? `${b}${x} + ___` : `___${x} + ${c}`}) + ${tm(d, x)}`, R2 = `${a * b + d}${x} + ${a * c}`, g = i ? c : b;
  return nq(l, form(r, `What number makes the two sides equivalent? ${nb(L)}${NB}=${NB}${nb(R2)}`, `${nb(L)}${NB}=${NB}${nb(R2)} is true for every ${x}. What is the missing number?`), g, shuffled(r, (i ? [[a * c, `${a * c} must be divided by ${a}.`], [a * c - a, "Divide, do not subtract."], [c + 1, `${a} ${X} ${c + 1} = ${a * (c + 1)}, not ${a * c}.`], [c - 1, `${a} ${X} ${c - 1} = ${a * (c - 1)}, not ${a * c}.`], [b, `${b} is the coefficient of ${x}.`]] : [[a * b + d, "That is the whole coefficient on the right."], [a * b, `${a * b} must be divided by ${a}.`], ...((a * b + d) % a === 0 ? [[(a * b + d) / a, `First take away the ${tm(d, x)} outside the parentheses.`] as Cand] : []), [b + 1, `Then there would be ${a * (b + 1) + d}${x}.`], [b - 1, `Then there would be ${a * (b - 1) + d}${x}.`]]) as Cand[]), i ? `${a * c} ${D} ${a} = ${c}.` : `${a * b + d} ${M} ${d} = ${a * b}, and ${a * b} ${D} ${a} = ${b}.`);
};
const s3D: Gen = (r, l) => {
  const x = pick(r, VS), a = int(r, 2, 6), b = int(r, 2, 9), c = int(r, 2, 6), d = int(r, 2, 9), A = a + c, B = a * b + c * d, e = `${a}(${x} + ${b}) + ${c}(${x} + ${d})`;
  return aq(l, form(r, `Which expression is equivalent to ${e}?`, `Which expression has the same value as ${e} for every ${x}?`), `${A}${x} + ${B}`, shuffled(r, [[`${A}${x} + ${b + d}`, "The numbers in the parentheses are multiplied too."], [`${a * c}${x} + ${B}`, `${a}${x} and ${c}${x} are added, not multiplied.`], [`${A}${x} + ${A * (b + d)}`, "Each number is multiplied only by the factor in front of its own parentheses."], [`${A + B}${x}`, "A term with a letter and a number are not like terms."], [`${A}${x} + ${a * b + d}`, `${d} is multiplied by ${c} too.`]] as TCand[]), `First ${a}${x} + ${a * b} + ${c}${x} + ${c * d}, and then add the like terms.`);
};
const s3E: Gen = (r, l) => {
  const [x, y] = pick(r, LET), [a, b] = cf(r, 2, 2, 7), k = pick(r, [2, 3, 4, 5]), A = k * a, B = k * b, c = int(r, 1, A - 1), d = int(r, 1, 6), ok = shuffled(r, [`${k}(${a}${x} + ${b}${y})`, `${tm(c, x)} + ${B}${y} + ${tm(A - c, x)}`, `${B + d}${y} + ${A}${x} ${M} ${tm(d, y)}`, `${k}(${b}${y} + ${a}${x})`, `${A}(${x} + ${y}) + ${B > A ? `${tm(B - A, y)}` : ""}`].filter((o) => !o.endsWith("+ "))), bad: TCand[] = [[`${k}(${A}${x} + ${B}${y})`, `That is ${k * A}${x} + ${k * B}${y}.`], [`${k}(${b}${x} + ${a}${y})`, "The two numbers are switched."], [`${A + B}${x}${y}`, `Terms with ${x} and terms with ${y} stay apart.`], [`${A}(${x} + ${B}${y})`, `That is ${A}${x} + ${A * B}${y}.`], ...offWays(r, ok, (o) => `${o} cannot be written as ${A}${x} + ${B}${y}.`)];
  return tq(l, form(r, `Only one of these is equivalent to ${A}${x} + ${B}${y}. Which one?`, `Which expression always has the same value as ${A}${x} + ${B}${y}?`), ok[0], differing(ok[0], shuffled(r, bad.slice(0, 3)).concat(bad.slice(3)), ([o]) => o).slice(0, 3), `${ok[0]} can be written as ${A}${x} + ${B}${y}.`);
};
const s3F: Gen = (r, l) => {
  const x = pick(r, VS), a = int(r, 3, 9), b = int(r, 2, 12), c = int(r, 1, a - 2), [n, m] = two(r), e = `${a}(${x} + ${b}) ${M} ${tm(c, x)}`, g = `${a - c}${x} + ${a * b}`;
  const w: TCand[] = [[`${a - c}${x} + ${b}`, `${b} is multiplied by ${a} too.`], [`${a + c}${x} + ${a * b}`, `The last term is subtracted.`], [`${a * b + a - c}${x}`, "A term with a letter and a number are not like terms."], [`${a - c}${x} + ${a + b}`, `${a} and ${b} are multiplied, not added.`], [`${a - c}(${x} + ${b})`, `That is ${tm(a - c, x)} + ${(a - c) * b}, but the number must stay ${a * b}.`]];
  if (r() < 0.5) return aq(l, form(r, `Which expression is equivalent to ${nb(e)}?`, `Which expression has the same value as ${nb(e)} for every ${x}?`), g, shuffled(r, w), `First ${a}${x} + ${a * b} ${M} ${tm(c, x)}. Then ${a}${x} ${M} ${tm(c, x)} = ${a - c}${x}.`);
  const ok = r() < 0.5, z = shuffled(r, w).slice(0, 2), [p, q] = ok ? shuffled(r, [g, z[0][0]]) : [z[0][0], z[1][0]], A = `Only ${n}`, B = `Only ${m}`;
  return tq(l, `${n} writes ${nb(p)} for ${nb(e)}, and ${m} writes ${nb(q)}. Who has an equivalent expression?`, p === g ? A : q === g ? B : "Neither of them", ([[A, `${p} is not equivalent. ${z.find((t) => t[0] === p)?.[1] ?? ""}`], [B, `${q} is not equivalent. ${z.find((t) => t[0] === q)?.[1] ?? ""}`], ["Neither of them", "One of the two is right."], ["Both of them", "The two are not equivalent to each other."]] as TCand[]).filter(([o]) => o !== (p === g ? A : q === g ? B : "Neither of them")), `The expression is equivalent to ${g}.`);
};

// ======================= 3.7.4 strip models =======================
const bar = (rows: string[][], names?: string[]): Partial<Question> => ({ pic: { kind: "xbar", rows, ...(names ? { names } : {}) } });
const xs = (r: Rnd) => pick(r, ["n", "x", "a", "p"]);
const s4A: Gen = (r, l) => {
  const x = xs(r), [a, b] = re(() => { const [a, b] = [int(r, 2, 4), int(r, 1, 5)]; return a !== b ? [a, b] : undefined; });
  return aq(l, form(r, "Which expression is the length of the whole strip?", "Add all the boxes of the strip. Which expression do you get?"), `${a}${x} + ${b}`, shuffled(r, [[`${b === 1 ? x : `${b}${x}`} + ${a}`, "The two numbers are switched."], [`${a + b}${x}`, `The small boxes are 1, not ${x}.`], [`${a}(${x} + ${b})`, `The small boxes are there only once.`], [`${x}${sup(a)} + ${b}`, `The boxes are added: ${a}${x}.`]] as TCand[]), `There are ${a} boxes with ${x} and ${b} ${b === 1 ? "box" : "boxes"} with 1.`, bar([shuffled(r, [...Array(a).fill(x), ...Array(b).fill("1")])]));
};
const s4B: Gen = (r, l) => {
  const x = xs(r), k = int(r, 2, 4), [a, c] = [int(r, 1, 2), int(r, 2, 12)], X1 = tm(a, x), g = r() < 0.5, A = `${k}(${X1} + ${c})`, B = `${k * a}${x} + ${k * c}`;
  return aq(l, form(r, `Which expression is the length of the ${k} strips together?`, `The ${k} strips are put end to end. Which expression is the whole length?`), g ? A : B, shuffled(r, [[`${k * a}${x} + ${c}`, `The ${c} is in every strip.`], [`${X1} + ${k * c}`, `${X1} is in every strip.`], [`${k} + ${X1} + ${c}`, `There are ${k} equal strips, so multiply.`], [`${k * (a + c)}${x}`, `The boxes with ${c} have no ${x}.`]] as TCand[]), `One strip is ${X1} + ${c}, and there are ${k} of them.`, bar(Array.from({ length: k }, () => [...Array(a).fill(x), String(c)])));
};
const s4C: Gen = (r, l) => {
  const x = xs(r), a = int(r, 2, 3), b = int(r, 2, 4), ok = r() < 0.5, [c, d] = ok ? [a, b] : pick(r, [[a, b + 1], [a + 1, b], [a, b - 1]]), T = (m: number, n: number) => `${m}${x} + ${n}`, mk1 = (m: number, n: number) => shuffled(r, [...Array(m).fill(x), ...Array(n).fill("1")]);
  const yes = (t: string) => `Yes, both are ${t}`, no = (s: string, t: string) => `No, A is ${s} and B is ${t}`;
  return tq(l, form(r, "Are strips A and B equivalent?", `Do strips A and B have the same length for every ${x}?`), ok ? yes(T(a, b)) : no(T(a, b), T(c, d)), ok ? shuffled(r, [[no(T(a, b), T(a, b + 1)), "Count the boxes of B again."], [no(T(a, b), T(a + 1, b)), "Count the boxes of B again."], [yes(T(b === a ? b + 1 : b, a)), `Count the boxes with ${x} again.`]] as TCand[]) : shuffled(r, [[yes(T(a, b)), "Count the boxes of B again."], [yes(T(c, d)), "Count the boxes of A again."], [no(T(c, d), T(a, b)), "A and B are switched."]] as TCand[]), ok ? "The order of the boxes does not matter." : `Count the boxes with ${x} and the boxes with 1 in each strip.`, bar([mk1(a, b), mk1(c, d)], ["A", "B"]));
};
const s4D: Gen = (r, l) => {
  const x = xs(r), a = int(r, 2, 4), [p, q] = re(() => { const p = int(r, 7, 25), q = int(r, 2, p - 2); return p - q !== q ? [p, q] : undefined; }), g = p - q;
  return nq(l, form(r, `Strips A and B are equally long for every ${x}. What number belongs in the box with the question mark?`, `The two strips are equivalent. What is the missing number?`), g, [[p, `B already has a box with ${q}.`], [p + q, `Subtract the ${q}, do not add it.`], [q, `That is the other box of B.`], [g + 1, `Then the numbers in B would make ${p + 1}, not ${p}.`], [g - 1, `Then the numbers in B would make ${p - 1}, not ${p}.`]], `Both have ${a} boxes with ${x}, so the numbers must be equal: ${p} ${M} ${q} = ${g}.`, 1, bar([[...Array(a).fill(x), String(p)], shuffled(r, [...Array(a).fill(x), "?", String(q)])], ["A", "B"]));
};
const s4E: Gen = (r, l) => {
  const [x, y] = ["x", "y"], k = int(r, 2, 3), [a, b, c] = [int(r, 1, 2), 1, int(r, 2, 12)];
  return aq(l, form(r, `Which expression is the length of the ${k} strips together?`, `The ${k} strips are put end to end. Which expression is the whole length?`), po([[k * a, x], [k * b, y], [k * c, ""]]), shuffled(r, [[po([[k * a, x], [k * b, y], [c, ""]]), `The ${c} is in every strip.`], [po([[k * a, x], [b, y], [k * c, ""]]), `The ${y} is in every strip.`], [`${k * (a + b)}${x}${y} + ${k * c}`, `${x} and ${y} are different lengths and stay apart.`], [po([[a, x], [b, y], [c, ""]]), "That is only one strip."]] as TCand[]), `One strip is ${po([[a, x], [b, y], [c, ""]])}, and there are ${k} of them.`, bar(Array.from({ length: k }, () => [...Array(a).fill(x), y, String(c)])));
};
const s4F: Gen = (r, l) => {
  const x = xs(r), k = int(r, 2, 4), a = int(r, 2, 3), c = int(r, 2, 12), one1 = `${a}${x} + ${c}`, bad: TCand[] = [[`${k * a}${x} + ${c}`, `The ${c} is in every strip, not only in one.`], [`${a}(${k}${x} + ${c})`, `There are ${k} strips, not ${a}.`], [`${a}${x} + ${k * c}`, `The ${a} boxes with ${x} are in every strip.`]], ok = shuffled(r, [`${k}(${one1})`, `${k * a}${x} + ${k * c}`, k === 2 ? `${one1} + ${one1}` : `${k * c} + ${k * a}${x}`]), W = `Each strip is ${one1}, and there are ${k}: ${k * a}${x} + ${k * c}.`;
  return tq(l, form(r, `Which expression is the length of the ${k} strips together?`, `Only one of these is the whole length of the ${k} strips. Which one?`), ok[0], differing(ok[0], [...bad, ...offWays(r, ok, () => W)], ([o]) => o).slice(0, 3), W, bar(Array.from({ length: k }, () => [...Array(a).fill(x), String(c)])));
};

// ======================= chapters =======================
const QZ = {
  ex: Q6(xA, xB, xC, xD, xE, xF), ev: Q6(pA, pB, pC, pD, pE, alt(pF1, pF2)), tp: Q6(tA, tB, tC, tD, tE, tF), mb: Q6(bA, bB, bC, bD, bE, bF),
  pf: Q6(fA, fB, fC, fD, fE, fF), gc: Q6(gA, gB, gC, gD, gE, gF), lc: Q6(lA, lB, lC, lD, lE, lF), pe: Q6(hA, hB, hC, hD, hE, hF), gw: Q6(jA, jB, jC, jD, jE, jF), fn: Q6(kA, kB, kC, kD, kE, kF),
  wp: Q6(mA, mB, mC, mD, mE, mF), br: Q6(nA, nB, nC, nD, nE, nF), dp: Q6(oA, oB, oC, oD, oE, oF), nw: Q6(qA, qB, qC, qD, qE, qF), st: Q6(e5A, e5B, e5C, e5D, e5E, e5F), nd: Q6(e6A, e6B, e6C, e6D, e6E, e6F), nf: Q6(e7A, e7B, e7C, e7D, e7E, e7F), er: Q6(e8A, e8E, e8B, e8C, e8D, e8F),
  vw: Q6(wA, wB(0), wB(3), wD, wE, wF), vp: Q6(yA, yB, yC, yD, yE, yF), tc: Q6(zA, zC, zB, zD, zE, zF),
  ve: Q6(v1A, v1B, v1C, v1D, v1E, v1F), vd: Q6(v2A, v2B, v2C, v2D, v2E, v2F), vs: Q6(u1A, u1B, u1C, u1D, u1E, u1F),
  dm: Q6(D1A, D1B, D1C, D1D, D1E, D1F), fv: Q6(D2A, D2B, D2C, D2D, D2E, D2F), pp: Q6(D3A, D3B, D3C, D3D, D3E, D3F), am: Q6(D4A, D4B, D4C, D4D, D4E, D4F), af: Q6(D5A, D5B, D5C, D5D, D5E, D5F),
  lt: Q6(s1A, s1B, s1C, s1D, s1E, s1F), e1: Q6(s2A, s2B, s2C, s2D, s2E, s2F), e2: Q6(s3A, s3B, s3C, s3D, s3E, s3F), es: Q6(s4A, s4B, s4C, s4D, s4E, s4F),
};
const IM: Record<keyof typeof QZ, IntroPart[]> = {
  ex: I("Count equal factors", "A power is a short way to write a product of equal factors. The base is the factor, and the exponent tells how many times it is there. If the factors are mixed up, first put equal ones together and count each kind apart. A factor that is there only once needs no exponent. A fraction or a decimal as the base stands in parentheses, so that all of it is repeated. Letters work in the same way as numbers. Sometimes a factor is a power itself: then count the factors inside it too. If you make one choice after another, the numbers of choices are multiplied, so a power counts all the ways.", "z × z × 100 × z = 100z³"),
  ev: I("Multiply step by step", "To evaluate a power, write the base as a factor as many times as the exponent says, and multiply. The exponent is never a factor itself. A number to the first power is the number itself. 1 times itself always stays 1. Change a mixed number to a fraction first, and then multiply all numerators and all denominators. For a decimal, multiply without the point, and then count the decimal places of all factors. If the base is less than 1, every new factor makes the power smaller. One more factor means multiplying by the base once more; one factor less means dividing by it.", "(3 1/11)² = 34/11 × 34/11, and not 9 1/121."),
  tp: I("Every zero moves the digits", "A power of ten is a 1 with as many zeros as the exponent says: 10⁹ is 1,000,000,000. When you multiply a decimal by a power of ten, every digit moves that many places to the left, so the decimal point stands farther to the right. If there are no more digits, write zeros. To find the number at the start, go back: divide by the power of ten. To find the exponent, count the places. Two products with different powers of ten can be equal. Before you add or subtract, work out each product, because the powers of ten can be different.", "0.0000007 × 10⁹ = 700"),
  mb: I("Try, then check", "If the exponent is missing, multiply the base by itself again and again until you reach the number, and count the factors. If the base is missing, look for a number that gives the right product when it is a factor as often as the exponent says. For a decimal, first think of the whole numbers, and then place the point. If something is added or multiplied, undo that first. If two bases are different, try to write both as powers of the same number, and then count all the factors. For numbers between two limits, try whole numbers until one fits.", "If n² + 1 = 10,001, then n² = 10,000 and n = 100."),
  pf: I("Break it down to primes", "A prime number has exactly two factors: 1 and itself. Every other whole number greater than 1 can be written as a product of primes, and there is only one such product. This is its prime factorization. You can use a factor tree: write the number as a product of two factors, and go on with each factor until only primes are left. A number in the tree is the product of the two numbers below it. The same prime can be there several times. If one prime is missing, multiply the others and divide. A number is a factor of another one if all its primes are there, often enough.", "7,429 = 17 × 19 × 23"),
  gc: I("What both numbers share", "A common factor goes into two numbers without a remainder. The greatest one is the greatest common factor, or GCF. You can list the factors of both numbers and compare. Or use the prime factorizations: take each prime that both numbers have, as often as both have it, and multiply. For three numbers, the factor must go into all of them. If you divide both numbers by their GCF, the results have no common factor but 1. So two multiples of a number have this number as their GCF only if nothing more is shared. The GCF is never greater than the lesser number.", "The GCF of 200 and 300 is 100: twice 100 and three times 100."),
  lc: I("Where the multiples meet", "A common multiple can be divided by both numbers. The least one is the least common multiple, or LCM. Write the multiples of the greater number, and stop at the first one that the other number goes into. Or use the prime factorizations: take each prime as often as it is in the number that has more of it. The product of two numbers is always a common multiple, but often not the least one. For three numbers, find the LCM of two, and then the LCM of this and the third. If you multiply the GCF and the LCM of two numbers, you get the product of the two numbers.", "The LCM of 200 and 300 is 600, not 60,000."),
  pe: I("Primes with exponents", "If a prime is in a prime factorization several times, write it once with an exponent. Only primes may be bases. To get the number back, work out each power, and then multiply. For the GCF of two numbers, take the primes that both have, each with its lesser exponent. For the LCM, take all the primes, each with its greater exponent. To compare two numbers, look at the exponents: a greater exponent means more of this factor. In a square number, every exponent is even, because the factors can be put into two equal groups.", "10,000 = 2⁴ × 5⁴"),
  gw: I("Share or meet again?", "Some stories split two amounts into equal groups with nothing left over. Then the number of groups must go into both amounts, and the greatest possible number is the GCF. Divide each amount by it to see how much is in one group. The same is true if two lengths are cut into equal pieces that are as long as possible. Other stories repeat something: two lights blink, two buses leave, or packs are bought again and again. The first time that both happen together is the LCM. To find the number of packs, divide the LCM by the size of a pack. Always read what is asked for at the end.", "200 pens and 300 cards fill at most 100 equal bags, each with 2 pens and 3 cards."),
  fn: I("Take out the common factor", "If two numbers in a sum have a common factor, the sum can be written as a product. Divide both numbers by the common factor. Write it in front, and the two results in parentheses with the same sign between them. This is the distributive property, used backward. With the greatest common factor in front, the numbers in the parentheses have no common factor but 1. To check, multiply: the factor in front times each number in the parentheses. A number missing in the parentheses is found by dividing. In a story, the factor in front can be the number of equal groups.", "1,100 + 1,300 = 100(11 + 13)"),
  wp: I("The order of operations", "An expression has only one value, because everyone works in the same order. First comes what is inside parentheses. Then come the powers. Next, multiply and divide from left to right. Last, add and subtract from left to right. An exponent belongs only to what is right before it: a number, or a whole pair of parentheses. So 100 × z² and (100 × z)² are different. Inside the parentheses, the same order holds. If a number is missing, go backward: undo the last step first, and then the one before it. Or try numbers and check.", "100 + 2 × 10² = 100 + 200 = 300"),
  br: I("From the inside out", "Brackets are parentheses around other parentheses. They make it easier to see what belongs together. Start with the inner parentheses. When they are done, work out the rest inside the brackets, in the usual order: powers, then multiplying and dividing, then adding and subtracting. When only one number is left in the brackets, go on outside them. It helps to write a new line after every step and to copy everything that has not changed. If a number inside the brackets is missing, first find the value of the whole brackets by undoing what is outside.", "2 × [100 − (30 + 20)] = 2 × 50 = 100"),
  dp: I("Same numbers, new value", "Parentheses can change the value of an expression, although its numbers and signs stay the same. They say: do this first. If they stand around something that comes first anyway, nothing changes, and you can leave them out. An exponent right after parentheses belongs to everything inside them. To find where they must stand for a certain value, try each place and work out the value every time. For the greatest value, large sums should be multiplied or squared; for the least one, as little as possible.", "100 + 2 × 10² = 300, but (100 + 2 × 10)² = 14,400."),
  nw: I("One expression, whole story", "Read the story to the end, and then think about its steps in order. Which amounts are put together? Which are repeated, shared or taken away? Something that belongs together before it is multiplied or divided stands in parentheses. Something that is paid or taken away only once stands outside them. If the same factor is repeated again and again, use an exponent. Rows and columns of a square are a number times itself. If parentheses are already inside, use brackets around them. At the end, read your expression again and tell what each part means.", "3 people each pay 100 and 20 dollars, less 5 once: 3 × (100 + 20) − 5."),
  st: I("One step, one line", "Work out an expression line by line. In every line, do only one step, and copy all the rest without a change. Then all the lines have the same value. Look for the inner parentheses first. After them come the powers, then multiplying and dividing from left to right, and at the end adding and subtracting from left to right. The step that you may do last is often the first one that you read. If a line has another value than the line before it, there is a mistake in this step. A number that is missing in a line is the result of the step just done.", "1,000 − 2 × (1 + 9)² → 1,000 − 2 × 10² → 1,000 − 2 × 100 → 1,000 − 200"),
  nd: I("Decimals keep the order", "With decimals, the order of operations is the same: parentheses, powers, multiplying and dividing, adding and subtracting. When you add or subtract, write the decimal points below each other. When you multiply, count the decimal places of both factors. A square has twice as many decimal places as its base: 0.01 times itself is 0.0001. When you divide by a decimal, move the point in both numbers until you divide by a whole number. It helps to estimate first: round the numbers, and look if your result is near.", "100 + 0.01 × 7 = 100.07"),
  nf: I("Fractions keep the order", "With fractions, the order of operations is the same as with whole numbers: parentheses, powers, multiplying and dividing, adding and subtracting. To add or subtract, find a common denominator. To multiply, multiply the numerators and the denominators. To divide, multiply by the reciprocal. Change mixed numbers to fractions before you multiply or divide. The square of a fraction squares the numerator and the denominator. Simplify after each step, so that the numbers stay small. To compare results, use a common denominator or decimals.", "5/13 + 2/13 × 4 = 5/13 + 8/13 = 1"),
  er: I("Find the first wrong step", "Many mistakes with expressions come from the wrong order. Some go only from left to right. Some add before they multiply. Some leave out the parentheses, or multiply the base by the exponent. An exponent after parentheses belongs to the whole sum: first add, and then square. Squaring each number on its own gives too little. To find a mistake, work out the expression yourself, one step in each line, and compare the lines. The first line with another value shows the wrong step. To see how far off an answer is, subtract the lesser value from the greater one.", "(100 + 1)² is 10,201, but 100² + 1² is 10,001."),
  vw: I("Letters for numbers", "A letter, or variable, stands for a number that can change. Write operations with it as you do with numbers. The sign × is left out: 100n means 100 times n. Read the words slowly. \"Less than\" and \"subtracted from\" turn the order around: 100 less than n is n − 100. A sum or a difference that is multiplied or divided as a whole stands in parentheses. \"The square of the sum\" squares everything, but \"the sum of the squares\" squares each number first. To go back from a result to the number at the start, undo the last step first. Numbers in a row grow by the same step.", "100 times the sum of z and 1: 100(z + 1)"),
  vp: I("From a story to an expression", "First ask what the letter stands for: hours, people, pages. Then find what is there once and what is repeated. A price that is paid once stands alone. A price for each hour is multiplied by the number of hours. If something is shared equally, divide. If the first few are already paid, subtract them from the number before you multiply. If some people pay another price, count the two groups apart. For a rectangle, write the length with the help of the width, and then use both sides twice for the perimeter. At the end, test your expression with an easy number.", "100 dollars once and 200 for each of z days: 100 + 200z"),
  tc: I("The parts of an expression", "Terms are the parts of an expression that are added or subtracted. A term can be a number, a letter, or a product of them. Parentheses with a factor in front are one term. The number in front of a letter is its coefficient. If no number is there, the coefficient is 1. If the letter is divided by a number, the coefficient is a fraction: z/100 is a hundredth of z. A term without a letter is a constant, because it never changes. The last step that you would work out gives the whole expression its name: a sum, a difference, a product or a quotient.", "100z + w + 200 has 3 terms; the coefficients are 100 and 1."),
  ve: I("Put the numbers in", "To evaluate an expression, replace each letter with its number. Write the sign × again where it was left out: 100n with n = 2 is 100 times 2, not 1,002. If a letter is there several times, put the number in every time. Then use the order of operations: parentheses, powers, multiplying and dividing, adding and subtracting. An exponent belongs only to the letter right before it. So for 100n², first square n, and then multiply by 100. To compare expressions, work out each one with the same number. A power can be small for small numbers and still grow faster than all the others.", "For z = 3, 100z² is 900, not 90,000."),
  vd: I("Decimals and fractions as values", "A letter can stand for a decimal, a fraction or a mixed number too. Put it in with parentheses if there is an exponent, so that all of it is squared. Then use the usual order of operations. For decimals, count the decimal places when you multiply. For fractions, multiply the numerators and the denominators; for a quotient, multiply by the reciprocal. Change mixed numbers to fractions before you multiply or divide. If a letter is there twice, use its value both times. At the end, write a fraction in simplest form, or as a mixed number.", "For z = 1/11, 22z² is 22 × 1/121 = 2/11."),
  vs: I("Use the formula", "A formula is an expression that works for many numbers. First find out what each letter means, and which number belongs to it. Then put the numbers in and use the order of operations. In a price, one part is often paid once, and the other part is multiplied. A distance is speed times time, and the parts of a trip are added. For a cube, a volume uses the edge three times, and an area uses it twice. If two offers are compared, work out both with the same number, and then subtract. Check at the end if the answer fits the story: is it much too large or much too small?", "100 + 200d dollars for d = 3 days are 700 dollars."),
  dm: I("Everyone gets multiplied", "The distributive property says: a number times a sum is the same as this number times each term, added together. So the factor in front must meet every term in the parentheses, not only the first one. Multiply it by the coefficient, and keep the letter. The sign between the terms stays the same. The factor can also stand behind the parentheses. It can be a fraction, a decimal, or a product with a letter in it. If the factor in front is missing, divide a term on one side by its partner on the other side, and check it with the other terms.", "100(2z + w + 3) = 200z + 100w + 300"),
  fv: I("Put a factor in front", "Factoring is multiplying backward: a sum becomes a product. Find the greatest common factor of the coefficients and the constant. Write it in front of the parentheses. Then divide each term by it, and keep the letters and the signs. A lesser common factor gives an equivalent expression too, but then it is not factored completely. If every term has the same letter, this letter can go in front as well. A square of a letter then loses one factor. Always check by multiplying again. In a rectangle, dividing the area by one side gives the other side.", "200z + 300 = 100(2z + 3)"),
  pp: I("Rules that never change a value", "Equivalent expressions have the same value for every number. The properties tell you what you may do. Commutative: terms of a sum, or factors of a product, may change places. Associative: the parentheses may move, if there is only adding or only multiplying. Distributive: a factor in front is multiplied by each term of the sum. Identity: adding 0 or multiplying by 1 changes nothing. Use them to bring numbers together and to make an expression shorter. Subtracting and dividing are not commutative, so be careful there. Name a property by what has moved.", "100 + (z + 200) = z + (100 + 200)"),
  am: I("Areas side by side", "An area model shows the distributive property as a rectangle. The side stands on the left, and the length is cut into parts. The area of each part is the side times the length above it. The whole area is the sum of the parts, and it is also the side times the whole length. So a product and a sum are equivalent. If an area is missing, multiply. If a side or a length is missing, divide the area by the other one. The side can have a letter too: a letter times the same letter is a square. Areas with different letters stay apart in the sum.", "Side 100, parts z and 2 long: 100(z + 2) = 100z + 200"),
  af: I("From the area to the sides", "Here the areas of the parts are known, and the sides are not. The side on the left belongs to every part, so it must be a common factor of all the areas. The greatest common factor makes the side as great as possible. Divide each area by the side: this is the length of its part. The whole length is the sum of these lengths. Then the whole area is the side times the whole length, written with parentheses. If every area has the same letter, the side can have this letter as well. Multiply again to check that all the areas are right.", "Areas 200z and 300: the side is 100, the length is 2z + 3."),
  lt: I("Put together what is alike", "Like terms have the same letter with the same exponent. Numbers without a letter are like terms too. Add or subtract the coefficients, and keep the letter as it is. A letter alone means one of it. Terms with different letters, or z and z², cannot be put together. The sign before a term belongs to it, so take it along when you change the order. Coefficients can be fractions or decimals; use what you know about adding them. If there are parentheses with a factor in front, multiply first. Then look for the like terms.", "100z + 7w + z = 101z + 7w"),
  e1: I("Always the same value", "Two expressions are equivalent if they have the same value for every number that the letter can stand for. To find out, write both in the simplest way: multiply out parentheses, and put like terms together. If the results are the same, only in another order perhaps, the expressions are equivalent. A sum of equal letters is a product, and a product of equal letters is a power. You can also test with a number. If the values are different, the expressions are not equivalent. But one equal value is not enough to be sure: it can happen by chance.", "100(z + 2) and 200 + 100z are equivalent."),
  e2: I("Simplify both sides", "Longer expressions can look very different and still be equivalent. Go step by step. First multiply out all parentheses; each factor belongs only to its own parentheses. Then put the terms with the same letter together, and add the numbers. Watch the minus signs. Now compare: each letter must have the same coefficient on both sides, and the constants must be equal. If a number is missing, use this: compare the terms with the letter, or the constants, and work backward. A test with a small number quickly shows expressions that are not equivalent.", "100(z + 1) + z = 101z + 100"),
  es: I("Strips of boxes", "A strip shows an expression as boxes in a row. A box with a letter is as long as the number that the letter stands for. A box with a number has this length. Count the boxes with the letter: that is its coefficient. Add the numbers in the other boxes. Two strips are equivalent if they have the same boxes, in any order, or if their numbers have the same sum. If a strip is repeated, you can multiply the whole strip, or count all the boxes of one kind. Both ways give the same length. Boxes with different letters stay apart.", "2 strips of z and 100: 2(z + 100) = 2z + 200"),
};
const { CH, CU } = makers(QZ, IM);
export const CHAPTERS: GkChapter[] = [
  CH("3.1.1", "ex"), CH("3.1.2", "ev"), CH("3.1.3", "tp"), CH("3.1.4", "mb"),
  CH("3.2.1", "pf"), CH("3.2.2", "gc"), CH("3.2.3", "lc"), CH("3.2.4", "pe"), CU("3.2.5", "gw"), CH("3.2.6", "fn"),
  CH("3.3.1", "wp"), CH("3.3.2", "br"), CH("3.3.3", "dp"), CH("3.3.4", "nw"), CH("3.3.5", "st"), CH("3.3.6", "nd"), CH("3.3.7", "nf"), CH("3.3.8", "er"),
  CH("3.4.1", "vw"), CH("3.4.2", "vp"), CH("3.4.3", "tc"),
  CH("3.5.1", "ve"), CH("3.5.2", "vd"), CU("3.5.3", "vs"),
  CH("3.6.1", "dm"), CH("3.6.2", "fv"), CH("3.6.3", "pp"), CH("3.6.4", "am"), CH("3.6.5", "af"),
  CH("3.7.1", "lt"), CH("3.7.2", "e1"), CH("3.7.3", "e2"), CH("3.7.4", "es"),
];
