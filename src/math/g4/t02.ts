// Math mode M9, Grade 4 Topic 2
// ==== Topic 2: Fluently Add and Subtract Multi-Digit Whole Numbers. Grade 2 adds and subtracts three-digit numbers with
// blocks, number lines and columns; Grade 3 (Topics 8, 9) names the properties of addition, uses compensation, adds and
// subtracts within 1,000 (also across zeros), finds missing digits and estimates by rounding to the nearest ten or
// hundred; Grade 3 Topic 11 solves two-step word problems to 100. Topic 2 goes further (Common Core 4.NBT.B.4, 4.NBT.A.3,
// 4.OA.A.3): numbers to one million written with commas; mental math with friendly pairs of whole thousands,
// compensation and "give and take" on five-digit numbers; the properties in equations with blanks, which equation shows
// a property, and why they fail for subtraction (taking away two numbers is taking away their sum); three-digit work in
// Grade 4 forms (sums past 1,000, the unknown first or in the middle, the same change to both numbers, b − c first);
// estimates by rounding to the nearest thousand or ten thousand (which sum or difference has an estimate, whether the
// exact answer is more or less, whether an answer is reasonable, how many more are needed); the column method with every
// regrouping, three addends, a forgotten carry or regrouping, the smaller digit taken from the bigger, which addition
// checks a subtraction; one and two missing digits; subtraction across zeros (also by taking 1 from both numbers);
// multi-step stories, comparison stories (also "more" when the unknown is the smaller number), and equations with n for
// the unknown. Grade 4's own story sentences (a stadium, a museum, a website, a bridge, a zoo, schools collecting cans,
// a factory, a store, a library). No measurement units, so no Metric and US versions. The wrong answers are the common
// slips: a carry or a regrouping left out, the smaller digit taken from the bigger, one number left out, adding instead
// of subtracting, rounding the wrong way or at the wrong place, the extra added instead of taken away. ====
import { ex, type GkChapter, int, pick, type Rnd, shuffled } from "../gk";
import type { IntroPart, Level, Question } from "../course";
import { textQ } from "../g1";
import { type Cand, C, cm, type Gen, nqC, Q6, re, type TCand, who } from "./shared";

const M = "−";
const PL = ["ones", "tens", "hundreds", "thousands", "ten thousands", "hundred thousands", "millions"];
const SG = ["one", "ten", "hundred", "thousand", "ten thousand", "hundred thousand"];
const dig = (n: number) => String(n).split("").reverse().map(Number);
const len = (n: number) => String(n).length;
const rn = (rnd: Rnd, L: number) => int(rnd, 10 ** (L - 1), 10 ** L - 1);
const I = (heading: string, text: string, e: string): IntroPart[] => [{ heading, text }, ex(e)];
const P = (a: number, b: number) => `${cm(a)} + ${cm(b)}`;
const S = (a: number, b: number) => `${cm(a)} ${M} ${cm(b)}`;

// ---- the introductions never answer: no question shows a sum or difference written in an introduction ----
const BAN: string[] = [];
const dc = (t: string) => t.replace(/(\d),(?=\d{3})/g, "$1");
const esc = (e: string) => e.replace(/[+]/g, "\\+");
const hit = (q: Question) => { const t = dc(q.question), a = dc(q.answer); return BAN.some((e) => new RegExp(`(?:^|[^\\d])${esc(e)}(?!\\d)`).test(t) || new RegExp(`^${esc(e)}(?!\\d)`).test(a)); };
const G = (g: Gen): Gen => (rnd, level) => re(() => { const q = g(rnd, level); return hit(q) ? undefined : q; });
const Q = (...f: Gen[]) => Q6(...f.map(G));

// ---- column addition and subtraction, and their slips ----
/** The places p that carry a 1 into p + 1 when a + b is added in columns. */
const carries = (a: number, b: number) => { const A = dig(a), B = dig(b), out: number[] = []; let c = 0; for (let p = 0; p < Math.max(A.length, B.length); p++) { c = (A[p] ?? 0) + (B[p] ?? 0) + c >= 10 ? 1 : 0; if (c) out.push(p); } return out; };
/** The places p that regroup 1 from p + 1 when b is taken from a in columns. */
const borrows = (a: number, b: number) => { const A = dig(a), B = dig(b), out: number[] = []; let k = 0; for (let p = 0; p < A.length; p++) { k = A[p] - k - (B[p] ?? 0) < 0 ? 1 : 0; if (k) out.push(p); } return out; };
const noCarry = (a: number, b: number) => { const A = dig(a), B = dig(b); let r = 0; for (let p = 0; p < Math.max(A.length, B.length); p++) r += (((A[p] ?? 0) + (B[p] ?? 0)) % 10) * 10 ** p; return r; };
const bigSmall = (a: number, b: number) => { const A = dig(a), B = dig(b); let r = 0; for (let p = 0; p < A.length; p++) r += Math.abs(A[p] - (B[p] ?? 0)) * 10 ** p; return r; };
const addHow = (a: number, b: number) => `Line up the places and add from the ones; carry 1 when a place makes 10 or more: ${P(a, b)} = ${cm(a + b)}.`;
const subHow = (a: number, b: number) => `Line up the places and subtract from the ones; when a top digit is too small, regroup 1 from the next place: ${S(a, b)} = ${cm(a - b)}. Check: ${P(a - b, b)} = ${cm(a)}.`;
const addC = (a: number, b: number, how: string): Cand[] => {
  const s = a + b, cs = carries(a, b), L = Math.max(len(a), len(b)), out: Cand[] = [];
  if (cs.length) out.push([noCarry(a, b), `The carried 1s were left out. ${how}`]);
  for (const p of cs) out.push([s - 10 ** (p + 1), `The 1 carried into the ${PL[p + 1]} place was left out. ${how}`]);
  for (let p = 0; p < L - 1; p++) if (!cs.includes(p)) out.push([s + 10 ** (p + 1), `The ${PL[p]} make less than 10, so no 1 is carried into the ${PL[p + 1]}. ${how}`]);
  return out;
};
const subC = (a: number, b: number, how: string): Cand[] => {
  const d = a - b, bs = borrows(a, b), out: Cand[] = [];
  if (bs.length) out.push([bigSmall(a, b), `Where the top digit is smaller, regroup first; do not take the smaller digit from the bigger one. ${how}`]);
  for (const p of bs) out.push([d + 10 ** (p + 1), `After regrouping, the ${PL[p + 1]} digit on top must be 1 less. ${how}`]);
  for (let p = 0; p < len(a) - 1; p++) if (!bs.includes(p) && d - 10 ** (p + 1) > 0) out.push([d - 10 ** (p + 1), `Nothing is regrouped from the ${PL[p + 1]}: the ${PL[p]} digit on top is big enough. ${how}`]);
  out.push([a + b, `That adds the numbers. ${how}`]);
  return out;
};
/** Two numbers of La and Lb digits whose sum carries in at least k places (and stays below one million). */
const addPair = (rnd: Rnd, La: number, Lb: number, k: number, max = 999999) => re((): [number, number] | undefined => { const a = rn(rnd, La), b = rn(rnd, Lb), lo = max > 999 && La <= 3 && Lb <= 3 ? 1000 : 0; return a + b <= max && a + b >= lo && carries(a, b).length >= k ? [a, b] : undefined; });
/** a − b with a of La digits and b of Lb digits, regrouping in at least k places. */
const subPair = (rnd: Rnd, La: number, Lb: number, k: number) => re((): [number, number] | undefined => { const a = rn(rnd, La), b = rn(rnd, Lb); return a > b && len(a - b) >= Math.max(2, La - 1) && borrows(a, b).length >= k ? [a, b] : undefined; });
const u3 = (n: number) => 10 ** Math.max(0, len(n) - 3);

// ---- 2-1: mental math and properties ----
/** A number of L digits that ends in 0 with no 0 in its hundreds and tens: 2,350. */
const tens = (rnd: Rnd, L: number) => re(() => { const x = rn(rnd, L - 1) * 10; return dig(x)[1] && dig(x)[2] ? x : undefined; });
/** "Use properties to add mentally: 2,350 + 4,817 + 650. What is the sum?" (a friendly pair at both ends) */
const pr3: Gen = (rnd, level) => {
  const A = tens(rnd, 4), Cc = 1000 - (A % 1000), B = re(() => { const x = rn(rnd, 4); return x % 10 ? x : undefined; }), [x, z] = pick(rnd, [[A, Cc], [Cc, A]]), s = A + B + Cc;
  const how = `Add the friendly pair first (the order and the grouping may change): ${P(A, Cc)} = ${cm(A + Cc)}. Then ${P(A + Cc, B)} = ${cm(s)}.`;
  return nqC(level, `Use properties to add mentally: ${cm(x)} + ${cm(B)} + ${cm(z)}. What is the sum?`, s,
    [[A + B, `That leaves out ${cm(Cc)}. ${how}`], [s - 1000, `${P(A, Cc)} is ${cm(A + Cc)}, not ${cm(A + Cc - 1000)}. ${how}`], [B + Cc, `That leaves out ${cm(A)}. ${how}`], [s + 1000, `${P(A, Cc)} is ${cm(A + Cc)}, not ${cm(A + Cc + 1000)}. ${how}`]], how, 100);
};
/** "To add 3,460 + 1,875 + 540 mentally, which two numbers make a whole thousand when you add them first?" */
const prPair = (L: number): Gen => (rnd, level) => {
  const A = tens(rnd, L), Cc = int(rnd, 1, 3) * 1000 + 1000 - (A % 1000), B = re(() => { const x = rn(rnd, L - 1); return x % 10 ? x : undefined; }), l = shuffled(rnd, [A, B, Cc]);
  const two = (p: number, q: number) => (l.indexOf(p) < l.indexOf(q) ? `${cm(p)} and ${cm(q)}` : `${cm(q)} and ${cm(p)}`), w = `${P(A, Cc)} = ${cm(A + Cc)}, a whole thousand.`;
  return textQ(level, `To add ${l.map(cm).join(" + ")} mentally, which two numbers make a whole thousand when you add them first?`, two(A, Cc),
    [[two(A, B), `${P(A, B)} = ${cm(A + B)}: not a whole thousand. ${w}`], [two(B, Cc), `${P(B, Cc)} = ${cm(B + Cc)}: not a whole thousand. ${w}`], ["None: add them in order", `Adding in any order gives the same sum, so a friendly pair can go first. ${w}`]], `${two(A, Cc)}. ${w}`);
};
/** "What is 4,998 + 2,365? Think of 4,998 as 5,000 − 2." */
const prComp = (L: number): Gen => (rnd, level) => {
  const T = int(rnd, 2, 9) * 10 ** (L - 1), k = int(rnd, 1, 3), A = T - k, B = rn(rnd, L), s = A + B;
  const how = `${P(T, B)} = ${cm(T + B)}; ${cm(A)} is ${k} less than ${cm(T)}, so take ${k} away: ${cm(s)}.`;
  return nqC(level, `What is ${P(A, B)}? Think of ${cm(A)} as ${S(T, k)}.`, s, [[T + B + k, `${cm(A)} is ${k} less than ${cm(T)}: take ${k} away, do not add it. ${how}`], [T + B, `Take the ${k} away too. ${how}`], [s - 10, `That is 10 too little. ${how}`], [s + 10 + k, `That adds ${k} and 10 too many. ${how}`]], how, 1);
};
/** "Use properties to add mentally: 12,450 + 3,760 + 7,550 + 1,240. What is the sum?" (two friendly pairs) */
const pr4: Gen = (rnd, level) => {
  const [A, B, Cc, D] = re(() => {
    const a = tens(rnd, 5), c = int(rnd, 1, 9) * 1000 + 1000 - (a % 1000), b = re(() => { const x = rn(rnd, 4); return x % 10 ? x : undefined; }), d = int(rnd, 1, 9) * 1000 + 1000 - (b % 1000);
    return a + b + c + d < 1000000 ? [a, b, c, d] : undefined;
  });
  const s = A + B + Cc + D, how = `Make two friendly pairs: ${P(A, Cc)} = ${cm(A + Cc)} and ${P(B, D)} = ${cm(B + D)}. Then ${P(A + Cc, B + D)} = ${cm(s)}.`;
  return nqC(level, `Use properties to add mentally: ${cm(A)} + ${cm(B)} + ${cm(Cc)} + ${cm(D)}. What is the sum?`, s,
    [[s - D, `That leaves out ${cm(D)}. ${how}`], [s - 1000, `Each pair makes a whole thousand: count its carried thousand. ${how}`], [s + 1000, `That counts one thousand too many. ${how}`], [s - 2000, `Both pairs carry a thousand. ${how}`]], how, 1000);
};
/** "What number makes this true? (24,600 + 5,380) + 3,870 = 24,600 + (___ + 3,870)" */
const prAssoc: Gen = (rnd, level) => {
  const [A, B, Cc] = [rn(rnd, 5), rn(rnd, 5), rn(rnd, 4)], how = `The associative property: the grouping may change, but the same three numbers stay on both sides. The blank is ${cm(B)}.`;
  return nqC(level, `What number makes this true? (${P(A, B)}) + ${cm(Cc)} = ${cm(A)} + (___ + ${cm(Cc)})`, B, [[Cc, `${cm(Cc)} is already on the right side. ${how}`], [A, `${cm(A)} is already on the right side. ${how}`], [A + B, `Only one number goes in the blank. ${how}`], [B + Cc, `${cm(Cc)} is already added in the ( ). ${how}`]], how, 1000);
};
/** "Kai adds 29,996 + 46,385 by adding 4 to 29,996 and taking 4 from 46,385. What is the sum?" */
const prGive: Gen = (rnd, level) => {
  const T = int(rnd, 2, 8) * 10000, k = int(rnd, 2, 9), A = T - k, B = re(() => { const x = rn(rnd, 5); return x + A < 1000000 && x % 10 >= k ? x : undefined; }), s = A + B, nm = who(rnd);
  const how = `${cm(A)} + ${k} = ${cm(T)} and ${S(B, k)} = ${cm(B - k)}: the sum stays the same, ${P(T, B - k)} = ${cm(s)}.`;
  return nqC(level, `${nm} adds ${P(A, B)} by adding ${k} to ${cm(A)} and taking ${k} from ${cm(B)}. What is the sum?`, s, [[T + B, `${nm} must also take ${k} from ${cm(B)}. ${how}`], [s - 2 * k, `${k} was added once and taken once: nothing changes. ${how}`], [T + B + k, `That adds ${k} to both numbers. ${how}`], [s - 10, `That is 10 too little. ${how}`]], how, 1);
};

const PROPS = ["Commutative property", "Associative property", "Identity property", "No property: the sums are different"];
/** "Which property does 45,300 + 2,710 = 2,710 + 45,300 show?" */
const ppName = (assoc: boolean): Gen => (rnd, level) => {
  const [A, B, Cc] = [rn(rnd, 5), rn(rnd, 5), rn(rnd, 4)], eq = assoc ? `(${P(A, B)}) + ${cm(Cc)} = ${cm(A)} + (${P(B, Cc)})` : `${P(A, B)} = ${P(B, A)}`;
  const w = assoc ? "The numbers stay in the same order; only the grouping, with ( ), changes. That is the associative property." : "The same two numbers are added in another order. That is the commutative property.";
  const r = PROPS[assoc ? 1 : 0];
  return textQ(level, `Which property does ${eq} show?`, r, PROPS.filter((x) => x !== r).map((x): TCand => [x, x.startsWith("No") ? `Both sides have the same sum. ${w}` : x.startsWith("Identity") ? `The identity property adds 0. ${w}` : `${x.split(" ")[0]} is not the change shown here. ${w}`]), `${r}. ${w}`);
};
/** "What number makes this true? 45,300 + 2,710 = 2,710 + ___" */
const ppComm: Gen = (rnd, level) => {
  const [A, B] = re(() => { const a = rn(rnd, 5), b = rn(rnd, 4); return a !== b ? [a, b] : undefined; }), how = `The commutative property: the same two numbers in another order have the same sum. The blank is ${cm(A)}.`;
  return nqC(level, `What number makes this true? ${P(A, B)} = ${cm(B)} + ___`, A, [[B, `${cm(B)} is already on the right side. ${how}`], [A + B, `${cm(B)} + ${cm(A + B)} is more than ${P(A, B)}. ${how}`], [A - B, `Nothing is taken away. ${how}`]], how, 1000);
};
/** "Which equation shows the associative property of addition?" */
const ppWhich = (assoc: boolean): Gen => (rnd, level) => {
  const [A, B, Cc] = [int(rnd, 200000, 850000), rn(rnd, 5), rn(rnd, 4)], comm = `${P(A, B)} = ${P(B, A)}`, asc = `(${P(A, B)}) + ${cm(Cc)} = ${cm(A)} + (${P(B, Cc)})`;
  const r = assoc ? asc : comm, w = assoc ? "The associative property changes only the grouping, with ( )." : "The commutative property changes only the order of the numbers.";
  return textQ(level, `Which equation shows the ${assoc ? "associative" : "commutative"} property of addition?`, r,
    [[assoc ? comm : asc, `That shows the ${assoc ? "commutative" : "associative"} property. ${w}`], [`${S(A, B)} = ${S(B, A)}`, `That is not true: the order matters when you subtract. ${w}`], [`(${S(A, B)}) ${M} ${cm(Cc)} = ${cm(A)} ${M} (${S(B, Cc)})`, `That is not true: (${S(A, B)}) ${M} ${cm(Cc)} is ${cm(A - B - Cc)}, but ${cm(A)} ${M} (${S(B, Cc)}) is ${cm(A - B + Cc)}. ${w}`]], `${r}. ${w}`);
};
/** "Which is true?" one true equation (a property, or taking away two numbers as their sum) and three false ones */
const ppTrue: Gen = (rnd, level) => {
  const [A, B, Cc] = [int(rnd, 200000, 850000), rn(rnd, 5), rn(rnd, 4)], sub = pick(rnd, [true, false]);
  const r = sub ? `(${S(A, B)}) ${M} ${cm(Cc)} = ${cm(A)} ${M} (${P(B, Cc)})` : `${cm(A)} + (${P(B, Cc)}) = (${P(A, Cc)}) + ${cm(B)}`;
  const w = sub ? `Taking away ${cm(B)} and then ${cm(Cc)} takes away ${cm(B + Cc)} in all: both sides are ${cm(A - B - Cc)}.` : `The same three numbers are added in another order and grouping: both sides are ${cm(A + B + Cc)}.`;
  return textQ(level, "Which is true?", r, [
    [`${S(A, B)} = ${S(B, A)}`, `The order matters when you subtract: ${S(A, B)} is ${cm(A - B)}, and ${cm(B)} is less than ${cm(A)}.`],
    [`(${S(A, B)}) ${M} ${cm(Cc)} = ${cm(A)} ${M} (${S(B, Cc)})`, `The grouping matters when you subtract: the left side is ${cm(A - B - Cc)}, the right side ${cm(A - B + Cc)}.`],
    [`${S(A, B)} + ${cm(Cc)} = ${cm(A)} ${M} (${P(B, Cc)})`, `The left side adds ${cm(Cc)} back: it is ${cm(A - B + Cc)}, the right side ${cm(A - B - Cc)}.`]], `${r}. ${w}`);
};
/** "Lea says 52,300 − 18,040 = 18,040 − 52,300, because the order of the numbers never changes the answer. Is Lea right?" */
const ppArg: Gen = (rnd, level) => {
  const A = rn(rnd, 5), B = re(() => { const x = rn(rnd, 5); return x < A ? x : undefined; }), nm = who(rnd), r = "No: the order matters when you subtract";
  const w = `The commutative property is for adding: ${P(A, B)} = ${P(B, A)}. But ${S(A, B)} = ${cm(A - B)}, and ${cm(B)} is less than ${cm(A)}, so ${S(B, A)} cannot be ${cm(A - B)}.`;
  return textQ(level, `${nm} says ${S(A, B)} = ${S(B, A)}, because the order of the numbers never changes the answer. Is ${nm} right?`, r,
    [["Yes: that is the commutative property", `The commutative property is only for adding. ${w}`], ["Yes: both sides use the same numbers", `The same numbers in another order give another difference. ${w}`], ["No: it is the associative property", `The associative property is about grouping, and it is not true for subtracting either. ${w}`]], `${r}. ${w}`);
};

/** "Find 756 + 497 mentally." (the second number is 1 to 3 less than a hundred) */
const msAdd: Gen = (rnd, level) => {
  const h = int(rnd, 3, 9) * 100, k = int(rnd, 1, 3), B = h - k, A = re(() => { const x = rn(rnd, 3); return x + B >= 1000 && x % 10 ? x : undefined; }), s = A + B;
  const how = `${cm(B)} is ${k} less than ${h}: ${P(A, h)} = ${cm(A + h)}, then take ${k} away: ${cm(s)}.`;
  return nqC(level, `Find ${P(A, B)} mentally.`, s, [[A + h + k, `${cm(B)} is ${k} less than ${h}: take ${k} away, do not add it. ${how}`], [A + h, `Take the ${k} away too. ${how}`], [s - 100, `That is 100 too little. ${how}`], [s + 100, `That is 100 too much. ${how}`]], how, 1);
};
/** "Find 821 − 396 mentally." */
const msSub: Gen = (rnd, level) => {
  const h = int(rnd, 2, 7) * 100, k = int(rnd, 1, 4), B = h - k, A = re(() => { const x = int(rnd, h + 20, 999); return x % 10 ? x : undefined; }), d = A - B;
  const how = `${B} is ${k} less than ${h}: ${S(A, h)} = ${A - h}; that took away ${k} too many, so add ${k} back: ${d}.`;
  return nqC(level, `Find ${S(A, B)} mentally.`, d, [[A - h - k, `That took away ${k} too many: add ${k} back, do not take it away. ${how}`], [A - h, `Add the ${k} back. ${how}`], [d + 10, `That is 10 too much. ${how}`], [d - 10, `That is 10 too little. ${how}`]], how, 1);
};
/** "n − 268 = 435. What is n?" */
const nStart = (L: number, max: number): Gen => (rnd, level) => {
  const [b, c] = addPair(rnd, L, L, 1, max), n = b + c, how = `n is the number you start with: add back what was taken away, ${P(c, b)} = ${cm(n)}. Check: ${S(n, b)} = ${cm(c)}.`;
  return nqC(level, `n ${M} ${cm(b)} = ${cm(c)}. What is n?`, n, [[Math.abs(c - b), `That subtracts; n is the whole, so add. ${how}`], ...addC(c, b, how)], how, u3(n));
};
/** "812 − n = 375. What is n?" */
const nMid = (La: number, Lb: number): Gen => (rnd, level) => {
  const [a, c] = subPair(rnd, La, Lb, 1), n = a - c, how = `n is the part taken away: ${S(a, c)} = ${cm(n)}. Check: ${S(a, n)} = ${cm(c)}.`;
  return nqC(level, `${cm(a)} ${M} n = ${cm(c)}. What is n?`, n, [[a + c, `That adds; n is a part of ${cm(a)}, so subtract. ${how}`], ...subC(a, c, how).filter(([x]) => x !== a + c)], how, u3(n));
};
/** "Which has the same value as 645 − 298?" */
const msSame: Gen = (rnd, level) => {
  const h = int(rnd, 2, 6) * 100, k = int(rnd, 1, 4), B = h - k, A = re(() => { const x = int(rnd, h + 30, 995); return x % 10 && x % 10 !== k ? x : undefined; }), d = A - B;
  const w = `Adding ${k} to both numbers keeps the difference: ${S(A + k, h)} = ${d}, the same as ${S(A, B)}.`;
  return textQ(level, `Which has the same value as ${S(A, B)}?`, S(A + k, h), [[S(A - k, h), `${S(A - k, h)} = ${A - k - h}: add ${k} to both numbers, not ${k} to one and ${k} less to the other. ${w}`], [S(A + k, B), `${S(A + k, B)} = ${A + k - B}: ${k} was added to one number only. ${w}`], [S(A, h), `${S(A, h)} = ${A - h}: that takes away ${k} too many. ${w}`]], `${S(A + k, h)}. ${w}`);
};
/** "Find 476 + 398 − 396 mentally." (find 398 − 396 first) */
const msThree: Gen = (rnd, level) => {
  const A = re(() => { const x = rn(rnd, 3); return x % 10 ? x : undefined; }), j = int(rnd, 2, 9), Cc = int(rnd, 150, 980), B = Cc + j, r = A + j;
  if (B > 999) return msThree(rnd, level);
  const how = `${S(B, Cc)} is only ${j}, so add ${j}: ${A} + ${j} = ${cm(r)}.`;
  return nqC(level, `Find ${P(A, B)} ${M} ${Cc} mentally.`, r, [[A - j, `${B} is more than ${Cc}, so the answer is ${j} more than ${A}, not less. ${how}`], [A + B, `That leaves out the ${Cc} taken away. ${how}`], [A + 2 * j, `${B} and ${Cc} are ${j} apart, not ${2 * j}. ${how}`], [A + j + 10, `That is 10 too much. ${how}`]], how, 1);
};

// ---- 2-2: estimate ----
const rd = (n: number, u: number) => Math.round(n / u) * u;
/** A number of L digits for rounding to u: the digit that decides is not 5, and it is not a whole u. */
const forR = (rnd: Rnd, L: number, u: number, dir?: "up" | "down") => re(() => { const x = rn(rnd, L), dd = dig(x)[len(u) - 2]; return x % u && dd !== 5 && (!dir || (dir === "up" ? dd > 5 : dd < 5)) ? x : undefined; });
const rHow = (x: number, u: number) => `${cm(x)} rounds ${rd(x, u) > x ? "up" : "down"} to ${cm(rd(x, u))}`;
const estHow = (a: number, b: number, op: string, u: number) => `${rHow(a, u)} and ${rHow(b, u)}: ${cm(rd(a, u))} ${op} ${cm(rd(b, u))} = ${cm(op === "+" ? rd(a, u) + rd(b, u) : rd(a, u) - rd(b, u))}.`;
const other = (x: number, u: number) => (rd(x, u) > x ? rd(x, u) - u : rd(x, u) + u);
/** the estimate's slips: a number rounded the wrong way, rounding at the next place, the exact answer rounded */
const estC = (a: number, b: number, op: string, u: number, how: string): Cand[] => {
  const f = (x: number, y: number) => (op === "+" ? x + y : x - y), e = f(rd(a, u), rd(b, u));
  return [[f(other(a, u), rd(b, u)), `${cm(a)} rounds to ${cm(rd(a, u))}, not ${cm(other(a, u))}. ${how}`], [f(rd(a, u), other(b, u)), `${cm(b)} rounds to ${cm(rd(b, u))}, not ${cm(other(b, u))}. ${how}`],
    [f(rd(a, 10 * u), rd(b, 10 * u)), `That rounds to the nearest ${SG[len(u)]}. ${how}`], [f(Math.floor(a / u) * u, Math.floor(b / u) * u), `That drops the digits after the ${SG[len(u) - 1]}s instead of rounding. ${how}`], [e + u, `That is ${cm(u)} too much. ${how}`]].filter(([x]) => x !== e && (x as number) > 0) as Cand[];
};
/** two numbers for an estimate; a − b keeps its rounded numbers apart */
const estPair = (rnd: Rnd, L: number, u: number, op: string) => re((): [number, number] | undefined => { const a = forR(rnd, L, u), b = forR(rnd, L - 1 > len(u) ? pick(rnd, [L, L - 1]) : L, u); return op === "+" ? (a + b < 1000000 ? [a, b] : undefined) : rd(a, u) - rd(b, u) >= 2 * u && a > b ? [a, b] : undefined; });
/** "Round each number to the nearest thousand to estimate 46,382 + 27,915. What is the estimate?" */
const esR = (L: number, k: number, op: string): Gen => (rnd, level) => {
  if (op === M) rnd();
  const u = 10 ** k, [a, b] = estPair(rnd, L, u, op), e = op === "+" ? rd(a, u) + rd(b, u) : rd(a, u) - rd(b, u), how = estHow(a, b, op, u);
  return nqC(level, `Round each number to the nearest ${SG[k]} to estimate ${cm(a)} ${op} ${cm(b)}. What is the estimate?`, e, estC(a, b, op, u, how), how, u);
};
/** "Which sum is about 80,000 when each number is rounded to the nearest thousand?" */
const esWhich = (L: number, k: number, op: string): Gen => (rnd, level) => {
  const u = 10 ** k, [a, b] = re(() => { const x = estPair(rnd, L, u, op); return len(x[0] + u) === len(x[0]) && len(x[1] - u) === len(x[1]) && x[0] - u > x[1] + u ? x : undefined; });
  const f = (x: number, y: number) => (op === "+" ? x + y : x - y), T = f(rd(a, u), rd(b, u)), show = (x: number, y: number) => `${cm(x)} ${op} ${cm(y)}`;
  const opts: [number, number][] = ([[a + u, b], [a - u, b], [a, b + 2 * u], [a, b - 2 * u]] as [number, number][]).filter(([, y]) => len(y) === len(b));
  return textQ(level, `Which ${op === "+" ? "sum" : "difference"} is about ${cm(T)} when each number is rounded to the nearest ${SG[k]}?`, show(a, b),
    shuffled(rnd, opts).map(([x, y]): TCand => [show(x, y), `${show(x, y)} is about ${cm(f(rd(x, u), rd(y, u)))}: ${estHow(x, y, op, u)}`]), `${show(a, b)}. ${estHow(a, b, op, u)}`);
};
const SUMW = ["More: both numbers were rounded down", "Less: both numbers were rounded up", "Less: both numbers were rounded down", "More: both numbers were rounded up"];
const DIFW = ["More: the first number was rounded down and the second up", "Less: the first number was rounded up and the second down", "Less: the first number was rounded down and the second up", "More: the first number was rounded up and the second down"];
/** the answer and corrections for "Is the exact sum (difference) more or less than the estimate?" */
const compQ = (level: Level, q: string, a: number, b: number, op: string, u: number, noun = op === "+" ? "sum" : "difference") => {
  const up = (x: number) => rd(x, u) > x, list = op === "+" ? SUMW : DIFW, i = op === "+" ? (up(a) ? 1 : 0) : up(a) ? 1 : 0, e = op === "+" ? rd(a, u) + rd(b, u) : rd(a, u) - rd(b, u), x = op === "+" ? a + b : a - b;
  const w = `${rHow(a, u)} and ${rHow(b, u)}, so the estimate ${cm(e)} is ${x > e ? "less" : "more"} than the exact ${noun}, ${cm(x)}.`;
  return textQ(level, q, list[i], list.filter((_, j) => j !== i).map((o): TCand => [o, `${o.split(":")[0] === list[i].split(":")[0] ? "The reason is wrong." : "Look at which way each number was rounded."} ${w}`]), `${list[i]}. ${w}`);
};
/** two numbers rounded the same way (a sum) or opposite ways (a difference) */
const compPair = (rnd: Rnd, L: number, u: number, op: string) => re((): [number, number] | undefined => {
  const dn = pick(rnd, [true, false]), a = forR(rnd, L, u, dn ? "down" : "up"), b = forR(rnd, L - 1 > len(u) ? pick(rnd, [L, L - 1]) : L, u, op === "+" ? (dn ? "down" : "up") : dn ? "up" : "down");
  return op === "+" ? (a + b < 1000000 ? [a, b] : undefined) : b < a - 2 * u ? [a, b] : undefined;
});
/** "Sam rounds each number to the nearest thousand to estimate 46,382 + 27,315. Is the exact sum more or less than the estimate?" */
const esComp = (L: number, k: number, op: string): Gen => (rnd, level) => {
  const u = 10 ** k, [a, b] = compPair(rnd, L, u, op);
  return compQ(level, `${who(rnd)} rounds each number to the nearest ${SG[k]} to estimate ${cm(a)} ${op} ${cm(b)}. Is the exact ${op === "+" ? "sum" : "difference"} more or less than the estimate?`, a, b, op, u);
};
/** "Tao says 346,820 + 285,190 = 532,010. Round each number to the nearest ten thousand to check. Is Tao's answer reasonable?" */
const esReason = (op: string): Gen => (rnd, level) => {
  const u = 10000, [a, b] = estPair(rnd, 6, u, op), x = op === "+" ? a + b : a - b, e = op === "+" ? rd(a, u) + rd(b, u) : rd(a, u) - rd(b, u), good = pick(rnd, [true, false]), nm = who(rnd);
  const c = good ? x : op === "+" ? (x > 200000 ? x - 100000 : x + 100000) : x + 100000 < 1000000 ? x + 100000 : x - 100000;
  if (c <= 0) return esReason(op)(rnd, level);
  const e2 = op === "+" ? rd(a, 10 * u) + rd(b, 10 * u) : rd(a, 10 * u) - rd(b, 10 * u), f = e2 !== e && e2 > 0 ? e2 : e + u, r = `${good ? "Yes" : "No"}: the estimate is ${cm(e)}`;
  const w = `${estHow(a, b, op, u)} ${cm(c)} is ${good ? "close to" : "far from"} ${cm(e)}.`;
  return textQ(level, `${nm} says ${cm(a)} ${op} ${cm(b)} = ${cm(c)}. Round each number to the nearest ten thousand to check. Is ${nm}'s answer reasonable?`, r,
    [[`${good ? "No" : "Yes"}: the estimate is ${cm(e)}`, `Compare ${cm(c)} with the estimate. ${w}`], [`${good ? "Yes" : "No"}: the estimate is ${cm(f)}`, `Round each number to the nearest ten thousand. ${w}`], [`${good ? "No" : "Yes"}: the estimate is ${cm(f)}`, `Round each number to the nearest ten thousand, then compare. ${w}`]], `${r}. ${w}`);
};

// ---- word problems: Grade 4's own story sentences ----
type Ctx = { p: string; w: string; d: string[] };
const CTX: Ctx[] = [
  { p: "A stadium", w: "fans", d: ["on Friday", "on Saturday", "on Sunday"] },
  { p: "A museum", w: "visitors", d: ["in May", "in June", "in July"] },
  { p: "A website", w: "visits", d: ["in March", "in April", "in May"] },
  { p: "A bridge", w: "cars", d: ["in June", "in July", "in August"] },
  { p: "A zoo", w: "visitors", d: ["in spring", "in summer", "in fall"] },
];
const CTX3: Ctx[] = [
  { p: "A park", w: "visitors", d: ["on Friday", "on Saturday", "on Sunday"] },
  { p: "A pool", w: "swimmers", d: ["in June", "in July", "in August"] },
  { p: "A farm stand", w: "customers", d: ["in May", "in June", "in July"] },
  { p: "A school fair", w: "guests", d: ["on Friday", "on Saturday", "on Sunday"] },
];
const SCH = ["Oak School", "Elm School", "Pine School", "Lake School", "Hill School"];
const CW = ["cans", "bottle caps", "box tops", "plastic bottles"];
const SHOP: [string, string][] = [["A book fair", "books"], ["A toy store", "board games"], ["A garden center", "seed packets"], ["A bookstore", "comic books"]];
const FACT = ["toy cars", "pencils", "water bottles", "buttons"];
const STORE = ["stickers", "balloons", "postcards", "pencils"];
const counted = (c: Ctx, a: number, b: number) => `${c.p} counted ${cm(a)} ${c.w} ${c.d[0]} and ${cm(b)} ${c.w} ${c.d[1]}.`;
const roundTo = (k: number) => `Round each number to the nearest ${SG[k]}.`;

/** "A stadium counted 45,230 fans on Friday and 38,975 fans on Saturday. How many fans did it count in all?" */
const wSum = (La: number, Lb: number, ctx: Ctx[]): Gen => (rnd, level) => {
  const c = pick(rnd, ctx), [a, b] = addPair(rnd, La, Lb, 2), how = addHow(a, b);
  return nqC(level, `${counted(c, a, b)} How many ${c.w} did it count in all?`, a + b, addC(a, b, how), how, u3(a + b));
};
/** the same story, about how many in all, by rounding */
const wEstSum = (L: number, k: number): Gen => (rnd, level) => {
  const c = pick(rnd, CTX), u = 10 ** k, [a, b] = estPair(rnd, L, u, "+"), how = estHow(a, b, "+", u);
  return nqC(level, `${counted(c, a, b)} ${roundTo(k)} About how many ${c.w} did it count in all?`, rd(a, u) + rd(b, u), estC(a, b, "+", u, how), how, u);
};
/** "… How many more visitors did it count in July than in June?" (or "fewer"), exact or about */
const wDiff = (La: number, k: number, ctx: Ctx[] = CTX): Gen => (rnd, level) => {
  const c = pick(rnd, ctx), u = 10 ** k, est = k > 0, [hi, lo] = est ? estPair(rnd, La, u, "-") : subPair(rnd, La, La, 2), first = pick(rnd, [true, false]), [a, b] = first ? [hi, lo] : [lo, hi];
  const more = pick(rnd, [true, false]), [dx, dy] = (more ? hi === a : lo === a) ? [c.d[0], c.d[1]] : [c.d[1], c.d[0]], ask = `${more ? "more" : "fewer"} ${c.w} did it count ${dx} than ${dy}?`;
  if (!est) { const how = subHow(hi, lo); return nqC(level, `${counted(c, a, b)} How many ${ask}`, hi - lo, [[hi + lo, `That adds; to compare, subtract. ${how}`], ...subC(hi, lo, how)], how, u3(hi - lo)); }
  const how = estHow(hi, lo, M, u);
  return nqC(level, `${counted(c, a, b)} ${roundTo(k)} About how many ${ask}`, rd(hi, u) - rd(lo, u), estC(hi, lo, M, u, how), how, u);
};
/** "A zoo counted 23,815 visitors in spring, 31,260 visitors in summer and 18,437 visitors in fall. …" */
const w3 = (Ls: number[], k: number): Gen => (rnd, level) => {
  const c = pick(rnd, CTX), u = 10 ** k, l = re(() => { const x = Ls.map((L) => (k ? forR(rnd, L, u) : rn(rnd, L))); return x.reduce((s, y) => s + y, 0) < 1000000 && carries(x[0], x[1]).length + carries(x[0] + x[1], x[2]).length >= 3 ? x : undefined; });
  const t = l.reduce((s, y) => s + y, 0), story = `${c.p} counted ${cm(l[0])} ${c.w} ${c.d[0]}, ${cm(l[1])} ${c.w} ${c.d[1]} and ${cm(l[2])} ${c.w} ${c.d[2]}.`;
  if (!k) { const how = `Add two numbers, then add the third: ${P(l[0], l[1])} = ${cm(l[0] + l[1])}, and ${P(l[0] + l[1], l[2])} = ${cm(t)}.`; return nqC(level, `${story} How many ${c.w} did it count in all?`, t, [[l[0] + l[1], `That leaves out ${cm(l[2])}. ${how}`], [l[1] + l[2], `That leaves out ${cm(l[0])}. ${how}`], ...addC(l[0] + l[1], l[2], how)], how, u3(t)); }
  const r = l.map((x) => rd(x, u)), e = r[0] + r[1] + r[2], how = `${l.map((x) => rHow(x, u)).join(", ")}: together ${cm(e)}.`;
  return nqC(level, `${story} ${roundTo(k)} About how many ${c.w} did it count in all?`, e, [[e - r[2], `That leaves out ${cm(l[2])}. ${how}`], [e - u, `One number was rounded the wrong way. ${how}`], [e + u, `One number was rounded the wrong way. ${how}`], [rd(t, 10 * u), `That rounds to the nearest ${SG[k + 1]}. ${how}`]], how, u);
};
/** "Oak School wants to collect 90,000 cans. It collected 46,280 cans in March and 38,915 cans in April. …" */
const wGoal = (k: number): Gen => (rnd, level) => {
  const sc = pick(rnd, SCH), w = pick(rnd, CW), u = k ? 10 ** k : 1000, [a, b] = re((): [number, number] | undefined => { const x = k ? forR(rnd, 5, u) : rn(rnd, 5), y = k ? forR(rnd, 5, u) : rn(rnd, 5); return x + y < 85000 ? [x, y] : undefined; });
  const G = (Math.floor((a + b) / 10000) + int(rnd, 1, 3)) * 10000, est = k > 0, x = est ? G - rd(a, u) - rd(b, u) : G - a - b;
  const how = est ? `${rHow(a, u)} and ${rHow(b, u)}; ${cm(G)} ${M} ${cm(rd(a, u))} ${M} ${cm(rd(b, u))} = ${cm(x)}.` : `It has ${P(a, b)} = ${cm(a + b)}. It needs ${S(G, a + b)} = ${cm(x)} more.`;
  return nqC(level, `${sc} wants to collect ${cm(G)} ${w}. It collected ${cm(a)} ${w} in March and ${cm(b)} ${w} in April. ${est ? `${roundTo(k)} About how` : "How"} many more ${w} does it need?`, x,
    [[est ? rd(a, u) + rd(b, u) : a + b, `That is how many it has; it needs the rest of ${cm(G)}. ${how}`], [est ? G - rd(a, u) : G - a, `That leaves out the ${w} collected in April. ${how}`], [x - u, `That is ${cm(u)} too little. ${how}`], [x + u, `That is ${cm(u)} too much. ${how}`]], how, est ? u : u3(x));
};
/** "A factory made 64,200 pencils. It shipped 27,815 of them. How many pencils are left?" (exact or about) */
const wLeft = (La: number, Lb: number, k: number): Gen => (rnd, level) => {
  const w = pick(rnd, FACT), u = 10 ** k, est = k > 0, [a, b] = est ? estPair(rnd, La, u, "-") : subPair(rnd, La, Lb, 2);
  const q = `A factory made ${cm(a)} ${w}. It shipped ${cm(b)} of them. ${est ? `${roundTo(k)} About how` : "How"} many ${w} are left?`;
  if (!est) { const how = subHow(a, b); return nqC(level, q, a - b, subC(a, b, how), how, u3(a - b)); }
  const how = estHow(a, b, M, u);
  return nqC(level, q, rd(a, u) - rd(b, u), estC(a, b, M, u, how), how, u);
};
/** "A store had 84,260 stickers. It sold 23,715 stickers in May and 31,480 stickers in June. How many stickers are left?" */
const wLeft2 = (L: number, k: number): Gen => (rnd, level) => {
  const w = pick(rnd, STORE), u = 10 ** k, est = k > 0, [a, b, c] = re((): number[] | undefined => { const x = est ? forR(rnd, L, u) : rn(rnd, L), y = est ? forR(rnd, L - 1, u) : rn(rnd, L - 1), z = est ? forR(rnd, L - 1, u) : rn(rnd, L - 1); return x - y - z > 10 ** (L - 2) && (est || borrows(x, y).length + borrows(x - y, z).length >= 2) ? [x, y, z] : undefined; });
  const q = `A store had ${cm(a)} ${w}. It sold ${cm(b)} ${w} in May and ${cm(c)} ${w} in June. ${est ? `${roundTo(k)} About how` : "How"} many ${w} are left?`;
  const [A, B, Cc] = est ? [rd(a, u), rd(b, u), rd(c, u)] : [a, b, c], x = A - B - Cc, how = `${est ? `${rHow(a, u)}, ${rHow(b, u)} and ${rHow(c, u)}. ` : ""}${S(A, B)} = ${cm(A - B)}, then ${S(A - B, Cc)} = ${cm(x)}.`;
  return nqC(level, q, x, [[A - B, `That leaves out the ${w} sold in June. ${how}`], [A - Cc, `That leaves out the ${w} sold in May. ${how}`], [A - B + Cc, `The ${w} sold in June are taken away too. ${how}`], [x + (est ? u : 1000), `That is ${cm(est ? u : 1000)} too much. ${how}`]], how, est ? u : u3(x));
};
/** "… Mei rounds each number to the nearest thousand to estimate the total. Is the exact total more or less than the estimate?" */
const wComp = (L: number, k: number, op: string): Gen => (rnd, level) => {
  const c = pick(rnd, CTX), u = 10 ** k, [hi, lo] = compPair(rnd, L, u, op), nm = who(rnd);
  if (op === "+") return compQ(level, `${counted(c, hi, lo)} ${nm} rounds each number to the nearest ${SG[k]} to estimate the total. Is the exact total more or less than the estimate?`, hi, lo, op, u, "total");
  return compQ(level, `${counted(c, lo, hi)} ${nm} rounds each number to the nearest ${SG[k]} to estimate how many more ${c.w} it counted ${c.d[1]} than ${c.d[0]}. Is the exact difference more or less than the estimate?`, hi, lo, op, u);
};

// ---- 2-3, 2-4: add ----
/** "What is 786 + 548?" (or more numbers) */
const add = (La: number, Lb: number, k: number): Gen => (rnd, level) => {
  const [a, b] = addPair(rnd, La, Lb, k, La === 3 ? 1998 : 999999), how = addHow(a, b);
  return nqC(level, `What is ${P(a, b)}?`, a + b, addC(a, b, how), how, u3(a + b));
};
/** "What number makes this true? 786 + ___ = 1,334" */
const addMiss = (La: number, Lb: number): Gen => (rnd, level) => {
  const [a, b] = addPair(rnd, La, Lb, 2, La === 3 ? 1998 : 999999), s = a + b, how = `The blank is the missing part: ${S(s, a)} = ${cm(b)}. Check: ${P(a, b)} = ${cm(s)}.`;
  return nqC(level, `What number makes this true? ${cm(a)} + ___ = ${cm(s)}`, b, [[s + a, `That adds; the blank is a part of ${cm(s)}, so subtract. ${how}`], ...subC(s, a, how).filter(([x]) => x !== s + a)], how, u3(b));
};
/** "Which addition has a sum of 1,334?" */
const addWhich = (La: number, Lb: number): Gen => (rnd, level) => {
  const [a, b] = addPair(rnd, La, Lb, 2, La === 3 ? 1998 : 999999), s = a + b, sw = (x: number) => { const d = dig(x); if (d[1] === d[0]) return x + 10; [d[0], d[1]] = [d[1], d[0]]; return Number(d.reverse().join("")); };
  const p = int(rnd, 1, len(b) - 2), opts: [number, number][] = [[sw(a), b], [a, b + 10 ** p], [a, b - 10 ** p], [a + 10, b]];
  return textQ(level, `Which addition has a sum of ${cm(s)}?`, P(a, b), opts.filter(([x, y]) => x + y !== s).map(([x, y]): TCand => [P(x, y), `${P(x, y)} = ${cm(x + y)}, not ${cm(s)}.`]), `${P(a, b)}. ${addHow(a, b)}`, { shuffle: true });
};
/** "Kai adds 786 + 548 and gets 1,234. Kai forgot to carry a 1. What is the right sum?" */
const addFix = (La: number, Lb: number): Gen => (rnd, level) => {
  const [a, b] = addPair(rnd, La, Lb, 2, La === 3 ? 1998 : 999999), s = a + b, p = pick(rnd, carries(a, b)), wrong = s - 10 ** (p + 1), nm = who(rnd), how = addHow(a, b);
  return nqC(level, `${nm} adds ${P(a, b)} and gets ${cm(wrong)}. ${nm} forgot to carry a 1. What is the right sum?`, s, [[wrong, `That is ${nm}'s sum: the 1 carried into the ${PL[p + 1]} place is missing. ${how}`], ...addC(a, b, how).filter(([x]) => x !== wrong)], how, u3(s));
};
/** "What is 34,218 + 9,876 + 25,647?" */
const add3 = (Ls: number[]): Gen => (rnd, level) => {
  const l = re(() => { const x = Ls.map((L) => rn(rnd, L)); return x[0] + x[1] + x[2] < 1000000 && carries(x[0], x[1]).length + carries(x[0] + x[1], x[2]).length >= 3 ? x : undefined; }), t = l[0] + l[1] + l[2];
  const how = `Add the ones, tens and the other places of all three numbers, carrying as needed: ${l.map(cm).join(" + ")} = ${cm(t)}.`;
  return nqC(level, `What is ${l.map(cm).join(" + ")}?`, t, [[l[0] + l[1], `That leaves out ${cm(l[2])}. ${how}`], [noCarry(noCarry(l[0], l[1]), l[2]), `The carried numbers were left out. ${how}`], [t - 10 ** (pick(rnd, carries(l[0] + l[1], l[2]).length ? carries(l[0] + l[1], l[2]) : [1]) + 1), `A carried 1 was left out. ${how}`], [t - 2 * 10 ** (carries(l[0], l[1])[0] + 1), `Three digits can make 20 or more: carry 2, not 0. ${how}`], [t + 1000, `That is 1,000 too much. ${how}`]].filter(([x]) => (x as number) > 0) as Cand[], how, u3(t));
};
/** "What number makes this true? 34,218 + 9,876 + ___ = 69,741" */
const add3Miss: Gen = (rnd, level) => {
  const [a, b, c] = re(() => { const x = [rn(rnd, 5), rn(rnd, 5), rn(rnd, 5)]; return x[0] + x[1] + x[2] < 1000000 ? x : undefined; }), t = a + b + c;
  const how = `${P(a, b)} = ${cm(a + b)}; the blank is the rest of ${cm(t)}: ${S(t, a + b)} = ${cm(c)}.`;
  return nqC(level, `What number makes this true? ${P(a, b)} + ___ = ${cm(t)}`, c, [[t - a, `Take away both numbers, not only ${cm(a)}. ${how}`], [t - b, `Take away both numbers, not only ${cm(b)}. ${how}`], [t + a + b, `That adds; the blank is a part of ${cm(t)}. ${how}`], [c + 1000, `That is 1,000 too much. ${how}`], [c - 1000, `That is 1,000 too little. ${how}`]].filter(([x]) => (x as number) > 0) as Cand[], how, 1000);
};

/** "Ana had some stickers. Ana gave away 386 stickers and has 457 left. How many stickers did Ana have at first?" */
const wStart = (L: number): Gen => (rnd, level) => {
  const nm = who(rnd), w = pick(rnd, ["stickers", "stamps", "cards", "beads"]), [a, b] = addPair(rnd, L, L, 2, L === 3 ? 1998 : 999999), how = `At first ${nm} had the ${w} given away and the ${w} left: ${P(a, b)} = ${cm(a + b)}.`;
  return nqC(level, `${nm} had some ${w}. ${nm} gave away ${cm(a)} ${w} and has ${cm(b)} left. How many ${w} did ${nm} have at first?`, a + b, [[Math.abs(a - b), `That subtracts; the first number is the whole, so add. ${how}`], ...addC(a, b, how)], how, u3(a + b));
};
/** "Lea read 486 pages last month and 357 pages this month. How many pages did Lea read in the two months?" */
const wRead: Gen = (rnd, level) => {
  const nm = who(rnd), [a, b] = addPair(rnd, 3, 3, 2, 1998), how = addHow(a, b);
  return nqC(level, `${nm} read ${a} pages last month and ${b} pages this month. How many pages did ${nm} read in the two months?`, a + b, addC(a, b, how), how, u3(a + b));
};
/** two schools, a compare story: "Oak School collected 486 cans. Elm School collected 357 more cans than Oak School. …" */
const two = (rnd: Rnd) => { const [x, y, z] = shuffled(rnd, SCH); return { x, y, z, w: pick(rnd, CW) }; };
const wMore = (L: number, more: boolean, all = false): Gen => (rnd, level) => {
  const { x, y, w } = two(rnd), [a, b] = more ? addPair(rnd, L, L - (L > 3 ? 1 : 0), 2, all ? 499999 : L === 3 ? 1998 : 999999) : subPair(rnd, L, L - 1, 2), r = more ? a + b : a - b, t = all ? a + r : r;
  const how = `${y} collected ${S(a, b).replace(M, more ? "+" : M)} = ${cm(r)}${all ? `; together ${P(a, r)} = ${cm(t)}` : ""}.`;
  const cands: Cand[] = all ? [[r, `That is only ${y}'s ${w}; add ${x}'s too. ${how}`], [a + b, `${y} collected ${cm(b)} more than ${x}, not ${cm(b)} in all. ${how}`], ...addC(a, r, how)] : more ? [[Math.abs(a - b), `"More" means ${y} collected more: add. ${how}`], ...addC(a, b, how)] : [[a + b, `"Fewer" means ${y} collected fewer: subtract. ${how}`], ...subC(a, b, how).filter(([v]) => v !== a + b)];
  return nqC(level, `${x} collected ${cm(a)} ${w}. ${y} collected ${cm(b)} ${more ? "more" : "fewer"} ${w} than ${x}. How many ${w} did ${all ? "they collect in all" : `${y} collect`}?`, t, cands, how, u3(t));
};
/** "Oak School collected 486 cans. That is 357 fewer cans than Elm School collected. How many cans did Elm School collect?" (the word does not tell the operation) */
const wTrap = (L: number, more: boolean): Gen => (rnd, level) => {
  const { x, y, w } = two(rnd), [a, b] = more ? subPair(rnd, L, L - 1, 2) : addPair(rnd, L, L - 1, 2, L === 3 ? 1998 : 999999), r = more ? a - b : a + b;
  const how = more ? `${x} collected more, so ${y} collected less: ${S(a, b)} = ${cm(r)}.` : `${x} collected fewer, so ${y} collected more: ${P(a, b)} = ${cm(r)}.`;
  return nqC(level, `${x} collected ${cm(a)} ${w}. That is ${cm(b)} ${more ? "more" : "fewer"} ${w} than ${y} collected. How many ${w} did ${y} collect?`, r, [[more ? a + b : Math.abs(a - b), `The word "${more ? "more" : "fewer"}" is about ${x}, not ${y}. ${how}`], ...(more ? subC(a, b, how).filter(([v]) => v !== a + b) : addC(a, b, how))], how, u3(r));
};
/** "Oak School collected 46,280 cans and Elm School collected 38,915 cans. How many more cans did Oak School collect than Elm School?" */
const wHowMany = (L: number, more: boolean): Gen => (rnd, level) => {
  const { x, y, w } = two(rnd), [a, b] = subPair(rnd, L, L, 2), first = pick(rnd, [true, false]), [hiN, loN] = [x, y], how = subHow(a, b);
  const story = first ? `${x} collected ${cm(a)} ${w} and ${y} collected ${cm(b)} ${w}.` : `${y} collected ${cm(b)} ${w} and ${x} collected ${cm(a)} ${w}.`;
  const ask = more ? `How many more ${w} did ${hiN} collect than ${loN}?` : `How many fewer ${w} did ${loN} collect than ${hiN}?`;
  return nqC(level, `${story} ${ask}`, a - b, [[a + b, `That adds; to compare, subtract. ${how}`], ...subC(a, b, how).filter(([v]) => v !== a + b)], how, u3(a - b));
};
/** "A library had 3,480 books. After it got some more, it had 5,215 books. How many books did it get?" / sold */
const wChange = (L: number, got: boolean): Gen => (rnd, level) => {
  const [p, w] = pick(rnd, SHOP), [a, b] = subPair(rnd, L, L, 2), [s, e] = got ? [b, a] : [a, b], how = got ? `It got the difference: ${S(a, b)} = ${cm(a - b)}.` : `It sold the difference: ${S(a, b)} = ${cm(a - b)}.`;
  return nqC(level, `${p} had ${cm(s)} ${w}. After it ${got ? "got some more" : "sold some"}, it had ${cm(e)} ${w}${got ? "" : " left"}. How many ${w} did it ${got ? "get" : "sell"}?`, a - b, [[a + b, `That adds the two numbers; find the change, so subtract. ${how}`], ...subC(a, b, subHow(a, b)).filter(([v]) => v !== a + b)], how, u3(a - b));
};

// ---- missing digits ----
/** "3□,452": n with a box for the digit at place p (or places ps). */
const boxed = (n: number, ps: number[]) => { const s = dig(n).map((d, i) => (ps.includes(i) ? "□" : String(d))).reverse(); return s.map((c, i) => ((s.length - i) % 3 === 0 && i ? "," : "") + c).join(""); };
type Box = { w: 0 | 1 | 2; p: number };
/** a + b = s (or a − b = d) with boxes; `slip` is the digit a child finds who forgets the carry (regrouping) into that place */
const mdQ = (rnd: Rnd, level: Level, sub: boolean, La: number, Lb: number, bx: Box[], need: boolean) => {
  const nums = re((): number[] | undefined => {
    const [a, b] = sub ? subPair(rnd, La, Lb, 2) : addPair(rnd, La, Lb, 2), t = sub ? a - b : a + b, l = [a, b, t];
    if (bx.some(({ w, p }) => p >= len(l[w]) - 1)) return undefined;
    if (need && !bx.some(({ p }) => (sub ? borrows(a, b) : carries(a, b)).includes(p - 1))) return undefined;
    return l;
  });
  const into = (p: number) => ((sub ? borrows(nums[0], nums[1]) : carries(nums[0], nums[1])).includes(p - 1) ? 1 : 0);
  const op = sub ? M : "+", show = (l: number[], ps: Box[]) => `${boxed(l[0], ps.filter((b) => b.w === 0).map((b) => b.p))} ${op} ${boxed(l[1], ps.filter((b) => b.w === 1).map((b) => b.p))} = ${boxed(l[2], ps.filter((b) => b.w === 2).map((b) => b.p))}`;
  const eq = show(nums, bx), right = bx.map(({ w, p }) => dig(nums[w])[p]);
  // the digit if the carry (regrouping) into the place is forgotten: an addend or the difference one more, a sum or the first number one less
  const slip = ({ w, p }: Box) => { const d = dig(nums[w])[p], c = into(p); return (sub ? (w === 0 ? d - c + 10 : d + c) : w === 2 ? d - c + 10 : d + c) % 10; };
  const fill = (ds: number[]) => nums.map((n, w) => { const x = dig(n); bx.forEach((b, i) => { if (b.w === w) x[b.p] = ds[i]; }); return Number([...x].reverse().join("")); });
  const why = (ds: number[]) => { const [a, b, t] = fill(ds); return sub && b > a ? `With ${ds.join(" and ")}, ${cm(b)} is more than ${cm(a)}.` : `With ${ds.join(" and ")}, ${cm(a)} ${op} ${cm(b)} = ${cm(sub ? a - b : a + b)}, not ${cm(t)}.`; };
  const done = `${cm(nums[0])} ${op} ${cm(nums[1])} = ${cm(nums[2])}.`;
  if (bx.length === 1) {
    const d = right[0], c = [slip(bx[0]), (d + 1) % 10, (d + 9) % 10, (d + 2) % 10, (d + 8) % 10].filter((x) => x !== d);
    return textQ(level, `What digit goes in the box? ${eq}`, String(d), c.map((x): TCand => [String(x), `${x === slip(bx[0]) && into(bx[0].p) ? `Count the 1 ${sub ? "regrouped from" : "carried into"} the ${PL[bx[0].p]} place. ` : ""}${why([x])}`]), `${d}. ${done}`, { shuffle: true });
  }
  const say = (ds: number[]) => ds.join(" and "), [d1, d2] = right;
  const c: number[][] = [[d2, d1], [slip(bx[0]), d2], [d1, slip(bx[1])], [(d1 + 1) % 10, d2], [d1, (d2 + 9) % 10], [(d1 + 9) % 10, (d2 + 1) % 10]];
  return textQ(level, `What digits go in the boxes, from left to right? ${eq}`, say(right), c.filter((x) => say(x) !== say(right)).map((x): TCand => [say(x), why(x)]), `${say(right)}. ${done}`);
};
const md = (sub: boolean, La: number, Lb: number, bx: Box[], need = false): Gen => (rnd, level) => mdQ(rnd, level, sub, La, Lb, bx.map((b) => ({ ...b, p: b.p < 0 ? int(rnd, 1, -b.p) : b.p })), need);

// ---- 2-5, 2-6, 2-7: subtract ----
/** "What is 72,415 − 38,926?" */
const sub = (La: number, Lb: number, k: number): Gen => (rnd, level) => {
  const [a, b] = subPair(rnd, La, Lb, k), how = subHow(a, b);
  return nqC(level, `What is ${S(a, b)}?`, a - b, subC(a, b, how), how, u3(a - b));
};
/** "704 − 368 = 336. Which addition checks the answer?" */
const subCheck = (La: number, Lb: number): Gen => (rnd, level) => {
  const [a, b] = subPair(rnd, La, Lb, 2), d = a - b, w = `Add the difference and the number taken away: you must get back ${cm(a)}.`;
  return textQ(level, `${S(a, b)} = ${cm(d)}. Which addition checks the answer?`, `${P(d, b)} = ${cm(a)}`, [[`${P(d, a)} = ${cm(b)}`, `${P(d, a)} is ${cm(d + a)}, not ${cm(b)}. ${w}`], [`${P(a, b)} = ${cm(d)}`, `${P(a, b)} is ${cm(a + b)}, not ${cm(d)}. ${w}`], [`${P(d, b)} = ${cm(a + 10 ** (len(b) - 1))}`, `${P(d, b)} is ${cm(a)}, not ${cm(a + 10 ** (len(b) - 1))}. ${w}`]], `${P(d, b)} = ${cm(a)}. ${w}`);
};
/** "Which subtraction has a difference of 268?" */
const subWhich = (La: number, Lb: number): Gen => (rnd, level) => {
  const [a, b] = subPair(rnd, La, Lb, 2), d = a - b, opts: [number, number][] = [[a, b + 10], [a + 10, b], [a, b + 100], [a + 100, b]];
  return textQ(level, `Which subtraction has a difference of ${cm(d)}?`, S(a, b), opts.filter(([x, y]) => x - y !== d && x > y).map(([x, y]): TCand => [S(x, y), `${S(x, y)} = ${cm(x - y)}, not ${cm(d)}.`]), `${S(a, b)}. ${subHow(a, b)}`, { shuffle: true });
};
/** "The difference of two numbers is 268. The greater number is 715. What is the smaller number?" (or the greater) */
const subDiff = (greater: boolean): Gen => (rnd, level) => {
  const [a, b] = subPair(rnd, 3, 3, 2), d = a - b;
  if (greater) { const how = `The greater number is the smaller one and the difference together: ${P(b, d)} = ${cm(a)}.`; return nqC(level, `The difference of two numbers is ${d}. The smaller number is ${b}. What is the greater number?`, a, [[Math.abs(b - d), `That subtracts; the greater number is more than ${b}. ${how}`], ...addC(b, d, how)], how, 1); }
  const how = `Take the difference away from the greater number: ${S(a, d)} = ${b}. Check: ${S(a, b)} = ${d}.`;
  return nqC(level, `The difference of two numbers is ${d}. The greater number is ${a}. What is the smaller number?`, b, [[a + d, `That adds; the smaller number is less than ${a}. ${how}`], ...subC(a, d, how).filter(([x]) => x !== a + d)], how, 1);
};
/** "Sam subtracts 704 − 368 and gets 464. Sam took the smaller digit from the bigger one in each place. What is the right difference?" */
const subFix = (La: number, Lb: number, kind: "small" | "less", A?: (rnd: Rnd) => number): Gen => (rnd, level) => {
  const [a, b] = A ? re((): [number, number] | undefined => { const x = A(rnd), y = rn(rnd, Lb); return x > y && borrows(x, y).length >= 2 ? [x, y] : undefined; }) : subPair(rnd, La, Lb, 2);
  const d = a - b, nm = who(rnd), bs = borrows(a, b), p = pick(rnd, bs), w = kind === "small" ? bigSmall(a, b) : d + 10 ** (p + 1), how = subHow(a, b);
  const said = kind === "small" ? `${nm} took the smaller digit from the bigger one in each place.` : `${nm} regrouped, but did not make the ${PL[p + 1]} digit 1 less.`;
  return nqC(level, `${nm} subtracts ${S(a, b)} and gets ${cm(w)}. ${said} What is the right difference?`, d, [[w, `That is ${nm}'s answer. ${how}`], ...subC(a, b, how).filter(([v]) => v !== w)], how, u3(d));
};
/** "What is 85 − 23 − 19?": two numbers taken away */
const sub2 = (L: number): Gen => (rnd, level) => {
  const [a, b, c] = re((): number[] | undefined => { const x = rn(rnd, L), y = int(rnd, Math.ceil(10 ** (L - 1) / 2), Math.floor(x / 2)), z = int(rnd, Math.ceil(10 ** (L - 1) / 3), Math.floor(x / 3)); return x - y - z > 10 && borrows(x, y).length + borrows(x - y, z).length >= 2 ? [x, y, z] : undefined; }), r = a - b - c;
  const how = `Take away one number, then the other: ${S(a, b)} = ${cm(a - b)}, then ${S(a - b, c)} = ${cm(r)}. Or take away their sum, ${cm(b + c)}.`;
  return nqC(level, `What is ${S(a, b)} ${M} ${cm(c)}?`, r, [[a - b + c, `The second number is taken away too, not added. ${how}`], [a - b, `That leaves out ${cm(c)}. ${how}`], [a - c, `That leaves out ${cm(b)}. ${how}`], [r + 10, `That is 10 too much. ${how}`], [r - 10, `That is 10 too little. ${how}`]].filter(([x]) => (x as number) > 0) as Cand[], how, 1);
};
/** numbers with zeros to subtract across: 50,000; 40,003; 600,000; 700,200 */
const ZA = {
  round5: (rnd: Rnd) => int(rnd, 2, 9) * 10000,
  mid5: (rnd: Rnd) => int(rnd, 2, 9) * 10000 + pick(rnd, [int(rnd, 1, 9), int(rnd, 1, 9) * 10]),
  round6: (rnd: Rnd) => int(rnd, 2, 9) * 100000,
  mid6: (rnd: Rnd) => int(rnd, 2, 9) * 100000 + int(rnd, 1, 9) * pick(rnd, [100, 1000]),
};
/** "What is 50,000 − 3,468?" */
const subZ = (A: (rnd: Rnd) => number, Lb: number): Gen => (rnd, level) => {
  const [a, b] = re((): [number, number] | undefined => { const x = A(rnd), y = rn(rnd, Lb); return x > y && borrows(x, y).length >= 3 && x - y > 10 ** (len(x) - 2) ? [x, y] : undefined; }), how = `Regroup across the zeros: each 0 on top becomes 9 after it lends 1, and the first digit that is not 0 becomes 1 less. ${S(a, b)} = ${cm(a - b)}. Check: ${P(a - b, b)} = ${cm(a)}.`;
  return nqC(level, `What is ${S(a, b)}?`, a - b, subC(a, b, how), how, u3(a - b));
};
/** "Mei finds 30,000 − 12,648 by taking 1 from both numbers: 29,999 − 12,647. What is the difference?" */
const subOne: Gen = (rnd, level) => {
  const a = ZA.round5(rnd), b = re(() => { const x = rn(rnd, 5); return x < a - 1000 && x % 10 ? x : undefined; }), nm = who(rnd), d = a - b;
  const how = `Taking 1 from both numbers keeps the difference, and ${cm(a - 1)} needs no regrouping: ${S(a - 1, b - 1)} = ${cm(d)}.`;
  return nqC(level, `${nm} finds ${S(a, b)} by taking 1 from both numbers: ${S(a - 1, b - 1)}. What is the difference?`, d, [[d - 2, `Taking 1 from both does not change the difference. ${how}`], [d + 2, `Taking 1 from both does not change the difference. ${how}`], [bigSmall(a, b), `Where the top digit is smaller, regroup first. ${how}`], [d + 10000, `That is 10,000 too much. ${how}`]], how, 1);
};

// ---- 2-8: problem solving ----
/** "Oak School collected 12,480 cans in March and 9,365 cans in April. It gave away 15,250 cans. How many cans does it have left?" */
const wGave = (L: number): Gen => (rnd, level) => {
  const sc = pick(rnd, SCH), w = pick(rnd, CW), [a, b, c] = re((): number[] | undefined => { const x = rn(rnd, L), y = rn(rnd, L), z = rn(rnd, L); return z < x + y && x + y - z > 10 ** (L - 2) && carries(x, y).length && borrows(x + y, z).length ? [x, y, z] : undefined; });
  const t = a + b, r = t - c, how = `First add: ${P(a, b)} = ${cm(t)}. Then take away: ${S(t, c)} = ${cm(r)}.`;
  return nqC(level, `${sc} collected ${cm(a)} ${w} in March and ${cm(b)} ${w} in April. It gave away ${cm(c)} ${w}. How many ${w} does it have left?`, r, [[t, `That is the total; take away the ${w} given away. ${how}`], [t + c, `The ${w} given away are taken away, not added. ${how}`], [Math.abs(a - c) + b === r ? r + 1000 : Math.abs(a - c), `That leaves out the ${w} collected in April. ${how}`], [r + 1000, `That is 1,000 too much. ${how}`], [r - 1000, `That is 1,000 too little. ${how}`]].filter(([x]) => (x as number) > 0) as Cand[], how, u3(r));
};
/** "A toy store had 24,860 board games. It sold 9,475 board games and then got 6,390 more. How many board games does it have now?" (three steps with `three`) */
const wSoldGot = (L: number, three: boolean): Gen => (rnd, level) => {
  const [p, w] = pick(rnd, SHOP), l = re((): number[] | undefined => { const x = [rn(rnd, L), rn(rnd, L - 1), ...(three ? [rn(rnd, L - 1)] : []), rn(rnd, L - 1)]; const r = x[0] - x[1] - (three ? x[2] : 0); return r > 10 ** (L - 2) && r + x[x.length - 1] < 1000000 ? x : undefined; });
  const [a, b] = l, c = three ? l[2] : 0, g = l[l.length - 1], r = a - b - c + g;
  const how = three ? `Take away both sales, then add: ${S(a, b)} = ${cm(a - b)}, ${S(a - b, c)} = ${cm(a - b - c)}, ${P(a - b - c, g)} = ${cm(r)}.` : `Take away, then add: ${S(a, b)} = ${cm(a - b)}, then ${P(a - b, g)} = ${cm(r)}.`;
  const q = three ? `${p} had ${cm(a)} ${w}. It sold ${cm(b)} ${w} on Monday and ${cm(c)} on Tuesday, then got ${cm(g)} more. How many ${w} does it have now?` : `${p} had ${cm(a)} ${w}. It sold ${cm(b)} ${w} and then got ${cm(g)} more. How many ${w} does it have now?`;
  return nqC(level, q, r, [[a - b - c - g, `The ${w} it got are added, not taken away. ${how}`], [a + b + c + g, `The ${w} sold are taken away. ${how}`], [a - b - c, `That leaves out the ${w} it got. ${how}`], ...(three ? [[a - b + g, `That leaves out the ${w} sold on Tuesday. ${how}`] as Cand] : []), [r + 1000, `That is 1,000 too much. ${how}`]].filter(([x]) => (x as number) > 0) as Cand[], how, u3(r));
};
/** "Oak School collected 23,450 cans. Elm School collected 4,870 fewer cans than Oak School, and Pine School collected 6,315 more cans than Elm School. How many cans did Pine School collect?" */
const wChain: Gen = (rnd, level) => {
  const { x, y, z, w } = two(rnd), [a, b] = subPair(rnd, 5, 4, 1), c = rn(rnd, 4), r = a - b + c;
  const how = `${y}: ${S(a, b)} = ${cm(a - b)}. ${z}: ${P(a - b, c)} = ${cm(r)}.`;
  return nqC(level, `${x} collected ${cm(a)} ${w}. ${y} collected ${cm(b)} fewer ${w} than ${x}, and ${z} collected ${cm(c)} more ${w} than ${y}. How many ${w} did ${z} collect?`, r, [[a - b, `That is ${y}; ${z} collected ${cm(c)} more. ${how}`], [a + b + c, `${y} collected fewer, so subtract ${cm(b)}. ${how}`], [a - b - c, `${z} collected more than ${y}, so add ${cm(c)}. ${how}`], [a + c, `That leaves out the ${cm(b)} fewer. ${how}`]], how, 1000);
};

/** The equation stories: [story with n, the right equation, wrong equations with the n they would give, the value of n]. */
type EqS = { story: string; eq: string; wrong: TCand[]; n: number; how: string };
const eqStory = (rnd: Rnd, kind: 1 | 2 | 3 | 4, L: number): EqS => {
  const [a, b] = subPair(rnd, L, L - (kind === 2 ? 0 : 1), 2);
  if (kind === 1) { const [p, w] = pick(rnd, SHOP); return { story: `${p} had ${cm(b)} ${w}. It got n more ${w}. Now it has ${cm(a)} ${w}.`, eq: `${cm(b)} + n = ${cm(a)}`, wrong: [[`n ${M} ${cm(b)} = ${cm(a)}`, `That says n is the start and ${cm(b)} was taken away.`], [`${P(b, a)} = n`, `${cm(a)} is already the total after it got n.`], [`${cm(a)} + n = ${cm(b)}`, `It had ${cm(b)} at the start, not ${cm(a)}.`]], n: a - b, how: `It had ${cm(b)}, got n and now has ${cm(a)}: ${cm(b)} + n = ${cm(a)}, so n = ${S(a, b)} = ${cm(a - b)}.` }; }
  if (kind === 2) { const nm = who(rnd), w = pick(rnd, ["stickers", "stamps", "cards", "beads"]); return { story: `${nm} had n ${w}. ${nm} gave away ${cm(a)} ${w} and has ${cm(b)} left.`, eq: `n ${M} ${cm(a)} = ${cm(b)}`, wrong: [[`${cm(a)} ${M} n = ${cm(b)}`, `That starts with ${cm(a)}, but ${cm(a)} is what ${nm} gave away.`], [`n = ${S(a, b)}`, `The ${w} left and the ${w} given away make the start together.`], [`n + ${cm(b)} = ${cm(a)}`, `That adds to the ${w} left; ${nm} gave ${w} away.`]], n: a + b, how: `${nm} started with n and gave away ${cm(a)}: n ${M} ${cm(a)} = ${cm(b)}, so n = ${P(b, a)} = ${cm(a + b)}.` }; }
  if (kind === 3) { const [p, w] = pick(rnd, SHOP); return { story: `${p} had ${cm(a)} ${w}. It sold n ${w} and has ${cm(b)} ${w} left.`, eq: `${cm(a)} ${M} n = ${cm(b)}`, wrong: [[`n ${M} ${cm(a)} = ${cm(b)}`, `That says n is the start, but the start is ${cm(a)}.`], [`${P(a, b)} = n`, `n is the part sold; the ${w} left are not added to the start.`], [`n ${M} ${cm(b)} = ${cm(a)}`, `That says n is the start and ${cm(b)} was taken away.`]], n: a - b, how: `It had ${cm(a)} and sold n: ${cm(a)} ${M} n = ${cm(b)}, so n = ${S(a, b)} = ${cm(a - b)}.` }; }
  const { x, y, w } = two(rnd), m = a - b > b ? b : a - b, big = a;
  return { story: `${x} collected ${cm(big)} ${w}. That is ${cm(m)} more ${w} than ${y} collected. ${y} collected n ${w}.`, eq: `n + ${cm(m)} = ${cm(big)}`, wrong: [[`${P(big, m)} = n`, `"More" is about ${x}: ${y} collected fewer, so n is less than ${cm(big)}.`], [`n ${M} ${cm(m)} = ${cm(big)}`, `That makes n more than ${cm(big)}, but ${y} collected fewer.`], [`${cm(m)} ${M} n = ${cm(big)}`, `${cm(m)} is only the difference, not the start.`]], n: big - m, how: `${y} collected ${cm(m)} fewer than ${x}: n + ${cm(m)} = ${cm(big)}, so n = ${S(big, m)} = ${cm(big - m)}.` };
};
/** "… Which equation can you use to find n?" */
const eqWhich = (kind: 1 | 2 | 3 | 4, L: number): Gen => (rnd, level) => {
  const s = eqStory(rnd, kind, L);
  return textQ(level, `${s.story} Which equation can you use to find n?`, s.eq, s.wrong.map(([e, t]): TCand => [e, `${t} ${s.how}`]), `${s.eq}. ${s.how}`);
};
/** "… Use the equation 3,480 + n = 5,215 to find n. What is n?" */
const eqSolve = (kind: 1 | 2 | 3 | 4, L: number): Gen => (rnd, level) => {
  const s = eqStory(rnd, kind, L), nums = (s.eq.match(/\d[\d,]*/g) ?? []).map((x) => Number(x.replace(/,/g, ""))), [p, q] = nums;
  const other = kind === 2 ? Math.abs(p - q) : p + q;
  return nqC(level, `${s.story} Use the equation ${s.eq} to find n. What is n?`, s.n, [[other, `${kind === 2 ? "Here n is the whole, so add" : "Here n is a part, so subtract"}. ${s.how}`], [s.n + 1000, `That is 1,000 too much. ${s.how}`], [s.n - 1000, `That is 1,000 too little. ${s.how}`], [s.n + 100, `That is 100 too much. ${s.how}`]].filter(([x]) => (x as number) > 0) as Cand[], s.how, u3(s.n));
};

const T2 = {
  pa: Q(prPair(4), pr3, prComp(4), pr4, prAssoc, prGive),
  pp: Q(ppName(false), ppComm, ppName(true), (rnd, level) => ppWhich(pick(rnd, [true, false]))(rnd, level), ppTrue, ppArg),
  ms: Q(msAdd, msSub, nStart(3, 999), nMid(3, 3), msSame, msThree),
  es: Q(esR(5, 3, "+"), esR(5, 4, "+"), esR(6, 4, "+"), esWhich(5, 3, "+"), esComp(5, 3, "+"), esReason("+")),
  ed: Q(esR(5, 3, M), esR(5, 4, M), esR(6, 4, M), esWhich(6, 4, M), esComp(5, 3, M), esReason(M)),
  ew: Q(wEstSum(5, 3), wEstSum(5, 4), wEstSum(6, 4), w3([5, 5, 5], 3), wGoal(3), wComp(5, 3, "+")),
  edw: Q(wDiff(5, 3), wDiff(5, 4), wDiff(6, 4), wLeft(5, 5, 3), wLeft2(5, 3), wComp(5, 3, M)),
  a3: Q(add(3, 3, 1), add(3, 3, 2), addMiss(3, 3), addWhich(3, 3), nStart(3, 1998), addFix(3, 3)),
  a3w: Q(wSum(3, 3, CTX3), wRead, wStart(3), wMore(3, true), wMore(3, true, true), wTrap(3, false)),
  a6: Q(add(5, 4, 2), add(5, 5, 3), add(6, 5, 3), addMiss(6, 5), add(6, 6, 4), addFix(6, 6)),
  a6w: Q(wSum(5, 4, CTX), wStart(5), wMore(6, true), wSum(6, 6, CTX), wMore(6, true, true), wTrap(6, false)),
  a3n: Q(add3([4, 4, 4]), add3([5, 4, 4]), add3([5, 5, 5]), w3([5, 5, 4], 0), add3([6, 6, 5]), add3Miss),
  amd: Q(md(false, 5, 5, [{ w: 0, p: -3 }]), md(false, 5, 5, [{ w: 2, p: -3 }]), md(false, 5, 5, [{ w: 1, p: -3 }], true), md(false, 6, 6, [{ w: 1, p: -4 }], true), md(false, 6, 6, [{ w: 0, p: 3 }, { w: 1, p: 1 }]), md(false, 6, 5, [{ w: 0, p: 2 }, { w: 2, p: 4 }])),
  s3: Q(subDiff(false), subCheck(3, 3), subFix(3, 3, "small"), subDiff(true), sub2(3), nMid(3, 3)),
  s3w: Q(wLeft(3, 3, 0), wHowMany(3, true), wChange(3, true), wChange(3, false), wTrap(3, true), wMore(3, false)),
  s6: Q(sub(5, 4, 2), subWhich(5, 5), sub(6, 5, 3), nMid(6, 6), sub(6, 6, 4), subFix(6, 6, "less")),
  s6w: Q(wLeft(5, 4, 0), wHowMany(5, false), wChange(6, false), wChange(6, true), wTrap(6, true), wLeft2(6, 0)),
  smd: Q(md(true, 5, 5, [{ w: 0, p: -3 }]), md(true, 5, 5, [{ w: 2, p: -2 }]), md(true, 5, 5, [{ w: 1, p: -3 }], true), md(true, 6, 6, [{ w: 0, p: -4 }], true), md(true, 6, 6, [{ w: 0, p: 3 }, { w: 1, p: 1 }]), md(true, 6, 5, [{ w: 1, p: 2 }, { w: 2, p: 3 }])),
  az: Q(subZ(ZA.round5, 4), subZ(ZA.mid5, 5), subZ(ZA.round6, 6), subOne, subZ(ZA.mid6, 6), subFix(6, 6, "small", ZA.mid6)),
  ms2: Q(wGave(5), wSoldGot(5, false), wMore(5, true, true), wChain, wSoldGot(6, true), wGoal(0)),
  cmp: Q(wHowMany(5, true), wMore(5, true), wMore(5, false), wHowMany(6, false), wTrap(6, true), wTrap(6, false)),
  eq: Q(eqWhich(1, 5), eqWhich(2, 5), eqSolve(1, 5), eqSolve(3, 6), eqWhich(4, 6), eqSolve(4, 6)),
};

const T2I = {
  pa: I("Add using properties", "You may add numbers in any order (the commutative property) and group them in any way (the associative property): the sum stays the same. So look for a friendly pair, two numbers that make a whole thousand, and add it first, even when the pair is not side by side. To add a number just below a whole thousand, add the whole thousand, then take the extra away. Or give and take: add some to one number and take the same amount from the other; the sum does not change.", "In 7,420 + 5,316 + 1,580, add 7,420 and 1,580 first: 9,000. Then 9,000 and 5,316 make 14,316. For 69,997 + 21,450, move 3: 70,000 and 21,447 make 91,447."),
  pp: I("Properties of addition", "The commutative property: changing the order of two numbers does not change their sum. The associative property: changing the grouping, shown with ( ), does not change the sum. In an equation with a blank, both sides must hold the same numbers. These properties are not true for subtraction: there the order and the grouping matter. But taking away two numbers, one after the other, is the same as taking away their sum.", "52,300 + 18,040 = 18,040 + 52,300 (order). (15,200 + 4,800) + 9,360 = 15,200 + (4,800 + 9,360) (grouping). 90,000 minus 30,000 and then minus 20,000 is 40,000; 90,000 minus their sum, 50,000, is 40,000 too."),
  ms: I("Mental math to three digits", "To add a number close to a hundred, add the hundred, then take the extra away. To subtract it, subtract the hundred, then add the extra back, because you took away too much. Adding the same amount to both numbers of a subtraction keeps the difference. When n is the start, add back what was taken away; when n is the part taken away, subtract. In a sum with a number taken away, look for two numbers that are close and find their difference first.", "Seven hundred fifty-six plus four hundred ninety-seven: add 500 to get 1,256, then take 3 away: 1,253. Eight hundred twenty-one minus three hundred ninety-six: take 400 to get 421, then add 4 back: 425."),
  es: I("Estimate sums", "To estimate a sum, round each number to the place you are told, then add the rounded numbers. Look at the digit to the right of that place: 5 or more rounds up, less than 5 rounds down. When both numbers are rounded down, the exact sum is more than the estimate; when both are rounded up, it is less. An answer is reasonable when it is close to the estimate.", "Round to the nearest thousand: 53,817 becomes 54,000 and 21,264 becomes 21,000, so the estimate is 75,000. 412,730 and 208,451 round to 410,000 and 210,000 at the nearest ten thousand: about 620,000."),
  ed: I("Estimate differences", "To estimate a difference, round each number to the place you are told, then subtract the rounded numbers. When the first number is rounded down and the second up, the estimate takes away too much, so the exact difference is more than the estimate. When the first is rounded up and the second down, the exact difference is less. An answer far from the estimate is not reasonable.", "Round to the nearest thousand: 81,620 becomes 82,000 and 47,280 becomes 47,000, so the estimate is 35,000. 734,600 and 291,350 round to 730,000 and 290,000: about 440,000."),
  ew: I("Estimate sums: stories", "A story asks about how many when an estimate is enough. Round each number to the place you are told, then add the rounded numbers: for three numbers, round all three. To find about how many more are needed for a goal, take the rounded numbers away from the goal. To tell if the exact total is more or less than the estimate, see which way each number was rounded.", "A fair counted 61,840 guests in June and 27,315 in July. To the nearest thousand: 62,000 and 27,000, about 89,000 guests. For a goal of 120,000, it needs about 31,000 more."),
  edw: I("Estimate differences: stories", "To find about how many more or fewer, round both numbers, then subtract the smaller from the greater. To find about how many are left, round the number at the start and each number taken away, then subtract them all. To tell if the exact difference is more or less than the estimate, see which way each number was rounded.", "A lake counted 92,760 birds in fall and 58,140 in spring. To the nearest thousand: 93,000 and 58,000, so about 35,000 more birds came in fall. A shop with 71,480 cards that sells 33,260 has about 38,000 left."),
  a3: I("Add three-digit numbers", "Line up the ones, tens and hundreds. Add the ones first. When a place makes 10 or more, write the ones digit and carry 1 to the next place. Ten hundreds make one thousand, so the sum of two three-digit numbers can have four digits: write a comma after the thousands. To find a missing part of a sum, subtract the part you know. When n minus a number is another number, n is their sum.", "Eight hundred sixty-seven plus five hundred seventy-eight: 7 and 8 make 15, write 5, carry 1. 1, 6 and 7 make 14, write 4, carry 1. 1, 8 and 5 make 14 hundreds: 1,445."),
  a3w: I("Adding stories", "Add when a story puts two amounts together: in all, both, at first (before some were given away), or more than another amount. Read every sentence: \"more\" or \"fewer\" tells which amount is bigger, not always to add. If one team has some and another has more, find the other team first, then add both for the total.", "A club had some cards. It gave away 682 and has 749 left: at first it had 682 and 749 together, 1,431. Red scored 815; Blue scored 96 more, 911; together 1,726."),
  a6: I("Add greater numbers", "Line up the places from the ones; a shorter number gets no digits on its left. Add place by place from the ones, carrying 1 when a place makes 10 or more, also into the thousands, ten thousands and hundred thousands. Write the commas in the sum. To find a missing part, subtract the part you know from the sum. To check, estimate first.", "Four hundred sixty-eight thousand, five hundred seventy-nine plus three hundred twenty-five thousand, eight hundred forty-six is 794,425: every place carries a 1."),
  a6w: I("Adding stories to one million", "Add when a story joins two amounts, asks how many at first, or asks for an amount that is more than another. Read who has more: \"fewer than\" about the other school means the other school has more. For two schools in all, find each amount, then add them. Line up the places and carry.", "A city counted 284,615 bikes in spring and 309,870 in summer: 594,485 in all. Park A had 75,320 visits; that is 18,945 fewer than Park B, so Park B had 94,265."),
  a3n: I("Add three numbers", "To add three numbers, line up all the places. Add the ones of all three numbers; three digits can make 20 or more, so you may carry 2. Then add each place with what was carried. Or add two numbers first and then the third. To find a missing number, add the two you know and subtract their sum from the total.", "Twenty-three thousand, six hundred eighty-seven plus forty-five thousand, nine hundred ninety-eight plus nine thousand, eight hundred seventy-nine: the ones make 24, carry 2; in all 79,564."),
  amd: I("Missing digits in a sum", "Work in the place of the box. Add the digits you see in that place, with the 1 carried from the place to its right. The sum's digit is the ones digit of that total. For a box in a number you add, find the digit that makes the total end in the sum's digit; do not forget the carried 1. Then check the whole addition. With two boxes, find each one in its own place.", "1□,467 + 2,385 = 16,852: in the hundreds, 1 carried, the box and 3 must end in 8, so the box is 4. Check: 14,467 + 2,385 = 16,852."),
  s3: I("Subtract three-digit numbers", "Line up the places and subtract from the ones. When a top digit is smaller, regroup: take 1 from the next place, which becomes 1 less, and add 10 to this place. Never take the smaller digit from the bigger one when the smaller is on top. To check, add the difference and the number taken away: you get the first number. To take away two numbers, subtract one, then the other.", "Nine hundred twelve minus five hundred sixty-seven: regroup a ten, 12 minus 7 is 5; regroup a hundred, 10 minus 6 is 4; 8 minus 5 is 3: 345. Check: 345 and 567 make 912."),
  s3w: I("Subtracting stories", "Subtract when a story takes some away, asks how many are left, how many more or fewer, or how many were got or sold between two amounts. \"How many more\" compares two amounts: subtract the smaller from the greater. If a sentence says one has more than another, the other has less: read who has more before you choose.", "A shelf had 805 jars and 368 were sold: 437 are left. Red read 912 pages and Blue 647: Red read 265 more. Kim has 530 shells, 94 more than Lou, so Lou has 436."),
  s6: I("Subtract greater numbers", "Line up the places from the ones and subtract place by place. When a top digit is smaller, regroup 1 from the next place to the left, which becomes 1 less. A number can need regrouping in many places. Write the commas in the difference. Check by adding the difference and the number you took away. To find a missing number taken away, subtract the answer from the first number.", "Eight hundred twenty-four thousand, three hundred fifteen minus three hundred eighty-six thousand, five hundred twenty-seven is 437,788. Check: 437,788 and 386,527 make 824,315."),
  s6w: I("Subtracting stories to one million", "Subtract for what is left, for how many more or fewer, and for the change between a start and an end. With two amounts taken away, subtract both. When a story says one amount is more than another, the other is less: subtract. Line up the places and regroup where a top digit is smaller.", "A port had 503,260 boxes and shipped 187,945: 315,315 are left. River School has 84,210 cans, 12,640 more than Bay School, so Bay School has 71,570."),
  smd: I("Missing digits in a difference", "Work in the place of the box, from the ones. Remember which places lent 1 to their right: such a place is 1 less on top. For a box on top, add the digits below in that place. For a box in the number taken away or in the difference, find the digit that makes the place work, with any regrouping. Then check the whole subtraction by adding.", "8□,215 − 31,708 = 51,507: in the thousands, the top digit minus 1 and 1 must be 1, so the box is 3. Check: 51,507 and 31,708 make 83,215."),
  az: I("Subtract across zeros", "A 0 has nothing to lend. Go left to the first digit that is not 0: it becomes 1 less, and each 0 on the way becomes 9; the place you need gets 10 more. Then subtract place by place. Another way: take 1 from both numbers. The difference stays the same, and a number like 39,999 needs no regrouping.", "Eighty thousand minus twenty-seven thousand, five hundred sixty-three: the 8 becomes 7, each 0 becomes 9 and the ones get 10; the difference is 52,437. Or take 1 from both: 79,999 minus 27,562 is 52,437."),
  ms2: I("Multi-step problems", "Some stories need two or three steps. Find what the question asks, then the steps that lead to it. First add what was collected, then take away what was given; or take away what was sold, then add what came in. For a goal, add what was collected and subtract it from the goal. When one amount is told from another, find each amount in turn. Write each step.", "A club collected 18,740 cans and then 23,165. It gave 30,000 away: 41,905 in all, and 11,905 are left. A school with 62,410 caps that sold 9,875 and got 4,630 has 57,165."),
  cmp: I("Comparison problems", "A comparison story has a greater amount, a smaller amount and the difference. To find the difference (how many more or fewer), subtract. To find the greater amount, add the difference to the smaller. To find the smaller amount, subtract the difference from the greater. Read who the word \"more\" or \"fewer\" is about: \"A has 50 more than B\" means B has less.", "Red has 73,615 shells and Blue 58,940: Red has 14,675 more. Gray has 6,250 fewer than Red: 67,365. Red has 2,480 more than Teal, so Teal has 71,135."),
  eq: I("Use equations", "An equation can show a story: n stands for the unknown number. Write the story in order: what there was, what changed, what there is now. Got more: start + n = end. Gave away: start − n = end, or n − given = left when n is the start. More than another: n + difference = greater. To solve, find n with the opposite operation, then check it in the story.", "A shop had 3,750 plates and got n more; now it has 6,125: 3,750 + n = 6,125, so n is 6,125 minus 3,750, 2,375. Check: 3,750 + 2,375 = 6,125."),
};
for (const parts of Object.values(T2I)) for (const p of parts) for (const m of dc(p.text).matchAll(/(?=(?<!\d)(\d+ [+−] \d+)(?!\d))/g)) BAN.push(m[1]);

export const CHAPTERS: GkChapter[] = [
  C("2.1.1", T2I.pa, T2.pa), C("2.1.2", T2I.pp, T2.pp), C("2.1.3", T2I.ms, T2.ms),
  C("2.2.1", T2I.es, T2.es), C("2.2.2", T2I.ed, T2.ed), C("2.2.3", T2I.ew, T2.ew), C("2.2.4", T2I.edw, T2.edw),
  C("2.3.1", T2I.a3, T2.a3), C("2.3.2", T2I.a3w, T2.a3w),
  C("2.4.1", T2I.a6, T2.a6), C("2.4.2", T2I.a6w, T2.a6w), C("2.4.3", T2I.a3n, T2.a3n), C("2.4.4", T2I.amd, T2.amd),
  C("2.5.1", T2I.s3, T2.s3), C("2.5.2", T2I.s3w, T2.s3w),
  C("2.6.1", T2I.s6, T2.s6), C("2.6.2", T2I.s6w, T2.s6w), C("2.6.3", T2I.smd, T2.smd),
  C("2.7.1", T2I.az, T2.az),
  C("2.8.1", T2I.ms2, T2.ms2), C("2.8.2", T2I.cmp, T2.cmp), C("2.8.3", T2I.eq, T2.eq),
];
