// Math mode M9, Grade 2 Topic 14 (split from src/math/g2.ts, audit T2: one file per Topic).
// ==== Topic 14: More Addition, Subtraction, and Length. Grade 1 Topic 12 compares lengths with clips and cubes; Grade 2
// Topic 12 measures in inches, feet, yards, centimeters and meters, asks how much longer and cuts off two pieces. Topic 14
// goes further (Common Core 2.MD.B.5, 2.MD.B.6, 2.NBT.B.5): how much shorter and taller, which two differ by a length,
// two steps (pieces end to end against a whole, a length compared through another), stories put together, taken apart,
// bought and used, with three parts, equations with ? for the unknown, perimeter (rectangles, squares, triangles,
// pentagons, shapes on dot paper, a missing side, two perimeters compared, perimeter stories), comparison stories with
// the bigger or smaller length unknown ("shorter" that needs adding), the start or the change unknown, number lines with
// equal spaces (jumps to scale, a missing jump, counting up to subtract) and a measuring tape read from any mark ====
import type { IntroPart, Level, Question } from "../course";
import { cap, ex, type GkChapter, int, NAMES, pick, type Rnd, shuffled, six } from "../gk";
import { textQ } from "../g1";
import type { CountPic } from "../../render/art-count";
import { C, nq9, re9 } from "./shared";
import { both, isUS, sys } from "../both";
import { absDig10 } from "./t10";
import { COL12, L12, pl12, some12, UW12 } from "./t12";
import { ell13 } from "./t13";

type U14 = "in" | "ft" | "yd" | "cm" | "m";
const AB14: Record<U14, string> = { in: "in", ft: "ft", yd: "yd", cm: "cm", m: "m" };
/** "34-inch" (a length before a noun). */
const adj14 = (v: number, u: U14) => `${v}-${UW12[u][0]}`;
/** "a" or "an" before a number (an 8, an 11, an 18, an 80). */
const aN14 = (v: number) => (/^(8|11|18)/.test(String(v)) && !/^1[^18]/.test(String(v)) ? "an" : "a");
const nq14 = (level: Level, question: string, n: number, cands: [number, string][], right: string, extra: Partial<Question> = {}) => nq9(level, question, n, cands, right, extra, 200);
/** Two lengths from lo to hi, a − b at least `minD`, no 0 ones; `brk`: the ones need a broken ten (null: either). */
const pr14 = (rnd: Rnd, lo: number, hi: number, brk: boolean | null, minD = 11, blo = lo, bhi = hi) => re9(() => {
  const a = int(rnd, lo, hi), b = int(rnd, blo, bhi);
  if (a - b < minD || a % 10 === 0 || b % 10 === 0 || (brk !== null && a % 10 < b % 10 !== brk)) return undefined;
  return [a, b] as [number, number];
});
/** Two lengths to add from the ranges, ones not 0, a new ten as asked, the sum at most `max`. */
const ad14 = (rnd: Rnd, ra: [number, number], rb: [number, number], ten: boolean, max = 99) => re9(() => {
  const a = int(rnd, ...ra), b = int(rnd, ...rb);
  if (a % 10 === 0 || b % 10 === 0 || a + b > max || (a % 10) + (b % 10) >= 10 !== ten) return undefined;
  return [a, b] as [number, number];
});
const swap14 = (n: number) => 10 * (n % 10) + Math.floor(n / 10);
/** Long things in each unit, with colors (comparing stories). */
const LONG14: Record<U14, string[]> = { in: ["ribbon", "string", "scarf"], cm: ["ribbon", "string", "scarf"], ft: ["rope", "hose", "fence"], m: ["rope", "hose", "fence"], yd: ["rope", "fence"] };
// Metric and US (owner, 11 Dec 2026): the units of the version being made (src/math/both.ts)
const UNITS14 = (): U14[] => (isUS() ? ["in", "ft"] : ["cm", "m"]);

// ---- 14-1: how much longer or shorter ----
/** "The red ribbon is 52 inches long. The blue ribbon is 35 inches long. How many inches shorter is the blue ribbon?" */
function shorter14(rnd: Rnd, level: Level, u: U14, lo: number, hi: number, brk: boolean, pic: boolean): Question {
  const [a, b] = pr14(rnd, lo, hi, brk), [c1, c2] = some12(rnd, COL12, 2), x = pick(rnd, LONG14[u]), d = a - b, why = `Take the shorter length from the longer one: ${a} − ${b} = ${d}. The ${c2} ${x} is ${L12(d, u)} shorter.`;
  const c: [number, string][] = [[a + b, `"How much shorter" compares two lengths: subtract, do not add. ${why}`], [b, `${b} is the ${c2} ${x}'s length, not the difference. ${why}`]];
  if (brk) c.push([absDig10(a, b), `Each smaller digit was taken from the bigger one. Break a ten first. ${why}`], [d + 10, `After breaking a ten, the tens have 1 fewer. ${why}`]);
  else c.push([d + 10, `Subtract the tens too: ${Math.floor(a / 10)} tens take away ${Math.floor(b / 10)} tens. ${why}`]);
  return nq14(level, `The ${c1} ${x} is ${L12(a, u)} long. The ${c2} ${x} is ${L12(b, u)} long. How many ${pl12(u)} shorter is the ${c2} ${x}?`, d, c, `${d}. ${why}`, pic ? { pic: { kind: "barCmp", big: a, small: b, ask: "diff", names: [c1, c2] } } : {});
}
/** "Ana is 52 inches tall. Kai is 41 inches tall. How many inches taller is Ana than Kai?" (or trees, towers; shorter). */
function taller14(rnd: Rnd, level: Level): Question {
  const u = pick(rnd, UNITS14()), [lo, hi] = u === "in" ? [38, 59] : u === "m" ? [12, 45] : [21, 95], [a, b] = pr14(rnd, lo, hi, false), d = a - b;
  const [A, B] = u === "in" ? some12(rnd, NAMES, 2) : u === "cm" ? ["the red tower", "the blue tower"] : ["the oak tree", "the pine tree"], tall = rnd() < 0.5;
  const why = `Take the shorter height from the taller one: ${a} − ${b} = ${d}. ${cap(tall ? A : B)} is ${L12(d, u)} ${tall ? "taller" : "shorter"}.`;
  return nq14(level, `${cap(A)} is ${L12(a, u)} tall. ${cap(B)} is ${L12(b, u)} tall. How many ${pl12(u)} ${tall ? `taller is ${A} than ${B}` : `shorter is ${B} than ${A}`}?`, d,
    [[a + b, `To compare heights, subtract; do not add. ${why}`], [tall ? a : b, `That is a height, not the difference. ${why}`], [d + 10, `Subtract the tens too. ${why}`]], `${d}. ${why}`);
}
/** "The red ribbon is 64 centimeters long, the blue one 41, the green one 46 and the yellow one 29. Which two ribbons differ by 18 centimeters?" */
function whichTwo14(rnd: Rnd, level: Level): Question {
  const u = pick(rnd, UNITS14()), x = pick(rnd, LONG14[u]);
  return re9(() => {
    const ls = [0, 1, 2, 3].map(() => int(rnd, 21, 95));
    if (new Set(ls).size < 4 || ls.some((v) => v % 10 === 0)) return undefined;
    const pairs: [number, number][] = [[0, 1], [0, 2], [0, 3], [1, 2], [1, 3], [2, 3]], dif = (p: [number, number]) => Math.abs(ls[p[0]] - ls[p[1]]);
    const [r, ...rest] = shuffled(rnd, pairs), d = dif(r);
    if (d < 11 || pairs.filter((p) => dif(p) === d).length !== 1) return undefined;
    const name = (p: [number, number]) => `${cap(COL12[p[0]])} and ${COL12[p[1]]}`, how = (p: [number, number]) => { const [h, l] = ls[p[0]] > ls[p[1]] ? [ls[p[0]], ls[p[1]]] : [ls[p[1]], ls[p[0]]]; return `${h} − ${l} = ${h - l}`; };
    const why = `Subtract the shorter from the longer, two at a time: ${name(r).toLowerCase()} differ by ${how(r)}.`;
    return textQ(level, `The red ${x} is ${L12(ls[0], u)} long, the blue one ${ls[1]}, the green one ${ls[2]} and the yellow one ${ls[3]}. Which two ${x}s differ by ${L12(d, u)}?`, name(r),
      rest.slice(0, 3).map((p) => [name(p), `${name(p)}: ${how(p)}, not ${d}. ${why}`]), `${name(r)}. ${why}`);
  });
}
/** "The board is 92 inches long. Two sticks, 27 inches and 38 inches long, lie end to end along it. How many inches shorter are the two sticks together than the board?" */
function bothDiff14(rnd: Rnd, level: Level): Question {
  const u = pick(rnd, UNITS14()), [x, ys] = u === "in" || u === "cm" ? ["board", "sticks"] : ["fence", "ropes"];
  return re9(() => {
    const a = int(rnd, 71, 98), [p, q] = ad14(rnd, [15, 35], [15, 35], true), s = p + q, r = a - s;
    if (r < 11 || a % 10 === 0) return undefined;
    const why = `First the two ${ys} together: ${p} + ${q} = ${s}. Then compare: ${a} − ${s} = ${r}.`;
    return nq14(level, `The ${x} is ${L12(a, u)} long. Two ${ys}, ${L12(p, u)} and ${L12(q, u)} long, lie end to end along it. How many ${pl12(u)} shorter are the two ${ys} together than the ${x}?`, r,
      [[s, `${s} is the two ${ys} together. Now compare with the ${x}. ${why}`], [a - p, `Both ${ys} count, not just one. ${why}`], [a - q, `Both ${ys} count, not just one. ${why}`], [r + 10, `${p} + ${q} makes a new ten. ${why}`]], `${r}. ${why}`);
  });
}
/** "The red rope is 84 feet long. The blue rope is 17 feet shorter than the red rope. The green rope is 39 feet long. How many feet longer is the blue rope than the green rope?" */
function chain14(rnd: Rnd, level: Level): Question {
  const u = pick(rnd, UNITS14()), x = pick(rnd, LONG14[u]);
  return re9(() => {
    const a = int(rnd, 61, 95), d1 = int(rnd, 11, 29), b = a - d1, g = int(rnd, 15, 59), r = b - g;
    if (r < 5 || [a, d1, g].some((v) => v % 10 === 0)) return undefined;
    const why = `First the blue ${x}: ${a} − ${d1} = ${b}. Then compare it with the green one: ${b} − ${g} = ${r}.`;
    return nq14(level, `The red ${x} is ${L12(a, u)} long. The blue ${x} is ${L12(d1, u)} shorter than the red ${x}. The green ${x} is ${L12(g, u)} long. How many ${pl12(u)} longer is the blue ${x} than the green ${x}?`, r,
      [[a - g, `That compares the red ${x}, not the blue one. ${why}`], [b, `${b} is the blue ${x}'s length; now compare. ${why}`], [a + d1 - g, `The blue ${x} is shorter than the red one: subtract ${d1}. ${why}`], [r + 10, `Check the tens: 10 too many. ${why}`]], `${r}. ${why}`);
  });
}

// ---- 14-1: length stories in customary and in metric units ----
/** Things for stories in each unit. */
const ST14: Record<U14, string[]> = { in: ["ribbon", "string", "board"], cm: ["ribbon", "string", "board"], ft: ["rope", "hose"], yd: ["rope", "fabric"], m: ["rope", "hose"] };
/** "Mei has a 34-inch ribbon and a 25-inch ribbon. Mei joins them end to end. How many inches long are they together?" */
function join14(rnd: Rnd, level: Level, us: U14[]): Question {
  const u = pick(rnd, us), x = pick(rnd, ST14[u].filter((t) => t !== "board" && t !== "fabric")), N = pick(rnd, NAMES), [a, b] = ad14(rnd, [21, 49], [11, 39], false), s = a + b;
  const why = `End to end: add the two lengths. ${a} + ${b} = ${s}.`;
  return nq14(level, `${N} has ${aN14(a)} ${adj14(a, u)} ${x} and ${aN14(b)} ${adj14(b, u)} ${x}. ${N} joins them end to end. How many ${pl12(u)} long are they together?`, s,
    [[a - b, `Joined end to end, the lengths add up; do not subtract. ${why}`], [a, `That is one ${x} only. ${why}`], [s + 10, `Add the tens again: ${Math.floor(a / 10)} tens and ${Math.floor(b / 10)} tens. ${why}`]], `${s}. ${why}`);
}
/** "A board is 72 inches long. Sam cuts it into two pieces. One piece is 35 inches long. How many inches long is the other piece?" */
function apart14(rnd: Rnd, level: Level, us: U14[]): Question {
  const u = pick(rnd, us), x = pick(rnd, ST14[u]), N = pick(rnd, NAMES), [a, p] = pr14(rnd, 41, 98, false, 11, 12, 49), r = a - p;
  const why = `The two pieces make the whole: ${a} − ${p} = ${r}. Check: ${p} + ${r} = ${a}.`;
  return nq14(level, `A ${x} is ${L12(a, u)} long. ${N} cuts it into two pieces. One piece is ${L12(p, u)} long. How many ${pl12(u)} long is the other piece?`, r,
    [[a + p, `The pieces are parts of the ${x}: subtract, do not add. ${why}`], [p, `${p} is the first piece. ${why}`], [r + 10, `Subtract the tens too. ${why}`]], `${r}. ${why}`);
}
/** "Kai lays three pieces of rope end to end: 24 feet, 18 feet and 31 feet. How many feet long are they in all?" */
function three14(rnd: Rnd, level: Level, us: U14[]): Question {
  const u = pick(rnd, us), x = pick(rnd, ST14[u].filter((t) => t !== "board")), N = pick(rnd, NAMES);
  return re9(() => {
    const [p, q, r] = [int(rnd, 12, 39), int(rnd, 12, 39), int(rnd, 12, 39)], s = p + q + r;
    if (s > 99 || [p, q, r].some((v) => v % 10 === 0) || (p % 10) + (q % 10) + (r % 10) < 10 || new Set([p, q, r]).size < 3) return undefined;
    const why = `Add all three: ${p} + ${q} = ${p + q}, then ${p + q} + ${r} = ${s}.`;
    return nq14(level, `${N} lays three pieces of ${x} end to end: ${L12(p, u)}, ${L12(q, u)} and ${L12(r, u)}. How many ${pl12(u)} long are they in all?`, s,
      [[p + q, `The third piece counts too. ${why}`], [q + r, `The first piece counts too. ${why}`], [s - 10, `The ones make a new ten. ${why}`], [s + 10, `Check the tens: 10 too many. ${why}`]], `${s}. ${why}`);
  });
}
/** "A rope is 84 feet long. Ana cuts off 27 feet. Which equation can you use to find how long the rest of the rope is?" */
function eqStory14(rnd: Rnd, level: Level, us: U14[]): Question {
  const u = pick(rnd, us), x = pick(rnd, ST14[u]), N = pick(rnd, NAMES), [a, p] = pr14(rnd, 51, 95, true, 11, 12, 49), sw = swap14(p);
  const right = rnd() < 0.5 ? `${a} − ${p} = ?` : `${p} + ? = ${a}`, why = `The rest and the piece cut off make the whole ${x}: ${a} − ${p} = ?, or ${p} + ? = ${a}.`;
  const w: [string, string][] = [[`${a} + ${p} = ?`, `A piece is cut off: the rest is shorter than ${a}. ${why}`], [`? − ${p} = ${a}`, `That makes ${a} the rest, but ${a} is the whole ${x}. ${why}`]];
  if (sw !== p && sw < a && sw % 10 !== 0) w.push([`${a} − ${sw} = ?`, `The digits of ${p} were swapped. ${why}`]);
  w.push([`? + ${a} = ${p}`, `${a} is the whole, so it goes alone on one side. ${why}`]);
  return textQ(level, `A ${x} is ${L12(a, u)} long. ${N} cuts off ${L12(p, u)}. Which equation can you use to find how long the rest is?`, right, w, `${right}. ${why}`);
}
/** "Lea has 45 inches of ribbon. Lea buys 38 inches more, then uses 56 inches. How many inches of ribbon are left?" */
function buyUse14(rnd: Rnd, level: Level, us: U14[]): Question {
  const u = pick(rnd, us), x = pick(rnd, ST14[u].filter((t) => t !== "board" && t !== "hose")), N = pick(rnd, NAMES);
  return re9(() => {
    const [a, b] = ad14(rnd, [21, 49], [15, 39], true), s = a + b, c = int(rnd, 15, s - 11), r = s - c;
    if (c % 10 === 0 || r < 11) return undefined;
    const why = `First add what ${N} buys: ${a} + ${b} = ${s}. Then take away what is used: ${s} − ${c} = ${r}.`;
    return nq14(level, `${N} has ${L12(a, u)} of ${x}. ${N} buys ${L12(b, u)} more, then uses ${L12(c, u)}. How many ${pl12(u)} of ${x} are left?`, r,
      [[s, `That is before using any. ${why}`], [s + c, `What is used is taken away, not added. ${why}`], [r + 10, `Check the tens: 10 too many. ${why}`], [Math.abs(a - c) + b, `Do one step at a time, in order. ${why}`]], `${r}. ${why}`);
  });
}
/** "A path has three parts. Two of them are 28 meters and 35 meters long. The whole path is 90 meters long. How many meters long is the third part?" */
function third14(rnd: Rnd, level: Level, us: U14[]): Question {
  const u = pick(rnd, us), x = pick(rnd, u === "in" || u === "cm" ? ["ribbon", "paper chain"] : ["path", "fence", "rope"]);
  return re9(() => {
    const W = int(rnd, 71, 98), p = int(rnd, 15, 39), q = int(rnd, 15, 39), r = W - p - q;
    if (r < 11 || [W, p, q].some((v) => v % 10 === 0) || p === q) return undefined;
    const why = `The three parts make the whole: ${p} + ${q} = ${p + q}, then ${W} − ${p + q} = ${r}.`;
    return nq14(level, `A ${x} has three parts. Two of them are ${L12(p, u)} and ${L12(q, u)} long. The whole ${x} is ${L12(W, u)} long. How many ${pl12(u)} long is the third part?`, r,
      [[W - p, `Both known parts are taken away, not one. ${why}`], [W - q, `Both known parts are taken away, not one. ${why}`], [p + q, `${p + q} is the two known parts. ${why}`], [r + 10, `Check the tens: 10 too many. ${why}`]], `${r}. ${why}`);
  });
}

// ---- 14-1: perimeter ----
type P14 = [number, number][];
const peri14 = (pts: P14, labels: string[], c: number): CountPic => ({ kind: "peri", pts, labels, c });
/** A rectangle's look: long side across, not too thin. Sides: top, right, bottom, left. */
const rect14 = (l: number, w: number): P14 => { const h = Math.max(0.45, Math.min(0.8, w / l)); return [[0, 0], [1, 0], [1, h], [0, h]]; };
const SQ14: P14 = [[0, 0], [1, 0], [1, 1], [0, 1]];
const TRI14: P14[] = [[[0, 1], [0.55, 0], [1.15, 1]], [[0, 1], [0.3, 0], [1.2, 1]]];
const HOUSE14: P14 = [[0, 0.45], [0.5, 0], [1, 0.45], [1, 1.05], [0, 1.05]];
const QUAD14: P14[] = [[[0.25, 0], [0.9, 0], [1.15, 0.8], [0, 0.8]], [[0, 0], [1, 0.1], [0.9, 0.8], [0.15, 0.7]]];
const lab14 = (v: number, u: U14) => `${v} ${AB14[u]}`;
const plus14 = (l: number[]) => l.join(" + ");
const RU14 = (): U14[] => [isUS() ? "in" : "cm"];
/** "How many centimeters is the perimeter of the rectangle?" (all four sides labeled). */
function periAll14(rnd: Rnd, level: Level): Question {
  const u = pick(rnd, RU14()), l = int(rnd, 6, 15), w = int(rnd, 3, Math.min(9, l - 1)), P = 2 * (l + w), why = `Add all 4 sides: ${plus14([l, w, l, w])} = ${P}.`;
  return nq14(level, `How many ${pl12(u)} is the perimeter of the rectangle?`, P, [[l + w, `The perimeter goes all the way around: 4 sides, not 2. ${why}`], [2 * l + w, `One side was missed. ${why}`], [4 * l, `Only 2 sides are ${l} long. ${why}`]],
    `${P}. ${why}`, { pic: peri14(rect14(l, w), [lab14(l, u), lab14(w, u), lab14(l, u), lab14(w, u)], int(rnd, 0, 5)) });
}
/** "How many inches is the perimeter of the square?" (one side labeled). */
function periSq14(rnd: Rnd, level: Level): Question {
  const u = pick(rnd, RU14()), s = int(rnd, 6, 12), P = 4 * s, why = `A square has 4 equal sides: ${plus14([s, s, s, s])} = ${P}.`;
  return nq14(level, `How many ${pl12(u)} is the perimeter of the square?`, P, [[s, `${s} is one side. The perimeter goes all the way around. ${why}`], [2 * s, `A square has 4 sides, not 2. ${why}`], [3 * s, `One side was missed. ${why}`]],
    `${P}. ${why}`, { pic: peri14(SQ14, [lab14(s, u), "", "", ""], int(rnd, 0, 5)) });
}
/** A rectangle with two sides labeled (the others are equal to them). */
const two14 = (rnd: Rnd, u: U14, l: number, w: number, ask = false) => peri14(rect14(l, w), [lab14(l, u), ask ? "?" : lab14(w, u), "", ""], int(rnd, 0, 5));
/** "How many centimeters is the perimeter of the rectangle?" (two sides labeled, two-digit). */
function periTwo14(rnd: Rnd, level: Level): Question {
  const u = pick(rnd, RU14());
  return re9(() => {
    const l = int(rnd, 12, 29), w = int(rnd, 5, 15), P = 2 * (l + w);
    if (w >= l || P > 99 || l % 10 === 0) return undefined;
    const why = `Opposite sides of a rectangle are equal: ${plus14([l, w, l, w])} = ${P}.`;
    return nq14(level, `How many ${pl12(u)} is the perimeter of the rectangle?`, P, [[l + w, `The two sides not labeled count too. ${why}`], [2 * l + w, `One side was missed. ${why}`], [P - 10, `Add the ones again: they make a new ten. ${why}`], [P + 10, `Check the tens: 10 too many. ${why}`]], `${P}. ${why}`, { pic: two14(rnd, u, l, w) });
  });
}
/** "Which addition finds the perimeter of the rectangle?" */
function periAdd14(rnd: Rnd, level: Level): Question {
  const u = pick(rnd, RU14()), l = int(rnd, 11, 29), w = int(rnd, 4, Math.min(15, l - 2)), right = plus14([l, w, l, w]), why = `A rectangle has 4 sides, and opposite sides are equal: ${right}.`;
  return textQ(level, "Which addition finds the perimeter of the rectangle?", right, shuffled(rnd, [[plus14([l, w]), `That adds 2 sides only. ${why}`], [plus14([l, l, l, l]), `Only 2 sides are ${l} long. ${why}`], [plus14([l, w, l]), `One side is missing. ${why}`]]),
    `${right}. ${why}`, { pic: two14(rnd, u, l, w) });
}
/** "The perimeter of the rectangle is 50 centimeters. How many centimeters long is the side with the question mark?" */
function periMiss14(rnd: Rnd, level: Level): Question {
  const u = pick(rnd, RU14());
  return re9(() => {
    const l = int(rnd, 11, 25), w = int(rnd, 4, 15), P = 2 * (l + w);
    if (w === l || l % 10 === 0 || P > 99) return undefined;
    const why = `Take the two sides of ${l} away: ${P} − ${2 * l} = ${2 * w}. That is the 2 equal sides left: ${w} + ${w} = ${2 * w}.`;
    return nq14(level, `The perimeter is ${L12(P, u)}. How many ${pl12(u)} is the side with the question mark?`, w,
      [[2 * w, `${2 * w} is the 2 short sides together; split it into 2 equal sides. ${why}`], [P - l, `There are 2 sides of ${l}, not 1. ${why}`], [l, `The side with the question mark is not ${l}. ${why}`], [w + 1, `Check: the 2 sides must make ${2 * w}. ${why}`], [w - 1, `Check: the 2 sides must make ${2 * w}. ${why}`]], `${w}. ${why}`, { pic: two14(rnd, u, l, w, true) });
  });
}
/** "A rectangle is 16 centimeters long and 9 centimeters wide. A square has sides of 14 centimeters. How many centimeters longer is the square's perimeter?" */
function periCmp14(rnd: Rnd, level: Level): Question {
  const u = pick(rnd, RU14());
  return re9(() => {
    const l = int(rnd, 11, 19), w = int(rnd, 4, 9), s = int(rnd, 11, 24), R = 2 * (l + w), S = 4 * s, d = S - R;
    if (d < 2 || S > 99 || s === l) return undefined;
    const why = `The rectangle: ${plus14([l, w, l, w])} = ${R}. The square: ${plus14([s, s, s, s])} = ${S}. Then ${S} − ${R} = ${d}.`;
    return nq14(level, `A rectangle is ${L12(l, u)} long and ${L12(w, u)} wide. A square has sides of ${L12(s, u)}. How many ${pl12(u)} longer is the square's perimeter than the rectangle's?`, d,
      [[Math.abs(s - l), `That compares one side only. Compare the perimeters. ${why}`], [S, `${S} is the square's perimeter; now compare. ${why}`], [R, `${R} is the rectangle's perimeter. ${why}`], [d + 10, `Check the tens: 10 too many. ${why}`]], `${d}. ${why}`);
  });
}
/** "How many centimeters is the perimeter of the triangle?" */
function triP14(rnd: Rnd, level: Level): Question {
  const u = pick(rnd, RU14());
  return re9(() => {
    const a = int(rnd, 5, 19), b = int(rnd, 5, 19), c = int(rnd, Math.abs(a - b) + 2, Math.min(19, a + b - 2)), P = a + b + c;
    if (new Set([a, b, c]).size < 2) return undefined;
    const why = `Add the 3 sides: ${plus14([a, b, c])} = ${P}.`;
    return nq14(level, `How many ${pl12(u)} is the perimeter of the triangle?`, P, [[a + b, `A triangle has 3 sides: add all of them. ${why}`], [b + c, `A triangle has 3 sides: add all of them. ${why}`], [3 * Math.max(a, b, c), `The sides are not all equal. ${why}`], [P + 10, `Check the tens: 10 too many. ${why}`]],
      `${P}. ${why}`, { pic: peri14(pick(rnd, TRI14), [lab14(a, u), lab14(b, u), lab14(c, u)], int(rnd, 0, 5)) });
  });
}
/** "The dots are 1 centimeter apart. Find the perimeter in centimeters." (a shape like an L). */
function dotP14(rnd: Rnd, level: Level): Question {
  const a = int(rnd, 3, 5), d = int(rnd, 3, 4), c = int(rnd, 1, a - 1), b = int(rnd, 1, d - 1), P = 2 * (a + d), area = a * b + c * (d - b), L = [a, b, a - c, d - b, c, d];
  const why = `Count the spaces between the dots along each side, all the way around: ${plus14(L)} = ${P}.`;
  return nq14(level, "The dots are 1 centimeter apart. Find the perimeter in centimeters.", P,
    [[area, `${area} counts the squares inside. The perimeter goes around the outside. ${why}`], [6, `The shape has 6 sides, but they are not all 1 centimeter. ${why}`], [P - 2, `A side was missed. ${why}`], [P + 2, `A side was counted twice. ${why}`]], `${P}. ${why}`, { pic: { kind: "geo", shape: { pts: ell13(a, b, c, d), c: int(rnd, 0, 5), over: true } } });
}
/** "How many inches is the perimeter of the shape?" (a pentagon like a house). */
function houseP14(rnd: Rnd, level: Level): Question {
  const u = pick(rnd, RU14()), r = int(rnd, 8, 15), h = int(rnd, 6, 14), b = int(rnd, r + 1, Math.min(2 * r - 1, 24)), P = 2 * r + 2 * h + b, L = [r, r, h, b, h];
  const why = `Add all 5 sides: ${plus14(L)} = ${P}.`;
  return nq14(level, `How many ${pl12(u)} is the perimeter of the shape?`, P, [[P - h, `The shape has 5 sides: one was missed. ${why}`], [r + h + b, `Each side counts, also the equal ones. ${why}`], [P - 10, `The ones make a new ten. ${why}`], [P + 10, `Check the tens: 10 too many. ${why}`]],
    `${P}. ${why}`, { pic: peri14(HOUSE14, L.map((v) => lab14(v, u)), int(rnd, 0, 5)) });
}
/** "How many centimeters is the perimeter of the shape?" (4 different sides, two-digit). */
function quadP14(rnd: Rnd, level: Level): Question {
  const u = pick(rnd, RU14());
  return re9(() => {
    const L = [0, 1, 2, 3].map(() => int(rnd, 12, 29)), P = L.reduce((x, y) => x + y, 0);
    if (P > 99 || new Set(L).size < 4 || L.some((v) => v % 10 === 0)) return undefined;
    const why = `Add the 4 sides: ${L[0]} + ${L[1]} = ${L[0] + L[1]}, ${L[0] + L[1]} + ${L[2]} = ${L[0] + L[1] + L[2]}, ${L[0] + L[1] + L[2]} + ${L[3]} = ${P}.`;
    return nq14(level, `How many ${pl12(u)} is the perimeter of the shape?`, P, [[P - L[3], `The shape has 4 sides: one was missed. ${why}`], [P - 10, `The ones make a new ten. ${why}`], [P + 10, `Check the tens: 10 too many. ${why}`], [P - L[0], `The shape has 4 sides: one was missed. ${why}`]],
      `${P}. ${why}`, { pic: peri14(pick(rnd, QUAD14), L.map((v) => lab14(v, u)), int(rnd, 0, 5)) });
  });
}
/** "The perimeter of the shape is 84 centimeters. How many centimeters long is the side with the question mark?" */
function missP14(rnd: Rnd, level: Level): Question {
  const u = pick(rnd, RU14());
  return re9(() => {
    const L = [0, 1, 2, 3].map(() => int(rnd, 11, 29)), P = L.reduce((x, y) => x + y, 0), k = int(rnd, 0, 3), known = P - L[k], ks = L.filter((_, i) => i !== k);
    if (P > 99 || L.some((v) => v % 10 === 0) || new Set(L).size < 4) return undefined;
    const why = `Add the known sides: ${plus14(ks)} = ${known}. Then take them away from the perimeter: ${P} − ${known} = ${L[k]}.`;
    return nq14(level, `The perimeter is ${L12(P, u)}. How many ${pl12(u)} is the side with the question mark?`, L[k],
      [[known, `${known} is the 3 known sides together. ${why}`], [P - ks[0] - ks[1], `All 3 known sides are taken away. ${why}`], [L[k] + 10, `Check the tens: 10 too many. ${why}`], [P - ks[2], `All 3 known sides are taken away. ${why}`]], `${L[k]}. ${why}`,
      { pic: peri14(pick(rnd, QUAD14), L.map((v, i) => (i === k ? "?" : lab14(v, u))), int(rnd, 0, 5)) });
  });
}
/** "A triangle has sides of 14, 17 and 19 inches. A square has sides of 13 inches. Which has the longer perimeter, and by how much?" */
function cmpShapes14(rnd: Rnd, level: Level): Question {
  const u = pick(rnd, RU14()), ab = AB14[u];
  return re9(() => {
    const a = int(rnd, 11, 25), b = int(rnd, 11, 25), c = int(rnd, Math.abs(a - b) + 2, Math.min(29, a + b - 2)), T = a + b + c, s = int(rnd, 9, 19), S = 4 * s, d = Math.abs(S - T), d3 = Math.abs(3 * s - T);
    if (d < 2 || T > 99 || S === T || d3 === d || d3 === 0 || d > 20) return undefined;
    const win = S > T ? "The square" : "The triangle", lose = S > T ? "The triangle" : "The square", opt = (w: string, n: number) => `${w}, by ${n} ${ab}`;
    const why = `The triangle: ${plus14([a, b, c])} = ${T}. The square: ${plus14([s, s, s, s])} = ${S}. ${win} is longer by ${d}.`;
    return textQ(level, `A triangle has sides of ${a}, ${b} and ${c} ${pl12(u)}. A square has sides of ${L12(s, u)}. Which has the longer perimeter, and by how much?`, opt(win, d),
      [[opt(lose, d), `Find both perimeters first. ${why}`], [opt(3 * s > T ? "The square" : "The triangle", d3), `The square has 4 sides, not 3. ${why}`], [`Both are the same`, `The perimeters are not equal. ${why}`], [opt(win, d + 10), `Check the tens: 10 too many. ${why}`]], `${opt(win, d)}. ${why}`);
  });
}
/** Perimeter stories. "A garden is a rectangle, 9 feet long and 6 feet wide. How many feet of fence go all the way around it?" */
function fenceRect14(rnd: Rnd, level: Level): Question {
  const u = pick(rnd, [isUS() ? "ft" : "m"] as U14[]), l = int(rnd, 6, 15), w = int(rnd, 3, Math.min(9, l - 1)), P = 2 * (l + w), why = `All the way around: ${plus14([l, w, l, w])} = ${P}.`;
  return nq14(level, `A garden is a rectangle, ${L12(l, u)} long and ${L12(w, u)} wide. How many ${pl12(u)} of fence go all the way around it?`, P,
    [[l + w, `A rectangle has 4 sides: add all of them. ${why}`], [2 * l + w, `One side was missed. ${why}`], [4 * l, `Only 2 sides are ${l} long. ${why}`]], `${P}. ${why}`);
}
/** "A flag is a triangle with sides of 9, 12 and 15 inches. How many inches of trim go all the way around it?" */
function flagTri14(rnd: Rnd, level: Level): Question {
  const u = pick(rnd, RU14());
  return re9(() => {
    const a = int(rnd, 6, 19), b = int(rnd, 6, 19), c = int(rnd, Math.abs(a - b) + 2, Math.min(19, a + b - 2)), P = a + b + c;
    if (new Set([a, b, c]).size < 3) return undefined;
    const why = `Add the 3 sides: ${plus14([a, b, c])} = ${P}.`;
    return nq14(level, `A flag is a triangle with sides of ${a}, ${b} and ${c} ${pl12(u)}. How many ${pl12(u)} of trim go all the way around it?`, P,
      [[a + b, `All 3 sides need trim. ${why}`], [b + c, `All 3 sides need trim. ${why}`], [P + 10, `Check the tens: 10 too many. ${why}`], [P - 10, `Check the tens: 10 too few. ${why}`]], `${P}. ${why}`);
  });
}
/** "Tao walks once around a park shaped like a rectangle, 32 yards long and 14 yards wide. How many yards does Tao walk?" */
function parkWalk14(rnd: Rnd, level: Level): Question {
  const u = pick(rnd, [isUS() ? "yd" : "m"] as U14[]), N = pick(rnd, NAMES);
  return re9(() => {
    const l = int(rnd, 21, 34), w = int(rnd, 11, 15), P = 2 * (l + w);
    if (P > 99 || l % 10 === 0 || (l % 10) + (w % 10) < 10) return undefined;
    const why = `Once around is the perimeter: ${l} + ${w} = ${l + w}, and the other two sides again: ${l + w} + ${l + w} = ${P}.`;
    return nq14(level, `${N} walks once around a park shaped like a rectangle, ${L12(l, u)} long and ${L12(w, u)} wide. How many ${pl12(u)} does ${N} walk?`, P,
      [[l + w, `That is half the way around. ${why}`], [P - 20, `${l} + ${w} makes a new ten. ${why}`], [2 * l + w, `One side was missed. ${why}`], [P + 10, `Check the tens: 10 too many. ${why}`]], `${P}. ${why}`);
  });
}
/** "Sam puts tape all the way around a square tile with sides of 17 inches. How many inches of tape does Sam use?" */
function tileTape14(rnd: Rnd, level: Level): Question {
  const u = pick(rnd, RU14()), N = pick(rnd, NAMES), s = re9(() => { const x = int(rnd, 13, 24); return x % 10 === 0 ? undefined : x; }), P = 4 * s, why = `A square has 4 equal sides: ${s} + ${s} = ${2 * s}, ${2 * s} + ${s} = ${3 * s}, ${3 * s} + ${s} = ${P}.`;
  return nq14(level, `${N} puts tape all the way around a square tile with sides of ${L12(s, u)}. How many ${pl12(u)} of tape does ${N} use?`, P,
    [[s, `${s} is one side. ${why}`], [2 * s, `A square has 4 sides, not 2. ${why}`], [3 * s, `One side was missed. ${why}`], [P - 10, `Check the tens: 10 too few. ${why}`]], `${P}. ${why}`);
}
/** "Kai puts a fence around a garden 15 meters long and 9 meters wide. 20 meters of fence are up already. How many more meters are needed?" */
function fenceMore14(rnd: Rnd, level: Level): Question {
  const u = pick(rnd, [isUS() ? "ft" : "m"] as U14[]), N = pick(rnd, NAMES);
  return re9(() => {
    const l = int(rnd, 12, 25), w = int(rnd, 6, 15), P = 2 * (l + w), up = int(rnd, 11, P - 11), r = P - up;
    if (P > 99 || w >= l || up % 10 === 0) return undefined;
    const why = `First the perimeter: ${plus14([l, w, l, w])} = ${P}. Then take away what is up: ${P} − ${up} = ${r}.`;
    return nq14(level, `${N} puts a fence around a rectangle garden, ${L12(l, u)} long and ${L12(w, u)} wide. ${L12(up, u)} of fence are up already. How many more ${pl12(u)} of fence are needed?`, r,
      [[P, `${P} is the whole fence; some is up already. ${why}`], [l + w - up > 0 ? l + w - up : P - l, `The fence goes around all 4 sides. ${why}`], [r + 10, `Check the tens: 10 too many. ${why}`], [P + up, `The part that is up is taken away. ${why}`]], `${r}. ${why}`);
  });
}
/** "A flower bed is a triangle. Its border, all the way around, is 60 inches long. Two sides are 18 inches and 25 inches. How many inches long is the third side?" */
function borderMiss14(rnd: Rnd, level: Level): Question {
  const u = pick(rnd, RU14());
  return re9(() => {
    const a = int(rnd, 12, 35), b = int(rnd, 12, 35), c = int(rnd, Math.abs(a - b) + 2, a + b - 2), P = a + b + c;
    if (P > 99 || [a, b, c].some((v) => v % 10 === 0) || new Set([a, b, c]).size < 3) return undefined;
    const why = `The two sides together: ${a} + ${b} = ${a + b}. The third side is the rest: ${P} − ${a + b} = ${c}.`;
    return nq14(level, `A flower bed is a triangle. Its border, all the way around, is ${L12(P, u)} long. Two sides are ${L12(a, u)} and ${L12(b, u)}. How many ${pl12(u)} long is the third side?`, c,
      [[P - a, `Both known sides are taken away. ${why}`], [a + b, `${a + b} is the two known sides. ${why}`], [c + 10, `Check the tens: 10 too many. ${why}`], [P - b, `Both known sides are taken away. ${why}`]], `${c}. ${why}`);
  });
}

// ---- 14-2: comparison stories, the bigger or the smaller length unknown ----
/** "The blue rope is 34 feet long. The red rope is 25 feet longer than the blue rope. How many feet long is the red rope?" */
function bigAdd14(rnd: Rnd, level: Level): Question {
  const u = pick(rnd, UNITS14()), x = pick(rnd, LONG14[u]), [s, d] = ad14(rnd, [21, 59], [11, 39], false), b = s + d, why = `The red ${x} is the longer one: ${s} + ${d} = ${b}.`;
  return nq14(level, `The blue ${x} is ${L12(s, u)} long. The red ${x} is ${L12(d, u)} longer than the blue ${x}. How many ${pl12(u)} long is the red ${x}?`, b,
    [[Math.abs(s - d), `Longer than the blue ${x}: add to its length. ${why}`], [d, `${d} is how much longer, not the red ${x}. ${why}`], [b + 10, `Add the tens again. ${why}`]], `${b}. ${why}`, { pic: { kind: "barCmp", big: b, small: s, ask: "big", names: ["red", "blue"] } });
}
/** "The oak tree is 68 feet tall. The pine tree is 25 feet shorter than the oak tree. How many feet tall is the pine tree?" */
function smallSub14(rnd: Rnd, level: Level): Question {
  const u = pick(rnd, sys(["cm", "m"], ["in", "ft"]) as U14[]), [A, B] = u === "cm" || u === "in" ? ["red tower", "blue tower"] : ["oak tree", "pine tree"], [a, d] = pr14(rnd, u === "m" ? 25 : 41, u === "m" ? 49 : 98, false, 11, 11, u === "m" ? 19 : 39), r = a - d;
  const why = `The ${B} is the shorter one: ${a} − ${d} = ${r}.`;
  return nq14(level, `The ${A} is ${L12(a, u)} tall. The ${B} is ${L12(d, u)} shorter than the ${A}. How many ${pl12(u)} tall is the ${B}?`, r,
    [[a + d, `Shorter than the ${A}: take away from its height. ${why}`], [d, `${d} is how much shorter, not the ${B}. ${why}`], [r + 10, `Subtract the tens too. ${why}`]], `${r}. ${why}`);
}
/** "The red ribbon is 19 centimeters shorter than the blue ribbon. The red ribbon is 46 centimeters long. How many centimeters long is the blue ribbon?" */
function misBig14(rnd: Rnd, level: Level): Question {
  const u = pick(rnd, UNITS14()), x = pick(rnd, LONG14[u]), [s, d] = ad14(rnd, [31, 69], [12, 29], true), b = s + d, why = `The red ${x} is shorter, so the blue one is longer: ${s} + ${d} = ${b}.`;
  return nq14(level, `The red ${x} is ${L12(d, u)} shorter than the blue ${x}. The red ${x} is ${L12(s, u)} long. How many ${pl12(u)} long is the blue ${x}?`, b,
    [[s - d, `"Shorter" is said of the red ${x}; the blue one is the longer. ${why}`], [d, `${d} is the difference. ${why}`], [b - 10, `The ones make a new ten. ${why}`], [b + 10, `Check the tens: 10 too many. ${why}`]], `${b}. ${why}`, { pic: { kind: "barCmp", big: b, small: s, ask: "big", names: ["blue", "red"] } });
}
/** "The red rope is 18 feet shorter than the blue rope. The red rope is 47 feet long. Which equation can you use to find the blue rope's length?" */
function misEq14(rnd: Rnd, level: Level): Question {
  const u = pick(rnd, UNITS14()), x = pick(rnd, LONG14[u]), [s, d] = ad14(rnd, [31, 69], [12, 29], true), sw = swap14(d);
  const right = rnd() < 0.5 ? `${s} + ${d} = ?` : `? − ${d} = ${s}`, why = `The blue ${x} is longer: ${s} + ${d} = ?, or ? − ${d} = ${s}.`;
  const w: [string, string][] = [[`${s} − ${d} = ?`, `The red ${x} is the shorter one, so the blue one is more than ${s}. ${why}`], [`? + ${d} = ${s}`, `That makes the blue ${x} the shorter one. ${why}`]];
  if (sw !== d && sw % 10 !== 0) w.push([`${s} + ${sw} = ?`, `The digits of ${d} were swapped. ${why}`]);
  w.push([`${d} − ? = ${s}`, `The difference is not the whole. ${why}`]);
  return textQ(level, `The red ${x} is ${L12(d, u)} shorter than the blue ${x}. The red ${x} is ${L12(s, u)} long. Which equation can you use to find the blue ${x}'s length?`, right, w, `${right}. ${why}`);
}
/** "The green hose is 36 feet long. The blue hose is 24 feet longer than the green hose. The red hose is 17 feet shorter than the blue hose. How many feet long is the red hose?" */
function chain2_14(rnd: Rnd, level: Level): Question {
  const u = pick(rnd, UNITS14()), x = pick(rnd, LONG14[u]);
  return re9(() => {
    const g = int(rnd, 21, 49), d1 = int(rnd, 12, 39), b = g + d1, d2 = int(rnd, 11, 29), r = b - d2;
    if (b > 99 || r === g || r < 11 || [g, d1, d2].some((v) => v % 10 === 0)) return undefined;
    const why = `First the blue ${x}: ${g} + ${d1} = ${b}. Then the red one is shorter: ${b} − ${d2} = ${r}.`;
    return nq14(level, `The green ${x} is ${L12(g, u)} long. The blue ${x} is ${L12(d1, u)} longer than the green ${x}. The red ${x} is ${L12(d2, u)} shorter than the blue ${x}. How many ${pl12(u)} long is the red ${x}?`, r,
      [[b, `${b} is the blue ${x}; one more step. ${why}`], [b + d2, `The red ${x} is shorter than the blue one: subtract. ${why}`], ...(g - d2 > 0 ? [[g - d2, `Compare the red ${x} with the blue one, not the green one. ${why}`] as [number, string]] : []), [r + 10, `Check the tens: 10 too many. ${why}`], [r - 10, `Check the tens: 10 too few. ${why}`]], `${r}. ${why}`);
  });
}
/** "Kai is 23 inches shorter than Kai's dad. Kai is 49 inches tall. How many inches tall is Kai's dad?" */
function dad14(rnd: Rnd, level: Level): Question {
  const N = pick(rnd, NAMES);
  // Metric: in centimeters (a child of 121 to 139, a dad of 165 to 189); US: in inches
  const U: U14 = isUS() ? "in" : "cm", [k0, k1, D0, D1] = isUS() ? [38, 55, 64, 76] : [121, 139, 165, 189];
  return re9(() => {
    const k = int(rnd, k0, k1), D = int(rnd, D0, D1), d = D - k;
    if (k % 10 === 0 || d % 10 === 0 || (k % 10) + (d % 10) < 10) return undefined;
    const why = `${N} is the shorter one, so Dad is taller: ${k} + ${d} = ${D}.`;
    return nq14(level, `${N} is ${L12(d, U)} shorter than ${N}'s dad. ${N} is ${L12(k, U)} tall. How many ${pl12(U)} tall is ${N}'s dad?`, D,
      [[k - d, `"Shorter" is said of ${N}; Dad is the taller one: add. ${why}`], [d, `${d} is the difference. ${why}`], [D - 10, `The ones make a new ten. ${why}`], [D + 10, `Check the tens: 10 too many. ${why}`]], `${D}. ${why}`);
  });
}

// ---- 14-3: the change or the start unknown ----
const GROW14: Record<"in" | "cm" | "ft", string> = { in: "sunflower", cm: "bean plant", ft: "young tree" };
/** "A bean plant was 34 centimeters tall. Now it is 57 centimeters tall. How many centimeters did it grow?" */
function grewBy14(rnd: Rnd, level: Level): Question {
  const u = pick(rnd, sys(["cm"], ["in", "ft"]) as ("in" | "cm" | "ft")[]), [b, a] = pr14(rnd, 21, 98, false), d = b - a, why = `Growing added to the height: ${a} + ? = ${b}, so ${b} − ${a} = ${d}.`;
  return nq14(level, `A ${GROW14[u]} was ${L12(a, u)} tall. Now it is ${L12(b, u)} tall. How many ${pl12(u)} did it grow?`, d,
    [[a + b, `The plant grew from ${a} to ${b}: subtract, do not add. ${why}`], [b, `${b} is the height now. ${why}`], [d + 10, `Subtract the tens too. ${why}`]], `${d}. ${why}`, { pic: { kind: "bar", parts: [a, d], ask: 1 } });
}
/** "A string was 86 inches long. Mei cut some off. Now it is 52 inches long. How many inches did Mei cut off?" */
function cutSome14(rnd: Rnd, level: Level): Question {
  const u = pick(rnd, UNITS14()), x = pick(rnd, ST14[u]), N = pick(rnd, NAMES), [a, b] = pr14(rnd, 31, 98, false), d = a - b, why = `What was cut off and what is left make the first length: ${a} − ${b} = ${d}.`;
  return nq14(level, `A ${x} was ${L12(a, u)} long. ${N} cut some off. Now it is ${L12(b, u)} long. How many ${pl12(u)} did ${N} cut off?`, d,
    [[a + b, `Cutting makes it shorter: subtract. ${why}`], [b, `${b} is what is left. ${why}`], [d + 10, `Subtract the tens too. ${why}`]], `${d}. ${why}`);
}
/** "Ana cut 26 centimeters off a ribbon. Now the ribbon is 39 centimeters long. How many centimeters long was the ribbon at first?" */
function startTake14(rnd: Rnd, level: Level): Question {
  const u = pick(rnd, UNITS14()), x = pick(rnd, ST14[u]), N = pick(rnd, NAMES), [r, d] = ad14(rnd, [21, 69], [12, 39], true), f = r + d, why = `Put the piece back: ${r} + ${d} = ${f}. Check: ${f} − ${d} = ${r}.`;
  return nq14(level, `${N} cut ${L12(d, u)} off a ${x}. Now the ${x} is ${L12(r, u)} long. How many ${pl12(u)} long was the ${x} at first?`, f,
    [[r - d, `The ${x} was longer at first: add the piece back. ${why}`], [d, `${d} is the piece cut off. ${why}`], [f - 10, `The ones make a new ten. ${why}`], [f + 10, `Check the tens: 10 too many. ${why}`]], `${f}. ${why}`);
}
/** "Workers made a fence 27 feet longer. Now it is 83 feet long. How many feet long was the fence before?" */
function startAdd14(rnd: Rnd, level: Level): Question {
  const u = pick(rnd, sys(["m"], ["ft", "yd"]) as U14[]), x = pick(rnd, ["fence", "path"]), [R, k] = pr14(rnd, 51, 98, true, 11, 12, 39), f = R - k, why = `Take away the part that was added: ${R} − ${k} = ${f}. Check: ${f} + ${k} = ${R}.`;
  return nq14(level, `Workers made a ${x} ${L12(k, u)} longer. Now it is ${L12(R, u)} long. How many ${pl12(u)} long was the ${x} before?`, f,
    [[R + k, `The ${x} was shorter before: subtract what was added. ${why}`], [k, `${k} is the part added. ${why}`], [absDig10(R, k), `Each smaller digit was taken from the bigger one. Break a ten first. ${why}`], [f + 10, `Check the tens: 10 too many. ${why}`]], `${f}. ${why}`);
}
/** "A rope was 90 centimeters long. Kai cut off 25 centimeters, then cut off some more. Now it is 38 centimeters long. How many centimeters did Kai cut off the second time?" */
function twoCut14(rnd: Rnd, level: Level): Question {
  const u = pick(rnd, UNITS14()), x = pick(rnd, ST14[u]), N = pick(rnd, NAMES);
  return re9(() => {
    const a = int(rnd, 71, 98), p = int(rnd, 12, 29), r = int(rnd, 15, 45), s = a - p - r;
    if (s < 11 || [a, p, r].some((v) => v % 10 === 0)) return undefined;
    const why = `After the first cut: ${a} − ${p} = ${a - p}. The second cut is the rest: ${a - p} − ${r} = ${s}.`;
    return nq14(level, `A ${x} was ${L12(a, u)} long. ${N} cut off ${L12(p, u)}, then cut off some more. Now it is ${L12(r, u)} long. How many ${pl12(u)} did ${N} cut off the second time?`, s,
      [[a - r, `${a - r} is both cuts together. ${why}`], [a - p, `${a - p} is the ${x} after the first cut. ${why}`], [s + 10, `Check the tens: 10 too many. ${why}`], [p + r, `Start from the ${x} at first. ${why}`]], `${s}. ${why}`);
  });
}
/** "Sam cut 15 inches off a ribbon, then tied on 28 inches. Now the ribbon is 70 inches long. How many inches long was the ribbon at first?" */
function startTwo14(rnd: Rnd, level: Level): Question {
  const u = pick(rnd, UNITS14()), x = pick(rnd, u === "in" || u === "cm" ? ["ribbon", "string"] : ["rope"]), N = pick(rnd, NAMES);
  return re9(() => {
    const r = int(rnd, 51, 98), q = int(rnd, 12, 29), p = int(rnd, 12, 29), m = r - q, f = m + p;
    if (m < 21 || f > 99 || [r, q, p].some((v) => v % 10 === 0) || p === q) return undefined;
    const why = `Undo the steps from the last: take off the ${q} tied on, ${r} − ${q} = ${m}; put back the ${p} cut off, ${m} + ${p} = ${f}.`;
    return nq14(level, `${N} cut ${L12(p, u)} off a ${x}, then tied on ${L12(q, u)}. Now the ${x} is ${L12(r, u)} long. How many ${pl12(u)} long was the ${x} at first?`, f,
      [[m, `${m} is before tying on; put back the piece cut off too. ${why}`], [m - p, `The piece cut off is put back, not taken away. ${why}`], [r + q - p, `Undo each step: what was tied on is taken off. ${why}`], [f + 10, `Check the tens: 10 too many. ${why}`]], `${f}. ${why}`);
  });
}

// ---- 14-4: number lines with equal spaces ----
/** A number line around the numbers: from 3 below the smallest to 3 above the biggest (short, so big on a phone). */
const nl14 = (start: number, steps: number[], end = false, askStep?: number): CountPic => {
  const st = steps.reduce((l, k) => [...l, l[l.length - 1] + k], [start]), lo = Math.min(...st) - 3, hi = Math.max(...st) + 3;
  return { kind: "nline", from: lo, to: hi, start, steps, ...(end ? { end } : {}), ...(askStep !== undefined ? { askStep } : {}) };
};
const tn14 = (n: number) => 10 * Math.floor(n / 10), O14 = (n: number) => n % 10;
/** "What is 36 + 23? Use the number line." (the tens, then the ones; no new ten). */
function addL14(rnd: Rnd, level: Level): Question {
  const [a, b] = ad14(rnd, [21, 59], [12, 39], false), e = a + b, why = `From ${a} jump ${tn14(b)} to ${a + tn14(b)}, then ${O14(b)} to ${e}.`;
  return nq14(level, `What is ${a} + ${b}? Use the number line.`, e, [[a + tn14(b), `That is after the first jump only. ${why}`], [e + 10, `The jump of tens is ${tn14(b)}. ${why}`], [a + tn14(b) - O14(b), `Both jumps go to the right. ${why}`]], `${e}. ${why}`, { pic: nl14(a, [tn14(b), O14(b)]) });
}
/** "What is 78 − 32? Use the number line." (back the tens, then the ones; no broken ten). */
function subL14(rnd: Rnd, level: Level): Question {
  const [a, b] = pr14(rnd, 41, 98, false, 11, 12, 49), r = a - b, why = `From ${a} jump back ${tn14(b)} to ${a - tn14(b)}, then ${O14(b)} to ${r}.`;
  return nq14(level, `What is ${a} − ${b}? Use the number line.`, r, [[a - tn14(b), `That is after the first jump only. ${why}`], [a + b, `Subtracting jumps back, to the left. ${why}`], [r + 10, `The jump back is ${tn14(b)}. ${why}`]], `${r}. ${why}`, { pic: nl14(a, [-tn14(b), -O14(b)]) });
}
/** "What number is the jump with the question mark?" (to the next ten, a jump of tens, the ones; the end shown). */
function missJ14(rnd: Rnd, level: Level): Question {
  return re9(() => {
    const a = int(rnd, 21, 49), up = 10 - O14(a), k = 10 * int(rnd, 2, 3), o = int(rnd, 1, 8), e = a + up + k + o;
    if (O14(a) === 0 || e > 98) return undefined;
    const why = `The jumps make ${e} − ${a} = ${e - a}. The other jumps are ${up} and ${o}, so the middle jump is ${e - a - up - o}: from ${a + up} to ${a + up + k}.`;
    return nq14(level, "What number is the jump with the question mark?", k, [[e - a, `${e - a} is all the jumps together. ${why}`], [k + 10, `Check the tens: 10 too many. ${why}`], [k - 10, `Check the tens: 10 too few. ${why}`], [k + o, `The last jump of ${o} is not part of it. ${why}`]], `${k}. ${why}`, { pic: nl14(a, [up, k, o], true, 1) });
  });
}
/** "Which equation does the number line show?" (the end shown; a new ten). */
function eqL14(rnd: Rnd, level: Level): Question {
  const [a, b] = ad14(rnd, [21, 59], [12, 39], true), e = a + b, why = `It starts at ${a} and jumps ${tn14(b)} and ${O14(b)}, ${b} in all, to ${e}: ${a} + ${b} = ${e}.`;
  return textQ(level, "Which equation does the number line show?", `${a} + ${b} = ${e}`, shuffled(rnd, [[`${a} + ${b} = ${e - 10}`, `The ones make a new ten. ${why}`], [`${a} + ${tn14(b)} = ${e}`, `The jumps are ${tn14(b)} and ${O14(b)}: add both. ${why}`], [`${a} + ${O14(b)} = ${e}`, `The jumps are ${tn14(b)} and ${O14(b)}: add both. ${why}`]]),
    `${a} + ${b} = ${e}. ${why}`, { pic: nl14(a, [tn14(b), O14(b)], true) });
}
/** "The number line counts up from 37 to 82. What is 82 − 37?" (to the next ten, tens, ones). */
function diffL14(rnd: Rnd, level: Level): Question {
  return re9(() => {
    const a = int(rnd, 21, 59), e = int(rnd, 61, 98), up = 10 - O14(a), k = tn14(e) - (a + up), o = O14(e), d = e - a;
    if (O14(a) === 0 || o === 0 || o >= O14(a) || k < 10 || d > 40) return undefined;
    const why = `Add the jumps: ${up} + ${k} + ${o} = ${d}.`;
    return nq14(level, `The number line counts up from ${a} to ${e}. What is ${e} − ${a}?`, d, [[k, `${k} is the big jump only. ${why}`], [absDig10(e, a), `Each smaller digit was taken from the bigger one. ${why}`], [d + 10, `Check the tens: 10 too many. ${why}`], [e + a, `The jumps show the difference, not a sum. ${why}`]], `${d}. ${why}`, { pic: nl14(a, [up, k, o], true) });
  });
}
/** "What is 83 − 47? Use the number line." (back the tens, back to a ten, then the rest of the ones). */
function subBrk14(rnd: Rnd, level: Level): Question {
  const [a, b] = pr14(rnd, 52, 98, true, 11, 13, 39), r = a - b, t = a - tn14(b), o1 = O14(a), o2 = O14(b) - o1;
  const why = `From ${a} jump back ${tn14(b)} to ${t}, then ${o1} to ${t - o1}, then ${o2} more to ${r}.`;
  return nq14(level, `What is ${a} − ${b}? Use the number line.`, r, [[absDig10(a, b), `Each smaller digit was taken from the bigger one. ${why}`], [r + 10, `Jump back through the ten. ${why}`], [t, `That is after the first jump only. ${why}`], [t - o1, `One more jump back: ${O14(b)} ones in all. ${why}`]], `${r}. ${why}`, { pic: nl14(a, [-tn14(b), -o1, -o2]) });
}

// ---- 14-5: tools (created chapter): a measuring tape ----
type LT14 = "ribbon" | "chopstick" | "paintbrush" | "pencil";
const tape14 = (u: "in" | "cm", items: { t: LT14; from: number; len: number }[]): CountPic => {
  const lo = Math.min(...items.map((i) => i.from)), hi = Math.max(...items.map((i) => i.from + i.len));
  return { kind: "tape", unit: u, from: 10 * Math.floor(lo / 10), to: Math.max(10 * Math.ceil(hi / 10), 10 * Math.floor(lo / 10) + 30), items };
};
/** "How many centimeters long is the ribbon? Use the measuring tape." (it starts at a two-digit mark). */
function tapeR14(rnd: Rnd, level: Level, u: "in" | "cm", brk: boolean): Question {
  return re9(() => {
    const a = int(rnd, 12, 59), n = int(rnd, brk ? 15 : 11, brk ? 34 : 25), b = a + n;
    if (a % 10 === 0 || b % 10 === 0 || b % 10 < a % 10 !== brk || b - tn14(a) > 40) return undefined;
    const why = `Count on from the start mark: ${b} − ${a} = ${n}.`;
    return nq14(level, `How many ${pl12(u)} long is the ribbon? Use the measuring tape.`, n, [[b, `${b} is the end mark; the ribbon does not start at 0. ${why}`], [a, `${a} is the start mark. ${why}`], [n + 1, `Count the spaces, not the marks. ${why}`], ...(brk ? [[absDig10(b, a), `Each smaller digit was taken from the bigger one. ${why}`] as [number, string]] : [])], `${n}. ${why}`, { pic: tape14(u, [{ t: "ribbon", from: a, len: n }]) });
  });
}
/** The tape's unit in the version being made. */
const TU = (): "in" | "cm" => (isUS() ? "in" : "cm");
const LEN14: Record<Exclude<LT14, "ribbon">, [number, number]> = { chopstick: [21, 24], paintbrush: [17, 22], pencil: [14, 18] };
/** "How many centimeters longer is the ribbon than the chopstick?" (both on the tape). */
function tapeTwo14(rnd: Rnd, level: Level): Question {
  const t = pick(rnd, ["chopstick", "paintbrush", "pencil"] as const);
  return re9(() => {
    const lb = int(rnd, ...LEN14[t]), la = int(rnd, lb + 5, 34), a = int(rnd, 21, 39), c = int(rnd, 21, 39), d = la - lb;
    if (Math.max(a + la, c + lb) - tn14(Math.min(a, c)) > 40 || a % 10 === 0 || c % 10 === 0 || a + la === c + lb) return undefined;
    const why = `The ribbon: ${a + la} − ${a} = ${la}. The ${t}: ${c + lb} − ${c} = ${lb}. Then ${la} − ${lb} = ${d}.`;
    const ends = Math.abs(a + la - (c + lb));
    return nq14(level, `How many ${pl12(TU())} longer is the ribbon than the ${t}?`, d, [[ends, `That compares where they end; they start at different marks. ${why}`], [la, `${la} is the ribbon's length. ${why}`], [la + lb, `Compare: subtract the lengths. ${why}`], [d + 1, `Count the spaces, not the marks. ${why}`]], `${d}. ${why}`, { pic: tape14(TU(), [{ t: "ribbon", from: a, len: la }, { t, from: c, len: lb }]) });
  });
}
/** "The two ribbons lie end to end on the tape. How many centimeters long are they together?" */
function endToEnd14(rnd: Rnd, level: Level): Question {
  return re9(() => {
    const a = int(rnd, 12, 39), p = int(rnd, 11, 25), q = int(rnd, 11, 25), b = a + p, c = b + q, s = p + q;
    if (c - tn14(a) > 40 || a % 10 === 0 || b % 10 === 0 || c % 10 === 0 || c % 10 >= a % 10) return undefined;
    const why = `From the start of the first ribbon to the end of the second: ${c} − ${a} = ${s}. Check: ${p} + ${q} = ${s}.`;
    return nq14(level, `The two ribbons lie end to end on the measuring tape. How many ${pl12(TU())} long are they together?`, s, [[c, `${c} is the end mark; they start at ${a}. ${why}`], [p, `That is one ribbon only. ${why}`], [q, `That is one ribbon only. ${why}`], [absDig10(c, a), `Each smaller digit was taken from the bigger one. ${why}`], [s + 10, `Check the tens: 10 too many. ${why}`]], `${s}. ${why}`,
      { pic: tape14(TU(), [{ t: "ribbon", from: a, len: p }, { t: "ribbon", from: b, len: q }]) });
  });
}
/** "How many more centimeters of ribbon would make 1 meter?" (the ribbon on the tape; 100 centimeters in a meter). */
function toMeter14(rnd: Rnd, level: Level): Question {
  return re9(() => {
    // US: 1 yard is 36 inches (a shorter ribbon); Metric: 1 meter is 100 centimeters
    const us = isUS(), T = us ? 36 : 100, a = us ? int(rnd, 12, 29) : int(rnd, 12, 39), n = us ? int(rnd, 12, 24) : int(rnd, 21, 39), b = a + n, r = T - n;
    if (a % 10 === 0 || b % 10 === 0 || b - tn14(a) > 40 || a === n) return undefined;
    const why = us ? `The ribbon: ${b} − ${a} = ${n}. A yard is 36 inches: ${n} + ${r} = 36.` : `The ribbon: ${b} − ${a} = ${n}. A meter is 100 centimeters: ${n} + ${r} = 100.`;
    return nq14(level, us ? "1 yard is 36 inches. How many more inches of ribbon would make 1 yard?" : "1 meter is 100 centimeters. How many more centimeters of ribbon would make 1 meter?", r, [[us ? T - a : 100 - b, `The ribbon starts at ${a}, not 0: find its length first. ${why}`], [n, `${n} is the ribbon's length. ${why}`], [r + 10, `Check the tens: 10 too many. ${why}`], [r - 10, `Check the tens: 10 too few. ${why}`]], `${r}. ${why}`, { pic: tape14(TU(), [{ t: "ribbon", from: a, len: n }]) });
  });
}

const T14 = {
  // 14-1
  longerShorter: (rnd: Rnd): Question[] => six((i, level) => [(r: Rnd, l: Level) => shorter14(r, l, pick(r, UNITS14()), 31, 69, false, true), taller14, whichTwo14, (r: Rnd, l: Level) => shorter14(r, l, pick(r, UNITS14()), 51, 98, true, false), bothDiff14, chain14][i](rnd, level)),
  customary: (rnd: Rnd): Question[] => six((i, level) => [(r: Rnd, l: Level) => join14(r, l, ["in", "ft", "yd"]), (r: Rnd, l: Level) => apart14(r, l, ["in", "ft", "yd"]), (r: Rnd, l: Level) => three14(r, l, ["in", "ft", "yd"]), (r: Rnd, l: Level) => eqStory14(r, l, ["in", "ft", "yd"]),
    (r: Rnd, l: Level) => buyUse14(r, l, ["in", "ft", "yd"]), (r: Rnd, l: Level) => third14(r, l, ["in", "ft", "yd"])][i](rnd, level)),
  metric: (rnd: Rnd): Question[] => (rnd(), six((i, level) => [(r: Rnd, l: Level) => join14(r, l, ["cm", "m"]), (r: Rnd, l: Level) => apart14(r, l, ["cm", "m"]), (r: Rnd, l: Level) => three14(r, l, ["cm", "m"]), (r: Rnd, l: Level) => eqStory14(r, l, ["cm", "m"]),
    (r: Rnd, l: Level) => buyUse14(r, l, ["cm", "m"]), (r: Rnd, l: Level) => third14(r, l, ["cm", "m"])][i](rnd, level))),
  periRect: (rnd: Rnd): Question[] => six((i, level) => [periAll14, periSq14, periTwo14, periAdd14, periMiss14, periCmp14][i](rnd, level)),
  perimeter: (rnd: Rnd): Question[] => six((i, level) => [triP14, dotP14, houseP14, quadP14, missP14, cmpShapes14][i](rnd, level)),
  periStories: (rnd: Rnd): Question[] => six((i, level) => [fenceRect14, flagTri14, parkWalk14, tileTape14, fenceMore14, borderMiss14][i](rnd, level)),
  // 14-2
  compare: (rnd: Rnd): Question[] => six((i, level) => [bigAdd14, smallSub14, misBig14, misEq14, chain2_14, dad14][i](rnd, level)),
  // 14-3
  addSub: (rnd: Rnd): Question[] => six((i, level) => [grewBy14, cutSome14, startTake14, startAdd14, twoCut14, startTwo14][i](rnd, level)),
  // 14-4
  lines: (rnd: Rnd): Question[] => six((i, level) => [addL14, subL14, missJ14, eqL14, diffL14, subBrk14][i](rnd, level)),
  // 14-5 (created)
  tools: (rnd: Rnd): Question[] => six((i, level) => [(r: Rnd, l: Level) => tapeR14(r, l, TU(), false), (r: Rnd, l: Level) => tapeR14(r, l, TU(), false), (r: Rnd, l: Level) => tapeR14(r, l, TU(), true), tapeTwo14, endToEnd14, toMeter14][i](rnd, level)),
};

const CMP14I: IntroPart = { heading: "How much longer or shorter", text: "Compare lengths in the same unit. How much longer or shorter: take the shorter length from the longer one, or count on from the shorter to the longer. Taller and shorter heights work the same way. The answer is the difference, not one of the lengths. With four things, compare two at a time. Two steps: first find the length you need (two pieces together, or a length that is some units shorter), then compare." };
const STORY14I: IntroPart = { heading: "Length stories", text: "Pieces put end to end: add their lengths. A piece cut off or used: take it away. One piece of a whole: take the other pieces away from the whole. Bought more: add. Keep the same unit all the way. In an equation, ? stands for the length you want: the rest and the piece cut off make the whole. Two steps: one step at a time, in order." };
const PERI14I: IntroPart = { heading: "Perimeter", text: "The perimeter is the length all the way around a shape: add the lengths of all its sides. A rectangle has 4 sides, and its opposite sides are equal, so 2 labels are enough. A square has 4 equal sides. To find a missing side, take the known sides away from the perimeter; in a rectangle, what is left is 2 equal sides. To compare two perimeters, find each one, then subtract." };
const PSHAPE14I: IntroPart = { heading: "Perimeter of any shape", text: "Add the length of every side, once each: a triangle has 3, a pentagon 5. Equal sides count every time. On dot paper, count the spaces between the dots all the way around; the squares inside are not the perimeter. A missing side: add the known sides, then take them away from the perimeter. Two shapes: find both perimeters, then the difference." };
const PSTORY14I: IntroPart = { heading: "Perimeter stories", text: "Going all the way around something (a fence, a border, trim, tape, a walk around a park) is its perimeter: add all its sides. A rectangle's opposite sides are equal; a square's 4 sides are equal. When part is done already, take it away from the perimeter. When one side is missing, take the known sides away from the whole way around." };
const UNK14I: IntroPart = { heading: "Comparing to find a length", text: "Draw two bars: the longer thing on top. The words do not tell you to add or subtract. If you know the shorter length, add the difference to find the longer one. If you know the longer length, take the difference away to find the shorter one. \"A is shorter than B\" means B is longer. In an equation, ? is the length you want. With two comparisons, find the middle length first." };
const CHG14I: IntroPart = { heading: "The start or the change", text: "Something grew, was cut, or was made longer. How much it changed: subtract the two lengths, or count on from the smaller. The length at first: undo the change. A piece cut off: add it back. A piece added: take it away. With two changes, undo them one at a time, from the last one to the first. Check by doing the story forward." };
const NL14I: IntroPart = { heading: "Number lines", text: "This number line has equal spaces: a tick for every number, the tens written under it. To add, start at the first number and jump right: the tens, then the ones. To subtract, jump left: the tens, then the ones; when the ones are not enough, jump back to a ten first, then the rest. A difference: count up from the smaller number to the bigger and add the jumps. A missing jump: from where it starts to where it ends." };
const TAPE14I: IntroPart = { heading: "A measuring tape", text: "A measuring tape is longer than a ruler, for longer things. A thing need not start at 0: read the mark at each end, then subtract, or count on from the start mark. Count the spaces, not the marks. To compare two things, find both lengths first. Two things end to end: from the start of the first to the end of the second. 1 meter is 100 centimeters: count on to 100." };

const T14I = {
  longerShorter: [CMP14I, ex("A red cord is 117 centimeters and a blue one 89: count on 1 to 90, 10 to 100, 17 to 117, so **the blue cord is 28 centimeters shorter**.")],
  customary: [STORY14I, ex("A 112-inch rope is cut in two. One piece is 65 inches: count on 5 to 70, 40 to 110, 2 to 112, so **the other piece is 47 inches long**.")],
  metric: [STORY14I, ex("A 112-meter path is built in two parts. One part is 65 meters: count on 5 to 70, 40 to 110, 2 to 112, so **the other part is 47 meters long**.")],
  periRect: [PERI14I, ex("A rectangle 31 meters long and 27 meters wide: 31 and 27 make 58, twice is 116, so **its perimeter is 116 meters**.")],
  perimeter: [PSHAPE14I, ex("A pentagon with sides of 25, 25, 32, 40 and 32 centimeters: 50, then 82, 122, 154, so **its perimeter is 154 centimeters**.")],
  periStories: [PSTORY14I, ex("A pool 40 meters long and 25 meters wide: 65 for two sides, 130 all around, so **130 meters of rope go around it**.")],
  compare: [UNK14I, ex("A rope is 35 meters shorter than a wire. The rope is 108 meters, so the wire is longer: **108 and 35 make 143 meters**.")],
  addSub: [CHG14I, ex("Kai cut 45 centimeters off a scarf, and 120 centimeters are left. Put the piece back: **the scarf was 165 centimeters at first**.")],
  lines: [NL14I, ex("To add 125 and 26: from 125 jump 20 to 145, then 6 to **151**. To take 26 from 151, jump back 20 to 131, 1 to 130, 5 to **125**.")],
  tools: [TAPE14I, ex("A scarf lies from the 112 mark to the 147 mark: count on 8 to 120, then 27 to 147, so **the scarf is 35 centimeters long**.")],
};

/** The chapters of Topic 14, in course order. */
/** 14.1.2 (inches, feet, yards) and 14.1.3 (centimeters, meters): each one's other version is the other chapter. */
const twin14 = (id: string, own: "customary" | "metric", other: "customary" | "metric", metric: boolean): GkChapter => {
  const [m, u] = metric ? [own, other] : [other, own];
  return { ...C(id, T14I[m], T14[m]), us: { intro: T14I[u], quiz: C(id, T14I[u], T14[u]).quiz } };
};
export const CHAPTERS: GkChapter[] = [
  both(C("14.1.1", T14I.longerShorter, T14.longerShorter)),
  twin14("14.1.2", "customary", "metric", false),
  twin14("14.1.3", "metric", "customary", true),
  both(C("14.1.4", T14I.periRect, T14.periRect)),
  both(C("14.1.5", T14I.perimeter, T14.perimeter)),
  both(C("14.1.6", T14I.periStories, T14.periStories)),
  both(C("14.2.1", T14I.compare, T14.compare)),
  both(C("14.3.1", T14I.addSub, T14.addSub)),
  both(C("14.4.1", T14I.lines, T14.lines)),
  both(C("14.5.1", T14I.tools, T14.tools)),
];
