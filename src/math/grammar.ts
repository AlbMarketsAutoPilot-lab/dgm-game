// Math mode: the last look at every text of the generated questions and introductions (audit of 25 Dec 2026). The question
// makers put numbers in front of words, so a 1 or an 8 could give "1 cubes" or "a 8-liter bucket". One place puts that right
// for every chapter: every grade's list goes through `polish`. The meaning, the numbers and the pictures never change.
import type { GkChapter, Rnd } from "./gk/shared";
import type { IntroPart, Question } from "./course";

/** Words that stood in the plural after a 1 (test/math-grammar.test.ts finds new ones): plural → singular. */
const ONE: Record<string, string> = Object.fromEntries((
  "bags cars centimeters columns cubes digits dollars faces flats goals groups hops hours hundreds hundredths kilograms liters meters "
  + "millions minutes muffins ones outcomes packs parts pictures pieces pounds quarts rods rows shapes shells songs spaces squares "
  + "steps students tens tenths thousands thousandths units values views wholes circles coins dots hearts lanterns mooncakes stars "
  + "triangles eighths sixths fourths fifths thirds sevenths ninths twelfths tiles cards marbles stickers apples books feathers "
  + "buttons beads jumps notches marks votes children counters").split(" ").map((w) => [w, w.slice(0, -1)])
  .concat([["boxes", "box"], ["inches", "inch"], ["feet", "foot"], ["tries", "try"], ["children", "child"], ["people", "person"], ["halves", "half"]]));
const VERB: Record<string, string> = { are: "is", were: "was", have: "has", make: "makes", reach: "reaches", stand: "stands", sit: "sits", hold: "holds", show: "shows" };
const NOUNS = Object.keys(ONE).join("|"), VERBS = Object.keys(VERB).join("|");
// a lone 1 (no 11, 1.1, 1/2, $1, n − 1 or 3 + 1), at most one word between it and its noun, then a verb that goes with it
const PLURAL = new RegExp(`(^|[^\\d.,/$−+×÷^-])((?:[−+×÷^] )?)1 ((?:more|fewer|whole|full|small|equal|more half) )?(${NOUNS})\\b(?!/)( (?:that )?(?:${VERBS})\\b)?`, "g");
const THERE = new RegExp(`\\b([Tt]here) (are|were) (?=1 (?:(?:more|whole|full|small) )?(?:${Object.values(ONE).join("|")})\\b)`, "g");
// eight, eleven, eighteen, eighty …: "an"
// ("A 11.2, B −3" names the places A and B: it stays)
const AN = /\b([Aa]) (?!\S+, B )(?=\$?(?:8(?!\d)|8\d(?!\d)|8\d\d(?!\d)|8\d?\d?,\d{3}|(?:11|18)(?:(?![\d,])|,(?:\d{3}|\D)|,$))|octagon|inch\b|ounce)/g;

export function tidy(s: string): string {
  return s
    .replace(PLURAL, (all, before: string, op: string, mid: string | undefined, noun: string, verb: string | undefined, at: number) => {
      if (op) return all;
      const left = s.slice(0, at + before.length);
      if (/\d and $/.test(left) && (noun === "units" || noun === "squares")) return all; // "sides 4 and 1 units long"
      const v = verb && !/(?:and|or|with|of|on|in) $/.test(left) ? verb.replace(/\w+$/, (w) => VERB[w]) : verb ?? "";
      return `${before}1 ${mid ?? ""}${ONE[noun]}${v}`;
    })
    .replace(/\b(1 (?:person|student|child) left over) need\b/g, "$1 needs")
    .replace(THERE, (_, t: string, v: string) => `${t} ${v === "are" ? "is" : "was"} `)
    .replace(AN, "$1n ")
    .replace(/\.\.\./g, "…").replace(/([^.])\.\.(?!\.)/g, "$1.")
    .replace(/[“”]/g, '"');
}

/** An explanation without a sentence it has said already (owner, 30 Dec 2026). A sentence starts with no small letter, so
 * "7:15 a.m. is …" stays whole. */
export function once(s: string): string {
  const all = s.split(/(?<=[.!?])(?<!\b[ap]\.m\.) (?![a-z])/);
  return all.filter((x, i) => all.indexOf(x) === i).join(" ");
}

const texts = (q: Question, f = tidy): Question => {
  const out: Question = { ...q, question: f(q.question), answer: f(q.answer), right: f(q.right), wrong: q.wrong.map((w) => ({ ...w, option: f(w.option), text: f(w.text) })) };
  if (q.speak) out.speak = f(q.speak);
  if (q.optionPics) out.optionPics = Object.fromEntries(Object.entries(q.optionPics).map(([k, v]) => [f(k), v]));
  return out;
};
const noTwice = (q: Question): Question => ({ ...q, right: once(q.right), wrong: q.wrong.map((w) => ({ ...w, text: once(w.text) })) });
const quiz = (f: (rnd: Rnd) => Question[]) => (rnd: Rnd) => f(rnd).map((q) => noTwice(texts(q)));
const intro = (l: IntroPart[]) => l.map((p) => ({ ...p, heading: tidy(p.heading), text: tidy(p.text) }));

/** Grade 3 Topic 17, where numbers first pass 9,999: every number from 1,000 up with its comma, as in Grade 4. */
const comma = (s: string) => s.replace(/(?<![\d.,])\d{4,}(?!\d)/g, (n) => Number(n).toLocaleString("en-US"));
export const commas = (list: GkChapter[]): GkChapter[] => list.map((c) => ({ ...c, intro: c.intro.map((p) => ({ ...p, text: comma(p.text) })), quiz: (rnd: Rnd) => c.quiz(rnd).map((q) => texts(q, comma)),
  ...(c.us ? { us: { ...c.us, intro: c.us.intro.map((p) => ({ ...p, text: comma(p.text) })), quiz: (rnd: Rnd) => c.us!.quiz(rnd).map((q) => texts(q, comma)) } } : {}) }));

/** Every chapter of a grade with its texts tidied. */
export const polish = (list: GkChapter[]): GkChapter[] => list.map((c) => ({ ...c, intro: intro(c.intro), quiz: quiz(c.quiz),
  ...(c.us ? { us: { ...c.us, intro: intro(c.us.intro), quiz: quiz(c.us.quiz) } } : {}) }));
