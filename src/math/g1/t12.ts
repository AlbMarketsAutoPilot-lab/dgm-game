// Math mode M9, Grade 1 Topic 12 (split from src/math/g1.ts, audit T2: one file per Topic).
// ==== Topic 12: Measure Lengths (owner, 3 Dec 2026: measurement with generators, like Kindergarten). Kindergarten Topic
// 14 finds the longest, shortest, tallest of four things, the one longer than another, and counts clips or cubes to 8.
// Grade 1 (Common Core 1.MD.A.1 and 1.MD.A.2): how many are longer or shorter, the one between two others, ordering
// A, B and C both ways, the second or third longest (also when they do not start together or one stands on a box), comparing through a third thing (and when you cannot
// tell), lengths in units to 20 (gaps make the number too small, overlaps too big; a bigger unit fits fewer times),
// how many units longer, trains and towers too short, two things end to end, a thing on a box, and choosing a tool ====
import type { HThing, LenThing } from "../../render/art-measure";
import { cap, ex, type GkChapter, int, MINUS, NAMES, pick, type Rnd, shuffled } from "../gk";
import type { CountPic } from "../../render/art-count";
import type { IntroPart, Level, Question } from "../course";
import { C, numQ, pk, textQ } from "./shared";

const LTH12: LenThing[] = ["pencil", "crayon", "ribbon", "chopstick", "paintbrush"];
const HTH12: HThing[] = ["candle", "bottle", "tree", "lamp", "vase"];
type Way12 = "long" | "tall";
const more12 = (w: Way12) => (w === "long" ? "longer" : "taller");
const kind12 = (w: Way12) => (w === "long" ? "length" : "height");
/** k different sizes from lo to hi, at least `gap` apart. */
function sizes12(rnd: Rnd, k: number, lo: number, hi: number, gap: number): number[] {
  for (;;) { const l = shuffled(rnd, Array.from({ length: hi - lo + 1 }, (_, i) => lo + i)).slice(0, k), s = [...l].sort((a, b) => a - b); if (s.every((x, i) => i === 0 || x - s[i - 1] >= gap)) return l; }
}
const rank12 = (l: number[]) => l.map((_, i) => i).sort((a, b) => l[a] - l[b]).join();
/** k things lying (from one start line, or not: `trap`) or standing (on the ground, or one on a box: `trap`); with a trap
 * the far end (or the highest top) does not give the right order; `labels`: the things named A, B, C, D in the picture. */
function scene12(rnd: Rnd, way: Way12, k: number, trap: boolean, labels = false, ok: (size: number[], ends: number[]) => boolean = (s, e) => rank12(e) !== rank12(s)): { names: string[]; size: number[]; pic: CountPic; how: string } {
  for (;;) {
    if (way === "long") {
      const ts = shuffled(rnd, LTH12).slice(0, k), lens = sizes12(rnd, k, 3, 10, trap ? 2 : 1), offs = lens.map((l) => (trap ? int(rnd, 0, 11 - l) : 0));
      if (trap && !ok(lens, lens.map((l, i) => l + offs[i]))) continue;
      return { names: ts, size: lens, pic: { kind: "lengths", items: ts.map((t, i) => ({ t, len: lens[i], off: offs[i] })), ...(labels ? { labels } : {}) },
        how: trap ? "They do not start at the same place: compare each one from its own start to its own end." : "They all start at the line: look where each one ends." };
    }
    const ts = shuffled(rnd, HTH12).slice(0, k), hs = sizes12(rnd, k, 3, 10, trap ? 2 : 1), lifts = hs.map(() => 0);
    if (trap) {
      const j = pick(rnd, hs.map((_, i) => i).filter((i) => hs[i] < Math.max(...hs) && hs[i] <= 9)); if (j === undefined) continue;
      lifts[j] = int(rnd, 2, Math.min(4, 11 - hs[j])); if (!ok(hs, hs.map((h, i) => h + lifts[i]))) continue;
    }
    return { names: ts, size: hs, pic: { kind: "heights", items: ts.map((t, i) => ({ t, h: hs[i], lift: lifts[i] })), ...(labels ? { labels } : {}) },
      how: trap ? "One stands on a box: measure each from its own bottom to its own top, not the box." : "They all stand on the ground: look where each one ends at the top." };
  }
}

// ---- 12-1: compare and order (Kindergarten finds the longest, the shortest, and the one thing longer than another) ----
/** "How many are longer than the crayon?" (four things: 0 to 3 of the others; with a trap the ends give another number). */
function countThan12(rnd: Rnd, level: Level, way: Way12, longer: boolean, trap: boolean): Question {
  const m = more12(way), w = longer ? m : "shorter", x = int(rnd, 0, 3);
  const than = (s: number[]) => s.filter((v, i) => i !== x && (longer ? v > s[x] : v < s[x])).length;
  const { names: n, size: s, pic, how } = scene12(rnd, way, 4, trap, false, (sz, e) => than(sz) !== than(e));
  const r = than(s), list = n.filter((_, i) => i !== x && (longer ? s[i] > s[x] : s[i] < s[x])).map((t) => `the ${t}`);
  const said = r === 0 ? `None of the others is ${w} than the ${n[x]}.` : `${cap(list.join(" and "))} ${r === 1 ? "is" : "are"} ${w} than the ${n[x]}.`;
  return numQ(level, `How many are ${w} than the ${n[x]}?`, r, [0, 1, 2, 3].filter((v) => v !== r).map((v) => [v, `${said} ${how}`]), `${r}. ${said} ${how}`, { pic });
}
/** "Which is longer than the crayon and shorter than the ribbon?" (four things: the one between them). */
function between12(rnd: Rnd, level: Level, way: Way12, trap: boolean): Question {
  const m = more12(way), { names: n, size: s, pic, how } = scene12(rnd, way, 4, trap), o = [0, 1, 2, 3].sort((a, b) => s[a] - s[b]), i = int(rnd, 0, 1);
  const [lo, mid, hi] = [o[i], o[i + 1], o[i + 2]], other = o[i === 0 ? 3 : 0];
  return textQ(level, `Which is ${m} than the ${n[lo]} and shorter than the ${n[hi]}?`, `the ${n[mid]}`, [[`the ${n[lo]}`, `That is the ${n[lo]} itself: find one ${m} than it and shorter than the ${n[hi]}.`],
    [`the ${n[hi]}`, `That is the ${n[hi]} itself: find one ${m} than the ${n[lo]} and shorter than the ${n[hi]}.`],
    [`the ${n[other]}`, `The ${n[other]} is ${s[other] > s[hi] ? `${m} than the ${n[hi]}` : `shorter than the ${n[lo]}`}. ${how}`]], `the ${n[mid]}. It is between the ${n[lo]} and the ${n[hi]}. ${how}`, { pic });
}
/** "Put A, B and C in order from the shortest to the longest." (answers like "B, A, C"). */
function order12(rnd: Rnd, level: Level, way: Way12, up: boolean, trap: boolean): Question {
  const { names: n, size: s, pic, how } = scene12(rnd, way, 3, trap, true), m = more12(way), big = way === "long" ? "longest" : "tallest", L = LETTERS;
  const o = [0, 1, 2].sort((a, b) => (up ? s[a] - s[b] : s[b] - s[a])), lab = (l: number[]) => l.map((i) => L[i]).join(", ");
  const perms = [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]].map((p) => p.map((i) => o[i])).filter((p) => lab(p) !== lab(o));
  const why = (p: number[]) => { const k = [0, 1].find((i) => (up ? s[p[i]] > s[p[i + 1]] : s[p[i]] < s[p[i + 1]]))!; return `${L[p[k]]} comes before ${L[p[k + 1]]} there, but the ${n[p[k]]} is ${s[p[k]] > s[p[k + 1]] ? m : "shorter"} than the ${n[p[k + 1]]}. ${how}`; };
  return textQ(level, `Put A, B and C in order from the ${up ? `shortest to the ${big}` : `${big} to the shortest`}.`, lab(o), shuffled(rnd, perms.map((p) => [lab(p), why(p)])),
    `${lab(o)}: the ${o.map((i) => n[i]).join(", the ")}. ${how}`, { pic });
}
/** The letters the picture writes under or beside the things (art-measure LETTERS). */
const LETTERS = ["A", "B", "C", "D"];
const RANK12 = ["", "second", "third"];
/** "Which is the second longest?" (four things). */
function nth12(rnd: Rnd, level: Level, way: Way12, r: 1 | 2, trap: boolean): Question {
  const { names: n, size: s, pic, how } = scene12(rnd, way, 4, trap), big = way === "long" ? "longest" : "tallest", o = [0, 1, 2, 3].sort((a, b) => s[b] - s[a]);
  const place = (i: number) => { const k = o.indexOf(i); return k === 0 ? `the ${big}` : k === 3 ? "the shortest" : `the ${RANK12[k]} ${big}`; };
  return textQ(level, `Which is the ${RANK12[r]} ${big}?`, `the ${n[o[r]]}`, o.filter((i) => i !== o[r]).map((i) => [`the ${n[i]}`, `The ${n[i]} is ${place(i)}. ${how}`]),
    `the ${n[o[r]]}. In order from the ${big}: ${o.map((i) => n[i]).join(", ")}. ${how}`, { pic });
}
/** "How many cubes longer is the ribbon than the crayon?" (two things measured with the same unit). */
function unitsDiff12(rnd: Rnd, level: Level, unit: "clip" | "cube", longer: boolean, lo: number): Question {
  const [x, y] = shuffled(rnd, LTH12), [a, b] = (() => { for (;;) { const p = int(rnd, lo, 11), q = int(rnd, 2, p - 2); if (p - q >= 2) return [p, q]; } })(), u = unit === "clip" ? "paper clips" : "cubes", d = a - b;
  const [P, Q] = longer ? [x, y] : [y, x], items = shuffled(rnd, [{ t: x, n: a }, { t: y, n: b }]);
  const q = longer ? `How many ${u} longer is the ${P} than the ${Q}?` : `How many ${u} shorter is the ${P} than the ${Q}?`;
  return numQ(level, q, d, shuffled(rnd, [[a, `${a} is the length of the ${x}. Take away the ${b} ${u} of the ${y}.`] as [number, string], [b, `${b} is the length of the ${y}. Find the difference: ${a} ${MINUS} ${b}.`],
    [a + b, `That adds the two lengths. Find the difference: ${a} ${MINUS} ${b}.`], [d + 1, `Count again: the ${x} is ${a} ${u} and the ${y} is ${b}.`], [d - 1, `Count again: the ${x} is ${a} ${u} and the ${y} is ${b}.`]]),
  `${d}. The ${x} is ${a} ${u} long and the ${y} is ${b}: ${a} ${MINUS} ${b} = ${d}.`, { pic: { kind: "measure2", items, unit } });
}

// ---- 12-2: comparing through a third thing ----
const LONG12 = ["rope", "belt", "scarf", "string", "hose", "ribbon", "stick", "rug"], TALL12 = ["fence", "door", "shelf", "lamp", "tree", "pole", "wall", "box"];
const SAME12 = "the same";
/** Two sentences about three things, then "Which is longer, the rope or the scarf?" (or "the longest"), or that you cannot tell. */
function third12(rnd: Rnd, level: Level, way: Way12, form: "pair" | "most" | "unknown"): Question {
  const [A, B, C] = shuffled(rnd, way === "long" ? LONG12 : TALL12), m = more12(way);
  const says = (x: string, y: string) => (rnd() < 0.5 ? `The ${x} is ${m} than the ${y}.` : `The ${y} is shorter than the ${x}.`);
  const same = `They are ${SAME12} ${kind12(way)}`, cant = "You cannot tell";
  if (form === "unknown") {
    const text = `${says(A, B)} ${says(C, B)}`, ask = rnd() < 0.5 ? m : "shorter", [p, q] = shuffled(rnd, [A, C]);
    return textQ(level, `${text} Which is ${ask}, the ${p} or the ${q}?`, cant, [[`the ${p}`, `Both are ${m} than the ${B}: that does not tell which of them is ${ask}.`], [`the ${q}`, `Both are ${m} than the ${B}: that does not tell which of them is ${ask}.`],
      [same, `Nothing says they are the same: both are only ${m} than the ${B}.`]], `${cant}. The ${A} and the ${C} are both ${m} than the ${B}, but nothing compares the ${A} with the ${C}.`);
  }
  const text = shuffled(rnd, [says(A, B), says(B, C)]).join(" "), chain = `the ${A} is ${m} than the ${B}, and the ${B} is ${m} than the ${C}`;
  if (form === "most") {
    const big = way === "long" ? "longest" : "tallest", ask = rnd() < 0.5 ? big : "shortest", r = ask === big ? A : C;
    return textQ(level, `${text} Which is the ${ask}?`, `the ${r}`, [...[A, B, C].filter((x) => x !== r).map((x) => [`the ${x}`, `In order: ${chain}. The ${x} is not the ${ask}.`]), [cant, `You can tell: ${chain}.`]],
      `the ${r}. In order: ${chain}.`);
  }
  const ask = rnd() < 0.5 ? m : "shorter", r = ask === m ? A : C, [p, q] = shuffled(rnd, [A, C]);
  return textQ(level, `${text} Which is ${ask}, the ${p} or the ${q}?`, `the ${r}`, [[`the ${r === A ? C : A}`, `${cap(chain)}: the ${A} is ${m} than the ${C}.`], [same, `The ${A} is ${m} than the ${B}, and the ${B} is ${m} than the ${C}: they are not the same.`],
    [cant, `You can tell through the ${B}: ${chain}.`]], `the ${r}. ${cap(chain)}, so the ${A} is ${m} than the ${C}.`);
}
const ROOM12 = ["table", "rug", "desk", "bed", "bench", "shelf"];
/** "A string is as long as the table. The string is shorter than the rug. Which is longer, the table or the rug?" */
function asLong12(rnd: Rnd, level: Level): Question {
  const [T, R] = shuffled(rnd, ROOM12), longerThan = rnd() < 0.5, r = longerThan ? T : R, [p, q] = shuffled(rnd, [T, R]), cant = "You cannot tell", same = `They are ${SAME12} length`;
  const text = `A string is as long as the ${T}. The string is ${longerThan ? "longer" : "shorter"} than the ${R}.`, why = `The ${T} is as long as the string, and the string is ${longerThan ? "longer" : "shorter"} than the ${R}`;
  return textQ(level, `${text} Which is longer, the ${p} or the ${q}?`, `the ${r}`, [[`the ${r === T ? R : T}`, `${why}: so the ${r} is longer.`], [same, `Only the ${T} and the string are the same length. ${why}.`],
    [cant, `You can tell with the string: ${why.charAt(0).toLowerCase()}${why.slice(1)}.`]], `the ${r}. ${why}, so the ${r} is longer.`);
}
/** "Kai is taller than Mei. Sam is shorter than Mei. Who is the shortest?" */
function who12(rnd: Rnd, level: Level): Question {
  const [A, B, C] = shuffled(rnd, NAMES), says = (x: string, y: string) => (rnd() < 0.5 ? `${x} is taller than ${y}.` : `${y} is shorter than ${x}.`), ask = rnd() < 0.5 ? "tallest" : "shortest";
  const r = ask === "tallest" ? A : C, chain = `${A} is taller than ${B}, and ${B} is taller than ${C}`;
  return textQ(level, `${shuffled(rnd, [says(A, B), says(B, C)]).join(" ")} Who is the ${ask}?`, r, [...[A, B, C].filter((x) => x !== r).map((x) => [x, `In order: ${chain}. ${x} is not the ${ask}.`]), ["You cannot tell", `You can tell: ${chain}.`]],
    `${r}. ${cap(chain)}.`);
}

// ---- 12-3: units, cube trains and towers ----
/** "The paper clips lie end to end under it. How long is the pencil?" (count the units in the picture). */
function count12(rnd: Rnd, level: Level, unit: "clip" | "cube", lying: boolean, n: number): Question {
  const t = lying ? pick(rnd, LTH12) : pick(rnd, HTH12), u = unit === "clip" ? "paper clips" : "cubes";
  const q = lying ? (unit === "clip" ? `The paper clips lie end to end under the ${t}. How many paper clips long is it?` : `Count the cubes in the train. How many cubes long is the ${t}?`) : `Count the cubes in the tower. How many cubes tall is the ${t}?`;
  return numQ(level, q, n, shuffled(rnd, [[n + 1, `Count again: point to each one once. The ${t} is ${n} ${u} ${lying ? "long" : "tall"}.`] as [number, string], [n - 1, `Count again: point to each one once, up to the end. The ${t} is ${n} ${u} ${lying ? "long" : "tall"}.`],
    [n + 2, `Count again: point to each one once. The ${t} is ${n} ${u} ${lying ? "long" : "tall"}.`], [n - 2, `Count again, up to the end of the ${t}: ${n} ${u}.`]]), `${n}. Count each one once: ${n} ${u}.`, { pic: { kind: "measure", t, n, unit, layout: "ok" } });
}
/** "The cube train is too short. How many more cubes make it as long as the ribbon?" (a tower: as tall as). */
function tooShort12(rnd: Rnd, level: Level, lying: boolean, n: number, k: number): Question {
  const t = lying ? pick(rnd, LTH12) : pick(rnd, HTH12), d = n - k, w = lying ? "long" : "tall";
  return numQ(level, `The ${t} is ${n} cubes ${w}. The cube ${lying ? "train" : "tower"} is too short. How many more cubes make it as ${w} as the ${t}?`, d, shuffled(rnd, [[k, `${k} is how many cubes there are now. The ${t} is ${n} cubes ${w}: ${n} ${MINUS} ${k}.`] as [number, string],
    [n, `${n} is the whole ${t}. ${k} cubes are there already: ${n} ${MINUS} ${k} = ${d}.`], [d + 1, `The ${t} is ${n} cubes ${w} and there are ${k}: ${d} more.`], [d - 1, `The ${t} is ${n} cubes ${w} and there are ${k}: ${d} more.`]]),
  `${d}. The ${t} is ${n} cubes ${w}; ${k} are there, so ${d} more: ${k} + ${d} = ${n}.`, { pic: { kind: "measure", t, n, unit: "cube", layout: "ok", upto: k } });
}
/** "The pencil is 9 cubes long. The crayon is 3 cubes shorter. How many cubes long is the crayon?" */
function by12(rnd: Rnd, level: Level, way: Way12, a: number, k: number, shorter: boolean): Question {
  const [x, y] = shuffled(rnd, way === "long" ? LTH12 : HTH12), w = way === "long" ? "long" : "tall", r = shorter ? a - k : a + k;
  return numQ(level, `The ${x} is ${a} cubes ${w}. The ${y} is ${k} cubes ${shorter ? "shorter" : more12(way)}. How many cubes ${w} is the ${y}?`, r, shuffled(rnd, [[shorter ? a + k : a - k, `${shorter ? "Shorter means fewer cubes" : `${cap(more12(way))} means more cubes`}: ${a} ${shorter ? MINUS : "+"} ${k}.`] as [number, string],
    [a, `${a} is the ${x}. The ${y} is ${k} cubes ${shorter ? "shorter" : more12(way)}.`], [k, `${k} is the difference. The ${y} is ${a} ${shorter ? MINUS : "+"} ${k}.`], [r + 1, `Work it out again: ${a} ${shorter ? MINUS : "+"} ${k} = ${r}.`]]),
  `${r}. ${a} ${shorter ? MINUS : "+"} ${k} = ${r}.`, {}, 30);
}
/** "A crayon 7 cubes long and a pencil 6 cubes long lie end to end. How long a cube train do you need?" */
function endToEnd12(rnd: Rnd, level: Level, a: number, b: number): Question {
  const [x, y] = shuffled(rnd, LTH12), s = a + b;
  return numQ(level, `A ${x} ${a} cubes long and a ${y} ${b} cubes long lie end to end. How many cubes long is the train you need?`, s, shuffled(rnd, [[a, `That is only the ${x}. End to end, add both: ${a} + ${b}.`] as [number, string],
    [Math.abs(a - b), `That is the difference. End to end, add both: ${a} + ${b}.`], [s + 1, `Work it out again: ${a} + ${b} = ${s}.`], [s - 1, `Work it out again: ${a} + ${b} = ${s}.`]]), `${s}. End to end the lengths add up: ${a} + ${b} = ${s}.`, {}, 30);
}
/** "A vase 7 cubes tall stands on a box 4 cubes tall. How many cubes is it from the ground to the top of the vase?" / the other way. */
function onBox12(rnd: Rnd, level: Level, h: number, b: number, back: boolean): Question {
  const t = pick(rnd, HTH12), top = h + b;
  if (back) return numQ(level, `A ${t} stands on a box ${b} cubes tall. The top of the ${t} is ${top} cubes above the ground. How many cubes tall is the ${t}?`, h, shuffled(rnd, [[top, `${top} counts the box too. Take the box away: ${top} ${MINUS} ${b}.`] as [number, string],
    [top + b, `Take the box away, do not add it: ${top} ${MINUS} ${b}.`], [h + 1, `Work it out again: ${top} ${MINUS} ${b} = ${h}.`], [h - 1, `Work it out again: ${top} ${MINUS} ${b} = ${h}.`]]), `${h}. The box is ${b} cubes, so the ${t} is ${top} ${MINUS} ${b} = ${h} cubes tall.`, {}, 30);
  return numQ(level, `A ${t} ${h} cubes tall stands on a box ${b} cubes tall. How many cubes is it from the ground to the top of the ${t}?`, top, shuffled(rnd, [[h, `That is the ${t} alone. Add the box: ${h} + ${b}.`] as [number, string],
    [Math.abs(h - b), `That is the difference. From the ground, add the box and the ${t}: ${h} + ${b}.`], [top + 1, `Work it out again: ${h} + ${b} = ${top}.`], [top - 1, `Work it out again: ${h} + ${b} = ${top}.`]]), `${top}. The box and the ${t}: ${b} + ${h} = ${top}.`, {}, 30);
}
/** "The rug is 16 shoes long. The mat is 9 shoes long. How many shoes longer is the rug than the mat?" */
function shoes12(rnd: Rnd, level: Level, a: number, b: number): Question {
  const [x, y] = shuffled(rnd, ROOM12), d = a - b;
  return numQ(level, `The ${x} is ${a} shoes long. The ${y} is ${b} shoes long. How many shoes longer is the ${x} than the ${y}?`, d, shuffled(rnd, [[a + b, `That adds. How much longer is a difference: ${a} ${MINUS} ${b}.`] as [number, string],
    [b, `${b} is the ${y}, the shorter one. ${a} ${MINUS} ${b} = ${d}.`], [d + 1, `Work it out again: ${a} ${MINUS} ${b} = ${d}.`], [d - 1, `Work it out again: ${a} ${MINUS} ${b} = ${d}.`]]), `${d}. ${a} ${MINUS} ${b} = ${d}.`, {}, 40);
}
/** "A ribbon is 17 cubes long. Kai cuts off 8 cubes. How long is the ribbon now?" */
function cut12(rnd: Rnd, level: Level, a: number, b: number): Question {
  const N = pick(rnd, NAMES), d = a - b;
  return numQ(level, `A ribbon is ${a} cubes long. ${N} cuts off a piece ${b} cubes long. How many cubes long is the ribbon now?`, d, shuffled(rnd, [[a + b, `Cutting off makes it shorter: ${a} ${MINUS} ${b}.`] as [number, string],
    [b, `${b} is the piece cut off. What is left: ${a} ${MINUS} ${b}.`], [d + 1, `Work it out again: ${a} ${MINUS} ${b} = ${d}.`], [d - 1, `Work it out again: ${a} ${MINUS} ${b} = ${d}.`]]), `${d}. ${a} ${MINUS} ${b} = ${d}.`, {}, 40);
}
/** "Kai measures the ribbon with paper clips but leaves gaps between them. Is Kai's number too big or too small?" */
function gaps12(rnd: Rnd, level: Level, gap: boolean): Question {
  const N = pick(rnd, NAMES), t = pick(rnd, LTH12), right = gap ? "Too small" : "Too big";
  const why = gap ? "With gaps, fewer clips reach from one end to the other, so the number is too small." : "Overlapping clips cover less each, so more of them are counted: the number is too big.";
  return textQ(level, `${N} measures the ${t} with paper clips, but ${gap ? "leaves gaps between them" : "lets them overlap"}. Is ${N}'s number too big or too small?`, right,
    [[gap ? "Too big" : "Too small", why], ["Just right", `Units must lie end to end: ${gap ? "no gaps" : "no overlaps"}. ${why}`], ["It changes nothing", why]], `${right}. ${why}`);
}
/** "Kai measured the desk with paper clips and left gaps: 12 clips. Which could be the right number?" */
function gapsGuess12(rnd: Rnd, level: Level, n: number, gap: boolean): Question {
  const N = pick(rnd, NAMES), t = pick(rnd, ROOM12), r = gap ? n + int(rnd, 2, 3) : n - int(rnd, 2, 3), others = gap ? [n, n - 2, n - 3] : [n, n + 2, n + 3];
  const why = gap ? `Gaps make the number too small: the right number is more than ${n}.` : `Overlaps make the number too big: the right number is less than ${n}.`;
  return numQ(level, `${N} measured the ${t} with paper clips and ${gap ? "left gaps between them" : "let them overlap"}: ${n} clips. Which could be the right number of clips?`, r,
    others.map((o) => [o, o === n ? `${n} is ${N}'s number. ${why}` : why]), `${r}. ${why}`, {}, 30);
}
/** "Mei measures the desk with paper clips. Kai measures the same desk with pencils. Who counts more?" */
function unitSize12(rnd: Rnd, level: Level, more: boolean): Question {
  const [A, K] = shuffled(rnd, NAMES), t = pick(rnd, ROOM12), r = more ? A : K, why = "A paper clip is shorter than a pencil, so more paper clips fit along it; fewer pencils fit.";
  return textQ(level, `${A} measures the ${t} with paper clips. ${K} measures the same ${t} with pencils. Who counts ${more ? "more" : "fewer"}?`, r, [[more ? K : A, why], ["They count the same", `The units are not the same size. ${why}`],
    ["You cannot tell", `You can tell from the units. ${why}`]], `${r}. ${why}`);
}
/** "Kai walks heel to toe along the rug: 9 steps. Mei does the same: 7 steps. Whose feet are longer?" */
function feet12(rnd: Rnd, level: Level, a: number, b: number): Question {
  const [A, M] = shuffled(rnd, NAMES), t = pick(rnd, ROOM12), why = `${M} needs fewer steps for the same ${t}, so each of ${M}'s steps is longer.`;
  return textQ(level, `${A} walks heel to toe along the ${t}: ${a} steps. ${M} walks heel to toe along the same ${t}: ${b} steps. Whose feet are longer?`, `${M}'s`, [[`${A}'s`, `${A} needs more steps: ${A}'s feet are shorter. ${why}`],
    ["They are the same", `The numbers are not the same: ${a} and ${b}. ${why}`], ["You cannot tell", `You can tell from the numbers. ${why}`]], `${M}'s. ${why}`);
}

// ---- 12-4: tools ----
/** "Which can you use to measure how long the ribbon is?" */
function tool12(rnd: Rnd, level: Level, lying: boolean): Question {
  const t = lying ? pick(rnd, LTH12) : pick(rnd, HTH12), r = lying ? "paper clips" : "cubes";
  return textQ(level, `Which can you use to measure how ${lying ? "long" : "tall"} the ${t} is?`, r, shuffled(rnd, [["a balance scale", "A balance scale tells which is heavier, not how long."], ["a cup of water", "A cup tells how much a container holds."],
    ["a clock", "A clock tells the time."]]), `${r}. Lay them end to end along the ${t} and count them.`);
}
/** "How do you measure how long the pencil is with cubes?" */
function how12(rnd: Rnd, level: Level, lying: boolean): Question {
  const t = lying ? pick(rnd, LTH12) : pick(rnd, HTH12), r = lying ? "End to end, from one end to the other" : "Stacked from the bottom to the top";
  return textQ(level, `How do you measure how ${lying ? "long" : "tall"} the ${t} is with cubes?`, r, shuffled(rnd, [["With gaps between the cubes", "Gaps make the number too small: no gaps."], ["Starting in the middle", "Start at one end, or the number is too small."],
    ["With the cubes on top of each other in a pile", "Cubes in a pile do not reach along it: line them up along it."], [lying ? "Stacked from the bottom to the top" : "End to end along the ground", lying ? "It lies flat: lay the cubes along it." : "It stands up: stack the cubes beside it."]]),
  `${r}. No gaps, no overlaps, from one end to the other.`);
}

const T12 = {
  compare: (rnd: Rnd): Question[] => [countThan12(rnd, "easy", "long", true, false), countThan12(rnd, "easy", "tall", false, false), countThan12(rnd, "medium", "long", rnd() < 0.5, true),
    between12(rnd, "medium", "tall", false), between12(rnd, "hard", pk(rnd, ["long", "tall"] as const), true), unitsDiff12(rnd, "hard", "cube", rnd() < 0.5, 8)],
  order: (rnd: Rnd): Question[] => [order12(rnd, "easy", "long", true, false), order12(rnd, "easy", "tall", false, false), order12(rnd, "medium", "long", false, true), nth12(rnd, "medium", "long", 1, false),
    order12(rnd, "hard", "tall", rnd() < 0.5, true), nth12(rnd, "hard", "tall", pk(rnd, [1, 2] as const), true)],
  indirect: (rnd: Rnd): Question[] => [third12(rnd, "easy", "long", "pair"), third12(rnd, "easy", "tall", "pair"), third12(rnd, "medium", pk(rnd, ["long", "tall"] as const), "most"), asLong12(rnd, "medium"),
    third12(rnd, "hard", pk(rnd, ["long", "tall"] as const), "unknown"), who12(rnd, "hard")],
  objects: (rnd: Rnd): Question[] => [count12(rnd, "easy", "clip", true, int(rnd, 9, 11)), unitsDiff12(rnd, "easy", "clip", true, 6), gaps12(rnd, "medium", true), unitsDiff12(rnd, "medium", "clip", false, 8),
    unitSize12(rnd, "hard", rnd() < 0.5), shoes12(rnd, "hard", int(rnd, 13, 19), int(rnd, 6, 11))],
  trainsLong: (rnd: Rnd): Question[] => { const n = int(rnd, 8, 11), a = int(rnd, 8, 12), b = int(rnd, 6, 9);
    return [count12(rnd, "easy", "cube", true, int(rnd, 9, 11)), tooShort12(rnd, "easy", true, n, int(rnd, 3, n - 2)), unitsDiff12(rnd, "medium", "cube", false, 7), by12(rnd, "medium", "long", int(rnd, 8, 11), int(rnd, 2, 5), true),
      endToEnd12(rnd, "hard", a, b), by12(rnd, "hard", "long", int(rnd, 8, 12), int(rnd, 4, 7), false)]; },
  trainsTall: (rnd: Rnd): Question[] => { const n = int(rnd, 8, 11);
    return [count12(rnd, "easy", "cube", false, int(rnd, 9, 11)), tooShort12(rnd, "easy", false, n, int(rnd, 3, n - 2)), by12(rnd, "medium", "tall", int(rnd, 9, 12), int(rnd, 2, 5), true),
      by12(rnd, "medium", "tall", int(rnd, 7, 10), int(rnd, 3, 6), false), onBox12(rnd, "hard", int(rnd, 7, 12), int(rnd, 3, 6), false), onBox12(rnd, "hard", int(rnd, 7, 12), int(rnd, 3, 6), true)]; },
  tools: (rnd: Rnd): Question[] => { const a = int(rnd, 9, 14);
    return [tool12(rnd, "easy", rnd() < 0.5), how12(rnd, "easy", rnd() < 0.5), unitSize12(rnd, "medium", rnd() < 0.5), feet12(rnd, "medium", a, a - int(rnd, 2, 4)),
      gapsGuess12(rnd, "hard", int(rnd, 10, 16), rnd() < 0.5), cut12(rnd, "hard", int(rnd, 14, 20), int(rnd, 5, 9))]; },
};
const CMP12: IntroPart = { heading: "Comparing lengths and heights", text: "Compare from the same start: things lying side by side from one line, or standing on the same ground. If they do not start together, or one stands on a box, compare each one from its own start to its own end. Longer and shorter go together: if the rope is longer than the belt, the belt is shorter than the rope." };
const ORDER12: IntroPart = { heading: "Putting in order", text: "Find the longest (or tallest) and the shortest first; the other one goes in the middle. From the shortest to the longest is the other way round from the longest to the shortest." };
const THIRD12: IntroPart = { heading: "Comparing through a third thing", text: "If the rope is longer than the belt and the belt is longer than the scarf, the rope is longer than the scarf. A thing as long as a string is just as long as the string. If two things are both longer than the same thing, you cannot tell which of them is longer." };
const UNITS12: IntroPart = { heading: "Measuring with units", text: "Lay the units end to end, from one end to the other, with no gaps and no overlaps, and count them. Gaps make the number too small; overlaps make it too big. A bigger unit fits fewer times. To find how much longer, subtract the two measures in the same unit." };
const TRAIN12: IntroPart = { heading: "Cube trains", text: "Build a train of cubes as long as the thing and count the cubes. If the train is too short, count how many cubes are missing. Two things end to end: add their lengths. Shorter by some cubes: subtract; longer: add." };
const TOWER12: IntroPart = { heading: "Cube towers", text: "Stack cubes beside the thing from the ground to its top, and count them. A thing on a box: from the ground to its top, add the box; to find the thing alone, take the box away." };
const TOOLS12: IntroPart = { heading: "Choosing a tool", text: "Cubes, paper clips and steps measure length or height. A balance scale tells which is heavier, a cup how much a container holds, a clock the time. Lay units end to end. A bigger unit fits fewer times, so a bigger step gives a smaller number." };
const I12 = {
  compare: [CMP12, ex("A bus is longer than a car, so the car is **shorter** than the bus.")],
  order: [ORDER12, ex("A giraffe, a horse and a dog: from the tallest, **giraffe, horse, dog**.")],
  indirect: [THIRD12, ex("The bridge is longer than the boat, and the boat is longer than the car: the bridge is **longer** than the car.")],
  objects: [UNITS12, ex("A hall is 25 steps long and a room 18 steps: the hall is **7** steps longer.")],
  trainsLong: [TRAIN12, ex("A bench 24 cubes long and a stool 9 cubes long end to end: **33** cubes.")],
  trainsTall: [TOWER12, ex("A plant 15 cubes tall on a table 21 cubes tall: **36** cubes from the floor.")],
  tools: [TOOLS12, ex("A hall is 30 shoes long for Kai and 25 for Mei: Mei's shoes are **longer**.")],
};

/** The chapters of Topic 12, in course order. */
export const CHAPTERS: GkChapter[] = [
  C("12.1.1", I12.compare, T12.compare),
  C("12.1.2", I12.order, T12.order),
  C("12.2.1", I12.indirect, T12.indirect),
  C("12.3.1", I12.objects, T12.objects),
  C("12.3.2", I12.trainsLong, T12.trainsLong),
  C("12.3.3", I12.trainsTall, T12.trainsTall),
  C("12.4.1", I12.tools, T12.tools),
];
