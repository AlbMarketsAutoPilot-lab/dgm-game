// Math mode M9, Grade 8 (docs/prompts/MathMode.md, Step M9; session card docs/prompts/MathMode_M9_G8.md): every Grade 8
// chapter has its file, set 1 is its generator with seed 1, and thousands of quizzes per chapter have 4 different
// options with one right answer, worked out again here from the question's words and picture (one check file per
// Topic in test/g8/).
import { appendFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { COURSE, loadChapter, questionsFor, type Question } from "../src/math/course";
import { seeded } from "../src/math/gk";
import { G6 } from "../src/math/g6";
import { G7 } from "../src/math/g7";
import { G8 } from "../src/math/g8";
import { climbs, kindOf, kindsOfGrade, LEVELS, questionKind, repeatsBelow } from "./math-check";
import { checkT1 } from "./g8/check01";
import { checkT2 } from "./g8/check02";
import { checkT3 } from "./g8/check03";
import { checkT4 } from "./g8/check04";
import { checkT5 } from "./g8/check05";
import { checkT6 } from "./g8/check06";
import { checkT7 } from "./g8/check07";
import { checkT8 } from "./g8/check08";

/** numbers compared without commas, no-break spaces as spaces */
const dc = (t: string) => t.replace(/\u00a0/g, " ").replace(/(\d),(?=\d{3})/g, "$1");
const esc = (e: string) => e.replace(/[+]/g, "\\+");
const inText = (e: string, t: string) => new RegExp(`(?:^|[^\\d.])${esc(e)}(?![\\d.]\\d)`).test(t);
const atStart = (e: string, t: string) => new RegExp(`^${esc(e)}(?![\\d.]\\d)`).test(t);
const plain = (q: Question): Question => ({ ...q, question: dc(q.question), answer: dc(q.answer), right: dc(q.right), wrong: q.wrong.map((w) => ({ ...w, option: dc(w.option) })) });

function checkG8(q: Question, id: string): boolean {
  if (id.startsWith("g8-1.")) { const t1 = checkT1(q, id); expect(t1, `a Topic 1 question this test does not know: ${q.question}`).not.toBeNull(); return t1!; }
  if (id.startsWith("g8-2.")) { const t2 = checkT2(q, id); expect(t2, `a Topic 2 question this test does not know: ${q.question}`).not.toBeNull(); return t2!; }
  if (id.startsWith("g8-3.")) { const t3 = checkT3(q, id); expect(t3, `a Topic 3 question this test does not know: ${q.question}`).not.toBeNull(); return t3!; }
  if (id.startsWith("g8-4.")) { const t4 = checkT4(q, id); expect(t4, `a Topic 4 question this test does not know: ${q.question}`).not.toBeNull(); return t4!; }
  if (id.startsWith("g8-5.")) { const t5 = checkT5(q, id); expect(t5, `a Topic 5 question this test does not know: ${q.question}`).not.toBeNull(); return t5!; }
  if (id.startsWith("g8-6.")) { const t6 = checkT6(q, id); expect(t6, `a Topic 6 question this test does not know: ${q.question}`).not.toBeNull(); return t6!; }
  if (id.startsWith("g8-7.")) { const t7 = checkT7(q, id); expect(t7, `a Topic 7 question this test does not know: ${q.question}`).not.toBeNull(); return t7!; }
  if (id.startsWith("g8-8.")) { const t8 = checkT8(q, id); expect(t8, `a Topic 8 question this test does not know: ${q.question}`).not.toBeNull(); return t8!; }
  return false;
}

/** The heavy check runs on the newest Grade 8 Topic only; G8_TOPIC=<n> another, or several Topics or
 * Lessons at once ("5.1,5.2": the comparison with Grades 6 and 7, over a minute, is built once), MATH_ALL=1 every chapter. */
const NEWEST = String(Math.max(...G8.map((c) => Number(c.id.slice(3).split(".")[0]))));
const TOPIC = process.env.MATH_ALL ? "" : (process.env.G8_TOPIC ?? NEWEST);
// a chapter with Metric and US units is checked in both systems: its US version as "<id>/us"
const PARTS = TOPIC.split(",").map((t) => `g8-${t.trim()}${t.trim() ? "." : ""}`);
// a part that matches no chapter would pass without checking anything
for (const p of PARTS) if (!G8.some((c) => c.id.startsWith(p))) throw new Error(`G8_TOPIC: no chapter starts with ${p}`);
const CHECKED = G8.filter((c) => PARTS.some((p) => c.id.startsWith(p)))
  .flatMap((c) => (c.us ? [c, { ...c, id: `${c.id}/us`, intro: c.us.intro, quiz: c.us.quiz }] : [c]));
/** The units of each system: a question (with its options, corrections and picture) uses one system only. */
const METRIC_U = /\b(\d+ (mm|cm|m|km|mL|L|g|kg)|(square |sq )?(millimeters?|centimeters?|meters?|kilometers?|milliliters?|liters?|grams?|kilograms?))\b/;
const US_U = /\b(\d+ (in\.|ft|yd|mi|oz|lb|qt|gal|cups?|yards?|miles?|ounces?|pounds?|quarts?|gallons?)|(square |sq )?(inch|inches|foot|feet|yards|miles|ounces|pounds|quarts|gallons))\b/;
const RUNS = Number(process.env.G8_RUNS ?? 2000);

const kinds = (g: typeof G7) => kindsOfGrade(g.map((c) => ({ quiz: (r: () => number) => c.quiz(r).map(plain) })), seeded);

describe("Grade 8 chapters", () => {
  it("every chapter has its file, set 1 is its generator with seed 1, and introductions are short", () => {
    const g8 = COURSE.filter((e) => e.grade.id === "g8");
    expect(g8.map((e) => e.id)).toEqual(G8.map((c) => c.id));
    for (const c of G8) {
      const e = g8.find((x) => x.id === c.id)!, ch = loadChapter(e)!;
      expect(ch.sets[0].questions, c.id).toEqual(c.quiz(seeded(1)));
      expect(ch.intro).toEqual(c.intro);
      expect(!!ch.us, c.id).toBe(!!c.us);
      if (c.us) { expect(ch.us!.sets[0].questions, c.id).toEqual(c.us.quiz(seeded(1))); expect(ch.us!.intro).toEqual(c.us.intro); }
      if (c.us) { expect(US_U.exec(JSON.stringify(c.intro))?.[0], c.id).toBeUndefined(); expect(METRIC_U.exec(JSON.stringify(c.us.intro))?.[0], `${c.id}/us`).toBeUndefined(); }
      expect(questionsFor(ch, seeded(9))).toEqual(c.quiz(seeded(9)));
      expect(c.intro.map((p) => p.heading + p.text).join("").length, c.id).toBeLessThan(880);
    }
  });

  it("thousands of quizzes per chapter: 4 different answers, one right (worked out again), no voice", () => {
    const below = kinds(G7), g6 = kinds(G6), repeats = new Set<string>(), rules = new Set<string>();
    for (const [k, v] of g6) { if (!below.has(k)) below.set(k, new Set()); for (const x of v) below.get(k)!.add(x); }
    for (const c of CHECKED) {
      const all: Question[][] = [];
      const rnd = seeded(2026);
      // the introduction never answers a question: no worked sum, difference, product or quotient written in it is in a
      // question or an answer, and no worked result in bold is an answer (numbers compared without commas)
      const text = dc(c.intro.map((p) => p.text).join(" "));
      // (a number in scientific notation, 5.2 × 10⁶, is no worked product; if it is in bold, it is no answer either)
      const exprs = [...text.matchAll(/(\d+(?:\.\d+)?) ([+−×÷]) (\d+(?:\.\d+)?)(?![\d⁻⁰¹²³⁴⁵⁶⁷⁸⁹])/g)].map((x) => x[0]);
      const bolds = [...text.matchAll(/\*\*(.+?)\*\*/g)].map((x) => x[1]);
      for (let k = 0; k < RUNS; k++) {
        const qs = c.quiz(rnd), pq = qs.map(plain);
        expect(qs.map((q) => `${q.level}:${q.points}`), c.id).toEqual(LEVELS);
        expect(new Set(qs.map((q) => JSON.stringify([q.question, q.answer]))).size, c.id).toBe(6);
        // pedagogical rules: mixed practice (two kinds at least), nothing Grade 7 or Grade 6 asks with the same numbers
        if (new Set(pq.map(questionKind)).size < 2) rules.add(`${c.id}: one kind of question only`);
        if (all.length < 300) all.push(pq);
        for (const q of pq) if (repeatsBelow(q, below, 10)) repeats.add(`${c.id}: ${kindOf(q.question)}`);
        for (const q of qs) {
          expect([q.say, q.speak], q.question).toEqual([undefined, undefined]);
          expect(new Set([q.answer, ...q.wrong.map((w) => w.option)]).size, q.question).toBe(4);
          expect(q.right.startsWith(q.answer), q.right).toBe(true);
          for (const w of q.wrong) { expect(w.text.length, q.question).toBeGreaterThan(15); expect(w.text[0], w.text).toBe(w.text[0].toUpperCase()); }
          for (const o of [q.answer, ...q.wrong.map((w) => w.option)]) expect(/(^|[^\d])-\d/.test(o), `${q.question}: ${o}`).toBe(false);
          // every whole number past 999 in a question, an option or a correction is written with commas
          for (const t of [q.question, q.right, ...q.wrong.flatMap((w) => [w.option, w.text])]) expect(/(^|[^\d.])\d{4}/.test(t), `no comma: ${t}`).toBe(false);
          expect(checkG8(q, c.id), `a Grade 8 question this test does not know: ${q.question}`).toBe(true);
          if (c.id.endsWith("/us") || G8.find((x) => x.id === c.id)?.us) {
            const all = JSON.stringify(q), other = c.id.endsWith("/us") ? METRIC_U : US_U;
            expect(other.exec(all)?.[0], `${c.id}: the other system's unit in ${q.question}`).toBeUndefined();
          }
          for (const e of exprs) expect(inText(e, dc(q.question)) || atStart(e, dc(q.answer)), `${c.id}: the introduction's ${e} in ${q.question}`).toBe(false);
          for (const b of bolds) expect(dc(q.answer), `${c.id}: the introduction's result ${b} is an answer`).not.toBe(b);
        }
      }
      if (!climbs(all)) rules.add(`${c.id}: the hard questions do not climb above the easy ones`);
    }
    const found = [...repeats];
    if (process.env.RULES_LOG && (rules.size || found.length)) appendFileSync(process.env.RULES_LOG, [...rules, ...found].join("\n") + "\n");
    expect([...rules, ...found].slice(0, 80), "pedagogical rules broken").toEqual([]);
  }, 1_200_000);
});
