// Math mode M5: the quiz joined to the game (docs/prompts/MathMode.md §4 and the owner's decisions of 29 Nov 2026).
import { describe, expect, it } from "vitest";
import { COURSE, questionsFor, type Chapter, type ChapterEntry } from "../src/math/course";
import { afterQuiz, offerFor } from "../src/math/play";
import type { MathPerson } from "../src/math/progress";

const person = (age: number, done: Record<string, string> = {}): MathPerson => ({ nick: "Tiger", age, done, block: {}, gifts: [], gift: null });
const SAMPLE = "g5-1.1.3";
const ids = (l: ChapterEntry[]) => l.map((e) => e.id);
const sample = COURSE.find((e) => e.id === SAMPLE)!;
/** A course of one lesson after another (only the sample chapter has its questions). */
const course = (n: number): ChapterEntry[] => Array.from({ length: n }, (_, i) =>
  i === 2 ? sample : { ...sample, id: `g5-1.${1 + Math.floor(i / 4)}.${1 + (i % 4)}`, number: `x${i}`, file: undefined });

describe("the chapters a quiz offers", () => {
  it("the next 4 not yet done, in course order (MathMode.md §4: after 1.1.2, 1.1.1, 1.1.3, 1.1.4 and 1.2.1)", () => {
    const c = course(8);
    expect(ids(offerFor(person(10), c))).toEqual(ids(c.slice(0, 4)));
    expect(ids(offerFor(person(10, { [c[1].id]: "101101" }), c))).toEqual([c[0].id, c[2].id, c[3].id, c[4].id]);
  });
  it("a 10-year-old starts at Grade 5; the sample chapter is among the first 4", () => {
    expect(ids(offerFor(person(10)))).toEqual(["g5-1.1.1", "g5-1.1.2", "g5-1.1.3", "g5-1.1.4"]);
  });
  it("whoever has done every chapter is offered the 4 with the fewest points, in course order", () => {
    const c = course(8), all = Object.fromEntries(c.map((e, i) => [e.id, i % 2 ? "111111" : "100000"]));
    expect(ids(offerFor(person(10, all), c))).toEqual([0, 2, 4, 6].map((i) => c[i].id));
  });
  it("each age starts at its own grade", () => {
    // Grade 5 Topic 1 has its questions (M9): after the sample chapter, the next 4 not yet done
    expect(ids(offerFor(person(10, { [SAMPLE]: "111111" })))).toEqual(["g5-1.1.1", "g5-1.1.2", "g5-1.1.4", "g5-1.2.1"]);
    expect(ids(offerFor(person(12)))).toEqual(["g7-1.1.1", "g7-1.1.2", "g7-1.1.3", "g7-1.1.4"]); // Grade 7 has its questions
    // 13 starts with Grade 8, 14 and older have Grade 8 and Algebra 1 side by side: 2 chapters of each
    expect(ids(offerFor(person(13)))).toEqual(["g8-1.1.1", "g8-1.1.2", "g8-1.2.1", "g8-1.2.2"]);
    for (const age of [14, 40]) expect(ids(offerFor(person(age)))).toEqual(["g8-1.1.1", "g8-1.1.2", "alg1-1.1.1", "alg1-1.1.2"]);
  });
});

describe("14 and older: Grade 8 and Algebra 1 together (owner, 23 Dec 2026)", () => {
  const ch = (grade: string, n: number): ChapterEntry => ({ ...sample, id: `${grade}-1.1.${n}`, number: `1.1.${n}`, grade: { id: grade, name: "" } });
  const c = ["g7", "g8", "alg1"].flatMap((g) => [1, 2, 3, 4, 5].map((n) => ch(g, n)));
  const done = (...l: string[]) => Object.fromEntries(l.map((id) => [id, "101101"]));
  const offer = (age: number, ...l: string[]) => ids(offerFor(person(age, done(...l)), c)).map((id) => id.replace("-1.1.", "."));
  const g8 = (n: number) => `g8-1.1.${n}`, a1 = (n: number) => `alg1-1.1.${n}`;
  it("the next 2 of each", () => {
    expect(offer(14)).toEqual(["g8.1", "g8.2", "alg1.1", "alg1.2"]);
    expect(offer(14, g8(1), a1(2), a1(1))).toEqual(["g8.2", "g8.3", "alg1.3", "alg1.4"]);
  });
  it("when one has fewer than 2 left, the other fills up the 4", () => {
    expect(offer(14, g8(1), g8(2), g8(3), g8(4))).toEqual(["g8.5", "alg1.1", "alg1.2", "alg1.3"]);
    expect(offer(14, ...[1, 2, 3, 4, 5].map(a1))).toEqual(["g8.1", "g8.2", "g8.3", "g8.4"]);
    expect(offer(14, ...[1, 2, 3, 4, 5].map(g8))).toEqual(["alg1.1", "alg1.2", "alg1.3", "alg1.4"]);
    expect(offer(14, ...[1, 2, 3, 4].map(g8), ...[1, 2, 3, 4].map(a1))).toEqual(["g8.5", "alg1.5"]);
  });
  it("13 starts with Grade 8 and goes up in order", () => {
    expect(offer(13)).toEqual(["g8.1", "g8.2", "g8.3", "g8.4"]);
    expect(offer(13, g8(1), g8(2), g8(3))).toEqual(["g8.4", "g8.5", "alg1.1", "alg1.2"]);
  });
});

describe("what a quiz keeps", () => {
  const played = (done: boolean, right: (boolean | null)[]) => ({ chapter: SAMPLE, done, right });
  it("a finished quiz: right or wrong per question, in the chapter's order", () => {
    const p = afterQuiz(person(10), played(true, [true, false, true, true, false, true]), "number");
    expect(p.done).toEqual({ [SAMPLE]: "101101" });
    expect(p.block).toEqual({});
  });
  it("the best result counts (owner, 30 Nov 2026): a better retry replaces it, a worse or equal one does not", () => {
    const was = person(10, { [SAMPLE]: "101101" }); // 13 points
    expect(afterQuiz(was, played(true, [true, true, true, true, true, true]), "number").done).toEqual({ [SAMPLE]: "111111" });
    expect(afterQuiz(was, played(true, [true, false, false, false, false, false]), "number").done).toEqual({ [SAMPLE]: "101101" });
    expect(afterQuiz(was, played(true, [false, true, true, true, false, true]), "number").done).toEqual({ [SAMPLE]: "101101" }); // 13 too
  });
  it("a quiz dismissed before its 6th answer keeps nothing", () => {
    const p = person(10);
    expect(afterQuiz(p, played(false, [true, false, true, null, null, null]), "number")).toBe(p);
    expect(afterQuiz(p, played(true, [true, false, true, null, true, true]), "number")).toBe(p);
  });
  it("a word or idea chapter moves on to its next block (after 5, block 1)", () => {
    const six = [true, true, true, true, true, true];
    const a = afterQuiz(person(10), { chapter: "g5-99.1.1", done: true, right: six }, "words");
    expect(a.block).toEqual({ "g5-99.1.1": 2 });
    const b = afterQuiz({ ...person(10), block: { "g5-99.1.1": 5 } }, { chapter: "g5-99.1.1", done: true, right: six }, "words");
    expect(b.block).toEqual({ "g5-99.1.1": 1 });
  });
  it("a word or idea chapter gives the questions of the nickname's block", () => {
    const q = (n: number) => [{ level: "easy" as const, points: 1, question: `block ${n}`, answer: "a", wrong: [], right: "" }];
    const ch: Chapter = { id: "g5-99.1.1", number: "99.1.1", name: "", kind: "words", intro: [], sets: [1, 2, 3, 4, 5].map((n) => ({ questions: q(n) })) };
    expect(questionsFor(ch, Math.random, 3)[0].question).toBe("block 3");
    expect(questionsFor(ch, Math.random, 5)[0].question).toBe("block 5");
  });
});
