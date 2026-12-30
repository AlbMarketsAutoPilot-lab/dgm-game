// Math mode M9, Grade 3 Topic 3
// ==== Topic 3: Apply Properties: Multiplication Facts for 3, 4, 6, 7, 8. Grade 2 Topic 16 writes × for equal groups up to
// 8 × 8; Grade 3 Topic 1 splits an array into two (a × c + b × c) and Topic 2 learns the facts of 0, 1, 2, 5, 9 and 10
// through their patterns. Topic 3 uses the properties to reach the harder facts (Common Core 3.OA.B.5, 3.OA.C.7, 3.OA.D.9,
// 3.OA.A.3-4, 3.OA.D.8): the distributive property with the missing factor in every place (inside parentheses, the whole
// factor, a part taken away, three parts), breaking apart a factor (5 and 2, 10 and the ones of a number from 13 to 19),
// two products with the same factor joined into one; the facts of 3 (2 groups and one more), 4 (the double of 2), 6 (5
// groups and one more, or the double of 3), 7 (5 and 2) and 8 (the double of 4) from facts already known, the next fact
// from a known one, missing factors, two-step stories; true or false sentences (one fact, both sides, comparisons with >
// and <, the order and the distributive property), sorting facts into boxes (a product, more than, from ... to, odd
// products, how many have a product), equal products (4 × 6 = 3 × 8); the associative property with three factors
// (parentheses, a 2 and a 5 made into 10 first, the missing third factor, which grouping is not equal), three-factor
// stories; and grids of squares (rows hidden under a card, one more row, the number of rows). Grade 3's own story
// sentences; the introductions use 11s, 12s, teens and numbers past 100, so no question is answered there. ====
import type { Thing } from "../../render/art-count";
import { ex, type GkChapter, int, NAMES, pick, type Rnd, shuffled, six } from "../gk";
import type { IntroPart, Level, Question } from "../course";
import { textQ } from "../g1";
import { arr, C, gp, M, nm, nq, PICT, re, X } from "./shared";

type Gen = (rnd: Rnd, level: Level) => Question;
const T = (rnd: Rnd) => pick(rnd, PICT);
const P = (t: Thing) => nm(t, 2);
const who = (rnd: Rnd) => pick(rnd, NAMES);
const two = (rnd: Rnd) => shuffled(rnd, NAMES).slice(0, 2);
const other = (rnd: Rnd, lo: number, hi: number, not: number[] = []) => re(() => { const x = int(rnd, lo, hi); return not.includes(x) ? undefined : x; });
/** The facts of Lesson 3-2 (2, 3, 4, 5 and 10), of Lesson 3-4 (6, 7, 8 and 9) and all facts up to 10. */
const F = [2, 3, 4, 5, 10], G = [6, 7, 8, 9], A = [2, 3, 4, 5, 6, 7, 8, 9, 10];
const E = (a: number, b: number) => `${a} ${X} ${b}`;
const rows = (n: number) => `${n} ${n === 1 ? "row" : "rows"}`;

/** How to find f × m from a fact already known. */
function how(f: number, m: number): string {
  const s = f * m, e = `${E(f, m)} is`;
  switch (f) {
    case 2: return `${e} the double of ${m}: ${m} + ${m} = ${s}.`;
    case 3: return `${e} ${E(2, m)} and one more ${m}: ${2 * m} + ${m} = ${s}.`;
    case 4: return `${e} the double of ${E(2, m)}: ${2 * m} + ${2 * m} = ${s}.`;
    case 5: return `${e} half of ${E(10, m)}: half of ${10 * m} is ${s}.`;
    case 6: return `${e} ${E(5, m)} and one more ${m}: ${5 * m} + ${m} = ${s}.`;
    case 7: return `${e} ${E(5, m)} and ${E(2, m)}: ${5 * m} + ${2 * m} = ${s}.`;
    case 8: return `${e} the double of ${E(4, m)}: ${4 * m} + ${4 * m} = ${s}.`;
    case 9: return `${e} ${E(10, m)} take away one ${m}: ${10 * m} ${M} ${m} = ${s}.`;
    default: return `${e} ${m} with a 0 after it: ${s}.`;
  }
}
/** A fact a × b with a from S (shown in either order) and how to find it. */
function fact(rnd: Rnd, S: number[], lo = 2, hi = 10): { a: number; b: number; s: number; e: string; why: string } {
  const a = pick(rnd, S), b = int(rnd, lo, hi), turn = rnd() < 0.5, e = turn ? E(b, a) : E(a, b);
  return { a, b, s: a * b, e, why: turn && a !== b ? `${E(b, a)} = ${E(a, b)}. ${how(a, b)}` : how(a, b) };
}
/** The usual slips with a × b. */
const slips = (a: number, b: number, why: string): [number, string][] => {
  const s = a * b;
  return [[a + b, `${X} is not +. ${why}`], [s - b, `That is ${E(a - 1, b)}, one ${b} too few. ${why}`], [s + b, `That is ${E(a + 1, b)}, one ${b} too many. ${why}`], [s - a, `That is ${E(a, b - 1)}. ${why}`], [s + a, `That is ${E(a, b + 1)}. ${why}`]];
};
/** A random fact [x, y] with one factor from S, as shown. */
const rf = (rnd: Rnd, S: number[]): [number, number] => { const a = pick(rnd, S), b = int(rnd, 2, 10); return rnd() < 0.5 ? [a, b] : [b, a]; };
const key = ([x, y]: [number, number]) => `${Math.min(x, y)}x${Math.max(x, y)}`;
/** n facts of S, no two the same pair of factors. */
const facts = (rnd: Rnd, S: number[], n: number): [number, number][] | undefined => { const l = Array.from({ length: n }, () => rf(rnd, S)); return new Set(l.map(key)).size === n ? l : undefined; };
const v = ([x, y]: [number, number]) => x * y;
const Ef = ([x, y]: [number, number]) => E(x, y);

// ---- 3-1: the distributive property, the missing factor ----
/** "The array has 7 rows of 6 stars. Find the missing factor: 7 × 6 = 4 × 6 + ___ × 6" */
function dmArr(rnd: Rnd, level: Level): Question {
  const t = T(rnd), r = int(rnd, 6, 7), c = other(rnd, 3, 8, [r]), a = int(rnd, 2, r - 2), b = r - a, why = `${a} rows and ${b} rows make ${r} rows: ${E(a, c)} + ${E(b, c)} = ${a * c} + ${b * c} = ${r * c}.`;
  return nq(level, `The array has ${r} rows of ${c} ${P(t)}. Find the missing factor: ${E(r, c)} = ${E(a, c)} + ___ ${X} ${c}`, b, [[a, `The first array already has ${a} rows. ${why}`], [r, `${r} is all the rows. ${why}`], [c, `${c} is the number in each row. ${why}`], [b * c, `${b * c} is the number of ${P(t)} in the second array, not its rows. ${why}`]], `${b}. ${why}`, { pic: arr(t, r, c) });
}
/** "Find the missing factor: 8 × 6 = ___ × 6 + 3 × 6" */
function dmFirst(rnd: Rnd, level: Level): Question {
  const r = int(rnd, 6, 9), c = other(rnd, 3, 9, [r]), b = int(rnd, 2, 3), a = r - b, why = `${a} and ${b} make ${r}: ${E(a, c)} + ${E(b, c)} = ${a * c} + ${b * c} = ${r * c}.`;
  return nq(level, `Find the missing factor: ${E(r, c)} = ___ ${X} ${c} + ${E(b, c)}`, a, [[r, `${r} is the whole factor; split it into two parts. ${why}`], [b, `${b} is the other part. ${why}`], [c, `${c} stays the same in both parts. ${why}`], [a * c, `${a * c} is a product, not a factor. ${why}`]], `${a}. ${why}`);
}
/** "Find the missing factor: 4 × 9 = 4 × (5 + ___)" */
function dmIn(rnd: Rnd, level: Level): Question {
  const f = int(rnd, 3, 9), n = other(rnd, 7, 10, [f]), p = pick(rnd, [5, 4, n - 3]), q = n - p, why = `${p} and ${q} make ${n}, so ${E(f, n)} = ${f} ${X} (${p} + ${q}) = ${E(f, p)} + ${E(f, q)}.`;
  return nq(level, `Find the missing factor: ${E(f, n)} = ${f} ${X} (${p} + ___)`, q, [[n, `${n} is the whole factor; the two parts make ${n}. ${why}`], [p, `${p} is the part you know. ${why}`], [f, `${f} stays outside the parentheses. ${why}`], [n + p, `The parts add up to ${n}, not more. ${why}`]], `${q}. ${why}`);
}
/** "Find the missing factor: 3 × 5 + 3 × 2 = 3 × ___" */
function dmBack(rnd: Rnd, level: Level): Question {
  const f = int(rnd, 3, 9), [a, b] = re(() => { const a = int(rnd, 2, 6), b = int(rnd, 2, 5); return a !== b && a + b <= 10 && a * b !== a + b ? [a, b] : undefined; }), why = `${f} groups of ${a} and ${f} groups of ${b} are ${f} groups of ${a + b}: ${E(f, a)} + ${E(f, b)} = ${f * a} + ${f * b} = ${f * (a + b)} = ${E(f, a + b)}.`;
  return nq(level, `Find the missing factor: ${E(f, a)} + ${E(f, b)} = ${f} ${X} ___`, a + b, [[a * b, `Add ${a} and ${b}; do not multiply them. ${why}`], [a, `${a} is only one part. ${why}`], [b, `${b} is only one part. ${why}`], [f * (a + b), `${f * (a + b)} is the product, not the factor. ${why}`]], `${a + b}. ${why}`);
}
/** "Find the missing factor: 8 × 6 = 10 × 6 − ___ × 6" */
function dmTake(rnd: Rnd, level: Level): Question {
  const f = int(rnd, 7, 9), m = other(rnd, 3, 9, [f]), k = 10 - f, why = `${f} groups are 10 groups take away ${k}: ${E(10, m)} ${M} ${E(k, m)} = ${10 * m} ${M} ${k * m} = ${f * m}.`;
  return nq(level, `Find the missing factor: ${E(f, m)} = ${E(10, m)} ${M} ___ ${X} ${m}`, k, [[f, `${f} is the factor on the left. ${why}`], [10, `10 groups is where you start. ${why}`], [m, `${m} is the size of each group. ${why}`], [k * m, `${k * m} is the product taken away, not its factor. ${why}`]], `${k}. ${why}`);
}
/** "Find the missing factor: 9 × 7 = 4 × 7 + 3 × 7 + ___ × 7" */
function dmThree(rnd: Rnd, level: Level): Question {
  const r = int(rnd, 9, 10), c = other(rnd, 3, 9, [r]), [a, b] = re(() => { const a = int(rnd, 2, 5), b = int(rnd, 2, 4); return a !== b && r - a - b >= 2 && r - a - b !== a && r - a - b !== b ? [a, b] : undefined; }), d = r - a - b;
  const why = `The three parts make ${r}: ${a} + ${b} + ${d} = ${r}. ${E(a, c)} + ${E(b, c)} + ${E(d, c)} = ${a * c} + ${b * c} + ${d * c} = ${r * c}.`;
  return nq(level, `Find the missing factor: ${E(r, c)} = ${E(a, c)} + ${E(b, c)} + ___ ${X} ${c}`, d, [[r - a, `Take away both parts you know, ${a} and ${b}. ${why}`], [r - b, `Take away both parts you know, ${a} and ${b}. ${why}`], [r, `${r} is the whole factor. ${why}`], [a + b, `${a} and ${b} are the parts you know. ${why}`]], `${d}. ${why}`);
}

// ---- 3-1: multiplying with the distributive property ----
/** "The array has 7 rows of 4 hearts. Split it into 5 rows and 2 rows. How many hearts are there?" */
function duArr(rnd: Rnd, level: Level): Question {
  const t = T(rnd), r = int(rnd, 6, 7), c = other(rnd, 3, 8, [r]), a = 5, b = r - a, s = r * c, why = `${E(a, c)} + ${E(b, c)} = ${a * c} + ${b * c} = ${s}.`;
  return nq(level, `The array has ${r} rows of ${c} ${P(t)}. Split it into ${a} rows and ${rows(b)}. How many ${P(t)} are there?`, s, [[a * c, `That is only the ${a} rows. ${why}`], [a * c + b, `The other ${rows(b)} hold ${c} in each row. ${why}`], [r + c, `${X} is not +. ${why}`], [s + c, `There are ${r} rows, not ${r + 1}. ${why}`]], `${s}. ${why}`, { pic: arr(t, r, c) });
}
/** "Which shows a way to break apart 7 × 8?" */
function duWhich(rnd: Rnd, level: Level): Question {
  const f = int(rnd, 6, 9), n = other(rnd, 3, 9, [f]), k = f - 5, R = `${E(5, n)} + ${E(k, n)}`, why = `${f} is 5 and ${k}, so ${E(f, n)} = ${R} = ${5 * n} + ${k * n} = ${f * n}.`;
  return textQ(level, `Which shows a way to break apart ${E(f, n)}?`, R, [[`${E(5, n)} + ${k}`, `The second part is ${k} groups of ${n}, not ${k}. ${why}`], [`5 + ${E(k, n)}`, `The first part is 5 groups of ${n}, not 5. ${why}`], [`${E(5, n)} + ${E(f, n)}`, `5 and ${f} make ${5 + f}, not ${f}. ${why}`], [`${E(5, n)} ${M} ${E(k, n)}`, `Add the two parts. ${why}`]], `${R}. ${why}`);
}
/** "Use 5 × 8 + 2 × 8 to find 7 × 8. What is 7 × 8?" */
function duUse(rnd: Rnd, level: Level): Question {
  const f = int(rnd, 6, 9), n = other(rnd, 4, 9, [f]), a = pick(rnd, [5, 4]), b = f - a, s = f * n, why = `${E(a, n)} = ${a * n} and ${E(b, n)} = ${b * n}. ${a * n} + ${b * n} = ${s}.`;
  return nq(level, `Use ${E(a, n)} + ${E(b, n)} to find ${E(f, n)}. What is ${E(f, n)}?`, s, [[a * n, `Add ${E(b, n)} too. ${why}`], [a * n + b, `${E(b, n)} is ${b * n}, not ${b}. ${why}`], [f + n, `${X} is not +. ${why}`], [s + n, `That is ${E(f + 1, n)}. ${why}`]], `${s}. ${why}`);
}
/** "What is 4 × 7 + 4 × 3?" (the parts make 10) */
function duTen(rnd: Rnd, level: Level): Question {
  const f = int(rnd, 3, 9), a = int(rnd, 6, 8), b = 10 - a, s = 10 * f, why = `${f} groups of ${a} and ${f} groups of ${b} are ${f} groups of 10: ${E(f, 10)} = ${s}.`;
  return nq(level, `What is ${E(f, a)} + ${E(f, b)}?`, s, [[f * a, `Add ${E(f, b)} too. ${why}`], [f * b, `Add ${E(f, a)} too. ${why}`], [f * a + b, `${E(f, b)} is ${f * b}, not ${b}. ${why}`], [2 * f + 10, `${X} is not +. ${why}`]], `${s}. ${why}`);
}
/** "Break apart 16 as 10 and 6 to find 5 × 16. What is 5 × 16?" */
function duTeen(rnd: Rnd, level: Level): Question {
  const [f, n] = re(() => { const f = int(rnd, 3, 6), n = int(rnd, 13, 19); return f * n <= 100 ? [f, n] : undefined; }), o = n - 10, s = f * n, why = `${E(f, 10)} = ${10 * f} and ${E(f, o)} = ${f * o}. ${10 * f} + ${f * o} = ${s}.`;
  return nq(level, `Break apart ${n} as 10 and ${o} to find ${E(f, n)}. What is ${E(f, n)}?`, s, [[10 * f, `Add ${E(f, o)} too. ${why}`], [10 * f + o, `Multiply the ${o} by ${f} too. ${why}`], [f * o, `Add ${E(f, 10)} too. ${why}`], [f + n, `${X} is not +. ${why}`]], `${s}. ${why}`, {}, 140);
}
/** "Kai reads 7 pages each day. Kai reads for 5 days one week and 3 days the next. How many pages does Kai read?" */
function duWeeks(rnd: Rnd, level: Level): Question {
  const w = who(rnd), p = int(rnd, 6, 9), [a, b] = re(() => { const a = int(rnd, 3, 6), b = int(rnd, 2, 5); return a !== b && a + b <= 10 && a !== p && b !== p ? [a, b] : undefined; }), s = p * (a + b);
  const why = `${E(p, a)} + ${E(p, b)} = ${p * a} + ${p * b} = ${s}, the same as ${E(p, a + b)}.`;
  return nq(level, `${w} reads ${p} pages each day. ${w} reads for ${a} days one week and ${b} days the next. How many pages does ${w} read?`, s, [[p * a, `Add the second week too. ${why}`], [p * b, `Add the first week too. ${why}`], [p + a + b, `Multiply: ${p} pages each day. ${why}`], [s + p, `That is one day too many. ${why}`]], `${s}. ${why}`);
}

// ---- 3-2, 3-3, 3-4: one factor at a time ----
/** How each factor is split in an array: 3 = 2 + 1, 4 = 2 + 2, 6 = 5 + 1, 7 = 5 + 2, 8 = 4 + 4. */
const PARTS: Record<number, [number, number]> = { 3: [2, 1], 4: [2, 2], 6: [5, 1], 7: [5, 2], 8: [4, 4] };
/** "The array has 3 rows of 8 hearts. Think of 2 rows and 1 row. What is 3 × 8?" (7s and 8s: each row in two parts) */
const fArr = (f: number): Gen => (rnd, level) => {
  const t = T(rnd), [a, b] = PARTS[f];
  if (f <= 6) {
    const k = other(rnd, f === 6 ? 3 : 5, f === 6 ? 9 : 10, [f]), s = f * k, why = `${E(a, k)} + ${E(b, k)} = ${a * k} + ${b * k} = ${s}.`;
    return nq(level, `The array has ${f} rows of ${k} ${P(t)}. Think of ${rows(a)} and ${rows(b)}. What is ${E(f, k)}?`, s, [[a * k, `That is only the first ${rows(a)}. ${why}`], [f + k, `${X} is not +. ${why}`], [s - k, `That is ${E(f - 1, k)}, one row too few. ${why}`], [s + k, `That is ${E(f + 1, k)}, one row too many. ${why}`]], `${s}. ${why}`, { pic: arr(t, f, k) });
  }
  const k = int(rnd, 3, 6), s = k * f, why = `${E(k, a)} + ${E(k, b)} = ${k * a} + ${k * b} = ${s}.`;
  return nq(level, `The array has ${k} rows of ${f} ${P(t)}. Each row is ${a} ${P(t)} and ${b} ${P(t)}. What is ${E(k, f)}?`, s, [[k * a, `Add the ${b} in each row too. ${why}`], [k * a + b, `Every row has ${b} more, not only one row. ${why}`], [f + k, `${X} is not +. ${why}`], [s + f, `There are ${k} rows, not ${k + 1}. ${why}`]], `${s}. ${why}`, { pic: arr(t, k, f) });
};
/** "A triangle has 3 sides. How many sides do 7 triangles have?" */
const CTX: Record<number, [string, string, string]> = { 3: ["A triangle has 3 sides.", "sides", "triangles"], 4: ["A dog has 4 legs.", "legs", "dogs"], 6: ["An ant has 6 legs.", "legs", "ants"], 7: ["A week has 7 days.", "days", "weeks"], 8: ["A spider has 8 legs.", "legs", "spiders"] };
const fCtx = (f: number): Gen => (rnd, level) => {
  const [say, what, of] = CTX[f], k = other(rnd, 3, 10, [f]), s = f * k, why = `${k} groups of ${f}: ${how(f, k)}`;
  const q = f === 7 ? `${say} How many days are in ${k} weeks?` : `${say} How many ${what} do ${k} ${of} have?`;
  return nq(level, q, s, [[k, `${k} is the number of ${of}. ${why}`], [k + f, `${X} is not +. ${why}`], [s - f, `That is ${k - 1} ${of}. ${why}`], [s + f, `That is ${k + 1} ${of}. ${why}`]], `${s}. ${why}`);
};
/** "2 × 7 = 14. Use it to find 3 × 7." (3 from 2, 4 from 2, 6 from 3, 7 from 5 and 2, 8 from 4) */
const fKnow = (f: number): Gen => (rnd, level) => {
  const m = other(rnd, 3, 10, [f]), s = f * m;
  if (f === 7) {
    const why = `7 is 5 and 2: ${5 * m} + ${2 * m} = ${s}.`;
    return nq(level, `${E(5, m)} = ${5 * m} and ${E(2, m)} = ${2 * m}. Use them to find ${E(7, m)}.`, s, [[5 * m, `Add ${E(2, m)} too. ${why}`], [5 * m + 2, `Add 2 groups of ${m}, not 2. ${why}`], [s + m, `That is ${E(8, m)}. ${why}`], [s - m, `That is ${E(6, m)}. ${why}`]], `${s}. ${why}`);
  }
  const g = f === 3 ? 2 : f / 2, d = f - g, why = d === g ? `${f} is the double of ${g}: ${g * m} + ${g * m} = ${s}.` : `${f} is ${g} and one more: ${g * m} + ${m} = ${s}.`;
  return nq(level, `${E(g, m)} = ${g * m}. Use it to find ${E(f, m)}.`, s, [[g * m, `That is ${E(g, m)}, the fact you know. ${why}`], [g * m + d, `Add ${d === 1 ? "one group" : `${d} groups`} of ${m}, not ${d}. ${why}`], [s + m, `That is ${E(f + 1, m)}. ${why}`], [s - m, `That is ${E(f - 1, m)}. ${why}`]], `${s}. ${why}`);
};
/** "Find the missing factor: 6 × ___ = 42" (either side). */
const fMiss = (S: number[]): Gen => (rnd, level) => {
  const f = pick(rnd, S), m = other(rnd, 3, 10, [f]), p = f * m, left = rnd() < 0.5, eq = left ? `___ ${X} ${f} = ${p}` : `${f} ${X} ___ = ${p}`, why = `${how(f, m)} So the missing factor is ${m}.`;
  return nq(level, `Find the missing factor: ${eq}`, m, [[p, `${p} is the product; the blank is a factor. ${why}`], [p - f, `Do not take ${f} away from ${p}. ${why}`], [f, `${f} is the factor you know. ${why}`], [m + 1, `${E(f, m + 1)} = ${f * (m + 1)}. ${why}`], [m - 1, `${E(f, m - 1)} = ${f * (m - 1)}. ${why}`]], `${m}. ${why}`);
};
/** Two-step stories, one per factor. */
const fStory = (f: number): Gen => (rnd, level) => {
  const w = who(rnd);
  if (f === 3 || f === 8) {
    const g = f === 3 ? 2 : 5, [a, b] = re(() => { const a = int(rnd, 3, 9), b = int(rnd, 2, 7); return a !== b && a * f + b * g <= 100 ? [a, b] : undefined; }), s = a * f + b * g;
    const [one, many, oth, oths, part] = f === 3 ? ["tricycle", "tricycles", "bike", "bikes", "wheels"] : ["octopus", "octopuses", "starfish", "starfish", "arms"];
    const why = `${E(a, f)} = ${a * f} and ${E(b, g)} = ${b * g}. ${a * f} + ${b * g} = ${s}.`;
    return nq(level, `${f === 8 ? "An" : "A"} ${one} has ${f} ${part} and a ${oth} has ${g}. How many ${part} do ${a} ${many} and ${b} ${oths} have?`, s, [[a * f, `Add the ${oths} too. ${why}`], [(a + b) * f, `A ${oth} has ${g} ${part}, not ${f}. ${why}`], [a * f + b, `Each ${oth} has ${g} ${part}, not 1. ${why}`], [a + b + f + g, `Multiply first, then add. ${why}`]], `${s}. ${why}`);
  }
  const k = other(rnd, 4, 10, [f]), j = int(rnd, 2, f + 3), s = f * k, r = s - j;
  const [q, whole, gone] = f === 4 ? [`Each table has 4 chairs. There are ${k} tables, and ${j} chairs are empty. How many children sit at the tables?`, "chairs", "empty chairs"]
    : f === 6 ? [`A box holds 6 eggs. ${w} has ${k} full boxes and uses ${j} eggs. How many eggs are left?`, "eggs", "eggs used"]
    : [`${w} saves 7 dollars each week for ${k} weeks, then spends ${j} dollars. How many dollars are left?`, "dollars", "dollars spent"];
  const why = `${E(k, f)} = ${s} ${whole}. ${s} ${M} ${j} = ${r}.`;
  return nq(level, q, r, [[s, `Take away the ${gone}. ${why}`], [s + j, `Take away the ${gone}; do not add them. ${why}`], [k * f - f, `${j} ${gone}, not a whole group of ${f}. ${why}`], [k + f - j, `Multiply first: ${k} groups of ${f}. ${why}`]], `${r}. ${why}`);
};
/** "You know 6 × 7 = 42. What is 6 × 8?" (one group more or less) */
const fNext = (f: number): Gen => (rnd, level) => {
  const m = other(rnd, 4, 9, [f]), up = rnd() < 0.5, n = up ? m + 1 : m - 1, s = f * m, r = f * n, sg = up ? "+" : M;
  const why = `${E(f, n)} is one ${f} ${up ? "more" : "less"} than ${E(f, m)}: ${s} ${sg} ${f} = ${r}.`;
  return nq(level, `You know ${E(f, m)} = ${s}. What is ${E(f, n)}?`, r, [[up ? s + 1 : s - 1, `The product changes by ${f}, not by 1. ${why}`], [up ? s + m : s - m, `That is ${E(up ? f + 1 : f - 1, m)}. ${why}`], [s, `That is ${E(f, m)}, the fact you know. ${why}`], [up ? s + 2 * f : s - 2 * f, `That is ${E(f, up ? m + 2 : m - 2)}. ${why}`]], `${r}. ${why}`);
};

// ---- facts: 2, 3, 4, 5, 10; 6, 7, 8, 9; up to 10 ----
/** "Multiply: 4 × 7 = ___" */
const fxMul = (S: number[], hi: number): Gen => (rnd, level) => {
  const { a, b, s, e, why } = fact(rnd, S, 3, hi);
  return nq(level, `Multiply: ${e} = ___`, s, slips(a, b, why), `${s}. ${why}`);
};
/** "5 trays hold 7 stars each. What is 5 × 7?" */
const fxPic = (S: number[]): Gen => (rnd, level) => {
  const t = T(rnd), n = pick(rnd, S.filter((x) => x >= 3 && x <= 9)), k = other(rnd, 3, 6, [n]), s = k * n, why = `${k} trays of ${n}: ${E(k, n)} = ${E(n, k)}. ${how(n, k)}`;
  return nq(level, `${k} trays hold ${n} ${P(t)} each. What is ${E(k, n)}?`, s, [[k + n, `${X} is not +. ${why}`], [s - n, `One tray was missed. ${why}`], [s + n, `There are ${k} trays, not ${k + 1}. ${why}`], [k * (n - 1), `Each tray holds ${n}. ${why}`]], `${s}. ${why}`, { pic: gp(t, k, n) });
};
/** "What number is missing? 7 × 6 = 42, 7 × 7 = ___, 7 × 8 = 56" */
const fxRow = (S: number[]): Gen => (rnd, level) => {
  const f = pick(rnd, S), m = other(rnd, 4, 9, [f]), s = f * m, why = `Each fact is one ${f} more than the one before: ${f * (m - 1)} + ${f} = ${s}.`;
  return nq(level, `What number is missing? ${E(f, m - 1)} = ${f * (m - 1)}, ${E(f, m)} = ___, ${E(f, m + 1)} = ${f * (m + 1)}`, s, [[f * (m - 1) + 1, `The products go up by ${f}, not by 1. ${why}`], [f * (m + 1), `That is ${E(f, m + 1)}, the fact after it. ${why}`], [f * (m - 1), `That is ${E(f, m - 1)}, the fact before it. ${why}`], [f * (m - 1) + m, `Add ${f}, not ${m}. ${why}`]], `${s}. ${why}`);
};
/** All pairs x × y with x, y from 2 to 10 and a factor from S. */
const pairsOf = (p: number, S: number[]) => A.flatMap((x) => A.filter((y) => x * y === p && (S.includes(x) || S.includes(y))).map((y): [number, number] => [x, y]));
/** "3 × 8 = 24. Which other fact also has a product of 24?" */
const fxSame = (S: number[]): Gen => (rnd, level) => {
  const [a, b, c, d, near] = re(() => {
    const a = pick(rnd, S), b = int(rnd, 2, 10), o = pairsOf(a * b, A).filter((x) => key(x) !== key([a, b]));
    if (!o.length) return undefined;
    const [c, d] = pick(rnd, o), near = shuffled(rnd, [[c + 1, d], [c - 1, d], [c, d + 1], [c, d - 1], [a + 1, b], [a, b - 1]] as [number, number][]).filter(([x, y]) => x >= 2 && y >= 2 && x <= 10 && y <= 10 && x * y !== a * b);
    return new Set(near.map(Ef)).size >= 3 ? [a, b, c, d, near] as const : undefined;
  }), p = a * b, R = E(c, d);
  return textQ(level, `${E(a, b)} = ${p}. Which other fact also has a product of ${p}?`, R, near.map((x): [string, string] => [Ef(x), `${Ef(x)} = ${v(x)}, not ${p}. ${R} = ${p}.`]), `${R}. ${R} = ${p} too: the same product with other factors.`);
};
/** "How many more stickers are on 3 sheets of 8 than on 4 sheets of 5?" */
function fxMore(rnd: Rnd, level: Level): Question {
  const [a, n, b, m] = re(() => { const a = int(rnd, 3, 6), n = pick(rnd, [3, 4, 5, 10]), b = int(rnd, 3, 6), m = pick(rnd, [2, 3, 4, 5]); return a !== b && n !== m && a * n - b * m >= 3 && a * n - b * m !== Math.abs(a - b) ? [a, n, b, m] : undefined; }), d = a * n - b * m;
  const why = `${E(a, n)} = ${a * n} and ${E(b, m)} = ${b * m}. ${a * n} ${M} ${b * m} = ${d}.`;
  return nq(level, `How many more stickers are on ${a} sheets of ${n} than on ${b} sheets of ${m}?`, d, [[a * n + b * m, `Compare; do not add. ${why}`], [a * n, `Take away the stickers on the ${b} sheets. ${why}`], [b * m, `That is the stickers on the ${b} sheets. ${why}`], [d + m, `${E(b, m)} is ${b * m}. ${why}`]], `${d}. ${why}`);
}
/** "Ana buys 6 packs of 5 pens, then gives 3 pens to each of 4 friends. How many pens does Ana have left?" */
function fxLeft(rnd: Rnd, level: Level): Question {
  const w = who(rnd), [a, n, g, k] = re(() => { const a = int(rnd, 4, 9), n = pick(rnd, [4, 5, 10]), g = int(rnd, 2, 4), k = int(rnd, 3, 5); return g !== k && a !== n && a * n - g * k >= 4 ? [a, n, g, k] : undefined; }), r = a * n - g * k;
  const why = `${E(a, n)} = ${a * n} pens. ${E(g, k)} = ${g * k} pens are given away. ${a * n} ${M} ${g * k} = ${r}.`;
  return nq(level, `${w} buys ${a} packs of ${n} pens, then gives ${g} pens to each of ${k} friends. How many pens does ${w} have left?`, r, [[a * n, `Take away the pens given away. ${why}`], [a * n - g - k, `${g} pens to each of ${k} friends is ${E(g, k)}. ${why}`], [a * n - g, `Each of the ${k} friends gets ${g}. ${why}`], [g * k, `That is the pens given away. ${why}`]], `${r}. ${why}`);
}
/** "What is 8 × 7 − 6 × 7?" */
function fxDiff(rnd: Rnd, level: Level): Question {
  const [a, b] = shuffled(rnd, G).slice(0, 2).sort((x, y) => y - x), m = int(rnd, 3, 9), r = (a - b) * m, why = `${E(a, m)} = ${a * m} and ${E(b, m)} = ${b * m}. ${a * m} ${M} ${b * m} = ${r}, ${a - b} groups of ${m}.`;
  return nq(level, `What is ${E(a, m)} ${M} ${E(b, m)}?`, r, [[a - b, `${a} groups take away ${b} groups leave ${a - b} groups of ${m}. ${why}`], [b * m, `That is ${E(b, m)}. ${why}`], [r + m, `That is ${a - b + 1} groups of ${m}. ${why}`], [r - 1, why]], `${r}. ${why}`);
}
/** "A box holds 8 crayons. Ana has 9 boxes and Sam has 7 boxes. How many more crayons does Ana have than Sam?" */
function fxBoxes(rnd: Rnd, level: Level): Question {
  const [p, q] = two(rnd), f = pick(rnd, G), [a, b] = re(() => { const a = int(rnd, 5, 10), b = int(rnd, 3, 9); return a - b >= 2 && a !== f && b !== f ? [a, b] : undefined; }), d = f * (a - b);
  const why = `${p} has ${a - b} more boxes: ${E(a - b, f)} = ${d}. Or ${f * a} ${M} ${f * b} = ${d}.`;
  return nq(level, `A box holds ${f} crayons. ${p} has ${a} boxes and ${q} has ${b} boxes. How many more crayons does ${p} have than ${q}?`, d, [[a - b, `That counts boxes; each box holds ${f}. ${why}`], [f * a, `That is only ${p}'s crayons. ${why}`], [f * a + f * b, `Compare; do not add. ${why}`], [d + f, `That is one box too many. ${why}`]], `${d}. ${why}`);
}
/** "What is 6 × 8 + 7 × 4?" */
function fxTwo(rnd: Rnd, level: Level): Question {
  const [a, c] = shuffled(rnd, [3, 4, 6, 7, 8]).slice(0, 2), b = int(rnd, 3, 9), d = other(rnd, 3, 9, [b]), s = a * b + c * d, why = `Multiply first: ${E(a, b)} = ${a * b} and ${E(c, d)} = ${c * d}. ${a * b} + ${c * d} = ${s}.`;
  return nq(level, `What is ${E(a, b)} + ${E(c, d)}?`, s, [[a * b, `Add the second product too. ${why}`], [c * d, `Add the first product too. ${why}`], [a + b + c + d, `${X} is not +. ${why}`], [a * b + c + d, `Multiply ${E(c, d)} first. ${why}`]], `${s}. ${why}`, {}, 160);
}
/** "In a multiplication table, what number is where the row for 7 meets the column for 8?" */
function fxTable(rnd: Rnd, level: Level): Question {
  const a = int(rnd, 6, 10), b = other(rnd, 6, 10, [a]), s = a * b, why = `Row ${a}, column ${b}: ${E(a, b)}. ${how(a, b)}`;
  return nq(level, `In a multiplication table, what number is where the row for ${a} meets the column for ${b}?`, s, slips(a, b, why), `${s}. ${why}`);
}

// ---- true or false ----
/** "True or false? 4 × 7 = 24" */
const tfOne = (S: number[]): Gen => (rnd, level) => {
  const { a, b, s, e, why } = re(() => { const x = fact(rnd, S, 3, 10); return x.a !== x.b ? x : undefined; }), bad = shuffled(rnd, [s + a, s - a, s + b, s - b, a + b].filter((x) => x !== s && x > 0)), ok = rnd() < 0.5, said = ok ? s : bad[0];
  const R = ok ? "True" : `False, it is ${s}`, rest = bad.filter((x) => x !== said);
  const cands: [string, string][] = ok ? rest.map((x) => [`False, it is ${x}`, `${e} = ${s}: it is true. ${why}`]) : [["True", `${e} is not ${said}. ${why}`], ...rest.map((x): [string, string] => [`False, it is ${x}`, `It is false, but ${e} is not ${x}. ${why}`])];
  return textQ(level, `True or false? ${e} = ${said}`, R, cands, `${R}. ${why}`);
};
/** "Which number sentence is true? Think about the order of the factors." */
const tfOrder = (S: number[]): Gen => (rnd, level) => {
  const a = pick(rnd, S), b = other(rnd, 3, 9, [a]), R = `${E(a, b)} = ${E(b, a)}`, why = `The order of the factors does not change the product: both are ${a * b}.`;
  return textQ(level, "Which number sentence is true? Think about the order of the factors.", R, [[`${E(a, b)} = ${b} + ${a}`, `${b} + ${a} is ${a + b}, not ${a * b}. ${why}`], [`${E(a, b)} = ${E(b, a + 1)}`, `${E(b, a + 1)} is ${b * (a + 1)}. ${why}`], [`${E(a, b)} = ${E(b - 1, a)}`, `${E(b - 1, a)} is ${(b - 1) * a}. ${why}`]], `${R}. ${why}`);
};
/** "Which number sentence is false?" (three true facts) */
const tfFalse = (S: number[]): Gen => (rnd, level) => {
  const l = re(() => facts(rnd, S, 4)), [x, y] = l[0], s = x * y, w = pick(rnd, [s + x, s - x, s + y, s - y]), R = `${E(x, y)} = ${w}`, why = `${E(x, y)} = ${s}, not ${w}.`;
  return textQ(level, "Three of these facts are true. Which fact is false?", R, l.slice(1).map((f): [string, string] => [`${Ef(f)} = ${v(f)}`, `${Ef(f)} = ${v(f)} is true. ${why}`]), `${R}. ${why}`);
};
/** "Which number sentence is true? Work out both sides." (4 × 6 = 3 × 8) */
const tfEqual = (S: number[]): Gen => (rnd, level) => {
  const [a, b, c, d, near] = re(() => {
    const a = pick(rnd, S), b = int(rnd, 2, 10), o = pairsOf(a * b, A).filter((x) => key(x) !== key([a, b]));
    if (!o.length) return undefined;
    const [c, d] = pick(rnd, o), near = shuffled(rnd, [[c + 1, d], [c - 1, d], [c, d + 1], [c, d - 1]] as [number, number][]).filter(([x, y]) => x >= 2 && y >= 2 && x <= 10 && y <= 10);
    return near.length >= 3 ? [a, b, c, d, near] as const : undefined;
  });
  const p = a * b, R = `${E(a, b)} = ${E(c, d)}`;
  return textQ(level, "Which number sentence is true? Work out both sides.", R, near.map((x): [string, string] => [`${E(a, b)} = ${Ef(x)}`, `${E(a, b)} = ${p} but ${Ef(x)} = ${v(x)}. ${R}: both are ${p}.`]), `${R}. Both are ${p}.`);
};
/** "Which comparison is true?" (with > and <) */
const tfCompare = (S: number[]): Gen => (rnd, level) => {
  const l = re(() => {
    const ps = Array.from({ length: 4 }, () => [rf(rnd, S), rf(rnd, S)] as [[number, number], [number, number]]);
    if (ps.some(([x, y]) => v(x) === v(y) || Math.abs(v(x) - v(y)) > 12) || new Set(ps.flatMap((p) => p.map(key))).size < 7) return undefined;
    return ps.map(([x, y], i) => { const big = v(x) > v(y); return `${Ef(x)} ${(i === 0) === big ? ">" : "<"} ${Ef(y)}`; });
  });
  const tell = (s: string) => { const [x, y] = s.split(/ [<>] /), vx = eval1(x), vy = eval1(y); return `${x} = ${vx} and ${y} = ${vy}, so ${vx} ${vx > vy ? ">" : "<"} ${vy}.`; };
  return textQ(level, "Which comparison is true?", l[0], l.slice(1).map((o): [string, string] => [o, `It is false: ${tell(o)}`]), `${l[0]}. ${tell(l[0])}`);
};
const eval1 = (s: string) => s.split(` ${X} `).map(Number).reduce((x, y) => x * y, 1);
/** "Which number sentence is true? Think of breaking apart." (6 × 3 + 6 × 4 = 6 × 7) */
const tfDist = (S: number[]): Gen => (rnd, level) => {
  const f = pick(rnd, S), [a, b] = re(() => { const a = int(rnd, 2, 6), b = int(rnd, 2, 5); return a !== b && a + b <= 10 ? [a, b] : undefined; }), L = `${E(f, a)} + ${E(f, b)}`, R = `${L} = ${E(f, a + b)}`, why = `${f} groups of ${a} and ${f} groups of ${b} are ${f} groups of ${a + b}: ${f * a} + ${f * b} = ${f * (a + b)}.`;
  return textQ(level, "Which number sentence is true? Think of breaking apart.", R, [[`${L} = ${E(f, a * b)}`, `Add ${a} and ${b}; do not multiply them. ${why}`], [`${E(f, a)} + ${b} = ${E(f, a + b)}`, `The ${b} must be multiplied by ${f} too. ${why}`], [`${L} = ${E(2 * f, a + b)}`, `There are ${f} groups, not ${2 * f}. ${why}`]], `${R}. ${why}`);
};

// ---- sorting ----
/** 'Which fact belongs in the box "Product is 24"?' */
const srtIs = (S: number[]): Gen => (rnd, level) => {
  const a = pick(rnd, S), b = other(rnd, 3, 9, [a, a - 1, a + 1]), p = a * b, R = rnd() < 0.5 ? E(a, b) : E(b, a);
  const near = shuffled(rnd, [[a, b + 1], [a, b - 1], [a + 1, b], [a - 1, b]] as [number, number][]).filter(([x, y]) => x >= 2 && x <= 10 && x * y !== p).map((x): [number, number] => (rnd() < 0.5 ? x : [x[1], x[0]]));
  return textQ(level, `Which fact belongs in the box "Product is ${p}"?`, R, near.map((x): [string, string] => [Ef(x), `${Ef(x)} = ${v(x)}, not ${p}. ${R} = ${p}.`]), `${R}. ${R} = ${p}.`);
};
/** 'Three facts belong in the box "More than 40". Which fact does not?' */
const srtNotMore = (S: number[]): Gen => (rnd, level) => {
  const [l, t] = re(() => {
    const l = facts(rnd, S, 4); if (!l) return undefined;
    const o = l.map(v).sort((x, y) => x - y), t = (Math.floor(o[0] / 10) + 1) * 10;
    return t < o[1] && o[3] - t <= 25 && t >= 20 ? [l.sort((x, y) => v(x) - v(y)), t] as const : undefined;
  });
  const R = Ef(l[0]);
  return textQ(level, `Three facts belong in the box "More than ${t}". Which fact does not?`, R, l.slice(1).map((x): [string, string] => [Ef(x), `${Ef(x)} = ${v(x)}, more than ${t}: it belongs. ${R} = ${v(l[0])}, less than ${t}.`]), `${R}. ${R} = ${v(l[0])}, less than ${t}.`);
};
/** 'Which fact belongs in the box "From 30 to 39"?' */
const srtRange = (S: number[]): Gen => (rnd, level) => {
  const [l, lo] = re(() => {
    const l = facts(rnd, S, 4); if (!l) return undefined;
    const lo = Math.floor(v(l[0]) / 10) * 10, inn = (x: number) => x >= lo && x <= lo + 9;
    return lo >= 10 && l.slice(1).every((x) => !inn(v(x)) && v(x) >= lo - 10 && v(x) <= lo + 19) ? [l, lo] as const : undefined;
  });
  const R = Ef(l[0]), box = `From ${lo} to ${lo + 9}`;
  return textQ(level, `Which fact belongs in the box "${box}"?`, R, l.slice(1).map((x): [string, string] => [Ef(x), `${Ef(x)} = ${v(x)}, ${v(x) < lo ? "less" : "more"} than the numbers in the box. ${R} = ${v(l[0])}.`]), `${R}. ${R} = ${v(l[0])}, from ${lo} to ${lo + 9}.`);
};
/** "Put the facts in order from the least product to the greatest. Which fact comes first?" */
const srtFirst = (S: number[]): Gen => (rnd, level) => {
  const l = re(() => { const l = facts(rnd, S, 4); if (!l) return undefined; const o = l.map(v); return new Set(o).size === 4 && Math.max(...o) - Math.min(...o) <= 16 ? l.sort((x, y) => v(x) - v(y)) : undefined; });
  const R = Ef(l[0]), all = l.map((x) => `${Ef(x)} = ${v(x)}`).join(", ");
  return textQ(level, "Put the facts in order from the least product to the greatest. Which fact comes first?", R, l.slice(1).map((x): [string, string] => [Ef(x), `${Ef(x)} = ${v(x)}, more than ${v(l[0])}. Work out each product: ${all}.`]), `${R}. ${all}.`);
};
/** 'Which fact belongs in the box "Odd product"?' */
const srtOdd = (S: number[]): Gen => (rnd, level) => {
  const odd = S.filter((x) => x % 2), l = re(() => {
    const a = pick(rnd, odd), b = pick(rnd, [3, 5, 7, 9]), r: [number, number] = rnd() < 0.5 ? [a, b] : [b, a], w = facts(rnd, S, 3);
    return w && w.every((x) => v(x) % 2 === 0 && key(x) !== key(r) && Math.abs(v(x) - v(r)) <= 20) ? [r, ...w] : undefined;
  });
  const R = Ef(l[0]);
  return textQ(level, 'Which fact belongs in the box "Odd product"?', R, l.slice(1).map((x): [string, string] => [Ef(x), `${Ef(x)} = ${v(x)}, an even number. A product is odd only when both factors are odd.`]), `${R}. ${R} = ${v(l[0])}: odd ${X} odd is odd.`);
};
/** "How many of these facts have a product of 24? 3 × 8, 4 × 6, 5 × 5, 6 × 4, 2 × 10, 4 × 5" */
const srtCount = (S: number[]): Gen => (rnd, level) => {
  const [p, list, c] = re(() => {
    const a = pick(rnd, S), b = int(rnd, 2, 10), p = a * b, R = pairsOf(p, S);
    if (R.length < 2) return undefined;
    const c = int(rnd, 2, Math.min(4, R.length)), yes = shuffled(rnd, R).slice(0, c), no: [number, number][] = [];
    for (let i = 0; i < 40 && no.length < 6 - c; i++) { const x = rf(rnd, S); if (v(x) !== p && Math.abs(v(x) - p) <= 12 && ![...yes, ...no].some((y) => y[0] === x[0] && y[1] === x[1])) no.push(x); }
    return no.length === 6 - c ? [p, shuffled(rnd, [...yes, ...no]), c] as const : undefined;
  });
  const why = `${list.filter((x) => v(x) === p).map(Ef).join(", ")}: ${c} facts have a product of ${p}.`;
  return nq(level, `How many of these facts have a product of ${p}? ${list.map(Ef).join(", ")}`, c, [[6 - c, `That counts the facts that do not. ${why}`], [c + 1, `One fact too many. ${why}`], [c - 1, `One fact was missed. ${why}`], [6, `Not every fact has a product of ${p}. ${why}`]], `${c}. ${why}`);
};

// ---- the missing factor ----
/** "Ben puts 32 cards in 4 equal rows. How many cards are in each row?" */
const mfRows = (S: number[]): Gen => (rnd, level) => {
  const w = who(rnd), f = pick(rnd, S.filter((x) => x <= 9)), m = other(rnd, 3, 10, [f]), p = f * m, why = `${f} ${X} ___ = ${p}. ${E(f, m)} = ${p}, so ${m}.`;
  return nq(level, `${w} puts ${p} cards in ${f} equal rows. How many cards are in each row?`, m, [[p - f, `Make ${f} equal rows; do not take ${f} away. ${why}`], [f, `${f} is the number of rows. ${why}`], [m + 1, `${E(f, m + 1)} = ${f * (m + 1)}. ${why}`], [m - 1, `${E(f, m - 1)} = ${f * (m - 1)}. ${why}`]], `${m}. ${why}`);
};
/** "Find the missing factor: ___ × 6 = 8 × 3" */
const mfEqual = (S: number[]): Gen => (rnd, level) => {
  const [f, m, c, d] = re(() => { const f = pick(rnd, S), m = int(rnd, 2, 10), o = pairsOf(f * m, A).filter((x) => key(x) !== key([f, m]) && x[0] !== f && x[1] !== f); return o.length ? [f, m, ...pick(rnd, o)] : undefined; }), p = f * m;
  const why = `${E(c, d)} = ${p}, and ${E(m, f)} = ${p} too.`;
  return nq(level, `Find the missing factor: ___ ${X} ${f} = ${E(c, d)}`, m, [[p, `${p} is the product; the blank is a factor. ${why}`], [c, `${c} is a factor on the other side. ${why}`], [d, `${d} is a factor on the other side. ${why}`], [m + 1, `${E(m + 1, f)} = ${(m + 1) * f}. ${why}`], [m - 1, `${E(m - 1, f)} = ${(m - 1) * f}. ${why}`]], `${m}. ${why}`);
};
/** "Find the missing factor: 5 × ___ + 3 = 38" */
const mfPlus = (S: number[]): Gen => (rnd, level) => {
  const f = pick(rnd, S), m = other(rnd, 3, 9, [f]), c = other(rnd, 2, 9, [f, m]), t = f * m + c, why = `${t} ${M} ${c} = ${f * m}, and ${E(f, m)} = ${f * m}.`;
  return nq(level, `Find the missing factor: ${f} ${X} ___ + ${c} = ${t}`, m, [[f * m, `${f * m} is ${E(f, m)}; the blank is a factor. ${why}`], [c, `${c} is the number added, not the factor. ${why}`], [m + 1, `${E(f, m + 1)} + ${c} = ${f * (m + 1) + c}. ${why}`], [m - 1, `${E(f, m - 1)} + ${c} = ${f * (m - 1) + c}. ${why}`]], `${m}. ${why}`);
};
/** "Tickets cost 4 dollars each. Kai has 40 dollars and keeps 8 of them. Kai spends the rest on tickets. How many tickets does Kai buy?" */
const mfTickets = (S: number[]): Gen => (rnd, level) => {
  const w = who(rnd), [f, m, k] = re(() => { const f = pick(rnd, S.filter((x) => x <= 9)), m = other(rnd, 3, 9, [f]), k = int(rnd, 2, 9); return f * m + k <= 100 && (f * m + k) % 10 === 0 && k !== f && k !== m ? [f, m, k] : undefined; }), T0 = f * m + k;
  const why = `${T0} ${M} ${k} = ${f * m} dollars for tickets. ${E(m, f)} = ${f * m}, so ${m} tickets.`;
  return nq(level, `Tickets cost ${f} dollars each. ${w} has ${T0} dollars and keeps ${k} of them. ${w} spends the rest on tickets. How many tickets does ${w} buy?`, m, [[f * m, `${f * m} is the dollars spent, not the tickets. ${why}`], [m + 1, `${m + 1} tickets cost ${f * (m + 1)} dollars. ${why}`], [m - 1, `${m - 1} tickets cost ${f * (m - 1)} dollars; ${f} dollars are left over. ${why}`], [k, `${k} is the dollars ${w} keeps. ${why}`]], `${m}. ${why}`);
};

// ---- 3-6: three factors ----
/** a × b × c from 2 to hi, product from lo to top, never b = c = 2. */
const three = (rnd: Rnd, hi: number, lo: number, top: number): [number, number, number] => re(() => { const l = [int(rnd, 2, hi), int(rnd, 2, hi), int(rnd, 2, hi)] as [number, number, number], p = l[0] * l[1] * l[2]; return p >= lo && p <= top && !(l[1] === 2 && l[2] === 2) && new Set(l).size >= 2 ? l : undefined; });
/** "Find the missing factor: (2 × 3) × 4 = 2 × (3 × ___)" */
function asMiss(rnd: Rnd, level: Level): Question {
  const [a, b, c] = re(() => { const l = three(rnd, 5, 12, 60); return new Set(l).size === 3 ? l : undefined; }), why = `The factors can be grouped either way: (${E(a, b)}) ${X} ${c} = ${a} ${X} (${E(b, c)}) = ${a * b * c}.`;
  return nq(level, `Find the missing factor: (${E(a, b)}) ${X} ${c} = ${a} ${X} (${b} ${X} ___)`, c, [[a, `${a} is already outside. ${why}`], [b, `${b} is already inside. ${why}`], [a * b, `${a * b} is ${E(a, b)}, a product. ${why}`], [b * c, `${b * c} is ${E(b, c)}, a product. ${why}`]], `${c}. ${why}`);
}
/** "Which is equal to (2 × 4) × 5?" */
function asWhich(rnd: Rnd, level: Level): Question {
  const [a, b, c] = three(rnd, 5, 12, 80), p = a * b * c, R = `${a} ${X} (${E(b, c)})`, why = `Grouping the factors another way keeps the product: both are ${p}.`;
  return textQ(level, `Which is equal to (${E(a, b)}) ${X} ${c}?`, R, [[`${a} + (${E(b, c)})`, `That is ${a + b * c}: keep ${X}. ${why}`], [`(${E(a, b)}) + ${c}`, `That is ${a * b + c}: keep ${X}. ${why}`], [`${a} ${X} (${b} + ${c})`, `That is ${a * (b + c)}: keep ${X}. ${why}`]], `${R}. ${why}`);
}
/** "What is 2 × 7 × 5? Multiply 2 × 5 first." */
const asTen = (hint: boolean): Gen => (rnd, level) => {
  const m = int(rnd, 3, 9), [a, c] = shuffled(rnd, [2, 5]), s = 10 * m, why = `${E(a, c)} = 10, and ${E(10, m)} = ${s}.`;
  return nq(level, `What is ${a} ${X} ${m} ${X} ${c}?${hint ? ` Multiply ${E(a, c)} first.` : ""}`, s, [[a + m + c, `${X} is not +. ${why}`], [a * m + c, `Multiply by ${c} too. ${why}`], [m * c, `Multiply by ${a} too. ${why}`], [s + m, `${E(a, c)} is 10, not 11. ${why}`]], `${s}. ${why}`);
};
/** "What is 3 × (2 × 4)?" */
function asIn(rnd: Rnd, level: Level): Question {
  const [f, a, b] = re(() => { const f = int(rnd, 3, 9), a = int(rnd, 2, 3), b = int(rnd, 2, 5); return a !== b && a * b <= 10 && f * a * b <= 100 && f !== a * b ? [f, a, b] : undefined; }), s = f * a * b, why = `First ${E(a, b)} = ${a * b}, then ${E(f, a * b)} = ${s}.`;
  return nq(level, `What is ${f} ${X} (${E(a, b)})?`, s, [[a * b, `Multiply by ${f} too. ${why}`], [f + a * b, `${X} is not +. ${why}`], [f * a + b, `Multiply all three. ${why}`], [s + f, `${E(a, b)} is ${a * b}. ${why}`]], `${s}. ${why}`);
}
/** "Find the missing factor: 3 × 2 × ___ = 42" */
function asLast(rnd: Rnd, level: Level): Question {
  const [a, b] = shuffled(rnd, [2, 3, 2, 4]).slice(0, 2), m = int(rnd, 3, 9), p = a * b * m, why = `${E(a, b)} = ${a * b}, and ${E(a * b, m)} = ${p}.`;
  return nq(level, `Find the missing factor: ${E(a, b)} ${X} ___ = ${p}`, m, [[a * b, `${a * b} is ${E(a, b)}. ${why}`], [p / a, `Use both factors, ${a} and ${b}. ${why}`], [m + 1, `${E(a * b, m + 1)} = ${a * b * (m + 1)}. ${why}`], [m - 1, `${E(a * b, m - 1)} = ${a * b * (m - 1)}. ${why}`]], `${m}. ${why}`);
}
/** "Which is equal to 2 × 3 × 6?" */
function asNot(rnd: Rnd, level: Level): Question {
  const [a, b, c] = re(() => { const l = three(rnd, 6, 24, 100); return new Set(l).size === 3 && l[0] * l[1] !== l[0] + l[1] ? l : undefined; }), p = a * b * c;
  const no = (e: string, v: number, w: string): [string, string] => [e, `That is ${v}. ${w}`], yes = pick(rnd, [E(a * b, c), E(a, b * c), E(a * c, b)]);
  return textQ(level, `Which is equal to ${a} ${X} ${b} ${X} ${c}?`, yes, shuffled(rnd, [no(E(a + b, c), (a + b) * c, `${a + b} is ${a} + ${b}, not ${E(a, b)}.`), no(E(a, b + c), a * (b + c), `${b + c} is ${b} + ${c}, not ${E(b, c)}.`), no(E(a + c, b), (a + c) * b, `${a + c} is ${a} + ${c}, not ${E(a, c)}.`), no(E(a * b, c + 1), a * b * (c + 1), `The last factor is ${c}, not ${c + 1}.`)]), `${yes}. Multiply two of the factors first: the product is still ${p}.`);
}
/** "What is 2 × 4 × 3?" (sizes by level) */
const mtThree = (hi: number, lo: number, top: number): Gen => (rnd, level) => {
  const [a, b, c] = three(rnd, hi, lo, top), s = a * b * c, why = `${E(a, b)} = ${a * b}, then ${E(a * b, c)} = ${s}.`;
  return nq(level, `What is ${a} ${X} ${b} ${X} ${c}?`, s, [[a + b + c, `${X} is not +. ${why}`], [a * b + c, `Multiply by ${c} too. ${why}`], [a * b, `Multiply by ${c} too. ${why}`], [s + a * b, `${E(a * b, c)} is ${s}. ${why}`]], `${s}. ${why}`, {}, 150);
};
/** "What is 6 × 0 × 4?" or "7 × 1 × 5" */
function mtZero(rnd: Rnd, level: Level): Question {
  const z = int(rnd, 0, 1), b = int(rnd, 3, 9), c = other(rnd, 2, 9, [b]), s = z * b * c, why = z ? `Times 1 keeps the number: ${E(b, c)} = ${s}.` : `Any number times 0 is 0: ${b} ${X} 0 ${X} ${c} = 0.`;
  return nq(level, `What is ${b} ${X} ${z} ${X} ${c}?`, s, z ? [[b * c + 1, `Times 1 does not add 1. ${why}`], [b + c + 1, `${X} is not +. ${why}`], [b * c - c, `That is ${E(b - 1, c)}. ${why}`], [b * c + c, `That is ${E(b + 1, c)}. ${why}`]] : [[b * c, `Times 0 makes 0. ${why}`], [b + c, `${X} is not +, and times 0 makes 0. ${why}`], [b, `Times 0 makes 0. ${why}`], [c, `Times 0 makes 0. ${why}`]], `${s}. ${why}`);
}
/** "Which product is the greatest?" (three factors) */
function mtMost(rnd: Rnd, level: Level): Question {
  const l = re(() => { const l = [0, 1, 2, 3].map(() => three(rnd, 6, 20, 100)), o = l.map(([a, b, c]) => a * b * c), s = [...o].sort((x, y) => x - y); return new Set(o).size === 4 && s[3] - s[2] <= 12 ? l : undefined; });
  const o = l.map(([a, b, c]) => a * b * c), top = o.indexOf(Math.max(...o)), Es = ([a, b, c]: number[]) => `${a} ${X} ${b} ${X} ${c}`;
  return textQ(level, "Which product is the greatest?", Es(l[top]), l.filter((_, i) => i !== top).map((x): [string, string] => [Es(x), `${Es(x)} = ${x[0] * x[1] * x[2]}, less than ${o[top]}. Work out each product, then compare.`]), `${Es(l[top])}. ${l.map((x) => `${Es(x)} = ${x[0] * x[1] * x[2]}`).join(", ")}.`);
}
/** "There are 2 shelves. Each shelf has 3 boxes, and each box has 4 cups. How many cups are there?" */
function wpShelves(rnd: Rnd, level: Level): Question {
  const [a, b, c] = re(() => { const l = three(rnd, 5, 12, 50); return new Set(l).size === 3 ? l : undefined; }), s = a * b * c, why = `${E(a, b)} = ${a * b} boxes, and ${E(a * b, c)} = ${s} cups.`;
  return nq(level, `There are ${a} shelves. Each shelf has ${b} boxes, and each box has ${c} cups. How many cups are there?`, s, [[a * b, `That counts the boxes. ${why}`], [a + b + c, `${X} is not +. ${why}`], [b * c, `That is one shelf only. ${why}`], [s + c, `That is one box too many. ${why}`]], `${s}. ${why}`);
}
/** "Mei buys 3 packs of stickers. Each pack has 2 rows of 5 stickers. How many stickers does Mei buy?" */
function wpPacks(rnd: Rnd, level: Level): Question {
  const w = who(rnd), [a, b, c] = re(() => { const l = three(rnd, 6, 18, 72); return new Set(l).size === 3 ? l : undefined; }), s = a * b * c, why = `A pack has ${E(b, c)} = ${b * c} stickers, and ${E(a, b * c)} = ${s}.`;
  return nq(level, `${w} buys ${a} packs of stickers. Each pack has ${b} rows of ${c} stickers. How many stickers does ${w} buy?`, s, [[b * c, `That is one pack. ${why}`], [a * b + c, `Multiply all three. ${why}`], [a + b + c, `${X} is not +. ${why}`], [s - b * c, `That is ${a - 1} packs. ${why}`]], `${s}. ${why}`);
}
/** "A bus has 8 rows. Each row has 2 seats on each side of the aisle. How many seats are on the bus?" */
function wpBus(rnd: Rnd, level: Level): Question {
  const r = int(rnd, 5, 10), s = 4 * r, why = `Each row has 2 sides of 2 seats: ${E(2, 2)} = 4. ${E(r, 4)} = ${s}, the same as ${r} ${X} 2 ${X} 2.`;
  return nq(level, `A bus has ${r} rows. Each row has 2 seats on each side of the aisle. How many seats are on the bus?`, s, [[2 * r, `There are 2 sides in each row. ${why}`], [r + 4, `${X} is not +. ${why}`], [s + 4, `That is ${r + 1} rows. ${why}`], [s - 4, `That is ${r - 1} rows. ${why}`]], `${s}. ${why}`);
}
/** "Ana has 4 bags. Each bag has 3 boxes of 5 crayons. Which expression finds how many crayons there are?" */
function wpWhich(rnd: Rnd, level: Level): Question {
  const w = who(rnd), [a, b, c] = re(() => { const l = three(rnd, 8, 24, 100); return new Set(l).size === 3 ? l : undefined; }), R = `${a} ${X} ${b} ${X} ${c}`, why = `${a} bags, ${b} boxes in each, ${c} crayons in each box: ${R} = ${a * b * c}.`;
  return textQ(level, `${w} has ${a} bags. Each bag has ${b} boxes of ${c} crayons. Which expression finds how many crayons there are?`, R, [[`${E(a, b)} + ${c}`, `Each box holds ${c}: multiply. ${why}`], [`${a} + ${b} + ${c}`, `${X} is not +. ${why}`], [E(b, c), `That is one bag. ${why}`], [E(a, b), `That counts the boxes. ${why}`]], `${R}. ${why}`);
}
/** "A crate holds 4 boxes of 6 apples. Lea has 3 crates, and 9 apples are bad. How many good apples are there?" */
function wpCrates(rnd: Rnd, level: Level): Question {
  const w = who(rnd), [k, a, b] = re(() => { const l = three(rnd, 6, 30, 100); return new Set(l).size === 3 ? l : undefined; }), j = other(rnd, 3, 9, [k, a, b]), s = k * a * b, r = s - j;
  const why = `A crate holds ${E(a, b)} = ${a * b} apples. ${E(k, a * b)} = ${s}, and ${s} ${M} ${j} = ${r}.`;
  return nq(level, `A crate holds ${a} boxes of ${b} apples. ${w} has ${k} crates, and ${j} apples are bad. How many good apples are there?`, r, [[s, `Take away the bad apples. ${why}`], [a * b - j, `There are ${k} crates. ${why}`], [s + j, `Take away the bad apples; do not add them. ${why}`], [r - a * b, `That is ${k - 1} crates. ${why}`]], `${r}. ${why}`, {}, 120);
}
/** "Kai packs 48 muffins in boxes. Each box has 2 rows of 4 muffins. How many boxes does Kai fill?" */
function wpBoxes(rnd: Rnd, level: Level): Question {
  const w = who(rnd), [n, a, b] = re(() => { const n = int(rnd, 3, 9), a = int(rnd, 2, 3), b = int(rnd, 3, 5); return n !== a * b && n * a * b <= 100 && n !== b ? [n, a, b] : undefined; }), p = n * a * b;
  const why = `A box holds ${E(a, b)} = ${a * b} muffins. ___ ${X} ${a * b} = ${p}: ${E(n, a * b)} = ${p}, so ${n} boxes.`;
  return nq(level, `${w} packs ${p} muffins in boxes. Each box has ${a} rows of ${b} muffins. How many boxes does ${w} fill?`, n, [[a * b, `${a * b} is the muffins in one box. ${why}`], [p / b, `That counts the rows; a box has ${a} rows. ${why}`], [n + 1, `${n + 1} boxes hold ${(n + 1) * a * b}. ${why}`], [n - 1, `${n - 1} boxes hold ${(n - 1) * a * b}. ${why}`]], `${n}. ${why}`);
}

// ---- 3-7: grids ----
const sq = (r: number, c: number, cover?: number) => arr("square", r, c, cover);
/** "Count the rows and the squares in each row. How many squares are in the grid?" */
function gdCount(rnd: Rnd, level: Level): Question {
  const r = int(rnd, 3, 5), c = other(rnd, 4, 8, [r]), s = r * c, why = `${r} rows of ${c} squares: ${E(r, c)} = ${s}.`;
  return nq(level, "Count the rows and the squares in each row. How many squares are in the grid?", s, [[r + c, `${X} is not +. ${why}`], [s - c, `A row was missed. ${why}`], [s + c, `There are ${r} rows. ${why}`], [2 * (r + c), `That counts the squares around the edge. ${why}`]], `${s}. ${why}`, { pic: sq(r, c) });
}
/** "Which multiplication sentence does the grid show?" */
function gdWhich(rnd: Rnd, level: Level): Question {
  const r = int(rnd, 3, 5), c = other(rnd, 4, 8, [r]), s = r * c, R = `${E(r, c)} = ${s}`, why = `${r} rows of ${c} squares: ${R}.`;
  return textQ(level, "Which multiplication sentence does the grid show?", R, [[`${r} + ${c} = ${r + c}`, `${X} is not +. ${why}`], [`${E(r, c + 1)} = ${r * (c + 1)}`, `Each row has ${c} squares. ${why}`], [`${E(r + 1, c)} = ${(r + 1) * c}`, `There are ${r} rows. ${why}`]], `${R}. ${why}`, { pic: sq(r, c) });
}
/** "The grid has 6 rows of squares. Some rows are under a card. How many squares are in the whole grid?" */
function gdCover(rnd: Rnd, level: Level): Question {
  const r = int(rnd, 5, 7), c = other(rnd, 4, 8, [r]), k = int(rnd, 2, 3), s = r * c, why = `Each row has ${c} squares, and there are ${r} rows: ${E(r, c)} = ${s}.`;
  return nq(level, `The grid has ${r} rows of squares. Some rows are under a card. How many squares are in the whole grid?`, s, [[(r - k) * c, `That is only the rows you see. ${why}`], [r + c, `${X} is not +. ${why}`], [s - c, `A row was missed. ${why}`], [s + c, `There are ${r} rows, not ${r + 1}. ${why}`]], `${s}. ${why}`, { pic: sq(r, c, k) });
}
/** "The grid has 4 rows of 7 squares. One more row is added. How many squares are there now?" */
function gdAdd(rnd: Rnd, level: Level): Question {
  const r = int(rnd, 3, 5), c = other(rnd, 5, 9, [r, r + 1]), s = (r + 1) * c, why = `One more row adds ${c} squares: ${r * c} + ${c} = ${s}, the same as ${E(r + 1, c)}.`;
  return nq(level, `The grid has ${r} rows of ${c} squares. One more row is added. How many squares are there now?`, s, [[r * c, `Add the new row. ${why}`], [r * c + 1, `A row has ${c} squares, not 1. ${why}`], [r * c + r, `A row has ${c} squares, not ${r}. ${why}`], [s + c, `Only one row is added. ${why}`]], `${s}. ${why}`, { pic: sq(r, c) });
}
/** "The grid has 7 rows of 8 squares. Split it into 5 rows and 2 rows. How many squares are in the grid?" */
function gdSplit(rnd: Rnd, level: Level): Question {
  const r = int(rnd, 6, 7), c = other(rnd, 6, 8, [r]), b = r - 5, s = r * c, why = `${E(5, c)} = ${5 * c} and ${E(b, c)} = ${b * c}. ${5 * c} + ${b * c} = ${s}.`;
  return nq(level, `The grid has ${r} rows of ${c} squares. Split it into 5 rows and ${rows(b)}. How many squares are in the grid?`, s, [[5 * c, `Add the other ${rows(b)} too. ${why}`], [5 * c + b, `The other rows hold ${c} squares each. ${why}`], [r + c, `${X} is not +. ${why}`], [s + c, `There are ${r} rows. ${why}`]], `${s}. ${why}`, { pic: sq(r, c) });
}
/** "The grid has 48 squares, 8 in each row. Some rows are under a card. How many rows does the grid have?" */
function gdRows(rnd: Rnd, level: Level): Question {
  const r = int(rnd, 5, 7), c = other(rnd, 4, 9, [r]), k = int(rnd, 2, 3), s = r * c, why = `___ ${X} ${c} = ${s}: ${E(r, c)} = ${s}, so ${r} rows.`;
  return nq(level, `The grid has ${s} squares, ${c} in each row. Some rows are under a card. How many rows does the grid have?`, r, [[r - k, `That is only the rows you see. ${why}`], [c, `${c} is the squares in each row. ${why}`], [r + 1, `${r + 1} rows hold ${(r + 1) * c}. ${why}`], [r - 1, `${r - 1} rows hold ${(r - 1) * c}. ${why}`]], `${r}. ${why}`, { pic: sq(r, c, k) });
}

/** Six questions: slot i of each chapter, easy, easy, medium, medium, hard, hard. */
const Q6 = (...f: Gen[]) => (rnd: Rnd): Question[] => six((i, level) => f[i](rnd, level));
const one = (f: number) => Q6(fArr(f), fCtx(f), fKnow(f), fMiss([f]), fStory(f), fNext(f));
const tf = (S: number[]) => Q6(tfOne(S), tfOrder(S), tfFalse(S), tfEqual(S), tfCompare(S), tfDist(S));
const sort = (S: number[]) => Q6(srtIs(S), srtNotMore(S), srtRange(S), srtFirst(S), srtOdd(S), srtCount(S));
const miss = (S: number[]) => Q6((r, l) => fMiss(S)(r, l), (r, l) => fMiss(S)(r, l), mfRows(S), mfEqual(S), mfPlus(S), mfTickets(S));
const T3 = {
  // 3-1
  dMiss: Q6(dmArr, dmFirst, dmIn, dmBack, dmTake, dmThree),
  dMul: Q6(duArr, duWhich, duUse, duTen, duTeen, duWeeks),
  // 3-2
  x3: one(3), x4: one(4),
  fF: Q6(fxMul(F, 6), fxPic(F), fxRow(F), fxSame(F), fxMore, fxLeft), tfF: tf(F), sF: sort(F), mF: miss(F),
  // 3-3, 3-4
  x6: one(6), x7: one(7), x8: one(8),
  fG: Q6(fxMul(G, 6), fxPic(G), fxRow(G), fxSame(G), fxDiff, fxBoxes), tfG: tf(G), sG: sort(G), mG: miss(G),
  // 3-5
  fA: Q6(fxMul(A, 9), fxPic(A), fxRow(A), fMiss(A), fxTwo, fxTable), sA: sort(A),
  // 3-6
  aProp: Q6(asMiss, asWhich, asTen(true), asIn, asLast, asNot),
  aMul: Q6(mtThree(4, 8, 32), mtZero, mtThree(5, 30, 60), asTen(false), mtThree(9, 60, 100), mtMost),
  aWp: Q6(wpShelves, wpPacks, wpBus, wpWhich, wpCrates, wpBoxes),
  // 3-7
  grid: Q6(gdCount, gdWhich, gdCover, gdAdd, gdSplit, gdRows),
};

// ---- Topic 3 introductions (11s, 12s, teens and numbers past 100: never a question's numbers) ----
const DMI: IntroPart = { heading: "Breaking apart a factor", text: "The distributive property: break one factor into two parts, multiply each part by the other factor, and add the two products. The parts must add up to the whole factor. An array of 12 rows of 11 splits into 10 rows and 2 rows. A part can stand inside parentheses: 11 × 12 is 11 × (10 + 2). Two products with the same factor join into one: 11 groups of a number and 1 more group are 12 groups. Taking away works too: 11 groups are 12 groups take away one group. Three parts work the same way." };
const DUI: IntroPart = { heading: "Multiplying by breaking apart", text: "To find a fact you do not know, break a factor into parts whose facts you know, often 5 and the rest, or 10 and the rest. Multiply each part, then add. When two parts make 10, the sum is the other factor times 10. In a story, days in two weeks or rows planted at two times are the two parts of one multiplication." };
const ONEI = (f: number, tip: string): IntroPart => ({ heading: `${f} as a factor`, text: `${tip} Use a fact you know and add the groups that are missing. A missing factor: count by ${f}s up to the product, or use the fact you know. One more group of ${f} adds ${f} to the product, and one less group takes ${f} away. In two-step stories, find the groups first, then add or take away.` });
const X3I = ONEI(3, "3 × a number is 2 × the number and one more group: double the number, then add it once more. In an array of 3 rows, think of 2 rows and 1 row.");
const X4I = ONEI(4, "4 × a number is the double of 2 × the number: double it, then double again. In an array of 4 rows, think of 2 rows and 2 rows. A dog has 4 legs and a table 4 chairs.");
const X6I = ONEI(6, "6 × a number is 5 × the number and one more group, or the double of 3 × the number. In an array of 6 rows, think of 5 rows and 1 row. An ant has 6 legs; a box can hold 6 eggs.");
const X7I = ONEI(7, "7 × a number is 5 × the number and 2 × the number. In a row of 7, think of 5 and 2. A week has 7 days.");
const X8I = ONEI(8, "8 × a number is the double of 4 × the number. In a row of 8, think of 4 and 4. A spider has 8 legs and an octopus 8 arms.");
const FXI = (s: string): IntroPart => ({ heading: `Facts for ${s}`, text: "Use the strategy of each factor: 2 doubles, 3 is 2 and one more group, 4 doubles twice, 5 is half of 10, 6 is 5 and one more group, 7 is 5 and 2, 8 doubles 4, 9 is 10 take away one group, 10 puts a 0 after the number. Trays: groups × size. Facts next to each other differ by one group. The same product can come from other factors. In stories, find each product, then add, take away or compare." });
const TFI = (s: string): IntroPart => ({ heading: `True or false: ${s}`, text: "A number sentence is true when both sides are worth the same. Work out each side. If a fact is false, say its right product. Changing the order of the factors keeps the product. Two different facts can have the same product. > means greater than and < means less than. Two products with the same factor can be joined: the other factors are added." });
const SRI = (s: string): IntroPart => ({ heading: `Sorting facts: ${s}`, text: "To sort a fact into a box, work out its product first, then read the box: a product, more than a number, a range of numbers, or odd. A product is odd only when both factors are odd. To put facts in order, compare their products. To count the facts with one product, check each fact, the order of its factors included." });
const MFI = (s: string): IntroPart => ({ heading: `Missing factors: ${s}`, text: "A missing factor is the number of groups or the size of each group. Count by the factor you know up to the product, or think of the fact. When both sides are products, work out the side you know first. If a number is added, take it away first. In money stories, take away what is kept, then find how many." });
const FAI: IntroPart = { heading: "Facts up to 10", text: "Every fact up to 10 × 10 has a strategy: doubles for 2, 4 and 8; 5 as half of 10; 3, 6 and 7 from 2 and 5; 9 as 10 take away one group; 10 with a 0 after the number. Facts in a row differ by one group. In a longer expression, multiply first, then add. In a multiplication table, the number where a row and a column meet is their product." };
const API: IntroPart = { heading: "The associative property", text: "With three factors, multiply two of them first, then multiply by the third. The associative property: you can group them either way, and the product is the same. Parentheses show what to multiply first. A 2 and a 5 make 10, which is easy to multiply. To find a missing third factor, multiply the two you know first. Adding two factors is not the same as multiplying them." };
const AMI: IntroPart = { heading: "Multiplying three numbers", text: "Multiply two of the numbers, then multiply the product by the third. Look for a 2 and a 5: together they make 10. Times 0 makes 0; times 1 keeps the number. To compare, work out each product." };
const AWI: IntroPart = { heading: "Three-factor stories", text: "Find the three numbers: how many big groups, how many small groups in each, and how many things in each small group. Multiply all three. A seat on each side of an aisle is 2 groups in each row. If some things are bad or the total is known, use the product to take away or to find a missing factor." };
const GDI: IntroPart = { heading: "Grids of squares", text: "A grid has rows of squares. Count the rows and the squares in one row, then multiply. Each row has the same number of squares, so rows under a card still count. One more row adds one row of squares. A grid splits into two smaller grids. If the total and one row are known, find how many rows." };

const T3I = {
  dMiss: [DMI, ex("12 × 11 = 10 × 11 + 2 × 11 = 110 + 22, so 132. 11 × 12 = 11 × (10 + 2). 11 × 11 is 11 × 12 take away one 11: 121.")],
  dMul: [DUI, ex("11 × 13: 11 × 10 = 110 and 11 × 3 = 33, so 143. 11 × 4 + 11 × 6 = 11 × 10 = 110.")],
  x3: [X3I, ex("3 × 12: 2 × 12 is 24, and one more 12 makes 36. 3 × 13 is one 3 more than 3 × 12: 39. 12 tricycles have 36 wheels.")],
  x4: [X4I, ex("4 × 12: 2 × 12 is 24, and 24 doubled is 48. 4 × 13 is one 4 more: 52. 12 tables, 5 chairs empty: 48 take away 5 is 43 children.")],
  fF: [FXI("2, 3, 4, 5 and 10"), ex("4 × 12 = 48, and 3 × 16 = 48 too. 10 × 12 = 120. 12 sheets of 10 stickers are 120 stickers.")],
  tfF: [TFI("2, 3, 4, 5 and 10"), ex("3 × 12 = 36 is true. 4 × 12 = 44 is false: 4 × 12 = 48. 4 × 12 > 3 × 15 is true, because 48 > 45.")],
  sF: [SRI("2, 3, 4, 5 and 10"), ex("2 × 60, 10 × 12 and 4 × 30 all belong in the box \"Product is 120\". 5 × 11 = 55 is odd.")],
  mF: [MFI("2, 3, 4, 5 and 10"), ex("___ × 4 = 48: it is 12. ___ × 3 = 4 × 12: 48 is 16 × 3, so 16. 5 × ___ + 2 = 62: take away 2, and 60 is 5 × 12.")],
  x6: [X6I, ex("6 × 12: 5 × 12 is 60, and one more 12 makes 72. 12 boxes of 6 eggs hold 72 eggs. 6 × 13 is one 6 more: 78.")],
  x7: [X7I, ex("7 × 12: 5 × 12 is 60 and 2 × 12 is 24, together 84. 12 weeks have 84 days. 7 × 13 is one 7 more: 91.")],
  x8: [X8I, ex("8 × 12: 4 × 12 is 48, and 48 doubled is 96. 8 × 13 is one 8 more: 104. 12 spiders have 96 legs.")],
  fG: [FXI("6, 7, 8 and 9"), ex("9 × 12 is 120 take away 12: 108. 8 × 12 = 96, and 9 × 12 is one 12 more. 6 × 12 = 72 = 8 × 9.")],
  tfG: [TFI("6, 7, 8 and 9"), ex("7 × 12 = 84 is true. 8 × 12 = 94 is false: 8 × 12 = 96. 6 × 12 < 7 × 11 is true, because 72 < 77.")],
  sG: [SRI("6, 7, 8 and 9"), ex("6 × 20, 8 × 15 and 12 × 10 belong in the box \"Product is 120\". 7 × 11 = 77 is odd; 6 × 11 = 66 is even.")],
  mG: [MFI("6, 7, 8 and 9"), ex("___ × 8 = 96: it is 12. ___ × 6 = 8 × 9: 72 is 12 × 6, so 12. 7 × ___ + 4 = 88: take away 4, and 84 is 7 × 12.")],
  fA: [FAI, ex("12 × 9 + 11 × 2 = 108 + 22 = 130. In a multiplication table, row 11 and column 12 meet at 132.")],
  sA: [SRI("facts up to 10"), ex("11 × 12 = 132 belongs in the box \"From 130 to 139\". 11 × 11 = 121 is odd: odd × odd.")],
  aProp: [API, ex("(2 × 6) × 11 = 2 × (6 × 11) = 132. 2 × 11 × 5: 2 × 5 = 10, then 10 × 11 = 110. 2 × 6 × 11 is not 8 × 11.")],
  aMul: [AMI, ex("2 × 6 × 11: 2 × 6 = 12, then 12 × 11 = 132. 5 × 11 × 2 = 10 × 11 = 110. 11 × 1 × 12 = 132.")],
  aWp: [AWI, ex("2 shelves of 6 boxes of 11 cups: 2 × 6 × 11 = 132 cups. 132 cups in boxes of 2 rows of 6: 12 in a box, 11 boxes.")],
  grid: [GDI, ex("A grid of 11 rows of 12 squares has 11 × 12 = 132 squares. One more row makes 144 squares.")],
};

export const CHAPTERS: GkChapter[] = [
  C("3.1.1", T3I.dMiss, T3.dMiss),
  C("3.1.2", T3I.dMul, T3.dMul),
  C("3.2.1", T3I.x3, T3.x3),
  C("3.2.2", T3I.x4, T3.x4),
  C("3.2.3", T3I.fF, T3.fF),
  C("3.2.4", T3I.tfF, T3.tfF),
  C("3.2.5", T3I.sF, T3.sF),
  C("3.2.6", T3I.mF, T3.mF),
  C("3.3.1", T3I.x6, T3.x6),
  C("3.3.2", T3I.x7, T3.x7),
  C("3.4.1", T3I.x8, T3.x8),
  C("3.4.2", T3I.fG, T3.fG),
  C("3.4.3", T3I.tfG, T3.tfG),
  C("3.4.4", T3I.sG, T3.sG),
  C("3.4.5", T3I.mG, T3.mG),
  C("3.5.1", T3I.fA, T3.fA),
  C("3.5.2", T3I.sA, T3.sA),
  C("3.6.1", T3I.aProp, T3.aProp),
  C("3.6.2", T3I.aMul, T3.aMul),
  C("3.6.3", T3I.aWp, T3.aWp),
  C("3.7.1", T3I.grid, T3.grid),
];
