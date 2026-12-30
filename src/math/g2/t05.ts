// Math mode M9, Grade 2 Topic 5 (split from src/math/g2.ts, audit T2: one file per Topic).
// ==== Topic 5: Subtract Within 100 Using Strategies. Grade 1 Topics 11 and 16 already take away tens, subtract on the
// hundred chart (rows up, −9 and −19), take away with and without breaking a ten, break apart a one-digit number to get to a
// ten, find a missing part or start, and solve one-step stories. Topic 5 goes further (Common Core 2.NBT.B.5, 2.NBT.B.8,
// 2.NBT.B.9, 2.OA.A.1): counting back read as a subtraction, paths on the hundred chart, patterns that go down, open number
// lines back with any jumps (through a ten, a hidden stop, a jump to find, a wrong jump), a multiple of 10 in one jump and
// the same difference, counting on to subtract, checks and fact families with two-digit numbers, breaking apart read
// backwards, compensation (a ten taken away, then the extra added back; both numbers moved), ways to make a number with
// subtraction, subtraction tables, one- and two-step stories, and subtraction sentences for stories and pictures, critiqued ====
import { cap, ex, type GkChapter, int, NAMES, pick, type Rnd, shuffled, six } from "../gk";
import type { IntroPart, Level, Question } from "../course";
import { numQ, textQ } from "../g1";
import type { CountPic } from "../../render/art-count";
import { C, checked, dO, dT, E, eqQ, ev, fillIn, type Kind, M, OBJ, offW, onesW, open, sides, solve, story, tensW, termsOf, total } from "./shared";
import { argueBoth } from "./t01";
import { jumpsW, stopsOf, up10 } from "./t03";

const B5 = (k: number) => `${k} ${k === 1 ? "bag" : "bags"}`;
/** a − b, both two-digit (no tens), a from a0 to a1, at least `dLo` left; `reg`: a ten must be broken (the ones of a are
 * fewer than the ones of b), or not. */
export function subP(rnd: Rnd, [a0, a1]: [number, number], reg?: boolean, dLo = 11, bLo = 12): [number, number] {
  for (;;) {
    const a = int(rnd, a0, a1), b = int(rnd, bLo, Math.max(bLo, a - dLo));
    if (!dO(a) || !dO(b) || a - b < dLo || b === a - b) continue;
    if (reg !== undefined && (dO(a) < dO(b)) !== reg) continue;
    return [a, b];
  }
}
/** a − k, k one-digit and at least 2 more than the ones of a (a ten is broken; both parts 2 or more), a from a0 to a1. */
export function subP1(rnd: Rnd, [a0, a1]: [number, number]): [number, number] {
  for (;;) { const a = int(rnd, a0, a1), k = int(rnd, 5, 9); if (dO(a) >= 2 && k - dO(a) >= 2 && dO(a) !== k - dO(a)) return [a, k]; }
}
/** b just under a ten (its ones 7, 8 or 9) and a − b at least 11. */
function subNear(rnd: Rnd, [a0, a1]: [number, number]): [number, number] {
  for (;;) { const a = int(rnd, a0, a1), b = int(rnd, 17, 89); if (dO(b) >= 7 && dO(a) && a - b >= 11 && a - up10(b) >= 1) return [a, b]; }
}

// ---- 5-1: one less, ten less, on the hundred chart ----
/** "Start at 86 and count back: 76, 66, 65, 64. Which subtraction did you do?" */
function countBack5(rnd: Rnd, level: Level, a: number, t: number, o: number): Question {
  const l = [...Array.from({ length: t }, (_, j) => a - 10 * (j + 1)), ...Array.from({ length: o }, (_, j) => a - 10 * t - j - 1)], b = 10 * t + o, f = (x: number) => `${a} ${M} ${x}`, end = l[l.length - 1];
  const cands: [number, string][] = [[10 * o + t, `The jumps of 10 are the tens: ${tensW(t)} and ${onesW(o)} make ${b}, not ${10 * o + t}.`], [t + o, `From ${a} to ${l[0]} is 10 less, not 1 less: ${tensW(t)} and ${onesW(o)} make ${b}.`],
    [b + 10, `It counts back by 10 only ${t === 1 ? "once" : `${t} times`}: ${tensW(t)} and ${onesW(o)} make ${b}.`], [b + 1, `From ${a} back to ${end} is ${tensW(t)} and ${onesW(o)}: ${b}, not ${b + 1}.`], [b - 1, `From ${a} back to ${end} is ${tensW(t)} and ${onesW(o)}: ${b}, not ${b - 1}.`]];
  return textQ(level, `Start at ${a} and count back: ${l.join(", ")}. Which subtraction did you do?`, f(b), shuffled(rnd, cands.filter(([x]) => x !== b && x > 0 && x < a)).map(([x, w]) => [f(x), w]), `${f(b)}. ${cap(tensW(t))} and ${onesW(o)} less: ${a} ${M} ${b} = ${a - b}.`);
}
const LESS: [string, number][] = [["1 less", -1], ["10 less", -10], ["1 more", 1], ["10 more", 10], ["11 less", -11]];
/** "Mei says 10 less than 64 is 63. What did Mei do?" */
function wrongLess(rnd: Rnd, level: Level, n: number, asked: 1 | 10): Question {
  const who = pick(rnd, NAMES), A = `${asked} less`, ops = LESS.filter(([, d]) => d !== -asked), [w, d] = pick(rnd, ops), claim = n + d;
  return textQ(level, `${who} says ${A} than ${n} is ${claim}. What did ${who} do?`, `${who} found ${w}, not ${A}`, ops.filter(([x]) => x !== w).map(([x, e]) => [`${who} found ${x}, not ${A}`, `${cap(x)} than ${n} is ${n + e}, not ${claim}.`]),
    `${who} found ${w}, not ${A}: ${w} than ${n} is ${claim}. ${cap(A)} than ${n} is ${n - asked}.`);
}
/** A part of the hundred chart (3 rows), the start shown and a box asked above it: "Which subtraction …?" */
function chartBack(rnd: Rnd, level: Level, top: [number, number]): Question {
  for (;;) {
    const from = 10 * int(rnd, ...top) + 1, kr = int(rnd, 1, 2), ar = int(rnd, 0, kr - 1), kc = int(rnd, 0, 9), ac = int(rnd, 0, 9), R = kr - ar, dc = ac - kc;
    if (!dc || Math.abs(dc) > 4) continue;
    const k = from + 10 * kr + kc, n = from + 10 * ar + ac, b = k - n, hide = Array.from({ length: 30 }, (_, j) => from + j).filter((x) => x !== k && x !== n), f = (x: number) => `${k} ${M} ${x}`;
    const path = `${R} ${R === 1 ? "row" : "rows"} up is ${10 * R} less, and ${Math.abs(dc)} ${Math.abs(dc) === 1 ? "box" : "boxes"} to the ${dc < 0 ? "left is" : "right is"} ${Math.abs(dc)} ${dc < 0 ? "less" : "more"}`;
    const cands = [...new Set([10 * R + dc, 10 * Math.abs(dc) + R, b + 10, b - 10, b + 1, b - 1])].filter((x) => x > 0 && x !== b && x < k);
    return textQ(level, "Which subtraction goes from the number shown to the box with the question mark?", f(b), shuffled(rnd, cands).map((x) => [f(x), `That lands on ${k - x}. ${cap(path)}: take away ${b}.`]), `${f(b)}. ${cap(path)}: ${k} ${M} ${b} = ${n}.`,
      { pic: { kind: "chart", hide, mark: [k], to: from + 29, from, ask: n } });
  }
}
const RULE5: [number, string][] = [[11, "10 less and 1 less"], [12, "10 less and 2 less"], [21, "20 less and 1 less"], [9, "10 less and 1 more"], [10, "10 less"], [1, "1 less"], [22, "20 less and 2 less"]];
const ruleW5 = (d: number) => RULE5.find(([x]) => x === d)![1];
/** "What comes next? 96, 85, 74, 63, ___" */
function patDown(rnd: Rnd, level: Level, d: number): Question {
  const a = int(rnd, 4 * d + 12, 99), l = [0, 1, 2, 3].map((j) => a - j * d), n = a - 4 * d, z = l[3];
  return numQ(level, `What comes next? ${l.join(", ")}, ___`, n, shuffled(rnd, [[z - 10, `${z} ${M} 10 = ${z - 10}: the rule is ${ruleW5(d)}.`], [z - 1, `${z} ${M} 1 = ${z - 1}: the rule is ${ruleW5(d)}.`], [z + d, `The numbers go down: take ${d} away, do not add it.`], [n + 10, `${z} ${M} ${d} = ${n}, not ${n + 10}.`], [n + 1, `${z} ${M} ${d} = ${n}, not ${n + 1}.`], [n - 1, `${z} ${M} ${d} = ${n}, not ${n - 1}.`]]),
    `${n}. Each number is ${ruleW5(d)} than the one before: ${z} ${M} ${d} = ${n}.`, {}, 100);
}
/** "Which rule makes the pattern 96, 85, 74, 63?" */
function patRuleDown(rnd: Rnd, level: Level, d: number): Question {
  const a = int(rnd, 3 * d + 12, 99), l = [0, 1, 2, 3].map((j) => a - j * d), r = (x: string) => `${cap(x)} each time`;
  return textQ(level, `Which rule makes the pattern ${l.join(", ")}?`, r(ruleW5(d)), shuffled(rnd, RULE5.filter(([x]) => x !== d)).map(([x, w]) => [r(w), `${cap(w)} than ${l[0]} is ${l[0] - x}, not ${l[1]}.`]), `${r(ruleW5(d))}. ${l[0]} ${M} ${d} = ${l[1]}, ${l[1]} ${M} ${d} = ${l[2]}, ${l[2]} ${M} ${d} = ${l[3]}.`);
}
/** "___ − 10 − 10 − 1 = 52" */
function missStartB(rnd: Rnd, level: Level, t: number, o: number, n: number): Question {
  const eq = `___ ${M} ${[...Array(t).fill(10), ...Array(o).fill(1)].join(` ${M} `)} = ${n}`, b = 10 * t + o;
  return eqQ(rnd, level, eq, [[n - b, "Taking away again goes below the number: add back to find the start."], [n + 10 * t, `That adds back only the tens; add back ${onesW(o)} too.`], [n + t + o, `The jumps of 10 are tens: add back ${tensW(t)} and ${onesW(o)}.`]], `${n} + ${b} = ${n + b}:`, "", {}, 100);
}

// ---- 5-2: open number lines back, and multiples of 10 ----
/** The jumps back through the ten on the way: the tens, back to the ten, the rest (the ones of b are more than those of a). */
const viaTenB = (a: number, b: number) => [-10 * dT(b), -dO(a), -(dO(b) - dO(a))];
/** "The open number line subtracts 74 − 25. Where does the last jump land?" (or with compensation: back 30, then ahead 1) */
function lineLandB(rnd: Rnd, level: Level, a: number, b: number, comp = false): Question {
  const s = a - b;
  if (comp) {
    const B = up10(b), u = B - b;
    return numQ(level, `The open number line subtracts ${a} ${M} ${b}: back ${B}, then ahead ${u}. Where does the last jump land?`, s, shuffled(rnd, [[a - B, `That is where the jump back of ${B} lands; ${B} is ${u} more than ${b}, so jump ahead ${u}.`], [a - B - u, `The last jump goes ahead, not back: ${a - B} + ${u} = ${s}.`], [s + 10, `${a} ${M} ${B} = ${a - B}, not ${a - B + 10}.`], [s - 10, `That is ten too few: ${a} ${M} ${B} = ${a - B}, then ahead ${u} is ${s}.`], [s + 1, `${a - B} + ${u} = ${s}, not ${s + 1}.`]]),
      `${s}. ${a} ${M} ${B} = ${a - B}, then ahead ${u}: ${s}.`, { pic: open(a, [-B, u]) }, 100);
  }
  const T = 10 * dT(b), o = dO(b), reg = dO(a) < o;
  return numQ(level, `The open number line subtracts ${a} ${M} ${b}. Where does the last jump land?`, s, shuffled(rnd, [
    ...(reg ? [[s + 10, `${a - T} ${M} ${o} goes past the ten ${10 * dT(a - T)}: ${s}, not ${s + 10}.`]] as [number, string][] : []), [a - T, `That is where the jump of ${M}${T} lands; then jump back ${o} more.`], [a - dT(b) - o, `The first jump is ${tensW(dT(b))}: ${M}${T}, not ${M}${dT(b)}.`],
    [s - 10, `The jumps are ${M}${T} and ${M}${o}: ${a - T}, then ${s}, not ${s - 10}.`], [s + 1, `${a - T} ${M} ${o} = ${s}, not ${s + 1}.`], [s - 1, `${a - T} ${M} ${o} = ${s}, not ${s - 1}.`]]),
    `${s}. ${a} ${M} ${T} = ${a - T}, then ${a - T} ${M} ${o} = ${s}.`, { pic: open(a, [-T, -o]) }, 100);
}
/** "Which number was taken away from 74 on the open number line?" (the end shown). */
function lineTakenB(rnd: Rnd, level: Level, a: number, b: number, via: boolean): Question {
  const st = via ? viaTenB(a, b) : [-10 * dT(b), -dO(b)], J = st.map((x) => -x), s = a - b, rest = total(J.slice(1));
  return numQ(level, `Which number was taken away from ${a} on the open number line?`, b, shuffled(rnd, [[J[0], `That is only the first jump; take all the jumps: ${E(...J)} = ${b}.`], [rest, `That leaves out the jump of ${M}${J[0]}: ${E(...J)} = ${b}.`], [s, `${s} is where the line ends; what was taken away is the jumps: ${E(...J)} = ${b}.`],
    [b + 10, `${E(...J)} = ${b}, not ${b + 10}.`], [b - 1, `${E(...J)} = ${b}, not ${b - 1}.`], [b + 1, `${E(...J)} = ${b}, not ${b + 1}.`]]),
    `${b}. The jumps back are ${E(...J)} = ${b}: ${a} ${M} ${b} = ${s}.`, { pic: open(a, st, { end: true }) }, 100);
}
/** "One stop on the open number line has no number. Which number goes there?" (any stop, the start too). */
function stopHidden(rnd: Rnd, level: Level, a: number, st: number[], j: number): Question {
  const stops = stopsOf(a, st), n = stops[j], step = j === 0 ? (st[0] > 0 ? `${stops[1]} ${M} ${st[0]}` : `${stops[1]} + ${-st[0]}`) : st[j - 1] < 0 ? `${stops[j - 1]} ${M} ${-st[j - 1]}` : `${stops[j - 1]} + ${st[j - 1]}`;
  const back = j === 0 ? (st[0] > 0 ? stops[1] + st[0] : stops[1] + st[0]) : stops[j - 1] - st[j - 1];
  const cands: [number, string][] = [[n + 10, `That is a ten too many: look at the tens again. ${step} = ${n}.`], [n - 10, `That is a ten too few: look at the tens again. ${step} = ${n}.`], [n + 1, `That is one too many: look at the ones again. ${step} = ${n}.`], [n - 1, `That is one too few: look at the ones again. ${step} = ${n}.`],
    [back, j === 0 ? `The first jump starts at the missing stop: go from ${stops[1]} the other way, ${step} = ${n}.` : `The jump ${jumpsW([st[j - 1]])} goes ${st[j - 1] < 0 ? "back" : "ahead"}: ${step} = ${n}.`]];
  return numQ(level, "One stop on the open number line has no number. Which number goes there?", n, shuffled(rnd, cands).filter(([x]) => x > 0),
    `${n}. ${step} = ${n}${j === 0 ? `; from ${n} the jumps reach ${stops[stops.length - 1]}` : ""}.`, { pic: open(a, st, { end: true, hide: [j] }) }, 100);
}
/** "The open number line takes 27 away from 74. How big is the jump with the question mark?" */
function lineJumpB(rnd: Rnd, level: Level, a: number, b: number): Question {
  const st = viaTenB(a, b), j = int(rnd, 0, 2), k = -st[j], others = st.filter((_, x) => x !== j).map((x) => -x), rest = total(others);
  return numQ(level, `The open number line takes ${b} away from ${a}. How big is the jump with the question mark?`, k, shuffled(rnd, [[b, `${b} is all the jumps together; the others are ${E(...others)} = ${rest}.`], [k + 10, `${rest} + ${k + 10} = ${rest + k + 10}, not ${b}.`], [k + 1, `${rest} + ${k + 1} = ${b + 1}, not ${b}.`], [Math.abs(k - 10), `${rest} + ${Math.abs(k - 10)} = ${rest + Math.abs(k - 10)}, not ${b}.`], [k + 2, `${rest} + ${k + 2} = ${b + 2}, not ${b}.`]] as [number, string][]).filter(([x]) => x !== k && x > 0),
    `${k}. All the jumps take away ${b}: ${b} ${M} ${rest} = ${k}.`, { pic: open(a, st, { end: true, askStep: j }) }, 100);
}
/** "Which jumps take 27 away from 74 and stop on a ten on the way?" */
function whichViaB(rnd: Rnd, level: Level, a: number, b: number): Question {
  const [t, u, r] = viaTenB(a, b).map((x) => -x), J = (l: number[]) => jumpsW(l.map((x) => -x)), right = J([t, u, r]);
  const ok = (l: number[]) => total(l) === b && stopsOf(a, l.map((x) => -x)).slice(1, -1).some((x) => x % 10 === 0);
  const cands = shuffled(rnd, [[t, r, u], [t, u, r + 1], [t + 10, u, r], [t, u + 1, r - 1], [t, u - 1, r + 1], [t - 10, u, r], [t, u, r + 2], [t, u, r - 1]]).filter((l) => l.every((x) => x > 0) && !ok(l))
    .map((l): [string, string] => [J(l), total(l) !== b ? `${E(...l)} = ${total(l)}, not ${b}.` : `${a} ${M} ${l[0]} = ${a - l[0]}, then ${M} ${l[1]} = ${a - l[0] - l[1]}: no stop is a ten.`]);
  return textQ(level, `Which jumps take ${b} away from ${a} and stop on a ten on the way?`, right, cands, `${right}. ${a} ${M} ${t} = ${a - t}, ${M} ${u} = ${a - t - u}, a ten, ${M} ${r} = ${a - b}.`);
}
/** "Tao subtracts 74 − 25 on an open number line with a jump of −30 and a jump of −5. Is one of the jumps wrong?" */
function lineWrongB(rnd: Rnd, level: Level, a: number, b: number): Question {
  const who = pick(rnd, NAMES), T = 10 * dT(b), o = dO(b), kind = pick(rnd, ["tens", "ones", "none"] as const), s = a - b;
  const x = kind === "tens" ? pick(rnd, [T + 10, T - 10].filter((v) => v >= 10 && a - v - o > 0)) : T, y = kind === "ones" ? pick(rnd, [o + 1, o - 1, o + 2].filter((v) => v >= 1 && v <= 9)) : o;
  const F = (j: number, v: number) => `The ${M}${j === 0 ? x : y}: it should be ${M}${v}`, both = "Both jumps are right";
  const ans = kind === "tens" ? F(0, T) : kind === "ones" ? F(1, o) : both;
  const cands: [string, string][] = [[both, `${a} ${M} ${x} ${M} ${y} = ${a - x - y}, not ${s}: a jump is wrong.`],
    ...[x + 10, x - 10, x + 20].filter((v) => v >= 10 && v + y !== b && a - v - y > 0).map((v): [string, string] => [F(0, v), `With ${M}${v} the line ends at ${a - v - y}, not ${s}.`]),
    ...[y + 1, y - 1, y + 2, y - 2].filter((v) => v >= 1 && v <= 9 && x + v !== b).map((v): [string, string] => [F(1, v), `With ${M}${v} the line ends at ${a - x - v}, not ${s}.`])];
  return textQ(level, `${who} subtracts ${a} ${M} ${b} on an open number line with a jump of ${M}${x} and a jump of ${M}${y}. Is one of the jumps wrong?`, ans, shuffled(rnd, cands), `${ans}. ${b} is ${tensW(dT(b))} and ${onesW(o)}: jumps of ${M}${T} and ${M}${o} end at ${s}.`);
}
/** "The open number line takes 40 away from 76 in one jump. Where does it land?" */
function oneJumpT(rnd: Rnd, level: Level, a: number, k: number): Question {
  const s = a - 10 * k;
  return numQ(level, `The open number line takes ${10 * k} away from ${a} in one jump. Where does it land?`, s, shuffled(rnd, [[a - k, `${10 * k} is ${tensW(k)}, not ${onesW(k)}: ${a} ${M} ${10 * k} = ${s}.`], [s + 10, `${tensW(dT(a))} take away ${tensW(k)} is ${tensW(dT(a) - k)}: ${s}, not ${s + 10}.`], [s - 10, `${tensW(dT(a))} take away ${tensW(k)} is ${tensW(dT(a) - k)}: ${s}, not ${s - 10}.`], [s + 1, `Only the tens change; the ${onesW(dO(a))} stay: ${s}.`], [a + 10 * k, `The jump goes back: take ${10 * k} away, do not add it.`]]),
    `${s}. ${cap(tensW(dT(a)))} take away ${tensW(k)} is ${tensW(dT(a) - k)}, and the ${onesW(dO(a))} stay: ${s}.`, { pic: open(a, [-10 * k]) }, 100);
}
/** "What is the tens digit of 76 − 40?" (or the ones digit). */
function digitSubT(rnd: Rnd, level: Level, a: number, k: number, which: "tens" | "ones"): Question {
  const t = dT(a), o = dO(a), n = which === "tens" ? t - k : o, why = `${a} ${M} ${10 * k} = ${a - 10 * k}`;
  const cands: [number, string][] = which === "tens" ? [[t, `Taking away tens changes the tens digit: ${why}.`], [o, `${o} is the ones digit: ${why}.`], [n + 1, `${t} tens take away ${k} tens is ${t - k} tens: ${why}.`], [n - 1, `${t} tens take away ${k} tens is ${t - k} tens: ${why}.`], [k, `${k} is how many tens are taken away: ${why}.`]]
    : [[Math.abs(o - k), `${10 * k} has no ones: the ones digit stays ${o}. ${cap(why)}.`], [t - k, `${t - k} is the tens digit: ${why}.`], [o + 1, `The ones do not change: ${why}.`], [o - 1, `The ones do not change: ${why}.`], [0, `The ones of ${a} stay: ${why}.`], [t, `${t} is the tens digit of ${a}; the ones stay: ${why}.`], [o + 2, `The ones do not change: ${why}.`]];
  return numQ(level, `What is the ${which} digit of ${a} ${M} ${10 * k}?`, n, shuffled(rnd, cands).filter(([x]) => x !== n), `${n}. ${cap(why)}: ${which === "tens" ? `${tensW(t)} take away ${tensW(k)} is ${tensW(t - k)}` : "taking away tens leaves the ones as they are"}.`, {}, 9);
}
/** "Which subtraction has the same answer as 76 − 40?" (both numbers 10 more or 10 less). */
function sameDiffT(rnd: Rnd, level: Level, a: number, k: number): Question {
  const d = a - 10 * k, up = a + 10 <= 99 && (rnd() < 0.5 || k < 2), R = up ? `${a + 10} ${M} ${10 * (k + 1)}` : `${a - 10} ${M} ${10 * (k - 1)}`;
  const w = [`${a + 10} ${M} ${10 * k}`, `${a} ${M} ${10 * (k + 1)}`, `${a - 10} ${M} ${10 * k}`, `${a} ${M} ${10 * (k - 1)}`, `${a + 10} ${M} ${10 * (k - 1)}`, `${a - 10} ${M} ${10 * (k + 1)}`].filter((o) => { const [x, y] = termsOf(o); return y >= 10 && x <= 99 && x > y && ev(o) !== d; });
  return textQ(level, `Which subtraction has the same answer as ${a} ${M} ${10 * k}?`, R, shuffled(rnd, w).map((o) => [o, `${o} = ${ev(o)}, not ${d}: both numbers must be 10 ${up ? "more" : "less"}.`]), `${R}. Both numbers are 10 ${up ? "more" : "less"}, so the difference stays ${d}.`);
}
/** "Ana has 85 stamps. Ana gives away 2 bags of 10 stamps, then 3 more bags of 10. How many stamps does Ana have now?" */
function tensStoryB(rnd: Rnd, level: Level, a: number, k1: number, k2: number): Question {
  const N = pick(rnd, NAMES), O = pick(rnd, OBJ)[1], s = a - 10 * (k1 + k2);
  return numQ(level, `${N} has ${a} ${O}. ${N} gives away ${B5(k1)} of 10 ${O}, then ${k2} more ${k2 === 1 ? "bag" : "bags"} of 10. How many ${O} does ${N} have now?`, s, shuffled(rnd, [
    [a - k1 - k2, `Each bag has 10: ${B5(k1 + k2)} of 10 are ${10 * (k1 + k2)}, not ${k1 + k2}.`], [a - 10 * k1, `That is only the first ${B5(k1)}; then ${10 * k2} more go.`], [s + 10, `${B5(k1 + k2)} of 10 are ${10 * (k1 + k2)}: ${s}, not ${s + 10}.`], [s - 10, `${B5(k1 + k2)} of 10 are ${10 * (k1 + k2)}: ${s}, not ${s - 10}.`], [s + 1, `${a} ${M} ${10 * (k1 + k2)} = ${s}, not ${s + 1}.`]]),
    `${s}. ${cap(B5(k1 + k2))} of 10 are ${tensW(k1 + k2)}: ${a} ${M} ${10 * (k1 + k2)} = ${s}.`, {}, 100);
}
/** "Mei has 86 kites. Tao has 20 fewer kites than Mei. Kai has 30 fewer kites than Tao. How many kites does Kai have?" */
function chainLess(rnd: Rnd, level: Level, a: number, k: number, j: number): Question {
  const [N, P, Q] = shuffled(rnd, NAMES), O = pick(rnd, OBJ)[1], s = a - 10 * k - 10 * j;
  return numQ(level, `${N} has ${a} ${O}. ${P} has ${10 * k} fewer ${O} than ${N}. ${Q} has ${10 * j} fewer ${O} than ${P}. How many ${O} does ${Q} have?`, s, shuffled(rnd, [
    [a - 10 * k, `${a - 10 * k} is how many ${P} has; ${Q} has ${10 * j} fewer.`], [a - 10 * j, `${Q} has ${10 * j} fewer than ${P}, not than ${N}: ${P} has ${a - 10 * k}.`], [a - k - j, `${10 * k} and ${10 * j} are tens: take away ${tensW(k + j)}.`], [s + 10, `${a} ${M} ${10 * k} ${M} ${10 * j} = ${s}, not ${s + 10}.`], [s - 10, `${a} ${M} ${10 * k} ${M} ${10 * j} = ${s}, not ${s - 10}.`]]),
    `${s}. Two steps: ${P} has ${a} ${M} ${10 * k} = ${a - 10 * k}, and ${Q} has ${a - 10 * k} ${M} ${10 * j} = ${s}.`, {}, 100);
}

// ---- 5-3: count on to subtract, and addition with subtraction ----
/** The jumps up from b to a: to the next ten, the tens, the ones. */
const upSteps = (b: number, a: number) => [up10(b) - b, 10 * dT(a) - up10(b), dO(a)].filter((x) => x > 0);
/** b and a two-digit (no tens), at least 2 tens apart, so counting on has three jumps. */
function upPair(rnd: Rnd, [a0, a1]: [number, number]): [number, number] {
  for (;;) { const a = int(rnd, a0, a1), b = int(rnd, 12, a - 11); if (dO(a) && dO(b) && dT(a) - dT(b) >= 2 && a - b !== b) return [a, b]; }
}
/** "The jumps go from 46 to 72. What is 72 − 46?" */
function upDiff(rnd: Rnd, level: Level, a: number, b: number): Question {
  const st = upSteps(b, a), d = a - b;
  return numQ(level, `The jumps go from ${b} to ${a}. What is ${a} ${M} ${b}?`, d, shuffled(rnd, [[a, `${a} is where the jumps end; the difference is the jumps: ${E(...st)} = ${d}.`], [st[1], `That is only the jump of ${st[1]}; add all the jumps: ${E(...st)} = ${d}.`], [st[0] + st[2], `That leaves out the jump of ${st[1]}: ${E(...st)} = ${d}.`], [d + 10, `${E(...st)} = ${d}, not ${d + 10}.`], [d - 10, `${E(...st)} = ${d}, not ${d - 10}.`], [d + 1, `${E(...st)} = ${d}, not ${d + 1}.`]]),
    `${d}. Add the jumps: ${E(...st)} = ${d}.`, { pic: open(b, st, { end: true }) }, 100);
}
/** "To find 72 − 46, Lea counts on from 46 to the next ten first. How big is that first jump?" */
function firstUp(rnd: Rnd, level: Level, a: number, b: number): Question {
  const who = pick(rnd, NAMES), u = up10(b) - b;
  return numQ(level, `To find ${a} ${M} ${b}, ${who} counts on from ${b} to the next ten first. How big is that first jump?`, u, shuffled(rnd, [[dO(b), `${dO(b)} is the ones of ${b}; ${b} needs ${u} to make ${up10(b)}.`], [10 - dO(a), `${b} + ${10 - dO(a)} = ${b + 10 - dO(a)}: not a ten.`], [u + 1, `${b} + ${u + 1} = ${up10(b) + 1}: past the ten.`], [u - 1, `${b} + ${u - 1} = ${up10(b) - 1}: not yet the ten.`], [10, `${b} + 10 = ${b + 10}: not a ten.`]] as [number, string][]).filter(([x]) => x > 0 && x !== u),
    `${u}. ${b} + ${u} = ${up10(b)}, the next ten; then jump on to ${a}.`, {}, 10);
}
/** "The open number line counts on from 38 to 75. How big is the jump with the question mark?" */
function upAsk(rnd: Rnd, level: Level, a: number, b: number): Question {
  const st = upSteps(b, a), j = int(rnd, 0, st.length - 1), k = st[j], d = a - b, others = st.filter((_, x) => x !== j);
  return numQ(level, `The open number line counts on from ${b} to ${a}. How big is the jump with the question mark?`, k, shuffled(rnd, [[d, `${d} is all the jumps together; this is one of them.`], [k + 10, `${E(...others)} + ${k + 10} = ${d + 10}, not ${d}.`], [k - 10, `${E(...others)} + ${k - 10} = ${d - 10}, not ${d}.`], [k + 1, `${E(...others)} + ${k + 1} = ${d + 1}, not ${d}.`], [k - 1, `${E(...others)} + ${k - 1} = ${d - 1}, not ${d}.`]] as [number, string][]).filter(([x]) => x > 0 && x !== k),
    `${k}. From ${b} to ${a} is ${d}: ${d} ${M} ${total(others)} = ${k}.`, { pic: open(b, st, { end: true, askStep: j }) }, 100);
}
/** "Which jumps count on from 46 to 72 and stop on tens?" */
function whichUp(rnd: Rnd, level: Level, a: number, b: number): Question {
  const [u, T, o] = upSteps(b, a), d = a - b, right = jumpsW([u, T, o]);
  const ok = (l: number[]) => total(l) === d && stopsOf(b, l).slice(1, -1).every((x) => x % 10 === 0);
  const cands = shuffled(rnd, [[u + 1, T, o - 1], [u, T + 10, o], [o, T, u], [u, T, o + 1], [u - 1, T, o + 1], [u, T - 10, o], [u, T, o - 1], [u + 1, T, o], [u, T, o + 2], [u + 2, T, o - 2]]).filter((l, j, all) => l.every((x) => x > 0) && !ok(l) && all.findIndex((x) => x.join() === l.join()) === j)
    .map((l): [string, string] => [jumpsW(l), total(l) !== d ? `${E(...l)} = ${total(l)}: they do not reach ${a}.` : `${b} + ${l[0]} = ${b + l[0]}: not a ten.`]);
  return textQ(level, `Which jumps count on from ${b} to ${a} and stop on tens?`, right, cands, `${right}. ${b} + ${u} = ${up10(b)}, + ${T} = ${up10(b) + T}, + ${o} = ${a}: ${a} ${M} ${b} = ${d}.`);
}
/** "Mei has 46 stamps. How many more stamps does Mei need to have 72?" */
function storyUp(rnd: Rnd, level: Level, a: number, b: number): Question {
  const N = pick(rnd, NAMES), O = pick(rnd, OBJ)[1], d = a - b, st = upSteps(b, a);
  return numQ(level, `${N} has ${b} ${O}. How many more ${O} does ${N} need to have ${a}?`, d, shuffled(rnd, [[a, `${a} is how many ${N} wants. Count on from ${b} to ${a}.`], [a + b, `Do not add: count on from ${b} to ${a}.`], [d + 10, `Count on from ${b}: ${E(...st)} = ${d}, not ${d + 10}.`], [d - 10, `Count on from ${b}: ${E(...st)} = ${d}, not ${d - 10}.`], [d + 1, `Do not count the ${b} itself: ${E(...st)} = ${d}.`]]),
    `${d}. Count on from ${b} to ${a}: ${E(...st)} = ${d}.`, {}, 100);
}
/** "Which addition checks 72 − 46 = 26?" */
function addCheck5(rnd: Rnd, level: Level, n: number, k: number): Question {
  const r = n - k;
  return textQ(level, `Which addition checks ${n} ${M} ${k} = ${r}?`, `${r} + ${k} = ${n}`, shuffled(rnd, [[`${r} + ${k} = ${n + 10}`, `It is false: ${r} + ${k} = ${n}.`], [`${r + 1} + ${k} = ${n + 1}`, `It uses ${r + 1}: add what is left, ${r}, and what was taken, ${k}.`], [`${r} + ${k - 10} = ${n - 10}`, `It uses ${k - 10}: what was taken is ${k}.`], [`${r} + ${k} = ${n - 1}`, `It is false: ${r} + ${k} = ${n}.`]].filter(([o]) => !/(^|\s)-?\d*-|\b0\b/.test(o.replace(/ = .*/, "")) && termsOf(o.split(" = ")[0]).every((x) => x > 0)) as [string, string][]),
    `${r} + ${k} = ${n}. What is left and what was taken make what there was at the start.`);
}
/** "Three facts of a fact family: … Which fact is missing?" with two-digit numbers. */
function famMissing5(rnd: Rnd, level: Level, a: number, b: number): Question {
  const s = a + b, facts = shuffled(rnd, [`${a} + ${b} = ${s}`, `${b} + ${a} = ${s}`, `${s} ${M} ${a} = ${b}`, `${s} ${M} ${b} = ${a}`]), miss = facts[3], bump = (f: string, d: number) => f.replace(/\d+$/, (x) => String(Number(x) + d));
  return textQ(level, `Three facts of a fact family: ${facts.slice(0, 3).join(", ")}. Which fact is missing?`, miss, shuffled(rnd, [[`${Math.max(a, b)} ${M} ${Math.min(a, b)} = ${Math.abs(a - b)}`, `It is true, but it uses ${Math.abs(a - b)}: the family's numbers are ${a}, ${b} and ${s}.`], [bump(miss, 10), `It is false: ${sides(bump(miss, 10))}`], [bump(miss, -1), `It is false: ${sides(bump(miss, -1))}`]] as [string, string][]),
    `${miss}. A fact family of ${a}, ${b} and ${s} has two additions and two subtractions; this one is not in the list.`);
}
/** "46 + 26 = 72. Use it: 72 − 26 = ___" */
function useAdd(rnd: Rnd, level: Level, a: number, b: number): Question {
  const s = a + b;
  return eqQ(rnd, level, `${s} ${M} ${b} = ___`, [[b, `${s} take away ${b} leaves the other part, not ${b}.`], [s + b, "Take away, do not add."], [a + 10, `${a} + ${b} = ${s}, so the part left is ${a}.`]], `${a} + ${b} = ${s}, so`, `${a} + ${b} = ${s}. Use it:`, {}, 100);
}
/** "Which subtraction fact goes with 38 + 25 = 63?" */
function famGoes(rnd: Rnd, level: Level, a: number, b: number): Question {
  const s = a + b, [x, y] = rnd() < 0.5 ? [a, b] : [b, a], R = `${s} ${M} ${x} = ${y}`;
  return textQ(level, `Which subtraction fact goes with ${a} + ${b} = ${s}?`, R, shuffled(rnd, [[`${Math.max(a, b)} ${M} ${Math.min(a, b)} = ${Math.abs(a - b)}`, `It is true, but it uses ${Math.abs(a - b)}: the facts use ${a}, ${b} and ${s}.`], [`${s} ${M} ${x} = ${y + 10}`, `It is false: ${s} ${M} ${x} = ${y}.`], [`${s} ${M} ${x + 10} = ${y - 10}`, `It is true, but it uses ${x + 10} and ${y - 10}: the facts use ${a}, ${b} and ${s}.`], [`${s} ${M} ${x} = ${y - 1}`, `It is false: ${s} ${M} ${x} = ${y}.`]].filter(([o]) => numsIn5(o).every((v) => v > 0)) as [string, string][]),
    `${R}. ${a} + ${b} = ${s}, so ${s} take away one part leaves the other.`);
}
const numsIn5 = (o: string) => (o.match(/\d+/g) ?? []).map(Number);
/** "Mei says 72 − 46 = 36. Check with addition: is Mei right?" */
function claimSub(rnd: Rnd, level: Level, n: number, k: number): Question {
  const who = pick(rnd, NAMES), r = n - k, c = pick(rnd, [r, r + 10, r - 10, r + 1].filter((x) => x > 0)), ok = c === r, A = (y: string, v: number) => `${y}: ${k} + ${c} = ${v}`;
  const ans = ok ? A("Yes", n) : A("No", k + c);
  const w: [string, string][] = ok ? [[A("No", n + 10), `${k} + ${c} = ${n}, not ${n + 10}: ${who} is right.`], [A("No", n - 1), `${k} + ${c} = ${n}, not ${n - 1}: ${who} is right.`], [A("No", n + 1), `${k} + ${c} = ${n}, not ${n + 1}: ${who} is right.`]]
    : [[A("Yes", n), `${k} + ${c} = ${k + c}, not ${n}: ${who} is not right.`], [A("No", k + c + 10), `${k} + ${c} = ${k + c}, not ${k + c + 10}.`], [A("No", k + c - 1), `${k} + ${c} = ${k + c}, not ${k + c - 1}.`]];
  return textQ(level, `${who} says ${n} ${M} ${k} = ${c}. Check with addition: is ${who} right?`, ans, w, `${ans}. What is left and what was taken must make ${n}: ${ok ? "they do" : `${n} ${M} ${k} = ${r}`}.`);
}
/** "Which does NOT belong to the fact family of 38, 25 and 63?" */
function famNot(rnd: Rnd, level: Level, a: number, b: number): Question {
  const s = a + b, R = `${Math.max(a, b)} ${M} ${Math.min(a, b)} = ${Math.abs(a - b)}`, fam = shuffled(rnd, [`${a} + ${b} = ${s}`, `${b} + ${a} = ${s}`, `${s} ${M} ${a} = ${b}`, `${s} ${M} ${b} = ${a}`]).slice(0, 3);
  return textQ(level, `Which does NOT belong to the fact family of ${a}, ${b} and ${s}?`, R, fam.map((f) => [f, `It belongs: it is true and uses ${a}, ${b} and ${s}.`]), `${R}. It is true, but it uses ${Math.abs(a - b)}, not ${s}.`);
}

// ---- 5-4: break apart a one-digit number to subtract ----
/** "To subtract 63 − 8, Lea breaks apart 8 to get to a ten first. Which parts does Lea take away, in order?" */
function breakParts(rnd: Rnd, level: Level, a: number, k: number): Question {
  const who = pick(rnd, NAMES), u = dO(a), r = k - u, P = (x: number, y: number) => `${x}, then ${y}`;
  return textQ(level, `To subtract ${a} ${M} ${k}, ${who} breaks apart ${k} to get to a ten first. Which parts does ${who} take away, in order?`, P(u, r), shuffled(rnd, [
    [P(r, u), `${a} ${M} ${r} = ${a - r}: that is not a ten.`], [P(u + 1, r - 1), `${a} ${M} ${u + 1} = ${a - u - 1}: that is past the ten.`], [P(u - 1, r + 1), `${a} ${M} ${u - 1} = ${a - u + 1}: that is not yet the ten.`], [P(u, r + 1), `${u} and ${r + 1} make ${k + 1}, not ${k}.`], [P(u, r - 1), `${u} and ${r - 1} make ${k - 1}, not ${k}.`]].filter(([o]) => !/\b0\b/.test(o) && o !== P(u, r)) as [string, string][]),
    `${P(u, r)}. ${a} ${M} ${u} = ${a - u}, the ten; then ${a - u} ${M} ${r} = ${a - k}.`);
}
/** "The open number line takes 8 from 63 by getting to a ten first. How big is the jump with the question mark?" */
function lineTenB(rnd: Rnd, level: Level, a: number, k: number): Question {
  const u = dO(a), r = k - u;
  return numQ(level, `The open number line takes ${k} from ${a} by getting to a ten first. How big is the jump with the question mark?`, r, shuffled(rnd, [[k, `${k} is both jumps together; the first is ${u}.`], [u, `The first jump is ${u}, to ${a - u}; the rest of ${k} is ${r}.`], [r + 1, `${u} + ${r + 1} = ${k + 1}, not ${k}.`], [r + 10, `The rest of ${k} is ${r}, not ${r + 10}.`], [10 - r, `${u} + ${10 - r} = ${u + 10 - r}, not ${k}.`]] as [number, string][]).filter(([x]) => x > 0 && x !== r),
    `${r}. ${a} ${M} ${u} = ${a - u}, then ${r} more: ${u} + ${r} = ${k}.`, { pic: open(a, [-u, -r], { end: true, askStep: 1 }) }, 100);
}
/** "Which subtraction can you do by breaking apart 8 into 3 first, then 5, to get to a ten?" */
function revBreakB(rnd: Rnd, level: Level, a: number, k: number): Question {
  const u = dO(a), f = (x: number) => `${x} ${M} ${k}`;
  const w = shuffled(rnd, [a - 1, a + 1, a - 2, a + 2, a - 3, a + 3, a + 4, a - 4].filter((x) => dO(x) && dT(x) === dT(a) && dO(x) !== u && dO(x) < k));
  return textQ(level, `Which subtraction can you do by breaking apart ${k} into ${u} first, then ${k - u}, to get to a ten?`, f(a), w.map((x) => [f(x), `${x} ${M} ${u} = ${x - u}: not a ten. ${x} needs ${dO(x)} taken away first.`]), `${f(a)}. ${a} ${M} ${u} = ${a - u}, a ten; then ${a - u} ${M} ${k - u} = ${a - k}.`);
}
/** "63 − 8 = ___ − 5" (Grade 1 asks "43 − 7 = 40 − ___"; here the ten on the way is the unknown). */
function eqBreak(rnd: Rnd, level: Level, a: number, k: number): Question {
  const u = dO(a), r = k - u;
  return eqQ(rnd, level, `${a} ${M} ${k} = ___ ${M} ${r}`, [[a, `${a} ${M} ${r} takes away only part of ${k}: take the ${u} first.`], [a - u + 10, `Taking ${u} from ${a} goes down to ${a - u}, not up to ${a - u + 10}.`], [a - k, `${a - k} is the difference; the blank is the ten on the way.`]], `${k} is ${u} and ${r}, and ${a} ${M} ${u} = ${a - u}:`, "", {}, 100);
}
/** "Mei takes 8 away from a number in the 60s by breaking 8 into 3 and 5 to get to a ten. What is the difference?" */
function mysteryB(rnd: Rnd, level: Level, d: number, k: number, u: number): Question {
  const who = pick(rnd, NAMES), a = 10 * d + u, s = a - k, r = k - u;
  return numQ(level, `${who} takes ${k} away from a number in the ${d}0s by breaking ${k} into ${u} and ${r} to get to a ten. What is the difference?`, s, shuffled(rnd, [
    [10 * d, `That is the ten ${who} reaches first; then ${r} more go.`], [a, `${a} is the number; take ${k} away from it.`], [10 * d - k, `The number is not ${10 * d}: taking ${u} reaches ${10 * d}, so it is ${a}.`], [s + 10, `${10 * d} ${M} ${r} = ${s}, not ${s + 10}.`], [s + 1, `${10 * d} ${M} ${r} = ${s}, not ${s + 1}.`]]),
    `${s}. Taking ${u} reaches ${10 * d}, so the number is ${a}; ${10 * d} ${M} ${r} = ${s}.`, {}, 100);
}
/** "Ana takes 8 from 63: 63 − 3 = 60, then 60 − 5 = 45. What is the right difference?" */
function errBreak(rnd: Rnd, level: Level, a: number, k: number): Question {
  const who = pick(rnd, NAMES), u = dO(a), r = k - u, s = a - k, w = pick(rnd, [s - 10, s + 1, s - 1, a - u + r]);
  return numQ(level, `${who} takes ${k} from ${a}: ${a} ${M} ${u} = ${a - u}, then ${a - u} ${M} ${r} = ${w}. What is the right difference?`, s, shuffled(rnd, [
    [w, `${a - u} ${M} ${r} = ${s}, not ${w}.`], [a - u, `${a - u} is the ten on the way; ${r} more must go.`], [s + 10, `${a - u} ${M} ${r} = ${s}, not ${s + 10}.`], [s - 10, `Taking ${r} from ${a - u} does not take a ten: ${s}.`], [s + 1, `${a - u} ${M} ${r} = ${s}, not ${s + 1}.`], [s - 1, `${a - u} ${M} ${r} = ${s}, not ${s - 1}.`]]),
    `${s}. The first step is right; ${a - u} ${M} ${r} = ${s}.`, {}, 100);
}

// ---- 5-5: compensation ----
/** "The open number line jumps back, then ahead. Which number was taken away from 74?" */
function compTakenB(rnd: Rnd, level: Level, a: number, b: number): Question {
  const B = up10(b), u = B - b;
  return numQ(level, `The open number line jumps back, then ahead. Which number was taken away from ${a}?`, b, shuffled(rnd, [[B, `That leaves out the jump ahead: ${B} ${M} ${u} = ${b}.`], [B + u, `The jump of ${u} goes ahead, so it gives back ${u}: ${B} ${M} ${u} = ${b}.`], [a - b, `${a - b} is where the line ends; what was taken away is ${B} ${M} ${u} = ${b}.`], [b - 10, `${B} ${M} ${u} = ${b}, not ${b - 10}.`], [b + 10, `${B} ${M} ${u} = ${b}, not ${b + 10}.`]]),
    `${b}. Back ${B}, ahead ${u}: ${B} ${M} ${u} = ${b}, so ${a} ${M} ${b} = ${a - b}.`, { pic: open(a, [-B, u], { end: true }) }, 100);
}
/** "Lea subtracts 74 − 29 with a jump of −30. How far ahead is the jump with the question mark?" */
function compAheadB(rnd: Rnd, level: Level, a: number, b: number): Question {
  const who = pick(rnd, NAMES), B = up10(b), u = B - b;
  return numQ(level, `${who} subtracts ${a} ${M} ${b} with a jump of ${M}${B}. How far ahead is the jump with the question mark?`, u, shuffled(rnd, [[10 - u, `${B} ${M} ${10 - u} = ${B - 10 + u}, not ${b}.`], [u + 1, `${B} ${M} ${u + 1} = ${b - 1}, not ${b}.`], [u + 2, `${B} ${M} ${u + 2} = ${b - 2}, not ${b}.`], [u + 10, `${B} ${M} ${u + 10} = ${b - 10}, not ${b}.`]] as [number, string][]).filter(([x]) => x !== u && x > 0),
    `${u}. ${B} is ${u} more than ${b}, so jump ahead ${u}: ${a - B} + ${u} = ${a - b}.`, { pic: open(a, [-B, u], { end: true, askStep: 1 }) }, 100);
}
/** "Which jumps take 29 away from 74 with a jump of tens back, then a jump ahead?" */
function compWhichB(rnd: Rnd, level: Level, a: number, b: number): Question {
  const B = up10(b), u = B - b, right = jumpsW([-B, u]);
  const w: [string, string][] = shuffled(rnd, [[jumpsW([-B, -u]), `${B} + ${u} = ${B + u}, not ${b}: the second jump goes ahead.`], [jumpsW([-(B - 10), u]), `${B - 10} ${M} ${u} = ${B - 10 - u}, not ${b}.`], ...(a - B - 10 >= 0 ? [[jumpsW([-(B + 10), u]), `${B + 10} ${M} ${u} = ${B + 10 - u}, not ${b}.`]] as [string, string][] : []), [jumpsW([-B, 10 - u]), `${B} ${M} ${10 - u} = ${B - 10 + u}, not ${b}.`]]);
  return textQ(level, `Which jumps take ${b} away from ${a} with a jump of tens back, then a jump ahead?`, right, w.filter(([o]) => !/[+−]0\b/.test(o) && o !== right), `${right}. ${b} is ${u} less than ${B}: ${a} ${M} ${B} = ${a - B}, ahead ${u} is ${a - b}.`);
}
/** "Sam subtracts 74 − 28 with a jump of −30, then a jump of −2. Which jump is wrong?" */
function compFixB(rnd: Rnd, level: Level, a: number, b: number): Question {
  const who = pick(rnd, NAMES), B = up10(b), u = B - b, s = a - b, ans = `The ${M}${u}: it should be +${u}`;
  return textQ(level, `${who} subtracts ${a} ${M} ${b} with a jump of ${M}${B}, then a jump of ${M}${u}. Which jump is wrong?`, ans, shuffled(rnd, [
    [`The ${M}${B}: it should be ${M}${B - 10}`, `${a} ${M} ${B - 10} ${M} ${u} = ${a - B + 10 - u}, not ${s}.`], [`The ${M}${u}: it should be ${M}${10 - u}`, `${a} ${M} ${B} ${M} ${10 - u} = ${a - B - 10 + u}, not ${s}.`], ["Both jumps are right", `${a} ${M} ${B} ${M} ${u} = ${a - B - u}, not ${s}.`], ...(a - B - 10 - u >= 0 ? [[`The ${M}${B}: it should be ${M}${B + 10}`, `${a} ${M} ${B + 10} ${M} ${u} = ${a - B - 10 - u}, not ${s}.`]] : [])].filter(([o]) => !/[−]0\b/.test(o)) as [string, string][]),
    `${ans}. ${M}${B} takes away ${u} too many, so the next jump gives ${u} back: ${a - B} + ${u} = ${s}.`);
}
/** "Kai subtracts 74 − 28 by taking away 30 instead: 74 − 30 = 44. What must Kai do next?" */
function compNextB(rnd: Rnd, level: Level, a: number, b: number): Question {
  const who = pick(rnd, NAMES), B = up10(b), u = B - b, t = a - B, s = a - b, R = `Add ${u}: ${s}`;
  return textQ(level, `${who} subtracts ${a} ${M} ${b} by taking away ${B} instead: ${a} ${M} ${B} = ${t}. What must ${who} do next?`, R, shuffled(rnd, [
    [`Take away ${u}: ${t - u}`, `${B} is ${u} more than ${b}, so ${who} took away ${u} too many: add ${u} back.`], [`Nothing: ${t}`, `${who} took away ${B}, ${u} more than ${b}: add ${u} back.`], [`Add ${10 - u}: ${t + 10 - u}`, `${B} is ${u} more than ${b}, not ${10 - u} more.`]]),
    `${R}. ${B} is ${u} more than ${b}: ${t} + ${u} = ${s}.`);
}
/** "74 − 28 = 74 − 30 + ___" */
function eqComp1(rnd: Rnd, level: Level, a: number, b: number): Question {
  const B = up10(b), u = B - b;
  return eqQ(rnd, level, `${a} ${M} ${b} = ${a} ${M} ${B} + ___`, [[10 - u, `${B} is ${u} more than ${b}, not ${10 - u} more.`], [b, `Only the extra taken away comes back: ${B} ${M} ${b} = ${u}.`], [u + 10, `${B} is ${u} more than ${b}, not ${u + 10} more.`]], `${B} takes away ${u} too many, so add ${u} back:`, "", {}, 100);
}
/** "Which subtraction has the same answer as 74 − 28, and takes away a ten?" */
function sameDiffB(rnd: Rnd, level: Level, a: number, b: number): Question {
  const B = up10(b), u = B - b, d = a - b, R = `${a + u} ${M} ${B}`;
  const w = [`${a - u} ${M} ${B}`, `${a} ${M} ${B}`, `${a + u} ${M} ${B + 10}`, `${a + u + 1} ${M} ${B}`, `${a + u - 1} ${M} ${B}`].filter((o) => ev(o) !== d && termsOf(o)[0] <= 99);
  return textQ(level, `Which subtraction has the same answer as ${a} ${M} ${b}, and takes away a ten?`, R, shuffled(rnd, w).map((o) => [o, `${o} = ${ev(o)}, not ${d}: add the same number to both.`]), `${R}. Both numbers are ${u} more, so the difference stays ${d}.`);
}
/** "74 − 28 = ___ − 30" */
function eqComp2(rnd: Rnd, level: Level, a: number, b: number): Question {
  const B = up10(b), u = B - b;
  return eqQ(rnd, level, `${a} ${M} ${b} = ___ ${M} ${B}`, [[a - u, `${b} became ${B}, ${u} more: the first number must be ${u} more too, not less.`], [a, `${a} ${M} ${B} takes away ${u} too many.`]], `${b} gets ${u} more, so ${a} gets ${u} more:`, "", {}, 100);
}
/** "Ana says 83 − 47 = 86 − 50. Is Ana right?" */
function claimCompB(rnd: Rnd, level: Level, a: number, b: number): Question {
  const who = pick(rnd, NAMES), B = up10(b), u = B - b, d = a - b, c = pick(rnd, [a + u, a - u, a]), ok = c === a + u;
  const No = (x: number) => `No: ${a} ${M} ${b} = ${x} ${M} ${B}`, yes = `Yes: both sides make ${d}`;
  const ans = ok ? yes : No(a + u), all: [string, string][] = [[yes, `${c} ${M} ${B} = ${c - B}, but ${a} ${M} ${b} = ${d}.`], [No(a + u), `${who} is right: ${a + u} ${M} ${B} = ${d} too.`], [No(a - u), `${a - u} ${M} ${B} = ${a - u - B}, not ${d}.`], [No(a), `${a} ${M} ${B} = ${a - B}, not ${d}.`]];
  return textQ(level, `${who} says ${a} ${M} ${b} = ${c} ${M} ${B}. Is ${who} right?`, ans, all.filter(([o]) => o !== ans), ok ? `${yes}. Both numbers got ${u} more: ${a + u} ${M} ${B} = ${d}.` : `${ans}. ${b} got ${u} more, so ${a} must get ${u} more: ${a + u} ${M} ${B} = ${d}.`);
}
/** "To subtract 83 − 47, Mei adds 3 to both numbers. Which subtraction does Mei do, and what is the difference?" */
function bothChangeB(rnd: Rnd, level: Level, a: number, b: number): Question {
  const who = pick(rnd, NAMES), B = up10(b), u = B - b, d = a - b, R = `${a + u} ${M} ${B} = ${d}`;
  return textQ(level, `To subtract ${a} ${M} ${b}, ${who} adds ${u} to both numbers. Which subtraction does ${who} do, and what is the difference?`, R, shuffled(rnd, [
    [`${a - u} ${M} ${B} = ${d - 2 * u}`, `${who} adds ${u} to ${a} too: ${a + u}, not ${a - u}.`], [`${a} ${M} ${B} = ${d - u}`, `${who} adds ${u} to ${a} too: ${a + u}.`], [`${a + u} ${M} ${B} = ${d + 10}`, `${a + u} ${M} ${B} = ${d}, not ${d + 10}.`], [`${a + u} ${M} ${B} = ${d - 10}`, `${a + u} ${M} ${B} = ${d}, not ${d - 10}.`]]),
    `${R}. When both numbers get the same more, the difference stays ${d}.`);
}

// ---- 5-6: ways to make a number with subtraction, subtraction tables ----
/** "Which subtraction makes 36?" */
function subMakes(rnd: Rnd, level: Level, n: number): Question {
  for (;;) {
    const b = int(rnd, 12, 99 - n), a = n + b; if (!dO(b) || !dO(a) || a > 99) continue;
    const R = `${a} ${M} ${b}`, w = [`${a} ${M} ${b + 10}`, `${a + 10} ${M} ${b}`, `${a} ${M} ${b - 1}`, `${a - 1} ${M} ${b}`, `${a} ${M} ${b + 1}`].filter((o) => { const [x, y] = termsOf(o); return x <= 99 && y >= 11 && x > y; });
    return textQ(level, `Which subtraction makes ${n}?`, R, shuffled(rnd, w).map((o) => [o, `${o} = ${ev(o)}, not ${n}.`]), `${R}. ${a} ${M} ${b} = ${n}: check with addition, ${n} + ${b} = ${a}.`);
  }
}
/** "Which is NOT a way to make 36?" (three subtractions make it; one is 10 or 1 off). */
function notWayB(rnd: Rnd, level: Level, n: number): Question {
  const ways: string[] = [];
  while (ways.length < 3) { const b = int(rnd, 12, 99 - n), o = `${n + b} ${M} ${b}`; if (dO(b) && n + b <= 99 && !ways.includes(o)) ways.push(o); }
  let bad = "";
  while (!bad) { const b = int(rnd, 12, 99 - n), d = pick(rnd, [10, -10, 1]), a = n + b; if (dO(b) && a <= 99 && b + d >= 11 && b + d < a) bad = `${a} ${M} ${b + d}`; }
  return textQ(level, `Which is NOT a way to make ${n}?`, bad, ways.map((o) => [o, `${o} = ${n}: it is a way.`]), `${bad}. It makes ${ev(bad)}, not ${n}.`);
}
/** "Which two numbers have a difference of 27? 64, 37, 47, 91" */
function pairDiff(rnd: Rnd, level: Level, n: number): Question {
  for (;;) {
    const x = int(rnd, n + 12, 99), l = shuffled(rnd, [x, x - n, int(rnd, 12, 99), int(rnd, 12, 99)]);
    if (new Set(l).size < 4 || l.some((v) => v < 11)) continue;
    const pairs: [number, number][] = [[0, 1], [0, 2], [0, 3], [1, 2], [1, 3], [2, 3]].map(([i, j]) => [Math.max(l[i], l[j]), Math.min(l[i], l[j])]);
    if (pairs.filter(([p, q]) => p - q === n).length !== 1 || pairs.some(([p, q]) => p - q === n + 10 || p - q === n - 10) === false) continue;
    const r = pairs.find(([p, q]) => p - q === n)!, w = shuffled(rnd, pairs.filter(([p, q]) => p - q !== n)).sort((p, q) => Math.abs(p[0] - p[1] - n) - Math.abs(q[0] - q[1] - n));
    return textQ(level, `Which two numbers have a difference of ${n}? ${l.join(", ")}`, `${r[0]} and ${r[1]}`, w.map(([p, q]) => [`${p} and ${q}`, `${p} ${M} ${q} = ${p - q}, not ${n}.`]), `${r[0]} and ${r[1]}. ${r[0]} ${M} ${r[1]} = ${n}.`);
  }
}
/** "Ways to make 36 with subtraction: 96 − 60, 86 − 50, ___, 66 − 30. What is missing?" */
function waysPatB(rnd: Rnd, level: Level, n: number, s: number): Question {
  for (;;) {
    const a0 = int(rnd, n + 3 * s + 11, 99), firsts = [0, 1, 2, 3].map((j) => a0 - j * s), at = int(rnd, 1, 2), f = (x: number) => `${x} ${M} ${x - n}`, x = firsts[at];
    if (firsts.some((v) => v - n < 10)) continue;
    const l = firsts.map((v, j) => (j === at ? "___" : f(v))).join(", ");
    const w: [string, string][] = [[`${x} ${M} ${x - n + 10}`, `${x} ${M} ${x - n + 10} = ${n - 10}, not ${n}.`], [`${x + (s === 1 ? 5 : 1)} ${M} ${x + (s === 1 ? 5 : 1) - n}`, `It makes ${n}, but the first numbers go down by ${s} each time: ${x}.`], [`${x} ${M} ${x - n - 1}`, `${x} ${M} ${x - n - 1} = ${n + 1}, not ${n}.`], [`${x - 1} ${M} ${x - n}`, `${x - 1} ${M} ${x - n} = ${n - 1}, not ${n}.`]];
    return textQ(level, `Ways to make ${n} with subtraction: ${l}. What is missing?`, f(x), shuffled(rnd, w.filter(([o]) => o !== f(x) && termsOf(o)[1] > 0 && termsOf(o)[0] <= 99)), `${f(x)}. Both numbers go down by ${s} each time, so the difference stays ${n}.`);
  }
}
/** "Which is a way to make 36 with three numbers?" (three-number subtractions). */
function threeWayB(rnd: Rnd, level: Level, n: number): Question {
  const mk = (m: number) => { for (;;) { const b = int(rnd, 11, 30), c = int(rnd, 11, 30), a = m + b + c; if (a <= 99 && b !== c && dO(b) && dO(c)) return `${a} ${M} ${b} ${M} ${c}`; } };
  const R = mk(n), w = [10, -10, 1].map((d) => mk(n + d)).filter((o) => ev(o) > 0);
  return textQ(level, `Which is a way to make ${n} with three numbers?`, R, w.map((o) => [o, `${o} = ${ev(o)}, not ${n}.`]), `${R}. ${termsOf(R)[0]} ${M} ${termsOf(R)[1]} = ${termsOf(R)[0] - termsOf(R)[1]}, then ${M} ${termsOf(R)[2]} = ${n}.`);
}
/** "How many ways can you make 30 by taking one of the numbers 10, 20 … 90 away from another?" */
function waysTensB(rnd: Rnd, level: Level, n: number): Question {
  const l = Array.from({ length: (90 - n) / 10 }, (_, j) => `${n + 10 * (j + 1)} ${M} ${10 * (j + 1)}`), k = l.length;
  return numQ(level, `How many ways can you make ${n} by taking one of the numbers 10, 20, 30, 40, 50, 60, 70, 80, 90 away from another one of them?`, k, shuffled(rnd, [[k + 1, `Only ${k}: ${l.join(", ")}.`], [k - 1, `There is one more: ${l.join(", ")}.`], [2 * k, `Each way is counted once: ${l.join(", ")}.`], [n / 10, `Count the subtractions, not the tens of ${n}: ${l.join(", ")}.`], [k + 2, `Only ${k}: ${l.join(", ")}.`]]),
    `${k}. ${l.join(", ")}.`, {}, 100);
}
const ioPicB = (rule: number | undefined, ins: number[], outs: number[], ask?: ["in" | "out", number]): CountPic => ({ kind: "io", op: "−", ...(rule === undefined ? {} : { rule }), ins, outs, ...(ask ? { ask } : {}) });
/** Four In numbers and a rule (take away k), every Out two-digit and not a ten; at least one In needs a ten broken. */
function ioNumsB(rnd: Rnd, r: [number, number]): [number, number[]] {
  for (;;) {
    const k = int(rnd, ...r), ins = shuffled(rnd, Array.from({ length: 99 - k - 10 }, (_, j) => j + k + 11)).slice(0, 4).sort((x, y) => x - y);
    if (dO(k) && ins.some((x) => dO(x) < dO(k)) && ins.every((x) => dO(x) && dO(x - k))) return [k, ins];
  }
}
/** "Use the rule. Which number goes in the box with the question mark?" (an Out, or with `inBox` an In). */
function ioBoxB(rnd: Rnd, level: Level, r: [number, number], inBox: boolean, findRule = false): Question {
  const [k, ins] = ioNumsB(rnd, r), outs = ins.map((x) => x - k), j = int(rnd, 0, 3), x = ins[j], y = outs[j], reg = dO(x) < dO(k);
  const n = inBox ? x : y, pic = ioPicB(findRule ? undefined : k, ins, outs, [inBox ? "in" : "out", j]), how = findRule ? `The rule is subtract ${k}: ${ins[(j + 1) % 4]} ${M} ${k} = ${outs[(j + 1) % 4]}. ` : "";
  const cands: [number, string][] = inBox ? [[y - k, "The In number is the bigger one: add the rule back, do not take it away."], [x + 10, `${x + 10} ${M} ${k} = ${y + 10}, not ${y}.`], [x - 10, `${x - 10} ${M} ${k} = ${y - 10}, not ${y}.`], [x + 1, `${x + 1} ${M} ${k} = ${y + 1}, not ${y}.`]]
    : [[y + 10, reg ? `${dO(x)} ones are fewer than ${dO(k)}: break a ten. ${x} ${M} ${k} = ${y}.` : `${x} ${M} ${k} = ${y}, not ${y + 10}.`], [y - 10, `${x} ${M} ${k} = ${y}, not ${y - 10}.`], [x - dT(k) - dO(k), `${k} is ${tensW(dT(k))} and ${onesW(dO(k))}: ${x} ${M} ${k} = ${y}.`], [x + k, "The rule takes away: do not add."], [y + 1, `${x} ${M} ${k} = ${y}, not ${y + 1}.`], [y - 1, `${x} ${M} ${k} = ${y}, not ${y - 1}.`]];
  return numQ(level, findRule ? "Find the rule first. Which number goes in the box with the question mark?" : "Use the rule. Which number goes in the box with the question mark?", n, shuffled(rnd, cands.filter(([v]) => v !== n && v > 0)),
    `${n}. ${how}${x} ${M} ${k} = ${y}.`, { pic }, 100);
}
/** "What is the rule of the table?" (subtract a number). */
function ioRuleB(rnd: Rnd, level: Level, r: [number, number]): Question {
  const [k, ins] = ioNumsB(rnd, r), outs = ins.map((x) => x - k), S = (v: number) => `Subtract ${v}`;
  return textQ(level, "What is the rule of the table?", S(k), shuffled(rnd, [[`Add ${k}`, `The Out numbers are smaller: the rule takes away. ${ins[0]} ${M} ${k} = ${outs[0]}.`], ...[k + 10, k - 10, k + 1, k - 1].filter((v) => v > 0).map((v): [string, string] => [S(v), `${ins[0]} ${M} ${v} = ${ins[0] - v}, not ${outs[0]}.`])]),
    `${S(k)}. ${ins[0]} ${M} ${k} = ${outs[0]}, ${ins[1]} ${M} ${k} = ${outs[1]}, and so on.`, { pic: ioPicB(undefined, ins, outs) });
}
/** "One Out number does not follow the rule. Which one?" */
function ioWrongB(rnd: Rnd, level: Level, r: [number, number]): Question {
  for (;;) {
    const [k, ins] = ioNumsB(rnd, r), j = int(rnd, 0, 3), outs = ins.map((x) => x - k), d = dO(ins[j]) < dO(k) ? 10 : pick(rnd, [10, 1, -1]);
    outs[j] += d;
    if (new Set(outs).size < 4 || outs[j] > 99 || outs[j] < 1) continue;
    return textQ(level, "One Out number does not follow the rule. Which one?", String(outs[j]), outs.filter((_, x) => x !== j).map((o, x) => { const i = x < j ? x : x + 1; return [String(o), `${ins[i]} ${M} ${k} = ${o}: it follows the rule.`]; }),
      `${outs[j]}. ${ins[j]} ${M} ${k} = ${ins[j] - k}, not ${outs[j]}.`, { pic: ioPicB(k, ins, outs) });
  }
}

// ---- 5-7 and 5-8: subtraction stories, sentences for stories and pictures ----
/** A Grade 2 subtraction story with two-digit numbers (the answer, its mistakes named). */
function subStory(rnd: Rnd, level: Level, kind: Kind, x: number, y: number, z = 0): Question {
  const st = story(rnd, kind, x, y, z), n = solve(st.eq), done = fillIn(st.eq, n), chk = (v: number) => `${offW(v, n)}. Check it in the equation: ${sides(fillIn(st.eq, v))}`;
  const c: [number, string][] = kind === "giveTwo" ? [[x - y, "That is only the first step: the second gift goes too."], [x - y + z, "Both are given away: take away both."], [x - z, `That leaves out the ${y} given first.`]]
    : kind === "bag" ? [[x - y, `That is only the first step: ${z} are put back.`], [x - y - z, `The ${z} are put back: add them, do not take them away.`]]
    : kind === "moreSmall" ? [[x + y, `"More" is about the one who has more: the other has ${y} fewer, so take away.`]]
    : [[x + y, kind === "fewer" ? "To compare, take the smaller number from the bigger one." : "Some are taken away: adding does not fit this story."]];
  const reg = kind !== "giveTwo" && kind !== "bag" && dO(x) < dO(y);
  c.push([n + 10, reg ? `The ones of ${y} are more than the ones of ${x}: break a ten. ${chk(n + 10)}` : chk(n + 10)], [n - 10, chk(n - 10)], [n + 1, chk(n + 1)], [n - 1, chk(n - 1)]);
  return numQ(level, st.q, n, c.filter(([o]) => o !== n && o > 0), `${n}. ${st.how}${checked(done)}`, { shuffle: true }, 100);
}
/** The subtraction sentence of a story (its numbers and its answer), among wrong ones; `writer`: someone wrote an addition. */
function subSent(rnd: Rnd, level: Level, kind: Kind, x: number, y: number, z: number, writer = false): Question {
  const st = story(rnd, kind, x, y, z), n = solve(st.eq), R = fillIn(st.eq, n), [L, v] = R.split(" = "), F = (d: number) => `${L} = ${Number(v) + d}`;
  const w = pick(rnd, NAMES.filter((q) => !st.q.includes(q))), pre = writer ? ` ${w} writes ${x} + ${y} = ${x + y}.` : "";
  const add = kind === "giveTwo" ? `${n} + ${y} + ${z} = ${x}` : kind === "startTake" ? `${x} + ${y} = ${n}` : kind === "fell" ? `${n} + ${y} = ${x}` : `${n} + ${y} = ${x}`;
  const cands: [string, string][] = shuffled(rnd, [[F(10), `${L} = ${v}, not ${Number(v) + 10}.`], [F(-10), `${L} = ${v}, not ${Number(v) - 10}.`], [F(1), `${L} = ${v}, not ${Number(v) + 1}.`],
    [add, "That is an addition sentence; the question asks for a subtraction sentence."],
    ...(kind === "giveTwo" ? [[`${x} ${M} ${y} = ${x - y}`, `That leaves out the ${z} given to the second friend.`]] as [string, string][] : []),
    ...(kind === "startTake" ? [[`${x} ${M} ${y} = ${x - y}`, `That takes the numbers you see away; the story asks how many there were at first: ${n}.`]] as [string, string][] : [])]);
  return textQ(level, `${st.q}${pre} Which subtraction sentence ${writer ? "is right" : "tells the story"}?`, R, cands.filter(([o]) => o !== R && !/(^|[^\d])-\d/.test(o)), `${R}. ${st.how}${checked(R)}`);
}
/** Blocks for a − b, b crossed out (rods and cubes), no ten broken. */
const blocksAway = (a: number, b: number): CountPic => ({ kind: "blocks", tens: dT(a), ones: dO(a), away: dT(b), awayOnes: dO(b) });
/** "Which subtraction sentence describes the blocks?" (or the open number line, the bar diagram, the bars). */
function picSub(rnd: Rnd, level: Level, what: string, a: number, b: number, pic: CountPic): Question {
  const d = a - b, R = `${a} ${M} ${b} = ${d}`, see = what.endsWith("s") ? "show" : "shows";
  const cands: [string, string][] = [[`${a} ${M} ${b} = ${d + 10}`, `${a} ${M} ${b} = ${d}, not ${d + 10}.`], [`${a} ${M} ${b} = ${d - 10}`, `${a} ${M} ${b} = ${d}, not ${d - 10}.`], [`${a} ${M} ${b + 10} = ${d - 10}`, `The ${what} ${see} ${b}, not ${b + 10}.`], [`${a + 10} ${M} ${b} = ${d + 10}`, `The ${what} ${see} ${a} at the start, not ${a + 10}.`], [`${a} ${M} ${b} = ${d + 1}`, `${a} ${M} ${b} = ${d}, not ${d + 1}.`]];
  return textQ(level, `Which subtraction sentence describes the ${what}?`, R, shuffled(rnd, cands).filter(([o]) => o !== R && numsIn5(o).every((x) => x > 0) && termsOf(o.split(" = ")[0])[0] <= 99), `${R}. ${what === "blocks" ? `There are ${a}, and ${b} are crossed out: ${d} are left.` : `${a} take away ${b} leaves ${d}.`}`, { pic });
}
/** "Which subtraction sentence does NOT describe the blocks?" */
function picSubNot(rnd: Rnd, level: Level, a: number, b: number): Question {
  const d = a - b, R = d - 10 >= 1 && b + 10 !== d ? `${a} ${M} ${b + 10} = ${d - 10}` : `${a} ${M} ${b + 1} = ${d - 1}`;
  return textQ(level, "Which subtraction sentence does NOT describe the blocks?", R, shuffled(rnd, [`${a} ${M} ${b} = ${d}`, `${a} ${M} ${d} = ${b}`, `${d} = ${a} ${M} ${b}`, `${b} = ${a} ${M} ${d}`]).slice(0, 3).map((o) => [o, `It describes the blocks: it uses ${a}, ${b} and ${d}.`]),
    `${R}. It is true, but ${b} are crossed out, not ${termsOf(R.split(" = ")[0])[1]}.`, { pic: blocksAway(a, b) });
}
/** a − b for crossed-out blocks: no ten broken, b has tens and ones. */
function blkPair(rnd: Rnd, [a0, a1]: [number, number]): [number, number] {
  for (;;) { const a = int(rnd, a0, a1), b = int(rnd, 11, a - 11); if (dO(b) && dO(a) > dO(b) && dT(b) < dT(a) && a - b !== b) return [a, b]; }
}

const T5 = {
  oneTen: (rnd: Rnd): Question[] => six((i, level) => {
    switch (i) {
      case 0: return countBack5(rnd, level, int(rnd, 45, 79), 1 + int(rnd, 0, 1), int(rnd, 1, 2));
      case 1: return wrongLess(rnd, level, int(rnd, 22, 88), pick(rnd, [1, 10] as const));
      case 2: return chartBack(rnd, level, [2, 4]);
      case 3: return patDown(rnd, level, pick(rnd, [11, 9]));
      case 4: return patRuleDown(rnd, level, pick(rnd, [21, 12, 22, 9]));
      default: { const t = int(rnd, 2, 3), o = int(rnd, 1, 3); return missStartB(rnd, level, t, o, int(rnd, 21, 99 - 10 * t - o)); }
    }
  }),
  lineSub: (rnd: Rnd): Question[] => six((i, level) => {
    switch (i) {
      case 0: { const [a, b] = subP(rnd, [45, 75], false); return lineLandB(rnd, level, a, b); }
      case 1: { const [a, b] = subP(rnd, [45, 79], false); return lineTakenB(rnd, level, a, b, false); }
      case 2: { const [a, b] = subP(rnd, [55, 89], true); return stopHidden(rnd, level, a, viaTenB(a, b), 2); }
      case 3: { const [a, b] = subP(rnd, [55, 89], true); return lineJumpB(rnd, level, a, b); }
      case 4: { const [a, b] = subP(rnd, [65, 99], true); return whichViaB(rnd, level, a, b); }
      default: { const [a, b] = subP(rnd, [65, 99], undefined, 15); return lineWrongB(rnd, level, a, b); }
    }
  }),
  subTens: (rnd: Rnd): Question[] => six((i, level) => {
    const ak = (lo: number, hi: number, k0: number, k1: number): [number, number] => { for (;;) { const a = int(rnd, lo, hi), k = int(rnd, k0, k1); if (dO(a) && a - 10 * k >= 11) return [a, k]; } };
    switch (i) {
      case 0: { const [a, k] = ak(45, 79, 2, 4); return oneJumpT(rnd, level, a, k); }
      case 1: { const [a, k] = ak(45, 79, 2, 4); return digitSubT(rnd, level, a, k, pick(rnd, ["tens", "ones"] as const)); }
      case 2: { const [a, k] = ak(52, 89, 2, 5); return sameDiffT(rnd, level, a, k); }
      case 3: { const a = int(rnd, 61, 89), k1 = int(rnd, 1, 2), k2 = int(rnd, 1, 2); return dO(a) && a - 10 * (k1 + k2) >= 11 ? tensStoryB(rnd, level, a, k1, k2) : tensStoryB(rnd, level, 87, k1, k2); }
      case 4: { for (;;) { const [a, k] = ak(55, 89, 3, 6), j = int(rnd, 1, 2); if (a + 10 * j <= 99) return eqQ(rnd, level, `${a} ${M} ${10 * k} = ___ ${M} ${10 * (k + j)}`, [[a - 10 * j, `${10 * (k + j)} is ${10 * j} more than ${10 * k}, so the first number must be ${10 * j} more too, not less.`], [a, `${a} ${M} ${10 * (k + j)} takes away ${10 * j} too many.`]], `${a} ${M} ${10 * k} = ${a - 10 * k}, and ${a - 10 * k} + ${10 * (k + j)} = ${a + 10 * j}:`, "", {}, 100); } }
      default: { for (;;) { const a = int(rnd, 71, 99), k = int(rnd, 2, 4), j = int(rnd, 1, 3); if (dO(a) && a - 10 * (k + j) >= 11 && k !== j) return chainLess(rnd, level, a, k, j); } }
    }
  }),
  countOn: (rnd: Rnd): Question[] => six((i, level) => {
    switch (i) {
      case 0: { const [a, b] = upPair(rnd, [45, 75]); return upDiff(rnd, level, a, b); }
      case 1: { const [a, b] = upPair(rnd, [45, 79]); return firstUp(rnd, level, a, b); }
      case 2: { const [a, b] = upPair(rnd, [55, 89]); return upAsk(rnd, level, a, b); }
      case 3: { const [a, b] = upPair(rnd, [55, 89]); return whichUp(rnd, level, a, b); }
      case 4: { const [a, b] = upPair(rnd, [65, 99]); return stopHidden(rnd, level, b, upSteps(b, a), 0); }
      default: { const [a, b] = upPair(rnd, [65, 99]); return storyUp(rnd, level, a, b); }
    }
  }),
  relate: (rnd: Rnd): Question[] => six((i, level) => {
    const ab = (r: [number, number]): [number, number] => { for (;;) { const [s, b] = subP(rnd, r, true); const a = s - b; if (a !== 2 * b && b !== 2 * a && Math.abs(a - b) >= 11) return [a, b]; } };
    switch (i) {
      case 0: { const [n, k] = subP(rnd, [45, 75], true, 21, 21); return addCheck5(rnd, level, n, k); }
      case 1: { const [a, b] = ab([45, 79]); return famMissing5(rnd, level, a, b); }
      case 2: { const [a, b] = ab([55, 89]); return useAdd(rnd, level, a, b); }
      case 3: { const [a, b] = ab([55, 89]); return famGoes(rnd, level, a, b); }
      case 4: { const [n, k] = subP(rnd, [65, 89], true); return claimSub(rnd, level, n, k); }
      default: { const [a, b] = ab([65, 99]); return famNot(rnd, level, a, b); }
    }
  }),
  breakOne: (rnd: Rnd): Question[] => six((i, level) => {
    switch (i) {
      case 0: { const [a, k] = subP1(rnd, [31, 59]); return breakParts(rnd, level, a, k); }
      case 1: { const [a, k] = subP1(rnd, [31, 59]); return lineTenB(rnd, level, a, k); }
      case 2: { const [a, k] = subP1(rnd, [51, 79]); return revBreakB(rnd, level, a, k); }
      case 3: { const [a, k] = subP1(rnd, [51, 79]); return eqBreak(rnd, level, a, k); }
      case 4: { const [a, k] = subP1(rnd, [61, 99]); return mysteryB(rnd, level, dT(a), k, dO(a)); }
      default: { const [a, k] = subP1(rnd, [61, 99]); return errBreak(rnd, level, a, k); }
    }
  }),
  compLine: (rnd: Rnd): Question[] => six((i, level) => {
    switch (i) {
      case 0: { const [a, b] = subNear(rnd, [45, 79]); return lineLandB(rnd, level, a, b, true); }
      case 1: { const [a, b] = subNear(rnd, [45, 79]); return compTakenB(rnd, level, a, b); }
      case 2: { const [a, b] = subNear(rnd, [55, 89]); return compAheadB(rnd, level, a, b); }
      case 3: { const [a, b] = subNear(rnd, [55, 89]); return stopHidden(rnd, level, a, [-up10(b), up10(b) - b], 1); }
      case 4: { const [a, b] = subNear(rnd, [65, 99]); return compWhichB(rnd, level, a, b); }
      default: { const [a, b] = subNear(rnd, [65, 99]); return compFixB(rnd, level, a, b); }
    }
  }),
  compSub: (rnd: Rnd): Question[] => six((i, level) => {
    const nr = (r: [number, number]): [number, number] => { for (;;) { const [a, b] = subNear(rnd, r); if (a + up10(b) - b <= 99) return [a, b]; } };
    switch (i) {
      case 0: { const [a, b] = subNear(rnd, [45, 79]); return compNextB(rnd, level, a, b); }
      case 1: { const [a, b] = subNear(rnd, [45, 79]); return eqComp1(rnd, level, a, b); }
      case 2: { const [a, b] = nr([55, 89]); return sameDiffB(rnd, level, a, b); }
      case 3: { const [a, b] = nr([55, 89]); return eqComp2(rnd, level, a, b); }
      case 4: { const [a, b] = nr([65, 96]); return claimCompB(rnd, level, a, b); }
      default: { const [a, b] = nr([65, 96]); return bothChangeB(rnd, level, a, b); }
    }
  }),
  waysSub: (rnd: Rnd): Question[] => six((i, level) => {
    switch (i) {
      case 0: return subMakes(rnd, level, int(rnd, 21, 49));
      case 1: return notWayB(rnd, level, int(rnd, 21, 49));
      case 2: return pairDiff(rnd, level, int(rnd, 21, 49));
      case 3: return waysPatB(rnd, level, int(rnd, 21, 45), pick(rnd, [10, 1]));
      case 4: return threeWayB(rnd, level, int(rnd, 21, 45));
      default: return waysTensB(rnd, level, 10 * int(rnd, 2, 6));
    }
  }),
  ioSub: (rnd: Rnd): Question[] => six((i, level) => {
    switch (i) {
      case 0: return ioBoxB(rnd, level, [11, 25], false);
      case 1: return ioBoxB(rnd, level, [12, 29], false);
      case 2: return ioRuleB(rnd, level, [13, 35]);
      case 3: return ioBoxB(rnd, level, [13, 35], true);
      case 4: return ioBoxB(rnd, level, [21, 45], pick(rnd, [true, false]), true);
      default: return ioWrongB(rnd, level, [21, 45]);
    }
  }),
  wordSub: (rnd: Rnd): Question[] => six((i, level) => {
    switch (i) {
      case 0: { const [a, b] = subP(rnd, [40, 70], false); return subStory(rnd, level, "takeFrom", a, b); }
      case 1: { const [a, b] = subP(rnd, [45, 75], true); return subStory(rnd, level, "fell", a, a - b); }
      case 2: { const [a, b] = subP(rnd, [55, 89], true); return subStory(rnd, level, "fewer", a, b); }
      case 3: { const [a, b] = subP(rnd, [55, 89], true); return subStory(rnd, level, "moreSmall", a, b); }
      case 4: { for (;;) { const x = int(rnd, 70, 99), y = int(rnd, 12, 35), z = int(rnd, 12, 35); if (x - y - z >= 11 && y !== z && dO(x) && dO(y) && dO(z)) return subStory(rnd, level, "giveTwo", x, y, z); } }
      default: { for (;;) { const x = int(rnd, 60, 95), y = int(rnd, 21, 45), z = int(rnd, 11, 25); if (x - y + z <= 99 && z < y && x - y >= 11 && dO(x) && dO(y) && dO(z) && z !== x - y) return subStory(rnd, level, "bag", x, y, z); } }
    }
  }),
  writeSub: (rnd: Rnd): Question[] => six((i, level) => {
    switch (i) {
      case 0: { const [a, b] = subP(rnd, [40, 70], undefined); return subSent(rnd, level, "takeFrom", a, b, 0); }
      case 1: { const [a, b] = subP(rnd, [45, 75], undefined); return subSent(rnd, level, "fewer", a, b, 0); }
      case 2: { const [a, b] = subP(rnd, [55, 89], true); return subSent(rnd, level, "fell", a, a - b, 0); }
      case 3: { const [a, b] = subP(rnd, [55, 89], true); return subSent(rnd, level, "moreSmall", a, b, 0, true); }
      case 4: { for (;;) { const x = int(rnd, 21, 60), y = int(rnd, 12, 38); if (x + y <= 99 && x + y >= 50 && x !== y && dO(x) && dO(y)) return subSent(rnd, level, "startTake", x, y, 0); } }
      default: { for (;;) { const x = int(rnd, 70, 99), y = int(rnd, 12, 35), z = int(rnd, 12, 35); if (x - y - z >= 11 && y !== z && dO(x) && dO(y) && dO(z)) return subSent(rnd, level, "giveTwo", x, y, z); } }
    }
  }),
  picSub: (rnd: Rnd): Question[] => six((i, level) => {
    switch (i) {
      case 0: { const [a, b] = blkPair(rnd, [35, 69]); return picSub(rnd, level, "blocks", a, b, blocksAway(a, b)); }
      case 1: { const [a, b] = subP(rnd, [45, 79], false); return picSub(rnd, level, "open number line", a, b, open(a, [-10 * dT(b), -dO(b)], { end: true })); }
      case 2: { const [a, b] = subP(rnd, [55, 89], true); return picSub(rnd, level, "bar diagram", a, b, { kind: "bar", parts: [b, a - b], ask: 1 }); }
      case 3: { const [a, b] = subP(rnd, [55, 89], true), [N, P] = shuffled(rnd, NAMES); return picSub(rnd, level, "bars", a, b, { kind: "barCmp", big: a, small: b, ask: "diff", names: [N, P] }); }
      case 4: { const [a, b] = blkPair(rnd, [55, 89]), d = a - b; return argueBoth(rnd, level, blocksAway(a, b), [a, b, d], [`${a} ${M} ${b} = ${d}`, `${a} ${M} ${d} = ${b}`, `${d} = ${a} ${M} ${b}`], [`${a} ${M} ${b} = ${d + 10}`, `${a} ${M} ${b + 1} = ${d - 1}`, `${a} ${M} ${b} = ${d - 1}`, `${a + 10} ${M} ${b} = ${d + 10}`]); }
      default: { const [a, b] = blkPair(rnd, [55, 89]); return picSubNot(rnd, level, a, b); }
    }
  }),
};

// ---- Topic 5 introductions (examples start at 100 or above, so they never answer a question) ----
const CHART5: IntroPart = { heading: "Back on the hundred chart", text: "One box to the left is 1 less; one row up is 10 less. From a number to a box higher up, count the rows (tens) and the boxes to the left (ones): together they are what is taken away. A box to the right gives 1 back." };
const BACK5: IntroPart = { heading: "Count back", text: "Back by 10 three times and by 1 twice takes away 3 tens and 2 ones, 32: 100, 90, 80, 70, 69, 68. 10 less changes the tens digit, 1 less the ones digit. A blank at the start: add back all that was taken." };
const PATB5: IntroPart = { heading: "Patterns that go down", text: "Find what is taken from one number to the next, then keep taking it. 10 less and 1 less takes 11 each time; 10 less and 1 more takes 9. 1 more and 10 more go up, not down." };
const OPENB5: IntroPart = { heading: "Back on an open number line", text: "Start at the first number and jump back: the tens, then the ones. Or stop on a ten on the way: back the tens, back to the ten, then the rest. All the jumps together are the number taken away; the last stop is the answer." };
const CHECKB5: IntroPart = { heading: "Missing stops and jumps", text: "A missing stop: from the stop before it, make the jump. A missing jump: the number taken away, less the other jumps. A wrong jump: the jumps must be the tens and the ones of the number taken away." };
const TENSB5: IntroPart = { heading: "Take away tens", text: "Taking away tens changes only the tens digit; the ones stay. 110 take away 40 is 70 in one jump. When both numbers get 10 more or 10 less, the difference stays the same. \"Fewer than\" twice: take away one, then the other." };
const UPB5: IntroPart = { heading: "Count on to subtract", text: "To subtract, start at the smaller number and count on to the bigger one: to the next ten first, then the tens, then the ones. From 64 to 100: 6 to 70, then 30: 36. The jumps together are the difference, and how many more are needed." };
const RELB5: IntroPart = { heading: "Addition checks subtraction", text: "What is left and what was taken make what there was: 36 and 64 make 100, so 100 take away 36 leaves 64. Two parts and their whole make a fact family: two additions and two subtractions. The difference of the two parts does not belong." };
const BRKB5: IntroPart = { heading: "Break apart to get to a ten", text: "To take away a one-digit number, take away the ones first to get to a ten, then the rest. 103 take away 8: 3 to get to 100, then 5 more: 95. The parts are taken away in that order, and they make the number." };
const COMPB5: IntroPart = { heading: "Compensation", text: "To take away a number just under a ten, take away the ten, then add back the extra. 100 take away 29: back 30 to 70, then ahead 1 to 71. On an open number line: a jump back, then a jump ahead, never two jumps back." };
const SAMEB5: IntroPart = { heading: "Same difference", text: "Add the same number to both numbers and the difference stays the same: 100 take away 29 is like 101 take away 30, both 71. Add only to the number taken away, and the answer changes." };
const WAYSB5: IntroPart = { heading: "Ways with subtraction", text: "Many subtractions make one number: 100 take away 30, 99 take away 29 and 98 take away 28 all make 70. When both numbers go down by the same, the difference stays. Check each way with addition. With three numbers, take away one, then the next." };
const IOB5: IntroPart = { heading: "Subtraction tables", text: "The rule says what to take away: each In number take away the rule is its Out number. A missing In: the Out plus the rule. No rule shown: an In and its Out show it. Outs smaller than the Ins mean subtract." };
const STORYB5: IntroPart = { heading: "Subtraction stories", text: "Taken away, given away, fell, what is left or how many fewer: subtract. \"Has 12 more than\" says the other has 12 fewer: take away. Two steps: take away the first, then do the second; putting back adds. Break a ten when the ones are too few." };
const SENTB5: IntroPart = { heading: "Subtraction sentences", text: "Write what there was, take away, then = and what is left. If the start is unknown, the start is the answer, written first. Use the story's numbers and the answer, and check that it is true. An addition is not a subtraction sentence." };
const PICB5: IntroPart = { heading: "Pictures for subtraction", text: "Rods are tens and cubes are ones; crossed-out blocks are taken away. On an open number line the jumps back are taken away. A bar diagram shows the whole on top; two bars compare. A sentence fits when it is true and uses the picture's numbers." };

const T5I = {
  oneTen: [CHART5, BACK5, PATB5],
  lineSub: [OPENB5, CHECKB5, ex("112 take away 27, stopping on a ten: back 20 to 92, back 2 to 90, back 5 to **85**.")],
  subTens: [TENSB5, ex("110 take away 30, then 20 more: 80, then **60**.")],
  countOn: [UPB5, ex("From 64 to 100: **+6, +30**.")],
  relate: [RELB5, ex("100 take away 36 is 64; check: 64 and 36 make **100**.")],
  breakOne: [BRKB5, ex("103 take away 8 by getting to a ten: **3, then 5**.")],
  compLine: [COMPB5, ex("100 take away 29 on an open number line: **back 30, ahead 1**.")],
  compSub: [COMPB5, SAMEB5],
  waysSub: [WAYSB5, ex("Tens up to 90 that leave 70: 80 take away 10, 90 take away 20: **2** ways.")],
  ioSub: [IOB5, ex("Rule subtract 37: In 100, Out **63**.")],
  wordSub: [STORYB5, ex("100 shells, 30 given away and then 25: 70, then **45**.")],
  writeSub: [SENTB5, STORYB5],
  picSub: [PICB5, SENTB5],
};

/** The chapters of Topic 5, in course order. */
export const CHAPTERS: GkChapter[] = [
  C("5.1.1", T5I.oneTen, T5.oneTen),
  C("5.2.1", T5I.lineSub, T5.lineSub),
  C("5.2.2", T5I.subTens, T5.subTens),
  C("5.3.1", T5I.countOn, T5.countOn),
  C("5.3.2", T5I.relate, T5.relate),
  C("5.4.1", T5I.breakOne, T5.breakOne),
  C("5.5.1", T5I.compLine, T5.compLine),
  C("5.5.2", T5I.compSub, T5.compSub),
  C("5.6.1", T5I.waysSub, T5.waysSub),
  C("5.6.2", T5I.ioSub, T5.ioSub),
  C("5.7.1", T5I.wordSub, T5.wordSub),
  C("5.8.1", T5I.writeSub, T5.writeSub),
  C("5.8.2", T5I.picSub, T5.picSub),
];
