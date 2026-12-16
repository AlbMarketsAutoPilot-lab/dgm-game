// Math mode M9, Grade 4 Topic 7
// ==== Topic 7: Factors and Multiples. Grade 3 knows the facts to 10 × 10, the words factor and product, missing
// factors in the facts, arrays read by rows and columns, and odd and even products. Topic 7 goes further (Common Core
// 4.OA.B.4, numbers from 1 to 100): factor pairs from arrays, tiles and equations (a factor of the number, not of a
// near product; an addend is not a factor); choosing factors by dividing (yes with the quotient, no with the remainder,
// a factor never greater than the number, the factors greater than 10, lists of factors only), equal rows with none
// left over; numbers with a given product (the other factor, two or three numbers, a product with a sum or a
// difference given too, a story with limits); all the factor pairs of a number (how many pairs, how many factors, the
// missing pair, the full list, which number has the most pairs); prime and composite numbers to 100 (which is prime,
// which is composite, 1 is neither, why with an equation, how many primes in a ten, "it is odd so it is prime");
// multiples of a number to 10 (which is a multiple, the nth multiple, which is not, a multiple of both, how many to a
// limit, factor or multiple). No measurement units, so no Metric and US versions; the dot array (`darray`) of Topic 5
// shows a factor pair. The wrong answers are the slips: the product for a factor, a sum for a product, a pair turned
// round counted twice, 1 and the number forgotten, odd taken for prime, a factor taken for a multiple, one too many. ====
import { ex, type GkChapter, int, pick, shuffled } from "../gk";
import type { IntroPart, Question } from "../course";
import { textQ } from "../g1";
import type { CountPic } from "../../render/art-count";
import { type Cand, C, D, type Gen, nqC, Q6, re, type TCand, who, X } from "./shared";

const M = "−";
const I = (heading: string, text: string, e: string): IntroPart[] => [{ heading, text }, ex(e)];

// ---- the introductions never answer: no question shows a sum, difference, product or quotient written in one ----
const BAN: string[] = [];
const esc = (e: string) => e.replace(/[+]/g, "\\+");
const hit = (q: Question) => BAN.some((e) => new RegExp(`(?:^|[^\\d])${esc(e)}(?!\\d)`).test(q.question) || new RegExp(`^${esc(e)}(?!\\d)`).test(q.answer));
const G = (g: Gen): Gen => (rnd, level) => re(() => { const q = g(rnd, level); return hit(q) ? undefined : q; });
const Q = (...f: Gen[]) => Q6(...f.map(G));

// ---- numbers ----
const divs = (n: number) => { const l: number[] = []; for (let d = 1; d <= n; d++) if (n % d === 0) l.push(d); return l; };
/** The factor pairs of n, the smaller factor first: 24 → [1, 24], [2, 12], [3, 8], [4, 6]. */
const pairsOf = (n: number) => divs(n).filter((d) => d * d <= n).map((d): [number, number] => [d, n / d]);
const isPrime = (n: number) => n > 1 && divs(n).length === 2;
const pr = (a: number, b: number) => `${a} and ${b}`;
const tx = (a: number, b: number) => `${a} ${X} ${b}`;
const list = (l: (number | string)[]) => (l.length === 1 ? String(l[0]) : `${l.slice(0, -1).join(", ")} and ${l[l.length - 1]}`);
/** "78 ÷ 6 = 13 R 0" is never written: a remainder only when there is one. */
const dv = (n: number, d: number) => `${n} ${D} ${d} = ${Math.floor(n / d)}${n % d ? ` R ${n % d}` : ""}`;
const notF = (n: number, x: number, w: string): TCand => [String(x), `${dv(n, x)}: there is a remainder, so ${x} is not a factor of ${n}. ${w}`];
const pairs = (n: number) => pairsOf(n).map(([a, b]) => tx(a, b)).join(", ");
const darr = (rows: number, cols: number): CountPic => ({ kind: "darray", rows, cols });
const ORD = (k: number) => `${k}${k % 10 === 1 && k !== 11 ? "st" : k % 10 === 2 && k !== 12 ? "nd" : k % 10 === 3 && k !== 13 ? "rd" : "th"}`;
/** Three wrong numbers from a list of tries, in order, none twice. */
const three = (l: TCand[]) => { const seen = new Set<string>(), out: TCand[] = []; for (const c of l) if (!seen.has(c[0])) { seen.add(c[0]); out.push(c); } return out.length >= 3 ? out : undefined; };

// ---- 7-1: understand factors and factor pairs ----
/** "Which factor pair of 24 does the array show?" (4 rows of 6 dots) */
const fpArr: Gen = (rnd, level) => {
  const r = int(rnd, 2, 5), c = int(rnd, r + 1, 9), N = r * c, w = `The array has ${r} rows of ${c} dots: ${tx(r, c)} = ${N}, so ${r} and ${c} are a factor pair of ${N}.`;
  return textQ(level, `Which factor pair of ${N} does the array show?`, pr(r, c), [
    [pr(r, N), `${N} is the product, all the dots together. ${w}`],
    [pr(r + 1, c), `${tx(r + 1, c)} = ${(r + 1) * c}, not ${N}: count the rows again. ${w}`],
    [pr(r, c + 1), `${tx(r, c + 1)} = ${r * (c + 1)}, not ${N}: count the dots in a row again. ${w}`],
  ], `${pr(r, c)}. ${w}`, { pic: darr(r, c) });
};
/** "4 and ___ are a factor pair of 36. What number goes in the blank?" */
const fpMiss: Gen = (rnd, level) => {
  const a = int(rnd, 2, 6), b = int(rnd, 7, 12), N = a * b, w = `${N} ${D} ${a} = ${b}, because ${tx(a, b)} = ${N}.`;
  return nqC(level, `${a} and ___ are a factor pair of ${N}. What number goes in the blank?`, b, [[N - a, `${a} + ${N - a} = ${N} is a sum; factors are multiplied. ${w}`], [N, `${N} is the product, not a factor. ${w}`]], w, 1);
};
/** "Ana lays 84 square tiles in a rectangle with 6 equal rows. How many tiles are in each row?" */
const fpTiles: Gen = (rnd, level) => {
  const [r, c] = re((): number[] | undefined => { const x = [int(rnd, 3, 8), int(rnd, 11, 19)]; return x[0] * x[1] <= 100 ? x : undefined; }), N = r * c;
  const w = `${N} ${D} ${r} = ${c}, because ${tx(r, c)} = ${N}: ${r} and ${c} are a factor pair of ${N}.`;
  return nqC(level, `${who(rnd)} lays ${N} square tiles in a rectangle with ${r} equal rows. How many tiles are in each row?`, c, [[N - r, `Equal rows means divide, not take away ${r}. ${w}`], [r, `${r} is the number of rows. ${w}`]], w, 1);
};
/** "Which equation shows that 7 is a factor of 91?" */
const fpShow: Gen = (rnd, level) => {
  const [a, b] = re((): number[] | undefined => { const x = [int(rnd, 3, 9), int(rnd, 7, 16)]; return x[0] * x[1] <= 100 && x[0] * x[1] >= 40 ? x : undefined; }), N = a * b;
  const w = `${tx(a, b)} = ${N}: ${a} times a whole number is ${N}, so ${a} is a factor of ${N}.`;
  return textQ(level, `Which equation shows that ${a} is a factor of ${N}?`, `${tx(a, b)} = ${N}`, [
    [`${a} + ${N - a} = ${N}`, `That is a sum: ${a} is an addend there, not a factor. ${w}`],
    [`${tx(a, b - 1)} = ${a * (b - 1)}`, `That shows ${a} is a factor of ${a * (b - 1)}, not of ${N}. ${w}`],
    [`${N} ${M} ${a} = ${N - a}`, `That takes ${a} away; factors are multiplied. ${w}`],
  ], `${tx(a, b)} = ${N}. ${w}`);
};
/** "Which is a factor pair of 72?" */
const fpPair: Gen = (rnd, level) => {
  const [N, a, b] = re((): number[] | undefined => { const n = int(rnd, 48, 100), l = pairsOf(n).filter(([x, y]) => x >= 3 && x < y); return l.length ? [n, ...pick(rnd, l)] : undefined; });
  const w = `${tx(a, b)} = ${N}, so ${a} and ${b} are a factor pair of ${N}.`;
  return textQ(level, `Which is a factor pair of ${N}?`, pr(a, b), [
    [pr(a, N - a), `${a} + ${N - a} = ${N} is a sum, not a product. ${w}`],
    [pr(a + 1, b), `${tx(a + 1, b)} = ${(a + 1) * b}, not ${N}. ${w}`],
    [pr(a, b + 1), `${tx(a, b + 1)} = ${a * (b + 1)}, not ${N}. ${w}`],
  ], `${pr(a, b)}. ${w}`);
};
/** "Which is NOT a factor pair of 60?" */
const fpNot: Gen = (rnd, level) => {
  const N = re(() => { const n = int(rnd, 40, 100); return pairsOf(n).length >= 4 ? n : undefined; }), l = shuffled(rnd, pairsOf(N)).slice(0, 4);
  const [x, y] = l[3], [fa, fb] = pick(rnd, [[x, y + 1], [x + 1, y]]), w = `${tx(fa, fb)} = ${fa * fb}, not ${N}, so ${fa} and ${fb} are not a factor pair of ${N}.`;
  return textQ(level, `Which is NOT a factor pair of ${N}?`, pr(fa, fb), l.slice(0, 3).map(([p, q]): TCand => [pr(p, q), `${tx(p, q)} = ${N}, so it is a factor pair. ${w}`]), `${pr(fa, fb)}. ${w}`);
};

// ---- 7-2: choose factors of a given number ----
/** "Which number is a factor of 42?" */
const cfWhich: Gen = (rnd, level) => re(() => {
  const N = int(rnd, 20, 48), l = divs(N).filter((d) => d > 2 && d < N && d <= 12);
  if (!l.length) return undefined;
  const f = pick(rnd, l), w = `${N} ${D} ${f} = ${N / f}, so ${tx(f, N / f)} = ${N} and ${f} is a factor of ${N}.`;
  const c = three([[String(2 * N), `${2 * N} is a multiple of ${N}, not a factor: a factor is never greater than the number. ${w}`],
    ...[f + 1, f - 1, f + 2, f - 2, f + 3].filter((x) => x > 1 && N % x !== 0).map((x) => notF(N, x, w))]);
  return c && textQ(level, `Which number is a factor of ${N}?`, String(f), c, `${f}. ${w}`);
});
/** "Which number is NOT a factor of 48?" */
const cfNot: Gen = (rnd, level) => re(() => {
  const N = int(rnd, 24, 60), l = divs(N).filter((d) => d > 1 && d < N), x = int(rnd, 3, 15);
  if (l.length < 4 || N % x === 0) return undefined;
  const w = `${dv(N, x)}: there is a remainder, so ${x} is not a factor of ${N}.`;
  return textQ(level, `Which number is NOT a factor of ${N}?`, String(x), shuffled(rnd, l).slice(0, 3).map((f): TCand => [String(f), `${N} ${D} ${f} = ${N / f} with no remainder, so ${f} is a factor. ${w}`]), `${x}. ${w}`);
});
/** "Is 6 a factor of 78? Divide to find out." */
const cfDiv: Gen = (rnd, level) => {
  const d = int(rnd, 3, 9), N = re(() => { const n = int(rnd, Math.max(50, 10 * d + 1), 99); return (rnd() < 0.5) === (n % d === 0) ? n : undefined; }), q = Math.floor(N / d), r = N % d;
  const yes = (k: number) => `Yes: ${N} ${D} ${d} = ${k}`, no = (k: number, m: number) => `No: ${N} ${D} ${d} = ${k} R ${m}`;
  if (!r) {
    const w = `${tx(d, q)} = ${N} with no remainder, so ${d} is a factor of ${N}.`;
    return textQ(level, `Is ${d} a factor of ${N}? Divide to find out.`, yes(q), [
      [yes(q + 1), `${tx(d, q + 1)} = ${d * (q + 1)}, not ${N}. ${w}`],
      [no(q - 1, d), `A remainder of ${d} makes one more group of ${d}: nothing is left over. ${w}`],
      [no(q, 1), `${tx(d, q)} = ${N}, so nothing is left over. ${w}`],
    ], `${yes(q)}. ${w}`);
  }
  const w = `${tx(d, q)} = ${d * q} and ${N} ${M} ${d * q} = ${r}: ${N} ${D} ${d} = ${q} R ${r}, so ${d} is not a factor of ${N}.`;
  return textQ(level, `Is ${d} a factor of ${N}? Divide to find out.`, no(q, r), [
    [yes(q), `${tx(d, q)} = ${d * q}, not ${N}: ${r} is left over. ${w}`],
    [yes(q + 1), `${tx(d, q + 1)} = ${d * (q + 1)}, more than ${N}. ${w}`],
    [r + d < 10 ? no(q - 1, r + d) : no(q, r === 1 ? 2 : r - 1), r + d < 10 ? `A remainder must be less than ${d}: one more group of ${d} fits. ${w}` : `Check: ${tx(d, q)} = ${d * q}, so ${r} is left over. ${w}`],
  ], `${no(q, r)}. ${w}`);
};
/** "Ben has 72 stickers to put in equal rows, with none left over. How many rows could Ben make?" */
const cfRows: Gen = (rnd, level) => re(() => {
  const f = int(rnd, 3, 9), N = f * int(rnd, Math.ceil(40 / f), Math.floor(96 / f)), n = who(rnd), t = pick(rnd, ["stickers", "stamps", "photos", "cards"]);
  const w = `${N} ${D} ${f} = ${N / f}: ${f} rows of ${N / f} ${t}, none left over, because ${f} is a factor of ${N}.`;
  const c = three([f + 1, f - 1, f + 2, f - 2, f + 3, f + 4, f - 3].filter((x) => x > 1 && x <= 12 && N % x !== 0).map((x): TCand => [String(x), `${dv(N, x)}: ${N % x} would be left over. ${w}`]));
  return c && textQ(level, `${n} has ${N} ${t} to put in equal rows, with none left over. How many rows could ${n} make?`, String(f), c, `${f}. ${w}`);
});
/** "Which number greater than 10 is a factor of 78?" */
const cfBig: Gen = (rnd, level) => re(() => {
  const N = int(rnd, 60, 100), l = divs(N).filter((d) => d > 10 && d < N);
  if (!l.length) return undefined;
  const f = pick(rnd, l), w = `${tx(f, N / f)} = ${N}, so ${f} is a factor of ${N}.`;
  const c = three([f + 1, f - 1, f + 2, f - 2, f + 3, f - 3, f + 4].filter((x) => x > 10 && x < N && N % x !== 0).map((x) => notF(N, x, w)));
  return c && textQ(level, `Which number greater than 10 is a factor of ${N}?`, String(f), c, `${f}. ${w}`);
});
/** "Which list shows only factors of 84?" */
const cfList: Gen = (rnd, level) => re(() => {
  const N = int(rnd, 60, 100), l = divs(N).filter((d) => d > 1 && d < N);
  if (l.length < 6) return undefined;
  const right = shuffled(rnd, l).slice(0, 3).sort((a, b) => a - b), w = `${list(right.map((f) => `${N} ${D} ${f} = ${N / f}`))}: no remainder, so ${list(right)} are all factors of ${N}.`;
  const c: TCand[] = [];
  for (let i = 0; i < 3; i++) {
    const tries = [-1, 1, -2, 2, 3, -3, 4, 5].map((k) => right[i] + k).filter((v) => v > 1 && N % v !== 0);
    if (!tries.length) return undefined;
    const x = pick(rnd, tries.slice(0, 3));
    const o = right.map((v, j) => (j === i ? x : v)).sort((a, b) => a - b);
    c.push([list(o), `${x} is not a factor: ${dv(N, x)}. ${w}`]);
  }
  const t = three(c);
  return t && textQ(level, `Which list shows only factors of ${N}?`, list(right), t, `${list(right)}. ${w}`);
});

// ---- 7-2 also: choose numbers with a particular product ----
/** "Two numbers have a product of 75. One of them is 5. What is the other number?" */
const cpOther: Gen = (rnd, level) => {
  const [a, b] = re((): number[] | undefined => { const x = [int(rnd, 2, 6), int(rnd, 13, 19)]; return x[0] * x[1] <= 100 ? x : undefined; }), N = a * b, w = `${N} ${D} ${a} = ${b}, because ${tx(a, b)} = ${N}.`;
  return nqC(level, `Two numbers have a product of ${N}. One of them is ${a}. What is the other number?`, b, [[N - a, `That takes ${a} away; for a product, divide. ${w}`], [N + a, `That adds ${a}; for a product, divide. ${w}`]], w, 1);
};
/** "Which two numbers have a product of 36?" */
const cpWhich: Gen = (rnd, level) => re(() => {
  const N = int(rnd, 20, 48), l = pairsOf(N).filter(([x, y]) => x >= 2 && x < y);
  if (!l.length) return undefined;
  const [a, b] = pick(rnd, l), w = `${tx(a, b)} = ${N}, so ${a} and ${b} have a product of ${N}.`;
  const c = three([[pr(a, N - a), `${a} + ${N - a} = ${N} is a sum, not a product. ${w}`], [pr(a + 1, b), `${tx(a + 1, b)} = ${(a + 1) * b}, not ${N}. ${w}`], [pr(a, b + 1), `${tx(a, b + 1)} = ${a * (b + 1)}, not ${N}. ${w}`]]);
  return c && textQ(level, `Which two numbers have a product of ${N}?`, pr(a, b), c, `${pr(a, b)}. ${w}`);
});
/** "Which three numbers have a product of 60?" */
const cpThree: Gen = (rnd, level) => re(() => {
  const t = [int(rnd, 2, 5), int(rnd, 2, 6), int(rnd, 3, 7)].sort((x, y) => x - y), [a, b, c] = t, N = a * b * c;
  if (N < 24 || N > 100) return undefined;
  const w = `${tx(a, b)} = ${a * b} and ${tx(a * b, c)} = ${N}, so ${list(t)} have a product of ${N}.`;
  const s = N - a - b, o = (l: number[]) => list([...l].sort((x, y) => x - y));
  const cs = three([
    [o([a, b, c + 1]), `${tx(a * b, c + 1)} = ${a * b * (c + 1)}, not ${N}. ${w}`],
    [o([a, b, s]), `${a} + ${b} + ${s} = ${N} is a sum, not a product. ${w}`],
    [o([a + 1, b, c]), `${tx((a + 1) * b, c)} = ${(a + 1) * b * c}, not ${N}. ${w}`],
    [o([a, b + 1, c]), `${tx(a * (b + 1), c)} = ${a * (b + 1) * c}, not ${N}. ${w}`],
  ].filter(([x]) => x !== list(t)) as TCand[]);
  return cs && textQ(level, `Which three numbers have a product of ${N}?`, list(t), cs, `${list(t)}. ${w}`);
});
/** "Two numbers have a product of 48 and a sum of 14. What are the two numbers?" */
const cpSum: Gen = (rnd, level) => re(() => {
  const N = int(rnd, 24, 72), l = pairsOf(N).filter(([x, y]) => x < y);
  if (l.length < 3) return undefined;
  const [a, b] = pick(rnd, l.filter(([x]) => x >= 2)), S = a + b, w = `${tx(a, b)} = ${N} and ${a} + ${b} = ${S}.`;
  const c = three([...shuffled(rnd, l.filter(([x]) => x !== a)).slice(0, 2).map(([x, y]): TCand => [pr(x, y), `${tx(x, y)} = ${N}, but ${x} + ${y} = ${x + y}, not ${S}. ${w}`]),
    [pr(a - 1, b + 1), `${a - 1} + ${b + 1} = ${S}, but ${tx(a - 1, b + 1)} = ${(a - 1) * (b + 1)}, not ${N}. ${w}`]]);
  return c && textQ(level, `Two numbers have a product of ${N} and a sum of ${S}. What are the two numbers?`, pr(a, b), c, `${pr(a, b)}. ${w}`);
});
/** "Two numbers have a product of 72. One number is 1 more than the other. What is the smaller number?" */
const cpDiff: Gen = (rnd, level) => re(() => {
  const N = int(rnd, 40, 100), l = pairsOf(N).filter(([x, y]) => x >= 3 && x < y && y - x <= 15);
  if (!l.length) return undefined;
  const [a, b] = pick(rnd, l), k = b - a, w = `${tx(a, b)} = ${N} and ${b} ${M} ${a} = ${k}, so the numbers are ${a} and ${b}.`;
  const other = pairsOf(N).filter(([x]) => x !== a && x >= 2).map(([x, y]): Cand => [x, `${tx(x, y)} = ${N}, but ${y} ${M} ${x} = ${y - x}, not ${k}. ${w}`]);
  return nqC(level, `Two numbers have a product of ${N}. One number is ${k} more than the other. What is the smaller number?`, a, [[b, `${b} is the larger number. ${w}`], ...other], w, 1);
});
/** "Kai plants 84 trees in equal rows. Each row has more than 10 and fewer than 13 trees. How many trees could be in each row?" */
const cpRows: Gen = (rnd, level) => re(() => {
  const N = int(rnd, 48, 100), fs = divs(N).filter((d) => d >= 5 && d <= 20);
  if (!fs.length) return undefined;
  const f = pick(rnd, fs), m = f - int(rnd, 1, 3), H = f + int(rnd, 1, 3), n = who(rnd);
  if (divs(N).filter((d) => d > m && d < H).length !== 1) return undefined;
  const w = `${f} is a factor of ${N}, more than ${m} and fewer than ${H}: ${N / f} rows of ${f} trees.`;
  const out = divs(N).filter((d) => (d <= m || d >= H) && d > 1 && d < N).map((d): TCand => [String(d), `${d} is a factor of ${N}, but it is not ${d <= m ? `more than ${m}` : `fewer than ${H}`}. ${w}`]);
  const ins = [m + 1, H - 1, m, H].filter((x) => x !== f && N % x !== 0 && x > 1).map((x): TCand => [String(x), `${dv(N, x)}: the rows would not be equal. ${w}`]);
  const c = three([...ins.slice(0, 1), ...shuffled(rnd, out).slice(0, 2), ...ins.slice(1)]);
  return c && textQ(level, `${n} plants ${N} trees in equal rows. Each row has more than ${m} and fewer than ${H} trees. How many trees could be in each row?`, String(f), c, `${f}. ${w}`);
});

// ---- 7-3: find all the factor pairs of a number ----
/** "How many factor pairs does 36 have?" */
const apCount: Gen = (rnd, level) => {
  const N = re(() => { const n = int(rnd, 12, 40); return pairsOf(n).length >= 3 ? n : undefined; }), P = pairsOf(N).length, F = divs(N).length;
  const w = `The factor pairs of ${N}: ${pairs(N)}. That is ${P}.`;
  return nqC(level, `How many factor pairs does ${N} have?`, P, [[F, `${F} is the number of factors; a pair has two factors. ${w}`], [P - 1, `${tx(1, N)} is a factor pair too. ${w}`]], w, 1);
};
/** "36 has 5 factor pairs. Four are 1 × 36, 2 × 18, 4 × 9 and 6 × 6. Which factor pair is missing?" */
const apMiss: Gen = (rnd, level) => re(() => {
  const N = int(rnd, 24, 60), l = pairsOf(N);
  if (l.length < 4) return undefined;
  const i = int(rnd, 1, l.length - 1), [a, b] = l[i], shown = l.filter((_, j) => j !== i), w = `${tx(a, b)} = ${N}: the factor pairs of ${N} are ${pairs(N)}.`;
  const [p, q] = pick(rnd, shown);
  const c = three([[tx(p, q), `${tx(p, q)} is already in the list. ${w}`], [tx(a, b + 1), `${tx(a, b + 1)} = ${a * (b + 1)}, not ${N}. ${w}`], [tx(a + 1, b), `${tx(a + 1, b)} = ${(a + 1) * b}, not ${N}. ${w}`], [tx(a - 1, b), `${tx(a - 1, b)} = ${(a - 1) * b}, not ${N}. ${w}`]]);
  return c && textQ(level, `${N} has ${l.length} factor pairs. ${shown.length === 3 ? "Three" : shown.length === 4 ? "Four" : "Five"} are ${list(shown.map(([x, y]) => tx(x, y)))}. Which factor pair is missing?`, tx(a, b), c, `${tx(a, b)}. ${w}`);
});
/** "Which list shows all the factor pairs of 40?" (`lo`-`hi`, at most 5 pairs, so an option stays short) */
const apAll = (lo: number, hi: number): Gen => (rnd, level) => re(() => {
  const N = int(rnd, lo, hi), l = pairsOf(N);
  if (l.length < 3 || l.length > 5) return undefined;
  const s = (x: [number, number][]) => x.map(([p, q]) => tx(p, q)).join(", "), w = `The factor pairs of ${N} are ${pairs(N)}: try 1, 2, 3 and so on until the pairs repeat.`;
  const i = int(rnd, 1, l.length - 1), [a, b] = l[i], j = int(rnd, 1, l.length - 1), [x, y] = l[j];
  const c = three([
    [s(l.slice(1)), `${tx(1, N)} is a factor pair too. ${w}`],
    [s(l.filter((_, k) => k !== i)), `${tx(a, b)} = ${N} is missing. ${w}`],
    [s(l.map((v, k): [number, number] => (k === j ? [x, y + 1] : v))), `${tx(x, y + 1)} = ${x * (y + 1)}, not ${N}. ${w}`],
  ]);
  return c && textQ(level, `Which list shows all the factor pairs of ${N}?`, s(l), c, `${s(l)}. ${w}`);
});
/** "How many factors does 64 have?" */
const apFactors: Gen = (rnd, level) => {
  const N = re(() => { const n = int(rnd, 30, 100); return pairsOf(n).length >= 3 ? n : undefined; }), F = divs(N).length, P = pairsOf(N).length, sq = Number.isInteger(Math.sqrt(N));
  const w = `The factors of ${N} are ${list(divs(N))}. That is ${F}.`;
  return nqC(level, `How many factors does ${N} have?`, F, [
    [P, `${P} is the number of factor pairs; each pair has two factors. ${w}`],
    [F - 2, `1 and ${N} are factors too. ${w}`],
    ...(sq ? [[F + 1, `${Math.sqrt(N)} is in the pair ${tx(Math.sqrt(N), Math.sqrt(N))}, but it counts once. ${w}`] as Cand] : []),
  ], w, 1);
};
/** "Which number has the most factor pairs?" */
const apMost: Gen = (rnd, level) => re(() => {
  const N = pick(rnd, [48, 60, 72, 80, 84, 90, 96]), P = pairsOf(N).length;
  const o = shuffled(rnd, [-7, -5, -4, -3, -2, -1, 1, 2, 3, 4, 5, 7].map((k) => N + k).filter((x) => x <= 100 && pairsOf(x).length < P)).slice(0, 3);
  if (o.length < 3) return undefined;
  const w = `${N} has ${P} factor pairs: ${pairs(N)}.`;
  return textQ(level, "Which number has the most factor pairs?", String(N), o.map((x): TCand => [String(x), `${x} has ${pairsOf(x).length} factor pair${pairsOf(x).length > 1 ? "s" : ""}: ${pairs(x)}. ${w}`]), `${N}. ${w}`);
});

// ---- 7-4: prime and composite numbers up to 100 ----
const PRIMES = Array.from({ length: 100 }, (_, i) => i + 1).filter(isPrime);
/** The smallest factor pair of a composite number other than 1 and itself: 91 → 7 × 13. */
const split = (n: number) => { const a = divs(n)[1]; return [a, n / a]; };
const comp = (n: number, w: string): TCand => { const [a, b] = split(n); return [String(n), `${n} = ${tx(a, b)}, so ${n} has more factors than 1 and ${n}: it is composite. ${w}`]; };
/** "Which number is prime?" (`lo`-`hi`; the wrong ones are odd composite numbers near it) */
const pcPrime = (lo: number, hi: number): Gen => (rnd, level) => re(() => {
  const p = pick(rnd, PRIMES.filter((x) => x >= lo && x <= hi)), w = `The only factors of ${p} are 1 and ${p}, so ${p} is prime.`;
  const near = Array.from({ length: 21 }, (_, i) => p - 10 + i).filter((x) => x > 8 && x % 2 && !isPrime(x) && x <= 99);
  if (near.length < 3) return undefined;
  return textQ(level, "Which number is prime?", String(p), shuffled(rnd, near).slice(0, 3).map((x) => comp(x, w)), `${p}. ${w}`);
});
/** "Which number is composite?" (1 is neither) */
const pcComp: Gen = (rnd, level) => re(() => {
  const c = pick(rnd, [9, 15, 21, 25, 27, 33, 35, 39, 45, 49]), [a, b] = split(c), w = `${c} = ${tx(a, b)}, so it has more than two factors: it is composite.`;
  const pp = shuffled(rnd, PRIMES.filter((x) => x > 2 && Math.abs(x - c) <= 12)).map((x): TCand => [String(x), `The only factors of ${x} are 1 and ${x}: it is prime. ${w}`]);
  const one: TCand = ["1", `1 has only one factor, so it is neither prime nor composite. ${w}`];
  const l = rnd() < 0.4 ? [one, ...pp] : pp;
  return l.length >= 3 ? textQ(level, "Which number is composite?", String(c), l.slice(0, 3), `${c}. ${w}`) : undefined;
});
/** "Is 91 prime or composite?" */
const pcIs: Gen = (rnd, level) => {
  const N = re(() => { const n = int(rnd, 51, 99); return n % 2 && n % 5 ? n : undefined; }), P = `Prime: its only factors are 1 and ${N}`, Ne = "Neither prime nor composite";
  const fake = (a: number) => { const b = Math.floor(N / a) * a === N ? N / a + 1 : Math.round(N / a); return [a, b]; };
  const cp = (a: number, b: number) => `Composite: ${N} = ${tx(a, b)}`;
  const neither = `Only 1 is neither prime nor composite; ${N} has at least two factors.`;
  if (isPrime(N)) {
    const w = `No number but 1 and ${N} divides ${N}, so ${N} is prime.`, [a, b] = fake(3), [c, d] = fake(7);
    return textQ(level, `Is ${N} prime or composite?`, P, [[cp(a, b), `${tx(a, b)} = ${a * b}, not ${N}. ${w}`], [cp(c, d), `${tx(c, d)} = ${c * d}, not ${N}. ${w}`], [Ne, `${neither} ${w}`]], `${P}. ${w}`);
  }
  const [a, b] = split(N), w = `${tx(a, b)} = ${N}, so ${N} has more factors than 1 and ${N}: it is composite.`;
  return textQ(level, `Is ${N} prime or composite?`, cp(a, b), [[P, `${a} is a factor of ${N} too. ${w}`], [cp(a, b + 1), `${tx(a, b + 1)} = ${a * (b + 1)}, not ${N}. ${w}`], [Ne, `${neither} ${w}`]], `${cp(a, b)}. ${w}`);
};
/** "How many prime numbers are there from 40 to 49?" */
const pcCount: Gen = (rnd, level) => {
  const t = int(rnd, 2, 9) * 10, l = PRIMES.filter((x) => x >= t && x <= t + 9), odd = Array.from({ length: 5 }, (_, i) => t + 1 + 2 * i), fake = odd.filter((x) => !isPrime(x) && x % 5);
  const w = `The prime numbers from ${t} to ${t + 9} are ${list(l)}. That is ${l.length}.`, f = fake.length ? fake[fake.length - 1] : t + 9, [a, b] = split(f);
  return nqC(level, `How many prime numbers are there from ${t} to ${t + 9}?`, l.length, [[5, `There are 5 odd numbers, but not every odd number is prime. ${w}`], [l.length + 1, `${f} = ${tx(a, b)} is composite. ${w}`]], w, 1);
};
/** "Lea says 87 is prime because it is odd. Which is true?" */
const pcWhy: Gen = (rnd, level) => {
  const N = pick(rnd, Array.from({ length: 49 }, (_, i) => 51 + 2 * i).filter((x) => !isPrime(x) && x <= 99)), [a, b] = split(N);
  const w = `${tx(a, b)} = ${N}, so ${N} is composite. Odd numbers can be composite.`;
  return textQ(level, `${who(rnd)} says ${N} is prime because it is odd. Which is true?`, `${N} is composite: ${N} = ${tx(a, b)}`, [
    [`${N} is prime: odd numbers are prime`, `Some odd numbers are not prime: ${N} = ${tx(a, b)}. ${w}`],
    [`${N} is prime: no 1-digit number divides it`, `${a} is a 1-digit number, and ${N} ${D} ${a} = ${b}. ${w}`],
    [`${N} is composite: ${N} = ${tx(a, b + 1)}`, `${tx(a, b + 1)} = ${a * (b + 1)}, not ${N}. ${w}`],
  ], `${N} is composite: ${N} = ${tx(a, b)}. ${w}`);
};

// ---- 7-5: multiples of a given number up to 10 ----
/** "Which number is a multiple of 6?" */
const muWhich: Gen = (rnd, level) => re(() => {
  const d = int(rnd, 3, 9), k = int(rnd, 4, 9), m = d * k, w = `${tx(d, k)} = ${m}, so ${m} is a multiple of ${d}.`;
  const nm = (x: number): TCand => [String(x), `${dv(x, d)}: ${x} is not in the ${d}s, so it is not a multiple of ${d}. ${w}`];
  const f = divs(d).filter((x) => x > 1 && x < d), c: TCand[] = [];
  if (f.length) c.push([String(f[0]), `${f[0]} is a factor of ${d}, not a multiple: the multiples of ${d} are ${d}, ${2 * d}, ${3 * d} and so on. ${w}`]);
  if (((d + 1) * k) % d && (d + 1) * k <= 100) c.push([String((d + 1) * k), `${(d + 1) * k} is a multiple of ${d + 1}, not of ${d}: ${dv((d + 1) * k, d)}. ${w}`]);
  const l = three([...c, ...[m + 1, m - 1, m + 2].map(nm)]);
  return l && textQ(level, `Which number is a multiple of ${d}?`, String(m), l, `${m}. ${w}`);
});
/** "The multiples of 7 start 7, 14, 21. What is the 9th multiple of 7?" */
const muNth: Gen = (rnd, level) => {
  const [d, k] = re((): number[] | undefined => { const x = [int(rnd, 3, 9), int(rnd, 6, 12)]; return x[0] * x[1] <= 100 ? x : undefined; }), w = `The ${ORD(k)} multiple of ${d} is ${tx(k, d)} = ${k * d}.`;
  return nqC(level, `The multiples of ${d} start ${d}, ${2 * d}, ${3 * d}. What is the ${ORD(k)} multiple of ${d}?`, k * d, [[(k - 1) * d, `That is the ${ORD(k - 1)} multiple; ${d} is the 1st. ${w}`], [d + k, `${d} + ${k} adds; multiply instead. ${w}`]], w, d);
};
/** "Which number is NOT a multiple of 8?" */
const muNot: Gen = (rnd, level) => re(() => {
  const d = int(rnd, 3, 9), ks = shuffled(rnd, Array.from({ length: 12 }, (_, i) => i + 1).filter((k) => d * k >= 30 && d * k <= 99)).slice(0, 4);
  if (ks.length < 4) return undefined;
  const x = d * ks[3] + pick(rnd, [-2, -1, 1, 2]), w = `${dv(x, d)}: there is a remainder, so ${x} is not a multiple of ${d}.`;
  if (x > 99) return undefined;
  return textQ(level, `Which number is NOT a multiple of ${d}?`, String(x), ks.slice(0, 3).map((k): TCand => [String(d * k), `${tx(d, k)} = ${d * k}: it is a multiple of ${d}. ${w}`]), `${x}. ${w}`);
});
/** "Which number is a multiple of both 4 and 6?" */
const muBoth: Gen = (rnd, level) => re(() => {
  const a = int(rnd, 2, 6), b = int(rnd, a + 1, 9), L = (() => { let x = b; while (x % a) x += b; return x; })();
  if (L === b || L > 50) return undefined;
  const m = L * int(rnd, 1, Math.floor(99 / L)), w = `${m} ${D} ${a} = ${m / a} and ${m} ${D} ${b} = ${m / b}: ${m} is a multiple of both ${a} and ${b}.`;
  const onlyA = re(() => { const x = a * int(rnd, 3, Math.floor(99 / a)); return x % b ? x : undefined; }), onlyB = re(() => { const x = b * int(rnd, 2, Math.floor(99 / b)); return x % a ? x : undefined; });
  const nb = re(() => { const x = int(rnd, 12, 99); return x % a && x % b ? x : undefined; });
  return textQ(level, `Which number is a multiple of both ${a} and ${b}?`, String(m), [
    [String(onlyA), `${onlyA} is a multiple of ${a}, but not of ${b}: ${dv(onlyA, b)}. ${w}`],
    [String(onlyB), `${onlyB} is a multiple of ${b}, but not of ${a}: ${dv(onlyB, a)}. ${w}`],
    [String(nb), `${nb} is a multiple of neither: ${dv(nb, a)} and ${dv(nb, b)}. ${w}`],
  ], `${m}. ${w}`);
});
/** "How many multiples of 7 are there from 1 to 80?" */
const muCount: Gen = (rnd, level) => {
  const d = int(rnd, 3, 9), L = re(() => { const x = int(rnd, 50, 100); return x % d ? x : undefined; }), n = Math.floor(L / d);
  const w = `${tx(d, n)} = ${d * n} is the last multiple of ${d} up to ${L}, so there are ${n}: ${tx(d, 1)} to ${tx(d, n)}.`;
  return nqC(level, `How many multiples of ${d} are there from 1 to ${L}?`, n, [[n + 1, `${tx(d, n + 1)} = ${d * (n + 1)} is more than ${L}. ${w}`], [n - 1, `${d} itself is the 1st multiple; count it too. ${w}`]], w, 1);
};
/** "Which sentence is true?" (multiple or factor) */
const muTrue: Gen = (rnd, level) => re(() => {
  const d = int(rnd, 3, 9), k = int(rnd, 6, 12), m = d * k;
  if (m > 100) return undefined;
  const e = shuffled(rnd, [3, 4, 5, 6, 7, 8, 9].filter((x) => x !== d && m % x))[0];
  if (e === undefined) return undefined;
  const w = `${tx(d, k)} = ${m}, so ${m} is a multiple of ${d}, and ${d} is a factor of ${m}.`;
  return textQ(level, "Which sentence is true?", `${m} is a multiple of ${d}`, [
    [`${d} is a multiple of ${m}`, `${d} is less than ${m}: ${d} is a factor of ${m}. ${w}`],
    [`${m} is a factor of ${d}`, `${m} is greater than ${d}, so it cannot be a factor of ${d}. ${w}`],
    [`${m} is a multiple of ${e}`, `${dv(m, e)}: ${m} is not a multiple of ${e}. ${w}`],
  ], `${m} is a multiple of ${d}. ${w}`);
});

const T7 = {
  fp: Q(fpArr, fpMiss, fpTiles, fpShow, fpPair, fpNot),
  cf: Q(cfWhich, cfNot, cfDiv, cfRows, cfBig, cfList),
  cp: Q(cpOther, cpWhich, cpThree, cpSum, cpDiff, cpRows),
  ap: Q(apCount, apMiss, apAll(20, 60), apFactors, apAll(60, 100), apMost),
  pc: Q(pcPrime(11, 47), pcComp, pcIs, pcCount, pcPrime(53, 97), pcWhy),
  mu: Q(muWhich, muNth, muNot, muBoth, muCount, muTrue),
};

const T7I = {
  fp: I("Factors and factor pairs", "Numbers that are multiplied are factors, and the answer is the product. 5 × 24 = 120, so 5 and 24 are factors of 120: together they are a factor pair of 120. An array of 5 rows of 24 dots shows that pair: rows times dots in a row. To find the other factor of a pair, divide: 120 ÷ 5 = 24. To check a pair, multiply the two numbers: if the product is the number, they are a factor pair. A sum is not a factor pair: 5 + 115 makes 120, but 5 × 115 is far more. An equation like 5 × 24 = 120 shows that 5 is a factor of 120.", "Are 6 and 20 a factor pair of 120? 6 × 20 = 120, so yes."),
  cf: I("Choose factors", "A factor of a number divides it with no remainder. To test a number, divide: 126 ÷ 7 = 18, so 7 is a factor of 126. 126 ÷ 4 = 31 R 2 has a remainder, so 4 is not a factor of 126. A remainder is always less than the number you divide by. A factor is never greater than the number; 252 is a multiple of 126, not a factor. Equal rows with none left over need a factor: the number of rows must divide the total. To check a list, test every number in it: one number that is not a factor makes the list wrong.", "The factors of 126 greater than 10 are 14, 18, 21, 42, 63 and 126."),
  cp: I("Numbers with a product", "Two numbers with a product of 144 are a factor pair of 144, like 9 and 16. If one number is known, divide: 144 ÷ 9 = 16. For three numbers, multiply two of them first, then the third: 2 × 6 is 12, and 12 times 12 is 144. When a sum or a difference is given too, list the factor pairs and test each one; only one pair fits both. In a story with limits, such as rows of more than 10, keep only the factors inside the limits.", "Product 144 and sum 25: 9 and 16, because 9 × 16 = 144 and 9 + 16 = 25."),
  ap: I("All factor pairs", "To find all the factor pairs of a number, try 1, 2, 3 and so on in order. Each one that divides with no remainder gives a pair: for 126, 1 × 126, 2 × 63, 3 × 42, 6 × 21, 7 × 18 and 9 × 14. Stop when the pairs start to repeat: after 9 × 14 comes 14 × 9, the same pair turned. So 126 has 6 factor pairs and 12 factors, two in each pair. A square number such as 121 has the pair 11 × 11, whose factor counts once. More factor pairs means more ways to make an array.", "The factor pairs of 108: 1 × 108, 2 × 54, 3 × 36, 4 × 27, 6 × 18 and 9 × 12."),
  pc: I("Prime and composite", "A prime number has exactly two factors: 1 and itself. 101 is prime: no number but 1 and 101 divides it. A composite number has more than two factors: 111 = 3 × 37, so 111 is composite. 1 is neither prime nor composite: it has only one factor. 2 is the only even prime; every other even number has 2 as a factor. Odd numbers are not always prime: 117 = 9 × 13. To test a number up to 100, try dividing by 2, 3, 5 and 7. To count the primes in a ten, test each odd number in it.", "103 is prime. 104 = 8 × 13 is composite."),
  mu: I("Multiples", "A multiple of a number is that number times a whole number. The multiples of 12 are 12, 24, 36, 48 and so on: 12 × 1, 12 × 2, 12 × 3, 12 × 4. The 10th multiple of 12 is 120. A number is a multiple of 12 if it divides by 12 with no remainder. A multiple of two numbers is in both lists. If 12 is a factor of 108, then 108 is a multiple of 12. To count the multiples up to a number, find the last one: 12 × 9 = 108 is the last multiple of 12 up to 110, so there are 9.", "120 is a multiple of both 8 and 12: 120 ÷ 8 = 15 and 120 ÷ 12 = 10."),
};
for (const parts_ of Object.values(T7I)) for (const p of parts_) for (const m of p.text.matchAll(/(?=(?<!\d)(\d+ [+−×÷] \d+)(?!\d))/g)) BAN.push(m[1]);

export const CHAPTERS: GkChapter[] = [
  C("7.1.1", T7I.fp, T7.fp),
  C("7.2.1", T7I.cf, T7.cf), C("7.2.2", T7I.cp, T7.cp),
  C("7.3.1", T7I.ap, T7.ap),
  C("7.4.1", T7I.pc, T7.pc),
  C("7.5.1", T7I.mu, T7.mu),
];
