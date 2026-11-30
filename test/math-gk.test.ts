// Math mode M9: every Kindergarten chapter of src/math/gk.ts. Set 1 in its file is the generator with seed 1; thousands
// of quizzes per chapter are checked: 2 easy, 2 medium, 2 hard; 4 different answers, exactly one right, worked out here
// again from the question and its pictures (the things are counted from the picture's own data); every correction
// fits its option; every voice clip exists. VOICE_LIST=<file> also writes the list of clips for tools/voice/make-voice.py.
import { existsSync, writeFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { COURSE, loadChapter, questionsFor, type Question } from "../src/math/course";
import { GK, NOUN, seeded, WORD } from "../src/math/gk";
import { countLanternsQuiz } from "../src/math/gen-count-lanterns";
import type { CountPic } from "../src/render/art-count";

const clip = (name: string) => existsSync(new URL(`../src/assets/voice/${name}.mp3`, import.meta.url));
const PLURAL = new Map(Object.entries(NOUN).map(([k, [, p]]) => [p, k]));
const SING = new Map<string, string>([...Object.values(NOUN).map(([s, p]) => [s, p] as [string, string]), ["sticker", "stickers"]]);

/** How many of `what` ("coins", "cubes", "stickers", "red lanterns" …) the picture holds, from its data. */
function countIn(p: CountPic, what: string): number {
  const colour = /^(red|yellow|green) lanterns$/.exec(what)?.[1];
  const is = (t: string) => what === "stickers" ? t.endsWith("sticker") : PLURAL.get(what) === t;
  switch (p.kind) {
    case "frame": return p.cells.filter((c) => c && is(c)).length;
    case "group": return p.rows.flat().filter(is).length;
    case "strings": return p.rows.flat().filter((c) => (colour ? c === colour : what === "lanterns")).length;
    case "cubes": expect(what).toBe("cubes"); return p.towers.flat().length;
    case "box": expect(what).toBe("lanterns"); return p.n;
    case "pair": return [...p.top, ...p.bottom].filter(is).length;
  }
}

/** Checks one question: its right answer worked out again here, and its corrections. */
function check(q: Question): void {
  const opts = [q.answer, ...q.wrong.map((w) => w.option)];
  expect(new Set(opts).size, q.question).toBe(4);
  expect(q.right.startsWith(q.answer), q.right).toBe(true);
  for (const w of q.wrong) expect(w.text.length, q.question).toBeGreaterThan(15);
  let m: RegExpExecArray | null;
  // ---- Topic 2: comparing ----
  const cmp = (x: number, rel: string, y: number) => rel === "more" || rel === "greater" ? x > y : rel === "fewer" || rel === "less" ? x < y : x === y;
  /** Whether a sentence about the groups (or two numbers) is true, with `c` counting a noun. */
  const holds = (t: string, c: (noun: string) => number): boolean => {
    let r: RegExpExecArray | null;
    if ((r = /^There are (more|fewer) (.+) than (.+)\.$/.exec(t))) return cmp(c(r[2]), r[1], c(r[3]));
    if ((r = /^There are as many (.+) as (.+)\.$/.exec(t))) return c(r[1]) === c(r[2]);
    if ((r = /^The number of (.+) is (greater|less|equal) (?:than|to) the number of (.+)\.$/.exec(t))) return cmp(c(r[1]), r[2], c(r[3]));
    if ((r = /^(\d) is (greater|less|equal) (?:than|to) (\d)\.$/.exec(t))) return cmp(Number(r[1]), r[2], Number(r[3]));
    throw new Error(`a sentence this test does not know: ${t}`);
  };
  const exactlyOne = (ok: (o: string) => boolean) => expect(opts.filter(ok), q.question).toEqual([q.answer]);
  if ((m = /^Which picture has (as many|more|fewer) (.+?) (?:as|than) there are (.+)\?$/.exec(q.question))) {
    const n = countIn(q.pic!, m[3]), rel = m[1] === "as many" ? "same" : m[1];
    for (const o of opts) expect(countIn(q.optionPics![o], m[2]), o).toBe(Number(o.split(" ")[0]));
    return exactlyOne((o) => cmp(Number(o.split(" ")[0]), rel, n));
  }
  if ((m = /^(?:Match|Count) the (.+) and the (.+)\. Which sentence is true\?$|^Which sentence is true about the (.+) and the (.+)\?$/.exec(q.question))) {
    const c = (noun: string) => countIn(q.pic!, noun);
    expect(c(m[1] ?? m[3]) + c(m[2] ?? m[4])).toBeGreaterThan(0);
    return exactlyOne((o) => holds(o, c));
  }
  if ((m = /^Which sentence about (\d) and (\d) is true\?$/.exec(q.question))) return exactlyOne((o) => holds(o, () => 0));
  if ((m = /^Which number is (greater|less) than (\d)\?$/.exec(q.question))) { expect(q.shuffle).toBe(true); return exactlyOne((o) => cmp(Number(o), m![1], Number(m![2]))); }
  if ((m = /^(?:Match|Count) the (.+) and the (.+)\. How many (more|fewer) (.+) are there\?$/.exec(q.question))) {
    const a = countIn(q.pic!, m[1]), b = countIn(q.pic!, m[2]), asked = countIn(q.pic!, m[4]), other = asked === a ? b : a;
    expect(cmp(asked, m[3], other), q.question).toBe(true);
    return exactlyOne((o) => Number(o) === Math.abs(a - b));
  }
  if ((m = /^Is there a (.+) for every (.+)\?$/.exec(q.question))) {
    const b = countIn(q.pic!, SING.get(m[1])!), a = countIn(q.pic!, SING.get(m[2])!), diff = b - a;
    return exactlyOne((o) => { let r: RegExpExecArray | null;
      if (/^Yes, and no \w+ is left over\.$/.test(o)) return diff === 0;
      if ((r = /^Yes, and (\d) \w+ (?:is|are) left over\.$/.exec(o))) return diff === Number(r[1]);
      if ((r = /^No: (\d) \w+ (?:has|have) no \w+\.$/.exec(o))) return -diff === Number(r[1]);
      throw new Error(o); });
  }
  if (q.optionPics) {
    // picture answers: each picture holds the number its name says; the right one the number asked (or heard)
    for (const o of opts) {
      const [k, ...rest] = o.split(" "), noun = rest.join(" "), plural = k === "1" ? SING.get(noun)! : noun;
      expect(plural, o).toBeTruthy();
      expect(countIn(q.optionPics[o], plural), o).toBe(Number(k));
    }
    const want = q.speak ? WORD.indexOf(q.speak.toLowerCase().slice(0, -1)) : Number(/(\d+)/.exec(q.question)![1]);
    expect(Number(q.answer.split(" ")[0])).toBe(want);
    return;
  }
  if (q.pic) {
    const what = (m = /how many ([a-z ]+?) (?:are|there)\b/i.exec(q.question)) ? m[1].toLowerCase() : "";
    expect(what, q.question).not.toBe("");
    expect(Number(q.answer), q.question).toBe(countIn(q.pic, what));
    for (const w of q.wrong) {
      const o = Number(w.option), n = Number(q.answer);
      if (/^You missed a /.test(w.text)) expect(n - o).toBe(1);
      if (/^You missed some /.test(w.text)) expect(n - o).toBeGreaterThan(1);
      if (/twice/.test(w.text) && !/says/.test(w.text)) expect(o - n).toBe(1);
      if (/^You counted more /.test(w.text)) expect(o).toBeGreaterThan(n);
      if (/^You counted all the /.test(w.text)) expect(o).toBeGreaterThan(n);
      if (/^0 means no /.test(w.text)) expect([o, n > 0]).toEqual([0, true]);
      if (/^Look again: there are no /.test(w.text)) expect(n).toBe(0);
      if (/^You counted only one tower/.test(w.text)) expect(o).toBeLessThan(n);
    }
    return;
  }
  if ((m = /^Choose the number (\w+)\.$/.exec(q.question))) return void expect(Number(q.answer)).toBe(WORD.indexOf(m[1]));
  if (q.question === "Listen, then choose the number that you hear.") return void expect(q.speak).toBe(`${WORD[Number(q.answer)][0].toUpperCase()}${WORD[Number(q.answer)].slice(1)}.`);
  if ((m = /^What number comes next\? ([\d, ]+), ___$/.exec(q.question))) return void expect(Number(q.answer)).toBe(Number(m[1].split(", ").pop()) + 1);
  if ((m = /^What number comes right before (\d)\? ___, \d$/.exec(q.question))) return void expect(Number(q.answer)).toBe(Number(m[1]) - 1);
  if ((m = /^Which number is missing\? (.+)$/.exec(q.question))) {
    const parts = m[1].split(", "), i = parts.indexOf("___"), first = i === 0 ? Number(parts[1]) - 1 : Number(parts[0]) + 0;
    return void expect(Number(q.answer)).toBe(i === 0 ? first : Number(parts[i - 1]) + 1);
  }
  if (q.question === "Which numbers are in counting order?") {
    const up = (s: string) => s.split(", ").map(Number).every((x, i, a) => i === 0 || x === a[i - 1] + 1);
    expect(up(q.answer)).toBe(true);
    for (const w of q.wrong) expect(up(w.option)).toBe(false);
    return;
  }
  throw new Error(`a question this test does not know: ${q.question}`);
}

const LEVELS = ["easy:1", "easy:1", "medium:3", "medium:3", "hard:6", "hard:6"];

describe("Kindergarten chapters", () => {
  it("every chapter of Topic 1 has its file, and set 1 is its generator with seed 1", () => {
    const gk = COURSE.filter((e) => e.grade.id === "gk");
    expect(gk.every((e) => e.file)).toBe(true);
    for (const c of GK) {
      const ch = loadChapter(COURSE.find((e) => e.id === c.id)!)!;
      expect(ch.sets[0].questions, c.id).toEqual(c.quiz(seeded(1)));
      expect(ch.intro).toEqual(c.intro);
      // read aloud in under a minute (the voice reads about 16 letters a second; the game's sounds stay under 60 s)
      expect(c.intro.map((p) => `${p.heading}. ${p.text}`).join(" ").length, c.id).toBeLessThan(880);
      expect(clip(ch.say!), ch.say).toBe(true);
      expect(questionsFor(ch, seeded(9))).toEqual(c.quiz(seeded(9)));
    }
  });

  it("thousands of quizzes per chapter: 4 different answers, one right (worked out again), clips for every question", () => {
    const says = new Map<string, string>();
    for (const c of [...GK, { id: "gk-1.1.1", quiz: countLanternsQuiz }]) {
      const rnd = seeded(2026);
      for (let k = 0; k < 2000; k++) {
        const qs = c.quiz(rnd);
        expect(qs.map((q) => `${q.level}:${q.points}`), c.id).toEqual(LEVELS);
        for (const q of qs) {
          check(q);
          if (q.say) says.set(q.say, q.speak ?? q.question);
        }
      }
    }
    for (const c of GK) says.set(`${c.id}-intro`, c.intro.map((p) => `${p.heading}. ${p.text}`).join(" "));
    if (process.env.VOICE_LIST) writeFileSync(process.env.VOICE_LIST, JSON.stringify(Object.fromEntries(says), null, 1));
    const missingClips = [...says.keys()].filter((s) => !clip(s));
    expect(missingClips).toEqual([]);
  }, 120_000);
});
