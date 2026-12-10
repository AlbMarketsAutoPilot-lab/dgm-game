// Math mode M9, Grade 2 Topic 6 (split from src/math/g2.ts, audit T2: one file per Topic).
// ==== Topic 6: Fluently Subtract Within 100. Grade 1 Topics 8, 11 and 16 already break a ten into 10 ones (2 tens and 17
// ones), take away tens with rods and subtract on the hundred chart; Grade 2 Topic 5 takes away on open number lines, by
// breaking apart a one-digit number, by counting on and with compensation. Topic 6 goes further (Common Core 2.NBT.B.5,
// 2.NBT.B.9, 2.OA.A.1): when a rod or a ten must be broken and why, blocks after the break (rods and cubes), what was
// crossed out, the mistakes children make (the small ones taken from the big ones, the broken ten kept or lost) named,
// column subtractions with the broken ten written over the tens, tens and ones taken away by place value, missing digits,
// partial differences (a two-digit number broken apart, stopping on a ten, and the wrong step), differences compared,
// missing numbers anywhere in a subtraction sentence, and one- and two-step stories with Grade 2's own sentences, solved
// with bar diagrams ====
import type { CountPic } from "../../render/art-count";
import { cap, ex, type GkChapter, int, NAMES, type Opt, pick, pickOne, type Rnd, shuffled, six } from "../gk";
import type { IntroPart, Level, Question } from "../course";
import { numQ, textQ } from "../g1";
import { C, checked, dO, dT, eqQ, ev, fillIn, holds, M, OBJ, offW, onesW, sides, solve, tensW, termsOf, total, trueQ } from "./shared";
import { stopsOf } from "./t03";
import { listW, RC, solveN } from "./t04";
import { subP, subP1 } from "./t05";

/** A column subtraction a − b; `trade`: the broken ten written over the first number (new tens, new ones). */
const colSub = (a: number, b: number, below: (number | "?")[] = ["?"], trade?: [number | "?", number | "?"]): CountPic => ({ kind: "col", nums: [a, b], below, op: "−", ...(trade ? { trade } : {}) });
/** Blocks for a − b, b crossed out; with `brk` one rod of a is shown broken into 10 single cubes. */
const blocksSub = (a: number, b: number, brk: boolean): CountPic => (brk ? { kind: "blocks", tens: dT(a) - 1, ones: dO(a), broke: 1, away: dT(b), awayOnes: dO(b) } : { kind: "blocks", tens: dT(a), ones: dO(a), away: dT(b), awayOnes: dO(b) });
/** What children get when they take the smaller ones from the bigger ones instead of breaking a ten. */
const rodsW = (k: number) => `${k} ${k === 1 ? "rod" : "rods"}`, cubesW = (k: number) => `${k} ${k === 1 ? "cube" : "cubes"}`;
const backW = (a: number, b: number) => 10 * (dT(a) - dT(b)) + Math.abs(dO(a) - dO(b));
const tO = (t: number, o: number) => `${tensW(t)} and ${onesW(o)}`;
/** a − k, k one-digit (2 to 9) and less than the ones of a: no ten is broken. */
function sub1(rnd: Rnd, [a0, a1]: [number, number], oLo = 3): [number, number] {
  for (;;) { const a = int(rnd, a0, a1), k = int(rnd, 2, 9); if (dO(a) >= oLo && k < dO(a)) return [a, k]; }
}
/** a − b, both two-digit, no ten broken: the ones of a more than the ones of b, at least 11 left. */
function sub2(rnd: Rnd, r: [number, number]): [number, number] { for (;;) { const [a, b] = subP(rnd, r, false); if (dO(a) > dO(b) && dT(a) > dT(b) + 1) return [a, b]; } }
/** a − b, both two-digit, a ten broken, at least 11 left. */
const sub2R = (rnd: Rnd, r: [number, number]): [number, number] => subP(rnd, r, true);

// ---- 6-1 and 6-2: blocks (rods are tens, cubes are ones); a rod broken into 10 cubes ----
/** "The blocks show 47 − 5. How many rods and cubes are left?" (or 68 − 23). */
function leftRC(rnd: Rnd, level: Level, a: number, b: number): Question {
  const n = a - b, t = dT(n), o = dO(n), R = RC(t, o), how = `${a} ${M} ${b} = ${n}: ${R}.`;
  const cands: [string, string][] = [
    ...(dT(b) ? [[RC(dT(a) - dT(b), dO(a)), `The ${dO(b)} crossed-out ${dO(b) === 1 ? "cube is" : "cubes are"} gone too: ${how}`], [RC(dT(a), o), `The ${dT(b)} crossed-out ${dT(b) === 1 ? "rod is" : "rods are"} gone too: ${how}`]] as [string, string][]
      : [[RC(dT(a), dO(a)), `That is before taking away: ${cubesW(b)} ${b === 1 ? "is" : "are"} crossed out. ${how}`], ...(t > 1 ? [[RC(t - 1, o), `Only cubes are crossed out; all ${rodsW(dT(a))} ${dT(a) === 1 ? "stays" : "stay"}. ${how}`]] : []), ...(dT(a) > b ? [[RC(dT(a) - b, dO(a)), `${cubesW(b)} ${b === 1 ? "is" : "are"} crossed out, not ${rodsW(b)}. ${how}`]] : [])] as [string, string][]),
    [RC(t, o + 1), `Count the cubes left again: ${how}`], [RC(t + 1, o), `Count the rods left again: ${how}`], ...(o > 1 ? [[RC(t, o - 1), `Count the cubes left again: ${how}`]] : []) as [string, string][]];
  return textQ(level, `The blocks show ${a} ${M} ${b}. How many rods and cubes are left?`, R, shuffled(rnd, cands).filter(([x]) => !/^0 rods| 0 cubes/.test(x)), `${R}. ${dT(b) ? `Cross out ${RC(dT(b), dO(b))}: ` : ""}${how}`, { pic: blocksSub(a, b, false) });
}
/** "Which number of cubes can you take away from 46 without breaking a rod?" */
function noBreakK(rnd: Rnd, level: Level, a: number): Question {
  const o = dO(a), k = int(rnd, 2, o), w = shuffled(rnd, Array.from({ length: 9 - o }, (_, j) => o + 1 + j));
  return numQ(level, `Which number of cubes can you take away from ${a} without breaking a rod?`, k, w.map((x) => [x, `${a} has only ${o} single cubes, and ${x} is more: a rod must be broken.`]), `${k}. ${a} has ${o} single cubes, enough to take ${k}: ${a} ${M} ${k} = ${a - k}.`, {}, 9);
}
/** "Mei has the blocks for 68. Mei crosses out some cubes. Now 6 rods and 3 cubes are left. How many cubes did Mei cross out?" (or rods and cubes: the number taken away). */
function crossedOut(rnd: Rnd, level: Level, a: number, b: number): Question {
  const who = pick(rnd, NAMES), n = a - b, two = b >= 10, how = `${a} ${M} ${n} = ${b}`;
  const cands: [number, string][] = [[n, `${n} is what is left; ${who} crossed out the rest: ${how}.`], [b + 1, `${n} + ${b + 1} = ${n + b + 1}, not ${a}.`], [b - 1, `${n} + ${b - 1} = ${n + b - 1}, not ${a}.`], ...(two ? [[b + 10, `${n} + ${b + 10} = ${n + b + 10}, not ${a}.`], [b - 10, `${n} + ${b - 10} = ${n + b - 10}, not ${a}.`], [10 * dO(b) + dT(b), `That swaps the rods and the cubes: ${how}.`]] : [[dO(a), `${dO(a)} is all the cubes at the start; ${dO(n)} are left.`], [dO(n), `${dO(n)} ${dO(n) === 1 ? "cube is" : "cubes are"} left; count the ones crossed out.`]]) as [number, string][]];
  return numQ(level, `${who} has the blocks for ${a}. ${who} crosses out some ${two ? "rods and cubes" : "cubes"}. Now ${RC(dT(n), dO(n))} are left. ${two ? `Which number did ${who} take away?` : `How many cubes did ${who} cross out?`}`, b, shuffled(rnd, cands).filter(([x]) => x > 0 && x !== b && (two || x < 10 || x === n)),
    `${b}. ${RC(dT(n), dO(n))} is ${n}, and ${how}.`, {}, 100);
}
/** "Which subtraction leaves 6 rods and 3 cubes?" */
function leavesRC(rnd: Rnd, level: Level, a: number, k: number): Question {
  const n = a - k, R = `${a} ${M} ${k}`, w = [`${a + 10} ${M} ${k}`, `${a - 10} ${M} ${k}`, `${a} ${M} ${k + 1}`, `${a} ${M} ${k - 1}`, `${a + 1} ${M} ${k}`, `${a - 1} ${M} ${k}`].filter((o) => { const [x, y] = termsOf(o); return x <= 99 && x >= 12 && y >= 1 && y <= 9 && ev(o) !== n; });
  return textQ(level, `Which subtraction leaves ${RC(dT(n), dO(n))}?`, R, shuffled(rnd, w).map((o) => [o, `${o} = ${ev(o)}, which is ${dO(ev(o)) ? RC(dT(ev(o)), dO(ev(o))) : `${rodsW(dT(ev(o)))} and no cubes`}.`]), `${R}. ${R} = ${n}: ${RC(dT(n), dO(n))}.`);
}
/** "The blocks show 87. Cross out 3 cubes, then 4 more cubes. How many are left?" */
function twoCross(rnd: Rnd, level: Level, a: number, k1: number, k2: number): Question {
  const n = a - k1 - k2;
  return numQ(level, `The blocks show ${a}. Cross out ${cubesW(k1)}, then ${k2} more cubes. How many are left?`, n, shuffled(rnd, [[a - k1, `That is only the first step; then ${k2} more go.`], [a - k1 + k2, `The ${k2} are crossed out too: take them away.`], [n - 10, `Only cubes are crossed out; the ${tensW(dT(a))} stay.`], [n + 1, `${a} ${M} ${k1} ${M} ${k2} = ${n}, not ${n + 1}.`], [n - 1, `${a} ${M} ${k1} ${M} ${k2} = ${n}, not ${n - 1}.`]]),
    `${n}. ${a} ${M} ${k1} = ${a - k1}, then ${a - k1} ${M} ${k2} = ${n}.`, { pic: { kind: "blocks", tens: dT(a), ones: dO(a) } }, 100);
}
/** "How many of these can you do without breaking a rod: 74 − 3, 74 − 5, 74 − 4 and 74 − 8?" */
function countNoBreak(rnd: Rnd, level: Level, a: number): Question {
  for (;;) {
    const ks = shuffled(rnd, [2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 4), ok = ks.filter((k) => k <= dO(a)), c = ok.length;
    if (c < 1 || c > 3) continue;
    const l = listW(ks.map((k) => `${a} ${M} ${k}`)), why = `${a} has ${dO(a)} single cubes: ${listW(ok)} ${c === 1 ? "is" : "are"} not more than ${dO(a)}.`;
    return numQ(level, `How many of these can you do without breaking a rod: ${l}?`, c, shuffled(rnd, [[4 - c, `That counts the ones that need a broken rod. ${why}`], [c + 1, why], [c - 1, why], [4, why], [0, why]] as [number, string][]).filter(([x]) => x !== c), `${c}. ${why}`, {}, 4);
  }
}
/** "Ana has the blocks for 52. To take away 7 cubes, Ana breaks 1 rod into 10 cubes. How many rods and cubes does Ana have now, before taking any away?" */
function brokeRC(rnd: Rnd, level: Level, a: number, b: number): Question {
  const who = pick(rnd, NAMES), t = dT(a) - 1, o = dO(a) + 10, R = RC(t, o), what = b >= 10 ? String(b) : `${cubesW(b)}`;
  return textQ(level, `${who} has the blocks for ${a}. To take away ${what}, ${who} breaks 1 rod into 10 cubes. How many rods and cubes does ${who} have now, before taking any away?`, R, shuffled(rnd, [
    [RC(t + 1, o), `The broken rod is not a rod any more: ${rodsW(t)} ${t === 1 ? "is" : "are"} left.`], [RC(t, dO(a)), `The broken rod became 10 cubes: ${dO(a)} + 10 = ${cubesW(o)}.`], [RC(t, 10), `The ${cubesW(dO(a))} ${dO(a) === 1 ? "is" : "are"} still there too: ${dO(a)} + 10 = ${cubesW(o)}.`], [RC(t + 1, dO(a)), "That is before breaking the rod."]]),
  `${R}. 1 rod becomes 10 cubes: ${rodsW(t)}, and ${dO(a)} + 10 = ${cubesW(o)}. It is still ${a}.`);
}
/** "The blocks show 52 − 7: a rod was broken into 10 cubes, and 7 cubes are crossed out. How many are left?" (or 63 − 27). */
function brokeLeft(rnd: Rnd, level: Level, a: number, b: number): Question {
  const n = a - b, ob = dO(b), oa = dO(a), what = b >= 10 ? RC(dT(b), ob) : `${cubesW(b)}`;
  return numQ(level, `The blocks show ${a} ${M} ${b}: a rod was broken into 10 cubes, and ${what} are crossed out. How many are left?`, n, shuffled(rnd, [
    [backW(a, b), `Take ${ob} from the ${cubesW(oa + 10)}, not ${oa} from ${ob}: ${oa + 10} ${M} ${ob} = ${dO(n)}.`], [n + 10, `The broken rod is cubes now: ${RC(dT(n), dO(n))} are left.`], [n - 10, `Only 1 rod was broken: ${RC(dT(n), dO(n))} are left.`], [n + 1, `${oa + 10} ${M} ${ob} = ${dO(n)}: ${n}, not ${n + 1}.`], [n - 1, `${oa + 10} ${M} ${ob} = ${dO(n)}: ${n}, not ${n - 1}.`]] as [number, string][]).filter(([x]) => x !== n && x > 0),
  `${n}. ${cubesW(oa + 10)} take away ${ob} leaves ${dO(n)}, and ${dT(n)} ${dT(n) === 1 ? "rod is" : "rods are"} left: ${n}.`, { pic: blocksSub(a, b, true) }, 100);
}
/** "Which subtraction needs a broken rod?" (or "no broken rod"): exactly one of the four. */
function needBreak(rnd: Rnd, level: Level, want: boolean, oneDigit: boolean, r: [number, number]): Question {
  const pr = (c: boolean): [number, number] => { for (;;) { const a = int(rnd, ...r), b = oneDigit ? int(rnd, 2, 9) : int(rnd, 12, a - 11); if (dO(a) && dO(b) && a - b >= 11 && dO(a) !== dO(b) && (dO(a) < dO(b)) === c) return [a, b]; } };
  const f = (p: number[]) => `${p[0]} ${M} ${p[1]}`, why = (p: number[]) => `${p[0]} has ${dO(p[0])} single ${dO(p[0]) === 1 ? "cube" : "cubes"} and ${p[1]} has ${dO(p[1])}: ${dO(p[0]) < dO(p[1]) ? "too few, so a rod is broken" : "enough, so no rod is broken"}.`;
  const R = pr(want), w: [string, string][] = [];
  while (w.length < 3) { const p = pr(!want); if (!w.some(([o]) => o === f(p))) w.push([f(p), why(p)]); }
  return textQ(level, `Which subtraction needs ${want ? "a" : "no"} broken rod?`, f(R), w, `${f(R)}. ${why(R)}`);
}
/** "After breaking a rod, Lea has 3 rods and 15 cubes. Lea crosses out 8 cubes. How many are left?" */
function afterBreak(rnd: Rnd, level: Level, a: number, k: number): Question {
  const who = pick(rnd, NAMES), t = dT(a) - 1, o = dO(a) + 10, n = a - k;
  return numQ(level, `After breaking a rod, ${who} has ${RC(t, o)}. ${who} crosses out ${cubesW(k)}. How many are left?`, n, shuffled(rnd, [[n + 10, `The rod was broken: ${rodsW(t)} ${t === 1 ? "is" : "are"} left, not ${t + 1}.`], [o - k, `The ${rodsW(t)} ${t === 1 ? "is" : "are"} still there: ${10 * t} + ${o - k} = ${n}.`], [n - 10, `${o} ${M} ${k} = ${cubesW(o - k)} and ${rodsW(t)}: ${n}.`], [n + 1, `${o} ${M} ${k} = ${o - k}, not ${o - k + 1}.`], [n - 1, `${o} ${M} ${k} = ${o - k}, not ${o - k - 1}.`]] as [number, string][]).filter(([x]) => x > 0 && x !== n),
    `${n}. ${o} ${M} ${k} = ${cubesW(o - k)}, and ${rodsW(t)}: ${n}.`, {}, 100);
}
/** "Tao takes 8 away from 63 and gets 65. What did Tao do?" (blocks or a column; one mistake, or none). */
function whatDid(rnd: Rnd, level: Level, a: number, b: number, col: boolean): Question {
  const who = pick(rnd, NAMES), n = a - b, oa = dO(a), ob = dO(b), u = col ? "ten" : "rod";
  const all: [string, number][] = [[`Took ${oa} from ${ob}, no ${u} broken`, backW(a, b)], [col ? "Broke a ten, then took one ten too many" : "Broke a rod, then lost its 10 cubes", n - 10], [col ? "Took away 1 one too few" : "Crossed out 1 cube too few", n + 1], [`Nothing: ${n} is right`, n]];
  const [ans, w] = pick(rnd, all);
  return textQ(level, `${who} takes ${b} away from ${a} and gets ${w}. What did ${who} do?`, ans, all.filter(([o]) => o !== ans).map(([o, v]) => [o, `That would give ${v}, not ${w}.`]),
    `${ans}. ${a} ${M} ${b} = ${n}: break a ${u}, then ${oa + 10} ${M} ${ob} = ${dO(n)}.`);
}
/** "Kai has the blocks for 72. Kai takes away 5 cubes, then 6 more cubes. How many are left?" (or 25, then 38 more). */
function twoTake(rnd: Rnd, level: Level, a: number, b: number, c: number): Question {
  const who = pick(rnd, NAMES), n = a - b - c, cb = b >= 10 ? "" : " cubes", cc = c >= 10 ? "" : " cubes";
  return numQ(level, `${who} has the blocks for ${a}. ${who} takes away ${b}${cb}, then ${c} more${cc}. How many are left?`, n, shuffled(rnd, [[a - b, `That is only the first step; then ${c} more go.`], [n + 10, `When a rod is broken, one rod fewer is left: ${a} ${M} ${b} = ${a - b}, then ${a - b} ${M} ${c} = ${n}.`], [n - 10, `${a} ${M} ${b} = ${a - b}, then ${a - b} ${M} ${c} = ${n}, not ${n - 10}.`], [n + 1, `${a - b} ${M} ${c} = ${n}, not ${n + 1}.`], [n - 1, `${a - b} ${M} ${c} = ${n}, not ${n - 1}.`]] as [number, string][]).filter(([x]) => x > 0),
    `${n}. ${a} ${M} ${b} = ${a - b}, then ${a - b} ${M} ${c} = ${n}.`, {}, 100);
}
/** "To take 23 away from 68 with blocks, what do you cross out?" */
function crossWhat(rnd: Rnd, level: Level, a: number, b: number): Question {
  const n = a - b, R = RC(dT(b), dO(b));
  return textQ(level, `To take ${b} away from ${a} with blocks, what do you cross out?`, R, shuffled(rnd, [...(dO(b) !== dT(b) ? [[RC(dO(b), dT(b)), `That swaps them: ${b} is ${tO(dT(b), dO(b))}.`]] : []), [RC(dT(n), dO(n)), `That is what is left: ${a} ${M} ${b} = ${n}.`], [RC(dT(a), dO(a)), `That is all the blocks for ${a}.`], [RC(dT(b) + 1, dO(b)), `${b} is ${tO(dT(b), dO(b))}: ${rodsW(dT(b))}.`], [RC(dT(b), dO(b) + 1), `${b} is ${tO(dT(b), dO(b))}: ${cubesW(dO(b))}.`]] as [string, string][]),
    `${R}. ${b} is ${tO(dT(b), dO(b))}: cross out ${RC(dT(b), dO(b))}.`);
}
/** "Ana's blocks show 87 − 25. Ben's blocks show 79 − 34. Whose blocks have more left, and how many more?" */
function cmpLeft(rnd: Rnd, level: Level, p: [number, number], q: [number, number]): Question {
  const [N, P] = shuffled(rnd, NAMES), x = p[0] - p[1], y = q[0] - q[1], k = Math.abs(x - y), who = x > y ? N : P, oth = x > y ? P : N, R = (w: string, v: number) => `${w}'s, ${v} more`;
  const said = `${N}'s leave ${p[0]} ${M} ${p[1]} = ${x} and ${P}'s leave ${q[0]} ${M} ${q[1]} = ${y}`;
  return textQ(level, `${N}'s blocks show ${p[0]} ${M} ${p[1]}. ${P}'s blocks show ${q[0]} ${M} ${q[1]}. Whose blocks have more left, and how many more?`, R(who, k), shuffled(rnd, [
    [R(oth, k), `${cap(said)}: ${who}'s have more.`], [R(who, k + 10), `${cap(said)}: ${Math.max(x, y)} ${M} ${Math.min(x, y)} = ${k}.`], ["The same number is left", `${cap(said)}.`], [R(who, k + 1), `${cap(said)}: ${Math.max(x, y)} ${M} ${Math.min(x, y)} = ${k}.`]]),
  `${R(who, k)}. ${cap(said)}: ${Math.max(x, y)} ${M} ${Math.min(x, y)} = ${k}.`);
}
/** "The blocks show 96. Cross out 3 rods and 4 cubes, then 2 more rods. How many are left?" */
function crossThen(rnd: Rnd, level: Level, a: number, b: number, j: number): Question {
  const n = a - b - 10 * j, R2 = `${j} more ${j === 1 ? "rod" : "rods"}`;
  return numQ(level, `The blocks show ${a}. Cross out ${RC(dT(b), dO(b))}, then ${R2}. How many are left?`, n, shuffled(rnd, [[a - b, `That is only the first step; then ${R2} go.`], [a - b - j, `Rods are tens: ${j} ${j === 1 ? "rod is" : "rods are"} ${10 * j}, not ${j}.`], [n + 10, `${a} ${M} ${b} = ${a - b}, then ${a - b} ${M} ${10 * j} = ${n}.`], [n - 10, `${a} ${M} ${b} = ${a - b}, then ${a - b} ${M} ${10 * j} = ${n}.`], [n + 1, `${a - b} ${M} ${10 * j} = ${n}, not ${n + 1}.`]] as [number, string][]).filter(([x]) => x > 0),
    `${n}. ${a} ${M} ${b} = ${a - b}, then ${a - b} ${M} ${10 * j} = ${n}.`, { pic: { kind: "blocks", tens: dT(a), ones: dO(a) } }, 100);
}
/** "To take 27 from 63 with blocks, Lea breaks 1 rod into 10 cubes. How many single cubes does Lea have then?" */
function cubesAfter(rnd: Rnd, level: Level, a: number, b: number): Question {
  const who = pick(rnd, NAMES), n = dO(a) + 10;
  return numQ(level, `To take ${b} from ${a} with blocks, ${who} breaks 1 rod into 10 cubes. How many single cubes does ${who} have then?`, n, shuffled(rnd, [[dO(a), `That is before breaking the rod: 10 more cubes come.`], [10, `The ${cubesW(dO(a))} ${dO(a) === 1 ? "is" : "are"} still there too: 10 + ${dO(a)} = ${n}.`], [n - dO(b), `That is after crossing out ${dO(b)}; the question asks before.`], [n + 1, `10 + ${dO(a)} = ${n}, not ${n + 1}.`], [n - 1, `10 + ${dO(a)} = ${n}, not ${n - 1}.`]] as [number, string][]).filter(([x]) => x > 0 && x !== n),
    `${n}. The ${cubesW(dO(a))} and the 10 cubes of the broken rod: ${dO(a)} + 10 = ${n}.`, {}, 100);
}
/** "Kai has 8 rods and 4 cubes. Kai gives away 3 rods and 9 cubes. How many rods and cubes does Kai have left?" */
function rodsLeftR(rnd: Rnd, level: Level, a: number, b: number): Question {
  const who = pick(rnd, NAMES), n = a - b, R = RC(dT(n), dO(n));
  return textQ(level, `${who} has ${RC(dT(a), dO(a))}. ${who} gives away ${RC(dT(b), dO(b))}. How many rods and cubes does ${who} have left?`, R, shuffled(rnd, [
    [RC(dT(a) - dT(b), dO(b) - dO(a)), `${cubesW(dO(a))} ${dO(a) === 1 ? "is" : "are"} fewer than ${dO(b)}: break a rod, do not take ${dO(a)} from ${dO(b)}.`], [RC(dT(n), dO(a) + 10), `After the break there are ${cubesW(dO(a) + 10)}; ${dO(b)} of them are given away.`], [RC(dT(n) + 1, dO(n)), `One rod was broken into cubes: ${rodsW(dT(n))} ${dT(n) === 1 ? "is" : "are"} left.`], [RC(dT(n), dO(n) + 1), `${dO(a) + 10} ${M} ${dO(b)} = ${cubesW(dO(n))}.`]].filter(([o]) => !/^0 rods| 0 cubes/.test(o)) as [string, string][]),
  `${R}. Break a rod: ${RC(dT(a) - 1, dO(a) + 10)}. Take away ${RC(dT(b), dO(b))}: ${R}, ${n}.`);
}

// ---- 6-3: one-digit numbers, partial differences ----
/** "Subtract the ones, then the tens. What number goes in the box?" (a column subtraction; with `trade` the broken ten is shown). */
function colBox(rnd: Rnd, level: Level, a: number, b: number, trade: boolean, hint: string): Question {
  const n = a - b, reg = dO(a) < dO(b), how = reg ? `Break a ten: ${dO(a) + 10} ${M} ${dO(b)} = ${onesW(dO(n))}, and ${dT(b) ? `${dT(a) - 1} ${M} ${dT(b)} = ${tensW(dT(n))}` : `${tensW(dT(n))} stay`}.` : `Ones: ${dO(a)} ${M} ${dO(b)} = ${dO(n)}. ${dT(b) ? `Tens: ${dT(a)} ${M} ${dT(b)} = ${dT(n)}` : `The ${tensW(dT(n))} stay`}.`;
  const first: [number, string][] = reg ? [[backW(a, b), `The ones on top are fewer: break a ten, do not take ${dO(a)} from ${dO(b)}.`], [n + 10, `A ten was broken: ${tensW(dT(a) - 1)} ${dT(a) - 1 === 1 ? "is" : "are"} left on top, not ${dT(a)}.`]]
    : dT(b) ? [[a + b, "Subtract, do not add."], [10 * dT(n) + dO(a), `Take away the ones too: ${dO(a)} ${M} ${dO(b)} = ${dO(n)}.`], [10 * dT(a) + dO(n), `Take away the tens too: ${dT(a)} ${M} ${dT(b)} = ${dT(n)}.`]] : [[a + b, "Subtract, do not add."], [a - 10 * b, `${b} is ${onesW(b)}, not ${tensW(b)}.`]];
  const cands: [number, string][] = [...first, ...shuffled(rnd, [[n - 10, how], [n + 1, how], [n - 1, how], ...(dO(n) && dO(n) !== dT(n) ? [[10 * dO(n) + dT(n), "The tens digit is on the left and the ones digit on the right."]] : [])] as [number, string][])];
  return numQ(level, `${hint}What number goes in the box?`, n, cands.filter(([x]) => x > 0 && x !== n), `${n}. ${how}`, { pic: colSub(a, b, ["?"], trade ? [dT(a) - 1, dO(a) + 10] : undefined) }, 200);
}
/** "Which digit is missing? 87 − 4 = 8?" (or "6? − 27 = 36", "63 − ?7 = 36"). */
function missDigitSub(rnd: Rnd, level: Level, a: number, b: number, where: "n1" | "a1" | "b10"): Question {
  const n = a - b, eq = where === "n1" ? `${a} ${M} ${b} = ${dT(n)}?` : where === "a1" ? `${dT(a)}? ${M} ${b} = ${n}` : `${a} ${M} ?${dO(b)} = ${n}`, d = where === "n1" ? dO(n) : where === "a1" ? dO(a) : dT(b);
  const naive = where === "n1" ? dO(a) + dO(b) : where === "a1" ? Math.abs(dO(n) - dO(b)) : Math.abs(dT(a) - dT(n));
  const told = (x: number) => eq.replace("?", String(x));
  const ds = [...new Set([naive, ...shuffled(rnd, [d + 1, d - 1, d + 2, d - 2, d + 3, d - 3])])].filter((x) => x >= 0 && x <= 9 && x !== d && !(where === "b10" && x === 0) && (where === "n1" || ev(told(x).split(" = ")[0]) > 0));
  return numQ(level, `Which digit is missing? ${eq}`, d, ds.map((x) => [x, `${told(x)} is not true: ${where === "n1" ? `${a} ${M} ${b} = ${n}` : `${told(x).split(" = ")[0]} = ${ev(told(x).split(" = ")[0])}, not ${n}`}.`]),
    `${d}. ${told(d)}.`, {}, 9);
}
/** "Which is the same as 87 − 4?" (the tens stay, the ones are taken). */
function sameAs6(rnd: Rnd, level: Level, a: number, k: number): Question {
  const T = 10 * dT(a), o = dO(a) - k, n = a - k, R = `${T} + ${o}`;
  const w = [`${T} + ${dO(a) + k}`, `${dT(a)} + ${o}`, `${T} + ${k}`, `${T - 10} + ${o}`, `${T} + ${dO(a)}`].filter((x) => ev(x) !== n && termsOf(x).every((v) => v > 0));
  return textQ(level, `Which is the same as ${a} ${M} ${k}?`, R, shuffled(rnd, w).map((x) => [x, `${x} = ${ev(x)}, but ${a} ${M} ${k} = ${n}: the ${tensW(dT(a))} stay, and ${dO(a)} ${M} ${k} = ${onesW(o)}.`]), `${R}. The ${tensW(dT(a))} stay, and ${dO(a)} ${M} ${k} = ${o}: ${T} + ${o} = ${n}.`);
}
/** "Mei takes the same one-digit number away from 58 and from 78. The first difference is 53. What is the second difference?" */
function sameK(rnd: Rnd, level: Level, a1: number, a2: number, k: number): Question {
  const who = pick(rnd, NAMES), d1 = a1 - k, n = a2 - k;
  return numQ(level, `${who} takes the same one-digit number away from ${a1} and from ${a2}. The first difference is ${d1}. What is the second difference?`, n, shuffled(rnd, [[d1, `The start numbers are different, so the differences are too: ${a2} is ${a2 - a1} more than ${a1}.`], [n + 10, `${a1} ${M} ${d1} = ${k}, so ${a2} ${M} ${k} = ${n}.`], [n - 10, `${a1} ${M} ${d1} = ${k}, so ${a2} ${M} ${k} = ${n}.`], [n + 1, `${a2} ${M} ${k} = ${n}, not ${n + 1}.`], [a2 - d1, `That is ${a2} ${M} ${d1}; the number taken is ${a1} ${M} ${d1} = ${k}.`]] as [number, string][]).filter(([x]) => x > 0 && x !== n),
    `${n}. The number taken is ${a1} ${M} ${d1} = ${k}, and ${a2} ${M} ${k} = ${n}: ${a2 - a1} more, like the start.`, {}, 100);
}
/** "Start at 99. Take away 4, then 3, then 2. Where do you end?" */
function chainK(rnd: Rnd, level: Level, a: number, ks: number[]): Question {
  const stops = stopsOf(a, ks.map((k) => -k)), n = stops[stops.length - 1], steps = ks.map((k, j) => `${stops[j]} ${M} ${k} = ${stops[j + 1]}`).join(", ");
  const reg = ks.some((k, j) => dO(stops[j]) < k);
  return numQ(level, `Start at ${a}. Take away ${ks.join(", then ")}. Where do you end?`, n, shuffled(rnd, [[stops[1], `That is only the first step: ${steps}.`], [stops[ks.length - 1], `That leaves out the last step: ${steps}.`], [reg ? n + 10 : n - 10, reg ? `Break a ten when the ones are too few: ${steps}.` : `No ten is taken away: ${steps}.`], [n + 1, `${steps}.`], [n - 1, `${steps}.`]] as [number, string][]).filter(([x]) => x > 0 && x !== n),
    `${n}. ${steps}.`, {}, 100);
}
/** "How many of the numbers 2, 3, 4, 5, 6, 7, 8, 9 need a broken ten to be taken away from 64?" */
function countBreak(rnd: Rnd, level: Level, a: number): Question {
  const o = dO(a), n = 9 - o, l = Array.from({ length: n }, (_, j) => o + 1 + j), why = `${a} has ${onesW(o)}: ${listW(l)} ${n === 1 ? "is" : "are"} more than ${o}.`;
  return numQ(level, `How many of the numbers 2, 3, 4, 5, 6, 7, 8, 9 need a broken ten to be taken away from ${a}?`, n, shuffled(rnd, [[o - 1, `That counts the numbers that need no broken ten. ${why}`], [n + 1, why], [n - 1, why], [10 - o, why], [o, why], [n + 2, why], [n - 2, why]] as [number, string][]).filter(([x]) => x >= 0 && x <= 8 && x !== n), `${n}. ${why}`, {}, 8);
}

/** "To take 7 from 63, Kai first takes away 3 to get to 60. How much more must Kai take away?" */
function toTenRest(rnd: Rnd, level: Level, a: number, k: number): Question {
  const who = pick(rnd, NAMES), u = dO(a), r = k - u;
  return numQ(level, `To take ${k} from ${a}, ${who} first takes away ${u} to get to ${a - u}. How much more must ${who} take away?`, r, shuffled(rnd, [[k, `${k} is all of it; ${u} is already taken.`], [u, `${u} is already taken; ${k} is ${u} and ${r}.`], [r + 1, `${u} + ${r + 1} = ${k + 1}, not ${k}.`], [r - 1, `${u} + ${r - 1} = ${k - 1}, not ${k}.`], [10 - r, `${a - u} ${M} ${10 - r} = ${a - u - 10 + r}, but ${a} ${M} ${k} = ${a - k}.`]] as [number, string][]).filter(([x]) => x > 0 && x !== r),
    `${r}. ${k} is ${u} and ${r}: ${a} ${M} ${u} = ${a - u}, then ${a - u} ${M} ${r} = ${a - k}.`, {}, 9);
}
/** "To take 8 from 63, a ten is broken. Which number goes in the small box over the ones?" (or over the tens). */
function colTrade(rnd: Rnd, level: Level, a: number, b: number, which: "ones" | "tens"): Question {
  const t = dT(a) - 1, o = dO(a) + 10, n = which === "ones" ? o : t;
  const cands: [number, string][] = which === "ones" ? [[dO(a), "That is before the ten is broken: 10 more ones come."], [10, `The ${onesW(dO(a))} ${dO(a) === 1 ? "is" : "are"} still there: 10 + ${dO(a)} = ${o}.`], [o - dO(b), `That is after taking away ${dO(b)}; the box shows the ones before.`], [o + 1, `10 + ${dO(a)} = ${o}, not ${o + 1}.`], [o - 1, `10 + ${dO(a)} = ${o}, not ${o - 1}.`]]
    : [[dT(a), `One ten was broken: ${dT(a)} ${M} 1 = ${t}.`], [t - 1, `Only one ten is broken: ${dT(a)} ${M} 1 = ${t}.`], [1, `1 ten is broken; the box shows the tens left: ${t}.`], [t + 2, `One ten is broken: ${dT(a)} ${M} 1 = ${t}.`], [10, `The box shows the tens left, ${t}; the 10 went to the ones.`]];
  return numQ(level, `To take ${b} from ${a}, a ten is broken. Which number goes in the small box over the ${which}?`, n, shuffled(rnd, cands).filter(([x]) => x > 0 && x !== n),
    `${n}. ${which === "ones" ? `The broken ten is 10 ones: 10 + ${dO(a)} = ${o}.` : `One ten is broken: ${dT(a)} ${M} 1 = ${tensW(t)}.`}`, { pic: colSub(a, b, [], which === "ones" ? [t, "?"] : ["?", o]) }, 100);
}
/** "To subtract 63 − 27, write 63 as 5 tens and some ones. How many ones?" */
function regroupOnes(rnd: Rnd, level: Level, a: number, b: number): Question {
  const n = dO(a) + 10;
  return numQ(level, `To subtract ${a} ${M} ${b}, write ${a} as ${tensW(dT(a) - 1)} and some ones. How many ones?`, n, shuffled(rnd, [[dO(a), `With ${tensW(dT(a) - 1)} and ${onesW(dO(a))} you have only ${a - 10}: the broken ten adds 10 ones.`], [10, `The ${onesW(dO(a))} ${dO(a) === 1 ? "is" : "are"} still there: 10 + ${dO(a)} = ${n}.`], [n - dO(b), `That is after taking away ${dO(b)}; count the ones before.`], [n + 1, `${tensW(dT(a) - 1)} and ${onesW(n + 1)} make ${a + 1}, not ${a}.`], [n - 1, `${tensW(dT(a) - 1)} and ${onesW(n - 1)} make ${a - 1}, not ${a}.`]] as [number, string][]).filter(([x]) => x > 0 && x !== n),
    `${n}. One ten is broken into 10 ones: ${tensW(dT(a) - 1)} and ${onesW(n)} is still ${a}.`, {}, 100);
}

// ---- 6-4: place value, breaking apart a two-digit number, two-digit subtraction ----
/** "87 − 34: 8 tens take away 3 tens, and 7 ones take away 4 ones. How many tens and ones are left?" (or with a ten broken first). */
function tensOnesLeft(rnd: Rnd, level: Level, a: number, b: number): Question {
  const n = a - b, reg = dO(a) < dO(b), R = tO(dT(n), dO(n)), ta = reg ? dT(a) - 1 : dT(a), oa = reg ? dO(a) + 10 : dO(a);
  const pre = reg ? `Write ${a} as ${tO(ta, oa)}. Take away ${tO(dT(b), dO(b))}.` : `${a} ${M} ${b}: ${tensW(dT(a))} take away ${tensW(dT(b))}, and ${onesW(dO(a))} take away ${onesW(dO(b))}.`;
  const cands: [string, string][] = reg ? [[tO(dT(a) - dT(b), dO(b) - dO(a)), `Take ${dO(b)} from ${onesW(oa)}, not ${dO(a)} from ${dO(b)}.`], [tO(dT(a) - dT(b), dO(n)), `A ten was broken: ${tensW(ta)} take away ${dT(b)} is ${dT(n)}.`], [tO(dT(n), dO(n) + 1), `The ones: ${oa} ${M} ${dO(b)} = ${onesW(dO(n))}.`], [tO(dT(n), oa), `${onesW(dO(b))} ${dO(b) === 1 ? "is" : "are"} taken away too: ${oa} ${M} ${dO(b)} = ${dO(n)}.`]]
    : [[tO(dO(n), dT(n)), "That swaps the tens and the ones."], [tO(dT(a) + dT(b), dO(a) + dO(b)), "That adds; take away."], [tO(dT(n), dO(n) + 1), `The ones: ${dO(a)} ${M} ${dO(b)} = ${onesW(dO(n))}.`], [tO(dT(n) + 1, dO(n)), `The tens: ${dT(a)} ${M} ${dT(b)} = ${tensW(dT(n))}.`]];
  return textQ(level, `${pre} How many tens and ones are left?`, R, shuffled(rnd, cands.filter(([o]) => o !== R && !/^0 tens/.test(o))), `${R}. ${reg ? `${oa} ${M} ${dO(b)} = ${onesW(dO(n))} and ${ta} ${M} ${dT(b)} = ${tensW(dT(n))}` : `${dT(a)} ${M} ${dT(b)} = ${tensW(dT(n))} and ${dO(a)} ${M} ${dO(b)} = ${onesW(dO(n))}`}: ${n}.`);
}
/** "Which subtraction has a difference of 53 and needs no broken ten?" (one other has 53 with a ten broken; the rest are 10 or 1 off). */
function diffIs(rnd: Rnd, level: Level, n: number): Question {
  for (;;) {
    const b = int(rnd, 12, 99 - n), a = n + b; if (!dO(b) || a > 99 || dO(a) < dO(b)) continue;
    const o2 = int(rnd, 10 - dO(n), 9), t2 = int(rnd, 1, Math.max(1, Math.floor((99 - n - o2) / 10))), b2 = 10 * t2 + o2, a2 = n + b2;
    if (!dO(n) || a2 > 99 || a2 === a) continue;
    const R = `${a} ${M} ${b}`, S = `${a2} ${M} ${b2}`, w = [`${a} ${M} ${b + 10}`, `${a + 10} ${M} ${b}`, `${a} ${M} ${b + 1}`, `${a + 1} ${M} ${b}`, `${a} ${M} ${b - 1}`, `${a - 10} ${M} ${b}`].filter((o) => { const [x, y] = termsOf(o); return x <= 99 && y >= 11 && x - y >= 1; });
    return textQ(level, `Which subtraction has a difference of ${n} and needs no broken ten?`, R, [[S, `${S} = ${n} too, but ${dO(a2) ? `${onesW(dO(a2))} ${dO(a2) === 1 ? "is" : "are"} fewer than ${dO(b2)}` : `${a2} has no ones to take ${dO(b2)} from`}: a ten is broken.`], ...shuffled(rnd, w).map((o) => [o, `${o} = ${ev(o)}, not ${n}.`])], `${R}. Tens: ${dT(a)} ${M} ${dT(b)} = ${dT(n)}; ones: ${dO(a)} ${M} ${dO(b)} = ${dO(n)}: ${n}, and no ten is broken.`);
  }
}
/** "Lea works out 87 − 34 and gets 121. What did Lea do?" */
function errType(rnd: Rnd, level: Level, a: number, b: number): Question {
  const who = pick(rnd, NAMES), n = a - b, all: [string, number][] = [["Added instead of subtracting", a + b], ["Took away only the tens", a - 10 * dT(b)], ["Took away only the ones", a - dO(b)], [`Nothing: ${n} is right`, n]];
  const [ans, w] = pick(rnd, all);
  return textQ(level, `${who} works out ${a} ${M} ${b} and gets ${w}. What did ${who} do?`, ans, all.filter(([o]) => o !== ans).map(([o, v]) => [o, `That would give ${v}, not ${w}.`]), `${ans}. ${a} ${M} ${b} = ${n}: take away ${tensW(dT(b))} and ${onesW(dO(b))}.`);
}
/** "To take 24 away from 67, Mei first takes away 20. How much must Mei take away next?" */
function nextPart(rnd: Rnd, level: Level, a: number, b: number): Question {
  const who = pick(rnd, NAMES), T = 10 * dT(b), o = dO(b);
  return numQ(level, `To take ${b} away from ${a}, ${who} first takes away ${T}. How much must ${who} take away next?`, o, shuffled(rnd, [[b, `${b} is all of it; ${T} is already taken.`], [dT(b), `${dT(b)} is the tens digit; the tens are already taken. ${b} is ${T} and ${o}.`], [T, `${T} is already taken; ${b} is ${T} and ${o}.`], [o + 1, `${T} + ${o + 1} = ${b + 1}, not ${b}.`], [o - 1, `${T} + ${o - 1} = ${b - 1}, not ${b}.`], [10 - o, `${T} + ${10 - o} = ${T + 10 - o}, not ${b}.`]] as [number, string][]).filter(([x]) => x > 0 && x !== o),
    `${o}. ${b} is ${T} and ${o}: ${a} ${M} ${T} = ${a - T}, then ${a - T} ${M} ${o} = ${a - b}.`, {}, 100);
}
/** "Sam finds 63 − 27 in steps: 63 − 20 = 43, 43 − 3 = 40, 40 − 3 = 37. Which step is wrong?" */
function stepWrong3(rnd: Rnd, level: Level, a: number, b: number): Question {
  const who = pick(rnd, NAMES), T = 10 * dT(b), o = dO(b), kind = pick(rnd, (a - T - dO(a) - 10 > o ? ["first", "second", "third", "none"] : ["first", "third", "none"]) as ("first" | "second" | "third" | "none")[]);
  const X = kind === "first" ? a - T + pick(rnd, [10, -10].filter((d) => a - T + d > o + 10)) : a - T, u = dO(X), Y = kind === "second" ? X - u - 10 : X - u, r = kind === "third" ? (o - u !== u ? u : o - u + 1) : o - u, Z = Y - r;
  const A = ["The first step", "The second step", "The third step", "No step is wrong"], ans = A[["first", "second", "third", "none"].indexOf(kind)];
  const f = `${a} ${M} ${T} = ${a - T}; ${X} ${M} ${u} = ${X - u}; ${T} + ${u} + ${r} ${T + u + r === b ? "=" : "is not"} ${b}`;
  return textQ(level, `${who} finds ${a} ${M} ${b} in steps: ${a} ${M} ${T} = ${X}, ${X} ${M} ${u} = ${Y}, ${Y} ${M} ${r} = ${Z}. Which step is wrong?`, ans, A.filter((x) => x !== ans).map((x) => [x, `Check each step: ${f}.`]), `${ans}. ${f}.`);
}
/** "Lea breaks apart 27 as 20, 3 and 4. Kai breaks it apart as 20 and 7. Do they get the same answer for 63 − 27?" */
function twoWays6(rnd: Rnd, level: Level, a: number, b: number): Question {
  const [N, P] = shuffled(rnd, NAMES), T = 10 * dT(b), o = dO(b), u = dO(a), p1 = [T, u, o - u], p2 = pick(rnd, [[T, o], [T, o], [T, o - 1], [T, o + 1], [T - 10, o]].filter((l) => l.every((x) => x > 0))), v1 = a - total(p1), v2 = a - total(p2);
  const same = v1 === v2, Y = (v: number) => `Yes: both get ${v}`, No = (x: number, y: number) => `No: ${N} gets ${x}, ${P} gets ${y}`, ans = same ? Y(v1) : No(v1, v2);
  const w: [string, string][] = same ? [[Y(v1 + 10), `Both ways make ${b}: ${a} ${M} ${b} = ${v1}.`], [No(v1, v1 + 10), `${listW(p2)} make ${b} too, so ${P} also gets ${v1}.`], [No(v1 - 10, v1), `${listW(p1)} make ${b}, so ${N} gets ${v1}.`]]
    : [[Y(v1), `${listW(p2)} make ${total(p2)}, not ${b}: ${P} gets ${v2}.`], [No(v2, v1), `${N}'s parts make ${b}: ${N} gets ${v1}, and ${P} gets ${v2}.`], [Y(v2), `${listW(p1)} make ${b}: ${N} gets ${v1}.`]];
  return textQ(level, `${N} breaks apart ${b} as ${listW(p1)}. ${P} breaks it apart as ${listW(p2)}. Do they get the same answer for ${a} ${M} ${b}?`, ans, w, same ? `${ans}. Both ways of breaking apart make ${b}, so both get ${a} ${M} ${b} = ${v1}.` : `${ans}. ${listW(p2)} make ${total(p2)}, not ${b}: ${a} ${M} ${total(p2)} = ${v2}.`);
}
/** "What is 86 − 43?" (the mistakes children make named). */
function plainSub(rnd: Rnd, level: Level, a: number, b: number): Question {
  const n = a - b, reg = dO(a) < dO(b), how = reg ? `Break a ten: ${dO(a) + 10} ${M} ${dO(b)} = ${onesW(dO(n))}, ${dT(a) - 1} ${M} ${dT(b)} = ${tensW(dT(n))}.` : `${dT(a)} ${M} ${dT(b)} = ${tensW(dT(n))}, ${dO(a)} ${M} ${dO(b)} = ${onesW(dO(n))}.`;
  const cands: [number, string][] = reg ? [[backW(a, b), `${onesW(dO(a))} ${dO(a) === 1 ? "is" : "are"} fewer than ${dO(b)}: break a ten, do not take ${dO(a)} from ${dO(b)}.`], [n + 10, `A ten was broken: ${tensW(dT(a) - 1)} ${dT(a) - 1 === 1 ? "is" : "are"} left, not ${dT(a)}.`]] : [[10 * dT(n) + dO(a), `Take away the ones too: ${dO(a)} ${M} ${dO(b)} = ${dO(n)}.`], [10 * dT(a) + dO(n), `Take away the tens too: ${dT(a)} ${M} ${dT(b)} = ${dT(n)}.`]];
  cands.push(...shuffled(rnd, [[n - 10, how], [n + 1, how], [n - 1, how]] as [number, string][]));
  return numQ(level, `What is ${a} ${M} ${b}?`, n, cands.filter(([x]) => x > 0 && x !== n), `${n}. ${how}`, {}, 100);
}
/** "What is 70 − 8?" (from a ten: break it). */
function fromTen(rnd: Rnd, level: Level, a: number, b: number): Question {
  const n = a - b;
  return numQ(level, `What is ${a} ${M} ${b}?`, n, shuffled(rnd, [[backW(a, b), `0 take away ${dO(b)} is not ${dO(b)}: break a ten, 10 ${M} ${dO(b)} = ${10 - dO(b)}.`], [n + 10, `A ten was broken: ${tensW(dT(n))} ${dT(n) === 1 ? "is" : "are"} left, not ${dT(n) + 1}.`], [n - 10, `${onesW(10 - dO(b))} and ${tensW(dT(n))}: ${n}.`], [n + 1, `10 ${M} ${dO(b)} = ${10 - dO(b)}, not ${11 - dO(b)}.`], [n - 1, `10 ${M} ${dO(b)} = ${10 - dO(b)}, not ${9 - dO(b)}.`]] as [number, string][]).filter(([x]) => x > 0 && x !== n),
    `${n}. Break a ten: 10 ${M} ${dO(b)} = ${onesW(10 - dO(b))}, and ${tensW(dT(n))} ${dT(n) === 1 ? "is" : "are"} left.`, {}, 100);
}
/** "Which difference is between 40 and 50?" (one of four). */
function between6(rnd: Rnd, level: Level, k: number, reg: boolean): Question {
  const inR = (v: number) => v > 10 * k && v < 10 * k + 10;
  const mk = (good: boolean): string => { for (;;) { const [a, b] = reg ? sub2R(rnd, [41, 99]) : sub2(rnd, [41, 99]); if (inR(a - b) === good && a - b !== 10 * k && a - b !== 10 * k + 10) return `${a} ${M} ${b}`; } };
  const R = mk(true), w: string[] = [];
  while (w.length < 3) { const o = mk(false); if (!w.includes(o) && Math.abs(ev(o) - 10 * k - 5) <= 25) w.push(o); }
  return textQ(level, `Which difference is between ${10 * k} and ${10 * k + 10}?`, R, w.map((o) => [o, `${o} = ${ev(o)}: not between ${10 * k} and ${10 * k + 10}.`]), `${R}. ${R} = ${ev(R)}.`);
}
/** "Which difference is the greatest?" (or least): four subtractions, all different. */
function bestDiff(rnd: Rnd, level: Level, most: boolean, reg: boolean, r: [number, number]): Question {
  for (;;) {
    const l = Array.from({ length: 4 }, () => (reg ? sub2R(rnd, r) : sub2(rnd, r))), v = l.map(([a, b]) => a - b);
    if (new Set(v).size < 4 || Math.max(...v) - Math.min(...v) > 30) continue;
    const best = most ? Math.max(...v) : Math.min(...v), f = (p: number[]) => `${p[0]} ${M} ${p[1]}`, R = f(l[v.indexOf(best)]);
    return textQ(level, `Which difference is the ${most ? "greatest" : "least"}?`, R, l.filter((_, j) => v[j] !== best).map((p) => [f(p), `${f(p)} = ${p[0] - p[1]}, ${most ? "less" : "more"} than ${R} = ${best}.`]), `${R}. ${R} = ${best}; ${l.filter((_, j) => v[j] !== best).map((p) => `${f(p)} = ${p[0] - p[1]}`).join(", ")}.`);
  }
}
/** "The difference of two numbers is 32. The bigger number is 87. What is the smaller number?" (or the smaller one is given). */
function twoNums(rnd: Rnd, level: Level, a: number, d: number, findBig: boolean): Question {
  const s = a - d, n = findBig ? a : s, given = findBig ? `The smaller number is ${s}` : `The bigger number is ${a}`;
  const cands: [number, string][] = findBig ? [[Math.abs(d - s), `The bigger number is the smaller one and the difference together: ${s} + ${d} = ${a}.`], [a - 10, `${dO(s)} + ${dO(d)} = ${onesW(dO(s) + dO(d))}, a new ten: ${s} + ${d} = ${a}.`], [a + 10, `${s} + ${d} = ${a}, not ${a + 10}.`], [a + 1, `${s} + ${d} = ${a}, not ${a + 1}.`], [a - 1, `${s} + ${d} = ${a}, not ${a - 1}.`]]
    : [[a + d, `The smaller number is less than ${a}: take away, ${a} ${M} ${d} = ${s}.`], [d, `${d} is the difference; the smaller number is ${a} ${M} ${d} = ${s}.`], [s + 10, `${a} ${M} ${d} = ${s}, not ${s + 10}.`], [s - 10, `${a} ${M} ${d} = ${s}, not ${s - 10}.`], [s + 1, `${a} ${M} ${d} = ${s}, not ${s + 1}.`]];
  return numQ(level, `The difference of two numbers is ${d}. ${given}. What is the ${findBig ? "bigger" : "smaller"} number?`, n, shuffled(rnd, cands).filter(([x]) => x > 0 && x !== n), `${n}. ${findBig ? `${s} + ${d} = ${a}` : `${a} ${M} ${d} = ${s}`}; check: ${a} ${M} ${s} = ${d}.`, {}, 200);
}
/** "Which is greater, 82 − 47 or 61 − 29, and by how much?" */
function cmpDiff(rnd: Rnd, level: Level, p: [number, number], q: [number, number]): Question {
  const e1 = `${p[0]} ${M} ${p[1]}`, e2 = `${q[0]} ${M} ${q[1]}`, x = p[0] - p[1], y = q[0] - q[1], k = Math.abs(x - y), big = x > y ? e1 : e2, small = x > y ? e2 : e1, R = (e: string, v: number) => `${e}, by ${v}`, said = `${e1} = ${x} and ${e2} = ${y}`;
  return textQ(level, `Which is greater, ${e1} or ${e2}, and by how much?`, R(big, k), shuffled(rnd, [[R(small, k), `${cap(said)}: ${big} is greater.`], [R(big, k + 10), `${cap(said)}: ${Math.max(x, y)} ${M} ${Math.min(x, y)} = ${k}.`], ["They are the same", `${cap(said)}.`], [R(big, k + 1), `${cap(said)}: ${Math.max(x, y)} ${M} ${Math.min(x, y)} = ${k}.`]]),
    `${R(big, k)}. ${cap(said)}: ${Math.max(x, y)} ${M} ${Math.min(x, y)} = ${k}.`);
}
/** "Tao takes a number away from 92 and gets 37. Which number did Tao take away?" */
function whatTaken(rnd: Rnd, level: Level, a: number, n: number): Question {
  const who = pick(rnd, NAMES), b = a - n;
  return numQ(level, `${who} takes a number away from ${a} and gets ${n}. Which number did ${who} take away?`, b, shuffled(rnd, [[a + n, `Do not add: count on from ${n} to ${a}, or take ${n} from ${a}.`], [n, `${n} is what is left; what was taken is ${a} ${M} ${n} = ${b}.`], [b + 10, `${a} ${M} ${b + 10} = ${n - 10}, not ${n}.`], [b - 10, `${a} ${M} ${b - 10} = ${n + 10}, not ${n}.`], [b + 1, `${a} ${M} ${b + 1} = ${n - 1}, not ${n}.`]] as [number, string][]).filter(([x]) => x > 0 && x !== b),
    `${b}. ${a} ${M} ${n} = ${b}; check: ${n} + ${b} = ${a}.`, {}, 200);
}

// ---- 6-6 and 6-7: Grade 2's own subtraction stories (one and two steps), solved with bar diagrams ----
type Kind6 = "sell" | "jump" | "broken" | "gave" | "seats" | "fewerAll" | "moreThan" | "spend";
const SHOP: string[] = ["kites", "lanterns", "paper fans", "mooncakes"];
function story6(rnd: Rnd, kind: Kind6, x: number, y: number, z = 0): { q: string; eq: string; pic?: CountPic; how: string } {
  const [N, P] = shuffled(rnd, NAMES), O = pick(rnd, OBJ)[1], S = pick(rnd, SHOP), bar = (parts: number[], ask: number): CountPic => ({ kind: "bar", parts, ask });
  switch (kind) {
    case "sell": return { q: `A shop has ${x} ${S}. It sells ${y} of them. How many ${S} does the shop have left?`, eq: `${x} ${M} ${y} = ___`, pic: bar([y, x - y], 1), how: `Take away the ${y} sold: ` };
    case "jump": return { q: `${N} jumps rope ${x} times. ${P} jumps rope ${y} times. How many more times does ${N} jump than ${P}?`, eq: `${x} ${M} ${y} = ___`, pic: { kind: "barCmp", big: x, small: y, ask: "diff", names: [N, P] }, how: "Compare: take the smaller number from the bigger one: " };
    case "broken": return { q: `A tub holds ${x} crayons. ${y} of them are broken. How many crayons are not broken?`, eq: `${x} ${M} ${y} = ___`, pic: bar([y, x - y], 1), how: `The broken ones and the others make ${x}: ` };
    case "gave": return { q: `${N} gave ${y} stickers to friends. Now ${N} has ${x} stickers. How many stickers did ${N} have at first?`, eq: `___ ${M} ${y} = ${x}`, pic: bar([x, y], -1), how: `Put back the ${y} given away: ${x} + ${y} = ${x + y}. ` };
    case "seats": return { q: `A bus has ${x} seats. ${y} children and ${z} grown-ups sit down. How many seats are empty?`, eq: `${x} ${M} ${y} ${M} ${z} = ___`, pic: bar([y, z, x - y - z], 2), how: "Two steps: take away the children, then the grown-ups: " };
    case "fewerAll": return { q: `${N} has ${x} ${O}. ${P} has ${y} fewer ${O} than ${N}. How many ${O} do they have in all?`, eq: `${x} + ${x - y} = ___`, how: `Two steps: ${P} has ${x} ${M} ${y} = ${x - y}, then add what ${N} has: ` };
    case "moreThan": return { q: `${N} has ${x} ${O}. That is ${y} more than ${P} has. How many ${O} does ${P} have?`, eq: `${x} ${M} ${y} = ___`, pic: { kind: "barCmp", big: x, small: x - y, ask: "small", names: [N, P] }, how: `${P} has ${y} fewer than ${N}: ` };
    case "spend": return { q: `${N} has ${x}¢. ${N} buys a pen for ${y}¢ and a ruler for ${z}¢. How many cents does ${N} have left?`, eq: `${x} ${M} ${y} ${M} ${z} = ___`, pic: bar([y, z, x - y - z], 2), how: "Two steps: take away the pen, then the ruler: " };
  }
}
/** A Topic 6 story solved (with its bar diagram when `withPic`). */
function storyQ6(rnd: Rnd, level: Level, kind: Kind6, x: number, y: number, z: number, withPic: boolean): Question {
  const st = story6(rnd, kind, x, y, z), n = solve(st.eq), done = fillIn(st.eq, n), chk = (v: number) => `${offW(v, n)}. Check it in the equation: ${sides(fillIn(st.eq, v))}`;
  const c: [number, string][] = kind === "seats" || kind === "spend" ? [[x - y, "That is only the first step: take away both."], [x - y + z, `Both are taken away: ${x} ${M} ${y} ${M} ${z}.`], [x - z, `That leaves out the ${y}.`]]
    : kind === "fewerAll" ? [[x - y, `That is only the first step: then add ${x}.`], [2 * x + y, `${y} fewer: take ${y} away, do not add it.`], [x + y, `Two steps: ${x} ${M} ${y} = ${x - y}, then add ${x}.`]]
    : kind === "gave" ? [[x - y, `${y} were given away, so there were more at first: add them back.`], [x, `${x} is how many there are now; at first there were more.`]]
    : [[x + y, kind === "jump" ? "To compare, take the smaller number from the bigger one." : kind === "moreThan" ? `"More" is about ${st.q.split(" ")[0]}: the other has ${y} fewer, so take away.` : "Some are taken away: adding does not fit this story."]];
  const reg = dO(x) < dO(y) && kind !== "gave" && kind !== "fewerAll" && kind !== "seats" && kind !== "spend", carry = kind === "gave" && dO(x) + dO(y) >= 10;
  c.push([n + 10, reg ? `A ten is broken for the ones, so one ten fewer is left. ${chk(n + 10)}` : chk(n + 10)], [n - 10, carry ? `The ones make a new ten: ${x} + ${y} = ${n}. ${chk(n - 10)}` : chk(n - 10)], [n + 1, chk(n + 1)], [n - 1, chk(n - 1)]);
  return numQ(level, st.q, n, c.filter(([o]) => o !== n && o > 0), `${n}. ${st.how}${checked(done)}`, { shuffle: true, ...(withPic && st.pic ? { pic: st.pic } : {}) }, 200);
}
/** "Which equation matches the story?" (exactly one is true with the story's answer in the blank). */
function storyEq6(rnd: Rnd, level: Level, kind: Kind6, x: number, y: number): Question {
  const st = story6(rnd, kind, x, y), n = solve(st.eq), [p, q] = (st.q.match(/\d+/g) ?? []).map(Number);
  const forms = [`${p} ${M} ${q} = ___`, `${q} ${M} ${p} = ___`, `${p} + ${q} = ___`, `___ + ${p} = ${q}`, `${p} ${M} ___ = ${q}`, `___ ${M} ${p} = ${q}`, `${q} ${M} ___ = ${p}`, `___ ${M} ${q} = ${p}`, `${p} + ___ = ${q}`, `___ = ${p} ${M} ${q}`];
  const ok = (e: string) => [...e.matchAll(/(\d+) − (\d+)/g)].every((m) => Number(m[1]) > Number(m[2]));
  const wrong = shuffled(rnd, forms.filter((e) => e !== st.eq && ok(e) && !holds(fillIn(e, n)) && solveN(e) !== null)).slice(0, 3).map((e) => [e, `With this equation the blank would be ${solveN(e)}, and that does not fit the story. ${cap(st.how.trim())}`]);
  return textQ(level, `${st.q} Which equation matches the story?`, st.eq, wrong, `${st.eq}. ${st.how}${checked(fillIn(st.eq, n))}`);
}
/** "Which bar diagram shows the story?" (picture answers; a take-away or part-unknown story). */
function barPick6(rnd: Rnd, level: Level, kind: Kind6, x: number, y: number): Question {
  const st = story6(rnd, kind, x, y), p = st.pic as Extract<CountPic, { kind: "bar" }>, n = solve(st.eq), whole = total(p.parts), known = p.parts.filter((_, j) => j !== p.ask)[0];
  const say = (c: Extract<CountPic, { kind: "bar" }>) => `${c.parts.map((v, j) => (j === c.ask ? "?" : v)).join(" and ")} make ${c.ask === -1 ? "?" : total(c.parts)}`;
  const opts: Opt[] = [{ label: say(p), pic: p, ok: true, why: "It shows the numbers of the story and puts the question mark on what the story asks." }];
  const alt: Extract<CountPic, { kind: "bar" }>[] = [{ kind: "bar", parts: [known, whole], ask: -1 }, { kind: "bar", parts: [known, n + 10], ask: 1 }, { kind: "bar", parts: [whole, n], ask: 1 }, { kind: "bar", parts: [known, n + 1], ask: 1 }];
  for (const c of alt) { const l = say(c); if (!opts.some((o) => o.label === l)) opts.push({ label: l, pic: c, ok: false, why: total(c.parts) !== whole ? `Its numbers do not fit the story: the whole is ${whole}, and ${known} is a part.` : "It puts the question mark on the wrong part: look at what the story asks." }); }
  return pickOne(rnd, level, `${st.q} Which bar diagram shows the story?`, opts.slice(0, 4));
}

const T6 = {
  modOne: (rnd: Rnd): Question[] => six((i, level) => {
    switch (i) {
      case 0: { const [a, k] = sub1(rnd, [31, 59]); return leftRC(rnd, level, a, k); }
      case 1: { for (;;) { const a = int(rnd, 31, 69); if (dO(a) >= 3 && dO(a) <= 6) return noBreakK(rnd, level, a); } }
      case 2: { const [a, k] = sub1(rnd, [51, 79]); return crossedOut(rnd, level, a, k); }
      case 3: { const [a, k] = sub1(rnd, [51, 79]); return leavesRC(rnd, level, a, k); }
      case 4: { for (;;) { const a = int(rnd, 71, 99), k1 = int(rnd, 2, 4), k2 = int(rnd, 2, 4); if (k1 + k2 < dO(a) && k1 !== k2) return twoCross(rnd, level, a, k1, k2); } }
      default: { for (;;) { const a = int(rnd, 71, 99); if (dO(a) >= 3 && dO(a) <= 7) return countNoBreak(rnd, level, a); } }
    }
  }),
  modOneR: (rnd: Rnd): Question[] => six((i, level) => {
    switch (i) {
      case 0: { const [a, k] = subP1(rnd, [31, 59]); return brokeRC(rnd, level, a, k); }
      case 1: { const [a, k] = subP1(rnd, [31, 59]); return brokeLeft(rnd, level, a, k); }
      case 2: return needBreak(rnd, level, true, true, [41, 79]);
      case 3: { const [a, k] = subP1(rnd, [51, 79]); return afterBreak(rnd, level, a, k); }
      case 4: { const [a, k] = subP1(rnd, [61, 99]); return whatDid(rnd, level, a, k, false); }
      default: { for (;;) { const [a, k1] = subP1(rnd, [71, 99]), k2 = int(rnd, 3, 9); if (dO(a - k1) < k2 && k2 !== k1 && a - k1 - k2 >= 11) return twoTake(rnd, level, a, k1, k2); } }
    }
  }),
  modTwo: (rnd: Rnd): Question[] => six((i, level) => {
    switch (i) {
      case 0: { const [a, b] = sub2(rnd, [45, 69]); return leftRC(rnd, level, a, b); }
      case 1: { const [a, b] = sub2(rnd, [45, 69]); return crossWhat(rnd, level, a, b); }
      case 2: { const [a, b] = sub2(rnd, [55, 89]); return crossedOut(rnd, level, a, b); }
      case 3: return needBreak(rnd, level, false, false, [55, 89]);
      case 4: { for (;;) { const p = sub2(rnd, [65, 99]), q = sub2(rnd, [65, 99]); if (p[0] - p[1] !== q[0] - q[1] && p[0] !== q[0]) return cmpLeft(rnd, level, p, q); } }
      default: { for (;;) { const [a, b] = sub2(rnd, [75, 99]), j = int(rnd, 1, 3); if (a - b - 10 * j >= 11) return crossThen(rnd, level, a, b, j); } }
    }
  }),
  modTwoR: (rnd: Rnd): Question[] => six((i, level) => {
    switch (i) {
      case 0: { const [a, b] = sub2R(rnd, [41, 69]); return brokeLeft(rnd, level, a, b); }
      case 1: { const [a, b] = sub2R(rnd, [41, 69]); return cubesAfter(rnd, level, a, b); }
      case 2: return needBreak(rnd, level, true, false, [55, 89]);
      case 3: { const [a, b] = sub2R(rnd, [55, 89]); return whatDid(rnd, level, a, b, false); }
      case 4: { const [a, b] = sub2R(rnd, [65, 99]); return rodsLeftR(rnd, level, a, b); }
      default: { for (;;) { const [a, b] = sub2R(rnd, [75, 99]), c = int(rnd, 12, 39); if (dO(c) > dO(a - b) && a - b - c >= 11) return twoTake(rnd, level, a, b, c); } }
    }
  }),
  pdOne: (rnd: Rnd): Question[] => six((i, level) => {
    switch (i) {
      case 0: { const [a, k] = sub1(rnd, [31, 59]); return colBox(rnd, level, a, k, false, "Subtract the ones, then write the tens. "); }
      case 1: { const [a, k] = sub1(rnd, [31, 59]); return missDigitSub(rnd, level, a, k, "n1"); }
      case 2: { const [a, k] = sub1(rnd, [91, 99]); return eqQ(rnd, level, `${a} ${M} ___ = ${a - k}`, [[a - k, `${a - k} is what is left; the blank is what is taken.`], [dO(a - k), `${dO(a - k)} is the ones digit left.`], [k + 10, `${k + 10} is a ten too many.`]], `Only the ones change: ${dO(a)} ${M} ${k} = ${dO(a - k)}, so`, "", {}, 100); }
      case 3: { const [a, k] = sub1(rnd, [51, 79]); return sameAs6(rnd, level, a, k); }
      case 4: { for (;;) { const [a1, k] = sub1(rnd, [21, 69]), j = int(rnd, 2, 3); if (a1 + 10 * j <= 99) return sameK(rnd, level, a1, a1 + 10 * j, k); } }
      default: { for (;;) { const a = int(rnd, 71, 99), ks = [int(rnd, 1, 3), int(rnd, 1, 3), int(rnd, 1, 3)]; if (total(ks) <= dO(a) - 1) return chainK(rnd, level, a, ks); } }
    }
  }),
  pdOneR: (rnd: Rnd): Question[] => six((i, level) => {
    switch (i) {
      case 0: { const [a, k] = subP1(rnd, [31, 59]); return colBox(rnd, level, a, k, true, "A ten was broken. Subtract the ones, then the tens. "); }
      case 1: { const [a, k] = subP1(rnd, [31, 59]); return colTrade(rnd, level, a, k, "ones"); }
      case 2: { const [a, k] = subP1(rnd, [51, 79]); return toTenRest(rnd, level, a, k); }
      case 3: { for (;;) { const a = int(rnd, 51, 79); if (dO(a) >= 2 && dO(a) <= 7) return countBreak(rnd, level, a); } }
      case 4: { for (;;) { const a = int(rnd, 61, 99), k1 = int(rnd, 3, 9), k2 = int(rnd, 3, 9), n = a - k1 - k2; if (dO(a) && dO(a) < k1 + k2 && k1 + k2 !== 10 && k1 !== k2 && n >= 11) return eqQ(rnd, level, `___ ${M} ${k1} ${M} ${k2} = ${n}`, [...(n - k1 - k2 > k1 + k2 ? [[n - k1 - k2, "Add back, do not take away again."]] as [number, string][] : []), [n + k1, `${k2} was taken away too: add back both.`], [a - 10, `The ones make a new ten when you add back: ${n} + ${k1} + ${k2} = ${a}.`]], `Add back both: ${n} + ${k1} + ${k2} = ${a}:`, "", {}, 100); } }
      default: { for (;;) { const [a, k1] = subP1(rnd, [61, 99]), k2 = int(rnd, 3, 9); if (dO(a - k1) < k2 && a - k1 - k2 >= 11 && k2 !== k1) return chainK(rnd, level, a, [k1, k2]); } }
    }
  }),
  pvNo: (rnd: Rnd): Question[] => six((i, level) => {
    switch (i) {
      case 0: { const [a, b] = sub2(rnd, [45, 69]); return colBox(rnd, level, a, b, false, "Subtract the ones, then the tens. "); }
      case 1: { const [a, b] = sub2(rnd, [45, 69]); return tensOnesLeft(rnd, level, a, b); }
      case 2: { const [a, b] = sub2(rnd, [55, 89]); return missDigitSub(rnd, level, a, b, pick(rnd, ["a1", "b10"] as const)); }
      case 3: { for (;;) { const n = int(rnd, 21, 59); if (dO(n) >= 1 && dO(n) <= 7) return diffIs(rnd, level, n); } }
      case 4: { const [a, b] = sub2(rnd, [65, 99]); return errType(rnd, level, a, b); }
      default: { for (;;) { const a = int(rnd, 75, 99), b = int(rnd, 11, 35), c = int(rnd, 11, 35); if (dO(b) && dO(c) && dO(b) + dO(c) < dO(a) && a - b - c >= 11 && b !== c) return eqQ(rnd, level, `${a} ${M} ${b} ${M} ${c} = ___`, [[a - b, `That is only the first step: then take away ${c}.`], [a - b + c, `${c} is taken away too.`], [a - b - c + 10, `${a} ${M} ${b} = ${a - b}, then ${a - b} ${M} ${c} = ${a - b - c}.`]], `${a} ${M} ${b} = ${a - b}, then ${a - b} ${M} ${c}:`, "", {}, 100); } }
    }
  }),
  pvR: (rnd: Rnd): Question[] => six((i, level) => {
    switch (i) {
      case 0: { const [a, b] = sub2R(rnd, [41, 69]); return colBox(rnd, level, a, b, true, "A ten was broken. Subtract the ones, then the tens. "); }
      case 1: { const [a, b] = sub2R(rnd, [41, 69]); return regroupOnes(rnd, level, a, b); }
      case 2: { const [a, b] = sub2R(rnd, [55, 89]); return colTrade(rnd, level, a, b, "tens"); }
      case 3: { const [a, b] = sub2R(rnd, [55, 89]); return tensOnesLeft(rnd, level, a, b); }
      case 4: { const [a, b] = sub2R(rnd, [65, 99]); return whatDid(rnd, level, a, b, true); }
      default: { const [a, b] = sub2R(rnd, [65, 99]); return missDigitSub(rnd, level, a, b, pick(rnd, ["a1", "b10"] as const)); }
    }
  }),
  breakTwo: (rnd: Rnd): Question[] => six((i, level) => {
    switch (i) {
      case 0: { const [a, b] = sub2(rnd, [45, 69]), T = 10 * dT(b); return eqQ(rnd, level, `${a - T} ${M} ${dO(b)} = ___`, [[a - T, `That is after the first step; take ${dO(b)} more.`], [a - T + dO(b), "Take away, do not add."]], "", `Break apart ${b} into ${T} and ${dO(b)}: ${a} ${M} ${T} = ${a - T}, then`, {}, 100); }
      case 1: { const [a, b] = sub2(rnd, [45, 69]); return nextPart(rnd, level, a, b); }
      case 2: { const [a, b] = sub2R(rnd, [55, 89]), T = 10 * dT(b), X = a - T, u = dO(a), r = dO(b) - u; return eqQ(rnd, level, `${X - u} ${M} ___ = ${a - b}`, [[dO(b), `${dO(b)} is all the ones of ${b}; ${u} ${u === 1 ? "is" : "are"} already taken.`], [u, `${u} took ${X} to ${X - u}; the rest of ${dO(b)} is ${r}.`], [r + 10, `${r + 10} is a ten too many.`]], `${T} + ${u} + ${r} = ${b}:`, `${a} ${M} ${b}: ${a} ${M} ${T} = ${X}, ${X} ${M} ${u} = ${X - u}, then`, {}, 100); }
      case 3: { const [a, b] = sub2R(rnd, [55, 89]), T = 10 * dT(b), X = a - T; return eqQ(rnd, level, `${X} ${M} ${dO(b)} = ___`, [[backW(X, dO(b)), `${onesW(dO(X))} ${dO(X) === 1 ? "is" : "are"} fewer than ${dO(b)}: stop on the ten, ${X} ${M} ${dO(X)} = ${X - dO(X)}, then ${dO(b) - dO(X)} more.`], [X, `That is after the first step; take ${dO(b)} more.`]], `${X} ${M} ${dO(X)} = ${X - dO(X)}, then ${M} ${dO(b) - dO(X)}:`, `${a} ${M} ${b}: ${a} ${M} ${T} = ${X}, then`, {}, 100); }
      case 4: { const [a, b] = sub2R(rnd, [65, 99]); return stepWrong3(rnd, level, a, b); }
      default: { const [a, b] = sub2R(rnd, [65, 99]); return twoWays6(rnd, level, a, b); }
    }
  }),
  subNo: (rnd: Rnd): Question[] => six((i, level) => {
    switch (i) {
      case 0: { const [a, b] = sub2(rnd, [45, 69]); return plainSub(rnd, level, a, b); }
      case 1: { const [a, b] = sub2(rnd, [45, 69]); return colBox(rnd, level, a, b, false, "Subtract the ones, then the tens. "); }
      case 2: return bestDiff(rnd, level, true, false, [55, 89]);
      case 3: return between6(rnd, level, int(rnd, 2, 5), false);
      case 4: { const [a, b] = sub2(rnd, [65, 99]), n = a - b, bad = pick(rnd, [n + 10, n - 10, n + 1, n - 1]); const tr: string[] = []; while (tr.length < 3) { const [x, y] = sub2(rnd, [65, 99]), e = `${x} ${M} ${y} = ${x - y}`; if (!tr.includes(e) && x !== a) tr.push(e); } return trueQ(level, "Which subtraction equation is NOT true?", `${a} ${M} ${b} = ${bad}`, tr, true); }
      default: { const [a, d] = sub2(rnd, [65, 99]); return twoNums(rnd, level, a, d, false); }
    }
  }),
  subR: (rnd: Rnd): Question[] => six((i, level) => {
    switch (i) {
      case 0: { const [a, b] = sub2R(rnd, [41, 69]); return plainSub(rnd, level, a, b); }
      case 1: { const [a, b] = sub2R(rnd, [41, 69]); return colBox(rnd, level, a, b, false, "Break a ten if you need to. Subtract the ones, then the tens. "); }
      case 2: return bestDiff(rnd, level, false, true, [55, 89]);
      case 3: { const [a, b] = sub2R(rnd, [55, 89]), n = a - b; return eqQ(rnd, level, `${a} ${M} ___ = ${n}`, [[n, `${n} is the difference; the blank is what is taken.`], [backW(a, n), `${onesW(dO(a))} ${dO(a) === 1 ? "is" : "are"} fewer than ${dO(n)}: break a ten.`]], `${a} ${M} ${n} = ${b}, so`, "", {}, 100); }
      case 4: { const [a, b] = sub2R(rnd, [65, 99]), n = a - b; return trueQ(level, "Which subtraction equation is true?", `${a} ${M} ${b} = ${n}`, shuffled(rnd, [`${a} ${M} ${b} = ${backW(a, b)}`, `${a} ${M} ${b} = ${n + 10}`, `${a} ${M} ${b} = ${n - 1}`, `${a} ${M} ${b} = ${n + 1}`])); }
      default: { for (;;) { const s = int(rnd, 21, 59), d = int(rnd, 21, 49); if (dO(s) + dO(d) > 10 && s + d <= 99 && s !== d) return twoNums(rnd, level, s + d, d, true); } }
    }
  }),
  fromTwo: (rnd: Rnd): Question[] => six((i, level) => {
    switch (i) {
      case 0: return fromTen(rnd, level, 10 * int(rnd, 4, 7), int(rnd, 2, 9));
      case 1: { for (;;) { const a = 10 * int(rnd, 5, 9), b = int(rnd, 12, a - 11); if (dO(b)) return fromTen(rnd, level, a, b); } }
      case 2: { for (;;) { const p = sub2R(rnd, [55, 89]), q = sub2R(rnd, [55, 89]); if (p[0] - p[1] !== q[0] - q[1] && Math.abs(p[0] - p[1] - q[0] + q[1]) < 30) return cmpDiff(rnd, level, p, q); } }
      case 3: { for (;;) { const [a, b] = sub2R(rnd, [61, 99]), c = int(rnd, 12, 29); if (dO(c) && a - b - c >= 11 && c !== b) return eqQ(rnd, level, `${a} ${M} ${b} ${M} ${c} = ___`, [[a - b, `That is only the first step: then take away ${c}.`], [backW(a, b) - c, `${onesW(dO(a))} ${dO(a) === 1 ? "is" : "are"} fewer than ${dO(b)}: break a ten. ${a} ${M} ${b} = ${a - b}.`]], `${a} ${M} ${b} = ${a - b}, then ${a - b} ${M} ${c}:`, "", {}, 100); } }
      case 4: { for (;;) { const [a, b] = sub2R(rnd, [65, 99]), c = int(rnd, a - b + 11, 99); if (c !== a && dO(c) && c - (a - b) !== b && c > b) return eqQ(rnd, level, `${a} ${M} ${b} = ${c} ${M} ___`, [[b, `${b} is taken from ${a}; ${c} needs a different number to leave ${a - b}.`], [a - b, `${a - b} is the difference; the blank is what is taken from ${c}.`]], "", "", {}, 100); } }
      default: { const [a, b] = sub2R(rnd, [65, 99]); return whatTaken(rnd, level, a, a - b); }
    }
  }),
  complete: (rnd: Rnd): Question[] => six((i, level) => {
    switch (i) {
      case 0: { const [a, b] = sub2(rnd, [91, 99]), n = a - b; return eqQ(rnd, level, `${a} ${M} ___ = ${n}`, [[n, `${n} is the difference; the blank is what is taken.`], [b + 10, `${b + 10} is a ten too many.`]], `${a} ${M} ${n} = ${b}, so`, "", {}, 200); }
      case 1: { for (;;) { const [a, b] = sub2(rnd, [45, 79]), c = int(rnd, 2, 9), n = a - b - c; if (dO(a) - dO(b) > c && n >= 11) return eqQ(rnd, level, `___ ${M} ${b} ${M} ${c} = ${n}`, [...(n - b - c > b + c ? [[n - b - c, "Add back, do not take away again."]] as [number, string][] : []), [n + b, `${c} was taken away too: add back both.`], ...(n > b ? [[n + c, `${b} was taken away too: add back both.`]] as [number, string][] : [])], `Add back both: ${n} + ${b} + ${c} = ${a}:`, "", {}, 100); } }
      case 2: { const [a, b] = sub2R(rnd, [55, 89]), n = a - b; return eqQ(rnd, level, `${a} ${M} ___ = ${n}`, [[n, `${n} is the difference; the blank is what is taken.`], [backW(a, n), `${onesW(dO(a))} ${dO(a) === 1 ? "is" : "are"} fewer than ${dO(n)}: break a ten.`]], `${a} ${M} ${n} = ${b}, so`, "", {}, 100); }
      case 3: { const [a, b] = sub2R(rnd, [55, 89]), n = a - b; return eqQ(rnd, level, `___ ${M} ${b} = ${n}`, [...(n - b > b ? [[n - b, "Add back, do not take away again."]] as [number, string][] : []), [a - 10, `${dO(n)} + ${dO(b)} = ${onesW(dO(n) + dO(b))}, a new ten: ${n} + ${b} = ${a}.`]], `Add back: ${n} + ${b} = ${a}:`, "", {}, 100); }
      case 4: { for (;;) { const [c, d] = sub2R(rnd, [65, 99]), a = int(rnd, c - d + 12, 99); if (a !== c && dO(a) && a - (c - d) !== d && d < a) return eqQ(rnd, level, `${a} ${M} ___ = ${c} ${M} ${d}`, [[d, `${d} is taken from ${c}; ${a} needs a different number to leave ${c - d}.`], [c - d, `${c - d} is what both sides make; the blank is what is taken from ${a}.`]], "", "", {}, 100); } }
      default: { for (;;) { const a = int(rnd, 71, 99), b = int(rnd, 12, 29), c = int(rnd, 12, 29), n = a - b - c; if (n >= 11 && dO(a) && dO(b) && dO(c) && b !== c && dO(a) < dO(b) + dO(c)) return eqQ(rnd, level, `${a} ${M} ___ ${M} ${c} = ${n}`, [...(n > c ? [[b + c, `${a} ${M} ${n} = ${b + c}: that is both numbers taken; take away ${c} to find the blank.`]] as [number, string][] : [])], `${a} ${M} ${n} = ${b + c} is taken in all, and ${b + c} ${M} ${c} = ${b}:`, "", {}, 100); } }
    }
  }),
  word: (rnd: Rnd): Question[] => six((i, level) => {
    switch (i) {
      case 0: { const [a, b] = sub2(rnd, [41, 69]); return storyQ6(rnd, level, "sell", a, b, 0, false); }
      case 1: { const [a, b] = sub2R(rnd, [41, 69]); return storyQ6(rnd, level, "jump", a, b, 0, false); }
      case 2: { const [a, b] = sub2R(rnd, [55, 89]); return storyQ6(rnd, level, "broken", a, b, 0, false); }
      case 3: { for (;;) { const x = int(rnd, 21, 59), y = int(rnd, 12, 38); if (x + y <= 99 && dO(x) + dO(y) > 10 && x !== y) return storyQ6(rnd, level, "gave", x, y, 0, false); } }
      case 4: { for (;;) { const x = int(rnd, 60, 90), y = int(rnd, 12, 35), z = int(rnd, 12, 35); if (x - y - z >= 11 && y !== z && dO(y) && dO(z)) return storyQ6(rnd, level, pick(rnd, ["seats", "spend"] as const), x, y, z, false); } }
      default: { for (;;) { const x = int(rnd, 31, 55), y = int(rnd, 12, 19); if (2 * x - y <= 99 && dO(x) && dO(x) < dO(y)) return storyQ6(rnd, level, "fewerAll", x, y, 0, false); } }
    }
  }),
  model: (rnd: Rnd): Question[] => six((i, level) => {
    switch (i) {
      case 0: { const [a, b] = sub2(rnd, [41, 69]); return storyQ6(rnd, level, "sell", a, b, 0, true); }
      case 1: { const [a, b] = sub2R(rnd, [41, 69]); return barPick6(rnd, level, "broken", a, b); }
      case 2: { const [a, b] = sub2R(rnd, [55, 89]); return storyQ6(rnd, level, "jump", a, b, 0, true); }
      case 3: { const [a, b] = sub2R(rnd, [55, 89]); return storyQ6(rnd, level, "moreThan", a, b, 0, true); }
      case 4: { for (;;) { const x = int(rnd, 31, 59), y = int(rnd, 12, 38); if (x + y <= 99 && dO(x) + dO(y) > 10 && x !== y) return storyEq6(rnd, level, "gave", x, y); } }
      default: { for (;;) { const x = int(rnd, 60, 95), y = int(rnd, 12, 35), z = int(rnd, 12, 35); if (x - y - z >= 11 && y !== z && dO(y) && dO(z)) return storyQ6(rnd, level, pick(rnd, ["seats", "spend"] as const), x, y, z, true); } }
    }
  }),
};

// ---- Topic 6 introductions (examples start at 100 or above, so they never answer a question) ----
const BLK6: IntroPart = { heading: "Taking away with blocks", text: "Rods are tens and cubes are ones. To take away ones, cross out single cubes; to take away tens, cross out rods. Then count what is left: the rods by tens, then the cubes. 10 rods and 8 cubes take away 3 rods and 5 cubes leaves 7 rods and 3 cubes." };
const ENOUGH6: IntroPart = { heading: "Enough single cubes?", text: "If there are enough single cubes, no rod is broken: from 10 rods and 6 cubes you can take 2 to 6 cubes, but 7, 8 or 9 need a broken rod. To find what was crossed out, compare the start with what is left. Two steps: take the first number away, then the next from what is left." };
const BREAK6: IntroPart = { heading: "Break a rod", text: "Too few single cubes? Break 1 rod into 10 cubes: the number stays the same. 10 rods and 3 cubes, 103, is 9 rods and 13 cubes. Take away 8: 13 cubes take away 8 leaves 5, so 9 rods and 5 cubes are left, 95." };
const MIST6: IntroPart = { heading: "Mistakes to avoid", text: "Never take the small ones from the big ones (3 from 8) instead of breaking a rod. The broken rod is not a rod any more, and its 10 cubes are not lost. Check: what is left and what was taken make the start." };
const CMP6: IntroPart = { heading: "Compare, and take away twice", text: "To compare two pictures, work out what each one leaves, then take the smaller from the bigger. To take away twice, take the first number, then the second from what is left, and break a rod each time the cubes are too few." };
const COL6: IntroPart = { heading: "Subtract in a column", text: "Write tens under tens and ones under ones. Subtract the ones first, then the tens. If the ones on top are fewer, break a ten: cross out the tens digit and write 1 less over it, and write 10 more ones over the ones. 103 take away 8: 13 take away 8 is 5, and 9 tens are left: 95." };
const ONES6: IntroPart = { heading: "Only the ones change", text: "A one-digit number not more than the ones changes only the ones digit; the tens stay: 108 take away 5 is 100 and 3. The number taken is the start take away what is left. From two numbers 20 apart, the same number taken leaves differences 20 apart. Several steps: one at a time." };
const PD6: IntroPart = { heading: "Partial differences", text: "Take a one-digit number in parts to get to a ten: 105 take away 8 is 105 take away 5, 100, then 3 more, 97. The parts make the number taken. Numbers greater than the ones digit need a broken ten. A missing start: add back every number taken. Twice in a row: break a ten each time." };
const PV6: IntroPart = { heading: "Tens from tens, ones from ones", text: "Take tens from tens and ones from ones: 10 tens and 8 ones take away 4 tens and 5 ones leaves 6 tens and 3 ones. Too few ones? First write the number with one ten less and 10 more ones: 10 tens and 3 ones is 9 tens and 13 ones." };
const DIG6: IntroPart = { heading: "Missing digits and mistakes", text: "A missing digit: try digits in the sentence, or work backwards: what is left and what was taken make the start. Mistakes: adding, taking only the tens or only the ones, taking the small ones from the big ones, or breaking a ten and taking one too many." };
const BRK26: IntroPart = { heading: "Break apart the number you take", text: "Break the number you take away into tens and ones, and take them one at a time: 112 take away 24 is 112 take away 20, 92, then 4 more, 88. If the ones cross a ten, stop on the ten: 92 take away 7 is 2 to get to 90, then 5 more, 85. Any parts work if they make the number." };
const STEPS6: IntroPart = { heading: "Checking the steps", text: "Check each step: is the subtraction right, and do the parts make the number taken? A step that takes the wrong part gives a wrong answer even when its subtraction is right. Two ways give the same answer only if their parts make the same number." };
const PRAC6: IntroPart = { heading: "Comparing differences", text: "To find the greatest or least difference, or one between two tens, work out each one. A sentence is true only if both sides are the same. The difference and the smaller number make the bigger number; the bigger number take away the difference is the smaller one." };
const FROM6: IntroPart = { heading: "From a ten, and more steps", text: "A number like 100 or 90 has no ones: break a ten to take ones away. 100 take away 6: 10 take away 6 leaves 4, and 9 tens stay: 94. To compare two differences, work out both. The number taken is the start take away what is left. Numbers on both sides: work out one side first." };
const COMP6: IntroPart = { heading: "Complete the subtraction sentence", text: "The number taken is missing: take what is left from the start. The start is missing: add what is left and every number taken. Numbers on both sides: work out the side you can, then make the other side the same. Three numbers: take away one, then the next." };
const WORD6: IntroPart = { heading: "Subtraction stories", text: "Sells, broken, how many more, \"that is 12 more than\": subtract. Given away and you know what is left: add back to find the start. Two steps: take away one part, then the other; or find the second person's number, then add both. Break a ten when the ones are too few." };
const MODEL6: IntroPart = { heading: "Bar diagrams", text: "A bar diagram shows a whole and its parts: the whole on top, the parts below, and a question mark on what the story asks. A part is missing: the whole take away the other parts. Two bars compare: the difference is the bigger take away the smaller." };

const T6I = {
  modOne: [BLK6, ENOUGH6, ex("10 rods and 6 cubes take away 4 cubes: **10 rods and 2 cubes**, 102.")],
  modOneR: [BREAK6, MIST6, CMP6],
  modTwo: [BLK6, ENOUGH6, CMP6],
  modTwoR: [BREAK6, MIST6, CMP6],
  pdOne: [COL6, ONES6],
  pdOneR: [COL6, PD6],
  pvNo: [COL6, PV6, DIG6],
  pvR: [COL6, PV6, DIG6],
  breakTwo: [BRK26, STEPS6],
  subNo: [COL6, PRAC6, ex("108 take away 45 is **63**: 6 tens and 3 ones.")],
  subR: [COL6, DIG6, PRAC6],
  fromTwo: [FROM6, DIG6],
  complete: [COMP6, ex("Some take away 46 leaves 58: 58 and 46 make **104**.")],
  word: [WORD6, ex("110 kites, 45 sold: 110 take away 45 is **65** left.")],
  model: [MODEL6, WORD6],
};

/** The chapters of Topic 6, in course order. */
export const CHAPTERS: GkChapter[] = [
  C("6.1.1", T6I.modOne, T6.modOne),
  C("6.1.2", T6I.modOneR, T6.modOneR),
  C("6.2.1", T6I.modTwo, T6.modTwo),
  C("6.2.2", T6I.modTwoR, T6.modTwoR),
  C("6.3.1", T6I.pdOne, T6.pdOne),
  C("6.3.2", T6I.pdOneR, T6.pdOneR),
  C("6.4.1", T6I.pvNo, T6.pvNo),
  C("6.4.2", T6I.pvR, T6.pvR),
  C("6.4.3", T6I.breakTwo, T6.breakTwo),
  C("6.4.4", T6I.subNo, T6.subNo),
  C("6.4.5", T6I.subR, T6.subR),
  C("6.5.1", T6I.fromTwo, T6.fromTwo),
  C("6.5.2", T6I.complete, T6.complete),
  C("6.6.1", T6I.word, T6.word),
  C("6.7.1", T6I.model, T6.model),
];
