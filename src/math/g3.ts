// Math mode M9: Grade 3 (docs/prompts/MathMode.md, Step M9; session card docs/prompts/MathMode_M9_G3.md). Same method as
// Kindergarten, Grade 1 and Grade 2: every chapter has a generator, its pictures drawn from its numbers, and the tests work
// every answer out again (test/math-g3.test.ts). No audio in Grade 3 (children read): no question has `say` or `speak`.
// Word problems use generators, with Grade 3's own story sentences (only names, things and numbers change). Set 1 of each
// chapter (data/math/g3/<number>.json, written by tools/math/make-gk.mjs) is its generator with seed 1. Each chapter goes
// past Grade 2 (pedagogical rule 2): facts to 10 × 10, the unknown in every place, two steps, models chosen and compared.
// Written one file per Topic from the start (audit T2): src/math/g3/tNN.ts; what several Topics use is in g3/shared.ts.
import type { GkChapter } from "./gk";
import { CHAPTERS as T1 } from "./g3/t01";
import { CHAPTERS as T2 } from "./g3/t02";
import { CHAPTERS as T3 } from "./g3/t03";
import { CHAPTERS as T4 } from "./g3/t04";
import { CHAPTERS as T5 } from "./g3/t05";
import { CHAPTERS as T6 } from "./g3/t06";
import { CHAPTERS as T7 } from "./g3/t07";
import { CHAPTERS as T8 } from "./g3/t08";
import { CHAPTERS as T9 } from "./g3/t09";
import { CHAPTERS as T10 } from "./g3/t10";
import { CHAPTERS as T11 } from "./g3/t11";
import { CHAPTERS as T12 } from "./g3/t12";
import { CHAPTERS as T13 } from "./g3/t13";
import { CHAPTERS as T14 } from "./g3/t14";
import { CHAPTERS as T15 } from "./g3/t15";
import { CHAPTERS as T16 } from "./g3/t16";
import { CHAPTERS as T17 } from "./g3/t17";
import { commas, polish } from "./grammar";

export const G3: GkChapter[] = polish([...T1, ...T2, ...T3, ...T4, ...T5, ...T6, ...T7, ...T8, ...T9, ...T10, ...T11, ...T12, ...T13, ...T14, ...T15, ...T16, ...commas(T17)]);
