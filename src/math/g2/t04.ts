// Math mode M9, Grade 2 Topic 4 (split from src/math/g2.ts, audit T2: one file per Topic).
// ==== Topic 4: Fluently Add Within 100. Grade 1 Topic 10 already adds two two-digit numbers with blocks (a new rod from
// 10 cubes, tens and ones, the tens first), and Topic 3 adds with open number lines, breaking apart and compensation. Topic
// 4 goes further (Common Core 2.NBT.B.5, 2.NBT.B.6, 2.NBT.B.9, 2.OA.A.1): which additions need a trade, trades checked and
// mistakes named, column additions with the new tens written over the tens, partial sums, digits of a sum, missing
// digits, sums of exactly 100, steps in the head checked, missing numbers anywhere in a sentence, three and four two-digit
// numbers (ones that make tens, 2 new tens), stories with three and four numbers and two steps, addition sentences, and
// bar diagrams to choose and to solve with ====
import type { CountPic } from "../../render/art-count";
import { cap, ex, type GkChapter, int, NAMES, type Opt, pick, pickOne, type Rnd, shuffled, six } from "../gk";
import type { IntroPart, Level, Question } from "../course";
import { numQ, textQ } from "../g1";
import { blocksOf, C, checked, COLOURED, dO, dT, E, eqQ, ev, fillIn, holds, type Kind, M, notSame1, OBJ, onesW, picSent, solve, story, story3, tensW, termsOf, threeMiss, threeStory, total, two } from "./shared";

export const RC = (t: number, o: number) => `${t} ${t === 1 ? "rod" : "rods"} and ${o} ${o === 1 ? "cube" : "cubes"}`;
const colPic = (nums: number[], below: (number | "?")[] = ["?"], carry?: number | "?"): CountPic => ({ kind: "col", nums, below, ...(carry === undefined ? {} : { carry }) });
const onesOf = (l: number[]) => total(l.map(dO)), tensOf = (l: number[]) => total(l.map(dT));
/** A two-digit number (no ten) and a one-digit number, the sum in [s0, s1]; `carry`: the ones make a new ten (and the sum
 * is not a ten), or not. */
function twoOne(rnd: Rnd, [s0, s1]: [number, number], carry: boolean): [number, number] {
  for (;;) { const a = int(rnd, 12, 98), k = int(rnd, 2, 9), s = a + k; if (dO(a) && dO(s) && s >= s0 && s <= s1 && (dO(a) + k >= 10) === carry) return [a, k]; }
}
/** Two two-digit numbers for a picture of blocks: the sum not a ten. */
function twoB(rnd: Rnd, r: [number, number], carry: boolean): [number, number] { for (;;) { const [a, b] = two(rnd, r, carry); if (dO(a + b)) return [a, b]; } }
/** k two-digit numbers (no tens, all different) from lo to hi, the sum in [s0, s1]; `nt`: how many new tens the ones make. */
export function many2(rnd: Rnd, k: number, lo: number, hi: number, [s0, s1]: [number, number], nt?: number): number[] {
  for (;;) { const l = Array.from({ length: k }, () => int(rnd, lo, hi)), s = total(l); if (s >= s0 && s <= s1 && l.every(dO) && new Set(l).size === k && (nt === undefined || Math.floor(onesOf(l) / 10) === nt)) return l; }
}
export const solveN = (eq: string): number | null => { for (let x = 0; x <= 200; x++) if (holds(fillIn(eq, x))) return x; return null; };

// ---- 4-1 and 4-2: blocks (rods are tens, cubes are ones) ----
/** "Which addition needs a trade, 10 cubes for 1 new rod?" (or "no trade"): exactly one of the four. */
function needTrade(rnd: Rnd, level: Level, want: boolean, oneDigit: boolean, r: [number, number]): Question {
  const pairOf = (c: boolean) => (oneDigit ? twoOne(rnd, r, c) : two(rnd, r, c)), f = (p: number[]) => `${p[0]} + ${p[1]}`;
  const why = (p: number[]) => `${dO(p[0])} + ${dO(p[1])} = ${dO(p[0]) + dO(p[1])} cubes: ${dO(p[0]) + dO(p[1]) >= 10 ? "10 of them make a new rod" : "fewer than 10, so no new rod"}.`;
  const R = pairOf(want), w: [string, string][] = [];
  while (w.length < 3) { const p = pairOf(!want); if (!w.some(([o]) => o === f(p))) w.push([f(p), why(p)]); }
  return textQ(level, `Which addition needs ${want ? "a trade" : "no trade"}, 10 cubes for 1 new rod?`, f(R), w, `${f(R)}. ${why(R)}`);
}
/** "Ana puts the blocks for 47 and the blocks for 8 together. … How many rods and cubes are there then?" */
function rodsCubes(rnd: Rnd, level: Level, a: number, b: number): Question {
  const who = pick(rnd, NAMES), s = a + b, T = dT(a) + dT(b), O = dO(a) + dO(b), R = RC(dT(s), dO(s)), how = `${a} + ${b} = ${s}: ${R}.`;
  const cands: [string, string][] = [
    ...(O >= 10 ? [[RC(T, O), `That is before the trade: 10 of the ${O} cubes make 1 new rod.`], [RC(T, O - 10), "The 10 cubes became 1 new rod: count it with the other rods."]] as [string, string][] : []),
    ...(b < 10 ? [[RC(dT(a) + b, dO(a)), `The ${b} are cubes, not rods: they are ${onesW(b)}.`]] as [string, string][] : []),
    ...shuffled(rnd, [[RC(dT(s) + 1, dO(s)), `Count the rods again: ${how}`], ...(dO(s) < 9 ? [[RC(dT(s), dO(s) + 1), `Count the cubes again: ${how}`]] : []), [RC(dT(s), dO(s) - 1), `Count the cubes again: ${how}`], ...(dT(s) > 1 ? [[RC(dT(s) - 1, dO(s)), `Count the rods again: ${how}`]] : [])] as [string, string][]),
  ];
  return textQ(level, `${who} puts the blocks for ${a} and the blocks for ${b} together. ${who} trades 10 cubes for 1 rod if there are 10 or more. How many rods and cubes are there then?`, R, cands.filter(([o]) => !/^0 rods| 0 cubes/.test(o)),
    `${R}. ${O >= 10 ? `${dO(a)} + ${dO(b)} = ${O} cubes: 10 of them make 1 new rod, and ${dO(s)} ${dO(s) === 1 ? "is" : "are"} left. ` : ""}${how}`);
}
/** "The blocks show 47 + 8. Trade 10 cubes for 1 rod if you can. How many single cubes are left?" */
function blkLeft(rnd: Rnd, level: Level, a: number, b: number): Question {
  const s = a + b, O = dO(a) + dO(b), n = dO(s), how = `${dO(a)} + ${dO(b)} = ${O} cubes${O >= 10 ? `: 10 become a rod and ${n} are left` : ", fewer than 10: no trade"}.`;
  return numQ(level, `The blocks show ${a} + ${b}. Trade 10 cubes for 1 rod if you can. How many single cubes are left?`, n, shuffled(rnd, [
    ...(O >= 10 ? [[O, `That is before the trade: 10 of the ${O} cubes become a rod.`]] : []), [dT(s), `${dT(s)} is how many rods there are; count the cubes. ${how}`], [n + 1, `Count again: ${how}`], [n - 1, `Count again: ${how}`], [n + 2, `Count again: ${how}`]] as [number, string][]).filter(([x]) => x > 0),
  `${n}. ${how}`, { pic: blocksOf(a, b) }, 100);
}
/** "The blocks show 47 + 25. Put them together, trading if you can. How many more cubes would make the next rod?" */
function blkNext(rnd: Rnd, level: Level, a: number, b: number): Question {
  const s = a + b, n = 10 - dO(s), O = dO(a) + dO(b);
  return numQ(level, `The blocks show ${a} + ${b}. Put them together and trade 10 cubes for 1 rod if you can. How many more cubes would make the next rod?`, n, shuffled(rnd, [
    [dO(s), `${dO(s)} cubes are there; the next rod needs 10.`], [10 - dO(a), `That fills a rod with the cubes of ${a} only; put all the cubes together first.`], [n + 1, `${dO(s)} + ${n + 1} = ${dO(s) + n + 1}, not 10.`], [n - 1, `${dO(s)} + ${n - 1} = ${dO(s) + n - 1}, not 10.`], [n + 2, `${dO(s)} + ${n + 2} = ${dO(s) + n + 2}, not 10.`],
    ...(O >= 10 ? [[20 - O, `${20 - O} would make 20 cubes; after the trade there are ${dO(s)}, and 10 make a rod.`]] : [])] as [number, string][]).filter(([x]) => x > 0 && x !== n),
  `${n}. ${a} + ${b} = ${s}: ${RC(dT(s), dO(s))}, and ${dO(s)} + ${n} = 10 cubes make the next rod.`, { pic: blocksOf(a, b) }, 100);
}
/** "Kai adds 47 + 38 with blocks and gets 7 rods and 15 cubes. Kai writes 715. What is the right sum?" */
function tradeErr(rnd: Rnd, level: Level, a: number, b: number): Question {
  const who = pick(rnd, NAMES), s = a + b, T = dT(a) + dT(b), O = dO(a) + dO(b), w = Number(`${T}${O}`);
  return numQ(level, `${who} adds ${a} + ${b} with blocks and gets ${RC(T, O)}. ${who} writes ${w}. What is the right sum?`, s, shuffled(rnd, [
    [w, `${RC(T, O)} is not ${w}: ${O} cubes are 1 ten and ${onesW(O - 10)}.`], [s - 10, `${O} cubes make 1 new rod: ${RC(T + 1, O - 10)}, not ${T} rods.`], [s + 10, `Only 1 new rod comes from ${O} cubes: ${RC(T + 1, O - 10)}.`], [s + 1, `${RC(T + 1, O - 10)} is ${s}, not ${s + 1}.`], [T + O, `Rods are tens: ${T} rods are ${10 * T}, not ${T}.`]] as [number, string][]),
  `${s}. Trade 10 of the ${O} cubes for 1 rod: ${RC(T + 1, O - 10)} is ${s}.`, {}, 999);
}
/** "Lea has the blocks for 47. Lea adds some cubes and trades … Now Lea has 5 rods and 5 cubes. Which number did Lea add?" */
function blkMiss(rnd: Rnd, level: Level, a: number, b: number): Question {
  const who = pick(rnd, NAMES), s = a + b, dig = 10 * Math.abs(dT(s) - dT(a)) + Math.abs(dO(s) - dO(a));
  return numQ(level, `${who} has the blocks for ${a}. ${who} adds some ${b < 10 ? "cubes" : "rods and cubes"} and trades 10 cubes for 1 rod if there are 10 or more. Now ${who} has ${RC(dT(s), dO(s))}. Which number did ${who} add?`, b, shuffled(rnd, [
    ...(dig !== b ? [[dig, dO(s) < dO(a) ? `${dO(s)} ${dO(s) === 1 ? "cube is" : "cubes are"} fewer than ${dO(a)}: a trade was made. ${a} + ${b} = ${s}.` : `${a} + ${dig} = ${a + dig}, not ${s}.`]] : []), [s, `${s} is what ${who} has now; the ${a} were there at the start.`], [b + 10, `${a} + ${b + 10} = ${s + 10}, not ${s}.`], [b + 1, `${a} + ${b + 1} = ${s + 1}, not ${s}.`], [b - 1, `${a} + ${b - 1} = ${s - 1}, not ${s}.`]] as [number, string][]).filter(([x]) => x > 0 && x !== b),
  `${b}. ${RC(dT(s), dO(s))} is ${s}; count up from ${a} to ${s}: ${a} + ${b} = ${s}.`, {}, 100);
}
/** "Ana's blocks show 47 + 8. Ben's blocks show 39 + 15. Whose blocks make more, and how many more?" */
function cmpModels(rnd: Rnd, level: Level, p: [number, number], q: [number, number]): Question {
  const [N, P] = shuffled(rnd, NAMES), x = p[0] + p[1], y = q[0] + q[1], k = Math.abs(x - y), who = x > y ? N : P, oth = x > y ? P : N, R = (w: string, v: number) => `${w}'s, ${v} more`;
  const said = `${N}'s make ${p[0]} + ${p[1]} = ${x} and ${P}'s make ${q[0]} + ${q[1]} = ${y}`;
  return textQ(level, `${N}'s blocks show ${p[0]} + ${p[1]}. ${P}'s blocks show ${q[0]} + ${q[1]}. Whose blocks make more, and how many more?`, R(who, k), shuffled(rnd, [
    [R(oth, k), `${cap(said)}: ${who}'s make more.`], [R(who, k + 10), `${cap(said)}: ${Math.max(x, y)} ${M} ${Math.min(x, y)} = ${k}.`], ["They make the same", `${cap(said)}.`], [R(who, k + 1), `${cap(said)}: ${Math.max(x, y)} ${M} ${Math.min(x, y)} = ${k}.`]]),
  `${R(who, k)}. ${cap(said)}: ${Math.max(x, y)} ${M} ${Math.min(x, y)} = ${k}.`);
}

// ---- 4-3 and 4-4: column additions and partial sums ----
/** "Add the ones first, then the tens. What number goes in the box?" (a column addition of two to four numbers). */
function colSum(rnd: Rnd, level: Level, nums: number[]): Question {
  const s = total(nums), O = onesOf(nums), T = tensOf(nums), nt = Math.floor(O / 10), cat = Number(`${T}${O}`), how = `Ones: ${E(...nums.map(dO))} = ${O}${nt ? `: write ${dO(O)} and put ${nt} over the tens` : ""}. Tens: ${E(...nums.map(dT))}${nt ? ` and ${nt} new` : ""} make ${T + nt}.`;
  return numQ(level, "Add the ones first, then the tens. What number goes in the box?", s, shuffled(rnd, [
    ...(nt ? [[s - 10 * nt, `The ones make ${O}: ${nt === 1 ? "a new ten goes" : `${nt} new tens go`} over the tens and must be added.`], [cat, `${O} ones do not fit under the ones: write ${dO(O)} and put ${nt} over the tens.`]] : []),
    [s + 10, `${how.split(". ")[1]} The sum is ${s}, not ${s + 10}.`], [s + 1, `${how.split(". ")[0]}. The sum is ${s}, not ${s + 1}.`], [s - 1, `${how.split(". ")[0]}. The sum is ${s}, not ${s - 1}.`], ...(dO(s) && dO(s) !== dT(s) && s < 100 ? [[10 * dO(s) + dT(s), "The tens digit is on the left and the ones digit on the right."]] : [])] as [number, string][]),
  `${s}. ${how}`, { pic: colPic(nums) }, 999);
}
/** Partial sums in a column: the tens, the ones, then the two together; one of them a box. */
function partialQ(rnd: Rnd, level: Level, nums: number[], j: number): Question {
  const T = 10 * tensOf(nums), O = onesOf(nums), s = T + O, below: (number | "?")[] = [T, O, s].map((v, i) => (i === j ? "?" : v)), n = [T, O, s][j];
  const cands: [number, string][] = j === 0 ? [[T / 10, `${T / 10} is the number of tens: ${tensW(T / 10)} is ${T}.`], [T + 10, `The tens are ${E(...nums.map((v) => 10 * dT(v)))} = ${T}, not ${T + 10}.`], [T - 10, `The tens are ${E(...nums.map((v) => 10 * dT(v)))} = ${T}, not ${T - 10}.`], [s, `${s} is the sum; this box is the tens.`]]
    : j === 1 ? [[O + 1, `The ones are ${E(...nums.map(dO))} = ${O}, not ${O + 1}.`], [O - 1, `The ones are ${E(...nums.map(dO))} = ${O}, not ${O - 1}.`], [O + 10, `The ones are ${E(...nums.map(dO))} = ${O}, not ${O + 10}.`], ...(O >= 10 ? [[dO(O), `Write all the ones here: ${E(...nums.map(dO))} = ${O}.`]] : []) as [number, string][]]
    : [...(O >= 10 ? [[T + dO(O), `${T} + ${O} = ${s}: the ${O} ones hold a ten too.`]] : []) as [number, string][], [s + 10, `${T} + ${O} = ${s}, not ${s + 10}.`], [s + 1, `${T} + ${O} = ${s}, not ${s + 1}.`], [s - 1, `${T} + ${O} = ${s}, not ${s - 1}.`]];
  return numQ(level, "Partial sums: add the tens, then the ones, then the two together. What number goes in the box?", n, shuffled(rnd, cands), `${n}. Tens: ${E(...nums.map((v) => 10 * dT(v)))} = ${T}. Ones: ${E(...nums.map(dO))} = ${O}. ${T} + ${O} = ${s}.`, { pic: colPic(nums, below) }, 100);
}
/** "The ones make 23. Which number goes in the small box over the tens?" */
function colCarry(rnd: Rnd, level: Level, nums: number[]): Question {
  const O = onesOf(nums), nt = Math.floor(O / 10);
  return numQ(level, `The ones make ${O}. Which number goes in the small box over the tens?`, nt, shuffled(rnd, [
    [O, `${O} is all the ones: only the new tens go over the tens, and ${dO(O)} is written under the ones.`], [10 * nt, `${O} ones are ${tensW(nt)} and ${onesW(dO(O))}: write ${nt}, the number of new tens.`], ...(dO(O) !== nt ? [[dO(O), `${dO(O)} is written under the ones; the ${nt === 1 ? "new ten goes" : "new tens go"} on top.`]] : []), [nt + 1, `${O} ones are ${tensW(nt)} and ${onesW(dO(O))}, not ${tensW(nt + 1)}.`], [nt === 1 ? 2 : 1, `${O} ones are ${tensW(nt)} and ${onesW(dO(O))}.`]] as [number, string][]),
  `${nt}. ${O} ones are ${tensW(nt)} and ${onesW(dO(O))}: write ${dO(O)} under the ones and ${nt} over the tens.`, { pic: colPic(nums, [], "?") }, 100);
}
/** "What is the tens digit of 47 + 38?" */
function digitQ(rnd: Rnd, level: Level, a: number, b: number, which: "tens" | "ones"): Question {
  const s = a + b, O = dO(a) + dO(b), n = which === "tens" ? dT(s) : dO(s), why = `${a} + ${b} = ${s}`;
  const cands: [number, string][] = which === "tens" ? [...(O >= 10 ? [[dT(a) + dT(b), `The ones make ${O}, a new ten: ${dT(a)} + ${dT(b)} + 1 = ${dT(s)} tens.`]] as [number, string][] : []), [dO(s), `${dO(s)} is the ones digit: ${why}.`], [n + 1, `${why}: ${tensW(dT(s))}.`], [n - 1, `${why}: ${tensW(dT(s))}.`], [n + 2, `${why}: ${tensW(dT(s))}.`]]
    : [...(O >= 10 ? [[O, `${O} ones are 1 ten and ${onesW(dO(O))}: the ones digit is ${dO(O)}.`]] as [number, string][] : []), [dT(s), `${dT(s)} is the tens digit: ${why}.`], [n + 1, `${dO(a)} + ${dO(b)} = ${O}: the ones digit is ${n}.`], [Math.abs(dO(a) - dO(b)), `Add the ones, do not take them away: ${dO(a)} + ${dO(b)} = ${O}.`], [n + 2, `${dO(a)} + ${dO(b)} = ${O}: the ones digit is ${n}.`]];
  return numQ(level, `What is the ${which} digit of ${a} + ${b}?`, n, shuffled(rnd, cands).filter(([x]) => x !== n), `${n}. ${why}${which === "tens" && O >= 10 ? `: the ones made a new ten` : ""}.`, {}, 100);
}
/** "Lea adds 47 + 38 and writes 75. What did Lea do wrong?" (or nothing). */
function colErr(rnd: Rnd, level: Level, a: number, b: number): Question {
  const who = pick(rnd, NAMES), s = a + b, T = dT(a) + dT(b), O = dO(a) + dO(b);
  const all: [string, number][] = [[`${who} forgot the new ten`, s - 10], [`${who} wrote all ${O} ones under the ones`, Number(`${T}${O}`)], [`${who} added the new ten twice`, s + 10], [`Nothing: ${s} is right`, s]];
  const [ans, w] = pick(rnd, all);
  return textQ(level, `${who} adds ${a} + ${b} and writes ${w}. What did ${who} do wrong?`, ans, all.filter(([o]) => o !== ans).map(([o, v]) => [o, `That would give ${v}, not ${w}.`]),
    `${ans}. ${a} + ${b} = ${s}: the ones make ${O}, 1 new ten and ${onesW(O - 10)}.`);
}
/** "Which digit is missing? 4? + 38 = 85" (or the tens digit: "47 + ?8 = 85"). */
function missDigit(rnd: Rnd, level: Level, a: number, b: number, tens = false): Question {
  const s = a + b, n = tens ? dT(b) : dO(a), eq = tens ? `${a} + ?${dO(b)} = ${s}` : `${dT(a)}? + ${b} = ${s}`, val = (d: number) => (tens ? a + 10 * d + dO(b) : 10 * dT(a) + d + b);
  const naive = tens ? Math.abs(dT(s) - dT(a)) : Math.abs(dO(s) - dO(b));
  const ds = [...(naive !== n ? [naive] : []), ...shuffled(rnd, [n + 1, n - 1, n + 2, n - 2, n + 3, n - 3])].filter((d) => d >= 0 && d <= 9 && d !== n && !(tens && d === 0));
  return numQ(level, `Which digit is missing? ${eq}`, n, ds.map((d) => [d, d === naive && (tens ? dO(a) + dO(b) >= 10 : true) ? `${eq.replace("?", String(d))} is not true: ${val(d)}, not ${s}.${dO(a) + dO(b) >= 10 ? " The ones make a new ten." : ""}` : `${eq.replace("?", String(d))} is not true: ${val(d)}, not ${s}.`]),
    `${n}. ${eq.replace("?", String(n))}.`, {}, 9);
}
/** "What must you add to 37 to make 100?" */
function to100(rnd: Rnd, level: Level, a: number): Question {
  const n = 100 - a, both = Number(`${10 - dT(a)}${10 - dO(a)}`);
  return numQ(level, `What must you add to ${a} to make 100?`, n, shuffled(rnd, [
    ...(both !== n && both < 100 ? [[both, `${a} + ${both} = ${a + both}: the ones make 10, a new ten, so the tens need only ${9 - dT(a)} more.`]] : []), [99 - a, `${a} + ${99 - a} = 99, not 100.`], [n + 10, `${a} + ${n + 10} = ${110}, not 100.`], [n - 10, `${a} + ${n - 10} = 90, not 100.`], [n + 1, `${a} + ${n + 1} = 101, not 100.`]] as [number, string][]),
  `${n}. ${dO(a)} + ${dO(n)} = 10 ones, a new ten, and ${dT(a)} + ${dT(n)} + 1 = 10 tens: ${a} + ${n} = 100.`, {}, 100);
}
/** "Which addition makes exactly 100?" */
function exact100(rnd: Rnd, level: Level): Question {
  const x = () => { for (;;) { const v = int(rnd, 12, 78); if (dO(v)) return v; } }, a = x(), R = `${a} + ${100 - a}`;
  const sumTo = (t: number) => { for (;;) { const v = x(), u = t - v; if (u >= 11 && u <= 99 && dO(u)) return `${v} + ${u}`; } };
  const w = [110, 90, 99, 101].map(sumTo);
  return textQ(level, "Which addition makes exactly 100?", R, shuffled(rnd, w).map((o) => [o, `${o} = ${ev(o)}, not 100.`]), `${R}. The ones make 10, a new ten, and with the tens that is 10 tens: ${R} = 100.`);
}
/** "Which addition has the same sum as 34 + 52?" (one number up by k, the other down by k: 45 + 41). */
function sameSum2(rnd: Rnd, level: Level, a: number, b: number): Question {
  const s = a + b, ok = (x: number) => x >= 11 && x <= 99 && dO(x) > 0;
  const k = pick(rnd, [1, 2, 10, 11, 12, 21].filter((x) => ok(a + x) && ok(b - x)).concat([...(ok(a - 10) && ok(b + 10) ? [-10] : [])]));
  const right = `${a + k} + ${b - k}`, w = [`${a + k} + ${b + k}`, `${a + k} + ${b}`, `${a} + ${b - k}`, `${a - k} + ${b - k}`, `${a + k} + ${b - k + 10}`, `${a + k} + ${b - k - 1}`].filter((o) => termsOf(o).every(ok) && ev(o) !== s);
  return textQ(level, `Which addition has the same sum as ${a} + ${b}?`, right, shuffled(rnd, w).map((o) => [o, `${o} = ${ev(o)}, not ${s}.`]),
    `${right}. ${a + k} is ${Math.abs(k)} ${k > 0 ? "more" : "less"} than ${a}, and ${b - k} is ${Math.abs(k)} ${k > 0 ? "less" : "more"} than ${b}: both make ${s}.`);
}
/** "Mei adds 58 + 37 in steps: 58 + 30 = 88, then 88 + 7 = 95. Which step is wrong?" */
function stepWrong(rnd: Rnd, level: Level, a: number, b: number): Question {
  const who = pick(rnd, NAMES), T = 10 * dT(b), O = dO(b), kind = pick(rnd, ["first", "second", "none"] as const);
  const X = kind === "first" ? a + T + pick(rnd, [10, -10]) : a + T, Y = kind === "second" ? X + O + pick(rnd, dO(a) + O >= 10 ? [-10, 10] : [1, -1, 10]) : X + O;
  const s1 = X === a + T, s2 = Y === X + O, A = ["The first step", "The second step", "Neither: both steps are right", "Both steps"], ans = !s1 && !s2 ? A[3] : !s1 ? A[0] : !s2 ? A[1] : A[2];
  const f1 = `${a} + ${T} = ${a + T}${s1 ? "" : `, not ${X}`}`, f2 = `${X} + ${O} = ${X + O}${s2 ? "" : `, not ${Y}`}`;
  return textQ(level, `${who} adds ${a} + ${b} in steps: ${a} + ${T} = ${X}, then ${X} + ${O} = ${Y}. Which step is wrong?`, ans, A.filter((o) => o !== ans).map((o) => [o, o === A[0] ? `The first step is right: ${f1}.${s2 ? "" : ` The second is wrong: ${f2}.`}` : o === A[1] ? `The second step is right: ${f2}.${s1 ? "" : ` The first is wrong: ${f1}.`}`
    : o === A[2] ? `Check each step: ${s1 ? f2 : f1}.` : `Only one step is wrong. ${s1 ? `The first is right: ${f1}` : `The second is right: ${f2}`}.`]), `${ans}. ${f1}; ${f2}.`);
}
/** "To add three numbers, which two have ones that make a ten?" (one pair, or none). */
function pairTen3(rnd: Rnd, level: Level, l: number[]): Question {
  const P = [[0, 1], [0, 2], [1, 2]], pr = ([i, j]: number[]) => `${l[i]} and ${l[j]}`, ok = P.filter(([i, j]) => dO(l[i]) + dO(l[j]) === 10), R = ok.length ? pr(ok[0]) : "No two of them";
  const why = ([i, j]: number[]) => `${dO(l[i])} + ${dO(l[j])} = ${dO(l[i]) + dO(l[j])}${dO(l[i]) + dO(l[j]) === 10 ? "" : ", not 10"}.`;
  return textQ(level, `To add ${E(...l)}, which two numbers have ones that make a ten?`, R, shuffled(rnd, [...P.filter((p) => pr(p) !== R).map((p) => [pr(p), `The ones: ${why(p)}`]), ...(ok.length ? [["No two of them", `${pr(ok[0])}: ${why(ok[0])}`]] : [])]),
    ok.length ? `${R}. The ones: ${why(ok[0])} Add them first: ${l[ok[0][0]]} + ${l[ok[0][1]]} = ${l[ok[0][0]] + l[ok[0][1]]}.` : `${R}. ${P.map(why).join(" ")}`);
}
/** "To add four numbers, which two pairs have ones that make tens?" (one way, or none). */
function pairTen4(rnd: Rnd, level: Level, l: number[]): Question {
  const W = [[[0, 1], [2, 3]], [[0, 2], [1, 3]], [[0, 3], [1, 2]]], pr = (w: number[][]) => w.map(([i, j]) => `${l[i]} and ${l[j]}`).join(", "), ten = ([i, j]: number[]) => dO(l[i]) + dO(l[j]) === 10;
  const ok = W.filter((w) => w.every(ten)), R = ok.length ? pr(ok[0]) : "No pairs do";
  const why = (w: number[][]) => w.map(([i, j]) => `${dO(l[i])} + ${dO(l[j])} = ${dO(l[i]) + dO(l[j])}`).join(" and ");
  return textQ(level, `To add ${E(...l)}, which two pairs have ones that make tens?`, R, shuffled(rnd, [...W.filter((w) => pr(w) !== R).map((w) => [pr(w), `The ones: ${why(w)}; both must make 10.`]), ...(ok.length ? [["No pairs do", `${pr(ok[0])}: ${why(ok[0])}.`]] : [])]),
    `${R}. The ones: ${why(ok[0])}. Add the pairs: ${l[ok[0][0][0]] + l[ok[0][0][1]]} + ${l[ok[0][1][0]] + l[ok[0][1][1]]} = ${total(l)}.`);
}
/** "Kai adds 38 + 27 + 19 in a column. The ones make 24, and Kai writes 1 over the tens. What is the right sum?" */
function carryErr(rnd: Rnd, level: Level, l: number[]): Question {
  const who = pick(rnd, NAMES), s = total(l), O = onesOf(l), nt = Math.floor(O / 10);
  return numQ(level, `${who} adds ${E(...l)} in a column. The ones make ${O}, and ${who} writes 1 over the tens. What is the right sum?`, s, shuffled(rnd, [
    [s - 10, `${O} ones are ${tensW(nt)} and ${onesW(dO(O))}: write ${nt} over the tens, not 1.`], [s + 10, `${O} ones are ${tensW(nt)}, not ${tensW(nt + 1)}: the sum is ${s}.`], [s - 20, `The ${tensW(nt)} from the ones must be added to the tens.`], [s + 1, `The sum is ${s}, not ${s + 1}.`], [s - 1, `The sum is ${s}, not ${s - 1}.`]] as [number, string][]),
  `${s}. ${O} ones are ${tensW(nt)} and ${onesW(dO(O))}: write ${dO(O)}, put ${nt} over the tens, then ${E(...l.map(dT))} + ${nt} = ${tensOf(l) + nt} tens.`, {}, 100);
}

// ---- 4-8 and 4-9: stories with three and four numbers, two steps, sentences and bar diagrams ----
const COL4 = ["red", "blue", "green", "yellow"];
export const listW = (l: (number | string)[]) => l.join(", ").replace(/, ([^,]+)$/, " and $1");
/** "Ana has 24 red beads, 13 blue beads, 31 green beads and 15 yellow beads." with a question: in all, the sentence, a
 * missing colour (`miss`), or some given away (`give`). */
function colour4(rnd: Rnd, level: Level, l: number[], mode: "sum" | "sent" | "miss" | "give", k = 0): Question {
  const [N, P] = shuffled(rnd, NAMES), O = pick(rnd, COLOURED)[1], s = total(l), j = int(rnd, 0, 3), q = (m?: number) => `${N} has ${listW(l.map((v, i) => (i === m ? `some ${COL4[i]} ${O}` : `${v} ${COL4[i]} ${O}`)))}`;
  const lo = (i: number) => `That leaves out the ${l[i]} ${COL4[i]} ${O}.`;
  if (mode === "sum") return numQ(level, `${q()}. How many ${O} does ${N} have in all?`, s, shuffled(rnd, [[s - l[3], lo(3)], [s - l[0], lo(0)], [s + 10, `${E(...l)} = ${s}, not ${s + 10}.`], [s - 10, `${E(...l)} = ${s}, not ${s - 10}: the ones make ${onesOf(l)}.`], [s + 1, `${E(...l)} = ${s}, not ${s + 1}.`]]), `${s}. ${E(...l)} = ${s}.`, {}, 100);
  if (mode === "sent") { const R = `${E(...l)} = ${s}`; return textQ(level, `${q()}. Which addition sentence tells the story?`, R, shuffled(rnd, [[`${E(...l.slice(0, 3))} = ${s - l[3]}`, lo(3)], [`${E(...l)} = ${s - 10}`, `${E(...l)} = ${s}, not ${s - 10}.`], [`${E(...l)} = ${s + 1}`, `${E(...l)} = ${s}, not ${s + 1}.`], [`${E(...l.map((v, i) => (i === 1 ? v + 10 : v)))} = ${s + 10}`, `There are ${l[1]} blue ${O}, not ${l[1] + 10}.`]]), `${R}. Add the four colours.`); }
  if (mode === "miss") { const y = l[j], known = s - y; return numQ(level, `${q(j)}, ${s} ${O} in all. How many ${COL4[j]} ${O} does ${N} have?`, y, shuffled(rnd, [[known, `${known} is all the others together; take it away from ${s}.`], [y + 10, `${known} + ${y + 10} = ${s + 10}, not ${s}.`], [y - 10, `${known} + ${y - 10} = ${s - 10}, not ${s}.`], [y + 1, `${known} + ${y + 1} = ${s + 1}, not ${s}.`], [s, `${s} is all of them; the ${COL4[j]} ones are part of it.`]] as [number, string][]).filter(([x]) => x > 0), `${y}. The others make ${E(...l.filter((_, i) => i !== j))} = ${known}, and ${known} + ${y} = ${s}.`, {}, 100); }
  const n = s - k;
  return numQ(level, `${q()}. ${N} gives ${k} ${O} to ${P}. How many ${O} does ${N} have now?`, n, shuffled(rnd, [[s, `That is before ${N} gives ${k} away: take ${k} away.`], [n + 10, `${s} ${M} ${k} = ${n}, not ${n + 10}.`], [n - 10, `${s} ${M} ${k} = ${n}, not ${n - 10}.`], [n + 1, `${s} ${M} ${k} = ${n}, not ${n + 1}.`]]), `${n}. Two steps: ${E(...l)} = ${s}, then ${s} ${M} ${k} = ${n}.`, {}, 100);
}
/** "Ana reads 12 pages on Monday, 23 on Tuesday, 15 on Wednesday and 21 on Thursday. How many pages does Ana read in all?" */
function fourDays(rnd: Rnd, level: Level, l: number[]): Question {
  const N = pick(rnd, NAMES), s = total(l);
  return numQ(level, `${N} reads ${l[0]} pages on Monday, ${l[1]} on Tuesday, ${l[2]} on Wednesday and ${l[3]} on Thursday. How many pages does ${N} read in all?`, s, shuffled(rnd, [
    [s - l[3], `That leaves out Thursday's ${l[3]} pages.`], [s - l[0], `That leaves out Monday's ${l[0]} pages.`], [s - 10, `The ones make ${onesOf(l)}: ${E(...l)} = ${s}.`], [s + 10, `${E(...l)} = ${s}, not ${s + 10}.`], [s + 1, `${E(...l)} = ${s}, not ${s + 1}.`]]), `${s}. Add the four days: ${E(...l)} = ${s}.`, {}, 100);
}
/** "Ana has 24 stamps. Ben has 15 more stamps than Ana. Cal has 12 more stamps than Ben. How many stamps does Cal have?" */
function chain3(rnd: Rnd, level: Level, x: number, y: number, z: number): Question {
  const [N, P, Q] = shuffled(rnd, NAMES), O = pick(rnd, OBJ)[1], s = x + y + z;
  return numQ(level, `${N} has ${x} ${O}. ${P} has ${y} more ${O} than ${N}. ${Q} has ${z} more ${O} than ${P}. How many ${O} does ${Q} have?`, s, shuffled(rnd, [
    [x + y, `${x + y} is how many ${P} has; ${Q} has ${z} more.`], [x + z, `${Q} has ${z} more than ${P}, not than ${N}: ${P} has ${x + y}.`], [y + z, `Start from ${N}'s ${x}: ${x} + ${y} + ${z}.`], [s - 10, `${x} + ${y} + ${z} = ${s}, not ${s - 10}.`], [s + 10, `${x} + ${y} + ${z} = ${s}, not ${s + 10}.`]]),
  `${s}. Two steps: ${P} has ${x} + ${y} = ${x + y}, and ${Q} has ${x + y} + ${z} = ${s}.`, {}, 100);
}
/** "Ana has 24 and 31 marbles in two bags. Ben has 18, 12 and 25. Who has more marbles, and how many more?" */
function cmpBags(rnd: Rnd, level: Level, a: number[], b: number[]): Question {
  const [N, P] = shuffled(rnd, NAMES), O = pick(rnd, OBJ)[1], x = total(a), y = total(b), k = Math.abs(x - y), who = x > y ? N : P, oth = x > y ? P : N, R = (w: string, v: number) => `${w}, ${v} more`;
  const B = ["", "one", "two", "three", "four"], said = `${N}: ${E(...a)} = ${x}. ${P}: ${E(...b)} = ${y}.`;
  return textQ(level, `${N} has ${listW(a)} ${O} in ${B[a.length]} bags. ${P} has ${listW(b)}. Who has more ${O}, and how many more?`, R(who, k), shuffled(rnd, [
    [R(oth, k), `${said} ${who} has more.`], [R(who, k + 10), `${said} ${Math.max(x, y)} ${M} ${Math.min(x, y)} = ${k}.`], ["They have the same number", said], [R(who, k + 1), `${said} ${Math.max(x, y)} ${M} ${Math.min(x, y)} = ${k}.`]]),
  `${R(who, k)}. ${said} ${Math.max(x, y)} ${M} ${Math.min(x, y)} = ${k}.`);
}
/** "A jar holds 100 marbles. Mei has put 37 marbles in it. How many more marbles fit in the jar?" */
function jar100(rnd: Rnd, level: Level, a: number): Question {
  const N = pick(rnd, NAMES), O = pick(rnd, OBJ)[1], n = 100 - a, both = Number(`${10 - dT(a)}${10 - dO(a)}`);
  return numQ(level, `A jar holds 100 ${O}. ${N} has put ${a} ${O} in it. How many more ${O} fit in the jar?`, n, shuffled(rnd, [
    ...(both !== n && both < 100 ? [[both, `${a} + ${both} = ${a + both}, not 100: the ones make a new ten.`]] : []), [99 - a, `${a} + ${99 - a} = 99, not 100.`], [n + 10, `${a} + ${n + 10} = 110, not 100.`], [n - 10, `${a} + ${n - 10} = 90, not 100.`], [n + 1, `${a} + ${n + 1} = 101, not 100.`]] as [number, string][]),
  `${n}. Count up from ${a} to 100: ${a} + ${n} = 100.`, {}, 100);
}
/** The addition sentence of a story (its parts, then the whole), among wrong ones. */
function addSent(rnd: Rnd, level: Level, kind: Kind, x: number, y: number, z: number, question: string, writer = false): Question {
  const st = story(rnd, kind, x, y, z), n = solve(st.eq), parts = kind === "inAll" ? [x, x, y] : kind === "three" ? [x, y, z] : [x, y], R = `${E(...parts)} = ${n}`, w = pick(rnd, NAMES.filter((v) => !st.q.includes(v)));
  const ten = onesOf(parts) >= 10, pre = writer ? ` ${w} writes ${x} ${M} ${y} = ${x - y}.` : "";
  const cands: [string, string][] = shuffled(rnd, [
    [`${E(...parts)} = ${n - 10}`, `${ten ? "The ones make a new ten: " : ""}${E(...parts)} = ${n}, not ${n - 10}.`], [`${E(...parts)} = ${n + 10}`, `${E(...parts)} = ${n}, not ${n + 10}.`], [`${E(...parts)} = ${n + 1}`, `${E(...parts)} = ${n}, not ${n + 1}.`],
    ...(kind === "inAll" ? [[`${x} + ${y} = ${x + y}`, `${x + y} is only how many one of them has; add the other's ${x} too.`]] : []) as [string, string][],
    ...(kind === "three" ? [[`${x} + ${y} = ${x + y}`, `That leaves out the ${z}.`]] : []) as [string, string][],
    ...(kind !== "inAll" && kind !== "three" ? [[`${n} ${M} ${y} = ${x}`, "That is a subtraction sentence; the question asks for an addition sentence."]] : []) as [string, string][],
  ]);
  return textQ(level, `${st.q}${pre} ${question}`, R, cands, `${R}. ${st.how}${E(...parts)} = ${n}.`);
}
/** "Which bar diagram shows the story?" with two-digit numbers. */
function barPick4(rnd: Rnd, level: Level, kind: Kind, x: number, y: number): Question {
  const st = story(rnd, kind, x, y), p = st.pic, opts: Opt[] = [];
  const say = (c: CountPic) => (c.kind === "bar" ? `${c.parts.map((v, j) => (j === c.ask ? "?" : v)).join(" and ")} make ${c.ask === -1 ? "?" : total(c.parts)}` : c.kind === "barCmp" ? `${c.names[0]} ${c.ask === "big" ? "?" : c.big}, ${c.names[1]} ${c.ask === "small" ? "?" : c.small}, ${c.ask === "diff" ? "? more" : `${c.big - c.small} more`}` : "");
  opts.push({ label: say(p), pic: p, ok: true, why: "It shows the numbers of the story and puts the question mark on what the story asks." });
  const alt: CountPic[] = p.kind === "bar" ? [{ kind: "bar", parts: [p.parts[0], p.parts[1]], ask: 1 }, { kind: "bar", parts: [p.parts[0] + 10, p.parts[1]], ask: -1 }, { kind: "bar", parts: [p.parts[1], Math.abs(p.parts[0] - p.parts[1]) || 1], ask: 0 }]
    : p.kind === "barCmp" ? [{ ...p, ask: "diff", big: p.big + p.small }, { ...p, names: [p.names[1], p.names[0]], ask: "small" }, { ...p, small: p.small + 10, big: p.big + 10 }] : [];
  for (const c of alt) { const l = say(c); if (!opts.some((o) => o.label === l)) opts.push({ label: l, pic: c, ok: false, why: c.kind === "bar" && p.kind === "bar" && total(c.parts) !== total(p.parts) ? `Its numbers do not fit the story: the whole is ${total(p.parts)}.` : "It does not show the story: check the numbers, who has more and what is asked." }); }
  return pickOne(rnd, level, `${st.q} Which bar diagram shows the story?`, opts);
}
/** "Which equation can you use to solve the story?" with two-digit numbers. */
function storyEq4(rnd: Rnd, level: Level, kind: Kind, x: number, y: number): Question {
  const st = story(rnd, kind, x, y), n = solve(st.eq), [p, q] = (st.q.match(/\d+/g) ?? []).map(Number);
  const forms = [`${p} + ${q} = ___`, `${q} + ${p} = ___`, `${p} ${M} ${q} = ___`, `${q} ${M} ${p} = ___`, `${p} + ___ = ${q}`, `___ ${M} ${p} = ${q}`, `${q} + ___ = ${p}`, `___ + ${p} = ${q}`, `${p} ${M} ___ = ${q}`, `${q} ${M} ___ = ${p}`, `___ ${M} ${q} = ${p}`];
  const ok = (e: string) => [...e.matchAll(/(\d+) − (\d+)/g)].every((m) => Number(m[1]) > Number(m[2]));
  const wrong = shuffled(rnd, forms.filter((e) => e !== st.eq && ok(e) && !holds(fillIn(e, n)) && solveN(e) !== null)).map((e) => [e, `With this equation the answer would be ${solveN(e)}, and that does not fit the story. ${cap(st.how.trim().replace(/:$/, "."))}`]);
  return textQ(level, `${st.q} Which equation can you use to solve the story?`, st.eq, wrong, `${st.eq}. ${st.how}${checked(fillIn(st.eq, n))}`);
}

const T4 = {
  modOne: (rnd: Rnd): Question[] => six((i, level) => {
    switch (i) {
      case 0: { const [a, b] = twoOne(rnd, [20, 60], false); return blkLeft(rnd, level, a, b); }
      case 1: { const [a, b] = twoOne(rnd, [20, 60], false); return rodsCubes(rnd, level, a, b); }
      case 2: return needTrade(rnd, level, false, true, [30, 80]);
      case 3: { const [a, b] = twoOne(rnd, [40, 80], false); return blkMiss(rnd, level, a, b); }
      case 4: { const [a, b] = twoOne(rnd, [50, 99], false); return blkNext(rnd, level, a, b); }
      default: { for (;;) { const p = twoOne(rnd, [50, 99], false), q = twoOne(rnd, [50, 99], false), d = Math.abs(p[0] + p[1] - q[0] - q[1]); if (d >= 2 && d <= 9) return cmpModels(rnd, level, p, q); } }
    }
  }),
  modTwo: (rnd: Rnd): Question[] => six((i, level) => {
    switch (i) {
      case 0: { const [a, b] = twoB(rnd, [30, 60], false); return blkLeft(rnd, level, a, b); }
      case 1: { const [a, b] = twoB(rnd, [30, 60], false); return rodsCubes(rnd, level, a, b); }
      case 2: return needTrade(rnd, level, false, false, [40, 90]);
      case 3: { const [a, b] = twoB(rnd, [50, 90], false); return blkMiss(rnd, level, a, b); }
      case 4: { const [a, b] = twoB(rnd, [60, 99], false); return blkNext(rnd, level, a, b); }
      default: { for (;;) { const p = twoB(rnd, [60, 99], false), q = twoB(rnd, [60, 99], false), d = Math.abs(p[0] + p[1] - q[0] - q[1]); if (d >= 2 && d <= 19) return cmpModels(rnd, level, p, q); } }
    }
  }),
  modOneR: (rnd: Rnd): Question[] => six((i, level) => {
    switch (i) {
      case 0: { const [a, b] = twoOne(rnd, [20, 60], true); return blkLeft(rnd, level, a, b); }
      case 1: { const [a, b] = twoOne(rnd, [20, 60], true); return rodsCubes(rnd, level, a, b); }
      case 2: return needTrade(rnd, level, true, true, [30, 80]);
      case 3: { const [a, b] = twoOne(rnd, [40, 80], true); return blkMiss(rnd, level, a, b); }
      case 4: { const [a, b] = twoOne(rnd, [50, 99], true); return tradeErr(rnd, level, a, b); }
      default: { for (;;) { const p = twoOne(rnd, [50, 99], true), q = twoOne(rnd, [50, 99], true), d = Math.abs(p[0] + p[1] - q[0] - q[1]); if (d >= 2 && d <= 9) return cmpModels(rnd, level, p, q); } }
    }
  }),
  modTwoR: (rnd: Rnd): Question[] => six((i, level) => {
    switch (i) {
      case 0: { const [a, b] = twoB(rnd, [30, 65], true); return rodsCubes(rnd, level, a, b); }
      case 1: { const [a, b] = twoB(rnd, [30, 65], true); return blkLeft(rnd, level, a, b); }
      case 2: return needTrade(rnd, level, true, false, [40, 90]);
      case 3: { const [a, b] = twoB(rnd, [50, 90], true); return blkNext(rnd, level, a, b); }
      case 4: { const [a, b] = twoB(rnd, [60, 99], true); return tradeErr(rnd, level, a, b); }
      default: { const [a, b] = twoB(rnd, [60, 99], true); return blkMiss(rnd, level, a, b); }
    }
  }),
  pvNo: (rnd: Rnd): Question[] => six((i, level) => {
    switch (i) {
      case 0: return colSum(rnd, level, two(rnd, [30, 60], false));
      case 1: return partialQ(rnd, level, two(rnd, [30, 60], false), 2);
      case 2: return partialQ(rnd, level, two(rnd, [40, 80], false), int(rnd, 0, 1));
      case 3: { const [a, b] = two(rnd, [40, 80], false); return digitQ(rnd, level, a, b, pick(rnd, ["tens", "ones"] as const)); }
      case 4: { const [a, b] = two(rnd, [60, 99], false); return eqQ(rnd, level, `${a} + ${b} = ${10 * (dT(a) + dT(b))} + ___`, [[dO(a), `The ones of ${b} are missing too: ${dO(a)} + ${dO(b)}.`], [b, `${10 * (dT(a) + dT(b))} already holds the tens of both numbers; only the ones are missing.`]], `${10 * dT(a)} + ${10 * dT(b)} = ${10 * (dT(a) + dT(b))}, and the ones make ${dO(a)} + ${dO(b)}:`, "", {}, 100); }
      default: { const [a, b] = two(rnd, [60, 99], false); return missDigit(rnd, level, a, b, rnd() < 0.5); }
    }
  }),
  addNo: (rnd: Rnd): Question[] => six((i, level) => {
    switch (i) {
      case 0: { const [a, b] = two(rnd, [40, 70], false); return eqQ(rnd, level, `${a} + ${b} = ___`, [[a + dT(b) + dO(b), `${b} is ${10 * dT(b)} + ${dO(b)}: add ${tensW(dT(b))}, not ${onesW(dT(b))}.`]], `${a} + ${10 * dT(b)} = ${a + 10 * dT(b)}, then + ${dO(b)}:`, "Add in your head:", {}, 100); }
      case 1: return colSum(rnd, level, two(rnd, [50, 80], false));
      case 2: { const [a, b] = two(rnd, [55, 90], false); return stepWrong(rnd, level, a, b); }
      case 3: { const [a, b] = two(rnd, [55, 90], false); return missDigit(rnd, level, a, b, true); }
      case 4: { const [a, b] = two(rnd, [70, 99], false); return sameSum2(rnd, level, a, b); }
      default: { for (;;) { const [a, b] = two(rnd, [70, 99], false), c = int(rnd, 12, 88); if (c !== a && c !== b && a + b - c >= 11 && dO(c) && c > dO(a + b)) return eqQ(rnd, level, `${a} + ${b} = ___ + ${c}`, [[a + b + c, `Both sides must make ${a + b}: take ${c} away, do not add it.`], [a + b, `${a + b} + ${c} is more than ${a + b}.`]], `${a} + ${b} = ${a + b}, and ${a + b} ${M} ${c} = ${a + b - c}:`, "", {}, 100); } }
    }
  }),
  pvR: (rnd: Rnd): Question[] => six((i, level) => {
    switch (i) {
      case 0: return colSum(rnd, level, two(rnd, [40, 70], true));
      case 1: return partialQ(rnd, level, two(rnd, [40, 70], true), 2);
      case 2: return colCarry(rnd, level, two(rnd, [50, 85], true));
      case 3: { const [a, b] = two(rnd, [50, 85], true); return digitQ(rnd, level, a, b, pick(rnd, ["tens", "ones"] as const)); }
      case 4: { const [a, b] = two(rnd, [65, 99], true); return colErr(rnd, level, a, b); }
      default: { const [a, b] = two(rnd, [65, 99], true); return missDigit(rnd, level, a, b, rnd() < 0.5); }
    }
  }),
  addR: (rnd: Rnd): Question[] => six((i, level) => {
    switch (i) {
      case 0: { const [a, b] = two(rnd, [40, 70], true); return eqQ(rnd, level, `${a} + ${b} = ___`, [[a + b - 10, "The ones make a new ten:"]], `${a} + ${10 * dT(b)} = ${a + 10 * dT(b)}, then + ${dO(b)}:`, "Add in your head:", {}, 100); }
      case 1: return colSum(rnd, level, two(rnd, [60, 100], true));
      case 2: return partialQ(rnd, level, two(rnd, [55, 95], true), 1);
      case 3: { const [a, b] = two(rnd, [60, 99], true); return stepWrong(rnd, level, a, b); }
      case 4: return exact100(rnd, level);
      default: { for (;;) { const a = int(rnd, 21, 79); if (dO(a)) return to100(rnd, level, a); } }
    }
  }),
  add100: (rnd: Rnd): Question[] => six((i, level) => {
    switch (i) {
      case 0: { const [a, b] = two(rnd, [45, 75], true); return eqQ(rnd, level, `${a} + ${10 * dT(b)} + ${dO(b)} = ___`, [[a + 10 * dT(b), `That leaves out the ${dO(b)}.`], [a + b - 10, "The ones make a new ten:"]], `${a} + ${10 * dT(b)} = ${a + 10 * dT(b)}, then + ${dO(b)}:`, `Break apart ${b} to add ${a} + ${b}:`, {}, 100); }
      case 1: { for (;;) { const a = int(rnd, 21, 69); if (dO(a)) return jar100(rnd, level, a); } }
      case 2: { const [a, b] = two(rnd, [70, 100], true); return stepWrong(rnd, level, a, b); }
      case 3: { const [a, b] = two(rnd, [70, 99], true); return eqQ(rnd, level, `${a} + ${b} = ${10 * (dT(a) + dT(b))} + ___`, [[dO(a) + dO(b) - 10, `The ones are ${dO(a)} + ${dO(b)} = ${dO(a) + dO(b)}: all of them go in the blank.`], [b, `${10 * (dT(a) + dT(b))} already holds the tens of both numbers.`]], `The ones make ${dO(a)} + ${dO(b)}:`, "", {}, 100); }
      case 4: { for (;;) { const a = int(rnd, 21, 89), b = 100 - a; if (dO(a) && dT(b)) return missDigit(rnd, level, a, b, rnd() < 0.5); } }
      default: return exact100(rnd, level);
    }
  }),
  complete: (rnd: Rnd): Question[] => six((i, level) => {
    switch (i) {
      case 0: { const [a, b] = two(rnd, [45, 80], true); return eqQ(rnd, level, `${a} + ___ = ${a + b}`, [[2 * a + b, `Adding goes past ${a + b}: count up from ${a} instead.`]], `Count up from ${a} to ${a + b}:`, "", {}, 100); }
      case 1: { const [a, b] = two(rnd, [45, 75], true); return eqQ(rnd, level, `___ + ${b} = ${a + b}`, [[a + 10, `${a + 10} + ${b} = ${a + b + 10}: the ones made a new ten, so the tens of the blank are one fewer.`]], `${a + b} ${M} ${b} = ${a}:`, "", {}, 100); }
      case 2: { for (;;) { const [a, b] = two(rnd, [55, 85], true), c = int(rnd, 12, 88); if (c !== a && c !== b && a + b - c >= 11 && dO(c)) return eqQ(rnd, level, `${a} + ${b} = ___ + ${c}`, [[a + b + c, `Both sides must make ${a + b}: take ${c} away, do not add it.`], [a + b, `${a + b} + ${c} is more than ${a + b}.`]], `${a} + ${b} = ${a + b}, and ${a + b} ${M} ${c} = ${a + b - c}:`, "", {}, 100); } }
      case 3: { const [a, b, c] = many2(rnd, 3, 11, 45, [55, 85]), s = a + b + c; return eqQ(rnd, level, `${a} + ___ + ${c} = ${s}`, [[s - a, `That leaves out the ${c}.`], [s - c, `That leaves out the ${a}.`]], `${a} + ${c} = ${a + c}, and ${s} ${M} ${a + c} = ${b}:`, "", {}, 100); }
      case 4: { for (;;) { const [a, b] = two(rnd, [65, 99], true), c = int(rnd, 11, 40), d = int(rnd, 11, 40), r = a + b - c - d; if (r >= 2 && dO(c) && dO(d) && c !== d) return eqQ(rnd, level, `${a} + ${b} = ${c} + ${d} + ___`, [[a + b - c, `That leaves out the ${d}.`], [a + b - d, `That leaves out the ${c}.`]], `${a} + ${b} = ${a + b}, ${c} + ${d} = ${c + d}, and ${a + b} ${M} ${c + d} = ${r}:`, "", {}, 100); } }
      default: { for (;;) { const x = int(rnd, 12, 39), c = int(rnd, 12, 40), s = 2 * x + c; if (s <= 99 && dO(c) && dO(x) && c !== x) return eqQ(rnd, level, `___ + ___ + ${c} = ${s}`, [[s - c, `The two blanks together make ${s - c}; each one is half of it.`], [x + 10, `Each blank is ${x}: ${x + 10} is 10 too many for each.`]], `${s} ${M} ${c} = ${s - c}, and ${x} + ${x} = ${s - c}:`, "Both blanks are the same number.", {}, 100); } }
    }
  }),
  three: (rnd: Rnd): Question[] => six((i, level) => {
    const ten3 = (r: [number, number]) => { for (;;) { const l = many2(rnd, 3, 11, 45, r); if ([[0, 1], [0, 2], [1, 2]].filter(([x, y]) => dO(l[x]) + dO(l[y]) === 10).length === 1) return l; } };
    switch (i) {
      case 0: return colSum(rnd, level, many2(rnd, 3, 11, 35, [45, 75], 1));
      case 1: return pairTen3(rnd, level, ten3([45, 80]));
      case 2: return colCarry(rnd, level, many2(rnd, 3, 11, 35, [50, 85], pick(rnd, [1, 2])));
      case 3: return partialQ(rnd, level, many2(rnd, 3, 11, 35, [50, 85], 1), int(rnd, 0, 2));
      case 4: return notSame1(rnd, level, many2(rnd, 3, 12, 40, [60, 95]));
      default: return carryErr(rnd, level, many2(rnd, 3, 11, 40, [65, 99], 2));
    }
  }),
  four: (rnd: Rnd): Question[] => six((i, level) => {
    const pairs = () => { for (;;) { const l = many2(rnd, 4, 11, 30, [60, 99]), W = [[[0, 1], [2, 3]], [[0, 2], [1, 3]], [[0, 3], [1, 2]]]; if (W.filter((w) => w.every(([x, y]) => dO(l[x]) + dO(l[y]) === 10)).length === 1) return l; } };
    switch (i) {
      case 0: return colSum(rnd, level, many2(rnd, 4, 11, 25, [50, 80], 1));
      case 1: return pairTen4(rnd, level, pairs());
      case 2: return colCarry(rnd, level, many2(rnd, 4, 11, 25, [60, 90], 2));
      case 3: return partialQ(rnd, level, many2(rnd, 4, 11, 25, [60, 90]), int(rnd, 0, 2));
      case 4: { const [a, b, c, d] = many2(rnd, 4, 11, 30, [65, 99]), s = a + b + c + d; return eqQ(rnd, level, `${a} + ${b} + ___ + ${d} = ${s}`, [[s - a - b, `That leaves out the ${d}.`], [s - d, `That leaves out the ${a} and the ${b}.`]], `${a} + ${b} + ${d} = ${a + b + d}, and ${s} ${M} ${a + b + d} = ${c}:`, "", {}, 100); }
      default: return carryErr(rnd, level, many2(rnd, 4, 11, 30, [70, 99], 2));
    }
  }),
  word3: (rnd: Rnd): Question[] => six((i, level) => {
    switch (i) {
      case 0: { const [x, y, z] = many2(rnd, 3, 11, 35, [45, 75]); return story3(rnd, level, "three", x, y, z, false); }
      case 1: return threeStory(rnd, level, many2(rnd, 3, 11, 35, [45, 80]), false);
      case 2: return threeStory(rnd, level, many2(rnd, 3, 11, 35, [55, 85]), true);
      case 3: return threeMiss(rnd, level, many2(rnd, 3, 11, 35, [55, 85]));
      case 4: { const [x, y, z] = many2(rnd, 3, 11, 35, [65, 99]); return chain3(rnd, level, x, y, z); }
      default: { for (;;) { const a = many2(rnd, 3, 11, 35, [60, 99]), b = many2(rnd, 3, 11, 35, [60, 99]), d = Math.abs(total(a) - total(b)); if (d >= 2 && d <= 15) return cmpBags(rnd, level, a, b); } }
    }
  }),
  word4: (rnd: Rnd): Question[] => six((i, level) => {
    switch (i) {
      case 0: return fourDays(rnd, level, many2(rnd, 4, 11, 25, [50, 80]));
      case 1: return colour4(rnd, level, many2(rnd, 4, 11, 25, [50, 85]), "sum");
      case 2: return colour4(rnd, level, many2(rnd, 4, 11, 25, [60, 90]), "sent");
      case 3: return colour4(rnd, level, many2(rnd, 4, 11, 25, [60, 90]), "miss");
      case 4: { const l = many2(rnd, 4, 11, 25, [70, 99]); return colour4(rnd, level, l, "give", int(rnd, 11, Math.min(39, total(l) - 11))); }
      default: { for (;;) { const a = many2(rnd, 2, 21, 48, [60, 99]), b = many2(rnd, 4, 11, 25, [60, 99]), d = Math.abs(total(a) - total(b)); if (d >= 2 && d <= 15) return cmpBags(rnd, level, a, b); } }
    }
  }),
  sent: (rnd: Rnd): Question[] => six((i, level) => {
    switch (i) {
      case 0: { const [a, b] = two(rnd, [45, 75], true); return addSent(rnd, level, "together", a, b, 0, "Which addition sentence tells the story?"); }
      case 1: { const [a, b] = two(rnd, [50, 80], true); return picSent(rnd, level, "bar diagram", [a, b], { kind: "bar", parts: [a, b], ask: -1 }, [[1, 10], [0, -10]]); }
      case 2: { const [a, b] = two(rnd, [55, 85], true); return addSent(rnd, level, "startTake", a, b, 0, "Which addition sentence tells the story?"); }
      case 3: { const [a, b] = two(rnd, [60, 90], true); return addSent(rnd, level, "moreBig", Math.max(a, b), Math.min(a, b), 0, "Which addition sentence is right?", true); }
      case 4: { for (;;) { const x = int(rnd, 21, 38), y = int(rnd, 11, 29); if (x !== y && 2 * x + y <= 99 && dO(x) && dO(y)) return addSent(rnd, level, "inAll", x, y, 0, "Which addition sentence shows how many they have in all?"); } }
      default: { const [x, y, z] = many2(rnd, 3, 11, 35, [65, 99]); return addSent(rnd, level, "three", x, y, z, "Which addition sentence tells the story?"); }
    }
  }),
  model: (rnd: Rnd): Question[] => six((i, level) => {
    switch (i) {
      case 0: { const [a, b] = two(rnd, [40, 70], true); return story3(rnd, level, "together", a, b, 0, true); }
      case 1: { const [a, b] = two(rnd, [40, 75], true); return barPick4(rnd, level, "addTo", a, b); }
      case 2: { const [a, b] = two(rnd, [55, 85], true); return story3(rnd, level, "moreBig", a, b, 0, true); }
      case 3: { const [a, b] = two(rnd, [55, 85], true); return story3(rnd, level, "startTake", a, b, 0, true); }
      case 4: { const [x, y, z] = many2(rnd, 3, 11, 35, [65, 99]); return { ...story3(rnd, level, "three", x, y, z, false), pic: { kind: "bar", parts: [x, y, z], ask: -1 } }; }
      default: { const [a, b] = two(rnd, [65, 99], true); return barPick4(rnd, level, "moreBig", a, b); }
    }
  }),
  situ: (rnd: Rnd): Question[] => six((i, level) => {
    switch (i) {
      case 0: { const [a, b] = two(rnd, [40, 70], true); return story3(rnd, level, "addTo", a, b, 0, false); }
      case 1: { const [a, b] = two(rnd, [45, 75], true); return story3(rnd, level, "startTake", a, b, 0, false); }
      case 2: { const [a, b] = two(rnd, [55, 85], true); return story3(rnd, level, "moreBig", a, b, 0, false); }
      case 3: { for (;;) { const x = int(rnd, 21, 38), y = int(rnd, 11, 29); if (x !== y && 2 * x + y <= 99 && 2 * x + y >= 60 && dO(x) && dO(y)) return story3(rnd, level, "inAll", x, y, 0, false); } }
      case 4: { const [x, y, z] = many2(rnd, 3, 11, 35, [65, 99]); return chain3(rnd, level, x, y, z); }
      default: { const [a, b] = two(rnd, [65, 99], true); return storyEq4(rnd, level, pick(rnd, ["together", "addTo", "moreBig", "startTake"] as Kind[]), a, b); }
    }
  }),
};

// ---- Topic 4 introductions (examples use doubles such as 46 + 46, or numbers past 99, so they never answer a question) ----
const BLOCKS4: IntroPart = { heading: "Rods and cubes", text: "A rod is a ten and a cube is a one. To add with blocks, put the rods together and the cubes together. A one-digit number is cubes only, never rods." };
const NOTRADE4: IntroPart = { heading: "Is there a trade?", text: "Add only the ones first. If they make 9 or fewer, there is no trade: the rods stay as they are. If they make 10 or more, trade 10 cubes for 1 new rod." };
const COUNTUP4: IntroPart = { heading: "What was added?", text: "To find the number that was added, count up from the start to what there is now: the rods, then the cubes. To compare two sums, find each one, then take the smaller from the bigger." };
const NEXTROD4: IntroPart = { heading: "The next rod", text: "After the blocks are put together and traded, count the single cubes. The next rod needs 10 cubes: find what is missing to make 10." };
const TRADE4: IntroPart = { heading: "Trade 10 cubes", text: "9 rods and 12 cubes is not 912: 12 cubes are 1 ten and 2 ones. Trade 10 cubes for 1 rod: 10 rods and 2 cubes. Always trade before you write the number." };
const COLUMN4: IntroPart = { heading: "Column addition", text: "Write the numbers one under another, ones under ones and tens under tens. Add the ones first. If they make 10 or more, write the ones digit under the ones and the new tens over the tens. Then add the tens and the new tens." };
const PARTIAL4: IntroPart = { heading: "Partial sums", text: "Add the tens: 46 + 46 has 40 and 40, which make 80. Add the ones: 6 and 6 make 12. Then add the two partial sums: 80 and 12 make 92." };
const DIGITS4: IntroPart = { heading: "Digits", text: "The tens digit is on the left, the ones digit on the right. When the ones make a new ten, the tens digit of the sum is one more. A missing digit: try the digit that makes the ones right, then check the tens." };
const MIST4: IntroPart = { heading: "Mistakes to check", text: "Forgetting the new ten makes a sum 10 too small; adding it twice makes it 10 too big. Writing all the ones under the ones gives a number far too big." };
const HEAD4: IntroPart = { heading: "In your head", text: "Break apart the second number into tens and ones: add the tens, then the ones. 46 + 46 is 46 and 40, which make 86, then 6 more: 92. Check each step." };
const TO1004: IntroPart = { heading: "Make 100", text: "Two numbers make 100 when their ones make 10 and their tens make 9 tens: the new ten makes 10 tens. Each digit made up to 10 gives 110, one ten too many." };
const COMPLETE4: IntroPart = { heading: "Complete the sentence", text: "Work out the side with no blank. Then find what makes the other side the same: count up, or take away what you know. Two blanks that are the same number: take away the rest, then halve." };
const THREE4: IntroPart = { heading: "Three or four numbers", text: "Add them in any order. Look for ones that make 10 and add those numbers first. In a column, the ones of three or four numbers can make 20 or more: then 2 new tens go over the tens, not 1." };
const WORD4: IntroPart = { heading: "Stories with many numbers", text: "Find every number the story gives and what it asks. In all means add them all. A missing part: the whole take away the others. Two steps: find the first answer, then use it. To compare, find each whole first." };
const SENT4: IntroPart = { heading: "Addition sentences", text: "Write the parts with + between them, then =, then the whole. A story where some are taken can still have an addition sentence: what is left and what was taken make what there was. Check that it is true." };
const MODEL4: IntroPart = { heading: "Bar diagrams", text: "The whole is the long bar on top; the parts are under it. To compare, the longer bar is the one who has more. The red question mark is what the story asks." };
const SITU4: IntroPart = { heading: "Addition situations", text: "Add when things are put together or more come, when you look for how many there were before some were taken, and when someone has some fewer than another: the other has more. An equation has a blank for what is asked." };
const CMP4: IntroPart = { heading: "Compare and balance", text: "Same sum: when one number gets some more and the other gets the same number fewer, the sum does not change. When both sides of = have numbers, work out the side you can; the blank makes the other side the same." };

const T4I = {
  modOne: [BLOCKS4, NOTRADE4, COUNTUP4, NEXTROD4],
  modTwo: [BLOCKS4, NOTRADE4, COUNTUP4, NEXTROD4],
  modOneR: [BLOCKS4, NOTRADE4, TRADE4, COUNTUP4],
  modTwoR: [NOTRADE4, TRADE4, COUNTUP4, NEXTROD4],
  pvNo: [COLUMN4, PARTIAL4, DIGITS4],
  addNo: [HEAD4, COLUMN4, DIGITS4, CMP4],
  pvR: [COLUMN4, PARTIAL4, DIGITS4, MIST4],
  addR: [HEAD4, COLUMN4, PARTIAL4, TO1004],
  add100: [HEAD4, TO1004, PARTIAL4, DIGITS4],
  complete: [COMPLETE4, ex("46 + ___ = 92: count up from 46 to 92, **46**.")],
  three: [THREE4, COLUMN4, PARTIAL4],
  four: [THREE4, COLUMN4, PARTIAL4, COMPLETE4],
  word3: [WORD4, ex("Bags of 46, 46 and 7: 46 + 46 = 92, and 7 more is **99**.")],
  word4: [WORD4, ex("Four days of 25 pages: two days make 50, and two more days make 50 again: **100** pages.")],
  sent: [SENT4, ex("46 kept and 46 taken: 46 + 46 = **92** were there.")],
  model: [MODEL4, SITU4],
  situ: [SITU4, WORD4, ex("46 left after 46 were taken: there were 46 + 46 = **92**.")],
};

/** The chapters of Topic 4, in course order. */
export const CHAPTERS: GkChapter[] = [
  C("4.1.1", T4I.modOne, T4.modOne),
  C("4.1.2", T4I.modTwo, T4.modTwo),
  C("4.2.1", T4I.modOneR, T4.modOneR),
  C("4.2.2", T4I.modTwoR, T4.modTwoR),
  C("4.3.1", T4I.pvNo, T4.pvNo),
  C("4.3.2", T4I.addNo, T4.addNo),
  C("4.4.1", T4I.pvR, T4.pvR),
  C("4.4.2", T4I.addR, T4.addR),
  C("4.5.1", T4I.add100, T4.add100),
  C("4.5.2", T4I.complete, T4.complete),
  C("4.6.1", T4I.three, T4.three),
  C("4.7.1", T4I.four, T4.four),
  C("4.8.1", T4I.word3, T4.word3),
  C("4.8.2", T4I.word4, T4.word4),
  C("4.9.1", T4I.sent, T4.sent),
  C("4.9.2", T4I.model, T4.model),
  C("4.9.3", T4I.situ, T4.situ),
];
