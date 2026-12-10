// Math mode M9, Grade 2 Topic 3 (split from src/math/g2.ts, audit T2: one file per Topic).
// ==== Topic 3: Add Within 100 Using Strategies. Grade 1 Topics 9, 10 and 16 already find 1 and 10 more, add tens, move on
// the hundred chart, add with jumps of 10 and 1, make a ten with a one-digit number, break a two-digit number into tens and
// ones and solve one-step stories. Grade 2 goes further (Common Core 2.NBT.B.5, 2.NBT.B.6, 2.NBT.B.9, 2.OA.A.1): counting on
// by tens and ones read back as an addition, a part of the hundred chart with one number shown, patterns and their rules,
// mistakes named, open number lines with any jumps (through a ten, ahead to a ten and back), compensation, both numbers
// broken apart, ways to make a number, input/output tables, two-step stories, three one-digit numbers past 20, and
// addition sentences argued and fitted to stories and pictures ====
import { cap, ex, type GkChapter, int, NAMES, pick, type Rnd, shuffled, six } from "../gk";
import type { IntroPart, Level, Question } from "../course";
import { numQ, textQ } from "../g1";
import type { CountPic, Thing } from "../../render/art-count";
import { blocksOf, C, checked, COLOURED, dO, dT, E, eqQ, ev, fillIn, type Kind, M, OBJ, onesW, open, picSent, PICT, rowsPic, sides, solve, story, story3, tensW, termsOf, threeMiss, threeStory, total, two } from "./shared";

/** The next ten after n. */
export const up10 = (n: number) => 10 * dT(n) + 10;
export const jumpsW = (l: number[]) => l.map((k) => (k < 0 ? `${M}${-k}` : `+${k}`)).join(", ");
export const stopsOf = (a: number, l: number[]) => l.reduce((s, k) => [...s, s[s.length - 1] + k], [a]);

// ---- 3-1: one more, ten more, on the hundred chart ----
/** "Start at 46 and count on: 56, 66, 67, 68. Which addition did you do?" */
function countOn3(rnd: Rnd, level: Level, a: number, t: number, o: number): Question {
  const l = [...Array.from({ length: t }, (_, j) => a + 10 * (j + 1)), ...Array.from({ length: o }, (_, j) => a + 10 * t + j + 1)], b = 10 * t + o, f = (x: number) => `${a} + ${x}`;
  const cands: [number, string][] = [[10 * o + t, `The jumps of 10 are the tens: ${tensW(t)} and ${onesW(o)} make ${b}, not ${10 * o + t}.`], [t + o, `From ${a} to ${l[0]} is 10 more, not 1 more: ${tensW(t)} and ${onesW(o)} make ${b}.`],
    [b + 10, `It counts on by 10 only ${t === 1 ? "once" : `${t} times`}: ${tensW(t)} and ${onesW(o)} make ${b}.`], [b + 1, `From ${a} to ${l[l.length - 1]} is ${tensW(t)} and ${onesW(o)}: ${b}, not ${b + 1}.`], [b + 2, `From ${a} to ${l[l.length - 1]} is ${tensW(t)} and ${onesW(o)}: ${b}, not ${b + 2}.`]];
  return textQ(level, `Start at ${a} and count on: ${l.join(", ")}. Which addition did you do?`, f(b), shuffled(rnd, cands.filter(([x]) => x !== b && x > 0)).map(([x, w]) => [f(x), w]), `${f(b)}. ${cap(tensW(t))} and ${onesW(o)} more: ${a} + ${b} = ${a + b}.`);
}
const MOVES: [string, number][] = [["1 more", 1], ["10 more", 10], ["1 less", -1], ["10 less", -10], ["11 more", 11]];
/** "Mei says 1 more than 59 is 69. What did Mei do?" */
function wrongMove(rnd: Rnd, level: Level, n: number, asked: 1 | 10): Question {
  const who = pick(rnd, NAMES), A = `${asked} more`, ops = MOVES.filter(([, d]) => d !== asked), [w, d] = pick(rnd, ops), claim = n + d;
  return textQ(level, `${who} says ${A} than ${n} is ${claim}. What did ${who} do?`, `${who} found ${w}, not ${A}`, ops.filter(([x]) => x !== w).map(([x, e]) => [`${who} found ${x}, not ${A}`, `${cap(x)} than ${n} is ${n + e}, not ${claim}.`]),
    `${who} found ${w}, not ${A}: ${w} than ${n} is ${claim}. ${cap(A)} than ${n} is ${n + asked}.`);
}
/** A part of the hundred chart (3 rows) with one number shown: "Which number goes in the box with the question mark?" */
function chartPiece(rnd: Rnd, level: Level, top: [number, number]): Question {
  for (;;) {
    const from = 10 * int(rnd, ...top) + 1, kr = int(rnd, 0, 2), ar = int(rnd, 0, 2), kc = int(rnd, 0, 9), ac = int(rnd, 0, 9), dr = ar - kr, dc = ac - kc;
    if (!dr || !dc || Math.abs(dc) > 4) continue;
    const k = from + 10 * kr + kc, n = from + 10 * ar + ac, hide = Array.from({ length: 30 }, (_, j) => from + j).filter((x) => x !== k && x !== n);
    const rows = `${Math.abs(dr)} ${Math.abs(dr) === 1 ? "row" : "rows"} ${dr > 0 ? "down" : "up"} (${10 * Math.abs(dr)} ${dr > 0 ? "more" : "less"})`, cols = `${Math.abs(dc)} ${Math.abs(dc) === 1 ? "box" : "boxes"} to the ${dc > 0 ? "right" : "left"} (${Math.abs(dc)} ${dc > 0 ? "more" : "less"})`;
    const why = (x: number) => `The box is ${rows} and ${cols} from ${k}: ${n}, not ${x}.`;
    return numQ(level, "Only one number is shown on this part of the hundred chart. Which number goes in the box with the question mark?", n,
      shuffled(rnd, [k + dr + 10 * dc, k + 10 * dr - dc, k - 10 * dr + dc, n + 10, n - 10, n + 1, n - 1]).map((x) => [x, why(x)]), `${n}. The box is ${rows} and ${cols} from ${k}: ${k}, ${k + 10 * dr}, ${n}.`,
      { pic: { kind: "chart", hide, mark: [k], to: from + 29, from, ask: n } }, 100);
  }
}
const RULE3: [number, string][] = [[11, "10 more and 1 more"], [12, "10 more and 2 more"], [21, "20 more and 1 more"], [9, "10 more and 1 less"], [10, "10 more"], [1, "1 more"], [22, "20 more and 2 more"]];
const ruleW = (d: number) => RULE3.find(([x]) => x === d)![1];
/** "What comes next? 27, 38, 49, 60, ___" */
function patNext(rnd: Rnd, level: Level, d: number): Question {
  const a = int(rnd, 12, 99 - 4 * d), l = [0, 1, 2, 3].map((j) => a + j * d), n = a + 4 * d, z = l[3];
  return numQ(level, `What comes next? ${l.join(", ")}, ___`, n, shuffled(rnd, [[z + 10, `${z} + 10 = ${z + 10}: the rule is ${ruleW(d)}.`], [z + 1, `${z} + 1 = ${z + 1}: the rule is ${ruleW(d)}.`], [n + 10, `${z} + ${d} = ${n}, not ${n + 10}.`], [n + 1, `${z} + ${d} = ${n}, not ${n + 1}.`], [n - 1, `${z} + ${d} = ${n}, not ${n - 1}.`]]),
    `${n}. Each number is ${ruleW(d)} than the one before: ${z} + ${d} = ${n}.`, {}, 100);
}
/** "Which rule makes the pattern 34, 45, 56, 67?" */
function patRule(rnd: Rnd, level: Level, d: number): Question {
  const a = int(rnd, 12, 99 - 3 * d), l = [0, 1, 2, 3].map((j) => a + j * d), r = (x: string) => `${cap(x)} each time`;
  return textQ(level, `Which rule makes the pattern ${l.join(", ")}?`, r(ruleW(d)), shuffled(rnd, RULE3.filter(([x]) => x !== d)).map(([x, w]) => [r(w), `${w}: ${l[0]} + ${x} = ${l[0] + x}, not ${l[1]}.`.replace(/^./, (c) => c.toUpperCase())]),
    `${r(ruleW(d))}. ${l[0]} + ${d} = ${l[1]}, ${l[1]} + ${d} = ${l[2]}, ${l[2]} + ${d} = ${l[3]}.`);
}
/** "___ + 10 + 10 + 1 = 79" */
function missStart(rnd: Rnd, level: Level, t: number, o: number, n: number): Question {
  const eq = `___ + ${[...Array(t).fill(10), ...Array(o).fill(1)].join(" + ")} = ${n}`, b = 10 * t + o;
  return eqQ(rnd, level, eq, [[n + b, "Adding goes past the number: count back from it."], [n - 10 * t, `That counts back only the tens; count back ${onesW(o)} too.`], [n - t - o, `The jumps of 10 are tens: count back ${tensW(t)} and ${onesW(o)}.`]], `${n} ${M} ${b} = ${n - b}:`, "", {}, 100);
}

// ---- 3-2: open number lines ----
/** "The open number line adds 46 + 27. Where does the last jump land?" */
function lineLand(rnd: Rnd, level: Level, a: number, b: number): Question {
  const t = dT(b), o = dO(b), s = a + b, carry = dO(a) + o >= 10;
  return numQ(level, `The open number line adds ${a} + ${b}. Where does the last jump land?`, s, shuffled(rnd, [
    ...(carry ? [[s - 10, `${dO(a)} + ${o} ones make a new ten: ${s}, not ${s - 10}.`]] : []), [a + 10 * t, `That is where the jump of ${10 * t} lands; then jump ${o} more.`], [a + t + o, `The first jump is ${tensW(t)}: +${10 * t}, not +${t}.`], [s + 10, `The jumps are +${10 * t} and +${o}: ${a + 10 * t}, then ${s}, not ${s + 10}.`], [s + 1, `${a + 10 * t} + ${o} = ${s}, not ${s + 1}.`], [s - 1, `${a + 10 * t} + ${o} = ${s}, not ${s - 1}.`]]),
    `${s}. ${a} + ${10 * t} = ${a + 10 * t}, then + ${o} = ${s}.`, { pic: open(a, [10 * t, o]) }, 100);
}
/** The jumps through the next ten: the tens, to the ten, the rest (the ones of a and b make more than 10). */
const viaTen = (a: number, b: number) => [10 * dT(b), 10 - dO(a), dO(b) - (10 - dO(a))];
/** "Which number was added to 46 on the open number line?" (the end shown). */
function lineAdded(rnd: Rnd, level: Level, a: number, b: number): Question {
  const st = viaTen(a, b), s = a + b;
  return numQ(level, `Which number was added to ${a} on the open number line?`, b, shuffled(rnd, [[st[0], `That is only the first jump; add all the jumps: ${E(...st)} = ${b}.`], [st[1] + st[2], `That leaves out the jump of ${st[0]}: ${E(...st)} = ${b}.`], [s, `${s} is where the line ends; what was added is the jumps: ${E(...st)} = ${b}.`], [b + 10, `${E(...st)} = ${b}, not ${b + 10}.`], [b - 1, `${E(...st)} = ${b}, not ${b - 1}.`]]),
    `${b}. The jumps are ${E(...st)} = ${b}: ${a} + ${b} = ${s}.`, { pic: open(a, st, { end: true }) }, 100);
}
/** "One stop on the open number line has no number. Which number goes there?" (the ten on the way). */
function lineHidden(rnd: Rnd, level: Level, a: number, b: number): Question {
  const st = viaTen(a, b), stops = stopsOf(a, st), n = stops[2];
  return numQ(level, "One stop on the open number line has no number. Which number goes there?", n, shuffled(rnd, [[n + 10, `That is a ten too many: the jump is ${st[1]} ones. ${stops[1]} + ${st[1]} = ${n}.`], [n - 10, `That is a ten too few: the ones make a new ten. ${stops[1]} + ${st[1]} = ${n}.`], [n + 1, `That is one too many: count the ones again. ${stops[1]} + ${st[1]} = ${n}.`], [a + st[1], `First comes the jump of ${st[0]} to ${stops[1]}, then +${st[1]}.`], [n - 1, `That is one too few: the stop is a full ten. ${stops[1]} + ${st[1]} = ${n}.`]]),
    `${n}. ${stops[1]} + ${st[1]} = ${n}, a ten; then ${n} + ${st[2]} = ${stops[3]}.`, { pic: open(a, st, { end: true, hide: [2] }) }, 100);
}
/** "The open number line adds 27 to 46. How big is the jump with the question mark?" */
function lineJump(rnd: Rnd, level: Level, a: number, b: number, via: boolean): Question {
  const st = via ? viaTen(a, b) : [10 * dT(b), dO(b)], j = int(rnd, 0, st.length - 1), k = st[j], others = st.filter((_, x) => x !== j), rest = total(others);
  return numQ(level, `The open number line adds ${b} to ${a}. How big is the jump with the question mark?`, k, shuffled(rnd, [[b, `${b} is all the jumps together; the others are ${E(...others)} = ${rest}.`], [k + 10, `${E(...others)} = ${rest}, and ${rest} + ${k + 10} is not ${b}.`], [k + 1, `${rest} + ${k + 1} = ${b + 1}, not ${b}.`], [Math.abs(k - 10), `${rest} + ${Math.abs(k - 10)} is not ${b}.`], [k + 2, `${rest} + ${k + 2} = ${b + 2}, not ${b}.`]] as [number, string][]).filter(([x]) => x !== k && x > 0),
    `${k}. All the jumps add ${b}: ${b} ${M} ${rest} = ${k}.`, { pic: open(a, st, { end: true, askStep: j }) }, 100);
}
/** "Tao adds 46 + 27 on an open number line with a jump of +30 and a jump of +7. Is one of the jumps wrong?" */
function lineWrong(rnd: Rnd, level: Level, a: number, b: number): Question {
  const who = pick(rnd, NAMES), T = 10 * dT(b), o = dO(b), kind = pick(rnd, ["tens", "ones", "none"] as const);
  const x = kind === "tens" ? pick(rnd, [T + 10, T - 10].filter((v) => v >= 10)) : T, y = kind === "ones" ? pick(rnd, [o + 1, o - 1, o + 2].filter((v) => v >= 1 && v <= 9)) : o;
  const F = (j: number, v: number) => `The +${j === 0 ? x : y}: it should be +${v}`, both = "Both jumps are right", s = a + b;
  const ans = kind === "tens" ? F(0, T) : kind === "ones" ? F(1, o) : both;
  const cands: [string, string][] = [
    [both, `${a} + ${x} + ${y} = ${a + x + y}, not ${s}: a jump is wrong.`],
    ...[x + 10, x - 10, x + 20].filter((v) => v >= 10 && v + y !== b).map((v): [string, string] => [F(0, v), `With +${v} the line ends at ${a + v + y}, not ${s}.`]),
    ...[y + 1, y - 1, y + 2, y - 2].filter((v) => v >= 1 && v <= 9 && x + v !== b).map((v): [string, string] => [F(1, v), `With +${v} the line ends at ${a + x + v}, not ${s}.`]),
  ];
  return textQ(level, `${who} adds ${a} + ${b} on an open number line with a jump of +${x} and a jump of +${y}. Is one of the jumps wrong?`, ans, shuffled(rnd, cands), `${ans}. ${b} is ${tensW(dT(b))} and ${onesW(o)}: jumps of +${T} and +${o} end at ${s}.`);
}
/** "Which jumps add 27 to 46 and stop on a ten on the way?" */
function whichVia(rnd: Rnd, level: Level, a: number, b: number): Question {
  const [t, u, r] = viaTen(a, b), J = (l: number[]) => jumpsW(l), right = J([t, u, r]);
  const cands: [string, string][] = shuffled(rnd, [
    [J([t, r, u]), `${a} + ${t} = ${a + t}, then + ${r} = ${a + t + r}: no stop is a ten.`], [J([t, u, r + 1]), `${E(t, u, r + 1)} = ${t + u + r + 1}, not ${b}.`], [J([t + 10, u, r]), `${E(t + 10, u, r)} = ${b + 10}, not ${b}.`],
    [J([t, u + 1, r - 1]), `${a + t} + ${u + 1} = ${a + t + u + 1}: not a ten.`], [J([t, u - 1, r + 1]), `${a + t} + ${u - 1} = ${a + t + u - 1}: not a ten.`],
  ]).filter(([o]) => !/\+0\b/.test(o) && o !== right) as [string, string][];
  return textQ(level, `Which jumps add ${b} to ${a} and stop on a ten on the way?`, right, cands, `${right}. ${a} + ${t} = ${a + t}, + ${u} = ${a + t + u}, a ten, + ${r} = ${a + b}.`);
}

// ---- 3-2, also: adding tens ----
/** "Sam says 36 + 40 = 40. What did Sam do wrong?" */
function errTens(rnd: Rnd, level: Level, a: number, k: number): Question {
  const who = pick(rnd, NAMES), E4: [string, number][] = [[`${who} added ${onesW(k)}, not ${tensW(k)}`, a + k], [`${who} added ${tensW(k - 1)}, not ${tensW(k)}`, a + 10 * (k - 1)], [`${who} added ${tensW(k + 1)}, not ${tensW(k)}`, a + 10 * (k + 1)], [`${who} left out the ${tensW(dT(a))} of ${a}`, 10 * k + dO(a)]];
  const [w, claim] = pick(rnd, E4), s = a + 10 * k;
  return textQ(level, `${who} says ${a} + ${10 * k} = ${claim}. What did ${who} do wrong?`, w, E4.filter(([x]) => x !== w).map(([x, v]) => [x, `That would give ${v}, not ${claim}.`]), `${w}. ${a} + ${10 * k} = ${s}: ${tensW(dT(a))} + ${tensW(k)} = ${tensW(dT(s))}, and the ${onesW(dO(a))} stay.`);
}
/** "Which addition has the same sum as 46 + 30?" (a ten moved from one number to the other). */
function sameSumT(rnd: Rnd, level: Level, a: number, k: number): Question {
  const s = a + 10 * k, j = pick(rnd, [1, 2].filter((x) => k - x >= 1 || a - 10 * x >= 11)), up = k - j >= 1 && (a + 10 * j <= 89) && (rnd() < 0.5 || a - 10 * j < 11);
  const right = up ? `${a + 10 * j} + ${10 * (k - j)}` : `${a - 10 * j} + ${10 * (k + j)}`;
  const w = [`${a + 10 * j} + ${10 * k}`, `${a - 10 * j} + ${10 * k}`, `${a} + ${10 * (k + j)}`, `${a + 10 * j} + ${10 * (k + j)}`, `${a} + ${10 * (k - j)}`, `${a + 1} + ${10 * k}`, `${a - 1} + ${10 * k}`].filter((o) => termsOf(o).every((x) => x >= 10) && ev(o) !== s && ev(o) <= 100);
  return textQ(level, `Which addition has the same sum as ${a} + ${10 * k}?`, right, shuffled(rnd, w).map((o) => [o, `${o} = ${ev(o)}, not ${s}.`]), `${right}. One number has ${tensW(j)} more and the other ${tensW(j)} fewer: both make ${s}.`);
}
/** "Ana has 43 marbles. Ana buys 3 bags of 10 marbles, then 2 more bags of 10. How many marbles does Ana have now?" */
function tensStory(rnd: Rnd, level: Level, a: number, k1: number, k2: number): Question {
  const N = pick(rnd, NAMES), O = pick(rnd, OBJ)[1], s = a + 10 * (k1 + k2), b = (k: number) => `${k} ${k === 1 ? "bag" : "bags"}`;
  return numQ(level, `${N} has ${a} ${O}. ${N} buys ${b(k1)} of 10 ${O}, then ${k2} more ${k2 === 1 ? "bag" : "bags"} of 10. How many ${O} does ${N} have now?`, s, shuffled(rnd, [
    [a + k1 + k2, `Each bag has 10: ${b(k1 + k2)} of 10 are ${10 * (k1 + k2)}, not ${k1 + k2}.`], [a + 10 * k1, `That is only the first ${b(k1)}; then ${10 * k2} more.`], [s + 10, `${b(k1 + k2)} of 10 are ${10 * (k1 + k2)}: ${s}, not ${s + 10}.`], [s - 10, `${b(k1 + k2)} of 10 are ${10 * (k1 + k2)}: ${s}, not ${s - 10}.`], [s + 1, `${a} + ${10 * (k1 + k2)} = ${s}, not ${s + 1}.`], [s - 1, `${a} + ${10 * (k1 + k2)} = ${s}, not ${s - 1}.`]]),
    `${s}. ${b(k1 + k2)} of 10 are ${tensW(k1 + k2)}: ${a} + ${10 * (k1 + k2)} = ${s}.`, {}, 100);
}

// ---- 3-3: break apart to add ----
/** "To add 47 + 8, Lea breaks apart 8 to make the next ten first. Which parts does Lea add, in order?" */
function whichBreak(rnd: Rnd, level: Level, a: number, k: number): Question {
  const who = pick(rnd, NAMES), u = 10 - dO(a), r = k - u, P = (x: number, y: number) => `${x}, then ${y}`;
  return textQ(level, `To add ${a} + ${k}, ${who} breaks apart ${k} to make the next ten first. Which parts does ${who} add, in order?`, P(u, r), shuffled(rnd, [
    [P(r, u), `${a} + ${r} = ${a + r}: that is not the next ten.`], [P(u + 1, r - 1), `${a} + ${u + 1} = ${a + u + 1}: that is past the next ten.`], [P(u - 1, r + 1), `${a} + ${u - 1} = ${a + u - 1}: that is not yet the next ten.`], [P(u, r + 1), `${u} and ${r + 1} make ${k + 1}, not ${k}.`]].filter(([o]) => !/\b0\b/.test(o) && o !== P(u, r))),
    `${P(u, r)}. ${a} + ${u} = ${up10(a)}, the next ten; then ${up10(a)} + ${r} = ${a + k}.`);
}
/** "The open number line adds 7 to 56 by making the next ten. How big is the jump with the question mark?" */
function lineTen(rnd: Rnd, level: Level, a: number, k: number): Question {
  const u = 10 - dO(a), r = k - u;
  return numQ(level, `The open number line adds ${k} to ${a} by making the next ten. How big is the jump with the question mark?`, r, shuffled(rnd, [[k, `${k} is both jumps together; the first is ${u}.`], [u, `The first jump is ${u}, to ${up10(a)}; the rest of ${k} is ${r}.`], [r + 1, `${u} + ${r + 1} = ${k + 1}, not ${k}.`], [r + 10, `The rest of ${k} is ${r}, not ${r + 10}.`]]),
    `${r}. ${a} + ${u} = ${up10(a)}, then ${r} more: ${u} + ${r} = ${k}.`, { pic: open(a, [u, r], { end: true, askStep: 1 }) }, 100);
}
/** "Which addition can you do by breaking apart 9 into 4 first, then 5, to make the next ten?" */
function revBreak(rnd: Rnd, level: Level, a: number, k: number): Question {
  const u = 10 - dO(a), f = (x: number) => `${x} + ${k}`;
  const w = shuffled(rnd, [a - 1, a + 1, a - 2, a + 2, a - 3, a + 3, a + 4, a - 4].filter((x) => dO(x) && dT(x) === dT(a) && 10 - dO(x) !== u && 10 - dO(x) < k));
  return textQ(level, `Which addition can you do by breaking apart ${k} into ${u} first, then ${k - u}, to make the next ten?`, f(a), w.map((x) => [f(x), `${x} needs ${10 - dO(x)} to make ${up10(x)}, not ${u}.`]), `${f(a)}. ${a} needs ${u} to make ${up10(a)}: ${a} + ${u} + ${k - u} = ${a + k}.`);
}
/** "Kai adds 48 + 6 as 48 + 3 + 3. That does not make the next ten. Which way does?" */
function fixBreak(rnd: Rnd, level: Level, a: number, k: number): Question {
  const who = pick(rnd, NAMES), u = 10 - dO(a), r = k - u, x = pick(rnd, [u + 1, u - 1, u + 2, u - 2].filter((v) => v >= 1 && v < k && v !== r)), f = (p: number, q: number) => `${a} + ${p} + ${q}`;
  return textQ(level, `${who} adds ${a} + ${k} as ${f(x, k - x)}. That does not make the next ten. Which way does?`, f(u, r), shuffled(rnd, [
    [f(x, k - x), `That is ${who}'s way: ${a} + ${x} = ${a + x}, not a ten.`], [f(r, u), `${a} + ${r} = ${a + r}: not a ten.`], [f(u, r + 1), `${u} + ${r + 1} = ${k + 1}, not ${k}.`], [f(u, r - 1), `${u} + ${r - 1} = ${k - 1}, not ${k}.`]].filter(([o]) => o !== f(u, r) && !/ \+ 0\b/.test(o))),
    `${f(u, r)}. ${a} + ${u} = ${up10(a)}, then + ${r} = ${a + k}.`);
}
/** "Mei adds 9 to a number in the 60s by breaking 9 into 3 and 6 to make the next ten. What is the sum?" */
function mystery(rnd: Rnd, level: Level, d: number, k: number, u: number): Question {
  const who = pick(rnd, NAMES), a = 10 * d + 10 - u, s = a + k;
  return numQ(level, `${who} adds ${k} to a number in the ${d}0s by breaking ${k} into ${u} and ${k - u} to make the next ten. What is the sum?`, s, shuffled(rnd, [
    [10 * d + 10, `That is the ten ${who} makes first; then ${k - u} more.`], [a, `${a} is the number; add ${k} to it.`], [10 * d + k, `The number is not ${10 * d}: it needs ${u} to make ${10 * d + 10}, so it is ${a}.`], [s + 10, `${10 * d + 10} + ${k - u} = ${s}, not ${s + 10}.`], [s - 1, `${10 * d + 10} + ${k - u} = ${s}, not ${s - 1}.`]]),
    `${s}. The number needs ${u} to make ${10 * d + 10}, so it is ${a}; ${10 * d + 10} + ${k - u} = ${s}.`, {}, 100);
}
/** "To add 46 + 37, Tao adds 30 first, then 7. Which number does Tao have after adding 30?" */
function afterTens(rnd: Rnd, level: Level, a: number, b: number): Question {
  const who = pick(rnd, NAMES), T = 10 * dT(b), n = a + T;
  return numQ(level, `To add ${a} + ${b}, ${who} adds ${T} first, then ${dO(b)}. Which number does ${who} have after adding ${T}?`, n, shuffled(rnd, [
    [a + dT(b), `${T} is ${tensW(dT(b))}, not ${onesW(dT(b))}.`], [a + b, `That is after adding ${dO(b)} too.`], [a + dO(b), `First comes the ${T}, then the ${dO(b)}.`], [n + 10, `${a} + ${T} = ${n}, not ${n + 10}.`], [n - 10, `${a} + ${T} = ${n}, not ${n - 10}.`]]),
    `${n}. ${a} + ${T} = ${n}; then ${n} + ${dO(b)} = ${a + b}.`, {}, 100);
}
/** "Which shows 58 + 26 with both numbers broken into tens and ones?" */
function showBoth(rnd: Rnd, level: Level, a: number, b: number): Question {
  const R = E(10 * dT(a), 10 * dT(b), dO(a), dO(b)), s = a + b;
  const w = [E(10 * dT(a), 10 * dO(b), dO(a), dT(b)), E(dT(a), dT(b), dO(a), dO(b)), E(10 * dT(a), 10 * dT(b) + 10, dO(a), dO(b)), E(10 * dT(a), 10 * dT(b), dO(a), dO(b) + 1), E(10 * dT(a), 10 * dT(b), dO(a) + 1, dO(b))].filter((o) => ev(o) !== s);
  return textQ(level, `Which shows ${a} + ${b} with both numbers broken into tens and ones?`, R, shuffled(rnd, w).map((o) => [o, `${o} = ${ev(o)}, not ${s}: ${a} is ${10 * dT(a)} + ${dO(a)} and ${b} is ${10 * dT(b)} + ${dO(b)}.`]), `${R}. ${a} is ${10 * dT(a)} + ${dO(a)} and ${b} is ${10 * dT(b)} + ${dO(b)}: ${R} = ${s}.`);
}
/** "Ana adds 47 + 36: 40 + 30 = 70 and 7 + 6 = 13. Ana writes 73. What is the right sum?" */
function forgotTen(rnd: Rnd, level: Level, a: number, b: number): Question {
  const who = pick(rnd, NAMES), T = 10 * (dT(a) + dT(b)), o = dO(a) + dO(b), s = a + b, claim = T + o - 10;
  return numQ(level, `${who} adds ${a} + ${b}: ${10 * dT(a)} + ${10 * dT(b)} = ${T} and ${dO(a)} + ${dO(b)} = ${o}. ${who} writes ${claim}. What is the right sum?`, s, shuffled(rnd, [
    [claim, `${o} is a ten and ${onesW(o - 10)}: ${who} left out that ten.`], [s + 10, `${T} + ${o} = ${s}, not ${s + 10}.`], [s - 1, `${T} + ${o} = ${s}, not ${s - 1}.`], [s + 1, `${T} + ${o} = ${s}, not ${s + 1}.`]]),
    `${s}. ${o} is a ten and ${onesW(o - 10)}: ${T} + ${o} = ${s}.`, {}, 100);
}
/** "Which two numbers make 100? 36, 64, 46, 74" (exactly one pair does). */
function make100(rnd: Rnd, level: Level): Question {
  for (;;) {
    const x = int(rnd, 12, 88), l = shuffled(rnd, [x, 100 - x, 110 - x, 90 - x]);
    if (!dO(x) || new Set(l).size < 4 || l.some((v) => v > 99 || v < 11)) continue;
    const pairs: [number, number][] = [[0, 1], [0, 2], [0, 3], [1, 2], [1, 3], [2, 3]].map(([i, j]) => [l[i], l[j]]);
    if (pairs.filter(([p, q]) => p + q === 100).length !== 1) continue;
    const [r, ...w] = [pairs.find(([p, q]) => p + q === 100)!, ...shuffled(rnd, pairs.filter(([p, q]) => p + q !== 100))];
    return textQ(level, `Which two numbers make 100? ${l.join(", ")}`, `${r[0]} and ${r[1]}`, w.map(([p, q]) => [`${p} and ${q}`, `${p} + ${q} = ${p + q}, not 100.`]), `${r[0]} and ${r[1]}. The ones make 10, a new ten: ${r[0]} + ${r[1]} = 100.`);
  }
}

// ---- 3-4: compensation ----
/** a + b with b just under a ten: a jump to that ten, then back. */
const compSteps = (b: number) => [up10(b), b - up10(b)];
/** "The open number line adds 47 + 29: ahead 30, then back 1. Where does the last jump land?" */
function compLand(rnd: Rnd, level: Level, a: number, b: number): Question {
  const [t, d] = compSteps(b), s = a + b;
  return numQ(level, `The open number line adds ${a} + ${b}: ahead ${t}, then back ${-d}. Where does the last jump land?`, s, shuffled(rnd, [[a + t, `That is where the jump of ${t} lands; ${b} is ${-d} less than ${t}, so jump back ${-d}.`], [a + t - d, `The last jump goes back, not ahead: ${a + t} ${M} ${-d} = ${s}.`], [s - 10, `${a} + ${t} = ${a + t}, not ${a + t - 10}.`], [s + 10, `${a} + ${t} = ${a + t}, not ${a + t + 10}.`], [s - 1, `${a + t} ${M} ${-d} = ${s}, not ${s - 1}.`]]),
    `${s}. ${a} + ${t} = ${a + t}, then back ${-d}: ${s}.`, { pic: open(a, [t, d]) }, 100);
}
/** "The open number line jumps ahead to a ten, then back. Which number was added to 45?" */
function compAdded(rnd: Rnd, level: Level, a: number, b: number): Question {
  const [t, d] = compSteps(b);
  return numQ(level, `The open number line jumps ahead, then back. Which number was added to ${a}?`, b, shuffled(rnd, [[t, `That leaves out the jump back: ${t} ${M} ${-d} = ${b}.`], [t - d, `The jump of ${-d} goes back, so take it away: ${t} ${M} ${-d} = ${b}.`], [a + b, `${a + b} is where the line ends; what was added is ${t} ${M} ${-d} = ${b}.`], [b - 10, `${t} ${M} ${-d} = ${b}, not ${b - 10}.`]]),
    `${b}. Ahead ${t}, back ${-d}: ${t} ${M} ${-d} = ${b}, so ${a} + ${b} = ${a + b}.`, { pic: open(a, [t, d], { end: true }) }, 100);
}
/** "Lea adds 37 + 38 with a jump of +40. How far back is the jump with the question mark?" */
function compBack(rnd: Rnd, level: Level, a: number, b: number): Question {
  const who = pick(rnd, NAMES), [t, d] = compSteps(b), k = -d;
  return numQ(level, `${who} adds ${a} + ${b} with a jump of +${t}. How far back is the jump with the question mark?`, k, shuffled(rnd, [[10 - k, `${t} ${M} ${10 - k} = ${t - 10 + k}, not ${b}.`], [k + 1, `${t} ${M} ${k + 1} = ${b - 1}, not ${b}.`], [k + 2, `${t} ${M} ${k + 2} = ${b - 2}, not ${b}.`], [k + 10, `${t} ${M} ${k + 10} = ${b - 10}, not ${b}.`]] as [number, string][]).filter(([x]) => x !== k && x > 0),
    `${k}. ${t} is ${k} more than ${b}, so jump back ${k}: ${a + t} ${M} ${k} = ${a + b}.`, { pic: open(a, [t, d], { end: true, askStep: 1 }) }, 100);
}
/** "Which jumps add 39 to 26 with a jump of tens, then a jump back?" */
function compWhich(rnd: Rnd, level: Level, a: number, b: number): Question {
  const [t, d] = compSteps(b), right = jumpsW([t, d]);
  const w: [string, string][] = shuffled(rnd, [[jumpsW([t, -d]), `${t} + ${-d} = ${t - d}, not ${b}: the second jump goes back.`], [jumpsW([t - 10, d]), `${t - 10} ${M} ${-d} = ${t - 10 + d}, not ${b}.`], [jumpsW([t + 10, d]), `${t + 10} ${M} ${-d} = ${t + 10 + d}, not ${b}.`], [jumpsW([t, -(10 + d)]), `${t} ${M} ${10 + d} = ${t - 10 - d}, not ${b}.`]]);
  return textQ(level, `Which jumps add ${b} to ${a} with a jump of tens, then a jump back?`, right, w.filter(([o]) => !/[+−]0\b/.test(o)), `${right}. ${b} is ${-d} less than ${t}: ${a} + ${t} = ${a + t}, back ${-d} is ${a + b}.`);
}
/** "Sam adds 47 + 28 with a jump of +30, then a jump of +2. Which jump is wrong?" */
function compFix(rnd: Rnd, level: Level, a: number, b: number): Question {
  const who = pick(rnd, NAMES), [t, d] = compSteps(b), k = -d, s = a + b;
  const ans = `The +${k}: it should be ${M}${k}`;
  return textQ(level, `${who} adds ${a} + ${b} with a jump of +${t}, then a jump of +${k}. Which jump is wrong?`, ans, shuffled(rnd, [
    [`The +${t}: it should be +${t - 10}`, `${a} + ${t - 10} + ${k} = ${a + t - 10 + k}, not ${s}.`], [`The +${k}: it should be +${10 - k}`, `${a} + ${t} + ${10 - k} = ${a + t + 10 - k}, not ${s}.`], ["Both jumps are right", `${a} + ${t} + ${k} = ${a + t + k}, not ${s}.`], [`The +${t}: it should be +${t + 10}`, `${a} + ${t + 10} + ${k} = ${a + t + 10 + k}, not ${s}.`]]),
    `${ans}. +${t} is ${k} too many, so the next jump goes back ${k}: ${a + t} ${M} ${k} = ${s}.`);
}
/** "38 + 26 = 40 + ___" (give 2 to 38 to make a ten). */
function giveTake(rnd: Rnd, level: Level, a: number, b: number): Question {
  const u = 10 - dO(a);
  return eqQ(rnd, level, `${a} + ${b} = ${up10(a)} + ___`, [[b, `${a} became ${up10(a)}: that took ${u} from ${b}.`], [b + u, `The ${u} for ${a} comes from ${b}: take it away, not add it.`]], `${a} gets ${u} from ${b}:`, "", {}, 100);
}
/** "Which addition has the same sum as 49 + 35, and starts with a ten?" */
function easySame(rnd: Rnd, level: Level, a: number, b: number): Question {
  const u = 10 - dO(a), A = up10(a), s = a + b, R = `${A} + ${b - u}`;
  const w = [`${A} + ${b}`, `${A} + ${b + u}`, `${A - 10} + ${b}`, `${A} + ${b - u - 1}`, `${A} + ${b - u + 1}`].filter((o) => ev(o) !== s);
  return textQ(level, `Which addition has the same sum as ${a} + ${b}, and starts with a ten?`, R, shuffled(rnd, w).map((o) => [o, `${o} = ${ev(o)}, not ${s}.`]), `${R}. ${a} takes ${u} from ${b}: ${A} + ${b - u} = ${s}.`);
}
/** "Kai adds 46 + 29 by adding 30 instead: 46 + 30 = 76. What must Kai do next?" */
function compNext(rnd: Rnd, level: Level, a: number, b: number): Question {
  const who = pick(rnd, NAMES), B = up10(b), d = B - b, t = a + B, s = a + b, R = `Take away ${d}: ${s}`;
  return textQ(level, `${who} adds ${a} + ${b} by adding ${B} instead: ${a} + ${B} = ${t}. What must ${who} do next?`, R, shuffled(rnd, [
    [`Add ${d}: ${t + d}`, `${B} is ${d} more than ${b}, so ${t} is ${d} too many: take ${d} away.`], [`Nothing: ${t}`, `${who} added ${B}, ${d} more than ${b}: take ${d} away.`], [`Take away ${10 - d}: ${t - 10 + d}`, `${B} is ${d} more than ${b}, not ${10 - d} more.`]]),
    `${R}. ${B} is ${d} more than ${b}: ${t} ${M} ${d} = ${s}.`);
}
/** "57 + 28 = ___ + 30" (give 2 to 28 to make a ten). */
function eqMove(rnd: Rnd, level: Level, a: number, b: number): Question {
  const u = 10 - dO(b);
  return eqQ(rnd, level, `${a} + ${b} = ___ + ${up10(b)}`, [[a, `${b} became ${up10(b)}: that took ${u} from ${a}.`], [a + u, `The ${u} for ${b} comes from ${a}: take it away, not add it.`]], `${b} gets ${u} from ${a}:`, "", {}, 100);
}
/** "Ana says 39 + 45 = 40 + 46. Is Ana right?" */
function claimComp(rnd: Rnd, level: Level, a: number, b: number): Question {
  const who = pick(rnd, NAMES), u = 10 - dO(a), A = up10(a), s = a + b, c = pick(rnd, [b - u, b + u, b]), ok = c === b - u;
  const No = (x: number) => `No: ${a} + ${b} = ${A} + ${x}`, yes = `Yes: both sides make ${s}`;
  const ans = ok ? yes : No(b - u), all: [string, string][] = [[yes, `${A} + ${c} = ${A + c}, but ${a} + ${b} = ${s}.`], [No(b - u), `${who} is right: ${A} + ${b - u} = ${s} too.`], [No(b + u), `${A} + ${b + u} = ${A + b + u}, not ${s}.`], [No(b), `${A} + ${b} = ${A + b}, not ${s}.`]];
  return textQ(level, `${who} says ${a} + ${b} = ${A} + ${c}. Is ${who} right?`, ans, all.filter(([o]) => o !== ans), ok ? `${yes}. ${a} gets ${u} and ${b} gives ${u}: ${A} + ${c} = ${s}.` : `${ans}. ${a} gets ${u}, so ${b} must give ${u}: ${A} + ${b - u} = ${s}.`);
}
/** "To add 68 + 27, Mei adds 2 to 68 and takes 2 from 27. Which addition does Mei do, and what is the sum?" */
function bothChange(rnd: Rnd, level: Level, a: number, b: number): Question {
  const who = pick(rnd, NAMES), d = 10 - dO(a), s = a + b, R = `${a + d} + ${b - d} = ${s}`;
  return textQ(level, `To add ${a} + ${b}, ${who} adds ${d} to ${a} and takes ${d} from ${b}. Which addition does ${who} do, and what is the sum?`, R, shuffled(rnd, [
    [`${a + d} + ${b + d} = ${s + 2 * d}`, `${who} takes ${d} from ${b}: ${b - d}, not ${b + d}.`], [`${a + d} + ${b} = ${s + d}`, `${who} also takes ${d} from ${b}: ${b - d}.`], [`${a + d} + ${b - d} = ${s - 10}`, `${a + d} + ${b - d} = ${s}, not ${s - 10}.`], [`${a + d} + ${b - d} = ${s + 10}`, `${a + d} + ${b - d} = ${s}, not ${s + 10}.`]]),
    `${R}. What one number gets, the other gives: the sum stays ${s}.`);
}

// ---- 3-5: ways to make a number, input and output tables ----
/** "Which is NOT a way to make 64?" (three two-digit sums make it; one is 10 or 1 off). */
function notWay(rnd: Rnd, level: Level, n: number): Question {
  const ways: string[] = [];
  while (ways.length < 3) { const a = int(rnd, 12, n - 12); if (dO(a) && dO(n - a) && !ways.includes(`${a} + ${n - a}`)) ways.push(`${a} + ${n - a}`); }
  let bad = "";
  while (!bad) { const a = int(rnd, 12, n - 12), d = pick(rnd, [10, -10, 1]); if (dO(a) && dO(n - a + d) && n - a + d >= 11) bad = `${a} + ${n - a + d}`; }
  return textQ(level, `Which is NOT a way to make ${n}?`, bad, ways.map((o) => [o, `${o} = ${n}: it is a way.`]), `${bad}. It makes ${ev(bad)}, not ${n}.`);
}
/** "Which two numbers make 64? 27, 37, 18, 46" */
function pair2(rnd: Rnd, level: Level, n: number): Question {
  for (;;) {
    const x = int(rnd, 12, n - 12), l = shuffled(rnd, [x, n - x, n - x + 10, int(rnd, 12, n - 12)]);
    if (!dO(x) || new Set(l).size < 4 || l.some((v) => v > 99 || v < 11)) continue;
    const pairs: [number, number][] = [[0, 1], [0, 2], [0, 3], [1, 2], [1, 3], [2, 3]].map(([i, j]) => [l[i], l[j]]);
    if (pairs.filter(([p, q]) => p + q === n).length !== 1) continue;
    const [r, ...w] = [pairs.find(([p, q]) => p + q === n)!, ...shuffled(rnd, pairs.filter(([p, q]) => p + q !== n))];
    return textQ(level, `Which two numbers make ${n}? ${l.join(", ")}`, `${r[0]} and ${r[1]}`, w.map(([p, q]) => [`${p} and ${q}`, `${p} + ${q} = ${p + q}, not ${n}.`]), `${r[0]} and ${r[1]}. ${r[0]} + ${r[1]} = ${n}.`);
  }
}
/** "How many ways can you make 70 by adding two numbers from 10, 20, 30 … 90? …" */
function waysTens(rnd: Rnd, level: Level, n: number): Question {
  const l = Array.from({ length: n / 20 }, (_, j) => `${10 * (j + 1)} + ${n - 10 * (j + 1)}`).filter((e) => !e.endsWith(" 0")), k = l.length, dbl = n % 20 === 0;
  return numQ(level, `How many ways can you make ${n} by adding two of the numbers 10, 20, 30, 40, 50, 60, 70, 80, 90? A number may be used twice, and two numbers in the other order count as the same way.`, k, shuffled(rnd, [
    [2 * k - (dbl ? 1 : 0), `Two numbers in the other order are the same way: ${l.join(", ")}.`], [k - 1, `There is one more: ${l.join(", ")}.`], [k + 1, `Only ${k}: ${l.join(", ")}.`], [n / 10 - 1, `Count the sums, not the tens: ${l.join(", ")}.`], [k + 2, `Only ${k}: ${l.join(", ")}.`]]),
    `${k}. ${l.join(", ")}${dbl ? ` (${n / 2} + ${n / 2} uses one number twice)` : ""}.`, {}, 100);
}
/** "Which three numbers make 72?" */
function threeMake(rnd: Rnd, level: Level, n: number): Question {
  const pick3 = (m: number) => { for (;;) { const a = int(rnd, 11, 45), b = int(rnd, 11, 45), c = m - a - b; if (c >= 11 && c <= 60 && dO(a) && dO(b) && dO(c) && new Set([a, b, c]).size === 3) return [a, b, c]; } };
  const r = pick3(n), l = (x: number[]) => x.join(", "), wrong: string[][] = [];
  for (const d of shuffled(rnd, [10, -10, 1, -1, 2])) { const w = pick3(n + d); if (wrong.length < 3) wrong.push([l(w), `${E(...w)} = ${n + d}, not ${n}.`]); }
  return textQ(level, `Which three numbers make ${n}?`, l(r), wrong, `${l(r)}. ${E(...r)} = ${n}.`);
}
/** "Mei makes 64 with 38 + 26. Lea starts with 40 instead of 38. What must Lea add to 40 to make 64?" */
function sameWay(rnd: Rnd, level: Level, a: number, b: number): Question {
  const [N, P] = shuffled(rnd, NAMES), A = up10(a), u = A - a, n = a + b, k = n - A;
  return numQ(level, `${N} makes ${n} with ${a} + ${b}. ${P} starts with ${A} instead of ${a}. What must ${P} add to ${A} to make ${n}?`, k, shuffled(rnd, [
    [b, `${A} + ${b} = ${A + b}, not ${n}: ${A} is ${u} more than ${a}.`], [b + u, `${A} is ${u} more than ${a}, so add ${u} less, not ${u} more.`], [k + 10, `${A} + ${k + 10} = ${n + 10}, not ${n}.`], [k - 1, `${A} + ${k - 1} = ${n - 1}, not ${n}.`]]),
    `${k}. ${A} is ${u} more than ${a}, so add ${u} less than ${b}: ${A} + ${k} = ${n}.`, {}, 100);
}
const ioPic = (rule: number | undefined, ins: number[], outs: number[], ask?: ["in" | "out", number]): CountPic => ({ kind: "io", ...(rule === undefined ? {} : { rule }), ins, outs, ...(ask ? { ask } : {}) });
/** Four In numbers (two-digit) and a rule (add r), every Out at most 99; `carry`: at least one Out makes a new ten. */
function ioNums(rnd: Rnd, r: [number, number], hi = 99): [number, number[]] {
  for (;;) {
    const k = int(rnd, ...r), ins = shuffled(rnd, Array.from({ length: hi - k - 10 }, (_, j) => j + 11)).slice(0, 4).sort((x, y) => x - y);
    if (dO(k) && ins.some((x) => dO(x) + dO(k) >= 10) && ins.every((x) => dO(x))) return [k, ins];
  }
}
/** "Use the rule. Which number goes in the box with the question mark?" (an Out, or with `inBox` an In). */
function ioBox(rnd: Rnd, level: Level, r: [number, number], inBox: boolean, findRule = false): Question {
  const [k, ins] = ioNums(rnd, r), outs = ins.map((x) => x + k), j = int(rnd, 0, 3), x = ins[j], y = outs[j];
  const n = inBox ? x : y, pic = ioPic(findRule ? undefined : k, ins, outs, [inBox ? "in" : "out", j]), how = findRule ? `The rule is add ${k}: ${ins[(j + 1) % 4]} + ${k} = ${outs[(j + 1) % 4]}. ` : "";
  const cands: [number, string][] = inBox ? [[y + k, "The In number is the smaller one: take the rule away, do not add it."], [x + 10, `${x + 10} + ${k} = ${y + 10}, not ${y}.`], [x - 10, `${x - 10} + ${k} = ${y - 10}, not ${y}.`], [x + 1, `${x + 1} + ${k} = ${y + 1}, not ${y}.`]]
    : [[y - 10, `${x} + ${k}: the ones make a new ten, so ${y}.`], [y + 10, `${x} + ${k} = ${y}, not ${y + 10}.`], [x + dT(k) + dO(k), `${k} is ${tensW(dT(k))} and ${onesW(dO(k))}: ${x} + ${k} = ${y}.`], [y + 1, `${x} + ${k} = ${y}, not ${y + 1}.`], [y - 1, `${x} + ${k} = ${y}, not ${y - 1}.`]];
  return numQ(level, findRule ? "Find the rule first. Which number goes in the box with the question mark?" : "Use the rule. Which number goes in the box with the question mark?", n, shuffled(rnd, cands.filter(([v]) => v !== n && v > 0)),
    `${n}. ${how}${x} + ${k} = ${y}.`, { pic }, 100);
}
/** "What is the rule of the table?" */
function ioRule(rnd: Rnd, level: Level, r: [number, number]): Question {
  const [k, ins] = ioNums(rnd, r), outs = ins.map((x) => x + k), R = (v: number) => `Add ${v}`;
  return textQ(level, "What is the rule of the table?", R(k), shuffled(rnd, [k + 10, k - 10, k + 1, k - 1].filter((v) => v > 0)).map((v) => [R(v), `${ins[0]} + ${v} = ${ins[0] + v}, not ${outs[0]}.`]), `${R(k)}. ${ins[0]} + ${k} = ${outs[0]}, ${ins[1]} + ${k} = ${outs[1]}, and so on.`, { pic: ioPic(undefined, ins, outs) });
}
/** "One Out number does not follow the rule. Which one?" (the options are the four Out numbers). */
function ioWrong(rnd: Rnd, level: Level, r: [number, number]): Question {
  for (;;) {
    const [k, ins] = ioNums(rnd, r), j = int(rnd, 0, 3), outs = ins.map((x) => x + k), d = dO(ins[j]) + dO(k) >= 10 ? -10 : pick(rnd, [10, 1, -1]);
    outs[j] += d;
    if (new Set(outs).size < 4 || outs[j] > 99) continue;
    return textQ(level, "One Out number does not follow the rule. Which one?", String(outs[j]), outs.filter((_, x) => x !== j).map((o, x) => { const i = x < j ? x : x + 1; return [String(o), `${ins[i]} + ${k} = ${o}: it follows the rule.`]; }),
      `${outs[j]}. ${ins[j]} + ${k} = ${ins[j] + k}, not ${outs[j]}.`, { pic: ioPic(k, ins, outs) });
  }
}
/** Three one-digit numbers in all past 20 (a ten is made inside when `ten`: exactly one pair makes 10). */
function three9(rnd: Rnd, [s0, s1]: [number, number], ten = false): number[] {
  for (;;) {
    const l = [int(rnd, 3, 9), int(rnd, 3, 9), int(rnd, 3, 9)], s = total(l), tens = [[0, 1], [0, 2], [1, 2]].filter(([i, j]) => l[i] + l[j] === 10).length;
    if (s >= s0 && s <= s1 && new Set(l).size === 3 && (ten ? tens === 1 : true)) return l;
  }
}
/** "… To add, which two numbers make 10 first?" (exactly one pair does). */
function threeTen(rnd: Rnd, level: Level, l: number[]): Question {
  const N = pick(rnd, NAMES), O = pick(rnd, COLOURED)[1], pr = (i: number, j: number) => `${l[i]} and ${l[j]}`, P = [[0, 1], [0, 2], [1, 2]], [i, j] = P.find(([x, y]) => l[x] + l[y] === 10)!, k = 3 - i - j;
  return textQ(level, `${N} has ${l[0]} red ${O}, ${l[1]} blue ${O} and ${l[2]} green ${O}. To add them, which two numbers make 10 first?`, pr(i, j), [...P.filter(([x, y]) => x !== i || y !== j).map(([x, y]) => [pr(x, y), `${l[x]} + ${l[y]} = ${l[x] + l[y]}, not 10.`]), ["No two of them make 10", `${l[i]} + ${l[j]} = 10: those two make 10.`]],
    `${pr(i, j)}. ${l[i]} + ${l[j]} = 10, then 10 + ${l[k]} = ${10 + l[k]}.`);
}
/** "Ana has 8, 9 and 7 shells in three bags. Sam has 9, 6 and 8. Who has more shells, and how many more?" */
function threeCmp(rnd: Rnd, level: Level, s: [number, number]): Question {
  for (;;) {
    const a = three9(rnd, s), b = three9(rnd, s), d = total(a) - total(b);
    if (!d || Math.abs(d) > 5) continue;
    const [N, P] = shuffled(rnd, NAMES), O = pick(rnd, OBJ)[1], who = d > 0 ? N : P, oth = d > 0 ? P : N, k = Math.abs(d), R = (w: string, v: number) => `${w}, ${v} more`;
    return textQ(level, `${N} has ${a.join(", ").replace(/, (\d+)$/, " and $1")} ${O} in three bags. ${P} has ${b.join(", ").replace(/, (\d+)$/, " and $1")}. Who has more ${O}, and how many more?`, R(who, k), shuffled(rnd, [
      [R(oth, k), `${N} has ${total(a)} and ${P} has ${total(b)}: ${who} has more.`], [R(who, k + 1), `${Math.max(total(a), total(b))} ${M} ${Math.min(total(a), total(b))} = ${k}, not ${k + 1}.`], ["They have the same number", `${N} has ${total(a)} and ${P} has ${total(b)}.`], [R(who, k + 2), `${Math.max(total(a), total(b))} ${M} ${Math.min(total(a), total(b))} = ${k}, not ${k + 2}.`]]),
      `${R(who, k)}. ${N}: ${E(...a)} = ${total(a)}. ${P}: ${E(...b)} = ${total(b)}. ${Math.max(total(a), total(b))} ${M} ${Math.min(total(a), total(b))} = ${k}.`);
  }
}
/** "Lea has 8 red beads, 9 blue beads and 7 green beads. Lea gives 6 beads to Kai. How many beads does Lea have now?" */
function threeGive(rnd: Rnd, level: Level, l: number[], k: number): Question {
  const [N, P] = shuffled(rnd, NAMES), O = pick(rnd, COLOURED)[1], s = total(l), n = s - k;
  return numQ(level, `${N} has ${l[0]} red ${O}, ${l[1]} blue ${O} and ${l[2]} green ${O}. ${N} gives ${k} ${O} to ${P}. How many ${O} does ${N} have now?`, n, shuffled(rnd, [[s, `That is before ${N} gives ${k} away: take ${k} away.`], [s + k, `${N} gives ${k} away: take it away, not add it.`], [n + 1, `${s} ${M} ${k} = ${n}, not ${n + 1}.`], [n - 1, `${s} ${M} ${k} = ${n}, not ${n - 1}.`], [n + 10, `${s} ${M} ${k} = ${n}, not ${n + 10}.`]]),
    `${n}. Two steps: ${E(...l)} = ${s}, then ${s} ${M} ${k} = ${n}.`, {}, 100);
}

// ---- 3-7: addition sentences for stories and pictures, and arguing ----
export const numsIn3 = (o: string) => (o.match(/\d+/g) ?? []).map(Number);
/** A sentence fits a story when it is true and its numbers are the story's numbers and its answer. */
function storySent3(rnd: Rnd, level: Level, kind: Kind, x: number, y: number, z: number, question: string, writer = false): Question {
  const st = story(rnd, kind, x, y, z), n = solve(st.eq), nums = (st.q.match(/\d+/g) ?? []).map(Number), R = fillIn(st.eq, n).replace(/^(\d+) = (.+)$/, "$2 = $1");
  const [p, q] = nums, w = pick(rnd, NAMES.filter((v) => !st.q.includes(v)));
  const pre = writer ? ` ${w} writes ${p} ${M} ${q} = ${p - q}.` : "";
  const F = (v: number) => fillIn(st.eq, v).replace(/^(\d+) = (.+)$/, "$2 = $1"), ten = dO(p) + dO(q) >= 10 && /^(together|addTo|moreBig)$/.test(kind);
  const cands: [string, string][] = shuffled(rnd, [
    [F(n - 10), `${ten ? "The ones make a new ten: " : ""}${sides(F(n - 10))}`], [F(n + 10), sides(F(n + 10))], [F(n + 1), sides(F(n + 1))],
    [`${Math.abs(p - q)} + ${Math.min(p, q)} = ${Math.max(p, q)}`, `That sentence does not give the story's answer, ${n}.`],
    [`${p} + ${q} = ${p + q}`, `That adds the two numbers, but ${n} is the answer: the sentence must have ${n} in it.`],
  ] as [string, string][]).filter(([o]) => o !== R && !o.includes("-") && numsIn3(o).every((v) => v > 0 && v <= 100));
  if (kind === "inAll") cands.unshift([`${x} + ${y} = ${x + y}`, `${x + y} is only how many one of them has; add the other's ${x} too.`]);
  return textQ(level, `${st.q}${pre} ${question}`, R, cands, `${R}. ${st.how}${checked(fillIn(st.eq, n))}`);
}
/** "Kai says 46 + 38 = 74. Is Kai right?" */
function claimSum(rnd: Rnd, level: Level, a: number, b: number): Question {
  const who = pick(rnd, NAMES), s = a + b, c = pick(rnd, [s, s - 10, s + 10, s + 1]), ok = c === s, Y = (v: number) => `Yes: the sum is ${v}`, No = (v: number) => `No: the sum is ${v}`, ans = ok ? Y(s) : No(s);
  const why = `${10 * dT(a)} + ${10 * dT(b)} = ${10 * (dT(a) + dT(b))} and ${dO(a)} + ${dO(b)} = ${dO(a) + dO(b)}: ${s}.`;
  const all: [string, string][] = [[Y(c), `The sum is ${s}, not ${c}.`], [No(s + 10), `${why.replace(/\.$/, "")}, not ${s + 10}.`], [No(s - 1), `${why.replace(/\.$/, "")}, not ${s - 1}.`], [No(c), `${who} says ${c} too; the sum is ${s}.`], [No(s - 10), `${why.replace(/\.$/, "")}, not ${s - 10}.`]];
  return textQ(level, `${who} says ${a} + ${b} = ${c}. Is ${who} right?`, ans, shuffled(rnd, all.filter(([o]) => o !== ans && !(ok && o === No(c)))), `${ans}. ${why}`);
}

const T3 = {
  oneTen: (rnd: Rnd): Question[] => six((i, level) => {
    switch (i) {
      case 0: return countOn3(rnd, level, int(rnd, 21, 60), int(rnd, 1, 2), int(rnd, 1, 2));
      case 1: return wrongMove(rnd, level, pick(rnd, [int(rnd, 21, 88), 10 * int(rnd, 2, 8) + 9]), pick(rnd, [1, 10] as const));
      case 2: return chartPiece(rnd, level, [1, 6]);
      case 3: return patNext(rnd, level, pick(rnd, [11, 12, 9]));
      case 4: return patRule(rnd, level, pick(rnd, [11, 12, 21, 9, 22]));
      default: { const t = int(rnd, 2, 3), o = int(rnd, 1, 3); return missStart(rnd, level, t, o, int(rnd, 50, 99)); }
    }
  }),
  lineAdd: (rnd: Rnd): Question[] => six((i, level) => {
    const via = (r: [number, number]) => { for (;;) { const [a, b] = two(rnd, r, true); if (dO(a) + dO(b) > 10 && dT(b) >= 1) return [a, b]; } };
    switch (i) {
      case 0: { const [a, b] = two(rnd, [40, 70]); return lineLand(rnd, level, a, b); }
      case 1: { const [a, b] = via([45, 75]); return lineAdded(rnd, level, a, b); }
      case 2: { const [a, b] = via([55, 85]); return lineHidden(rnd, level, a, b); }
      case 3: { const [a, b] = via([55, 85]); return lineJump(rnd, level, a, b, true); }
      case 4: { for (;;) { const [a, b] = two(rnd, [65, 99]); if (b >= 21) return lineWrong(rnd, level, a, b); } }
      default: { for (;;) { const [a, b] = via([65, 99]); if (viaTen(a, b)[1] !== viaTen(a, b)[2] && viaTen(a, b)[2] >= 2) return whichVia(rnd, level, a, b); } }
    }
  }),
  addTens: (rnd: Rnd): Question[] => six((i, level) => {
    const a = int(rnd, 21, 49);
    switch (i) {
      case 0: { const k1 = int(rnd, 1, 2), k2 = int(rnd, 1, 2); return eqQ(rnd, level, `${a} + ${10 * k1} + ${10 * k2} = ___`, [[a + k1 + k2, `${10 * k1} and ${10 * k2} are tens, not ones.`], [a + 10 * k1, `That leaves out the ${10 * k2}.`]], `${a} + ${10 * k1} = ${a + 10 * k1}, then + ${10 * k2}:`, "", {}, 100); }
      case 1: { const k = int(rnd, 2, 4); return errTens(rnd, level, int(rnd, 21, Math.min(49, 89 - 10 * (k + 1))), k); }
      case 2: { const k = int(rnd, 2, 4); return sameSumT(rnd, level, int(rnd, 31, Math.min(49, 89 - 10 * k)), k); }
      case 3: { const j = int(rnd, 1, 2), k = int(rnd, j + 1, 5), x = int(rnd, 21, Math.min(49, 99 - 10 * k)); return eqQ(rnd, level, `${x} + ${10 * k} = ${x + 10 * j} + ___`, [[10 * k, `${x + 10 * j} already has ${tensW(j)} more than ${x}.`], [10 * (k + j), `${x + 10 * j} has ${tensW(j)} more than ${x}: add ${tensW(j)} fewer, not more.`]], `${x} + ${10 * k} = ${x + 10 * k}:`, "", {}, 100); }
      case 4: { const k1 = int(rnd, 2, 3), k2 = int(rnd, 1, 2); return tensStory(rnd, level, int(rnd, 21, 99 - 10 * (k1 + k2)), k1, k2); }
      default: { const k = int(rnd, 2, 4), j = int(rnd, 1, 2), x = int(rnd, 21, 99 - 10 * (k + j)), s = x + 10 * (k + j); return eqQ(rnd, level, `${x} + ___ + ${10 * j} = ${s}`, [[k, `The missing number is tens: ${tensW(k)} is ${10 * k}.`], [s - x, `That leaves out the ${10 * j}.`]], `${x} + ${10 * j} = ${x + 10 * j}, and ${s} ${M} ${x + 10 * j} = ${10 * k}:`, "", {}, 100); }
    }
  }),
  breakOne: (rnd: Rnd): Question[] => six((i, level) => {
    const ak = (lo: number, hi: number) => { for (;;) { const a = int(rnd, lo, hi), k = int(rnd, 4, 9), u = 10 - dO(a); if (dO(a) >= 2 && u < k && u !== k - u) return [a, k]; } };
    switch (i) {
      case 0: { const [a, k] = ak(21, 59); return whichBreak(rnd, level, a, k); }
      case 1: { const [a, k] = ak(21, 59); return lineTen(rnd, level, a, k); }
      case 2: { const [a, k] = ak(41, 79), u = 10 - dO(a); return eqQ(rnd, level, `${a} + ${k} = ${up10(a)} + ___`, [[k, `${a} became ${up10(a)}: that used ${u} of the ${k}.`], [u, `${u} makes ${up10(a)}; the rest of ${k} is ${k - u}.`]], `${a} + ${u} = ${up10(a)}, and ${k} ${M} ${u} = ${k - u}:`, "", {}, 100); }
      case 3: { const [a, k] = ak(41, 79); return fixBreak(rnd, level, a, k); }
      case 4: { for (;;) { const [a, k] = ak(51, 89); if (k >= 6) return revBreak(rnd, level, a, k); } }
      default: { for (;;) { const k = int(rnd, 5, 9), u = int(rnd, 2, k - 1); if (u !== k - u) return mystery(rnd, level, int(rnd, 5, 8), k, u); } }
    }
  }),
  breakTwo: (rnd: Rnd): Question[] => six((i, level) => {
    switch (i) {
      case 0: { const [a, b] = two(rnd, [45, 75]); return afterTens(rnd, level, a, b); }
      case 1: { const [a, b] = two(rnd, [45, 75]); return eqQ(rnd, level, `${a} + ${b} = ${10 * dT(a)} + ${10 * dT(b)} + ${dO(a)} + ___`, [[b, `${b} is ${10 * dT(b)} + ${dO(b)}: the ${10 * dT(b)} is already there.`], [dO(b) + 10, `Only the ones of ${b} are missing: ${dO(b)}.`]], `${b} is ${10 * dT(b)} + ${dO(b)}:`, "", {}, 100); }
      case 2: { for (;;) { const [a, b] = two(rnd, [55, 90], true); if (dT(b) !== dO(b)) return showBoth(rnd, level, a, b); } }
      case 3: { const [a, b] = two(rnd, [55, 95], true); return forgotTen(rnd, level, a, b); }
      case 4: { for (;;) { const [a, b] = two(rnd, [65, 99]), u = 10 - dO(a); if (b - u >= 11) return eqQ(rnd, level, `${a} + ${b} = ${a} + ___ + ${b - u}`, [[dO(b), `${b} is ${b - u} and ${u}: the part that makes ${up10(a)} is ${u}.`], [10 - u, `${a} needs ${u} to make ${up10(a)}, not ${10 - u}.`]], `${a} + ${u} = ${up10(a)}, and ${u} + ${b - u} = ${b}:`, "", {}, 100); } }
      default: return make100(rnd, level);
    }
  }),
  compLine: (rnd: Rnd): Question[] => six((i, level) => {
    const ab = (r: [number, number], ends = [9, 8]) => { for (;;) { const [a, b] = two(rnd, r); if (ends.includes(dO(b)) && b < 90) return [a, b]; } };
    switch (i) {
      case 0: { const [a, b] = ab([40, 70], [9]); return compLand(rnd, level, a, b); }
      case 1: { const [a, b] = ab([45, 75]); return compAdded(rnd, level, a, b); }
      case 2: { const [a, b] = ab([55, 85]); return compBack(rnd, level, a, b); }
      case 3: { const [a, b] = ab([55, 85]); return compWhich(rnd, level, a, b); }
      case 4: { const [a, b] = ab([65, 99], [9, 8, 7]); return compWhich(rnd, level, a, b); }
      default: { const [a, b] = ab([65, 99], [9, 8, 7]); return compFix(rnd, level, a, b); }
    }
  }),
  compAdd: (rnd: Rnd): Question[] => six((i, level) => {
    const ab = (r: [number, number], ends = [9, 8]) => { for (;;) { const [a, b] = two(rnd, r); if (ends.includes(dO(a)) && b - (10 - dO(a)) >= 11) return [a, b]; } };
    switch (i) {
      case 0: { const [a, b] = ab([40, 70], [9, 8]); return giveTake(rnd, level, a, b); }
      case 1: { const [a, b] = ab([45, 75]); return easySame(rnd, level, a, b); }
      case 2: { const [b, a] = ab([55, 85]); return compNext(rnd, level, a, b); }
      case 3: { const [b, a] = ab([55, 85], [7, 8, 9]); return eqMove(rnd, level, a, b); }
      case 4: { const [a, b] = ab([65, 99], [7, 8, 9]); return claimComp(rnd, level, a, b); }
      default: { const [a, b] = ab([65, 99], [6, 7, 8, 9]); return bothChange(rnd, level, a, b); }
    }
  }),
  ways: (rnd: Rnd): Question[] => six((i, level) => {
    switch (i) {
      case 0: return notWay(rnd, level, int(rnd, 45, 75));
      case 1: return pair2(rnd, level, int(rnd, 45, 75));
      case 2: return waysTens(rnd, level, 10 * int(rnd, 5, 10));
      case 3: return threeMake(rnd, level, int(rnd, 55, 85));
      case 4: { for (;;) { const a = int(rnd, 12, 40), c = int(rnd, 12, 30), b = int(rnd, 12, 45); if (a + b + c <= 99 && dO(b)) return eqQ(rnd, level, `${a} + ___ + ${c} = ${a + b + c}`, [[a + b + c - a, `That leaves out the ${c}.`], [a + b + c - c, `That leaves out the ${a}.`]], `${a} + ${c} = ${a + c}, and ${a + b + c} ${M} ${a + c} = ${b}:`, "", {}, 100); } }
      default: { for (;;) { const [a, b] = two(rnd, [65, 99]); if (dO(a) >= 6 && b - (10 - dO(a)) >= 11) return sameWay(rnd, level, a, b); } }
    }
  }),
  ioTable: (rnd: Rnd): Question[] => six((i, level) => {
    switch (i) {
      case 0: return ioBox(rnd, level, [11, 25], false);
      case 1: return ioRule(rnd, level, [11, 25]);
      case 2: return ioBox(rnd, level, [15, 35], true);
      case 3: return ioBox(rnd, level, [15, 35], false);
      case 4: return ioBox(rnd, level, [21, 45], false, true);
      default: return ioWrong(rnd, level, [21, 45]);
    }
  }),
  wordAdd: (rnd: Rnd): Question[] => six((i, level) => {
    switch (i) {
      case 0: { const [a, b] = two(rnd, [40, 70]); return story3(rnd, level, "together", a, b, 0, true); }
      case 1: { const [a, b] = two(rnd, [45, 75], true); return story3(rnd, level, "addTo", a, b, 0, false); }
      case 2: { const [a, b] = two(rnd, [55, 85], true); return story3(rnd, level, "moreBig", a, b, 0, true); }
      case 3: { const [a, b] = two(rnd, [55, 85]); return story3(rnd, level, "start", a, b, 0, false); }
      case 4: { const x = int(rnd, 21, 38), y = int(rnd, 11, 99 - 2 * x); return story3(rnd, level, "inAll", x, Math.min(y, 29), 0, false); }
      default: { for (;;) { const l = [int(rnd, 12, 35), int(rnd, 12, 35), int(rnd, 12, 35)]; if (total(l) <= 99 && total(l) >= 60 && l.every(dO)) return story3(rnd, level, "three", l[0], l[1], l[2], false); } }
    }
  }),
  wordThree: (rnd: Rnd): Question[] => six((i, level) => {
    switch (i) {
      case 0: return threeStory(rnd, level, three9(rnd, [19, 21]), false);
      case 1: return threeStory(rnd, level, three9(rnd, [19, 22]), true);
      case 2: return threeMiss(rnd, level, three9(rnd, [20, 23]));
      case 3: return threeTen(rnd, level, three9(rnd, [16, 19], true));
      case 4: return threeCmp(rnd, level, [20, 26]);
      default: return threeGive(rnd, level, three9(rnd, [22, 26]), int(rnd, 4, 9));
    }
  }),
  writeSent: (rnd: Rnd): Question[] => six((i, level) => {
    switch (i) {
      case 0: { const [a, b] = two(rnd, [45, 75], true); return storySent3(rnd, level, pick(rnd, ["together", "addTo"] as Kind[]), a, b, 0, "Which addition sentence tells the story?"); }
      case 1: { const [a, b] = two(rnd, [45, 75], true); return claimSum(rnd, level, a, b); }
      case 2: { const [a, b] = two(rnd, [55, 85], true); return picSent(rnd, level, "bar diagram", [a, b], { kind: "bar", parts: [a, b], ask: -1 }, [[1, 10], [0, -10]]); }
      case 3: { for (;;) { const x = int(rnd, 21, 35), y = int(rnd, 11, Math.min(29, 99 - 2 * x)); if (x !== y) return storySent3(rnd, level, "inAll", x, y, 0, "Which addition sentence shows how many they have in all?"); } }
      case 4: { const [a, b] = two(rnd, [65, 99], true); return storySent3(rnd, level, "moreBig", Math.max(a, b), Math.min(a, b), 0, "Which addition sentence is right?", true); }
      default: { const [a, b] = two(rnd, [65, 99], true); return storySent3(rnd, level, "start", a, b, 0, "Which addition sentence tells the story, with the answer in it?"); }
    }
  }),
  picSent: (rnd: Rnd): Question[] => six((i, level) => {
    switch (i) {
      case 0: { const [a, b] = two(rnd, [40, 70], false); return picSent(rnd, level, "blocks", [a, b], blocksOf(a, b), [[1, 10], [1, 1], [0, -1]]); }
      case 1: { const l = three9(rnd, [19, 23]), ts = shuffled(rnd, PICT).slice(0, 3) as Thing[]; return picSent(rnd, level, "picture", l, rowsPic(ts, l), [[2, 1], [0, -1]]); }
      case 2: { const [a, b] = two(rnd, [50, 80], true); return picSent(rnd, level, "blocks", [a, b], blocksOf(a, b), [[1, 10], [0, 1]]); }
      case 3: { const [a, b] = two(rnd, [50, 80]); return picSent(rnd, level, "open number line", [a, b], open(a, [10 * dT(b), dO(b)], { end: true }), [[1, -dO(b)], [1, 10]]); }
      case 4: { for (;;) { const l = [int(rnd, 12, 35), int(rnd, 12, 35), int(rnd, 12, 35)]; if (total(l) <= 99 && total(l) >= 60 && l.every(dO)) return picSent(rnd, level, "bar diagram", l, { kind: "bar", parts: l, ask: -1 }, [[2, 10], [1, -1]]); } }
      default: { const [a, b] = two(rnd, [75, 99], true); return picSent(rnd, level, "blocks", [a, b], blocksOf(a, b), [[0, 10], [1, -1]]); }
    }
  }),
};

// ---- Topic 3 introductions (examples use doubles such as 38 + 38, numbers past the questions' ranges, or below 20, so
// they never answer a question) ----
const CHART100: IntroPart = { heading: "The hundred chart", text: "One box to the right is 1 more, one box to the left is 1 less. One row down is 10 more, one row up is 10 less. With one number shown, count the rows and the boxes from it." };
const COUNT3: IntroPart = { heading: "Tens and ones", text: "Counting on by 10 adds a ten; counting on by 1 adds a one. From 71: 81, 91, 92 is 2 tens and 1 one more, so 71 + 21 = 92. To find the start, count back." };
const PATTERN: IntroPart = { heading: "Patterns", text: "Find what is added from one number to the next (10 more and 1 more adds 11; 10 more and 1 less adds 9), then add it again for the next number." };
const OPEN2: IntroPart = { heading: "Open number lines", text: "Jump the tens first, then the ones: 38 + 38 is +30 to 68, then +8 to 76. Or stop on a ten: +30 to 68, +2 to 70, +6 to 76. All the jumps together are the number added." };
const CHECKJ: IntroPart = { heading: "Check the jumps", text: "The tens jump is the tens of the number added, the ones jumps make its ones. A missing jump or stop: what the other jumps leave." };
const TENS: IntroPart = { heading: "Adding tens", text: "Adding tens changes only the tens: 72 + 20 is 7 tens and 2 tens, 9 tens, and the 2 ones stay: 92. Bags of 10 are tens: 3 bags of 10 are 30." };
const MOVE: IntroPart = { heading: "The same sum", text: "Move a ten from one number to the other and the sum stays the same. In an equation, both sides make the same number: work out the side you can, then find the missing number." };
const NEXTTEN: IntroPart = { heading: "Make the next ten", text: "Break the one-digit number into what makes the next ten, then the rest. 18 + 7: 18 needs 2 to make 20, and 7 is 2 and 5, so 18 + 7 = 20 + 5 = 25." };
const BOTHTO: IntroPart = { heading: "Break apart both", text: "Break both numbers into tens and ones: 38 + 38 is 3 tens and 3 tens, 8 ones and 8 ones: 60 and 16 make 76: the ones made a new ten. Or add the tens first: 38 + 30 = 68, then + 8. Two numbers make 100 when the ones make 10 and the tens make 9 tens." };
const COMP: IntroPart = { heading: "Compensation", text: "To add a number just under a ten, add the ten, then take back what was too much. 47 + 47: add 50 (97), then back 3: 94. On an open number line: a jump ahead, then a jump back." };
const GIVE: IntroPart = { heading: "Give and take", text: "Give some of one number to the other to make a ten: 47 and 47 make as much as 50 and 44. What one number gets, the other gives, so the sum stays the same." };
const WAYS3: IntroPart = { heading: "Ways to make a number", text: "Many additions make the same number. Check each: add the tens, add the ones, make a new ten when the ones make 10 or more. If one number grows, the other must shrink by as much." };
const IO: IntroPart = { heading: "Input and output tables", text: "The rule says what to add: each In number plus the rule is its Out number. A missing In: the Out take away the rule. No rule shown: find it from a full column, then use it." };
const STORY3: IntroPart = { heading: "Two-digit stories", text: "Find what is known and what is asked. Together, more and \"fewer than\" (the other has more) often mean add. Two steps: first find the number you need, then use it." };
const THREE: IntroPart = { heading: "Three numbers", text: "Add three numbers in any order. Look for two that make 10 first: in 6, 4 and 5, the 6 and the 4 make 10, so the sum is 15. A missing part: the whole take away the parts you know. To compare, find each whole first." };
const SENT: IntroPart = { heading: "Addition sentences", text: "A sentence uses the story's or the picture's numbers and the answer: the parts, =, then the whole. Check that it is true: the ones may make a new ten. If someone writes a sum, work it out before you say yes or no." };

const T3I = {
  oneTen: [CHART100, COUNT3, PATTERN],
  lineAdd: [OPEN2, CHECKJ, ex("38 + 38 with a stop on a ten: **+30, +2, +6**.")],
  addTens: [TENS, MOVE, { heading: "Mistakes", text: "Adding 3 ones instead of 3 tens, or one ten too many or too few, gives a wrong sum. Check the tens digit." }],
  breakOne: [NEXTTEN, ex("To add 6 to a number in the 10s by making 20 with 4 first: the number is **16**, the sum **22**.")],
  breakTwo: [BOTHTO, ex("38 + 38: tens 60, ones 16, sum **76**.")],
  compLine: [COMP, ex("47 + 47 on an open number line: **+50, then back 3**.")],
  compAdd: [GIVE, COMP],
  ways: [WAYS3, ex("Tens that make 40: 10 and 30, 20 and 20 (30 and 10 is the same way): **2** ways.")],
  ioTable: [IO, ex("Rule add 47: In 47, Out **94**.")],
  wordAdd: [STORY3, ex("Mia has 38 shells and 38 more come: 38 + 38 = **76**.")],
  wordThree: [THREE, ex("Bags of 6, 4 and 9 shells and bags of 8, 7 and 2: **19** and **17**, so 2 more.")],
  writeSent: [SENT, STORY3, ex("38 and 38 more: 38 + 38 = **76**.")],
  picSent: [SENT, { heading: "Pictures", text: "Rods are tens and cubes are ones; ten cubes make a new rod. Count each part of the picture, then add." }, ex("3 rods and 8 cubes twice: 38 + 38 = **76**.")],
};

/** The chapters of Topic 3, in course order. */
export const CHAPTERS: GkChapter[] = [
  C("3.1.1", T3I.oneTen, T3.oneTen),
  C("3.2.1", T3I.lineAdd, T3.lineAdd),
  C("3.2.2", T3I.addTens, T3.addTens),
  C("3.3.1", T3I.breakOne, T3.breakOne),
  C("3.3.2", T3I.breakTwo, T3.breakTwo),
  C("3.4.1", T3I.compLine, T3.compLine),
  C("3.4.2", T3I.compAdd, T3.compAdd),
  C("3.5.1", T3I.ways, T3.ways),
  C("3.5.2", T3I.ioTable, T3.ioTable),
  C("3.6.1", T3I.wordAdd, T3.wordAdd),
  C("3.6.2", T3I.wordThree, T3.wordThree),
  C("3.7.1", T3I.writeSent, T3.writeSent),
  C("3.7.2", T3I.picSent, T3.picSent),
];
