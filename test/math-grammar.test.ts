// Math mode, every grade: the language of every generated text, and no two chapters alike (audit of 25 Dec 2026).
// - no "1 cubes", no "a 8", no double full stop, no "$9.5", no "…" written as three dots;
// - no negative number before it is taught (Grade 5 Topic 17), and a minus is always "−", never a hyphen;
// - no introduction with the same heading twice;
// - the owner's rule: no two chapters are equal. Two chapters may share some questions, never most of them.
import { describe, expect, it } from "vitest";
import { seeded } from "../src/math/gk";
import { GK } from "../src/math/gk";
import { G1 } from "../src/math/g1";
import { G2 } from "../src/math/g2";
import { G3 } from "../src/math/g3";
import { G4 } from "../src/math/g4";
import { G5 } from "../src/math/g5";
import { G6 } from "../src/math/g6";
import { G7 } from "../src/math/g7";
import { G8 } from "../src/math/g8";
import { ALG1 } from "../src/math/alg1";
import type { IntroPart, Question } from "../src/math/course";

type Ch = { id: string; intro: IntroPart[]; quiz: (rnd: () => number) => Question[] };
const ALL: Ch[] = [...GK, ...G1, ...G2, ...G3, ...G4, ...G5, ...G6, ...G7, ...G8, ...ALG1]
  .flatMap((c): Ch[] => (c.us ? [c, { id: `${c.id}/us`, intro: c.us.intro, quiz: c.us.quiz }] : [c]));
const RUNS = Number(process.env.GRAMMAR_RUNS ?? 40);

const NOT_ONE = "cubes|rods|tens|ones|hundreds|thousands|tenths|hundredths|thousandths|groups|parts|minutes|hours|squares|units|centimeters|meters|kilometers|kilograms|grams|liters|inches|feet|yards|miles|pounds|ounces|quarts|dollars|pieces|wholes|spaces|jumps|steps|rows|columns|digits|children|people|students|votes|coins|stars|hearts|shells|sides|corners|points|shapes|values|songs|marks|faces|packs|bags|boxes|days|weeks|years|tries|flats|hops|goals|cards|marbles|apples|books";
const BAD: [string, RegExp][] = [
  ["1 with a plural", new RegExp(`(?<!\\d an)(?:^|[^\\d.,/$−+×÷^·=<>-] |^)1 (?:more |full |whole |equal |small )?(?:${NOT_ONE})\\b(?!/)`)],
  ["a for an", /\b[Aa] (?:\$?(?:8|11|18|8\d|8\d\d|8\d?\d?,\d{3})(?![\d.,/]*\d)(?!\S*, B )|octagon|inch\b|ounce)/],
  ["an for a", /\b[Aa]n (?:\$?(?:[0-79]|1[02-79]|[2-79]\d)(?![\d,])(?!\S*, B )|foot|meter|centimeter|pound|yard|mile|quart|gallon)/],
  ["two full stops", /[^.]\.\.(?!\.)|\.\.\./],
  ["dollars with one digit after the point", /\$\d[\d,]*\.\d(?!\d)/],
  ["a broken number", /\d\.\d+\.\d|\d\.(?!0{6})\d{14,}(?!\d*…)|NaN|(?<!is |an )undefined|Infinity|\[object/],
  ["a hyphen for a minus", /(?:^|[ (=])-\d/],
  ["a double space", / {2}/],
];
/** Negative numbers come in Grade 5 Topic 17 and Grade 6. */
const early = (id: string) => { const m = /^g(k|\d)-(\d+)/.exec(id); return !!m && (m[1] === "k" || Number(m[1]) < 5 || (m[1] === "5" && Number(m[2]) < 17)); };
const NEG = /= −\d|(?<!jumps (?:of|are) −\d+ )(?:is|on|to|at|or|and) −\d|(?<!: −\d+), not −\d/;
const textsOf = (q: Question) => [q.question, q.answer, q.right, ...q.wrong.flatMap((w) => [w.option, w.text])];

describe("the language of every chapter", () => {
  it("has no broken words, signs or numbers", { timeout: 600_000 }, () => {
    const bad = new Map<string, string>();
    for (const c of ALL) {
      const heads = c.intro.map((p) => p.heading);
      if (new Set(heads).size < heads.length) bad.set(`${c.id} heading`, heads.join(" / "));
      const see = (s: string, where: string) => {
        for (const [name, r] of BAD) if (r.test(s)) bad.set(`${c.id} ${name}`, `${where}: ${s.slice(Math.max(0, r.exec(s)!.index - 40), r.exec(s)!.index + 50)}`);
        if (early(c.id) && NEG.test(s)) bad.set(`${c.id} negative number`, `${where}: ${s}`);
      };
      for (const p of c.intro) { see(p.heading, "introduction"); see(p.text, "introduction"); }
      const rnd = seeded(77);
      for (let k = 0; k < RUNS; k++) for (const q of c.quiz(rnd)) for (const s of textsOf(q)) see(s, "question");
    }
    expect([...bad].map(([k, v]) => `${k} | ${v}`)).toEqual([]);
  });

  it("never asks in one chapter what another one asks (no two lessons are equal)", { timeout: 600_000 }, () => {
    const at = new Map<string, Set<string>>(), size = new Map<string, number>();
    for (const c of ALL) {
      const mine = new Set<string>();
      for (let s = 0; s < 16; s++) for (const q of c.quiz(seeded(s * 13 + 1))) mine.add(JSON.stringify([q.question, q.answer, q.pic ?? null, q.optionPics ? Object.values(q.optionPics).map((p) => JSON.stringify(p)).sort() : null]));
      size.set(c.id, mine.size);
      for (const k of mine) (at.get(k) ?? at.set(k, new Set()).get(k)!).add(c.id);
    }
    const both = new Map<string, number>(), base = (id: string) => id.replace("/us", "");
    for (const ids of at.values()) { const l = [...ids]; l.forEach((a, i) => l.slice(i + 1).forEach((b) => { if (base(a) !== base(b)) both.set(`${a} = ${b}`, (both.get(`${a} = ${b}`) ?? 0) + 1); })); }
    const alike = [...both].map(([k, n]) => { const [a, b] = k.split(" = "); return { k, part: n / Math.min(size.get(a)!, size.get(b)!) }; }).filter((x) => x.part > 0.65);
    expect(alike.map((x) => `${x.k}: ${Math.round(100 * x.part)}%`)).toEqual([]);
  });
});
