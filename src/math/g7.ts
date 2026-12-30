// Math mode M9: Grade 7 (docs/prompts/MathMode.md, Step M9; session card docs/prompts/MathMode_M9_G7.md). Same method as
// Kindergarten to Grade 6: every chapter has a generator, its pictures drawn from its numbers, and the tests work every
// answer out again (test/math-g7.test.ts, one check file per Topic in test/g7/). No audio (children read). Word problems
// use generators, with Grade 7's own story sentences, two or three forms per question type. Set 1 of each chapter
// (data/math/g7/<number>.json, written by tools/math/make-gk.mjs) is its generator with seed 1. Each chapter goes past
// Grade 6 (pedagogical rule 2). Questions with a measurement unit have a Metric and a US version (`us`), each with its own
// numbers. One file per Topic: src/math/g7/tNN.ts; what several Topics use is in g7/shared.ts.
import type { GkChapter } from "./gk";
import { CHAPTERS as T1 } from "./g7/t01";
import { CHAPTERS as T2 } from "./g7/t02";
import { CHAPTERS as T3 } from "./g7/t03";
import { CHAPTERS as T4 } from "./g7/t04";
import { CHAPTERS as T5 } from "./g7/t05";
import { CHAPTERS as T6 } from "./g7/t06";
import { CHAPTERS as T7 } from "./g7/t07";
import { CHAPTERS as T8 } from "./g7/t08";
import { polish } from "./grammar";

export const G7: GkChapter[] = polish([...T1, ...T2, ...T3, ...T4, ...T5, ...T6, ...T7, ...T8]);
