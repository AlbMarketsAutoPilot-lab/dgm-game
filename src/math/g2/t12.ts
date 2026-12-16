// Math mode M9, Grade 2 Topic 12 (split from src/math/g2.ts, audit T2: one file per Topic).
// ==== Topic 12: Measuring Length. Grade 1 Topic 12 measures with paper clips and cubes (units to 20, gaps and overlaps,
// a bigger unit fits fewer times, a tool among a scale, a cup and a clock). Topic 12 goes further (Common Core 2.MD.A.1-4,
// 2.MD.B.5, 2.MD.B.6): objects of known length as units (count by 2s, 3s, 5s and 12s), inches, feet and yards,
// centimeters and meters (the unit that fits, estimates from benchmarks, 12 inches in a foot, 3 feet in a yard, 100
// centimeters in a meter, one length in two units), rulers read from 0, from another mark and to the nearest unit, the
// best tool (ruler, yardstick or meter stick, measuring tape), comparing lengths by measuring and in stories (how much
// longer, the shorter length, two steps, mixed units, a number line) and measuring precisely ====
import { cap, ex, type GkChapter, int, NAMES, pick, type Rnd, shuffled, six } from "../gk";
import type { CountPic, LenThing } from "../../render/art-count";
import type { IntroPart, Level, Question } from "../course";
import { textQ } from "../g1";
import { C, nq9, re9 } from "./shared";
import { both, isUS } from "../both";
import { absDig10 } from "./t10";

type U12 = "in" | "ft" | "yd" | "mi" | "cm" | "m";
type Sys12 = "c" | "m";
export const UW12: Record<U12, [string, string]> = { in: ["inch", "inches"], ft: ["foot", "feet"], yd: ["yard", "yards"], mi: ["mile", "miles"], cm: ["centimeter", "centimeters"], m: ["meter", "meters"] };
/** How many inches (customary) or centimeters (metric) one unit is. */
const F12: Record<U12, number> = { in: 1, ft: 12, yd: 36, mi: 63360, cm: 1, m: 100 };
/** "7 inches", "1 foot". */
export const L12 = (v: number, u: U12) => `${v} ${UW12[u][v === 1 ? 0 : 1]}`;
export const pl12 = (u: U12) => UW12[u][1];
const a12 = (n: string) => `${/^[aeiou]/.test(n) ? "an" : "a"} ${n}`;
const A12 = (n: string) => cap(a12(n));
/** A thing to measure: long or tall, the customary unit that fits it and its usual lengths, the metric one and its lengths
 *  (none: the thing is not asked in that system). */
interface Ob12 { n: string; d: "long" | "tall"; c?: U12; cv?: number[]; m?: U12; mv?: number[] }
const OB12: Ob12[] = [
  { n: "paper clip", d: "long", c: "in", cv: [1, 2], m: "cm", mv: [3, 4] },
  { n: "eraser", d: "long", c: "in", cv: [2], m: "cm", mv: [5, 6] },
  { n: "key", d: "long", c: "in", cv: [2, 3], m: "cm", mv: [5, 6, 7] },
  { n: "crayon", d: "long", c: "in", cv: [3, 4], m: "cm", mv: [8, 9, 10] },
  { n: "marker", d: "long", c: "in", cv: [5], m: "cm", mv: [13, 14] },
  { n: "spoon", d: "long", c: "in", cv: [6], m: "cm", mv: [15, 16] },
  { n: "pencil", d: "long", c: "in", cv: [6, 7], m: "cm", mv: [16, 17, 18] },
  { n: "toothbrush", d: "long", c: "in", cv: [7], m: "cm", mv: [18, 19] },
  { n: "shoe", d: "long", c: "in", cv: [8, 9], m: "cm", mv: [20, 22, 24] },
  { n: "book", d: "long", c: "in", cv: [9, 10, 11], m: "cm", mv: [24, 26, 28] },
  { n: "bed", d: "long", c: "ft", cv: [6, 7], m: "m", mv: [2] },
  { n: "door", d: "tall", c: "ft", cv: [7], m: "m", mv: [2] },
  { n: "sofa", d: "long", c: "ft", cv: [6, 7], m: "m", mv: [2] },
  { n: "bike", d: "long", c: "ft", cv: [5, 6] },
  { n: "car", d: "long", c: "ft", cv: [13, 14, 15], m: "m", mv: [4, 5] },
  { n: "giraffe", d: "tall", c: "ft", cv: [15, 16, 17], m: "m", mv: [5] },
  { n: "school bus", d: "long", c: "ft", cv: [35, 40], m: "m", mv: [11, 12] },
  { n: "football field", d: "long", c: "yd", cv: [100] },
  { n: "soccer field", d: "long", c: "yd", cv: [100], m: "m", mv: [100] },
  { n: "classroom", d: "long", m: "m", mv: [9, 10] },
  { n: "swimming pool", d: "long", m: "m", mv: [25, 50] },
];
const unit12 = (o: Ob12, s: Sys12) => (s === "c" ? o.c : o.m);
const vals12 = (o: Ob12, s: Sys12) => (s === "c" ? o.cv : o.mv) ?? [];
const obs12 = (s: Sys12, us: U12[]) => OB12.filter((o) => us.includes(unit12(o, s) as U12));
const UNITS12: Record<Sys12, U12[]> = { c: ["in", "ft", "yd"], m: ["cm", "m"] };
const how12 = (o: Ob12) => `how ${o.d} ${a12(o.n)} is`;
/** "it is short", "it is long", "it is very long" (tall things: tall). */
const size12 = (o: Ob12, u: U12) => (u === "in" || u === "cm" ? "short" : u === "yd" ? `very ${o.d}` : o.d);
/** "A bed is long: measure it in feet." */
const fit12 = (o: Ob12, s: Sys12) => { const u = unit12(o, s)!; return `${A12(o.n)} is ${size12(o, u)}: measure it in ${pl12(u)}.`; };
/** Several different things from a list. */
export const some12 = <T,>(rnd: Rnd, l: T[], k: number) => shuffled(rnd, l).slice(0, k);
const LT12: LenThing[] = ["pencil", "crayon", "ribbon", "chopstick", "paintbrush"];
const STUFF12 = ["ribbon", "rope", "string", "board"];
/** Things measured in a unit: short ones in inches or centimeters, long ones in feet, yards or meters. */
const stuff12 = (u: U12) => (u === "in" || u === "cm" ? ["ribbon", "string", "rope"] : ["rope", "hose"]);
export const COL12 = ["red", "blue", "green", "yellow"];

// ---- 12-1: measuring with objects ----
/** "Each cube is 1 inch long. How long is the pencil?" (cubes under it). */
function cubeIn12(rnd: Rnd, level: Level): Question {
  const t = pick(rnd, LT12), n = int(rnd, 5, 9), why = `${n} cubes lie end to end under the ${t}, 1 inch for each cube: ${L12(n, "in")}.`;
  return textQ(level, `Each cube is 1 inch long. How long is the ${t}?`, L12(n, "in"), shuffled(rnd, [[L12(n + 1, "in"), `Count each cube once. ${why}`], [L12(n - 1, "in"), `A cube was missed. ${why}`], [L12(n, "ft"), `A cube is 1 inch, not 1 foot. ${why}`]]), `${L12(n, "in")}. ${why}`, { pic: { kind: "measure", t, n, unit: "cube", layout: "ok" } });
}
/** "Each paper clip is 2 inches long. How many inches long is the ribbon?" (clips under it). */
function clipIn12(rnd: Rnd, level: Level): Question {
  const t = pick(rnd, LT12), n = int(rnd, 5, 9), k = 2, r = n * k, why = `${n} clips, 2 inches each: count by 2s, ${Array.from({ length: n }, (_, i) => 2 * (i + 1)).join(", ")}.`;
  return nq9(level, `Each paper clip is ${k} inches long. How many inches long is the ${t}?`, r, [[n, `${n} counts the clips. Each clip is 2 inches: ${why}`], [n + k, `That adds 2 once. ${why}`], [r - k, `A clip was missed. ${why}`]], `${r}. ${why}`, { pic: { kind: "measure", t, n, unit: "clip", layout: "ok" } }, 100);
}
/** "Each craft stick is 5 inches long. The rope is 4 craft sticks long. How many inches long is the rope?" */
function stickIn12(rnd: Rnd, level: Level, ks: number[], ns: [number, number]): Question {
  const k = pick(rnd, isUS() ? ks : [5, 10]), n = int(rnd, ...ns), x = pick(rnd, STUFF12), r = k * n, why = `Count by ${k}s, once for each stick: ${Array.from({ length: n }, (_, i) => k * (i + 1)).join(", ")}.`;
  return nq9(level, `Each craft stick is ${k} inches long. The ${x} is ${n} craft sticks long. How many inches long is the ${x}?`, r, [[n, `${n} counts the sticks, not the inches. ${why}`], [n + k, `Do not add ${k} and ${n}: each stick is ${k} inches. ${why}`], [r - k, `A stick was missed. ${why}`], [r + k, `One stick too many. ${why}`]], `${r}. ${why}`, {}, 100);
}
/** "The rug is 6 of Dad's steps long. One of Dad's steps is as long as 2 of Mia's steps. How many of Mia's steps long is the rug?" */
function steps12(rnd: Rnd, level: Level): Question {
  const N = pick(rnd, NAMES), n = int(rnd, 4, 9), k = pick(rnd, [2, 3]), r = n * k, x = pick(rnd, ["rug", "path", "hall", "garden"]), why = `Each of Dad's steps is ${k} of ${N}'s steps: count by ${k}s ${n} times, ${Array.from({ length: n }, (_, i) => k * (i + 1)).join(", ")}. A smaller step fits more times.`;
  return nq9(level, `The ${x} is ${n} of Dad's steps long. One of Dad's steps is as long as ${k} of ${N}'s steps. How many of ${N}'s steps long is the ${x}?`, r, [[n, `${N}'s steps are shorter, so more of them fit. ${why}`], [n + k, `Do not add ${n} and ${k}. ${why}`], [r - k, `A step was missed. ${why}`]], `${r}. ${why}`, {}, 100);
}
/** "A shelf is 3 rulers long and 5 inches more. Each ruler is 12 inches long. How many inches long is the shelf?" */
function rulers12(rnd: Rnd, level: Level): Question {
  // Metric: a ruler of 30 centimeters (the US one is 12 inches)
  const R = isUS() ? 12 : 30, n = int(rnd, 2, 3), e = int(rnd, 2, 9), x = pick(rnd, ["shelf", "bench", "table", "window"]), r = R * n + e, why = `${Array.from({ length: n }, () => R).join(" and ")} make ${R * n}; ${e} more make ${r}.`;
  return nq9(level, `The ${x} is ${n} rulers long and ${e} inches more. Each ruler is ${R} inches long. How many inches long is the ${x}?`, r, [[n + e, `${n} counts the rulers: each ruler is ${R} inches. ${why}`], [R * n, `The ${e} inches more are left out. ${why}`], [R + e, `There are ${n} rulers, not 1. ${why}`], [R * (n + 1) + e, `One ruler too many. ${why}`]], `${r}. ${why}`, {}, 100);
}

// ---- 12-1, 12-3, 12-6: the unit that fits ----
/** "Which would you measure in feet?" (one thing that fits the unit, three that do not). */
function inWhich12(rnd: Rnd, level: Level, s: Sys12, u: U12, others: U12[]): Question {
  const r = pick(rnd, obs12(s, [u])), w = some12(rnd, obs12(s, others), 3);
  return textQ(level, `Which would you measure in ${pl12(u)}?`, A12(r.n), w.map((o) => [A12(o.n), fit12(o, s)]), `${A12(r.n)}. ${fit12(r, s)}`);
}
/** "Inches or feet: which fits how long a bed is?" (four sentences: a unit and a reason). */
function why12(rnd: Rnd, level: Level, s: Sys12): Question {
  const [lo, hi] = s === "c" ? (["in", "ft"] as U12[]) : (["cm", "m"] as U12[]), o = pick(rnd, obs12(s, [lo, hi])), u = unit12(o, s)!, big = o.d, sm = "short";
  const opt = (x: U12, w: string) => `${cap(pl12(x))}: it is ${w}`, right = opt(u, u === lo ? sm : big);
  const all = [opt(lo, sm), opt(hi, big), opt(lo, big), opt(hi, sm)].filter((x) => x !== right);
  const why = (x: string) => (x.startsWith(cap(pl12(u))) ? `The unit is right, but the reason is not. ${fit12(o, s)}` : `${fit12(o, s)} ${cap(pl12(u === lo ? hi : lo))} are for ${u === lo ? `${big}er things` : "shorter things"}.`);
  return textQ(level, `${cap(pl12(lo))} or ${pl12(hi)}: which fits ${how12(o)}?`, right, all.map((x) => [x, why(x)]), `${right}. ${fit12(o, s)}`);
}
/** "Which unit is best to measure how long a bed is?" (inches, feet, yards, miles). */
function unitFor12(rnd: Rnd, level: Level, u: U12): Question {
  const o = pick(rnd, obs12("c", [u])), WHY: Record<string, string> = { in: "Inches are for short things", ft: "Feet are for longer things", yd: "Yards are for very long things", mi: "Miles are for trips from town to town" };
  return textQ(level, `Which unit is best to measure ${how12(o)}?`, cap(pl12(u)), (["in", "ft", "yd", "mi"] as U12[]).filter((x) => x !== u).map((x) => [cap(pl12(x)), `${WHY[x]}. ${fit12(o, "c")}`]), `${cap(pl12(u))}. ${fit12(o, "c")}`);
}
/** "Kim measured how long a crayon is in feet, and how tall a door is in feet. Which is true?" */
function mixed12(rnd: Rnd, level: Level, s: Sys12): Question {
  const N = pick(rnd, NAMES), [lo, ...big] = UNITS12[s], A = pick(rnd, obs12(s, [lo])), B = pick(rnd, obs12(s, big)), okA = rnd() < 0.5, okB = rnd() < 0.5;
  const uA = okA ? lo : pick(rnd, big), uB = okB ? unit12(B, s)! : lo;
  const opts = ["Both units fit", "Neither unit fits", `Only the ${A.n}'s unit fits`, `Only the ${B.n}'s unit fits`], r = opts[okA && okB ? 0 : !okA && !okB ? 1 : okA ? 2 : 3];
  const why = `${fit12(A, s)} ${fit12(B, s)}`;
  return textQ(level, `${N} measured ${how12(A)} in ${pl12(uA)}, and ${how12(B)} in ${pl12(uB)}. Which is true?`, r, opts.filter((x) => x !== r).map((x) => [x, `Check each one. ${why}`]), `${r}. ${why}`);
}
/** "Which two would you both measure in feet?" */
function list12(rnd: Rnd, level: Level, s: Sys12, u: U12): Question {
  const [r1, r2] = some12(rnd, obs12(s, [u]), 2), [b1, b2] = some12(rnd, obs12(s, UNITS12[s].filter((x) => x !== u)), 2), two = (x: Ob12, y: Ob12) => `${A12(x.n)} and ${a12(y.n)}`;
  return textQ(level, `Which two would you both measure in ${pl12(u)}?`, two(r1, r2), [[two(r1, b1), fit12(b1, s)], [two(b2, r2), fit12(b2, s)], [two(b1, b2), `${fit12(b1, s)} ${fit12(b2, s)}`]], `${two(r1, r2)}. Both are measured in ${pl12(u)}.`);
}
/** "Which list goes from the shortest unit to the longest?" */
function order12(rnd: Rnd, level: Level): Question {
  const why = "An inch is the shortest; 12 inches make a foot; 3 feet make a yard.";
  return textQ(level, "Which list goes from the shortest unit to the longest?", "inch, foot, yard", shuffled(rnd, [["foot, inch, yard", `A foot is longer than an inch. ${why}`], ["yard, foot, inch", `That goes from the longest to the shortest. ${why}`], ["inch, yard, foot", `A yard is longer than a foot. ${why}`]]), `inch, foot, yard. ${why}`);
}
/** "Which is the same length as 1 yard?" (36 inches), "... as 6 feet?" (2 yards), "... as 3 meters?" (300 centimeters). */
function same12(rnd: Rnd, level: Level, s: Sys12): Question {
  const FACT = s === "m" ? "100 centimeters make 1 meter." : "12 inches make 1 foot; 3 feet make 1 yard.";
  let q: string, r: string, w: [string, string][];
  if (s === "m") { const k = int(rnd, 2, 5); q = L12(k, "m"); r = L12(100 * k, "cm"); w = [[L12(10 * k, "cm"), `A meter is 100 centimeters, not 10. ${rep12(k, 100)} = ${100 * k}.`], [L12(k, "cm"), `${k} centimeters is far shorter. ${rep12(k, 100)} = ${100 * k}.`], [L12(100 + k, "cm"), `Count 100 for each meter: ${rep12(k, 100)} = ${100 * k}.`]]; }
  else if (rnd() < 0.5) { q = L12(1, "yd"); r = L12(36, "in"); w = [[L12(3, "in"), "3 feet make a yard, not 3 inches: 12 + 12 + 12 = 36."], [L12(12, "in"), "12 inches make a foot; a yard is 3 feet: 12 + 12 + 12 = 36."], [L12(30, "in"), "A foot is 12 inches, not 10: 12 + 12 + 12 = 36."]]; }
  else { const k = int(rnd, 2, 4); q = L12(3 * k, "ft"); r = L12(k, "yd"); w = [[L12(3 * k, "yd"), `A yard is 3 feet, so there are fewer yards than feet. ${rep12(k, 3)} = ${3 * k}.`], [L12(9 * k, "yd"), `A yard is longer than a foot, so the number is smaller. ${rep12(k, 3)} = ${3 * k}.`], [L12(k + 1, "yd"), `Count 3 for each yard: ${rep12(k, 3)} = ${3 * k}.`]]; }
  return textQ(level, `Which is the same length as ${q}?`, r, w.map(([o, t]) => [o, `${t} ${FACT}`]), `${r}. ${FACT}`);
}

// ---- 12-1, 12-6: estimating ----
/** "About how long is a pencil?" (the right unit and number; the same number in other units, ten times as much). */
function about12(rnd: Rnd, level: Level, s: Sys12, us: U12[]): Question {
  const o = pick(rnd, obs12(s, us).filter((x) => vals12(x, s).some((v) => v < 100 || unit12(x, s) !== "m"))), u = unit12(o, s)!, v = pick(rnd, vals12(o, s).filter((y) => y < 100 || u !== "m")), right = L12(v, u);
  const w: [number, U12][] = u === "in" ? [[v, "ft"], [v, "yd"], [10 * v, "in"]] : u === "ft" ? [[v, "in"], [v, "yd"], [10 * v, "ft"]] : u === "yd" ? [[v, "in"], [v, "ft"], [v / 10, "yd"]]
    : u === "cm" ? [[v, "m"], [10 * v, "cm"], [1, "m"]] : [[v, "cm"], [10 * v, "m"], [10 * v, "cm"]];
  const say = ([x, xu]: [number, U12]) => `${L12(x, xu)} is far too ${x * F12[xu] > v * F12[u] ? o.d : "short"} for ${a12(o.n)}. It is about ${right}: ${size12(o, u)} things are measured in ${pl12(u)}.`;
  return textQ(level, `About how ${o.d} is ${a12(o.n)}?`, right, w.map((x) => [L12(...x), say(x)]), `${right}. ${fit12(o, s)}`);
}
/** Benchmarks: things about 1 unit long. */
const BENCH12: Record<"in" | "ft" | "yd" | "cm" | "m", string[]> = { in: ["bottle cap", "button"], ft: ["school ruler", "loaf of bread"], yd: ["baseball bat", "guitar"], cm: ["bean", "bead"], m: ["guitar", "baseball bat"] };
/** "Which is about 1 foot long?" (the others are less than half or more than double). */
function bench12(rnd: Rnd, level: Level, s: Sys12, u: "in" | "ft" | "yd" | "cm" | "m"): Question {
  const b = pick(rnd, BENCH12[u]), V = F12[u], far = OB12.filter((o) => vals12(o, s).length && vals12(o, s).every((v) => v * F12[unit12(o, s)!] * 2 < V || v * F12[unit12(o, s)!] > 2 * V));
  const w = some12(rnd, far, 3), say = (o: Ob12) => { const x = vals12(o, s)[0] * F12[unit12(o, s)!]; return `${A12(o.n)} is about ${L12(vals12(o, s)[0], unit12(o, s)!)}: far ${x > V ? "longer" : "shorter"} than ${L12(1, u)}.`; };
  return textQ(level, `Which is about ${L12(1, u)} long?`, A12(b), w.map((o) => [A12(o.n), say(o)]), `${A12(b)}. ${A12(b)} is about ${L12(1, u)} long: a good thing to picture when you estimate.`);
}
/** "A small paper clip is about 1 inch long. The ribbon is about 7 paper clips long. About how long is the ribbon?" */
function benchCount12(rnd: Rnd, level: Level, s: Sys12, k: number): Question {
  const B: [string, U12, string, string[], [number, number]][] = s === "c"
    ? [["A small paper clip is about 1 inch long", "in", "paper clips", ["ribbon", "string", "stick"], [4, 9]], ["Dad's shoe is about 1 foot long", "ft", "of Dad's shoes", ["rug", "bench", "rope"], [4, 9]], ["A big step is about 1 yard long", "yd", "big steps", ["hall", "path", "garden"], [12, 30]]]
    : [["A fingertip is about 1 centimeter wide", "cm", "fingertips", ["eraser", "shell", "leaf"], [3, 9]], ["A big step is about 1 meter long", "m", "big steps", ["hall", "path", "garden"], [12, 40]]];
  const [b, u, un, xs, nr] = B[k % B.length], n = int(rnd, ...nr), x = pick(rnd, xs), right = L12(n, u), why = `Each of the ${n} ${un.replace(/^of /, "")} is about ${L12(1, u)}: about ${right}.`;
  const others: [string, string][] = s === "c" ? UNITS12.c.filter((y) => y !== u).map((y) => [L12(n, y), `The unit is ${pl12(u)}, not ${pl12(y)}. ${why}`]) : [[L12(n, u === "cm" ? "m" : "cm"), `The unit is ${pl12(u)}. ${why}`], [L12(10 * n, u), `Each one is about ${L12(1, u)}, not 10. ${why}`]];
  return textQ(level, `${b}. The ${x} is about ${n} ${un} long. About how long is the ${x}?`, right, [...others, [L12(1, u), `That is just one of them. ${why}`]], `${right}. ${why}`);
}
/** "A bed is about 6 feet long. A board is a little longer than the bed. About how long is the board?" */
function nearOne12(rnd: Rnd, level: Level, s: Sys12): Question {
  const o = pick(rnd, OB12.filter((x) => x.d === "long" && vals12(x, s).some((v) => v >= 5))), u = unit12(o, s)!, v = pick(rnd, vals12(o, s).filter((y) => y >= 5)), k = Math.max(1, Math.round(v / 10)), longer = rnd() < 0.5;
  const x = pick(rnd, u === "in" || u === "cm" ? ["ribbon", "string", "straw"] : ["rope", "fence", "path"]), r = longer ? v + k : v - k, wr = longer ? v - k : v + k, ou: U12 = u === "in" ? "ft" : u === "ft" ? "in" : u === "yd" ? "ft" : u === "cm" ? "m" : "cm";
  const why = `A little ${longer ? "longer" : "shorter"} than ${L12(v, u)} is a little ${longer ? "more" : "less"} than ${v}, in the same unit: about ${L12(r, u)}.`;
  return textQ(level, `${A12(o.n)} is about ${L12(v, u)} long. A ${x} is a little ${longer ? "longer" : "shorter"} than the ${o.n}. About how long is the ${x}?`, L12(r, u),
    [[L12(wr, u), `That is ${longer ? "shorter" : "longer"} than the ${o.n}. ${why}`], [L12(r, ou), `Keep the unit: ${pl12(ou)} are not ${pl12(u)}. ${why}`], [L12(10 * r, u), `That is far ${"longer"} than the ${o.n}. ${why}`]], `${L12(r, u)}. ${why}`);
}

// ---- 12-1, 12-7: different units ----
const rep12 = (k: number, f: number) => Array.from({ length: k }, () => f).join(" + ");
/** "A board is 2 feet long. How many inches long is it?" (and yards to feet, meters to centimeters, centimeters to meters). */
function conv12(rnd: Rnd, level: Level, from: U12, to: U12, ks: [number, number]): Question {
  const x = pick(rnd, STUFF12), k = int(rnd, ...ks);
  if (F12[from] < F12[to]) { // centimeters to meters
    const n = 100 * k, why = `100 centimeters make 1 meter: ${rep12(k, 100)} = ${n}, so ${L12(k, "m")}.`;
    return nq9(level, `The ${x} is ${n} centimeters long. How many meters long is it?`, k, [[n, `That is the number of centimeters. ${why}`], [10 * k, `Not 10 centimeters in a meter: 100. ${why}`], [k + 1, `Count the hundreds again. ${why}`]], `${k}. ${why}`, {}, 1000);
  }
  const f = F12[from] / F12[to], r = k * f, why = `${f} ${pl12(to)} make 1 ${UW12[from][0]}: ${rep12(k, f)} = ${r}.`;
  return nq9(level, `The ${x} is ${L12(k, from)} long. How many ${pl12(to)} long is it?`, r, [[k, `${k} is the number of ${pl12(from)}. Each is ${L12(f, to)}: ${why}`], [k + f, `Do not add ${k} and ${f}. ${why}`], [r - f, `One ${UW12[from][0]} was missed. ${why}`], [r + f, `One ${UW12[from][0]} too many. ${why}`]], `${r}. ${why}`, {}, 1000);
}
/** "The ribbon is 1 foot and 4 inches long. How many inches long is it?" */
function mix12(rnd: Rnd, level: Level, s: Sys12): Question {
  const x = pick(rnd, STUFF12);
  if (s === "m") {
    const k = int(rnd, 1, 2), c = int(rnd, 11, 89), r = 100 * k + c, why = `${L12(k, "m")} is ${100 * k} centimeters; ${100 * k} and ${c} make ${r}.`;
    return nq9(level, `The ${x} is ${L12(k, "m")} and ${c} centimeters long. How many centimeters long is it?`, r, [[k + c, `A meter is 100 centimeters, not 1. ${why}`], [10 * k + c, `A meter is 100 centimeters, not 10. ${why}`], [r + 100, `That counts one meter too many. ${why}`]], `${r}. ${why}`, {}, 1000);
  }
  if (rnd() < 0.5) {
    const k = int(rnd, 1, 2), e = int(rnd, 2, 10), r = 12 * k + e, why = `${L12(k, "ft")} is ${12 * k} inches; ${12 * k} and ${e} make ${r}.`;
    return nq9(level, `The ${x} is ${L12(k, "ft")} and ${e} inches long. How many inches long is it?`, r, [[k + e, `A foot is 12 inches, not 1. ${why}`], [10 * k + e, `A foot is 12 inches, not 10. ${why}`], [r + 12, `That counts one foot too many. ${why}`]], `${r}. ${why}`, {}, 100);
  }
  const k = int(rnd, 1, 3), e = int(rnd, 1, 2), r = 3 * k + e, why = `${L12(k, "yd")} is ${3 * k} feet; ${3 * k} and ${e} make ${r}.`;
  return nq9(level, `The ${x} is ${L12(k, "yd")} and ${L12(e, "ft")} long. How many feet long is it?`, r, [[k + e, `A yard is 3 feet, not 1. ${why}`], [12 * k + e, `A yard is 3 feet; 12 inches make a foot. ${why}`], [r + 3, `That counts one yard too many. ${why}`]], `${r}. ${why}`, {}, 100);
}
/** "Leo measures a desk in feet, then in inches. Which is true?" */
function bigger12(rnd: Rnd, level: Level, s: Sys12): Question {
  const N = pick(rnd, NAMES), [sm, bg]: U12[] = s === "c" ? pick(rnd, [["in", "ft"], ["ft", "yd"]] as U12[][]) : ["cm", "m"], x = pick(rnd, ["desk", "rug", "rope", "hall"]), first = rnd() < 0.5;
  const why = `${cap(pl12(sm))} are shorter than ${pl12(bg)}, so more of them fit: the number in ${pl12(sm)} is bigger. The ${x} stays the same.`;
  return textQ(level, `${N} measures the ${x} in ${pl12(first ? sm : bg)}, then in ${pl12(first ? bg : sm)}. Which is true?`, `More ${pl12(sm)} than ${pl12(bg)}`,
    [[`More ${pl12(bg)} than ${pl12(sm)}`, why], ["The same number of each", `The units are not the same size. ${why}`], ["You cannot tell", `You can tell from the sizes of the units. ${why}`]], `More ${pl12(sm)} than ${pl12(bg)}. ${why}`);
}
/** "A rope is 3 feet long. Ana says it is 36 inches. Ben says it is 3 yards. Who is right?" */
function both12(rnd: Rnd, level: Level, s: Sys12): Question {
  const [A, B] = some12(rnd, NAMES, 2), x = pick(rnd, STUFF12);
  let k: number, u: U12, claims: [string, boolean][];
  if (s === "m") { k = int(rnd, 2, 5); u = "m"; claims = [[L12(100 * k, "cm"), true], [L12(10 * k, "cm"), false], [L12(k, "cm"), false]]; }
  else { k = int(rnd, 2, 3); u = "ft"; claims = [[L12(12 * k, "in"), true], [L12(k, "yd"), false], [L12(k, "in"), false]]; if (k === 3) claims.push([L12(1, "yd"), true]); }
  const okA = rnd() < 0.5, okB = rnd() < 0.5, cA = pick(rnd, claims.filter((c) => c[1] === okA)), cBs = claims.filter((c) => c[1] === okB && c[0] !== cA[0]);
  if (!cBs.length) return both12(rnd, level, s);
  const cB = pick(rnd, cBs);
  const opts = [A, B, "Both", "Neither"], r = okA && okB ? "Both" : !okA && !okB ? "Neither" : okA ? A : B;
  const said = (n: string, c: [string, boolean]) => `${n}: ${c[0]} ${c[1] ? "is" : "is not"} ${L12(k, u)}.`, why = `${said(A, cA)} ${said(B, cB)} ${s === "m" ? "100 centimeters make 1 meter." : "12 inches make 1 foot; 3 feet make 1 yard."}`;
  return textQ(level, `The ${x} is ${L12(k, u)} long. ${A} says it is ${cA[0]}. ${B} says it is ${cB[0]}. Who is right?`, r, opts.filter((o) => o !== r).map((o) => [o, `Check each one. ${why}`]), `${r}. ${why}`);
}
/** "Which is the longest?" (a whole unit against a bigger number of smaller units). */
function cmpU12(rnd: Rnd, level: Level, s: Sys12): Question {
  return re9(() => {
    const [bu, su]: U12[] = s === "m" ? ["m", "cm"] : pick(rnd, [["ft", "in"], ["yd", "ft"], ["yd", "in"]] as U12[][]), f = F12[bu] / F12[su], k = s === "m" ? 1 : int(rnd, 1, 2), V = k * f;
    if (V < 6) return undefined;
    const lo = Math.max(2, Math.ceil(V / 2)), others = some12(rnd, Array.from({ length: V - lo }, (_, i) => lo + i), 3);
    if (others.length < 3) return undefined;
    const why = `${L12(k, bu)} is ${L12(V, su)}: more than ${others.map((o) => o).sort((a, b) => b - a)[0]}.`;
    return textQ(level, "Which is the longest?", L12(k, bu), others.map((o) => [L12(o, su), `${L12(o, su)} is less than ${L12(V, su)}. A bigger number of a smaller unit can be shorter. ${why}`]), `${L12(k, bu)}. ${why}`);
  });
}

// ---- 12-2, 12-5, 12-9: rulers ----
const TO12 = { in: 10, cm: 12 } as const;
type RU12 = "in" | "cm";
// Metric and US (owner, 11 Dec 2026): never both systems in one question, so the wrong unit is the bigger one of the same system.
const otherU12 = (u: RU12): U12 => (u === "in" ? "ft" : "m");
/** A thing on a ruler: its length (whole units, or not with `near`) and its start. */
function onRuler12(rnd: Rnd, u: RU12, lens: [number, number], froms: [number, number], near = false, not?: LenThing) {
  return re9(() => {
    const t = pick(rnd, LT12.filter((x) => x !== not)), L = int(rnd, ...lens), f = int(rnd, ...froms), d = near ? pick(rnd, [-1, 1]) * (0.2 + 0.05 * int(rnd, 0, 3)) : 0, len = L + d;
    return L >= 2 && f + len <= TO12[u] - 0.3 ? { t, L, f, len, e: f + L } : undefined;
  });
}
/** The ruler drawn only as long as the question needs (1 to 3 units past the last end; at least 6 inches or 8
 *  centimeters), so the picture stays big on a phone. */
const rPic12 = (rnd: Rnd, u: RU12, items: { t: LenThing; from: number; len: number }[]): CountPic => ({ kind: "ruler", unit: u, to: Math.min(TO12[u], Math.max(u === "in" ? 6 : 8, Math.ceil(Math.max(...items.map((x) => x.from + x.len)) + int(rnd, 1, 3)))), items });
const rWhy12 = (L: number, f: number, u: RU12, near = false) => (f === 0 ? `It starts at 0 and ends ${near ? "nearest to" : "at"} ${L}: ${L12(L, u)}.` : `It starts at ${f} and ends ${near ? "nearest to" : "at"} ${f + L}: count the spaces from ${f} to ${f + L}, ${L12(L, u)}.`);
/** "How long is the pencil?" (`near`: "About how long ..., to the nearest inch?"). */
function readR12(rnd: Rnd, level: Level, u: RU12, lens: [number, number], froms: [number, number], near = false): Question {
  const { t, L, f, len, e } = onRuler12(rnd, u, lens, froms, near), why = rWhy12(L, f, u, near), c: [string, string][] = [];
  if (near) { const o = len > L ? L + 1 : L - 1; c.push([L12(o, u), `The end is nearer to the ${f + L} mark than to the ${f + o} mark. ${why}`]); }
  if (f > 0) c.push([L12(e, u), `${e} is where it ends, but it does not start at 0. ${why}`]);
  c.push([L12(L + 1, u), `Count the spaces between the marks, not the marks. ${why}`], [L12(L, otherU12(u)), `This ruler shows ${pl12(u)}, not ${pl12(otherU12(u))}. ${why}`], [L12(L - 1, u), `Count again. ${why}`]);
  return textQ(level, near ? `About how long is the ${t}, to the nearest ${UW12[u][0]}?` : `How long is the ${t}?`, L12(L, u), c, `${L12(L, u)}. ${why}`, { pic: rPic12(rnd, u, [{ t, from: f, len }]) });
}
/** "A string is 3 inches longer than the pencil. How long is the string?" (one thing on a ruler). */
function plusR12(rnd: Rnd, level: Level, u: RU12, longer: boolean, froms: [number, number]): Question {
  const { t, L, f, e } = onRuler12(rnd, u, longer ? [3, 6] : [5, 9], froms), k = int(rnd, 2, longer ? 5 : L - 2), r = longer ? L + k : L - k, why = `${rWhy12(L, f, u)} ${longer ? `${L} and ${k} more make ${r}` : `${k} less than ${L} is ${r}`}.`;
  const c: [string, string][] = [...(L - k > 0 || !longer ? [[L12(longer ? L - k : L + k, u), `${longer ? "Longer" : "Shorter"} means ${longer ? "more" : "less"}. ${why}`] as [string, string]] : []), [L12(L, u), `That is the ${t} alone. ${why}`]];
  if (f > 0) c.push([L12(longer ? e + k : e - k, u), `The ${t} is not ${L12(e, u)}: it starts at ${f}. ${why}`]);
  c.push([L12(r + 1, u), `Count the spaces, not the marks. ${why}`], [L12(k, u), `${L12(k, u)} is only how much ${longer ? "longer" : "shorter"} it is. ${why}`], [L12(r - 1, u), `Count again. ${why}`]);
  return textQ(level, `A string is ${L12(k, u)} ${longer ? "longer" : "shorter"} than the ${t}. How long is the string?`, L12(r, u), c, `${L12(r, u)}. ${why}`, { pic: rPic12(rnd, u, [{ t, from: f, len: L }]) });
}
/** "Kai says the pencil is 8 inches long. What did Kai do wrong?" */
function wrongR12(rnd: Rnd, level: Level, u: RU12): Question {
  return re9(() => {
    const N = pick(rnd, NAMES), kind = int(rnd, 0, 2), { t, L, f, e } = onRuler12(rnd, u, [3, 7], kind === 1 ? [0, 0] : [2, 5]);
    if (f === L + 1 || f === L) return undefined;
    const said = kind === 0 ? e : kind === 1 ? L + 1 : f, why = rWhy12(L, f, u);
    const opts = ["Read the end", "Counted marks", "Read the start", "Nothing wrong"], r = opts[kind];
    const T = [`${N} read only the end, but the ${t} does not start at 0. ${why}`, `${N} counted the marks: with 0, there is 1 more mark than spaces. ${why}`, `${N} read only the start, and the start is not the length. ${why}`, `${L12(said, u)} is not right. ${why}`];
    return textQ(level, `${N} says the ${t} is ${L12(said, u)} long. What did ${N} do wrong?`, r, opts.map((o, i): [string, string] => [o, T[i]]).filter(([o]) => o !== r), `${r}. ${why}`, { pic: rPic12(rnd, u, [{ t, from: f, len: L }]) });
  });
}
/** Two things on one ruler: how much longer, which and by how much, both end to end. */
function twoR12(rnd: Rnd, level: Level, u: RU12, form: "diff" | "which" | "sum", same: boolean): Question {
  return re9(() => {
    const [A, B] = some12(rnd, form === "which" ? LT12.slice(0, 3) : LT12, 2), L1 = int(rnd, 4, u === "in" ? 9 : 10), L2 = int(rnd, 2, L1 - 1), fa = same ? 0 : int(rnd, 0, TO12[u] - L1), fb = same ? 0 : int(rnd, 0, TO12[u] - L2);
    const D = L1 - L2, S = L1 + L2, ends = Math.abs(fa + L1 - (fb + L2));
    if (fa + L1 > TO12[u] || fb + L2 > TO12[u] || (!same && (fa === fb || ends === D || ends === 0))) return undefined;
    if (form === "sum" && S > (u === "in" ? 16 : 25)) return undefined;
    const items = shuffled(rnd, [{ t: A, from: fa, len: L1 }, { t: B, from: fb, len: L2 }]), lw = (x: string) => x[0].toLowerCase() + x.slice(1), why = `The ${A}: ${lw(rWhy12(L1, fa, u))} The ${B}: ${lw(rWhy12(L2, fb, u))}`, pic = rPic12(rnd, u, items);
    if (form === "sum") return textQ(level, `End to end, how long are the ${A} and the ${B}?`, L12(S, u), [[L12(D, u), `That is how much longer one is. End to end, add: ${L1} and ${L2} make ${S}. ${why}`], [L12(L1, u), `That is the ${A} alone. ${why}`], ...(same ? [] : [[L12(fa + L1 + fb + L2, u), `That adds where they end; they do not start at 0. ${why}`] as [string, string]]), [L12(S + 1, u), `Count again. ${why}`]], `${L12(S, u)}. ${why} ${L1} and ${L2} make ${S}.`, { pic });
    const cmp = `${L1} is ${D} more than ${L2}.`;
    if (form === "diff") return textQ(level, `How much longer is the ${A} than the ${B}?`, L12(D, u), [...(same ? [] : [[L12(ends, u), `That compares where they end, but they do not start at the same mark. ${why}`] as [string, string]]), [L12(L1, u), `That is the ${A} alone. ${why}`], [L12(S, u), `That adds them. ${why}`], [L12(D + 1, u), `Count the spaces, not the marks. ${why}`]], `${L12(D, u)}. ${why} ${cmp}`, { pic });
    const by = (x: string, n: number) => `${cap(x)}, by ${n}`;
    return textQ(level, `Which is longer, and by how many ${pl12(u)}?`, by(A, D), [[by(B, D), `The ${B} is shorter. ${why}`], ...(same ? [] : [[by(A, ends), `That compares where they end; they do not start at the same mark. ${why}`] as [string, string]]), [by(A, D + 1), `Count the spaces, not the marks. ${why}`], [by(B, D + 1), `The ${B} is shorter. ${why}`]], `${by(A, D)}. ${why} ${cmp}`, { pic });
  });
}
/** "Which tells how long the pencil is, precisely?" */
function precise12(rnd: Rnd, level: Level, u: RU12): Question {
  const { t, L, f, e } = onRuler12(rnd, u, [3, 7], [1, 3]), why = rWhy12(L, f, u);
  return textQ(level, `Which tells how long the ${t} is, precisely?`, L12(L, u), [[String(L), `A number alone does not say which unit. ${why}`], [L12(L, otherU12(u)), `This ruler shows ${pl12(u)}. ${why}`], [L12(e, u), `${e} is where it ends, but it starts at ${f}. ${why}`]], `${L12(L, u)}. ${why}`, { pic: rPic12(rnd, u, [{ t, from: f, len: L }]) });
}
/** "Where should the end of the pencil be, so its other end shows its length?" */
function lineUp12(rnd: Rnd, level: Level): Question {
  const t = pick(rnd, LT12), why = "Start at 0: then the mark at the other end is the length, with nothing to take away.";
  return textQ(level, `Where should one end of the ${t} be, so the mark at its other end is its length?`, "At the 0 mark", [["At the 1 mark", `From 1, the mark at the end is 1 more than the length. ${why}`], ["At the edge of the ruler", `The edge is not always 0: many rulers have a little space before 0. ${why}`], ["At any mark", `From another mark, the end is not the length. ${why}`]], `At the 0 mark. ${why}`);
}
/** "Kai measures a ribbon: about 1 foot. Mei measures it: 14 inches. Whose length is more precise?" */
function unitPrec12(rnd: Rnd, level: Level, s: Sys12): Question {
  const [A, B] = some12(rnd, NAMES, 2), x = pick(rnd, STUFF12), [bu, su]: U12[] = s === "m" ? ["m", "cm"] : ["ft", "in"], v = s === "m" ? int(rnd, 105, 140) : int(rnd, 13, 16);
  const why = `${cap(pl12(su))} are smaller than ${pl12(bu)}, so ${L12(v, su)} tells the length more exactly than about ${L12(1, bu)}.`;
  return textQ(level, `${A} measures a ${x}: about ${L12(1, bu)}. ${B} measures it: ${L12(v, su)}. Whose length is more precise?`, `${B}'s`, [[`${A}'s`, `A bigger unit is less exact. ${why}`], ["They are the same", `Both fit, but one unit is smaller. ${why}`], ["You cannot tell", `You can tell from the units. ${why}`]], `${B}'s. ${why}`);
}

// ---- 12-4, 12-7: tools ----
const TOOL12: Record<Sys12, [string, string, string, U12]> = { c: ["an inch ruler", "a yardstick", "a measuring tape", "in"], m: ["a centimeter ruler", "a meter stick", "a measuring tape", "cm"] };
const AROUND12 = ["around a pumpkin", "around a tree trunk", "around your head", "around a ball", "around a vase"];
const LONG12 = ["how long a rug is", "how tall a door is", "how long a bed is", "how wide a window is"];
const toolWhy12 = (s: Sys12) => { const [r, y] = TOOL12[s]; return `${cap(r)} is for short things, ${y} for longer straight things, and a measuring tape bends to go around things.`; };
/** "Which would you measure with an inch ruler?" */
function toolWhich12(rnd: Rnd, level: Level, s: Sys12): Question {
  const [r] = TOOL12[s], o = pick(rnd, obs12(s, [s === "c" ? "in" : "cm"]).filter((x) => vals12(x, s).every((v) => v * F12[unit12(x, s)!] <= (s === "c" ? 11 : 28)))), w = some12(rnd, obs12(s, s === "c" ? ["ft", "yd"] : ["m"]), 3);
  return textQ(level, `Which would you measure with ${r}?`, A12(o.n), w.map((x) => [A12(x.n), `${A12(x.n)} is far longer than ${r}. ${toolWhy12(s)}`]), `${A12(o.n)}. It is shorter than ${r}. ${toolWhy12(s)}`);
}
/** "Which tool is best to measure around a pumpkin?" / "... how long a rug is?" */
function toolFor12(rnd: Rnd, level: Level, s: Sys12, around: boolean): Question {
  const [r, y, tp] = TOOL12[s], what = pick(rnd, around ? AROUND12 : LONG12), right = around ? tp : y;
  const c: [string, string][] = around ? [[r, `A ruler cannot bend around it. ${toolWhy12(s)}`], [y, `A stick cannot bend around it. ${toolWhy12(s)}`], ["a balance scale", "A balance scale tells which is heavier, not how long."]]
    : [[r, `${cap(r)} is short: you would move it many times. ${toolWhy12(s)}`], ["a paper clip", `A paper clip is far too short to measure with. ${toolWhy12(s)}`], ["a balance scale", "A balance scale tells which is heavier, not how long."]];
  return textQ(level, `Which tool is best to measure ${what}?`, cap(right), c.map(([o, t]) => [cap(o), t]), `${cap(right)}. ${toolWhy12(s)}`);
}
/** "A yardstick is 3 feet long. The rug is 2 yardsticks long. How many feet long is the rug?" */
function toolLen12(rnd: Rnd, level: Level, s: Sys12): Question {
  const x = pick(rnd, ["rug", "hall", "fence", "path"]), [name, f, u, ks]: [string, number, U12, [number, number]] = s === "c" ? pick(rnd, [["yardstick", 3, "ft", [2, 6]], ["inch ruler", 12, "in", [2, 4]]] as [string, number, U12, [number, number]][]) : pick(rnd, [["meter stick", 100, "cm", [2, 6]], ["centimeter ruler", 30, "cm", [2, 3]]] as [string, number, U12, [number, number]][]);
  const k = int(rnd, ...ks), r = k * f, why = `Each ${name} is ${L12(f, u)}: ${rep12(k, f)} = ${r}.`;
  return nq9(level, `${A12(name)} is ${L12(f, u)} long. The ${x} is ${k} ${name}s long. How many ${pl12(u)} long is the ${x}?`, r, [[k, `${k} counts the ${name}s, not the ${pl12(u)}. ${why}`], [k + f, `Do not add ${k} and ${f}. ${why}`], [r - f, `One ${name} was missed. ${why}`], [r + f, `One ${name} too many. ${why}`]], `${r}. ${why}`, {}, 1000);
}
/** "Ben measures how long a rug is with an inch ruler. Why is a yardstick better?" */
function whyTool12(rnd: Rnd, level: Level, s: Sys12): Question {
  const N = pick(rnd, NAMES), [r, y] = TOOL12[s], what = pick(rnd, LONG12), right = "It needs fewer moves";
  return textQ(level, `${N} measures ${what} with ${r}. Why is ${y} better?`, right, [["It is shorter than the ruler", `${cap(y)} is longer than ${r}. ${toolWhy12(s)}`], ["It bends around things", `A measuring tape bends; ${y} does not. ${toolWhy12(s)}`], ["It makes the length longer", `The length stays the same with any tool. ${toolWhy12(s)}`]], `${right}. ${cap(y)} is longer than ${r}, so ${N} lays it down fewer times and makes fewer mistakes.`);
}
/** "Which can you measure only with a measuring tape, not with a ruler or a yardstick?" */
function toolPick12(rnd: Rnd, level: Level, s: Sys12): Question {
  const [r, y] = TOOL12[s], what = pick(rnd, AROUND12), w = some12(rnd, [...LONG12, `how long ${a12("crayon")} is`, `how long ${a12("book")} is`], 3);
  return textQ(level, `Which can you measure only with a measuring tape, not with ${r} or ${y}?`, cap(what), w.map((x) => [cap(x), `A straight length: ${r} or ${y} works. Only a measuring tape bends around things.`]), `${cap(what)}. Only a measuring tape bends around things.`);
}

// ---- 12-8: comparing lengths ----
/** Two lengths to compare (two-digit, d the difference, `brk` whether the ones need a broken ten). */
const pair12 = (rnd: Rnd, lo: number, hi: number, brk: boolean) => re9(() => { const a = int(rnd, lo, hi), b = int(rnd, 12, a - 11); return (a % 10 < b % 10) === brk && b % 10 !== 0 && a % 10 !== 0 ? [a, b] : undefined; });
const subWhy12 = (a: number, b: number, u: U12) => `${a} − ${b} = ${a - b}, so ${L12(a - b, u)}.`;
/** "The red ribbon is 45 centimeters long. The blue ribbon is 28 centimeters long. How many centimeters longer is the red ribbon?" */
function howMuch12(rnd: Rnd, level: Level, u: U12, lo: number, hi: number, brk: boolean, pic = false): Question {
  const [a, b] = pair12(rnd, lo, hi, brk), [c1, c2] = some12(rnd, COL12, 2), x = pick(rnd, stuff12(u)), d = a - b, why = subWhy12(a, b, u);
  return nq9(level, `The ${c1} ${x} is ${L12(a, u)} long. The ${c2} ${x} is ${L12(b, u)} long. How many ${pl12(u)} longer is the ${c1} ${x}?`, d, [[a + b, `"How much longer" compares: subtract. ${why}`], [absDig10(a, b), `Each smaller digit was taken from the bigger one; break a ten. ${why}`], [d + 10, brk ? `Break a ten, and the tens have 1 fewer. ${why}` : `Subtract the tens again. ${why}`], [b, `${b} is the ${c2} ${x}. ${why}`]], `${d}. ${why}`, pic ? { pic: { kind: "barCmp", big: a, small: b, ask: "diff", names: [c1, c2] } } : {}, 200);
}
/** "The rope is 64 inches long. It is 18 inches longer than the string. How long is the string?" */
function shorter12(rnd: Rnd, level: Level, u: U12): Question {
  const [a, d] = pair12(rnd, 51, 95, true), [c1, c2] = some12(rnd, COL12, 2), x = pick(rnd, stuff12(u)), b = a - d, why = `The ${c2} ${x} is the shorter one: ${subWhy12(a, d, u)}`;
  return nq9(level, `The ${c1} ${x} is ${L12(a, u)} long. It is ${L12(d, u)} longer than the ${c2} ${x}. How many ${pl12(u)} long is the ${c2} ${x}?`, b, [[a + d, `The ${c1} ${x} is longer, so the ${c2} one is shorter: subtract. ${why}`], [d, `${d} is how much longer, not the ${c2} ${x}. ${why}`], [absDig10(a, d), `Each smaller digit was taken from the bigger one; break a ten. ${why}`], [b + 10, `Break a ten, and the tens have 1 fewer. ${why}`]], `${b}. ${why}`, {}, 200);
}
/** "A board is 1 meter long. A stick is 75 centimeters long. How many centimeters longer is the board?" */
function cmpMix12(rnd: Rnd, level: Level, s: Sys12): Question {
  const [x, y] = some12(rnd, STUFF12, 2);
  const [k, bu, su, f] = s === "m" ? [1, "m", "cm", 100] as const : pick(rnd, [[2, "ft", "in", 12], [3, "ft", "in", 12], [1, "yd", "in", 36]] as const), V = k * f, b = int(rnd, Math.ceil(V / 2) + 1, V - 3), d = V - b;
  const why = `${L12(k, bu)} is ${L12(V, su)}: ${V} − ${b} = ${d}.`;
  return nq9(level, `The ${x} is ${L12(k, bu)} long. The ${y} is ${L12(b, su)} long. How many ${pl12(su)} longer is the ${x}?`, d, [[b - k, `${L12(k, bu)} is ${L12(V, su)}, not ${k}. ${why}`], [V + b, `How much longer: subtract. ${why}`], [d + 10, `Count on again from ${b} to ${V}. ${why}`], [d + 1, `Count on again from ${b} to ${V}. ${why}`]], `${d}. ${why}`, {}, 1000);
}
/** "A ribbon is 85 centimeters long. Mia cuts off 23 centimeters, then 18 centimeters. How long is it now?" or two lengths and both together. */
function twoStep12(rnd: Rnd, level: Level, u: U12, form: 0 | 1): Question {
  const N = pick(rnd, NAMES), x = pick(rnd, stuff12(u));
  if (form === 0) {
    return re9(() => {
      const a = int(rnd, 61, 99), p = int(rnd, 12, 29), q = int(rnd, 12, 29), r = a - p - q;
      if (r < 11 || a % 10 === 0) return undefined;
      const why = `${a} − ${p} = ${a - p}, then ${a - p} − ${q} = ${r}.`;
      return nq9(level, `A ${x} is ${L12(a, u)} long. ${N} cuts off ${L12(p, u)}, then ${L12(q, u)} more. How many ${pl12(u)} long is the ${x} now?`, r, [[a - p, `That is after the first cut only. ${why}`], [a - q, `Both pieces are cut off. ${why}`], [p + q, `That is what was cut off, not what is left. ${why}`]], `${r}. ${why}`, {}, 200);
    });
  }
  const [c1, c2] = some12(rnd, COL12, 2), a = int(rnd, 21, 45), k = int(rnd, 11, 29), b = a + k, r = a + b, why = `The ${c2} ${x}: ${a} + ${k} = ${b}. Both: ${a} + ${b} = ${r}.`;
  return nq9(level, `The ${c1} ${x} is ${L12(a, u)} long. The ${c2} ${x} is ${L12(k, u)} longer. How many ${pl12(u)} long are both together?`, r, [[b, `That is the ${c2} ${x} alone. ${why}`], [2 * a, `The ${c2} ${x} is longer than the ${c1} one. ${why}`], [r - 10, `Add the tens again. ${why}`]], `${r}. ${why}`, {}, 200);
}
/** "Kai's rope is 38 centimeters long. Kai ties on 25 centimeters more. How long is the rope now?" (an open number line). */
function lineCmp12(rnd: Rnd, level: Level, u: U12): Question {
  const N = pick(rnd, NAMES), a = int(rnd, 23, 58), k = int(rnd, 21, 39), r = a + k;
  if (a % 10 === 0 || k % 10 === 0 || (a % 10) + (k % 10) < 10) return lineCmp12(rnd, level, u);
  const why = `Start at ${a}, jump ${10 * Math.floor(k / 10)} to ${a + 10 * Math.floor(k / 10)}, then ${k % 10} to ${r}.`;
  return nq9(level, `${N}'s rope is ${L12(a, u)} long. ${N} ties on ${L12(k, u)} more, as the number line shows. How many ${pl12(u)} long is the rope now?`, r, [[r - 10, `The ones make a new ten. ${why}`], [k, `${k} is the piece tied on. ${why}`], [a + 10 * Math.floor(k / 10), `That is the first jump only. ${why}`]], `${r}. ${why}`, { pic: { kind: "open", start: a, steps: [10 * Math.floor(k / 10), k % 10] } }, 200);
}

/** The ruler unit of the version being made (Metric and US, owner, 11 Dec 2026). */
const RS = (): RU12 => (isUS() ? "in" : "cm");
const T12 = {
  // 12-1
  objects: (rnd: Rnd): Question[] => six((i, level) => [cubeIn12, (r: Rnd, l: Level) => benchCount12(r, l, isUS() ? "c" : "m", 0), (r: Rnd, l: Level) => stickIn12(r, l, [2, 3, 5], [3, 5]), steps12, clipIn12, rulers12][i](rnd, level)),
  inFt: (rnd: Rnd): Question[] => six((i, level) => [(r: Rnd, l: Level) => inWhich12(r, l, "c", "in", ["ft"]), (r: Rnd, l: Level) => inWhich12(r, l, "c", "ft", ["in"]), (r: Rnd, l: Level) => why12(r, l, "c"), (r: Rnd, l: Level) => why12(r, l, "c"),
    (r: Rnd, l: Level) => mixed12(r, l, "c"), (r: Rnd, l: Level) => list12(r, l, "c", pick(r, ["in", "ft"] as U12[]))][i](rnd, level)),
  estC: (rnd: Rnd): Question[] => six((i, level) => [(r: Rnd, l: Level) => about12(r, l, "c", ["in"]), (r: Rnd, l: Level) => bench12(r, l, "c", pick(r, ["in", "ft", "yd"] as const)), (r: Rnd, l: Level) => about12(r, l, "c", ["ft"]),
    (r: Rnd, l: Level) => benchCount12(r, l, "c", int(r, 0, 2)), (r: Rnd, l: Level) => about12(r, l, "c", ["yd", "ft"]), (r: Rnd, l: Level) => nearOne12(r, l, "c")][i](rnd, level)),
  diffC: (rnd: Rnd): Question[] => six((i, level) => [(r: Rnd, l: Level) => same12(r, l, "c"), (r: Rnd, l: Level) => bigger12(r, l, "c"), (r: Rnd, l: Level) => conv12(r, l, "ft", "in", [2, 3]),
    (r: Rnd, l: Level) => conv12(r, l, "yd", "ft", [2, 6]), (r: Rnd, l: Level) => both12(r, l, "c"), (r: Rnd, l: Level) => (r() < 0.5 ? cmpU12(r, l, "c") : mix12(r, l, "c"))][i](rnd, level)),
  // 12-2
  inRuler: (rnd: Rnd): Question[] => six((i, level) => [(r: Rnd, l: Level) => readR12(r, l, "in", [2, 5], [0, 0]), (r: Rnd, l: Level) => readR12(r, l, "in", [5, 9], [0, 0]), (r: Rnd, l: Level) => readR12(r, l, "in", [3, 6], [1, 3]),
    (r: Rnd, l: Level) => plusR12(r, l, "in", true, [0, 0]), (r: Rnd, l: Level) => readR12(r, l, "in", [4, 7], [2, 5]), (r: Rnd, l: Level) => wrongR12(r, l, "in")][i](rnd, level)),
  // 12-3
  inFtYd: (rnd: Rnd): Question[] => six((i, level) => [(r: Rnd, l: Level) => unitFor12(r, l, "in"), (r: Rnd, l: Level) => unitFor12(r, l, "ft"), (r: Rnd, l: Level) => inWhich12(r, l, "c", "yd", ["in", "ft"]), order12,
    (r: Rnd, l: Level) => mixed12(r, l, "c"), (r: Rnd, l: Level) => list12(r, l, "c", pick(r, ["ft", "in"] as U12[]))][i](rnd, level)),
  // 12-4
  toolsC: (rnd: Rnd): Question[] => six((i, level) => [(r: Rnd, l: Level) => toolWhich12(r, l, "c"), (r: Rnd, l: Level) => toolFor12(r, l, "c", true), (r: Rnd, l: Level) => toolFor12(r, l, "c", false),
    (r: Rnd, l: Level) => toolLen12(r, l, "c"), (r: Rnd, l: Level) => whyTool12(r, l, "c"), (r: Rnd, l: Level) => toolPick12(r, l, "c")][i](rnd, level)),
  // 12-5
  cmRuler: (rnd: Rnd): Question[] => six((i, level) => [(r: Rnd, l: Level) => readR12(r, l, "cm", [3, 8], [0, 0]), (r: Rnd, l: Level) => readR12(r, l, "cm", [8, 11], [0, 0]), (r: Rnd, l: Level) => readR12(r, l, "cm", [4, 9], [1, 4]),
    (r: Rnd, l: Level) => plusR12(r, l, "cm", false, [0, 0]), (r: Rnd, l: Level) => readR12(r, l, "cm", [6, 10], [3, 6]), (r: Rnd, l: Level) => wrongR12(r, l, "cm")][i](rnd, level)),
  // 12-6
  cmM: (rnd: Rnd): Question[] => six((i, level) => [(r: Rnd, l: Level) => inWhich12(r, l, "m", "cm", ["m"]), (r: Rnd, l: Level) => inWhich12(r, l, "m", "m", ["cm"]), (r: Rnd, l: Level) => why12(r, l, "m"), (r: Rnd, l: Level) => why12(r, l, "m"),
    (r: Rnd, l: Level) => mixed12(r, l, "m"), (r: Rnd, l: Level) => list12(r, l, "m", pick(r, ["cm", "m"] as U12[]))][i](rnd, level)),
  estM: (rnd: Rnd): Question[] => six((i, level) => [(r: Rnd, l: Level) => about12(r, l, "m", ["cm"]), (r: Rnd, l: Level) => bench12(r, l, "m", pick(r, ["cm", "m"] as const)), (r: Rnd, l: Level) => about12(r, l, "m", ["m"]),
    (r: Rnd, l: Level) => benchCount12(r, l, "m", int(r, 0, 1)), (r: Rnd, l: Level) => nearOne12(r, l, "m"), (r: Rnd, l: Level) => nearOne12(r, l, "m")][i](rnd, level)),
  // 12-7
  toolsM: (rnd: Rnd): Question[] => six((i, level) => [(r: Rnd, l: Level) => toolWhich12(r, l, "m"), (r: Rnd, l: Level) => toolFor12(r, l, "m", true), (r: Rnd, l: Level) => toolFor12(r, l, "m", false),
    (r: Rnd, l: Level) => toolLen12(r, l, "m"), (r: Rnd, l: Level) => whyTool12(r, l, "m"), (r: Rnd, l: Level) => toolPick12(r, l, "m")][i](rnd, level)),
  diffM: (rnd: Rnd): Question[] => six((i, level) => [(r: Rnd, l: Level) => same12(r, l, "m"), (r: Rnd, l: Level) => bigger12(r, l, "m"), (r: Rnd, l: Level) => conv12(r, l, "m", "cm", [2, 9]),
    (r: Rnd, l: Level) => conv12(r, l, "cm", "m", [2, 9]), (r: Rnd, l: Level) => mix12(r, l, "m"), (r: Rnd, l: Level) => (r() < 0.5 ? cmpU12(r, l, "m") : both12(r, l, "m"))][i](rnd, level)),
  // 12-8
  cmpM: (rnd: Rnd): Question[] => six((i, level) => [(r: Rnd, l: Level) => howMuch12(r, l, "cm", 31, 59, false), (r: Rnd, l: Level) => howMuch12(r, l, "cm", 31, 59, false, true), (r: Rnd, l: Level) => howMuch12(r, l, pick(r, ["cm", "m"] as U12[]), 51, 95, true),
    (r: Rnd, l: Level) => shorter12(r, l, "cm"), (r: Rnd, l: Level) => cmpMix12(r, l, "m"), (r: Rnd, l: Level) => (r() < 0.5 ? twoStep12(r, l, "cm", int(r, 0, 1) as 0 | 1) : lineCmp12(r, l, "cm"))][i](rnd, level)),
  rulerCm: (rnd: Rnd): Question[] => six((i, level) => [(r: Rnd, l: Level) => twoR12(r, l, "cm", "diff", true), (r: Rnd, l: Level) => twoR12(r, l, "cm", "sum", true), (r: Rnd, l: Level) => twoR12(r, l, "cm", "which", true),
    (r: Rnd, l: Level) => plusR12(r, l, "cm", true, [1, 4]), (r: Rnd, l: Level) => twoR12(r, l, "cm", "diff", false), (r: Rnd, l: Level) => twoR12(r, l, "cm", "which", false)][i](rnd, level)),
  cmpC: (rnd: Rnd): Question[] => six((i, level) => [(r: Rnd, l: Level) => howMuch12(r, l, "in", 31, 59, false), (r: Rnd, l: Level) => howMuch12(r, l, pick(r, ["ft", "yd"] as U12[]), 31, 59, false, true), (r: Rnd, l: Level) => howMuch12(r, l, pick(r, ["in", "ft"] as U12[]), 51, 95, true),
    (r: Rnd, l: Level) => shorter12(r, l, pick(r, ["in", "yd"] as U12[])), (r: Rnd, l: Level) => cmpMix12(r, l, "c"), (r: Rnd, l: Level) => (r() < 0.5 ? twoStep12(r, l, pick(r, ["in", "ft"] as U12[]), int(r, 0, 1) as 0 | 1) : lineCmp12(r, l, "in"))][i](rnd, level)),
  rulerIn: (rnd: Rnd): Question[] => six((i, level) => [(r: Rnd, l: Level) => twoR12(r, l, "in", "diff", true), (r: Rnd, l: Level) => twoR12(r, l, "in", "sum", true), (r: Rnd, l: Level) => twoR12(r, l, "in", "which", true),
    (r: Rnd, l: Level) => plusR12(r, l, "in", false, [1, 3]), (r: Rnd, l: Level) => twoR12(r, l, "in", "diff", false), (r: Rnd, l: Level) => twoR12(r, l, "in", "which", false)][i](rnd, level)),
  // 12-9 (created)
  precise: (rnd: Rnd): Question[] => six((i, level) => [(r: Rnd, l: Level) => readR12(r, l, RS(), [2, 7], [0, 0], true), (r: Rnd, l: Level) => precise12(r, l, RS()), (r: Rnd, l: Level) => readR12(r, l, RS(), [4, 9], [1, 4], true),
    lineUp12, (r: Rnd, l: Level) => unitPrec12(r, l, isUS() ? "c" : "m"), (r: Rnd, l: Level) => readR12(r, l, RS(), [4, 8], [2, 5], true)][i](rnd, level)),
};

const OBJ12I: IntroPart = { heading: "Measuring with objects", text: "Lay objects of one size end to end, with no gaps, and count them. When you know how long one object is, count by its length: cubes 1 inch long count 1, 2, 3; clips 2 inches long count by 2s. A ruler is 12 inches: for a few rulers and some inches more, count 12 for each ruler, then add the inches. A benchmark helps: a small paper clip is about 1 inch, so 6 clips are about 6 inches. A smaller unit fits more times: if a big step is as long as 2 small steps, count 2 small steps for each big one." };
const INFT12I: IntroPart = { heading: "Inches or feet?", text: "Inches are for short things, like a phone or a fork. Feet are for longer things, like a fence or a tree: 12 inches make 1 foot. Choose the unit that fits: short things in inches, long or tall things in feet. Give the reason too: a unit fits because the thing is short or long. When two things are measured, check each one." };
const IFY12I: IntroPart = { heading: "Inches, feet or yards?", text: "From the shortest unit to the longest: inches, then feet, then yards. 12 inches make 1 foot, 3 feet make 1 yard. Inches are for short things, like a phone; feet for longer things, like a fence; yards for very long things, like a race track; miles for trips from town to town. Choose the unit that fits, and check each thing on its own." };
const CMM12I: IntroPart = { heading: "Centimeters or meters?", text: "Centimeters are for short things, like a phone or a fork. Meters are for long or tall things, like a fence or a tree: 100 centimeters make 1 meter. Choose the unit that fits, and give the reason: the thing is short, or it is long. When two things are measured, check each one." };
const EST12I: IntroPart = { heading: "Estimating", text: "To estimate, picture a thing you know. About 1 inch: a bottle cap. About 1 foot: a school ruler or a loaf of bread. About 1 yard: a baseball bat. A thing as long as 8 of them is about 8 of that unit. A thing a little longer than another is a little more, in the same unit; a little shorter is a little less. Check that the number and the unit make sense: a cat is not 2 inches long, and not 2 yards." };
const ESTM12I: IntroPart = { heading: "Estimating", text: "To estimate, picture a thing you know. About 1 centimeter: a bean, or the width of a fingertip. About 1 meter: a guitar, or a big step. A thing as long as 8 of them is about 8 of that unit. A thing a little longer than another is a little more, in the same unit; a little shorter is a little less. Check that the number and the unit make sense: a cat is not 4 centimeters long, and not 40 meters." };
const CONV12I: IntroPart = { heading: "One length, two units", text: "12 inches make 1 foot and 3 feet make 1 yard. To change feet to inches, count 12 for each foot; yards to feet, count 3 for each yard. A foot and some inches: 12 and the inches. A smaller unit fits more times, so the same length has a bigger number in inches than in feet. To check what someone says, change it to the same unit. A bigger number of a smaller unit can still be shorter." };
const CONVM12I: IntroPart = { heading: "Centimeters and meters", text: "100 centimeters make 1 meter. To change meters to centimeters, count 100 for each meter; centimeters to meters, count the hundreds. A meter and some centimeters: 100 and the centimeters. A centimeter is smaller, so the same length has a bigger number in centimeters than in meters. To compare, change both to centimeters: a bigger number of centimeters can still be shorter than a meter." };
const RULER12I = (u: "inch" | "centimeter", p: string): IntroPart => ({ heading: `Using a ${u} ruler`, text: `Line up one end of the thing with the 0 mark: the mark at the other end is its length in ${p}. The length is the number of spaces between the marks, not the number of marks. If the thing starts at another mark, count the spaces from its start to its end: the end alone, or the start alone, is not the length. A thing some units longer is that many more; some units shorter, that many less.` });
const TOOL12I = (s: Sys12): IntroPart => { const [r, y] = TOOL12[s], [rl, yl] = s === "c" ? ["12 inches", "3 feet"] : ["30 centimeters", "100 centimeters"];
  return { heading: "Choosing a tool", text: `${cap(r)} is ${rl} long: use it for short things. ${cap(y)} is ${yl} long: use it for longer straight things, like a table, so you move it fewer times. A measuring tape bends: it measures around things, like a jar; a ruler and a stick cannot. A balance scale weighs; it does not measure length. When a thing is a few tools long, count the tool's length once for each.` }; };
const CMP12I: IntroPart = { heading: "Comparing lengths", text: "Compare lengths in the same unit. How much longer: subtract the shorter from the longer, or count on from the shorter. If one is some units longer than another, the other is shorter: subtract, do not add. Change meters to centimeters (100 each) first. Two steps: one step at a time. On a number line, start at the first length and jump on." };
const CMP12C: IntroPart = { ...CMP12I, text: CMP12I.text.replace("Change meters to centimeters (100 each) first.", "Change feet or yards to inches (12 or 36 each) first.") };
const RCMP12I: IntroPart = { heading: "Measure, then compare", text: "Measure each thing: count the spaces from its start to its end. How much longer: the difference of the two lengths. End to end: add the two lengths. Which is longer: the one with more spaces. If they do not start at the same mark, compare the lengths, not where they end. A thing some units longer than the one shown is that many more." };
const OBJ12M: IntroPart = { heading: "Measuring with objects", text: "Lay objects of one size end to end, with no gaps, and count them. When you know how long one object is, count by its length: cubes 1 centimeter long count 1, 2, 3; sticks 5 centimeters long count by 5s. A ruler is 30 centimeters: for a few rulers and some centimeters more, count 30 for each ruler, then add the centimeters. A benchmark helps: a fingertip is about 1 centimeter wide, so 6 fingertips are about 6 centimeters. A smaller unit fits more times: if a big step is as long as 2 small steps, count 2 small steps for each big one." };
const PREC12M: IntroPart = { heading: "Measuring precisely", text: "Line up one end with 0, or count the spaces from where it starts. When the end is between two marks, the length is the nearer mark. Always write the unit: 9 alone does not say centimeters or meters. A smaller unit tells a length more exactly: 125 centimeters tells more than about 1 meter. Mistakes to avoid: reading only the end when it does not start at 0, or counting the marks instead of the spaces." };
const PREC12I: IntroPart = { heading: "Measuring precisely", text: "Line up one end with 0, or count the spaces from where it starts. When the end is between two marks, the length is the nearer mark. Always write the unit: 9 alone does not say inches or feet. A smaller unit tells a length more exactly: 25 inches tells more than about 2 feet. Mistakes to avoid: reading only the end when it does not start at 0, or counting the marks instead of the spaces." };

// Metric and US (owner, 11 Dec 2026): 12.1.1 and 12.9.1 follow the chosen system; every other chapter is one system,
// and its other version is its twin chapter of the other system (inches or feet and centimeters or meters teach the
// same skill): 12.1.2 and 12.3.1 with 12.6.1, 12.1.3 with 12.6.2, 12.1.4 with 12.7.2, 12.2.1 with 12.5.1, 12.4.1 with
// 12.7.1, 12.8.1 with 12.8.3, 12.8.2 with 12.8.4. Each chapter keeps its title.
const T12M = {
  objects: [OBJ12M, ex("A bench is 4 cardboard tubes long, and each tube is 20 centimeters: count 20, 40, 60, 80, so **the bench is 80 centimeters long**.")],
  precise: [PREC12M, ex("A twig starts at 0 and ends between the 8 and 9 marks, nearer to 9: **it is about 9 centimeters long**.")],
};
const T12I = {
  objects: [OBJ12I, ex("A bench is 4 cardboard tubes long, and each tube is 10 inches: count 10, 20, 30, 40, so **the bench is 40 inches long**.")],
  inFt: [INFT12I, ex("A garden hose is long: **use feet, because it is long**. A ring is short: use inches.")],
  estC: [EST12I, ex("A fence is about 10 big steps long, and a big step is about 1 yard: **the fence is about 10 yards long**.")],
  diffC: [CONV12I, ex("A wall is 7 yards long: count 3 for each yard, 3, 6, 9, 12, 15, 18, 21, so **the wall is 21 feet long**.")],
  inRuler: [RULER12I("inch", "inches"), ex("A leaf lies from the 6 mark to the 9 mark: count the spaces, 7, 8, 9, so **the leaf is 3 inches long, not 9**.")],
  inFtYd: [IFY12I, ex("A race track is very long: **use yards for it**. A ring is short: use inches.")],
  toolsC: [TOOL12I("c"), ex("A garden bed is 7 yardsticks long: count 3 for each, up to 21, so **it is 21 feet long**.")],
  cmRuler: [RULER12I("centimeter", "centimeters"), ex("A leaf lies from the 7 mark to the 12 mark: count the spaces, 8, 9, 10, 11, 12, so **the leaf is 5 centimeters long, not 12**.")],
  cmM: [CMM12I, ex("A garden hose is long: **use meters, because it is long**. A ring is short: use centimeters.")],
  estM: [ESTM12I, ex("A hall is about 8 big steps long, and a big step is about 1 meter: **the hall is about 8 meters long**.")],
  toolsM: [TOOL12I("m"), ex("A garden bed is 7 meter sticks long: count 100 for each, up to 700, so **it is 700 centimeters long**.")],
  diffM: [CONVM12I, ex("A wall is 6 meters and 4 centimeters long: 600 and 4, so **the wall is 604 centimeters long**.")],
  cmpM: [CMP12I, ex("A red scarf is 103 centimeters and a blue one 68: count on 2 to 70, 30 to 100, 3 to 103, so **the red scarf is 35 centimeters longer**.")],
  rulerCm: [RCMP12I, ex("A comb from the 1 mark to the 12 mark is 11 centimeters; a twig from 0 to 9 is 9: **the comb is longer by 2 centimeters**.")],
  cmpC: [CMP12C, ex("A red scarf is 103 inches and a blue one 68: count on 2 to 70, 30 to 100, 3 to 103, so **the red scarf is 35 inches longer**.")],
  rulerIn: [RCMP12I, ex("A comb from 0 to the 10 mark is 10 inches; a twig from the 3 mark to the 7 mark is 4: **the comb is longer by 6 inches**.")],
  precise: [PREC12I, ex("A twig starts at 0 and ends between the 8 and 9 marks, nearer to 9: **it is about 9 inches long**.")],
};

/** The chapters of Topic 12, in course order. */
type K12 = keyof typeof T12;
/** A chapter of one system (`own`) whose other version is its twin chapter (`other`); `metric`: `own` is the Metric one. */
const twin = (id: string, own: K12, other: K12, metric = false): GkChapter => {
  const [m, u] = metric ? [own, other] : [other, own];
  return { ...C(id, T12I[m], T12[m]), us: { intro: T12I[u], quiz: C(id, T12I[u], T12[u]).quiz } };
};
export const CHAPTERS: GkChapter[] = [
  both(C("12.1.1", T12I.objects, T12.objects), "us", T12M.objects),
  twin("12.1.2", "inFt", "cmM"),
  twin("12.1.3", "estC", "estM"),
  twin("12.1.4", "diffC", "diffM"),
  twin("12.2.1", "inRuler", "cmRuler"),
  twin("12.3.1", "inFtYd", "cmM"),
  twin("12.4.1", "toolsC", "toolsM"),
  twin("12.5.1", "cmRuler", "inRuler", true),
  twin("12.6.1", "cmM", "inFt", true),
  twin("12.6.2", "estM", "estC", true),
  twin("12.7.1", "toolsM", "toolsC", true),
  twin("12.7.2", "diffM", "diffC", true),
  twin("12.8.1", "cmpM", "cmpC", true),
  twin("12.8.2", "rulerCm", "rulerIn", true),
  twin("12.8.3", "cmpC", "cmpM"),
  twin("12.8.4", "rulerIn", "rulerCm"),
  both(C("12.9.1", T12I.precise, T12.precise), "us", T12M.precise),
];
