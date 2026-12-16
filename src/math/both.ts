// Math mode M9: Metric and US units (owner, 11 Dec 2026). A chapter with measurement units has a Metric version (the
// main one) and a US version (`us`), each with its own whole numbers: never a conversion, never both systems in one
// question. A Topic writes its questions in one system; `both` makes the other by changing the unit words, and while a
// version is made `isUS()` tells the Topic which, so it can pick numbers or things that suit that system (`sys`).
import type { GkChapter, Rnd } from "./gk";
import type { IntroPart, Question } from "./course";

let us = false;
export const isUS = () => us;
/** The Metric or the US value, by the version being made. */
export const sys = <T>(metric: T, usv: T): T => (us ? usv : metric);
const run = (quiz: (rnd: Rnd) => Question[], flag: boolean) => (rnd: Rnd): Question[] => {
  const o = us;
  us = flag;
  try { return quiz(rnd); } finally { us = o; }
};

type Rule = [RegExp, string];
// Longer words first. Grams and milliliters have no rule: their US numbers differ, so a Topic picks them with `sys`.
const TO_US: Rule[] = [
  [/\bkilometers\b/g, "miles"], [/\bkilometer\b/g, "mile"], [/(\d) km\b/g, "$1 mi"],
  [/\bcentimeters\b/g, "inches"], [/\bcentimeter\b/g, "inch"], [/(\d) cm\b/g, "$1 in."], [/ in\.\./g, " in."],
  [/\bmeter stick\b/g, "yardstick"], [/\bmeters\b/g, "feet"], [/\bmeter\b/g, "foot"], [/(\d) m\b/g, "$1 ft"],
  [/\bkilograms\b/g, "pounds"], [/\bkilogram\b/g, "pound"], [/(\d) kg\b/g, "$1 lb"],
  [/\bliters\b/g, "quarts"], [/\bliter\b/g, "quart"], [/(\d) L\b/g, "$1 qt"],
  [/\bsq cm\b/g, "sq in."], [/\bsq m\b/g, "sq ft"], [/ in\.\./g, " in."],
];
const TO_METRIC: Rule[] = [
  [/\bmiles\b/g, "kilometers"], [/\bmile\b/g, "kilometer"], [/(\d) mi\b/g, "$1 km"],
  [/\binches\b/g, "centimeters"], [/\binch\b/g, "centimeter"], [/(\d) in\.(?=\s+[A-Z])/g, "$1 cm."], [/(\d) in\.$/g, "$1 cm@"], [/(\d) in\./g, "$1 cm"],
  [/\byardstick\b/g, "meter stick"], [/\byards\b/g, "meters"], [/(\d|square|each|per) yard\b/g, "$1 meter"], [/\b([Aa]) yard (long|wide|tall|high)\b/g, "$1 meter $2"], [/\bfeet\b/g, "meters"], [/\bfoot\b/g, "meter"],
  [/(\d) (ft|yd)\b/g, "$1 m"],
  [/\bpounds\b/g, "kilograms"], [/\bpound\b/g, "kilogram"], [/(\d) lb\b/g, "$1 kg"],
  [/\bquarts\b/g, "liters"], [/\bquart\b/g, "liter"], [/(\d) qt\b/g, "$1 L"],
  [/\bsq in\.(?=\s+[A-Z])/g, "sq cm."], [/\bsq in\.$/g, "sq cm@"], [/\bsq in\./g, "sq cm"], [/\bsq (ft|yd)\b/g, "sq m"],
];
// "a inch" → "an inch", "an meter" → "a meter".
const ARTICLES: Rule[] = [
  [/\b([Aa]) (inch|ounce)/g, "$1n $2"],
  [/\b([Aa])n (foot|feet|meter|mile|centimeter|kilometer|kilogram|pound|quart|liter|yard|gram|cup|gallon)\b/g, "$1 $2"],
];
const apply = (rules: Rule[], s: string) => [...rules, ...ARTICLES].reduce((t, [r, w]) => t.replace(r, w), s);
/** Changes the units of a text to US (`toUS`) or to Metric. "7 in." ending a sentence keeps its full stop as "7 cm.";
 * ending a value (a text that does not start with a capital, "7 in.") it is "7 cm". */
export const toUS = (s: string) => apply(TO_US, s);
export const toMetric = (s: string) => apply(TO_METRIC, s).replace(/@$/, /^[A-Z]/.test(s) ? "." : "");
/** Every text of a question (or a list of them) in the other units; a picture's `unit` ("in" or "cm") too. */
function mapQ<T>(x: T, f: (s: string) => string, unit: [string, string]): T {
  if (typeof x === "string") return f(x) as T;
  if (Array.isArray(x)) return x.map((y) => mapQ(y, f, unit)) as T;
  if (x && typeof x === "object") return Object.fromEntries(Object.entries(x).map(([k, v]) => [k, k === "unit" && v === unit[0] ? unit[1] : mapQ(v, f, unit)])) as T;
  return x;
}
export const usQ = <T>(x: T): T => mapQ(x, toUS, ["cm", "in"]);
export const metricQ = <T>(x: T): T => mapQ(x, toMetric, ["in", "cm"]);
const intro = (l: IntroPart[], f: (s: string) => string): IntroPart[] => l.map((p) => ({ ...p, heading: f(p.heading), text: f(p.text) }));
/** An introduction written in US units, in Metric units. */
export const metricIntro = (l: IntroPart[]) => intro(l, toMetric);

/**
 * The chapter in both systems. Its questions and introduction are written in `native` units ("metric" or "us"); the
 * other version changes the unit words, and its quiz is made with `isUS()` set accordingly, so the Topic can pick
 * numbers and things for that system. `other` replaces the made introduction of the other version.
 */
export function both(ch: GkChapter, native: "metric" | "us" = "metric", other?: IntroPart[]): GkChapter {
  if (native === "metric") return { ...ch, quiz: run(ch.quiz, false), us: { intro: other ?? intro(ch.intro, toUS), quiz: (rnd) => usQ(run(ch.quiz, true)(rnd)) } };
  return { ...ch, intro: other ?? intro(ch.intro, toMetric), quiz: (rnd) => metricQ(run(ch.quiz, false)(rnd)), us: { intro: ch.intro, quiz: run(ch.quiz, true) } };
}
