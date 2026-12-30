// Math mode M9: Grade 8 (docs/prompts/MathMode.md, Step M9; session card docs/prompts/MathMode_M9_G8.md). Same method as
// Kindergarten to Grade 7: every chapter has a generator, its pictures drawn from its numbers, and the tests work every
// answer out again (test/math-g8.test.ts, one check file per Topic in test/g8/). No audio (children read). Word problems
// use generators, with Grade 8's own story sentences, two or three forms per question type. Set 1 of each chapter
// (data/math/g8/<number>.json, written by tools/math/make-gk.mjs) is its generator with seed 1. Each chapter goes past
// Grade 7 (pedagogical rule 2). Questions with a measurement unit have a Metric and a US version (`us`), each with its own
// numbers. One file per Topic: src/math/g8/tNN.ts; what several Topics use is in g8/shared.ts.
import type { GkChapter } from "./gk";
import { CHAPTERS as T1 } from "./g8/t01";
import { CHAPTERS as T2 } from "./g8/t02";
import { CHAPTERS as T3 } from "./g8/t03";
import { CHAPTERS as T4 } from "./g8/t04";
import { CHAPTERS as T5 } from "./g8/t05";
import { CHAPTERS as T6 } from "./g8/t06";
import { CHAPTERS as T7 } from "./g8/t07";
import { CHAPTERS as T8 } from "./g8/t08";
import { polish } from "./grammar";

export const G8: GkChapter[] = polish([...T1, ...T2, ...T3, ...T4, ...T5, ...T6, ...T7, ...T8]);
