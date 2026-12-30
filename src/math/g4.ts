// Math mode M9: Grade 4 (docs/prompts/MathMode.md, Step M9; session card docs/prompts/MathMode_M9_G4.md). Same method as
// Kindergarten and Grades 1 to 3: every chapter has a generator, its pictures drawn from its numbers, and the tests work
// every answer out again (test/math-g4.test.ts). No audio in Grade 4 (children read): no question has `say` or `speak`.
// Word problems use generators, with Grade 4's own story sentences (only names, things and numbers change). Set 1 of each
// chapter (data/math/g4/<number>.json, written by tools/math/make-gk.mjs) is its generator with seed 1. Each chapter goes
// past Grade 3 (pedagogical rule 2): numbers to one million, written with commas. Questions with a measurement unit have
// a Metric and a US version (`us`), each with its own whole numbers. One file per Topic: src/math/g4/tNN.ts; what
// several Topics use is in g4/shared.ts.
import type { GkChapter } from "./gk";
import { CHAPTERS as T1 } from "./g4/t01";
import { CHAPTERS as T2 } from "./g4/t02";
import { CHAPTERS as T3 } from "./g4/t03";
import { CHAPTERS as T4 } from "./g4/t04";
import { CHAPTERS as T5 } from "./g4/t05";
import { CHAPTERS as T6 } from "./g4/t06";
import { CHAPTERS as T7 } from "./g4/t07";
import { CHAPTERS as T8 } from "./g4/t08";
import { CHAPTERS as T9 } from "./g4/t09";
import { CHAPTERS as T10 } from "./g4/t10";
import { CHAPTERS as T11 } from "./g4/t11";
import { CHAPTERS as T12 } from "./g4/t12";
import { CHAPTERS as T13 } from "./g4/t13";
import { CHAPTERS as T14 } from "./g4/t14";
import { CHAPTERS as T15 } from "./g4/t15";
import { CHAPTERS as T16 } from "./g4/t16";
import { CHAPTERS as T17 } from "./g4/t17";
import { polish } from "./grammar";

export const G4: GkChapter[] = polish([...T1, ...T2, ...T3, ...T4, ...T5, ...T6, ...T7, ...T8, ...T9, ...T10, ...T11, ...T12, ...T13, ...T14, ...T15, ...T16, ...T17]);
