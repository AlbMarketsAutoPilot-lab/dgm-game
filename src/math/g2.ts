// Math mode M9: Grade 2 (docs/prompts/MathMode.md, Step M9; prompt docs/prompts/MathMode_M9_G2.md). Same method as
// Kindergarten and Grade 1: every chapter has a generator, its pictures drawn from its numbers, and the tests work every
// answer out again (test/math-g2.test.ts). No audio in Grade 2 (children read): no question has `say` or `speak`. Owner,
// 3 Dec 2026: word problems use generators, like Kindergarten and Grade 1 (fixed Grade 2 story sentences, only names,
// things and numbers change). Set 1 of each chapter (data/math/g2/<number>.json, written by tools/math/make-gk.mjs) is its
// generator with seed 1. Each chapter goes past Grade 1 (pedagogical rule 2): two steps, three and four numbers,
// equations with numbers on both sides, strategies chosen and checked, mistakes explained, open number lines and bar
// diagrams as models (Common Core 2.OA.A.1, 2.OA.B.2, 2.NBT.B.6).
// Audit T2 (owner, 10 Dec 2026): the code is split by Topic in src/math/g2/ (shared.ts: what several Topics use);
// this file puts the chapters together and exports what other grades and the tests use, as before.
import type { GkChapter } from "./gk";
import { CHAPTERS as T1 } from "./g2/t01";
import { CHAPTERS as T2 } from "./g2/t02";
import { CHAPTERS as T3 } from "./g2/t03";
import { CHAPTERS as T4 } from "./g2/t04";
import { CHAPTERS as T5 } from "./g2/t05";
import { CHAPTERS as T6 } from "./g2/t06";
import { CHAPTERS as T7 } from "./g2/t07";
import { CHAPTERS as T8 } from "./g2/t08";
import { CHAPTERS as T9 } from "./g2/t09";
import { CHAPTERS as T10 } from "./g2/t10";
import { CHAPTERS as T11 } from "./g2/t11";
import { CHAPTERS as T12 } from "./g2/t12";
import { CHAPTERS as T13 } from "./g2/t13";
import { CHAPTERS as T14 } from "./g2/t14";
import { CHAPTERS as T15 } from "./g2/t15";
import { CHAPTERS as T16 } from "./g2/t16";
import { polish } from "./grammar";


export const G2: GkChapter[] = polish([...T1, ...T2, ...T3, ...T4, ...T5, ...T6, ...T7, ...T8, ...T9, ...T10, ...T11, ...T12, ...T13, ...T14, ...T15, ...T16]);
