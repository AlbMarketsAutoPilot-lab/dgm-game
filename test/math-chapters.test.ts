// Math mode: every chapter file (data/math/<grade>/<number>.json) in the format of Step M2: its course entry, an
// introduction, 6 questions (2 easy 1 point, 2 medium 3 points, 2 hard 6 points), 4 different answers with exactly one
// right, a correction for each wrong one and the "Right answer:" line; every voice clip it names exists (M9).
import { existsSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { COURSE, loadChapter } from "../src/math/course";

const clip = (name: string) => existsSync(new URL(`../src/assets/voice/${name}.mp3`, import.meta.url));
const withFiles = COURSE.filter((e) => e.file);

describe("chapter files", () => {
  it("are listed in the course with their own id and number", () => {
    expect(withFiles.map((e) => e.id)).toContain("gk-1.1.1");
    for (const e of withFiles) {
      const ch = loadChapter(e)!;
      expect(ch, e.id).toBeTruthy();
      expect([ch.id, ch.number, ch.name]).toEqual([e.id, e.number, e.name]);
      expect(e.file).toBe(`${e.grade.id}/${e.number}.json`);
    }
  });

  it("each has an introduction and sets of 6 questions with 4 different answers, one right", () => {
    for (const e of withFiles) {
      const ch = loadChapter(e)!;
      expect(ch.intro.length).toBeGreaterThan(0);
      if (ch.say) expect(clip(ch.say), ch.say).toBe(true);
      expect(ch.kind === "words" ? ch.sets.length : 1).toBe(ch.kind === "words" ? 5 : 1); // words: 5 blocks (Content safety)
      for (const s of ch.sets) {
        expect(s.questions.map((q) => `${q.level}:${q.points}`)).toEqual(["easy:1", "easy:1", "medium:3", "medium:3", "hard:6", "hard:6"]);
        for (const q of s.questions) {
          const opts = [q.answer, ...q.wrong.map((w) => w.option)];
          expect(new Set(opts).size, q.question).toBe(4);
          expect(q.wrong.every((w) => w.text.trim().length > 10)).toBe(true);
          expect(q.right.startsWith(q.answer)).toBe(true);
          if (q.say) expect(clip(q.say), q.say).toBe(true);
        }
      }
    }
  });
});
