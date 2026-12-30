// Math mode M9, Grade 2 Topic 12: what its chapters share (units of length, things to measure with their usual lengths, a
// ruler with things over it), for src/math/g2/t12.ts, twin.ts and t14.ts.
import { cap, int, type Rnd, shuffled } from "../gk";
import type { CountPic, LenThing } from "../../render/art-count";

export type U12 = "in" | "ft" | "yd" | "mi" | "cm" | "m";
export type Sys12 = "c" | "m";
export const UW12: Record<U12, [string, string]> = { in: ["inch", "inches"], ft: ["foot", "feet"], yd: ["yard", "yards"], mi: ["mile", "miles"], cm: ["centimeter", "centimeters"], m: ["meter", "meters"] };
/** How many inches (customary) or centimeters (metric) one unit is. */
export const F12: Record<U12, number> = { in: 1, ft: 12, yd: 36, mi: 63360, cm: 1, m: 100 };
/** "7 inches", "1 foot". */
export const L12 = (v: number, u: U12) => `${v} ${UW12[u][v === 1 ? 0 : 1]}`;
export const pl12 = (u: U12) => UW12[u][1];
export const a12 = (n: string) => `${/^[aeiou]/.test(n) ? "an" : "a"} ${n}`;
export const A12 = (n: string) => cap(a12(n));
/** A thing to measure: long or tall, the customary unit that fits it and its usual lengths, the metric one and its lengths
 *  (none: the thing is not asked in that system). */
export interface Ob12 { n: string; d: "long" | "tall"; c?: U12; cv?: number[]; m?: U12; mv?: number[] }
export const OB12: Ob12[] = [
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
export const unit12 = (o: Ob12, s: Sys12) => (s === "c" ? o.c : o.m);
export const vals12 = (o: Ob12, s: Sys12) => (s === "c" ? o.cv : o.mv) ?? [];
export const obs12 = (s: Sys12, us: U12[]) => OB12.filter((o) => us.includes(unit12(o, s) as U12));
export const UNITS12: Record<Sys12, U12[]> = { c: ["in", "ft", "yd"], m: ["cm", "m"] };
export const how12 = (o: Ob12) => `how ${o.d} ${a12(o.n)} is`;
/** "it is short", "it is long", "it is very long" (tall things: tall). */
export const size12 = (o: Ob12, u: U12) => (u === "in" || u === "cm" ? "short" : u === "yd" ? `very ${o.d}` : o.d);
/** "A bed is long: measure it in feet." */
export const fit12 = (o: Ob12, s: Sys12) => { const u = unit12(o, s)!; return `${A12(o.n)} is ${size12(o, u)}: measure it in ${pl12(u)}.`; };
/** Several different things from a list. */
export const some12 = <T,>(rnd: Rnd, l: T[], k: number) => shuffled(rnd, l).slice(0, k);
export const LT12: LenThing[] = ["pencil", "crayon", "ribbon", "chopstick", "paintbrush"];
export const STUFF12 = ["ribbon", "rope", "string", "board"];
/** Things measured in a unit: short ones in inches or centimeters, long ones in feet, yards or meters. */
export const stuff12 = (u: U12) => (u === "in" || u === "cm" ? ["ribbon", "string", "rope"] : ["rope", "hose"]);
export const COL12 = ["red", "blue", "green", "yellow"];
/** "12 + 12 + 12": f added k times. */
export const rep12 = (k: number, f: number) => Array.from({ length: k }, () => f).join(" + ");
export const TO12 = { in: 10, cm: 12 } as const;
export type RU12 = "in" | "cm";
/** The ruler drawn only as long as the question needs (1 to 3 units past the last end; at least 6 inches or 8
 *  centimeters), so the picture stays big on a phone. */
export const rPic12 = (rnd: Rnd, u: RU12, items: { t: LenThing; from: number; len: number }[]): CountPic => ({ kind: "ruler", unit: u, to: Math.min(TO12[u], Math.max(u === "in" ? 6 : 8, Math.ceil(Math.max(...items.map((x) => x.from + x.len)) + int(rnd, 1, 3)))), items });
export const rWhy12 = (L: number, f: number, u: RU12, near = false) => (f === 0 ? `It starts at 0 and ends ${near ? "nearest to" : "at"} ${L}: ${L12(L, u)}.` : `It starts at ${f} and ends ${near ? "nearest to" : "at"} ${f + L}: count the spaces from ${f} to ${f + L}, ${L12(L, u)}.`);
