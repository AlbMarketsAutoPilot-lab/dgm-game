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
import type { CountPic, Share } from "../src/render/art-count";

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
    [/^Which number has an? (\d) with a value of ([\d,]+)\?$/, ([d, v]) => exactlyOne((o) => Number(d) * 10 ** onlyDigit(N(o), Number(d)) === N(v))],
    [/^Which number has an? (\d) in the ([a-z ]+) place\?$/, ([d, pl]) => exactlyOne((o) => onlyDigit(N(o), Number(d)) === PL.indexOf(pl))],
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

// ---- Topic 2: an independent reader of sums and differences ----
const fmt = (n: number) => n.toLocaleString("en-US");
/** The value of "1,234 + (5,678 − 90)": numbers with commas, +, − and ( ). */
const ev = (e: string): number => {
  const t = e.match(/\d[\d,]*|[+−()]/g) ?? [];
  expect(t.join(""), e).toBe(e.replace(/ /g, ""));
  let i = 0;
  const atom = (): number => { const x = t[i++]; if (x === "(") { const v = sum(); expect(t[i++]).toBe(")"); return v; } return N(x); };
  const sum = (): number => { let v = atom(); while (t[i] === "+" || t[i] === "−") { const op = t[i++]; v = op === "+" ? v + atom() : v - atom(); } return v; };
  const v = sum(); expect(i, e).toBe(t.length); return v;
};
const trueEq = (o: string) => { const s = o.split(" = "); return s.length === 2 && ev(s[0]) === ev(s[1]); };
/** n (or the blank) in "L = R", where it stands once and only + and − are used. */
const solve = (l: string, r: string) => { const f = (x: number) => ev(l.replace(/\bn\b|___/g, fmt(x))) - ev(r.replace(/\bn\b|___/g, fmt(x))); expect(`${l} ${r}`.match(/\bn\b|___/g)?.length).toBe(1); return f(0) / (f(0) - f(1)); };
const estimate = (e: string, u: number) => ev(e.replace(/\d[\d,]*/g, (x) => fmt(round(N(x), u))));
const sideOf = (s: string) => s.replace(/[()]/g, "");
/** the property an addition equation shows: the same numbers in another order, or the same order grouped another way */
const propOf = (eq: string) => {
  const [l, r] = eq.split(" = "), tl = sideOf(l).split(" + "), tr = sideOf(r).split(" + ");
  if (eq.includes("−") || [...tl].sort().join() !== [...tr].sort().join()) return null;
  return tl.join() === tr.join() ? (l !== r ? "Associative property" : null) : "Commutative property";
};
/** "More: both numbers were rounded down", …: what rounding each number does to the estimate */
const compWant = (a: number, b: number, op: string, u: number) => {
  const up = (x: number) => round(x, u) > x;
  if (op === "+") { expect(up(a), `${a} ${b}`).toBe(up(b)); return up(a) ? "Less: both numbers were rounded up" : "More: both numbers were rounded down"; }
  expect(up(a), `${a} ${b}`).not.toBe(up(b));
  return up(a) ? "Less: the first number was rounded up and the second down" : "More: the first number was rounded down and the second up";
};

/** Topic 2: Fluently Add and Subtract Multi-Digit Whole Numbers. */
function checkT2(q: Question): boolean | null {
  const opts = [q.answer, ...q.wrong.map((w) => w.option)], Q = q.question;
  const exactlyOne = (ok: (o: string) => boolean) => { expect(opts.filter(ok), Q).toEqual([q.answer]); return true; };
  const is = (n: number) => { expect(Number.isInteger(n) && n >= 0 && n <= 1000000, `${Q}: ${n}`).toBe(true); return exactlyOne((o) => isNum(o) && N(o) === n); };
  const U = (u: string) => SG[u];
  /** a missing-digit equation: the digits that make it true, by trying every digit in every box */
  const boxes = (eq: string, ds: number[]) => { let i = 0; const f = eq.replace(/□/g, () => String(ds[i++])); expect(i).toBe(ds.length); return trueEq(f.replace(/ ([+−]) /, " $1 ")); };
  const allFills = (eq: string, k: number) => { const out: string[] = []; for (let x = 0; x < 10 ** k; x++) { const ds = String(x).padStart(k, "0").split("").map(Number); if (boxes(eq, ds)) out.push(ds.join(" and ")); } return out; };
  const R: [RegExp, (m: string[]) => boolean][] = [
    // ---- equation stories: n is the unknown ----
    ...([
      [/^(A [a-z ]+?) had ([\d,]+) ([a-z ]+)\. It got n more \3\. Now it has ([\d,]+) \3\. (.+)$/, (m: string[]) => [N(m[3]) - N(m[1]), m[4]]],
      [/^(\w+) had n ([a-z ]+)\. \1 gave away ([\d,]+) \2 and has ([\d,]+) left\. (.+)$/, (m: string[]) => [N(m[2]) + N(m[3]), m[4]]],
      [/^(A [a-z ]+?) had ([\d,]+) ([a-z ]+)\. It sold n \3 and has ([\d,]+) \3 left\. (.+)$/, (m: string[]) => [N(m[1]) - N(m[3]), m[4]]],
      [/^(\w+ School) collected ([\d,]+) ([a-z ]+)\. That is ([\d,]+) more \3 than (\w+ School) collected\. \5 collected n \3\. (.+)$/, (m: string[]) => [N(m[1]) - N(m[3]), m[5]]],
    ] as [RegExp, (m: string[]) => [number, string]][]).map(([re, f]): [RegExp, (m: string[]) => boolean] => [re, (m) => {
      const [truth, end] = f(m), use = /^Use the equation (.+) = (.+) to find n\. What is n\?$/.exec(end);
      if (use) { expect(solve(use[1], use[2]), Q).toBe(truth); return is(truth); }
      expect(end).toBe("Which equation can you use to find n?");
      return exactlyOne((o) => { const s = o.split(" = "); return s.length === 2 && solve(s[0], s[1]) === truth; });
    }]),
    // ---- mental math and properties ----
    [/^What is ([\d,+−() ]+)\?$/, ([e]) => is(ev(e))],
    [/^Find ([\d,+−() ]+) mentally\.$/, ([e]) => is(ev(e))],
    [/^Use properties to add mentally: ([\d,+ ]+)\. What is the sum\?$/, ([e]) => is(ev(e))],
    [/^What is ([\d,]+) \+ ([\d,]+)\? Think of \1 as ([\d,]+) − (\d)\.$/, ([a, b, t, k]) => { expect(N(t) - N(k)).toBe(N(a)); return is(N(a) + N(b)); }],
    [/^(\w+) adds ([\d,]+) \+ ([\d,]+) by adding (\d) to \2 and taking \4 from \3\. What is the sum\?$/, ([, a, b, k]) => { expect((N(a) + N(k)) % 10000).toBe(0); return is(N(a) + N(b)); }],
    [/^To add ([\d,+ ]+) mentally, which two numbers make a whole thousand when you add them first\?$/, ([e]) => { const t = e.split(" + "); return exactlyOne((o) => { const m = /^([\d,]+) and ([\d,]+)$/.exec(o); return !!m && m[1] !== m[2] && t.includes(m[1]) && t.includes(m[2]) && (N(m[1]) + N(m[2])) % 1000 === 0; }); }],
    [/^What number makes this true\? (.+) = (.+)$/, ([l, r]) => is(solve(l, r))],
    [/^(.+) = (.+)\. What is n\?$/, ([l, r]) => is(solve(l, r))],
    [/^Which property does (.+) show\?$/, ([eq]) => { expect(trueEq(eq)).toBe(true); const p = propOf(eq); expect(p, eq).not.toBeNull(); return exactlyOne((o) => o === p); }],
    [/^Which equation shows the (commutative|associative) property of addition\?$/, ([w]) => exactlyOne((o) => trueEq(o) && propOf(o) === `${w[0].toUpperCase()}${w.slice(1)} property`)],
    [/^Which is true\?$/, () => exactlyOne(trueEq)],
    [/^(\w+) says ([\d,]+) − ([\d,]+) = \3 − \2, because the order of the numbers never changes the answer\. Is \1 right\?$/, ([, a, b]) => { expect(N(a)).toBeGreaterThan(N(b)); return exactlyOne((o) => o === "No: the order matters when you subtract"); }],
    [/^Which has the same value as (.+)\?$/, ([e]) => exactlyOne((o) => ev(o) === ev(e))],
    // ---- add and subtract ----
    [/^The difference of two numbers is ([\d,]+)\. The (greater|smaller) number is ([\d,]+)\. What is the (?:smaller|greater) number\?$/, ([d, w, x]) => is(w === "greater" ? N(x) - N(d) : N(x) + N(d))],
    [/^Which (addition|subtraction) has a (?:sum|difference) of ([\d,]+)\?$/, ([w, x]) => exactlyOne((o) => o.includes(w === "addition" ? "+" : "−") && ev(o) === N(x))],
    [/^(\w+) adds ([\d,]+) \+ ([\d,]+) and gets ([\d,]+)\. \1 forgot to carry a 1\. What is the right sum\?$/, ([, a, b, w]) => { expect(N(w)).not.toBe(N(a) + N(b)); return is(N(a) + N(b)); }],
    [/^(\w+) subtracts ([\d,]+) − ([\d,]+) and gets ([\d,]+)\. \1 [a-z0-9 ,]+\. What is the right difference\?$/, ([, a, b, w]) => { expect(N(w)).not.toBe(N(a) - N(b)); return is(N(a) - N(b)); }],
    [/^(\w+) finds ([\d,]+) − ([\d,]+) by taking 1 from both numbers: ([\d,]+) − ([\d,]+)\. What is the difference\?$/, ([, a, b, c, d]) => { expect([N(c), N(d)]).toEqual([N(a) - 1, N(b) - 1]); return is(N(a) - N(b)); }],
    [/^([\d,]+) − ([\d,]+) = ([\d,]+)\. Which addition checks the answer\?$/, ([a, b, d]) => { expect(N(a) - N(b)).toBe(N(d)); return exactlyOne((o) => /^[\d,]+ \+ [\d,]+ = [\d,]+$/.test(o) && trueEq(o) && o.endsWith(` = ${a}`)); }],
    [/^What digit goes in the box\? (.+)$/, ([eq]) => { const all = allFills(eq, 1); expect(all.length, eq).toBe(1); return exactlyOne((o) => o === all[0]); }],
    [/^What digits go in the boxes, from left to right\? (.+)$/, ([eq]) => { const all = allFills(eq, 2); expect(all.length, eq).toBe(1); return exactlyOne((o) => o === all[0]); }],
    // ---- estimates ----
    [/^Round each number to the nearest ([a-z ]+) to estimate (.+)\. What is the estimate\?$/, ([u, e]) => is(estimate(e, U(u)))],
    [/^Which (sum|difference) is about ([\d,]+) when each number is rounded to the nearest ([a-z ]+)\?$/, ([w, t, u]) => exactlyOne((o) => o.includes(w === "sum" ? "+" : "−") && estimate(o, U(u)) === N(t))],
    [/^\w+ rounds each number to the nearest ([a-z ]+) to estimate ([\d,]+) ([+−]) ([\d,]+)\. Is the exact (?:sum|difference) more or less than the estimate\?$/, ([u, a, op, b]) => exactlyOne((o) => o === compWant(N(a), N(b), op, U(u)))],
    [/^(\w+) says (([\d,]+) [+−] [\d,]+) = ([\d,]+)\. Round each number to the nearest ([a-z ]+) to check\. Is \1's answer reasonable\?$/, ([, e, , c, u]) => {
      const x = ev(e), est = estimate(e, U(u)); expect(N(c) === x || Math.abs(N(c) - x) >= 10 * U(u), Q).toBe(true);
      return exactlyOne((o) => o === `${Math.abs(N(c) - est) <= 2 * U(u) ? "Yes" : "No"}: the estimate is ${fmt(est)}`);
    }],
    // ---- stories ----
    [/^(A [a-z ]+?) counted ([\d,]+) ([a-z ]+?) ((?:on|in) \w+), ([\d,]+) \3 ((?:on|in) \w+) and ([\d,]+) \3 ((?:on|in) \w+)\. (.+)$/, ([, a, w, , b, , c, , end]) => {
      if (end === `How many ${w} did it count in all?`) return is(N(a) + N(b) + N(c));
      const m = /^Round each number to the nearest ([a-z ]+)\. About how many (.+) did it count in all\?$/.exec(end)!; expect(m[2]).toBe(w);
      return is([a, b, c].reduce((t, x) => t + round(N(x), U(m[1])), 0));
    }],
    [/^(A [a-z ]+?) counted ([\d,]+) ([a-z ]+?) ((?:on|in) \w+) and ([\d,]+) \3 ((?:on|in) \w+)\. (.+)$/, ([, a, w, d1, b, d2, end]) => {
      const v: Record<string, number> = { [d1]: N(a), [d2]: N(b) };
      if (end === `How many ${w} did it count in all?`) return is(N(a) + N(b));
      let m = /^(?:Round each number to the nearest ([a-z ]+)\. About how|How) many (more|fewer) (.+?) did it count ((?:on|in) \w+) than ((?:on|in) \w+)\?$/.exec(end);
      if (m) { expect(m[3]).toBe(w); const r = (x: number) => (m![1] ? round(x, U(m![1])) : x), d = r(v[m[4]]) - r(v[m[5]]); expect(v[m[4]] > v[m[5]]).toBe(m[2] === "more"); return is(Math.abs(d)); }
      m = /^Round each number to the nearest ([a-z ]+)\. About how many (.+) did it count in all\?$/.exec(end);
      if (m) { expect(m[2]).toBe(w); return is(round(N(a), U(m[1])) + round(N(b), U(m[1]))); }
      m = /^\w+ rounds each number to the nearest ([a-z ]+) to estimate the total\. Is the exact total more or less than the estimate\?$/.exec(end);
      if (m) return exactlyOne((o) => o === compWant(N(a), N(b), "+", U(m![1])));
      m = /^\w+ rounds each number to the nearest ([a-z ]+) to estimate how many more (.+?) it counted ((?:on|in) \w+) than ((?:on|in) \w+)\. Is the exact difference more or less than the estimate\?$/.exec(end)!;
      expect(m[2]).toBe(w); expect(v[m[3]]).toBeGreaterThan(v[m[4]]);
      return exactlyOne((o) => o === compWant(v[m![3]], v[m![4]], "−", U(m![1])));
    }],
    [/^(\w+) had some ([a-z ]+)\. \1 gave away ([\d,]+) \2 and has ([\d,]+) left\. How many \2 did \1 have at first\?$/, ([, , a, b]) => is(N(a) + N(b))],
    [/^(\w+) read ([\d,]+) pages last month and ([\d,]+) pages this month\. How many pages did \1 read in the two months\?$/, ([, a, b]) => is(N(a) + N(b))],
    [/^(\w+ School) collected ([\d,]+) ([a-z ]+)\. (\w+ School) collected ([\d,]+) (more|fewer) \3 than \1\. How many \3 did (they collect in all|\4 collect)\?$/, ([, a, , , b, w, e]) => { const y = w === "more" ? N(a) + N(b) : N(a) - N(b); return is(e.startsWith("they") ? N(a) + y : y); }],
    [/^(\w+ School) collected ([\d,]+) ([a-z ]+)\. (\w+ School) collected ([\d,]+) fewer \3 than \1, and (\w+ School) collected ([\d,]+) more \3 than \4\. How many \3 did \6 collect\?$/, ([, a, , , b, , c]) => is(N(a) - N(b) + N(c))],
    [/^(\w+ School) collected ([\d,]+) ([a-z ]+) and (\w+ School) collected ([\d,]+) \3\. How many (more|fewer) \3 did (\w+ School) collect than (\w+ School)\?$/, ([x, a, , y, b, w, p, r]) => { const v: Record<string, number> = { [x]: N(a), [y]: N(b) }; expect(v[p] > v[r]).toBe(w === "more"); return is(Math.abs(v[p] - v[r])); }],
    [/^(\w+ School) collected ([\d,]+) ([a-z ]+)\. That is ([\d,]+) (more|fewer) \3 than (\w+ School) collected\. How many \3 did \6 collect\?$/, ([, a, , b, w]) => is(w === "more" ? N(a) - N(b) : N(a) + N(b))],
    [/^A factory made ([\d,]+) ([a-z ]+)\. It shipped ([\d,]+) of them\. (?:Round each number to the nearest ([a-z ]+)\. About how|How) many \2 are left\?$/, ([a, , b, u]) => is(u ? round(N(a), U(u)) - round(N(b), U(u)) : N(a) - N(b))],
    [/^A store had ([\d,]+) ([a-z ]+)\. It sold ([\d,]+) \2 in May and ([\d,]+) \2 in June\. (?:Round each number to the nearest ([a-z ]+)\. About how|How) many \2 are left\?$/, ([a, , b, c, u]) => { const r = (x: string) => (u ? round(N(x), U(u)) : N(x)); return is(r(a) - r(b) - r(c)); }],
    [/^(A [a-z ]+?) had ([\d,]+) ([a-z ]+)\. After it (got some more|sold some), it had ([\d,]+) \3( left)?\. How many \3 did it (get|sell)\?$/, ([, a, , w, b, , v]) => { expect(w.startsWith("got")).toBe(v === "get"); return is(v === "get" ? N(b) - N(a) : N(a) - N(b)); }],
    [/^(\w+ School) collected ([\d,]+) ([a-z ]+) in March and ([\d,]+) \3 in April\. It gave away ([\d,]+) \3\. How many \3 does it have left\?$/, ([, a, , b, c]) => is(N(a) + N(b) - N(c))],
    [/^(A [a-z ]+?) had ([\d,]+) ([a-z ]+)\. It sold ([\d,]+) \3 and then got ([\d,]+) more\. How many \3 does it have now\?$/, ([, a, , b, c]) => is(N(a) - N(b) + N(c))],
    [/^(A [a-z ]+?) had ([\d,]+) ([a-z ]+)\. It sold ([\d,]+) \3 on Monday and ([\d,]+) on Tuesday, then got ([\d,]+) more\. How many \3 does it have now\?$/, ([, a, , b, c, d]) => is(N(a) - N(b) - N(c) + N(d))],
    [/^(\w+ School) wants to collect ([\d,]+) ([a-z ]+)\. It collected ([\d,]+) \3 in March and ([\d,]+) \3 in April\. (?:Round each number to the nearest ([a-z ]+)\. About how|How) many more \3 does it need\?$/, ([, g, , a, b, u]) => { const r = (x: string) => (u ? round(N(x), U(u)) : N(x)); return is(N(g) - r(a) - r(b)); }],
  ];
  for (const [re, f] of R) { const m = re.exec(Q); if (m) return f(m.slice(1)); }
  return null;
}

// ---- Topic 3: an independent reader of products ----
/** The value of "7 × (3,000 + 600) − 4 × 2": numbers with commas, +, −, × and ( ); × before + and −. */
const ev3 = (e: string): number => {
  const t = e.match(/\d[\d,]*|[+−×()]/g) ?? [];
  expect(t.join(""), e).toBe(e.replace(/ /g, ""));
  let i = 0;
  const atom = (): number => { const x = t[i++]; if (x === "(") { const v = sum(); expect(t[i++]).toBe(")"); return v; } return N(x); };
  const prod = (): number => { let v = atom(); while (t[i] === "×") { i++; v *= atom(); } return v; };
  const sum = (): number => { let v = prod(); while (t[i] === "+" || t[i] === "−") { const op = t[i++]; v = op === "+" ? v + prod() : v - prod(); } return v; };
  const v = sum(); expect(i, e).toBe(t.length); return v;
};
/** "A = B = C" with one ___ somewhere: the number for the blank that makes every side equal (the others must be equal already). */
const solveChain = (eq: string) => {
  const sides = eq.split(" = "), b = sides.findIndex((x) => x.includes("___")), vals = sides.filter((_, i) => i !== b).map(ev3);
  expect(new Set(vals).size, eq).toBe(1); expect(eq.match(/___/g)?.length, eq).toBe(1);
  const f = (x: number) => ev3(sides[b].replace("___", fmt(x))) - vals[0];
  return f(0) / (f(0) - f(1));
};
/** the place-value parts of n, greatest first, without zeros */
const pvParts = (n: number) => dig(n).map((d, i) => d * 10 ** i).filter((x) => x > 0).reverse();
const isPart = (x: number) => /^[1-9]0*$/.test(String(x));
/** which property an equation shows: 1 × n (identity), a sum split (distributive), ( ) (associative), else the order (commutative) */
const propName = (eq: string) => { expect(ev3(eq.split(" = ")[0]), eq).toBe(ev3(eq.split(" = ")[1])); return /^1 × /.test(eq) ? "Identity property" : eq.includes("+") ? "Distributive property" : eq.includes("(") ? "Associative property" : "Commutative property"; };
const MORE3 = ["More: the number was rounded down", "Less: the number was rounded up"];
const UNITS: Record<string, number> = { ten: 10, hundred: 100, thousand: 1000 };

/** Topic 3: Use Strategies and Properties to Multiply by 1-Digit Numbers. */
function checkT3(q: Question): boolean | null {
  const opts = [q.answer, ...q.wrong.map((w) => w.option)], Q = q.question, p = q.pic as CountPic | undefined;
  const exactlyOne = (ok: (o: string) => boolean) => { expect(opts.filter(ok), Q).toEqual([q.answer]); return true; };
  const is = (n: number) => { expect(Number.isInteger(n) && n >= 0 && n <= 1000000, `${Q}: ${n}`).toBe(true); return exactlyOne((o) => isNum(o) && N(o) === n); };
  const grid = () => { if (p?.kind !== "area") throw new Error(`no grid: ${Q}`); expect(p.parts[0]).toBe(10); expect(p.side).toBe(p.rows); return p; };
  const model = () => { if (p?.kind !== "amodel") throw new Error(`no area model: ${Q}`); expect(p.wide).toBe(true); p.top.forEach((t) => expect(isPart(t), Q).toBe(true)); p.show.forEach((v, i) => { if (v !== null) expect(v, Q).toBe(p.top[i] * p.side); }); return p; };
  const teenGrid = (k: string, n: string) => { const g = grid(); expect([g.rows, 10 + g.parts[1]]).toEqual([N(k), N(n)]); g.inner.forEach((v, i) => { if (typeof v === "number") expect(v).toBe(g.rows * g.parts[i]); }); return g; };
  const facts = (pre: string) => pre.split(/[;,] /).forEach((f) => { const [l, r] = f.split(" = "); expect(ev3(l), pre).toBe(ev3(r)); });
  const st = (a: string, b: string) => is(N(a) * N(b));
  const R: [RegExp, (m: string[]) => boolean][] = [
    // ---- multiples of 10, 100, 1,000 ----
    [/^(\d+) × (\d+) = ([\d,]+)\. How much is (.+)\?$/, ([a, b, c, e]) => { expect(N(a) * N(b)).toBe(N(c)); return is(ev3(e)); }],
    [/^How many zeros are at the end of the product (.+)\?$/, ([e]) => is(String(ev3(e)).length - String(ev3(e)).replace(/0+$/, "").length)],
    [/^Which product is ([\d,]+)\?$/, ([n]) => exactlyOne((o) => ev3(o) === N(n))],
    [/^Find the product: (.+)\.$/, ([e]) => is(ev3(e))],
    [/^(.+) is how many thousands\?$/, ([e]) => { expect(ev3(e) % 1000).toBe(0); return is(ev3(e) / 1000); }],
    [/^A factory fills (\d+) trucks with ([\d,]+) bottles in each truck\. How many bottles does it fill\?$/, ([a, b]) => st(a, b)],
    [/^(\w+) has (\d+) boxes with ([\d,]+) beads in each box\. How many beads does \1 have\?$/, ([, a, b]) => st(a, b)],
    [/^A stadium sells ([\d,]+) tickets for each of (\d+) games\. How many tickets does it sell\?$/, ([a, b]) => st(a, b)],
    [/^How much greater is (.+) than (.+)\?$/, ([a, b]) => is(ev3(a) - ev3(b))],
    // ---- estimates ----
    [/^Round ([\d,]+) to the nearest (\w+) to estimate (\d+) × \1\. What is the estimate\?$/, ([n, u, k]) => is(N(k) * round(N(n), UNITS[u]))],
    [/^(\d+) × ([\d,]+) is between which two numbers\?$/, ([k, n]) => exactlyOne((o) => { const [x, y] = o.split(" and ").map(N); return x < N(k) * N(n) && N(k) * N(n) < y; })],
    [/^\w+ estimates (\d+) × ([\d,]+) by rounding \2 to ([\d,]+)\. Is the exact product more or less than ([\d,]+)\?$/, ([k, n, r, e]) => {
      expect(round(N(n), 10 ** (String(N(n)).length - 1))).toBe(N(r)); expect(N(k) * N(r)).toBe(N(e));
      return exactlyOne((o) => o === MORE3[N(r) < N(n) ? 0 : 1]);
    }],
    [/^\w+ says (\d+) × ([\d,]+) = ([\d,]+)\. Use an estimate: is that reasonable\?$/, ([k, n, c]) => {
      const x = N(k) * N(n), E = N(k) * round(N(n), 10 ** (String(N(n)).length - 1)); expect(N(c) === x || Math.abs(N(c) - x) > x / 2, Q).toBe(true);
      return exactlyOne((o) => o === `${N(c) === x ? "Yes" : "No"}: the estimate is ${fmt(E)}`);
    }],
    [/^A printer makes (\d+) copies of a book with ([\d,]+) pages\. Round \2 to the nearest (\w+)\. About how many pages does it print\?$/, ([k, n, u]) => is(N(k) * round(N(n), UNITS[u]))],
    [/^A zoo sells ([\d,]+) tickets each day for (\d+) days\. Round \1 to the nearest (\w+)\. About how many tickets does it sell\?$/, ([n, k, u]) => is(N(k) * round(N(n), UNITS[u]))],
    // ---- partial products, expanded form ----
    [/^Use (?:partial products|expanded form) to find (.+)\.$/, ([e]) => is(ev3(e))],
    [/^Which partial products give (\d+) × ([\d,]+)\?$/, ([k, n]) => exactlyOne((o) => o === pvParts(N(n)).map((x) => fmt(N(k) * x)).join(" + "))],
    [/^Which shows (\d+) × ([\d,]+) using expanded form\?$/, ([k, n]) => exactlyOne((o) => o === pvParts(N(n)).map((x) => `(${k} × ${fmt(x)})`).join(" + "))],
    // ---- grids ----
    [/^The grid shows (\d+) × (\d+) split into two parts\. What is \1 × \2\?$/, ([k, n]) => { teenGrid(k, n); return is(N(k) * N(n)); }],
    [/^The grid shows (\d+) × (\d+)\. What number goes in the part with the question mark\?$/, ([k, n]) => { const g = teenGrid(k, n); expect(g.inner[1]).toBe("?"); return is(N(k) * (N(n) - 10)); }],
    [/^Which shows how the grid splits (\d+) × (\d+)\?$/, ([k, n]) => { teenGrid(k, n); return exactlyOne((o) => ev3(o) === N(k) * N(n)); }],
    [/^The grid has (\d+) rows\. What number goes where the question mark is on top\?$/, ([k]) => { const g = grid(); expect(g.rows).toBe(N(k)); expect(g.top[1]).toBe("?"); expect(g.inner[0]).toBe(10 * g.rows); return is((g.inner[1] as number) / g.rows); }],
    [/^(\d+) × (\d+) is \1 × 10 plus how much more\?$/, ([k, n]) => { teenGrid(k, n); return is(N(k) * (N(n) - 10)); }],
    [/^The grid shows (\d+) × (\d+)\. How much more is \1 × (\d+) than \1 × \2\?$/, ([k, a, b]) => { teenGrid(k, a); return is(N(k) * (N(b) - N(a))); }],
    // ---- area models ----
    [/^Which multiplication does this area model show\?$/, () => { const m = model(); return exactlyOne((o) => o === `${m.side} × ${fmt(m.top.reduce((a, b) => a + b, 0))}`); }],
    [/^An area model for (\d+) × ([\d,]+) splits \2 by place value\. Which numbers go on top\?$/, ([, n]) => exactlyOne((o) => { const l = o.split(/, | and /).map(N); return l.reduce((a, b) => a + b, 0) === N(n) && l.every(isPart) && l.every((x, i) => i === 0 || String(x).length < String(l[i - 1]).length); })],
    [/^Which sum matches this area model\?$/, () => { const m = model(); expect(m.blank).toBe(true); return exactlyOne((o) => o === m.top.map((t) => fmt(t * m.side)).join(" + ")); }],
    [/^This area model shows a number times ([\d,]+)\. What number goes where the question mark is\?$/, ([n]) => { const m = model(); expect(m.askSide).toBe(true); expect(m.top.reduce((a, b) => a + b, 0)).toBe(N(n)); return is(m.side); }],
    [/^What is (\d+) × ([\d,]+)\? Add the parts of the area model\.$/, ([k, n]) => { const m = model(); expect([m.side, m.top.reduce((a, b) => a + b, 0)]).toEqual([N(k), N(n)]); expect(m.show.every((v) => v !== null)).toBe(true); return is(m.show.reduce((a, b) => a! + b!, 0)!); }],
    [/^The area model shows (\d+) × ([\d,]+)\. What product goes in the part with the question mark\?$/, ([k, n]) => { const m = model(); expect([m.side, m.top.reduce((a, b) => a + b, 0)]).toEqual([N(k), N(n)]); const j = m.show.indexOf(null); expect(m.show.filter((v) => v === null).length).toBe(1); return is(m.top[j] * m.side); }],
    [/^What number goes where the question mark is on top of the area model\?$/, () => { const m = model(); const j = m.askTop!; expect(j).toBeGreaterThanOrEqual(0); return is(m.show[j]! / m.side); }],
    [/^The whole area model is ([\d,]+)\. What product goes in the part with the question mark\?$/, ([w]) => { const m = model(); expect(m.side * m.top.reduce((a, b) => a + b, 0)).toBe(N(w)); expect(m.show.filter((v) => v === null).length).toBe(1); return is(N(w) - m.show.reduce((a, b) => a! + (b ?? 0), 0)!); }],
    // ---- the standard way ----
    [/^\w+ found (\d+) × ([\d,]+) = ([\d,]+)\. What is the right product\?$/, ([k, n, b]) => { expect(N(b)).not.toBe(N(k) * N(n)); return is(N(k) * N(n)); }],
    [/^What digit goes in the box\? (\d+) × (\S+) = ([\d,]+)$/, ([k, b, P]) => exactlyOne((o) => /^\d$/.test(o) && !(b.startsWith("□") && o === "0") && N(k) * fillBox(b, Number(o)) === N(P))],
    // ---- stories ----
    [/^A bakery bakes (\d+) trays of ([\d,]+) rolls\. How many rolls does it bake\?$/, ([a, b]) => st(a, b)],
    [/^A stadium has (\d+) sections with ([\d,]+) seats in each section\. How many seats does it have\?$/, ([a, b]) => st(a, b)],
    [/^(\w+) fills (\d+) albums with ([\d,]+) stamps in each\. How many stamps does \1 put in the albums\?$/, ([, a, b]) => st(a, b)],
    [/^A factory packs ([\d,]+) bottles in each of (\d+) trucks\. How many bottles does it pack\?$/, ([a, b]) => st(a, b)],
    [/^A library has ([\d,]+) comic books\. It has (\d+) times as many storybooks\. How many storybooks does it have\?$/, ([a, b]) => st(a, b)],
    [/^A zoo had ([\d,]+) visitors on Monday and (\d+) times as many on Saturday\. How many visitors came on Saturday\?$/, ([a, b]) => st(a, b)],
    [/^A card shop has (\d+) boxes of ([\d,]+) cards\. It sells ([\d,]+) cards\. How many cards are left\?$/, ([a, b, c]) => is(N(a) * N(b) - N(c))],
    [/^A farm packs (\d+) crates of ([\d,]+) apples and (\d+) crates of ([\d,]+) pears\. How many pieces of fruit does it pack\?$/, ([a, b, c, d]) => is(N(a) * N(b) + N(c) * N(d))],
    [/^Store A sold (\d+) packs of ([\d,]+) cards\. Store B sold (\d+) packs of ([\d,]+) cards\. How many more cards did Store A sell\?$/, ([a, b, c, d]) => is(N(a) * N(b) - N(c) * N(d))],
    [/^A farm plants (\d+) rows of (\d+) trees\. Later (\d+) trees are moved to a park\. How many trees are still on the farm\?$/, ([a, b, c]) => is(N(a) * N(b) - N(c))],
    [/^A school has (\d+) tablets\. The library has (\d+) times as many tablets\. How many tablets do the school and the library have in all\?$/, ([a, b]) => is(N(a) + N(a) * N(b))],
    [/^A class buys (\d+) packs of (\d+) pencils and (\d+) packs of (\d+) markers\. How many pencils and markers does it buy\?$/, ([a, b, c, d]) => is(N(a) * N(b) + N(c) * N(d))],
    [/^(\w+) has (\d+) bags of (\d+) marbles\. (\w+) has (\d+) bags of (\d+) marbles\. How many more marbles does \1 have than \4\?$/, ([, a, b, , c, d]) => is(N(a) * N(b) - N(c) * N(d))],
    [/^A coach orders (\d+) shirts for each player\. There are (\d+) teams of (\d+) players\. How many shirts does the coach order\?$/, ([a, b, c]) => is(N(a) * N(b) * N(c))],
    [/^A shop has (\d+) boxes of (\d+) cards\. It sells (\d+) cards and then gets (\d+) more boxes of \2 cards\. How many cards does it have now\?$/, ([a, b, c, d]) => is(N(a) * N(b) - N(c) + N(d) * N(b))],
    // ---- mental math and properties ----
    [/^Use properties to multiply mentally: (.+)\. What is the product\?$/, ([e]) => is(ev3(e))],
    [/^Use (\d+) = (\d+) × (\d+) to find (\d+) × \1 mentally\. What is the product\?$/, ([m, f, h, k]) => { expect(N(f) * N(h)).toBe(N(m)); return is(N(k) * N(m)); }],
    [/^Use compensation: think of (\d+) as (\d+) ([+−]) (\d+)\. What is (\d+) × \1\?$/, ([n, t, s, d, k]) => { expect(ev3(`${t} ${s} ${d}`)).toBe(N(n)); return is(N(k) * N(n)); }],
    [/^Which is a way to find (\d+) × (\d+) with compensation\?$/, ([k, n]) => exactlyOne((o) => ev3(o) === N(k) * N(n))],
    [/^\w+ finds (\d+) × (\d+) as \1 × (\d+) = ([\d,]+), then takes away (\d+): ([\d,]+)\. What is the right product\?$/, ([k, n, t, kt, d, b]) => { expect(N(k) * N(t)).toBe(N(kt)); expect(N(kt) - N(d)).toBe(N(b)); return is(N(k) * N(n)); }],
    [/^\w+ finds (\d+) × ([\d,]+) as (.+)\. What is \1 × \2\?$/, ([k, n, e]) => { expect(ev3(e)).toBe(N(k) * N(n)); return is(N(k) * N(n)); }],
    [/^Which property does (.+) show\?$/, ([eq]) => exactlyOne((o) => o === propName(eq))],
    [/^Which equation shows the (\w+) property\?$/, ([w]) => exactlyOne((o) => propName(o) === `${w[0].toUpperCase()}${w.slice(1)} property`)],
    [/^Which is NOT equal to (.+)\?$/, ([e]) => exactlyOne((o) => ev3(o) !== ev3(e))],
    [/^Which is equal to (.+)\?$/, ([e]) => exactlyOne((o) => ev3(o) === ev3(e))],
    // ---- generic: true facts, then a product or a blank ----
    [/^What is (.+)\?$/, ([e]) => is(ev3(e))],
    [/^(.+)\. What is (.+)\?$/, ([pre, e]) => { facts(pre); return is(ev3(e)); }],
    [/^(.+)\. What number goes in the blank\?$/, ([pre]) => { const l = pre.split("; "); l.filter((x) => !x.includes("___")).forEach(facts); return is(solveChain(l.find((x) => x.includes("___"))!)); }],
  ];
  for (const [re, f] of R) { const m = re.exec(Q); if (m) return f(m.slice(1)); }
  return null;
}

// ---- Topic 4: two-digit factors ----
const tn4 = (n: number) => n - (n % 10), on4 = (n: number) => n % 10;
const four4 = (a: number, b: number) => [tn4(a) * tn4(b), tn4(a) * on4(b), on4(a) * tn4(b), on4(a) * on4(b)];
const pOrd4 = (a: number, b: number) => [on4(b) * on4(a), on4(b) * tn4(a), tn4(b) * on4(a), tn4(b) * tn4(a)];
const r10 = (n: number) => { expect(n % 5, `${n} rounds one clear way`).not.toBe(0); return round(n, 10); };
const MORE4 = ["More: both factors were rounded down", "Less: both factors were rounded up"];
const c25 = (n: number) => round(n, 25);
function checkT4(q: Question): boolean | null {
  const Q = q.question, p = q.pic as CountPic | undefined, opts = [q.answer, ...q.wrong.map((w) => w.option)];
  const exactlyOne = (ok: (o: string) => boolean) => { expect(opts.filter(ok), Q).toEqual([q.answer]); return true; };
  const is = (n: number) => { expect(Number.isInteger(n) && n >= 0 && n <= 1000000, `${Q}: ${n}`).toBe(true); return exactlyOne((o) => isNum(o) && N(o) === n); };
  /** The area model of a × b split on both sides: b on top, a at the side, every part shown is its height times its width. */
  const model = () => {
    if (p?.kind !== "amodel" || !p.left) throw new Error(`no two-way area model: ${Q}`);
    expect(p.wide).toBe(true); expect(p.top.length).toBe(2); expect(p.left.length).toBe(2);
    [...p.top, ...p.left].forEach((t, i) => expect(i % 2 ? t >= 1 && t <= 9 : t % 10 === 0 && t >= 10 && t <= 90, Q).toBe(true));
    expect(p.side).toBe(p.left[0] + p.left[1]);
    p.show.forEach((v, i) => { if (v !== null) expect(v, Q).toBe(p.left![Math.floor(i / 2)] * p.top[i % 2]); });
    return { a: p.side, b: p.top[0] + p.top[1], m: p };
  };
  const ab = (a: string, b: string) => { const m = model(); expect([m.a, m.b]).toEqual([N(a), N(b)]); return m; };
  const st = (a: string, b: string) => is(N(a) * N(b));
  const est = (a: string, b: string) => r10(N(a)) * r10(N(b));
  const both = (a: string, b: string) => { const u = r10(N(a)) > N(a); expect(r10(N(b)) > N(b), `${Q}: both rounded the same way`).toBe(u); return MORE4[u ? 1 : 0]; };
  const R: [RegExp, (m: string[]) => boolean][] = [
    // ---- multiples of ten ----
    [/^Use the fact (\d+) × (\d+) = (\d+)\. What is (.+)\?$/, ([a, b, c, e]) => { expect(N(a) * N(b)).toBe(N(c)); return is(ev3(e)); }],
    [/^How many zeros are at the end of the product (.+)\?$/, ([e]) => is(String(ev3(e)).length - String(ev3(e)).replace(/0+$/, "").length)],
    [/^Find the product: (.+)\.$/, ([e]) => is(ev3(e))],
    [/^(.+) is how many thousands\?$/, ([e]) => { expect(ev3(e) % 1000).toBe(0); return is(ev3(e) / 1000); }],
    [/^Which product is ([\d,]+)\?$/, ([n]) => exactlyOne((o) => ev3(o) === N(n))],
    [/^A school buys (\d+) boxes of paper with ([\d,]+) sheets in each box\. How many sheets does it buy\?$/, ([a, b]) => st(a, b)],
    [/^An orchard has (\d+) rows with ([\d,]+) apple trees in each row\. How many apple trees are there\?$/, ([a, b]) => st(a, b)],
    [/^A printer makes (\d+) copies of a book with ([\d,]+) pages\. How many pages does it print\?$/, ([a, b]) => st(a, b)],
    // ---- two-digit times tens ----
    [/^To find (\d+) × (\d+), first find \1 × (\d+) = ([\d,]+)\. What is \1 × \2\?$/, ([n, m, d, p]) => { expect(10 * N(d)).toBe(N(m)); expect(N(n) * N(d)).toBe(N(p)); return is(N(n) * N(m)); }],
    [/^(\d+) × (\d+) is \1 × (\d+) tens\. How many tens is that\?$/, ([n, m, d]) => { expect(10 * N(d)).toBe(N(m)); return is(N(n) * N(d)); }],
    [/^\w+ found (\d+) × (\d+) = ([\d,]+)\. What is the right product\?$/, ([a, b, c]) => { expect(N(c)).not.toBe(N(a) * N(b)); return is(N(a) * N(b)); }],
    [/^How much greater is (.+) than (.+)\?$/, ([a, b]) => is(ev3(a) - ev3(b))],
    [/^Each of (\d+) buses carries (\d+) students to a game\. How many students ride the buses\?$/, ([a, b]) => st(a, b)],
    [/^A bakery packs (\d+) rolls in each of (\d+) crates\. How many rolls does it pack\?$/, ([a, b]) => st(a, b)],
    [/^A team sells (\d+) boxes of (\d+) cookies each\. How many cookies does it sell\?$/, ([a, b]) => st(a, b)],
    // ---- estimates ----
    [/^Round each factor to the nearest ten to estimate (\d+) × (\d+)\. What is the estimate\?$/, ([a, b]) => is(est(a, b))],
    [/^Which is the best estimate for (\d+) × (\d+) by rounding to tens\?$/, ([a, b]) => exactlyOne((o) => o === `${r10(N(a))} × ${r10(N(b))}`)],
    [/^(\d+) × (\d+) is between which two numbers\?$/, ([a, b]) => { const P = N(a) * N(b); expect(q.answer).toBe(`${fmt(tn4(N(a)) * tn4(N(b)))} and ${fmt((tn4(N(a)) + 10) * (tn4(N(b)) + 10))}`); return exactlyOne((o) => { const [x, y] = o.split(" and ").map(N); return x < P && P < y; }); }],
    [/^\w+ estimates (\d+) × (\d+) as (\d+) × (\d+) = ([\d,]+)\. Is the exact product more or less than \5\?$/, ([a, b, x, y, e]) => { expect([N(x), N(y), N(e)]).toEqual([r10(N(a)), r10(N(b)), est(a, b)]); const R4 = both(a, b); return exactlyOne((o) => o === R4); }],
    [/^Use compatible numbers to estimate (\d+) × (\d+): think (\d+) × (\d+)\. What is the estimate\?$/, ([a, b, x, y]) => { expect([N(x), N(y)]).toEqual([c25(N(a)), r10(N(b))]); expect(N(x) % 25).toBe(0); return is(N(x) * N(y)); }],
    [/^A theater has (\d+) rows with (\d+) seats in each row\. Round each number to the nearest ten\. About how many seats are there\?$/, ([a, b]) => is(est(a, b))],
    [/^A school orders (\d+) boxes of (\d+) markers\. Round each number to the nearest ten\. About how many markers does it order\?$/, ([a, b]) => is(est(a, b))],
    [/^A farm picks (\d+) apples from each of (\d+) trees\. Round each number to the nearest ten\. About how many apples does it pick\?$/, ([a, b]) => is(est(a, b))],
    [/^A bakery bakes (\d+) trays of (\d+) muffins\. Which is the best way to estimate how many muffins it bakes\?$/, ([a, b]) => exactlyOne((o) => o === `${r10(N(a))} × ${r10(N(b))}`)],
    [/^Store A sold (\d+) packs of (\d+) stickers\. Store B sold (\d+) packs of (\d+) stickers\. Round each number to the nearest ten\. About how many more stickers did Store A sell\?$/, ([a, b, c, d]) => { expect(N(a) * N(b)).toBeGreaterThan(N(c) * N(d)); return is(est(a, b) - est(c, d)); }],
    [/^A club needs ([\d,]+) balloons\. It buys (\d+) bags of (\d+) balloons\. Use an estimate: does it have enough balloons\?$/, ([n, a, b]) => {
      const E = est(a, b), yes = E >= N(n); expect(N(a) * N(b) >= N(n), `${Q}: the estimate and the exact number agree`).toBe(yes);
      return exactlyOne((o) => o === `${yes ? "Yes" : "No"}: about ${fmt(E)} balloons`);
    }],
    [/^A school orders (\d+) boxes of (\d+) crayons\. \w+ says it orders ([\d,]+) crayons\. Use an estimate: is that reasonable\?$/, ([a, b, c]) => {
      const P = N(a) * N(b), E = est(a, b), ok = N(c) === P; if (!ok) expect(Math.abs(N(c) - E) > E / 2, Q).toBe(true); else expect(Math.abs(P - E) < E / 2, Q).toBe(true);
      return exactlyOne((o) => o === `${ok ? "Yes" : "No"}: the estimate is ${fmt(E)}`);
    }],
    [/^A theater has (\d+) rows of (\d+) seats\. Which number of seats is reasonable\?$/, ([a, b]) => { const E = est(a, b); opts.filter((o) => N(o) !== N(a) * N(b)).forEach((o) => expect(Math.abs(N(o) - E) > E / 2, Q).toBe(true)); return exactlyOne((o) => N(o) === N(a) * N(b)); }],
    [/^A team sells (\d+) boxes of (\d+) cards\. (\w+) says it sells ([\d,]+) cards\. (\w+) says ([\d,]+)\. Whose answer is reasonable\?$/, ([a, b, s, x, t, y]) => {
      const P = N(a) * N(b), E = est(a, b), good = (v: string) => N(v) === P; [x, y].filter((v) => !good(v)).forEach((v) => expect(Math.abs(N(v) - E) > E / 2, Q).toBe(true));
      const R4 = good(x) && good(y) ? "Both" : good(x) ? `${s}'s` : good(y) ? `${t}'s` : "Neither"; return exactlyOne((o) => o === R4);
    }],
    [/^A garden has (\d+) rows of (\d+) tulips\. About how many tulips are there\? Choose the most reasonable estimate\.$/, ([a, b]) => is(est(a, b))],
    [/^A farm has (\d+) rows of (\d+) plants\. \w+ rounds to (\d+) × (\d+) = ([\d,]+)\. Is the exact number of plants more or less than \5\?$/, ([a, b, x, y, e]) => { expect([N(x), N(y), N(e)]).toEqual([r10(N(a)), r10(N(b)), est(a, b)]); const R4 = both(a, b); return exactlyOne((o) => o === R4); }],
    // ---- area models and boxes ----
    [/^Which multiplication does this area model show\?$/, () => { const m = model(); expect(m.m.blank).toBe(true); return exactlyOne((o) => o === `${m.a} × ${m.b}` || o === `${m.b} × ${m.a}`); }],
    [/^An area model for (\d+) × (\d+) splits both factors by place value\. Which numbers go on top and at the side\?$/, ([a, b]) => exactlyOne((o) => {
      const x = /^(\d+) \+ (\d+) on top, (\d+) \+ (\d+) at the side$/.exec(o)!.slice(1).map(N), pv = (t: number, u: number, n: number) => t + u === n && t === tn4(n) && u === on4(n);
      return (pv(x[0], x[1], N(b)) && pv(x[2], x[3], N(a))) || (pv(x[0], x[1], N(a)) && pv(x[2], x[3], N(b)));
    })],
    [/^Which sum matches this area model\?$/, () => { const m = model(); expect(m.m.blank).toBe(true); return exactlyOne((o) => o === four4(m.a, m.b).map(fmt).join(" + ")); }],
    [/^What number goes where the question mark is on top of the area model\?$/, () => { const { m } = model(); const j = m.askTop!; expect([0, 1]).toContain(j); return is(m.show[j]! / m.left![0]); }],
    [/^What number goes where the question mark is at the side of the area model\?$/, () => { const { m } = model(); const j = m.askLeft!; expect([0, 1]).toContain(j); return is(m.show[2 * j]! / m.top[0]); }],
    [/^Which is equal to (\d+) × (\d+)\?$/, ([a, b]) => exactlyOne((o) => ev3(o) === N(a) * N(b))],
    [/^What is (\d+) × (\d+)\? Add the parts of the area model\.$/, ([a, b]) => { const { m } = ab(a, b); expect(m.show.every((v) => v !== null)).toBe(true); return is(m.show.reduce((x, y) => x! + y!, 0)!); }],
    [/^(?:The area model|This box multiplication) shows (\d+) × (\d+)\. What (?:product goes in the part|number goes in the box) with the question mark\?$/, ([a, b]) => { const { m } = ab(a, b); expect(m.show.filter((v) => v === null).length).toBe(1); const j = m.show.indexOf(null); return is(m.left![Math.floor(j / 2)] * m.top[j % 2]); }],
    [/^The whole area model is ([\d,]+)\. What product goes in the part with the question mark\?$/, ([w]) => { const { m, a, b } = model(); expect(a * b).toBe(N(w)); expect(m.show.filter((v) => v === null).length).toBe(1); return is(N(w) - m.show.reduce((x, y) => x! + (y ?? 0), 0)!); }],
    [/^In this box multiplication for (\d+) × (\d+), what is the sum of the (top row|left column)\?$/, ([a, b, w]) => { const { m } = ab(a, b); const s = w === "top row" ? [0, 1] : [0, 2]; s.forEach((i) => expect(m.show[i]).not.toBeNull()); return is(m.show[s[0]]! + m.show[s[1]]!); }],
    [/^Find the two missing boxes, then add all four\. What is (\d+) × (\d+)\?$/, ([a, b]) => { const { m } = ab(a, b); expect(m.show.filter((v) => v === null).length).toBe(2); return is(N(a) * N(b)); }],
    [/^\w+'s boxes for (\d+) × (\d+) are ([\d,]+), ([\d,]+), ([\d,]+) and ([\d,]+)\. Which box is wrong\?$/, ([a, b, ...bx]) => { const f = four4(N(a), N(b)); expect(bx.filter((x, i) => N(x) !== f[i]).length).toBe(1); expect(opts.slice().sort()).toEqual(bx.slice().sort()); return exactlyOne((o) => bx.some((x, i) => x === o && N(x) !== f[i])); }],
    // ---- partial products and the product ----
    [/^Use partial products to find (\d+) × (\d+)\.$/, ([a, b]) => is(N(a) * N(b))],
    [/^Which partial products give (\d+) × (\d+)\?$/, ([a, b]) => exactlyOne((o) => o === pOrd4(N(a), N(b)).map(fmt).join(" + "))],
    [/^(\d+) × (\d+) = (.+)\. What number goes in the blank\?$/, ([a, b, e]) => { const l = e.split(" + "), o = pOrd4(N(a), N(b)); expect(l.length).toBe(4); l.forEach((x, i) => { if (x !== "___") expect(N(x)).toBe(o[i]); }); return is(o[l.indexOf("___")]); }],
    [/^Three partial products of (\d+) × (\d+) are ([\d,]+), ([\d,]+) and ([\d,]+)\. What is the missing partial product\?$/, ([a, b, x, y, z]) => { const o = pOrd4(N(a), N(b)); expect([x, y, z].map(N)).toEqual(o.slice(0, 3)); return is(N(a) * N(b) - N(x) - N(y) - N(z)); }],
    [/^\w+ found (\d+) × (\d+) with the partial products (.+) = ([\d,]+)\. What is the right product\?$/, ([a, b, e, c]) => { expect(ev3(e)).toBe(N(c)); expect(N(c)).not.toBe(N(a) * N(b)); return is(N(a) * N(b)); }],
    [/^What digit goes in the box\? (\d)□ × (\d+) = ([\d,]+)$/, ([t, b, P]) => exactlyOne((o) => /^\d$/.test(o) && (10 * N(t) + N(o)) * N(b) === N(P))],
    // ---- stories ----
    [/^A theater has (\d+) rows with (\d+) seats in each row\. How many seats are in the theater\?$/, ([a, b]) => st(a, b)],
    [/^A beekeeper fills (\d+) boxes with (\d+) jars of honey in each box\. How many jars are filled\?$/, ([a, b]) => st(a, b)],
    [/^A team plays (\d+) games and scores (\d+) points in each game\. How many points does it score\?$/, ([a, b]) => st(a, b)],
    [/^A garden has (\d+) rows of (\d+) tulips\. How many tulips are in the garden\?$/, ([a, b]) => st(a, b)],
    [/^A bus holds (\d+) students\. How many students can (\d+) buses hold\?$/, ([a, b]) => st(a, b)],
    [/^A small school has (\d+) students\. A big school has (\d+) times as many students\. How many students does the big school have\?$/, ([a, b]) => st(a, b)],
    [/^A school buys (\d+) boxes of (\d+) pencils and (\d+) boxes of (\d+) erasers\. How many pencils and erasers does it buy\?$/, ([a, b, c, d]) => is(N(a) * N(b) + N(c) * N(d))],
    [/^A bakery bakes (\d+) trays of (\d+) rolls in the morning and (\d+) trays of \2 rolls in the afternoon\. How many rolls does it bake\?$/, ([a, b, c]) => is((N(a) + N(c)) * N(b))],
    [/^A farm stand packs (\d+) crates of (\d+) apples\. It sells ([\d,]+) apples\. How many apples are left\?$/, ([a, b, c]) => is(N(a) * N(b) - N(c))],
    [/^Store A sold (\d+) packs of (\d+) cards\. Store B sold (\d+) packs of (\d+) cards\. How many more cards did Store A sell\?$/, ([a, b, c, d]) => is(N(a) * N(b) - N(c) * N(d))],
    [/^A club has (\d+) teams of (\d+) players\. Each player gets (\d+) tickets\. How many tickets does the club give\?$/, ([a, b, c]) => is(N(a) * N(b) * N(c))],
    [/^A library has (\d+) shelves of (\d+) books\. It gets (\d+) boxes of (\d+) more books\. How many books does it have now\?$/, ([a, b, c, d]) => is(N(a) * N(b) + N(c) * N(d))],
    // ---- a blank in a product of tens and hundreds ----
    [/^(.+) = ([\d,]+)\. What number goes in the blank\?$/, ([l, r]) => is(solveChain(`${l} = ${r}`))],
  ];
  for (const [re, f] of R) { const m = re.exec(Q); if (m) return f(m.slice(1)); }
  return null;
}

const ev5 = (e: string): number => { const s = e.replace(/,/g, "").replace(/×/g, "*").replace(/÷/g, "/").replace(/−/g, "-"); expect(/^[\d\s+\-*/()]+$/.test(s), e).toBe(true); return Function(`return (${s});`)() as number; };
const divR = (n: number, d: number) => `${fmt(Math.floor(n / d))} R ${n % d}`;
/** "a = b", or "a ÷ b = q R r" with r less than b. */
const eq5 = (s: string): boolean => {
  const [l, r, ...x] = s.split(" = "); if (x.length || r === undefined) return false;
  const m = /^([\d,]+) R (\d+)$/.exec(r);
  if (m) { const [a, b, ...y] = l.split(" ÷ "); return !y.length && b !== undefined && isNum(a) && /^\d+$/.test(b) && N(a) === N(b) * N(m[1]) + N(m[2]) && N(m[2]) < N(b); }
  return Math.abs(ev5(l) - ev5(r)) < 1e-9;
};
/** The estimate with compatible numbers: the dividend to the nearest multiple of the divisor times 10 (3 digits) or 100 (4 digits). */
const est5 = (n: number, d: number) => { const s = n >= 1000 ? 100 : 10, c = round(n, d * s); expect(Math.abs(n - c) * 2 < d * s, `${n} ÷ ${d}: one nearest compatible number`).toBe(true); return c; };
const MORE5 = (n: number, c: number) => (n < c ? "Less: the dividend was made larger" : "More: the dividend was made smaller");
const PLACE5 = ["ones", "tens", "hundreds", "thousands"];
function checkT5(q: Question): boolean | null {
  const Q = q.question, p = q.pic as CountPic | undefined, opts = [q.answer, ...q.wrong.map((w) => w.option)];
  const exactlyOne = (ok: (o: string) => boolean) => { expect(opts.filter(ok), Q).toEqual([q.answer]); return true; };
  const is = (n: number) => { expect(Number.isInteger(n) && n >= 0 && n <= 1000000, `${Q}: ${n}`).toBe(true); return exactlyOne((o) => isNum(o) && N(o) === n); };
  const ex = (a: string, d: string) => { expect(N(a) % N(d), Q).toBe(0); return is(N(a) / N(d)); };
  const up = (a: string, d: string) => { expect(N(a) % N(d), Q).not.toBe(0); return is(Math.ceil(N(a) / N(d))); };
  const down = (a: string, d: string) => { expect(N(a) % N(d), Q).not.toBe(0); return is(Math.floor(N(a) / N(d))); };
  const left = (a: string, d: string) => { expect(N(a) % N(d), Q).not.toBe(0); return is(N(a) % N(d)); };
  const ans = (a: string, d: string) => (N(a) % N(d) ? exactlyOne((o) => o === divR(N(a), N(d))) : ex(a, d));
  const es = (a: string, d: string) => is(est5(N(a), N(d)) / N(d));
  /** A division area model: the quotient's place values on top, the divisor at the side, each part inside its top times the side. */
  const dm = () => {
    if (p?.kind !== "amodel" || p.left) throw new Error(`no division area model: ${Q}`);
    expect(p.wide).toBe(true); p.top.forEach((t) => expect(/^[1-9]0*$/.test(String(t)), Q).toBe(true));
    p.show.forEach((v, i) => { if (v !== null) expect(v, Q).toBe(p.top[i] * p.side); });
    return { m: p, q: p.top.reduce((a, b) => a + b, 0), n: p.top.reduce((a, b) => a + b, 0) * p.side };
  };
  const da = (split: boolean) => { if (p?.kind !== "darray") throw new Error(`no array: ${Q}`); expect(!!p.split, Q).toBe(split); expect(p.cols % 10, Q).not.toBe(0); return p; };
  const tb = (rule: boolean) => {
    if (p?.kind !== "io" || p.op !== "÷") throw new Error(`no division table: ${Q}`);
    expect(p.rule === undefined, Q).toBe(!rule); const d = p.ins[0] / p.outs[0];
    p.ins.forEach((v, i) => expect(v, Q).toBe(p.outs[i] * d)); return { t: p, d };
  };
  const R: [RegExp, (m: string[]) => boolean][] = [
    // ---- patterns and zeros ----
    [/^Use the fact ([\d,]+) ÷ (\d+) = (\d+)\. What is ([\d,]+) ÷ \2\?$/, ([a, d, f, n]) => { expect(eq5(`${a} ÷ ${d} = ${f}`)).toBe(true); return ex(n, d); }],
    [/^((?:[\d,]+ ÷ \d+ = [\d,]+, )+[\d,]+ ÷ \d+ = [\d,]+)\. What is ([\d,]+) ÷ (\d+)\?$/, ([l, n, d]) => { l.split(", ").forEach((s) => expect(eq5(s), s).toBe(true)); return ex(n, d); }],
    [/^Which division has the quotient ([\d,]+)\?$/, ([n]) => exactlyOne((o) => ev5(o) === N(n))],
    [/^Find ([\d,]+) ÷ (\d+)\.$/, ([a, d]) => ans(a, d)],
    [/^([\d,]+) ÷ (\d+) is ([\d,]+) (tens|hundreds) ÷ \2\. How many \4 is the quotient\?$/, ([a, d, k, u]) => { const s = u === "tens" ? 10 : 100; expect(N(k) * s).toBe(N(a)); return ex(k, d); }],
    [/^\w+ says ([\d,]+) ÷ (\d+) = ([\d,]+)\. What is the right quotient\?$/, ([a, d, c]) => { expect(N(c) * N(d)).not.toBe(N(a)); return ex(a, d); }],
    [/^How much greater is (.+) than (.+)\?$/, ([a, b]) => is(ev5(a) - ev5(b))],
    [/^A school shares ([\d,]+) sheets of paper equally among (\d+) classes\. How many sheets does each class get\?$/, ([a, d]) => ex(a, d)],
    [/^A farm packs ([\d,]+) eggs equally into (\d+) trucks\. How many eggs go in each truck\?$/, ([a, d]) => ex(a, d)],
    [/^A zoo has ([\d,]+) visitors in (\d+) days, the same number each day\. How many visitors come each day\?$/, ([a, d]) => ex(a, d)],
    [/^A printer has ([\d,]+) stickers\. It puts (\d+) stickers on each sheet\. How many sheets does it fill\?$/, ([a, d]) => ex(a, d)],
    [/^A team sells ([\d,]+) raffle tickets in packs of (\d+)\. How many packs does it sell\?$/, ([a, d]) => ex(a, d)],
    [/^A garden center plants ([\d,]+) seeds, (\d+) in each pot\. How many pots does it fill\?$/, ([a, d]) => ex(a, d)],
    [/^A city library has ([\d,]+) books\. That is (\d+) times as many books as a school library has\. How many books does the school library have\?$/, ([a, d]) => ex(a, d)],
    [/^A zoo has ([\d,]+) visitors in (\d+) days, the same number each day\. How many visitors come in (\d+) days\?$/, ([a, d, k]) => { expect(N(a) % N(d)).toBe(0); return is((N(a) / N(d)) * N(k)); }],
    // ---- estimates ----
    [/^Use compatible numbers to estimate ([\d,]+) ÷ (\d+)\. What is the estimate\?$/, ([a, d]) => es(a, d)],
    [/^About how much is ([\d,]+) ÷ (\d+)\? Choose the closest estimate\.$/, ([a, d]) => es(a, d)],
    [/^Which compatible numbers give the best estimate for ([\d,]+) ÷ (\d+)\?$/, ([a, d]) => exactlyOne((o) => o === `${fmt(est5(N(a), N(d)))} ÷ ${d}`)],
    [/^([\d,]+) ÷ (\d+) is between which two numbers\?$/, ([a, d]) => { const s = N(a) >= 1000 ? 100 : 10, v = N(a) / N(d); return exactlyOne((o) => { const [x, y] = o.split(" and ").map(N); return x < v && v < y && y - x === s && x % s === 0; }); }],
    [/^\w+ estimates ([\d,]+) ÷ (\d+) with ([\d,]+) ÷ \2 = ([\d,]+)\. Is the exact quotient more or less than \4\?$/, ([a, d, c, e]) => { expect(N(c)).toBe(est5(N(a), N(d))); expect(N(e) * N(d)).toBe(N(c)); return exactlyOne((o) => o === MORE5(N(a), N(c))); }],
    [/^How many digits does the quotient ([\d,]+) ÷ (\d+) have\?$/, ([a, d]) => exactlyOne((o) => o === `${String(Math.floor(N(a) / N(d))).length} digits`)],
    [/^A school has ([\d,]+) books to share equally among (\d+) classrooms\. About how many books will each classroom get\?$/, ([a, d]) => es(a, d)],
    [/^A farm packs ([\d,]+) apples equally into (\d+) trucks\. About how many apples are in each truck\?$/, ([a, d]) => es(a, d)],
    [/^A bakery makes ([\d,]+) cookies in (\d+) days, about the same number each day\. About how many cookies does it make each day\?$/, ([a, d]) => es(a, d)],
    [/^A theater sells ([\d,]+) tickets for (\d+) shows, about the same number for each show\. About how many tickets are sold for each show\?$/, ([a, d]) => es(a, d)],
    [/^A toy factory puts (\d+) toys in each box\. About how many boxes does it need for ([\d,]+) toys\?$/, ([d, a]) => es(a, d)],
    [/^A school shares ([\d,]+) pencils equally among (\d+) classes\. \w+ says each class gets about ([\d,]+) pencils\. Use an estimate: is that reasonable\?$/, ([a, d, x]) => {
      const E = est5(N(a), N(d)) / N(d), ok = Math.abs(N(x) - E) * 2 <= E; if (ok) expect(N(x)).toBe(Math.floor(N(a) / N(d))); else expect(Math.abs(N(x) - E) > E / 2 * 1.5, Q).toBe(true);
      return exactlyOne((o) => o === `${ok ? "Yes" : "No"}: the estimate is ${fmt(E)}`);
    }],
    [/^A farm packs ([\d,]+) apples equally into (\d+) trucks\. \w+ estimates ([\d,]+) ÷ \2 = ([\d,]+)\. Is the exact number in each truck more or less than \4\?$/, ([a, d, c, e]) => { expect(N(c)).toBe(est5(N(a), N(d))); expect(N(e) * N(d)).toBe(N(c)); return exactlyOne((o) => o === MORE5(N(a), N(c))); }],
    // ---- remainders ----
    [/^(\d+) is between which two multiples of (\d+)\?$/, ([a, d]) => { expect(N(a) % N(d)).not.toBe(0); return exactlyOne((o) => { const [x, y] = o.split(" and ").map(N); return x % N(d) === 0 && y - x === N(d) && x < N(a) && N(a) < y; }); }],
    [/^When a number is divided by (\d+), what is the greatest remainder it can have\?$/, ([d]) => is(N(d) - 1)],
    [/^Which division has the quotient (\d+) and the remainder (\d+)\?$/, ([k, r]) => exactlyOne((o) => { const [a, b] = o.split(" ÷ ").map(N); return Math.floor(a / b) === N(k) && a % b === N(r); })],
    [/^\w+ found ([\d,]+) ÷ (\d+) = ([\d,]+) R (\d+)\. What is the right answer\?$/, ([a, d, c, r]) => { expect(`${c} R ${r}`).not.toBe(divR(N(a), N(d))); return exactlyOne((o) => o === divR(N(a), N(d))); }],
    [/^Which division has the greatest remainder\?$/, () => { const rs = opts.map((o) => { const [a, b] = o.split(" ÷ ").map(N); return a % b; }); expect(new Set(rs).size).toBe(4); return exactlyOne((o) => { const [a, b] = o.split(" ÷ ").map(N); return a % b === Math.max(...rs); }); }],
    [/^(\d+) students go to a museum\. Each car holds (\d+) students\. How many cars are needed so every student has a seat\?$/, ([a, d]) => up(a, d)],
    [/^A coach has (\d+) tennis balls\. Each can holds (\d+) balls\. How many cans are needed to hold all the balls\?$/, ([a, d]) => up(a, d)],
    [/^A florist has (\d+) roses and makes bunches of (\d+) roses\. How many full bunches can the florist make\?$/, ([a, d]) => down(a, d)],
    [/^A class has (\d+) stickers and gives (\d+) stickers to each student\. How many students get \2 stickers\?$/, ([a, d]) => down(a, d)],
    [/^A farmer packs (\d+) eggs in cartons of (\d+), filling as many cartons as possible\. How many eggs are left over\?$/, ([a, d]) => left(a, d)],
    [/^(\d+) chairs are set out in rows of (\d+), as many full rows as possible\. How many chairs are in the last row, which is not full\?$/, ([a, d]) => left(a, d)],
    [/^A baker has (\d+) muffins and fills boxes of (\d+)\. How many more muffins are needed to fill one more box\?$/, ([a, d]) => { expect(N(a) % N(d)).not.toBe(0); return is(N(d) - (N(a) % N(d))); }],
    ...([["up", /^(\d+) hikers cross a river in boats that carry (\d+) hikers each\. \1 ÷ \2 = (.+)\. How many boat trips are needed for everyone\?$/], ["down", /^A gardener has (\d+) seeds and plants (\d+) in each pot\. \1 ÷ \2 = (.+)\. How many pots get \2 seeds\?$/],
      ["rem", /^A library puts (\d+) books on shelves, (\d+) on each shelf, filling as many shelves as possible\. \1 ÷ \2 = (.+)\. How many books are on the shelf that is not full\?$/], ["down", /^(\d+) stickers are shared equally among (\d+) friends, as many as possible each\. \1 ÷ \2 = (.+)\. How many stickers does each friend get\?$/]] as const)
      .map(([k, re]): [RegExp, (m: string[]) => boolean] => [re, ([a, d, e]) => {
        expect(e).toBe(divR(N(a), N(d))); const k5 = Math.floor(N(a) / N(d)), r5 = N(a) % N(d); expect(r5, Q).toBeGreaterThan(1);
        return exactlyOne((o) => o === (k === "up" ? `${k5 + 1}: add 1 to the quotient` : k === "down" ? `${k5}: the quotient` : `${r5}: the remainder`));
      }]),
    // ---- partial quotients, area models ----
    [/^To find ([\d,]+) ÷ (\d+), first take away (\d+) groups of \2, which is ([\d,]+)\. How much is left\?$/, ([a, d, k, t]) => { expect(N(k) * N(d)).toBe(N(t)); expect(N(t)).toBeLessThan(N(a)); return is(N(a) - N(t)); }],
    [/^([\d,]+) ÷ (\d+): (\d+) groups of \2 make ([\d,]+), and (\d+) is left\. How many more groups of \2 are in \5\?$/, ([a, d, k, t, l]) => { expect(N(k) * N(d)).toBe(N(t)); expect(N(a) - N(t)).toBe(N(l)); return is(Math.floor(N(l) / N(d))); }],
    [/^Use partial quotients to find ([\d,]+) ÷ (\d+)\.$/, ([a, d]) => ans(a, d)],
    [/^Which partial quotients give (\d+) ÷ (\d+)\?$/, ([a, d]) => exactlyOne((o) => o.split(" + ").map(N).reduce((x, y) => x + y, 0) * N(d) === N(a))],
    [/^\w+ took away (\d+) groups of (\d+) from (\d+) and stopped with (\d+) left\. What is \3 ÷ \2\?$/, ([k, d, a, l]) => { expect(N(a) - N(k) * N(d)).toBe(N(l)); return ex(a, d); }],
    [/^What is the remainder of ([\d,]+) ÷ (\d+)\?$/, ([a, d]) => left(a, d)],
    [/^Which equation checks ([\d,]+) ÷ (\d+) = (\d+) R (\d+)\?$/, ([a, d, k, r]) => { expect(eq5(`${a} ÷ ${d} = ${k} R ${r}`)).toBe(true); return exactlyOne((o) => eq5(o)); }],
    [/^The area model shows ([\d,]+) ÷ (\d+)\. What number goes where the question mark is on top\?$/, ([a, d]) => { const { m, n } = dm(); expect([n, m.side]).toEqual([N(a), N(d)]); const j = m.askTop!; expect(m.show[j]).not.toBeNull(); return is(m.show[j]! / m.side); }],
    [/^The area model shows ([\d,]+) ÷ (\d+)\. What number goes in the part with the question mark\?$/, ([a, d]) => { const { m, n } = dm(); expect([n, m.side]).toEqual([N(a), N(d)]); expect(m.show.filter((v) => v === null).length).toBe(1); return is(m.top[m.show.indexOf(null)] * m.side); }],
    [/^The area model shows ([\d,]+) ÷ (\d+)\. What is the quotient\?$/, ([a, d]) => { const { m, n } = dm(); expect([n, m.side]).toEqual([N(a), N(d)]); expect(m.askTop).toBeDefined(); expect(m.show.every((v) => v !== null)).toBe(true); return ex(a, d); }],
    [/^The area model shows a division\. What number goes where the question mark is at the side\?$/, () => { const { m } = dm(); expect(m.askSide).toBe(true); return is(m.show[0]! / m.top[0]); }],
    [/^This area model shows a division by (\d+)\. What is the dividend\?$/, ([d]) => { const { m } = dm(); expect(m.side).toBe(N(d)); return is(m.show.reduce((x, y) => x! + y!, 0)!); }],
    [/^Which division does this area model show\?$/, () => { const { m } = dm(); expect(m.show.every((v) => v !== null)).toBe(true); const s = m.show.reduce((x, y) => x! + y!, 0)!; return exactlyOne((o) => o === `${fmt(s)} ÷ ${m.side} = ${fmt(s / m.side)}` && s / m.side === m.top.reduce((x, y) => x + y, 0)); }],
    // ---- arrays ----
    [/^(.+) tells how many dots are in each row of this array\. What number goes in the blank\?$/, ([e]) => { const a = da(false); expect(e.split("___").length).toBe(2); return exactlyOne((o) => e.replace("___", o) === `${a.rows * a.cols} ÷ ${a.rows} = ${a.cols}`); }],
    [/^Which division sentence tells how many (rows this array has|dots are in each row of this array)\?$/, ([w]) => { const a = da(false), T = a.rows * a.cols; return exactlyOne((o) => o === (w.startsWith("rows") ? `${T} ÷ ${a.cols} = ${a.rows}` : `${T} ÷ ${a.rows} = ${a.cols}`)); }],
    [/^This array shows (\d+) ÷ (\d+), split into a tens part and a ones part\. (.+)$/, ([t, d, w]) => {
      const a = da(true); expect([a.rows * a.cols, a.rows]).toEqual([N(t), N(d)]); const tn = tn4(a.cols), on = on4(a.cols);
      if (w === "How many dots are in the tens part?") return is(a.rows * tn);
      if (w === "How many dots are in the ones part?") return is(a.rows * on);
      if (w === "How many dots are in each row of the ones part?") return is(on);
      expect(w).toBe(`What is ${t} ÷ ${d}?`); return ex(t, d);
    }],
    [/^Which way of splitting (\d+) ÷ (\d+) matches this array\?$/, ([t, d]) => { const a = da(true); expect([a.rows * a.cols, a.rows]).toEqual([N(t), N(d)]); return exactlyOne((o) => o === `(${a.rows * tn4(a.cols)} ÷ ${a.rows}) + (${a.rows * on4(a.cols)} ÷ ${a.rows})` && ev5(o) === a.cols); }],
    // ---- sharing, tables, larger numbers ----
    [/^(\d+) is (\d+) tens and (\d) ones?\. To find \1 ÷ (\d+), first share the \2 tens equally among \4 groups\. How many tens does each group get\?$/, ([a, t, o, d]) => { expect(N(t) * 10 + N(o)).toBe(N(a)); return is(Math.floor(N(t) / N(d))); }],
    [/^\w+ found ([\d,]+) ÷ (\d+) = ([\d,]+)\. Check with multiplication\. What is the right quotient\?$/, ([a, d, c]) => { expect(N(c) * N(d)).not.toBe(N(a)); return ex(a, d); }],
    [/^A school shares ([\d,]+) crayons equally among (\d+) tables\. How many crayons does each table get\?$/, ([a, d]) => ex(a, d)],
    [/^A park has ([\d,]+) trees in (\d+) equal rows\. How many trees are in each row\?$/, ([a, d]) => ex(a, d)],
    [/^A bakery packs ([\d,]+) rolls in bags of (\d+)\. How many bags does it fill\?$/, ([a, d]) => ex(a, d)],
    [/^A coach puts ([\d,]+) cones in stacks of (\d+)\. How many stacks are there\?$/, ([a, d]) => ex(a, d)],
    [/^A city plants ([\d,]+) trees equally in (\d+) parks\. How many trees does each park get\?$/, ([a, d]) => ex(a, d)],
    [/^A museum shares ([\d,]+) postcards equally among (\d+) gift shops\. How many postcards does each shop get\?$/, ([a, d]) => ex(a, d)],
    [/^A factory packs ([\d,]+) toy cars in boxes of (\d+)\. How many boxes does it fill\?$/, ([a, d]) => ex(a, d)],
    [/^A farm puts ([\d,]+) strawberries in baskets of (\d+)\. How many baskets does it fill\?$/, ([a, d]) => ex(a, d)],
    [/^(\w+) has ([\d,]+) cards\. That is (\d+) times as many cards as (\w+) has\. How many cards does \4 have\?$/, ([, a, d]) => ex(a, d)],
    [/^A stadium has ([\d,]+) seats\. That is (\d+) times as many seats as a school gym has\. How many seats does the gym have\?$/, ([a, d]) => ex(a, d)],
    [/^A teacher has (\d+) pencils and buys (\d+) more\. The teacher shares all of them equally among (\d+) tables\. How many pencils does each table get\?$/, ([a, b, d]) => ex(fmt(N(a) + N(b)), d)],
    [/^A farm picks ([\d,]+) apples in the morning and ([\d,]+) apples in the afternoon\. It packs all of them equally into (\d+) crates\. How many apples go in each crate\?$/, ([a, b, d]) => ex(fmt(N(a) + N(b)), d)],
    [/^([\d,]+) stickers are shared equally among (\d+) players, as many as possible each\. How many stickers are left over\?$/, ([a, d]) => left(a, d)],
    [/^A printer prints ([\d,]+) flyers and bundles them in stacks of (\d+), as many full stacks as possible\. How many flyers are left over\?$/, ([a, d]) => left(a, d)],
    [/^([\d,]+) people take a boat tour\. Each boat carries (\d+) people\. How many boat trips are needed to take everyone\?$/, ([a, d]) => up(a, d)],
    [/^The rule is divide by (\d+)\. What number goes where the question mark is in the (Out|In) row\?$/, ([d, w]) => { const { t } = tb(true); expect(t.rule).toBe(N(d)); const [row, j] = t.ask!; expect(row).toBe(w.toLowerCase()); return is(row === "out" ? t.ins[j] / N(d) : t.outs[j] * N(d)); }],
    [/^This table has the rule divide by ___\. What number goes in the blank\?$/, () => { const { t, d } = tb(false); expect(t.ask).toBeUndefined(); return is(d); }],
    [/^In ([\d,]+) ÷ (\d+), which place does the first digit of the quotient go in\?$/, ([a, d]) => exactlyOne((o) => o === `The ${PLACE5[String(Math.floor(N(a) / N(d))).length - 1]} place`)],
    [/^What digit goes in the box\? ([\d,]+) ÷ (\d+) = (\d*)□(\d*)$/, ([a, d, x, y]) => exactlyOne((o) => /^\d$/.test(o) && N(`${x}${o}${y}`) * N(d) === N(a))],
    // ---- multi-step stories with remainders ----
    [/^A school has (\d+) classes of (\d+) students\. Each van holds (\d+) students\. How many vans are needed to take all the students\?$/, ([k, n, d]) => up(fmt(N(k) * N(n)), d)],
    [/^A baker makes (\d+) trays of (\d+) cookies\. Each box holds (\d+) cookies\. How many boxes can be filled\?$/, ([k, n, d]) => down(fmt(N(k) * N(n)), d)],
    [/^A club buys (\d+) boxes of (\d+) pencils\. It gives (\d+) pencils to each member, as many members as possible\. How many pencils are left over\?$/, ([k, n, d]) => left(fmt(N(k) * N(n)), d)],
    [/^(\d+) players and (\d+) parents go to a game\. Each van holds (\d+) people\. How many vans are needed\?$/, ([a, b, d]) => up(fmt(N(a) + N(b)), d)],
    [/^A farm collects (\d+) eggs, and (\d+) of them break\. The rest are packed in boxes of (\d+)\. How many boxes are filled\?$/, ([a, b, d]) => down(fmt(N(a) - N(b)), d)],
    [/^A school has (\d+) classes of (\d+) students\. Each table seats (\d+) students\. All tables are full except the last one\. How many more students could sit at the last table\?$/, ([k, n, d]) => { const T = N(k) * N(n); expect(T % N(d)).not.toBe(0); return is(N(d) - (T % N(d))); }],
    // ---- a blank in one or more equations (a missing dividend or divisor; a quotient with its remainder) ----
    [/^(.+)\. What number goes in the blank\?$/, ([s]) => { const g = s.split(/\. |, /); expect(g.filter((x) => x.includes("___")).length, Q).toBe(1); return exactlyOne((o) => isNum(o) && g.every((x) => eq5(x.replace("___", o)))); }],
  ];
  for (const [re, f] of R) { const m = re.exec(Q); if (m) return f(m.slice(1)); }
  return null;
}

// ---- Topic 6: comparison and multi-step stories, strip diagrams, reasonable answers, extra or missing facts ----
const T6T = "([a-z]+(?: [a-z]+)?)";
const r100t = (n: number) => { expect(n % 100, `${n} rounds one clear way`).not.toBe(50); return round(n, 100); };
const far6 = (x: number, e: number) => Math.abs(x - e) * 2 > e;
function checkT6(q: Question): boolean | null {
  const Q = q.question, p = q.pic as CountPic | undefined, opts = [q.answer, ...q.wrong.map((w) => w.option)];
  const exactlyOne = (ok: (o: string) => boolean) => { expect(opts.filter(ok), Q).toEqual([q.answer]); return true; };
  const is = (n: number) => { expect(Number.isInteger(n) && n >= 0 && n <= 1000000, `${Q}: ${n}`).toBe(true); return exactlyOne((o) => isNum(o) && N(o) === n); };
  const ex = (a: number, d: number) => { expect(a % d, Q).toBe(0); return is(a / d); };
  const nIs = (n: number) => exactlyOne((o) => o.startsWith("n = ") && Math.abs(ev5(o.slice(4)) - n) < 1e-9);
  /** The strip diagram: its rows as [name, [value or "?" or null, count, dashed][], total, fit]. */
  const cs = () => { if (p?.kind !== "cstrip") throw new Error(`no strip diagram: ${Q}`); return p; };
  const rowIs = (i: number, name: string | null, segs: [number | "?" | "", number, boolean?][], tot?: number | "?", fit = false) => {
    const r = cs().rows[i]; if (name !== null) expect(r.name, Q).toBe(name);
    expect(r.segs.map((g) => [g.v, g.n ?? 1, !!g.dash]), Q).toEqual(segs.map(([v, n, d]) => [v, n, !!d])); expect(r.tot, Q).toBe(tot); expect(!!r.fit, Q).toBe(fit);
  };
  const cmp2 = (X_: string, a: number | "?", Y_: string, k: number, ya: number | "", o: { whole?: number | "?"; diff?: number | "?" }) => {
    const c = cs(); expect(c.rows.length).toBe(2); rowIs(0, X_, [[a, 1]]); rowIs(1, Y_, [[ya, k]]); expect([c.whole, c.diff], Q).toEqual([o.whole, o.diff]);
  };
  const sent = (o: string) => {
    const m = /^([\d,]+) is (\d+) times as many as ([\d,]+)$/.exec(o), n = /^([\d,]+) is (\d+) more than ([\d,]+)$/.exec(o);
    return m ? N(m[1]) === N(m[2]) * N(m[3]) : n ? N(n[1]) === N(n[2]) + N(n[3]) : false;
  };
  const R: [RegExp, (m: string[]) => boolean][] = [
    // ---- 6.1.1 ----
    [/^Which sentence matches (\d+) = (\d+) × (\d+)\?$/, ([P, a, b]) => { expect(N(P)).toBe(N(a) * N(b)); expect(q.answer).toBe(`${P} is ${a} times as many as ${b}`); return exactlyOne(sent); }],
    [/^Which equation shows that (\d+) is (\d+) times as many as (\d+)\?$/, ([P, k, b]) => { expect(N(P)).toBe(N(k) * N(b)); return exactlyOne((o) => o === `${P} = ${k} × ${b}`); }],
    [/^What number is (\d+) times as many as ([\d,]+)\?$/, ([k, b]) => is(N(k) * N(b))],
    [/^([\d,]+) is ___ times as many as (\d+)\. What number goes in the blank\?$/, ([P, b]) => ex(N(P), N(b))],
    [/^([\d,]+) is (\d+) times as many as ___\. What number goes in the blank\?$/, ([P, k]) => ex(N(P), N(k))],
    [/^In the strip diagram, B is (\d+) times as many as A\. A is (\d+)\. How much more is B than A\?$/, ([k, a]) => { cmp2("A", N(a), "B", N(k), N(a), { diff: "?" }); return is((N(k) - 1) * N(a)); }],
    // ---- 6.1.2 and 6.6.1: two comparisons ----
    [new RegExp(`^(\\w+) has (\\d+) ${T6T}\\. (\\w+) has (\\d+) times as many \\3 as \\1\\. (\\w+) has (\\d+) fewer \\3 than \\4\\. How many \\3 does \\6 have\\?$`), ([, a, , , k, , d]) => is(N(a) * N(k) - N(d))],
    [new RegExp(`^(\\w+) has (\\d+) ${T6T}\\. (\\w+) has (\\d+) times as many \\3 as \\1\\. (\\w+) has (\\d+) more \\3 than \\4\\. How many \\3 do the three have in all\\?$`), ([, a, , , k, , d]) => is(N(a) + 2 * N(a) * N(k) + N(d))],
    // ---- 6.1.2: one comparison ----
    [new RegExp(`^(\\w+) has ([\\d,]+) ${T6T}\\. (?:(\\w+) has (\\d+) (times as many|more) \\3 (as|than) \\1|That is (\\d+) (times as many|more) \\3 (as|than) (\\w+) has)\\. (.+)$`), ([X_, a_, t, Yb, kb, wb, pb, ks, ws, ps, Ys, rest]) => {
      const big = Yb !== undefined, Y_ = big ? Yb : Ys, k = N(big ? kb : ks), w = big ? wb : ws, a = N(a_), times = w === "times as many";
      expect(big ? pb : ps).toBe(times ? "as" : "than"); expect(Y_).not.toBe(X_);
      const n = big ? (times ? a * k : a + k) : times ? a / k : a - k, op = big ? (times ? "Multiplication" : "Addition") : times ? "Division" : "Subtraction";
      if (rest === `Which operation finds how many ${t} ${Y_} has?`) { expect(Number.isInteger(n)).toBe(true); return exactlyOne((o) => o === op); }
      if (rest === `How many ${t} does ${Y_} have?`) return is(n);
      if (rest === `Which equation finds n, the number of ${t} ${Y_} has?`) return nIs(n);
      expect(rest, Q).toBe(`How many more ${t} does ${Y_} have than ${X_}?`); expect(big && times, Q).toBe(true); return is(a * k - a);
    }],
    // ---- 6.2.1 ----
    [/^A small aquarium has ([\d,]+) fish\. A city aquarium has (\d+) times as many fish\. How many fish does the city aquarium have\?$/, ([b, k]) => is(N(b) * N(k))],
    [/^A bike shop sells ([\d,]+) bikes in spring and ([\d,]+) bikes in winter\. How many times as many bikes does it sell in spring as in winter\?$/, ([A, B]) => ex(N(A), N(B))],
    [/^A ferry carries ([\d,]+) people in July\. That is (\d+) times as many people as it carries in January\. How many people does it carry in January\?$/, ([A, k]) => ex(N(A), N(k))],
    [/^A train station has (\d+) visitors on a quiet day\. On a busy day it has (\d+) times as many visitors\. How many visitors does it have on a busy day\?$/, ([a, k]) => is(N(a) * N(k))],
    [/^A recycling center collects ([\d,]+) cans\. That is (\d+) times as many cans as a school collects\. How many fewer cans does the school collect\?$/, ([A, k]) => { expect(N(A) % N(k)).toBe(0); return is(N(A) - N(A) / N(k)); }],
    // ---- 6.2.2 ----
    [/^(\w+) read ([\d,]+) pages this year\. That is (\d+) times as many pages as (\w+) read\. How many pages did \4 read\?$/, ([, A, k]) => ex(N(A), N(k))],
    [/^A pumpkin patch sold ([\d,]+) pumpkins in October, (\d+) times as many as in September\. How many did it sell in September\?$/, ([A, k]) => { rowIs(0, "Oct", [["", N(k)]], N(A)); rowIs(1, "Sep", [["?", 1]]); return ex(N(A), N(k)); }],
    [/^A science fair has ([\d,]+) visitors this year\. That is (\d+) times as many visitors as last year\. Which equation finds n, the number of visitors last year\?$/, ([A, k]) => { expect(N(A) % N(k)).toBe(0); return nIs(N(A) / N(k)); }],
    [/^A big toy factory makes ([\d,]+) kites a week\. That is (\d+) times as many kites as a small toy factory makes\. How many kites does the small factory make in a week\?$/, ([A, k]) => ex(N(A), N(k))],
    [/^A bookstore sells ([\d,]+) books in December\. That is (\d+) times as many books as it sells in June\. How many books does it sell in December and June together\?$/, ([A, k]) => { expect(N(A) % N(k)).toBe(0); return is(N(A) + N(A) / N(k)); }],
    // ---- 6.3.1 ----
    [new RegExp(`^(\\w+) collected (\\d+) ${T6T}\\. (\\w+) collected (\\d+) times as many \\3\\. How many (more )?\\3 did (?:they collect in all|\\4 collect than \\1)\\?$`), ([X_, a, , Y_, k, more]) => {
      cmp2(X_, N(a), Y_, N(k), N(a), more ? { diff: "?" } : { whole: "?" }); return is(N(a) * (N(k) + (more ? -1 : 1)));
    }],
    [new RegExp(`^The strip diagram shows how many ${T6T} (\\w+) and (\\w+) collected\\. Which equation finds n, the number of \\1 in all\\?$`), ([, X_, Y_]) => {
      const c = cs(), a = c.rows[0].segs[0].v as number, k = c.rows[1].segs[0].n!; cmp2(X_, a, Y_, k, a, { whole: "?" }); return nIs(a * (k + 1));
    }],
    [new RegExp(`^(\\w+) and (\\w+) collected ([\\d,]+) ${T6T} in all\\. \\2 collected (\\d+) times as many \\4 as \\1\\. How many \\4 did \\1 collect\\?$`), ([X_, Y_, W, , k]) => { cmp2(X_, "?", Y_, N(k), "", { whole: N(W) }); return ex(N(W), N(k) + 1); }],
    [new RegExp(`^(\\w+) collected (\\d+) times as many ${T6T} as (\\w+)\\. \\1 collected ([\\d,]+) more \\3 than \\4\\. How many \\3 did \\4 collect\\?$`), ([Y_, k, , X_, Dd]) => { cmp2(X_, "?", Y_, N(k), "", { diff: N(Dd) }); return ex(N(Dd), N(k) - 1); }],
    // ---- 6.4.1 ----
    [/^A bakery bakes ([\d,]+) rolls\. It sells (\d+) trays of (\d+) rolls\. How many rolls does it have left\?$/, ([A, k, v]) => { rowIs(0, "Rolls", [[N(v), N(k)], ["?", 1, true]], N(A), true); return is(N(A) - N(k) * N(v)); }],
    [/^A school buys (\d+) boxes of (\d+) markers and (\d+) more markers\. How many markers does it buy in all\?$/, ([k, v, a]) => { rowIs(0, "Markers", [[N(v), N(k)], [N(a), 1]], "?", true); return is(N(k) * N(v) + N(a)); }],
    [/^Two classes collect (\d+) and (\d+) cans\. They share all the cans equally among (\d+) teams\. How many cans does each team get\?$/, ([a, b, d]) => { rowIs(0, "Cans", [[N(a), 1], [N(b), 1]], N(a) + N(b), true); rowIs(1, "Teams", [["?", N(d)]], undefined, true); return ex(N(a) + N(b), N(d)); }],
    [/^(\w+) collects (\d+) shells each day for (\d+) days and gives (\d+) shells to a friend\. How many shells does \1 have left\?$/, ([, v, k, g]) => { rowIs(0, "Days", [[N(v), N(k)]], undefined, true); rowIs(1, "Shells", [[N(g), 1], ["?", 1, true]], undefined, true); return is(N(v) * N(k) - N(g)); }],
    [/^A farm packs (\d+) crates of (\d+) apples and (\d+) crates of (\d+) pears\. (\d+) stores share the fruit equally\. How many does each store get\?$/, ([k, v, m, u, d]) => {
      const T = N(k) * N(v) + N(m) * N(u); rowIs(0, "Fruit", [[N(v), N(k)], [N(u), N(m)]], T, true); rowIs(1, "Stores", [["?", N(d)]], undefined, true); return ex(T, N(d));
    }],
    [/^A bakery bakes ([\d,]+) rolls\. It sells (\d+) trays of (\d+) in the morning and (\d+) trays of (\d+) in the afternoon\. How many rolls are left\?$/, ([A, k, v, m, u]) => {
      rowIs(0, "Rolls", [[N(v), N(k)], [N(u), N(m)], ["?", 1, true]], N(A), true); return is(N(A) - N(k) * N(v) - N(m) * N(u));
    }],
    // ---- 6.5.1 ----
    [/^A theater has (\d+) rows of (\d+) seats and (\d+) more seats on the balcony\. How many seats does it have in all\?$/, ([r, s, b]) => is(N(r) * N(s) + N(b))],
    [/^A school orders (\d+) boxes of (\d+) pencils\. It gives (\d+) pencils to the art room\. Which equation finds n, the number of pencils left\?$/, ([k, v, g]) => nIs(N(k) * N(v) - N(g))],
    [/^A library has ([\d,]+) books\. It gives away (\d+) books and puts the rest equally on (\d+) shelves\. How many books go on each shelf\?$/, ([A, g, d]) => ex(N(A) - N(g), N(d))],
    [/^What is the value of n\? n = (.+)$/, ([e]) => is(ev5(e))],
    [/^A bakery bakes (\d+) trays of (\d+) rolls\. It sells (\d+) rolls and packs the rest in bags of (\d+)\. How many bags does it fill\?$/, ([t, v, s, d]) => ex(N(t) * N(v) - N(s), N(d))],
    [/^(\w+) buys (\d+) packs of (\d+) cards and (\d+) packs of (\d+) cards\. Which equation finds n, the number of cards \1 buys\?$/, ([, k, v, m, u]) => nIs(N(k) * N(v) + N(m) * N(u))],
    // ---- 6.5.2 ----
    [/^(A school collects (\d+) boxes of (\d+) cans and (\d+) more cans|A stadium has ([\d,]+) seats\. (\d+) schools buy (\d+) tickets each)\. (.+)$/, ([, k1, v1, a1, S, k2, v2, rest]) => {
      const cans = k1 !== undefined, n = cans ? N(k1) * N(v1) + N(a1) : N(S) - N(k2) * N(v2), e = cans ? N(k1) * r100t(N(v1)) + r100t(N(a1)) : r100t(N(S)) - N(k2) * r100t(N(v2)), ask = cans ? "cans does it collect" : "seats are still free";
      if (rest === `How many ${ask}? Which answer is reasonable?`) { expect(N(q.answer)).toBe(n); expect(far6(n, e), Q).toBe(false); return exactlyOne((o) => isNum(o) && !far6(N(o), e)); }
      if (rest === `Round each number to the nearest hundred. About how many ${ask}?`) return is(e);
      const m = new RegExp(`^\\w+ says the answer is ([\\d,]+) ${cans ? "cans" : "seats"}\\. Use an estimate: is that reasonable\\?$`).exec(rest); expect(m, Q).not.toBeNull();
      const x = N(m![1]), ok = x === n; expect(far6(x, e), Q).toBe(!ok); return exactlyOne((o) => o === `${ok ? "Yes" : "No"}: the estimate is ${fmt(e)}`);
    }],
    // ---- 6.5.3 ----
    [/^A bus company has (\d+) buses\. Each bus holds (\d+) people\. (\d+) drivers work today\. How many people can all the buses hold\?( Which fact is not needed\?)?$/, ([b, s, d, w]) => (w ? exactlyOne((o) => o === `${d} drivers`) : is(N(b) * N(s)))],
    [/^A garden has (\d+) rows of (\d+) tulips\. (\d+) people visit the garden\. How many tulips are in the garden\?( Which fact is not needed\?)?$/, ([r, t, v, w]) => (w ? exactlyOne((o) => o === `${v} people`) : is(N(r) * N(t)))],
    [/^A class reads (\d+) pages each day for (\d+) days\. The class has (\d+) students\. How many pages does the class read\?( Which fact is not needed\?)?$/, ([pp, d, c, w]) => (w ? exactlyOne((o) => o === `${c} students`) : is(N(pp) * N(d)))],
    [/^A farm has (\d+) rows of (\d+) apple trees and (\d+) pear trees\. (\d+) workers pick fruit\. How many trees does the farm have\?( Which fact is not needed\?)?$/, ([r, t, pr, k, w]) => (w ? exactlyOne((o) => o === `${k} workers`) : is(N(r) * N(t) + N(pr)))],
    [/^A school orders \d+ boxes of markers\. How many markers does it order\? What fact is missing\?$/, () => exactlyOne((o) => o === "How many markers are in each box")],
    [/^A baker puts \d+ muffins in each box\. How many boxes does the baker fill\? What fact is missing\?$/, () => exactlyOne((o) => o === "How many muffins the baker has")],
    [/^A bus has \d+ seats in each row\. How many seats does the bus have\? What fact is missing\?$/, () => exactlyOne((o) => o === "How many rows the bus has")],
    // ---- 6.6.1 ----
    [/^A camp buys (\d+) bags of (\d+) marshmallows\. It shares them equally among (\d+) campfires\. Which equation finds n, the number at each campfire\?$/, ([k, v, d]) => { expect((N(k) * N(v)) % N(d)).toBe(0); return nIs(N(k) * N(v) / N(d)); }],
    [/^A camp has (\d+) cabins of (\d+) campers and (\d+) counselors\. Each boat holds (\d+) people\. How many boat trips are needed to take everyone across the lake\?$/, ([k, c, s, d]) => { const T = N(k) * N(c) + N(s); expect(T % N(d)).not.toBe(0); return is(Math.ceil(T / N(d))); }],
    [/^A store gets (\d+) new games\. Then it sells (\d+) boxes of (\d+) games\. Now it has (\d+) games\. How many games did it have at the start\?$/, ([m, k, v, r]) => is(N(r) + N(k) * N(v) - N(m))],
    [/^A factory makes (\d+) toys each day for (\d+) days\. It ships them in boxes of (\d+)\. How many boxes does it fill\?$/, ([pp, d, b]) => ex(N(pp) * N(d), N(b))],
    [/^A school has (\d+) classes of (\d+) students\. Each table seats (\d+) students\. (\d+) tables are already set up\. How many more tables are needed for all the students\?$/, ([k, c, d, a]) => { const T = N(k) * N(c); expect(T % N(d)).not.toBe(0); return is(Math.ceil(T / N(d)) - N(a)); }],
  ];
  for (const [re, f] of R) { const m = re.exec(Q); if (m) return f(m.slice(1)); }
  return null;
}

/** Topic 7: factors, factor pairs, prime and composite numbers, multiples (numbers to 100), worked out again here. */
const divs7 = (n: number) => { const l: number[] = []; for (let d = 1; d <= n; d++) if (n % d === 0) l.push(d); return l; };
const pairs7 = (n: number) => divs7(n).filter((d) => d * d <= n).map((d) => `${d} × ${n / d}`);
const prime7 = (n: number) => divs7(n).length === 2;
function checkT7(q: Question): boolean | null {
  const Q = q.question, p = q.pic as CountPic | undefined, opts = [q.answer, ...q.wrong.map((w) => w.option)];
  const exactlyOne = (ok: (o: string) => boolean) => { expect(opts.filter(ok), Q).toEqual([q.answer]); return true; };
  const is = (n: number) => { expect(Number.isInteger(n) && n >= 0 && n <= 100, `${Q}: ${n}`).toBe(true); return exactlyOne((o) => isNum(o) && N(o) === n); };
  const nums = (ok: (n: number) => boolean) => { opts.forEach((o) => expect(isNum(o), Q).toBe(true)); return exactlyOne((o) => ok(N(o))); };
  const two = (o: string) => { const m = /^(\d+) and (\d+)$/.exec(o); expect(m, `${Q}: ${o}`).not.toBeNull(); return [Number(m![1]), Number(m![2])]; };
  const R: [RegExp, (m: number[]) => boolean][] = [
    // ---- 7.1.1 ----
    [/^Which factor pair of (\d+) does the array show\?$/, ([n]) => { if (p?.kind !== "darray") throw new Error(`no array: ${Q}`); expect(p.rows * p.cols, Q).toBe(n); return exactlyOne((o) => o === `${p.rows} and ${p.cols}`); }],
    [/^(\d+) and ___ are a factor pair of (\d+)\. What number goes in the blank\?$/, ([a, n]) => { expect(n % a, Q).toBe(0); return is(n / a); }],
    [/^\w+ lays (\d+) square tiles in a rectangle with (\d+) equal rows\. How many tiles are in each row\?$/, ([n, r]) => { expect(n % r, Q).toBe(0); return is(n / r); }],
    [/^Which equation shows that (\d+) is a factor of (\d+)\?$/, ([a, n]) => exactlyOne((o) => { const m = /^(\d+) × (\d+) = (\d+)$/.exec(o); return !!m && +m[1] * +m[2] === +m[3] && +m[3] === n && (+m[1] === a || +m[2] === a); })],
    [/^Which is a factor pair of (\d+)\?$/, ([n]) => exactlyOne((o) => { const [x, y] = two(o); return x * y === n; })],
    [/^Which is NOT a factor pair of (\d+)\?$/, ([n]) => exactlyOne((o) => { const [x, y] = two(o); return x * y !== n; })],
    // ---- 7.2.1 ----
    [/^Which number is a factor of (\d+)\?$/, ([n]) => nums((x) => n % x === 0)],
    [/^Which number is NOT a factor of (\d+)\?$/, ([n]) => nums((x) => n % x !== 0)],
    [/^Is (\d+) a factor of (\d+)\? Divide to find out\.$/, ([d, n]) => exactlyOne((o) => {
      const m = /^(Yes|No): (\d+) ÷ (\d+) = (\d+)(?: R (\d+))?$/.exec(o); expect(m, `${Q}: ${o}`).not.toBeNull();
      const k = +m![4], r = m![5] === undefined ? 0 : +m![5];
      return +m![2] === n && +m![3] === d && k === Math.floor(n / d) && r === n % d && (m![1] === "Yes") === (r === 0);
    })],
    [/^\w+ has (\d+) (?:stickers|stamps|photos|cards) to put in equal rows, with none left over\. How many rows could \w+ make\?$/, ([n]) => nums((x) => x > 1 && n % x === 0)],
    [/^Which number greater than 10 is a factor of (\d+)\?$/, ([n]) => { opts.forEach((o) => expect(N(o), Q).toBeGreaterThan(10)); return nums((x) => n % x === 0); }],
    [/^Which list shows only factors of (\d+)\?$/, ([n]) => exactlyOne((o) => { const m = /^(\d+), (\d+) and (\d+)$/.exec(o); expect(m, `${Q}: ${o}`).not.toBeNull(); return m!.slice(1).every((x) => n % +x === 0); })],
    // ---- 7.2.2 ----
    [/^Two numbers have a product of (\d+)\. One of them is (\d+)\. What is the other number\?$/, ([n, a]) => { expect(n % a, Q).toBe(0); return is(n / a); }],
    [/^Which two numbers have a product of (\d+)\?$/, ([n]) => exactlyOne((o) => { const [x, y] = two(o); return x * y === n; })],
    [/^Which three numbers have a product of (\d+)\?$/, ([n]) => exactlyOne((o) => { const m = /^(\d+), (\d+) and (\d+)$/.exec(o); expect(m, `${Q}: ${o}`).not.toBeNull(); return +m![1] * +m![2] * +m![3] === n; })],
    [/^Two numbers have a product of (\d+) and a sum of (\d+)\. What are the two numbers\?$/, ([n, s]) => exactlyOne((o) => { const [x, y] = two(o); return x * y === n && x + y === s; })],
    [/^Two numbers have a product of (\d+)\. One number is (\d+) more than the other\. What is the smaller number\?$/, ([n, k]) => { const x = divs7(n).filter((d) => d * (d + k) === n); expect(x.length, Q).toBe(1); return is(x[0]); }],
    [/^\w+ plants (\d+) trees in equal rows\. Each row has more than (\d+) and fewer than (\d+) trees\. How many trees could be in each row\?$/, ([n, lo, hi]) => nums((x) => n % x === 0 && x > lo && x < hi)],
    // ---- 7.3.1 ----
    [/^How many factor pairs does (\d+) have\?$/, ([n]) => is(pairs7(n).length)],
    [/^(\d+) has (\d+) factor pairs\. (?:Three|Four|Five) are (.+)\. Which factor pair is missing\?$/, () => {
      const m = /^(\d+) has (\d+) factor pairs\. (?:Three|Four|Five) are (.+)\. Which factor pair is missing\?$/.exec(Q)!, n = +m[1], all = pairs7(n), shown = m[3].split(/, | and /);
      expect(all.length, Q).toBe(+m[2]); shown.forEach((x) => expect(all, Q).toContain(x));
      const miss = all.filter((x) => !shown.includes(x)); expect(miss.length, Q).toBe(1); return exactlyOne((o) => o === miss[0]);
    }],
    [/^Which list shows all the factor pairs of (\d+)\?$/, ([n]) => exactlyOne((o) => o === pairs7(n).join(", "))],
    [/^How many factors does (\d+) have\?$/, ([n]) => is(divs7(n).length)],
    [/^Which number has the most factor pairs\?$/, () => { const c = opts.map((o) => pairs7(N(o)).length), mx = Math.max(...c); expect(c.filter((x) => x === mx).length, Q).toBe(1); return exactlyOne((o) => pairs7(N(o)).length === mx); }],
    // ---- 7.4.1 ----
    [/^Which number is prime\?$/, () => nums(prime7)],
    [/^Which number is composite\?$/, () => nums((x) => x > 1 && !prime7(x))],
    [/^Is (\d+) prime or composite\?$/, ([n]) => exactlyOne((o) => {
      if (o === `Prime: its only factors are 1 and ${n}`) return prime7(n);
      if (o === "Neither prime nor composite") return n === 1;
      const m = /^Composite: (\d+) = (\d+) × (\d+)$/.exec(o); expect(m, `${Q}: ${o}`).not.toBeNull();
      return +m![1] === n && +m![2] * +m![3] === n && +m![2] > 1 && +m![3] > 1;
    })],
    [/^How many prime numbers are there from (\d+) to (\d+)\?$/, ([a, b]) => is(Array.from({ length: b - a + 1 }, (_, i) => a + i).filter(prime7).length)],
    [/^\w+ says (\d+) is prime because it is odd\. Which is true\?$/, ([n]) => { expect(n % 2, Q).toBe(1); return exactlyOne((o) => {
      if (o.startsWith(`${n} is prime: `)) return prime7(n);
      const m = /^(\d+) is composite: (\d+) = (\d+) × (\d+)$/.exec(o); expect(m, `${Q}: ${o}`).not.toBeNull();
      return +m![1] === n && +m![2] === n && +m![3] * +m![4] === n && +m![3] > 1 && +m![4] > 1;
    }); }],
    // ---- 7.5.1 ----
    [/^Which number is a multiple of (\d+)\?$/, ([d]) => nums((x) => x % d === 0)],
    [/^The multiples of (\d+) start (\d+), (\d+), (\d+)\. What is the (\d+)th multiple of (\d+)\?$/, ([d, a, b, c, k, e]) => { expect([a, b, c, e], Q).toEqual([d, 2 * d, 3 * d, d]); return is(k * d); }],
    [/^Which number is NOT a multiple of (\d+)\?$/, ([d]) => nums((x) => x % d !== 0)],
    [/^Which number is a multiple of both (\d+) and (\d+)\?$/, ([a, b]) => nums((x) => x % a === 0 && x % b === 0)],
    [/^How many multiples of (\d+) are there from 1 to (\d+)\?$/, ([d, l]) => is(Math.floor(l / d))],
    [/^Which sentence is true\?$/, () => exactlyOne((o) => { const m = /^(\d+) is a (multiple|factor) of (\d+)$/.exec(o); expect(m, `${Q}: ${o}`).not.toBeNull(); const x = +m![1], y = +m![3]; return m![2] === "multiple" ? x % y === 0 : y % x === 0; })],
  ];
  for (const [re, f] of R) { const m = re.exec(Q); if (m) return f(m.slice(1).map(Number)); }
  return null;
}

// ---- Topic 8: fractions ----
type Fr8 = [number, number];
/** "3/4" → [3, 4]; "1 1/2", "0" and "1" for the benchmarks. */
const F8 = (t: string): Fr8 => {
  const m = /^(?:(\d+) )?(\d+)\/(\d+)$/.exec(t);
  if (m) return [(m[1] ? +m[1] * +m[3] : 0) + +m[2], +m[3]];
  expect(/^\d+$/.test(t), `a fraction: ${t}`).toBe(true); return [+t, 1];
};
const cv8 = (x: Fr8, y: Fr8) => x[0] * y[1] - y[0] * x[1];
const eq8 = (x: Fr8, y: Fr8) => cv8(x, y) === 0;
const gcd8 = (a: number, b: number): number => (b ? gcd8(b, a % b) : a);
const dist8 = (x: Fr8, y: Fr8): Fr8 => [Math.abs(cv8(x, y)), x[1] * y[1]];
const rel8 = (o: string) => { const m = /^(\d+\/\d+) ([<>=]) (\d+\/\d+)$/.exec(o); expect(m, o).not.toBeNull(); const c = cv8(F8(m![1]), F8(m![3])); return m![2] === "<" ? c < 0 : m![2] === ">" ? c > 0 : c === 0; };
const lcm8 = (a: number, b: number) => (a * b) / gcd8(a, b);
const WORD8: Record<string, number> = { halves: 2, thirds: 3, fourths: 4, fifths: 5, sixths: 6, eighths: 8, ninths: 9, tenths: 10, twelfths: 12 };
const FRX = String.raw`(\d+\/\d+)`;
const rx = (s: string) => new RegExp(`^${s.replace(/F/g, FRX)}$`);
function checkT8(q: Question): boolean | null {
  const Q = q.question, p = q.pic as CountPic | undefined, opts = [q.answer, ...q.wrong.map((w) => w.option)];
  const exactlyOne = (ok: (o: string) => boolean) => { expect(opts.filter(ok), Q).toEqual([q.answer]); return true; };
  const is = (n: number) => { expect(Number.isInteger(n) && n >= 0, `${Q}: ${n}`).toBe(true); return exactlyOne((o) => isNum(o) && N(o) === n); };
  const nums = (ok: (n: number) => boolean) => { opts.forEach((o) => expect(isNum(o), Q).toBe(true)); return exactlyOne((o) => ok(N(o))); };
  const pair = (o: string) => { const m = /^(\d+\/\d+) and (\d+\/\d+)$/.exec(o); expect(m, `${Q}: ${o}`).not.toBeNull(); return [F8(m![1]), F8(m![2])]; };
  /** One option only is the list of these fractions in order. */
  const order = (fs: string[], up: boolean) => {
    const s = [...fs].sort((x, y) => (up ? cv8(F8(x), F8(y)) : cv8(F8(y), F8(x))));
    for (let i = 1; i < s.length; i++) expect(cv8(F8(s[i - 1]), F8(s[i])), Q).not.toBe(0);
    opts.forEach((o) => expect([...o.split(", ")].sort(), `${Q}: ${o}`).toEqual([...fs].sort()));
    return exactlyOne((o) => o === s.join(", "));
  };
  const dir = () => { const m = /from (least to greatest|greatest to least)\?$/.exec(Q); expect(m, Q).not.toBeNull(); return m![1] === "least to greatest"; };
  const cmp = () => exactlyOne(rel8);
  /** The share model: its fraction of shaded parts, its parts and its small squares. */
  const share = (s: Share) => { const parts = s.parts.length, a = s.shade?.length ?? 0; return { parts, a, sq: s.shape === "rect" ? s.w * s.h : 0 }; };
  const pic = <K extends CountPic["kind"]>(k: K) => { if (p?.kind !== k) throw new Error(`no ${k}: ${Q}`); return p as Extract<CountPic, { kind: K }>; };
  const venn = () => { const v = pic("venn2"), a = +/^Multiples of (\d+)$/.exec(v.left)![1], b = +/^Multiples of (\d+)$/.exec(v.right)![1]; const at = (x: number) => (x % a === 0 && x % b === 0 ? "B" : x % a === 0 ? "L" : x % b === 0 ? "R" : "O"); return { v, a, b, at }; };
  const vennOK = () => { const { v, at } = venn(); v.items.forEach((it) => expect(at(it.n!), `${Q}: ${it.n}`).toBe(it.where)); return venn(); };
  const pts = (l: { n: number; pts?: [number, string][] }) => (l.pts ?? []).map(([t, s]) => [[t, l.n] as Fr8, s] as const);
  const R: [RegExp, (m: string[]) => boolean][] = [
    // ---- 8.1.1 ----
    [rx(String.raw`The model shows (\d+)/(\d+)\. Thin lines cut each part into (\d+) equal pieces\. What fraction of the whole is shaded\?`), ([a, b, r]) => {
      const { parts, a: k, sq } = share(pic("share").s); expect([parts, k, sq], Q).toEqual([+b, +a, +b * +r]);
      return exactlyOne((o) => F8(o)[1] === sq && eq8(F8(o), [k, parts]));
    }],
    [/^The thick lines cut the model into equal parts, and the thin lines cut it into small pieces\. Which two fractions name the shaded part\?$/, () => {
      const { parts, a, sq } = share(pic("share").s); return exactlyOne((o) => { const [x, y] = pair(o); return x[1] === parts && y[1] === sq && eq8(x, [a, parts]) && eq8(y, [a, parts]); });
    }],
    [rx(String.raw`The model shows (\d+)/(\d+), cut into (\d+) small pieces\. \1/\2 = ___/\3\. What number goes in the blank\?`), ([a, b, n]) => {
      const { parts, a: k, sq } = share(pic("share").s); expect([parts, k, sq], Q).toEqual([+b, +a, +n]); return is((+a * +n) / +b);
    }],
    [rx(String.raw`Model A shows (\d+)/(\d+)\. Model B is the same size, cut into (\d+) equal parts\. How many parts of model B must be shaded to show a fraction equal to \1/\2\?`), ([a, b, n]) => {
      const s = pic("shares"); expect([s.items[0].parts.length, s.items[0].shade?.length, s.items[1].parts.length, s.items[0].shape === "rect" && s.items[1].shape === "rect" && s.items[0].w === s.items[1].w && s.items[0].h === s.items[1].h], Q).toEqual([+b, +a, +n, true]);
      return is((+a * +n) / +b);
    }],
    [/^The square has 10 equal columns, and (\d+) are shaded\. Thin lines cut it into 100 small squares\. \1\/10 = ___\/100\. What number goes in the blank\?$/, ([a]) => {
      const { parts, a: k, sq } = share(pic("share").s); expect([parts, k, sq], Q).toEqual([10, +a, 100]); return is(10 * +a);
    }],
    [/^The model shows (\d+)\/(\d+)\. Which fraction is NOT equal to \1\/\2\?$/, ([a, b]) => { const { parts, a: k } = share(pic("share").s); expect([parts, k], Q).toEqual([+b, +a]); return exactlyOne((o) => !eq8(F8(o), [+a, +b])); }],
    // ---- 8.2.1 ----
    [/^Which point on the number line shows a fraction equal to (\d+)\/(\d+)\?$/, ([a, b]) => { const l = pic("fline"); return exactlyOne((o) => pts(l).some(([x, s]) => s === o && eq8(x, [+a, +b]))); }],
    [/^On a number line with each whole cut into (\d+) equal parts, how many parts from 0 is (\d+)\/(\d+)\?$/, ([n, a, b]) => { expect(pic("fline").n, Q).toBe(+n); return is((+a * +n) / +b); }],
    [/^The dot on the number line is at a fraction with (\d+) as its bottom number\. Which fraction is it\?$/, ([b]) => { const l = pic("fline"); return exactlyOne((o) => F8(o)[1] === +b && eq8(F8(o), [l.dot!, l.n])); }],
    [/^The dot on the top line is at (\d+)\/(\d+)\. Which point on the bottom line is at an equal fraction\?$/, ([a, b]) => {
      const [t, u] = pic("flines").ls; expect([t.n, t.dot], Q).toEqual([+b, +a]); return exactlyOne((o) => pts(u).some(([x, s]) => s === o && eq8(x, [+a, +b])));
    }],
    // ---- 8.2.2 ----
    [/^The dot on the top line is at (\d+)\/(\d+)\. Which fraction on the bottom line is equal to \1\/\2\?$/, ([a, b]) => {
      const [t, u] = pic("flines").ls; expect([t.n, t.dot], Q).toEqual([+b, +a]); return exactlyOne((o) => F8(o)[1] === u.n && eq8(F8(o), [+a, +b]));
    }],
    [/^The two dots are at the same place\. Which equation is true\?$/, () => {
      const [t, u] = pic("flines").ls; expect(eq8([t.dot!, t.n], [u.dot!, u.n]), Q).toBe(true);
      return exactlyOne((o) => { const [x, y] = o.split(" = ").map(F8); return eq8(x, y) && eq8(x, [t.dot!, t.n]) && y[1] === u.n; });
    }],
    [/^The dot on the top line is at (\d+)\/(\d+)\. Which two fractions on the other lines are equal to \1\/\2\?$/, ([a, b]) => {
      const [t, u, w] = pic("flines").ls; expect([t.n, t.dot], Q).toEqual([+b, +a]);
      return exactlyOne((o) => { const [x, y] = pair(o); return x[1] === u.n && y[1] === w.n && eq8(x, [+a, +b]) && eq8(y, [+a, +b]); });
    }],
    [/^Use the number lines\. Which fraction is NOT equal to the other three\?$/, () => {
      const ls = pic("flines").ls, d: Fr8 = [ls[0].dot!, ls[0].n]; opts.forEach((o) => expect(ls.map((l) => l.n), `${Q}: ${o}`).toContain(F8(o)[1]));
      return exactlyOne((o) => !eq8(F8(o), d));
    }],
    // ---- 8.3.1, 8.4.1 ----
    [/^(\d+)\/(\d+) = ___\/(\d+)\. What is the missing numerator\?$/, ([a, b, d]) => is((+a * +d) / +b)],
    [/^(\d+)\/(\d+) = (\d+)\/___\. What is the missing denominator\?$/, ([a, b, k]) => is((+b * +k) / +a)],
    [/^(\d+)\/(\d+) = ___\/(\d+) = (\d+)\/___\. What numbers go in the blanks, in order\?$/, ([a, b, d, k]) => exactlyOne((o) => o === `${(+a * +d) / +b} and ${(+b * +k) / +a}`)],
    // ---- 8.3.2 ----
    [rx(String.raw`The fractions (F(?:, F)*) are equal\. What fraction comes next in the pattern\?`), ([l]) => { const xs = l.split(", ").map(F8), x = xs[0]; xs.forEach((y, i) => expect(y, Q).toEqual([(i + 1) * x[0], (i + 1) * x[1]])); return exactlyOne((o) => o === `${(xs.length + 1) * x[0]}/${(xs.length + 1) * x[1]}`); }],
    [rx(String.raw`What fraction goes in the blank\? F, F, ___, F, F`), ([t1, t2, t4, t5]) => { const x = F8(t1); [t2, t4, t5].map(F8).forEach((y, i) => expect(y, Q).toEqual([[2, 4, 5][i] * x[0], [2, 4, 5][i] * x[1]])); return exactlyOne((o) => o === `${3 * x[0]}/${3 * x[1]}`); }],
    [rx(String.raw`The pattern F, F, F, … goes on\. What is the (\d+)(?:st|nd|rd|th) fraction\?`), ([t1, , , k]) => { const x = F8(t1); return exactlyOne((o) => o === `${+k * x[0]}/${+k * x[1]}`); }],
    [rx(String.raw`In the pattern F, F, F, …, which fraction has (\d+) as its (top|bottom) number\?`), ([t1, , , n, w]) => { const x = F8(t1); return exactlyOne((o) => F8(o)[w === "top" ? 0 : 1] === +n && eq8(F8(o), x) && F8(o)[0] % x[0] === 0); }],
    [rx(String.raw`Which fraction is NOT in the pattern F, F, F, …\?`), ([t1]) => { const x = F8(t1); return exactlyOne((o) => { const y = F8(o); return !(y[0] % x[0] === 0 && (y[0] / x[0]) * x[1] === y[1]); }); }],
    // ---- 8.4.1 ----
    [/^Divide the top and the bottom of (\d+)\/(\d+) by (\d+)\. Which fraction do you get\?$/, ([a, b, g]) => exactlyOne((o) => o === `${+a / +g}/${+b / +g}`)],
    [/^Which fraction is equal to (\d+)\/(\d+)\?$/, ([a, b]) => exactlyOne((o) => eq8(F8(o), [+a, +b]))],
    [/^By which number can you divide both the top and the bottom of (\d+)\/(\d+)\?$/, ([a, b]) => nums((x) => x > 1 && +a % x === 0 && +b % x === 0)],
    [/^Which fraction equal to (\d+)\/(\d+) has the smallest top and bottom numbers\?$/, ([a, b]) => exactlyOne((o) => eq8(F8(o), [+a, +b]) && gcd8(...F8(o)) === 1)],
    [/^Which fraction is NOT equal to (\d+)\/(\d+)\?$/, ([a, b]) => exactlyOne((o) => !eq8(F8(o), [+a, +b]))],
    // ---- 8.4.2 ----
    [/^Where does (\d+) go in the Venn diagram\?$/, ([x]) => { const { a, b, at } = vennOK(); return exactlyOne((o) => o === { L: `Ring of ${a} only`, R: `Ring of ${b} only`, B: "Both rings", O: "Outside" }[at(+x)]); }],
    [/^Which number goes where the two rings cross\?$/, () => { const { at } = vennOK(); return nums((x) => at(x) === "B"); }],
    [/^One number is in the wrong place\. Which one\?$/, () => { const { v, at } = venn(), bad = v.items.filter((it) => at(it.n!) !== it.where); expect(bad.length, Q).toBe(1); return is(bad[0].n!); }],
    [/^How many numbers from 1 to (\d+) go where the two rings cross\?$/, ([m]) => { const { a, b } = vennOK(); return is(Math.floor(+m / lcm8(a, b))); }],
    [/^Which number goes in the ring for multiples of (\d+) only\?$/, ([d]) => { const { a, b, at } = vennOK(); expect([a, b], Q).toContain(+d); return nums((x) => at(x) === (+d === a ? "L" : "R")); }],
    [/^What is the least number that goes where the two rings cross\?$/, () => { const { a, b } = vennOK(); return is(lcm8(a, b)); }],
    // ---- 8.5.1 ----
    [/^Which fraction is (greater|less) than 1\/2\?$/, ([w]) => exactlyOne((o) => (w === "greater" ? cv8(F8(o), [1, 2]) > 0 : cv8(F8(o), [1, 2]) < 0))],
    [/^Which fraction is closest to (1|1\/2)\?$/, ([m]) => { const d = (o: string) => dist8(F8(o), F8(m)); return exactlyOne((o) => opts.every((z) => z === o || cv8(d(o), d(z)) < 0)); }],
    [rx(String.raw`Which benchmark is F closest to: 0, 1/2, 1 or 1 1/2\?`), ([x]) => { expect([...opts].sort(), Q).toEqual(["0", "1", "1 1/2", "1/2"]); const d = (o: string) => dist8(F8(x), F8(o)); return exactlyOne((o) => opts.every((z) => z === o || cv8(d(o), d(z)) < 0)); }],
    [/^Which two fractions are both between 1\/2 and 1\?$/, () => exactlyOne((o) => pair(o).every((x) => cv8(x, [1, 2]) > 0 && cv8(x, [1, 1]) < 0))],
    // ---- comparisons (8.5.2, 8.6.1, 8.6.2, 8.6.3) ----
    [rx(String.raw`Use (?:1/2|1) to compare F and F\. Which comparison is true\?`), () => cmp()],
    [rx(String.raw`Compare F and F\. Which comparison is true\?`), () => cmp()],
    [rx(String.raw`Point P is at F and point Q is at F\. Which comparison is true\?`), ([x, y]) => { const [a, b] = pic("flines").ls.map((l) => pts(l)[0]); expect([a[1], b[1], eq8(a[0], F8(x)), eq8(b[0], F8(y))], Q).toEqual(["P", "Q", true, true]); return cmp(); }],
    [rx(String.raw`The bars show F and F\. Which comparison is true\?`), ([x, y]) => { expect(pic("fbar").bars.map((b) => `${b.k}/${b.n}`), Q).toEqual([x, y]); return cmp(); }],
    [rx(String.raw`The circles are the same size and show F and F\. Which comparison is true\?`), ([x, y]) => { expect(pic("shares").items.map((s) => `${s.shade!.length}/${s.parts.length}`), Q).toEqual([x, y]); return cmp(); }],
    [rx(String.raw`Models A and B are the same size\. A shows F and B shows F\. Which comparison is true\?`), ([x, y]) => { expect(pic("shares").items.map((s) => `${s.shade!.length}/${s.parts.length}`), Q).toEqual([x, y]); return cmp(); }],
    [rx(String.raw`(\w+) ate F of a pizza\. (\w+) ate F of a pizza of the same size\. Who ate more\?`), ([n1, x, n2, y]) => { const w = cv8(F8(x), F8(y)) > 0 ? n1 : n2; expect(cv8(F8(x), F8(y)), Q).not.toBe(0); return exactlyOne((o) => o.startsWith(`${w}:`)); }],
    // ---- orders ----
    [rx(String.raw`(?:Use 1/2 and 1 to order|Order|Graph) F, F and F(?: on the number line)?\. Which list goes from (?:least to greatest|greatest to least)\?`), ([x, y, z]) => order([x, y, z], dir())],
    [rx(String.raw`Points P, Q and R are at F, F and F\. Which list goes from (?:least to greatest|greatest to least)\?`), ([x, y, z]) => { expect(pic("flines").ls.map((l) => pts(l)[0][1]), Q).toEqual(["P", "Q", "R"]); pic("flines").ls.forEach((l, i) => expect(eq8(pts(l)[0][0], F8([x, y, z][i])), Q).toBe(true)); return order([x, y, z], dir()); }],
    [rx(String.raw`The bars show F, F and F\. Which list goes from least to greatest\?`), ([x, y, z]) => { expect(pic("fbar").bars.map((b) => `${b.k}/${b.n}`), Q).toEqual([x, y, z]); return order([x, y, z], true); }],
    [rx(String.raw`F, F and F are graphed on the number line\. Which list goes from least to greatest\?`), ([x, y, z]) => { const l = pic("fline"); [x, y, z].forEach((f) => expect(pts(l).some(([t, s]) => s === f && eq8(t, F8(f))), Q).toBe(true)); return order([x, y, z], true); }],
    [/^Which fraction graphed on the number line is the greatest\?$/, () => { const l = pic("fline"), ps = pts(l); ps.forEach(([t, s]) => expect(eq8(t, F8(s)), Q).toBe(true)); opts.forEach((o) => expect(ps.map((x) => x[1]), Q).toContain(o)); return exactlyOne((o) => opts.every((z) => z === o || cv8(F8(o), F8(z)) > 0)); }],
    // ---- between ----
    [rx(String.raw`Which fraction is between F and F\?`), ([x, y]) => exactlyOne((o) => cv8(F8(o), F8(x)) * cv8(F8(o), F8(y)) < 0)],
    [rx(String.raw`Point P is at F and point Q is at F\. Which fraction is between them\?`), ([x, y]) => { const [a, b] = pic("flines").ls.map((l) => pts(l)[0][0]); expect([eq8(a, F8(x)), eq8(b, F8(y))], Q).toEqual([true, true]); return exactlyOne((o) => cv8(F8(o), F8(x)) * cv8(F8(o), F8(y)) < 0); }],
    // ---- 8.5.3 ----
    [/^Which top number makes ___\/(\d+) ([<>]) 1\/2 true\?$/, ([b, s]) => nums((t) => (s === ">" ? 2 * t > +b : 2 * t < +b))],
    [/^What is the greatest top number that makes ___\/(\d+) < 1\/2 true\?$/, ([b]) => is(Math.ceil(+b / 2) - 1)],
    [/^What is the least top number that makes ___\/(\d+) > 1\/2 true\?$/, ([b]) => is(Math.floor(+b / 2) + 1)],
    [/^Which top number makes 1\/2 < ___\/(\d+) < 1 true\?$/, ([b]) => nums((t) => 2 * t > +b && t < +b)],
    [/^How many whole numbers can go in the blank to make 1\/2 < ___\/(\d+) < 1 true\?$/, ([b]) => is(+b - 1 - Math.floor(+b / 2))],
    // ---- 8.6.2, 8.6.3 ----
    [rx(String.raw`Which fraction is (greater|less) than F\?`), ([w, x]) => exactlyOne((o) => (w === "greater" ? cv8(F8(o), F8(x)) > 0 : cv8(F8(o), F8(x)) < 0))],
    [rx(String.raw`The bars show F and F\. How many (\w+) more is the greater fraction\?`), ([x, y, w]) => { expect(pic("fbar").bars.map((b) => `${b.k}/${b.n}`), Q).toEqual([x, y]); const d = WORD8[w], [a, b] = [F8(x), F8(y)]; return is((Math.abs(cv8(a, b)) * d) / (a[1] * b[1])); }],
    [rx(String.raw`\w+ says F > F because (\d+) > (\d+)\. Use the bars: is \w+ right\?`), ([x, y]) => { expect(pic("fbar").bars.map((b) => `${b.k}/${b.n}`), Q).toEqual([x, y]); const t = cv8(F8(x), F8(y)) > 0; return exactlyOne((o) => o === (t ? `Yes: ${x} > ${y}` : `No: ${x} < ${y}`)); }],
    // ---- 8.7.1 (liter, kilogram or cup) ----
    [rx(String.raw`A recipe uses F (?:liter|kilogram|cup) of (\w+) and F (?:liter|kilogram|cup) of (\w+)\. Which does it use more of\?`), ([x, i1, y, i2]) => { const c = cv8(F8(x), F8(y)); expect(c, Q).not.toBe(0); const w = c > 0 ? i1 : i2; return exactlyOne((o) => o.startsWith(`${w[0].toUpperCase()}${w.slice(1)}:`)); }],
    [rx(String.raw`\w+ needs F (?:liter|kilogram|cup) of \w+ for a recipe and has F (?:liter|kilogram|cup)\. Does \w+ have enough\?`), ([x, y]) => { const c = cv8(F8(y), F8(x)); expect(c, Q).not.toBe(0); return exactlyOne((o) => o === (c > 0 ? `Yes: ${y} > ${x}` : `No: ${y} < ${x}`)); }],
    [/^Four recipes need (\w+): (.+)\. Which recipe uses the most \1\?$/, ([, l]) => {
      const xs = l.split(/, | and /).map((t) => { const m = /^(\w+) (\d+\/\d+) (?:liter|kilogram|cup)$/.exec(t); expect(m, `${Q}: ${t}`).not.toBeNull(); return [m![1], F8(m![2])] as const; });
      expect(xs.length, Q).toBe(4); const top = xs.filter(([, x]) => xs.every(([, y]) => cv8(x, y) >= 0)); expect(top.length, Q).toBe(1);
      return exactlyOne((o) => o === top[0][0][0].toUpperCase() + top[0][0].slice(1));
    }],
    [rx(String.raw`\w+ says F (?:liter|kilogram|cup) of \w+ is more than F (?:liter|kilogram|cup) because (\d+) is greater than (\d+)\. Is \w+ right\?`), ([x, y]) => { const t = cv8(F8(x), F8(y)) > 0; return exactlyOne((o) => o === (t ? `Yes: ${x} > ${y}` : `No: ${x} < ${y}`)); }],
    [rx(String.raw`A recipe needs more than F (liter|kilogram|cup) of \w+ but less than F \2\. Which amount works\?`), ([x, u, y]) => exactlyOne((o) => { const m = new RegExp(`^(\\d+/\\d+) ${u}$`).exec(o); expect(m, `${Q}: ${o}`).not.toBeNull(); return cv8(F8(m![1]), F8(x)) > 0 && cv8(F8(m![1]), F8(y)) < 0; })],
    [rx(String.raw`A cake uses F (?:liter|kilogram|cup) of (\w+), F (?:liter|kilogram|cup) of (\w+) and F (?:liter|kilogram|cup) of (\w+)\. Which list goes from least to most\?`), ([x, i, y, j, z, k]) => {
      const l: [Fr8, string][] = [[F8(x), i], [F8(y), j], [F8(z), k]]; l.sort((a, b) => cv8(a[0], b[0])); expect(cv8(l[0][0], l[1][0]) < 0 && cv8(l[1][0], l[2][0]) < 0, Q).toBe(true);
      return exactlyOne((o) => o === l.map((e) => e[1]).join(", "));
    }],
  ];
  for (const [re, f] of R) { const m = re.exec(Q); if (m) return f(m.slice(1)); }
  return null;
}

// ---- Topic 9: fractions and mixed numbers ("2 3/8", "11/8", "3"), expressions with + and − worked left to right ----
type Fr9 = [number, number];
const F9 = (s: string): Fr9 => {
  let m = /^(\d+) (\d+)\/(\d+)$/.exec(s);
  if (m) return [+m[1] * +m[3] + +m[2], +m[3]];
  m = /^(\d+)\/(\d+)$/.exec(s);
  if (m) { expect(+m[2], s).toBeGreaterThan(0); return [+m[1], +m[2]]; }
  m = /^(\d+)$/.exec(s); expect(m, `a number: ${s}`).not.toBeNull(); return [+m![1], 1];
};
const cv9 = (x: Fr9, y: Fr9) => x[0] * y[1] - y[0] * x[1];
const eq9 = (x: Fr9, y: Fr9) => cv9(x, y) === 0;
const E9 = (s: string): Fr9 => { const t = s.split(/ ([+−]) /); let v = F9(t[0]); for (let i = 1; i < t.length; i += 2) { const y = F9(t[i + 1]); v = [t[i] === "+" ? v[0] * y[1] + y[0] * v[1] : v[0] * y[1] - y[0] * v[1], v[1] * y[1]]; } return v; };
const terms9 = (s: string) => { const t = s.split(/ ([+−]) /); return { terms: t.filter((_, i) => i % 2 === 0).map(F9), ops: t.filter((_, i) => i % 2 === 1) }; };
/** an equation (or a chain of them) whose sides are all equal */
const eqT9 = (s: string) => { const sides = s.split(" = ").map(E9); return sides.length > 1 && sides.every((x) => eq9(x, sides[0]) && x[0] >= 0); };
const MIX9 = /^(\d+ \d+\/\d+|\d+)$/;
const isMixed9 = (o: string) => { const m = /^(\d+) (\d+)\/(\d+)$/.exec(o); return m ? +m[2] < +m[3] && +m[2] > 0 : /^\d+$/.test(o); };
/** What a model shows: the first fraction, then what is added (one or two more colors) or taken away (crossed out, hops back). */
function model9(p: CountPic | undefined, Q: string): { op: string; terms: Fr9[] } {
  if (p?.kind === "fbar") {
    const n = p.bars[0].n, sum = (k: "k" | "k2" | "k3" | "x") => p.bars.reduce((a, b) => a + (b[k] ?? 0), 0);
    p.bars.forEach((b, i) => { expect(b.n, Q).toBe(n); if (i < p.bars.length - 1) expect(b.k + (b.k2 ?? 0), `${Q}: a bar before the last is full`).toBe(n); });
    if (sum("x")) return { op: "−", terms: [[sum("k"), n], [sum("x"), n]] };
    return { op: "+", terms: [[sum("k"), n], [sum("k2"), n], ...(sum("k3") ? [[sum("k3"), n] as Fr9] : [])] };
  }
  if (p?.kind === "share" || p?.kind === "shares") {
    const items = p.kind === "share" ? [p.s] : p.items, n = items[0].parts.length, sum = (k: "shade" | "shade2" | "cross") => items.reduce((a, s) => a + (s[k]?.length ?? 0), 0);
    items.forEach((s) => expect(s.parts.length, Q).toBe(n));
    if (sum("cross")) return { op: "−", terms: [[sum("shade"), n], [sum("cross"), n]] };
    return { op: "+", terms: [[sum("shade"), n], [sum("shade2"), n]] };
  }
  if (p?.kind === "fline") {
    expect([p.seg?.[0], p.seg?.[1], p.from], Q).toEqual([0, p.from, p.seg?.[1]]);
    return { op: p.back ? "−" : "+", terms: [[p.seg![1], p.n], [p.hops!, p.n]] };
  }
  throw new Error(`no model: ${Q}`);
}
/** the model shows exactly this expression (the same fractions in order, the same sign) */
const shows9 = (e: string, p: CountPic | undefined, Q: string) => { const m = model9(p, Q), t = terms9(e); return t.ops.every((o) => o === m.op) && t.terms.length === m.terms.length && t.terms.every((x, i) => eq9(x, m.terms[i])); };
const M9 = String.raw`(\d+ \d+\/\d+|\d+\/\d+|\d+)`;
const rx9 = (s: string) => new RegExp(`^${s.replace(/\bF\b/g, String.raw`(\d+\/\d+)`).replace(/\bM\b/g, M9)}$`);
const UN9 = "(liter|kilogram|cup)";
function checkT9(q: Question): boolean | null {
  const Q = q.question, p = q.pic as CountPic | undefined, opts = [q.answer, ...q.wrong.map((w) => w.option)];
  const exactlyOne = (ok: (o: string) => boolean) => { expect(opts.filter(ok), Q).toEqual([q.answer]); return true; };
  // a mixed number asked: the answer is one, and no option is a fraction past 1 (the same number in another form)
  const val = (v: Fr9, form?: string) => { if (form === "mixed number") { expect(MIX9.test(q.answer) && isMixed9(q.answer), Q).toBe(true); opts.forEach((o) => expect(/^(\d+)\/(\d+)$/.test(o) && F9(o)[0] >= F9(o)[1], `${Q}: ${o}`).toBe(false)); } if (form === "fraction") opts.forEach((o) => expect(/^\d+\/\d+$/.test(o), `${Q}: ${o}`).toBe(true)); return exactlyOne((o) => eq9(F9(o), v)); };
  const pic = <K extends CountPic["kind"]>(k: K) => { if (p?.kind !== k) throw new Error(`no ${k}: ${Q}`); return p as Extract<CountPic, { kind: K }>; };
  const amt = (a: string, u: string) => { expect(eq9(F9(a), [1, 1]) || cv9(F9(a), [1, 1]) < 0 ? !u.endsWith("s") : u.endsWith("s"), `${Q}: ${a} ${u}`).toBe(true); return F9(a); };
  const R: [RegExp, (m: string[]) => boolean][] = [
    // ---- models ----
    [/^Which model shows (.+)\?$/, ([e]) => exactlyOne((o) => shows9(e, q.optionPics![o] as CountPic, Q))],
    [/^Which equation (?:does the (?:strip model|area model|circle model|number line) show|do the bars show)\?$/, () => exactlyOne((o) => eqT9(o) && shows9(o.split(" = ")[0], p, Q))],
    [/^Use the (?:strip model|area model|circle model|number line|bars)\. What is (.+?)\?(?: Write it as a (mixed number|fraction)\.)?$/, ([e, form]) => { expect(shows9(e, p, Q), Q).toBe(true); return val(E9(e), form); }],
    [rx9(String.raw`Use the two area models\. What is F \+ F\?(?: Write it as a (mixed number|fraction)\.)?`), ([x, y, form]) => { expect(pic("shares").items.map((s) => `${s.shade!.length}/${s.parts.length}`), Q).toEqual([x, y]); return val(E9(`${x} + ${y}`), form); }],
    [/^Use the number line\. (.+___.+)\. What is the missing fraction\?$/, ([e]) => { const l = pic("fline"), [lhs, rhs] = e.split(" = "); expect([eq9([l.seg![1], l.n], F9(lhs.split(" ")[0])), eq9([l.dot!, l.n], F9(rhs))], Q).toEqual([true, true]); return exactlyOne((o) => eqT9(e.replace("___", o))); }],
    [/^Which point on the number line shows (.+)\?$/, ([e]) => { const l = pic("fline"), v = E9(e); return exactlyOne((o) => (l.pts ?? []).some(([t, s]) => s === o && eq9([t, l.n], v))); }],
    [rx9(String.raw`Point P is at F and point Q is at F\. How far apart are they\?`), ([x, y]) => { const l = pic("fline"); expect((l.pts ?? []).map(([t, s]) => `${s}:${t}/${l.n}`).sort(), Q).toEqual([`P:${x}`, `Q:${y}`]); return val(E9(`${x} − ${y}`)); }],
    [rx9(String.raw`The strip model shows (F \+ F)\. Which other sum has the same total\?`), ([e]) => { expect(shows9(e, p, Q), Q).toBe(true); return exactlyOne((o) => o !== e && eq9(E9(o), E9(e))); }],
    [/^Use the area model\. How much more must be shaded to make one whole\?$/, () => { const m = model9(p, Q); expect(m.op, Q).toBe("+"); return val(E9(`1 − ${m.terms.map((t) => `${t[0]}/${t[1]}`).join(" − ")}`)); }],
    [rx9(String.raw`The strips show F and F\. How much greater is \1 than \2\?`), ([x, y]) => { expect(pic("fbar").bars.map((b) => `${b.k}/${b.n}`), Q).toEqual([x, y]); return val(E9(`${x} − ${y}`)); }],
    [/^Models A and B are the same size\. How much more is shaded in A than in B\?$/, () => { const [a, b] = pic("shares").items; expect(a.parts.length, Q).toBe(b.parts.length); return val([a.shade!.length - b.shade!.length, a.parts.length]); }],
    // ---- equations, blanks, true or false ----
    [/^(.*___.*)\. What (?:is the missing (?:fraction|mixed number)|number goes in the blank)\?$/, ([e]) => exactlyOne((o) => eqT9(e.replace("___", o)))],
    [/^Which equation is true\?$/, () => exactlyOne(eqT9)],
    [rx9(String.raw`What is a good first step to find M − M\?`), ([x, y]) => { const [a, n] = F9(x), w = Math.floor(a / n), r = a % n; expect(r < F9(y)[0] % n, Q).toBe(true); return exactlyOne((o) => o === `Rename ${x} as ${w - 1} ${r + n}/${n}`); }],
    [/^What is (.+?)\?(?: Write it as a (mixed number|fraction)\.)?$/, ([e, form]) => val(E9(e), form)],
    [/^Which has the greatest value\?$/, () => exactlyOne((o) => opts.every((z) => z === o || cv9(E9(o), E9(z)) > 0))],
    // ---- decompose ----
    [/^Which sum is equal to the shaded parts\?$/, () => { const b = pic("fbar").bars; return exactlyOne((o) => eq9(E9(o), [b.reduce((a, x) => a + x.k, 0), b[0].n])); }],
    [/^Which sum is equal to (.+)\?$/, ([x]) => exactlyOne((o) => eq9(E9(o), F9(x)))],
    [/^Which (?:sum )?is NOT equal to (.+)\?$/, ([x]) => exactlyOne((o) => !eq9(E9(o), F9(x)))],
    [/^Which two sums are both equal to (.+)\?$/, ([x]) => exactlyOne((o) => o.split(" and ").length === 2 && o.split(" and ").every((e) => eq9(E9(e), F9(x))))],
    // ---- mixed numbers ----
    [/^What mixed number do the bars show\?$/, () => { const b = pic("fbar").bars; b.slice(0, -1).forEach((x) => expect(x.k, Q).toBe(x.n)); return val([b.reduce((a, x) => a + x.k, 0), b[0].n], "mixed number"); }],
    [/^Which is a mixed number\?$/, () => exactlyOne((o) => /^\d+ \d+\/\d+$/.test(o) && isMixed9(o))],
    [rx9(String.raw`Write F as a mixed number\.`), ([x]) => val(F9(x), "mixed number")],
    [rx9(String.raw`Write M as a fraction\.`), ([x]) => val(F9(x), "fraction")],
    [/^What mixed number is at the dot\?$/, () => { const l = pic("fline"); return val([l.dot!, l.n], "mixed number"); }],
    [rx9(String.raw`F is between which two whole numbers\?`), ([x]) => exactlyOne((o) => { const m = /^(\d+) and (\d+)$/.exec(o); expect(m, `${Q}: ${o}`).not.toBeNull(); return +m![2] === +m![1] + 1 && cv9(F9(x), [+m![1], 1]) > 0 && cv9(F9(x), [+m![2], 1]) < 0; })],
    [rx9(String.raw`Which shows M broken apart into a whole number and a fraction\?`), ([x]) => exactlyOne((o) => /^\d+ \+ \d+\/\d+$/.test(o) && eq9(E9(o), F9(x)) && isMixed9(o.replace(" + ", " ")))],
    [rx9(String.raw`Which way of breaking apart M makes a whole with M\?`), ([b, a]) => { const A = F9(a); return exactlyOne((o) => { const t = o.split(" + "); return eq9(E9(o), F9(b)) && eq9(E9(`${A[0] % A[1]}/${A[1]} + ${t[0]}`), [1, 1]); }); }],
    // ---- 9.10.1 ----
    [rx9(String.raw`\w+ paints F of a mural\. \w+ paints F of the same mural\. How much of the mural do they paint in all\?`), ([x, y]) => val(E9(`${x} + ${y}`))],
    [rx9(String.raw`(\w+) has F of a pan of cornbread\. \1 gives F of the pan to \w+\. How much of the pan does \1 have now\?`), ([, x, y]) => val(E9(`${x} − ${y}`))],
    [rx9(String.raw`(\w+) has read F of a book\. (\w+) has read F of the same book\. How much more of the book has \1 read\?`), ([, x, , y]) => val(E9(`${x} − ${y}`))],
    [rx9(String.raw`\w+'s team eats F of a pizza at lunch and F of another pizza of the same size after the game\. How many pizzas does the team eat in all\?`), ([x, y]) => val(E9(`${x} + ${y}`), "mixed number")],
    [rx9(String.raw`(\w+) has F of a bag of beads\. \1 uses F of the bag on Monday and F of the bag on Tuesday\. How much of the bag is left\?`), ([, x, y, z]) => val(E9(`${x} − ${y} − ${z}`))],
    [rx9(String.raw`(\w+) eats F of a cake\. Now F of the cake is left\. How much of the cake was there before \1 ate\?`), ([, x, y]) => val(E9(`${x} + ${y}`))],
    // ---- 9.10.2 ----
    [rx9(String.raw`\w+'s class eats M pizzas on Monday and M pizzas on Friday\. How many pizzas does the class eat in all\?`), ([x, y]) => val(E9(`${x} + ${y}`), "mixed number")],
    [rx9(String.raw`A bakery sells M pies in the morning and M pies in the afternoon\. How many pies does it sell in all\?`), ([x, y]) => val(E9(`${x} + ${y}`), "mixed number")],
    [rx9(String.raw`There are M cakes at a party\. The guests eat M cakes\. How many cakes are left\?`), ([x, y]) => val(E9(`${x} − ${y}`))],
    [rx9(String.raw`(\w+) has M loaves of bread and gives M loaves to a neighbor\. How many loaves does \1 have left\?`), ([, x, y]) => val(E9(`${x} − ${y}`))],
    [rx9(String.raw`(\w+) bakes M trays of muffins\. \w+ bakes M trays\. How many more trays does \1 bake\?`), ([, x, y]) => val(E9(`${x} − ${y}`))],
    [rx9(String.raw`A café has M pies\. It sells M pies at lunch and M pies at dinner\. How many pies are left\?`), ([x, y, z]) => val(E9(`${x} − ${y} − ${z}`))],
    // ---- 9.10.3 (liter, kilogram or cup; "3/4 cup", "1 1/4 cups") ----
    [rx9(String.raw`A recipe uses M ${UN9}(s?) of (\w+)\. \w+ adds M ${UN9}(s?) more \4\. How many \2s of \4 is that in all\?`), ([x, u, s1, , y, u2, s2]) => { expect(u2, Q).toBe(u); const a = amt(x, u + s1), b = amt(y, u + s2); return val([a[0] * b[1] + b[0] * a[1], a[1] * b[1]], "mixed number"); }],
    [rx9(String.raw`\w+ has M ${UN9}(s?) of (\w+) and uses M ${UN9}(s?) in a recipe\. How many \2s of \4 are left\?`), ([x, u, s1, , y, u2, s2]) => { expect(u2, Q).toBe(u); amt(x, u + s1); amt(y, u + s2); return val(E9(`${x} − ${y}`)); }],
    [rx9(String.raw`A recipe needs M ${UN9}(s?) of (\w+)\. (\w+) has M ${UN9}(s?)\. How many more \2s of \4 does \5 need\?`), ([x, u, s1, , , y, u2, s2]) => { expect(u2, Q).toBe(u); amt(x, u + s1); amt(y, u + s2); return val(E9(`${x} − ${y}`)); }],
    [rx9(String.raw`A recipe uses M ${UN9}(s?) of (\w+)\. (\w+) makes the recipe two times\. How many \2s of \4 does \5 use\?`), ([x, u, s1]) => { amt(x, u + s1); return val(E9(`${x} + ${x}`), "mixed number"); }],
    [rx9(String.raw`(\w+) has (\d+) ${UN9}s of (\w+)\. One recipe uses M ${UN9}(s?) and another uses M ${UN9}(s?)\. How many \3s of \4 are left\?`), ([, w, u, , x, u2, s1, y, u3, s2]) => { expect([u2, u3], Q).toEqual([u, u]); amt(x, u + s1); amt(y, u + s2); return val(E9(`${w} − ${x} − ${y}`)); }],
  ];
  for (const [re, f] of R) { const m = re.exec(Q); if (m) return f(m.slice(1)); }
  return null;
}

// ---- Topic 10: k × a/n, unit fractions, models, sorting, time, recipes, equations for stories ----
const term10 = (s: string): Fr9 => { const m = /^(\d+) × (.+)$/.exec(s); if (m) { const v = F9(m[2]); return [+m[1] * v[0], v[1]]; } return F9(s); };
const E10 = (s: string): Fr9 => { const t = s.split(/ ([+−]) /); let v = term10(t[0]); for (let i = 1; i < t.length; i += 2) { const y = term10(t[i + 1]); v = [t[i] === "+" ? v[0] * y[1] + y[0] * v[1] : v[0] * y[1] - y[0] * v[1], v[1] * y[1]]; } return v; };
/** every number written as a mixed number is a proper one (2 5/3 is not) */
const proper10 = (s: string) => [...s.matchAll(/(?:^|[^\d/])(\d+) (\d+)\/(\d+)/g)].every((m) => +m[2] < +m[3] && +m[2] > 0);
const eqT10 = (s: string) => { const sides = s.split(" = ").map(E10); return proper10(s) && sides.length > 1 && sides.every((x) => eq9(x, sides[0]) && x[0] >= 0); };
/** what a model shows: k groups of a/n (hops of a parts on a line, k strips, k circles) */
function model10(p: CountPic | undefined, Q: string): [number, number, number] {
  if (p?.kind === "fline") { expect([p.from, p.back, p.seg], Q).toEqual([0, undefined, undefined]); expect(p.hops! * (p.step ?? 1) <= p.n * p.to, Q).toBe(true); return [p.hops!, p.step ?? 1, p.n]; }
  if (p?.kind === "fbar" && p.bars.length === 1 && p.bars[0].k2) { const b = p.bars[0]; expect([b.k2, b.k3 ?? b.k, b.x], Q).toEqual([b.k, b.k, undefined]); return [b.k3 ? 3 : 2, b.k, b.n]; }
  if (p?.kind === "fbar") { const b = p.bars; b.forEach((x) => expect([x.n, x.k, x.k2, x.x], Q).toEqual([b[0].n, b[0].k, undefined, undefined])); return [b.length, b[0].k, b[0].n]; }
  if (p?.kind === "shares") { const it = p.items; it.forEach((x) => { expect([x.parts.length, x.shade!.length], Q).toEqual([it[0].parts.length, it[0].shade!.length]); expect(x.shade2 ?? x.cross, Q).toBeUndefined(); }); return [it.length, it[0].shade!.length, it[0].parts.length]; }
  throw new Error(`no model: ${Q}`);
}
const prodIs = (e: string, m: [number, number, number]) => e === `${m[0]} × ${m[1]}/${m[2]}`;
const FAC10: Record<string, number> = { "hour>minute": 60, "minute>second": 60, "day>hour": 24, "week>day": 7, "year>month": 12, "year>week": 52 };
const fac10 = (b: string, s: string) => { const x = FAC10[`${b}>${s}`]; expect(x, `${b} > ${s}`).toBeDefined(); return x; };
/** "2 hours 15 minutes" (or "3 hours") in the smaller unit; the smaller amount less than one larger unit; plurals right */
const TIME10 = String.raw`(\d+ (?:hour|minute|second|day|week|month|year)s?(?: \d+ (?:hour|minute|second|day|week|month|year)s?)?)`;
function tval10(s: string): { v: number; big: string; small?: string } {
  const m = /^(\d+) (\w+?)(s?)(?: (\d+) (\w+?)(s?))?$/.exec(s);
  expect(m, `a time: ${s}`).not.toBeNull();
  const [, a, b, s1, c, d, s2] = m!;
  expect(s1 === "", `${s}: plural`).toBe(+a === 1);
  if (!c) return { v: +a, big: b };
  expect(s2 === "", `${s}: plural`).toBe(+c === 1);
  const f = fac10(b, d); expect(+c < f && +c > 0, `${s}: proper`).toBe(true);
  return { v: +a * f + +c, big: b, small: d };
}
const ORD10 = ["", "first", "second", "third", "fourth", "fifth", "sixth", "seventh", "eighth", "ninth", "tenth", "eleventh", "twelfth"];
const F10 = String.raw`(\d+\/\d+)`, M10 = String.raw`(\d+ \d+\/\d+|\d+\/\d+|\d+)`;
const rx10 = (s: string) => new RegExp(`^${s.replace(/\bF\b/g, F10).replace(/\bM\b/g, M10)}$`);
const STORY10 = String.raw` Let n be the answer\. Which equation fits the story\?`;
function checkT10(q: Question): boolean | null {
  const Q = q.question, p = q.pic as CountPic | undefined, opts = [q.answer, ...q.wrong.map((w) => w.option)];
  const exactlyOne = (ok: (o: string) => boolean) => { expect(opts.filter(ok), Q).toEqual([q.answer]); return true; };
  const is = (n: number) => { expect(Number.isInteger(n) && n > 0, `${Q}: ${n}`).toBe(true); return exactlyOne((o) => isNum(o) && N(o) === n); };
  const val = (v: Fr9, form?: string) => {
    if (form === "mixed number") { expect(MIX9.test(q.answer) && isMixed9(q.answer), Q).toBe(true); opts.forEach((o) => expect(/^(\d+)\/(\d+)$/.test(o) && F9(o)[0] >= F9(o)[1], `${Q}: ${o}`).toBe(false)); }
    if (form === "whole number") expect(/^\d+$/.test(q.answer), Q).toBe(true);
    opts.forEach((o) => expect(proper10(o), `${Q}: ${o}`).toBe(true));
    return exactlyOne((o) => eq9(F9(o), v));
  };
  const amt = (a: string, u: string) => { expect(eq9(F9(a), [1, 1]) || cv9(F9(a), [1, 1]) < 0 ? !u.endsWith("s") : u.endsWith("s"), `${Q}: ${a} ${u}`).toBe(true); const v = F9(a); expect(v[0] % v[1] === 0 || gcdT(v[0] % v[1], v[1]) === 1, `${Q}: ${a} in simplest form`).toBe(true); return v; };
  const mul = (k: number | string, x: string): Fr9 => term10(`${k} × ${x}`);
  const sub = (x: Fr9, y: Fr9): Fr9 => [x[0] * y[1] - y[0] * x[1], x[1] * y[1]];
  const story = (want: string) => exactlyOne((o) => o === want);
  const R: [RegExp, (m: string[]) => boolean][] = [
    // ---- products, with a model or none ----
    [/^Use the (number line|strips|circle models)\. What is (\d+ × \d+\/\d+)\?(?: Write it as a (mixed number|whole number)\.)?$/, ([, e, form]) => { expect(prodIs(e, model10(p, Q)), Q).toBe(true); return val(E10(e), form); }],
    [/^What is (\d+ × \d+\/\d+)\?(?: Write it as a (mixed number|whole number)\.)?$/, ([e, form]) => val(E10(e), form)],
    [/^Which equation (?:does the number line|do the strips|do the circle models) show\?$/, () => { const m = model10(p, Q); return exactlyOne((o) => eqT10(o) && prodIs(o.split(" = ")[0], m)); }],
    [/^Which multiplication (?:does the number line|do the strips|do the circle models) show\?$/, () => { const m = model10(p, Q); return exactlyOne((o) => prodIs(o, m)); }],
    [/^Which point on the number line shows (\d+ × \d+\/\d+)\?$/, ([e]) => { if (p?.kind !== "fline") throw new Error(Q); const l = p, v = E10(e); return exactlyOne((o) => (l.pts ?? []).some(([t, s]) => s === o && eq9([t, l.n], v))); }],
    [/^Which model shows (\d+ × \d+\/\d+)\?$/, ([e]) => exactlyOne((o) => prodIs(e, model10(q.optionPics![o] as CountPic, Q)))],
    [/^Use the (number line|strips|circle models)\. (.*___.*)\. What number goes in the blank\?$/, ([, e]) => {
      if (p?.kind === "fline" && p.dot !== undefined) { expect(eq9([p.dot, p.n], E10(e.split(" = ")[1])), Q).toBe(true); expect(e.split(" = ")[0].endsWith(`/${p.n}`), Q).toBe(true); }
      else { const m = model10(p, Q), full = e.replace("___", q.answer), pr = /(\d+ × \d+\/\d+)/.exec(full); expect(pr && prodIs(pr[1], m), `${Q}: the picture`).toBe(true); }
      return exactlyOne((o) => eqT10(e.replace("___", o)));
    }],
    [/^What is the (\w+) multiple of 1\/(\d+)\?$/, ([o, n]) => { const k = ORD10.indexOf(o); expect(k, Q).toBeGreaterThan(0); return val([k, +n]); }],
    [/^Which is equal to (.+)\?$/, ([x]) => exactlyOne((o) => /^\d+ × \d+\/\d+$/.test(o) && eq9(E10(o), E10(x)))],
    [/^Which equation is true\?$/, () => exactlyOne(eqT10)],
    // ---- sorting ----
    [/^Which fraction product is the (greatest|least)\?$/, ([w]) => exactlyOne((o) => opts.every((z) => z === o || (w === "greatest" ? cv9(E10(o), E10(z)) > 0 : cv9(E10(o), E10(z)) < 0)))],
    [/^Which product is less than 1\?$/, () => exactlyOne((o) => cv9(E10(o), [1, 1]) < 0)],
    [/^Which product is between 1 and 2\?$/, () => exactlyOne((o) => cv9(E10(o), [1, 1]) > 0 && cv9(E10(o), [2, 1]) < 0)],
    [/^Which product is equal to (\d+)\?$/, ([w]) => exactlyOne((o) => eq9(E10(o), [+w, 1]))],
    [/^Which list orders the products from least to greatest\?$/, () => { const set = q.answer.split(", ").sort().join(); opts.forEach((o) => expect(o.split(", ").sort().join(), Q).toBe(set)); return exactlyOne((o) => { const v = o.split(", ").map(E10); return v.every((x, i) => i === 0 || cv9(v[i - 1], x) < 0); }); }],
    // ---- unit fraction stories ----
    [/^(\w+) eats 1\/(\d+) of a pan of lasagna each day\. How much of the pan does \1 eat in (\d+) days\?$/, ([, n, k]) => val(mul(k, `1/${n}`))],
    [/^Each of (\d+) friends gets 1\/(\d+) of a cake\. How much of the cake do they get in all\?$/, ([k, n]) => val(mul(k, `1/${n}`))],
    [/^\w+'s class uses 1\/(\d+) of a box of chalk each day\. How many boxes of chalk does the class use in (\d+) days\?$/, ([n, k]) => val(mul(k, `1/${n}`), "mixed number")],
    [/^(\w+) walks 1\/(\d+) of a trail each morning for (\d+) mornings\. Which expression shows how much of the trail \1 walks\?$/, ([, n, k]) => { opts.forEach((o) => expect(o, Q).not.toBe(`1/${n} × ${k}`)); return exactlyOne((o) => o === `${k} × 1/${n}`); }],
    [rx10(String.raw`(\w+) fills glasses with juice\. Each glass takes 1/(\d+) of a jug\. \1 uses M jugs in all\. How many glasses does \1 fill\?`), ([, n, x]) => { const v = F9(x); expect(v[0] * +n % v[1], Q).toBe(0); return is((v[0] * +n) / v[1]); }],
    [/^(\w+) eats 1\/(\d+) of a cake each day for (\d+) days\. How much of the cake is left\?$/, ([, n, k]) => val(sub([1, 1], mul(k, `1/${n}`)))],
    // ---- fraction stories ----
    [rx10(String.raw`(\w+) uses F of a roll of tape for each box\. \1 wraps (\d+) boxes\. How much of the roll does \1 use\?`), ([, x, k]) => val(mul(k, x))],
    [rx10(String.raw`(\w+) paints F of a fence each day\. How much of the fence does \1 paint in (\d+) days\?`), ([, x, k]) => val(mul(k, x))],
    [rx10(String.raw`Each of the (\d+) players on \w+'s team eats F of a pizza\. How many pizzas do they eat in all\?`), ([k, x]) => val(mul(k, x), "mixed number")],
    [rx10(String.raw`A puppy eats F of a can of food each day\. How many cans of food does it eat in (\d+) days\?`), ([x, k]) => val(mul(k, x), "mixed number")],
    [rx10(String.raw`(\w+) has (\d+) bags of soil\. \1 uses F of a bag for each pot and fills (\d+) pots\. How many bags of soil are left\?`), ([, w, x, k]) => val(sub([+w, 1], mul(k, x)))],
    [rx10(String.raw`(\w+) uses F of a roll of ribbon for each gift and wraps (\d+) gifts\. (\w+) uses F of a roll for each gift and wraps (\d+) gifts\. How much more ribbon does \1 use\?`), ([, x, k, , y, j]) => val(sub(mul(k, x), mul(j, y)))],
    // ---- time ----
    [new RegExp(`^${TIME10} = ___ (\\w+?)s\\. What number goes in the blank\\?$`), ([t, small]) => { const v = tval10(t); const up = FAC10[`${small}>${v.big}`]; if (!v.small && up) { expect(v.v % up, Q).toBe(0); return is(v.v / up); } return is(v.small ? (expect(v.small, Q).toBe(small), v.v) : v.v * fac10(v.big, small)); }],
    [/^([\d,]+) (\w+?)s = ___ (\w+?)s\. What number goes in the blank\?$/, ([a, small, big]) => { const f = fac10(big, small); expect(N(a) % f, Q).toBe(0); return is(N(a) / f); }],
    [/^Write ([\d,]+) (\w+?)s in (\w+?)s and \2s\.$/, ([a, small, big]) => { fac10(big, small); return exactlyOne((o) => { const v = tval10(o); return v.big === big && v.small === small && v.v === N(a); }); }],
    [/^Which time is the longest\?$/, () => { const units = opts.map((o) => tval10(o).big); const big = units.find((u) => Object.keys(FAC10).some((k) => k.startsWith(`${u}>`) && units.includes(k.split(">")[1])))!, small = units.find((u) => u !== big)!, f = fac10(big, small); const sv = (o: string) => { const x = tval10(o); return x.big === big ? x.v * f : x.v; }; return exactlyOne((o) => opts.every((z) => z === o || sv(o) > sv(z))); }],
    [new RegExp(`^What is ${TIME10} ([+−]) ${TIME10}\\?$`), ([x, op, y]) => { const a = tval10(x), b = tval10(y); expect(a.small && b.small, Q).toBeTruthy(); const r = op === "+" ? a.v + b.v : a.v - b.v; return exactlyOne((o) => { const v = tval10(o); return v.small === a.small && v.v === r; }); }],
    [new RegExp(`^\\w+ hikes for ${TIME10} in the morning and ${TIME10} in the afternoon\\. How long does \\w+ hike in all\\?$`), ([x, y]) => { const r = tval10(x).v + tval10(y).v; return exactlyOne((o) => tval10(o).v === r && !!tval10(o).small); }],
    [new RegExp(`^(\\w+)'s family drives for ${TIME10} on Saturday and \\w+'s family drives for ${TIME10}\\. How much longer does \\1's family drive\\?$`), ([, x, y]) => { const r = tval10(x).v - tval10(y).v; return exactlyOne((o) => tval10(o).v === r && !!tval10(o).small); }],
    // ---- recipes (liter, kilogram or cup) ----
    [rx10(String.raw`A recipe uses M ${UN9}(s?) of (\w+)\. \w+ makes the recipe (\d+) times\. How many \2s of \4 does \w+ use\?`), ([x, u, s1, , k]) => { const a = amt(x, u + s1), v: Fr9 = [a[0] * +k, a[1]]; return val(v, cv9(v, [1, 1]) > 0 ? "mixed number" : undefined); }],
    [rx10(String.raw`A recipe uses M ${UN9}(s?) of (\w+)\. (\w+) uses M ${UN9}(s?) of \4 in all\. How many times does \5 make the recipe\?`), ([x, u, s1, , , y, u2, s2]) => { expect(u2, Q).toBe(u); const a = amt(x, u + s1), t = amt(y, u + s2), k = (t[0] * a[1]) / (a[0] * t[1]); return is(k); }],
    [rx10(String.raw`(\w+) has (\d+) ${UN9}s of (\w+)\. \1 makes a recipe that uses M ${UN9}(s?) of \4, (\d+) times\. How many \3s of \4 are left\?`), ([, w, u, , x, u2, s1, k]) => { expect(u2, Q).toBe(u); const a = amt(x, u + s1); return val(sub([+w, 1], [a[0] * +k, a[1]])); }],
    // ---- equations for stories ----
    [new RegExp(String.raw`^(\w+) eats 1/(\d+) of a pie each day for (\d+) days\. How much of the pie does \1 eat\?${STORY10}$`), ([, d, k]) => story(`${k} × 1/${d} = n`)],
    [new RegExp(String.raw`^\w+ eats (\d+/\d+) of a pizza\. \w+ eats (\d+/\d+) of the same pizza\. How much of the pizza do they eat in all\?${STORY10}$`), ([a, b]) => { opts.forEach((o) => expect(o, Q).not.toBe(`${b} + ${a} = n`)); return story(`${a} + ${b} = n`); }],
    [new RegExp(String.raw`^Each of (\d+) friends drinks (\d+/\d+) of a jug of juice\. How much juice do they drink in all\?${STORY10}$`), ([k, x]) => story(`${k} × ${x} = n`)],
    [new RegExp(String.raw`^A kitten eats (\d+/\d+) of a can of food\. A cat eats (\d+) times as much as the kitten\. How much does the cat eat\?${STORY10}$`), ([x, k]) => story(`${k} × ${x} = n`)],
    [new RegExp(String.raw`^(\w+) pours (\d+/\d+) of a jug of water into each glass\. \1 uses (\d+/\d+) of the jug\. How many glasses does \1 fill\?${STORY10}$`), ([, x, t]) => { expect(F9(t)[0] % F9(x)[0], Q).toBe(0); opts.forEach((o) => expect(o, Q).not.toBe(`${x} × n = ${t}`)); return story(`n × ${x} = ${t}`); }],
    [new RegExp(String.raw`^(\w+) has (\d+) bags of beads\. \1 uses (\d+/\d+) of a bag for each of (\d+) bracelets\. How many bags are left\?${STORY10}$`), ([, w, x, k]) => { expect(cv9([+w, 1], mul(k, x)) > 0, Q).toBe(true); return story(`${w} − ${k} × ${x} = n`); }],
    [/^(.*___.*)\. What (?:number goes in the blank|is the missing fraction)\?$/, ([e]) => exactlyOne((o) => eqT10(e.replace("___", o)))],
  ];
  for (const [re, f] of R) { const m = re.exec(Q); if (m) return f(m.slice(1)); }
  return null;
}
const gcdT = (a: number, b: number): number => (b ? gcdT(b, a % b) : a);

// ---- Topic 11: line plots in eighths; every amount is worked out in eighths (13 is 1 5/8) ----
const NUM11 = String.raw`(\d+ \d+\/\d+|\d+\/\d+|\d+)`, UN11 = String.raw`(kilograms?|meters?|pounds?|inch|inches)`, AU11 = `${NUM11} ${UN11}`;
const plural11 = (u: string) => (u === "inch" ? "inches" : u.endsWith("s") ? u : `${u}s`);
/** a value in eighths, written in simplest form */
const e8 = (s: string) => { const v = F9(s); expect((v[0] * 8) % v[1], s).toBe(0); expect(v[0] % v[1] === 0 || gcdT(v[0] % v[1], v[1]) === 1, `${s} in simplest form`).toBe(true); return (v[0] * 8) / v[1]; };
const xsOf11 = (from: number, ts: number[]) => Array.from({ length: 9 }, (_, i) => ts.filter((t) => t === from + i).length);
const on11 = (from: number, xs: number[]) => xs.flatMap((k, i) => Array.from({ length: k }, () => from + i));
function checkT11(q: Question): boolean | null {
  const Q = q.question, p = q.pic as CountPic | undefined, opts = [q.answer, ...q.wrong.map((w) => w.option)];
  const exactlyOne = (ok: (o: string) => boolean) => { expect(opts.filter(ok), Q).toEqual([q.answer]); return true; };
  const is = (n: number) => { expect(Number.isInteger(n) && n > 0, `${Q}: ${n}`).toBe(true); return exactlyOne((o) => isNum(o) && N(o) === n); };
  let U = "", wt = false;
  /** an amount with its unit: the question's unit, singular up to 1 */
  const au = (n: string, u: string) => { expect(plural11(u), Q).toBe(U); const t = e8(n); expect(t <= 8, `${Q}: ${n} ${u}`).toBe(u !== plural11(u)); return t; };
  /** an amount answer: the question asks "…, in <unit>?" and the options are numbers only */
  const bare = (s: string) => { expect(new RegExp(`^${NUM11}$`).test(s), `${Q}: ${s}`).toBe(true); return e8(s); };
  const amtIs = (t: number) => { expect(t, Q).toBeGreaterThan(0); expect(new RegExp(`\\b(${U}|${U === "inches" ? "inch" : U.slice(0, -1)})\\b`).test(Q), `${Q}: no unit`).toBe(true); return exactlyOne((o) => bare(o) === t); };
  const claimIs = (said: number, right: number, num: boolean) => {
    const val = (s: string) => (num ? N(s) : bare(s));
    opts.forEach((o) => { if (o !== "Yes") { const m = /^No, it is (.+)$/.exec(o); expect(m, `${Q}: ${o}`).not.toBeNull(); expect(val(m![1]), `${Q}: ${o} repeats the claim`).not.toBe(said); } });
    return exactlyOne((o) => (o === "Yes" ? said === right : val(o.slice(10)) === right));
  };
  const flp = () => { expect(p?.kind, Q).toBe("flplot"); const f = p as Extract<CountPic, { kind: "flplot" }>; expect([f.q, f.to - f.from, f.xs.length, f.from % 8], Q).toEqual([8, 8, 9, 0]); return f; };
  const setU = (u: string, w: boolean) => { U = u; wt = w; expect(wt ? ["kilograms", "pounds"] : ["meters", "inches"], Q).toContain(U); };
  let m: RegExpExecArray | null;
  // ---- a list and a picture made from it ----
  if ((m = new RegExp(String.raw`^\w+ plotted these (weights|lengths), in (\w+): ([^.]+)\. How many X's go over ${NUM11}\?$`).exec(Q))) {
    setU(m[2], m[1] === "weights"); const f = flp(), ts = m[3].split(", ").map(e8), t = e8(m[4]), xs = xsOf11(f.from, ts);
    expect(f.miss, Q).toBe(t); expect(sum11(xs), Q).toBe(ts.length); xs.forEach((k, i) => { if (f.from + i !== t) expect(f.xs[i], Q).toBe(k); });
    return is(xs[t - f.from]);
  }
  if ((m = /^\w+ plotted all but one of these (weights|lengths): ([^.]+)\. Which (weight|length) is missing, in (\w+)\?$/.exec(Q))) {
    const f = flp(); setU(m[4], m[1] === "weights"); expect([f.w, f.of], Q).toEqual([U, m[1]]); const xs = xsOf11(f.from, m[2].split(", ").map(e8)), d = xs.map((k, i) => k - f.xs[i]);
    expect(d.filter((x) => x !== 0), Q).toEqual([1]); return amtIs(f.from + d.indexOf(1));
  }
  if ((m = /^\w+ plotted these (weights|lengths): ([^.]+)\. One X is on the wrong mark\. Which (weight|length) is it, in (\w+)\?$/.exec(Q))) {
    const f = flp(); setU(m[4], m[1] === "weights"); expect([f.w, f.of], Q).toEqual([U, m[1]]); const xs = xsOf11(f.from, m[2].split(", ").map(e8)), d = xs.map((k, i) => k - f.xs[i]), i = d.indexOf(1);
    expect(d.filter((x) => x !== 0).sort(), Q).toEqual([-1, 1]); expect(Math.abs(d.indexOf(-1) - i), Q).toBe(1); return amtIs(f.from + i);
  }
  // ---- the data: a line plot, or a list ----
  let ts: number[], rest: string;
  if ((m = /^The line plot shows the (weights|lengths) of \w+'s \w+\. (.*)$/.exec(Q))) {
    const f = flp(); expect(f.miss, Q).toBeUndefined(); setU(f.w!, m[1] === "weights"); expect(f.of, Q).toBe(m[1]); ts = on11(f.from, f.xs); rest = m[2];
  } else if ((m = /^(\w+) (weighs|measures) (\d+) \w+, in (\w+): ([^.]+)\. (.*)$/.exec(Q))) {
    expect(p, Q).toBeUndefined(); setU(m[4], m[2] === "weighs"); ts = m[5].split(", ").map(e8); expect(ts.length, Q).toBe(N(m[3])); rest = m[6];
    expect(Math.max(...ts) - Math.min(...ts) <= 8, Q).toBe(true);
  } else return null;
  rest = rest.replace(/^(Make a line plot of the data|\w+ makes a line plot)\. /, "").replace(new RegExp(`, in ${U}\\?$`), "?");
  const H = Math.max(...ts), L = Math.min(...ts), n = ts.length, at = (t: number) => ts.filter((x) => x === t).length;
  const gt = (t: number) => ts.filter((x) => x > t), lt = (t: number) => ts.filter((x) => x < t);
  const counts = [...new Set(ts)].map((t) => [t, at(t)]), top = Math.max(...counts.map(([, k]) => k)), modes = counts.filter(([, k]) => k === top);
  const mode = () => { expect(modes.length, `${Q}: one most common value`).toBe(1); return modes[0][0]; };
  const W = wt ? ["weigh", "weighs"] : ["are", "is"];
  const EQ = wt ? String.raw`weigh ${AU11}` : String.raw`are ${AU11} long`, GT = wt ? String.raw`weighs? more than ${AU11}` : String.raw`(?:is|are) longer than ${AU11}`, LT = wt ? String.raw`weigh less than ${AU11}` : String.raw`are shorter than ${AU11}`;
  const HI = wt ? "heaviest" : "longest", LO = wt ? "lightest" : "shortest", MORE = wt ? "heavier" : "longer", WHAT = wt ? "weight" : "length";
  void W;
  const R: [string, (m: string[]) => boolean][] = [
    [String.raw`How many \w+ ${EQ}\?`, ([a, u]) => is(at(au(a, u)))],
    [String.raw`How many \w+ did \w+ (?:weigh|measure)\?`, () => is(n)],
    [String.raw`How many \w+ ${GT}\?`, ([a, u]) => is(gt(au(a, u)).length)],
    [wt ? String.raw`How many \w+ weigh more than ${AU11} but less than ${AU11}\?` : String.raw`How many \w+ are longer than ${AU11} but shorter than ${AU11}\?`, ([a, u, b, v]) => is(gt(au(a, u)).filter((x) => x < au(b, v)).length)],
    [`Which ${WHAT} is the most common\\?`, () => amtIs(mode())],
    [`Which ${WHAT} will have the tallest column of X's\\?`, () => amtIs(mode())],
    [String.raw`How much ${MORE} is the ${HI} \w+ than the ${LO} one\?`, () => amtIs(H - L)],
    [String.raw`What is the total ${WHAT} of the \w+ that ${EQ}\?`, ([a, u]) => { const t = au(a, u); expect(at(t), Q).toBeGreaterThan(1); return amtIs(at(t) * t); }],
    [String.raw`What is the total ${WHAT} of the ${HI} \w+ and the ${LO} \w+\?`, () => amtIs(H + L)],
    [wt ? String.raw`What is the total weight of the \w+ that weigh ${AU11} or ${AU11}\?` : String.raw`What is the total length of the \w+ that are ${AU11} or ${AU11} long\?`, ([a, u, b, v]) => { const x = au(a, u), y = au(b, v); expect(at(x) * at(y), Q).toBeGreaterThan(0); return amtIs(at(x) * x + at(y) * y); }],
    [String.raw`How much ${MORE} are all the \w+ of ${AU11} together than all the \w+ of ${AU11} together\?`, ([a, u, b, v]) => { const x = au(a, u), y = au(b, v); expect(Math.min(at(x), at(y)), Q).toBeGreaterThan(1); return amtIs(at(x) * x - at(y) * y); }],
    [String.raw`What is the total ${WHAT} of the \w+ that ${LT}\?`, ([a, u]) => amtIs(sum11(lt(au(a, u))))],
    [String.raw`What is the total ${WHAT} of the \w+ that ${GT}\?`, ([a, u]) => amtIs(sum11(gt(au(a, u))))],
    [String.raw`Each \w+ that weighs ${AU11} gains ${AU11}\. What do those \w+ weigh in all now\?`, ([a, u, b, v]) => { const t = au(a, u); expect(wt && at(t) > 1, Q).toBe(true); return amtIs(at(t) * (t + au(b, v))); }],
    [String.raw`\w+ cuts ${AU11} off each \w+ that is ${AU11} long\. What is the total length of those \w+ now\?`, ([b, v, a, u]) => { const t = au(a, u); expect(!wt && at(t) > 1, Q).toBe(true); return amtIs(at(t) * (t - au(b, v))); }],
    [String.raw`How much less than (\d+) (\w+) is the total ${WHAT} of the \w+ that ${EQ}\?`, ([w, u0, a, u]) => { expect(u0, Q).toBe(U); const t = au(a, u); return amtIs(N(w) * 8 - at(t) * t); }],
    [String.raw`What is the total ${WHAT} of the 2 ${HI} \w+\?`, () => { const s = [...ts].sort((a, b) => b - a); return amtIs(s[0] + s[1]); }],
    [String.raw`What is the total ${WHAT} of all the \w+\?`, () => amtIs(sum11(ts))],
    [String.raw`How much ${MORE} are all the \w+ of ${AU11} together than the ${HI} \w+\?`, ([a, u]) => { const t = au(a, u); expect(at(t), Q).toBeGreaterThan(1); return amtIs(at(t) * t - H); }],
    [String.raw`What is the difference between the total ${WHAT} of the \w+ that ${GT} and the total ${WHAT} of the \w+ that ${LT}\?`, ([a, u, b, v]) => amtIs(Math.abs(sum11(gt(au(a, u))) - sum11(lt(au(b, v)))))],
    [String.raw`In a line plot of the data, how many X's go over ${NUM11}\?`, ([a]) => is(at(e8(a)))],
    [String.raw`\w+ wants a line plot with every value on a mark and the marks as far apart as they can be\. How far apart should the marks be\?`, () => { const s = [8, 4, 2, 1].find((s) => ts.every((t) => t % s === 0))!; return amtIs(s); }],
    [String.raw`A line plot with a mark every 1/8 (\w+) goes from the ${LO} to the ${HI} ${WHAT}\. How many marks does it have\?`, ([u]) => { expect(plural11(u), Q).toBe(U); return is(H - L + 1); }],
    [String.raw`What is the total ${WHAT} of the \w+ in the tallest column\?`, () => { const t = mode(); return amtIs(at(t) * t); }],
    [String.raw`\w+ (?:weighs|measures) 2 more \w+: ${AU11} and ${AU11}\. How many \w+ ${GT} now\?`, ([a, u, b, v, c, w]) => { const t = au(c, w); return is([...ts, au(a, u), au(b, v)].filter((x) => x > t).length); }],
    [String.raw`(\w+) says (\d+) \w+ ${GT}\. Is \1 right\?`, ([, k, a, u]) => claimIs(N(k), gt(au(a, u)).length, true)],
    [String.raw`(\w+) says the \w+ that ${EQ} (?:weigh|measure) ${AU11} in all\. Is \1 right\?`, ([, a, u, b, v]) => { const t = au(a, u); return claimIs(au(b, v), at(t) * t, false); }],
    [String.raw`(\w+) says the ${HI} \w+ is ${AU11} ${MORE} than the ${LO} one\. Is \1 right\?`, ([, a, u]) => claimIs(au(a, u), H - L, false)],
    [String.raw`(\w+) says the most common ${WHAT} is ${AU11}\. Is \1 right\?`, ([, a, u]) => claimIs(au(a, u), mode(), false)],
  ];
  for (const [re, f] of R) { const mm = new RegExp(`^${re}$`).exec(rest); if (mm) return f(mm.slice(1)); }
  return null;
}
const sum11 = (a: number[]) => a.reduce((x, y) => x + y, 0);

// ---- Topic 12: decimals (read in hundredths), fractions with 10 and 100, money (read in cents) ----
/** "2.35", "$2.35", "$10", "7", "3/10", "2 45/100", "3/10 + 45/100" → its value as a number */
const v12 = (s: string): number => {
  if (s.includes(" + ")) return s.split(" + ").reduce((t, x) => t + v12(x), 0);
  let m = /^\$(\d+)(?:\.(\d\d))?$/.exec(s);
  if (m) return +m[1] + +(m[2] ?? 0) / 100;
  m = /^(\d+)(?:\.(\d?[1-9]))?$/.exec(s);
  if (m) return +s;
  m = /^(?:(\d+) )?(\d+)\/(\d+)$/.exec(s);
  expect(m, `not a number: ${s}`).not.toBeNull();
  return +(m![1] ?? 0) + +m![2] / +m![3];
};
const same12 = (a: number, b: number) => Math.abs(a - b) < 1e-9;
const h12 = (s: string) => Math.round(v12(s) * 100);
/** the things bought in Topic 12's money stories */
const ITEM12 = "pen|notebook|kite|ball|yo-yo|puzzle|cap|book|paint set|lantern|flashlight|game|mug|toy car|jump rope|card set|backpack|lamp|chess set|jacket|tent|telescope|keyboard|guitar";
function checkT12(q: Question): boolean | null {
  const Q = q.question, p = q.pic as CountPic | undefined, opts = [q.answer, ...q.wrong.map((w) => w.option)];
  const exactlyOne = (ok: (o: string) => boolean) => { expect(opts.filter(ok), Q).toEqual([q.answer]); return true; };
  const isV = (x: number) => exactlyOne((o) => same12(v12(o), x));
  const isH = (x: number) => { expect(Number.isInteger(x) && x > 0, `${Q}: ${x}`).toBe(true); return exactlyOne((o) => h12(o) === x && same12(v12(o) * 100, x)); };
  const isN = (n: number) => { expect(Number.isInteger(n) && n > 0, `${Q}: ${n}`).toBe(true); return exactlyOne((o) => isNum(o) && N(o) === n); };
  const money = () => opts.forEach((o) => expect(/^\$\d+\.\d\d$/.test(o), `${Q}: ${o}`).toBe(true));
  const grid = () => { expect(p?.kind, Q).toBe("dgrid"); const g = p as Extract<CountPic, { kind: "dgrid" }>; g.ks.forEach((k, i) => { expect(k, Q).toBeGreaterThanOrEqual(0); expect(k, Q).toBeLessThanOrEqual(g.n); if (!g.labs && i < g.ks.length - 1) expect(k, Q).toBe(g.n); }); return g; };
  const gv = (g: { n: number; ks: number[] }, i?: number) => (i === undefined ? g.ks.reduce((t, k) => t + k, 0) : g.ks[i]) * (100 / g.n);
  const line = () => { expect(p?.kind, Q).toBe("dline"); const l = p as Extract<CountPic, { kind: "dline" }>; expect((l.b - l.a) % l.by, Q).toBe(0); expect((l.b - l.a) / l.by, Q).toBeLessThanOrEqual(20); const on = (v: number) => v >= l.a && v <= l.b && (v - l.a) % l.by === 0; for (const [v] of l.pts ?? []) expect(on(v), Q).toBe(true); if (l.ask !== undefined) expect(on(l.ask), Q).toBe(true); return l; };
  const pt = (L: string) => { const l = line(), f = (l.pts ?? []).filter(([, x]) => x === L); expect(f.length, `${Q}: point ${L}`).toBe(1); return f[0][0]; };
  const letters = () => { const l = line(), ls = (l.pts ?? []).map(([, x]) => x); expect(ls, Q).toEqual(["A", "B", "C", "D"].slice(0, ls.length)); const vs = (l.pts ?? []).map(([v]) => v); expect(vs, Q).toEqual([...vs].sort((a, b) => a - b)); opts.forEach((o) => expect(ls, Q).toContain(o)); return l; };
  const cmpTrue = (o: string) => { const m = /^(\S+) ([<>=]) (\S+)$/.exec(o); expect(m, `${Q}: ${o}`).not.toBeNull(); const [x, y] = [h12(m![1]), h12(m![3])]; return m![2] === ">" ? x > y : m![2] === "<" ? x < y : x === y; };
  const sorted = (o: string, up: boolean) => { const v = o.split(", ").map(h12); return v.every((x, i) => i === 0 || (up ? v[i - 1] < x : v[i - 1] > x)); };
  const between = (x: number, y: number) => exactlyOne((o) => h12(o) > x && h12(o) < y);
  let m: RegExpExecArray | null;
  // ---- models ----
  if (/^(Each square is one whole\. )?What decimal (does the model show|is shown)\?$/.test(Q)) { const g = grid(); if (Q.startsWith("Each")) expect(g.ks.length, Q).toBeGreaterThan(1); return isH(gv(g)); }
  if (Q === "What fraction does the model show?") { const g = grid(); opts.forEach((o) => expect(o, Q).toMatch(/^\d+\/\d+$/)); return isV(gv(g) / 100); }
  if (Q === "Which decimal and fraction does the model show?") { const g = grid(), x = gv(g); return exactlyOne((o) => { const [a, b] = o.split(" = "); return h12(a) === x && same12(v12(b) * 100, x); }); }
  if ((m = /^Which model shows (\S+)\?$/.exec(Q))) { const x = h12(m[1]), pics = q.optionPics as Record<string, CountPic>; return exactlyOne((o) => { const g = pics[o] as Extract<CountPic, { kind: "dgrid" }>; expect(g.kind, Q).toBe("dgrid"); return gv(g) === x; }); }
  if (Q === "What decimal of the square is NOT shaded?") { const g = grid(); expect(g.ks.length, Q).toBe(1); return isH(100 - gv(g)); }
  if (Q === "Which fraction with a bottom number of 100 does the model show?") { const g = grid(); opts.forEach((o) => expect(o, Q).toMatch(/^\d+\/100$/)); return isV(gv(g) / 100); }
  if (/^Model A and model B show two decimals\. (Is \S+ greater or less than \S+\? )?Which comparison is true\?$/.test(Q)) { const g = grid(), vs = [gv(g, 0), gv(g, 1)]; opts.forEach((o) => { const [x, , y] = o.split(" "); expect([h12(x), h12(y)].sort(), `${Q}: ${o}`).toEqual([...vs].sort()); }); return exactlyOne(cmpTrue); }
  if (Q === "How many more hundredths are shaded in model A than in model B?") { const g = grid(); expect(g.n, Q).toBe(100); return isN(gv(g, 0) - gv(g, 1)); }
  if (Q === "Which decimal is greater than model A and less than model B?") { const g = grid(); return between(gv(g, 0), gv(g, 1)); }
  if ((m = /^(\w+) shaded (\S+) of square A\. (\w+) shaded (\S+) of square B, the same size\. Who shaded more, and by how many hundredths\?$/.exec(Q))) {
    const g = grid(), [x, y] = [h12(m[2]), h12(m[4])]; expect([gv(g, 0), gv(g, 1)], Q).toEqual([x, y]);
    return exactlyOne((o) => o === `${x > y ? m![1] : m![3]}, by ${Math.abs(x - y)}`);
  }
  // ---- writing fractions as decimals and back ----
  if ((m = /^Write ((?:\d+ )?\d+\/(?:10|100)) as a decimal\.$/.exec(Q))) { opts.forEach((o) => expect(o, Q).toMatch(/^\d+(\.\d?[1-9])?$/)); return isV(v12(m[1])); }
  if ((m = /^Write (\d+\.\d+) as a mixed number\.$/.exec(Q))) { opts.forEach((o) => expect(o, Q).toMatch(/^\d+ \d+\/\d+$/)); return isV(v12(m[1])); }
  // ---- number lines ----
  if (Q === "What decimal does the dot show?") { const l = line(); return isH(l.dot!); }
  if ((m = /^Which point shows (?!the )(.+)\?$/.exec(Q))) { const l = letters(), x = h12(m[1]); return exactlyOne((o) => pt(o) === x) && !!l; }
  if ((m = /^What decimal does point ([A-D]) show\?$/.exec(Q))) return isH(pt(m[1]));
  if (/^(Each tick is the same step\. )?What decimal goes in the box\?$/.test(Q)) { const l = line(); expect(l.ask, Q).toBeDefined(); return isH(l.ask!); }
  if (Q === "Each tick is the same step. What is the step?") { const l = line(); return isH(l.by); }
  if ((m = /^How many hundredths are there from (\S+) to (\S+)\?$/.exec(Q))) return isN(h12(m[2]) - h12(m[1]));
  if (Q === "Point A shows a fraction. Which fraction is it?") { opts.forEach((o) => expect(o, Q).toMatch(/^\d+\/\d+$/)); return isV(pt("A") / 100); }
  if (Q === "Point A and point B show two decimals. Which comparison is true?") { const vs = [pt("A"), pt("B")]; opts.forEach((o) => { const [x, , y] = o.split(" "); expect([h12(x), h12(y)].sort(), `${Q}: ${o}`).toEqual([...vs].sort()); }); return exactlyOne(cmpTrue); }
  if ((m = /^Which point shows the (greatest|least) decimal\?$/.exec(Q))) { const l = letters(), vs = (l.pts ?? []).map(([v]) => v), t = m[1] === "greatest" ? Math.max(...vs) : Math.min(...vs); return exactlyOne((o) => pt(o) === t); }
  if (Q === "Which decimal is greater than point A and less than point B?" || Q === "Point A and point B are next to each other. Which decimal is between them?") { const [a, b] = [pt("A"), pt("B")]; if (Q.startsWith("Point")) expect(b - a, Q).toBe(line().by); return between(a, b); }
  if (Q === "Which decimal is less than the decimal at point A?") { const a = pt("A"); return exactlyOne((o) => h12(o) < a); }
  if (Q === "How many hundredths apart are point A and point B?") return isN(Math.abs(pt("B") - pt("A")));
  if ((m = /^What decimal is halfway between (\S+) and (\S+)\?$/.exec(Q))) return isH((h12(m[1]) + h12(m[2])) / 2);
  if ((m = /^A number line starts at (\S+) and has a tick every (\S+)\. What decimal is (\d+) ticks to the right of \1\?$/.exec(Q))) return isH(h12(m[1]) + +m[3] * h12(m[2]));
  // ---- comparing ----
  if (Q === "Which comparison is true?") return exactlyOne(cmpTrue);
  if ((m = /^Which (?:decimal|amount) is the greatest: (.+)\?$/.exec(Q)) || (m = /^Which is the least: (.+)\?$/.exec(Q))) {
    const l = m[1].split(", "), vs = l.map(h12), t = Q.includes("greatest") ? Math.max(...vs) : Math.min(...vs); opts.forEach((o) => expect(l, Q).toContain(o)); expect(new Set(vs).size, Q).toBe(4); return exactlyOne((o) => h12(o) === t);
  }
  if ((m = /^Which decimal is less than (\S+)\?$/.exec(Q))) { const t = h12(m[1]); return exactlyOne((o) => h12(o) < t); }
  if ((m = /^Which list is in order from (least to greatest|greatest to least)\?$/.exec(Q))) { const set = opts[0].split(", ").map(h12).sort().join(); opts.forEach((o) => expect(o.split(", ").map(h12).sort().join(), Q).toBe(set)); return exactlyOne((o) => sorted(o, m![1].startsWith("least"))); }
  if ((m = /^(\d+)\.□(\d) < (\S+)\. What is the greatest digit that can go in the box\?$/.exec(Q))) { const t = h12(m[3]), ok = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].filter((d) => +m![1] * 100 + 10 * d + +m![2] < t); return isN(Math.max(...ok)); }
  if ((m = /^Which amount is more than (\$\S+) and less than (\$\S+)\?$/.exec(Q))) { money(); return between(h12(m[1]), h12(m[2])); }
  if ((m = /^(\w+) has the money in the picture\. (\w+) has (\$\S+)\. Who has more money, and how much more\?$/.exec(Q))) {
    expect(p?.kind, Q).toBe("cash"); const c = p as Extract<CountPic, { kind: "cash" }>, CV: Record<string, number> = { p: 1, n: 5, d: 10, q: 25, h: 50, u: 100 };
    const x = c.bills.reduce((t, b) => t + 100 * b, 0) + (c.coins ?? []).reduce((t, k) => t + CV[k], 0), y = h12(m[3]);
    return exactlyOne((o) => o === `${x > y ? m![1] : m![2]}, $${(Math.abs(x - y) / 100).toFixed(2)}`);
  }
  // ---- adding tenths and hundredths ----
  if ((m = /^What is (.+?)\?( Write it as a mixed number\.)?$/.exec(Q))) { if (m[2]) opts.forEach((o) => expect(o, Q).toMatch(/^\d+ \d+\/\d+$/)); expect(m[1], Q).toMatch(/^(\d+ )?\d+\/(10|100) \+ (\d+ )?\d+\/(10|100)$/); return isV(v12(m[1])); }
  if ((m = /^(.+) = (.+)\. What number goes in the blank\?$/.exec(Q))) { const [l, r] = [m[1], m[2]]; expect((l + r).split("___").length, Q).toBe(2); return exactlyOne((o) => isNum(o) && same12(v12(l.replace("___", o)), v12(r.replace("___", o)))); }
  if ((m = /^(\w+) painted (\d+\/10) of an? (\w+)\. (\w+) painted (\d+\/100) of the same \3\. What part of the \3 did they paint in all\? Write it as a decimal\.$/.exec(Q))) return isV(v12(m[2]) + v12(m[5]));
  if ((m = /^Which expression has a sum of (.+)\?$/.exec(Q))) { opts.forEach((o) => expect(o, Q).toMatch(/^\d+\/(10|100) \+ \d+\/(10|100)$/)); return isV(v12(m[1])); }
  // ---- money: the story's amounts in order, worked out by its sentences ----
  const tab = () => { expect(p?.kind, Q).toBe("table"); const t = p as Extract<CountPic, { kind: "table" }>; expect(t.money, Q).toBe(true); return (it: string) => { const r = t.rows.find(([l]) => l === it); expect(r, `${Q}: ${it}`).toBeDefined(); return r![1]; }; };
  if (Q === "Use the price list. Which item costs the least?") { const t = tab(), lo = Math.min(...(p as Extract<CountPic, { kind: "table" }>).rows.map(([, v]) => v)); return exactlyOne((o) => t(o.replace(/^the /, "")) === lo); }
  if ((m = /^Use the price list\. Which two items cost (\$\S+) together\?$/.exec(Q))) { const P = tab(), t = h12(m[1]); return exactlyOne((o) => { const [x, y] = /^the (.+) and the (.+)$/.exec(o)!.slice(1); return P(x) + P(y) === t; }); }
  money();
  const a = [...Q.matchAll(/\$\d+(?:\.\d\d)?/g)].map((x) => h12(x[0])), S = Q.replace(/\$\d+(?:\.\d\d)?/g, "$").replace(new RegExp(`\\b(a|A|an|the|The) (${ITEM12})\\b`, "g"), (_, w) => `${w === "an" ? "a" : w} X`).replace(/\b(Mei|Tao|Ana|Sam|Lea|Kai|Leo)\b/g, "N");
  const T = (cents: number) => isH(cents);
  const its = (re: RegExp) => re.exec(Q)!.slice(1);
  const M: [string, () => boolean][] = [
    ["N buys a X for $ and a X for $. How much does N spend in all?", () => T(a[0] + a[1])],
    ["N has $. N spends $ on a X. How much money is left?", () => T(a[0] - a[1])],
    ["A X costs $. A X costs $ more than the X. How much does the X cost?", () => T(a[0] + a[1])],
    ["N saved $. N saved $. How much more did N save than N?", () => T(a[0] - a[1])],
    ["N spent $ on a X and a X. The X cost $. How much did the X cost?", () => T(a[0] - a[1])],
    ["N has $. N buys a X for $. How much money does N have left?", () => T(a[0] - a[1])],
    ["N buys a X for $ and pays with a $ bill. How much change does N get?", () => T(a[1] - a[0])],
    ["N pays for a X with a $ bill and gets $ in change. What is the price of the X?", () => T(a[0] - a[1])],
    ["A X costs $. N pays and gets $ in change. How much did N pay?", () => T(a[0] + a[1])],
    ["N pays for a X with a $ bill and a $ bill and gets $ back. What is the price of the X?", () => T(a[0] + a[1] - a[2])],
    ["N buys a X for $ and a X for $. N pays with a $ bill. How much change does N get?", () => T(a[2] - a[0] - a[1])],
    ["N has $. N earns $ and then spends $. How much money does N have now?", () => T(a[0] + a[1] - a[2])],
    ["N wants a X that costs $. N has $ and gets $ more. How much more money does N need?", () => T(a[0] - a[1] - a[2])],
    ["N buys a X for $ and a X for $. N buys a X for $. How much more does N spend than N?", () => T(a[0] + a[1] - a[2])],
    ["N buys a X for $, a X for $ and a X for $. N pays with a $ bill. How much change does N get?", () => T(a[3] - a[0] - a[1] - a[2])],
    ["N had $. N bought a X for $ and gave N $. Then N found $. How much money does N have now?", () => T(a[0] - a[1] - a[2] + a[3])],
    ["N has $. N has $. How much more money does N have?", () => T(a[0] - a[1])],
    ["Use the price list. How much do a X and a X cost together?", () => { const P = tab(), [x, y] = its(/a (.+) and a (.+) cost together/); return T(P(x) + P(y)); }],
    ["Use the price list. How much more does a X cost than a X?", () => { const P = tab(), [x, y] = its(/does a (.+) cost than a (.+)\?/); return T(P(x) - P(y)); }],
    ["Use the price list. N buys a X and pays with a $ bill. How much change does N get?", () => { const P = tab(), [x] = its(/buys a (.+) and pays/); return T(a[0] - P(x)); }],
    ["Use the price list. N buys a X, a X and a X. How much does N spend?", () => { const P = tab(), [x, y, z] = its(/buys a (.+), a (.+) and a (.+)\. How/); return T(P(x) + P(y) + P(z)); }],
    ["Use the price list. N has $ and buys a X. How much more money does N need to buy a X too?", () => { const P = tab(), [x, y] = its(/buys a (.+)\. How much more money does \w+ need to buy a (.+) too\?/); expect(a[0], Q).toBeGreaterThan(P(x)); return T(P(x) + P(y) - a[0]); }],
  ];
  for (const [t, f] of M) if (S === t) return f();
  return null;
}

/** Topic 13: Measurement: Find Equivalence in Units of Measure. Each unit's size in its kind's smallest unit (an
 * independent table), every answer worked out from the question's amounts, the table or the shape's labels. */
const U13: Record<string, [number, string]> = {
  millimeter: [1, "mL"], centimeter: [10, "mL"], meter: [1000, "mL"], kilometer: [1_000_000, "mL"], milliliter: [1, "mV"], liter: [1000, "mV"], gram: [1, "mW"], kilogram: [1000, "mW"],
  inch: [1, "uL"], foot: [12, "uL"], yard: [36, "uL"], mile: [63360, "uL"], "fluid ounce": [1, "uV"], cup: [8, "uV"], pint: [16, "uV"], quart: [32, "uV"], gallon: [128, "uV"], ounce: [1, "uW"], pound: [16, "uW"], ton: [32000, "uW"],
};
const UW13 = "fluid ounces?|millimeters?|centimeters?|kilometers?|meters?|milliliters?|liters?|kilograms?|grams?|inch(?:es)?|foot|feet|yards?|miles?|cups?|pints?|quarts?|gallons?|ounces?|pounds?|tons?";
const AB13: Record<string, string> = { mm: "millimeter", cm: "centimeter", m: "meter", "in.": "inch", ft: "foot", yd: "yard" };
const unit13 = (w: string): [number, string] => { const k = w === "feet" ? "foot" : w === "inches" ? "inch" : w.replace(/s$/, ""); const u = U13[k]; expect(u, w).toBeDefined(); return u; };
const size13 = (w: string) => unit13(w)[0];
/** "4 feet 7 inches" → 55 (in its kind's smallest unit); the text must be amounts only, of one kind, biggest first, with
 * "1" taking the singular */
const amt13 = (s: string): number => {
  const ms = [...s.matchAll(new RegExp(`(\\d[\\d,]*) (${UW13})\\b`, "g"))];
  expect(ms.map((m) => m[0]).join(" "), s).toBe(s);
  expect(new Set(ms.map((m) => unit13(m[2])[1])).size, s).toBe(1);
  ms.forEach((m, i) => { expect(N(m[1]) === 1, `${s}: singular`).toBe(!/(s|feet)$/.test(m[2])); if (i) expect(size13(m[2]), s).toBeLessThan(size13(ms[i - 1][2])); });
  return ms.reduce((t, m) => t + N(m[1]) * size13(m[2]), 0);
};
/** a mixed amount in simplest form: its smaller units make less than 1 of its bigger unit */
const simplest13 = (s: string) => { const ms = [...s.matchAll(new RegExp(`(\\d[\\d,]*) (${UW13})\\b`, "g"))]; if (ms.length === 2) expect(N(ms[1][1]) * size13(ms[1][2]), s).toBeLessThan(size13(ms[0][2])); };
/** "4 2/4", "3/4", "5" → its value */
const fv13 = (s: string) => { const m = /^(?:(\d+) )?(\d+)\/(\d+)$/.exec(s); return m ? +(m[1] ?? 0) + +m[2] / +m[3] : N(s); };
/** what each thing is about, in each system (Metric, US); null where only one system has it */
const F13: [string, string | null, string | null][] = [
  ["the length of a pencil", "18 centimeters", "7 inches"], ["the length of a crayon", "9 centimeters", "4 inches"], ["the height of a door", "2 meters", "7 feet"],
  ["the length of a bike trail", "12 kilometers", "8 miles"], ["the length of a ladybug", "7 millimeters", null], ["the thickness of a coin", "2 millimeters", null],
  ["the length of an ant", "4 millimeters", null], ["the length of a car", "4 meters", "15 feet"], ["the length of a soccer field", "100 meters", "100 yards"],
  ["the length of a river", "400 kilometers", "250 miles"], ["the width of a book", "20 centimeters", "8 inches"], ["the height of a giraffe", "5 meters", "18 feet"],
  ["how much water a bathtub holds", "150 liters", "40 gallons"], ["how much medicine a spoon holds", "5 milliliters", null], ["how much juice a glass holds", "250 milliliters", "8 fluid ounces"],
  ["how much water a bottle holds", "500 milliliters", "16 fluid ounces"], ["how much water a fish tank holds", "40 liters", null], ["how much soup a pot holds", "4 liters", "4 quarts"],
  ["the mass of an orange", "150 grams", null], ["the weight of an orange", null, "5 ounces"], ["the mass of a dog", "20 kilograms", null], ["the weight of a dog", null, "45 pounds"],
  ["the mass of a watermelon", "5 kilograms", null], ["the weight of a watermelon", null, "10 pounds"], ["the mass of a strawberry", "15 grams", null], ["the weight of a strawberry", null, "1 ounce"],
  ["the mass of a car", "1,500 kilograms", null], ["the weight of a car", null, "2 tons"], ["the mass of an elephant", "5,000 kilograms", null], ["the weight of an elephant", null, "6 tons"],
  ["the mass of a bike", "12 kilograms", null], ["the weight of a bike", null, "25 pounds"], ["the mass of a pencil", "6 grams", null], ["the mass of a backpack", "4 kilograms", null], ["the weight of a backpack", null, "9 pounds"],
];
/** "1 ounce" or "7 ounces" → "ounces" */
const plural13 = (e: string) => { const w = e.replace(/^[\d,]+ /, ""); return e.startsWith("1 ") ? (w === "inch" ? "inches" : w === "foot" ? "feet" : `${w}s`) : w; };
const kind13 = (what: string) => (/^the (length|height|width|thickness)/.test(what) ? "L" : what.startsWith("how much") ? "V" : "W");
function checkT13(q: Question): boolean | null {
  const Q = q.question, p = q.pic as CountPic | undefined, opts = [q.answer, ...q.wrong.map((w) => w.option)];
  const exactlyOne = (ok: (o: string) => boolean) => { expect(opts.filter(ok), Q).toEqual([q.answer]); return true; };
  const isN = (n: number) => { expect(Number.isInteger(n) && n > 0, `${Q}: ${n}`).toBe(true); return exactlyOne((o) => isNum(o) && N(o) === n); };
  const isF = (x: number) => exactlyOne((o) => Math.abs(fv13(o) - x) < 1e-9);
  const isA = (x: number) => { simplest13(q.answer); return exactlyOne((o) => amt13(o) === x); };
  const per = (x: number, u: string) => isN(x / size13(u));
  const tab = () => { const t = tableOf(p), f = size13(t.head[0].toLowerCase()) / size13(t.head[1].toLowerCase()); expect(Number.isInteger(f), Q).toBe(true); return { t, f, ok: t.rows.filter(([l], i) => l !== "?" && i !== t.ask).every(([l, v]) => N(l) * f === v) }; };
  // the system of a unit question: all its options are units (or amounts) of one system
  const sysU = () => { const ss = new Set(opts.map((o) => unit13(o.replace(/^[\d,]+ /, ""))[1][0])); expect(ss.size, Q).toBe(1); return [...ss][0] === "m"; };
  const fact = (what: string) => { const f = F13.find(([w]) => w === what); expect(f, `${Q}: ${what}`).toBeDefined(); const e = f![sysU() ? 1 : 2]; expect(e, Q).not.toBeNull(); return e!; };
  // the estimate of a thing in the system of the question's units
  const factIn = (what: string, metric: boolean) => { const f = F13.find(([w]) => w === what); expect(f, `${Q}: ${what}`).toBeDefined(); return f![metric ? 1 : 2]; };
  const isMetric = (o: string) => unit13(o.replace(/^[\d,]+ /, ""))[1][0] === "m";
  const shapeSide = () => { expect(p?.kind, Q).toBe("peri"); const ls = (p as Extract<CountPic, { kind: "peri" }>).labels.filter((l) => l && l !== "?"); expect(ls.length, Q).toBe(1); const [n, ab] = ls[0].split(" "); return { n: N(n), u: AB13[ab] }; };
  const nums = (Q.replace(/\d+\/\d+/g, "").match(/\d[\d,]*/g) ?? []).map(N);
  let m: RegExpExecArray | null;
  const U = `(${UW13})`;
  // ---- converting ----
  if ((m = new RegExp(`^How many ${U} are in (\\d+)/(\\d+) of an? ${U}\\?$`).exec(Q))) return isN((+m[2] / +m[3]) * size13(m[4]) / size13(m[1]));
  if ((m = new RegExp(`^(?:Use the table\\. )?How many ${U} are in (.+)\\?$`).exec(Q))) { if (Q.startsWith("Use")) expect(tab().ok, Q).toBe(true); return per(amt13(m[2]), m[1]); }
  if ((m = /^Which is the same as (.+)\?$/.exec(Q))) { const x = amt13(m[1]); return exactlyOne((o) => amt13(o) === x); }
  if ((m = /^Which (length|capacity|mass|weight) is the (greatest|least)\?$/.exec(Q))) {
    const vs = opts.map(amt13), t = m[2] === "greatest" ? Math.max(...vs) : Math.min(...vs);
    return exactlyOne((o) => amt13(o) === t);
  }
  if (Q === "Which comparison is true?") return exactlyOne((o) => { const k = /^(.+) ([<>=]) (.+)$/.exec(o)!; return cmp(amt13(k[1]), k[2], amt13(k[3])); });
  if ((m = new RegExp(`^Write (.+) in ${U} and ${U}\\.$`).exec(Q))) { opts.forEach((o) => expect(o.match(/\d[\d,]*/g)?.length, Q).toBeLessThan(3)); return isA(amt13(m[1])); }
  if ((m = new RegExp(`^How many more ${U} does (.+) need to make (.+)\\?$`).exec(Q))) return per(amt13(m[3]) - amt13(m[2]), m[1]);
  if ((m = new RegExp(`^What is the difference between (.+) and (.+), in ${U}\\?$`).exec(Q))) return per(amt13(m[1]) - amt13(m[2]), m[3]);
  // ---- tables ----
  if ((m = new RegExp(`^The table shows ${U} and ${U}\\. What number goes in place of the question mark\\?$`).exec(Q))) { const { t, f, ok } = tab(); expect(ok, Q).toBe(true); expect([t.head[0].toLowerCase(), t.head[1].toLowerCase()], Q).toEqual([m[1], m[2]]); return isN(N(t.rows[t.ask!][0]) * f); }
  if ((m = new RegExp(`^The table shows ${U} and ${U}\\. What number of ${U} goes in place of the question mark\\?$`).exec(Q))) { const { t, f, ok } = tab(); expect(ok, Q).toBe(true); const r = t.rows.filter(([l]) => l === "?"); expect(r.length, Q).toBe(1); return isN(r[0][1] / f); }
  if ((m = new RegExp(`^The table shows ${U} and ${U}\\. One number of ${U} in the table is wrong\\. Which number is it\\?$`).exec(Q))) {
    const { t, f } = tab(), bad = t.rows.filter(([l, v]) => N(l) * f !== v); expect(bad.length, Q).toBe(1); opts.forEach((o) => expect(t.rows.map(([, v]) => v), Q).toContain(N(o))); return isN(bad[0][1]);
  }
  if ((m = new RegExp(`^Which rule changes the ${U} into the ${U}\\?$`).exec(Q))) {
    const { t, ok } = tab(); expect(ok, Q).toBe(true);
    return exactlyOne((o) => { const [op, k] = [o[0], N(o.slice(2))]; return t.rows.every(([l, v]) => (op === "×" ? N(l) * k : op === "+" ? N(l) + k : N(l) / k) === v); });
  }
  // ---- the right unit ----
  if ((m = /^Which unit (?:would you use|is best) to measure (.+)\?$/.exec(Q))) { const e = fact(m[1]); return exactlyOne((o) => o === plural13(e)); }
  if ((m = /^(?:A|An|The) ([\w ]+?) (is about|holds about|has a mass of about|weighs about) ([\d,]+) ___(.*)\. Which unit makes sense\?$/.exec(Q))) {
    const k = m[2] === "holds about" ? "V" : m[2].startsWith("is") ? "L" : "W", noun = m[1].split(" ").pop()!, metric = sysU();
    const f = F13.filter(([w, a, b]) => kind13(w) === k && new RegExp(`\\b${noun}\\b`).test(w) && (metric ? a : b)); expect(f.length, Q).toBe(1);
    const [n, ...u] = (metric ? f[0][1] : f[0][2])!.split(" "); expect(N(n), Q).toBe(N(m[3]));
    return exactlyOne((o) => o === plural13(`${n} ${u.join(" ")}`));
  }
  if ((m = /^Which is the best estimate for (.+)\?$/.exec(Q))) { const e = fact(m[1]); return exactlyOne((o) => o === e); }
  if ((m = /^Which is about (.+)\?$/.exec(Q))) { const x = m[1], metric = isMetric(x); return exactlyOne((o) => factIn(o, metric) === x); }
  // ---- rectangles ----
  if ((m = new RegExp(`^The area of the rectangle is ([\\d,]+) square ${U}\\. What is the length of the missing side, in ${U}\\?$`).exec(Q))) { const s = shapeSide(); expect(unit13(m[2])[0], Q).toBe(size13(s.u)); return isN(N(m[1]) / s.n); }
  if ((m = new RegExp(`^The perimeter of the rectangle is ([\\d,]+) ${U}\\. What is the length of the missing side, in ${U}\\?$`).exec(Q))) { const s = shapeSide(); expect(size13(m[2]), Q).toBe(size13(s.u)); return isN((N(m[1]) - 2 * s.n) / 2); }
  if ((m = new RegExp(`^A square has a perimeter of ([\\d,]+) ${U}\\. How long is each side, in ${U}\\?$`).exec(Q))) return isN(N(m[1]) / 4);
  if ((m = new RegExp(`^The area of the rectangle is ([\\d,]+) square ${U}\\. What is its perimeter, in ${U}\\?$`).exec(Q))) { const s = shapeSide(); expect(size13(m[2]), Q).toBe(size13(s.u)); return isN(2 * (s.n + N(m[1]) / s.n)); }
  if ((m = new RegExp(`^The perimeter of the rectangle is ([\\d,]+) ${U}\\. What is its area, in square ${U}\\?$`).exec(Q))) { const s = shapeSide(); expect(size13(m[2]), Q).toBe(size13(s.u)); return isN(s.n * (N(m[1]) / 2 - s.n)); }
  if (/^\w+'s \w+ has an area of [\d,]+ square \w+\. It is \d+ \w+ wide\. How long is it, in \w+\?$/.test(Q)) return isN(nums[0] / nums[1]);
  if (/^\w+ puts a border around a rectangular \w+\. The border is \d+ \w+ long\. The \w+ is \d+ \w+ long\. How wide is it, in \w+\?$/.test(Q)) return isN((nums[0] - 2 * nums[1]) / 2);
  if (/^\w+ puts a border around a square \w+\. The border is \d+ \w+ long\. How long is each side of the \w+, in \w+\?$/.test(Q)) return isN(nums[0] / 4);
  if (/^A rectangular \w+ has an area of [\d,]+ square \w+\. One side is \d+ \w+ long\. How long is a border all the way around it, in \w+\?$/.test(Q)) return isN(2 * (nums[1] + nums[0] / nums[1]));
  if (/^A rectangular \w+ has a perimeter of \d+ \w+\. It is \d+ \w+ long\. What is its area, in square \w+\?$/.test(Q)) return isN(nums[1] * (nums[0] / 2 - nums[1]));
  if ((m = /^(\w+)'s (\w+) is \d+ \w+ by \d+ \w+\. (\w+)'s \2 has the same area\. It is \d+ \w+ wide\. How long is \3's \2, in \w+\?$/.exec(Q))) { expect(m[1], Q).not.toBe(m[3]); return isN((nums[0] * nums[1]) / nums[2]); }
  // ---- stories in one unit ----
  if (/^\w+ has \d+ ribbons\. Each ribbon is \d+ \w+ long\. \w+ uses [\d,]+ \w+ of ribbon\. How many \w+ of ribbon are left\?$/.test(Q)) return isN(nums[0] * nums[1] - nums[2]);
  if (/^A jug holds [\d,]+ [\w ]+ of water\. \w+ fills \d+ glasses with \d+ [\w ]+ each\. How many [\w ]+ are left in the jug\?$/.test(Q)) return isN(nums[0] - nums[1] * nums[2]);
  if (/^A box holds \d+ jars of jam\. Each jar (has a mass of|weighs) \d+ \w+\. The empty box (has a mass of|weighs) \d+ \w+\. What is the (mass|weight) of the box with the jars, in \w+\?$/.test(Q)) return isN(nums[0] * nums[1] + nums[2]);
  if ((m = /^(\w+) runs \d+ laps of \d+ \w+\. (\w+) runs \d+ laps of \d+ \w+\. How many more \w+ does \1 run than \2\?$/.exec(Q))) return isN(nums[0] * nums[1] - nums[2] * nums[3]);
  if (/^\w+ buys \d+ bags of flour of \d+ \w+ each and \d+ bags of \d+ \w+ each\. \w+ uses [\d,]+ \w+\. How many \w+ of flour are left\?$/.test(Q)) return isN(nums[0] * nums[1] + nums[2] * nums[3] - nums[4]);
  if (/^\w+ has [\d,]+ \w+ of rope\. \w+ cuts \d+ pieces of \d+ \w+ and shares the rest equally among \d+ friends\. How many \w+ does each friend get\?$/.test(Q)) return isN((nums[0] - nums[1] * nums[2]) / nums[3]);
  // ---- fractions ----
  const fr = [...Q.matchAll(/(?:(\d+) )?(\d+)\/(\d+)/g)].map((x) => fv13(x[0]));
  if (/^Each (piece of ribbon is \d+\/\d+ (yard|meter) long\. How long are \d+ pieces, in \w+|jar holds \d+\/\d+ liter of juice\. How many liters do \d+ jars hold|muffin needs \d+\/\d+ cup of milk\. How many cups of milk do \d+ muffins need)\?$/.test(Q)) return isF(fr[0] * nums[0]);
  if (/^\w+ walks [\d /]+ \w+ on Monday and [\d /]+ \w+ on Tuesday\. How far does \w+ walk in all, in \w+\?$/.test(Q)) return isF(fr[0] + fr[1]);
  if (/^A rope is [\d /]+ \w+ long\. \w+ cuts off [\d /]+ \w+\. How long is the rope now, in \w+\?$/.test(Q)) return isF(fr[0] - fr[1]);
  if ((m = new RegExp(`^(\\w+) has (\\d+)/(\\d+) of an? ${U} of \\w+\\. (\\w+) has ([\\d,]+) ${U}\\. How many more ${U} does \\1 have than \\5\\?$`).exec(Q))) return per((+m[2] / +m[3]) * size13(m[4]) - N(m[6]) * size13(m[7]), m[8]);
  if ((m = new RegExp(`^A recipe uses (\\d+)/(\\d+) ${U} of (\\w+) for each cake\\. How many ${U} of \\4 are needed for (\\d+) cakes\\?$`).exec(Q))) return per((+m[1] / +m[2]) * size13(m[3]) * +m[6], m[5]);
  // ---- with conversions ----
  if ((m = /^\w+ pours (.+) of juice into glasses\. Each glass holds (.+)\. How many glasses does \w+ fill\?$/.exec(Q))) return isN(amt13(m[1]) / amt13(m[2]));
  if ((m = new RegExp(`^(\\w+) ran (.+)\\. (\\w+) ran (.+)\\. How many more ${U} did \\1 run than \\3\\?$`).exec(Q))) return per(amt13(m[2]) - amt13(m[4]), m[5]);
  if ((m = /^Two (boards|bags of sand|jugs of water): one is (.+) and the other is (.+)\. What is the total\?$/.exec(Q))) return isA(amt13(m[2]) + amt13(m[3]));
  if ((m = /^(?:A ribbon is (.+) long\. \w+ cuts off|A bag holds (.+) of rice\. \w+ uses|A tank holds (.+) of water\. \w+ uses) (.+)\. How much is left\?$/.exec(Q))) return isA(amt13(m[1] ?? m[2] ?? m[3]) - amt13(m[4]));
  if ((m = new RegExp(`^\\w+ has (.+) of rice\\. \\w+ fills (\\d+) bags with (.+) each\\. How many ${U} of rice are left\\?$`).exec(Q))) return per(amt13(m[1]) - +m[2] * amt13(m[3]), m[4]);
  if ((m = new RegExp(`^A (rope|board) is (.+) long\\. \\w+ cuts it into (\\d+) equal pieces\\. How many ${U} long is each piece\\?$`).exec(Q))) return per(amt13(m[2]) / +m[3], m[4]);
  return null;
}

/** Every Grade 4 question, worked out again by its Topic's checker. */
// ---- Topic 14: number patterns, In/Out tables, shape patterns, growing patterns ----
const ORD14 = String.raw`(\d+)(?:st|nd|rd|th)`, NUM14 = String.raw`(\d{1,3}(?:,\d{3})*)`;
type Sh14 = { s: string; c: number; rot?: number };
const COL14 = ["blue", "green", "orange", "yellow", "pink", "purple"];
const sn14 = (s: string) => ({ semicircle: "half circle", triangle2: "triangle" } as Record<string, string>)[s] ?? s;
const pl14 = (s: string) => (s === "rhombus" ? "rhombuses" : `${sn14(s)}s`);
const TURN14 = ["same as the 1st", "1/4 turn from the 1st", "1/2 turn from the 1st", "3/4 turn from the 1st"];
const same14 = (x: Sh14, y: Sh14) => x.s === y.s && x.c === y.c && ((x.rot ?? 0) % 360) === ((y.rot ?? 0) % 360);
/** the value of one attribute at place n (from 1), from the shortest repeat that fits every shown value; the row must show it twice at least, or once and one more for turns */
function at14<T>(vals: (T | undefined)[], n: number, eq: (a: T, b: T) => boolean, Q: string): T {
  for (let p = 1; p <= vals.length; p++) {
    if (!vals.every((x, i) => vals.every((y, j) => j % p !== i % p || x === undefined || y === undefined || eq(x, y)))) continue;
    expect(vals.length, `${Q}: the row is too short for a repeat of ${p}`).toBeGreaterThan(p);
    const v = vals.find((x, i) => x !== undefined && i % p === (n - 1) % p);
    expect(v, Q).toBeDefined(); return v!;
  }
  throw new Error(`${Q}: no repeat`);
}
/** the shape at place n of a shown row ("?" unknown): shape, color and turn each on its own repeat */
function next14(cells: (Sh14 | "?")[], n: number, Q: string): Sh14 {
  const v = (f: (x: Sh14) => string | number) => cells.map((x) => (x === "?" ? undefined : f(x)));
  return { s: at14(v((x) => x.s), n, (a, b) => a === b, Q) as string, c: at14(v((x) => x.c), n, (a, b) => a === b, Q) as number, rot: at14(v((x) => (x.rot ?? 0) % 360), n, (a, b) => a === b, Q) as number };
}
/** a core written in words: "pink hexagon, pink hexagon, orange pentagon" */
const core14 = (t: string): Sh14[] => t.split(", ").map((w) => { const [c, ...s] = w.split(" "); expect(COL14, t).toContain(c); return { s: s.join(" "), c: COL14.indexOf(c) }; });
function statement14(st: string, a: number, d: number, Q: string): boolean {
  const t = Array.from({ length: 12 }, (_, i) => a + i * d);
  t.forEach((x) => expect(x, Q).toBeGreaterThan(0));
  let m: RegExpExecArray | null;
  if ((m = new RegExp(`^It goes (up|down) ${NUM14} each time\\.$`).exec(st))) return d === (m[1] === "up" ? N(m[2]) : -N(m[2]));
  if (st === "All the numbers are odd.") return t.every((x) => x % 2 === 1);
  if (st === "All the numbers are even.") return t.every((x) => x % 2 === 0);
  if (st === "They go odd, even, odd, even.") return t.every((x, i) => x % 2 === (i % 2 ? 0 : 1));
  if (st === "They go even, odd, even, odd.") return t.every((x, i) => x % 2 === (i % 2 ? 1 : 0));
  if ((m = /^All the numbers end in (\d)\.$/.exec(st))) return t.every((x) => x % 10 === Number(m![1]));
  if ((m = /^Ones digits: (\d), (\d), (\d), (\d), …$/.exec(st))) { expect([m[3], m[4]], st).toEqual([m[1], m[2]]); return m[1] !== m[2] && t.every((x, i) => x % 10 === Number(m![i % 2 ? 2 : 1])); }
  if ((m = /^All are multiples of (\d+)\.$/.exec(st))) return t.every((x) => x % Number(m![1]) === 0);
  if ((m = new RegExp(`^The ${ORD14} number is ${NUM14}\\.$`).exec(st))) return a + (Number(m[1]) - 1) * d === N(m[2]);
  if ((m = new RegExp(`^${NUM14} is in the pattern\\.$`).exec(st))) { const k = (N(m[1]) - a) / d; return Number.isInteger(k) && k >= 0; }
  throw new Error(`${Q}: a statement this test does not know: ${st}`);
}
const OPW14: Record<string, string | undefined> = { add: undefined, subtract: "−", "multiply by": "×", "divide by": "÷" };
const ap14 = (op: string | undefined, r: number, x: number) => (op === undefined || op === "+" ? x + r : op === "−" ? x - r : op === "×" ? x * r : x / r);
function checkT14(q: Question): boolean | null {
  const Q = q.question, p = q.pic as CountPic | undefined, opts = [q.answer, ...q.wrong.map((w) => w.option)];
  const exactlyOne = (ok: (o: string) => boolean) => { expect(opts.filter(ok), Q).toEqual([q.answer]); return true; };
  const isN = (n: number) => { expect(Number.isInteger(n) && n > 0, `${Q}: ${n}`).toBe(true); return exactlyOne((o) => isNum(o) && N(o) === n); };
  const row = () => { expect(p?.kind, Q).toBe("prow"); return (p as Extract<CountPic, { kind: "prow" }>).cells; };
  const nums = () => row().map((c) => (c === "?" ? "?" : (expect("n" in c, Q).toBe(true), (c as { n: number }).n)));
  const shapes = () => row().map((c) => (c === "?" ? "?" : (expect("s" in c, Q).toBe(true), c as Sh14)));
  const io = () => { expect(p?.kind, Q).toBe("io"); return p as Extract<CountPic, { kind: "io" }>; };
  /** a shape option: its picture, and its name says the picture's color and shape (or its turn) */
  const optSh = (o: string): Sh14 => {
    const f = (q.optionPics ?? {})[o] as Extract<CountPic, { kind: "flat" }>; expect(f?.kind, `${Q}: ${o}`).toBe("flat");
    const tm = /^(.+), (.+)$/.exec(o);
    if (tm && TURN14.includes(tm[2])) expect([tm[1], TURN14.indexOf(tm[2]) * 90], o).toEqual([sn14(f.s), f.rot % 360]);
    else expect(o, Q).toBe(`${COL14[f.c]} ${sn14(f.s)}`);
    return f;
  };
  const seqOf = (l: (number | "?")[]) => { const k = l.findIndex((x) => x === "?"); return { l, k }; };
  let m: RegExpExecArray | null;
  // ---- number patterns ----
  if ((m = new RegExp(`^The rule is (add|subtract) ${NUM14}\\. What number goes where the question mark is\\?$`).exec(Q))) {
    const d = (m[1] === "add" ? 1 : -1) * N(m[2]), { l, k } = seqOf(nums());
    l.forEach((x, i) => { if (i && x !== "?" && l[i - 1] !== "?") expect(x, Q).toBe((l[i - 1] as number) + d); });
    return isN(k > 0 ? (l[k - 1] as number) + d : (l[1] as number) - d);
  }
  if ((m = new RegExp(`^Start at ${NUM14} and (add|subtract) ${NUM14} each time\\. What is the ${ORD14} number\\?$`).exec(Q))) return isN(N(m[1]) + (Number(m[4]) - 1) * (m[2] === "add" ? 1 : -1) * N(m[3]));
  const judge = (a: number, d: number, not: boolean) => exactlyOne((o) => statement14(o, a, d, Q) !== not);
  if ((m = new RegExp(`^Which is (NOT )?true about this pattern: ((?:${NUM14} → ){5})…\\?$`).exec(Q))) {
    const l = m[2].split(" → ").filter(Boolean).map(N), d = l[1] - l[0]; expect(l.length, Q).toBe(5); l.forEach((x, i) => { if (i) expect(x - l[i - 1], Q).toBe(d); });
    return judge(l[0], d, !!m[1]);
  }
  if ((m = new RegExp(`^The rule is: start at ${NUM14} and (add|subtract) ${NUM14} each time\\. Which is (NOT )?true about the numbers in the pattern\\?$`).exec(Q))) return judge(N(m[1]), (m[2] === "add" ? 1 : -1) * N(m[3]), !!m[4]);
  if ((m = new RegExp(`^The rule is: start at ${NUM14} and add ${NUM14} each time\\. Which number will be in the pattern\\?$`).exec(Q))) return exactlyOne((o) => statement14(`${o} is in the pattern.`, N(m![1]), N(m![2]), Q));
  // ---- In/Out tables ----
  if ((m = new RegExp(`^The rule is (add|subtract|multiply by|divide by) ${NUM14}\\. What number goes where the question mark is in the (Out|In) row\\?$`).exec(Q))) {
    const t = io(), op = OPW14[m[1]], r = N(m[2]); expect([t.rule, t.op], Q).toEqual([r, op]); expect(t.ask?.[0], Q).toBe(m[3].toLowerCase());
    t.ins.forEach((x, i) => { if (i !== t.ask![1]) expect(ap14(op, r, x), Q).toBe(t.outs[i]); });
    const c = t.ask![1];
    if (m[3] === "Out") return isN(ap14(op, r, t.ins[c]));
    const back = { undefined: "−", "−": "+", "×": "÷", "÷": "×" } as Record<string, string>;
    return isN(ap14(back[String(op)], r, t.outs[c]));
  }
  if ((m = /^The table's rule is (multiply|divide) by ___\. What number goes in the blank\?$/.exec(Q))) {
    const t = io(), op = m[1] === "multiply" ? "×" : "÷"; expect([t.rule, t.op], Q).toEqual([undefined, op]);
    return exactlyOne((o) => isNum(o) && t.ins.every((x, i) => ap14(op, N(o), x) === t.outs[i]));
  }
  if (Q === "Which rule fits every column of this table?") {
    const t = io(); expect([t.rule, t.op], Q).toEqual([undefined, "−"]);
    return exactlyOne((o) => { const r = new RegExp(`^(Add|Subtract|Multiply by|Divide by) ${NUM14}$`).exec(o); expect(r, `${Q}: ${o}`).not.toBeNull(); return t.ins.every((x, i) => ap14(OPW14[r![1].toLowerCase()] ?? "+", N(r![2]), x) === t.outs[i]); });
  }
  if ((m = new RegExp(`^The rule is (add|subtract|multiply by|divide by) ${NUM14}\\. One Out number is wrong\\. Which In number has the wrong Out\\?$`).exec(Q))) {
    const t = io(), op = OPW14[m[1]], r = N(m[2]); expect([t.rule, t.op, t.ask], Q).toEqual([r, op, undefined]);
    expect(t.ins.filter((x, i) => ap14(op, r, x) !== t.outs[i]).length, Q).toBe(1);
    return exactlyOne((o) => { const i = t.ins.indexOf(N(o)); expect(i, `${Q}: ${o}`).toBeGreaterThanOrEqual(0); return ap14(op, r, t.ins[i]) !== t.outs[i]; });
  }
  // ---- shape patterns ----
  if (Q === "Which shape comes next?") { const l = shapes(); expect(l.includes("?"), Q).toBe(false); const x = next14(l, l.length + 1, Q); return exactlyOne((o) => same14(optSh(o), x)); }
  if ((m = new RegExp(`^The pattern goes on\\. Which shape is the ${ORD14}\\?$`).exec(Q))) { const l = shapes(), x = next14(l, Number(m[1]), Q); expect(Number(m[1]), Q).toBeGreaterThan(l.length + 1); return exactlyOne((o) => same14(optSh(o), x)); }
  const countIn14 = (core: Sh14[], n: number, c: string, s: string) => { expect(COL14, Q).toContain(c); return Array.from({ length: n }, (_, i) => core[i % core.length]).filter((x) => COL14[x.c] === c && pl14(x.s) === s).length; };
  if ((m = /^The pattern goes on\. How many (\w+) (\w+) are in the first (\d+) shapes\?$/.exec(Q))) {
    const l = shapes(), n = Number(m[3]), seen = Array.from({ length: n }, (_, i) => next14(l, i + 1, Q));
    const k = seen.filter((x) => COL14[x.c] === m![1] && pl14(x.s) === m![2]).length; expect(k, Q).toBeGreaterThan(0); return isN(k);
  }
  if (Q === "Which shape goes where the question mark is?") { const l = shapes(); expect(l.filter((x) => x === "?").length, Q).toBe(1); const x = next14(l, l.indexOf("?") + 1, Q); return exactlyOne((o) => same14(optSh(o), x)); }
  if (Q === "Which two shapes go where the question marks are, in order?") {
    const l = shapes(), g = l.map((x, i) => (x === "?" ? i : -1)).filter((i) => i >= 0); expect(g.length, Q).toBe(2);
    const xs = g.map((i) => next14(l, i + 1, Q));
    return exactlyOne((o) => { const r = (q.optionPics ?? {})[o] as Extract<CountPic, { kind: "prow" }>; expect(r?.kind, o).toBe("prow"); const c = r.cells as Sh14[]; expect(o, Q).toBe(c.map((x) => `${COL14[x.c]} ${sn14(x.s)}`).join(", then ")); return c.length === 2 && same14(c[0], xs[0]) && same14(c[1], xs[1]); });
  }
  if ((m = /^\w+ starts with the core (.+) and repeats it\. Which row shows the pattern\?$/.exec(Q))) {
    const core = core14(m[1]);
    return exactlyOne((o) => { const r = (q.optionPics ?? {})[o] as Extract<CountPic, { kind: "prow" }>; expect(r?.kind, o).toBe("prow"); const c = r.cells as Sh14[]; expect(o, Q).toBe(c.map((x) => sn14(x.s)).join(", ")); expect(c.length, Q).toBeGreaterThanOrEqual(2 * core.length); return c.every((x, i) => same14(x, core[i % core.length])); });
  }
  if (Q === "What is the core of this pattern?") {
    const l = shapes() as Sh14[]; let k = 1;
    while (!l.every((x, i) => same14(x, l[i % k]))) k++;
    expect(l.length, Q).toBeGreaterThanOrEqual(2 * k); return exactlyOne((o) => o.toLowerCase() === l.slice(0, k).map((x) => sn14(x.s)).join(", "));
  }
  if ((m = /^(\w+) makes a pattern with the core (.+), then the core again and again\. \1 makes (\d+) shapes in all\. How many (\w+) (\w+) does \1 use\?$/.exec(Q))) return isN(countIn14(core14(m[2]), Number(m[3]), m[4], m[5]));
  if ((m = /^\w+ makes a pattern with the core (.+) and stops at the end of a whole core\. How many shapes could the pattern have\?$/.exec(Q))) { const L = core14(m[1]).length; return exactlyOne((o) => N(o) % L === 0); }
  // ---- growing patterns: the squares of Steps 1, 2 and 3 ----
  const grow = () => {
    expect(p?.kind, Q).toBe("figs"); const f = (p as Extract<CountPic, { kind: "figs" }>).figs; expect(f.map((x) => x.name), Q).toEqual(["Step 1", "Step 2", "Step 3"]);
    const t = f.map((x) => x.cells.join("").split("").filter((c) => c === "#").length), a = t[1] - t[0]; expect(t[2] - t[1], Q).toBe(a); expect(a, Q).toBeGreaterThan(0); return { a, b: t[0] - a };
  };
  if ((m = /^The pattern grows the same way each step\. How many squares will Step (\d+) have\?$/.exec(Q))) { const g = grow(); return isN(g.a * Number(m[1]) + g.b); }
  if ((m = /^How many more squares does Step (\d+) have than Step (\d+)\?$/.exec(Q))) { const g = grow(); return isN(g.a * (Number(m[1]) - Number(m[2]))); }
  if ((m = new RegExp(`^The pattern grows the same way each step\\. Which step will have ${NUM14} squares\\?$`).exec(Q))) { const g = grow(); return isN((N(m[1]) - g.b) / g.a); }
  return null;
}

/** Topic 15: Geometric Measurement: Understand Concepts of Angles and Angle Measurement. */
const gcd15 = (a: number, b: number): number => (b ? gcd15(b, a % b) : a);
const kind15 = (d: number) => (d < 90 ? "acute" : d === 90 ? "right" : d < 180 ? "obtuse" : "straight");
const TRUE15 = ["Two right angles make a straight angle.", "A right angle and an acute angle make an obtuse angle.", "Half of a straight angle is a right angle.", "Half of an obtuse angle is acute.", "An obtuse angle is greater than a right angle.", "Two acute angles can make a right angle."];
const FALSE15 = ["Two acute angles always make an obtuse angle.", "A straight angle is 90°.", "Two obtuse angles can make a straight angle.", "Two right angles make an obtuse angle.", "Half of a right angle is obtuse.", "An acute angle can be 90°.", "A right angle and an obtuse angle make a straight angle.", "Half of an acute angle is a right angle."];
/** what each estimate phrase means, a little wider than the generator's own ranges */
const PHR15: Record<string, [number, number]> = { "a little more than a right angle": [91, 115], "a little less than a right angle": [65, 89], "about half of a right angle": [38, 52], "a little less than a straight angle": [155, 179], "about a third of a right angle": [25, 35], "halfway between a right angle and a straight angle": [125, 145] };
const STEPS15 = (t: string, A: string, B: string) => [`Draw ray ${A}${B}.`, `Put the center of the protractor on ${A} and its 0 line on ray ${A}${B}.`, `Mark a point at ${t}° on the scale that starts at 0 on ray ${A}${B}.`, `Draw a ray from ${A} through the point at ${t}°.`];
/** "34 + x = 115", "x = 180 − 54 − 56": true for this x? */
const eq15 = (e: string, x: number) => {
  const side = (t: string) => { const k = t.split(" "); let v = k[0] === "x" ? x : Number(k[0]); for (let i = 1; i < k.length; i += 2) { const y = k[i + 1] === "x" ? x : Number(k[i + 1]); expect(["+", "−"], e).toContain(k[i]); v = k[i] === "+" ? v + y : v - y; } return v; };
  const [l, r] = e.split(" = "); expect(r, e).toBeDefined(); return side(l) === side(r);
};
function checkT15(q: Question, us: boolean): boolean | null {
  const Q = q.question, p = q.pic as CountPic | undefined, opts = [q.answer, ...q.wrong.map((w) => w.option)];
  const exactlyOne = (ok: (o: string) => boolean) => { expect(opts.filter(ok), Q).toEqual([q.answer]); return true; };
  const isN = (n: number) => { expect(Number.isInteger(n) && n > 0, `${Q}: ${n}`).toBe(true); return exactlyOne((o) => isNum(o) && N(o) === n); };
  const isKind = (d: number) => { expect(d > 0 && d <= 180, `${Q}: ${d}`).toBe(true); expect([...opts].sort(), Q).toEqual(["acute", "obtuse", "right", "straight"]); return exactlyOne((o) => o === kind15(d)); };
  /** an option "k/n" worth k0/n0 (in simplest form when asked) */
  const isFr = (k0: number, n0: number, simplest = false) => exactlyOne((o) => { const m = /^(\d+)\/(\d+)$/.exec(o); expect(m, `${Q}: ${o}`).not.toBeNull(); const [k, n] = [Number(m![1]), Number(m![2])]; return k * n0 === n * k0 && (!simplest || gcd15(k, n) === 1); });
  const deg = (o: string) => { const m = /^(\d+)°$/.exec(o); expect(m, `${Q}: ${o}`).not.toBeNull(); return Number(m![1]); };
  const fanOf = () => { expect(p?.kind, Q).toBe("afan"); return p as Extract<CountPic, { kind: "afan" }>; };
  const protOf = (full: boolean) => { expect(p?.kind, Q).toBe("prot"); const r = p as Extract<CountPic, { kind: "prot" }>; expect(!!r.full, Q).toBe(full); return r; };
  const figOf = (t: string) => { expect(p?.kind, Q).toBe("lines"); const f = (p as Extract<CountPic, { kind: "lines" }>).figs; expect(f.length).toBe(1); expect(f[0].t, Q).toBe(t); return f[0]; };
  /** the points of a figure lie on the segment between its first two points (a ray: from its endpoint) */
  const between = (f: { p: [number, number][] }) => { const [a, b] = f.p; for (const c of f.p.slice(2)) { const cr = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]), t = ((c[0] - a[0]) * (b[0] - a[0]) + (c[1] - a[1]) * (b[1] - a[1])) / ((b[0] - a[0]) ** 2 + (b[1] - a[1]) ** 2); expect(Math.abs(cr) / Math.hypot(b[0] - a[0], b[1] - a[1]), Q).toBeLessThan(1.5); expect(t > 0.1 && t < 0.9, Q).toBe(true); } };
  const turnOf = () => { expect(p?.kind, Q).toBe("turn"); return p as Extract<CountPic, { kind: "turn" }>; };
  /** a fan's angles, from each ray to the next (and back to the first when it goes all the way around), with their labels */
  const parts = () => {
    const f = fanOf(), d = f.dirs, n = d.length, k = f.full ? n : n - 1, sz = Array.from({ length: k }, (_, i) => (i + 1 < n ? d[i + 1] : d[0] + 360) - d[i]);
    d.forEach((x, i) => { if (i) expect(x, Q).toBeGreaterThan(d[i - 1]); });
    if (!f.full) expect(d[0] >= 0 && d[n - 1] <= 180, Q).toBe(true);
    const labs = f.labs!; expect(labs.length, Q).toBe(k);
    labs.forEach((l, i) => { if (/°$/.test(l)) expect(deg(l), Q).toBe(sz[i]); });
    return { f, sz, labs };
  };
  /** the angle with the question mark: its size in the picture, and the whole minus the parts written */
  const askPart = (whole: number) => {
    const { sz, labs } = parts(); expect(labs.filter((l) => l === "?").length, Q).toBe(1);
    const j = labs.indexOf("?"); expect(sz.reduce((a, b) => a + b, 0), Q).toBe(whole);
    expect(whole - labs.filter((l) => l !== "?").reduce((a, l) => a + deg(l), 0), Q).toBe(sz[j]);
    return isN(sz[j]);
  };
  const xPart = (whole: number) => {
    const { sz, labs } = parts(), xs = sz.filter((_, i) => labs[i] === "x"); expect(xs.length, Q).toBeGreaterThan(1); expect(new Set(xs).size, Q).toBe(1);
    expect(sz.reduce((a, b) => a + b, 0), Q).toBe(whole);
    const known = labs.filter((l) => l !== "x").reduce((a, l) => a + deg(l), 0); expect((whole - known) / xs.length, Q).toBe(xs[0]);
    return isN(xs[0]);
  };
  const named = () => { const f = fanOf(); expect(f.names?.length, Q).toBe(f.dirs.length + 1); return (c: string) => { const i = f.names!.indexOf(c); expect(i, `${Q}: ${c}`).toBeGreaterThan(0); return f.dirs[i - 1]; }; };
  const pointAt = (r: Extract<CountPic, { kind: "prot" }>, d: number) => exactlyOne((o) => { const m = /^point ([A-Z])$/.exec(o); expect(m, o).not.toBeNull(); const pt = r.pts!.find(([, n]) => n === m![1]); expect(pt, o).toBeDefined(); return pt![0] === d; });
  let m: RegExpExecArray | null;
  // ---- 15.1.1 ----
  if ((m = /^Which is another name for line ([A-Z])([A-Z])\?$/.exec(Q))) {
    const f = figOf("line"); between(f); expect(f.names).toEqual(expect.arrayContaining([m[1], m[2]]));
    return exactlyOne((o) => { const r = /^line ([A-Z])([A-Z])$/.exec(o); return !!r && r[1] !== r[2] && f.names.includes(r[1]) && f.names.includes(r[2]) && o !== `line ${m![1]}${m![2]}`; });
  }
  if ((m = /^Which is another name for ray ([A-Z])([A-Z])\?$/.exec(Q))) {
    const f = figOf("ray"); between(f); const E = f.names[0]; expect([m[1], f.names.includes(m[2])]).toEqual([E, true]);
    return exactlyOne((o) => { const r = /^ray ([A-Z])([A-Z])$/.exec(o); return !!r && r[1] === E && r[2] !== E && f.names.includes(r[2]) && o !== `ray ${m![1]}${m![2]}`; });
  }
  if (Q === "How many different line segments can be named with these points?") { const f = figOf("segment"); between(f); const n = f.names.length; return isN((n * (n - 1)) / 2); }
  if (Q === "How many different rays can be named with two of these points?") { const f = figOf("line"); between(f); return isN(2 * (f.names.length - 1)); }
  if (Q === "How many different angles do these rays make? Count every angle made by two of the rays.") { const d = fanOf().dirs; expect(d[0] > 0 && d[d.length - 1] < 180, Q).toBe(true); return isN((d.length * (d.length - 1)) / 2); }
  if (Q === "Which angle in the picture is the largest?") {
    const f = fanOf(), nm = f.names!, k = f.dirs.length; expect(f.dirs[k - 1] - f.dirs[0], Q).toBeLessThan(180);
    return exactlyOne((o) => o === `angle ${nm[1]}${nm[0]}${nm[k]}` || o === `angle ${nm[k]}${nm[0]}${nm[1]}`);
  }
  // ---- 15.1.2 ----
  if ((m = /^What kind of angle is angle ([A-Z])([A-Z])([A-Z])\?$/.exec(Q))) {
    const f = fanOf(), dir = named(); expect(f.names![0], Q).toBe(m[2]);
    const d = Math.abs(dir(m[1]) - dir(m[3])); if (f.dirs.includes(90) && f.dirs.length === 3) expect(f.rt, Q).toEqual([0, 1]); else expect(f.rt, Q).toBeUndefined();
    return isKind(d);
  }
  if ((m = /^Two angles together make a straight angle\. One of them is (\d+)°\. What kind of angle is the other one\?$/.exec(Q))) return isKind(180 - N(m[1]));
  if ((m = /^At (\d+):(\d\d), what kind of angle do the hands of a clock make\?$/.exec(Q))) {
    const h = N(m[1]) % 12, mm = N(m[2]), a = Math.abs(30 * h + mm / 2 - 6 * mm); expect(N(m[1]) >= 1 && N(m[1]) <= 12 && mm < 60).toBe(true);
    return isKind(Math.min(a, 360 - a));
  }
  if ((m = /^Three angles together make a straight angle\. Two of them are (\d+)° and (\d+)°\. What kind of angle is the third one\?$/.exec(Q))) return isKind(180 - N(m[1]) - N(m[2]));
  if ((m = /^Four angles go all the way around a point\. Three of them are (\d+)°, (\d+)° and (\d+)°\. What kind of angle is the fourth one\?$/.exec(Q))) return isKind(360 - N(m[1]) - N(m[2]) - N(m[3]));
  if (Q === "Which sentence about angles is true?") { for (const o of opts) expect([...TRUE15, ...FALSE15], o).toContain(o); return exactlyOne((o) => TRUE15.includes(o)); }
  // ---- 15.2.1 ----
  if (Q === "What fraction of the circle does the shaded angle turn through?") { const t = turnOf(); expect(gcd15(t.k, t.n), Q).toBe(1); return isFr(t.k, t.n); }
  if ((m = /^A one-degree angle turns through 1\/360 of a circle\. What fraction of a circle does an? (\d+)° angle turn through\?$/.exec(Q))) return isFr(N(m[1]), 360);
  if ((m = /^What fraction of a full turn is an angle of (\d+)°, in simplest form\?$/.exec(Q))) return isFr(N(m[1]), 360, true);
  if ((m = /^The minute hand of a clock moves (\d+) minutes\. What fraction of a full turn is that, in simplest form\?$/.exec(Q))) return isFr(N(m[1]), 60, true);
  if (Q === "What fraction of the circle is the shaded angle, in simplest form?") { const t = turnOf(); return isFr(t.k, t.n, true); }
  // ---- 15.2.2 ----
  const ofTurn = (k: string, n: string) => { expect((360 * N(k)) % N(n), Q).toBe(0); return (360 * N(k)) / N(n); };
  if ((m = /^How many degrees is (\d+)\/(\d+) of a full turn\?$/.exec(Q))) return isN(ofTurn(m[1], m[2]));
  if ((m = /^A (?:sprinkler turns through|lighthouse light sweeps through|robot arm turns through) (\d+)\/(\d+) of a full (?:circle|turn)\. How many degrees does it turn\?$/.exec(Q))) return isN(ofTurn(m[1], m[2]));
  if ((m = /^The minute hand of a clock moves for (\d+) minutes\. How many degrees does it turn\?$/.exec(Q))) return isN(6 * N(m[1]));
  if ((m = /^Angle A turns through (\d+)\/(\d+) of a circle\. Angle B turns through (\d+)\/(\d+) of a circle\. How many degrees bigger is angle A than angle B\?$/.exec(Q))) return isN(ofTurn(m[1], m[2]) - ofTurn(m[3], m[4]));
  if ((m = /^A (?:sprinkler|fan|wheel|robot) turns (\d+)\/(\d+) of a full turn, then (\d+)\/(\d+) of a full turn more\. How many more degrees must it turn to make a full turn\?$/.exec(Q))) return isN(360 - ofTurn(m[1], m[2]) - ofTurn(m[3], m[4]));
  // ---- 15.3.1 ----
  if ((m = /^Each small angle in the circle is a unit angle of (\d+)°\. How many degrees is the shaded angle\?$/.exec(Q))) { const t = turnOf(); expect(360 / t.n, Q).toBe(N(m[1])); return isN(t.k * N(m[1])); }
  if ((m = /^How many unit angles of (\d+)° make an angle of (\d+)°\?$/.exec(Q))) { expect(N(m[2]) % N(m[1]), Q).toBe(0); return isN(N(m[2]) / N(m[1])); }
  if (Q === "How many degrees is the marked angle on this dial?") { const r = protOf(true); expect(r.mark, Q).toEqual(r.rays); return isN((((r.rays[1] - r.rays[0]) % 360) + 360) % 360); }
  if ((m = /^Each small angle is 1\/(\d+) of the circle\. How many degrees is the shaded angle\?$/.exec(Q))) { const t = turnOf(); expect(t.n, Q).toBe(N(m[1])); return isN((360 / t.n) * t.k); }
  // ---- 15.3.2 ----
  if (Q === "About how many degrees is this angle?") {
    const f = fanOf(), d = f.dirs[1] - f.dirs[0]; expect(f.dirs.length).toBe(2);
    expect(Math.abs(deg(q.answer) - d), Q).toBeLessThanOrEqual(3); for (const w of q.wrong) expect(Math.abs(deg(w.option) - d), Q).toBeGreaterThanOrEqual(15);
    return exactlyOne((o) => Math.abs(deg(o) - d) <= 3);
  }
  if ((m = /^An angle is (.+)\. Which measure could it be\?$/.exec(Q))) { const r = PHR15[m[1]]; expect(r, Q).toBeDefined(); return exactlyOne((o) => deg(o) >= r[0] && deg(o) <= r[1]); }
  if ((m = /^(\w+) says this angle is about (\d+)°\. What is a better estimate\?$/.exec(Q))) {
    const f = fanOf(), d = f.dirs[1] - f.dirs[0]; expect(Math.abs(N(m[2]) - d), Q).toBeGreaterThan(60);
    for (const w of q.wrong) expect(Math.abs(deg(w.option) - d), Q).toBeGreaterThanOrEqual(30);
    return exactlyOne((o) => Math.abs(deg(o) - d) <= 5);
  }
  // ---- 15.4.1 and 15.4.2: the protractor ----
  if (Q === "How many degrees is the marked angle?") { const r = protOf(false); expect(r.rays.length).toBe(2); expect([...r.mark!].sort((a, b) => a - b), Q).toEqual([...r.rays].sort((a, b) => a - b)); return isN(r.mark![1] - r.mark![0]); }
  if ((m = /^How many degrees is angle ([A-Z])([A-Z])([A-Z])\?$/.exec(Q))) {
    const r = protOf(false); expect(r.v, Q).toBe(m[2]); const dir = (c: string) => { const i = r.names!.indexOf(c); expect(i, Q).toBeGreaterThanOrEqual(0); return r.rays[i]; };
    return isN(Math.abs(dir(m[1]) - dir(m[3])));
  }
  if ((m = /^(\w+) wanted to draw an? (\d+)° angle but marked the wrong scale\. How many degrees is the angle \1 drew\?$/.exec(Q))) {
    const r = protOf(false), A = r.mark![1] - r.mark![0]; expect(r.rays.includes(0) || r.rays.includes(180), Q).toBe(true); expect(A, Q).toBe(180 - N(m[2])); return isN(A);
  }
  if ((m = /^(\w+) draws an? (\d+)° angle from the red ray\. Which point does the second ray go through\?$/.exec(Q))) {
    const r = protOf(false), t = N(m[2]); expect(r.rays.length === 1 && r.rays[0] % 180 === 0, Q).toBe(true); return pointAt(r, r.rays[0] === 0 ? t : 180 - t);
  }
  if ((m = /^The red ray is on (\d+) of the inner scale\. Which point makes an? (\d+)° angle with it\?$/.exec(Q))) {
    const r = protOf(false), a = N(m[1]), t = N(m[2]); expect(r.rays, Q).toEqual([a]);
    return exactlyOne((o) => { const pt = r.pts!.find(([, n]) => `point ${n}` === o); expect(pt, o).toBeDefined(); return Math.abs(pt![0] - a) === t; });
  }
  if ((m = /^(\w+) is drawing an? (\d+)° angle with a protractor\. The step just done: "(.+)" What is the next step\?$/.exec(Q))) {
    const ab = /ray ([A-Z])([A-Z])/.exec(m[3])!, S = STEPS15(m[2], ab[1], ab[2]), i = S.indexOf(m[3]); expect(i >= 0 && i < 3, Q).toBe(true);
    return exactlyOne((o) => o === S[i + 1]);
  }
  // ---- 15.5.1: adjacent angles ----
  const QM = "How many degrees is the ? angle?";
  if (Q === "What is the measure of the whole angle?") { const { sz, labs } = parts(); expect(labs.every((l) => /°$/.test(l)), Q).toBe(true); return isN(sz.reduce((a, b) => a + b, 0)); }
  if ((m = new RegExp(`^The whole angle is (\\d+)°\\. ${QM.replace(/[?.]/g, "\\$&")}$`).exec(Q))) return askPart(N(m[1]));
  if (Q === `The rays make a straight line. ${QM}`) { expect(fanOf().dirs[0], Q).toBe(0); return askPart(180); }
  if (Q === `The whole angle is a right angle. ${QM}`) return askPart(90);
  if (Q === `The angles fill a full turn. ${QM}`) { expect(fanOf().full, Q).toBe(true); return askPart(360); }
  // ---- 15.5.2: word problems ----
  const W2: [RegExp, (n: number[]) => number][] = [
    [/^(?:\w+) opens a door (\d+)°\. Then \w+ opens it (\d+)° more\. How many degrees is the door open now\?$/, ([a, b]) => a + b],
    [/^A crane's arm turns (\d+)°, then (\d+)° more the same way\. How many degrees does it turn in all\?$/, ([a, b]) => a + b],
    [/^\w+ tilts a telescope up (\d+)°, then (\d+)° more\. How many degrees has it tilted in all\?$/, ([a, b]) => a + b],
    [/^\w+'s laptop screen is open (\d+)°\. \w+ closes it (\d+)°\. How many degrees is it open now\?$/, ([a, b]) => a - b],
    [/^A drawbridge is raised (\d+)°\. It is lowered (\d+)°\. How many degrees is it raised now\?$/, ([a, b]) => a - b],
    [/^A lamp's arm makes an angle of (\d+)° with the desk\. \w+ lowers it (\d+)°\. What angle does it make now\?$/, ([a, b]) => a - b],
    [/^A round (?:pizza|pie|cake) is cut into (\d+) equal slices\. \w+ eats (\d+) of them\. What angle do the eaten slices make at the center\?$/, ([n, k]) => (360 * k) / n],
    [/^A path meets a straight road\. On one side it makes an angle of (\d+)° with the road\. What angle does it make with the road on the other side\?$/, ([x]) => 180 - x],
    [/^A ladder leans on a straight fence rail\. On one side it makes an angle of (\d+)° with the rail\. What angle does it make with the rail on the other side\?$/, ([x]) => 180 - x],
    [/^\w+ splits a straight angle into (\d+) equal angles\. How many degrees are (\d+) of them together\?$/, ([n, k]) => (180 * k) / n],
    [/^A paper fan opens to a straight angle and has (\d+) equal folds\. How many degrees do (\d+) folds make together\?$/, ([n, k]) => (180 * k) / n],
    [/^A robot turns (\d+)° each time it hears a beep\. It hears (\d+) beeps\. How many degrees does it turn in all\?$/, ([a, k]) => a * k],
    [/^\w+ skates in a circle, turning (\d+)°, then (\d+)°, then (\d+)°, all the same way\. How many more degrees make a full turn\?$/, ([a, b, c]) => 360 - a - b - c],
    // ---- 15.5.3 ----
    [/^Angles of (\d+)° and (\d+)° are side by side\. How many more degrees are needed to make a straight angle\?$/, ([a, b]) => 180 - a - b],
    // ---- 15.6.1 ----
    [/^\w+ measures an obtuse angle with a protractor and reads (\d+)° on the wrong scale\. What is the right measure\?$/, ([r]) => { expect(r, Q).toBeLessThan(90); return 180 - r; }],
  ];
  for (const [re_, f] of W2) if ((m = re_.exec(Q))) return isN(f(m.slice(1).map(N)));
  // ---- 15.5.3: equations ----
  if ((m = /^Angle ([A-Z])([A-Z])([A-Z]) is (\d+)°\. Ray \2([A-Z]) splits it into two angles, and angle \1\2\5 is (\d+)°\. Which equation finds x, the measure of angle \5\2\3\?$/.exec(Q))) { const x = N(m[4]) - N(m[6]); expect(x).toBeGreaterThan(0); return exactlyOne((o) => eq15(o, x)); }
  if ((m = /^Three angles make a straight angle: (\d+)°, (\d+)° and x\. Which equation finds x\?$/.exec(Q))) { const x = 180 - N(m[1]) - N(m[2]); expect(x).toBeGreaterThan(0); return exactlyOne((o) => eq15(o, x)); }
  if (Q === "The rays make a straight line. What is the value of x?") { expect(fanOf().dirs[0], Q).toBe(0); return xPart(180); }
  if (Q === "The angles fill a full turn. What is the value of x?") { expect(fanOf().full, Q).toBe(true); return xPart(360); }
  if ((m = /^Angle ([A-Z])([A-Z])([A-Z]) is (\d+)°\. Angle \1\2([A-Z]) is (\d+)° and angle \5\2([A-Z]) is (\d+)°\. How many degrees is angle \7\2\3\?$/.exec(Q))) {
    const dir = named(); expect(fanOf().names![0], Q).toBe(m[2]);
    const ang = (a: string, b: string) => Math.abs(dir(a) - dir(b));
    expect([ang(m[1], m[3]), ang(m[1], m[5]), ang(m[5], m[7])], Q).toEqual([N(m[4]), N(m[6]), N(m[8])]);
    return isN(ang(m[7], m[3]));
  }
  // ---- 15.6.1: tools ----
  if ((m = /^Which tool is best to measure (.+)\?$/.exec(Q))) {
    const w = m[1], ru = us ? "an inch ruler" : "a centimeter ruler", st = us ? "a yardstick" : "a meter stick";
    const T: [RegExp, string][] = [[/pencil|width of a book|an ant/, ru], [/classroom/, st], [/tree trunk/, "a measuring tape"], [/watermelon/, "a scale"], [/juice/, "a measuring cup"], [/pool/, "a thermometer"], [/race/, "a stopwatch"], [/angle|door/, "a protractor"]];
    const hit = T.filter(([r]) => r.test(w)); expect(hit.length, Q).toBe(1);
    if (/\b(inches|yards|pounds|cups|Fahrenheit)\b/.test(w)) expect(us, Q).toBe(true);
    if (/\b(centimeters|meters|kilograms|milliliters|Celsius)\b/.test(w)) expect(us, Q).toBe(false);
    // only one tool is good: a ruler is never offered beside a meter stick or a yardstick for a short thing, nor a measuring tape for a straight one
    if (hit[0][1] === ru || hit[0][1] === st) expect(opts.includes("a measuring tape"), Q).toBe(false);
    return exactlyOne((o) => o === hit[0][1]);
  }
  if ((m = /^\w+ measures something with (.+)\. Which unit could the answer be in\?$/.exec(Q))) {
    const U: Record<string, string> = { "a protractor": "degrees", "a centimeter ruler": "centimeters", "an inch ruler": "inches", "a scale": us ? "pounds" : "kilograms", "a measuring cup": us ? "cups" : "milliliters" };
    expect(U[m[1]], Q).toBeDefined(); return exactlyOne((o) => o === U[m![1]]);
  }
  if ((m = /^A (rope|ribbon|hose) lies along a measuring tape from the ([\d,]+) (cm|in\.) mark to the ([\d,]+) \3 mark\. How long is the \1, in (centimeters|inches)\?$/.exec(Q))) {
    expect([m[3] === "in.", m[5] === "inches"], Q).toEqual([us, us]); return isN(N(m[4]) - N(m[2]));
  }
  return null;
}

/** Topic 16: Lines, Angles, and Shapes. Every answer worked out again from the corners on the grid, the lines' points,
 * the side labels, or the words (sentences about lines and quadrilaterals checked by their rules, not by a list). */
type V16 = [number, number];
const sb16 = (a: V16, b: V16): V16 => [b[0] - a[0], b[1] - a[1]];
const cr16 = (u: V16, v: V16) => u[0] * v[1] - u[1] * v[0];
const dt16 = (u: V16, v: V16) => u[0] * v[0] + u[1] * v[1];
const ln16 = (u: V16) => u[0] ** 2 + u[1] ** 2;
const sd16 = (p: V16[], i: number) => sb16(p[i], p[(i + 1) % p.length]);
/** the angle at corner i of a convex polygon, from the two sides there */
const ak16 = (p: V16[], i: number) => { const n = p.length, d = dt16(sb16(p[i], p[(i + n - 1) % n]), sb16(p[i], p[(i + 1) % n])); return d > 0 ? "acute" : d === 0 ? "right" : "obtuse"; };
const nk16 = (p: V16[], k: string) => p.filter((_, i) => ak16(p, i) === k).length;
const convex16 = (p: V16[]) => new Set(p.map((_, i) => Math.sign(cr16(sd16(p, (i + p.length - 1) % p.length), sd16(p, i))))).size === 1;
const pairs16 = (p: V16[], ok: (u: V16, v: V16) => boolean) => { let k = 0; for (let i = 0; i < p.length; i++) for (let j = i + 1; j < p.length; j++) if (ok(sd16(p, i), sd16(p, j))) k++; return k; };
const parP16 = (p: V16[]) => pairs16(p, (u, v) => cr16(u, v) === 0);
const perpP16 = (p: V16[]) => pairs16(p, (u, v) => dt16(u, v) === 0);
const eq16 = (p: V16[]) => new Set(p.map((_, i) => ln16(sd16(p, i)))).size === 1;
/** a triangle's names: by its biggest angle, by its sides */
const triA16 = (p: V16[]) => { expect(p.length).toBe(3); const k = p.map((_, i) => ak16(p, i)); return k.includes("right") ? "right" : k.includes("obtuse") ? "obtuse" : "acute"; };
const triS16 = (p: V16[]) => { const s = new Set(p.map((_, i) => ln16(sd16(p, i)))).size; return s === 1 ? "equilateral" : s === 2 ? "isosceles" : "scalene"; };
/** a quadrilateral's best name, from its corners */
const cat16 = (p: V16[]) => { expect(p.length).toBe(4); expect(convex16(p), JSON.stringify(p)).toBe(true); const r = nk16(p, "right"), e = eq16(p), k = parP16(p); return r === 4 ? (e ? "square" : "rectangle") : e ? "rhombus" : k === 2 ? "parallelogram" : k === 1 ? "trapezoid" : "quadrilateral"; };
const FIT16: Record<string, string[]> = { square: ["quadrilateral", "parallelogram", "rectangle", "rhombus", "square"], rectangle: ["quadrilateral", "parallelogram", "rectangle"], rhombus: ["quadrilateral", "parallelogram", "rhombus"], parallelogram: ["quadrilateral", "parallelogram"], trapezoid: ["quadrilateral", "trapezoid"], quadrilateral: ["quadrilateral"] };
const SG16: Record<string, string> = { squares: "square", rectangles: "rectangle", rhombuses: "rhombus", parallelograms: "parallelogram", trapezoids: "trapezoid", quadrilaterals: "quadrilateral" };
/** what each best name has: pairs of parallel sides, right angles (null: it can be either), 4 equal sides */
const ATT16: Record<string, { par: number; rt: number | null; eq: boolean }> = { square: { par: 2, rt: 4, eq: true }, rectangle: { par: 2, rt: 4, eq: false }, rhombus: { par: 2, rt: 0, eq: true }, parallelogram: { par: 2, rt: 0, eq: false }, trapezoid: { par: 1, rt: null, eq: false }, quadrilateral: { par: 0, rt: null, eq: false } };
/** a sentence about one quadrilateral of best name c: true or false */
function holds16(c: string, s: string): boolean {
  const a = ATT16[c]; let m: RegExpExecArray | null;
  if ((m = /^It is an? (\w+)\.$/.exec(s))) return FIT16[c].includes(m[1]);
  const T: Record<string, boolean> = { "It has 4 equal sides.": a.eq, "Its opposite sides are parallel.": a.par === 2, "It has 2 pairs of parallel sides.": a.par === 2, "It has 4 sides.": true, "It has no parallel sides.": a.par === 0, "It has 4 right angles.": a.rt === 4, "It has 2 obtuse angles.": a.rt === 0 && a.par === 2 };
  expect(T[s], s).toBeDefined(); return T[s];
}
/** "Every square is a rhombus.", "Some rhombuses are rectangles.", "No trapezoid is a parallelogram.": true or false */
function sentence16(s: string): boolean {
  const C = Object.keys(FIT16); let m: RegExpExecArray | null;
  if ((m = /^Every (\w+) is an? (\w+)\.$/.exec(s))) return C.filter((c) => FIT16[c].includes(m![1])).every((c) => FIT16[c].includes(m![2]));
  if ((m = /^Some (\w+) are (not )?(\w+)\.$/.exec(s))) { const x = SG16[m[1]], y = SG16[m[3]]; expect([x, y], s).not.toContain(undefined); return C.some((c) => FIT16[c].includes(x) && FIT16[c].includes(y) === !m![2]); }
  if ((m = /^No (\w+) is an? (\w+)\.$/.exec(s))) return !C.some((c) => FIT16[c].includes(m![1]) && FIT16[c].includes(m![2]));
  throw new Error(`a sentence the test cannot read: ${s}`);
}
/** sentences about lines and triangles, judged by the rules (a triangle's angles: at most 1 right or obtuse angle) */
function lineTri16(s: string): boolean {
  const T: Record<string, boolean> = {
    "Perpendicular lines are intersecting lines too.": true, "Parallel lines never meet.": true, "Perpendicular lines make 4 right angles.": true, "Intersecting lines cross at exactly 1 point.": true,
    "Parallel lines meet at a right angle.": false, "Intersecting lines always make right angles.": false, "Perpendicular lines never meet.": false, "Two lines can be parallel and intersecting.": false, "Parallel lines must be the same length.": false, "Perpendicular lines make 2 right angles.": false,
    "Every triangle has at least 2 acute angles.": true, "A right triangle has exactly 1 right angle.": true, "An obtuse triangle has exactly 1 obtuse angle.": true, "An acute triangle has 3 acute angles.": true,
    "A right triangle can have an obtuse angle too.": false, "An obtuse triangle has 2 obtuse angles.": false, "An acute triangle has 1 acute angle.": false, "A triangle can have 2 right angles.": false, "A right triangle has 3 right angles.": false,
  };
  expect(T[s], `a sentence the test cannot read: ${s}`).toBeDefined(); return T[s];
}
/** the reflection across the line through e[0] and e[1] */
const refl16 = (e: V16[]) => (v: V16): V16 => { const d = sb16(e[0], e[1]), t = dt16(sb16(e[0], v), d) / ln16(d), f = [e[0][0] + t * d[0], e[0][1] + t * d[1]]; return [Math.round((2 * f[0] - v[0]) * 1e6) / 1e6, Math.round((2 * f[1] - v[1]) * 1e6) / 1e6]; };
const edges16 = (p: V16[], open = false) => new Set(p.slice(0, open ? -1 : undefined).map((a, i) => [a.join(), p[(i + 1) % p.length].join()].sort().join(" ")));
const same16 = (p: V16[], q: V16[]) => { const a = edges16(p), b = edges16(q); return a.size === b.size && [...a].every((x) => b.has(x)); };
const isAx16 = (p: V16[], e: V16[]) => same16(p, p.map(refl16(e)));
/** every line of symmetry: every line through two points of the half grid around the shape, kept once */
function nAx16(p: V16[]): number {
  const xs = p.map((v) => v[0]), ys = p.map((v) => v[1]), P: V16[] = [], seen: string[] = [];
  for (let x = Math.min(...xs) * 2 - 2; x <= Math.max(...xs) * 2 + 2; x++) for (let y = Math.min(...ys) * 2 - 2; y <= Math.max(...ys) * 2 + 2; y++) P.push([x / 2, y / 2]);
  let k = 0;
  const cx = xs.reduce((a, b) => a + b, 0) / xs.length, cy = ys.reduce((a, b) => a + b, 0) / ys.length;
  // a line of symmetry goes through the middle of the corners: try it with every direction to a half-grid point
  for (const q of P) {
    const d = sb16([cx, cy], q); if (ln16(d) < 1e-9) continue;
    const g = Math.atan2(d[1], d[0]), a = Math.round((((g % Math.PI) + Math.PI) % Math.PI) * 1e6) / 1e6;
    if (seen.includes(String(a))) continue;
    seen.push(String(a));
    if (isAx16(p, [[cx, cy], q])) k++;
  }
  return k;
}
const geo16 = (p: CountPic | undefined, Q: string) => { expect(p?.kind, Q).toBe("geo"); return (p as Extract<CountPic, { kind: "geo" }>).shape; };
const many16 = (p: CountPic | undefined, Q: string) => { expect(p?.kind, Q).toBe("geoMany"); return (p as Extract<CountPic, { kind: "geoMany" }>).items.map((s) => s.pts as V16[]); };
const lines16 = (p: CountPic | undefined, Q: string) => { expect(p?.kind, Q).toBe("lines"); const L = p as Extract<CountPic, { kind: "lines" }>; expect(L.grid, Q).toBe(true); return L; };

function checkT16(q: Question, us: boolean): boolean | null {
  const Q = q.question, p = q.pic as CountPic | undefined, opts = [q.answer, ...q.wrong.map((w) => w.option)], ops = (q.optionPics ?? {}) as Record<string, CountPic>;
  const exactlyOne = (ok: (o: string) => boolean) => { expect(opts.filter(ok), Q).toEqual([q.answer]); return true; };
  const isN = (n: number) => { expect(Number.isInteger(n) && n >= 0, `${Q}: ${n}`).toBe(true); return exactlyOne((o) => isNum(o) && N(o) === n); };
  const shapeOf = (o: string) => geo16(ops[o], `${Q}: ${o}`);
  let m: RegExpExecArray | null;
  // units: a Metric question has only Metric units, a US one only US units (the chapter test checks the words too)
  if (/\b(centimeters|meters|cm)\b/.test(Q)) expect(us, Q).toBe(false);
  if (/\b(inches|feet|in\.)\b/.test(Q)) expect(us, Q).toBe(true);
  // ---- 16.1: lines on dot paper ----
  if (p?.kind === "lines") {
    const L = lines16(p, Q), F = L.figs.map((f) => ({ n: f.names.join(""), d: sb16(f.p[0] as V16, f.p[1] as V16), a: f.p[0] as V16 }));
    for (const f of L.figs) for (const v of f.p) expect([(v[0] - 10) % 30, (v[1] - 15) % 30], Q).toEqual([0, 0]);
    const rel = (i: number, j: number) => (cr16(F[i].d, F[j].d) === 0 ? "parallel" : dt16(F[i].d, F[j].d) === 0 ? "perpendicular" : "cross");
    // every right-angle mark is where two perpendicular lines cross
    for (const [x, y] of L.rts ?? []) expect(F.some((_, i) => F.some((G, j) => { if (j <= i || rel(i, j) !== "perpendicular") return false; const t = cr16(sb16(F[i].a, G.a), G.d) / cr16(F[i].d, G.d); return Math.abs(F[i].a[0] + t * F[i].d[0] - x) < 0.02 && Math.abs(F[i].a[1] + t * F[i].d[1] - y) < 0.02; })), Q).toBe(true);
    // parallel lines are apart, and two lines that are not parallel cross on the card
    for (let i = 0; i < F.length; i++) for (let j = i + 1; j < F.length; j++) {
      if (rel(i, j) === "parallel") { expect(Math.abs(cr16(F[i].d, sb16(F[i].a, F[j].a))) / Math.sqrt(ln16(F[i].d)), Q).toBeGreaterThan(20); continue; }
      const t = cr16(sb16(F[i].a, F[j].a), F[j].d) / cr16(F[i].d, F[j].d), x = F[i].a[0] + t * F[i].d[0], y = F[i].a[1] + t * F[i].d[1];
      expect(x > 10 && x < 310 && y > 15 && y < 165, `${Q}: lines cross off the card`).toBe(true);
    }
    if ((m = /^Which line (is parallel to|is perpendicular to|crosses) line (\w\w)(, but not at a right angle)?\?$/.exec(Q))) {
      const want = m[1] === "crosses" ? "cross" : m[1].split(" ")[1], i = F.findIndex((f) => f.n === m![2]); expect(i, Q).toBe(0);
      const hit = F.filter((_, j) => j !== i && rel(i, j) === want).map((f) => `line ${f.n}`);
      const R = hit.length === 1 ? hit[0] : hit.length === 0 ? (F.length === 3 ? "neither line" : "none of them") : F.length === 3 ? "both lines" : "?";
      return exactlyOne((o) => o === R);
    }
    if (Q === "Which two lines are perpendicular?") {
      expect(F.length, Q).toBe(3);
      const hit: string[][] = []; for (let i = 0; i < 3; i++) for (let j = i + 1; j < 3; j++) if (rel(i, j) === "perpendicular") hit.push([F[i].n, F[j].n]);
      expect(hit.length, Q).toBeLessThan(2);
      return exactlyOne((o) => (hit.length ? (o === `lines ${hit[0][0]} and ${hit[0][1]}` || o === `lines ${hit[0][1]} and ${hit[0][0]}`) : o === "no two lines"));
    }
    if ((m = /^How many pairs of (perpendicular|parallel) lines are in the picture\?$/.exec(Q)) || (m = /^How many pairs of lines in the picture (intersect)\?$/.exec(Q))) {
      let k = 0; for (let i = 0; i < F.length; i++) for (let j = i + 1; j < F.length; j++) { const r = rel(i, j); if (m[1] === "intersect" ? r !== "parallel" : r === m[1]) k++; }
      expect(k, Q).toBeGreaterThan(0); return isN(k);
    }
    return null;
  }
  if (Q === "Which sentence about lines is true?" || Q === "Which sentence about triangles is true?") return exactlyOne(lineTri16);
  // the relation of two lines or streets from sentences: an angle for each (0 or 90 degrees, or "c" for crossing)
  if ((m = /^(.+) How are (.+) related\?$/.exec(Q))) {
    const nameOf = (s: string) => s.replace(/^[Ll]ines? /, "");
    const facts = m[1].split(/(?<=\.) /).map((s) => { const r = /^(.+?) (?:is (parallel|perpendicular) to|crosses) (.+?)(, but not at a right angle)?\.$/.exec(s); expect(r, `${Q}: ${s}`).not.toBeNull(); return { a: nameOf(r![1]), k: r![2] ?? "cross", b: nameOf(r![3]) }; });
    const ang: Record<string, number | "c"> = {};
    for (let round = 0; round < 6; round++) for (const f of facts) {
      if (Object.keys(ang).length === 0) ang[f.b] = 0;
      const [known, other] = ang[f.b] !== undefined ? [f.b, f.a] : ang[f.a] !== undefined ? [f.a, f.b] : [null, null];
      if (!known || ang[other!] !== undefined) continue;
      const v = ang[known]; expect(v, Q).not.toBe("c");
      ang[other!] = f.k === "parallel" ? v : f.k === "perpendicular" ? ((v as number) + 90) % 180 : "c";
    }
    const [x, y] = m[2].split(" and ").map(nameOf), ax = ang[x], ay = ang[y];
    expect([ax, ay], Q).not.toContain(undefined);
    // a crossing line is drawn from a line at 0: it crosses a line at 0 (not at a right angle); against one at 90 it could be anything
    for (const f of facts) if (f.k === "cross") expect(ang[f.b], Q).toBe(0);
    const R = ax === "c" || ay === "c" ? ((ax === "c" ? ay : ax) === 0 ? "intersecting, but not perpendicular" : "no way to tell") : ax === ay ? "parallel" : "perpendicular";
    return exactlyOne((o) => o === R);
  }
  // ---- 16.1.2, 16.3.3, 16.3.4: sides named by letters ----
  if ((m = /^Which (segment|side) is (parallel|perpendicular) to (?:segment|side) (\w)(\w)\?$/.exec(Q))) {
    const s = geo16(p, Q), ns = s.names!, P = s.pts as V16[], n = P.length, i = ns.indexOf(m[3]); expect(ns[(i + 1) % n], Q).toBe(m[4]);
    const hit = P.map((_, j) => j).filter((j) => j !== i && (m![2] === "parallel" ? cr16(sd16(P, i), sd16(P, j)) === 0 : dt16(sd16(P, i), sd16(P, j)) === 0));
    expect(hit.length, Q).toBeLessThan(2);
    const nm = (j: number) => [`${ns[j]}${ns[(j + 1) % n]}`, `${ns[(j + 1) % n]}${ns[j]}`];
    return exactlyOne((o) => (hit.length ? nm(hit[0]).map((x) => `${m![1]} ${x}`).includes(o) : o === "no side" || o === "no segment"));
  }
  if ((m = /^How many pairs of (parallel|perpendicular) (segments|sides) does this (shape|quadrilateral) have\?$/.exec(Q))) {
    const P = geo16(p, Q).pts as V16[], k = m[1] === "parallel" ? parP16(P) : perpP16(P);
    if (m[1] === "perpendicular") expect(k, `${Q}: perpendicular sides that do not meet`).toBe(nk16(P, "right"));
    return isN(k);
  }
  if ((m = /^Which angle of quadrilateral (\w{4}) is (acute|obtuse)\?$/.exec(Q))) { const s = geo16(p, Q), P = s.pts as V16[]; expect(s.names!.join(""), Q).toBe(m[1]); return exactlyOne((o) => ak16(P, s.names!.indexOf(o.replace("angle ", ""))) === m![2]); }
  if ((m = /^Which side is the same length as side (\w)(\w)\?$/.exec(Q))) {
    const s = geo16(p, Q), P = s.pts as V16[], ns = s.names!, i = ns.indexOf(m[1]); expect(ns[(i + 1) % 4], Q).toBe(m[2]);
    const hit = [0, 1, 2, 3].filter((j) => j !== i && ln16(sd16(P, j)) === ln16(sd16(P, i))); expect(hit.length, Q).toBe(1);
    return exactlyOne((o) => o === `side ${ns[hit[0]]}${ns[(hit[0] + 1) % 4]}` || o === `side ${ns[(hit[0] + 1) % 4]}${ns[hit[0]]}`);
  }
  if ((m = /^Of the 4 angles of this quadrilateral, how many are (acute|right|obtuse) angles\?$/.exec(Q))) { const P = geo16(p, Q).pts as V16[]; expect(P.length, Q).toBe(4); return isN(nk16(P, m[1] as "acute")); }
  if ((m = /^How many (acute|right|obtuse) angles does this (quadrilateral|triangle) have\?$/.exec(Q))) { const P = geo16(p, Q).pts as V16[]; expect(P.length, Q).toBe(m[2] === "triangle" ? 3 : 4); return isN(nk16(P, m[1])); }
  // ---- 16.2: triangles ----
  if ((m = /^Which triangle is an? (acute|right|obtuse) triangle\?$/.exec(Q))) return exactlyOne((o) => { const s = shapeOf(o); expect([s.ticks, s.rt], Q).toEqual([undefined, undefined]); return triA16(s.pts as V16[]) === m![1]; });
  if ((m = /^Which could be the angles of an? (acute|right|obtuse) triangle\?$/.exec(Q))) return exactlyOne((o) => { const a = o.split(", ").map((x) => Number(x.replace("°", ""))); expect(a.reduce((s, x) => s + x, 0), o).toBe(180); const b = Math.max(...a); return (b > 90 ? "obtuse" : b === 90 ? "right" : "acute") === m![1]; });
  if ((m = /^How many of these triangles are (acute|right|obtuse|isosceles)\?$/.exec(Q))) { const k = many16(p, Q).filter((t) => (m![1] === "isosceles" ? triS16(t) === "isosceles" : triA16(t) === m![1])).length; expect(k, Q).toBeGreaterThan(0); return isN(k); }
  if ((m = /^How many of these triangles are both (acute|right|obtuse) and (isosceles|scalene)\?$/.exec(Q))) { const k = many16(p, Q).filter((t) => triA16(t) === m![1] && triS16(t) === m![2]).length; expect(k, Q).toBeGreaterThan(0); return isN(k); }
  if ((m = /^Which triangle is (isosceles|scalene|equilateral)\?$/.exec(Q))) {
    const kinds = opts.map((o) => {
      const r = ops[o] as Extract<CountPic, { kind: "peri" }>; expect(r.kind, Q).toBe("peri");
      const L = r.labels.map((l) => { const x = /^(\d+) (cm|in\.)$/.exec(l); expect(x, l).not.toBeNull(); expect(x![2] === "in.", l).toBe(us); return Number(x![1]); });
      // the drawing has the sides in the same ratio as their labels
      const d = r.pts.map((_, i) => Math.sqrt(ln16(sd16(r.pts as V16[], i))));
      d.forEach((x, i) => expect(Math.abs(x / d[0] - L[i] / L[0]), `${Q}: ${o}`).toBeLessThan(0.03));
      return new Set(L).size === 1 ? "equilateral" : new Set(L).size === 2 ? "isosceles" : "scalene";
    });
    if (m[1] === "isosceles") expect(kinds.includes("equilateral"), `${Q}: an equilateral triangle is isosceles too`).toBe(false);
    return exactlyOne((o) => kinds[opts.indexOf(o)] === m![1]);
  }
  if ((m = /^Which side lengths make an? (isosceles|scalene) triangle\?$/.exec(Q))) {
    return exactlyOne((o) => { const L = o.split(", ").map((x) => { const y = /^(\d+) (cm|in\.)$/.exec(x); expect(y, o).not.toBeNull(); expect(y![2] === "in.", o).toBe(us); return Number(y![1]); }); expect(2 * Math.max(...L) < L[0] + L[1] + L[2], o).toBe(true); const k = new Set(L).size; if (m![1] === "isosceles") expect(k, `${Q}: ${o}`).toBeGreaterThan(1); return (k === 2 ? "isosceles" : k === 3 ? "scalene" : "equilateral") === m![1]; });
  }
  if ((m = /^An equilateral triangle has a perimeter of (\d+) (centimeters|inches)\. How long is each side, in \2\?$/.exec(Q))) { expect(Number(m[1]) % 3, Q).toBe(0); return isN(Number(m[1]) / 3); }
  if ((m = /^An isosceles triangle has two sides of (\d+) (centimeters|inches) each\. Its perimeter is (\d+) \2\. How long is the third side, in \2\?$/.exec(Q))) { const e = Number(m[1]), t = Number(m[3]) - 2 * e; expect(t > 0 && t < 2 * e && t !== e, Q).toBe(true); return isN(t); }
  if ((m = /^Each side of an equilateral triangle is (\d+) (centimeters|inches)\. A square has the same perimeter\. How long is each side of the square, in \2\?$/.exec(Q))) { expect((3 * Number(m[1])) % 4, Q).toBe(0); return isN((3 * Number(m[1])) / 4); }
  if (Q === "Which two words name this triangle?") { const P = geo16(p, Q).pts as V16[]; return exactlyOne((o) => o === `${triA16(P)}, ${triS16(P)}`); }
  if ((m = /^Which triangle is (acute|right|obtuse) and (isosceles|scalene)\?$/.exec(Q))) return exactlyOne((o) => { const t = shapeOf(o).pts as V16[]; return triA16(t) === m![1] && triS16(t) === m![2]; });
  if ((m = /^A triangle has angles of (\d+)°, (\d+)°, (\d+)°, and (2 sides of the same length|3 sides of different lengths)\. Which two words name it\?$/.exec(Q))) {
    const a = [m[1], m[2], m[3]].map(Number), b = Math.max(...a), iso = new Set(a).size < 3;
    expect([a[0] + a[1] + a[2], iso, new Set(a).size > 1], Q).toEqual([180, m[4].startsWith("2"), true]);
    return exactlyOne((o) => o === `${b > 90 ? "obtuse" : b === 90 ? "right" : "acute"}, ${iso ? "isosceles" : "scalene"}`);
  }
  if (Q === "Which triangle can NOT be drawn?") return exactlyOne((o) => /\b(right|obtuse) equilateral\b/.test(o));
  // ---- 16.3: quadrilaterals ----
  const NAMES = ["square", "rectangle", "rhombus", "parallelogram", "trapezoid", "quadrilateral"];
  if (Q === "Which name fits this quadrilateral best?") { const c = cat16(geo16(p, Q).pts as V16[]); return exactlyOne((o) => o === c); }
  if (Q === "Which name is wrong for this quadrilateral?") { const c = cat16(geo16(p, Q).pts as V16[]); return exactlyOne((o) => NAMES.includes(o) && !FIT16[c].includes(o)); }
  if ((m = /^A quadrilateral has (.+)\. What is its best name\?$/.exec(Q))) {
    const d = m[1], par = /2 pairs of parallel sides/.test(d) ? 2 : /exactly 1 pair of parallel sides/.test(d) ? 1 : /no parallel sides/.test(d) ? 0 : null;
    const rt = /4 right angles|perpendicular sides at every corner/.test(d) ? 4 : /2 right angles|2 pairs of perpendicular sides/.test(d) ? 2 : /no perpendicular sides|acute angles/.test(d) ? 0 : null;
    const eq = /4 equal sides/.test(d) ? true : /not all equal|different lengths/.test(d) ? false : null;
    // fewer than 2 parallel pairs already rules out a rhombus or square: no side-length clue needed
    expect(rt, Q).not.toBe(null); if (eq === null) expect(par !== null && par < 2, Q).toBe(true);
    const c = rt === 4 ? (eq ? "square" : "rectangle") : eq ? "rhombus" : par === 2 ? "parallelogram" : par === 1 ? "trapezoid" : "quadrilateral";
    if (par !== null) expect(ATT16[c].par, Q).toBe(par);
    return exactlyOne((o) => o === c);
  }
  if ((m = /^In quadrilateral (\w)(\w)(\w)(\w), (.+) What must \1\2\3\4 be\?$/.exec(Q))) {
    const [, A, B, Cc, D, t0] = m, t = t0.replace(/\bSide /g, "side "), p1 = t.includes(`side ${A}${B} is parallel to side ${D}${Cc}`), p2 = t.includes(`side ${A}${D} is parallel to side ${B}${Cc}`), no2 = t.includes(`side ${A}${D} is not parallel to side ${B}${Cc}`);
    const rt = t.includes(`side ${A}${B} is perpendicular to side ${B}${Cc}`), eq = t.includes("All 4 sides are the same length");
    expect(p1, Q).toBe(true);
    const R = !p2 ? (no2 ? "a trapezoid" : "?") : rt && eq ? "a square" : rt ? "a rectangle" : eq ? "a rhombus" : t.includes("No two sides are perpendicular") && t.includes("not all equal") ? "a parallelogram" : "?";
    return exactlyOne((o) => o === R);
  }
  if ((m = /^How many of these quadrilaterals have (.+)\?$/.exec(Q))) {
    const ps = many16(p, Q), ok: Record<string, (P: V16[]) => boolean> = {
      "2 pairs of parallel sides but no right angles": (P) => parP16(P) === 2 && nk16(P, "right") === 0, "no parallel sides": (P) => parP16(P) === 0, "exactly 1 pair of parallel sides": (P) => parP16(P) === 1, "2 pairs of parallel sides": (P) => parP16(P) === 2,
      "at least one obtuse angle": (P) => nk16(P, "obtuse") > 0, "at least one right angle": (P) => nk16(P, "right") > 0,
    };
    expect(ok[m[1]], Q).toBeDefined(); ps.forEach((P) => cat16(P));
    const k = ps.filter(ok[m[1]]).length; expect(k, Q).toBeGreaterThan(0); return isN(k);
  }
  if (Q === "How many of these names fit this shape: quadrilateral, parallelogram, rectangle, rhombus, square, trapezoid?") return isN(FIT16[cat16(geo16(p, Q).pts as V16[])].length);
  if ((m = /^A shape has (.+)\. Which list gives all of its names\?$/.exec(Q))) {
    const D: Record<string, string> = { "4 right angles and 4 equal sides": "square", "4 right angles, but its sides are not all equal": "rectangle", "4 equal sides, but no right angles": "rhombus", "2 pairs of parallel sides, no right angles, and sides that are not all equal": "parallelogram", "exactly 1 pair of parallel sides": "trapezoid", "4 sides and no parallel sides": "quadrilateral" };
    const c = D[m[1]]; expect(c, Q).toBeDefined();
    return exactlyOne((o) => { const l = o.split(", "); l.forEach((x) => expect(NAMES, o).toContain(x)); return l.length === FIT16[c].length && l.every((x) => FIT16[c].includes(x)); });
  }
  if ((m = /^\w+ calls this shape an? (\w+)\. Which other name fits it too\?$/.exec(Q))) { const c = cat16(geo16(p, Q).pts as V16[]); expect(c, Q).toBe(m[1]); return exactlyOne((o) => o !== c && FIT16[c].includes(o)); }
  if (Q === "Which name fits both shape A and shape B?") { const [a, b] = many16(p, Q).map(cat16); return exactlyOne((o) => FIT16[a].includes(o) && FIT16[b].includes(o)); }
  if ((m = /^Which shape is (an? .+)\?$/.exec(Q))) {
    const [yes, no = ""] = m[1].split(", but not "), Y = [...yes.matchAll(/an? (\w+)/g)].map((x) => x[1]), Nn = [...no.matchAll(/an? (\w+)/g)].map((x) => x[1]);
    return exactlyOne((o) => { const c = cat16(shapeOf(o).pts as V16[]); return Y.every((x) => FIT16[c].includes(x)) && Nn.every((x) => !FIT16[c].includes(x)); });
  }
  if ((m = /^Which quadrilateral has (2 pairs of parallel sides but no right angles|exactly 1 pair of parallel sides|no parallel sides)\?$/.exec(Q))) {
    const ok = (P: V16[]) => (m![1].startsWith("2") ? parP16(P) === 2 && nk16(P, "right") === 0 : parP16(P) === (m![1].startsWith("exactly") ? 1 : 0));
    return exactlyOne((o) => ok(shapeOf(o).pts as V16[]));
  }
  // ---- 16.4, 16.5: symmetry ----
  if (Q === "Which dashed line is a line of symmetry?" || Q === "In which picture is the dashed line a line of symmetry?") {
    const sh = opts.map((o) => shapeOf(o)); sh.forEach((s) => expect(s.axes?.length, Q).toBe(1));
    if (Q.startsWith("Which")) sh.forEach((s) => expect(same16(s.pts as V16[], sh[0].pts as V16[]), Q).toBe(true));
    return exactlyOne((o) => { const s = shapeOf(o); return isAx16(s.pts as V16[], s.axes![0] as V16[]); });
  }
  if ((m = /^Which shape has (no line|a line) of symmetry\?$/.exec(Q))) return exactlyOne((o) => (nAx16(shapeOf(o).pts as V16[]) === 0) === (m![1] === "no line"));
  if ((m = /^Which shape has exactly (\d+) lines? of symmetry\?$/.exec(Q))) return exactlyOne((o) => nAx16(shapeOf(o).pts as V16[]) === Number(m![1]));
  if (Q === "How many lines of symmetry does this shape have?") { const s = geo16(p, Q); expect(s.axes, Q).toBeUndefined(); return isN(nAx16(s.pts as V16[])); }
  if ((m = /^How many lines of symmetry does (.+) have\?$/.exec(Q))) {
    const F: Record<string, number> = { "a rectangle that is not a square": 2, "a square": 4, "a rhombus that is not a square": 2, "an equilateral triangle": 3, "an isosceles triangle that is not equilateral": 1, "a scalene triangle": 0, "a parallelogram with no right angles and sides that are not all equal": 0, "a regular hexagon": 6 };
    expect(F[m[1]], Q).toBeDefined(); return isN(F[m[1]]);
  }
  if (Q === "How many more lines of symmetry does shape A have than shape B?") { const [a, b] = many16(p, Q).map(nAx16); expect(a, Q).toBeGreaterThan(b); return isN(a - b); }
  if (Q === "How many of these shapes have more than one line of symmetry?") { const k = many16(p, Q).filter((s) => nAx16(s) > 1).length; expect(k, Q).toBeGreaterThan(0); return isN(k); }
  if (Q === "Which picture finishes the shape so that the dashed line is a line of symmetry?") {
    const h = geo16(p, Q); expect(h.open, Q).toBe(true); const half = h.pts as V16[], ax = h.axes![0] as V16[], he = edges16(half, true);
    // the half starts and ends on the dashed line
    for (const v of [half[0], half[half.length - 1]]) expect(refl16(ax)(v), Q).toEqual(v);
    return exactlyOne((o) => { const s = shapeOf(o); expect(s.axes, Q).toEqual(h.axes); const e = edges16(s.pts as V16[]); return [...he].every((x) => e.has(x)) && isAx16(s.pts as V16[], ax); });
  }
  if (Q === "Which picture shows all the lines of symmetry of this shape?") {
    const sh = opts.map((o) => shapeOf(o)); sh.forEach((s) => expect(same16(s.pts as V16[], sh[0].pts as V16[]), Q).toBe(true));
    const n = nAx16(sh[0].pts as V16[]);
    return exactlyOne((o) => { const s = shapeOf(o); return s.axes!.length === n && s.axes!.every((e) => isAx16(s.pts as V16[], e as V16[])) && new Set(s.axes!.map((e) => JSON.stringify(e))).size === n; });
  }
  if ((m = /^(?:1 line of symmetry is|(\d+) lines of symmetry are) drawn\. How many more lines of symmetry does this shape have\?$/.exec(Q))) {
    const s = geo16(p, Q), k = Number(m[1] ?? 1); expect(s.axes!.length, Q).toBe(k); s.axes!.forEach((e) => expect(isAx16(s.pts as V16[], e as V16[]), Q).toBe(true));
    return isN(nAx16(s.pts as V16[]) - k);
  }
  // ---- 16.6.1: how quadrilaterals are related ----
  if (/^Which sentence about quadrilaterals is true(: some, every or no)?\?$/.test(Q)) return exactlyOne(sentence16);
  if ((m = /^Why is every (\w+) also an? (\w+)\?$/.exec(Q))) {
    expect(sentence16(`Every ${m[1]} is a ${m[2]}.`), Q).toBe(true);
    const what: Record<string, string> = { rectangle: "It has 4 right angles.", rhombus: "It has 4 equal sides.", parallelogram: "It has 2 pairs of parallel sides.", quadrilateral: "It has 4 sides." };
    return exactlyOne((o) => o === what[m![2]]);
  }
  if ((m = /^(\w+) says this shape is an? (\w+) because (.+)\. What is wrong\?$/.exec(Q))) {
    const P = geo16(p, Q).pts as V16[], c = cat16(P), want = m[2]; expect(FIT16[c].includes(want), Q).toBe(false);
    const k = parP16(P), r = nk16(P, "right"), miss = ATT16[want].par > k ? (k === 0 ? "no parallel sides" : "only 1 parallel pair") : ATT16[want].rt === 4 && r < 4 ? "no right angles" : ATT16[want].eq && !eq16(P) ? "sides not all equal" : "?";
    return exactlyOne((o) => o === miss);
  }
  if ((m = /^A shape is (.+)\. What must it be\?$/.exec(Q))) {
    const d = m[1], got = new Set<string>();
    for (const x of d.matchAll(/an? (\w+)/g)) for (const y of FIT16[x[1]] ?? []) got.add(y);
    for (const x of d.matchAll(/an? (\w+)/g)) got.add(x[1]);
    if (/4 equal sides/.test(d)) got.add("rhombus");
    if (/4 right angles/.test(d)) got.add("rectangle");
    // the best name whose names include every name the shape must have
    const fits = NAMES.filter((x) => [...got].every((y) => FIT16[x].includes(y))), c = fits.sort((x, y) => FIT16[x].length - FIT16[y].length)[0];
    expect(fits.filter((x) => FIT16[x].length === FIT16[c].length), Q).toHaveLength(1);
    return exactlyOne((o) => o === c);
  }
  if ((m = /^Which is NOT true about every (\w+)\?$/.exec(Q))) { const under = NAMES.filter((c) => FIT16[c].includes(m![1])); return exactlyOne((o) => !under.every((c) => holds16(c, o))); }
  // ---- 16.6.2: area and perimeter ----
  if ((m = /^Two \w+ each have a perimeter of (\d+) (meters|feet)\. One is (\d+) \2 by (\d+) \2\. The other is (\d+) \2 by (\d+) \2\. How many more (square meters|square feet) is the bigger area\?$/.exec(Q))) {
    const [P, a, b, c, d] = [m[1], m[3], m[4], m[5], m[6]].map(Number); expect([2 * (a + b), 2 * (c + d), m[7].endsWith(m[2])], Q).toEqual([P, P, true]); return isN(Math.abs(a * b - c * d));
  }
  if ((m = /^A rectangle has a perimeter of (\d+) (meters|feet)\. Its length is (\d+) \2\. What is its area, in square \2\?$/.exec(Q))) { const P = Number(m[1]), L = Number(m[3]), w = P / 2 - L; expect(w > 0 && w < L, Q).toBe(true); return isN(L * w); }
  if ((m = /^\w+ says rectangles with the same area have the same perimeter\. One rectangle is (\d+) (meters|feet) by (\d+) \2, another is (\d+) \2 by (\d+) \2\. How many \2 longer is the first one's perimeter\?$/.exec(Q))) {
    const [a, b, c, d] = [m[1], m[3], m[4], m[5]].map(Number); expect(a * b, Q).toBe(c * d); return isN(2 * (a + b) - 2 * (c + d));
  }
  if ((m = /^A rectangle has a perimeter of (\d+) (meters|feet), and its sides are whole \2\. What is the greatest area it can have, in square \2\?$/.exec(Q))) { const h = Number(m[1]) / 2; let best = 0; for (let x = 1; x < h; x++) best = Math.max(best, x * (h - x)); return isN(best); }
  if ((m = /^A rectangle has an area of (\d+) square (meters|feet), and its sides are whole \2\. What is the smallest perimeter it can have, in \2\?$/.exec(Q))) { const A = Number(m[1]); let best = Infinity; for (let x = 1; x <= A; x++) if (A % x === 0) best = Math.min(best, 2 * (x + A / x)); return isN(best); }
  if ((m = /^A rectangle is (\d+) (meters|feet) by (\d+) \2\. Both sides are made (twice|3 times) as long\. How many times as great is the new (area|perimeter)\?$/.exec(Q))) {
    const a = Number(m[1]), b = Number(m[3]), k = m[4] === "twice" ? 2 : 3; return isN(m[5] === "area" ? (k * a * k * b) / (a * b) : (2 * (k * a + k * b)) / (2 * (a + b)));
  }
  return null;
}

// ---- Topic 17: Step-Up to Grade 5 ----
/** the value of "0.405", "$21", "3/4", "2 1/3", "7" (NaN for other text) */
const v17 = (s: string): number => {
  let m: RegExpExecArray | null;
  if ((m = /^\$?(\d+)(?:\.(\d+))?$/.exec(s))) return Number(m[1]) + (m[2] ? Number(m[2]) / 10 ** m[2].length : 0);
  if ((m = /^(?:(\d+) )?(\d+)\/(\d+)$/.exec(s))) { expect(Number(m[3]), s).toBeGreaterThan(0); return Number(m[1] ?? 0) + Number(m[2]) / Number(m[3]); }
  return NaN;
};
const eq17 = (a: number, b: number) => Math.abs(a - b) < 1e-9;
const g17 = (a: number, b: number): number => (b ? g17(b, a % b) : a);
const lcm17 = (a: number, b: number) => (a / g17(a, b)) * b;
/** a fraction or mixed number in simplest form */
const simp17 = (s: string) => { const m = /^(?:\d+ )?(\d+)\/(\d+)$/.exec(s); return !m || (g17(Number(m[1]), Number(m[2])) === 1 && Number(m[1]) < Number(m[2]) + (s.includes(" ") ? 0 : 1e9)); };
const PN17: Record<string, number> = { halves: 2, thirds: 3, fourths: 4, fifths: 5, sixths: 6, sevenths: 7, eighths: 8, ninths: 9, tenths: 10, twelfths: 12 };
/** left to right: "6.1 − 1.79 + 3.7" */
const ev17 = (e: string) => { const t = e.split(" "); let r = v17(t[0]); for (let i = 1; i < t.length; i += 2) r = t[i] === "+" ? r + v17(t[i + 1]) : t[i] === "−" ? r - v17(t[i + 1]) : t[i] === X17 ? r * v17(t[i + 1]) : t[i] === "÷" ? r / v17(t[i + 1]) : NaN; return r; };
const X17 = "×";
const terms17 = (e: string) => e.split(" + ").reduce((t, p) => { const m = /^(\d) × (\S+)$/.exec(p); return t + (m ? Number(m[1]) * v17(m[2]) : v17(p)); }, 0);
const isPlace17 = (p: string) => /^[1-9]0*$|^0\.0*[1-9]$/.test(p);
function checkT17(q: Question, us: boolean): boolean | null {
  const Q = q.question, p = q.pic as CountPic | undefined, opts = [q.answer, ...q.wrong.map((w) => w.option)];
  const exactlyOne = (ok: (o: string) => boolean) => { expect(opts.filter(ok), Q).toEqual([q.answer]); return true; };
  const isV = (x: number) => { expect(x, Q).toBeGreaterThan(0); return exactlyOne((o) => eq17(v17(o), x)); };
  const isN = (n: number) => { expect(Number.isInteger(n) && n > 0, `${Q}: ${n}`).toBe(true); return exactlyOne((o) => isNum(o) && N(o) === n); };
  const grid = () => { expect(p?.kind, Q).toBe("dgrid"); const g = p as Extract<CountPic, { kind: "dgrid" }>; g.ks.forEach((k, i) => { expect(k + (g.k2?.[i] ?? 0), Q).toBeLessThanOrEqual(g.n); expect(g.x?.[i] ?? 0, Q).toBeLessThanOrEqual(k); }); return g; };
  const tot = (g: { n: number }, l: number[] | undefined) => (l ?? []).reduce((t, k) => t + k, 0) / g.n;
  const fb = (pp: CountPic | undefined = p) => { expect(pp?.kind, Q).toBe("fbar"); return (pp as Extract<CountPic, { kind: "fbar" }>).bars; };
  const fval = (b: { n: number; k: number }) => b.k / b.n;
  const cmpT = (o: string) => { const m = /^(\S+) ([<>=]) (\S+)(?::.*)?$/.exec(o); expect(m, `${Q}: ${o}`).not.toBeNull(); const [x, y] = [v17(m![1]), v17(m![3])]; return m![2] === ">" ? x > y : m![2] === "<" ? x < y : eq17(x, y); };
  /** the three strips of an addition or a subtraction: the two fractions, then both in the common parts */
  const three = (a: number, b: number, add: boolean) => { const bs = fb(); expect(bs.length, Q).toBe(3); const L = bs[2].n; expect([fval(bs[0]), add ? (bs[1].k2 ?? 0) / bs[1].n : fval(bs[1])], Q).toEqual([a, b].map((x) => expect.closeTo(x, 9))); expect(L % bs[0].n + (L % bs[1].n), Q).toBe(0); expect(bs[2].k / L, Q).toBeCloseTo(a, 9); expect((add ? bs[2].k2 ?? 0 : bs[2].x ?? 0) / L, Q).toBeCloseTo(b, 9); expect(L, Q).toBe(lcm17(bs[0].n, bs[1].n)); return L; };
  let m: RegExpExecArray | null;
  // ---- 17.1: place value to thousandths ----
  if ((m = /^Write (\d+\.\d+) in expanded form\.$/.exec(Q))) { const x = v17(m[1]); opts.forEach((o) => o.split(" + ").forEach((t) => expect(isPlace17(t), `${Q}: ${o}`).toBe(true))); return exactlyOne((o) => eq17(terms17(o), x)); }
  if ((m = /^Write (.+ \+ .+) in standard form\.$/.exec(Q))) { const ts = m[1].split(" + "); ts.forEach((t) => expect(isPlace17(t), Q).toBe(true)); return isV(terms17(m[1])); }
  if ((m = /^Write ([a-z -]+) and ([a-z -]+) thousandths in standard form\.$/.exec(Q))) { const w = read(m[1]), r = read(m[2]); expect(r > 0 && r < 1000 && w > 0, Q).toBe(true); return isV(w + r / 1000); }
  if ((m = /^What is the value of the (\d) in (\d+\.\d+)\?$/.exec(Q))) { const s = m[2], i = s.indexOf(m[1]); expect(s.split(m[1]).length, Q).toBe(2); const pt = s.indexOf("."), e = i < pt ? pt - i - 1 : pt - i; return isV(Number(m[1]) * 10 ** e); }
  if ((m = /^Which number is (.+ × .+)\?$/.exec(Q))) return isV(terms17(m[1]));
  if ((m = /^Which decimal is equal to (\d+(?:\.\d+)?)\?$/.exec(Q))) { const x = v17(m[1]); return exactlyOne((o) => eq17(v17(o), x)); }
  if ((m = /^Which decimal is NOT equal to (\S+)\?$/.exec(Q))) { const x = v17(m[1]); return exactlyOne((o) => !eq17(v17(o), x)); }
  if ((m = /^(\S+) = ___ thousandths\. What number goes in the blank\?$/.exec(Q))) return isN(Math.round(v17(m[1]) * 1000));
  if (Q === "Which pair shows equivalent decimals?") return exactlyOne((o) => { const [a, b] = o.split(" and "); return eq17(v17(a), v17(b)); });
  if ((m = /^Which decimal is equal to (\d+) hundredths\?$/.exec(Q))) { const x = Number(m[1]) / 100; return exactlyOne((o) => eq17(v17(o), x)); }
  if ((m = /^\w+ says (\S+) and (\S+) are not equal, because (\d+) is more than (\d+)\. Which is true\?$/.exec(Q))) { opts.forEach((o) => { const [x, , y] = o.split(" "); expect([x, y].sort(), Q).toEqual([m![1], m![2]].sort()); }); return exactlyOne(cmpT); }
  // ---- 17.2: compare and order ----
  if (Q === "Which comparison is true?") return exactlyOne(cmpT);
  if (Q === "Which decimal is the greatest?" || Q === "Which decimal is the least?") { const vs = opts.map(v17), t = Q.endsWith("greatest?") ? Math.max(...vs) : Math.min(...vs); return exactlyOne((o) => v17(o) === t); }
  if (Q === "Which list is in order from least to greatest?") return exactlyOne((o) => { const v = o.split(", ").map(v17); return v.every((x, i) => i === 0 || v[i - 1] < x); });
  if ((m = /^What is the greatest digit that can go in the box\? (\S+) < (\S+)$/.exec(Q))) { const b = v17(m[2]); let best = -1; for (let d = 0; d <= 9; d++) if (v17(m[1].replace("□", String(d))) < b) best = d; return isN(best); }
  if ((m = /^Which decimal is between (\S+) and (\S+)\?$/.exec(Q))) { const [a, b] = [v17(m[1]), v17(m[2])]; return exactlyOne((o) => v17(o) > a && v17(o) < b); }
  // ---- 17.3: add and subtract decimals with models, then without ----
  if ((m = /^The blue part shows (\S+) and the orange part shows (\S+)\. What is \1 \+ \2\?$/.exec(Q))) { const g = grid(); expect([tot(g, g.ks), tot(g, g.k2)], Q).toEqual([v17(m[1]), v17(m[2])]); return isV(tot(g, g.ks) + tot(g, g.k2)); }
  if ((m = /^Each square is one whole\. What is (\S+) ([+−]) (\S+)\?$/.exec(Q))) {
    const g = grid(), a = v17(m[1]), b = v17(m[3]); expect(tot(g, g.ks), Q).toBeCloseTo(a, 9); expect(tot(g, m[2] === "+" ? g.k2 : g.x), Q).toBeCloseTo(b, 9);
    // the parts fill the squares from the first one on
    const all = g.ks.map((k, i) => k + (g.k2?.[i] ?? 0)); all.forEach((k, i) => { if (i < all.length - 1 && all[i + 1] > 0) expect(k, Q).toBe(g.n); });
    return isV(m[2] === "+" ? a + b : a - b);
  }
  if ((m = /^Which model shows (\S+) \+ (\S+)\?$/.exec(Q))) { const [a, b] = [v17(m[1]), v17(m[2])], pics = q.optionPics as Record<string, CountPic>; return exactlyOne((o) => { const g = pics[o] as Extract<CountPic, { kind: "dgrid" }>; expect(g.kind, Q).toBe("dgrid"); return eq17(tot(g, g.ks), a) && eq17(tot(g, g.k2), b); }); }
  if ((m = /^The blue part shows (\S+)\. How much must be shaded in orange to make (\S+) in all\?$/.exec(Q))) { const g = grid(); expect(tot(g, g.ks), Q).toBeCloseTo(v17(m[1]), 9); expect(g.ks.length, Q).toBeGreaterThanOrEqual(Math.ceil(v17(m[2]))); return isV(v17(m[2]) - v17(m[1])); }
  if ((m = /^The model shows (\S+), and (\S+) is crossed out\. What is \1 − \2\?$/.exec(Q))) { const g = grid(); expect([tot(g, g.ks), tot(g, g.x)].map((x) => x.toFixed(2)), Q).toEqual([v17(m[1]), v17(m[2])].map((x) => x.toFixed(2))); return isV(v17(m[1]) - v17(m[2])); }
  if (Q === "Model A and model B show two decimals. What is A − B?") { const g = grid(); expect(g.labs, Q).toEqual(["A", "B"]); return isV((g.ks[0] - g.ks[1]) / g.n); }
  if ((m = /^What is (\d+(?:\.\d+)? [+−] \d+\.\d+(?: [+−] \d+\.\d+)?)\?$/.exec(Q))) return isV(ev17(m[1]));
  if ((m = /^___ \+ (\S+) = (\S+)\. What number goes in the blank\?$/.exec(Q))) return isV(v17(m[2]) - v17(m[1]));
  // ---- 17.4: estimates ----
  const rd = (s: string) => { const x = v17(s); expect(Math.abs(x - Math.floor(x) - 0.5) > 1e-9, `${Q}: ${s} rounds one clear way`).toBe(true); return Math.round(x); };
  if ((m = /^Round (\S+) to the nearest whole number to estimate (\d+) × \1\. What is the estimate\?$/.exec(Q))) return isN(Number(m[2]) * rd(m[1]));
  if ((m = /^About how much is (\S+) × (\d+)\? Round the decimal to the nearest whole number\.$/.exec(Q))) return isN(Number(m[2]) * rd(m[1]));
  if ((m = /^Round (\d+) to the nearest ten and (\S+) to the nearest whole number\. About how much is \1 × \2\?$/.exec(Q))) { expect(Number(m[1]) % 10, Q).not.toBe(5); return isN(Math.round(Number(m[1]) / 10) * 10 * rd(m[2])); }
  if ((m = /^\w+ buys (\d+) [a-z -]+ at \$(\S+) each\. Round the price to the nearest dollar\. About how many dollars does \w+ spend\?$/.exec(Q))) return isN(Number(m[1]) * rd(m[2]));
  if ((m = /^\w+ buys (\d+) [a-z -]+ at \$(\S+) each and (\d+) [a-z -]+ at \$(\S+) each\. Round each price to the nearest dollar\. About how many dollars does \w+ spend\?$/.exec(Q))) return isN(Number(m[1]) * rd(m[2]) + Number(m[3]) * rd(m[4]));
  if ((m = /^The estimate of (\d+) × (\S+) is \1 × (\d+) = (\d+)\. Is the exact product greater or less than \4\?$/.exec(Q))) {
    const k = Number(m[1]), d = v17(m[2]); expect([rd(m[2]), k * rd(m[2])], Q).toEqual([Number(m[3]), Number(m[4])]);
    const up = Number(m[3]) > d; return exactlyOne((o) => o === `${k * d < Number(m![4]) ? "Less" : "Greater"}: ${m![2]} was rounded ${up ? "up" : "down"}`);
  }
  // ---- 17.5: least common denominator ----
  if ((m = /^What is the least common denominator of (\d+)\/(\d+)(?:, (\d+)\/(\d+))? and (\d+)\/(\d+)\?$/.exec(Q))) return isN([m[2], m[4], m[6]].filter(Boolean).map(Number).reduce(lcm17, 1));
  if ((m = /^Rename (\d+)\/(\d+) and (\d+)\/(\d+) with their least common denominator\.$/.exec(Q))) {
    const L = lcm17(Number(m[2]), Number(m[4])), x = v17(`${m[1]}/${m[2]}`), y = v17(`${m[3]}/${m[4]}`);
    return exactlyOne((o) => { const [a, b] = o.split(" and "); return a.endsWith(`/${L}`) && b.endsWith(`/${L}`) && eq17(v17(a), x) && eq17(v17(b), y); });
  }
  if ((m = /^Which pair of fractions has a least common denominator of (\d+)\?$/.exec(Q))) { const T = Number(m[1]); return exactlyOne((o) => { const ds = o.split(" and ").map((f) => Number(f.split("/")[1])); return lcm17(ds[0], ds[1]) === T; }); }
  // ---- 17.6, 17.7: unlike denominators ----
  const F = "(\\d+\\/\\d+)", MX = "(\\d+ \\d+\\/\\d+|\\d+\\/\\d+)";
  if ((m = new RegExp(`^What is ${F} ([+−]) ${F}\\? The last strip shows (?:both|it) in (\\w+)\\.$`).exec(Q))) { const a = v17(m[1]), b = v17(m[3]), add = m[2] === "+", L = three(a, b, add); expect(PN17[m[4]], Q).toBe(L); opts.forEach((o) => expect(o.includes("/"), Q).toBe(true)); return isV(add ? a + b : a - b); }
  if ((m = new RegExp(`^Which strip shows ${F} ([+−]) ${F} in (\\w+)\\?$`).exec(Q))) {
    const a = v17(m[1]), b = v17(m[3]), L = PN17[m[4]], pics = q.optionPics as Record<string, CountPic>;
    return exactlyOne((o) => { const [s] = fb(pics[o]); expect(s.n, Q).toBe(L); return eq17(s.k / L, a) && eq17((m![2] === "+" ? s.k2 ?? 0 : s.x ?? 0) / L, b); });
  }
  if ((m = new RegExp(`^The last strip shows ${F} ([+−]) ${F} in (\\w+)\\. How many \\4 are (?:shaded in all|left)\\?$`).exec(Q))) { const a = v17(m[1]), b = v17(m[3]), add = m[2] === "+", L = three(a, b, add); expect(PN17[m[4]], Q).toBe(L); return isN(Math.round((add ? a + b : a - b) * L)); }
  if ((m = new RegExp(`^What is ${F} \\+ ${F}\\? Write it as a mixed number in (\\w+)\\.$`).exec(Q))) {
    const a = v17(m[1]), b = v17(m[2]), bs = fb(); expect(bs.length, Q).toBe(4); const L = PN17[m[3]]; expect([fval(bs[0]), (bs[1].k2 ?? 0) / bs[1].n], Q).toEqual([expect.closeTo(a, 9), expect.closeTo(b, 9)]); expect((bs[2].k + (bs[2].k2 ?? 0) + (bs[3].k2 ?? 0)) / L, Q).toBeCloseTo(a + b, 9);
    opts.forEach((o) => expect(/^\d+ \d+\/\d+$|^\d+\/\d+$|^\d+$/.test(o), Q).toBe(true)); return isV(a + b);
  }
  if (Q === "Which addition does the model show?" || Q === "Which subtraction does the model show?") {
    const bs = fb(), add = Q.includes("addition"), a = fval(bs[0]), b = add ? (bs[1].k2 ?? 0) / bs[1].n : fval(bs[1]); three(a, b, add);
    return exactlyOne((o) => { const mm = new RegExp(`^${F} ([+−]) ${F} = ${F}$`).exec(o); expect(mm, o).not.toBeNull(); return eq17(v17(mm![1]), a) && eq17(v17(mm![3]), b) && mm![2] === (add ? "+" : "−") && eq17(v17(mm![4]), add ? a + b : a - b); });
  }
  if ((m = new RegExp(`^What is 1 ${F} − ${F}\\? The strips show 1 \\1 in (\\w+)\\.$`).exec(Q))) {
    const a = 1 + v17(m[1]), b = v17(m[2]), L = PN17[m[3]], bs = fb(); expect(bs.map((x) => x.n), Q).toEqual([L, L]); expect((bs[0].k + bs[1].k) / L, Q).toBeCloseTo(a, 9); expect(((bs[0].x ?? 0) + (bs[1].x ?? 0)) / L, Q).toBeCloseTo(b, 9); return isV(a - b);
  }
  if ((m = new RegExp(`^What is ${MX} ([+−]) ${MX}\\? Write it (?:as a mixed number )?in simplest form\\.$`).exec(Q))) { const r = m[2] === "+" ? v17(m[1]) + v17(m[3]) : v17(m[1]) - v17(m[3]); expect(simp17(q.answer), Q).toBe(true); if (Q.includes("mixed")) expect(q.answer, Q).toMatch(/^\d+ \d+\/\d+$/); return isV(r); }
  if ((m = new RegExp(`^\\w+ [a-z]+ ${F} of a ([a-z]+) on Monday and ${F} of it on Tuesday\\. What fraction of the \\2 is done\\? Write it in simplest form\\.$`).exec(Q))) { expect(simp17(q.answer), Q).toBe(true); return isV(v17(m[1]) + v17(m[3])); }
  if ((m = new RegExp(`^\\w+ has ${F} of an? ([a-z ]+) and [a-z]+ ${F} of the whole ([a-z]+)\\. What fraction of the \\4 is left\\? Write it in simplest form\\.$`).exec(Q))) { expect(m[2].startsWith(m[4]), Q).toBe(true); expect(simp17(q.answer), Q).toBe(true); return isV(v17(m[1]) - v17(m[3])); }
  // ---- 17.8: a fraction of a whole number ----
  if ((m = /^What is (\d+)\/(\d+) (?:×|of) (\d+)\?$/.exec(Q))) return isN((Number(m[1]) * Number(m[3])) / Number(m[2]));
  if ((m = /^What is (\d+)\/(\d+) × (\d+)\? Write it as a mixed number\.$/.exec(Q))) { expect(q.answer, Q).toMatch(/^\d+ \d+\/\d+$/); expect(simp17(q.answer), Q).toBe(true); return isV((Number(m[1]) * Number(m[3])) / Number(m[2])); }
  if ((m = /^There are (\d+) ([a-z]+)\. (\d+)\/(\d+) of them ([a-z ]+)\. How many \2 \5\?$/.exec(Q))) return isN((Number(m[3]) * Number(m[1])) / Number(m[4]));
  if ((m = /^(\d+)\/(\d+) × ___ = (\d+)\. What number goes in the blank\?$/.exec(Q))) return isN((Number(m[3]) * Number(m[2])) / Number(m[1]));
  // ---- 17.9: a whole number divided by a unit fraction ----
  const wh = (w: number, n: number) => { const bs = fb(); expect(bs.length, Q).toBe(w); bs.forEach((b) => expect([b.n, b.k, b.lab], Q).toEqual([n, n, true])); };
  if ((m = /^Each rectangle is 1 whole\. What is (\d+) ÷ 1\/(\d+)\?$/.exec(Q))) { wh(Number(m[1]), Number(m[2])); return isN(Number(m[1]) * Number(m[2])); }
  if ((m = /^Each rectangle is 1 whole\. How many (\w+) are in (\d+)\?$/.exec(Q))) { wh(Number(m[2]), PN17[m[1]]); return isN(Number(m[2]) * PN17[m[1]]); }
  if (Q === "Each rectangle is 1 whole. Which division does the model show?") { const bs = fb(), w = bs.length, n = bs[0].n; wh(w, n); return exactlyOne((o) => o === `${w} ÷ 1/${n} = ${w * n}`); }
  if ((m = /^\w+ has (\d+) [a-z ]+\. Each [a-z]+ gets 1\/(\d+) of an? [a-z]+\. How many [a-z]+ get some\?$/.exec(Q))) { if (p) wh(Number(m[1]), Number(m[2])); return isN(Number(m[1]) * Number(m[2])); }
  if ((m = /^Which model shows (\d+) ÷ 1\/(\d+)\?$/.exec(Q))) { const w = Number(m[1]), n = Number(m[2]), pics = q.optionPics as Record<string, CountPic>; return exactlyOne((o) => { const bs = fb(pics[o]); return bs.length === w && bs.every((b) => b.n === n && b.k === n); }); }
  if ((m = /^The rectangle is 1 whole\. What is (\d+) ÷ 1\/(\d+)\?$/.exec(Q))) { wh(1, Number(m[2])); return isN(Number(m[1]) * Number(m[2])); }
  if ((m = new RegExp(`^The strip shows ${"(\\d+\\/\\d+)"} in (\\w+)\\. How many \\2 must be crossed out to take away (\\d+\\/\\d+)\\?$`).exec(Q))) { const L = PN17[m[2]], bs = fb(); expect([bs.length, bs[0].n], Q).toEqual([1, L]); expect(bs[0].k / L, Q).toBeCloseTo(v17(m[1]), 9); return isN(Math.round(v17(m[3]) * L)); }
  if ((m = /^What is (\d+) ÷ 1\/(\d+)\?$/.exec(Q))) return isN(Number(m[1]) * Number(m[2]));
  if ((m = /^How many (\w+) are in (\d+) wholes\?$/.exec(Q))) return isN(Number(m[2]) * PN17[m[1]]);
  if ((m = /^___ ÷ 1\/(\d+) = (\d+)\. What number goes in the blank\?$/.exec(Q))) return isN(Number(m[2]) / Number(m[1]));
  if ((m = /^Which multiplication checks (\d+) ÷ 1\/(\d+) = (\d+)\?$/.exec(Q))) { const used = [m[1], `1/${m[2]}`, m[3]].sort(); return exactlyOne((o) => { const [l, r] = o.split(" = "); return [...l.split(" × "), r].sort().join() === used.join() && eq17(ev17(l), v17(r)); }); }
  // ---- 17.10: volume (Metric and US) ----
  const U = us ? { l: "in\\.", c: "inch", cs: "inches" } : { l: "cm", c: "centimeter", cs: "centimeters" };
  if ((m = new RegExp(`^Each small cube is 1 cubic ${U.c}\\. What is the volume of (the box|one layer of the box), in cubic ${U.cs}\\?$`).exec(Q))) {
    expect(p?.kind, Q).toBe("build"); const cells = (p as Extract<CountPic, { kind: "build" }>).cells, d = [0, 1, 2].map((i) => Math.max(...cells.map((c) => c[i])) + 1);
    expect(cells.length, Q).toBe(d[0] * d[1] * d[2]); expect(new Set(cells.map((c) => c.join())).size, Q).toBe(cells.length); return isN(m[1] === "the box" ? cells.length : d[0] * d[1]);
  }
  if ((m = new RegExp(`^A box is (\\d+) ${U.l} long, (\\d+) ${U.l} wide and (\\d+) ${U.l} tall\\. What is its volume, in cubic ${U.cs}\\?$`).exec(Q))) return isN(Number(m[1]) * Number(m[2]) * Number(m[3]));
  if ((m = new RegExp(`^A box has a volume of (\\d+) cubic ${U.cs}\\. It is (\\d+) ${U.l} long and (\\d+) ${U.l} wide\\. How tall is it, in ${U.cs}\\?$`).exec(Q))) return isN(Number(m[1]) / Number(m[2]) / Number(m[3]));
  const B = `(\\d+) ${U.l} by (\\d+) ${U.l} by (\\d+) ${U.l}\\.?`;
  if ((m = new RegExp(`^A shape is made of two boxes\\. One box is ${B.replace(/\\\.\?$/, "")}, the other is ${B} What is the volume of the shape, in cubic ${U.cs}\\?$`).exec(Q))) { const n = m.slice(1, 7).map(Number); return isN(n[0] * n[1] * n[2] + n[3] * n[4] * n[5]); }
  if ((m = new RegExp(`^Box A is ${B} Box B is ${B} How many cubic ${U.cs} greater is the volume of box A\\?$`).exec(Q))) { const n = m.slice(1, 7).map(Number); return isN(n[0] * n[1] * n[2] - n[3] * n[4] * n[5]); }
  return null;
}

function checkG4(q: Question, id: string): boolean {
  if (id.startsWith("g4-1.")) { const t1 = checkT1(q); expect(t1, `a Topic 1 question this test does not know: ${q.question}`).not.toBeNull(); return t1!; }
  if (id.startsWith("g4-2.")) { const t2 = checkT2(q); expect(t2, `a Topic 2 question this test does not know: ${q.question}`).not.toBeNull(); return t2!; }
  if (id.startsWith("g4-3.")) { const t3 = checkT3(q); expect(t3, `a Topic 3 question this test does not know: ${q.question}`).not.toBeNull(); return t3!; }
  if (id.startsWith("g4-4.")) { const t4 = checkT4(q); expect(t4, `a Topic 4 question this test does not know: ${q.question}`).not.toBeNull(); return t4!; }
  if (id.startsWith("g4-5.")) { const t5 = checkT5(q); expect(t5, `a Topic 5 question this test does not know: ${q.question}`).not.toBeNull(); return t5!; }
  if (id.startsWith("g4-6.")) { const t6 = checkT6(q); expect(t6, `a Topic 6 question this test does not know: ${q.question}`).not.toBeNull(); return t6!; }
  if (id.startsWith("g4-7.")) { const t7 = checkT7(q); expect(t7, `a Topic 7 question this test does not know: ${q.question}`).not.toBeNull(); return t7!; }
  if (id.startsWith("g4-8.")) { const t8 = checkT8(q); expect(t8, `a Topic 8 question this test does not know: ${q.question}`).not.toBeNull(); return t8!; }
  if (id.startsWith("g4-9.")) { const t9 = checkT9(q); expect(t9, `a Topic 9 question this test does not know: ${q.question}`).not.toBeNull(); return t9!; }
  if (id.startsWith("g4-10.")) { const t10 = checkT10(q); expect(t10, `a Topic 10 question this test does not know: ${q.question}`).not.toBeNull(); return t10!; }
  if (id.startsWith("g4-11.")) { const t11 = checkT11(q); expect(t11, `a Topic 11 question this test does not know: ${q.question}`).not.toBeNull(); return t11!; }
  if (id.startsWith("g4-12.")) { const t12 = checkT12(q); expect(t12, `a Topic 12 question this test does not know: ${q.question}`).not.toBeNull(); return t12!; }
  if (id.startsWith("g4-13.")) { const t13 = checkT13(q); expect(t13, `a Topic 13 question this test does not know: ${q.question}`).not.toBeNull(); return t13!; }
  if (id.startsWith("g4-14.")) { const t14 = checkT14(q); expect(t14, `a Topic 14 question this test does not know: ${q.question}`).not.toBeNull(); return t14!; }
  if (id.startsWith("g4-15.")) { const t15 = checkT15(q, id.endsWith("/us")); expect(t15, `a Topic 15 question this test does not know: ${q.question}`).not.toBeNull(); return t15!; }
  if (id.startsWith("g4-16.")) { const t16 = checkT16(q, id.endsWith("/us")); expect(t16, `a Topic 16 question this test does not know: ${q.question}`).not.toBeNull(); return t16!; }
  if (id.startsWith("g4-17.")) { const t17 = checkT17(q, id.endsWith("/us")); expect(t17, `a Topic 17 question this test does not know: ${q.question}`).not.toBeNull(); return t17!; }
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
      // from Topic 3 on, products (×) too; from Topic 5 on, quotients (÷)
      const exprs = [...text.matchAll(c.id.startsWith("g4-1.") || c.id.startsWith("g4-2.") ? /(\d+) ([+−]) (\d+)/g : /(\d+) ([+−×÷]) (\d+)/g)].map((x) => x[0]);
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
