// Math mode M9: every Kindergarten chapter of src/math/gk.ts. Set 1 in its file is the generator with seed 1; thousands
// of quizzes per chapter are checked (test/math-check.ts): 2 easy, 2 medium, 2 hard; 4 different answers, exactly one
// right, worked out again from the question and its pictures; every correction fits its option; every question's voice
// clip exists. VOICE_LIST=<file> also writes the list of clips for tools/voice/make-voice.py.
import { writeFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { COURSE, loadChapter, questionsFor } from "../src/math/course";
import { GK, seeded } from "../src/math/gk";
import { countLanternsQuiz } from "../src/math/gen-count-lanterns";
import { check, climbs, clip, kindOf, LEVELS, questionKind } from "./math-check";


/** Chapters whose levels climb only in their answers, which the check above cannot see (read in their generators, 2 Dec 2026). */
const CLIMB_BY_ANSWERS: Record<string, string> = {
  "gk-12.5.2": "easy: the four solid shapes only; medium: a long box and a pyramid among them; hard: a flat look-alike (a circle for a sphere)",
};

describe("Kindergarten chapters", () => {
  it("every chapter of Topic 1 has its file, and set 1 is its generator with seed 1", () => {
    const gk = COURSE.filter((e) => e.grade.id === "gk");
    expect(gk.every((e) => e.file)).toBe(true);
    for (const c of GK) {
      const ch = loadChapter(COURSE.find((e) => e.id === c.id)!)!;
      expect(ch.sets[0].questions, c.id).toEqual(c.quiz(seeded(1)));
      expect(ch.intro).toEqual(c.intro);
      expect(questionsFor(ch, seeded(9))).toEqual(c.quiz(seeded(9)));
    }
  });

  // Kindergarten is finished: its heavy check runs only with MATH_ALL=1 (before a merge) or VOICE_LIST (owner, 2 Dec 2026:
  // check only the new Topics)
  it.runIf(!!process.env.MATH_ALL || !!process.env.VOICE_LIST)("thousands of quizzes per chapter: 4 different answers, one right (worked out again), clips for every question", () => {
    const says = new Map<string, string>();
    const rules = new Set<string>();
    for (const c of [...GK, { id: "gk-1.1.1", quiz: countLanternsQuiz, intro: [] as { text: string }[] }]) {
      const rnd = seeded(2026), all: ReturnType<typeof c.quiz>[] = [];
      // pedagogical rules (docs/prompts/MathMode.md): the introduction never answers; mixed kinds; the levels climb
      const exprs = [...(c.intro ?? []).map((p) => p.text).join(" ").matchAll(/(\d+) ([+−]) (\d+)/g)].map((x) => x[0]);
      for (let k = 0; k < (process.env.VOICE_LIST ? 20000 : 2000); k++) { // the voice list: a wider sample, so no rare question goes without its clip
        const qs = c.quiz(rnd);
        expect(qs.map((q) => `${q.level}:${q.points}`), c.id).toEqual(LEVELS);
        if (all.length < 300) all.push(qs);
        if (new Set(qs.map(questionKind)).size < 2) rules.add(`${c.id}: one kind of question only`);
        for (const q of qs) for (const e of exprs) if (q.question.includes(e) || q.answer.startsWith(e)) rules.add(`${c.id}: the introduction's ${e} answers ${kindOf(q.question)}`);
        for (const q of qs) {
          check(q);
          if (q.say) says.set(q.say, q.speak ?? q.question);
        }
      }
      if (!climbs(all) && !(c.id in CLIMB_BY_ANSWERS)) rules.add(`${c.id}: the hard questions do not climb above the easy ones`);
    }
    if (process.env.RULES_LOG) writeFileSync(process.env.RULES_LOG, [...rules].join("\n"));
    expect([...rules].slice(0, 80), "pedagogical rules broken").toEqual([]);
    if (process.env.VOICE_LIST) writeFileSync(process.env.VOICE_LIST, JSON.stringify(Object.fromEntries(says), null, 1));
    const missingClips = [...says.keys()].filter((s) => !clip(s));
    expect(missingClips).toEqual([]);
  }, 1_200_000);
});
