// Math mode: the safety check of every new quiz, explanations without a doubled sentence, and quizzes without the written
// set 1, as in the published game (owner, 30 Dec 2026).
import { describe, expect, it } from "vitest";
import { COURSE, inUnits, loadChapter, questionsFor, type Question } from "../src/math/course";
import { once } from "../src/math/grammar";
import { safeQuiz, sound } from "../src/math/safe";
import { seeded } from "../src/math/seeded";

const question = (n: number, wrong = [n + 1, n + 2, n + 3].map(String)): Question => ({ level: "easy", points: 1, question: `${n}?`, answer: String(n), right: "Yes.", wrong: wrong.map((option) => ({ option, text: "No." })) });
const good = () => [1, 2, 3, 4, 5, 6].map((n) => question(n));

describe("safety check", () => {
  it("finds every fault a program can see", () => {
    expect(sound(good())).toBe(true);
    expect(sound(good().slice(1))).toBe(false);
    for (const bad of [["1", "2", "3"], ["2", "2", "3"], ["1/1", "2", "3"], ["2", "4/2", "3"], ["2", "3"], ["", "2", "3"], ["NaN", "2", "3"], ["undefined", "2", "3"]]) expect(sound([question(1, bad), ...good().slice(1)]), bad.join()).toBe(false);
    expect(sound([{ ...question(1), right: "It is undefined more." }, ...good().slice(1)])).toBe(false);
  });
  it("makes a faulty quiz again, whatever went wrong", () => {
    let k = 0;
    const quiz = safeQuiz((rnd) => {
      k++;
      if (k === 1) throw new Error("a fault");
      if (k === 2) return [question(1, ["1", "2", "3"]), ...good().slice(1)];
      if (k === 3) for (;;) rnd();
      return good();
    }, seeded(5));
    expect(k).toBe(4);
    expect(quiz).toEqual(good());
  });
  it("takes the tested numbers when no try works", () => {
    const first = seeded(1)();
    expect(safeQuiz((rnd) => { if (rnd() !== first) throw new Error("a fault"); return good(); }, seeded(9))).toEqual(good());
  });
});

describe("explanations", () => {
  it("say no sentence twice", () => {
    expect(once("At x = 0, the value is 7. At x = 0, the value is 7. So c is 7.")).toBe("At x = 0, the value is 7. So c is 7.");
    expect(once("4/5 < 5/6. With 30: 24/30 and 25/30. 4/5 < 5/6.")).toBe("4/5 < 5/6. With 30: 24/30 and 25/30.");
    for (const s of ["7:15 a.m. is earlier. 7:15 a.m. comes first.", "Add 3: 5. Add 3: 8.", "One line.\nOne line."]) expect(once(s)).toBe(s);
  });
});

it("every chapter makes a sound quiz without its written questions, and set 1's numbers are sound", () => {
  for (const e of COURSE) {
    const { sets: _, ...rest } = loadChapter(e)!, us = rest.us && { intro: rest.us.intro };
    const ch = { ...rest, ...(us ? { us } : {}) } as unknown as NonNullable<ReturnType<typeof loadChapter>>;
    for (const c of us ? [ch, inUnits(ch, "us")] : [ch]) expect(sound(questionsFor(c, seeded(1))), e.id).toBe(true);
  }
}, 120_000);
