// Math mode M9: Grade 5 (docs/prompts/MathMode.md, Step M9; session card docs/prompts/MathMode_M9_G5.md). Same method as
// Kindergarten to Grade 4: every chapter has a generator, its pictures drawn from its numbers, and the tests work every
// answer out again (test/math-g5.test.ts, one check file per Topic in test/g5/). No audio in Grade 5 (children read): no
// question has `say` or `speak`. Word problems use generators, with Grade 5's own story sentences, two or three forms per
// question type. Set 1 of each chapter (data/math/g5/<number>.json, written by tools/math/make-gk.mjs) is its generator
// with seed 1. Each chapter goes past Grade 4 (pedagogical rule 2). Questions with a measurement unit have a Metric and a
// US version (`us`), each with its own whole numbers. One file per Topic: src/math/g5/tNN.ts; what several Topics use is
// in g5/shared.ts. Chapter 1.1.3 is the owner-approved sample (src/math/gen-power-of-ten.ts): it is not in G5.
import type { GkChapter } from "./gk";
import { CHAPTERS as T1 } from "./g5/t01";
import { CHAPTERS as T2 } from "./g5/t02";
import { CHAPTERS as T3 } from "./g5/t03";
import { CHAPTERS as T4 } from "./g5/t04";
import { CHAPTERS as T5 } from "./g5/t05";
import { CHAPTERS as T6 } from "./g5/t06";
import { CHAPTERS as T7 } from "./g5/t07";
import { CHAPTERS as T8 } from "./g5/t08";
import { CHAPTERS as T9 } from "./g5/t09";
import { CHAPTERS as T10 } from "./g5/t10";
import { CHAPTERS as T11 } from "./g5/t11";
import { CHAPTERS as T12 } from "./g5/t12";
import { CHAPTERS as T13 } from "./g5/t13";
import { CHAPTERS as T14 } from "./g5/t14";
import { CHAPTERS as T15 } from "./g5/t15";
import { CHAPTERS as T16 } from "./g5/t16";
import { CHAPTERS as T17 } from "./g5/t17";
import { polish } from "./grammar";

export const G5: GkChapter[] = polish([...T1, ...T2, ...T3, ...T4, ...T5, ...T6, ...T7, ...T8, ...T9, ...T10, ...T11, ...T12, ...T13, ...T14, ...T15, ...T16, ...T17]);
