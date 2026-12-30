// Math mode M9, Grade 4 Topic 3
// ==== Topic 3: Use Strategies and Properties to Multiply by 1-Digit Numbers. Grade 3 knows the facts to 10 × 10 (Topics
// 1 to 5), multiplies a one-digit number by a multiple of 10 (Topic 10), splits a rectangle's side for the distributive
// property (Topic 6), and in Topic 17 multiplies basic facts by 10, 100 and 1,000, tens by tens and a two-digit number by
// a multiple of ten with a two-part area model. Topic 3 goes further (Common Core 4.NBT.B.5, 4.NBT.A.1, 4.OA.A.2,
// 4.OA.A.3): patterns over ten, hundred and thousand with the unknown anywhere, facts that end in 0 (5 × 8,000 has four
// zeros), the missing factor, how many thousands; estimates by rounding a three- or four-digit factor (between which two
// products, more or less than the estimate, is an answer reasonable); partial products with a blank, the sum that
// matches, the missing factor; teen numbers on grids (a part, the split, the hidden side, one more column); area models
// with two to four parts (which multiplication, which parts on top, which sum, the side, a part on top, a part from the
// whole); the standard way with regrouping, a 0 inside the factor, a found mistake, a missing digit; expanded form;
// mental math with the properties (friendly pairs such as 4 × 25, a factor split into two factors, the distributive
// property), compensation; the properties named, with blanks and the one that is NOT equal; equal-group,
// times-as-many, comparison and multi-step stories. Grade 4's own story sentences (a bakery, a stadium, stamp albums,
// a bottle factory, a library, a zoo, a card shop, a farm, a class, marbles, a coach). No measurement units, so no Metric
// and US versions. Area models are drawn wide, with commas (`amodel` with `wide`). The wrong answers are the common
// slips: a zero left out or one too many, the zero of a fact like 5 × 8 = 40 lost, regrouped digits not added or added
// before multiplying, only one place multiplied, a part not multiplied, adding instead of multiplying, rounding the
// wrong way, a step of a story left out. ====
import { ex, type GkChapter, int, pick, type Rnd, shuffled } from "../gk";
import type { IntroPart, Question } from "../course";
import { numQ, textQ } from "../g1";
import type { CountPic } from "../../render/art-count";
import { type Cand, C, cm, type Gen, nqC, Q6, re, type TCand, who, X } from "./shared";

const M = "−";
const dig = (n: number) => String(n).split("").reverse().map(Number);
const len = (n: number) => String(n).length;
const rn = (rnd: Rnd, L: number) => int(rnd, 10 ** (L - 1), 10 ** L - 1);
/** An L-digit number with no 0 digit, or (with `zero`, L of 3 or more) exactly one 0, never in the ones place. */
const num = (rnd: Rnd, L: number, zero = false) => re(() => { const x = rn(rnd, L), d = dig(x), z = d.filter((v) => v === 0).length; return (zero ? z === 1 && d[0] !== 0 && L >= 3 : z === 0) ? x : undefined; });
/** The place-value parts of n, greatest first, without zeros: 3,045 → 3,000, 40, 5. */
const parts = (n: number) => dig(n).map((d, i) => d * 10 ** i).filter((x) => x > 0).reverse();
const T = (k: number, n: number) => `${k} ${X} ${cm(n)}`;
const PT = (k: number, n: number) => `(${T(k, n)})`;
const sum = (l: number[]) => l.map(cm).join(" + ");
const and = (l: string[]) => (l.length < 3 ? l.join(" and ") : `${l.slice(0, -1).join(", ")} and ${l[l.length - 1]}`);
const I = (heading: string, text: string, e: string): IntroPart[] => [{ heading, text }, ex(e)];
const u3 = (n: number) => 10 ** Math.max(0, len(n) - 3);
const two = (rnd: Rnd) => { const a = who(rnd); return [a, re(() => { const b = who(rnd); return b !== a ? b : undefined; })]; };

// ---- the introductions never answer: no question shows a sum, difference or product written in an introduction ----
const BAN: string[] = [];
const dc = (t: string) => t.replace(/(\d),(?=\d{3})/g, "$1");
const esc = (e: string) => e.replace(/[+]/g, "\\+");
const hit = (q: Question) => { const t = dc(q.question), a = dc(q.answer); return BAN.some((e) => new RegExp(`(?:^|[^\\d])${esc(e)}(?!\\d)`).test(t) || new RegExp(`^${esc(e)}(?!\\d)`).test(a)); };
const G = (g: Gen): Gen => (rnd, level) => re(() => { const q = g(rnd, level); return hit(q) ? undefined : q; });
const Q = (...f: Gen[]) => Q6(...f.map(G));

// ---- multiplying, and its slips ----
/** The worked answer: each place multiplied, then the partial products added. */
const how = (k: number, n: number) => { const p = parts(n); return p.length === 1 ? `${T(k, n)} = ${cm(k * n)}.` : `${p.map((x) => `${T(k, x)} = ${cm(k * x)}`).join(", ")}; ${sum(p.map((x) => k * x))} = ${cm(k * n)}.`; };
/** Every product digit written, but the regrouped digits never added (the last place written whole). */
const carryLost = (k: number, n: number) => { const D = dig(n); return D.reduce((t, d, i) => t + (i === D.length - 1 ? d * k : (d * k) % 10) * 10 ** i, 0); };
/** The regrouped digit added to the next digit before multiplying: (d + 1) × k. */
const carryFirst = (k: number, n: number) => { const D = dig(n); let c = 0, r = 0; D.forEach((d, i) => { const v = (d + c) * k; if (i === D.length - 1) r += v * 10 ** i; else { r += (v % 10) * 10 ** i; c = Math.floor(v / 10); } }); return r; };
const mulC = (k: number, n: number, w: string): Cand[] => {
  const P = k * n, ld = parts(n)[0], out: Cand[] = [];
  out.push([carryLost(k, n), `The regrouped digits were not added to the next place. ${w}`]);
  out.push([carryFirst(k, n), `Add a regrouped digit after you multiply the next digit, not before. ${w}`]);
  out.push([k * ld + n - ld, `Every place must be multiplied by ${k}, not only the ${cm(ld)}. ${w}`]);
  out.push([k + n, `That adds ${k}; multiply instead. ${w}`]);
  return out.filter(([x]) => x !== P);
};
/** k from 2 to 9 such that k × n regroups in at least `c` places. */
const regroups = (k: number, n: number) => { const D = dig(n); let c = 0, r = 0; for (const d of D.slice(0, -1)) { c = Math.floor((d * k + c) / 10); if (c) r++; } return r; };
const pair = (rnd: Rnd, L: number, c: number, zero = false, k0 = 3) => re((): [number, number] | undefined => { const k = int(rnd, k0, 9), n = num(rnd, L, zero); return regroups(k, n) >= c && carryLost(k, n) !== k * n ? [k, n] : undefined; });

// ---- 3-1: multiply by multiples of 10, 100 and 1,000 ----
/** A basic fact a × b (2 to 9); `z0`: the product ends in 0 (5 × 8 = 40). */
const fact = (rnd: Rnd, z0: boolean) => re((): [number, number] | undefined => { const a = int(rnd, 2, 9), b = int(rnd, 2, 9); return ((a * b) % 10 === 0) === z0 ? [a, b] : undefined; });
const zeros = (n: number) => String(n).length - String(n).replace(/0+$/, "").length;
const fz = (a: number, b: number, z: number) => `${a} ${X} ${b} = ${a * b}, so ${a} ${X} ${cm(b * 10 ** z)} is ${a * b} ${["", "tens", "hundreds", "thousands"][z]}: ${cm(a * b * 10 ** z)}.`;
/** "6 × 4 = 24, 6 × 40 = 240, 6 × 400 = 2,400. What is 6 × 4,000?" */
const ptNext: Gen = (rnd, level) => {
  const [a, b] = fact(rnd, false), P = a * b * 1000, w = `Each step multiplies by 10 once more: ${fz(a, b, 3)}`;
  return nqC(level, `${a} ${X} ${b} = ${a * b}, ${a} ${X} ${b * 10} = ${a * b * 10}, ${a} ${X} ${b * 100} = ${cm(a * b * 100)}. What is ${a} ${X} ${cm(b * 1000)}?`, P,
    [[a * b * 100, `That is the line before: ${cm(b * 1000)} has three zeros. ${w}`], [a * b * 10000, `That is one zero too many. ${w}`], [(a + b) * 1000, `That adds ${a} and ${b}. ${w}`]], w, 1000);
};
/** "7 × 5 = 35; 7 × 50 = 350; 7 × ___ = 3,500; 7 × 5,000 = 35,000. What number goes in the blank?" */
const ptBlank: Gen = (rnd, level) => {
  const [a, b] = fact(rnd, false), w = `${cm(a * b * 100)} is ${a * b} hundreds, so the blank is ${b} hundreds: ${b * 100}.`;
  return nqC(level, `${a} ${X} ${b} = ${a * b}; ${a} ${X} ${b * 10} = ${a * b * 10}; ${a} ${X} ___ = ${cm(a * b * 100)}; ${a} ${X} ${cm(b * 1000)} = ${cm(a * b * 1000)}. What number goes in the blank?`, b * 100,
    [[b * 10, `${a} ${X} ${b * 10} is only ${a * b * 10}. ${w}`], [b * 1000, `${a} ${X} ${cm(b * 1000)} is ${cm(a * b * 1000)}. ${w}`], [a * b * 100, `That is the product; the blank is a factor. ${w}`]], w, 100);
};
/** "5 × 8 = 40. How much is 5 × 8,000?" (a fact that ends in 0 keeps its zero) */
const ptZero = (z: number): Gen => (rnd, level) => {
  const [a, b] = fact(rnd, true), P = a * b * 10 ** z, w = `The 0 of ${a * b} stays, then come the zeros of ${cm(b * 10 ** z)}: ${fz(a, b, z)}`;
  return nqC(level, `${a} ${X} ${b} = ${a * b}. How much is ${a} ${X} ${cm(b * 10 ** z)}?`, P, [[P / 10, `The 0 of ${a * b} was left out. ${w}`], [P * 10, `That is one zero too many. ${w}`], [P / 100, `Two zeros are missing. ${w}`]], w, 10 ** z);
};
/** "How many zeros are at the end of the product 4 × 5,000?" */
const ptZeros: Gen = (rnd, level) => {
  const [a, b] = fact(rnd, true), z = int(rnd, 2, 3), P = a * b * 10 ** z, k = zeros(P), w = `${a} ${X} ${b} = ${a * b} has a 0 of its own, and ${cm(b * 10 ** z)} adds ${z} more: ${cm(P)} has ${k} zeros.`;
  return numQ(level, `How many zeros are at the end of the product ${a} ${X} ${cm(b * 10 ** z)}?`, k, [[z, `That leaves out the 0 of ${a * b}. ${w}`], [k + 1, `That is one zero too many. ${w}`], [z - 1, `Count the zeros of ${cm(b * 10 ** z)} and the 0 of ${a * b}. ${w}`]], `${k}. ${w}`, { shuffle: true }, 9);
};
/** "9 × ___ = 63,000. What number goes in the blank?" */
const ptFactor = (z: number): Gen => (rnd, level) => {
  const [a, b] = fact(rnd, pick(rnd, [true, false])), P = a * b * 10 ** z, w = `${cm(P)} is ${a * b} ${["", "tens", "hundreds", "thousands"][z]}, and ${a} ${X} ${b} = ${a * b}: the blank is ${cm(b * 10 ** z)}.`;
  return nqC(level, `${a} ${X} ___ = ${cm(P)}. What number goes in the blank?`, b * 10 ** z, [[b * 10 ** (z - 1), `${T(a, b * 10 ** (z - 1))} is only ${cm(P / 10)}. ${w}`], [b * 10 ** (z + 1), `${T(a, b * 10 ** (z + 1))} is ${cm(P * 10)}. ${w}`], [b, `${T(a, b)} is only ${a * b}; the blank needs its zeros. ${w}`]], w, 10 ** z);
};
/** "Which product is 40,000?" */
const ptWhich: Gen = (rnd, level) => {
  const [a, b] = fact(rnd, true), z = 3, P = a * b * 10 ** z, r = T(a, b * 10 ** z), w = `${r} = ${cm(P)}: ${a} ${X} ${b} = ${a * b}, and the 0 of ${a * b} stays.`;
  const o = (x: number, y: number): TCand => [T(x, y), `${T(x, y)} = ${cm(x * y)}. ${w}`];
  return textQ(level, `Which product is ${cm(P)}?`, r, [o(a, b * 10 ** (z - 1)), o(a, b * 10 ** (z + 1)), o(a, (b === 9 ? b - 1 : b + 1) * 10 ** z)], `${r}. ${w}`);
};

/** "Find the product: 7 × 6,000." */
const mmProd = (z: number, z0: boolean): Gen => (rnd, level) => {
  const [a, b] = fact(rnd, z0), m = b * 10 ** z, P = a * m, w = fz(a, b, z);
  return nqC(level, `Find the product: ${T(a, m)}.`, P, [[P / 10, z0 ? `The 0 of ${a * b} was left out. ${w}` : `A zero was left out. ${w}`], [P * 10, `That is one zero too many. ${w}`], [a + m, `That adds ${a}; multiply instead. ${w}`]], w, 10 ** z);
};
/** "___ × 900 = 7,200. What number goes in the blank?" */
const mmMiss = (z: number): Gen => (rnd, level) => {
  const [a, b] = fact(rnd, pick(rnd, [true, false])), m = b * 10 ** z, P = a * m, w = `${cm(P)} is ${a * b} ${["", "tens", "hundreds", "thousands"][z]}, and ${cm(m)} is ${b} ${["", "tens", "hundreds", "thousands"][z]}: ${a} ${X} ${b} = ${a * b}, so the blank is ${a}.`;
  return nqC(level, `___ ${X} ${cm(m)} = ${cm(P)}. What number goes in the blank?`, a, [[a * 10, `${T(a * 10, m)} is ${cm(P * 10)}. ${w}`], [b, `${b} is part of the other factor. ${w}`], [a * b, `${a * b} is the fact's product, not a factor. ${w}`]], w, 1);
};
/** "7 × 8,000 is how many thousands?" */
const mmThou: Gen = (rnd, level) => {
  const [a, b] = fact(rnd, false), P = a * b * 1000, w = `${a} ${X} ${b} thousands is ${a * b} thousands: ${cm(P)}.`;
  return nqC(level, `${T(a, b * 1000)} is how many thousands?`, a * b, [[a + b, `That adds ${a} and ${b}. ${w}`], [a * b * 10, `${a * b * 10} thousands is ${cm(P * 10)}. ${w}`], [a * b * 100, `${cm(a * b * 100)} thousands is ${cm(P * 100)}. ${w}`]], w, 1);
};
const MM_STORY = [
  (_: string, a: number, m: string) => `A factory fills ${a} trucks with ${m} bottles in each truck. How many bottles does it fill?`,
  (n: string, a: number, m: string) => `${n} has ${a} boxes with ${m} beads in each box. How many beads does ${n} have?`,
  (_: string, a: number, m: string) => `A stadium sells ${m} tickets for each of ${a} games. How many tickets does it sell?`,
];
/** "A factory fills 6 trucks with 5,000 bottles in each truck. How many bottles does it fill?" */
const mmStory: Gen = (rnd, level) => {
  const [a, b] = fact(rnd, true), m = b * 1000, P = a * m, w = fz(a, b, 3);
  return nqC(level, pick(rnd, MM_STORY)(who(rnd), a, cm(m)), P, [[P / 10, `The 0 of ${a * b} was left out. ${w}`], [P * 10, `That is one zero too many. ${w}`], [a + m, `That adds; ${a} groups of ${cm(m)} means multiply. ${w}`]], w, 1000);
};
/** "How much greater is 8 × 7,000 than 6 × 900?" */
const mmCmp: Gen = (rnd, level) => {
  const [[a, b], [c, d]] = re((): number[][] | undefined => { const x = fact(rnd, true), y = fact(rnd, false); return x[0] !== y[0] ? [x, y] : undefined; }), A = a * b * 1000, B = c * d * 100, w = `${T(a, b * 1000)} = ${cm(A)} and ${T(c, d * 100)} = ${cm(B)}; ${cm(A)} ${M} ${cm(B)} = ${cm(A - B)}.`;
  return nqC(level, `How much greater is ${T(a, b * 1000)} than ${T(c, d * 100)}?`, A - B, [[A + B, `That adds the products; subtract. ${w}`], [A - B * 10, `${T(c, d * 100)} is ${cm(B)}, not ${cm(B * 10)}. ${w}`], [A / 10 - B, `The 0 of ${a * b} was left out. ${w}`]].filter(([x]) => (x as number) > 0) as Cand[], w, 100);
};

// ---- 3-2: estimate products ----
const UN: Record<number, string> = { 10: "ten", 100: "hundred", 1000: "thousand" };
const near = (n: number, u: number) => Math.round(n / u) * u;
/** n of L digits that is not a whole number of u, does not round to 0, and is not 5 from a rounding line (no ties). */
const estN = (rnd: Rnd, L: number) => { const u = 10 ** (L - 1); return re(() => { const x = rn(rnd, L); return x % u && (x % u) * 2 !== u && near(x, u) > 0 ? x : undefined; }); };
/** "Round 3,782 to the nearest thousand to estimate 6 × 3,782. What is the estimate?" */
const estR = (L: number): Gen => (rnd, level) => {
  const u = 10 ** (L - 1), n = estN(rnd, L), k = int(rnd, 3, 9), r = near(n, u), o = r > n ? r - u : r + u, E = k * r;
  const w = `${cm(n)} rounds to ${cm(r)}; ${T(k, r)} = ${cm(E)}.`;
  const c: Cand[] = [[k * o, `${cm(n)} rounds to ${cm(r)}, not ${cm(o)}. ${w}`], [k * n, `That is the exact product; the estimate uses the rounded number. ${w}`], [E / 10, `A zero was left out. ${w}`], [r, `Multiply the rounded number by ${k}. ${w}`]];
  return nqC(level, `Round ${cm(n)} to the nearest ${UN[u]} to estimate ${T(k, n)}. What is the estimate?`, E, c.filter(([x]) => x > 0), w, u);
};
/** "6 × 347 is between which two numbers?" */
const estBetween = (L: number): Gen => (rnd, level) => {
  const u = 10 ** (L - 1), n = estN(rnd, L), k = int(rnd, 3, 9), lo = n - (n % u), hi = lo + u, f = (a: number, b: number) => `${cm(k * a)} and ${cm(k * b)}`;
  const w = `${cm(n)} is between ${cm(lo)} and ${cm(hi)}, so ${T(k, n)} is between ${T(k, lo)} = ${cm(k * lo)} and ${T(k, hi)} = ${cm(k * hi)}.`;
  const c: TCand[] = [[f(hi, hi + u), `${T(k, n)} is less than ${cm(k * hi)}. ${w}`], [`${cm((k * lo) / 10)} and ${cm((k * hi) / 10)}`, `A zero was left out of each. ${w}`]];
  c.push(lo > u ? [f(lo - u, lo), `${T(k, n)} is more than ${cm(k * lo)}. ${w}`] : [`${cm(lo)} and ${cm(hi)}`, `These are the numbers ${cm(n)} is between; multiply them by ${k}. ${w}`]);
  return textQ(level, `${T(k, n)} is between which two numbers?`, f(lo, hi), c, `${f(lo, hi)}. ${w}`);
};
const MORE = ["More: the number was rounded down", "Less: the number was rounded up", "More: the number was rounded up", "Less: the number was rounded down"];
/** "Lea estimates 4 × 2,618 by rounding 2,618 to 3,000. Is the exact product more or less than 12,000?" */
const estMore = (L: number): Gen => (rnd, level) => {
  const u = 10 ** (L - 1), n = estN(rnd, L), k = int(rnd, 3, 9), r = near(n, u), nm = who(rnd), down = r < n, R = MORE[down ? 0 : 1];
  const w = `${cm(n)} was rounded ${down ? "down" : "up"} to ${cm(r)}, so ${k} groups of ${cm(n)} are ${down ? "more" : "less"} than ${k} groups of ${cm(r)}: ${T(k, n)} is ${down ? "more" : "less"} than ${cm(k * r)}.`;
  const why = (x: string) => (x.endsWith(down ? "down" : "up") ? `Rounded ${down ? "down" : "up"}, the estimate is too ${down ? "small" : "big"}.` : `Look again at which way the number was rounded.`);
  return textQ(level, `${nm} estimates ${T(k, n)} by rounding ${cm(n)} to ${cm(r)}. Is the exact product more or less than ${cm(k * r)}?`, R, MORE.filter((x) => x !== R).map((x): TCand => [x, `${why(x)} ${w}`]), `${R}. ${w}`);
};
/** "Kai says 5 × 6,920 = 346,000. Use an estimate: is that reasonable?" */
const estReason = (L: number): Gen => (rnd, level) => {
  const u = 10 ** (L - 1), n = estN(rnd, L), k = int(rnd, 3, 9), r = near(n, u), E = k * r, P = k * n, nm = who(rnd);
  const said = pick(rnd, [P, P, P * 10, Number(String(P).slice(0, -1))]), ok = said === P, R = `${ok ? "Yes" : "No"}: the estimate is ${cm(E)}`;
  const w = `${cm(n)} rounds to ${cm(r)} and ${T(k, r)} = ${cm(E)}. ${cm(said)} is ${ok ? "close to" : "far from"} ${cm(E)}, so it is ${ok ? "" : "not "}reasonable.`;
  return textQ(level, `${nm} says ${T(k, n)} = ${cm(said)}. Use an estimate: is that reasonable?`, R, [[`${ok ? "No" : "Yes"}: the estimate is ${cm(E)}`, `Compare ${cm(said)} with the estimate. ${w}`], [`${ok ? "Yes" : "No"}: the estimate is ${cm(E * 10)}`, `The estimate has one zero too many. ${w}`], [`${ok ? "No" : "Yes"}: the estimate is ${cm(E / 10)}`, `The estimate is missing a zero. ${w}`]], `${R}. ${w}`);
};
/** "A printer makes 7 copies of a book with 1,284 pages. Round 1,284 to the nearest thousand. About how many pages does it print?" */
const estStory = (L: number): Gen => (rnd, level) => {
  const u = 10 ** (L - 1), n = estN(rnd, L), k = int(rnd, 3, 9), r = near(n, u), o = r > n ? r - u : r + u, E = k * r, w = `${cm(n)} rounds to ${cm(r)}; ${T(k, r)} = ${cm(E)}.`;
  const q = pick(rnd, [`A printer makes ${k} copies of a book with ${cm(n)} pages. Round ${cm(n)} to the nearest ${UN[u]}. About how many pages does it print?`, `A zoo sells ${cm(n)} tickets each day for ${k} days. Round ${cm(n)} to the nearest ${UN[u]}. About how many tickets does it sell?`]);
  return nqC(level, q, E, [[k * o, `${cm(n)} rounds to ${cm(r)}, not ${cm(o)}. ${w}`], [k * n, `That is the exact number; the question asks about how many, with ${cm(n)} rounded. ${w}`], [r + k, `That adds ${k}; ${k} times as many means multiply. ${w}`]], w, u);
};

// ---- 3-3: partial products and grids ----
/** "6 × 247 = (6 × 200) + (6 × 40) + (6 × 7) = 1,200 + ___ + 42. What number goes in the blank?" */
const ppBlank = (L: number, zero = false, expanded = false): Gen => (rnd, level) => {
  const [k, n] = pair(rnd, L, 1, zero), p = parts(n), pp = p.map((x) => k * x), j = int(rnd, 0, p.length - 1), w = how(k, n);
  const mid = expanded ? `${k} ${X} (${sum(p)})` : p.map((x) => PT(k, x)).join(" + ");
  const c: Cand[] = [[p[j], `${cm(p[j])} must be multiplied by ${k}. ${w}`], [pp[j] * 10, `That has one zero too many. ${w}`], [k * dig(p[j])[len(p[j]) - 1], `A place's zeros were left out. ${w}`], [k * n, `That is the whole product; the blank is one part. ${w}`]];
  return nqC(level, `${T(k, n)} = ${mid} = ${pp.map((v, i) => (i === j ? "___" : cm(v))).join(" + ")}. What number goes in the blank?`, pp[j], c.filter(([x]) => x !== pp[j]), w, 10 ** (len(p[j]) - 1));
};
/** "Use partial products to find 7 × 386." */
const ppProd = (L: number, c = 1): Gen => (rnd, level) => {
  const [k, n] = pair(rnd, L, c), w = how(k, n), p = parts(n);
  const cs: Cand[] = [[k * n - k * p[p.length - 1], `The ${cm(p[p.length - 1])} part was left out. ${w}`], ...mulC(k, n, w)];
  return nqC(level, `Use partial products to find ${T(k, n)}.`, k * n, cs, w, u3(k * n));
};
/** "Which partial products give 5 × 739?" */
const ppWhich = (L: number): Gen => (rnd, level) => {
  const [k, n] = pair(rnd, L, 1), p = parts(n), pp = p.map((x) => k * x), R = sum(pp), w = how(k, n), t = p.length - 2;
  return textQ(level, `Which partial products give ${T(k, n)}?`, R, [
    [sum(pp.map((v, i) => (i === t ? v / 10 ** (len(p[i]) - 1) : v))), `The ${cm(p[t])} part was multiplied as ${dig(p[t])[len(p[t]) - 1]}: its zero is missing. ${w}`],
    [sum(pp.map((v, i) => (i === p.length - 1 ? p[i] : v))), `The ${p[p.length - 1]} must be multiplied by ${k} too. ${w}`],
    [sum(p.map((x) => k * dig(x)[len(x) - 1])), `Every part keeps its zeros: ${cm(p[0])}, not ${dig(p[0])[len(p[0]) - 1]}. ${w}`]], `${R}. ${w}`);
};
/** "4 × ___ = 800 + 120 + 28. What number goes in the blank?" */
const ppMiss = (L: number): Gen => (rnd, level) => {
  const [k, n] = pair(rnd, L, 1), p = parts(n), pp = p.map((x) => k * x), w = `Each part is ${k} times a place: ${p.map((x) => `${cm(k * x)} = ${T(k, x)}`).join(", ")}. The blank is ${sum(p)} = ${cm(n)}.`;
  return nqC(level, `${k} ${X} ___ = ${sum(pp)}. What number goes in the blank?`, n, [[k * n, `${cm(k * n)} is the product; the blank is a factor. ${w}`], [Number(pp.map((v) => String(v)[0]).join("")), `Divide each part by ${k}, do not just take its first digit. ${w}`], [n + 10 ** (len(n) - 1), `That is ${cm(10 ** (len(n) - 1))} too much. ${w}`]], w, 10 ** (len(n) - 2));
};

/** A teen number on a grid: k rows, 10 and t columns. */
const teen = (rnd: Rnd, big = false) => re(() => { const k = int(rnd, big ? 6 : 3, 9), t = int(rnd, big ? 5 : 2, 9); return k !== t ? [k, t] : undefined; });
const gw = (k: number, t: number) => `${k} ${X} ${10 + t} = (${k} ${X} 10) + (${k} ${X} ${t}) = ${10 * k} + ${t * k} = ${k * (10 + t)}.`;
const grid = (k: number, t: number, inner: (number | "?" | null)[], top: (number | "?")[] = [10, t]): CountPic => ({ kind: "area", rows: k, parts: [10, t], top, side: k, inner });
/** "The grid shows 7 × 16 split into two parts. What is 7 × 16?" */
const tgWhole: Gen = (rnd, level) => {
  const [k, t] = teen(rnd), w = gw(k, t);
  return nqC(level, `The grid shows ${k} ${X} ${10 + t} split into two parts. What is ${k} ${X} ${10 + t}?`, k * (10 + t), [[10 * k, `That is only the left part. ${w}`], [10 * k + t, `The right part has ${k} rows of ${t}, so it is ${t * k}. ${w}`], [t * k, `That is only the right part. ${w}`]], w, k, { pic: grid(k, t, [10 * k, t * k]) });
};
/** "The grid shows 8 × 13. What number goes in the part with the question mark?" */
const tgPart: Gen = (rnd, level) => {
  const [k, t] = teen(rnd), w = `The part is ${k} rows of ${t}: ${k} ${X} ${t} = ${k * t}. ${gw(k, t)}`;
  return nqC(level, `The grid shows ${k} ${X} ${10 + t}. What number goes in the part with the question mark?`, k * t, [[k + t, `That adds ${k} and ${t}. ${w}`], [10 * k, `That is the other part. ${w}`], [k * (10 + t), `That is the whole grid. ${w}`]], w, k, { pic: grid(k, t, [10 * k, "?"]) });
};
/** "Which shows how the grid splits 8 × 17?" */
const tgSplit: Gen = (rnd, level) => {
  const [k, t] = teen(rnd), R = `(${k} ${X} 10) + (${k} ${X} ${t})`, w = gw(k, t);
  return textQ(level, `Which shows how the grid splits ${k} ${X} ${10 + t}?`, R, [[`(${k} ${X} 10) + ${t}`, `The ${t} columns have ${k} rows too. ${w}`], [`(${k} ${X} 1) + (${k} ${X} ${t})`, `The left part is 10 columns wide, not 1. ${w}`], [`(${k} ${X} 10) ${X} (${k} ${X} ${t})`, `Add the two parts; do not multiply them. ${w}`]], `${R}. ${w}`, { pic: grid(k, t, [null, null]) });
};
/** "The grid has 6 rows. What number goes where the question mark is on top?" */
const tgTop: Gen = (rnd, level) => {
  const [k, t] = teen(rnd, true), w = `${k * t} squares in ${k} rows: ${k} ${X} ${t} = ${k * t}, so the part is ${t} columns wide and the teen number is ${10 + t}.`;
  return nqC(level, `The grid has ${k} rows. What number goes where the question mark is on top?`, t, [[k * t, `${k * t} is the number of squares in the part, not its width. ${w}`], [10 + t, `${10 + t} is the whole width. ${w}`], [k * t - k, `Taking ${k} away does not find the width: think ${k} ${X} ___ = ${k * t}. ${w}`]], w, 1, { pic: grid(k, t, [10 * k, k * t], [10, "?"]) });
};
/** "9 × 18 is 9 × 10 plus how much more?" */
const tgTwo: Gen = (rnd, level) => {
  const [k, t] = teen(rnd, true), w = `The right part of the grid is ${k} rows of ${t}: ${k} ${X} ${t} = ${k * t}. ${gw(k, t)}`;
  return nqC(level, `${k} ${X} ${10 + t} is ${k} ${X} 10 plus how much more?`, k * t, [[t, `The ${t} columns have ${k} rows: ${k * t} squares. ${w}`], [k * (10 + t), `That is the whole product. ${w}`], [k * (10 + t) - 10, `Take away ${k} ${X} 10 = ${10 * k}, not 10. ${w}`]], w, k, { pic: grid(k, t, [10 * k, null]) });
};
/** "How much more is 7 × 15 than 7 × 14?" */
const tgMore: Gen = (rnd, level) => {
  const [k, t] = teen(rnd, true), s = t - 1, w = `One more column of ${k} squares: ${k} ${X} ${10 + t} = ${k * (10 + t)} and ${k} ${X} ${10 + s} = ${k * (10 + s)}, ${k} more.`;
  return nqC(level, `The grid shows ${k} ${X} ${10 + s}. How much more is ${k} ${X} ${10 + t} than ${k} ${X} ${10 + s}?`, k, [[1, `One more column has ${k} squares, not 1. ${w}`], [k * (10 + t), `That is the product, not how much more. ${w}`], [10 + t, `That is the teen number. ${w}`]], w, 1, { pic: grid(k, s, [10 * k, k * s]) });
};

// ---- 3-4, 3-5: area models ----
const am = (k: number, n: number, o: Partial<CountPic & { kind: "amodel" }> = {}): CountPic => { const p = parts(n); return { kind: "amodel", top: p, side: k, show: p.map((x) => k * x), wide: true, ...o }; };
const rev = (n: number) => Number(String(n).split("").reverse().join(""));
/** "Which multiplication does this area model show?" */
const pmWhat = (L: number): Gen => (rnd, level) => {
  const [k, n] = re(() => { const x = pair(rnd, L, 1); return rev(x[1]) !== x[1] ? x : undefined; }), p = parts(n), R = T(k, n), sm = n - p[0] + p[0] / 10, w = `The side is ${k} and the parts on top are ${and(p.map(cm))}, together ${cm(n)}: ${R}.`;
  return textQ(level, "Which multiplication does this area model show?", R, [[`${k} + ${cm(n)}`, `An area model shows a product; multiply. ${w}`], [T(k, rev(n)), `The digits are in the wrong order. ${w}`], [T(k, sm), `The first part is ${cm(p[0])}, not ${cm(p[0] / 10)}. ${w}`]], `${R}. ${w}`, { pic: am(k, n) });
};
/** "An area model for 7 × 458 splits 458 by place value. Which numbers go on top?" */
const pmParts = (L: number): Gen => (rnd, level) => {
  const [k, n] = pair(rnd, L, 0), p = parts(n), f = (l: number[]) => and(l.map(cm)), R = f(p), d = p.map((x) => dig(x)[len(x) - 1]), w = `${cm(n)} = ${sum(p)}: each part is a digit with its place's zeros.`;
  const c: TCand[] = [[f(d), `Those are the digits; each part keeps its zeros. ${w}`], [f(p.map((x, i) => (i === 0 ? x * 10 : x))), `The first part is ${cm(p[0])}, not ${cm(p[0] * 10)}. ${w}`], [f(p.map((x, i) => (i === p.length - 1 ? x * 10 : x))), `The last part is ${p[p.length - 1]} ones. ${w}`]];
  return textQ(level, `An area model for ${T(k, n)} splits ${cm(n)} by place value. Which numbers go on top?`, R, c, `${R}. ${w}`);
};
/** "Which sum matches this area model?" (nothing written inside) */
const pmSum = (L: number): Gen => (rnd, level) => {
  const [k, n] = pair(rnd, L, 1), p = parts(n), pp = p.map((x) => k * x), R = sum(pp), w = `Each part is ${k} times its top: ${p.map((x) => `${T(k, x)} = ${cm(k * x)}`).join(", ")}.`;
  return textQ(level, "Which sum matches this area model?", R, [[sum(pp.map((v, i) => (i === 0 ? v / 10 : v))), `${T(k, p[0])} is ${cm(pp[0])}: its zeros were lost. ${w}`], [sum(p.map((x) => k * dig(x)[len(x) - 1])), `Each part keeps the zeros of its top. ${w}`], [sum([...p, k]), `Multiply each part by ${k}; do not add ${k}. ${w}`]], `${R}. ${w}`, { pic: am(k, n, { blank: true }) });
};
/** "This area model shows a number times 238. What number goes where the question mark is?" */
const pmSide = (L: number): Gen => (rnd, level) => {
  const [k, n] = pair(rnd, L, 1), p = parts(n), l = p[p.length - 1], w = `${T(k, p[0])} = ${cm(k * p[0])}: each part is ${k} times its top, so the side is ${k}.`;
  return nqC(level, `This area model shows a number times ${cm(n)}. What number goes where the question mark is?`, k, [[k * l, `${k * l} is a part's product. ${w}`], [k * 10, `${T(k * 10, p[0])} would be ${cm(k * 10 * p[0])}. ${w}`], [k + l, `Divide a product by its top; ${k * l} ÷ ${l} = ${k}. ${w}`]], w, 1, { pic: am(k, n, { askSide: true }) });
};
/** "What is 6 × 347? Add the parts of the area model." */
const amTotal = (L: number): Gen => (rnd, level) => {
  const [k, n] = pair(rnd, L, 1), p = parts(n), pp = p.map((x) => k * x), w = `${sum(pp)} = ${cm(k * n)}.`;
  return nqC(level, `What is ${T(k, n)}? Add the parts of the area model.`, k * n, [[k * n - pp[pp.length - 1], `The last part, ${pp[pp.length - 1]}, was left out. ${w}`], [k * n - pp[0], `The first part, ${cm(pp[0])}, was left out. ${w}`], [n + k, `Add the parts inside, not ${k} and ${cm(n)}. ${w}`], [k * n + 10 ** (len(k * n) - 1), `That is ${cm(10 ** (len(k * n) - 1))} too much. ${w}`]], w, u3(k * n), { pic: am(k, n) });
};
/** "The area model shows 6 × 347. What product goes in the part with the question mark?" */
const amPart = (L: number): Gen => (rnd, level) => {
  const [k, n] = pair(rnd, L, 1), p = parts(n), j = int(rnd, 0, p.length - 2), v = k * p[j], w = `The part is ${cm(p[j])} wide and ${k} tall: ${T(k, p[j])} = ${cm(v)}.`;
  return nqC(level, `The area model shows ${T(k, n)}. What product goes in the part with the question mark?`, v, [[v / 10, `A zero is missing: ${cm(p[j])} has ${len(p[j]) - 1} ${len(p[j]) === 2 ? "zero" : "zeros"}. ${w}`], [v * 10, `That is one zero too many. ${w}`], [p[j] + k, `That adds ${k}; multiply. ${w}`]], w, 10 ** (len(p[j]) - 1), { pic: am(k, n, { show: p.map((x, i) => (i === j ? null : k * x)) }) });
};
/** "What number goes where the question mark is on top of the area model?" */
const amTop = (L: number): Gen => (rnd, level) => {
  const [k, n] = pair(rnd, L, 1), p = parts(n), j = int(rnd, 0, p.length - 2), v = k * p[j], w = `The part holds ${cm(v)} and is ${k} tall: ${T(k, p[j])} = ${cm(v)}, so its top is ${cm(p[j])}.`;
  return nqC(level, "What number goes where the question mark is on top of the area model?", p[j], [[v, `${cm(v)} is inside the part; the top is its width. ${w}`], [p[j] / 10, `${T(k, p[j] / 10)} is only ${cm(v / 10)}. ${w}`], [v - k, `Taking ${k} away does not find the top: think ${k} ${X} ___ = ${cm(v)}. ${w}`]], w, 10 ** (len(p[j]) - 1), { pic: am(k, n, { askTop: j }) });
};
/** "The whole area model is 2,184. What product goes in the part with the question mark?" */
const amWhole = (L: number): Gen => (rnd, level) => {
  const [k, n] = pair(rnd, L, 1), p = parts(n), j = p.length - 1, v = k * p[j], P = k * n, rest = P - v, w = `The other parts make ${cm(rest)}, and ${cm(P)} ${M} ${cm(rest)} = ${cm(v)}. Check: ${T(k, p[j])} = ${cm(v)}.`;
  return nqC(level, `The whole area model is ${cm(P)}. What product goes in the part with the question mark?`, v, [[P - k * p[0], `That takes away only the first part. ${w}`], [rest, `That is the other parts together. ${w}`], [p[j], `${p[j]} is the top; the part is ${k} times it. ${w}`]], w, 1, { pic: am(k, n, { show: p.map((x, i) => (i === j ? null : k * x)) }) });
};

// ---- 3-4, 3-5, 3-7: the standard way ----
/** "What is 7 × 486?" */
const mProd = (L: number, c: number, k0 = 3): Gen => (rnd, level) => {
  const [k, n] = pair(rnd, L, c, false, k0), w = how(k, n);
  return nqC(level, `What is ${T(k, n)}?`, k * n, mulC(k, n, w), w, u3(k * n));
};
/** "What is 7 × 406?" (a 0 inside the factor) */
const mZero = (L: number): Gen => (rnd, level) => {
  const [k, n] = pair(rnd, L, 1, true), w = how(k, n), sk = Number(String(n).replace("0", ""));
  return nqC(level, `What is ${T(k, n)}?`, k * n, [[k * sk, `The 0 holds a place: ${cm(n)} is not ${cm(sk)}. ${w}`], ...mulC(k, n, w)], w, u3(k * n));
};
/** "Sam found 7 × 486 = 2,842. What is the right product?" */
const mFix = (L: number): Gen => (rnd, level) => {
  const [k, n] = re(() => { const x = pair(rnd, L, 2); return carryFirst(...x) !== x[0] * x[1] ? x : undefined; }), nm = who(rnd), bad = pick(rnd, [carryLost(k, n), carryFirst(k, n)]), w = how(k, n);
  return nqC(level, `${nm} found ${T(k, n)} = ${cm(bad)}. What is the right product?`, k * n, [[bad, `That is ${nm}'s answer, and it has a mistake. ${w}`], ...mulC(k, n, w)], w, u3(k * n));
};
/** "What digit goes in the box? 6 × 3□4 = 2,124" */
const mDigit = (L: number): Gen => (rnd, level) => {
  const [k, n] = pair(rnd, L, 1), D = dig(n), i = int(rnd, 1, L - 1), d = D[i], box = String(n).split("").map((x, j) => (j === L - 1 - i ? "□" : x)).join(""), bx = box.length > 3 ? `${box.slice(0, -3)},${box.slice(-3)}` : box;
  const w = `Try the digit: ${T(k, n)} = ${cm(k * n)}. Each 1 more in the box adds ${T(k, 10 ** i)} = ${cm(k * 10 ** i)}, so only ${d} works.`;
  return numQ(level, `What digit goes in the box? ${k} ${X} ${bx} = ${cm(k * n)}`, d, [[dig(k * n)[i], `That is the product's digit in that place. ${w}`], [d + 1, `With ${d + 1} the product is ${cm(k * n + k * 10 ** i)}. ${w}`], [d - 1, `With ${d - 1} the product is ${cm(k * n - k * 10 ** i)}. ${w}`], [d + 2, `With ${d + 2} the product is ${cm(k * n + 2 * k * 10 ** i)}. ${w}`], [d - 2, `With ${d - 2} the product is ${cm(k * n - 2 * k * 10 ** i)}. ${w}`], ...[3, -3, 4, -4].map((e): Cand => [d + e, `With ${d + e} the product is ${cm(k * n + e * k * 10 ** i)}. ${w}`])].filter(([x]) => (x as number) >= 0 && ((x as number) > 0 || i < L - 1)), `${d}. ${w}`, { shuffle: true }, 9);
};

// ---- expanded form ----
/** "Which shows 6 × 3,405 using expanded form?" */
const efWhich = (L: number, zero = false): Gen => (rnd, level) => {
  const [k, n] = pair(rnd, L, 1, zero), p = parts(n), R = p.map((x) => PT(k, x)).join(" + "), w = `${cm(n)} = ${sum(p)}, and each part is multiplied by ${k}. ${how(k, n)}`;
  return textQ(level, `Which shows ${T(k, n)} using expanded form?`, R, [
    [[...p.slice(0, -1).map((x) => PT(k, x)), cm(p[p.length - 1])].join(" + "), `The ${p[p.length - 1]} must be multiplied by ${k} too. ${w}`],
    [p.map((x) => PT(k, dig(x)[len(x) - 1])).join(" + "), `Each part keeps its place's zeros. ${w}`],
    [p.map((x, i) => PT(k, i === 1 ? x * 10 : x)).join(" + "), `${cm(p[1])} is the ${["ones", "tens", "hundreds", "thousands"][len(p[1]) - 1]} part, not ${cm(p[1] * 10)}. ${w}`]], `${R}. ${w}`);
};
/** "What is 7 × (3,000 + 600 + 8)?" */
const efExp = (L: number, zero = false): Gen => (rnd, level) => {
  const [k, n] = pair(rnd, L, 1, zero), p = parts(n), w = how(k, n);
  return nqC(level, `What is ${k} ${X} (${sum(p)})?`, k * n, [[k * p[0] + n - p[0], `Every part in the ( ) is multiplied by ${k}. ${w}`], [k * n - k * p[p.length - 1], `The ${p[p.length - 1]} part was left out. ${w}`], ...mulC(k, n, w).slice(0, 2)], w, u3(k * n));
};
/** "Use expanded form to find 4 × 2,103." */
const efProd = (L: number, zero = false): Gen => (rnd, level) => {
  const [k, n] = pair(rnd, L, 1, zero), w = `${cm(n)} = ${sum(parts(n))}. ${how(k, n)}`;
  return nqC(level, `Use expanded form to find ${T(k, n)}.`, k * n, mulC(k, n, w), w, u3(k * n));
};

// ---- stories ----
const EQS = [
  (k: number, n: string) => `A bakery bakes ${k} trays of ${n} rolls. How many rolls does it bake?`,
  (k: number, n: string) => `A stadium has ${k} sections with ${n} seats in each section. How many seats does it have?`,
  (k: number, n: string, nm: string) => `${nm} fills ${k} albums with ${n} stamps in each. How many stamps does ${nm} put in the albums?`,
  (k: number, n: string) => `A factory packs ${n} bottles in each of ${k} trucks. How many bottles does it pack?`,
];
/** "A bakery bakes 6 trays of 48 rolls. How many rolls does it bake?" */
const sEq = (L: number, c = 1): Gen => (rnd, level) => {
  const [k, n] = pair(rnd, L, c), w = how(k, n);
  return nqC(level, pick(rnd, EQS)(k, cm(n), who(rnd)), k * n, mulC(k, n, w), w, u3(k * n));
};
/** "A library has 236 comic books. It has 4 times as many storybooks. How many storybooks does it have?" */
const sTimes = (L: number): Gen => (rnd, level) => {
  const [k, n] = pair(rnd, L, 1), w = `${k} times as many means ${k} groups of ${cm(n)}: ${how(k, n)}`, z = pick(rnd, [0, 1]);
  const q = z ? `A library has ${cm(n)} comic books. It has ${k} times as many storybooks. How many storybooks does it have?` : `A zoo had ${cm(n)} visitors on Monday and ${k} times as many on Saturday. How many visitors came on Saturday?`;
  return nqC(level, q, k * n, [[n + k, `"${k} times as many" means multiply, not add ${k}. ${w}`], [k * n - n, `That is how many more, not how many. ${w}`], [(k + 1) * n, `That counts both together. ${w}`], ...mulC(k, n, w).slice(0, 2)], w, u3(k * n));
};
/** "A card shop has 6 boxes of 245 cards. It sells 380 cards. How many cards are left?" */
const sLeft = (L: number): Gen => (rnd, level) => {
  const [k, n] = pair(rnd, L, 1), P = k * n, s = re(() => { const x = int(rnd, Math.ceil(P / 5), Math.floor((P * 4) / 5)); return x % 10 && x !== n ? x : undefined; }), w = `First ${T(k, n)} = ${cm(P)}. Then ${cm(P)} ${M} ${cm(s)} = ${cm(P - s)}.`;
  return nqC(level, `A card shop has ${k} boxes of ${cm(n)} cards. It sells ${cm(s)} cards. How many cards are left?`, P - s, [[P, `That is how many it had; take away the cards sold. ${w}`], [P + s, `The cards sold are taken away, not added. ${w}`], [(k - 1) * n - s > 0 ? (k - 1) * n - s : P - s + 10 ** (len(P - s) - 1), `There are ${k} boxes, not ${k - 1}. ${w}`]], w, u3(P - s));
};
/** "A farm packs 4 crates of 132 apples and 3 crates of 96 pears. How many pieces of fruit does it pack?" */
const sTwo = (L: number, L2: number): Gen => (rnd, level) => {
  const [k, n] = pair(rnd, L, 1), [j, m] = re(() => { const x = pair(rnd, L2, 1); return x[0] !== k ? x : undefined; }), A = k * n, B = j * m, w = `${T(k, n)} = ${cm(A)} apples and ${T(j, m)} = ${cm(B)} pears: ${cm(A)} + ${cm(B)} = ${cm(A + B)}.`;
  return nqC(level, `A farm packs ${k} crates of ${cm(n)} apples and ${j} crates of ${cm(m)} pears. How many pieces of fruit does it pack?`, A + B, [[A, `That is only the apples. ${w}`], [B, `That is only the pears. ${w}`], [(k + j) * n, `The pear crates hold ${cm(m)} each, not ${cm(n)}. ${w}`]], w, u3(A + B));
};
/** "Store A sold 6 packs of 1,245 cards. Store B sold 4 packs of 1,320 cards. How many more cards did Store A sell?" */
const sCmp = (L: number): Gen => (rnd, level) => {
  const [[k, n], [j, m]] = re((): number[][] | undefined => { const x = pair(rnd, L, 1), y = pair(rnd, L, 1); return x[0] * x[1] > y[0] * y[1] + 10 ** (L - 1) && x[0] !== y[0] ? [x, y] : undefined; }), A = k * n, B = j * m;
  const w = `Store A: ${T(k, n)} = ${cm(A)}. Store B: ${T(j, m)} = ${cm(B)}. ${cm(A)} ${M} ${cm(B)} = ${cm(A - B)}.`;
  return nqC(level, `Store A sold ${k} packs of ${cm(n)} cards. Store B sold ${j} packs of ${cm(m)} cards. How many more cards did Store A sell?`, A - B, [[A + B, `"How many more" means subtract. ${w}`], [A, `That is all of Store A's cards. ${w}`], [(k - j) * n, `Store B's packs hold ${cm(m)}, not ${cm(n)}. ${w}`]].filter(([x]) => (x as number) > 0) as Cand[], w, u3(A - B));
};

// ---- 3-6: mental math and properties ----
const PAIRS: [number, number][] = [[2, 5], [5, 2], [4, 25], [25, 4], [2, 50], [50, 2], [5, 20], [20, 5]];
/** "Use properties to multiply mentally: 2 × 37 × 5. What is the product?" */
const mpTen = (big: boolean): Gen => (rnd, level) => {
  const [a, b] = pick(rnd, PAIRS.filter(([x, y]) => (x * y === 100) === big)), n = big ? rn(rnd, 2) : num(rnd, 3), P = a * b * n, w = `Change the order and group the friendly pair: ${a} ${X} ${b} = ${a * b}, then ${a * b} ${X} ${cm(n)} = ${cm(P)}.`;
  return nqC(level, `Use properties to multiply mentally: ${a} ${X} ${cm(n)} ${X} ${b}. What is the product?`, P, [[(a + b) * n, `${a} and ${b} are multiplied, not added. ${w}`], [P / 10, `A zero is missing: ${a} ${X} ${b} = ${a * b}. ${w}`], [P * 10, `That is one zero too many. ${w}`], [a * b + n, `Multiply ${a * b} by ${cm(n)}; do not add. ${w}`]], w, a * b);
};
/** "Use properties to multiply mentally: 5 × 7 × 2 × 9. What is the product?" */
const mpFour: Gen = (rnd, level) => {
  const [a, b] = pick(rnd, [[2, 5], [5, 4], [5, 8], [4, 25], [5, 6]]), [c, d] = [int(rnd, 3, 9), int(rnd, 3, 9)], P = a * b * c * d, l = shuffled(rnd, [a, b, c, d]), w = `Group ${a} ${X} ${b} = ${a * b} and ${c} ${X} ${d} = ${c * d}; then ${a * b} ${X} ${c * d} = ${cm(P)}.`;
  return nqC(level, `Use properties to multiply mentally: ${l.join(` ${X} `)}. What is the product?`, P, [[a + b + c + d, `That adds the numbers. ${w}`], [a * b * (c + d), `${c} and ${d} are multiplied too. ${w}`], [P / 10, `A zero is missing. ${w}`], [(a * b + c * d), `Multiply the two groups; do not add them. ${w}`]].filter(([x]) => (x as number) !== P) as Cand[], w, a * b);
};
/** "Use 45 = 5 × 9 to find 8 × 45 mentally. What is the product?" */
const mpSplit: Gen = (rnd, level) => {
  const [f, k] = pick(rnd, [[5, 2], [5, 4], [5, 6], [5, 8], [25, 4], [25, 8]]), h = pick(rnd, [3, 7, 9].filter((x) => x !== k)), m = f * h, P = k * m, w = `${k} ${X} ${cm(m)} = ${k} ${X} ${f} ${X} ${h}. Group ${k} ${X} ${f} = ${k * f} first; then ${k * f} ${X} ${h} = ${cm(P)}.`;
  return nqC(level, `Use ${m} = ${f} ${X} ${h} to find ${k} ${X} ${m} mentally. What is the product?`, P, [[k * f + h, `Multiply ${k * f} by ${h}; do not add. ${w}`], [k * f, `That is only ${k} ${X} ${f}. ${w}`], [k * h, `That leaves out the ${f}: use all three factors. ${w}`], [P + k * f, `That is one group of ${k * f} too many. ${w}`]].filter(([x]) => (x as number) !== P) as Cand[], w, k * f);
};
/** "7 × 1,040 = (7 × 1,000) + (7 × ___). What number goes in the blank?" */
const mpDist = (L: number): Gen => (rnd, level) => {
  const k = int(rnd, 3, 9), lead = int(rnd, 1, 9) * 10 ** (L - 1), r = rn(rnd, L - 2) * (L > 3 ? pick(rnd, [1, 10]) : 1), n = lead + r, w = `${cm(n)} = ${cm(lead)} + ${cm(r)}: the distributive property multiplies both parts by ${k}. The blank is ${cm(r)}.`;
  return nqC(level, `${T(k, n)} = ${PT(k, lead)} + (${k} ${X} ___). What number goes in the blank?`, r, [[k * r, `${cm(k * r)} is ${T(k, r)}; the blank is the part. ${w}`], [n, `${cm(n)} is the whole; ${cm(lead)} is already used. ${w}`], [lead, `${cm(lead)} is already used. ${w}`]], w, 10 ** (len(r) - 1));
};

/** Compensation: n just below or above a ten T. */
const cmpN = (rnd: Rnd, dmax: number, up: boolean, hund = false) => {
  const d = int(rnd, 1, dmax), T0 = hund ? 100 : int(rnd, 3, 9) * 10, n = up ? T0 - d : T0 + d;
  return { d, T0, n, k: int(rnd, 3, 9) };
};
const cpHow = (k: number, n: number, T0: number, d: number) => (n < T0 ? `${T(k, T0)} = ${cm(k * T0)}, but each of the ${k} groups is ${d} too big (${cm(n)} is ${d} less than ${cm(T0)}): take away ${k} ${X} ${d} = ${k * d}. ${cm(k * T0)} ${M} ${k * d} = ${cm(k * n)}.` : `${T(k, T0)} = ${cm(k * T0)}, but each of the ${k} groups is ${d} too small (${cm(n)} is ${d} more than ${cm(T0)}): add ${k} ${X} ${d} = ${k * d}. ${cm(k * T0)} + ${k * d} = ${cm(k * n)}.`);
/** "Use compensation: think of 49 as 50 − 1. What is 6 × 49?" */
const cpProd = (dmax: number, up: boolean, hund = false): Gen => (rnd, level) => {
  const { d, T0, n, k } = cmpN(rnd, dmax, up, hund), w = cpHow(k, n, T0, d), s = up ? M : "+";
  return nqC(level, `Use compensation: think of ${n} as ${T0} ${s} ${d}. What is ${k} ${X} ${n}?`, k * n, up
    ? [[k * T0 - d, `Take away ${k} groups of ${d}, not just ${d}. ${w}`], [k * T0 + k * d, `${n} is less than ${T0}: take away. ${w}`], [k * T0, `That is ${T(k, T0)}; now take away ${k * d}. ${w}`]]
    : [[k * T0 + d, `Add ${k} groups of ${d}, not just ${d}. ${w}`], [k * T0 - k * d, `${n} is more than ${T0}: add. ${w}`], [k * T0, `That is ${T(k, T0)}; now add ${k * d}. ${w}`]], w, k);
};
/** "7 × 58 = (7 × 60) − ___. What number goes in the blank?" */
const cpBlank = (dmax: number): Gen => (rnd, level) => {
  const { d, T0, n, k } = cmpN(rnd, dmax, true), w = cpHow(k, n, T0, d);
  return nqC(level, `${k} ${X} ${n} = ${PT(k, T0)} ${M} ___. What number goes in the blank?`, k * d, [[d, `Each of the ${k} groups has ${d} too many: take away ${k} ${X} ${d}, not just ${d}. ${w}`], [k * d + k, `That is one group of ${k} too many: ${k} ${X} ${d} = ${k * d}. ${w}`], [k * n, `That is the product, not what is taken away. ${w}`]], w, k);
};
/** "Which is a way to find 9 × 39 with compensation?" */
const cpWhich = (up: boolean): Gen => (rnd, level) => {
  const { d, T0, n, k } = cmpN(rnd, 2, up), s = up ? M : "+", o = up ? "+" : M, R = `${PT(k, T0)} ${s} ${PT(k, d)}`, w = cpHow(k, n, T0, d);
  return textQ(level, `Which is a way to find ${k} ${X} ${n} with compensation?`, R, [[`${PT(k, T0)} ${s} ${d}`, `Each of the ${k} groups changes by ${d}: ${k} ${X} ${d}. ${w}`], [`${PT(k, T0)} ${o} ${PT(k, d)}`, `${n} is ${up ? "less" : "more"} than ${T0}, so ${up ? "take away" : "add"}. ${w}`], [`${PT(k, T0 - 10)} ${s} ${PT(k, d)}`, `Round ${n} to ${T0}, not ${T0 - 10}. ${w}`]], `${R}. ${w}`);
};
/** "Lou finds 6 × 98 as 6 × 100 = 600, then takes away 2: 598. What is the right product?" */
const cpFix: Gen = (rnd, level) => {
  const { d, T0, n, k } = cmpN(rnd, 3, true, pick(rnd, [true, false])), nm = who(rnd), bad = k * T0 - d, w = cpHow(k, n, T0, d);
  return nqC(level, `${nm} finds ${k} ${X} ${n} as ${k} ${X} ${T0} = ${cm(k * T0)}, then takes away ${d}: ${cm(bad)}. What is the right product?`, k * n, [[bad, `That is ${nm}'s answer: ${k} groups are each ${d} less, so take away ${k * d}. ${w}`], [k * T0 + k * d, `${n} is less than ${T0}: take away. ${w}`], [k * T0, `Now take away ${k * d}. ${w}`]], w, k);
};

const PROPS = ["Commutative property", "Associative property", "Distributive property", "Identity property"];
/** An equation that shows the property p (0 to 3), with Grade 4 numbers. */
const propEq = (rnd: Rnd, p: number) => {
  const k = int(rnd, 3, 9), n = rn(rnd, pick(rnd, [3, 4])), b = int(rnd, 2, 9), lead = parts(n)[0];
  return [`${T(k, n)} = ${cm(n)} ${X} ${k}`, `(${k} ${X} ${b}) ${X} ${cm(n)} = ${k} ${X} (${b} ${X} ${cm(n)})`, `${T(k, n)} = ${PT(k, lead)} + ${PT(k, n - lead)}`, `1 ${X} ${cm(n)} = ${cm(n)}`][p];
};
const PW = ["The same two factors in another order: the commutative property.", "The same factors grouped another way, with ( ): the associative property.", "A factor split into a sum, each part multiplied: the distributive property.", "Multiplying by 1 keeps the number: the identity property."];
/** "Which property does 6 × 2,345 = 2,345 × 6 show?" */
const prName = (ps: number[]): Gen => (rnd, level) => {
  const p = pick(rnd, ps), R = PROPS[p];
  return textQ(level, `Which property does ${propEq(rnd, p)} show?`, R, PROPS.filter((x) => x !== R).map((x): TCand => [x, `${x.split(" ")[0]} is not the change shown here. ${PW[p]}`]), `${R}. ${PW[p]}`);
};
/** "Which equation shows the distributive property?" */
const prWhich: Gen = (rnd, level) => {
  const p = int(rnd, 0, 2), R = propEq(rnd, p);
  return textQ(level, `Which equation shows the ${PROPS[p].toLowerCase()}?`, R, [0, 1, 2, 3].filter((x) => x !== p).map((x): TCand => [propEq(rnd, x), `That shows the ${PROPS[x].toLowerCase()}. ${PW[p]}`]), `${R}. ${PW[p]}`);
};
/** "(9 × 125) × 8 = 9 × (___ × 8). What number goes in the blank?" */
const prBlank = (p: number): Gen => (rnd, level) => {
  const k = int(rnd, 3, 9), n = num(rnd, pick(rnd, [3, 4])), b = int(rnd, 2, 9), lead = parts(n)[0];
  const [q, r, c] = [
    [`${T(k, n)} = ${cm(n)} ${X} ___`, k, [[n, `${cm(n)} is already there. ${PW[0]}`], [k * n, `${cm(k * n)} is the product; the blank is a factor. ${PW[0]}`], [k + 1, `The order changes, not the factor. ${PW[0]}`]]],
    [`(${k} ${X} ${b}) ${X} ${cm(n)} = ${k} ${X} (___ ${X} ${cm(n)})`, b, [[k, `${k} is already outside the ( ). ${PW[1]}`], [k * b, `Only ${b} goes in the blank: ${k} is outside. ${PW[1]}`], [n, `${cm(n)} is already in the ( ). ${PW[1]}`]]],
    [`${T(k, n)} = ${PT(k, lead)} + (${k} ${X} ___)`, n - lead, [[k * (n - lead), `That is ${T(k, n - lead)}; the blank is the part of ${cm(n)}. ${PW[2]}`], [n, `${cm(n)} is the whole; ${cm(lead)} is already used. ${PW[2]}`], [n + lead, `The two parts must add up to ${cm(n)}. ${PW[2]}`]]],
  ][p] as [string, number, Cand[]];
  return nqC(level, `${q}. What number goes in the blank?`, r, c, `The blank is ${cm(r)}. ${PW[p]}`, p === 2 ? 10 ** Math.max(0, len(r) - 2) : 1);
};
/** "Which is equal to 8 × 2,350?" */
const prSame: Gen = (rnd, level) => {
  const k = pick(rnd, [4, 6, 8, 9]), [f, g] = k === 4 ? [2, 2] : k === 6 ? [2, 3] : k === 8 ? [2, 4] : [3, 3], n = num(rnd, 4), lead = parts(n)[0], rest = n - lead;
  const [R, w] = pick(rnd, [[`${PT(k, lead)} + ${PT(k, rest)}`, `Both parts of ${cm(n)} are multiplied by ${k}: that is ${T(k, n)} = ${cm(k * n)}.`], [`${f} ${X} ${g} ${X} ${cm(n)}`, `${f} ${X} ${g} = ${k}, so that is ${T(k, n)} = ${cm(k * n)}.`]] as [string, string][]);
  return textQ(level, `Which is equal to ${T(k, n)}?`, R, shuffled(rnd, [[`${PT(k, lead)} + ${cm(rest)}`, `That multiplies only ${cm(lead)} by ${k}. ${w}`], [`${cm(lead)} + ${PT(k, rest)}`, `That multiplies only ${cm(rest)} by ${k}. ${w}`], [`${f} ${X} ${g + 1} ${X} ${cm(n)}`, `${f} ${X} ${g + 1} = ${f * (g + 1)}, not ${k}. ${w}`]]), `${R}. ${w}`);
};

// ---- 3-7: choose a strategy ----
/** "Which is equal to 6 × 48?" (expanded form or compensation; the wrong ones miss a step) */
const csWay = (L: number): Gen => (rnd, level) => {
  const [k, n] = pair(rnd, L, 1), p = parts(n), up = Math.ceil(n / 10 ** (L - 1)) * 10 ** (L - 1), d = up - n, comp = d <= 3 * 10 ** (L - 2) && pick(rnd, [true, false]);
  const R = comp ? `${PT(k, up)} ${M} ${PT(k, d)}` : p.map((x) => PT(k, x)).join(" + "), w = `${R} = ${cm(k * n)}, the same as ${T(k, n)}. ${how(k, n)}`;
  return textQ(level, `Which is equal to ${T(k, n)}?`, R, comp
    ? [[`${PT(k, up)} ${M} ${cm(d)}`, `${k} groups of ${cm(d)} must be taken away. ${w}`], [`${PT(k, up)} + ${PT(k, d)}`, `${cm(n)} is less than ${cm(up)}: take away. ${w}`], [[...p.slice(0, -1).map((x) => PT(k, x)), cm(p[p.length - 1])].join(" + "), `The ${p[p.length - 1]} must be multiplied by ${k} too. ${w}`]]
    : [[[...p.slice(0, -1).map((x) => PT(k, x)), cm(p[p.length - 1])].join(" + "), `The ${p[p.length - 1]} must be multiplied by ${k} too. ${w}`], [p.map((x) => PT(k, dig(x)[len(x) - 1])).join(" + "), `Each part keeps its zeros. ${w}`], [`${PT(k, up)} ${M} ${cm(d)}`, `${k} groups of ${cm(d)} must be taken away. ${w}`]], `${R}. ${w}`);
};
/** "Mei finds 5 × 3,998 as 5 × 4,000 − 5 × 2. What is 5 × 3,998?" */
const csComp = (L: number): Gen => (rnd, level) => {
  const k = int(rnd, 3, 9), d = int(rnd, 1, 3), up = int(rnd, 2, 9) * 10 ** (L - 1), n = up - d, nm = who(rnd), w = cpHow(k, n, up, d);
  return nqC(level, `${nm} finds ${T(k, n)} as ${T(k, up)} ${M} ${k} ${X} ${d}. What is ${T(k, n)}?`, k * n, [[k * up - d, `Take away ${k} ${X} ${d} = ${k * d}, not ${d}. ${w}`], [k * up + k * d, `${cm(n)} is less than ${cm(up)}: take away. ${w}`], [k * up, `Now take away ${k * d}. ${w}`]], w, k);
};

// ---- 3-8: multi-step stories ----
const p2 = (rnd: Rnd, c = 1) => pair(rnd, 2, c);
/** "A farm plants 6 rows of 48 trees. Later 75 trees are moved to a park. How many trees are still on the farm?" */
const msLeft: Gen = (rnd, level) => {
  const [k, n] = p2(rnd), P = k * n, s = re(() => { const x = int(rnd, Math.ceil(P / 5), Math.floor(P / 2)); return x % 10 && x !== n ? x : undefined; }), w = `First ${T(k, n)} = ${cm(P)}. Then ${cm(P)} ${M} ${s} = ${cm(P - s)}.`;
  return nqC(level, `A farm plants ${k} rows of ${n} trees. Later ${s} trees are moved to a park. How many trees are still on the farm?`, P - s, [[P, `That is all the trees planted; take away the ${s} moved. ${w}`], [P + s, `The trees moved are taken away, not added. ${w}`], [k * n - s - 10, `That is 10 too few. ${w}`], [P - s + 10, `That is 10 too many. ${w}`]], w, u3(P - s));
};
/** "A school has 48 tablets. The library has 6 times as many tablets. How many tablets do the school and the library have in all?" */
const msBoth: Gen = (rnd, level) => {
  const [k, n] = p2(rnd), w = `The library has ${T(k, n)} = ${cm(k * n)}. In all: ${cm(k * n)} + ${n} = ${cm(k * n + n)}.`;
  return nqC(level, `A school has ${n} tablets. The library has ${k} times as many tablets. How many tablets do the school and the library have in all?`, k * n + n, [[k * n, `That is only the library. ${w}`], [n + k, `"${k} times as many" means multiply. ${w}`], [k * n - n, `Add the school's ${n}; do not take them away. ${w}`]], w, u3(k * n + n));
};
/** "A class buys 6 packs of 24 pencils and 4 packs of 36 markers. How many pencils and markers does it buy?" */
const msGroups: Gen = (rnd, level) => {
  const [k, n] = p2(rnd), [j, m] = re(() => { const x = p2(rnd); return x[0] !== k && x[1] !== n ? x : undefined; }), A = k * n, B = j * m, w = `${T(k, n)} = ${A} pencils and ${T(j, m)} = ${B} markers: ${A} + ${B} = ${cm(A + B)}.`;
  return nqC(level, `A class buys ${k} packs of ${n} pencils and ${j} packs of ${m} markers. How many pencils and markers does it buy?`, A + B, [[A, `That is only the pencils. ${w}`], [B, `That is only the markers. ${w}`], [(k + j) * (n + m), `Each pack size goes with its own number of packs. ${w}`]], w, u3(A + B));
};
/** "Ana has 7 bags of 45 marbles. Kai has 4 bags of 52 marbles. How many more marbles does Ana have than Kai?" */
const msMore: Gen = (rnd, level) => {
  const [x, y] = two(rnd), [[k, n], [j, m]] = re((): number[][] | undefined => { const a = p2(rnd), b = p2(rnd); return a[0] * a[1] > b[0] * b[1] + 20 && a[0] !== b[0] ? [a, b] : undefined; }), A = k * n, B = j * m;
  const w = `${x}: ${T(k, n)} = ${A}. ${y}: ${T(j, m)} = ${B}. ${A} ${M} ${B} = ${A - B}.`;
  return nqC(level, `${x} has ${k} bags of ${n} marbles. ${y} has ${j} bags of ${m} marbles. How many more marbles does ${x} have than ${y}?`, A - B, [[A + B, `"How many more" means subtract. ${w}`], [A, `That is all of ${x}'s marbles. ${w}`], [B, `That is all of ${y}'s marbles. ${w}`]], w, u3(A - B));
};
/** "A coach orders 2 shirts for each player. There are 4 teams of 18 players. How many shirts does the coach order?" */
const msThree: Gen = (rnd, level) => {
  const j = int(rnd, 2, 3), k = int(rnd, 3, 6), n = re(() => { const x = int(rnd, 12, 29); return x % 10 ? x : undefined; }), P = j * k * n, w = `Players: ${T(k, n)} = ${k * n}. Shirts: ${j} ${X} ${k * n} = ${cm(P)}.`;
  return nqC(level, `A coach orders ${j} shirts for each player. There are ${k} teams of ${n} players. How many shirts does the coach order?`, P, [[k * n, `That is the players; each gets ${j} shirts. ${w}`], [k * n + j, `Each player gets ${j} shirts: multiply. ${w}`], [j * n, `There are ${k} teams. ${w}`]], w, u3(P));
};
/** "A shop has 5 boxes of 36 cards. It sells 48 cards and then gets 3 more boxes of 36 cards. How many cards does it have now?" */
const msChange: Gen = (rnd, level) => {
  const [k, n] = p2(rnd), j = int(rnd, 2, 4), P = k * n, s = re(() => { const x = int(rnd, 12, P - 20); return x % 10 && x !== n ? x : undefined; }), r = P - s + j * n, w = `${T(k, n)} = ${P}; ${P} ${M} ${s} = ${P - s}; ${j} more boxes: ${T(j, n)} = ${j * n}; ${P - s} + ${j * n} = ${cm(r)}.`;
  return nqC(level, `A shop has ${k} boxes of ${n} cards. It sells ${s} cards and then gets ${j} more boxes of ${n} cards. How many cards does it have now?`, r, [[P - s, `That leaves out the ${j} boxes it got. ${w}`], [P - s + j, `It got ${j} boxes of ${n}, not ${j} cards. ${w}`], [P + s + j * n, `The cards sold are taken away. ${w}`]], w, u3(r));
};

const T3 = {
  pt: Q(ptNext, ptBlank, ptZero(3), ptFactor(3), ptZeros, ptWhich),
  mm: Q(mmProd(3, false), mmThou, mmMiss(3), mmProd(3, true), mmStory, mmCmp),
  es: Q(estR(3), estBetween(3), estR(4), estMore(4), estReason(4), estStory(4)),
  pp: Q(ppProd(2), ppBlank(2), ppBlank(3), ppWhich(3), ppProd(3, 2), ppMiss(3)),
  tg: Q(tgWhole, tgPart, tgSplit, tgTop, tgTwo, tgMore),
  pm: Q(pmParts(2), pmWhat(2), pmParts(3), pmSum(3), pmWhat(3), pmSide(3)),
  am: Q(amTotal(2), amPart(2), amPart(3), amTotal(3), amTop(3), amWhole(3)),
  m3: Q(mProd(2, 1, 2), mProd(2, 1), mProd(3, 1), mZero(3), mFix(3), mDigit(3)),
  w3: Q(sEq(2), sEq(2), sEq(3), sTimes(3), sLeft(3), sTwo(3, 2)),
  a4: Q(amPart(4), amTotal(4), pmSum(4), amTotal(4), amTop(4), amWhole(4)),
  ef: Q(ppBlank(3, false, true), efProd(3), efWhich(4), efExp(4), ppBlank(4, true, true), efProd(4, true)),
  m4: Q(mProd(4, 1, 2), mZero(4), mProd(4, 2), mFix(4), mProd(4, 3, 6), mDigit(4)),
  w4: Q(sEq(4), sEq(4), sTimes(4), sLeft(4), sTwo(4, 3), sCmp(4)),
  mp: Q(mpTen(false), mpTen(false), mpTen(true), mpDist(4), mpSplit, mpFour),
  cp: Q(cpProd(1, true), cpBlank(2), cpProd(2, false), cpWhich(true), cpProd(3, true, true), cpFix),
  pr: Q(prBlank(0), prName([0, 3]), prBlank(1), prWhich, prBlank(2), prSame),
  cs: Q(mProd(2, 1), csWay(2), mProd(3, 2), csComp(3), mProd(4, 2), csComp(4)),
  cw: Q(sEq(2), sTimes(3), sEq(4), sLeft(3), sCmp(3), sTwo(4, 2)),
  ms: Q(msLeft, msBoth, msGroups, msMore, msThree, msChange),
};

const T3I = {
  pt: I("Patterns with ten, hundred and thousand", "Multiplying by 10 puts one zero after a product; by 100, two zeros; by 1,000, three zeros. So a basic fact makes a pattern: the fact, then tens, hundreds and thousands. To fill a blank in the pattern, count the zeros. When the fact itself ends in 0, like five times six is thirty, keep its 0 and then write the other zeros: the product has one more zero than you might think.", "Nine times seven is sixty-three. 9 × 70 = 630, 9 × 700 = 6,300 and 9 × 7,000 = 63,000. Eight times five is forty, so 8 × 50,000 = 400,000: five zeros."),
  mm: I("Multiply by multiples of 10, 100 and 1,000", "A number like 6,000 is 6 thousands. To multiply a one-digit number by it, multiply the basic fact and keep the unit: three times six thousands is eighteen thousands, 18,000. A fact that ends in 0 keeps its zero. To find a missing factor, find the basic fact inside the product. To compare two products, find each one first.", "Four times nine is thirty-six, so 4 × 90,000 = 360,000. Six times five is thirty, so 6 × 50,000 = 300,000. For ___ × 80,000 = 720,000: 72 ten thousands, and nine times eight is seventy-two, so the blank is 9."),
  es: I("Estimate products", "To estimate a product, round the greater factor to its greatest place, then multiply the basic fact and add the zeros. If the factor was rounded down, the exact product is more than the estimate; if it was rounded up, the exact product is less. The exact product is between the products of the two round numbers on each side. An answer far from the estimate is not reasonable.", "Estimate 7 × 61,850: 61,850 rounds to 60,000, and 7 × 60,000 = 420,000. It was rounded down, so the exact product is more. 61,850 is between 60,000 and 70,000, so the product is between 420,000 and 490,000."),
  pp: I("Partial products", "Split the greater factor by place value, multiply each part by the one-digit factor, then add these partial products. A part keeps its zeros: 4 tens times 6 is 24 tens, 240. To find a missing factor, divide each partial product by the one-digit factor and put the parts back together.", "8 × 5,926 = (8 × 5,000) + (8 × 900) + (8 × 20) + (8 × 6) = 40,000 + 7,200 + 160 + 48 = 47,408. If 3 × ___ = 15,000 + 2,100 + 270, the parts are 5,000, 700 and 90: 5,790."),
  tg: I("Teen numbers on a grid", "A teen number is 10 and some ones. A grid with that many columns splits into a part 10 columns wide and a part with the ones. Each part has the same number of rows. Multiply each part, then add. If a part's squares and its rows are known, its width is the number that times the rows gives the squares. One more column adds one more row's worth.", "Eleven rows of nineteen: eleven times ten is one hundred ten, eleven times nine is ninety-nine, together two hundred nine. Twelve rows of nineteen is twelve more: two hundred twenty-one."),
  pm: I("Area models", "An area model is a rectangle for a product. The one-digit factor goes on the side. The other factor is split by place value along the top, each part with its zeros: 572 is 500, 70 and 2. Each part holds its top times the side, and the parts together make the whole product. The side is the number that times a top gives the part inside it.", "An area model with 8 on the side and 3,000, 600 and 50 on top shows 8 × 3,650. Its parts are 24,000, 4,800 and 400."),
  am: I("Multiply with area models", "Write each part's product inside it: the top times the side. Add the parts to find the whole product. To find a missing part, multiply its top by the side, or take the other parts away from the whole. To find a missing top, think: the side times what number gives the part?", "Side 9, tops 7,000, 300 and 50: the parts are 63,000, 2,700 and 450, and the whole is 66,150. If a part is 5,400 and the side is 9, its top is 600."),
  m3: I("Multiply two- and three-digit numbers", "Multiply the ones first. Write the ones digit of that product and regroup the tens above the next place. Multiply the tens, then add what was regrouped; do the same for the hundreds. Never add a regrouped digit before you multiply. A 0 in a factor still holds its place. To find a missing digit, try digits until the product is right.", "9 × 873: nine threes are twenty-seven, write 7, regroup 2. Nine sevens are sixty-three, plus 2 is sixty-five, write 5, regroup 6. Nine eights are seventy-two, plus 6 is seventy-eight: 7,857."),
  w3: I("Multiplying stories", "Multiply when a story has equal groups: trays with the same number of rolls, sections with the same number of seats. \"Times as many\" also means multiply: 3 times as many as 150 is 3 groups of 150. For more steps, find the product first, then add or take away what the story says.", "A garden has 8 beds with 175 tulips in each: 1,400 tulips. A pond has 125 frogs and a lake has 4 times as many: 500 frogs. With 230 frogs moved away, 270 are left."),
  a4: I("Area models with four-digit numbers", "Split the four-digit factor into thousands, hundreds, tens and ones: four parts on top. Each part holds its top times the side. Add the four parts for the product. A missing part is its top times the side, or the whole minus the other parts; a missing top is the number that times the side gives the part.", "Side 7 and tops 6,000, 500, 80 and 9: the parts are 42,000, 3,500, 560 and 63; the whole is 46,123."),
  ef: I("Multiply with expanded form", "Write the greater factor in expanded form, a sum of its places: 6,072 = 6,000 + 70 + 2 (a 0 place is left out). Multiply every part by the one-digit factor; this is the distributive property. Then add the products. Every part, even the ones, must be multiplied.", "9 × 8,416 = 9 × (8,000 + 400 + 10 + 6) = 72,000 + 3,600 + 90 + 54 = 75,744."),
  m4: I("Multiply four-digit numbers", "Multiply place by place from the ones: ones, tens, hundreds, thousands. Write each product's ones digit and regroup the rest to the next place; add it after multiplying that place. A 0 place still gets the regrouped digit. Check with an estimate: round the four-digit factor to the thousands.", "8 × 9,476: forty-eight, write 8, regroup 4; fifty-six and 4 is sixty, write 0, regroup 6; thirty-two and 6 is thirty-eight, write 8, regroup 3; seventy-two and 3 is seventy-five: 75,808."),
  w4: I("Multiplying stories with greater numbers", "Equal groups and \"times as many\" mean multiply. When a story has two kinds of groups, multiply each, then add for the total or subtract to find how many more. When some are sold or given away, multiply first, then subtract. Line up the places and regroup.", "A hall has 9 rows of 1,250 chairs: 11,250. A gym has 5 racks of 1,620 balls and 3 racks of 1,480: 8,100 and 4,440, so 12,540 balls, 3,660 more on the first racks."),
  mp: I("Multiply using properties", "Factors can be multiplied in any order and grouped in any way. Look for a friendly pair that makes 10 or 100: two and five, four and twenty-five, two and fifty, five and twenty. Multiply it first, then the other factor. A factor can be split into two factors, like 35 as five times seven. Or split a factor into a sum and multiply each part (the distributive property).", "Twenty-five times nine times four: twenty-five times four is one hundred, so the product is nine hundred. Six times thirty-five: think six times five times seven, thirty times seven, two hundred ten. 3 × 2,060 = (3 × 2,000) + (3 × 60)."),
  cp: I("Compensation", "To multiply by a number close to a ten, use the ten, then fix it. If the number is a little less than the ten, every group is a little too big: take away the factor times the difference. If it is a little more, add the factor times the difference. Never take away or add only the difference.", "Four times seventy-nine: think four times eighty, three hundred twenty, minus four ones: three hundred sixteen. Seven times sixty-two: seven times sixty, four hundred twenty, plus fourteen: four hundred thirty-four."),
  pr: I("Properties of multiplication", "Commutative property: the order of two factors does not change the product. Associative property: the grouping, shown with ( ), does not change the product. Distributive property: a factor split into a sum, each part multiplied, then added. Identity property: a number times 1 is that number. An expression that multiplies only part of a factor is not equal.", "56,000 × 9 = 9 × 56,000. (2 × 7) × 1,500 = 2 × (7 × 1,500). 9 × 1,250 = (9 × 1,000) + (9 × 250). 1 × 70,515 = 70,515."),
  cs: I("Choose a strategy", "Pick the way that fits the numbers. Near a whole ten, hundred or thousand, use compensation: multiply the round number, then take away the extra groups. Otherwise split by place value with partial products or expanded form, or use the standard way with regrouping. Every way gives the same product.", "Nine times two thousand nine hundred ninety-nine: nine times three thousand, twenty-seven thousand, minus nine: 26,991. 3 × 7,126 with partial products: 21,000 + 300 + 60 + 18 = 21,378."),
  cw: I("Choose a strategy in stories", "First decide what the story asks: equal groups or times as many means multiply; how many left means subtract after multiplying; how many more means find both products, then subtract; two kinds of groups in all means find both products, then add. Then choose a way to multiply.", "A store sold 8 boxes of 1,150 nails and a market 7 boxes of 1,090: 9,200 and 7,630, so the store sold 1,570 more."),
  ms: I("Multi-step problems", "Some stories need two or three steps. Find what the question asks, then plan the steps: multiply the equal groups first, then add or subtract. For two kinds of groups, multiply each. For \"times as many\" in all, add the first amount too. Write each step and check that the answer makes sense.", "A club buys 7 boxes of 32 balloons and 3 boxes of 45 streamers: 224 and 135, so 359 things. A team has 15 players and a club 9 times as many: 135, and 150 together."),
};
for (const parts_ of Object.values(T3I)) for (const p of parts_) for (const m of dc(p.text).matchAll(/(?=(?<!\d)(\d+ [+−×] \d+)(?!\d))/g)) BAN.push(m[1]);

export const CHAPTERS: GkChapter[] = [
  C("3.1.1", T3I.pt, T3.pt), C("3.1.2", T3I.mm, T3.mm),
  C("3.2.1", T3I.es, T3.es),
  C("3.3.1", T3I.pp, T3.pp), C("3.3.2", T3I.tg, T3.tg),
  C("3.4.1", T3I.pm, T3.pm), C("3.4.2", T3I.am, T3.am), C("3.4.3", T3I.m3, T3.m3), C("3.4.4", T3I.w3, T3.w3),
  C("3.5.1", T3I.a4, T3.a4), C("3.5.2", T3I.ef, T3.ef), C("3.5.3", T3I.m4, T3.m4), C("3.5.4", T3I.w4, T3.w4),
  C("3.6.1", T3I.mp, T3.mp), C("3.6.2", T3I.cp, T3.cp), C("3.6.3", T3I.pr, T3.pr),
  C("3.7.1", T3I.cs, T3.cs), C("3.7.2", T3I.cw, T3.cw),
  C("3.8.1", T3I.ms, T3.ms),
];
