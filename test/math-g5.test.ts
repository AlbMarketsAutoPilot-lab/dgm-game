// Math mode M9, Grade 5 (docs/prompts/MathMode.md, Step M9; session card docs/prompts/MathMode_M9_G5.md): every Grade 5
// chapter has its file, set 1 is its generator with seed 1, and thousands of quizzes per chapter have 4 different
// options with one right answer, worked out again here from the question's words and picture (one check file per
// Topic in test/g5/). Chapter 1.1.3 is the owner-approved sample (test/math-quiz.test.ts): it is not in G5.
import { appendFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { COURSE, loadChapter, questionsFor, type Question } from "../src/math/course";
import { seeded } from "../src/math/gk";
import { G3 } from "../src/math/g3";
import { G4 } from "../src/math/g4";
import { G5 } from "../src/math/g5";
import { climbs, kindOf, kindsOfGrade, LEVELS, questionKind, repeatsBelow } from "./math-check";
import { checkT1 } from "./g5/check01";
import { checkT2 } from "./g5/check02";
import { checkT3 } from "./g5/check03";
import { checkT4 } from "./g5/check04";
import { checkT5 } from "./g5/check05";
import { checkT6 } from "./g5/check06";
import { checkT7 } from "./g5/check07";
import { checkT8 } from "./g5/check08";
import { checkT9 } from "./g5/check09";
import { checkT10 } from "./g5/check10";
import { checkT11 } from "./g5/check11";
import { checkT12 } from "./g5/check12";
import { checkT13 } from "./g5/check13";
import { checkT14 } from "./g5/check14";
import { checkT15 } from "./g5/check15";
import { checkT16 } from "./g5/check16";
import { checkT17 } from "./g5/check17";

/** numbers compared without commas, no-break spaces as spaces */
const dc = (t: string) => t.replace(/\u00a0/g, " ").replace(/(\d),(?=\d{3})/g, "$1");
const esc = (e: string) => e.replace(/[+]/g, "\\+");
const inText = (e: string, t: string) => new RegExp(`(?:^|[^\\d.])${esc(e)}(?![\\d.]\\d)`).test(t);
const atStart = (e: string, t: string) => new RegExp(`^${esc(e)}(?![\\d.]\\d)`).test(t);
const plain = (q: Question): Question => ({ ...q, question: dc(q.question), answer: dc(q.answer), right: dc(q.right), wrong: q.wrong.map((w) => ({ ...w, option: dc(w.option) })) });

function checkG5(q: Question, id: string): boolean {
  if (id.startsWith("g5-1.")) { const t1 = checkT1(q); expect(t1, `a Topic 1 question this test does not know: ${q.question}`).not.toBeNull(); return t1!; }
  if (id.startsWith("g5-2.")) { const t2 = checkT2(q); expect(t2, `a Topic 2 question this test does not know: ${q.question}`).not.toBeNull(); return t2!; }
  if (id.startsWith("g5-3.")) { const t3 = checkT3(q); expect(t3, `a Topic 3 question this test does not know: ${q.question}`).not.toBeNull(); return t3!; }
  if (id.startsWith("g5-4.")) { const t4 = checkT4(q); expect(t4, `a Topic 4 question this test does not know: ${q.question}`).not.toBeNull(); return t4!; }
  if (id.startsWith("g5-5.")) { const t5 = checkT5(q); expect(t5, `a Topic 5 question this test does not know: ${q.question}`).not.toBeNull(); return t5!; }
  if (id.startsWith("g5-6.")) { const t6 = checkT6(q); expect(t6, `a Topic 6 question this test does not know: ${q.question}`).not.toBeNull(); return t6!; }
  if (id.startsWith("g5-7.")) { const t7 = checkT7(q); expect(t7, `a Topic 7 question this test does not know: ${q.question}`).not.toBeNull(); return t7!; }
  if (id.startsWith("g5-8.")) { const t8 = checkT8(q); expect(t8, `a Topic 8 question this test does not know: ${q.question}`).not.toBeNull(); return t8!; }
  if (id.startsWith("g5-9.")) { const t9 = checkT9(q); expect(t9, `a Topic 9 question this test does not know: ${q.question}`).not.toBeNull(); return t9!; }
  if (id.startsWith("g5-10.")) { const t10 = checkT10(q); expect(t10, `a Topic 10 question this test does not know: ${q.question}`).not.toBeNull(); return t10!; }
  if (id.startsWith("g5-11.")) { const t11 = checkT11(q); expect(t11, `a Topic 11 question this test does not know: ${q.question}`).not.toBeNull(); return t11!; }
  if (id.startsWith("g5-12.")) { const t12 = checkT12(q); expect(t12, `a Topic 12 question this test does not know: ${q.question}`).not.toBeNull(); return t12!; }
  if (id.startsWith("g5-13.")) { const t13 = checkT13(q); expect(t13, `a Topic 13 question this test does not know: ${q.question}`).not.toBeNull(); return t13!; }
  if (id.startsWith("g5-14.")) { const t14 = checkT14(q); expect(t14, `a Topic 14 question this test does not know: ${q.question}`).not.toBeNull(); return t14!; }
  if (id.startsWith("g5-15.")) { const t15 = checkT15(q); expect(t15, `a Topic 15 question this test does not know: ${q.question}`).not.toBeNull(); return t15!; }
  if (id.startsWith("g5-16.")) { const t16 = checkT16(q); expect(t16, `a Topic 16 question this test does not know: ${q.question}`).not.toBeNull(); return t16!; }
  if (id.startsWith("g5-17.")) { const t17 = checkT17(q); expect(t17, `a Topic 17 question this test does not know: ${q.question}`).not.toBeNull(); return t17!; }
  return false;
}

/** The heavy check runs on the newest Grade 5 Topic only; G5_TOPIC=<n> another, MATH_ALL=1 every chapter. */
const NEWEST = String(Math.max(...G5.map((c) => Number(c.id.slice(3).split(".")[0]))));
const TOPIC = process.env.MATH_ALL ? "" : (process.env.G5_TOPIC ?? NEWEST);
// a chapter with Metric and US units is checked in both systems: its US version as "<id>/us"
const CHECKED = G5.filter((c) => c.id.startsWith(`g5-${TOPIC}${TOPIC ? "." : ""}`))
  .flatMap((c) => (c.us ? [c, { ...c, id: `${c.id}/us`, intro: c.us.intro, quiz: c.us.quiz }] : [c]));
/** The units of each system: a question (with its options, corrections and picture) uses one system only. */
const METRIC_U = /\b(\d+ (mm|cm|m|km|mL|L|g|kg)|(square |sq )?(millimeters?|centimeters?|meters?|kilometers?|milliliters?|liters?|grams?|kilograms?))\b/;
const US_U = /\b(\d+ (in\.|ft|yd|mi|oz|lb|qt|gal|cups?|yards?|miles?|ounces?|pounds?|quarts?|gallons?)|(square |sq )?(inch|inches|foot|feet|yards|miles|ounces|pounds|quarts|gallons))\b/;
const RUNS = Number(process.env.G5_RUNS ?? 2000);

describe("Grade 5 chapters", () => {
  it("every chapter has its file, set 1 is its generator with seed 1, and introductions are short", () => {
    const g5 = COURSE.filter((e) => e.grade.id === "g5" && e.id !== "g5-1.1.3");
    expect(g5.map((e) => e.id)).toEqual(G5.map((c) => c.id));
    expect(G5.map((c) => c.id)).not.toContain("g5-1.1.3");
    for (const c of G5) {
      const e = g5.find((x) => x.id === c.id)!, ch = loadChapter(e)!;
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
    const below = kindsOfGrade(G4.map((c) => ({ quiz: (r: () => number) => c.quiz(r).map(plain) })), seeded), g3 = kindsOfGrade(G3, seeded), repeats = new Set<string>(), rules = new Set<string>();
    for (const [k, v] of g3) { if (!below.has(k)) below.set(k, new Set()); for (const x of v) below.get(k)!.add(x); }
    for (const c of CHECKED) {
      const all: Question[][] = [];
      const rnd = seeded(2026);
      // the introduction never answers a question: no worked sum, difference, product or quotient written in it is in a
      // question or an answer, and no worked result in bold is an answer (numbers compared without commas)
      const text = dc(c.intro.map((p) => p.text).join(" "));
      const exprs = [...text.matchAll(/(\d+(?:\.\d+)?) ([+−×÷]) (\d+(?:\.\d+)?)/g)].map((x) => x[0]);
      const bolds = [...text.matchAll(/\*\*(.+?)\*\*/g)].map((x) => x[1]);
      for (let k = 0; k < RUNS; k++) {
        const qs = c.quiz(rnd), pq = qs.map(plain);
        expect(qs.map((q) => `${q.level}:${q.points}`), c.id).toEqual(LEVELS);
        expect(new Set(qs.map((q) => JSON.stringify([q.question, q.answer]))).size, c.id).toBe(6);
        // pedagogical rules: mixed practice (two kinds at least), nothing Grade 4 or Grade 3 asks with the same numbers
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
          expect(checkG5(q, c.id), `a Grade 5 question this test does not know: ${q.question}`).toBe(true);
          if (c.id.endsWith("/us") || G5.find((x) => x.id === c.id)?.us) {
            const all = JSON.stringify(q), other = c.id.endsWith("/us") ? METRIC_U : US_U;
            expect(other.exec(all)?.[0], `${c.id}: the other system's unit in ${q.question}`).toBeUndefined();
          }
          for (const e of exprs) expect(inText(e, dc(q.question)) || atStart(e, dc(q.answer)), `${c.id}: the introduction's ${e} in ${q.question}`).toBe(false);
          for (const b of bolds) expect(dc(q.answer), `${c.id}: the introduction's result ${b} is an answer`).not.toBe(b);
        }
      }
      if (!climbs(all)) rules.add(`${c.id}: the hard questions do not climb above the easy ones`);
    }
    const kinds = [...repeats];
    if (process.env.RULES_LOG && (rules.size || kinds.length)) appendFileSync(process.env.RULES_LOG, [...rules, ...kinds].join("\n") + "\n");
    expect([...rules, ...kinds].slice(0, 80), "pedagogical rules broken").toEqual([]);
  }, 1_200_000);
});
