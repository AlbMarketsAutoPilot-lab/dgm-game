// Math mode M3b: the question generator of chapter g5-1.1.3 (owner-approved types and ranges, 29 Nov 2026). With set 1's
// numbers it gives back the approved set 1 word for word; thousands of generated quizzes are checked: 4 different
// options, exactly one right, the math worked out here independently.
import { describe, expect, it } from "vitest";
import { COURSE, loadChapter, questionsFor } from "../src/math/course";
import { easy1, easy2, hard1, hard2, medium1, medium2, powerOfTenQuiz } from "../src/math/gen-power-of-ten";

const ch = loadChapter(COURSE.find((e) => e.id === "g5-1.1.3")!)!;

/** "250,000", "6 × 10²", "10³", "10 × 3" → its value. */
const value = (s: string): number => s.split("×").map((f) => {
  const t = f.trim().replace(/,/g, "");
  const m = /^10([⁰¹²³⁴⁵⁶⁷⁸⁹])$/.exec(t);
  return m ? 10 ** "⁰¹²³⁴⁵⁶⁷⁸⁹".indexOf(m[1]) : Number(t);
}).reduce((a, b) => a * b, 1);

/** A seeded random (mulberry32), so a failure can be repeated. */
const seeded = (seed: number) => () => {
  seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

/** Every sum written inside a text ("38 × 30 = 1,140", "10² = 10 × 10 = 100") is worked out again: all its sides equal. */
const EXPR = "(?:[\\d,]*\\d|10[⁰¹²³⁴⁵⁶⁷⁸⁹])(?: × (?:[\\d,]*\\d|10[⁰¹²³⁴⁵⁶⁷⁸⁹]))*";
const SUMS = new RegExp(`${EXPR}(?: = ${EXPR})+`, "g");
const checkSums = (text: string): number => {
  let n = 0;
  for (const m of text.matchAll(SUMS)) {
    const sides = m[0].split(" = ").map(value);
    for (const v of sides) expect(v, text).toBe(sides[0]);
    n++;
  }
  return n;
};

/** Every question the generator can ever make, with the same ranges as powerOfTenQuiz. */
function* everyQuestion() {
  const noZero = (n: number) => !String(n).includes("0");
  for (let a = 2; a <= 9; a++) for (const k of [2, 3]) { yield easy1(a, k); yield easy2(a, k); }
  for (let n = 20; n <= 990; n += 10) if (n % 100 !== 0 && n !== 340) yield medium1(n);
  for (let n = 12; n <= 98; n++) if (noZero(n) && String(n)[0] !== String(n)[1] && n !== 34) for (const k of [2, 3, 4]) yield medium2(n, k);
  for (let n = 12; n <= 99; n++) if (noZero(n) && n !== 34) for (const k of [2, 3]) yield hard1(n, k);
  for (const a of [6, 7, 8]) for (let m = 1; m <= 9; m++) for (let p = 1; p <= 9; p++) for (let q = 1; q <= 9; q++)
    if (p !== q) for (const h of [true, false]) yield hard2(a, m, p, q, h);
}

describe("g5-1.1.3 generator", () => {
  it("gives back the approved set 1 word for word with its numbers", () => {
    expect([easy1(7, 2), easy2(6, 2), medium1(250), medium2(38, 3), hard1(24, 3), hard2(8, 2, 1, 5, true)]).toEqual(ch.sets[0].questions);
  });

  it("is what a quiz on 1.1.3 uses", () => {
    expect(questionsFor(ch, seeded(7))).toEqual(powerOfTenQuiz(seeded(7)));
  });

  it("every possible question: 4 different options, one right, and every sum in its texts right", () => {
    let qs = 0, sums = 0;
    for (const q of everyQuestion()) {
      qs++;
      const opts = [q.answer, ...q.wrong.map((w) => w.option)];
      expect(new Set(opts).size).toBe(4);
      for (const t of [q.question, q.right, ...q.wrong.map((w) => w.text)]) sums += checkSums(t);
    }
    expect(qs).toBeGreaterThan(4000);
    expect(sums).toBeGreaterThan(10000);
  });

  it("makes right questions every time (5,000 quizzes)", () => {
    const rnd = seeded(2026);
    for (let n = 0; n < 5000; n++) {
      const qs = powerOfTenQuiz(rnd);
      expect(qs.map((q) => `${q.level}:${q.points}`)).toEqual(["easy:1", "easy:1", "medium:3", "medium:3", "hard:6", "hard:6"]);
      expect(qs[0].question.match(/\d+/)![0]).not.toBe(qs[1].question.match(/\d+/)![0]);
      for (const q of qs) {
        const opts = [q.answer, ...q.wrong.map((w) => w.option)];
        expect(new Set(opts).size).toBe(4);
        expect(q.wrong.every((w) => w.text.length > 10) && q.right.startsWith(q.answer)).toBe(true);
        // never the introduction's example (34 × 10³)
        expect(/\b34\b/.test(q.question)).toBe(false);
        let m: RegExpExecArray | null;
        if ((m = /^What is (.+)\?$/.exec(q.question))) {
          const v = value(m[1]);
          expect(opts.filter((o) => value(o) === v)).toEqual([q.answer]);
        } else if ((m = /^Which power of ten is missing\? (\d+) × ___ = ([\d,]+)$/.exec(q.question))) {
          const [a, r] = [Number(m[1]), value(m[2])];
          expect(opts.filter((o) => a * value(o) === r)).toEqual([q.answer]);
        } else if ((m = /^Lantern makers pack (\d+) paper lanterns in each crate\. The festival orders (\S+) crates\./.exec(q.question))) {
          const v = Number(m[1]) * value(m[2]);
          expect(opts.filter((o) => value(o) === v)).toEqual([q.answer]);
        } else {
          expect(q.question).toBe("Which of these is the greatest?");
          const vals = opts.map(value), max = Math.max(...vals);
          expect(new Set(vals).size).toBe(4);
          expect(value(q.answer)).toBe(max);
          // never the biggest exponent nor the biggest starting number
          expect(q.answer).not.toMatch(/10⁴|× 10$/);
          for (const w of q.wrong) expect(w.text).toContain(`less than ${q.right.split(" = ")[1].split(".")[0]}`);
        }
      }
    }
  });
});
