// Math mode M9, Grade 5 Topic 9
// ==== Topic 9: Apply Understanding of Division to Divide Fractions (Common Core 5.NF.B.3, 5.NF.B.7a-c).
// Grade 4 Topic 17 divides a whole number to 12 by a unit fraction (rectangles cut into parts, one-step stories). Topic 9
// goes on: a division of whole numbers is a fraction or a mixed number (shares, missing numbers, two-step stories); whole ÷
// unit fraction on number lines and on squares cut into columns and rows, with greater numbers and the unknown in every
// place; unit fraction ÷ whole number; both kinds side by side, where the usual mistake is to mix them up; and stories with
// all four operations. 9.1.1, 9.2.2, 9.7.1 and 9.8.1 have units: Metric (kilometers, meters, kilograms, liters) and US
// (miles, yards, pounds, quarts), each with its own numbers. Only unit fractions are divisors or are divided, as the
// standard says. Introductions write the operations in words and use elevenths, thirteenths and greater numbers.
import { type GkChapter, int, pick, type Rnd, shuffled } from "../gk";
import type { IntroPart, Level, Question } from "../course";
import type { CountPic } from "../../render/art-count";
import { by, C, type Cand, cm, D, form, type Gen, I, noBan, Q6, re, type TCand, tq, vq, who, X } from "./shared";
import { add, ans, F, gcd, grid, K, line, M, mul, num, type R, type RC, red, S, SF, small, sub, top, two, v } from "./t08";

let US = false;
const u = (m: string, us: string) => (US ? us : m);
const km = () => u("kilometer", "mile"), mt = () => u("meter", "yard"), kg = () => u("kilogram", "pound"), li = () => u("liter", "quart");
const U = (n: number): R => [1, n];
const e = (a: number | string, o: string, b: number | string) => `${a} ${o} ${b}`;
const un = (n: number) => `1/${cm(n)}`;
const DEN = [2, 3, 4, 5, 6, 7, 8, 9, 10, 12];

// ---- the two divisions, their worked answers and their mistakes ----
/** whole number ÷ unit fraction */
const wHow = (w: number, n: number) => `Each whole has ${n} parts of ${un(n)}: ${w} ${D} ${un(n)} = ${w} ${X} ${n} = ${w * n}.`;
const wSlip = (rnd: Rnd, w: number, n: number): Cand[] => shuffled(rnd, [[w + n, "That adds."], [w * n + n, "That counts one whole too many."], [w * n - n, "That leaves out one whole."], [w * n + w, "That counts one part too many in each whole."], [w * n - w, "That counts one part too few in each whole."]] as Cand[]);
/** unit fraction ÷ whole number */
const uHow = (n: number, k: number) => `${n} ${X} ${k} = ${n * k} parts of this size make 1 whole, so ${un(n)} ${D} ${k} = ${un(n * k)}.`;
const uSlip = (rnd: Rnd, n: number, k: number): RC[] => shuffled(rnd, [[U(n + k), "That adds the denominator and the whole number."], [[k, n], `That is ${un(n)} times ${k}.`], [U(k), `That is 1 divided by ${k}, not ${un(n)} divided by ${k}.`], [U(n * (k + 1)), `That is ${un(n)} divided by ${k + 1}.`]] as RC[]);
/** a ÷ n as a fraction or a mixed number */
const qHow = (a: number, n: number) => { const s = S([a, n]), r = `${a}/${n}`; return `${a} ${D} ${n} = ${r}${s === r ? "" : ` = ${s}`}.`; };
const qSlip = (rnd: Rnd, a: number, n: number, first: RC[] = []): RC[] => [...first, ...shuffled(rnd, [[[n, a], `That is ${n} ${D} ${a}: the numbers are swapped.`], [U(n), `That is the share of 1, not of ${a}.`], [[a, n + 1], `That shares ${a} by ${n + 1}.`], [[a + 1, n], `That shares ${a + 1}, not ${a}.`], [[a - 1, n], `That shares ${a - 1}, not ${a}.`]] as RC[])];

// ---- pictures ----
/** w squares, each cut into c columns and r rows, all blue */
const squares = (w: number, c: number, r: number) => grid([w * c, c], [r, r]);
/** one square with n columns and k rows, one column blue */
const column = (n: number, k: number) => grid([1, n], [k, k]);
const strips = (w: number, n: number): { pic: CountPic } => ({ pic: { kind: "fbar", bars: Array.from({ length: w }, () => ({ n, k: n })) } });
const strip1 = (n: number): { pic: CountPic } => ({ pic: { kind: "fbar", bars: [{ n, k: 1 }] } });
/** columns and rows of a square */
const cr = (rnd: Rnd): [number, number] => pick(rnd, [[2, 2], [3, 2], [4, 2], [3, 3], [5, 2], [4, 3], [2, 3], [2, 4]] as [number, number][]);

// ======================= 9.1.1 fractions as division: stories =======================
const FOOD = [["pizza", "pizzas"], ["pie", "pies"], ["granola bar", "granola bars"], ["melon", "melons"], ["pan of cornbread", "pans of cornbread"]];
const lessN = (rnd: Rnd, lo = 3, hi = 12): [number, number] => re(() => { const n = int(rnd, lo, hi), a = int(rnd, 2, n - 1); return a < n && n > 2 ? [a, n] : undefined; });
const fdShare: Gen = (rnd, level) => {
  const [a, n] = lessN(rnd, 4, 10), [o, os] = pick(rnd, FOOD);
  return ans(level, form(rnd, `${n} friends share ${a} ${os} equally. What fraction of a ${o} does each friend get?`, `${a} ${os} are shared equally by ${n} people. What fraction of a ${o} is one share?`) + SF(rnd), [a, n], qSlip(rnd, a, n), `Each one gets ${qHow(a, n)}`);
};
const fdExpr: Gen = (rnd, level) => {
  const [a, n] = lessN(rnd), [o, os] = pick(rnd, FOOD);
  return tq(level, form(rnd, `${n} children share ${a} ${os} equally. Which expression gives the part of a ${o} for each child?`, `A cook divides ${a} ${os} equally among ${n} plates. Which expression gives the part of a ${o} on each plate?`), e(a, D, n), shuffled(rnd, [[e(n, D, a), `That shares ${n} things by ${a}.`], [e(a, X, n), "Equal sharing is a division, not a multiplication."], [e(n, "−", a), "That only compares the two numbers."], [e(1, D, n), `That shares only 1, but there are ${a}.`]] as TCand[]), `What is shared comes first: ${a} shared by ${n} is ${a}/${n}.`);
};
const fdUnit: Gen = (rnd, level) => {
  const [a, n] = re(() => { const x = lessN(rnd, 5, US ? 16 : 12); return gcd(...x) > 1 || rnd() < 0.4 ? x : undefined; });
  const [q, w] = pick(rnd, [[`${a} ${li()}s of juice fill ${n} bottles of the same size. How many ${li()}s are in one bottle?`, "bottle"], [`A ribbon of ${a} ${mt()}s is cut into ${n} equal pieces. How many ${mt()}s long is one piece?`, "piece"], [`${a} ${kg()}s of clay are divided equally into ${n} blocks. How many ${kg()}s does one block weigh?`, "block"]]);
  return ans(level, q + SF(rnd), [a, n], qSlip(rnd, a, n), `One ${w} gets a part of ${a}: ${qHow(a, n)}`);
};
const fdBack: Gen = (rnd, level) => {
  const [a, n] = re(() => { const x = lessN(rnd, 6, 20); return gcd(...x) > 1 ? x : undefined; }), [t, d] = red([a, n]), [o, os] = pick(rnd, FOOD);
  return num(level, form(rnd, `Some friends share ${a} ${os} equally. Each friend gets ${S([a, n])} of a ${o}. How many friends are there?`, `${a} ${os} are divided equally, and each plate gets ${S([a, n])} of a ${o}. How many plates are there?`), n, shuffled(rnd, [[d, `${S([a, n])} is in simplest form: ${d} shares would need only ${t} ${t === 1 ? o : os}.`], [a * d, `That multiplies ${a} by ${d} but does not divide by ${t}.`], [a + d, "That adds."], [n + 1, `${a} shared by ${n + 1} is ${S([a, n + 1])}.`], [n - 1, `${a} shared by ${n - 1} is ${S([a, n - 1])}.`]] as Cand[]), `${S([a, n])} = ${a}/${n}, and ${a}/${n} is ${a} ${D} ${n}.`);
};
const fdTwo: Gen = (rnd, level) => {
  const [a, n, b, m, A] = re((): [number, number, number, number, R] | undefined => { const [a, n] = lessN(rnd, 3, 10), [b, m] = lessN(rnd, 3, 10), A = sub([a, n], [b, m]); return n !== m && v(A) > 0 && small(40)(A) ? [a, n, b, m, A] : undefined; }), [o, os] = pick(rnd, FOOD);
  return ans(level, form(rnd, `At one table, ${n} people share ${a} ${os} equally. At another table, ${m} people share ${b} ${os} equally. How much more of a ${o} does each person get at the first table?`, `The red team has ${a} ${os} for ${n} players. The blue team has ${b} ${os} for ${m} players. Each team shares equally. How much more of a ${o} does a red player get than a blue player?`) + SF(rnd), A,
    shuffled(rnd, [[[a, n], "That is one share of the first group, not the difference."], [[b, m], "That is one share of the second group, not the difference."], [add([a, n], [b, m]), "That adds the two shares."], [[Math.abs(a - b), Math.abs(n - m)], "That subtracts the numerators and the denominators."]] as RC[]), `The shares are ${S([a, n])} and ${S([b, m])}, and ${S([a, n])} − ${S([b, m])} = ${S(A)}.`);
};
const fdDrop: Gen = (rnd, level) => {
  const [a, n, k, A] = re((): [number, number, number, R] | undefined => { const [a, n] = lessN(rnd, 5, 12), k = int(rnd, 1, 3), A = sub([a, n - k], [a, n]); return n - k >= a && n - k > 2 && small(60)(A) ? [a, n, k, A] : undefined; }), [o, os] = pick(rnd, FOOD);
  return ans(level, form(rnd, `${n} friends want to share ${a} ${os} equally. Then ${k} of them ${k === 1 ? "goes" : "go"} home before eating. How much more of a ${o} does each of the others get now?`, `A club has ${a} ${os} for ${n} members, shared equally. Today ${k} of them ${k === 1 ? "is" : "are"} away. How much more of a ${o} does each member at the club get?`) + SF(rnd), A,
    shuffled(rnd, [[[a, n - k], "That is the new share, not how much more it is."], [[a, n], "That is the share for everybody, before anyone left."], [[k, n], `That is ${k} ${D} ${n}, the part of the people who left.`], [U(n - k), `That is the share of only 1 ${o}.`]] as RC[]), `Before: ${a} ${D} ${n} = ${S([a, n])}. Now: ${a} ${D} ${n - k} = ${S([a, n - k])}. The difference is ${S(A)}.`);
};

// ======================= 9.2.1 relate division and fractions =======================
const cop = (rnd: Rnd, lo: number, hi: number): [number, number] => re(() => { const n = int(rnd, lo, hi), a = top(rnd, n, 2); return [a, n]; });
const mixN = (rnd: Rnd, wl: number, wh: number, lo = 3, hi = 12): [number, number, number, number] => re(() => { const n = int(rnd, lo, hi), p = top(rnd, n), w = int(rnd, wl, wh); return [w * n + p, n, w, p]; });
const rdFrac: Gen = (rnd, level) => {
  const [a, n] = cop(rnd, 5, 20);
  return ans(level, form(rnd, `Which fraction is equal to ${a} ${D} ${n}?`, `Write ${a} ${D} ${n} as a fraction.`), [a, n], qSlip(rnd, a, n, [[[n, a], `That is ${n} ${D} ${a}: the numbers are swapped.`]]), `The first number is the numerator and the second is the denominator: ${qHow(a, n)}`);
};
const rdDiv: Gen = (rnd, level) => {
  const [a, n] = cop(rnd, 5, 20);
  return tq(level, form(rnd, `Which expression is equal to ${a}/${n}?`, `The fraction ${a}/${n} is the answer. Which expression was worked out?`), e(a, D, n), shuffled(rnd, [[e(n, D, a), `${n} ${D} ${a} is ${S([n, a])}.`], [e(a, X, n), `${a} ${X} ${n} is ${a * n}.`], [e(n, "−", a), `${n} − ${a} is ${n - a}.`], [e(1, D, n), `1 ${D} ${n} is ${un(n)}.`]] as TCand[]), `A fraction is the numerator divided by the denominator.`);
};
const rdBlank: Gen = (rnd, level) => {
  const [t, d] = cop(rnd, 3, 9), k = int(rnd, 2, 9), a = t * k, n = d * k;
  return rnd() < 0.5
    ? num(level, `${a} ${D} ___ = ${t}/${d}. Which number is missing?`, n, shuffled(rnd, [[d, `${a} ${D} ${d} is ${S([a, d])}.`], [d + a - t, `That adds the same number to ${t} and ${d}; multiply both by the same number.`], [n + d, `${a} ${D} ${n + d} is ${S([a, n + d])}.`], [n - d, `${a} ${D} ${n - d} is ${S([a, n - d])}.`]] as Cand[]), `${t}/${d} = ${a}/${n}, and that is ${a} ${D} ${n}.`)
    : num(level, `___ ${D} ${n} = ${t}/${d}. Which number is missing?`, a, shuffled(rnd, [[t, `${t} ${D} ${n} is ${S([t, n])}.`], [t + n - d, `That adds the same number to ${t} and ${d}; multiply both by the same number.`], [a + t, `${a + t} ${D} ${n} is ${S([a + t, n])}.`], [a - t, `${a - t} ${D} ${n} is ${S([a - t, n])}.`]] as Cand[]), `${t}/${d} = ${a}/${n}, and that is ${a} ${D} ${n}.`);
};
const rdMixed: Gen = (rnd, level) => {
  const [a, n, w, p] = mixN(rnd, 3, 12);
  return ans(level, form(rnd, `What is ${a} ${D} ${n}? Write a mixed number.`, `Divide ${a} by ${n}. Write the answer as a mixed number.`), [a, n], shuffled(rnd, [[add(K(w), [p, a]), `The remainder ${p} is divided by ${n}, not by ${a}.`], [add(K(w), [n - p, n]), `The remainder is ${p}, not ${n - p}.`], [add(K(p), [w, n]), `The whole number and the remainder are swapped.`], [add(K(w + 1), [p, n]), `${n} fits only ${w} ${w === 1 ? "time" : "times"} into ${a}.`], [add(K(w - 1), [p, n]), `${n} fits ${w} times into ${a}.`]].filter(([r]) => (r as R)[0] !== (r as R)[1]) as RC[]), `${n} fits ${w} times into ${a}, with ${p} left over, and ${p} ${D} ${n} = ${p}/${n}.`);
};
const rdBack: Gen = (rnd, level) => {
  const [a, n, w, p] = mixN(rnd, 3, 15, 4, 12), m = S([a, n]);
  return tq(level, form(rnd, `Which division has the quotient ${m}?`, `${m} is the answer to a division. Which one?`), e(a, D, n), shuffled(rnd, [[e(n, D, a), `${n} ${D} ${a} is less than 1.`], [e(w + p, D, n), `That adds ${w} and ${p}. Multiply ${w} by ${n} first.`], [e(w * p, D, n), `That multiplies ${w} by ${p}. Multiply ${w} by ${n}, then add ${p}.`], [e(w * n, D, n), `That is exactly ${w}: the ${p} is missing.`]] as TCand[]), `${w} ${X} ${n} + ${p} = ${a}, so ${m} = ${a}/${n}.`);
};
const rdBetween: Gen = (rnd, level) => {
  const [a, n, w] = mixN(rnd, 12, 45, 6, 15), o = (k: number) => `${k} and ${k + 1}`;
  return tq(level, form(rnd, `Between which two whole numbers is the fraction ${a}/${n}?`, `The quotient ${a} ${D} ${n} is a mixed number. Between which two whole numbers is it?`), o(w), shuffled(rnd, [[o(w + 1), `${n} ${X} ${w + 1} is ${n * (w + 1)}, more than ${a}.`], [o(w - 1), `${n} ${X} ${w} is ${n * w}, still less than ${a}.`], [o(w + 10), `${n} ${X} ${w + 10} is ${n * (w + 10)}, more than ${a}.`], [o(w - 2), `${n} ${X} ${w - 1} is ${n * (w - 1)}, still less than ${a}.`]] as TCand[]), `${n} ${X} ${w} = ${n * w} and ${n} ${X} ${w + 1} = ${n * (w + 1)}; ${a} is between them.`);
};

// ======================= 9.2.2 mixed numbers as division: stories =======================
const mSlip = (rnd: Rnd, a: number, n: number): RC[] => { const w = Math.floor(a / n), p = a % n; return shuffled(rnd, [[K(w), `The ${p} left over must be shared too.`], [add(K(w), [p, a]), `The ${p} left over ${p === 1 ? "is" : "are"} shared by ${n}, not by ${a}.`], [add(K(w), [n - p, n]), `There ${p === 1 ? "is" : "are"} ${p} left over, not ${n - p}.`], [[n, a], `That is ${n} ${D} ${a}: the numbers are swapped.`], [add([a, n], K(1)), `${n} fits only ${w} ${w === 1 ? "time" : "times"} into ${a}.`]] as RC[]); };
const mHow = (a: number, n: number) => { const w = Math.floor(a / n), p = a % n; return `${n} fits ${w} ${w === 1 ? "time" : "times"} into ${a}, with ${p} left over: ${qHow(a, n)}`; };
const mdShare: Gen = (rnd, level) => {
  const [a, n] = mixN(rnd, 1, 4, 3, 8), [, os] = pick(rnd, FOOD);
  return ans(level, form(rnd, `${n} families share ${a} ${os} equally. How many ${os} does each family get?`, `${a} ${os} are divided equally among ${n} tables. How many ${os} are on each table?`) + SF(rnd), [a, n], mSlip(rnd, a, n), mHow(a, n));
};
const mdUnit: Gen = (rnd, level) => {
  const [a, n] = re(() => { const n = int(rnd, 4, 12), a = int(rnd, n + 2, n * (US ? 7 : 5)); return a % n && gcd(a, n) > 1 ? [a, n] : undefined; }), nm = who(rnd);
  return ans(level, form(rnd, `A rope of ${a} ${mt()}s is cut into ${n} equal pieces. How many ${mt()}s long is each piece?`, `${nm} runs ${a} ${km()}s in ${n} days, the same distance every day. How many ${km()}s does ${nm} run each day?`, `A farmer fills ${n} sacks equally with ${a} ${kg()}s of potatoes. How many ${kg()}s are in each sack?`) + SF(rnd), [a, n], mSlip(rnd, a, n), mHow(a, n));
};
const mdBetween: Gen = (rnd, level) => {
  const [a, n, w] = mixN(rnd, 4, 14, 5, 12), nm = who(rnd), o = (k: number) => `${k} and ${k + 1}`;
  return tq(level, form(rnd, `A tank with ${a} ${li()}s of water fills ${n} buckets equally. The number of ${li()}s in each bucket is between which two whole numbers?`, `${nm} bikes ${a} ${km()}s in ${n} days, the same distance every day. The number of ${km()}s for one day is between which two whole numbers?`), o(w), shuffled(rnd, [[o(w + 1), `${n} ${X} ${w + 1} is ${n * (w + 1)}, more than ${a}.`], [o(w - 1), `${n} ${X} ${w} is ${n * w}, still less than ${a}.`], [o(w + 2), `${n} ${X} ${w + 2} is ${n * (w + 2)}, more than ${a}.`], [o(w - 2), `${n} ${X} ${w - 1} is ${n * (w - 1)}, still less than ${a}.`]] as TCand[]), `${a} ${D} ${n} = ${S([a, n])}, more than ${w} and less than ${w + 1}.`);
};
const mdBack: Gen = (rnd, level) => {
  const [a, n, w, p] = mixN(rnd, 2, US ? 9 : 6, 3, 10), m = S([a, n]);
  return num(level, form(rnd, `Some rice is divided equally into ${n} bags. Each bag weighs ${m} ${kg()}s. How many ${kg()}s of rice are there in all?`, `A board is cut into ${n} equal pieces. Each piece is ${m} ${mt()}s long. How many ${mt()}s long was the board?`), a, shuffled(rnd, [[w * n, `That leaves out the fraction of each part.`], [w + p + n, "That adds."], [w * n + n, `That is as if each part were ${w + 1}.`], [a + 1, `${a + 1} ${D} ${n} is ${S([a + 1, n])}.`], [a - 1, `${a - 1} ${D} ${n} is ${S([a - 1, n])}.`]] as Cand[]), `${m} = ${a}/${n}, and ${a}/${n} is ${a} ${D} ${n}. Check: ${n} ${X} ${m} = ${a}.`);
};
const mdBoxes: Gen = (rnd, level) => {
  const [b, c, n] = re(() => { const b = int(rnd, 3, 8), c = int(rnd, 3, US ? 12 : 9), n = int(rnd, 4, 9); return (b * c) % n && b * c > n && b !== n ? [b, c, n] : undefined; }), a = b * c;
  return ans(level, form(rnd, `${b} boxes hold ${c} ${kg()}s of apples each. All the apples are shared equally by ${n} classes. How many ${kg()}s does each class get?`, `A school buys ${b} jugs with ${c} ${li()}s of juice each and shares all of it equally among ${n} classes. How many ${li()}s does each class get?`) + SF(rnd), [a, n], shuffled(rnd, [[[c, n], `That shares only one of the ${b}.`], [[b + c, n], `There are ${b} ${X} ${c}, not ${b} + ${c}.`], [K(Math.floor(a / n)), `The ${a % n} left over must be shared too.`], [[a, n + 1], `That shares by ${n + 1}.`], [[a + c, n], `That is one of ${c} too many.`]] as RC[]), `${b} ${X} ${c} = ${a}. ${qHow(a, n)}`);
};
const mdLeft: Gen = (rnd, level) => {
  const [T, c, n] = re(() => { const T = int(rnd, 20, US ? 80 : 60), c = int(rnd, 3, 15), n = int(rnd, 3, 12); return (T - c) % n && T - c > n ? [T, c, n] : undefined; }), a = T - c, nm = who(rnd);
  return ans(level, form(rnd, `${nm} has ${T} ${mt()}s of cloth and uses ${c} ${mt()}s for a flag. The rest is cut into ${n} equal pieces. How many ${mt()}s long is each piece?`, `A cook has ${T} ${li()}s of soup and keeps ${c} ${li()}s. The rest fills ${n} pots equally. How many ${li()}s are in each pot?`) + SF(rnd), [a, n], shuffled(rnd, [[[T, n], `The ${c} must be taken away first.`], [[T + c, n], `That adds the ${c}; it must be taken away.`], [K(Math.floor(a / n)), `The ${a % n} left over must be divided too.`], [sub([T, n], K(1)), "That takes 1 away after dividing. Subtract first."], [[a + 1, n], `${T} − ${c} is ${a}, not ${a + 1}.`]] as RC[]), `${T} − ${c} = ${a}. ${qHow(a, n)}`);
};

// ======================= 9.3.1 whole ÷ unit fraction: models =======================
const hops = (w: number, n: number, h = w * n) => line(n, w, { hops: h });
const wn = (rnd: Rnd, w: [number, number], ns: number[], max = 99): [number, number] => re(() => { const a = int(rnd, ...w), n = pick(rnd, ns); return a !== n && a * n <= max ? [a, n] : undefined; });
const wmLine: Gen = (rnd, level) => { const [w, n] = wn(rnd, [2, 5], [2, 3, 4, 5, 6], 18); return num(level, form(rnd, `Each hop on the number line is ${un(n)} long. What is ${w} ${D} ${un(n)}?`, `The hops go from 0 to ${w}. Each hop is ${un(n)} long. What is ${w} ${D} ${un(n)}?`), w * n, wSlip(rnd, w, n), wHow(w, n), hops(w, n)); };
const divEq = (rnd: Rnd, w: number, n: number): TCand[] => shuffled(rnd, [[`${n} ${D} ${un(w)} = ${w * n}`, `The model has ${w} wholes with ${n} parts each, not ${n} wholes.`], [`${w * n} ${D} ${un(n)} = ${w}`, `The model starts with ${w} wholes, not with ${w * n}.`], [`${w} ${D} ${n} = ${w * n}`, `${w} is divided by the part ${un(n)}, not by ${n}.`], [`${un(n)} ${D} ${w} = ${w * n}`, `What is divided comes first: the ${w} wholes.`]] as TCand[]);
const wmEq: Gen = (rnd, level) => { const [w, n] = wn(rnd, [2, 5], [2, 3, 4, 5, 6], 18); return tq(level, form(rnd, "The hops start at 0. Which division sentence does the number line show?", "Which division sentence do the hops on this number line show?"), `${w} ${D} ${un(n)} = ${w * n}`, divEq(rnd, w, n), `The hops go to ${w}, each hop is ${un(n)} long, and there are ${w * n} hops.`, hops(w, n)); };
const wmOne: Gen = (rnd, level) => { const [w, n] = wn(rnd, [6, 15], [4, 5, 6, 7, 8, 9]); return num(level, form(rnd, `The number line shows the hops from 0 to 1. How many hops of the same length go from 0 to ${w}?`, `The hops go from 0 to 1. The line goes on in the same way. How many hops lead from 0 to ${w}?`), w * n, wSlip(rnd, w, n), wHow(w, n), hops(1, n)); };
const wmMul: Gen = (rnd, level) => { const [w, n] = wn(rnd, [2, 4], [3, 5, 6, 7, 8]); return tq(level, form(rnd, `Each strip is 1 whole. Which multiplication also counts the parts for ${w} ${D} ${un(n)}?`, `Each strip is 1 whole. Which multiplication has the same answer as ${w} ${D} ${un(n)}?`), e(w, X, n), shuffled(rnd, [[e(w, X, un(n)), `That is ${S([w, n])}, only a part of ${w}.`], [e(un(w), X, n), `That is ${S([n, w])}: there are ${w} wholes, not ${un(w)}.`], [e(n, X, n), `There are ${w} strips, not ${n}.`], [e(w, X, w), `Each strip has ${n} parts, not ${w}.`]] as TCand[]), `${w} strips with ${n} parts each: ${w} ${D} ${un(n)} = ${w} ${X} ${n}.`, strips(w, n)); };
const wmMore: Gen = (rnd, level) => {
  const [w, n, h] = re(() => { const [w, n] = wn(rnd, [3, 6], [2, 3, 4, 5], 20), h = int(rnd, 2, w * n - 4); return h !== w && h !== n ? [w, n, h] : undefined; }), a = who(rnd);
  return num(level, form(rnd, `${a} moves a game piece in hops of ${un(n)}. The picture shows the hops so far. How many more hops lead to ${w}?`, `A frog hops ${un(n)} each time. The picture shows its hops so far. How many more hops does it need to get to ${w}?`), w * n - h, shuffled(rnd, [[w * n, `That is all the hops from 0 to ${w}.`], [h, "That is the number of hops so far."], [w * n - h + 1, "That is one hop too many."], [w * n - h - 1, "That is one hop too few."], [Math.abs(w * n - h - n), `That stops one whole before ${w}.`]] as Cand[]), `${w} ${D} ${un(n)} = ${w * n} hops in all, and ${w * n} − ${h} = ${w * n - h}.`, hops(w, n, h));
};
const wmSize: Gen = (rnd, level) => { const [w, n] = wn(rnd, [4, 12], [3, 4, 5, 6, 7, 8, 9]); return ans(level, form(rnd, `On a number line, ${w * n} equal hops lead from 0 to ${w}. Which unit fraction is the length of one hop?`, `A line from 0 to ${w} is cut into ${w * n} equal parts. Which unit fraction is one part?`), U(n), shuffled(rnd, [[U(w * n), `That would be ${w * n} parts in 1 whole, but they are in ${w} wholes.`], [U(w), `${w} is the number of wholes, not of parts in a whole.`], [U(n + 1), `${w} ${D} ${un(n + 1)} is ${w * (n + 1)}.`], [U(n - 1), `${w} ${D} ${un(n - 1)} is ${w * (n - 1)}.`]] as RC[]), `${w * n} ${D} ${w} = ${n} parts in each whole. Check: ${w} ${D} ${un(n)} = ${w * n}.`); };

// ======================= 9.3.2 whole ÷ unit fraction: area models =======================
const BIG = "Each big square is 1 whole.", ONE = "The big square is 1 whole.";
const wcr = (rnd: Rnd, lo: number, hi: number): [number, number, number, number] => re(() => { const [c, r] = cr(rnd), w = int(rnd, lo, hi); return w !== c * r ? [w, c, r, c * r] : undefined; });
const waRead: Gen = (rnd, level) => { const [w, c, r, n] = wcr(rnd, 2, 4); return num(level, form(rnd, `${BIG} One small part is ${un(n)}. What is ${w} ${D} ${un(n)}?`, `${BIG} Use the small parts to find ${w} ${D} ${un(n)}.`), w * n, wSlip(rnd, w, n), wHow(w, n), squares(w, c, r)); };
const waPart: Gen = (rnd, level) => { const [w, c, r, n] = wcr(rnd, 2, 4); return ans(level, `${BIG} Which unit fraction is missing? ${w} ${D} ___ = ${w * n}`, U(n), shuffled(rnd, [[U(w * n), "That counts the small parts in all the squares, not in one."], [U(c), `One column is ${un(c)}, but each column is cut into ${r} parts.`], [U(r), `One row is ${un(r)}, but each row is cut into ${c} parts.`], [U(n + 1), `One square has ${n} parts, not ${n + 1}.`], [U(n - 1), `One square has ${n} parts, not ${n - 1}.`]].filter(([x]) => (x as R)[1] > 1) as RC[]), `One square has ${c} ${X} ${r} = ${n} parts, so one part is ${un(n)}.`, squares(w, c, r)); };
const waEq: Gen = (rnd, level) => { const [w, c, r, n] = wcr(rnd, 2, 4); return tq(level, form(rnd, `${BIG} The squares are divided into small parts. Which division sentence is it?`, `${BIG} Which division sentence tells how many small parts there are?`), `${w} ${D} ${un(n)} = ${w * n}`, divEq(rnd, w, n), `${w} wholes are cut into parts of ${un(n)}, and there are ${w * n} parts.`, squares(w, c, r)); };
const waOne: Gen = (rnd, level) => { const [w, c, r, n] = wcr(rnd, 5, 12); return num(level, form(rnd, `${ONE} How many small parts like these are in ${w} wholes?`, `${ONE} Think of ${w} squares like this one. How many small parts do they have in all?`), w * n, wSlip(rnd, w, n), wHow(w, n), squares(1, c, r)); };
const waTwo: Gen = (rnd, level) => {
  const [w, c, r, n] = re(() => { const x = wcr(rnd, 2, 4); return x[2] > 1 ? x : undefined; });
  return num(level, form(rnd, `${BIG} Divide ${w} into parts of ${un(n)}, and then ${w} into parts of ${un(c)}. How many more parts are there the first time?`, `${BIG} How much greater is ${w} ${D} ${un(n)} than ${w} ${D} ${un(c)}?`), w * n - w * c, shuffled(rnd, [[w * n, `That is only ${w} ${D} ${un(n)}.`], [w * c, `That is only ${w} ${D} ${un(c)}.`], [n - c, `That is the difference in one whole, but there are ${w}.`], [w * n + w * c, "That adds the two numbers of parts."]] as Cand[]), `${w} ${D} ${un(n)} = ${w * n} and ${w} ${D} ${un(c)} = ${w * c}. ${w * n} − ${w * c} = ${w * n - w * c}.`, squares(w, c, r));
};
const waBack: Gen = (rnd, level) => { const [w, c, r, n] = wcr(rnd, 5, 15), T = w * n; return num(level, form(rnd, `${ONE} A model has squares like this one, with ${T} small parts in all. How many squares are in the model?`, `${ONE} Some squares like this one have ${T} small parts together. How many squares are there?`), w, shuffled(rnd, [[T * n, `That multiplies by ${n}; divide.`], [T - n, `That takes away the parts of one square only.`], [w + 1, `${w + 1} squares have ${(w + 1) * n} parts.`], [w - 1, `${w - 1} squares have ${(w - 1) * n} parts.`], [T / c, `That counts only ${c} parts in each square.`]] as Cand[]), `One square has ${n} parts, and ${T} ${D} ${n} = ${w}. Check: ${w} ${D} ${un(n)} = ${T}.`, squares(1, c, r)); };

// ======================= 9.4.1 whole ÷ unit fraction =======================
const wuDiv: Gen = (rnd, level) => { const [w, n] = wn(rnd, [13, 40], [4, 5, 6, 7, 8, 9, 10, 12], 999); return num(level, form(rnd, `Divide: ${w} ${D} ${un(n)}.`, `Find the quotient ${w} ${D} ${un(n)}.`), w * n, wSlip(rnd, w, n), wHow(w, n)); };
const wuMul: Gen = (rnd, level) => { const [w, n] = wn(rnd, [6, 40], [3, 4, 5, 6, 7, 8, 9, 12], 999); return tq(level, form(rnd, `Which multiplication has the same answer as ${w} ${D} ${un(n)}?`, `You can multiply instead of dividing. Which product is equal to ${w} ${D} ${un(n)}?`), e(w, X, n), shuffled(rnd, [[e(w, X, un(n)), `That is only ${S([w, n])}.`], [e(un(w), X, n), `That is only ${S([n, w])}.`], [e(un(w), X, un(n)), `That is only ${un(w * n)}.`]] as TCand[]), `Each whole has ${n} parts of ${un(n)}, so ${w} wholes have ${w} ${X} ${n}.`); };
const wuDen: Gen = (rnd, level) => { const [w, n] = wn(rnd, [8, 30], [4, 5, 6, 7, 8, 9], 999); return ans(level, form(rnd, `${w} ${D} ___ = ${w * n}. Which unit fraction is missing?`, `Which unit fraction makes this true? ${w} ${D} ___ = ${w * n}`), U(n), shuffled(rnd, [[K(n), `${w} ${D} ${n} is ${S([w, n])}. The missing number is a part of 1.`], [U(w), `${w} ${D} ${un(w)} is ${w * w}.`], [U(n + 1), `${w} ${D} ${un(n + 1)} is ${w * (n + 1)}.`], [U(n - 1), `${w} ${D} ${un(n - 1)} is ${w * (n - 1)}.`]] as RC[]), `${w} ${X} ${n} = ${w * n}, so each whole is cut into ${n} parts.`); };
const wuMost: Gen = (rnd, level) => {
  const l = re(() => { const l = Array.from({ length: 4 }, () => wn(rnd, [4, 20], [2, 3, 4, 5, 6, 7, 8, 9], 200)).sort((a, b) => b[0] * b[1] - a[0] * a[1]); return new Set(l.map(([a, b]) => a * b)).size === 4 && l[0][0] < Math.max(...l.map((x) => x[0])) && l[0][0] * l[0][1] < 1.6 * l[1][0] * l[1][1] ? l : undefined; }), low = rnd() < 0.5, [A, ...rest] = low ? [...l].reverse() : l, t = ([a, b]: [number, number]) => e(a, D, un(b));
  return tq(level, `Which quotient is the ${low ? "least" : "greatest"}?`, t(A), rest.map((x): TCand => [t(x), `${t(x)} is ${x[0] * x[1]}.`]), `${t(A)} = ${A[0]} ${X} ${A[1]} = ${A[0] * A[1]}, the ${low ? "least" : "greatest"} of the four.`);
};
const wuTwo: Gen = (rnd, level) => {
  const [a, n, b, m, plus] = re((): [number, number, number, number, boolean] | undefined => { const [a, n] = wn(rnd, [6, 20], [3, 4, 5, 6, 7, 8]), [b, m] = wn(rnd, [3, 12], [2, 3, 4, 5, 6]), plus = rnd() < 0.5; return n !== m && a !== b && (plus || a * n > b * m + 4) ? [a, n, b, m, plus] : undefined; }), x = a * n, y = b * m, o = plus ? "+" : "−", A = plus ? x + y : x - y;
  return num(level, `${form(rnd, "Divide first. Find", "Work out")} ${a} ${D} ${un(n)} ${o} ${b} ${D} ${un(m)}.`, A, shuffled(rnd, [[plus ? x - y : x + y, plus ? "That subtracts at the end." : "That adds at the end."], [x, `That leaves out ${b} ${D} ${un(m)}.`], [plus ? x + b : x - b, `${b} must be divided by ${un(m)} too.`], [plus ? a + y : A + n, plus ? `${a} must be divided by ${un(n)} too.` : `That counts one whole too many in ${a} ${D} ${un(n)}.`], [A - m, `That is ${m} too little: count the parts again.`]] as Cand[]), `${a} ${D} ${un(n)} = ${x} and ${b} ${D} ${un(m)} = ${y}. ${x} ${o} ${y} = ${A}.`);
};
const wuSame: Gen = (rnd, level) => {
  const [a, n, b, m] = re((): [number, number, number, number] | undefined => { const [a, n] = wn(rnd, [6, 30], [3, 4, 5, 6, 8, 9, 10, 12], 300), m = pick(rnd, [2, 3, 4, 5, 6, 8, 9, 10, 12]), b = (a * n) / m; return m !== n && Number.isInteger(b) && b > 3 && b < 80 ? [a, n, b, m] : undefined; });
  return num(level, form(rnd, `${a} ${D} ${un(n)} = ___ ${D} ${un(m)}. Which number is missing?`, `Both sides are equal. Which number is missing? ${a} ${D} ${un(n)} = ___ ${D} ${un(m)}`), b, shuffled(rnd, [[a, `${a} ${D} ${un(m)} is ${a * m}, not ${a * n}.`], [a * n, `${a * n} is the quotient, not the missing number.`], [Math.abs(a + n - m), "Adding and subtracting does not keep the quotient the same."], [b + 1, `${b + 1} ${D} ${un(m)} is ${(b + 1) * m}.`], [b - 1, `${b - 1} ${D} ${un(m)} is ${(b - 1) * m}.`]] as Cand[]), `${a} ${D} ${un(n)} = ${a * n}, and ${a * n} ${D} ${m} = ${b}, so ${b} ${D} ${un(m)} = ${a * n}.`);
};

// ======================= 9.5.1 unit fraction ÷ whole: models =======================
const nk = (rnd: Rnd, ns: number[], ks: [number, number], max = 200): [number, number] => re(() => { const n = pick(rnd, ns), k = int(rnd, ...ks); return n !== k && n * k <= max ? [n, k] : undefined; });
const umCol: Gen = (rnd, level) => { const [n, k] = nk(rnd, [2, 3, 4, 5, 6], [2, 5]); return ans(level, form(rnd, `${ONE} The blue column is ${un(n)}. It is cut into ${k} equal parts. What is ${un(n)} ${D} ${k}?`, `${ONE} The blue column is ${un(n)} of it. ${k} children share the blue column equally. Which fraction of the square does each child get?`), U(n * k), uSlip(rnd, n, k), uHow(n, k), column(n, k)); };
const uExpr = (rnd: Rnd, n: number, k: number): TCand[] => shuffled(rnd, [[e(k, D, un(n)), `That divides ${k} wholes, not the part ${un(n)}.`], [e(un(n), X, k), `That is ${k} times as much, not one of ${k} equal parts.`], [e(n, D, k), `The part is ${un(n)} of the whole, not ${n} wholes.`], [e(k, D, n), `That shares ${k} wholes by ${n}.`]] as TCand[]);
const umEq: Gen = (rnd, level) => { const [n, k] = nk(rnd, [3, 4, 5, 6], [2, 5]); return tq(level, form(rnd, `${ONE} ${k} friends share the blue column equally. Which expression gives one friend's part of the square?`, `${ONE} The blue column is divided into ${k} equal parts. Which expression gives one of these parts?`), e(un(n), D, k), uExpr(rnd, n, k), `The blue column is ${un(n)}, and it is divided by ${k}.`, column(n, k)); };
const umStrip: Gen = (rnd, level) => { const [n, k] = nk(rnd, [3, 4, 5, 6, 7, 8], [3, 9]); return num(level, form(rnd, `The strip is 1 whole. The blue part is cut into ${k} equal pieces. How many pieces of this size make the whole strip?`, `The strip is 1 whole. ${k} small pieces of the same size cover the blue part. How many of these pieces cover the whole strip?`), n * k, shuffled(rnd, [[n + k, "That adds."], [n - 1 + k, `The white parts must be cut into ${k} pieces too.`], [(n - 1) * k, "That counts only the white parts."], [n * k + k, "That counts one part of the strip too many."], [n * k + n, `That cuts each part into ${k + 1} pieces.`]] as Cand[]), `The strip has ${n} parts with ${k} pieces each: ${n} ${X} ${k} = ${n * k}. So ${un(n)} ${D} ${k} = ${un(n * k)}.`, strip1(n)); };
const toA = (n: number, k: number) => line(n * k, 1, { hops: k, pts: [[k, "A"]] });
const umLine: Gen = (rnd, level) => { const [n, k] = nk(rnd, [2, 3, 4, 5, 6], [2, 5], 20); return ans(level, form(rnd, `Point A is at ${un(n)}. ${k} equal hops lead from 0 to A. How long is one hop?`, `The hops from 0 to A have the same length, and A is at ${un(n)}. What is ${un(n)} ${D} ${k}?`), U(n * k), uSlip(rnd, n, k), uHow(n, k), toA(n, k)); };
const umHow: Gen = (rnd, level) => { const [n, k] = nk(rnd, [3, 4, 5, 6, 7, 8], [4, 9]); return num(level, form(rnd, `The strip is 1 whole. The blue part is cut into equal pieces, and each piece is ${un(n * k)} of the strip. How many pieces is the blue part cut into?`, `The strip is 1 whole. Some children share the blue part equally, and each gets ${un(n * k)} of the strip. How many children are there?`), k, shuffled(rnd, [[n * k, "That is the number of pieces in the whole strip."], [n * k - n, `Divide ${n * k} by ${n}, do not subtract.`], [n, `${n} is the number of parts of the strip.`], [k + 1, `${un(n)} ${D} ${k + 1} is ${un(n * (k + 1))}.`], [k - 1, `${un(n)} ${D} ${k - 1} is ${un(n * (k - 1))}.`]] as Cand[]), `The blue part is ${un(n)}. ${n * k} ${D} ${n} = ${k}, so ${un(n)} ${D} ${k} = ${un(n * k)}.`, strip1(n)); };
const umRed: Gen = (rnd, level) => {
  const [n, k, j] = re(() => { const [n, k] = nk(rnd, [3, 4, 5, 6], [3, 6]), j = int(rnd, 2, k - 1); return [n, k, j]; }), a = who(rnd);
  return ans(level, form(rnd, `${ONE} The blue column is cut into ${k} equal parts. ${a} paints ${j} of these parts red. Which fraction of the square is red?`, `${ONE} The blue column is a garden bed with ${k} equal parts. Peas grow in ${j} of them. In which fraction of the square do peas grow?`) + SF(rnd), [j, n * k], shuffled(rnd, [[[j, k], "That is the fraction of the blue column, not of the square."], [U(n * k), `That is only one of the ${j} parts.`], [[j, n + k], "That adds the columns and the rows; multiply them."], [[k - j, n * k], "Those are the parts that stay blue."]] as RC[]), `One part is ${un(n)} ${D} ${k} = ${un(n * k)}. ${j} parts are ${j}/${n * k}${S([j, n * k]) === `${j}/${n * k}` ? "" : ` = ${S([j, n * k])}`}.`, column(n, k));
};

// ======================= 9.5.2 unit fraction ÷ whole =======================
const uwDiv: Gen = (rnd, level) => { const [n, k] = nk(rnd, DEN, [3, 12]); return ans(level, form(rnd, `Divide: ${un(n)} ${D} ${k}.`, `Find the quotient ${un(n)} ${D} ${k}.`), U(n * k), uSlip(rnd, n, k), uHow(n, k)); };
const uwMul: Gen = (rnd, level) => { const [n, k] = nk(rnd, DEN, [3, 12]); return tq(level, form(rnd, `Which multiplication has the same answer as ${un(n)} ${D} ${k}?`, `You can multiply instead of dividing. Which product is equal to ${un(n)} ${D} ${k}?`), e(un(n), X, un(k)), shuffled(rnd, [[e(un(n), X, k), `That is ${S([k, n])}. Dividing by ${k} gives less than ${un(n)}.`], [e(n, X, k), `That is ${n * k}, much more than ${un(n)}.`], [e(n, X, un(k)), `That is ${S([n, k])}: the ${un(n)} was turned around.`]] as TCand[]), `Dividing by ${k} is the same as taking ${un(k)} of the number.`); };
const uwBlank: Gen = (rnd, level) => { const [n, k] = nk(rnd, DEN, [4, 12]); return num(level, form(rnd, `${un(n)} ${D} ___ = ${un(n * k)}. Which whole number is missing?`, `Which whole number makes this true? ${un(n)} ${D} ___ = ${un(n * k)}`), k, shuffled(rnd, [[n * k, `${un(n)} ${D} ${n * k} is ${un(n * n * k)}.`], [n * k - n, `Divide ${n * k} by ${n}, do not subtract.`], [k + 1, `${un(n)} ${D} ${k + 1} is ${un(n * (k + 1))}.`], [k - 1, `${un(n)} ${D} ${k - 1} is ${un(n * (k - 1))}.`], [k - 2, `${un(n)} ${D} ${k - 2} is ${un(n * (k - 2))}.`]] as Cand[]), `${n} ${X} ${k} = ${n * k}, so ${un(n)} ${D} ${k} = ${un(n * k)}.`); };
const uwNum: Gen = (rnd, level) => { const [n, k] = nk(rnd, DEN.slice(1), [3, 12]); return ans(level, form(rnd, `___ ${D} ${k} = ${un(n * k)}. Which unit fraction is missing?`, `Which unit fraction makes this true? ___ ${D} ${k} = ${un(n * k)}`), U(n), shuffled(rnd, [[K(n), `${n} ${D} ${k} is ${S([n, k])}. The missing number is less than 1.`], [U(n * k * k), `That divides ${un(n * k)} by ${k} again.`], [U(n + 1), `${un(n + 1)} ${D} ${k} is ${un((n + 1) * k)}.`], [U(n - 1), `${S(U(n - 1))} ${D} ${k} is ${un((n - 1) * k)}.`], [U(k), `${un(k)} ${D} ${k} is ${un(k * k)}.`]] as RC[]), `${n} ${X} ${k} = ${n * k}, so ${un(n)} ${D} ${k} = ${un(n * k)}.`); };
/** 1/p ± 1/q that is a unit fraction again */
const PAIRS = DEN.flatMap((p) => DEN.flatMap((q): [number, number, boolean, number][] => ([true, false] as const).flatMap((plus): [number, number, boolean, number][] => { const [t, d] = red(plus ? add(U(p), U(q)) : sub(U(p), U(q))); return p < q && t === 1 && d <= 12 ? [[p, q, plus, d]] : []; })));
const uwTwo: Gen = (rnd, level) => {
  const [p, q, plus, d] = pick(rnd, PAIRS), k = int(rnd, 3, 9), o = plus ? "+" : "−", f = plus ? add : sub;
  return ans(level, `${form(rnd, "Do the parentheses first. Find", "Work out")} (${un(p)} ${o} ${un(q)}) ${D} ${k}.`, U(d * k), shuffled(rnd, [[U(d), `That is only the number in the parentheses. Divide it by ${k}.`], [[k, d], `That multiplies by ${k}.`], [f(U(p), U(q * k)), `Only ${un(q)} was divided by ${k}.`], [[Math.abs(plus ? p + q : q - p), p * q], "That does not divide at the end."], [U(d + k), `That adds ${d} and ${k}; multiply them.`]] as RC[]), `${un(p)} ${o} ${un(q)} = ${un(d)}, and ${un(d)} ${D} ${k} = ${un(d * k)}.`);
};
const uwLeast: Gen = (rnd, level) => {
  const l = re(() => { const l = Array.from({ length: 4 }, () => nk(rnd, DEN, [2, 12], 90)).sort((a, b) => a[0] * a[1] - b[0] * b[1]); return new Set(l.map(([a, b]) => a * b)).size === 4 && l[0][0] > Math.min(...l.map((x) => x[0])) ? l : undefined; }), low = rnd() < 0.5, [A, ...rest] = low ? [...l].reverse() : l, t = ([a, b]: [number, number]) => e(un(a), D, b);
  return tq(level, `Which of these quotients is the ${low ? "least" : "greatest"}?`, t(A), rest.map((x): TCand => [t(x), `${t(x)} is ${un(x[0] * x[1])}.`]), `${t(A)} = ${un(A[0] * A[1])}. The ${low ? "greatest denominator gives the least" : "least denominator gives the greatest"} unit fraction.`);
};

// ======================= 9.6.1 both: area models =======================
const BLUE = "The blue part is divided into its small parts.";
/** the mistakes when the two divisions are mixed up */
const mixE = (rnd: Rnd, w: number, n: number): TCand[] => shuffled(rnd, [[e(un(n), D, w), `That divides ${un(n)} into ${w} parts, but there are ${w} wholes.`], [e(w, D, n), `That divides ${w} by ${n}, but one part is ${un(n)}.`], [e(w, X, un(n)), `That is ${S([w, n])}, less than ${w} wholes.`], [e(n, D, w), `There are ${w} wholes, not ${n}.`]] as TCand[]);
const amWhich: Gen = (rnd, level) => {
  if (rnd() < 0.5) { const [w, c, r, n] = wcr(rnd, 2, 4); return tq(level, `${BIG} ${BLUE} Which expression gives the number of small parts?`, e(w, D, un(n)), mixE(rnd, w, n), `The blue part is ${w} wholes, and each small part is ${un(n)}.`, squares(w, c, r)); }
  const [n, k] = nk(rnd, [3, 4, 5, 6], [2, 6]); return tq(level, `${ONE} ${BLUE} Which expression gives the size of one small part?`, e(un(n), D, k), uExpr(rnd, n, k), `The blue part is ${un(n)} of the square, and it is divided into ${k} equal parts.`, column(n, k));
};
const both = (level: Level, q: string, w: number, n: number, isW: boolean, why: string, extra: Partial<Question> = {}) => vq(level, q, isW ? String(w * n) : un(w * n), [[isW ? un(w * n) : String(w * n), isW ? `That is ${un(n)} ${D} ${w}: many parts fit into ${w} wholes.` : `That is ${w} ${D} ${un(n)}: a part of ${un(n)} is less than 1.`], [S([w, n]), `That is ${isW ? `${w} times ${un(n)}` : `${un(n)} times ${w}`}, a multiplication.`], [S([n, w]), `That is ${n} ${D} ${w}.`], [isW ? String(w + n) : un(w + n), `That adds ${w} and ${n}.`]] as TCand[], why, extra);
const amVal: Gen = (rnd, level) => {
  if (rnd() < 0.5) { const [w, c, r, n] = wcr(rnd, 2, 4); return both(level, `${BIG} Use the model. What is ${w} ${D} ${un(n)}?`, w, n, true, wHow(w, n), squares(w, c, r)); }
  const [n, k] = nk(rnd, [3, 4, 5, 6], [2, 6]); return both(level, `${ONE} The blue column is one part of it. Use the model. What is ${un(n)} ${D} ${k}?`, k, n, false, uHow(n, k), column(n, k));
};
const amSide: Gen = (rnd, level) => {
  const s = who(rnd);
  if (rnd() < 0.5) { const [w, n] = wn(rnd, [3, 15], [3, 4, 5, 6, 7, 8]); return both(level, form(rnd, `A rectangle has an area of ${w} square units. One side is ${un(n)} unit long. How many units long is the other side?`, `${s} draws a rectangle that is ${un(n)} unit tall. Its area is ${w} square units. How many units wide is it?`), w, n, true, `Divide the area by the side. ${wHow(w, n)}`); }
  const [n, k] = nk(rnd, DEN, [3, 9]); return both(level, form(rnd, `A rectangle has an area of ${un(n)} square unit. One side is ${k} units long. How many units long is the other side?`, `${s} draws a rectangle that is ${k} units wide. Its area is ${un(n)} square unit. How many units tall is it?`), k, n, false, `Divide the area by the side. ${uHow(n, k)}`);
};
const amBlank: Gen = (rnd, level) => { const [n, k] = nk(rnd, [3, 4, 5, 6, 7, 8], [2, 5]); return ans(level, `${ONE} The model shows the blue part divided into its small parts. Which unit fraction is missing? ___ ${D} ${k} = ${un(n * k)}`, U(n), shuffled(rnd, [[U(k), `The blue part has ${k} small parts, but it is one of ${n} columns.`], [U(n * k), "That is one small part, not the whole blue part."], [U(n + 1), `The square has ${n} columns, not ${n + 1}.`], [[n - 1, n], "That is the white part."]] as RC[]), `The blue part is one of ${n} columns: ${un(n)} ${D} ${k} = ${un(n * k)}.`, column(n, k)); };
const amThen: Gen = (rnd, level) => {
  const [n, k, w] = re(() => { const [n, k] = nk(rnd, [3, 4, 5, 6], [2, 5]), w = int(rnd, 3, 9); return w !== n && w !== k ? [n, k, w] : undefined; }), N = n * k;
  return num(level, form(rnd, `${ONE} One small part is ${un(n)} ${D} ${k}. How many small parts of this size are in ${w} wholes?`, `${ONE} First find the size of one small part, ${un(n)} ${D} ${k}. Then divide ${w} by it. What do you get?`), w * N, shuffled(rnd, [[N, "That is only one whole."], [w * k, `That counts only the blue parts of ${w} squares.`], [w * n, `That counts the columns of ${w} squares, not the small parts.`], [w * N + N, "That is one whole too many."], [w * N + k, "That is one column too many."]] as Cand[]), `${un(n)} ${D} ${k} = ${un(N)}, and ${w} ${D} ${un(N)} = ${w} ${X} ${N} = ${w * N}.`, column(n, k));
};
const amShare: Gen = (rnd, level) => {
  const [w, c, r, n, m] = re((): [number, number, number, number, number] | undefined => { const [w, c, r, n] = wcr(rnd, 2, 4), m = int(rnd, 2, 9); return (w * n) % m === 0 && m !== w && m !== n && (w * n) / m > 3 ? [w, c, r, n, m] : undefined; }), A = (w * n) / m;
  return num(level, form(rnd, `${BIG} All the small parts are shared equally by ${m} children. How many small parts does each child get?`, `Each big square is 1 whole pan of cornbread, cut into small parts. ${m} tables share all the parts equally. How many parts does each table get?`), A, shuffled(rnd, [[w * n, "That is the number of all the parts."], [n, "That is the number of parts in one whole."], [w * n - m, `Divide by ${m}, do not subtract.`], [A + 1, `${m} ${X} ${A + 1} is ${m * (A + 1)}, too many.`], [A - 1, `${m} ${X} ${A - 1} is ${m * (A - 1)}, too few.`]] as Cand[]), `${w} ${D} ${un(n)} = ${w * n} parts, and ${w * n} ${D} ${m} = ${A}.`, squares(w, c, r));
};

// ======================= 9.6.2 both: number lines =======================
const nbWhich: Gen = (rnd, level) => {
  if (rnd() < 0.5) { const [w, n] = wn(rnd, [2, 5], [2, 3, 4, 5, 6], 18); return tq(level, `Each hop from 0 to ${w} is ${un(n)} long. Which expression gives the number of hops?`, e(w, D, un(n)), mixE(rnd, w, n), `You ask how many times ${un(n)} fits into ${w}.`, hops(w, n)); }
  const [n, k] = nk(rnd, [2, 3, 4, 5, 6], [2, 5], 20); return tq(level, `Point A is at ${un(n)}. Which expression gives the length of one of the ${k} equal hops?`, e(un(n), D, k), uExpr(rnd, n, k), `The way to A is ${un(n)}, and it is divided into ${k} equal hops.`, toA(n, k));
};
const nbVal: Gen = (rnd, level) => {
  if (rnd() < 0.5) { const [w, n] = wn(rnd, [2, 6], [2, 3, 4, 5, 6], 20); return both(level, `Point A is at ${w}. Each hop is ${un(n)} long, and one hop is drawn. What is ${w} ${D} ${un(n)}?`, w, n, true, wHow(w, n), line(n, w, { hops: 1, pts: [[w * n, "A"]] })); }
  const [n, k] = nk(rnd, [2, 3, 4, 5, 6], [2, 5], 20); return both(level, `Point A is at ${un(n)}. The way to A is divided into ${k} equal hops. What is ${un(n)} ${D} ${k}?`, k, n, false, uHow(n, k), toA(n, k));
};
const nbEnd: Gen = (rnd, level) => {
  const [n, k, j] = re(() => { const [n, k] = nk(rnd, [2, 3, 4, 5, 6], [3, 6], 20), j = int(rnd, 2, 2 * k); return j % k && j < n * k ? [n, k, j] : undefined; });
  return ans(level, `Point A is at ${un(n)}, and ${k} equal hops lead to it from 0. Where do ${j} hops of this length end?` + SF(rnd), [j, n * k], shuffled(rnd, [[[j, n], `Each hop is ${un(n * k)} long, not ${un(n)}.`], [U(n * k), "That is where the first hop ends."], [[j, k], `That is as if point A were at 1.`], [[j + 1, n * k], "That is one hop too many."], [[j - 1, n * k], "That is one hop too few."]] as RC[]), `One hop is ${un(n)} ${D} ${k} = ${un(n * k)}. ${j} hops end at ${j}/${n * k}${S([j, n * k]) === `${j}/${n * k}` ? "" : ` = ${S([j, n * k])}`}.`, toA(n, k));
};
const nbDist: Gen = (rnd, level) => {
  const [a, b, w, n] = re(() => { const w = int(rnd, 4, 7), n = pick(rnd, [2, 3, 4, 5]), a = int(rnd, 1, w - 2), b = int(rnd, a + 2, w); return w * n <= 21 && b - a !== n ? [a, b, w, n] : undefined; }), d = b - a;
  return num(level, form(rnd, `How many hops of ${un(n)} lead from point A to point B?`, `A bug crawls from A to B. Each step is ${un(n)}. How many steps does it take?`), d * n, shuffled(rnd, [[b * n, "That starts at 0, not at A."], [a * n, "That goes from 0 to A."], [d, "That is the number of wholes from A to B."], [d * n + 1, "That counts the marks, not the spaces between them."], [d * n - 1, "That is one hop too few."]] as Cand[]), `From A to B it is ${b} − ${a} = ${d}. ${wHow(d, n)}`, line(n, w, { pts: [[a * n, "A"], [b * n, "B"]] }));
};
const nbFar: Gen = (rnd, level) => {
  const [n, k, w] = re(() => { const [n, k] = nk(rnd, [2, 3, 4, 5, 6], [2, 5], 20), w = int(rnd, 2, 9); return w !== n && w !== k ? [n, k, w] : undefined; }), N = n * k;
  return num(level, form(rnd, `Point A is at ${un(n)}, and ${k} equal hops lead to it from 0. How many hops of this length lead from 0 to ${w}?`, `${k} equal hops lead from 0 to A, and A is at ${un(n)}. The line goes on to ${w}. How many of these hops lead from 0 to ${w}?`), w * N, shuffled(rnd, [[N, "That leads only to 1."], [w * k, `That is as if A were at 1.`], [w * n, `That counts hops of ${un(n)}.`], [w * N + N, "That goes one whole too far."], [w * N - k, `That stops before ${w}.`]] as Cand[]), `One hop is ${un(n)} ${D} ${k} = ${un(N)}, and ${w} ${D} ${un(N)} = ${w} ${X} ${N} = ${w * N}.`, toA(n, k));
};
const nbPoint: Gen = (rnd, level) => { const [n, k] = nk(rnd, [3, 4, 5, 6, 7, 8, 9], [3, 9]); return ans(level, form(rnd, `On a number line, ${k} equal hops lead from 0 to point A. Each hop is ${un(n * k)} long. Which unit fraction is at A?`, `The way from 0 to point A is divided by ${k}, and each part is ${un(n * k)}. Which unit fraction is at A?`), U(n), shuffled(rnd, [[U(n * k * k), `That divides ${un(n * k)} by ${k} again.`], [U(k), `${k} is the number of hops, not of parts in 1.`], [U(n + 1), `${un(n + 1)} ${D} ${k} is ${un((n + 1) * k)}.`], [U(n - 1), `${un(n - 1)} ${D} ${k} is ${un((n - 1) * k)}.`]] as RC[]), `${k} hops of ${un(n * k)} are ${k}/${n * k} = ${un(n)}. Check: ${un(n)} ${D} ${k} = ${un(n * k)}.`); };

// ======================= 9.6.3 both kinds =======================
const boVal: Gen = (rnd, level) => { const isW = rnd() < 0.5, [n, w] = nk(rnd, DEN, [3, 20]); return both(level, form(rnd, `Look at the order of the numbers. What is ${isW ? e(w, D, un(n)) : e(un(n), D, w)}?`, `Will the answer be greater than 1 or less than 1? Find ${isW ? e(w, D, un(n)) : e(un(n), D, w)}.`), w, n, isW, isW ? wHow(w, n) : uHow(n, w)); };
const boPick: Gen = (rnd, level) => {
  const isW = rnd() < 0.5, [n, w] = nk(rnd, DEN, [3, 12]), a = e(w, D, un(n)), b = e(un(n), D, w);
  return tq(level, form(rnd, `Which division has the quotient ${isW ? w * n : un(w * n)}?`, `The quotient is ${isW ? w * n : un(w * n)}. Which division is it?`), isW ? a : b, shuffled(rnd, [[isW ? b : a, `That is ${isW ? un(w * n) : w * n}: the two numbers are in the other order.`], [e(w, D, n), `That is ${S([w, n])}.`], [e(n, D, w), `That is ${S([n, w])}.`]] as TCand[]), isW ? wHow(w, n) : uHow(n, w));
};
const boBlank: Gen = (rnd, level) => { const g = pick(rnd, [wuDen, uwBlank, uwNum, boWhole]); return g(rnd, level); };
const boWhole: Gen = (rnd, level) => { const [w, n] = wn(rnd, [13, 40], [4, 5, 6, 7, 8, 9], 999); return num(level, form(rnd, `___ ${D} ${un(n)} = ${w * n}. Which whole number is missing?`, `Which whole number makes this true? ___ ${D} ${un(n)} = ${w * n}`), w, shuffled(rnd, [[w * n * n, `That multiplies by ${n}; divide ${w * n} by ${n}.`], [w * n - n, `Divide ${w * n} by ${n}, do not subtract.`], [w + 1, `${w + 1} ${D} ${un(n)} is ${(w + 1) * n}.`], [w - 1, `${w - 1} ${D} ${un(n)} is ${(w - 1) * n}.`]] as Cand[]), `${w * n} ${D} ${n} = ${w}. Check: ${w} ${D} ${un(n)} = ${w * n}.`); };
const boTrue: Gen = (rnd, level) => {
  const isW = rnd() < 0.5, [n, w] = nk(rnd, DEN, [3, 12]), N = w * n, a = e(w, D, un(n)), b = e(un(n), D, w), good = isW ? `${a} = ${N}` : `${b} = ${un(N)}`;
  return tq(level, form(rnd, "Which division sentence is true?", "Three of these sentences are wrong. Which one is true?"), good, shuffled(rnd, [[`${a} = ${un(N)}`, `${a} is ${N}: many small parts fit into ${w}.`], [`${b} = ${N}`, `${b} is ${un(N)}: a part of ${un(n)} is less than 1.`], [isW ? `${b} = ${S([w, n])}` : `${a} = ${S([w, n])}`, `${S([w, n])} is ${un(n)} times ${w}, a multiplication.`]] as TCand[]), isW ? wHow(w, n) : uHow(n, w));
};
const boTwo: Gen = (rnd, level) => {
  const [a, n, m, k, A] = re((): [number, number, number, number, R] | undefined => { const [a, n] = wn(rnd, [2, 9], [2, 3, 4, 5, 6]), [m, k] = nk(rnd, [2, 3, 4, 5, 6, 8], [2, 6]), A: R = [a * n, m * k]; return n !== m && a !== k && small(24)(A) ? [a, n, m, k, A] : undefined; });
  return ans(level, `${form(rnd, "Do the parentheses first. Find", "Work out")} (${a} ${D} ${un(n)}) ${X} (${un(m)} ${D} ${k}).` + SF(rnd), A, shuffled(rnd, [[[a, n * m * k], `${a} ${D} ${un(n)} is ${a * n}, not ${S([a, n])}.`], [[a * n * k, m], `${un(m)} ${D} ${k} is ${un(m * k)}, not ${S([k, m])}.`], [[a * n, m + k], `${un(m)} ${D} ${k} is ${un(m * k)}, not ${un(m + k)}.`], [[a + n, m * k], `${a} ${D} ${un(n)} is ${a * n}, not ${a + n}.`]] as RC[]), `${a} ${D} ${un(n)} = ${a * n} and ${un(m)} ${D} ${k} = ${un(m * k)}. ${a * n} ${X} ${un(m * k)} = ${S(A)}.`);
};
const boScale: Gen = (rnd, level) => {
  const [x, n, m] = re(() => { const x = int(rnd, 6, 25), n = int(rnd, 2, 9), m = int(rnd, 2, 12); return n !== m && x !== n && x !== m ? [x, n, m] : undefined; });
  return num(level, form(rnd, `A number divided by ${un(n)} is ${x * n}. What is the same number divided by ${un(m)}?`, `You divide a number by ${un(n)} and get ${x * n}. What do you get when you divide the same number by ${un(m)}?`), x * m, shuffled(rnd, [[x, `That is the number itself. Now divide it by ${un(m)}.`], [x * n * m, `That divides ${x * n} by ${un(m)}. Find the number first.`], [Math.abs(x * n + m - n), `Adding or subtracting ${Math.abs(m - n)} is not enough: every whole changes.`], [x * m + m, "That is one whole too many."], [x * m - m, "That is one whole too few."]] as Cand[]), `The number is ${x * n} ${D} ${n} = ${x}, and ${x} ${D} ${un(m)} = ${x * m}.`);
};

// ======================= 9.7.1 stories: unit fractions and whole numbers (Metric and US) =======================
const wsNums = (rnd: Rnd): [number, number] => wn(rnd, US ? [4, 14] : [3, 12], US ? [2, 3, 4, 6, 8] : [2, 3, 4, 5, 10]);
const usNums = (rnd: Rnd): [number, number] => nk(rnd, US ? [2, 3, 4, 6, 8] : [2, 3, 4, 5, 10], US ? [3, 8] : [2, 9]);
const wpFit: Gen = (rnd, level) => {
  const [w, n] = wsNums(rnd);
  return num(level, form(rnd, `A pot holds ${w} ${li()}s of soup. One bowl takes ${un(n)} ${li()}. How many bowls can be filled?`, `A turtle walks ${un(n)} ${km()} each hour. How many hours does it need for ${w} ${km()}s?`, `A wire of ${w} ${mt()}s is cut into pieces of ${un(n)} ${mt()}. How many pieces are there?`), w * n, wSlip(rnd, w, n), wHow(w, n));
};
const wpPart: Gen = (rnd, level) => {
  const [n, k] = usNums(rnd);
  return ans(level, form(rnd, `${k} children share ${un(n)} ${kg()} of nuts equally. What fraction of a ${kg()} does each child get?`, `A bottle with ${un(n)} ${li()} of juice fills ${k} small glasses equally. What fraction of a ${li()} is in each glass?`, `A string is ${un(n)} ${mt()} long. It is cut into ${k} equal pieces. What fraction of a ${mt()} is each piece?`), U(n * k), uSlip(rnd, n, k), uHow(n, k));
};
const wpWhich: Gen = (rnd, level) => {
  if (rnd() < 0.5) { const [w, n] = wsNums(rnd); return tq(level, form(rnd, `${w} ${kg()}s of tea are put into boxes of ${un(n)} ${kg()} each. Which expression gives the number of boxes?`, `A boat has ${w} ${km()}s to go and moves ${un(n)} ${km()} each minute. Which expression gives the number of minutes?`), e(w, D, un(n)), mixE(rnd, w, n), `You ask how many times ${un(n)} fits into ${w}.`); }
  const [n, k] = usNums(rnd); return tq(level, form(rnd, `${un(n)} ${kg()} of seeds is divided equally into ${k} bags. Which expression gives the weight of one bag?`, `${k} runners share a race of ${un(n)} ${km()} equally. Which expression gives the distance for one runner?`), e(un(n), D, k), uExpr(rnd, n, k), `${un(n)} is what is shared, and there are ${k} equal parts.`);
};
const wpHow: Gen = (rnd, level) => {
  const [n, k] = re(() => { const x = usNums(rnd); return x[1] > 3 ? x : undefined; }), N = n * k;
  return num(level, form(rnd, `${un(n)} ${li()} of paint is poured equally into small jars. Each jar gets ${un(N)} ${li()}. How many jars are there?`, `Some friends share ${un(n)} ${kg()} of cheese equally. Each one gets ${un(N)} ${kg()}. How many friends are there?`), k, shuffled(rnd, [[N, `That is how many parts of ${un(N)} are in a whole, not in ${un(n)}.`], [N - n, `Divide ${N} by ${n}, do not subtract.`], [n, `${n} is the denominator of what is shared.`], [k + 1, `${un(n)} ${D} ${k + 1} is ${un(n * (k + 1))}.`], [k - 1, `${S(U(n))} ${D} ${k - 1} is ${un(n * (k - 1))}.`]] as Cand[]), `${N} ${D} ${n} = ${k}, so ${un(n)} ${D} ${k} = ${un(N)}.`);
};
const wpMoney: Gen = (rnd, level) => {
  const [w, n, p] = re(() => { const [w, n] = wsNums(rnd), p = int(rnd, 2, 6); return p !== w && p !== n ? [w, n, p] : undefined; });
  return num(level, form(rnd, `A shop puts ${w} ${kg()}s of spice into bags of ${un(n)} ${kg()}. It sells each bag for $${p}. How many dollars does the shop get for all the bags?`, `A stand has ${w} ${li()}s of lemonade. One glass is ${un(n)} ${li()} and costs $${p}. How many dollars does the stand get if it sells all of it?`), w * n * p, shuffled(rnd, [[w * n, `That is the number of parts. Each one costs $${p}.`], [w * p, `That is as if one whole cost $${p}.`], [w * n + p, `Multiply by ${p}, do not add.`], [(w * n + n) * p, "That counts one whole too many."], [(w * n + 1) * p, "That is the price of one part too many."]] as Cand[]), `${w} ${D} ${un(n)} = ${w * n}, and ${w * n} ${X} ${p} = ${w * n * p}.`);
};
const wpBeds: Gen = (rnd, level) => {
  const [n, k, j] = re(() => { const [n, k] = usNums(rnd), j = int(rnd, 2, k - 1); return k > 2 && gcd(j, n * k) > 1 ? [n, k, j] : undefined; }), nm = who(rnd);
  return ans(level, form(rnd, `${nm} divides ${un(n)} ${kg()} of clay into ${k} equal balls and uses ${j} of them. How many ${kg()}s of clay does ${nm} use?`, `A bottle has ${un(n)} ${li()} of syrup, enough for ${k} equal desserts. ${nm} makes ${j} of them. How many ${li()}s of syrup does ${nm} use?`) + SF(rnd), [j, n * k], shuffled(rnd, [[U(n * k), `That is only one of the ${j} parts.`], [[j, k], `That is ${j} of ${k} parts of a whole one, but there is only ${un(n)}.`], [[k - j, n * k], "That is what is left, not what is used."], [[j, n + k], `The denominators are multiplied: ${n} ${X} ${k}.`], [[j, n], `Each part is ${un(n * k)}, not ${un(n)}.`]] as RC[]), `One part is ${un(n)} ${D} ${k} = ${un(n * k)}. ${j} parts are ${j}/${n * k} = ${S([j, n * k])}.`);
};

// ======================= 9.8.1 all four operations: stories (Metric and US) =======================
const AD = () => (US ? [2, 3, 4, 6, 8] : [2, 4, 5, 10]);
const alSum: Gen = (rnd, level) => {
  const plus = rnd() < 0.5, [x, y, A] = re((): [R, R, R] | undefined => { const x = M(rnd, plus ? 1 : 4, plus ? 6 : 9, AD()), y = M(rnd, 1, 4, AD()), A = plus ? add(x, y) : sub(x, y); return x[1] !== y[1] && v(A) > 0.5 && small(24)(A) ? [x, y, A] : undefined; }), nm = who(rnd), [a, p, b, q] = [Math.floor(v(x)), x[0] % x[1], Math.floor(v(y)), y[0] % y[1]];
  const s = plus ? form(rnd, `${nm} walks ${S(x)} ${km()}s in the morning and ${S(y)} ${km()}s in the evening. How many ${km()}s does ${nm} walk in all?`, `A box weighs ${S(x)} ${kg()}s, and a crate weighs ${S(y)} ${kg()}s. How many ${kg()}s do they weigh together?`) : form(rnd, `A bucket holds ${S(x)} ${li()}s of water. ${nm} pours out ${S(y)} ${li()}s. How many ${li()}s are left?`, `A plank is ${S(x)} ${mt()}s long. ${nm} saws off ${S(y)} ${mt()}s. How many ${mt()}s are left?`);
  return ans(level, s + SF(rnd), A, shuffled(rnd, [[plus ? sub(x, y) : add(x, y), plus ? "That subtracts; the two amounts go together." : "That adds, but something is taken away."], [plus ? add(K(a + b), [p + q, x[1] + y[1]]) : add(K(a - b), [Math.abs(p - q), Math.max(1, Math.abs(x[1] - y[1]))]), "Numerators and denominators are not added or subtracted one by one."], [plus ? add(A, K(1)) : add(A, K(1)), "That is one whole too much."], [sub(A, K(1)), "That is one whole too little."]] as RC[]), `${S(x)} ${plus ? "+" : "−"} ${S(y)} = ${S(A)}.`);
};
const alPart: Gen = (rnd, level) => {
  const [f, x, A] = re((): [R, R, R] | undefined => { const f = F(rnd, [3, 4, 5, 6, 8], 2), x = M(rnd, 2, 7, AD()), A = mul(f, x); return small(24)(A) ? [f, x, A] : undefined; }), nm = who(rnd);
  return ans(level, form(rnd, `A bike path is ${S(x)} ${km()}s long. ${nm} has already done ${S(f)} of it. How many ${km()}s has ${nm} done?`, `A bag holds ${S(x)} ${kg()}s of flour. A baker uses ${S(f)} of it. How many ${kg()}s does the baker use?`) + SF(rnd), A, shuffled(rnd, [[sub(x, A), "That is the part that is left."], [mul(f, K(Math.floor(v(x)))), "That leaves out the fraction of the mixed number."], [sub(x, f), `That takes ${S(f)} away; ${S(f)} of it is a multiplication.`], [mul(x, [1, f[1]]), `That is only ${un(f[1])} of it.`]] as RC[]), `${S(f)} ${X} ${S(x)} = ${S(f)} ${X} ${red(x)[0]}/${red(x)[1]} = ${S(A)}.`);
};
const alWhich: Gen = (rnd, level) => {
  const [w, n] = wn(rnd, [3, 12], [2, 3, 4, 5, 6, 8]), nm = who(rnd), f = un(n), k = pick(rnd, ["+", "−", X, D]);
  const s: Record<string, string> = {
    "+": form(rnd, `${nm} runs ${w} ${km()}s and then ${f} ${km()} more. Which expression gives the whole distance?`, `A bag with ${w} ${kg()}s of rice gets another ${f} ${kg()}. Which expression gives the weight now?`),
    "−": form(rnd, `A rope is ${w} ${mt()}s long. ${nm} cuts off one piece of ${f} ${mt()}. Which expression gives the length that is left?`, `A jug has ${w} ${li()}s of tea. ${nm} drinks ${f} ${li()}. Which expression gives what is left?`),
    [X]: form(rnd, `A field trail is ${w} ${km()}s long, and ${f} of it is in the woods. Which expression gives the length in the woods?`, `${nm} makes ${w} cakes with ${f} ${kg()} of butter each. Which expression gives all the butter?`),
    [D]: form(rnd, `A rope of ${w} ${mt()}s is cut into pieces of ${f} ${mt()}. Which expression gives the number of pieces?`, `A jug has ${w} ${li()}s of tea. One glass is ${f} ${li()}. Which expression gives the number of glasses?`),
  };
  const say: Record<string, string> = { "+": "The two amounts go together: add.", "−": "One amount is taken away: subtract.", [X]: "It is a part of an amount, or equal groups: multiply.", [D]: `It asks how many parts of ${f} fit: divide.` }, no: Record<string, string> = { "+": "Adding puts two amounts together.", "−": "Subtracting takes one amount away.", [X]: "Multiplying takes a part of an amount or equal groups.", [D]: "Dividing asks how many parts fit." };
  return tq(level, s[k], e(w, k, f), shuffled(rnd, ["+", "−", X, D].filter((o) => o !== k)).map((o): TCand => [e(w, o, f), `${no[o]} That is not this story.`]), say[k]);
};
const alLeft: Gen = (rnd, level) => {
  const [T, x, y, A] = re((): [number, R, R, R] | undefined => { const T = int(rnd, 8, 20), x = M(rnd, 1, 5, AD()), y = M(rnd, 1, 5, AD()), A = sub(K(T), add(x, y)); return x[1] !== y[1] && v(A) > 1 && small(24)(A) ? [T, x, y, A] : undefined; }), [a] = two(rnd);
  return ans(level, form(rnd, `A roll has ${T} ${mt()}s of tape. ${a} uses ${S(x)} ${mt()}s for one box and ${S(y)} ${mt()}s for another. How many ${mt()}s are left?`, `A truck brings ${T} ${kg()}s of sand. ${a} uses ${S(x)} ${kg()}s on Monday and ${S(y)} ${kg()}s on Tuesday. How many ${kg()}s are left?`) + SF(rnd), A, shuffled(rnd, [[add(x, y), "That is what was used, not what is left."], [sub(K(T), x), `The ${S(y)} was not taken away.`], [sub(K(T), y), `The ${S(x)} was not taken away.`], [add(A, K(1)), "That is one whole too much: rename a whole to subtract."]] as RC[]), `${S(x)} + ${S(y)} = ${S(add(x, y))}, and ${T} − ${S(add(x, y))} = ${S(A)}.`);
};
const alBags: Gen = (rnd, level) => {
  const [x, y, n] = re((): [R, R, number] | undefined => { const d = pick(rnd, [3, 4, 5, 6, 8]), p = top(rnd, d), x: R = [int(rnd, 1, 6) * d + p, d], y: R = [int(rnd, 1, 5) * d + d - p, d], n = pick(rnd, US ? [2, 3, 4, 6, 8] : [2, 3, 4, 5]); return v(x) + v(y) !== n ? [x, y, n] : undefined; }), w = Math.round(v(x) + v(y)), [a, b] = two(rnd), lo = Math.floor(v(x)) + Math.floor(v(y));
  return num(level, form(rnd, `${a} picks ${S(x)} ${kg()}s of berries, and ${b} picks ${S(y)} ${kg()}s. They put all of them into boxes of ${un(n)} ${kg()}. How many boxes do they fill?`, `${a} brings ${S(x)} ${li()}s of juice, and ${b} brings ${S(y)} ${li()}s. They pour all of it into cups of ${un(n)} ${li()}. How many cups do they fill?`), w * n, shuffled(rnd, [[lo * n, `The two fractions together make 1 more whole.`], [w, `That is only the sum. Now divide it by ${un(n)}.`], [w + n, `That adds ${n}; each whole has ${n} parts.`], [w * n + n, "That counts one whole too many."], [w * n + 1, "That is one part too many."]] as Cand[]), `${S(x)} + ${S(y)} = ${w}, and ${w} ${D} ${un(n)} = ${w} ${X} ${n} = ${w * n}.`);
};
const alLoaf: Gen = (rnd, level) => {
  const [w, n, f, A] = re((): [number, number, R, R] | undefined => { const [w, n] = wn(rnd, [2, 7], US ? [2, 3, 4] : [2, 4, 5]), f = F(rnd, US ? [3, 4, 8] : [5, 8, 10]), A = mul(K(w * n), f); return f[1] !== n && small(12)(A) ? [w, n, f, A] : undefined; }), nm = who(rnd);
  return ans(level, form(rnd, `One loaf of bread takes ${un(n)} ${kg()} of flour and ${S(f)} ${li()} of milk. ${nm} uses ${w} ${kg()}s of flour. How many ${li()}s of milk are needed?`, `${nm} has ${w} ${kg()}s of beans. Each pot of chili takes ${un(n)} ${kg()} of beans and ${S(f)} ${li()} of broth. How many ${li()}s of broth are needed to use all the beans?`) + SF(rnd), A, shuffled(rnd, [[mul(K(w), f), `That is for ${w} of them, but ${w} ${kg()}s are enough for ${w * n}.`], [mul([w, n], f), `${w} must be divided by ${un(n)}, not multiplied.`], [K(w * n), "That is how many can be made."], [mul(K(w * n + 1), f), "That is one too many."], [mul(K(w * n - 1), f), "That is one too few."]] as RC[]), `${w} ${D} ${un(n)} = ${w * n}, and ${w * n} ${X} ${S(f)} = ${S(A)}.`);
};

const T9 = {
  fd: Q6(fdShare, fdExpr, fdUnit, fdBack, fdTwo, fdDrop),
  rd: Q6(rdFrac, rdDiv, rdBlank, rdMixed, rdBack, rdBetween), md: Q6(mdShare, mdUnit, mdBetween, mdBack, mdBoxes, mdLeft),
  wm: Q6(wmLine, wmEq, wmOne, wmMul, wmMore, wmSize), wa: Q6(waRead, waPart, waEq, waOne, waTwo, waBack),
  wu: Q6(wuDiv, wuMul, wuDen, wuMost, wuTwo, wuSame),
  um: Q6(umCol, umEq, umStrip, umLine, umHow, umRed), uw: Q6(uwDiv, uwMul, uwBlank, uwNum, uwTwo, uwLeast),
  am: Q6(amWhich, amVal, amSide, amBlank, amThen, amShare), nb: Q6(nbWhich, nbVal, nbEnd, nbDist, nbFar, nbPoint), bo: Q6(boVal, boPick, boBlank, boTrue, boTwo, boScale),
  wp: Q6(wpFit, wpPart, wpWhich, wpHow, wpMoney, wpBeds), al: Q6(alSum, alPart, alWhich, alLeft, alBags, alLoaf),
};
const IM: Record<keyof typeof T9, IntroPart[]> = {
  fd: I("Sharing gives a fraction", "When 5 pies are shared equally by 11 people, cut each pie into 11 equal parts. Every person gets one part of each pie: 5 parts of 1/11, so 5/11 of a pie. That means 5 divided by 11 is 5/11. What is shared is the numerator, and the number of equal shares is the denominator. If a share is written in simplest form, find an equal fraction with the number of things as its numerator. To compare two groups, find the share in each group first, then subtract.", "10 pies for 22 people: 10/22, or 5/11 of a pie each."),
  rd: I("A fraction is a division", "The line in a fraction means divided by. So 6/13 is 6 divided by 13, and 13 divided by 6 is another number. If the first number is greater than the second, the quotient is greater than 1. 60 divided by 13: 13 goes in 4 times, and 8 are left. The 8 are divided by 13 too, so the quotient is 4 8/13. To go back, multiply the whole number by the denominator and add the numerator: 4 times 13 and 8 make 60. If a number is missing, look for equal fractions.", "37 divided by 11 is 37/11, or 3 4/11."),
  md: I("Share the remainder too", "In many stories the remainder can be divided as well. 28 pies for 13 families: each family gets 2 pies, and 2 pies are left. These 2 pies are cut and shared, 2/13 of a pie for each family. So each gets 2 2/13 pies. The quotient is between 2 and 3. Check it: 13 times 2 2/13 is 28. Read the story to the end. Sometimes you must first multiply to find how much there is in all, or subtract what is used before the sharing begins.", "50 divided by 11 is 50/11, or 4 6/11."),
  wm: I("How many parts fit?", "A whole number divided by a unit fraction asks how many of these parts fit in it. Think of a number line with hops of 1/11. From 0 to 1 there are 11 hops. From 0 to 3 there are 3 times 11 hops, so 33. That means 3 divided by 1/11 is 33. The answer is greater than 3, because the parts are smaller than 1. Strips work the same way: count the parts in one strip, then multiply by the number of strips. If you know all the hops, divide them by the wholes to find the hops in 1.", "2 divided by 1/13 is 26 hops."),
  wa: I("Count the parts in squares", "Draw every whole as a square and cut it into equal columns and rows. With 7 columns and 3 rows a square has 21 small parts, and each part is 1/21. Two such squares have 42 parts, so 2 divided by 1/21 is 42. A column is 1/7 of the square: it is greater, so fewer columns fit. Smaller parts give a greater quotient. If you know all the parts, divide by the parts in one square to find how many squares there are.", "4 squares with 21 parts each have 84 parts."),
  wu: I("Multiply by the denominator", "One whole has 11 parts of 1/11. So 50 wholes have 50 times 11 parts, and 50 divided by 1/11 is 550. To divide a whole number by a unit fraction, multiply it by the denominator. The quotient is greater than the number you started with. If the fraction is missing, ask: how many parts are in each whole? If two divisions come in one expression, divide first and then add or subtract. Two divisions can have the same quotient: 26 divided by 1/11 and 22 divided by 1/13.", "60 divided by 1/13 is 60 times 13, so 780."),
  um: I("Cut a part into parts", "Cut a square into 11 columns; one column is 1/11. Now cut this column into 3 equal parts. How great is one of them? Cut all the other columns in the same way: the square has 11 times 3 parts, so 33. One part is 1/33 of the square, and 1/11 divided by 3 is 1/33. The answer is less than 1/11, because it is a part of a part. If you take 2 of these parts, you have 2/33. On a number line, divide the way from 0 to 1/11 into 3 equal hops.", "1/13 divided by 2 is 1/26."),
  uw: I("Multiply the denominators", "To divide a unit fraction by a whole number, multiply the denominator by it. 1/13 divided by 4 is 1/52, because 52 such parts make 1 whole. It is the same as 1/4 of 1/13. The quotient is smaller than the fraction you started with. If a number is missing, ask which number times the one you know gives the denominator of the quotient. Work out parentheses first. To compare unit fractions, look at the denominators: the greater the denominator, the smaller the fraction.", "1/11 divided by 7 is 1/77."),
  am: I("Two kinds of division", "Look at what is divided. If whole squares are divided into small parts, you count parts: 3 divided by 1/22 is 66. If one column is divided, you look for the size of a part: 1/11 divided by 2 is 1/22 of the square. The first answer is greater than 1, the second is less than 1. The area of a rectangle also leads to a division: the area divided by one side gives the other side. An area of 2 and a side of 1/11 give a side of 22.", "1/13 divided by 3 is 1/39, and 3 divided by 1/13 is 39."),
  nb: I("Number of hops, length of a hop", "A number line shows both kinds of division. How many hops of 1/11 lead to 4? That is 4 divided by 1/11: 44 hops. How long is one hop if 4 equal hops lead to 1/11? That is 1/11 divided by 4: 1/44. So read first what you know, the length of a hop or the number of hops. From one point to another, find the distance first. If you know one hop, you can find where any number of hops ends.", "2 equal hops to 1/13: each hop is 1/26 long."),
  bo: I("Which number is divided?", "12 divided by 1/11 and 1/11 divided by 12 look alike, but they are different. How many elevenths are in 12 wholes? Many: 132. One eleventh shared into 12 parts gives very small parts: 1/132. So before you divide, ask if the answer will be greater than 1 or less than 1. In both you multiply 11 by 12, but the second answer is a unit fraction. If a number is missing, multiply or divide to find it, and then check it.", "2 divided by 1/13 is 26, and 1/13 divided by 2 is 1/26."),
  wp: I("Find the kind of story", "Ask two questions. What is divided, and what do you look for? If you know the size of a part, you look for how many parts there are: 5 meals, with 1/11 of a meal for each cat, are enough for 55 cats. If you know the number of parts, you look for their size: 1/11 of a cake for 5 people is 1/55 of the cake for each. Then read the question again. Maybe each part has a price, or some parts are used. Then there is one more step: multiply.", "1/13 shared by 4 is 1/52."),
  al: I("Choose the operation", "Tell the story in your own words, then choose. Two amounts go together: add. Something is taken away or compared: subtract. A part of an amount or equal groups: multiply. How many parts fit, or equal sharing: divide. Many stories have two steps. Write down what each number you find means. 4 3/11 and 1 8/11 are 6 together, and 6 divided by 1/11 is 66. At the end, estimate: is the answer about as great as it should be?", "5 divided by 1/13 is 65, and 65 times 1/11 is 5 10/11."),
};
const usQuiz = (quiz: GkChapter["quiz"]): GkChapter["quiz"] => (rnd) => { US = true; try { return quiz(rnd); } finally { US = false; } };
let J = 0; // small strides through the seed, as in Topic 8
const CH = (id: string, k: keyof typeof T9): GkChapter => { J = (J % 10) + 1; return C(id, IM[k], noBan(IM[k], by(J, T9[k]))); };
const CU = (id: string, k: keyof typeof T9): GkChapter => { const c = CH(id, k); return { ...c, us: { intro: c.intro, quiz: C(id, c.intro, usQuiz(noBan(c.intro, by(J + 3, T9[k])))).quiz } }; };
export const CHAPTERS: GkChapter[] = [
  CU("9.1.1", "fd"),
  CH("9.2.1", "rd"), CU("9.2.2", "md"),
  CH("9.3.1", "wm"), CH("9.3.2", "wa"),
  CH("9.4.1", "wu"),
  CH("9.5.1", "um"), CH("9.5.2", "uw"),
  CH("9.6.1", "am"), CH("9.6.2", "nb"), CH("9.6.3", "bo"),
  CU("9.7.1", "wp"), CU("9.8.1", "al"),
];
