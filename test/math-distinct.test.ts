// Math mode, every grade (owner, 30 Dec 2026): the 4 answers of a question always show 4 different numbers: never two of
// equal value, never the same digits with and without the small line (src/math/distinct.ts).
import { appendFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { COURSE, inUnits, loadChapter, loadGrades, makerOf } from "../src/math/course";
import { clash, distinct } from "../src/math/distinct";
import { sound } from "../src/math/safe";
import { seeded } from "../src/math/seeded";

const L = "\u0305", RUNS = Number(process.env.DISTINCT_RUNS ?? 25), FROM = Number(process.env.DISTINCT_FROM ?? 1);
const GRADES = (process.env.DISTINCT_GRADE ?? "gk,g1,g2,g3,g4,g5,g6,g7,g8,alg1").split(",");

describe("the 4 answers show 4 different numbers", () => {
  it("knows which answers clash", () => {
    const same: [string, string][] = [["1/2", "2/4"], ["2 ÷ 1/4", "8"], ["1 1/2", "3/2"], ["4.3 × 10¹⁰", "43 × 10⁹"], ["1/625", "25⁻²"], ["0.5", "0.50"], ["8 + 2", "9 + 1"], ["−44/7", "−6 2/7"], ["100 cm", "1 m"],
      ["2 feet", "24 inches"], ["50%", "0.5"], ["75¢", "$0.75"], ["2x + 4 = 6", "x = 1"], ["9/12 and 10/12", "18/24 and 20/24"], ["3m²(m + 3)(m − 3)", "3m²(m² − 9)"], ["√16", "4"], ["−√4", "∛(−8)"],
      [`0.3${L}7${L}8${L}`, "0.378"], [`0.37${L}8${L}`, `0.3${L}7${L}8${L}`], [`0.3${L}`, "1/3"], [`3.9${L}6${L}`, "131/33"], ["1/2 cup", "2/4 cup"], ["1,000 × 3", "3,000"]];
    for (const [a, b] of same) expect(clash(a, b), `${a} | ${b}`).toBe(true);
    const other: [string, string][] = [["2 ÷ 1/4", "2 ÷ 4"], ["9,000,000,000", "9,000,000,001"], ["y = 2x", "y = 2x + 4"], ["x ÷ 1/2 = 9", "1/3 x = 6"], ["7 above", "7 below"], ["x² = 9", "x = 3"], ["3 + 5 = 8", "4 + 4 = 8"], ["f(x) + 2", "f(x + 2)"],
      ["28 < 82", "82 > 28"], ["1 m", "1 L"], ["10x", "10y"], ["x > 3", "x < 3"], ["−3", "3"], ["1/3", "0.33"], ["2 dimes, by 5¢", "3 nickels, by 5¢"], ["x + 1", "x + 1/2"]];
    for (const [a, b] of other) expect(clash(a, b), `${a} | ${b}`).toBe(false);
  });
  it.each(GRADES)("%s: every chapter", async (g) => {
    const es = COURSE.filter((e) => e.grade.id === g), bad = new Map<string, { n: number; ex: string }>();
    await loadGrades(es);
    for (const e of es) {
      const ch = loadChapter(e)!;
      for (const c of ch.us ? [inUnits(ch, "metric"), inUnits(ch, "us")] : [ch])
        for (let k = FROM; k < FROM + RUNS; k++) makerOf(c)!(seeded(k)).forEach((q, i, quiz) => {
          const o = [q.answer, ...q.wrong.map((w) => w.option)];
          if ((q.optionPics || distinct(o)) && (i || sound(quiz))) return; // the makers themselves: the safety check of a new quiz (safe.ts) must never be needed
          const id = `${e.id} question ${i + 1}`, b = bad.get(id) ?? { n: 0, ex: `${q.question} → ${o.join(" ; ")}` };
          b.n++; bad.set(id, b);
        });
    }
    const list = [...bad].map(([id, b]) => `${id} (${b.n}×): ${b.ex}`);
    if (process.env.DISTINCT_OUT) appendFileSync(process.env.DISTINCT_OUT, list.map((x) => x.replaceAll("\n", " / ") + "\n").join(""));
    expect(list).toEqual([]);
  }, 600_000);
});
