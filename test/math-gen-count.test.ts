// Math mode M9: the question generator of chapter gk-1.1.1 "Count lanterns - up to 3" (owner-approved texts and pictures,
// 30 Nov 2026). With set 1's lanterns it gives back the approved set 1 word for word; every question it can ever make is
// checked here: the answers 1–4, exactly one right (the lanterns of the asked colour, counted here again from the picture),
// and every correction true of the picture it is shown with.
import { describe, expect, it } from "vitest";
import { COURSE, loadChapter, questionsFor, type Question } from "../src/math/course";
import { byColour, COLOURS, countLanternsQuiz, easy, hardRows, mediumRows } from "../src/math/gen-count-lanterns";
import type { LanternColour } from "../src/render/art-count";

const ch = loadChapter(COURSE.find((e) => e.id === "gk-1.1.1")!)!;

const seeded = (seed: number) => () => {
  seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

/** Every order of a list (its different arrangements). */
const orders = <T>(a: T[]): T[][] => a.length <= 1 ? [a] : [...new Map(a.flatMap((x, i) => orders([...a.slice(0, i), ...a.slice(i + 1)]).map((r) => [x, ...r])).map((r) => [r.join(), r])).values()];
/** Every row of n lanterns from these colours. */
const rowsOf = (n: number, cs: LanternColour[]): LanternColour[][] => n === 0 ? [[]] : rowsOf(n - 1, cs).flatMap((r) => cs.map((c) => [...r, c]));

/** Every question the generator can make: easy, medium and hard, with every picture its ranges allow. */
function* everyQuestion(): Generator<[Question, LanternColour | null]> {
  for (const c of COLOURS) for (const n of [1, 2, 3]) yield [easy(c, n), null];
  for (const t of COLOURS) for (const o of COLOURS) if (o !== t) for (let r = 1; r <= 3; r++)
    for (const row of orders([...Array(r).fill(t), ...Array(4 - r).fill(o)])) yield [byColour(t, [row]), t];
  for (const t of COLOURS) for (const top of [1, 2, 3]) for (const a of rowsOf(top, COLOURS)) for (const b of rowsOf(4 - top, COLOURS)) {
    const r = [...a, ...b].filter((c) => c === t).length;
    if (r >= 2 && r <= 3 && a.includes(t) && b.includes(t)) yield [byColour(t, [a, b]), t];
  }
}

/** Checks one question against its own picture, counting the lanterns again. */
function check(q: Question, target: LanternColour | null): void {
  const rows = q.pic!.kind === "strings" ? q.pic!.rows : [];
  const all = rows.flat(), want = target ? all.filter((c) => c === target).length : all.length;
  const opts = [q.answer, ...q.wrong.map((w) => w.option)];
  expect(opts.slice().sort()).toEqual(["1", "2", "3", "4"]);
  expect(opts.filter((o) => Number(o) === want)).toEqual([q.answer]);
  expect(q.say).toBe(target ? `q-${target}-lanterns` : "q-lanterns");
  expect(q.question).toBe(target ? `How many ${target} lanterns are there?` : "How many lanterns are there?");
  const words = ["one", "two", "three"].slice(0, want).join(", ");
  expect(q.right).toContain(`${want}. Point to each ${target ? target + " " : ""}lantern`);
  expect(q.right).toContain(`count: ${words}. There ${want === 1 ? "is" : "are"} ${want} ${target ? target + " " : ""}lantern${want === 1 ? "" : "s"}.`);
  for (const w of q.wrong) {
    const o = Number(w.option), t = w.text, m = /^You counted the (red|yellow|green) lanterns?\./.exec(t);
    // every correction says something true of this picture and this option
    if (t.startsWith("You counted all the lanterns.")) expect(o).toBe(all.length);
    else if (m) { expect(m[1]).not.toBe(target); expect(all.filter((c) => c === m[1]).length).toBe(o); expect(t.includes("lanterns.")).toBe(o > 1); }
    else if (t.startsWith("You counted only the top string.")) expect(rows[0].filter((c) => c === target).length).toBe(o);
    else if (t.startsWith("You counted only the bottom string.")) expect(rows[1].filter((c) => c === target).length).toBe(o);
    else if (/^You missed an? /.test(t) || t.startsWith(`You missed a ${target} lantern.`)) expect(want - o).toBe(1);
    else if (t.startsWith("You missed some")) expect(want - o).toBeGreaterThan(1);
    else if (t.startsWith("You counted a lantern twice.")) { expect(target).toBeNull(); expect(o - want).toBe(1); }
    else if (t.startsWith("You counted more lanterns than there are.")) { expect(target).toBeNull(); expect(o - want).toBeGreaterThan(1); }
    else if (t.startsWith("You counted a lantern that is not")) { expect(o - want).toBe(1); expect(all.length - want).toBeGreaterThanOrEqual(1); }
    else if (t.startsWith("You counted lanterns that are not")) { expect(o - want).toBeGreaterThan(1); expect(all.length - want).toBeGreaterThanOrEqual(o - want); }
    else throw new Error(`unknown correction: ${t}`);
  }
}

describe("gk-1.1.1 generator", () => {
  it("gives back the approved set 1 word for word with its lanterns", () => {
    expect([
      easy("red", 2), easy("yellow", 3),
      byColour("red", [["yellow", "red", "yellow", "yellow"]]), byColour("green", [["green", "green", "red", "green"]]),
      byColour("red", [["red", "green"], ["yellow", "red"]]), byColour("yellow", [["yellow", "yellow"], ["green", "yellow"]]),
    ]).toEqual(ch.sets[0].questions);
  });

  it("is what a quiz on 1.1.1 uses", () => {
    expect(questionsFor(ch, seeded(5))).toEqual(countLanternsQuiz(seeded(5)));
  });

  it("every possible question: the answers 1 to 4, one right, every correction true", () => {
    let n = 0;
    for (const [q, t] of everyQuestion()) { check(q, t); n++; }
    expect(n).toBeGreaterThan(200);
  });

  it("makes right quizzes every time (5,000 quizzes)", () => {
    const rnd = seeded(2026);
    for (let k = 0; k < 5000; k++) {
      const qs = countLanternsQuiz(rnd);
      expect(qs.map((q) => `${q.level}:${q.points}`)).toEqual(["easy:1", "easy:1", "medium:3", "medium:3", "hard:6", "hard:6"]);
      expect(qs[0].answer).not.toBe(qs[1].answer);
      expect(qs[2].question).not.toBe(qs[3].question);
      expect(qs[4].question).not.toBe(qs[5].question);
      qs.forEach((q, i) => check(q, i < 2 ? null : (/How many (\w+) lanterns/.exec(q.question)![1] as LanternColour)));
      for (const q of qs.slice(2)) expect(q.pic!.kind === "strings" && q.pic!.rows.flat().length).toBe(4);
    }
    expect(mediumRows(seeded(1), "red")[0]).toHaveLength(4);
    expect(hardRows(seeded(1), "red")).toHaveLength(2);
  });
});
