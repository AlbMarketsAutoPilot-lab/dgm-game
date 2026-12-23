// The Records (M6, owner 29 Nov 2026): points per nickname and the lantern rating (5 lanterns, 20% each, half = 10%,
// rounded to the nearest half lantern).
import { describe, expect, it } from "vitest";
import fs from "node:fs";
import { COURSE } from "../src/math/course";
import { CHAPTER_TOTAL, GRADE_NAMES, LEVELS, chapterPoints, chapterState, gradeLine, gradeOf, halvesLit, scoreOf } from "../src/math/records";
import type { ChapterEntry } from "../src/math/course";
import { GRADES } from "../src/math/progress";
import type { MathPerson } from "../src/math/progress";
import { lanternLabel } from "../src/ui/lantern-row";

const person = (done: Record<string, string>): MathPerson => ({ nick: "Tiger", age: 10, done, block: {}, gifts: [], gift: null });

describe("the Records", () => {
  it("a chapter's points: easy 1, medium 3, hard 6, 20 in all", () => {
    expect(CHAPTER_TOTAL).toBe(20);
    expect(chapterPoints("111111")).toBe(20);
    expect(chapterPoints("101101")).toBe(13);
    expect(chapterPoints("000000")).toBe(0);
  });
  it("every chapter file keeps its questions in the order 2 easy, 2 medium, 2 hard", () => {
    for (const e of COURSE.filter((c) => c.file)) {
      const ch = JSON.parse(fs.readFileSync(new URL(`../data/math/${e.file}`, import.meta.url), "utf8"));
      for (const s of ch.sets) expect(s.questions.map((q: { level: string }) => q.level)).toEqual(LEVELS);
    }
  });
  it("lanterns: 20% each, a half lantern 10%, rounded to the nearest half", () => {
    expect([0, 1, 2, 6, 13, 14, 19, 20].map((p) => halvesLit(p, 20))).toEqual([0, 1, 1, 3, 7, 7, 10, 10]);
    expect(halvesLit(0, 0)).toBe(0);
    expect(halvesLit(42, 60)).toBe(7); // 70% = 3½
  });
  it("the label for screen readers", () => {
    expect([0, 1, 7, 10].map(lanternLabel)).toEqual(["0 of 5 lanterns lit", "½ of 5 lanterns lit", "3½ of 5 lanterns lit", "5 of 5 lanterns lit"]);
  });
  it("a nickname's score: the chapters done in course order; none done, no lantern", () => {
    const s = scoreOf(person({ "g5-1.1.3": "101101", "g5-1.1.1": "111111", "g9-9.9.9": "111111" }));
    expect(s.chapters.map((c) => c.entry.id)).toEqual(["g5-1.1.1", "g5-1.1.3"]);
    expect([s.points, s.total, s.percent, s.halves]).toEqual([33, 40, 83, 8]);
    expect(scoreOf(person({ "g5-1.1.1": "111101", "g5-1.1.2": "110111", "g5-1.1.3": "101101" }))).toMatchObject({ points: 44, total: 60, percent: 73, halves: 7 });
    expect(scoreOf(person({}))).toMatchObject({ points: 0, total: 0, percent: 0, halves: 0, chapters: [] });
  });
  it("a nickname's grade: the first grade of its course not all done (or with no chapters yet), never a lower one", () => {
    const g5 = COURSE.filter((e) => e.grade.id === "g5");
    expect(gradeOf({ ...person({}), age: 10 })).toBe("g5");
    expect(gradeOf({ ...person({ "g5-1.1.3": "111111" }), age: 10 })).toBe("g5");
    expect(gradeOf({ ...person(Object.fromEntries(g5.map((e) => [e.id, "101010"]))), age: 10 })).toBe("g6");
    expect(gradeOf({ ...person({}), age: 14 })).toBe("g8"); // Grade 8 first, Algebra 1 when it is all done
    expect(gradeOf({ ...person({}), age: 5 })).toBe("gk");
    expect(gradeOf({ ...person({ "g5-1.1.3": "111111" }), age: 13 })).toBe("g8"); // a lower grade's chapter: never back
    expect(GRADES.every((g) => GRADE_NAMES[g])).toBe(true);
    expect([10, 13, 14].map((age) => gradeLine({ ...person({}), age }))).toEqual(["Grade 5", "Grade 8", "Grade 8 and Algebra 1"]);
  });
  it("Quizzes page: done chapters, the next 4, and lower grades are open; the rest is locked", () => {
    const g5 = COURSE.find((e) => e.id === "g5-1.1.1")!;
    const ch = (grade: string, n: number): ChapterEntry => ({ ...g5, id: `${grade}-1.1.${n}`, number: `1.1.${n}`, grade: { id: grade, name: "" } });
    const course = [ch("g4", 1), ...[1, 2, 3, 4, 5, 6].map((n) => ch("g5", n)), ch("g6", 1)];
    const tiger = { ...person({ "g5-1.1.2": "111111" }), age: 10 };
    expect(course.map((e) => chapterState(tiger, e, course))).toEqual(["open", "open", "done", "open", "open", "open", "locked", "locked"]);
    const grown = { ...person({}), age: 14 }; // every grade is open, Grade 8 and Algebra 1 too
    expect(course.map((e) => chapterState(grown, e, course))).toEqual(["open", "open", "open", "open", "open", "open", "open", "open"]);
    const high = ["g8", "alg1"].flatMap((g) => [1, 2, 3, 4, 5].map((n) => ch(g, n)));
    expect(high.every((e) => chapterState(grown, e, high) === "open")).toBe(true);
    expect(high.map((e) => chapterState({ ...person({}), age: 13 }, e, high) === "open")).toEqual([true, true, true, true, ...Array(6).fill(false)]);
  });
});
