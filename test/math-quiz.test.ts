// Math mode (M2–M3): the course file, the sample chapter's math, and the quiz rules (docs/prompts/MathMode.md §4).
import { describe, expect, it } from "vitest";
import { COURSE, hasUnits, inUnits, loadChapter, questionsFor, type Chapter } from "../src/math/course";
import { Quiz } from "../src/math/quiz";

/** Works out an option like "250,000", "6 × 10²", "10³" or "10 × 3". */
const value = (s: string): number => s.split("×").map((f) => {
  const t = f.trim().replace(/,/g, "");
  const m = /^10([²³⁴⁵⁶⁷⁸⁹])$/.exec(t);
  return m ? 10 ** "⁰¹²³⁴⁵⁶⁷⁸⁹".indexOf(m[1]) : Number(t);
}).reduce((a, b) => a * b, 1);

const entry = COURSE.find((e) => e.id === "g5-1.1.3")!;
const ch = loadChapter(entry)!;

describe("course", () => {
  it("is in course order with unique ids carrying the grade", () => {
    // Kindergarten (owner's lists, M9), Kindergarten first: Topic 1, 33 chapters from 1.1.1 to 1.10.2; Topic 2, 14 chapters from 2.1.1 to 2.5.4; Topic 3, 31 from 3.1.1 to 3.8.2; Topic 4, 13 from 4.1.1 to 4.5.5; Topic 5, 9 from 5.1.1 to 5.4.1; Topic 6, 23 from 6.1.1 to 6.8.4; Topic 7, 22 from 7.1.1 to 7.7.3; Topic 8, 26 from 8.1.1 to 8.10.3; Topic 9, 23 from 9.1.1 to 9.7.2; Topic 10, 11 from 10.1.1 to 10.7.1; Topic 11, 15 from 11.1.1 to 11.5.1; Topic 12, 26 from 12.1.1 to 12.7.5; Topic 13, 11 from 13.1.1 to 13.7.1; Topic 14, 11 from 14.1.1 to 14.6.5; Topic 15, 22 from 15.1.1 to 15.10.1
    for (const [t, n, first, last] of [["1", 33, "1.1.1", "1.10.2"], ["2", 14, "2.1.1", "2.5.4"], ["3", 31, "3.1.1", "3.8.2"], ["4", 13, "4.1.1", "4.5.5"], ["5", 9, "5.1.1", "5.4.1"], ["6", 23, "6.1.1", "6.8.4"], ["7", 22, "7.1.1", "7.7.3"], ["8", 26, "8.1.1", "8.10.3"], ["9", 23, "9.1.1", "9.7.2"], ["10", 11, "10.1.1", "10.7.1"], ["11", 15, "11.1.1", "11.5.1"], ["12", 26, "12.1.1", "12.7.5"], ["13", 11, "13.1.1", "13.7.1"], ["14", 11, "14.1.1", "14.6.5"], ["15", 22, "15.1.1", "15.10.1"]] as const) {
      const gk = COURSE.filter((e) => e.grade.id === "gk" && e.topic.number === t);
      expect([gk.length, gk[0].number, gk[gk.length - 1].number]).toEqual([n, first, last]);
    }
    // Grade 1 (owner's lists, M9): Topic 1, 37 chapters from 1.1.1 to 1.9.3; Topic 2, 23 from 2.1.1 to 2.9.3; Topic 3, 18 from 3.1.1 to 3.9.2; Topic 4, 19 from 4.1.1 to 4.9.4; Topic 5, 17 from 5.1.1 to 5.7.1; Topic 6, 8 from 6.1.1 to 6.5.1; Topic 7, 15 from 7.1.1 to 7.7.1; Topic 8, 13 from 8.1.1 to 8.7.1; Topic 9, 9 from 9.1.1 to 9.6.1; Topic 10, 24 from 10.1.1 to 10.9.1; Topic 11, 8 from 11.1.1 to 11.7.1; Topic 12, 7 from 12.1.1 to 12.4.1; Topic 13, 18 from 13.1.1 to 13.6.2; Topic 14, 25 from 14.1.1 to 14.9.2; Topic 15, 9 from 15.1.1 to 15.4.1; Topic 16, 25 from 16.1.1 to 16.10.2
    for (const [t, n, first, last] of [["1", 37, "1.1.1", "1.9.3"], ["2", 23, "2.1.1", "2.9.3"], ["3", 18, "3.1.1", "3.9.2"], ["4", 19, "4.1.1", "4.9.4"], ["5", 17, "5.1.1", "5.7.1"], ["6", 8, "6.1.1", "6.5.1"], ["7", 15, "7.1.1", "7.7.1"], ["8", 13, "8.1.1", "8.7.1"], ["9", 9, "9.1.1", "9.6.1"], ["10", 24, "10.1.1", "10.9.1"], ["11", 8, "11.1.1", "11.7.1"], ["12", 7, "12.1.1", "12.4.1"], ["13", 18, "13.1.1", "13.6.2"], ["14", 25, "14.1.1", "14.9.2"], ["15", 9, "15.1.1", "15.4.1"], ["16", 25, "16.1.1", "16.10.2"]] as const) {
      const g1 = COURSE.filter((e) => e.grade.id === "g1" && e.topic.number === t);
      expect([g1.length, g1[0].number, g1[g1.length - 1].number]).toEqual([n, first, last]);
    }
    // Grade 2 (owner's lists, M9): Topic 1, 40 chapters from 1.1.1 to 1.10.3; Topic 2, 13 from 2.1.1 to 2.5.1; Topic 3, 13 from 3.1.1 to 3.7.2; Topic 4, 17 from 4.1.1 to 4.9.3; Topic 5, 13 from 5.1.1 to 5.8.2; Topic 6, 15 from 6.1.1 to 6.7.1; Topic 7, 12 from 7.1.1 to 7.8.2; Topic 8, 22 from 8.1.1 to 8.8.2; Topic 9, 18 from 9.1.1 to 9.10.1; Topic 10, 12 from 10.1.1 to 10.7.2; Topic 11, 12 from 11.1.1 to 11.6.2; Topic 12, 17 from 12.1.1 to 12.9.1; Topic 13, 19 from 13.1.1 to 13.8.1; Topic 14, 10 from 14.1.1 to 14.5.1; Topic 15, 10 from 15.1.1 to 15.6.3; Topic 16, 19 from 16.1.1 to 16.10.2
    for (const [t, n, first, last] of [["1", 40, "1.1.1", "1.10.3"], ["2", 13, "2.1.1", "2.5.1"], ["3", 13, "3.1.1", "3.7.2"], ["4", 17, "4.1.1", "4.9.3"], ["5", 13, "5.1.1", "5.8.2"], ["6", 15, "6.1.1", "6.7.1"], ["7", 12, "7.1.1", "7.8.2"], ["8", 22, "8.1.1", "8.8.2"], ["9", 18, "9.1.1", "9.10.1"], ["10", 12, "10.1.1", "10.7.2"], ["11", 12, "11.1.1", "11.6.2"], ["12", 17, "12.1.1", "12.9.1"], ["13", 19, "13.1.1", "13.8.1"], ["14", 10, "14.1.1", "14.5.1"], ["15", 10, "15.1.1", "15.6.3"], ["16", 19, "16.1.1", "16.10.2"]] as const) {
      const g2 = COURSE.filter((e) => e.grade.id === "g2" && e.topic.number === t);
      expect([g2.length, g2[0].number, g2[g2.length - 1].number]).toEqual([n, first, last]);
    }
    // Grade 3 (owner's lists, M9): Topic 1, 24 chapters from 1.1.1 to 1.6.2; Topic 2, 12 from 2.1.1 to 2.6.1; Topic 3, 21
    // from 3.1.1 to 3.7.1; Topic 4, 29 from 4.1.1 to 4.9.1; Topic 5, 16 from 5.1.1 to 5.6.3; Topic 6, 18 from 6.1.1 to 6.7.2;
    // Topic 7, 9 from 7.1.1 to 7.5.1; Topic 8, 23 from 8.1.1 to 8.8.1; Topic 9, 27 from 9.1.1 to 9.7.3; Topic 10, 4 from
    // 10.1.1 to 10.4.1 (10.3.1 made for Lesson 10-3, which has no chapter); Topic 11, 6 from 11.1.1 to 11.4.1;
    // Topic 12, 21 from 12.1.1 to 12.8.2; Topic 13, 29 from 13.1.1 to 13.8.2; Topic 14, 18 from 14.1.1 to 14.9.1;
    // Topic 15, 13 from 15.1.1 to 15.4.1; Topic 16, 17 from 16.1.1 to 16.6.3;
    // Topic 17, 13 from 17.1.1 to 17.10.1
    for (const [t, n, first, last] of [["1", 24, "1.1.1", "1.6.2"], ["2", 12, "2.1.1", "2.6.1"], ["3", 21, "3.1.1", "3.7.1"], ["4", 29, "4.1.1", "4.9.1"], ["5", 16, "5.1.1", "5.6.3"], ["6", 18, "6.1.1", "6.7.2"], ["7", 9, "7.1.1", "7.5.1"], ["8", 23, "8.1.1", "8.8.1"], ["9", 27, "9.1.1", "9.7.3"], ["10", 4, "10.1.1", "10.4.1"], ["11", 6, "11.1.1", "11.4.1"], ["12", 21, "12.1.1", "12.8.2"], ["13", 29, "13.1.1", "13.8.2"], ["14", 18, "14.1.1", "14.9.1"], ["15", 13, "15.1.1", "15.4.1"], ["16", 17, "16.1.1", "16.6.3"], ["17", 13, "17.1.1", "17.10.1"]] as const) {
      const g3 = COURSE.filter((e) => e.grade.id === "g3" && e.topic.number === t);
      expect([g3.length, g3[0].number, g3[g3.length - 1].number]).toEqual([n, first, last]);
    }
    // Grade 4 (owner's lists, M9): Topic 1, 17 chapters from 1.1.1 to 1.5.2; Topic 2, 22 from 2.1.1 to 2.8.3; Topic 3, 19
    // from 3.1.1 to 3.8.1; Topic 4, 12 from 4.1.1 to 4.7.1; Topic 5, 22 from 5.1.1 to 5.10.1; Topic 6, 10 from 6.1.1 to 6.6.1; Topic 7, 6 from 7.1.1 to 7.5.1
    // Topic 8, 15 from 8.1.1 to 8.7.1; Topic 9, 23 from 9.1.1 to 9.10.3; Topic 10, 16 from 10.1.1 to 10.5.3;
    // Topic 11, 6 from 11.1.1 to 11.4.2; Topic 12, 17 from 12.1.1 to 12.6.2; Topic 13, 19 from 13.1.1 to 13.7.3;
    // Topic 14, 10 from 14.1.1 to 14.4.1; Topic 15, 12 from 15.1.1 to 15.6.1; Topic 16, 14 from 16.1.1 to 16.6.2;
    // Topic 17, 16 from 17.1.1 to 17.10.1
    for (const [t, n, first, last] of [["1", 17, "1.1.1", "1.5.2"], ["2", 22, "2.1.1", "2.8.3"], ["3", 19, "3.1.1", "3.8.1"], ["4", 12, "4.1.1", "4.7.1"], ["5", 22, "5.1.1", "5.10.1"], ["6", 10, "6.1.1", "6.6.1"], ["7", 6, "7.1.1", "7.5.1"], ["8", 15, "8.1.1", "8.7.1"], ["9", 23, "9.1.1", "9.10.3"], ["10", 16, "10.1.1", "10.5.3"], ["11", 6, "11.1.1", "11.4.2"], ["12", 17, "12.1.1", "12.6.2"], ["13", 19, "13.1.1", "13.7.3"], ["14", 10, "14.1.1", "14.4.1"], ["15", 12, "15.1.1", "15.6.1"], ["16", 14, "16.1.1", "16.6.2"], ["17", 16, "17.1.1", "17.10.1"]] as const) {
      const g4 = COURSE.filter((e) => e.grade.id === "g4" && e.topic.number === t);
      expect([g4.length, g4[0].number, g4[g4.length - 1].number]).toEqual([n, first, last]);
    }
    // Grade 5 (owner's lists, M9): Topic 1, 22 chapters from 1.1.1 to 1.7.1 (1.1.3 the owner-approved sample); Topic 2, 15 chapters; Topic 3, 17 chapters (3.6.1 created); Topic 4, 19 chapters; Topic 5, 15 chapters; Topic 6, 13 chapters; Topic 7, 22 chapters; Topic 8, 30 chapters; Topic 9, 13 chapters; Topic 10, 7 chapters; Topic 11, 9 chapters; Topic 12, 16 chapters; Topic 13, 10 chapters; Topic 14, 6 chapters; Topic 15, 7 chapters; Topic 16, 10 chapters; Topic 17, 25 chapters
    for (const [t, n, first, last] of [["1", 22, "1.1.1", "1.7.1"], ["2", 15, "2.1.1", "2.6.1"], ["3", 17, "3.1.1", "3.9.2"], ["4", 19, "4.1.1", "4.9.2"], ["5", 15, "5.1.1", "5.8.2"], ["6", 13, "6.1.1", "6.6.1"], ["7", 22, "7.1.1", "7.12.3"], ["8", 30, "8.1.1", "8.9.2"], ["9", 13, "9.1.1", "9.8.1"], ["10", 7, "10.1.1", "10.4.1"], ["11", 9, "11.1.1", "11.5.1"], ["12", 16, "12.1.1", "12.9.1"], ["13", 10, "13.1.1", "13.4.3"], ["14", 6, "14.1.1", "14.4.1"], ["15", 7, "15.1.1", "15.4.2"], ["16", 10, "16.1.1", "16.4.1"], ["17", 25, "17.1.1", "17.10.2"]] as const) {
      const g5 = COURSE.filter((e) => e.grade.id === "g5" && e.topic.number === t);
      expect([g5.length, g5[0].number, g5[g5.length - 1].number]).toEqual([n, first, last]);
    }
    // Grade 6 (owner's lists, M9): Topic 1, 27 chapters from 1.1.1 to 1.7.2; Topic 2, 23 chapters; Topic 3, 33 chapters; Topic 4, 31 chapters; Topic 5, 22 chapters; Topic 6, 16 chapters; Topic 7, 20 chapters; Topic 8, 18 chapters
    for (const [t, n, first, last] of [["1", 27, "1.1.1", "1.7.2"], ["2", 23, "2.1.1", "2.6.2"], ["3", 33, "3.1.1", "3.7.4"], ["4", 31, "4.1.1", "4.10.5"], ["5", 22, "5.1.1", "5.10.1"], ["6", 16, "6.1.1", "6.6.3"], ["7", 20, "7.1.1", "7.8.3"], ["8", 18, "8.1.1", "8.7.1"]] as const) {
      const g6 = COURSE.filter((e) => e.grade.id === "g6" && e.topic.number === t);
      expect([g6.length, g6[0].number, g6[g6.length - 1].number]).toEqual([n, first, last]);
    }
    // Grade 7 (owner's lists, M9): Topic 1, 39 chapters from 1.1.1 to 1.10.4; Topic 2, 19 from 2.1.1 to 2.6.1; Topic 3, 18 from 3.1.1 to 3.6.1; Topic 4, 17 from 4.1.1 to 4.8.1; Topic 5, 22 from 5.1.1 to 5.7.2; Topic 6, 9 from 6.1.1 to 6.4.1; Topic 7, 11 from 7.1.1 to 7.7.1; Topic 8, 19 from 8.1.1 to 8.9.3
    for (const [t, n, first, last] of [["1", 39, "1.1.1", "1.10.4"], ["2", 19, "2.1.1", "2.6.1"], ["3", 18, "3.1.1", "3.6.1"], ["4", 17, "4.1.1", "4.8.1"], ["5", 22, "5.1.1", "5.7.2"], ["6", 9, "6.1.1", "6.4.1"], ["7", 11, "7.1.1", "7.7.1"], ["8", 19, "8.1.1", "8.9.3"]] as const) {
      const g7 = COURSE.filter((e) => e.grade.id === "g7" && e.topic.number === t);
      expect([g7.length, g7[0].number, g7[g7.length - 1].number]).toEqual([n, first, last]);
    }
    // Grade 8 (owner's lists, M9): Topic 1, 30 chapters from 1.1.1 to 1.10.4; Topic 2, 31 from 2.1.1 to 2.9.6; Topic 3, 20 from 3.1.1 to 3.6.1; Topic 4, 10 from 4.1.1 to 4.5.1; Topic 5, 11 from 5.1.1 to 5.4.4; Topic 6, 28 from 6.1.1 to 6.10.2; Topic 7, 7 from 7.1.1 to 7.4.2; Topic 8, 6 from 8.1.1 to 8.4.1
    for (const [t, n, first, last] of [["1", 30, "1.1.1", "1.10.4"], ["2", 31, "2.1.1", "2.9.6"], ["3", 20, "3.1.1", "3.6.1"], ["4", 10, "4.1.1", "4.5.1"], ["5", 11, "5.1.1", "5.4.4"], ["6", 28, "6.1.1", "6.10.2"], ["7", 7, "7.1.1", "7.4.2"], ["8", 6, "8.1.1", "8.4.1"]] as const) {
      const g8 = COURSE.filter((e) => e.grade.id === "g8" && e.topic.number === t);
      expect([g8.length, g8[0].number, g8[g8.length - 1].number]).toEqual([n, first, last]);
    }
    // Algebra 1 (owner's lists, M9): Topic 1, 31 chapters from 1.1.1 to 1.7.4; Topic 2, 15 from 2.1.1 to 2.4.2; Topic 3, 22 from 3.1.1 to 3.6.3; Topic 4, 19 from 4.1.1 to 4.5.2; Topic 5, 10 from 5.1.1 to 5.4.2; Topic 6, 23 from 6.1.1 to 6.5.1; Topic 7, 18 from 7.1.1 to 7.7.2; Topic 8, 14 from 8.1.1 to 8.5.4; Topic 9, 17 from 9.1.1 to 9.7.2; Topic 10, 16 from 10.1.1 to 10.7.3; Topic 11, 11 from 11.1.1 to 11.5.1
    for (const [t, n, first, last] of [["1", 31, "1.1.1", "1.7.4"], ["2", 15, "2.1.1", "2.4.2"], ["3", 22, "3.1.1", "3.6.3"], ["4", 19, "4.1.1", "4.5.2"], ["5", 10, "5.1.1", "5.4.2"], ["6", 23, "6.1.1", "6.5.1"], ["7", 18, "7.1.1", "7.7.2"], ["8", 14, "8.1.1", "8.5.4"], ["9", 17, "9.1.1", "9.7.2"], ["10", 16, "10.1.1", "10.7.3"], ["11", 11, "11.1.1", "11.5.1"]] as const) {
      const a1 = COURSE.filter((e) => e.grade.id === "alg1" && e.topic.number === t);
      expect([a1.length, a1[0].number, a1[a1.length - 1].number]).toEqual([n, first, last]);
    }
    expect(COURSE.map((e) => e.grade.id).filter((g, i, a) => a.indexOf(g) === i)).toEqual(["gk", "g1", "g2", "g3", "g4", "g5", "g6", "g7", "g8", "alg1"]);
    expect(COURSE[0].grade.id).toBe("gk");
    expect(new Set(COURSE.map((e) => e.id)).size).toBe(COURSE.length);
    for (const e of COURSE) expect(e.id).toBe(`${e.grade.id}-${e.number}`);
  });
  it("chapter 1.1.3 has 2 easy, 2 medium, 2 hard questions worth 20 points", () => {
    expect(ch.id).toBe(entry.id);
    const q = ch.sets[0].questions;
    expect(q.map((x) => `${x.level}:${x.points}`).sort()).toEqual(["easy:1", "easy:1", "hard:6", "hard:6", "medium:3", "medium:3"]);
  });
  it("every question has 4 different options and exactly one right", () => {
    for (const q of ch.sets[0].questions) {
      const opts = [q.answer, ...q.wrong.map((w) => w.option)];
      expect(new Set(opts).size).toBe(4);
      expect(q.wrong.every((w) => w.text.length > 0) && q.right.length > 0).toBe(true);
    }
  });
  it("the math of 1.1.3 is right", () => {
    const [e1, e2, m1, m2, h1, h2] = ch.sets[0].questions;
    expect(value("7 × 100")).toBe(value(e1.answer));
    expect(value("6 × 10²")).toBe(value(e2.answer));
    expect(value("250 × 1,000")).toBe(value(m1.answer));
    expect(38 * value(m2.answer)).toBe(38_000);
    for (const w of m2.wrong) expect(38 * value(w.option)).not.toBe(38_000);
    expect(24 * value("10³")).toBe(value(h1.answer));
    for (const w of [e1, e2, m1, h1].flatMap((q) => q.wrong.map((w) => [q, w] as const)))
      expect(value(w[1].option)).not.toBe(value(w[0].answer));
    const all = [h2.answer, ...h2.wrong.map((w) => w.option)].map(value);
    expect(Math.max(...all)).toBe(value(h2.answer));
    expect(new Set(all).size).toBe(4);
  });
});

describe("units setting (owner, 11 Dec 2026)", () => {
  const q = (option: string) => [{ level: "easy", points: 1, question: option, answer: option, wrong: [] }] as unknown as Chapter["sets"][0]["questions"];
  const both: Chapter = { ...ch, id: "test-units", intro: [{ heading: "M", text: "cm" }], sets: [{ questions: q("5 cm") }], us: { intro: [{ heading: "U", text: "in" }], sets: [{ questions: q("5 in") }] } };
  it("serves the Metric version, or the US version with its own introduction and questions", () => {
    expect(hasUnits(both)).toBe(true);
    expect(hasUnits(ch)).toBe(false);
    expect(inUnits(both, "metric")).toBe(both);
    const us = inUnits(both, "us");
    expect([us.intro[0].heading, questionsFor(us)[0].answer, us.sys, us.us]).toEqual(["U", "5 in", "us", undefined]);
    expect(questionsFor(inUnits(both, "metric"))[0].answer).toBe("5 cm");
  });
  it("leaves a chapter without units as it is in both systems", () => {
    expect(inUnits(ch, "us")).toBe(ch);
  });
});

describe("quiz rules", () => {
  it("takes an answer at once: no wait (owner, 16 Dec 2026)", () => {
    const q = new Quiz(ch, ch.sets[0].questions);
    q.ask(0);
    expect(q.answer(q.slots[0].q.wrong[0].option)).toBe("wrong");
    q.ask(1);
    expect(q.answer(q.slots[1].q.answer)).toBe("right");
  });

  it("counts points and is done only when all 6 are answered, right or wrong", () => {
    const q = new Quiz(ch, ch.sets[0].questions);
    expect(q.total).toBe(20);
    q.slots.forEach((s, i) => {
      expect(q.done).toBe(false);
      q.ask(i);
      q.answer(i % 2 ? s.q.wrong[0].option : s.q.answer);
    });
    expect(q.done).toBe(true);
    expect(q.rightCount).toBe(3);
    expect(q.points).toBe(q.slots.filter((_, i) => i % 2 === 0).reduce((a, s) => a + s.q.points, 0));
    expect(() => q.ask(0)).toThrow();
  });

  it("shuffles the 4 options, keeping all of them", () => {
    const q = new Quiz(ch, ch.sets[0].questions, () => 0);
    for (const s of q.slots) expect([...s.options].sort()).toEqual([s.q.answer, ...s.q.wrong.map((w) => w.option)].sort());
  });
});
