// Math mode M9: Grade 1 (docs/prompts/MathMode.md, Step M9; prompt docs/prompts/MathMode_M9_G1.md). Same method as
// Kindergarten (src/math/gk.ts, whose question makers are reused): every chapter has a generator, its pictures drawn from
// its numbers, and the tests work every answer out again. Owner, 1 Dec 2026: no audio from Grade 1 on (children read), so
// no question has `say` or `speak`; word problems use generators, like Kindergarten (fixed story sentences, only names,
// things and numbers change). Set 1 of each chapter (data/math/g1/<number>.json, written by tools/math/make-gk.mjs) is its
// generator with seed 1.
// Audit T2 (owner, 10 Dec 2026): the code is split by Topic in src/math/g1/ (shared.ts: what several Topics use);
// this file puts the chapters together and exports what other grades and the tests use, as before.
import type { GkChapter } from "./gk";
import { CHAPTERS as T1 } from "./g1/t01";
import { CHAPTERS as T2 } from "./g1/t02";
import { CHAPTERS as T3 } from "./g1/t03";
import { CHAPTERS as T4 } from "./g1/t04";
import { CHAPTERS as T5 } from "./g1/t05";
import { CHAPTERS as T6 } from "./g1/t06";
import { CHAPTERS as T7 } from "./g1/t07";
import { CHAPTERS as T8 } from "./g1/t08";
import { CHAPTERS as T9 } from "./g1/t09";
import { CHAPTERS as T10 } from "./g1/t10";
import { CHAPTERS as T11 } from "./g1/t11";
import { CHAPTERS as T12 } from "./g1/t12";
import { CHAPTERS as T13 } from "./g1/t13";
import { CHAPTERS as T14 } from "./g1/t14";
import { CHAPTERS as T15 } from "./g1/t15";
import { CHAPTERS as T16 } from "./g1/t16";
import { polish } from "./grammar";

export { numQ, textQ } from "./g1/shared";
export { SH14, OPEN14, CURVE14, COL14, corners14, sides14, lens14, sq14, equal14, convex14, turn14, turns14, VEF14, SNAME14, SDESC14 } from "./g1/t14";

export const G1: GkChapter[] = polish([...T1, ...T2, ...T3, ...T4, ...T5, ...T6, ...T7, ...T8, ...T9, ...T10, ...T11, ...T12, ...T13, ...T14, ...T15, ...T16]);
