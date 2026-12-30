// Math mode M9: Kindergarten, Topic 1 "Numbers 0 to 5" (owner's list approved 30 Nov 2026; the owner asked for the whole
// Topic to be written and built without a round of approval per chapter: docs/prompts/MathMode.md, Step M9). Every
// chapter is a number chapter: its pictures are drawn from its numbers, so the tests can count every picture again and
// check every question the generators make. Chapter 1.1.1 has its own generator (gen-count-lanterns.ts).
// Set 1 of each chapter (data/math/gk/<number>.json, written by tools/math/make-gk.mjs) is its generator with seed 1.
// Audit T2 (owner, 10 Dec 2026): the code is split by Topic in src/math/gk/ (shared.ts: what several Topics use);
// this file puts the chapters together and exports what other grades and the tests use, as before.
import type { GkChapter } from "./gk/shared";
import { CHAPTERS as T1 } from "./gk/t01";
import { CHAPTERS as T2 } from "./gk/t02";
import { CHAPTERS as T3 } from "./gk/t03";
import { CHAPTERS as T4 } from "./gk/t04";
import { CHAPTERS as T5 } from "./gk/t05";
import { CHAPTERS as T6 } from "./gk/t06";
import { CHAPTERS as T7 } from "./gk/t07";
import { CHAPTERS as T8 } from "./gk/t08";
import { CHAPTERS as T9 } from "./gk/t09";
import { CHAPTERS as T10 } from "./gk/t10";
import { CHAPTERS as T11 } from "./gk/t11";
import { CHAPTERS as T12 } from "./gk/t12";
import { CHAPTERS as T13 } from "./gk/t13";
import { CHAPTERS as T14 } from "./gk/t14";
import { CHAPTERS as T15 } from "./gk/t15";
import { polish } from "./grammar";

export type { Rnd, Noun, GkChapter } from "./gk/shared";
export { make, four, pick, int, two, shuffled, many, of, cap, isAre, ex, card, seedOf, CUBES, count, whichPic, W as numberWord, seeded, WORD, W, NOUN, slug, voiced } from "./gk/shared";
export { has, oneTrue, howManyMore, numSentences, MATCH, HOWMANY, COUNT2, TRUE1 } from "./gk/t02";
export { partOf, pairMakes, ten, fillTen, emptyBoxes, someOf, TENF } from "./gk/t03";
export type { Opt } from "./gk/t05";
export { pickOne } from "./gk/t05";
export type { Story } from "./gk/t06";
export { six, LV, lp, THINGS4, NAMES, STORY_THINGS, STORY_PICS, onFrom, addQ, sumBlank, addendBlank, sentencePick, wayPick, wordsToSentence, addToStory, putTogetherStory, storyQ, storySentence, trainStory, modelPick, takeApart, train2, sumPic, ADD, SENT, STORY, PARTS, exAdd } from "./gk/t06";
export { sk, MINUS, countBack, subQ, diffBlank, partBlank, wholeBlank, sentencePickSub, waySub, wordsToSub, takeFromStory, takeApartStory, storySub, storySentenceSub, trainStorySub, modelPickSub, awayPic, trainOff, SUB, SUBSENT, CROSS, STORY7, APART, exSub } from "./gk/t07";
export { related, TEN, FACTS } from "./gk/t08";
export { three, whichTwo, threeStory, five, anyOrder, sameSum, twoFacts, thinkAdd } from "./gk/t15";

export const GK: GkChapter[] = polish([...T1, ...T2, ...T3, ...T4, ...T5, ...T6, ...T7, ...T8, ...T9, ...T10, ...T11, ...T12, ...T13, ...T14, ...T15]);
