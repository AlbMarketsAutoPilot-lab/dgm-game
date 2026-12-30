// Math audit P1 (owner, 10 Dec 2026): in Grades 1 and 2 the right number is as often the smallest, the second, the third
// or the biggest of a question's 4 number options, so a child cannot win by guessing "not the smallest, not the biggest".
// Questions whose answer is the place itself ("Which number is the greatest?") and "which"/"could" questions, which keep
// their own mistakes, are part of the count; the bounds allow them.
import { describe, expect, it } from "vitest";
import { G1 } from "../src/math/g1";
import { G2 } from "../src/math/g2";
import { G3 } from "../src/math/g3";
import { G4 } from "../src/math/g4";
import { G5 } from "../src/math/g5";
import { G6 } from "../src/math/g6";
import { G7 } from "../src/math/g7";
import { G8 } from "../src/math/g8";
import { ALG1 } from "../src/math/alg1";
import { seeded } from "../src/math/gk";

describe("where the right number stands among the 4", () => {
  for (const [grade, list] of [["Grade 1", G1], ["Grade 2", G2], ["Grade 3", G3], ["Grade 4", G4], ["Grade 5", G5], ["Grade 6", G6], ["Grade 7", G7], ["Grade 8", G8], ["Algebra 1", ALG1]] as const) {
    it(`${grade}: each of the 4 places holds the right number in 20% to 30% of number questions`, () => {
      const place = [0, 0, 0, 0];
      // a grade with few chapters yet gets more seeds, so that it has enough number questions
      // (Grades 5 to 8 and Algebra 1 ask mostly decimals and fractions: their seeds go on until it has enough whole-number questions)
      const seeds = Math.max(5, Math.ceil(1200 / list.length));
      for (let s = 1; s <= seeds || (place.reduce((a, b) => a + b, 0) <= 3000 && s <= 400); s++) for (const c of list) for (const q of c.quiz(seeded(s))) {
        // Grades 4 to 8 and Algebra 1 write numbers past 999 with commas (345,678): read without them; Grades 7 and 8 and Algebra 1 have negative integers, too (−45)
        const o = [q.answer, ...q.wrong.map((w) => w.option)].map((x) => (/^−?\d{1,3}(,\d{3})+$/.test(x) ? x.replace(/,/g, "") : x)).map((x) => (["Grade 7", "Grade 8", "Algebra 1"].includes(grade) ? x.replace("−", "-") : x));
        if (o.every((x) => /^-?\d+$/.test(x))) place[o.map(Number).sort((a, b) => a - b).indexOf(Number(o[0]))]++;
      }
      const all = place.reduce((a, b) => a + b, 0), share = place.map((p) => Math.round((1000 * p) / all) / 10);
      expect(all).toBeGreaterThan(3000);
      for (const p of share) expect(p, `places: ${share.join("% / ")}%`).toBeGreaterThanOrEqual(20);
      for (const p of share) expect(p, `places: ${share.join("% / ")}%`).toBeLessThanOrEqual(30);
    }, 300_000);
  }
});
