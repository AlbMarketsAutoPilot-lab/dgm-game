// Math mode M9: every Grade 2 chapter of src/math/g2.ts. Set 1 in its file is the generator with seed 1; thousands of
// quizzes per chapter are checked: 2 easy, 2 medium, 2 hard; 4 different answers, exactly one right, worked out here
// again from the question's numbers, words and picture; no voice at all (Grade 2: children read); nothing Grade 1 asks
// with the same numbers (pedagogical rule 2).
import { appendFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { COURSE, loadChapter, questionsFor, type Question } from "../src/math/course";
import { NOUN, seeded } from "../src/math/gk";
import { G1 } from "../src/math/g1";
import { G2 } from "../src/math/g2";
import { climbs, kindOf, kindsOfGrade, LEVELS, questionKind, repeatsBelow } from "./math-check";
import { checkTwin } from "./g2/twin";
import type { CountPic } from "../src/render/art-count";

const N = (x: string) => Number(x);
const cap = (s: string) => s[0].toUpperCase() + s.slice(1);
const sum = (l: number[]) => l.reduce((a, b) => a + b, 0);
/** "8 + 5 − 3" → [8, 5, −3] (a lone number → [8]). */
const terms = (s: string): number[] => { const t = s.trim().split(" "); const l = [N(t[0])]; for (let i = 1; i < t.length; i += 2) { expect(["+", "−"]).toContain(t[i]); l.push((t[i] === "+" ? 1 : -1) * N(t[i + 1])); } return l; };
const val = (s: string) => { const l = terms(s); let v = 0; for (const x of l) { v += x; } return v; };
const holds = (eq: string) => { const p = eq.split(" = "); return p.length === 2 && val(p[0]) === val(p[1]); };
const fill = (eq: string, x: number) => eq.split("___").join(String(x));
/** The side of an equation that is worked out (the other one is one number). */
const exprOf = (eq: string) => { const [l, r] = eq.split(" = "); return terms(l).length > 1 ? l : r; };
const same = (a: number[], b: number[]) => a.join() === b.join();
const bag = (l: number[]) => [...l].sort((x, y) => x - y).join();
const numsIn = (s: string) => (s.match(/\d+/g) ?? []).map(N);
const pairOf = (o: string, sep = " and ") => o.split(sep);

/** What a picture shows, from its data. */
const rowsOf = (p: CountPic | undefined): number[] => { if (p?.kind !== "group") throw new Error("no rows"); return p.rows.map((r) => r.length); };
const trainOf = (p: CountPic | undefined): number[] => { if (p?.kind !== "cubes") throw new Error("no cube train"); const l = p.towers.flat(), out: number[] = []; l.forEach((c, i) => (i && c === l[i - 1] ? out[out.length - 1]++ : out.push(1))); return out; };
const framesOf = (p: CountPic | undefined): [number, number] => { if (p?.kind !== "frame" || p.cells.length !== 20) throw new Error("no ten frames"); const top = p.cells.slice(0, 10), bot = p.cells.slice(10); for (const h of [top, bot]) expect(h.findIndex((c) => !c) === -1 || h.slice(h.findIndex((c) => !c)).every((c) => !c)).toBe(true); return [top.filter(Boolean).length, bot.filter(Boolean).length]; };
const lineOf = (p: CountPic | undefined) => { if (p?.kind !== "open") throw new Error("no open number line"); return { start: p.start, steps: p.steps, end: p.start + sum(p.steps), ask: p.askStep, shown: !!p.end }; };
const twoOf = (p: CountPic | undefined): [number, number] => { if (p?.kind === "sum") return [p.a.length, p.b.length]; const r = rowsOf(p); expect(r.length).toBe(2); return [r[0], r[1]]; };
const awayOf = (p: CountPic | undefined): [number, number] => { if (p?.kind !== "away") throw new Error("nothing crossed out"); return [p.n, p.k]; };
/** Topic 2: even or odd; the things of a plural name in a picture; the rows and columns of an array. */
const P = (n: number) => (n % 2 ? "odd" : "even");
const THING = new Map(Object.entries(NOUN).map(([t, [, pl]]) => [pl, t]));
const countOf = (p: CountPic | undefined, pl: string): number => {
  const t = THING.get(pl); expect(t, pl).toBeDefined();
  if (p?.kind === "pairs") { expect(p.t).toBe(t); return p.n; }
  if (p?.kind === "group") return p.rows.flat().filter((x) => x === t).length;
  throw new Error("no things to count");
};
const arrOf = (p: CountPic | undefined): [number, number] => { if (p?.kind !== "array") throw new Error("no array"); expect(p.rows * p.cols).toBeLessThanOrEqual(25); return [p.rows, p.cols]; };
const reps = (a: number, k: number) => Array.from({ length: k }, () => a);
const ORDS = ["", "first", "second", "third", "fourth", "fifth", "sixth"];

/** The numbers an equation fits a picture with: true, and the picture's numbers exactly. */
const fits = (o: string, ns: number[]) => holds(o) && bag(numsIn(o)) === bag(ns);

/** The answer of a Grade 2 story, worked out from its words (null: not a story). */
function storyAnswer(q: string): number | null {
  const s: [RegExp, (n: number[]) => number][] = [
    [/^There are (\d+) [\w ]+ on the shelf\. \w+ brings (\d+) more\. How many [\w ]+ are on the shelf now\?/, ([a, b]) => a + b],
    [/^(\w+) finds (\d+) [\w ]+ on Monday and (\d+) on Tuesday\. How many [\w ]+ does \1 find in all\?/, ([a, b]) => a + b],
    [/^(\w+) had (\d+) [\w ]+\. After the fair, \1 has (\d+)\. How many [\w ]+ did \1 win at the fair\?/, ([a, c]) => c - a],
    [/^(\w+) buys (\d+) [\w ]+ at the market\. Now \1 has (\d+)\. How many [\w ]+ did \1 have before\?/, ([b, c]) => c - b],
    [/^A box holds (\d+) [\w ]+\. (\d+) are red and the rest are blue\. How many [\w ]+ are blue\?/, ([s, a]) => s - a],
    [/^There are (\d+) [\w ]+ in a jar\. \w+ takes out (\d+)\. How many [\w ]+ are still in the jar\?/, ([n, k]) => n - k],
    [/^There were (\d+) [\w ]+ on the table\. Some fell on the floor\. (\d+) are still on the table\. How many [\w ]+ fell\?/, ([n, r]) => n - r],
    [/^Some [\w ]+ were in a basket\. \w+ took (\d+) of them\. Now (\d+) are left in the basket\. How many [\w ]+ were in the basket at first\?/, ([k, r]) => k + r],
    [/^(\w+) has (\d+) [\w ]+\. (\w+) has (\d+) [\w ]+\. How many fewer [\w ]+ does \3 have than \1\?/, ([a, b]) => a - b],
    [/^(\w+) has (\d+) [\w ]+\. \1 has (\d+) fewer [\w ]+ than (\w+)\. How many [\w ]+ does \4 have\?/, ([a, d]) => a + d],
    [/^(\w+) has (\d+) [\w ]+\. \1 has (\d+) more [\w ]+ than (\w+)\. How many [\w ]+ does \4 have\?/, ([a, d]) => a - d],
    [/^(\w+) has (\d+) [\w ]+\. \1 gets (\d+) more, then gives (\d+) to \w+\. How many [\w ]+ does \1 have now\?/, ([a, b, c]) => a + b - c],
    [/^There are (\d+) [\w ]+ in a bag\. \w+ takes out (\d+), then puts back (\d+)\. How many [\w ]+ are in the bag now\?/, ([n, k, j]) => n - k + j],
    [/^(\w+) has (\d+) red [\w ]+ and (\d+) blue [\w ]+\. (\w+) has (\d+) [\w ]+\. How many more [\w ]+ does \1 have than \4\?/, ([a, b, c]) => a + b - c],
    [/^(\w+) has (\d+) [\w ]+\. \1 gives (\d+) to \w+ and (\d+) to \w+\. How many [\w ]+ does \1 have left\?/, ([n, k, j]) => n - k - j],
    [/^(\w+) has (\d+) [\w ]+\. (\w+) has (\d+) more [\w ]+ than \1\. How many [\w ]+ do they have in all\?/, ([a, d]) => a + a + d],
    [/^(\w+) reads (\d+) pages on Monday, (\d+) on Tuesday and (\d+) on Wednesday\. How many pages does \1 read in all\?/, ([a, b, c]) => a + b + c],
    [/^(\w+) has (\d+) ([\w ]+)\. How many more \3 does \1 need to have (\d+)\?$/, ([k, n]) => n - k],
    [/^(\w+) has (\d+) ([\w ]+)\. \1 buys (\d+) bags? of 10 \3, then (\d+) more bags? of 10\. How many \3 does \1 have now\?/, ([a, k1, , k2]) => a + 10 * (k1 + k2)],
    [/^(\w+) has (\d+) red ([\w ]+), (\d+) blue \3 and (\d+) green \3\. How many \3 does \1 have in all\?/, ([x, y, z]) => x + y + z],
    [/^(\w+) has (\d+) red ([\w ]+), some blue \3 and (\d+) green \3, (\d+) \3 in all\. How many blue \3 does \1 have\?/, ([x, z, s]) => s - x - z],
    [/^(\w+) has (\d+) red ([\w ]+), (\d+) blue \3 and (\d+) green \3\. \1 gives (\d+) \3 to \w+\. How many \3 does \1 have now\?/, ([x, y, z, k]) => x + y + z - k],
    // Topic 4
    [/^A jar holds 100 ([\w ]+)\. \w+ has put (\d+) \1 in it\. How many more \1 fit in the jar\?/, ([h, a]) => h - a],
    [/^(\w+) has (\d+) ([\w ]+)\. (\w+) has (\d+) more \3 than \1\. (\w+) has (\d+) more \3 than \4\. How many \3 does \6 have\?/, ([x, y, z]) => x + y + z],
    [/^(\w+) reads (\d+) pages on Monday, (\d+) on Tuesday, (\d+) on Wednesday and (\d+) on Thursday\. How many pages does \1 read in all\?/, (l) => sum(l)],
    [/^(\w+) has (\d+) red ([\w ]+), (\d+) blue \3, (\d+) green \3 and (\d+) yellow \3\. How many \3 does \1 have in all\?/, (l) => sum(l)],
    [/^(\w+) has (\d+) red ([\w ]+), (\d+) blue \3, (\d+) green \3 and (\d+) yellow \3\. \1 gives (\d+) \3 to \w+\. How many \3 does \1 have now\?/, ([a, b, c, d, k]) => a + b + c + d - k],
    // Topic 5
    [/^(\w+) has (\d+) ([\w ]+)\. \1 gives away (\d+) bags? of 10 \3, then (\d+) more bags? of 10\. How many \3 does \1 have now\?/, ([a, k1, , k2]) => a - 10 * (k1 + k2)],
    [/^(\w+) has (\d+) ([\w ]+)\. (\w+) has (\d+) fewer \3 than \1\. (\w+) has (\d+) fewer \3 than \4\. How many \3 does \6 have\?/, ([x, y, z]) => x - y - z],
    [/^(\w+) has ((?:(?:\d+|some) (?:red|blue|green) [\w ]+, ){2}(?:\d+|some) green [\w ]+ and (?:\d+|some) yellow [\w ]+), (\d+) [\w ]+ in all\. How many (red|blue|green|yellow) [\w ]+ does \1 have\?/, (l) => l[l.length - 1] - sum(l.slice(0, -1))],
    // Topic 6
    [/^A shop has (\d+) ([\w ]+)\. It sells (\d+) of them\. How many \2 does the shop have left\?/, ([x, y]) => x - y],
    [/^(\w+) jumps rope (\d+) times\. (\w+) jumps rope (\d+) times\. How many more times does \1 jump than \3\?/, ([a, b]) => a - b],
    [/^A tub holds (\d+) crayons\. (\d+) of them are broken\. How many crayons are not broken\?/, ([x, y]) => x - y],
    [/^(\w+) gave (\d+) stickers to friends\. Now \1 has (\d+) stickers\. How many stickers did \1 have at first\?/, ([y, x]) => x + y],
    [/^A bus has (\d+) seats\. (\d+) children and (\d+) grown-ups sit down\. How many seats are empty\?/, ([x, y, z]) => x - y - z],
    [/^(\w+) has (\d+) ([\w ]+)\. (\w+) has (\d+) fewer \3 than \1\. How many \3 do they have in all\?/, ([x, y]) => x + x - y],
    [/^(\w+) has (\d+) ([\w ]+)\. That is (\d+) more than (\w+) has\. How many \3 does \5 have\?/, ([x, y]) => x - y],
    [/^(\w+) has (\d+)¢\. \1 buys a pen for (\d+)¢ and a ruler for (\d+)¢\. How many cents does \1 have left\?/, ([x, y, z]) => x - y - z],
    // Topic 7
    [/^A library cart holds (\d+) books\. A teacher puts (\d+) more books on it\. How many books are on the cart now\?/, ([a, b]) => a + b],
    [/^(\w+) had (\d+) shells in a box\. After a day at the beach, the box holds (\d+) shells\. How many shells did \1 find at the beach\?/, ([a, c]) => c - a],
    [/^Some birds sat in a tree\. Then (\d+) more birds flew in\. Now (\d+) birds sit in the tree\. How many birds sat in the tree at first\?/, ([y, s]) => s - y],
    [/^(\d+) people ride on a train\. At the station, (\d+) people get off\. How many people are still on the train\?/, ([a, b]) => a - b],
    [/^(\w+) had (\d+) stickers\. \1 put some of them in an album\. (\d+) stickers are not in the album\. How many stickers did \1 put in the album\?/, ([x, r]) => x - r],
    [/^Some ducks swam on a pond\. (\d+) ducks flew away\. Now (\d+) ducks swim on the pond\. How many ducks swam on the pond at first\?/, ([y, r]) => y + r],
    [/^A school choir has (\d+) girls and (\d+) boys\. How many children sing in the choir\?/, ([a, b]) => a + b],
    [/^There are (\d+) cars in a parking lot\. (\d+) of them are red\. The rest are white\. How many cars are white\?/, ([s, a]) => s - a],
    [/^(\w+) scores (\d+) points in a game\. (\w+) scores (\d+) points\. How many more points does \1 score than \3\?/, ([a, b]) => a - b],
    [/^(\w+) scores (\d+) points in a game\. (\w+) scores (\d+) points\. How many fewer points does \3 score than \1\?/, ([a, b]) => a - b],
    [/^(\w+) scores (\d+) points in a game\. (\w+) scores (\d+) more points than \1\. How many points does \3 score\?/, ([a, b]) => a + b],
    [/^(\w+) scores (\d+) points in a game\. (\w+) scores (\d+) fewer points than \1\. How many points does \3 score\?/, ([a, b]) => a - b],
    [/^(\w+)'s kite flies (\d+) (?:feet|meters) high\. That is (\d+) (?:feet|meters) lower than (\w+)'s kite\. How high does \4's kite fly\?/, ([a, b]) => a + b],
    [/^(\w+)'s kite flies (\d+) (?:feet|meters) high\. That is (\d+) (?:feet|meters) higher than (\w+)'s kite\. How high does \4's kite fly\?/, ([a, b]) => a - b],
    [/^(\w+)'s kite flies (\d+) (?:feet|meters) high\. (\w+)'s kite flies (\d+) (?:feet|meters) high\. How much higher does \1's kite fly than \3's kite\?/, ([a, b]) => a - b],
    [/^(\d+) people sit on a bus\. At the first stop, (\d+) people get on\. At the next stop, (\d+) people get off\. How many people are on the bus now\?/, ([a, b, c]) => a + b - c],
    [/^A garden has (\d+) red flowers and (\d+) yellow flowers\. \w+ picks (\d+) of them\. How many flowers are still in the garden\?/, ([a, b, c]) => a + b - c],
    [/^A shelf holds (\d+) jars\. \w+ takes (\d+) jars off it, then puts (\d+) new jars on it\. How many jars are on the shelf now\?/, ([a, b, c]) => a - b + c],
    [/^Some fish swam in a pond\. (\d+) more fish swam in, then (\d+) fish swam away\. Now (\d+) fish swim in the pond\. How many fish swam in the pond at first\?/, ([y, z, r]) => r + z - y],
    [/^The red team scores (\d+) points\. The blue team scores (\d+) more points than the red team\. The green team scores (\d+) fewer points than the blue team\. How many points does the green team score\?/, ([a, b, c]) => a + b - c],
    [/^The red team scores (\d+) points\. The blue team scores (\d+) fewer points than the red team\. How many points do the two teams score in all\?/, ([a, b]) => a + a - b],
    [/^A box has (\d+) cookies\. \w+ eats (\d+) of them\. Then (\w+) puts in some more cookies\. Now the box has (\d+) cookies\. How many cookies did \3 put in\?/, ([x, y, r]) => r - (x - y)],
    [/^A book has (\d+) pages\. \w+ reads (\d+) pages on Monday and (\d+) pages on Tuesday\. How many pages are still to read\?/, ([x, y, z]) => x - y - z],
  ];
  for (const [re, f] of s) { const m = re.exec(q); if (m) { const v = f(numsIn(m[0])); expect(v, q).toBeGreaterThanOrEqual(0); return v; } }
  return null;
}
/** The bar diagram a story needs (the parts and what is asked). */
function storyBar(q: string): CountPic {
  let m: RegExpExecArray | null;
  if ((m = /^\w+ finds (\d+) [\w ]+ on Monday and (\d+) on Tuesday\./.exec(q))) return { kind: "bar", parts: [N(m[1]), N(m[2])], ask: -1 };
  if ((m = /^(\w+) has (\d+) [\w ]+\. \1 has (\d+) more [\w ]+ than (\w+)\./.exec(q))) return { kind: "barCmp", big: N(m[2]), small: N(m[2]) - N(m[3]), ask: "small", names: [m[1], m[4]] };
  if ((m = /^There are (\d+) [\w ]+ on the shelf\. \w+ brings (\d+) more\./.exec(q))) return { kind: "bar", parts: [N(m[1]), N(m[2])], ask: -1 };
  if ((m = /^(\w+) has (\d+) [\w ]+\. \1 has (\d+) fewer [\w ]+ than (\w+)\./.exec(q))) return { kind: "barCmp", big: N(m[2]) + N(m[3]), small: N(m[2]), ask: "big", names: [m[4], m[1]] };
  if ((m = /^A tub holds (\d+) crayons\. (\d+) of them are broken\./.exec(q))) return { kind: "bar", parts: [N(m[2]), N(m[1]) - N(m[2])], ask: 1 };
  // Topic 7
  if ((m = /^There are (\d+) cars in a parking lot\. (\d+) of them are red\./.exec(q))) return { kind: "bar", parts: [N(m[2]), N(m[1]) - N(m[2])], ask: 1 };
  if ((m = /^(\w+) scores (\d+) points in a game\. (\w+) scores (\d+) more points than \1\./.exec(q))) return { kind: "barCmp", big: N(m[2]) + N(m[4]), small: N(m[2]), ask: "big", names: [m[3], m[1]] };
  if ((m = /^(\w+)'s kite flies (\d+) (?:feet|meters) high\. That is (\d+) (?:feet|meters) lower than (\w+)'s kite\./.exec(q))) return { kind: "barCmp", big: N(m[2]) + N(m[3]), small: N(m[2]), ask: "big", names: [m[4], m[1]] };
  if ((m = /^(\w+)'s kite flies (\d+) (?:feet|meters) high\. That is (\d+) (?:feet|meters) higher than (\w+)'s kite\./.exec(q))) return { kind: "barCmp", big: N(m[2]), small: N(m[2]) - N(m[3]), ask: "small", names: [m[1], m[4]] };
  if ((m = /^(\w+)'s kite flies (\d+) (?:feet|meters) high\. (\w+)'s kite flies (\d+) (?:feet|meters) high\./.exec(q))) return { kind: "barCmp", big: N(m[2]), small: N(m[4]), ask: "diff", names: [m[1], m[3]] };
  throw new Error(`a story with no bar diagram in this test: ${q}`);
}

/** Grade 2 question kinds: true when checked here. */
// ---- Topic 8: money and time, every answer worked out again from the words and the pictures ----
const COIN_V: Record<string, number> = { penny: 1, pennies: 1, nickel: 5, nickels: 5, dime: 10, dimes: 10, quarter: 25, quarters: 25, "half dollar": 50, "half dollars": 50, "dollar coin": 100, "dollar coins": 100 };
const CPIC: Record<string, number> = { p: 1, n: 5, d: 10, q: 25, h: 50, u: 100 };
const COIN_RE = /(\d+|a|an) (pennies|penny|nickels?|dimes?|quarters?|half dollars?|dollar coins?)\b/g, BILL_RE = /(\d+|a) \$(\d+) bills?/g;
/** Value and size of a group in words ("2 quarters, 1 dime and 3 pennies", "1 $20 bill and 2 $1 bills"); bills in dollars. */
const groupOf = (s: string) => {
  let v = 0, n = 0;
  for (const x of s.matchAll(BILL_RE)) { const k = /^\d/.test(x[1]) ? N(x[1]) : 1; v += k * N(x[2]); n += k; }
  for (const x of s.replace(BILL_RE, "").matchAll(COIN_RE)) { const k = /^\d/.test(x[1]) ? N(x[1]) : 1; v += k * COIN_V[x[2]]; n += k; }
  return { v, n };
};
const gv = (s: string) => groupOf(s).v;
/** "45¢" → 45, "$45" → 45. */
const amt = (s: string) => { const m = /^\$(\d+)$|^(\d+)¢$/.exec(s.trim()); if (!m) throw new Error(`no amount: ${s}`); return N(m[1] ?? m[2]); };
const picValue = (p: CountPic | undefined) => {
  if (p?.kind === "coins") return sum(p.list.map((c) => CPIC[c]));
  if (p?.kind === "cash") { expect(p.coins ?? []).toEqual([]); return sum(p.bills); }
  throw new Error("no money picture");
};
const picItems = (p: CountPic | undefined) => (p?.kind === "coins" ? p.list.map((c) => CPIC[c]) : p?.kind === "cash" ? p.bills : []);
/** The fewest coins or bills worth v. */
const fewestOf = (v: number, units: number[]) => { let n = 0; for (const u of units) { n += Math.floor(v / u); v %= u; } return n; };
const COINS8 = [50, 25, 10, 5, 1], BILLS8 = [100, 50, 20, 10, 5, 1];
const unitOf = (s: string) => { const b = /^\$(\d+) bills?$/.exec(s); return b ? N(b[1]) : COIN_V[s]; };
const enoughSays = (have: number, cost: number) => (have === cost ? "Just enough" : have > cost ? `Yes, ${have - cost}¢ left` : `Need ${cost - have}¢ more`);
/** Every group of k coins (of the given values) worth v. */
const waysOf = (k: number, v: number, units: number[]): number => (k === 0 ? (v === 0 ? 1 : 0) : units.reduce((a, u, i) => a + (u <= v ? waysOf(k - 1, v - u, units.slice(i)) : 0), 0));

// times: "h:mm" on a 12-hour clock, minutes after midnight for a.m. and p.m.
const tm = (h: number, m: number) => `${h}:${String(m).padStart(2, "0")}`;
const hm = (s: string): [number, number] => { const m = /^(\d{1,2}):(\d\d)$/.exec(s.trim()); if (!m) throw new Error(`no time: ${s}`); expect(N(m[1])).toBeGreaterThanOrEqual(1); expect(N(m[1])).toBeLessThanOrEqual(12); return [N(m[1]), N(m[2])]; };
const later = ([h, m]: [number, number], d: number): [number, number] => { const t = ((h % 12) * 60 + m + d) % 720; return [Math.floor(t / 60) || 12, t % 60]; };
const between = (a: [number, number], b: [number, number]) => ((((b[0] % 12) * 60 + b[1]) - ((a[0] % 12) * 60 + a[1])) % 720 + 720) % 720;
const durOf = (s: string) => { const m = /^(?:(\d+) hours?)? ?(?:(\d+) minutes)?$/.exec(s.trim()); if (!m || (!m[1] && !m[2])) throw new Error(`no duration: ${s}`); return 60 * N(m[1] ?? 0) + N(m[2] ?? 0); };
const apOf = (s: string) => { const m = /^(\d{1,2}):(\d\d) ([ap])\.m\.$/.exec(s.trim()); if (!m) throw new Error(`no a.m./p.m. time: ${s}`); return (N(m[1]) % 12) * 60 + N(m[2]) + (m[3] === "p" ? 720 : 0); };
const clockOf = (p: CountPic | undefined): [number, number] => {
  if (p?.kind === "digital") return [p.h, p.m];
  if (p?.kind !== "clock") throw new Error("no clock");
  const h = Math.floor(p.hour + 1e-9);
  expect(p.minute % 5).toBe(0);
  expect(Math.abs(p.hour - (h + p.minute / 60)), "the short hand moves with the minutes").toBeLessThan(1e-9);
  return [h, p.minute];
};
const WORD_N = ["", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve"];
const TENS_W: Record<string, number> = { ten: 10, fifteen: 15, twenty: 20, thirty: 30, forty: 40, fifty: 50 };
/** The time said in words: "seven oh five", "nine thirty", "20 minutes after 3", "quarter to 7", "half past 2", "4 o'clock". */
const saidTime = (s: string): [number, number] => {
  let m: RegExpExecArray | null;
  const pv = (h: number) => ((h + 10) % 12) + 1;
  if ((m = /^(\d+) minutes after (\d+)$/.exec(s))) return [N(m[2]), N(m[1])];
  if ((m = /^(\d+) minutes before (\d+)$/.exec(s))) return [pv(N(m[2])), 60 - N(m[1])];
  if ((m = /^quarter past (\d+)$/.exec(s))) return [N(m[1]), 15];
  if ((m = /^quarter to (\d+)$/.exec(s))) return [pv(N(m[1])), 45];
  if ((m = /^half past (\d+)$/.exec(s))) return [N(m[1]), 30];
  if ((m = /^(\d+) o'clock$/.exec(s))) return [N(m[1]), 0];
  const w = s.split(" "), h = WORD_N.indexOf(w[0]);
  expect(h, s).toBeGreaterThan(0);
  if (w.length === 2 && w[1] === "o'clock") return [h, 0];
  if (w.length === 3 && w[1] === "oh") return [h, WORD_N.indexOf(w[2])];
  const [t, o] = w[1].split("-");
  expect(t in TENS_W, s).toBe(true);
  return [h, TENS_W[t] + (o ? WORD_N.indexOf(o) : 0)];
};

function checkT8(q: Question): boolean | null {
  const opts = [q.answer, ...q.wrong.map((w) => w.option)], p = q.pic as CountPic | undefined, Q = q.question;
  const exactlyOne = (ok: (o: string) => boolean) => { expect(opts.filter(ok), Q).toEqual([q.answer]); return true; };
  const is = (n: number) => exactlyOne((o) => N(o) === n);
  const isAmt = (n: number) => exactlyOne((o) => amt(o) === n);
  const isTime = (t: [number, number]) => exactlyOne((o) => o === tm(...t));
  const sameT = (a: [number, number], b: [number, number]) => a[0] === b[0] && a[1] === b[1];
  /** Picture answers: the right label's clock shows the time, no other clock does. */
  const picsShow = (t: [number, number]) => { const op = q.optionPics as Record<string, CountPic> | undefined; if (!op) throw new Error("no picture answers"); expect(Object.keys(op).sort()).toEqual([...opts].sort()); return exactlyOne((o) => { const c = op[o]; return c.kind === "digital" ? sameT([c.h, c.m], t) : c.kind === "clock" && Math.abs(c.hour - (t[0] + t[1] / 60)) < 1e-9 && c.minute === t[1]; }); };
  const M8 = String.raw`(\$\d+|\d+¢)`, A = (s: string) => amt(s);
  let m: RegExpExecArray | null;

  // ---- 8-1 coins ----
  if ((m = /^Which coin is worth (\d+)¢ (more|less) than (a .+)\?$/.exec(Q))) return exactlyOne((o) => gv(o) === gv(m![3]) + (m![2] === "more" ? 1 : -1) * N(m![1]));
  if ((m = /^Which coin is worth the same as (.+)\?$/.exec(Q))) return exactlyOne((o) => gv(o) === gv(m![1]));
  if ((m = /^Which three coins together are worth (\d+)¢\?$/.exec(Q))) { expect(waysOf(3, N(m[1]), COINS8)).toBe(1); return exactlyOne((o) => groupOf(o).n === 3 && gv(o) === N(m![1])); }
  if ((m = /^Which is worth more, (.+?) or (.+), and by how much\?$/.exec(Q))) { const [a, b] = [gv(m[1]), gv(m[2])]; return exactlyOne((o) => o === (a === b ? "They are worth the same" : `${a > b ? m![1] : m![2]}, by ${Math.abs(a - b)}¢`)); }
  if ((m = /^(\w+) has (\d+) coins worth (\d+)¢ in all\. None of them is a penny\. Which coins does \1 have\?$/.exec(Q))) { const [k, v] = [N(m[2]), N(m[3])]; expect(waysOf(k, v, [50, 25, 10, 5])).toBe(1); return exactlyOne((o) => groupOf(o).n === k && gv(o) === v && !/penn/.test(o)); }
  if ((m = /^(\w+) has (\d+) coins: (.+), and one more coin\. They make (\d+)¢ in all\. Which coin is the last one\?$/.exec(Q))) { expect(groupOf(m[3]).n + 1).toBe(N(m[2])); return exactlyOne((o) => gv(o) === N(m![4]) - gv(m![3])); }
  if (Q === "What is the total value of these coins?") return isAmt(picValue(p));
  if ((m = /^Count on from the biggest (coin|bill): (.+), ___\. What comes next\?$/.exec(Q))) {
    const l = picItems(p), said = m[2].split(", ").map(A), run = l.map((_, i) => sum(l.slice(0, i + 1)));
    expect(l.every((x, i) => !i || x <= l[i - 1]), "biggest first").toBe(true);
    expect(said).toEqual(run.slice(0, said.length));
    return isAmt(run[said.length]);
  }
  if (Q === "Which group of coins makes exactly $1?") return exactlyOne((o) => gv(o) === 100);
  if ((m = /^(\w+) counts these coins: (.+)\. What did \1 do wrong\?$/.exec(Q))) {
    const l = picItems(p), said = m[2].split(", ").map(A).join(), run = (x: number[]) => x.map((_, i) => sum(x.slice(0, i + 1))).join();
    expect(said).not.toBe(run(l));
    return exactlyOne((o) => {
      const c = new RegExp(`^${m![1]} counted each (\\w+(?: dollar)?) as (\\d+)¢$`).exec(o);
      if (c) return run(l.map((x) => (x === COIN_V[c[1]] ? N(c[2]) : x))) === said;
      expect(o).toBe(`${m![1]} skipped one coin`);
      return l.some((_, i) => run([...l.slice(0, i), ...l.slice(i + 1)]) === said);
    });
  }

  // ---- 8-2 and 8-4: equations and stories with money ----
  if (/[¢$]/.test(Q) && /^[\d¢$ +−=_]+$/.test(Q)) { const eq = Q.replace(/[¢$]/g, ""); expect(eq).toContain("___"); return exactlyOne((o) => holds(fill(eq, amt(o)))); }
  const money = new RegExp(`^(\\w+) spends ${M8} on .+\\. Now \\1 has ${M8} left\\. How much money did \\1 have before\\?$`).exec(Q);
  if (money) return isAmt(A(money[2]) + A(money[3]));
  const S8: [RegExp, (x: number[]) => number][] = [
    [new RegExp(`^An? (\\w+) costs ${M8}\\. An? (\\w+) costs ${M8} less than the \\1\\. How much does the \\3 cost\\?$`), (x) => x[0] - x[1]],
    [new RegExp(`^At the school fair, (\\w+) buys .+ for ${M8}, .+ for ${M8} and .+ for ${M8}\\. How much does \\1 spend in all\\?$`), (x) => x[0] + x[1] + x[2]],
    [new RegExp(`^(\\w+) has ${M8}\\. Grandpa gives \\1 some money\\. Now \\1 has ${M8}\\. How much money did Grandpa give\\?$`), (x) => x[1] - x[0]],
    [new RegExp(`^(\\w+) has ${M8}\\. \\1 buys an? .+ for ${M8} and an? .+ for ${M8}\\. How much money does \\1 have left\\?$`), (x) => x[0] - x[1] - x[2]],
    [new RegExp(`^An? (\\w+) costs ${M8}\\. An? (\\w+) costs ${M8} more than the \\1\\. How much do the \\1 and the \\3 cost together\\?$`), (x) => 2 * x[0] + x[1]],
    [new RegExp(`^An? (\\w+) costs ${M8}\\. An? (\\w+) costs ${M8}\\. How much more does the \\1 cost than the \\3\\?$`), (x) => x[0] - x[1]],
    [new RegExp(`^(\\w+) saves ${M8} in \\w+ and ${M8} in \\w+\\. How much does \\1 save in all\\?$`), (x) => x[0] + x[1]],
    [new RegExp(`^(\\w+) had some money\\. \\1 spent ${M8} on .+\\. Now \\1 has ${M8}\\. How much money did \\1 have at first\\?$`), (x) => x[0] + x[1]],
    [new RegExp(`^(\\w+) has ${M8}\\. A tent costs ${M8}\\. Grandma gives \\1 ${M8}\\. How much more money does \\1 need for the tent\\?$`), (x) => x[1] - x[0] - x[2]],
  ];
  for (const [re, f] of S8) if ((m = re.exec(Q))) { const x = m.slice(1).filter((s) => /^\$\d+$|^\d+¢$/.test(s)).map(A), r = f(x); expect(r).toBeGreaterThan(0); return isAmt(r); }

  // ---- trading coins and bills ----
  if ((m = /^How many (nickels|dimes|quarters|pennies|half dollars|\$\d+ bills) (?:can you trade for|make) (.+)\?$/.exec(Q))) {
    const v = /^\$\d+$/.test(m[2]) ? (m[1].startsWith("$") ? N(m[2].slice(1)) : 100 * N(m[2].slice(1))) : gv(m[2]), u = unitOf(m[1]);
    expect(v % u).toBe(0); return is(v / u);
  }
  if ((m = /^(\w+) trades (.+) for (.+) and some (pennies|nickels|dimes|\$\d+ bills)\. How many \4 does \1 get\?$/.exec(Q))) { const r = (gv(m[2]) - gv(m[3])) / unitOf(m[4]); expect(Number.isInteger(r) && r > 0).toBe(true); return is(r); }
  if ((m = /^(\w+) trades (.+) for (\$\d+ bills)\. How many \3 does \1 get\?$/.exec(Q))) return is(gv(m[2]) / unitOf(m[3]));
  if ((m = /^(\w+) trades (.+) for the fewest (coins|bills) possible\. Which \3 does \1 get\?$/.exec(Q))) { const v = gv(m[2]), u = m[3] === "coins" ? COINS8 : BILLS8; return exactlyOne((o) => gv(o) === v && groupOf(o).n === fewestOf(v, u)); }

  // ---- change ----
  if ((m = new RegExp(`^An? (\\w+) costs ${M8}(?: and an? (\\w+) costs ${M8})?\\. (\\w+) pays (?:for both )?with (.+?)\\.(.*)$`).exec(Q))) {
    const cents = m[2].endsWith("¢"), cost = A(m[2]) + (m[4] ? A(m[4]) : 0), paidW = m[6], paid = cents && /\$/.test(paidW) ? 100 * gv(paidW) : gv(paidW), r = paid - cost, rest = m[7].trim();
    expect(r).toBeGreaterThan(0);
    if (rest === `How much change does ${m[5]} get?`) return isAmt(r);
    if ((m = /^The clerk counts up: (.+)\. How much change does \w+ get\?$/.exec(rest))) { const l = m[1].split(", ").map(A); expect([l[0], l[l.length - 1]]).toEqual([cost, paid]); return isAmt(r); }
    if (/^(?:The clerk gives the change with the fewest coins|The change comes in the fewest bills)\. Which (?:coins|bills) does \w+ get\?$/.test(rest)) return exactlyOne((o) => gv(o) === r && groupOf(o).n === fewestOf(r, cents ? COINS8 : BILLS8));
    if ((m = /^The clerk gives \w+ (.+)\. Is the change right\?$/.exec(rest))) { const g = gv(m[1]); return exactlyOne((o) => o === (g === r ? "Yes, it is right" : `No, it should be ${r}¢`)); }
    throw new Error(`a change question this test does not know: ${Q}`);
  }

  // ---- bills ----
  if (Q === "How much money do the bills show?") return isAmt(picValue(p));
  if ((m = /^(\w+) has (\d+) \$10 bills and (\d+) \$1 bills\. How much money does \1 have\?$/.exec(Q))) return isAmt(10 * N(m[2]) + N(m[3]));
  if (Q === "The bills show some money. How many more dollars make $100?") return isAmt(100 - picValue(p));
  if ((m = /^Which bills make \$(\d+) with the fewest bills\?$/.exec(Q))) { const v = N(m[1]); return exactlyOne((o) => gv(o) === v && groupOf(o).n === fewestOf(v, BILLS8)); }

  // ---- 8-5: the same amount, enough money ----
  if ((m = /^Which group is worth the same as (.+)\?$/.exec(Q))) { const v = m[1] === "these coins" ? picValue(p) : gv(m[1]); return exactlyOne((o) => gv(o) === v); }
  if ((m = /^(.+) and ___ (\w+) are worth (\d+)¢\. How many \2\?$/.exec(Q))) return is((N(m[3]) - gv(m[1])) / unitOf(m[2]));
  if ((m = /^(\w+) has (.+)\. (\w+) has (.+)\. Do they have the same amount\?$/.exec(Q))) { const [a, b] = [gv(m[2]), gv(m[4])]; return exactlyOne((o) => o === (a === b ? `Yes, both have ${a}¢` : `No, ${a > b ? m![1] : m![3]} has ${Math.abs(a - b)}¢ more`)); }
  if ((m = /^Which group is NOT worth (\d+)¢\?$/.exec(Q))) return exactlyOne((o) => gv(o) !== N(m![1]));
  if ((m = /^Group A: (.+)\. Group B: (.+)\. Group C: (.+)\. Group D: (.+)\. Which two groups are worth the same\?$/.exec(Q))) {
    const v: Record<string, number> = { A: gv(m[1]), B: gv(m[2]), C: gv(m[3]), D: gv(m[4]) };
    return exactlyOne((o) => { const [x, y] = o.split(" and "); return v[x] === v[y]; });
  }
  if ((m = /^Can you buy an? \w+ for (\d+)¢ and an? \w+ for (\d+)¢ with these coins\?$/.exec(Q))) return exactlyOne((o) => o === enoughSays(picValue(p), N(m![1]) + N(m![2])));
  if ((m = /^(\w+) has (.+)\. \1 wants an? .+ for (\d+)¢ and an? .+ for (\d+)¢\. Does \1 have enough money\?$/.exec(Q))) return exactlyOne((o) => o === enoughSays(gv(m![2]), N(m![3]) + N(m![4])));
  if ((m = /^Stickers cost (\d+)¢ each\. How many stickers can you buy with these coins\?$/.exec(Q))) return is(Math.floor(picValue(p) / N(m[1])));
  if ((m = /^An? (\w+) costs (\d+)¢, an? (\w+) (\d+)¢, an? (\w+) (\d+)¢ and an? (\w+) (\d+)¢\. Which two can you buy together with these coins\?$/.exec(Q))) {
    const price: Record<string, number> = { [m[1]]: N(m[2]), [m[3]]: N(m[4]), [m[5]]: N(m[6]), [m[7]]: N(m[8])}, have = picValue(p);
    return exactlyOne((o) => { const t = /^the (\w+) and the (\w+)$/.exec(o)!; return price[t[1]] + price[t[2]] <= have; });
  }
  if ((m = /^You buy a pen for (\d+)¢ with these coins\. Is there enough left for an eraser for (\d+)¢\?$/.exec(Q))) return exactlyOne((o) => o === enoughSays(picValue(p) - N(m![1]), N(m![2])));
  if ((m = /^(\w+) has (.+)\. A book costs (\d+)¢\. \1 finds (.+) more\. Does \1 have enough money now\?$/.exec(Q))) return exactlyOne((o) => o === enoughSays(gv(m![2]) + gv(m![4]), N(m![3])));

  // ---- 8-6 and 8-7: clocks and time words ----
  if (Q === "Which digital clock shows the time on this clock?" || Q === "Which clock matches the digital clock?") { const t = clockOf(p); picsShow(t); return exactlyOne((o) => o === tm(...t)); }
  if (Q === "What time does the clock show?") return isTime(clockOf(p));
  if ((m = /^The long hand points to the (\d+)\. The short hand is between the (\d+) and the (\d+)\. What time is it\?$/.exec(Q))) { expect(N(m[3])).toBe((N(m[2]) % 12) + 1); return isTime([N(m[2]), (5 * N(m[1])) % 60]); }
  if ((m = /^(\w+) says the clock shows (\d+:\d\d)\. What is the right time\?$/.exec(Q))) { const t = clockOf(p); expect(m[2]).not.toBe(tm(...t)); return isTime(t); }
  if (/^Which words tell the time on the (?:digital clock|clock)\?$/.test(Q)) { const t = clockOf(p); return exactlyOne((o) => sameT(saidTime(o), t)); }
  if ((m = /^Which (digital clock|clock) shows (.+)\?$/.exec(Q))) { const t = saidTime(m[2]); picsShow(t); return isTime(t); }
  if ((m = /^What time is (.+)\?$/.exec(Q))) return isTime(saidTime(m[1]));
  if ((m = /^It is (.+)\. What time (will it be in|was it) (half an hour|a quarter of an hour)( ago)?\?$/.exec(Q))) {
    const d = (m[3] === "half an hour" ? 30 : 15) * (m[2] === "was it" ? -1 : 1), t = later(saidTime(m[1]), d + 720);
    return exactlyOne((o) => sameT(saidTime(o), t));
  }
  if ((m = /^(\w+) says (\d+:\d\d) is (.+)\. Is \1 right\?$/.exec(Q))) {
    const t = hm(m[2]), ok = sameT(saidTime(m[3]), t);
    return exactlyOne((o) => (ok ? o === `Yes, ${m![1]} is right` : o.startsWith("No, it is ") && sameT(saidTime(o.slice(10)), t)));
  }
  const D = String.raw`((?:\d+ hours? ?)?(?:\d+ minutes)?)`;
  if ((m = new RegExp(`^(\\w+) starts .+ at (\\d+:\\d\\d)\\. \\1 .+ for ${D}\\. What time does \\1 finish\\?$`).exec(Q))) return isTime(later(hm(m[2]), durOf(m[3])));
  if ((m = new RegExp(`^The clock shows when (\\w+) starts .+\\. \\1 .+ for ${D}\\. What time does \\1 finish\\?$`).exec(Q))) return isTime(later(clockOf(p), durOf(m[2])));
  if ((m = /^(\w+) starts at (\d+:\d\d)\. \1 walks the dog for (\d+) minutes, then reads for (\d+) minutes\. What time does \1 finish\?$/.exec(Q))) return isTime(later(hm(m[2]), N(m[3]) + N(m[4])));
  if ((m = /^(\w+) starts (.+) at (\d+:\d\d) and finishes at (\d+:\d\d)\. How long does \1 spend on \2\?$/.exec(Q))) { const d = between(hm(m[3]), hm(m[4])); return exactlyOne((o) => durOf(o) === d); }
  if ((m = /^The clock shows when (\w+) starts (.+)\. \1 finishes at (\d+:\d\d)\. How long does \1 spend on \2\?$/.exec(Q))) { const d = between(clockOf(p), hm(m[3])); return exactlyOne((o) => durOf(o) === d); }

  // ---- 8-8: a.m. and p.m. ----
  const EV: Record<string, [number, number]> = { "eats breakfast": [390, 510], "walks to school": [450, 510], "eats dinner": [1050, 1140], "goes to bed": [1170, 1260], "walks home from school": [900, 960], "watches the sunrise": [330, 400] };
  if ((m = /^(\w+) (.+)\. Which time is it most likely\?$/.exec(Q))) { const [lo, hi] = EV[m[2]]; return exactlyOne((o) => apOf(o) >= lo && apOf(o) <= hi); }
  const part = (t: number) => (t < 360 || t >= 1260 ? "at night" : t < 720 ? "in the morning" : t < 1020 ? "in the afternoon" : "in the evening");
  if ((m = /^Which time is (in the morning|in the afternoon|in the evening)\?$/.exec(Q))) return exactlyOne((o) => part(apOf(o)) === m![1]);
  if (Q === "Which time comes first in the day?") { const first = Math.min(...opts.map(apOf)); return exactlyOne((o) => apOf(o) === first); }
  if (Q === "Which list goes from the earliest to the latest?") return exactlyOne((o) => { const l = o.split(", ").map(apOf); return l.every((x, i) => !i || x > l[i - 1]); });
  if ((m = /^It is (\d+:\d\d [ap]\.m\.) What time will it be in (\d+) minutes\?$/.exec(Q))) { const t = apOf(m[1]) + N(m[2]); return exactlyOne((o) => apOf(o) === t % 1440); }
  if ((m = /^What time was it (\d+) hours before (\d+:\d\d [ap]\.m\.)\?$/.exec(Q))) { const t = apOf(m[2]) - 60 * N(m[1]); expect(t).toBeGreaterThanOrEqual(0); return exactlyOne((o) => apOf(o) === t); }
  if ((m = /^(.+) starts at (\d+:\d\d [ap]\.m\.) and ends at (\d+:\d\d [ap]\.m\.) How long is it\?$/.exec(Q))) { const d = apOf(m[3]) - apOf(m[2]); expect(d).toBeGreaterThan(0); return exactlyOne((o) => durOf(o) === d); }
  if ((m = /^(\w+) leaves home at (\d+:\d\d [ap]\.m\.) \1 walks to the park in (\d+) minutes and plays there until (\d+:\d\d [ap]\.m\.) How long does \1 play\?$/.exec(Q))) { const d = apOf(m[4]) - apOf(m[2]) - N(m[3]); expect(d).toBeGreaterThan(0); return exactlyOne((o) => durOf(o) === d); }
  return null;
}

// ---- Topic 9 (numbers to 1,000): every answer worked out again from the words, the numbers and the picture ----
const UNIT9: Record<string, number> = { hundred: 100, hundreds: 100, ten: 10, tens: 10, one: 1, ones: 1, flat: 100, flats: 100, rod: 10, rods: 10, cube: 1, cubes: 1, fives: 5 };
/** The value of "3 hundreds, 12 tens and 4 ones", "1 flat, 2 rods and 3 cubes", "300 + 40 + 5" or "47". */
const val9 = (s: string) => { let v = 0; for (const m of s.matchAll(/(\d+)(?: (hundreds?|tens?|ones?|flats?|rods?|cubes?|fives))?/g)) v += N(m[1]) * (m[2] ? UNIT9[m[2]] : 1); return v; };
const ONES9 = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen"];
const TENS9 = ["", "", "twenty", "thirty", "forty", "fifty", "sixty", "seventy", "eighty", "ninety"];
/** Number words to 1,000, strictly ("seventy hundred" is no number: NaN). */
function words9(s: string): number {
  if (s === "one thousand") return 1000;
  const small = (w: string): number => { if (!w) return 0; const i = ONES9.indexOf(w); if (i > 0) return i; const j = TENS9.indexOf(w); if (j >= 2) return 10 * j; const m = /^(\w+)-(\w+)$/.exec(w); if (m && TENS9.indexOf(m[1]) >= 2 && ONES9.indexOf(m[2]) >= 1 && ONES9.indexOf(m[2]) <= 9) return 10 * TENS9.indexOf(m[1]) + ONES9.indexOf(m[2]); return NaN; };
  const m = /^(\w+) hundred(?: (.+))?$/.exec(s);
  if (!m) return small(s);
  const h = ONES9.indexOf(m[1]);
  return h >= 1 && h <= 9 ? 100 * h + small(m[2] ?? "") : NaN;
}
const PL9: Record<string, number> = { hundreds: 0, tens: 1, ones: 2 };
const dig9 = (n: number | string, place: string) => N(String(n)[PL9[place]]);
const placeOf9 = (p: CountPic | undefined) => { if (p?.kind !== "place") throw new Error("no blocks"); return 100 * p.h + 10 * p.t + p.o; };
/** What "___ tens" stands for in "588 = 3 hundreds + ___ tens + 8 ones": the whole less the other parts, in that unit. */
const blank9 = (whole: number, parts: string) => { const u = /___(?: (\w+))?/.exec(parts)!, U = u[1] ? UNIT9[u[1]] : 1, rest = whole - val9(parts.replace(/___(?: \w+)?/, "")); expect(rest % U, parts).toBe(0); return rest / U; };
const RULE9: Record<string, number> = { "Count by fives": 5, "Count by tens": 10, "Count by hundreds": 100, "Count back by fives": -5, "Count back by tens": -10, "Count back by hundreds": -100 };
const STEP9: Record<string, number> = { ones: 1, fives: 5, tens: 10, hundreds: 100 };
const cmp9 = (o: string) => { const m = /^(\d+) ([<>=]) (\d+)$/.exec(o)!; const [a, b] = [N(m[1]), N(m[3])]; return m[2] === ">" ? a > b : m[2] === "<" ? a < b : a === b; };

function checkT9(q: Question): boolean | null {
  const opts = [q.answer, ...q.wrong.map((w) => w.option)], p = q.pic as CountPic | undefined, Q = q.question;
  const exactlyOne = (ok: (o: string) => boolean) => { expect(opts.filter(ok), Q).toEqual([q.answer]); return true; };
  const is = (n: number) => { expect(Number.isInteger(n) && n >= 0 && n <= 1000, `${Q}: ${n}`).toBe(true); return exactlyOne((o) => N(o) === n); };
  let m: RegExpExecArray | null;
  // 9-1 trading and counting on
  if ((m = /^([^=_]+) = ___ (hundreds|tens|ones)$/.exec(Q))) { const v = val9(m[1]); expect(v % UNIT9[m[2]]).toBe(0); return is(v / UNIT9[m[2]]); }
  if ((m = /^Which is the same as (\d+) tens\?$/.exec(Q))) return exactlyOne((o) => val9(o) === 10 * N(m![1]));
  if ((m = /^Count (back )?by (ones|fives|tens|hundreds): ([\d, _]+)$/.exec(Q))) {
    const s = (m[1] ? -1 : 1) * STEP9[m[2]], l = m[3].split(", "), k = l.indexOf("___"), first = l.findIndex((x) => x !== "___"), a = N(l[first]) - first * s;
    expect(l.filter((x) => x === "___").length).toBe(1);
    l.forEach((x, i) => { if (x !== "___") expect(N(x), Q).toBe(a + i * s); });
    return is(a + k * s);
  }
  if ((m = /^Start at (\d+)\. Count forward (.+), then (.+)\. Where do you stop\?$/.exec(Q))) return is(N(m[1]) + val9(m[2]) + val9(m[3]));
  if ((m = /^Start at (\d+)\. Count back (.+), then forward (.+)\. Where do you stop\?$/.exec(Q))) return is(N(m[1]) - val9(m[2]) + val9(m[3]));
  if ((m = /^Start at (\d+)\. Count forward by tens to (\d+)\. How many tens do you count\?$/.exec(Q))) { expect((N(m[2]) - N(m[1])) % 10).toBe(0); return is((N(m[2]) - N(m[1])) / 10); }
  if ((m = /^Start at (\d+)\. Count forward (\d+) more\. Where do you stop\?$/.exec(Q))) return is(N(m[1]) + N(m[2]));
  // 9-2 blocks and digits
  if (Q === "Which number do these blocks show?" || Q === "Count the blocks. Which number do they show?") return is(placeOf9(p));
  if ((m = /^Which blocks make (\d+)\?$/.exec(Q))) { const op = q.optionPics as Record<string, CountPic>; for (const o of opts) expect(val9(o), o).toBe(placeOf9(op[o])); return exactlyOne((o) => placeOf9(op[o]) === N(m![1])); }
  if ((m = /^Add (.+) to these blocks\. Which number do they show now\?$/.exec(Q))) return is(placeOf9(p) + val9(m[1]));
  if ((m = /^How many more rods do the blocks need to show (\d+)\?$/.exec(Q))) { const d = N(m[1]) - placeOf9(p); expect(d % 10).toBe(0); return is(d / 10); }
  if ((m = /^(\w+) shows (\d+) with only (.+) and (.+)\. How many rods does \1 need\?$/.exec(Q))) { const d = N(m[2]) - val9(m[3]) - val9(m[4]); expect(d % 10).toBe(0); return is(d / 10); }
  if ((m = /^In (\d+), which digit is in the (\w+) place\?$/.exec(Q))) return is(dig9(m[1], m[2]));
  if ((m = /^(\w+) writes a number with (.+)\. Which number is it\?$/.exec(Q))) { const c = [...m[2].matchAll(/(\d) in the (\w+) place/g)]; expect(c.length).toBe(3); return is(c.reduce((v, x) => v + N(x[1]) * [100, 10, 1][PL9[x[2]]], 0)); }
  if ((m = /^Which number has (an? \d (?:in the \w+ place|worth \d+)) and (an? \d (?:in the \w+ place|worth \d+))\?$/.exec(Q))) {
    const clue = (c: string) => { const x = /^an? (\d) (?:in the (\w+) place|worth (\d+))$/.exec(c)!; expect(x[0].startsWith(x[1] === "8" ? "an " : "a ")).toBe(true); return (o: string) => (x[2] ? dig9(o, x[2]) === N(x[1]) : [0, 1, 2].some((i) => N(o[i]) === N(x[1]) && N(x[1]) * [100, 10, 1][i] === N(x[3]))); };
    const [c1, c2] = [clue(m[1]), clue(m[2])];
    return exactlyOne((o) => c1(o) && c2(o));
  }
  if ((m = /^Change the (\w+) digit of (\d+) to (\d)\. Which number do you get\?$/.exec(Q))) { const d = m[2].split(""); d[PL9[m[1]]] = m[3]; return is(N(d.join(""))); }
  if ((m = /^I am a 3-digit number\. My hundreds digit is (\d)\. (.+) What number am I\?$/.exec(Q))) {
    const h = N(m[1]), d: Record<string, number> = { hundreds: h };
    for (const x of m[2].matchAll(/My (\w+) digit is (?:(\d+) more than my hundreds digit|(0))\./g)) d[x[1]] = x[3] ? 0 : h + N(x[2]);
    expect(Object.keys(d).sort()).toEqual(["hundreds", "ones", "tens"]);
    return is(100 * h + 10 * d.tens + d.ones);
  }
  if ((m = /^Use the cards (\d), (\d), (\d) and (\d) to make the (greatest|least) 3-digit number\. Which digit is in the (\w+) place\?$/.exec(Q))) {
    const cs = [1, 2, 3, 4].map((i) => N(m![i])).sort((x, y) => (m![5] === "greatest" ? y - x : x - y)).slice(0, 3);
    expect(new Set(opts).size).toBe(4);
    return is(cs[PL9[m[6]]]);
  }
  // 9-3 values; to and from a number
  if ((m = /^Which digit in (\d+) has the greatest value\?$/.exec(Q))) return exactlyOne((o) => o === `The ${m![1][0]}`);
  if ((m = /^(\d+) is the value of which digit in (\d+)\?$/.exec(Q))) { const v = N(m[1]); return exactlyOne((o) => [0, 1, 2].some((i) => m![2][i] === o && N(o) * [100, 10, 1][i] === v)); }
  if ((m = /^What is the total value of the two (\d)s in (\d+)\?$/.exec(Q))) { const at = [0, 1, 2].filter((i) => m![2][i] === m![1]); expect(at.length).toBe(2); return is(at.reduce((v, i) => v + N(m![1]) * [100, 10, 1][i], 0)); }
  if ((m = /^How much more is the (\d) in (\d+) worth than the \1 in (\d+)\?$/.exec(Q))) {
    const w = (n: string) => { const at = [0, 1, 2].filter((i) => n[i] === m![1]); expect(at.length).toBe(1); return N(m![1]) * [100, 10, 1][at[0]]; };
    return is(w(m[2]) - w(m[3]));
  }
  if ((m = /^In (\d+), how much more is the first (\d) worth than the last \2\?$/.exec(Q))) { const at = [0, 1, 2].filter((i) => m![1][i] === m![2]); expect(at.length).toBe(2); return is(N(m[2]) * ([100, 10, 1][at[0]] - [100, 10, 1][at[1]])); }
  if ((m = /^(.+) make which number\?$/.exec(Q))) return is(val9(m[1]));
  if ((m = /^(\d+) = (.*___.*)$/.exec(Q))) return is(blank9(N(m[1]), m[2]));
  if ((m = /^(.*___.*) = (\d+)$/.exec(Q))) return is(blank9(N(m[2]), m[1]));
  if ((m = /^([^_]+) = ___$/.exec(Q))) return is(val9(m[1]));
  // 9-4 expanded form and words
  if ((m = /^Which is NOT equal to (\d+)\?$/.exec(Q))) return exactlyOne((o) => val9(o) !== N(m![1]));
  if ((m = /^Which is the same as (\d+)\?$/.exec(Q))) return exactlyOne((o) => val9(o) === N(m![1]));
  if ((m = /^A book has ([a-z -]+) pages\. How many pages is that\?$/.exec(Q)) || (m = /^\w+ counts ([a-z -]+) beads\. How many beads is that\?$/.exec(Q))) return is(words9(m[1]));
  if ((m = /^(\w+) writes ([a-z -]+) as (\d+)\. What should \1 write\?$/.exec(Q))) { expect(N(m[3])).not.toBe(words9(m[2])); return is(words9(m[2])); }
  if ((m = /^How many zeros does ([a-z -]+) have when you write it with digits\?$/.exec(Q))) return is(String(words9(m[1])).split("").filter((d) => d === "0").length);
  if ((m = /^Which number is (ten|one hundred) more than ([a-z -]+)\?$/.exec(Q))) return is(words9(m[2]) + (m[1] === "ten" ? 10 : 100));
  if ((m = /^\w+ writes ([a-z -]+) with digits\. Which digit is in the (\w+) place\?$/.exec(Q))) return is(dig9(words9(m[1]), m[2]));
  if ((m = /^Which word is missing\? (\d+) is ___ hundred(.*)\.$/.exec(Q))) return exactlyOne((o) => words9(`${o} hundred${m![2]}`) === N(m![1]));
  if ((m = /^\w+ writes (\d+) in words\. Which words are right\?$/.exec(Q))) return exactlyOne((o) => words9(o) === N(m![1]));
  if ((m = /^Which words are missing\? (\d+) is (\w+) hundred ___\.$/.exec(Q))) return exactlyOne((o) => words9(`${m![2]} hundred ${o}`) === N(m![1]));
  if ((m = /^Which words name the number (\d+) more than (\d+)\?$/.exec(Q))) return exactlyOne((o) => words9(o) === N(m![1]) + N(m![2]));
  if ((m = /^Which words name ([\d +]+)\?$/.exec(Q))) return exactlyOne((o) => words9(o) === val9(m![1]));
  if (Q === "Which number name has a mistake?") return exactlyOne((o) => { const [d, w] = o.split(" is "); return words9(w) !== N(d); });
  // 9-5 regrouping
  if ((m = /^(\d+) is (.+)\. It is also (.+)\.$/.exec(Q))) { expect(val9(m[2])).toBe(N(m[1])); return is(blank9(N(m[1]), m[3])); }
  if ((m = /^Which is (another|NOT a) way to make (\d+)\?$/.exec(Q))) { for (const o of opts) expect(/^\d+ hundreds?, \d+ tens? and \d+ ones?$/.test(o), o).toBe(true); return exactlyOne((o) => (val9(o) === N(m![2])) === (m![1] === "another")); }
  if (Q === "Trade 10 rods for 1 flat. How many flats, rods and cubes are there then?") {
    if (p?.kind !== "place") throw new Error("no blocks");
    return exactlyOne((o) => { const x = /^(\d+) flats?, (\d+) rods? and (\d+) cubes?$/.exec(o)!; return N(x[1]) === p.h + 1 && N(x[2]) === p.t - 10 && N(x[3]) === p.o; });
  }
  // 9-6 counting on
  if ((m = /^Which number comes right after (\d+)\?$/.exec(Q))) return is(N(m[1]) + 1);
  if ((m = /^Which numbers are missing\? (\d+), ___, ___, (\d+)$/.exec(Q))) { const a = N(m[1]); expect(N(m[2])).toBe(a + 3); return exactlyOne((o) => o === `${a + 1} and ${a + 2}`); }
  if ((m = /^Count by tens: ([\d, ]+)\. Which digit changes each time\?$/.exec(Q))) { const l = m[1].split(", ").map(N); l.forEach((x, i) => { if (i) { expect(x - l[i - 1]).toBe(10); expect(Math.floor(x / 100)).toBe(Math.floor(l[0] / 100)); } }); return exactlyOne((o) => o === "The tens digit"); }
  if ((m = /^What number is (\d+) tens more than (\d+)\?$/.exec(Q))) return is(N(m[2]) + 10 * N(m[1]));
  if (Q === "Which list counts by tens?") return exactlyOne((o) => { const l = o.split(", ").map(N); return l.every((x, i) => !i || x - l[i - 1] === 10); });
  if ((m = /^Count by tens from (\d+) to (\d+)\. Which number do you NOT say\?$/.exec(Q))) { const [a, b] = [N(m[1]), N(m[2])]; return exactlyOne((o) => !(N(o) > a && N(o) <= b && (N(o) - a) % 10 === 0)); }
  // 9-7 number lines, rules, skip-counting
  if ((m = /^The number line counts by (fives|tens|hundreds)\. Which number goes in the box\?$/.exec(Q)) || Q === "The ticks count by the same number. Which number goes in the box?") {
    if (p?.kind !== "line" || !p.by) throw new Error("no number line");
    if (m) expect(p.by).toBe(STEP9[m[1]]); else expect(p.labels.length).toBeGreaterThanOrEqual(2);
    for (const x of [...p.labels, p.box]) expect((x - p.from) % p.by).toBe(0);
    expect(p.box > p.from - 1 && p.box <= p.to && !p.labels.includes(p.box)).toBe(true);
    return is(p.box);
  }
  if ((m = /^What is the rule\? ([\d, ]+)$/.exec(Q))) { const l = m[1].split(", ").map(N), d = l[1] - l[0]; l.forEach((x, i) => { if (i) expect(x - l[i - 1]).toBe(d); }); return exactlyOne((o) => RULE9[o] === d); }
  if ((m = /^Start at (\d) and count by (fives|tens)\. Which number do you say\?$/.exec(Q))) { const [s, st] = [N(m[1]), STEP9[m[2]]]; return exactlyOne((o) => N(o) >= s && (N(o) - s) % st === 0); }
  // 9-8, 9-9 comparing and ordering
  if (Q === "Which comparison is true?") return exactlyOne(cmp9);
  if ((m = /^Which number is (greater|less) than (\d+)\?$/.exec(Q))) return exactlyOne((o) => (m![1] === "greater" ? N(o) > N(m![2]) : N(o) < N(m![2])));
  if ((m = /^Which number is the (greatest|least)\?$/.exec(Q))) { const l = opts.map(N); return exactlyOne((o) => N(o) === (m![1] === "greatest" ? Math.max(...l) : Math.min(...l))); }
  if ((m = /^Which digit makes (\d)___(\d) > (\d+) true\?$/.exec(Q))) return exactlyOne((o) => N(`${m![1]}${o}${m![2]}`) > N(m![3]));
  if ((m = /^Which number is between (\d+) and (\d+)\?$/.exec(Q))) return exactlyOne((o) => N(o) > N(m![1]) && N(o) < N(m![2]));
  if ((m = /^Which list is in order from (least to greatest|greatest to least)\?$/.exec(Q))) {
    const bagOf = (o: string) => bag(o.split(", ").map(N));
    for (const o of opts) expect(bagOf(o)).toBe(bagOf(q.answer));
    return exactlyOne((o) => { const l = o.split(", ").map(N); return l.every((x, i) => !i || (m![1] === "least to greatest" ? x > l[i - 1] : x < l[i - 1])); });
  }
  if ((m = /^Put ([\d, ]+) in order from least to greatest\. Which number comes second\?$/.exec(Q))) return is(m[1].split(", ").map(N).sort((x, y) => x - y)[1]);
  if ((m = /^These numbers are in order from least to greatest: (\d+), ___, (\d+), (\d+)\. Which number can go in the blank\?$/.exec(Q))) { expect(N(m[2]) < N(m[3])).toBe(true); return exactlyOne((o) => N(o) > N(m![1]) && N(o) < N(m![2])); }
  // 9-10 skip-counting stories
  if ((m = /^(\w+) has (\d+) beads\. \1 adds 10 beads each day for (\d+) days\. How many beads does \1 have then\?$/.exec(Q))) return is(N(m[2]) + 10 * N(m[3]));
  if ((m = /^A library has (\d+) books\. It gets a box of 100 books each week for (\d+) weeks\. How many books does it have then\?$/.exec(Q))) return is(N(m[1]) + 100 * N(m[2]));
  if ((m = /^(\w+) saves 5 stamps each week\. \1 has (\d+) stamps now\. How many stamps will \1 have in (\d+) weeks\?$/.exec(Q))) return is(N(m[2]) + 5 * N(m[3]));
  if ((m = /^A farm has (\d+) apples\. It sells 10 apples each hour for (\d+) hours\. How many apples are left\?$/.exec(Q))) return is(N(m[1]) - 10 * N(m[2]));
  if ((m = /^(\w+) has (\d+) points in a game\. Each round gives 10 more points\. After how many rounds does \1 have (\d+) points\?$/.exec(Q))) { const d = N(m[3]) - N(m[2]); expect(d % 10).toBe(0); return is(d / 10); }
  if ((m = /^(\w+) has (\d+) beads\. \1 gets (\d+) box(?:es)? of 100 beads and (\d+) bags? of 10 beads\. How many beads does \1 have now\?$/.exec(Q))) return is(N(m[2]) + 100 * N(m[3]) + 10 * N(m[4]));
  return null;
}

/** Topic 10: two numbers in blocks, a story's numbers and answer, a column addition. */
const place2Of = (p: CountPic | undefined): [number, number] => { if (p?.kind !== "place2") throw new Error("no blocks to add"); for (const x of [...p.a, ...p.b]) expect(x >= 0 && x <= 9).toBe(true); return [100 * p.a[0] + 10 * p.a[1] + p.a[2], 100 * p.b[0] + 10 * p.b[1] + p.b[2]]; };
const STORY10: [RegExp, (m: RegExpExecArray) => [number[], number]][] = [
  [/^A library has (\d+) books\. It gets (\d+) new books\. How many books does it have now\?/, (m) => [[N(m[1]), N(m[2])], N(m[1]) + N(m[2])]],
  [/^A park has (\d+) trees\. Workers plant (\d+) more trees\. How many trees does the park have now\?/, (m) => [[N(m[1]), N(m[2])], N(m[1]) + N(m[2])]],
  [/^A school has (\d+) girls and (\d+) boys\. How many children are in the school\?/, (m) => [[N(m[1]), N(m[2])], N(m[1]) + N(m[2])]],
  [/^A farm has (\d+) hens and (\d+) ducks\. How many birds are on the farm\?/, (m) => [[N(m[1]), N(m[2])], N(m[1]) + N(m[2])]],
  [/^(\w+) has (\d+) stamps\. (\w+) has (\d+) more stamps than \1\. How many stamps does \3 have\?/, (m) => { expect(m[1]).not.toBe(m[3]); return [[N(m[2]), N(m[4])], N(m[2]) + N(m[4])]; }],
  [/^A shop sells (\d+) kites on Monday, (\d+) on Tuesday and (\d+) on Wednesday\. How many kites does it sell in all\?/, (m) => [[N(m[1]), N(m[2]), N(m[3])], N(m[1]) + N(m[2]) + N(m[3])]],
  [/^(\w+) reads (\d+) pages\. (\w+) reads (\d+) more pages than \1\. How many pages do they read in all\?/, (m) => { expect(m[1]).not.toBe(m[3]); return [[N(m[2]), N(m[4])], 2 * N(m[2]) + N(m[4])]; }],
];
const story10 = (q: string): [number[], number] | null => { for (const [re, f] of STORY10) { const m = re.exec(q); if (m) return f(m); } return null; };
const trades10 = (a: number, b: number) => { const co = (a % 10) + (b % 10) >= 10; return { co, ct: Math.floor(a / 10) % 10 + Math.floor(b / 10) % 10 + (co ? 1 : 0) >= 10 }; };
function checkT10(q: Question): boolean | null {
  const opts = [q.answer, ...q.wrong.map((w) => w.option)], p = q.pic as CountPic | undefined, Q = q.question;
  const exactlyOne = (ok: (o: string) => boolean) => { expect(opts.filter(ok), Q).toEqual([q.answer]); return true; };
  const is = (n: number) => { expect(Number.isInteger(n) && n >= 0 && n <= 1000, `${Q}: ${n}`).toBe(true); return exactlyOne((o) => N(o) === n); };
  const sent = (known: number[], ans: number) => { for (const o of opts) expect(/^\d+( \+ \d+)+ = \d+$/.test(o), o).toBe(true); return exactlyOne((o) => holds(o) && bag(numsIn(o)) === bag([...known, ans])); };
  let m: RegExpExecArray | null;
  // stories, and the sentences that tell them
  if ((m = /^(.+\?) Which addition sentence tells the story\?$/.exec(Q))) { const st = story10(m[1]); expect(st, Q).not.toBeNull(); return sent(st![0], st![1]); }
  const st = story10(Q);
  if (st) { expect(Q, "a whole story").toMatch(/\?$/); return is(st[1]); }
  // open number lines
  if (Q === "Where does the number line end?") { const l = lineOf(p); expect([l.shown, l.ask]).toEqual([false, undefined]); return is(l.end); }
  if (Q === "Which addition does the number line show?") { const l = lineOf(p); expect(l.shown).toBe(true); return exactlyOne((o) => o === `${l.start} + ${sum(l.steps)}`); }
  if (Q === "Which addition sentence matches the number line?") { const l = lineOf(p); expect([l.shown, l.ask]).toEqual([true, undefined]); return sent([l.start, sum(l.steps)], l.end); }
  if (Q === "How big is the jump with the question mark?") { const l = lineOf(p); expect(l.shown && l.ask !== undefined).toBe(true); return is(l.end - l.start - sum(l.steps.filter((_, i) => i !== l.ask))); }
  if (Q === "Which number belongs at the stop with no number?") { if (p?.kind !== "open" || p.hide?.length !== 1) throw new Error("no hidden stop"); return is(p.start + sum(p.steps.slice(0, p.hide[0]))); }
  if ((m = /^(\w+) adds (\d+) to (\d+)\. The first jump goes to the next hundred\. How long is that jump\?$/.exec(Q))) { const l = lineOf(p), a = N(m[3]); expect([l.start, sum(l.steps), l.ask]).toEqual([a, N(m[2]), 0]); return is(100 * (Math.floor(a / 100) + 1) - a); }
  if ((m = /^Add (\d+) to (\d+): jump (\d+) on, then (\d+) back\. Where do you end\?$/.exec(Q))) { const l = lineOf(p); expect(N(m[3]) - N(m[4])).toBe(N(m[1])); expect([l.start, l.steps]).toEqual([N(m[2]), [N(m[3]), -N(m[4])]]); return is(N(m[1]) + N(m[2])); }
  // blocks
  if (Q === "What number do the blocks show in all?") return is(sum(place2Of(p)));
  if (Q === "Which addition sentence matches the blocks?") { const [a, b] = place2Of(p); return sent([a, b], a + b); }
  if (Q === "How many rods are there in all?") { if (p?.kind !== "place2") throw new Error("no blocks"); return is(p.a[1] + p.b[1]); }
  if ((m = /^The cubes make (\d+)\. Trade 10 cubes for 1 rod\. How many cubes are left\?$/.exec(Q))) { if (p?.kind !== "place2") throw new Error("no blocks"); expect(p.a[2] + p.b[2]).toBe(N(m[1])); expect(N(m[1])).toBeGreaterThanOrEqual(10); return is(N(m[1]) - 10); }
  if (Q === "Trade 10 rods for 1 flat. How many flats are there then?") { if (p?.kind !== "place2") throw new Error("no blocks"); expect(p.a[1] + p.b[1] >= 10 && p.a[2] + p.b[2] < 10).toBe(true); return is(p.a[0] + p.b[0] + 1); }
  if ((m = /^Add (\d+) and (\d+) with blocks and make every trade\. Which blocks do you have then\?$/.exec(Q))) {
    const s = N(m[1]) + N(m[2]), cnt = (o: string) => { const x = /^(\d+) flats?, (\d+) rods? and (\d+) cubes?$/.exec(o)!; return [N(x[1]), N(x[2]), N(x[3])]; };
    for (const o of opts) expect(val9(o), o).toBe(s);
    return exactlyOne((o) => cnt(o).every((x) => x <= 9));
  }
  if ((m = /^Which blocks show (\d+) \+ (\d+)\?$/.exec(Q))) { const op = q.optionPics as Record<string, CountPic>; for (const o of opts) expect(val9(o), o).toBe(placeOf9(op[o])); return exactlyOne((o) => placeOf9(op[o]) === N(m![1]) + N(m![2])); }
  if ((m = /^The blocks show (\d+)\. Which blocks do you add to show (\d+)\?$/.exec(Q))) { expect(placeOf9(p)).toBe(N(m[1])); return exactlyOne((o) => val9(o) === N(m![2]) - N(m![1])); }
  if (Q === "Which addition needs no trade?" || Q === "Which addition needs a trade of 10 rods for 1 flat?") {
    const t = (o: string) => { const [a, b] = o.split(" + ").map(N); return trades10(a, b); };
    return exactlyOne((o) => (Q.includes("no trade") ? !t(o).co && !t(o).ct : t(o).ct));
  }
  if ((m = /^Which digit is missing\? (\d+) \+ (\d)___(\d) = (\d+)$/.exec(Q))) { for (const o of opts) expect(/^\d$/.test(o), o).toBe(true); return exactlyOne((o) => N(m![1]) + N(`${m![2]}${o}${m![3]}`) === N(m![4])); }
  // breaking apart, expanded form
  if ((m = /^Add (\d+) to (\d+) in steps: first (\d+), then (\d+), then (\d+)\. Where are you after adding \4\?$/.exec(Q))) { const b = N(m[1]); expect([N(m[3]), N(m[4]), N(m[5])]).toEqual([100 * Math.floor(b / 100), 10 * (Math.floor(b / 10) % 10), b % 10]); return is(N(m[2]) + N(m[3]) + N(m[4])); }
  if ((m = /^Add (\d+) to (\d+): add (\d+), then (\d+), then (\d+)\. Where do you end\?$/.exec(Q))) { const b = N(m[1]); expect([N(m[3]), N(m[4]), N(m[5])]).toEqual([100 * Math.floor(b / 100), 10 * (Math.floor(b / 10) % 10), b % 10]); return is(N(m[2]) + b); }
  if ((m = /^Which way breaks apart (\d+) to add it to (\d+)\?$/.exec(Q))) { for (const o of opts) expect(o.startsWith(`${m[2]} + `) && terms(o).length === 4, o).toBe(true); return exactlyOne((o) => val(o) === N(m![1]) + N(m![2])); }
  if ((m = /^Which is (\d+) \+ (\d+) in expanded form\?$/.exec(Q))) { for (const o of opts) expect(terms(o).length, o).toBe(6); return exactlyOne((o) => val(o) === N(m![1]) + N(m![2])); }
  if ((m = /^(\d+) \+ (\d+) is ([\d +]+)\. What is the sum\?$/.exec(Q))) { expect(val(m[3])).toBe(N(m[1]) + N(m[2])); return is(N(m[1]) + N(m[2])); }
  if ((m = /^Which addition has the sum ([\d +]+)\?$/.exec(Q))) return exactlyOne((o) => val(o) === val(m![1]));
  if ((m = /^Which two numbers add up to (\d+)\?$/.exec(Q))) return exactlyOne((o) => sum(o.split(" and ").map(N)) === N(m![1]));
  // columns
  const colOf10 = () => { if (p?.kind !== "col") throw new Error("no column addition"); expect(p.nums.length === 2 && p.nums.every((x) => x >= 100 && x <= 999) && p.op === undefined).toBe(true); return p; };
  if (Q === "Add the ones, then the tens, then the hundreds. What number goes in the box?") { const c = colOf10(); expect(c.below).toEqual(["?"]); if (c.carry !== undefined) { expect(c.carry).toBe(1); expect(trades10(c.nums[0], c.nums[1]).co).toBe(true); } return is(sum(c.nums)); }
  if ((m = /^The tens make (\d+) tens\. Which number goes in the small box over the hundreds\?$/.exec(Q))) {
    const c = colOf10(), tr = trades10(c.nums[0], c.nums[1]), T = Math.floor(c.nums[0] / 10) % 10 + Math.floor(c.nums[1] / 10) % 10 + (tr.co ? 1 : 0);
    expect([c.carryH, c.below, c.carry, T]).toEqual(["?", [], tr.co ? 1 : undefined, N(m[1])]); expect(T).toBeGreaterThanOrEqual(10);
    return is(Math.floor(T / 10));
  }
  if ((m = /^(\w+) adds in columns and writes (\d+)\. What is the right sum\?$/.exec(Q))) { const c = colOf10(); expect(c.below).toEqual([N(m[2])]); expect(sum(c.nums)).not.toBe(N(m[2])); return is(sum(c.nums)); }
  // equations with one blank (10 and 100, breaking apart, expanded form, complete, balance)
  if ((m = /^(?:Make the next hundred: )?([\d +=]*___[\d +=]*)$/.exec(Q))) {
    const eq = m[1];
    expect(eq.split("___").length).toBe(2); expect(eq.split(" = ").length).toBe(2);
    if (Q.startsWith("Make")) { const r = N(eq.split(" = ")[1].split(" + ")[0]); expect(r % 100).toBe(0); }
    return exactlyOne((o) => /^\d+$/.test(o) && holds(fill(eq, N(o))));
  }
  return null;
}

/** Topic 11: a number in blocks with some crossed out, a story's numbers and answer, a child's slip. */
const reg11 = (a: number, b: number) => { const ten = a % 10 < b % 10; return { ten, hund: (Math.floor(a / 10) % 10) - (ten ? 1 : 0) < Math.floor(b / 10) % 10 }; };
const D11 = (n: number) => [Math.floor(n / 100), Math.floor(n / 10) % 10, n % 10];
const absDig11 = (a: number, b: number) => { const [x, y] = [D11(a), D11(b)]; return 100 * Math.abs(x[0] - y[0]) + 10 * Math.abs(x[1] - y[1]) + Math.abs(x[2] - y[2]); };
/** The blocks of a placeSub picture: the number shown, the number crossed out, the rods left; every crossed-out block is there. */
const subOf = (p: CountPic | undefined) => {
  if (p?.kind !== "placeSub") throw new Error("no blocks to take away from");
  for (const x of [...p.a, ...p.away]) expect(x >= 0 && x <= 9).toBe(true);
  const a = 100 * p.a[0] + 10 * p.a[1] + p.a[2], b = 100 * p.away[0] + 10 * p.away[1] + p.away[2], [bh, bt] = p.brk ?? [false, false], r = reg11(a, b);
  expect([bh, bt], "a block is broken where the subtraction needs it, and only there").toEqual([r.hund, r.ten]);
  const flats = p.a[0] - (bh ? 1 : 0), rods = p.a[1] - (bt && p.a[1] > 0 ? 1 : 0) + (bh ? 10 - (bt && p.a[1] === 0 ? 1 : 0) : 0), cubes = p.a[2] + (bt ? 10 : 0);
  expect(p.away[0] <= flats && p.away[1] <= rods && p.away[2] <= cubes, "enough blocks to cross out").toBe(true);
  return { a, b, rodsLeft: rods - p.away[1] };
};
const STORY11: [RegExp, (m: RegExpExecArray) => [number[], number]][] = [
  [/^A bakery makes (\d+) rolls\. It sells (\d+) rolls\. How many rolls are left\?/, (m) => [[N(m[1]), N(m[2])], N(m[1]) - N(m[2])]],
  [/^A cinema has (\d+) seats\. (\d+) seats are full\. How many seats are empty\?/, (m) => [[N(m[1]), N(m[2])], N(m[1]) - N(m[2])]],
  [/^A bag holds (\d+) marbles\. (\d+) are blue and the rest are green\. How many marbles are green\?/, (m) => [[N(m[1]), N(m[2])], N(m[1]) - N(m[2])]],
  [/^The north field has (\d+) sheep\. The south field has (\d+) sheep\. How many more sheep are in the north field\?/, (m) => [[N(m[1]), N(m[2])], N(m[1]) - N(m[2])]],
  [/^A red train carries (\d+) people\. A blue train carries (\d+) fewer people\. How many people does the blue train carry\?/, (m) => [[N(m[1]), N(m[2])], N(m[1]) - N(m[2])]],
  [/^A truck had (\d+) boxes\. Some boxes were unloaded\. Now (\d+) boxes are on the truck\. How many boxes were unloaded\?/, (m) => [[N(m[1]), N(m[2])], N(m[1]) - N(m[2])]],
  [/^A store has (\d+) cans\. It sells (\d+) cans in the morning and (\d+) cans in the afternoon\. How many cans are left\?/, (m) => [[N(m[1]), N(m[2]), N(m[3])], N(m[1]) - N(m[2]) - N(m[3])]],
];
const story11 = (q: string): [number[], number] | null => { for (const [re, f] of STORY11) { const m = re.exec(q); if (m) return f(m); } return null; };
const SLIPS11: Record<string, (a: number, b: number) => number> = { "Took each smaller digit from the bigger": absDig11, "Forgot the ten that was broken": (a, b) => a - b + 10, "Forgot the hundred that was broken": (a, b) => a - b + 100, "Forgot both broken places": (a, b) => a - b + 110 };
const places11 = (b: number) => [100 * Math.floor(b / 100), 10 * (Math.floor(b / 10) % 10), b % 10];
function checkT11(q: Question): boolean | null {
  const opts = [q.answer, ...q.wrong.map((w) => w.option)], p = q.pic as CountPic | undefined, Q = q.question;
  const exactlyOne = (ok: (o: string) => boolean) => { expect(opts.filter(ok), Q).toEqual([q.answer]); return true; };
  const is = (n: number) => { expect(Number.isInteger(n) && n >= 0 && n <= 1000, `${Q}: ${n}`).toBe(true); return exactlyOne((o) => /^\d+$/.test(o) && N(o) === n); };
  const sent = (known: number[], ans: number) => { for (const o of opts) expect(/^\d+( [+−] \d+)+ = \d+$/.test(o), o).toBe(true); return exactlyOne((o) => !o.includes("+") && holds(o) && bag(numsIn(o)) === bag([...known, ans])); };
  let m: RegExpExecArray | null;
  // stories, and the sentences that tell them
  if ((m = /^(.+\?) Which subtraction sentence tells the story\?$/.exec(Q))) { const st = story11(m[1]); expect(st, Q).not.toBeNull(); return sent(st![0], st![1]); }
  const st = story11(Q);
  if (st) { expect(Q, "a whole story").toMatch(/\?$/); return is(st[1]); }
  if ((m = /^(\d+) − (\d+) = ___$/.exec(Q))) return is(N(m[1]) - N(m[2]));
  // open number lines (jumps back, or counting on)
  const back = () => { const l = lineOf(p); for (const s of l.steps) expect(s).toBeLessThan(0); return l; };
  if (Q === "Where does the number line end?") { const l = back(); expect([l.shown, l.ask]).toEqual([false, undefined]); return is(l.end); }
  if (Q === "Which subtraction does the number line show?") { const l = back(); expect(l.shown).toBe(true); return exactlyOne((o) => o === `${l.start} − ${-sum(l.steps)}`); }
  if (Q === "Which subtraction sentence matches the number line?") { const l = back(); expect([l.shown, l.ask]).toEqual([true, undefined]); return sent([l.start, -sum(l.steps)], l.end); }
  if (Q === "How big is the jump with the question mark?") { const l = back(); expect(l.shown && l.ask !== undefined).toBe(true); return is(l.start - l.end + sum(l.steps.filter((_, i) => i !== l.ask))); }
  if (Q === "Which number belongs at the stop with no number?") { back(); if (p?.kind !== "open" || p.hide?.length !== 1) throw new Error("no hidden stop"); return is(p.start + sum(p.steps.slice(0, p.hide[0]))); }
  if ((m = /^The jumps count on from (\d+) to (\d+)\. What is \2 − \1\?$/.exec(Q))) { const l = lineOf(p); expect([l.start, l.end, l.shown]).toEqual([N(m[1]), N(m[2]), true]); for (const s of l.steps) expect(s).toBeGreaterThan(0); return is(sum(l.steps)); }
  if ((m = /^Take (\d+) from (\d+): jump (\d+) back, then (\d+) on\. Where do you end\?$/.exec(Q))) { const l = lineOf(p); expect(N(m[3]) - N(m[4])).toBe(N(m[1])); expect([l.start, l.steps]).toEqual([N(m[2]), [-N(m[3]), N(m[4])]]); return is(N(m[2]) - N(m[1])); }
  // breaking apart the number taken away
  if ((m = /^Take (\d+) from (\d+) in steps: first (\d+), then (\d+), then (\d+)\. Where are you after taking away \4\?$/.exec(Q))) { expect([N(m[3]), N(m[4]), N(m[5])]).toEqual(places11(N(m[1]))); return is(N(m[2]) - N(m[3]) - N(m[4])); }
  if ((m = /^Take (\d+) from (\d+): take away (\d+), then (\d+), then (\d+)\. Where do you end\?$/.exec(Q))) { expect([N(m[3]), N(m[4]), N(m[5])]).toEqual(places11(N(m[1]))); return is(N(m[2]) - N(m[1])); }
  if ((m = /^Which way breaks apart (\d+) to take it from (\d+)\?$/.exec(Q))) { for (const o of opts) expect(o.startsWith(`${m[2]} − `) && terms(o).length === 4, o).toBe(true); return exactlyOne((o) => val(o) === N(m![2]) - N(m![1]) && same(terms(o).slice(1).map((x) => -x), places11(N(m![1])))); }
  // blocks
  if (Q === "Take away the crossed-out blocks. What number is left?") { const s = subOf(p); return is(s.a - s.b); }
  if (Q === "Which subtraction sentence matches the blocks?") { const s = subOf(p); return sent([s.a, s.b], s.a - s.b); }
  if (Q === "How many rods are left?") { const s = subOf(p); expect(s.rodsLeft).toBe(Math.floor((s.a - s.b) / 10) % 10); return is(s.rodsLeft); }
  if ((m = /^Which blocks are left after (\d+) − (\d+)\?$/.exec(Q))) { const op = q.optionPics as Record<string, CountPic>; for (const o of opts) expect(val9(o), o).toBe(placeOf9(op[o])); return exactlyOne((o) => placeOf9(op[o]) === N(m![1]) - N(m![2])); }
  if ((m = /^The blocks show (\d+)\. Which blocks do you take away to leave (\d+)\?$/.exec(Q))) { expect(placeOf9(p)).toBe(N(m[1])); return exactlyOne((o) => val9(o) === N(m![1]) - N(m![2])); }
  if (Q === "Which subtraction needs no broken rod or flat?" || Q === "Which subtraction needs a broken flat?") {
    const r = (o: string) => { const [a, b] = o.split(" − ").map(N); expect(a - b).toBeGreaterThan(0); return reg11(a, b); };
    return exactlyOne((o) => (Q.includes("no broken") ? !r(o).ten && !r(o).hund : r(o).hund));
  }
  if ((m = /^Which digit is missing\? (\d+) − (\d)___(\d) = (\d+)$/.exec(Q))) { for (const o of opts) expect(/^\d$/.test(o), o).toBe(true); return exactlyOne((o) => N(m![1]) - N(`${m![2]}${o}${m![3]}`) === N(m![4])); }
  if ((m = /^The blocks show (\d+)\. To take away (\d) cubes, break 1 rod into 10 cubes\. How many cubes are there then\?$/.exec(Q))) { const a = placeOf9(p); expect(a).toBe(N(m[1])); expect(N(m[2])).toBeGreaterThan(a % 10); return is((a % 10) + 10); }
  if ((m = /^Take (\d+) from (\d+) with blocks, breaking what you need\. Which blocks are left\?$/.exec(Q))) {
    const cnt = (o: string) => { const x = /^(\d+) flats?, (\d+) rods? and (\d+) cubes?$/.exec(o)!; return [N(x[1]), N(x[2]), N(x[3])]; };
    return exactlyOne((o) => cnt(o).every((x) => x <= 9) && val9(o) === N(m![2]) - N(m![1]));
  }
  // expanded form
  if ((m = /^Which shows (\d+) − (\d+) place by place\?$/.exec(Q))) { const [x, y] = [places11(N(m[1])), places11(N(m[2]))]; return exactlyOne((o) => o === x.map((v, i) => `${v} − ${y[i]}`).join(", ")); }
  if ((m = /^(\d+) − (\d+): the hundreds make (\d+), the tens (\d+) and the ones (\d+)\. What is the difference\?$/.exec(Q))) { const d = N(m[1]) - N(m[2]); expect([N(m[3]), N(m[4]), N(m[5])]).toEqual(places11(d)); return is(d); }
  if ((m = /^(\d+) − (\d+) needs a broken ten and a broken hundred\. Which is \1 then\?$/.exec(Q))) {
    const [a, b] = [N(m[1]), N(m[2])], y = places11(b); expect(reg11(a, b)).toEqual({ ten: true, hund: true });
    return exactlyOne((o) => { const t = terms(o); return t.length === 3 && val(o) === a && t.every((v, i) => v >= y[i] && v > 0); });
  }
  // a child's slip
  if ((m = /^(\w+) finds (\d+) − (\d+) and gets (\d+)\. What went wrong\?$/.exec(Q))) { const [a, b, w] = [N(m[2]), N(m[3]), N(m[4])]; expect(w).not.toBe(a - b); for (const o of opts) expect(SLIPS11[o], o).toBeDefined(); return exactlyOne((o) => SLIPS11[o](a, b) === w); }
  // equations with one blank (tens and hundreds, breaking apart, expanded form, renaming, complete, balance)
  if ((m = /^(Back to a hundred first: |To take away (\d) (ones?|tens?), break a (ten|hundred): )?([\d +−=]*___[\d +−=]*)$/.exec(Q))) {
    const eq = m[5];
    expect(eq.split("___").length).toBe(2); expect(eq.split(" = ").length).toBe(2);
    if (m[1]?.startsWith("Back")) { const [l, r] = eq.split(" = "), a = terms(l)[0], h = terms(r)[0]; expect(h).toBe(a - (a % 100)); }
    if (m[4]) {
      const [l, r] = eq.split(" = "), a = N(l), t = r.split(" + "), k = N(m[2]);
      if (m[4] === "ten") { expect(m[3]).toMatch(/^ones?$/); expect(k).toBeGreaterThan(a % 10); expect(t.slice(0, 2).map(N)).toEqual([100 * Math.floor(a / 100), 10 * (Math.floor(a / 10) % 10) - 10]); }
      else { expect(m[3]).toMatch(/^tens?$/); expect(k).toBeGreaterThan(Math.floor(a / 10) % 10); expect([N(t[0]), N(t[2])]).toEqual([100 * Math.floor(a / 100) - 100, a % 10]); }
    }
    return exactlyOne((o) => /^\d+$/.test(o) && holds(fill(eq, N(o))));
  }
  return null;
}

/** Topic 12: units, written lengths and the real lengths of things (typed here again, so the generator is checked). */
const UNIT12: Record<string, [string, number]> = { inch: ["in", 1], inches: ["in", 1], foot: ["ft", 12], feet: ["ft", 12], yard: ["yd", 36], yards: ["yd", 36], mile: ["mi", 63360], miles: ["mi", 63360], centimeter: ["cm", 1], centimeters: ["cm", 1], meter: ["m", 100], meters: ["m", 100] };
const sysOf12 = (w: string) => (["in", "ft", "yd", "mi"].includes(UNIT12[w][0]) ? "c" : "m");
/** "7 inches" → [7, "inches"] (null: not a length). */
const len12 = (o: string): [number, string] | null => { const m = /^(\d+) (\w+)$/.exec(o); return m && UNIT12[m[2]] ? [N(m[1]), m[2]] : null; };
/** In inches (customary) or centimeters (metric). */
const base12 = (o: string) => { const l = len12(o); expect(l, o).not.toBeNull(); expect(l![0] === 1, `${o}: one or many`).toBe(/^(inch|foot|yard|mile|centimeter|meter)$/.test(l![1])); return l![0] * UNIT12[l![1]][1]; };
/** Real lengths: inches [lo, hi], centimeters [lo, hi], and the units that fit (customary, metric). */
const REAL12: Record<string, { i?: [number, number]; c?: [number, number]; cu?: string; mu?: string }> = {
  "paper clip": { i: [1, 2], c: [3, 5], cu: "in", mu: "cm" }, eraser: { i: [1.5, 2.5], c: [4, 6], cu: "in", mu: "cm" }, key: { i: [2, 3], c: [5, 7], cu: "in", mu: "cm" },
  crayon: { i: [3, 4], c: [8, 10], cu: "in", mu: "cm" }, marker: { i: [4, 6], c: [12, 15], cu: "in", mu: "cm" }, spoon: { i: [5, 7], c: [14, 17], cu: "in", mu: "cm" },
  pencil: { i: [5, 8], c: [15, 19], cu: "in", mu: "cm" }, toothbrush: { i: [6, 8], c: [17, 20], cu: "in", mu: "cm" }, shoe: { i: [7, 11], c: [18, 26], cu: "in", mu: "cm" },
  book: { i: [8, 12], c: [22, 30], cu: "in", mu: "cm" }, bed: { i: [72, 84], c: [190, 210], cu: "ft", mu: "m" }, door: { i: [78, 84], c: [200, 210], cu: "ft", mu: "m" },
  sofa: { i: [66, 90], c: [180, 220], cu: "ft", mu: "m" }, bike: { i: [54, 72], cu: "ft" }, car: { i: [150, 190], c: [380, 500], cu: "ft", mu: "m" },
  giraffe: { i: [168, 216], c: [450, 550], cu: "ft", mu: "m" }, "school bus": { i: [400, 500], c: [1000, 1250], cu: "ft", mu: "m" }, "football field": { i: [3600, 3600], cu: "yd" },
  "soccer field": { i: [3240, 4320], c: [9000, 12000], cu: "yd", mu: "m" }, classroom: { c: [800, 1100], mu: "m" }, "swimming pool": { c: [2500, 5000], mu: "m" },
  "bottle cap": { i: [0.8, 1.3] }, button: { i: [0.5, 1.2] }, "school ruler": { i: [12, 12] }, "loaf of bread": { i: [10, 14] }, "baseball bat": { i: [30, 36], c: [80, 95] }, guitar: { i: [36, 40], c: [95, 105] },
  bean: { c: [1, 1.5] }, bead: { c: [0.8, 1.2] },
};
const thing12 = (o: string) => { const n = o.replace(/^An? /i, "").toLowerCase(); expect(REAL12[n], n).toBeDefined(); return n; };
const real12 = (n: string, s: string) => { const r = s === "c" ? REAL12[n].i : REAL12[n].c; expect(r, `${n} ${s}`).toBeDefined(); return r!; };
const fits12 = (n: string, w: string) => !!UNIT12[w] && (sysOf12(w) === "c" ? REAL12[n].cu : REAL12[n].mu) === UNIT12[w]?.[0];
const REAL2 = { thing: thing12, real: real12, fits: fits12 };
const pl12t = (u: string) => Object.keys(UNIT12).find((k) => UNIT12[k][0] === u && k.endsWith("s"))!;
function checkT12(q: Question): boolean | null {
  const opts = [q.answer, ...q.wrong.map((w) => w.option)], p = q.pic as CountPic | undefined, Q = q.question;
  const exactlyOne = (ok: (o: string) => boolean) => { expect(opts.filter(ok), Q).toEqual([q.answer]); return true; };
  const is = (n: number) => { expect(Number.isInteger(n) && n >= 0, `${Q}: ${n}`).toBe(true); return exactlyOne((o) => /^\d+$/.test(o) && N(o) === n); };
  const isL = (v: number, w: string) => exactlyOne((o) => { const l = len12(o); return !!l && l[0] === v && UNIT12[l[1]][0] === UNIT12[w][0]; });
  const one = () => { if (p?.kind !== "ruler") throw new Error("no ruler"); expect(p.items.length).toBe(1); expect(p.items[0].from + p.items[0].len).toBeLessThanOrEqual(p.to); return { ...p.items[0], u: p.unit === "in" ? "inches" : "centimeters" }; };
  const two = () => { if (p?.kind !== "ruler") throw new Error("no ruler"); expect(p.items.length).toBe(2); for (const it of p.items) { expect(Number.isInteger(it.len)).toBe(true); expect(it.from + it.len).toBeLessThanOrEqual(p.to); } return { items: p.items, u: p.unit === "in" ? "inches" : "centimeters" }; };
  const lenT = (t: string) => { const it = two().items.find((x) => x.t === t); expect(it, t).toBeDefined(); return it!.len; };
  let m: RegExpExecArray | null;
  // measuring with objects
  if ((m = /^Each cube is 1 (inch|centimeter) long\. How long is the (\w+)\?$/.exec(Q))) { expect(p?.kind === "measure" && p.unit === "cube" && p.layout === "ok" && p.t === m[2]).toBe(true); return isL((p as { n: number }).n, m[1] === "inch" ? "inches" : "centimeters"); }
  if ((m = /^Each paper clip is (\d+) (?:inches|centimeters) long\. How many (?:inches|centimeters) long is the (\w+)\?$/.exec(Q))) { expect(p?.kind === "measure" && p.unit === "clip" && p.layout === "ok" && p.t === m[2]).toBe(true); return is(N(m[1]) * (p as { n: number }).n); }
  if ((m = /^Each craft stick is (\d+) (?:inches|centimeters) long\. The (\w+) is (\d+) craft sticks long\. How many (?:inches|centimeters) long is the \2\?$/.exec(Q))) return is(N(m[1]) * N(m[3]));
  if ((m = /^The (\w+) is (\d+) of Dad's steps long\. One of Dad's steps is as long as (\d+) of (\w+)'s steps\. How many of \4's steps long is the \1\?$/.exec(Q))) return is(N(m[2]) * N(m[3]));
  if ((m = /^The (\w+) is (\d+) rulers long and (\d+) (inches|centimeters) more\. Each ruler is (12|30) \4 long\. How many \4 long is the \1\?$/.exec(Q))) { expect(m[5] === "12").toBe(m[4] === "inches"); return is(N(m[5]) * N(m[2]) + N(m[3])); }
  // the unit that fits
  if ((m = /^Which would you measure in (\w+)\?$/.exec(Q))) return exactlyOne((o) => fits12(thing12(o), m![1]));
  if ((m = /^(\w+) or (\w+): which fits how (long|tall) an? ([\w ]+) is\?$/.exec(Q))) {
    const n = thing12(m[4]), [lo, hi] = [m[1].toLowerCase(), m[2]], w = fits12(n, lo) ? lo : hi; expect(fits12(n, lo) !== fits12(n, hi)).toBe(true);
    return exactlyOne((o) => o === `${cap(w)}: it is ${w === lo ? "short" : m![3]}`);
  }
  if ((m = /^Which unit is best to measure how (long|tall) an? ([\w ]+) is\?$/.exec(Q))) { const n = thing12(m[2]); return exactlyOne((o) => fits12(n, o.toLowerCase())); }
  if ((m = /^\w+ measured how (?:long|tall) an? ([\w ]+) is in (\w+), and how (?:long|tall) an? ([\w ]+) is in (\w+)\. Which is true\?$/.exec(Q))) {
    const a = fits12(thing12(m[1]), m[2]), b = fits12(thing12(m[3]), m[4]);
    return exactlyOne((o) => o === (a && b ? "Both units fit" : !a && !b ? "Neither unit fits" : a ? `Only the ${m![1]}'s unit fits` : `Only the ${m![3]}'s unit fits`));
  }
  if ((m = /^Which two would you both measure in (\w+)\?$/.exec(Q))) return exactlyOne((o) => o.split(" and ").every((x) => fits12(thing12(x), m![1])));
  if (Q === "Which list goes from the shortest unit to the longest?") return exactlyOne((o) => { const l = o.split(", ").map((x) => UNIT12[x][1]); return l[0] < l[1] && l[1] < l[2]; });
  if ((m = /^Which is the same length as (\d+ \w+)\?$/.exec(Q))) { const v = base12(m[1]); return exactlyOne((o) => base12(o) === v); }
  // estimating
  if ((m = /^About how (long|tall) is an? ([\w ]+)\?$/.exec(Q))) {
    const n = thing12(m[2]), s = sysOf12(len12(q.answer)![1]), [lo, hi] = real12(n, s);
    for (const o of opts) expect(sysOf12(len12(o)![1]), o).toBe(s);
    return exactlyOne((o) => { const v = base12(o); if (v >= lo && v <= hi) return true; expect(v < lo / 2 || v > 2 * hi, `${Q} ${o}`).toBe(true); return false; });
  }
  if ((m = /^Which is about 1 (\w+) long\?$/.exec(Q))) {
    const s = sysOf12(m[1]), V = UNIT12[m[1]][1];
    return exactlyOne((o) => { const [lo, hi] = real12(thing12(o), s); if (lo <= 1.5 * V && hi >= 0.6 * V) return true; expect(hi <= V / 2 || lo >= 2 * V, `${Q} ${o}`).toBe(true); return false; });
  }
  if ((m = /^(A small paper clip is about 1 inch long|Dad's shoe is about 1 foot long|A big step is about 1 yard long|A fingertip is about 1 centimeter wide|A big step is about 1 meter long)\. The (\w+) is about (\d+) ([\w' ]+) long\. About how long is the \2\?$/.exec(Q))) {
    const w = /1 (\w+) (?:long|wide)$/.exec(m[1])![1]; expect(m[4]).toBe({ inch: "paper clips", foot: "of Dad's shoes", yard: "big steps", centimeter: "fingertips", meter: "big steps" }[w]); return isL(N(m[3]), w);
  }
  if ((m = /^An? ([\w ]+) is about (\d+) (\w+) long\. An? (\w+) is a little (longer|shorter) than the \1\. About how long is the \4\?$/.exec(Q))) {
    const v = N(m[2]), w = m[3], [lo, hi] = real12(m[1], sysOf12(w)), vb = v * UNIT12[w][1]; expect(vb >= lo && vb <= hi, Q).toBe(true);
    return exactlyOne((o) => { const l = len12(o)!; return UNIT12[l[1]][0] === UNIT12[w][0] && (m![5] === "longer" ? l[0] > v && l[0] <= 1.3 * v + 1 : l[0] < v && l[0] >= 0.7 * v - 1); });
  }
  // one length in two units
  if ((m = /^The (\w+) is (\d+) (\w+) and (\d+) (\w+) long\. How many (\w+) long is it\?$/.exec(Q))) { expect(UNIT12[m[5]][0]).toBe(UNIT12[m[6]][0]); return is((N(m[2]) * UNIT12[m[3]][1] + N(m[4]) * UNIT12[m[5]][1]) / UNIT12[m[6]][1]); }
  if ((m = /^The (\w+) is (\d+) (\w+) long\. How many (\w+) long is it\?$/.exec(Q))) { expect(sysOf12(m[3])).toBe(sysOf12(m[4])); return is((N(m[2]) * UNIT12[m[3]][1]) / UNIT12[m[4]][1]); }
  if ((m = /^\w+ measures the (\w+) in (\w+), then in (\w+)\. Which is true\?$/.exec(Q))) { const [sm, bg] = UNIT12[m[2]][1] < UNIT12[m[3]][1] ? [m[2], m[3]] : [m[3], m[2]]; return exactlyOne((o) => o === `More ${sm} than ${bg}`); }
  if ((m = /^The (\w+) is (\d+ \w+) long\. (\w+) says it is (\d+ \w+)\. (\w+) says it is (\d+ \w+)\. Who is right\?$/.exec(Q))) {
    const v = base12(m[2]), a = base12(m[4]) === v, b = base12(m[6]) === v; return exactlyOne((o) => o === (a && b ? "Both" : !a && !b ? "Neither" : a ? m![3] : m![5]));
  }
  if (Q === "Which is the longest?") { const vs = opts.map(base12), mx = Math.max(...vs); expect(vs.filter((v) => v === mx).length).toBe(1); return exactlyOne((o) => base12(o) === mx); }
  // rulers
  if ((m = /^How long is the (\w+)\?$/.exec(Q))) { const it = one(); expect([it.t, Number.isInteger(it.len)]).toEqual([m[1], true]); return isL(it.len, it.u); }
  if ((m = /^About how long is the (\w+), to the nearest (inch|centimeter)\?$/.exec(Q))) {
    const it = one(), f = it.len - Math.floor(it.len); expect([it.t, it.u.startsWith(m[2])]).toEqual([m[1], true]); expect(Math.abs(f - 0.5)).toBeGreaterThanOrEqual(0.1); return isL(Math.round(it.len), it.u);
  }
  if ((m = /^Which tells how long the (\w+) is, precisely\?$/.exec(Q))) { const it = one(); expect(it.t).toBe(m[1]); return exactlyOne((o) => o === `${it.len} ${it.u}`); }
  if ((m = /^A string is (\d+) (\w+) (longer|shorter) than the (\w+)\. How long is the string\?$/.exec(Q))) { const it = one(); expect([it.t, Number.isInteger(it.len), it.u]).toEqual([m[4], true, m[2]]); return isL(it.len + (m[3] === "longer" ? 1 : -1) * N(m[1]), it.u); }
  if ((m = /^(\w+) says the (\w+) is (\d+) (\w+) long\. What did \1 do wrong\?$/.exec(Q))) {
    const it = one(), said = N(m[3]), N1 = m[1]; expect([it.t, it.u]).toEqual([m[2], m[4]]);
    void N1; const r = it.from > 0 && said === it.from + it.len ? "Read the end" : it.from === 0 && said === it.len + 1 ? "Counted marks" : it.from > 0 && said === it.from ? "Read the start" : said === it.len ? "Nothing wrong" : "?";
    return exactlyOne((o) => o === r);
  }
  if ((m = /^How much longer is the (\w+) than the (\w+)\?$/.exec(Q))) { const d = lenT(m[1]) - lenT(m[2]); expect(d).toBeGreaterThan(0); return isL(d, two().u); }
  if ((m = /^End to end, how long are the (\w+) and the (\w+)\?$/.exec(Q))) return isL(lenT(m[1]) + lenT(m[2]), two().u);
  if ((m = /^Which is longer, and by how many (inches|centimeters)\?$/.exec(Q))) {
    const { items, u } = two(), [a, b] = items[0].len > items[1].len ? items : [items[1], items[0]]; expect(a.len).toBeGreaterThan(b.len); expect(m[1]).toBe(u);
    return exactlyOne((o) => o === `${cap(a.t)}, by ${a.len - b.len}`);
  }
  if ((m = /^Where should one end of the (\w+) be, so the mark at its other end is its length\?$/.exec(Q))) return exactlyOne((o) => o === "At the 0 mark");
  if ((m = /^(\w+) measures an? (\w+): about 1 (\w+)\. (\w+) measures it: (\d+) (\w+)\. Whose length is more precise\?$/.exec(Q))) {
    const b = UNIT12[m[3]][1], v = N(m[5]) * UNIT12[m[6]][1]; expect(v > b / 2 && v < 1.5 * b, Q).toBe(true); expect(UNIT12[m[6]][1]).toBeLessThan(b); return exactlyOne((o) => o === `${m![4]}'s`);
  }
  // tools
  const TL: Record<string, number> = { "an inch ruler": 12, "a centimeter ruler": 30, "a yardstick": 36, "a meter stick": 100 };
  if ((m = /^Which would you measure with (an inch ruler|a centimeter ruler)\?$/.exec(Q))) { const s = m[1].includes("inch") ? "c" : "m", L = TL[m[1]]; return exactlyOne((o) => { const [, hi] = real12(thing12(o), s); return hi <= L; }); }
  if ((m = /^Which tool is best to measure (.+)\?$/.exec(Q))) {
    const ar = m[1].startsWith("around "); if (!ar) expect(/^how (long|tall|wide) an? (rug|door|bed|window) is$/.test(m[1]), m[1]).toBe(true);
    return exactlyOne((o) => (ar ? o === "A measuring tape" : o === "A yardstick" || o === "A meter stick"));
  }
  if ((m = /^An? ([\w ]+) is (\d+) (\w+) long\. The (\w+) is (\d+) \1s long\. How many (\w+) long is the \4\?$/.exec(Q))) {
    expect(N(m[2]) * UNIT12[m[3]][1]).toBe(TL[`${/^[aeiou]/.test(m[1]) ? "an" : "a"} ${m[1]}`]); expect(m[3]).toBe(m[6]); return is(N(m[2]) * N(m[5]));
  }
  if ((m = /^\w+ measures how (?:long|tall|wide) an? \w+ is with (an inch ruler|a centimeter ruler)\. Why is (a yardstick|a meter stick) better\?$/.exec(Q))) { expect(TL[m[2]]).toBeGreaterThan(TL[m[1]]); return exactlyOne((o) => o === "It needs fewer moves"); }
  if (/^Which can you measure only with a measuring tape, not with (an inch ruler|a centimeter ruler) or (a yardstick|a meter stick)\?$/.test(Q)) return exactlyOne((o) => o.startsWith("Around "));
  // comparing lengths
  if ((m = /^The (\w+) (\w+) is (\d+) (\w+) long\. The (\w+) \2 is (\d+) \4 long\. How many \4 longer is the \1 \2\?$/.exec(Q))) {
    const [a, b] = [N(m[3]), N(m[6])]; if (p) { expect(p.kind === "barCmp" && p.big === a && p.small === b && p.ask === "diff").toBe(true); } return is(a - b);
  }
  if ((m = /^The (\w+) (\w+) is (\d+) (\w+) long\. It is (\d+) \4 longer than the (\w+) \2\. How many \4 long is the \6 \2\?$/.exec(Q))) return is(N(m[3]) - N(m[5]));
  if ((m = /^The (\w+) is (\d+ \w+) long\. The (\w+) is (\d+ \w+) long\. How many (\w+) longer is the \1\?$/.exec(Q))) { const d = base12(m[2]) - base12(m[4]); expect(d).toBeGreaterThan(0); return is(d / UNIT12[m[5]][1]); }
  if ((m = /^An? (\w+) is (\d+) (\w+) long\. (\w+) cuts off (\d+) \3, then (\d+) \3 more\. How many \3 long is the \1 now\?$/.exec(Q))) return is(N(m[2]) - N(m[5]) - N(m[6]));
  if ((m = /^The (\w+) (\w+) is (\d+) (\w+) long\. The (\w+) \2 is (\d+) \4 longer\. How many \4 long are both together\?$/.exec(Q))) return is(2 * N(m[3]) + N(m[6]));
  if ((m = /^(\w+)'s rope is (\d+) (\w+) long\. \1 ties on (\d+) \3 more, as the number line shows\. How many \3 long is the rope now\?$/.exec(Q))) {
    const l = lineOf(p); expect([l.start, sum(l.steps), l.shown]).toEqual([N(m[2]), N(m[4]), false]); return is(N(m[2]) + N(m[4]));
  }
  void pl12t;
  return null;
}

/** Topic 13: shapes and equal shares, every answer worked out again from the corners drawn, the parts of a shape, the
 * small cubes, a table of the solids, or the words. */
type P13 = [number, number][];
type Sh13 = Extract<CountPic, { kind: "share" }>["s"];
const NS13: Record<string, number> = { triangle: 3, quadrilateral: 4, square: 4, pentagon: 5, hexagon: 6, triangles: 3, quadrilaterals: 4, pentagons: 5, hexagons: 6 };
const NM13: Record<number, string> = { 3: "triangle", 4: "quadrilateral", 5: "pentagon", 6: "hexagon" };
const PL13: Record<number, string> = { 3: "triangles", 4: "quadrilaterals", 5: "pentagons", 6: "hexagons" };
const art13 = (w: string) => (/^[aeiou]/.test(w) ? `an ${w}` : `a ${w}`);
/** The real corners (a point on a straight side is none; an open shape keeps its two ends). */
const cut13 = (p: P13, open = false) => p.filter((b, i) => {
  if (open && (i === 0 || i === p.length - 1)) return true;
  const a = p[(i + p.length - 1) % p.length], c = p[(i + 1) % p.length], u = [b[0] - a[0], b[1] - a[1]], v = [c[0] - b[0], c[1] - b[1]];
  return u[0] * v[1] - u[1] * v[0] !== 0 || u[0] * v[0] + u[1] * v[1] < 0;
});
const sides13 = (p: P13) => cut13(p).length;
const lens13 = (p: P13) => { const c = cut13(p); return c.map((a, i) => Math.sqrt((c[(i + 1) % c.length][0] - a[0]) ** 2 + (c[(i + 1) % c.length][1] - a[1]) ** 2)); };
/** Square corners that turn outward (a corner pushed in is none). */
const sq13 = (p: P13) => { const c = cut13(p), A = Math.sign(c.reduce((s, a, i) => s + a[0] * c[(i + 1) % c.length][1] - a[1] * c[(i + 1) % c.length][0], 0));
  return c.filter((b, i) => { const a = c[(i + c.length - 1) % c.length], d = c[(i + 1) % c.length], u = [b[0] - a[0], b[1] - a[1]], v = [d[0] - b[0], d[1] - b[1]]; return u[0] * v[0] + u[1] * v[1] === 0 && Math.sign(u[0] * v[1] - u[1] * v[0]) === A; }).length; };
const equal13 = (p: P13) => { const l = lens13(p); return l.every((x) => Math.abs(x - l[0]) < 1e-9); };
const sqW13 = (o: string) => (o === "no square corner" ? 0 : N(/^(\d) square corners?$/.exec(o)![1]));
/** Solids: flat faces, vertices, edges (a cone's point and a cylinder's rims are not counted), faces by kind. */
const SOL13: Record<string, { f: number; v: number; e: number; k: Record<string, number> }> = {
  cube: { f: 6, v: 8, e: 12, k: { square: 6 } }, "rectangular prism": { f: 6, v: 8, e: 12, k: { rectangle: 6 } }, pyramid: { f: 5, v: 5, e: 8, k: { square: 1, triangle: 4 } },
  cylinder: { f: 2, v: 0, e: 0, k: { circle: 2 } }, cone: { f: 1, v: 0, e: 0, k: { circle: 1 } }, sphere: { f: 0, v: 0, e: 0, k: {} },
};
const SOLK13: Record<string, string> = { cube: "cube", box: "rectangular prism", pyramid: "pyramid", cylinder: "cylinder", cone: "cone", sphere: "sphere" };
const curved13 = (s: string) => ["cylinder", "cone", "sphere"].includes(s);
const sol13 = (o: string) => { const s = o.replace(/^an? /, ""); expect(SOL13[s], o).toBeDefined(); return s; };
const of13 = (s: string, w: string) => (/^(flat )?faces?$/.test(w) ? SOL13[s].f : /^vert/.test(w) ? SOL13[s].v : SOL13[s].e);
/** What a riddle's words say a solid has. */
const att13 = (s: string, a: string): boolean => {
  let k: RegExpExecArray | null;
  if ((k = /^(\d+|no) (flat faces?|vertices|vertex|edges?)$/.exec(a))) return of13(s, k[2]) === (k[1] === "no" ? 0 : N(k[1]));
  if (a === "only square faces") return s === "cube";
  if (a === "faces that are not all squares") return SOL13[s].f > 0 && s !== "cube" && !curved13(s);
  if (a === "a curved surface") return curved13(s);
  throw new Error(`riddle: ${a}`);
};
const SG13: Record<string, number> = { half: 2, halves: 2, third: 3, thirds: 3, fourth: 4, fourths: 4 };
const NW13 = ["", "one", "two", "three", "four"];
const fr13 = (k: number, n: number) => (k === n ? "the whole" : `${NW13[k]} ${k === 1 ? ["", "", "half", "third", "fourth"][n] : ["", "", "halves", "thirds", "fourths"][n]}`);
const sizes13 = (s: Sh13) => (s.shape === "circle" ? s.parts.map(([a, b]) => b - a) : s.parts.map((p) => Math.abs(p.reduce((t, a, i) => t + a[0] * p[(i + 1) % p.length][1] - a[1] * p[(i + 1) % p.length][0], 0)) / 2));
const total13 = (s: Sh13) => (s.shape === "circle" ? 360 : s.w * s.h);
const eq13 = (s: Sh13) => { const z = sizes13(s); expect(Math.abs(sum(z) - total13(s))).toBeLessThan(1e-6); return z.every((x) => Math.abs(x - z[0]) < 1e-6); };
const fair13 = (s: Sh13, n: number) => s.parts.length === n && eq13(s);
/** A rectangle tiled with unit squares: its width and height (every part a unit square, all different). */
const grid13 = (s: Sh13): [number, number] => {
  if (s.shape !== "rect") throw new Error("no rectangle");
  for (const p of s.parts) { const xs = p.map((a) => a[0]), ys = p.map((a) => a[1]); expect(p.length).toBe(4); expect([Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys)]).toEqual([1, 1]); }
  expect(new Set(s.parts.map((p) => p[0].join())).size).toBe(s.w * s.h); expect(s.parts.length).toBe(s.w * s.h);
  return [s.w, s.h];
};

function checkT13(q: Question): boolean | null {
  const opts = [q.answer, ...q.wrong.map((w) => w.option)], p = q.pic as CountPic | undefined, Q = q.question;
  const exactlyOne = (ok: (o: string) => boolean) => { expect(opts.filter(ok), Q).toEqual([q.answer]); return true; };
  const is = (n: number) => { expect(Number.isInteger(n) && n >= 0, `${Q}: ${n}`).toBe(true); return exactlyOne((o) => /^\d+$/.test(o) && N(o) === n); };
  const OP = (o: string) => (q.optionPics ?? {})[o] as CountPic;
  const geoOf = (x?: CountPic) => { if (x?.kind !== "geo") throw new Error(`no shape: ${Q}`); return x.shape as { pts: P13; open?: boolean; curve?: boolean }; };
  const one = () => { const s = geoOf(p); expect(!s.open && !s.curve).toBe(true); return s.pts; };
  const many = () => { if (p?.kind !== "geoMany") throw new Error(`no shapes: ${Q}`); return p.items.map((s) => s.pts as P13); };
  const polyOpt = (ok: (x: P13) => boolean) => exactlyOne((o) => { const s = geoOf(OP(o)); return !s.open && !s.curve && ok(s.pts); });
  const shOf = (x?: CountPic) => { if (x?.kind !== "share") throw new Error(`no share: ${Q}`); return x.s; };
  const shares = () => { if (p?.kind !== "shares") throw new Error(`no shares: ${Q}`); return p.items; };
  const cells = () => { if (p?.kind !== "build") throw new Error(`no cubes: ${Q}`); expect(new Set(p.cells.map((c) => c.join())).size).toBe(p.cells.length); return p.cells; };
  const L = "ABCDEF";
  let m: RegExpExecArray | null;
  // ---- 13-1 and 13-2: polygons ----
  if (Q === "What is the name of this polygon?") return exactlyOne((o) => o === art13(NM13[sides13(one())]));
  if (Q === "Which of these polygons is a quadrilateral?") return polyOpt((x) => sides13(x) === 4);
  if (Q === "Which shape is NOT a polygon?") return exactlyOne((o) => { const s = geoOf(OP(o)); return !!(s.open || s.curve); });
  if ((m = /^(\w+) says this polygon is an? (\w+)\. Is \1 right\?$/.exec(Q))) { const n = sides13(one()); return exactlyOne((o) => o === `${n === NS13[m![2]] ? "Yes" : "No"}, ${n} sides`); }
  if (Q === "How many of these polygons are quadrilaterals?") return is(many().filter((x) => sides13(x) === 4).length);
  if (Q === "How many angles does this polygon have?") return is(sides13(one()));
  if ((m = /^A polygon has (\d) (vertices|sides|angles)\. How many (vertices|sides|angles) does it have\?$/.exec(Q))) { expect(m[2]).not.toBe(m[3]); return is(N(m[1])); }
  if (Q === "How many vertices do these 3 polygons have in all?") { expect(many().length).toBe(3); return is(sum(many().map(sides13))); }
  if (Q === "How many sides, vertices and angles does this polygon have in all?") return is(3 * sides13(one()));
  if ((m = /^(\w+) makes (\d) (\w+) with straws, 1 straw for each side\. How many straws does \1 use\?$/.exec(Q))) return is(N(m[2]) * NS13[m[3]]);
  if ((m = /^(\w+) has (\d+) straws and uses 1 straw for each side\. How many (\w+) can \1 make with all the straws\?$/.exec(Q))) { expect(N(m[2]) % NS13[m[3]]).toBe(0); return is(N(m[2]) / NS13[m[3]]); }
  if (Q === "Every polygon in this group has the same number of sides. What is the group's name?") { const n = many().map(sides13); expect(new Set(n).size).toBe(1); return exactlyOne((o) => o === cap(PL13[n[0]])); }
  if ((m = /^Which polygon belongs in the group of (\w+)\?$/.exec(Q))) return polyOpt((x) => sides13(x) === NS13[m![1]]);
  if ((m = /^These polygons were sorted as (\w+)\. Which one does NOT belong\?$/.exec(Q))) { const n = NS13[m[1]]; return exactlyOne((o) => sides13(many()[L.indexOf(o)]) !== n); }
  if ((m = /^An? (\w+), an? (\w+) and an? (\w+) are all ___\.$/.exec(Q))) { const four = [m[1], m[2], m[3]].every((x) => ["square", "rectangle", "rhombus", "trapezoid"].includes(x)); return exactlyOne((o) => o === (four ? "quadrilaterals" : "polygons")); }
  if (Q === "How many of these polygons have more than 4 angles?") return is(many().filter((x) => sides13(x) > 4).length);
  if ((m = /^(?:Which polygon is|\w+ must draw) an? (\w+) with (?:exactly )?(no square corner|\d square corners?)(?:\?|\. Which drawing is right\?)$/.exec(Q))) return polyOpt((x) => sides13(x) === NS13[m![1]] && sq13(x) === sqW13(m![2]));
  if ((m = /^How many more (sides|vertices|angles) does an? (\w+) have than an? (\w+)\?$/.exec(Q))) return is(NS13[m[2]] - NS13[m[3]]);
  if (Q === "Which polygon has as many vertices as this one?") { const n = sides13(one()); return polyOpt((x) => sides13(x) === n); }
  if (Q === "Polygon A has ___ vertices than polygon B.") { const [a, b] = many().map(sides13); expect(many().length).toBe(2); return exactlyOne((o) => o === (a > b ? `${a - b} more` : `${b - a} fewer`)); }
  if ((m = /^Which polygon has (\d) (more|fewer) (sides?|angles?|vertex|vertices) than an? (\w+)\?$/.exec(Q))) { const n = NS13[m[4]] + (m[2] === "more" ? 1 : -1) * N(m[1]); return exactlyOne((o) => o === art13(NM13[n])); }
  if ((m = /^Which two polygons have (\d+) sides in all\?$/.exec(Q))) return exactlyOne((o) => { const k = /^2 (\w+)$/.exec(o), t = k ? 2 * NS13[k[1]] : sum(o.split(" and ").map((x) => NS13[x.replace(/^an? /, "")])); expect(Number.isNaN(t)).toBe(false); return t === N(m![1]); });
  if (Q === "How many more vertices does the polygon with the most vertices have than the one with the fewest?") { const n = many().map(sides13); return is(Math.max(...n) - Math.min(...n)); }
  if (Q === "Sort these polygons by their number of sides. Which two go in the same group?") { const n = many().map(sides13); return exactlyOne((o) => { const [a, b] = o.split(" and ").map((x) => L.indexOf(x)); return n[a] === n[b]; }); }
  if ((m = /^Sort these polygons by their number of sides\. How many go in the group of (\w+)\?$/.exec(Q))) return is(many().filter((x) => sides13(x) === NS13[m![1]]).length);
  if (Q === "Sort these polygons by their number of sides. Which group has the most polygons?") {
    const c = (n: number) => many().filter((x) => sides13(x) === n).length, best = Math.max(...[3, 4, 5, 6].map(c));
    expect([3, 4, 5, 6].filter((n) => c(n) === best).length).toBe(1); return exactlyOne((o) => c(NS13[o.toLowerCase()]) === best);
  }
  const RULE: Record<string, (x: P13) => boolean> = { "4 sides": (x) => sides13(x) === 4, "a square corner": (x) => sq13(x) > 0, "equal sides": equal13, "over 4 sides": (x) => sides13(x) > 4, "more than 4 sides": (x) => sides13(x) > 4 };
  if (Q === "The polygons in the top row follow a rule. The polygons in the bottom row do not. What is the rule?") {
    const all = many(), top = all.slice(0, 3), bot = all.slice(3); expect(all.length).toBe(6);
    return exactlyOne((o) => { const r = RULE[o.toLowerCase()]; expect(r, o).toBeDefined(); return top.every(r) && !bot.some(r); });
  }
  if ((m = /^How many polygons have (.+) but not (.+)\?$/.exec(Q))) {
    if (p?.kind !== "venn2") throw new Error("no rings");
    const l = RULE[p.left], r = RULE[p.right];
    for (const it of p.items) { const x = it.shape!.pts as P13, w = l(x) && r(x) ? "B" : l(x) ? "L" : r(x) ? "R" : "O"; expect(it.where, JSON.stringify(x)).toBe(w); }
    const a = RULE[m[1]], b = RULE[m[2]]; expect(a !== undefined && b !== undefined).toBe(true);
    return is(p.items.filter((it) => a(it.shape!.pts as P13) && !b(it.shape!.pts as P13)).length);
  }
  if (Q === "How many angles of this polygon are NOT square corners?") { const x = one(); return is(sides13(x) - sq13(x)); }
  if ((m = /^How many square corners do (\d) (rectangles|squares|windows|sheets of paper) have in all\?$/.exec(Q))) return is(4 * N(m[1]));
  if (Q === "How many more square corners does polygon A have than polygon B?") { const [a, b] = many().map(sq13); return is(a - b); }
  if ((m = /^(\w+) says every quadrilateral has 4 square corners\. Which polygon shows that \1 is wrong\?$/.exec(Q))) return polyOpt((x) => sides13(x) === 4 && sq13(x) < 4);
  if (Q === "How many square corners do these 4 polygons have in all?") { expect(many().length).toBe(4); return is(sum(many().map(sq13))); }
  if (Q === "How many angles does this polygon have, and how many of them are square corners?") { const x = one(); return exactlyOne((o) => o === `${sides13(x)} and ${sq13(x)}`); }
  // ---- 13-3: drawing, equal sides ----
  if ((m = /^(\w+) is drawing an? (\w+) on dot paper\. How many more sides must \1 draw\?$/.exec(Q))) { const s = geoOf(p); expect(s.open).toBe(true); return is(NS13[m[2]] - (cut13(s.pts, true).length - 1)); }
  if ((m = /^\w+ draws a polygon with (\d) (more|fewer) angles? than an? (\w+)\. Which drawing is it\?$/.exec(Q))) { const n = NS13[m[3]] + (m[2] === "more" ? 1 : -1) * N(m[1]); return polyOpt((x) => sides13(x) === n); }
  if ((m = /^How many straight lines does \w+ draw to make (\d) (\w+) and an? (\w+)\?$/.exec(Q))) return is(N(m[1]) * NS13[m[2]] + NS13[m[3]]);
  if ((m = /^(\w+) joins the two ends with one straight line\. What polygon does \1 make\?$/.exec(Q))) { const s = geoOf(p); expect(s.open).toBe(true); expect(cut13(s.pts, true).length).toBe(s.pts.length); return exactlyOne((o) => o === art13(NM13[sides13(s.pts)])); }
  if ((m = /^How many sides of this polygon are (\d) units? long\?$/.exec(Q))) return is(lens13(one()).filter((x) => x === N(m![1])).length);
  if (Q === "Which polygon has all its sides the same length?") return polyOpt(equal13);
  if ((m = /^An? (\w+) has (\d) equal sides\. Each side is (\d) (?:inches|centimeters) long\. How many (?:inches|centimeters) long are all its sides together\?$/.exec(Q))) { expect(NS13[m[1]]).toBe(N(m[2])); return is(N(m[2]) * N(m[3])); }
  if ((m = /^An? (\w+) has (\d) equal sides\. All its sides together are (\d+) (?:inches|centimeters) long\. How many (?:inches|centimeters) long is each side\?$/.exec(Q))) { expect(NS13[m[1]]).toBe(N(m[2])); expect(N(m[3]) % N(m[2])).toBe(0); return is(N(m[3]) / N(m[2])); }
  if ((m = /^Every side of an? (\w+) and of an? (\w+) is (\d) (?:inches|centimeters) long\. How many (?:inches|centimeters) are all their sides together\?$/.exec(Q))) return is((NS13[m[1]] + NS13[m[2]]) * N(m[3]));
  if (Q === "How many units long are all the sides of this rectangle together?") { const x = one(); expect(sides13(x) === 4 && sq13(x) === 4).toBe(true); return is(sum(lens13(x))); }
  // ---- 13-4: cubes and other solids ----
  if (/^Which is true about every face of a (cube|number cube)\?$/.test(Q)) return exactlyOne((o) => o === "It is a square.");
  if (Q === "What makes a cube different from other rectangular prisms?") return exactlyOne((o) => o === "All its faces are squares.");
  if (Q === "Which shape of small cubes is a cube?") return exactlyOne((o) => { const k = /^(\d) long, (\d) wide, (\d) tall$/.exec(o)!; return k[1] === k[2] && k[2] === k[3]; });
  if ((m = /^(\w+) wants a big cube (\d) small cubes long, \2 wide and \2 tall\. The bottom (?:layer is|layers are) full\. How many more small cubes does \1 need\?$/.exec(Q))) {
    const k = N(m[2]), c = cells(); for (const [x, y, z] of c) expect(x < k && y < k && z < k).toBe(true);
    expect(c.filter(([, , z]) => z < k - 1).length).toBe(k * k * (k - 1)); return is(k ** 3 - c.length);
  }
  if (Q === "This big cube is 3 small cubes long, 3 wide and 3 tall. How many small cubes is it made of?") { const c = cells(); for (const [x, y, z] of c) expect(Math.max(x, y, z)).toBeLessThan(3); return is(c.length); }
  if ((m = /^Which solid shape has (.+)\?$/.exec(Q)) && !/ (more|fewer) /.test(Q)) { const at = m[1].split(" and "); return exactlyOne((o) => at.every((a) => att13(sol13(o), a))); }
  if (Q === "What is the name of this solid shape?") { if (p?.kind !== "solid") throw new Error("no solid"); return exactlyOne((o) => o === art13(SOLK13[p.s])); }
  if ((m = /^Which two solid shapes both have (.+)\?$/.exec(Q))) {
    const has = (s: string) => (m![1] === "a curved surface and flat faces" ? curved13(s) && SOL13[s].f > 0 : att13(s, m![1]));
    return exactlyOne((o) => o.split(" and ").every((x) => has(sol13(x))));
  }
  if ((m = /^Which solid shape has (\d) (more|fewer) (flat faces?|vertex|vertices|edges?) than an? (.+)\?$/.exec(Q))) { const v = of13(m[4], m[3]) + (m[2] === "more" ? 1 : -1) * N(m[1]); return exactlyOne((o) => of13(sol13(o), m![3]) === v); }
  const MEET: Record<string, number> = { "How many edges meet at each vertex of a cube?": 3, "How many edges meet at the top vertex of a pyramid?": 4, "How many faces meet at each edge of a cube?": 2, "How many faces meet at each vertex of a cube?": 3 };
  if (MEET[Q] !== undefined) return is(MEET[Q]);
  if ((m = /^An? ([\w ]+) and an? ([\w ]+): which has more (edges|vertices|flat faces), and how many more\?$/.exec(Q))) {
    const a = of13(m[1].toLowerCase(), m[3]), b = of13(m[2], m[3]), nm = (s: string) => (s === "rectangular prism" ? "Prism" : cap(s));
    return exactlyOne((o) => o === (a === b ? "The same" : a > b ? `${nm(m![1].toLowerCase())}, ${a - b} more` : `${nm(m![2])}, ${b - a} more`));
  }
  if (Q === "How many vertices, edges and faces does this solid shape have in all?") { if (p?.kind !== "solid") throw new Error("no solid"); const s = SOL13[SOLK13[p.s]]; return is(s.f + s.v + s.e); }
  if ((m = /^How many (faces|vertices|edges) do (\d) ([\w ]+)s and a pyramid have in all\?$/.exec(Q))) return is(N(m[2]) * of13(m[3], m[1]) + of13("pyramid", m[1]));
  if ((m = /^How many (faces|vertices|edges) do (\d) ([\w ]+)s have in all\?$/.exec(Q))) return is(N(m[2]) * of13(m[3], m[1]));
  if ((m = /^How many more (faces|vertices|edges) than (faces|vertices|edges) do (\d) ([\w ]+)s have\?$/.exec(Q))) return is(N(m[3]) * (of13(m[4], m[1]) - of13(m[4], m[2])));
  if (Q === "Which flat shape is a face of this solid shape?") { if (p?.kind !== "solid") throw new Error("no solid"); const k = SOL13[SOLK13[p.s]].k; return exactlyOne((o) => (k[o.replace(/^an? /, "")] ?? 0) > 0); }
  if ((m = /^How many (square|triangle|circle) faces do (\d) (\w+)s have in all\?$/.exec(Q))) return is(N(m[2]) * (SOL13[m[3]].k[m[1]] ?? 0));
  if ((m = /^(\w+) traces every face of (.+)\. How many (squares|triangles|circles) does \1 draw\?$/.exec(Q)) && !/ solid shape /.test(Q)) {
    const k = /^2 (\w+)s$/.exec(m[2]), l = k ? [k[1], k[1]] : m[2].split(" and ").map((x) => x.replace(/^an? /, "")), w = m[3].replace(/s$/, "");
    return is(sum(l.map((s) => SOL13[s].k[w] ?? 0)));
  }
  if ((m = /^(\w+) has (\d) (\w+)s and (\d) (\w+?)s? and traces the bottom face of each\. How many (squares|circles) does \1 draw\?$/.exec(Q))) {
    const bottom: Record<string, string> = { cube: "squares", pyramid: "squares", cylinder: "circles", cone: "circles" }; expect([bottom[m[3]], bottom[m[5]]]).toEqual([m[6], m[6]]); return is(N(m[2]) + N(m[4]));
  }
  if ((m = /^(\w+) traces every face of (\d) pyramids\. How many more triangles than squares does \1 draw\?$/.exec(Q))) return is(N(m[2]) * (SOL13.pyramid.k.triangle - SOL13.pyramid.k.square));
  if ((m = /^\w+ traces every face of a solid shape and gets (.+)\. How many (vertices|edges) does the solid shape have\?$/.exec(Q))) {
    const s = ({ "1 square and 4 triangles": "pyramid", "6 squares": "cube", "6 rectangles, not all squares": "rectangular prism" } as Record<string, string>)[m[1]]; expect(s).toBeDefined(); return is(of13(s, m[2]));
  }
  // ---- 13-5: tiling ----
  if ((m = /^(\w+) covers this rectangle with squares, with no gaps and no overlaps\. How many more squares does \1 need\?$/.exec(Q))) { const s = shOf(p); grid13(s); return is((s.gone ?? []).length); }
  if (Q === "How many rows of squares cover this rectangle, and how many squares are in each row?") { const [w, h] = grid13(shOf(p)); return exactlyOne((o) => o === `${h} rows of ${w}`); }
  if (Q === "Which rectangle is covered with squares of the same size, with no gaps?") return exactlyOne((o) => { const s = shOf(OP(o)); if (s.shape !== "rect" || (s.gone ?? []).length) return false; try { grid13(s); return true; } catch { return false; } });
  if (Q === "Squares cover the first row and the first column of this rectangle. How many squares will cover the whole rectangle?") {
    const s = shOf(p); if (s.shape !== "rect") throw new Error("no rectangle"); expect(s.parts.length - 1).toBe(s.w + s.h - 1); expect(Math.abs(sum(sizes13(s)) - s.w * s.h)).toBeLessThan(1e-9); return is(s.w * s.h);
  }
  if ((m = /^Rectangle A is covered by (\d) rows of (\d) squares\. Rectangle B is covered by (\d) rows of (\d) squares\. How many more squares does rectangle A have\?$/.exec(Q))) return is(N(m[1]) * N(m[2]) - N(m[3]) * N(m[4]));
  if (Q === "How many squares are in this rectangle?") { const [w, h] = grid13(shOf(p)); return is(w * h); }
  if ((m = /^Which addition counts the squares in this rectangle (row|column) by \1\?$/.exec(Q))) { const [w, h] = grid13(shOf(p)), [a, k] = m[1] === "row" ? [w, h] : [h, w]; return exactlyOne((o) => o === reps(a, k).join(" + ")); }
  if ((m = /^A rectangle is covered by (\d) rows of squares, (\d+) squares in all\. How many squares are in each row\?$/.exec(Q))) { expect(N(m[2]) % N(m[1])).toBe(0); return is(N(m[2]) / N(m[1])); }
  // ---- 13-6 to 13-8: equal shares ----
  if (Q === "What are the equal parts of this shape called?") { const s = shOf(p), n = s.parts.length; return exactlyOne((o) => o === (eq13(s) ? ["", "", "halves", "thirds", "fourths"][n] : "Not equal parts")); }
  if ((m = /^(?:Which shape is cut into|Only one of these is cut into) (thirds|fourths)(?:\?|\. Which one\?)$/.exec(Q))) return exactlyOne((o) => fair13(shOf(OP(o)), SG13[m![1]]));
  if (Q === "How much of this shape is shaded?") { const s = shOf(p); expect(eq13(s)).toBe(true); return exactlyOne((o) => o === fr13((s.shade ?? []).length, s.parts.length)); }
  if ((m = /^How many more (thirds|fourths) must be shaded to shade the whole shape\?$/.exec(Q))) { const s = shOf(p); expect(fair13(s, SG13[m[1]])).toBe(true); return is(s.parts.length - (s.shade ?? []).length); }
  if ((m = /^Which is the (biggest|smallest) part of the same \w+: (.+), (.+) or (.+)\?$/.exec(Q))) { const l = [m[2], m[3], m[4]]; expect(bag(l.map((x) => SG13[x.split(" ")[1]]))).toBe("2,3,4"); return exactlyOne((o) => o === (m![1] === "biggest" ? "one half" : "one fourth")); }
  if ((m = /^(\w+) cuts an? [\w ]+ into (thirds|fourths), in strips\. How many straight cuts does \1 make\?$/.exec(Q))) return is(SG13[m[2]] - 1);
  if ((m = /^(\w+) cuts a rectangle into (thirds|fourths)\. Then \1 cuts each (third|fourth) into (\d) equal parts\. How many equal parts are there now\?$/.exec(Q))) return is(SG13[m[2]] * N(m[4]));
  if ((m = /^\w+ wants to cut this into (thirds|fourths)\. What is wrong\?$/.exec(Q))) { const s = shOf(p), n = SG13[m[1]], k = s.parts.length; return exactlyOne((o) => o === (k > n ? "Too many parts" : k < n ? "Too few parts" : eq13(s) ? "It is right" : "Unequal parts")); }
  if ((m = /^A rectangle of (\d+) squares is cut into (halves|thirds|fourths)\. How many squares are in each (half|third|fourth)\?$/.exec(Q))) { expect(N(m[1]) % SG13[m[2]]).toBe(0); return is(N(m[1]) / SG13[m[2]]); }
  if ((m = /^Each (half|third|fourth) of a rectangle is (\d) squares\. How many squares make the whole rectangle\?$/.exec(Q))) return is(SG13[m[1]] * N(m[2]));
  if (Q === "Here are 4 ways to cut a square. Which one does NOT make thirds?") {
    const ss = opts.map((o) => shOf(OP(o))); for (const s of ss) expect(s.shape === "rect" && s.w === s.h && s.parts.length === 3).toBe(true);
    expect(new Set(ss.map((s) => JSON.stringify(s.parts))).size).toBe(4); return exactlyOne((o) => !fair13(shOf(OP(o)), 3));
  }
  if ((m = /^(\w+) cuts (square|rectangle) A into (thirds|fourths)\. (\w+) cuts \2 B, the same size, into \3 another way\. Whose \3 are bigger\?$/.exec(Q))) {
    const [a, b] = shares(); expect(fair13(a, SG13[m[3]]) && fair13(b, SG13[m[3]])).toBe(true); expect(total13(a)).toBe(total13(b)); expect(JSON.stringify(a.parts)).not.toBe(JSON.stringify(b.parts));
    return exactlyOne((o) => o === "The same size");
  }
  if (Q === "How many of these squares are cut into thirds?") return is(shares().filter((s) => fair13(s, 3)).length);
  if (Q === "Which two squares are cut into thirds?") { const ok = shares().map((s, i) => (fair13(s, 3) ? L[i] : "")).filter(Boolean); return exactlyOne((o) => o === ok.join(" and ")); }
  if ((m = /^Which shape has (one|two|three|a) (half|third|fourth|thirds|fourths) shaded\?$/.exec(Q))) {
    const n = SG13[m[2]], k = m[1] === "a" ? 1 : NW13.indexOf(m[1]); return exactlyOne((o) => { const s = shOf(OP(o)); return fair13(s, n) && (s.shade ?? []).length === k; });
  }
  if (Q === "What is the shaded part of this shape?") { const s = shOf(p), n = s.parts.length; expect((s.shade ?? []).length).toBe(1); return exactlyOne((o) => o === (eq13(s) ? `a ${["", "", "half", "third", "fourth"][n]}` : "Parts unequal")); }
  if (Q === "What part of this shape is NOT shaded?") { const s = shOf(p); expect(eq13(s)).toBe(true); return exactlyOne((o) => o === fr13(s.parts.length - (s.shade ?? []).length, s.parts.length)); }
  if ((m = /^(\w+) eats a (half|third|fourth) of a (\w+)\. (\w+) eats a (half|third|fourth) of a \3 of the same size\. Who eats (more|less)\?$/.exec(Q))) {
    const a = SG13[m[2]], b = SG13[m[5]]; expect(a).not.toBe(b); const big = a < b ? m[1] : m[4], small = a < b ? m[4] : m[1];
    return exactlyOne((o) => o === (m![6] === "more" ? big : small));
  }
  if ((m = /^How many (halves|thirds|fourths) are as much as (.+)\?$/.exec(Q))) {
    const n = SG13[m[1]], w = /^(\d) whole \w+$/.exec(m[2]), t = m[2] === "one half of a cake" ? (expect(n).toBe(4), 2) : w ? N(w[1]) * n : /^a whole \w+$/.test(m[2]) ? n : NaN; return is(t);
  }
  if ((m = /^(\w+) says the shaded part is a (third|fourth) of the shape\. Is \1 right\?$/.exec(Q))) {
    const s = shOf(p), n = s.parts.length; expect((s.shade ?? []).length).toBe(1);
    return exactlyOne((o) => o === (!eq13(s) ? "No, unequal" : n === SG13[m![2]] ? "Yes" : `No, a ${["", "", "half", "third", "fourth"][n]}`));
  }
  if ((m = /^(.+) share an? (\w+) equally\. What part of the \2 does each child get\?$/.exec(Q))) { const n = m[1].split(/, | and /).length; return exactlyOne((o) => o === `a ${["", "", "half", "third", "fourth"][n]}`); }
  if ((m = /^An? (\w+) is cut into (thirds|fourths)\. \w+ eats (one|two|three) (third|thirds|fourth|fourths)\. What part of the \1 is left\?$/.exec(Q))) { const n = SG13[m[2]]; expect(SG13[m[4]]).toBe(n); return exactlyOne((o) => o === fr13(n - NW13.indexOf(m![3]), n)); }
  if ((m = /^(\w+) shares an? (\w+) equally with (\d) friends?\. What part does each one get\?$/.exec(Q))) return exactlyOne((o) => o === `a ${["", "", "half", "third", "fourth"][N(m![3]) + 1]}`);
  if ((m = /^(\w+) cuts an? (\w+) into (thirds|fourths) and eats (one|two) (third|thirds|fourth|fourths)\. Which picture shows what is left\?$/.exec(Q))) {
    const n = SG13[m[3]], k = NW13.indexOf(m[4]); return exactlyOne((o) => { const s = shOf(OP(o)); return fair13(s, n) && (s.gone ?? []).length === k; });
  }
  if ((m = /^(\w+) has (\d) (\w+), each cut into (thirds|fourths)\. \1 gives away (\d+) \4\. How many \4 are left\?$/.exec(Q))) return is(N(m[2]) * SG13[m[4]] - N(m[5]));
  if ((m = /^(?:One|Each|An?) (half|third|fourth) of an? (\w+) (?:is|has) (\d) (squares|olives|berries)(?: on it, and every part has the same)?\. How many \4 (?:is|are on) the whole \2\?$/.exec(Q))) return is(SG13[m[1]] * N(m[3]));
  return null;
}

/** Topic 14 (lengths, perimeter, number lines, a measuring tape): every answer worked out again from the words and the
 * picture's data; null for a question that is not Topic 14's. */
const PL14: Record<string, string> = { inch: "inches", foot: "feet", yard: "yards", centimeter: "centimeters", meter: "meters" };
const AB14: Record<string, string> = { inches: "in", feet: "ft", yards: "yd", centimeters: "cm", meters: "m" };
/** The value of ? that makes an equation like "? − 17 = 85" true (null: none or more than one). */
function solve14(eq: string): number | null {
  const side = (s: string, x: number) => { const t = s.trim().split(" ").map((w) => (w === "?" ? String(x) : w)); let v = N(t[0]); for (let i = 1; i < t.length; i += 2) v += (t[i] === "+" ? 1 : -1) * N(t[i + 1]); return v; };
  const [l, r] = eq.split(" = "), ok = [];
  for (let x = 0; x <= 300; x++) if (side(l, x) === side(r, x)) ok.push(x);
  return ok.length === 1 ? ok[0] : null;
}
function checkT14(q: Question): boolean | null {
  const opts = [q.answer, ...q.wrong.map((w) => w.option)], p = q.pic as CountPic | undefined, Q = q.question;
  const exactlyOne = (ok: (o: string) => boolean) => { expect(opts.filter(ok), Q).toEqual([q.answer]); return true; };
  const is = (n: number) => { expect(Number.isInteger(n) && n >= 0, `${Q}: ${n}`).toBe(true); return exactlyOne((o) => /^\d+$/.test(o) && N(o) === n); };
  const unit = (u: string) => expect(Object.keys(AB14), Q).toContain(u);
  const nums = (o: string) => (o.match(/\d+/g) ?? []).map(Number).sort((a, b) => a - b).join(",");
  /** An equation with ? that gives `want` and is written with the story's two numbers. */
  const eqFor = (want: number, x: number, y: number) => exactlyOne((o) => solve14(o) === want && nums(o) === [x, y].sort((a, b) => a - b).join(","));
  const tri = (a: number, b: number, c: number) => expect(a + b > c && a + c > b && b + c > a, Q).toBe(true);
  let m: RegExpExecArray | null;
  // ---- 14-1: how much longer or shorter ----
  if ((m = /^The (\w+) (\w+) is (\d+) (\w+) long\. The (\w+) \2 is (\d+) \4 long\. How many \4 shorter is the \5 \2\?$/.exec(Q))) {
    unit(m[4]); const [a, b] = [N(m[3]), N(m[6])];
    if (p) expect(p.kind === "barCmp" && p.big === a && p.small === b && p.ask === "diff" && p.names[0] === m[1] && p.names[1] === m[5], Q).toBe(true);
    return is(a - b);
  }
  if ((m = /^(.+) is (\d+) (\w+) tall\. (.+) is (\d+) \3 tall\. How many \3 (taller|shorter) is (.+) than (.+)\?$/.exec(Q))) {
    unit(m[3]); const h: Record<string, number> = { [m[1].toLowerCase()]: N(m[2]), [m[4].toLowerCase()]: N(m[5])}, [x, y] = [h[m[7].toLowerCase()], h[m[8].toLowerCase()]];
    expect(x !== undefined && y !== undefined, Q).toBe(true);
    return is(m[6] === "taller" ? x - y : y - x);
  }
  if ((m = /^The red (\w+) is (\d+) (\w+) long, the blue one (\d+), the green one (\d+) and the yellow one (\d+)\. Which two \1s differ by (\d+) \3\?$/.exec(Q))) {
    unit(m[3]); const L: Record<string, number> = { red: N(m[2]), blue: N(m[4]), green: N(m[5]), yellow: N(m[6]) }, d = N(m[7]);
    const all = Object.keys(L).flatMap((a, i) => Object.keys(L).slice(i + 1).map((b) => Math.abs(L[a] - L[b])));
    expect(all.filter((x) => x === d).length, Q).toBe(1);
    return exactlyOne((o) => { const [a, b] = o.toLowerCase().split(" and "); return Math.abs(L[a] - L[b]) === d; });
  }
  if ((m = /^The (\w+) is (\d+) (\w+) long\. Two (\w+), (\d+) \3 and (\d+) \3 long, lie end to end along it\. How many \3 shorter are the two \4 together than the \1\?$/.exec(Q))) { unit(m[3]); return is(N(m[2]) - N(m[5]) - N(m[6])); }
  if ((m = /^The red (\w+) is (\d+) (\w+) long\. The blue \1 is (\d+) \3 shorter than the red \1\. The green \1 is (\d+) \3 long\. How many \3 longer is the blue \1 than the green \1\?$/.exec(Q))) { unit(m[3]); return is(N(m[2]) - N(m[4]) - N(m[5])); }
  // ---- 14-1: length stories ----
  if ((m = /^(\w+) has (an?) (\d+)-(\w+) (\w+) and (an?) (\d+)-\4 \5\. \1 joins them end to end\. How many (\w+) long are they together\?$/.exec(Q))) {
    expect(PL14[m[4]], Q).toBe(m[8]); const art = (n: string) => (/^(8|11|18)/.test(n) && !/^1[^18]/.test(n) ? "an" : "a");
    expect([m[2], m[6]], Q).toEqual([art(m[3]), art(m[7])]);
    return is(N(m[3]) + N(m[7]));
  }
  if ((m = /^A (\w+) is (\d+) (\w+) long\. (\w+) cuts it into two pieces\. One piece is (\d+) \3 long\. How many \3 long is the other piece\?$/.exec(Q))) { unit(m[3]); return is(N(m[2]) - N(m[5])); }
  if ((m = /^(\w+) lays three pieces of ([\w ]+) end to end: (\d+) (\w+), (\d+) \4 and (\d+) \4\. How many \4 long are they in all\?$/.exec(Q))) { unit(m[4]); return is(N(m[3]) + N(m[5]) + N(m[6])); }
  if ((m = /^A (\w+) is (\d+) (\w+) long\. (\w+) cuts off (\d+) \3\. Which equation can you use to find how long the rest is\?$/.exec(Q))) { unit(m[3]); return eqFor(N(m[2]) - N(m[5]), N(m[2]), N(m[5])); }
  if ((m = /^(\w+) has (\d+) (\w+) of ([\w ]+)\. \1 buys (\d+) \3 more, then uses (\d+) \3\. How many \3 of \4 are left\?$/.exec(Q))) { unit(m[3]); return is(N(m[2]) + N(m[5]) - N(m[6])); }
  if ((m = /^A ([\w ]+) has three parts\. Two of them are (\d+) (\w+) and (\d+) \3 long\. The whole \1 is (\d+) \3 long\. How many \3 long is the third part\?$/.exec(Q))) { unit(m[3]); return is(N(m[5]) - N(m[2]) - N(m[4])); }
  // ---- 14-1: perimeter (pictures: the labels give the lengths) ----
  const lab = (t: string) => { const x = /^(\d+) (\w+)$/.exec(t); return x ? [N(x[1]), x[2]] as [number, string] : null; };
  const rectPts = (pts: [number, number][]) => pts.length === 4 && pts[0][1] === pts[1][1] && pts[1][0] === pts[2][0] && pts[2][1] === pts[3][1] && pts[3][0] === pts[0][0];
  if ((m = /^How many (inches|centimeters) is the perimeter of the (rectangle|square|triangle|shape)\?$/.exec(Q))) {
    if (p?.kind !== "peri") throw new Error(`no peri picture: ${Q}`);
    const L = p.labels.map(lab), ab = AB14[m[1]];
    for (const l of L) if (l) expect(l[1], Q).toBe(ab);
    expect(p.labels.length, Q).toBe(p.pts.length);
    if (m[2] === "rectangle") { expect(rectPts(p.pts), Q).toBe(true); const v = [0, 1, 2, 3].map((i) => (L[i] ?? L[(i + 2) % 4])![0]); expect(v[0] === v[2] && v[1] === v[3]).toBe(true); return is(v.reduce((a, b) => a + b, 0)); }
    if (m[2] === "square") { expect(rectPts(p.pts) && p.pts[1][0] - p.pts[0][0] === p.pts[2][1] - p.pts[1][1], Q).toBe(true); const s = L.find((x) => x)!; return is(4 * s[0]); }
    expect(L.every((x) => x), Q).toBe(true);
    if (m[2] === "triangle") { expect(L.length).toBe(3); tri(L[0]![0], L[1]![0], L[2]![0]); }
    return is(L.reduce((a, x) => a + x![0], 0));
  }
  if (Q === "Which addition finds the perimeter of the rectangle?") {
    if (p?.kind !== "peri") throw new Error("no peri picture"); expect(rectPts(p.pts)).toBe(true);
    const v = [0, 1, 2, 3].map((i) => (lab(p.labels[i]) ?? lab(p.labels[(i + 2) % 4]))![0]).sort((a, b) => a - b).join(",");
    return exactlyOne((o) => /^\d+( \+ \d+)*$/.test(o) && o.split(" + ").map(Number).sort((a, b) => a - b).join(",") === v);
  }
  if ((m = /^The perimeter is (\d+) (inches|centimeters)\. How many \2 is the side with the question mark\?$/.exec(Q))) {
    if (p?.kind !== "peri") throw new Error("no peri picture");
    const P = N(m[1]), k = p.labels.indexOf("?"), L = p.labels.map(lab);
    expect(k >= 0 && p.labels.filter((x) => x === "?").length === 1, Q).toBe(true);
    for (const l of L) if (l) expect(l[1], Q).toBe(AB14[m[2]]);
    if (p.labels.includes("")) { // a rectangle: each side equal to the one opposite it
      expect(rectPts(p.pts), Q).toBe(true); const o = L[(k + 1) % 4] ?? L[(k + 3) % 4]; expect(o, Q).toBeTruthy();
      expect(p.labels[(k + 2) % 4], Q).toBe(""); expect((P - 2 * o![0]) % 2).toBe(0);
      return is((P - 2 * o![0]) / 2);
    }
    return is(P - L.reduce((a, x) => a + (x ? x[0] : 0), 0));
  }
  if (/^The dots are 1 (centimeter|inch) apart\. Find the perimeter in (centimeters|inches)\.$/.test(Q)) {
    if (p?.kind !== "geo") throw new Error("no geo picture"); const pts = p.shape.pts;
    expect(p.shape.over, Q).toBe(true);
    return is(pts.reduce((a, pt, i) => { const n = pts[(i + 1) % pts.length]; expect(pt[0] === n[0] || pt[1] === n[1]).toBe(true); return a + Math.abs(n[0] - pt[0]) + Math.abs(n[1] - pt[1]); }, 0));
  }
  if ((m = /^A rectangle is (\d+) (\w+) long and (\d+) \2 wide\. A square has sides of (\d+) \2\. How many \2 longer is the square's perimeter than the rectangle's\?$/.exec(Q))) { unit(m[2]); return is(4 * N(m[4]) - 2 * (N(m[1]) + N(m[3]))); }
  if ((m = /^A triangle has sides of (\d+), (\d+) and (\d+) (\w+)\. A square has sides of (\d+) \4\. Which has the longer perimeter, and by how much\?$/.exec(Q))) {
    unit(m[4]); const [a, b, c, s] = [m[1], m[2], m[3], m[5]].map(N), T = a + b + c, S = 4 * s; tri(a, b, c); expect(S).not.toBe(T);
    return exactlyOne((o) => o === `${S > T ? "The square" : "The triangle"}, by ${Math.abs(S - T)} ${AB14[m![4]]}`);
  }
  if ((m = /^A garden is a rectangle, (\d+) (\w+) long and (\d+) \2 wide\. How many \2 of fence go all the way around it\?$/.exec(Q))) { unit(m[2]); return is(2 * (N(m[1]) + N(m[3]))); }
  if ((m = /^A flag is a triangle with sides of (\d+), (\d+) and (\d+) (\w+)\. How many \4 of trim go all the way around it\?$/.exec(Q))) { unit(m[4]); tri(N(m[1]), N(m[2]), N(m[3])); return is(N(m[1]) + N(m[2]) + N(m[3])); }
  if ((m = /^(\w+) walks once around a park shaped like a rectangle, (\d+) (\w+) long and (\d+) \3 wide\. How many \3 does \1 walk\?$/.exec(Q))) { unit(m[3]); return is(2 * (N(m[2]) + N(m[4]))); }
  if ((m = /^(\w+) puts tape all the way around a square tile with sides of (\d+) (\w+)\. How many \3 of tape does \1 use\?$/.exec(Q))) { unit(m[3]); return is(4 * N(m[2])); }
  if ((m = /^(\w+) puts a fence around a garden shaped like a rectangle, (\d+) (\w+) long and (\d+) \3 wide\. (\d+) \3 of fence are up already\. How many more \3 of fence are needed\?$/.exec(Q))) { unit(m[3]); return is(2 * (N(m[2]) + N(m[4])) - N(m[5])); }
  if ((m = /^A flower bed is a triangle\. Its border, all the way around, is (\d+) (\w+) long\. Two sides are (\d+) \2 and (\d+) \2\. How many \2 long is the third side\?$/.exec(Q))) {
    unit(m[2]); const c = N(m[1]) - N(m[3]) - N(m[4]); tri(N(m[3]), N(m[4]), c); return is(c);
  }
  // ---- 14-2: the bigger or the smaller length unknown ----
  if ((m = /^The blue (\w+) is (\d+) (\w+) long\. The red \1 is (\d+) \3 longer than the blue \1\. How many \3 long is the red \1\?$/.exec(Q))) {
    unit(m[3]); const [s, d] = [N(m[2]), N(m[4])];
    if (p) expect(p.kind === "barCmp" && p.big === s + d && p.small === s && p.ask === "big" && p.names.join() === "red,blue", Q).toBe(true);
    return is(s + d);
  }
  if ((m = /^The ([\w ]+) is (\d+) (\w+) tall\. The ([\w ]+) is (\d+) \3 shorter than the \1\. How many \3 tall is the \4\?$/.exec(Q))) { unit(m[3]); return is(N(m[2]) - N(m[5])); }
  if ((m = /^The red (\w+) is (\d+) (\w+) shorter than the blue \1\. The red \1 is (\d+) \3 long\. How many \3 long is the blue \1\?$/.exec(Q))) {
    unit(m[3]); const [d, s] = [N(m[2]), N(m[4])];
    if (p) expect(p.kind === "barCmp" && p.big === s + d && p.small === s && p.ask === "big" && p.names.join() === "blue,red", Q).toBe(true);
    return is(s + d);
  }
  if ((m = /^The red (\w+) is (\d+) (\w+) shorter than the blue \1\. The red \1 is (\d+) \3 long\. Which equation can you use to find the blue \1's length\?$/.exec(Q))) { unit(m[3]); return eqFor(N(m[2]) + N(m[4]), N(m[2]), N(m[4])); }
  if ((m = /^The green (\w+) is (\d+) (\w+) long\. The blue \1 is (\d+) \3 longer than the green \1\. The red \1 is (\d+) \3 shorter than the blue \1\. How many \3 long is the red \1\?$/.exec(Q))) { unit(m[3]); return is(N(m[2]) + N(m[4]) - N(m[5])); }
  if ((m = /^(\w+) is (\d+) (inches|centimeters) shorter than \1's dad\. \1 is (\d+) \3 tall\. How many \3 tall is \1's dad\?$/.exec(Q))) return is(N(m[2]) + N(m[4]));
  // ---- 14-3: the change or the start unknown ----
  if ((m = /^A ([\w ]+) was (\d+) (\w+) tall\. Now it is (\d+) \3 tall\. How many \3 did it grow\?$/.exec(Q))) {
    unit(m[3]); const [a, b] = [N(m[2]), N(m[4])];
    if (p) expect(p.kind === "bar" && p.parts.length === 2 && p.parts[0] === a && p.parts[0] + p.parts[1] === b && p.ask === 1, Q).toBe(true);
    return is(b - a);
  }
  if ((m = /^A (\w+) was (\d+) (\w+) long\. (\w+) cut some off\. Now it is (\d+) \3 long\. How many \3 did \4 cut off\?$/.exec(Q))) { unit(m[3]); return is(N(m[2]) - N(m[5])); }
  if ((m = /^(\w+) cut (\d+) (\w+) off an? (\w+), then tied on (\d+) \3\. Now the \4 is (\d+) \3 long\. How many \3 long was the \4 at first\?$/.exec(Q))) { unit(m[3]); expect(N(m[6]) - N(m[5])).toBeGreaterThan(0); return is(N(m[6]) - N(m[5]) + N(m[2])); }
  if ((m = /^(\w+) cut (\d+) (\w+) off an? (\w+)\. Now the \4 is (\d+) \3 long\. How many \3 long was the \4 at first\?$/.exec(Q))) { unit(m[3]); return is(N(m[5]) + N(m[2])); }
  if ((m = /^Workers made a (\w+) (\d+) (\w+) longer\. Now it is (\d+) \3 long\. How many \3 long was the \1 before\?$/.exec(Q))) { unit(m[3]); return is(N(m[4]) - N(m[2])); }
  if ((m = /^A (\w+) was (\d+) (\w+) long\. (\w+) cut off (\d+) \3, then cut off some more\. Now it is (\d+) \3 long\. How many \3 did \4 cut off the second time\?$/.exec(Q))) { unit(m[3]); return is(N(m[2]) - N(m[5]) - N(m[6])); }
  // ---- 14-4: number lines with equal spaces ----
  const line = () => {
    if (p?.kind !== "nline") throw new Error(`no number line: ${Q}`);
    const stops = p.steps.reduce((l, k) => [...l, l[l.length - 1] + k], [p.start]);
    expect(Math.min(...stops) >= p.from && Math.max(...stops) <= p.to, Q).toBe(true);
    return { ...p, endV: stops[stops.length - 1], sum: p.steps.reduce((a, b) => a + b, 0) };
  };
  if ((m = /^What is (\d+) ([+−]) (\d+)\? Use the number line\.$/.exec(Q))) {
    const L = line(), [a, b] = [N(m[1]), N(m[3])], sg = m[2] === "+" ? 1 : -1;
    expect(L.start === a && L.sum === sg * b && !L.end && L.askStep === undefined && L.steps.every((k) => Math.sign(k) === sg), Q).toBe(true);
    expect(L.steps[0], Q).toBe(sg * 10 * Math.floor(b / 10));
    return is(a + sg * b);
  }
  if (Q === "What number is the jump with the question mark?") { const L = line(); expect(L.end && L.askStep !== undefined, Q).toBe(true); return is(L.steps[L.askStep!]); }
  if (Q === "Which equation does the number line show?") {
    const L = line(); expect(L.end && L.sum > 0, Q).toBe(true);
    return exactlyOne((o) => o === `${L.start} + ${L.sum} = ${L.endV}`);
  }
  if ((m = /^The number line counts up from (\d+) to (\d+)\. What is \2 − \1\?$/.exec(Q))) {
    const L = line(); expect(L.start === N(m[1]) && L.endV === N(m[2]) && L.end && L.steps.every((k) => k > 0), Q).toBe(true);
    return is(N(m[2]) - N(m[1]));
  }
  // ---- 14-5: a measuring tape ----
  const tape = () => { if (p?.kind !== "tape") throw new Error(`no tape: ${Q}`); for (const it of p.items) expect(it.from >= p.from && it.from + it.len <= p.to && Number.isInteger(it.len), Q).toBe(true); return p; };
  if ((m = /^How many (centimeters|inches) long is the ribbon\? Use the measuring tape\.$/.exec(Q))) { const T = tape(); expect(T.items.length === 1 && T.items[0].t === "ribbon" && AB14[m[1]] === T.unit, Q).toBe(true); return is(T.items[0].len); }
  if ((m = /^How many (centimeters|inches) longer is the ribbon than the (\w+)\?$/.exec(Q))) {
    const T = tape(), r = T.items.find((x) => x.t === "ribbon"), o = T.items.find((x) => x.t === m![2]); expect(T.unit === AB14[m[1]] && T.items.length === 2 && !!r && !!o, Q).toBe(true);
    return is(r!.len - o!.len);
  }
  if ((m = /^The two ribbons lie end to end on the measuring tape\. How many (centimeters|inches) long are they together\?$/.exec(Q))) {
    const T = tape(), [a, b] = T.items; expect(T.items.length === 2 && b.from === a.from + a.len && T.unit === AB14[m[1]], Q).toBe(true); return is(a.len + b.len);
  }
  if (Q === "1 meter is 100 centimeters. How many more centimeters of ribbon would make 1 meter?") { const T = tape(); expect(T.items.length === 1 && T.unit === "cm", Q).toBe(true); return is(100 - T.items[0].len); }
  if (Q === "1 yard is 36 inches. How many more inches of ribbon would make 1 yard?") { const T = tape(); expect(T.items.length === 1 && T.unit === "in", Q).toBe(true); return is(36 - T.items[0].len); }
  return null;
}

/** Topic 15: votes and lengths read back from the words (lists, clues) and the pictures (line plots, bars, tables,
 * picture graphs), every answer worked out again. */
const lenW15 = (v: number, u: string) => `${v} ${u === "in" ? (v === 1 ? "inch" : "inches") : v === 1 ? "centimeter" : "centimeters"}`;
const UNIT15: Record<string, string> = { inch: "in", inches: "in", centimeter: "cm", centimeters: "cm" };
const PL15 = new Map(Object.entries(NOUN).map(([t, [one, pl]]) => [pl, [t, one]]));
/** "pears 17, peaches 13, grapes 9 and plums 6" or "6 for lanterns, 4 for coins and 8 for stars" → kind → number. */
const votes15 = (s: string) => {
  const v = new Map<string, number>();
  if (/\d+ for /.test(s)) for (const x of s.matchAll(/(\d+) for ([a-z]+)/g)) v.set(x[2], N(x[1]));
  else for (const x of s.matchAll(/([a-z]+) (\d+)/g)) { expect(x[1]).not.toBe("and"); v.set(x[1], N(x[2])); }
  return v;
};
/** Clue sentences → kind → number (worked out in any order). */
function clue15(text: string): Map<string, number> {
  const v = new Map<string, number>(), rules: (() => boolean)[] = []; let all: number | undefined, rest: string | undefined;
  const lo = (s: string) => s.toLowerCase();
  for (const s of text.split(/\. |\.$/).filter(Boolean)) {
    let m: RegExpExecArray | null;
    if ((m = /^The class voted: (.+)$/.exec(s))) { for (const [k, x] of votes15(m[1])) v.set(k, x); continue; }
    if ((m = /^(\d+) children voted$/.exec(s))) { all = N(m[1]); continue; }
    if ((m = /^The rest voted for (\w+)$/.exec(s))) { rest = m[1]; continue; }
    if ((m = /^(\w+) got (\d+) votes?$/.exec(s))) { v.set(lo(m[1]), N(m[2])); continue; }
    if ((m = /^(\w+) got as many votes as (\w+) and (\w+) together$/.exec(s))) { const [a, b, c] = [lo(m[1]), m[2], m[3]]; rules.push(() => (v.has(b) && v.has(c) ? (v.set(a, v.get(b)! + v.get(c)!), true) : false)); continue; }
    if ((m = /^(\w+) got as many votes as (\w+)$/.exec(s))) { const [a, b] = [lo(m[1]), m[2]]; rules.push(() => (v.has(b) ? (v.set(a, v.get(b)!), true) : false)); continue; }
    if ((m = /^(\w+) got (\d+) (more|fewer) votes than (\w+)$/.exec(s))) { const [a, k, b] = [lo(m[1]), N(m[2]) * (m[3] === "more" ? 1 : -1), m[4]]; rules.push(() => (v.has(b) ? (v.set(a, v.get(b)! + k), true) : false)); continue; }
    throw new Error(`a clue this test cannot read: ${s}`);
  }
  for (let pass = 0; pass < 4; pass++) for (let i = rules.length - 1; i >= 0; i--) if (rules[i]()) rules.splice(i, 1);
  expect(rules.length, text).toBe(0);
  if (rest) { expect(all, text).toBeDefined(); v.set(rest, all! - sum([...v.values()])); }
  for (const x of v.values()) expect(x >= 1, text).toBe(true);
  return v;
}
/** What a data picture shows: kind → number (bars by their words, picture graphs and tally charts by their things). */
const dataOf15 = (p: CountPic): Map<string, number> => {
  if (p.kind === "bars") return new Map(p.labels.map((l, i) => [l.toLowerCase(), p.vals[i]]));
  if (p.kind === "table") return new Map(p.rows.map(([l, n]) => [l.toLowerCase(), n]));
  if (p.kind === "graph" || p.kind === "tally") return new Map(p.rows.map(([t, n]) => [NOUN[t][1], n]));
  throw new Error(`no data in ${p.kind}`);
};
const sameData15 = (a: Map<string, number>, b: Map<string, number>) => a.size === b.size && [...a].every(([k, x]) => b.get(k) === x);

function checkT15(q: Question): boolean | null {
  const opts = [q.answer, ...q.wrong.map((w) => w.option)], p = q.pic as CountPic | undefined, Q = q.question;
  const exactlyOne = (ok: (o: string) => boolean) => { expect(opts.filter(ok), Q).toEqual([q.answer]); return true; };
  const is = (n: number) => { expect(Number.isInteger(n) && n >= 0, `${Q}: ${n}`).toBe(true); return exactlyOne((o) => /^\d+$/.test(o) && N(o) === n); };
  const pickData = (want: Map<string, number>) => { expect(q.optionPics, Q).toBeDefined(); return exactlyOne((o) => sameData15(dataOf15(q.optionPics![o] as CountPic), want)); };
  let m: RegExpExecArray | null;
  // ---- line plots: the X's of the picture, or a list of lengths in the words ----
  if (p?.kind === "lplot" || /measured \d+ \w+ to the nearest|lengths in \w+'s list/.test(Q)) {
    const lp = p?.kind === "lplot" ? p : undefined, at = (v: number) => (lp && v >= lp.from && v <= lp.to ? lp.xs[v - lp.from] : 0), vs = lp ? lp.xs.map((_, i) => lp.from + i) : [];
    const list = (m = /: ([\d, ]+)\. /.exec(Q)) ? m[1].split(", ").map(N) : [], inL = (v: number) => list.filter((x) => x === v).length;
    const unitOf = (w: string) => { const u = UNIT15[w]; expect(u, Q).toBeDefined(); if (lp) expect(lp.unit, Q).toBe(u); return u; };
    if ((m = /^The line plot shows the lengths of \w+'s (\w+)\. How many \1 are (\d+) (\w+) long\?$/.exec(Q))) { unitOf(m[3]); return is(at(N(m[2]))); }
    if ((m = /^The line plot shows the lengths of \w+'s (\w+)\. Which length do the most \1 have\?$/.exec(Q))) {
      const top = Math.max(...lp!.xs); expect(lp!.xs.filter((x) => x === top).length, Q).toBe(1); return exactlyOne((o) => o === lenW15(vs[lp!.xs.indexOf(top)], lp!.unit));
    }
    if ((m = /^The line plot shows the lengths of (\w+)'s (\w+)\. How many \2 did \1 measure in all\?$/.exec(Q))) return is(sum(lp!.xs));
    if ((m = /^The line plot shows the lengths of \w+'s (\w+)\. How many \1 are longer than (\d+) (\w+)\?$/.exec(Q))) { unitOf(m[3]); return is(sum(vs.filter((v) => v > N(m![2])).map(at))); }
    if ((m = /^The line plot shows the lengths of \w+'s (\w+)\. How many (\w+) longer is the longest (\w+) than the shortest \3\?$/.exec(Q))) {
      unitOf(m[2]); const has = vs.filter((v) => at(v) > 0); return is(has[has.length - 1] - has[0]);
    }
    if ((m = /^The line plot shows the lengths of \w+'s (\w+)\. How many more \1 are (shorter|longer) than (\d+) (\w+) than are (longer|shorter) than \3 \4\?$/.exec(Q))) {
      unitOf(m[4]); expect(m[2]).not.toBe(m[5]); const v = N(m[3]), side = (s: string) => sum(vs.filter((x) => (s === "shorter" ? x < v : x > v)).map(at));
      expect(side(m[2]) > side(m[5]), Q).toBe(true); return is(side(m[2]) - side(m[5]));
    }
    if ((m = /^\w+ measured (\d+) (\w+) to the nearest (inch|centimeter): [\d, ]+\. (.+)$/.exec(Q))) {
      expect(list.length, Q).toBe(N(m[1])); const rest = m[4];
      if ((m = /^How many X's go over (\d+) on the line plot\?$/.exec(rest))) return is(inL(N(m[1])));
      if (rest === "The line plot starts at the shortest length and ends at the longest. Which numbers does it show?") return exactlyOne((o) => o === `From ${Math.min(...list)} to ${Math.max(...list)}`);
      if (rest === "Which line plot shows them?") return exactlyOne((o) => { const P = q.optionPics![o] as CountPic; if (P.kind !== "lplot") return false; return list.every((x) => x >= P.from && x <= P.to) && P.xs.every((k, i) => k === inL(P.from + i)); });
      if ((m = /^(\w+)'s line plot has one mistake\. Which length has the wrong number of X's\?$/.exec(rest))) {
        const bad = vs.filter((v) => at(v) !== inL(v)); expect(bad.length, Q).toBe(1); expect(list.every((x) => x >= lp!.from && x <= lp!.to), Q).toBe(true); return exactlyOne((o) => o === lenW15(bad[0], lp!.unit));
      }
    }
    if ((m = /^The line plot shows (\d+) of the (\d+) lengths in \w+'s list: [\d, ]+\. Which length still needs an X\?$/.exec(Q))) {
      expect([N(m[1]) + 1, N(m[2]), sum(lp!.xs) + 1]).toEqual([list.length, list.length, list.length]);
      const bad = vs.filter((v) => at(v) !== inL(v)); expect(bad.length, Q).toBe(1); expect(inL(bad[0]) - at(bad[0]), Q).toBe(1); return exactlyOne((o) => o === lenW15(bad[0], lp!.unit));
    }
    if ((m = /^\w+ measured (\d+) (\w+)\. The X's over (\d+) are rubbed out\. How many \2 are \3 (\w+) long\?$/.exec(Q))) {
      unitOf(m[4]); const v = N(m[3]); expect(lp!.miss, Q).toBe(v); const n = N(m[1]) - sum(vs.filter((x) => x !== v).map(at)); expect(n).toBe(at(v)); return is(n);
    }
    return null;
  }
  // ---- clues: votes worked out from the sentences, then the picture answers (or one bar or row) ----
  if ((m = /^(.+\.) Which (picture|bar) graph is correct\?$/.exec(Q)) && !/^(?:The class voted for a favorite|\w+'s table)/.test(Q)) {
    const want = clue15(m[1]); expect(want.size, Q).toBe(3);
    for (const o of opts) expect((q.optionPics![o] as CountPic).kind, Q).toBe(m[2] === "picture" ? "graph" : "bars");
    return pickData(want);
  }
  if ((m = /^(.+\.) (?:Up to which number does the (\w+) bar go|How many pictures go in the (\w+) row)\?$/.exec(Q)) && !p) {
    const want = clue15(m[1]), name = m[2] ?? [...PL15].find(([, [, one]]) => one === m![3])![0]; expect(want.has(name), Q).toBe(true); return is(want.get(name)!);
  }
  // ---- votes in a list, and the graph or table made from them ----
  if ((m = /^(?:\w+'s table of votes for a favorite \w+|The class voted for a favorite \w+): ([a-z\d, ]+)\. (?:Which bar graph shows the same votes|\w+ draws a bar graph\. Which bar graph is correct)\?$/.exec(Q))) return pickData(votes15(m[1]));
  if ((m = /^\w+ drew a bar graph of these votes: ([a-z\d, ]+)\. Which bar is wrong\?$/.exec(Q)) || (m = /^The class voted: ([a-z\d, ]+)\. \w+ drew this picture graph\. Which row is wrong\?$/.exec(Q))) {
    const want = votes15(m[1]), have = dataOf15(p!), bad = [...want.keys()].filter((k) => want.get(k) !== have.get(k)); expect(bad.length, Q).toBe(1); expect(have.size, Q).toBe(want.size);
    return exactlyOne((o) => o === cap(bad[0]));
  }
  if ((m = /^The bar graph shows how the class voted for a favorite \w+\. \w+ made a table from it: ([a-z\d, ]+)\. Which number in the table is wrong\?$/.exec(Q))) {
    const want = votes15(m[1]), have = dataOf15(p!), bad = [...want.keys()].filter((k) => want.get(k) !== have.get(k)); expect(bad.length, Q).toBe(1); return exactlyOne((o) => o === cap(bad[0]));
  }
  if ((m = /^The class voted: ([a-z\d, ]+)\. \w+ has drawn three rows of the picture graph\. How many pictures go in the empty row\?$/.exec(Q))) {
    const want = votes15(m[1]), have = dataOf15(p!), empty = [...have].filter(([, n]) => n === 0); expect(empty.length, Q).toBe(1);
    for (const [k, n] of have) if (n) expect(want.get(k), Q).toBe(n);
    return is(want.get(empty[0][0])!);
  }
  // ---- a missing row or bar from the total ----
  if ((m = /^(\d+) children voted for a favorite festival thing\. \w+ has drawn three rows of the picture graph\. How many pictures go in the empty row\?$/.exec(Q))) {
    const have = [...dataOf15(p!).values()]; expect(have.filter((n) => n === 0).length, Q).toBe(1); return is(N(m[1]) - sum(have));
  }
  if ((m = /^(\d+) children voted for a favorite \w+\. \w+ has drawn every bar but (\w+)\. Up to which number does the \2 bar go\?$/.exec(Q))
    || (m = /^The bar graph shows how the class voted for a favorite \w+\. (\d+) children voted in all\. The (\w+) bar is not drawn\. How many children voted for \2\?$/.exec(Q))) {
    if (p?.kind !== "bars") throw new Error(`no bars: ${Q}`); expect(p.labels[p.ask!].toLowerCase(), Q).toBe(m[2]);
    return is(N(m[1]) - sum(p.vals.filter((_, j) => j !== p.ask)));
  }
  if ((m = /^(\d+) children voted for a favorite \w+\. The table lost the number for (\w+)\. Up to which number does the \2 bar go\?$/.exec(Q))) {
    if (p?.kind !== "table") throw new Error(`no table: ${Q}`); expect(p.rows[p.ask!][0].toLowerCase(), Q).toBe(m[2]);
    return is(N(m[1]) - sum(p.rows.filter((_, j) => j !== p.ask).map(([, n]) => n)));
  }
  // ---- tally charts turned into tables, bar graphs and picture graphs ----
  if ((m = /^The tally chart shows how the class voted for a favorite [\w ]+\. \w+ (?:turns it into a table\. Which number goes next to (\w+) in the table|makes a bar graph of it\. Up to which number does the (\w+) bar go|makes a picture graph of it, one picture for each vote\. How many pictures go in the (\w+) row)\?$/.exec(Q))) {
    const d = dataOf15(p!); if (p!.kind === "table") expect(p!.marks, Q).toBe(true);
    const name = m[1] ? m[1].toLowerCase() : m[2] ?? [...PL15].find(([, [, one]]) => one === m![3])![0]; expect(d.has(name), Q).toBe(true); return is(d.get(name)!);
  }
  if ((m = /^The tally chart shows how the class voted for a favorite festival thing\. (\w+) makes a picture graph of it, one picture for each vote\. How many pictures does \1 draw in all\?$/.exec(Q))) return is(sum([...dataOf15(p!).values()]));
  // ---- reading a bar graph or a picture graph ----
  if ((m = /^The (?:bar graph|picture graph) shows how the class voted for a favorite ([\w ]+)\. (.+)$/.exec(Q))) {
    const d = dataOf15(p!), what = m[1], rest = m[2], v = (k: string) => { expect(d.has(k), `${Q}: ${k}`).toBe(true); return d.get(k)!; }, all = sum([...d.values()]);
    if (p!.kind === "bars") expect(p!.ask, Q).toBeUndefined();
    if ((m = /^\w+ makes a table of the votes\. Which number goes next to (\w+)\?$/.exec(rest))) return is(v(m[1].toLowerCase()));
    if ((m = /^How many children voted for (\w+)\?$/.exec(rest))) return is(v(m[1]));
    if ((m = new RegExp(`^Which ${what} got the (most|fewest) votes\\?$`).exec(rest))) {
      const t = m[1] === "most" ? Math.max(...d.values()) : Math.min(...d.values()), ks = [...d].filter(([, n]) => n === t); expect(ks.length, Q).toBe(1); return exactlyOne((o) => o === cap(ks[0][0]));
    }
    if (rest === "How many children voted in all?") return is(all);
    if ((m = /^How many more children voted for (\w+) than for (\w+)\?$/.exec(rest))) return is(v(m[1]) - v(m[2]));
    if ((m = /^How many fewer children voted for (\w+) than for (\w+)\?$/.exec(rest))) return is(v(m[2]) - v(m[1]));
    if ((m = /^How many children did not vote for (\w+)\?$/.exec(rest))) return is(all - v(m[1]));
    if ((m = /^How many more children voted for (\w+) and (\w+) together than for (\w+) and (\w+) together\?$/.exec(rest))) return is(v(m[1]) + v(m[2]) - v(m[3]) - v(m[4]));
    if ((m = /^How many more children voted for (\w+) and (\w+) together than for (\w+)\?$/.exec(rest))) return is(v(m[1]) + v(m[2]) - v(m[3]));
    if ((m = /^How many more votes would (\w+) need to have as many as (\w+) and (\w+) together\?$/.exec(rest))) return is(v(m[2]) + v(m[3]) - v(m[1]));
    if ((m = new RegExp(`^Then (\\d+) more children vote for (\\w+)\\. Which ${what} has the most votes now\\?$`).exec(rest))) {
      const now = new Map(d); now.set(m[2], v(m[2]) + N(m[1])); const t = Math.max(...now.values()), ks = [...now].filter(([, n]) => n === t); expect(ks.length, Q).toBe(1); return exactlyOne((o) => o === cap(ks[0][0]));
    }
    if ((m = /^Which two (\w+) together got as many votes as (\w+)\?$/.exec(rest))) return exactlyOne((o) => { const [a, b] = o.toLowerCase().split(" and "); return a !== m![2] && b !== m![2] && v(a) + v(b) === v(m![2]); });
    if (/^Which sentence about the (?:bar|picture) graph is true\?$/.test(rest)) return exactlyOne((o) => {
      let s: RegExpExecArray | null;
      if ((s = /^(\w+) got (\d+) more votes? than (\w+)\.$/.exec(o))) return v(s[1].toLowerCase()) - v(s[3]) === N(s[2]);
      if ((s = /^(\w+) and (\w+) got the same number of votes\.$/.exec(o))) return v(s[1].toLowerCase()) === v(s[2]);
      if ((s = /^(\d+) children voted in all\.$/.exec(o))) return N(s[1]) === all;
      throw new Error(`a sentence this test cannot read: ${o}`);
    });
  }
  return null;
}

/** Topic 16: equal groups, arrays, division, three-digit adding and subtracting, fractions; every answer worked out
 * again from the trays, the array, the jumps, the columns, the parts of a shape, or the words. */
const ev16 = (e: string): number => {
  const t = e.trim().split(" ");
  let v = N(t[0]);
  for (let i = 1; i < t.length; i += 2) {
    const b = N(t[i + 1]);
    expect(Number.isInteger(b), e).toBe(true);
    if (t[i] === "+") v += b; else if (t[i] === "−") v -= b; else if (t[i] === "×") v *= b; else if (t[i] === "÷") { expect(v % b, e).toBe(0); v /= b; } else throw new Error(`no expression: ${e}`);
  }
  return v;
};
/** A sentence "L = R" that is true. */
const true16 = (o: string) => { const [l, r] = o.split(" = "); return r !== undefined && /^\d+$/.test(r) && /^\d+( [+−×] \d+)+$/.test(l) && ev16(l) === N(r); };
const terms16 = (e: string) => e.split(" = ")[0].split(/ [+−] /).map(N);
const FR16: Record<string, number> = { halves: 2, thirds: 3, fourths: 4, sixths: 6, eighths: 8, half: 2, third: 3, fourth: 4 };
const NAME16: Record<number, string> = { 2: "halves", 3: "thirds", 4: "fourths", 6: "sixths", 8: "eighths" };
/** A new ten or hundred in a + b, or a ten or hundred broken in a − b. */
const regroup16 = (a: number, b: number, op: string) => {
  const da = [a % 10, Math.floor(a / 10) % 10], db = [b % 10, Math.floor(b / 10) % 10];
  return op === "+" ? da[0] + db[0] >= 10 || da[1] + db[1] + (da[0] + db[0] >= 10 ? 1 : 0) >= 10 : da[0] < db[0] || da[1] - (da[0] < db[0] ? 1 : 0) < db[1];
};

function checkT16(q: Question, id: string): boolean | null {
  const opts = [q.answer, ...q.wrong.map((w) => w.option)], p = q.pic as CountPic | undefined, Q = q.question;
  const exactlyOne = (ok: (o: string) => boolean) => { expect(opts.filter(ok), Q).toEqual([q.answer]); return true; };
  const is = (n: number) => { expect(Number.isInteger(n) && n >= 0, `${Q}: ${n}`).toBe(true); return exactlyOne((o) => /^\d+$/.test(o) && N(o) === n); };
  const OP = (o: string) => (q.optionPics ?? {})[o] as CountPic;
  const grp = (x: CountPic | undefined = p) => { if (x?.kind !== "groups") throw new Error(`no trays: ${Q}`); expect(x.sizes.every((z) => z >= 1)).toBe(true); return { sizes: x.sizes, loose: x.loose ?? 0, all: sum(x.sizes) + (x.loose ?? 0), k: x.sizes.length, eq: x.sizes.every((z) => z === x.sizes[0]) && !x.loose }; };
  const equalG = (k: number, n: number, x: CountPic | undefined = p) => { const g = grp(x); expect([g.eq, g.k, g.sizes[0]], Q).toEqual([true, k, n]); return g; };
  const arr = (x: CountPic | undefined = p) => { if (x?.kind !== "array") throw new Error(`no array: ${Q}`); return x; };
  const shOf = (x: CountPic | undefined = p) => { if (x?.kind !== "share") throw new Error(`no share: ${Q}`); return x.s; };
  const shd = (s: Sh13) => (s.shade ?? []).length;
  const fr = (k: number, n: number) => `${k}/${n}`;
  const div = (s: number, n: number) => { expect(s % n, Q).toBe(0); return s / n; };
  const mulIs = (k: number, n: number) => exactlyOne((o) => o === `${k} × ${n} = ${k * n}`);
  let m: RegExpExecArray | null;
  // ---- 16-1: equal groups, repeated addition, multiplication ----
  if ((m = /^The groups show ([\d +]+) = (\d+)\. Which multiplication sentence means the same\?$/.exec(Q))) {
    const t = terms16(m[1]); expect(sum(t)).toBe(N(m[2])); equalG(t.length, t[0]); expect(opts.filter((o) => o === `${t[0]} × ${t.length} = ${N(m![2])}`), Q).toEqual([]); return exactlyOne((o) => true16(o) && o.startsWith(`${t.length} × ${t[0]} =`));
  }
  if ((m = /^What does (\d+) × (\d+) mean\?$/.exec(Q))) { expect(opts).not.toContain(`${m[2]} groups of ${m[1]}`); return exactlyOne((o) => o === `${m![1]} groups of ${m![2]}`); }
  if ((m = /^Which addition is the same as (\d+) × (\d+)\?$/.exec(Q))) { const [k, n] = [N(m[1]), N(m[2])]; expect(terms16(q.answer).every((x) => x === n)).toBe(true); return exactlyOne((o) => /^\d+( \+ \d+)+$/.test(o) && ev16(o) === k * n); }
  if (Q === "Can you write a multiplication sentence for these groups?") { const g = grp(); return exactlyOne((o) => o === (g.eq ? `Yes, ${g.k} × ${g.sizes[0]}` : "No, not equal")); }
  if ((m = /^(\d+) × (\d+) = (\d+)\. What is (\d+) × (\d+)\?( Use the array\.)?$/.exec(Q))) {
    expect(N(m[1]) * N(m[2])).toBe(N(m[3])); const [a, b] = [N(m[4]), N(m[5])];
    if (m[6]) { const A = arr(); expect(new Set([A.rows, A.cols])).toEqual(new Set([a, b])); expect(A.cover).toBeUndefined(); } return is(a * b);
  }
  if ((m = /^What number goes in the blank\? ([\d +]+) = (\d+|___) × (\d+|___)$/.exec(Q))) { const t = terms16(m[1]); expect(t.every((x) => x === t[0])).toBe(true); return is(div(sum(t), N(m[2] === "___" ? m[3] : m[2]))); }
  if ((m = /^Which addition sentence tells how many (\w+) there are in all\?$/.exec(Q))) { const g = grp(); return exactlyOne((o) => true16(o) && JSON.stringify(terms16(o).sort()) === JSON.stringify([...g.sizes].sort())); }
  if ((m = /^There are (\d+) trays of (\d+) and (\d+) trays of (\d+)\. Which addition sentence tells how many (\w+) there are in all\?$/.exec(Q))) {
    const g = grp(), want = [...Array(N(m[1])).fill(N(m[2])), ...Array(N(m[3])).fill(N(m[4]))].sort(); expect([...g.sizes].sort()).toEqual(want);
    return exactlyOne((o) => true16(o) && JSON.stringify(terms16(o).sort()) === JSON.stringify(want));
  }
  if ((m = /^How many (\w+) are on the trays in all\?$/.exec(Q))) return is(grp().all);
  if ((m = /^There are (\d+) (\w+) in groups of (\d+)\. Which addition sentence shows it\?$/.exec(Q))) { const [s, n] = [N(m[1]), N(m[3])]; return exactlyOne((o) => true16(o) && terms16(o).every((x) => x === n) && N(o.split(" = ")[1]) === s); }
  if ((m = /^(\w+) says the trays show ([\d +]+) = (\d+)\. Is \1 right\?$/.exec(Q))) {
    const g = grp(), t = terms16(m[2]); expect(g.eq && t.every((x) => x === g.sizes[0])).toBe(true);
    const say = t.length > g.k ? "No, a group too many" : t.length < g.k ? "No, a group is missing" : sum(t) !== N(m[3]) ? "No, the total is wrong" : "Yes, it is right";
    if (t.length !== g.k) expect(sum(t), Q).toBe(N(m[3])); return exactlyOne((o) => o === say);
  }
  if ((m = /^(\w+) adds (\d+) \+ \2 \+ \2 \+ … and gets (\d+)\. How many \2s does \1 add\?$/.exec(Q))) return is(div(N(m[3]), N(m[2])));
  if ((m = /^There are (\d+) (\w+)\. Each \w+ has (\d+) (\w+)\. How many \4 are there\?$/.exec(Q))) return is(N(m[1]) * N(m[3]));
  if ((m = /^Each (\w+) holds (\d+) (\w+)\. (\w+) fills (\d+) \w+\. Which addition finds how many \3\?$/.exec(Q))) { const [n, k] = [N(m[2]), N(m[5])]; return exactlyOne((o) => /^\d+( \+ \d+)+$/.test(o) && terms16(o).length === k && terms16(o).every((x) => x === n)); }
  if ((m = /^(\w+) has (\d+) (\w+) and puts (\d+) in each (\w+)\. How many \w+ does \1 fill\?$/.exec(Q))) return is(div(N(m[2]), N(m[4])));
  if ((m = /^(\w+) has (\d+) \w+ with (\d+) (\w+) in each, and (\d+) more \4\. How many \4 does \1 have\?$/.exec(Q))) return is(N(m[2]) * N(m[3]) + N(m[5]));
  if ((m = /^(\w+) has (\d+) \w+ of (\d+) (\w+)\. (\w+) has (\d+) \w+ of (\d+) \4\. How many more \4 does \1 have than \5\?$/.exec(Q))) return is(N(m[2]) * N(m[3]) - N(m[6]) * N(m[7]));
  if ((m = /^There are (\d+) \w+ with (\d+) (\w+) in each\. (\w+) gives away (\d+) \3\. How many \3 are left\?$/.exec(Q))) return is(N(m[1]) * N(m[2]) - N(m[5]));
  if ((m = /^Which multiplication sentence tells about the (\w+) on the trays\?$/.exec(Q))) { const g = grp(); expect(g.eq).toBe(true); return mulIs(g.k, g.sizes[0]); }
  if ((m = /^Which multiplication is the same as ([\d +]+)\?$/.exec(Q))) { const t = terms16(m[1]); expect(t.every((x) => x === t[0])).toBe(true); expect(opts).not.toContain(`${t[0]} × ${t.length}`); return exactlyOne((o) => o === `${t.length} × ${t[0]}`); }
  if ((m = /^What is (\d+) × (\d+)\? Use the (trays|array)\.$/.exec(Q))) {
    const [a, b] = [N(m[1]), N(m[2])]; if (m[3] === "trays") equalG(a, b); else { const A = arr(); expect([A.rows, A.cols, A.cover]).toEqual([a, b, undefined]); } return is(a * b);
  }
  if ((m = /^There are (\d+) groups of (\d+)\. Which multiplication sentence is true\?$/.exec(Q))) return exactlyOne((o) => true16(o) && o.startsWith(`${m![1]} × ${m![2]} =`));
  if ((m = /^(\w+) has (\d+) \w+ with (\d+) (\w+) in each\. Which multiplication sentence tells the story\?$/.exec(Q))) return mulIs(N(m[2]), N(m[3]));
  if ((m = /^Each (\w+) holds (\d+) (\w+), (\d+) \3 in all\. What number goes in the blank\? ___ × \2 = \4$/.exec(Q))) return is(div(N(m[4]), N(m[2])));
  // ---- 16-2: arrays ----
  if ((m = /^The array has (\d+) rows\. Which multiplication sentence tells how many (\w+) there are\?$/.exec(Q))) { const A = arr(); expect(A.rows).toBe(N(m[1])); return mulIs(A.rows, A.cols); }
  if ((m = /^Which array shows (\d+) × (\d+)\?$/.exec(Q))) {
    for (const o of opts) { const A = arr(OP(o)); expect(o).toBe(`${A.rows} rows of ${A.cols}`); } return exactlyOne((o) => { const A = arr(OP(o)); return A.rows === N(m![1]) && A.cols === N(m![2]); });
  }
  if ((m = /^The array has (\d+) rows of (\w+), and a card hides some of them\. How many \2 are in the whole array\?$/.exec(Q))) { const A = arr(); expect([A.rows, (A.cover ?? 0) > 0]).toEqual([N(m[1]), true]); return is(A.rows * A.cols); }
  if ((m = /^What number goes in the blank\? (\d+) × (\d+) = (\d+) × ___$/.exec(Q))) return is(div(N(m[1]) * N(m[2]), N(m[3])));
  if ((m = /^(\w+) puts (\w+) in (\d+) rows, (\d+) in each row\. How many \2 are there\?$/.exec(Q))) return is(N(m[3]) * N(m[4]));
  if ((m = /^(\w+) are set out in (\d+) rows of (\d+)\. Which addition finds how many \w+\?$/.exec(Q))) { const [k, n] = [N(m[2]), N(m[3])]; return exactlyOne((o) => /^\d+( \+ \d+)+$/.test(o) && terms16(o).length === k && terms16(o).every((x) => x === n)); }
  if ((m = /^(\w+) puts (\d+) (\w+) in rows of (\d+)\. How many rows are there\?$/.exec(Q))) return is(div(N(m[2]), N(m[4])));
  if ((m = /^A room has (\d+) rows of (\d+) chairs\. (\d+) chairs are empty\. How many children sit on chairs\?$/.exec(Q))) return is(N(m[1]) * N(m[2]) - N(m[3]));
  if ((m = /^(\w+) puts (\w+) in (\d+) rows of (\d+)\. (\w+) puts \2 in (\d+) rows of (\d+)\. How many more \2 does \1 have than \5\?$/.exec(Q))) return is(N(m[3]) * N(m[4]) - N(m[6]) * N(m[7]));
  if ((m = /^(\w+) has (\d+) rows of (\d+) (\w+)\. Then each row gets (\d+) more \w+\. How many \4 are there now\?$/.exec(Q))) return is(N(m[2]) * (N(m[3]) + N(m[5])));
  // ---- 16-3: how many in each group ----
  if ((m = /^(\d+) (\w+) are shared equally on (\d+) trays\. (?:How many \2 are on each tray|What is \1 ÷ \3)\?$/.exec(Q))) { const [s, k] = [N(m[1]), N(m[3])]; equalG(k, div(s, k)); return is(s / k); }
  if ((m = /^(\w+) shares (\d+) (\w+) equally among (\d+) friends\. How many \3 does each friend get\?$/.exec(Q))) return is(div(N(m[2]), N(m[4])));
  if ((m = /^Which picture shows (\d+) shared equally on (\d+) trays\?$/.exec(Q))) return exactlyOne((o) => { const g = grp(OP(o)); return g.eq && g.k === N(m![2]) && g.all === N(m![1]); });
  if ((m = /^(\w+) has (\d+) (\w+) and gets (\d+) more\. Then \1 shares them equally into (\d+) (\w+)\. How many \3 are in each \w+\?$/.exec(Q))) return is(div(N(m[2]) + N(m[4]), N(m[5])));
  if ((m = /^The (\w+) are shared equally on (\d+) trays\. Which division sentence tells how many are on each tray\?$/.exec(Q))) { const g = grp(); expect([g.eq, g.k]).toEqual([true, N(m[2])]); return exactlyOne((o) => o === `${g.all} ÷ ${g.k} = ${g.sizes[0]}`); }
  if ((m = /^The trays share (\d+) (\w+) equally\. What number goes in the blank\? \1 ÷ (\d+) = ___$/.exec(Q))) { const [s, k] = [N(m[1]), N(m[3])]; equalG(k, div(s, k)); return is(s / k); }
  if ((m = /^(\w+) puts (\d+) (\w+) equally into (\d+) (\w+)\. Which division sentence finds how many \3 are in each \w+\?$/.exec(Q))) { const [s, k] = [N(m[2]), N(m[4])]; return exactlyOne((o) => o === `${s} ÷ ${k} = ${div(s, k)}`); }
  if ((m = /^Which multiplication helps to find (\d+) ÷ (\d+)\?$/.exec(Q))) { const [s, k] = [N(m[1]), N(m[2])]; return exactlyOne((o) => o === `${k} × ${div(s, k)} = ${s}`); }
  if ((m = /^(\d+) equal groups have (\d+) in each\. What number goes in the blank\? ___ ÷ \1 = \2$/.exec(Q))) return is(N(m[1]) * N(m[2]));
  if (Q === "Which division sentence is NOT true?") return exactlyOne((o) => { const [l, r] = o.split(" = "), [a, b] = l.split(" ÷ ").map(N); return a !== b * N(r); });
  // ---- 16-4: how many groups, repeated subtraction, separating ----
  if ((m = /^(?:There are (\d+) (\w+) in groups of (\d+)\. How many groups are there|What is (\d+) ÷ (\d+)\? The trays hold \4 (\w+) in groups of \5\.)\??$/.exec(Q))) {
    const [s, n] = m[1] ? [N(m[1]), N(m[3])] : [N(m[4]), N(m[5])]; equalG(div(s, n), n); return is(s / n);
  }
  if ((m = /^There are (\d+) (\w+)\. Each (\w+) holds (\d+) \2\. How many \w+ are needed\?$/.exec(Q))) return is(div(N(m[1]), N(m[4])));
  if ((m = /^How many groups of (\d+) can you make from (\d+)\?$/.exec(Q))) return is(div(N(m[2]), N(m[1])));
  if ((m = /^There are (\d+) (\w+), (\d+) in each (\w+)\. Which division sentence tells how many \w+ there are\?$/.exec(Q))) { const [s, n] = [N(m[1]), N(m[3])]; return exactlyOne((o) => o === `${s} ÷ ${n} = ${div(s, n)}`); }
  if ((m = /^(\w+) has (\d+) bags of (\d+) (\w+)\. \1 makes bracelets of (\d+) \4 each, using every bead\. How many bracelets does \1 make\?$/.exec(Q))) return is(div(N(m[2]) * N(m[3]), N(m[5])));
  if ((m = /^The jumps take away (\d+) each time, from (\d+) to 0\. How many jumps are there\?$/.exec(Q))) {
    if (p?.kind !== "nline") throw new Error(`no jumps: ${Q}`); const n = N(m[1]), s = N(m[2]); expect([p.start, p.start + sum(p.steps), p.steps.every((x) => x === -n)]).toEqual([s, 0, true]); return is(p.steps.length);
  }
  if ((m = /^Which repeated subtraction shows (\d+) ÷ (\d+)\?$/.exec(Q))) { const [s, n] = [N(m[1]), N(m[2])]; return exactlyOne((o) => { const t = terms16(o); return /= 0$/.test(o) && true16(o) && t[0] === s && t.slice(1).every((x) => x === n); }); }
  if ((m = /^(\d+)((?: − \d+)+) = 0\. Which division sentence does it show\?$/.exec(Q))) { const t = terms16(`${m[1]}${m[2]}`); expect(sum(t.slice(1))).toBe(t[0]); expect(t.slice(1).every((x) => x === t[1])).toBe(true); return exactlyOne((o) => o === `${t[0]} ÷ ${t[1]} = ${t.length - 1}`); }
  if ((m = /^Take away (\d+) again and again from (\d+) until you reach 0\. What is \2 ÷ \1\?$/.exec(Q))) return is(div(N(m[2]), N(m[1])));
  if ((m = /^(\w+) takes away (\d+) again and again from (\d+)\. After (\d+) times, \1 is at (\d+)\. How many more times does \1 take away \2 to reach 0\?$/.exec(Q))) { const [n, s, t, r] = [2, 3, 4, 5].map((i) => N(m![i])); expect(s - t * n).toBe(r); return is(div(r, n)); }
  if ((m = /^Which picture shows (\d+) separated into equal groups of (\d+)\?$/.exec(Q))) return exactlyOne((o) => { const g = grp(OP(o)); return g.eq && g.sizes[0] === N(m![2]) && g.all === N(m![1]); });
  if ((m = /^Can (\d+) be separated into (\d+) equal groups\?$/.exec(Q))) {
    const [s, k] = [N(m[1]), N(m[2])]; return exactlyOne((o) => { const y = /^Yes, (\d+) in each$/.exec(o), n = /^No, (\d+) (?:is|are) left over$/.exec(o); return y ? s % k === 0 && N(y[1]) === s / k : n ? s % k !== 0 && N(n[1]) === s % k : false; });
  }
  if ((m = /^(\d+) (\w+) are separated into groups of (\d+)\. How many groups are there\?$/.exec(Q))) return is(div(N(m[1]), N(m[3])));
  if ((m = /^Which number can be separated into groups of (\d+) with none left over\?$/.exec(Q))) return exactlyOne((o) => N(o) % N(m![1]) === 0);
  if ((m = /^(\d+) (\w+) are separated into (\d+) equal groups\. Then each group is separated into (\d+) equal groups\. How many \2 are in each small group\?$/.exec(Q))) return is(div(div(N(m[1]), N(m[3])), N(m[4])));
  if ((m = /^(\d+) (\w+) are separated into equal groups\. Which group size leaves none over\?$/.exec(Q))) return exactlyOne((o) => N(/^Groups of (\d+)$/.exec(o)![1]) > 1 && N(m![1]) % N(/^Groups of (\d+)$/.exec(o)![1]) === 0);
  if ((m = /^(\d+) (\w+) are separated into (\d+) equal groups\. How many \2 are in each group\?$/.exec(Q))) return is(div(N(m[1]), N(m[3])));
  // ---- 16-5 to 16-8: three-digit numbers (without regrouping in 16-5 and 16-7, with it in 16-6 and 16-8) ----
  const want = /^g2-16\.[68]\./.test(id), plus = /^g2-16\.[56]\./.test(id), reg = (a: number, b: number, op: string) => { expect([a, b].every((x) => x >= 100 && x <= 999), Q).toBe(true); expect(op, Q).toBe(plus ? "+" : "−"); expect(regroup16(a, b, op), `${Q}: ${a} ${op} ${b}`).toBe(want); };
  if (Q === "Work in columns, ones first. What number goes in the box?") {
    if (p?.kind !== "col") throw new Error(`no columns: ${Q}`); expect([p.nums.length, p.below]).toEqual([2, ["?"]]); const [a, b] = p.nums, op = p.op ?? "+"; reg(a, b, op); return is(op === "+" ? a + b : a - b);
  }
  if ((m = /^What is (\d+) ([+−]) (\d+)\?( The first number has 0 tens\.)?$/.exec(Q))) { const [a, b] = [N(m[1]), N(m[3])]; reg(a, b, m[2]); if (m[4]) expect(Math.floor(a / 10) % 10).toBe(0); return is(m[2] === "+" ? a + b : a - b); }
  if ((m = /^What is (\d+) \+ (\d+) \+ (\d+)\?$/.exec(Q))) { const [a, b, c] = [1, 2, 3].map((i) => N(m![i])); expect(plus).toBe(true); expect(regroup16(a, b, "+") || regroup16(a + b, c, "+")).toBe(want); return is(a + b + c); }
  if ((m = /^Round each number to the nearest hundred, then (add|subtract): (\d+) ([+−]) (\d+)\. What is the estimate\?$/.exec(Q))) {
    const r = (x: number) => Math.round(x / 100) * 100, [a, b] = [N(m[2]), N(m[4])]; expect(m[1] === "add").toBe(m[3] === "+"); return is(m[3] === "+" ? r(a) + r(b) : r(a) - r(b));
  }
  if ((m = /^A digit is hidden: (\d*\?\d*) ([+−]) (\d+) = (\d+)\. Which digit is it\?$/.exec(Q))) {
    const ok = [...Array(10).keys()].filter((d) => { const a = N(m![1].replace("?", String(d))); return a >= 100 && (m![2] === "+" ? a + N(m![3]) : a - N(m![3])) === N(m![4]); });
    expect(ok.length, Q).toBe(1); return is(ok[0]);
  }
  if ((m = /^(\w+) finds (\d+) \+ (\d+) = (\d+)\. Which subtraction checks it\?$/.exec(Q))) {
    const [a, b, s] = [N(m[2]), N(m[3]), N(m[4])]; expect(a + b).toBe(s); return exactlyOne((o) => { const t = terms16(o); return / − /.test(o) && true16(o) && t[0] === s && [a, b].includes(t[1]); });
  }
  if ((m = /^Which addition checks (\d+) − (\d+) = (\d+)\?$/.exec(Q))) {
    const [a, b, r] = [N(m[1]), N(m[2]), N(m[3])]; expect(a - b).toBe(r); return exactlyOne((o) => { const t = terms16(o); return / \+ /.test(o) && true16(o) && N(o.split(" = ")[1]) === a && t.length === 2 && t.includes(b) && t.includes(r); });
  }
  if ((m = /^A shop has (\d+) red (\w+) and (\d+) blue \2\. Then it gets (\d+) more \2\. How many \2 does the shop have now\?$/.exec(Q))) { const [a, b, c] = [1, 3, 4].map((i) => N(m![i])); return is(a + b + c); }
  if ((m = /^A school has (\d+) (\w+)\. It gives away (\d+) \2, then (\d+) more \2\. How many \2 are left\?$/.exec(Q))) { const [a, b, c] = [1, 3, 4].map((i) => N(m![i])); return is(a - b - c); }
  if ((m = /^One hill is (\d+) (meters|feet) high and another hill is (\d+) \2 high\. How many \2 higher is the first hill\?$/.exec(Q))) return is(N(m[1]) - N(m[3]));
  // ---- 16-9 and 16-10: equal parts and fractions ----
  if (Q === "Into how many equal parts is this shape cut?") { const s = shOf(); expect(eq13(s)).toBe(true); return is(s.parts.length); }
  if (Q === "This shape is cut into equal parts. What are the parts called?") { const s = shOf(); expect(eq13(s)).toBe(true); return exactlyOne((o) => o === NAME16[s.parts.length]); }
  if ((m = /^Which shape is cut into (\w+)\?$/.exec(Q))) return exactlyOne((o) => fair13(shOf(OP(o)), FR16[m![1]]));
  if (Q === "Is this shape cut into equal parts?") { const s = shOf(); return exactlyOne((o) => o === (eq13(s) ? `Yes, ${NAME16[s.parts.length]}` : "No, not equal")); }
  if ((m = /^This shape is cut into (\d+) equal parts\. How many of the parts make one (half|third|fourth) of it\?$/.exec(Q))) { const s = shOf(), n = N(m[1]); expect(fair13(s, n)).toBe(true); return is(div(n, FR16[m[2]])); }
  if ((m = /^(\w+) cuts an? (\w+) into (\d+) equal parts\. (\d+) friends share all of it equally\. How many parts does each friend get\?$/.exec(Q))) return is(div(N(m[3]), N(m[4])));
  if ((m = /^What fraction of the shape is (NOT )?shaded\?$/.exec(Q))) { const s = shOf(), n = s.parts.length; expect(eq13(s)).toBe(true); return exactlyOne((o) => o === fr(m![1] ? n - shd(s) : shd(s), n)); }
  if ((m = /^What does 1\/(\d+) mean\?$/.exec(Q))) return exactlyOne((o) => o === `1 of ${m![1]} equal parts`);
  if ((m = /^Which shape has (\d+)\/(\d+) (NOT )?shaded\?$/.exec(Q))) { const [k, n] = [N(m[1]), N(m[2])]; return exactlyOne((o) => { const s = shOf(OP(o)); return fair13(s, n) && (m![3] ? n - shd(s) : shd(s)) === k; }); }
  if ((m = /^Which shape does NOT show (\d+)\/(\d+) shaded\?$/.exec(Q))) { const [k, n] = [N(m[1]), N(m[2])]; return exactlyOne((o) => { const s = shOf(OP(o)); return !(fair13(s, n) && shd(s) === k); }); }
  if ((m = /^Which fraction is the (least|greatest): ((?:1\/\d+, )+1\/\d+)\?$/.exec(Q))) {
    const ds = m[2].split(", ").map((f) => N(f.slice(2))), d = m[1] === "least" ? Math.max(...ds) : Math.min(...ds); expect(new Set(ds).size).toBe(ds.length); return exactlyOne((o) => o === `1/${d}`);
  }
  if ((m = /^How many 1\/(\d+) parts make 1\/(\d+) of the same shape\?$/.exec(Q))) { const n = N(m[1]); expect(fair13(shOf(), n)).toBe(true); return is(div(n, N(m[2]))); }
  if ((m = /^Which fraction means (\d+) of (\d+) equal parts\?$/.exec(Q))) return exactlyOne((o) => o === fr(N(m![1]), N(m![2])));
  if ((m = /^(\d+)\/(\d+) of the shape is shaded\. How many more (\w+) must be shaded to make (\d+)\/\2\?$/.exec(Q))) {
    const s = shOf(), n = N(m[2]); expect([fair13(s, n), shd(s), FR16[m[3]] ?? n]).toEqual([true, N(m[1]), n]); return is(N(m[4]) - N(m[1]));
  }
  if ((m = /^An? (\w+) is cut into (\d+) equal parts\. (\w+) eats (\d+)\/\2 of it and (\w+) eats (\d+)\/\2\. What fraction of the \1 is left\?$/.exec(Q))) { const n = N(m[2]); return exactlyOne((o) => o === fr(n - N(m![4]) - N(m![6]), n)); }
  return null;
}

function checkG2(q: Question, id = ""): boolean {
  const opts = [q.answer, ...q.wrong.map((w) => w.option)], p = q.pic as CountPic | undefined, Q = q.question;
  const exactlyOne = (ok: (o: string) => boolean) => { expect(opts.filter(ok), Q).toEqual([q.answer]); return true; };
  const is = (n: number) => exactlyOne((o) => N(o) === n);
  let m: RegExpExecArray | null;
  if (id.startsWith("g2-16.")) { const t16 = checkT16(q, id); expect(t16, `a Topic 16 question this test does not know: ${q.question}`).not.toBeNull(); return t16!; }
  const t8 = checkT8(q);
  if (t8 !== null) return t8;
  if (id.startsWith("g2-9.")) { const t9 = checkT9(q); expect(t9, `a Topic 9 question this test does not know: ${q.question}`).not.toBeNull(); return t9!; }
  if (id.startsWith("g2-10.")) { const t10 = checkT10(q); expect(t10, `a Topic 10 question this test does not know: ${q.question}`).not.toBeNull(); return t10!; }
  if (id.startsWith("g2-11.")) { const t11 = checkT11(q); expect(t11, `a Topic 11 question this test does not know: ${q.question}`).not.toBeNull(); return t11!; }
  if (id.startsWith("g2-12.")) { const t12 = checkTwin(q, REAL2) ?? checkT12(q); expect(t12, `a Topic 12 question this test does not know: ${q.question}`).not.toBeNull(); return t12!; }
  if (id.startsWith("g2-13.")) { const t13 = checkT13(q); expect(t13, `a Topic 13 question this test does not know: ${q.question}`).not.toBeNull(); return t13!; }
  if (id.startsWith("g2-14.")) { const t14 = checkT14(q) ?? checkTwin(q, REAL2); expect(t14, `a Topic 14 question this test does not know: ${q.question}`).not.toBeNull(); return t14!; }
  if (id.startsWith("g2-15.")) { const t15 = checkT15(q); expect(t15, `a Topic 15 question this test does not know: ${q.question}`).not.toBeNull(); return t15!; }

  // ---- stories: the answer from the words; equations, numbers and bar diagrams checked against it ----
  const story = storyAnswer(Q);
  if ((m = /^\w+ has (.+), \d+ [\w ]+ in all\. How many (\w+) /.exec(Q))) { const some = [...m[1].matchAll(/some (\w+)/g)]; expect(some.length).toBe(1); expect(some[0][1]).toBe(m[2]); }
  if (story !== null) {
    // Topic 3: the sentence uses the story's numbers and its answer, and it is true (what someone wrote is not it)
    if (/ Which addition sentence (?:tells the story|shows how many they have in all|is right|tells the story, with the answer in it)\?$/.test(Q)) {
      const known = numsIn(Q.slice(0, Q.indexOf("?") + 1)), ok = [...known, story];
      const fit = (o: string) => !o.includes("−") && holds(o) && numsIn(o).includes(story) && numsIn(o).every((x) => ok.includes(x)) && known.every((x) => numsIn(o).includes(x));
      const w = / \w+ writes (.+)\. Which addition sentence is right\?$/.exec(Q); if (w) expect(fit(w[1])).toBe(false);
      return exactlyOne(fit);
    }
    // Topic 5: a subtraction sentence with the story's numbers and its answer, true (an addition someone wrote is not it)
    if (/ Which subtraction sentence (?:tells the story|is right)\?$/.test(Q)) {
      const known = numsIn(Q.slice(0, Q.indexOf("?") + 1)), ok = [...known, story];
      const fit = (o: string) => !o.includes("+") && o.includes("−") && holds(o) && numsIn(o).includes(story) && numsIn(o).every((x) => ok.includes(x)) && known.every((x) => numsIn(o).includes(x));
      const w = / \w+ writes (.+)\. Which subtraction sentence is right\?$/.exec(Q); if (w) expect(fit(w[1])).toBe(false);
      return exactlyOne(fit);
    }
    // Topic 7: a sentence tells the story when it is true and uses the story's numbers and its answer, all of them
    const known7 = numsIn(Q.slice(0, Q.indexOf("?") + 1));
    const fit7 = (o: string) => holds(o) && numsIn(o).includes(story) && numsIn(o).every((x) => x === story || known7.includes(x)) && known7.every((x) => numsIn(o).includes(x));
    if (/ Which number sentence tells the story\?$/.test(Q)) return exactlyOne(fit7);
    if (/ Which number sentence does NOT tell the story\?$/.test(Q)) return exactlyOne((o) => !fit7(o));
    if ((m = / (\w+) writes (.+) for the story\. (\w+) writes (.+)\. Who is right\?$/.exec(Q))) {
      const f1 = fit7(m[2]), f2 = fit7(m[4]), W1 = m[1], W2 = m[3];
      return exactlyOne((o) => o === (f1 && f2 ? "Both are right" : f1 ? `Only ${W1}` : f2 ? `Only ${W2}` : "Neither is right"));
    }
    if ((m = / (\w+) says the answer is (\d+)\. Is \1 right\?$/.exec(Q))) { const w = N(m[2]); return exactlyOne((o) => o === (w === story ? `Yes: ${w} fits the story` : `No: the answer is ${story}`)); }
    if ((m = / The answer is (\d+)\. Which addition checks it\?$/.exec(Q))) { expect(N(m[1]), Q).toBe(story); return exactlyOne((o) => !o.includes("−") && holds(o) && bag(numsIn(o)) === bag([...known7, story])); }
    if (/ Which two steps solve the story\?$/.test(Q)) return exactlyOne((o) => {
      const [e1, e2] = o.split(", then "); if (!e2 || !holds(e1) || !holds(e2)) return false;
      const t = val(e1.split(" = ")[1]), u = numsIn(e2.split(" = ")[0]), k = u.indexOf(t);
      if (k < 0 || val(e2.split(" = ")[1]) !== story) return false;
      return bag([...numsIn(e1.split(" = ")[0]), ...u.filter((_, j) => j !== k)]) === bag(known7);
    });
    if (/ Which equation (?:can you use to solve|matches) the story\?$/.test(Q)) return exactlyOne((o) => (o.match(/___/g) ?? []).length === 1 && holds(fill(o, story)));
    if (/ Which bar diagram shows the story\?$/.test(Q)) {
      const want = storyBar(Q), pics = q.optionPics as Record<string, CountPic>;
      return exactlyOne((o) => JSON.stringify(pics[o]) === JSON.stringify(want));
    }
    if (p?.kind === "bar") { const v = sum(p.parts); expect(p.ask === -1 ? v : p.parts[p.ask], Q).toBe(story); for (const x of p.parts.filter((_, j) => j !== p.ask)) expect(numsIn(Q)).toContain(x); if (p.ask !== -1) expect(numsIn(Q)).toContain(v); }
    if (p?.kind === "barCmp") { const v = p.ask === "big" ? p.big : p.ask === "small" ? p.small : p.big - p.small; expect(v, Q).toBe(story); for (const n of [p.big, p.small, p.big - p.small].filter((x) => x !== v)) expect(numsIn(Q)).toContain(n); for (const w of p.names) expect(Q).toContain(w); }
    return is(story);
  }
  // ---- Topic 2: even and odd ----
  const dblOf = (n: number) => [Math.floor(n / 2), Math.floor(n / 2), ...(n % 2 ? [1] : [])];
  if ((m = /^How many (\w+) are there, and is that number even or odd\?$/.exec(Q))) { const n = countOf(p, m[1]); return exactlyOne((o) => o === `${n}, ${P(n)}`); }
  if ((m = /^Can the (\w+) be put in pairs with none left over\?$/.exec(Q))) { const n = countOf(p, m[1]); return exactlyOne((o) => o === (n % 2 ? `No: ${(n - 1) / 2} pair${n > 3 ? "s" : ""} and 1 left over` : `Yes: ${n / 2} pairs`)); }
  if ((m = /^Which equation shows how many (\w+) there are as a double, or a double and 1 more\?$/.exec(Q))) { const n = countOf(p, m[1]); return exactlyOne((o) => holds(o) && val(o.split(" = ")[1]) === n && same(terms(o.split(" = ")[0]), dblOf(n))); }
  if ((m = /^Count each kind of shape\. Which kind has an (even|odd) number\?$/.exec(Q)) || Q === "How many shapes are there in all, and is that number even or odd?") {
    if (p?.kind !== "group") throw new Error("no shapes"); const all = p.rows.flat(), kinds = [...new Set(all)]; expect(kinds.length).toBe(2);
    if (!m) return exactlyOne((o) => o === `${all.length}, ${P(all.length)}`);
    const ok = kinds.filter((t) => P(all.filter((x) => x === t).length) === m![1]);
    return exactlyOne((o) => o === (ok.length === 2 ? "Both" : ok.length === 0 ? "Neither" : `Only the ${NOUN[ok[0]][1]}`));
  }
  if ((m = /^Which two numbers are both (even|odd)\?$/.exec(Q))) return exactlyOne((o) => pairOf(o).every((x) => P(N(x)) === m![1]));
  if ((m = /^Pick all the (even|odd) numbers from (.+)\. Which list is right\?$/.exec(Q))) { const r = m[2].split(", ").map(N).filter((x) => P(x) === m![1]).join(", "); return exactlyOne((o) => o === r); }
  if ((m = /^Which list has only (even|odd) numbers\?$/.exec(Q))) return exactlyOne((o) => o.split(", ").every((x) => P(N(x)) === m![1]));
  if ((m = /^Which number is (even|odd) and (greater|less) than (\d+)\?$/.exec(Q))) return exactlyOne((o) => P(N(o)) === m![1] && (m![2] === "greater" ? N(o) > N(m![3]) : N(o) < N(m![3])));
  if ((m = /^(\w+) says (\d+) is (even|odd)\. Is \1 right\?$/.exec(Q))) { const n = N(m[2]), ok = P(n) === m[3]; return exactlyOne((o) => { const [v, e] = o.split(": "); return (v === "Yes") === ok && holds(e) && N(e.split(" = ")[0]) === n && same(terms(e.split(" = ")[1]), dblOf(n)); }); }
  if ((m = /^(\w+) says (\d+) is (even|odd) because (\d) is \3\. Is \1 right\?$/.exec(Q))) {
    const n = N(m[2]), d = N(m[4]), ok = P(n) === m[3]; expect(P(d)).toBe(m[3]); expect([n % 10, Math.floor(n / 10)]).toContain(d);
    return exactlyOne((o) => { const x = /^(Yes|No): (\d+) ends in (\d), which is (even|odd)$/.exec(o); expect(x, o).not.toBeNull(); return (x![1] === "Yes") === ok && N(x![2]) === n && N(x![3]) === n % 10 && x![4] === P(n % 10); });
  }
  if ((m = /^I am an (even|odd) number between (\d+) and (\d+)\. I am not (\d+)\. What number am I\?$/.exec(Q))) return exactlyOne((o) => P(N(o)) === m![1] && N(o) > N(m![2]) && N(o) < N(m![3]) && N(o) !== N(m![4]));
  if ((m = /^How many (even|odd) numbers are between (\d+) and (\d+)\?$/.exec(Q))) { let c = 0; for (let x = N(m[2]) + 1; x < N(m[3]); x++) if (P(x) === m[1]) c++; return is(c); }
  if ((m = /^Which sum of two equal numbers makes (\d+)\?$/.exec(Q))) return exactlyOne((o) => { const t = terms(o); return t.length === 2 && t[0] === t[1] && sum(t) === N(m![1]); });
  if ((m = /^(\w+) puts (\d+) (\w+) in two equal rows\. How many \3 are in each row\?$/.exec(Q))) { expect(N(m[2]) % 2).toBe(0); return is(N(m[2]) / 2); }
  if ((m = /^(\w+) has (\d+) red (\w+) and (\d+) blue \3\. \1 puts all of them in two equal rows\. How many \3 are in each row\?$/.exec(Q))) { const n = N(m[2]) + N(m[4]); expect(n % 2).toBe(0); return is(n / 2); }
  if ((m = /^Which shows that (\d+) is odd: a double and 1 more\?$/.exec(Q))) return exactlyOne((o) => { const t = terms(o); return t.length === 3 && t[0] === t[1] && t[2] === 1 && sum(t) === N(m![1]); });
  if ((m = /^(\d+) \+ ___ makes an (even|odd) number\. Which number can go in the blank\?$/.exec(Q))) return exactlyOne((o) => P(N(m![1]) + N(o)) === m![2]);
  if ((m = /^(\w+) adds (two odd numbers|two even numbers|an odd number and an even number|three odd numbers)\. Is the sum even or odd\?$/.exec(Q))) { const odds = { "two odd numbers": 2, "two even numbers": 0, "an odd number and an even number": 1, "three odd numbers": 3 }[m[2]]!; return exactlyOne((o) => o === `Always ${P(odds)}`); }
  if ((m = /^The jumps of 2 (start at|go back from) (\d+)\. Where does the last jump land, and is that number even or odd\?$/.exec(Q))) { const l = lineOf(p), d = m[1] === "start at" ? 2 : -2; expect([l.start, l.shown, l.steps.every((x) => x === d)]).toEqual([N(m[2]), false, true]); return exactlyOne((o) => o === `${l.end}, ${P(l.end)}`); }
  if ((m = /^Jumps of 2 go from (\d+) to (\d+)\. How many jumps are there\?$/.exec(Q))) { const g = N(m[2]) - N(m[1]); expect(g % 2).toBe(0); return is(g / 2); }
  if ((m = /^Start at (\d+) and jump( back)? 2 at a time\. Which number will you land on\?$/.exec(Q))) { const s = N(m[1]); return exactlyOne((o) => (m![2] ? N(o) < s && N(o) >= 0 && (s - N(o)) % 2 === 0 : N(o) > s && (N(o) - s) % 2 === 0)); }
  if ((m = /^Which digit makes (\d)___ an (even|odd) number\?$/.exec(Q))) return exactlyOne((o) => N(o) >= 0 && N(o) <= 9 && P(N(o)) === m![2]);
  if ((m = /^What is the (greatest|least) (even|odd) number with (\d) tens\?$/.exec(Q))) { const l = Array.from({ length: 10 }, (_, j) => 10 * N(m![3]) + j).filter((x) => P(x) === m![2]); return is(m[1] === "greatest" ? Math.max(...l) : Math.min(...l)); }
  if ((m = /^A number has (\d) tens\. Its ones digit is (even|odd) and (greater|less) than (\d)\. What is the number\?$/.exec(Q))) return exactlyOne((o) => { const x = N(o), d = x % 10; return Math.floor(x / 10) === N(m![1]) && P(d) === m![2] && (m![3] === "greater" ? d > N(m![4]) : d < N(m![4])); });
  if ((m = /^Which of these is an (even|odd) number\?$/.exec(Q))) return exactlyOne((o) => { const x = /^(\d) tens and (\d) ones?$/.exec(o); expect(x, o).not.toBeNull(); return P(N(x![2])) === m![1]; });
  if ((m = /^How many of these numbers are (even|odd): (.+)\?$/.exec(Q))) return is(m[2].split(", ").map(N).filter((x) => P(x) === m![1]).length);
  if ((m = /^What is the (\w+) (even|odd) number (before|after) (\d+)\?$/.exec(Q))) { const k = ORDS.indexOf(m[1]), d = m[3] === "after" ? 1 : -1; expect(k).toBeGreaterThan(0); let x = N(m[4]), c = 0; while (c < k) { x += d; if (P(x) === m[2]) c++; } return is(x); }
  if ((m = /^Which (even|odd) numbers come just before and just after (\d+)\?$/.exec(Q))) { let a = N(m[2]) - 1, b = N(m[2]) + 1; while (P(a) !== m[1]) a--; while (P(b) !== m[1]) b++; return exactlyOne((o) => o === `${a} and ${b}`); }
  if ((m = /^(\w+) counts the (even|odd) numbers from (\d+): \3, (\d+) and so on\. What is the (\w+) number \1 says\?$/.exec(Q))) { const s = N(m[3]), k = ORDS.indexOf(m[5]); expect([P(s), N(m[4]), k > 0]).toEqual([m[2], s + 2, true]); return is(s + 2 * (k - 1)); }

  // ---- Topic 2: arrays (rows of c: c + c + …; columns of r: r + r + …) ----
  const matches = (o: string) => { const [r, c] = arrOf(p); return holds(o) && (same(terms(exprOf(o)), reps(c, r)) || same(terms(exprOf(o)), reps(r, c))); };
  if (Q === "How many rows are there, and how many are in each row?") { const [r, c] = arrOf(p); return exactlyOne((o) => o === `${r} rows of ${c}`); }
  if ((m = /^Each (row|column) is one number\. Which array shows (.+)\?$/.exec(Q))) {
    const t = terms(m[2]), pics = q.optionPics as Record<string, CountPic>, cols = m[1] === "column"; expect(new Set(t).size).toBe(1);
    const shows = (r: number, c: number, byCols: boolean) => (byCols ? c === t.length && r === t[0] : r === t.length && c === t[0]);
    for (const o of opts) { const [r, c] = arrOf(pics[o]); expect(o).toBe(`${r} rows of ${c}`); if (o !== q.answer) expect(shows(r, c, !cols), `${Q}: ${o} shows it the other way`).toBe(false); }
    return exactlyOne((o) => { const [r, c] = arrOf(pics[o]); return shows(r, c, cols); });
  }
  if ((m = /^(\w+) says the array shows (.+)\. What did \1 do wrong\?$/.exec(Q))) {
    const [r, c] = arrOf(p), t = terms(m[2]), who = m[1];
    const rules = [same(t, [c, r]), r > 2 && same(t, reps(c, r - 1)), same(t, reps(c, r + 1)), same(t, reps(c + 1, r))];
    expect(rules.filter(Boolean).length, Q).toBe(1); expect(same(t, reps(c, r)) || same(t, reps(r, c))).toBe(false);
    const E = [`${who} added the rows and the number in a row`, `${who} left out a row`, `${who} added one row too many`, `${who} counted one too many in each row`];
    return exactlyOne((o) => o === E[rules.indexOf(true)]);
  }
  if ((m = /^Each row has the same number\. A card covers (\d+) rows?\. (How many (\w+) are there in all|Which addition sentence shows how many (\w+) there are in all)\?$/.exec(Q))) {
    if (p?.kind !== "array") throw new Error("no array"); expect(p.cover).toBe(N(m[1])); expect(p.cover! < p.rows).toBe(true);
    const [r, c] = arrOf(p); return m[3] ? is(r * c) : exactlyOne((o) => holds(o) && same(terms(exprOf(o)), reps(c, r)));
  }
  if ((m = /^Then 1 more row is added to the array\. Which addition sentence shows how many (\w+) there are now\?$/.exec(Q))) { const [r, c] = arrOf(p); return exactlyOne((o) => holds(o) && same(terms(exprOf(o)), reps(c, r + 1))); }
  if ((m = /^(\w+) has (\d+) rows of (\d+) (\w+)\. (\w+) has (\d+) rows of (\d+) \4\. Who has more \4, and how many more\?$/.exec(Q))) {
    const a = N(m[2]) * N(m[3]), b = N(m[6]) * N(m[7]); expect(a).not.toBe(b);
    return exactlyOne((o) => o === `${a > b ? m![1] : m![5]}, ${Math.abs(a - b)} more`);
  }
  if ((m = /^Add the rows of the array\. (.+)$/.exec(Q))) {
    const [r, c] = arrOf(p), eq = m[1]; expect((eq.match(/___/g) ?? []).length).toBe(1);
    const ok = (x: number) => { const f = fill(eq, x); return holds(f) && same(terms(exprOf(f)), reps(c, r)); };
    return exactlyOne((o) => ok(N(o)));
  }
  if (Q === "Which addition sentence does NOT match the array?") return exactlyOne((o) => !matches(o));
  if ((m = /^(\w+) writes (.+) for the array\. Which addition sentence is right\?$/.exec(Q))) { expect(matches(m[2])).toBe(false); return exactlyOne(matches); }
  if ((m = /^Add the (rows|columns): (.+)\. Which addition sentence adds the (rows|columns)\?$/.exec(Q))) {
    const [r, c] = arrOf(p), reading = (by: string) => (by === "rows" ? reps(c, r) : reps(r, c)); expect(m[1]).not.toBe(m[3]);
    expect(holds(m[2]) && same(terms(exprOf(m[2])), reading(m[1]))).toBe(true); return exactlyOne((o) => holds(o) && same(terms(exprOf(o)), reading(m![3])));
  }
  if (Q === "Which two addition sentences both match the array?") return exactlyOne((o) => { const [x, y] = pairOf(o); return x !== y && matches(x) && matches(y); });
  if ((m = /^Which array has rows that make (.+) and columns that make (.+)\?$/.exec(Q))) { const pics = q.optionPics as Record<string, CountPic>; return exactlyOne((o) => { const [r, c] = arrOf(pics[o]); expect(o).toBe(`${r} rows of ${c}`); return same(terms(m![1]), reps(c, r)) && same(terms(m![2]), reps(r, c)); }); }
  if ((m = /^An array has (\d+) rows of (\d+)\. Which addition sentence adds its columns\?$/.exec(Q))) return exactlyOne((o) => holds(o) && same(terms(exprOf(o)), reps(N(m![1]), N(m![2]))));
  if ((m = /^An array has (\d+) rows and (\d+) (\w+) in all\. Which addition sentence adds its rows\?$/.exec(Q))) { const r = N(m[1]), n = N(m[2]); expect(n % r).toBe(0); return exactlyOne((o) => holds(o) && same(terms(exprOf(o)), reps(n / r, r))); }
  if ((m = /^(\w+) puts ([\w ]+) in (\d+) rows\. Each row has (\d+) \2\. How many \2 are there in all\?$/.exec(Q))) return is(N(m[3]) * N(m[4]));
  if ((m = /^(\w+) puts (\d+) ([\w ]+) in rows of (\d+)\. How many rows does \1 make\?$/.exec(Q))) { expect(N(m[2]) % N(m[4])).toBe(0); return is(N(m[2]) / N(m[4])); }
  if ((m = /^There are (\d+) rows of (\d+) ([\w ]+)\. (\w+) (brings|takes away) (\d+) (?:more )?\3\. How many \3 are (there now|left)\?$/.exec(Q))) { expect(m[5] === "brings").toBe(m[7] === "there now"); return is(N(m[1]) * N(m[2]) + (m[5] === "brings" ? 1 : -1) * N(m[6])); }
  if ((m = /^(\w+) has (\d+) rows of (\d+) (\w+) and (\d+) rows of (\d+) \4\. How many \4 does \1 have in all\?$/.exec(Q))) return is(N(m[2]) * N(m[3]) + N(m[5]) * N(m[6]));
  if ((m = /^There are (\d+) rows of (\d+) ([\w ]+) and (\d+) more \3\. Which addition sentence shows how many \3 there are\?$/.exec(Q))) { const [r, c, k] = [N(m[1]), N(m[2]), N(m[4])]; return exactlyOne((o) => holds(o) && (same(terms(exprOf(o)), [...reps(c, r), k]) || same(terms(exprOf(o)), [...reps(r, c), k]))); }


  // ---- Topic 3: adding within 100 ----
  const jumpsOf = (o: string) => o.split(", ").map((x) => { const j = /^([+−])(\d+)$/.exec(x); expect(j, o).not.toBeNull(); return (j![1] === "+" ? 1 : -1) * N(j![2]); });
  /** "Both jumps are right" or "The +7: it should be −7": exactly one makes the jumps add b. */
  const fixes = (x: number, y: number, b: number) => { expect(x).not.toBe(y); return exactlyOne((o) => { if (o === "Both jumps are right") return x + y === b; const f = /^The \+(\d+): it should be ([+−])(\d+)$/.exec(o); expect(f, o).not.toBeNull(); const v = (f![2] === "+" ? 1 : -1) * N(f![3]), was = N(f![1]); expect([x, y]).toContain(was); return (was === x ? v + y : x + v) === b; }); };
  if ((m = /^Start at (\d+) and count on: (.+)\. Which addition did you do\?$/.exec(Q))) {
    const a = N(m[1]), l = [a, ...m[2].split(", ").map(N)], d = l.slice(1).map((x, j) => x - l[j]), t = d.filter((x) => x === 10).length;
    expect(d.every((x, j) => (j < t ? x === 10 : x === 1))).toBe(true); return exactlyOne((o) => o === `${a} + ${l[l.length - 1] - a}`);
  }
  if ((m = /^(\w+) says (1|10) more than (\d+) is (\d+)\. What did \1 do\?$/.exec(Q))) {
    const n = N(m[3]), c = N(m[4]); expect(c).not.toBe(n + N(m[2]));
    return exactlyOne((o) => { const f = /^\w+ found (\d+) (more|less), not (1|10) more$/.exec(o); expect(f, o).not.toBeNull(); return n + (f![2] === "more" ? 1 : -1) * N(f![1]) === c; });
  }
  if (Q === "Only one number is shown on this part of the hundred chart. Which number goes in the box with the question mark?") {
    if (p?.kind !== "chart") throw new Error("no chart"); const from = p.from!, to = p.to!; expect([to - from, (from - 1) % 10, p.mark.length, to <= 100]).toEqual([29, 0, 1, true]);
    for (let x = from; x <= to; x++) if (x !== p.mark[0] && x !== p.ask) expect(p.hide).toContain(x);
    expect(p.hide).not.toContain(p.mark[0]); return is(p.ask!);
  }
  if ((m = /^What comes next\? (.+), ___$/.exec(Q))) { const l = m[1].split(", ").map(N), d = l[1] - l[0]; expect(l.every((x, j) => !j || x - l[j - 1] === d)).toBe(true); return is(l[l.length - 1] + d); }
  if ((m = /^Which rule makes the pattern (.+)\?$/.exec(Q))) {
    const l = m[1].split(", ").map(N), d = l[1] - l[0]; expect(l.every((x, j) => !j || x - l[j - 1] === d)).toBe(true);
    return exactlyOne((o) => { const f = /^(\d+) (more|less)(?: and (\d+) (more|less))? each time$/.exec(o); expect(f, o).not.toBeNull(); return (f![2] === "more" ? 1 : -1) * N(f![1]) + (f![3] ? (f![4] === "more" ? 1 : -1) * N(f![3]) : 0) === d; });
  }
  if ((m = /^The open number line adds (\d+) \+ (\d+)(?:: ahead (\d+), then back (\d+))?\. Where does the last jump land\?$/.exec(Q))) {
    const l = lineOf(p); expect([l.start, sum(l.steps), l.shown]).toEqual([N(m[1]), N(m[2]), false]);
    if (m[3]) expect(l.steps).toEqual([N(m[3]), -N(m[4])]); else expect(l.steps).toEqual([N(m[2]) - (N(m[2]) % 10), N(m[2]) % 10]);
    return is(l.end);
  }
  if ((m = /^Which number was added to (\d+) on the open number line\?$/.exec(Q)) || (m = /^The open number line jumps ahead, then back\. Which number was added to (\d+)\?$/.exec(Q))) {
    const l = lineOf(p); expect([l.start, l.shown]).toEqual([N(m[1]), true]); if (Q.includes("ahead")) expect([l.steps.length, l.steps[0] > 0, l.steps[1] < 0]).toEqual([2, true, true]); return is(sum(l.steps));
  }
  if (Q === "One stop on the open number line has no number. Which number goes there?") {
    if (p?.kind !== "open") throw new Error("no open number line"); const l = lineOf(p); expect(l.shown).toBe(true); expect(p.hide!.length).toBe(1);
    const stops = l.steps.reduce((z, k) => [...z, z[z.length - 1] + k], [l.start]); return is(stops[p.hide![0]]);
  }
  if ((m = /^The open number line adds (\d+) to (\d+)( by making the next ten)?\. How big is the jump with the question mark\?$/.exec(Q))) {
    const l = lineOf(p); expect([l.start, sum(l.steps), l.shown, l.ask !== undefined]).toEqual([N(m[2]), N(m[1]), true, true]); if (m[3]) expect((l.start + l.steps[0]) % 10).toBe(0); return is(l.steps[l.ask!]);
  }
  if ((m = /^(\w+) adds (\d+) \+ (\d+) with a jump of \+(\d+)\. How far back is the jump with the question mark\?$/.exec(Q))) {
    const l = lineOf(p); expect([l.start, l.steps[0], l.ask, l.steps.length]).toEqual([N(m[2]), N(m[4]), 1, 2]); expect(sum(l.steps)).toBe(N(m[3])); return is(-l.steps[1]);
  }
  if ((m = /^\w+ adds (\d+) \+ (\d+) on an open number line with a jump of \+(\d+) and a jump of \+(\d+)\. Is one of the jumps wrong\?$/.exec(Q))) return fixes(N(m[3]), N(m[4]), N(m[2]));
  if ((m = /^\w+ adds (\d+) \+ (\d+) with a jump of \+(\d+), then a jump of \+(\d+)\. Which jump is wrong\?$/.exec(Q))) return fixes(N(m[3]), N(m[4]), N(m[2]));
  if ((m = /^Which jumps add (\d+) to (\d+) and stop on a ten on the way\?$/.exec(Q))) {
    const b = N(m[1]), a = N(m[2]); return exactlyOne((o) => { const j = jumpsOf(o), st = j.reduce((z, k) => [...z, z[z.length - 1] + k], [a]); return sum(j) === b && st.slice(1, -1).some((x) => x % 10 === 0); });
  }
  if ((m = /^Which jumps add (\d+) to (\d+) with a jump of tens, then a jump back\?$/.exec(Q))) { const b = N(m[1]); return exactlyOne((o) => { const j = jumpsOf(o); return j.length === 2 && j[0] > 0 && j[0] % 10 === 0 && j[1] < 0 && sum(j) === b; }); }
  if ((m = /^(\w+) says (\d+) \+ (\d+) = (\d+)\. What did \1 do wrong\?$/.exec(Q))) {
    const a = N(m[2]), t = N(m[3]), c = N(m[4]), k = t / 10; expect(t % 10).toBe(0); expect(c).not.toBe(a + t);
    return exactlyOne((o) => {
      let f: RegExpExecArray | null;
      if ((f = /^\w+ added (\d+) ones?, not (\d+) tens?$/.exec(o))) { expect(N(f[2])).toBe(k); return a + N(f[1]) === c; }
      if ((f = /^\w+ added (\d+) tens?, not (\d+) tens?$/.exec(o))) { expect(N(f[2])).toBe(k); return a + 10 * N(f[1]) === c; }
      if ((f = /^\w+ left out the (\d+) tens? of (\d+)$/.exec(o))) { expect([N(f[2]), N(f[1])]).toEqual([a, Math.floor(a / 10)]); return t + (a % 10) === c; }
      throw new Error(`an option this test does not know: ${o}`);
    });
  }
  if ((m = /^Which addition has the same sum as (\d+) \+ (\d+)(, and starts with a ten)?\?$/.exec(Q))) { const v = N(m[1]) + N(m[2]); return exactlyOne((o) => val(o) === v && terms(o).length === 2 && (!m![3] || terms(o)[0] % 10 === 0)); }
  if ((m = /^To add (\d+) \+ (\d+), (\w+) breaks apart \2 to make the next ten first\. Which parts does \3 add, in order\?$/.exec(Q))) {
    const a = N(m[1]), k = N(m[2]); return exactlyOne((o) => { const f = /^(\d+), then (\d+)$/.exec(o)!; return N(f[1]) + N(f[2]) === k && (a + N(f[1])) % 10 === 0; });
  }
  if ((m = /^Which addition can you do by breaking apart (\d+) into (\d+) first, then (\d+), to make the next ten\?$/.exec(Q))) {
    const k = N(m[1]), u = N(m[2]); expect(u + N(m[3])).toBe(k); return exactlyOne((o) => { const [x, y] = terms(o); return y === k && x % 10 !== 0 && 10 - (x % 10) === u; });
  }
  if ((m = /^(\w+) adds (\d+) \+ (\d+) as (.+)\. That does not make the next ten\. Which way does\?$/.exec(Q))) {
    const a = N(m[2]), k = N(m[3]), way = terms(m[4]); expect(way[0]).toBe(a); expect((a + way[1]) % 10).not.toBe(0);
    return exactlyOne((o) => { const t = terms(o); return t.length === 3 && t[0] === a && t[1] + t[2] === k && t[2] > 0 && (a + t[1]) % 10 === 0; });
  }
  if ((m = /^\w+ adds (\d+) to a number in the (\d)0s by breaking \1 into (\d+) and (\d+) to make the next ten\. What is the sum\?$/.exec(Q))) {
    const k = N(m[1]), u = N(m[3]); expect(u + N(m[4])).toBe(k); return is(10 * N(m[2]) + 10 - u + k);
  }
  if ((m = /^To add (\d+) \+ (\d+), (\w+) adds (\d+) first, then (\d+)\. Which number does \3 have after adding \4\?$/.exec(Q))) { expect([N(m[4]) + N(m[5]), N(m[4]) % 10]).toEqual([N(m[2]), 0]); return is(N(m[1]) + N(m[4])); }
  if ((m = /^Which shows (\d+) \+ (\d+) with both numbers broken into tens and ones\?$/.exec(Q))) { const a = N(m[1]), b = N(m[2]); return exactlyOne((o) => same(terms(o), [a - (a % 10), b - (b % 10), a % 10, b % 10])); }
  if ((m = /^(\w+) adds (\d+) \+ (\d+): (\d+ \+ \d+) = (\d+) and (\d \+ \d) = (\d+)\. \1 writes (\d+)\. What is the right sum\?$/.exec(Q))) {
    const a = N(m[2]), b = N(m[3]); expect(holds(`${m[4]} = ${m[5]}`) && holds(`${m[6]} = ${m[7]}`)).toBe(true); expect(N(m[8])).not.toBe(a + b); return is(a + b);
  }
  if ((m = /^(\w+) adds (\d+) \+ (\d+) by adding (\d+) instead: \2 \+ \4 = (\d+)\. What must \1 do next\?$/.exec(Q))) {
    const a = N(m[2]), b = N(m[3]), t = N(m[5]); expect(a + N(m[4])).toBe(t);
    return exactlyOne((o) => { const f = /^(?:(Take away|Add) (\d+)|Nothing): (\d+)$/.exec(o); expect(f, o).not.toBeNull(); const v = f![1] ? t + (f![1] === "Add" ? 1 : -1) * N(f![2]) : t; expect(v).toBe(N(f![3])); return v === a + b; });
  }
  if ((m = /^(\w+) says (\d+) \+ (\d+) = (\d+) \+ (\d+)\. Is \1 right\?$/.exec(Q))) {
    const l = `${m[2]} + ${m[3]}`, ok = holds(`${l} = ${m[4]} + ${m[5]}`);
    return exactlyOne((o) => { const y = /^Yes: both sides make (\d+)$/.exec(o); if (y) return ok && N(y[1]) === val(l); const no = /^No: (.+)$/.exec(o)!; expect(no[1].startsWith(`${l} = ${m![4]} + `)).toBe(true); return !ok && holds(no[1]); });
  }
  if ((m = /^To add (\d+) \+ (\d+), (\w+) adds (\d+) to \1 and takes \4 from \2\. Which addition does \3 do, and what is the sum\?$/.exec(Q))) { const a = N(m[1]), b = N(m[2]), d = N(m[4]); return exactlyOne((o) => o === `${a + d} + ${b - d} = ${a + b}`); }
  if ((m = /^How many ways can you make (\d+) by adding two of the numbers 10, 20, 30, 40, 50, 60, 70, 80, 90\? A number may be used twice, and two numbers in the other order count as the same way\.$/.exec(Q))) {
    const n = N(m[1]); let c = 0; for (let x = 10; x <= 90; x += 10) for (let y = x; y <= 90; y += 10) if (x + y === n) c++; return is(c);
  }
  if ((m = /^(\w+) makes (\d+) with (\d+) \+ (\d+)\. (\w+) starts with (\d+) instead of \3\. What must \5 add to \6 to make \2\?$/.exec(Q))) { expect(N(m[3]) + N(m[4])).toBe(N(m[2])); return is(N(m[2]) - N(m[6])); }
  if (p?.kind === "io") {
    // Topic 5: op "−", the rule takes away (r below is what is added: the rule, or minus the rule)
    const sg = p.op === "−" ? -1 : 1, cols = p.ins.map((x, j) => [x, p.outs[j]]), full = cols.filter((_, j) => !p.ask || p.ask[1] !== j);
    if (Q === "One Out number does not follow the rule. Which one?") { expect(p.rule).toBeDefined(); expect(p.ask).toBeUndefined(); const bad = cols.filter(([x, y]) => x + sg * p.rule! !== y); expect(bad.length).toBe(1); for (const o of opts) expect(p.outs).toContain(N(o)); return is(bad[0][1]); }
    const r = p.rule !== undefined ? sg * p.rule : full[0][1] - full[0][0]; for (const [x, y] of full) expect(x + r).toBe(y); expect(Math.sign(r)).toBe(sg);
    if (Q === "What is the rule of the table?") { expect([p.rule, p.ask]).toEqual([undefined, undefined]); return exactlyOne((o) => o === (r < 0 ? `Subtract ${-r}` : `Add ${r}`)); }
    expect(Q).toBe(p.rule === undefined ? "Find the rule first. Which number goes in the box with the question mark?" : "Use the rule. Which number goes in the box with the question mark?");
    const [row, j] = p.ask!; return is(row === "in" ? p.outs[j] - r : p.ins[j] + r);
  }
  if ((m = /^(\w+) has (\d+) red ([\w ]+), (\d+) blue \3 and (\d+) green \3\. Which addition sentence tells the story\?$/.exec(Q))) return exactlyOne((o) => holds(o) && same(terms(o.split(" = ")[0]), [N(m![2]), N(m![4]), N(m![5])]));
  if ((m = /^(\w+) has (\d+) red ([\w ]+), (\d+) blue \3 and (\d+) green \3\. To add them, which two numbers make 10 first\?$/.exec(Q))) {
    const l = [N(m[2]), N(m[4]), N(m[5])], ten = [[0, 1], [0, 2], [1, 2]].filter(([i, j]) => l[i] + l[j] === 10);
    return exactlyOne((o) => (ten.length ? ten.some(([i, j]) => o === `${l[i]} and ${l[j]}`) : o === "No two of them make 10"));
  }
  if ((m = /^(\w+) has (\d+), (\d+) and (\d+) ([\w ]+) in three bags\. (\w+) has (\d+), (\d+) and (\d+)\. Who has more \5, and how many more\?$/.exec(Q))) {
    const a = N(m[2]) + N(m[3]) + N(m[4]), b = N(m[7]) + N(m[8]) + N(m[9]); return exactlyOne((o) => o === (a === b ? "They have the same number" : `${a > b ? m![1] : m![6]}, ${Math.abs(a - b)} more`));
  }
  if ((m = /^(\w+) says (\d+) \+ (\d+) = (\d+)\. Is \1 right\?$/.exec(Q))) {
    const s = N(m[2]) + N(m[3]), ok = N(m[4]) === s; return exactlyOne((o) => { const f = /^(Yes|No): the sum is (\d+)$/.exec(o); expect(f, o).not.toBeNull(); return (f![1] === "Yes") === ok && N(f![2]) === s; });
  }
  if ((m = /^Which addition sentence describes the (blocks|picture|open number line|bar diagram)\?$/.exec(Q))) {
    const ps = m[1] === "blocks" ? (() => { if (p?.kind !== "blocks2") throw new Error("no blocks"); expect(p.op).toBe("+"); return [10 * p.a[0] + p.a[1], 10 * p.b[0] + p.b[1]]; })()
      : m[1] === "picture" ? rowsOf(p) : m[1] === "open number line" ? (() => { const l = lineOf(p); expect(l.shown).toBe(true); return [l.start, sum(l.steps)]; })()
      : (() => { if (p?.kind !== "bar") throw new Error("no bar diagram"); expect(p.ask).toBe(-1); return p.parts; })();
    return exactlyOne((o) => holds(o) && same(terms(o.split(" = ")[0]), ps));
  }

  // ---- Topic 4: blocks, column additions, partial sums, three and four numbers ----
  const rc = (o: string) => { const f = /^(\d+) rods? and (\d+) cubes?$/.exec(o); expect(f, o).not.toBeNull(); return [N(f![1]), N(f![2])]; };
  const blk = (a: number, b: number) => { if (p?.kind !== "blocks2") throw new Error("no blocks"); expect([p.a, p.b, p.op]).toEqual([[Math.floor(a / 10), a % 10], [Math.floor(b / 10), b % 10], "+"]); };
  const colOf = (pp: CountPic | undefined) => { if (pp?.kind !== "col") throw new Error("no column addition"); expect(pp.nums.every((x) => x >= 10 && x <= 99)).toBe(true); return pp; };
  if ((m = /^Which addition needs (a|no) trade, 10 cubes for 1 new rod\?$/.exec(Q))) return exactlyOne((o) => { const [x, y] = terms(o); return (x % 10) + (y % 10) >= 10 === (m![1] === "a"); });
  if ((m = /^(\w+) puts the blocks for (\d+) and the blocks for (\d+) together\. \1 trades 10 cubes for 1 rod if there are 10 or more\. How many rods and cubes are there then\?$/.exec(Q))) { const s = N(m[2]) + N(m[3]); return exactlyOne((o) => { const [t, c] = rc(o); return c <= 9 && 10 * t + c === s; }); }
  if ((m = /^The blocks show (\d+) \+ (\d+)\. Trade 10 cubes for 1 rod if you can\. How many single cubes are left\?$/.exec(Q))) { blk(N(m[1]), N(m[2])); return is((N(m[1]) + N(m[2])) % 10); }
  if ((m = /^The blocks show (\d+) \+ (\d+)\. Put them together and trade 10 cubes for 1 rod if you can\. How many more cubes would make the next rod\?$/.exec(Q))) { blk(N(m[1]), N(m[2])); const o = (N(m[1]) + N(m[2])) % 10; expect(o).toBeGreaterThan(0); return is(10 - o); }
  if ((m = /^(\w+) adds (\d+) \+ (\d+) with blocks and gets (\d+) rods? and (\d+) cubes?\. \1 writes (\d+)\. What is the right sum\?$/.exec(Q))) {
    const a = N(m[2]), b = N(m[3]); expect([N(m[4]), N(m[5]), m[6]]).toEqual([Math.floor(a / 10) + Math.floor(b / 10), (a % 10) + (b % 10), `${m[4]}${m[5]}`]); return is(a + b);
  }
  if ((m = /^(\w+) has the blocks for (\d+)\. \1 adds some (cubes|rods and cubes) and trades 10 cubes for 1 rod if there are 10 or more\. Now \1 has (\d+) rods? and (\d+) cubes?\. Which number did \1 add\?$/.exec(Q))) {
    const b = 10 * N(m[4]) + N(m[5]) - N(m[2]); expect(N(m[5])).toBeLessThan(10); expect(m[3] === "cubes").toBe(b < 10); return is(b);
  }
  if ((m = /^(\w+)'s blocks show (\d+) \+ (\d+)\. (\w+)'s blocks show (\d+) \+ (\d+)\. Whose blocks make more, and how many more\?$/.exec(Q))) {
    const x = N(m[2]) + N(m[3]), y = N(m[5]) + N(m[6]); return exactlyOne((o) => o === (x === y ? "They make the same" : `${x > y ? m![1] : m![4]}'s, ${Math.abs(x - y)} more`));
  }
  if (Q === "Add the ones first, then the tens. What number goes in the box?") { const c = colOf(p); expect([c.below, c.carry]).toEqual([["?"], undefined]); return is(sum(c.nums)); }
  if (Q === "Partial sums: add the tens, then the ones, then the two together. What number goes in the box?") {
    const c = colOf(p), want = [10 * sum(c.nums.map((x) => Math.floor(x / 10))), sum(c.nums.map((x) => x % 10)), sum(c.nums)], j = c.below.indexOf("?");
    expect(c.below.length).toBe(3); c.below.forEach((v, i) => { if (i !== j) expect(v).toBe(want[i]); }); expect(c.below.filter((v) => v === "?").length).toBe(1); return is(want[j]);
  }
  if ((m = /^The ones make (\d+)\. Which number goes in the small box over the tens\?$/.exec(Q))) { const c = colOf(p), o = sum(c.nums.map((x) => x % 10)); expect([c.carry, c.below, N(m[1])]).toEqual(["?", [], o]); return is(Math.floor(o / 10)); }
  if ((m = /^What is the (tens|ones) digit of (\d+) \+ (\d+)\?$/.exec(Q))) { const s = N(m[2]) + N(m[3]); expect(s).toBeLessThan(100); return is(m[1] === "tens" ? Math.floor(s / 10) : s % 10); }
  if ((m = /^(\w+) adds (\d+) \+ (\d+) and writes (\d+)\. What did \1 do wrong\?$/.exec(Q))) {
    const a = N(m[2]), b = N(m[3]), s = a + b, w = N(m[4]), T = Math.floor(a / 10) + Math.floor(b / 10), O = (a % 10) + (b % 10);
    return exactlyOne((o) => { const claim = o.endsWith("forgot the new ten") ? s - 10 : o.endsWith(`wrote all ${O} ones under the ones`) ? N(`${T}${O}`) : o.endsWith("added the new ten twice") ? s + 10 : o === `Nothing: ${s} is right` ? s : NaN; expect(claim, o).not.toBeNaN(); return claim === w; });
  }
  if ((m = /^Which digit is missing\? (\d+|\d\?|\?\d) \+ (\d+|\d\?|\?\d) = (\d+)$/.exec(Q))) {
    const [x, y] = [m[1], m[2]]; expect((x + y).split("?").length).toBe(2);
    return exactlyOne((o) => { const d = N(o), put = (t: string) => N(t.replace("?", o)); expect(d >= 0 && d <= 9).toBe(true); if (/^\?/.test(x) || /^\?/.test(y)) { if (d === 0) return false; } return put(x) + put(y) === N(m![3]); });
  }
  if ((m = /^What must you add to (\d+) to make 100\?$/.exec(Q))) return is(100 - N(m[1]));
  if (Q === "Which addition makes exactly 100?") return exactlyOne((o) => val(o) === 100);
  if ((m = /^(\w+) adds (\d+) \+ (\d+) in steps: (\d+) \+ (\d+) = (\d+), then (\d+) \+ (\d+) = (\d+)\. Which step is wrong\?$/.exec(Q))) {
    const [a, b, a2, t, x, x2, o, y] = [2, 3, 4, 5, 6, 7, 8, 9].map((k) => N(m![k])); expect([a2, t, x2, o]).toEqual([a, b - (b % 10), x, b % 10]);
    const s1 = a + t === x, s2 = x + o === y, want = !s1 && !s2 ? "Both steps" : !s1 ? "The first step" : !s2 ? "The second step" : "Neither: both steps are right";
    return exactlyOne((op) => op === want);
  }
  if ((m = /^To add (.+), which two numbers have ones that make a ten\?$/.exec(Q))) {
    const l = terms(m[1]); expect(l.length).toBe(3); const ok = (x: number, y: number) => (x % 10) + (y % 10) === 10, any = [[0, 1], [0, 2], [1, 2]].some(([i, j]) => ok(l[i], l[j]));
    return exactlyOne((o) => (o === "No two of them" ? !any : ((x, y) => l.includes(x) && l.includes(y) && x !== y && ok(x, y))(...(pairOf(o).map(N) as [number, number]))));
  }
  if ((m = /^To add (.+), which two pairs have ones that make tens\?$/.exec(Q))) {
    const l = terms(m[1]); expect(l.length).toBe(4); const ok = (x: number, y: number) => (x % 10) + (y % 10) === 10;
    const ways = [[[0, 1], [2, 3]], [[0, 2], [1, 3]], [[0, 3], [1, 2]]].filter((w) => w.every(([i, j]) => ok(l[i], l[j])));
    return exactlyOne((o) => { if (o === "No pairs do") return !ways.length; const ps = o.split(", ").map((x) => pairOf(x).map(N)); expect(bag(ps.flat())).toBe(bag(l)); return ps.every(([x, y]) => ok(x, y)); });
  }
  if ((m = /^(\w+) adds (.+) in a column\. The ones make (\d+), and \1 writes 1 over the tens\. What is the right sum\?$/.exec(Q))) { const l = terms(m[2]); expect(sum(l.map((x) => x % 10))).toBe(N(m[3])); expect(N(m[3])).toBeGreaterThanOrEqual(20); return is(sum(l)); }
  if ((m = /^(\w+) has (\d+) red ([\w ]+), (\d+) blue \3, (\d+) green \3 and (\d+) yellow \3\. Which addition sentence tells the story\?$/.exec(Q))) return exactlyOne((o) => holds(o) && same(terms(o.split(" = ")[0]), [N(m![2]), N(m![4]), N(m![5]), N(m![6])]));
  if ((m = /^(\w+) has (.+?) ([a-z ]+) in (two|three|four) bags\. (\w+) has (.+)\. Who has more \3, and how many more\?$/.exec(Q))) {
    const ls = (t: string) => t.replace(" and ", ", ").split(", ").map(N), a = ls(m[2]), b = ls(m[6]); expect(a.length).toBe(["two", "three", "four"].indexOf(m[4]) + 2);
    const x = sum(a), y = sum(b); return exactlyOne((o) => o === (x === y ? "They have the same number" : `${x > y ? m![1] : m![5]}, ${Math.abs(x - y)} more`));
  }

  // ---- Topic 5: subtracting within 100 with strategies ----
  /** "Both jumps are right" or "The −7: it should be +7": exactly one makes the two jumps (signed) make `tot`. */
  const fixes2 = (x: number, y: number, tot: number) => { expect(x).not.toBe(y); return exactlyOne((o) => { if (o === "Both jumps are right") return x + y === tot; const f = /^The ([+−])(\d+): it should be ([+−])(\d+)$/.exec(o); expect(f, o).not.toBeNull(); const sg = (c: string) => (c === "+" ? 1 : -1), was = sg(f![1]) * N(f![2]), v = sg(f![3]) * N(f![4]); expect([x, y]).toContain(was); return (was === x ? v + y : x + v) === tot; }); };
  const stopsOf = (a: number, l: number[]) => l.reduce((z, k) => [...z, z[z.length - 1] + k], [a]);
  /** The blocks of a subtraction: [all, crossed out]. */
  const blkS = (): [number, number] => { if (p?.kind !== "blocks") throw new Error("no blocks"); expect(p.slots).toBeUndefined(); const t = p.away ?? 0, o = p.awayOnes ?? 0, br = p.broke ?? 0; expect(t <= p.tens && o <= p.ones + 10 * br).toBe(true); return [10 * (p.tens + br) + p.ones, 10 * t + o]; };
  if ((m = /^Start at (\d+) and count back: (.+)\. Which subtraction did you do\?$/.exec(Q))) {
    const a = N(m[1]), l = [a, ...m[2].split(", ").map(N)], d = l.slice(1).map((x, j) => l[j] - x), t = d.filter((x) => x === 10).length;
    expect(d.every((x, j) => (j < t ? x === 10 : x === 1))).toBe(true); return exactlyOne((o) => o === `${a} − ${a - l[l.length - 1]}`);
  }
  if ((m = /^(\w+) says (1|10) less than (\d+) is (\d+)\. What did \1 do\?$/.exec(Q))) {
    const n = N(m[3]), c = N(m[4]); expect(c).not.toBe(n - N(m[2]));
    return exactlyOne((o) => { const f = /^\w+ found (\d+) (more|less), not (1|10) less$/.exec(o); expect(f, o).not.toBeNull(); return n + (f![2] === "more" ? 1 : -1) * N(f![1]) === c; });
  }
  if (Q === "Which subtraction goes from the number shown to the box with the question mark?") {
    if (p?.kind !== "chart") throw new Error("no chart"); const from = p.from!, to = p.to!, k = p.mark[0], n = p.ask!; expect([to - from, (from - 1) % 10, p.mark.length, to <= 100, n < k]).toEqual([29, 0, 1, true, true]);
    for (let x = from; x <= to; x++) if (x !== k && x !== n) expect(p.hide).toContain(x);
    return exactlyOne((o) => terms(o).length === 2 && terms(o)[0] === k && val(o) === n);
  }
  if ((m = /^The open number line subtracts (\d+) − (\d+)(?:: back (\d+), then ahead (\d+))?\. Where does the last jump land\?$/.exec(Q))) {
    const l = lineOf(p), b = N(m[2]); expect([l.start, -sum(l.steps), l.shown]).toEqual([N(m[1]), b, false]);
    if (m[3]) expect(l.steps).toEqual([-N(m[3]), N(m[4])]); else expect(l.steps).toEqual([-(b - (b % 10)), -(b % 10)]);
    return is(l.end);
  }
  if ((m = /^Which number was taken away from (\d+) on the open number line\?$/.exec(Q)) || (m = /^The open number line jumps back, then ahead\. Which number was taken away from (\d+)\?$/.exec(Q))) {
    const l = lineOf(p); expect([l.start, l.shown]).toEqual([N(m[1]), true]);
    if (Q.includes("ahead")) expect([l.steps.length, l.steps[0] < 0, l.steps[1] > 0]).toEqual([2, true, true]); else expect(l.steps.every((x) => x < 0)).toBe(true);
    return is(-sum(l.steps));
  }
  if ((m = /^The open number line takes (\d+) away from (\d+)\. How big is the jump with the question mark\?$/.exec(Q))) {
    const l = lineOf(p); expect([l.start, -sum(l.steps), l.shown, l.ask !== undefined, l.steps.every((x) => x < 0)]).toEqual([N(m[2]), N(m[1]), true, true, true]); return is(-l.steps[l.ask!]);
  }
  if ((m = /^Which jumps take (\d+) away from (\d+) and stop on a ten on the way\?$/.exec(Q))) {
    const b = N(m[1]), a = N(m[2]); return exactlyOne((o) => { const j = jumpsOf(o); return j.every((x) => x < 0) && -sum(j) === b && stopsOf(a, j).slice(1, -1).some((x) => x % 10 === 0); });
  }
  if ((m = /^\w+ subtracts (\d+) − (\d+) on an open number line with a jump of −(\d+) and a jump of −(\d+)\. Is one of the jumps wrong\?$/.exec(Q))) return fixes2(-N(m[3]), -N(m[4]), -N(m[2]));
  if ((m = /^\w+ subtracts (\d+) − (\d+) with a jump of −(\d+), then a jump of −(\d+)\. Which jump is wrong\?$/.exec(Q))) return fixes2(-N(m[3]), -N(m[4]), -N(m[2]));
  if ((m = /^The open number line takes (\d+) away from (\d+) in one jump\. Where does it land\?$/.exec(Q))) { const l = lineOf(p); expect([l.start, l.steps, l.shown]).toEqual([N(m[2]), [-N(m[1])], false]); expect(N(m[1]) % 10).toBe(0); return is(l.end); }
  if ((m = /^What is the (tens|ones) digit of (\d+) − (\d+)\?$/.exec(Q))) { const v = N(m[2]) - N(m[3]); return is(m[1] === "tens" ? Math.floor(v / 10) : v % 10); }
  if ((m = /^To find (\d+) − (\d+), (\w+) counts on from \2 to the next ten first\. How big is that first jump\?$/.exec(Q))) { const b = N(m[2]); expect(b % 10).not.toBe(0); return is(10 - (b % 10)); }
  if ((m = /^The open number line counts on from (\d+) to (\d+)\. How big is the jump with the question mark\?$/.exec(Q))) {
    const l = lineOf(p); expect([l.start, l.end, l.shown, l.ask !== undefined, l.steps.every((x) => x > 0)]).toEqual([N(m[1]), N(m[2]), true, true, true]); return is(l.steps[l.ask!]);
  }
  if ((m = /^Which jumps count on from (\d+) to (\d+) and stop on tens\?$/.exec(Q))) {
    const b = N(m[1]), a = N(m[2]); return exactlyOne((o) => { const j = jumpsOf(o); return j.every((x) => x > 0) && sum(j) === a - b && stopsOf(b, j).slice(1, -1).every((x) => x % 10 === 0); });
  }
  if ((m = /^Which subtraction fact goes with (\d+) \+ (\d+) = (\d+)\?$/.exec(Q))) {
    const [a, b, s] = [N(m[1]), N(m[2]), N(m[3])]; expect(a + b).toBe(s); return exactlyOne((o) => !o.includes("+") && holds(o) && terms(o.split(" = ")[0])[0] === s && bag(numsIn(o)) === bag([a, b, s]));
  }
  if ((m = /^(\w+) says (\d+) − (\d+) = (\d+)\. Check with addition: is \1 right\?$/.exec(Q))) {
    const [n, k, c] = [N(m[2]), N(m[3]), N(m[4])];
    return exactlyOne((o) => { const f = /^(Yes|No): (\d+) \+ (\d+) = (\d+)$/.exec(o); expect(f, o).not.toBeNull(); expect([N(f![2]), N(f![3])]).toEqual([k, c]); return N(f![4]) === k + c && (f![1] === "Yes") === (k + c === n); });
  }
  if ((m = /^Which does NOT belong to the fact family of (\d+), (\d+) and (\d+)\?$/.exec(Q))) { const ns = [N(m[1]), N(m[2]), N(m[3])]; expect(ns[0] + ns[1]).toBe(ns[2]); return exactlyOne((o) => !fits(o, ns)); }
  if ((m = /^To subtract (\d+) − (\d+), (\w+) breaks apart \2 to get to a ten first\. Which parts does \3 take away, in order\?$/.exec(Q))) {
    const a = N(m[1]), k = N(m[2]); return exactlyOne((o) => { const f = /^(\d+), then (\d+)$/.exec(o); expect(f, o).not.toBeNull(); return N(f![1]) + N(f![2]) === k && (a - N(f![1])) % 10 === 0; });
  }
  if ((m = /^The open number line takes (\d+) from (\d+) by getting to a ten first\. How big is the jump with the question mark\?$/.exec(Q))) {
    const l = lineOf(p); expect([l.start, -sum(l.steps), l.shown, l.ask !== undefined, (l.start + l.steps[0]) % 10]).toEqual([N(m[2]), N(m[1]), true, true, 0]); return is(-l.steps[l.ask!]);
  }
  if ((m = /^Which subtraction can you do by breaking apart (\d+) into (\d+) first, then (\d+), to get to a ten\?$/.exec(Q))) {
    const k = N(m[1]), u = N(m[2]); expect(u + N(m[3])).toBe(k); return exactlyOne((o) => { const [x, y] = terms(o); return y === -k && x % 10 === u; });
  }
  if ((m = /^\w+ takes (\d+) away from a number in the (\d)0s by breaking \1 into (\d+) and (\d+) to get to a ten\. What is the difference\?$/.exec(Q))) {
    const k = N(m[1]), u = N(m[3]); expect(u + N(m[4])).toBe(k); return is(10 * N(m[2]) + u - k);
  }
  if ((m = /^(\w+) takes (\d+) from (\d+): \3 − (\d+) = (\d+), then \5 − (\d+) = (\d+)\. What is the right difference\?$/.exec(Q))) {
    const [k, a, u, t, r, w] = [2, 3, 4, 5, 6, 7].map((j) => N(m![j])); expect([a - u, t % 10, u + r]).toEqual([t, 0, k]); expect(w).not.toBe(a - k); return is(a - k);
  }
  if ((m = /^(\w+) subtracts (\d+) − (\d+) with a jump of −(\d+)\. How far ahead is the jump with the question mark\?$/.exec(Q))) {
    const l = lineOf(p); expect([l.start, l.steps[0], l.ask, l.steps.length, -sum(l.steps)]).toEqual([N(m[2]), -N(m[4]), 1, 2, N(m[3])]); return is(l.steps[1]);
  }
  if ((m = /^Which jumps take (\d+) away from (\d+) with a jump of tens back, then a jump ahead\?$/.exec(Q))) { const b = N(m[1]); return exactlyOne((o) => { const j = jumpsOf(o); return j.length === 2 && j[0] < 0 && j[0] % 10 === 0 && j[1] > 0 && -sum(j) === b; }); }
  if ((m = /^(\w+) subtracts (\d+) − (\d+) by taking away (\d+) instead: \2 − \4 = (\d+)\. What must \1 do next\?$/.exec(Q))) {
    const a = N(m[2]), b = N(m[3]), t = N(m[5]); expect(a - N(m[4])).toBe(t);
    return exactlyOne((o) => { const f = /^(?:(Take away|Add) (\d+)|Nothing): (\d+)$/.exec(o); expect(f, o).not.toBeNull(); const v = f![1] ? t + (f![1] === "Add" ? 1 : -1) * N(f![2]) : t; expect(v).toBe(N(f![3])); return v === a - b; });
  }
  if ((m = /^Which subtraction has the same answer as (\d+) − (\d+), and takes away a ten\?$/.exec(Q))) { const v = N(m[1]) - N(m[2]); return exactlyOne((o) => terms(o).length === 2 && val(o) === v && terms(o)[1] % 10 === 0); }
  if ((m = /^(\w+) says (\d+) − (\d+) = (\d+) − (\d+)\. Is \1 right\?$/.exec(Q))) {
    const l = `${m[2]} − ${m[3]}`, ok = holds(`${l} = ${m[4]} − ${m[5]}`);
    return exactlyOne((o) => { const y = /^Yes: both sides make (\d+)$/.exec(o); if (y) return ok && N(y[1]) === val(l); const no = /^No: (.+)$/.exec(o)!; expect(no[1].startsWith(`${l} = `)).toBe(true); expect(terms(no[1].split(" = ")[1])[1]).toBe(-N(m![5])); return !ok && holds(no[1]); });
  }
  if ((m = /^To subtract (\d+) − (\d+), (\w+) adds (\d+) to both numbers\. Which subtraction does \3 do, and what is the difference\?$/.exec(Q))) { const a = N(m[1]), b = N(m[2]), d = N(m[4]); return exactlyOne((o) => o === `${a + d} − ${b + d} = ${a - b}`); }
  if ((m = /^Which two numbers have a difference of (\d+)\? (.+)$/.exec(Q))) { const l = m[2].split(", ").map(N); return exactlyOne((o) => { const [x, y] = pairOf(o).map(N); expect(l).toContain(x); expect(l).toContain(y); return x - y === N(m![1]); }); }
  if ((m = /^Ways to make (\d+) with subtraction: (.+)\. What is missing\?$/.exec(Q))) {
    const n = N(m[1]), l = m[2].split(", "), at = l.indexOf("___"), firsts = l.map((x) => (x === "___" ? null : terms(x)));
    for (const f of firsts) if (f) expect(sum(f)).toBe(n);
    const known = firsts.map((f, j) => [j, f?.[0]] as const).filter(([, v]) => v !== undefined), step = (known[1][1]! - known[0][1]!) / (known[1][0] - known[0][0]);
    expect([1, 10]).toContain(Math.abs(step)); for (const [j, v] of known) expect(v).toBe(known[0][1]! + step * (j - known[0][0]));
    const x = known[0][1]! + step * (at - known[0][0]); return exactlyOne((o) => o === `${x} − ${x - n}`);
  }
  if ((m = /^How many ways can you make (\d+) by taking one of the numbers 10, 20, 30, 40, 50, 60, 70, 80, 90 away from another one of them\?$/.exec(Q))) {
    const n = N(m[1]); let c = 0; for (let x = 10; x <= 90; x += 10) for (let y = 10; y <= 90; y += 10) if (x - y === n) c++; return is(c);
  }
  if ((m = /^Which subtraction sentence describes the (blocks|open number line|bar diagram|bars)\?$/.exec(Q))) {
    const [a, b] = m[1] === "blocks" ? blkS() : m[1] === "open number line" ? (() => { const l = lineOf(p); expect(l.shown && l.steps.every((x) => x < 0)).toBe(true); return [l.start, -sum(l.steps)]; })()
      : m[1] === "bar diagram" ? (() => { if (p?.kind !== "bar") throw new Error("no bar diagram"); expect(p.ask).toBe(1); return [sum(p.parts), p.parts[0]]; })()
      : (() => { if (p?.kind !== "barCmp") throw new Error("no bars"); expect(p.ask).toBe("diff"); return [p.big, p.small]; })();
    return exactlyOne((o) => holds(o) && same(terms(o.split(" = ")[0]), [a, -b]));
  }
  if (Q === "Which subtraction sentence does NOT describe the blocks?") { const [a, b] = blkS(); for (const o of opts) expect(holds(o)).toBe(true); return exactlyOne((o) => !fits(o, [a, b, a - b])); }
  if ((m = /^(\w+) writes (.+) for the picture\. (\w+) writes (.+)\. Who is right\?$/.exec(Q)) && p?.kind === "blocks") {
    const [x, y] = blkS(), ns = [x, y, x - y], a = fits(m[2], ns) && !m[2].includes("+"), b = fits(m[4], ns) && !m[4].includes("+");
    return exactlyOne((o) => o === (a && b ? "Both are right" : a ? `Only ${m![1]}` : b ? `Only ${m![3]}` : "Neither is right"));
  }


  // ---- Topic 6: subtracting within 100 (blocks with a rod broken, columns, place value, partial differences) ----
  const tD = (x: number) => Math.floor(x / 10), oD = (x: number) => x % 10;
  /** "3 rods and 1 cube" → [3, 1] (rod/cube for 1, rods/cubes otherwise). */
  const rcOf = (o: string): [number, number] => { const f = /^(\d+) (rods?) and (\d+) (cubes?)$/.exec(o); expect(f, o).not.toBeNull(); expect([f![2], f![4]]).toEqual([N(f![1]) === 1 ? "rod" : "rods", N(f![3]) === 1 ? "cube" : "cubes"]); return [N(f![1]), N(f![3])]; };
  const toOf = (o: string): [number, number] => { const f = /^(\d+) (tens?) and (\d+) (ones?)$/.exec(o); expect(f, o).not.toBeNull(); expect([f![2], f![4]]).toEqual([N(f![1]) === 1 ? "ten" : "tens", N(f![3]) === 1 ? "one" : "ones"]); return [N(f![1]), N(f![3])]; };
  const rcIs = (n: number) => exactlyOne((o) => same(rcOf(o), [tD(n), oD(n)]));
  const toIs = (n: number) => exactlyOne((o) => same(toOf(o), [tD(n), oD(n)]));
  /** The column subtraction: [a, b]; the broken ten over a (when shown) is right. */
  const colS = (): [number, number] => {
    if (p?.kind !== "col") throw new Error("no column subtraction"); expect([p.op, p.carry, p.nums.length]).toEqual(["−", undefined, 2]);
    const [a, b] = p.nums; expect(a >= 10 && a <= 99 && b >= 1 && b < a).toBe(true);
    if (p.trade) { expect(oD(a) < oD(b)).toBe(true); p.trade.forEach((x, j) => { if (x !== "?") expect(x).toBe([tD(a) - 1, oD(a) + 10][j]); }); }
    return [a, b];
  };
  const listOf = (t: string) => t.split(/, | and /);
  if ((m = /^The blocks show (\d+) − (\d+)\. How many rods and cubes are left\?$/.exec(Q))) { const [a, b] = blkS(); expect([a, b, (p as { broke?: number }).broke]).toEqual([N(m[1]), N(m[2]), undefined]); return rcIs(a - b); }
  if ((m = /^Which number of cubes can you take away from (\d+) without breaking a rod\?$/.exec(Q))) { const a = N(m[1]); return exactlyOne((o) => N(o) >= 1 && N(o) <= oD(a)); }
  if ((m = /^(\w+) has the blocks for (\d+)\. \1 crosses out some (cubes|rods and cubes)\. Now (\d+) rods? and (\d+) cubes? are left\. (?:How many cubes did \1 cross out|Which number did \1 take away)\?$/.exec(Q))) {
    const a = N(m[2]), n = 10 * N(m[4]) + N(m[5]); expect(n < a && oD(n) <= oD(a)).toBe(true); if (m[3] === "cubes") expect(tD(n)).toBe(tD(a)); return is(a - n);
  }
  if ((m = /^Which subtraction leaves (\d+) rods? and (\d+) cubes?\?$/.exec(Q))) { const n = 10 * N(m[1]) + N(m[2]); return exactlyOne((o) => terms(o).length === 2 && val(o) === n); }
  if ((m = /^The blocks show (\d+)\. Cross out (\d+) cubes?, then (\d+) more cubes?\. How many are left\?$/.exec(Q))) { const [a, x] = blkS(); expect([a, x]).toEqual([N(m[1]), 0]); return is(a - N(m[2]) - N(m[3])); }
  if ((m = /^The blocks show (\d+)\. Cross out (\d+) rods? and (\d+) cubes?, then (\d+) more rods?\. How many are left\?$/.exec(Q))) { const [a, x] = blkS(); expect([a, x]).toEqual([N(m[1]), 0]); return is(a - 10 * N(m[2]) - N(m[3]) - 10 * N(m[4])); }
  if ((m = /^How many of these can you do without breaking a rod: (.+)\?$/.exec(Q))) {
    const l = listOf(m[1]).map(terms), a = l[0][0]; for (const t of l) { expect(t[0]).toBe(a); expect(t.length).toBe(2); } return is(l.filter((t) => -t[1] <= oD(a)).length);
  }
  if ((m = /^(\w+) has the blocks for (\d+)\. To take away (\d+)(?: cubes?)?, \1 breaks 1 rod into 10 cubes\. How many rods and cubes does \1 have now, before taking any away\?$/.exec(Q))) {
    const a = N(m[2]), b = N(m[3]); expect(oD(a) < oD(b) && b < a).toBe(true); return exactlyOne((o) => same(rcOf(o), [tD(a) - 1, oD(a) + 10]));
  }
  if ((m = /^The blocks show (\d+) − (\d+): a rod was broken into 10 cubes, and (.+) are crossed out\. How many are left\?$/.exec(Q))) {
    const [a, b] = blkS(); expect([a, b, (p as { broke?: number }).broke, oD(a) < oD(b)]).toEqual([N(m[1]), N(m[2]), 1, true]);
    expect(m[3]).toBe(b >= 10 ? `${tD(b)} ${tD(b) === 1 ? "rod" : "rods"} and ${oD(b)} ${oD(b) === 1 ? "cube" : "cubes"}` : `${b} cubes`); return is(a - b);
  }
  if ((m = /^Which subtraction needs (a|no) broken rod\?$/.exec(Q))) return exactlyOne((o) => { const [x, y] = terms(o); expect(x + y).toBeGreaterThan(0); return (oD(x) < oD(-y)) === (m![1] === "a"); });
  if ((m = /^After breaking a rod, (\w+) has (\d+) rods? and (\d+) cubes?\. \1 crosses out (\d+) cubes?\. How many are left\?$/.exec(Q))) { const c = N(m[3]), k = N(m[4]); expect(c >= 10 && c <= 19 && k > c - 10 && k <= c).toBe(true); return is(10 * N(m[2]) + c - k); }
  if ((m = /^(\w+) takes (\d+) away from (\d+) and gets (\d+)\. What did \1 do\?$/.exec(Q))) {
    const b = N(m[2]), a = N(m[3]), w = N(m[4]), n = a - b; expect(oD(a) < oD(b)).toBe(true);
    return exactlyOne((o) => {
      let f: RegExpExecArray | null;
      if ((f = /^Took (\d) from (\d), no (rod|ten) broken$/.exec(o))) { expect([N(f[1]), N(f[2])]).toEqual([oD(a), oD(b)]); return 10 * (tD(a) - tD(b)) + oD(b) - oD(a) === w; }
      if (o === "Broke a rod, then lost its 10 cubes" || o === "Broke a ten, then took one ten too many") return n - 10 === w;
      if (o === "Crossed out 1 cube too few" || o === "Took away 1 one too few") return n + 1 === w;
      f = /^Nothing: (\d+) is right$/.exec(o); expect(f, o).not.toBeNull(); expect(N(f![1])).toBe(n); return n === w;
    });
  }
  if ((m = /^(\w+) works out (\d+) − (\d+) and gets (\d+)\. What did \1 do\?$/.exec(Q))) {
    const a = N(m[2]), b = N(m[3]), w = N(m[4]), v: Record<string, number> = { "Added instead of subtracting": a + b, "Took away only the tens": a - 10 * tD(b), "Took away only the ones": a - oD(b), [`Nothing: ${a - b} is right`]: a - b };
    return exactlyOne((o) => { expect(v[o], o).toBeDefined(); return v[o] === w; });
  }
  if ((m = /^(\w+) has the blocks for (\d+)\. \1 takes away (\d+)(?: cubes?)?, then (\d+) more(?: cubes?)?\. How many are left\?$/.exec(Q))) return is(N(m[2]) - N(m[3]) - N(m[4]));
  if ((m = /^To take (\d+) away from (\d+) with blocks, what do you cross out\?$/.exec(Q))) { const b = N(m[1]); return exactlyOne((o) => same(rcOf(o), [tD(b), oD(b)])); }
  if ((m = /^(\w+)'s blocks show (\d+) − (\d+)\. (\w+)'s blocks show (\d+) − (\d+)\. Whose blocks have more left, and how many more\?$/.exec(Q))) {
    const x = N(m[2]) - N(m[3]), y = N(m[5]) - N(m[6]); return exactlyOne((o) => o === (x === y ? "The same number is left" : `${x > y ? m![1] : m![4]}'s, ${Math.abs(x - y)} more`));
  }
  if ((m = /^To take (\d+) from (\d+) with blocks, (\w+) breaks 1 rod into 10 cubes\. How many single cubes does \3 have then\?$/.exec(Q))) { const b = N(m[1]), a = N(m[2]); expect(oD(a) < oD(b)).toBe(true); return is(oD(a) + 10); }
  if ((m = /^(\w+) has (\d+) rods? and (\d+) cubes?\. \1 gives away (\d+) rods? and (\d+) cubes?\. How many rods and cubes does \1 have left\?$/.exec(Q))) {
    const a = 10 * N(m[2]) + N(m[3]), b = 10 * N(m[4]) + N(m[5]); expect(N(m[3]) <= 9 && N(m[5]) <= 9 && b < a).toBe(true); return rcIs(a - b);
  }
  if ((m = /^(Subtract the ones, then write the tens\. |A ten was broken\. Subtract the ones, then the tens\. |Subtract the ones, then the tens\. |Break a ten if you need to\. Subtract the ones, then the tens\. )What number goes in the box\?$/.exec(Q))) {
    const [a, b] = colS(), c = p as Extract<CountPic, { kind: "col" }>; expect(c.below).toEqual(["?"]);
    if (m[1].startsWith("A ten")) expect(c.trade).toEqual([tD(a) - 1, oD(a) + 10]); else expect(c.trade).toBeUndefined();
    if (m[1].includes("write the tens")) expect(b < 10 && oD(b) <= oD(a)).toBe(true); else if (!m[1].includes("ten")) expect(oD(b) <= oD(a)).toBe(true);
    return is(a - b);
  }
  if ((m = /^To take (\d+) from (\d+), a ten is broken\. Which number goes in the small box over the (ones|tens)\?$/.exec(Q))) {
    const [a, b] = colS(), c = p as Extract<CountPic, { kind: "col" }>, j = m[3] === "tens" ? 0 : 1; expect([a, b, c.below, c.trade?.[j], oD(a) < oD(b)]).toEqual([N(m[2]), N(m[1]), [], "?", true]);
    return is([tD(a) - 1, oD(a) + 10][j]);
  }
  if ((m = /^Which digit is missing\? ((?:\d|\?)+) − ((?:\d|\?)+) = ((?:\d|\?)+)$/.exec(Q))) {
    const eq = `${m[1]} − ${m[2]} = ${m[3]}`; expect(eq.split("?").length).toBe(2);
    return exactlyOne((o) => { expect(/^\d$/.test(o)).toBe(true); const e = eq.replace("?", o); return !/(^| )0\d/.test(e) && holds(e); });
  }
  if ((m = /^Which is the same as (\d+) − (\d+)\?$/.exec(Q))) { const v = N(m[1]) - N(m[2]); return exactlyOne((o) => val(o) === v); }
  if ((m = /^(\w+) takes the same one-digit number away from (\d+) and from (\d+)\. The first difference is (\d+)\. What is the second difference\?$/.exec(Q))) { const k = N(m[2]) - N(m[4]); expect(k >= 1 && k <= 9).toBe(true); return is(N(m[3]) - k); }
  if ((m = /^Start at (\d+)\. Take away (.+)\. Where do you end\?$/.exec(Q))) return is(N(m[1]) - sum(m[2].split(", then ").map(N)));
  if ((m = /^How many of the numbers 2, 3, 4, 5, 6, 7, 8, 9 need a broken ten to be taken away from (\d+)\?$/.exec(Q))) { const a = N(m[1]); return is([2, 3, 4, 5, 6, 7, 8, 9].filter((k) => k > oD(a)).length); }
  if ((m = /^To subtract (\d+) − (\d+), write \1 as (\d+) tens? and some ones\. How many ones\?$/.exec(Q))) { const a = N(m[1]); expect(N(m[3])).toBe(tD(a) - 1); expect(oD(a) < oD(N(m[2]))).toBe(true); return is(a - 10 * N(m[3])); }
  if ((m = /^(\d+) − (\d+): (\d+) tens? take away (\d+) tens?, and (\d+) ones? take away (\d+) ones?\. How many tens and ones are left\?$/.exec(Q))) {
    const a = N(m[1]), b = N(m[2]); expect([N(m[3]), N(m[4]), N(m[5]), N(m[6])]).toEqual([tD(a), tD(b), oD(a), oD(b)]); expect(oD(a) >= oD(b)).toBe(true); return toIs(a - b);
  }
  if ((m = /^Write (\d+) as (\d+) tens? and (\d+) ones?\. Take away (\d+) tens? and (\d+) ones?\. How many tens and ones are left\?$/.exec(Q))) {
    const a = N(m[1]); expect(10 * N(m[2]) + N(m[3])).toBe(a); expect(N(m[3]) >= 10 && N(m[5]) <= 9).toBe(true); return toIs(a - 10 * N(m[4]) - N(m[5]));
  }
  if ((m = /^Which subtraction has a difference of (\d+) and needs no broken ten\?$/.exec(Q))) return exactlyOne((o) => { const [x, y] = terms(o); return terms(o).length === 2 && val(o) === N(m![1]) && oD(x) >= oD(-y); });
  if ((m = /^To take (\d+) from (\d+), (\w+) first takes away (\d+) to get to (\d+)\. How much more must \3 take away\?$/.exec(Q))) {
    const [k, a, u, t] = [1, 2, 4, 5].map((j) => N(m![j])); expect([a - u, t % 10, u < k, k <= 9]).toEqual([t, 0, true, true]); return is(k - u);
  }
  if ((m = /^To take (\d+) away from (\d+), (\w+) first takes away (\d+)\. How much must \3 take away next\?$/.exec(Q))) { const b = N(m[1]), T = N(m[4]); expect(T).toBe(10 * tD(b)); return is(b - T); }
  if ((m = /^(\w+) finds (\d+) − (\d+) in steps: \2 − (\d+) = (\d+), \5 − (\d+) = (\d+), \7 − (\d+) = (\d+)\. Which step is wrong\?$/.exec(Q))) {
    const [a, b, T, X, u, Y, r, Z] = [2, 3, 4, 5, 6, 7, 8, 9].map((j) => N(m![j])), bad = [a - T !== X, X - u !== Y, Y - r !== Z || T + u + r !== b];
    expect(bad.filter(Boolean).length).toBeLessThanOrEqual(1); if (!bad.some(Boolean)) expect(Z).toBe(a - b);
    const A = ["The first step", "The second step", "The third step"]; return exactlyOne((o) => (o === "No step is wrong" ? !bad.some(Boolean) : bad[A.indexOf(o)] === true));
  }
  if ((m = /^(\w+) breaks apart (\d+) as (.+)\. (\w+) breaks it apart as (.+)\. Do they get the same answer for (\d+) − \2\?$/.exec(Q))) {
    const a = N(m[6]), p1 = listOf(m[3]).map(N), p2 = listOf(m[5]).map(N), v1 = a - sum(p1), v2 = a - sum(p2); expect(sum(p1)).toBe(N(m[2]));
    return exactlyOne((o) => o === (v1 === v2 ? `Yes: both get ${v1}` : `No: ${m![1]} gets ${v1}, ${m![4]} gets ${v2}`));
  }
  if ((m = /^Break apart (\d+) into (\d+) and (\d+): (\d+) − \2 = (\d+), then \5 − \3 = ___$/.exec(Q))) { expect([N(m[2]) + N(m[3]), N(m[2]) % 10, N(m[4]) - N(m[2])]).toEqual([N(m[1]), 0, N(m[5])]); return is(N(m[5]) - N(m[3])); }
  if ((m = /^(\d+) − (\d+): \1 − (\d+) = (\d+), then \4 − (\d+) = ___$/.exec(Q))) { const [a, b, T, X, o] = [1, 2, 3, 4, 5].map((j) => N(m![j])); expect([T + o, T % 10, a - T]).toEqual([b, 0, X]); return is(X - o); }
  if ((m = /^(\d+) − (\d+): \1 − (\d+) = (\d+), \4 − (\d+) = (\d+), then \6 − ___ = (\d+)$/.exec(Q))) {
    const [a, b, T, X, u, Y, n] = [1, 2, 3, 4, 5, 6, 7].map((j) => N(m![j])); expect([T % 10, a - T, X - u, Y % 10, n]).toEqual([0, X, Y, 0, a - b]); return is(b - T - u);
  }
  if ((m = /^What is (\d+) − (\d+)\?$/.exec(Q))) return is(N(m[1]) - N(m[2]));
  if ((m = /^Which difference is between (\d+) and (\d+)\?$/.exec(Q))) return exactlyOne((o) => { expect(terms(o).length).toBe(2); return val(o) > N(m![1]) && val(o) < N(m![2]); });
  if ((m = /^The difference of two numbers is (\d+)\. The (bigger|smaller) number is (\d+)\. What is the (smaller|bigger) number\?$/.exec(Q))) { expect(m[2]).not.toBe(m[4]); const d = N(m[1]), x = N(m[3]); return is(m[2] === "bigger" ? x - d : x + d); }
  if ((m = /^Which is greater, (\d+ − \d+) or (\d+ − \d+), and by how much\?$/.exec(Q))) {
    const x = val(m[1]), y = val(m[2]); return exactlyOne((o) => o === (x === y ? "They are the same" : `${x > y ? m![1] : m![2]}, by ${Math.abs(x - y)}`));
  }
  if ((m = /^(\w+) takes a number away from (\d+) and gets (\d+)\. Which number did \1 take away\?$/.exec(Q))) return is(N(m[2]) - N(m[3]));

  // ---- Topic 7: what someone did with a blank, the signs that make a sentence true, a sign and a number ----
  if ((m = /^(\w+) fills the blank in (.+) with (\d+)\. What did \1 do\?$/.exec(Q))) {
    const eq = m[2], w = N(m[3]), [l, r] = eq.split(" = "), other = l.includes("___") ? r : l;
    let n = -1; for (let x = 0; x <= 200 && n < 0; x++) if (holds(fill(eq, x))) n = x;
    const cats = [w === val(other) && "Wrote what the other side makes", numsIn(other).includes(w) && "Copied a number from the other side", Math.abs(w - n) === 10 && "Made a slip of 10", w === n && "Nothing: it is right"].filter(Boolean);
    expect(cats.length, Q).toBe(1);
    return exactlyOne((o) => o === cats[0]);
  }
  if ((m = /^Which sign makes the number sentence true\? (.+)$/.exec(Q))) {
    const pl = holds(m[1].replace("___", "+")), mi = holds(m[1].replace("___", "−"));
    return exactlyOne((o) => o === (pl && mi ? "Both + and −" : pl ? "+ (plus)" : mi ? "− (minus)" : "Neither + nor −"));
  }
  if ((m = /^Which signs make the number sentence true\? (.+)$/.exec(Q))) {
    const e = m[1], k = (e.match(/___/g) ?? []).length;
    return exactlyOne((o) => { const s = o.split(/, | and /); expect(s.length, o).toBe(k); let j = 0; return holds(e.replace(/___/g, () => s[j++])); });
  }
  if ((m = /^Which goes in the blank to make it true\? (.+)$/.exec(Q))) { for (const o of opts) expect(o).toMatch(/^[+−] \d+$/); return exactlyOne((o) => holds(m![1].replace("___", o))); }

  if (Q === "Which equation matches the bar diagram?") {
    if (p?.kind !== "bar") throw new Error("no bar diagram");
    const hidden = p.ask === -1 ? sum(p.parts) : p.parts[p.ask];
    return exactlyOne((o) => holds(fill(o, hidden)));
  }

  // ---- a missing number in an equation (the facts before it are true; equal blanks are one number) ----
  if ((m = /^(.*?)((?:\d+|___)(?: [+−] (?:\d+|___))* = (?:\d+|___)(?: [+−] (?:\d+|___))*)$/.exec(Q)) && m[2].includes("___")) {
    for (const f of m[1].matchAll(/(\d+(?: [+−] \d+)+) = (\d+)/g)) expect(holds(f[0]), Q).toBe(true);
    if (/same/.test(m[1])) expect(m[1]).toMatch(/^(Both numbers are the same\.|Both blanks are the same number\.) $/);
    const u = /^Use (\d+) \+ \1 = (\d+) to find (\d+) \+ (\d+)\. $/.exec(m[1]); if (u) expect(m[2].startsWith(`${u[3]} + ${u[4]} =`)).toBe(true);
    return exactlyOne((o) => holds(fill(m![2], N(o))));
  }

  // ---- true or not ----
  if ((m = /^Which (subtraction )?equation is (NOT )?true\?$/.exec(Q))) { if (m[1]) for (const o of opts) expect(o).not.toContain("+"); return exactlyOne((o) => holds(o) === !m![2]); }
  if (Q === "Which equation uses the right signs?") { for (const o of opts) expect(numsIn(o)).toEqual(numsIn(q.answer)); return exactlyOne(holds); }

  // ---- adding in any order, facts to 10 and 20 ----
  if ((m = /^Which is equal to (.+)\?$/.exec(Q))) { const t = terms(m[1]); expect(bag(terms(q.answer))).toBe(bag(t)); return exactlyOne((o) => val(o) === val(m![1])); }
  if ((m = /^Which is NOT equal to (.+)\?$/.exec(Q))) { for (const o of opts.slice(1)) expect(bag(terms(o))).toBe(bag(terms(m[1]))); return exactlyOne((o) => val(o) !== val(m![1])); }
  if ((m = /^Which two numbers make (\d+)\? (.+)$/.exec(Q))) { const l = m[2].split(", ").map(N); return exactlyOne((o) => { const [x, y] = pairOf(o).map(N); expect(l).toContain(x); expect(l).toContain(y); return x + y === N(m![1]); }); }
  if ((m = /^Which two sums both make (\d+)\?$/.exec(Q))) return exactlyOne((o) => pairOf(o).every((e) => val(e) === N(m![1])));
  if ((m = /^Two numbers make (\d+)\. One is (\d+) more than the other\. Which are they\?$/.exec(Q))) return exactlyOne((o) => { const [x, y] = pairOf(o).map(N); return x + y === N(m![1]) && x - y === N(m![2]); });
  if ((m = /^Which three numbers make (\d+)\?$/.exec(Q))) return exactlyOne((o) => { const l = o.split(", ").map(N); expect(l.length).toBe(3); return sum(l) === N(m![1]); });
  if ((m = /^Which is a way to make (\d+)( with three numbers)?\?$/.exec(Q))) return exactlyOne((o) => val(o) === N(m![1]) && (!m![2] || terms(o).length === 3));
  if ((m = /^Which is NOT a way to make (\d+)\?$/.exec(Q))) return exactlyOne((o) => val(o) !== N(m![1]));
  if ((m = /^(\d+) \+ (\d+) = (\d+)\. Which sum is also \3\?$/.exec(Q))) { expect(N(m[1]) + N(m[2])).toBe(N(m[3])); return exactlyOne((o) => val(o) === N(m![3])); }
  if ((m = /^Which (sum|difference|one) is the (greatest|least)\?$/.exec(Q))) { const v = opts.map(val); expect(new Set(v).size).toBe(4); const best = m[2] === "greatest" ? Math.max(...v) : Math.min(...v); return exactlyOne((o) => val(o) === best); }
  if (/^Which two (?:sums are the same|subtractions have the same answer|make the same number)\?$/.test(Q)) return exactlyOne((o) => { const [x, y] = pairOf(o); return val(x) === val(y); });
  if ((m = /^(\d+) ([+−]) ___ is more than (\d+) and less than (\d+)\. What is the missing number\?$/.exec(Q))) return exactlyOne((o) => { const v = val(`${m![1]} ${m![2]} ${o}`); return v > N(m![3]) && v < N(m![4]); });
  if ((m = /^Which subtraction makes (\d+)\?$/.exec(Q))) return exactlyOne((o) => terms(o).length === 2 && val(o) === N(m![1]));
  if ((m = /^Which subtraction has the same answer as (.+)\?$/.exec(Q))) return exactlyOne((o) => val(o) === val(m![1]));
  if ((m = /^What number is (\d+) more than (.+)\?$/.exec(Q))) return is(val(m[2]) + N(m[1]));
  if ((m = /^(\w+) thinks of a number\. \1 takes away (\d+) and gets (\d+)\. What is the number\?$/.exec(Q))) return is(N(m[2]) + N(m[3]));

  // ---- patterns and ways ----
  if ((m = /^Ways to make (\d+): (.+)\. What is missing\?$/.exec(Q))) {
    const l = m[2].split(", "), at = l.indexOf("___"), firsts = l.map((x) => (x === "___" ? null : terms(x)));
    for (const f of firsts) if (f) expect(sum(f)).toBe(N(m[1]));
    const known = firsts.map((f, j) => [j, f?.[0]] as const).filter(([, v]) => v !== undefined), step = (known[1][1]! - known[0][1]!) / (known[1][0] - known[0][0]);
    expect(Math.abs(step)).toBe(1); for (const [j, v] of known) expect(v).toBe(known[0][1]! + step * (j - known[0][0]));
    const x = known[0][1]! + step * (at - known[0][0]);
    return exactlyOne((o) => o === `${x} + ${N(m![1]) - x}`);
  }
  if ((m = /^How many ways can you make (\d+) by adding two numbers from 0 to \1\? 0 \+ \1 and \1 \+ 0 are two ways\.$/.exec(Q))) return is(N(m[1]) + 1);
  if ((m = /^How many ways can you make (\d+) by adding two one-digit numbers\? (\d+) \+ 9 and 9 \+ \2 are two ways\.$/.exec(Q))) { const n = N(m[1]); let c = 0; for (let a = 0; a <= 9; a++) if (n - a >= 0 && n - a <= 9) c++; expect(N(m[2])).toBe(n - 9); return is(c); }
  if ((m = /^Here are ways to make (\d+) with two one-digit numbers: (.+)\. Which way is missing\?$/.exec(Q))) {
    const n = N(m[1]), shown = new Set(m[2].split(", ")), all = Array.from({ length: 10 }, (_, a) => a).filter((a) => n - a <= 9).map((a) => `${a} + ${n - a}`).filter((x) => !shown.has(x));
    expect(all.length).toBe(1); return exactlyOne((o) => o === all[0]);
  }
  if ((m = /^(\w+) says (.+) and (.+) make the same number\. Is \1 right\?$/.exec(Q))) { const [a, b] = [val(m[2]), val(m[3])]; return exactlyOne((o) => o === (a === b ? `Right: both make ${a}` : `Wrong: ${a} and ${b}`)); }

  // ---- models: rows, cube trains, open number lines, ten frames, crossed-out pictures ----
  if (/^Which equation (?:matches the model|describes the picture|matches the cube train)\?$/.test(Q)) {
    const parts = p?.kind === "cubes" ? trainOf(p) : rowsOf(p);
    return exactlyOne((o) => holds(o) && same(terms(exprOf(o)), parts));
  }
  if (Q === "Which equation does the open number line show?") { const l = lineOf(p); return exactlyOne((o) => holds(o) && (same(terms(exprOf(o)), [l.start, ...l.steps]) || same(terms(exprOf(o)), [l.start, sum(l.steps)])) && val(exprOf(o)) === l.end); }
  if (Q === "Which equation does NOT match the picture?") { const [a, b] = twoOf(p); return exactlyOne((o) => !fits(o, [a, b, a + b])); }
  if ((m = /^Then (\d+) more (\w+) come\. Which equation tells how many there are now\?$/.exec(Q))) return exactlyOne((o) => holds(o) && same(terms(exprOf(o)), [...rowsOf(p), N(m![1])]));
  if ((m = /^Then (\d+) (more are crossed out|of them come back)\. Which equation tells how many there are now\?$/.exec(Q))) { const [n, k] = awayOf(p), j = N(m[1]) * (m[2].startsWith("more") ? -1 : 1); return exactlyOne((o) => holds(o) && same(terms(exprOf(o)), [n, -k, j])); }
  if (Q === "Which equation does NOT describe the picture?") { const [n, k] = awayOf(p); return exactlyOne((o) => !fits(o, [n, k, n - k])); }
  if (Q === "Which two subtraction equations describe the picture?") { const [a, b] = twoOf(p), s = a + b; return exactlyOne((o) => { const [x, y] = pairOf(o); return x !== y && [x, y].every((e) => !e.includes("+") && terms(exprOf(e))[0] === s && fits(e, [a, b, s])); }); }
  if ((m = /^(\w+) writes (.+) for the picture\. (\w+) writes (.+)\. Who is right\?$/.exec(Q))) {
    const ns = p?.kind === "away" ? ((x) => [x[0], x[1], x[0] - x[1]])(awayOf(p)) : ((x) => [x[0], x[1], x[0] + x[1]])(twoOf(p)), a = fits(m[2], ns), b = fits(m[4], ns);
    return exactlyOne((o) => o === (a && b ? "Both are right" : a ? `Only ${m![1]}` : b ? `Only ${m![3]}` : "Neither is right"));
  }
  if ((m = /^The open number line shows (.+?)(?: = (\d+))?\. How long is the second jump\?$/.exec(Q))) {
    const l = lineOf(p), t = terms(m[1]); expect(l.ask).toBe(1); expect(l.start).toBe(t[0]);
    if (t.length === 2) expect(sum(l.steps)).toBe(t[1]); else expect(same(t, [l.start, ...l.steps])).toBe(true);
    if (m[2]) expect(l.end).toBe(N(m[2]));
    expect(l.steps[0]).toBe(l.steps.length === 2 ? 10 - l.start : l.steps[0]);
    return is(Math.abs(l.steps[1]));
  }
  if ((m = /^The open number line shows (\d+) − (\d+)\. Where does it land\?$/.exec(Q))) { const l = lineOf(p); expect([l.start, -sum(l.steps)]).toEqual([N(m[1]), N(m[2])]); return is(l.end); }
  if (Q === "Where does the last jump land?") return is(lineOf(p).end);
  if ((m = /^The jumps go from (\d+) to (\d+)\. What is \2 − \1\?$/.exec(Q))) { const l = lineOf(p); expect([l.start, l.end, l.shown]).toEqual([N(m[1]), N(m[2]), true]); return is(sum(l.steps)); }
  if (Q === "The open number line counts on. Which subtraction does it solve?") { const l = lineOf(p); expect(l.steps.every((s) => s > 0)).toBe(true); return exactlyOne((o) => holds(o) && same(terms(exprOf(o)), [l.end, -l.start])); }
  if ((m = /^To add (\d+) \+ (\d+), count on to 10 first\. Which jumps\?$/.exec(Q))) { const [a, b] = [N(m[1]), N(m[2])]; return exactlyOne((o) => { const [x, y] = numsIn(o); return a + x === 10 && x + y === b; }); }
  if ((m = /^To find (\d+) − (\d+), count on from \2 to \1\. Which jumps\?$/.exec(Q))) { const [n, k] = [N(m[1]), N(m[2])]; return exactlyOne((o) => { const [x, y] = numsIn(o); return k + x === 10 && 10 + y === n; }); }
  if ((m = /^Which jumps show (\d+) − (\d+) by counting back to 10 first\?$/.exec(Q))) { const [n, k] = [N(m[1]), N(m[2])]; return exactlyOne((o) => { const [x, y] = numsIn(o); expect(o.startsWith("−")).toBe(true); return n - x === 10 && x + y === k; }); }
  if ((m = /^Start at (\d+)\. Count on (\d+), then count on (\d+)\. Where do you land\?$/.exec(Q))) return is(N(m[1]) + N(m[2]) + N(m[3]));
  if ((m = /^Start at (\d+)\. Count back (\d+), then count back (\d+)\. Where do you land\?$/.exec(Q))) return is(N(m[1]) - N(m[2]) - N(m[3]));
  if ((m = /^Start at (\d+)\. Count back (\d+), then (\d+), then (\d+)\. Where do you land\?$/.exec(Q))) return is(N(m[1]) - N(m[2]) - N(m[3]) - N(m[4]));
  if ((m = /^(\w+) counts (on to add (\d+) \+ (\d+)|back (\d+) from (\d+)): \1 says (.+) and gets (\d+)\. What went wrong\?$/.exec(Q))) {
    const back = !!m[5], [a, b] = back ? [N(m[6]), N(m[5])] : [N(m[3]), N(m[4])], said = m[7].split(", ").map(N);
    expect(said).toEqual(Array.from({ length: b }, (_, j) => (back ? a - j : a + j))); expect(N(m[8])).toBe(said[b - 1]); expect(N(m[8])).not.toBe(back ? a - b : a + b);
    return exactlyOne((o) => o === `${m![1]} said ${a} as a count`);
  }
  if ((m = /^(\w+) counts on from (\d+) to (\d+) to find \3 − \2: \1 says (.+) and gets (\d+)\. What went wrong\?$/.exec(Q))) {
    const [k, n] = [N(m[2]), N(m[3])]; expect(m[4].split(", ").map(N)).toEqual(Array.from({ length: n - k + 1 }, (_, j) => k + j)); expect(N(m[5])).toBe(n - k + 1);
    return exactlyOne((o) => o === `${m![1]} counted ${k} too`);
  }

  // ---- doubles ----
  if ((m = /^Double (\d+), then double the answer\. What do you get\?$/.exec(Q))) return is(4 * N(m[1]));
  if (Q === "Which number is NOT a double?") return exactlyOne((o) => N(o) % 2 === 1);
  if ((m = /^A double plus (\d+) makes (\d+)\. Which double\?$/.exec(Q))) return exactlyOne((o) => { const [x, y] = terms(o); return x === y && x + y + N(m![1]) === N(m![2]); });
  if ((m = /^Which near double makes (\d+)\?$/.exec(Q))) return exactlyOne((o) => { const [x, y] = terms(o); return Math.abs(x - y) === 1 && x + y === N(m![1]); });
  if ((m = /^(\w+) uses (\d+) \+ \2 = (\d+) to find \2 \+ (\d+)\. What does \1 do next\?$/.exec(Q))) { expect(2 * N(m[2])).toBe(N(m[3])); return exactlyOne((o) => terms(o)[0] === N(m![3]) && Math.abs(terms(o)[1]) === 1 && val(o) === N(m![2]) + N(m![4])); }
  if (Q === "Which double and 1 more does the model show?") { const [t, b] = framesOf(p); expect(Math.abs(t - b)).toBe(1); return exactlyOne((o) => { const [x, y, z] = terms(o); return x === y && z === 1 && x === Math.min(t, b); }); }
  if (Q === "The ten frames show a double. If 1 more goes in each ten frame, how many are there in all?") { const [t, b] = framesOf(p); expect(t).toBe(b); return is(t + b + 2); }
  if ((m = /^The ten frames show a double\. Take (\d+) from each ten frame\. How many are left in all\?$/.exec(Q))) { const [t, b] = framesOf(p); expect(t).toBe(b); return is(t + b - 2 * N(m[1])); }
  if (Q === "Move 1 counter from the bottom ten frame to the top one. Which double do you get?") { const [t, b] = framesOf(p); expect(b - t).toBe(2); return exactlyOne((o) => o === `${t + 1} + ${t + 1}`); }
  if (Q === "How many more counters would fill both ten frames?") { const [t, b] = framesOf(p); return is(20 - t - b); }

  // ---- ten frames ----
  const fr = /^The ten frames show (\d+)(?: \+ (\d+))?\. (.+)$/.exec(Q);
  if (fr) {
    const [t, b] = framesOf(p), a = N(fr[1]), rest = fr[3];
    if (fr[2]) expect([t, b]).toEqual([a, N(fr[2])]); else expect([t, t + b]).toEqual([10, a]);
    if (rest === "Fill the top frame first. Which equation shows it?") return exactlyOne((o) => o === `10 + ${t + b - 10} = ${t + b}`);
    if (rest === "Which equation fills the top frame first?") return exactlyOne((o) => holds(o) && same(terms(exprOf(o)), [t, 10 - t, b - (10 - t)]));
    if ((m = /^Then (\d+) more \w+ come\. How many are there now\?$/.exec(rest))) return is(t + b + N(m[1]));
    if ((m = /^Take away (\d+)\. Which equation takes away to 10 first\?$/.exec(rest))) return exactlyOne((o) => holds(o) && same(terms(exprOf(o)), [a, -b, -(N(m![1]) - b)]));
    if ((m = /^Take away (\d+), then put back (\d+)\. How many are there now\?$/.exec(rest))) return is(a - N(m[1]) + N(m[2]));
    if ((m = /^Take away (\d+), then (\d+) more\. How many are left\?$/.exec(rest))) return is(a - N(m[1]) - N(m[2]));
    if ((m = /^(\w+) takes away (\d+)\. (\w+) takes away (\d+)\. How many more are left for \3 than for \1\?$/.exec(rest))) return is((a - N(m[4])) - (a - N(m[2])));
    throw new Error(`a ten-frame question this test does not know: ${Q}`);
  }

  // ---- make ten, use ten ----
  if ((m = /^Which shows a way to make 10 to add (\d+) \+ (\d+)\?$/.exec(Q))) { const [a, b] = [N(m[1]), N(m[2])]; return exactlyOne((o) => { const [x, y, z] = terms(o); return x + y === 10 && ((x === a && y + z === b) || (x === b && y + z === a)); }); }
  if ((m = /^To add (\d+) \+ (\d+), (\w+) makes 10 with the (\d+)\. (\w+) makes 10 with the (\d+)\. Which equation is \3's\?$/.exec(Q))) {
    const [a, b, w] = [N(m[1]), N(m[2]), N(m[4])], other = w === b ? a : b; expect([a, b]).toContain(w);
    return exactlyOne((o) => { const [x, y, z] = terms(exprOf(o)); return holds(o) && x === w && x + y === 10 && y + z === other; });
  }
  if ((m = /^Which shows a way to use 10 to find (\d+) − (\d+)\?$/.exec(Q))) { const [n, k] = [N(m[1]), N(m[2])]; return exactlyOne((o) => { const [x, y, z] = terms(o); return x === n && x + y === 10 && -(y + z) === k; }); }
  if ((m = /^To find (\d+) − (\d+), take \2 from the 10, then add the (\d+) ones?\. Which equation shows it\?$/.exec(Q))) { const [n, k, x] = [N(m[1]), N(m[2]), N(m[3])]; expect(x).toBe(n - 10); return exactlyOne((o) => o === `${10 - k} + ${x} = ${n - k}`); }

  // ---- fact families ----
  if ((m = /^A fact family has the numbers (\d+) and (\d+)\. \2 is the greatest\. What is the third number\?$/.exec(Q))) return is(N(m[2]) - N(m[1]));
  if ((m = /^A fact family has the numbers (\d+) and (\d+), and one number greater than both\. What is it\?$/.exec(Q))) return is(N(m[1]) + N(m[2]));
  if (Q === "Which fact family has only two facts?") return exactlyOne((o) => { const [x, y, z] = o.split(", ").map(N); expect(x + y).toBe(z); return x === y; });
  if ((m = /^Three facts of a fact family: (.+)\. Which fact is missing\?$/.exec(Q))) {
    const facts = m[1].split(", "), ns = [...new Set(facts.flatMap(numsIn))].sort((x, y) => x - y); expect(ns.length).toBe(3); for (const f of facts) expect(holds(f)).toBe(true);
    const [a, b, s] = ns, all = [`${a} + ${b} = ${s}`, `${b} + ${a} = ${s}`, `${s} − ${a} = ${b}`, `${s} − ${b} = ${a}`].filter((f) => !facts.includes(f));
    expect(all.length).toBe(1); return exactlyOne((o) => o === all[0]);
  }
  if ((m = /^Which addition checks (\d+) − (\d+) = (\d+)\?$/.exec(Q))) { const [n, k, r] = [N(m[1]), N(m[2]), N(m[3])]; expect(n - k).toBe(r); return exactlyOne((o) => !o.includes("−") && holds(o) && o.endsWith(`= ${n}`) && bag(terms(exprOf(o))) === bag([r, k])); }
  return false;
}

/** The heavy check runs on the newest Grade 2 Topic only; G2_TOPIC=<n> another, MATH_ALL=1 every chapter. */
const NEWEST = String(Math.max(...G2.map((c) => Number(c.id.slice(3).split(".")[0]))));
const TOPIC = process.env.MATH_ALL ? "" : (process.env.G2_TOPIC ?? NEWEST);
// a chapter with Metric and US units (owner, 11 Dec 2026) is checked in both systems: its US version as "<id>/us"
const CHECKED = G2.filter((c) => c.id.startsWith(`g2-${TOPIC}${TOPIC ? "." : ""}`))
  .flatMap((c) => (c.us ? [c, { ...c, id: `${c.id}/us`, intro: c.us.intro, quiz: c.us.quiz }] : [c]));
// never both systems in one question or introduction ("a yard" is a garden)
const METRIC_U = /\b(\d+ (cm|m|km|mL|L|g|kg)|(square |sq )?(centimeters?|meters?|kilometers?|milliliters?|liters?|grams?|kilograms?)|meter stick)\b/;
const US_U = /\b(\d+ (in\.|ft|yd|mi|oz|lb|qt|gal|yards?|miles?|ounces?|pounds?|quarts?|gallons?)|(square |sq )?(inch|inches|foot|feet|yards|miles|ounces|pounds|quarts|gallons)|yardstick)\b/;

describe("Grade 2 chapters", () => {
  it("every chapter has its file, set 1 is its generator with seed 1, and introductions are short", () => {
    const g2 = COURSE.filter((e) => e.grade.id === "g2");
    expect(g2.map((e) => e.id)).toEqual(G2.map((c) => c.id));
    for (const c of G2) {
      const e = g2.find((x) => x.id === c.id)!, ch = loadChapter(e)!;
      expect(ch.sets[0].questions, c.id).toEqual(c.quiz(seeded(1)));
      expect(ch.intro).toEqual(c.intro);
      expect(questionsFor(ch, seeded(9))).toEqual(c.quiz(seeded(9)));
      expect(c.intro.map((p) => p.heading + p.text).join("").length, c.id).toBeLessThan(880);
      expect(!!ch.us, c.id).toBe(!!c.us);
      if (c.us) {
        expect(ch.us!.sets[0].questions, c.id).toEqual(c.us.quiz(seeded(1)));
        expect(ch.us!.intro).toEqual(c.us.intro);
        expect(US_U.exec(JSON.stringify(c.intro))?.[0], c.id).toBeUndefined();
        expect(METRIC_U.exec(JSON.stringify(c.us.intro))?.[0], `${c.id}/us`).toBeUndefined();
      }
    }
  });

  it("thousands of quizzes per chapter: 4 different answers, one right (worked out again), no voice", () => {
    const below = kindsOfGrade(G1, seeded), repeats = new Set<string>(), rules = new Set<string>();
    for (const c of CHECKED) {
      const all: Question[][] = [];
      const rnd = seeded(2026);
      // the introduction never answers a question: no sum or difference written in it is in a question or an answer
      const exprs = [...c.intro.map((p) => p.text).join(" ").matchAll(/(\d+) ([+−]) (\d+)/g)].map((x) => x[0]);
      // from Topic 9 on: the introduction's worked result (in bold) is no question's answer
      const bolds = Number(c.id.slice(3).split(".")[0]) < 9 ? [] : [...c.intro.map((p) => p.text).join(" ").matchAll(/\*\*(.+?)\*\*/g)].map((x) => x[1]);
      // from Topic 8 on: the introduction's amounts of money and times (a coin's or a bill's own value aside), checked below
      const UNIT = ["1¢", "5¢", "10¢", "25¢", "50¢", "100¢", "$1", "$5", "$10", "$20", "$50", "$100"];
      const tokens = Number(c.id.slice(3).split(".")[0]) < 8 ? [] : [...new Set([...c.intro.map((p) => p.text).join(" ").matchAll(/\d{1,2}:\d\d(?: [ap]\.m\.)?|\$\d+|\d+¢/g)].map((x) => x[0]))].filter((x) => !UNIT.includes(x));
      for (let k = 0; k < 2000; k++) {
        const qs = c.quiz(rnd);
        expect(qs.map((q) => `${q.level}:${q.points}`), c.id).toEqual(LEVELS);
        expect(new Set(qs.map((q) => JSON.stringify([q.question, q.answer]))).size, c.id).toBe(6);
        // pedagogical rules: mixed practice (two kinds at least), nothing Grade 1 asks with the same numbers
        if (new Set(qs.map(questionKind)).size < 2) rules.add(`${c.id}: one kind of question only`);
        if (all.length < 300) all.push(qs);
        for (const q of qs) if (repeatsBelow(q, below, 10)) repeats.add(`${c.id}: ${kindOf(q.question)}`);
        for (const q of qs) {
          expect([q.say, q.speak], q.question).toEqual([undefined, undefined]);
          expect(new Set([q.answer, ...q.wrong.map((w) => w.option)]).size, q.question).toBe(4);
          expect(q.right.startsWith(q.answer), q.right).toBe(true);
          for (const w of q.wrong) { expect(w.text.length, q.question).toBeGreaterThan(15); expect(w.text[0], w.text).toBe(w.text[0].toUpperCase()); }
          for (const o of [q.answer, ...q.wrong.map((w) => w.option)]) expect(/(^|[^\d])-\d/.test(o), `${q.question}: ${o}`).toBe(false);
          expect(checkG2(q, c.id), `a Grade 2 question this test does not know: ${q.question}`).toBe(true);
          if (c.id.endsWith("/us") || G2.find((x) => x.id === c.id)?.us) {
            const other = c.id.endsWith("/us") ? METRIC_U : US_U;
            expect(other.exec(JSON.stringify(q))?.[0], `${c.id}: the other system's unit in ${q.question}`).toBeUndefined();
          }
          for (const e of exprs) expect(q.question.includes(e) || q.answer.startsWith(e), `${c.id}: the introduction's ${e} in ${q.question}`).toBe(false);
          for (const b of bolds) expect(q.answer, `${c.id}: the introduction's result ${b} is an answer`).not.toBe(b);
          const has = (t: string, e: string) => new RegExp(`(?<![\\d:$])${e.replace(/[$.]/g, (x) => `\\${x}`)}(?![\\d¢])`).test(t);
          // an amount of money: in no question and no answer; a time: never both in the question and in its answer (the introduction's example is no question)
          for (const e of tokens) if (!e.includes(":")) expect(has(`${q.question} ${q.answer}`, e), `${c.id}: the introduction's ${e} in ${q.question}`).toBe(false);
          const times = tokens.filter((e) => e.includes(":"));
          expect(times.some((e) => has(q.question, e)) && times.some((e) => has(q.answer, e)), `${c.id}: the introduction's example is ${q.question} = ${q.answer}`).toBe(false);
        }
      }
      if (!climbs(all)) rules.add(`${c.id}: the hard questions do not climb above the easy ones`);
    }
    const kinds = [...repeats];
    if (process.env.RULES_LOG && (rules.size || kinds.length)) appendFileSync(process.env.RULES_LOG, [...rules, ...kinds].join("\n") + "\n");
    expect([...rules, ...kinds].slice(0, 80), "pedagogical rules broken").toEqual([]);
  }, 1_200_000);
});
