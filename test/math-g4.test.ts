// Math mode M9: every Grade 4 chapter (src/math/g4.ts, one file per Topic in src/math/g4/). Set 1 in its file is the
// generator with seed 1; thousands of quizzes per chapter of the newest Topic are checked: 2 easy, 2 medium, 2 hard; 4
// different answers, exactly one right, worked out here again from the question's numbers, words and picture; no voice
// at all (children read); nothing Grade 3 or Grade 2 asks with the same numbers (pedagogical rule 2). Grade 4 writes
// numbers past 999 with commas (345,678); the rules below compare them without commas.
import { appendFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { COURSE, loadChapter, questionsFor, type Question } from "../src/math/course";
import { seeded } from "../src/math/gk";
import { G2 } from "../src/math/g2";
import { G3 } from "../src/math/g3";
import { G4 } from "../src/math/g4";
import { climbs, kindOf, kindsOfGrade, LEVELS, questionKind, repeatsBelow } from "./math-check";
import type { CountPic } from "../src/render/art-count";

/** "345,678" → 345678; a number past 999 must have its commas in the right places. */
const N = (x: string) => { expect(/^\d{1,3}(,\d{3})*$/.test(x), `number ${x}`).toBe(true); return Number(x.replace(/,/g, "")); };
const isNum = (x: string) => /^\d{1,3}(,\d{3})*$/.test(x);
/** A question without the commas of its numbers (for the rules shared with the grades below). */
const dc = (t: string) => t.replace(/(\d),(?=\d{3})/g, "$1");
const esc = (e: string) => e.replace(/[+]/g, "\\+");
const inText = (e: string, t: string) => new RegExp(`(?:^|[^\\d])${esc(e)}(?!\\d)`).test(t);
const atStart = (e: string, t: string) => new RegExp(`^${esc(e)}(?!\\d)`).test(t);
const plain = (q: Question): Question => ({ ...q, question: dc(q.question), answer: dc(q.answer), right: dc(q.right), wrong: q.wrong.map((w) => ({ ...w, option: dc(w.option) })) });

// ---- an independent reader and writer of number names (US style, no "and") ----
const ONES = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen"];
const TENS = ["", "", "twenty", "thirty", "forty", "fifty", "sixty", "seventy", "eighty", "ninety"];
const say3 = (n: number) => [n >= 100 ? `${ONES[Math.floor(n / 100)]} hundred` : "", n % 100 === 0 ? "" : n % 100 < 20 ? ONES[n % 100] : `${TENS[Math.floor((n % 100) / 10)]}${n % 10 ? `-${ONES[n % 10]}` : ""}`].filter(Boolean).join(" ");
const sayN = (n: number) => (n === 1000000 ? "one million" : n % 1000 === 0 ? `${say3(n / 1000)} thousand` : n < 1000 ? say3(n) : `${say3(Math.floor(n / 1000))} thousand, ${say3(n % 1000)}`);
/** The number a name says, or NaN for a word that is not a number word. */
const read = (s: string): number => {
  let total = 0, cur = 0;
  for (const w of s.replace(/,/g, "").split(/[ -]+/)) {
    if (ONES.includes(w)) cur += ONES.indexOf(w);
    else if (TENS.includes(w) && w) cur += 10 * TENS.indexOf(w);
    else if (w === "hundred") cur *= 100;
    else if (w === "thousand") { total += cur * 1000; cur = 0; }
    else return NaN;
  }
  return total + cur;
};
const PL = ["ones", "tens", "hundreds", "thousands", "ten thousands", "hundred thousands"];
const SG: Record<string, number> = { one: 1, ten: 10, hundred: 100, thousand: 1000, "ten thousand": 10000, "hundred thousand": 100000, million: 1000000 };
const UNIT: Record<string, number> = { ones: 1, tens: 10, hundreds: 100, thousands: 1000, "ten thousands": 10000, "hundred thousands": 100000 };
const dig = (n: number) => String(n).split("").reverse().map(Number);
const round = (n: number, u: number) => Math.round(n / u) * u;
const cmp = (a: number, s: string, b: number) => (s === "<" ? a < b : s === ">" ? a > b : a === b);
/** "600,000 + 5,000 + 40", "9 × 100,000 + 3 × 1", "345,678": its value. */
const val = (e: string) => e.split(" + ").reduce((t, p) => t + p.split(" × ").map(N).reduce((a, b) => a * b, 1), 0);
/** "45,□12": the number with d in the box. */
const fillBox = (s: string, d: number) => { expect(s.split("□").length, s).toBe(2); return N(s.replace("□", String(d))); };
const tableOf = (p: CountPic | undefined) => { if (p?.kind !== "table") throw new Error("no table"); expect(p.comma).toBe(true); return p; };

/** Topic 1: Generalize Place Value Understanding. */
function checkT1(q: Question): boolean | null {
  const opts = [q.answer, ...q.wrong.map((w) => w.option)], p = q.pic as CountPic | undefined, Q = q.question;
  const exactlyOne = (ok: (o: string) => boolean) => { expect(opts.filter(ok), Q).toEqual([q.answer]); return true; };
  const is = (n: number) => { expect(Number.isInteger(n) && n >= 0 && n <= 1000000, `${Q}: ${n}`).toBe(true); return exactlyOne((o) => isNum(o) && N(o) === n); };
  const onlyDigit = (n: number, d: number) => { const ps = dig(n).flatMap((x, i) => (x === d ? [i] : [])); expect(ps.length, `${Q}: one ${d} in ${n}`).toBe(1); return ps[0]; };
  const k = (w: string) => ["", "one", "two", "three"].indexOf(w);
  const R: [RegExp, (m: string[]) => boolean][] = [
    // ---- standard, expanded form and words ----
    [/^What is the standard form of (.+)\?$/, ([e]) => is(val(e))],
    [/^What is (.+) in standard form\?$/, ([e]) => is(val(e))],
    [/^([\d,]+) = (.+)\. What number goes in the blank\?$/, ([n, e]) => is(N(n) - val(e.split(" + ").filter((x) => x !== "___").join(" + ")))],
    [/^Which is the expanded form of ([\d,]+)\?$/, ([n]) => exactlyOne((o) => { const t = o.split(" + ").map(N); return val(o) === N(n) && t.every((x) => /^[1-9]0*$/.test(String(x))) && t.every((x, i) => i === 0 || x < t[i - 1] && String(x).length < String(t[i - 1]).length); })],
    [/^How do you write ([\d,]+) in words\?$/, ([n]) => exactlyOne((o) => o === sayN(N(n)))],
    [/^Which words name ([\d,]+)\?$/, ([n]) => exactlyOne((o) => o === sayN(N(n)))],
    [/^In words, ([\d,]+) is (.+) thousand, ___\. What words go in the blank\?$/, ([n, th]) => { expect(read(th), Q).toBe(Math.floor(N(n) / 1000)); return exactlyOne((o) => o === say3(N(n) % 1000)); }],
    [/^In words, ([\d,]+) is ___ thousand, (.+)\. What words go in the blank\?$/, ([n, r]) => { expect(read(r), Q).toBe(N(n) % 1000); return exactlyOne((o) => o === say3(Math.floor(N(n) / 1000))); }],
    [/^Write (.+) in digits\.$/, ([w]) => { expect(sayN(read(w)), Q).toBe(w); return is(read(w)); }],
    [/^\w+ writes "(.+)" as ([\d,]+)\. What is the right number\?$/, ([w, m]) => { expect(sayN(read(w))).toBe(w); expect(N(m)).not.toBe(read(w)); return is(read(w)); }],
    [/^Which is the correct spelling of ([\d,]+)\?$/, ([n]) => exactlyOne((o) => o === sayN(N(n)))],
    [/^([\d,]+) is "(.+)"\. Which word goes in the blank, spelled correctly\?$/, ([n, b]) => exactlyOne((o) => b.replace("___", o) === sayN(N(n)))],
    [/^Which number name has a spelling mistake\?$/, () => exactlyOne((o) => !(read(o) >= 0 && sayN(read(o)) === o))],
    // ---- place value stories ----
    [/^A store has (\d+) boxes of ([\d,]+) ([a-z ]+), (\d+) boxes of ([\d,]+) \3 and (\d+) packs of ([\d,]+) \3\. How many \3 does the store have\?$/, ([a, s1, , b, s2, c, s3]) => is(N(a) * N(s1) + N(b) * N(s2) + N(c) * N(s3))],
    [/^(?:A (?:stadium|city|library|farm) (?:has|picks) ([\d,]+) [a-z ]+\. )?What is the value of the (\d) in ([\d,]+)\?$/, ([s, d, n]) => { if (s) expect(s).toBe(n); return is(Number(d) * 10 ** onlyDigit(N(n), Number(d))); }],
    [/^A factory makes ([\d,]+) paper cups\. It packs them in boxes of ([\d,]+)\. How many boxes does it fill\?$/, ([n, s]) => { expect(N(n) % N(s)).toBe(0); return is(N(n) / N(s)); }],
    [/^A number has (.+)\. What is the number\?$/, ([l]) => is(l.split(/, | and /).reduce((t, x) => { const m = /^(\d) ([a-z ]+)$/.exec(x)!; return t + Number(m[1]) * (UNIT[m[2]] ?? SG[m[2]]); }, 0))],
    [/^A library has ([\d,]+) books\. It (gets|gives away) ([\d,]+) (?:more )?books\. How many books does it have now\?$/, ([n, w, t]) => is(w === "gets" ? N(n) + N(t) : N(n) - N(t))],
    [/^Use each of the digits (.+) once\. What is the (greatest|least) 5-digit number you can make\?$/, ([l, w]) => {
      const ds = l.split(/, | and /).map(Number), all: number[] = [];
      const perm = (a: number[], rest: number[]) => { if (!rest.length) { if (a[0]) all.push(Number(a.join(""))); return; } rest.forEach((x, i) => perm([...a, x], [...rest.slice(0, i), ...rest.slice(i + 1)])); };
      perm([], ds); expect(ds.length).toBe(5);
      return is(w === "greatest" ? Math.max(...all) : Math.min(...all));
    }],
    // ---- place value relationships ----
    [/^What is (\d+) times as much as ([\d,]+)\?$/, ([m, n]) => is(N(m) * N(n))],
    [/^The (\d) in ([\d,]+) is worth how many times as much as the \1 in ([\d,]+)\?$/, ([d, a, b]) => { const g = onlyDigit(N(a), Number(d)) - onlyDigit(N(b), Number(d)); expect(g).toBeGreaterThan(0); return exactlyOne((o) => o === `${(10 ** g).toLocaleString("en-US")} times`); }],
    [/^([\d,]+) is ([\d,]+) times as much as what number\?$/, ([a, m]) => { expect(N(a) % N(m)).toBe(0); return is(N(a) / N(m)); }],
    [/^([\d,]+) is how many times as much as ([\d,]+)\?$/, ([a, b]) => exactlyOne((o) => o === `${(N(a) / N(b)).toLocaleString("en-US")} times`)],
    [/^([\d,]+) ([a-z ]+) make 1 ___\. What goes in the blank\?$/, ([n, u]) => exactlyOne((o) => SG[o] === N(n) * UNIT[u])],
    [/^Which number has a (\d) with a value of ([\d,]+)\?$/, ([d, v]) => exactlyOne((o) => Number(d) * 10 ** onlyDigit(N(o), Number(d)) === N(v))],
    [/^Which number has a (\d) in the ([a-z ]+) place\?$/, ([d, pl]) => exactlyOne((o) => onlyDigit(N(o), Number(d)) === PL.indexOf(pl))],
    [/^A town had ([\d,]+) people\. Now it has ([\d,]+) people\. How many more people does it have now\?$/, ([a, b]) => { expect(dig(N(a)).filter((x, i) => x !== dig(N(b))[i]).length).toBe(1); return is(N(b) - N(a)); }],
    [/^What is the sum of the values of the two (\d)s in ([\d,]+)\?$/, ([d, n]) => { const ps = dig(N(n)).flatMap((x, i) => (x === Number(d) ? [i] : [])); expect(ps.length).toBe(2); return is(ps.reduce((t, i) => t + Number(d) * 10 ** i, 0)); }],
    [/^How many ([a-z ]+) are in ([\d,]+)\?$/, ([u, n]) => { expect(N(n) % UNIT[u]).toBe(0); return is(N(n) / UNIT[u]); }],
    [/^([\d,]+) ([a-z ]+) is what number\?$/, ([k, u]) => is(N(k) * UNIT[u])],
    [/^([\d,]+) ([a-z ]+) = ___ ([a-z ]+)\. What number goes in the blank\?$/, ([a, u, v]) => { expect((N(a) * UNIT[u]) % UNIT[v]).toBe(0); return is((N(a) * UNIT[u]) / UNIT[v]); }],
    [/^(\d+) ([a-z ]+) and (\d+) ([a-z ]+) make what number\?$/, ([a, u, b, v]) => is(N(a) * UNIT[u] + N(b) * UNIT[v])],
    [/^In ([\d,]+), the (\d) is in which place\?$/, ([n, d]) => exactlyOne((o) => o === PL[onlyDigit(N(n), Number(d))])],
    [/^In ([\d,]+), what digit is in the ([a-z ]+) place\?$/, ([n, pl]) => exactlyOne((o) => o === String(dig(N(n))[PL.indexOf(pl)]))],
    [/^Which place is (two|three) places to the left of the ([a-z ]+) place\?$/, ([w, pl]) => exactlyOne((o) => o === PL[PL.indexOf(pl) + k(w)])],
    [/^Which place is worth ([\d,]+) times as much as the ([a-z ]+) place\?$/, ([m, pl]) => exactlyOne((o) => UNIT[o] === N(m) * UNIT[pl])],
    // ---- compare and order ----
    [/^Which is true\?$/, () => exactlyOne((o) => { const m = /^(.+) ([<>=]) (.+)$/.exec(o)!; return cmp(val(m[1]), m[2], val(m[3])); })],
    [/^Which number is the (greatest|least)\?$/, ([w]) => { const v = opts.map(N); return exactlyOne((o) => N(o) === (w === "greatest" ? Math.max(...v) : Math.min(...v))); }],
    [/^Which digit can go in the box to make this true\? (\S+) ([<>]) ([\d,]+)$/, ([b, s, x]) => exactlyOne((o) => cmp(fillBox(b, Number(o)), s, N(x)))],
    [/^What is the (greatest|least) digit that can go in the box to make this true\? (\S+) ([<>]) ([\d,]+)$/, ([w, b, s, x]) => { const ok = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].filter((d) => cmp(fillBox(b, d), s, N(x))); return is(w === "greatest" ? Math.max(...ok) : Math.min(...ok)); }],
    [/^How many different digits can go in the box to make this true\? (\S+) ([<>]) ([\d,]+)$/, ([b, s, x]) => is([0, 1, 2, 3, 4, 5, 6, 7, 8, 9].filter((d) => cmp(fillBox(b, d), s, N(x))).length)],
    [/^Which list is in order from (least to greatest|greatest to least)\?$/, ([w]) => { const s = w.startsWith("least") ? " < " : " > "; const set = opts[0].split(s).map(N).sort().join(); return exactlyOne((o) => { const v = o.split(s).map(N); expect([...v].sort().join()).toBe(set); return v.every((x, i) => i === 0 || cmp(v[i - 1], s.trim(), x)); }); }],
    [/^Put these numbers in order from (least to greatest|greatest to least): (.+)\. Which number is (first|second|third|fourth)\?$/, ([w, l, i]) => { const v = l.split("; ").map(N).sort((a, b) => (w.startsWith("least") ? a - b : b - a)); return exactlyOne((o) => N(o) === v[["first", "second", "third", "fourth"].indexOf(i)]); }],
    [/^Which number is between ([\d,]+) and ([\d,]+)\?$/, ([a, b]) => exactlyOne((o) => N(o) > N(a) && N(o) < N(b))],
    // ---- rounding ----
    [/^Round ([\d,]+) to the nearest ([a-z ]+)\.$/, ([n, u]) => is(round(N(n), SG[u]))],
    [/^Which number rounds to ([\d,]+) when rounded to the nearest ([a-z ]+)\?$/, ([t, u]) => exactlyOne((o) => round(N(o), SG[u]) === N(t))],
    [/^The rule is: round to the nearest ([a-z ]+)\. What number goes in place of the question mark\?$/, ([u]) => { const t = tableOf(p); expect(t.head).toEqual(["In", "Out"]); t.rows.forEach(([i, o], j) => { if (j !== t.ask) expect(round(N(i), SG[u])).toBe(o); }); return is(round(N(t.rows[t.ask!][0]), SG[u])); }],
    [/^Each Out number is the In number rounded\. What is the rule\?$/, () => { const t = tableOf(p); return exactlyOne((o) => t.rows.every(([i, v]) => round(N(i), SG[o.replace("Nearest ", "")]) === v)); }],
    [/^The rule is: round to the nearest ([a-z ]+)\. Which number could go in place of the question mark\?$/, ([u]) => { const t = tableOf(p), j = t.rows.findIndex(([i]) => i === "?"); t.rows.forEach(([i, o], x) => { if (x !== j) expect(round(N(i), SG[u])).toBe(o); }); return exactlyOne((o) => round(N(o), SG[u]) === t.rows[j][1]); }],
    [/^The rule is: round to the nearest ([a-z ]+)\. One Out number is wrong\. Which In number has the wrong Out\?$/, ([u]) => { const t = tableOf(p); expect(t.rows.filter(([i, o]) => round(N(i), SG[u]) !== o).length).toBe(1); return exactlyOne((o) => { const r = t.rows.find(([i]) => i === o)!; return round(N(o), SG[u]) !== r[1]; }); }],
    [/^What is the (greatest|least) whole number that rounds to ([\d,]+) when rounded to the nearest ([a-z ]+)\?$/, ([w, t, u]) => is(w === "greatest" ? N(t) + SG[u] / 2 - 1 : N(t) - SG[u] / 2)],
    [/^Which number rounds to ([\d,]+) when rounded to the nearest ([a-z ]+) and to ([\d,]+) when rounded to the nearest ([a-z ]+)\?$/, ([a, u, b, v]) => exactlyOne((o) => round(N(o), SG[u]) === N(a) && round(N(o), SG[v]) === N(b))],
    [/^(\w+) rounds ([\d,]+) to the nearest ([a-z ]+)\. First \1 rounds it to ([\d,]+), then rounds \4 to ([\d,]+)\. What is the right answer\?$/, ([, n, u, r1, r2]) => { expect(round(N(r1), SG[u])).toBe(N(r2)); expect(N(r2)).not.toBe(round(N(n), SG[u])); return is(round(N(n), SG[u])); }],
    [/^(\S+) rounds to ([\d,]+) when rounded to the nearest ([a-z ]+)\. What is the (digit|greatest digit|least digit) that can go in the box\?$/, ([b, t, u, w]) => { const ok = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].filter((d) => round(fillBox(b, d), SG[u]) === N(t)); if (w === "digit") expect(ok.length).toBe(1); return is(w.startsWith("least") ? Math.min(...ok) : Math.max(...ok)); }],
    // ---- tables ----
    [/^Which (town|park|farm) (?:has|had|picked) the (most|fewest) [a-z]+\?$/, ([, w]) => { const t = tableOf(p), v = t.rows.map(([, x]) => x), m = w === "most" ? Math.max(...v) : Math.min(...v); return exactlyOne((o) => t.rows.find(([l]) => l === o)![1] === m); }],
    [/^How many (?:towns|parks|farms) (?:have|had|picked) more than ([\d,]+) [a-z]+\?$/, ([x]) => is(tableOf(p).rows.filter(([, v]) => v > N(x)).length)],
    [/^Which (?:town|park|farm) (?:has|had|picked) more [a-z]+ than (\w+) but fewer than (\w+)\?$/, ([a, b]) => { const t = tableOf(p), v = (l: string) => t.rows.find(([x]) => x === l)![1]; return exactlyOne((o) => v(o) > v(a) && v(o) < v(b)); }],
    [/^Which list shows the (?:towns|parks|farms) from the most [a-z]+ to the fewest [a-z]+\?$/, () => { const t = tableOf(p); return exactlyOne((o) => o === [...t.rows].sort((a, b) => b[1] - a[1]).map(([l]) => l).join(", ")); }],
    [/^\w+ says (\w+) (?:has|had|picked) more [a-z]+ than (\w+) because (.+)\. Is \w+ right\?$/, ([a, b]) => {
      const t = tableOf(p), x = t.rows.find(([l]) => l === a)![1], y = t.rows.find(([l]) => l === b)![1];
      expect(x).toBeLessThan(y);
      const want = String(x).length < String(y).length ? `No: ${y.toLocaleString("en-US")} has more digits, so it is greater` : `No: the ${PL[[...dig(y).keys()].reverse().find((i) => dig(x)[i] !== dig(y)[i])!]} digits decide`;
      return exactlyOne((o) => o === want);
    }],
  ];
  for (const [re, f] of R) { const m = re.exec(Q); if (m) return f(m.slice(1)); }
  return null;
}

/** Every Grade 4 question, worked out again by its Topic's checker. */
function checkG4(q: Question, id: string): boolean {
  if (id.startsWith("g4-1.")) { const t1 = checkT1(q); expect(t1, `a Topic 1 question this test does not know: ${q.question}`).not.toBeNull(); return t1!; }
  return false;
}

/** The heavy check runs on the newest Grade 4 Topic only; G4_TOPIC=<n> another, MATH_ALL=1 every chapter. */
const NEWEST = String(Math.max(...G4.map((c) => Number(c.id.slice(3).split(".")[0]))));
const TOPIC = process.env.MATH_ALL ? "" : (process.env.G4_TOPIC ?? NEWEST);
// a chapter with Metric and US units (owner, 11 Dec 2026) is checked in both systems: its US version as "<id>/us"
const CHECKED = G4.filter((c) => c.id.startsWith(`g4-${TOPIC}${TOPIC ? "." : ""}`))
  .flatMap((c) => (c.us ? [c, { ...c, id: `${c.id}/us`, intro: c.us.intro, quiz: c.us.quiz }] : [c]));
/** The units of each system: a question (with its options, corrections and picture) uses one system only. */
const METRIC_U = /\b(\d+ (cm|m|km|mL|L|g|kg)|(square |sq )?(centimeters?|meters?|kilometers?|milliliters?|liters?|grams?|kilograms?))\b/;
const US_U = /\b(\d+ (in\.|ft|yd|mi|oz|lb|qt|gal|cups?|yards?|miles?|ounces?|pounds?|quarts?|gallons?)|(square |sq )?(inch|inches|foot|feet|yards|miles|ounces|pounds|quarts|gallons))\b/;
const RUNS = Number(process.env.G4_RUNS ?? 2000);

describe("Grade 4 chapters", () => {
  it("every chapter has its file, set 1 is its generator with seed 1, and introductions are short", () => {
    const g4 = COURSE.filter((e) => e.grade.id === "g4");
    expect(g4.map((e) => e.id)).toEqual(G4.map((c) => c.id));
    for (const c of G4) {
      const e = g4.find((x) => x.id === c.id)!, ch = loadChapter(e)!;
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
    const below = kindsOfGrade(G3.map((c) => ({ quiz: (r: () => number) => c.quiz(r).map(plain) })), seeded), g2 = kindsOfGrade(G2, seeded), repeats = new Set<string>(), rules = new Set<string>();
    for (const [k, v] of g2) { if (!below.has(k)) below.set(k, new Set()); for (const x of v) below.get(k)!.add(x); }
    for (const c of CHECKED) {
      const all: Question[][] = [];
      const rnd = seeded(2026);
      // the introduction never answers a question: no sum or difference written in it is in a question or an answer,
      // and no worked result in bold is an answer (numbers compared without commas)
      const text = dc(c.intro.map((p) => p.text).join(" "));
      const exprs = [...text.matchAll(/(\d+) ([+−]) (\d+)/g)].map((x) => x[0]);
      const bolds = [...text.matchAll(/\*\*(.+?)\*\*/g)].map((x) => x[1]);
      for (let k = 0; k < RUNS; k++) {
        const qs = c.quiz(rnd), pq = qs.map(plain);
        expect(qs.map((q) => `${q.level}:${q.points}`), c.id).toEqual(LEVELS);
        expect(new Set(qs.map((q) => JSON.stringify([q.question, q.answer]))).size, c.id).toBe(6);
        // pedagogical rules: mixed practice (two kinds at least), nothing Grade 3 or Grade 2 asks with the same numbers
        if (new Set(pq.map(questionKind)).size < 2) rules.add(`${c.id}: one kind of question only`);
        if (all.length < 300) all.push(pq);
        for (const q of pq) if (repeatsBelow(q, below, 10)) repeats.add(`${c.id}: ${kindOf(q.question)}`);
        for (const q of qs) {
          expect([q.say, q.speak], q.question).toEqual([undefined, undefined]);
          expect(new Set([q.answer, ...q.wrong.map((w) => w.option)]).size, q.question).toBe(4);
          expect(q.right.startsWith(q.answer), q.right).toBe(true);
          for (const w of q.wrong) { expect(w.text.length, q.question).toBeGreaterThan(15); expect(w.text[0], w.text).toBe(w.text[0].toUpperCase()); }
          for (const o of [q.answer, ...q.wrong.map((w) => w.option)]) expect(/(^|[^\d])-\d/.test(o), `${q.question}: ${o}`).toBe(false);
          // every number past 999 in a question, an option or a correction is written with commas
          for (const t of [q.question, q.right, ...q.wrong.flatMap((w) => [w.option, w.text])]) expect(/\d{4}/.test(t), `no comma: ${t}`).toBe(false);
          expect(checkG4(q, c.id), `a Grade 4 question this test does not know: ${q.question}`).toBe(true);
          if (c.id.endsWith("/us") || G4.find((x) => x.id === c.id)?.us) {
            const all = JSON.stringify(q), other = c.id.endsWith("/us") ? METRIC_U : US_U;
            expect(other.exec(all)?.[0], `${c.id}: the other system's unit in ${q.question}`).toBeUndefined();
          }
          // whole numbers only: 400000 + 1000 is not in 400000 + 10000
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
