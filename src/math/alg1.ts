// Math mode M9: Algebra 1 (docs/prompts/MathMode.md, Step M9; session card docs/prompts/MathMode_M9_ALG1.md). Same method as
// Kindergarten to Grade 8: every chapter has a generator, its pictures drawn from its numbers, and the tests work every
// answer out again (test/math-alg1.test.ts, one check file per Topic in test/alg1/). No audio. Word problems use
// generators, with Algebra 1's own story sentences for ages 14 and up. Set 1 of each chapter (data/math/alg1/<number>.json,
// written by tools/math/make-gk.mjs) is its generator with seed 1. Each chapter goes past Grade 8 (pedagogical rule 2):
// players of 14 and older meet both in one quiz. Questions with a measurement unit have a Metric and a US version (`us`), each
// with its own numbers. One file per Topic: src/math/alg1/tNN.ts; what several Topics use is in alg1/shared.ts.
import type { GkChapter } from "./gk";
import { CHAPTERS as T1 } from "./alg1/t01";
import { CHAPTERS as T2 } from "./alg1/t02";
import { CHAPTERS as T3 } from "./alg1/t03";
import { CHAPTERS as T4 } from "./alg1/t04";
import { CHAPTERS as T5 } from "./alg1/t05";
import { CHAPTERS as T6 } from "./alg1/t06";
import { CHAPTERS as T7 } from "./alg1/t07";
import { CHAPTERS as T8 } from "./alg1/t08";
import { CHAPTERS as T9 } from "./alg1/t09";
import { CHAPTERS as T10 } from "./alg1/t10";
import { CHAPTERS as T11 } from "./alg1/t11";
import { polish } from "./grammar";

export const ALG1: GkChapter[] = polish([...T1, ...T2, ...T3, ...T4, ...T5, ...T6, ...T7, ...T8, ...T9, ...T10, ...T11]);
